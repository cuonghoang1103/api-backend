/**
 * mgo-03-2 — MongoDB · Chapter 3 · Lesson 3.2 "One-to-few, one-to-many, one-to-squillions, many-to-many".
 * Source: ngu-canh/bai-web.html (real mongosh runs on CT Shop, MongoDB 8.0).
 */
import { lamDeck, mongosh, runMongo, bang, two, cot, box, steps, icards, iconSvg, vsd } from './_mgo-chung.mjs';

export const deck = {
  key: 'mgo-03-2',
  code: 'MGO 3.2',
  title: 'One-to-few, one-to-many, one-to-squillions, many-to-many',
  sub: 'Cardinality, parent vs child referencing & link collections',
};

/* Helper: keep code + terminal tightly paired inside a slide. */
const grp = (h) => `<div style="display:flex;flex-direction:column;gap:4px">${h}</div>`;

/* SVG #1 (Slide 3): Everyday picture — wallet, filing cabinet, traffic camera. */
const everydaySvg = () => `<svg viewBox="0 0 1110 310" width="1110" height="310" font-family="Arial">
  <defs>
    <marker id="m3" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto">
      <path d="M0,0 L10,5 L0,10 z" fill="#336791"/>
    </marker>
  </defs>
  <!-- 1. Wallet -->
  <rect x="10" y="8" width="344" height="294" rx="14" fill="#fffaf5" stroke="#e08a1e" stroke-width="2.5"/>
  <rect x="128" y="30" width="70" height="44" rx="5" fill="#eef4fa" stroke="#336791" stroke-width="2"/>
  <rect x="150" y="38" width="70" height="44" rx="5" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2"/>
  <rect x="112" y="58" width="140" height="76" rx="12" fill="#e08a1e" stroke="#b85a2b" stroke-width="2.5"/>
  <rect x="210" y="84" width="44" height="24" rx="6" fill="#fff7ef" stroke="#b85a2b" stroke-width="2"/>
  <circle cx="224" cy="96" r="4" fill="#b85a2b"/>
  <text x="182" y="168" text-anchor="middle" font-size="24" font-weight="800" fill="#b85a2b">Wallet</text>
  <text x="182" y="196" text-anchor="middle" font-size="17" fill="#404040">a few cards — carry with you</text>
  <text x="182" y="220" text-anchor="middle" font-size="16" fill="#666">small, known upper bound</text>
  <rect x="32" y="242" width="300" height="42" rx="9" fill="#fff3c4" stroke="#e08a1e" stroke-width="2"/>
  <text x="182" y="269" text-anchor="middle" font-size="17" font-weight="800" fill="#9a4a12">one-to-few → EMBED</text>

  <!-- 2. Filing cabinet -->
  <rect x="383" y="8" width="344" height="294" rx="14" fill="#f4f8fc" stroke="#336791" stroke-width="2.5"/>
  <circle cx="468" cy="68" r="18" fill="#336791"/>
  <path d="M442,120 C442,98 494,98 494,120" fill="#336791"/>
  <text x="468" y="138" text-anchor="middle" font-size="16" font-weight="700" fill="#245077">student</text>
  <rect x="572" y="34" width="102" height="100" rx="8" fill="#fff" stroke="#336791" stroke-width="2.5"/>
  <line x1="572" y1="68" x2="674" y2="68" stroke="#336791" stroke-width="2"/>
  <line x1="572" y1="102" x2="674" y2="102" stroke="#336791" stroke-width="2"/>
  <rect x="608" y="47" width="30" height="7" rx="3" fill="#336791"/>
  <rect x="608" y="81" width="30" height="7" rx="3" fill="#336791"/>
  <rect x="608" y="115" width="30" height="7" rx="3" fill="#336791"/>
  <line x1="566" y1="80" x2="504" y2="80" stroke="#336791" stroke-width="3" marker-end="url(#m3)"/>
  <text x="536" y="68" text-anchor="middle" font-size="16" font-weight="700" fill="#245077">id</text>
  <text x="555" y="168" text-anchor="middle" font-size="24" font-weight="800" fill="#245077">Filing cabinet</text>
  <text x="555" y="196" text-anchor="middle" font-size="17" fill="#404040">exam folders point to student</text>
  <text x="555" y="220" text-anchor="middle" font-size="16" fill="#666">hundreds to thousands</text>
  <rect x="405" y="242" width="300" height="42" rx="9" fill="#e1edf7" stroke="#336791" stroke-width="2"/>
  <text x="555" y="269" text-anchor="middle" font-size="16" font-weight="800" fill="#245077">one-to-many → CHILD → PARENT</text>

  <!-- 3. Traffic camera / river -->
  <rect x="756" y="8" width="344" height="294" rx="14" fill="#f3faf6" stroke="#2f7d4f" stroke-width="2.5"/>
  <line x1="816" y1="130" x2="816" y2="44" stroke="#2f7d4f" stroke-width="4"/>
  <rect x="816" y="42" width="44" height="24" rx="5" fill="#2f7d4f"/>
  <circle cx="852" cy="54" r="5" fill="#fff"/>
  <line x1="862" y1="62" x2="906" y2="96" stroke="#2f7d4f" stroke-width="2" stroke-dasharray="4 4"/>
  <line x1="786" y1="130" x2="1072" y2="130" stroke="#7d8b99" stroke-width="3"/>
  <rect x="874" y="102" width="44" height="20" rx="5" fill="#336791"/>
  <rect x="936" y="102" width="44" height="20" rx="5" fill="#e08a1e"/>
  <rect x="998" y="102" width="44" height="20" rx="5" fill="#2f7d4f"/>
  <text x="1058" y="118" font-size="22" font-weight="800" fill="#2f7d4f">…</text>
  <text x="928" y="168" text-anchor="middle" font-size="24" font-weight="800" fill="#1f6b40">Traffic camera</text>
  <text x="928" y="196" text-anchor="middle" font-size="17" fill="#404040">cars pass forever — unbounded</text>
  <text x="928" y="220" text-anchor="middle" font-size="16" fill="#666">never store list in parent</text>
  <rect x="778" y="242" width="300" height="42" rx="9" fill="#dcf2e5" stroke="#2f7d4f" stroke-width="2"/>
  <text x="928" y="269" text-anchor="middle" font-size="16" font-weight="800" fill="#1f6b40">one-to-squillions → ONLY CHILD</text>
</svg>`;

