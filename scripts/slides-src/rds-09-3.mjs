/**
 * rds-09-3 — Redis · Chapter 9 — Memory · Lesson 9.3 "RDB: snapshots, fork and copy-on-write"
 * Source: ngu-canh/bai-web.html (Redis course on cuongthai.com). Every redis-cli / bash output is real.
 */
import { lamDeck, redisCli, term, runRedis, bang, two, cot, box, steps, cards, icards, iconSvg, flow, kw, vsd, c } from './_rds-chung.mjs';

export const deck = {
  key: 'rds-09-3',
  code: 'RDS 9.3',
  title: 'RDB: snapshots, fork and copy-on-write',
  sub: 'save points · fork() · copy-on-write RSS · overcommit & THP · MISCONF',
};

/* SVG 1 (Slide 3): Everyday analogy — photographing a live accounting binder. */
const ledgerSvg = () => `<svg viewBox="0 0 1110 256" width="1110" height="256" font-family="Arial">
  <defs>
    <marker id="m-led-g" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#2f7d4f"/></marker>
    <marker id="m-led-o" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#b85a2b"/></marker>
  </defs>
  <!-- Left: Photographer (child process) -->
  <rect x="10" y="12" width="315" height="202" rx="14" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="3"/>
  <text x="167" y="44" text-anchor="middle" font-size="21" font-weight="800" fill="#1f6b40">Photographer (child)</text>
  <rect x="74" y="64" width="76" height="52" rx="10" fill="#fff" stroke="#2f7d4f" stroke-width="2.5"/>
  <circle cx="112" cy="90" r="15" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <circle cx="112" cy="90" r="6" fill="#2f7d4f"/>
  <line x1="154" y1="90" x2="188" y2="90" stroke="#2f7d4f" stroke-width="3" marker-end="url(#m-led-g)"/>
  <rect x="194" y="64" width="78" height="52" rx="8" fill="#2f7d4f"/>
  <text x="233" y="88" text-anchor="middle" font-size="16" font-weight="800" fill="#fff" font-family="Menlo,monospace">dump</text>
  <text x="233" y="106" text-anchor="middle" font-size="16" font-weight="700" fill="#d9f2e3" font-family="Menlo,monospace">.rdb</text>
  <text x="167" y="148" text-anchor="middle" font-size="17" font-weight="700" fill="#262626">Gets a shared bookmark list</text>
  <text x="167" y="174" text-anchor="middle" font-size="16" fill="#555">scans P1 → P4 calmly onto disk</text>
  <text x="167" y="198" text-anchor="middle" font-size="16" font-weight="700" fill="#1f6b40">never locks out the clerks</text>

  <!-- Center: Shared live binder (RAM) -->
  <rect x="398" y="12" width="314" height="202" rx="14" fill="#eef4fa" stroke="#336791" stroke-width="3"/>
  <text x="555" y="44" text-anchor="middle" font-size="21" font-weight="800" fill="#245077">Shared binder (RAM)</text>
  <rect x="422" y="66" width="58" height="68" rx="6" fill="#fff" stroke="#336791" stroke-width="2.5"/>
  <text x="451" y="106" text-anchor="middle" font-size="18" font-weight="800" fill="#245077">P1</text>
  <rect x="492" y="66" width="58" height="68" rx="6" fill="#fff3c4" stroke="#e08a1e" stroke-width="3" stroke-dasharray="5 3"/>
  <text x="521" y="106" text-anchor="middle" font-size="18" font-weight="800" fill="#b85a2b">P2</text>
  <rect x="562" y="66" width="58" height="68" rx="6" fill="#fff" stroke="#336791" stroke-width="2.5"/>
  <text x="591" y="106" text-anchor="middle" font-size="18" font-weight="800" fill="#245077">P3</text>
  <rect x="632" y="66" width="58" height="68" rx="6" fill="#fff" stroke="#336791" stroke-width="2.5"/>
  <text x="661" y="106" text-anchor="middle" font-size="18" font-weight="800" fill="#245077">P4</text>
  <text x="555" y="164" text-anchor="middle" font-size="17" font-weight="700" fill="#262626">All pages shared at first</text>
  <text x="555" y="190" text-anchor="middle" font-size="16" fill="#555">clerks keep reading &amp; writing</text>

  <!-- Right: Clerk edits P2 (Copy-on-Write) -->
  <rect x="785" y="12" width="315" height="202" rx="14" fill="#fff7ef" stroke="#e08a1e" stroke-width="3"/>
  <text x="942" y="44" text-anchor="middle" font-size="21" font-weight="800" fill="#b85a2b">Clerk edits P2 (parent)</text>
  <rect x="822" y="66" width="76" height="68" rx="6" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <text x="860" y="96" text-anchor="middle" font-size="18" font-weight="800" fill="#245077">P2</text>
  <text x="860" y="120" text-anchor="middle" font-size="16" fill="#555">old</text>
  <line x1="902" y1="100" x2="968" y2="100" stroke="#b85a2b" stroke-width="3" marker-end="url(#m-led-o)"/>
  <text x="935" y="88" text-anchor="middle" font-size="16" font-weight="700" fill="#b85a2b">copy</text>
  <rect x="974" y="66" width="82" height="68" rx="6" fill="#fdf0ee" stroke="#c0392b" stroke-width="3"/>
  <text x="1015" y="96" text-anchor="middle" font-size="18" font-weight="800" fill="#c0392b">P2'</text>
  <text x="1015" y="120" text-anchor="middle" font-size="16" fill="#a52a1d">edited</text>
  <text x="942" y="164" text-anchor="middle" font-size="17" font-weight="700" fill="#b85a2b">Duplicates ONLY page 2</text>
  <text x="942" y="190" text-anchor="middle" font-size="16" fill="#555">unedited pages stay shared</text>

  <!-- Connecting arrows -->
  <line x1="395" y1="108" x2="331" y2="108" stroke="#2f7d4f" stroke-width="3.5" marker-end="url(#m-led-g)"/>
  <text x="362" y="94" text-anchor="middle" font-size="16" font-weight="700" fill="#1f6b40">fork()</text>
  <line x1="715" y1="108" x2="779" y2="108" stroke="#b85a2b" stroke-width="3.5" marker-end="url(#m-led-o)"/>
  <text x="748" y="94" text-anchor="middle" font-size="16" font-weight="700" fill="#b85a2b">write</text>

  <text x="555" y="244" text-anchor="middle" font-size="19" font-weight="700" fill="#404040">No upfront copying: only the pages edited during the scan cost extra paper.</text>
</svg>`;

