/**
 * mgo-02-1 — MongoDB · Chapter 2 · Lesson 2.1 "Inserting: insertOne, insertMany, ordered and duplicate keys"
 * Nguồn: ngu-canh/bai-web.html (MongoDB 8.0 replica set lab + Node.js driver _demo/node/nhan-doi.mjs).
 */
import { lamDeck, term, runMongo, bang, two, cot, box, steps, icards, iconSvg, flow, kw, vsd, c } from './_mgo-chung.mjs';

const zm = (h, z = 1.0) => `<div style="zoom:${z}">${h}</div>`;

export const deck = {
  key: 'mgo-02-1',
  code: 'MGO 2.1',
  title: 'Inserting: insertOne, insertMany, ordered & duplicate keys',
  sub: 'write results · E11000 · unique indexes · w:0 · Node.js _id trap · batching',
};

/* SVG 1 — Ẩn dụ bưu điện: 100 lá thư, biên nhận (writeConcern), lá #37 sai địa chỉ (ordered), 1 xấp (batch). */
const postOffice = () => `<svg viewBox="0 0 1110 278" width="1110" height="278" font-family="Arial">
  <defs><marker id="mp" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#b85a2b"/></marker></defs>
  <rect x="10" y="54" width="248" height="170" rx="14" fill="#eef4fa" stroke="#336791" stroke-width="3"/>
  <rect x="86" y="76" width="84" height="52" rx="6" fill="#fff" stroke="#336791" stroke-width="2.5"/>
  <rect x="94" y="84" width="84" height="52" rx="6" fill="#fff" stroke="#336791" stroke-width="2.5"/>
  <path d="M94,84 L136,114 L178,84" fill="none" stroke="#336791" stroke-width="2.5"/>
  <text x="134" y="166" text-anchor="middle" font-size="22" font-weight="800" fill="#245077">100 letters</text>
  <text x="134" y="194" text-anchor="middle" font-size="17" fill="#555">1 stack (batch)</text>
  <text x="134" y="214" text-anchor="middle" font-size="16" fill="#666">vs queueing 100 times</text>

  <line x1="258" y1="139" x2="328" y2="139" stroke="#b85a2b" stroke-width="3.5" marker-end="url(#mp)"/>
  <text x="293" y="125" text-anchor="middle" font-size="16" font-weight="700" fill="#b85a2b">1 stack</text>

  <rect x="334" y="54" width="236" height="170" rx="14" fill="#fff7ef" stroke="#e08a1e" stroke-width="3"/>
  <circle cx="452" cy="102" r="24" fill="#e08a1e" opacity=".18" stroke="#e08a1e" stroke-width="2.5"/>
  <path d="M440,102 L448,110 L465,93" fill="none" stroke="#b85a2b" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round"/>
  <text x="452" y="158" text-anchor="middle" font-size="22" font-weight="800" fill="#b85a2b">Post office</text>
  <text x="452" y="186" text-anchor="middle" font-size="17" fill="#555">clerk handles</text>
  <text x="452" y="208" text-anchor="middle" font-size="17" fill="#555">your batch</text>

  <path d="M570,112 L642,68" stroke="#b85a2b" stroke-width="3" marker-end="url(#mp)"/>
  <path d="M570,166 L642,208" stroke="#b85a2b" stroke-width="3" marker-end="url(#mp)"/>

  <rect x="648" y="10" width="452" height="118" rx="12" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="3"/>
  <text x="670" y="42" font-size="19" font-weight="800" fill="#1f6b40">Q1: Stamped receipt?  →  writeConcern</text>
  <text x="670" y="76" font-size="17" fill="#262626">✓ Stamp = server confirmed (w: 'majority')</text>
  <text x="670" y="104" font-size="17" fill="#a52a1d">✗ No receipt = just hoping (w: 0)</text>

  <rect x="648" y="148" width="452" height="120" rx="12" fill="#fdf0ee" stroke="#c0392b" stroke-width="3"/>
  <text x="670" y="180" font-size="19" font-weight="800" fill="#a52a1d">Q2: Letter #37 bad address?  →  ordered</text>
  <text x="670" y="214" font-size="17" fill="#262626">• Stop at #37 (ordered: true — default)</text>
  <text x="670" y="242" font-size="17" fill="#1f6b40">• Send other 99, return #37 (ordered: false)</text>
</svg>`;

