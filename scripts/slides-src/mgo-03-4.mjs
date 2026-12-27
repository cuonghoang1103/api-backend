/**
 * mgo-03-4 — MongoDB · Chapter 3 · Lesson 3.4 "Patterns II: bucket, outlier, polymorphic, schema versioning, tree" (slide EN).
 * Source: ngu-canh/bai-web.html (Chapter 3 · Lesson 3.4). Every mongosh query & output is copied verbatim from real runs.
 */
import { lamDeck, mongosh, runMongo, bang, two, cot, box, icards, iconSvg, hub, flow, vsd, c } from './_mgo-chung.mjs';

export const deck = {
  key: 'mgo-03-4',
  code: 'MGO 3.4',
  title: 'Patterns II: bucket, outlier, polymorphic, schema versioning, tree',
  sub: 'Five advanced schema patterns for data that breaks the simple rules',
};

/* SVG 1 (Slide 4): Bucket pattern — 60 tiny readings grouped into 1 hourly bucket. */
const bucketSvg = () => `<svg viewBox="0 0 1110 205" width="1110" height="205" font-family="Arial">
  <defs><marker id="mB" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#b85a2b"/></marker></defs>
  <rect x="10" y="8" width="430" height="190" rx="12" fill="#fdf0ee" stroke="#c0392b" stroke-width="2.5"/>
  <text x="225" y="34" text-anchor="middle" font-size="19" font-weight="800" fill="#a52a1d">1 doc per reading (doLe)</text>
  <rect x="26" y="46" width="398" height="32" rx="6" fill="#fff" stroke="#e3a59c" stroke-width="1.5"/>
  <text x="38" y="67" font-size="16" font-family="Menlo,monospace" fill="#333">{ sensor:'S3', ts:00:00, t:24.6 }</text>
  <rect x="26" y="84" width="398" height="32" rx="6" fill="#fff" stroke="#e3a59c" stroke-width="1.5"/>
  <text x="38" y="105" font-size="16" font-family="Menlo,monospace" fill="#333">{ sensor:'S3', ts:00:01, t:24.3 }</text>
  <rect x="26" y="122" width="398" height="32" rx="6" fill="#fff" stroke="#e3a59c" stroke-width="1.5" stroke-dasharray="5 4"/>
  <text x="225" y="143" text-anchor="middle" font-size="16" fill="#777">… 58 more docs for this hour …</text>
  <text x="225" y="182" text-anchor="middle" font-size="16" font-weight="700" fill="#a52a1d">sensor &amp; ts repeated 60× · 60 index entries</text>

  <line x1="448" y1="102" x2="554" y2="102" stroke="#b85a2b" stroke-width="4" marker-end="url(#mB)"/>
  <text x="492" y="80" text-anchor="middle" font-size="20" font-weight="800" fill="#b85a2b">60 → 1</text>
  <text x="492" y="128" text-anchor="middle" font-size="16" fill="#555">per hour</text>

  <rect x="565" y="8" width="535" height="190" rx="12" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="832" y="34" text-anchor="middle" font-size="19" font-weight="800" fill="#1f6b40">1 hourly bucket (doGom)</text>
  <rect x="583" y="46" width="499" height="32" rx="6" fill="#fff" stroke="#9fd0b2" stroke-width="1.5"/>
  <text x="595" y="67" font-size="16" font-family="Menlo,monospace" fill="#333">sensor: 'S3', start: 2026-11-01T00:00Z</text>
  <rect x="583" y="84" width="499" height="32" rx="6" fill="#fff3c4" stroke="#e08a1e" stroke-width="1.5"/>
  <text x="595" y="105" font-size="16" font-weight="700" font-family="Menlo,monospace" fill="#7a3d12">n: 60, tong: 1551.6, min: 24.3, max: 27.4</text>
  <rect x="583" y="122" width="499" height="32" rx="6" fill="#fff" stroke="#9fd0b2" stroke-width="1.5"/>
  <text x="595" y="143" font-size="16" font-family="Menlo,monospace" fill="#333">do: [ {p:0, t:24.6}, {p:1, t:24.3}, … ]</text>
  <text x="832" y="182" text-anchor="middle" font-size="16" font-weight="700" fill="#1f6b40">1 doc · 1 index entry · pre-computed stats</text>
</svg>`;

