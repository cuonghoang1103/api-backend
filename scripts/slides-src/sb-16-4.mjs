/**
 * sb-16-4 — Spring Boot · Chapter 16 · Lesson 16.4 "Spring Boot vs Node.js under load"
 * Source: ngu-canh/bai-web.html (Spring Boot 4.1.2 / Java 21, Node.js 22 + pg 8.23.1, PostgreSQL 16, k6 2.4.0, 2 CPUs / 1 GB per server).
 */
import { lamDeck, java, js, term, bang, two, cot, box, steps, cards, icards, iconSvg, flow, vsd, c } from './_sb-chung.mjs';

export const deck = {
  key: 'sb-16-4',
  code: 'SB 16.4',
  title: 'Spring Boot vs Node.js under load',
  sub: 'I/O wait · DB query · CPU work · event-loop blocking · middleware cost',
};

/* SVG 1 — Everyday analogy: three roads & weighing the luggage (Slide 3). */
const roadAnalogy = () => `<svg viewBox="0 0 1110 310" width="1110" height="310" font-family="Arial">
  <rect x="8" y="10" width="346" height="290" rx="14" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="181" y="44" text-anchor="middle" font-size="21" font-weight="800" fill="#1f6b40">1 · Traffic jam</text>
  <rect x="34" y="64" width="294" height="106" rx="10" fill="#fff" stroke="#cfe4d6" stroke-width="2"/>
  <line x1="48" y1="138" x2="314" y2="138" stroke="#c8d6ce" stroke-width="4" stroke-dasharray="12 8"/>
  <rect x="54" y="114" width="52" height="22" rx="5" fill="#d9dfe6" stroke="#7d8b99" stroke-width="2"/>
  <rect x="116" y="114" width="52" height="22" rx="5" fill="#d9dfe6" stroke="#7d8b99" stroke-width="2"/>
  <circle cx="242" cy="128" r="11" fill="none" stroke="#e08a1e" stroke-width="3.5"/>
  <circle cx="284" cy="128" r="11" fill="none" stroke="#e08a1e" stroke-width="3.5"/>
  <path d="M242,128 L256,108 L278,108 L284,128 M266,108 L272,96 L284,96" fill="none" stroke="#e08a1e" stroke-width="3.5" stroke-linecap="round"/>
  <path d="M188,104 L224,104" stroke="#2f7d4f" stroke-width="3" stroke-linecap="round"/>
  <path d="M218,97 L230,104 L218,111 z" fill="#2f7d4f"/>
  <text x="181" y="204" text-anchor="middle" font-size="19" font-weight="700" fill="#262626">Motorbike weaves through</text>
  <text x="181" y="232" text-anchor="middle" font-size="17" fill="#555">Tiny overhead, nimble waiting</text>
  <text x="181" y="274" text-anchor="middle" font-size="18" font-weight="800" fill="#1f6b40">≈ Pure I/O wait (Node.js)</text>

  <rect x="382" y="10" width="346" height="290" rx="14" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <text x="555" y="44" text-anchor="middle" font-size="21" font-weight="800" fill="#245077">2 · Open highway</text>
  <rect x="408" y="64" width="294" height="106" rx="10" fill="#fff" stroke="#c9dbec" stroke-width="2"/>
  <line x1="422" y1="142" x2="688" y2="142" stroke="#c8d6e5" stroke-width="4" stroke-dasharray="14 8"/>
  <path d="M472,130 L488,102 L584,102 L608,118 L636,122 L636,136 L472,136 Z" fill="#336791"/>
  <rect x="498" y="108" width="34" height="14" rx="3" fill="#dceaf7"/>
  <rect x="540" y="108" width="38" height="14" rx="3" fill="#dceaf7"/>
  <circle cx="504" cy="138" r="11" fill="#404040"/><circle cx="604" cy="138" r="11" fill="#404040"/>
  <line x1="432" y1="112" x2="460" y2="112" stroke="#336791" stroke-width="3" stroke-linecap="round"/>
  <line x1="422" y1="126" x2="454" y2="126" stroke="#336791" stroke-width="3" stroke-linecap="round"/>
  <text x="555" y="204" text-anchor="middle" font-size="19" font-weight="700" fill="#262626">Empty car carries 6 people</text>
  <text x="555" y="232" text-anchor="middle" font-size="17" fill="#555">Uses all lanes &amp; all CPU cores</text>
  <text x="555" y="274" text-anchor="middle" font-size="18" font-weight="800" fill="#245077">≈ Bare Spring / Node cluster ×2</text>

  <rect x="756" y="10" width="346" height="290" rx="14" fill="#fff7ef" stroke="#e08a1e" stroke-width="2.5"/>
  <text x="929" y="44" text-anchor="middle" font-size="21" font-weight="800" fill="#b85a2b">3 · Same car, packed</text>
  <rect x="782" y="64" width="294" height="106" rx="10" fill="#fff" stroke="#f0d5b8" stroke-width="2"/>
  <line x1="796" y1="146" x2="1062" y2="146" stroke="#e6ccb0" stroke-width="4" stroke-dasharray="14 8"/>
  <rect x="866" y="76" width="96" height="18" rx="6" fill="#c0392b"/>
  <rect x="876" y="94" width="38" height="14" rx="2" fill="#e08a1e"/>
  <rect x="918" y="94" width="36" height="14" rx="2" fill="#b85a2b"/>
  <path d="M846,134 L862,108 L958,108 L982,122 L1010,126 L1010,140 L846,140 Z" fill="#336791"/>
  <circle cx="878" cy="142" r="11" fill="#404040"/><circle cx="978" cy="142" r="11" fill="#404040"/>
  <text x="929" y="204" text-anchor="middle" font-size="19" font-weight="700" fill="#262626">Roof box + heavy luggage</text>
  <text x="929" y="232" text-anchor="middle" font-size="17" fill="#555">Same engine, weighed down</text>
  <text x="929" y="274" text-anchor="middle" font-size="18" font-weight="800" fill="#b85a2b">≈ Full stack + middleware</text>
</svg>`;