/* SVG 2 — So sánh ordered: true vs ordered: false trên mảng 5 mã giảm giá. */
const orderedWalk = () => {
  const boxDoc = (x, y, idx, id, st, bg, bd, tc) =>
    `<rect x="${x}" y="${y}" width="154" height="68" rx="10" fill="${bg}" stroke="${bd}" stroke-width="2.5"${st === 'skipped' ? ' stroke-dasharray="6 4"' : ''}/>` +
    `<text x="${x + 77}" y="${y + 28}" text-anchor="middle" font-size="16" font-weight="800" fill="${tc}" font-family="Menlo,monospace">[${idx}] ${id}</text>` +
    `<text x="${x + 77}" y="${y + 54}" text-anchor="middle" font-size="16" font-weight="700" fill="${tc}">${st}</text>`;
  const arr = (x1, y) => `<line x1="${x1}" y1="${y}" x2="${x1 + 15}" y2="${y}" stroke="#777" stroke-width="2.5" marker-end="url(#mo2)"/>`;
  return `<svg viewBox="0 0 1110 248" width="1110" height="248" font-family="Arial">
    <defs><marker id="mo2" viewBox="0 0 10 10" refX="8" refY="5" markerUnits="userSpaceOnUse" markerWidth="9" markerHeight="9" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#777"/></marker></defs>
    <text x="10" y="24" font-size="19" font-weight="800" fill="#b85a2b">ordered: true (default) — inserts sequentially, STOPS at first E11000</text>
    ${boxDoc(10, 36, 0, 'GIAM10', '✓ inserted', '#f1f9f4', '#2f7d4f', '#1f6b40')}
    ${arr(166, 70)}
    ${boxDoc(184, 36, 1, 'GIAM20', '✓ inserted', '#f1f9f4', '#2f7d4f', '#1f6b40')}
    ${arr(340, 70)}
    ${boxDoc(358, 36, 2, 'GIAM10', '✗ E11000', '#fdf0ee', '#c0392b', '#a52a1d')}
    <line x1="523" y1="30" x2="523" y2="112" stroke="#c0392b" stroke-width="4"/>
    ${boxDoc(534, 36, 3, 'FREESHIP', 'skipped', '#f5f5f5', '#aaa', '#777')}
    ${boxDoc(708, 36, 4, 'GIAM20', 'skipped', '#f5f5f5', '#aaa', '#777')}
    <rect x="886" y="36" width="214" height="68" rx="10" fill="#fff7ef" stroke="#e08a1e" stroke-width="2.5"/>
    <text x="993" y="64" text-anchor="middle" font-size="17" font-weight="800" fill="#b85a2b">insertedCount = 2</text>
    <text x="993" y="90" text-anchor="middle" font-size="16" fill="#555">writeErrors: [2]</text>

    <text x="10" y="150" font-size="19" font-weight="800" fill="#1f6b40">ordered: false — tries every document (may run in parallel), reports ALL errors</text>
    ${boxDoc(10, 162, 0, 'GIAM10', '✓ inserted', '#f1f9f4', '#2f7d4f', '#1f6b40')}
    ${boxDoc(184, 162, 1, 'GIAM20', '✓ inserted', '#f1f9f4', '#2f7d4f', '#1f6b40')}
    ${boxDoc(358, 162, 2, 'GIAM10', '✗ E11000', '#fdf0ee', '#c0392b', '#a52a1d')}
    ${boxDoc(534, 162, 3, 'FREESHIP', '✓ inserted', '#f1f9f4', '#2f7d4f', '#1f6b40')}
    ${boxDoc(708, 162, 4, 'GIAM20', '✗ E11000', '#fdf0ee', '#c0392b', '#a52a1d')}
    <rect x="886" y="162" width="214" height="68" rx="10" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
    <text x="993" y="190" text-anchor="middle" font-size="17" font-weight="800" fill="#1f6b40">insertedCount = 3</text>
    <text x="993" y="216" text-anchor="middle" font-size="16" fill="#555">writeErrors: [2, 4]</text>
  </svg>`;
};

/* SVG 3 — Ba mức write concern: w:0, w:1, w:'majority'. */
const writeConcernSvg = () => `<svg viewBox="0 0 1110 210" width="1110" height="210" font-family="Arial">
  <defs>
    <marker id="mr" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#c0392b"/></marker>
    <marker id="mo" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#e08a1e"/></marker>
    <marker id="mg" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#2f7d4f"/></marker>
  </defs>

  <rect x="6" y="6" width="348" height="198" rx="12" fill="#fdf0ee" stroke="#c0392b" stroke-width="2.5"/>
  <text x="180" y="38" text-anchor="middle" font-size="20" font-weight="800" fill="#a52a1d">w: 0 — Fire &amp; forget</text>
  <rect x="26" y="62" width="90" height="58" rx="8" fill="#fff" stroke="#c0392b" stroke-width="2"/>
  <text x="71" y="97" text-anchor="middle" font-size="17" font-weight="700" fill="#333">Client</text>
  <rect x="218" y="62" width="116" height="58" rx="8" fill="#fff" stroke="#aaa" stroke-width="2" stroke-dasharray="5 4"/>
  <text x="276" y="97" text-anchor="middle" font-size="17" fill="#666">Primary</text>
  <line x1="118" y1="80" x2="210" y2="80" stroke="#c0392b" stroke-width="3" marker-end="url(#mr)"/>
  <text x="165" y="114" text-anchor="middle" font-size="16" font-weight="700" fill="#a52a1d">no reply!</text>
  <text x="180" y="156" text-anchor="middle" font-size="16" font-family="Menlo,monospace" fill="#a52a1d">acknowledged: false</text>
  <text x="180" y="184" text-anchor="middle" font-size="16" fill="#555">Errors &amp; E11000 are hidden</text>

  <rect x="381" y="6" width="348" height="198" rx="12" fill="#fff7ef" stroke="#e08a1e" stroke-width="2.5"/>
  <text x="555" y="38" text-anchor="middle" font-size="20" font-weight="800" fill="#b85a2b">w: 1 — Primary RAM</text>
  <rect x="401" y="62" width="90" height="58" rx="8" fill="#fff" stroke="#e08a1e" stroke-width="2"/>
  <text x="446" y="97" text-anchor="middle" font-size="17" font-weight="700" fill="#333">Client</text>
  <rect x="577" y="62" width="132" height="58" rx="8" fill="#fff" stroke="#e08a1e" stroke-width="2"/>
  <text x="643" y="88" text-anchor="middle" font-size="16" font-weight="700" fill="#b85a2b">Primary</text>
  <text x="643" y="110" text-anchor="middle" font-size="16" fill="#555">(memory)</text>
  <line x1="493" y1="78" x2="571" y2="78" stroke="#e08a1e" stroke-width="3" marker-end="url(#mo)"/>
  <line x1="571" y1="104" x2="493" y2="104" stroke="#e08a1e" stroke-width="3" marker-end="url(#mo)"/>
  <text x="555" y="156" text-anchor="middle" font-size="16" font-family="Menlo,monospace" fill="#b85a2b">acknowledged: true</text>
  <text x="555" y="184" text-anchor="middle" font-size="16" fill="#555">Fast, skips journal wait</text>

  <rect x="756" y="6" width="348" height="198" rx="12" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="930" y="38" text-anchor="middle" font-size="20" font-weight="800" fill="#1f6b40">w: 'majority' (default)</text>
  <rect x="774" y="62" width="84" height="58" rx="8" fill="#fff" stroke="#2f7d4f" stroke-width="2"/>
  <text x="816" y="97" text-anchor="middle" font-size="16" font-weight="700" fill="#333">Client</text>
  <rect x="928" y="62" width="158" height="58" rx="8" fill="#fff" stroke="#2f7d4f" stroke-width="2"/>
  <text x="1007" y="88" text-anchor="middle" font-size="16" font-weight="700" fill="#1f6b40">Majority nodes</text>
  <text x="1007" y="110" text-anchor="middle" font-size="16" fill="#555">+ disk journal</text>
  <line x1="860" y1="78" x2="922" y2="78" stroke="#2f7d4f" stroke-width="3" marker-end="url(#mg)"/>
  <line x1="922" y1="104" x2="860" y2="104" stroke="#2f7d4f" stroke-width="3" marker-end="url(#mg)"/>
  <text x="930" y="156" text-anchor="middle" font-size="16" font-family="Menlo,monospace" fill="#1f6b40">acknowledged: true</text>
  <text x="930" y="184" text-anchor="middle" font-size="16" fill="#555">Strong receipt (MongoDB 5.0+)</text>
</svg>`;

