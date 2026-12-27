/**
 * mgo-03-3 — MongoDB · Chapter 3 · Lesson 3.3 "Patterns I: attribute, extended reference, subset, computed".
 * Nguồn: ngu-canh/bai-web.html (CT Shop, output chạy thật trên MongoDB 8.0 / mongosh).
 */
import { lamDeck, mongosh, runMongo, bang, two, cot, box, steps, icards, iconSvg, flow, vsd, c } from './_mgo-chung.mjs';

export const deck = {
  key: 'mgo-03-3',
  code: 'MGO 3.3',
  title: 'Patterns I: attribute, extended reference, subset, computed',
  sub: 'attribute · extended reference · subset · computed',
};

/* Icon nét mảnh 24×24 cho Slide 2. */
const icoTag = iconSvg('<path d="M20.59 13.41l-7.17 7.17a2 2 0 0 1-2.83 0L2 12V2h10l8.59 8.59a2 2 0 0 1 0 2.82z"/><circle cx="7" cy="7" r="1.5"/>', '#336791');
const icoUser = iconSvg('<path d="M15 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="8" cy="7" r="4"/><path d="M17 8l4 3-4 3"/><line x1="14" y1="11" x2="21" y2="11"/>', '#e08a1e');
const icoWin = iconSvg('<rect x="3" y="4" width="18" height="16" rx="2"/><line x1="3" y1="10" x2="21" y2="10"/><line x1="9" y1="10" x2="9" y2="20"/>', '#2f7d4f');
const icoCalc = iconSvg('<rect x="4" y="2" width="16" height="20" rx="2"/><line x1="8" y1="6" x2="16" y2="6"/><line x1="8" y1="12" x2="10" y2="12"/><line x1="14" y1="12" x2="16" y2="12"/><line x1="8" y1="16" x2="16" y2="16"/>', '#b85a2b');

/* SVG 1 — Bốn hình ảnh đời thường cho bốn pattern. */
const everydaySvg = () => `<svg viewBox="0 0 1110 305" width="1110" height="305" font-family="Arial">
  <g>
    <rect x="3" y="6" width="258" height="292" rx="12" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
    <rect x="34" y="18" width="196" height="32" rx="16" fill="#336791"/>
    <text x="132" y="40" text-anchor="middle" font-size="18" font-weight="800" fill="#fff">Attribute</text>
    <rect x="42" y="66" width="180" height="96" rx="8" fill="#fff" stroke="#336791" stroke-width="2"/>
    <circle cx="58" cy="82" r="5" fill="#336791"/>
    <text x="136" y="106" text-anchor="middle" font-size="16" font-family="Menlo,monospace" fill="#245077">volume: 1L</text>
    <line x1="58" y1="120" x2="206" y2="120" stroke="#d4e2f0" stroke-width="1.5"/>
    <text x="136" y="144" text-anchor="middle" font-size="16" font-family="Menlo,monospace" fill="#245077">size:   42</text>
    <text x="132" y="198" text-anchor="middle" font-size="21" font-weight="800" fill="#245077">Product label</text>
    <text x="132" y="232" text-anchor="middle" font-size="17" fill="#444">Lists only the attributes</text>
    <text x="132" y="258" text-anchor="middle" font-size="17" fill="#444">that product actually has</text>
  </g>
  <g>
    <rect x="285" y="6" width="258" height="292" rx="12" fill="#fff7ef" stroke="#e08a1e" stroke-width="2.5"/>
    <rect x="310" y="18" width="208" height="32" rx="16" fill="#e08a1e"/>
    <text x="414" y="40" text-anchor="middle" font-size="18" font-weight="800" fill="#fff">Extended ref</text>
    <rect x="330" y="66" width="168" height="96" rx="10" fill="#fff" stroke="#e08a1e" stroke-width="2"/>
    <circle cx="366" cy="108" r="18" fill="#fbe9dc" stroke="#e08a1e" stroke-width="2"/>
    <circle cx="366" cy="102" r="6" fill="#e08a1e"/>
    <path d="M354,121 Q366,111 378,121" fill="none" stroke="#e08a1e" stroke-width="2.5"/>
    <text x="394" y="104" font-size="17" font-weight="700" fill="#b85a2b">Linh</text>
    <text x="394" y="128" font-size="16" fill="#666">copied info</text>
    <text x="414" y="198" text-anchor="middle" font-size="21" font-weight="800" fill="#b85a2b">Phone contacts</text>
    <text x="414" y="232" text-anchor="middle" font-size="17" fill="#444">Copies name &amp; photo</text>
    <text x="414" y="258" text-anchor="middle" font-size="17" fill="#444">for instant call display</text>
  </g>
  <g>
    <rect x="567" y="6" width="258" height="292" rx="12" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
    <rect x="598" y="18" width="196" height="32" rx="16" fill="#2f7d4f"/>
    <text x="696" y="40" text-anchor="middle" font-size="18" font-weight="800" fill="#fff">Subset</text>
    <rect x="606" y="66" width="180" height="96" rx="8" fill="#fff" stroke="#2f7d4f" stroke-width="2"/>
    <rect x="618" y="78" width="44" height="44" rx="6" fill="#2f7d4f" opacity=".2" stroke="#2f7d4f" stroke-width="1.5"/>
    <rect x="674" y="78" width="44" height="44" rx="6" fill="#2f7d4f" opacity=".2" stroke="#2f7d4f" stroke-width="1.5"/>
    <rect x="730" y="78" width="44" height="44" rx="6" fill="#2f7d4f" opacity=".2" stroke="#2f7d4f" stroke-width="1.5"/>
    <text x="696" y="150" text-anchor="middle" font-size="16" font-weight="700" fill="#1f6b40">3 front · rest inside</text>
    <text x="696" y="198" text-anchor="middle" font-size="21" font-weight="800" fill="#1f6b40">Shop window</text>
    <text x="696" y="232" text-anchor="middle" font-size="17" fill="#444">Displays 3 bestsellers;</text>
    <text x="696" y="258" text-anchor="middle" font-size="17" fill="#444">full stock stays in back</text>
  </g>
  <g>
    <rect x="849" y="6" width="258" height="292" rx="12" fill="#fffaf5" stroke="#b85a2b" stroke-width="2.5"/>
    <rect x="880" y="18" width="196" height="32" rx="16" fill="#b85a2b"/>
    <text x="978" y="40" text-anchor="middle" font-size="18" font-weight="800" fill="#fff">Computed</text>
    <rect x="888" y="66" width="180" height="96" rx="8" fill="#1e1e1e" stroke="#b85a2b" stroke-width="2"/>
    <text x="978" y="114" text-anchor="middle" font-size="34" font-weight="800" font-family="Menlo,monospace" fill="#ffd54f">2 – 1</text>
    <text x="978" y="148" text-anchor="middle" font-size="16" fill="#d4d4d4">no recount on read</text>
    <text x="978" y="198" text-anchor="middle" font-size="21" font-weight="800" fill="#9a4a12">Scoreboard</text>
    <text x="978" y="232" text-anchor="middle" font-size="17" fill="#444">Updated on each goal,</text>
    <text x="978" y="258" text-anchor="middle" font-size="17" fill="#444">read in one glance</text>
  </g>
</svg>`;

