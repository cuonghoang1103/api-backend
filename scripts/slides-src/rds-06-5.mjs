/**
 * rds-06-5 — Redis · Chapter 6 · Lesson 6.5 "Measuring a cache: is it even helping?"
 * Source: content/courses/redis › rd-6-5-do-bo-dem (Redis 8 real outputs).
 */
import { lamDeck, redisCli, js, term, runRedis, bang, two, three, cot, box, steps, icards, iconSvg, flow, vsd, c } from './_rds-chung.mjs';

export const deck = {
  key: 'rds-06-5',
  code: 'RDS 6.5',
  title: 'Measuring a cache: is it even helping?',
  sub: 'INFO stats · work avoided · per-cache metrics · SLOWLOG · alerts',
};

/* SVG 1: Everyday analogy — desk pen (99%) vs on-site spare parts (60%). */
const analogySvg = () => `<svg viewBox="0 0 1110 278" width="1110" height="278" font-family="Arial">
  <rect x="8" y="8" width="516" height="262" rx="14" fill="#fdf0ee" stroke="#c0392b" stroke-width="2.5"/>
  <text x="266" y="42" text-anchor="middle" font-size="22" font-weight="800" fill="#a52a1d">Desk drawer pen — 99% hit rate</text>
  <text x="266" y="72" text-anchor="middle" font-size="18" fill="#555">Skips a 2-second walk · 100 times/day</text>
  <rect x="44" y="96" width="444" height="72" rx="10" fill="#fff" stroke="#e3a59c" stroke-width="2"/>
  <text x="64" y="124" font-size="17" font-weight="700" fill="#555">Time saved per day:</text>
  <rect x="64" y="136" width="26" height="20" rx="4" fill="#c0392b"/>
  <text x="102" y="152" font-size="18" font-weight="800" fill="#a52a1d">3.3 minutes / day</text>
  <text x="266" y="206" text-anchor="middle" font-size="19" font-weight="700" fill="#a52a1d">Impressive percentage, tiny payoff</text>
  <text x="266" y="236" text-anchor="middle" font-size="17" fill="#666">You still pay to keep the drawer stocked</text>

  <circle cx="555" cy="139" r="24" fill="#fff7ef" stroke="#e08a1e" stroke-width="3"/>
  <text x="555" y="146" text-anchor="middle" font-size="18" font-weight="800" fill="#b85a2b">VS</text>

  <rect x="586" y="8" width="516" height="262" rx="14" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="844" y="42" text-anchor="middle" font-size="22" font-weight="800" fill="#1f6b40">On-site spare parts — 60% hit rate</text>
  <text x="844" y="72" text-anchor="middle" font-size="18" fill="#555">Skips a 15-min warehouse drive · 40 times/day</text>
  <rect x="622" y="96" width="444" height="72" rx="10" fill="#fff" stroke="#9fd0b2" stroke-width="2"/>
  <text x="642" y="124" font-size="17" font-weight="700" fill="#555">Time saved per day:</text>
  <rect x="642" y="136" width="260" height="20" rx="4" fill="#2f7d4f"/>
  <text x="914" y="152" font-size="18" font-weight="800" fill="#1f6b40">6 hours / day</text>
  <text x="844" y="206" text-anchor="middle" font-size="19" font-weight="700" fill="#1f6b40">Looks worse on paper — saves the day</text>
  <text x="844" y="236" text-anchor="middle" font-size="17" fill="#666">Each hit avoids a massive trip</text>
</svg>`;