/* SVG 2 — Benchmark topology (Slide 4). */
const testRig = () => `<svg viewBox="0 0 1110 265" width="1110" height="265" font-family="Arial">
  <defs><marker id="ar4" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#b85a2b"/></marker></defs>
  <rect x="8" y="42" width="228" height="180" rx="14" fill="#fff7ef" stroke="#e08a1e" stroke-width="3"/>
  <text x="122" y="88" text-anchor="middle" font-size="24" font-weight="800" fill="#b85a2b">k6 2.4.0</text>
  <text x="122" y="120" text-anchor="middle" font-size="18" fill="#404040">Load generator</text>
  <text x="122" y="150" text-anchor="middle" font-size="17" font-weight="700" fill="#245077">3 separate CPUs</text>
  <text x="122" y="180" text-anchor="middle" font-size="16" fill="#666">same scripts for all</text>
  <text x="122" y="204" text-anchor="middle" font-size="16" fill="#666">15s / 20s runs</text>

  <line x1="238" y1="132" x2="380" y2="132" stroke="#b85a2b" stroke-width="3.5" marker-end="url(#ar4)"/>
  <text x="309" y="72" text-anchor="middle" font-size="16" font-family="Menlo,monospace" font-weight="700" fill="#245077">/cho?ms=50</text>
  <text x="309" y="96" text-anchor="middle" font-size="16" font-family="Menlo,monospace" font-weight="700" fill="#245077">/db</text>
  <text x="309" y="120" text-anchor="middle" font-size="16" font-family="Menlo,monospace" font-weight="700" fill="#245077">/cpu</text>
  <text x="309" y="164" text-anchor="middle" font-size="16" font-family="Menlo,monospace" font-weight="700" fill="#1f6b40">/cpu-async</text>
  <text x="309" y="192" text-anchor="middle" font-size="16" fill="#666">4 endpoints</text>

  <rect x="386" y="12" width="388" height="242" rx="14" fill="#eef4fa" stroke="#336791" stroke-width="3"/>
  <text x="580" y="42" text-anchor="middle" font-size="18" font-weight="800" fill="#245077">Container under test · 2 CPUs · 1 GB</text>
  <rect x="408" y="58" width="344" height="52" rx="9" fill="#fff" stroke="#b85a2b" stroke-width="2"/>
  <text x="580" y="90" text-anchor="middle" font-size="18" font-weight="700" fill="#b85a2b">Full LabFlow (Spring Boot 4.1.2)</text>
  <rect x="408" y="122" width="344" height="52" rx="9" fill="#fff" stroke="#336791" stroke-width="2"/>
  <text x="580" y="154" text-anchor="middle" font-size="18" font-weight="700" fill="#245077">Bare Spring Boot (webmvc + jdbc)</text>
  <rect x="408" y="186" width="344" height="52" rx="9" fill="#fff" stroke="#2f7d4f" stroke-width="2"/>
  <text x="580" y="218" text-anchor="middle" font-size="18" font-weight="700" fill="#1f6b40">Node.js 22 (1 proc · cluster ×2)</text>

  <line x1="776" y1="132" x2="868" y2="132" stroke="#b85a2b" stroke-width="3.5" marker-end="url(#ar4)"/>
  <text x="822" y="118" text-anchor="middle" font-size="16" font-weight="700" fill="#b85a2b">pool 10</text>
  <text x="822" y="156" text-anchor="middle" font-size="16" fill="#666">SQL</text>

  <rect x="874" y="52" width="228" height="160" rx="14" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="3"/>
  <text x="988" y="102" text-anchor="middle" font-size="22" font-weight="800" fill="#1f6b40">PostgreSQL 16</text>
  <text x="988" y="136" text-anchor="middle" font-size="17" fill="#404040">Shared database</text>
  <text x="988" y="166" text-anchor="middle" font-size="16" font-family="Menlo,monospace" fill="#555">labs table</text>
  <text x="988" y="192" text-anchor="middle" font-size="16" fill="#666">same machine</text>
</svg>`;

/* SVG 3 — Grouped horizontal bar charts for Wait, DB, CPU (Slide 9). */
const perfCharts = () => {
  const bar = (x, y, label, val, maxW, maxVal, unit, color) => {
    const w = Math.max(8, Math.round((val / maxVal) * maxW));
    const txt = val.toLocaleString('en-US') + (unit ? ' ' + unit : '');
    return `<text x="${x}" y="${y + 18}" font-size="16" font-weight="700" fill="#404040">${label}</text>` +
      `<rect x="${x + 166}" y="${y + 2}" width="${w}" height="22" rx="5" fill="${color}"/>` +
      `<text x="${x + 174 + w}" y="${y + 19}" font-size="16" font-weight="800" fill="${color}">${txt}</text>`;
  };
  return `<svg viewBox="0 0 1110 322" width="1110" height="322" font-family="Arial">
    <rect x="6" y="4" width="540" height="152" rx="12" fill="#f9fbfd" stroke="#c9dbec" stroke-width="2"/>
    <text x="24" y="30" font-size="18" font-weight="800" fill="#245077">1 · Pure I/O wait 50 ms (1,000 users · req/s)</text>
    ${bar(24, 42, 'Node (1 proc)', 15812, 235, 16000, '', '#2f7d4f')}
    ${bar(24, 70, 'Bare Spring (vt)', 8399, 235, 16000, '', '#336791')}
    ${bar(24, 98, 'LabFlow (vt)', 2454, 235, 16000, '', '#e08a1e')}
    ${bar(24, 126, 'LabFlow (plat.)', 2035, 235, 16000, '', '#b85a2b')}

    <rect x="564" y="4" width="540" height="152" rx="12" fill="#f9fbfd" stroke="#c9dbec" stroke-width="2"/>
    <text x="582" y="30" font-size="18" font-weight="800" fill="#245077">2 · Small DB query, pool 10 (100 users · req/s)</text>
    ${bar(582, 42, 'Bare Spring (vt)', 23982, 235, 24500, '', '#336791')}
    ${bar(582, 70, 'Node cluster ×2', 23680, 235, 24500, '', '#2f7d4f')}
    ${bar(582, 98, 'Node (1 proc)', 12197, 235, 24500, '', '#6ca982')}
    ${bar(582, 126, 'LabFlow (vt)', 4581, 235, 24500, '', '#e08a1e')}

    <rect x="6" y="166" width="1098" height="150" rx="12" fill="#fffaf5" stroke="#e3c9ae" stroke-width="2"/>
    <text x="24" y="192" font-size="18" font-weight="800" fill="#b85a2b">3 · CPU work: PBKDF2-SHA256 100,000 rounds (20 users · req/s)</text>
    ${bar(24, 204, 'Node cluster ×2', 123, 290, 130, 'req/s', '#2f7d4f')}
    ${bar(24, 238, 'Node async', 109, 290, 130, 'req/s', '#2f7d4f')}
    ${bar(24, 272, 'Node sync', 66, 290, 130, 'req/s', '#c0392b')}
    ${bar(582, 204, 'LabFlow (Java)', 71, 290, 130, 'req/s', '#336791')}
    ${bar(582, 236, 'Bare Spring', 67, 290, 130, 'req/s', '#336791')}
    <text x="582" y="282" font-size="16" fill="#555">Node calls OpenSSL (C) on libuv’s 4 threads;</text>
    <text x="582" y="303" font-size="16" fill="#555">Java’s PBKDF2 runs in pure Java.</text>
  </svg>`;
};

