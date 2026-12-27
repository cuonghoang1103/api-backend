/**
 * rds-02-3 — Redis · Chapter 2 · Lesson 2.3 "Finding and deleting keys safely" (slide EN, kiểu FU).
 * Nguồn: ngu-canh/bai-web.html (Chapter 2 · Lesson 2.3). Mọi lệnh và output giữ nguyên từ bài web.
 */
import {
  lamDeck, redisCli, js, term, runRedis, bang, two, cot, box, steps, icards, iconSvg, vsd, kw, c,
} from './_rds-chung.mjs';

export const deck = {
  key: 'rds-02-3',
  code: 'RDS 2.3',
  title: 'Finding and deleting keys safely',
  sub: 'SCAN · HSCAN/SSCAN/ZSCAN · UNLINK · lazyfree-* · FLUSHDB ASYNC',
};

/* SVG 1: Analogy — one cashier lane (blocking KEYS/DEL vs incremental SCAN + background UNLINK). */
const cashierSvg = () => `<svg viewBox="0 0 1110 270" width="1110" height="270" font-family="Arial">
  <defs>
    <marker id="ar-r" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#c0392b"/></marker>
    <marker id="ar-g" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#2f7d4f"/></marker>
    <marker id="ar-b" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#336791"/></marker>
  </defs>
  <!-- Left: Dangerous -->
  <rect x="6" y="8" width="536" height="254" rx="14" fill="#fdf0ee" stroke="#c0392b" stroke-width="2.5"/>
  <text x="274" y="40" text-anchor="middle" font-size="22" font-weight="800" fill="#a52a1d">Dangerous: KEYS / DEL (blocks the lane)</text>
  <rect x="26" y="64" width="164" height="84" rx="10" fill="#fff" stroke="#c0392b" stroke-width="2"/>
  <text x="108" y="98" text-anchor="middle" font-size="18" font-weight="800" fill="#a52a1d">1 Main Thread</text>
  <text x="108" y="124" text-anchor="middle" font-size="16" fill="#555">frozen for 412ms+</text>
  <line x1="196" y1="106" x2="246" y2="106" stroke="#c0392b" stroke-width="3" marker-end="url(#ar-r)"/>
  <rect x="254" y="64" width="268" height="84" rx="10" fill="#fff" stroke="#e3a59c" stroke-width="2"/>
  <text x="388" y="96" text-anchor="middle" font-size="18" font-weight="700" fill="#333">All other clients wait</text>
  <text x="388" y="124" text-anchor="middle" font-size="16" fill="#a52a1d">GET · SET · healthchecks</text>
  <rect x="26" y="170" width="496" height="72" rx="10" fill="#fff" stroke="#e3a59c" stroke-width="1.5"/>
  <text x="274" y="199" text-anchor="middle" font-size="17" font-weight="700" fill="#a52a1d">Like a single cashier stopping the entire queue</text>
  <text x="274" y="225" text-anchor="middle" font-size="16" fill="#555">to count all shelves or empty a 5M-item bin upfront</text>

  <!-- Right: Safe -->
  <rect x="568" y="8" width="536" height="254" rx="14" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="836" y="40" text-anchor="middle" font-size="22" font-weight="800" fill="#1f6b40">Safe: SCAN / UNLINK (keeps queue moving)</text>
  <rect x="588" y="60" width="164" height="98" rx="10" fill="#fff" stroke="#2f7d4f" stroke-width="2"/>
  <text x="670" y="102" text-anchor="middle" font-size="18" font-weight="800" fill="#1f6b40">1 Main Thread</text>
  <text x="670" y="128" text-anchor="middle" font-size="16" fill="#555">tiny bites (~2ms)</text>
  <line x1="758" y1="84" x2="808" y2="84" stroke="#2f7d4f" stroke-width="3" marker-end="url(#ar-g)"/>
  <rect x="816" y="60" width="268" height="46" rx="8" fill="#fff" stroke="#9fd0b2" stroke-width="2"/>
  <text x="950" y="89" text-anchor="middle" font-size="17" font-weight="700" fill="#1f6b40">Normal traffic served</text>
  <line x1="758" y1="136" x2="808" y2="136" stroke="#336791" stroke-width="3" stroke-dasharray="6 4" marker-end="url(#ar-b)"/>
  <rect x="816" y="114" width="268" height="44" rx="8" fill="#eef4fa" stroke="#336791" stroke-width="2"/>
  <text x="950" y="142" text-anchor="middle" font-size="16" font-weight="700" fill="#245077">Background thread frees RAM</text>
  <rect x="588" y="170" width="496" height="72" rx="10" fill="#fff" stroke="#9fd0b2" stroke-width="1.5"/>
  <text x="836" y="199" text-anchor="middle" font-size="17" font-weight="700" fill="#1f6b40">Small batches between customers + back-room helper</text>
  <text x="836" y="225" text-anchor="middle" font-size="16" fill="#555">Same total work, zero stall for everyone else in line</text>
</svg>`;

