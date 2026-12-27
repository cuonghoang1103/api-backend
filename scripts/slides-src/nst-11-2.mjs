/**
 * nst-11-2 — NestJS · Chapter 11 — Production · Lesson 11.2
 * "Health checks with @nestjs/terminus, graceful shutdown and readiness"
 * Source: ngu-canh/bai-web.html (real measurements on @nestjs/terminus 12.2 + Nest 12.6, experiment b112 & lab-booking).
 */
import { lamDeck, ts, term, bang, two, box, steps, icards, iconSvg, layers, vsd, c } from './_nst-chung.mjs';

export const deck = {
  key: 'nst-11-2',
  code: 'NEST 11.2',
  title: 'Health checks, graceful shutdown & readiness',
  sub: '@nestjs/terminus 12.2 · liveness vs readiness · SIGTERM lifecycle',
};

/* SVG #1 — Slide 3: Everyday analogy (shop door sign). */
const shopAnalogy = () => `<svg viewBox="0 0 1110 295" width="1110" height="295" font-family="Arial">
  <g data-k="live">
    <rect x="0" y="8" width="346" height="278" rx="14" fill="#fdf0ee" stroke="#c0392b" stroke-width="3"/>
    <circle cx="173" cy="54" r="28" fill="#fff" stroke="#c0392b" stroke-width="2.5"/>
    <path d="M153,54 L163,54 L168,40 L176,68 L182,48 L187,54 L194,54" fill="none" stroke="#c0392b" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>
    <text x="173" y="110" text-anchor="middle" font-size="22" font-weight="800" fill="#a52a1d">Liveness</text>
    <text x="173" y="138" text-anchor="middle" font-size="18" fill="#404040">“Is the shopkeeper breathing?”</text>
    <line x1="28" y1="156" x2="318" y2="156" stroke="#e3a59c" stroke-width="1.5"/>
    <text x="173" y="186" text-anchor="middle" font-size="18" font-weight="700" fill="#a52a1d">No → call an ambulance</text>
    <text x="173" y="214" text-anchor="middle" font-size="17" fill="#555">Platform restarts the process</text>
    <rect x="63" y="236" width="220" height="32" rx="16" fill="#c0392b"/>
    <text x="173" y="258" text-anchor="middle" font-size="16" font-weight="700" fill="#fff" font-family="Menlo,monospace">GET /health/live</text>
  </g>
  <g data-k="ready">
    <rect x="382" y="8" width="346" height="278" rx="14" fill="#fff7ef" stroke="#e08a1e" stroke-width="3"/>
    <circle cx="555" cy="54" r="28" fill="#fff" stroke="#e08a1e" stroke-width="2.5"/>
    <path d="M555,34 L543,46 M555,34 L567,46 M538,46 H572 V68 H538 Z" fill="none" stroke="#b85a2b" stroke-width="2.5" stroke-linejoin="round"/>
    <line x1="546" y1="57" x2="564" y2="57" stroke="#b85a2b" stroke-width="2.5" stroke-linecap="round"/>
    <text x="555" y="110" text-anchor="middle" font-size="22" font-weight="800" fill="#b85a2b">Readiness</text>
    <text x="555" y="138" text-anchor="middle" font-size="18" fill="#404040">“Is the shop open right now?”</text>
    <line x1="410" y1="156" x2="700" y2="156" stroke="#e3c9ae" stroke-width="1.5"/>
    <text x="555" y="186" text-anchor="middle" font-size="18" font-weight="700" fill="#b85a2b">Supplier late → flip to CLOSED</text>
    <text x="555" y="214" text-anchor="middle" font-size="17" fill="#555">LB pauses traffic — no restart</text>
    <rect x="440" y="236" width="230" height="32" rx="16" fill="#e08a1e"/>
    <text x="555" y="258" text-anchor="middle" font-size="16" font-weight="700" fill="#fff" font-family="Menlo,monospace">GET /health/ready</text>
  </g>
  <g data-k="grace">
    <rect x="764" y="8" width="346" height="278" rx="14" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="3"/>
    <circle cx="937" cy="54" r="28" fill="#fff" stroke="#2f7d4f" stroke-width="2.5"/>
    <circle cx="937" cy="54" r="16" fill="none" stroke="#2f7d4f" stroke-width="2.5"/>
    <path d="M937,44 V54 L945,59" fill="none" stroke="#2f7d4f" stroke-width="2.5" stroke-linecap="round"/>
    <text x="937" y="110" text-anchor="middle" font-size="22" font-weight="800" fill="#1f6b40">Graceful shutdown</text>
    <text x="937" y="138" text-anchor="middle" font-size="18" fill="#404040">“Closing time for the day”</text>
    <line x1="792" y1="156" x2="1082" y2="156" stroke="#9fd0b2" stroke-width="1.5"/>
    <text x="937" y="186" text-anchor="middle" font-size="18" font-weight="700" fill="#1f6b40">1. Flip sign → 2. Finish paying</text>
    <text x="937" y="214" text-anchor="middle" font-size="17" fill="#555">3. Only then turn the lights off</text>
    <rect x="807" y="236" width="260" height="32" rx="16" fill="#2f7d4f"/>
    <text x="937" y="258" text-anchor="middle" font-size="16" font-weight="700" fill="#fff" font-family="Menlo,monospace">SIGTERM → drain → exit</text>
  </g>
</svg>`;