/* SVG 4 — Weighing the middleware luggage: Bare Spring vs Full LabFlow (Slide 10). */
const luggageSvg = () => `<svg viewBox="0 0 1110 348" width="1110" height="348" font-family="Arial">
  <rect x="8" y="8" width="470" height="252" rx="14" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <text x="243" y="40" text-anchor="middle" font-size="22" font-weight="800" fill="#245077">Bare Spring Boot</text>
  <rect x="34" y="66" width="418" height="52" rx="9" fill="#fff" stroke="#336791" stroke-width="2"/>
  <text x="243" y="99" text-anchor="middle" font-size="19" font-weight="700" fill="#245077">spring-boot-starter-webmvc</text>
  <rect x="34" y="132" width="418" height="52" rx="9" fill="#fff" stroke="#2f7d4f" stroke-width="2"/>
  <text x="243" y="165" text-anchor="middle" font-size="19" font-weight="700" fill="#1f6b40">spring-boot-starter-jdbc (JdbcClient)</text>
  <text x="243" y="216" text-anchor="middle" font-size="19" font-weight="800" fill="#1f6b40">Startup: 1.6 s  ·  DB: 23,982 req/s</text>
  <text x="243" y="244" text-anchor="middle" font-size="17" fill="#555">Wait 50 ms: 8,399 req/s</text>

  <text x="530" y="128" text-anchor="middle" font-size="22" font-weight="800" fill="#c0392b">4–5×</text>
  <text x="530" y="156" text-anchor="middle" font-size="17" font-weight="700" fill="#c0392b">slower on</text>
  <text x="530" y="180" text-anchor="middle" font-size="17" font-weight="700" fill="#c0392b">1 ms calls</text>

  <rect x="582" y="8" width="520" height="252" rx="14" fill="#fff7ef" stroke="#e08a1e" stroke-width="2.5"/>
  <text x="842" y="38" text-anchor="middle" font-size="22" font-weight="800" fill="#b85a2b">Full LabFlow (production stack)</text>
  <rect x="606" y="50" width="472" height="30" rx="6" fill="#fde2e0" stroke="#c0392b" stroke-width="1.5"/>
  <text x="842" y="71" text-anchor="middle" font-size="16" font-weight="700" fill="#a52a1d">2 Security filter chains (auth + RBAC)</text>
  <rect x="606" y="86" width="472" height="30" rx="6" fill="#fff3c4" stroke="#e08a1e" stroke-width="1.5"/>
  <text x="842" y="107" text-anchor="middle" font-size="16" font-weight="700" fill="#9a4a12">Request-ID filter + structured logging</text>
  <rect x="606" y="122" width="472" height="30" rx="6" fill="#fff3c4" stroke="#e08a1e" stroke-width="1.5"/>
  <text x="842" y="143" text-anchor="middle" font-size="16" font-weight="700" fill="#9a4a12">Micrometer metrics + histogram buckets + tracing</text>
  <rect x="606" y="158" width="472" height="30" rx="6" fill="#fff3c4" stroke="#e08a1e" stroke-width="1.5"/>
  <text x="842" y="179" text-anchor="middle" font-size="16" font-weight="700" fill="#9a4a12">DataSource SQL observation proxy (Ch. 15)</text>
  <rect x="606" y="194" width="472" height="28" rx="6" fill="#eef4fa" stroke="#336791" stroke-width="1.5"/>
  <text x="842" y="214" text-anchor="middle" font-size="16" font-weight="700" fill="#245077">Demo16Controller + JDBC</text>
  <text x="842" y="247" text-anchor="middle" font-size="18" font-weight="800" fill="#b85a2b">Startup: 11.3 s (7×) · DB: 4,581 req/s</text>

  <rect x="8" y="274" width="1094" height="68" rx="10" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2"/>
  <text x="26" y="303" font-size="18" font-weight="800" fill="#1f6b40">1 ms trivial endpoint:</text>
  <rect x="252" y="287" width="152" height="20" rx="4" fill="#e08a1e"/>
  <rect x="404" y="287" width="36" height="20" rx="4" fill="#2f7d4f"/>
  <text x="452" y="303" font-size="16" fill="#404040">middleware dominates</text>
  <text x="664" y="303" font-size="18" font-weight="800" fill="#1f6b40">20 ms real DB call:</text>
  <rect x="862" y="287" width="22" height="20" rx="4" fill="#e08a1e"/>
  <rect x="884" y="287" width="198" height="20" rx="4" fill="#2f7d4f"/>
  <text x="26" y="331" font-size="16" fill="#555">Orange = middleware cost per request · Green = actual business &amp; DB work (only a few % on 20 ms calls).</text>
</svg>`;

