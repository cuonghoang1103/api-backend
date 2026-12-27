/**
 * rds-06-3 — Redis · Chapter 6 · Lesson 6.3 "The stampede: when a cache miss takes down the database"
 * Nguồn: ngu-canh/bai-web.html (Chapter 6 · Lesson 6.3).
 */
import { lamDeck, redisCli, js, runRedis, bang, two, cot, box, steps, cards, icards, iconSvg, vsd, c } from './_rds-chung.mjs';

export const deck = {
  key: 'rds-06-3',
  code: 'RDS 6.3',
  title: 'The stampede: when a cache miss takes down the database',
  sub: 'Jitter · single-flight locks · XFetch · serve-stale · cache penetration',
};

/* ── SVG 1: Everyday analogy — buffet table full vs empty (1110 × 260) ── */
const buffetSvg = () => `<svg viewBox="0 0 1110 260" width="1110" height="260" font-family="Arial">
  <defs>
    <marker id="ag" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#2f7d4f"/></marker>
    <marker id="ar" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#c0392b"/></marker>
  </defs>
  <!-- Left: Cache HIT -->
  <rect x="6" y="6" width="535" height="246" rx="14" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="273" y="40" text-anchor="middle" font-size="22" font-weight="800" fill="#1f6b40">09:00:00 — Buffet table full (Cache HIT)</text>
  <rect x="22" y="66" width="150" height="106" rx="10" fill="#fff" stroke="#336791" stroke-width="2"/>
  <text x="97" y="104" text-anchor="middle" font-size="19" font-weight="800" fill="#245077">40,000 req/s</text>
  <text x="97" y="132" text-anchor="middle" font-size="17" fill="#555">hungry readers</text>
  <text x="97" y="156" text-anchor="middle" font-size="16" fill="#2f7d4f" font-weight="700">p99 = 3 ms</text>
  <line x1="174" y1="118" x2="218" y2="118" stroke="#2f7d4f" stroke-width="3" marker-end="url(#ag)"/>
  <rect x="224" y="66" width="144" height="106" rx="10" fill="#fff7ef" stroke="#e08a1e" stroke-width="2.5"/>
  <text x="296" y="104" text-anchor="middle" font-size="20" font-weight="800" fill="#b85a2b">Redis</text>
  <text x="296" y="132" text-anchor="middle" font-size="16" fill="#555">hot:homepage</text>
  <text x="296" y="156" text-anchor="middle" font-size="16" fill="#1f6b40" font-weight="700">TTL &gt; 0</text>
  <line x1="370" y1="118" x2="404" y2="118" stroke="#bfbfbf" stroke-width="2" stroke-dasharray="5 4"/>
  <rect x="408" y="66" width="116" height="106" rx="10" fill="#fff" stroke="#8a8a8a" stroke-width="2"/>
  <text x="466" y="110" text-anchor="middle" font-size="20" font-weight="800" fill="#555">DB</text>
  <text x="466" y="138" text-anchor="middle" font-size="16" fill="#1f6b40" font-weight="700">idle (0 q/s)</text>
  <text x="273" y="222" text-anchor="middle" font-size="18" fill="#1f6b40" font-weight="700">Everyone grabs a ready plate — kitchen stays calm</text>

  <!-- Right: Cache MISS cliff -->
  <rect x="569" y="6" width="535" height="246" rx="14" fill="#fdf0ee" stroke="#c0392b" stroke-width="2.5"/>
  <text x="836" y="40" text-anchor="middle" font-size="22" font-weight="800" fill="#a52a1d">09:00:01 — Key expires (Stampede!)</text>
  <rect x="585" y="66" width="150" height="106" rx="10" fill="#fff" stroke="#c0392b" stroke-width="2"/>
  <text x="660" y="104" text-anchor="middle" font-size="19" font-weight="800" fill="#a52a1d">40,000 req/s</text>
  <text x="660" y="132" text-anchor="middle" font-size="17" fill="#555">all miss at once</text>
  <text x="660" y="156" text-anchor="middle" font-size="16" fill="#c0392b" font-weight="700">same millisecond</text>
  <line x1="737" y1="98" x2="782" y2="98" stroke="#c0392b" stroke-width="3" marker-end="url(#ar)"/>
  <line x1="737" y1="118" x2="782" y2="118" stroke="#c0392b" stroke-width="3" marker-end="url(#ar)"/>
  <line x1="737" y1="138" x2="782" y2="138" stroke="#c0392b" stroke-width="3" marker-end="url(#ar)"/>
  <rect x="788" y="66" width="128" height="106" rx="10" fill="#fff" stroke="#c0392b" stroke-width="2" stroke-dasharray="6 4"/>
  <text x="852" y="104" text-anchor="middle" font-size="20" font-weight="800" fill="#a52a1d">Redis</text>
  <text x="852" y="132" text-anchor="middle" font-size="17" fill="#c0392b" font-weight="700">MISS (nil)</text>
  <text x="852" y="156" text-anchor="middle" font-size="16" fill="#777">TTL expired</text>
  <line x1="918" y1="98" x2="960" y2="98" stroke="#c0392b" stroke-width="3" marker-end="url(#ar)"/>
  <line x1="918" y1="118" x2="960" y2="118" stroke="#c0392b" stroke-width="3" marker-end="url(#ar)"/>
  <line x1="918" y1="138" x2="960" y2="138" stroke="#c0392b" stroke-width="3" marker-end="url(#ar)"/>
  <rect x="966" y="66" width="122" height="106" rx="10" fill="#fde2e0" stroke="#c0392b" stroke-width="3"/>
  <text x="1027" y="106" text-anchor="middle" font-size="20" font-weight="800" fill="#a52a1d">DB</text>
  <text x="1027" y="134" text-anchor="middle" font-size="16" fill="#a52a1d" font-weight="700">pool full!</text>
  <text x="1027" y="156" text-anchor="middle" font-size="16" fill="#a52a1d">queries queue</text>
  <text x="836" y="222" text-anchor="middle" font-size="18" fill="#a52a1d" font-weight="700">All 40,000 rush the kitchen for the exact same dish</text>
</svg>`;