/* SVG 2 (Slide 4): What an RDB file is and its three roles. */
const rdbOverviewSvg = () => `<svg viewBox="0 0 1110 248" width="1110" height="248" font-family="Arial">
  <defs>
    <marker id="m-rdb-b" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#b85a2b"/></marker>
  </defs>
  <rect x="8" y="56" width="228" height="136" rx="14" fill="#eef4fa" stroke="#336791" stroke-width="3"/>
  <text x="122" y="106" text-anchor="middle" font-size="22" font-weight="800" fill="#245077">Redis in RAM</text>
  <text x="122" y="138" text-anchor="middle" font-size="17" fill="#555">entire live dataset</text>
  <text x="122" y="164" text-anchor="middle" font-size="16" fill="#555">keys, values, TTLs</text>

  <line x1="238" y1="124" x2="342" y2="124" stroke="#b85a2b" stroke-width="3.5" marker-end="url(#m-rdb-b)"/>
  <text x="290" y="110" text-anchor="middle" font-size="16" font-weight="700" fill="#b85a2b">fork()</text>
  <text x="290" y="148" text-anchor="middle" font-size="16" fill="#666">child writes</text>

  <rect x="348" y="42" width="276" height="164" rx="14" fill="#fff7ef" stroke="#e08a1e" stroke-width="3.5"/>
  <text x="486" y="84" text-anchor="middle" font-size="24" font-weight="800" fill="#b85a2b" font-family="Menlo,monospace">dump.rdb</text>
  <text x="486" y="116" text-anchor="middle" font-size="17" font-weight="700" fill="#262626">Point-in-time binary dump</text>
  <text x="486" y="146" text-anchor="middle" font-size="16" fill="#555">compact · compressed</text>
  <text x="486" y="172" text-anchor="middle" font-size="16" fill="#555">temp file → atomic rename</text>

  <path d="M626,104 L710,44" stroke="#b85a2b" stroke-width="3" fill="none" marker-end="url(#m-rdb-b)"/>
  <path d="M626,124 L710,124" stroke="#b85a2b" stroke-width="3" fill="none" marker-end="url(#m-rdb-b)"/>
  <path d="M626,144 L710,204" stroke="#b85a2b" stroke-width="3" fill="none" marker-end="url(#m-rdb-b)"/>

  <rect x="716" y="10" width="386" height="66" rx="10" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="909" y="38" text-anchor="middle" font-size="20" font-weight="800" fill="#1f6b40">Fast restart &amp; recovery</text>
  <text x="909" y="62" text-anchor="middle" font-size="16" fill="#555">binary format loads straight back into RAM</text>

  <rect x="716" y="91" width="386" height="66" rx="10" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <text x="909" y="119" text-anchor="middle" font-size="20" font-weight="800" fill="#245077">Compact single-file backup</text>
  <text x="909" y="143" text-anchor="middle" font-size="16" fill="#555">easy to archive from /var/lib/redis/dump.rdb</text>

  <rect x="716" y="172" width="386" height="66" rx="10" fill="#fdf0ee" stroke="#c0392b" stroke-width="2.5"/>
  <text x="909" y="200" text-anchor="middle" font-size="20" font-weight="800" fill="#a52a1d">Replica full sync (Chapter 11)</text>
  <text x="909" y="224" text-anchor="middle" font-size="16" fill="#a52a1d">still forks even if save "" is configured!</text>
</svg>`;

/* SVG 3 (Slide 6): Data-loss window between RDB snapshots. */
const lossWindowSvg = () => `<svg viewBox="0 0 1110 164" width="1110" height="164" font-family="Arial">
  <defs>
    <marker id="m-win-r" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#c0392b"/></marker>
  </defs>
  <rect x="120" y="42" width="540" height="64" rx="8" fill="#fdf0ee" stroke="#c0392b" stroke-width="2" stroke-dasharray="7 5"/>
  <text x="390" y="30" text-anchor="middle" font-size="18" font-weight="800" fill="#c0392b">Lost writes: up to 60 s (busy) · 5 min · 1 hour (quiet)</text>
  <line x1="40" y1="74" x2="1070" y2="74" stroke="#bfbfbf" stroke-width="4"/>
  <line x1="120" y1="74" x2="652" y2="74" stroke="#c0392b" stroke-width="5" marker-end="url(#m-win-r)"/>
  <text x="390" y="96" text-anchor="middle" font-size="16" font-weight="700" fill="#a52a1d">rdb_changes_since_last_save climbs here</text>

  <circle cx="120" cy="74" r="13" fill="#2f7d4f" stroke="#fff" stroke-width="3"/>
  <text x="120" y="132" text-anchor="middle" font-size="17" font-weight="800" fill="#1f6b40">Snapshot #1</text>
  <text x="120" y="150" text-anchor="middle" font-size="16" fill="#555">safely on disk</text>

  <circle cx="660" cy="74" r="14" fill="#c0392b" stroke="#fff" stroke-width="3"/>
  <text x="660" y="80" text-anchor="middle" font-size="16" font-weight="800" fill="#fff">X</text>
  <text x="660" y="132" text-anchor="middle" font-size="17" font-weight="800" fill="#c0392b">Crash!</text>
  <text x="660" y="150" text-anchor="middle" font-size="16" fill="#a52a1d">only #1 survives</text>

  <circle cx="965" cy="74" r="12" fill="#fff" stroke="#888" stroke-width="3" stroke-dasharray="4 3"/>
  <text x="965" y="132" text-anchor="middle" font-size="17" font-weight="700" fill="#666">Next save rule</text>
  <text x="965" y="150" text-anchor="middle" font-size="16" fill="#888">never reached</text>
</svg>`;

