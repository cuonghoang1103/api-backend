/**
 * mgo-00-8 — MongoDB · Section 0 · Lesson 0.8 "Start here (1/2) — What MongoDB is, where it came from, and who runs it"
 * Nguồn: ngu-canh/bai-web.html. Mọi output mongosh là output chạy thật trên MongoDB v8.0.38 (CT Shop).
 */
import {
  lamDeck, mongosh, json, term, runMongo, bang, two, cot, box, steps, icards, iconSvg, flow, vsd, c,
} from './_mgo-chung.mjs';

export const deck = {
  key: 'mgo-00-8',
  code: 'MGO 0.8',
  title: 'What MongoDB is, where it came from, and who runs it',
  sub: 'Start here (1/2) — documents, BSON, history & real-world scale',
};

/* SVG 1 — Order slip (MongoDB) vs. Accountant's ledger (SQL). */
const slipVsLedger = () => `<svg viewBox="0 0 1110 305" width="1110" height="305" font-family="Arial">
  <defs>
    <marker id="mgA1" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto">
      <path d="M0,0 L10,5 L0,10 z" fill="#336791"/>
    </marker>
  </defs>
  <!-- Left: MongoDB Order Slip -->
  <rect x="8" y="8" width="500" height="290" rx="14" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="3"/>
  <text x="258" y="42" text-anchor="middle" font-size="21" font-weight="800" fill="#1f6b40">MongoDB — The Order Slip</text>
  <rect x="30" y="58" width="456" height="190" rx="10" fill="#fff" stroke="#9fd0b2" stroke-width="2"/>
  <text x="48" y="88" font-size="16" font-weight="700" fill="#1f6b40" font-family="Menlo,monospace">{</text>
  <text x="64" y="114" font-size="16" fill="#333" font-family="Menlo,monospace">order: 7, customer: "An Nguyen",</text>
  <text x="64" y="140" font-size="16" fill="#333" font-family="Menlo,monospace">address: "12 Le Loi, Da Nang",</text>
  <text x="64" y="166" font-size="16" fill="#333" font-family="Menlo,monospace">items: [ { name: "Keyboard", 260k × 2 },</text>
  <text x="151" y="192" font-size="16" fill="#333" font-family="Menlo,monospace">{ name: "Course", 900k × 2 } ],</text>
  <text x="64" y="218" font-size="16" font-weight="700" fill="#1f6b40" font-family="Menlo,monospace">total: 2,320,000 VND</text>
  <text x="48" y="239" font-size="16" font-weight="700" fill="#1f6b40" font-family="Menlo,monospace">}</text>
  <text x="258" y="280" text-anchor="middle" font-size="18" font-weight="700" fill="#1f6b40">1 self-contained doc → hand to driver, done</text>

  <!-- Center VS badge -->
  <circle cx="555" cy="153" r="28" fill="#e08a1e"/>
  <text x="555" y="161" text-anchor="middle" font-size="21" font-weight="800" fill="#fff">VS</text>

  <!-- Right: Relational Ledger -->
  <rect x="602" y="8" width="500" height="290" rx="14" fill="#eef4fa" stroke="#336791" stroke-width="3"/>
  <text x="852" y="42" text-anchor="middle" font-size="21" font-weight="800" fill="#245077">Relational DB — The Ledger</text>
  <!-- 4 ledger books -->
  <rect x="626" y="64" width="194" height="72" rx="9" fill="#fff" stroke="#336791" stroke-width="2.2"/>
  <text x="723" y="92" text-anchor="middle" font-size="18" font-weight="800" fill="#245077">customers</text>
  <text x="723" y="118" text-anchor="middle" font-size="16" fill="#555" font-family="Menlo,monospace">id, name, addr</text>

  <rect x="884" y="64" width="194" height="72" rx="9" fill="#fff" stroke="#336791" stroke-width="2.2"/>
  <text x="981" y="92" text-anchor="middle" font-size="18" font-weight="800" fill="#245077">orders</text>
  <text x="981" y="118" text-anchor="middle" font-size="16" fill="#555" font-family="Menlo,monospace">id, cust_id</text>

  <rect x="626" y="176" width="194" height="72" rx="9" fill="#fff" stroke="#336791" stroke-width="2.2"/>
  <text x="723" y="204" text-anchor="middle" font-size="18" font-weight="800" fill="#245077">products</text>
  <text x="723" y="230" text-anchor="middle" font-size="16" fill="#555" font-family="Menlo,monospace">id, name, price</text>

  <rect x="884" y="176" width="194" height="72" rx="9" fill="#fff" stroke="#336791" stroke-width="2.2"/>
  <text x="981" y="204" text-anchor="middle" font-size="18" font-weight="800" fill="#245077">order_lines</text>
  <text x="981" y="230" text-anchor="middle" font-size="16" fill="#555" font-family="Menlo,monospace">ord_id, prod_id</text>

  <!-- Cross-reference arrows -->
  <line x1="884" y1="100" x2="824" y2="100" stroke="#336791" stroke-width="2.5" marker-end="url(#mgA1)"/>
  <line x1="981" y1="176" x2="981" y2="140" stroke="#336791" stroke-width="2.5" marker-end="url(#mgA1)"/>
  <line x1="884" y1="212" x2="824" y2="212" stroke="#336791" stroke-width="2.5" marker-end="url(#mgA1)"/>
  <text x="852" y="162" text-anchor="middle" font-size="16" font-weight="800" fill="#b85a2b">JOIN × 3</text>

  <text x="852" y="280" text-anchor="middle" font-size="18" font-weight="700" fill="#245077">0 duplication → open 4 books to rebuild</text>
</svg>`;