/* ── SVG 2: Three causes, three fixes (1110 × 315) ── */
const threeCausesSvg = () => `<svg viewBox="0 0 1110 315" width="1110" height="315" font-family="Arial">
  <!-- Cause 1 -->
  <rect x="4" y="6" width="352" height="302" rx="14" fill="#fff7ef" stroke="#e08a1e" stroke-width="2.5"/>
  <rect x="4" y="6" width="352" height="44" rx="12" fill="#e08a1e"/>
  <text x="180" y="35" text-anchor="middle" font-size="20" font-weight="800" fill="#fff">1 · Synchronised expiry</text>
  <text x="24" y="76" font-size="16" fill="#555">10,000 keys set at once (EX 3600)</text>
  <rect x="24" y="88" width="214" height="14" rx="3" fill="#e08a1e" opacity=".75"/>
  <rect x="24" y="108" width="214" height="14" rx="3" fill="#e08a1e" opacity=".75"/>
  <rect x="24" y="128" width="214" height="14" rx="3" fill="#e08a1e" opacity=".75"/>
  <rect x="24" y="148" width="214" height="14" rx="3" fill="#e08a1e" opacity=".75"/>
  <line x1="238" y1="80" x2="238" y2="174" stroke="#c0392b" stroke-width="3" stroke-dasharray="5 3"/>
  <text x="248" y="120" font-size="16" font-weight="800" fill="#c0392b">10k miss</text>
  <text x="248" y="142" font-size="16" fill="#c0392b">in 1 sec</text>
  <text x="24" y="206" font-size="17" fill="#404040">Deploy, warm-up, or bulk import</text>
  <text x="24" y="230" font-size="17" fill="#404040">gives every key one deadline.</text>
  <rect x="22" y="250" width="316" height="42" rx="8" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2"/>
  <text x="180" y="277" text-anchor="middle" font-size="18" font-weight="800" fill="#1f6b40">Fix: Jitter (one line)</text>

  <!-- Cause 2 -->
  <rect x="379" y="6" width="352" height="302" rx="14" fill="#fdf0ee" stroke="#c0392b" stroke-width="2.5"/>
  <rect x="379" y="6" width="352" height="44" rx="12" fill="#c0392b"/>
  <text x="555" y="35" text-anchor="middle" font-size="20" font-weight="800" fill="#fff">2 · One hot key</text>
  <text x="399" y="76" font-size="16" fill="#555">N concurrent misses on one value</text>
  <rect x="400" y="92" width="110" height="72" rx="8" fill="#fff" stroke="#c0392b" stroke-width="2"/>
  <text x="455" y="124" text-anchor="middle" font-size="18" font-weight="800" fill="#a52a1d">200 reqs</text>
  <text x="455" y="148" text-anchor="middle" font-size="16" fill="#555">in flight</text>
  <line x1="512" y1="110" x2="558" y2="128" stroke="#c0392b" stroke-width="3"/>
  <line x1="512" y1="128" x2="558" y2="128" stroke="#c0392b" stroke-width="3"/>
  <line x1="512" y1="146" x2="558" y2="128" stroke="#c0392b" stroke-width="3"/>
  <polygon points="554,121 566,128 554,135" fill="#c0392b"/>
  <rect x="568" y="96" width="142" height="64" rx="8" fill="#fde2e0" stroke="#c0392b" stroke-width="2"/>
  <text x="639" y="124" text-anchor="middle" font-size="17" font-weight="800" fill="#a52a1d">hot:homepage</text>
  <text x="639" y="148" text-anchor="middle" font-size="16" fill="#555">1 key expired</text>
  <text x="399" y="206" font-size="17" fill="#404040">Homepage, pricing, feature flags:</text>
  <text x="399" y="230" font-size="17" fill="#404040">all recompute the identical value.</text>
  <rect x="397" y="250" width="316" height="42" rx="8" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2"/>
  <text x="555" y="277" text-anchor="middle" font-size="17" font-weight="800" fill="#1f6b40">Fix: Lock / XFetch / Serve stale</text>

  <!-- Cause 3 -->
  <rect x="754" y="6" width="352" height="302" rx="14" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <rect x="754" y="6" width="352" height="44" rx="12" fill="#336791"/>
  <text x="930" y="35" text-anchor="middle" font-size="20" font-weight="800" fill="#fff">3 · Cold cache</text>
  <text x="774" y="76" font-size="16" fill="#555">Entire cache empty at the same time</text>
  <rect x="776" y="92" width="308" height="72" rx="8" fill="#fff" stroke="#336791" stroke-width="2" stroke-dasharray="7 5"/>
  <text x="930" y="124" text-anchor="middle" font-size="19" font-weight="800" fill="#245077">0 keys in Redis</text>
  <text x="930" y="148" text-anchor="middle" font-size="16" fill="#555">restart · FLUSHDB · new prefix</text>
  <text x="774" y="206" font-size="17" fill="#404040">Or failover to an empty replica —</text>
  <text x="774" y="230" font-size="17" fill="#404040">no per-key trick can save you.</text>
  <rect x="772" y="250" width="316" height="42" rx="8" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2"/>
  <text x="930" y="277" text-anchor="middle" font-size="17" font-weight="800" fill="#1f6b40">Fix: Pre-warm top N keys first</text>
</svg>`;

/* ── SVG 3: Jitter before vs after (1110 × 198) ── */
const jitterSvg = () => `<svg viewBox="0 0 1110 198" width="1110" height="198" font-family="Arial">
  <!-- Without jitter -->
  <rect x="4" y="6" width="536" height="186" rx="12" fill="#fdf0ee" stroke="#c0392b" stroke-width="2"/>
  <text x="272" y="34" text-anchor="middle" font-size="19" font-weight="800" fill="#a52a1d">Without jitter: fixed EX 300</text>
  <line x1="34" y1="148" x2="506" y2="148" stroke="#555" stroke-width="2"/>
  <rect x="305" y="48" width="24" height="100" rx="3" fill="#c0392b"/>
  <text x="317" y="174" text-anchor="middle" font-size="16" font-weight="700" fill="#a52a1d">t = 300s</text>
  <text x="155" y="96" text-anchor="middle" font-size="17" fill="#555">10,000 keys expire</text>
  <text x="155" y="120" text-anchor="middle" font-size="18" font-weight="800" fill="#c0392b">in 1 second → outage</text>

  <!-- With jitter -->
  <rect x="570" y="6" width="536" height="186" rx="12" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2"/>
  <text x="838" y="34" text-anchor="middle" font-size="19" font-weight="800" fill="#1f6b40">With jitter: BASE 300 + random(0..59)</text>
  <line x1="600" y1="148" x2="1076" y2="148" stroke="#555" stroke-width="2"/>
  <rect x="650" y="120" width="22" height="28" rx="3" fill="#2f7d4f"/>
  <rect x="680" y="116" width="22" height="32" rx="3" fill="#2f7d4f"/>
  <rect x="710" y="123" width="22" height="25" rx="3" fill="#2f7d4f"/>
  <rect x="740" y="118" width="22" height="30" rx="3" fill="#2f7d4f"/>
  <rect x="770" y="114" width="22" height="34" rx="3" fill="#2f7d4f"/>
  <rect x="800" y="122" width="22" height="26" rx="3" fill="#2f7d4f"/>
  <rect x="830" y="117" width="22" height="31" rx="3" fill="#2f7d4f"/>
  <rect x="860" y="119" width="22" height="29" rx="3" fill="#2f7d4f"/>
  <rect x="890" y="115" width="22" height="33" rx="3" fill="#2f7d4f"/>
  <rect x="920" y="121" width="22" height="27" rx="3" fill="#2f7d4f"/>
  <rect x="950" y="118" width="22" height="30" rx="3" fill="#2f7d4f"/>
  <rect x="980" y="122" width="22" height="26" rx="3" fill="#2f7d4f"/>
  <text x="660" y="174" text-anchor="middle" font-size="16" fill="#1f6b40" font-weight="700">300s</text>
  <text x="992" y="174" text-anchor="middle" font-size="16" fill="#1f6b40" font-weight="700">359s</text>
  <text x="838" y="86" text-anchor="middle" font-size="17" font-weight="800" fill="#1f6b40">10,000 keys ÷ 60s = 166 recomputes/sec (absorbable)</text>
</svg>`;