/* SVG #2 (Slide 6): One-to-many — reviews point to products + compound index. */
const oneToManySvg = () => `<svg viewBox="0 0 1110 212" width="1110" height="212" font-family="Arial">
  <defs>
    <marker id="m6" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto">
      <path d="M0,0 L10,5 L0,10 z" fill="#b85a2b"/>
    </marker>
  </defs>
  <!-- Parent: products -->
  <rect x="10" y="18" width="252" height="162" rx="12" fill="#fff" stroke="#336791" stroke-width="2.5"/>
  <rect x="10" y="18" width="252" height="38" rx="10" fill="#336791"/>
  <text x="136" y="44" text-anchor="middle" font-size="20" font-weight="800" fill="#fff" font-family="Menlo,monospace">products</text>
  <text x="26" y="84" font-size="17" fill="#262626" font-family="Menlo,monospace">_id: "SP002"</text>
  <text x="26" y="112" font-size="16" fill="#555" font-family="Menlo,monospace">name: "CT Shop item"</text>
  <text x="26" y="156" font-size="16" font-weight="700" fill="#1f7a45">✓ no review array here</text>

  <!-- Arrows child -> parent -->
  <line x1="418" y1="36" x2="268" y2="82" stroke="#b85a2b" stroke-width="2.5" marker-end="url(#m6)"/>
  <line x1="418" y1="96" x2="268" y2="96" stroke="#b85a2b" stroke-width="2.5" marker-end="url(#m6)"/>
  <line x1="418" y1="156" x2="268" y2="110" stroke="#b85a2b" stroke-width="2.5" marker-end="url(#m6)"/>
  <rect x="292" y="76" width="102" height="30" rx="6" fill="#fff7ef" stroke="#e08a1e" stroke-width="1.5"/>
  <text x="343" y="97" text-anchor="middle" font-size="16" font-weight="700" fill="#b85a2b">productId</text>

  <!-- Children: reviews -->
  <rect x="422" y="14" width="346" height="44" rx="8" fill="#fff7ef" stroke="#e08a1e" stroke-width="2"/>
  <text x="438" y="42" font-size="16" fill="#262626" font-family="Menlo,monospace">productId:"SP002" · ★2 · 15:00</text>
  <rect x="422" y="74" width="346" height="44" rx="8" fill="#fff7ef" stroke="#e08a1e" stroke-width="2"/>
  <text x="438" y="102" font-size="16" fill="#262626" font-family="Menlo,monospace">productId:"SP002" · ★2 · 13:00</text>
  <rect x="422" y="134" width="346" height="44" rx="8" fill="#fff7ef" stroke="#e08a1e" stroke-width="2"/>
  <text x="438" y="162" font-size="16" fill="#262626" font-family="Menlo,monospace">productId:"SP002" · ★3 · 10:00</text>
  <text x="595" y="202" text-anchor="middle" font-size="16" fill="#555">… 1,591 reviews for SP002 (6,000 total)</text>

  <!-- Compound index -->
  <rect x="798" y="18" width="302" height="162" rx="12" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <rect x="798" y="18" width="302" height="38" rx="10" fill="#2f7d4f"/>
  <text x="949" y="44" text-anchor="middle" font-size="19" font-weight="800" fill="#fff">reviews compound index</text>
  <text x="822" y="88" font-size="17" font-weight="700" fill="#1f6b40" font-family="Menlo,monospace">{ productId: 1,</text>
  <text x="842" y="116" font-size="17" font-weight="700" fill="#1f6b40" font-family="Menlo,monospace">createdAt: -1 }</text>
  <text x="949" y="156" text-anchor="middle" font-size="16" fill="#404040">“this product, newest first”</text>
</svg>`;

/* SVG #3 (Slide 9): Measured cost comparison — parent ref vs child ref. */
const refCompareSvg = () => `<svg viewBox="0 0 1110 264" width="1110" height="264" font-family="Arial">
  <text x="10" y="24" font-size="20" font-weight="800" fill="#262626">Docs examined for “latest 3 reviews” (SP002)</text>
  <text x="10" y="64" font-size="18" font-weight="700" fill="#1f6b40">Parent ref + index</text>
  <rect x="260" y="43" width="8" height="28" rx="4" fill="#2f7d4f"/>
  <text x="280" y="64" font-size="18" font-weight="800" fill="#1f6b40">3 docs</text>

  <text x="10" y="106" font-size="18" font-weight="700" fill="#c0392b">reviewIds + $in</text>
  <rect x="260" y="85" width="490" height="28" rx="5" fill="#c0392b"/>
  <text x="764" y="106" font-size="18" font-weight="800" fill="#c0392b">1,591 docs · 2,766 keys (530×)</text>

  <line x1="10" y1="132" x2="1100" y2="132" stroke="#d9d9d9" stroke-width="2"/>

  <text x="10" y="164" font-size="20" font-weight="800" fill="#262626">Product document size loaded on every page view</text>
  <text x="10" y="204" font-size="18" font-weight="700" fill="#336791">SP041 (92 ids)</text>
  <rect x="260" y="183" width="27" height="28" rx="5" fill="#336791"/>
  <text x="300" y="204" font-size="18" fill="#336791">1,498 bytes</text>

  <text x="10" y="246" font-size="18" font-weight="700" fill="#b85a2b">SP002 (1,591 ids)</text>
  <rect x="260" y="225" width="490" height="28" rx="5" fill="#e08a1e"/>
  <text x="764" y="246" font-size="18" font-weight="800" fill="#b85a2b">27,564 bytes (27 KB unused)</text>
</svg>`;