/* SVG 2: SCAN cursor round-trip cycle. */
const scanCycleSvg = () => `<svg viewBox="0 0 1110 118" width="1110" height="118" font-family="Arial">
  <defs><marker id="mc" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#b85a2b"/></marker></defs>
  <rect x="4" y="16" width="220" height="84" rx="12" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <text x="114" y="50" text-anchor="middle" font-size="19" font-weight="800" fill="#245077">Start: "0"</text>
  <text x="114" y="78" text-anchor="middle" font-size="16" fill="#555">SCAN 0 COUNT 100</text>
  <line x1="228" y1="58" x2="270" y2="58" stroke="#b85a2b" stroke-width="3" marker-end="url(#mc)"/>

  <rect x="276" y="16" width="228" height="84" rx="12" fill="#fff7ef" stroke="#e08a1e" stroke-width="2.5"/>
  <text x="390" y="50" text-anchor="middle" font-size="19" font-weight="800" fill="#b85a2b">Returns "4096"</text>
  <text x="390" y="78" text-anchor="middle" font-size="16" fill="#555">+ 2 keys (batch 1)</text>
  <line x1="508" y1="58" x2="550" y2="58" stroke="#b85a2b" stroke-width="3" marker-end="url(#mc)"/>

  <rect x="556" y="16" width="242" height="84" rx="12" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <text x="677" y="50" text-anchor="middle" font-size="19" font-weight="800" fill="#245077">Next: "4096"</text>
  <text x="677" y="78" text-anchor="middle" font-size="16" fill="#555">SCAN 4096 COUNT 100</text>
  <line x1="802" y1="58" x2="844" y2="58" stroke="#b85a2b" stroke-width="3" marker-end="url(#mc)"/>

  <rect x="850" y="16" width="256" height="84" rx="12" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="978" y="50" text-anchor="middle" font-size="19" font-weight="800" fill="#1f6b40">Returns "0" → Done</text>
  <text x="978" y="78" text-anchor="middle" font-size="16" fill="#555">+ final batch (scan ends)</text>
</svg>`;

/* SVG 3: MATCH filters AFTER fetching a batch. */
const matchFilterSvg = () => `<svg viewBox="0 0 1110 236" width="1110" height="236" font-family="Arial">
  <defs><marker id="mm" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#b85a2b"/></marker></defs>
  <!-- Step 1: Hash table slice -->
  <rect x="6" y="20" width="320" height="196" rx="12" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <text x="166" y="52" text-anchor="middle" font-size="20" font-weight="800" fill="#245077">1. Fetch ~COUNT slots</text>
  <rect x="28" y="70" width="276" height="32" rx="6" fill="#fff" stroke="#c9dbec" stroke-width="1.5"/>
  <text x="166" y="92" text-anchor="middle" font-size="16" font-family="Menlo,monospace" fill="#404040">sess:9182  ·  cart:4401</text>
  <rect x="28" y="110" width="276" height="32" rx="6" fill="#fff" stroke="#c9dbec" stroke-width="1.5"/>
  <text x="166" y="132" text-anchor="middle" font-size="16" font-family="Menlo,monospace" fill="#404040">prod:310   ·  user:2091</text>
  <rect x="28" y="150" width="276" height="32" rx="6" fill="#fff" stroke="#c9dbec" stroke-width="1.5"/>
  <text x="166" y="172" text-anchor="middle" font-size="16" font-family="Menlo,monospace" fill="#404040">page:home  ·  rate:8812</text>
  <text x="166" y="204" text-anchor="middle" font-size="16" fill="#555">Redis already did this work</text>

  <line x1="330" y1="118" x2="386" y2="118" stroke="#b85a2b" stroke-width="3.5" marker-end="url(#mm)"/>

  <!-- Step 2: Filter -->
  <rect x="394" y="42" width="290" height="152" rx="12" fill="#fff7ef" stroke="#e08a1e" stroke-width="2.5"/>
  <text x="539" y="80" text-anchor="middle" font-size="20" font-weight="800" fill="#b85a2b">2. Apply MATCH</text>
  <rect x="424" y="96" width="230" height="42" rx="8" fill="#fff" stroke="#e08a1e" stroke-width="2"/>
  <text x="539" y="123" text-anchor="middle" font-size="18" font-weight="700" font-family="Menlo,monospace" fill="#7a3d12">MATCH 'rare:*'</text>
  <text x="539" y="170" text-anchor="middle" font-size="16" fill="#555">Filters AFTER reading the batch</text>

  <line x1="688" y1="118" x2="744" y2="118" stroke="#b85a2b" stroke-width="3.5" marker-end="url(#mm)"/>

  <!-- Step 3: Reply -->
  <rect x="752" y="20" width="352" height="196" rx="12" fill="#fdf0ee" stroke="#c0392b" stroke-width="2.5"/>
  <text x="928" y="52" text-anchor="middle" font-size="20" font-weight="800" fill="#a52a1d">3. Reply to client</text>
  <rect x="778" y="70" width="300" height="42" rx="8" fill="#fff" stroke="#2f7d4f" stroke-width="2"/>
  <text x="928" y="97" text-anchor="middle" font-size="18" font-weight="700" font-family="Menlo,monospace" fill="#1f6b40">cursor = "17408"</text>
  <rect x="778" y="122" width="300" height="42" rx="8" fill="#fff" stroke="#c0392b" stroke-width="2"/>
  <text x="928" y="149" text-anchor="middle" font-size="18" font-weight="700" font-family="Menlo,monospace" fill="#a52a1d">keys   = [] (empty!)</text>
  <text x="928" y="198" text-anchor="middle" font-size="17" font-weight="800" fill="#a52a1d">Keep scanning — cursor ≠ "0"</text>
</svg>`;