/* SVG 2: Two blind spots in Redis INFO counters. */
const blindSpotsSvg = () => `<svg viewBox="0 0 1110 336" width="1110" height="336" font-family="Arial">
  <defs>
    <marker id="arB" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#336791"/></marker>
    <marker id="arBR" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#c0392b"/></marker>
  </defs>
  <rect x="8" y="8" width="526" height="320" rx="14" fill="#fffaf5" stroke="#e08a1e" stroke-width="2.5"/>
  <text x="271" y="42" text-anchor="middle" font-size="21" font-weight="800" fill="#b85a2b">1 · Cumulative since server boot</text>
  <rect x="34" y="64" width="356" height="52" rx="6" fill="#eef4fa" stroke="#336791" stroke-width="2"/>
  <text x="212" y="96" text-anchor="middle" font-size="18" font-weight="700" fill="#245077">Past 30 days: 96% hit</text>
  <rect x="394" y="64" width="114" height="52" rx="6" fill="#fdf0ee" stroke="#c0392b" stroke-width="2"/>
  <text x="451" y="96" text-anchor="middle" font-size="17" font-weight="800" fill="#a52a1d">Now: 20%</text>
  <text x="271" y="148" text-anchor="middle" font-size="18" fill="#555">One INFO read = lifetime avg (95.6%)</text>
  <text x="271" y="174" text-anchor="middle" font-size="18" font-weight="700" fill="#a52a1d">Recent drop is invisible in the total!</text>
  <rect x="34" y="196" width="474" height="112" rx="10" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2"/>
  <text x="271" y="228" text-anchor="middle" font-size="19" font-weight="800" fill="#1f6b40">Fix: sample twice and subtract</text>
  <text x="271" y="262" text-anchor="middle" font-size="19" font-weight="700" fill="#262626" font-family="Menlo,monospace">Δhits / (Δhits + Δmisses)</text>
  <text x="271" y="292" text-anchor="middle" font-size="17" fill="#555">Shows what is happening right now</text>

  <rect x="556" y="8" width="546" height="320" rx="14" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <text x="829" y="42" text-anchor="middle" font-size="21" font-weight="800" fill="#245077">2 · Instance-wide (all caches mixed)</text>
  <rect x="578" y="64" width="236" height="58" rx="10" fill="#fff" stroke="#2f7d4f" stroke-width="2"/>
  <text x="696" y="90" text-anchor="middle" font-size="18" font-weight="800" fill="#1f6b40" font-family="Menlo,monospace">session:*</text>
  <text x="696" y="112" text-anchor="middle" font-size="16" fill="#555">huge traffic · ~99% hit</text>

  <rect x="578" y="136" width="236" height="58" rx="10" fill="#fff" stroke="#336791" stroke-width="2"/>
  <text x="696" y="162" text-anchor="middle" font-size="18" font-weight="800" fill="#245077" font-family="Menlo,monospace">ratelimit:*</text>
  <text x="696" y="184" text-anchor="middle" font-size="16" fill="#555">steady traffic · ~95% hit</text>

  <rect x="578" y="208" width="236" height="58" rx="10" fill="#fdf0ee" stroke="#c0392b" stroke-width="2.5"/>
  <text x="696" y="234" text-anchor="middle" font-size="18" font-weight="800" fill="#a52a1d" font-family="Menlo,monospace">product:*</text>
  <text x="696" y="256" text-anchor="middle" font-size="16" font-weight="700" fill="#a52a1d">broken · only 20% hit!</text>

  <line x1="816" y1="93" x2="884" y2="152" stroke="#336791" stroke-width="2.5" marker-end="url(#arB)"/>
  <line x1="816" y1="165" x2="884" y2="165" stroke="#336791" stroke-width="2.5" marker-end="url(#arB)"/>
  <line x1="816" y1="237" x2="884" y2="178" stroke="#c0392b" stroke-width="2.5" marker-end="url(#arBR)"/>

  <rect x="890" y="106" width="192" height="122" rx="12" fill="#fff7ef" stroke="#e08a1e" stroke-width="3"/>
  <text x="986" y="136" text-anchor="middle" font-size="17" font-weight="700" fill="#666">INFO stats</text>
  <text x="986" y="180" text-anchor="middle" font-size="36" font-weight="800" fill="#b85a2b">95.6%</text>
  <text x="986" y="210" text-anchor="middle" font-size="17" font-weight="700" fill="#1f6b40">"looks healthy"</text>
  <text x="829" y="306" text-anchor="middle" font-size="18" font-weight="700" fill="#a52a1d">Sessions hide a 20% product cache</text>
</svg>`;

/* SVG 3: 99% useless cache vs 60% essential cache — exact numbers from web lesson. */
const ratioLiesSvg = () => `<svg viewBox="0 0 1110 332" width="1110" height="332" font-family="Arial">
  <rect x="8" y="8" width="1094" height="148" rx="14" fill="#fdf0ee" stroke="#c0392b" stroke-width="2.5"/>
  <rect x="24" y="24" width="144" height="116" rx="12" fill="#fff" stroke="#c0392b" stroke-width="2"/>
  <text x="96" y="86" text-anchor="middle" font-size="42" font-weight="800" fill="#c0392b">99%</text>
  <text x="96" y="118" text-anchor="middle" font-size="17" font-weight="700" fill="#666">hit ratio</text>
  <text x="192" y="48" font-size="22" font-weight="800" fill="#a52a1d">Useless cache — you cached a 0.4 ms query</text>
  <text x="192" y="82" font-size="19" fill="#333" font-family="Menlo,monospace">1,000,000 hits/day × 0.4 ms = 400 sec / day</text>
  <rect x="192" y="102" width="16" height="24" rx="4" fill="#c0392b"/>
  <text x="220" y="121" font-size="18" font-weight="700" fill="#a52a1d">6.7 min/day on a DB that was never slow → DELETE IT</text>

  <rect x="8" y="176" width="1094" height="148" rx="14" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <rect x="24" y="192" width="144" height="116" rx="12" fill="#fff" stroke="#2f7d4f" stroke-width="2"/>
  <text x="96" y="254" text-anchor="middle" font-size="42" font-weight="800" fill="#1f6b40">60%</text>
  <text x="96" y="286" text-anchor="middle" font-size="17" font-weight="700" fill="#666">hit ratio</text>
  <text x="192" y="216" font-size="22" font-weight="800" fill="#1f6b40">Essential cache — you cached a 900 ms aggregate</text>
  <text x="192" y="250" font-size="19" fill="#333" font-family="Menlo,monospace">600,000 hits/day × 900 ms = 150 hours / day</text>
  <rect x="192" y="270" width="530" height="24" rx="4" fill="#2f7d4f"/>
  <text x="736" y="289" font-size="18" font-weight="800" fill="#1f6b40">1,350× more DB work saved → KEEP IT</text>
</svg>`;