/* SVG 4 — Driver Node.js ghi _id trực tiếp vào object của bạn. */
const nodeMutation = () => `<svg viewBox="0 0 1110 148" width="1110" height="148" font-family="Arial">
  <defs>
    <marker id="mn" viewBox="0 0 10 10" refX="9" refY="5" markerUnits="userSpaceOnUse" markerWidth="12" markerHeight="12" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#b85a2b"/></marker>
    <marker id="mnr" viewBox="0 0 10 10" refX="9" refY="5" markerUnits="userSpaceOnUse" markerWidth="12" markerHeight="12" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#c0392b"/></marker>
  </defs>
  <rect x="6" y="10" width="298" height="128" rx="12" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <text x="155" y="38" text-anchor="middle" font-size="17" font-weight="800" fill="#245077">Before loop (your object)</text>
  <text x="24" y="74" font-size="16" font-family="Menlo,monospace" fill="#333">mau = { level: 'INFO',</text>
  <text x="101" y="100" font-size="16" font-family="Menlo,monospace" fill="#333">msg: 'đăng nhập' }</text>
  <text x="155" y="126" text-anchor="middle" font-size="16" fill="#666">no _id yet</text>

  <line x1="306" y1="74" x2="368" y2="74" stroke="#b85a2b" stroke-width="3" marker-end="url(#mn)"/>
  <text x="337" y="62" text-anchor="middle" font-size="16" font-weight="700" fill="#b85a2b">call 1</text>

  <rect x="374" y="10" width="332" height="128" rx="12" fill="#fff7ef" stroke="#e08a1e" stroke-width="2.5"/>
  <text x="540" y="38" text-anchor="middle" font-size="17" font-weight="800" fill="#b85a2b">Driver mutates mau in place!</text>
  <text x="392" y="74" font-size="16" font-family="Menlo,monospace" fill="#b85a2b">mau._id = ObjectId('6b04…447')</text>
  <text x="540" y="104" text-anchor="middle" font-size="17" font-weight="700" fill="#1f6b40">✓ Call 1 succeeds</text>
  <text x="540" y="126" text-anchor="middle" font-size="16" fill="#555">your variable now carries _id</text>

  <line x1="708" y1="74" x2="770" y2="74" stroke="#c0392b" stroke-width="3" marker-end="url(#mnr)"/>
  <text x="739" y="62" text-anchor="middle" font-size="16" font-weight="700" fill="#c0392b">call 2</text>

  <rect x="776" y="10" width="328" height="128" rx="12" fill="#fdf0ee" stroke="#c0392b" stroke-width="2.5"/>
  <text x="940" y="38" text-anchor="middle" font-size="17" font-weight="800" fill="#a52a1d">Call 2 &amp; 3 send SAME _id</text>
  <text x="794" y="74" font-size="16" font-family="Menlo,monospace" fill="#a52a1d">dup key: ObjectId('6b04…447')</text>
  <text x="940" y="104" text-anchor="middle" font-size="17" font-weight="800" fill="#c0392b">✗ E11000 duplicate key</text>
  <text x="940" y="126" text-anchor="middle" font-size="16" fill="#555">only 1 log line survives</text>
</svg>`;

/* SVG 5 — Biểu đồ cột tỉ lệ thật: 4665 ms vs 744 ms vs 17 ms. */
const benchBars = () => `<svg viewBox="0 0 1110 138" width="1110" height="138" font-family="Arial">
  <text x="0" y="32" font-size="17" font-weight="700" fill="#a52a1d">insertOne × 2000 (w:majority)</text>
  <rect x="308" y="12" width="580" height="28" rx="6" fill="#c0392b"/>
  <text x="900" y="33" font-size="19" font-weight="800" fill="#a52a1d">4,665 ms</text>

  <text x="0" y="76" font-size="17" font-weight="700" fill="#b85a2b">insertOne × 2000 (w:1)</text>
  <rect x="308" y="56" width="93" height="28" rx="6" fill="#e08a1e"/>
  <text x="413" y="77" font-size="17" font-weight="700" fill="#b85a2b">744 ms</text>
  <text x="488" y="77" font-size="16" fill="#555">(~6× faster, weaker durability)</text>

  <text x="0" y="120" font-size="17" font-weight="700" fill="#1f6b40">insertMany(2000) (w:majority)</text>
  <rect x="308" y="100" width="8" height="28" rx="3" fill="#2f7d4f"/>
  <text x="328" y="121" font-size="19" font-weight="800" fill="#1f6b40">17 ms</text>
  <text x="398" y="121" font-size="17" font-weight="700" fill="#1f6b40">(274× faster — full majority durability!)</text>
</svg>`;