/* SVG 2 — MongoDB structure (DB → Collection → Document) + Distributed architecture. */
const mongoAnatomy = () => `<svg viewBox="0 0 1110 218" width="1110" height="218" font-family="Arial">
  <defs>
    <marker id="mgA2" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto">
      <path d="M0,0 L10,5 L0,10 z" fill="#2f7d4f"/>
    </marker>
  </defs>
  <!-- Left: Data hierarchy -->
  <rect x="6" y="6" width="546" height="206" rx="14" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <text x="24" y="34" font-size="18" font-weight="800" fill="#245077">Database  (e.g. ctshop)</text>
  <rect x="24" y="48" width="510" height="148" rx="12" fill="#fff7ef" stroke="#e08a1e" stroke-width="2.5"/>
  <text x="42" y="76" font-size="17" font-weight="800" fill="#b85a2b">Collection  (e.g. orders — no fixed column list)</text>
  <rect x="42" y="92" width="228" height="88" rx="10" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.2"/>
  <text x="156" y="122" text-anchor="middle" font-size="17" font-weight="800" fill="#1f6b40">Document (BSON)</text>
  <text x="156" y="154" text-anchor="middle" font-size="16" fill="#333" font-family="Menlo,monospace">{ _id: 7, items:[] }</text>
  <rect x="288" y="92" width="228" height="88" rx="10" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.2"/>
  <text x="402" y="122" text-anchor="middle" font-size="17" font-weight="800" fill="#1f6b40">Document (BSON)</text>
  <text x="402" y="154" text-anchor="middle" font-size="16" fill="#333" font-family="Menlo,monospace">{ _id: 8, note:"…" }</text>

  <!-- Right: Distributed by design -->
  <rect x="576" y="6" width="528" height="96" rx="12" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="596" y="34" font-size="18" font-weight="800" fill="#1f6b40">Replica set — built-in replication &amp; failover</text>
  <rect x="596" y="48" width="136" height="40" rx="8" fill="#2f7d4f"/>
  <text x="664" y="74" text-anchor="middle" font-size="17" font-weight="800" fill="#fff">Primary</text>
  <line x1="734" y1="68" x2="770" y2="68" stroke="#2f7d4f" stroke-width="2.5" marker-end="url(#mgA2)"/>
  <rect x="774" y="48" width="144" height="40" rx="8" fill="#fff" stroke="#2f7d4f" stroke-width="2"/>
  <text x="846" y="74" text-anchor="middle" font-size="17" font-weight="700" fill="#1f6b40">Secondary</text>
  <line x1="920" y1="68" x2="948" y2="68" stroke="#2f7d4f" stroke-width="2.5" marker-end="url(#mgA2)"/>
  <rect x="952" y="48" width="136" height="40" rx="8" fill="#fff" stroke="#2f7d4f" stroke-width="2"/>
  <text x="1020" y="74" text-anchor="middle" font-size="17" font-weight="700" fill="#1f6b40">Secondary</text>

  <rect x="576" y="116" width="528" height="96" rx="12" fill="#fff7ef" stroke="#b85a2b" stroke-width="2.5"/>
  <text x="596" y="144" font-size="18" font-weight="800" fill="#b85a2b">Sharding — split collection across servers by key</text>
  <rect x="596" y="158" width="152" height="40" rx="8" fill="#fff" stroke="#b85a2b" stroke-width="2"/>
  <text x="672" y="184" text-anchor="middle" font-size="17" font-weight="700" fill="#b85a2b">Shard 1 (A–H)</text>
  <rect x="764" y="158" width="152" height="40" rx="8" fill="#fff" stroke="#b85a2b" stroke-width="2"/>
  <text x="840" y="184" text-anchor="middle" font-size="17" font-weight="700" fill="#b85a2b">Shard 2 (I–P)</text>
  <rect x="932" y="158" width="156" height="40" rx="8" fill="#fff" stroke="#b85a2b" stroke-width="2"/>
  <text x="1010" y="184" text-anchor="middle" font-size="17" font-weight="700" fill="#b85a2b">Shard 3 (Q–Z)</text>
</svg>`;

/* SVG 3 — Inside BSON binary wire layout with length prefix skipping. */
const bsonLayout = () => `<svg viewBox="0 0 1110 178" width="1110" height="178" font-family="Arial">
  <defs>
    <marker id="mgA3" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto">
      <path d="M0,0 L10,5 L0,10 z" fill="#b85a2b"/>
    </marker>
  </defs>
  <text x="12" y="24" font-size="19" font-weight="800" fill="#245077">BSON binary format — typed fields + length prefixes let the server skip fields fast</text>
  <g font-family="Menlo,monospace" font-size="16" font-weight="700">
    <rect x="12" y="42" width="152" height="62" rx="8" fill="#eef4fa" stroke="#336791" stroke-width="2.2"/>
    <text x="88" y="68" text-anchor="middle" fill="#245077">4B doc len</text>
    <text x="88" y="92" text-anchor="middle" fill="#666" font-family="Arial" font-weight="400">total size</text>

    <rect x="172" y="42" width="132" height="62" rx="8" fill="#fff7ef" stroke="#e08a1e" stroke-width="2.2"/>
    <text x="238" y="68" text-anchor="middle" fill="#b85a2b">0x13</text>
    <text x="238" y="92" text-anchor="middle" fill="#666" font-family="Arial" font-weight="400">Decimal128</text>

    <rect x="312" y="42" width="136" height="62" rx="8" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.2"/>
    <text x="380" y="68" text-anchor="middle" fill="#1f6b40">"total\\0"</text>
    <text x="380" y="92" text-anchor="middle" fill="#666" font-family="Arial" font-weight="400">field name</text>

    <rect x="456" y="42" width="192" height="62" rx="8" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.2"/>
    <text x="552" y="68" text-anchor="middle" fill="#1f6b40">16B exact dec</text>
    <text x="552" y="92" text-anchor="middle" fill="#666" font-family="Arial" font-weight="400">4350000</text>

    <rect x="656" y="42" width="132" height="62" rx="8" fill="#fff7ef" stroke="#e08a1e" stroke-width="2.2"/>
    <text x="722" y="68" text-anchor="middle" fill="#b85a2b">0x09</text>
    <text x="722" y="92" text-anchor="middle" fill="#666" font-family="Arial" font-weight="400">UTC Date</text>

    <rect x="796" y="42" width="144" height="62" rx="8" fill="#eef4fa" stroke="#336791" stroke-width="2.2"/>
    <text x="868" y="68" text-anchor="middle" fill="#245077">"paidAt\\0"</text>
    <text x="868" y="92" text-anchor="middle" fill="#666" font-family="Arial" font-weight="400">field name</text>

    <rect x="948" y="42" width="148" height="62" rx="8" fill="#eef4fa" stroke="#336791" stroke-width="2.2"/>
    <text x="1022" y="68" text-anchor="middle" fill="#245077">8B int64 ms</text>
    <text x="1022" y="92" text-anchor="middle" fill="#666" font-family="Arial" font-weight="400">timestamp</text>
  </g>
  <path d="M238,108 Q480,152 714,110" fill="none" stroke="#b85a2b" stroke-width="3" stroke-dasharray="7 5" marker-end="url(#mgA3)"/>
  <text x="480" y="166" text-anchor="middle" font-size="17" font-weight="700" fill="#b85a2b">Looking for paidAt? Jump straight over total’s bytes — no text parsing</text>
</svg>`;

