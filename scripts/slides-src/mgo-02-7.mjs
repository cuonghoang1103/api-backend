/**
 * mgo-02-7 — MongoDB · Chapter 2 · Lesson 2.7 "Lab: the CT Shop order API queries" (slide EN, kiểu FU).
 * Nguồn: ngu-canh/bai-web.html (MongoDB 8.0, CT Shop lab2). Mọi mã và output đều lấy từ bài web.
 */
import { lamDeck, mongosh, term, bang, two, cot, box, cards, icards, iconSvg, hub, flow, kw, vsd, c } from './_mgo-chung.mjs';

export const deck = {
  key: 'mgo-02-7',
  code: 'MGO 2.7',
  title: 'Lab: the CT Shop order API queries',
  sub: 'Keyset pagination · collation · atomic reservation · bulkWrite · concurrency proof',
};

/* SVG Slide 3: Four shoppers reaching for 3 backpacks + compensation & state guard. */
const shoppersSvg = () => `<svg viewBox="0 0 1110 284" width="1110" height="284" font-family="Arial">
  <defs>
    <marker id="arB" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#336791"/></marker>
    <marker id="arR" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#c0392b"/></marker>
  </defs>
  <rect x="10" y="14" width="235" height="54" rx="10" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <text x="127" y="47" text-anchor="middle" font-size="19" font-weight="700" fill="#245077">Shopper 1 — grab 1</text>
  <rect x="10" y="80" width="235" height="54" rx="10" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <text x="127" y="113" text-anchor="middle" font-size="19" font-weight="700" fill="#245077">Shopper 2 — grab 1</text>
  <rect x="10" y="146" width="235" height="54" rx="10" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <text x="127" y="179" text-anchor="middle" font-size="19" font-weight="700" fill="#245077">Shopper 3 — grab 1</text>
  <rect x="10" y="212" width="235" height="54" rx="10" fill="#fdf0ee" stroke="#c0392b" stroke-width="2.5" stroke-dasharray="6 4"/>
  <text x="127" y="245" text-anchor="middle" font-size="19" font-weight="700" fill="#b0281a">Shopper 4 — grab 1</text>

  <line x1="248" y1="41" x2="352" y2="85" stroke="#336791" stroke-width="3" marker-end="url(#arB)"/>
  <line x1="248" y1="107" x2="352" y2="137" stroke="#336791" stroke-width="3" marker-end="url(#arB)"/>
  <line x1="248" y1="173" x2="352" y2="189" stroke="#336791" stroke-width="3" marker-end="url(#arB)"/>
  <line x1="248" y1="239" x2="352" y2="239" stroke="#c0392b" stroke-width="3" stroke-dasharray="5 4" marker-end="url(#arR)"/>

  <rect x="360" y="10" width="315" height="264" rx="12" fill="#fffaf5" stroke="#b85a2b" stroke-width="2.5"/>
  <text x="517" y="42" text-anchor="middle" font-size="20" font-weight="800" fill="#b85a2b">Store shelf · stock = 3</text>
  <rect x="382" y="60" width="271" height="44" rx="8" fill="#eef4fa" stroke="#336791" stroke-width="2"/>
  <text x="517" y="88" text-anchor="middle" font-size="17" font-weight="700" fill="#245077">Backpack #1  →  reserved</text>
  <rect x="382" y="114" width="271" height="44" rx="8" fill="#eef4fa" stroke="#336791" stroke-width="2"/>
  <text x="517" y="142" text-anchor="middle" font-size="17" font-weight="700" fill="#245077">Backpack #2  →  reserved</text>
  <rect x="382" y="168" width="271" height="44" rx="8" fill="#eef4fa" stroke="#336791" stroke-width="2"/>
  <text x="517" y="196" text-anchor="middle" font-size="17" font-weight="700" fill="#245077">Backpack #3  →  reserved</text>
  <rect x="382" y="220" width="271" height="44" rx="8" fill="#fdf0ee" stroke="#c0392b" stroke-width="2" stroke-dasharray="6 4"/>
  <text x="517" y="248" text-anchor="middle" font-size="17" font-weight="700" fill="#b0281a">Slot #4 empty  →  refused!</text>

  <rect x="706" y="10" width="394" height="124" rx="12" fill="#fff7ef" stroke="#e08a1e" stroke-width="2.5"/>
  <text x="726" y="44" font-size="20" font-weight="800" fill="#b85a2b">Put back on shortage</text>
  <text x="726" y="76" font-size="17" fill="#404040">Already took a mouse, backpack gone?</text>
  <text x="726" y="104" font-size="17" font-weight="700" fill="#b85a2b">Return the mouse → Compensation</text>

  <rect x="706" y="150" width="394" height="124" rx="12" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="726" y="184" font-size="20" font-weight="800" fill="#1f6b40">Stamp once before restock</text>
  <text x="726" y="216" font-size="17" fill="#404040">Mark PENDING → CANCELLED atomically</text>
  <text x="726" y="244" font-size="17" font-weight="700" fill="#1f6b40">2nd refund blocked → State guard</text>
</svg>`;