/* SVG 2 (Slide 6): Outlier pattern — typical book vs bestseller overflow. */
const outlierSvg = () => `<svg viewBox="0 0 1110 296" width="1110" height="296" font-family="Arial">
  <defs>
    <marker id="mO" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#b85a2b"/></marker>
    <marker id="mOG" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#2f7d4f"/></marker>
  </defs>
  <rect x="10" y="8" width="445" height="96" rx="12" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="28" y="36" font-size="19" font-weight="800" fill="#1f6b40">SP011 — typical book (99%)</text>
  <text x="28" y="65" font-size="16" font-family="Menlo,monospace" fill="#333">buyers: ['KH0', … 'KH24'] (25 · 338 B)</text>
  <text x="28" y="90" font-size="16" fill="#555">No hasExtras flag — fits in one tiny doc</text>

  <line x1="460" y1="56" x2="552" y2="56" stroke="#2f7d4f" stroke-width="3.5" marker-end="url(#mOG)"/>
  <text x="496" y="40" text-anchor="middle" font-size="16" font-weight="700" fill="#1f6b40">fast path</text>

  <rect x="560" y="14" width="540" height="84" rx="12" fill="#eef4fa" stroke="#336791" stroke-width="2"/>
  <text x="830" y="49" text-anchor="middle" font-size="19" font-weight="800" fill="#245077">✓ 1 read from muaSach — done</text>
  <text x="830" y="76" text-anchor="middle" font-size="16" fill="#555">Never penalised by the rare bestseller</text>

  <rect x="10" y="122" width="445" height="166" rx="12" fill="#fff7ef" stroke="#e08a1e" stroke-width="2.5"/>
  <text x="28" y="152" font-size="19" font-weight="800" fill="#b85a2b">SP010 — bestseller (main doc)</text>
  <text x="28" y="182" font-size="16" font-family="Menlo,monospace" fill="#333">buyers: [1,000 embedded] (14,825 B)</text>
  <rect x="28" y="198" width="210" height="34" rx="7" fill="#fff3c4" stroke="#e08a1e" stroke-width="2"/>
  <text x="133" y="221" text-anchor="middle" font-size="17" font-weight="800" font-family="Menlo,monospace" fill="#9a4a12">hasExtras: true</text>
  <text x="28" y="264" font-size="16" font-family="Menlo,monospace" fill="#555">guard: 'buyers.999': {$exists:false}</text>

  <line x1="460" y1="205" x2="552" y2="205" stroke="#b85a2b" stroke-width="3.5" stroke-dasharray="7 5" marker-end="url(#mO)"/>
  <text x="496" y="185" text-anchor="middle" font-size="16" font-weight="700" fill="#b85a2b">overflow</text>
  <text x="496" y="232" text-anchor="middle" font-size="16" fill="#555">upsert</text>

  <rect x="560" y="122" width="540" height="166" rx="12" fill="#fdf0ee" stroke="#c0392b" stroke-width="2.5" stroke-dasharray="7 4"/>
  <text x="830" y="150" text-anchor="middle" font-size="18" font-weight="800" fill="#a52a1d">muaTran — overflow docs (max 1,000 each)</text>
  <rect x="580" y="166" width="154" height="78" rx="8" fill="#fff" stroke="#c0392b" stroke-width="2"/>
  <text x="657" y="192" text-anchor="middle" font-size="16" font-weight="700" fill="#a52a1d">Overflow #1</text>
  <text x="657" y="216" text-anchor="middle" font-size="16" font-family="Menlo,monospace" fill="#333">SP010 · n:1000</text>
  <rect x="753" y="166" width="154" height="78" rx="8" fill="#fff" stroke="#c0392b" stroke-width="2"/>
  <text x="830" y="192" text-anchor="middle" font-size="16" font-weight="700" fill="#a52a1d">Overflow #2</text>
  <text x="830" y="216" text-anchor="middle" font-size="16" font-family="Menlo,monospace" fill="#333">SP010 · n:1000</text>
  <rect x="926" y="166" width="154" height="78" rx="8" fill="#fff" stroke="#c0392b" stroke-width="2"/>
  <text x="1003" y="192" text-anchor="middle" font-size="16" font-weight="700" fill="#a52a1d">Overflow #3</text>
  <text x="1003" y="216" text-anchor="middle" font-size="16" font-family="Menlo,monospace" fill="#333">SP010 · n:500</text>
  <text x="830" y="272" text-anchor="middle" font-size="16" fill="#555">Read only when hasExtras is true and user clicks "see all"</text>
</svg>`;

/* SVG 3 (Slide 8): Polymorphic collection — mixed shapes + discriminator. */
const polySvg = () => `<svg viewBox="0 0 1110 282" width="1110" height="282" font-family="Arial">
  <rect x="10" y="8" width="1090" height="266" rx="14" fill="#eef4fa" stroke="#336791" stroke-width="3"/>
  <rect x="10" y="8" width="1090" height="44" rx="12" fill="#336791"/>
  <text x="555" y="37" text-anchor="middle" font-size="20" font-weight="800" fill="#fff">products collection — one collection, indexed on category (discriminator)</text>

  <rect x="30" y="68" width="330" height="190" rx="10" fill="#fff" stroke="#336791" stroke-width="2.5"/>
  <rect x="46" y="82" width="215" height="32" rx="6" fill="#eef4fa" stroke="#336791" stroke-width="1.5"/>
  <text x="153" y="104" text-anchor="middle" font-size="16" font-weight="800" font-family="Menlo,monospace" fill="#245077">category: 'laptop'</text>
  <text x="48" y="142" font-size="16" font-family="Menlo,monospace" fill="#555">_id, name, price</text>
  <text x="48" y="170" font-size="16" font-weight="700" font-family="Menlo,monospace" fill="#245077">specs: { ramGB, cpu }</text>
  <line x1="46" y1="194" x2="344" y2="194" stroke="#d8e3ee" stroke-width="1.5"/>
  <text x="48" y="220" font-size="16" font-weight="700" fill="#245077">Validator rule:</text>
  <text x="48" y="244" font-size="16" fill="#555">must have specs.ramGB</text>

  <rect x="390" y="68" width="330" height="190" rx="10" fill="#fff" stroke="#2f7d4f" stroke-width="2.5"/>
  <rect x="406" y="82" width="195" height="32" rx="6" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="1.5"/>
  <text x="503" y="104" text-anchor="middle" font-size="16" font-weight="800" font-family="Menlo,monospace" fill="#1f6b40">category: 'book'</text>
  <text x="408" y="142" font-size="16" font-family="Menlo,monospace" fill="#555">_id, name, price</text>
  <text x="408" y="170" font-size="16" font-weight="700" font-family="Menlo,monospace" fill="#1f6b40">author, pages</text>
  <line x1="406" y1="194" x2="704" y2="194" stroke="#cfe6d8" stroke-width="1.5"/>
  <text x="408" y="220" font-size="16" font-weight="700" fill="#1f6b40">Validator rule:</text>
  <text x="408" y="244" font-size="16" fill="#555">must have author &amp; pages</text>

  <rect x="750" y="68" width="330" height="190" rx="10" fill="#fff" stroke="#e08a1e" stroke-width="2.5"/>
  <rect x="766" y="82" width="245" height="32" rx="6" fill="#fff7ef" stroke="#e08a1e" stroke-width="1.5"/>
  <text x="888" y="104" text-anchor="middle" font-size="16" font-weight="800" font-family="Menlo,monospace" fill="#9a4a12">category: 'accessory'</text>
  <text x="768" y="142" font-size="16" font-family="Menlo,monospace" fill="#555">_id, name, price</text>
  <text x="768" y="170" font-size="16" font-weight="700" font-family="Menlo,monospace" fill="#9a4a12">warrantyMonths</text>
  <line x1="766" y1="194" x2="1064" y2="194" stroke="#f0d9c0" stroke-width="1.5"/>
  <text x="768" y="220" font-size="16" font-weight="700" fill="#9a4a12">Validator rule:</text>
  <text x="768" y="244" font-size="16" fill="#555">int in [0, 36] (practice)</text>
</svg>`;