/* SVG 4 (Slide 9): fork() page table duplication and Copy-on-Write split. */
const forkCowSvg = () => `<svg viewBox="0 0 1110 350" width="1110" height="350" font-family="Arial">
  <defs>
    <marker id="m-cow-b" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#336791"/></marker>
    <marker id="m-cow-g" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#2f7d4f"/></marker>
    <marker id="m-cow-r" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#c0392b"/></marker>
    <marker id="m-cow-a" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#404040"/></marker>
  </defs>

  <!-- Panel 1: At fork() -->
  <rect x="6" y="6" width="522" height="338" rx="14" fill="#fafafa" stroke="#336791" stroke-width="2.5"/>
  <text x="267" y="34" text-anchor="middle" font-size="20" font-weight="800" fill="#245077">1. At fork() — share physical pages</text>

  <rect x="22" y="54" width="146" height="104" rx="10" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <text x="95" y="80" text-anchor="middle" font-size="18" font-weight="800" fill="#245077">Parent</text>
  <text x="95" y="106" text-anchor="middle" font-size="16" fill="#555">Page Table</text>
  <text x="95" y="136" text-anchor="middle" font-size="16" font-weight="700" fill="#336791" font-family="Menlo,monospace">P1 P2 P3 P4</text>

  <rect x="22" y="176" width="146" height="104" rx="10" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="95" y="202" text-anchor="middle" font-size="18" font-weight="800" fill="#1f6b40">Child</text>
  <text x="95" y="228" text-anchor="middle" font-size="16" fill="#555">Copied PT</text>
  <text x="95" y="258" text-anchor="middle" font-size="16" font-weight="700" fill="#2f7d4f" font-family="Menlo,monospace">P1 P2 P3 P4</text>

  <rect x="252" y="54" width="258" height="226" rx="10" fill="#fff" stroke="#999" stroke-width="2" stroke-dasharray="6 4"/>
  <text x="381" y="78" text-anchor="middle" font-size="16" font-weight="700" fill="#555">Physical RAM (4 KB pages)</text>
  <rect x="270" y="90" width="222" height="36" rx="6" fill="#eef4fa" stroke="#336791" stroke-width="2"/>
  <text x="381" y="114" text-anchor="middle" font-size="17" font-weight="700" fill="#245077">Page 1 (shared)</text>
  <rect x="270" y="134" width="222" height="36" rx="6" fill="#eef4fa" stroke="#336791" stroke-width="2"/>
  <text x="381" y="158" text-anchor="middle" font-size="17" font-weight="700" fill="#245077">Page 2 (shared)</text>
  <rect x="270" y="178" width="222" height="36" rx="6" fill="#eef4fa" stroke="#336791" stroke-width="2"/>
  <text x="381" y="202" text-anchor="middle" font-size="17" font-weight="700" fill="#245077">Page 3 (shared)</text>
  <rect x="270" y="222" width="222" height="36" rx="6" fill="#eef4fa" stroke="#336791" stroke-width="2"/>
  <text x="381" y="246" text-anchor="middle" font-size="17" font-weight="700" fill="#245077">Page 4 (shared)</text>

  <line x1="170" y1="96" x2="266" y2="108" stroke="#336791" stroke-width="2.5" marker-end="url(#m-cow-b)"/>
  <line x1="170" y1="118" x2="266" y2="150" stroke="#336791" stroke-width="2.5" marker-end="url(#m-cow-b)"/>
  <line x1="170" y1="212" x2="266" y2="156" stroke="#2f7d4f" stroke-width="2.5" marker-end="url(#m-cow-g)"/>
  <line x1="170" y1="236" x2="266" y2="236" stroke="#2f7d4f" stroke-width="2.5" marker-end="url(#m-cow-g)"/>

  <rect x="22" y="294" width="488" height="36" rx="8" fill="#eef4fa"/>
  <text x="266" y="318" text-anchor="middle" font-size="16" font-weight="700" fill="#245077">~1 ms per GB — only the page table is copied</text>

  <!-- Center transition arrow -->
  <line x1="534" y1="174" x2="574" y2="174" stroke="#404040" stroke-width="4" marker-end="url(#m-cow-a)"/>

  <!-- Panel 2: Parent writes Page 2 (Copy-on-Write) -->
  <rect x="582" y="6" width="522" height="338" rx="14" fill="#fafafa" stroke="#e08a1e" stroke-width="2.5"/>
  <text x="843" y="34" text-anchor="middle" font-size="20" font-weight="800" fill="#b85a2b">2. Parent writes P2 — Copy-on-Write</text>

  <rect x="598" y="54" width="146" height="104" rx="10" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <text x="671" y="80" text-anchor="middle" font-size="18" font-weight="800" fill="#245077">Parent</text>
  <text x="671" y="106" text-anchor="middle" font-size="16" fill="#c0392b" font-weight="700">SET key in P2</text>
  <text x="671" y="136" text-anchor="middle" font-size="16" font-weight="700" fill="#c0392b" font-family="Menlo,monospace">P1 P2' P3 P4</text>

  <rect x="598" y="176" width="146" height="104" rx="10" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="671" y="202" text-anchor="middle" font-size="18" font-weight="800" fill="#1f6b40">Child</text>
  <text x="671" y="228" text-anchor="middle" font-size="16" fill="#1f6b40" font-weight="700">writes dump.rdb</text>
  <text x="671" y="258" text-anchor="middle" font-size="16" font-weight="700" fill="#2f7d4f" font-family="Menlo,monospace">P1 P2 P3 P4</text>

  <rect x="828" y="54" width="258" height="226" rx="10" fill="#fff" stroke="#999" stroke-width="2" stroke-dasharray="6 4"/>
  <text x="957" y="78" text-anchor="middle" font-size="16" font-weight="700" fill="#555">Physical RAM (+1 new page)</text>
  <rect x="846" y="90" width="222" height="34" rx="6" fill="#eef4fa" stroke="#336791" stroke-width="2"/>
  <text x="957" y="113" text-anchor="middle" font-size="16" font-weight="700" fill="#245077">Page 1 (shared)</text>
  <rect x="846" y="132" width="222" height="38" rx="6" fill="#fdf0ee" stroke="#c0392b" stroke-width="3"/>
  <text x="957" y="157" text-anchor="middle" font-size="17" font-weight="800" fill="#c0392b">Page 2' (NEW 4 KB)</text>
  <rect x="846" y="178" width="222" height="36" rx="6" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="957" y="202" text-anchor="middle" font-size="16" font-weight="700" fill="#1f6b40">Page 2 (frozen → child)</text>
  <rect x="846" y="222" width="222" height="34" rx="6" fill="#eef4fa" stroke="#336791" stroke-width="2"/>
  <text x="957" y="245" text-anchor="middle" font-size="16" font-weight="700" fill="#245077">Page 3 &amp; 4 (shared)</text>

  <line x1="746" y1="100" x2="842" y2="107" stroke="#336791" stroke-width="2.5" marker-end="url(#m-cow-b)"/>
  <line x1="746" y1="126" x2="842" y2="150" stroke="#c0392b" stroke-width="3" marker-end="url(#m-cow-r)"/>
  <line x1="746" y1="214" x2="842" y2="196" stroke="#2f7d4f" stroke-width="3" marker-end="url(#m-cow-g)"/>
  <line x1="746" y1="242" x2="842" y2="239" stroke="#2f7d4f" stroke-width="2.5" marker-end="url(#m-cow-g)"/>

  <rect x="598" y="294" width="488" height="36" rx="8" fill="#fdf0ee"/>
  <text x="842" y="318" text-anchor="middle" font-size="16" font-weight="700" fill="#a52a1d">Extra RAM = pages modified DURING the save</text>
</svg>`;