/* SVG 2 — Attribute pattern: 14 trường rời rạc -> 1 mảng attrs + 1 index. */
const attrSvg = () => `<svg viewBox="0 0 1110 205" width="1110" height="205" font-family="Arial">
  <defs><marker id="ar1" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#b85a2b"/></marker></defs>
  <rect x="4" y="4" width="476" height="196" rx="12" fill="#fdf0ee" stroke="#c0392b" stroke-width="2.5"/>
  <text x="242" y="31" text-anchor="middle" font-size="20" font-weight="800" fill="#a52a1d">Before: 14 sparse fields</text>
  <rect x="20" y="44" width="444" height="102" rx="8" fill="#fff" stroke="#e3a59c" stroke-width="1.5"/>
  <text x="32" y="67" font-size="16" font-family="Menlo,monospace" fill="#333">laptop:    specs.ramGB, ssdGB, cpu</text>
  <text x="32" y="90" font-size="16" font-family="Menlo,monospace" fill="#333">book:      pages, author</text>
  <text x="32" y="113" font-size="16" font-family="Menlo,monospace" fill="#333">accessory: warrantyMonths, wireless</text>
  <text x="32" y="136" font-size="16" font-family="Menlo,monospace" fill="#333">course:    hours, level</text>
  <rect x="20" y="156" width="444" height="34" rx="6" fill="#c0392b"/>
  <text x="242" y="179" text-anchor="middle" font-size="17" font-weight="700" fill="#fff">N filters = N separate indexes</text>

  <line x1="490" y1="102" x2="594" y2="102" stroke="#b85a2b" stroke-width="4" marker-end="url(#ar1)"/>
  <text x="542" y="84" text-anchor="middle" font-size="17" font-weight="800" fill="#b85a2b">Attribute</text>
  <text x="542" y="128" text-anchor="middle" font-size="17" font-weight="800" fill="#b85a2b">pattern</text>

  <rect x="606" y="4" width="500" height="196" rx="12" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="856" y="31" text-anchor="middle" font-size="20" font-weight="800" fill="#1f6b40">After: one { k, v } array</text>
  <rect x="622" y="44" width="468" height="102" rx="8" fill="#fff" stroke="#9fd0b2" stroke-width="1.5"/>
  <text x="636" y="68" font-size="16" font-family="Menlo,monospace" fill="#1f6b40" font-weight="700">attrs: [</text>
  <text x="652" y="92" font-size="16" font-family="Menlo,monospace" fill="#333">{ k: 'ramGB', v: 8 }, { k: 'cpu', v: 'i5' },</text>
  <text x="652" y="116" font-size="16" font-family="Menlo,monospace" fill="#333">{ k: 'hours', v: 18 }, { k: 'pages', v: 464 }</text>
  <text x="636" y="138" font-size="16" font-family="Menlo,monospace" fill="#1f6b40" font-weight="700">]</text>
  <rect x="622" y="156" width="468" height="34" rx="6" fill="#2f7d4f"/>
  <text x="856" y="179" text-anchor="middle" font-size="17" font-weight="700" fill="#fff">1 index: { 'attrs.k': 1, 'attrs.v': 1 }</text>
</svg>`;

