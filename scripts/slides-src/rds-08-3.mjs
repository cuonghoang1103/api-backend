/**
 * rds-08-3 — Redis · Chapter 8 · Lesson 8.3 "Consumer groups: competing workers, done right" (slide EN).
 * Nguồn: ngu-canh/bai-web.html (Chapter 8 · Lesson 8.3). Toàn bộ lệnh và output redis-cli lấy nguyên từ bài web.
 */
import {
  lamDeck, redisCli, js, term, bang, two, cot, box, steps, icards, iconSvg, flow, vsd, c,
} from './_rds-chung.mjs';

export const deck = {
  key: 'rds-08-3',
  code: 'RDS 8.3',
  title: 'Consumer groups: competing workers, done right',
  sub: 'XGROUP · XREADGROUP · PEL · XACK · XINFO · at-least-once & idempotency',
};

/* SVG 1 — Everyday analogy: kitchen ticket rail (split within, fan out across). */
const kitchenRail = () => `<svg viewBox="0 0 1110 296" width="1110" height="296" font-family="Arial">
  <defs>
    <marker id="arB" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#b85a2b"/></marker>
    <marker id="arG" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#2f7d4f"/></marker>
    <marker id="arL" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#336791"/></marker>
  </defs>
  <!-- Stream source -->
  <rect x="10" y="48" width="230" height="200" rx="14" fill="#eef4fa" stroke="#336791" stroke-width="3"/>
  <text x="125" y="82" text-anchor="middle" font-size="21" font-weight="800" fill="#245077">Order Stream</text>
  <rect x="34" y="100" width="182" height="36" rx="7" fill="#fff" stroke="#336791" stroke-width="2"/>
  <text x="125" y="124" text-anchor="middle" font-size="17" font-weight="700" fill="#333" font-family="Menlo,monospace">#1 · $100</text>
  <rect x="34" y="146" width="182" height="36" rx="7" fill="#fff" stroke="#336791" stroke-width="2"/>
  <text x="125" y="170" text-anchor="middle" font-size="17" font-weight="700" fill="#333" font-family="Menlo,monospace">#2 · $250</text>
  <rect x="34" y="192" width="182" height="36" rx="7" fill="#fff" stroke="#336791" stroke-width="2"/>
  <text x="125" y="216" text-anchor="middle" font-size="17" font-weight="700" fill="#333" font-family="Menlo,monospace">#3 · $75</text>

  <!-- Branch arrows -->
  <path d="M242,115 C285,115 285,84 334,84" fill="none" stroke="#b85a2b" stroke-width="3.5" marker-end="url(#arB)"/>
  <path d="M242,185 C285,185 285,232 334,232" fill="none" stroke="#336791" stroke-width="3.5" marker-end="url(#arL)"/>

  <!-- Group 1: Kitchen line (competing workers) -->
  <rect x="342" y="10" width="758" height="150" rx="14" fill="#fff7ef" stroke="#e08a1e" stroke-width="3"/>
  <text x="364" y="40" font-size="19" font-weight="800" fill="#b85a2b">Kitchen line (Group: billing) — tickets SPLIT across chefs</text>
  <rect x="364" y="54" width="230" height="88" rx="10" fill="#fff" stroke="#e08a1e" stroke-width="2.5"/>
  <text x="479" y="82" text-anchor="middle" font-size="18" font-weight="800" fill="#262626">Chef 1 (worker-1)</text>
  <text x="479" y="108" text-anchor="middle" font-size="17" fill="#b85a2b" font-family="Menlo,monospace">clips #1, #2</text>
  <text x="479" y="131" text-anchor="middle" font-size="16" fill="#666">pinned on rail (PEL)</text>

  <rect x="612" y="54" width="230" height="88" rx="10" fill="#fff" stroke="#e08a1e" stroke-width="2.5"/>
  <text x="727" y="82" text-anchor="middle" font-size="18" font-weight="800" fill="#262626">Chef 2 (worker-2)</text>
  <text x="727" y="108" text-anchor="middle" font-size="17" fill="#b85a2b" font-family="Menlo,monospace">clips #3</text>
  <text x="727" y="131" text-anchor="middle" font-size="16" fill="#666">pinned on rail (PEL)</text>

  <line x1="844" y1="98" x2="884" y2="98" stroke="#2f7d4f" stroke-width="3.5" marker-end="url(#arG)"/>
  <rect x="892" y="58" width="188" height="80" rx="10" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="986" y="92" text-anchor="middle" font-size="19" font-weight="800" fill="#1f6b40">Plated → XACK</text>
  <text x="986" y="120" text-anchor="middle" font-size="16" fill="#555">taken off the rail</text>

  <!-- Group 2: Accounting copy (fan-out) -->
  <rect x="342" y="178" width="758" height="108" rx="14" fill="#eef4fa" stroke="#336791" stroke-width="3"/>
  <text x="364" y="208" font-size="19" font-weight="800" fill="#245077">Accounting desk (Group: analytics) — separate copy of ALL tickets</text>
  <rect x="364" y="220" width="350" height="50" rx="10" fill="#fff" stroke="#336791" stroke-width="2"/>
  <text x="539" y="252" text-anchor="middle" font-size="17" font-weight="700" fill="#245077" font-family="Menlo,monospace">sees #1, #2, #3 independently</text>
  <text x="738" y="252" font-size="18" font-weight="700" fill="#555">Own cursor · own ticket rail</text>
</svg>`;

