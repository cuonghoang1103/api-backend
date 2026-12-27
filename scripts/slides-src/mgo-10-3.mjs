/**
 * mgo-10-3 — MongoDB · Chapter 10 · Lesson 10.3
 * "Performance: working set, cache, connection pools and write batching"
 * Source: ngu-canh/bai-web.html (all numbers, commands & outputs taken directly from real runs on MongoDB 8.0).
 */
import { lamDeck, js, term, runMongo, bang, two, cot, box, steps, icards, iconSvg, layers, flow, vsd, c } from './_mgo-chung.mjs';

export const deck = {
  key: 'mgo-10-3',
  code: 'MGO 10.3',
  title: 'Performance: working set, cache, pools & batching',
  sub: 'WiredTiger cache · working set · write batching · connection pools',
};

/* Thin-stroke icons (24x24) for icards */
const icMem = (m = '#336791') => iconSvg('<rect x="3" y="5" width="18" height="14" rx="2"/><path d="M7 9v6M12 9v6M17 9v6M7 3v2M12 3v2M17 3v2M7 19v2M12 19v2M17 19v2"/>', m);
const icHot = (m = '#e08a1e') => iconSvg('<path d="M12 3c2 3 5 5 5 10a5 5 0 1 1-10 0c0-2 1-4 2-5 0 2 1 3 2 3 0-3 0-6 1-8z"/>', m);
const icBatch = (m = '#2f7d4f') => iconSvg('<path d="M12 3l9 4.5-9 4.5-9-4.5L12 3z"/><path d="M3 12l9 4.5 9-4.5"/><path d="M3 16.5l9 4.5 9-4.5"/>', m);
const icPool = (m = '#b85a2b') => iconSvg('<circle cx="5" cy="6" r="2.5"/><circle cx="5" cy="18" r="2.5"/><circle cx="19" cy="12" r="2.5"/><path d="M7.5 6.8L16.5 11.2M7.5 17.2L16.5 12.8"/>', m);
const icBox = (m = '#336791') => iconSvg('<path d="M21 8l-9-5-9 5v8l9 5 9-5V8z"/><path d="M3 8l9 5 9-5M12 13v9"/>', m);
const icDisk = (m = '#b85a2b') => iconSvg('<ellipse cx="12" cy="6" rx="8" ry="3"/><path d="M4 6v6c0 1.7 3.6 3 8 3s8-1.3 8-3V6"/><path d="M4 12v6c0 1.7 3.6 3 8 3s8-1.3 8-3v-6"/>', m);
const icSnow = (m = '#336791') => iconSvg('<path d="M12 3v18M3 12h18M5.6 5.6l12.8 12.8M18.4 5.6L5.6 18.4"/>', m);
const icShield = (m = '#2f7d4f') => iconSvg('<path d="M12 3l7 3v5c0 4.5-3 8.2-7 10-4-1.8-7-5.5-7-10V6l7-3z"/><path d="M9 12l2 2 4-4"/>', m);
const icPage = (m = '#2f7d4f') => iconSvg('<rect x="4" y="4" width="16" height="16" rx="2"/><path d="M8 9h8M8 13h5M15 16l2-2-2-2"/>', m);
const icClock = (m = '#2f7d4f') => iconSvg('<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3.5 2"/>', m);

/* SVG 1 — Everyday picture: librarian desk vs basement + returning 10 books */
const librarianSvg = () => `<svg viewBox="0 0 1110 296" width="1110" height="296" font-family="Arial">
  <defs>
    <marker id="arR" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#c0392b"/></marker>
    <marker id="arG" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#2f7d4f"/></marker>
  </defs>
  <!-- Left: Cache vs Disk -->
  <rect x="6" y="6" width="538" height="284" rx="14" fill="#fafafa" stroke="#d5d5d5" stroke-width="2"/>
  <text x="275" y="36" text-anchor="middle" font-size="21" font-weight="800" fill="#262626">1. Working set vs total data</text>
  <rect x="30" y="52" width="490" height="86" rx="10" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="275" y="84" text-anchor="middle" font-size="20" font-weight="800" fill="#1f6b40">Desk = Cache (50 most-borrowed books)</text>
  <text x="275" y="116" text-anchor="middle" font-size="17" fill="#444">Readers ask for these 50 → answered in seconds</text>
  <line x1="220" y1="140" x2="220" y2="178" stroke="#c0392b" stroke-width="3" marker-end="url(#arR)"/>
  <text x="236" y="166" font-size="16" font-weight="700" fill="#c0392b">random book → cache miss</text>
  <rect x="30" y="184" width="490" height="90" rx="10" fill="#fdf0ee" stroke="#c0392b" stroke-width="2.5"/>
  <text x="275" y="217" text-anchor="middle" font-size="20" font-weight="800" fill="#a52a1d">Basement = Disk (1,000,000 books)</text>
  <text x="275" y="250" text-anchor="middle" font-size="17" fill="#444">Walk downstairs every time, however fast she walks</text>
  <!-- Right: Round trips -->
  <rect x="566" y="6" width="538" height="284" rx="14" fill="#fafafa" stroke="#d5d5d5" stroke-width="2"/>
  <text x="835" y="36" text-anchor="middle" font-size="21" font-weight="800" fill="#262626">2. Returning 10 books = Round trips</text>
  <rect x="590" y="52" width="490" height="102" rx="10" fill="#fdf0ee" stroke="#c0392b" stroke-width="2.5"/>
  <text x="835" y="80" text-anchor="middle" font-size="18" font-weight="800" fill="#a52a1d">One by one: 10 trips &amp; 10 receipts</text>
  <rect x="615" y="94" width="52" height="30" rx="5" fill="#fff" stroke="#c0392b" stroke-width="2"/>
  <text x="641" y="114" text-anchor="middle" font-size="16" fill="#333">#1</text>
  <line x1="670" y1="109" x2="704" y2="109" stroke="#c0392b" stroke-width="2.5" marker-end="url(#arR)"/>
  <rect x="708" y="94" width="76" height="30" rx="5" fill="#fbe2df" stroke="#c0392b" stroke-width="2"/>
  <text x="746" y="114" text-anchor="middle" font-size="16" fill="#a52a1d">receipt</text>
  <rect x="802" y="94" width="52" height="30" rx="5" fill="#fff" stroke="#c0392b" stroke-width="2"/>
  <text x="828" y="114" text-anchor="middle" font-size="16" fill="#333">#2</text>
  <line x1="857" y1="109" x2="891" y2="109" stroke="#c0392b" stroke-width="2.5" marker-end="url(#arR)"/>
  <rect x="895" y="94" width="76" height="30" rx="5" fill="#fbe2df" stroke="#c0392b" stroke-width="2"/>
  <text x="933" y="114" text-anchor="middle" font-size="16" fill="#a52a1d">receipt</text>
  <text x="1024" y="115" text-anchor="middle" font-size="18" font-weight="800" fill="#a52a1d">… ×10</text>
  <text x="835" y="145" text-anchor="middle" font-size="16" fill="#666">waits for a receipt every single time</text>
  <rect x="590" y="168" width="490" height="106" rx="10" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="835" y="196" text-anchor="middle" font-size="18" font-weight="800" fill="#1f6b40">Batch: hand over the whole stack → 1 receipt</text>
  <rect x="625" y="210" width="150" height="44" rx="6" fill="#fff" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="700" y="238" text-anchor="middle" font-size="17" font-weight="700" fill="#1f6b40">Stack of 10</text>
  <line x1="780" y1="232" x2="844" y2="232" stroke="#2f7d4f" stroke-width="3" marker-end="url(#arG)"/>
  <rect x="850" y="210" width="110" height="44" rx="6" fill="#dff3e7" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="905" y="238" text-anchor="middle" font-size="17" font-weight="700" fill="#1f6b40">1 receipt</text>
  <text x="1022" y="239" text-anchor="middle" font-size="18" font-weight="800" fill="#1f6b40">10× faster</text>
</svg>`;