/* SVG Slide 6: Keyset pagination on (createdAt, _id) with co + 1 lookahead. */
const keysetSvg = () => `<svg viewBox="0 0 1110 272" width="1110" height="272" font-family="Arial">
  <defs><marker id="arK" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#b85a2b"/></marker></defs>
  <text x="10" y="22" font-size="18" font-weight="700" fill="#555">Sorted by { createdAt: -1, _id: -1 }  —  newest first (KH0066: 20 orders, page size co = 5)</text>

  <rect x="10" y="38" width="146" height="76" rx="10" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <text x="83" y="68" text-anchor="middle" font-size="18" font-weight="800" fill="#245077">_id: 626</text>
  <text x="83" y="96" text-anchor="middle" font-size="16" fill="#555">2026-10-22</text>

  <rect x="168" y="38" width="146" height="76" rx="10" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <text x="241" y="68" text-anchor="middle" font-size="18" font-weight="800" fill="#245077">_id: 1951</text>
  <text x="241" y="96" text-anchor="middle" font-size="16" fill="#555">2026-10-20</text>

  <rect x="326" y="38" width="146" height="76" rx="10" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <text x="399" y="68" text-anchor="middle" font-size="18" font-weight="800" fill="#245077">_id: 1244</text>
  <text x="399" y="96" text-anchor="middle" font-size="16" fill="#555">2026-10-12</text>

  <rect x="484" y="38" width="146" height="76" rx="10" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <text x="557" y="68" text-anchor="middle" font-size="18" font-weight="800" fill="#245077">_id: 679</text>
  <text x="557" y="96" text-anchor="middle" font-size="16" fill="#555">2026-08-22</text>

  <rect x="642" y="38" width="146" height="76" rx="10" fill="#fff7ef" stroke="#e08a1e" stroke-width="3.5"/>
  <text x="715" y="68" text-anchor="middle" font-size="18" font-weight="800" fill="#b85a2b">_id: 122</text>
  <text x="715" y="96" text-anchor="middle" font-size="16" fill="#555">2026-08-20</text>

  <text x="811" y="82" text-anchor="middle" font-size="18" font-weight="800" fill="#b85a2b">+1</text>
  <rect x="836" y="38" width="264" height="76" rx="10" fill="#fffaf5" stroke="#e08a1e" stroke-width="2.5" stroke-dasharray="7 5"/>
  <text x="968" y="68" text-anchor="middle" font-size="18" font-weight="800" fill="#b85a2b">Lookahead #6 (_id: 466)</text>
  <text x="968" y="96" text-anchor="middle" font-size="16" fill="#555">popped → conNua = true</text>

  <line x1="715" y1="116" x2="715" y2="150" stroke="#b85a2b" stroke-width="3" marker-end="url(#arK)"/>

  <rect x="10" y="156" width="604" height="106" rx="12" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <text x="24" y="186" font-size="19" font-weight="800" fill="#245077">Next-page filter ($or tie-breaker)</text>
  <text x="24" y="216" font-size="16" font-family="Menlo,monospace" fill="#333">{ createdAt: { $lt: conTro.createdAt } }</text>
  <text x="24" y="244" font-size="16" font-family="Menlo,monospace" fill="#333">{ createdAt: conTro.createdAt, _id: { $lt: conTro._id } }</text>

  <rect x="630" y="156" width="470" height="106" rx="12" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="648" y="186" font-size="19" font-weight="800" fill="#1f6b40">Returned cursor (conTroTiep)</text>
  <text x="648" y="216" font-size="16" font-family="Menlo,monospace" fill="#333">Page 1 → { createdAt: …, _id: 122 }</text>
  <text x="648" y="244" font-size="16" font-weight="700" fill="#1f6b40">Page 4 (5 docs): conTroTiep = null</text>
</svg>`;

/* SVG Slide 10: datHang atomic reserve + compensation flowchart. */
const datHangSvg = () => `<svg viewBox="0 0 1110 298" width="1110" height="298" font-family="Arial">
  <defs>
    <marker id="arD" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#2f7d4f"/></marker>
    <marker id="arDR" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#c0392b"/></marker>
  </defs>
  <rect x="10" y="24" width="194" height="92" rx="12" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <text x="107" y="62" text-anchor="middle" font-size="19" font-weight="800" fill="#245077">For each line</text>
  <text x="107" y="90" text-anchor="middle" font-size="16" fill="#555">{ productId, qty }</text>

  <line x1="206" y1="70" x2="242" y2="70" stroke="#2f7d4f" stroke-width="3" marker-end="url(#arD)"/>

  <rect x="246" y="16" width="276" height="108" rx="12" fill="#fff7ef" stroke="#e08a1e" stroke-width="3"/>
  <text x="384" y="46" text-anchor="middle" font-size="19" font-weight="800" fill="#b85a2b">findOneAndUpdate</text>
  <text x="384" y="76" text-anchor="middle" font-size="16" font-family="Menlo,monospace" fill="#333">stock: { $gte: qty }</text>
  <text x="384" y="102" text-anchor="middle" font-size="16" font-family="Menlo,monospace" fill="#333">$inc: { stock: -qty }</text>

  <line x1="524" y1="70" x2="574" y2="70" stroke="#2f7d4f" stroke-width="3" marker-end="url(#arD)"/>
  <text x="549" y="58" text-anchor="middle" font-size="16" font-weight="800" fill="#1f6b40">YES</text>

  <rect x="578" y="24" width="206" height="92" rx="12" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="681" y="62" text-anchor="middle" font-size="19" font-weight="800" fill="#1f6b40">Push snapshot</text>
  <text x="681" y="90" text-anchor="middle" font-size="16" fill="#555">name, price → daGiu</text>

  <line x1="786" y1="70" x2="846" y2="70" stroke="#2f7d4f" stroke-width="3" marker-end="url(#arD)"/>
  <text x="816" y="58" text-anchor="middle" font-size="16" font-weight="800" fill="#1f6b40">all ok</text>

  <rect x="850" y="16" width="250" height="108" rx="12" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="3"/>
  <text x="975" y="46" text-anchor="middle" font-size="19" font-weight="800" fill="#1f6b40">Counter + insertOne</text>
  <text x="975" y="76" text-anchor="middle" font-size="16" fill="#404040">seq++ → PENDING</text>
  <text x="975" y="102" text-anchor="middle" font-size="16" fill="#404040">total as Decimal128</text>

  <line x1="384" y1="126" x2="384" y2="184" stroke="#c0392b" stroke-width="3" marker-end="url(#arDR)"/>
  <text x="398" y="162" font-size="16" font-weight="800" fill="#c0392b">NO (!sp)</text>

  <rect x="180" y="188" width="424" height="96" rx="12" fill="#fdf0ee" stroke="#c0392b" stroke-width="3"/>
  <text x="392" y="224" text-anchor="middle" font-size="19" font-weight="800" fill="#b0281a">Compensate every item in daGiu</text>
  <text x="392" y="256" text-anchor="middle" font-size="16" font-family="Menlo,monospace" fill="#333">$inc: { stock: +g.qty } for each g</text>

  <line x1="606" y1="236" x2="664" y2="236" stroke="#c0392b" stroke-width="3" marker-end="url(#arDR)"/>

  <rect x="668" y="192" width="432" height="88" rx="12" fill="#fdf0ee" stroke="#c0392b" stroke-width="2.5"/>
  <text x="884" y="226" text-anchor="middle" font-size="18" font-weight="800" fill="#b0281a">Return { ok: false, lyDo, daHoan }</text>
  <text x="884" y="256" text-anchor="middle" font-size="16" fill="#555">no order created · stock restored</text>
</svg>`;

