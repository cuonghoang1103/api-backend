/**
 * mgo-02-5 — MongoDB · Chapter 2 · Lesson 2.5 "Deleting, findOneAndUpdate and bulkWrite" (slide EN, kiểu FU).
 * Nguồn: ngu-canh/bai-web.html (MongoDB 8.0 · mongosh). Output chạy thật từ bài web.
 */
import {
  lamDeck, mongosh, term, runMongo, bang, two, cot, box, icards, iconSvg, flow, kw, vsd, c,
} from './_mgo-chung.mjs';

export const deck = {
  key: 'mgo-02-5',
  code: 'MGO 2.5',
  title: 'Deleting, findOneAndUpdate and bulkWrite',
  sub: 'deleteOne/Many · findOneAndUpdate · conditional update · bulkWrite · soft delete',
};

/* SVG 1: Everyday picture — last 5 concert tickets (naive two-step vs atomic window). */
const concertTicketsSvg = () => `<svg viewBox="0 0 1110 330" width="1110" height="330" font-family="Arial">
  <defs>
    <marker id="m1r" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#c0392b"/></marker>
    <marker id="m1g" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#2f7d4f"/></marker>
  </defs>
  <!-- Left: naive -->
  <rect x="10" y="8" width="530" height="314" rx="14" fill="#fdf0ee" stroke="#c0392b" stroke-width="2.5"/>
  <text x="275" y="40" text-anchor="middle" font-size="22" font-weight="800" fill="#a52a1d">Two steps (naive) → OVERSELL</text>
  <rect x="145" y="56" width="260" height="44" rx="8" fill="#fff" stroke="#c0392b" stroke-width="2"/>
  <text x="275" y="84" text-anchor="middle" font-size="18" font-weight="700" fill="#333">Screen: 5 tickets left</text>
  <line x1="210" y1="100" x2="145" y2="142" stroke="#c0392b" stroke-width="3" marker-end="url(#m1r)"/>
  <line x1="340" y1="100" x2="405" y2="142" stroke="#c0392b" stroke-width="3" marker-end="url(#m1r)"/>
  <rect x="30" y="148" width="225" height="84" rx="10" fill="#fff" stroke="#c0392b" stroke-width="2"/>
  <text x="142" y="180" text-anchor="middle" font-size="19" font-weight="800" fill="#a52a1d">Clerk A</text>
  <text x="142" y="210" text-anchor="middle" font-size="17" fill="#404040">sees “5” → sells 5</text>
  <rect x="295" y="148" width="225" height="84" rx="10" fill="#fff" stroke="#c0392b" stroke-width="2"/>
  <text x="407" y="180" text-anchor="middle" font-size="19" font-weight="800" fill="#a52a1d">Clerk B</text>
  <text x="407" y="210" text-anchor="middle" font-size="17" fill="#404040">sees “5” → sells 5</text>
  <rect x="65" y="254" width="420" height="48" rx="10" fill="#c0392b"/>
  <text x="275" y="285" text-anchor="middle" font-size="20" font-weight="800" fill="#fff">10 tickets sold — only 5 exist!</text>

  <!-- Right: atomic -->
  <rect x="570" y="8" width="530" height="314" rx="14" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="835" y="40" text-anchor="middle" font-size="22" font-weight="800" fill="#1f6b40">One indivisible step (atomic)</text>
  <rect x="615" y="56" width="440" height="44" rx="8" fill="#fff" stroke="#2f7d4f" stroke-width="2"/>
  <text x="835" y="84" text-anchor="middle" font-size="18" font-weight="700" fill="#1f6b40">“Give me 5 tickets IF ≥ 5 remain”</text>
  <line x1="770" y1="100" x2="710" y2="142" stroke="#2f7d4f" stroke-width="3" marker-end="url(#m1g)"/>
  <line x1="900" y1="100" x2="960" y2="142" stroke="#2f7d4f" stroke-width="3" stroke-dasharray="6 4" marker-end="url(#m1g)"/>
  <rect x="590" y="148" width="235" height="84" rx="10" fill="#fff" stroke="#2f7d4f" stroke-width="2"/>
  <text x="707" y="180" text-anchor="middle" font-size="19" font-weight="800" fill="#1f6b40">1st: Clerk A</text>
  <text x="707" y="210" text-anchor="middle" font-size="17" fill="#404040">5 ≥ 5 ✓ → 0 left</text>
  <rect x="845" y="148" width="235" height="84" rx="10" fill="#fff" stroke="#888" stroke-width="2"/>
  <text x="962" y="180" text-anchor="middle" font-size="19" font-weight="800" fill="#555">2nd: Clerk B</text>
  <text x="962" y="210" text-anchor="middle" font-size="17" fill="#c0392b">0 &lt; 5 ✗ → sold out</text>
  <rect x="625" y="254" width="420" height="48" rx="10" fill="#2f7d4f"/>
  <text x="835" y="285" text-anchor="middle" font-size="20" font-weight="800" fill="#fff">Exactly 5 sold — zero oversell</text>
</svg>`;