/* SVG 6 — 2000 vòng đi–về + chờ journal vs 1 lần gom lô. */
const roundTrips = () => `<svg viewBox="0 0 1110 202" width="1110" height="202" font-family="Arial">
  <defs>
    <marker id="mrt" viewBox="0 0 10 10" refX="9" refY="5" markerUnits="userSpaceOnUse" markerWidth="11" markerHeight="11" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#c0392b"/></marker>
    <marker id="mgt" viewBox="0 0 10 10" refX="9" refY="5" markerUnits="userSpaceOnUse" markerWidth="13" markerHeight="13" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#2f7d4f"/></marker>
  </defs>

  <rect x="6" y="6" width="536" height="190" rx="12" fill="#fdf0ee" stroke="#c0392b" stroke-width="2.5"/>
  <text x="274" y="36" text-anchor="middle" font-size="19" font-weight="800" fill="#a52a1d">2,000 × insertOne  (naive loop)</text>
  <rect x="26" y="58" width="90" height="84" rx="8" fill="#fff" stroke="#c0392b" stroke-width="2"/>
  <text x="71" y="106" text-anchor="middle" font-size="18" font-weight="700" fill="#333">App</text>
  <line x1="120" y1="74" x2="274" y2="74" stroke="#c0392b" stroke-width="2" marker-end="url(#mrt)"/>
  <line x1="274" y1="92" x2="120" y2="92" stroke="#c0392b" stroke-width="2" marker-end="url(#mrt)"/>
  <line x1="120" y1="110" x2="274" y2="110" stroke="#c0392b" stroke-width="2" marker-end="url(#mrt)"/>
  <text x="198" y="136" text-anchor="middle" font-size="16" font-weight="700" fill="#a52a1d">× 2,000 trips</text>
  <rect x="280" y="58" width="110" height="84" rx="8" fill="#fff" stroke="#c0392b" stroke-width="2"/>
  <text x="335" y="106" text-anchor="middle" font-size="18" font-weight="700" fill="#333">Primary</text>
  <line x1="392" y1="100" x2="430" y2="100" stroke="#c0392b" stroke-width="2.5" marker-end="url(#mrt)"/>
  <rect x="434" y="58" width="90" height="84" rx="8" fill="#fff" stroke="#c0392b" stroke-width="2"/>
  <text x="479" y="96" text-anchor="middle" font-size="16" font-weight="700" fill="#a52a1d">Journal</text>
  <text x="479" y="120" text-anchor="middle" font-size="16" fill="#a52a1d">× 2,000</text>
  <text x="274" y="178" text-anchor="middle" font-size="16" fill="#555">Pays network + disk wait 2,000 times → 4,665 ms</text>

  <rect x="568" y="6" width="536" height="190" rx="12" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="836" y="36" text-anchor="middle" font-size="19" font-weight="800" fill="#1f6b40">1 × insertMany(2000)  (batched)</text>
  <rect x="588" y="58" width="90" height="84" rx="8" fill="#fff" stroke="#2f7d4f" stroke-width="2"/>
  <text x="633" y="106" text-anchor="middle" font-size="18" font-weight="700" fill="#333">App</text>
  <text x="760" y="75" text-anchor="middle" font-size="16" font-weight="800" fill="#1f6b40">1 batch (2,000)</text>
  <line x1="684" y1="94" x2="836" y2="94" stroke="#2f7d4f" stroke-width="3.5" marker-end="url(#mgt)"/>
  <line x1="836" y1="118" x2="684" y2="118" stroke="#2f7d4f" stroke-width="2.5" marker-end="url(#mgt)"/>
  <rect x="842" y="58" width="110" height="84" rx="8" fill="#fff" stroke="#2f7d4f" stroke-width="2"/>
  <text x="897" y="106" text-anchor="middle" font-size="18" font-weight="700" fill="#333">Primary</text>
  <line x1="956" y1="100" x2="992" y2="100" stroke="#2f7d4f" stroke-width="3" marker-end="url(#mgt)"/>
  <rect x="996" y="58" width="90" height="84" rx="8" fill="#fff" stroke="#2f7d4f" stroke-width="2"/>
  <text x="1041" y="96" text-anchor="middle" font-size="16" font-weight="700" fill="#1f6b40">Journal</text>
  <text x="1041" y="120" text-anchor="middle" font-size="16" fill="#1f6b40">1 wait</text>
  <text x="836" y="178" text-anchor="middle" font-size="16" fill="#555">Pays network + disk wait once → 17 ms</text>
</svg>`;

const icReceipt = iconSvg('<path d="M5 3h14v18l-3-2-2 2-2-2-2 2-2-2-3 2V3z"/><path d="M9 8h6M9 12h6M9 16h4"/>', '#336791');
const icLayers = iconSvg('<path d="M12 3l9 5-9 5-9-5 9-5z"/><path d="M3 13l9 5 9-5"/><path d="M3 18l9 5 9-5"/>', '#e08a1e');
const icShield = iconSvg('<path d="M12 3l7 3v6c0 5-3.5 8-7 9-3.5-1-7-4-7-9V6l7-3z"/><path d="M9 12l2 2 4-4"/>', '#2f7d4f');
const icBolt = iconSvg('<path d="M13 2L4 14h7l-1 8 9-12h-7l1-8z"/>', '#b85a2b');
const icSplit = iconSvg('<path d="M16 3h5v5M4 20L21 3M21 16v5h-5M15 15l6 6M4 4l5 5"/>', '#336791');
const icBox = iconSvg('<path d="M21 8l-9-5-9 5v8l9 5 9-5V8z"/><path d="M3 8l9 5 9-5M12 13v9"/>', '#e08a1e');
const icCheck = iconSvg('<circle cx="12" cy="12" r="9"/><path d="M8 12l3 3 5-6"/>', '#2f7d4f');