/* SVG #2 — Slide 5: Restart storm loop vs readiness removal. */
const restartStorm = () => `<svg viewBox="0 0 1110 350" width="1110" height="350" font-family="Arial">
  <defs>
    <marker id="arR" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#c0392b"/></marker>
    <marker id="arG" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#2f7d4f"/></marker>
  </defs>
  <g data-k="bad">
    <rect x="0" y="6" width="535" height="338" rx="14" fill="#fdf0ee" stroke="#c0392b" stroke-width="3"/>
    <text x="267" y="42" text-anchor="middle" font-size="22" font-weight="800" fill="#a52a1d">✗ Liveness checks DB → Restart storm</text>
    <rect x="24" y="68" width="200" height="68" rx="10" fill="#fff" stroke="#c0392b" stroke-width="2.5"/>
    <text x="124" y="98" text-anchor="middle" font-size="19" font-weight="800" fill="#a52a1d">PostgreSQL down</text>
    <text x="124" y="122" text-anchor="middle" font-size="16" fill="#555">DB unreachable</text>
    <line x1="226" y1="102" x2="296" y2="102" stroke="#c0392b" stroke-width="3" marker-end="url(#arR)"/>
    <rect x="302" y="68" width="210" height="68" rx="10" fill="#fff" stroke="#c0392b" stroke-width="2.5"/>
    <text x="407" y="98" text-anchor="middle" font-size="19" font-weight="800" fill="#a52a1d">Liveness → 503</text>
    <text x="407" y="122" text-anchor="middle" font-size="16" fill="#555">on every API replica</text>
    <line x1="407" y1="138" x2="407" y2="188" stroke="#c0392b" stroke-width="3" marker-end="url(#arR)"/>
    <rect x="302" y="194" width="210" height="68" rx="10" fill="#fff" stroke="#c0392b" stroke-width="2.5"/>
    <text x="407" y="224" text-anchor="middle" font-size="19" font-weight="800" fill="#a52a1d">Kill &amp; restart all</text>
    <text x="407" y="248" text-anchor="middle" font-size="16" fill="#555">K8s / Docker loops</text>
    <line x1="300" y1="228" x2="230" y2="228" stroke="#c0392b" stroke-width="3" marker-end="url(#arR)"/>
    <rect x="24" y="194" width="200" height="68" rx="10" fill="#fff" stroke="#c0392b" stroke-width="2.5"/>
    <text x="124" y="224" text-anchor="middle" font-size="19" font-weight="800" fill="#a52a1d">Boot load spikes</text>
    <text x="124" y="248" text-anchor="middle" font-size="16" fill="#555">DB is still down!</text>
    <path d="M124,192 L124,164 L340,164 L340,140" fill="none" stroke="#c0392b" stroke-width="2.5" stroke-dasharray="6 4" marker-end="url(#arR)"/>
    <text x="235" y="158" text-anchor="middle" font-size="16" font-weight="800" fill="#c0392b">repeats in a loop</text>
    <text x="267" y="314" text-anchor="middle" font-size="18" font-weight="800" fill="#a52a1d">Restarts never fix DB — they only add load</text>
  </g>
  <g data-k="good">
    <rect x="575" y="6" width="535" height="338" rx="14" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="3"/>
    <text x="842" y="42" text-anchor="middle" font-size="22" font-weight="800" fill="#1f6b40">✓ Only readiness checks DB</text>
    <rect x="615" y="68" width="455" height="58" rx="10" fill="#fff" stroke="#2f7d4f" stroke-width="2.5"/>
    <text x="842" y="104" text-anchor="middle" font-size="20" font-weight="800" fill="#333">PostgreSQL goes down</text>
    <path d="M750,126 L718,162" stroke="#2f7d4f" stroke-width="3" marker-end="url(#arG)"/>
    <path d="M934,126 L966,162" stroke="#2f7d4f" stroke-width="3" marker-end="url(#arG)"/>
    <rect x="602" y="168" width="224" height="104" rx="10" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
    <text x="714" y="198" text-anchor="middle" font-size="19" font-weight="800" fill="#245077" font-family="Menlo,monospace">/health/live</text>
    <text x="714" y="228" text-anchor="middle" font-size="20" font-weight="800" fill="#1f6b40">200 OK</text>
    <text x="714" y="256" text-anchor="middle" font-size="16" fill="#555">replicas stay up</text>
    <rect x="858" y="168" width="224" height="104" rx="10" fill="#fff7ef" stroke="#e08a1e" stroke-width="2.5"/>
    <text x="970" y="198" text-anchor="middle" font-size="19" font-weight="800" fill="#b85a2b" font-family="Menlo,monospace">/health/ready</text>
    <text x="970" y="228" text-anchor="middle" font-size="20" font-weight="800" fill="#c0392b">503 error</text>
    <text x="970" y="256" text-anchor="middle" font-size="16" fill="#555">LB removes from rotation</text>
    <text x="842" y="314" text-anchor="middle" font-size="17" font-weight="800" fill="#1f6b40">DB recovers → readiness returns 200 → traffic resumes</text>
  </g>
</svg>`;

/* SVG #3 — Slide 10: b112 experiment setup timeline. */
const experimentSetup = () => `<svg viewBox="0 0 1110 176" width="1110" height="176" font-family="Arial">
  <defs><marker id="ax1" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#404040"/></marker></defs>
  <line x1="215" y1="36" x2="215" y2="148" stroke="#c0392b" stroke-width="3" stroke-dasharray="6 4"/>
  <rect x="128" y="6" width="174" height="30" rx="6" fill="#c0392b"/>
  <text x="215" y="27" text-anchor="middle" font-size="16" font-weight="800" fill="#fff">SIGTERM ≈ 350 ms</text>
  <rect x="75" y="54" width="683" height="38" rx="8" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <text x="416" y="79" text-anchor="middle" font-size="17" font-weight="800" fill="#245077">GET /cham?ms=2500  (starts at t = 0, holds a DB connection)</text>
  <line x1="50" y1="108" x2="1070" y2="108" stroke="#404040" stroke-width="3" marker-end="url(#ax1)"/>
  <text x="1086" y="114" font-size="16" font-weight="700" fill="#404040">t</text>
  <circle cx="75" cy="108" r="7" fill="#336791"/>
  <text x="75" y="136" text-anchor="middle" font-size="16" font-weight="700" fill="#336791">0 ms</text>
  <circle cx="215" cy="108" r="6" fill="#c0392b"/>
  ${[600, 1200, 1800, 2400, 3200, 4200].map((ms, i) => {
    const x = 310 + i * 140;
    return `<circle cx="${x}" cy="108" r="7" fill="#e08a1e"/><text x="${x}" y="136" text-anchor="middle" font-size="16" fill="#b85a2b" font-weight="700">${ms}</text>`;
  }).join('')}
  <text x="660" y="166" text-anchor="middle" font-size="17" font-weight="700" fill="#b85a2b">Probes at 600–4200 ms: send new /health/ready + /phong requests</text>
</svg>`;