/* SVG 3 — Extended reference: chép 2 trường nóng + 2 nhánh luật làm mới. */
const extRefSvg = () => `<svg viewBox="0 0 1110 272" width="1110" height="272" font-family="Arial">
  <defs>
    <marker id="ar2" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#b85a2b"/></marker>
    <marker id="ar2b" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#336791"/></marker>
    <marker id="ar2g" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#2f7d4f"/></marker>
  </defs>
  <rect x="4" y="12" width="286" height="248" rx="12" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <rect x="4" y="12" width="286" height="42" rx="10" fill="#336791"/>
  <text x="147" y="40" text-anchor="middle" font-size="19" font-weight="800" fill="#fff">customers (source)</text>
  <rect x="18" y="68" width="258" height="60" rx="8" fill="#fff3c4" stroke="#e08a1e" stroke-width="2"/>
  <text x="30" y="92" font-size="16" font-family="Menlo,monospace" font-weight="700" fill="#262626">_id:  'KH0066'</text>
  <text x="30" y="116" font-size="16" font-family="Menlo,monospace" font-weight="700" fill="#262626">name: 'Bùi Ngọc Linh'</text>
  <text x="30" y="158" font-size="16" font-family="Menlo,monospace" fill="#666">email:   'linh@…'</text>
  <text x="30" y="186" font-size="16" font-family="Menlo,monospace" fill="#666">phone:   '090…'</text>
  <text x="30" y="214" font-size="16" font-family="Menlo,monospace" fill="#666">address: '…'</text>

  <line x1="294" y1="98" x2="386" y2="98" stroke="#b85a2b" stroke-width="3.5" marker-end="url(#ar2)"/>
  <text x="340" y="84" text-anchor="middle" font-size="16" font-weight="800" fill="#b85a2b">copy 2</text>
  <text x="340" y="120" text-anchor="middle" font-size="16" font-weight="800" fill="#b85a2b">fields</text>

  <rect x="392" y="12" width="318" height="248" rx="12" fill="#fff7ef" stroke="#e08a1e" stroke-width="2.5"/>
  <rect x="392" y="12" width="318" height="42" rx="10" fill="#e08a1e"/>
  <text x="551" y="40" text-anchor="middle" font-size="19" font-weight="800" fill="#fff">ordersEmb (hot read)</text>
  <text x="410" y="82" font-size="16" font-family="Menlo,monospace" fill="#333">_id:    'DH0102'</text>
  <text x="410" y="108" font-size="16" font-family="Menlo,monospace" fill="#333">status: 'PAID'</text>
  <rect x="406" y="122" width="290" height="82" rx="8" fill="#fff3c4" stroke="#e08a1e" stroke-width="2"/>
  <text x="418" y="146" font-size="16" font-family="Menlo,monospace" font-weight="700" fill="#262626">customer: {</text>
  <text x="434" y="170" font-size="16" font-family="Menlo,monospace" fill="#262626">_id: 'KH0066',</text>
  <text x="434" y="194" font-size="16" font-family="Menlo,monospace" fill="#262626">name: 'Bùi Ngọc Linh' }</text>
  <text x="410" y="236" font-size="16" font-family="Menlo,monospace" fill="#666">items:  [ … ]</text>

  <path d="M714,105 L784,68" stroke="#336791" stroke-width="3" marker-end="url(#ar2b)"/>
  <path d="M714,165 L784,202" stroke="#2f7d4f" stroke-width="3" marker-end="url(#ar2g)"/>

  <rect x="790" y="12" width="316" height="114" rx="12" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <text x="948" y="42" text-anchor="middle" font-size="19" font-weight="800" fill="#245077">DELIVERED orders</text>
  <text x="948" y="74" text-anchor="middle" font-size="17" fill="#333">Keep purchase-time name</text>
  <text x="948" y="102" text-anchor="middle" font-size="16" fill="#555">Invoice = immutable snapshot</text>

  <rect x="790" y="146" width="316" height="114" rx="12" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="948" y="176" text-anchor="middle" font-size="19" font-weight="800" fill="#1f6b40">PENDING / PAID orders</text>
  <text x="948" y="208" text-anchor="middle" font-size="17" fill="#333">Refresh on customer rename</text>
  <text x="948" y="236" text-anchor="middle" font-size="16" fill="#555">Delivery label stays accurate</text>
</svg>`;

/* SVG 4 — Subset pattern: 103,593 B vs 385 B + tách 2 collection. */
const subsetSvg = () => `<svg viewBox="0 0 1110 272" width="1110" height="272" font-family="Arial">
  <text x="6" y="34" font-size="18" font-weight="800" fill="#a52a1d">Embed ALL reviews</text>
  <rect x="202" y="12" width="710" height="32" rx="6" fill="#c0392b"/>
  <text x="220" y="34" font-size="16" font-weight="700" fill="#fff">SP002 carries every review — read thousands of times/day to show 3</text>
  <text x="926" y="35" font-size="19" font-weight="800" fill="#c0392b">103,593 B</text>

  <text x="6" y="80" font-size="18" font-weight="800" fill="#1f6b40">Subset (newest 3)</text>
  <rect x="202" y="58" width="14" height="32" rx="4" fill="#2f7d4f"/>
  <text x="230" y="81" font-size="19" font-weight="800" fill="#1f6b40">385 B</text>
  <text x="304" y="80" font-size="17" fill="#444">— bounded hot list in the product; full history outside</text>

  <line x1="4" y1="106" x2="1106" y2="106" stroke="#d9d9d9" stroke-width="2"/>

  <rect x="4" y="120" width="520" height="146" rx="12" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="264" y="149" text-anchor="middle" font-size="20" font-weight="800" fill="#1f6b40">productsAttr (SP002 · 385 bytes)</text>
  <rect x="22" y="164" width="152" height="48" rx="8" fill="#fff" stroke="#2f7d4f" stroke-width="2"/>
  <text x="98" y="194" text-anchor="middle" font-size="16" font-weight="700" fill="#1f6b40">Đáng tiền</text>
  <rect x="188" y="164" width="152" height="48" rx="8" fill="#fff" stroke="#2f7d4f" stroke-width="2"/>
  <text x="264" y="194" text-anchor="middle" font-size="16" font-weight="700" fill="#1f6b40">Hơi nóng</text>
  <rect x="354" y="164" width="152" height="48" rx="8" fill="#fff" stroke="#2f7d4f" stroke-width="2"/>
  <text x="430" y="194" text-anchor="middle" font-size="16" font-weight="700" fill="#1f6b40">Bàn phím êm</text>
  <text x="264" y="248" text-anchor="middle" font-size="17" fill="#333">Product page → 1 read, newest 3 via $slice: 3</text>

  <text x="555" y="188" text-anchor="middle" font-size="18" font-weight="800" fill="#b85a2b">+</text>
  <text x="555" y="214" text-anchor="middle" font-size="16" fill="#666">full set</text>

  <rect x="586" y="120" width="520" height="146" rx="12" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <text x="846" y="149" text-anchor="middle" font-size="20" font-weight="800" fill="#245077">reviews collection (source of truth)</text>
  <rect x="608" y="164" width="476" height="48" rx="8" fill="#fff" stroke="#336791" stroke-width="2"/>
  <text x="846" y="194" text-anchor="middle" font-size="17" font-family="Menlo,monospace" fill="#245077">[ r1 ] [ r2 ] [ r3 ] [ r4 ] … [ r1591 ]</text>
  <text x="846" y="248" text-anchor="middle" font-size="17" fill="#333">“See all reviews” → indexed by productId (Lesson 3.2)</text>
</svg>`;

