/**
 * mgo-01-1 — MongoDB · Chapter 1 · Lesson 1.1 "Documents, collections, databases — and _id" (slide EN).
 * Nguồn: ngu-canh/bai-web.html (MongoDB 8.0, mongosh, ctshop & ch1).
 */
import {
  lamDeck, mongosh, term, runMongo, bang, two, cot, box, steps,
  card, cards, icards, iconSvg, layers, flow, kw, vsd, c,
} from './_mgo-chung.mjs';

export const deck = {
  key: 'mgo-01-1',
  code: 'MGO 1.1',
  title: 'Documents, collections, databases — and _id',
  sub: 'Layers · BSON · ObjectId · _id rules · 16 MiB & nesting limits',
};

const grp = (html) => `<div style="display:flex;flex-direction:column">${html}</div>`;

/* ── Inline SVG 1: Archive room everyday metaphor (Slide 3) ── */
const archiveRoom = () => `<svg viewBox="0 0 1110 272" width="1110" height="272" font-family="Arial">
  <rect x="6" y="6" width="1098" height="260" rx="14" fill="#f7fafd" stroke="#336791" stroke-width="3"/>
  <text x="26" y="34" font-size="20" font-weight="800" fill="#245077">Building = mongod server</text>
  <text x="1084" y="34" text-anchor="end" font-size="17" fill="#555">one process, holds many rooms (databases)</text>

  <rect x="26" y="48" width="218" height="202" rx="10" fill="#ffffff" stroke="#b5c6d8" stroke-width="2" stroke-dasharray="6 4"/>
  <text x="135" y="108" text-anchor="middle" font-size="19" font-weight="700" fill="#667b90">Room: land records</text>
  <text x="135" y="136" text-anchor="middle" font-size="17" fill="#777">another database</text>
  <text x="135" y="164" text-anchor="middle" font-size="16" fill="#888">separate users &amp; files</text>

  <rect x="262" y="48" width="822" height="202" rx="10" fill="#fffaf3" stroke="#e08a1e" stroke-width="2.5"/>
  <text x="282" y="74" font-size="19" font-weight="800" fill="#b85a2b">Room = database (e.g. household records / ctshop)</text>

  <rect x="282" y="88" width="782" height="148" rx="10" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="300" y="114" font-size="18" font-weight="800" fill="#1f6b40">Cabinet = collection (“births” / orders)</text>

  <rect x="300" y="126" width="360" height="96" rx="9" fill="#ffffff" stroke="#336791" stroke-width="2"/>
  <rect x="314" y="136" width="118" height="26" rx="5" fill="#e08a1e"/>
  <text x="373" y="154" text-anchor="middle" font-size="16" font-weight="800" fill="#ffffff" font-family="Menlo,monospace">_id: 101</text>
  <text x="444" y="154" font-size="17" font-weight="700" fill="#245077">Folder A (document)</text>
  <text x="314" y="184" font-size="16" fill="#444">• birth form + name + date</text>
  <text x="314" y="208" font-size="16" fill="#1f6b40" font-weight="700">• hospital certificate attached</text>

  <rect x="684" y="126" width="360" height="96" rx="9" fill="#ffffff" stroke="#336791" stroke-width="2"/>
  <rect x="698" y="136" width="118" height="26" rx="5" fill="#e08a1e"/>
  <text x="757" y="154" text-anchor="middle" font-size="16" font-weight="800" fill="#ffffff" font-family="Menlo,monospace">_id: 102</text>
  <text x="828" y="154" font-size="17" font-weight="700" fill="#245077">Folder B (document)</text>
  <text x="698" y="184" font-size="16" fill="#444">• birth form + name + date</text>
  <text x="698" y="208" font-size="16" fill="#777">• no hospital certificate — still valid!</text>
</svg>`;

/* ── Inline SVG 2: 12-byte ObjectId byte ruler (Slide 7) ── */
const objectIdRuler = () => `<svg viewBox="0 0 1110 212" width="1110" height="212" font-family="Arial">
  <text x="215" y="26" text-anchor="middle" font-size="18" font-weight="800" fill="#b85a2b">bytes 1–4 (4 bytes)</text>
  <text x="598" y="26" text-anchor="middle" font-size="18" font-weight="800" fill="#245077">bytes 5–9 (5 bytes)</text>
  <text x="938" y="26" text-anchor="middle" font-size="18" font-weight="800" fill="#1f6b40">bytes 10–12 (3 bytes)</text>

  <rect x="45" y="40" width="340" height="66" rx="10" fill="#fff7ef" stroke="#e08a1e" stroke-width="3"/>
  <text x="215" y="83" text-anchor="middle" font-size="30" font-weight="800" fill="#b85a2b" font-family="Menlo,monospace">69240c40</text>

  <rect x="385" y="40" width="425" height="66" rx="10" fill="#eef4fa" stroke="#336791" stroke-width="3"/>
  <text x="598" y="83" text-anchor="middle" font-size="30" font-weight="800" fill="#245077" font-family="Menlo,monospace">a1b2c3d4e5</text>

  <rect x="810" y="40" width="255" height="66" rx="10" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="3"/>
  <text x="938" y="83" text-anchor="middle" font-size="30" font-weight="800" fill="#1f6b40" font-family="Menlo,monospace">f60718</text>

  <text x="215" y="138" text-anchor="middle" font-size="20" font-weight="800" fill="#b85a2b">Timestamp (big-endian)</text>
  <text x="215" y="164" text-anchor="middle" font-size="17" fill="#555">seconds since 1970 (1763970112)</text>
  <text x="215" y="188" text-anchor="middle" font-size="17" fill="#555">2025-11-24 07:41:52 UTC</text>

  <text x="598" y="138" text-anchor="middle" font-size="20" font-weight="800" fill="#245077">Random value (per process)</text>
  <text x="598" y="164" text-anchor="middle" font-size="17" fill="#555">chosen once per client process</text>
  <text x="598" y="188" text-anchor="middle" font-size="17" fill="#555">same for every id that process makes</text>

  <text x="938" y="138" text-anchor="middle" font-size="20" font-weight="800" fill="#1f6b40">Counter</text>
  <text x="938" y="164" text-anchor="middle" font-size="17" fill="#555">starts random, +1 per id</text>
  <text x="938" y="188" text-anchor="middle" font-size="17" fill="#555">splits ids in same second</text>
</svg>`;