/* SVG 2 — RAM allocation bar for WiredTiger */
const ramBarSvg = () => `<svg viewBox="0 0 1110 138" width="1110" height="138" style="display:block;flex:0 0 auto" font-family="Arial">
  <text x="6" y="22" font-size="19" font-weight="800" fill="#262626">Where server RAM goes (host or container cgroup limit)</text>
  <rect x="6" y="34" width="540" height="58" rx="8" fill="#2f7d4f" fill-opacity=".16" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="276" y="69" text-anchor="middle" font-size="19" font-weight="800" fill="#1f6b40">WiredTiger cache: 50% × (RAM − 1 GB)</text>
  <rect x="554" y="34" width="336" height="58" rx="8" fill="#336791" fill-opacity=".15" stroke="#336791" stroke-width="2.5"/>
  <text x="722" y="69" text-anchor="middle" font-size="19" font-weight="800" fill="#245077">Linux page cache</text>
  <rect x="898" y="34" width="206" height="58" rx="8" fill="#e08a1e" fill-opacity=".18" stroke="#e08a1e" stroke-width="2.5"/>
  <text x="1001" y="69" text-anchor="middle" font-size="18" font-weight="800" fill="#9a4a12">Conns · Sorts</text>
  <text x="276" y="118" text-anchor="middle" font-size="17" fill="#555">uncompressed collection &amp; index pages</text>
  <text x="722" y="118" text-anchor="middle" font-size="17" fill="#555">compressed data files on disk</text>
  <text x="1001" y="118" text-anchor="middle" font-size="17" fill="#555">~1 MB/conn + OS</text>
</svg>`;

/* SVG 4 — Hot 5% vs Spread 100% throughput & p99 chart */
const hotVsSpreadSvg = () => `<svg viewBox="0 0 1110 212" width="1110" height="212" font-family="Arial">
  <!-- Left: Throughput -->
  <rect x="4" y="4" width="542" height="204" rx="12" fill="#fafafa" stroke="#d5d5d5" stroke-width="2"/>
  <text x="275" y="34" text-anchor="middle" font-size="20" font-weight="800" fill="#262626">Throughput (reads/sec · higher is better)</text>
  <text x="140" y="84" text-anchor="end" font-size="18" font-weight="700" fill="#1f6b40">Hot 5%</text>
  <rect x="152" y="58" width="268" height="38" rx="6" fill="#2f7d4f"/>
  <text x="430" y="84" font-size="18" font-weight="800" fill="#1f6b40">~7,000 /s</text>
  <text x="140" y="144" text-anchor="end" font-size="18" font-weight="700" fill="#a52a1d">Spread 100%</text>
  <rect x="152" y="118" width="71" height="38" rx="6" fill="#c0392b"/>
  <text x="234" y="144" font-size="18" font-weight="800" fill="#a52a1d">~1,850 /s  (≈ 4× lower)</text>
  <text x="275" y="190" text-anchor="middle" font-size="16" fill="#666">8 workers · 8 s per round · lookup by _id</text>
  <!-- Right: p99 Latency -->
  <rect x="564" y="4" width="542" height="204" rx="12" fill="#fafafa" stroke="#d5d5d5" stroke-width="2"/>
  <text x="835" y="34" text-anchor="middle" font-size="20" font-weight="800" fill="#262626">p99 Latency (ms · lower is better)</text>
  <text x="700" y="84" text-anchor="end" font-size="18" font-weight="700" fill="#1f6b40">Hot 5%</text>
  <rect x="712" y="58" width="18" height="38" rx="5" fill="#2f7d4f"/>
  <text x="742" y="84" font-size="18" font-weight="800" fill="#1f6b40">~4 ms  (RAM hits)</text>
  <text x="700" y="144" text-anchor="end" font-size="18" font-weight="700" fill="#a52a1d">Spread 100%</text>
  <rect x="712" y="118" width="290" height="38" rx="6" fill="#c0392b"/>
  <text x="1012" y="144" font-size="18" font-weight="800" fill="#a52a1d">~73 ms</text>
  <text x="835" y="190" text-anchor="middle" font-size="16" font-weight="700" fill="#a52a1d">≈ 18× higher p99 — waiting on 1,500 IOPS disk</text>
</svg>`;