/* SVG #4 (Slide 10): 17.4 bytes per ObjectId and the 16 MiB cap. */
const squillionsSvg = () => `<svg viewBox="0 0 1110 212" width="1110" height="212" font-family="Arial">
  <!-- Left: ObjectId cost in array -->
  <rect x="10" y="8" width="530" height="196" rx="12" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <text x="275" y="38" text-anchor="middle" font-size="19" font-weight="800" fill="#245077">1 ObjectId in a BSON array ≈ 17.4 bytes</text>
  <rect x="34" y="58" width="96" height="58" rx="6" fill="#e08a1e"/>
  <text x="82" y="84" text-anchor="middle" font-size="16" font-weight="800" fill="#fff">type</text>
  <text x="82" y="105" text-anchor="middle" font-size="16" fill="#fff7ef">1 B</text>
  <rect x="134" y="58" width="166" height="58" rx="6" fill="#336791"/>
  <text x="217" y="84" text-anchor="middle" font-size="16" font-weight="800" fill="#fff">array key</text>
  <text x="217" y="105" text-anchor="middle" font-size="16" fill="#dbe7f3">~4.4 B</text>
  <rect x="304" y="58" width="212" height="58" rx="6" fill="#2f7d4f"/>
  <text x="410" y="84" text-anchor="middle" font-size="16" font-weight="800" fill="#fff">ObjectId</text>
  <text x="410" y="105" text-anchor="middle" font-size="16" fill="#dcf2e5">12 B</text>
  <text x="275" y="154" text-anchor="middle" font-size="18" fill="#404040">16 MiB (16,777,216 B) ÷ 17.4 B</text>
  <text x="275" y="184" text-anchor="middle" font-size="20" font-weight="800" fill="#c0392b">≈ 964,821 ids — then writes FAIL</text>

  <!-- Right: Cap vs Counter -->
  <rect x="570" y="8" width="530" height="196" rx="12" fill="#fdf0ee" stroke="#c0392b" stroke-width="2.5"/>
  <text x="835" y="38" text-anchor="middle" font-size="19" font-weight="800" fill="#a52a1d">16 MiB wall vs counter pattern</text>
  <rect x="600" y="54" width="470" height="36" rx="7" fill="#fff" stroke="#c0392b" stroke-width="2"/>
  <rect x="602" y="56" width="448" height="32" rx="5" fill="#c0392b"/>
  <text x="826" y="78" text-anchor="middle" font-size="16" font-weight="800" fill="#fff">964,821 views = 1 busy day of a hit page!</text>
  <rect x="600" y="108" width="470" height="82" rx="9" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2"/>
  <text x="835" y="138" text-anchor="middle" font-size="16" font-weight="700" fill="#1f6b40" font-family="Menlo,monospace">Parent: { _id: "p1", views: 1200000 }</text>
  <text x="835" y="168" text-anchor="middle" font-size="16" fill="#404040">Children: { pageId: "p1", at: … } (indexed)</text>
</svg>`;

/* SVG #5 (Slide 12): Two-sided arrays half-finished write. */
const halfWriteSvg = () => `<svg viewBox="0 0 1110 162" width="1110" height="162" font-family="Arial">
  <defs>
    <marker id="m12g" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto">
      <path d="M0,0 L10,5 L0,10 z" fill="#2f7d4f"/>
    </marker>
    <marker id="m12r" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto">
      <path d="M0,0 L10,5 L0,10 z" fill="#c0392b"/>
    </marker>
  </defs>
  <!-- Left: sv -->
  <rect x="10" y="10" width="305" height="142" rx="12" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <rect x="10" y="10" width="305" height="36" rx="10" fill="#336791"/>
  <text x="162" y="34" text-anchor="middle" font-size="18" font-weight="800" fill="#fff" font-family="Menlo,monospace">db.sv (student)</text>
  <text x="28" y="76" font-size="18" fill="#262626" font-family="Menlo,monospace">_id: "SV1"</text>
  <text x="28" y="106" font-size="18" fill="#262626" font-family="Menlo,monospace">lop: ["L1", <tspan fill="#1f7a45" font-weight="800">"L2"</tspan>]</text>
  <text x="28" y="138" font-size="16" font-weight="700" fill="#1f6b40">✓ SV1 thinks it is in L2</text>

  <!-- Middle: step 1 OK, crash, step 2 lost -->
  <line x1="325" y1="38" x2="785" y2="38" stroke="#2f7d4f" stroke-width="3" marker-end="url(#m12g)"/>
  <text x="555" y="26" text-anchor="middle" font-size="16" font-weight="700" fill="#1f6b40">1. sv.updateOne($addToSet: 'L2') — OK</text>
  <rect x="390" y="56" width="330" height="40" rx="8" fill="#fdf0ee" stroke="#c0392b" stroke-width="2.5"/>
  <text x="555" y="82" text-anchor="middle" font-size="17" font-weight="800" fill="#c0392b">⚡ process dies before write #2</text>
  <line x1="785" y1="122" x2="325" y2="122" stroke="#c0392b" stroke-width="3" stroke-dasharray="8 6" marker-end="url(#m12r)"/>
  <text x="555" y="148" text-anchor="middle" font-size="16" font-weight="700" fill="#c0392b">2. lop.updateOne($addToSet: 'SV1') — LOST</text>

  <!-- Right: lop -->
  <rect x="795" y="10" width="305" height="142" rx="12" fill="#fff7ef" stroke="#e08a1e" stroke-width="2.5"/>
  <rect x="795" y="10" width="305" height="36" rx="10" fill="#e08a1e"/>
  <text x="947" y="34" text-anchor="middle" font-size="18" font-weight="800" fill="#fff" font-family="Menlo,monospace">db.lop (class)</text>
  <text x="813" y="76" font-size="18" fill="#262626" font-family="Menlo,monospace">_id: "L2"</text>
  <text x="813" y="106" font-size="18" fill="#262626" font-family="Menlo,monospace">sv: ["SV3", …]</text>
  <text x="813" y="138" font-size="16" font-weight="700" fill="#c0392b">✗ SV1 missing from L2!</text>
</svg>`;