/* SVG 5 — Event-loop blocking 3-lane timeline (Slide 11). */
const blockingSvg = () => `<svg viewBox="0 0 1110 278" width="1110" height="278" font-family="Arial">
  <text x="10" y="24" font-size="19" font-weight="800" fill="#404040">20 users run /cpu (PBKDF2) while user #21 polls /cho?ms=50 (10 req/s) — latency for user #21:</text>

  <rect x="8" y="42" width="1094" height="68" rx="10" fill="#eef4fa" stroke="#336791" stroke-width="2"/>
  <text x="24" y="72" font-size="19" font-weight="800" fill="#245077">Spring Boot</text>
  <text x="24" y="96" font-size="16" fill="#555">Threads share 2 CPUs</text>
  <rect x="255" y="56" width="90" height="38" rx="7" fill="#336791"/>
  <text x="357" y="75" font-size="19" font-weight="800" fill="#245077">p50 = 487 ms</text>
  <text x="357" y="98" font-size="16" fill="#555">p95 670 ms · max 711 ms — slower, but every request is served</text>

  <rect x="8" y="122" width="1094" height="68" rx="10" fill="#fdf0ee" stroke="#c0392b" stroke-width="2.5"/>
  <text x="24" y="152" font-size="19" font-weight="800" fill="#a52a1d">Node (pbkdf2Sync)</text>
  <text x="24" y="176" font-size="16" fill="#a52a1d">Blocks single event loop</text>
  <rect x="255" y="136" width="600" height="38" rx="7" fill="#c0392b"/>
  <text x="555" y="161" text-anchor="middle" font-size="18" font-weight="800" fill="#fff">EVENT LOOP FROZEN — p50 = 8,315 ms (p95 11.2 s!)</text>
  <text x="868" y="154" font-size="17" font-weight="800" fill="#a52a1d">166× slower!</text>
  <text x="868" y="176" font-size="16" fill="#555">health checks stall</text>

  <rect x="8" y="202" width="1094" height="68" rx="10" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2"/>
  <text x="24" y="232" font-size="19" font-weight="800" fill="#1f6b40">Node (async pbkdf2)</text>
  <text x="24" y="256" font-size="16" fill="#555">libuv 4-thread pool</text>
  <rect x="255" y="216" width="24" height="38" rx="6" fill="#2f7d4f"/>
  <text x="292" y="235" font-size="19" font-weight="800" fill="#1f6b40">p50 = 50 ms</text>
  <text x="292" y="258" font-size="16" fill="#555">p95 71 ms · max 118 ms — event loop stays completely free</text>
</svg>`;

/* SVG 6 — node:cluster multi-core architecture (Slide 12, inside two()). */
const clusterSvg = () => `<svg viewBox="0 0 535 256" width="535" height="256" font-family="Arial">
  <defs><marker id="ac12" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#b85a2b"/></marker></defs>
  <rect x="108" y="6" width="320" height="58" rx="10" fill="#fff7ef" stroke="#e08a1e" stroke-width="2.5"/>
  <text x="268" y="30" text-anchor="middle" font-size="18" font-weight="800" fill="#b85a2b">Shared port :8090</text>
  <text x="268" y="52" text-anchor="middle" font-size="16" fill="#555">cluster.isPrimary forks 2 workers</text>

  <line x1="210" y1="66" x2="138" y2="104" stroke="#b85a2b" stroke-width="3" marker-end="url(#ac12)"/>
  <line x1="326" y1="66" x2="398" y2="104" stroke="#b85a2b" stroke-width="3" marker-end="url(#ac12)"/>

  <rect x="8" y="108" width="248" height="140" rx="12" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="132" y="138" text-anchor="middle" font-size="19" font-weight="800" fill="#1f6b40">Worker 1 · CPU 1</text>
  <rect x="24" y="152" width="216" height="36" rx="6" fill="#fff" stroke="#2f7d4f" stroke-width="1.5"/>
  <text x="132" y="176" text-anchor="middle" font-size="16" font-weight="700" fill="#262626">Event Loop #1 (JS)</text>
  <rect x="24" y="198" width="216" height="36" rx="6" fill="#eef4fa" stroke="#336791" stroke-width="1.5"/>
  <text x="132" y="222" text-anchor="middle" font-size="16" fill="#245077">libuv pool (4 threads)</text>

  <rect x="279" y="108" width="248" height="140" rx="12" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="403" y="138" text-anchor="middle" font-size="19" font-weight="800" fill="#1f6b40">Worker 2 · CPU 2</text>
  <rect x="295" y="152" width="216" height="36" rx="6" fill="#fff" stroke="#2f7d4f" stroke-width="1.5"/>
  <text x="403" y="176" text-anchor="middle" font-size="16" font-weight="700" fill="#262626">Event Loop #2 (JS)</text>
  <rect x="295" y="198" width="216" height="36" rx="6" fill="#eef4fa" stroke="#336791" stroke-width="1.5"/>
  <text x="403" y="222" text-anchor="middle" font-size="16" fill="#245077">libuv pool (4 threads)</text>
</svg>`;

/* SVG 7 — Startup & Memory after load dual charts (Slide 13). */
const startupMemSvg = () => {
  const row = (x, y, label, w, txt, color) =>
    `<text x="${x}" y="${y + 20}" font-size="17" font-weight="700" fill="#404040">${label}</text>` +
    `<rect x="${x + 152}" y="${y + 2}" width="${w}" height="26" rx="5" fill="${color}"/>` +
    `<text x="${x + 162 + w}" y="${y + 21}" font-size="17" font-weight="800" fill="${color}">${txt}</text>`;
  return `<svg viewBox="0 0 1110 228" width="1110" height="228" font-family="Arial">
    <rect x="6" y="6" width="538" height="216" rx="12" fill="#f9fbfd" stroke="#c9dbec" stroke-width="2"/>
    <text x="24" y="36" font-size="20" font-weight="800" fill="#245077">Startup time (lower is better)</text>
    ${row(24, 56, 'Node.js 22', 8, '0.15 s', '#2f7d4f')}
    ${row(24, 98, 'Bare Spring', 38, '1.6 s', '#336791')}
    ${row(24, 140, 'Full LabFlow', 265, '11.3 s*', '#e08a1e')}
    <text x="24" y="204" font-size="16" fill="#666">*On loaded build box (~4–5 s on a quiet laptop).</text>

    <rect x="564" y="6" width="540" height="216" rx="12" fill="#fffaf5" stroke="#e3c9ae" stroke-width="2"/>
    <text x="582" y="36" font-size="20" font-weight="800" fill="#b85a2b">Memory after load (1 GiB container)</text>
    ${row(582, 52, 'Node (1 proc)', 14, '47 MiB', '#2f7d4f')}
    ${row(582, 90, 'Node ×2', 20, '65 MiB', '#2f7d4f')}
    ${row(582, 128, 'Bare Spring', 142, '479 MiB', '#336791')}
    ${row(582, 166, 'Full LabFlow', 268, '905 MiB', '#c0392b')}
  </svg>`;
};

