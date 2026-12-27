/**
 * mgo-03-6 — MongoDB · Chapter 3 · Lesson 3.6 "Lab: design the CT Shop schema from user stories" (slide EN).
 * Source: ngu-canh/bai-web.html (Chapter 3 Lab — CT Shop schema design, MongoDB 8.0 real outputs).
 */
import { lamDeck, runMongo, bang, two, cot, box, steps, cards, icards, iconSvg, flow, vsd, c } from './_mgo-chung.mjs';

export const deck = {
  key: 'mgo-03-6',
  code: 'MGO 3.6',
  title: 'Lab: design the CT Shop schema from user stories',
  sub: '6 user stories · workload & patterns · validators · atomic guards · design defence',
};

/* SVG 1 — Everyday analogy: from user stories to collections. */
const analogySvg = () => `<svg viewBox="0 0 1110 270" width="1110" height="270" font-family="Arial">
  <defs><marker id="mA" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#b85a2b"/></marker></defs>
  <rect x="10" y="10" width="320" height="250" rx="14" fill="#eef4fa" stroke="#336791" stroke-width="3"/>
  <text x="170" y="45" text-anchor="middle" font-size="22" font-weight="800" fill="#245077">1. User Stories</text>
  <rect x="28" y="64" width="284" height="50" rx="9" fill="#fff" stroke="#336791" stroke-width="2"/>
  <text x="170" y="95" text-anchor="middle" font-size="17" font-weight="700" fill="#333">Shopper: 60% read traffic</text>
  <rect x="28" y="128" width="284" height="50" rx="9" fill="#fff" stroke="#336791" stroke-width="2"/>
  <text x="170" y="159" text-anchor="middle" font-size="17" font-weight="700" fill="#333">Customer: ≤ 50 wishlist</text>
  <rect x="28" y="192" width="284" height="50" rx="9" fill="#fff" stroke="#336791" stroke-width="2"/>
  <text x="170" y="223" text-anchor="middle" font-size="17" font-weight="700" fill="#333">Staff &amp; Owner: safe writes</text>

  <line x1="336" y1="135" x2="392" y2="135" stroke="#b85a2b" stroke-width="4" marker-end="url(#mA)"/>

  <rect x="400" y="10" width="310" height="250" rx="14" fill="#fff7ef" stroke="#e08a1e" stroke-width="3"/>
  <text x="555" y="45" text-anchor="middle" font-size="22" font-weight="800" fill="#b85a2b">2. Design Rules</text>
  <rect x="418" y="64" width="274" height="50" rx="9" fill="#fff" stroke="#e08a1e" stroke-width="2"/>
  <text x="555" y="95" text-anchor="middle" font-size="17" font-weight="700" fill="#333">Embed if bounded (≤ 50)</text>
  <rect x="418" y="128" width="274" height="50" rx="9" fill="#fff" stroke="#e08a1e" stroke-width="2"/>
  <text x="555" y="159" text-anchor="middle" font-size="17" font-weight="700" fill="#333">Reference if unbounded</text>
  <rect x="418" y="192" width="274" height="50" rx="9" fill="#fff" stroke="#e08a1e" stroke-width="2"/>
  <text x="555" y="223" text-anchor="middle" font-size="17" font-weight="700" fill="#333">Guard races atomically</text>

  <line x1="716" y1="135" x2="772" y2="135" stroke="#b85a2b" stroke-width="4" marker-end="url(#mA)"/>

  <rect x="780" y="10" width="320" height="250" rx="14" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="3"/>
  <text x="940" y="45" text-anchor="middle" font-size="22" font-weight="800" fill="#1f6b40">3. CT Shop Schema</text>
  <rect x="798" y="64" width="284" height="50" rx="9" fill="#fff" stroke="#2f7d4f" stroke-width="2"/>
  <text x="940" y="95" text-anchor="middle" font-size="17" font-weight="700" fill="#333">7 tailored collections</text>
  <rect x="798" y="128" width="284" height="50" rx="9" fill="#fff" stroke="#2f7d4f" stroke-width="2"/>
  <text x="940" y="159" text-anchor="middle" font-size="17" font-weight="700" fill="#333">Validators enforce bounds</text>
  <rect x="798" y="192" width="284" height="50" rx="9" fill="#fff" stroke="#2f7d4f" stroke-width="2"/>
  <text x="940" y="223" text-anchor="middle" font-size="17" font-weight="700" fill="#333">Indexes serve hot queries</text>
</svg>`;

