/**
 * mgo-02-3 — MongoDB · Chapter 2 · Lesson 2.3 "Arrays and embedded documents: dot notation and $elemMatch".
 * Nguồn: ngu-canh/bai-web.html (output mongosh chạy thật trên MongoDB 8.0 / ctshop & ch2).
 */
import {
  lamDeck, mongosh, term, runMongo, tbl, bang, two, cot, box, steps, icards, iconSvg, vsd, c,
} from './_mgo-chung.mjs';

export const deck = {
  key: 'mgo-02-3',
  code: 'MGO 2.3',
  title: 'Arrays and embedded documents',
  sub: 'dot notation · $elemMatch · $all · $size · positional $',
};

const runBox = (src, out, o = {}) => `<div>${runMongo(src, out, o)}</div>`;

/* SVG #1 — Everyday example: shopping receipt vs naive query vs $elemMatch. */
const receiptSvg = () => `<svg viewBox="0 0 1110 286" width="1110" height="286" font-family="Arial">
  <defs>
    <marker id="m-rcpt-r" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#c0392b"/></marker>
    <marker id="m-rcpt-g" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#2f7d4f"/></marker>
  </defs>
  <!-- Left: receipt card -->
  <rect x="8" y="8" width="468" height="270" rx="12" fill="#fffaf5" stroke="#b85a2b" stroke-width="3"/>
  <rect x="8" y="8" width="468" height="44" rx="10" fill="#b85a2b"/>
  <text x="242" y="37" text-anchor="middle" font-size="21" font-weight="800" fill="#fff">SHOPPING RECEIPT #1</text>

  <rect x="24" y="66" width="436" height="62" rx="8" fill="#eef4fa" stroke="#336791" stroke-width="2"/>
  <text x="38" y="92" font-size="19" font-weight="700" fill="#245077">Line 1: Laptop (qty 1)</text>
  <text x="446" y="92" text-anchor="end" font-size="19" font-weight="800" fill="#245077">19,000,000</text>
  <text x="38" y="117" font-size="16" fill="#1f7a45" font-weight="700">price ≥ 10M ✓</text>
  <text x="210" y="117" font-size="16" fill="#c0392b" font-weight="700">qty ≥ 3 ✗ (only 1)</text>

  <rect x="24" y="140" width="436" height="62" rx="8" fill="#fff3c4" stroke="#e08a1e" stroke-width="2"/>
  <text x="38" y="166" font-size="19" font-weight="700" fill="#9a4a12">Line 2: Cable pack (qty 3)</text>
  <text x="446" y="166" text-anchor="end" font-size="19" font-weight="800" fill="#9a4a12">610,000</text>
  <text x="38" y="191" font-size="16" fill="#c0392b" font-weight="700">price ≥ 10M ✗</text>
  <text x="210" y="191" font-size="16" fill="#1f7a45" font-weight="700">qty ≥ 3 ✓</text>

  <text x="242" y="232" text-anchor="middle" font-size="17" font-weight="700" fill="#404040">Manager asks: "bulk laptop purchases"</text>
  <text x="242" y="258" text-anchor="middle" font-size="17" fill="#555">One item with price ≥ 10M AND qty ≥ 3?</text>

  <!-- Arrows -->
  <path d="M478,96 L536,74" stroke="#c0392b" stroke-width="3.5" marker-end="url(#m-rcpt-r)"/>
  <path d="M478,176 L536,208" stroke="#2f7d4f" stroke-width="3.5" marker-end="url(#m-rcpt-g)"/>

  <!-- Right top: naive query -->
  <rect x="544" y="8" width="558" height="126" rx="12" fill="#fdf0ee" stroke="#c0392b" stroke-width="2.5"/>
  <text x="564" y="38" font-size="20" font-weight="800" fill="#a52a1d">✗ Two separate checks (dot notation)</text>
  <text x="564" y="68" font-size="18" fill="#333">Has any line ≥ 10M?  <tspan font-weight="700" fill="#1f7a45">YES</tspan> (Line 1)</text>
  <text x="564" y="94" font-size="18" fill="#333">Has any line qty ≥ 3? <tspan font-weight="700" fill="#1f7a45">YES</tspan> (Line 2)</text>
  <text x="564" y="121" font-size="18" font-weight="800" fill="#c0392b">→ Counts Receipt #1 — WRONG report!</text>

  <!-- Right bottom: human / $elemMatch -->
  <rect x="544" y="152" width="558" height="126" rx="12" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="564" y="182" font-size="20" font-weight="800" fill="#1f6b40">✓ Human / $elemMatch (same line)</text>
  <text x="564" y="212" font-size="18" fill="#333">Line 1: ≥ 10M ✓ and qty ≥ 3 ✗ → <tspan font-weight="700" fill="#c0392b">NO</tspan></text>
  <text x="564" y="238" font-size="18" fill="#333">Line 2: ≥ 10M ✗ and qty ≥ 3 ✓ → <tspan font-weight="700" fill="#c0392b">NO</tspan></text>
  <text x="564" y="265" font-size="18" font-weight="800" fill="#1f6b40">→ Skips Receipt #1 — RIGHT answer!</text>
</svg>`;