/* ── Inline SVG 2b: Two consecutive ObjectIds sharing 9/12 bytes (Slide 8) ── */
const sharedBytesSvg = () => `<svg viewBox="0 0 1110 124" width="1110" height="124" font-family="Arial">
  <rect x="88" y="6" width="494" height="86" rx="10" fill="#fdf0ee" stroke="#c0392b" stroke-width="2" stroke-dasharray="6 4"/>

  <text x="16" y="37" font-size="18" font-weight="800" fill="#555">id #1</text>
  <rect x="96" y="14" width="210" height="32" rx="7" fill="#fff7ef" stroke="#e08a1e" stroke-width="2"/>
  <text x="201" y="37" text-anchor="middle" font-size="21" font-weight="800" fill="#b85a2b" font-family="Menlo,monospace">69240c40</text>
  <rect x="314" y="14" width="260" height="32" rx="7" fill="#eef4fa" stroke="#336791" stroke-width="2"/>
  <text x="444" y="37" text-anchor="middle" font-size="21" font-weight="800" fill="#245077" font-family="Menlo,monospace">a1b2c3d4e5</text>
  <rect x="592" y="14" width="160" height="32" rx="7" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2"/>
  <text x="672" y="37" text-anchor="middle" font-size="21" font-weight="800" fill="#1f6b40" font-family="Menlo,monospace">f60718</text>

  <text x="16" y="77" font-size="18" font-weight="800" fill="#555">id #2</text>
  <rect x="96" y="54" width="210" height="32" rx="7" fill="#fff7ef" stroke="#e08a1e" stroke-width="2"/>
  <text x="201" y="77" text-anchor="middle" font-size="21" font-weight="800" fill="#b85a2b" font-family="Menlo,monospace">69240c40</text>
  <rect x="314" y="54" width="260" height="32" rx="7" fill="#eef4fa" stroke="#336791" stroke-width="2"/>
  <text x="444" y="77" text-anchor="middle" font-size="21" font-weight="800" fill="#245077" font-family="Menlo,monospace">a1b2c3d4e5</text>
  <rect x="592" y="54" width="160" height="32" rx="7" fill="#e6f5ec" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="672" y="77" text-anchor="middle" font-size="21" font-weight="800" fill="#1f6b40" font-family="Menlo,monospace">f60719</text>

  <text x="335" y="114" text-anchor="middle" font-size="17" font-weight="800" fill="#c0392b">9 of 12 bytes identical (same second, same process)</text>
  <text x="672" y="114" text-anchor="middle" font-size="17" font-weight="800" fill="#1f6b40">only +1 here</text>

  <rect x="772" y="6" width="322" height="86" rx="10" fill="#fdf0ee" stroke="#c0392b" stroke-width="2"/>
  <text x="788" y="32" font-size="16" font-weight="800" fill="#a52a1d" font-family="Menlo,monospace">/invoices/69240c40a1b2…</text>
  <text x="788" y="58" font-size="16" fill="#444">• exposes exact creation time</text>
  <text x="788" y="80" font-size="16" fill="#444">• nearby IDs differ by 3 bytes</text>
</svg>`;