/* SVG 2 — Full 7-collection architecture map of lab3 (zero crossing lines). */
const schemaMapSvg = () => {
  const coll = (x, y, w, h, name, m, lines) =>
    `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="10" fill="#fff" stroke="${m}" stroke-width="2.5"/>` +
    `<rect x="${x}" y="${y}" width="${w}" height="38" rx="10" fill="${m}"/>` +
    `<rect x="${x}" y="${y + 26}" width="${w}" height="12" fill="${m}"/>` +
    `<text x="${x + w / 2}" y="${y + 26}" text-anchor="middle" font-size="19" font-weight="800" fill="#fff" font-family="Menlo,monospace">${name}</text>` +
    lines.map((l, i) => `<text x="${x + 12}" y="${y + 65 + i * 27}" font-size="16" fill="${l.c || '#333'}" font-weight="${l.b ? 700 : 400}" font-family="${l.m ? 'Menlo,monospace' : 'Arial'}">${l.t}</text>`).join('');
  return `<svg viewBox="0 0 1110 375" width="1110" height="375" font-family="Arial">
  <defs><marker id="mS" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#b85a2b"/></marker></defs>
  ${coll(10, 6, 290, 160, 'reviews', '#2f7d4f', [
    { t: 'productId, customerId', m: true },
    { t: 'stars, text, at', m: true },
    { t: 'US1: unbounded 1-to-many', c: '#1f6b40', b: true },
    { t: 'idx {productId:1, at:-1}', m: true, c: '#555' },
  ])}
  ${coll(370, 6, 370, 160, 'products', '#336791', [
    { t: 'attrs: [{k,v}]  · Attribute' },
    { t: 'topReviews: [≤ 3] · Subset', c: '#1f6b40', b: true },
    { t: 'rating: {tong, n} · Computed', c: '#b85a2b', b: true },
    { t: 'kho: [{ma, ton≥0}] · ≤ 10 (US5)', c: '#245077', b: true },
  ])}
  ${coll(810, 6, 290, 160, 'customers', '#e08a1e', [
    { t: '_id, name', m: true },
    { t: 'wishlist: [{productId,at}]' },
    { t: 'US2: ≤ 50 (no price copy!)', c: '#b85a2b', b: true },
    { t: 'validator: maxItems 50', c: '#555' },
  ])}

  <line x1="300" y1="86" x2="365" y2="86" stroke="#b85a2b" stroke-width="3" stroke-dasharray="6 4" marker-end="url(#mS)"/>
  <text x="333" y="75" text-anchor="middle" font-size="16" font-weight="700" fill="#b85a2b">ref</text>
  <line x1="810" y1="86" x2="745" y2="86" stroke="#b85a2b" stroke-width="3" stroke-dasharray="6 4" marker-end="url(#mS)"/>
  <text x="777" y="75" text-anchor="middle" font-size="16" font-weight="700" fill="#b85a2b">$in</text>

  ${coll(10, 212, 250, 156, 'dailyRevenue', '#2f7d4f', [
    { t: 'ngay (unique idx)', m: true },
    { t: 'tong, soDon ($inc)', m: true },
    { t: 'US6: 1 doc / day', c: '#1f6b40', b: true },
    { t: 'Bucket + Computed', c: '#555' },
  ])}
  ${coll(288, 212, 224, 156, 'coupons', '#336791', [
    { t: '_id, toiDa, daDung', m: true },
    { t: '$expr: daDung &lt; toiDa' },
    { t: 'US4: total cap N', c: '#245077', b: true },
    { t: 'atomic counter', c: '#555' },
  ])}
  ${coll(558, 212, 244, 156, 'couponUses', '#b85a2b', [
    { t: 'code, customerId', m: true },
    { t: 'unique {code,custId}' },
    { t: 'US4: link collection', c: '#b85a2b', b: true },
    { t: '≤ 1 per customer', c: '#555' },
  ])}
  ${coll(830, 212, 270, 156, 'orders', '#e08a1e', [
    { t: 'customer: {_id, name}' },
    { t: 'items: 1..100 (snapshot)' },
    { t: 'history: ≤ 20 (US3)', c: '#b85a2b', b: true },
    { t: 'guard: {status: tu}', c: '#555' },
  ])}

  <line x1="558" y1="290" x2="517" y2="290" stroke="#b85a2b" stroke-width="3" stroke-dasharray="6 4" marker-end="url(#mS)"/>
  <line x1="955" y1="212" x2="955" y2="171" stroke="#b85a2b" stroke-width="3" stroke-dasharray="6 4" marker-end="url(#mS)"/>
  <text x="968" y="197" font-size="16" font-weight="700" fill="#b85a2b">customer._id</text>
</svg>`;
};

/* SVG 3 — US1 Product Page in one read: 3 patterns combined + separate reviews. */
const us1Svg = () => `<svg viewBox="0 0 1110 315" width="1110" height="315" font-family="Arial">
  <defs><marker id="mU1" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#b85a2b"/></marker></defs>
  <rect x="10" y="10" width="660" height="295" rx="12" fill="#fff" stroke="#336791" stroke-width="3"/>
  <rect x="10" y="10" width="660" height="42" rx="12" fill="#336791"/>
  <rect x="10" y="38" width="660" height="14" fill="#336791"/>
  <text x="340" y="38" text-anchor="middle" font-size="18" font-weight="800" fill="#fff" font-family="Menlo,monospace">products  { _id: 'SP002', name, price: Decimal128 }</text>

  <rect x="26" y="64" width="628" height="50" rx="8" fill="#eef4fa" stroke="#336791" stroke-width="2"/>
  <text x="40" y="95" font-size="16" font-family="Menlo,monospace" fill="#222">attrs: [{k:'ramGB', v:16}, ...]</text>
  <rect x="444" y="72" width="198" height="34" rx="7" fill="#336791"/>
  <text x="543" y="95" text-anchor="middle" font-size="16" font-weight="700" fill="#fff">Attribute pattern</text>

  <rect x="26" y="122" width="628" height="50" rx="8" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2"/>
  <text x="40" y="153" font-size="16" font-family="Menlo,monospace" fill="#222">topReviews: [3 newest items]</text>
  <rect x="444" y="130" width="198" height="34" rx="7" fill="#2f7d4f"/>
  <text x="543" y="153" text-anchor="middle" font-size="16" font-weight="700" fill="#fff">Subset ($slice: 3)</text>

  <rect x="26" y="180" width="628" height="50" rx="8" fill="#fff7ef" stroke="#e08a1e" stroke-width="2"/>
  <text x="40" y="211" font-size="16" font-family="Menlo,monospace" fill="#222">rating: { tong: 18, n: 4 }</text>
  <rect x="444" y="188" width="198" height="34" rx="7" fill="#e08a1e"/>
  <text x="543" y="211" text-anchor="middle" font-size="16" font-weight="700" fill="#fff">Computed ($inc)</text>

  <rect x="26" y="238" width="628" height="50" rx="8" fill="#fff7ef" stroke="#b85a2b" stroke-width="2"/>
  <text x="40" y="269" font-size="16" font-family="Menlo,monospace" fill="#222">kho: [{ma:'HN', ton:3}, ...]</text>
  <rect x="444" y="246" width="198" height="34" rx="7" fill="#b85a2b"/>
  <text x="543" y="269" text-anchor="middle" font-size="16" font-weight="700" fill="#fff">One-to-few (≤ 10)</text>

  <line x1="670" y1="68" x2="730" y2="68" stroke="#b85a2b" stroke-width="3.5" marker-end="url(#mU1)"/>
  <rect x="738" y="10" width="362" height="118" rx="12" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="3"/>
  <text x="919" y="46" text-anchor="middle" font-size="21" font-weight="800" fill="#1f6b40">60% of Shop Traffic</text>
  <text x="919" y="78" text-anchor="middle" font-size="18" font-weight="700" fill="#333">1 findOne() = full page</text>
  <text x="919" y="106" text-anchor="middle" font-size="16" fill="#555">zero $lookup at read time</text>

  <line x1="738" y1="226" x2="676" y2="226" stroke="#b85a2b" stroke-width="3.5" stroke-dasharray="6 4" marker-end="url(#mU1)"/>
  <text x="707" y="214" text-anchor="middle" font-size="16" font-weight="700" fill="#b85a2b">sync</text>
  <rect x="738" y="150" width="362" height="155" rx="12" fill="#fff7ef" stroke="#e08a1e" stroke-width="3"/>
  <text x="919" y="186" text-anchor="middle" font-size="20" font-weight="800" fill="#b85a2b">reviews (separate coll.)</text>
  <text x="919" y="218" text-anchor="middle" font-size="17" fill="#333">All reviews — unbounded 1-to-many</text>
  <text x="919" y="250" text-anchor="middle" font-size="16" font-family="Menlo,monospace" fill="#245077">idx: { productId: 1, at: -1 }</text>
  <text x="919" y="282" text-anchor="middle" font-size="16" fill="#555">Serves the “All reviews” page</text>
</svg>`;