/* Crisp thin-stroke SVG icons (24x24). */
const icoBolt = iconSvg('<path d="M13 2L3 14h9l-1 8 10-12h-9l1-8z"/>', '#e08a1e');
const icoCpu = iconSvg('<rect x="4" y="4" width="16" height="16" rx="2"/><rect x="9" y="9" width="6" height="6"/><path d="M9 1v3M15 1v3M9 20v3M15 20v3M20 9h3M20 14h3M1 9h3M1 14h3"/>', '#336791');
const icoLayers = iconSvg('<path d="M12 2L2 7l10 5 10-5-10-5zM2 17l10 5 10-5M2 12l10 5 10-5"/>', '#2f7d4f');
const icoShield = iconSvg('<path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/>', '#c0392b');
const icoClock = iconSvg('<circle cx="12" cy="12" r="10"/><path d="M12 6v6l4 2"/>', '#336791');
const icoLoop = iconSvg('<path d="M17 2l4 4-4 4"/><path d="M3 11v-1a4 4 0 014-4h14"/><path d="M7 22l-4-4 4-4"/><path d="M21 13v1a4 4 0 01-4 4H3"/>', '#2f7d4f');
const icoActivity = iconSvg('<path d="M22 12h-4l-3 9L9 3l-3 9H2"/>', '#b85a2b');
const icoBox = iconSvg('<path d="M21 16V8a2 2 0 00-1-1.73l-7-4a2 2 0 00-2 0l-7 4A2 2 0 003 8v8a2 2 0 001 1.73l7 4a2 2 0 002 0l7-4A2 2 0 0021 16z"/>', '#336791');

