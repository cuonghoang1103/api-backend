/**
 * sb-04-5 — Spring Boot · Chapter 4 · Lesson 4.5 "REST design: status codes, pagination, idempotency".
 * Nguồn: ngu-canh/bai-web.html (RestApp & GiaiApp, Spring Boot 4.1.2, Temurin 21.0.12.1, PostgreSQL 16, 1,000,000 bookings).
 */
import {
  lamDeck, java, sql, term, bang, two, box, steps, icards, iconSvg, kw, vsd, c,
} from './_sb-chung.mjs';

export const deck = {
  key: 'sb-04-5',
  code: 'SB 4.5',
  title: 'REST design: status codes, pagination, idempotency',
  sub: '201/204/409/422 · offset vs cursor · ORDER BY injection · Idempotency-Key',
};

/* ── Inline SVG icons for icards ────────────────────────────────────────────── */
const icBadge = iconSvg('<path d="M9 12l2 2 4-4"/><circle cx="12" cy="12" r="9"/>', '#2f7d4f', 40);
const icPages = iconSvg('<rect x="4" y="4" width="12" height="16" rx="2"/><path d="M8 8h4M8 12h4M16 7h2a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H10"/>', '#336791', 40);
const icShield = iconSvg('<path d="M12 3l7 3v6c0 4.5-3 7.5-7 9-4-1.5-7-4.5-7-9V6l7-3z"/><path d="M12 8v4M12 16h.01"/>', '#c0392b', 40);
const icKey = iconSvg('<circle cx="8" cy="15" r="4"/><path d="M11 12l8-8M16 7l3 3M14 9l2 2"/>', '#e08a1e', 40);
const icLock = iconSvg('<rect x="5" y="11" width="14" height="9" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/>', '#336791', 36);
const icGauge = iconSvg('<path d="M4 17a8 8 0 1 1 16 0"/><path d="M12 12l4-4"/><circle cx="12" cy="17" r="1.5"/>', '#e08a1e', 36);
const icFilter = iconSvg('<path d="M4 6h16M7 12h10M10 18h4"/>', '#2f7d4f', 36);
const icEye = iconSvg('<path d="M2 12s4-6 10-6 10 6 10 6-4 6-10 6-10-6-10-6z"/><circle cx="12" cy="12" r="2.5"/>', '#b85a2b', 36);
const icFlag = iconSvg('<path d="M5 3v18M5 4h11l-2 4 2 4H5"/>', '#c0392b', 38);
const icCard = iconSvg('<rect x="2" y="5" width="20" height="14" rx="2"/><path d="M2 10h20M6 15h4"/>', '#2f7d4f', 38);
const icClock = iconSvg('<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>', '#e08a1e', 38);

/* ── SVG #1: Everyday life — coffee app & 100-page menu book ────────────────── */
const everydaySvg = () => `<svg viewBox="0 0 1110 324" width="1110" height="324" font-family="Arial">
  <defs>
    <marker id="m-ev1" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#b85a2b"/></marker>
    <marker id="m-ev2" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#2f7d4f"/></marker>
    <marker id="m-ev3" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#c0392b"/></marker>
  </defs>
  <!-- Left panel: Coffee app -->
  <rect x="10" y="6" width="530" height="312" rx="14" fill="#fffaf5" stroke="#e08a1e" stroke-width="2.5"/>
  <text x="275" y="38" text-anchor="middle" font-size="20" font-weight="800" fill="#b85a2b">1 · Coffee app on a flaky network</text>
  <rect x="28" y="62" width="152" height="130" rx="10" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <text x="104" y="94" text-anchor="middle" font-size="18" font-weight="800" fill="#245077">Phone app</text>
  <text x="104" y="122" text-anchor="middle" font-size="16" fill="#444">Tap "Order"</text>
  <text x="104" y="146" text-anchor="middle" font-size="16" fill="#c0392b">network drops</text>
  <text x="104" y="172" text-anchor="middle" font-size="16" fill="#444">retries ×2</text>

  <rect x="198" y="66" width="134" height="30" rx="15" fill="#fff3c4" stroke="#e08a1e" stroke-width="2"/>
  <text x="265" y="86" text-anchor="middle" font-size="16" font-weight="800" fill="#9a4a12">Order #7f3c</text>
  <line x1="184" y1="118" x2="342" y2="118" stroke="#b85a2b" stroke-width="3" marker-end="url(#m-ev1)"/>
  <text x="265" y="111" text-anchor="middle" font-size="16" fill="#666">1st try</text>
  <line x1="184" y1="160" x2="342" y2="160" stroke="#b85a2b" stroke-width="3" stroke-dasharray="6 4" marker-end="url(#m-ev1)"/>
  <text x="265" y="182" text-anchor="middle" font-size="16" fill="#666">retry (same #)</text>

  <rect x="350" y="62" width="172" height="130" rx="10" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="436" y="94" text-anchor="middle" font-size="18" font-weight="800" fill="#1f6b40">Café counter</text>
  <text x="436" y="122" text-anchor="middle" font-size="16" fill="#444">Sees #7f3c</text>
  <text x="436" y="148" text-anchor="middle" font-size="16" fill="#1f6b40" font-weight="700">"Already</text>
  <text x="436" y="170" text-anchor="middle" font-size="16" fill="#1f6b40" font-weight="700">being made!"</text>

  <rect x="28" y="216" width="494" height="84" rx="10" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2"/>
  <text x="275" y="250" text-anchor="middle" font-size="18" font-weight="800" fill="#1f6b40">Same order # → 1 coffee, never 2</text>
  <text x="275" y="280" text-anchor="middle" font-size="16" fill="#444">In HTTP, that order number is <tspan font-weight="700" fill="#245077">Idempotency-Key</tspan></text>

  <!-- Right panel: Menu book -->
  <rect x="570" y="6" width="530" height="312" rx="14" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <text x="835" y="38" text-anchor="middle" font-size="20" font-weight="800" fill="#245077">2 · Flipping a 100-page menu book</text>

  <rect x="588" y="60" width="494" height="100" rx="10" fill="#fdf0ee" stroke="#c0392b" stroke-width="2"/>
  <text x="604" y="88" font-size="18" font-weight="800" fill="#a52a1d">OFFSET — count pages one by one</text>
  <rect x="604" y="106" width="54" height="36" rx="6" fill="#fff" stroke="#c0392b" stroke-width="2"/>
  <text x="631" y="130" text-anchor="middle" font-size="16" fill="#333">p.1</text>
  <line x1="660" y1="124" x2="674" y2="124" stroke="#c0392b" stroke-width="2" marker-end="url(#m-ev3)"/>
  <rect x="678" y="106" width="54" height="36" rx="6" fill="#fff" stroke="#c0392b" stroke-width="2"/>
  <text x="705" y="130" text-anchor="middle" font-size="16" fill="#333">p.2</text>
  <line x1="734" y1="124" x2="748" y2="124" stroke="#c0392b" stroke-width="2" marker-end="url(#m-ev3)"/>
  <rect x="752" y="106" width="54" height="36" rx="6" fill="#fff" stroke="#c0392b" stroke-width="2"/>
  <text x="779" y="130" text-anchor="middle" font-size="16" fill="#333">p.3</text>
  <text x="826" y="130" text-anchor="middle" font-size="20" font-weight="800" fill="#c0392b">…</text>
  <rect x="846" y="106" width="60" height="36" rx="6" fill="#fff" stroke="#c0392b" stroke-width="2"/>
  <text x="876" y="130" text-anchor="middle" font-size="16" fill="#333">p.99</text>
  <line x1="908" y1="124" x2="922" y2="124" stroke="#c0392b" stroke-width="2" marker-end="url(#m-ev3)"/>
  <rect x="926" y="106" width="68" height="36" rx="6" fill="#c0392b"/>
  <text x="960" y="130" text-anchor="middle" font-size="16" font-weight="800" fill="#fff">p.100</text>
  <text x="1038" y="130" text-anchor="middle" font-size="17" font-weight="800" fill="#a52a1d">slow!</text>

  <rect x="588" y="176" width="494" height="124" rx="10" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2"/>
  <text x="604" y="204" font-size="18" font-weight="800" fill="#1f6b40">CURSOR — jump straight via the index</text>
  <rect x="604" y="220" width="114" height="42" rx="8" fill="#fff" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="661" y="247" text-anchor="middle" font-size="18" font-weight="800" fill="#1f6b40">Index</text>
  <path d="M722,240 Q822,198 920,240" fill="none" stroke="#2f7d4f" stroke-width="3" marker-end="url(#m-ev2)"/>
  <text x="822" y="248" text-anchor="middle" font-size="16" font-weight="700" fill="#1f6b40">jump directly</text>
  <rect x="926" y="220" width="68" height="42" rx="8" fill="#2f7d4f"/>
  <text x="960" y="247" text-anchor="middle" font-size="16" font-weight="800" fill="#fff">p.100</text>
  <text x="1038" y="247" text-anchor="middle" font-size="17" font-weight="800" fill="#1f6b40">fast!</text>
  <text x="835" y="288" text-anchor="middle" font-size="16" fill="#444">Never print 500 items on one page — jump by key</text>
</svg>`;

