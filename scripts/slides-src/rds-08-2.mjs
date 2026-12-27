/**
 * rds-08-2 — Redis · Chapter 8 · Lesson 8.2 "Streams: a log that remembers" (slide EN).
 * Source: ngu-canh/bai-web.html (Chapter 8 · Lesson 8.2). All commands, outputs & measurements are real.
 */
import { lamDeck, redisCli, term, runRedis, bang, two, cot, box, steps, cards, icards, iconSvg, flow, vsd, c } from './_rds-chung.mjs';

export const deck = {
  key: 'rds-08-2',
  code: 'RDS 8.2',
  title: 'Streams: a log that remembers',
  sub: 'XADD · XRANGE · XREAD · MAXLEN ~ · MINID · XDEL',
};

/* SVG #1 (Slide 3): Everyday analogy — Pub/Sub vs List vs Stream. */
const analogySvg = () => `<svg viewBox="0 0 1110 300" width="1110" height="300" font-family="Arial">
  <defs>
    <marker id="arO" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#b85a2b"/></marker>
    <marker id="arG" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#2f7d4f"/></marker>
  </defs>
  <!-- Panel 1: Pub/Sub = Live radio -->
  <rect x="10" y="10" width="340" height="280" rx="14" fill="#fdf0ee" stroke="#c0392b" stroke-width="2.5"/>
  <text x="180" y="46" text-anchor="middle" font-size="22" font-weight="800" fill="#a52a1d">Pub/Sub = Live radio</text>
  <line x1="180" y1="128" x2="180" y2="86" stroke="#c0392b" stroke-width="4" stroke-linecap="round"/>
  <circle cx="180" cy="82" r="6" fill="#c0392b"/>
  <path d="M155,70 A30,30 0 0,0 155,104" fill="none" stroke="#c0392b" stroke-width="3"/>
  <path d="M205,70 A30,30 0 0,1 205,104" fill="none" stroke="#c0392b" stroke-width="3"/>
  <path d="M140,58 A48,48 0 0,0 140,116" fill="none" stroke="#c0392b" stroke-width="2.5" opacity=".55"/>
  <path d="M220,58 A48,48 0 0,1 220,116" fill="none" stroke="#c0392b" stroke-width="2.5" opacity=".55"/>
  <rect x="42" y="148" width="276" height="44" rx="8" fill="#fff" stroke="#e3a59c" stroke-width="2"/>
  <text x="180" y="176" text-anchor="middle" font-size="18" font-weight="700" fill="#a52a1d">No recording at all</text>
  <text x="180" y="226" text-anchor="middle" font-size="17" fill="#444">Offline for 5 seconds?</text>
  <text x="180" y="252" text-anchor="middle" font-size="17" font-weight="700" fill="#a52a1d">Those messages are gone.</text>

  <!-- Panel 2: List = Ticket dispenser -->
  <rect x="385" y="10" width="340" height="280" rx="14" fill="#fff7ef" stroke="#e08a1e" stroke-width="2.5"/>
  <text x="555" y="46" text-anchor="middle" font-size="22" font-weight="800" fill="#b85a2b">List = Ticket dispenser</text>
  <rect x="425" y="74" width="76" height="48" rx="6" fill="#e08a1e" fill-opacity=".18" stroke="#e08a1e" stroke-width="2"/>
  <text x="463" y="104" text-anchor="middle" font-size="18" font-weight="700" fill="#b85a2b">#3</text>
  <rect x="511" y="74" width="76" height="48" rx="6" fill="#e08a1e" fill-opacity=".18" stroke="#e08a1e" stroke-width="2"/>
  <text x="549" y="104" text-anchor="middle" font-size="18" font-weight="700" fill="#b85a2b">#2</text>
  <rect x="615" y="74" width="76" height="48" rx="6" fill="#fff" stroke="#b85a2b" stroke-width="2" stroke-dasharray="5 4"/>
  <text x="653" y="104" text-anchor="middle" font-size="18" font-weight="700" fill="#b85a2b">#1</text>
  <line x1="590" y1="98" x2="611" y2="98" stroke="#b85a2b" stroke-width="2.5" marker-end="url(#arO)"/>
  <rect x="417" y="148" width="276" height="44" rx="8" fill="#fff" stroke="#e3c9ae" stroke-width="2"/>
  <text x="555" y="176" text-anchor="middle" font-size="18" font-weight="700" fill="#b85a2b">Pop tears the ticket off</text>
  <text x="555" y="226" text-anchor="middle" font-size="17" fill="#444">One reader wins; if it crashes,</text>
  <text x="555" y="252" text-anchor="middle" font-size="17" font-weight="700" fill="#b85a2b">that item is lost.</text>

  <!-- Panel 3: Stream = Numbered logbook -->
  <rect x="760" y="10" width="340" height="280" rx="14" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="930" y="46" text-anchor="middle" font-size="22" font-weight="800" fill="#1f6b40">Stream = Logbook</text>
  <rect x="786" y="72" width="66" height="48" rx="6" fill="#2f7d4f" fill-opacity=".16" stroke="#2f7d4f" stroke-width="2"/>
  <text x="819" y="102" text-anchor="middle" font-size="17" font-weight="700" fill="#1f6b40">001</text>
  <rect x="862" y="72" width="66" height="48" rx="6" fill="#2f7d4f" fill-opacity=".16" stroke="#2f7d4f" stroke-width="2"/>
  <text x="895" y="102" text-anchor="middle" font-size="17" font-weight="700" fill="#1f6b40">002</text>
  <rect x="938" y="72" width="66" height="48" rx="6" fill="#2f7d4f" fill-opacity=".16" stroke="#2f7d4f" stroke-width="2"/>
  <text x="971" y="102" text-anchor="middle" font-size="17" font-weight="700" fill="#1f6b40">003</text>
  <rect x="1014" y="72" width="62" height="48" rx="6" fill="#fff" stroke="#2f7d4f" stroke-width="2" stroke-dasharray="4 3"/>
  <text x="1045" y="102" text-anchor="middle" font-size="18" font-weight="700" fill="#2f7d4f">+…</text>
  <text x="819" y="140" text-anchor="middle" font-size="16" font-weight="700" fill="#336791">▲ A</text>
  <text x="971" y="140" text-anchor="middle" font-size="16" font-weight="700" fill="#b85a2b">▲ B</text>
  <rect x="792" y="152" width="276" height="40" rx="8" fill="#fff" stroke="#9fd0b2" stroke-width="2"/>
  <text x="930" y="178" text-anchor="middle" font-size="18" font-weight="700" fill="#1f6b40">Still there after reading</text>
  <text x="930" y="226" text-anchor="middle" font-size="17" fill="#444">Append-only, sortable IDs.</text>
  <text x="930" y="252" text-anchor="middle" font-size="17" font-weight="700" fill="#1f6b40">Replay &amp; redelivery work.</text>
</svg>`;