/* SVG 5 — Control test: cold cache -> warm cache (3 rounds on mgo-ws0) */
const coldWarmSvg = () => `<svg viewBox="0 0 1110 256" width="1110" height="256" font-family="Arial">
  <defs><marker id="cwA" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#b85a2b"/></marker></defs>
  <!-- Round 1 -->
  <rect x="8" y="12" width="322" height="232" rx="14" fill="#fff7ef" stroke="#e08a1e" stroke-width="3"/>
  <rect x="28" y="28" width="282" height="34" rx="7" fill="#e08a1e"/>
  <text x="169" y="51" text-anchor="middle" font-size="18" font-weight="800" fill="#fff">Round 1 · COLD cache</text>
  <text x="169" y="102" text-anchor="middle" font-size="30" font-weight="800" fill="#9a4a12">2,720 /s</text>
  <text x="169" y="132" text-anchor="middle" font-size="20" font-weight="700" fill="#c0392b">p99: 56.6 ms</text>
  <rect x="34" y="152" width="270" height="22" rx="5" fill="#eee" stroke="#ccc"/>
  <rect x="34" y="152" width="137" height="22" rx="5" fill="#e08a1e"/>
  <text x="169" y="198" text-anchor="middle" font-size="17" fill="#444">cache 780 / 1,536 MiB</text>
  <text x="169" y="226" text-anchor="middle" font-size="16" fill="#666">12,676 pages read from disk</text>
  <line x1="334" y1="128" x2="386" y2="128" stroke="#b85a2b" stroke-width="3.5" marker-end="url(#cwA)"/>
  <!-- Round 2 -->
  <rect x="394" y="12" width="322" height="232" rx="14" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="3"/>
  <rect x="414" y="28" width="282" height="34" rx="7" fill="#2f7d4f"/>
  <text x="555" y="51" text-anchor="middle" font-size="18" font-weight="800" fill="#fff">Round 2 · WARM cache</text>
  <text x="555" y="102" text-anchor="middle" font-size="30" font-weight="800" fill="#1f6b40">7,220 /s</text>
  <text x="555" y="132" text-anchor="middle" font-size="20" font-weight="700" fill="#1f6b40">p99: 4.48 ms</text>
  <rect x="420" y="152" width="270" height="22" rx="5" fill="#eee" stroke="#ccc"/>
  <rect x="420" y="152" width="166" height="22" rx="5" fill="#2f7d4f"/>
  <text x="555" y="198" text-anchor="middle" font-size="17" fill="#444">cache 944 / 1,536 MiB</text>
  <text x="555" y="226" text-anchor="middle" font-size="16" fill="#666">15,835 pages read (+3,159)</text>
  <line x1="720" y1="128" x2="772" y2="128" stroke="#b85a2b" stroke-width="3.5" marker-end="url(#cwA)"/>
  <!-- Round 3 -->
  <rect x="780" y="12" width="322" height="232" rx="14" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="3"/>
  <rect x="800" y="28" width="282" height="34" rx="7" fill="#2f7d4f"/>
  <text x="941" y="51" text-anchor="middle" font-size="18" font-weight="800" fill="#fff">Round 3 · WARM cache</text>
  <text x="941" y="102" text-anchor="middle" font-size="30" font-weight="800" fill="#1f6b40">7,502 /s</text>
  <text x="941" y="132" text-anchor="middle" font-size="20" font-weight="700" fill="#1f6b40">p99: 4.47 ms</text>
  <rect x="806" y="152" width="270" height="22" rx="5" fill="#eee" stroke="#ccc"/>
  <rect x="806" y="152" width="167" height="22" rx="5" fill="#2f7d4f"/>
  <text x="941" y="198" text-anchor="middle" font-size="17" fill="#444">cache 947 / 1,536 MiB</text>
  <text x="941" y="226" text-anchor="middle" font-size="16" font-weight="700" fill="#1f6b40">15,913 pages read (+78 only!)</text>
</svg>`;

/* SVG 5b — Trap: 50 GB total DB vs 3 GB hot working set & hourly scan eviction */
const ramTrapSvg = () => `<svg viewBox="0 0 1110 118" width="1110" height="118" style="display:block;flex:0 0 auto" font-family="Arial">
  <defs><marker id="rtTrap" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#c0392b"/></marker></defs>
  <!-- Left: 3 GB hot inside 50 GB DB -->
  <rect x="4" y="4" width="540" height="110" rx="12" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2"/>
  <text x="274" y="30" text-anchor="middle" font-size="18" font-weight="800" fill="#1f6b40">50 GB DB, but only 3 GB is hot (95% of reads)</text>
  <rect x="24" y="44" width="500" height="34" rx="6" fill="#e6ecf2" stroke="#9fb3c8" stroke-width="1.5"/>
  <rect x="24" y="44" width="96" height="34" rx="6" fill="#2f7d4f"/>
  <text x="72" y="67" text-anchor="middle" font-size="16" font-weight="800" fill="#fff">3 GB hot</text>
  <text x="322" y="67" text-anchor="middle" font-size="16" font-weight="700" fill="#4a5d73">47 GB cold archive (rarely read)</text>
  <text x="274" y="100" text-anchor="middle" font-size="16" fill="#444">Small RAM is plenty — buying 64 GB wastes money</text>
  <!-- Right: Hourly scan evicts hot pages -->
  <rect x="566" y="4" width="540" height="110" rx="12" fill="#fdf0ee" stroke="#c0392b" stroke-width="2"/>
  <text x="836" y="30" text-anchor="middle" font-size="18" font-weight="800" fill="#a52a1d">Hourly report scans all 50 GB → evicts cache</text>
  <rect x="584" y="44" width="150" height="34" rx="6" fill="#fff" stroke="#c0392b" stroke-width="2"/>
  <text x="659" y="67" text-anchor="middle" font-size="16" font-weight="700" fill="#a52a1d">Full 50 GB scan</text>
  <line x1="737" y1="61" x2="763" y2="61" stroke="#c0392b" stroke-width="2.5" marker-end="url(#rtTrap)"/>
  <rect x="766" y="44" width="162" height="34" rx="6" fill="#fbe2df" stroke="#c0392b" stroke-width="2"/>
  <text x="847" y="67" text-anchor="middle" font-size="16" font-weight="700" fill="#a52a1d">Hot 3 GB evicted</text>
  <line x1="931" y1="61" x2="957" y2="61" stroke="#c0392b" stroke-width="2.5" marker-end="url(#rtTrap)"/>
  <rect x="960" y="44" width="128" height="34" rx="6" fill="#c0392b"/>
  <text x="1024" y="67" text-anchor="middle" font-size="16" font-weight="800" fill="#fff">Users stall</text>
  <text x="836" y="100" text-anchor="middle" font-size="16" fill="#444">Even 64 GB RAM stumbles unless scans stay off primary</text>
</svg>`;