/* ── SVG #2: Tie-breaker stability across pages ─────────────────────────────── */
const tieBreakerSvg = () => `<svg viewBox="0 0 1110 206" width="1110" height="206" font-family="Arial">
  <rect x="10" y="4" width="530" height="198" rx="12" fill="#fdf0ee" stroke="#c0392b" stroke-width="2.5"/>
  <text x="275" y="32" text-anchor="middle" font-size="19" font-weight="800" fill="#a52a1d">✗ ORDER BY start_at DESC (50 tied rows)</text>
  <rect x="26" y="46" width="236" height="114" rx="8" fill="#fff" stroke="#e3a59c" stroke-width="2"/>
  <text x="144" y="68" text-anchor="middle" font-size="16" font-weight="800" fill="#555">Page 1</text>
  <text x="40" y="94" font-size="16" font-family="Menlo,monospace" fill="#333">15:30 · id 999999</text>
  <rect x="32" y="102" width="224" height="24" rx="4" fill="#fde2e0"/>
  <text x="40" y="120" font-size="16" font-family="Menlo,monospace" font-weight="700" fill="#a52a1d">15:30 · id 979999</text>
  <text x="40" y="146" font-size="16" font-family="Menlo,monospace" fill="#333">15:30 · id 959999</text>

  <rect x="288" y="46" width="236" height="114" rx="8" fill="#fff" stroke="#e3a59c" stroke-width="2"/>
  <text x="406" y="68" text-anchor="middle" font-size="16" font-weight="800" fill="#555">Page 2</text>
  <rect x="294" y="76" width="224" height="24" rx="4" fill="#fde2e0"/>
  <text x="302" y="94" font-size="16" font-family="Menlo,monospace" font-weight="700" fill="#a52a1d">15:30 · id 979999 !</text>
  <text x="302" y="120" font-size="16" font-family="Menlo,monospace" fill="#333">15:30 · id 919999</text>
  <text x="302" y="146" font-size="16" fill="#a52a1d">(id 939999 skipped)</text>
  <text x="275" y="188" text-anchor="middle" font-size="16" font-weight="700" fill="#a52a1d">Tie order can shift → duplicates &amp; gaps</text>

  <rect x="570" y="4" width="530" height="198" rx="12" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="835" y="32" text-anchor="middle" font-size="19" font-weight="800" fill="#1f6b40">✓ ORDER BY start_at DESC, id DESC</text>
  <rect x="586" y="46" width="236" height="114" rx="8" fill="#fff" stroke="#9fd0b2" stroke-width="2"/>
  <text x="704" y="68" text-anchor="middle" font-size="16" font-weight="800" fill="#555">Page 1</text>
  <text x="600" y="94" font-size="16" font-family="Menlo,monospace" fill="#333">15:30 · id 999999</text>
  <text x="600" y="120" font-size="16" font-family="Menlo,monospace" fill="#333">15:30 · id 979999</text>
  <text x="600" y="146" font-size="16" font-family="Menlo,monospace" fill="#333">15:30 · id 959999</text>

  <rect x="848" y="46" width="236" height="114" rx="8" fill="#fff" stroke="#9fd0b2" stroke-width="2"/>
  <text x="966" y="68" text-anchor="middle" font-size="16" font-weight="800" fill="#555">Page 2</text>
  <text x="862" y="94" font-size="16" font-family="Menlo,monospace" fill="#1f6b40" font-weight="700">15:30 · id 939999</text>
  <text x="862" y="120" font-size="16" font-family="Menlo,monospace" fill="#1f6b40" font-weight="700">15:30 · id 919999</text>
  <text x="862" y="146" font-size="16" font-family="Menlo,monospace" fill="#1f6b40" font-weight="700">15:30 · id 899999</text>
  <text x="835" y="188" text-anchor="middle" font-size="16" font-weight="700" fill="#1f6b40">Unique id makes the order total &amp; stable</text>
</svg>`;

/* ── SVG #3: Deep pages — OFFSET scan vs B-tree cursor jump + timing bars ───── */
const deepPageSvg = () => `<svg viewBox="0 0 1110 354" width="1110" height="354" font-family="Arial">
  <defs>
    <marker id="m-dp" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#2f7d4f"/></marker>
  </defs>
  <!-- Row 1: OFFSET -->
  <text x="10" y="22" font-size="18" font-weight="800" fill="#a52a1d">OFFSET 999,900 — scans 1,000,000 rows, discards 999,900</text>
  <rect x="10" y="32" width="934" height="36" rx="6" fill="#fde2e0" stroke="#c0392b" stroke-width="2"/>
  <text x="477" y="56" text-anchor="middle" font-size="17" font-weight="700" fill="#a52a1d">999,900 rows read &amp; thrown away (rows=1000000)</text>
  <rect x="950" y="32" width="150" height="36" rx="6" fill="#2f7d4f"/>
  <text x="1025" y="56" text-anchor="middle" font-size="17" font-weight="800" fill="#fff">100 kept</text>

  <!-- Row 2: Keyset cursor -->
  <text x="10" y="96" font-size="18" font-weight="800" fill="#1f6b40">WHERE id &gt; 999900 — B-tree index seek jumps straight to row 999,901</text>
  <rect x="10" y="124" width="934" height="38" rx="6" fill="#f7f9fb" stroke="#bfbfbf" stroke-width="2" stroke-dasharray="7 5"/>
  <path d="M20,124 Q477,94 944,136" fill="none" stroke="#2f7d4f" stroke-width="3.5" marker-end="url(#m-dp)"/>
  <text x="477" y="149" text-anchor="middle" font-size="17" font-weight="700" fill="#1f6b40">skipped via bookings_pkey index (0 wasted rows)</text>
  <rect x="950" y="124" width="150" height="38" rx="6" fill="#2f7d4f"/>
  <text x="1025" y="149" text-anchor="middle" font-size="17" font-weight="800" fill="#fff">100 kept</text>

  <!-- Measured bars -->
  <rect x="10" y="182" width="1090" height="164" rx="12" fill="#eef4fa" stroke="#336791" stroke-width="2"/>
  <text x="28" y="210" font-size="18" font-weight="800" fill="#245077">Measured on PostgreSQL 16 (1,000,000 bookings, 100 rows returned)</text>

  <text x="28" y="246" font-size="17" font-family="Menlo,monospace" font-weight="700" fill="#a52a1d">OFFSET 999900</text>
  <rect x="242" y="226" width="500" height="26" rx="5" fill="#c0392b"/>
  <text x="754" y="246" font-size="17" font-weight="800" fill="#a52a1d">132.124 ms (HTTP 0.10–0.13 s)</text>

  <text x="28" y="284" font-size="17" font-family="Menlo,monospace" font-weight="700" fill="#b85a2b">SELECT count(*)</text>
  <rect x="242" y="264" width="141" height="26" rx="5" fill="#e08a1e"/>
  <text x="395" y="284" font-size="17" font-weight="700" fill="#b85a2b">37.247 ms (paid on every OFFSET page)</text>

  <text x="28" y="322" font-size="17" font-family="Menlo,monospace" font-weight="700" fill="#1f6b40">WHERE id &gt; 999900</text>
  <rect x="242" y="302" width="6" height="26" rx="3" fill="#2f7d4f"/>
  <text x="260" y="322" font-size="17" font-weight="800" fill="#1f6b40">0.045 ms (HTTP 0.004–0.010 s — nearly 3,000× faster in DB)</text>
</svg>`;