/* SVG 4 (Slide 10): Schema versioning v1 -> v2 shape transition. */
const verSvg = () => `<svg viewBox="0 0 1110 192" width="1110" height="192" font-family="Arial">
  <defs><marker id="mV" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#b85a2b"/></marker></defs>
  <rect x="10" y="8" width="405" height="176" rx="12" fill="#fff7ef" stroke="#e08a1e" stroke-width="2.5"/>
  <text x="212" y="36" text-anchor="middle" font-size="19" font-weight="800" fill="#b85a2b">v1 shape (200 existing docs)</text>
  <rect x="26" y="50" width="373" height="84" rx="8" fill="#fff" stroke="#e8c8a2" stroke-width="1.5"/>
  <text x="40" y="80" font-size="17" font-family="Menlo,monospace" fill="#333">{ _id: 'KH0001',</text>
  <text x="58" y="112" font-size="17" font-family="Menlo,monospace" fill="#9a4a12">phone: '0946155540' }</text>
  <text x="212" y="166" text-anchor="middle" font-size="16" fill="#555">52 with phone · 148 without phone</text>

  <line x1="422" y1="96" x2="554" y2="96" stroke="#b85a2b" stroke-width="4" marker-end="url(#mV)"/>
  <text x="480" y="76" text-anchor="middle" font-size="18" font-weight="800" font-family="Menlo,monospace" fill="#b85a2b">docKhach()</text>
  <text x="480" y="126" text-anchor="middle" font-size="16" fill="#555">in memory</text>

  <rect x="562" y="8" width="538" height="176" rx="12" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="831" y="36" text-anchor="middle" font-size="19" font-weight="800" fill="#1f6b40">v2 shape (multiple typed phones)</text>
  <rect x="578" y="50" width="506" height="96" rx="8" fill="#fff" stroke="#9fd0b2" stroke-width="1.5"/>
  <text x="592" y="76" font-size="16" font-family="Menlo,monospace" fill="#333">{ _id: 'KH0001', <tspan font-weight="700" fill="#1f6b40">schemaVersion: 2</tspan>,</text>
  <text x="608" y="104" font-size="16" font-family="Menlo,monospace" fill="#333">phones: [{ loai:'di động', so:'0946155540' },</text>
  <text x="656" y="130" font-size="16" font-family="Menlo,monospace" fill="#333">{ loai:'công ty', so:'02363888999' }] }</text>
  <text x="831" y="172" text-anchor="middle" font-size="16" font-weight="700" fill="#1f6b40">Old &amp; new documents live side by side safely</text>
</svg>`;

/* SVG 5 (Slide 12): Rolling-deploy collision with one-shot updateMany. */
const trapSvg = () => `<svg viewBox="0 0 1110 132" width="1110" height="132" font-family="Arial">
  <defs><marker id="mT" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#c0392b"/></marker></defs>
  <rect x="10" y="8" width="295" height="116" rx="10" fill="#fff7ef" stroke="#e08a1e" stroke-width="2.5"/>
  <text x="157" y="38" text-anchor="middle" font-size="19" font-weight="800" fill="#b85a2b">Old pods (v1)</text>
  <text x="157" y="68" text-anchor="middle" font-size="16" fill="#555">still live during rollout</text>
  <text x="157" y="96" text-anchor="middle" font-size="16" font-weight="700" fill="#b85a2b">keep writing v1 docs</text>

  <line x1="308" y1="66" x2="354" y2="66" stroke="#c0392b" stroke-width="3.5" marker-end="url(#mT)"/>

  <rect x="362" y="8" width="386" height="116" rx="10" fill="#fdf0ee" stroke="#c0392b" stroke-width="2.5"/>
  <text x="555" y="38" text-anchor="middle" font-size="19" font-weight="800" fill="#a52a1d">DB mid-updateMany</text>
  <text x="555" y="68" text-anchor="middle" font-size="16" fill="#555">minutes of mixed v1 &amp; v2 rows</text>
  <text x="555" y="96" text-anchor="middle" font-size="16" font-weight="700" fill="#a52a1d">unfiltered write clobbers live edits</text>

  <line x1="752" y1="66" x2="798" y2="66" stroke="#c0392b" stroke-width="3.5" marker-end="url(#mT)"/>

  <rect x="805" y="8" width="295" height="116" rx="10" fill="#fdf0ee" stroke="#c0392b" stroke-width="2.5"/>
  <text x="952" y="38" text-anchor="middle" font-size="19" font-weight="800" fill="#a52a1d">New pods (v2)</text>
  <text x="952" y="68" text-anchor="middle" font-size="16" fill="#555">expect phones array</text>
  <text x="952" y="96" text-anchor="middle" font-size="16" font-weight="700" fill="#a52a1d">✗ crash on unmigrated v1</text>
</svg>`;