/* SVG #2 (Slide 5): Anatomy of an entry ID (ms-seq) + flat field/value map. */
const entryAnatomySvg = () => `<svg viewBox="0 0 1110 260" width="1110" height="260" font-family="Arial">
  <defs>
    <marker id="arB" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#336791"/></marker>
  </defs>
  <!-- Left container: Entry ID -->
  <rect x="10" y="10" width="530" height="240" rx="14" fill="#fafcff" stroke="#336791" stroke-width="2.5"/>
  <text x="275" y="44" text-anchor="middle" font-size="21" font-weight="800" fill="#245077">Entry ID: milliseconds - sequence</text>

  <rect x="36" y="68" width="320" height="62" rx="10" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <text x="196" y="110" text-anchor="middle" font-size="31" font-weight="800" fill="#245077" font-family="Menlo,monospace">1755949214883</text>

  <text x="382" y="110" text-anchor="middle" font-size="34" font-weight="800" fill="#666" font-family="Menlo,monospace">-</text>

  <rect x="408" y="68" width="106" height="62" rx="10" fill="#fff7ef" stroke="#e08a1e" stroke-width="2.5"/>
  <text x="461" y="110" text-anchor="middle" font-size="31" font-weight="800" fill="#b85a2b" font-family="Menlo,monospace">1</text>

  <line x1="196" y1="130" x2="196" y2="158" stroke="#336791" stroke-width="2.5"/>
  <text x="196" y="182" text-anchor="middle" font-size="18" font-weight="700" fill="#245077">Server clock (ms)</text>
  <text x="196" y="206" text-anchor="middle" font-size="16" fill="#555">Unix epoch milliseconds</text>

  <line x1="461" y1="130" x2="461" y2="158" stroke="#e08a1e" stroke-width="2.5"/>
  <text x="461" y="182" text-anchor="middle" font-size="18" font-weight="700" fill="#b85a2b">Sequence</text>
  <text x="461" y="206" text-anchor="middle" font-size="16" fill="#555">same ms → +1</text>

  <text x="275" y="236" text-anchor="middle" font-size="17" font-weight="700" fill="#1f6b40">Unique &amp; strictly increasing → "after X" is cheap</text>

  <!-- Connecting arrow -->
  <line x1="544" y1="130" x2="594" y2="130" stroke="#336791" stroke-width="3.5" marker-end="url(#arB)"/>

  <!-- Right container: Entry body -->
  <rect x="602" y="10" width="498" height="240" rx="14" fill="#f6fbf8" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="851" y="44" text-anchor="middle" font-size="21" font-weight="800" fill="#1f6b40">Entry payload: flat field / value pairs</text>

  <rect x="634" y="66" width="170" height="40" rx="7" fill="#eef4fa" stroke="#336791" stroke-width="2"/>
  <text x="719" y="93" text-anchor="middle" font-size="20" font-weight="700" fill="#245077" font-family="Menlo,monospace">sku</text>
  <rect x="820" y="66" width="248" height="40" rx="7" fill="#fff" stroke="#9fd0b2" stroke-width="2"/>
  <text x="944" y="93" text-anchor="middle" font-size="20" fill="#333" font-family="Menlo,monospace">"4201"</text>

  <rect x="634" y="116" width="170" height="40" rx="7" fill="#eef4fa" stroke="#336791" stroke-width="2"/>
  <text x="719" y="143" text-anchor="middle" font-size="20" font-weight="700" fill="#245077" font-family="Menlo,monospace">qty</text>
  <rect x="820" y="116" width="248" height="40" rx="7" fill="#fff" stroke="#9fd0b2" stroke-width="2"/>
  <text x="944" y="143" text-anchor="middle" font-size="20" fill="#333" font-family="Menlo,monospace">"5"</text>

  <rect x="634" y="166" width="170" height="40" rx="7" fill="#eef4fa" stroke="#336791" stroke-width="2"/>
  <text x="719" y="193" text-anchor="middle" font-size="20" font-weight="700" fill="#245077" font-family="Menlo,monospace">user</text>
  <rect x="820" y="166" width="248" height="40" rx="7" fill="#fff" stroke="#9fd0b2" stroke-width="2"/>
  <text x="944" y="193" text-anchor="middle" font-size="20" fill="#333" font-family="Menlo,monospace">"9001"</text>

  <text x="851" y="236" text-anchor="middle" font-size="17" fill="#555">Like a small Hash — not a single opaque blob</text>
</svg>`;