/* SVG 4: Three miss-rate shapes (falling · flat · rising). */
const missShapesSvg = () => {
  const card = (x, title, col, bg, pathD, tag) => `
    <rect x="${x}" y="6" width="352" height="202" rx="12" fill="${bg}" stroke="${col}" stroke-width="2.5"/>
    <text x="${x + 176}" y="34" text-anchor="middle" font-size="20" font-weight="800" fill="${col}">${title}</text>
    <line x1="${x + 42}" y1="148" x2="${x + 322}" y2="148" stroke="#666" stroke-width="2"/>
    <line x1="${x + 42}" y1="148" x2="${x + 42}" y2="48" stroke="#666" stroke-width="2"/>
    <text x="${x + 50}" y="62" font-size="16" fill="#666">miss %</text>
    <text x="${x + 258}" y="168" font-size="16" fill="#666">traffic →</text>
    <path d="${pathD}" fill="none" stroke="${col}" stroke-width="4.5" stroke-linecap="round"/>
    <text x="${x + 176}" y="194" text-anchor="middle" font-size="17" font-weight="700" fill="#262626">${tag}</text>`;
  return `<svg viewBox="0 0 1110 214" width="1110" height="214" font-family="Arial">` +
    card(8, '1 · Falling', '#1f6b40', '#f1f9f4', 'M64,80 C126,96 196,129 318,139', 'Healthy cold start') +
    card(379, '2 · Flat', '#b85a2b', '#fff7ef', 'M435,98 Q505,94 565,100 T688,97', 'RAM too small / TTL too short') +
    card(750, '3 · Rising', '#c0392b', '#fdf0ee', 'M806,136 C875,130 945,94 1058,60', 'Penetration (missing keys)') +
    `</svg>`;
};

/* SVG 5: Single-threaded event loop queue stall (215 ms KEYS blocking fast GET/PING). */
const eventLoopSvg = () => `<svg viewBox="0 0 1110 314" width="1110" height="314" font-family="Arial">
  <defs>
    <marker id="arR" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#c0392b"/></marker>
    <marker id="arO" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#b85a2b"/></marker>
  </defs>
  <text x="555" y="28" text-anchor="middle" font-size="20" font-weight="800" fill="#245077">Single-threaded Redis loop: one slow command stalls every fast client behind it</text>

  <rect x="16" y="54" width="88" height="80" rx="10" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="60" y="88" text-anchor="middle" font-size="18" font-weight="800" fill="#1f6b40" font-family="Menlo,monospace">GET</text>
  <text x="60" y="114" text-anchor="middle" font-size="16" fill="#555">2 µs</text>

  <rect x="114" y="54" width="500" height="80" rx="10" fill="#fdf0ee" stroke="#c0392b" stroke-width="3"/>
  <text x="364" y="88" text-anchor="middle" font-size="22" font-weight="800" fill="#a52a1d" font-family="Menlo,monospace">KEYS session:*</text>
  <text x="364" y="118" text-anchor="middle" font-size="17" font-weight="700" fill="#a52a1d">214,882 µs (215 ms) · client 10.1.4.22</text>

  <rect x="624" y="54" width="150" height="80" rx="10" fill="#fff7ef" stroke="#e08a1e" stroke-width="2.5"/>
  <text x="699" y="88" text-anchor="middle" font-size="18" font-weight="800" fill="#b85a2b" font-family="Menlo,monospace">PING</text>
  <text x="699" y="114" text-anchor="middle" font-size="16" font-weight="700" fill="#b85a2b">waits 214 ms</text>

  <rect x="784" y="54" width="150" height="80" rx="10" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <text x="859" y="88" text-anchor="middle" font-size="17" font-weight="800" fill="#245077" font-family="Menlo,monospace">GET prod:1</text>
  <text x="859" y="114" text-anchor="middle" font-size="16" fill="#555">waits 214 ms</text>

  <rect x="944" y="54" width="150" height="80" rx="10" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <text x="1019" y="88" text-anchor="middle" font-size="17" font-weight="800" fill="#245077" font-family="Menlo,monospace">GET cart:7</text>
  <text x="1019" y="114" text-anchor="middle" font-size="16" fill="#555">waits 214 ms</text>

  <line x1="16" y1="158" x2="1094" y2="158" stroke="#999" stroke-width="2"/>
  <text x="114" y="180" font-size="16" fill="#666">t = 0 ms</text>
  <text x="614" y="180" text-anchor="middle" font-size="16" font-weight="700" fill="#a52a1d">t = 215 ms</text>
  <text x="1094" y="180" text-anchor="end" font-size="16" fill="#666">time →</text>

  <line x1="364" y1="208" x2="364" y2="142" stroke="#c0392b" stroke-width="3" marker-end="url(#arR)"/>
  <rect x="114" y="210" width="500" height="92" rx="12" fill="#fdf0ee" stroke="#c0392b" stroke-width="2"/>
  <text x="364" y="242" text-anchor="middle" font-size="20" font-weight="800" fill="#a52a1d">SLOWLOG points here</text>
  <text x="364" y="270" text-anchor="middle" font-size="17" fill="#333">Records command duration (µs) + offending IP</text>
  <text x="364" y="292" text-anchor="middle" font-size="16" fill="#666">Only logs commands slower than threshold (e.g. 5 ms)</text>

  <line x1="699" y1="208" x2="699" y2="142" stroke="#b85a2b" stroke-width="3" marker-end="url(#arO)"/>
  <rect x="624" y="210" width="470" height="92" rx="12" fill="#fff7ef" stroke="#e08a1e" stroke-width="2"/>
  <text x="859" y="242" text-anchor="middle" font-size="20" font-weight="800" fill="#b85a2b">--latency measures here</text>
  <text x="859" y="270" text-anchor="middle" font-size="17" fill="#333">PING itself is instant — 214 ms is pure queue wait</text>
  <text x="859" y="292" text-anchor="middle" font-size="16" fill="#666">Proves the server thread was blocked</text>
</svg>`;

