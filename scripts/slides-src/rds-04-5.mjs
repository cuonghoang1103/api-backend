/**
 * rds-04-5 — Redis · Chapter 4 · Lesson 4.5 "Choosing between them (and the geo bonus)" (slide EN).
 * Nguồn: ngu-canh/bai-web.html (Redis 8 · Chapter 4 · Lesson 4.5).
 * Mọi lệnh và output đều lấy nguyên từ bài web nguồn (đã chạy thật trên Redis 8).
 */
import { lamDeck, redisCli, runRedis, bang, two, box, steps, cards, icards, iconSvg, vsd, c } from './_rds-chung.mjs';

export const deck = {
  key: 'rds-04-5',
  code: 'RDS 4.5',
  title: 'Choosing between them (and the geo bonus)',
  sub: 'List · Set · Sorted set · 1 : 5 : 9 memory · O(N) trap · Geo',
};

/* SVG 1 — Everyday analogy: three ways to store 50,000 paper receipts. */
const receiptsSvg = () => `<svg viewBox="0 0 1110 272" width="1110" height="272" font-family="Arial">
  <!-- Box 1: Stack of slips (List) -->
  <rect x="10" y="10" width="335" height="252" rx="14" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="3"/>
  <text x="177" y="42" text-anchor="middle" font-size="22" font-weight="800" fill="#1f6b40">1. Stack of slips (List)</text>
  <rect x="82" y="64" width="190" height="86" rx="8" fill="#fff" stroke="#2f7d4f" stroke-width="2.5"/>
  <line x1="98" y1="86" x2="256" y2="86" stroke="#2f7d4f" stroke-width="3" opacity=".55"/>
  <line x1="98" y1="106" x2="256" y2="106" stroke="#2f7d4f" stroke-width="3" opacity=".55"/>
  <line x1="98" y1="126" x2="256" y2="126" stroke="#2f7d4f" stroke-width="3" opacity=".55"/>
  <text x="177" y="182" text-anchor="middle" font-size="20" font-weight="800" fill="#1f6b40">~11 bytes / item (1×)</text>
  <text x="177" y="210" text-anchor="middle" font-size="16" fill="#555">Drop at tail, grab at head.</text>
  <text x="177" y="234" text-anchor="middle" font-size="16" fill="#555">Finding one slip = flip all.</text>

  <!-- Box 2: Indexed cabinet (Set) -->
  <rect x="387" y="10" width="336" height="252" rx="14" fill="#eef4fa" stroke="#336791" stroke-width="3"/>
  <text x="555" y="42" text-anchor="middle" font-size="22" font-weight="800" fill="#245077">2. Index cabinet (Set)</text>
  <rect x="418" y="64" width="274" height="86" rx="8" fill="#fff" stroke="#336791" stroke-width="2.5"/>
  <rect x="432" y="76" width="74" height="24" rx="4" fill="#336791" opacity=".2"/>
  <rect x="518" y="76" width="74" height="24" rx="4" fill="#336791" opacity=".2"/>
  <rect x="604" y="76" width="74" height="24" rx="4" fill="#336791" opacity=".2"/>
  <rect x="432" y="112" width="246" height="26" rx="4" fill="#336791" opacity=".12"/>
  <text x="555" y="131" text-anchor="middle" font-size="16" font-weight="700" fill="#245077">hash table → O(1) lookup</text>
  <text x="555" y="182" text-anchor="middle" font-size="20" font-weight="800" fill="#245077">~58 bytes / item (5×)</text>
  <text x="555" y="210" text-anchor="middle" font-size="16" fill="#555">Unique entries, instant check.</text>
  <text x="555" y="234" text-anchor="middle" font-size="16" fill="#555">No ranking or score order.</text>

  <!-- Box 3: Cabinet + Ranked Wall Board (Sorted Set) -->
  <rect x="765" y="10" width="335" height="252" rx="14" fill="#fff7ef" stroke="#e08a1e" stroke-width="3"/>
  <text x="932" y="42" text-anchor="middle" font-size="22" font-weight="800" fill="#b85a2b">3. Index + Board (ZSet)</text>
  <rect x="802" y="64" width="118" height="86" rx="8" fill="#fff" stroke="#336791" stroke-width="2.5"/>
  <text x="861" y="102" text-anchor="middle" font-size="16" font-weight="700" fill="#245077">Hash</text>
  <text x="861" y="126" text-anchor="middle" font-size="16" fill="#555">ZSCORE</text>
  <text x="932" y="114" text-anchor="middle" font-size="22" font-weight="800" fill="#b85a2b">+</text>
  <rect x="945" y="64" width="118" height="86" rx="8" fill="#fff" stroke="#e08a1e" stroke-width="2.5"/>
  <text x="1004" y="102" text-anchor="middle" font-size="16" font-weight="700" fill="#b85a2b">Skip list</text>
  <text x="1004" y="126" text-anchor="middle" font-size="16" fill="#555">ZRANK</text>
  <text x="932" y="182" text-anchor="middle" font-size="20" font-weight="800" fill="#b85a2b">~106 bytes / item (9×)</text>
  <text x="932" y="210" text-anchor="middle" font-size="16" fill="#555">Pays for BOTH structures.</text>
  <text x="932" y="234" text-anchor="middle" font-size="16" fill="#555">Lookup + rank + time window.</text>
</svg>`;

