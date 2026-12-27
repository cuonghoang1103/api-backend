/**
 * sb-15-2 — Spring Boot · Chapter 15 · Lesson 15.2 "Metrics with Micrometer and Prometheus".
 * Source: ngu-canh/bai-web.html (LabFlow: Spring Boot 4.1.2, Micrometer 1.17.2, Prometheus 3.16.0, Grafana 13.2.6).
 */
import {
  lamDeck, java, yml, term, bang, two, cot, box, steps, icards, iconSvg, flow, kw, vsd, c,
} from './_sb-chung.mjs';

export const deck = {
  key: 'sb-15-2',
  code: 'SB 15.2',
  title: 'Metrics with Micrometer and Prometheus',
  sub: 'Counters, gauges, timers · p95 histograms · cardinality · symptom alerts & Grafana',
};

/* SVG 1: Motorbike dashboard analogy (Counter, Gauge, Timer + Prometheus scrape). */
const motorbikeDash = () => `<svg viewBox="0 0 1110 274" width="1110" height="274" font-family="Arial">
  <defs><marker id="m15a" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#b85a2b"/></marker></defs>
  <g>
    <rect x="10" y="10" width="265" height="208" rx="14" fill="#eef4fa" stroke="#336791" stroke-width="3"/>
    <text x="142" y="42" text-anchor="middle" font-size="22" font-weight="800" fill="#245077">Counter</text>
    <rect x="34" y="58" width="216" height="48" rx="8" fill="#1e1e1e"/>
    <text x="142" y="90" text-anchor="middle" font-size="22" font-weight="700" fill="#7ee787" font-family="Menlo,monospace">0 1 4 8 2 0 km</text>
    <text x="142" y="138" text-anchor="middle" font-size="18" font-weight="700" fill="#333">Odometer — only goes up</text>
    <text x="142" y="166" text-anchor="middle" font-size="16" fill="#555">bookings placed, API errors</text>
    <text x="142" y="196" text-anchor="middle" font-size="16" font-weight="700" fill="#336791">↑ monotonic only</text>
  </g>
  <g>
    <rect x="295" y="10" width="265" height="208" rx="14" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="3"/>
    <text x="427" y="42" text-anchor="middle" font-size="22" font-weight="800" fill="#1f6b40">Gauge</text>
    <path d="M372,108 A55,55 0 0,1 482,108" fill="none" stroke="#c9d5e2" stroke-width="10" stroke-linecap="round"/>
    <path d="M372,108 A55,55 0 0,1 462,66" fill="none" stroke="#2f7d4f" stroke-width="10" stroke-linecap="round"/>
    <line x1="427" y1="108" x2="458" y2="72" stroke="#b85a2b" stroke-width="4" stroke-linecap="round"/>
    <circle cx="427" cy="108" r="6" fill="#b85a2b"/>
    <text x="355" y="112" text-anchor="middle" font-size="16" font-weight="700" fill="#555">E</text>
    <text x="499" y="112" text-anchor="middle" font-size="16" font-weight="700" fill="#555">F</text>
    <text x="427" y="140" text-anchor="middle" font-size="18" font-weight="700" fill="#333">Fuel level — up &amp; down</text>
    <text x="427" y="168" text-anchor="middle" font-size="16" fill="#555">pending &amp; stuck events</text>
    <text x="427" y="196" text-anchor="middle" font-size="16" font-weight="700" fill="#1f6b40">↕ read on each scrape</text>
  </g>
  <g>
    <rect x="580" y="10" width="265" height="208" rx="14" fill="#fff7ef" stroke="#e08a1e" stroke-width="3"/>
    <text x="712" y="42" text-anchor="middle" font-size="22" font-weight="800" fill="#b85a2b">Timer</text>
    <rect x="616" y="80" width="38" height="30" rx="4" fill="#2f7d4f"/>
    <rect x="664" y="60" width="38" height="50" rx="4" fill="#336791"/>
    <rect x="712" y="70" width="38" height="40" rx="4" fill="#e08a1e"/>
    <rect x="760" y="92" width="38" height="18" rx="4" fill="#c0392b"/>
    <line x1="606" y1="110" x2="808" y2="110" stroke="#888" stroke-width="2"/>
    <text x="712" y="140" text-anchor="middle" font-size="18" font-weight="700" fill="#333">Trip log — how long</text>
    <text x="712" y="168" text-anchor="middle" font-size="16" fill="#555">HTTP &amp; booking latency</text>
    <text x="712" y="196" text-anchor="middle" font-size="16" font-weight="700" fill="#b85a2b">count + sum + buckets</text>
  </g>
  <line x1="896" y1="114" x2="852" y2="114" stroke="#b85a2b" stroke-width="3.5" stroke-dasharray="6 4" marker-end="url(#m15a)"/>
  <text x="874" y="100" text-anchor="middle" font-size="16" font-weight="800" fill="#b85a2b">5 s</text>
  <g>
    <rect x="900" y="34" width="200" height="160" rx="14" fill="#fffaf5" stroke="#b85a2b" stroke-width="3"/>
    <text x="1000" y="74" text-anchor="middle" font-size="22" font-weight="800" fill="#b85a2b">Prometheus</text>
    <text x="1000" y="106" text-anchor="middle" font-size="17" fill="#333">reads dashboard</text>
    <text x="1000" y="130" text-anchor="middle" font-size="17" fill="#333">every 5 seconds</text>
    <text x="1000" y="164" text-anchor="middle" font-size="16" font-weight="700" fill="#555">(pull / scrape)</text>
  </g>
  <text x="555" y="256" text-anchor="middle" font-size="19" font-weight="700" fill="#404040">You do not log every turn of the wheel — Prometheus glances at the dashboard on a schedule and writes it down.</text>
</svg>`;