/* SVG 6: Goodhart's law — 3 ways to raise hit ratio while making things worse. */
const goodhartSvg = () => {
  const trap = (x, title, effect, detail) => `
    <rect x="${x}" y="46" width="352" height="162" rx="12" fill="#fdf0ee" stroke="#c0392b" stroke-width="2.5"/>
    <text x="${x + 176}" y="78" text-anchor="middle" font-size="20" font-weight="800" fill="#262626">${title}</text>
    <rect x="${x + 28}" y="94" width="124" height="32" rx="6" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="1.5"/>
    <text x="${x + 90}" y="116" text-anchor="middle" font-size="17" font-weight="800" fill="#1f6b40">Ratio ↑</text>
    <text x="${x + 170}" y="116" text-anchor="middle" font-size="18" font-weight="800" fill="#555">but</text>
    <rect x="${x + 190}" y="94" width="136" height="32" rx="6" fill="#fff" stroke="#c0392b" stroke-width="1.5"/>
    <text x="${x + 258}" y="116" text-anchor="middle" font-size="17" font-weight="800" fill="#a52a1d">${effect}</text>
    <text x="${x + 176}" y="156" text-anchor="middle" font-size="17" fill="#444">${detail[0]}</text>
    <text x="${x + 176}" y="182" text-anchor="middle" font-size="17" fill="#444">${detail[1]}</text>`;
  return `<svg viewBox="0 0 1110 216" width="1110" height="216" font-family="Arial">` +
    `<text x="555" y="28" text-anchor="middle" font-size="20" font-weight="800" fill="#a52a1d">Goodhart’s law: three ways to boost hit ratio while hurting users</text>` +
    trap(8, '1 · Lengthen the TTL', 'Staleness ↑', ['Users keep reading outdated', 'prices, stock or permissions']) +
    trap(379, '2 · Cache more keys', 'Evictions ↑', ['RAM fills up and Redis drops', 'the hot keys that mattered']) +
    trap(750, '3 · Drop rare keys', '0 new hits', ['Ratio jumps only because you', 'removed misses from denominator']) +
    `</svg>`;
};

/* SVG 7: Decision tree — keep, fix, or delete a cache? */
const decideSvg = () => `<svg viewBox="0 0 1110 306" width="1110" height="306" font-family="Arial">
  <defs><marker id="arD" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#b85a2b"/></marker></defs>
  <rect x="8" y="102" width="248" height="98" rx="14" fill="#fffaf5" stroke="#b85a2b" stroke-width="3"/>
  <text x="132" y="142" text-anchor="middle" font-size="21" font-weight="800" fill="#b85a2b">Does this cache</text>
  <text x="132" y="172" text-anchor="middle" font-size="21" font-weight="800" fill="#b85a2b">earn its rent?</text>

  <path d="M256,128 L322,48" stroke="#b85a2b" stroke-width="3" marker-end="url(#arD)"/>
  <path d="M256,151 L322,151" stroke="#b85a2b" stroke-width="3" marker-end="url(#arD)"/>
  <path d="M256,174 L322,254" stroke="#b85a2b" stroke-width="3" marker-end="url(#arD)"/>

  <rect x="330" y="10" width="356" height="78" rx="12" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="3"/>
  <text x="508" y="42" text-anchor="middle" font-size="21" font-weight="800" fill="#1f6b40">KEEP &amp; MONITOR</text>
  <text x="508" y="70" text-anchor="middle" font-size="17" fill="#555">user p99 dropped · hours/day saved</text>

  <rect x="330" y="112" width="356" height="78" rx="12" fill="#fff7ef" stroke="#e08a1e" stroke-width="3"/>
  <text x="508" y="144" text-anchor="middle" font-size="21" font-weight="800" fill="#b85a2b">DIAGNOSE &amp; FIX</text>
  <text x="508" y="172" text-anchor="middle" font-size="17" fill="#555">flat or rising miss rate · evictions &gt; 0</text>

  <rect x="330" y="214" width="356" height="78" rx="12" fill="#fdf0ee" stroke="#c0392b" stroke-width="3"/>
  <text x="508" y="246" text-anchor="middle" font-size="21" font-weight="800" fill="#a52a1d">DELETE THE CACHE</text>
  <text x="508" y="274" text-anchor="middle" font-size="17" fill="#555">user p99 flat · minutes/day saved</text>

  <text x="716" y="40" font-size="19" font-weight="800" fill="#1f6b40">Instrument per cache name</text>
  <text x="716" y="68" font-size="18" fill="#555">watch miss trend, evictions &amp; p99</text>

  <text x="716" y="142" font-size="19" font-weight="800" fill="#b85a2b">Check TTL, memory, penetration</text>
  <text x="716" y="170" font-size="18" fill="#555">fix key expiry or add negative cache</text>

  <text x="716" y="244" font-size="19" font-weight="800" fill="#a52a1d">Remove dead complexity</text>
  <text x="716" y="272" font-size="18" fill="#555">drop extra hop, bugs &amp; ops burden</text>
</svg>`;