/* SVG #6 (Slide 15): At work — the "followers" field PR review. */
const followersSvg = () => `<svg viewBox="0 0 1110 336" width="1110" height="336" font-family="Arial">
  <defs>
    <marker id="m15o" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto">
      <path d="M0,0 L10,5 L0,10 z" fill="#b85a2b"/>
    </marker>
    <marker id="m15g" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto">
      <path d="M0,0 L10,5 L0,10 z" fill="#2f7d4f"/>
    </marker>
  </defs>
  <!-- Left: First PR -->
  <rect x="10" y="10" width="330" height="316" rx="12" fill="#fdf0ee" stroke="#c0392b" stroke-width="2.5"/>
  <rect x="10" y="10" width="330" height="42" rx="10" fill="#c0392b"/>
  <text x="175" y="38" text-anchor="middle" font-size="20" font-weight="800" fill="#fff">First PR (rejected)</text>
  <rect x="26" y="66" width="298" height="86" rx="8" fill="#fff" stroke="#e3a59c" stroke-width="2"/>
  <text x="40" y="90" font-size="16" fill="#6a9955" font-family="Menlo,monospace">// users document</text>
  <text x="40" y="114" font-size="16" font-weight="700" fill="#a52a1d" font-family="Menlo,monospace">followers: [userId, …]</text>
  <text x="40" y="138" font-size="16" font-weight="700" fill="#a52a1d" font-family="Menlo,monospace">following: [userId, …]</text>
  <text x="30" y="186" font-size="17" fill="#404040">✗ Both arrays unbounded</text>
  <text x="30" y="220" font-size="17" fill="#404040">✗ Celebrity = millions of ids</text>
  <text x="30" y="254" font-size="17" fill="#404040">✗ 2 copies of every edge</text>
  <text x="30" y="298" font-size="16" font-weight="800" fill="#c0392b">Hits 16 MiB + drift on crash</text>

  <!-- Arrow 1 -->
  <line x1="344" y1="168" x2="380" y2="168" stroke="#b85a2b" stroke-width="3.5" marker-end="url(#m15o)"/>

  <!-- Middle: Reviewer questions -->
  <rect x="386" y="34" width="278" height="268" rx="12" fill="#fff7ef" stroke="#e08a1e" stroke-width="2.5"/>
  <rect x="386" y="34" width="278" height="40" rx="10" fill="#e08a1e"/>
  <text x="525" y="61" text-anchor="middle" font-size="19" font-weight="800" fill="#fff">3 reviewer questions</text>
  <text x="404" y="106" font-size="17" font-weight="800" fill="#b85a2b">1. Max followers?</text>
  <text x="404" y="128" font-size="16" fill="#555">celebrities reach millions</text>
  <text x="404" y="168" font-size="17" font-weight="800" fill="#b85a2b">2. Which screens read it?</text>
  <text x="404" y="190" font-size="16" fill="#555">paginated, newest first</text>
  <text x="404" y="230" font-size="17" font-weight="800" fill="#b85a2b">3. If push #2 fails?</text>
  <text x="404" y="252" font-size="16" fill="#555">followers ≠ following</text>

  <!-- Arrow 2 -->
  <line x1="668" y1="168" x2="704" y2="168" stroke="#2f7d4f" stroke-width="3.5" marker-end="url(#m15g)"/>

  <!-- Right: Shipped design -->
  <rect x="710" y="10" width="390" height="316" rx="12" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <rect x="710" y="10" width="390" height="42" rx="10" fill="#2f7d4f"/>
  <text x="905" y="38" text-anchor="middle" font-size="20" font-weight="800" fill="#fff">Design that ships</text>
  <rect x="726" y="66" width="358" height="136" rx="8" fill="#fff" stroke="#9fd0b2" stroke-width="2"/>
  <text x="742" y="92" font-size="18" font-weight="800" fill="#1f6b40">follows collection</text>
  <text x="742" y="120" font-size="17" fill="#262626" font-family="Menlo,monospace">{ from, to, at }</text>
  <text x="742" y="152" font-size="16" font-weight="700" fill="#1f6b40" font-family="Menlo,monospace">unique: { from: 1, to: 1 }</text>
  <text x="742" y="180" font-size="16" font-weight="700" fill="#245077" font-family="Menlo,monospace">feed:   { to: 1, at: -1 }</text>
  <rect x="726" y="218" width="358" height="92" rx="8" fill="#fff" stroke="#9fd0b2" stroke-width="2"/>
  <text x="742" y="244" font-size="18" font-weight="800" fill="#245077">users document</text>
  <text x="742" y="272" font-size="16" fill="#262626" font-family="Menlo,monospace">followerCount, followingCount</text>
  <text x="742" y="298" font-size="16" fill="#555">computed counters (Lesson 3.3)</text>
</svg>`;

/* SVG #7 (Slide 16): Decision tree for picking relationship shape. */
const decisionSvg = () => `<svg viewBox="0 0 1110 368" width="1110" height="368" font-family="Arial">
  <defs>
    <marker id="m16" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto">
      <path d="M0,0 L10,5 L0,10 z" fill="#b85a2b"/>
    </marker>
  </defs>
  <rect x="10" y="126" width="230" height="116" rx="14" fill="#fffaf5" stroke="#b85a2b" stroke-width="3"/>
  <text x="125" y="164" text-anchor="middle" font-size="21" font-weight="800" fill="#b85a2b">How many,</text>
  <text x="125" y="192" text-anchor="middle" font-size="21" font-weight="800" fill="#b85a2b">at most,</text>
  <text x="125" y="220" text-anchor="middle" font-size="21" font-weight="800" fill="#b85a2b">ever?</text>

  <path d="M240,152 L306,46" stroke="#b85a2b" stroke-width="3" marker-end="url(#m16)"/>
  <path d="M240,174 L306,138" stroke="#b85a2b" stroke-width="3" marker-end="url(#m16)"/>
  <path d="M240,194 L306,230" stroke="#b85a2b" stroke-width="3" marker-end="url(#m16)"/>
  <path d="M240,216 L306,322" stroke="#b85a2b" stroke-width="3" marker-end="url(#m16)"/>

  <rect x="312" y="10" width="336" height="74" rx="10" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="480" y="40" text-anchor="middle" font-size="21" font-weight="800" fill="#1f6b40">One-to-few</text>
  <text x="480" y="66" text-anchor="middle" font-size="16" fill="#555">a handful, hard upper bound</text>

  <rect x="312" y="102" width="336" height="74" rx="10" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <text x="480" y="132" text-anchor="middle" font-size="21" font-weight="800" fill="#245077">One-to-many</text>
  <text x="480" y="158" text-anchor="middle" font-size="16" fill="#555">hundreds to thousands</text>

  <rect x="312" y="194" width="336" height="74" rx="10" fill="#fdf0ee" stroke="#c0392b" stroke-width="2.5"/>
  <text x="480" y="224" text-anchor="middle" font-size="21" font-weight="800" fill="#a52a1d">One-to-squillions</text>
  <text x="480" y="250" text-anchor="middle" font-size="16" fill="#555">unbounded, grows forever</text>

  <rect x="312" y="286" width="336" height="74" rx="10" fill="#fff7ef" stroke="#e08a1e" stroke-width="2.5"/>
  <text x="480" y="316" text-anchor="middle" font-size="21" font-weight="800" fill="#b85a2b">Many-to-many</text>
  <text x="480" y="342" text-anchor="middle" font-size="16" fill="#555">both sides connect to many</text>

  <text x="674" y="38" font-size="19" font-weight="800" fill="#1f6b40">Embed array + maxItems</text>
  <text x="674" y="64" font-size="16" fill="#555">addresses, images, order status history</text>

  <text x="674" y="130" font-size="19" font-weight="800" fill="#245077">Child stores parent id + index</text>
  <text x="674" y="156" font-size="16" fill="#555">reviews, login sessions, shop → products</text>

  <text x="674" y="222" font-size="19" font-weight="800" fill="#a52a1d">Child only + counter in parent</text>
  <text x="674" y="248" font-size="16" fill="#555">logs, page views, IoT sensor readings</text>

  <text x="674" y="314" font-size="19" font-weight="800" fill="#b85a2b">1-side array OR link collection</text>
  <text x="674" y="340" font-size="16" fill="#555">tags/roles (array) · enrolments/follows (link)</text>
</svg>`;