/* SVG 6 — Sequential round trips vs Batched write */
const roundTripsSvg = () => `<svg viewBox="0 0 1110 218" width="1110" height="218" font-family="Arial">
  <defs>
    <marker id="rtR" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#c0392b"/></marker>
    <marker id="rtG" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#2f7d4f"/></marker>
  </defs>
  <!-- Sequential -->
  <rect x="6" y="6" width="1098" height="96" rx="12" fill="#fdf0ee" stroke="#c0392b" stroke-width="2.5"/>
  <rect x="22" y="22" width="186" height="64" rx="8" fill="#fff" stroke="#c0392b" stroke-width="2"/>
  <text x="115" y="50" text-anchor="middle" font-size="19" font-weight="800" fill="#a52a1d">insertOne()</text>
  <text x="115" y="74" text-anchor="middle" font-size="16" fill="#666">1 doc per call</text>
  <line x1="212" y1="54" x2="254" y2="54" stroke="#c0392b" stroke-width="2.5" marker-end="url(#rtR)"/>
  <rect x="258" y="22" width="232" height="64" rx="8" fill="#fff" stroke="#c0392b" stroke-width="2"/>
  <text x="374" y="50" text-anchor="middle" font-size="18" font-weight="700" fill="#333">Majority + Journal</text>
  <text x="374" y="74" text-anchor="middle" font-size="16" fill="#a52a1d">~6 ms wait · × 10,000</text>
  <line x1="494" y1="54" x2="536" y2="54" stroke="#c0392b" stroke-width="2.5" marker-end="url(#rtR)"/>
  <rect x="540" y="22" width="240" height="64" rx="8" fill="#fbe2df" stroke="#c0392b" stroke-width="2"/>
  <text x="660" y="50" text-anchor="middle" font-size="18" font-weight="800" fill="#a52a1d">10,000 round trips</text>
  <text x="660" y="74" text-anchor="middle" font-size="16" fill="#666">serial waits add up</text>
  <text x="945" y="50" text-anchor="middle" font-size="23" font-weight="800" fill="#a52a1d">62,743 ms</text>
  <text x="945" y="76" text-anchor="middle" font-size="17" fill="#555">159 orders/s</text>
  <!-- Batched -->
  <rect x="6" y="116" width="1098" height="96" rx="12" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <rect x="22" y="132" width="186" height="64" rx="8" fill="#fff" stroke="#2f7d4f" stroke-width="2"/>
  <text x="115" y="160" text-anchor="middle" font-size="19" font-weight="800" fill="#1f6b40">insertMany()</text>
  <text x="115" y="184" text-anchor="middle" font-size="16" fill="#666">100–10,000 docs</text>
  <line x1="212" y1="164" x2="254" y2="164" stroke="#2f7d4f" stroke-width="3" marker-end="url(#rtG)"/>
  <rect x="258" y="132" width="232" height="64" rx="8" fill="#fff" stroke="#2f7d4f" stroke-width="2"/>
  <text x="374" y="160" text-anchor="middle" font-size="18" font-weight="700" fill="#333">Majority + Journal</text>
  <text x="374" y="184" text-anchor="middle" font-size="16" fill="#1f6b40">shared across batch</text>
  <line x1="494" y1="164" x2="536" y2="164" stroke="#2f7d4f" stroke-width="3" marker-end="url(#rtG)"/>
  <rect x="540" y="132" width="240" height="64" rx="8" fill="#dff3e7" stroke="#2f7d4f" stroke-width="2"/>
  <text x="660" y="160" text-anchor="middle" font-size="18" font-weight="800" fill="#1f6b40">1 – 100 round trips</text>
  <text x="660" y="184" text-anchor="middle" font-size="16" fill="#555">exact same durability</text>
  <text x="945" y="158" text-anchor="middle" font-size="22" font-weight="800" fill="#1f6b40">743 ms (×100)</text>
  <text x="945" y="184" text-anchor="middle" font-size="17" font-weight="700" fill="#1f6b40">37 ms (1×10k)</text>
</svg>`;

/* SVG 7 — ordered: true vs ordered: false with duplicate _id 500 */
const orderedSvg = () => `<svg viewBox="0 0 1110 264" width="1110" height="264" font-family="Arial">
  <defs>
    <marker id="odA" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#555"/></marker>
    <marker id="odG" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#2f7d4f"/></marker>
  </defs>
  <!-- ordered: true -->
  <rect x="6" y="6" width="1098" height="118" rx="12" fill="#fff7ef" stroke="#e08a1e" stroke-width="2.5"/>
  <text x="26" y="36" font-size="20" font-weight="800" fill="#9a4a12">ordered: true (default) — stops at the first error</text>
  <rect x="26" y="52" width="194" height="52" rx="8" fill="#dff3e7" stroke="#2f7d4f" stroke-width="2"/>
  <text x="123" y="84" text-anchor="middle" font-size="18" font-weight="700" fill="#1f6b40">docs 0 .. 499 ✓</text>
  <line x1="224" y1="78" x2="256" y2="78" stroke="#555" stroke-width="2.5" marker-end="url(#odA)"/>
  <rect x="260" y="52" width="206" height="52" rx="8" fill="#fbe2df" stroke="#c0392b" stroke-width="2.5"/>
  <text x="363" y="75" text-anchor="middle" font-size="17" font-weight="800" fill="#a52a1d">_id 500 dup</text>
  <text x="363" y="96" text-anchor="middle" font-size="16" fill="#a52a1d">E11000 → STOP</text>
  <rect x="492" y="52" width="234" height="52" rx="8" fill="#eee" stroke="#aaa" stroke-width="2" stroke-dasharray="6 4"/>
  <text x="609" y="84" text-anchor="middle" font-size="17" fill="#777">docs 501 .. 999 skipped</text>
  <text x="920" y="74" text-anchor="middle" font-size="20" font-weight="800" fill="#a52a1d">500 written · halted</text>
  <text x="920" y="98" text-anchor="middle" font-size="16" fill="#666">error code 11000</text>
  <!-- ordered: false -->
  <rect x="6" y="138" width="1098" height="118" rx="12" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="26" y="168" font-size="20" font-weight="800" fill="#1f6b40">ordered: false — writes everything valid, reports all errors</text>
  <rect x="26" y="184" width="194" height="52" rx="8" fill="#dff3e7" stroke="#2f7d4f" stroke-width="2"/>
  <text x="123" y="216" text-anchor="middle" font-size="18" font-weight="700" fill="#1f6b40">docs 0 .. 499 ✓</text>
  <line x1="224" y1="210" x2="256" y2="210" stroke="#2f7d4f" stroke-width="2.5" marker-end="url(#odG)"/>
  <rect x="260" y="184" width="206" height="52" rx="8" fill="#fbe2df" stroke="#c0392b" stroke-width="2"/>
  <text x="363" y="207" text-anchor="middle" font-size="17" font-weight="800" fill="#a52a1d">_id 500 dup</text>
  <text x="363" y="228" text-anchor="middle" font-size="16" fill="#a52a1d">E11000 recorded</text>
  <line x1="470" y1="210" x2="504" y2="210" stroke="#2f7d4f" stroke-width="2.5" marker-end="url(#odG)"/>
  <rect x="508" y="184" width="218" height="52" rx="8" fill="#dff3e7" stroke="#2f7d4f" stroke-width="2"/>
  <text x="617" y="216" text-anchor="middle" font-size="18" font-weight="700" fill="#1f6b40">docs 501 .. 999 ✓</text>
  <text x="920" y="206" text-anchor="middle" font-size="20" font-weight="800" fill="#1f6b40">999 written · 1 error</text>
  <text x="920" y="230" text-anchor="middle" font-size="16" fill="#555">reported in writeErrors</text>
</svg>`;