/* SVG 6 (Slide 13): CT Shop category tree + three representations of laptop-gaming. */
const treeSvg = () => `<svg viewBox="0 0 1110 322" width="1110" height="322" font-family="Arial">
  <!-- Edges -->
  <line x1="226" y1="60" x2="126" y2="98" stroke="#8a8a8a" stroke-width="2.5"/>
  <line x1="226" y1="60" x2="352" y2="98" stroke="#8a8a8a" stroke-width="2.5"/>
  <line x1="126" y1="148" x2="126" y2="184" stroke="#8a8a8a" stroke-width="2.5"/>
  <line x1="352" y1="148" x2="352" y2="184" stroke="#8a8a8a" stroke-width="2.5"/>
  <line x1="126" y1="234" x2="126" y2="264" stroke="#e08a1e" stroke-width="3"/>
  <line x1="537" y1="60" x2="537" y2="98" stroke="#8a8a8a" stroke-width="2.5"/>

  <!-- Level 0 -->
  <rect x="121" y="10" width="210" height="50" rx="9" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <text x="226" y="32" text-anchor="middle" font-size="17" font-weight="800" fill="#245077">Điện tử</text>
  <text x="226" y="51" text-anchor="middle" font-size="16" font-family="Menlo,monospace" fill="#555">dien-tu</text>

  <rect x="460" y="10" width="154" height="50" rx="9" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="537" y="32" text-anchor="middle" font-size="17" font-weight="800" fill="#1f6b40">Sách</text>
  <text x="537" y="51" text-anchor="middle" font-size="16" font-family="Menlo,monospace" fill="#555">sach</text>

  <!-- Level 1 -->
  <rect x="21" y="98" width="210" height="50" rx="9" fill="#eef4fa" stroke="#336791" stroke-width="2"/>
  <text x="126" y="120" text-anchor="middle" font-size="17" font-weight="700" fill="#245077">Máy tính</text>
  <text x="126" y="139" text-anchor="middle" font-size="16" font-family="Menlo,monospace" fill="#555">may-tinh</text>

  <rect x="255" y="98" width="194" height="50" rx="9" fill="#eef4fa" stroke="#336791" stroke-width="2"/>
  <text x="352" y="120" text-anchor="middle" font-size="17" font-weight="700" fill="#245077">Phụ kiện</text>
  <text x="352" y="139" text-anchor="middle" font-size="16" font-family="Menlo,monospace" fill="#555">phu-kien</text>

  <rect x="460" y="98" width="154" height="50" rx="9" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2"/>
  <text x="537" y="120" text-anchor="middle" font-size="17" font-weight="700" fill="#1f6b40">Sách CSDL</text>
  <text x="537" y="139" text-anchor="middle" font-size="16" font-family="Menlo,monospace" fill="#555">sach-csdl</text>

  <!-- Level 2 -->
  <rect x="31" y="184" width="190" height="50" rx="9" fill="#eef4fa" stroke="#336791" stroke-width="2"/>
  <text x="126" y="206" text-anchor="middle" font-size="17" font-weight="700" fill="#245077">Laptop</text>
  <text x="126" y="225" text-anchor="middle" font-size="16" font-family="Menlo,monospace" fill="#555">laptop</text>

  <rect x="265" y="184" width="174" height="50" rx="9" fill="#eef4fa" stroke="#336791" stroke-width="2"/>
  <text x="352" y="206" text-anchor="middle" font-size="17" font-weight="700" fill="#245077">Chuột</text>
  <text x="352" y="225" text-anchor="middle" font-size="16" font-family="Menlo,monospace" fill="#555">chuot</text>

  <!-- Level 3 (spotlight node) -->
  <rect x="10" y="264" width="232" height="50" rx="9" fill="#fff3c4" stroke="#e08a1e" stroke-width="3"/>
  <text x="126" y="286" text-anchor="middle" font-size="17" font-weight="800" fill="#9a4a12">Laptop gaming</text>
  <text x="126" y="305" text-anchor="middle" font-size="16" font-family="Menlo,monospace" fill="#7a3d12">laptop-gaming</text>

  <!-- Right spotlight card -->
  <rect x="635" y="10" width="465" height="304" rx="12" fill="#fffaf5" stroke="#e08a1e" stroke-width="2.5"/>
  <text x="867" y="40" text-anchor="middle" font-size="19" font-weight="800" fill="#b85a2b">3 encodings on laptop-gaming</text>

  <rect x="653" y="54" width="429" height="66" rx="8" fill="#eef4fa" stroke="#336791" stroke-width="1.8"/>
  <text x="668" y="79" font-size="16" font-weight="800" fill="#245077">1 · Parent reference (cha)</text>
  <text x="668" y="105" font-size="16" font-family="Menlo,monospace" fill="#333">cha: 'laptop'</text>

  <rect x="653" y="132" width="429" height="72" rx="8" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="1.8"/>
  <text x="668" y="157" font-size="16" font-weight="800" fill="#1f6b40">2 · Ancestors array (toTien)</text>
  <text x="668" y="185" font-size="16" font-family="Menlo,monospace" fill="#333">['dien-tu','may-tinh','laptop']</text>

  <rect x="653" y="216" width="429" height="82" rx="8" fill="#fff3c4" stroke="#e08a1e" stroke-width="1.8"/>
  <text x="668" y="241" font-size="16" font-weight="800" fill="#9a4a12">3 · Materialised path (duong)</text>
  <text x="668" y="267" font-size="16" font-family="Menlo,monospace" fill="#333">',dien-tu,may-tinh,laptop,</text>
  <text x="682" y="289" font-size="16" font-family="Menlo,monospace" fill="#333">laptop-gaming,'</text>
</svg>`;

/* SVG 7 (Slide 17): Smart-farm IoT before vs after migration. */
const iotSvg = () => `<svg viewBox="0 0 1110 232" width="1110" height="232" font-family="Arial">
  <defs><marker id="mI" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#2f7d4f"/></marker></defs>
  <rect x="10" y="10" width="420" height="212" rx="12" fill="#fdf0ee" stroke="#c0392b" stroke-width="2.5"/>
  <text x="220" y="42" text-anchor="middle" font-size="21" font-weight="800" fill="#a52a1d">Before — 30M tiny docs</text>
  <text x="32" y="76" font-size="17" fill="#333">• 1 document per sensor reading</text>
  <text x="32" y="104" font-size="17" fill="#333">• Daily chart scans every minute:</text>
  <rect x="32" y="118" width="376" height="32" rx="6" fill="#c0392b"/>
  <text x="220" y="140" text-anchor="middle" font-size="17" font-weight="800" fill="#fff">1,440 docs read / sensor / day</text>
  <text x="32" y="182" font-size="17" fill="#a52a1d" font-weight="700">Huge index · slow dashboard</text>
  <text x="32" y="206" font-size="16" fill="#555">Buying a bigger server only hides it</text>

  <line x1="442" y1="116" x2="656" y2="116" stroke="#2f7d4f" stroke-width="4" marker-end="url(#mI)"/>
  <text x="542" y="80" text-anchor="middle" font-size="18" font-weight="800" fill="#1f6b40">Hourly buckets</text>
  <text x="542" y="101" text-anchor="middle" font-size="16" fill="#555">or Time Series</text>
  <text x="542" y="146" text-anchor="middle" font-size="16" font-weight="700" fill="#b85a2b">+ versioned batches</text>
  <text x="542" y="168" text-anchor="middle" font-size="16" fill="#555">(devices never stop)</text>

  <rect x="670" y="10" width="430" height="212" rx="12" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="885" y="42" text-anchor="middle" font-size="21" font-weight="800" fill="#1f6b40">After — Hourly buckets</text>
  <text x="692" y="76" font-size="17" fill="#333">• 60 readings + pre-computed min/max/sum</text>
  <text x="692" y="104" font-size="17" fill="#333">• Same daily chart reads only:</text>
  <rect x="692" y="118" width="386" height="32" rx="6" fill="#dcebe2"/>
  <rect x="692" y="118" width="44" height="32" rx="6" fill="#2f7d4f"/>
  <text x="714" y="140" text-anchor="middle" font-size="17" font-weight="800" fill="#fff">24</text>
  <text x="748" y="140" font-size="17" font-weight="800" fill="#1f6b40">docs / sensor (60× fewer)</text>
  <text x="692" y="182" font-size="17" fill="#1f6b40" font-weight="700">~40× smaller index · fast charts</text>
  <text x="692" y="206" font-size="16" fill="#555">Zero downtime for farm sensors</text>
</svg>`;