/* Crisp 24x24 line icons for icards. */
const icoOne = iconSvg('<rect x="3" y="4" width="18" height="16" rx="2"/><line x1="7" y1="9" x2="17" y2="9"/><line x1="7" y1="14" x2="13" y2="14"/>', '#2f7d4f');
const icoTx = iconSvg('<polyline points="17 1 21 5 17 9"/><path d="M3 11V9a4 4 0 0 1 4-4h14"/><polyline points="7 23 3 19 7 15"/><path d="M21 13v2a4 4 0 0 1-4 4H3"/>', '#e08a1e');
const icoLink = iconSvg('<path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71"/><path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71"/>', '#336791');
const icoQ1 = iconSvg('<circle cx="12" cy="12" r="9"/><path d="M9.5 9a2.5 2.5 0 1 1 3.5 2.3c-.8.4-1 1-1 1.7"/><circle cx="12" cy="17" r=".6" fill="#336791"/>', '#336791');
const icoQ2 = iconSvg('<path d="M12 2L2 7l10 5 10-5-10-5z"/><path d="M2 17l10 5 10-5"/><path d="M2 12l10 5 10-5"/>', '#e08a1e');
const icoQ3 = iconSvg('<circle cx="6" cy="6" r="3"/><circle cx="18" cy="6" r="3"/><circle cx="12" cy="18" r="3"/><line x1="8.5" y1="7.5" x2="11" y2="15"/><line x1="15.5" y1="7.5" x2="13" y2="15"/>', '#2f7d4f');
const icoQ4 = iconSvg('<path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/><polyline points="9 12 11 14 15 10"/>', '#b85a2b');