/* SVG 8 — Connection pool sizing curve (with real Lesson 10.4 measurements) */
const poolCurveSvg = () => `<svg viewBox="0 0 1110 278" width="1110" height="278" font-family="Arial">
  <!-- Zones -->
  <rect x="86" y="20" width="214" height="208" fill="#eef4fa"/>
  <rect x="300" y="20" width="300" height="208" fill="#f1f9f4"/>
  <rect x="600" y="20" width="460" height="208" fill="#fdf0ee"/>
  <text x="193" y="44" text-anchor="middle" font-size="17" font-weight="800" fill="#245077">Too small</text>
  <text x="193" y="64" text-anchor="middle" font-size="16" fill="#555">requests wait for socket</text>
  <text x="450" y="44" text-anchor="middle" font-size="17" font-weight="800" fill="#1f6b40">Sweet spot</text>
  <text x="450" y="64" text-anchor="middle" font-size="16" fill="#555">CPUs &amp; tickets well fed</text>
  <text x="830" y="44" text-anchor="middle" font-size="17" font-weight="800" fill="#a52a1d">Too large</text>
  <text x="830" y="64" text-anchor="middle" font-size="16" fill="#555">queue moves inside mongod</text>
  <!-- Axes -->
  <line x1="86" y1="228" x2="1064" y2="228" stroke="#404040" stroke-width="2.5"/>
  <line x1="86" y1="228" x2="86" y2="20" stroke="#404040" stroke-width="2.5"/>
  <!-- Throughput curve (green) -->
  <path d="M100,206 C195,192 275,122 420,112 C575,102 730,142 940,158" fill="none" stroke="#2f7d4f" stroke-width="4.5"/>
  <!-- Latency curve (red) -->
  <path d="M100,214 C260,212 430,208 580,196 C720,180 830,146 940,108" fill="none" stroke="#c0392b" stroke-width="4" stroke-dasharray="9 6"/>
  <!-- Data points from Lesson 10.4 -->
  <circle cx="420" cy="112" r="8" fill="#2f7d4f" stroke="#fff" stroke-width="2.5"/>
  <line x1="420" y1="122" x2="420" y2="146" stroke="#2f7d4f" stroke-width="2" stroke-dasharray="3 3"/>
  <text x="445" y="166" text-anchor="middle" font-size="17" font-weight="800" fill="#1f6b40">4 workers: ~3,500 req/s</text>
  <circle cx="940" cy="158" r="8" fill="#2f7d4f" stroke="#fff" stroke-width="2.5"/>
  <text x="1052" y="194" text-anchor="end" font-size="17" font-weight="800" fill="#1f6b40">64 workers: 2,360 req/s</text>
  <circle cx="940" cy="108" r="8" fill="#c0392b" stroke="#fff" stroke-width="2.5"/>
  <text x="922" y="98" text-anchor="end" font-size="17" font-weight="800" fill="#a52a1d">64 workers: 10× latency</text>
  <!-- Axis & legend labels -->
  <line x1="86" y1="260" x2="120" y2="260" stroke="#2f7d4f" stroke-width="4"/>
  <text x="128" y="265" font-size="16" font-weight="700" fill="#1f6b40">Throughput</text>
  <line x1="236" y1="260" x2="270" y2="260" stroke="#c0392b" stroke-width="4" stroke-dasharray="7 4"/>
  <text x="278" y="265" font-size="16" font-weight="700" fill="#a52a1d">Latency</text>
  <text x="700" y="264" text-anchor="middle" font-size="17" font-weight="700" fill="#404040">Pool size / concurrent workers →</text>
  <text x="34" y="126" text-anchor="middle" font-size="16" font-weight="700" fill="#404040" transform="rotate(-90 34 126)">Throughput / Latency</text>
</svg>`;