/* ── Inline SVG 3: BSON binary wire layout (Slide 11) ── */
const bsonLayout = () => `<svg viewBox="0 0 1110 182" width="1110" height="182" font-family="Arial">
  <text x="16" y="24" font-size="18" font-weight="800" fill="#404040">BSON layout for { _id: 1, customerId: 'KH0001' } — 37 bytes total</text>

  <rect x="16" y="40" width="136" height="64" rx="8" fill="#fff7ef" stroke="#b85a2b" stroke-width="2.5"/>
  <text x="84" y="68" text-anchor="middle" font-size="17" font-weight="800" fill="#b85a2b">4B total len</text>
  <text x="84" y="92" text-anchor="middle" font-size="16" fill="#555" font-family="Menlo,monospace">37</text>

  <rect x="160" y="40" width="96" height="64" rx="8" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <text x="208" y="68" text-anchor="middle" font-size="17" font-weight="800" fill="#245077">1B type</text>
  <text x="208" y="92" text-anchor="middle" font-size="16" fill="#555" font-family="Menlo,monospace">int32</text>

  <rect x="262" y="40" width="114" height="64" rx="8" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <text x="319" y="68" text-anchor="middle" font-size="17" font-weight="800" fill="#245077">name + \\0</text>
  <text x="319" y="92" text-anchor="middle" font-size="16" fill="#555" font-family="Menlo,monospace">_id\\0</text>

  <rect x="382" y="40" width="106" height="64" rx="8" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <text x="435" y="68" text-anchor="middle" font-size="17" font-weight="800" fill="#245077">4B value</text>
  <text x="435" y="92" text-anchor="middle" font-size="16" fill="#555" font-family="Menlo,monospace">1 (bin)</text>

  <rect x="496" y="40" width="96" height="64" rx="8" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="544" y="68" text-anchor="middle" font-size="17" font-weight="800" fill="#1f6b40">1B type</text>
  <text x="544" y="92" text-anchor="middle" font-size="16" fill="#555" font-family="Menlo,monospace">string</text>

  <rect x="598" y="40" width="166" height="64" rx="8" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="681" y="68" text-anchor="middle" font-size="17" font-weight="800" fill="#1f6b40">name + \\0</text>
  <text x="681" y="92" text-anchor="middle" font-size="16" fill="#555" font-family="Menlo,monospace">customerId\\0</text>

  <rect x="770" y="40" width="116" height="64" rx="8" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="828" y="68" text-anchor="middle" font-size="17" font-weight="800" fill="#1f6b40">4B str len</text>
  <text x="828" y="92" text-anchor="middle" font-size="16" fill="#555" font-family="Menlo,monospace">7</text>

  <rect x="892" y="40" width="134" height="64" rx="8" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="959" y="68" text-anchor="middle" font-size="17" font-weight="800" fill="#1f6b40">value + \\0</text>
  <text x="959" y="92" text-anchor="middle" font-size="16" fill="#555" font-family="Menlo,monospace">KH0001\\0</text>

  <rect x="1032" y="40" width="62" height="64" rx="8" fill="#f3f3f3" stroke="#888888" stroke-width="2"/>
  <text x="1063" y="68" text-anchor="middle" font-size="17" font-weight="800" fill="#555">1B</text>
  <text x="1063" y="92" text-anchor="middle" font-size="16" fill="#555" font-family="Menlo,monospace">\\0</text>

  <path d="M160,118 L488,118" stroke="#336791" stroke-width="3"/>
  <text x="324" y="142" text-anchor="middle" font-size="17" font-weight="700" fill="#245077">field 1: _id (int32)</text>
  <path d="M496,118 L1026,118" stroke="#2f7d4f" stroke-width="3"/>
  <text x="761" y="142" text-anchor="middle" font-size="17" font-weight="700" fill="#1f6b40">field 2: customerId (string — length written upfront)</text>
  <text x="555" y="172" text-anchor="middle" font-size="17" fill="#555">Length prefixes let mongod skip fields without parsing text — speed over tiny byte count.</text>
</svg>`;

/* ── Inline SVG 4: 16 MiB limit gauge (Slide 13) ── */
const limit16Bar = () => `<svg viewBox="0 0 1110 120" width="1110" height="120" font-family="Arial">
  <rect x="24" y="34" width="880" height="36" rx="8" fill="#f2f4f7" stroke="#b8c4d0" stroke-width="2"/>
  <rect x="24" y="34" width="110" height="36" rx="8" fill="#2f7d4f" opacity=".82"/>
  <rect x="134" y="34" width="716" height="36" fill="#e08a1e" opacity=".72"/>
  <line x1="904" y1="24" x2="904" y2="86" stroke="#c0392b" stroke-width="5"/>
  <line x1="134" y1="28" x2="134" y2="78" stroke="#245077" stroke-width="2.5" stroke-dasharray="5 4"/>

  <text x="24" y="20" font-size="17" font-weight="700" fill="#1f6b40">0 B</text>
  <text x="134" y="20" text-anchor="middle" font-size="17" font-weight="700" fill="#245077">~2 MB</text>
  <text x="500" y="58" text-anchor="middle" font-size="18" font-weight="800" fill="#ffffff">15 pushes = 15,728,789 bytes (OK)</text>
  <text x="920" y="48" font-size="18" font-weight="800" fill="#c0392b">16 MiB WALL</text>
  <text x="920" y="70" font-size="16" fill="#c0392b" font-weight="700">16,777,216 B</text>
  <text x="920" y="92" font-size="16" fill="#c0392b">push #16 fails</text>

  <text x="24" y="108" font-size="17" fill="#555">Trap: performance suffers long before 16 MiB — every read loads the whole doc into cache, every update rewrites it.</text>
</svg>`;

/* ── Inline SVG 5: Nesting depth scale (Slide 14) ── */
const depthScale = () => `<svg viewBox="0 0 1110 118" width="1110" height="118" font-family="Arial">
  <rect x="24" y="40" width="900" height="32" rx="7" fill="#f2f4f7" stroke="#b8c4d0" stroke-width="2"/>
  <rect x="24" y="40" width="44" height="32" rx="7" fill="#2f7d4f"/>
  <rect x="68" y="40" width="456" height="32" fill="#336791" opacity=".25"/>
  <rect x="524" y="40" width="360" height="32" fill="#e08a1e" opacity=".4"/>

  <line x1="524" y1="30" x2="524" y2="84" stroke="#245077" stroke-width="3" stroke-dasharray="5 4"/>
  <line x1="884" y1="30" x2="884" y2="84" stroke="#c0392b" stroke-width="4.5"/>

  <text x="24" y="20" font-size="17" font-weight="800" fill="#1f6b40">3–4 levels</text>
  <text x="524" y="20" text-anchor="middle" font-size="17" font-weight="800" fill="#245077">100 (documented contract)</text>
  <text x="884" y="20" text-anchor="middle" font-size="17" font-weight="800" fill="#b85a2b">180 (8.0 max)</text>
  <text x="936" y="62" font-size="18" font-weight="800" fill="#c0392b">181: REJECTED</text>

  <text x="24" y="106" font-size="17" font-weight="700" fill="#1f6b40">Sweet spot: 3–4 levels</text>
  <text x="524" y="106" text-anchor="middle" font-size="17" fill="#555">Drivers/tools may enforce 100</text>
  <text x="884" y="106" text-anchor="middle" font-size="17" fill="#b85a2b">Server test passed</text>
</svg>`;