/* SVG 4: COUNT sweet-spot spectrum. */
const countRangeSvg = () => `<svg viewBox="0 0 1110 112" width="1110" height="112" font-family="Arial">
  <rect x="6" y="16" width="320" height="82" rx="10" fill="#fdf0ee" stroke="#c0392b" stroke-width="2"/>
  <text x="166" y="48" text-anchor="middle" font-size="19" font-weight="800" fill="#a52a1d">COUNT too low (e.g. 10)</text>
  <text x="166" y="78" text-anchor="middle" font-size="16" fill="#555">Thousands of network round trips</text>

  <rect x="346" y="8" width="418" height="98" rx="12" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="3"/>
  <text x="555" y="46" text-anchor="middle" font-size="22" font-weight="800" fill="#1f6b40">Useful range: COUNT 100 – 1000</text>
  <text x="555" y="80" text-anchor="middle" font-size="17" fill="#333">Fast enough · short calls · no stalls</text>

  <rect x="784" y="16" width="320" height="82" rx="10" fill="#fdf0ee" stroke="#c0392b" stroke-width="2"/>
  <text x="944" y="48" text-anchor="middle" font-size="19" font-weight="800" fill="#a52a1d">COUNT too high (huge)</text>
  <text x="944" y="78" text-anchor="middle" font-size="16" fill="#555">Long blocking call — defeats SCAN</text>
</svg>`;

/* SVG 5: DEL vs UNLINK real benchmark bar chart (412ms vs 2ms). */
const delBarSvg = () => `<svg viewBox="0 0 1110 104" width="1110" height="104" font-family="Arial">
  <text x="6" y="34" font-size="20" font-weight="800" fill="#a52a1d" font-family="Menlo,monospace">DEL big</text>
  <rect x="170" y="8" width="640" height="34" rx="6" fill="#c0392b"/>
  <text x="824" y="33" font-size="20" font-weight="800" fill="#a52a1d">412 ms  (server frozen)</text>

  <text x="6" y="84" font-size="20" font-weight="800" fill="#1f6b40" font-family="Menlo,monospace">UNLINK big</text>
  <rect x="170" y="58" width="10" height="34" rx="3" fill="#2f7d4f"/>
  <text x="194" y="83" font-size="20" font-weight="800" fill="#1f6b40">2 ms  (5,000,000 members · 412 MB freed off-thread)</text>
</svg>`;

/* SVG 6: Inside DEL vs UNLINK thread timelines. */
const threadsSvg = () => `<svg viewBox="0 0 1110 310" width="1110" height="310" font-family="Arial">
  <defs>
    <marker id="tb" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#336791"/></marker>
  </defs>
  <!-- Top: DEL -->
  <rect x="6" y="6" width="1098" height="132" rx="12" fill="#fdf0ee" stroke="#c0392b" stroke-width="2.5"/>
  <text x="24" y="36" font-size="20" font-weight="800" fill="#a52a1d">DEL big — inline free on the single main thread</text>
  <text x="24" y="84" font-size="17" font-weight="700" fill="#404040">Main thread</text>
  <rect x="150" y="54" width="110" height="44" rx="7" fill="#eef4fa" stroke="#336791" stroke-width="2"/>
  <text x="205" y="82" text-anchor="middle" font-size="16" font-weight="700" fill="#245077">GET a</text>
  <rect x="268" y="54" width="556" height="44" rx="7" fill="#c0392b"/>
  <text x="546" y="82" text-anchor="middle" font-size="18" font-weight="800" fill="#fff">DEL big: free 5M elements inline (412 ms BLOCKED)</text>
  <rect x="832" y="54" width="252" height="44" rx="7" fill="#fff" stroke="#c0392b" stroke-width="2" stroke-dasharray="6 4"/>
  <text x="958" y="82" text-anchor="middle" font-size="16" font-weight="700" fill="#a52a1d">Other clients finally run</text>
  <text x="546" y="124" text-anchor="middle" font-size="16" font-weight="700" fill="#a52a1d">During those 412 ms: healthcheck timeout · connection pool exhaustion · alert</text>

  <!-- Bottom: UNLINK -->
  <rect x="6" y="154" width="1098" height="150" rx="12" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="24" y="184" font-size="20" font-weight="800" fill="#1f6b40">UNLINK big — detach in 2 ms, reclaim RAM off-thread</text>
  <text x="24" y="228" font-size="17" font-weight="700" fill="#404040">Main thread</text>
  <rect x="150" y="198" width="110" height="40" rx="7" fill="#eef4fa" stroke="#336791" stroke-width="2"/>
  <text x="205" y="224" text-anchor="middle" font-size="16" font-weight="700" fill="#245077">GET a</text>
  <rect x="268" y="198" width="174" height="40" rx="7" fill="#2f7d4f"/>
  <text x="355" y="224" text-anchor="middle" font-size="16" font-weight="800" fill="#fff">UNLINK (2 ms)</text>
  <rect x="450" y="198" width="160" height="40" rx="7" fill="#eef4fa" stroke="#336791" stroke-width="2"/>
  <text x="530" y="224" text-anchor="middle" font-size="16" font-weight="700" fill="#245077">SET session</text>
  <rect x="618" y="198" width="160" height="40" rx="7" fill="#eef4fa" stroke="#336791" stroke-width="2"/>
  <text x="698" y="224" text-anchor="middle" font-size="16" font-weight="700" fill="#245077">GET profile</text>
  <rect x="786" y="198" width="298" height="40" rx="7" fill="#eef4fa" stroke="#336791" stroke-width="2"/>
  <text x="935" y="224" text-anchor="middle" font-size="16" font-weight="700" fill="#245077">Healthchecks &amp; traffic normal</text>

  <text x="24" y="280" font-size="17" font-weight="700" fill="#245077">Lazy-free</text>
  <path d="M355,240 L355,274 L438,274" fill="none" stroke="#336791" stroke-width="2.5" stroke-dasharray="5 4" marker-end="url(#tb)"/>
  <rect x="448" y="254" width="636" height="38" rx="7" fill="#eef4fa" stroke="#336791" stroke-width="2"/>
  <text x="766" y="279" text-anchor="middle" font-size="16" font-weight="700" fill="#245077">Background thread frees 5,000,000 elements (~412 MB) off-thread</text>
</svg>`;