export const slides = lamDeck({ chuong: 'Chapter 10 — Operations', bai: '10.3' }, [
  {
    cover: true,
    t: 'Performance: working set,<br>cache, pools &amp; batching',
    sub: 'Once indexes are right, two things decide speed:<br>what fits in memory, and how many round trips you make.',
  },

  {
    t: 'What you will get from this lesson',
    giua: true,
    body: `${icards([
      [icMem('#336791'), 'WiredTiger cache sizing', 'Default formula <code>max(50% × (RAM − 1 GB), 256 MB)</code>, container cgroup limits, and why remaining RAM matters.'],
      [icHot('#e08a1e'), 'Working set vs total data', 'Measured on MongoDB 8.0: <b>7,000 vs 1,850 reads/s</b> and <b>p99 4 ms vs 73 ms</b> on the exact same dataset.'],
      [icBatch('#2f7d4f'), 'Write batching', 'Cut round trips with <code>insertMany</code> / <code>bulkWrite</code> (<b>200×–1,000× faster</b>) without weakening write concern.'],
      [icPool('#b85a2b'), 'Pools, security &amp; OJT', 'Why oversized pools hurt latency, how large skips evict cache for everyone, and two real OJT tickets.'],
    ], 2, { fs: 19 })}
${box('Big picture', 'Chapter 4 made single queries fast with indexes. This lesson covers the two factors that produce <b>10× to 1,000×</b> differences — far more than any configuration flag.', 'lam')}`,
  },

  {
    t: 'Everyday picture first: the librarian',
    body: `${librarianSvg()}
<p style="font-size:21px;margin:0">The desk is the <b>cache</b>; the books readers actually ask for are the <b>working set</b>. Handing back ten books as a stack instead of one by one is <b>write batching</b>.</p>
${two(
  box('Memory rule', 'Even if the basement holds a <b>million books</b>, readers stay fast as long as the <b>hot working set</b> fits on the desk.', 'lam'),
  box('Round-trip rule', 'Batching gives you the <b>same receipt (durability)</b> while paying the wait once instead of ten times.', 'xanh'),
)}`,
  },

  {
    t: 'How big is the WiredTiger cache?',
    body: `${two(
      cot(
        runMongo(
          `db.serverStatus().wiredTiger\n  .cache['maximum bytes configured']`,
          `536870912`,
          { sm: true, title: 'mongosh · mgo-lab (--memory 2g)' },
        ),
      ),
      box('Default formula', `<p style="margin:0"><b>${c('max(50% × (RAM − 1 GB), 256 MB)')}</b></p><p style="margin:6px 0 0;font-size:19px">Inside Docker, ${c('mongod')} reads the <b>cgroup</b> memory limit. <b>Never give cache 90% of RAM "for speed".</b></p>`, 'lam'),
    )}
${ramBarSvg()}
${bang(
  ['Environment', 'How cache is computed', 'WiredTiger cache'],
  [
    ['31 GB host (unlimited)', '50% × (31 GB − 1 GB)', '<b>~15 GB</b>'],
    ['Container <code>--memory 2g</code>', '50% × (2 GB − 1 GB) via cgroup', '<b>512 MiB</b> (536,870,912 B)'],
    ['Manual flag', '<code>--wiredTigerCacheSizeGB 0.25</code>', '<b>256 MiB</b> (explicit)'],
  ],
  { co: 19, crit: true },
)}`,
  },

  {
    t: 'Three layers every read passes through',
    body: `${layers([
      { t: '1. WiredTiger cache', s: 'uncompressed pages · ~µs', mau: '#2f7d4f', ben: 'Hit ⇒ hot 5% case (~7,000 reads/s)' },
      { t: '2. Linux page cache', s: 'compressed files in remaining RAM', mau: '#336791', ben: 'Hides disk if compressed files fit' },
      { t: '3. Disk (SSD / NVMe)', s: '1 I/O per missing page', mau: '#c0392b', ben: 'Capped at 1,500 IOPS ⇒ spread case' },
    ], { bh: 78, gap: 32, fs: 22, mui: ['WT cache miss', 'page cache miss'] })}
${two(
  box('Why WiredTiger decompresses', 'Documents and indexes are stored compressed on disk, then <b>uncompressed in WT cache</b> so queries read fields in microseconds.', 'xanh'),
  box('Why remaining RAM is not wasted', 'Linux keeps compressed data files in its <b>page cache</b> — plus each connection (~1 MB) and in-memory sorts need RAM too.', 'lam'),
)}`,
  },

  {
    t: 'Experiment setup: data larger than memory',
    body: `${term(`$ docker run -d --memory 768m --memory-swap 768m --name mgo-ws \\
  --network none --cpus 2 --device-read-iops /dev/nvme0n1:1500 \\
  -v "$PWD":/demo:ro mongo:8.0 --wiredTigerCacheSizeGB 0.25 \\
  --wiredTigerEngineConfigString 'direct_io=[data]' | cut -c1-12
d4a70c0396ec`, { sm: true, title: 'terminal · Docker + MongoDB 8.0' })}
${icards([
  [icBox('#336791'), 'Constrained container', '<b>768 MB</b> RAM, <b>256 MiB</b> WT cache, 2 CPUs, disk capped at <b>1,500 read IOPS</b> (like a small cloud disk).'],
  [icDisk('#b85a2b'), 'Dataset: ch10.kho', '<b>600,000</b> docs (avg 1,527 B): <b>874 MiB</b> uncompressed, <b>881 MiB</b> on disk, <code>_id</code> index <b>6.8 MiB</b>.'],
  [icSnow('#336791'), 'Cold start check', 'Right after restart: cache <b>0 / 256 MiB</b>, <b>21</b> pages read from disk, <b>133</b> pages requested.'],
], 3, { fs: 18 })}
${box('Honest lab detail', 'On the host’s <b>btrfs</b> filesystem, <code>direct_io</code> still passes reads through the Linux page cache. Capping container RAM to <b>768 MB</b> is what makes the page cache too small to hide the 881 MiB files.', 'lam')}`,
  },

  {
    t: 'Measured: hot 5% vs spread 100%',
    body: `${hotVsSpreadSvg()}
${bang(
  ['Round (8 s · 8 workers)', 'Hot 5% (~44 MiB) throughput', 'Hot 5% p99', 'Spread 100% (874 MiB) throughput', 'Spread 100% p99'],
  [
    ['Round 1', '<b>6,738 /s</b>', '4.73 ms', '1,858 /s', '<span class="do">73.9 ms</span>'],
    ['Round 2', '<b>7,659 /s</b>', '4.14 ms', '1,845 /s', '<span class="do">73.7 ms</span>'],
    ['Round 3', '<b>7,328 /s</b>', '4.37 ms', '1,929 /s', '<span class="do">72.8 ms</span>'],
  ],
  { co: 18, crit: true },
)}
<p style="font-size:21px;margin:0">Same data, same machine, same ${c('_id')} query. In the spread test there is <b>nothing to warm up</b> — most reads miss cache and wait on the throttled disk.</p>`,
  },

  {
    t: 'Where the time went: app-thread disk waits',
    body: `${runMongo(
      `const c = db.serverStatus().wiredTiger.cache;
print(c["application threads page read from disk to cache count"], "pages |",
  (c["application threads page read from disk to cache time (usecs)"] / 1e6).toFixed(1), "s");`,
      `46371 pages | 162.6 s`,
      { sm: true, hlOut: [1], title: 'mongosh · mgo-ws (after 3 rounds)' },
    )}
${bang(
  ['Checkpoint', 'Cache used / 256 MiB', 'Pages read into cache (cumul.)', 'New disk reads'],
  [
    ['Round 1 · Hot 5%', '48 / 256 MiB', '1,020', '+999 (initial load)'],
    ['Round 1 · Spread 100%', '207 / 256 MiB', '15,917', '<span class="do">+14,897</span>'],
    ['Round 2 · Hot 5%', '198 / 256 MiB', '15,948', '<span class="xanh">+31 (hits!)</span>'],
    ['Round 2 · Spread 100%', '203 / 256 MiB', '30,818', '<span class="do">+14,870</span>'],
    ['Round 3 · Spread 100%', '202 / 256 MiB', '46,374', '<span class="do">+15,395</span>'],
  ],
  { co: 18, crit: true, hl: [2] },
)}
${box('Counter from Lesson 10.2', 'Application threads had to read <b>46,371 pages</b> from disk themselves — spending <b>162.6 seconds</b> waiting. That is time your users spent waiting.', 'do2')}`,
  },

  {
    t: 'Control test: cold cache vs warm cache',
    body: `${coldWarmSvg()}
<p style="font-size:21px;margin:0">Control machine (${c('mgo-ws0')}): same 874 MiB data, same 1,500 IOPS disk cap, 100% spread — only RAM raised to <b>3 GB</b> (<b>1.5 GB</b> cache) so the whole dataset fits.</p>
${two(
  box('1. Keep the working set small', 'What must fit in RAM is the <b>working set</b>, not total data. Keep recent orders hot and old data cold (<b>bucket/archive</b> Ch 3, <b>TTL</b>, <b>time series</b>).', 'xanh'),
  box('2. Plan for cold starts', 'After a <b>restart or failover</b> the cache starts empty, so the first minutes are slow (56.6 ms → 4.5 ms). <b>Never benchmark the first run.</b>', ''),
)}`,
  },

  {
    t: 'Trap: sizing RAM from total database size',
    body: `${vsd(
      `<p style="font-size:20px;margin:0"><b>"Our DB is 50 GB, so buy 64 GB RAM"</b></p>
<ul style="font-size:19px;margin-top:8px">
<li><b>Overpays</b> if 95% of reads only touch <b>3 GB</b> of last month’s records</li>
<li><b>Still fails</b> if an hourly report scans all 50 GB and <b>evicts hot pages</b> out of cache</li>
</ul>`,
      `<p style="font-size:20px;margin:0"><b>Measure the working set under real load</b></p>
<ul style="font-size:19px;margin-top:8px">
<li>Watch <b>pages read into cache</b> rate and <b>application-thread eviction</b></li>
<li>Size RAM for <b>hot data + active indexes</b> + Linux page cache + connections</li>
</ul>`,
    )}
${ramTrapSvg()}
${steps([
  'Separate hot and cold data early: archive old orders, use <b>TTL</b> or <b>bucket / time-series</b> designs.',
  'Move heavy full-collection reports off the primary to a <b>secondary</b> (or <b>pre-aggregate</b> them).',
  'Always inspect WiredTiger cache counters under <b>production-like load</b> before scaling RAM up or down.',
])}`,
  },

  {
    t: 'Write batching: count the round trips',
    body: `${runMongo(
      `db.adminCommand({ getDefaultRWConcern: 1 }).defaultWriteConcern
rs.conf().writeConcernMajorityJournalDefault`,
      `{"w":"majority","wtimeout":0} | writeConcernMajorityJournalDefault: true`,
      { sm: true, hlOut: [1], title: 'mongosh · MongoDB 8.0 replica set' },
    )}
${roundTripsSvg()}
${box('Why one insertOne takes ~6 ms', 'Since MongoDB 5.0, the default write concern is <code>{ w: "majority" }</code> with journal sync — each write waits until it is in the on-disk journal of a majority so acknowledged writes survive a crash (Lessons 6.3, 7.2).', 'lam')}`,
  },

  {
    t: 'Measured: 10,000 orders (gom-ghi.mjs)',
    body: `${bang(
      ['Method (10,000 orders over localhost)', 'Total time', 'Throughput', 'Round trips'],
      [
        ['<code>insertOne</code> sequential (default <code>w:"majority"</code>)', '62,743 ms', '159 /s', '10,000'],
        ['<code>insertOne</code> sequential (<code>w: 1</code>) ⚠️ unsafe', '2,457 ms', '4,070 /s', '10,000'],
        ['<code>insertOne</code> 50 in parallel (<code>Promise.all</code>)', '2,859 ms', '3,498 /s', '10,000'],
        ['<code>insertMany</code> batches of 100', '743 ms', '13,458 /s', '100'],
        ['<code>insertMany</code> single batch of 10,000', '<b>37 ms</b>', '<b>269,859 /s</b>', '<b>1</b>'],
        ['<code>updateOne</code> sequential (93,900 ms update part)', '93,947 ms', '106 /s', '10,000'],
        ['<code>bulkWrite</code> 10,000 updates, <code>ordered: false</code>', '<b>489 ms</b>', '<b>20,448 /s</b>', '<b>1</b>'],
      ],
      { co: 18, crit: true, hl: [4, 6] },
    )}
${two(
  box('Inserts: >1,000× faster', '62,743 ms → <b>37 ms</b> (one batch) or <b>743 ms</b> (batches of 100) — with the exact same <code>w:"majority"</code> durability.', 'xanh'),
  box('Updates: >200× faster', '93,900 ms → <b>379 ms</b> (bulkWrite alone, 10,000 modified). Only the number of disk waits changed.', 'lam'),
)}`,
  },

  {
    t: 'Trap: never "fix" slow writes with w: 1',
    giua: true,
    body: `${vsd(
      `<p style="font-size:21px;margin:0"><b>Lowering write concern to <code>w: 1</code></b></p>
<ul style="font-size:20px;margin-top:8px">
<li>25× faster (62.7 s → 2.46 s), but still pays <b>10,000 round trips</b></li>
<li>A write acknowledged with <code>w: 1</code> can be <b>rolled back after a failover</b></li>
<li>Trades away crash &amp; failover safety you did not need to lose</li>
</ul>`,
      `<p style="font-size:21px;margin:0"><b>Keep <code>w: "majority"</code> and batch writes</b></p>
<ul style="font-size:20px;margin-top:8px">
<li><code>insertMany</code> (batch 100) hits <b>743 ms</b> — 3× faster than <code>w: 1</code> and still durable</li>
<li>50 parallel writes share journal flushes (3,498/s); batching is even cheaper</li>
<li>Full durability preserved across crash and failover</li>
</ul>`,
    )}
${box('Batch size rule', 'Keep batches moderate — <b>hundreds to a few thousand</b> documents. That stays well below MongoDB’s <b>48 MB</b> max message limit and avoids holding server resources for too long.', 'lam')}`,
  },

  {
    t: 'Bulk writes: ordered: true vs ordered: false',
    body: `${orderedSvg()}
<p style="font-size:21px;margin:0">Real run with duplicate ${c('_id: 500')} in 1,000 documents: default ${c('ordered: true')} stopped at <b>500</b>; ${c('ordered: false')} wrote <b>999</b> and reported <b>1 error</b> (${c('11000')}).</p>
${two(
  box('Use ordered: true (default) when…', 'Operations <b>depend on each other’s order</b> — later steps must not run if an earlier write fails.', ''),
  box('Use ordered: false when…', 'Bulk imports &amp; independent upserts: write all valid rows, log <code>writeErrors</code>, and allow faster server execution.', 'xanh'),
)}`,
  },

  {
    t: 'Connection pools: neither too small nor too large',
    body: `${poolCurveSvg()}
${two(
  box('Hidden memory multiplier', 'Each connection costs <b>~1 MB</b> on <code>mongod</code>. <b>10 app instances × 100 pool = 1,000 connections</b> (~1 GB RAM!) hitting the same primary.', 'do2'),
  box('Practical rule (Lessons 8.1 &amp; 10.4)', 'Keep <b>one <code>MongoClient</code> per process</b>. Start from the driver default (<b>100</b> in Node.js) and <b>measure under load</b>.', 'xanh'),
)}`,
  },

  {
    t: 'Attacker’s view: cache-eviction DoS',
    giua: true,
    body: `${flow([
      { t: 'Attacker / API call', s: 'large skip or export all', mau: '#c0392b' },
      { t: 'Full collection scan', s: 'reads cold data from disk', mau: '#e08a1e' },
      { t: 'Cache evicted', s: 'hot working set pushed out', mau: '#b85a2b' },
      { t: 'All users slow', s: 'p99 jumps 4 → 73 ms', mau: '#c0392b' },
    ], { h: 132, fs: 21 })}
<p style="font-size:22px;margin:0">A working set that barely fits is fragile on purpose-built inputs: one endpoint that pages through "all orders" with a huge ${c('skip')} or exports everything evicts the hot cache for <b>every other user</b>.</p>
${icards([
  [icShield('#2f7d4f'), 'Limit page sizes', 'Enforce strict maximum <code>limit</code> values and reject deep <code>skip</code> offsets on public endpoints.'],
  [icPage('#2f7d4f'), 'Range pagination', 'Page by indexed range (<code>_id &gt; lastId</code>, Lesson 2.6) instead of skipping thousands of documents.'],
  [icClock('#2f7d4f'), 'Guard heavy exports', 'Put full exports behind authentication, rate limits, and asynchronous off-peak background jobs.'],
], 3, { fs: 18 })}`,
  },

  {
    t: 'On the job: two classic OJT tickets',
    body: `${two(
      cot(
        box('Ticket #1 · "Nightly import takes 40 minutes"', 'Importing <b>200,000 products</b> runs far too slow every night.', 'do2'),
        box('Root cause &amp; fix', '<ul style="font-size:19px;margin:4px 0 0"><li>Look for a loop calling <code>save()</code> or <code>insertOne()</code></li><li>Switch to <code>bulkWrite</code> in batches of <b>1,000</b> with <code>ordered: false</code></li><li>Typical win: <b>50–200× faster</b> with the same durability</li></ul>', 'xanh'),
      ),
      cot(
        box('Ticket #2 · "App is slow every Monday morning"', 'Indexes are fine, yet latency spikes every Monday at 9 AM.', 'do2'),
        box('Root cause &amp; fix', '<ul style="font-size:19px;margin:4px 0 0"><li>Look for a weekly report scanning a huge collection</li><li>The scan <b>evicts the hot working set</b> from WiredTiger cache</li><li>Route the report to a <b>secondary</b> or <b>pre-aggregate</b> it</li></ul>', 'xanh'),
      ),
    )}
${box('Notice the pattern', 'Both incidents happen even when <b>every index is in place</b> — they are classic memory-working-set and round-trip bottlenecks.', 'lam')}`,
  },

  {
    t: 'Practice: calculate, explain & rewrite',
    body: `<ol style="font-size:21px;gap:5px">
<li>Compute the default WiredTiger cache for a <b>16 GB VM</b> and for a container with ${c('--memory 4g')}.</li>
<li>Why was 50-parallel ${c('insertOne')} <b>~20× faster</b> than sequential, even though every write still waits for the journal?</li>
<li>Rewrite this importer: ${c('for (const p of products) await col.updateOne({ sku: p.sku }, { $set: p }, { upsert: true })')}</li>
</ol>
${js(`for (let i = 0; i < products.length; i += 1000) {
  const ops = products.slice(i, i + 1000).map((p) => ({
    updateOne: { filter: { sku: p.sku }, update: { $set: p }, upsert: true },
  }));
  await col.bulkWrite(ops, { ordered: false });
} // + unique index on sku (prevent concurrent dupes) & log writeErrors`, { sm: true, hl: [1, 5] })}
${box('Answers 1 &amp; 2', '<b>1)</b> 16 GB VM: 50% × 15 GB = <b>7.5 GB</b> · 4 GB container: 50% × 3 GB = <b>1.5 GB</b>. &nbsp;<b>2)</b> The journal flushes in <b>groups</b>: concurrent writes arriving during one flush are made durable together by the next flush — batching does the same even more cheaply in 1 request.', 'xanh')}`,
  },

  {
    t: 'Check yourself',
    giua: true,
    body: `<ol style="font-size:23px;gap:10px">
<li>What is the <b>working set</b>, and what is the default <b>WiredTiger cache</b> formula (including inside a container)?</li>
<li>Why is inserting 10,000 docs one by one slow, why not lower ${c('w: "majority"')} to ${c('w: 1')}, and what should you do instead?</li>
<li>How do ${c('ordered: true')} and ${c('ordered: false')} bulk writes differ — and why can an oversized <b>connection pool</b> hurt latency?</li>
</ol>
${box('Answers', '<p style="margin:0;font-size:20px;line-height:1.42"><b>1)</b> Active data and index pages your workload touches (measured: 7,000 vs 1,850 reads/s, p99 4 vs 73 ms). Default cache = <code>max(50% × (RAM − 1 GB), 256 MB)</code>, using the cgroup limit inside a container.<br><b>2)</b> Each write waits for a round trip + majority journal flush. Lowering to <code>w: 1</code> risks rollback on failover — batch with <code>insertMany</code> / <code>bulkWrite</code> instead.<br><b>3)</b> Ordered stops at the first error; unordered continues and reports all errors. Huge pools move queueing inside <code>mongod</code> (saturating CPUs/tickets) and consume ~1 MB per connection.</p>', 'xanh')}`,
  },

  {
    t: 'Summary & key terms',
    body: `${bang(
      ['Term / Principle', 'What to remember'],
      [
        ['Working set', 'Data &amp; index pages actually touched — hot vs spread differed <b>~4×</b> in throughput and <b>~18×</b> in p99.'],
        ['WiredTiger cache', 'Uncompressed pages in RAM: <code>max(50% × (RAM − 1 GB), 256 MB)</code> (cgroup-aware); rest of RAM feeds page cache &amp; connections.'],
        ['Cold / warm cache', 'Empty after restart/failover (first reads hit disk) vs warm — plan for warmup and never benchmark the first run.'],
        ['Write batching', 'Use <code>insertMany</code> / <code>bulkWrite</code> (>200×–1,000× faster) instead of lowering <code>w: "majority"</code>; pick <code>ordered</code> deliberately.'],
        ['Connection pool', 'Start from driver default (100), measure under load; too many connections add server queueing (~1 MB each).'],
      ],
      { co: 19, crit: true },
    )}
${box('Next — Lesson 10.4', '<b>Load testing &amp; benchmarking</b>: measuring throughput, latency percentiles (p50/p95/p99), and seeing where concurrency saturates your server.', 'lam')}`,
  },
]);