/* ── SVG #3b: Unbounded size DoS payload & latency bar ──────────────────────── */
const sizeDosSvg = () => `<svg viewBox="0 0 1110 92" width="1110" height="92" font-family="Arial">
  <rect x="10" y="2" width="1090" height="88" rx="10" fill="#fffaf5" stroke="#e3c9ae" stroke-width="2"/>
  <text x="28" y="34" font-size="17" font-weight="800" fill="#1f6b40">Bounded (1..100)</text>
  <rect x="200" y="15" width="8" height="24" rx="4" fill="#2f7d4f"/>
  <text x="220" y="34" font-size="17" font-weight="700" fill="#1f6b40">8.1 KB · 0.029–0.038 s (100 rows capped)</text>

  <text x="28" y="70" font-size="17" font-weight="800" fill="#a52a1d">Naive (no cap)</text>
  <rect x="200" y="51" width="500" height="24" rx="4" fill="#c0392b"/>
  <text x="714" y="70" font-size="17" font-weight="800" fill="#a52a1d">84.5 MB · 6.5–7.7 s (&gt;10,000× larger!)</text>
</svg>`;

/* ── SVG #4: Time-based blind SQL injection in ORDER BY ─────────────────────── */
const blindSqliSvg = () => `<svg viewBox="0 0 1110 198" width="1110" height="198" font-family="Arial">
  <defs>
    <marker id="m-sq1" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#c0392b"/></marker>
    <marker id="m-sq2" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#666"/></marker>
    <marker id="m-sq3" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#336791"/></marker>
  </defs>
  <rect x="10" y="8" width="318" height="182" rx="12" fill="#fdf0ee" stroke="#c0392b" stroke-width="2.5"/>
  <text x="169" y="36" text-anchor="middle" font-size="18" font-weight="800" fill="#a52a1d">Attacker injects into sort=</text>
  <text x="26" y="68" font-size="16" font-family="Menlo,monospace" fill="#333">CASE WHEN substr(</text>
  <text x="26" y="92" font-size="16" font-family="Menlo,monospace" fill="#333"> current_user, 1, 1) = ?</text>
  <text x="26" y="116" font-size="16" font-family="Menlo,monospace" font-weight="700" fill="#c0392b">THEN pg_sleep(3)</text>
  <text x="26" y="140" font-size="16" font-family="Menlo,monospace" fill="#333">ELSE 1 END</text>
  <text x="169" y="174" text-anchor="middle" font-size="16" fill="#666">Asks Yes / No via timing</text>

  <!-- Upper branch: YES -->
  <path d="M328,70 L368,50" stroke="#c0392b" stroke-width="3" marker-end="url(#m-sq1)"/>
  <rect x="372" y="24" width="96" height="44" rx="8" fill="#fff3c4" stroke="#e08a1e" stroke-width="2"/>
  <text x="420" y="52" text-anchor="middle" font-size="18" font-family="Menlo,monospace" font-weight="800" fill="#9a4a12">? = 'p'</text>
  <line x1="470" y1="46" x2="500" y2="46" stroke="#c0392b" stroke-width="3" marker-end="url(#m-sq1)"/>
  <rect x="504" y="14" width="214" height="66" rx="10" fill="#fdf0ee" stroke="#c0392b" stroke-width="2.5"/>
  <text x="611" y="42" text-anchor="middle" font-size="18" font-weight="800" fill="#a52a1d">3.006 s delay!</text>
  <text x="611" y="66" text-anchor="middle" font-size="16" fill="#333">YES → char 1 is 'p'</text>

  <!-- Lower branch: NO -->
  <path d="M328,128 L368,148" stroke="#666" stroke-width="3" marker-end="url(#m-sq2)"/>
  <rect x="372" y="128" width="96" height="44" rx="8" fill="#f5f5f5" stroke="#999" stroke-width="2"/>
  <text x="420" y="156" text-anchor="middle" font-size="18" font-family="Menlo,monospace" font-weight="800" fill="#555">? = 'x'</text>
  <line x1="470" y1="150" x2="500" y2="150" stroke="#666" stroke-width="3" marker-end="url(#m-sq2)"/>
  <rect x="504" y="118" width="214" height="66" rx="10" fill="#f7f7f7" stroke="#999" stroke-width="2"/>
  <text x="611" y="146" text-anchor="middle" font-size="18" font-weight="800" fill="#555">0.0036 s instant</text>
  <text x="611" y="170" text-anchor="middle" font-size="16" fill="#666">NO → try next letter</text>

  <line x1="720" y1="46" x2="752" y2="86" stroke="#336791" stroke-width="3" marker-end="url(#m-sq3)"/>
  <rect x="756" y="8" width="344" height="182" rx="12" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <text x="928" y="38" text-anchor="middle" font-size="18" font-weight="800" fill="#245077">Leaked letter by letter:</text>
  ${['p', 'o', 's', 't', 'g', 'r', 'e', 's'].map((ch, i) =>
    `<rect x="${772 + i * 39}" y="58" width="34" height="42" rx="6" fill="#fff" stroke="#336791" stroke-width="2"/>` +
    `<text x="${789 + i * 39}" y="86" text-anchor="middle" font-size="21" font-family="Menlo,monospace" font-weight="800" fill="#c0392b">${ch}</text>`
  ).join('')}
  <text x="928" y="132" text-anchor="middle" font-size="16" fill="#444">Then table names, then any column</text>
  <text x="928" y="164" text-anchor="middle" font-size="16" font-weight="800" fill="#1f6b40">Prepared "?" cannot bind ORDER BY</text>
</svg>`;

/* ── SVG #5: Real incident — Optus 2022 ─────────────────────────────────────── */
const optusSvg = () => `<svg viewBox="0 0 1110 138" width="1110" height="138" font-family="Arial">
  <defs>
    <marker id="m-op" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#b85a2b"/></marker>
  </defs>
  <rect x="10" y="10" width="295" height="118" rx="12" fill="#fdf0ee" stroke="#c0392b" stroke-width="2.5"/>
  <text x="157" y="44" text-anchor="middle" font-size="20" font-weight="800" fill="#a52a1d">Optus · Sep 2022</text>
  <text x="157" y="76" text-anchor="middle" font-size="16" fill="#333">Disclosed personal data theft</text>
  <text x="157" y="102" text-anchor="middle" font-size="16" fill="#555">current &amp; former customers</text>

  <line x1="308" y1="69" x2="346" y2="69" stroke="#b85a2b" stroke-width="3.5" marker-end="url(#m-op)"/>

  <rect x="350" y="10" width="420" height="118" rx="12" fill="#fff7ef" stroke="#e08a1e" stroke-width="2.5"/>
  <text x="560" y="44" text-anchor="middle" font-size="20" font-weight="800" fill="#b85a2b">OAIC 2025 court filing</text>
  <text x="560" y="76" text-anchor="middle" font-size="16" font-weight="700" fill="#333">“abused an unauthenticated,</text>
  <text x="560" y="102" text-anchor="middle" font-size="16" font-weight="700" fill="#333">internet-facing API”</text>

  <line x1="773" y1="69" x2="811" y2="69" stroke="#b85a2b" stroke-width="3.5" marker-end="url(#m-op)"/>

  <rect x="815" y="10" width="285" height="118" rx="12" fill="#fdf0ee" stroke="#a52a1d" stroke-width="3"/>
  <text x="957" y="48" text-anchor="middle" font-size="26" font-weight="800" fill="#a52a1d">~9.5 million</text>
  <text x="957" y="78" text-anchor="middle" font-size="17" font-weight="700" fill="#333">Australians affected</text>
  <text x="957" y="104" text-anchor="middle" font-size="16" fill="#666">(reported by iTnews, 2025)</text>
</svg>`;