export const slides = lamDeck({ chuong: 'Chapter 2 — CRUD and advanced queries', bai: '2.1' }, [
  {
    cover: true,
    t: 'Inserting: insertOne,<br>insertMany, ordered<br>&amp; duplicate keys',
    sub: 'Read every write result, handle E11000 deliberately,<br>and measure why batching matters.',
  },

  {
    t: 'What you will get from this lesson',
    giua: true,
    body: `
<p style="font-size:22px;margin:0">Most real data bugs start at the insert: a double-clicked <b>Register</b> button creates two accounts, a half-finished import leaves unknown rows behind, or a loop inserts the same object twice.</p>
${icards([
  [icReceipt, 'Read write results', 'Inspect <code class="i">acknowledged</code>, <code class="i">insertedId(s)</code>, and why the client generates <code class="i">ObjectId</code>.'],
  [icLayers, 'Ordered vs unordered', 'Predict what <code class="i">E11000</code> leaves behind — no rollback — and build idempotent imports.'],
  [icShield, 'Unique indexes & w:0', 'Enforce unique emails, avoid the case trap, and see why <code class="i">w: 0</code> hides failures.'],
  [icBolt, 'Traps & batching', 'Dodge the Node.js <code class="i">_id</code> mutation bug and measure why <code class="i">insertMany</code> is 274× faster.'],
], 2, { fs: 19 })}
${box('Real server outputs', 'Every shell command and timing in this deck ran on <b>MongoDB 8.0</b> (replica set lab) and the official <b>Node.js driver</b>.', 'lam')}`,
  },

  {
    t: 'Everyday example first: posting 100 letters',
    body: `
${postOffice()}
<p style="font-size:22px;margin:0">Handing the clerk <b>one stack</b> of 100 letters beats queueing 100 times with one letter each — and forces two explicit choices before you walk away:</p>
${two(
  box('Write concern = the receipt', 'A stamped receipt confirms the post office accepted the letters; no receipt means you are only hoping.', 'xanh'),
  box('Ordered = stop or continue', 'If letter #37 has a bad address, stop right there (<code class="i">ordered: true</code>) or mail the other 99 and return #37 (<code class="i">ordered: false</code>).', '')
)}`,
  },

  {
    t: 'Step 1 — Reading the write result',
    body: `
${zm(runMongo(
`db.notes.insertOne({ text: 'Gọi lại khách KH0042', createdAt: new Date('2026-11-24T02:00:00Z') })`,
`{
  acknowledged: true,
  insertedId: ObjectId('6b04b38f437e75fc273eb431')
}`, { hlOut: [2, 3] }), 0.92)}
${zm(runMongo(
`db.notes.insertMany([{ _id: 'n1', text: 'a' }, { _id: 'n2', text: 'b' }, { _id: 'n3', text: 'c' }])`,
`{
  acknowledged: true,
  insertedIds: { '0': 'n1', '1': 'n2', '2': 'n3' }
}`, { hlOut: [3] }), 0.92)}
${two(
  box('Client generates ObjectId', '<code class="i">mongosh</code> / the driver creates <code class="i">ObjectId</code> on the client, so your app knows <code class="i">insertedId</code> immediately — no second query.', 'lam'),
  box('Mapped by array position', '<code class="i">insertedIds</code> maps <code class="i">\'0\', \'1\', \'2\'</code> to each <code class="i">_id</code>. When a batch fails, errors report array positions too.', '')
)}`,
  },

  {
    t: 'Step 2 — A duplicate in a batch (ordered: true)',
    body: `
<p style="font-size:21px;margin:0">A marketing script inserts four coupon codes — <code class="i">GIAM10</code> appears twice by mistake:</p>
${zm(runMongo(
`db.coupons.insertMany([{ _id: 'GIAM10' }, { _id: 'GIAM20' }, { _id: 'GIAM10' }, { _id: 'FREESHIP' }])`,
`MongoBulkWriteError: E11000 duplicate key error collection: ch2.coupons
  index: _id_ dup key: { _id: "GIAM10" }`, { hlOut: [1, 2] }), 0.92)}
${zm(runMongo(
`db.coupons.find().toArray()`,
`[ { _id: 'GIAM10' }, { _id: 'GIAM20' } ]`, { hlOut: [1] }), 0.92)}
<ul style="font-size:21px">
<li><b>E11000</b> = duplicate key on a unique index (here the built-in <code class="i">_id_</code> index) — the error you will see most often.</li>
<li>With <code class="i">ordered: true</code> (default), MongoDB <b>stops at the first error</b>: <code class="i">GIAM10</code> and <code class="i">GIAM20</code> are in; <code class="i">FREESHIP</code> is not.</li>
</ul>
${box('No rollback!', '<code class="i">insertMany</code> is <b>not</b> a transaction (Chapter 6). Documents written before the error stay in the collection.', 'do2')}`,
  },

  {
    t: 'Inspecting the error object: ordered true vs false',
    body: `
${zm(runMongo(
`const lo = [{ _id: 'GIAM10' }, { _id: 'GIAM20' },
  { _id: 'GIAM10' }, { _id: 'FREESHIP' }, { _id: 'GIAM20' }];
for (const ordered of [true, false]) {
  db.c2.drop();
  try { db.c2.insertMany(lo, { ordered }); } catch (e) {
    print('ordered:', ordered, '| insertedCount =', e.result.insertedCount,
      '| lỗi ở chỉ số', JSON.stringify(e.writeErrors.map((w) => w.index)));
  }
}`,
`ordered: true | insertedCount = 2 | lỗi ở chỉ số [2]
ordered: false | insertedCount = 3 | lỗi ở chỉ số [2,4]`, { hl: [6, 7], hlOut: [1, 2] }), 0.98)}
${two(
  box('ordered: true (default)', '<b>2 inserted</b>, failed at index <b>2</b>. Everything after index 2 is skipped — including valid <code class="i">FREESHIP</code>.', ''),
  box('ordered: false', '<b>3 inserted</b>, failed at indexes <b>2 and 4</b>. Server tries every document (may run in parallel) and reports all failures.', 'xanh')
)}`,
  },

  {
    t: 'How ordered: true vs ordered: false walks the batch',
    body: `
${orderedWalk()}
${bang(['Mode', 'What happens on E11000', 'When to choose it'], [
  ['<code class="i" style="white-space:nowrap">ordered: true</code>', 'Stops at the first error; earlier docs remain written', 'Later docs depend on earlier ones (parent → children), or fix & resume from N'],
  ['<code class="i" style="white-space:nowrap">ordered: false</code>', 'Tries every doc (any order / parallel); reports all errors', 'Imports & idempotent re-runs where duplicates are expected; usually faster'],
  ['<span style="white-space:nowrap"><b>Either mode</b></span>', '<b>No rollback</b> — already-written docs stay in the DB', 'Need all-or-nothing? Use a <b>transaction</b> (Lesson 6.2) or idempotent design'],
], { crit: true, co: 18 })}`,
  },

  {
    t: 'Idempotent imports: safe to run twice',
    body: `
<p style="margin:0;font-size:22px">${kw('Idempotent', 'running an operation twice produces the same final state as running it once')}</p>
${flow([
  { t: 'Deterministic _id', s: 'SKU, invoice #, row hash', mau: '#336791' },
  { t: 'insertMany', s: '{ ordered: false }', mau: '#e08a1e' },
  { t: 'Catch E11000', s: 'treat as "already there"', mau: '#b85a2b' },
  { t: 'Re-run safely', s: 'zero duplicate rows', mau: '#2f7d4f' },
], { h: 138, fs: 21 })}
${vsd(
  `<p style="font-size:19px;margin:0"><b>Random ObjectId on retry</b></p><p style="font-size:18px;margin:6px 0 0">Job fails mid-way → you re-run → fresh random <code class="i">ObjectId</code>s are generated → rows already loaded get inserted <b>a second time</b>.</p>`,
  `<p style="font-size:19px;margin:0"><b>Natural _id + ordered: false</b></p><p style="font-size:18px;margin:6px 0 0">Source SKU or invoice number is <code class="i">_id</code> → re-running hits <code class="i">E11000</code> on loaded rows (harmless) and inserts only the missing ones.</p>`
)}
${box('Professional pattern', 'Instead of wrapping huge imports in expensive transactions, design the batch to be <b>safely re-runnable</b>.', 'xanh')}`,
  },

  {
    t: 'Step 3 — Unique fields other than _id',
    body: `
<p style="font-size:21px;margin:0">Only <code class="i">_id</code> is unique by default. Tell MongoDB "email must be unique" with a <b>unique index</b> (Chapter 4):</p>
${zm(runMongo(
`db.users.createIndex({ email: 1 }, { unique: true })
db.users.insertOne({ email: 'an@example.com', name: 'An' })`,
`email_1
{
  acknowledged: true,
  insertedId: ObjectId('6b04b39149e970a0ae738284')
}`, { hlOut: [1] }), 0.92)}
${zm(runMongo(
`db.users.insertOne({ email: 'an@example.com', name: 'An (bấm hai lần)' })`,
`MongoServerError: E11000 duplicate key error collection: ch2.users
  index: email_1 dup key: { email: "an@example.com" }`, { hlOut: [1, 2] }), 0.92)}
${box('API rule: catch code 11000 → HTTP 409 Conflict', 'The database stops the double-click, not luck. Return <b>409 Conflict</b> ("email already registered") instead of 500 — use the index name and <code class="i">keyValue</code> from the driver to pick the exact message.', 'xanh')}`,
  },

  {
    t: 'The case-sensitivity trap on unique indexes',
    body: `
${zm(runMongo(
`db.users.insertOne({ email: 'An@Example.com', name: 'An viết hoa' })`,
`{
  acknowledged: true,
  insertedId: ObjectId('6b04b392303d17ac939d632c')
}`, { hlOut: [2, 3] }), 1.0)}
<p style="font-size:22px;margin:0"><code class="i">An@Example.com</code> <b>went right in!</b> A unique index compares raw <b>bytes</b>, so different letter case means a different key — now the same person owns two accounts.</p>
${vsd(
  `<p style="font-size:20px;margin:0"><b>Plain unique index alone</b></p><p style="font-size:19px;margin:6px 0 0"><code class="i">'an@example.com'</code> and <code class="i">'An@Example.com'</code> are treated as two distinct keys → duplicate accounts.</p>`,
  `<p style="font-size:20px;margin:0"><b>Normalize first (+ optional collation)</b></p><p style="font-size:19px;margin:6px 0 0">1) Always normalize in code: <code class="i">email.trim().toLowerCase()</code><br>2) Optionally build the index with a case-insensitive <b>collation</b> (Lesson 2.6). Do #1 even if you do #2.</p>`
)}`,
  },

  {
    t: 'Step 4 — The write that lies: w: 0',
    body: `