/* SVG 4 & 5 — Alternating horizontal timeline (like mau/api-00-1.mjs). */
const timeline = (items, h = 340) => {
  const w = 1110, n = items.length, x0 = n === 5 ? 115 : 140, x1 = w - x0, step = (x1 - x0) / (n - 1);
  let s = `<svg viewBox="0 0 ${w} ${h}" width="${w}" height="${h}" font-family="Arial">`;
  s += `<line x1="${x0 - 40}" y1="${h / 2}" x2="${x1 + 40}" y2="${h / 2}" stroke="#bfbfbf" stroke-width="5" stroke-linecap="round"/>`;
  items.forEach(([y, t, d, m = '#336791'], i) => {
    const x = x0 + i * step, up = i % 2 === 0;
    s += `<line x1="${x}" y1="${h / 2}" x2="${x}" y2="${up ? h / 2 - 28 : h / 2 + 28}" stroke="${m}" stroke-width="3"/>`;
    s += `<circle cx="${x}" cy="${h / 2}" r="13" fill="${m}" stroke="#fff" stroke-width="3.5"/>`;
    s += `<text x="${x}" y="${up ? h / 2 - 110 : h / 2 + 52}" text-anchor="middle" font-size="23" font-weight="800" fill="${m}">${y}</text>`;
    s += `<text x="${x}" y="${up ? h / 2 - 80 : h / 2 + 82}" text-anchor="middle" font-size="20" font-weight="700" fill="#262626">${t}</text>`;
    d.split('|').forEach((dl, k) => {
      s += `<text x="${x}" y="${(up ? h / 2 - 54 : h / 2 + 108) + k * 23}" text-anchor="middle" font-size="16" fill="#555">${dl}</text>`;
    });
  });
  return s + '</svg>';
};

/* SVG 6 — Why NoSQL happened around 2009: 3 pains → 3 document answers. */
const whyNoSql = () => {
  const rows = [
    ['1. Object–relational mismatch', 'nested objects vs flat tables + ORM', 'Store the object as-is', 'nested objects & arrays in 1 doc'],
    ['2. Painful schema changes', 'huge MySQL ALTER could lock for hours', 'Per-document fields', 'each doc carries its own shape'],
    ['3. Single-server scale ceiling', 'splitting SQL across servers by hand', 'Partition by shard key', 'horizontal scale built into server'],
  ];
  let s = `<svg viewBox="0 0 1110 308" width="1110" height="308" font-family="Arial">` +
    `<defs><marker id="mgA6" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#e08a1e"/></marker></defs>` +
    `<text x="250" y="24" text-anchor="middle" font-size="19" font-weight="800" fill="#a52a1d">Three pains around 2009</text>` +
    `<text x="855" y="24" text-anchor="middle" font-size="19" font-weight="800" fill="#1f6b40">Document database answer</text>`;
  rows.forEach(([pt, pd, at, ad], i) => {
    const y = 40 + i * 90;
    s += `<rect x="10" y="${y}" width="480" height="76" rx="11" fill="#fdf0ee" stroke="#c0392b" stroke-width="2.2"/>` +
      `<text x="30" y="${y + 32}" font-size="20" font-weight="800" fill="#a52a1d">${pt}</text>` +
      `<text x="30" y="${y + 58}" font-size="17" fill="#555">${pd}</text>` +
      `<line x1="498" y1="${y + 38}" x2="594" y2="${y + 38}" stroke="#e08a1e" stroke-width="3.5" marker-end="url(#mgA6)"/>` +
      `<rect x="604" y="${y}" width="496" height="76" rx="11" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.2"/>` +
      `<text x="624" y="${y + 32}" font-size="20" font-weight="800" fill="#1f6b40">${at}</text>` +
      `<text x="624" y="${y + 58}" font-size="17" fill="#555">${ad}</text>`;
  });
  return s + '</svg>';
};