/* ── SVG #6: Idempotency-Key state & decision flowchart ─────────────────────── */
const idempFlowSvg = () => `<svg viewBox="0 0 1110 364" width="1110" height="364" font-family="Arial">
  <defs>
    <marker id="m-id1" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#b85a2b"/></marker>
    <marker id="m-id2" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#2f7d4f"/></marker>
    <marker id="m-id3" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#336791"/></marker>
  </defs>
  <!-- Step 1: Request -->
  <rect x="10" y="122" width="218" height="116" rx="12" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <text x="119" y="156" text-anchor="middle" font-size="19" font-weight="800" fill="#245077">POST /bookings</text>
  <text x="119" y="186" text-anchor="middle" font-size="16" font-family="Menlo,monospace" fill="#333">Idempotency-Key</text>
  <text x="119" y="214" text-anchor="middle" font-size="16" fill="#555">hash = SHA-256(body)</text>

  <line x1="230" y1="180" x2="266" y2="180" stroke="#b85a2b" stroke-width="3" marker-end="url(#m-id1)"/>

  <!-- Step 2: Atomic DB claim -->
  <rect x="270" y="110" width="268" height="140" rx="12" fill="#fff7ef" stroke="#e08a1e" stroke-width="3"/>
  <text x="404" y="144" text-anchor="middle" font-size="19" font-weight="800" fill="#b85a2b">1) Atomic DB claim</text>
  <text x="404" y="174" text-anchor="middle" font-size="16" font-family="Menlo,monospace" fill="#333">INSERT ... ON CONFLICT</text>
  <text x="404" y="198" text-anchor="middle" font-size="16" font-family="Menlo,monospace" fill="#333">DO NOTHING</text>
  <text x="404" y="228" text-anchor="middle" font-size="16" font-weight="700" fill="#555">PK(key) → exactly 1 winner</text>

  <!-- Winner branch (top) -->
  <path d="M538,142 L572,62 L610,62" fill="none" stroke="#2f7d4f" stroke-width="3" marker-end="url(#m-id2)"/>
  <text x="564" y="50" text-anchor="middle" font-size="16" font-weight="800" fill="#1f6b40">won = 1</text>

  <rect x="614" y="14" width="222" height="96" rx="12" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="725" y="44" text-anchor="middle" font-size="18" font-weight="800" fill="#1f6b40">2) Winner works</text>
  <text x="725" y="70" text-anchor="middle" font-size="16" fill="#333">Insert booking row</text>
  <text x="725" y="94" text-anchor="middle" font-size="16" fill="#333">Save status + body</text>

  <line x1="838" y1="62" x2="872" y2="62" stroke="#2f7d4f" stroke-width="3" marker-end="url(#m-id2)"/>

  <rect x="876" y="14" width="224" height="96" rx="12" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="988" y="44" text-anchor="middle" font-size="18" font-weight="800" fill="#1f6b40">Return 201</text>
  <text x="988" y="70" text-anchor="middle" font-size="16" fill="#333">On error: DELETE key</text>
  <text x="988" y="94" text-anchor="middle" font-size="16" fill="#555">so client may retry</text>

  <!-- Loser branch (bottom) -->
  <path d="M538,218 L572,244 L610,244" fill="none" stroke="#336791" stroke-width="3" marker-end="url(#m-id3)"/>
  <text x="564" y="266" text-anchor="middle" font-size="16" font-weight="800" fill="#245077">won = 0</text>

  <rect x="614" y="196" width="134" height="96" rx="12" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <text x="681" y="236" text-anchor="middle" font-size="17" font-weight="800" fill="#245077">Read saved</text>
  <text x="681" y="262" text-anchor="middle" font-size="16" fill="#444">key row</text>

  <path d="M748,220 L782,162" stroke="#336791" stroke-width="2.5" marker-end="url(#m-id3)"/>
  <path d="M748,244 L782,244" stroke="#336791" stroke-width="2.5" marker-end="url(#m-id3)"/>
  <path d="M748,268 L782,322" stroke="#336791" stroke-width="2.5" marker-end="url(#m-id3)"/>

  <rect x="786" y="130" width="314" height="64" rx="10" fill="#fdf0ee" stroke="#c0392b" stroke-width="2.5"/>
  <text x="943" y="156" text-anchor="middle" font-size="17" font-weight="800" fill="#a52a1d">422 Unprocessable</text>
  <text x="943" y="180" text-anchor="middle" font-size="16" fill="#444">hash ≠ saved (different body)</text>

  <rect x="786" y="212" width="314" height="64" rx="10" fill="#fff7ef" stroke="#e08a1e" stroke-width="2.5"/>
  <text x="943" y="238" text-anchor="middle" font-size="17" font-weight="800" fill="#b85a2b">409 Conflict</text>
  <text x="943" y="262" text-anchor="middle" font-size="16" fill="#444">status IS NULL (in progress)</text>

  <rect x="786" y="294" width="314" height="64" rx="10" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="943" y="320" text-anchor="middle" font-size="16" font-weight="800" fill="#1f6b40">201 · Idempotent-Replayed: true</text>
  <text x="943" y="344" text-anchor="middle" font-size="16" fill="#444">exact saved status &amp; body</text>
</svg>`;

/* ── SVG #7: 10 parallel requests race (No key vs Idempotency-Key) ──────────── */
const parallelRaceSvg = () => `<svg viewBox="0 0 1110 176" width="1110" height="176" font-family="Arial">
  <defs>
    <marker id="m-pr1" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#c0392b"/></marker>
    <marker id="m-pr2" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#2f7d4f"/></marker>
  </defs>
  <!-- Left: without key -->
  <rect x="10" y="4" width="530" height="168" rx="12" fill="#fdf0ee" stroke="#c0392b" stroke-width="2.5"/>
  <text x="275" y="32" text-anchor="middle" font-size="19" font-weight="800" fill="#a52a1d">✗ No Idempotency-Key (10 parallel POSTs)</text>
  <rect x="28" y="54" width="132" height="76" rx="9" fill="#fff" stroke="#c0392b" stroke-width="2"/>
  <text x="94" y="86" text-anchor="middle" font-size="18" font-weight="800" fill="#333">10× POST</text>
  <text x="94" y="112" text-anchor="middle" font-size="16" fill="#666">same body</text>
  <line x1="162" y1="92" x2="192" y2="92" stroke="#c0392b" stroke-width="3" marker-end="url(#m-pr1)"/>
  <rect x="196" y="54" width="134" height="76" rx="9" fill="#fff" stroke="#c0392b" stroke-width="2"/>
  <text x="263" y="86" text-anchor="middle" font-size="18" font-weight="800" fill="#c0392b">10 × 201</text>
  <text x="263" y="112" text-anchor="middle" font-size="16" fill="#666">all insert</text>
  <line x1="332" y1="92" x2="362" y2="92" stroke="#c0392b" stroke-width="3" marker-end="url(#m-pr1)"/>
  <rect x="366" y="54" width="156" height="76" rx="9" fill="#c0392b"/>
  <text x="444" y="86" text-anchor="middle" font-size="18" font-weight="800" fill="#fff">count = 10</text>
  <text x="444" y="112" text-anchor="middle" font-size="16" fill="#fde2e0">10 bookings!</text>
  <text x="275" y="158" text-anchor="middle" font-size="16" fill="#a52a1d">Double-tap + auto-retry = duplicate rows</text>

  <!-- Right: with key -->
  <rect x="570" y="4" width="530" height="168" rx="12" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="835" y="32" text-anchor="middle" font-size="19" font-weight="800" fill="#1f6b40">✓ Idempotency-Key: k-binh-21 (10 parallel)</text>
  <rect x="588" y="54" width="132" height="76" rx="9" fill="#fff" stroke="#2f7d4f" stroke-width="2"/>
  <text x="654" y="86" text-anchor="middle" font-size="18" font-weight="800" fill="#333">10× POST</text>
  <text x="654" y="112" text-anchor="middle" font-size="16" fill="#666">same key</text>
  <line x1="722" y1="92" x2="752" y2="92" stroke="#2f7d4f" stroke-width="3" marker-end="url(#m-pr2)"/>
  <rect x="756" y="54" width="136" height="76" rx="9" fill="#fff" stroke="#2f7d4f" stroke-width="2"/>
  <text x="824" y="86" text-anchor="middle" font-size="18" font-weight="800" fill="#1f6b40">1 × 201</text>
  <text x="824" y="112" text-anchor="middle" font-size="16" font-weight="700" fill="#b85a2b">9 × 409</text>
  <line x1="894" y1="92" x2="924" y2="92" stroke="#2f7d4f" stroke-width="3" marker-end="url(#m-pr2)"/>
  <rect x="928" y="54" width="154" height="76" rx="9" fill="#2f7d4f"/>
  <text x="1005" y="86" text-anchor="middle" font-size="18" font-weight="800" fill="#fff">count = 1</text>
  <text x="1005" y="112" text-anchor="middle" font-size="16" fill="#dff3e7">1 booking!</text>
  <text x="835" y="158" text-anchor="middle" font-size="16" fill="#1f6b40">PRIMARY KEY serializes the race — zero Java locks</text>
</svg>`;