/* SVG #3 (Slide 9): Crash/restart timeline — Pub/Sub gap vs Stream replay. */
const replayTimelineSvg = () => `<svg viewBox="0 0 1110 340" width="1110" height="340" font-family="Arial">
  <defs>
    <marker id="arGrn" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#2f7d4f"/></marker>
  </defs>
  <!-- Top Track: Pub/Sub -->
  <rect x="8" y="8" width="1094" height="148" rx="12" fill="#fffaf9" stroke="#e3a59c" stroke-width="2"/>
  <text x="26" y="48" font-size="21" font-weight="800" fill="#a52a1d">Pub/Sub</text>
  <text x="26" y="74" font-size="16" fill="#666">no storage</text>
  <line x1="175" y1="84" x2="1075" y2="84" stroke="#ccc" stroke-width="3"/>

  <!-- Offline zone Pub/Sub -->
  <rect x="320" y="24" width="510" height="118" rx="10" fill="#c0392b" fill-opacity=".11" stroke="#c0392b" stroke-width="2" stroke-dasharray="6 4"/>
  <text x="575" y="48" text-anchor="middle" font-size="17" font-weight="800" fill="#a52a1d">Offline / restarting — E2, E3, E4 lost forever</text>

  <circle cx="240" cy="84" r="22" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="240" y="90" text-anchor="middle" font-size="17" font-weight="800" fill="#1f6b40">E1</text>
  <text x="240" y="130" text-anchor="middle" font-size="16" fill="#1f6b40">got ✓</text>

  <circle cx="415" cy="84" r="22" fill="#fdf0ee" stroke="#c0392b" stroke-width="2.5"/>
  <text x="415" y="90" text-anchor="middle" font-size="17" font-weight="800" fill="#a52a1d">E2</text>
  <text x="415" y="128" text-anchor="middle" font-size="16" fill="#a52a1d">missed ✗</text>

  <circle cx="575" cy="84" r="22" fill="#fdf0ee" stroke="#c0392b" stroke-width="2.5"/>
  <text x="575" y="90" text-anchor="middle" font-size="17" font-weight="800" fill="#a52a1d">E3</text>
  <text x="575" y="128" text-anchor="middle" font-size="16" fill="#a52a1d">missed ✗</text>

  <circle cx="735" cy="84" r="22" fill="#fdf0ee" stroke="#c0392b" stroke-width="2.5"/>
  <text x="735" y="90" text-anchor="middle" font-size="17" font-weight="800" fill="#a52a1d">E4</text>
  <text x="735" y="128" text-anchor="middle" font-size="16" fill="#a52a1d">missed ✗</text>

  <circle cx="930" cy="84" r="22" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="930" y="90" text-anchor="middle" font-size="17" font-weight="800" fill="#1f6b40">E5</text>
  <text x="930" y="130" text-anchor="middle" font-size="16" fill="#1f6b40">back online ✓</text>

  <!-- Bottom Track: Stream -->
  <rect x="8" y="172" width="1094" height="160" rx="12" fill="#f7fcf9" stroke="#9fd0b2" stroke-width="2"/>
  <text x="26" y="214" font-size="21" font-weight="800" fill="#1f6b40">Stream</text>
  <text x="26" y="240" font-size="16" fill="#666">append-only log</text>
  <line x1="175" y1="218" x2="1075" y2="218" stroke="#cde5d6" stroke-width="3"/>

  <rect x="182" y="194" width="116" height="48" rx="8" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <text x="240" y="224" text-anchor="middle" font-size="17" font-weight="700" fill="#245077" font-family="Menlo,monospace">…882-0</text>
  <text x="240" y="266" text-anchor="middle" font-size="16" font-weight="700" fill="#245077">saved ID ✓</text>

  <rect x="357" y="194" width="116" height="48" rx="8" fill="#fff7ef" stroke="#e08a1e" stroke-width="2.5"/>
  <text x="415" y="224" text-anchor="middle" font-size="17" font-weight="700" fill="#b85a2b" font-family="Menlo,monospace">…883-0</text>

  <rect x="517" y="194" width="116" height="48" rx="8" fill="#fff7ef" stroke="#e08a1e" stroke-width="2.5"/>
  <text x="575" y="224" text-anchor="middle" font-size="17" font-weight="700" fill="#b85a2b" font-family="Menlo,monospace">…883-1</text>

  <rect x="677" y="194" width="116" height="48" rx="8" fill="#fff7ef" stroke="#e08a1e" stroke-width="2.5"/>
  <text x="735" y="224" text-anchor="middle" font-size="17" font-weight="700" fill="#b85a2b" font-family="Menlo,monospace">…104-0</text>

  <rect x="872" y="194" width="116" height="48" rx="8" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="930" y="224" text-anchor="middle" font-size="17" font-weight="700" fill="#1f6b40" font-family="Menlo,monospace">…330-0</text>

  <!-- Replay bracket & arrow -->
  <path d="M930,248 L930,296 L415,296 L415,250" fill="none" stroke="#2f7d4f" stroke-width="3" marker-end="url(#arGrn)"/>
  <rect x="446" y="279" width="454" height="34" rx="7" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="1.8"/>
  <text x="673" y="302" text-anchor="middle" font-size="16" font-weight="700" fill="#1f6b40">Restart → XREAD STREAMS orders …882-0 (replay)</text>
</svg>`;