/* Crisp thin-stroke SVG icons for icards. */
const icoKeep = iconSvg('<path d="M20 6L9 17l-5-5"/>', '#1f6b40');
const icoTune = iconSvg('<path d="M4 21v-7M4 10V3M12 21v-9M12 8V3M20 21v-5M20 12V3M1 14h6M9 8h6M17 16h6"/>', '#b85a2b');
const icoDel = iconSvg('<path d="M3 6h18M8 6V4h8v2M19 6l-1 14H6L5 6M10 11v6M14 11v6"/>', '#c0392b');
const icoTrend = iconSvg('<path d="M3 17l6-6 4 4 8-8M14 7h7v7"/>', '#c0392b');
const icoEvict = iconSvg('<path d="M12 9v4M12 17h.01M10.3 3.9L1.8 18a2 2 0 001.7 3h17a2 2 0 001.7-3L13.7 3.9a2 2 0 00-3.4 0z"/>', '#e08a1e');
const icoClock = iconSvg('<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>', '#336791');
const icoWork = iconSvg('<path d="M17 21v-2a4 4 0 00-4-4H5a4 4 0 00-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 00-3-3.87M16 3.13a4 4 0 010 7.75"/>', '#1f6b40');

export const slides = lamDeck({ chuong: 'Chapter 6 — Caching properly', bai: '6.5' }, [
  /* 1. Cover */
  {
    cover: true,
    t: 'Measuring a cache:<br>is it even helping?',
    sub: 'Why hit ratio lies — work avoided, per-cache metrics,<br>SLOWLOG and the alerts that actually matter.',
  },

  /* 2. Learning goals */
  {
    t: 'What you will get from this lesson',
    to: true,
    giua: true,
    body: `<p style="margin:0;font-size:23px;color:#555">Almost every team tracks hit ratio — and draws the wrong conclusion. You will learn to:</p>` +
      steps([
        'Read Redis <b>INFO stats</b>, <b>keyspace</b>, <b>commandstats</b> &amp; <b>--stat</b>',
        'See why <b>99% hit ratio</b> can be useless — compute <b>work avoided</b>',
        'Add <b>per-cache metrics</b> in code and read miss-rate shapes',
        'Trace spikes with <b>--latency</b>, <b>SLOWLOG</b> &amp; <b>LATENCY LATEST</b>',
        'Set the <b>4 high-signal alerts</b> and avoid <b>Goodhart’s law</b>',
      ]) +
      two(
        box('Core shift', 'Stop asking <b>“What is our hit ratio?”</b> Ask <b>“How much DB work did we avoid, and did user p99 drop?”</b>', 'lam'),
        box('Hands-on evidence', 'Every command output here is from live <b>Redis 8</b> — plus a 15-line JS wrapper you can ship today.', 'xanh'),
      ),
  },

  /* 3. Everyday example first */
  {
    t: 'Everyday example first: shortcuts vs. time saved',
    body: `
${analogySvg()}
<p style="font-size:23px;margin:0">A hit ratio only counts <b>how often</b> you took a shortcut. It never tells you <b>how much work</b> each shortcut saved — or whether the shortcut was worth building.</p>
${two(
  box('Ratios have no units', '99% of almost nothing is still almost nothing. A tiny speedup rarely pays for extra complexity.', 'do2'),
  box('Work avoided has units', 'Multiply <b>hits × cost saved per miss</b>. Now you have seconds or hours — a number you can act on.', 'xanh'),
)}`,
  },

  /* 4. What Redis tells you: INFO stats & INFO keyspace */
  {
    t: 'What Redis tells you: INFO stats & keyspace',
    body: `
${runRedis(
  `redis-cli INFO stats | grep -E "keyspace_hits|keyspace_misses|expired_keys|evicted_keys"
redis-cli INFO keyspace`,
  `keyspace_hits:8412903
keyspace_misses:391208
expired_keys:1204471
evicted_keys:0
# Keyspace
db0:keys=184203,expires=182991,avg_ttl=241833`,
  { hlOut: [1, 2, 4, 6] },
)}
${three(
  box('Hit ratio = 95.6%', `${c('8412903 / 8804111')}. Cumulative since server start — <b>sample twice and subtract</b> to see now.`, 'lam'),
  box('evicted_keys &gt; 0 = red flag', `Means ${c('maxmemory')} was reached and Redis dropped unexpired keys (Ch. 9). Cache is too small or polluted.`, 'do2'),
  box('expires vs keys', `182,991 / 184,203 have TTL. Investigate the <b>1,212 without TTL</b> — they live forever unless deleted (Lesson 2.2).`, ''),
)}`,
  },

  /* 5. What Redis tells you: commandstats & --stat */
  {
    t: 'What Redis tells you: commandstats & --stat',
    body: `
${runRedis(
  `redis-cli INFO commandstats | head -6
redis-cli --stat -i 2`,
  `cmdstat_get:calls=8804111,usec=17608222,usec_per_call=2.00,rejected_calls=0,failed_calls=0
cmdstat_set:calls=391208,usec=1173624,usec_per_call=3.00,rejected_calls=0,failed_calls=0
cmdstat_hgetall:calls=94,usec=112800,usec_per_call=1200.00,rejected_calls=0,failed_calls=0
------- data ------ --------------------- load -------------------- - child -
keys       mem      clients blocked requests            connections
184203     412.44M  48      3       8804111 (+0)        1204
184203     413.01M  48      3       8812204 (+8093)     1204`,
  { hlOut: [3, 7] },
)}
${two(
  box('usec_per_call finds the slow command', `${c('HGETALL')} takes <b>1,200 µs (1.2 ms)</b> vs ${c('GET')} at <b>2 µs</b>. Just 94 calls blocking the server for 1.2 ms each create your p99 tail (Lesson 5.1).`, 'do2'),
  box('--stat -i 2: live 2-second heartbeat', `Watch keys, memory (${c('412.44M')}), clients (${c('48')}), ${c('blocked')} workers (${c('3')}), and request delta (${c('+8093')}) move in real time.`, 'lam'),
)}`,
  },

  /* 6. Two blind spots in Redis INFO */
  {
    t: 'Two blind spots in Redis INFO counters',
    body: `
${blindSpotsSvg()}
${box('Why Redis cannot fix this for you', 'Redis stores flat keys — it does not know which feature owns which prefix. To separate your product cache from sessions and rate limiters, <b>your own code must count by cache name</b>.', 'lam')}`,
  },

  /* 7. Why the ratio lies */
  {
    t: 'Why hit ratio lies: 99% useless vs. 60% essential',
    body: `
${ratioLiesSvg()}
${box('The number to compute: work avoided', '<b>work avoided = hits × real cost per miss</b> (end-to-end: DB query + serialization + overhead). That gives you <b>seconds per day</b> to weigh against the cost of running and maintaining the cache.', 'xanh')}`,
  },

  /* 8. The shape of the misses */
  {
    t: 'Watch the shape of your miss rate',
    body: `
${missShapesSvg()}
${bang(
  ['Miss-rate shape', 'As traffic rises', 'What it means', 'First thing to check'],
  [
    ['Falling', 'Miss % drops', 'Healthy cold start — cache warming up', 'Wait for steady state'],
    ['Flat', 'Miss % stays high', 'Working set &gt; RAM, or TTLs too short', `${c('evicted_keys')} &amp; TTL length`],
    ['Rising', 'Miss % climbs', '<b>Penetration</b> — requests for non-existent keys', 'Negative caching (Lesson 6.3)'],
  ],
  { co: 19, crit: true },
)}`,
  },

  /* 9. Per-cache numbers in code */
  {
    t: 'Per-cache numbers only exist if you count them',
    body: `
${js(`async function cached(name, key, loader, ttl) {
  const t0 = performance.now();
  let raw; try { raw = await redis.get(key); } catch { raw = null; }
  if (raw === null) {
    const value = await loader();
    metrics.histogram('cache.miss.ms', performance.now() - t0, { cache: name });
    redis.set(key, JSON.stringify(value), { EX: ttl + jitter() }).catch(noop);
    metrics.increment('cache.miss', { cache: name });
    return value;
  }
  metrics.increment('cache.hit', { cache: name });
  metrics.histogram('cache.hit.ms', performance.now() - t0, { cache: name });
  return JSON.parse(raw);
}`, { sm: true, hl: [6, 8, 11, 12] })}
${two(
  box('Two counters per cache', `${c('cache.hit')} &amp; ${c('cache.miss')} with <span style="white-space:nowrap">${c('{ cache: name }')}</span> give the real per-cache ratio — not hidden behind sessions.`, 'lam'),
  box('Two histograms per cache', `${c('cache.miss.ms')} minus ${c('cache.hit.ms')} gives net savings per hit; multiply by hits for <b>work avoided</b>.`, 'xanh'),
)}`,
  },

  /* 10. From vanity number to actionable sentence */
  {
    t: 'Turning “95%” into a sentence you can act on',
    giua: true,
    body: `
${vsd(
  `<p style="font-size:21px;margin:0"><b>Instance-wide INFO dashboard</b></p><p style="font-size:20px;margin:8px 0 0">“The cache is fine — <b>95.6%</b> hit ratio.”</p><p style="font-size:18px;margin:8px 0 0;color:#666">Mixes sessions + products, has no units, supports no decision.</p>`,
  `<p style="font-size:21px;margin:0"><b>15-line instrumented wrapper</b></p><p style="font-size:20px;margin:8px 0 0">“<b>Product cache</b> runs at <b>34%</b>, each miss costs <b>210 ms</b>, saving <b>4 hours</b> of DB time/day.”</p><p style="font-size:18px;margin:8px 0 0;color:#1f6b40">Directly supports keep, tune, or delete.</p>`,
  '✗ Vanity dashboard',
  '✓ Actionable metric',
)}
${icards([
  [icoKeep, 'Keep &amp; protect', 'High hours/day avoided and lower user p99 — worth the ops cost and careful invalidation.'],
  [icoTune, 'Tune TTL or RAM', 'Miss rate stays flat or rises — check TTL length, key cardinality, or penetration.'],
  [icoDel, 'Delete the cache', 'Tiny work avoided and flat p99 — removing it deletes an entire class of bugs for free.'],
], 3, { fs: 19 })}
${box('Why 15 lines pay off', 'One tiny wrapper turns an instance-wide guess into a per-cache decision you can defend.', 'lam')}`,
  },

  /* 11. Latency: --latency & LATENCY LATEST */
  {
    t: 'Latency: where the milliseconds actually went',
    body: `
${runRedis(
  `redis-cli --latency -i 5                      # round-trip, sampled continuously
redis-cli --latency-history -i 10             # same, one line per interval
redis-cli LATENCY RESET; redis-cli LATENCY LATEST`,
  `min: 0, max: 14, avg: 0.21 (4881 samples)
min: 0, max: 3, avg: 0.19 (48 samples) -- 10.01 seconds range
min: 0, max: 214, avg: 0.94 (47 samples) -- 10.00 seconds range
1) 1) "command"
   2) (integer) 1755949214
   3) (integer) 214
   4) (integer) 214`,
  { hlOut: [3, 4, 6] },
)}
${two(
  box('--latency sends PING in a loop', `Measures round-trip wait, not one command’s work. A <b>214 ms</b> spike means the <b>server was busy</b> executing someone else’s slow command (Lesson 1.1).`, 'lam'),
  box('LATENCY LATEST names the event type', `Requires ${c('latency-monitor-threshold')}. Separates ${c('"command"')} stalls from ${c('fork')} (RDB snapshot, Ch. 9) or ${c('expire-cycle')} stalls.`, 'xanh'),
)}`,
  },

  /* 12. Visual: single-threaded queue stall */
  {
    t: 'Why one slow command hurts every client',
    body: `
${eventLoopSvg()}
${box('How the tools fit together', `<b>--latency</b> tells you the server stalled (214 ms) · <b>LATENCY LATEST</b> tells you why (command vs. RDB fork) · <b>SLOWLOG</b> names the exact command and client IP that caused it.`, 'lam')}`,
  },

  /* 13. Finding the culprit with SLOWLOG (and MONITOR warning) */
  {
    t: 'Naming the culprit: SLOWLOG (and never MONITOR)',
    body: `
${two(
  cot(
    redisCli(`redis-cli CONFIG SET slowlog-log-slower-than 5000
redis-cli SLOWLOG GET 2
redis-cli SLOWLOG LEN`, { sm: true }),
    box('Reading SLOWLOG (microseconds)', `<ul style="font-size:18px;gap:4px"><li>Entry <b>#41</b>: ${c('214882')} µs = <b>215 ms</b> → ${c('KEYS session:*')} from <b>10.1.4.22:53114</b> (problem + machine!)</li><li>Entry <b>#40</b>: ${c('18204')} µs = <b>18.2 ms</b> → ${c('HGETALL bighash')}</li><li>In-memory ring: <b>128 entries</b> default, <b>gone on restart</b> — scrape it for history.</li></ul>`, 'lam'),
  ),
  term(`OK
1) 1) (integer) 41
   2) (integer) 1755949214
   3) (integer) 214882
   4) 1) "KEYS"
      2) "session:*"
   5) "10.1.4.22:53114"
   6) ""
2) 1) (integer) 40
   2) (integer) 1755948903
   3) (integer) 18204
   4) 1) "HGETALL"
      2) "bighash"
(integer) 2`, { sm: true, hl: [4, 5, 6, 7, 11, 12, 13] }),
  'r64',
)}
${box('Never leave MONITOR running in production', `${c('MONITOR')} streams every command to your terminal and cuts real server throughput. Useful for 10 seconds on a dev box — a self-inflicted incident on production.`, 'do2')}`,
  },

  /* 14. Diagnostic tool workflow & cheat sheet */
  {
    t: 'Redis diagnostic toolkit: which command when',
    body: `