/* SVG 2 — Proportional memory bars + internal cost breakdown (50,000 events). */
const ratioSvg = () => `<svg viewBox="0 0 1110 278" width="1110" height="278" font-family="Arial">
  <text x="175" y="24" font-size="17" font-weight="700" fill="#666">Measured MEMORY USAGE for 50,000 identical events (evt:0 … evt:49999)</text>

  <!-- Row 1: List -->
  <text x="8" y="72" font-size="22" font-weight="800" fill="#1f6b40" font-family="Menlo,monospace">ev:list</text>
  <text x="8" y="96" font-size="16" fill="#666">quicklist</text>
  <rect x="175" y="48" width="71" height="54" rx="7" fill="#2f7d4f"/>
  <text x="210" y="81" text-anchor="middle" font-size="17" font-weight="800" fill="#fff">1×</text>
  <text x="262" y="72" font-size="20" font-weight="800" fill="#1f6b40">568,424 bytes · ~11 B / element</text>
  <text x="262" y="96" font-size="16" fill="#555">Many strings packed into each listpack node — tiny overhead</text>

  <!-- Row 2: Set -->
  <text x="8" y="156" font-size="22" font-weight="800" fill="#245077" font-family="Menlo,monospace">ev:set</text>
  <text x="8" y="180" font-size="16" fill="#666">hashtable</text>
  <rect x="175" y="132" width="71" height="54" rx="7" fill="#2f7d4f" opacity=".85"/>
  <text x="210" y="165" text-anchor="middle" font-size="17" font-weight="800" fill="#fff">1×</text>
  <rect x="248" y="132" width="285" height="54" rx="7" fill="#336791"/>
  <text x="390" y="165" text-anchor="middle" font-size="16" font-weight="700" fill="#fff">dictEntry + ptr + header</text>
  <text x="548" y="156" font-size="20" font-weight="800" fill="#245077">2,884,152 bytes · ~58 B / elem (5×)</text>
  <text x="548" y="180" font-size="16" fill="#555">You pay for the hash table that makes SISMEMBER O(1)</text>

  <!-- Row 3: Sorted set -->
  <text x="8" y="240" font-size="22" font-weight="800" fill="#b85a2b" font-family="Menlo,monospace">ev:zset</text>
  <text x="8" y="264" font-size="16" fill="#666">skiplist</text>
  <rect x="175" y="216" width="71" height="54" rx="7" fill="#2f7d4f" opacity=".85"/>
  <text x="210" y="249" text-anchor="middle" font-size="17" font-weight="800" fill="#fff">1×</text>
  <rect x="248" y="216" width="285" height="54" rx="7" fill="#336791"/>
  <text x="390" y="249" text-anchor="middle" font-size="16" font-weight="700" fill="#fff">hash table (ZSCORE)</text>
  <rect x="535" y="216" width="300" height="54" rx="7" fill="#e08a1e"/>
  <text x="685" y="249" text-anchor="middle" font-size="16" font-weight="700" fill="#fff">skip list nodes + spans</text>
  <text x="850" y="240" font-size="20" font-weight="800" fill="#b85a2b">5,320,248 B (9×)</text>
  <text x="850" y="264" font-size="16" fill="#555">~106 B/elem · 2× Set</text>
</svg>`;

/* SVG 3 — Scaling trap: 50,000 events vs 50,000,000 events. */
const scaleCostSvg = () => `<svg viewBox="0 0 1110 176" width="1110" height="176" font-family="Arial">
  <defs><marker id="arrSc" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="8" markerHeight="8" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#b85a2b"/></marker></defs>
  <rect x="10" y="12" width="445" height="152" rx="12" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <text x="232" y="44" text-anchor="middle" font-size="21" font-weight="800" fill="#245077">At 50,000 events</text>
  <text x="232" y="82" text-anchor="middle" font-size="20" fill="#333">List: <tspan font-weight="800" fill="#1f6b40">0.57 MB</tspan>   vs   ZSet: <tspan font-weight="800" fill="#b85a2b">5.32 MB</tspan></text>
  <text x="232" y="116" text-anchor="middle" font-size="17" fill="#555">Only ~4.7 MB difference — feels free.</text>
  <text x="232" y="144" text-anchor="middle" font-size="16" fill="#777">Easy to miss during code review</text>

  <line x1="472" y1="88" x2="626" y2="88" stroke="#b85a2b" stroke-width="4" marker-end="url(#arrSc)"/>
  <text x="549" y="72" text-anchor="middle" font-size="22" font-weight="800" fill="#b85a2b">× 1,000</text>
  <text x="549" y="116" text-anchor="middle" font-size="16" fill="#666">growth in prod</text>

  <rect x="642" y="12" width="458" height="152" rx="12" fill="#fdf0ee" stroke="#c0392b" stroke-width="3"/>
  <text x="871" y="44" text-anchor="middle" font-size="21" font-weight="800" fill="#a52a1d">At 50,000,000 events</text>
  <text x="871" y="82" text-anchor="middle" font-size="20" fill="#333">List: <tspan font-weight="800" fill="#1f6b40">~550 MB</tspan>   vs   ZSet: <tspan font-weight="800" fill="#c0392b">~5 GB</tspan></text>
  <text x="871" y="116" text-anchor="middle" font-size="17" font-weight="700" fill="#a52a1d">A queue using only ZPOPMIN pays 5 GB</text>
  <text x="871" y="144" text-anchor="middle" font-size="16" fill="#666">for a sorted-set costume it never queries</text>
</svg>`;

/* SVG 4 — 5-question decision chart ("Choose by the question"). */
const decisionSvg = () => {
  const rows = [
    ['Do you need duplicates?', 'List (or Stream)', 'Sets & zsets drop duplicates silently (data loss for a log)', '#2f7d4f'],
    ['Do you ask "is X in here?"', 'Set or Sorted Set', 'List has no membership test faster than O(N)', '#336791'],
    ['Need order other than arrival?', 'Sorted Set', 'Score, rank, range, top N, or time window queries', '#e08a1e'],
    ['Only push one end, pop other?', 'List', 'Cheapest RAM, O(1) ends, BLPOP / BLMOVE for free', '#2f7d4f'],
    ['Compare two groups?', 'Set', 'SINTER / SDIFF / SUNION / SINTERCARD (no 2× score cost)', '#336791'],
  ];
  let s = `<svg viewBox="0 0 1110 384" width="1110" height="384" font-family="Arial">` +
    `<defs><marker id="arrD" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#b85a2b"/></marker></defs>`;
  rows.forEach(([q, ans, sub, col], i) => {
    const y = 8 + i * 75;
    s += `<rect x="8" y="${y}" width="405" height="62" rx="10" fill="#fffaf5" stroke="#d9b99b" stroke-width="2.5"/>`;
    s += `<text x="26" y="${y + 38}" font-size="19" font-weight="700" fill="#262626">${q}</text>`;
    s += `<line x1="418" y1="${y + 31}" x2="498" y2="${y + 31}" stroke="#b85a2b" stroke-width="3" marker-end="url(#arrD)"/>`;
    s += `<text x="456" y="${y + 22}" text-anchor="middle" font-size="16" font-weight="800" fill="#b85a2b">YES</text>`;
    s += `<rect x="506" y="${y}" width="596" height="62" rx="10" fill="${col}14" stroke="${col}" stroke-width="2.5"/>`;
    s += `<text x="524" y="${y + 27}" font-size="20" font-weight="800" fill="${col}">${ans}</text>`;
    s += `<text x="524" y="${y + 51}" font-size="16" fill="#444">${sub}</text>`;
  });
  return s + '</svg>';
};