export const slides = lamDeck({ chuong: 'Chapter 3 — Schema design', bai: '3.2' }, [
  {
    cover: true,
    t: 'One-to-few, one-to-many,<br>one-to-squillions,<br>many-to-many',
    sub: 'In MongoDB the right shape depends on how many.<br>Measured on CT Shop, with real mongosh output.',
  },

  {
    t: 'What you will get from this lesson',
    giua: true,
    body: `<p style="font-size:21px;margin:0">In MongoDB, <b>“one-to-many” is not one pattern</b> — the right shape depends on the upper bound:</p>
${steps([
      '<b>Cardinality first</b> — why “how many, at most, ever?” picks the storage shape',
      '<b>One-to-few</b> — embed an array and enforce the bound with <code class="i">$jsonSchema</code> <code class="i">maxItems</code>',
      '<b>One-to-many</b> — child points to parent + compound index, measured vs an array of ids',
      '<b>One-to-squillions</b> — the 16 MiB arithmetic (~17.4 B/id) and why the parent holds nothing',
      '<b>Many-to-many</b> — why two arrays drift, one-sided arrays + multikey index, and link collections',
    ])}
${two(
      box('Coming from SQL?', 'In SQL every one-to-many uses a foreign key on the “many” side, and many-to-many uses a join table. In MongoDB, addresses, reviews, and server logs each need a <b>different shape</b>.', 'lam'),
      box('Measured on CT Shop', 'Every option below is measured live on CT Shop (<b>MongoDB 8.0</b>) — real BSON byte sizes and <code class="i">explain()</code> counts instead of rules of thumb alone.', 'xanh'),
    )}`,
  },

  {
    t: 'Everyday picture: a wallet, a filing cabinet, a river',
    body: `${everydaySvg()}
<p style="font-size:22px;margin:0">Same phrase “has many”, <b>three different storage decisions</b>. Carrying a few cards in your wallet is effortless; stuffing every passing car into your wallet breaks it.</p>
${box('The core habit', 'Never jump straight to embed or reference. First ask: <b>“How many items can sit on the ‘many’ side — at most, ever?”</b>', 'xanh')}`,
  },

  {
    t: 'The cardinality question (6 Rules of Thumb, 2014)',
    body: `<p style="font-size:21px;margin:0">MongoDB’s classic <b>2014 “6 Rules of Thumb”</b> blog post gave us the standard three-tier vocabulary:</p>
${bang(['Cardinality', 'How many?', 'Examples', 'Default shape'], [
  ['One-to-few', 'A handful, known upper bound', 'addresses, phone numbers, shirt sizes', '<b>Embed</b> an array in the parent (+ validator bound)'],
  ['One-to-many', 'Hundreds to thousands', 'product reviews, lines of a long invoice', 'Separate collection; <b>child stores parent id</b> (or bounded id array)'],
  ['One-to-squillions', 'Unbounded, grows forever', 'log events, sensor readings, page views', 'Child stores parent id; <b>never anything in the parent</b>'],
], { co: 19, crit: true })}
${two(
  box('Rule 3 rough numbers', '<b>&gt; a couple hundred</b> on the “many” side ⇒ do not embed.<br><b>&gt; a few thousand</b> ⇒ do not even keep an array of ids.', 'lam'),
  box('Starting points, not laws', 'Treat those numbers as a starting point, then <b>measure</b> document sizes and query plans on real data — as we do next on CT Shop.', 'xanh'),
)}`,
  },

  {
    t: 'One-to-few: embed, and write the bound down',
    body: `<p style="font-size:20px;margin:0">Checkout needs all delivery addresses at once ⇒ embed them, and enforce <code class="i">maxItems: 5</code> in the validator (Lesson 1.3):</p>
${grp(runMongo(`db.khach.insertOne({ _id: 'KH0042', name: 'Ngô Hải Chi',
  diaChi: [{ nhan: 'Nhà', tinh: 'Đà Nẵng' }, { nhan: 'Công ty', tinh: 'Đà Nẵng' }] })
for (const n of ['Ký túc xá', 'Nhà bà', 'Nhà bạn', 'Kho']) {
  try {
    const r = db.khach.updateOne({ _id: 'KH0042' },
      { $push: { diaChi: { nhan: n, tinh: 'Huế' } } });
    print(n, '→ thêm', r.modifiedCount);
  } catch (e) { print(n, '→ lỗi', e.code, e.message); }
}`, `{ acknowledged: true, insertedId: 'KH0042' }
Ký túc xá → thêm 1
Nhà bà → thêm 1
Nhà bạn → thêm 1
Kho → lỗi 121 Document failed validation`, { sm: true, hl: [6], hlOut: [5] }))}
${box('Enforce “a few”, never hope for it', 'Addresses 3–5 succeed; the 6th fails with <b>error 121</b> (API turns it into “at most 5 addresses”). Without a validator, a mobile bug re-adding on app start grows the array forever, silently.', 'do2')}`,
  },

  {
    t: 'One-to-many: the child points to the parent',
    body: `${oneToManySvg()}
${two(
  grp(runMongo(`db.reviews.aggregate([
  { $group: { _id: '$productId', n: { $sum: 1 } } },
  { $sort: { n: -1 } }, { $limit: 3 }
]).toArray()`, `[
  { _id: 'SP002', n: 1591 },
  { _id: 'SP041', n: 92 },
  { _id: 'SP013', n: 91 }
]`, { sm: true, hlOut: [2] })),
  cot(
    box('Why separate reviews?', 'A product page shows the latest few, yet one hit product collects <b>1,591</b> — and each review has its own life (edit, report, moderate).', 'lam'),
    box('Default shape', 'Separate collection + <code class="i">productId</code> in child + compound index matching the page query.', 'xanh'),
  ),
  'r64',
)}`,
  },

  {
    t: 'One-to-many measured: 3 docs read out of 1,591',
    body: `${grp(runMongo(`db.reviews.find({ productId: 'SP002' }, { _id: 0, stars: 1, text: 1, createdAt: 1 })
  .sort({ createdAt: -1 }).limit(3).toArray()`, `[
  { stars: 2, text: 'Nhận xét số 5991', createdAt: ISODate('2026-09-07T15:00:00.000Z') },
  { stars: 2, text: 'Nhận xét số 5989', createdAt: ISODate('2026-09-07T13:00:00.000Z') },
  { stars: 3, text: 'Nhận xét số 5986', createdAt: ISODate('2026-09-07T10:00:00.000Z') }
]`, { sm: true }))}
${grp(runMongo(`db.reviews.find({ productId: 'SP002' }).sort({ createdAt: -1 }).limit(3)
  .explain('executionStats').executionStats.totalDocsExamined`, `3`, { sm: true, hlOut: [1] }))}
${box('Exact work done: 3 documents', 'SP002 has <b>1,591</b> reviews, yet the product page touches only <b>3</b>. The compound index <code class="i">{ productId: 1, createdAt: -1 }</code> already stores them in “this product, newest first” order (Chapter 4 explains field order).', 'xanh')}`,
  },

  {
    t: 'The alternative: an array of ids in the parent',
    body: `<p style="font-size:20px;margin:0">Many tutorials keep <code class="i">reviewIds: [ObjectId, …]</code> inside the product. Build it on CT Shop and measure:</p>
${grp(runMongo(`db.productRefs.aggregate([
  { $project: { soId: { $size: '$reviewIds' }, coByte: { $bsonSize: '$$ROOT' } } },
  { $sort: { soId: -1 } }, { $limit: 2 }
]).toArray()`, `[
  { _id: 'SP002', soId: 1591, coByte: 27564 },
  { _id: 'SP041', soId: 92, coByte: 1498 }
]`, { sm: true, hlOut: [2] }))}
${grp(runMongo(`const ids = db.productRefs.findOne({ _id: 'SP002' }).reviewIds;
const x = db.reviews.find({ _id: { $in: ids } }).sort({ createdAt: -1 })
  .limit(3).explain('executionStats').executionStats;
({ keys: x.totalKeysExamined, docs: x.totalDocsExamined })`, `{ keys: 2766, docs: 1591 }`, { sm: true, hlOut: [1] }))}
<p style="font-size:20px;margin:0;color:#a52a1d;font-weight:700">Two costs: 27,564 bytes loaded on every product view + 2,766 keys &amp; 1,591 docs scanned just to show 3 reviews.</p>`,
  },

  {
    t: 'Parent referencing vs child referencing',
    body: `${refCompareSvg()}
${two(
  box('When child referencing IS fine', 'A <b>bounded list the parent owns</b> — e.g. a playlist of ≤ 100 songs in user order. For “everything pointing to me”, put the ref in the child.', 'xanh'),
  box('Using Mongoose? (SDN302 3.2)', '<code class="i">ref</code> + <code class="i">populate()</code> is the “two queries” pattern from Lesson 3.1 — it does <b>not</b> remove the bloat or <code class="i">$in</code> cost of an unbounded array of ids.', 'lam'),
)}`,
  },

  {
    t: 'One-to-squillions: do the arithmetic',
    body: `${grp(runMongo(`const b = (27564 - 1498) / (1591 - 92);
print(b.toFixed(1), 'byte mỗi id ⇒ trần 16 MiB ≈', Math.floor(16 * 1024 * 1024 / b), 'id')`, `17.4 byte mỗi id ⇒ trần 16 MiB ≈ 964821 id`, { sm: true, hlOut: [1] }))}
${squillionsSvg()}
${box('Rule for unbounded data', 'For page views, events, logs, and sensor readings, the parent stores <b>nothing</b> about children; each child stores the parent id (indexed). Need a count (“1.2M views”)? Keep a <b>counter</b> (computed pattern, Lesson 3.3).', 'xanh')}`,
  },

  {
    t: 'Trap: “the parent should know its children”',
    body: `${vsd(
      `${mongosh(`// OOP habit: product.reviews
{ _id: 'SP002', name: '...',
  reviewIds: [id1, id2, /* … */] }
// $push on every new review`, { sm: true })}
<ul style="font-size:19px;margin-top:8px">
  <li>Looks clean in a demo with 10 reviews</li>
  <li>One viral product ⇒ doc rewritten on every <code class="i">$push</code> (Lesson 3.5)</li>
  <li>Product page drags thousands of unused ids</li>
  <li>Eventually <code class="i">$push</code> crashes at <b>16 MiB</b></li>
</ul>`,
      `${mongosh(`// reviews collection (child → parent)
{ productId: 'SP002', stars: 5,
  text: '...', createdAt: ISODate(...) }
// index: { productId: 1, createdAt: -1 }`, { sm: true })}
<ul style="font-size:19px;margin-top:8px">
  <li>Product document stays tiny and constant size</li>
  <li>Page reads only the 3 reviews it displays</li>
  <li>Scales from 10 to 10 million reviews</li>
  <li>No 16 MiB wall, ever</li>
</ul>`,
      '✗ Wrong — OOP habit in MongoDB',
      '✓ Right — reference from the child',
    )}
${box('One question prevents the bug', 'Ask: <b>“How many, at most, ever?”</b> If you cannot commit to a hard upper bound, the reference belongs in the <b>child</b>.', 'lam')}`,
  },

  {
    t: 'Many-to-many: two arrays & the half-finished write',
    body: `${halfWriteSvg()}
${grp(runMongo(`db.sv.updateOne({ _id: 'SV1' }, { $addToSet: { lop: 'L2' } });
print('— tiến trình chết trước lệnh ghi thứ hai —')
db.sv.aggregate([
  { $unwind: '$lop' },
  { $lookup: { from: 'lop', localField: 'lop', foreignField: '_id', as: 'l' } },
  { $match: { $expr: { $not: { $in: ['$_id', { $first: '$l.sv' }] } } } },
  { $project: { sv: '$_id', lop: 1, _id: 0 } }
]).toArray()`, `— tiến trình chết trước lệnh ghi thứ hai —
[ { lop: 'L2', sv: 'SV1' } ]`, { sm: true, hl: [1], hlOut: [2] }))}
<p style="font-size:19px;margin:0;color:#a52a1d;font-weight:700">Two arrays = two copies of the same fact (Lesson 3.1). Detecting drift needs a nightly $lookup repair job.</p>`,
  },

  {
    t: 'Three ways to model many-to-many',
    body: `${icards([
      [icoOne, 'Array on ONE side', 'Keep ids on the <b>bounded, most-read</b> side (<code class="i">sv.lop</code>, ≤ ~10 classes) + index <code class="i" style="white-space:nowrap">{ lop: 1 }</code>.'],
      [icoTx, 'Both sides + tx', 'Keep arrays on both sides for 1-read on both screens, wrapped in a <b>transaction</b> (Ch. 6).'],
      [icoLink, 'Link collection', 'One doc per edge when the relationship has <b>its own attributes</b> + unique compound index.'],
    ], 3, { fs: 18 })}
${bang(['When to use', 'Pattern', 'Examples & trade-off'], [
  ['Small & read together', 'Array of ids on ONE side + multikey index', 'product ↔ tags, user ↔ roles<br>reverse query: <code class="i" style="white-space:nowrap">db.sv.find({ lop: \'L1\' })</code>'],
  ['Both sides must be 1 read', 'Arrays on both sides + transaction', 'Rare; budget for a transaction on every write + consistency check'],
  ['Edge has its own data', 'Link collection + unique compound index', 'enrolments, memberships, order ↔ coupon usage · join via <code class="i">$lookup</code>'],
], { co: 18, crit: true })}
${box('Start from the simplest', 'Prefer a <b>one-sided array</b> when small and bounded; switch to a <b>link collection</b> the moment the relationship needs its own fields.', 'xanh')}`,
  },

  {
    t: 'The link collection: when the edge has attributes',
    body: `<p style="font-size:20px;margin:0">An enrolment has its own fields (<code class="i">vao</code> date joined, <code class="i">tienDo</code> progress) — an entity of its own, like a SQL join table:</p>
${grp(runMongo(`db.dangKy.insertMany([
  { sv: 'SV1', lop: 'L1', vao: new Date('2026-09-05'), tienDo: 0.8 },
  { sv: 'SV2', lop: 'L1', vao: new Date('2026-09-06'), tienDo: 0.3 },
  { sv: 'SV1', lop: 'L2', vao: new Date('2026-11-20'), tienDo: 0 }
]).insertedIds
try { db.dangKy.insertOne({ sv: 'SV1', lop: 'L2', vao: new Date(), tienDo: 0 }) }
catch (e) { print(e.code, '—', e.errmsg.slice(0, 70)) }
db.dangKy.find({ lop: 'L1' }, { _id: 0, sv: 1, tienDo: 1 }).sort({ tienDo: -1 }).toArray()`, `{ '0': ObjectId('6b04b912ec21be27c6210dd1'), '1': ObjectId('6b04b912ec21be27c6210dd2'),
  '2': ObjectId('6b04b912ec21be27c6210dd3') }
11000 — E11000 duplicate key error collection: ch3.dangKy index: sv_1_lop_1 du
[ { sv: 'SV1', tienDo: 0.8 }, { sv: 'SV2', tienDo: 0.3 } ]`, { sm: true, hl: [6], hlOut: [3] }))}
${two(
  box('Unique compound index', '<code class="i" style="white-space:nowrap">{ sv: 1, lop: 1 }</code> makes “enrol twice” impossible (<b>E11000</b>) — a guarantee two arrays never give. One atomic write, zero drift.', 'xanh'),
  box('Second index for class roster', '<code class="i" style="white-space:nowrap">{ lop: 1 }</code> serves the class list sorted by progress. Need “student + classes” together? Use <code class="i">$lookup</code> or a small cache.', 'lam'),
)}`,
  },

  {
    t: 'At work: the “followers” field',
    body: `${followersSvg()}
${box('Why code review caught this early', 'Adding <code class="i">followers</code> and <code class="i">following</code> arrays looks simple in sprint 1, until one celebrity account hits 16 MiB or a failed second push corrupts counts. A <code class="i">follows</code> link collection + two counters scales effortlessly.', 'lam')}`,
  },

  {
    t: 'Choosing the right relationship shape',
    body: `${decisionSvg()}
${box('Done-when checklist for your project', 'Write one line per relationship: <b>few / many / squillions — upper bound N — shape — index</b>.', 'xanh')}`,
  },

  {
    t: 'What an interviewer will ask',
    body: `${icards([
      [icoQ1, '“Model one-to-many in MongoDB?”', 'Depends on how many: <b>embed</b> for a bounded few; <b>child-references-parent + index</b> for many; <b>nothing in parent</b> for unbounded.'],
      [icoQ2, '“Why not keep child ids in the parent?”', 'Parent bloats with every child, reads carry unused ids, and “latest N” becomes a huge <code class="i">$in</code> + sort. Only for bounded, owned lists.'],
      [icoQ3, '“How do you do many-to-many?”', 'Array of ids on the bounded side + <b>multikey index</b>; <b>link collection</b> + unique compound index when edge has data; two arrays need a transaction.'],
      [icoQ4, '“Enforce ‘at most 5 addresses’?”', '<code class="i">$jsonSchema</code> <code class="i">maxItems</code> in the DB validator, plus a check in the API for a clear user-facing error message.'],
    ], 2, { fs: 19 })}
${box('Interview habit', 'Before drawing collections on the whiteboard, always ask: <b>“What is the maximum cardinality, and what are the top read screens?”</b>', 'lam')}`,
  },

  {
    t: 'Practice: classify & index (with answers)',
    body: `${bang(['Relationship', 'Cardinality', 'Recommended shape & index'], [
      ['User ↔ login sessions', 'Many (expire)', 'Separate collection + <code class="i">userId</code> in child + TTL index (Ch. 4)'],
      ['Product ↔ images', 'Few (≤ 10)', 'Embed image URLs + <code class="i">maxItems</code> validator'],
      ['Order ↔ status history', 'Few (≤ ~10)', 'Embed inside the order (part of the order lifecycle)'],
      ['Shop ↔ products', 'Many', 'Separate collection + <code class="i">shopId</code> in each product'],
      ['IoT device ↔ readings', 'Squillions', '<code class="i">deviceId</code> in reading; bucket (3.4) or time series collection'],
    ], { co: 18, crit: true, cap: '1. Classify each relationship and pick a shape' })}
${two(
  box('2. Single-sided array + explain', '<code class="i" style="font-size:16px;white-space:nowrap">db.sv.createIndex({ lop: 1 })</code><br><code class="i" style="font-size:16px;white-space:nowrap">db.sv.find({ lop: \'L1\' }, { ten: 1 }).explain(...)</code><br>Plan shows <b>IXSCAN</b> on <code class="i" style="font-size:16px">lop_1</code> (<code class="i" style="font-size:16px;white-space:nowrap">isMultiKey: true</code>).', 'xanh'),
  box('3. “My classes, newest first”', '<code class="i" style="font-size:16px;white-space:nowrap">db.dangKy.createIndex({ sv: 1, vao: -1 })</code><br><code class="i" style="font-size:16px;white-space:nowrap">db.dangKy.find({ sv: \'SV1\' }).sort({ vao: -1 })</code><br>→ L2 (20/11), then L1 (05/09). <code class="i" style="font-size:16px;white-space:nowrap">{ sv, lop }</code> can’t sort by date.', 'lam'),
)}`,
  },

  {
    t: 'Check yourself',
    giua: true,
    body: `${steps([
      'Why did <code class="i">db.productRefs</code> with <code class="i">reviewIds</code> examine <b>1,591 docs and 2,766 keys</b> for 3 reviews, while <code class="i">db.reviews</code> with <code class="i">{ productId: 1, createdAt: -1 }</code> examined only <b>3 docs</b>?',
      'Roughly how many <code class="i">ObjectId</code>s fit in a single 16 MiB document — and what should the parent store instead for one-to-squillions?',
      'When should you switch a many-to-many design from a one-sided array to a <b>link collection</b>, and what index protects it?',
    ])}
${box('Answers', '<b>1)</b> <code class="i">$in</code> with 1,591 ids fetches all 1,591 reviews to sort them; the compound index already stores SP002’s reviews newest-first.<br><b>2)</b> ~17.4 B/id ⇒ under 965K ids (~964,821). Keep nothing in the parent (or a counter — Lesson 3.3).<br><b>3)</b> When the edge has its own attributes (date, progress, grade); protect it with a unique compound index such as <code class="i" style="white-space:nowrap">{ sv: 1, lop: 1 }</code>.', 'xanh')}`,
  },

  {
    t: 'Key terms & summary',
    body: `${bang(['Term', 'Meaning'], [
      ['Cardinality', 'How many items can sit on the “many” side — the deciding input for schema shape.'],
      ['One-to-few', 'Small, bounded set: embed an array and enforce the bound (<code class="i">maxItems</code>).'],
      ['One-to-many', 'Hundreds–thousands: separate collection, child stores parent id + matching index.'],
      ['One-to-squillions', 'Unbounded: parent stores nothing about children; keep counters instead of lists.'],
      ['Parent referencing', 'Child holds parent id (<code class="i">productId</code> in a review) — default for one-to-many.'],
      ['Child referencing', 'Parent holds array of child ids; only for bounded, owned lists (e.g. playlist).'],
      ['Link collection', 'One doc per edge with its own attributes, protected by a unique compound index.'],
    ], { co: 17, crit: true })}
${two(
  box('Summary rule', '<b>“How many, at most, ever?”</b> — few ⇒ embed + <code class="i">maxItems</code>; many ⇒ child → parent + index; squillions ⇒ nothing in parent; M:N ⇒ 1-side array or link collection.', 'xanh'),
  box('Next: Lesson 3.3', '<b>Computed pattern &amp; counters</b> — how to show “1.2M views” or follower counts fast without storing unbounded arrays.', 'lam'),
)}`,
  },
]);
