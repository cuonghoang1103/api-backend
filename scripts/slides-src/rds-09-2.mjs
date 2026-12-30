/**
 * rds-09-2 — Redis · Chapter 9 · Lesson 9.2 "maxmemory and the eight eviction policies".
 * Source: ngu-canh/bai-web.html (all redis-cli commands & outputs copied verbatim from real Redis runs).
 */
import { lamDeck, redisCli, term, runRedis, bang, two, box, icards, iconSvg, flow, vsd, c } from './_rds-chung.mjs';

export const deck = {
  key: 'rds-09-2',
  code: 'RDS 9.2',
  title: 'maxmemory and the eight eviction policies',
  sub: 'noeviction · allkeys-* · volatile-* · approximate LRU · logarithmic LFU',
};

/* SVG 1 (Slide 3): Everyday analogy — a full storage room with permanent vs temporary (TTL) boxes. */
const storageRoom = () => `<svg viewBox="0 0 1110 295" width="1110" height="295" font-family="Arial">
  <defs>
    <marker id="ar1" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#b85a2b"/></marker>
    <marker id="arR" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#c0392b"/></marker>
    <marker id="arB" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#336791"/></marker>
    <marker id="arG" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#2f7d4f"/></marker>
  </defs>
  <rect x="8" y="48" width="376" height="232" rx="14" fill="#fafafa" stroke="#404040" stroke-width="3"/>
  <rect x="8" y="48" width="376" height="40" rx="12" fill="#404040"/>
  <text x="196" y="75" text-anchor="middle" font-size="19" font-weight="800" fill="#fff">Storage Room · 100% FULL</text>
  <!-- Incoming box -->
  <rect x="116" y="4" width="160" height="32" rx="7" fill="#fdf0ee" stroke="#c0392b" stroke-width="2.5"/>
  <text x="196" y="26" text-anchor="middle" font-size="16" font-weight="800" fill="#c0392b">New box arrives ↓</text>
  <!-- Row 1: Permanent boxes (no tag) -->
  <text x="24" y="114" font-size="16" font-weight="700" fill="#245077">Permanent boxes (no TTL tag):</text>
  <rect x="24" y="124" width="104" height="54" rx="8" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <text x="76" y="157" text-anchor="middle" font-size="16" font-weight="700" fill="#245077" font-family="Menlo,monospace">orders</text>
  <rect x="144" y="124" width="104" height="54" rx="8" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <text x="196" y="157" text-anchor="middle" font-size="16" font-weight="700" fill="#245077" font-family="Menlo,monospace">session</text>
  <rect x="264" y="124" width="104" height="54" rx="8" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <text x="316" y="157" text-anchor="middle" font-size="16" font-weight="700" fill="#245077" font-family="Menlo,monospace">lock</text>
  <!-- Row 2: Temporary boxes (TTL tag) -->
  <text x="24" y="204" font-size="16" font-weight="700" fill="#b85a2b">Temporary boxes (marked TTL):</text>
  <rect x="24" y="214" width="104" height="54" rx="8" fill="#fff7ef" stroke="#e08a1e" stroke-width="2.5"/>
  <text x="76" y="247" text-anchor="middle" font-size="16" font-weight="700" fill="#b85a2b" font-family="Menlo,monospace">page:1</text>
  <rect x="144" y="214" width="104" height="54" rx="8" fill="#fff7ef" stroke="#e08a1e" stroke-width="2.5"/>
  <text x="196" y="247" text-anchor="middle" font-size="16" font-weight="700" fill="#b85a2b" font-family="Menlo,monospace">page:2</text>
  <rect x="264" y="214" width="104" height="54" rx="8" fill="#fff7ef" stroke="#e08a1e" stroke-width="2.5"/>
  <text x="316" y="247" text-anchor="middle" font-size="16" font-weight="700" fill="#b85a2b" font-family="Menlo,monospace">img:9</text>
  <!-- Connectors -->
  <line x1="388" y1="164" x2="418" y2="164" stroke="#404040" stroke-width="3"/>
  <path d="M418,164 L418,52 L456,52" fill="none" stroke="#c0392b" stroke-width="3" marker-end="url(#arR)"/>
  <path d="M418,164 L456,164" fill="none" stroke="#336791" stroke-width="3" marker-end="url(#arB)"/>
  <path d="M418,164 L418,242 L456,242" fill="none" stroke="#2f7d4f" stroke-width="3" marker-end="url(#arG)"/>
  <circle cx="418" cy="164" r="3.5" fill="#404040"/>
  <!-- Option 1 -->
  <rect x="462" y="14" width="640" height="76" rx="12" fill="#fdf0ee" stroke="#c0392b" stroke-width="2.5"/>
  <text x="484" y="45" font-size="20" font-weight="800" fill="#a52a1d">1. Refuse the new box (noeviction)</text>
  <text x="484" y="73" font-size="17" fill="#555">Nothing is thrown away; people can still read boxes already inside.</text>
  <!-- Option 2 -->
  <rect x="462" y="108" width="640" height="76" rx="12" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <text x="484" y="139" font-size="20" font-weight="800" fill="#245077">2. Toss any cold box (allkeys-*)</text>
  <text x="484" y="167" font-size="17" fill="#555">Make room by removing the coldest box — permanent or temporary.</text>
  <!-- Option 3 -->
  <rect x="462" y="202" width="640" height="76" rx="12" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="484" y="233" font-size="20" font-weight="800" fill="#1f6b40">3. Toss only TTL-tagged boxes (volatile-*)</text>
  <text x="484" y="261" font-size="17" fill="#555">Only temporary boxes can leave; permanent boxes stay untouchable.</text>
</svg>`;