/* SVG 2 — Split within a group, fan out across groups. */
const splitFanOut = () => `<svg viewBox="0 0 1110 290" width="1110" height="290" font-family="Arial">
  <defs>
    <marker id="sf1" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#b85a2b"/></marker>
    <marker id="sf2" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#336791"/></marker>
  </defs>
  <!-- Stream -->
  <rect x="8" y="42" width="256" height="206" rx="14" fill="#f7f4ef" stroke="#404040" stroke-width="3"/>
  <text x="136" y="76" text-anchor="middle" font-size="21" font-weight="800" fill="#262626">Stream: orders</text>
  <rect x="24" y="92" width="224" height="40" rx="7" fill="#fff" stroke="#336791" stroke-width="2"/>
  <text x="136" y="118" text-anchor="middle" font-size="16" font-family="Menlo,monospace" fill="#245077">1001-0 · order 1</text>
  <rect x="24" y="142" width="224" height="40" rx="7" fill="#fff" stroke="#336791" stroke-width="2"/>
  <text x="136" y="168" text-anchor="middle" font-size="16" font-family="Menlo,monospace" fill="#245077">1001-1 · order 2</text>
  <rect x="24" y="192" width="224" height="40" rx="7" fill="#fff" stroke="#336791" stroke-width="2"/>
  <text x="136" y="218" text-anchor="middle" font-size="16" font-family="Menlo,monospace" fill="#245077">1002-0 · order 3</text>

  <!-- Arrows -->
  <path d="M266,112 L340,78" stroke="#b85a2b" stroke-width="3.5" marker-end="url(#sf1)"/>
  <path d="M266,184 L340,218" stroke="#336791" stroke-width="3.5" marker-end="url(#sf2)"/>
  <text x="302" y="72" text-anchor="middle" font-size="16" font-weight="800" fill="#b85a2b">copy</text>
  <text x="302" y="232" text-anchor="middle" font-size="16" font-weight="800" fill="#245077">copy</text>

  <!-- Group billing -->
  <rect x="348" y="8" width="754" height="134" rx="14" fill="#fff7ef" stroke="#e08a1e" stroke-width="3"/>
  <text x="370" y="38" font-size="19" font-weight="800" fill="#b85a2b">Group: billing  ·  SPLIT within group (competing workers)</text>
  <rect x="370" y="52" width="340" height="74" rx="10" fill="#fff" stroke="#e08a1e" stroke-width="2.5"/>
  <text x="540" y="82" text-anchor="middle" font-size="19" font-weight="800" fill="#262626">worker-1</text>
  <text x="540" y="110" text-anchor="middle" font-size="16" font-family="Menlo,monospace" fill="#b85a2b">1001-0, 1001-1 (2 entries)</text>
  <rect x="734" y="52" width="344" height="74" rx="10" fill="#fff" stroke="#e08a1e" stroke-width="2.5"/>
  <text x="906" y="82" text-anchor="middle" font-size="19" font-weight="800" fill="#262626">worker-2</text>
  <text x="906" y="110" text-anchor="middle" font-size="16" font-family="Menlo,monospace" fill="#b85a2b">1002-0 (1 entry)</text>

  <!-- Group analytics -->
  <rect x="348" y="158" width="754" height="124" rx="14" fill="#eef4fa" stroke="#336791" stroke-width="3"/>
  <text x="370" y="188" font-size="19" font-weight="800" fill="#245077">Group: analytics  ·  FAN OUT across groups (independent cursor + PEL)</text>
  <rect x="370" y="202" width="708" height="64" rx="10" fill="#fff" stroke="#336791" stroke-width="2.5"/>
  <text x="724" y="242" text-anchor="middle" font-size="18" font-weight="700" fill="#245077" font-family="Menlo,monospace">analytics-1  →  1001-0, 1001-1, 1002-0 (all 3 entries)</text>
</svg>`;

/* SVG 3 — The PEL lifecycle. */
const pelLifecycle = () => `<svg viewBox="0 0 1110 300" width="1110" height="300" font-family="Arial">
  <defs>
    <marker id="plB" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#336791"/></marker>
    <marker id="plG" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#2f7d4f"/></marker>
    <marker id="plR" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#c0392b"/></marker>
  </defs>
  <!-- Stream -->
  <rect x="8" y="84" width="166" height="124" rx="12" fill="#eef4fa" stroke="#336791" stroke-width="3"/>
  <text x="91" y="128" text-anchor="middle" font-size="22" font-weight="800" fill="#245077">Stream</text>
  <text x="91" y="158" text-anchor="middle" font-size="17" font-family="Menlo,monospace" fill="#555">orders</text>
  <text x="91" y="186" text-anchor="middle" font-size="16" fill="#666">XADD</text>

  <!-- Arrow to PEL -->
  <line x1="176" y1="146" x2="322" y2="146" stroke="#336791" stroke-width="3.5" marker-end="url(#plB)"/>
  <text x="249" y="124" text-anchor="middle" font-size="16" font-weight="800" fill="#245077" font-family="Menlo,monospace">XREADGROUP &gt;</text>
  <text x="249" y="172" text-anchor="middle" font-size="16" fill="#555">saved at delivery</text>

  <!-- PEL Box -->
  <rect x="330" y="18" width="370" height="248" rx="14" fill="#fff7ef" stroke="#e08a1e" stroke-width="3.5"/>
  <text x="515" y="54" text-anchor="middle" font-size="23" font-weight="800" fill="#b85a2b">PEL (per group)</text>
  <text x="515" y="82" text-anchor="middle" font-size="17" fill="#666">Pending Entries List — in flight</text>
  <rect x="348" y="98" width="334" height="148" rx="10" fill="#fff" stroke="#e3c9ae" stroke-width="2"/>
  <text x="364" y="128" font-size="16" fill="#333"><tspan font-weight="800" fill="#b85a2b">1.</tspan> Entry ID: <tspan font-family="Menlo,monospace">1755949301001-0</tspan></text>
  <text x="364" y="160" font-size="16" fill="#333"><tspan font-weight="800" fill="#b85a2b">2.</tspan> Consumer: <tspan font-family="Menlo,monospace">worker-1</tspan></text>
  <text x="364" y="192" font-size="16" fill="#333"><tspan font-weight="800" fill="#b85a2b">3.</tspan> Idle time: <tspan font-family="Menlo,monospace">18442 ms</tspan></text>
  <text x="364" y="224" font-size="16" fill="#333"><tspan font-weight="800" fill="#b85a2b">4.</tspan> Deliveries: <tspan font-family="Menlo,monospace">1</tspan></text>

  <!-- Success path -->
  <path d="M702,92 L814,72" stroke="#2f7d4f" stroke-width="3.5" marker-end="url(#plG)"/>
  <text x="758" y="64" text-anchor="middle" font-size="16" font-weight="800" fill="#1f6b40" font-family="Menlo,monospace">XACK</text>
  <rect x="822" y="18" width="280" height="106" rx="12" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="3"/>
  <text x="962" y="54" text-anchor="middle" font-size="21" font-weight="800" fill="#1f6b40">Finished</text>
  <text x="962" y="82" text-anchor="middle" font-size="17" fill="#333">Removed from PEL</text>
  <text x="962" y="108" text-anchor="middle" font-size="16" fill="#555">only after work succeeds</text>

  <!-- Failure path -->
  <path d="M702,196 L814,216" stroke="#c0392b" stroke-width="3.5" marker-end="url(#plR)"/>
  <text x="758" y="186" text-anchor="middle" font-size="16" font-weight="800" fill="#a52a1d">Crash / err</text>
  <rect x="822" y="156" width="280" height="110" rx="12" fill="#fdf0ee" stroke="#c0392b" stroke-width="3"/>
  <text x="962" y="190" text-anchor="middle" font-size="21" font-weight="800" fill="#a52a1d">Stays in PEL</text>
  <text x="962" y="218" text-anchor="middle" font-size="17" fill="#333">Re-read via <tspan font-family="Menlo,monospace" font-weight="700">0</tspan> on restart</text>
  <text x="962" y="246" text-anchor="middle" font-size="16" fill="#555">or XCLAIM (Lesson 8.4)</text>
</svg>`;