/* ── SVG 4: Single-flight lock flow (1110 × 292) ── */
const singleFlightSvg = () => `<svg viewBox="0 0 1110 292" width="1110" height="292" font-family="Arial">
  <defs>
    <marker id="sfG" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#2f7d4f"/></marker>
    <marker id="sfB" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#336791"/></marker>
    <marker id="sfO" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#b85a2b"/></marker>
  </defs>
  <rect x="6" y="72" width="170" height="148" rx="12" fill="#fff7ef" stroke="#e08a1e" stroke-width="2.5"/>
  <text x="91" y="114" text-anchor="middle" font-size="21" font-weight="800" fill="#b85a2b">200 readers</text>
  <text x="91" y="142" text-anchor="middle" font-size="17" fill="#555">GET key → nil</text>
  <text x="91" y="174" text-anchor="middle" font-size="16" font-weight="700" fill="#336791">All call:</text>
  <text x="91" y="198" text-anchor="middle" font-size="16" font-family="Menlo,monospace" fill="#7a3d12">SET NX EX 10</text>

  <path d="M178,116 L246,74" stroke="#2f7d4f" stroke-width="3" marker-end="url(#sfG)"/>
  <path d="M178,176 L246,216" stroke="#336791" stroke-width="3" marker-end="url(#sfB)"/>

  <!-- Winner lane -->
  <rect x="252" y="12" width="850" height="122" rx="12" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="272" y="42" font-size="19" font-weight="800" fill="#1f6b40">1 Winner (gets OK)</text>
  <rect x="272" y="56" width="182" height="60" rx="8" fill="#fff" stroke="#2f7d4f" stroke-width="2"/>
  <text x="363" y="82" text-anchor="middle" font-size="17" font-weight="700" fill="#262626">1. Run loader()</text>
  <text x="363" y="104" text-anchor="middle" font-size="16" fill="#555">1 DB query</text>
  <line x1="456" y1="86" x2="494" y2="86" stroke="#2f7d4f" stroke-width="3" marker-end="url(#sfG)"/>
  <rect x="500" y="56" width="256" height="60" rx="8" fill="#fff" stroke="#2f7d4f" stroke-width="2"/>
  <text x="628" y="82" text-anchor="middle" font-size="17" font-weight="700" fill="#262626">2. SET key value</text>
  <text x="628" y="104" text-anchor="middle" font-size="16" fill="#555">EX: ttl + jitter()</text>
  <line x1="758" y1="86" x2="796" y2="86" stroke="#2f7d4f" stroke-width="3" marker-end="url(#sfG)"/>
  <rect x="802" y="56" width="280" height="60" rx="8" fill="#fff" stroke="#2f7d4f" stroke-width="2"/>
  <text x="942" y="82" text-anchor="middle" font-size="17" font-weight="700" fill="#1f6b40">3. Release via Lua</text>
  <text x="942" y="104" text-anchor="middle" font-size="16" fill="#555">DEL only if token matches</text>

  <!-- Losers lane -->
  <rect x="252" y="156" width="850" height="122" rx="12" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <text x="272" y="186" font-size="19" font-weight="800" fill="#245077">199 Losers (get nil)</text>
  <rect x="272" y="200" width="182" height="60" rx="8" fill="#fff" stroke="#336791" stroke-width="2"/>
  <text x="363" y="226" text-anchor="middle" font-size="17" font-weight="700" fill="#262626">1. sleep(50 ms)</text>
  <text x="363" y="248" text-anchor="middle" font-size="16" fill="#555">wait briefly</text>
  <line x1="456" y1="230" x2="494" y2="230" stroke="#336791" stroke-width="3" marker-end="url(#sfB)"/>
  <rect x="500" y="200" width="256" height="60" rx="8" fill="#fff" stroke="#336791" stroke-width="2"/>
  <text x="628" y="226" text-anchor="middle" font-size="17" font-weight="700" fill="#262626">2. Re-check GET key</text>
  <text x="628" y="248" text-anchor="middle" font-size="16" fill="#1f6b40" font-weight="700">Hit → return value</text>
  <line x1="758" y1="230" x2="796" y2="230" stroke="#b85a2b" stroke-width="3" marker-end="url(#sfO)"/>
  <rect x="802" y="200" width="280" height="60" rx="8" fill="#fff7ef" stroke="#e08a1e" stroke-width="2"/>
  <text x="942" y="226" text-anchor="middle" font-size="17" font-weight="700" fill="#b85a2b">3. Still nil → loader()</text>
  <text x="942" y="248" text-anchor="middle" font-size="16" fill="#555">fall through, never hang</text>
</svg>`;