/* SVG 2 (Slide 5): noeviction asymmetry — reads work, writes fail with OOM. */
const asymmetrySvg = () => `<svg viewBox="0 0 1110 265" width="1110" height="265" font-family="Arial">
  <defs>
    <marker id="asG" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#2f7d4f"/></marker>
    <marker id="asR" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#c0392b"/></marker>
  </defs>
  <!-- Left: Clients -->
  <rect x="10" y="16" width="280" height="102" rx="12" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="150" y="54" text-anchor="middle" font-size="21" font-weight="800" fill="#1f6b40">Read commands</text>
  <text x="150" y="88" text-anchor="middle" font-size="17" fill="#333" font-family="Menlo,monospace">GET · MGET · HGET</text>
  <rect x="10" y="146" width="280" height="102" rx="12" fill="#fdf0ee" stroke="#c0392b" stroke-width="2.5"/>
  <text x="150" y="184" text-anchor="middle" font-size="21" font-weight="800" fill="#a52a1d">Write commands</text>
  <text x="150" y="218" text-anchor="middle" font-size="17" fill="#333" font-family="Menlo,monospace">SET · LPUSH · XADD</text>
  <!-- Middle: Full Redis -->
  <rect x="420" y="28" width="270" height="208" rx="14" fill="#fffaf5" stroke="#b85a2b" stroke-width="3"/>
  <text x="555" y="66" text-anchor="middle" font-size="22" font-weight="800" fill="#404040">Redis Instance</text>
  <text x="555" y="96" text-anchor="middle" font-size="17" font-weight="700" fill="#b85a2b" font-family="Menlo,monospace">policy: noeviction</text>
  <rect x="444" y="120" width="222" height="34" rx="7" fill="#eee" stroke="#c0392b" stroke-width="2"/>
  <rect x="446" y="122" width="218" height="30" rx="5" fill="#c0392b"/>
  <text x="555" y="143" text-anchor="middle" font-size="16" font-weight="800" fill="#fff">used_memory &gt; 100 MB</text>
  <text x="555" y="188" text-anchor="middle" font-size="17" fill="#555">evicted_keys: 0</text>
  <text x="555" y="214" text-anchor="middle" font-size="16" fill="#777">nothing is ever deleted</text>
  <!-- Arrows Left -> Middle -->
  <line x1="294" y1="67" x2="412" y2="95" stroke="#2f7d4f" stroke-width="3.5" marker-end="url(#asG)"/>
  <text x="352" y="64" text-anchor="middle" font-size="16" font-weight="700" fill="#1f6b40">no new RAM</text>
  <line x1="294" y1="197" x2="412" y2="170" stroke="#c0392b" stroke-width="3.5" marker-end="url(#asR)"/>
  <text x="352" y="214" text-anchor="middle" font-size="16" font-weight="700" fill="#a52a1d">needs RAM</text>
  <!-- Arrows Middle -> Right -->
  <line x1="694" y1="95" x2="812" y2="67" stroke="#2f7d4f" stroke-width="3.5" marker-end="url(#asG)"/>
  <line x1="694" y1="170" x2="812" y2="197" stroke="#c0392b" stroke-width="3.5" marker-end="url(#asR)"/>
  <!-- Right: Outcomes -->
  <rect x="820" y="16" width="280" height="102" rx="12" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="960" y="54" text-anchor="middle" font-size="21" font-weight="800" fill="#1f6b40">✓ Keeps working</text>
  <text x="960" y="88" text-anchor="middle" font-size="17" fill="#555">GET serves data happily</text>
  <rect x="820" y="146" width="280" height="102" rx="12" fill="#fdf0ee" stroke="#c0392b" stroke-width="2.5"/>
  <text x="960" y="184" text-anchor="middle" font-size="21" font-weight="800" fill="#a52a1d">✗ Fails with OOM</text>
  <text x="960" y="218" text-anchor="middle" font-size="17" fill="#555">App throws write exceptions</text>
</svg>`;

/* SVG 3 (Slide 7): Three policy families & which keys are eligible for eviction. */
const scopeSvg = () => {
  const pill = (x, y, txt, bg, bd, fg) =>
    `<rect x="${x}" y="${y}" width="92" height="36" rx="7" fill="${bg}" stroke="${bd}" stroke-width="2"/>` +
    `<text x="${x + 46}" y="${y + 24}" text-anchor="middle" font-size="16" font-weight="700" fill="${fg}" font-family="Menlo,monospace">${txt}</text>`;
  const panel = (x, title, sub, col, bg, noTtlEvict, ttlEvict, foot) => {
    const px = x + 18;
    return `<rect x="${x}" y="8" width="346" height="340" rx="14" fill="${bg}" stroke="${col}" stroke-width="2.5"/>` +
      `<text x="${x + 173}" y="42" text-anchor="middle" font-size="23" font-weight="800" fill="${col}">${title}</text>` +
      `<text x="${x + 173}" y="66" text-anchor="middle" font-size="16" fill="#555">${sub}</text>` +
      /* Zone 1: No TTL */
      `<rect x="${px}" y="82" width="310" height="92" rx="10" fill="#fff" stroke="${noTtlEvict ? '#c0392b' : '#2f7d4f'}" stroke-width="2" ${noTtlEvict ? 'stroke-dasharray="7 4"' : ''}/>` +
      `<text x="${px + 12}" y="106" font-size="16" font-weight="700" fill="${noTtlEvict ? '#a52a1d' : '#1f6b40'}">No TTL · ${noTtlEvict ? 'EVICTABLE' : 'SAFE'}</text>` +
      pill(px + 10, 120, 'lock:7', '#eef4fa', '#336791', '#245077') +
      pill(px + 109, 120, 'orders', '#eef4fa', '#336791', '#245077') +
      pill(px + 208, 120, 'sess:4', '#eef4fa', '#336791', '#245077') +
      /* Zone 2: With TTL */
      `<rect x="${px}" y="190" width="310" height="92" rx="10" fill="#fff" stroke="${ttlEvict ? '#e08a1e' : '#2f7d4f'}" stroke-width="2" ${ttlEvict ? 'stroke-dasharray="7 4"' : ''}/>` +
      `<text x="${px + 12}" y="214" font-size="16" font-weight="700" fill="${ttlEvict ? '#b85a2b' : '#1f6b40'}">Has TTL · ${ttlEvict ? 'EVICTABLE' : 'SAFE'}</text>` +
      pill(px + 10, 228, 'cache1', '#fff7ef', '#e08a1e', '#b85a2b') +
      pill(px + 109, 228, 'cache2', '#fff7ef', '#e08a1e', '#b85a2b') +
      pill(px + 208, 228, 'cache3', '#fff7ef', '#e08a1e', '#b85a2b') +
      /* Footer badge */
      `<rect x="${px}" y="296" width="310" height="38" rx="8" fill="${col}"/>` +
      `<text x="${x + 173}" y="321" text-anchor="middle" font-size="17" font-weight="800" fill="#fff">${foot}</text>`;
  };
  return `<svg viewBox="0 0 1110 354" width="1110" height="354" font-family="Arial">` +
    panel(0, 'noeviction', 'default · 1 policy', '#c0392b', '#fdf0ee', false, false, '0 evicted → OOM on writes') +
    panel(382, 'allkeys-*', 'lru · lfu · random (3)', '#336791', '#eef4fa', true, true, 'Every key is fair game') +
    panel(764, 'volatile-*', 'lru · lfu · random · ttl (4)', '#2f7d4f', '#f1f9f4', false, true, 'Only TTL keys can leave') +
    `</svg>`;
};