/* SVG #2 — How dot notation probes every element in an array. */
const dotProbeSvg = () => `<svg viewBox="0 0 430 170" width="430" height="170" font-family="Arial">
  <defs>
    <marker id="m-dot" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#e08a1e"/></marker>
  </defs>
  <rect x="4" y="4" width="422" height="40" rx="9" fill="#fff7ef" stroke="#e08a1e" stroke-width="2.5"/>
  <text x="215" y="30" text-anchor="middle" font-size="18" font-weight="800" fill="#b85a2b" font-family="Menlo,monospace">'items.productId': 'SP001'</text>

  <line x1="115" y1="44" x2="72" y2="82" stroke="#e08a1e" stroke-width="2.5" stroke-dasharray="5 4" marker-end="url(#m-dot)"/>
  <line x1="215" y1="44" x2="215" y2="82" stroke="#e08a1e" stroke-width="2.5" stroke-dasharray="5 4" marker-end="url(#m-dot)"/>
  <line x1="315" y1="44" x2="358" y2="82" stroke="#e08a1e" stroke-width="2.5" stroke-dasharray="5 4" marker-end="url(#m-dot)"/>

  <rect x="8" y="88" width="128" height="52" rx="8" fill="#eef4fa" stroke="#336791" stroke-width="2"/>
  <text x="72" y="110" text-anchor="middle" font-size="16" font-weight="700" fill="#245077">items[0]</text>
  <text x="72" y="131" text-anchor="middle" font-size="16" fill="#555" font-family="Menlo,monospace">SP044 ✗</text>

  <rect x="151" y="88" width="128" height="52" rx="8" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="215" y="110" text-anchor="middle" font-size="16" font-weight="700" fill="#1f6b40">items[1]</text>
  <text x="215" y="131" text-anchor="middle" font-size="16" font-weight="800" fill="#1f6b40" font-family="Menlo,monospace">SP001 ✓</text>

  <rect x="294" y="88" width="128" height="52" rx="8" fill="#eef4fa" stroke="#336791" stroke-width="2"/>
  <text x="358" y="110" text-anchor="middle" font-size="16" font-weight="700" fill="#245077">items[2]</text>
  <text x="358" y="131" text-anchor="middle" font-size="16" fill="#555" font-family="Menlo,monospace">SP022 ✗</text>

  <text x="215" y="163" text-anchor="middle" font-size="16" font-weight="700" fill="#1f6b40">Any element matches → order is returned</text>
</svg>`;

/* SVG #3 — Two-element trap vs $elemMatch visual comparison. */
const trapSvg = () => `<svg viewBox="0 0 1110 232" width="1110" height="232" font-family="Arial">
  <!-- Left panel: independent dot checks -->
  <rect x="6" y="6" width="536" height="220" rx="12" fill="#fdf0ee" stroke="#c0392b" stroke-width="2.5"/>
  <text x="274" y="36" text-anchor="middle" font-size="20" font-weight="800" fill="#a52a1d">Dot notation: checked separately → 357</text>

  <rect x="24" y="54" width="236" height="92" rx="9" fill="#fff" stroke="#336791" stroke-width="2"/>
  <text x="142" y="79" text-anchor="middle" font-size="17" font-weight="800" fill="#245077">items[0] (Laptop)</text>
  <text x="142" y="106" text-anchor="middle" font-size="17" font-weight="700" fill="#1f7a45">price: 19M ≥ 10M ✓</text>
  <text x="142" y="132" text-anchor="middle" font-size="17" fill="#777">qty: 1</text>

  <rect x="286" y="54" width="236" height="92" rx="9" fill="#fff" stroke="#e08a1e" stroke-width="2"/>
  <text x="404" y="79" text-anchor="middle" font-size="17" font-weight="800" fill="#9a4a12">items[1] (Course)</text>
  <text x="404" y="106" text-anchor="middle" font-size="17" fill="#777">price: 610k</text>
  <text x="404" y="132" text-anchor="middle" font-size="17" font-weight="700" fill="#1f7a45">qty: 3 ≥ 3 ✓</text>

  <text x="274" y="176" text-anchor="middle" font-size="18" font-weight="700" fill="#a52a1d">Condition A met by [0] + Condition B met by [1]</text>
  <text x="274" y="206" text-anchor="middle" font-size="17" fill="#555">Includes 153 false positives (357 − 204)</text>

  <!-- Right panel: $elemMatch -->
  <rect x="568" y="6" width="536" height="220" rx="12" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="836" y="36" text-anchor="middle" font-size="20" font-weight="800" fill="#1f6b40">$elemMatch: locked to ONE element → 204</text>

  <rect x="586" y="54" width="154" height="92" rx="9" fill="#fff" stroke="#c0392b" stroke-width="2"/>
  <text x="663" y="79" text-anchor="middle" font-size="16" font-weight="800" fill="#404040">items[0]</text>
  <text x="663" y="105" text-anchor="middle" font-size="16" fill="#555">19M ✓ · ×1 ✗</text>
  <text x="663" y="132" text-anchor="middle" font-size="16" font-weight="800" fill="#c0392b">FAILS</text>

  <rect x="758" y="54" width="154" height="92" rx="9" fill="#fff" stroke="#c0392b" stroke-width="2"/>
  <text x="835" y="79" text-anchor="middle" font-size="16" font-weight="800" fill="#404040">items[1]</text>
  <text x="835" y="105" text-anchor="middle" font-size="16" fill="#555">610k ✗ · ×3 ✓</text>
  <text x="835" y="132" text-anchor="middle" font-size="16" font-weight="800" fill="#c0392b">FAILS</text>

  <rect x="930" y="54" width="156" height="92" rx="9" fill="#e6f5ec" stroke="#2f7d4f" stroke-width="3"/>
  <text x="1008" y="79" text-anchor="middle" font-size="16" font-weight="800" fill="#1f6b40">items[k]</text>
  <text x="1008" y="105" text-anchor="middle" font-size="16" fill="#1f6b40">≥10M ✓ · ≥3 ✓</text>
  <text x="1008" y="132" text-anchor="middle" font-size="16" font-weight="800" fill="#1f6b40">MATCHES!</text>

  <text x="836" y="176" text-anchor="middle" font-size="18" font-weight="700" fill="#1f6b40">One element must satisfy ALL conditions together</text>
  <text x="836" y="206" text-anchor="middle" font-size="17" fill="#555">Only real bulk high-price orders are counted</text>
</svg>`;