/* SVG Slide 13: Compensation trace for SP021 + SP027 shortage. */
const compRunSvg = () => `<svg viewBox="0 0 1110 176" width="1110" height="176" font-family="Arial">
  <defs><marker id="arC" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#b85a2b"/></marker></defs>
  <rect x="10" y="18" width="234" height="140" rx="12" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <text x="127" y="52" text-anchor="middle" font-size="19" font-weight="800" fill="#245077">1. Before call</text>
  <text x="127" y="92" text-anchor="middle" font-size="17" font-family="Menlo,monospace" fill="#333">SP021: stock 112</text>
  <text x="127" y="124" text-anchor="middle" font-size="17" font-family="Menlo,monospace" fill="#333">SP027: stock 2</text>

  <line x1="246" y1="88" x2="292" y2="88" stroke="#b85a2b" stroke-width="3" marker-end="url(#arC)"/>

  <rect x="296" y="18" width="238" height="140" rx="12" fill="#fff7ef" stroke="#e08a1e" stroke-width="2.5"/>
  <text x="415" y="52" text-anchor="middle" font-size="19" font-weight="800" fill="#b85a2b">2. Reserve line 1</text>
  <text x="415" y="92" text-anchor="middle" font-size="17" font-family="Menlo,monospace" fill="#333">SP021: 112 → 111</text>
  <text x="415" y="124" text-anchor="middle" font-size="16" fill="#555">saved in daGiu</text>

  <line x1="536" y1="88" x2="582" y2="88" stroke="#b85a2b" stroke-width="3" marker-end="url(#arC)"/>

  <rect x="586" y="18" width="236" height="140" rx="12" fill="#fdf0ee" stroke="#c0392b" stroke-width="2.5"/>
  <text x="704" y="52" text-anchor="middle" font-size="19" font-weight="800" fill="#b0281a">3. Line 2 fails</text>
  <text x="704" y="92" text-anchor="middle" font-size="17" font-family="Menlo,monospace" fill="#b0281a">SP027 needs 3 &gt; 2</text>
  <text x="704" y="124" text-anchor="middle" font-size="16" fill="#555">!sp → run refund</text>

  <line x1="824" y1="88" x2="870" y2="88" stroke="#b85a2b" stroke-width="3" marker-end="url(#arC)"/>

  <rect x="874" y="18" width="226" height="140" rx="12" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="987" y="52" text-anchor="middle" font-size="19" font-weight="800" fill="#1f6b40">4. Compensated</text>
  <text x="987" y="92" text-anchor="middle" font-size="17" font-family="Menlo,monospace" fill="#1f6b40">SP021: 111 → 112</text>
  <text x="987" y="124" text-anchor="middle" font-size="17" font-family="Menlo,monospace" fill="#1f6b40">SP027: still 2</text>
</svg>`;

/* SVG Slide 14: State-guarded cancel & single bulkWrite. */
const huyDonSvg = () => `<svg viewBox="0 0 1110 278" width="1110" height="278" font-family="Arial">
  <defs><marker id="arH" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#2f7d4f"/></marker></defs>
  <rect x="10" y="24" width="190" height="92" rx="12" fill="#fff7ef" stroke="#e08a1e" stroke-width="3"/>
  <text x="105" y="60" text-anchor="middle" font-size="19" font-weight="800" fill="#b85a2b">Order #2001</text>
  <text x="105" y="90" text-anchor="middle" font-size="16" font-family="Menlo,monospace" fill="#555">status: PENDING</text>

  <line x1="202" y1="70" x2="254" y2="70" stroke="#2f7d4f" stroke-width="3" marker-end="url(#arH)"/>

  <rect x="258" y="16" width="268" height="108" rx="12" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="3"/>
  <text x="392" y="46" text-anchor="middle" font-size="19" font-weight="800" fill="#1f6b40">1st huyDon(2001)</text>
  <text x="392" y="76" text-anchor="middle" font-size="16" font-family="Menlo,monospace" fill="#333">{ _id, status:'PENDING' }</text>
  <text x="392" y="102" text-anchor="middle" font-size="16" font-weight="700" fill="#1f6b40">atomic match ✓</text>

  <line x1="528" y1="70" x2="574" y2="70" stroke="#2f7d4f" stroke-width="3" marker-end="url(#arH)"/>

  <rect x="578" y="24" width="212" height="92" rx="12" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="684" y="60" text-anchor="middle" font-size="19" font-weight="800" fill="#1f6b40">CANCELLED</text>
  <text x="684" y="90" text-anchor="middle" font-size="16" fill="#555">+ cancelledAt</text>

  <line x1="792" y1="70" x2="840" y2="70" stroke="#2f7d4f" stroke-width="3" marker-end="url(#arH)"/>

  <rect x="844" y="16" width="256" height="108" rx="12" fill="#eef4fa" stroke="#336791" stroke-width="3"/>
  <text x="972" y="46" text-anchor="middle" font-size="19" font-weight="800" fill="#245077">1× bulkWrite</text>
  <text x="972" y="76" text-anchor="middle" font-size="16" fill="#404040">restore all items</text>
  <text x="972" y="102" text-anchor="middle" font-size="16" font-family="Menlo,monospace" fill="#245077">{ ordered: false }</text>

  <rect x="10" y="166" width="522" height="98" rx="12" fill="#fdf0ee" stroke="#c0392b" stroke-width="2.5"/>
  <text x="30" y="202" font-size="19" font-weight="800" fill="#b0281a">✗ 2nd huyDon(2001) — already CANCELLED</text>
  <text x="30" y="238" font-size="16" fill="#404040">filter matches 0 → returns null, 0 items restocked</text>

  <rect x="568" y="166" width="532" height="98" rx="12" fill="#fdf0ee" stroke="#c0392b" stroke-width="2.5"/>
  <text x="588" y="202" font-size="19" font-weight="800" fill="#b0281a">✗ huyDon(2) — order #2 is already PAID</text>
  <text x="588" y="238" font-size="16" fill="#404040">status !== 'PENDING' → refused, paid order untouched</text>
</svg>`;