/* SVG 4 — US4 Coupon double-click race (10 ms) & sold-out compensation. */
const us4Svg = () => `<svg viewBox="0 0 1110 340" width="1110" height="340" font-family="Arial">
  <defs>
    <marker id="mU4" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#b85a2b"/></marker>
    <marker id="mU4g" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#2f7d4f"/></marker>
    <marker id="mU4r" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#c0392b"/></marker>
  </defs>

  <rect x="10" y="6" width="1090" height="156" rx="12" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <text x="28" y="34" font-size="19" font-weight="800" fill="#245077">Case A — Double-click in 10 ms (same customer KH0042)</text>

  <rect x="28" y="50" width="212" height="44" rx="8" fill="#fff" stroke="#336791" stroke-width="2"/>
  <text x="134" y="78" text-anchor="middle" font-size="17" font-weight="700" fill="#333">Req 1 (t = 0 ms)</text>
  <rect x="28" y="104" width="212" height="44" rx="8" fill="#fff" stroke="#336791" stroke-width="2"/>
  <text x="134" y="132" text-anchor="middle" font-size="17" font-weight="700" fill="#333">Req 2 (t = 10 ms)</text>

  <line x1="240" y1="72" x2="304" y2="72" stroke="#b85a2b" stroke-width="3" marker-end="url(#mU4)"/>
  <line x1="240" y1="126" x2="304" y2="126" stroke="#b85a2b" stroke-width="3" marker-end="url(#mU4)"/>

  <rect x="310" y="50" width="330" height="98" rx="10" fill="#fff" stroke="#b85a2b" stroke-width="3"/>
  <text x="475" y="78" text-anchor="middle" font-size="19" font-weight="800" fill="#b85a2b">couponUses</text>
  <text x="475" y="106" text-anchor="middle" font-size="16" font-family="Menlo,monospace" fill="#245077">UNIQUE {code, customerId}</text>
  <text x="475" y="134" text-anchor="middle" font-size="16" fill="#555">atomic unique-index gate</text>

  <line x1="640" y1="72" x2="704" y2="72" stroke="#2f7d4f" stroke-width="3" marker-end="url(#mU4g)"/>
  <line x1="640" y1="126" x2="704" y2="126" stroke="#c0392b" stroke-width="3" marker-end="url(#mU4r)"/>

  <rect x="710" y="50" width="372" height="44" rx="8" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="896" y="78" text-anchor="middle" font-size="17" font-weight="700" fill="#1f6b40">Insert OK → $inc daDung → 'ok'</text>
  <rect x="710" y="104" width="372" height="44" rx="8" fill="#fdf0ee" stroke="#c0392b" stroke-width="2.5"/>
  <text x="896" y="132" text-anchor="middle" font-size="17" font-weight="700" fill="#a52a1d">E11000 dup key → 'đã dùng rồi'</text>

  <rect x="10" y="178" width="1090" height="156" rx="12" fill="#fff7ef" stroke="#e08a1e" stroke-width="2.5"/>
  <text x="28" y="206" font-size="19" font-weight="800" fill="#b85a2b">Case B — Sold-out compensation (KH0001 arrives when daDung = toiDa = 2)</text>

  <rect x="28" y="226" width="230" height="88" rx="9" fill="#fff" stroke="#336791" stroke-width="2.5"/>
  <text x="143" y="258" text-anchor="middle" font-size="18" font-weight="800" fill="#245077">1. Reserve slot</text>
  <text x="143" y="288" text-anchor="middle" font-size="16" font-family="Menlo,monospace" fill="#444">couponUses.insert</text>

  <line x1="258" y1="270" x2="296" y2="270" stroke="#b85a2b" stroke-width="3" marker-end="url(#mU4)"/>

  <rect x="302" y="226" width="230" height="88" rx="9" fill="#fff" stroke="#e08a1e" stroke-width="2.5"/>
  <text x="417" y="258" text-anchor="middle" font-size="18" font-weight="800" fill="#b85a2b">2. Guarded $inc</text>
  <text x="417" y="288" text-anchor="middle" font-size="16" font-family="Menlo,monospace" fill="#444">$expr: daDung &lt; toiDa</text>

  <line x1="532" y1="270" x2="570" y2="270" stroke="#b85a2b" stroke-width="3" marker-end="url(#mU4)"/>

  <rect x="576" y="226" width="230" height="88" rx="9" fill="#fdf0ee" stroke="#c0392b" stroke-width="2.5"/>
  <text x="691" y="258" text-anchor="middle" font-size="18" font-weight="800" fill="#a52a1d">3. modifiedCount: 0</text>
  <text x="691" y="288" text-anchor="middle" font-size="16" fill="#555">cap already reached!</text>

  <line x1="806" y1="270" x2="844" y2="270" stroke="#b85a2b" stroke-width="3" marker-end="url(#mU4)"/>

  <rect x="850" y="226" width="232" height="88" rx="9" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="966" y="258" text-anchor="middle" font-size="18" font-weight="800" fill="#1f6b40">4. Compensation</text>
  <text x="966" y="288" text-anchor="middle" font-size="16" font-family="Menlo,monospace" fill="#444">deleteOne→'hết lượt'</text>
</svg>`;