/* SVG 5 (Slide 12): Real RSS spike trace + maxmemory 60-70% headroom comparison. */
const rssSpikeSvg = () => `<svg viewBox="0 0 1110 336" width="1110" height="336" font-family="Arial">
  <!-- Left panel: Real measurement curve -->
  <rect x="6" y="6" width="568" height="324" rx="14" fill="#fafafa" stroke="#336791" stroke-width="2.5"/>
  <text x="290" y="32" text-anchor="middle" font-size="20" font-weight="800" fill="#245077">Real save trace (1.2 GB dataset, 2 s)</text>

  <!-- Inline legend -->
  <line x1="94" y1="53" x2="122" y2="53" stroke="#c0392b" stroke-width="4"/>
  <text x="128" y="58" font-size="16" font-weight="700" fill="#c0392b">used_memory_rss</text>
  <line x1="312" y1="53" x2="340" y2="53" stroke="#336791" stroke-width="3.5" stroke-dasharray="7 4"/>
  <text x="346" y="58" font-size="16" font-weight="700" fill="#245077">used_memory</text>

  <!-- Grid & axes: y(G) = 262 - G * 74 -->
  <line x1="76" y1="262" x2="546" y2="262" stroke="#404040" stroke-width="2.5"/>
  <line x1="76" y1="77" x2="76" y2="262" stroke="#404040" stroke-width="2.5"/>
  <line x1="76" y1="225" x2="546" y2="225" stroke="#ddd" stroke-width="1.5"/>
  <line x1="76" y1="188" x2="546" y2="188" stroke="#ddd" stroke-width="1.5"/>
  <line x1="76" y1="151" x2="546" y2="151" stroke="#ddd" stroke-width="1.5"/>
  <line x1="76" y1="114" x2="546" y2="114" stroke="#ddd" stroke-width="1.5"/>
  <line x1="76" y1="77" x2="546" y2="77" stroke="#ddd" stroke-width="1.5"/>
  <text x="68" y="267" text-anchor="end" font-size="16" fill="#666">0G</text>
  <text x="68" y="230" text-anchor="end" font-size="16" fill="#666">0.5G</text>
  <text x="68" y="193" text-anchor="end" font-size="16" fill="#666">1.0G</text>
  <text x="68" y="156" text-anchor="end" font-size="16" fill="#666">1.5G</text>
  <text x="68" y="119" text-anchor="end" font-size="16" fill="#666">2.0G</text>
  <text x="68" y="82" text-anchor="end" font-size="16" fill="#666">2.5G</text>

  <!-- Shaded CoW area between baseline 1.61G (y=143) and RSS curve -->
  <polygon points="122,143 252,118 382,93 512,142 512,143 122,143" fill="#e08a1e" opacity=".22"/>
  <!-- used_memory_rss curve -->
  <polyline points="122,143 252,118 382,93 512,142" fill="none" stroke="#c0392b" stroke-width="4"/>
  <circle cx="122" cy="143" r="6" fill="#c0392b"/>
  <circle cx="252" cy="118" r="6" fill="#c0392b"/>
  <circle cx="382" cy="93" r="7" fill="#c0392b"/>
  <circle cx="512" cy="142" r="6" fill="#c0392b"/>
  <text x="122" y="131" text-anchor="middle" font-size="16" font-weight="700" fill="#a52a1d">1.61G</text>
  <text x="252" y="106" text-anchor="middle" font-size="16" font-weight="700" fill="#a52a1d">1.94G</text>
  <text x="382" y="81" text-anchor="middle" font-size="17" font-weight="800" fill="#c0392b">2.28G</text>
  <text x="512" y="130" text-anchor="middle" font-size="16" font-weight="700" fill="#a52a1d">1.62G</text>
  <text x="360" y="135" text-anchor="middle" font-size="16" font-weight="800" fill="#b85a2b">+718 MB CoW</text>

  <!-- used_memory curve -->
  <polyline points="122,173 252,173 382,172 512,172" fill="none" stroke="#336791" stroke-width="3.5" stroke-dasharray="8 5"/>
  <circle cx="122" cy="173" r="5" fill="#336791"/>
  <circle cx="512" cy="172" r="5" fill="#336791"/>
  <text x="316" y="211" text-anchor="middle" font-size="16" font-weight="700" fill="#245077">used_memory: 1.20G → 1.21G (flat!)</text>

  <text x="122" y="286" text-anchor="middle" font-size="16" fill="#555">t=1s</text>
  <text x="252" y="286" text-anchor="middle" font-size="16" fill="#555">t=2s</text>
  <text x="382" y="286" text-anchor="middle" font-size="16" fill="#555">t=3s</text>
  <text x="512" y="286" text-anchor="middle" font-size="16" fill="#555">t=4s</text>
  <text x="290" y="314" text-anchor="middle" font-size="16" fill="#555">Kernel copies pages behind Redis’s back</text>

  <!-- Right panel: maxmemory sizing bars -->
  <rect x="594" y="6" width="510" height="324" rx="14" fill="#fafafa" stroke="#e08a1e" stroke-width="2.5"/>
  <text x="849" y="34" text-anchor="middle" font-size="20" font-weight="800" fill="#b85a2b">Size maxmemory for CoW headroom</text>

  <!-- 100% Machine RAM ceiling -->
  <line x1="972" y1="54" x2="972" y2="282" stroke="#c0392b" stroke-width="3" stroke-dasharray="7 5"/>
  <text x="972" y="306" text-anchor="middle" font-size="16" font-weight="800" fill="#c0392b">100% RAM</text>

  <!-- Bad bar: 90-95% -->
  <text x="614" y="74" font-size="17" font-weight="800" fill="#c0392b">Trap: maxmemory at 90–95%</text>
  <rect x="614" y="84" width="322" height="52" rx="6" fill="#336791"/>
  <text x="775" y="116" text-anchor="middle" font-size="17" font-weight="700" fill="#fff">Dataset + overhead (~90%)</text>
  <rect x="938" y="84" width="146" height="52" rx="6" fill="#c0392b"/>
  <text x="1011" y="116" text-anchor="middle" font-size="16" font-weight="800" fill="#fff">CoW → OOM!</text>
  <text x="614" y="158" font-size="16" fill="#a52a1d">OOM killer terminates parent (largest process)</text>

  <!-- Good bar: 60-70% -->
  <text x="614" y="200" font-size="17" font-weight="800" fill="#1f6b40">Safe: maxmemory at 60–70%</text>
  <rect x="614" y="210" width="232" height="52" rx="6" fill="#2f7d4f"/>
  <text x="730" y="242" text-anchor="middle" font-size="17" font-weight="700" fill="#fff">maxmemory 60–70%</text>
  <rect x="848" y="210" width="120" height="52" rx="6" fill="#e08a1e"/>
  <text x="908" y="242" text-anchor="middle" font-size="16" font-weight="800" fill="#fff">+30–50%</text>
  <text x="614" y="284" font-size="16" fill="#1f6b40">Transient spike fits safely under machine RAM</text>
</svg>`;