/* SVG 2: LabFlow 2-instance Micrometer -> Prometheus -> Grafana / Alerts architecture. */
const stackArch = () => `<svg viewBox="0 0 1110 296" width="1110" height="296" font-family="Arial">
  <defs>
    <marker id="m15b" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#b85a2b"/></marker>
    <marker id="m15bG" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#2f7d4f"/></marker>
    <marker id="m15bR" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#c0392b"/></marker>
  </defs>
  <g>
    <rect x="10" y="12" width="350" height="114" rx="12" fill="#eef4fa" stroke="#336791" stroke-width="3"/>
    <text x="185" y="42" text-anchor="middle" font-size="20" font-weight="800" fill="#245077">LabFlow Instance A</text>
    <text x="185" y="70" text-anchor="middle" font-size="16" fill="#555" font-family="Menlo,monospace">API :8080 (public) · Micrometer</text>
    <text x="185" y="100" text-anchor="middle" font-size="16" font-weight="700" fill="#1f6b40" font-family="Menlo,monospace">Mgmt :8081 /actuator/prometheus</text>
  </g>
  <g>
    <rect x="10" y="148" width="350" height="114" rx="12" fill="#eef4fa" stroke="#336791" stroke-width="3"/>
    <text x="185" y="178" text-anchor="middle" font-size="20" font-weight="800" fill="#245077">LabFlow Instance B</text>
    <text x="185" y="206" text-anchor="middle" font-size="16" fill="#555" font-family="Menlo,monospace">API :8090 (public) · Micrometer</text>
    <text x="185" y="236" text-anchor="middle" font-size="16" font-weight="700" fill="#1f6b40" font-family="Menlo,monospace">Mgmt :8091 /actuator/prometheus</text>
  </g>
  <g>
    <rect x="466" y="48" width="244" height="180" rx="14" fill="#fff7ef" stroke="#e08a1e" stroke-width="3.5"/>
    <text x="588" y="88" text-anchor="middle" font-size="23" font-weight="800" fill="#b85a2b">Prometheus</text>
    <text x="588" y="116" text-anchor="middle" font-size="17" fill="#555" font-family="Menlo,monospace">port :9090</text>
    <text x="588" y="148" text-anchor="middle" font-size="17" fill="#333">TSDB time series</text>
    <text x="588" y="174" text-anchor="middle" font-size="17" fill="#333">PromQL queries</text>
    <text x="588" y="200" text-anchor="middle" font-size="17" fill="#333">rules.yml evaluator</text>
  </g>
  <line x1="464" y1="112" x2="366" y2="96" stroke="#b85a2b" stroke-width="3" marker-end="url(#m15b)"/>
  <line x1="464" y1="164" x2="366" y2="220" stroke="#b85a2b" stroke-width="3" marker-end="url(#m15b)"/>
  <text x="415" y="146" text-anchor="middle" font-size="16" font-weight="800" fill="#b85a2b">scrape</text>
  <text x="415" y="166" text-anchor="middle" font-size="16" font-weight="800" fill="#b85a2b">every 5s</text>
  <g>
    <rect x="810" y="12" width="290" height="114" rx="12" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="3"/>
    <text x="955" y="46" text-anchor="middle" font-size="22" font-weight="800" fill="#1f6b40">Grafana :3000</text>
    <text x="955" y="76" text-anchor="middle" font-size="17" fill="#333">6 provisioned panels</text>
    <text x="955" y="104" text-anchor="middle" font-size="16" fill="#555">queries Prometheus live</text>
  </g>
  <g>
    <rect x="810" y="148" width="290" height="114" rx="12" fill="#fdf0ee" stroke="#c0392b" stroke-width="3"/>
    <text x="955" y="182" text-anchor="middle" font-size="22" font-weight="800" fill="#a52a1d">Alert Rules</text>
    <text x="955" y="212" text-anchor="middle" font-size="17" fill="#333">pending → firing</text>
    <text x="955" y="240" text-anchor="middle" font-size="16" fill="#555">pages or tickets on-call</text>
  </g>
  <line x1="712" y1="108" x2="804" y2="74" stroke="#2f7d4f" stroke-width="3" marker-end="url(#m15bG)"/>
  <text x="748" y="68" text-anchor="middle" font-size="16" font-weight="700" fill="#1f6b40">PromQL</text>
  <line x1="712" y1="168" x2="804" y2="202" stroke="#c0392b" stroke-width="3" marker-end="url(#m15bR)"/>
  <text x="748" y="216" text-anchor="middle" font-size="16" font-weight="700" fill="#a52a1d">alerts</text>
  <text x="555" y="288" text-anchor="middle" font-size="17" font-weight="700" fill="#b85a2b">Internal network only — Prometheus scrapes management ports 8081 / 8091, never public API ports 8080 / 8090.</text>
</svg>`;

/* SVG 3: Cardinality explosion measured bar chart (15.2c). */
const cardBars = () => `<svg viewBox="0 0 1110 218" width="1110" height="218" font-family="Arial">
  <g>
    <text x="10" y="42" font-size="19" font-weight="800" fill="#245077">Baseline (0 visits)</text>
    <rect x="280" y="14" width="22" height="42" rx="6" fill="#336791"/>
    <text x="316" y="42" font-size="18" fill="#333"><tspan font-weight="700">0 series</tspan> · 30,406 B (0.159s)</text>
  </g>
  <g>
    <text x="10" y="106" font-size="19" font-weight="800" fill="#a52a1d">20,000 user tags (BUG)</text>
    <rect x="280" y="78" width="550" height="42" rx="6" fill="#c0392b"/>
    <text x="555" y="106" text-anchor="middle" font-size="18" font-weight="800" fill="#fff">965,871 B — 31× larger scrape page!</text>
    <text x="844" y="106" font-size="19" font-weight="800" fill="#c0392b">20,000 series</text>
  </g>
  <g>
    <text x="10" y="170" font-size="19" font-weight="800" fill="#1f6b40">MeterFilter cap = 100</text>
    <rect x="280" y="142" width="38" height="42" rx="6" fill="#2f7d4f"/>
    <text x="332" y="170" font-size="18" font-weight="700" fill="#1f6b40">100 series · 61,582 B (0.017s) — capped!</text>
  </g>
  <text x="280" y="208" font-size="16" fill="#555">Prometheus TSDB during bug: 21,545 total series — 20,000 (93 %) from this one useless metric.</text>
</svg>`;