/* SVG 7: 4-tier hierarchy for deleting keys by pattern. */
const hierarchySvg = () => `<svg viewBox="0 0 1110 364" width="1110" height="364" font-family="Arial">
  <!-- Tier 1 -->
  <rect x="6" y="6" width="1098" height="78" rx="12" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <rect x="20" y="20" width="142" height="50" rx="8" fill="#2f7d4f"/>
  <text x="91" y="52" text-anchor="middle" font-size="19" font-weight="800" fill="#fff">1 · BEST</text>
  <text x="184" y="38" font-size="21" font-weight="800" fill="#1f6b40">Give keys a TTL on write</text>
  <text x="184" y="66" font-size="17" fill="#404040">Nothing to delete if it expires itself — fix the write path and the delete problem vanishes.</text>

  <!-- Tier 2 -->
  <rect x="6" y="96" width="1098" height="78" rx="12" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <rect x="20" y="110" width="142" height="50" rx="8" fill="#336791"/>
  <text x="91" y="142" text-anchor="middle" font-size="19" font-weight="800" fill="#fff">2 · BEST</text>
  <text x="184" y="128" font-size="21" font-weight="800" fill="#245077">Bump a version prefix (cache:v2: → cache:v3:)</text>
  <text x="184" y="156" font-size="17" fill="#404040">Instant, atomic, and free (Lesson 2.1). Old keys expire on their own — zero scanning.</text>

  <!-- Tier 3 -->
  <rect x="6" y="186" width="1098" height="78" rx="12" fill="#fff7ef" stroke="#e08a1e" stroke-width="2.5"/>
  <rect x="20" y="200" width="142" height="50" rx="8" fill="#e08a1e"/>
  <text x="91" y="232" text-anchor="middle" font-size="18" font-weight="800" fill="#fff">3 · OK</text>
  <text x="184" y="218" font-size="21" font-weight="800" fill="#b85a2b">SCAN + UNLINK in batches</text>
  <text x="184" y="246" font-size="17" fill="#404040">Slow in total, invisible to other clients — right for a one-off cleanup of keys without TTL.</text>

  <!-- Tier 4 -->
  <rect x="6" y="276" width="1098" height="78" rx="12" fill="#fdf0ee" stroke="#c0392b" stroke-width="2.5"/>
  <rect x="20" y="290" width="142" height="50" rx="8" fill="#c0392b"/>
  <text x="91" y="322" text-anchor="middle" font-size="18" font-weight="800" fill="#fff">4 · NEVER</text>
  <text x="184" y="308" font-size="21" font-weight="800" fill="#a52a1d">KEYS piped into DEL</text>
  <text x="184" y="336" font-size="17" fill="#404040">Two blocking operations back to back — on a large instance, a multi-second outage, twice.</text>
</svg>`;

/* SVG 8: DBSIZE vs used_memory curve right after FLUSHDB ASYNC. */
const flushGraphSvg = () => `<svg viewBox="0 0 536 184" width="536" height="184" font-family="Arial">
  <rect x="4" y="4" width="528" height="176" rx="10" fill="#fffaf5" stroke="#e3c9ae" stroke-width="2"/>
  <text x="268" y="28" text-anchor="middle" font-size="17" font-weight="800" fill="#404040">Immediately after FLUSHDB ASYNC</text>
  <!-- Axes -->
  <line x1="62" y1="146" x2="508" y2="146" stroke="#888" stroke-width="2"/>
  <line x1="62" y1="42" x2="62" y2="146" stroke="#888" stroke-width="2"/>
  <text x="285" y="170" text-anchor="middle" font-size="16" fill="#666">time after command →</text>
  <!-- DBSIZE drop -->
  <path d="M64,58 L128,58 L134,142 L500,142" fill="none" stroke="#336791" stroke-width="3.5"/>
  <text x="148" y="132" font-size="16" font-weight="800" fill="#245077">DBSIZE: 1.28M → 0 in 4ms</text>
  <!-- used_memory gradual drop -->
  <path d="M64,66 L154,66 C230,68 320,96 485,134" fill="none" stroke="#e08a1e" stroke-width="3.5" stroke-dasharray="8 5"/>
  <text x="176" y="58" font-size="16" font-weight="800" fill="#b85a2b">used_memory: 398M → drops gradually</text>
</svg>`;