/* SVG 7 — Stack Overflow Developer Survey 2025 usage comparison bar chart. */
const surveyChart = () => `<svg viewBox="0 0 1110 196" width="1110" height="196" font-family="Arial">
  <rect x="4" y="4" width="1102" height="188" rx="14" fill="#fafafa" stroke="#d8d8d8" stroke-width="2"/>
  <text x="28" y="34" font-size="20" font-weight="800" fill="#245077">Stack Overflow Developer Survey 2025 — Database usage</text>

  <!-- Subtle vertical reference gridlines (0%, 25%, 50%) -->
  <line x1="210" y1="50" x2="210" y2="148" stroke="#d0d7de" stroke-width="1.5"/>
  <line x1="435" y1="50" x2="435" y2="148" stroke="#e4e8ec" stroke-width="1.5" stroke-dasharray="4 4"/>
  <line x1="660" y1="50" x2="660" y2="148" stroke="#e4e8ec" stroke-width="1.5" stroke-dasharray="4 4"/>

  <text x="28" y="81" font-size="20" font-weight="800" fill="#336791">PostgreSQL (#1)</text>
  <rect x="210" y="57" width="500" height="34" rx="7" fill="#336791"/>
  <text x="726" y="81" font-size="20" font-weight="800" fill="#245077">55.6% — still the default</text>

  <text x="28" y="131" font-size="20" font-weight="800" fill="#2f7d4f">MongoDB (#6)</text>
  <rect x="210" y="107" width="216" height="34" rx="7" fill="#2f7d4f"/>
  <text x="442" y="131" font-size="20" font-weight="800" fill="#1f6b40">24.0% — widely used alongside SQL</text>

  <text x="28" y="176" font-size="16" fill="#666">Sources: MongoDB Inc. SEC Form 10-K (filed 11/03/2026) · Stack Overflow Developer Survey 2025</text>
</svg>`;

/* SVG 8 — Discord case study (2015–2017): fast launch → 100M RAM limit → Cassandra. */
const discordStory = () => `<svg viewBox="0 0 1110 264" width="1110" height="264" font-family="Arial">
  <defs>
    <marker id="mgA8" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto">
      <path d="M0,0 L10,5 L0,10 z" fill="#b85a2b"/>
    </marker>
  </defs>
  <!-- Stage 1 -->
  <rect x="8" y="12" width="328" height="240" rx="14" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <rect x="28" y="30" width="286" height="30" rx="6" fill="#2f7d4f"/>
  <text x="171" y="51" text-anchor="middle" font-size="16" font-weight="800" fill="#fff">EARLY 2015 · &lt; 2 MONTHS</text>
  <text x="28" y="96" font-size="22" font-weight="800" fill="#1f6b40">1 MongoDB replica set</text>
  <text x="28" y="132" font-size="17" fill="#404040">Stored everything in MongoDB.</text>
  <text x="28" y="160" font-size="17" fill="#404040">Chosen as “one of the best</text>
  <text x="28" y="186" font-size="17" fill="#404040">databases for iterating quickly”.</text>
  <text x="28" y="226" font-size="17" font-weight="700" fill="#1f6b40">Tiny team shipped Discord v1</text>

  <line x1="342" y1="132" x2="386" y2="132" stroke="#b85a2b" stroke-width="4" marker-end="url(#mgA8)"/>

  <!-- Stage 2 -->
  <rect x="392" y="12" width="328" height="240" rx="14" fill="#fdf0ee" stroke="#c0392b" stroke-width="2.5"/>
  <rect x="412" y="30" width="286" height="30" rx="6" fill="#c0392b"/>
  <text x="555" y="51" text-anchor="middle" font-size="16" font-weight="800" fill="#fff">NOV 2015 · 100M MESSAGES</text>
  <text x="412" y="96" font-size="22" font-weight="800" fill="#a52a1d">Working set &gt; RAM</text>
  <text x="412" y="132" font-size="17" fill="#404040">Data + indexes no longer fitted</text>
  <text x="412" y="160" font-size="17" fill="#404040">inside server memory.</text>
  <text x="412" y="188" font-size="17" fill="#404040">Disk reads spiked latency.</text>
  <text x="412" y="226" font-size="17" font-weight="700" fill="#a52a1d">Latency became unpredictable</text>

  <line x1="726" y1="132" x2="770" y2="132" stroke="#b85a2b" stroke-width="4" marker-end="url(#mgA8)"/>

  <!-- Stage 3 -->
  <rect x="776" y="12" width="326" height="240" rx="14" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <rect x="796" y="30" width="284" height="30" rx="6" fill="#336791"/>
  <text x="938" y="51" text-anchor="middle" font-size="16" font-weight="800" fill="#fff">ENGINEERING BLOG · 2017</text>
  <text x="796" y="96" font-size="22" font-weight="800" fill="#245077">Moved to Cassandra</text>
  <text x="796" y="132" font-size="17" fill="#404040">Migrated chat messages to a</text>
  <text x="796" y="160" font-size="17" fill="#404040">wide-column store built for</text>
  <text x="796" y="186" font-size="17" fill="#404040">massive write volume.</text>
  <text x="796" y="226" font-size="17" font-weight="700" fill="#245077">Planned for limits from day 1</text>
</svg>`;

/* Course map helpers (matching mau/pg-00-1.mjs style). */
const chap = (n, t, d) =>
  `<div style="display:flex;gap:10px;align-items:flex-start;padding:5px 6px">` +
  `<span style="flex:0 0 42px;height:32px;border-radius:6px;background:#336791;color:#fff;font-weight:800;font-size:16px;display:flex;align-items:center;justify-content:center">${n}</span>` +
  `<span style="font-size:19px;line-height:1.3"><b>${t}</b> — <span style="color:#555">${d}</span></span></div>`;
const stage = (h, mau, items) =>
  `<div style="border:2px solid ${mau};border-radius:12px;padding:11px 14px;display:flex;flex-direction:column;gap:5px;background:#fff">` +
  `<div style="font-weight:800;color:${mau};font-size:17px;letter-spacing:.4px;text-transform:uppercase">${h}</div>${items.join('')}</div>`;