/* SVG 6 (Slide 14): 4 KB page vs 2 MB Transparent Huge Page (512x). */
const thpCompareSvg = () => `<svg viewBox="0 0 1110 214" width="1110" height="214" font-family="Arial">
  <!-- Left: 4 KB -->
  <rect x="8" y="8" width="388" height="198" rx="14" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="3"/>
  <text x="202" y="38" text-anchor="middle" font-size="21" font-weight="800" fill="#1f6b40">THP = never (4 KB page)</text>
  <rect x="184" y="64" width="36" height="36" rx="5" fill="#2f7d4f"/>
  <circle cx="202" cy="82" r="5" fill="#fff3c4"/>
  <text x="202" y="132" text-anchor="middle" font-size="18" font-weight="800" fill="#1f6b40">4 KB copied per modified page</text>
  <text x="202" y="160" text-anchor="middle" font-size="16" fill="#555">small write → tiny copy</text>
  <text x="202" y="186" text-anchor="middle" font-size="16" font-weight="700" fill="#1f6b40">Smooth background save</text>

  <!-- Center multiplier -->
  <rect x="414" y="54" width="198" height="106" rx="14" fill="#fff7ef" stroke="#e08a1e" stroke-width="3"/>
  <text x="513" y="102" text-anchor="middle" font-size="38" font-weight="800" fill="#c0392b">512×</text>
  <text x="513" y="136" text-anchor="middle" font-size="17" font-weight="700" fill="#b85a2b">more work / write</text>

  <!-- Right: 2 MB THP -->
  <rect x="630" y="8" width="472" height="198" rx="14" fill="#fdf0ee" stroke="#c0392b" stroke-width="3"/>
  <text x="866" y="38" text-anchor="middle" font-size="21" font-weight="800" fill="#a52a1d">THP = always (2 MB huge page)</text>
  <rect x="676" y="54" width="380" height="62" rx="6" fill="#c0392b" fill-opacity=".22" stroke="#c0392b" stroke-width="2.5"/>
  <line x1="739" y1="54" x2="739" y2="116" stroke="#c0392b" stroke-width="1" opacity=".45"/>
  <line x1="802" y1="54" x2="802" y2="116" stroke="#c0392b" stroke-width="1" opacity=".45"/>
  <line x1="866" y1="54" x2="866" y2="116" stroke="#c0392b" stroke-width="1" opacity=".45"/>
  <line x1="929" y1="54" x2="929" y2="116" stroke="#c0392b" stroke-width="1" opacity=".45"/>
  <line x1="992" y1="54" x2="992" y2="116" stroke="#c0392b" stroke-width="1" opacity=".45"/>
  <line x1="676" y1="85" x2="1056" y2="85" stroke="#c0392b" stroke-width="1" opacity=".45"/>
  <circle cx="705" cy="70" r="6" fill="#c0392b"/>
  <rect x="734" y="70" width="264" height="30" rx="6" fill="#fdf0ee" fill-opacity=".95"/>
  <text x="866" y="91" text-anchor="middle" font-size="18" font-weight="800" fill="#a52a1d">ENTIRE 2 MB slab copied!</text>
  <text x="866" y="148" text-anchor="middle" font-size="18" font-weight="800" fill="#c0392b">2 MB copied for ONE tiny key edit</text>
  <text x="866" y="178" text-anchor="middle" font-size="16" fill="#555">Latency spikes lasting hundreds of milliseconds</text>
</svg>`;

/* Clean 24x24 icons for icards */
const icClock = iconSvg('<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>', '#336791');
const icFork = iconSvg('<circle cx="6" cy="6" r="2.5"/><circle cx="18" cy="6" r="2.5"/><circle cx="6" cy="18" r="2.5"/><path d="M6 8.5v7M18 8.5a6 6 0 0 1-6 6H6"/>', '#e08a1e');
const icTune = iconSvg('<path d="M4 7h16M4 17h16"/><circle cx="9" cy="7" r="2.5" fill="#fff"/><circle cx="15" cy="17" r="2.5" fill="#fff"/>', '#2f7d4f');
const icShield = iconSvg('<path d="M12 3l8 4v5c0 5-3.5 8.5-8 9-4.5-.5-8-4-8-9V7l8-4z"/><path d="M12 8v4M12 16h.01"/>', '#c0392b');
const icRam = iconSvg('<rect x="5" y="5" width="14" height="14" rx="2"/><path d="M9 2v3M15 2v3M9 19v3M15 19v3M2 9h3M2 15h3M19 9h3M19 15h3"/>', '#e08a1e');