/* Thin-stroke icons for icards. */
const icSearch = iconSvg('<circle cx="11" cy="11" r="7"/><path d="M20 20l-4.2-4.2"/>', '#336791');
const icLayers = iconSvg('<path d="M12 3l9 5-9 5-9-5 9-5z"/><path d="M3 13l9 5 9-5"/><path d="M3 18l9 5 9-5"/>', '#b85a2b');
const icTrash = iconSvg('<path d="M3 6h18"/><path d="M8 6V4h8v2"/><path d="M6 6l1 14h10l1-14"/><path d="M10 11v5"/><path d="M14 11v5"/>', '#2f7d4f');
const icShield = iconSvg('<path d="M12 3l8 4v5c0 5-3.5 8-8 9-4.5-1-8-4-8-9V7l8-4z"/><path d="M9 12l2 2 4-4"/>', '#c0392b');
const icSliders = iconSvg('<path d="M4 7h16"/><circle cx="9" cy="7" r="2"/><path d="M4 17h16"/><circle cx="15" cy="17" r="2"/>', '#336791');

export const slides = lamDeck({ chuong: 'Chapter 2 — Keys, TTL and expiration', bai: '2.3' }, [
  /* 1 · Cover */
  {
    cover: true,
    t: 'Finding and deleting<br>keys safely',
    sub: 'SCAN, UNLINK, lazy freeing & pattern cleanup —<br>without freezing the single thread.',
  },

  /* 2 · Learning goals */
  {
    t: 'What you will get from this lesson',
    giua: true,
    body: icards([
      [icSearch, 'SCAN & its guarantees', 'Walk the keyspace without blocking — understand cursors, duplicates, and why <b>MATCH</b> filters after fetching.'],
      [icLayers, 'Collection variants', 'Replace <b>HGETALL</b>, <b>SMEMBERS</b> &amp; <b>ZRANGE&nbsp;0&nbsp;-1</b> with <b>HSCAN</b>, <b>SSCAN</b>, <b>ZSCAN</b>, and 7.4 <b>NOVALUES</b>.'],
      [icTrash, 'DEL vs UNLINK & lazyfree-*', 'See a real <b>412 ms vs 2 ms</b> benchmark and the four server settings that free big keys off-thread.'],
      [icShield, 'Pattern cleanup & FLUSH*', 'Prefer TTL or version prefixes over pattern deletes — and know why <b>FLUSHDB ASYNC</b> still needs ACLs.'],
    ], 2, { fs: 20 }) +
    box('One root cause behind both topics', 'Listing keys and deleting them look trivial, yet both take down production instances. Each has an obvious <b>dangerous</b> command and a <b>safe</b> one — the difference is how long the <b>single main thread</b> is held.', 'lam'),
  },

  /* 3 · Everyday example first */
  {
    t: 'Everyday example first: one cashier, one queue',
    body: `${cashierSvg()}
<p style="font-size:22px;margin:0">Redis executes commands on <b>one main thread</b>. Any command that inspects millions of keys or frees millions of elements inline holds the entire lane until it finishes.</p>
${two(
  box('Listing keys safely', `Avoid ${c('KEYS *')} on production — walk in small bites with ${c('SCAN')} so other clients keep flowing between calls.`, 'xanh'),
  box('Deleting keys safely', `Avoid blocking ${c('DEL')} on big collections — detach fast with ${c('UNLINK')} so a background thread reclaims RAM.`, 'lam'),
)}`,
  },

  /* 4 · SCAN in action */
  {
    t: 'SCAN: walking the keyspace in small bites',
    body: `${runRedis(`redis-cli SCAN 0 MATCH 'user:*' COUNT 100
redis-cli SCAN 4096 MATCH 'user:*' COUNT 100`, `1) "4096"
2) 1) "user:1042:profile"
   2) "user:1042:sessions"