/* Thin-stroke 24×24 SVG icons via iconSvg(). */
const icBson = iconSvg('<rect x="3" y="4" width="18" height="16" rx="2"/><path d="M7 9h4M7 13h10M7 17h6"/>', '#2f7d4f', 40);
const icShell = iconSvg('<rect x="3" y="4" width="18" height="16" rx="2"/><path d="M7 10l3 2.5L7 15M12 15h5"/>', '#336791', 40);
const icAcid = iconSvg('<path d="M12 3l8 4v5c0 5-3.5 8.5-8 9-4.5-.5-8-4-8-9V7l8-4z"/><path d="M9 12l2 2 4-4"/>', '#b85a2b', 40);
const icUsers = iconSvg('<circle cx="9" cy="8" r="3.5"/><path d="M2.5 19c.8-3.2 3.3-5 6.5-5s5.7 1.8 6.5 5"/><circle cx="17" cy="9" r="2.5"/><path d="M17.5 14c2.1.4 3.5 1.8 4 4"/>', '#2f7d4f', 40);
const icGlobe = iconSvg('<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3a14 14 0 0 1 0 18M12 3a14 14 0 0 0 0 18"/>', '#336791', 40);
const icChart = iconSvg('<path d="M4 20h16M7 16v-5M12 16V7M17 16v-8"/>', '#e08a1e', 40);
const icScale = iconSvg('<path d="M12 4v16M5 7h14M6 7l-3 7h6l-3-7zM18 7l-3 7h6l-3-7z"/>', '#2f7d4f', 40);
const icCpu = iconSvg('<rect x="6" y="6" width="12" height="12" rx="2"/><path d="M9 2v4M15 2v4M9 18v4M15 18v4M2 9h4M2 15h4M18 9h4M18 15h4"/>', '#b85a2b', 40);