${zm(runMongo(
`db.users.insertOne({ _id: 99, email: 'an@example.com' },
                   { writeConcern: { w: 0 } })`,
`{ acknowledged: false, insertedId: 99 }`, { hl: [2], hlOut: [1] }), 0.96)}
${zm(runMongo(
`db.users.countDocuments()
db.getSiblingDB('admin').runCommand({ getDefaultRWConcern: 1 }).defaultWriteConcern`,
`2
{ w: 'majority', wtimeout: 0 }`, { hlOut: [1, 2] }), 0.96)}
${two(
  box('Why w: 0 hid an E11000', 'The email violated <code class="i">email_1</code>, yet no error appeared — <code class="i">countDocuments()</code> is still <b>2</b>. Never use <code class="i">w: 0</code> for user data; question it in any legacy codebase.', 'do2'),
  box("Default on replica sets: w: 'majority'", 'Since <b>MongoDB 5.0</b>, the server answers only after a majority of members hold the write <b>and</b> wrote it to the disk journal.', 'xanh')
)}`,
  },

  {
    t: 'Comparing write concern levels',
    body: `
${writeConcernSvg()}
${bang(['Write concern', 'Client waits for', 'Sees E11000?', 'When to use'], [
  ['<code class="i" style="white-space:nowrap">w: 0</code>', 'Nothing — returns <code class="i" style="white-space:nowrap">acknowledged: false</code>', '<span class="do">No (hidden!)</span>', 'Only throw-away metrics; never for user data'],
  ['<code class="i" style="white-space:nowrap">w: 1</code>', 'Primary memory only (skips journal wait)', '<span class="xanh">Yes</span>', 'Explicit trade-off when speed beats durability (Lesson 6.3)'],
  ['<code class="i" style="white-space:nowrap">w: \'majority\'</code>', 'Majority of members + disk journal', '<span class="xanh">Yes</span>', '<b>Default</b> on replica sets (MongoDB 5.0+) — keep it and batch!'],
], { crit: true, co: 18 })}`,
  },

  {
    t: 'Step 5 — Node.js trap: driver mutates YOUR object',
    body: `