1) "0"
2) 1) "user:2091:profile"`, { hlOut: [1, 4] })}
${scanCycleSvg()}
${box('A cursor, NOT an offset', 'The number (like <b>4096</b>) is an opaque position inside the hash table, reverse-binary encoded so it survives rehashing. Start at <b>0</b>, stop when Redis returns <b>0</b> — never interpret it, store it long-term, or expect it to increase.', 'lam')}`,
  },

  /* 5 · What SCAN guarantees (and does not) */
  {
    t: 'What SCAN actually guarantees — and what it does not',
    giua: true,
    body: `${bang(
      ['Behavior', 'Guaranteed?', 'What it means in practice'],
      [
        ['Keys present throughout', '<span class="xanh">✓ Yes (≥ once)</span>', 'A key alive from start to end of the scan appears <b>at least once</b>.'],
        ['No duplicates', '<span class="do">✗ No</span>', `Same key can appear in two batches — deduplicate with a ${c('Set')} if it matters.`],
        ['Keys added mid-scan', '<span class="do">✗ No</span>', `May or may not appear — ${c('SCAN')} sees a <b>moving target</b>, not a snapshot.`],
        ['Rehashing mid-scan', '<span class="xanh">✓ Survives</span>', 'Reverse-binary cursor keeps walking cleanly as the hash table resizes.'],
        ['Non-empty batches', '<span class="do">✗ No</span>', `${c('MATCH')} filters <b>after</b> fetching — empty batches mid-scan are normal.`],
      ],
      { crit: true, co: 20 },
    )}
${box('Why “at least once” is enough', 'For a delete loop, duplicates are harmless (unlinking a key twice is a no-op). When counting or exporting, put returned keys into a <b>Set</b>.', 'xanh')}`,
  },

  /* 6 · MATCH filters after fetching */
  {
    t: 'MATCH filters AFTER fetching the batch',
    body: `${matchFilterSvg()}
<p style="font-size:22px;margin:0">Redis reads roughly ${c('COUNT')} hash-table slots first, then applies ${c('MATCH')} to them. With ${c("MATCH 'rare:*'")}, many calls in a row return <b>zero keys</b> while the cursor keeps advancing.</p>
${two(
  box('Empty batch ≠ done', 'An empty array only means <i>nothing in this slice matched</i>. The <b>only</b> termination signal is cursor <b>"0"</b>.', 'do2'),
  box('Work still happened', 'Even when zero keys are returned, Redis read those buckets. A selective pattern does <b>not</b> skip scanning the keyspace.', ''),
)}`,
  },

  /* 7 · COUNT and TYPE */
  {
    t: 'Tuning COUNT and filtering server-side with TYPE',
    body: `${runRedis(`# COUNT is a hint about work per call, not the number of results
redis-cli --no-raw SCAN 0 COUNT 10   | head -1
redis-cli --no-raw SCAN 0 COUNT 1000 | head -1
redis-cli SCAN 0 TYPE hash COUNT 1000 | tail -2`, `1) "17408"
1) "9216"
1) "user:1042"
2) "cart:1042"`, { hl: [4], hlOut: [3, 4] })}
${countRangeSvg()}
${box('TYPE filter (Redis 6.0+)', `${c('SCAN 0 TYPE hash COUNT 1000')} filters <b>server-side</b> — find every hash without pulling back every key and testing its type from the client.`, 'xanh')}`,
  },

  /* 8 · Collection variants */
  {
    t: 'Collection variants: HSCAN, SSCAN and ZSCAN',
    body: two(
      cot(
        redisCli(`redis-cli HSCAN user:1042 0 COUNT 10
redis-cli SSCAN post:77:likes 0 MATCH '10*'
redis-cli ZSCAN leaderboard 0 COUNT 5
redis-cli HSCAN user:1042 0 NOVALUES  # 7.4`, { sm: true, hl: [4] }),
        bang(
          ['Blocking', 'Safe scanner'],
          [
            [c('HGETALL'), `${c('HSCAN')} (hash fields)`],
            [c('SMEMBERS'), `${c('SSCAN')} (set members)`],
            [c('ZRANGE 0 -1'), `${c('ZSCAN')} (sorted set)`],
          ],
          { crit: true, co: 18 },
        ),
        box('NOVALUES (Redis 7.4)', 'Returns <b>field names only</b> — cuts network traffic in half when you do not need values.', 'xanh'),
      ),
      cot(
        term(`1) "0"
2) 1) "name"
   2) "C\\xc6\\xb0\\xe1\\xbb\\x9dng"
   3) "plan"
   4) "pro"
1) "0"
2) 1) "1042"
1) "0"
2) 1) "alice"
   2) "1520"
1) "0"
2) 1) "name"
   2) "plan"`, { sm: true, hl: [12, 13] }),
        box('Why it matters', 'A hash with <b>2 million fields</b> blocks the server under <b>HGETALL</b>; <b>HSCAN</b> walks any collection you did not size yourself in bites.', 'lam'),
      ),
    ),
  },

  /* 9 · DEL vs UNLINK benchmark */
  {
    t: 'DEL vs UNLINK: 412 ms freeze vs 2 ms',
    body: `${runRedis(`for i in $(seq 1 5000000); do echo "SADD big m:$i"; done | redis-cli --pipe >/dev/null
redis-cli SCARD big
redis-cli MEMORY USAGE big
time redis-cli DEL big
time redis-cli UNLINK big`, `(integer) 5000000
(integer) 412184088
(integer) 1
real	0m0.412s
(integer) 1
real	0m0.002s`, { hl: [4, 5], hlOut: [4, 6] })}
${delBarSvg()}
${box('5M-member set (~412 MB)', `${c('DEL')} froze every client for <b>412 ms</b>; after rebuilding, ${c('UNLINK')} returned in <b>2 ms</b>.`, 'do2')}`,
  },

  /* 10 · Inside DEL vs UNLINK */
  {
    t: 'Inside DEL vs UNLINK: main thread vs background',
    body: `${threadsSvg()}
${two(
  box('Make UNLINK your default', `${c('UNLINK')} removes the key from the keyspace immediately, then hands memory reclamation to a background thread. All other clients keep running.`, 'xanh'),
  box('Zero penalty on small keys', `For small keys, ${c('UNLINK')} behaves identically to ${c('DEL')}: Redis frees tiny objects inline anyway because a thread hop would cost more than the free.`, 'lam'),
)}`,
  },

  /* 11 · The four lazyfree-* settings */
  {
    t: 'Server-side safety net: the four lazyfree-* settings',
    body: `${two(
      redisCli(`redis-cli CONFIG GET lazyfree-lazy-user-del
redis-cli CONFIG SET lazyfree-lazy-user-del yes
redis-cli CONFIG GET lazyfree-lazy-expire
redis-cli CONFIG GET lazyfree-lazy-eviction`, { sm: true, hl: [2] }),
      term(`1) "lazyfree-lazy-user-del"