/* SVG #4 (Slide 12): Radix tree of packed macro nodes — trim vs XDEL tombstones. */
const macroNodesSvg = () => `<svg viewBox="0 0 1110 330" width="1110" height="330" font-family="Arial">
  <defs>
    <marker id="arN" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#336791"/></marker>
  </defs>
  <!-- Radix tree root -->
  <rect x="355" y="10" width="400" height="52" rx="10" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <text x="555" y="43" text-anchor="middle" font-size="21" font-weight="800" fill="#245077">Radix tree index (by entry ID)</text>

  <!-- Arrows from root to 3 macro nodes -->
  <line x1="440" y1="62" x2="185" y2="112" stroke="#336791" stroke-width="2.5" marker-end="url(#arN)"/>
  <line x1="555" y1="62" x2="555" y2="112" stroke="#336791" stroke-width="2.5" marker-end="url(#arN)"/>
  <line x1="670" y1="62" x2="925" y2="112" stroke="#336791" stroke-width="2.5" marker-end="url(#arN)"/>

  <!-- Macro node #1: Head (trimmed whole) -->
  <rect x="18" y="118" width="334" height="128" rx="12" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5" stroke-dasharray="7 4"/>
  <text x="185" y="148" text-anchor="middle" font-size="18" font-weight="800" fill="#1f6b40">Macro node #1 (head)</text>
  <rect x="36" y="164" width="68" height="44" rx="6" fill="#fff" stroke="#9fd0b2" stroke-width="2"/>
  <text x="70" y="192" text-anchor="middle" font-size="17" fill="#555" font-family="Menlo,monospace">e1</text>
  <rect x="112" y="164" width="68" height="44" rx="6" fill="#fff" stroke="#9fd0b2" stroke-width="2"/>
  <text x="146" y="192" text-anchor="middle" font-size="17" fill="#555" font-family="Menlo,monospace">e2</text>
  <rect x="188" y="164" width="68" height="44" rx="6" fill="#fff" stroke="#9fd0b2" stroke-width="2"/>
  <text x="222" y="192" text-anchor="middle" font-size="17" fill="#555" font-family="Menlo,monospace">e3</text>
  <rect x="264" y="164" width="68" height="44" rx="6" fill="#fff" stroke="#9fd0b2" stroke-width="2"/>
  <text x="298" y="192" text-anchor="middle" font-size="17" fill="#555" font-family="Menlo,monospace">e4</text>
  <text x="185" y="232" text-anchor="middle" font-size="16" font-weight="700" fill="#1f6b40">MAXLEN ~ / MINID frees whole node ✓</text>

  <!-- Macro node #2: Middle (XDEL tombstones) -->
  <rect x="388" y="118" width="334" height="128" rx="12" fill="#fdf0ee" stroke="#c0392b" stroke-width="2.5"/>
  <text x="555" y="148" text-anchor="middle" font-size="18" font-weight="800" fill="#a52a1d">Macro node #2 (middle)</text>
  <rect x="406" y="164" width="68" height="44" rx="6" fill="#fff" stroke="#ccc" stroke-width="2"/>
  <text x="440" y="192" text-anchor="middle" font-size="17" fill="#333" font-family="Menlo,monospace">e5</text>
  <rect x="482" y="164" width="68" height="44" rx="6" fill="#c0392b" fill-opacity=".18" stroke="#c0392b" stroke-width="2"/>
  <text x="516" y="192" text-anchor="middle" font-size="16" font-weight="800" fill="#a52a1d">✕ DEL</text>
  <rect x="558" y="164" width="68" height="44" rx="6" fill="#fff" stroke="#ccc" stroke-width="2"/>
  <text x="592" y="192" text-anchor="middle" font-size="17" fill="#333" font-family="Menlo,monospace">e7</text>
  <rect x="634" y="164" width="68" height="44" rx="6" fill="#c0392b" fill-opacity=".18" stroke="#c0392b" stroke-width="2"/>
  <text x="668" y="192" text-anchor="middle" font-size="16" font-weight="800" fill="#a52a1d">✕ DEL</text>
  <text x="555" y="232" text-anchor="middle" font-size="16" font-weight="700" fill="#a52a1d">Tombstones stay — 0 bytes freed!</text>

  <!-- Macro node #3: Tail (XADD appends) -->
  <rect x="758" y="118" width="334" height="128" rx="12" fill="#fff7ef" stroke="#e08a1e" stroke-width="2.5"/>
  <text x="925" y="148" text-anchor="middle" font-size="18" font-weight="800" fill="#b85a2b">Macro node #3 (tail)</text>
  <rect x="776" y="164" width="68" height="44" rx="6" fill="#fff" stroke="#e3c9ae" stroke-width="2"/>
  <text x="810" y="192" text-anchor="middle" font-size="17" fill="#333" font-family="Menlo,monospace">e9</text>
  <rect x="852" y="164" width="68" height="44" rx="6" fill="#fff" stroke="#e3c9ae" stroke-width="2"/>
  <text x="886" y="192" text-anchor="middle" font-size="17" fill="#333" font-family="Menlo,monospace">e10</text>
  <rect x="928" y="164" width="68" height="44" rx="6" fill="#fff" stroke="#e3c9ae" stroke-width="2"/>
  <text x="962" y="192" text-anchor="middle" font-size="17" fill="#333" font-family="Menlo,monospace">e11</text>
  <rect x="1004" y="164" width="68" height="44" rx="6" fill="#e08a1e" fill-opacity=".16" stroke="#e08a1e" stroke-width="2" stroke-dasharray="4 3"/>
  <text x="1038" y="192" text-anchor="middle" font-size="17" font-weight="800" fill="#b85a2b">+new</text>
  <text x="925" y="232" text-anchor="middle" font-size="16" font-weight="700" fill="#b85a2b">XADD packs new entries here →</text>

  <!-- Summary caption -->
  <rect x="95" y="272" width="920" height="44" rx="9" fill="#eef4fa" stroke="#c9dbec" stroke-width="1.5"/>
  <text x="555" y="300" text-anchor="middle" font-size="18" font-weight="700" fill="#245077">Real test: 200,000 entries pack into 1,638 macro nodes = 17.4 MB total</text>
</svg>`;