/* SVG 4 (Slide 10): Global LRU list (not used) vs Redis sampled LRU + eviction pool. */
const approxLruSvg = () => `<svg viewBox="0 0 1110 230" width="1110" height="230" font-family="Arial">
  <defs><marker id="lrM" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#336791"/></marker></defs>
  <!-- Left: NOT used -->
  <rect x="4" y="6" width="398" height="218" rx="12" fill="#fdf0ee" stroke="#c0392b" stroke-width="2.5"/>
  <text x="203" y="38" text-anchor="middle" font-size="20" font-weight="800" fill="#a52a1d">NOT used: Global LRU list</text>
  <rect x="24" y="72" width="68" height="46" rx="8" fill="#fff" stroke="#c0392b" stroke-width="2"/><text x="58" y="101" text-anchor="middle" font-size="17" font-weight="700" fill="#333">K1</text>
  <text x="108" y="102" text-anchor="middle" font-size="18" fill="#c0392b">⇄</text>
  <rect x="124" y="72" width="68" height="46" rx="8" fill="#fff" stroke="#c0392b" stroke-width="2"/><text x="158" y="101" text-anchor="middle" font-size="17" font-weight="700" fill="#333">K2</text>
  <text x="208" y="102" text-anchor="middle" font-size="18" fill="#c0392b">⇄</text>
  <rect x="224" y="72" width="68" height="46" rx="8" fill="#fff" stroke="#c0392b" stroke-width="2"/><text x="258" y="101" text-anchor="middle" font-size="17" font-weight="700" fill="#333">K3</text>
  <text x="308" y="102" text-anchor="middle" font-size="18" fill="#c0392b">⇄</text>
  <rect x="324" y="72" width="62" height="46" rx="8" fill="#fff" stroke="#c0392b" stroke-width="2"/><text x="355" y="101" text-anchor="middle" font-size="17" font-weight="700" fill="#333">K4</text>
  <text x="203" y="158" text-anchor="middle" font-size="17" font-weight="700" fill="#a52a1d">Extra RAM pointers on every key</text>
  <text x="203" y="186" text-anchor="middle" font-size="17" fill="#555">+ list move on every single access</text>
  <!-- Right: Redis sampling + pool -->
  <rect x="430" y="6" width="676" height="218" rx="12" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <text x="768" y="38" text-anchor="middle" font-size="20" font-weight="800" fill="#245077">Redis: Sample 5 random keys + Eviction Pool</text>
  <!-- Step 1 -->
  <rect x="450" y="58" width="204" height="144" rx="10" fill="#fff" stroke="#336791" stroke-width="2"/>
  <text x="552" y="86" text-anchor="middle" font-size="18" font-weight="800" fill="#245077">1. Sample 5 keys</text>
  <text x="552" y="114" text-anchor="middle" font-size="16" fill="#555">maxmemory-samples</text>
  <text x="552" y="148" text-anchor="middle" font-size="16" fill="#333" font-family="Menlo,monospace">12s · 412s · 8s</text>
  <text x="552" y="176" text-anchor="middle" font-size="16" fill="#333" font-family="Menlo,monospace">95s · 204s</text>
  <!-- Arrow 1->2 -->
  <line x1="658" y1="130" x2="692" y2="130" stroke="#336791" stroke-width="3" marker-end="url(#lrM)"/>
  <!-- Step 2 -->
  <rect x="698" y="58" width="194" height="144" rx="10" fill="#fff" stroke="#336791" stroke-width="2"/>
  <text x="795" y="86" text-anchor="middle" font-size="18" font-weight="800" fill="#245077">2. Eviction pool</text>
  <text x="795" y="114" text-anchor="middle" font-size="16" fill="#555">Redis 3.0+ memory</text>
  <text x="795" y="148" text-anchor="middle" font-size="16" font-weight="700" fill="#b85a2b">keeps best idle</text>
  <text x="795" y="176" text-anchor="middle" font-size="16" fill="#555">across rounds</text>
  <!-- Arrow 2->3 -->
  <line x1="896" y1="130" x2="930" y2="130" stroke="#336791" stroke-width="3" marker-end="url(#lrM)"/>
  <!-- Step 3 -->
  <rect x="936" y="58" width="152" height="144" rx="10" fill="#fff7ef" stroke="#e08a1e" stroke-width="2.5"/>
  <text x="1012" y="92" text-anchor="middle" font-size="18" font-weight="800" fill="#b85a2b">3. Evict best</text>
  <text x="1012" y="132" text-anchor="middle" font-size="18" font-weight="800" fill="#c0392b" font-family="Menlo,monospace">412s</text>
  <text x="1012" y="164" text-anchor="middle" font-size="16" fill="#555">repeat until</text>
  <text x="1012" y="186" text-anchor="middle" font-size="16" fill="#555">&lt; maxmemory</text>
</svg>`;