/* ── SVG 5: Plain DEL race timeline (1110 × 258) ── */
const delRaceSvg = () => `<svg viewBox="0 0 1110 258" width="1110" height="258" font-family="Arial">
  <line x1="150" y1="30" x2="1085" y2="30" stroke="#8a8a8a" stroke-width="2"/>
  <text x="170" y="20" font-size="16" font-weight="700" fill="#555">t = 0s</text>
  <text x="530" y="20" font-size="16" font-weight="700" fill="#e08a1e">t = 10s (lock EX expires)</text>
  <text x="815" y="20" font-size="16" font-weight="700" fill="#c0392b">t = 12s (A finishes)</text>

  <line x1="560" y1="34" x2="560" y2="246" stroke="#e08a1e" stroke-width="2.5" stroke-dasharray="6 4"/>
  <line x1="835" y1="34" x2="835" y2="246" stroke="#c0392b" stroke-width="2.5" stroke-dasharray="6 4"/>

  <!-- Worker A -->
  <text x="10" y="86" font-size="19" font-weight="800" fill="#336791">Worker A</text>
  <rect x="170" y="52" width="390" height="50" rx="8" fill="#eef4fa" stroke="#336791" stroke-width="2"/>
  <text x="365" y="83" text-anchor="middle" font-size="17" font-weight="700" fill="#245077">holds lock (EX 10) — slow DB query…</text>
  <rect x="560" y="52" width="275" height="50" rx="8" fill="#fff7ef" stroke="#e08a1e" stroke-width="2" stroke-dasharray="5 3"/>
  <text x="697" y="83" text-anchor="middle" font-size="17" fill="#b85a2b">still running (expired!)</text>
  <rect x="835" y="52" width="250" height="50" rx="8" fill="#fde2e0" stroke="#c0392b" stroke-width="2.5"/>
  <text x="960" y="83" text-anchor="middle" font-size="17" font-weight="800" fill="#a52a1d">finally: DEL lockKey ✗</text>

  <!-- Worker B -->
  <text x="10" y="158" font-size="19" font-weight="800" fill="#2f7d4f">Worker B</text>
  <rect x="560" y="124" width="275" height="50" rx="8" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2"/>
  <text x="697" y="155" text-anchor="middle" font-size="17" font-weight="700" fill="#1f6b40">SET NX → OK! Computing…</text>
  <rect x="835" y="124" width="250" height="50" rx="8" fill="#fde2e0" stroke="#c0392b" stroke-width="2"/>
  <text x="960" y="155" text-anchor="middle" font-size="17" font-weight="700" fill="#a52a1d">lock deleted by A!</text>

  <!-- Worker C -->
  <text x="10" y="228" font-size="19" font-weight="800" fill="#c0392b">Worker C</text>
  <rect x="850" y="194" width="235" height="50" rx="8" fill="#fde2e0" stroke="#c0392b" stroke-width="2.5"/>
  <text x="967" y="225" text-anchor="middle" font-size="17" font-weight="800" fill="#a52a1d">SET NX → OK! collides</text>
</svg>`;

/* ── SVG 6: XFetch probability rising near expiry (1110 × 272) ── */
const xfetchSvg = () => `<svg viewBox="0 0 1110 272" width="1110" height="272" font-family="Arial">
  <line x1="90" y1="224" x2="1030" y2="224" stroke="#404040" stroke-width="3"/>
  <line x1="90" y1="224" x2="90" y2="26" stroke="#404040" stroke-width="3"/>
  <text x="560" y="260" text-anchor="middle" font-size="18" fill="#555" font-weight="700">time (now → expiry)</text>
  <text x="34" y="124" text-anchor="middle" font-size="17" fill="#555" font-weight="700" transform="rotate(-90 34 124)">refresh chance</text>

  <line x1="940" y1="26" x2="940" y2="224" stroke="#c0392b" stroke-width="3" stroke-dasharray="7 5"/>
  <text x="940" y="19" text-anchor="middle" font-size="18" font-weight="800" fill="#c0392b">expiry (TTL = 0)</text>

  <rect x="650" y="30" width="290" height="193" fill="#fff7ef" opacity=".65"/>
  <text x="795" y="54" text-anchor="middle" font-size="17" font-weight="800" fill="#b85a2b">early refresh window</text>

  <path d="M100,222 C340,221 540,216 670,190 C780,162 870,96 940,36" fill="none" stroke="#e08a1e" stroke-width="4.5"/>
  <path d="M100,222 C500,222 720,220 810,204 C875,186 915,126 940,40" fill="none" stroke="#336791" stroke-width="4"/>

  <circle cx="805" cy="138" r="10" fill="#2f7d4f" stroke="#fff" stroke-width="3"/>
  <rect x="445" y="78" width="340" height="62" rx="10" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2"/>
  <text x="615" y="104" text-anchor="middle" font-size="17" font-weight="800" fill="#1f6b40">1 unlucky reader refreshes here</text>
  <text x="615" y="128" text-anchor="middle" font-size="16" fill="#404040">old value still serves everyone else</text>

  <rect x="115" y="40" width="312" height="82" rx="10" fill="#fff" stroke="#bfbfbf" stroke-width="1.5"/>
  <line x1="132" y1="66" x2="176" y2="66" stroke="#e08a1e" stroke-width="4.5"/>
  <text x="188" y="72" font-size="17" font-weight="700" fill="#b85a2b">large delta (slow query)</text>
  <line x1="132" y1="100" x2="176" y2="100" stroke="#336791" stroke-width="4"/>
  <text x="188" y="106" font-size="17" font-weight="700" fill="#245077">small delta (fast query)</text>
</svg>`;

/* ── SVG 7: Two TTLs timeline for Fix D (1110 × 172) ── */
const twoTtlsSvg = () => `<svg viewBox="0 0 1110 172" width="1110" height="172" font-family="Arial">
  <rect x="10" y="42" width="420" height="64" rx="8" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="220" y="71" text-anchor="middle" font-size="20" font-weight="800" fill="#1f6b40">Fresh (now &lt; staleAt)</text>
  <text x="220" y="95" text-anchor="middle" font-size="16" fill="#404040">return cached value immediately</text>

  <rect x="436" y="42" width="444" height="64" rx="8" fill="#fff7ef" stroke="#e08a1e" stroke-width="2.5"/>
  <text x="658" y="71" text-anchor="middle" font-size="20" font-weight="800" fill="#b85a2b">Stale window (safety margin)</text>
  <text x="658" y="95" text-anchor="middle" font-size="16" fill="#404040">return stale now + 1 worker refreshes in bg</text>

  <rect x="886" y="42" width="214" height="64" rx="8" fill="#fdf0ee" stroke="#c0392b" stroke-width="2.5"/>
  <text x="993" y="71" text-anchor="middle" font-size="20" font-weight="800" fill="#a52a1d">Expired (nil)</text>
  <text x="993" y="95" text-anchor="middle" font-size="16" fill="#404040">too old to serve</text>

  <line x1="433" y1="22" x2="433" y2="126" stroke="#b85a2b" stroke-width="3"/>
  <text x="433" y="17" text-anchor="middle" font-size="17" font-weight="800" fill="#b85a2b">logical staleAt</text>
  <text x="433" y="150" text-anchor="middle" font-size="16" fill="#555">"refresh me" (your code)</text>

  <line x1="883" y1="22" x2="883" y2="126" stroke="#c0392b" stroke-width="3"/>
  <text x="883" y="17" text-anchor="middle" font-size="17" font-weight="800" fill="#c0392b">physical EX 3600</text>
  <text x="883" y="150" text-anchor="middle" font-size="16" fill="#555">"delete me" (Redis)</text>
</svg>`;