/* SVG 4: Latency distribution A vs B — why average lies (15.2d). */
const avgLiesChart = () => `<svg viewBox="0 0 1110 278" width="1110" height="278" font-family="Arial">
  <g>
    <rect x="10" y="6" width="535" height="266" rx="14" fill="#fffaf9" stroke="#c0392b" stroke-width="3"/>
    <text x="277" y="38" text-anchor="middle" font-size="22" font-weight="800" fill="#a52a1d">Instance A — 1,000 requests</text>
    <text x="277" y="64" text-anchor="middle" font-size="17" fill="#555">940 × 10 ms (94 %)   +   60 × 1,000 ms (6 %)</text>
    <rect x="34" y="82" width="452" height="42" rx="6" fill="#2f7d4f"/>
    <text x="260" y="109" text-anchor="middle" font-size="18" font-weight="800" fill="#fff">94 % fast (10 ms)</text>
    <rect x="488" y="82" width="32" height="42" rx="4" fill="#c0392b"/>
    <text x="520" y="144" text-anchor="end" font-size="16" font-weight="800" fill="#c0392b">6 % slow = 1,000 ms ↑</text>
    <rect x="28" y="160" width="152" height="94" rx="10" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2"/>
    <text x="104" y="186" text-anchor="middle" font-size="16" font-weight="700" fill="#1f6b40">p50 (median)</text>
    <text x="104" y="218" text-anchor="middle" font-size="24" font-weight="800" fill="#1f6b40">12 ms</text>
    <text x="104" y="242" text-anchor="middle" font-size="16" fill="#555">hides the tail</text>
    <rect x="196" y="160" width="158" height="94" rx="10" fill="#fff7ef" stroke="#e08a1e" stroke-width="2"/>
    <text x="275" y="186" text-anchor="middle" font-size="16" font-weight="700" fill="#b85a2b">Exact average</text>
    <text x="275" y="218" text-anchor="middle" font-size="24" font-weight="800" fill="#b85a2b">73.0 ms</text>
    <text x="275" y="242" text-anchor="middle" font-size="16" fill="#555">PromQL: 80 ms</text>
    <rect x="370" y="160" width="156" height="94" rx="10" fill="#fde2e0" stroke="#c0392b" stroke-width="2.5"/>
    <text x="448" y="186" text-anchor="middle" font-size="16" font-weight="800" fill="#a52a1d">p95</text>
    <text x="448" y="218" text-anchor="middle" font-size="24" font-weight="800" fill="#c0392b">1,007 ms</text>
    <text x="448" y="242" text-anchor="middle" font-size="16" font-weight="700" fill="#a52a1d">1 in 20 waits 1s</text>
  </g>
  <g>
    <rect x="565" y="6" width="535" height="266" rx="14" fill="#f7fafd" stroke="#336791" stroke-width="3"/>
    <text x="832" y="38" text-anchor="middle" font-size="22" font-weight="800" fill="#245077">Instance B — 1,000 requests</text>
    <text x="832" y="64" text-anchor="middle" font-size="17" fill="#555">1,000 × 300 ms (100 % steady)</text>
    <rect x="589" y="82" width="486" height="42" rx="6" fill="#336791"/>
    <text x="832" y="109" text-anchor="middle" font-size="18" font-weight="800" fill="#fff">100 % steady (300 ms)</text>
    <text x="832" y="144" text-anchor="middle" font-size="16" fill="#555">higher average, yet zero 1-second stalls</text>
    <rect x="583" y="160" width="152" height="94" rx="10" fill="#eef4fa" stroke="#336791" stroke-width="2"/>
    <text x="659" y="186" text-anchor="middle" font-size="16" font-weight="700" fill="#245077">p50 (median)</text>
    <text x="659" y="218" text-anchor="middle" font-size="24" font-weight="800" fill="#245077">313 ms</text>
    <text x="659" y="242" text-anchor="middle" font-size="16" fill="#555">typical request</text>
    <rect x="751" y="160" width="158" height="94" rx="10" fill="#eef4fa" stroke="#336791" stroke-width="2"/>
    <text x="830" y="186" text-anchor="middle" font-size="16" font-weight="700" fill="#245077">Exact average</text>
    <text x="830" y="218" text-anchor="middle" font-size="24" font-weight="800" fill="#245077">303.7 ms</text>
    <text x="830" y="242" text-anchor="middle" font-size="16" fill="#555">PromQL: 303 ms</text>
    <rect x="925" y="160" width="156" height="94" rx="10" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
    <text x="1003" y="186" text-anchor="middle" font-size="16" font-weight="800" fill="#245077">p95</text>
    <text x="1003" y="218" text-anchor="middle" font-size="24" font-weight="800" fill="#245077">353 ms</text>
    <text x="1003" y="242" text-anchor="middle" font-size="16" fill="#555">predictable</text>
  </g>
</svg>`;

/* SVG 5: Wrong (average p95s = 680 ms) vs Right (sum buckets -> p95 = 354 ms). */
const bucketMerge = () => `<svg viewBox="0 0 1110 220" width="1110" height="220" font-family="Arial">
  <defs>
    <marker id="m15cR" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#c0392b"/></marker>
    <marker id="m15cG" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#2f7d4f"/></marker>
  </defs>
  <g>
    <rect x="10" y="8" width="236" height="92" rx="12" fill="#fffaf9" stroke="#c0392b" stroke-width="2.5"/>
    <text x="128" y="36" text-anchor="middle" font-size="20" font-weight="800" fill="#a52a1d">Instance A</text>
    <text x="128" y="62" text-anchor="middle" font-size="17" font-weight="700" fill="#333">p95 = 1,007 ms</text>
    <text x="128" y="86" text-anchor="middle" font-size="16" fill="#555">60 / 1,000 slow (6 %)</text>
  </g>
  <g>
    <rect x="10" y="118" width="236" height="92" rx="12" fill="#f7fafd" stroke="#336791" stroke-width="2.5"/>
    <text x="128" y="146" text-anchor="middle" font-size="20" font-weight="800" fill="#245077">Instance B</text>
    <text x="128" y="172" text-anchor="middle" font-size="17" font-weight="700" fill="#333">p95 = 353 ms</text>
    <text x="128" y="196" text-anchor="middle" font-size="16" fill="#555">0 / 1,000 slow (0 %)</text>
  </g>
  <line x1="248" y1="48" x2="314" y2="48" stroke="#c0392b" stroke-width="3" marker-end="url(#m15cR)"/>
  <line x1="248" y1="150" x2="314" y2="68" stroke="#c0392b" stroke-width="2.5" stroke-dasharray="6 4" marker-end="url(#m15cR)"/>
  <g>
    <rect x="320" y="8" width="376" height="92" rx="12" fill="#fdf0ee" stroke="#c0392b" stroke-width="3"/>
    <text x="508" y="38" text-anchor="middle" font-size="20" font-weight="800" fill="#b0281a">✗ Average the two p95s</text>
    <text x="508" y="64" text-anchor="middle" font-size="18" fill="#333" font-family="Menlo,monospace">(1007 + 353) / 2</text>
    <text x="508" y="88" text-anchor="middle" font-size="16" fill="#666">percentiles cannot be averaged</text>
  </g>
  <line x1="698" y1="54" x2="748" y2="54" stroke="#c0392b" stroke-width="3" marker-end="url(#m15cR)"/>
  <g>
    <rect x="754" y="8" width="346" height="92" rx="12" fill="#fde2e0" stroke="#c0392b" stroke-width="3"/>
    <text x="927" y="48" text-anchor="middle" font-size="26" font-weight="800" fill="#c0392b">680 ms (WRONG)</text>
    <text x="927" y="80" text-anchor="middle" font-size="17" fill="#555">almost 2× off the real p95</text>
  </g>
  <line x1="248" y1="72" x2="314" y2="152" stroke="#2f7d4f" stroke-width="2.5" stroke-dasharray="6 4" marker-end="url(#m15cG)"/>
  <line x1="248" y1="170" x2="314" y2="170" stroke="#2f7d4f" stroke-width="3" marker-end="url(#m15cG)"/>
  <g>
    <rect x="320" y="118" width="376" height="92" rx="12" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="3"/>
    <text x="508" y="148" text-anchor="middle" font-size="20" font-weight="800" fill="#1f6b40">✓ Sum buckets by le first</text>
    <text x="508" y="174" text-anchor="middle" font-size="18" fill="#333">60 slow / 2,000 total = 3 %</text>
    <text x="508" y="198" text-anchor="middle" font-size="16" fill="#555">3 % is below the 5 % (p95) tail</text>
  </g>
  <line x1="698" y1="164" x2="748" y2="164" stroke="#2f7d4f" stroke-width="3" marker-end="url(#m15cG)"/>
  <g>
    <rect x="754" y="118" width="346" height="92" rx="12" fill="#e6f5ec" stroke="#2f7d4f" stroke-width="3"/>
    <text x="927" y="158" text-anchor="middle" font-size="26" font-weight="800" fill="#1f6b40">354 ms (RIGHT)</text>
    <text x="927" y="190" text-anchor="middle" font-size="17" fill="#555">system p99 = 1,041 ms</text>
  </g>
</svg>`;