/* SVG 2: findOneAndUpdate returnDocument 'before' vs 'after'. */
const beforeAfterSvg = () => `<svg viewBox="0 0 1110 126" width="1110" height="126" font-family="Arial">
  <defs>
    <marker id="m2b" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#336791"/></marker>
    <marker id="m2r" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#c0392b"/></marker>
    <marker id="m2g" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#2f7d4f"/></marker>
  </defs>
  <rect x="8" y="16" width="200" height="92" rx="10" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <text x="108" y="50" text-anchor="middle" font-size="18" font-weight="800" fill="#245077">Before in DB</text>
  <text x="108" y="84" text-anchor="middle" font-size="22" font-weight="800" fill="#333" font-family="Menlo,monospace">seq: 3</text>

  <line x1="212" y1="62" x2="368" y2="62" stroke="#336791" stroke-width="3" marker-end="url(#m2b)"/>
  <text x="290" y="48" text-anchor="middle" font-size="16" font-weight="700" fill="#245077">$inc: { seq: 1 }</text>
  <text x="290" y="84" text-anchor="middle" font-size="16" fill="#666">atomic lock</text>

  <rect x="376" y="16" width="200" height="92" rx="10" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="476" y="50" text-anchor="middle" font-size="18" font-weight="800" fill="#1f6b40">After in DB</text>
  <text x="476" y="84" text-anchor="middle" font-size="22" font-weight="800" fill="#1f6b40" font-family="Menlo,monospace">seq: 4</text>

  <path d="M580,44 L650,34" stroke="#c0392b" stroke-width="3" marker-end="url(#m2r)"/>
  <path d="M580,80 L650,90" stroke="#2f7d4f" stroke-width="3" marker-end="url(#m2g)"/>

  <rect x="658" y="10" width="444" height="46" rx="9" fill="#fdf0ee" stroke="#c0392b" stroke-width="2"/>
  <text x="880" y="39" text-anchor="middle" font-size="17" font-weight="700" fill="#a52a1d">default ('before') → returns 3 (duplicate!)</text>
  <rect x="658" y="68" width="444" height="46" rx="9" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2"/>
  <text x="880" y="97" text-anchor="middle" font-size="17" font-weight="700" fill="#1f6b40">returnDocument: 'after' → returns 4 ✓</text>
</svg>`;

/* SVG 3: Race timing diagram (naive read-then-write vs atomic server lock). */
const raceTimingSvg = () => `<svg viewBox="0 0 1110 278" width="1110" height="278" font-family="Arial">
  <!-- Left: naive interleaving -->
  <rect x="8" y="6" width="538" height="266" rx="12" fill="#fdf0ee" stroke="#c0392b" stroke-width="2.5"/>
  <text x="277" y="35" text-anchor="middle" font-size="20" font-weight="800" fill="#a52a1d">Naive: gap between read and write</text>
  <g font-size="16" font-family="Menlo,monospace">
    <rect x="24" y="48" width="506" height="36" rx="6" fill="#fff" stroke="#e3a59c"/>
    <text x="36" y="72" fill="#a52a1d" font-weight="700">t1</text>
    <text x="72" y="72" fill="#333">Proc A: findOne() → sees stock = 1</text>

    <rect x="24" y="92" width="506" height="36" rx="6" fill="#fff3c4" stroke="#e08a1e"/>
    <text x="36" y="116" fill="#b85a2b" font-weight="700">t2</text>
    <text x="72" y="116" fill="#333">Proc B: findOne() → ALSO sees stock = 1!</text>

    <rect x="24" y="136" width="506" height="36" rx="6" fill="#fff" stroke="#e3a59c"/>
    <text x="36" y="160" fill="#a52a1d" font-weight="700">t3</text>
    <text x="72" y="160" fill="#333">Proc A: 1 &gt;= 1 ✓ → sets stock 0, sells</text>

    <rect x="24" y="180" width="506" height="36" rx="6" fill="#fff" stroke="#e3a59c"/>
    <text x="36" y="204" fill="#a52a1d" font-weight="700">t4</text>
    <text x="72" y="204" fill="#333">Proc B: 1 &gt;= 1 ✓ → sets stock 0, sells</text>
  </g>
  <rect x="92" y="226" width="370" height="36" rx="8" fill="#c0392b"/>
  <text x="277" y="250" text-anchor="middle" font-size="17" font-weight="800" fill="#fff">2 sales recorded for 1 item!</text>

  <!-- Right: atomic -->
  <rect x="564" y="6" width="538" height="266" rx="12" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="833" y="35" text-anchor="middle" font-size="20" font-weight="800" fill="#1f6b40">Atomic: filter + $inc under doc lock</text>
  <g font-size="16" font-family="Menlo,monospace">
    <rect x="580" y="54" width="506" height="68" rx="8" fill="#fff" stroke="#2f7d4f" stroke-width="2"/>
    <text x="594" y="80" fill="#1f6b40" font-weight="700">t1 · Proc A holds lock:</text>
    <text x="594" y="106" fill="#333">stock 1 &gt;= 1 ✓ → stock 0 (modified: 1)</text>

    <rect x="580" y="138" width="506" height="68" rx="8" fill="#fff" stroke="#888" stroke-width="2"/>
    <text x="594" y="164" fill="#555" font-weight="700">t2 · Proc B holds lock:</text>
    <text x="594" y="190" fill="#a52a1d">stock 0 &gt;= 1 ✗ → no match (modified: 0)</text>
  </g>
  <rect x="648" y="226" width="370" height="36" rx="8" fill="#2f7d4f"/>
  <text x="833" y="250" text-anchor="middle" font-size="17" font-weight="800" fill="#fff">Proc B gets 0 → HTTP 409 Out of Stock</text>
</svg>`;