/* SVG #4 — Decision tree: dot notation vs $elemMatch. */
const decideSvg = () => `<svg viewBox="0 0 1110 326" width="1110" height="326" font-family="Arial">
  <defs>
    <marker id="m-dec" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#b85a2b"/></marker>
  </defs>
  <rect x="8" y="114" width="234" height="98" rx="12" fill="#fffaf5" stroke="#b85a2b" stroke-width="3"/>
  <text x="125" y="155" text-anchor="middle" font-size="21" font-weight="800" fill="#b85a2b">Conditions on</text>
  <text x="125" y="185" text-anchor="middle" font-size="21" font-weight="800" fill="#b85a2b">an array?</text>

  <path d="M242,142 L308,52" stroke="#b85a2b" stroke-width="3" marker-end="url(#m-dec)"/>
  <path d="M242,163 L308,163" stroke="#b85a2b" stroke-width="3" marker-end="url(#m-dec)"/>
  <path d="M242,184 L308,274" stroke="#b85a2b" stroke-width="3" marker-end="url(#m-dec)"/>

  <!-- Branch 1 -->
  <rect x="314" y="10" width="332" height="84" rx="10" fill="#eef4fa" stroke="#336791" stroke-width="3"/>
  <text x="480" y="44" text-anchor="middle" font-size="21" font-weight="800" fill="#245077">One condition</text>
  <text x="480" y="73" text-anchor="middle" font-size="18" fill="#555">dot notation is fine</text>
  <text x="668" y="44" font-size="17" font-weight="700" fill="#245077" font-family="Menlo,monospace">{ 'items.productId': 'SP001' }</text>
  <text x="668" y="73" font-size="18" fill="#555">"some element has SP001"</text>

  <!-- Branch 2 -->
  <rect x="314" y="121" width="332" height="84" rx="10" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="3"/>
  <text x="480" y="155" text-anchor="middle" font-size="21" font-weight="800" fill="#1f6b40">≥ 2 on SAME element</text>
  <text x="480" y="184" text-anchor="middle" font-size="18" fill="#555">use $elemMatch</text>
  <text x="668" y="155" font-size="17" font-weight="700" fill="#1f6b40" font-family="Menlo,monospace">{ items: { $elemMatch: { … } } }</text>
  <text x="668" y="184" font-size="18" fill="#555">one element meets all conditions</text>

  <!-- Branch 3 -->
  <rect x="314" y="232" width="332" height="84" rx="10" fill="#fff7ef" stroke="#e08a1e" stroke-width="3"/>
  <text x="480" y="266" text-anchor="middle" font-size="21" font-weight="800" fill="#b85a2b">≥ 2 on DIFFERENT items</text>
  <text x="480" y="295" text-anchor="middle" font-size="18" fill="#555">dot notation + comment</text>
  <text x="668" y="266" font-size="18" font-weight="700" fill="#b85a2b">"has a laptop AND something ×3"</text>
  <text x="668" y="295" font-size="18" fill="#555">rare — write a comment saying why</text>
</svg>`;

/* SVG #5 — Array slots: why 'items.3': { $exists: true } means length >= 4. */
const sizeIdxSvg = () => `<svg viewBox="0 0 1110 182" width="1110" height="182" font-family="Arial">
  <text x="10" y="26" font-size="19" font-weight="800" fill="#404040">Array positions (0-based):</text>
  <text x="1100" y="26" text-anchor="end" font-size="18" font-weight="700" fill="#c0392b">$size takes only an exact number (no $gte)</text>

  <g font-family="Menlo,monospace">
    <rect x="10" y="42" width="150" height="66" rx="9" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
    <text x="85" y="72" text-anchor="middle" font-size="20" font-weight="800" fill="#245077">items.0</text>
    <text x="85" y="96" text-anchor="middle" font-size="16" fill="#555" font-family="Arial">1st item</text>

    <rect x="176" y="42" width="150" height="66" rx="9" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
    <text x="251" y="72" text-anchor="middle" font-size="20" font-weight="800" fill="#245077">items.1</text>
    <text x="251" y="96" text-anchor="middle" font-size="16" fill="#555" font-family="Arial">2nd item</text>

    <rect x="342" y="42" width="150" height="66" rx="9" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
    <text x="417" y="72" text-anchor="middle" font-size="20" font-weight="800" fill="#245077">items.2</text>
    <text x="417" y="96" text-anchor="middle" font-size="16" fill="#555" font-family="Arial">3rd item</text>

    <rect x="508" y="42" width="170" height="66" rx="9" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="3.5"/>
    <text x="593" y="72" text-anchor="middle" font-size="20" font-weight="800" fill="#1f6b40">items.3 ✓</text>
    <text x="593" y="96" text-anchor="middle" font-size="16" font-weight="700" fill="#1f6b40" font-family="Arial">4th item exists!</text>

    <rect x="696" y="42" width="150" height="66" rx="9" fill="#fafafa" stroke="#999" stroke-width="2" stroke-dasharray="6 4"/>
    <text x="771" y="72" text-anchor="middle" font-size="19" fill="#777">items.4 …</text>
    <text x="771" y="96" text-anchor="middle" font-size="16" fill="#777" font-family="Arial">optional</text>
  </g>

  <rect x="868" y="42" width="234" height="66" rx="9" fill="#fff7ef" stroke="#e08a1e" stroke-width="2.5"/>
  <text x="985" y="71" text-anchor="middle" font-size="19" font-weight="800" fill="#b85a2b">484 orders</text>
  <text x="985" y="96" text-anchor="middle" font-size="16" fill="#555">same as $expr (2.2)</text>

  <path d="M10,122 L10,134 L678,134 L678,122" fill="none" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="344" y="164" text-anchor="middle" font-size="19" font-weight="700" fill="#1f6b40">Index (N − 1) exists  ⇔  array has at least N elements</text>
</svg>`;