${flow([
  { t: '1 · --latency', s: 'Server busy? (> 1 ms)', mau: '#e08a1e' },
  { t: '2 · LATENCY', s: 'Command vs RDB fork', mau: '#336791' },
  { t: '3 · SLOWLOG', s: 'Exact command & IP', mau: '#c0392b' },
  { t: '4 · commandstats', s: 'Avg usec_per_call', mau: '#2f7d4f' },
], { h: 130, fs: 21 })}
${bang(
  ['Command / tool', 'What it shows', 'Scope &amp; unit', 'Production safety'],
  [
    [c('INFO stats / keyspace'), 'Hits, misses, evictions, TTL count', 'Cumulative, instance-wide', '<span class="xanh">Safe</span>'],
    [c('INFO commandstats'), 'Calls &amp; avg time per command type', 'Microseconds (µs)', '<span class="xanh">Safe</span>'],
    [c('--latency / -history'), 'Continuous PING round-trip delay', 'Milliseconds (ms), live', '<span class="xanh">Safe</span>'],
    [c('SLOWLOG GET N'), 'Slowest commands + client IP', 'µs · last 128 in RAM', '<span class="xanh">Safe</span>'],
    [c('MONITOR'), 'Every live command in real time', 'Full stream', '<span class="do">Danger — kills throughput</span>'],
  ],
  { co: 18, crit: true },
)}`,
  },

  /* 15. What to alert on */
  {
    t: 'What to alert on: four high-signal alerts',
    body: `