/* SVG 4: Job queue state machine with leaseUntil expiry loop. */
const jobLifecycleSvg = () => `<svg viewBox="0 0 1110 242" width="1110" height="242" font-family="Arial">
  <defs>
    <marker id="m4o" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#b85a2b"/></marker>
    <marker id="m4g" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#2f7d4f"/></marker>
    <marker id="m4r" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#c0392b"/></marker>
  </defs>
  <rect x="10" y="34" width="236" height="98" rx="12" fill="#fff7ef" stroke="#e08a1e" stroke-width="3"/>
  <text x="128" y="73" text-anchor="middle" font-size="22" font-weight="800" fill="#b85a2b">CHO (waiting)</text>
  <text x="128" y="105" text-anchor="middle" font-size="17" fill="#555">sorted by taoLuc: 1</text>

  <line x1="250" y1="83" x2="420" y2="83" stroke="#b85a2b" stroke-width="3.5" marker-end="url(#m4o)"/>
  <text x="335" y="55" text-anchor="middle" font-size="16" font-weight="700" fill="#b85a2b">findOneAndUpdate</text>
  <text x="335" y="109" text-anchor="middle" font-size="16" fill="#666">set leaseUntil</text>

  <rect x="428" y="34" width="254" height="98" rx="12" fill="#eef4fa" stroke="#336791" stroke-width="3"/>
  <text x="555" y="73" text-anchor="middle" font-size="22" font-weight="800" fill="#245077">DANG_LAM</text>
  <text x="555" y="105" text-anchor="middle" font-size="17" fill="#555">nguoiLam + leaseUntil</text>

  <line x1="686" y1="83" x2="856" y2="83" stroke="#2f7d4f" stroke-width="3.5" marker-end="url(#m4g)"/>
  <text x="771" y="55" text-anchor="middle" font-size="16" font-weight="700" fill="#1f6b40">updateOne</text>
  <text x="771" y="109" text-anchor="middle" font-size="16" fill="#666">check nguoiLam</text>

  <rect x="864" y="34" width="236" height="98" rx="12" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="3"/>
  <text x="982" y="73" text-anchor="middle" font-size="22" font-weight="800" fill="#1f6b40">XONG (done)</text>
  <text x="982" y="105" text-anchor="middle" font-size="17" fill="#555">completed safely</text>

  <!-- Crash / lease expired loop -->
  <path d="M555,134 L555,188 L128,188 L128,138" fill="none" stroke="#c0392b" stroke-width="3" stroke-dasharray="8 6" marker-end="url(#m4r)"/>
  <rect x="166" y="168" width="350" height="36" rx="8" fill="#fdf0ee" stroke="#c0392b" stroke-width="2"/>
  <text x="341" y="192" text-anchor="middle" font-size="16" font-weight="700" fill="#a52a1d">Worker crashes &amp; leaseUntil &lt; now</text>
  <text x="555" y="230" text-anchor="middle" font-size="17" font-weight="700" fill="#a52a1d">Another worker re-claims the expired job — no job stuck forever</text>
</svg>`;

/* SVG 5: bulkWrite ordered: true vs ordered: false execution trace. */
const bulkTraceSvg = () => {
  const boxOp = (x, y, idx, op, sub, bg, stroke, tc) =>
    `<rect x="${x}" y="${y}" width="194" height="78" rx="10" fill="${bg}" stroke="${stroke}" stroke-width="2.5"${bg === '#f4f4f4' ? ' stroke-dasharray="6 4"' : ''}/>` +
    `<text x="${x + 97}" y="${y + 30}" text-anchor="middle" font-size="17" font-weight="800" fill="${tc}">[${idx}] ${op}</text>` +
    `<text x="${x + 97}" y="${y + 58}" text-anchor="middle" font-size="16" fill="${tc}">${sub}</text>`;
  const arr = (x, y, col) => `<line x1="${x}" y1="${y}" x2="${x + 18}" y2="${y}" stroke="${col}" stroke-width="3"/>`;
  return `<svg viewBox="0 0 1110 306" width="1110" height="306" font-family="Arial">
  <!-- Track 1: ordered: true -->
  <text x="12" y="28" font-size="20" font-weight="800" fill="#b85a2b">ordered: true (default) — stops at first error</text>
  ${boxOp(10, 42, 0, 'update SP021', '✓ gia → 10', '#f1f9f4', '#2f7d4f', '#1f6b40')}
  ${arr(204, 81, '#2f7d4f')}
  ${boxOp(222, 42, 1, 'insert SP022', '✗ dup _id STOP', '#fdf0ee', '#c0392b', '#a52a1d')}
  ${arr(416, 81, '#bbb')}
  ${boxOp(434, 42, 2, 'upsert SP023', '— skipped', '#f4f4f4', '#999', '#777')}
  ${arr(628, 81, '#bbb')}
  ${boxOp(646, 42, 3, 'delete SP022', '— skipped', '#f4f4f4', '#999', '#777')}
  <rect x="862" y="42" width="240" height="78" rx="10" fill="#fff7ef" stroke="#e08a1e" stroke-width="2.5"/>
  <text x="982" y="72" text-anchor="middle" font-size="17" font-weight="800" fill="#b85a2b">DB after error:</text>
  <text x="982" y="100" text-anchor="middle" font-size="16" font-family="Menlo,monospace" fill="#333">SP021(10) SP022(2)</text>

  <!-- Divider -->
  <line x1="10" y1="146" x2="1100" y2="146" stroke="#ddd" stroke-width="2" stroke-dasharray="6 6"/>

  <!-- Track 2: ordered: false -->
  <text x="12" y="182" font-size="20" font-weight="800" fill="#336791">ordered: false — logs error, continues remaining ops</text>
  ${boxOp(10, 196, 0, 'update SP021', '✓ gia → 10', '#f1f9f4', '#2f7d4f', '#1f6b40')}
  ${arr(204, 235, '#2f7d4f')}
  ${boxOp(222, 196, 1, 'insert SP022', '✗ dup _id (err)', '#fdf0ee', '#c0392b', '#a52a1d')}
  ${arr(416, 235, '#336791')}
  ${boxOp(434, 196, 2, 'upsert SP023', '✓ gia → 30', '#f1f9f4', '#2f7d4f', '#1f6b40')}
  ${arr(628, 235, '#2f7d4f')}
  ${boxOp(646, 196, 3, 'delete SP022', '✓ removed', '#f1f9f4', '#2f7d4f', '#1f6b40')}
  <rect x="862" y="196" width="240" height="78" rx="10" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <text x="982" y="226" text-anchor="middle" font-size="17" font-weight="800" fill="#245077">DB after error:</text>
  <text x="982" y="254" text-anchor="middle" font-size="16" font-family="Menlo,monospace" fill="#333">SP021(10) SP023(30)</text>
</svg>`;
};