/* SVG #4 — Slide 12: Shutdown timeline comparison (Config A vs C vs D). */
const shutdownTimelines = () => `<svg viewBox="0 0 1110 380" width="1110" height="380" font-family="Arial">
  <text x="175" y="26" text-anchor="middle" font-size="16" font-weight="700" fill="#555">t = 0</text>
  <text x="275" y="26" text-anchor="middle" font-size="16" font-weight="800" fill="#c0392b">354 ms SIGTERM</text>
  <text x="645" y="26" text-anchor="middle" font-size="16" font-weight="800" fill="#b85a2b">~1854 ms (+1.5s)</text>
  <text x="815" y="26" text-anchor="middle" font-size="16" font-weight="800" fill="#1f6b40">2576 ms</text>
  <text x="1060" y="26" text-anchor="middle" font-size="16" font-weight="700" fill="#555">4200 ms</text>
  <line x1="275" y1="36" x2="275" y2="372" stroke="#c0392b" stroke-width="2.5" stroke-dasharray="6 4"/>
  <line x1="645" y1="36" x2="645" y2="372" stroke="#e08a1e" stroke-width="2" stroke-dasharray="6 4"/>
  <line x1="815" y1="36" x2="815" y2="372" stroke="#2f7d4f" stroke-width="2" stroke-dasharray="5 5"/>

  <g data-k="lane-a">
    <rect x="0" y="48" width="160" height="94" rx="10" fill="#fdf0ee" stroke="#c0392b" stroke-width="2.5"/>
    <text x="80" y="88" text-anchor="middle" font-size="20" font-weight="800" fill="#a52a1d">Config A</text>
    <text x="80" y="116" text-anchor="middle" font-size="16" fill="#555">no hooks</text>
    <rect x="175" y="56" width="102" height="34" rx="6" fill="#c0392b"/>
    <text x="226" y="79" text-anchor="middle" font-size="16" font-weight="700" fill="#fff">/cham</text>
    <text x="290" y="79" font-size="17" font-weight="800" fill="#c0392b">✗ cut: UND_ERR_SOCKET (363 ms)</text>
    <rect x="285" y="100" width="810" height="34" rx="6" fill="#f3f3f3" stroke="#bfbfbf" stroke-width="2"/>
    <text x="690" y="123" text-anchor="middle" font-size="17" fill="#555">All /health/ready &amp; /phong → ECONNREFUSED · process dead (exit 143)</text>
  </g>

  <g data-k="lane-c">
    <rect x="0" y="160" width="160" height="94" rx="10" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
    <text x="80" y="200" text-anchor="middle" font-size="20" font-weight="800" fill="#1f6b40">Config C</text>
    <text x="80" y="228" text-anchor="middle" font-size="16" fill="#555">grace 1500 ms</text>
    <rect x="175" y="168" width="640" height="34" rx="6" fill="#2f7d4f"/>
    <text x="495" y="191" text-anchor="middle" font-size="17" font-weight="700" fill="#fff">/cham?ms=2500 completes → 200 OK (2575 ms)</text>
    <rect x="275" y="212" width="370" height="34" rx="6" fill="#fff3c4" stroke="#e08a1e" stroke-width="2"/>
    <text x="460" y="235" text-anchor="middle" font-size="16" font-weight="800" fill="#9a4a12">ready: 503 · /phong: 200 OK</text>
    <rect x="653" y="212" width="442" height="34" rx="6" fill="#eef4fa" stroke="#336791" stroke-width="2"/>
    <text x="874" y="235" text-anchor="middle" font-size="16" font-weight="700" fill="#245077">server.close() → pool closed cleanly</text>
  </g>

  <g data-k="lane-d">
    <rect x="0" y="272" width="160" height="94" rx="10" fill="#fff7ef" stroke="#b85a2b" stroke-width="2.5"/>
    <text x="80" y="312" text-anchor="middle" font-size="20" font-weight="800" fill="#b85a2b">Config D</text>
    <text x="80" y="340" text-anchor="middle" font-size="16" fill="#555">onModuleDestroy</text>
    <rect x="175" y="280" width="640" height="34" rx="6" fill="#2f7d4f" opacity=".78"/>
    <text x="495" y="303" text-anchor="middle" font-size="17" font-weight="700" fill="#fff">/cham (already held conn) → 200 OK (2577 ms)</text>
    <rect x="275" y="324" width="630" height="34" rx="6" fill="#fdf0ee" stroke="#c0392b" stroke-width="2.5"/>
    <text x="590" y="347" text-anchor="middle" font-size="16" font-weight="800" fill="#a52a1d">pool.end() ran first → /phong returns 500 (t = 617–3202 ms)!</text>
    <rect x="913" y="324" width="182" height="34" rx="6" fill="#f3f3f3" stroke="#bfbfbf" stroke-width="2"/>
    <text x="1004" y="347" text-anchor="middle" font-size="16" fill="#555">ECONNREFUSED</text>
  </g>
</svg>`;