/* SVG 5 — Computed pattern: biểu đồ đo 300 lần đọc trên SP002. */
const computedSvg = () => `<svg viewBox="0 0 1110 210" width="1110" height="210" font-family="Arial">
  <text x="4" y="26" font-size="20" font-weight="800" fill="#404040">Measured on SP002 (1,591 reviews) — 300 reads in mongosh</text>

  <text x="4" y="76" font-size="19" font-weight="800" fill="#c0392b">Compute on read</text>
  <text x="4" y="100" font-size="16" fill="#666">aggregate × 300</text>
  <rect x="210" y="50" width="720" height="44" rx="7" fill="#c0392b"/>
  <text x="230" y="79" font-size="17" font-weight="700" fill="#fff">scans 1,591 reviews every page view</text>
  <text x="946" y="80" font-size="23" font-weight="800" fill="#c0392b">696 ms</text>

  <text x="4" y="152" font-size="19" font-weight="800" fill="#1f6b40">Read stored field</text>
  <text x="4" y="176" font-size="16" fill="#666">findOne × 300</text>
  <rect x="210" y="126" width="131" height="44" rx="7" fill="#2f7d4f"/>
  <text x="356" y="156" font-size="23" font-weight="800" fill="#1f6b40">127 ms</text>
  <text x="456" y="155" font-size="18" fill="#444">— 1 small document; gap widens as reviews grow</text>

  <text x="210" y="202" font-size="16" fill="#777">Exact milliseconds vary per run; the scaling difference does not.</text>
</svg>`;

/* SVG 6 — Bẫy lost update khi tính điểm trung bình ở phía ứng dụng. */
const lostUpdateSvg = () => `<svg viewBox="0 0 1110 184" width="1110" height="184" font-family="Arial">
  <defs>
    <marker id="ar3o" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#e08a1e"/></marker>
    <marker id="ar3r" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#c0392b"/></marker>
  </defs>
  <rect x="4" y="44" width="186" height="96" rx="10" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <text x="97" y="74" text-anchor="middle" font-size="18" font-weight="800" fill="#245077">Stored doc</text>
  <text x="97" y="102" text-anchor="middle" font-size="16" font-family="Menlo,monospace" fill="#333">avg: 3.00</text>
  <text x="97" y="126" text-anchor="middle" font-size="16" font-family="Menlo,monospace" fill="#333">n:   100</text>

  <path d="M194,76 L246,48" stroke="#e08a1e" stroke-width="3" marker-end="url(#ar3o)"/>
  <path d="M194,108 L246,136" stroke="#c0392b" stroke-width="3" marker-end="url(#ar3r)"/>

  <rect x="252" y="12" width="218" height="68" rx="10" fill="#fff7ef" stroke="#e08a1e" stroke-width="2"/>
  <text x="361" y="40" text-anchor="middle" font-size="17" font-weight="800" fill="#b85a2b">Req A (+5★)</text>
  <text x="361" y="65" text-anchor="middle" font-size="16" font-family="Menlo,monospace" fill="#333">reads avg = 3.00</text>

  <rect x="252" y="104" width="218" height="68" rx="10" fill="#fdf0ee" stroke="#c0392b" stroke-width="2"/>
  <text x="361" y="132" text-anchor="middle" font-size="17" font-weight="800" fill="#a52a1d">Req B (+1★)</text>
  <text x="361" y="157" text-anchor="middle" font-size="16" font-family="Menlo,monospace" fill="#333">reads avg = 3.00</text>

  <line x1="474" y1="46" x2="516" y2="46" stroke="#e08a1e" stroke-width="3" marker-end="url(#ar3o)"/>
  <line x1="474" y1="138" x2="516" y2="138" stroke="#c0392b" stroke-width="3" marker-end="url(#ar3r)"/>

  <rect x="522" y="12" width="290" height="68" rx="10" fill="#fff" stroke="#e08a1e" stroke-width="2"/>
  <text x="667" y="40" text-anchor="middle" font-size="17" font-weight="700" fill="#333">t1: writes avg = 3.02</text>
  <text x="667" y="65" text-anchor="middle" font-size="16" fill="#666">(3.00 × 100 + 5) / 101</text>

  <rect x="522" y="104" width="290" height="68" rx="10" fill="#fff" stroke="#c0392b" stroke-width="2"/>
  <text x="667" y="132" text-anchor="middle" font-size="17" font-weight="700" fill="#c0392b">t2: overwrites avg = 2.98</text>
  <text x="667" y="157" text-anchor="middle" font-size="16" fill="#666">(3.00 × 100 + 1) / 101</text>

  <path d="M816,46 L860,76" stroke="#e08a1e" stroke-width="3" marker-end="url(#ar3o)"/>
  <path d="M816,138 L860,108" stroke="#c0392b" stroke-width="3" marker-end="url(#ar3r)"/>

  <rect x="866" y="34" width="240" height="116" rx="12" fill="#fdf0ee" stroke="#c0392b" stroke-width="3"/>
  <text x="986" y="68" text-anchor="middle" font-size="20" font-weight="800" fill="#c0392b">LOST UPDATE</text>
  <text x="986" y="98" text-anchor="middle" font-size="17" fill="#333">Req A’s 5★ vanished</text>
  <text x="986" y="126" text-anchor="middle" font-size="16" fill="#666">+ rounding drift</text>
</svg>`;