/* SVG 5 — Latency comparison bars from real run (3ms / 3ms / 4ms / 19ms). */
const latencySvg = () => `<svg viewBox="0 0 1110 154" width="1110" height="154" font-family="Arial">
  <text x="10" y="30" font-size="18" font-weight="700" fill="#1f6b40" font-family="Menlo,monospace">SISMEMBER ev:set</text>
  <rect x="235" y="10" width="108" height="26" rx="5" fill="#2f7d4f"/>
  <text x="355" y="29" font-size="17" font-weight="700" fill="#1f6b40">0.003s · O(1)</text>

  <text x="10" y="66" font-size="18" font-weight="700" fill="#1f6b40" font-family="Menlo,monospace">ZSCORE ev:zset</text>
  <rect x="235" y="46" width="108" height="26" rx="5" fill="#2f7d4f"/>
  <text x="355" y="65" font-size="17" font-weight="700" fill="#1f6b40">0.003s · O(1)</text>

  <text x="10" y="102" font-size="18" font-weight="700" fill="#245077" font-family="Menlo,monospace">ZRANK ev:zset</text>
  <rect x="235" y="82" width="144" height="26" rx="5" fill="#336791"/>
  <text x="391" y="101" font-size="17" font-weight="700" fill="#245077">0.004s · O(log N)</text>

  <text x="10" y="138" font-size="18" font-weight="800" fill="#c0392b" font-family="Menlo,monospace">LPOS ev:list</text>
  <rect x="235" y="118" width="684" height="26" rx="5" fill="#c0392b"/>
  <text x="931" y="137" font-size="18" font-weight="800" fill="#c0392b">0.019s · O(N)!</text>
</svg>`;

/* SVG 6 — Single-threaded Redis blocked by one 19 ms LPOS call. */
const singleThreadSvg = () => `<svg viewBox="0 0 1110 274" width="1110" height="274" font-family="Arial">
  <!-- Track 1: Healthy -->
  <text x="10" y="30" font-size="19" font-weight="800" fill="#1f6b40">Normal single-threaded event loop (O(1) &amp; O(log N) commands)</text>
  <rect x="10" y="42" width="1090" height="58" rx="10" fill="#f1f9f4" stroke="#9fd0b2" stroke-width="2"/>
  <rect x="24" y="54" width="120" height="34" rx="6" fill="#2f7d4f"/><text x="84" y="77" text-anchor="middle" font-size="16" font-weight="700" fill="#fff">SISMEMBER</text>
  <rect x="156" y="54" width="96" height="34" rx="6" fill="#336791"/><text x="204" y="77" text-anchor="middle" font-size="16" font-weight="700" fill="#fff">ZSCORE</text>
  <rect x="264" y="54" width="108" height="34" rx="6" fill="#336791"/><text x="318" y="77" text-anchor="middle" font-size="16" font-weight="700" fill="#fff">ZRANK</text>
  <rect x="384" y="54" width="84" height="34" rx="6" fill="#2f7d4f"/><text x="426" y="77" text-anchor="middle" font-size="16" font-weight="700" fill="#fff">GET</text>
  <rect x="480" y="54" width="84" height="34" rx="6" fill="#2f7d4f"/><text x="522" y="77" text-anchor="middle" font-size="16" font-weight="700" fill="#fff">SET</text>
  <rect x="576" y="54" width="120" height="34" rx="6" fill="#2f7d4f"/><text x="636" y="77" text-anchor="middle" font-size="16" font-weight="700" fill="#fff">SISMEMBER</text>
  <text x="720" y="77" font-size="17" font-weight="700" fill="#1f6b40">→ every client served immediately</text>

  <!-- Track 2: Blocked by LPOS -->
  <text x="10" y="132" font-size="19" font-weight="800" fill="#c0392b">One O(N) command on a 50,000-item list stalls the whole server</text>
  <rect x="10" y="144" width="1090" height="72" rx="10" fill="#fdf0ee" stroke="#e3a59c" stroke-width="2"/>
  <rect x="24" y="156" width="84" height="48" rx="6" fill="#2f7d4f"/><text x="66" y="186" text-anchor="middle" font-size="16" font-weight="700" fill="#fff">GET</text>
  <rect x="120" y="156" width="600" height="48" rx="6" fill="#c0392b"/>
  <text x="420" y="175" text-anchor="middle" font-size="18" font-weight="800" fill="#fff" font-family="Menlo,monospace">LPOS ev:list evt:49999</text>
  <text x="420" y="196" text-anchor="middle" font-size="16" fill="#ffd9d6">19 ms — scans every node while ALL other clients freeze</text>
  <rect x="734" y="156" width="350" height="48" rx="6" fill="#fff" stroke="#c0392b" stroke-width="2" stroke-dasharray="6 4"/>
  <text x="909" y="186" text-anchor="middle" font-size="17" font-weight="700" fill="#a52a1d">Clients B, C, D, E queued behind!</text>

  <!-- Bottom math banner -->
  <rect x="10" y="230" width="1090" height="38" rx="8" fill="#fff3c4" stroke="#e08a1e" stroke-width="2"/>
  <text x="555" y="255" text-anchor="middle" font-size="18" font-weight="800" fill="#9a4a12">At 1,000 LPOS/sec → 19,000 ms of work per second: Redis does NOTHING else</text>
</svg>`;