/* ── SVG 8: Real measured Node.js 12.2 benchmark bars (1110 × 174) ── */
const benchBarsSvg = () => `<svg viewBox="0 0 1110 174" width="1110" height="174" font-family="Arial">
  <rect x="4" y="4" width="1102" height="166" rx="10" fill="#fafafa" stroke="#d5dde5" stroke-width="1.5"/>
  <text x="20" y="32" font-size="18" font-weight="800" fill="#245077">Measured in Node.js 12.2: 200 concurrent misses at expiry, Postgres pool = 10</text>
  <g font-size="17" font-weight="700">
    <text x="20" y="63" fill="#a52a1d">Plain cache-aside</text>
    <rect x="295" y="46" width="520" height="22" rx="5" fill="#c0392b"/>
    <text x="827" y="63" fill="#a52a1d">200 queries · 4,178 ms</text>

    <text x="20" y="93" fill="#b85a2b">SET NX lock</text>
    <rect x="295" y="76" width="42" height="22" rx="5" fill="#e08a1e"/>
    <text x="349" y="93" fill="#b85a2b">1 query · 80.6 ms</text>

    <text x="20" y="123" fill="#245077">Single-flight (Promise Map)</text>
    <rect x="295" y="106" width="36" height="22" rx="5" fill="#336791"/>
    <text x="343" y="123" fill="#245077">1 query · 69.1 ms</text>

    <text x="20" y="153" fill="#1f6b40">Warm cache</text>
    <rect x="295" y="136" width="10" height="22" rx="3" fill="#2f7d4f"/>
    <text x="317" y="153" fill="#1f6b40">0 queries · 2.9 ms</text>
  </g>
</svg>`;

/* ── SVG 9: Stampede vs Cache penetration (1110 × 195) ── */
const penetrationSvg = () => `<svg viewBox="0 0 1110 195" width="1110" height="195" font-family="Arial">
  <defs>
    <marker id="pG" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#2f7d4f"/></marker>
    <marker id="pR" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#c0392b"/></marker>
  </defs>
  <!-- Left: Stampede -->
  <rect x="4" y="4" width="536" height="186" rx="12" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <text x="272" y="34" text-anchor="middle" font-size="20" font-weight="800" fill="#245077">Stampede — value EXISTS</text>
  <rect x="24" y="52" width="144" height="66" rx="8" fill="#fff" stroke="#336791" stroke-width="2"/>
  <text x="96" y="81" text-anchor="middle" font-size="17" font-weight="700" fill="#262626">200 requests</text>
  <text x="96" y="103" text-anchor="middle" font-size="16" fill="#555">hot:homepage</text>
  <line x1="170" y1="85" x2="206" y2="85" stroke="#2f7d4f" stroke-width="3" marker-end="url(#pG)"/>
  <rect x="212" y="52" width="136" height="66" rx="8" fill="#fff" stroke="#2f7d4f" stroke-width="2"/>
  <text x="280" y="81" text-anchor="middle" font-size="17" font-weight="700" fill="#1f6b40">DB finds row</text>
  <text x="280" y="103" text-anchor="middle" font-size="16" fill="#555">writes cache</text>
  <line x1="350" y1="85" x2="386" y2="85" stroke="#2f7d4f" stroke-width="3" marker-end="url(#pG)"/>
  <rect x="392" y="52" width="128" height="66" rx="8" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2"/>
  <text x="456" y="81" text-anchor="middle" font-size="17" font-weight="800" fill="#1f6b40">Future HITs</text>
  <text x="456" y="103" text-anchor="middle" font-size="16" fill="#555">protected</text>
  <text x="272" y="160" text-anchor="middle" font-size="17" fill="#245077" font-weight="700">Concurrency problem → Lock / XFetch / SWR work</text>

  <!-- Right: Penetration -->
  <rect x="570" y="4" width="536" height="186" rx="12" fill="#fdf0ee" stroke="#c0392b" stroke-width="2.5"/>
  <text x="838" y="34" text-anchor="middle" font-size="20" font-weight="800" fill="#a52a1d">Penetration — value DOES NOT EXIST</text>
  <rect x="590" y="52" width="160" height="66" rx="8" fill="#fff" stroke="#c0392b" stroke-width="2"/>
  <text x="670" y="80" text-anchor="middle" font-size="16" font-weight="700" fill="#a52a1d">scraper / bug</text>
  <text x="670" y="103" text-anchor="middle" font-size="16" fill="#555">/product/9999999</text>
  <line x1="752" y1="85" x2="786" y2="85" stroke="#c0392b" stroke-width="3" marker-end="url(#pR)"/>
  <rect x="792" y="52" width="136" height="66" rx="8" fill="#fff" stroke="#c0392b" stroke-width="2"/>
  <text x="860" y="81" text-anchor="middle" font-size="17" font-weight="700" fill="#a52a1d">DB: 0 rows</text>
  <text x="860" y="103" text-anchor="middle" font-size="16" fill="#555">nothing saved</text>
  <line x1="930" y1="85" x2="964" y2="85" stroke="#c0392b" stroke-width="3" marker-end="url(#pR)"/>
  <rect x="970" y="52" width="116" height="66" rx="8" fill="#fde2e0" stroke="#c0392b" stroke-width="2"/>
  <text x="1028" y="81" text-anchor="middle" font-size="17" font-weight="800" fill="#a52a1d">MISS again</text>
  <text x="1028" y="103" text-anchor="middle" font-size="16" fill="#a52a1d">every time</text>
  <text x="838" y="160" text-anchor="middle" font-size="17" fill="#a52a1d" font-weight="700">NOT concurrency → every stampede fix is useless!</text>
</svg>`;

/* ── Thin-stroke SVG icons for icards ── */
const icBolt = iconSvg('<path d="M13 2L3 14h9l-1 8 10-12h-9l1-8z"/>', '#c0392b');
const icLayers = iconSvg('<path d="M12 2L2 7l10 5 10-5-10-5zM2 17l10 5 10-5M2 12l10 5 10-5"/>', '#336791');
const icShield = iconSvg('<path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/>', '#2f7d4f');
const icAlert = iconSvg('<path d="M10.29 3.86L1.82 18a2 2 0 001.71 3h16.94a2 2 0 001.71-3L13.71 3.86a2 2 0 00-3.42 0zM12 9v4M12 17h.01"/>', '#e08a1e');
const icClock = iconSvg('<circle cx="12" cy="12" r="10"/><path d="M12 6v6l4 2"/>', '#e08a1e');
const icUsers = iconSvg('<path d="M17 21v-2a4 4 0 00-4-4H5a4 4 0 00-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 00-3-3.87M16 3.13a4 4 0 010 7.75"/>', '#336791');
const icServer = iconSvg('<rect x="2" y="2" width="20" height="8" rx="2"/><rect x="2" y="14" width="20" height="8" rx="2"/><path d="M6 6h.01M6 18h.01"/>', '#c0392b');
const icLink = iconSvg('<path d="M10 13a5 5 0 007.54.54l3-3a5 5 0 00-7.07-7.07l-1.72 1.71"/><path d="M14 11a5 5 0 00-7.54-.54l-3 3a5 5 0 007.07 7.07l1.71-1.71"/>', '#2f7d4f');