/* SVG 6: Starbucks gift card race condition (Egor Homakov, May 2015). */
const starbucksSvg = () => `<svg viewBox="0 0 1110 296" width="1110" height="296" font-family="Arial">
  <defs>
    <marker id="m6r" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#c0392b"/></marker>
  </defs>
  <text x="555" y="28" text-anchor="middle" font-size="21" font-weight="800" fill="#a52a1d">Egor Homakov (Sakurity, May 2015) — Starbucks Gift Card Transfer Race</text>

  <!-- Start -->
  <rect x="10" y="48" width="204" height="232" rx="12" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <text x="112" y="82" text-anchor="middle" font-size="20" font-weight="800" fill="#245077">Start</text>
  <rect x="28" y="102" width="168" height="48" rx="8" fill="#fff" stroke="#336791" stroke-width="2"/>
  <text x="112" y="132" text-anchor="middle" font-size="18" font-weight="700" fill="#333">Card 1: $5</text>
  <rect x="28" y="164" width="168" height="48" rx="8" fill="#fff" stroke="#336791" stroke-width="2"/>
  <text x="112" y="194" text-anchor="middle" font-size="18" font-weight="700" fill="#333">Card 2: $5</text>
  <text x="112" y="256" text-anchor="middle" font-size="19" font-weight="800" fill="#245077">Total = $10</text>

  <!-- Attack arrows -->
  <line x1="218" y1="118" x2="278" y2="118" stroke="#c0392b" stroke-width="3.5" marker-end="url(#m6r)"/>
  <line x1="218" y1="210" x2="278" y2="210" stroke="#c0392b" stroke-width="3.5" marker-end="url(#m6r)"/>

  <!-- Concurrent requests -->
  <rect x="286" y="48" width="510" height="232" rx="12" fill="#fdf0ee" stroke="#c0392b" stroke-width="2.5"/>
  <text x="541" y="80" text-anchor="middle" font-size="18" font-weight="800" fill="#a52a1d">Two browser sessions fire simultaneously</text>
  <rect x="306" y="96" width="470" height="62" rx="8" fill="#fff" stroke="#c0392b" stroke-width="2"/>
  <text x="541" y="122" text-anchor="middle" font-size="17" font-weight="700" fill="#333">Session 1: transfer $5 (Card 1 → Card 2)</text>
  <text x="541" y="146" text-anchor="middle" font-size="16" fill="#1f6b40">check: Card 1 has $5 ≥ $5 ✓ → sends $5</text>
  <rect x="306" y="172" width="470" height="62" rx="8" fill="#fff3c4" stroke="#e08a1e" stroke-width="2"/>
  <text x="541" y="198" text-anchor="middle" font-size="17" font-weight="700" fill="#333">Session 2: transfer $5 (Card 1 → Card 2)</text>
  <text x="541" y="222" text-anchor="middle" font-size="16" fill="#a52a1d">check BEFORE subtract: still $5 ✓ → sends $5!</text>
  <text x="541" y="264" text-anchor="middle" font-size="16" font-weight="700" fill="#a52a1d">Two-step check-then-transfer lets $5 move twice</text>

  <!-- Result arrow -->
  <line x1="800" y1="164" x2="860" y2="164" stroke="#c0392b" stroke-width="3.5" marker-end="url(#m6r)"/>

  <!-- After -->
  <rect x="868" y="48" width="232" height="232" rx="12" fill="#c0392b"/>
  <text x="984" y="88" text-anchor="middle" font-size="21" font-weight="800" fill="#fff">After Exploit</text>
  <rect x="888" y="108" width="192" height="58" rx="8" fill="#fff"/>
  <text x="984" y="144" text-anchor="middle" font-size="26" font-weight="800" fill="#c0392b">Total = $20</text>
  <text x="984" y="196" text-anchor="middle" font-size="16" fill="#fff2f1">Spent in a real shop</text>
  <text x="984" y="220" text-anchor="middle" font-size="16" fill="#fff2f1">to prove it was real,</text>
  <text x="984" y="244" text-anchor="middle" font-size="16" fill="#fff2f1">repaid &amp; reported it.</text>
</svg>`;

/* Thin-stroke icons for icards. */
const icoTrash = iconSvg('<polyline points="3 6 5 6 21 6"/><path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6"/><path d="M10 11v6M14 11v6"/><path d="M9 6V4h6v2"/>', '#c0392b', 40);
const icoHash = iconSvg('<line x1="4" y1="9" x2="20" y2="9"/><line x1="4" y1="15" x2="20" y2="15"/><line x1="10" y1="3" x2="8" y2="21"/><line x1="16" y1="3" x2="14" y2="21"/>', '#336791', 40);
const icoShield = iconSvg('<path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/><polyline points="9 12 11 14 15 10"/>', '#2f7d4f', 40);
const icoQueue = iconSvg('<rect x="3" y="4" width="18" height="4" rx="1"/><rect x="3" y="10" width="18" height="4" rx="1"/><rect x="3" y="16" width="18" height="4" rx="1"/>', '#e08a1e', 40);
const icoBolt = iconSvg('<polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"/>', '#b85a2b', 40);
const icoArchive = iconSvg('<polyline points="21 8 21 21 3 21 3 8"/><rect x="1" y="3" width="22" height="5"/><line x1="10" y1="12" x2="14" y2="12"/>', '#336791', 40);
const icoUndo = iconSvg('<polyline points="1 4 1 10 7 10"/><path d="M3.51 15a9 9 0 1 0 2.13-9.36L1 10"/>', '#e08a1e', 40);
const icoClock = iconSvg('<circle cx="12" cy="12" r="9"/><polyline points="12 7 12 12 15 15"/>', '#e08a1e', 40);