/* ── Inline SVG 6: "The order disappeared" split-collection bug (Slide 17) ── */
const lostOrderSvg = () => `<svg viewBox="0 0 1110 202" width="1110" height="202" font-family="Arial">
  <defs>
    <marker id="arO" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#c0392b"/></marker>
    <marker id="arB" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#336791"/></marker>
  </defs>

  <rect x="16" y="12" width="328" height="76" rx="10" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="180" y="42" text-anchor="middle" font-size="18" font-weight="800" fill="#1f6b40">POST /orders (create handler)</text>
  <text x="180" y="70" text-anchor="middle" font-size="18" fill="#262626" font-family="Menlo,monospace">db.collection('order')</text>

  <line x1="350" y1="50" x2="660" y2="50" stroke="#c0392b" stroke-width="3.5" marker-end="url(#arO)"/>
  <text x="505" y="38" text-anchor="middle" font-size="17" font-weight="800" fill="#c0392b">201 Created — writes here!</text>
  <text x="505" y="73" text-anchor="middle" font-size="16" fill="#666">typo silently creates collection</text>

  <rect x="668" y="12" width="426" height="76" rx="10" fill="#fdf0ee" stroke="#c0392b" stroke-width="2.5" stroke-dasharray="7 5"/>
  <text x="881" y="42" text-anchor="middle" font-size="19" font-weight="800" fill="#a52a1d">Collection: order (auto-created)</text>
  <text x="881" y="70" text-anchor="middle" font-size="17" fill="#555" font-family="Menlo,monospace">[ { _id: ObjectId(…), total: … } ]</text>

  <rect x="16" y="114" width="328" height="76" rx="10" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <text x="180" y="144" text-anchor="middle" font-size="18" font-weight="800" fill="#245077">GET /orders (list handler)</text>
  <text x="180" y="172" text-anchor="middle" font-size="18" fill="#262626" font-family="Menlo,monospace">db.collection('orders')</text>

  <line x1="350" y1="152" x2="660" y2="152" stroke="#336791" stroke-width="3.5" marker-end="url(#arB)"/>
  <text x="505" y="140" text-anchor="middle" font-size="17" font-weight="800" fill="#245077">reads from plural name</text>
  <text x="505" y="175" text-anchor="middle" font-size="16" fill="#666">returns [] — “order disappeared!”</text>

  <rect x="668" y="114" width="426" height="76" rx="10" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <text x="881" y="144" text-anchor="middle" font-size="19" font-weight="800" fill="#245077">Collection: orders</text>
  <text x="881" y="172" text-anchor="middle" font-size="17" fill="#555" font-family="Menlo,monospace">[ ]  (empty!)</text>
</svg>`;

/* ── Thin-stroke SVG icons for icards ── */
const icKey = iconSvg('<circle cx="8" cy="15" r="4"/><path d="M11 12l9-9M16 7l3 3M19 4l2 2"/>', '#336791');
const icShield = iconSvg('<path d="M12 3l8 4v5c0 5-3.5 8.5-8 10-4.5-1.5-8-5-8-10V7l8-4z"/><path d="M9 12l2 2 4-4"/>', '#2f7d4f');
const icLock = iconSvg('<rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/>', '#e08a1e');
const icClock = iconSvg('<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>', '#2f7d4f');
const icAlert = iconSvg('<path d="M12 3L2 20h20L12 3z"/><path d="M12 9v5M12 17h.01"/>', '#c0392b');
const icDb = iconSvg('<ellipse cx="12" cy="5" rx="8" ry="3"/><path d="M4 5v14c0 1.7 3.6 3 8 3s8-1.3 8-3V5M4 12c0 1.7 3.6 3 8 3s8-1.3 8-3"/>', '#336791');
const icFolder = iconSvg('<path d="M3 6h6l2 2h10v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V6z"/>', '#2f7d4f');
const icTag = iconSvg('<path d="M4 7h16M4 12h10M4 17h7"/><circle cx="18" cy="15" r="3"/>', '#e08a1e');
const icBox = iconSvg('<path d="M12 3l8 4.5v9L12 21l-8-4.5v-9L12 3z"/><path d="M12 12l8-4.5M12 12v9M12 12L4 7.5"/>', '#336791');
const icBolt = iconSvg('<path d="M13 2L4 14h7l-1 8 9-12h-7l1-8z"/>', '#2f7d4f');
const icLockRed = iconSvg('<rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/>', '#c0392b');