/* SVG 5 (Slide 12): Full-catalogue scan — LRU gets fooled, LFU protects hot keys. */
const lruVsLfuSvg = () => `<svg viewBox="0 0 1110 340" width="1110" height="340" font-family="Arial">
  <defs>
    <marker id="lfR" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#c0392b"/></marker>
    <marker id="lfG" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#2f7d4f"/></marker>
  </defs>
  <!-- Event Banner -->
  <rect x="6" y="4" width="1098" height="50" rx="10" fill="#fff3c4" stroke="#e08a1e" stroke-width="2.5"/>
  <text x="555" y="36" text-anchor="middle" font-size="19" font-weight="800" fill="#9a4a12">Scenario: A crawler or batch job scans 1,000,000 one-off pages (touched ONCE)</text>
  <!-- Left: LRU fooled -->
  <rect x="6" y="70" width="534" height="264" rx="14" fill="#fdf0ee" stroke="#c0392b" stroke-width="2.5"/>
  <text x="273" y="104" text-anchor="middle" font-size="22" font-weight="800" fill="#a52a1d">LRU (recency) — fooled!</text>
  <text x="273" y="130" text-anchor="middle" font-size="16" fill="#555">RAM fills with one-off scan pages (just touched):</text>
  <rect x="26" y="144" width="114" height="56" rx="8" fill="#fff" stroke="#888" stroke-width="2"/>
  <text x="83" y="168" text-anchor="middle" font-size="16" font-weight="700" fill="#444" font-family="Menlo,monospace">scan:991</text>
  <text x="83" y="190" text-anchor="middle" font-size="16" fill="#777">1 hit</text>
  <rect x="152" y="144" width="114" height="56" rx="8" fill="#fff" stroke="#888" stroke-width="2"/>
  <text x="209" y="168" text-anchor="middle" font-size="16" font-weight="700" fill="#444" font-family="Menlo,monospace">scan:992</text>
  <text x="209" y="190" text-anchor="middle" font-size="16" fill="#777">1 hit</text>
  <rect x="278" y="144" width="114" height="56" rx="8" fill="#fff" stroke="#888" stroke-width="2"/>
  <text x="335" y="168" text-anchor="middle" font-size="16" font-weight="700" fill="#444" font-family="Menlo,monospace">scan:993</text>
  <text x="335" y="190" text-anchor="middle" font-size="16" fill="#777">1 hit</text>
  <rect x="404" y="144" width="114" height="56" rx="8" fill="#fff" stroke="#888" stroke-width="2"/>
  <text x="461" y="168" text-anchor="middle" font-size="16" font-weight="700" fill="#444" font-family="Menlo,monospace">scan:994</text>
  <text x="461" y="190" text-anchor="middle" font-size="16" fill="#777">1 hit</text>
  <!-- Evicted hot keys -->
  <line x1="273" y1="204" x2="273" y2="236" stroke="#c0392b" stroke-width="3" marker-end="url(#lfR)"/>
  <rect x="46" y="244" width="454" height="44" rx="8" fill="#c0392b"/>
  <text x="273" y="272" text-anchor="middle" font-size="17" font-weight="800" fill="#fff">EVICTED: hot:home · hot:top (genuinely hot!)</text>
  <text x="273" y="318" text-anchor="middle" font-size="17" font-weight="700" fill="#a52a1d">One-off scan pollutes and wipes the cache</text>
  <!-- Right: LFU protected -->
  <rect x="570" y="70" width="534" height="264" rx="14" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="837" y="104" text-anchor="middle" font-size="22" font-weight="800" fill="#1f6b40">LFU (frequency) — protected!</text>
  <text x="837" y="130" text-anchor="middle" font-size="16" fill="#555">Hot keys keep high frequency counters and stay in RAM:</text>
  <rect x="590" y="144" width="114" height="56" rx="8" fill="#fff7ef" stroke="#e08a1e" stroke-width="2.5"/>
  <text x="647" y="168" text-anchor="middle" font-size="16" font-weight="700" fill="#b85a2b" font-family="Menlo,monospace">hot:home</text>
  <text x="647" y="190" text-anchor="middle" font-size="16" font-weight="700" fill="#1f6b40">freq: 42</text>
  <rect x="716" y="144" width="114" height="56" rx="8" fill="#fff7ef" stroke="#e08a1e" stroke-width="2.5"/>
  <text x="773" y="168" text-anchor="middle" font-size="16" font-weight="700" fill="#b85a2b" font-family="Menlo,monospace">hot:top</text>
  <text x="773" y="190" text-anchor="middle" font-size="16" font-weight="700" fill="#1f6b40">freq: 38</text>
  <rect x="842" y="144" width="114" height="56" rx="8" fill="#fff7ef" stroke="#e08a1e" stroke-width="2.5"/>
  <text x="899" y="168" text-anchor="middle" font-size="16" font-weight="700" fill="#b85a2b" font-family="Menlo,monospace">hot:nav</text>
  <text x="899" y="190" text-anchor="middle" font-size="16" font-weight="700" fill="#1f6b40">freq: 31</text>
  <rect x="968" y="144" width="114" height="56" rx="8" fill="#fff" stroke="#888" stroke-width="2"/>
  <text x="1025" y="168" text-anchor="middle" font-size="16" font-weight="700" fill="#444" font-family="Menlo,monospace">scan:994</text>
  <text x="1025" y="190" text-anchor="middle" font-size="16" fill="#777">freq: 5</text>
  <!-- Evicted scan keys -->
  <line x1="837" y1="204" x2="837" y2="236" stroke="#2f7d4f" stroke-width="3" marker-end="url(#lfG)"/>
  <rect x="610" y="244" width="454" height="44" rx="8" fill="#2f7d4f"/>
  <text x="837" y="272" text-anchor="middle" font-size="17" font-weight="800" fill="#fff">EVICTED: scan:991 · scan:992 (low freq)</text>
  <text x="837" y="318" text-anchor="middle" font-size="17" font-weight="700" fill="#1f6b40">Scan pages never build frequency — hot keys survive</text>
</svg>`;

/* SVG 6 (Slide 14): Production pitfall — eviction is blind on a shared allkeys-lru instance. */
const blindEvictionSvg = () => {
  const kcard = (x, key, role, idle, victim) =>
    `<rect x="${x}" y="66" width="242" height="162" rx="12" fill="${victim ? '#fff' : '#f1f9f4'}" stroke="${victim ? '#c0392b' : '#2f7d4f'}" stroke-width="2.5"/>` +
    `<text x="${x + 121}" y="100" text-anchor="middle" font-size="18" font-weight="800" fill="${victim ? '#a52a1d' : '#1f6b40'}" font-family="Menlo,monospace">${key}</text>` +
    `<text x="${x + 121}" y="130" text-anchor="middle" font-size="16" fill="#404040">${role}</text>` +
    `<text x="${x + 121}" y="160" text-anchor="middle" font-size="16" fill="#777">idle: ${idle}</text>` +
    `<rect x="${x + 26}" y="178" width="190" height="34" rx="7" fill="${victim ? '#c0392b' : '#2f7d4f'}"/>` +
    `<text x="${x + 121}" y="201" text-anchor="middle" font-size="16" font-weight="800" fill="#fff">${victim ? '✗ EVICTED SILENTLY' : '✓ Meant to evict'}</text>`;
  return `<svg viewBox="0 0 1110 310" width="1110" height="310" font-family="Arial">
    <rect x="6" y="6" width="1098" height="298" rx="14" fill="#fdf0ee" stroke="#c0392b" stroke-width="3" stroke-dasharray="10 6"/>
    <text x="555" y="42" text-anchor="middle" font-size="22" font-weight="800" fill="#a52a1d">One shared Redis instance · policy: allkeys-lru · RAM 100% FULL</text>
    ${kcard(26, 'cache:prod:9', 'Cache entry (disposable)', '18s', false)}
    ${kcard(294, 'stream:orders', 'Pending orders (8.5)', '310s', true)}
    ${kcard(562, 'sess:user:42', 'Live user session', '420s', true)}
    ${kcard(830, 'lock:pay:7', 'Held lock (Lesson 7.5)', '95s', true)}
    <rect x="26" y="246" width="1058" height="42" rx="8" fill="#404040"/>
    <text x="555" y="273" text-anchor="middle" font-size="18" font-weight="700" fill="#fff">No error · No log line · Nothing links missing orders to memory pressure 2 hours earlier</text>
  </svg>`;
};