2) "no"
OK
1) "lazyfree-lazy-expire"
2) "no"
1) "lazyfree-lazy-eviction"
2) "no"`, { sm: true, hl: [2, 3, 5, 7] }),
    )}
${bang(
  ['Config key (all default: no)', 'What moves to the background thread'],
  [
    [c('lazyfree-lazy-user-del'), `Every ${c('DEL')} behaves like ${c('UNLINK')} — stops spikes from third-party code.`],
    [c('lazyfree-lazy-expire'), 'Frees large expiring collections off-thread at expiry time.'],
    [c('lazyfree-lazy-eviction'), 'Frees evicted keys under memory pressure off-thread (Ch. 9).'],
    [c('lazyfree-lazy-server-del'), `Frees implicit deletes (e.g. ${c('RENAME')} overwriting a huge key).`],
  ],
  { crit: true, co: 18 },
)}
${box('Cheapest latency win in Redis', 'All four default to <b>no</b> for compatibility — set all four to <b>yes</b> with no downside on modern kernels.', 'xanh')}`,
  },

  /* 12 · Deleting by pattern: CLI & app */
  {
    t: 'Deleting by pattern: CLI and application code',
    giua: true,
    body: `${vsd(
      redisCli(`redis-cli DEL $(redis-cli KEYS 'cache:v2:*')`, { sm: true }) +
      '<p style="font-size:18px;margin:8px 0 0">Two blocking commands back to back: <b>KEYS</b> scans everything, then <b>DEL</b> frees inline.</p>',
      redisCli(`redis-cli --scan --pattern 'cache:v2:*' \\
  | xargs -L 500 redis-cli UNLINK`, { sm: true }) +
      '<p style="font-size:18px;margin:8px 0 0">Walks with <b>SCAN</b> and unlinks in batches of 500 — invisible to other clients.</p>',
      '✗ Never in production',
      '✓ Safe CLI batch cleanup',
    )}
${two(
  js(`let cursor = '0';
do {
  const [next, keys] = await redis.scan(
    cursor, 'MATCH', 'cache:v2:*', 'COUNT', 500
  );
  if (keys.length) await redis.unlink(...keys);
  cursor = next;
} while (cursor !== '0');`, { hl: [6, 8] }),
  cot(
    term(`(integer) 500
(integer) 500
(integer) 184`, { sm: true, title: 'batch UNLINK replies (1,184 keys removed)' }),
    box('No shell needed', 'Run the same <b>SCAN + UNLINK</b> loop directly in your app when you genuinely must clear keys without a TTL.', 'lam'),
  ),
  'r64',
)}`,
  },

  /* 13 · Better than pattern deletion */
  {
    t: 'Before scanning at all: the 4-tier cleanup ladder',
    body: `${hierarchySvg()}
${box('Ask this before writing a cleanup job', 'Most pattern deletes clean up cache keys that should have had a <b>TTL</b> or a <b>versioned prefix</b>. Fix the write path once and the deletion problem disappears permanently.', 'lam')}`,
  },

  /* 14 · FLUSHDB / FLUSHALL ASYNC */
  {
    t: 'FLUSHDB, FLUSHALL, and the ASYNC illusion',
    body: `${runRedis(`redis-cli DBSIZE
time redis-cli FLUSHDB ASYNC
redis-cli DBSIZE
redis-cli INFO memory | grep -E 'used_memory_human|lazyfree_pending'`, `(integer) 1284419
OK
real	0m0.004s
(integer) 0
used_memory_human:398.21M
lazyfreed_objects:0`, { hl: [2], hlOut: [3, 4, 5] })}
${two(
  flushGraphSvg(),
  box('ASYNC removes the freeze — NOT the danger', `1.28M keys vanish in <b>4 ms</b> with <b>no confirmation and no undo</b>. Memory still shows <b>398.21M</b> briefly while the background thread catches up. In production, restrict ${c('FLUSHDB')} / ${c('FLUSHALL')} by <b>ACL</b> (Ch. 10).`, 'do2'),
)}`,
  },

  /* 15 · Pitfall: two classic SCAN loop bugs */
  {
    t: 'Pitfall: the two classic SCAN loop bugs',
    giua: true,
    body: `${vsd(
      js(`let cursor = '0', keys = [];
do {
  [cursor, keys] = await redis.scan(
    cursor, 'MATCH', 'lock:*', 'COUNT', 500
  );
  if (keys.length) await redis.unlink(...keys);
} while (keys.length > 0); // exits early!`, { sm: true, hl: [7] }),
      js(`let cursor = '0'; // opaque string, NOT number
do {
  const [next, keys] = await redis.scan(
    cursor, 'MATCH', 'lock:*', 'COUNT', 500
  );
  if (keys.length) await redis.unlink(...keys);
  cursor = next;
} while (cursor !== '0'); // only stop at "0"`, { sm: true, hl: [1, 8] }),
      '✗ Bug 1: stopping on an empty batch',
      '✓ Fixed: terminate ONLY on cursor "0"',
    )}
${two(
  box('Bug 1 — Silent partial scan', `${c("MATCH 'lock:*'")} over 1M keys returns empty batches for most iterations. ${c('while (keys.length)')} exits after batch 1 and silently skips most of the keyspace.`, 'do2'),
  box('Bug 2 — Infinite loop from Number cursor', 'Cursors are <b>64-bit</b>. Storing them as JS numbers loses precision past 2<sup>53</sup>−1 and loops forever. Always keep cursors as <b>opaque strings</b>.', 'do2'),
)}`,
  },

  /* 16 · Production & security: hardening checklist */
  {
    t: 'In production: how one command pages on-call',
    body: `${two(
      cot(
        box('Cascade from one blocking command', steps([
          `One ${c('DEL big')} (412 ms) or ${c('KEYS *')} holds the single main thread`,
          'Every other client stalls behind it on the same loop',
          'Healthchecks time out → connection pools exhaust → alerts fire',
        ]), 'do2'),
        box('Accidental wipe in 4 ms', `Running ${c('FLUSHDB ASYNC')} or ${c('FLUSHALL ASYNC')} on the wrong host erases every key instantly — no confirmation, no undo.`, 'do2'),
      ),
      cot(
        box('1 · Safe command defaults', `Always write ${c('UNLINK')} instead of ${c('DEL')}, and ${c('SCAN')}/${c('HSCAN')}/${c('SSCAN')}/${c('ZSCAN')} instead of ${c('KEYS')}/${c('HGETALL')}/${c('SMEMBERS')}.`, 'xanh'),
        box('2 · Enable all 4 lazyfree-* flags', 'Protects against legacy libraries, huge expiring keys, evictions under pressure, and implicit overwrites.', 'lam'),
        box('3 · Lock dangerous commands via ACL', `Restrict ${c('KEYS')}, ${c('FLUSHDB')}, and ${c('FLUSHALL')} in production ACLs (Ch. 10) — the only reliable guard against human error or abuse.`, ''),
      ),
    )}