/* Thin-stroke icons (24×24) for icards. */
const icoMeter = iconSvg('<circle cx="12" cy="13" r="8"/><path d="M12 13l4-4"/><path d="M9 3h6"/>', '#336791');
const icoPages = iconSvg('<rect x="4" y="4" width="12" height="16" rx="2"/><path d="M16 8h3a1 1 0 0 1 1 1v11a1 1 0 0 1-1 1H9"/><path d="M8 9h4M8 13h4"/>', '#e08a1e');
const icoFolder = iconSvg('<path d="M3 7a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/><path d="M8 13h8"/>', '#2f7d4f');
const icoCard = iconSvg('<rect x="2" y="5" width="20" height="14" rx="2"/><circle cx="8" cy="12" r="2"/><path d="M13 10h6M13 14h4"/>', '#b85a2b');
const icoTree = iconSvg('<circle cx="12" cy="5" r="2.5"/><circle cx="6" cy="18" r="2.5"/><circle cx="18" cy="18" r="2.5"/><path d="M12 7.5V12M12 12H6v3.5M12 12h6v3.5"/>', '#7a3d91');
const icoBolt = iconSvg('<path d="M13 2L4 14h7l-1 8 9-12h-7z"/>', '#336791');
const icoScale = iconSvg('<path d="M12 3v18M5 7h14M7 7l-3 7h6zM17 7l-3 7h6z"/>', '#e08a1e');
const icoSync = iconSvg('<path d="M21 12a9 9 0 0 0-15.5-6.3L3 8"/><path d="M3 3v5h5"/><path d="M3 12a9 9 0 0 0 15.5 6.3L21 16"/><path d="M21 21v-5h-5"/>', '#2f7d4f');