/* SVG 5 — Known failure modes: two-write crash window & UTC vs Vietnam time. */
const failuresSvg = () => `<svg viewBox="0 0 1110 278" width="1110" height="278" font-family="Arial">
  <rect x="10" y="8" width="535" height="262" rx="12" fill="#fdf0ee" stroke="#c0392b" stroke-width="2.5"/>
  <text x="277" y="38" text-anchor="middle" font-size="20" font-weight="800" fill="#a52a1d">1. Crash between two writes (US1 &amp; US4)</text>

  <rect x="28" y="56" width="198" height="66" rx="9" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="127" y="84" text-anchor="middle" font-size="18" font-weight="800" fill="#1f6b40">Write 1 ✓</text>
  <text x="127" y="109" text-anchor="middle" font-size="16" font-family="Menlo,monospace" fill="#333">insertOne()</text>

  <text x="274" y="85" text-anchor="middle" font-size="26">⚡</text>
  <text x="274" y="112" text-anchor="middle" font-size="16" font-weight="800" fill="#c0392b">CRASH</text>

  <rect x="322" y="56" width="205" height="66" rx="9" fill="#fff" stroke="#c0392b" stroke-width="2.5" stroke-dasharray="6 4"/>
  <text x="424" y="84" text-anchor="middle" font-size="18" font-weight="800" fill="#a52a1d">Write 2 ✗ skipped</text>
  <text x="424" y="109" text-anchor="middle" font-size="16" font-family="Menlo,monospace" fill="#555">updateOne()</text>

  <rect x="28" y="140" width="499" height="114" rx="9" fill="#fff" stroke="#e3a59c" stroke-width="2"/>
  <text x="44" y="170" font-size="16" fill="#333"><tspan font-weight="700" fill="#a52a1d">• US1:</tspan> rating lags by 1 → nightly reconcile (3.3)</text>
  <text x="44" y="200" font-size="16" fill="#333"><tspan font-weight="700" fill="#a52a1d">• US4:</tspan> orphan reservation → Ch 6 transaction</text>
  <text x="44" y="232" font-size="16" font-weight="700" fill="#555">Single-doc ops are atomic; two docs are not.</text>

  <rect x="565" y="8" width="535" height="262" rx="12" fill="#fff7ef" stroke="#e08a1e" stroke-width="2.5"/>
  <text x="832" y="38" text-anchor="middle" font-size="20" font-weight="800" fill="#b85a2b">2. UTC vs Vietnam time (US6)</text>

  <rect x="588" y="56" width="489" height="46" rx="9" fill="#eef4fa" stroke="#336791" stroke-width="2"/>
  <text x="832" y="85" text-anchor="middle" font-size="17" font-weight="700" fill="#245077">Order paid: 2026-11-24 02:00 (Vietnam, UTC+7)</text>

  <rect x="588" y="120" width="234" height="78" rx="9" fill="#fdf0ee" stroke="#c0392b" stroke-width="2.5"/>
  <text x="705" y="150" text-anchor="middle" font-size="17" font-weight="800" fill="#a52a1d">toISOString() (UTC)</text>
  <text x="705" y="180" text-anchor="middle" font-size="17" font-family="Menlo,monospace" fill="#c0392b">2026-11-23 ✗</text>

  <rect x="843" y="120" width="234" height="78" rx="9" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="960" y="150" text-anchor="middle" font-size="17" font-weight="800" fill="#1f6b40">Convert UTC+7 first</text>
  <text x="960" y="180" text-anchor="middle" font-size="17" font-family="Menlo,monospace" fill="#1f6b40">2026-11-24 ✓</text>

  <text x="832" y="232" text-anchor="middle" font-size="17" font-weight="700" fill="#404040">00:00–06:59 VN falls into yesterday in UTC!</text>
  <text x="832" y="256" text-anchor="middle" font-size="16" fill="#666">Always shift timezone before slicing YYYY-MM-DD (1.2)</text>
</svg>`;

/* Thin-stroke 24×24 SVG icons for the 6 user stories (icards). */
const icShop = iconSvg('<path d="M6 2L3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4z"/><line x1="3" y1="6" x2="21" y2="6"/><path d="M16 10a4 4 0 0 1-8 0"/>', '#336791', 38);
const icHeart = iconSvg('<path d="M20.8 4.6a5.5 5.5 0 0 0-7.8 0L12 5.7l-1-1.1a5.5 5.5 0 0 0-7.8 7.8l1 1.1L12 21.2l7.8-7.7 1-1.1a5.5 5.5 0 0 0 0-7.8z"/>', '#e08a1e', 38);
const icClock = iconSvg('<circle cx="12" cy="12" r="9"/><polyline points="12 7 12 12 15 15"/>', '#b85a2b', 38);
const icTag = iconSvg('<path d="M20.6 13.4l-7.2 7.2a2 2 0 0 1-2.8 0L2 12V2h10l8.6 8.6a2 2 0 0 1 0 2.8z"/><circle cx="7" cy="7" r="1.5"/>', '#c0392b', 38);
const icBox = iconSvg('<path d="M21 16V8a2 2 0 0 0-1-1.7l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.7l7 4a2 2 0 0 0 2 0l7-4a2 2 0 0 0 1-1.7z"/><polyline points="3.3 7 12 12 20.7 7"/><line x1="12" y1="22" x2="12" y2="12"/>', '#2f7d4f', 38);
const icChart = iconSvg('<line x1="18" y1="20" x2="18" y2="10"/><line x1="12" y1="20" x2="12" y2="4"/><line x1="6" y1="20" x2="6" y2="14"/><line x1="2" y1="20" x2="22" y2="20"/>', '#336791', 38);