/* SVG 6: Alert rule state machine (Inactive -> Pending -> Firing). */
const alertState = () => `<svg viewBox="0 0 1110 140" width="1110" height="140" font-family="Arial">
  <defs>
    <marker id="m15d" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#b85a2b"/></marker>
    <marker id="m15dG" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#2f7d4f"/></marker>
    <marker id="m15dR" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#c0392b"/></marker>
  </defs>
  <rect x="14" y="12" width="246" height="80" rx="12" fill="#eef4fa" stroke="#336791" stroke-width="3"/>
  <text x="137" y="45" text-anchor="middle" font-size="22" font-weight="800" fill="#245077">INACTIVE</text>
  <text x="137" y="72" text-anchor="middle" font-size="17" fill="#555">expr is false</text>
  <line x1="262" y1="52" x2="414" y2="52" stroke="#b85a2b" stroke-width="3.5" marker-end="url(#m15d)"/>
  <text x="338" y="40" text-anchor="middle" font-size="16" font-weight="700" fill="#b85a2b">expr true</text>
  <rect x="420" y="12" width="270" height="80" rx="12" fill="#fff7ef" stroke="#e08a1e" stroke-width="3"/>
  <text x="555" y="45" text-anchor="middle" font-size="22" font-weight="800" fill="#b85a2b">PENDING</text>
  <text x="555" y="72" text-anchor="middle" font-size="17" fill="#555">waiting for: 30s</text>
  <path d="M510,92 Q338,128 168,94" fill="none" stroke="#2f7d4f" stroke-width="2.5" stroke-dasharray="6 4" marker-end="url(#m15dG)"/>
  <text x="338" y="132" text-anchor="middle" font-size="16" font-weight="700" fill="#1f6b40">clears early → no false alarm</text>
  <line x1="692" y1="52" x2="844" y2="52" stroke="#c0392b" stroke-width="3.5" marker-end="url(#m15dR)"/>
  <text x="768" y="40" text-anchor="middle" font-size="16" font-weight="800" fill="#c0392b">held ≥ 30s</text>
  <rect x="850" y="12" width="246" height="80" rx="12" fill="#fdf0ee" stroke="#c0392b" stroke-width="3.5"/>
  <text x="973" y="45" text-anchor="middle" font-size="22" font-weight="800" fill="#c0392b">FIRING</text>
  <text x="973" y="72" text-anchor="middle" font-size="17" font-weight="700" fill="#a52a1d">pages on-call!</text>
</svg>`;

const icCount = iconSvg('<path d="M12 20V10"/><path d="M18 20V4"/><path d="M6 20v-4"/>', '#336791');
const icHist = iconSvg('<rect x="3" y="12" width="4" height="8" rx="1"/><rect x="10" y="7" width="4" height="13" rx="1"/><rect x="17" y="4" width="4" height="16" rx="1"/>', '#e08a1e');
const icPeak = iconSvg('<path d="M3 17l6-6 4 4 8-10"/><path d="M17 5h4v4"/>', '#c0392b');
const icPulse = iconSvg('<path d="M3 12h4l3-7 4 14 3-7h4"/>', '#336791');
const icClock = iconSvg('<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>', '#b85a2b');
const icAlert = iconSvg('<path d="M10.3 3.9L1.8 18a2 2 0 0 0 1.7 3h17a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0z"/><path d="M12 9v4"/><path d="M12 17h.01"/>', '#c0392b');
const icTag = iconSvg('<path d="M20.6 13.4l-7.2 7.2a2 2 0 0 1-2.8 0L2 12V2h10l8.6 8.6a2 2 0 0 1 0 2.8z"/><circle cx="7" cy="7" r="1.5"/>', '#2f7d4f');
const icQueue = iconSvg('<rect x="3" y="5" width="18" height="4" rx="1"/><rect x="3" y="11" width="18" height="4" rx="1"/><rect x="3" y="17" width="12" height="4" rx="1"/>', '#e08a1e');
const icLock = iconSvg('<rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/>', '#c0392b');
const icTarget = iconSvg('<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1.5"/>', '#2f7d4f');
const icEye = iconSvg('<path d="M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>', '#336791');
const icCoin = iconSvg('<circle cx="12" cy="12" r="9"/><path d="M14.5 9.5c-.5-1-1.5-1.5-2.5-1.5-1.7 0-2.5 1-2.5 2s.8 1.6 2.5 2 2.5 1 2.5 2-.8 2-2.5 2c-1.2 0-2.2-.5-2.7-1.5"/><path d="M12 6v12"/>', '#b85a2b');