/* SVG 4 — Normal PEL path vs NOACK path. */
const noackFlow = () => `<svg viewBox="0 0 1110 196" width="1110" height="196" font-family="Arial">
  <defs>
    <marker id="naG" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#2f7d4f"/></marker>
    <marker id="naR" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#c0392b"/></marker>
  </defs>
  <!-- Normal lane -->
  <rect x="8" y="10" width="1094" height="80" rx="12" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="26" y="57" font-size="18" font-weight="800" fill="#1f6b40">Default</text>
  <rect x="130" y="24" width="150" height="52" rx="8" fill="#fff" stroke="#2f7d4f" stroke-width="2"/>
  <text x="205" y="56" text-anchor="middle" font-size="18" font-weight="700" fill="#262626">Stream</text>
  <line x1="282" y1="50" x2="334" y2="50" stroke="#2f7d4f" stroke-width="3" marker-end="url(#naG)"/>
  <rect x="342" y="24" width="185" height="52" rx="8" fill="#fff3c4" stroke="#e08a1e" stroke-width="2.5"/>
  <text x="434" y="56" text-anchor="middle" font-size="18" font-weight="800" fill="#9a4a12">Saved in PEL</text>
  <line x1="529" y1="50" x2="581" y2="50" stroke="#2f7d4f" stroke-width="3" marker-end="url(#naG)"/>
  <rect x="589" y="24" width="175" height="52" rx="8" fill="#fff" stroke="#2f7d4f" stroke-width="2"/>
  <text x="676" y="56" text-anchor="middle" font-size="18" font-weight="700" fill="#262626">handle(msg)</text>
  <line x1="766" y1="50" x2="818" y2="50" stroke="#2f7d4f" stroke-width="3" marker-end="url(#naG)"/>
  <rect x="826" y="24" width="256" height="52" rx="8" fill="#2f7d4f"/>
  <text x="954" y="56" text-anchor="middle" font-size="18" font-weight="800" fill="#fff">XACK → Safe on crash</text>

  <!-- NOACK lane -->
  <rect x="8" y="106" width="1094" height="80" rx="12" fill="#fdf0ee" stroke="#c0392b" stroke-width="2.5"/>
  <text x="26" y="153" font-size="18" font-weight="800" fill="#a52a1d">NOACK</text>
  <rect x="130" y="120" width="150" height="52" rx="8" fill="#fff" stroke="#c0392b" stroke-width="2"/>
  <text x="205" y="152" text-anchor="middle" font-size="18" font-weight="700" fill="#262626">Stream</text>
  <line x1="282" y1="146" x2="581" y2="146" stroke="#c0392b" stroke-width="3" stroke-dasharray="8 6" marker-end="url(#naR)"/>
  <rect x="358" y="124" width="152" height="44" rx="8" fill="#fde2e0" stroke="#c0392b" stroke-width="2"/>
  <text x="434" y="152" text-anchor="middle" font-size="17" font-weight="800" fill="#a52a1d">PEL skipped!</text>
  <rect x="589" y="120" width="175" height="52" rx="8" fill="#fff" stroke="#c0392b" stroke-width="2"/>
  <text x="676" y="152" text-anchor="middle" font-size="18" font-weight="700" fill="#262626">handle(msg)</text>
  <line x1="766" y1="146" x2="818" y2="146" stroke="#c0392b" stroke-width="3" marker-end="url(#naR)"/>
  <rect x="826" y="120" width="256" height="52" rx="8" fill="#c0392b"/>
  <text x="954" y="152" text-anchor="middle" font-size="18" font-weight="800" fill="#fff">Crash → lost silently</text>
</svg>`;

/* SVG 5 — Blocking socket vs COUNT batch timeline. */
const socketAndCount = () => `<svg viewBox="0 0 1110 270" width="1110" height="270" font-family="Arial">
  <!-- Panel A: Blocking needs its own connection -->
  <rect x="6" y="6" width="538" height="258" rx="14" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <text x="275" y="38" text-anchor="middle" font-size="20" font-weight="800" fill="#245077">1. Blocking parks the whole socket</text>

  <rect x="24" y="54" width="502" height="90" rx="10" fill="#fdf0ee" stroke="#c0392b" stroke-width="2"/>
  <text x="40" y="80" font-size="17" font-weight="800" fill="#a52a1d">✗ Shared main connection</text>
  <rect x="40" y="92" width="250" height="38" rx="6" fill="#c0392b"/>
  <text x="165" y="117" text-anchor="middle" font-size="16" font-weight="700" fill="#fff" font-family="Menlo,monospace">XREADGROUP BLOCK 5000</text>
  <rect x="302" y="92" width="66" height="38" rx="6" fill="#fff" stroke="#c0392b" stroke-width="2"/>
  <text x="335" y="117" text-anchor="middle" font-size="16" fill="#a52a1d" font-family="Menlo,monospace">GET</text>
  <rect x="376" y="92" width="66" height="38" rx="6" fill="#fff" stroke="#c0392b" stroke-width="2"/>
  <text x="409" y="117" text-anchor="middle" font-size="16" fill="#a52a1d" font-family="Menlo,monospace">SET</text>
  <text x="452" y="117" font-size="16" font-weight="700" fill="#a52a1d">hung!</text>

  <rect x="24" y="158" width="502" height="90" rx="10" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2"/>
  <text x="40" y="184" font-size="17" font-weight="800" fill="#1f6b40">✓ Dedicated worker connection</text>
  <rect x="40" y="196" width="234" height="38" rx="6" fill="#2f7d4f"/>
  <text x="157" y="221" text-anchor="middle" font-size="16" font-weight="700" fill="#fff" font-family="Menlo,monospace">Worker socket: BLOCK</text>
  <rect x="286" y="196" width="226" height="38" rx="6" fill="#fff" stroke="#2f7d4f" stroke-width="2"/>
  <text x="399" y="221" text-anchor="middle" font-size="16" font-weight="700" fill="#1f6b40">Main pool: GET / SET fast</text>

  <!-- Panel B: COUNT is a batch, not a prefetch -->
  <rect x="566" y="6" width="538" height="258" rx="14" fill="#fff7ef" stroke="#e08a1e" stroke-width="2.5"/>
  <text x="835" y="38" text-anchor="middle" font-size="20" font-weight="800" fill="#b85a2b">2. COUNT 10 = all 10 enter PEL at t = 0s</text>

  <rect x="588" y="56" width="494" height="44" rx="8" fill="#fff3c4" stroke="#e08a1e" stroke-width="2"/>
  <text x="835" y="84" text-anchor="middle" font-size="16" font-weight="700" fill="#9a4a12" font-family="Menlo,monospace">t=0s: [#1 #2 #3 #4 #5 #6 #7 #8 #9 #10] in PEL</text>

  <!-- Timeline axis -->
  <line x1="596" y1="184" x2="1076" y2="184" stroke="#404040" stroke-width="2.5"/>
  <rect x="596" y="138" width="46" height="36" rx="4" fill="#2f7d4f"/><text x="619" y="162" text-anchor="middle" font-size="16" fill="#fff" font-weight="700">#1</text>
  <rect x="644" y="138" width="46" height="36" rx="4" fill="#2f7d4f"/><text x="667" y="162" text-anchor="middle" font-size="16" fill="#fff" font-weight="700">#2</text>
  <rect x="692" y="138" width="46" height="36" rx="4" fill="#2f7d4f"/><text x="715" y="162" text-anchor="middle" font-size="16" fill="#fff" font-weight="700">#3</text>
  <text x="840" y="162" text-anchor="middle" font-size="20" font-weight="700" fill="#777">· · · 1s each · · ·</text>
  <rect x="976" y="138" width="46" height="36" rx="4" fill="#e08a1e"/><text x="999" y="162" text-anchor="middle" font-size="16" fill="#fff" font-weight="700">#9</text>
  <rect x="1024" y="138" width="52" height="36" rx="4" fill="#c0392b"/><text x="1050" y="162" text-anchor="middle" font-size="16" fill="#fff" font-weight="700">#10</text>

  <text x="596" y="208" font-size="16" fill="#555">0s</text>
  <text x="820" y="208" font-size="16" fill="#555">5s</text>
  <text x="1044" y="208" font-size="16" font-weight="800" fill="#c0392b">10s</text>
  <text x="835" y="242" text-anchor="middle" font-size="16" font-weight="700" fill="#a52a1d">Entry #10 sits pending 10s → looks stalled to sweeper!</text>
</svg>`;