export const slides = lamDeck({ chuong: 'Chapter 3 — Schema design', bai: '3.6' }, [
  /* 1. Cover */
  {
    cover: true,
    t: 'Lab: design the CT Shop<br>schema from user stories',
    sub: 'From 6 user stories to a validated MongoDB 8.0 schema —<br>workload, patterns, atomic guards, proofs &amp; design defence.',
  },

  /* 2. Learning goals */
  {
    t: 'What you will build in this lab',
    giua: true,
    body: `
<ul>
<li>Turn <b>6 raw user stories</b> into a workload table and embed-vs-reference decisions</li>
<li>Build ${c('lab3')} with <b>${c('$jsonSchema')} validators</b> and targeted indexes</li>
<li>Write <b>6 atomic functions</b> and prove success and refusal cases on MongoDB 8.0</li>
<li>Check size with ${c('$bsonSize')}, document known failures, and defend your design</li>
</ul>
${flow([
  { t: '1. User stories', s: 'workload &amp; bounds', mau: '#336791' },
  { t: '2. Schema &amp; rules', s: 'patterns + validators', mau: '#e08a1e' },
  { t: '3. Atomic ops', s: '6 functions + proofs', mau: '#2f7d4f' },
  { t: '4. Defence', s: 'size &amp; failure modes', mau: '#b85a2b' },
], { h: 130, fs: 21 })}
${box('Real-world mindset', 'Nobody hands you collections on day one. Every collection, bound, and index must trace back to a real query or invariant.', 'lam')}`,
  },

  /* 3. Everyday analogy first */
  {
    t: 'Everyday example first: floor plan before furniture',
    body: `
${analogySvg()}
<p style="font-size:21px;margin:0">An architect never builds random rooms first and hopes shoppers fit. You map <b>how people walk through the store</b> — 60% visit the display floor, stockrooms hold ≤ 10 bays, coupons are checked once — then shape the building around that traffic.</p>
${two(
  box('Relational habit (trap)', 'Start from nouns, split every list into a table, and join everything later — even for the 60% hot read.', 'do2'),
  box('MongoDB design cycle', 'Start from <b>user stories</b> → measure traffic &amp; bounds → pick patterns, validators, and atomic guards.', 'xanh'),
)}`,
  },

  /* 4. The six user stories */
  {
    t: 'The six CT Shop user stories',
    body: `
${icards([
  [icShop, 'US1 — Product page', 'Name, price, category attrs, <b>3 newest reviews</b>, avg rating — fast (<b>60% of traffic</b>).'],
  [icHeart, 'US2 — Wishlist', 'Customer saves up to <b>50 products</b> and sees them with their <b>current</b> price.'],
  [icClock, 'US3 — Order history', 'Support sees every status change (from, to, who, when). No conflicting changes.'],
  [icTag, 'US4 — Coupons', 'Used at most <b>N times in total</b> and at most <b>once per customer</b>.'],
  [icBox, 'US5 — Warehouse stock', 'Stock in up to <b>10 warehouses</b>; an order takes from one and <b>never goes negative</b>.'],
  [icChart, 'US6 — Daily revenue', 'Owner’s dashboard displays <b>revenue per day</b> for the last year, instantly.'],
], 3, { fs: 18 })}
${box('Read between the lines', 'Every story hides one of three schema drivers: a <b>read frequency</b> (US1, US6), a <b>hard upper bound</b> (US2, US3, US5), or a <b>concurrency invariant</b> (US3, US4, US5).', 'lam')}`,
  },

  /* 5. Tasks & 10-point rubric */
  {
    t: 'Lab deliverables & 10-point rubric',
    giua: true,
    body: `
${two(
      cot(
        `<div style="font-weight:800;font-size:21px;color:#245077">Six deliverables</div>`,
        steps([
          `<span style="font-size:18px"><b>${c('THIET-KE.md')}</b>: workload + relationship table (bound, pattern, index, why)</span>`,
          `<span style="font-size:18px"><b>Build script</b> in ${c('lab3')}: collections, validators, indexes</span>`,
          `<span style="font-size:18px"><b>Six functions</b>: one per user story</span>`,
          `<span style="font-size:18px"><b>Proofs</b>: success + refusal case per story</span>`,
          `<span style="font-size:18px"><b>Size check</b>: ${c('$bsonSize')} of largest doc + bound</span>`,
          `<span style="font-size:18px"><b>README</b>: 2 failures not handled yet</span>`,
        ]),
      ),
      bang(
        ['Rubric criterion', 'Pts'],
        [
          ['Workload table + justified relationship reasons', '<b>2</b>'],
          ['US1 in 1 read: attribute + subset + computed (sum &amp; n, atomic)', '<b>2</b>'],
          ['Every array bounded by validator; wishlist does not copy price', '<b>2</b>'],
          [`US4 unique link + guarded counter + compensation; US3 state guard; US5 ${c('$elemMatch')}`, '<b>3</b>'],
          ['Success &amp; refusal proofs per story; README names 2 failures', '<b>1</b>'],
        ],
        { co: 18, crit: true, cap: 'Grading rubric (10 points total)' },
      ),
      'r46',
    )}
${box('Six refusal proofs required (Task 4)', `Every story needs a passing run <b>and</b> a refused run: <b>double like</b> (0), <b>51st like</b> (121), <b>conflicting status</b> (0), <b>2nd coupon use</b> (E11000), <b>sold-out coupon</b>, and <b>negative stock</b> (0 / 121).`, 'lam')}`,
  },

  /* 6. Architecture map (7 collections) */
  {
    t: 'Architecture map: the 7 collections of lab3',
    body: `
${schemaMapSvg()}
${box('The golden boundary rule', `Every embedded array has a hard cap enforced by ${c('$jsonSchema')} (${c('topReviews ≤ 3')}, ${c('kho ≤ 10')}, ${c('history ≤ 20')}, ${c('wishlist ≤ 50')}). Unbounded one-to-many relations (${c('reviews')}, ${c('couponUses')}) get their own collection.`, 'xanh')}`,
  },

  /* 7. Decision table — one line per story */
  {
    t: 'One decision per user story',
    body: `
${bang(
  ['Story', 'Schema decision', 'Pattern &amp; guarantee'],
  [
    ['US1 Product page', 'One <b>products</b> doc: attrs, 3 newest reviews, sum + count', 'Attribute + Subset + Computed; <b>reviews</b> in own collection'],
    ['US2 Wishlist ≤ 50', 'Array <b>{productId, at}</b> in customer, <i>no price copy</i>', `One-to-few, ${c('maxItems: 50')}; live price via bounded ${c('$in')}`],
    ['US3 Status history', 'Embedded <b>history</b> array in order, ≤ 20', `One-to-few; state-guarded update (${c('status: tu')})`],
    ['US4 Coupons', 'Link coll <b>couponUses</b> + counter in <b>coupons</b>', `Unique ${c('{code, customerId}')}; ${c('$expr')} ${c('$inc')}; compensation`],
    ['US5 Stock / whs.', 'Embedded <b>kho: [{ma, ton}]</b> in product, ≤ 10', `One-to-few; ${c('$elemMatch')} + ${c('$')}; validator ${c('ton ≥ 0')}`],
    ['US6 Daily revenue', 'One <b>dailyRevenue</b> doc per day', `Bucket + Computed; ${c('upsert')} + ${c('$inc')}, unique ${c('ngay')}`],
  ],
  { co: 18, crit: true },
)}
${box('What reviewers look for', 'Every row answers <b>why</b>: either a traffic hot path (60%), a hard bound enforced by validator, or an atomic concurrency guard.', 'lam')}`,
  },

  /* 8. Building lab3: validators & indexes */
  {
    t: 'Building lab3: validators & indexes',
    body: `
${runMongo(
`db.createCollection('products', { validator: { $jsonSchema: {
  required: ['name', 'price', 'category'],
  properties: {
    price: { bsonType: 'decimal' }, topReviews: { bsonType: 'array', maxItems: 3 },
    kho: { bsonType: 'array', maxItems: 10, items: { bsonType: 'object',
      required: ['ma', 'ton'], properties: { ton: { bsonType: 'int', minimum: 0 } } } }
  } } } });
db.products.createIndex({ 'attrs.k': 1, 'attrs.v': 1 });
db.reviews.createIndex({ productId: 1, at: -1 });
db.couponUses.createIndex({ code: 1, customerId: 1 }, { unique: true });
db.dailyRevenue.createIndex({ ngay: 1 }, { unique: true });`,
`lab3> load('/demo/lab3-giai.js'); dungLab3()
lab3: đã dựng couponUses, coupons, customers, dailyRevenue, orders, products, reviews`,
  { hl: [4, 5, 6, 10], title: 'mongosh · MongoDB 8.0 · lab3 setup' },
)}
${two(
  box('Other collection validators', `${c('customers.wishlist')}: ${c('maxItems: 50')} · ${c('orders.items')}: ${c('minItems: 1, maxItems: 100')} · ${c('orders.history')}: ${c('maxItems: 20')}.`, 'lam'),
  box('Last line of defence', `Validators enforce your bounds <b>inside MongoDB</b> — any buggy write that exceeds a cap fails with code <b>121</b>.`, 'xanh'),
)}`,
  },

  /* 9. US1 Product page — visual anatomy */
  {
    t: 'US1: Product page in one read (60% of traffic)',
    body: `
${us1Svg()}
${two(
  box('Why store tong + n, not avg?', `Recomputing ${c('avg')} in app code causes <b>lost updates</b> when two reviews arrive together. ${c('$inc')} on sum (${c('tong')}) and count (${c('n')}) is atomic.`, 'do2'),
  box('Three patterns, one document', `<b>Attribute</b> handles laptops vs books; <b>Subset</b> keeps 3 newest reviews; <b>Computed</b> avoids scanning ${c('reviews')}.`, 'xanh'),
)}`,
  },

  /* 10. US1 in action — code + real output */
  {
    t: 'US1 in action: themDanhGia() & real output',
    body: `
${runMongo(
`function themDanhGia(productId, customerId, stars, text) {
  const at = new Date();
  db.reviews.insertOne({ productId, customerId, stars, text, at });
  return db.products.updateOne({ _id: productId }, {
    $push: { topReviews: { $each: [{ stars, text: text.slice(0,200), at }], $position: 0, $slice: 3 } },
    $inc: { 'rating.tong': stars, 'rating.n': 1 } }).modifiedCount;
}`,
`{
  _id: 'SP002',
  name: 'Laptop Lập Trình 15',
  price: Decimal128('19008000'),
  topReviews: [ { text: 'Đáng tiền' }, { text: 'Hơi nóng' }, { text: 'Bàn phím êm' } ],
  rating: { tong: 18, n: 4 },
  kho: [ { ma: 'HN', ton: 3 }, { ma: 'DN', ton: 1 }, { ma: 'HCM', ton: 5 } ]
}`,
  { hl: [5, 6], hlOut: [5, 6], title: 'mongosh · after 4 reviews (Pin trâu, Bàn phím êm, Hơi nóng, Đáng tiền)' },
)}
${box('Verified result', `Four reviews were inserted into ${c('reviews')}, yet ${c('products')} keeps only the <b>3 newest</b> (${c('$position: 0, $slice: 3')}) and exact rating sum <b>18 / 4 = 4.5</b>.`, 'xanh')}`,
  },

  /* 11. US5 Stock per warehouse */
  {
    t: 'US5: Stock per warehouse — never negative',
    body: `
${runMongo(
`// US5: kho = warehouses [{ ma, ton }] (≤ 10). $elemMatch guards ma & ton on the SAME element.
function truKho(productId, ma, sl) {
  return db.products.updateOne(
    { _id: productId, kho: { $elemMatch: { ma, ton: { $gte: sl } } } },
    { $inc: { 'kho.$.ton': -sl } }).modifiedCount;
}`,
`lab3> [truKho('SP002','DN',2), truKho('SP002','HCM',2)].concat(
...    db.products.findOne({_id:'SP002'}).kho.map(k => k.ma + ':' + k.ton).join(' '))
[ 0, 1, 'HN:3 DN:1 HCM:3' ]
lab3> try { db.products.updateOne({_id:'SP002','kho.ma':'DN'}, {$inc:{'kho.$.ton':-2}}) }
...   catch (e) { print(e.code, e.message) }
121 Document failed validation`,
  { hl: [4, 5], hlOut: [3, 6], title: 'mongosh · DN has 1, HCM has 5' },
)}
${two(
  box('Layer 1: $elemMatch + positional $', 'Taking 2 from DN (stock 1) matches <b>0 docs</b>; taking 2 from HCM drops 5 → 3 atomically. No read-then-write race.', 'xanh'),
  box('Layer 2: Validator ton ≥ 0 (code 121)', `A buggy update that omits ${c('$gte')} is still rejected by ${c('$jsonSchema')} before negative stock can ever be saved.`, 'lam'),
)}`,
  },

  /* 12. US2 Wishlist */
  {
    t: 'US2: Wishlist (≤ 50 items, always current price)',
    body: `
${runMongo(
`function thich(customerId, productId) {
  return db.customers.updateOne({ _id: customerId, 'wishlist.productId': { $ne: productId } },
    { $push: { wishlist: { productId, at: new Date() } } }).modifiedCount;
}
function trangWishlist(customerId) {
  const kh = db.customers.findOne({ _id: customerId }, { wishlist: 1 });
  const ids = (kh?.wishlist ?? []).map((w) => w.productId);
  return db.products.find({ _id: { $in: ids } }, { name: 1, price: 1 }).toArray();
}`,
`// [like SP002, like SP002 again, like SP009, 51st like SP777]
[ 1, 0, 1, 121 ]
[ { _id: 'SP002', name: 'Laptop Lập Trình 15', price: Decimal128('19008000') },
  { _id: 'SP009', name: 'Clean Code', price: Decimal128('278400') } ]`,
  { hl: [2, 8], hlOut: [2], title: 'mongosh · double like → 0 · 51st like → 121 · live prices' },
)}
${two(
  box('Why $ne instead of $addToSet?', `Each entry stores ${c('{ productId, at }')} with a timestamp — ${c('$addToSet')} treats two timestamps as different objects.`, 'lam'),
  box('Why never copy price?', `Product prices change often. Storing only IDs keeps the list ≤ 50 and fetches <b>current prices</b> in one bounded ${c('$in')} query.`, 'xanh'),
)}`,
  },

  /* 13. US3 Order status history */
  {
    t: 'US3: Order status history & state-guarded updates',
    body: `
${runMongo(
`function doiTrangThai(orderId, tu, sang, ai) {
  return db.orders.updateOne({ _id: orderId, status: tu },
    { $set: { status: sang },
      $push: { history: { tu, sang, ai, at: new Date() } } }).modifiedCount;
}`,
`[ 1, 0, 1 ]
{
  _id: 1, status: 'SHIPPED',
  history: [
    { tu: 'PENDING', sang: 'PAID', ai: 'he-thong-thanh-toan' },
    { tu: 'PAID', sang: 'SHIPPED', ai: 'kho-HCM' }
  ]
}`,
  { hl: [2, 3], hlOut: [1, 5, 6], title: 'mongosh · PENDING→PAID (1), stale PENDING→CANCELLED (0), PAID→SHIPPED (1)' },
)}
${two(
  box('Order document roles', `<b>items + price</b> = immutable snapshot · <b>customer</b> = extended ref ${c('{_id, name}')} · <b>history</b> = embedded ≤&nbsp;20.`, 'lam'),
  box('No conflicting transitions', `Payment sets ${c('PAID')} (returns <b>1</b>). A concurrent cancel expecting ${c('PENDING')} gets <b>0</b> and leaves ${c('history')} clean.`, 'xanh'),
)}`,
  },

  /* 14. US4 Coupons — visual concurrency & compensation */
  {
    t: 'US4: Coupons — concurrency & compensation',
    body: `
${us4Svg()}
${box('Why findOne() then insertOne() fails (−2 points)', `If two requests arrive 10 ms apart, both run ${c('findOne')} before either writes, both see “unused”, and the customer uses the coupon twice. Let the <b>unique index</b> and atomic ${c('$expr')} decide.`, 'do2')}`,
  },

  /* 15. US4 in action — code + real output */
  {
    t: 'US4 in action: dungMa() & real output',
    body: `
${runMongo(
`function dungMa(code, customerId) {
  try { db.couponUses.insertOne({ code, customerId, at: new Date() }); }
  catch (e) { if (e.code === 11000) return 'đã dùng rồi'; throw e; }
  const r = db.coupons.updateOne(
    { _id: code, $expr: { $lt: ['$daDung', '$toiDa'] } }, { $inc: { daDung: 1 } });
  if (r.modifiedCount === 0) { db.couponUses.deleteOne({ code, customerId }); return 'hết lượt'; }
  return 'ok';
}`,
`lab3> [dungMa('GIAM50K','KH0042'), dungMa('GIAM50K','KH0042'), dungMa('GIAM50K','KH0066'),
...    dungMa('GIAM50K','KH0001')].concat(db.coupons.findOne().daDung, db.couponUses.countDocuments())
[ 'ok', 'đã dùng rồi', 'ok', 'hết lượt', 2, 2 ]`,
  { hl: [3, 5, 6], hlOut: [3], title: 'mongosh · GIAM50K limit toiDa = 2' },
)}
${box('Every invariant proven', `KH0042 succeeds once; 2nd try hits <b>E11000</b> (${c('đã dùng rồi')}); KH0066 takes slot 2; KH0001 triggers <b>compensation</b> (${c('hết lượt')}) → <b>daDung = 2</b> and <b>2 rows</b> in ${c('couponUses')}.`, 'xanh')}`,
  },

  /* 16. US6 Daily revenue & $bsonSize check */
  {
    t: 'US6: Daily revenue & $bsonSize check',
    body: `
${runMongo(
`function ghiDoanhThu(order) {
  const ngay = order.createdAt.toISOString().slice(0, 10); // UTC; shift timezone for VN reports
  db.dailyRevenue.updateOne({ ngay }, { $inc: { tong: order.total, soDon: 1 } }, { upsert: true });
}`,
`lab3> db.dailyRevenue.find({}, { _id: 0 }).toArray()
[ { ngay: '2026-11-24', soDon: 3, tong: Decimal128('38572800') } ]`,
  { hl: [3], hlOut: [2], title: 'mongosh · US6 daily bucket + $inc' },
)}
${runMongo(
`db.products.aggregate([{ $project: { coByte: { $bsonSize: '$$ROOT' } } }]).toArray()`,
`[ { _id: 'SP002', coByte: 499 }, { _id: 'SP009', coByte: 255 } ]`,
  { hlOut: [1], title: 'mongosh · Task 5 document size check' },
)}
${two(
  box('Instant 1-year dashboard', `At most <b>365 docs/year</b> in ${c('dailyRevenue')}. Reading the dashboard never scans ${c('orders')}.`, 'xanh'),
  box('Bounded size (499 bytes)', `Largest product is under <b>500 B</b> (vs 16 MB) — validators cap ${c('topReviews\u00A0≤\u00A03')} and ${c('kho\u00A0≤\u00A010')}.`, 'lam'),
)}`,
  },

  /* 17. Common traps & rubric deductions */
  {
    t: 'Common traps & rubric deductions',
    giua: true,
    body: `
${vsd(
  `<ul style="font-size:20px;margin:0;gap:9px">
<li>Embed ${c('reviews: [...]')} without a bound <b class="do">(−2)</b></li>
<li>Store ${c('avgRating')} and recompute in app code <b class="do">(−1)</b></li>
<li>Copy ${c('price')} inside ${c('customers.wishlist')} <b class="do">(−1)</b></li>
<li>Check coupon with ${c('findOne')} then ${c('insertOne')} <b class="do">(−2)</b></li>
<li>Change order status with plain ${c('$set')} only <b class="do">(−1)</b></li>
</ul>`,
  `<ul style="font-size:20px;margin:0;gap:9px">
<li>Separate ${c('reviews')} coll + ${c('topReviews')} (${c('maxItems:\u00A03')})</li>
<li>Store ${c('rating: {tong, n}')} + atomic ${c('$inc')}</li>
<li>Store ${c('{productId, at}')} only; live price via bounded ${c('$in')}</li>
<li>Unique ${c('couponUses')} + ${c('$expr')} counter + compensation</li>
<li>State-guarded ${c('{_id, status: tu}')} + ${c('$push')} history</li>
</ul>`,
  '✗ Common deductions (real bugs)',
  '✓ CT Shop schema solution',
)}
${box('Why these five cost points', 'Every single deduction reproduces a classic production incident: 16 MB doc overflow, lost updates, stale prices shown as current, double-spent coupons, or conflicting order states.', 'do2')}`,
  },

  /* 18. Known failure modes (README) */
  {
    t: 'Known failure modes: what to write in README',
    body: `
${failuresSvg()}
${two(
  box('Why document gaps honestly?', 'No schema handles everything at once. Naming unhandled failure modes proves you understand where single-document atomicity stops.', 'lam'),
  box('How we close each gap', '<b>US1</b>: nightly reconciliation (Lesson 3.3) · <b>US4</b>: multi-document transactions (Chapter 6) · <b>US6</b>: convert to UTC+7 before slicing (Lesson 1.2).', 'xanh'),
)}`,
  },

  /* 19. Defend your design & connect to Milestone 3 */
  {
    t: 'Defend your design (review committee Q&A)',
    body: `
${bang(
  ['Reviewer question', 'Strong, concise defence'],
  [
    ['Why embed wishlist but not reviews?', '<b>Bound + reader</b>: wishlist is ≤ 50 and read by 1 customer; reviews are unbounded and read by all shoppers.'],
    ['Crash after review insert, before product update?', `Rating lags by 1 until the <b>nightly reconciliation</b> job recalculates from ${c('reviews')}.`],
    ['Customer clicks “use coupon” twice in 10 ms?', `Both run ${c('couponUses.insertOne')}; unique ${c('{code, customerId}')} lets 1 pass and fails the 2nd with <b>E11000</b>.`],
    ['Which index serves “all reviews”? Show explain.', `${c('db.reviews.createIndex({ productId: 1, at: -1 })')} — verify ${c('IXSCAN')} + no in-memory sort via ${c('explain()')}.`],
    ['Is 24/11 revenue right in Vietnam time?', `Not yet — ${c('toISOString()')} uses <b>UTC</b>; shift to <b>UTC+7</b> before slicing ${c('YYYY-MM-DD')}.`],
  ],
  { co: 17, crit: true },
)}
${box('Connect to your project — Milestone 3 (mgo-moc-3)', `Use this lab’s ${c('THIET-KE.md')} as your template: top queries with frequency, every relationship with cardinality &amp; reason, ≥ 2 named patterns, a stated bound for every array, plus updated seed &amp; queries.`, 'lam')}`,
  },

  /* 20. Check yourself */
  {
    t: 'Check yourself',
    to: true,
    giua: true,
    body: `
<ol>
<li>Why does ${c('truKho()')} use ${c('$elemMatch')} instead of ${c("{ 'kho.ma': ma, 'kho.ton': { $gte: sl } }")}?</li>
<li>In ${c('dungMa()')}, why must we delete the ${c('couponUses')} row when ${c('coupons.updateOne')} returns ${c('modifiedCount === 0')}?</li>
<li>Why is ${c('wishlist')} embedded in ${c('customers')} without copying ${c('price')}, while ${c('orders.items')} <i>does</i> copy ${c('price')}?</li>
</ol>
${box('Answers', `<b>1)</b> Without ${c('$elemMatch')}, one warehouse can match ${c('ma')} while a <i>different</i> warehouse matches ${c('ton\u00A0≥\u00A0sl')}, letting stock go negative. <b>2)</b> That is <b>compensation</b>: removing the unused reservation keeps ${c('couponUses')} consistent with ${c('daDung')} and avoids blocking the customer later. <b>3)</b> Wishlist must show the <b>current</b> price; an order is an immutable historical <b>snapshot</b> of what the customer paid.`, 'xanh')}`,
  },

  /* 21. Key terms & Summary */
  {
    t: 'Key terms & chapter summary',
    giua: true,
    body: `
${cards([
  ['User story', 'A requirement written from a user’s point of view — the raw input for your <b>workload table</b>.'],
  ['Design document', 'Workload table + one justified decision per relationship + indexes + <b>known failure modes</b>.'],
  ['Compensation', `Undoing an earlier write by hand when a later write fails (deleting the ${c('couponUses')} reservation).`],
  ['State-guarded update', `An update whose filter includes the expected current state (${c('status: tu')}), so only one transition wins.`],
], 2)}
${box('Lab checklist & next step', `<b>Takeaway:</b> Design from access patterns → bound every array with ${c('$jsonSchema')} → enforce invariants atomically → prove both success and refusal.<br><b>Next:</b> Apply this exact workflow to <b>Milestone 3 (${c('mgo-moc-3')})</b> for your own course project, then move to <b>Chapter 4 — Indexes &amp; query plans</b>.`, 'xanh')}`,
  },
]);