/* SVG 7 — Đi làm: màn hình lọc cứ đòi thêm index vs Attribute pattern. */
const atWorkSvg = () => `<svg viewBox="0 0 1110 242" width="1110" height="242" font-family="Arial">
  <defs><marker id="ar4" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#2f7d4f"/></marker></defs>
  <rect x="4" y="6" width="530" height="230" rx="12" fill="#fdf0ee" stroke="#c0392b" stroke-width="2.5"/>
  <text x="269" y="36" text-anchor="middle" font-size="20" font-weight="800" fill="#a52a1d">Without Attribute: index bloat</text>
  <rect x="22" y="54" width="150" height="54" rx="8" fill="#fff" stroke="#c0392b" stroke-width="1.8"/>
  <text x="97" y="78" text-anchor="middle" font-size="16" font-weight="700" fill="#a52a1d">Sprint 1</text>
  <text x="97" y="99" text-anchor="middle" font-size="16" fill="#555">+screenSize</text>
  <rect x="190" y="54" width="150" height="54" rx="8" fill="#fff" stroke="#c0392b" stroke-width="1.8"/>
  <text x="265" y="78" text-anchor="middle" font-size="16" font-weight="700" fill="#a52a1d">Sprint 2</text>
  <text x="265" y="99" text-anchor="middle" font-size="16" fill="#555">+battery</text>
  <rect x="358" y="54" width="158" height="54" rx="8" fill="#fff" stroke="#c0392b" stroke-width="1.8"/>
  <text x="437" y="78" text-anchor="middle" font-size="16" font-weight="700" fill="#a52a1d">Sprint 3…</text>
  <text x="437" y="99" text-anchor="middle" font-size="16" fill="#555">+material…</text>
  <rect x="22" y="128" width="494" height="40" rx="8" fill="#c0392b"/>
  <text x="269" y="155" text-anchor="middle" font-size="19" font-weight="800" fill="#fff">30 indexes on one collection</text>
  <text x="269" y="202" text-anchor="middle" font-size="17" fill="#555">Slow inserts (Lesson 3.5) · nobody knows</text>
  <text x="269" y="224" text-anchor="middle" font-size="17" fill="#555">which indexes are still used</text>

  <rect x="576" y="6" width="530" height="230" rx="12" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="841" y="36" text-anchor="middle" font-size="20" font-weight="800" fill="#1f6b40">With Attribute: 1 index forever</text>
  <rect x="598" y="54" width="486" height="44" rx="8" fill="#fff" stroke="#2f7d4f" stroke-width="1.8"/>
  <text x="841" y="82" text-anchor="middle" font-size="17" fill="#333">New filters: screenSize, battery, material, …</text>
  <line x1="841" y1="100" x2="841" y2="124" stroke="#2f7d4f" stroke-width="3" marker-end="url(#ar4)"/>
  <rect x="598" y="128" width="486" height="40" rx="8" fill="#2f7d4f"/>
  <text x="841" y="155" text-anchor="middle" font-size="18" font-family="Menlo,monospace" font-weight="700" fill="#fff">{ 'attrs.k': 1, 'attrs.v': 1 }</text>
  <text x="841" y="202" text-anchor="middle" font-size="17" fill="#1f6b40" font-weight="700">0 new indexes · 0 migrations for new filters</text>
  <text x="841" y="224" text-anchor="middle" font-size="17" fill="#555">Every filter hits IXSCAN with keys = results</text>
</svg>`;