/* SVG 6 — Four metrics dashboard strip. */
const fourMetrics = () => {
  const m = [
    ['lag', '0', 'unread queue depth (7.0+)', '#336791', '#eef4fa'],
    ['pending', '2', 'delivered, not XACKed', '#b85a2b', '#fff7ef'],
    ['idle', '62,114 ms', 'since last read', '#c0392b', '#fdf0ee'],
    ['consumers', '2', 'active worker count', '#1f6b40', '#f1f9f4'],
  ];
  const bw = 262, gap = 20;
  let s = `<svg viewBox="0 0 1110 132" width="1110" height="132" font-family="Arial">`;
  m.forEach(([name, val, desc, stroke, bg], i) => {
    const x = i * (bw + gap);
    s += `<rect x="${x + 2}" y="4" width="${bw - 4}" height="122" rx="12" fill="${bg}" stroke="${stroke}" stroke-width="2.5"/>`;
    s += `<text x="${x + bw / 2}" y="34" text-anchor="middle" font-size="18" font-weight="800" fill="${stroke}" font-family="Menlo,monospace">${name}</text>`;
    s += `<text x="${x + bw / 2}" y="76" text-anchor="middle" font-size="30" font-weight="800" fill="#262626">${val}</text>`;
    s += `<text x="${x + bw / 2}" y="108" text-anchor="middle" font-size="16" fill="#555">${desc}</text>`;
  });
  return s + '</svg>';
};

/* SVG 7 — The Two-System Gap: why exactly-once is impossible. */
const twoSystemGap = () => `<svg viewBox="0 0 1110 300" width="1110" height="300" font-family="Arial">
  <defs>
    <marker id="tgR" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#c0392b"/></marker>
    <marker id="tgO" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#b85a2b"/></marker>
  </defs>
  <!-- Case A: Work then XACK -->
  <rect x="8" y="8" width="1094" height="134" rx="14" fill="#fff7ef" stroke="#e08a1e" stroke-width="2.5"/>
  <text x="28" y="38" font-size="19" font-weight="800" fill="#b85a2b">Order A: Work first, then XACK  →  At-least-once (duplicate risk)</text>
  <rect x="28" y="54" width="236" height="68" rx="10" fill="#fff" stroke="#336791" stroke-width="2.5"/>
  <text x="146" y="84" text-anchor="middle" font-size="18" font-weight="800" fill="#245077">1. Charge card</text>
  <text x="146" y="108" text-anchor="middle" font-size="16" fill="#555">external payment API</text>
  <line x1="266" y1="88" x2="306" y2="88" stroke="#b85a2b" stroke-width="3" marker-end="url(#tgO)"/>
  <rect x="314" y="54" width="188" height="68" rx="10" fill="#fde2e0" stroke="#c0392b" stroke-width="2.5"/>
  <text x="408" y="84" text-anchor="middle" font-size="18" font-weight="800" fill="#a52a1d">Process dies!</text>
  <text x="408" y="108" text-anchor="middle" font-size="16" fill="#a52a1d">before XACK</text>
  <line x1="504" y1="88" x2="544" y2="88" stroke="#c0392b" stroke-width="3" stroke-dasharray="6 4" marker-end="url(#tgR)"/>
  <rect x="552" y="54" width="212" height="68" rx="10" fill="#fff" stroke="#999" stroke-width="2" stroke-dasharray="6 4"/>
  <text x="658" y="84" text-anchor="middle" font-size="18" font-weight="700" fill="#777">2. XACK (skipped)</text>
  <text x="658" y="108" text-anchor="middle" font-size="16" fill="#777">entry stays in PEL</text>
  <line x1="766" y1="88" x2="804" y2="88" stroke="#c0392b" stroke-width="3" marker-end="url(#tgR)"/>
  <rect x="812" y="54" width="272" height="68" rx="10" fill="#c0392b"/>
  <text x="948" y="84" text-anchor="middle" font-size="18" font-weight="800" fill="#fff">Reclaimed &amp; redelivered</text>
  <text x="948" y="108" text-anchor="middle" font-size="16" fill="#fde2e0">card charged TWICE</text>

  <!-- Case B: XACK then Work -->
  <rect x="8" y="158" width="1094" height="134" rx="14" fill="#fdf0ee" stroke="#c0392b" stroke-width="2.5"/>
  <text x="28" y="188" font-size="19" font-weight="800" fill="#a52a1d">Order B: XACK first, then Work  →  At-most-once (data-loss risk)</text>
  <rect x="28" y="204" width="236" height="68" rx="10" fill="#fff" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="146" y="234" text-anchor="middle" font-size="18" font-weight="800" fill="#1f6b40">1. XACK entry</text>
  <text x="146" y="258" text-anchor="middle" font-size="16" fill="#555">removed from PEL</text>
  <line x1="266" y1="238" x2="306" y2="238" stroke="#c0392b" stroke-width="3" marker-end="url(#tgR)"/>
  <rect x="314" y="204" width="188" height="68" rx="10" fill="#fde2e0" stroke="#c0392b" stroke-width="2.5"/>
  <text x="408" y="234" text-anchor="middle" font-size="18" font-weight="800" fill="#a52a1d">Process dies!</text>
  <text x="408" y="258" text-anchor="middle" font-size="16" fill="#a52a1d">before work runs</text>
  <line x1="504" y1="238" x2="544" y2="238" stroke="#c0392b" stroke-width="3" stroke-dasharray="6 4" marker-end="url(#tgR)"/>
  <rect x="552" y="204" width="212" height="68" rx="10" fill="#fff" stroke="#999" stroke-width="2" stroke-dasharray="6 4"/>
  <text x="658" y="234" text-anchor="middle" font-size="18" font-weight="700" fill="#777">2. Work (skipped)</text>
  <text x="658" y="258" text-anchor="middle" font-size="16" fill="#777">never ran at all</text>
  <line x1="766" y1="238" x2="804" y2="238" stroke="#c0392b" stroke-width="3" marker-end="url(#tgR)"/>
  <rect x="812" y="204" width="272" height="68" rx="10" fill="#c0392b"/>
  <text x="948" y="234" text-anchor="middle" font-size="18" font-weight="800" fill="#fff">Job silently lost</text>
  <text x="948" y="258" text-anchor="middle" font-size="16" fill="#fde2e0">no record left in PEL</text>
</svg>`;