/* SVG #6 — Embedded document field-order sensitivity vs dot notation. */
const embedOrderSvg = () => `<svg viewBox="0 0 1110 248" width="1110" height="248" font-family="Arial">
  <!-- Left: two stored documents -->
  <rect x="6" y="6" width="526" height="236" rx="12" fill="#fffaf5" stroke="#b85a2b" stroke-width="2.5"/>
  <text x="269" y="36" text-anchor="middle" font-size="20" font-weight="800" fill="#b85a2b">Two documents in db.addr (same data)</text>

  <rect x="22" y="52" width="494" height="54" rx="8" fill="#eef4fa" stroke="#336791" stroke-width="2"/>
  <text x="34" y="85" font-size="16" font-weight="700" fill="#245077" font-family="Menlo,monospace">_id:1 → { phuong: 'Bến Nghé', tinh: 'TP.HCM' }</text>

  <rect x="22" y="118" width="494" height="54" rx="8" fill="#fff3c4" stroke="#e08a1e" stroke-width="2"/>
  <text x="34" y="151" font-size="16" font-weight="700" fill="#9a4a12" font-family="Menlo,monospace">_id:2 → { tinh: 'TP.HCM', phuong: 'Bến Nghé' }</text>

  <text x="269" y="200" text-anchor="middle" font-size="17" fill="#555">Different code paths write keys in different orders</text>
  <text x="269" y="225" text-anchor="middle" font-size="17" font-weight="700" fill="#404040">(Java HashMap: unordered · JS object: insertion order)</text>

  <!-- Right top: exact match warning -->
  <rect x="556" y="6" width="548" height="110" rx="12" fill="#fdf0ee" stroke="#c0392b" stroke-width="2.5"/>
  <text x="576" y="36" font-size="19" font-weight="800" fill="#a52a1d">✗ Exact match: { shipTo: { city: 'Huế' } }</text>
  <text x="576" y="66" font-size="17" fill="#333">Needs identical fields, values, AND <tspan font-weight="800" fill="#c0392b">exact key order</tspan>.</text>
  <text x="576" y="95" font-size="17" fill="#555">Add <tspan font-family="Menlo,monospace" fill="#a52a1d">district</tspan> later → count silently drops 267 → 0!</text>

  <!-- Right bottom: dot notation rule -->
  <rect x="556" y="132" width="548" height="110" rx="12" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="576" y="162" font-size="19" font-weight="800" fill="#1f6b40">✓ Dot notation: { 'shipTo.city': 'Huế' }</text>
  <text x="576" y="192" font-size="17" fill="#333">Checks named fields — ignores order &amp; extra fields.</text>
  <text x="576" y="221" font-size="18" font-weight="700" fill="#1f6b40">Always query embedded docs with dot notation.</text>
</svg>`;

/* SVG #7 — Arrays of numbers, ranges & mixed scalar/array types in db.m. */
const rangeSvg = () => `<svg viewBox="0 0 1110 166" width="1110" height="166" font-family="Arial">
  <g>
    <!-- Doc a -->
    <rect x="6" y="6" width="262" height="154" rx="10" fill="#fdf0ee" stroke="#c0392b" stroke-width="2.5"/>
    <text x="137" y="33" text-anchor="middle" font-size="19" font-weight="800" fill="#a52a1d">_id: 'a' (array)</text>
    <text x="137" y="61" text-anchor="middle" font-size="19" font-weight="800" fill="#333" font-family="Menlo,monospace">diem: [3, 9]</text>
    <text x="137" y="90" text-anchor="middle" font-size="16" fill="#555">9 &gt; 5 ✓ and 3 &lt; 7 ✓</text>
    <text x="137" y="116" text-anchor="middle" font-size="16" font-weight="700" fill="#c0392b">range dot ✓ (2 elems!)</text>
    <text x="137" y="143" text-anchor="middle" font-size="16" font-weight="700" fill="#1f6b40">$elemMatch ✗</text>

    <!-- Doc b -->
    <rect x="284" y="6" width="262" height="154" rx="10" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
    <text x="415" y="33" text-anchor="middle" font-size="19" font-weight="800" fill="#1f6b40">_id: 'b' (array)</text>
    <text x="415" y="61" text-anchor="middle" font-size="19" font-weight="800" fill="#333" font-family="Menlo,monospace">diem: […, 6, …]</text>
    <text x="415" y="90" text-anchor="middle" font-size="16" fill="#555">element 6 is in (5, 7)</text>
    <text x="415" y="116" text-anchor="middle" font-size="16" font-weight="700" fill="#1f6b40">range dot ✓ · diem:6 ✓</text>
    <text x="415" y="143" text-anchor="middle" font-size="16" font-weight="800" fill="#1f6b40">$elemMatch ✓ (ONLY b)</text>

    <!-- Doc c -->
    <rect x="562" y="6" width="262" height="154" rx="10" fill="#eef4fa" stroke="#336791" stroke-width="2"/>
    <text x="693" y="33" text-anchor="middle" font-size="19" font-weight="800" fill="#245077">_id: 'c' (array)</text>
    <text x="693" y="61" text-anchor="middle" font-size="19" font-weight="800" fill="#333" font-family="Menlo,monospace">diem: [ … ]</text>
    <text x="693" y="90" text-anchor="middle" font-size="16" fill="#555">array, no match here</text>
    <text x="693" y="116" text-anchor="middle" font-size="16" fill="#555">range ✗ · diem:6 ✗</text>
    <text x="693" y="143" text-anchor="middle" font-size="16" font-weight="700" fill="#245077">$type: 'array' ✓</text>

    <!-- Doc d -->
    <rect x="840" y="6" width="264" height="154" rx="10" fill="#fff7ef" stroke="#e08a1e" stroke-width="2.5"/>
    <text x="972" y="33" text-anchor="middle" font-size="19" font-weight="800" fill="#b85a2b">_id: 'd' (scalar!)</text>
    <text x="972" y="61" text-anchor="middle" font-size="19" font-weight="800" fill="#333" font-family="Menlo,monospace">diem: 6</text>
    <text x="972" y="90" text-anchor="middle" font-size="16" fill="#555">plain number, NOT array</text>
    <text x="972" y="116" text-anchor="middle" font-size="16" font-weight="700" fill="#b85a2b">range dot ✓ · diem:6 ✓</text>
    <text x="972" y="143" text-anchor="middle" font-size="16" font-weight="700" fill="#c0392b">$elemMatch ✗ · array ✗</text>
  </g>
</svg>`;