export const slides = lamDeck({ chuong: 'Chapter 1 — The document model and…', bai: '1.1' }, [
  /* 1 · Cover */
  {
    cover: true,
    t: 'Documents, collections,<br>databases — and _id',
    sub: 'The four layers of a MongoDB server, BSON on disk,<br>what ObjectId reveals, and the hard limits you hit in real projects.',
  },

  /* 2 · Learning goals */
  {
    t: 'What you will get from this lesson',
    body: `
${flow([
  { t: '1 · Hierarchy', s: 'server → document', mau: '#336791' },
  { t: '2 · _id &amp; ObjectId', s: '12 bytes &amp; 3 rules', mau: '#e08a1e' },
  { t: '3 · BSON on disk', s: 'binary &amp; typed', mau: '#2f7d4f' },
  { t: '4 · Hard limits', s: '16 MiB · depth · dots', mau: '#b85a2b' },
], { h: 122, fs: 21 })}
<ul>
  <li>The <b>four layers</b> of a MongoDB server — and why collections appear on the first write</li>
  <li>What ${c('_id')} enforces (unique, immutable, never an array) and what <b>ObjectId</b> secretly reveals</li>
  <li><b>BSON</b> vs JSON: binary, length-prefixed for fast scanning, and typed — not always smaller</li>
  <li>Hard limits triggered live on <b>MongoDB 8.0</b>: <b>16 MiB</b>, nesting depth, and dotted field names</li>
  <li>A real team bug (“the order disappeared”) plus 4 classic interview questions</li>
</ul>
${box('Mental map from SQL', 'Database ≈ database · Collection ≈ table (no fixed columns) · Document ≈ row (with nested arrays &amp; objects) · ' + c('_id') + ' ≈ primary key.', 'lam')}`,
  },

  /* 3 · Everyday example */
  {
    t: 'Everyday example first: an archive room',
    body: `
${archiveRoom()}
<p style="font-size:20px;margin:0">Building → room → cabinet → folder → cover number = <b>mongod → database → collection → document → ${c('_id')}</b>.</p>
${two(
  box('Flexible folders', 'Folders inside one cabinet do <b>not</b> need identical forms — one birth folder may have a hospital certificate, another not.', 'xanh'),
  box('Auto-created cabinets', 'A cabinet appears the moment you drop the <b>first folder</b> into it; nobody has to build it ahead of time.', ''),
)}`,
  },

  /* 4 · Server layers */
  {
    t: 'The layers of a MongoDB server',
    body: `
${layers([
  { t: 'mongod (server)', s: 'port 27017 · host 47017', mau: '#336791', ben: '1 process; holds many databases' },
  { t: 'database — ctshop', s: 'use ctshop', mau: '#b85a2b', ben: 'own users, permissions &amp; files' },
  { t: 'collection — orders', s: 'indexes live here', mau: '#2f7d4f', ben: '≈ SQL table, no fixed columns' },
  { t: 'document', s: '{ _id: 1, customerId: "KH0084", … }', mau: '#e08a1e', ben: '1 BSON record · atomic · ≤ 16 MiB' },
  { t: 'field', s: 'items.0.price', mau: '#336791', ben: 'name → value (arrays &amp; objects)' },
], { bh: 62, gap: 22, fs: 21, mui: ['contains', 'contains', 'contains', 'contains'] })}
${box('Unit of atomic writes', 'A single <b>document</b> is the unit you read and write atomically — up to <b>16 MiB</b>.', 'lam')}`,
  },

  /* 5 · Collections created by first write */
  {
    t: 'Collections are created by the first write',
    body: `
${grp(runMongo(`db.getCollectionNames()
db.notes.insertOne({ text: 'Mua sữa', tags: ['nha', 'gap'] })
db.getCollectionNames()`, `ch1> db.getCollectionNames()
[]
ch1> db.notes.insertOne({ text: 'Mua sữa', tags: ['nha', 'gap'] })
{
  acknowledged: true,
  insertedId: ObjectId('6b04b363de4f18514add7cf9')
}
ch1> db.getCollectionNames()
[ 'notes' ]`, { title: 'terminal · mongosh · ch1', hlOut: [9] }))}
${vsd(
  `<p style="font-size:19px;margin:0">A typo like ${c('db.oders.insertOne(…)')} silently creates a second collection ${c('oders')}. In SQL, ${c('INSERT INTO oders')} fails with “relation does not exist”.</p>`,
  `<p style="font-size:19px;margin:0">In production, create collections on purpose with ${c('db.createCollection()')} and a validator (Lesson 1.3) — never let typos create collections.</p>`,
  '⚠ Convenient — and a silent trap',
  '✓ Production habit',
)}`,
  },

  /* 6 · What a document looks like and where _id came from */
  {
    t: 'A document — and where _id came from',
    body: `
${grp(runMongo(`db.notes.findOne()`, `{
  _id: ObjectId('6b04b363de4f18514add7cf9'),
  text: 'Mua sữa',
  tags: [ 'nha', 'gap' ]
}`, { title: 'terminal · mongosh · ch1', hlOut: [2] }))}
<p style="font-size:22px;margin:0">You did not supply ${c('_id')}, so the <b>driver</b> (here ${c('mongosh')}) generated an <b>ObjectId</b> before sending the document. Your value will differ because it depends on when you run it.</p>
${icards([
  [icKey, 'Mandatory', 'Every document in every collection must have an <code>_id</code> field.'],
  [icShield, 'Unique per collection', 'No two documents in the same collection may share the same <code>_id</code>.'],
  [icLock, 'Always indexed', 'Backed by an automatic unique index (<code>_id_</code>) that cannot be dropped.'],
], 3, { fs: 19 })}`,
  },

  /* 7 · Inside a 12-byte ObjectId */
  {
    t: 'Inside a 12-byte ObjectId',
    body: `
${objectIdRuler()}
${grp(runMongo(`const id = ObjectId('69240c40a1b2c3d4e5f60718');
[id.getTimestamp(), id.toHexString().slice(0, 8), parseInt('69240c40', 16)]`, `[ ISODate('2025-11-24T07:41:52.000Z'), '69240c40', 1763970112 ]`, { title: 'terminal · mongosh · ch1', hlOut: [1] }))}
${box('24 hex characters = 12 bytes', 'The first 8 hex chars ' + c('69240c40') + ' equal <b>1763970112</b> seconds since 1 Jan 1970 — decoded by anyone with ' + c('getTimestamp()') + '.', 'lam')}`,
  },

  /* 8 · What ObjectId reveals — and the security trap */
  {
    t: 'What ObjectId reveals — and the security trap',
    body: `
${sharedBytesSvg()}
${icards([
  [icClock, 'Handy: roughly time-ordered', 'Sorting by <b>_id</b> gives “newest first” without a <code>createdAt</code> field. <i>Roughly</i>: ids created in the same second on different machines are not strictly ordered.'],
  [icAlert, 'Risk: leaks time &amp; shares bytes', 'Exposing <code>/invoices/69240c40a1b2…</code> reveals when it was created. Ids from one process in one second share 9 of 12 bytes (timestamp + process random).'],
], 2, { fs: 19 })}
${vsd(
  `<p style="font-size:19px;margin:0">Using a user’s ${c('_id')} as a password-reset link or capability token: ${c('/reset/69240c40a1b2…')}.</p><p style="font-size:18px;margin:6px 0 0;color:#666">Predictable bytes + leaked timestamp = never a secret.</p>`,
  `<p style="font-size:19px;margin:0">Generate a dedicated cryptographically random token for reset links, invites, and private URLs.</p><p style="font-size:18px;margin:6px 0 0;color:#666">Treat ${c('_id')} as public metadata, never proof of permission.</p>`,
  '✗ Security trap',
  '✓ Safe practice',
)}`,
  },

  /* 9 · Choosing your own _id: three enforced rules */
  {
    t: 'You may choose _id yourself — with three rules',
    body: `
${term(`ch1> db.notes.insertOne({ _id: 'KH0001', text: 'id tự chọn' })
ch1> db.notes.insertOne({ _id: 'KH0001', text: 'trùng' })
MongoServerError: E11000 duplicate key error collection: ch1.notes index: _id_ dup key: { _id: "KH0001" }
ch1> db.notes.insertOne({ _id: [1, 2] })
MongoServerError: The '_id' value cannot be of type array
ch1> db.notes.updateOne({ _id: 'KH0001' }, { $set: { _id: 'KH0002' } })
MongoServerError: Performing an update on the path '_id' would modify the immutable field '_id'`, { title: 'terminal · mongosh · ch1', sm: true, hl: [3, 5, 7] })}
${cards([
  ['1 · Unique', '<code>E11000 duplicate key</code> is the error you will meet most often — index <code>_id_</code> refused a duplicate.'],
  ['2 · Not an array', 'Any other type is allowed — even an embedded document like <code>{ shop: "HN", no: 17 }</code>.'],
  ['3 · Immutable', 'To “change” an id, insert a copy with the new id and delete the old document.'],
], 3)}
${box('When is a natural key safe?', 'CT Shop uses stable keys (' + c('KH0001') + ', ' + c('SP001') + ', order ints). <b>Never</b> use a phone number or email as ' + c('_id') + ' — people change them; a student code or invoice number is usually safe.', 'do2')}`,
  },

  /* 10 · A real document from CT Shop */
  {
    t: 'A real document from CT Shop',
    body: `
${two(
  cot(
    `<div class="tcap" style="font-size:18px;margin:0">ctshop&gt; db.orders.findOne({ _id: 1 })</div>`,
    mongosh(`{
  _id: 1,  customerId: 'KH0084',  status: 'CANCELLED',
  items: [
    { productId: 'SP002', name: 'Laptop Lập Trình 15',
      price: Decimal128('19008000'), qty: 1 },
    { productId: 'SP042', name: 'Khoá học trực tuyến số 14',
      price: Decimal128('610000'), qty: 3 },
    // … 2 more items (SP006, SP008) …
  ],
  total: Decimal128('68070000'),
  shipTo: { city: 'Hà Nội' },
  createdAt: ISODate('2026-10-13T20:54:00.000Z')
}`, { sm: true, hl: [2, 3, 10, 11, 12] }),
  ),
  cot(
    card('Reference + natural _id', '<code>_id: 1</code> is an integer; <code>customerId: "KH0084"</code> points to another collection.'),
    card('Array of embedded docs', '<code>items</code> stores each line with a copy of product name and price at purchase time.'),
    card('Nested doc &amp; BSON types', '<code>shipTo</code> is a nested object; <code>Decimal128</code> and <code>ISODate</code> preserve exact money &amp; dates.'),
  ),
  'r64',
)}
${box('Read it like a folder', 'Everything needed to show “order #1” on one screen lives in one document — no multi-table join required.', 'xanh')}`,
  },

  /* 11 · BSON: binary format on wire and disk */
  {
    t: 'BSON: the format on the wire and on disk',
    body: `
${bsonLayout()}
${bang(['Dimension', 'JSON (text)', 'BSON (Binary JSON)'], [
  ['Design goal', 'Human-readable text for display &amp; APIs', 'Wire &amp; disk format built for <b>fast scanning</b>'],
  ['Size', 'Can be shorter on small docs (31 chars)', 'Can be larger (37 bytes) due to length &amp; type headers'],
  ['Traversal', 'Must parse character by character', 'Skips fields via length prefixes; binary numbers'],
  ['Data types', 'String, number, bool, null, array, object', 'Adds <b>Date</b>, <b>Int64</b>, <b>Decimal128</b>, <b>ObjectId</b>, binary'],
], { crit: true, co: 19 })}`,
  },

  /* 12 · Measuring real BSON size */
  {
    t: 'Measuring real BSON size in ctshop',
    body: `
${grp(runMongo(`JSON.stringify({ _id: 1, customerId: 'KH0001' }).length + ' ký tự JSON  |  '
  + bsonsize({ _id: 1, customerId: 'KH0001' }) + ' byte BSON'`, `31 ký tự JSON  |  37 byte BSON`, { title: 'terminal · mongosh · ctshop', hlOut: [1] }))}
${grp(runMongo(`db.orders.aggregate([
  { $project: { s: { $bsonSize: '$$ROOT' } } },
  { $group: { _id: null, nhoNhat: { $min: '$s' }, lonNhat: { $max: '$s' },
              trungBinh: { $avg: '$s' } } }
])`, `[ { _id: null, nhoNhat: 219, lonNhat: 576, trungBinh: 390.151 } ]`, { title: 'terminal · mongosh · ctshop', hlOut: [1] }))}
${two(
  box('Real order sizes', 'CT Shop orders range from <b>219 to 576 bytes</b> (~390 bytes average) — why BSON overhead is tiny in practice.', 'lam'),
  box('First schema question', 'When designing collections (Chapter 3), always ask first: <b>“how big will this document grow?”</b>', 'xanh'),
)}`,
  },

  /* 13 · The 16 MiB limit — hit it for real */
  {
    t: 'The 16 MiB limit — hit it for real',
    body: `
${grp(runMongo(`const moc = 'x'.repeat(1024 * 1024); let i = 0;
try { for (; i < 20; i++) db.big.updateOne({ _id: 1 }, { $push: { log: moc } }); }
catch (e) { print('lần push thứ', i + 1, '⇒', e.message); }
db.big.aggregate([{ $project: { _id: 0, soPhanTu: { $size: '$log' },
  byte: { $bsonSize: '$$ROOT' } } }]).toArray()`, `lần push thứ 16 ⇒ Resulting document after update is larger than 16777216
[ { soPhanTu: 15, byte: 15728789 } ]`, { title: 'terminal · mongosh · ch1', hlOut: [1] }))}
${limit16Bar()}
${two(
  box('Unbounded array anti-pattern', 'Chat rooms with all messages, products with all reviews, IoT readings — works for months, then fails on the <b>most popular</b> doc.', 'do2'),
  box('The cure (Chapter 3 &amp; 10)', 'Embed <b>bounded</b> arrays; move unbounded ones to their own collection. Files &gt; 16 MiB → <b>GridFS</b> or object storage.', 'xanh'),
)}`,
  },

  /* 14 · Nesting depth: docs say 100, server says 180 */
  {
    t: 'Nesting depth: docs say 100, MongoDB 8.0 says 180',
    body: `
${grp(runMongo(`const sau = (n) => { const o = {}; let c = o; for (let k = 1; k < n; k++) { c.c = {}; c = c.c } return o }
for (const n of [100, 150, 180, 181]) {
  try { db.sau.insertOne({ _id: n, o: sau(n) }); print(n, 'tầng: nhận') }
  catch (e) { print(n, 'tầng:', e.message.slice(0, 70)) }
}`, `100 tầng: nhận
150 tầng: nhận
180 tầng: nhận
181 tầng: cannot insert document because it exceeds 180 levels of nesting`, { title: 'terminal · mongosh · ch1', hlOut: [4] }))}
${depthScale()}
${box('Design rule', 'Treat the documented <b>100</b> as the contract (drivers &amp; tools may enforce it). Better yet: if your design needs more than <b>3–4 levels</b>, it is hard to query, index, and update.', 'lam')}`,
  },

  /* 15 · Field names: dots and leading dollars */
  {
    t: 'Field name trap: dots (.) and leading $',
    body: `
${grp(runMongo(`db.notes.insertOne({ _id: 'cham', 'gia.vnd': 120000, gia: { vnd: 99000 } })
db.notes.find({ 'gia.vnd': 120000 }).toArray()
db.notes.find({ $expr: { $eq: [{ $getField: 'gia.vnd' }, 120000] } }, { _id: 1 }).toArray()`, `{ acknowledged: true, insertedId: 'cham' }
[]
[ { _id: 'cham' } ]`, { title: 'terminal · mongosh · ch1', hl: [2], hlOut: [2] }))}
<p style="font-size:21px;margin:0">Allowed since MongoDB 5.0 ≠ wise. ${c("{ 'gia.vnd': 120000 }")} uses <b>dot notation</b> (nested ${c('gia.vnd')} = 99000) → returns ${c('[]')}. Reaching the dotted key needs ${c('$getField')} inside ${c('$expr')}, which <b>cannot use a normal index</b>.</p>
${vsd(
  `<p style="font-size:19px;margin:0">${c('{ "cuongthai.com": 5 }')}</p><p style="font-size:18px;margin:6px 0 0;color:#555">User data, webhooks, or domain names as keys break dot notation and normal indexes.</p>`,
  `<p style="font-size:19px;margin:0">${c("[{ domain: 'cuongthai.com', hits: 5 }]")}</p><p style="font-size:18px;margin:6px 0 0;color:#555">Store data as <b>values</b> (attribute pattern, Lesson 3.3) — indexable and clean.</p>`,
  '✗ Data as field names',
  '✓ Data as values',
)}`,
  },

  /* 16 · Naming rules and limits at a glance */
  {
    t: 'Naming rules & limits at a glance',
    body: `
${bang(['Limit', 'Value', 'What it means for design'], [
  ['Document size', '<b>16 MiB</b> (16,777,216 bytes)', 'Bound arrays; files go to GridFS / object storage'],
  ['Nesting depth', '<b>100</b> documented (<b>180</b> in 8.0 test)', 'Keep it to 3–4 levels'],
  [c('_id'), 'Unique, immutable, not an array', 'Natural keys only if they never change'],
  ['Field names', c('.') + ' and leading ' + c('$') + ' allowed (5.0+)', 'Do not put data or domains into field names'],
], { crit: true, co: 19 })}
${icards([
  [icDb, 'Databases', 'Case-sensitive in storage, yet <code>CTShop</code> and <code>ctshop</code> conflict. Use <b>lowercase</b>; avoid <code>/\\. "$*&lt;&gt;:|?</code>.'],
  [icFolder, 'Collections', 'Keep simple: <code>orders</code>, <code>order_events</code>. Names starting with <code>system.</code> are reserved.'],
  [icTag, 'Field names', 'Pick one convention and stick to it — Node.js &amp; Spring use <code>camelCase</code> (<code>customerId</code>).'],
], 3, { fs: 18 })}`,
  },

  /* 17 · At work: "the order disappeared" */
  {
    t: 'At work: “the order disappeared”',
    body: `
${lostOrderSvg()}
${box('Three-part fix for real teams', steps([
  'Define <b>one shared constant</b> for every collection name in the codebase.',
  'Add a <b>startup check</b> with ' + c('db.getCollectionNames()') + ' that warns on unexpected collections.',
  'Create collections explicitly with <b>validators</b> (Lesson 1.3) — and forbid the app role from auto-creating collections (Chapter 9).',
]), 'xanh')}`,
  },

  /* 18 · What an interviewer will ask */
  {
    t: 'What an interviewer will ask',
    body: `
${box('How interviewers grade these', 'Give the <b>exact number or rule first</b>, then connect it to the <b>schema or security decision</b> it drives.', 'lam')}
${icards([
  [icBox, 'Max document size — what if you need more?', '<b>16 MiB.</b> Growing toward it means a schema bug: split unbounded arrays into their own collection (bucket or reference); put files in GridFS or object storage.'],
  [icClock, 'What is inside an ObjectId?', '<b>4-byte</b> timestamp + <b>5-byte</b> per-process random + <b>3-byte</b> counter. Roughly time-ordered and reveals creation time — never use as a secret.'],
  [icLockRed, 'Can you change a document’s _id?', '<b>No — immutable.</b> Insert a copy with the new <code>_id</code> and delete the old document (inside a transaction if other docs reference it).'],
  [icBolt, 'JSON vs BSON?', '<b>BSON</b> is binary, length-prefixed for fast traversal, and typed (<code>Date</code>, <code>Int64</code>, <code>Decimal128</code>, <code>ObjectId</code>, binary). Not necessarily smaller than JSON.'],
], 2, { fs: 19 })}
<div style="display:flex;flex-wrap:wrap;gap:10px;justify-content:center;font-size:20px">${kw('16 MiB', 'max doc')}${kw('ObjectId', '4+5+3 B')}${kw('_id', 'immutable')}${kw('BSON', 'typed &amp; fast')}${kw('Unbounded array', 'split out')}</div>`,
  },

  /* 19 · Practice */
  {
    t: 'Practice (20 minutes): ch1 & ctshop',
    body: `
${steps([
  'In ' + c('ch1.students') + ', insert 3 docs with student codes as ' + c('_id') + ' (' + c('SE190001') + '…), then insert a duplicate — copy the exact error.',
  'Run ' + c('ObjectId().getTimestamp()') + ' and compare with your clock: why is the hour different from Vietnam time?',
  'Use ' + c('$bsonSize') + ' to find the <b>largest</b> order in ' + c('ctshop.orders') + ' (its ' + c('_id') + ' and size).',
  'Explain in one sentence why ' + c("{ 'gia.vnd': 120000 }") + ' returned ' + c('[]') + ' in our demo.',
])}
${box('Suggested answers', `<p style="font-size:16.5px;margin:0;line-height:1.5">
<b>1)</b> ${c('MongoServerError: E11000 duplicate key error collection: ch1.students index: _id_ dup key: { _id: "SE190001" }')}<br>
<b>2)</b> ${c('getTimestamp()')} returns <b>UTC</b>; Vietnam is <b>UTC+7</b>, so the hour is 7 lower.<br>
<b>3)</b> ${c("db.orders.aggregate([{ $project: { s: { $bsonSize: '$$ROOT' } } }, { $sort: { s: -1 } }, { $limit: 1 }])")} → <b>576 bytes</b>.<br>
<b>4)</b> Dot notation checks nested ${c('gia.vnd')} (99000), not the top-level field literally named ${c('gia.vnd')}.
</p>`, 'xanh')}`,
  },

  /* 20 · Check yourself */
  {
    t: 'Check yourself',
    to: true,
    giua: true,
    body: `
<ol>
  <li>What are the <b>three rules</b> MongoDB enforces on ${c('_id')} — and why is an email a bad ${c('_id')}?</li>
  <li>What are the <b>first 4 bytes</b> of an ${c('ObjectId')}, and why must it never be a reset-link secret?</li>
  <li>What is the <b>hard document size limit</b>, and why does performance hurt long before it?</li>
</ol>
${box('Answers', '1) Unique per collection, not an array, immutable — people change emails, forcing a clone + delete.<br>2) Big-endian Unix timestamp (seconds since 1970) — leaks creation time and nearby ids share 9 of 12 bytes.<br>3) <b>16 MiB</b> (16,777,216 bytes) — reads load the whole document into cache and updates rewrite it, hurting speed even at 2 MB.', 'xanh')}`,
  },

  /* 21 · Summary */
  {
    t: 'Summary',
    to: true,
    giua: true,
    body: `
<ul>
  <li><b>Four layers</b>: server → database → collection → document</li>
  <li>Collections appear on <b>first write</b> — typos create new ones</li>
  <li>${c('_id')} is unique, immutable, non-array; <b>ObjectId</b> leaks time</li>
  <li><b>BSON</b> is binary, typed &amp; fast to scan (orders: 219–576 B)</li>
  <li><b>16 MiB</b> hard limit; nesting ≤ 3–4; no data in field names</li>
</ul>
${box('Next &amp; references', 'Next: <b>Lesson 1.2 — BSON data types</b> (Date, Int64, Decimal128, binary, ObjectId) · Docs: <b>mongodb.com/docs/manual/reference/limits/</b>', 'lam')}`,
  },
]);