/* SVG 7 (Slide 15): Two ways out — separate instances vs volatile-lru with strict TTL discipline. */
const twoWaysSvg = () => `<svg viewBox="0 0 1110 248" width="1110" height="248" font-family="Arial">
  <!-- Option 1: Separate instances -->
  <rect x="6" y="6" width="538" height="236" rx="14" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="3"/>
  <text x="275" y="38" text-anchor="middle" font-size="20" font-weight="800" fill="#1f6b40">Way 1: Separate instances (honest answer)</text>
  <rect x="26" y="56" width="236" height="166" rx="10" fill="#fff" stroke="#336791" stroke-width="2.5"/>
  <text x="144" y="88" text-anchor="middle" font-size="20" font-weight="800" fill="#245077">Cache Redis</text>
  <text x="144" y="120" text-anchor="middle" font-size="16" font-weight="700" fill="#336791" font-family="Menlo,monospace">allkeys-lru / lfu</text>
  <text x="144" y="156" text-anchor="middle" font-size="16" fill="#555">Allowed to lose data</text>
  <text x="144" y="188" text-anchor="middle" font-size="16" fill="#777">cache:* keys only</text>
  <rect x="288" y="56" width="236" height="166" rx="10" fill="#fff" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="406" y="88" text-anchor="middle" font-size="20" font-weight="800" fill="#1f6b40">Data Redis</text>
  <text x="406" y="120" text-anchor="middle" font-size="16" font-weight="700" fill="#c0392b" font-family="Menlo,monospace">noeviction</text>
  <text x="406" y="156" text-anchor="middle" font-size="16" fill="#555">+ alert on used_memory</text>
  <text x="406" y="188" text-anchor="middle" font-size="16" fill="#777">locks · queues · sessions</text>
  <!-- Option 2: Shared + volatile-lru -->
  <rect x="566" y="6" width="538" height="236" rx="14" fill="#fff7ef" stroke="#e08a1e" stroke-width="3"/>
  <text x="835" y="38" text-anchor="middle" font-size="20" font-weight="800" fill="#b85a2b">Way 2: Shared + volatile-lru (strict TTLs)</text>
  <rect x="590" y="56" width="490" height="74" rx="10" fill="#fff" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="610" y="88" font-size="18" font-weight="800" fill="#1f6b40">locks · queues · sessions</text>
  <text x="1062" y="88" text-anchor="end" font-size="16" font-weight="800" fill="#1f6b40">NO TTL</text>
  <text x="610" y="116" font-size="16" fill="#555">Untouchable by volatile-* eviction</text>
  <rect x="590" y="146" width="490" height="74" rx="10" fill="#fff" stroke="#e08a1e" stroke-width="2.5" stroke-dasharray="7 4"/>
  <text x="610" y="178" font-size="18" font-weight="800" fill="#b85a2b">cache:* keys</text>
  <text x="1062" y="178" text-anchor="end" font-size="16" font-weight="800" fill="#b85a2b">MUST have EX</text>
  <text x="610" y="206" font-size="16" fill="#555">Only eviction candidates — alert on missing/extra TTLs</text>
</svg>`;

/* SVG 8 (Slide 16): 5-second decision tree for choosing a maxmemory-policy. */
const decisionTreeSvg = () => `<svg viewBox="0 0 1110 336" width="1110" height="336" font-family="Arial">
  <defs><marker id="dtM" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#b85a2b"/></marker></defs>
  <!-- Root -->
  <rect x="8" y="118" width="228" height="96" rx="12" fill="#fffaf5" stroke="#b85a2b" stroke-width="3"/>
  <text x="122" y="158" text-anchor="middle" font-size="22" font-weight="800" fill="#b85a2b">Can Redis</text>
  <text x="122" y="188" text-anchor="middle" font-size="22" font-weight="800" fill="#b85a2b">evict keys?</text>
  <!-- Arrows -->
  <path d="M238,144 L306,56" stroke="#b85a2b" stroke-width="3" marker-end="url(#dtM)"/>
  <path d="M238,166 L306,166" stroke="#b85a2b" stroke-width="3" marker-end="url(#dtM)"/>
  <path d="M238,188 L306,276" stroke="#b85a2b" stroke-width="3" marker-end="url(#dtM)"/>
  <!-- Branch 1 -->
  <rect x="314" y="14" width="376" height="84" rx="10" fill="#fdf0ee" stroke="#c0392b" stroke-width="3"/>
  <text x="502" y="48" text-anchor="middle" font-size="22" font-weight="800" fill="#a52a1d">noeviction</text>
  <text x="502" y="78" text-anchor="middle" font-size="17" fill="#555">No — every key matters</text>
  <text x="716" y="46" font-size="19" font-weight="800" fill="#a52a1d">queues, locks, sessions, DB</text>
  <text x="716" y="76" font-size="17" fill="#555">pair with used_memory alert</text>
  <!-- Branch 2 -->
  <rect x="314" y="124" width="376" height="84" rx="10" fill="#fff7ef" stroke="#e08a1e" stroke-width="3"/>
  <text x="502" y="158" text-anchor="middle" font-size="21" font-weight="800" fill="#b85a2b">volatile-lru / lfu / ttl</text>
  <text x="502" y="188" text-anchor="middle" font-size="17" fill="#555">Only cache keys (mixed box)</text>
  <text x="716" y="156" font-size="19" font-weight="800" fill="#b85a2b">cache (TTL) + data (no TTL)</text>
  <text x="716" y="186" font-size="17" fill="#555">volatile-ttl drops soonest expiry</text>
  <!-- Branch 3 -->
  <rect x="314" y="234" width="376" height="84" rx="10" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="3"/>
  <text x="502" y="268" text-anchor="middle" font-size="21" font-weight="800" fill="#1f6b40">allkeys-lru / lfu / random</text>
  <text x="502" y="298" text-anchor="middle" font-size="17" fill="#555">Yes — pure cache instance</text>
  <text x="716" y="266" font-size="19" font-weight="800" fill="#1f6b40">LRU default · LFU for scans</text>
  <text x="716" y="296" font-size="17" fill="#555">random only for uniform access</text>
</svg>`;