/* SVG Slide 16: 4 parallel mongosh processes racing for 3 units of SP027. */
const raceSvg = () => `<svg viewBox="0 0 1110 166" width="1110" height="166" font-family="Arial">
  <defs>
    <marker id="arP" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#336791"/></marker>
    <marker id="arPG" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#2f7d4f"/></marker>
    <marker id="arPR" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#c0392b"/></marker>
  </defs>
  <rect x="10" y="4" width="218" height="34" rx="8" fill="#eef4fa" stroke="#336791" stroke-width="2"/>
  <text x="119" y="27" text-anchor="middle" font-size="16" font-weight="700" fill="#245077">Process 1 (2 tries)</text>
  <rect x="10" y="45" width="218" height="34" rx="8" fill="#eef4fa" stroke="#336791" stroke-width="2"/>
  <text x="119" y="68" text-anchor="middle" font-size="16" font-weight="700" fill="#245077">Process 2 (2 tries)</text>
  <rect x="10" y="86" width="218" height="34" rx="8" fill="#eef4fa" stroke="#336791" stroke-width="2"/>
  <text x="119" y="109" text-anchor="middle" font-size="16" font-weight="700" fill="#245077">Process 3 (2 tries)</text>
  <rect x="10" y="127" width="218" height="34" rx="8" fill="#eef4fa" stroke="#336791" stroke-width="2"/>
  <text x="119" y="150" text-anchor="middle" font-size="16" font-weight="700" fill="#245077">Process 4 (2 tries)</text>

  <line x1="230" y1="21" x2="360" y2="68" stroke="#336791" stroke-width="2.5" marker-end="url(#arP)"/>
  <line x1="230" y1="62" x2="360" y2="78" stroke="#336791" stroke-width="2.5" marker-end="url(#arP)"/>
  <line x1="230" y1="103" x2="360" y2="88" stroke="#336791" stroke-width="2.5" marker-end="url(#arP)"/>
  <line x1="230" y1="144" x2="360" y2="98" stroke="#336791" stroke-width="2.5" marker-end="url(#arP)"/>

  <rect x="366" y="16" width="322" height="134" rx="14" fill="#fff7ef" stroke="#e08a1e" stroke-width="3"/>
  <text x="527" y="50" text-anchor="middle" font-size="22" font-weight="800" fill="#b85a2b">SP027 · stock = 3</text>
  <text x="527" y="84" text-anchor="middle" font-size="17" font-weight="700" fill="#404040">Single-doc atomic guard</text>
  <text x="527" y="118" text-anchor="middle" font-size="16" font-family="Menlo,monospace" fill="#333">stock:{ $gte:1 } → $inc:-1</text>

  <line x1="690" y1="64" x2="760" y2="44" stroke="#2f7d4f" stroke-width="3" marker-end="url(#arPG)"/>
  <line x1="690" y1="102" x2="760" y2="124" stroke="#c0392b" stroke-width="3" marker-end="url(#arPR)"/>

  <rect x="766" y="8" width="334" height="68" rx="10" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="933" y="38" text-anchor="middle" font-size="18" font-weight="800" fill="#1f6b40">✓ 3 winners (2002, 2003, 2004)</text>
  <text x="933" y="62" text-anchor="middle" font-size="16" fill="#555">unique seq · final stock = 0</text>

  <rect x="766" y="90" width="334" height="68" rx="10" fill="#fdf0ee" stroke="#c0392b" stroke-width="2.5"/>
  <text x="933" y="120" text-anchor="middle" font-size="18" font-weight="800" fill="#b0281a">✗ 5 refusals (hết hàng: SP027)</text>
  <text x="933" y="144" text-anchor="middle" font-size="16" fill="#555">0 oversold · 0 negative stock</text>
</svg>`;

/* SVG Slide 19: Unhandled mid-flight crash gap in datHang. */
const crashSvg = () => `<svg viewBox="0 0 530 246" width="530" height="246" font-family="Arial">
  <rect x="8" y="6" width="514" height="58" rx="10" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="265" y="42" text-anchor="middle" font-size="18" font-weight="800" fill="#1f6b40">1. Reserve stock: SP021 112 → 111 (saved)</text>

  <line x1="24" y1="90" x2="145" y2="90" stroke="#c0392b" stroke-width="2.5" stroke-dasharray="6 4"/>
  <rect x="150" y="72" width="230" height="36" rx="18" fill="#fdf0ee" stroke="#c0392b" stroke-width="2.5"/>
  <text x="265" y="96" text-anchor="middle" font-size="17" font-weight="800" fill="#c0392b">Process crashes here!</text>
  <line x1="385" y1="90" x2="506" y2="90" stroke="#c0392b" stroke-width="2.5" stroke-dasharray="6 4"/>

  <rect x="8" y="120" width="514" height="54" rx="10" fill="#f6f6f6" stroke="#888" stroke-width="2" stroke-dasharray="7 5"/>
  <text x="265" y="153" text-anchor="middle" font-size="17" font-weight="700" fill="#666">2. insertOne(order) &amp; compensation — skipped</text>

  <rect x="8" y="186" width="514" height="54" rx="10" fill="#fdf0ee" stroke="#c0392b" stroke-width="2.5"/>
  <text x="265" y="219" text-anchor="middle" font-size="18" font-weight="800" fill="#b0281a">Stock stays reserved forever, with no order</text>
</svg>`;

/* Clean thin-stroke SVG icons for icards. */
const IC_LIST = iconSvg('<path d="M8 6h13M8 12h13M8 18h13M3 6h.01M3 12h.01M3 18h.01"/>', '#336791');
const IC_SHIELD = iconSvg('<path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/><path d="M9 12l2 2 4-4"/>', '#2f7d4f');
const IC_LAYERS = iconSvg('<polygon points="12 2 2 7 12 12 22 7 12 2"/><polyline points="2 17 12 22 22 17"/><polyline points="2 12 12 17 22 12"/>', '#e08a1e');
const IC_BOLT = iconSvg('<polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"/>', '#b85a2b');
const IC_UNDO = iconSvg('<path d="M3 7v6h6"/><path d="M21 17a9 9 0 0 0-9-9 9 9 0 0 0-6 2.3L3 13"/>', '#c0392b');
const IC_KEY = iconSvg('<circle cx="7.5" cy="15.5" r="4.5"/><path d="M21 2l-9.6 9.6"/><path d="M15.5 7.5l3 3"/>', '#336791');