/* Crisp thin-stroke SVG icons for icards. */
const icoSearch = iconSvg('<circle cx="11" cy="11" r="7"/><path d="M20 20l-4-4"/><circle cx="11" cy="11" r="1.5" fill="#336791"/>', '#336791');
const icoLock = iconSvg('<rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/>', '#2f7d4f');
const icoLayers = iconSvg('<path d="M12 3l9 5-9 5-9-5 9-5z"/><path d="M3 13l9 5 9-5"/><path d="M3 17l9 5 9-5"/>', '#e08a1e');
const icoWarn = iconSvg('<path d="M12 3L2 20h20L12 3z"/><path d="M12 9v5"/><circle cx="12" cy="17" r=".8" fill="#c0392b"/>', '#c0392b');
const icoSplit = iconSvg('<path d="M6 3v12"/><circle cx="18" cy="6" r="3"/><circle cx="6" cy="18" r="3"/><path d="M18 9a9 9 0 0 1-9 9"/>', '#336791');
const icoRuler = iconSvg('<rect x="3" y="8" width="18" height="8" rx="1"/><path d="M7 8v4M11 8v3M15 8v4M19 8v3"/>', '#e08a1e');
const icoBraces = iconSvg('<path d="M8 4H6a2 2 0 0 0-2 2v4a2 2 0 0 1-2 2 2 2 0 0 1 2 2v4a2 2 0 0 0 2 2h2"/><path d="M16 4h2a2 2 0 0 1 2 2v4a2 2 0 0 0 2 2 2 2 0 0 0-2 2v4a2 2 0 0 1-2 2h-2"/>', '#2f7d4f');
const icoFilter = iconSvg('<path d="M3 5h18l-7 8v6l-4-2v-4L3 5z"/>', '#b85a2b');