/* Reusable crisp SVG icons (24x24, single accent stroke). */
const icoGauge = iconSvg('<path d="M12 14l4-4"/><path d="M3.34 19a10 10 0 1 1 17.32 0"/>', '#336791');
const icoPool = iconSvg('<rect x="3" y="4" width="18" height="6" rx="2"/><rect x="3" y="14" width="18" height="6" rx="2"/>', '#2f7d4f');
const icoScale = iconSvg('<path d="M12 3v18"/><path d="M5 7l14 0"/><path d="M5 7l-2 7h4l-2-7z"/><path d="M19 7l-2 7h4l-2-7z"/>', '#b85a2b');
const icoChart = iconSvg('<path d="M3 3v18h18"/><path d="M7 15c2-6 6-9 12-10"/>', '#336791');
const icoSprout = iconSvg('<path d="M12 22v-9"/><path d="M12 13c0-4 3-7 7-7 0 4-3 7-7 7z"/><path d="M12 15c0-3-2.5-6-6-6 0 3.5 2.5 6 6 6z"/>', '#2f7d4f');
const icoClock = iconSvg('<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>', '#b85a2b');
const icoWarn = iconSvg('<path d="M10.3 3.9L1.8 18a2 2 0 0 0 1.7 3h17a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0z"/><path d="M12 9v4"/><path d="M12 17h.01"/>', '#c0392b');
const icoShield = iconSvg('<path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/>', '#2f7d4f');

export const slides = lamDeck({ chuong: 'Chapter 9 — Memory', bai: '9.2' }, [
  /* 1. Cover */
  {
    cover: true,
    t: 'maxmemory and the<br>eight eviction policies',
    sub: 'What happens when Redis runs out of RAM —<br>and how to pick the right policy without losing data.',
  },

  /* 2. Learning goals */
  {
    t: 'What you will get from this lesson',
    to: true,
    body: `
<ul>
<li>What happens when Redis hits ${c('maxmemory')} — and why the default ${c('noeviction')} fails <b>writes</b> while <b>reads</b> keep working</li>
<li>All <b>eight eviction policies</b> grouped into three clear families</li>
<li>How <b>approximate LRU</b> works (${c('OBJECT IDLETIME')}, ${c('maxmemory-samples')}, eviction pool) — and its write-path latency</li>
<li>How <b>LFU</b> works (${c('OBJECT FREQ')}, 8-bit log counter, ${c('lfu-decay-time')}) — and when it beats LRU</li>
<li>The <b>shared-instance landmine</b>, and a 5-second rule to pick the right policy</li>
</ul>
${box('One setting, two opposite goals', 'Fail writes instead of losing data (database) — or drop cold keys instead of failing writes (cache). Both are sometimes right.', 'lam')}`,
  },

  /* 3. Everyday analogy FIRST */
  {
    t: 'Everyday example first: a full storage room',
    body: `
${storageRoom()}
<p style="font-size:21px;margin:0">Sooner or later Redis hits <b>${c('maxmemory')}</b>. A single setting — <b>${c('maxmemory-policy')}</b> — decides which of those three rules runs next.</p>
${two(
  box('Database mindset', 'Refuse new writes — never silently delete data you promised to keep.', 'lam'),
  box('Cache mindset', 'Evict the coldest key — a cache miss is cheaper than a broken request.', 'xanh'),
)}`,
  },

  /* 4. Reaching the limit (real commands + output) */
  {
    t: 'Reaching maxmemory: the default is noeviction',
    body: `
${runRedis(
  `redis-cli CONFIG SET maxmemory 100mb
redis-cli CONFIG GET maxmemory-policy
python3 -c "
for i in range(400_000): print(f'SET big:{i} {\\"x\\"*300}')
" | redis-cli --pipe 2>&1 | tail -3
redis-cli SET onemore x
redis-cli INFO stats | grep evicted_keys
redis-cli DBSIZE`,
  `OK
1) "maxmemory-policy"
2) "noeviction"
errors: 118422, replies: 400000
(error) OOM command not allowed when used memory > 'maxmemory'.
evicted_keys:0
(integer) 281578`,
  { hl: [1, 2, 6], hlOut: [3, 5, 6] },
)}
${box('400,000 writes sent → 281,578 stored · 118,422 rejected · 0 evicted', `Under the default ${c('noeviction')}, Redis deletes nothing and refuses every new write with ${c('OOM')}.`, 'do2')}`,
  },

  /* 5. The noeviction asymmetry */
  {
    t: 'The noeviction asymmetry: writes fail, reads work',
    body: `
${asymmetrySvg()}
<p style="font-size:21px;margin:0">That <b>asymmetry</b> makes outages confusing: the site half-works, reads look fine, and every write path throws exceptions.</p>
${two(
  box('Right for Redis-as-a-database', `Silent data loss is worse than failing writes. Pair ${c('noeviction')} with a ${c('used_memory')} alert — by OOM you are already down.`, 'xanh'),
  box('Wrong for Redis-as-a-cache', `In a cache you would much rather drop the coldest key than reject writes and break user requests — switch to ${c('allkeys-lru')} or ${c('allkeys-lfu')}.`, 'do2'),
)}`,
  },

  /* 6. All eight policies table */
  {
    t: 'The eight eviction policies at a glance',
    body: `
${bang(
  ['Policy', 'Candidate keys', 'Eviction rule', 'Best fit'],
  [
    [c('noeviction') + ' (default)', 'None', 'Refuse writes (OOM); reads work', 'Queue, sessions, source of truth'],
    [c('allkeys-lru'), 'Every key (TTL or not)', 'Least recently used first', 'Standard cache setting'],
    [c('allkeys-lfu'), 'Every key (TTL or not)', 'Least frequently used first', 'Hot keys + long one-hit tail'],
    [c('allkeys-random'), 'Every key (TTL or not)', 'Random key', 'Uniform access (rare, cheapest)'],
    [c('volatile-lru'), 'Only keys with a TTL', 'Least recently used (TTL keys)', 'Mixed cache + durable keys'],
    [c('volatile-lfu'), 'Only keys with a TTL', 'Least frequently used (TTL keys)', 'Mixed instance + scan tail'],
    [c('volatile-random'), 'Only keys with a TTL', 'Random key (TTL keys)', 'Mixed instance, uniform cache'],
    [c('volatile-ttl'), 'Only keys with a TTL', 'Shortest remaining TTL first', 'Drop what expires soonest'],
  ],
  { co: 18, crit: true, hl: [0] },
)}
${box('Easy to remember: 1 + 3 + 4 = 8', `1 refusal (${c('noeviction')}) · 3 ${c('allkeys-*')} (LRU, LFU, random) · 4 ${c('volatile-*')} (LRU, LFU, random, plus ${c('ttl')}).`, 'lam')}`,
  },

  /* 7. Three policy families visual */
  {
    t: 'Three policy families: what each one targets',
    body: `
${scopeSvg()}
${box('Mixing cache and non-cache in one instance', `Give cache keys a TTL and use ${c('volatile-*')}: cache entries become the only eviction candidates while queues and sessions stay untouchable. ${c('volatile-ttl')} evicts whatever expires soonest.`, 'lam')}`,
  },

  /* 8. Switching policies live (real commands + output) */
  {
    t: 'Switching live: allkeys-lru vs volatile-lru',
    body: `
${runRedis(
  `redis-cli CONFIG SET maxmemory-policy allkeys-lru
redis-cli SET onemore x
redis-cli INFO stats | grep evicted_keys
redis-cli DBSIZE
redis-cli CONFIG SET maxmemory-policy volatile-lru
redis-cli SET yetanother x            # no TTLs anywhere → OOM again`,
  `OK
OK
evicted_keys:38
(integer) 281541
OK
(error) OOM command not allowed when used memory > 'maxmemory'.`,
  { hl: [1, 5, 6], hlOut: [3, 4, 6] },
)}
${two(
  box('allkeys-lru made room', `Evicted <b>38 keys</b>; ${c('DBSIZE')} dropped from 281,578 to 281,541 and the write succeeded.`, 'xanh'),
  box('volatile-lru failed with OOM', 'Zero keys carried a TTL, so Redis found <b>no eligible candidates</b> and refused the write.', 'do2'),
)}`,
  },

  /* 9. The volatile trap */
  {
    t: 'The volatile trap: silent degrade to noeviction',
    body: `