export const slides = lamDeck({ chuong: 'Chapter 3 — Schema design', bai: '3.4' }, [
  {
    cover: true,
    t: 'Patterns II: bucket, outlier,<br>polymorphic, versioning, tree',
    sub: 'Five advanced schema patterns for data that<br>breaks the simple rules — tested on MongoDB 8.0.',
  },

  {
    t: 'Five patterns beyond Lesson 3.3',
    body: `
${hub(['Patterns II', 'Lesson 3.4'], [
  { t: 'Bucket', s: 'group small time-ordered items', mau: '#336791' },
  { t: 'Outlier', s: 'overflow rare huge records', mau: '#e08a1e' },
  { t: 'Polymorphic', s: 'mixed shapes, one collection', mau: '#2f7d4f' },
  { t: 'Schema versioning', s: 'evolve live, zero downtime', mau: '#b85a2b' },
  { t: 'Tree structures', s: 'categories & hierarchies', mau: '#7a3d91' },
], { h: 375, bw: 295, bh: 76, fs: 20 })}
${box('How 3.3 and 3.4 fit together', 'Lesson 3.3 decided <b>what to copy</b>. These five handle extreme counts, rare giant records, mixed document shapes, live schema changes, and hierarchies.', 'lam')}`,
  },

  {
    t: 'Everyday pictures first: five problems you know',
    body: `
${icards([
  [icoMeter, 'Bucket — electricity meter', 'No one files a sheet per minute — they record <b>one monthly line</b> with the total.'],
  [icoPages, 'Outlier — lecture hall list', 'Every class fits on one page, except the 400-student class with <b>extra pages stapled on</b>.'],
  [icoFolder, 'Polymorphic — patient drawer', 'Children, adults, and newborns each use <b>different forms</b> inside one hospital drawer.'],
], 3, { fs: 18 })}
${icards([
  [icoCard, 'Schema versioning — ID card renewal', 'When the ID format changed, <b>old and new cards stayed valid</b> side by side while people renewed over time.'],
  [icoTree, 'Tree — library catalogue', 'Books live in a nested hierarchy: <b>Science › Computing › Databases</b> — queried by branch or breadcrumb.'],
], 2, { fs: 19 })}
${box('Keep the picture', 'Every pattern in this lesson is a direct database version of one of these five everyday solutions.', 'xanh')}`,
  },

  {
    t: 'Bucket: group many small measurements',
    body: `
${bucketSvg()}
${bang(
  ['Collection (10 sensors · 1/min · 1 week)', 'Docs', 'Data (MB)', 'Storage (MB)', 'Index (MB)'],
  [
    [`${c('doLe')} — 1 doc per reading`, '100,800', '5.74', '1.92', '3.63'],
    [`${c('doGom')} — hourly bucket + totals`, '<b>1,680</b> (60× less)', '2.71', '0.84', '<b>0.09</b> (40× less)'],
    [`${c('doTs')} — Time Series (Ch 10)`, '100,800', '<b>0.29</b>', '<b>0.14</b>', '<b>0.02</b>'],
  ],
  { crit: true, co: 18, hl: [1] }
)}
<p class="nho" style="margin:0">Real ${c('db[c].stats()')} on 100,800 temperature readings. Time Series adds built-in bucketing + column compression.</p>`,
  },

  {
    t: 'Bucket in action: 1,440 docs vs 24 docs',
    body: `
${two(
  cot(
    runMongo(
      `db.doGom.findOne(
  { sensor: 'S3' },
  { _id: 0, do: { $slice: 3 } }
)`,
      `{
  sensor: 'S3',
  start: ISODate('2026-11-01T00:00:00.000Z'),
  n: 60, tong: 1551.6, min: 24.3, max: 27.4,
  do: [ { p: 0, t: 24.6 },
        { p: 1, t: 24.3 },
        { p: 2, t: 25.7 } ]
}`,
      { sm: true, hlOut: [4] }
    )
  ),
  cot(
    runMongo(
      `// Daily avg on S3 (2026-11-03 .. 11-04)
db.doLe.aggregate([
  { $match: { sensor: 'S3', ts: { ... } } },
  { $group: { _id: null, tb: { $avg: '$t' },
              docs: { $sum: 1 } } } ]);
db.doGom.aggregate([
  { $match: { sensor: 'S3', start: { ... } } },
  { $group: { _id: null, tong: { $sum: '$tong' },
              n: { $sum: '$n' }, docs: { $sum: 1 } } } ]);`,
      `{ le:  { tb: '25.006', docDoc: 1440 },
  gom: { tb: '25.006', docDoc: 24 } }`,
      { sm: true, hlOut: [1, 2] }
    )
  )
)}
${box('Bucket + Computed (and MongoDB 5.0+)', `${c('doGom')} never opened the ${c('do')} array — it summed pre-computed ${c('tong')} and ${c('n')}. Prefer <b>Time Series</b> for pure sensor streams; use manual buckets when each bucket carries business fields (e.g. cashier on duty).`, 'xanh')}`,
  },

  {
    t: 'Outlier: design for the normal case',
    body: `
${outlierSvg()}
${two(
  box('Why not split every book?', 'Most books have tens of buyers; one bestseller has thousands. Giving every book a separate collection + extra query <b>penalises 99% of pages</b>.', 'do2'),
  box('How the outlier pattern wins', `Embed up to a fixed cap (1,000 buyers). Overflow only the rare giant into ${c('muaTran')} and set ${c('hasExtras: true')}.`, 'xanh')
)}`,
  },

  {
    t: 'Outlier in code: atomic bound guard & overflow',
    body: `
${runMongo(
  `function themNguoiMua(pid, kh) {
  const r = db.muaSach.updateOne(
    { _id: pid, 'buyers.999': { $exists: false } }, { $push: { buyers: kh } });
  if (r.modifiedCount === 1) return 'chinh';
  db.muaSach.updateOne({ _id: pid }, { $set: { hasExtras: true } });
  db.muaTran.updateOne({ productId: pid, n: { $lt: 1000 } },
    { $push: { buyers: kh }, $inc: { n: 1 } }, { upsert: true });
  return 'tran';
} // 3,500 buyers on SP010 + 25 on SP011:`,
  `{ chinh: 1025, tran: 2500 }
[ { _id: 'SP010', hasExtras: true, soNhung: 1000, coByte: 14825 },
  { _id: 'SP011', soNhung: 25, coByte: 338 } ]
// db.muaTran.find({}, { _id: 0, productId: 1, n: 1 }):
[ { productId: 'SP010', n: 1000 }, { productId: 'SP010', n: 1000 }, { productId: 'SP010', n: 500 } ]`,
  { sm: true, hl: [3, 6], hlOut: [2, 5] }
)}
${box('Atomic guard trick', `${c("'buyers.999': { $exists: false }")} ("no element at index 999 yet") combines the cap check and ${c('$push')} into <b>one atomic write</b>; ${c('upsert: true')} creates a fresh overflow doc whenever the previous one reaches 1,000.`, 'xanh')}`,
  },

  {
    t: 'Polymorphic: one collection, several shapes',
    body: `
${polySvg()}
${two(
  box('When documents belong together', `CT Shop stores laptops, books, shirts, accessories, and courses in ${c('products')} because the <b>catalogue, search, and cart</b> query them all as products.`, 'lam'),
  box('Keep it disciplined', `Store a <b>discriminator</b> field (${c('category')}) in every document, <b>index it</b>, and guard each shape with a validator (or Mongoose <em>discriminators</em>, Ch 8).`, 'xanh')
)}`,
  },

  {
    t: 'Polymorphic validator: database-side "if"',
    body: `
${mongosh(
  `// Validator logic: "not a laptop, OR a laptop with specs.ramGB"
$or: [ { category: { $ne: 'laptop' } }, { 'specs.ramGB': { $exists: true } } ]`,
  { sm: true, hl: [2] }
)}
${runMongo(
  `db.hang.insertOne({ category: 'book', name: 'Clean Code',
  author: 'Robert C. Martin', pages: 464 }).acknowledged
try { db.hang.insertOne({ category: 'laptop', name: 'Laptop thiếu cấu hình' }) }
  catch (e) { print(e.code, e.message) }
try { db.hang.insertOne({ category: 'book', name: 'Sách thiếu tác giả', pages: 200 }) }
  catch (e) { print(e.code, e.message) }`,
  `true
121 Document failed validation
121 Document failed validation`,
  { sm: true, hlOut: [2, 3] }
)}
${box('Flexible ≠ anything goes', 'Polymorphic collections let different product types share one collection without losing per-type guarantees — bad documents are rejected with error <b>121</b> at write time.', 'xanh')}`,
  },

  {
    t: 'Schema versioning: change shape without downtime',
    body: `
${verSvg()}
${flow([
  { t: '1 · Read both', s: 'docKhach() maps v1→v2', mau: '#336791' },
  { t: '2 · Write v2', s: 'saves write new shape', mau: '#e08a1e' },
  { t: '3 · Batch migrate', s: '50/batch, version ≠ 2', mau: '#2f7d4f' },
  { t: '4 · Drop v1 code', s: 'v1 = 0 → tighten rule', mau: '#b85a2b' },
], { h: 126, fs: 21 })}
${box('Why a sequence of deploys?', 'You cannot rewrite 200 million documents in the instant you deploy. Deploy <b>read both</b> first so the database needs zero changes up front; lazy + batch migration finish the job live.', 'lam')}`,
  },

  {
    t: 'Schema versioning in code: lazy + conditional batches',
    body: `
${runMongo(
  `function docKhach(d) {
  if (d.schemaVersion === 2) return d;
  return { ...d, schemaVersion: 2, phone: undefined,
    phones: d.phone ? [{ loai: 'di động', so: d.phone }] : [] };
} // Step 2 (lazy): luuSdt('KH0001', '02363888999') saves KH0001 as v2.
while (true) { // Step 3: migrate remaining docs in batches of 50
  const ds = db.kh.find({ schemaVersion: { $ne: 2 } }).limit(50).toArray();
  if (!ds.length) break; lo++;
  sua += db.kh.bulkWrite(ds.map((d) => { const m = docKhach(d); delete m.phone;
    return { replaceOne: { filter: { _id: d._id, schemaVersion: { $ne: 2 } },
      replacement: m } }; })).modifiedCount; }`,
  `{ _id: 'KH0001', schemaVersion: 2,
  phones: [ { loai: 'di động', so: '0946155540' }, { loai: 'công ty', so: '02363888999' } ] }
{ lo: 4, sua: 199, conV1: 0, conPhone: 0 }`,
  { sm: true, hl: [10], hlOut: [3] }
)}
${box('Conditional filter prevents lost updates', `4 batches updated <b>199</b> docs (skipping ${c('KH0001')}). Putting ${c('schemaVersion: { $ne: 2 }')} in ${c('replaceOne')} guarantees a batch never overwrites a concurrent v2 save.`, 'xanh')}`,
  },

  {
    t: 'Trap: the migration script that "runs once on deploy"',
    body: `
${trapSvg()}
${vsd(
  `<ul style="font-size:20px;margin:0;gap:8px">
  <li>Ship v2 code and one giant ${c('updateMany')} in the same deploy</li>
  <li>During a rolling deploy, old pods keep writing v1 while new pods crash on unmigrated docs</li>
  <li>Long-running bulk updates race with live user writes</li>
</ul>`,
  `<ul style="font-size:20px;margin:0;gap:8px">
  <li><b>Deploy 1:</b> read both v1 and v2 in memory</li>
  <li><b>Deploy 2:</b> write v2 on every save (lazy migration)</li>
  <li><b>Step 3:</b> background batches filtered by ${c('schemaVersion: { $ne: 2 }')}</li>
  <li><b>Deploy 4:</b> confirm v1 count = 0, remove v1 code &amp; lock validator</li>
</ul>`,
  '✗ Wrong — One-shot deploy',
  '✓ Right — Four safe steps'
)}`,
  },

  {
    t: 'Trees: four ways to store a hierarchy',
    body: `
${treeSvg()}
${box('Four classic tree models', `1) <b>Parent reference</b> (${c('cha')}) · 2) <b>Ancestors array</b> (${c('toTien')}) · 3) <b>Materialised path</b> (${c('duong')}) · 4) <b>Child references</b> (array of child ids). CT Shop stores the first three side by side to compare them.`, 'lam')}`,
  },

  {
    t: 'Querying trees: children, descendants, breadcrumb',
    body: `
${runMongo(
  `// 1. Direct children (parent ref)
db.dm.find({ cha: 'dien-tu' }, { ten: 1 }).toArray()
// 2. All descendants (ancestors array)
db.dm.find({ toTien: 'may-tinh' }, { ten: 1 }).toArray()
// 3. Subtree by anchored prefix regex (materialised path)
db.dm.find({ duong: /^,dien-tu,may-tinh,/ }, { _id: 1 }).toArray().map((d) => d._id)
// 4. Breadcrumb for laptop-gaming (single $in query sorted by toTien order)
const d = db.dm.findOne({ _id: 'laptop-gaming' });
db.dm.find({ _id: { $in: d.toTien } }, { ten: 1 }) ... .join(' › ')`,
  `[ { _id: 'may-tinh', ten: 'Máy tính' }, { _id: 'phu-kien', ten: 'Phụ kiện' } ]
[ { _id: 'laptop', ten: 'Laptop' }, { _id: 'laptop-gaming', ten: 'Laptop gaming' } ]
[ 'may-tinh', 'laptop', 'laptop-gaming' ]
Điện tử › Máy tính › Laptop › Laptop gaming`,
  { sm: true, hl: [6], hlOut: [3, 4] }
)}
${box('Prefix regex index rule', `An anchored, case-sensitive prefix regex like ${c('/^,dien-tu,may-tinh,/')} <b>uses the index</b> on ${c('duong')}; an unanchored regex cannot.`, 'xanh')}`,
  },

  {
    t: 'Trees: $graphLookup & moving a subtree',
    body: `
${runMongo(
  `db.dm.aggregate([ // recursive descendants from parent ref only (cha)
  { $match: { _id: 'dien-tu' } },
  { $graphLookup: { from: 'dm', startWith: '$_id', connectFromField: '_id',
      connectToField: 'cha', as: 'con', depthField: 'sau' } },
  { $project: { _id: 0, con: /* sorted "id (depth)" */ } } ]).toArray()`,
  `[ { con: [ 'may-tinh (0)', 'phu-kien (0)', 'chuot (1)',
           'laptop (1)', 'laptop-gaming (2)' ] } ]`,
  { sm: true, hl: [3, 4] }
)}
${runMongo(
  `db.dm.updateMany({ toTien: 'may-tinh' }, [{ $set: { toTien: { $concatArrays: [
  ['sach'], { $slice: ['$toTien', { $indexOfArray: ['$toTien', 'may-tinh'] }, 99] }
] } } }]).modifiedCount   // move 'may-tinh' under 'sach'`,
  `2`,
  { sm: true, hlOut: [1] }
)}
${box('', `<b>Why 2?</b> Moving ${c('may-tinh')} rewrote ${c('toTien')} on both descendants (${c('laptop')}, ${c('laptop-gaming')}) — fine for a menu, costly for a tree reorganised every minute.`, 'lam')}`,
  },

  {
    t: 'Choosing a tree model: side-by-side comparison',
    body: `
${bang(
  ['Model', 'Children', 'All descendants', 'Breadcrumb', 'Move a subtree'],
  [
    [`Parent ref ${c('cha')}`, '1 indexed query', `${c('$graphLookup')} (recursive)`, '1 query / level', '<b class="xanh">1 update</b>'],
    [`Ancestors ${c('toTien')}`, `with ${c('cha')}`, '<b class="xanh">1 indexed query</b>', `<b class="xanh">1 ${c('$in')} query</b>`, 'update every descendant'],
    [`Path ${c('duong')}`, 'prefix regex', 'prefix regex (indexed)', 'parse string', 'rewrite every descendant'],
    ['Child refs (array)', 'in the node', 'recursive', 'hard', '2 updates'],
  ],
  { crit: true, co: 20, hl: [1] }
)}
${two(
  box('Read-heavy menus & categories', `Pick <b>parent ref + ancestors array</b> (${c('cha')} + ${c('toTien')}). Children, descendants, and breadcrumbs are all single indexed reads.`, 'xanh'),
  box('Trees reorganised every minute', `Keep only <b>parent ref</b> (${c('cha')}) and query subtrees with ${c('$graphLookup')} — moving a branch stays a single update.`, 'lam')
)}
${box('When to pick Path or Child refs', `<b>Materialised path</b> (${c('duong')}) suits path sorting &amp; indexed prefix regex (${c('/^,a,b,/')}). <b>Child refs</b> fit multi-parent graphs (DAGs) where breadcrumbs are rare.`, '')}`,
  },

  {
    t: 'At work: the IoT client & the 30M-doc collection',
    body: `
${iotSvg()}
${two(
  box('A real OJT outsourcing ticket', '"The smart-farm dashboard is slow." The collection had tens of millions of 1-reading docs and drew daily charts. The approved fix was <b>schema redesign, not a bigger server</b>.', 'lam'),
  box('The proof you bring to review', 'Migrate in versioned batches to hourly buckets (or Time Series) with pre-computed min/max/sum — and report <b>docs read per chart: 1,440 → 24</b>.', 'xanh')
)}`,
  },

  {
    t: 'What an interviewer will ask',
    body: `
${icards([
  [icoBolt, '"How to store IoT readings?"', '<b>Bucket</b> per device + time window with pre-computed aggregates, or a <b>Time Series</b> collection — never 1 tiny doc per reading without reason.'],
  [icoScale, '"One customer has 100× more data?"', `<b>Outlier pattern</b>: design for the typical case, overflow the exception into extra documents flagged by ${c('hasExtras')}.`],
  [icoSync, '"Change schema with zero downtime?"', '<b>Schema versioning</b>: read both → write new → batch migrate with a conditional filter → remove old code.'],
  [icoTree, '"How to store a category tree?"', `<b>Parent + ancestors</b> for read-heavy hierarchies; <b>parent + ${c('$graphLookup')}</b> when the tree changes often.`],
], 2, { fs: 19 })}
${box('Interview tip', 'Name the pattern, state the <b>workload trigger</b>, and give the concrete trade-off (e.g. fast reads vs rewriting descendants on a move).', 'xanh')}`,
  },

  {
    t: 'Practice: four quick design challenges',
    body: two(
      cot(
        `<ol style="font-size:19px;gap:8px">
  <li><b>Daily buckets:</b> 1 doc/sensor/day for 10 sensors × 7 days. How many docs? What happens to a "last 10 minutes" chart?</li>
  <li><b>Polymorphic rule:</b> Add ${c('accessory')} requiring ${c('warrantyMonths')} as an int in [0, 36].</li>
  <li><b>Versioning v3:</b> Upgrade ${c('docKhach')} to accept v1, v2, and v3 (adds ${c('chinh: true')} on the first phone).</li>
  <li><b>Tree + products:</b> Query all products under <span style="white-space:nowrap">${c('may-tinh')}</span> and below using ${c('toTien')}.</li>
</ol>`,
        box('Done when…', 'Given a new dataset, you can pick which of the nine patterns (Lessons 3.3–3.4) applies — or explain why none does.', 'lam')
      ),
      cot(
        box('Key answers (1 & 3)', `<b>1)</b> 70 docs (1,440 readings each). Daily avg reads 1 doc, but a "last 10 min" chart now loads a full day ⇒ hourly buckets or Time Series.<br><b>3)</b> Normalize v1→v2, then map ${c('phones')} with <span style="white-space:nowrap">${c('chinh: i === 0')}</span>.`, 'xanh'),
        mongosh(
          `// 2) Add to validator $and (via collMod):
{ $or: [{ category: { $ne: 'accessory' } },
  { warrantyMonths: { $type: 'int',
      $gte: 0, $lte: 36 } }] }