/* SVG #5 — Slide 17: Debugging "random 502s during deploy" + grace budget bar. */
const deploy502Diagram = () => `<svg viewBox="0 0 1110 310" width="1110" height="310" font-family="Arial">
  <defs><marker id="arB" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#b85a2b"/></marker></defs>
  <rect x="0" y="12" width="232" height="100" rx="12" fill="#fdf0ee" stroke="#c0392b" stroke-width="3"/>
  <text x="116" y="44" text-anchor="middle" font-size="17" font-weight="800" fill="#a52a1d">TICKET</text>
  <text x="116" y="74" text-anchor="middle" font-size="20" font-weight="800" fill="#333">“Random 502s”</text>
  <text x="116" y="100" text-anchor="middle" font-size="17" fill="#555">on every deploy</text>
  <line x1="234" y1="62" x2="270" y2="62" stroke="#b85a2b" stroke-width="3" marker-end="url(#arB)"/>

  <rect x="276" y="12" width="248" height="100" rx="12" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <text x="400" y="44" text-anchor="middle" font-size="17" font-weight="800" fill="#245077">CHECK 1</text>
  <text x="400" y="74" text-anchor="middle" font-size="16" font-weight="800" fill="#333" font-family="Menlo,monospace">enableShutdownHooks()</text>
  <text x="400" y="100" text-anchor="middle" font-size="17" fill="#555">called in main.ts?</text>
  <line x1="526" y1="62" x2="562" y2="62" stroke="#b85a2b" stroke-width="3" marker-end="url(#arB)"/>

  <rect x="568" y="12" width="248" height="100" rx="12" fill="#fff7ef" stroke="#e08a1e" stroke-width="2.5"/>
  <text x="692" y="44" text-anchor="middle" font-size="17" font-weight="800" fill="#b85a2b">CHECK 2 (11.1)</text>
  <text x="692" y="74" text-anchor="middle" font-size="16" font-weight="800" fill="#333" font-family="Menlo,monospace">CMD ["node", ...]</text>
  <text x="692" y="100" text-anchor="middle" font-size="17" fill="#555">exec form for SIGTERM?</text>
  <line x1="818" y1="62" x2="854" y2="62" stroke="#b85a2b" stroke-width="3" marker-end="url(#arB)"/>

  <rect x="860" y="12" width="250" height="100" rx="12" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="985" y="44" text-anchor="middle" font-size="17" font-weight="800" fill="#1f6b40">CHECK 3</text>
  <text x="985" y="74" text-anchor="middle" font-size="18" font-weight="800" fill="#333">No pool close</text>
  <text x="985" y="100" text-anchor="middle" font-size="17" fill="#555">in onModuleDestroy?</text>

  <rect x="0" y="144" width="1110" height="156" rx="14" fill="#f8fafc" stroke="#c9d5e2" stroke-width="2.5"/>
  <text x="26" y="178" font-size="19" font-weight="800" fill="#245077">Timing budget: avoid SIGKILL arriving mid-request</text>
  <rect x="26" y="196" width="370" height="50" rx="8" fill="#fff3c4" stroke="#e08a1e" stroke-width="2.5"/>
  <text x="211" y="228" text-anchor="middle" font-size="18" font-weight="800" fill="#9a4a12">SHUTDOWN_GRACE_MS (5–10 s)</text>
  <text x="414" y="229" text-anchor="middle" font-size="24" font-weight="800" fill="#404040">+</text>
  <rect x="434" y="196" width="330" height="50" rx="8" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <text x="599" y="228" text-anchor="middle" font-size="18" font-weight="800" fill="#245077">Slowest in-flight request</text>
  <text x="782" y="229" text-anchor="middle" font-size="24" font-weight="800" fill="#c0392b">&lt;</text>
  <rect x="802" y="196" width="282" height="50" rx="8" fill="#fdf0ee" stroke="#c0392b" stroke-width="2.5"/>
  <text x="943" y="228" text-anchor="middle" font-size="18" font-weight="800" fill="#a52a1d">stop_grace_period / K8s</text>
  <text x="26" y="280" font-size="16" fill="#555">Grace must beat endpoint-removal delay + probe interval; terminationGracePeriodSeconds must beat grace + slowest request.</text>
</svg>`;