${nodeMutation()}
${term(
`$ cd node && node nhan-doi.mjs
lần 1: chèn _id 6b04b393cac062af8bbba447
lần 2: 11000 E11000 duplicate key error … index: _id_ dup key: { _id: ObjectId('6b04b393cac062af8bbba447') }
lần 3: 11000 E11000 duplicate key error … index: _id_ dup key: { _id: ObjectId('6b04b393cac062af8bbba447') }
mau sau vòng lặp = { level: 'INFO', msg: 'đăng nhập', _id: new ObjectId('6b04b393cac062af8bbba447') }`,
  { sm: true, hl: [3, 4], title: 'terminal · Node.js driver · _demo/node/nhan-doi.mjs' }
)}
${vsd(
  `<p style="font-size:18px;margin:0"><code class="i">await col.insertOne(mau)</code> inside a loop — <code class="i">mongosh</code> copies docs, but the Node.js driver writes <code class="i">_id</code> onto <code class="i">mau</code> itself.</p>`,
  `<p style="font-size:18px;margin:0"><code class="i">await col.insertOne({ ...mau })</code> (fresh shallow copy) — or construct a brand-new object inside the loop.</p>`
)}`,
  },

  {
    t: 'Step 6 — Measure: one by one vs batch (2,000 docs)',
    body: `
${zm(runMongo(
`const N = 2000; // timed with Date.now() — prints below
for (let i = 0; i < N; i++) db.bench.insertOne({ i })
for (let i = 0; i < N; i++) db.bench.insertOne({ i }, { writeConcern: { w: 1 } })
db.bench.insertMany(Array.from({ length: N }, (_, i) => ({ i })))`,
`insertOne × 2000, w:majority (mặc định) : 4665 ms
insertOne × 2000, w:1                   : 744 ms
insertMany 2000 tài liệu một lệnh         : 17 ms`, { hl: [4], hlOut: [1, 3] }), 0.96)}
${benchBars()}
${box('Batch instead of weakening durability', 'Total inserted: <b>6,000</b> docs (<code class="i">db.bench.countDocuments()</code>). Notice we kept <code class="i">w: \'majority\'</code> — weakening durability to <code class="i">w: 1</code> is a business decision (Lesson 6.3); <b>batching is free</b>.', 'xanh')}`,
  },

  {
    t: 'Why batching is 274× faster — and how to size batches',
    body: `
${roundTrips()}
${icards([
  [icSplit, 'Auto-splitting', 'The driver splits huge arrays into wire messages of at most <b>100,000 ops / 48 MB</b> automatically.'],
  [icBox, 'App chunks: 1k–10k', 'For very large imports, feed batches of <b>1,000–10,000</b> docs to keep your app’s memory flat.'],
  [icCheck, 'Log progress', 'Log each completed chunk (<i>“batch 37 done”</i>) so failures are easy to inspect and resume.'],
], 3, { fs: 18 })}
${box('Takeaway', 'Every <code class="i">insertOne</code> pays a full network round trip plus a journal disk wait. One <code class="i">insertMany</code> pays that fixed cost once.', 'lam')}`,
  },

  {
    t: 'Trap: “insertMany failed, so nothing was inserted”',
    giua: true,
    body: `
<p style="font-size:23px;margin:0">This assumption is <b>wrong in both modes</b>. Neither <code class="i">ordered: true</code> nor <code class="i">ordered: false</code> rolls back documents that already succeeded.</p>
${vsd(
  `<p style="font-size:21px;margin:0"><b>Blind retry after a thrown error</b></p>
<ul style="font-size:20px;margin:8px 0 0">
<li>Assuming the collection is untouched because <code class="i">insertMany</code> threw</li>
<li>Re-sending the whole batch blindly</li>
<li>Earlier docs now fail with <b>E11000</b> — or, if fresh random <code class="i">ObjectId</code>s are created on retry, get inserted <b>twice</b>!</li>
</ul>`,
  `<p style="font-size:21px;margin:0"><b>Deliberate, idempotent handling</b></p>
<ul style="font-size:20px;margin:8px 0 0">
<li>Give every row a <b>deterministic <code class="i">_id</code></b> from the source</li>
<li>Run <code class="i">insertMany(batch, { ordered: false })</code></li>
<li>Inspect <code class="i">e.result.insertedCount</code> and <code class="i">e.writeErrors[].index</code> to see every failure</li>
</ul>`
)}
${box('Never forget', 'Ordered keeps everything before the first error; unordered keeps every document that succeeded. Need all-or-nothing rollback? Use a <b>transaction</b> (Lesson 6.2).', 'do2')}`,
  },

  {
    t: 'At work: nightly import of 50,000 partner CSV rows',
    body: `