/* Thin-stroke icons for icards */
const icSplit = iconSvg('<path d="M16 3h5v5M4 20L21 3M21 16v5h-5M15 15l6 6M4 4l5 5"/>', '#336791');
const icList = iconSvg('<path d="M9 5H7a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V7a2 2 0 0 0-2-2h-2"/><rect x="9" y="3" width="6" height="4" rx="1"/><path d="M9 12h6M9 16h4"/>', '#b85a2b');
const icLoop = iconSvg('<path d="M21 12a9 9 0 0 0-15.5-6.3L3 8m0-5v5h5M3 12a9 9 0 0 0 15.5 6.3L21 16m0 5v-5h-5"/>', '#2f7d4f');
const icShield = iconSvg('<path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/><path d="M9 12l2 2 4-4"/>', '#c0392b');
const icKey = iconSvg('<circle cx="7.5" cy="15.5" r="4.5"/><path d="M11 12l9-9M17 6l3 3M14 9l3 3"/>', '#336791');
const icDb = iconSvg('<ellipse cx="12" cy="5" rx="8" ry="3"/><path d="M4 5v14c0 1.7 3.6 3 8 3s8-1.3 8-3V5M4 12c0 1.7 3.6 3 8 3s8-1.3 8-3"/>', '#2f7d4f');
const icCard = iconSvg('<rect x="2" y="5" width="20" height="14" rx="2"/><path d="M2 10h20M6 15h4"/>', '#b85a2b');