/* SVG 7 — 2-D lon/lat -> 52-bit bit-interleaved geohash -> 1-D sorted set. */
const geohashSvg = () => `<svg viewBox="0 0 1110 250" width="1110" height="250" font-family="Arial">
  <defs><marker id="arrG" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#b85a2b"/></marker></defs>
  <!-- Stage 1: 2D coords -->
  <rect x="10" y="14" width="275" height="222" rx="12" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <text x="147" y="48" text-anchor="middle" font-size="21" font-weight="800" fill="#245077">1. 2-D Location</text>
  <rect x="34" y="68" width="227" height="40" rx="7" fill="#fff" stroke="#336791" stroke-width="2"/>
  <text x="147" y="94" text-anchor="middle" font-size="18" font-weight="700" fill="#245077" font-family="Menlo,monospace">lon: 105.8542</text>
  <rect x="34" y="118" width="227" height="40" rx="7" fill="#fff" stroke="#e08a1e" stroke-width="2"/>
  <text x="147" y="144" text-anchor="middle" font-size="18" font-weight="700" fill="#b85a2b" font-family="Menlo,monospace">lat:  21.0285</text>
  <text x="147" y="196" text-anchor="middle" font-size="20" font-weight="800" fill="#333">"hanoi"</text>
  <text x="147" y="220" text-anchor="middle" font-size="16" fill="#666">GEOADD vn lon lat member</text>

  <line x1="292" y1="125" x2="342" y2="125" stroke="#b85a2b" stroke-width="3.5" marker-end="url(#arrG)"/>

  <!-- Stage 2: 52-bit geohash -->
  <rect x="350" y="14" width="365" height="222" rx="12" fill="#fff7ef" stroke="#e08a1e" stroke-width="2.5"/>
  <text x="532" y="48" text-anchor="middle" font-size="21" font-weight="800" fill="#b85a2b">2. 52-bit Geohash Score</text>
  <!-- Alternating lon/lat bits -->
  <rect x="376" y="70" width="34" height="36" rx="5" fill="#336791"/><text x="393" y="94" text-anchor="middle" font-size="16" font-weight="800" fill="#fff">L</text>
  <rect x="415" y="70" width="34" height="36" rx="5" fill="#e08a1e"/><text x="432" y="94" text-anchor="middle" font-size="16" font-weight="800" fill="#fff">A</text>
  <rect x="454" y="70" width="34" height="36" rx="5" fill="#336791"/><text x="471" y="94" text-anchor="middle" font-size="16" font-weight="800" fill="#fff">L</text>
  <rect x="493" y="70" width="34" height="36" rx="5" fill="#e08a1e"/><text x="510" y="94" text-anchor="middle" font-size="16" font-weight="800" fill="#fff">A</text>
  <rect x="532" y="70" width="34" height="36" rx="5" fill="#336791"/><text x="549" y="94" text-anchor="middle" font-size="16" font-weight="800" fill="#fff">L</text>
  <rect x="571" y="70" width="34" height="36" rx="5" fill="#e08a1e"/><text x="588" y="94" text-anchor="middle" font-size="16" font-weight="800" fill="#fff">A</text>
  <text x="658" y="94" text-anchor="middle" font-size="18" font-weight="800" fill="#555">… 52 bits</text>
  <text x="532" y="136" text-anchor="middle" font-size="16" fill="#555">lon &amp; lat interleaved bit-by-bit</text>
  <rect x="392" y="150" width="280" height="38" rx="7" fill="#fff" stroke="#b85a2b" stroke-width="2"/>
  <text x="532" y="176" text-anchor="middle" font-size="19" font-weight="800" fill="#262626" font-family="Menlo,monospace">3973593206939046</text>
  <text x="532" y="218" text-anchor="middle" font-size="16" font-weight="700" fill="#1f6b40">Fits inside IEEE 754 double (2^53)</text>

  <line x1="722" y1="125" x2="772" y2="125" stroke="#b85a2b" stroke-width="3.5" marker-end="url(#arrG)"/>

  <!-- Stage 3: Sorted set -->
  <rect x="780" y="14" width="320" height="222" rx="12" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="940" y="48" text-anchor="middle" font-size="21" font-weight="800" fill="#1f6b40">3. Sorted Set (zset)</text>
  <rect x="804" y="68" width="272" height="32" rx="5" fill="#fff" stroke="#9fd0b2" stroke-width="1.5"/>
  <text x="818" y="90" font-size="16" font-weight="700" fill="#333" font-family="Menlo,monospace">hcmc   → 52-bit hash</text>
  <rect x="804" y="106" width="272" height="32" rx="5" fill="#fff" stroke="#9fd0b2" stroke-width="1.5"/>
  <text x="818" y="128" font-size="16" font-weight="700" fill="#333" font-family="Menlo,monospace">danang → 52-bit hash</text>
  <rect x="804" y="144" width="272" height="32" rx="5" fill="#fff3c4" stroke="#e08a1e" stroke-width="2"/>
  <text x="818" y="166" font-size="16" font-weight="800" fill="#262626" font-family="Menlo,monospace">hanoi  → 397359…</text>
  <text x="940" y="202" text-anchor="middle" font-size="16" font-weight="700" fill="#1f6b40">listpack → skiplist</text>
  <text x="940" y="224" text-anchor="middle" font-size="16" fill="#555">2-D search = 1-D range scans</text>
</svg>`;

/* SVG 8 — BYBOX 900x900 (450 km half-height) vs BYRADIUS 400 km real run geometry. */
const geoBoxVsRadiusSvg = () => `<svg viewBox="0 0 1110 336" width="1110" height="336" font-family="Arial">
  <!-- Left panel: BYBOX 900 x 900 km around Hanoi -->
  <rect x="10" y="8" width="535" height="320" rx="12" fill="#fffaf5" stroke="#e08a1e" stroke-width="2.5"/>
  <text x="277" y="38" text-anchor="middle" font-size="20" font-weight="800" fill="#b85a2b">BYBOX 900 900 km from "hanoi"</text>
  <!-- 900x900 box centered at (225, 134), half-side = 68px (= 450 km) -->
  <rect x="157" y="66" width="136" height="136" fill="#fff3c4" fill-opacity=".65" stroke="#e08a1e" stroke-width="3"/>
  <!-- Vertical half-height lines -->
  <line x1="225" y1="66" x2="225" y2="202" stroke="#b85a2b" stroke-width="2" stroke-dasharray="5 4"/>
  <text x="308" y="106" font-size="16" font-weight="700" fill="#b85a2b">450 km north</text>
  <text x="308" y="172" font-size="16" font-weight="700" fill="#b85a2b">450 km south</text>
  <text x="95" y="138" text-anchor="middle" font-size="16" font-weight="700" fill="#666">900 km</text>
  <text x="95" y="158" text-anchor="middle" font-size="16" fill="#666">total</text>
  <!-- Hanoi center dot -->
  <circle cx="225" cy="134" r="8" fill="#1f6b40"/>
  <text x="242" y="140" font-size="17" font-weight="800" fill="#1f6b40">hanoi</text>
  <!-- Da Nang outside box (~550 km south = ~83 px below 134 -> y=224) -->
  <circle cx="248" cy="232" r="8" fill="#c0392b"/>
  <text x="264" y="237" font-size="17" font-weight="800" fill="#c0392b">danang (~550 km south)</text>
  <text x="264" y="259" font-size="16" font-weight="700" fill="#a52a1d">550 &gt; 450 → OUTSIDE box!</text>
  <!-- Result pill -->
  <rect x="34" y="278" width="486" height="36" rx="8" fill="#fdf0ee" stroke="#e3a59c" stroke-width="2"/>
  <text x="277" y="302" text-anchor="middle" font-size="17" font-weight="800" fill="#a52a1d">Output: 1) "hanoi"  (Da Nang NOT returned)</text>

  <!-- Right panel: BYRADIUS 400 km from (106.0, 16.0) -->
  <rect x="565" y="8" width="535" height="320" rx="12" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="832" y="38" text-anchor="middle" font-size="20" font-weight="800" fill="#1f6b40">BYRADIUS 400 km from (106.0, 16.0)</text>
  <!-- Circle centered at (795, 164), radius = 78px (= 400 km) -->
  <circle cx="795" cy="164" r="78" fill="#2f7d4f" fill-opacity=".14" stroke="#2f7d4f" stroke-width="3"/>
  <!-- Radius line -->
  <line x1="795" y1="164" x2="717" y2="164" stroke="#1f6b40" stroke-width="2.5" stroke-dasharray="5 4"/>
  <text x="590" y="170" font-size="16" font-weight="700" fill="#1f6b40">r = 400 km</text>
  <!-- Center cross -->
  <circle cx="795" cy="164" r="6" fill="#336791"/>
  <text x="795" y="144" text-anchor="middle" font-size="16" font-weight="700" fill="#245077">(106.0, 16.0)</text>
  <!-- Da Nang inside (237.5 km east) -->
  <circle cx="842" cy="168" r="8" fill="#1f6b40"/>
  <line x1="852" y1="168" x2="882" y2="168" stroke="#1f6b40" stroke-width="2"/>
  <text x="888" y="164" font-size="17" font-weight="800" fill="#1f6b40">danang</text>
  <text x="888" y="186" font-size="16" fill="#1f6b40">237.5 km ✓</text>
  <!-- Hanoi & HCMC outside -->
  <circle cx="790" cy="68" r="6" fill="#888"/><text x="804" y="74" font-size="16" fill="#666">hanoi (outside)</text>
  <circle cx="812" cy="258" r="6" fill="#888"/><text x="826" y="264" font-size="16" fill="#666">hcmc (outside)</text>
  <!-- Result pill -->
  <rect x="590" y="278" width="486" height="36" rx="8" fill="#fff" stroke="#9fd0b2" stroke-width="2"/>
  <text x="833" y="302" text-anchor="middle" font-size="17" font-weight="800" fill="#1f6b40">Output: "danang", "237.5209"</text>
</svg>`;