export const slides = lamDeck({ chuong: 'Chapter 15 — Observability', bai: '15.2' }, [
  /* 1. Cover */
  {
    cover: true,
    t: 'Metrics with Micrometer<br>&amp; Prometheus',
    sub: 'Counters, gauges, timers · p95 histograms across instances ·<br>cardinality traps · symptom-based alerts &amp; Grafana.',
  },

  /* 2. Learning goals + pipeline overview */
  {
    t: 'What you will get from this lesson',
    body: `
<ul>
  <li>Read ${c('/actuator/prometheus')} — understand ${c('_count')}, ${c('_sum')}, ${c('_max')}, and ${c('_bucket')} lines</li>
  <li>Add <b>business metrics</b> to LabFlow: counters, gauges, and timers via ${c('Observation')}</li>
  <li>Prevent <b>high-cardinality explosions</b> with bounded tags and ${c('MeterFilter')}</li>
  <li>Compute <b>p95 latency correctly</b> across multiple instances (and see why the average lies)</li>
  <li>Write <b>symptom-based alerts</b>, provision Grafana from Git, and lock down exposed ports</li>
</ul>
${flow([
  { t: 'Spring Boot', s: 'Micrometer API', mau: '#2f7d4f' },
  { t: '/actuator/prometheus', s: 'management port', mau: '#336791' },
  { t: 'Prometheus', s: 'scrapes every 5s', mau: '#e08a1e' },
  { t: 'Alerts &amp; Grafana', s: 'rules &amp; dashboards', mau: '#b85a2b' },
], { h: 120, fs: 19 })}
${box('Measured on real servers', 'Every number in this lesson comes from LabFlow (Spring Boot 4.1.2, Micrometer 1.17.2) × 2 instances + Prometheus 3.16.0 + Grafana 13.2.6.', 'lam')}`,
  },

  /* 3. Everyday analogy FIRST */
  {
    t: 'Everyday picture first: a motorbike dashboard',
    body: `
${motorbikeDash()}
${two(
  box('Health vs Metrics', '<b>Health</b> answers "alive or dead?". <b>Metrics</b> answer "how well?": bookings per minute, why requests fail, and how long the slowest 5 % wait.', 'lam'),
  box('Pull (scrape) model', `Your app keeps lightweight numbers in memory; <b>Prometheus</b> pulls ${c('/actuator/prometheus')} every few seconds and stores history.`, 'xanh'),
)}`,
  },

  /* 4. Architecture & Micrometer facade */
  {
    t: 'The metrics stack: Micrometer, Prometheus &amp; Grafana',
    body: `
${stackArch()}
${two(
  box('Micrometer = metrics facade', `${kw('Micrometer', 'one Java API → many backends')}<br>Your code calls ${c('MeterRegistry')}. Swap the registry dependency to export to Prometheus, OTLP, or Datadog without rewriting code.`, 'lam'),
  box('Why a separate management port?', `Exposing ${c('/actuator/prometheus')} on <b>8081 / 8091</b> keeps internal telemetry off the public API ports (8080 / 8090).`, 'xanh'),
)}`,
  },

  /* 5. Reading /actuator/prometheus */
  {
    t: 'One HTTP request, many Prometheus lines',
    body: `
${term(`$ curl -s -o /dev/null -w 'GET /api/v1/labs/NET-02  HTTP %{http_code}\\n' $API/api/v1/labs/NET-02
GET /api/v1/labs/NET-02  HTTP 200

$ curl -s $QL/actuator/prometheus | grep 'uri="/api/v1/labs/{code}"' | grep -v _bucket
http_server_requests_seconds_count{...,method="GET",status="200",uri="/api/v1/labs/{code}"} 1
http_server_requests_seconds_sum{...,method="GET",status="200",uri="/api/v1/labs/{code}"} 1.160946896
http_server_requests_seconds_max{...,method="GET",status="200",uri="/api/v1/labs/{code}"} 1.160946896

# … plus 69 _bucket lines (percentiles-histogram enabled):
http_server_requests_seconds_bucket{...,uri="/api/v1/labs/{code}",le="0.001"} 0
http_server_requests_seconds_bucket{...,uri="/api/v1/labs/{code}",le="0.447392426"} 0
http_server_requests_seconds_bucket{...,uri="/api/v1/labs/{code}",le="+Inf"} 1`, { sm: true, hl: [5, 6, 12] })}
${icards([
  [icCount, '_count &amp; _sum', 'How many requests and total seconds. Average latency = <b>sum ÷ count</b>.'],
  [icHist, '69 _bucket lines', `Count of requests faster than each ${c('le')} bound. Cost: 69 series per tag combo.`],
  [icPeak, '_max (rolling window)', 'Slowest request in a recent short window — spots spikes, not frequency.'],
], 3, { fs: 18 })}`,
  },

  /* 6. Templated URIs protect you */
  {
    t: 'How Spring protects you: templated URIs',
    body: `
${term(`# 300 distinct lab codes (/api/v1/labs/P1..P300) + 300 unknown paths (/khong-co-1..300)
$ for i in $(seq 300); do curl -s -o /dev/null $API/api/v1/labs/P$i; \\
    curl -s -o /dev/null $API/khong-co-$i; done

# http_server_requests_seconds_count series: before = 2, after = 4 (+2 only!)
http_server_requests_seconds_count{...,outcome="CLIENT_ERROR",status="401",uri="UNKNOWN"} 300
http_server_requests_seconds_count{...,outcome="CLIENT_ERROR",status="404",uri="/api/v1/labs/{code}"} 300`, { sm: true, hl: [6, 7] })}
${vsd(
  `<p style="font-size:20px;margin:0"><b>Raw URLs as tags</b></p>
<p style="font-size:19px;margin:6px 0 0">${c('uri="/api/v1/labs/P1"')}, ${c('"/P2"')}, … ${c('"/khong-co-300"')}</p>
<p style="font-size:19px;margin:6px 0 0">600 distinct requests → <b>600 new time series</b> (× 69 buckets!).</p>`,
  `<p style="font-size:20px;margin:0"><b>Spring MVC URI templates</b></p>
<p style="font-size:19px;margin:6px 0 0">Matched routes collapse to ${c('/api/v1/labs/{code}')}; unmatched 401 paths collapse to ${c('UNKNOWN')}.</p>
<p style="font-size:19px;margin:6px 0 0">600 requests → only <b>2 new series</b>.</p>`,
)}
${box('Key takeaway', 'Spring MVC protects HTTP route cardinality automatically — but when you add custom business tags (next section), <b>you</b> are responsible for keeping values bounded.', 'lam')}`,
  },

  /* 7. Three meter types for business metrics */
  {
    t: 'Three meter types for business metrics',
    body: `
<p style="margin:0;font-size:22px">Three Micrometer primitives answer the product questions that raw HTTP status codes cannot:</p>
${bang(
  ['Meter', 'Behavior', 'LabFlow example', 'Prometheus name(s)'],
  [
    ['Counter', 'Only increases (resets on restart)', 'Bookings placed, replays, API errors, auth failures', `${c('labflow_bookings_placed_total')}<br>${c('labflow_api_errors_total')}`],
    ['Gauge', 'Goes up &amp; down; read live on scrape', 'Pending approvals; Modulith incomplete events', `${c('labflow_bookings_pending')}<br>${c('labflow_events_incomplete')}`],
    ['Timer / Observation', 'Count + total time + histogram buckets (+ trace span)', `Booking creation flow (${c('labflow.booking.create')})`, `${c('…_seconds_count / _sum')}<br>${c('…_seconds_bucket')}`],
  ],
  { crit: true, co: 20 },
)}
${two(
  box('Why HTTP is not enough', `${c('http_server_requests')} says "POST /bookings returned 409 twice" — not <b>why</b> (${c('SLOT_TAKEN')} vs ${c('QUOTA_EXCEEDED')}) or if background listeners are stuck.`, 'lam'),
  box('Naming translation', `Use dot-separated names in Java (${c('labflow.bookings.placed')}). Micrometer converts dots to underscores and appends ${c('_total')} or ${c('_seconds')}.`, 'xanh'),
)}`,
  },

  /* 8. Business counters code */
  {
    t: 'Business counters: bookings placed &amp; errors by code',
    body: `
${java(`// booking/internal/BookingService.java — after booking is saved
Booking b = bookings.saveAndFlush(new Booking(...));
events.publishEvent(new BookingCreated(...));
// Lab code comes from CATALOG (bounded), never raw client input!
soDo.counter("labflow.bookings.placed",
    "lab", lab.code(), "status", b.getStatus().name()).increment();
// On Idempotency-Key replay branch: soDo.counter("labflow.bookings.replayed").increment();`, { sm: true, hl: [5, 6] })}
${java(`// shared/XuLyLoi.java — every @ExceptionHandler returns through dem(pd(...))
private ProblemDetail dem(ProblemDetail p) {
  soDo.counter("labflow.api.errors",
      "code",   String.valueOf(p.getProperties().get("code")),
      "status", String.valueOf(p.getStatus())).increment();
  return p;
}`, { sm: true, hl: [3, 4, 5] })}
${box('Why count inside @RestControllerAdvice?', `Once an ${c('@ExceptionHandler')} catches an error, ${c('http.server.requests')} records ${c('exception="none"')}. One line in ${c('dem()')} counts every business error code (${c('SLOT_TAKEN')}, ${c('QUOTA_EXCEEDED')}, ${c('INTERNAL')}) automatically.`, 'xanh')}`,
  },

  /* 9. Timer via Observation & Gauge for stuck events */
  {
    t: 'Timer via Observation &amp; Gauge for stuck events',
    body: `
${java(`// booking/internal/BookingController.java — 1 Observation = 1 Timer + 1 Trace Span
var kq = Observation.createNotStarted("labflow.booking.create", obs)
    .observe(() -> service.dat(NguoiDung.tu(jwt),
        new BookingService.YeuCauDat(r.labCode(), r.startAt(), r.endAt(), r.purpose()), key));`, { sm: true, hl: [2, 3] })}
${java(`// Gauge: Spring Modulith events recorded, but listener not yet finished (Ch 14.3)
@Component
class SoDoThongBao {
  SoDoThongBao(MeterRegistry soDo, JdbcClient db) {
    Gauge.builder("labflow.events.incomplete", db,
        d -> d.sql("select count(*) from event_publication where completion_date is null")
              .query(Long.class).single())
      .description("Events recorded whose listener has not finished").register(soDo);
  }
}`, { sm: true, hl: [5, 6] })}
${two(
  box('Observation bonus', `Adds an ${c('error')} tag automatically, Spring Modulith adds ${c('module_identifier="booking"')}, and Lesson 15.3 gets a trace span for free.`, 'lam'),
  box('Silent failure detector', `Normally ~0. If ${c('labflow_events_incomplete')} stays positive, email listeners are broken while the API still returns <b>201</b>.`, 'do2'),
)}`,
  },

  /* 10. Real business metrics output + .created trap */
  {
    t: 'Business metrics in action &amp; the .created trap',
    body: `
${term(`# 3 real bookings, 1 overlap (409), 2 quota errors (422), 1 replay (200), 7 bad logins
labflow_bookings_placed_total{lab="AI-03",status="PENDING"} 1.0
labflow_bookings_placed_total{lab="IOT-01",status="CONFIRMED"} 1.0
labflow_bookings_placed_total{lab="NET-02",status="CONFIRMED"} 1.0
labflow_bookings_replayed_total 1.0
labflow_api_errors_total{code="BAD_CREDENTIALS",status="401"} 7.0
labflow_api_errors_total{code="QUOTA_EXCEEDED",status="422"} 2.0
labflow_api_errors_total{code="SLOT_TAKEN",status="409"} 1.0
labflow_auth_failures_total 7.0   |  labflow_bookings_pending 1.0  |  labflow_events_incomplete 0.0
labflow_booking_create_seconds_count{error="LoiNghiepVu",module_identifier="booking"} 2
labflow_booking_create_seconds_count{error="none",module_identifier="booking"} 4
# Naming trap — counter registered as "labflow.demo.created" appears in Prometheus as:
labflow_demo_total 1.0`, { sm: true, hl: [6, 9, 13] })}
${box('Naming trap: never end a counter with .created', `OpenMetrics reserves ${c('_created')} for counter creation timestamps, so the Prometheus client strips it. ${c('labflow.bookings.created')} silently became ${c('labflow_bookings_total')} and broke dashboard queries — hence ${c('placed')}.`, 'do2')}`,
  },

  /* 11. Cardinality explosion measured */
  {
    t: 'Cardinality: one tag that eats your monitoring',
    body: `
${cardBars()}
${two(
  java(`// WRONG: user input as a metric tag
@GetMapping("/dev/the-sai")
String theSai(@RequestParam String nguoi) {
  soDo.counter("labflow.demo.visits",
      "user", nguoi).increment();
  return "ok\\n";
}`, { sm: true, hl: [4, 5] }),
  term(`# Prometheus /api/v1/status/tsdb (top 3 metrics)
total series: 21,545
  1. labflow_demo_visits_total            20,000
  2. http_server_requests_seconds_bucket     828
  3. labflow_booking_create_seconds_bucket   207

# Sample series created by ?nguoi=sv1..sv20000:
labflow_demo_visits_total{user="sv1"} 1.0
labflow_demo_visits_total{user="sv9999"} 1.0`, { sm: true, hl: [3] }),
)}`,
  },

  /* 12. Preventing cardinality explosion */
  {
    t: 'Defending cardinality: MeterFilter &amp; bounded tags',
    body: `
${java(`// Guard in code: keep at most 100 values for tag "user", deny the rest
@Bean
@ConditionalOnProperty(name = "labflow.demo.chan-the", havingValue = "true")
static MeterFilter chanThe() {
  return MeterFilter.maximumAllowableTags("labflow.demo.visits", "user", 100, MeterFilter.deny());
}`, { sm: true, hl: [5] })}
${vsd(
  `<p style="font-size:20px;margin:0"><b>Unbounded tags — NEVER in metrics</b></p>
<p style="font-size:19px;margin:6px 0 0">${c('userId')}, ${c('email')}, raw URL path, ${c('requestId')}, free text.</p>
<p style="font-size:19px;margin:6px 0 0">Per-user questions belong in <b>logs</b> or the <b>database</b>.</p>`,
  `<p style="font-size:20px;margin:0"><b>Bounded tags — safe for metrics</b></p>
<p style="font-size:19px;margin:6px 0 0">Catalog ${c('lab')} codes, defined error ${c('code')}s, HTTP ${c('status')} / ${c('method')}, route templates.</p>
<p style="font-size:19px;margin:6px 0 0">Small, known set of values = predictable RAM &amp; scrape cost.</p>`,
)}
${box('Security &amp; cost impact', 'An attacker with a simple curl loop can create tens of thousands of series in one minute — causing OOM or huge cloud monitoring bills (billed per active series).', 'do2')}`,
  },

  /* 13. Why average lies */
  {
    t: 'Why the average lies: Instance A vs Instance B',
    body: `
${avgLiesChart()}
${two(
  box('Average &amp; p50 hide the tail', 'Instance A averages <b>73.0 ms</b> (p50 = <b>12 ms</b>) — looks fast, yet <b>60 out of 1,000</b> students waited a full second (slow query, GC pause, cold cache).', 'do2'),
  box('Set objectives on p95 / p99', '<b>p95 = 1,007 ms</b> tells the truth: "1 in 20 requests is slower than this". Write SLOs as <i>"booking p95 &lt; 500 ms"</i>, never on averages.', 'xanh'),
)}`,
  },

  /* 14. Never average percentiles */
  {
    t: 'Never average percentiles across instances',
    body: `
${bucketMerge()}
${vsd(
  `<p style="font-size:17px;margin:0 0 6px"><b>✗ Average per-instance p95 → 680 ms</b></p>
${term(`avg(histogram_quantile(0.95,
  sum by (instance_name, le) (
    increase(…_seconds_bucket{uri="/dev/cham"}[3m]))))`, { sm: true, title: 'PromQL — WRONG' })}`,
  `<p style="font-size:17px;margin:0 0 6px"><b>✓ Sum buckets by le, then quantile → 354 ms</b></p>
${term(`histogram_quantile(0.95,
  sum by (le) (
    increase(…_seconds_bucket{uri="/dev/cham"}[3m])))`, { sm: true, title: 'PromQL — RIGHT' })}`,
)}
${box('Why histograms beat client-side percentiles', `App-computed percentiles (${c('management.metrics.distribution.percentiles=0.95')}) cannot be combined across instances at all. ${c('percentiles-histogram')} exposes additive ${c('le')} buckets.`, 'lam')}`,
  },

  /* 15. Prometheus config & symptom-based alerts */
  {
    t: 'Prometheus scrape config &amp; symptom-based alerts',
    body: `
${two(
  cot(
    yml(`# prometheus.yml
global:
  scrape_interval: 5s
  evaluation_interval: 5s
rule_files: [/etc/prometheus/rules.yml]
scrape_configs:
  - job_name: labflow
    metrics_path: /actuator/prometheus
    static_configs:
      - targets: ["localhost:8081"]
        labels: {instance_name: A}
      - targets: ["localhost:8091"]
        labels: {instance_name: B}`, { sm: true, hl: [3, 10, 12] }),
  ),
  cot(
    yml(`groups: # rules.yml — USER SYMPTOMS
  - name: labflow
    rules:
      - alert: LabflowDatPhongCham  # p95 > 500 ms
        expr: histogram_quantile(0.95,
          sum by (le) (rate(…_bucket{…}[1m]))) > 0.5
        for: 30s
      - alert: LabflowLoi5xx        # > 5 % HTTP 5xx
        expr: sum(rate(…{status=~"5.."}[1m]))
            / sum(rate(…[1m])) > 0.05
        for: 30s
      - alert: LabflowSuKienKet     # stuck events
        expr: max(labflow_events_incomplete) > 0
        for: 2m`, { sm: true, hl: [7, 11, 14] }),
  ),
  'r46',
)}
${box('Symptoms, not CPU %', 'Page on what users feel — slow bookings (p95 &gt; 500 ms), 5xx spikes (&gt; 5 %), or stuck background events (&gt; 2 min) — not high CPU when latency is healthy.', 'xanh')}`,
  },

  /* 16. Alert lifecycle in action */
  {
    t: 'Alert lifecycle in action: pending → firing',
    body: `
${alertState()}
${term(`$ docker run --rm --entrypoint promtool -v $PWD/obs/rules.yml:/r.yml:ro,z \\
    prom/prometheus:v3.16.0 check rules /r.yml
Checking /r.yml  →  SUCCESS: 3 rules found

# 50 % HTTP 500 (/dev/loi) — at 20s vs after 60s (past "for: 30s"):
LabflowLoi5xx  pending  since 14:53:07
LabflowLoi5xx  firing   since 14:53:07  — > 5 % 5xx errors

# Catch-all @ExceptionHandler hides exception class in http.server.requests:
http_server_requests_seconds_count{...,exception="none",status="500",uri="/dev/loi"} 240
labflow_api_errors_total{code="INTERNAL",status="500"} 240.0`, { sm: true, hl: [3, 6, 7, 10, 11] })}
${box('Two operational habits', `Run ${c('promtool check rules')} in CI next to your tests, and always increment your error counter inside a catch-all ${c('@ExceptionHandler(Exception.class)')}.`, 'lam')}`,
  },

  /* 17. Grafana as code: 6 incident panels */
  {
    t: 'Grafana as code: six panels for an incident',
    body: `
${icards([
  [icPulse, '1. Requests / s by instance', 'Spot traffic drops, uneven load balancing, or sudden spikes per node.'],
  [icClock, '2. Booking p95 (merged)', 'True system latency by summing histogram buckets across all instances.'],
  [icAlert, '3. 5xx error ratio', 'Percentage of failing requests — hit <b>50 %</b> during our 500 test.'],
  [icTag, '4. Business errors by code', `Separate ${c('SLOT_TAKEN')} (409), ${c('QUOTA_EXCEEDED')} (422), and ${c('INTERNAL')} (500).`],
  [icQueue, '5. Pending &amp; stuck events', `Watches ${c('labflow_bookings_pending')} and ${c('labflow_events_incomplete')}.`],
  [icLock, '6. Failed logins / minute', 'Surfaces brute-force or password-spraying attempts immediately.'],
], 3, { fs: 18 })}
${box('Provisioned from Git, not UI clicks', `Datasource and dashboard JSON live in the repo so teammates can review changes in PRs. Querying Grafana's ${c('/api/ds/query')} measured <b>p95 GET /api/v1/labs: 20 ms</b>.`, 'lam')}`,
  },

  /* 18. Hacker corner: exposed Prometheus & Grafana */
  {
    t: 'Hacker corner: exposed Prometheus &amp; Grafana',
    body: `
${term(`# Default Prometheus answers ANYONE on port 9090 — leaking internal topology:
$ curl -s http://localhost:9090/api/v1/targets \\
    | jq -r '.data.activeTargets[] | "\\(.scrapeUrl)  \\(.health)"'
http://localhost:8081/actuator/prometheus  up
http://localhost:8091/actuator/prometheus  up`, { sm: true, hl: [4, 5] })}
${two(
  box('Aqua Security — December 2024', `Found ~<b>336,000</b> Prometheus servers &amp; exporters reachable from the Internet. Leaked internal hostnames, labels, credentials/API keys, and exposed ${c('/debug/pprof')} for DoS.`, 'do2'),
  box('Grafana CVE-2021-43798 — Dec 2021', `Unauthenticated path traversal in plugin URLs let anyone read server files (${c('grafana.ini')}, DB with datasource passwords). Exploited in the wild within days.`, 'do2'),
)}
${box('5 defenses in production', '<b>1)</b> Keep Prometheus, Grafana &amp; exporters on the internal network only · <b>2)</b> Put auth in front (non-default Grafana admin password via env var; reverse proxy for Prometheus) · <b>3)</b> Never put secrets in labels · <b>4)</b> Patch Grafana quickly · <b>5)</b> Cap cardinality against monitoring DoS.', 'xanh')}`,
  },

  /* 19. Node.js comparison & At work */
  {
    t: 'Compared with Node.js &amp; what matters at work',
    body: `
${bang(
  ['Aspect', 'Spring Boot (Micrometer)', 'Node.js (Express + prom-client)'],
  [
    ['HTTP metrics', `Zero code via ${c('http.server.requests')}`, `Write middleware observing a ${c('Histogram')}`],
    ['Route cardinality', `Templated ${c('uri="/api/v1/labs/{code}"')} by default`, `Must pass ${c('req.route.path')}, NEVER ${c('req.url')}`],
    ['Runtime metrics', 'JVM, DB pool, cache out of the box', `Call ${c('collectDefaultMetrics()')}`],
    ['Core concepts', 'Counters, gauges, histograms, bounded labels', 'Identical concepts &amp; interview questions'],
  ],
  { crit: true, co: 19 },
)}
${icards([
  [icTarget, 'SLOs need histograms', '"99 % of bookings under 500 ms over 30 days" is impossible from averages alone.'],
  [icEye, 'Green board, angry users', 'Usually caused by averages hiding the tail or missing business error labels.'],
  [icCoin, 'Cardinality = real money', 'Cloud monitoring vendors bill per active series — a bad tag blows up the bill.'],
], 3, { fs: 18 })}
${box('Same mental model across stacks', `Whether you use Spring Boot (${c('Micrometer')}) or Express (${c('prom-client')}), production reliability depends on the same three habits: <b>bounded labels, additive histogram buckets, and user-symptom alerts</b>.`, 'lam')}`,
  },

  /* 20. Practice + Solutions */
  {
    t: 'Practice: PromQL &amp; cardinality defense',
    body: `
${steps([
  'Write PromQL for <b>bookings placed per lab per hour</b>, and for the <b>share of booking requests ending in SLOT_TAKEN</b> over the last 15 minutes.',
  `A teammate adds an ${c('email')} tag to ${c('labflow.auth.failures')}. What happens during a <b>50,000-email</b> password-spraying attack, and what should you do instead?`,
  `Update ${c('LabflowDatPhongCham')} so it ignores quiet periods with <b>fewer than 1 booking request per second</b>.`,
])}
${box('Solutions', `<p style="font-size:18px;margin:0"><b>1)</b> ${c('sum by (lab) (increase(labflow_bookings_placed_total[1h]))')} &nbsp;and&nbsp; ${c('sum(increase(labflow_api_errors_total{code="SLOT_TAKEN"}[15m])) / sum(increase(http_server_requests_seconds_count{uri="/api/v1/bookings",method="POST"}[15m]))')}</p>
<p style="font-size:18px;margin:6px 0 0"><b>2)</b> <b>50,000 new series</b> — a login attack becomes a DoS on your monitoring (RAM, scrape time, bill). Drop ${c('email')} from the counter; log failures as structured JSON (Lesson 15.3) or count by bounded network range.</p>
<p style="font-size:18px;margin:6px 0 0"><b>3)</b> Append ${c('and sum(rate(http_server_requests_seconds_count{uri="/api/v1/bookings",method="POST"}[1m])) > 1')} to the alert ${c('expr')}.</p>`, 'xanh')}`,
  },

  /* 21. Check yourself (3 questions + answers) */
  {
    t: 'Check yourself',
    to: true,
    giua: true,
    body: `
<ol>
  <li>Give one LabFlow example each for a <b>counter</b>, a <b>gauge</b>, and a <b>timer</b>.</li>
  <li>Why use <b>p95</b> instead of the average — and how do you compute p95 across 10 instances?</li>
  <li>What is <b>high cardinality</b>, and name two ways to prevent it?</li>
</ol>
${box('Answers', `<div style="font-size:22px;line-height:1.4"><b>1)</b> Counter: ${c('labflow.bookings.placed')} · Gauge: ${c('labflow.bookings.pending')} (or ${c('labflow.events.incomplete')}) · Timer: ${c('labflow.booking.create')}.<br>
<b>2)</b> Averages hide slow tails (<b>73 ms</b> avg vs <b>1,007 ms</b> p95). Across instances, <b>sum buckets by ${c('le')}</b> then call ${c('histogram_quantile')} — never average p95s (680 ms wrong vs 354 ms right).<br>
<b>3)</b> Unbounded tag values creating a series each (user id, email, raw path). Prevent with bounded tags, ${c('MeterFilter.maximumAllowableTags')}, and per-user detail in logs.</div>`, 'xanh')}`,
  },

  /* 22. Summary + Next */
  {
    t: 'Summary',
    to: true,
    giua: true,
    body: `
<ul>
  <li>${c('http.server.requests')} is free; add <b>business counters</b>, <b>Observation timers</b>, and <b>DB gauges</b> for product visibility</li>
  <li>Measured: <b>73 ms</b> avg hid a <b>1,007 ms</b> p95; averaging p95s gave <b>680 ms</b> (wrong) vs summing buckets <b>354 ms</b> (right)</li>
  <li>One user-controlled tag → <b>20,000 series</b> (31× scrape); guard with ${c('MeterFilter')} and never end counters in ${c('.created')}</li>
  <li>Alert on <b>user symptoms</b> with ${c('for')}; provision Grafana from Git; keep Prometheus &amp; Grafana off the Internet</li>
</ul>
${box('Next — Lesson 15.3', 'Structured JSON logs and distributed tracing — where per-user details belong, and where the trace span from your <b>Observation</b> shows up.', 'lam')}`,
  },
]);