export const slides = lamDeck({ chuong: 'Chapter 8 — Pub/Sub and Streams', bai: '8.3' }, [
  {
    cover: true,
    t: 'Consumer groups:<br>competing workers,<br>done right',
    sub: 'Split work inside a group, track in-flight jobs in the PEL,<br>and survive crashes without losing or duplicating work.',
  },

  {
    t: 'What you will get from this lesson',
    giua: true,
    body: icards([
      [icSplit, 'Split within, fan out across', 'How consumer groups divide entries among workers while independent groups each see the entire stream.'],
      [icList, 'The PEL & XACK', 'Why the Pending Entries List turns a stream into a real queue — and how <b>&gt;</b> differs from explicit ID <b>0</b>.'],
      [icLoop, 'Production worker loop', 'Full startup-drain loop, blocking sockets, batch sizing, and the 4 <b>XINFO</b> metrics to put on a dashboard.'],
      [icShield, 'At-least-once & idempotency', 'Why exactly-once is impossible across two systems, and 3 concrete ways to make every handler safe on redelivery.'],
    ], 2, { fs: 21 }) +
    box('Why plain XREAD is not enough', 'Plain <code class="i">XREAD</code> gives <b>every reader every entry</b> — great for fan-out, useless for a work queue where each job should be processed once.', 'lam'),
  },

  {
    t: 'Everyday example first: a kitchen ticket rail',
    body: kitchenRail() +
    `<p style="font-size:21px;margin:0">New orders arrive on one stream. Inside the kitchen team, chefs <b>split</b> tickets so two chefs never cook the same dish — and a ticket stays pinned on the rail until the dish is plated.</p>` +
    two(
      box('Competing workers', 'Chef 1 takes #1 and #2; Chef 2 takes #3. Adding more chefs scales throughput.', 'xanh'),
      box('Unfinished stays visible', 'If Chef 1 walks out mid-cook, #1 and #2 remain pinned on the rail — never silently lost.', ''),
    ),
  },

  {
    t: 'Split within a group, fan out across groups',
    body: splitFanOut() +
    bang(['Reader pattern', 'Who gets each entry?', 'Tracks in-flight work?', 'Best for'], [
      ['Plain <code class="i">XREAD</code>', 'Every reader gets <b>every</b> entry', 'No — cursor only', 'Fan-out logs, live feeds'],
      ['Consumer group', '<b>Split</b> inside group; <b>copied</b> across groups', '<b>Yes — PEL</b> + <code class="i">XACK</code>', 'Competing worker queues'],
    ], { crit: true, co: 19 }),
  },

  {
    t: 'Creating a group and splitting entries',
    body: redisCli(`redis-cli DEL orders >/dev/null
redis-cli XGROUP CREATE orders billing '$' MKSTREAM
redis-cli XADD orders '*' order 1 amount 100 >/dev/null
redis-cli XADD orders '*' order 2 amount 250 >/dev/null
redis-cli XADD orders '*' order 3 amount 75  >/dev/null
# Two workers pull from the same group — entries are SPLIT, not copied
redis-cli XREADGROUP GROUP billing worker-1 COUNT 2 STREAMS orders '>'
redis-cli XREADGROUP GROUP billing worker-2 COUNT 2 STREAMS orders '>'`, { sm: true, hl: [2, 7, 8] }) +
    two(
      term(`OK
1) 1) "orders"
   2) 1) 1) "1755949301001-0"
         2) 1) "order"
            2) "1"
            3) "amount"
            4) "100"
      2) 1) "1755949301001-1"
         2) 1) "order"
            2) "2"
            3) "amount"
            4) "250"`, { sm: true, title: 'XGROUP CREATE + worker-1 (2 entries)', hl: [3, 8] }),
      cot(
        term(`1) 1) "orders"
   2) 1) 1) "1755949301002-0"
         2) 1) "order"
            2) "3"
            3) "amount"
            4) "75"`, { sm: true, title: 'worker-2 (remaining 1 entry)', hl: [2] }),
        box('Split, not copied', '<code class="i">worker-1</code> received orders <b>1 &amp; 2</b>; <code class="i">worker-2</code> received order <b>3</b>. Neither saw the other’s entries.', 'xanh'),
      ),
    ),
  },

  {
    t: 'Five creation & naming rules that bite in production',
    body: `<p style="font-size:21px;margin:0">Five small choices in <code class="i">XGROUP CREATE</code> and consumer naming cause most production surprises:</p>` +
    bang(['Rule', 'How Redis behaves', 'Production catch'], [
      [c('$') + ' vs ' + c('0') + ' at creation', c('$') + ' = only new entries; ' + c('0') + ' = replay from start', c('0') + ' on a 1M-entry stream delivers all 1M old jobs'],
      [c('MKSTREAM'), 'Creates empty stream if key is missing', 'Without it, consumer deployed before producer errors out'],
      ['Implicit consumers', 'First ' + c('XREADGROUP') + ' auto-creates the consumer', 'A typo like ' + c('worekr-1') + ' silently creates a phantom PEL'],
      ['Independent groups', c('billing') + ' &amp; ' + c('analytics') + ' each get every entry', 'Each group keeps its own cursor and its own PEL'],
      ['Stable names', 'Use ' + c('POD_NAME') + ' or persistent worker ID', 'Random UUID per restart abandons old PEL entries (8.4)'],
    ], { crit: true, co: 19 }) +
    two(
      box('Design takeaway', 'Split <b>within</b> a group, fan out <b>across</b> groups — each group keeps its own read cursor and its own PEL.', 'xanh'),
      box('Startup checklist', 'Always pass <code class="i">MKSTREAM</code>, choose <code class="i">$</code> vs <code class="i">0</code> deliberately, and give every worker a stable name so restarts reclaim pending work.', 'lam'),
    ),
  },

  {
    t: 'The PEL — what turns a stream into a queue',
    body: pelLifecycle() +
    two(
      box('Recorded at delivery', 'The instant Redis hands an entry to a consumer, it writes <b>entry ID, consumer, idle time, and delivery count</b> into the group’s PEL.', 'lam'),
      box('XACK after work succeeds', 'Acking <i>before</i> processing turns the group into a plain <code class="i">XREAD</code> with extra steps and zero crash recovery.', 'do2'),
    ),
  },

  {
    t: 'Inspecting the PEL with XPENDING',
    body: redisCli(`redis-cli XPENDING orders billing
redis-cli XPENDING orders billing - + 10`, { sm: true }) +
    two(
      cot(
        term(`1) (integer) 3
2) "1755949301001-0"
3) "1755949301002-0"
4) 1) 1) "worker-1"
      2) "2"
   2) 1) "worker-2"
      2) "1"`, { sm: true, title: 'XPENDING summary (3 in flight)', hl: [1, 4, 6] }),
        box('Summary output', 'Total pending (<b>3</b>), smallest &amp; largest IDs, and pending count per consumer (<code class="i">worker-1: 2</code>, <code class="i">worker-2: 1</code>).', 'lam'),
      ),
      term(`1) 1) "1755949301001-0"
   2) "worker-1"
   3) (integer) 18442
   4) (integer) 1
2) 1) "1755949301001-1"
   2) "worker-1"
   3) (integer) 18442
   4) (integer) 1
3) 1) "1755949301002-0"
   2) "worker-2"
   3) (integer) 12007
   4) (integer) 1`, { sm: true, title: 'XPENDING - + 10 (entry, owner, idle ms, deliveries)', hl: [3, 4, 11, 12] }),
    ) +
    `<p style="font-size:19px;margin:0;color:#555">Each detailed row reports <b>4 fields</b>: (1) entry ID, (2) owning consumer, (3) milliseconds idle since delivery, and (4) delivery count.</p>`,
  },

  {
    t: 'Acknowledging (XACK) and re-reading own pending (0)',
    body: redisCli(`redis-cli XACK orders billing 1755949301001-0
redis-cli XPENDING orders billing
# An explicit ID (not >) re-reads THIS consumer's still-pending entries
redis-cli XREADGROUP GROUP billing worker-1 STREAMS orders 0`, { sm: true, hl: [1, 4] }) +
    two(
      term(`(integer) 1
1) (integer) 2
2) "1755949301001-1"
3) "1755949301002-0"
4) 1) 1) "worker-1"
      2) "1"
   2) 1) "worker-2"
      2) "1"`, { sm: true, title: 'XACK (1 removed) + updated XPENDING', hl: [1, 2] }),
      term(`1) 1) "orders"
   2) 1) 1) "1755949301001-1"
         2) 1) "order"
            2) "2"
            3) "amount"
            4) "250"`, { sm: true, title: 'XREADGROUP ... 0 (worker-1 pending)', hl: [2] }),
    ) +
    two(
      box('&gt; — steady-state path', 'Asks for entries <b>never delivered to anyone</b>; advances the group’s <code class="i">last-delivered-id</code>.', 'lam'),
      box('0 — crash-recovery path', 'Re-reads <b>only this consumer’s</b> unacked entries. Never returns another consumer’s work (that is <code class="i">XCLAIM</code>, Lesson 8.4).', 'xanh'),
    ),
  },

  {
    t: 'The NOACK trap: at-most-once in disguise',
    body: noackFlow() +
    vsd(
      `<p style="font-size:19px;margin:0">${c('XREADGROUP GROUP g c NOACK STREAMS s >')}</p>
      <ul style="font-size:19px;margin:8px 0 0">
        <li>Skips the PEL completely — entry is considered <b>done at delivery</b></li>
        <li>A crashed worker loses in-flight jobs with <b>no trace</b> (at-most-once — same guarantee Pub/Sub gives for free)</li>
        <li>If you see <code class="i">NOACK</code> in a codebase, assume someone added it to silence a bug</li>
      </ul>`,
      `<p style="font-size:19px;margin:0">${c('XREADGROUP GROUP g c STREAMS s >')} + ${c('XACK')}</p>
      <ul style="font-size:19px;margin:8px 0 0">
        <li>Keeps every in-flight entry visible in the PEL until work succeeds</li>
        <li>Only defensible <code class="i">NOACK</code> case: extreme-volume, <b>loss-tolerant</b> streams where PEL bookkeeping is a measured bottleneck</li>
        <li>For work queues, always keep the PEL on</li>
      </ul>`,
      '✗ Avoid NOACK',
      '✓ Keep PEL + XACK',
    ),
  },

  {
    t: 'The worker loop (1/2): setup & startup drain',
    body: js(`const STREAM = 'orders', GROUP = 'billing';
const CONSUMER = process.env.POD_NAME ?? 'worker-1';   // stable, not random
// Create the group once; ignore BUSYGROUP if it already exists
try { await redis.xGroupCreate(STREAM, GROUP, '$', { MKSTREAM: true }); }
catch (e) { if (!String(e).includes('BUSYGROUP')) throw e; }

async function run() {
  await drain('0');              // 1. finish what this consumer left pending
  for (;;) await drain('>');     // 2. loop on new entries forever
}`, { sm: true, hl: [2, 4, 8, 9] }) +
    flow([
      { t: '1. Stable ID', s: 'POD_NAME, not UUID', mau: '#336791' },
      { t: '2. Create Group', s: 'MKSTREAM + BUSYGROUP', mau: '#e08a1e' },
      { t: "3. drain('0')", s: 'recover own PEL first', mau: '#2f7d4f' },
      { t: "4. drain('>')", s: 'loop new entries', mau: '#b85a2b' },
    ], { h: 112, fs: 21 }) +
    box('Why drain 0 before looping on &gt;?', 'A consumer that restarts and jumps straight to <code class="i">&gt;</code> abandons whatever it held when it died. Draining <code class="i">0</code> on startup is the cheap half of recovery (the other half is <code class="i">XCLAIM</code>, Lesson 8.4).', 'xanh'),
  },

  {
    t: 'The worker loop (2/2): drain() & safe acknowledgement',
    body: js(`async function drain(from) {
  const res = await redis.xReadGroup(
    GROUP, CONSUMER, [{ key: STREAM, id: from }], { COUNT: 10, BLOCK: 5000 });
  if (!res) return;                       // BLOCK timed out — normal
  for (const { messages } of res)
    for (const { id, message } of messages) {
      try {
        await handle(message);            // must be idempotent
        await redis.xAck(STREAM, GROUP, id);
      } catch (err) {
        log.error({ id, err }, 'handler failed; leaving in PEL for retry');
      }
    }
}`, { sm: true, hl: [3, 4, 8, 9] }) +
    two(
      box('Never ack in finally', 'Leaving a failed entry in the PEL is <b>how it gets retried</b>. Acking in <code class="i">finally</code> silently drops retryable failures.', 'do2'),
      box('BLOCK returning null is normal', 'It simply means 5 seconds elapsed with nothing new. Loop again — do not log an error every 5 seconds.', 'lam'),
    ),
  },

  {
    t: 'Two operational gotchas: blocking sockets & COUNT',
    body: socketAndCount() +
    two(
      box('Blocking needs its own connection', 'A Redis socket is unusable while parked on <code class="i">BLOCK</code> (Lesson 1.5). Blocking on your main client stalls every other command behind it.', 'lam'),
      box('Match COUNT to handler speed', '<code class="i">COUNT</code> is a batch, not a prefetch: all 10 entries land in your PEL at once. Pick a small <code class="i">COUNT</code> if each job is slow.', ''),
    ),
  },

  {
    t: 'Seeing who is behind: XINFO GROUPS & CONSUMERS',
    body: redisCli(`redis-cli XINFO GROUPS orders
redis-cli XINFO CONSUMERS orders billing`, { sm: true }) +
    two(
      cot(
        term(`1)  1) "name"
    2) "billing"
    3) "consumers"
    4) (integer) 2
    5) "pending"
    6) (integer) 2
    7) "last-delivered-id"
    8) "1755949301002-0"
    9) "entries-read"
   10) (integer) 3
   11) "lag"
   12) (integer) 0`, { sm: true, title: 'XINFO GROUPS orders', hl: [4, 6, 12] }),
        box('Heads-up on lag (Redis 7.0+)', '<code class="i">lag</code> can come back <code class="i">nil</code> after <code class="i">XDEL</code> or an exact trim — handle <code class="i">nil</code> in monitoring.', 'lam'),
      ),
      term(`1) 1) "name"
   2) "worker-1"
   3) "pending"
   4) (integer) 1
   5) "idle"
   6) (integer) 62114
   7) "inactive"
   8) (integer) 62114
2) 1) "name"
   2) "worker-2"
   3) "pending"
   4) (integer) 1
   5) "idle"
   6) (integer) 55880
   7) "inactive"
   8) (integer) 55880`, { sm: true, title: 'XINFO CONSUMERS orders billing', hl: [4, 6, 12, 14] }),
    ),
  },

  {
    t: 'Four numbers worth a dashboard',
    body: fourMetrics() +
    bang(['Metric pattern', 'What is really happening', 'What to do'], [
      [c('lag') + ' climbing, ' + c('idle') + ' low', 'Workers are healthy but cannot keep up with arrival rate', 'Scale out more workers or optimize handler'],
      [c('pending') + ' rising, ' + c('lag') + ' flat', '<b>Handlers are failing</b> and not acking — NOT queue backlog', 'Inspect error logs &amp; PEL; fix failing handler'],
      [c('idle') + ' high (mins), ' + c('lag') + ' up', '<b>Dead/hung worker</b> whose process is still running', 'Investigate hang; reclaim via <code class="i">XCLAIM</code> (8.4)'],
      [c('consumers') + ' spikes or drops', 'Missing pods or typo / random-UUID ghost consumers', 'Fix naming; clean dead consumers'],
    ], { crit: true, co: 19 }) +
    `<p style="font-size:19px;margin:0;color:#555"><code class="i">consumers</code> makes your worker pool directly observable in Redis — just like <code class="i">blocked_clients</code> in Lesson 4.1.</p>`,
  },

  {
    t: 'Pitfall: why exactly-once is impossible',
    body: twoSystemGap() +
    box('At-least-once is a law of two systems, not a missing feature', 'There is no atomic transaction spanning Redis and an external database or payment API (Lesson 6.4). No placement of <code class="i">XACK</code> closes the gap — so <b>every handler must be idempotent</b>.', 'do2'),
  },

  {
    t: 'Making every handler idempotent',
    giua: true,
    body: `<p style="font-size:22px;margin:0">Because every entry can be delivered more than once, <b>idempotency</b> is the handler’s job. Pick one of three proven guards:</p>` +
    icards([
      [icKey, '1. Stream ID in Redis', 'Use the entry ID you already have as a dedupe key (<code class="i">SET done:&lt;id&gt; 1 NX</code>, 24h TTL) and skip if already set.'],
      [icDb, '2. DB unique constraint', 'Enforce <code class="i">UNIQUE (order_id)</code> in PostgreSQL so a redelivered job cannot insert a duplicate row.'],
      [icCard, '3. External API key', 'Pass the entry ID or order ID as an idempotency key so the payment provider deduplicates for you (Lesson 7.5).'],
    ], 3, { fs: 19 }) +
    two(
      redisCli(`# Dedupe guard using the stream entry ID
SET done:1755949301001-0 1 NX EX 86400
# OK on first run; skip work if already set`, { sm: true, hl: [2] }),
      box('Write it down per handler', 'Document <b>which mechanism</b> each handler relies on. “This entry can be delivered twice” is a property of the system.', 'xanh'),
    ),
  },

  {
    t: 'Common traps: wrong vs right',
    body: vsd(
      `<ul style="font-size:20px;margin:0">
        <li>Random UUID consumer name per restart → orphaned PEL entries</li>
        <li>Calling <code class="i">XACK</code> inside <code class="i">finally</code> → retryable errors silently dropped</li>
        <li>Passing <code class="i">0</code> to <code class="i">XGROUP CREATE</code> by accident → replays 1M old entries</li>
        <li>Using <code class="i">NOACK</code> or assuming <code class="i">XACK</code> gives exactly-once</li>
      </ul>`,
      `<ul style="font-size:20px;margin:0">
        <li>Stable <code class="i">POD_NAME</code> / worker ID + <code class="i">drain('0')</code> on startup</li>
        <li>Call <code class="i">XACK</code> only inside <code class="i">try</code> after <code class="i">handle()</code> succeeds</li>
        <li>Pick <code class="i">$</code> (new) or <code class="i">0</code> (replay) deliberately + <code class="i">MKSTREAM</code></li>
        <li>Keep the PEL on and give every handler an idempotency key</li>
      </ul>`,
    ) +
    box('In Node.js production (Lessons 12.5 & 13.2)', 'Pub/Sub drops messages for offline listeners; a Stream consumer group preserves jobs across crashes. Most Node teams adopt <b>BullMQ</b> (built on Redis hashes, lists, and streams) when they want retries, delays, and backoff out of the box.', 'lam'),
  },

  {
    t: 'Exercise: spot the bugs and make it safe',
    body: two(
      js(`const CONSUMER = crypto.randomUUID();

async function processOne(id, msg) {
  try {
    await chargeCard(msg.order, msg.amount);
  } catch (err) {
    log.error(err);
  } finally {
    await redis.xAck('orders', 'billing', id);
  }
}`, { sm: true, hl: [1, 5, 8, 9] }),
      steps([
        'Find <b>two</b> consumer-group bugs in this worker code.',
        'What goes wrong if the process crashes right after <b>chargeCard()</b>?',
        'How do you make this handler safe against redelivery?',
      ]),
      'r64',
    ) +
    box('Solution', '1) <b>Random UUID</b> abandons PEL entries on restart (use stable <code class="i">POD_NAME</code>); <b>xAck in finally</b> silently drops failed charges (move inside <code class="i">try</code> after work succeeds). 2) Entry stays in PEL → redelivered → <b>card charged twice</b>. 3) Deduplicate with <code class="i">SET done:&lt;id&gt; 1 NX EX 86400</code>, a DB unique key on <code class="i">(order_id)</code>, or a payment API idempotency key.', 'xanh'),
  },

  {
    t: 'Check yourself',
    to: true,
    giua: true,
    body: `<ol>
      <li>On stream <code class="i">orders</code>, why do groups <code class="i">billing</code> and <code class="i">analytics</code> each see every entry, while <code class="i">worker-1</code> and <code class="i">worker-2</code> inside <code class="i">billing</code> split them?</li>
      <li>A worker restarts with the same <code class="i">POD_NAME</code>. Why must it read with <code class="i">0</code> before reading new entries with <code class="i">&gt;</code>?</li>
      <li><code class="i">XINFO GROUPS</code> shows <code class="i">lag</code> flat at 0, while <code class="i">pending</code> rises steadily. Are your workers too slow, or is something else broken?</li>
    </ol>` +
    box('Answers', '1) Redis splits entries <i>within</i> a group and fans out <i>across</i> independent groups (each has its own cursor and PEL). 2) <code class="i">&gt;</code> only returns never-delivered entries; <code class="i">0</code> re-reads this consumer’s own unacked PEL entries left behind before the crash. 3) <b>Handlers are failing</b> and leaving entries unacked — flat lag means workers are keeping up with reading.', 'xanh'),
  },

  {
    t: 'Summary & next lesson',
    to: true,
    giua: true,
    body: `<ul>
      <li><b>Split within, fan out across</b>: one group divides work; separate groups each see the full stream</li>
      <li><b>The PEL makes it a queue</b>: delivery records an entry; only <code class="i">XACK</code> after success removes it (skip <code class="i">NOACK</code>)</li>
      <li><b>Worker loop</b>: stable name, <code class="i">MKSTREAM</code>, drain <code class="i">0</code> on startup, loop <code class="i">&gt;</code>, dedicated socket, never ack in <code class="i">finally</code></li>
      <li><b>Watch 4 metrics</b>: <code class="i">lag</code>, <code class="i">pending</code>, <code class="i">idle</code>, and <code class="i">consumers</code> via <code class="i">XINFO</code></li>
      <li><b>At-least-once</b>: give every handler an idempotency key (e.g. the stream entry ID)</li>
    </ul>` +
    box('Next & Practice', 'Next: <b>Lesson 8.4</b> — claiming stalled entries from dead consumers (<code class="i">XCLAIM</code> / <code class="i">XAUTOCLAIM</code>). Practice building the worker pool on <b>cuongthai.com/code-lab</b>.', 'lam'),
  },
]);