/* SVG 9 — Companion sorted-set sweep pattern for geo TTL. */
const geoSweepSvg = () => `<svg viewBox="0 0 1110 226" width="1110" height="226" font-family="Arial">
  <defs><marker id="arrSw" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#b85a2b"/></marker></defs>
  <!-- Left: Write path -->
  <rect x="10" y="10" width="525" height="206" rx="12" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <text x="272" y="42" text-anchor="middle" font-size="20" font-weight="800" fill="#245077">1. On every driver ping (write BOTH keys)</text>
  <rect x="30" y="60" width="485" height="58" rx="8" fill="#fff" stroke="#336791" stroke-width="2"/>
  <text x="48" y="85" font-size="17" font-weight="800" fill="#245077" font-family="Menlo,monospace">GEOADD drivers 105.85 21.02 driver:42</text>
  <text x="48" y="108" font-size="16" fill="#555">Updates live coordinates in the geo sorted set</text>
  <rect x="30" y="132" width="485" height="58" rx="8" fill="#fff" stroke="#e08a1e" stroke-width="2"/>
  <text x="48" y="157" font-size="17" font-weight="800" fill="#b85a2b" font-family="Menlo,monospace">ZADD   seen    &lt;nowMs&gt;      driver:42</text>
  <text x="48" y="180" font-size="16" fill="#555">Companion sorted set scored by last-seen timestamp</text>

  <line x1="542" y1="113" x2="572" y2="113" stroke="#b85a2b" stroke-width="3.5" marker-end="url(#arrSw)"/>

  <!-- Right: Sweep path -->
  <rect x="578" y="10" width="522" height="206" rx="12" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="839" y="42" text-anchor="middle" font-size="20" font-weight="800" fill="#1f6b40">2. Periodic sweeper (expire stale drivers)</text>
  <rect x="598" y="60" width="482" height="58" rx="8" fill="#fff" stroke="#e08a1e" stroke-width="2"/>
  <text x="616" y="85" font-size="17" font-weight="800" fill="#b85a2b" font-family="Menlo,monospace">ZRANGE seen -inf &lt;cutoff&gt; BYSCORE</text>
  <text x="616" y="108" font-size="16" fill="#555">Collects driver IDs silent past the cutoff time</text>
  <rect x="598" y="132" width="482" height="58" rx="8" fill="#fff" stroke="#2f7d4f" stroke-width="2"/>
  <text x="616" y="157" font-size="17" font-weight="800" fill="#1f6b40" font-family="Menlo,monospace">ZREM drivers &lt;ids&gt;  +  ZREM seen &lt;ids&gt;</text>
  <text x="616" y="180" font-size="16" fill="#555">Removes stale members from BOTH keys</text>
</svg>`;

/* SVG 10 — Visual contrast for the 3 structures beyond List/Set/ZSet. */
const outsideSvg = () => `<svg viewBox="0 0 1110 108" width="1110" height="108" font-family="Arial">
  <!-- Col 1: List+acks vs Stream -->
  <rect x="4" y="4" width="358" height="100" rx="10" fill="#eef4fa" stroke="#336791" stroke-width="2"/>
  <rect x="18" y="14" width="330" height="36" rx="6" fill="#fdf0ee" stroke="#e3a59c" stroke-width="1.5"/>
  <text x="30" y="38" font-size="16" font-weight="700" fill="#a52a1d">✗ List + ad-hoc acks &amp; retries</text>
  <rect x="18" y="58" width="330" height="36" rx="6" fill="#f1f9f4" stroke="#9fd0b2" stroke-width="1.5"/>
  <text x="30" y="82" font-size="16" font-weight="700" fill="#1f6b40">✓ Stream: built-in groups &amp; acks</text>

  <!-- Col 2: Set 580 MB vs HLL 12 KB -->
  <rect x="376" y="4" width="358" height="100" rx="10" fill="#fff7ef" stroke="#e08a1e" stroke-width="2"/>
  <text x="392" y="38" font-size="16" font-weight="800" fill="#a52a1d">Set</text>
  <rect x="444" y="19" width="194" height="26" rx="5" fill="#c0392b"/>
  <text x="646" y="38" font-size="16" font-weight="800" fill="#a52a1d">580 MB</text>
  <text x="392" y="82" font-size="16" font-weight="800" fill="#1f6b40">HLL</text>
  <rect x="444" y="63" width="10" height="26" rx="3" fill="#2f7d4f"/>
  <text x="464" y="82" font-size="16" font-weight="800" fill="#1f6b40">12 KB (0.81% err)</text>

  <!-- Col 3: JSON GET/SET race vs HSET -->
  <rect x="748" y="4" width="358" height="100" rx="10" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2"/>
  <rect x="762" y="14" width="330" height="36" rx="6" fill="#fdf0ee" stroke="#e3a59c" stroke-width="1.5"/>
  <text x="774" y="38" font-size="16" font-weight="700" fill="#a52a1d">✗ JSON GET → edit → SET (race)</text>
  <rect x="762" y="58" width="330" height="36" rx="6" fill="#fff" stroke="#9fd0b2" stroke-width="1.5"/>
  <text x="774" y="82" font-size="16" font-weight="700" fill="#1f6b40">✓ HSET key field val (per-field)</text>
</svg>`;