/* SVG #5 (Slide 14): Measured 12/11/2026 — scattered vs contiguous XDEL memory bytes (zoomed scale). */
const xdelBarsSvg = () => `<svg viewBox="0 0 1110 190" width="1110" height="190" font-family="Arial">
  <text x="0" y="34" font-size="18" font-weight="700" fill="#245077">Before XDEL</text>
  <rect x="305" y="14" width="440" height="30" rx="6" fill="#336791"/>
  <path d="M332,46 L342,12 M340,46 L350,12" stroke="#fff" stroke-width="3.5"/>
  <text x="760" y="35" font-size="18" font-weight="700" fill="#245077" font-family="Menlo,monospace">5,369,056 bytes</text>

  <text x="0" y="84" font-size="18" font-weight="700" fill="#a52a1d">1,000 scattered XDELs</text>
  <rect x="305" y="64" width="440" height="30" rx="6" fill="#c0392b"/>
  <path d="M332,96 L342,62 M340,96 L350,62" stroke="#fff" stroke-width="3.5"/>
  <text x="760" y="85" font-size="18" font-weight="700" fill="#a52a1d" font-family="Menlo,monospace">5,369,056 bytes (0 freed)</text>

  <text x="0" y="134" font-size="18" font-weight="700" fill="#1f6b40">1,000 contiguous head XDELs</text>
  <rect x="305" y="114" width="380" height="30" rx="6" fill="#2f7d4f"/>
  <path d="M332,146 L342,112 M340,146 L350,112" stroke="#fff" stroke-width="3.5"/>
  <text x="700" y="135" font-size="18" font-weight="700" fill="#1f6b40" font-family="Menlo,monospace">5,297,292 bytes (-71,764 freed)</text>

  <text x="0" y="176" font-size="16" fill="#666">Measured 12/11/2026 via MEMORY USAGE … SAMPLES 0 (zoomed scale) — RAM drops only when whole nodes empty.</text>
</svg>`;

/* SVG #6 (Slide 16): Quick decision strip — Pub/Sub vs List vs Stream. */
const chooseSvg = () => `<svg viewBox="0 0 1110 140" width="1110" height="140" font-family="Arial">
  <rect x="4" y="12" width="346" height="116" rx="12" fill="#fff7ef" stroke="#e08a1e" stroke-width="2.5"/>
  <text x="177" y="54" text-anchor="middle" font-size="19" font-weight="800" fill="#b85a2b">Live signal, drop if offline?</text>
  <text x="177" y="96" text-anchor="middle" font-size="22" font-weight="800" fill="#404040">→ Pub/Sub (8.1)</text>

  <rect x="382" y="12" width="346" height="116" rx="12" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <text x="555" y="54" text-anchor="middle" font-size="19" font-weight="800" fill="#245077">Simple 1-consumer queue?</text>
  <text x="555" y="96" text-anchor="middle" font-size="22" font-weight="800" fill="#404040">→ List / BLPOP (4.1)</text>

  <rect x="760" y="12" width="346" height="116" rx="12" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="933" y="54" text-anchor="middle" font-size="19" font-weight="800" fill="#1f6b40">Replay, multi-reader, ack?</text>
  <text x="933" y="96" text-anchor="middle" font-size="22" font-weight="800" fill="#404040">→ Stream (8.2+)</text>
</svg>`;

export const slides = lamDeck({ chuong: 'Chapter 8 — Pub/Sub and Streams', bai: '8.2' }, [
  /* 1. Cover */
  {
    cover: true,
    t: 'Streams:<br>a log that remembers',
    sub: 'Append-only event logs in Redis —<br>sortable IDs, replay, trimming, and the XDEL trap.',
  },

  /* 2. Learning goals */
  {
    t: 'What you will get from this lesson',
    body: `${steps([
      `Append structured entries with ${c('XADD')} and read ranges in <b>O(log N + count)</b> with ${c('XRANGE')}`,
      `Read ${c('ms-seq')} entry IDs — and why time-range queries and "everything after X" come for free`,
      `Wait for live events with ${c('XREAD BLOCK')} and <b>replay</b> missed history after a consumer restarts`,
      `Bound stream growth safely using ${c('MAXLEN ~')}, ${c('MINID')}, and ${c('LIMIT')}`,
      `Avoid the <b>XDEL tombstone trap</b> — why ${c('XLEN')} drops while ${c('MEMORY USAGE')} stays flat`,
    ])}
${box('One core difference from Pub/Sub', 'A Redis Stream is an <b>append-only log</b>: nothing is removed when you read it. That single property — <i>it is still there afterwards</i> — makes replay, acknowledgement, and redelivery possible.', 'lam')}
${flow(
  [
    { t: '1. Append', s: 'XADD * · ms-seq ID', mau: '#336791' },
    { t: '2. Read & Replay', s: 'XRANGE · XREAD', mau: '#2f7d4f' },
    { t: '3. Trim Growth', s: 'MAXLEN ~ · MINID', mau: '#e08a1e' },
    { t: '4. Guard RAM', s: 'Macro nodes vs XDEL', mau: '#c0392b' },
  ],
  { h: 112, fs: 21 },
)}`,
  },

  /* 3. Everyday analogy first */
  {
    t: 'Everyday example: radio vs dispenser vs logbook',
    body: `${analogySvg()}
${two(
  box('Why a logbook changes everything', 'Because reading does not erase the page, ten services can read at their own pace, and a restarted worker picks up right where it stopped.', 'xanh'),
  box('The trade-off to manage', 'A log that never forgets will eventually fill RAM — so every real Stream needs a <b>trimming rule</b>.', ''),
)}`,
  },

  /* 4. Appending and inspecting */
  {
    t: 'Appending entries with XADD',
    body: `${runRedis(
      `redis-cli DEL orders >/dev/null
redis-cli XADD orders '*' sku 4201 qty 2 user 1042
redis-cli XADD orders '*' sku 8802 qty 1 user 1042
redis-cli XADD orders '*' sku 4201 qty 5 user 9001
redis-cli XLEN orders
redis-cli TYPE orders
redis-cli OBJECT ENCODING orders`,
      `"1755949214882-0"
"1755949214883-0"
"1755949214883-1"
(integer) 3
stream
"stream"`,
      { hl: [2, 3, 4], hlOut: [2, 3] },
    )}
${box('Watch the second and third IDs', `Entries 2 and 3 landed in the same millisecond (${c('1755949214883')}): Redis automatically bumped the sequence from ${c('-0')} to ${c('-1')}. Both ${c('TYPE')} and ${c('OBJECT ENCODING')} report <b>stream</b>.`, 'lam')}`,
  },

  /* 5. Anatomy of an entry & ID */
  {
    t: 'Inside an entry: ms-seq IDs and flat fields',
    body: `${entryAnatomySvg()}
${two(
  box('Let Redis pick the ID with *', `${c('*')} means "you pick" — almost always what you want. An explicit ID must be <b>strictly larger</b> than the last one or ${c('XADD')} errors. Reserve explicit IDs for importing historical data with known timestamps.`, 'lam'),
  box('Flat map, short field names', `Field names repeat on every entry, so short names matter at high volume. Same <b>no-nesting rule</b> as Hashes (Lesson 5.3): store nested objects as a JSON string in one field.`, ''),
)}`,
  },

  /* 6. Reading ranges */
  {
    t: 'Reading by ID range: XRANGE & XREVRANGE',
    body: two(
      cot(
        redisCli(`redis-cli XRANGE orders - + COUNT 2`, { sm: true }),
        term(
          `1) 1) "1755949214882-0"
   2) 1) "sku"
      2) "4201"
      3) "qty"
      4) "2"
      5) "user"
      6) "1042"
2) 1) "1755949214883-0"
   2) 1) "sku"
      2) "8802"
      3) "qty"
      4) "1"
      5) "user"
      6) "1042"`,
          { sm: true, hl: [1, 8] },
        ),
        box('Special bounds: - and +', `${c('-')} is the minimum possible ID; ${c('+')} is the maximum.`, 'lam'),
      ),
      cot(
        redisCli(`redis-cli XREVRANGE orders + - COUNT 1`, { sm: true }),
        term(
          `1) 1) "1755949214883-1"
   2) 1) "sku"
      2) "4201"
      3) "qty"
      4) "5"
      5) "user"
      6) "9001"`,
          { sm: true, hl: [1] },
        ),
        box('O(log N + count) — time queries for free', `${c('XRANGE')} seeks directly into the radix tree instead of scanning. Reading 100 entries from the middle of 10 million is cheap — and ${c('XRANGE s <ms-1h> +')} fetches the last hour with no extra index.`, 'xanh'),
      ),
    ),
  },

  /* 7. Blocking for new entries */
  {
    t: 'Waiting for new entries: XREAD BLOCK',
    body: `${runRedis(
      `# $ means "only entries added AFTER this call blocks"
redis-cli XREAD BLOCK 5000 STREAMS orders '$' &
sleep 0.3
redis-cli XADD orders '*' sku 1111 qty 1 user 7
wait`,
      `1) 1) "orders"
   2) 1) 1) "1755949215104-0"
         2) 1) "sku"
            2) "1111"
            3) "qty"
            4) "1"
            5) "user"
            6) "7"