/* ── SVG #8: Opaque Base64 cursor pipeline for Practice ─────────────────────── */
const cursorPipeSvg = () => `<svg viewBox="0 0 1110 132" width="1110" height="132" font-family="Arial">
  <defs>
    <marker id="m-cp" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#b85a2b"/></marker>
  </defs>
  <rect x="10" y="12" width="265" height="108" rx="12" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <text x="142" y="42" text-anchor="middle" font-size="18" font-weight="800" fill="#245077">Last row on page</text>
  <text x="142" y="72" text-anchor="middle" font-size="17" font-family="Menlo,monospace" fill="#333">(start_at, id)</text>
  <text x="142" y="100" text-anchor="middle" font-size="16" fill="#555">row-value tie-breaker</text>

  <line x1="278" y1="66" x2="316" y2="66" stroke="#b85a2b" stroke-width="3.5" marker-end="url(#m-cp)"/>

  <rect x="320" y="12" width="326" height="108" rx="12" fill="#fff7ef" stroke="#e08a1e" stroke-width="2.5"/>
  <text x="483" y="42" text-anchor="middle" font-size="18" font-weight="800" fill="#b85a2b">Encode pair</text>
  <text x="483" y="72" text-anchor="middle" font-size="16" font-family="Menlo,monospace" fill="#333">2026-01-05T00:00:00Z|60000</text>
  <text x="483" y="100" text-anchor="middle" font-size="16" fill="#555">URL-safe Base64 (no padding)</text>

  <line x1="649" y1="66" x2="687" y2="66" stroke="#b85a2b" stroke-width="3.5" marker-end="url(#m-cp)"/>

  <rect x="691" y="12" width="409" height="108" rx="12" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="895" y="42" text-anchor="middle" font-size="18" font-weight="800" fill="#1f6b40">Opaque nextCursor</text>
  <text x="895" y="72" text-anchor="middle" font-size="16" font-family="Menlo,monospace" fill="#333">MjAyNi0wMS0wNVQwMDowMDowMFp8NjAwMDA</text>
  <text x="895" y="100" text-anchor="middle" font-size="16" fill="#555">client passes it back untouched</text>
</svg>`;