${flow([
  { t: 'Read CSV', s: 'chunks of 5,000', mau: '#336791' },
  { t: 'Map _id', s: 'partner SKU', mau: '#e08a1e' },
  { t: 'insertMany', s: 'ordered: false', mau: '#b85a2b' },
  { t: 'Split counts', s: 'inserted vs 11000', mau: '#2f7d4f' },
  { t: 'Log & exit', s: 'fail if ≠ 11000', mau: '#336791' },
], { h: 145, fs: 21 })}
${two(
  steps([
    'Read the 50,000-row CSV in <b>batches of 5,000</b> to keep RAM flat.',
    'Map each row with <code class="i">_id = partner SKU</code> (natural, deterministic).',
    'Count <code class="i">insertedCount</code> and <b>E11000</b> errors separately; log one summary line per batch.',
    'Exit non-zero <b>only</b> for errors other than code <code class="i">11000</code>.',
  ]),
  cot(
    box('Crash at row 31,000?', 'Just <b>run the job again</b>. Rows 1–31,000 hit E11000 and are safely skipped; rows 31,001–50,000 go in cleanly.', 'xanh'),
    box('What if partner rows can change?', 'Use <code class="i">bulkWrite</code> of <code class="i">replaceOne … upsert: true</code> instead of <code class="i">insertMany</code> (Lesson 2.5).', 'lam')
  ), 'r64'
)}`,
  },

  {
    t: 'Practice exercises & solutions',
    body: `
<ol style="font-size:20px;gap:5px">
<li>Collection holds <code class="i">_id</code> 1–10. Insert <code class="i">[{_id:11}, {_id:5}, {_id:12}, {_id:7}, {_id:13}]</code> ordered vs unordered. Predict <code class="i">insertedCount</code> &amp; failing indexes.</li>
<li>Create a unique index on <code class="i">users.phone</code>, then insert two users <i>without</i> <code class="i">phone</code>. What happens, and how do you allow many phone-less users?</li>
<li>Fix <code class="i">_demo/node/nhan-doi.mjs</code> so all three inserts succeed without modifying <code class="i">mau</code>.</li>
</ol>
${bang(['Task', 'Suggested solution'], [
  ['#1 Batch', '<b>Ordered:</b> <code class="i">insertedCount = 1</code> (<code class="i">11</code>), error at <code class="i">[1]</code>. <b>Unordered:</b> <code class="i">insertedCount = 3</code> (<code class="i">11, 12, 13</code>), errors at <code class="i" style="white-space:nowrap">[1, 3]</code>.'],
  ['#2 Missing phone', '2nd insert fails: <code class="i">E11000 dup key: { phone: null }</code> (missing field indexed as <code class="i">null</code>). Fix (partial index):<br><code class="i">createIndex({ phone: 1 }, { unique: true, partialFilterExpression: { phone: { $type: \'string\' } } })</code>'],
  ['#3 Node bug', '<code class="i">await col.insertOne({ ...mau })</code> — each call gets a fresh copy; <code class="i">mau</code> stays untouched.'],
], { crit: true, co: 18 })}`,
  },

  {
    t: 'Check yourself (interview questions)',
    giua: true,
    body: `
<ol style="font-size:24px;gap:10px">
<li>What is <b>E11000</b>, what HTTP status should an API return, and why did <code class="i">An@Example.com</code> slip past a unique index on <code class="i">email</code>?</li>
<li><code class="i">insertMany</code> fails on document 3 of 5 — what stays in the collection under <code class="i">ordered: true</code> vs <code class="i">false</code>, and how do you make imports safe to re-run?</li>
<li>Why is inserting in a loop slow, and who normally generates the <code class="i">ObjectId</code>?</li>
</ol>
${box('Answers',
  '<div style="font-size:20px;line-height:1.42"><b>1)</b> Duplicate key on a unique index → return <b>409 Conflict</b>; unique indexes compare bytes, so normalize with <code class="i">trim().toLowerCase()</code> first.<br>' +
  '<b>2)</b> Ordered keeps docs 1–2; unordered keeps all non-failing docs (no rollback in either). Use deterministic <code class="i">_id</code> + <code class="i">ordered: false</code> + ignore E11000.<br>' +
  '<b>3)</b> One round trip + one journal wait per doc — batch with <code class="i">insertMany</code>/<code class="i">bulkWrite</code>. The <b>client driver</b> generates <code class="i">ObjectId</code> so <code class="i">insertedId</code> is known immediately.</div>',
  'xanh')}`,
  },

  {
    t: 'Summary & key terms',
    body: `
${bang(['Term / Rule', 'What to remember'], [
  [c('insertedId(s)'), 'Read <code class="i">acknowledged</code> and <code class="i">insertedId(s)</code>; errors carry <code class="i">insertedCount</code> &amp; failing array indexes'],
  [c('E11000'), 'Duplicate key on a unique index (code <code class="i">11000</code>) → return <b>409 Conflict</b> or treat as "already imported"'],
  [c('ordered'), '<code class="i">true</code> (default) stops at first error; <code class="i">false</code> tries every doc — <b>never rolls back</b>'],
  ['<b>Unique index</b>', 'Only <code class="i">_id</code> is unique by default; add unique indexes and normalize case (<code class="i">trim().toLowerCase()</code>) first'],
  ['<b>Write concern</b>', '<code class="i">w: 0</code> hides errors; replica set default <code class="i">w: \'majority\'</code> is durable — <b>batch</b> instead of dropping durability'],
  ['<b>Idempotent</b>', 'Deterministic <code class="i">_id</code> + <code class="i">ordered: false</code> = safe to re-run · Node driver mutates objects → pass <code class="i">{ ...doc }</code>'],
], { crit: true, co: 18 })}
${box('Practice & next', 'Try the 3 hands-on exercises on <b>cuongthai.com/courses/mongodb</b> (and check <code class="i">_demo/node/nhan-doi.mjs</code>). Next in Chapter 2: querying, updating, <code class="i">bulkWrite</code> (2.5) and collation (2.6).', 'lam')}`,
  },
]);