/* Clean single-color stroke icons for icards. */
const icoStream = iconSvg('<path d="M4 6h16M4 12h12M4 18h8"/><path d="M17 15l3 3-3 3"/>', '#336791');
const icoHll = iconSvg('<path d="M4 20h16"/><path d="M7 16v-4M12 16V7M17 16v-7"/>', '#e08a1e');
const icoHash = iconSvg('<rect x="3" y="4" width="18" height="16" rx="2"/><path d="M3 10h18M9 4v16"/>', '#2f7d4f');
const icoClock = iconSvg('<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/><path d="M4 4l16 16"/>', '#c0392b');
const icoGlobe = iconSvg('<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3a14 14 0 0 1 0 18M12 3a14 14 0 0 0 0 18"/>', '#336791');
const icoRadar = iconSvg('<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><path d="M12 12l6-6"/>', '#e08a1e');

export const slides = lamDeck({ chuong: 'Chapter 4 — Lists', bai: '4.5' }, [
  /* 1. Cover */
  {
    cover: true,
    t: 'Choosing between them<br>(and the geo bonus)',
    sub: 'List · Set · Sorted set — the 1 : 5 : 9 memory bill,<br>the O(N) trap, and Geo as a sorted set in disguise.',
  },

  /* 2. Learning goals */
  {
    t: 'What you will get from this lesson',
    to: true,
    giua: true,
    body: steps([
      'Measure the <b>1 : 5 : 9</b> memory ratio across List, Set and Sorted Set on 50,000 real events',
      'Pick a structure by the <b>question you ask</b>, not by what the data looks like',
      'See why a single <b>19 ms</b> ' + c('LPOS') + ' call is a miniature server-wide outage',
      'Know when to leave the big three for a <b>Stream</b>, <b>HyperLogLog</b> or <b>Hash</b>',
      'Understand <b>Redis Geo</b> as a sorted set with a 52-bit geohash score — plus its three pitfalls',
    ]) + two(
      box('Core theme', 'Any collection problem can be forced into all three. The real question is never “can it work” — it is <b>what the wrong choice costs once data grows</b>.', 'lam'),
      box('Measured on Redis 8', 'Every claim uses real runs: <b>50,000 events</b> (568 KB vs 2.88 MB vs 5.32 MB), live lookup timings, and Vietnam ' + c('GEOSEARCH') + ' queries.', 'xanh')
    ),
  },

  /* 3. Everyday analogy FIRST */
  {
    t: 'Everyday example first: three ways to store 50,000 receipts',
    body: `${receiptsSvg()}
<p style="font-size:22px;margin:0">Every extra capability — deduplication, instant membership, ranking — requires extra indexing structures in memory. Nothing in Redis is free.</p>
${two(
  box('The overlap trap', 'Lists, sets and sorted sets overlap enough that any of them can be forced to hold the same 50,000 events.', ''),
  box('Why it bites late', 'The wrong choice looks fine in staging with 50 items — the bill only arrives when production data grows.', 'do2')
)}`,
  },

  /* 4. Real benchmark code + output */
  {
    t: 'One problem, three structures, real numbers',
    body: `${runRedis(`# "the last 50,000 events for a user" — built three ways, same data
redis-cli DEL ev:list ev:set ev:zset >/dev/null
python3 -c "
for i in range(50_000):
    print(f'RPUSH ev:list evt:{i}')
    print(f'SADD  ev:set  evt:{i}')
    print(f'ZADD  ev:zset {1755900000+i} evt:{i}')
" | redis-cli --pipe >/dev/null
for k in ev:list ev:set ev:zset; do
  printf "%-9s %-10s %s bytes\\n" "$k" \\
    "$(redis-cli OBJECT ENCODING $k)" "$(redis-cli MEMORY USAGE $k)"
done`, `ev:list   quicklist  568424 bytes
ev:set    hashtable  2884152 bytes
ev:zset   skiplist   5320248 bytes`, { hl: [5, 6, 7], hlOut: [1, 2, 3] })}
${box('Same 50,000 strings, 9× memory spread', 'List uses <b>568 KB</b>, Set uses <b>2.88 MB</b>, Sorted Set uses <b>5.32 MB</b>. The payload is identical — the difference is the internal index each structure maintains.', 'lam')}`,
  },

  /* 5. Why 1 : 5 : 9 happens + small-collection staging trap */
  {
    t: 'Why the 1 : 5 : 9 memory ratio happens',
    body: `${ratioSvg()}
${two(
  box('Memorise the shape: 1 : 5 : 9', 'Exact bytes shift with string length and encoding, but the <b>1 : 5 : 9 ordering never changes</b>. Every capability has a price and this is it.', 'xanh'),
  box('Small collections invert this', 'Under listpack thresholds all three are a flat block and cost roughly the same. The gap opens only <b>after conversion</b> — why “it was fine in staging” is so common.', 'do2')
)}`,
  },

  /* 6. Nuance: when 9x is worth it vs costume */
  {
    t: 'When 9× memory is worth it — and when it is a costume',
    body: `${vsd(
      `<p style="font-size:20px;margin:0"><b>A list wearing a sorted-set costume</b></p>
<p style="font-size:19px;margin:6px 0 0">A queue with a timestamp score where you only ever run ${c('ZPOPMIN')}.</p>
<p style="font-size:19px;margin:6px 0 0">You never query rank, range, or window — you pay <b>9× RAM</b> for zero benefit.</p>`,
      `<p style="font-size:20px;margin:0"><b>A genuine sorted-set workload</b></p>
<p style="font-size:19px;margin:6px 0 0">Asking “how many in the last hour?” or “what rank is this?” in <b>O(log N)</b>.</p>
<p style="font-size:19px;margin:6px 0 0">5 MB for 50,000 events is cheap — the extra 4 MB buys O(log N) queries.</p>`
    )}
${scaleCostSvg()}`,
  },

  /* 7. Choose by the question */
  {
    t: 'Choose by the question, not by the shape of the data',
    body: `${decisionSvg()}
${box('Golden rule', 'Start from the <b>operations on your hot path</b>. Never pick a structure just because the data “looks like a list of items”.', 'xanh')}`,
  },

  /* 8. The same four questions, priced (real code + real output + bar chart) */
  {
    t: 'The same four questions, priced on a real server',
    body: `${runRedis(`# The same four questions, priced (50,000 events, server idle)
redis-cli DEBUG SLEEP 0 >/dev/null
time redis-cli SISMEMBER ev:set  evt:49999 >/dev/null   # O(1)
time redis-cli ZSCORE    ev:zset evt:49999 >/dev/null   # O(1)
time redis-cli ZRANK     ev:zset evt:49999 >/dev/null   # O(log N)
time redis-cli LPOS      ev:list evt:49999 >/dev/null   # O(N) — the trap`, `real\t0m0.003s
real\t0m0.003s
real\t0m0.004s
real\t0m0.019s`, { hl: [6], hlOut: [4] })}
${latencySvg()}`,
  },

  /* 9. Single-threaded incident shape */
  {
    t: 'Why 19 ms is a server-wide outage in miniature',
    body: `${singleThreadSvg()}
${two(
  box('The shape of real Redis incidents', 'Nearly every Redis outage is <b>not a command that throws an error</b> — it is an <b>O(N) command on data that quietly grew</b> (Lesson 1.1: single-threaded loop).', 'do2'),
  box('How to defend against it', 'If “is X in here?” appears anywhere on a hot path, a <b>List is already the wrong answer</b>. Use a Set or Sorted Set before the key grows.', 'xanh')
)}`,
  },

  /* 10. Condensed decision table (all 6 structures) */
  {
    t: 'The decision table, condensed',
    body: `${bang(
      ['Requirement / Question', 'Structure', 'Why (and what not to fake)'],
      [
        ['Job queue, chat backlog, capped feed', '<b>List</b>', 'Duplicates ok, arrival order, O(1) ends, ' + c('BLPOP') + ' / ' + c('LTRIM')],
        ['Tags, permissions, blocklists, “seen”', '<b>Set</b>', 'Free uniqueness, O(1) ' + c('SISMEMBER') + ', ' + c('SINTER') + ' / ' + c('SDIFF')],
        ['Leaderboards, schedulers, rate limits, secondary indexes', '<b>Sorted set</b>', 'Anything with “top”, “rank”, “between”, “since” or “until”'],
        ['Event log you replay, with consumers &amp; acks', '<b>Stream</b> (Ch 8)', 'Stop bolting acks &amp; retries onto a List — Stream exists'],
        ['Counting uniques at huge scale', '<b>HyperLogLog</b> (3.4)', '10M IPs: Set = <b>580 MB</b> vs HLL = <b>12 KB</b> (0.81% err)'],
        ['One object with individually updated fields', '<b>Hash</b> (Ch 5)', 'Not a JSON string ' + c('GET') + '/mutate/' + c('SET') + ' (lost-write race)'],
      ],
      { crit: true, co: 18 }
    )}
${box('Beyond the big three', 'Lists, sets and sorted sets are only half the toolkit. Recognise when a requirement belongs to a <b>Stream</b>, <b>HyperLogLog</b> or <b>Hash</b> instead.', 'lam')}`,
  },

  /* 11. Stepping outside the big three (icards with SVG icons + visual contrast) */
  {
    t: 'When to step outside Lists, Sets & Sorted Sets',
    giua: true,
    body: `${icards([
      [icoStream, 'Need acks & replay → Stream', 'Adding acknowledgements, consumer groups and retries on top of a List reinvents <b>Streams</b> (Ch 8) poorly. Use the real structure.'],
      [icoHll, 'Only need the count → HLL', 'A Set of 10M IPs costs <b>580 MB</b>; a <b>HyperLogLog</b> (3.4) costs <b>12 KB</b> with 0.81% error. Do you need the members, or just the count?'],
      [icoHash, 'Update one field → Hash', 'Storing an object as a JSON string that you ' + c('GET') + ', mutate and ' + c('SET') + ' back is a <b>lost write waiting to happen</b>. Use a <b>Hash</b> (Ch 5).'],
    ], 3, { fs: 19 })}
${outsideSvg()}
${box('Quick filter before creating a key', 'Need the <b>members</b>? Set / Sorted Set. Only the <b>count</b>? HyperLogLog. <b>Replay + acks</b>? Stream. <b>Per-field updates</b>? Hash.', 'xanh')}`,
  },

  /* 12. Geo bonus: real commands + real output */
  {
    t: 'The geo bonus: a sorted set in disguise',
    body: `${runRedis(`redis-cli GEOADD vn 105.8542 21.0285 "hanoi" 106.6822 10.7626 "hcmc" 108.2208 16.0678 "danang"
redis-cli OBJECT ENCODING vn                     # ← look at this
redis-cli TYPE vn
redis-cli ZSCORE vn hanoi                        # the raw geohash
redis-cli GEODIST vn hanoi hcmc km
redis-cli GEOSEARCH vn FROMLONLAT 106.0 16.0 BYRADIUS 400 km ASC WITHDIST
redis-cli GEOSEARCH vn FROMMEMBER hanoi BYBOX 900 900 km ASC COUNT 2`, `(integer) 3
"listpack"
zset
"3973593206939046"
"1145.2568"
1) 1) "danang"
   2) "237.5209"