export const slides = lamDeck({ chuong: 'Chapter 2 — CRUD and advanced queries', bai: '2.7' }, [
  /* 1 — Cover */
  {
    cover: true,
    t: 'Lab: the CT Shop<br>order API queries',
    sub: 'Four production-style MongoDB 8.0 functions:<br>keyset pagination, Vietnamese sort, atomic checkout &amp; safe cancel.',
  },

  /* 2 — Lab map (hub SVG) */
  {
    t: 'What you will build in this lab',
    body: `${hub(['CT Shop', 'Order API'], [
      { t: '1. donCuaKhach()', s: 'Keyset pagination + soMon', mau: '#336791' },
      { t: '2. timSanPham()', s: 'Decimal128 + vi collation', mau: '#2f7d4f' },
      { t: '3. datHang()', s: 'Atomic reserve + compensate', mau: '#e08a1e' },
      { t: '4. huyDon()', s: 'State guard + 1 bulkWrite', mau: '#b85a2b' },
      { t: '5. Race proof', s: '4 processes vs 3 units', mau: '#c0392b' },
      { t: '6. README', s: 'Indexes + crash gap', mau: '#6c5ce7' },
    ], { w: 1110, h: 445, bw: 295, bh: 76, fs: 20 })}
    <p style="font-size:20px;margin:0;text-align:center;color:#555">Applies Lessons 2.1–2.6: projection, arrays, conditional updates, <b>findOneAndUpdate</b>, <b>bulkWrite</b>, collation &amp; keyset.</p>`,
  },

  /* 3 — Everyday metaphor first (custom SVG) */
  {
    t: 'Everyday metaphor: four shoppers, three backpacks',
    body: `${shoppersSvg()}
    ${two(
      box('Why read-then-check fails', 'If all 4 shoppers look at the shelf first ("yes, 3 left!") and grab a second later, all 4 think they won — your shop <b>oversells</b>.', 'do2'),
      box('Three habits this lab drills', '<b>1)</b> Check &amp; reserve in one atomic move · <b>2)</b> Put back earlier items if one is missing · <b>3)</b> Stamp <b>CANCELLED</b> before restocking.', 'xanh'),
    )}`,
  },

  /* 4 — Setup (flow SVG + mongosh) */
  {
    t: 'Lab setup: an isolated lab2 copy',
    body: `${flow([
      { t: 'ctshop DB', s: 'source collections', mau: '#336791' },
      { t: '$out copy', s: 'clone into lab2', mau: '#e08a1e' },
      { t: 'counters', s: 'orders seq: 2000', mau: '#2f7d4f' },
      { t: 'load() file', s: '/demo/lab2.js', mau: '#b85a2b' },
    ], { h: 132, fs: 21 })}
    ${mongosh(`use lab2
for (const c of ['customers', 'products', 'orders'])
  db.getSiblingDB('ctshop').getCollection(c)
    .aggregate([{ $out: { db: 'lab2', coll: c } }])
db.counters.insertOne({ _id: 'orders', seq: 2000 })`, { hl: [4, 5] })}
    ${two(
      box('Safe sandbox', 'Work on <code class="i">lab2</code> so you can reset any time by re-running the copy loop — <code class="i">ctshop</code> stays clean.', 'lam'),
      box('Fast edit loop', 'Save functions in <code class="i">_demo/lab2.js</code> (seen as <code class="i">/demo</code>) and run <code class="i">load(\'/demo/lab2.js\')</code> to reload.', 'xanh'),
    )}`,
  },

  /* 5 — Rubric (bang table) */
  {
    t: 'Grading rubric (10 points) & deliverables',
    body: `${bang(
      ['Function / Task', 'Required behaviour', 'Pts'],
      [
        [c('donCuaKhach'), `Keyset on ${c('(createdAt, _id)')}, newest first, no ${c('skip')}; 20 distinct orders, no empty last page; omit ${c('items')} + computed ${c('soMon')}`, '<b>2</b>'],
        [c('timSanPham'), `Inclusive ${c('Decimal128')} price range; sorted by ${c('name')} using Vietnamese collation (${c("{ locale: 'vi' }")})`, '<b>1</b>'],
        [c('datHang'), `Conditional update per line (no read-then-check), compensation on shortage, counter with ${c("returnDocument: 'after'")}, snapshot name &amp; price`, '<b>3</b>'],
        [c('huyDon'), `${c("status: 'PENDING'")} inside update filter; one ${c('bulkWrite')} to restore stock; second cancel refused`, '<b>2</b>'],
        ['Proof + README', '4-process race test result (3 orders, stock 0); README (10–15 lines) names indexes &amp; one unhandled failure', '<b>2</b>'],
      ],
      { crit: true, co: 18 },
    )}
    ${box('Heaviest deduction: −3 points', 'Using <code class="i">findOne</code> followed by <code class="i">if (stock &gt;= qty)</code> oversells under concurrent requests — your 4-process test will catch it immediately.', 'do2')}`,
  },

  /* 6 — Task 1 concept (custom SVG) */
  {
    t: 'Task 1 — How keyset pagination works',
    body: `${keysetSvg()}
    <p style="font-size:20px;margin:0">${kw('Cursor (pagination)', 'The sort key of the last item returned, sent back by the client to get the next page.')}</p>
    ${two(
      box('Why limit(co + 1)?', 'Fetching 1 extra doc tells you whether another page exists: pop the extra item and return a cursor, or return <b>null</b> with zero empty tail page.', 'xanh'),
      box('Why pair createdAt with _id?', 'Two orders can share the exact same timestamp. Adding <code class="i">_id</code> breaks ties so no order is skipped or repeated.', 'lam'),
    )}`,
  },

  /* 7 — Task 1 code */
  {
    t: 'Task 1 — donCuaKhach implementation',
    body: `${mongosh(`function donCuaKhach(khach, { trangThai, conTro = null, co = 5 } = {}) {
  const loc = { customerId: khach };
  if (trangThai) loc.status = trangThai;
  if (conTro) loc.$or = [
    { createdAt: { $lt: conTro.createdAt } },
    { createdAt: conTro.createdAt, _id: { $lt: conTro._id } }
  ];
  const ds = db.orders.find(loc, { status: 1, total: 1, createdAt: 1, soMon: { $size: '$items' } })
    .sort({ createdAt: -1, _id: -1 }).limit(co + 1).toArray();
  const conNua = ds.length > co;
  if (conNua) ds.pop();
  const cuoi = ds[ds.length - 1];
  return { ds, conTroTiep: conNua ? { createdAt: cuoi.createdAt, _id: cuoi._id } : null };
}`, { sm: true, hl: [4, 8, 9, 13] })}
    ${cards([
      ['Composite $or cursor', `Steps strictly past ${c('(createdAt, _id)')} in descending order — never uses ${c('skip()')}.`],
      ['Server-side soMon', `Projects ${c("{ $size: '$items' }")} without sending the heavy ${c('items')} array.`],
      ['Lookahead co + 1', `Detects the last page cleanly so ${c('conTroTiep')} is ${c('null')} on page 4.`],
    ], 3)}`,
  },

  /* 8 — Task 1 real output */
  {
    t: 'Task 1 — Real output: walking KH0066\'s 20 orders',
    body: `${two(
      cot(
        `<div class="tcap" style="font-size:18px">Page 1 of KH0066 (newest first, co = 5)</div>`,
        term(`lab2> const t1 = donCuaKhach('KH0066', { co: 5 });
[ { _id: 626, status: 'CANCELLED',
    total: Decimal128('40276000'),
    createdAt: ISODate('2026-10-22T07:40:00.000Z'),
    soMon: 3 },
  … orders 1951, 1244, 679 …
  { _id: 122, status: 'PAID',
    total: Decimal128('62874000'),
    createdAt: ISODate('2026-08-20T05:22:00.000Z'),
    soMon: 3 } ]
// t1.conTroTiep:
{ createdAt: ISODate('2026-08-20T05:22:00.000Z'),
  _id: 122 }`, { sm: true, hl: [5, 10, 12, 13] }),
      ),
      cot(
        `<div class="tcap" style="font-size:18px">Full walk across all pages until null</div>`,
        term(`lab2> // loop while (t.conTroTiep)
[
  [ 626, 1951, 1244, 679, 122 ],
  [ 466, 220, 1893, 206, 1349 ],
  [ 1983, 824, 634, 815, 956 ],
  [ 1096, 880, 1235, 899, 1334 ]
]
tổng 20 đơn, trùng 0`, { sm: true, hl: [8] }),
        box('Rubric proof', '4 pages × 5 = <b>20 distinct orders</b>, 0 duplicates, and <b>no empty 5th page</b> because page 4 returned only 5 docs.', 'xanh'),
      ),
    )}
    ${box('Clean API payload', 'Notice every summary object has <code class="i">soMon</code> computed by MongoDB while omitting the <code class="i">items</code> array.', 'lam')}`,
  },

  /* 9 — Task 2 code + real output */
  {
    t: 'Task 2 — Catalogue: Decimal128 & Vietnamese sort',
    body: `${mongosh(`function timSanPham(loai, giaTu, giaDen) {
  return db.products.find({
    category: loai,
    price: { $gte: Decimal128(String(giaTu)), $lte: Decimal128(String(giaDen)) }
  }, { name: 1, price: 1, stock: 1 })
    .sort({ name: 1 }).collation({ locale: 'vi' }).toArray();
}`, { sm: true, hl: [4, 6] })}
    ${term(`lab2> load('/demo/lab2-giai.js'); timSanPham('accessory', 500000, 2000000)
[ { _id: 'SP027', name: 'Balo laptop',      price: Decimal128('890000'),  stock: 2   },
  { _id: 'SP021', name: 'Chuột không dây',  price: Decimal128('1520000'), stock: 112 },
  { _id: 'SP026', name: 'Đế tản nhiệt',     price: Decimal128('1010000'), stock: 18  },
  { _id: 'SP024', name: 'Webcam 1080p',     price: Decimal128('1360000'), stock: 22  } ]`, { sm: true, hl: [4] })}
    ${two(
      box('Decimal128 bounds (inclusive)', 'Wrap bounds in <code class="i">Decimal128(String(…))</code>. Comparing a raw form string like <code class="i">\'500000\'</code> against Decimal128 matches <b>0 docs</b>.', 'do2'),
      box('Vietnamese collation', '<code class="i">{ locale: \'vi\' }</code> places <b>Đế tản nhiệt</b> right after <b>Chuột không dây</b> — not after <b>Webcam 1080p</b>.', 'xanh'),
    )}`,
  },

  /* 10 — Task 3 concept (custom SVG) */
  {
    t: 'Task 3 — Atomic reserve & compensation flow',
    body: `${datHangSvg()}
    <p style="font-size:20px;margin:0">${kw('Compensation', 'Undoing earlier steps by hand when a later step fails (give back reserved stock) — the non-transactional way.')}</p>
    ${box('Snapshot name & price at purchase time', 'Product titles and prices can change tomorrow. Copying <code class="i">sp.name</code> and <code class="i">sp.price</code> into <code class="i">daGiu</code> freezes what the customer actually paid.', 'lam')}`,
  },

  /* 11 — Task 3 code part 1 */
  {
    t: 'Task 3 — datHang (1/2): reserve & compensation',
    body: `${mongosh(`function datHang(khach, mon) {
  const daGiu = [];
  for (const m of mon) {
    const sp = db.products.findOneAndUpdate({ _id: m.productId, stock: { $gte: m.qty } },
      { $inc: { stock: -m.qty } }, { projection: { name: 1, price: 1 }, returnDocument: 'after' });
    if (!sp) {
      for (const g of daGiu) db.products.updateOne({ _id: g.productId }, { $inc: { stock: g.qty } });
      return { ok: false, lyDo: \`hết hàng: \${m.productId}\`, daHoan: daGiu.map((g) => g.productId) };
    }
    daGiu.push({ productId: sp._id, name: sp.name, price: sp.price, qty: NumberInt(m.qty) });
  }`, { sm: true, hl: [4, 7, 10] })}
    ${two(
      box('Single-document atomic guard', 'The condition <code class="i">stock: { $gte: m.qty }</code> and <code class="i">$inc: { stock: -m.qty }</code> execute atomically on one product — stock never goes negative.', 'xanh'),
      box('Manual rollback on shortage', 'When <code class="i">!sp</code>, loop <code class="i">daGiu</code> to restore every already-reserved line and return <code class="i">{ ok: false, daHoan }</code> without creating an order.', 'do2'),
    )}
    <p style="font-size:19px;margin:0;color:#555">Notice <code class="i">NumberInt(m.qty)</code> stores a 32-bit integer in BSON, keeping the embedded item schema consistent.</p>`,
  },

  /* 12 — Task 3 code part 2 + valid order output */
  {
    t: 'Task 3 — datHang (2/2): atomic counter & order insert',
    body: `${mongosh(`  const so = db.counters.findOneAndUpdate({ _id: 'orders' }, { $inc: { seq: 1 } },
    { upsert: true, returnDocument: 'after' }).seq;
  const tong = daGiu.reduce((s, g) => s + Number(g.price.toString()) * g.qty, 0);
  const kh = db.customers.findOne({ _id: khach }, { city: 1 });
  db.orders.insertOne({ _id: so, customerId: khach, status: 'PENDING', items: daGiu,
    total: Decimal128(String(tong)), shipTo: { city: kh ? kh.city : null }, createdAt: new Date() });
  return { ok: true, donSo: so, tong };
}`, { sm: true, hl: [1, 2, 5, 6] })}
    ${term(`lab2> datHang('KH0066', [{ productId: 'SP021', qty: 1 }, { productId: 'SP027', qty: 2 }])
{ ok: true, donSo: 2001, tong: 3300000 }
lab2> db.orders.findOne({ _id: 2001 }, { items: { productId: 1, qty: 1 }, status: 1, total: 1 })
{ _id: 2001, status: 'PENDING', total: Decimal128('3300000'),
  items: [ { productId: 'SP021', qty: 1 }, { productId: 'SP027', qty: 2 } ] }
lab2> db.products.find({ _id: { $in: ['SP021', 'SP027'] } }, { stock: 1 }).toArray()
[ { _id: 'SP021', stock: 111 }, { _id: 'SP027', stock: 0 } ]`, { sm: true, hl: [2, 4, 7] })}
    ${box('', '<b>Atomic counter:</b> <code class="i">$inc: { seq: 1 }</code> with <code class="i">returnDocument: \'after\'</code> hands out unique ID <b>2001</b> even under concurrency.', 'lam')}`,
  },

  /* 13 — Task 3 real compensation run (custom SVG + term) */
  {
    t: 'Task 3 — Real run: compensation restores stock',
    body: `${compRunSvg()}
    ${term(`lab2> db.products.find({ _id: { $in: ['SP021', 'SP027'] } }, { stock: 1 }).toArray()
[ { _id: 'SP021', stock: 112 }, { _id: 'SP027', stock: 2 } ]
lab2> datHang('KH0066', [{ productId: 'SP021', qty: 1 }, { productId: 'SP027', qty: 3 }])
{ ok: false, lyDo: 'hết hàng: SP027', daHoan: [ 'SP021' ] }
lab2> db.products.find({ _id: { $in: ['SP021', 'SP027'] } }, { stock: 1 }).toArray()
[ { _id: 'SP021', stock: 112 }, { _id: 'SP027', stock: 2 } ]`, { sm: true, hl: [4, 6] })}
    ${box('No leaked inventory', 'Asking for 3 backpacks when only 2 exist fails on line 2, immediately refunds the mouse (<code class="i">daHoan: [ \'SP021\' ]</code>), and leaves stock unchanged at <b>112</b> and <b>2</b>.', 'xanh')}`,
  },

  /* 14 — Task 4 concept (custom SVG) */
  {
    t: 'Task 4 — State-guarded cancel & bulkWrite',
    body: `${huyDonSvg()}
    <p style="font-size:20px;margin:0">${kw('State-guarded update', 'An update whose filter includes the allowed current state (<code class="i">status: \'PENDING\'</code>), making transitions atomic.')}</p>
    ${box('Why one bulkWrite instead of a loop?', 'Sending all stock increments in <b>one round trip</b> with <code class="i">{ ordered: false }</code> is faster and still restocks remaining items if one product was removed.', 'lam')}`,
  },

  /* 15 — Task 4 code + real output */
  {
    t: 'Task 4 — huyDon code & real double-cancel test',
    body: `${mongosh(`function huyDon(so) {
  const don = db.orders.findOneAndUpdate({ _id: so, status: 'PENDING' },
    { $set: { status: 'CANCELLED', cancelledAt: new Date() } });
  if (!don) return { ok: false, lyDo: 'không có đơn PENDING số ' + so };
  const r = db.products.bulkWrite(don.items.map((m) => ({
    updateOne: { filter: { _id: m.productId }, update: { $inc: { stock: m.qty } } }
  })), { ordered: false });
  return { ok: true, traKho: r.modifiedCount };
}`, { sm: true, hl: [2, 5, 7] })}
    ${term(`lab2> load('/demo/lab2-giai.js'); [huyDon(2001), huyDon(2001), huyDon(2)]
[ { ok: true, traKho: 2 },
  { ok: false, lyDo: 'không có đơn PENDING số 2001' },
  { ok: false, lyDo: 'không có đơn PENDING số 2' } ]
lab2> db.products.find({ _id: { $in: ['SP021', 'SP027'] } }, { stock: 1 }).toArray()
[ { _id: 'SP021', stock: 112 }, { _id: 'SP027', stock: 2 } ]`, { sm: true, hl: [2, 3, 6] })}
    ${box('Zero extra reads', 'Default <code class="i">findOneAndUpdate</code> returns the pre-update order (<code class="i">don</code>), giving <code class="i">don.items</code> directly to <code class="i">bulkWrite</code>.', 'xanh')}`,
  },

  /* 16 — Task 5 concurrency proof (custom SVG + real output) */
  {
    t: 'Task 5 — Concurrency proof: 4 processes, 3 units',
    body: `${raceSvg()}
    ${term(`$ for p in 1 2 3 4; do docker exec mgo-lab mongosh --quiet lab2 --file /demo/lab2-tranh.js & done; wait
được đơn 2002
từ chối: hết hàng: SP027
được đơn 2004
được đơn 2003
từ chối: hết hàng: SP027   (… 3 more refusals)
lab2> db.orders.countDocuments({ _id: { $gt: 2001 }, 'items.productId': 'SP027' }) // + stock
đơn mới (số > 2001) có SP027: 3 | tồn SP027: 0`, { sm: true, hl: [2, 4, 5, 8] })}
    ${box('', '<b>Order varies, totals never do:</b> 8 simultaneous attempts for 3 backpacks always yield <b>exact count 3, unique order IDs, stock 0</b>.', 'xanh')}`,
  },

  /* 17 — Common traps 1/2 (vsd) */
  {
    t: 'Common traps (1/2): racing writes & double cancel',
    body: `${vsd(
      cot(
        `<div style="font-size:17px;font-weight:700;color:#b0281a">1. Read-then-check stock (−3 pts — oversells!)</div>`,
        mongosh(`const sp = db.products.findOne({ _id: id });
if (sp.stock >= qty)
  db.products.updateOne({ _id: id },
    { $inc: { stock: -qty } });`, { sm: true, hl: [2] }),
        `<div style="font-size:17px;font-weight:700;color:#b0281a">2. Separate findOne + updateOne on cancel</div>`,
        mongosh(`const d = db.orders.findOne({ _id: so });
if (d.status === 'PENDING') {
  db.orders.updateOne({ _id: so }, …);
  restock(d.items); // 2 cancels restock TWICE!
}`, { sm: true, hl: [2, 4] }),
      ),
      cot(
        `<div style="font-size:17px;font-weight:700;color:#1f6b40">1. Conditional atomic update per line</div>`,
        mongosh(`const sp = db.products.findOneAndUpdate(
  { _id: id, stock: { $gte: qty } },
  { $inc: { stock: -qty } },
  { returnDocument: 'after' }
);`, { sm: true, hl: [2] }),
        `<div style="font-size:17px;font-weight:700;color:#1f6b40">2. State-guarded findOneAndUpdate + bulkWrite</div>`,
        mongosh(`const don = db.orders.findOneAndUpdate(
  { _id: so, status: 'PENDING' },
  { $set: { status: 'CANCELLED', … } }
);
if (don) db.products.bulkWrite(…);`, { sm: true, hl: [2] }),
      ),
      '✗ Wrong — race window between check & write',
      '✓ Right — invariant lives inside MongoDB filter',
    )}
    ${box('', '<b>Golden rule:</b> never check a mutable invariant in JavaScript and write in a second query — move the check into MongoDB\'s filter.', 'lam')}`,
  },

  /* 18 — Common traps 2/2 (bang table) */
  {
    t: 'Common traps (2/2): pagination & BSON types',
    body: `${bang(
      ['Trap', 'Wrong pattern', 'What breaks', 'Right fix'],
      [
        ['Offset skip', c('skip((page - 1) * size)'), 'Scans &amp; discards deep pages; skips or duplicates rows when new orders arrive', `Keyset on ${c('(createdAt, _id)')}`],
        ['No tie-breaker', c('.sort({ createdAt: -1 })'), 'Two orders sharing the same timestamp get dropped or repeated across pages', c('.sort({ createdAt: -1, _id: -1 })')],
        ['String price', c("price: { $gte: '500000' }"), 'Form string ≠ BSON Decimal128 — MongoDB quietly matches <b>0 documents</b>', c('Decimal128(String(giaTu))')],
        ['Missing locale', c('.sort({ name: 1 })'), 'Raw UTF-8 places <b>Đế tản nhiệt</b> after <b>Webcam 1080p</b>', c(".collation({ locale: 'vi' })")],
      ],
      { crit: true, co: 18 },
    )}
    ${box('HTTP form inputs always arrive as strings', 'Always convert user inputs into their real BSON types (<code class="i">NumberInt</code>, <code class="i">Decimal128(String(…))</code>, <code class="i">Date</code>) at the API boundary.', 'lam')}`,
  },

  /* 19 — Task 6 README: indexes + crash gap (bang + custom SVG) */
  {
    t: 'Task 6 (README): indexes to guess & the crash gap',
    body: `${two(
      cot(
        `<div class="tcap" style="font-size:19px">1. Indexes to guess now (verify in Chapter 4)</div>`,
        bang(
          ['Function', 'Candidate index'],
          [
            [c('donCuaKhach'), c('{ customerId: 1, status: 1, createdAt: -1, _id: -1 }')],
            [c('timSanPham'), `${c('{ category: 1, price: 1, name: 1 }')}<br><span class="nho">with ${c("{ locale: 'vi' }")}</span>`],
            [c('datHang'), `Built-in ${c('_id')} on products, counters, customers`],
            [c('huyDon'), `Built-in ${c('_id')} on orders &amp; products`],
          ],
          { crit: true, co: 16 },
        ),
        box('README checklist (10–15 lines)', 'List your candidate indexes — verify each guess (including ESR order) with <code class="i">explain()</code> in <b>Chapter 4</b> — and name the crash gap.', 'xanh'),
      ),
      cot(
        `<div class="tcap" style="font-size:19px">2. Failure datHang does NOT protect against</div>`,
        crashSvg(),
        box('How production closes this gap', '<b>Chapter 6</b> rewrites <code class="i">datHang</code> inside a <b>transaction</b>. Before that, a periodic job scans for "reserved stock with no order".', 'lam'),
      ),
    )}`,
  },

  /* 20 — Connect to course project (icards with iconSvg) */
  {
    t: 'Connect to your project: Milestone 2 (mgo-moc-2)',
    body: `<p style="font-size:22px;margin:0">Milestone 2 asks for the <b>exact same four patterns</b> applied to your own course project topic:</p>
    ${icards([
      [IC_LIST, '≥ 8 named operations', 'Put all core queries for your own domain in one clean queries file, ready for a controller to call.'],
      [IC_SHIELD, '≥ 1 conditional atomic update', 'Protect a scarce resource from races: inventory stock, seats, appointment slots, or coupon uses.'],
      [IC_LAYERS, '≥ 1 array update', `Modify embedded arrays safely with ${c('$push')}, ${c('$pull')}, or ${c('arrayFilters')}.`],
      [IC_BOLT, 'Keyset pagination + race proof', `Provide a cursor-paginated list query (no ${c('skip')}) and reuse your parallel concurrency script.`],
    ], 2, { fs: 19 })}
    ${box('Be ready for the defence committee', 'Keep your 4-process concurrency script working on your own topic — reviewers will ask: <b>"What happens if two users click at the same time?"</b>', 'xanh')}`,
  },

  /* 21 — Check yourself */
  {
    t: 'Check yourself',
    giua: true,
    body: `<ol>
      <li>Why does ${c('donCuaKhach')} fetch ${c('co + 1')} documents and sort by ${c('(createdAt, _id)')} instead of ${c('createdAt')} alone?</li>
      <li>Why must ${c('huyDon')} check ${c("status: 'PENDING'")} inside ${c('findOneAndUpdate')} rather than after ${c('findOne')}?</li>
      <li>Our 4-process test proved zero overselling — what crash scenario can still leave stock wrong, and which chapter fixes it?</li>
    </ol>
    ${box('Answers', '1) Fetching <code class="i">co + 1</code> detects whether a next page exists (no empty last page); <code class="i">_id</code> breaks timestamp ties. 2) Checking in JS lets two concurrent cancels pass and restock twice; putting it in the filter makes the transition atomic. 3) A crash after reserving stock and before inserting the order skips compensation — <b>Chapter 6 transactions</b> (or a reconciliation job) fix it.', 'xanh')}`,
  },

  /* 22 — Summary & key terms (icards + recap + next) */
  {
    t: 'Summary & key terms',
    body: `${icards([
      [IC_UNDO, 'Compensation', 'Undoing earlier steps manually when a later step fails (giving back reserved stock) — the non-transactional way.'],
      [IC_KEY, 'Cursor (pagination)', `The sort key of the last item returned, sent back by the client to fetch the next page without ${c('skip')}.`],
      [IC_SHIELD, 'State-guarded update', `An update whose filter includes the allowed current state (${c("status: 'PENDING'")}), making transitions atomic.`],
    ], 3, { fs: 17 })}
    <ul style="font-size:21px">
      <li><b>Four order API queries</b>: ${c('donCuaKhach')} (keyset + ${c('$size')}), ${c('timSanPham')} (${c('Decimal128')} + ${c('vi')} collation), ${c('datHang')} (conditional reserve + counter + snapshot), ${c('huyDon')} (state guard + ${c('bulkWrite')})</li>
      <li><b>Prove concurrency</b>: 4 parallel ${c('mongosh')} processes × 2 tries on stock 3 → always 3 orders, stock 0</li>
      <li><b>Know the boundary</b>: single-document atomicity stops overselling, not mid-flight crashes (transactions arrive in Chapter 6)</li>
    </ul>
    ${box('Next steps', 'Apply these exact patterns in <b>Milestone 2 (mgo-moc-2)</b> — and keep your README index guesses ready to verify in <b>Chapter 4</b>.', 'lam')}`,
  },
]);