"1755949215104-0"`,
      { hl: [2], hlOut: [2] },
    )}
${two(
  box('Parks the client, not Redis', `Works like ${c('BLPOP')} (Lesson 4.1): client waits, server stays free. ${c('BLOCK 0')} waits forever.`, 'lam'),
  box('Multi-stream syntax quirk', `Keys first, IDs after:<br>${c('XREAD BLOCK 0 STREAMS a b c $ $ $')}`, ''),
)}`,
  },

  /* 8. Replay from a stored ID */
  {
    t: 'Replaying history with XREAD',
    body: two(
      cot(
        redisCli(`redis-cli XREAD COUNT 2 STREAMS orders 0`, { sm: true }),
        term(
          `1) 1) "orders"
   2) 1) 1) "1755949214882-0"
         2) 1) "sku"
            2) "4201"
            3) "qty"
            4) "2"
            …
      2) 1) "1755949214883-0"
         2) 1) "sku"
            2) "8802"
            …`,
          { sm: true, hl: [2, 8] },
        ),
        box('ID 0 = start from the oldest entry', `Returns entries strictly after ${c('0-0')} in insertion order. Reading does not remove them.`, 'lam'),
      ),
      cot(
        redisCli(`redis-cli XREAD COUNT 10 STREAMS orders 1755949214883-0`, { sm: true }),
        term(
          `1) 1) "orders"
   2) 1) 1) "1755949214883-1"
         2) 1) "sku"
            2) "4201"
            3) "qty"
            4) "5"
            …
      2) 1) "1755949215104-0"
         2) 1) "sku"
            2) "1111"
            …`,
          { sm: true, hl: [2, 8] },
        ),
        box('Strictly after your saved ID', `Save the last processed ID durably: a restart resumes from ${c('1755949214883-0')} instead of losing a window.`, 'xanh'),
      ),
    ),
  },

  /* 9. Pub/Sub gap vs Stream replay */
  {
    t: 'What Pub/Sub cannot do: resume after a crash',
    body: `${replayTimelineSvg()}
${box('Why durability of the cursor matters', 'With Pub/Sub, an offline consumer misses every event published during the outage — structurally unrecoverable. With a Stream, saving the last processed ID turns every restart or deploy into a clean resumption.', 'xanh')}`,
  },

  /* 10. Trimming in action */
  {
    t: 'Trimming: a log that grows forever leaks RAM',
    body: `${redisCli(
      `redis-cli XLEN orders
redis-cli XADD orders MAXLEN '~' 1000 '*' sku 5 qty 1 user 3   # trim on write
redis-cli XTRIM orders MAXLEN 2                                # exact, blocking
redis-cli XLEN orders
redis-cli XTRIM orders MINID 1755949214883                     # 6.2+: drop by age
redis-cli XINFO STREAM orders | head -8`,
      { sm: true, hl: [2, 3, 5] },
    )}
${two(
  term(
    `(integer) 4
"1755949215330-0"
(integer) 3
(integer) 2
(integer) 1
1) "length"
2) (integer) 1
3) "radix-tree-keys"
4) (integer) 1
5) "radix-tree-nodes"
6) (integer) 2
7) "last-generated-id"
8) "1755949215330-0"`,
    { sm: true, hl: [3, 5, 7] },
  ),
  cot(
    box('Reading the output step by step', `1. ${c('XLEN')} was 4; ${c("XADD … MAXLEN '~' 1000")} added #5.<br>2. ${c('XTRIM MAXLEN 2')} removed <b>3</b> entries, leaving 2.<br>3. ${c('MINID 1755949214883')} dropped <b>1</b> older entry, leaving 1.`, 'lam'),
    box('Prevent accidental stream creation', `Add ${c('NOMKSTREAM')} to ${c('XADD')} when a producer must not implicitly create a missing stream key.`, ''),
  ),
  'r46',
)}`,
  },

  /* 11. Trimming strategies table + real measurement */
  {
    t: 'Trimming strategies: MAXLEN ~, MINID & LIMIT',
    body: `${bang(
      ['Option', 'What it does', 'Cost', 'Best for'],
      [
        [c('MAXLEN ~ N'), 'Trims whole radix nodes ("about N, never fewer")', '<b class="xanh">O(1) amortised</b>', 'Default cap on every ' + c('XADD')],
        [c('MAXLEN N'), 'Removes entries one by one to exact count', '<b class="do">O(N) blocking</b>', 'Strict count limit only'],
        [c('MINID <ms>'), 'Drops entries older than timestamp (Redis 6.2+)', '<b class="xanh">O(1) with ~</b>', 'Age retention ("keep 7 days")'],
        [c('LIMIT k'), 'Caps work per call (e.g. ' + c('LIMIT 100') + ')', 'Bounded pause', 'Shrinking an overgrown stream'],
      ],
      { crit: true, co: 19 },
    )}