${flow(
  [
    { t: 'Write arrives', s: 'SET yetanother x', mau: '#336791' },
    { t: 'RAM &gt; maxmemory', s: 'eviction triggered', mau: '#e08a1e' },
    { t: 'Scan TTL keys', s: '0 eligible found', mau: '#b85a2b' },
    { t: 'Refuse write', s: 'OOM = noeviction', mau: '#c0392b' },
  ],
  { h: 136, fs: 21 },
)}
<p style="font-size:21px;margin:0">An instance set to <b>${c('volatile-lru')}</b> looks safe in config — until the day it hits ${c('maxmemory')} and hard-fails because somebody forgot the TTLs.</p>
${vsd(
  `<p style="font-size:19px;margin:0">Cache keys written with plain ${c('SET k v')} (no ${c('EX')}). Everything looks fine while memory stays below the cap.</p><p style="font-size:19px;margin:8px 0 0">The day RAM fills, <b>every</b> ${c('volatile-*')} policy behaves identically to ${c('noeviction')} → sudden OOM outage.</p>`,
  `<p style="font-size:19px;margin:0">For a pure cache: pick <b>${c('allkeys-lru')}</b> or <b>${c('allkeys-lfu')}</b> — eviction works even if a key lacks a TTL.</p><p style="font-size:19px;margin:8px 0 0">If using ${c('volatile-*')}: enforce ${c('EX')} on every cache write and alert when cache keys lack a TTL.</p>`,
  '✗ Forgotten TTLs under volatile-*',
  '✓ Safe configuration',
)}`,
  },

  /* 10. Approximate LRU */
  {
    t: 'LRU is approximate — and that is on purpose',
    body: `
${approxLruSvg()}
${icards(
  [
    [icoGauge, '5 samples ≈ true LRU', 'Redis docs show 5 samples is visually near-perfect for cache workloads; 10 is nearly indistinguishable from exact LRU.'],
    [icoPool, 'Pool carries over (3.0+)', 'The eviction pool remembers good candidates across rounds — raising samples from 5 to 10 helps far less than expected.'],
    [icoScale, 'Deliberate CPU trade', 'Default 5 is an intentional accuracy/CPU balance, not a flaw. Raise ' + c('maxmemory-samples') + ' only after measuring.'],
  ],
  3,
  { fs: 18 },
)}`,
  },

  /* 11. Inspecting LRU & write-path latency */
  {
    t: 'Inspecting LRU and the write-path latency trap',
    body: `
${runRedis(
  `redis-cli CONFIG GET maxmemory-samples
redis-cli CONFIG SET maxmemory-policy allkeys-lru
redis-cli OBJECT IDLETIME big:1
redis-cli GET big:1 >/dev/null
redis-cli OBJECT IDLETIME big:1
redis-cli CONFIG SET maxmemory-samples 10      # more accurate, more CPU`,
  `1) "maxmemory-samples"
2) "5"
(integer) 412
(integer) 0
OK`,
  { hl: [3, 4, 5], hlOut: [2, 3, 4] },
)}
${two(
  box('OBJECT IDLETIME shows the clock', 'Seconds since last access (under LRU). Reading it does <b>not</b> count as an access — safe for live diagnosis.', 'lam'),
  box('Eviction runs inline on the write path', `Checked before each command on Redis’s single thread (Lesson 1.1). Freeing 200 MB of large objects stalls ${c('--latency')} with no slow command to blame (Lesson 6.5).`, 'do2'),
)}`,
  },

  /* 12. LFU: when recent is the wrong question */
  {
    t: 'LFU: when "recent" is the wrong question',
    body: `
${lruVsLfuSvg()}
${box('When switching to LFU pays real money', `Choose ${c('allkeys-lfu')} (or ${c('volatile-lfu')}) when a few keys stay hot forever while crawlers, batch jobs, or one-off report URLs sweep a long tail.`, 'xanh')}`,
  },

  /* 13. LFU counter mechanics (real commands + output + icards) */
  {
    t: 'How Redis tracks frequency: 8-bit log counter',
    body: `