// 4) All products in may-tinh & below:
const ids = db.dm.find({ $or: [
  { _id: 'may-tinh' }, { toTien: 'may-tinh' }
]}).toArray().map((d) => d._id);
db.products.find({ categoryId: { $in: ids } });`,
          { sm: true }
        )
      ),
      'r46'
    ),
  },

  {
    t: 'Check yourself',
    to: true,
    giua: true,
    body: `
<ol>
  <li>Why did ${c('doGom')} read <b>24 documents</b> instead of <b>1,440</b> for the daily average — and when should you pick a Time Series collection instead?</li>
  <li>How does ${c("'buyers.999': { $exists: false }")} protect the outlier pattern under concurrent writes?</li>
  <li>Why must batch schema migration include ${c('schemaVersion: { $ne: 2 }')} in the ${c('replaceOne')} filter?</li>
</ol>
${box('Answers', `<b>1)</b> One hourly bucket holds 60 readings plus pre-computed ${c('tong')} &amp; ${c('n')}; pick Time Series (MongoDB 5.0+) for pure measurements without extra business fields. <b>2)</b> It makes the bound check and ${c('$push')} one atomic operation. <b>3)</b> If the app already saved the doc as v2 between batch read and write, the filter skips it instead of overwriting newer data.`, 'xanh')}`,
  },

  {
    t: 'Summary: five patterns at a glance',
    body: `