export const slides = lamDeck({ chuong: 'Chapter 6 — Caching properly', bai: '6.3' }, [
  /* 1. Cover */
  {
    cover: true,
    t: 'The stampede:<br>when a cache miss<br>takes down the database',
    sub: 'Three different causes, four defences —<br>and the sibling trap nobody protects against.',
  },

  /* 2. Learning goals */
  {
    t: 'What you will get from this lesson',
    giua: true,
    body: `${icards([
      [icBolt, 'Watch a real stampede', 'See 200 concurrent readers turn 4 recomputes into <b>582 DB queries</b> and a <b>1,204 ms</b> p99 spike.'],
      [icLayers, 'Separate 3 causes', 'Synchronised expiry, one hot key, and a cold cache — each needs its own fix.'],
      [icShield, 'Master 4 defences', 'TTL jitter, single-flight lock + Lua release, XFetch early refresh, and serve-stale.'],
      [icAlert, 'Stop cache penetration', 'Why every stampede fix fails on missing keys — and how negative caching &amp; Bloom filters help.'],
    ], 2, { fs: 21 })}
${box('The failure is a cliff, not a slope', 'At <b>09:00:00</b> the cache serves <b>40,000 requests/sec at 3 ms</b>. At <b>09:00:01</b>, the instant the key expires, all <b>40,000</b> hit the database at once.', 'do2')}`,
  },

  /* 3. Everyday example first */
  {
    t: 'Everyday example: when the buffet runs empty',
    body: `${buffetSvg()}
<p style="font-size:22px;margin:0">Plain cache-aside has <b>no bug</b> — every reader dutifully checks Redis, misses, and queries the database. It simply has no idea that 199 other readers are running the exact same query.</p>
${two(
  box('The feedback loop', 'DB pool fills → queries queue → latency climbs — and queued requests are also holding the cache-fill they meant to write.', 'do2'),
  box('Why it surprises teams', 'A cache that is working perfectly can destroy your database the instant it stops working.', 'lam')
)}`,
  },

  /* 4. Watching one happen (real commands + output) */
  {
    t: 'Watching a stampede happen',
    body: `${runRedis(
`# One hot key, 200 concurrent readers, cache-aside with no protection
redis-cli SET hot:homepage '{"data":"…"}' EX 5 >/dev/null
node bench-stampede.js --clients 200 --seconds 20 | tail -6`,
`t=00s  cache hits 39812  db queries 1     p99 3ms
t=05s  cache hits 39104  db queries 187   p99 412ms      ← TTL expired
t=06s  cache hits 39990  db queries 0     p99 3ms
t=10s  cache hits 38221  db queries 194   p99 501ms      ← again
t=15s  cache hits 37109  db queries 200   p99 1204ms     ← DB pool exhausted
totals: 194236 hits, 582 db queries for 4 distinct recomputes`,
      { sm: true, hlOut: [2, 4, 5, 6] }
    )}
${box('582 database queries to compute four values', 'Every 5 seconds the TTL expires, all <b>200 clients</b> miss in the same millisecond, and <b>187–200 redundant queries</b> slam the database. p99 jumps from <b>3 ms</b> to <b>1,204 ms</b> once the DB connection pool is exhausted.', 'do2')}`,
  },

  /* 5. Three causes, three fixes */
  {
    t: 'Three causes, three fixes',
    body: `${threeCausesSvg()}
${box('Do not reach for one fix for all three', 'People call all three "stampede", yet <b>jitter fixes only cause #1</b>. For a <b>cold cache</b>, pre-load the top N keys before taking traffic — never let an empty instance absorb full load unannounced.', 'lam')}`,
  },

  /* 6. Fix A — Jitter */
  {
    t: 'Fix A — jitter: spread the deadline',
    body: `${jitterSvg()}
${js(`const BASE = 300, JITTER = 60;
const ttl = BASE + Math.floor(Math.random() * JITTER);   // 300–359s
await redis.set(key, value, { EX: ttl });`, { sm: true, hl: [2] })}
${two(
  box('10–20% of base TTL is enough', 'Breaks synchronised expiry without forcing anyone to re-think how stale the data can be.', 'xanh'),
  box('Cause #1 only — do not stop here', 'Jitter does <b>nothing</b> for one hot key: that single key still has one deadline no matter how you randomise it.', 'do2')
)}`,
  },

  /* 7. Jitter engineering rules */
  {
    t: 'Why jitter is not optional — and how to apply it',
    giua: true,
    body: `${vsd(
      `<ul style="font-size:21px;margin:4px 0 8px">
        <li><b>Every call site remembers:</b> half of your routes will forget and write a bare ${c('EX 3600')}</li>
        <li><b>Jitter downward:</b> ${c('BASE - rand')} caches for <i>less</i> time than intended and raises DB load</li>
        <li><b>Stop after adding jitter:</b> hot keys like ${c('hot:homepage')} still stampede on expiry</li>
      </ul>
      ${js(`// Bad: randomises down, easy to forget
redis.set(k, v, { EX: 300 - rand(60) });`, { sm: true })}`,
      `<ul style="font-size:21px;margin:4px 0 8px">
        <li><b>Put it in one wrapper:</b> ${c('setCache()')} jitters automatically; nothing else calls raw ${c('SET')}</li>
        <li><b>Jitter upward:</b> pick the minimum acceptable TTL as ${c('BASE')}, then <b>add</b> 10–20%</li>
        <li><b>Layer your defences:</b> jitter for bulk expiry + single-flight / XFetch / SWR for hot keys</li>
      </ul>
      ${js(`// Good: centralised wrapper, jitter up
setCache(k, v, 300); // EX 300–359s`, { sm: true })}`,
      '✗ Common jitter mistakes',
      '✓ Applied by construction'
    )}
${box('Spread the deadline, not the load', 'Ten thousand keys expiring across 60 seconds is <b>166 recomputes/sec</b> (absorbable). The same ten thousand in one second is an outage.', 'lam')}`,
  },

  /* 8. Fix B — Single-flight with a lock (diagram) */
  {
    t: 'Fix B — single-flight with a lock',
    body: `${singleFlightSvg()}
${two(
  box('SET NX EX is the lock', `One atomic, self-expiring command. Without ${c('EX')}, a holder that crashes blocks every future reader forever.`, 'xanh'),
  box('Not a distributed lock', 'Goal is "usually 1 query instead of 200", not strict mutual exclusion for money or inventory (that is Chapter 7).', 'lam')
)}`,
  },

  /* 9. Fix B code (1/2): acquire & loser path */
  {
    t: 'Fix B in code (1/2): acquire & loser fallback',
    body: `${js(`async function getWithLock(key, loader, ttl = 300) {
  const hit = await redis.get(key);
  if (hit !== null) return JSON.parse(hit);
  const lockKey = \`lock:\${key}\`;
  const token = crypto.randomUUID();
  // NX = only if absent, EX = lock can never outlive its holder
  const got = await redis.set(lockKey, token, { NX: true, EX: 10 });
  if (!got) {
    // someone else is computing it — wait briefly, then read again
    await sleep(50);
    const second = await redis.get(key);
    if (second !== null) return JSON.parse(second);
    return loader();                       // fall through rather than hang
  }`, { sm: true, hl: [5, 7, 10, 13] })}
${box('Losers must not block forever', 'A waiter that loops until the lock frees turns a slow loader into a pile-up of parked requests. Waiting <b>50 ms</b> and falling through costs a few duplicate queries in the worst case — and <b>bounds latency</b> in all cases.', 'lam')}`,
  },

  /* 10. Fix B code (2/2): compute & safe release */
  {
    t: 'Fix B in code (2/2): compute & conditional Lua release',
    body: `${js(`  try {
    const value = await loader();
    await redis.set(key, JSON.stringify(value), { EX: ttl + jitter() });
    return value;
  } finally {
    // Release ONLY if we still hold it — atomic check-then-delete
    await redis.eval(
      "if redis.call('get', KEYS[1]) == ARGV[1] then " +
      "return redis.call('del', KEYS[1]) else return 0 end",
      { keys: [lockKey], arguments: [token] });
  }
}`, { sm: true, hl: [3, 7, 8, 9] })}
${steps([
  `<b>Winner fills cache with jitter:</b> writes the fresh value with ${c('EX: ttl + jitter()')}.`,
  `<b>Unique token proves ownership:</b> ${c('crypto.randomUUID()')} marks this specific lock lease.`,
  `<b>Lua makes check-then-delete atomic:</b> Redis runs ${c('GET')} and ${c('DEL')} together with no interleaving (Chapter 7).`,
])}`,
  },

  /* 11. Trap: plain DEL breaks the lock */
  {
    t: 'Trap: a plain DEL can delete someone else’s lock',
    body: `${delRaceSvg()}
${vsd(
  `<p style="font-size:19px;margin:0"><b>Plain ${c('DEL')} in ${c('finally')}:</b></p>
   <p style="font-size:18px;margin:6px 0 0">Worker A runs past the 10 s TTL, wakes up, and deletes <b>Worker B’s</b> lock. Worker C enters too — now two workers run inside the critical section.</p>`,
  `<p style="font-size:19px;margin:0"><b>Token + conditional Lua ${c('EVAL')}:</b></p>
   <p style="font-size:18px;margin:6px 0 0">Worker A checks ${c('GET lockKey == token')}. It sees Worker B’s token, returns ${c('0')}, and leaves B’s lock untouched.</p>`,
  '✗ Lock that does not lock',
  '✓ Safe ownership release'
)}`,
  },

  /* 12. Fix C — XFetch (probabilistic early recompute) */
  {
    t: 'Fix C — probabilistic early recompute (XFetch)',
    body: `${js(`// Store the value WITH how long it took to compute and when it expires
const raw = await redis.get(key);
if (raw) {
  const { value, delta, expiry } = JSON.parse(raw);   // delta = compute ms
  const now = Date.now();
  // XFetch: -delta*beta*ln(random) is a small positive number,
  // so we "pretend" now is slightly later. Bigger delta → refresh earlier.
  const early = now - delta * BETA * Math.log(Math.random());
  if (early < expiry) return value;                    // still fresh enough
}
// fell through: recompute BEFORE the key actually expires`, { sm: true, hl: [4, 8, 9] })}
${two(
  box('Nobody waits, no herd forms', 'Each reader rolls a weighted die as expiry nears. One unlucky reader refreshes early while the old value still serves everyone else — <b>no lock, no waiting, no coordination</b>.', 'xanh'),
  box('Origin & cost', `From the 2015 paper <i>"Optimal Probabilistic Cache Stampede Prevention"</i>. ${c('beta')} defaults to <b>1</b> (higher = earlier). Cost: store an envelope ${c('{value, delta, expiry}')}.`, 'lam')
)}`,
  },

  /* 13. How XFetch works visually */
  {
    t: 'Why XFetch feels effortless under heavy traffic',
    body: `${xfetchSvg()}
${cards([
  ['🎲 Zero locks', `No ${c('SET NX')}, no token, no Lua script, and zero parked readers waiting on another worker.`],
  ['⚖️ Weighted by cost', `Expensive recomputes (large ${c('delta')}) start rolling refreshes earlier than cheap ones.`],
  ['🛡️ Key is never absent', 'The refresh finishes <b>before</b> physical expiry, so the cliff at TTL = 0 never happens.'],
], 3)}`,
  },

  /* 14. Fix D — Serve stale, refresh behind */
  {
    t: 'Fix D — serve stale, refresh behind (SWR)',
    body: `${twoTtlsSvg()}
${redisCli(`# Two TTLs: a logical one you enforce, a physical one Redis enforces
redis-cli SET page:home '{"v":"…","staleAt":1755949300}' EX 3600
# Reader: past staleAt but the key still exists →
#   1. return the stale value immediately (nobody waits)
#   2. try to take the refresh lock; if you get it, recompute in the background
redis-cli SET lock:page:home 1 NX EX 30`, { sm: true, hl: [2, 6] })}
${box('Constant latency — best user experience of the four', `No user ever waits for a recompute because there is always something to serve. This is the exact pattern behind HTTP’s ${c('stale-while-revalidate')}.`, 'xanh')}`,
  },

  /* 15. Fix D caveats & combining C + D */
  {
    t: 'Serve-stale trade-offs — and combining C + D',
    giua: true,
    body: `${icards([
      [icClock, 'Keep a wide TTL gap', `Logical ${c('staleAt')} says "refresh me"; physical ${c('EX')} says "too old to serve". A large gap is your safety margin when the loader is slow or broken.`],
      [icUsers, 'Product decision, not tech', 'Users can see old data. Fine for a homepage or listing — <b>never</b> fine for a wallet balance or permission check.'],
      [icServer, 'Needs a real background', 'A fire-and-forget promise in a handler can be killed on response end or serverless freeze. Use a <b>job queue</b>.'],
      [icLink, 'Combines well with Fix C', '<b>XFetch</b> decides <i>when</i> to refresh; <b>serve-stale</b> decides <i>who waits</i> (nobody). Together = a mature cache layer.'],
    ], 2, { fs: 20 })}
${box('Key question before enabling SWR', `Ask the product owner: <b>"How many seconds stale is still acceptable here?"</b> — set ${c('staleAt')} and physical ${c('EX')} from that answer.`, '')}`,
  },

  /* 16. Comparing all four fixes + real measurements */
  {
    t: 'Comparing the four fixes — and real numbers',
    body: `${bang(
      ['Fix', 'Target cause', 'Reader waits?', 'Extra work / trade-off'],
      [
        ['A · Jitter', 'Synchronised expiry', 'No (miss still waits)', '1 line in wrapper; does not fix 1 hot key'],
        ['B · SET NX EX lock', 'One hot key', 'Losers wait ~50 ms', 'Token + Lua release + fall-through path'],
        ['C · XFetch', 'One hot key', 'No (1 refreshes early)', `Store ${c('{value, delta, expiry}')} envelope`],
        ['D · Serve stale', 'One hot key', 'Never (constant p99)', 'Two TTLs + real bg job; stale reads possible'],
      ],
      { crit: true, co: 18 }
    )}
${benchBarsSvg()}
${box('Rule of thumb — layer your defences', 'Put <b>jitter</b> in every cache wrapper by default; add <b>single-flight</b>, <b>XFetch</b>, or <b>SWR</b> on hot keys. In Node.js 12.2, single-flight cut <b>200 DB queries (4,178 ms)</b> to <b>1 query (69–81 ms)</b>.', 'xanh')}`,
  },

  /* 17. Pitfall — Cache penetration */
  {
    t: 'Pitfall: cache penetration — when keys do not exist',
    body: `${penetrationSvg()}
${two(
  cot(
    box('1 · Cache the negative result', 'Short TTL (a missing row today may exist tomorrow) + sentinel so empty string ≠ missing key:', 'xanh'),
    redisCli(`SET product:999999 "__null__" EX 30`, { sm: true })
  ),
  box('2 · Add a Bloom filter for huge ID spaces', `For scrapers (${c('/product/1..9999999')}) or bugs (${c('userId=undefined')}), check ${c('BF.EXISTS')} in Redis Stack or an in-app Bloom filter → answer "definitely absent" with <b>0 DB queries</b>.`, 'lam')
)}
${box('Spot it (Lesson 6.5)', `Watch ${c('keyspace_misses')}: a miss rate that <b>never falls</b> as traffic rises is penetration, not a cold cache — and your reported "hit rate" can still look fine while the database burns.`, 'do2')}`,
  },

  /* 18. Exercise + solution */
  {
    t: 'Exercise: spot the bug & choose the defence',
    giua: true,
    body: `${two(
      cot(
        `<p style="font-size:22px;margin:0"><b>1. What breaks if ${c('refresh()')} takes 12 s?</b></p>`,
        js(`const got = await redis.set(
  lockKey, '1', { NX: true, EX: 10 });
if (got) {
  try { await refresh(); }
  finally { await redis.del(lockKey); }
}`, { hl: [2, 5] })
      ),
      cot(
        `<p style="font-size:22px;margin:0"><b>2. Pick the right fix for each case:</b></p>
        <ul style="font-size:21px;gap:10px">
          <li><b>(a)</b> Bulk import writes 50k keys at 02:00 (${c('EX 3600')}).</li>
          <li><b>(b)</b> Bot walks ${c('/product/1')} to ${c('/product/9999999')}.</li>
          <li><b>(c)</b> Homepage needs constant 3 ms p99; 30 s old data is OK.</li>
        </ul>`
      )
    )}
${box('Solution', `<b>1)</b> At 10 s the lock expires and Worker B acquires it; at 12 s Worker A’s plain ${c('DEL')} deletes <b>B’s lock</b>. Fix: store a random UUID token and release with atomic Lua ${c('GET == ARGV[1] → DEL')}.<br><b>2)</b> <b>(a)</b> Add 10–20% upward jitter in ${c('setCache()')}; <b>(b)</b> Cache negative sentinel ${c('"__null__"')} (${c('EX 30')}) + Bloom filter; <b>(c)</b> Serve stale + background refresh (Fix D).`, 'xanh')}`,
  },

  /* 19. Check yourself */
  {
    t: 'Check yourself',
    to: true,
    giua: true,
    body: `<ol>
  <li>Why does adding 10–20% TTL <b>jitter</b> fail to protect a single hot key like ${c('hot:homepage')}?</li>
  <li>In a single-flight lock, why do losers wait <b>50 ms and fall through</b> instead of looping until the lock frees?</li>
  <li>Why are jitter, single-flight, XFetch, and serve-stale all useless against <b>cache penetration</b>?</li>
</ol>
${box('Answers', '<b>1)</b> Jitter spreads <i>many</i> keys across time; one hot key still has only one expiry instant. <b>2)</b> Looping parks requests when the loader is slow and causes a pile-up; a short wait + fall-through bounds tail latency. <b>3)</b> Penetration hits keys that do not exist, so nothing is ever cached — store a short-TTL negative sentinel or put a Bloom filter in front.', 'xanh')}`,
  },

  /* 20. Summary */
  {
    t: 'Summary',
    giua: true,
    body: `<ul style="font-size:25px;gap:11px">
  <li><b>Three causes, three fixes:</b> synchronised expiry → <b>jitter</b> · one hot key → <b>single-flight / XFetch / SWR</b> · cold cache → <b>warming</b></li>
  <li><b>Lock safely:</b> ${c('SET NX EX')} + unique <b>token</b> + atomic <b>Lua</b> release (never a plain ${c('DEL')})</li>
  <li><b>Zero-wait UX:</b> <b>XFetch</b> refreshes early; <b>serve-stale</b> keeps latency constant (product decides staleness)</li>
  <li><b>Penetration:</b> cache ${c('"__null__"')} with short TTL or add a <b>Bloom filter</b>; monitor ${c('keyspace_misses')}</li>
  <li><b>Next:</b> <b>6.4 — Cache consistency</b> · <b>6.5 — Measuring the cache</b> · <b>Ch 7 — Lua &amp; distributed locks</b></li>
</ul>
${box('Practice on Code Lab', `<b>Survive the herd</b> — reproduce a stampede with 200 clients, fix it four ways and measure each, then find the bug in a plain-${c('DEL')} lock release at <b>cuongthai.com/code-lab</b>`, 'lam')}`,
  },
]);