export const slides = lamDeck({ chuong: 'Chapter 2 — CRUD and advanced queries', bai: '2.3' }, [
  /* 1 — Cover */
  {
    cover: true,
    t: 'Arrays &amp; embedded documents:<br>dot notation &amp; $elemMatch',
    sub: 'Querying inside nested structures — and avoiding<br>the two-element trap that breaks real reports.',
  },

  /* 2 — Learning goals */
  {
    t: 'What you will get from this lesson',
    body: `
${icards([
  [icoSearch, 'Dot notation into arrays', `Reach into nested docs (${c('shipTo.city')}) and every array element (${c('items.productId')}) — no join needed.`],
  [icoLock, 'The two-element trap &amp; $elemMatch', `Why two dot conditions match <b>different</b> elements (357 vs 204), and how ${c('$elemMatch')} locks them to one element.`],
  [icoLayers, 'Tags, $size &amp; projections', `Match plain arrays with ${c('$all')}, check “at least N items” with ${c('$exists')}, and return matching elements with ${c('$')} or ${c('$elemMatch')}.`],
  [icoWarn, 'Embedded docs &amp; mixed types', `Why whole-document equality breaks on key order or new fields, plus number ranges and consistent array types.`],
], 2, { fs: 20 })}
${box('The price of embedding', 'In Chapter 1 you put line items <b>inside</b> each order so one read returns the whole order. Now you must query inside arrays carefully — MongoDB’s generous “does any element match?” rule produces the most common wrong report in MongoDB projects.', 'lam')}`,
  },

  /* 3 — Everyday example first */
  {
    t: 'Everyday example first: the shopping receipt',
    body: `
${receiptSvg()}
<p style="font-size:22px;margin:0">A receipt with a 19M laptop (×1) and 610k cables (×3) has “something ≥ 10M” and “something ×3” — but not <b>one line</b> that is both. A human sees this instantly; a query has to be told.</p>
${two(
  box('MongoDB’s default rule', 'Array queries ask <b>“does any element match?”</b> — generous, and risky when you write two conditions.', 'do2'),
  box('What we will do', 'See the bug happen on real CT Shop data, inspect the exact false positive, then fix it with <b>$elemMatch</b>.', 'xanh'),
)}`,
  },

  /* 4 — Dot notation into arrays */
  {
    t: 'Dot notation into arrays',
    body: two(
      cot(
        runBox(
          `db.orders.findOne({ _id: 7 }, { items: 1 })`,
          `{
  _id: 7,
  items: [
    {
      productId: 'SP044',
      name: 'Khoá học trực tuyến số 16',
      price: Decimal128('900000'),
      qty: 2
    },
    ...  // + SP051 (qty 1), SP040 (qty 2),
         //   SP022 'Bàn phím cơ' (qty 2)
  ]
}`,
          { hlOut: [5] },
        ),
        box('How dot notation works', `${c("'items.productId'")} reaches into <b>every element</b> of the array: “orders where <em>some</em> item has productId SP001” — <b>71 orders</b>.`, 'lam'),
      ),
      cot(
        runBox(
          `db.orders.countDocuments(\n  { 'items.productId': 'SP001' }\n)`,
          `71`,
        ),
        dotProbeSvg(),
        box('Everyday power', `No join, no unwind. Same syntax reaches ${c('shipTo.city')} and ${c('items.price')}.`, 'xanh'),
      ),
      'r64',
    ),
  },

  /* 5 — The two-element trap */
  {
    t: 'The two-element trap: 357 vs 204',
    body: `
${two(
  runBox(
    `// Two separate dot conditions
db.orders.countDocuments({
  'items.qty': { $gte: 3 },
  'items.price': { $gte: Decimal128('10000000') }
})`,
    `357`,
    { hl: [3, 4], hlOut: [1] },
  ),
  runBox(
    `// Both conditions on ONE element
db.orders.countDocuments({
  items: { $elemMatch: {
    qty: { $gte: 3 },
    price: { $gte: Decimal128('10000000') }
  } }
})`,
    `204`,
    { hl: [3], hlOut: [1] },
  ),
)}
${trapSvg()}`,
  },

  /* 6 — Catching a false positive: Order 1 */
  {
    t: 'Proof on real data: Order 1',
    body: `
${mongosh(`db.orders.findOne({
  'items.qty': { $gte: 3 }, 'items.price': { $gte: Decimal128('10000000') },
  items: { $not: { $elemMatch: { qty: { $gte: 3 }, price: { $gte: Decimal128('10000000') } } } }
}, { 'items.name': 1, 'items.price': 1, 'items.qty': 1 })`, { sm: true, hl: [3] })}
${two(
  term(`{
  _id: 1,
  items: [
    { name: 'Laptop Lập Trình 15',
      price: Decimal128('19008000'), qty: 1 },
    { name: 'Khoá học trực tuyến số 14',
      price: Decimal128('610000'), qty: 3 },
    { name: 'Laptop Văn Phòng 14',
      price: Decimal128('11808000'), qty: 2 },
    { name: 'Laptop Doanh Nhân 14',
      price: Decimal128('23616000'), qty: 1 }
  ]
}`, { sm: true, hl: [5, 7] }),
  cot(
    tbl(
      ['Order 1 item', 'Price', 'Qty'],
      [
        ['Laptop Lập Trình 15', '19,008,000', '1'],
        ['Khoá học số 14', '610,000', '3'],
        ['Laptop Văn Phòng 14', '11,808,000', '2'],
        ['Laptop Doanh Nhân 14', '23,616,000', '1'],
      ],
      { cap: 'Two different items satisfied the query', o: [[0, 1], [1, 2], [2, 1], [3, 1]] },
    ),
    box('153 false positives', 'The cheap course gave <b>qty: 3</b>; the laptops gave <b>price ≥ 10M</b>. <b>357 − 204 = 153</b> orders like this would corrupt a “bulk laptop” report.', 'do2'),
  ),
)}`,
  },

  /* 7 — Decision rule */
  {
    t: 'Rule of thumb: dot notation vs $elemMatch',
    body: `
${decideSvg()}
${box('Code-review checklist', `Whenever you see <b>two keys sharing the same array prefix</b> (like ${c('items.qty')} and ${c('items.price')}), stop and decide: same element (${c('$elemMatch')}) or intentionally different elements?`, 'lam')}`,
  },

  /* 8 — Same trap on product variants */
  {
    t: 'Same trap on product variants',
    body: `
${runBox(
  `db.products.find({ 'variants.size': 'M', 'variants.stock': { $lt: 10 } }, { _id: 1 }).toArray()`,
  `[ { _id: 'SP017' }, { _id: 'SP018' }, { _id: 'SP020' } ]`,
  { hlOut: [1] },
)}
${runBox(
  `db.products.find({ variants: { $elemMatch: { size: 'M', stock: { $lt: 10 } } } }, { _id: 1 }).toArray()`,
  `[ { _id: 'SP017' } ]`,
  { hlOut: [1] },
)}
${vsd(
  `<p style="font-size:20px;margin:0"><b>3 shirts matched</b> — SP017, SP018, SP020</p>
<p style="font-size:19px;margin:6px 0 0">SP018 matched because size <b>S</b> has stock 2; SP020 because <b>L &amp; XL</b> are low. A restocking email orders the <b>wrong sizes</b>.</p>`,
  `<p style="font-size:20px;margin:0"><b>Only SP017 matched</b></p>
<p style="font-size:19px;margin:6px 0 0">${c('$elemMatch')} checks ${c("size: 'M'")} and ${c('stock < 10')} on the <b>same variant</b> — only shirts whose size M is actually low.</p>`,
  '✗ Dot notation — wrong restock list',
  '✓ $elemMatch — accurate restock list',
)}`,
  },

  /* 9 — Arrays of plain values: tags */
  {
    t: 'Arrays of plain values: tags &amp; $all',
    body: `
${two(
  runBox(
    `db.products.find(
  { category: 'book' },
  { name: 1, tags: 1, _id: 0 }
).limit(3).toArray()`,
    `[
  { name: 'Clean Code',
    tags: [ 'career', 'advanced' ] },
  { name: 'Designing Data-Intensive Applications',
    tags: [ 'database', 'beginner' ] },
  { name: 'MongoDB: The Definitive Guide',
    tags: [ 'backend', 'advanced' ] }
]`,
  ),
  cot(
    runBox(
      `db.products.countDocuments({ tags: 'database' })`,
      `3`,
    ),
    runBox(
      `db.products.countDocuments({
  tags: { $all: ['database', 'advanced'] }
})`,
      `1`,
      { hl: [2] },
    ),
  ),
)}
${bang(
  ['Query', 'Meaning', 'Note'],
  [
    [c("{ tags: 'database' }"), 'Array <b>contains</b> this value', 'Everyday single-tag filter'],
    [c("{ tags: { $all: ['database', 'advanced'] } }"), 'Contains <b>all</b> listed values, <b>any order</b>', 'Multi-tag AND filter'],
    [c("{ tags: ['database', 'beginner'] }"), 'Array is <b>exact list in exact order</b>', '<span class="do">Almost never what you want</span>'],
  ],
  { crit: true, co: 18 },
)}`,
  },

  /* 10 — Array size */
  {
    t: 'Array size: $size vs $exists',
    body: `
${two(
  cot(
    runBox(`db.orders.countDocuments({ items: { $size: 4 } })`, `484`),
    runBox(
      `db.orders.countDocuments({\n  items: { $size: { $gte: 4 } }\n})`,
      `MongoServerError: Failed to parse $size.\nExpected a number in: $size: { $gte: 4 }`,
      { hlOut: [1, 2] },
    ),
  ),
  cot(
    runBox(
      `db.orders.countDocuments({\n  'items.3': { $exists: true }\n})`,
      `484`,
      { hl: [2], hlOut: [1] },
    ),
    box('Filter or sort by length often?', `Store an ${c('itemCount')} field, keep it updated in the same write that changes ${c('items')} (Lesson 2.4), and <b>index it</b>.`, 'xanh'),
  ),
)}
${sizeIdxSvg()}`,
  },

  /* 11 — Returning only matching elements (1/2): positional $ */
  {
    t: 'Returning only matching elements: positional $',
    body: `
${runBox(
  `db.orders.find(
  { 'items.productId': 'SP001' }, { 'items.$': 1 }
).limit(2).toArray()`,
  `[
  { _id: 51,
    items: [ { productId: 'SP001', name: 'Laptop Học Tập 14',
               price: Decimal128('9504000'), qty: 1 } ] },
  { _id: 60,
    items: [ { productId: 'SP001', name: 'Laptop Học Tập 14',
               price: Decimal128('9504000'), qty: 3 } ] }
]`,
  { hl: [2], hlOut: [3, 4, 6, 7] },
)}
${two(
  box('What positional $ does', `${c("'items.$': 1")} returns only the <b>first element</b> that matched the query — here the SP001 line, not all four lines of the order.`, 'lam'),
  box('Limit to remember', `Positional ${c('$')} needs the array in the query filter and returns <b>at most one</b> element per document.`, ''),
)}`,
  },

  /* 12 — Returning only matching elements (2/2): $elemMatch projection */
  {
    t: 'Projection with $elemMatch — and getting all matches',
    body: `
${runBox(
  `db.products.find(
  { category: 'shirt' },
  { name: 1, variants: { $elemMatch: { stock: { $lt: 5 } } } }
).toArray()`,
  `[
  { _id: 'SP017', name: 'Áo thun CT' },
  { _id: 'SP018', name: 'Áo hoodie CT',
    variants: [ { size: 'S', color: 'xanh', stock: 2 } ] },
  { _id: 'SP019', name: 'Áo polo CT' },
  { _id: 'SP020', name: 'Áo khoác gió CT',
    variants: [ { size: 'L', color: 'đen', stock: 4 } ] }
]`,
  { hl: [3], hlOut: [4, 7] },
)}
${bang(
  ['Form', 'Condition lives in', 'Elements returned', 'When none match'],
  [
    [c("'items.$': 1"), 'Query filter', '<b>First</b> match (max 1)', 'Document not returned'],
    [c('variants: { $elemMatch }'), 'Projection itself', '<b>First</b> match (max 1)', 'Field omitted (SP017, SP019)'],
    [c('$filter') + ' (Chapter 5)', 'Aggregation stage', '<b>All</b> matching elements', 'Empty array ' + c('[]')],
  ],
  { crit: true, co: 18 },
)}`,
  },

  /* 13 — Embedded documents: compare fields, not whole documents */
  {
    t: 'Embedded documents: compare fields, not whole docs',
    body: `
${two(
  runBox(
    `// Exact match: only _id 1 has keys in this order
db.addr.find(
  { diaChi: { phuong: 'Bến Nghé', tinh: 'TP.HCM' } },
  { _id: 1 }
).toArray()`,
    `[ { _id: 1 } ]`,
    { hl: [3], hlOut: [1] },
  ),
  runBox(
    `// Dot notation: finds BOTH documents
db.addr.find(
  { 'diaChi.phuong': 'Bến Nghé',
    'diaChi.tinh': 'TP.HCM' },
  { _id: 1 }
).toArray()`,
    `[ { _id: 1 }, { _id: 2 } ]`,
    { hl: [3, 4], hlOut: [1] },
  ),
)}
${embedOrderSvg()}`,
  },

  /* 14 — Arrays of numbers, ranges & mixed types */
  {
    t: 'Arrays of numbers, ranges &amp; mixed types',
    body: `
${rangeSvg()}
${two(
  runBox(
    `db.m.find({ diem: { $gt: 5, $lt: 7 } },
  { _id: 1 }).toArray()
db.m.find({ diem: { $elemMatch: { $gt: 5, $lt: 7 } } },
  { _id: 1 }).toArray()`,
    `[ { _id: 'a' }, { _id: 'b' }, { _id: 'd' } ]
[ { _id: 'b' } ]`,
    { hlOut: [1, 2] },
  ),
  runBox(
    `db.m.find({ diem: 6 }, { _id: 1 }).toArray()
db.m.find({ diem: { $type: 'array' } },
  { _id: 1 }).toArray()`,
    `[ { _id: 'b' }, { _id: 'd' } ]
[ { _id: 'a' }, { _id: 'b' }, { _id: 'c' } ]`,
    { hlOut: [1] },
  ),
)}
${box('Keep field types consistent', `Storing a number in one doc and an array in another is legal in MongoDB — and a constant source of surprises. Enforce ${c("bsonType: 'array'")} in a schema validator so an array field is an array everywhere.`, 'do2')}`,
  },

  /* 15 — Pitfall & At work */
  {
    t: 'At work: the promotion that paid out twice as much',
    body: `
${box('The “add one more condition” trap', `A report starts as ${c("{ 'items.productId': 'SP001' }")}. A week later someone adds ${c("'items.qty': { $gte: 3 }")}. The numbers look plausible, so nobody notices it now matches <b>two separate lines</b>.`, 'do2')}
${vsd(
  `${mongosh(`{ 'items.category': 'laptop',
  'items.qty': { $gte: 3 } }`, { sm: true })}
<p style="font-size:19px;margin:8px 0 0">Promo: <b>“buy ≥ 3 laptops, get a free mouse.”</b> Buyers with <b>1 laptop + 3 USB cables</b> qualified — the warehouse shipped nearly <b>2×</b> the expected mice.</p>`,
  `${mongosh(`{ items: { $elemMatch: {
    category: 'laptop', qty: { $gte: 3 } } } }`, { sm: true })}
<p style="font-size:19px;margin:8px 0 0">The fix was one operator (${c('$elemMatch')}). The real lesson: a <b>negative fixture</b> with the laptop and ×3 item on <em>different lines</em> was missing from tests.</p>`,
  '✗ Production bug — dot notation',
  '✓ Post-mortem fix + fixture rule',
)}
${box('Habit to adopt', 'Whenever you write an array query, add a test fixture where the two conditions live on <b>different elements</b> and assert it does <b>not</b> match.', 'xanh')}`,
  },

  /* 16 — Interview questions */
  {
    t: 'What an interviewer will ask',
    body: `
<p style="font-size:22px;margin:0">Four classic MongoDB array questions — and the crisp answers interviewers listen for:</p>
${icards([
  [icoSplit, `${c("'a.x':1, 'a.y':2")} vs ${c('$elemMatch')}?`, 'The first can be satisfied by <b>two different elements</b>; the second requires <b>one element</b> with both.'],
  [icoRuler, 'Array has at least N elements?', `Use ${c("{ 'arr.(N-1)': { $exists: true } }")} or maintain an indexed counter field. ${c('$size')} is <b>exact-only</b>.`],
  [icoBraces, 'Why not match embedded docs directly?', 'Whole-document equality depends on <b>all fields and exact key order</b>. Dot notation stays robust as schemas evolve.'],
  [icoFilter, 'Return only matching array elements?', `${c('$')} or ${c('$elemMatch')} projection returns the <b>first</b> match; ${c('$filter')} in aggregation (Ch. 5) returns <b>all</b> matches.`],
], 2, { fs: 20 })}
${box('Stand out in the interview', `Mention the <b>“two different lines” negative test fixture</b> when explaining ${c('$elemMatch')} — it proves you think like someone who has run reports in production.`, 'lam')}`,
  },

  /* 17 — Practice */
  {
    t: 'Practice on CT Shop (30 minutes)',
    body: `
${steps([
  `<b>Books bought ×2 or more:</b> order items lack ${c('category')} — fetch book IDs from ${c('db.products')} and use ${c('$in')} inside ${c('$elemMatch')}.`,
  `<b>Order 7 items ≥ 700,000:</b> project with ${c("'items.$'")} and with ${c('$elemMatch')}. Why do both show only 1 item when 2 qualify (900k &amp; 790k)?`,
  `<b>Two-line fixture in ${c('ch2')}:</b> insert Order A (${c('price: 15000000, qty: 3')}) and Order B (${c('15000000 ×1')} + ${c('500000 ×3')}); prove only ${c('$elemMatch')} separates them.`,
])}
${box('Suggested answers', `<p style="font-size:18px;margin:0"><b>1)</b> ${c("const sach = db.products.distinct('_id', { category: 'book' });")} then<br>${c('db.orders.countDocuments({ items: { $elemMatch: { productId: { $in: sach }, qty: { $gte: 2 } } } })')}.</p>
<p style="font-size:18px;margin:6px 0 0"><b>2)</b> Both ${c('$')} and ${c('$elemMatch')} return only the <b>first</b> matching element (the 900,000 course); use ${c('$filter')} (Ch. 5) for all matches.</p>
<p style="font-size:18px;margin:6px 0 0"><b>3)</b> Dot notation returns both A &amp; B; ${c('$elemMatch')} returns only A. <b>Done when:</b> you can spot a two-element trap without running the query.</p>`, 'xanh')}`,
  },

  /* 18 — Check yourself */
  {
    t: 'Check yourself',
    to: true,
    giua: true,
    body: `
<ol>
<li>Why did two dot conditions on ${c('items.qty')} and ${c('items.price')} count <b>357</b> orders instead of <b>204</b>?</li>
<li>Why does ${c('{ items: { $size: { $gte: 4 } } }')} fail — and how do you ask for “at least 4 items”?</li>
<li>Why can ${c("{ shipTo: { city: 'Huế' } }")} silently drop from 267 to <b>0</b> next month?</li>
</ol>
${box('Answers', `<p style="font-size:20px;margin:0"><b>1)</b> Each dot condition scans the array independently, so 153 orders matched via two different items — use ${c('$elemMatch')}.</p>
<p style="font-size:20px;margin:6px 0 0"><b>2)</b> ${c('$size')} takes an exact integer only; use ${c("{ 'items.3': { $exists: true } }")} or an indexed ${c('itemCount')}.</p>
<p style="font-size:20px;margin:6px 0 0"><b>3)</b> Exact match checks all fields &amp; key order; adding ${c('district')} breaks it — use ${c("'shipTo.city'")}.</p>`, 'xanh')}`,
  },

  /* 19 — Key terms */
  {
    t: 'Key terms at a glance',
    body: `
${bang(
  ['Term', 'What it means'],
  [
    ['Dot notation', `${c("'a.b'")} reaches into embedded documents and into every element of arrays.`],
    [c('$elemMatch'), 'One array element must satisfy all listed conditions (query); return first such element (projection).'],
    [c('$all'), 'The array contains every listed value, in any order.'],
    [c('$size'), 'The array has <b>exactly</b> N elements (no ranges).'],
    ['Positional ' + c('$'), `${c("'arr.$'")}: return only the <b>first</b> element that matched the query filter.`],
    ['Exact embedded match', `${c('{ f: { … } }')}: the whole embedded document must be identical, <b>field order included</b>.`],
  ],
  { crit: true, co: 20 },
)}
${box('Remember', `If a field is an array, keep it an array in every document (${c("bsonType: 'array'")}) so range and equality queries never surprise you.`, 'lam')}`,
  },

  /* 20 — Summary */
  {
    t: 'Summary',
    to: true,
    giua: true,
    body: `
<ul>
<li>Array conditions are checked <b>per condition</b>: two conditions can match <b>two different elements</b></li>
<li>Same element ⇒ <b>${c('$elemMatch')}</b> — on CT Shop: <span class="do">357 wrong</span> vs <span class="xanh">204 right</span></li>
<li><b>${c('$size')}</b> is exact-only — use ${c("'arr.N': { $exists: true }")} for “at least N+1” (or an indexed counter)</li>
<li>Query embedded documents with <b>dot notation</b>, never whole-document equality</li>
<li>Keep field types consistent and test array queries with a <b>“two different lines”</b> fixture</li>
</ul>
${box('Next &amp; Practice', `Next: <b>Lesson 2.4</b> — updating documents &amp; arrays (including keeping ${c('itemCount')} in sync). Practice on <b>cuongthai.com/code-lab</b>.`, 'lam')}`,
  },
]);