export const slides = lamDeck({ chuong: 'Chapter 11 — Production', bai: '11.2' }, [
  {
    cover: true,
    t: 'Health checks,<br>graceful shutdown<br>&amp; readiness',
    sub: 'Two questions a container platform asks your API —<br>and what Nest does between SIGTERM and exit.',
  },

  {
    t: 'What you will get from this lesson',
    body: icards([
      [iconSvg('<path d="M22 12h-4l-3 9L9 3l-3 9H2"/>', '#c0392b'), 'Liveness vs readiness', 'Two separate endpoints with <code class="i">@nestjs/terminus</code> 12.2 — and why mixing them triggers <b>restart storms</b>.'],
      [iconSvg('<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 3"/>', '#e08a1e'), 'Terminus traps', 'Leaking raw <code class="i">pg</code> objects from <code class="i">attempt()</code>, hanging probes without <code class="i">.withTimeout()</code>, and internal IPs.'],
      [iconSvg('<path d="M12 3v18M5 10l7-7 7 7M5 14l7 7 7-7"/>', '#336791'), 'SIGTERM → exit lifecycle', 'Exact 5-step order from Nest 12.6 <code class="i">app.close()</code>, measured across configs A, B, C, and D.'],
      [iconSvg('<path d="M12 2L4 5v6c0 5 3.5 9.7 8 11 4.5-1.3 8-6 8-11V5l-8-3z"/>', '#2f7d4f'), 'Production lab-booking', '<code class="i">@Public()</code>, <code class="i">@SkipThrottle()</code>, dedicated Redis client, quiet logs, and debugging deploy 502s.'],
    ], 2, { fs: 20 }) +
    box('Measured on real servers', 'Theory lives in Node.js 15.6. Here we build both probes with <code class="i">@nestjs/terminus</code> 12.2 and measure real shutdown timelines on Nest 12.6 (<code class="i">b112</code>).', 'lam'),
  },

  {
    t: 'Everyday analogy: a shop’s door sign',
    body: shopAnalogy() +
      `<p style="font-size:23px;margin:0">If a supplier is late, the shop flips its sign to <b>closed</b> — nobody calls an ambulance. At closing time, the sign flips first, customers already inside finish paying, and only then do the lights go off.</p>` +
      box('Map to containers & load balancers', '<b>Liveness</b> = ambulance check · <b>Readiness</b> = door sign · <b>Graceful shutdown</b> = closing time without kicking paying customers out.', 'lam'),
  },

  {
    t: 'Liveness vs readiness: two different questions',
    body: bang(
      ['Criteria', 'Liveness (/health/live)', 'Readiness (/health/ready)'],
      [
        ['Question asked', 'Is the Node process still alive?', 'Can this replica serve traffic right now?'],
        ['If it fails', 'Platform <b>kills &amp; restarts</b> the container', 'LB / K8s <b>removes it from rotation</b> (no restart)'],
        ['Checks DB / Redis?', '<span class="do">Never</span> — restarts cannot fix a dead DB', '<span class="xanh">Yes</span> — dependencies every request needs'],
        ['During SIGTERM', 'Still 200 while draining', 'Returns <b>503</b> <code class="i">shutting_down</code>'],
        ['Timeout rule', 'Empty check (returns immediately)', 'Every indicator needs <code class="i">.withTimeout(1000)</code>'],
      ],
      { crit: true, co: 20 }
    ) +
    box('Why keep them strictly separate?', 'Mixing liveness and readiness causes <b>restart storms</b> when a database blips; answering readiness badly during deploys causes <b>dropped requests and 502s</b>.', 'do2'),
  },

  {
    t: 'Why liveness must never touch the database',
    body: restartStorm() +
      box('Rule of thumb', '<b>Liveness</b> checks only the process itself (<code class="i">this.health.check([])</code>). <b>Readiness</b> is where PostgreSQL and Redis checks belong.', 'xanh'),
  },

  {
    t: 'Liveness and readiness with @nestjs/terminus',
    body: ts(`@Controller('health')
export class HealthController {
  private readonly redis = new Redis(process.env.REDIS_URL!, { lazyConnect: false });
  constructor(private health: HealthCheckService, private hi: HealthIndicatorService, private db: Db) {}
  @Get('live') @HealthCheck()
  live() { return this.health.check([]); }
  @Get('ready') @HealthCheck()
  ready() {
    const db = this.hi.check('db').attempt(async () => { await this.db.pool.query('SELECT 1'); });
    const redis = this.hi.check('redis').attempt(async () => { await this.redis.ping(); });
    return this.health.check(HAN ? [db.withTimeout(HAN), redis.withTimeout(HAN)] : [db, redis]);
  }
}`, { sm: true, hl: [6, 9, 11] }) +
      term(`GET /health/live  → 200 {"status":"ok","info":{},"error":{},"details":{}}  (66 ms)
GET /health/ready → 200 {"status":"ok","info":{"db":{"responseTime":15,"status":"up"},
  "redis":{"responseTime":1,"status":"up"}},"error":{},"details":{…}}  (19 ms)`, { sm: true }) +
      box('Built with @nestjs/terminus 12.2', '<code class="i">HAN = process.env.TIMEOUT === \'0\' ? undefined : 1000</code> — toggles <code class="i">.withTimeout(1000)</code> for testing.', 'lam'),
  },

  {
    t: 'Trap 1: leaking internals from attempt()',
    body: term(`GET /health/ready → 200 {"status":"ok","info":{"db":{"command":"SELECT","rowCount":1,"oid":null,
  "rows":[{"?column?":1}],"fields":[{"name":"?column?","tableID":0,"columnID":0,
  "dataTypeID":23,…}]}}}  (20 ms)`, { sm: true, hl: [2, 3] }) +
      vsd(
        ts(`this.hi.check('db').attempt(
  () => this.db.pool.query('SELECT 1'),
)`, { sm: true }) +
        `<p style="font-size:19px;margin:8px 0 0">Returns the entire <code class="i">pg</code> result object (<b>fields, parsers, type tables</b>) on a health endpoint — plus Terminus logs a deprecation warning.</p>`,
        ts(`this.hi.check('db').attempt(async () => {
  await this.db.pool.query('SELECT 1');
})`, { sm: true }) +
        `<p style="font-size:19px;margin:8px 0 0">Return <b>nothing</b> from <code class="i">attempt()</code>, or pick explicit safe fields with <code class="i">.withSuccessData()</code>.</p>`,
        '✗ Wrong — implicit return leaks pg object',
        '✓ Right — return void (or use withSuccessData)'
      ) +
      box('Why this happens', 'Whatever <code class="i">attempt()</code> returns is merged into the JSON response — an arrow function without braces returns the <code class="i">pg</code> query promise result.', 'do2'),
  },

  {
    t: 'Trap 2: hanging dependencies & exposed errors',
    body: term(`# Redis paused (docker pause) — WITH .withTimeout(1000):
GET /health/ready → 503 …"error":{"redis":{"message":"timeout of 1000ms exceeded",
  "responseTime":1000,"status":"down"}}…  (1074 ms)
# Redis paused — WITHOUT .withTimeout (TIMEOUT=0):
GET /health/ready → LỖI TimeoutError  (5004 ms)
# PostgreSQL stopped:
GET /health/live  → 200 {"status":"ok","info":{},"error":{},"details":{}}  (80 ms)
GET /health/ready → 503 …"error":{"db":{"message":"connect ECONNREFUSED 127.0.0.1:41601",
  "responseTime":4,"status":"down"}}…  (10 ms)`, { sm: true, hl: [2, 5, 7, 8] }) +
      two(
        box('Always bound every probe', 'A probe that hangs (5004 ms <code class="i">TimeoutError</code>) is worse than a fast 503 (1074 ms): the orchestrator’s timeout decides and probes pile up. When DB dies, <b>live stays 200</b> while <b>ready returns 503</b>.', 'do2'),
        box('Security: internal network only', 'Look at the error: <code class="i">127.0.0.1:41601</code> leaks internal topology. Never expose <code class="i">/health/</code> publicly — Lesson <b>11.5</b> makes nginx return <b>404</b> from outside.', 'lam')
      ),
  },

  {
    t: 'What Nest does between SIGTERM and exit',
    body: layers([
      { t: '1. prepareClose()', s: 'marks HTTP shutting down', mau: '#336791', ben: 'app.close() begins (Nest 12.6)' },
      { t: '2. onModuleDestroy()', s: 'runs on every provider', mau: '#c0392b', ben: 'drain BullMQ — NOT DB/Redis!' },
      { t: '3. beforeApplicationShutdown()', s: 'Terminus grace sleep', mau: '#e08a1e', ben: 'sleeps gracefulShutdownTimeoutMs' },
      { t: '4. dispose()', s: 'WS, microservices, server.close()', mau: '#b85a2b', ben: 'finishes in-flight HTTP requests' },
      { t: '5. onApplicationShutdown()', s: 'HTTP server is closed', mau: '#2f7d4f', ben: '✓ close DB pool & Redis here' },
    ], { bh: 58, gap: 20, fs: 20, mui: ['next', 'next', 'next', 'next'] }) +
      box('Read directly from nest-application-context.js (Nest 12.6)', 'Because step <b>2</b> (<code class="i">onModuleDestroy</code>) runs <i>before</i> step <b>3</b> (grace sleep) and step <b>4</b> (<code class="i">server.close()</code>), closing a DB pool in step 2 breaks live requests.', 'do2'),
  },

  {
    t: 'Measuring shutdown: the b112 experiment',
    body: experimentSetup() +
      ts(`// db.ts — DONG=destroy|shutdown chooses which hook closes pg.Pool
@Injectable()
export class Db implements OnModuleDestroy, OnApplicationShutdown {
  private readonly log = new Logger('Db');
  readonly pool = new pg.Pool({ connectionString: process.env.DATABASE_URL, max: 5 });
  async onModuleDestroy() {
    if (process.env.DONG !== 'destroy') return;
    await this.pool.end(); this.log.log('pool đã đóng (onModuleDestroy)');
  }
  async onApplicationShutdown(sig?: string) {
    if (process.env.DONG === 'destroy') return;
    await this.pool.end(); this.log.log(\`pool đã đóng (onApplicationShutdown \${sig})\`);
  }
}`, { sm: true, hl: [6, 10] }),
  },

  {
    t: 'Measured: Config A (no hooks) vs Config C (grace)',
    body: two(
      term(`t= 354 ms  >>> gửi SIGTERM cho server
t= 363 ms  /cham (t=0) → LỖI UND_ERR_SOCKET
t= 602 ms  ready       → LỖI ECONNREFUSED
t= 602 ms  /phong      → LỖI ECONNREFUSED
t=1202 ms  ready       → LỖI ECONNREFUSED
t=1202 ms  /phong      → LỖI ECONNREFUSED
…
t=4201 ms  /phong      → LỖI ECONNREFUSED
—— server thoát, mã 143
—— log server  (none)`, { sm: true, title: 'Config A — no enableShutdownHooks()', hl: [2] }),
      term(`t= 354 ms  >>> gửi SIGTERM cho server
t= 619 ms  ready  → 503 {"status":"shutting_down"…
t= 620 ms  /phong → 200 {"ok":1}  (20 ms)
t=1804 ms  ready  → 503 {"status":"shutting_down"…
t=1804 ms  /phong → 200 {"ok":1}  (3 ms)
t=2403 ms  /phong → LỖI ECONNREFUSED  (2 ms)
t=2576 ms  /cham  → 200 {"xong":true,…} (2575 ms)
—— server thoát, mã 143
[Nest] LOG Awaiting 1500ms before shutdown
[Nest] LOG [Db] pool đã đóng (onApplicationShutdown)`, { sm: true, title: 'Config C — hooks + grace 1500 ms', hl: [2, 7, 10] })
    ) +
      two(
        box('Config A drops live work', 'Without <code class="i">enableShutdownHooks()</code>, Node exits immediately: in-flight <code class="i">/cham</code> is cut at <b>363 ms</b> with <code class="i">UND_ERR_SOCKET</code>.', 'do2'),
        box('Config C drains cleanly', 'For 1.5 s, <code class="i">/health/ready</code> returns <b>503</b> <code class="i">shutting_down</code> while <code class="i">/phong</code> still gets <b>200</b>; <code class="i">/cham</code> finishes <b>200</b> at 2575 ms, then pool closes.', 'xanh')
      ),
  },

  {
    t: 'Visualizing the shutdown timeline: A vs C vs D',
    body: shutdownTimelines() +
      box('See the difference at a glance', 'Only <b>Config C</b> keeps serving brief trailing requests during the load-balancer drain window while letting slow in-flight requests finish cleanly.', 'xanh'),
  },

  {
    t: 'Trap 3: closing the pool in onModuleDestroy (Config D)',
    body: term(`t= 354 ms  >>> gửi SIGTERM cho server
t= 615 ms  ready  (t=600)  → 503 {"status":"error",…,"message":"Cannot use a pool aft…
t= 617 ms  /phong (t=600)  → 500 {"statusCode":500,"message":"Internal server error"}  (16 ms)
t=1804 ms  /phong (t=1800) → 500 {"statusCode":500,"message":"Internal server error"}  (3 ms)
t=2578 ms  /cham  (t=0)    → 200 {"xong":true,"luc":"2026-11-24T03:24:49.226Z"}  (2577 ms)
—— log server
[Nest] LOG [Db] pool đã đóng (onModuleDestroy)
[Nest] LOG Received termination signal SIGTERM  →  Awaiting 1500ms before shutdown`, { sm: true, title: 'Config D — grace 1500 ms + DONG=destroy', hl: [3, 7] }) +
      vsd(
        `<p style="font-size:20px;margin:0">Close <code class="i">pg.Pool</code> / <code class="i">PrismaService</code> in <code class="i">onModuleDestroy()</code>.</p><p style="font-size:19px;margin:8px 0 0">Runs <b>before</b> Terminus’s grace period and <code class="i">server.close()</code> → every new request for 1.5 s gets <b>HTTP 500</b> (“Cannot use a pool after calling end”). Worse than grace 0!</p>`,
        `<p style="font-size:20px;margin:0">Close DB pools &amp; Redis in <code class="i">onApplicationShutdown()</code>.</p><p style="font-size:19px;margin:8px 0 0">Runs <b>after</b> <code class="i">server.close()</code> finishes all HTTP work. Keep <code class="i">onModuleDestroy()</code> for draining <b>queue workers</b> (BullMQ, 9.1) while DB is still open.</p>`,
        '✗ Wrong — onModuleDestroy',
        '✓ Right — onApplicationShutdown'
      ),
  },

  {
    t: 'All four shutdown configs compared',
    body: bang(
      ['Config', 'Slow request in flight', 'New requests during shutdown', 'Verdict'],
      [
        ['A — no <code class="i">enableShutdownHooks()</code>', '<span class="do">cut: UND_ERR_SOCKET at 363 ms</span>', 'refused immediately', '<span class="do">loses active work</span>'],
        ['B — hooks, grace 0', '<span class="xanh">completes (200 at 2.6 s)</span>', 'refused immediately', 'OK only if LB already stopped'],
        ['C — hooks, <code class="i">gracefulShutdownTimeoutMs: 1500</code>', '<span class="xanh">completes (200 at 2.6 s)</span>', 'served 1.5 s; <code class="i">/ready</code> = 503 <code class="i">shutting_down</code>', '<span class="xanh">what an LB with probes needs</span>'],
        ['D — like C, pool closed in <code class="i">onModuleDestroy</code>', 'completes (held conn)', '<span class="do">500 “Cannot use a pool after calling end”</span>', '<span class="do">worse than B</span>'],
      ],
      { crit: true, co: 18, hl: [2] }
    ) +
      two(
        box('Grace only works with an LB', 'Sleeping 1.5 s helps <b>only</b> if a load balancer or K8s reads <code class="i">/health/ready</code> and stops routing traffic (measured with two LBs in <b>11.5</b>).', 'lam'),
        box('Why exit code 143?', 'Outside a container every run exited <b>143</b> (128 + 15): Nest re-raises <code class="i">SIGTERM</code> after hooks. Pass <code class="i">{ useProcessExit: true }</code> to exit <b>0</b> instead.', '')
      ),
  },

  {
    t: 'In lab-booking: HealthController',
    body: ts(`@Public() @SkipThrottle() @Controller('health')
export class HealthController implements OnApplicationShutdown {
  // new Redis(REDIS_URL, { enableOfflineQueue: false, maxRetriesPerRequest: 1, lazyConnect: true })
  @Get('live') @HealthCheck() live() { return this.health.check([]); }
  @Get('ready') @HealthCheck() ready() {
    return this.health.check([
      this.prismaHi.pingCheck('db', this.db).withTimeout(1000),
      this.hi.check('redis').attempt(async () => {
        if (this.redis.status === 'wait') await this.redis.connect(); await this.redis.ping();
      }).withTimeout(1000),
    ]);
  }
  async onApplicationShutdown() { this.redis.disconnect(); }
}`, { sm: true, hl: [1, 7, 13] }) +
      two(
        box('PrismaHealthIndicator', 'Built-in Terminus indicator checks Prisma via <code class="i">pingCheck(\'db\', this.db)</code> with a 1000 ms timeout.', 'lam'),
        box('Dedicated Redis client', '<code class="i">enableOfflineQueue: false</code> + <code class="i">maxRetriesPerRequest: 1</code> makes a dead Redis fail fast instead of queueing.', 'xanh')
      ),
  },

  {
    t: 'In lab-booking: HealthModule & production traps',
    body: ts(`@Module({
  imports: [TerminusModule.forRootAsync({
    inject: [ConfigService],
    useFactory: (c: ConfigService<Env, true>) => ({
      gracefulShutdownTimeoutMs: c.get('SHUTDOWN_GRACE_MS', { infer: true }), logger: true,
    }),
  })],
  controllers: [HealthController], providers: [TatEm], exports: [TatEm],
})
export class HealthModule {}`, { sm: true, hl: [5] }) +
      icards([
        [iconSvg('<rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 7.6-1.5"/>', '#336791', 38), '@Public()', 'Global JWT guard (7.x) otherwise answers <b>401</b> to the load balancer.'],
        [iconSvg('<path d="M13 2L3 14h7l-1 8 10-12h-7l1-8z"/>', '#c0392b', 38), '@SkipThrottle()', '2 probes/sec exhausts 100 req/min — tests fail with <b>429</b> without it.'],
        [iconSvg('<path d="M3 7h18M3 12h12M3 17h8"/><line x1="17" y1="14" x2="21" y2="18"/><line x1="21" y1="14" x2="17" y2="18"/>', '#e08a1e', 38), 'autoLogging.ignore', 'Ignore <code class="i">/health</code> in HTTP logs so probes do not flood production logs.'],
        [iconSvg('<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>', '#2f7d4f', 38), 'SHUTDOWN_GRACE_MS', 'Validated in env schema: <b>0</b> in dev &amp; tests, <b>5–10 s</b> behind an LB in prod.'],
      ], 2, { fs: 18 }),
  },

  {
    t: 'On the job: “random 502s during every deploy”',
    body: deploy502Diagram() +
      box('How to get a production fix approved fast', 'Before touching the load balancer, check those <b>3 items</b>. Then reproduce with a slow endpoint (<code class="i">/cham?ms=2500</code>) and a millisecond timeline — measured proof gets fixes approved immediately.', 'xanh'),
  },

  {
    t: 'Exercise: 3 real production scenarios',
    body: steps([
      '<b>External SMS in readiness:</b> Readiness checks DB, Redis, and an SMS vendor. SMS is down for 1 h — what happens to your API, and how do you fix it?',
      '<b>Kubernetes rolling deploy:</b> K8s sends <code class="i">SIGTERM</code> and removes pod endpoints at the same time (takes seconds to propagate). Which config (A–D) and how large a grace?',
      '<b>Prisma disconnect hook:</b> Why is <code class="i">PrismaService.$disconnect()</code> in <code class="i">onApplicationShutdown</code> and not <code class="i">onModuleDestroy</code>?',
    ]) +
      box('Answers',
        '<div style="font-size:19px;line-height:1.4"><b>1)</b> Every replica reports not-ready → LB has zero backends → whole API is down for 1 h. Check only what <i>every</i> request needs (DB, Redis); degrade SMS via BullMQ retry (9.1) or Terminus 12 <code class="i">degraded</code> (HTTP 200).<br>' +
        '<b>2)</b> <b>Config C</b> with <b>5–10 s</b> grace (&gt; propagation + probe interval) and <code class="i">terminationGracePeriodSeconds</code> / <code class="i">stop_grace_period</code> &gt; grace + slowest request, else SIGKILL hits first.<br>' +
        '<b>3)</b> Config D proved <code class="i">onModuleDestroy</code> runs before grace &amp; HTTP close → 500s; <code class="i">onApplicationShutdown</code> runs after HTTP closes.</div>', 'xanh'),
  },

  {
    t: 'Check yourself — interview questions',
    giua: true,
    body: `<ol style="font-size:23px">
  <li><b>Liveness vs readiness?</b> What question does each answer, and what does the platform do on failure?</li>
  <li><b>What does ${c('enableShutdownHooks()')} do</b> — and what happens without it?</li>
  <li><b>Why can’t a health check ignore a slow database</b> (missing timeout)?</li>
  <li><b>Where do you close DB/Redis connections</b> vs where do you drain queue workers?</li>
</ol>` +
      box('Model answers',
        '<b>1)</b> <b>Liveness</b> = keep or restart process (no dependencies). <b>Readiness</b> = route traffic or not (DB/Redis).<br>' +
        '<b>2)</b> Listens for SIGTERM/SIGINT, runs <code class="i">app.close()</code> hooks in order, then re-raises the signal. Without it Node dies immediately and cuts in-flight requests.<br>' +
        '<b>3)</b> Every indicator needs <code class="i">.withTimeout()</code>; otherwise the check hangs with the dependency and probes pile up.<br>' +
        '<b>4)</b> Close DB/Redis in <code class="i">onApplicationShutdown</code> (after HTTP stops); drain BullMQ queue workers in <code class="i">onModuleDestroy</code> (9.1).', 'xanh'),
  },

  {
    t: 'Key terms & summary',
    body: bang(
      ['Term', 'Meaning'],
      [
        ['Liveness', '“Keep or restart?” — process-only check, <b>no dependencies</b>.'],
        ['Readiness', '“Send traffic or not?” — checks what every request needs, each with <code class="i">.withTimeout()</code>.'],
        ['Graceful shutdown', 'Stop taking new work, finish work in flight, then release pools &amp; clients.'],
        ['Grace period', 'Time the app keeps serving after <code class="i">SIGTERM</code> while <code class="i">/ready</code> returns 503 <code class="i">shutting_down</code>.'],
        ['Restart storm', 'Replicas restarted in a loop because liveness checked a dependency restarts cannot fix.'],
      ],
      { crit: true, co: 18 }
    ) +
      two(
        box('Takeaways', '• <code class="i">attempt()</code> returns <b>nothing</b> (no raw <code class="i">pg</code> leak)<br>• Order: <code class="i">onModuleDestroy</code> → <code class="i">beforeApplicationShutdown</code> (grace) → HTTP close → <code class="i">onApplicationShutdown</code> (close pools)<br>• In <code class="i">lab-booking</code>: <code class="i">@Public()</code> <code class="i">@SkipThrottle()</code>, quiet logs', 'xanh'),
        box('Connected lessons', '• <b>NestJS 2.4</b>: lifecycle hooks · <b>9.1</b>: BullMQ drain<br>• <b>Docker 9.3</b>: Compose healthcheck · <b>11.1</b>: exec CMD<br>• <b>Next — 11.5</b>: Nginx returns 404 for <code class="i">/health/</code> &amp; measures LB drain', 'lam')
      ),
  },
]);