export const slides = lamDeck({ chuong: 'Section 0 — Start here', bai: '0.8' }, [
  /* 1. Cover */
  {
    cover: true,
    t: 'What MongoDB is,<br>where it came from,<br>and who runs it',
    sub: 'Start here (1/2) — documents, BSON, history,<br>and when (and when not) to choose MongoDB.',
  },

  /* 2. Learning goals + lesson path flow */
  {
    t: 'What you will get from this lesson',
    body: `
${flow([
  { t: '1. Mental model', s: 'order slip vs ledger', mau: '#2f7d4f' },
  { t: '2. History & fit', s: '2007–2024 · NoSQL', mau: '#336791' },
  { t: '3. Who runs it', s: 'SEC · SO · Discord', mau: '#e08a1e' },
  { t: '4. Live queries', s: 'CT Shop · MongoDB 8.0', mau: '#b85a2b' },
], { h: 112, fs: 21 })}
<ul>
  <li>Understand MongoDB through a concrete picture — <b>self-contained documents</b> vs. relational tables</li>
  <li>Know what <b>BSON</b>, <b>replica sets</b>, <b>sharding</b>, <b>ACID</b>, and the <b>SSPL</b> licence really mean</li>
  <li>Read real adoption data (SEC 10-K, Stack Overflow 2025, <b>Discord</b>) instead of marketing slogans</li>
  <li>Preview three real <b>MongoDB 8.0</b> commands on the <b>CT Shop</b> dataset</li>
</ul>
${box('Beyond find() and save()', 'Most tutorials stop at basic CRUD — right where real projects hit unbounded documents, slow queries at 1M rows, or open databases. Coming from <b>SDN302</b>? We start from zero again and go much deeper.', 'lam')}`,
  },

  /* 3. Everyday picture FIRST: order slip vs ledger */
  {
    t: 'Everyday picture: the order slip vs. the ledger',
    body: `
${slipVsLedger()}
${two(
  box('MongoDB = the order slip', 'Stores each record as a self-contained <b>document</b> (nested objects + arrays). Things your app <b>reads together</b> are <b>stored together</b>.', 'xanh'),
  box('SQL DB = the accountant’s ledger', 'Splits data into separate books linked by IDs. Nothing is written twice — viewing one order requires cross-referencing four books.', 'lam'),
)}`,
  },

  /* 4. Definition AFTER: What MongoDB actually is */
  {
    t: 'What MongoDB actually is',
    body: `
${mongoAnatomy()}
${icards([
  [icBson, 'Stored in BSON', 'Binary JSON with extra types JSON lacks: <b>Date</b>, <b>int64</b>, <b>Decimal128</b>, binary, and <b>ObjectId</b>.'],
  [icShell, 'mongosh shell', `A JavaScript console connected to the server: ${c("db.orders.find({ status: 'PAID' })")}.`],
  [icAcid, 'Real ACID', 'Single-doc writes were always atomic; multi-doc transactions exist since <b>4.0 (2018)</b>.'],
], 3, { fs: 18 })}
${box('Outdated myth — “MongoDB has no transactions”', 'Ten years out of date (classic interview trap): single-doc writes were always atomic, multi-doc ACID since <b>4.0</b>.', 'do2')}`,
  },

  /* 5. Inside BSON: why not plain JSON? */
  {
    t: 'Inside BSON: why not store plain JSON?',
    body: `
${bsonLayout()}
${bang(['BSON type', 'What JSON lacks', 'Why it matters in real apps'], [
  [c('Decimal128'), 'JS numbers are binary floats', 'Exact base-10 decimals for money — avoids 0.1 + 0.2 drift'],
  [c('Date'), 'Dates are only strings in JSON', 'Native UTC millisecond timestamps for ranges & sorting'],
  [c('ObjectId'), 'No built-in unique ID type', 'Default 12-byte _id carrying a creation timestamp'],
  [c('int64') + ' / ' + c('BinData'), 'No 64-bit ints or raw bytes', 'Large counters, UUIDs, hashes, and compact binary blobs'],
], { crit: true, co: 19 })}`,
  },

  /* 6. History (1/2): 2007–2016 */
  {
    t: 'Where it came from (1/2): 2007–2016',
    body: `
${timeline([
  ['2007', '10gen (NYC)', 'ex-DoubleClick team|starts PaaS database', '#336791'],
  ['11/02/2009', 'Open source', 'pivots to support|Web 2.0 & NoSQL wave', '#2f7d4f'],
  ['27/08/2013', 'MongoDB Inc.', '10gen renames itself|product = company', '#e08a1e'],
  ['2014–2015', 'WiredTiger', 'default storage engine|doc locks, compression', '#b85a2b'],
  ['2016', 'Atlas cloud', 'managed DB launches|most teams rent it now', '#336791'],
], 340)}
${box('The founders’ DNA', 'Dwight Merriman, Kevin P. Ryan &amp; Eliot Horowitz had run ad servers at <b>DoubleClick</b> — so the goal was “easy for developers, scales out”. (WiredTiger internals: Lesson 1.4 · Atlas costs: Lesson 10.6.)', 'lam')}`,
  },

  /* 7. History (2/2): 2017–2024 */
  {
    t: 'Where it came from (2/2): 2017–2024',
    body: `
${timeline([
  ['20/10/2017', 'NASDAQ IPO', 'ticker MDB — files|audited SEC numbers', '#336791'],
  ['06/2018', 'v4.0 ACID txns', 'multi-doc replica sets|v4.2 (2019) adds shards', '#2f7d4f'],
  ['10/2018', 'SSPL licence', 'from v4.0.4: free use|blocks DBaaS resale', '#c0392b'],
  ['10/2024', 'MongoDB 8.0', 'course lab runs v8.0.38|all outputs are real', '#e08a1e'],
], 340)}
${box('Why the SSPL licence matters', 'You may use MongoDB freely, but cloud providers may not sell “MongoDB as a service” without open-sourcing their stack — which is why <b>AWS DocumentDB</b> and <b>Azure Cosmos DB</b> are compatible imitations, not MongoDB.', '')}`,
  },

  /* 8. Why "NoSQL" happened around 2009 */
  {
    t: 'Why “NoSQL” happened around 2009',
    body: `
${whyNoSql()}
${two(
  box('The price (Chapter 3)', 'Weaker joins, <b>no foreign keys</b>, and duplicated data can drift apart if you design carelessly.', 'do2'),
  box('15 years later: fit, not fashion', 'PostgreSQL now has great <b>JSONB</b>; MongoDB has <b>transactions &amp; schema validation</b>. Choose by fit (Lesson 0.1).', 'lam'),
)}`,
  },

  /* 9. MongoDB among its neighbours */
  {
    t: 'MongoDB among its neighbours',
    body: `
${bang(['Database', 'Data shape', 'Strongest at', 'Weakest at'], [
  ['PostgreSQL', 'Tables + JSONB', 'Related entities, constraints, ad-hoc reports &amp; joins', 'Horizontal write scaling needs extra tools'],
  ['MongoDB', 'Documents (nested objects, arrays)', 'Aggregates read whole, varied shapes, built-in replication &amp; sharding', 'Data shared across many docs, DB-enforced integrity'],
  ['Redis', 'Keys → data structures, in RAM', 'Microsecond cache, counters, queues, rate limits', 'Data larger than RAM, source of truth'],
  ['Cassandra / DynamoDB', 'Wide rows by partition key', 'Massive write volume with predictable access', 'Flexible queries — design 1 table per query'],
], { crit: true, co: 18, hl: [1] })}
${box('In a real system, they live together', '<b>PostgreSQL</b> for money &amp; accounts · <b>MongoDB</b> for product catalogue or event log · <b>Redis</b> in front of both. You will see this mix in the final project.', 'xanh')}`,
  },

  /* 10. Who runs it — with sources, not slogans */
  {
    t: 'Who runs MongoDB — sources, not slogans',
    body: `
${icards([
  [icUsers, '65,200+ paying customers', 'Across <b>100+ countries</b> as of 31/01/2026 (SEC Form 10-K, filed 11/03/2026).'],
  [icGlobe, 'US$2,463.8M revenue', 'Fiscal year 2026 — counts <b>paying</b> customers only; free self-hosted installs are far more.'],
  [icChart, '24% of developers (#6)', 'Stack Overflow Survey 2025 — behind PostgreSQL (#1 at <b>55.6%</b>).'],
], 3, { fs: 18 })}
${surveyChart()}
${box('Honest reading — learn both', 'MongoDB is a major production database backed by audited SEC numbers, while <b>SQL remains the default</b>. Strong engineers know both — and pick by fit.', 'xanh')}`,
  },

  /* 11. Real-world case study: Discord (2015–2017) */
  {
    t: 'Case study: Discord (2015–2017)',
    body: `
${discordStory()}
${two(
  box('Lesson 1: Fast iteration', 'MongoDB let a small team build and launch Discord v1 in <b>under two months</b> — flexibility paid off immediately.', 'xanh'),
  box('Lesson 2: Plan for the RAM limit', 'At <b>100 million messages</b>, data + indexes outgrew RAM. Chapters 3, 4 &amp; 10 explain how to measure and manage your working set.', 'lam'),
)}`,
  },

  /* 12. Common trap: "schemaless means no design" */
  {
    t: 'Trap: “schemaless means no design”',
    body: `
<p style="margin:0">In MongoDB, <b>the schema does not disappear</b> — it moves from the database server into your code and your queries.</p>
${vsd(
  `<ul style="font-size:20px;gap:6px">
    <li>Skip design and insert whatever fields each developer invents</li>
    <li>End up with <b>three spellings</b> of the same field (<code class="i">total</code>, <code class="i">totalAmt</code>, <code class="i">sum</code>)</li>
    <li>Reports nobody trusts; documents that grow forever</li>
  </ul>`,
  `<ul style="font-size:20px;gap:6px">
    <li>Treat your document shape as an explicit <b>contract in code</b></li>
    <li>Design around <b>access patterns</b> (Chapter 3 is the longest for a reason)</li>
    <li>Enforce rules with <b>JSON Schema validation</b> (Chapter 1)</li>
  </ul>`,
  '✗ Wrong — “no fixed columns = no rules”',
  '✓ Right — deliberate document design',
)}
${box('Three real-world disasters this course prevents', '1) <b>Unbounded documents</b> that grow forever · 2) <b>Missing indexes</b> (fast at 100 rows, dead at 1 million) · 3) <b>Databases left open to the internet</b> (the 2017 ransom wave — Chapter 9).', 'do2')}`,
  },

  /* 13. Taste it (1/3): Order 7, zero joins */
  {
    t: 'Taste it (1/3): one order, zero joins',
    body: `<p style="margin:0;font-size:21px"><b>Question:</b> Show me order 7, with everything in it. <i>(CT Shop lab, Lesson 0.2: 200 customers, 60 products, 2,000 orders.)</i></p>` +
    two(
      cot(
        mongosh(`db.orders.findOne(
  { _id: 7 },
  { customerId: 1, status: 1,
    items: 1, total: 1 }
)`, { sm: true }),
        box('One command, no joins', 'Every item and its <b>price at purchase time</b> live inside the order document — just like a paper order slip.', 'xanh'),
        box('Real MongoDB 8.0 output', 'Every query in this course runs on MongoDB <code class="i">v8.0.38</code>; outputs are copied as-is.', 'lam'),
      ),
      term(`{
  _id: 7,
  customerId: 'KH0121',
  status: 'CANCELLED',
  items: [
    {
      productId: 'SP044',
      name: 'Khoá học trực tuyến số 16',
      price: Decimal128('900000'),
      qty: 2
    },
    …  // + SP051 (790000×1), SP040 (620000×2), SP022 (260000×2)
  ],
  total: Decimal128('4350000')
}`, { sm: true, title: 'mongosh · MongoDB v8.0.38 · ctshop', hl: [9, 14] }),
      'r46',
    ),
  },

  /* 14. Taste it (2/3): Varied shapes & nested queries */
  {
    t: 'Taste it (2/3): varied shapes & nested queries',
    body: `
<p style="margin:0;font-size:21px"><b>Question:</b> Which laptops have at least 32 GB of RAM?</p>
${runMongo(
`db.products.find(
  { category: 'laptop', 'specs.ramGB': { $gte: 32 } },
  { _id: 0, name: 1, specs: 1 }
)`,
`[
  {
    name: 'Laptop Đồ Hoạ 16',
    specs: { ramGB: 32, ssdGB: 1024, cpu: 'i7' }
  },
  {
    name: 'Laptop Gaming 17',
    specs: { ramGB: 32, ssdGB: 1024, cpu: 'Ryzen 7' }
  }
]`,
  { sm: true, hl: [2], hlOut: [4, 8], title: 'mongosh · MongoDB v8.0.38 · ctshop' },
)}
${box('One collection, different shapes', 'Laptops carry <code class="i">specs</code>; books carry <code class="i">author</code> and <code class="i">pages</code>. Dot notation (<code class="i">\'specs.ramGB\'</code>) queries inside nested objects directly.', 'xanh')}`,
  },

  /* 15. Taste it (3/3): Aggregation & exact money */
  {
    t: 'Taste it (3/3): aggregation & exact money',
    body: `
<p style="margin:0;font-size:21px"><b>Question:</b> Top three cities by revenue (paid or shipped orders)?</p>
${runMongo(
`db.orders.aggregate([
  { $match: { status: { $in: ['PAID', 'SHIPPED'] } } },
  { $group: { _id: '$shipTo.city',
              doanhThu: { $sum: '$total' }, soDon: { $sum: 1 } } },
  { $sort: { doanhThu: -1 } }, { $limit: 3 }
])`,
`[
  { _id: 'Đà Nẵng', doanhThu: Decimal128('6202231600'), soDon: 302 },
  { _id: 'Hải Phòng', doanhThu: Decimal128('4954840800'), soDon: 282 },
  { _id: 'Hà Nội', doanhThu: Decimal128('4333192800'), soDon: 256 }
]`,
  { sm: true, hl: [3, 4], hlOut: [2, 3, 4], title: 'mongosh · MongoDB v8.0.38 · ctshop' },
)}
${box('Notice Decimal128(\'6202231600\')', 'Money is stored as an <b>exact decimal</b>, not a JS double — otherwise <code class="i">0.1 + 0.2 = 0.30000000000000004</code> (shown live in Lesson 1.2). Chapter 5 covers aggregation pipelines.', 'do2')}`,
  },

  /* 16. The course at a glance: 4 stages, 10 chapters */
  {
    t: 'The course at a glance: 4 stages, 10 chapters',
    body: two(
      cot(
        stage('1 · Foundations', '#336791', [
          chap('Ch1', 'Documents & BSON', 'types, validation, WiredTiger'),
          chap('Ch2', 'CRUD', 'every query operator you will use'),
          chap('Ch3', 'Schema design', 'embed or reference, patterns'),
        ]),
        stage('2 · Fast', '#e08a1e', [
          chap('Ch4', 'Indexes & explain', 'ESR rule, measured before/after'),
          chap('Ch5', 'Aggregation', 'reports inside the database'),
        ]),
      ),
      cot(
        stage('3 · Correct & durable', '#2f7d4f', [
          chap('Ch6', 'Transactions', 'write concern and read concern'),
          chap('Ch7', 'Replica sets & sharding', 'real clusters in Compose'),
        ]),
        stage('4 · In real projects', '#b85a2b', [
          chap('Ch8', 'Node.js & Spring', 'driver, Mongoose, Spring Data'),
          chap('Ch9', 'Security', '2017 ransom wave, injection'),
          chap('Ch10', 'Operations', 'backup, monitoring, load tests'),
        ]),
      ),
    ) + box('From zero to production', 'Every stage builds on the <b>CT Shop</b> dataset — and if you already took <b>SDN302</b>, Chapters 3–10 take you far beyond basic CRUD.', 'lam'),
  },

  /* 17. What an interviewer will ask */
  {
    t: 'What an interviewer will ask',
    giua: true,
    body: `
${icards([
  [icAcid, '“Is MongoDB ACID?”', 'Single-doc writes always were; multi-doc txns since <b>4.0</b> (replica sets) &amp; <b>4.2</b> (shards). Add: “a good schema rarely needs them because related data sits in one doc.”'],
  [icScale, '“Why MongoDB over Postgres?”', 'Never say “faster” or “no schema”. Answer with <b>data shape &amp; access pattern</b>: aggregates read whole, varied attributes, built-in sharding (Lesson 0.1).'],
  [icCpu, '“What is BSON?”', 'Binary JSON with extra types (<b>Date</b>, <b>Decimal128</b>, <b>ObjectId</b>, <b>int64</b>, binary) and <b>length prefixes</b> so the server skips fields fast.'],
], 3, { fs: 19 })}
${box('Stand-out interview habit', 'Also say honestly when <b>not</b> to pick MongoDB — heavily shared relational data or strict DB-enforced foreign keys. Real engineers argue trade-offs, not hype.', 'xanh')}
${box('Red-flag answers that lose points', '<b>✗</b> “No transactions” (outdated since 2018) · <b>✗</b> “Faster than SQL” · <b>✗</b> “No schema needed”.', 'do2')}`,
  },

  /* 18. Key terms */
  {
    t: 'Key terms to lock in',
    body: `
${bang(['Term', 'Plain-English meaning'], [
  ['Document', 'A self-contained record, like a JSON object, with nested objects and arrays'],
  ['Collection', 'A group of documents — like a table, but without a fixed column list'],
  ['BSON', 'Binary JSON: storage &amp; wire format adding Date, Decimal128, ObjectId, int64…'],
  ['mongosh', 'The MongoDB shell — a JavaScript console connected to the server'],
  ['Replica set', 'A group of servers holding copies of the same data, with automatic failover'],
  ['Sharding', 'Splitting one collection across several servers by a shard key'],
  ['SSPL', 'MongoDB’s licence since 10/2018: free to use, restricted from reselling as a service'],
  ['NoSQL', 'Umbrella term (~2009) for non-relational DBs: document, key-value, wide-column, graph'],
], { crit: true, co: 18 })}
${box('How the pieces connect', 'You use <b>mongosh</b> to work with <b>BSON documents</b> inside <b>collections</b>, protected by a <b>replica set</b> and scaled across servers with <b>sharding</b>.', 'lam')}`,
  },

  /* 19. Practice (15 min) + worked sketch */
  {
    t: 'Practice (15 min): your first schema trade-off',
    giua: true,
    body: two(
      cot(
        steps([
          'Pick <b>one screen</b> from a daily app (Shopee, Facebook, banking) and sketch <b>one JSON document</b> for it.',
          'List the <b>SQL tables</b> for that same screen and count how many <b>JOINs</b> one load needs.',
          'Write <b>one sentence</b>: which data is <b>shared</b> by many other screens (painful to copy everywhere)?',
        ]),
        box('Done when', 'You have 1 JSON sketch + 1 table list + 1 sentence on shared data — your first schema design trade-off.', 'xanh'),
      ),
      cot(
        box('Example — Order detail screen', `<span style="font-size:18px">SQL tables: <code class="i">users</code>, <code class="i">orders</code>, <code class="i">order_items</code>, <code class="i">products</code> (3 JOINs).<br><b>Shared data:</b> seller name &amp; product rating change often — better referenced than copied into every order.</span>`, 'lam'),
        json(`{
  "_id": "ORD-901",
  "buyer": { "id": "U42", "name": "Minh" },
  "items": [
    { "sku": "KB-1", "price": "260000", "qty": 1 }
  ],
  "total": "260000",
  "status": "SHIPPED"
}`, { sm: true }),
      ),
    ),
  },

  /* 20. Check yourself */
  {
    t: 'Check yourself',
    to: true,
    giua: true,
    body: `
<ol>
  <li>How does the <b>order slip vs. ledger</b> picture explain the difference between MongoDB and PostgreSQL?</li>
  <li>Why is “MongoDB has no transactions” outdated — and what did the <b>SSPL</b> change in 10/2018?</li>
  <li>What two lessons come from <b>Discord’s 2015–2017</b> experience with MongoDB?</li>
</ol>
${box('Answers', '<b>1)</b> Order slip (MongoDB) stores related data together in one self-contained document for 1-read access; ledger (SQL) splits entities into linked tables to avoid duplication. <b>2)</b> Multi-doc ACID transactions arrived in v4.0 (06/2018) &amp; v4.2 (2019); SSPL allows free use but restricts selling MongoDB as a managed service. <b>3)</b> MongoDB let a tiny team ship v1 in &lt;2 months, <i>and</i> they planned for the day 100M messages + indexes outgrew RAM.', 'xanh')}`,
  },

  /* 21. Summary */
  {
    t: 'Summary',
    to: true,
    giua: true,
    body: `
<ul>
  <li><b>Self-contained documents</b>: read together → stored together (order slip, not ledger)</li>
  <li><b>History</b>: 10gen 2007 → open source 2009 → MongoDB Inc. 2013 → WiredTiger → Atlas 2016 → txns &amp; SSPL 2018 → <b>8.0</b> in 2024</li>
  <li><b>ACID &amp; validation exist</b>; the real trade-offs are joins, foreign keys, and shared data</li>
  <li><b>Real adoption</b>: 65,200+ paying customers, 24% of devs (SQL still #1 at 55.6%) — learn when each fits</li>
  <li><b>Discord</b>: fast to ship on MongoDB, and planned ahead before 100M messages outgrew RAM</li>
</ul>
${box('Next lesson', '<b>Start here (2/2)</b> — choosing between MongoDB and PostgreSQL honestly (Lesson 0.1) &amp; setting up your real MongoDB 8.0 lab (Lesson 0.2).', 'lam')}`,
  },
]);