export const slides = lamDeck({ chuong: 'Chapter 2 — CRUD and advanced queries', bai: '2.5' }, [
  {
    cover: true,
    t: 'Deleting, findOneAndUpdate<br>and bulkWrite',
    sub: 'Atomic counters, conditional stock updates,<br>safe job queues and mixed write batches.',
  },

  {
    t: 'What you will get from this lesson',
    body: `
${icards([
  [icoTrash, 'Safe deletes', 'Check ' + c('deletedCount') + ', catch silent typos, and know when ' + c('drop()') + ' beats ' + c('deleteMany({})') + '.'],
  [icoHash, 'Atomic counters', 'Unique sequential invoice IDs using ' + c('findOneAndUpdate') + ' + ' + c('$inc') + ' + ' + c('returnDocument: \'after\'') + '.'],
  [icoShield, 'No overselling', 'Put ' + c('stock: { $gte: q }') + ' in the filter so checking and decrementing happen in one lock.'],
  [icoQueue, 'Safe job queue', 'Claim the oldest waiting job atomically without duplicates, plus ' + c('leaseUntil') + ' crash recovery.'],
  [icoBolt, 'bulkWrite batches', 'Run mixed inserts, updates, upserts and deletes in one round trip (' + c('ordered') + ' true vs false).'],
  [icoArchive, 'Soft delete & security', 'Audit trails with ' + c('deletedAt') + ', and how a race condition broke Starbucks gift cards (2015).'],
], 3, { fs: 18 })}
${box('From Lesson 2.4 → 2.5', 'Lesson 2.4 proved that a single update on a single document is <b>atomic</b>. Today we turn that one guarantee into the patterns real production backends rely on.', 'lam')}`,
  },

  {
    t: 'Everyday picture: the last concert tickets',
    body: `
${concertTicketsSvg()}
<p style="font-size:22px;margin:0">The fix is not “look more carefully” — it is making <b>checking</b> and <b>taking</b> one indivisible action: “give me 5 tickets <b>if</b> at least 5 remain”.</p>
${box('In MongoDB', 'That entire sentence is one ' + c('updateOne') + ' with the condition placed directly inside the <b>filter</b>.', 'lam')}`,
  },

  {
    t: 'Deleting — and the silent typo trap',
    body: `
${runMongo(
`db.sp.deleteOne({ wireless: true })
db.sp.deleteMany({ price: { $lt: Decimal128('1000000') } })
db.sp.deleteMany({ categry: 'accessory' })  // typo!
db.sp.countDocuments()`,
`{ acknowledged: true, deletedCount: 1 }
{ acknowledged: true, deletedCount: 2 }
{ acknowledged: true, deletedCount: 0 }
5`,
{ sm: false, hl: [3], hlOut: [3] })}
${two(
  box('Silent failure', 'No document has ' + c('categry') + ', so MongoDB deletes <b>0 documents with no error</b>. A nightly cleanup job with a typo “succeeds” while the disk fills up.', 'do2'),
  box('Check the delete count', 'Log and assert ' + c('deletedCount') + ' after deletes. For ' + c('deleteOne') + ', filter by ' + c('_id') + ' — otherwise which matching doc is removed is undefined.', 'xanh')
)}`,
  },

  {
    t: 'Safe deletes: deleteOne, deleteMany and drop()',
    body: `
${bang(
  ['Method', 'Removes', 'Indexes & validators', 'Speed & disk space'],
  [
    [c('deleteOne(f)'), 'First match (use ' + c('_id') + ' for certainty)', 'Kept', 'Single doc; WiredTiger reuses freed space'],
    [c('deleteMany(f)'), 'All matches (' + c('{}') + ' wipes everything!)', 'Kept', 'Doc by doc; slow on huge collections'],
    [c('drop()'), 'Entire collection at once', '<b class="do">Dropped too!</b>', 'Removes files directly — much faster'],
  ],
  { crit: true, co: 19 }
)}
${vsd(
  `<ul style="font-size:19px"><li>Running ${c('deleteMany({})')} by mistake — empty filter wipes the whole collection</li><li>Expecting disk files to shrink immediately (WiredTiger reuses space, Lesson 1.4)</li></ul>`,
  `<ul style="font-size:19px"><li>Before any manual ${c('deleteMany')} in prod, run ${c('countDocuments(filter)')} first and read the number out loud</li><li>Use ${c('drop()')} only when you want to wipe data, indexes and validators</li></ul>`
)}`,
  },

  {
    t: 'findOneAndUpdate: atomic invoice numbers',
    body: `
${runMongo(
`const soHoaDon = () => db.dem.findOneAndUpdate(
  { _id: 'hoaDon2026' }, { $inc: { seq: 1 } },
  { upsert: true, returnDocument: 'after' }
).seq;
[soHoaDon(), soHoaDon(), soHoaDon()]
// Without returnDocument: 'after' (default is 'before'):
db.dem.findOneAndUpdate({ _id: 'hoaDon2026' }, { $inc: { seq: 1 } })`,
`[ 1, 2, 3 ]
{ _id: 'hoaDon2026', seq: 3 }`,
{ sm: true, hl: [3, 7], hlOut: [2] })}
${beforeAfterSvg()}
<p style="font-size:19px;margin:0"><b>Caveats:</b> one counter doc is a hot spot (hundreds of writes/s OK, not tens of thousands/s). If the invoice insert fails after reserving a number, that number is skipped — use a transaction (Lesson 6.2) if gaps are illegal.</p>`,
  },

  {
    t: 'Reserving stock: 4 processes vs 5 items',
    body: `
${two(
  mongosh(
`// Naive: check then write (2 steps)
const item = db.kho.findOne({ _id });
if (item.stock >= 1) {
  db.kho.updateOne(
    { _id },
    { $set: { stock: item.stock - 1 } }
  );
}`, { sm: true, hl: [2, 3] }),
  mongosh(
`// Atomic: condition in filter (1 step)
const res = db.kho.updateOne(
  { _id, stock: { $gte: 1 } },
  { $inc: { stock: -1 } }
);
if (res.modifiedCount === 0)
  return 409; // out of stock`, { sm: true, hl: [3, 4] })
)}
${term(
`$ for p in 1 2 3 4; do
    docker exec mgo-lab mongosh --quiet ch2 --file /demo/giu-cho.js & done; wait
NGAY-THO: tồn 0, đã bán 7
NGUYEN-TU: tồn 0, đã bán 5`,
{ sm: true, hl: [3, 4], title: 'terminal · 4 parallel processes (20 attempts for 5 units)' })}
${box('Real run from _demo/giu-cho.js', 'Both end at stock 0 — but <b>naive sold 7 out of 5</b> (exact number changes every run). <b>Atomic sold exactly 5</b>: the 6th attempt matched nothing under the document lock.', 'xanh')}`,
  },

  {
    t: 'Inside the race — and multi-document orders',
    body: `
${raceTimingSvg()}
${flow([
  { t: '1. Naive (2 steps)', s: 'read → if → write (oversells)', mau: '#c0392b' },
  { t: '2. Atomic (1 doc)', s: 'filter $gte + $inc → 409 if 0', mau: '#2f7d4f' },
  { t: '3. Multi-doc order', s: 'compensate (Ch 2) or tx (Ch 6)', mau: '#336791' },
], { h: 142, fs: 21 })}
<p style="font-size:20px;margin:0">For a 3-item order, reserve each item and compensate on failure (Chapter 2 lab) — or wrap all three in a multi-document transaction (Chapter 6).</p>`,
  },

  {
    t: 'A job queue where no job is taken twice',
    body: `
${two(
  cot(
    mongosh(
`// Every worker runs the same claim:
db.viec.findOneAndUpdate(
  { trangThai: 'CHO' },
  { $set: {
      trangThai: 'DANG_LAM',
      nguoiLam: 'worker-A'
  }},
  { sort: { taoLuc: 1 },
    returnDocument: 'after' }
)`, { sm: true, hl: [3, 8, 9] }),
    box('One atomic step', '“Find the oldest waiting job <b>and</b> mark it as mine.” Two workers never get the same job; worker C receives ' + c('null') + '.', 'xanh')
  ),
  cot(
    term(
`// worker-A claims oldest waiting job:
{ _id: 1, loai: 'email', trangThai: 'DANG_LAM',
  taoLuc: ISODate('2026-11-24T01:00:00.000Z'),
  nguoiLam: 'worker-A' }

// worker-B gets the next waiting job:
{ _id: 2, loai: 'sms', trangThai: 'DANG_LAM',
  taoLuc: ISODate('2026-11-24T01:00:05.000Z'),
  nguoiLam: 'worker-B' }

// worker-C (no waiting jobs left):
null`, { sm: true, hl: [2, 7, 12] }),
    box('FIFO ordering (oldest first)', 'Using ' + c('sort: { taoLuc: 1 }') + ' claims the oldest job first, and ' + c("returnDocument: 'after'") + ' hands back the full doc immediately.', 'lam')
  )
)}`,
  },

  {
    t: 'Job queue leases, crashes & findOneAndDelete',
    body: `
${jobLifecycleSvg()}
${icards([
  [icoClock, 'Add leaseUntil', 'If a worker crashes mid-job, its status stays ' + c('DANG_LAM') + ' forever unless a lease expires so another worker can re-claim it.'],
  [icoTrash, 'findOneAndDelete', 'Removes the job document as it claims it. Use <b>only</b> if losing a job when a worker crashes is acceptable.'],
  [icoBolt, 'High throughput?', 'Great small queue with zero extra infrastructure. For heavy scale, use <b>Redis Streams</b> (redis course) or <b>Kafka</b> (kafka course).'],
], 3, { fs: 18 })}`,
  },

  {
    t: 'bulkWrite: mixed writes in one round trip',
    body: `
${runMongo(
`const lenhLo = [
  { updateOne: { filter: { _id: 'SP021' }, update: { $set: { gia: 10 } } } },
  { insertOne: { document: { _id: 'SP022', gia: 20 } } },  // duplicate _id!
  { updateOne: { filter: { _id: 'SP023' }, update: { $set: { gia: 30 } }, upsert: true } },
  { deleteOne: { filter: { _id: 'SP022' } } }
];
// Initial docs: [{ _id: 'SP021', gia: 1 }, { _id: 'SP022', gia: 2 }]
db.gia.bulkWrite(lenhLo, { ordered: true  }); // stops at index 1
db.gia.bulkWrite(lenhLo, { ordered: false }); // skips index 1, runs 2 & 3`,
`ordered: true | lỗi ở lệnh 1 | sau đó: [{"_id":"SP021","gia":10},{"_id":"SP022","gia":2}]
ordered: false | lỗi ở lệnh 1 | sau đó: [{"_id":"SP021","gia":10},{"_id":"SP023","gia":30}]`,
{ sm: true, hl: [3, 8, 9], hlOut: [1, 2] })}
${box('No rollback on error (Lesson 2.1)', 'Same rules as ' + c('insertMany') + ': already-applied operations stay in the database. Catch the error and inspect ' + c('e.writeErrors[].index') + '.', 'lam')}`,
  },

  {
    t: 'bulkWrite: ordered vs unordered visualised',
    body: `
${bulkTraceSvg()}
${two(
  box('Real-world uses', 'Syncing <b>5,000 partner catalog changes</b> in one batch, or returning stock for every line item of a cancelled order (Chapter 2 lab).', 'xanh'),
  box('Choosing ordered', 'Keep ' + c('ordered: true') + ' (default) when later ops depend on earlier ones. Use ' + c('ordered: false') + ' for independent ops so one bad doc never blocks the batch.', 'lam')
)}`,
  },

  {
    t: 'Soft delete: mark instead of removing',
    body: `
${runMongo(
`db.bl.updateOne(
  { _id: 2 },
  { $set: { xoaLuc: new Date('2026-11-24T03:00:00Z'), xoaBoi: 'admin01' } }
)
db.bl.find({ xoaLuc: null }, { noiDung: 1 }).toArray()`,
`{ acknowledged: true, insertedId: null, matchedCount: 1, modifiedCount: 1, upsertedCount: 0 }
[ { _id: 1, noiDung: 'Hay' }, { _id: 3, noiDung: 'Ổn' } ]`,
{ sm: true, hl: [3, 5], hlOut: [2] })}
${two(
  box('What you gain', `<ul style="font-size:19px;margin:4px 0 0"><li>Full <b>audit trail</b> (when and who deleted it)</li><li>Simple <b>undo</b> without restoring backups</li><li>Auto-purge old deleted docs later via a <b>TTL index</b> (Chapter 4)</li></ul>`, 'xanh'),
  box('What it costs', `<ul style="font-size:19px;margin:4px 0 0"><li><b>Every query</b> must filter ${c('xoaLuc: null')} — hide it inside one repository function</li><li><b>Unique indexes must be partial</b> (non-deleted only), or a deleted user’s email blocks re-registration</li></ul>`, 'do2')
)}`,
  },

  {
    t: 'Pitfall: “it’s only a tiny millisecond window”',
    body: `
${box('Why it explodes in production', 'At 3 requests/minute, a 5 ms read-then-write gap looks invisible. At <b>hundreds of requests/second</b> (flash sale) it fires many times per second — and attackers trigger it on purpose with parallel requests.', 'do2')}
${vsd(
  `<ul style="font-size:19px"><li>Checking stock in app code, then writing in a second query</li><li>Adding <b>IP rate limits</b> or <b>random delays</b> — only makes the race rarer, never gone</li><li>Disabling the button in the UI (attackers send raw HTTP requests)</li></ul>`,
  `<ul style="font-size:19px"><li>Single doc: put the precondition inside the <b>write filter</b> (${c('stock: { $gte: q }')})</li><li>Multiple docs: wrap in a <b>transaction</b> (Ch 6) or explicit compensation</li><li>Verify with a parallel load test before shipping</li></ul>`,
  '✗ Fragile “fixes”', '✓ Real fixes'
)}
${box('Golden rule', 'If correctness depends on <b>“nobody else acts between my read and my write”</b>, merge them into one atomic operation or a transaction.', 'lam')}`,
  },

  {
    t: 'Real incident: Starbucks gift cards (2015)',
    body: `
${starbucksSvg()}
${two(
  box('Same bug, real money', 'Balance check and transfer were two steps. Fix: ' + c('updateOne({ _id: card1, balance: { $gte: 5 } }, { $inc: { balance: -5 } })') + ' + transaction for two-card transfers (Ch 6).', 'lam'),
  box('Homakov’s lesson for devs', '“Poor protections like limiting requests per IP… or making a random delay” do <b>not</b> close a race condition — they only hide it until someone tries harder.', 'do2')
)}`,
  },

  {
    t: 'At work: reviewing a 12:00 flash sale',
    giua: true,
    body: `
<p style="font-size:22px;margin:0">Marketing plans <b>200 phones at half price</b>, 12:00 sharp. Your lead asks you to review the <b>buy</b> endpoint. Check three things — then prove it:</p>
${icards([
  [icoShield, '1. Conditional stock', 'Decrement with ' + c('stock: { $gte: qty }') + ' in the filter; return <b>HTTP 409</b> when ' + c('modifiedCount === 0') + '. Zero read-then-check anywhere.'],
  [icoHash, '2. Atomic order ID', 'Generate order numbers from a counter doc via ' + c('findOneAndUpdate') + ' + ' + c('returnDocument: \'after\'') + '.'],
  [icoUndo, '3. Failure rollback', 'If the payment service fails after stock is reserved, return the stock via compensation or a transaction.'],
], 3, { fs: 19 })}
${box('4. Attach proof to the Pull Request', 'Write a script with <b>50 parallel buyers</b> hitting a test product with <b>stock 10</b>, asserting <b>exactly 10 orders</b>. That script in the PR is worth more than any verbal explanation.', 'xanh')}`,
  },

  {
    t: 'What interviewers ask: 5 core patterns',
    body: `
${bang(
  ['Interview question', 'MongoDB pattern', 'Key caveat'],
  [
    ['Prevent overselling?', 'Conditional ' + c('updateOne({ stock: { $gte: q } }, { $inc: { stock: -q } })') + ', check ' + c('modifiedCount'), 'Multi-doc orders need compensation or a tx'],
    ['Sequential IDs?', 'Counter doc + ' + c('findOneAndUpdate') + ' (' + c('$inc') + ', ' + c('upsert') + ', ' + c('returnDocument: \'after\'') + ')', 'Single hot doc; failed inserts leave gaps'],
    ['findOneAndUpdate vs updateOne?', 'Same atomic write; ' + c('findOneAndUpdate') + ' also returns the doc', 'Default returns doc <b>before</b> change'],
    ['Simple job queue?', c('findOneAndUpdate') + ' on waiting status, ' + c('sort') + ' by time, set worker + ' + c('leaseUntil'), 'Re-claim expired leases; Redis/Kafka at scale'],
    ['Soft delete trade-offs?', 'Set ' + c('deletedAt') + ' / ' + c('deletedBy') + ' for audit & undo; filter ' + c('deletedAt: null'), 'Every query + partial unique indexes must know'],
  ],
  { crit: true, co: 18 }
)}
${box('Interview tip', 'Explain the <b>mechanism</b> — single-document atomicity, precondition in the filter, document lock — not just the method name.', 'lam')}`,
  },

  {
    t: 'Practice (1/2): stock & job queue leases',
    body: `
${box('Task 1 — Buy 2 units at a time (start stock: 5)', 'Edit ' + c('_demo/giu-cho.js') + ' to buy <b>2</b> units per click. <b>Answer:</b> filter ' + c('stock: { $gte: 2 }') + ', update ' + c('$inc: { stock: -2 }') + ' → <b>exactly 2 sales, final stock 1</b> (3rd request sees 1 &lt; 2 and matches nothing).', 'xanh')}
<p style="font-size:20px;margin:0"><b>Task 2 — Lease recovery (30s):</b> claim either a waiting job or a job whose ${c('leaseUntil')} has expired:</p>
${mongosh(
`db.viec.findOneAndUpdate(
  { $or: [
    { trangThai: 'CHO' },
    { trangThai: 'DANG_LAM', leaseUntil: { $lt: new Date() } }
  ]},
  { $set: { trangThai: 'DANG_LAM', nguoiLam: 'worker-A',
            leaseUntil: new Date(Date.now() + 30000) } },
  { sort: { taoLuc: 1 }, returnDocument: 'after' }
)`, { sm: true, hl: [4, 7] })}
${box('Finish safely', 'When done, set ' + c('trangThai: \'XONG\'') + ' with a filter on your own ' + c('nguoiLam') + ', so a slow worker whose lease expired cannot mark another worker’s job as done.', 'lam')}`,
  },

  {
    t: 'Practice (2/2): bulkWrite price sync',
    body: `
<p style="font-size:20px;margin:0"><b>Task 3:</b> Given an imported list of ${c('{ sku, price }')}, update prices of existing products and insert missing ones with ${c('stock: 0')} — <b>without</b> touching existing stock:</p>
${mongosh(
`db.sp.bulkWrite(
  list.map(({ sku, price }) => ({
    updateOne: {
      filter: { _id: sku },
      update: { $set: { price: Decimal128(String(price)) },
                $setOnInsert: { stock: 0 } },
      upsert: true
    }
  })),
  { ordered: false }
);`, { sm: true, hl: [5, 6, 7, 10] })}
${two(
  box('New docs only', c('$setOnInsert') + ' applies ' + c('stock: 0') + ' <b>only</b> when upsert inserts a brand-new document — existing products keep their current stock.', 'xanh'),
  box('Done when…', 'You can explain, using the words <b>filter</b> and <b>atomic</b>, why the atomic stock update can never sell a 6th unit.', 'lam')
)}`,
  },

  {
    t: 'Check yourself',
    to: true,
    giua: true,
    body: `
<ol>
<li>Why does ${c("db.sp.deleteMany({ categry: 'accessory' })")} return no error — and what two habits guard manual deletes in production?</li>
<li>Your invoice counter uses ${c('findOneAndUpdate')} + ${c('$inc')}, yet two invoices printed the same number. Which option did you forget?</li>
<li>In ${c('bulkWrite')}, op 1 fails with a duplicate ${c('_id')}. What happens to ops 0, 2 and 3 under ${c('ordered: true')} vs ${c('ordered: false')}?</li>
</ol>
${box('Answers', '1) No doc has field ' + c('categry') + ', so ' + c('deletedCount') + ' is 0 silently — always check ' + c('deletedCount') + ' and run ' + c('countDocuments(filter)') + ' first. 2) ' + c("returnDocument: 'after'") + ' (default returns the doc before increment). 3) Neither rolls back op 0; ' + c('ordered: true') + ' skips 2 &amp; 3, while ' + c('ordered: false') + ' runs 2 &amp; 3 and reports index 1 in ' + c('writeErrors') + '.', 'xanh')}`,
  },

  {
    t: 'Summary & key terms',
    body: `
<div style="display:flex;flex-wrap:wrap;gap:8px">
  ${kw('deletedCount', 'always check it')}
  ${kw('findOneAndUpdate', 'atomic + returns doc')}
  ${kw('Conditional update', 'precondition in filter')}
  ${kw('Race condition', 'check-then-act gap')}
  ${kw('bulkWrite', 'mixed batch, no rollback')}
  ${kw('Soft delete', 'deletedAt + filter')}
</div>
<ul style="font-size:21px">
<li>Check ${c('deletedCount')}; count before a manual ${c('deleteMany')}; use ${c('drop()')} to empty a collection.</li>
<li>${c('findOneAndUpdate')} + ${c('$inc')} + ${c("returnDocument: 'after'")} = unique sequential numbers.</li>
<li>Put the precondition in the filter: atomic sold <b>exactly 5</b>, naive sold <b>more than it had</b>.</li>
<li>${c('findOneAndUpdate')} + ${c('sort')} + ${c('leaseUntil')} = safe job queue; ${c('bulkWrite')} batches mixed writes.</li>
<li>Race conditions are real attacks (<b>Starbucks 2015</b>), not theory; rate limits do not fix them.</li>
</ul>
${box('Next step', 'Apply conditional stock reservation, atomic counters and ' + c('bulkWrite') + ' stock rollback in the <b>Chapter 2 Lab</b> — and see multi-document transactions in <b>Chapter 6</b>.', 'lam')}`,
  },
]);