${icards([
  [icoTrend, '1 · Miss rate rising (flat traffic)', 'Most informative alert: shorter TTL, working set &gt; RAM, noisy invalidation, or ID scan (Lesson 6.3). Alert on the <b>derivative</b>, not a static %.'],
  [icoEvict, '2 · evicted_keys &gt; 0', 'Not a warning — a fact: Redis dropped unexpired keys at maxmemory (Ch. 9). Alert when the counter <b>moves at all</b>, not on a rate.'],
  [icoClock, '3 · --latency p99 &gt; a few ms', 'Healthy Redis is well under <b>1 ms</b>. Sustained <b>&gt; ~5 ms</b> means a slow command is blocking the loop — catches the KEYS shipped Tuesday.'],
  [icoWork, '4 · blocked_clients drops to 0', 'If using blocking queues (Lesson 4.1): <b>20</b> = workers healthy, <b>0</b> = all consumers died. Nothing else in monitoring tells you.'],
], 2, { fs: 19 })}
${box('Why not alert on “hit ratio &lt; 80%”?', 'A raw ratio threshold pages you for harmless traffic shifts and misses real regressions. Alert on <b>change</b>, <b>evictions</b>, <b>latency</b>, and <b>dead workers</b>.', 'lam')}`,
  },

  /* 16. Pitfall: Goodhart's law */
  {
    t: 'Pitfall: optimizing hit ratio instead of outcomes',
    body: `