export const slides = lamDeck({ chuong: 'Chapter 9 — Memory', bai: '9.3' }, [
  /* 1 · Cover */
  {
    cover: true,
    t: 'RDB: snapshots, fork<br>and copy-on-write',
    sub: 'Point-in-time dumps, why fork() is cheap,<br>and why copy-on-write can still OOM your server.',
  },

  /* 2 · Learning goals */
  {
    t: 'What you will get from this lesson',
    giua: true,
    body: icards([
      [icClock, 'Save points & data loss', `Read ${c('save 3600 1 300 100 60 10000')} and state your exact worst-case loss window out loud.`],
      [icFork, 'fork() & copy-on-write', `Why ${c('fork()')} is ~1 ms/GB, yet RSS can spike <b>30–50%</b> on a write-heavy save.`],
      [icTune, 'Two mandatory host settings', `Configure ${c('vm.overcommit_memory=1')} and THP = ${c('never')} — including on Docker hosts.`],
      [icShield, 'Handling MISCONF safely', 'Diagnose a broken save from the Redis log instead of turning off the safety guard at 3am.'],
    ], 2, { fs: 21 }) +
      box('Why you cannot skip this lesson', `Even if you disable periodic snapshots with ${c('save ""')}, a replica’s first full sync still forks an RDB snapshot — see Chapter 11.`, 'do2'),
  },

  /* 3 · Everyday analogy FIRST */
  {
    t: 'Everyday example first: photographing a live binder',
    body: `${ledgerSvg()}
<p style="font-size:22px;margin:0">Think of Redis RAM as a live accounting binder. To back it up without locking out the clerks, a photographer gets a <b>shared bookmark list</b> and only pages modified during the scan are duplicated.</p>
${two(
  box('Why it is fast at first', 'Handing over a bookmark list is nearly instant — you do not photocopy 1,000 pages upfront.', 'xanh'),
  box('Where the bill arrives', 'If clerks rewrite half the binder while the scan runs, you suddenly need <b>hundreds of extra pages</b>.', 'do2'),
)}`,
  },

  /* 4 · Definition AFTER analogy */
  {
    t: 'What is an RDB snapshot?',
    body: `<p style="margin:0">${kw('RDB', 'Redis Database — point-in-time binary dump of the whole dataset')}</p>
${rdbOverviewSvg()}
${two(
  box('Atomic file replacement', `The child writes to a temporary file, then atomically renames it over ${c('dump.rdb')} — a crash mid-save never corrupts the last good snapshot.`, 'xanh'),
  box('The single biggest risk', `RDB is produced by ${c('fork()')} — the single operation most likely to stall or take down a live Redis instance.`, 'do2'),
)}`,
  },

  /* 5 · Default save points & config (code + real output) */
  {
    t: 'Inspecting default RDB configuration',
    body: redisCli(`redis-cli CONFIG GET save
redis-cli CONFIG GET dir dbfilename rdbcompression rdbchecksum
redis-cli LASTSAVE
redis-cli BGSAVE`, { sm: true }) +
      two(
        term(`1) "save"
2) "3600 1 300 100 60 10000"
1) "dir"
2) "/var/lib/redis"
3) "dbfilename"
4) "dump.rdb"
5) "rdbcompression"
6) "yes"
7) "rdbchecksum"
8) "yes"
(integer) 1755949100
Background saving started`, { sm: true, hl: [2, 12] }),
        cot(
          box('Snapshot file & integrity', `Default path is ${c('/var/lib/redis/dump.rdb')}. Both ${c('rdbcompression')} and ${c('rdbchecksum')} default to ${c('yes')}.`, 'lam'),
          box('LASTSAVE & BGSAVE', `${c('LASTSAVE')} returns the Unix timestamp of the last completed save. ${c('BGSAVE')} starts a new snapshot asynchronously in the background.`, 'xanh'),
        ),
        'r64',
      ),
  },

  /* 6 · Reading the save line: worst-case data loss */
  {
    t: 'Reading the save line: your data-loss window',
    body: bang(['Save rule', 'Triggers after (OR)', 'Typical instance', 'Worst-case data loss'], [
      [c('3600 1'), '≥ 1 change in 3,600 s', 'Quiet instance', 'Up to <b>1 hour</b> of writes'],
      [c('300 100'), '≥ 100 changes in 300 s', 'Light traffic', 'Up to <b>5 minutes</b> of writes'],
      [c('60 10000'), '≥ 10,000 changes in 60 s', 'Moderately busy', '<span class="do">Up to 1 minute</span> of writes'],
    ], { crit: true, co: 20, hl: [2] }) +
      lossWindowSvg() +
      box('Say the number out loud', 'Read this line as <b>“the busier it is, the more often it saves.”</b> State your worst-case loss window out loud before deciding RDB alone is enough.', ''),
  },

  /* 7 · Checking persistence health (code + real output) */
  {
    t: 'Checking persistence health with INFO persistence',
    body: runRedis(`redis-cli INFO persistence | grep -E "rdb_bgsave_in_progress|\\
rdb_last_bgsave_status|rdb_last_save_time|rdb_changes_since_last_save|\\
rdb_last_bgsave_time_sec|latest_fork_usec"`, `rdb_bgsave_in_progress:0
rdb_last_bgsave_status:ok
rdb_last_save_time:1755949221
rdb_changes_since_last_save:0
rdb_last_bgsave_time_sec:2
latest_fork_usec:41882`, { hlOut: [2, 4, 6] }) +
      cards([
        ['rdb_changes_since_last_save', '<b>Exact data at risk right now.</b> If it never returns to 0, saves are failing or writes outpace your save points.'],
        ['rdb_last_bgsave_time_sec: 2', 'The background dump finished in <b>2 seconds</b> with status <b>ok</b> at timestamp 1755949221.'],
        ['latest_fork_usec: 41882', '<b>~42 ms</b> fork time on a 1.2 GB instance — scales with the page table (~1 ms per GB is normal).'],
      ], 3),
  },

  /* 8 · SAVE vs BGSAVE + Replication surprise */
  {
    t: 'SAVE vs BGSAVE — and the replication surprise',
    body: vsd(
      `<p style="font-size:20px;margin:0"><b>${c('SAVE')} — synchronous in main thread</b></p>
<p style="font-size:19px;margin:8px 0 0">Stops the world for seconds to minutes while writing the file. <b>Never run on a live instance</b> — only for shutdown paths or when fork is impossible (Node.js 12.6).</p>`,
      `<p style="font-size:20px;margin:0"><b>${c('BGSAVE')} — forks a background child</b></p>
<p style="font-size:19px;margin:8px 0 0">Parent pauses only for ${c('fork()')}, then keeps serving clients while the child serializes and atomically replaces ${c('dump.rdb')}.</p>`,
      '✗ SAVE — blocks everything',
      '✓ BGSAVE — background fork',
    ) +
      flow([
        { t: 'Primary (save "")', s: 'periodic RDB disabled', mau: '#336791' },
        { t: 'Replica connects', s: 'requests first full sync', mau: '#e08a1e' },
        { t: 'fork() → RDB sync', s: 'CoW & host rules still apply', mau: '#c0392b' },
      ], { h: 125, fs: 21 }) +
      box('Disabling save "" does not eliminate fork()', 'A replica’s first sync is an RDB transferred from the primary (Chapter 11). Every host and memory rule in this lesson still applies whenever a replica connects.', 'do2'),
  },

  /* 9 · How fork() & Copy-on-Write work (centerpiece SVG) */
  {
    t: 'How fork() works: page tables, then copy-on-write',
    body: `${forkCowSvg()}
${box('Why memory cost depends on write rate', 'The extra RAM is proportional to <b>how much of the dataset changes during the save</b> — not to the total dataset size in RAM.', 'lam')}`,
  },

  /* 10 · Four phases of a background save */
  {
    t: 'The four phases of a background save',
    body: steps([
      `<b>${c('fork()')} duplicates the page table — not the data:</b> child sees a frozen view sharing every physical page (~1 ms/GB).`,
      `<b>Child writes at leisure:</b> walks dataset, serializes to a temp file, and <b>atomically renames</b> over ${c('dump.rdb')}.`,
      `<b>Parent keeps serving:</b> every modified 4 KB page triggers a kernel <b>copy-on-write</b> so the child still sees the old version.`,
      `<b>The bill arrives on write-heavy loads:</b> transient <b>30–50% extra RSS</b> (approaching 2× if most keys are rewritten).`,
    ]) +
      two(
        box('Read-mostly workload', 'Almost no pages are modified during the dump — extra RSS cost is close to <b>zero</b>.', 'xanh'),
        box('When RAM runs out: OOM killer', 'The Linux OOM killer terminates the <b>largest process — the Redis parent</b>, not the child. Your server dies during a routine backup.', 'do2'),
      ),
  },

  /* 11 · Watching CoW live in production (code + real output) */
  {
    t: 'Watching copy-on-write live during a save',
    body: runRedis(`# Watch copy-on-write cost in real time during a save
redis-cli BGSAVE >/dev/null
for i in 1 2 3 4; do
  redis-cli INFO memory | grep -E "^used_memory_human|^used_memory_rss_human" | paste - -
  sleep 1
done
redis-cli INFO persistence | grep -E "rdb_last_cow_size|aof_rewrite_in_progress"`, `used_memory_human:1.20G\tused_memory_rss_human:1.61G
used_memory_human:1.20G\tused_memory_rss_human:1.94G
used_memory_human:1.21G\tused_memory_rss_human:2.28G
used_memory_human:1.21G\tused_memory_rss_human:1.62G
rdb_last_cow_size:718274560
aof_rewrite_in_progress:0`, { hlOut: [3, 5] }) +
      box('718 MB of copy-on-write in 2 seconds', `${c('used_memory')} stayed at <b>1.20–1.21 GB</b> because Redis allocated nothing — the kernel duplicated pages behind its back, pushing RSS from <b>1.61 GB → 2.28 GB → 1.62 GB</b>.`, 'do2'),
  },

  /* 12 · Visual chart of RSS spike + maxmemory 60-70% */
  {
    t: 'Why maxmemory belongs at 60–70%, not 95%',
    body: `${rssSpikeSvg()}
${box('Metric to monitor: rdb_last_cow_size', `Watch ${c('rdb_last_cow_size')} after saves. If it is a large fraction of your dataset, either lower write bursts during saves or keep 30–40% RAM headroom (Lesson 9.1).`, 'lam')}`,
  },

  /* 13 · Two mandatory host settings (code + real output) */
  {
    t: 'Two host settings that are not optional',
    body: runRedis(`cat /proc/sys/vm/overcommit_memory
sudo sysctl vm.overcommit_memory=1
cat /sys/kernel/mm/transparent_hugepage/enabled
echo never | sudo tee /sys/kernel/mm/transparent_hugepage/enabled
redis-cli INFO stats | grep latest_fork_usec
grep -iE "overcommit|huge" /var/log/redis/redis-server.log | tail -2`, `0
vm.overcommit_memory = 1
[always] madvise never
never
latest_fork_usec:41882
# WARNING overcommit_memory is set to 0! Background save may fail under low memory condition.
# WARNING you have Transparent Huge Pages (THP) support enabled in your kernel.`, { hlOut: [6, 7] }) +
      box('Read your startup log', 'Redis emits both warnings on <b>every startup</b>. They are mandatory host requirements — ignoring them causes failed backups and random latency freezes.', 'do2'),
  },

  /* 14 · Why THP = never & overcommit = 1 matter (SVG + explanation) */
  {
    t: 'Why THP = never and overcommit = 1 matter',
    body: `${thpCompareSvg()}
${two(
  box('vm.overcommit_memory = 1', `With default ${c('0')}, Linux heuristically refuses a ${c('fork()')} that <i>might</i> need more RAM than is free — making ${c('BGSAVE')} fail with <i>"Cannot allocate memory"</i> even on a host with plenty of RAM.`, 'lam'),
  box('Persist across reboots & Docker', `Put overcommit in ${c('/etc/sysctl.conf')}; persist THP via a systemd unit or ${c('/etc/rc.local')} (${c('/sys')} resets on reboot). In Docker, both are <b>host kernel</b> settings, not image settings (Ch 10).`, 'do2'),
)}`,
  },

  /* 15 · Host & fork health checklist */
  {
    t: 'Host settings & fork health checklist',
    giua: true,
    body: bang(['Check', 'Healthy value', 'Symptom if wrong'], [
      [c('vm.overcommit_memory'), `<b>1</b> (persisted in ${c('/etc/sysctl.conf')})`, `${c('BGSAVE')} fails: <i>"Cannot allocate memory"</i> despite free RAM`],
      ['Transparent Huge Pages', `<b>never</b> (systemd unit / ${c('/etc/rc.local')})`, '2 MB CoW (<b>512×</b>) → “Redis is randomly slow” on fresh Linux'],
      [c('latest_fork_usec'), '<b>~1 ms per GB</b> of dataset', 'Tens of ms/GB → THP enabled or memory-constrained host'],
      ['Docker deployment', 'Applied on the <b>Linux host</b>', 'Container log warns about the host kernel, not the image'],
    ], { crit: true, co: 20 }) +
      box('Every fork millisecond is a full stall', `${c('fork()')} executes on the <b>main thread</b>. Check ${c('latest_fork_usec')} and ${c('LATENCY LATEST')} to prove a latency spike came from a background save rather than a slow command.`, 'lam'),
  },

  /* 16 · When a save fails: reproducing MISCONF (code + real output) */
  {
    t: 'When a save fails: reproducing MISCONF',
    body: runRedis(`redis-cli CONFIG GET stop-writes-on-bgsave-error
# Simulate: make the data directory unwritable
sudo chmod 500 /var/lib/redis
redis-cli BGSAVE; sleep 1
redis-cli SET anything x
redis-cli INFO persistence | grep rdb_last_bgsave_status
sudo chmod 755 /var/lib/redis
redis-cli BGSAVE; sleep 1
redis-cli SET anything x`, `1) "stop-writes-on-bgsave-error"
2) "yes"
Background saving started
(error) MISCONF Redis is configured to save RDB snapshots, but it's currently unable to persist
to disk. Commands that may modify the data set are disabled, because this instance is configured
to report errors during writes if RDB snapshotting doesn't work (stop-writes-on-bgsave-error
option). Please check the Redis logs for details about the RDB error.
rdb_last_bgsave_status:err
Background saving started
OK`, { hl: [3, 5, 7, 9], hlOut: [4, 8, 10] }),
  },

  /* 17 · The 3am MISCONF trap & recovery sequence */
  {
    t: 'The 3am MISCONF trap — and the right fix',
    body: vsd(
      `<p style="font-size:19px;margin:0">Setting ${c('stop-writes-on-bgsave-error no')} at 3am makes the error vanish while the real problem — <b>full disk, read-only mount, wrong dir owner, or failed fork</b> — keeps running silently. Every write is now accepted with zero durable backup.</p>`,
      `<p style="font-size:19px;margin:0">Keep it ${c('yes')} so Redis stops pretending it can persist. Fix the root cause first. Only set ${c('no')} on a deliberate <b>pure cache</b> where you also configure ${c('save ""')}.</p>`,
      '✗ Wrong: silence the alarm',
      '✓ Right: fix the underlying cause',
    ) +
      flow([
        { t: '1. Read log', s: 'actual error right above', mau: '#c0392b' },
        { t: '2. Check host', s: 'df -h · owner · sysctl', mau: '#e08a1e' },
        { t: '3. Fix cause', s: 'disk / chmod / kernel', mau: '#336791' },
        { t: '4. Run BGSAVE', s: 'status: ok → resumes', mau: '#2f7d4f' },
      ], { h: 130, fs: 21 }) +
      box('Auto-recovery', `Once a manual ${c('BGSAVE')} returns ${c('rdb_last_bgsave_status:ok')}, Redis resumes accepting writes <b>by itself</b> — no restart needed.`, 'xanh'),
  },

  /* 18 · Mini exercise + solution */
  {
    t: 'Exercise: loss window, headroom & MISCONF',
    giua: true,
    body: cards([
      ['1 · Data-loss window', `Default config:<br>${c('save 3600 1 300 100 60 10000')}<br>handling 400 writes/sec. What is the worst-case loss on crash?`],
      ['2 · RAM sizing', 'Your dataset is 6 GB and write-heavy saves copy ~40% via CoW. Is an 8 GB host safe? How much RAM do you need?'],
      ['3 · 3am alert', `Clients see ${c('MISCONF')} after a deploy changed ${c('/var/lib/redis')} ownership. What are the exact steps to recover?`],
    ], 3) +
      box('Answers',
        `<b>1)</b> 400/s = 24,000 writes/min ≥ 10,000, so the ${c('60 10000')} rule dominates → up to <b>1 minute</b> of writes lost.<br>` +
        `<b>2)</b> No! 6 GB + 40% CoW (+ overhead) exceeds 8 GB and invites the OOM killer. Keep ${c('maxmemory')} at <b>60–70%</b> → at least a <b>10–12 GB</b> host.<br>` +
        `<b>3)</b> Read the Redis log, fix ownership on ${c('/var/lib/redis')}, run manual ${c('BGSAVE')}, verify ${c('rdb_last_bgsave_status:ok')} — writes resume automatically.`,
        'xanh'),
  },

  /* 19 · Check yourself */
  {
    t: 'Check yourself',
    to: true,
    giua: true,
    body: `<ol>
<li>If you set ${c('save ""')} to disable RDB snapshots, can Redis still call ${c('fork()')}? When?</li>
<li>Why did ${c('used_memory')} stay at 1.21 GB while RSS jumped to 2.28 GB during ${c('BGSAVE')}?</li>
<li>Why does Transparent Huge Pages (THP) cause latency spikes during background saves?</li>
</ol>
${box('Answers',
  `<b>1) Yes</b> — whenever a replica connects for its first full sync (Chapter 11).<br>` +
  `<b>2)</b> Redis allocated nothing; the kernel duplicated modified 4 KB pages via <b>copy-on-write</b>.<br>` +
  `<b>3)</b> THP makes CoW copy <b>2 MB</b> instead of <b>4 KB</b> per modified page (<b>512×</b> the work) → multi-hundred-ms stalls.`,
  'xanh')}`,
  },

  /* 20 · Summary & next */
  {
    t: 'Summary: three things to remember',
    giua: true,
    body: icards([
      [icClock, 'Know your loss window', `RDB loses everything since the last snapshot. Read your ${c('save')} line and say the worst-case number out loud (default busy = up to <b>1 min</b>).`],
      [icRam, 'Size for copy-on-write', `The fork is cheap (~1 ms/GB), CoW is not: RSS can spike <b>30–50%</b>. Keep ${c('maxmemory')} at <b>60–70%</b> of machine RAM, not 95%.`],
      [icTune, 'Two mandatory host settings', `${c('vm.overcommit_memory=1')} so ${c('fork()')} succeeds, and THP set to ${c('never')} so CoW copies 4 KB instead of 2 MB — persist both on the host.`],
    ], 3, { fs: 20 }) +
      `<div style="display:flex;flex-wrap:wrap;gap:8px;justify-content:center;font-size:19px">` +
      `${kw('RDB snapshot')}${kw('save line')}${kw('fork()')}${kw('Copy-on-write')}${kw('vm.overcommit_memory=1')}${kw('THP = never')}</div>` +
      two(
        box('Practice on Code Lab', 'Measure CoW RSS under read vs write load, diagnose <b>MISCONF</b>, and compute your loss window — <b style="white-space:nowrap">cuongthai.com/code-lab</b>', 'lam'),
        box('Next up', '<b>Lesson 9.4 — AOF persistence</b>, followed by <b>Lesson 9.5</b>: choosing the right RDB + AOF posture for your workload.', 'xanh'),
      ),
  },
]);