export const slides = lamDeck({ chuong: 'Chapter 3 — Schema design', bai: '3.3' }, [
  /* 1 — Cover */
  {
    cover: true,
    t: 'Patterns I: attribute,<br>extended reference,<br>subset &amp; computed',
    sub: 'Four recurring shapes that combine embedding and referencing —<br>each measured on CT Shop.',
  },

  /* 2 — Learning goals */
  {
    t: 'What you will get from this lesson',
    body: `
<p style="margin:0;font-size:22px">Lessons 3.1–3.2 taught the two basic moves: <b>embed</b> or <b>reference</b>. Real schemas combine them into named <b>design patterns</b> — a shared vocabulary at work.</p>
${icards([
  [icoTag, 'Attribute pattern', `Store many optional, filterable fields as ${c('{ k, v }')} pairs — served by <b>one compound index</b>.`],
  [icoUser, 'Extended reference', 'Copy the few fields a hot read displays, backed by a written <b>refresh rule</b> and its own index.'],
  [icoWin, 'Subset pattern', 'Keep only the newest/top N items inside the parent; keep the <b>full set</b> in its own collection.'],
  [icoCalc, 'Computed pattern', `Pay at write time with atomic ${c('$inc')} on sum &amp; count, then verify with <b>nightly reconciliation</b>.`],
], 2, { fs: 20 })}
${box('Why pattern names matter', 'Saying <i>“use an extended reference with a nightly refresh”</i> packs an entire schema decision into one sentence. Every pattern below is measured on <b>CT Shop</b>.', 'lam')}`,
  },

  /* 3 — Everyday picture */
  {
    t: 'Everyday picture: four familiar objects',
    body: `
${everydaySvg()}
<p style="margin:0;font-size:22px">A supermarket label, a phone contact, a shop window, a football scoreboard — four everyday tricks you already use without thinking.</p>
${box('The unifying idea', 'All four patterns put the <b>right part</b> of the data where the read needs it — without bloating documents or slowing down writes.', 'xanh')}`,
  },

  /* 4 — Attribute problem */
  {
    t: 'Attribute pattern: many optional fields',
    body: `
${runMongo(
`db.products.find(
  { _id: { $in: ['SP001', 'SP009', 'SP021', 'SP029'] } },
  { _id: 1, category: 1, specs: 1, pages: 1, warrantyMonths: 1, hours: 1 }
).toArray()`,
`[
  { _id: 'SP001', category: 'laptop', specs: { ramGB: 8, ssdGB: 256, cpu: 'i5' } },
  { _id: 'SP009', category: 'book', pages: 464 },
  { _id: 'SP021', category: 'accessory', warrantyMonths: 6 },
  { _id: 'SP029', category: 'course', hours: 18 }
]`, { sm: true })}
${box('14 distinct fields across 60 CT Shop products',
  `${c('_id author category hours level name pages price specs stock tags variants warrantyMonths wireless')}`, 'lam')}
${box('The indexing problem',
  'Marketing wants filters: <b>RAM ≥ 16 GB</b>, <b>course ≥ 40 hours</b>, <b>24-month warranty</b>, <b>author = Martin Fowler</b>. One field per attribute means <b>one index per filter</b> — and a new index for every new category.', 'do2')}`,
  },

  /* 5 — Attribute shape */
  {
    t: 'Attribute pattern: move variable fields to { k, v }',
    body: `
${attrSvg()}
${two(
  cot(runMongo(
    `db.productsAttr.findOne({ _id: 'SP001' }, { name: 1, attrs: 1 })`,
`{
  _id: 'SP001',
  name: 'Laptop Học Tập 14',
  attrs: [
    { k: 'ramGB', v: 8 },
    { k: 'ssdGB', v: 256 },
    { k: 'cpu', v: 'i5' }
  ]
}`, { sm: true })),
  cot(
    box('What stays as normal fields?', `Only move the <b>variable, filterable</b> attributes into ${c('attrs')}. Common fields every product has (${c('name')}, ${c('price')}, ${c('category')}) stay normal top-level fields.`, 'xanh'),
    box('The trade-off', 'Documents are slightly less readable and per-attribute validation is harder — a good trade when filter attributes keep growing.', '')
  ),
  'r64'
)}`,
  },

  /* 6 — Attribute benchmark */
  {
    t: 'Attribute pattern: 4 filters, 1 index, all IXSCAN',
    body: `
${runMongo(
`const q = (k, dk) => {
  const s = db.productsAttr.find({ attrs: { $elemMatch: { k, v: dk } } }).explain('executionStats');
  return { k, n: s.executionStats.nReturned, keys: s.executionStats.totalKeysExamined,
           plan: s.queryPlanner.winningPlan.inputStage.stage };
};
[q('ramGB', { $gte: 16 }), q('hours', { $gte: 40 }),
 q('warrantyMonths', 24), q('author', 'Martin Fowler')]`,
`[
  { k: 'ramGB', n: 6, keys: 6, plan: 'IXSCAN' },
  { k: 'hours', n: 15, keys: 15, plan: 'IXSCAN' },
  { k: 'warrantyMonths', n: 4, keys: 4, plan: 'IXSCAN' },
  { k: 'author', n: 1, keys: 1, plan: 'IXSCAN' }
]
ch3> db.productsAttr.getIndexes().length
2`, { sm: true, hl: [2], hlOut: [2, 3, 4, 5, 8] })}
${box('Measured result', `Four different attributes → four <b>IXSCAN</b>s with <b>keys = n</b> every time. Only <b>2 indexes total</b> (${c('_id')} and ${c('attrs.k_1_attrs.v_1')}) serve present and future filters.`, 'xanh')}`,
  },

  /* 7 — Attribute 2 essential details */
  {
    t: 'Two mandatory rules for Attribute queries',
    giua: true,
    body: `
${vsd(
  mongosh(`// 1. Missing $elemMatch (Lesson 2.3 trap)
db.productsAttr.find({
  'attrs.k': 'ramGB',
  'attrs.v': { $gte: 16 }
})

// 2. Stringifying numbers (Lesson 2.2 trap)
{ k: 'ramGB', v: '16' }   // string!`, { sm: true, hl: [3, 4, 8] }),
  mongosh(`// 1. Always match same element
db.productsAttr.find({
  attrs: { $elemMatch: {
    k: 'ramGB', v: { $gte: 16 }
  } }
})

// 2. Keep native BSON types
{ k: 'ramGB', v: 16 }     // number!`, { sm: true, hl: [3, 4, 9] })
)}
${two(
  box('Why $elemMatch is mandatory', `Without ${c('$elemMatch')}, a laptop with ${c('ramGB: 8')} and ${c('ssdGB: 256')} matches both conditions across <b>two different array pairs</b>.`, 'do2'),
  box('Why native types matter', `Storing ${c('"16"')} instead of ${c('16')} turns numeric ranges into string comparisons — breaking ${c('$gte: 16')}.`, 'xanh')
)}`,
  },

  /* 8 — Extended reference architecture */
  {
    t: 'Extended reference: copy only what the hot read needs',
    body: `
${extRefSvg()}
${two(
  box('What makes it complete?', `Lesson 3.1 built ${c('ordersEmb')} with ${c('customer: { _id, name }')}. The pattern is only finished when you write down the <b>refresh rule</b>: which copies stay snapshots, and which ones refresh.`, 'lam'),
  box('When NOT to use it', 'Do <b>not</b> copy a field that changes frequently, or when the business cannot tolerate a stale copy for even a second (Lesson 3.1, question 4).', 'do2')
)}`,
  },

  /* 9 — Extended reference measurement */
  {
    t: 'Extended reference: the refresh rule needs an index',
    body: `
${two(
  cot(
    bang(['Index on customer._id', 'Docs examined'], [
      ['No index (COLLSCAN)', '<span class="do">2,000</span>'],
      ['With index (IXSCAN)', '<span class="xanh">20</span>'],
    ], { co: 20, crit: true, cap: "find({ 'customer._id': 'KH0066' })" }),
    box('Measured on CT Shop', `Without an index, every customer rename scans all <b>2,000</b> orders. With an index on ${c('customer._id')}, MongoDB examines only KH0066’s <b>20</b> orders — and updates the <b>14</b> open ones.`, 'lam')
  ),
  cot(runMongo(
`db.ordersEmb.updateMany(
  { 'customer._id': 'KH0066',
    status: { $in: ['PENDING', 'PAID'] } },
  { $set: {
    'customer.name': 'Bùi Ngọc Linh (đã đổi)'
  } }
)`,
`{
  acknowledged: true,
  insertedId: null,
  matchedCount: 14,
  modifiedCount: 14,
  upsertedCount: 0
}`, { sm: true, hl: [3, 5], hlOut: [4, 5] })),
  'r46'
)}
${box('Engineering habit', 'Put the refresh inside the <b>same service method</b> that renames the customer, and write an automated test for it.', 'xanh')}`,
  },

  /* 10 — Subset architecture & size */
  {
    t: 'Subset pattern: hot part inside, full set outside',
    body: `
${subsetSvg()}
${runMongo(
`db.reviews.aggregate([
  { $match: { productId: 'SP002' } },
  { $group: { _id: null, tatCa: { $push: { stars: '$stars', text: '$text', at: '$createdAt' } } } },
  { $project: { _id: 0, nhungHet: { $bsonSize: { a: '$tatCa' } } } }
]).toArray()`,
`[ { nhungHet: 103593 } ]`, { sm: true, hlOut: [1] })}`,
  },

  /* 11 — Subset atomic $push + $slice */
  {
    t: 'Subset pattern: keep it bounded atomically',
    body: `
${runMongo(
`function themDanhGia(productId, customerId, stars, text) {
  const r = { productId, customerId, stars, text, createdAt: new Date() };
  db.reviews.insertOne(r);
  db.productsAttr.updateOne({ _id: productId }, { $push: {
    topReviews: { $each: [{ stars, text, at: r.createdAt }], $position: 0, $slice: 3 }
  } });
}`,
`[
  'Đáng tiền',
  'Hơi nóng',
  'Bàn phím êm'
]
[ { coByte: 385 } ]`, { sm: true, hl: [5], hlOut: [6] })}
${two(
  box('Three modifiers, one atomic update', `${c('$each')} wraps the new review · ${c('$position: 0')} inserts newest-first · ${c('$slice: 3')} trims the list to 3. Four reviews written → 3 kept, <b>385 bytes</b>.`, 'xanh'),
  box('Two writes &amp; failure recovery', `The price is 2 writes (insert + update). If the 2nd fails, the subset is briefly stale — ${c('reviews')} stays the source of truth, and the next review repairs the window.`, 'lam')
)}`,
  },

  /* 12 — Computed benchmark */
  {
    t: 'Computed pattern: pay at write time, not every read',
    body: `
${computedSvg()}
${two(
  cot(runMongo(
`// Precompute rating via $merge, then read ×300
db.productsAttr.findOne(
  { _id: 'SP002' }, { rating: 1 }
)`,
`tính lúc đọc ×300: 696 ms
đọc trường giữ sẵn ×300: 127 ms`, { sm: true, hlOut: [1, 2] })),
  cot(
    box('Store sum &amp; count, never the average',
      `Keep ${c('rating: { tong, n }')} in the product and update both with ${c('$inc')} when a review arrives.`, 'xanh'),
    box('Compute on display',
      `The average is simply ${c('tong / n')} when rendered — while reads stay one tiny document.`, 'lam')
  ),
  'r64'
)}`,
  },

  /* 13 — Computed atomic $inc */
  {
    t: 'Computed pattern: atomic $inc on sum and count',
    body: `
${runMongo(
`function themDanhGia2(productId, customerId, stars, text) {
  db.reviews.insertOne({ productId, customerId, stars, text, createdAt: new Date() });
  db.productsAttr.updateOne(
    { _id: productId },
    { $inc: { 'rating.tong': stars, 'rating.n': 1 } }
  );
}
themDanhGia2('SP002', 'KH0066', 5, 'Màn đẹp');
const r = db.productsAttr.findOne({ _id: 'SP002' }).rating;
({ ...r, tb: (r.tong / r.n).toFixed(2) })`,
`{ tong: 4821, n: 1596, tb: '3.02' }`, { sm: true, hl: [5], hlOut: [1] })}
${two(
  box('Why two numbers beat a stored average', `${c('$inc')} on ${c('tong')} and ${c('n')} runs <b>atomically on the server</b> — no race conditions and zero cumulative rounding drift.`, 'xanh'),
  box('Display is one division', `Every product page read fetches a tiny ${c('{ tong, n }')} object and computes ${c('(tong / n).toFixed(2)')} in memory.`, 'lam')
)}`,
  },

  /* 14 — Trap: read-modify-write average */
  {
    t: 'Trap: updating an average in application code',
    body: `
${lostUpdateSvg()}
${vsd(
  `<p style="font-size:19px;margin:0"><b>Read–modify–write in Node.js:</b></p>
${mongosh(`const newAvg = (oldAvg * n + stars) / (n + 1);
db.productsAttr.updateOne(
  { _id }, { $set: { avg: newAvg, n: n + 1 } }
);`, { sm: true })}
<p style="font-size:18px;margin:6px 0 0">Two concurrent reviews read the same ${c('oldAvg')} → <b>lost update</b> (Lesson 2.4) + rounding error accumulates.</p>`,
  `<p style="font-size:19px;margin:0"><b>Atomic $inc on inputs in MongoDB:</b></p>
${mongosh(`db.productsAttr.updateOne(
  { _id: productId },
  { $inc: { 'rating.tong': stars, 'rating.n': 1 } }
);`, { sm: true })}
<p style="font-size:18px;margin:6px 0 0">Atomic on the server; derive ${c('tong / n')} only when displaying. Never drifts under concurrency.</p>`
)}`,
  },

  /* 15 — Reconciliation 1/2: detect drift */
  {
    t: 'Reconciliation (1/2): detect drift from bypassed writes',
    body: `
${flow([
  { t: 'Bypassed write', s: 'CSV / admin script', mau: '#c0392b' },
  { t: 'Nightly check', s: '$group + $lookup', mau: '#336791' },
  { t: 'Detect & alert', s: '1597 vs 1596', mau: '#e08a1e' },
  { t: 'Fix via $merge', s: 'sync from reviews', mau: '#2f7d4f' },
], { h: 112, fs: 21 })}
${runMongo(
`// Suppose a CSV import inserted 1 review for SP002 and forgot $inc
db.reviews.aggregate([
  { $group: { _id: '$productId', tong: { $sum: '$stars' }, n: { $sum: 1 } } },
  { $lookup: { from: 'productsAttr', localField: '_id', foreignField: '_id', as: 'p' } },
  { $match: { $expr: { $ne: ['$n', { $first: '$p.rating.n' }] } } },
  { $project: { goc: '$n', giuSan: { $first: '$p.rating.n' } } }
]).toArray()`,
`[ { _id: 'SP002', goc: 1597, giuSan: 1596 } ]`, { sm: true, hl: [5], hlOut: [1] })}
${box('The weakness of Computed', `Any path that skips ${c('$inc')} — a CSV import, an admin script, or a second microservice — creates drift. Comparing the source (${c('goc: 1597')}) with the stored count (${c('giuSan: 1596')}) catches it.`, 'do2')}`,
  },

  /* 16 — Reconciliation 2/2: repair & alert */
  {
    t: 'Reconciliation (2/2): repair with $merge and alert',
    giua: true,
    body: `
${runMongo(
`db.reviews.aggregate([
  { $match: { productId: 'SP002' } },
  { $group: { _id: '$productId', tong: { $sum: '$stars' }, n: { $sum: 1 } } },
  { $merge: {
      into: 'productsAttr', on: '_id',
      whenMatched: [{ $set: { rating: { tong: '$$new.tong', n: '$$new.n' } } }],
      whenNotMatched: 'discard'
  } }
]);
db.productsAttr.findOne({ _id: 'SP002' }).rating`,
`{ tong: 4822, n: 1597 }`, { sm: true, hl: [4, 6], hlOut: [1] })}
${two(
  box('Schedule it nightly', `Recomputing from ${c('reviews')} and writing back with ${c('$merge')} restores ${c('SP002')} to exact truth (${c('{ tong: 4822, n: 1597 }')}).`, 'xanh'),
  box('Alert — do not just silently fix', `A non-empty reconciliation report means <b>some code path is bypassing the rule</b>. Fixing the number is step 1; fixing that path is the real bug fix.`, 'do2')
)}`,
  },

  /* 17 — Four patterns comparison table */
  {
    t: 'Choosing the right pattern at a glance',
    giua: true,
    body: `
${bang(['Pattern', 'When to use it', 'Shape &amp; mechanism', 'Mandatory companion'], [
  ['Attribute', 'Many optional, filterable fields per category', `${c('attrs: [{ k, v }]')} + 1 compound index ${c('(k, v)')}`, `Query with ${c('$elemMatch')} + keep native types`],
  ['Extended ref', 'Hot read needs a few fields of another entity', `Copy ${c('_id')} + hot fields into parent doc`, 'Written refresh rule + index on copied id'],
  ['Subset', 'Read needs newest/top N of a large set', `${c('$push')} + ${c('$position: 0')}<br>+ <span style="white-space:nowrap">${c('$slice: N')}</span>`, 'Full set stored in its own collection'],
  ['Computed', 'Read far more often than inputs change', `Store ${c('{ sum, count }')}, update via ${c('$inc')}`, 'Scheduled nightly reconciliation job'],
], { co: 19, crit: true })}
${box('Design rule', 'Every duplicated or derived field must answer two questions before it ships: <b>what is the source of truth</b>, and <b>how do we refresh or reconcile it?</b>', 'lam')}`,
  },

  /* 18 — At work scenario */
  {
    t: 'At work: the filter screen that kept needing indexes',
    giua: true,
    body: `
${atWorkSvg()}
<p style="margin:0;font-size:22px">A classic e-commerce story: every sprint marketing asks for one more filter, and every sprint the team adds one more index — until writes crawl and nobody dares drop anything.</p>
${box('How to pitch the fix in a meeting', `Propose the <b>attribute pattern</b> with your CT Shop measurement: <b>“four different filters, all ${c('IXSCAN')}, <span style="white-space:nowrap">${c('keys = results')}</span>, only 2 indexes total — and zero migrations for future filters.”</b>`, 'xanh')}`,
  },

  /* 19 — Practice */
  {
    t: 'Practice: apply all four patterns on CT Shop',
    body: `
${steps([
  `Add shirt variant colours into ${c('productsAttr.attrs')} (key ${c('color')}) and find black shirts using the <b>existing index</b>.`,
  `Write the <b>refresh rule</b> for copying product <i>name</i> into order lines: which orders refresh, which never do?`,
  `Extend ${c('themDanhGia')} to update <b>both</b> ${c('topReviews')} and ${c('rating')} in <b>one atomic update</b>, then verify reconciliation returns ${c('[]')}.`,
])}
${two(
  mongosh(`// #3 — one atomic update keeps both in step
db.productsAttr.updateOne({ _id: productId }, {
  $push: { topReviews: {
    $each: [r], $position: 0, $slice: 3
  } },
  $inc: { 'rating.tong': stars, 'rating.n': 1 }
});`, { sm: true, hl: [3, 6] }),
  box('Solutions #1 &amp; #2',
    `<p style="margin:0;font-size:19px"><b>#1:</b> Use ${c('$addToSet')} for distinct colours, then query with ${c("$elemMatch: { k: 'color', v: 'đen' }")} → ${c('IXSCAN')} on existing index.</p>
<p style="margin:6px 0 0;font-size:19px"><b>#2:</b> Invoice snapshot — <b>never</b> refresh delivered orders. A catalogue typo fix refreshes <i>open</i> orders only, via an index on ${c('items.productId')}.</p>`, 'xanh')
)}
${box('Done when', 'You can name the pattern behind every copied or derived field in your project and point straight to its refresh or reconciliation rule.', 'lam')}`,
  },

  /* 20 — Check yourself (interview questions) */
  {
    t: 'Check yourself — interview questions',
    giua: true,
    body: `
${steps([
  'How do you index products whose filterable attributes differ by category?',
  'What is an extended reference, and what is its main risk?',
  'How do you show the latest N comments without loading all of them?',
  'How do you keep a running average correct under concurrent writes?',
])}
${box('Answers',
  `<div style="display:flex;flex-direction:column;gap:4px">
<div><b>1)</b> Attribute pattern: ${c('attrs: [{ k, v }]')} + compound index ${c('(attrs.k, attrs.v)')}, queried with ${c('$elemMatch')}.</div>
<div><b>2)</b> A reference plus hot-read fields; risk is <b>stale copies</b> — handle with a written refresh rule and an index for the refresh.</div>
<div><b>3)</b> Subset pattern: ${c('$push')} with ${c('$each')}, ${c('$position: 0')}, ${c('$slice: N')} in parent; full list in a separate collection.</div>
<div><b>4)</b> Computed pattern: store sum + count, update atomically with ${c('$inc')}, divide on read, reconcile nightly.</div>
</div>`, 'xanh')}
${box('Interview tip', 'Answer in three parts: <b>pattern name</b> → <b>operator or index</b> → <b>refresh or reconciliation rule</b>.', 'lam')}`,
  },

  /* 21 — Summary */
  {
    t: 'Summary',
    giua: true,
    body: `
${icards([
  [icoTag, 'Attribute · 14 fields → 1 index', `Move sparse fields to ${c('attrs: [{ k, v }]')}; 1 index served 4 filters (${c('IXSCAN')}, ${c('keys = n')}).`],
  [icoUser, 'Extended ref · 2,000 → 20 docs', `Copy only hot-read fields; back the refresh rule with an index on ${c('customer._id')}.`],
  [icoWin, 'Subset · 103 KB → 385 B', `Keep newest 3 reviews inside the product via ${c('$slice: 3')}; full set stays in ${c('reviews')}.`],
  [icoCalc, 'Computed · 696 ms → 127 ms', `Store sum &amp; count, update atomically with ${c('$inc')}, and divide on read — constant cost.`],
], 2, { fs: 20 })}
${box('Golden rule', 'Every duplicated or derived field must have a clear <b>source of truth</b> and a written <b>refresh or nightly reconciliation rule</b>.', 'xanh')}
${box('Next: Lesson 3.4 — Patterns II', 'More schema design patterns — followed by Lesson 3.5 on anti-patterns and the real cost of 30 indexes on one collection.', 'lam')}`,
  },
]);