1) "hanoi"`, { hl: [2, 3, 4], hlOut: [2, 3, 4] })}
${box('There is no geo data type', c('TYPE vn') + ' reports <b>zset</b>, ' + c('OBJECT ENCODING vn') + ' reports <b>listpack</b> (compact sorted set), and ' + c('ZSCORE') + ' reads the raw geohash directly.', 'lam')}`,
  },

  /* 13. Under the hood: 52-bit geohash + Z-commands + GEOSEARCH */
  {
    t: 'Under the hood: 2-D coords → 52-bit geohash score',
    body: `${geohashSvg()}
${cards([
  ['Every Z-command works', 'Because a geo key <b>is</b> a sorted set: ' + c('ZCARD vn') + ' counts places, ' + c('ZREM vn hanoi') + ' deletes one, ' + c('ZRANGE') + ' lists them.'],
  ['GEOSEARCH (Redis 6.2+)', 'Replaced deprecated ' + c('GEORADIUS') + ' and ' + c('GEORADIUSBYMEMBER') + '. Adds ' + c('GEOSEARCHSTORE') + ' for storing results.'],
  ['Flexible query flags', 'Origin: ' + c('FROMLONLAT') + ' / ' + c('FROMMEMBER') + '. Shape: ' + c('BYRADIUS') + ' / ' + c('BYBOX') + '. Extras: ' + c('WITHDIST') + ', ' + c('WITHCOORD') + ', ' + c('WITHHASH') + '.'],
], 3)}`,
  },

  /* 14. Geometry gotcha: BYBOX 900x900 vs BYRADIUS 400 */
  {
    t: 'Geometry gotcha: BYBOX 900 900 km missed Da Nang',
    body: `${geoBoxVsRadiusSvg()}
${box('A box is not a circle — measure half its side', 'A ' + c('BYBOX 900 900 km') + ' query reaches <b>450 km</b> in each direction from Hanoi. Da Nang is ~550 km south, so it lies outside the box — only ' + c('"hanoi"') + ' matched in the real run.', 'do2')}`,
  },

  /* 15. Three sharp edges of Redis Geo */
  {
    t: 'Three sharp edges of Redis Geo in production',
    body: `${icards([
      [icoClock, 'No per-member TTL', 'Just like any sorted set, you cannot expire a single driver. Without a sweeper, the key accumulates <b>every driver who ever logged in</b>.'],
      [icoGlobe, 'Latitude ±85.05112878°', 'Redis uses the Web Mercator projection, which <b>cannot represent the north or south poles</b>. Higher latitudes are rejected.'],
      [icoRadar, 'O(N + log M) range scan', c('GEOSEARCH') + ' is a range scan, not magic: a <b>5,000 km radius</b> over 1M points blocks the single thread.'],
    ], 3, { fs: 18 })}
${vsd(
  `${redisCli('GEOSEARCH drivers FROMLONLAT 105.85 21.02 \\\n  BYRADIUS 5000 km ASC COUNT 10', { sm: true })}
<p style="font-size:18px;margin:8px 0 0">Huge radius scans millions of points — and ${c('COUNT')} <b>without</b> ${c('ANY')} still computes the <b>full result</b> before truncating.</p>`,
  `${redisCli('GEOSEARCH drivers FROMLONLAT 105.85 21.02 \\\n  BYRADIUS 5 km ASC COUNT 10 ANY', { sm: true })}
<p style="font-size:18px;margin:8px 0 0">Bound the radius tightly and add ${c('ANY')} when any K nearby matches are enough, stopping the scan early.</p>`
)}`,
  },

  /* 16. Production pattern: sweeping stale geo members */
  {
    t: 'Production pattern: expiring stale geo members',
    body: `${geoSweepSvg()}
${redisCli(`# On every driver location ping:
GEOADD drivers 105.8542 21.0285 driver:42
ZADD   seen    1755900123000    driver:42
# Periodic sweeper (e.g. every 30s): find silent drivers, ZREM from BOTH keys
ZRANGE seen -inf 1755899823000 BYSCORE   # → pass IDs to ZREM drivers … & ZREM seen …`, { sm: true, hl: [3, 5] })}
${box('Why ZREM works on the geo key', 'Because ' + c('drivers') + ' is literally a sorted set, ' + c('ZREM') + ' deletes expired locations directly. Both keys stay bounded to active drivers only.', 'xanh')}`,
  },

  /* 17. Mini exercise */
  {
    t: 'Exercise: pick the structure and justify it',
    body: `<p style="margin:0;font-size:21px">For each requirement below, choose the best Redis structure and explain why:</p>
${cards([
  ['1. Background email queue', 'Producers push jobs; workers wait with blocking pop; duplicate retry jobs are allowed.'],
  ['2. Daily unique visitors (10M IPs)', 'Dashboard only displays the total unique count; ±1% error is acceptable.'],
  ['3. Sliding-window API rate limit', 'Count requests in the last 60 seconds per user and drop older timestamps.'],
  ['4. Live user session object', 'Multiple requests update ' + c('lastSeen') + ' and ' + c('cartCount') + ' concurrently on the same user.'],
], 2)}
${box('Answers', '<b>1) List</b> — duplicates allowed, arrival order, O(1) ends + ' + c('BLPOP') + ', ~11 B/elem. · <b>2) HyperLogLog</b> — 12 KB vs 580 MB for a Set (0.81% err). · <b>3) Sorted set</b> — time-window range queries in O(log N); 9× memory is earned here. · <b>4) Hash</b> — per-field updates avoid JSON ' + c('GET') + '/' + c('SET') + ' lost writes.', 'xanh')}`,
  },

  /* 18. Check yourself */
  {
    t: 'Check yourself',
    to: true,
    giua: true,
    body: `<ol>
<li>Why do List, Set and Sorted Set show a <b>~1 : 5 : 9</b> memory ratio at 50,000 items — yet cost almost the same in staging with 50 items?</li>
<li>Why is one <b>19 ms</b> ${c('LPOS')} call dangerous in Redis even though 19 ms sounds fast?</li>
<li>Why does ${c('ZREM vn hanoi')} work on a key built with ${c('GEOADD')} — and how do you expire inactive drivers?</li>
</ol>
${box('Answers', '1) Past listpack thresholds, Set adds a hash table (~58 B) and Sorted Set adds both hash table + skip list (~106 B); small keys stay flat listpacks. 2) Redis is single-threaded: one 19 ms scan freezes all other clients; 1,000/s locks the server completely. 3) A geo key <b>is</b> a sorted set (' + c('TYPE') + ' = ' + c('zset') + '); expire members with a companion last-seen sorted set and ' + c('ZREM') + ' from both.', 'xanh')}`,
  },

  /* 19. Summary & Next */
  {
    t: 'Summary & what comes next',
    giua: true,
    body: `<ul>
<li>The memory ratio is roughly <b>1 : 5 : 9</b> (List : Set : Sorted Set) — do not pay for capabilities you never query</li>
<li><b>Choose by the question</b>: duplicates → List · membership → Set · order/range → Sorted Set · acks → Stream · huge count → HLL · fields → Hash</li>
<li>An <b>O(N) command on grown data</b> stalls the single-threaded server</li>
<li>A <b>geo key is a sorted set</b> with a 52-bit geohash score — every Z-command and sorted-set pitfall applies</li>
<li>Geo keys have <b>no per-member TTL</b>; sweep stale members with a companion last-seen sorted set</li>
</ul>
${box('Next & Practice', '<b>Next: Chapter 5 — Hashes</b> (per-field updates without JSON lost writes) · Connected: <b>Node.js 12.3</b> (RAM measured from Node) · Graded exercises on <b>cuongthai.com/code-lab</b>', 'lam')}`,
  },
]);