export const slides = lamDeck({ chuong: 'Chapter 4 — REST controllers', bai: '4.5' }, [
  /* 1. Cover */
  {
    cover: true,
    t: 'REST design:<br>status codes, pagination,<br>idempotency',
    sub: 'Make endpoints behave for front-ends, flaky mobile networks,<br>and attackers — measured on 1,000,000 PostgreSQL rows.',
  },

  /* 2. Learning goals */
  {
    t: 'What you will get from this lesson',
    giua: true,
    body: `${icards([
      [icBadge, 'Meaningful status codes', `Return ${c('201')} + absolute ${c('Location')}, ${c('204')}, ${c('404')}, and ${c('409')} from DB constraints — plus ${c('400')} vs ${c('422')} and ${c('401')} vs ${c('403')}.`],
      [icPages, 'Fast, safe pagination', `Compare offset (${c('Page<T>')}) vs keyset cursor (${c('Slice<T>')}) on 1M rows: <b>132 ms</b> vs <b>0.045 ms</b> in PostgreSQL.`],
      [icShield, 'Hacker corner & real breach', `Measure unbounded ${c('size')} DoS (<b>84.5 MB</b>, <b>7.7 s</b>), ${c('ORDER BY')} blind SQL injection, and the <b>Optus 2022</b> breach.`],
      [icKey, 'Safe POST retries', `Use ${c('Idempotency-Key')} + a primary key so <b>10 parallel requests</b> create exactly <b>1 booking</b>.`],
    ], 2, { fs: 20 })}
    ${box('Measured on a real stack', 'All outputs in this lesson ran on <b>Spring Boot 4.1.2</b>, <b>Java 21</b> (Temurin 21.0.12.1) and <b>PostgreSQL 16</b> with <b>1,000,000</b> generated bookings.', 'lam')}`,
  },

  /* 3. Everyday life first */
  {
    t: 'Everyday life first: coffee app & menu book',
    body: `${everydaySvg()}
    ${two(
      box('Idempotency-Key', 'Send the same key when retrying a POST; the server recognizes the intention and replays the first answer instead of creating duplicates.', 'xanh'),
      box('Pagination', 'Split large lists into bounded pages — and jump with an index (cursor) rather than counting pages one by one (offset).', 'lam'),
    )}`,
  },

  /* 4. Status codes overview */
  {
    t: 'Status codes that mean what they say',
    body: `${bang(
      ['Code', 'Meaning', 'When to return it in Spring'],
      [
        [c('200 OK'), 'Read succeeded', `${c('ResponseEntity.of(optional)')} when a row is present`],
        [c('201 Created'), 'New resource created', `${c('POST')} + absolute ${c('Location')} header + created body`],
        [c('204 No Content'), 'Succeeded, empty body', `${c('DELETE')} removed a row (${c('noContent().build()')})`],
        [c('404 Not Found'), 'Resource missing', `Empty ${c('Optional')}, or ${c('DELETE')} affected 0 rows`],
        [c('409 Conflict'), 'Conflicts with state', `DB ${c('UNIQUE')} violated, or idempotency key still in progress`],
        [c('422 Unprocessable'), 'Valid syntax, bad intent', `${c('Idempotency-Key')} reused with a different request body`],
      ],
      { crit: true, co: 19 },
    )}
    ${two(
      box('400 vs 422', '<b>400</b> = request itself is malformed or invalid (Ch. 5). <b>422</b> = well-formed, but cannot be processed as sent.', 'lam'),
      box('401 vs 403', '<b>401</b> = who are you? (not logged in). <b>403</b> = I know who you are, and the answer is no (Ch. 9).', ''),
    )}`,
  },

  /* 5. Creating & reading resources in Spring */
  {
    t: 'Creating & reading: 201 + Location and 200 / 404',
    body: `${java(`@PostMapping
public ResponseEntity<LabView> create(@RequestBody LabRequest r) {
    long id = db.sql("INSERT INTO labs(code, name, capacity) VALUES (?, ?, ?) RETURNING id")
        .params(r.code(), r.name(), r.capacity()).query(Long.class).single();
    URI loc = ServletUriComponentsBuilder.fromCurrentRequest() // http://host:port/labs
        .path("/{id}").buildAndExpand(id).toUri();             //  + /4
    return ResponseEntity.created(loc).body(new LabView(id, r.code(), r.name(), r.capacity()));
}
@GetMapping("/{id}")
public ResponseEntity<LabView> one(@PathVariable long id) {
    return ResponseEntity.of(db.sql("SELECT id, code, name, capacity FROM labs WHERE id = ?")
        .param(id).query(LabView.class).optional());           // empty Optional -> 404
}`, { sm: true, hl: [5, 6, 7, 11] })}
    ${two(
      term(`$ curl -i -X POST localhost:8080/labs \\
  -H 'Content-Type: application/json' \\
  -d '{"code":"SEC-04","name":"Lab Bảo mật","capacity":20}'
HTTP/1.1 201
Location: http://localhost:8080/labs/4
{"id":4,"code":"SEC-04","name":"Lab Bảo mật","capacity":20}`, { sm: true, hl: [4, 5] }),
      box('Why absolute Location?', `${c('fromCurrentRequest()')} reads scheme, host, port and path from the real request — right across ports and behind a reverse proxy once forwarded headers are set.`, 'xanh'),
      'r64',
    )}`,
  },

  /* 6. Conflict (409) & Delete (204/404) */
  {
    t: '409 Conflict & 204/404 delete: let PostgreSQL decide',
    body: `${two(
      java(`@DeleteMapping("/{id}")
public ResponseEntity<Void> delete(@PathVariable long id) {
    int n = db.sql("DELETE FROM labs WHERE id = ?")
        .param(id).update();
    return n == 0 ? ResponseEntity.notFound().build()
                  : ResponseEntity.noContent().build();
}
@ExceptionHandler(DuplicateKeyException.class)
public ResponseEntity<Map<String, String>> duplicate() {
    return ResponseEntity.status(409)
        .body(Map.of("error", "lab code already exists"));
}`, { sm: true, hl: [5, 6, 8, 10] }),
      term(`$ curl -i -X POST … -d '{"code":"SEC-04",…}'
HTTP/1.1 409
{"error":"lab code already exists"}

$ curl -i -X DELETE localhost:8080/labs/4
HTTP/1.1 204

$ curl -i -X DELETE localhost:8080/labs/4
HTTP/1.1 404
Content-Length: 0`, { sm: true, hl: [2, 6, 9] }),
      'r64',
    )}
    ${vsd(
      `<p style="font-size:20px;margin:0">Check with ${c('SELECT')} before ${c('INSERT')}: two concurrent requests can both see “not found”, then one crashes with a 500 error.</p>`,
      `<p style="font-size:20px;margin:0">Let PostgreSQL’s ${c('UNIQUE(code)')} arbitrate. Spring translates it to ${c('DuplicateKeyException')} → handler returns <b>409 Conflict</b>.</p>`,
      '✗ Race condition: SELECT then INSERT',
      '✓ Atomic: DB UNIQUE + @ExceptionHandler',
    )}`,
  },

  /* 7. Offset pagination, done carefully */
  {
    t: 'Offset pagination, done carefully (1,000,000 bookings)',
    body: `<p style="font-size:20px;margin:0">Benchmark table: <b>1,000,000</b> rows in ${c('bookings')}, 50 rows per 30-min ${c('start_at')} slot, indexed on ${c('(start_at, id)')}.</p>
    ${java(`private static final Map<String, String> SORTABLE =
    Map.of("id", "id", "startAt", "start_at", "labCode", "lab_code");
@GetMapping("/bookings") // ?page=0&size=20&sort=startAt,desc
public Page<BookingView> page(@RequestParam(defaultValue="0") int page,
    @RequestParam(defaultValue="20") int size, @RequestParam(defaultValue="id,asc") String sort) {
    size = Math.clamp(size, 1, 100); page = Math.max(page, 0);     // never trust client size
    String[] s = sort.split(","); String col = SORTABLE.get(s[0]); // whitelist for ORDER BY
    if (col == null) throw new IllegalArgumentException("cannot sort by " + s[0]);
    String dir = s.length > 1 && s[1].equalsIgnoreCase("desc") ? "DESC" : "ASC";
    var items = db.sql("SELECT … FROM bookings ORDER BY " + col + " " + dir
        + ", id " + dir + " LIMIT ? OFFSET ?").params(size, (long) page * size)…;
    long total = db.sql("SELECT count(*) FROM bookings").query(Long.class).single();
    return new Page<>(items, page, size, total, (int) Math.ceil((double) total / size));
}`, { sm: true, hl: [6, 7, 11] })}
    ${term(`$ curl 'localhost:8080/bookings?page=0&size=3&sort=startAt,desc'
{"items":[{"id":999999,"labCode":"AI-01","student":"sv4999","startAt":"2027-02-25T15:30:00Z"},
  {"id":979999,…}, {"id":959999,…}], "page":0,"size":3,"totalItems":1000000,"totalPages":333334}`, { sm: true, hl: [3] })}`,
  },

  /* 8. The four guardrails of pagination */
  {
    t: 'Four guardrails every list endpoint needs',
    body: `${tieBreakerSvg()}
    ${icards([
      [icPages, 'Page&lt;T&gt; envelope', `Return ${c('items')}, ${c('page')}, ${c('size')}, ${c('totalItems')}, ${c('totalPages')} so a UI draws “page 1 of 333,334” (same as Spring Data ${c('Page')}, Ch. 6).`],
      [icGauge, 'Math.clamp(size, 1, 100)', `${c('?size=1000000')} still answers with 100 items. Never let the client choose how much work your server does.`],
      [icBadge, 'Unique tie-breaker', `Always add ${c(', id')} to ${c('ORDER BY')} so rows sharing the same ${c('start_at')} never jump between pages.`],
      [icFilter, 'Whitelist sort columns', `${c('ORDER BY')} cannot take a ${c('?')} parameter — map names through ${c('SORTABLE')} and reject unknown fields with <b>400</b>.`],
    ], 2, { fs: 18 })}`,
  },

  /* 9. Keyset (cursor) pagination */
  {
    t: 'Keyset (cursor) pagination in Spring',
    body: `${java(`public record Slice<T>(List<T> items, String nextCursor) {}
@GetMapping("/bookings/after") // ?after=<last id of previous page>&size=20
public Slice<BookingView> after(@RequestParam(defaultValue = "0") long after,
                                @RequestParam(defaultValue = "20") int size) {
    size = Math.clamp(size, 1, 100);
    var items = db.sql("SELECT id, lab_code, student, start_at FROM bookings WHERE id > ? ORDER BY id LIMIT ?")
        .params(after, size).query(BookingView.class).list();
    String next = items.size() < size ? null : String.valueOf(items.getLast().id());
    return new Slice<>(items, next);
}`, { sm: true, hl: [6, 8] })}
    ${term(`$ curl 'localhost:8080/bookings/after?size=3'
{"items":[{"id":1,"labCode":"IOT-02",…},{"id":2,…},{"id":3,"labCode":"AI-01",…}],"nextCursor":"3"}
$ curl 'localhost:8080/bookings/after?after=3&size=3'
{"items":[{"id":4,"labCode":"IOT-02",…},{"id":5,…},{"id":6,"labCode":"AI-01",…}],"nextCursor":"6"}`, { sm: true, hl: [2, 4] })}
    ${box('No count(*), constant speed', `The client hands back ${c('nextCursor')} as ${c('after=3')}. When ${c('items.size() < size')}, ${c('nextCursor')} is ${c('null')} — end of list, zero full-table count.`, 'xanh')}`,
  },

  /* 10. Deep pages benchmark (SVG) */
  {
    t: 'Deep pages: OFFSET vs cursor on 1,000,000 rows',
    body: `${deepPageSvg()}
    ${box('Why deep offsets kill databases under load', 'OFFSET work grows linearly with page depth, and each request also pays <b>37.247 ms</b> for <code>count(*)</code>. A cursor jumps straight into the index in <b>0.045 ms</b> at any depth.', 'do2')}`,
  },

  /* 11. EXPLAIN ANALYZE & Offset vs Cursor trade-offs */
  {
    t: 'EXPLAIN ANALYZE proof & offset vs cursor trade-offs',
    body: `${term(`$ psql -c "EXPLAIN ANALYZE SELECT … ORDER BY id LIMIT 100 OFFSET 999900"
-> Index Scan using bookings_pkey (actual time=0.031..110.739 rows=1000000 loops=1)
Execution Time: 132.124 ms
$ psql -c "EXPLAIN ANALYZE SELECT … WHERE id > 999900 ORDER BY id LIMIT 100"
-> Index Scan using bookings_pkey (actual time=0.012..0.019 rows=100 loops=1)
   Index Cond: (id > 999900)
Execution Time: 0.045 ms
$ psql -c "EXPLAIN ANALYZE SELECT count(*) FROM bookings"  →  Execution Time: 37.247 ms`, { sm: true, hl: [3, 7], title: 'psql · PostgreSQL 16 (1,000,000 bookings)' })}
    ${bang(
      ['Criterion', 'Offset (page / size)', 'Keyset / Cursor (after / cursor)'],
      [
        ['Deep-page speed', 'Slows with depth (<b>132 ms</b> + <b>37 ms</b> count)', '<span class="xanh">Constant</span> (<b>0.045 ms</b> at any depth)'],
        ['Jump to page N', '<span class="xanh">Yes</span> — plus total pages for UI pager', 'No — next / previous only'],
        ['New rows inserted', 'Pages shift → duplicates or skipped rows', '<span class="xanh">Stable</span> — anchored to last key'],
        ['Best use case', 'Admin tables where humans click page numbers', 'Feeds, infinite scroll, sync, exports'],
      ],
      { crit: true, co: 19 },
    )}`,
  },

  /* 12. Hacker corner (1/2): Unbounded size DoS */
  {
    t: 'Hacker corner (1/2): unbounded size = instant DoS',
    body: `${two(
      java(`// WRONG — unbounded size & raw sort
@GetMapping("/naive/bookings")
public List<BookingView> naive(
  @RequestParam(defaultValue="20") int size,
  @RequestParam(defaultValue="id") String sort) {
  return db.sql("SELECT … FROM bookings"
    + " ORDER BY " + sort + " LIMIT " + size)
    .query(BookingView.class).list();
}`, { sm: true, hl: [7] }),
      term(`# Bounded (clamp 1..100): ?size=1000000
200  8130 byte      0.029227s
200  8130 byte      0.038123s
200  8130 byte      0.035904s
# Naive (no limit): /naive/bookings?size=1000000
200  84555564 byte  7.669076s
200  84555564 byte  6.705522s
200  84555564 byte  6.475488s`, { sm: true, hl: [6, 7, 8] }),
    )}
    ${sizeDosSvg()}
    ${vsd(
      `<p style="font-size:19px;margin:0">One request with ${c('size=1000000')} produces <b>84.5 MB</b> of JSON and burns <b>6.5–7.7 s</b> of DB, CPU and heap. Repeat from a few clients and the API is down.</p>`,
      `<p style="font-size:19px;margin:0">${c('Math.clamp(size, 1, 100)')} caps every request at <b>8 KB</b> in <b>~30 ms</b>. A single line protects database, memory and bandwidth.</p>`,
      '✗ Unbounded size (denial of service)',
      '✓ Server-side cap (Math.clamp)',
    )}`,
  },

  /* 13. Hacker corner (2/2): Blind SQL injection in ORDER BY */
  {
    t: 'Hacker corner (2/2): blind SQL injection in ORDER BY',
    body: `${blindSqliSvg()}
    ${term(`$ curl … /naive/bookings --data-urlencode "sort=id"                             → 0.003095s
$ curl … /naive/bookings --data-urlencode "sort=(SELECT 1 FROM pg_sleep(3))"    → 3.008681s
$ curl … /naive/bookings --data-urlencode "sort=(CASE WHEN … ='p' THEN pg_sleep(3) …)" → 3.006029s
$ curl … /naive/bookings --data-urlencode "sort=(CASE WHEN … ='x' THEN pg_sleep(3) …)" → 0.003621s
# Same payload against whitelisted /bookings:
$ curl -s -G localhost:8080/bookings --data-urlencode 'sort=(SELECT 1 FROM pg_sleep(3))'
{"error":"cannot sort by (SELECT 1 FROM pg_sleep(3))"}`, { sm: true, hl: [2, 3, 7] })}
    ${box('Why prepared statements do not save ORDER BY', `SQL identifiers (column names, ${c('ASC')}/${c('DESC')}) cannot be bound with ${c('?')}. Only mapping client input through a fixed whitelist blocks injection with HTTP <b>400</b>.`, 'xanh')}`,
  },

  /* 14. Real incident: Optus 2022 */
  {
    t: 'Real incident: Optus, Australia (2022)',
    body: `${optusSvg()}
    <p style="font-size:20px;margin:0">An API that answers anyone, with no limit on how many records it returns or how fast, is <b>a database export with extra steps</b>.</p>
    ${icards([
      [icLock, 'Authentication', 'Require auth on every non-public endpoint (Ch. 9).'],
      [icGauge, 'Cap page size', `Always clamp ${c('size')} server-side (${c('1..100')}).`],
      [icClock, 'Rate limiting', 'Throttle request rate per client (Ch. 10).'],
      [icFilter, 'Whitelist sort fields', `Never concatenate ${c('sort')} or ${c('order')} into SQL.`],
      [icShield, 'Prevent ID scraping', 'Use non-guessable public IDs or object-level auth (IDOR, Ch. 10).'],
      [icEye, 'Monitor volumes', 'Alert on unusual record volumes and export spikes.'],
    ], 3, { fs: 17 })}`,
  },

  /* 15. Idempotency-Key flowchart */
  {
    t: 'Idempotency-Key: retrying a POST safely',
    body: `<p style="font-size:21px;margin:0"><b>GET</b>, <b>PUT</b> and <b>DELETE</b> can be retried; <b>POST</b> cannot — unless the client sends an ${c('Idempotency-Key')} identifying <i>this intention</i>.</p>
    ${idempFlowSvg()}
    ${box('No Java locks needed', 'PostgreSQL’s <code>PRIMARY KEY(key)</code> guarantees only one request wins, even when ten arrive in the same millisecond.', 'lam')}`,
  },

  /* 16. Idempotency-Key in Spring */
  {
    t: 'Idempotency-Key in Spring: schema & controller',
    body: `${sql(`CREATE TABLE idempotency_keys (key text PRIMARY KEY, request_hash text NOT NULL,
    status_code int, body text, created_at timestamptz NOT NULL DEFAULT now());`, { sm: true })}
    ${java(`int won = db.sql("INSERT INTO idempotency_keys(key, request_hash) VALUES (?, ?) ON CONFLICT DO NOTHING")
    .params(key, hash).update();                       // hash = HexFormat + SHA-256(rawBody)
if (won == 0) {
    var s = db.sql("SELECT request_hash, status_code, body FROM idempotency_keys WHERE key = ?")…;
    if (!hash.equals(s[0])) return ResponseEntity.unprocessableContent().body(…); // 422 different body
    if (s[1] == null)       return ResponseEntity.status(409).body(…);           // 409 in progress
    return ResponseEntity.status((Integer) s[1])
        .header("Idempotent-Replayed", "true").body((String) s[2]);              // replay saved 201
}
try {
    String body = insert(rawBody);
    db.sql("UPDATE idempotency_keys SET status_code=201, body=? WHERE key=?").params(body, key).update();
    return ResponseEntity.status(201).body(body);
} catch (RuntimeException e) { db.sql("DELETE … WHERE key=?").param(key).update(); throw e; }`, { sm: true, hl: [1, 5, 6, 8, 14] })}
    ${box('Production hardening', 'Expire old keys (e.g. after <b>24 hours</b>) and <b>scope keys to the authenticated user</b> so one user can never read another user’s replayed response.', 'lam')}`,
  },

  /* 17. Proof on a real server: timeouts & 10 parallel requests */
  {
    t: 'Proof on a real server: timeouts & 10 parallel POSTs',
    body: `${parallelRaceSvg()}
    ${two(
      term(`# 1) Timeout (0.1s) then retry — NO key
curl: (28) Operation timed out after 100 ms
HTTP/1.1 201  {"id":1000002,"student":"an"}
SELECT count(*) WHERE student='an'  →  2

# 2) Same timeout + retry — WITH key
HTTP/1.1 201
Idempotent-Replayed: true
{"id":1000003,"student":"an"}
SELECT count(*) WHERE student='an'  →  1`, { sm: true, hl: [4, 8, 10] }),
      term(`# 3) Same key, DIFFERENT startAt body
HTTP/1.1 422
{"error":"Idempotency-Key reused with
          a different body"}

# 4) 10 parallel POSTs (student='binh')
With key    →  1×201, 9×409  → count = 1
Without key → 10×201         → count = 10`, { sm: true, hl: [2, 7, 8] }),
    )}
    <p style="font-size:19px;margin:0;color:#404040"><b>Why 9 requests got 409:</b> they arrived while request #1 was still running — retrying after it finishes returns the replayed <b>201</b>.</p>`,
  },

  /* 18. Compared with Node.js & at work */
  {
    t: 'At work, Node.js comparison & code review red flags',
    body: `${bang(
      ['Aspect', 'Spring Boot (this course)', 'Node.js / Express (API Design)'],
      [
        ['Hard part', 'PostgreSQL PK (race) + B-tree index (cursor)', '<b>Identical</b> — the database does the hard work'],
        ['Query params', `${c('@RequestParam int size')} — garbage ⇒ <b>400</b> free`, 'Strings by default — parse & validate by hand'],
        ['Unique error', `Spring translates to ${c('DuplicateKeyException')}`, `Check PostgreSQL code ${c("err.code === '23505'")}`],
        ['Where built', `Spring Boot 4 + ${c('JdbcClient')} (this lesson)`, 'Express middleware (API Design Ch. 1, 3, 5)'],
      ],
      { crit: true, co: 19 },
    )}
    ${icards([
      [icCard, 'Payment APIs (Stripe)', `Real payment APIs require ${c('Idempotency-Key')} on creates — mobile retries are normal, not exceptional.`],
      [icClock, '“Last page is slow”', `Classic ${c('OFFSET')} symptom. Use cursors for exports & infinite scroll; keep page numbers only where humans click them.`],
      [icFlag, 'Code review red flags', `Any ${c('+ sort +')} / ${c('+ size')} in SQL; an unbounded list endpoint; or ${c('if (!exists) insert')} for uniqueness.`],
    ], 3, { fs: 18 })}
    ${box('PR review checklist — ship only if all 4 hold', `Every list endpoint caps ${c('size')} · every ${c('ORDER BY')} uses a whitelist + unique tie-breaker · unique writes rely on DB constraints (<b>409</b>) · retriable ${c('POST')}s accept ${c('Idempotency-Key')}.`, 'xanh')}`,
  },

  /* 19. Practice (25 min) */
  {
    t: 'Practice (25 min): build GET /bookings/timeline',
    body: `${steps([
      `Add ${c('GET /bookings/timeline?cursor=…&size=…')}: return bookings ordered by ${c('start_at')} using <b>keyset pagination</b>.`,
      `Many bookings share the same ${c('start_at')} — <b>no booking may be skipped or repeated</b> between pages.`,
      `Make the cursor <b>opaque</b> to the client (Base64-encoded so clients cannot construct or depend on its internals).`,
    ])}
    ${cursorPipeSvg()}
    ${box('Done when', `Following ${c('nextCursor')} returns consecutive pages with zero duplicates, and a cursor near the end of 1,000,000 rows answers in a few milliseconds (using the ${c('(start_at, id)')} index).`, 'xanh')}`,
  },

  /* 20. Solution: TimelineController */
  {
    t: 'Solution: row-value comparison (start_at, id) &gt; (?, ?)',
    body: `${java(`size = Math.clamp(size, 1, 100); Instant afterTime = Instant.EPOCH; long afterId = 0;
if (cursor != null) {
    String[] p = new String(Base64.getUrlDecoder().decode(cursor), UTF_8).split("\\\\|");
    afterTime = Instant.parse(p[0]); afterId = Long.parseLong(p[1]);
}
var items = db.sql("""
    SELECT id, lab_code, student, start_at FROM bookings
    WHERE (start_at, id) > (?, ?) ORDER BY start_at, id LIMIT ?""")
    .params(Timestamp.from(afterTime), afterId, size).query(BookingView.class).list();
String next = items.size() < size ? null : Base64.getUrlEncoder().withoutPadding()
    .encodeToString((items.getLast().startAt() + "|" + items.getLast().id()).getBytes(UTF_8));
return new Slice(items, next);`, { sm: true, hl: [3, 8, 10, 11] })}
    ${term(`$ curl 'localhost:8080/bookings/timeline?size=3'
{"items":[{"id":20000,…},{"id":40000,…},{"id":60000,…}],"nextCursor":"MjAyNi0wMS0wNVQwMDowMDowMFp8NjAwMDA"}
$ echo MjAyNi0wMS0wNVQwMDowMDowMFp8NjAwMDA | base64 -d  →  2026-01-05T00:00:00Z|60000
$ curl -s -o /dev/null -w '%{time_total}s\\n' 'localhost:8080/bookings/timeline?size=100&cursor=…'
0.016749s  ·  0.023285s  ·  0.019307s   # near end of 1,000,000 rows — single index range scan!`, { sm: true, hl: [3, 5] })}`,
  },

  /* 21. Check yourself */
  {
    t: 'Check yourself',
    to: true,
    giua: true,
    body: `<ol>
      <li>What should a ${c('POST')} that creates a resource return — and why should PostgreSQL ${c('UNIQUE')} decide duplicates instead of a pre-check ${c('SELECT')}?</li>
      <li>Why can’t a prepared statement ${c('?')} protect ${c('ORDER BY')}, and when should you pick a <b>cursor</b> over <b>offset</b>?</li>
      <li>In an ${c('Idempotency-Key')} flow, when do you return <b>201</b>, <b>409</b>, and <b>422</b>?</li>
    </ol>
    ${box('Answers', '1) <b>201 Created</b> + absolute <code>Location</code> header + created body; <code>UNIQUE</code> + <code>DuplicateKeyException</code> → <b>409</b> avoids the check-then-insert race. 2) Identifiers cannot be bound as SQL parameters — use a whitelist; pick a cursor for deep/infinite lists (0.045 ms vs 132 ms) and always add a unique tie-breaker. 3) <b>201</b> (+ <code>Idempotent-Replayed: true</code> on replay), <b>409</b> while the first request is still in progress, <b>422</b> if the key is reused with a different body.', 'xanh')}`,
  },

  /* 22. Summary */
  {
    t: 'Summary & next lesson',
    giua: true,
    body: `<ul>
      <li><b>Status codes:</b> ${c('201')} + absolute ${c('Location')}, ${c('204')}, ${c('404')}, and ${c('409')} from DB constraints — let PostgreSQL arbitrate races.</li>
      <li><b>Pagination:</b> cap ${c('size')}, whitelist ${c('sort')}, add a unique tie-breaker; use a cursor for deep or infinite lists (<b>132 ms</b> vs <b>0.045 ms</b>).</li>
      <li><b>Security:</b> raw ${c('sort')} in ${c('ORDER BY')} = full blind SQL injection; unbounded ${c('size')} = denial of service.</li>
      <li><b>Idempotency:</b> ${c('Idempotency-Key')} + primary key made <b>10 parallel retries</b> create exactly <b>1 booking</b>.</li>
    </ul>
    <div style="display:flex;flex-wrap:wrap;gap:10px">${kw('Location header', 'with 201')} ${kw('Offset', 'LIMIT / OFFSET')} ${kw('Keyset / cursor', 'WHERE key > last')} ${kw('Tie-breaker', ', id')} ${kw('Idempotency-Key', 'safe POST retry')} ${kw('Blind SQLi', 'timing leak')}</div>
    ${box('Next & go deeper', 'Next: <b>Lesson 4.6 — Lab 4</b> (put Chapter 4 REST controllers together). Further reading: <b>RFC 9110</b> (HTTP status codes) · <b>Use The Index, Luke — No offset</b>.', 'lam')}`,
  },
]);