${bang(
  ['Pattern', 'Use when…', 'Core mechanism', 'Lesson result'],
  [
    ['Bucket', 'Many small time-ordered items', 'Group per key & window + pre-computed stats (or Time Series)', '100,800 → 1,680 docs; daily avg 1,440 → 24 reads'],
    ['Outlier', 'Rare giant breaks 99% normal case', `Atomic guard ${c("'arr.999'")} + overflow collection + ${c('hasExtras')}`, 'SP011: 338 B; SP010: 1,000 + 3 overflow docs'],
    ['Polymorphic', 'Different shapes queried together', `Discriminator (${c('category')}) + conditional ${c('$or')} validator`, 'Invalid shapes rejected with error 121'],
    ['Versioning', 'Live schema change, zero downtime', 'Read both → write v2 → conditional batches → drop v1', '1 lazy + 4 batches (199 docs), 0 downtime'],
    ['Tree', 'Categories & nested hierarchies', `${c('cha')} + ${c('toTien')} (read-heavy) or ${c('$graphLookup')} (write-heavy)`, '1-query descendants & breadcrumb; 2 updates on move'],
  ],
  { crit: true, co: 17 }
)}
${box('Next steps', 'Combine all nine patterns from <b>Lessons 3.3 &amp; 3.4</b> when modelling your project. Deeper dives ahead: <b>Mongoose discriminators (Ch 8)</b> and <b>Time Series collections (Ch 10)</b>.', 'lam')}`,
  },
]);