${two(
  box('Trim on XADD, not on a cron', `${c('XADD s MAXLEN ~ 10000 * …')} applies the bound continuously at near-zero cost. A nightly cron leaves the stream unbounded for 23 hours a day.`, 'xanh'),
  box('Measured 12/11/2026: default ~ cap', `On 200,000 entries, ${c('XTRIM big MAXLEN ~ 150000')} (no ${c('LIMIT')}) removed only <b>10,000</b> (cap = 100 × ${c('stream-node-max-entries')}). Exact ${c('MAXLEN 150000')} removed all 40,000 at once. Re-run ${c('~')} if needed.`, 'do2'),
)}`,
  },

  /* 12. Internal memory layout: radix tree of macro nodes */
  {
    t: 'Inside a Stream: radix tree of macro nodes',
    body: `${macroNodesSvg()}
${box('Why XDEL behaves differently from MAXLEN ~', 'Packing many entries into one contiguous macro node saves huge RAM compared with separate keys (Lesson 5.2). Because Redis cannot rewrite the middle of a packed block, <b>memory is freed only when an entire macro node becomes empty</b>.', 'lam')}`,
  },

  /* 13. Proof on Redis: XDEL does not free memory */
  {
    t: 'Proof on Redis: XDEL does not reclaim memory',
    body: `${redisCli(
      `redis-cli DEL big >/dev/null
python3 -c "
for i in range(200_000): print(f'XADD big * seq {i} payload value:{i}')
" | redis-cli --pipe >/dev/null
redis-cli XLEN big
redis-cli MEMORY USAGE big
redis-cli XINFO STREAM big | grep -A1 radix-tree-nodes
redis-cli XDEL big $(redis-cli XRANGE big - + COUNT 1 | head -1)
redis-cli XLEN big
redis-cli MEMORY USAGE big`,
      { sm: true, hl: [6, 8, 10] },
    )}
${two(
  term(
    `(integer) 200000
17441216
3) "radix-tree-nodes"
4) (integer) 1638
(integer) 1
(integer) 199999
17441216`,
    { sm: true, hl: [2, 7] },
  ),
  box('Look at lines 2 and 7', `200,000 entries packed into <b>1,638</b> radix-tree nodes take <b>17,441,216 bytes</b> (~17 MB).<br><br>After ${c('XDEL')} deleted one entry, ${c('XLEN')} dropped to <b>199,999</b> — yet ${c('MEMORY USAGE')} stayed at <b>17,441,216</b>. Not a single byte was returned.`, 'do2'),
  'r46',
)}`,
  },

  /* 14. The XDEL incident & Wrong vs Right */
  {
    t: 'The XDEL trap: empty queue, 90% memory',
    body: `${xdelBarsSvg()}
${vsd(
  `<p style="font-size:19px;margin:0"><b>Delete-as-you-go with ${c('XDEL')}</b></p>
<p style="font-size:18px;margin:6px 0 0">Scattered ${c('XDEL')} leaves tombstones inside packed macro nodes. ${c('XLEN')} falls steadily while RAM does not budge — producing the classic incident where a queue looks empty yet Redis sits at <b>90% memory</b>.</p>`,
  `<p style="font-size:19px;margin:0"><b>Trim on ${c('XADD')}, reserve ${c('XDEL')}</b></p>
<p style="font-size:18px;margin:6px 0 0">Put ${c('MAXLEN ~')} or ${c('MINID')} on every ${c('XADD')}: Redis drops <b>whole head nodes</b> and genuinely frees RAM. Keep ${c('XDEL')} only for erasing a specific message you must remove (e.g. sensitive data).</p>`,
)}`,
  },

  /* 15. What a Stream gives you that a List does not */
  {
    t: 'Four things a Stream gives you that a List cannot',
    body: `${icards(
      [
        [
          iconSvg('<path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/><path d="M9 12l2 2 4-4"/>', '#2f7d4f'),
          'Entries survive being read',
          'A List pops destructively: crash after popping and the job is lost (Lesson 4.1). Streams keep entries, enabling redelivery.',
        ],
        [
          iconSvg('<path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/>', '#336791'),
          'Many independent readers',
          'Ten services read the same stream from their own last-seen ID without interfering. With a List, the first pop wins.',
        ],
        [
          iconSvg('<circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/>', '#e08a1e'),
          'Time is built into the ID',
          '"Last hour" is ' + c('XRANGE s <ms-1h> +') + ' — no secondary index, no Sorted Set, no extra key.',
        ],
        [
          iconSvg('<rect x="3" y="3" width="18" height="18" rx="2"/><line x1="3" y1="9" x2="21" y2="9"/><line x1="9" y1="21" x2="9" y2="9"/>', '#b85a2b'),
          'Structured fields, not blobs',
          'Each entry is a field/value map: read one field without decoding everything, and add new fields without breaking old readers.',
        ],
      ],
      2,
      { fs: 19 },
    )}