${two(
  redisCli(
    `redis-cli CONFIG SET maxmemory-policy allkeys-lfu
redis-cli CONFIG GET lfu-log-factor lfu-decay-time
redis-cli SET hot v >/dev/null
for i in $(seq 1 200); do redis-cli GET hot >/dev/null; done
redis-cli OBJECT FREQ hot
redis-cli SET cold v >/dev/null
redis-cli OBJECT FREQ cold`,
    { sm: true, hl: [1, 4, 5, 7] },
  ),
  term(
    `OK
1) "lfu-log-factor"
2) "10"
3) "lfu-decay-time"
4) "1"
(integer) 10
(integer) 5`,
    { sm: true, hl: [3, 5, 6, 7] },
  ),
  'r64',
)}
${icards(
  [
    [icoChart, 'Logarithmic 8-bit (0–255)', `200 hits gave about <b>10</b>, not 200. ${c('lfu-log-factor')} 10 bumps probabilistically so 10k and 1M hits rank close.`],
    [icoSprout, 'New keys start at 5, not 0', `A grace period so brand-new keys (${c('cold')} → <b>5</b>) are not evicted immediately; decays down if untouched.`],
    [icoClock, 'lfu-decay-time forgets', 'Default <b>1 minute</b> per decrement. Yesterday’s hot key fades over time so ranking tracks the present.'],
  ],
  3,
  { fs: 18 },
)}
${box('Decay + live inspection', `Without decay, a key hot last Tuesday would stay protected forever — Redis takes 1 off the counter every ${c('lfu-decay-time')} minute. Use ${c('OBJECT FREQ')} (LFU) or ${c('OBJECT IDLETIME')} (LRU) to inspect any key.`, 'lam')}`,
  },

  /* 14. Production pitfall: eviction is blind */
  {
    t: 'Production pitfall: eviction is blind',
    body: `
${blindEvictionSvg()}
${box('The most common Redis landmine', `Eviction does not know what a key is <i>for</i>. A held distributed lock and an unprocessed order stream look <b>idle</b> — so ${c('allkeys-lru')} deletes them silently as readily as a cache entry.`, 'do2')}`,
  },

  /* 15. Two ways out */
  {
    t: 'Two ways out: separate instances or strict TTLs',
    body: `
${twoWaysSvg()}
${two(
  box('Separate instances (recommended)', `Cache runs ${c('allkeys-lru')} (allowed to lose data); data runs ${c('noeviction')} (never evicts). Zero chance a forgotten ${c('EX')} wipes orders.`, 'xanh'),
  box('Shared + volatile-lru (fragile discipline)', `One forgotten ${c('EX')} breaks the boundary — add an alert whenever a non-cache prefix gets a TTL or a cache key loses one.`, ''),
)}`,
  },

  /* 16. Choosing a policy — 5-second decision guide */
  {
    t: 'Choosing a policy: 5-second decision guide',
    body: `
${decisionTreeSvg()}
${box('Rule of thumb', `Pure cache → ${c('allkeys-lru')} (switch to ${c('allkeys-lfu')} if crawlers or batch scans pollute hot keys). Critical data → ${c('noeviction')} on its own instance + ${c('used_memory')} alert.`, 'xanh')}`,
  },

  /* 17. Exercise */
  {
    t: 'Exercise: pick the policy & predict the failure',
    body: `
<p style="font-size:21px;margin:0">Choose the right policy for workloads 1–4, then predict scenario 5:</p>
${bang(
  ['#', 'Workload or failure scenario'],
  [
    ['1', 'Product-page cache swept every night by a full-catalogue crawler'],
    ['2', 'Redis Stream of unprocessed orders + distributed payment locks'],
    ['3', 'Single shared instance holding sessions (no TTL) and API cache (with TTL)'],
    ['4', 'Cache with completely uniform random access across all keys'],
    ['5', `Policy is ${c('volatile-lru')}, RAM is 100% full, zero keys have a TTL — what happens on ${c('SET')}?`],
  ],
  { co: 19, crit: true },
)}
${box('Answers', `<b>1)</b> ${c('allkeys-lfu')} (resists one-off scans). <b>2)</b> ${c('noeviction')} + ${c('used_memory')} alert. <b>3)</b> ${c('volatile-lru')} (better: separate instances). <b>4)</b> ${c('allkeys-random')} (lowest CPU for uniform access). <b>5)</b> ${c('(error) OOM')} — with no TTLs, ${c('volatile-lru')} degrades to ${c('noeviction')}.`, 'xanh')}`,
  },

  /* 18. Check yourself */
  {
    t: 'Check yourself',
    to: true,
    giua: true,
    body: `
<ol>
<li>Under the default ${c('noeviction')}, what happens to ${c('SET')} vs ${c('GET')} when RAM exceeds ${c('maxmemory')} — and why is that confusing?</li>
<li>Under ${c('allkeys-lfu')}, why did 200 hits give ${c('OBJECT FREQ')} ≈ 10 while a brand-new key started at 5?</li>
<li>Why is running ${c('allkeys-lru')} on a shared instance (cache + locks + queues) dangerous?</li>
</ol>
${box('Answers', `<b>1)</b> Writes fail with ${c('OOM')} while reads keep working — the site half-works. <b>2)</b> LFU uses an 8-bit logarithmic counter (saturates ~255) and starts new keys at 5 as a grace period so they are not evicted immediately. <b>3)</b> Eviction is blind to purpose; held locks and pending jobs look idle and are deleted with no error or log.`, 'xanh')}`,
  },

  /* 19. Summary */
  {
    t: 'Summary',
    body: `
${icards(
  [
    [icoWarn, 'Default noeviction is asymmetric', `Fails writes (${c('OOM')}) while reads keep working — right for a database (alert on ${c('used_memory')}), wrong for a cache.`],
    [icoClock, 'volatile-* can silently degrade', `With zero TTL keys, every ${c('volatile-*')} policy acts like ${c('noeviction')} and hard-fails writes on full RAM.`],
    [icoChart, 'Approx LRU vs logarithmic LFU', `5-sample LRU + pool is fast (evicts inline on writes); pick LFU when scans or crawlers pollute hot keys.`],
    [icoShield, 'Eviction is blind to purpose', `Never mix locks, queues, or sessions with cache under ${c('allkeys-lru')} — separate instances, or enforce TTL-only cache with ${c('volatile-*')}.`],
  ],
  2,
  { fs: 19 },
)}
${box('Practice & connected lesson', 'Practice on <b>cuongthai.com/code-lab</b>: fill an instance under four policies and compare what survives. Connected lesson: <b>Node.js 12.6</b> — Running Redis: the commands that freeze everything.', 'lam')}`,
  },
]);