export const slides = lamDeck({ chuong: 'Chapter 16 — Performance and load…', bai: '16.4' }, [
  /* 1 — Cover */
  {
    cover: true,
    t: 'Spring Boot vs Node.js<br>under load',
    sub: 'Same 4 endpoints · same 2 CPUs &amp; 1 GB · real k6 numbers —<br>plus measuring the middleware luggage.',
  },

  /* 2 — Learning goals */
  {
    t: 'What you will get from this lesson',
    to: true,
    giua: true,
    body: `
<p style="font-size:24px;margin:0">Every claim below comes from real <b>k6</b> runs on the same machine — not folklore:</p>
${steps([
  'Real k6 numbers on <b>2 CPUs / 1 GB</b>: I/O wait, DB query, and CPU work',
  '<b>Full LabFlow vs bare Spring</b>: middleware luggage vs language speed',
  '<b>Event-loop blocking</b>: what sync CPU work does to every other user',
  '<b>Startup &amp; memory</b>: Node vs JVM, GraalVM native, CDS / AOT cache',
  '<b>Security &amp; trade-offs</b>: ReDoS attacks, when to pick Spring vs Node',
])}
${two(
  box('Benchmark rig', 'Spring Boot 4.1.2 (Java 21) · Node.js 22 + pg 8.23.1 · PostgreSQL 16 · k6 2.4.0 (24–25/11/2026).', 'lam'),
  box('Four contestants (2 CPUs / 1 GB)', 'Full LabFlow · Bare Spring Boot · Plain Node (1 proc) · Node ' + c('cluster') + ' ×2 — same 4 endpoints &amp; DB.', 'xanh')
)}`,
  },

  /* 3 — Everyday example first */
  {
    t: 'Everyday picture first: road and luggage',
    body: `
${roadAnalogy()}
<p style="font-size:23px;margin:0">Saying <i>“Node is faster than Java”</i> or <i>“Java is faster than Node”</i> without numbers is like asking whether a motorbike beats a car without naming the <b>road</b> or the <b>cargo</b>.</p>
${two(
  box('Different roads', 'A motorbike wins in a traffic jam; a car wins carrying six people on the highway.', 'xanh'),
  box('Weighing the luggage', 'A car packed with luggage and roof boxes is slower than the <b>same car empty</b>.', '')
)}`,
  },

  /* 4 — Test rig & contestants */
  {
    t: 'The benchmark setup & four contestants',
    body: `
${testRig()}
${cards([
  ['🍃 Full LabFlow', '2 security filter chains, request-id filter, metrics with histograms, tracing, SQL datasource proxy (Ch. 15).'],
  ['🪶 Bare Spring Boot', 'Only ' + c('starter-webmvc') + ' + <span style="white-space:nowrap">' + c('starter-jdbc') + '</span> (' + c('TranApplication') + ') — zero security, metrics, or tracing.'],
  ['🟩 Plain Node.js 22', 'Raw ' + c('node:http') + ' + ' + c('pg') + ' (pool 10), zero framework — tested as 1 process and ' + c('node:cluster') + ' ×2.'],
], 3)}`,
  },

  /* 5 — Code of the contestants */
  {
    t: 'Same four endpoints in Node.js and bare Spring Boot',
    body: `
${two(
  js(`// server.mjs — plain node:http + pg (pool 10)
import http from 'node:http';
import { pbkdf2, pbkdf2Sync } from 'node:crypto';
// /cho — I/O wait (does not block event loop)
await new Promise((r) => setTimeout(r, ms));
// /db — small query via pg.Pool(max: 10)
await pool.query(
  'select id, code, name from labs order by code');
// /cpu — PBKDF2 100k sync (blocks event loop)
pbkdf2Sync('mat-khau-mau', MUOI, 100_000,
  32, 'sha256');
// /cpu-async — offloaded to libuv (4 threads)
pbkdf2('mat-khau-mau', MUOI, 100_000,
  32, 'sha256', cb);`, { sm: true, hl: [10, 13] }),
  java(`@SpringBootApplication @RestController
public class TranApplication { // webmvc + jdbc
  @GetMapping("/api/v1/demo16/cho")
  Map<String, Object> cho(int ms) throws Exception {
    Thread.sleep(ms); return Map.of("kq", ms);
  }
  @GetMapping("/api/v1/demo16/db")
  Map<String, Object> db() {
    var r = db.sql("select id, code, name from labs"
      + " order by code").query().listOfRows();
    return Map.of("kq", r.size());
  }
  // /cpu: PBKDF2WithHmacSHA256 (100_000 rounds)
}`, { sm: true, hl: [5, 9] })
)}
${box('Same work on every server', 'Wait I/O (' + c('/cho?ms=50') + ') · small ' + c('SELECT') + ' via pool 10 (' + c('/db') + ') · PBKDF2-SHA256 100,000 rounds (' + c('/cpu') + ' and <span style="white-space:nowrap">' + c('/cpu-async') + '</span>). Only Node adds <span style="white-space:nowrap">' + c('/cpu-async') + '</span> to test libuv’s 4-thread pool.', 'lam')}`,
  },

  /* 6 — Full LabFlow vs plain Node (16.4a-c) */
  {
    t: 'Round 1: Full LabFlow vs plain Node (16.4a–c)',
    body: `
${term(`## 16.4a — Startup & idle memory (2 CPUs / 1 GB each)
Started LabflowApplication in 11.28 seconds (process running for 11.572)
node v22.23.5 nghe cổng 8090 sau 150 ms
spring: 461.8MiB / 1GiB
node: 106.8MiB / 1GiB
## 16.4b — /cho?ms=50 (1,000 users, 15s)
Spring platform     31153 req  2035.0 req/s  lỗi   0.0%  p50   418  p95  1110  p99  1469  max  2488 ms
Spring virtual      37426 req  2453.9 req/s  lỗi   0.0%  p50   299  p95   799  p99  1573  max  2103 ms
Node               238057 req 15812.2 req/s  lỗi   0.0%  p50    57  p95   100  p99   130  max   625 ms
## 16.4c — /db (pool 10, 100 users, 15s) & memory after load
Spring virtual      68757 req  4580.5 req/s  lỗi   0.0%  p50    12  p95    74  p99   152  max  1080 ms
Node               183019 req 12196.5 req/s  lỗi   0.0%  p50   7.4  p95    13  p99    21  max   314 ms
spring: 905.1MiB / 1GiB
node: 47.02MiB / 1GiB`, { sm: true, hl: [9, 12], title: 'k6 2.4.0 & docker stats — real run' })}
${two(
  box('First impression', 'Plain Node looks <b>6–8× faster</b> on wait and <b>2.7× faster</b> on DB, starting in 0.15 s with 47 MiB RAM.', ''),
  box('Wait — is that a fair test?', 'LabFlow runs security, metrics, tracing &amp; SQL proxy on every call. Strip the luggage first!', 'do2')
)}`,
  },

  /* 7 — Bare Spring Boot & Node cluster x2 (16.4f-g) */
  {
    t: 'Round 2: Bare Spring Boot & Node cluster ×2 (16.4f–g)',
    body: `
${term(`## 16.4g — Bare Spring Boot (webmvc + jdbc only, 2 CPUs / 1 GB)
Started TranApplication in 1.623 seconds (process running for 2.546)
bộ nhớ lúc nghỉ: 126.7MiB / 1GiB
$ tai "Spring trần virtual" "/api/v1/demo16/cho?ms=50" 1000 15s …
Spring trần virtual 126569 req  8398.5 req/s  lỗi   0.0%  p50    83  p95   270  p99   381  max   946 ms
$ tai "Spring trần virtual" "/api/v1/demo16/db" 100 15s …
Spring trần virtual 359754 req 23981.5 req/s  lỗi   0.0%  p50   3.2  p95   9.9  p99    17  max   155 ms
$ tai "Spring trần" "/api/v1/demo16/cpu" 20 15s …
Spring trần          1028 req    67.3 req/s  lỗi   0.0%  p50    32  p95  1010  p99  1366  max  1560 ms
bộ nhớ sau tải: 479.1MiB / 1GiB
## 16.4f — Node cluster ×2 (2 processes: /db, /cpu, memory)
Node cluster ×2    355234 req 23679.6 req/s  lỗi   0.0%  p50   3.4  p95   9.3  p99    17  max   201 ms
Node cluster ×2      1865 req   123.0 req/s  lỗi   0.0%  p50   150  p95   269  p99   344  max   976 ms
node cluster ×2: 65.14MiB / 1GiB`, { sm: true, hl: [7, 12], title: 'k6 2.4.0 & docker stats — bare Spring vs Node ×2' })}
${two(
  box('Bare Spring jumps 4–5×', 'Startup drops 11.3 s → <b>1.6 s</b>. DB query jumps 4,581 → <b>23,982 req/s</b> — 2× faster than 1-process Node!', 'xanh'),
  box('Equal CPU usage', 'With 2 processes (' + c('node:cluster') + '), Node uses both CPUs and catches right up: <b>23,680 req/s</b> on DB.', 'lam')
)}`,
  },

  /* 8 — Full scoreboard table */
  {
    t: 'Full scoreboard: all four contestants side by side',
    giua: true,
    body: `
${bang(
  ['Metric (2 CPUs / 1 GB)', 'LabFlow (full)', 'Spring Boot bare', 'Node 1 process', 'Node cluster ×2'],
  [
    ['Startup time', '11.3 s', '1.6 s', '<span class="xanh">0.15 s</span>', '—'],
    ['Memory at rest', '462 MiB', '127 MiB', '<span class="xanh">107 MiB</span>', '—'],
    ['Wait 50 ms · 1,000 users', '2,035 (plat.) / 2,454 (vt)', '8,399 req/s (vt)', '<span class="xanh">15,812 req/s</span>', '—'],
    ['DB query · pool 10 · 100 u', '4,581 req/s', '<span class="xanh">23,982 req/s</span>', '12,197 req/s', '<span class="xanh">23,680 req/s</span>'],
    ['PBKDF2 100k · 20 users', '71 req/s', '67 req/s', '66 (sync) / 109 (async)', '<span class="xanh">123 req/s</span>'],
    ['Memory after load', '<span class="do">905 MiB</span>', '479 MiB', '<span class="xanh">47 MiB</span>', '<span class="xanh">65 MiB</span>'],
  ],
  { crit: true, co: 18, hl: [3] }
)}
${box('How to read any benchmark', 'Always compare <b>equal CPU usage</b> (not process count) and <b>equal middleware</b> (not a full production app vs a bare HTTP server).', 'lam')}`,
  },

  /* 9 — Visualising the three workloads */
  {
    t: 'Reading the numbers: why each winner won',
    body: `
${perfCharts()}
${cards([
  ['1 · Pure waiting', 'Node wins (<b>15.8k vs 8.4k</b>): parking a timer on an event loop is as cheap as a server gets (k6 itself nears its limit).'],
  ['2 · Small DB query', 'Bare Spring uses <b>both CPUs</b> (24k vs 12k for 1 Node proc); ' + c('node:cluster') + ' ×2 ties it at <b>23.7k req/s</b>.'],
  ['3 · CPU work', 'Language speed matters less than <b>native code</b>: Node calls C/OpenSSL on libuv’s 4 threads; Java PBKDF2 is pure Java.'],
], 3)}`,
  },

  /* 10 — Weighing the luggage */
  {
    t: 'The luggage: why LabFlow is 4–5× slower on 1 ms calls',
    body: `
${luggageSvg()}
${box('Measure your stack before blaming the language', 'Full LabFlow starts <b>7× slower</b> and runs <b>4–5× slower</b> on trivial 1 ms endpoints because every request crosses security filters, histograms, tracing, and SQL observation. On a real endpoint spending 20 ms in PostgreSQL, that same overhead is only a few percent.', 'lam')}`,
  },

  /* 11 — The real difference: CPU work vs everyone else (16.4e) */
  {
    t: 'The real difference: CPU work vs everyone else (16.4e)',
    body: `
${blockingSvg()}
${term(`$ # 20 users run /cpu while user #21 polls /cho?ms=50 (10 req/s)
Spring: /cho          101 req     9.7 req/s  lỗi   0.0%  p50   487  p95   670  p99   699  max   711 ms
Node: /cho            101 req     6.2 req/s  lỗi   0.0%  p50  8315  p95 11214  p99 11513  max 11563 ms
Node async: /cho      101 req    10.0 req/s  lỗi   0.0%  p50    50  p95    71  p99   118  max   118 ms`, { sm: true, hl: [3], title: 'k6 2.4.0 — mixed CPU + I/O latency' })}
<p style="font-size:21px;margin:0"><b>Takeaway:</b> Java’s threads degrade gracefully under mixed CPU + I/O. One sync CPU call in Node freezes the <b>only</b> event loop — stalling timers, health checks, and every other user.</p>`,
  },

  /* 12 — Fixing Node CPU & using all cores */
  {
    t: 'Keeping Node fast: never block the loop & use all cores',
    body: `
${vsd(
  `<p style="font-size:19px;margin:0">Run sync CPU work (${c('pbkdf2Sync')}, huge JSON, image work, bad regex) on the JS event loop.</p><p style="font-size:18px;margin:6px 0 0">Result: a 50 ms call waits <b class="do">8,315 ms</b> (p95 11.2 s) and a single process uses only <b>1 CPU</b>.</p>`,
  `<p style="font-size:19px;margin:0">Offload CPU to async native APIs (libuv 4-thread pool), ${c('worker_threads')}, or a queue (Ch. 14).</p><p style="font-size:18px;margin:6px 0 0">Scale across cores with ${c('node:cluster')}, PM2, or K8s replicas → <b class="xanh">50 ms</b> p50 &amp; <b>23.7k req/s</b> DB.</p>`
)}
${two(
  cot(
    js(`// cum.mjs — 1 event loop per CPU, shared port
import cluster from 'node:cluster';
const N = +(process.env.SO_TIEN_TRINH || 2);
if (cluster.isPrimary)
  for (let i = 0; i < N; i++) cluster.fork();
else await import('./server.mjs');`, { sm: true, hl: [4, 5] }),
    box('Measured with ×2', 'DB: <b>23,680 req/s</b> · CPU: <b>123 req/s</b> · RAM: <b>65.14 MiB</b>.', 'xanh')
  ),
  clusterSvg()
)}`,
  },

  /* 13 — Startup, memory & native images */
  {
    t: 'Startup, memory, native images & AOT cache',
    body: `
${startupMemSvg()}
${icards([
  [icoClock, 'When startup matters', 'Critical for <b>serverless, autoscaling &amp; CLIs</b>; barely matters for a long-running API behind a load balancer.'],
  [icoBolt, 'GraalVM native image', 'AOT binary (' + c('-Pnative') + '): tens of ms start &amp; tiny RAM. Trade-off: long builds (minutes, GBs RAM), no JIT peak, reflection config.'],
  [icoBox, 'CDS / AOT cache', 'Java 21 <b>CDS</b> &amp; Java 24+ <span style="white-space:nowrap">' + c('-XX:AOTCache') + '</span> cut JVM startup without changing the programming model — cheaper first step.'],
], 3, { fs: 18 })}
<p class="nho" style="margin:0">Note: JVM claims heap up to its container limit (~60 % here) and keeps it — this matters most when packing many JVM services onto a small VPS.</p>`,
  },

  /* 14 — Hacker corner: ReDoS */
  {
    t: 'Hacker corner: blocking the event loop on purpose',
    body: `
${box('Real-world attack: synchronous CPU & ReDoS', 'An attacker who finds <b>one synchronous CPU endpoint</b> in Node can freeze the entire process with a handful of requests — the same family as the <b>2019 Cloudflare regex outage</b>. Real npm ReDoS advisories hit widely used packages like ' + c('ms') + ', ' + c('moment') + ', and ' + c('ua-parser-js') + ' via a single crafted header or string.', 'do2')}
${icards([
  [icoShield, '1 · Limit input size', 'Cap request bodies, headers, and string lengths before running any regex or parser.'],
  [icoCpu, '2 · Offload CPU work', 'Move hashing, parsing &amp; image work off request threads — use ' + c('worker_threads') + ' or a queue (Ch. 14).'],
  [icoActivity, '3 · Monitor Node lag', 'Track event-loop lag in production via ' + c('perf_hooks.monitorEventLoopDelay') + ' and alert on spikes.'],
  [icoLayers, '4 · Profile Java CPU', 'Measure CPU per endpoint in production with <b>Java Flight Recorder (JFR)</b> to catch hotspots early.'],
], 2, { fs: 20 })}`,
  },

  /* 15 — When to choose which + At work */
  {
    t: 'When to choose Node.js vs Spring Boot — and at work',
    body: `
${bang(
  ['Criterion', 'Choose Node.js', 'Choose Spring Boot'],
  [
    ['Workload', 'I/O-heavy APIs, BFFs, real-time (WebSockets)', 'Mixed CPU + I/O, heavy transactions &amp; batch'],
    ['Domain &amp; team', 'JavaScript / TypeScript-first team, fast iteration', 'Large business domain, strong typing across big teams'],
    ['Ecosystem', 'Lightweight HTTP, fast prototyping', 'Mature JPA, Security, batch, messaging integrations'],
    ['Footprint', 'Fast cold start &amp; tiny RAM per instance (VPS / serverless)', 'Long-running services where JIT peak &amp; safety win'],
    ['Real bottleneck', 'DB pool, missing indexes &amp; middleware (Ch. 16.1–16.3)', 'DB pool, missing indexes &amp; middleware — not the language!'],
  ],
  { crit: true, co: 18, hl: [4] }
)}
${box('At work & in Vietnam', 'Banks, insurers &amp; large enterprises run mostly <b>Java/Spring</b>; startups &amp; product teams use <b>Node.js</b> heavily. Before any rewrite “because X is faster”, demand measurements on the <b>real endpoint with real middleware</b>. For SWP391 LabFlow (1 instance, pool 10), your SQL limits you long before Spring.', 'lam')}`,
  },

  /* 16 — Interview questions */
  {
    t: 'What the interviewer will ask',
    giua: true,
    body: `
${flow([
  { t: '1 · Name the workload', s: 'I/O wait, DB query, or CPU?', mau: '#336791' },
  { t: '2 · Cite equal-CPU data', s: 'Bare Spring vs Node ×2 (k6)', mau: '#2f7d4f' },
  { t: '3 · Check loop &amp; stack', s: 'Blocking code &amp; middleware', mau: '#b85a2b' },
], { h: 112, fs: 21 })}
${icards([
  [icoActivity, '1 · “Is Node faster than Java?”', 'Depends on load: Node wins pure wait (<b>15.8k vs 8.4k</b>); bare Spring beats 1-proc Node on DB (<b>24k vs 12k</b>) and ties cluster ×2; CPU depends on native code.'],
  [icoShield, '2 · “CPU work in Express?”', 'Blocks the single event loop — measured: a 50 ms call waited <b>8.3 s</b>. Move to async native APIs, ' + c('worker_threads') + ', or a queue.'],
  [icoCpu, '3 · “How does Node use N cores?”', 'Run ' + c('node:cluster') + ', multiple processes behind a load balancer (PM2, Kubernetes replicas), and ' + c('worker_threads') + ' for CPU tasks.'],
  [icoLayers, '4 · “Why is Spring slow on 1 ms?”', 'Measure middleware: LabFlow’s security + metrics + tracing cost <b>4–5×</b> on 1 ms calls — check histograms, per-row SQL observation, logging.'],
], 2, { fs: 20 })}`,
  },

  /* 17 — Key terms */
  {
    t: 'Key terms to remember',
    giua: true,
    body: `
${icards([
  [icoLoop, 'Event loop', 'Node’s single thread running JavaScript callbacks; blocking it stalls every request.'],
  [icoCpu, 'libuv thread pool', 'Node’s worker threads (<b>4 by default</b>) for file I/O, DNS, crypto, and compression.'],
  [icoLayers, 'node:cluster', 'Runs several Node processes sharing one port — one event loop per CPU core.'],
  [icoActivity, 'Middleware overhead', 'Per-request cost added by security filters, metrics histograms, tracing, and logging.'],
  [icoBolt, 'GraalVM native image', 'Ahead-of-time compiled Java binary: fast startup &amp; low RAM, at the cost of slow builds.'],
  [icoBox, 'CDS / AOT cache', 'JVM archives of pre-loaded classes that cut startup time without changing your code.'],
], 3, { fs: 18 })}
${two(
  box('Node.js mental model', '<b>Event loop</b> (1 thread) + <b>libuv pool</b> (4 threads) + ' + c('node:cluster') + ' (1 proc / CPU) — keep JS non-blocking so 50 ms stays 50 ms.', 'xanh'),
  box('Spring / JVM mental model', '<b>Middleware overhead</b> (4–5× on 1 ms calls) + <b>CDS / AOT cache</b> + <b>GraalVM native</b> — measure the stack and tune startup.', 'lam')
)}`,
  },

  /* 18 — Practice & Check yourself */
  {
    t: 'Practice & check yourself',
    body: `
${steps([
  'Run bare Spring with <b>platform threads</b> (instead of virtual) on ' + c('/cho?ms=50') + ' with 1,000 users. Predict the throughput from 16.2 before measuring.',
  'Change Node ' + c('/cpu') + ' to use ' + c('worker_threads') + ' explicitly (pool of 2). Which numbers change, and which test shows it best?',
  'Which LabFlow features would you switch off <b>first</b> to narrow the gap with the bare app — and which would you <b>never</b> switch off?',
])}
${box('Answers', '<ul style="margin:4px 0 0;font-size:19px"><li><b>1)</b> 200 threads ÷ 0.05 s ≤ <b>4,000 req/s</b> minus CPU overhead (virtual threads are not thread-capped).</li><li><b>2)</b> CPU throughput stays bounded by 2 CPUs (~110–120 req/s), while the event-loop blocking test (16.4e) drops from <b>8.3 s → ~50 ms</b>.</li><li><b>3)</b> Off first: unused metric histograms, per-row SQL observation (16.3), DEBUG logging, 100% trace sampling. <b>Never off:</b> auth/authz, input validation, error handling — measure and optimise them instead.</li></ul>', 'xanh')}`,
  },

  /* 19 — Summary */
  {
    t: 'Summary',
    to: true,
    giua: true,
    body: `
<ul>
<li><b>Same 2 CPUs / 1 GB:</b> Node wins pure wait (15.8k vs 8.4k); bare Spring ties Node ×2 on DB (~24k); CPU depends on native code</li>
<li><b>Event-loop blocking:</b> 50 ms became <b>8.3 s</b> with sync CPU in Node, back to <b>50 ms</b> with async / libuv</li>
<li><b>Measure the stack first:</b> LabFlow’s middleware cost <b>4–5×</b> on trivial 1 ms endpoints</li>
<li><b>Startup &amp; RAM</b> favour Node (0.15 s, 47–65 MiB); <b>CDS / AOT cache</b> and <b>GraalVM native</b> narrow Java’s gap</li>
</ul>
${box('Go deeper', 'Node.js: <b>Don’t Block the Event Loop</b> · Spring Boot: <b>GraalVM Native Images</b> · <b>cuongthai.com/courses/spring-boot</b>', 'lam')}`,
  },
]);