${box('Foundation for Lessons 8.3 & 8.4', 'Consumer groups, pending entry lists (PEL), acknowledgements, and crash recovery are all built on one property: reading a Stream does not destroy the entry.', 'lam')}`,
  },

  /* 16. Pub/Sub vs List vs Stream comparison */
  {
    t: 'Pub/Sub vs List vs Stream: choosing the right tool',
    body: `${bang(
      ['Criterion', 'Pub/Sub (8.1)', 'List (4.1)', 'Stream (8.2)'],
      [
        ['Stored in Redis?', 'No — fire and forget', 'Until popped', '<b class="xanh">Until trimmed</b>'],
        ['Reading effect', 'Live broadcast only', 'Destructive (' + c('BLPOP') + ')', '<b class="xanh">Non-destructive</b>'],
        ['Offline consumer', 'Loses all missed events', 'Gets next unpopped item', '<b class="xanh">Replays from saved ID</b>'],
        ['Multiple readers', 'Fan-out (live only)', 'Competing (1 winner)', '<b class="xanh">Independent cursors</b>'],
        ['Time-range query', 'No', 'No', '<b class="xanh">Built-in (ms-seq IDs)</b>'],
      ],
      { crit: true, co: 20 },
    )}
${chooseSvg()}`,
  },

  /* 17. Exercise */
  {
    t: 'Exercise: build and test a bounded event log',
    body: `${steps([
      `Append 3 order events to ${c('events')} with an approximate cap of <b>1000</b> entries on every ${c('XADD')}.`,
      `Replay every entry strictly after the <b>first</b> returned ID using ${c('XREAD')}.`,
      `In a second terminal, block up to 5 seconds for <b>only new</b> entries arriving on ${c('events')}.`,
      `Delete one entry with ${c('XDEL')} and compare ${c('XLEN')} vs ${c('MEMORY USAGE')} — explain why memory did not drop.`,
    ])}
${box('Solution', `1) ${c("XADD events MAXLEN '~' 1000 '*' sku 4201 qty 2")} (repeat 3 times)<br>2) ${c('XREAD COUNT 10 STREAMS events <first-id>')}<br>3) ${c("XREAD BLOCK 5000 STREAMS events '$'")}<br>4) ${c('XLEN')} decreases by 1, but ${c('MEMORY USAGE')} stays unchanged because ${c('XDEL')} only marks a tombstone inside a packed macro node.`, 'xanh')}`,
  },

  /* 18. Check yourself */
  {
    t: 'Check yourself',
    to: true,
    giua: true,
    body: `<ol>
<li>Why can a restarted consumer resume a Stream with no gap, while Pub/Sub cannot?</li>
<li>Why prefer ${c('MAXLEN ~ N')} over exact ${c('MAXLEN N')} — and why might one ${c('~')} trim stop at 10,000?</li>
<li>A worker calls ${c('XDEL')} after each job; ${c('XLEN')} is near 0 yet RAM stays at 90%. Why, and what fixes it?</li>
</ol>
${box('Answers', `1) Non-destructive reads + sortable ${c('ms-seq')} IDs let ${c('XREAD')} replay after a saved ID. 2) ${c('~')} frees whole radix nodes in O(1) amortised; default cap is 100 × ${c('stream-node-max-entries')} (10,000) — re-run or set ${c('LIMIT')}. 3) ${c('XDEL')} only tombstones packed nodes; bound every ${c('XADD')} with ${c('MAXLEN ~')} or ${c('MINID')}.`, 'xanh')}`,
  },

  /* 19. Key terms & Summary */
  {
    t: 'Key terms & Summary',
    body: `${cards(
      [
        ['Stream', 'Append-only log of field/value entries under sortable IDs.'],
        ['Entry ID (ms-seq)', 'Millisecond clock + sequence counter, strictly increasing.'],
        ['XADD', 'Appends an entry; always attach a trim option to bound growth.'],
        ['XRANGE / XREAD', 'Read by ID range or after a saved ID — non-destructive.'],
        ['MAXLEN ~ / MINID', 'Trim by count or age; ' + c('~') + ' frees whole radix nodes cheaply.'],
        ['XDEL tombstone', 'Marks deleted inside a packed node — frees no RAM alone.'],
      ],
      3,
    )}
${box('Three things to remember', `1) Sortable ${c('ms-seq')} IDs turn restarts into resumptions. 2) Reading never consumes, enabling replay and redelivery. 3) Bound every ${c('XADD')} with ${c('MAXLEN ~ N')} or ${c('MINID')} — never manage size with ${c('XDEL')}.`, 'xanh')}
${box('Next & Practice', `Next: <b>Lesson 8.3 — Consumer groups</b> · Connected: <b>Node.js 12.5</b> (Streams in Node) · Practice: <b>cuongthai.com/code-lab</b>`, 'lam')}`,
  },
]);