${box('See it measured from a second client', 'Applied in <b>Node.js Lesson 12.6 — The commands that freeze everything</b>: live side-by-side latency measurements for KEYS vs SCAN and DEL vs UNLINK.', 'lam')}`,
  },

  /* 17 · Exercise: rewrite dangerous scripts */
  {
    t: 'Exercise: rewrite three dangerous cleanup scripts',
    giua: true,
    body: `<p style="font-size:21px;margin:0">Spot the failure mode in each snippet, then choose the safe production replacement:</p>
${bang(
  ['Dangerous snippet', 'What goes wrong', 'Safe replacement'],
  [
    [`${c('redis-cli DEL')}<br>${c("$(redis-cli KEYS 'sess:*')")}`, 'Blocks main thread twice (scan + inline free)', `${c("redis-cli --scan --pattern 'sess:*'")}<br>${c('| xargs -L 500 redis-cli UNLINK')}`],
    [c('HGETALL user:big:flags'), 'Freezes server on a 2M-field hash', `${c('HSCAN user:big:flags 0 COUNT 500')}<br>+ ${c('NOVALUES')} (Redis 7.4)`],
    [c('while (keys.length) scan(...)'), 'Exits early on first empty MATCH batch', `${c("do { … } while (cursor !== '0')")} (string cursor)`],
  ],
  { crit: true, co: 18 },
)}
${box('Design upgrade (best answer for #1)', `If ${c('sess:*')} keys are sessions or cache entries, <b>give them a TTL on write</b> or <b>bump a version prefix</b> — then you never need to scan and delete them at all.`, 'xanh')}`,
  },

  /* 18 · Check yourself */
  {
    t: 'Check yourself',
    to: true,
    giua: true,
    body: `<ol>
<li>Why can ${c("SCAN … MATCH 'lock:*'")} return an empty batch mid-iteration — and when must your loop stop?</li>
<li>Deleting a 5M-member set took <b>412 ms</b> with ${c('DEL')} vs <b>2 ms</b> with ${c('UNLINK')}. Why — and is ${c('UNLINK')} slower on small keys?</li>
<li>After ${c('FLUSHDB ASYNC')} finishes in <b>4 ms</b>, ${c('used_memory')} is still 398 MB. Why — and does ${c('ASYNC')} make it safe?</li>
</ol>
${box('Answers', `1) ${c('MATCH')} filters <b>after</b> fetching each slice; stop ONLY when cursor returns <b>"0"</b> (stored as a string). 2) ${c('DEL')} frees inline on the main thread; ${c('UNLINK')} detaches and frees on a background thread. Small keys are freed inline anyway — zero penalty. 3) The background thread is still reclaiming RAM. ${c('ASYNC')} removes the freeze, not data loss — restrict with <b>ACLs</b>.`, 'xanh')}`,
  },

  /* 19 · Summary & next */
  {
    t: 'Summary — four rules to keep in mind',
    giua: true,
    body: `${icards([
      [icSearch, 'SCAN cleanly', 'Only guarantees keys present throughout appear <b>≥ once</b>. Duplicates happen; empty batches happen — terminate ONLY on string cursor <b>"0"</b>.'],
      [icSliders, 'Tune & use variants', 'Keep <b>COUNT</b> in <b>100–1000</b>, filter with <b>TYPE</b> (6.0+), and use <b>HSCAN / SSCAN / ZSCAN</b> (+ <b>NOVALUES</b> in 7.4) on big collections.'],
      [icTrash, 'UNLINK + 4× lazyfree-*', 'Make <b>UNLINK</b> your default (412 ms → 2 ms) and turn on all four <b>lazyfree-*</b> settings for deletes, expiry, eviction, and overwrites.'],
      [icShield, 'Skip scans & guard FLUSH*', 'Prefer a <b>TTL</b> or <b>version bump</b> over pattern deletion; never pipe <b>KEYS</b> into <b>DEL</b>; lock <b>FLUSHDB/FLUSHALL</b> with ACLs.'],
    ], 2, { fs: 19 })}
${two(
  box('Practice on Code Lab', '<b>cuongthai.com/code-lab/redis</b> — write a terminating SCAN loop, benchmark DEL vs UNLINK, and fix 3 scripts.', 'lam'),
  box('Next lesson', '<b>Lesson 2.4 — Keyspace notifications</b> · Key terms: ' + kw('SCAN') + ' ' + kw('UNLINK') + ' ' + kw('lazyfree-*'), 'xanh'),
)}`,
  },
]);