${goodhartSvg()}
${vsd(
  `<p style="font-size:20px;margin:0"><b>Optimizing a gameable denominator</b></p><p style="font-size:19px;margin:6px 0 0">You control what enters the cache, so you can push hit ratio to 99% without helping a single user.</p>`,
  `<p style="font-size:20px;margin:0"><b>Measure two un-gameable numbers</b></p><p style="font-size:19px;margin:6px 0 0"><b>1) Work avoided</b> (hits × real miss cost)<br><b>2) User-visible p99 latency</b> — if it did not move, the cache is not helping.</p>`,
  '✗ Chasing hit ratio',
  '✓ Measuring real impact',
)}`,
  },

  /* 17. Decision tree */
  {
    t: 'Decision rule: keep, fix, or delete a cache?',
    body: `
${decideSvg()}
${box('Every cache pays rent', 'Adding a cache adds a <b>network hop</b>, <b>serialization</b>, an <b>invalidation bug surface</b>, and an <b>operational dependency</b>. Make sure it earns that cost in real seconds saved and faster user p99.', '')}`,
  },

  /* 18. Practice exercise */
  {
    t: 'Exercise: audit a cache from the numbers',
    body: `
<p style="margin:0;font-size:22px"><b>Part 1:</b> Compute the <b>current 60-second hit ratio</b> from two ${c('INFO stats')} readings. <b>Part 2:</b> Should you keep Cache X or Cache Y?</p>
${two(
  bang(
    ['Sample', 'keyspace_hits', 'keyspace_misses'],
    [
      ['t = 0 s', '8,412,903', '391,208'],
      ['t = 60 s', '8,420,903', '393,208'],
    ],
    { co: 18, crit: true, cap: 'Part 1 — Two INFO samples (60 s apart)' },
  ),
  bang(
    ['Cache', 'Hit ratio', 'Hits / day', 'Miss cost'],
    [
      ['Cache X', '99%', '1,000,000', '0.4 ms (p99 flat)'],
      ['Cache Y', '60%', '600,000', '900 ms (p99 ↓)'],
    ],
    { co: 18, crit: true, cap: 'Part 2 — Keep or delete?' },
  ),
)}
${box('Worked solution', `<ul style="font-size:20px;gap:5px"><li><b>Part 1:</b> Δhits = ${c('8,000')}, Δmisses = ${c('2,000')} → ${c('8,000 / 10,000')} = <b>80.0%</b> right now (even though the lifetime cumulative ratio still reads <b>95.5%</b>!).</li><li><b>Part 2:</b> <b>Delete Cache X</b> (saves only 400 s/day = 6.7 min, user p99 unchanged). <b>Keep Cache Y</b> (saves <b>150 hours/day</b> of DB work despite its 60% ratio).</li></ul>`, 'xanh')}`,
  },

  /* 19. Check yourself */
  {
    t: 'Check yourself',
    to: true,
    giua: true,
    body: `
<ol>
<li>Why can a <b>95% hit ratio</b> in ${c('INFO stats')} still hide a 20% product cache?</li>
<li>Latency spikes to <b>214 ms</b> — how do ${c('--latency')}, ${c('SLOWLOG')} and ${c('LATENCY LATEST')} differ?</li>
<li>Which two numbers <b>cannot be gamed</b> when deciding if a cache helps?</li>
</ol>
${box('Answers', `1) Counters are cumulative &amp; instance-wide — ~99% sessions mask products; count per cache name in code. 2) ${c('--latency')} shows the server stalled; ${c('SLOWLOG')} names the command &amp; IP (µs); ${c('LATENCY LATEST')} separates commands from RDB forks. 3) <b>Work avoided</b> (hits × miss cost) and <b>user p99 latency</b>.`, 'xanh')}`,
  },

  /* 20. Summary */
  {
    t: 'Summary',
    to: true,
    giua: true,
    body: `
<ul>
<li>${c('INFO stats')} is cumulative &amp; instance-wide — sample twice, count per cache</li>
<li><b>Hit ratio lies</b> — measure <b>work avoided</b> (hits × miss cost) &amp; user p99</li>
<li>Trace spikes: ${c('--latency')} → ${c('LATENCY LATEST')} → ${c('SLOWLOG')} (avoid ${c('MONITOR')})</li>
<li>Alert on: rising miss rate, ${c('evicted_keys > 0')}, p99 &gt; 5 ms, ${c('blocked → 0')}</li>
<li>Next: <b>Ch. 7 · Lesson 7.1 — Transactions (${c('MULTI')})</b> · Related: <b>Node.js 12.6</b></li>
</ul>
${box('Practice', 'Compute delta hit ratios, instrument a cache wrapper, and read a real SLOWLOG in the Redis track on Code Lab — <b>cuongthai.com/code-lab</b>', 'lam')}`,
  },
]);
