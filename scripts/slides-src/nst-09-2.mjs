/**
 * nst-09-2 — NestJS · Chapter 9 · Lesson 9.2 "Scheduling with @nestjs/schedule: cron, intervals, and running once across replicas".
 * Source: ngu-canh/bai-web.html (real runs on Node 22 · Nest 12 · Redis · BullMQ).
 */
import { lamDeck, ts, js, term, runTs, bang, two, cot, box, steps, icards, iconSvg, vsd, c } from './_nst-chung.mjs';

export const deck = {
  key: 'nst-09-2',
  code: 'NEST 9.2',
  title: 'Scheduled work: cron, intervals & running once',
  sub: '@Cron · @Interval · @Timeout · Redis lock · BullMQ Job Scheduler',
};

/* SVG 1 — Everyday analogy: one alarm, three devices. */
const alarmSvg = () => `<svg viewBox="0 0 1110 265" width="1110" height="265" font-family="Arial">
  <defs><marker id="ar1" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#c0392b"/></marker></defs>
  <text x="385" y="24" text-anchor="middle" font-size="18" font-weight="700" fill="#555">No device knows about the others</text>

  <!-- Phone -->
  <rect x="30" y="42" width="210" height="172" rx="14" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <rect x="109" y="56" width="52" height="72" rx="8" fill="#fff" stroke="#336791" stroke-width="2.5"/>
  <line x1="126" y1="118" x2="144" y2="118" stroke="#336791" stroke-width="2.5" stroke-linecap="round"/>
  <path d="M98,74 Q90,92 98,110 M172,74 Q180,92 172,110" fill="none" stroke="#c0392b" stroke-width="2.5" stroke-linecap="round"/>
  <text x="135" y="156" text-anchor="middle" font-size="21" font-weight="800" fill="#245077">Phone</text>
  <text x="135" y="181" text-anchor="middle" font-size="17" fill="#c0392b" font-weight="700">07:00 alarm!</text>
  <text x="135" y="203" text-anchor="middle" font-size="16" fill="#666">Replica #1</text>

  <!-- Tablet -->
  <rect x="280" y="42" width="210" height="172" rx="14" fill="#fff7ef" stroke="#e08a1e" stroke-width="2.5"/>
  <rect x="342" y="60" width="86" height="64" rx="8" fill="#fff" stroke="#e08a1e" stroke-width="2.5"/>
  <circle cx="385" cy="116" r="3" fill="#e08a1e"/>
  <path d="M330,74 Q322,92 330,110 M440,74 Q448,92 440,110" fill="none" stroke="#c0392b" stroke-width="2.5" stroke-linecap="round"/>
  <text x="385" y="156" text-anchor="middle" font-size="21" font-weight="800" fill="#b85a2b">Tablet</text>
  <text x="385" y="181" text-anchor="middle" font-size="17" fill="#c0392b" font-weight="700">07:00 alarm!</text>
  <text x="385" y="203" text-anchor="middle" font-size="16" fill="#666">Replica #2</text>

  <!-- Watch -->
  <rect x="530" y="42" width="210" height="172" rx="14" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <rect x="623" y="54" width="24" height="14" rx="3" fill="#2f7d4f" opacity=".4"/>
  <rect x="623" y="116" width="24" height="14" rx="3" fill="#2f7d4f" opacity=".4"/>
  <rect x="611" y="68" width="48" height="48" rx="11" fill="#fff" stroke="#2f7d4f" stroke-width="2.5"/>
  <path d="M598,74 Q590,92 598,110 M672,74 Q680,92 672,110" fill="none" stroke="#c0392b" stroke-width="2.5" stroke-linecap="round"/>
  <text x="635" y="156" text-anchor="middle" font-size="21" font-weight="800" fill="#1f6b40">Watch</text>
  <text x="635" y="181" text-anchor="middle" font-size="17" fill="#c0392b" font-weight="700">07:00 alarm!</text>
  <text x="635" y="203" text-anchor="middle" font-size="16" fill="#666">Replica #3</text>

  <!-- Arrow to outcome -->
  <line x1="744" y1="128" x2="806" y2="128" stroke="#c0392b" stroke-width="4" marker-end="url(#ar1)"/>

  <!-- Result -->
  <rect x="814" y="46" width="280" height="164" rx="14" fill="#fdf0ee" stroke="#c0392b" stroke-width="3"/>
  <text x="954" y="88" text-anchor="middle" font-size="23" font-weight="800" fill="#a52a1d">3 doses taken!</text>
  <text x="954" y="124" text-anchor="middle" font-size="18" fill="#404040">3 daily reports sent</text>
  <text x="954" y="152" text-anchor="middle" font-size="18" fill="#404040">3 monthly charges</text>
  <text x="954" y="180" text-anchor="middle" font-size="18" fill="#404040">3 duplicate exports</text>

  <text x="555" y="250" text-anchor="middle" font-size="18" font-weight="700" fill="#404040">Each device is right on its own — without coordination, N replicas run every job N times.</text>
</svg>`;

/* SVG 2 — 6-field cron anatomy. */
const cronFieldsSvg = () => {
  const fields = [
    ['*/2', 'second', '0–59 (6-field)', '#e08a1e', '#fff7ef'],
    ['*', 'minute', '0–59', '#336791', '#eef4fa'],
    ['*', 'hour', '0–23', '#336791', '#eef4fa'],
    ['*', 'day of month', '1–31', '#336791', '#eef4fa'],
    ['*', 'month', '1–12', '#336791', '#eef4fa'],
    ['*', 'day of week', '0–7', '#336791', '#eef4fa'],
  ];
  let s = `<svg viewBox="0 0 1110 140" width="1110" height="140" font-family="Arial">`;
  fields.forEach(([val, name, rng, stroke, fill], i) => {
    const x = 16 + i * 182, cx = x + 82;
    s += `<rect x="${x}" y="8" width="164" height="98" rx="10" fill="${fill}" stroke="${stroke}" stroke-width="${i === 0 ? 3 : 2}"/>`;
    s += `<text x="${cx}" y="44" text-anchor="middle" font-family="Menlo,monospace" font-size="26" font-weight="800" fill="${stroke}">${val}</text>`;
    s += `<text x="${cx}" y="72" text-anchor="middle" font-size="17" font-weight="700" fill="#262626">${name}</text>`;
    s += `<text x="${cx}" y="95" text-anchor="middle" font-size="16" fill="#666">${rng}</text>`;
  });
  s += `<text x="555" y="132" text-anchor="middle" font-size="16" font-weight="700" fill="#555">5-field cron omits seconds and starts at minute · Prefer CronExpression.EVERY_5_MINUTES to avoid typos</text>`;
  return s + '</svg>';
};

/* SVG 3 — 3 replicas => 3 runs per tick. */
const threePodsSvg = () => `<svg viewBox="0 0 1110 190" width="1110" height="190" font-family="Arial">
  <defs><marker id="ar3" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#c0392b"/></marker>
  <marker id="ar3b" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#e08a1e"/></marker></defs>
  <rect x="8" y="48" width="182" height="94" rx="12" fill="#fff7ef" stroke="#e08a1e" stroke-width="2.5"/>
  <text x="99" y="88" text-anchor="middle" font-size="20" font-weight="800" fill="#b85a2b">Tick t = 54</text>
  <text x="99" y="116" text-anchor="middle" font-size="16" fill="#555">every 2 sec</text>

  <line x1="192" y1="78" x2="268" y2="34" stroke="#e08a1e" stroke-width="2.5" marker-end="url(#ar3b)"/>
  <line x1="192" y1="95" x2="268" y2="95" stroke="#e08a1e" stroke-width="2.5" marker-end="url(#ar3b)"/>
  <line x1="192" y1="112" x2="268" y2="156" stroke="#e08a1e" stroke-width="2.5" marker-end="url(#ar3b)"/>

  <rect x="274" y="8" width="330" height="50" rx="10" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <text x="439" y="39" text-anchor="middle" font-size="16" font-weight="700" fill="#245077">Replica 1 · :41921 (PID 4051716)</text>
  <rect x="274" y="70" width="330" height="50" rx="10" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <text x="439" y="101" text-anchor="middle" font-size="16" font-weight="700" fill="#245077">Replica 2 · :41922 (PID 4051718)</text>
  <rect x="274" y="132" width="330" height="50" rx="10" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <text x="439" y="163" text-anchor="middle" font-size="16" font-weight="700" fill="#245077">Replica 3 · :41923</text>

  <line x1="606" y1="33" x2="722" y2="74" stroke="#c0392b" stroke-width="2.5" marker-end="url(#ar3)"/>
  <line x1="606" y1="95" x2="722" y2="95" stroke="#c0392b" stroke-width="2.5" marker-end="url(#ar3)"/>
  <line x1="606" y1="157" x2="722" y2="116" stroke="#c0392b" stroke-width="2.5" marker-end="url(#ar3)"/>
  <text x="664" y="34" text-anchor="middle" font-size="16" font-weight="700" fill="#c0392b">donDep()</text>

  <rect x="730" y="24" width="370" height="142" rx="12" fill="#fdf0ee" stroke="#c0392b" stroke-width="3"/>
  <text x="915" y="60" text-anchor="middle" font-size="20" font-weight="800" fill="#a52a1d">Shared Redis / DB / Email</text>
  <text x="915" y="98" text-anchor="middle" font-family="Menlo,monospace" font-size="19" font-weight="800" fill="#c0392b">nst:lan:1795484754 → 3</text>
  <text x="915" y="134" text-anchor="middle" font-size="17" fill="#555">concurrent runs: 3 at once</text>
</svg>`;

/* SVG 4 — Fix 1: Redis atomic lock per tick. */
const redisLockSvg = () => `<svg viewBox="0 0 1110 176" width="1110" height="176" font-family="Arial">
  <defs><marker id="ar4g" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#2f7d4f"/></marker>
  <marker id="ar4b" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#336791"/></marker>
  <marker id="ar4m" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#888"/></marker></defs>

  <rect x="8" y="8" width="218" height="44" rx="9" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <text x="117" y="36" text-anchor="middle" font-size="16" font-weight="700" fill="#245077">Replica 1 (#4074562)</text>
  <rect x="8" y="66" width="218" height="44" rx="9" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <text x="117" y="94" text-anchor="middle" font-size="16" font-weight="700" fill="#245077">Replica 2 (#4074567)</text>
  <rect x="8" y="124" width="218" height="44" rx="9" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <text x="117" y="152" text-anchor="middle" font-size="16" font-weight="700" fill="#245077">Replica 3 (#4074573)</text>

  <line x1="228" y1="30" x2="328" y2="66" stroke="#336791" stroke-width="2.5" marker-end="url(#ar4b)"/>
  <line x1="228" y1="88" x2="328" y2="88" stroke="#336791" stroke-width="2.5" marker-end="url(#ar4b)"/>
  <line x1="228" y1="146" x2="328" y2="110" stroke="#336791" stroke-width="2.5" marker-end="url(#ar4b)"/>
  <text x="278" y="28" text-anchor="middle" font-size="16" font-weight="700" fill="#336791">SET NX</text>

  <rect x="336" y="18" width="414" height="140" rx="12" fill="#fff7ef" stroke="#e08a1e" stroke-width="3"/>
  <text x="543" y="48" text-anchor="middle" font-size="19" font-weight="800" fill="#b85a2b">Redis · atomic SET NX PX</text>
  <text x="543" y="80" text-anchor="middle" font-family="Menlo,monospace" font-size="18" font-weight="700" fill="#262626">nst:khoa:don-dep:62</text>
  <text x="543" y="108" text-anchor="middle" font-size="16" fill="#555">value = PID · TTL = 60,000 ms</text>
  <text x="543" y="138" text-anchor="middle" font-size="16" font-weight="700" fill="#1f6b40">Only the first caller wins the key</text>

  <line x1="752" y1="62" x2="824" y2="30" stroke="#2f7d4f" stroke-width="3" marker-end="url(#ar4g)"/>
  <line x1="752" y1="88" x2="824" y2="88" stroke="#888" stroke-width="2.5" stroke-dasharray="6 4" marker-end="url(#ar4m)"/>
  <line x1="752" y1="114" x2="824" y2="146" stroke="#888" stroke-width="2.5" stroke-dasharray="6 4" marker-end="url(#ar4m)"/>

  <rect x="832" y="8" width="270" height="44" rx="9" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="967" y="36" text-anchor="middle" font-size="16" font-weight="800" fill="#1f6b40">OK → runs donDep() (1×)</text>
  <rect x="832" y="66" width="270" height="44" rx="9" fill="#f5f5f5" stroke="#999" stroke-width="2"/>
  <text x="967" y="94" text-anchor="middle" font-size="16" fill="#666">nil → returns early</text>
  <rect x="832" y="124" width="270" height="44" rx="9" fill="#f5f5f5" stroke="#999" stroke-width="2"/>
  <text x="967" y="152" text-anchor="middle" font-size="16" fill="#666">nil → returns early</text>
</svg>`;

/* SVG 5 — Fix 2: BullMQ Job Scheduler architecture. */
const bullmqSchedSvg = () => `<svg viewBox="0 0 1110 166" width="1110" height="166" font-family="Arial">
  <defs><marker id="ar5o" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#b85a2b"/></marker>
  <marker id="ar5g" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#2f7d4f"/></marker></defs>

  <rect x="8" y="8" width="184" height="40" rx="9" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <text x="100" y="34" text-anchor="middle" font-size="17" font-weight="700" fill="#245077">App Pod 1</text>
  <rect x="8" y="63" width="184" height="40" rx="9" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <text x="100" y="89" text-anchor="middle" font-size="17" font-weight="700" fill="#245077">App Pod 2</text>
  <rect x="8" y="118" width="184" height="40" rx="9" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <text x="100" y="144" text-anchor="middle" font-size="17" font-weight="700" fill="#245077">App Pod 3</text>

  <line x1="194" y1="28" x2="296" y2="62" stroke="#b85a2b" stroke-width="2.5" marker-end="url(#ar5o)"/>
  <line x1="194" y1="83" x2="296" y2="83" stroke="#b85a2b" stroke-width="2.5" marker-end="url(#ar5o)"/>
  <line x1="194" y1="138" x2="296" y2="104" stroke="#b85a2b" stroke-width="2.5" marker-end="url(#ar5o)"/>
  <text x="245" y="28" text-anchor="middle" font-size="16" font-weight="700" fill="#b85a2b">upsert</text>

  <rect x="304" y="8" width="416" height="150" rx="12" fill="#fff7ef" stroke="#e08a1e" stroke-width="3"/>
  <text x="512" y="36" text-anchor="middle" font-size="19" font-weight="800" fill="#b85a2b">Redis · ONE Job Scheduler</text>
  <text x="512" y="62" text-anchor="middle" font-family="Menlo,monospace" font-size="17" font-weight="700" fill="#404040">bull:bao-tri:repeat:don-dep</text>
  <rect x="326" y="78" width="372" height="66" rx="9" fill="#fff" stroke="#336791" stroke-width="2"/>
  <text x="512" y="104" text-anchor="middle" font-size="16" font-weight="700" fill="#245077">Each tick emits ONE queued job:</text>
  <text x="512" y="130" text-anchor="middle" font-family="Menlo,monospace" font-size="16" font-weight="700" fill="#1f6b40">repeat:don-dep:1795484852000</text>

  <line x1="722" y1="83" x2="794" y2="83" stroke="#2f7d4f" stroke-width="3.5" marker-end="url(#ar5g)"/>
  <text x="758" y="71" text-anchor="middle" font-size="16" font-weight="800" fill="#1f6b40">1 job</text>

  <rect x="802" y="8" width="300" height="150" rx="12" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="3"/>
  <text x="952" y="40" text-anchor="middle" font-size="20" font-weight="800" fill="#1f6b40">Worker Pool</text>
  <text x="952" y="70" text-anchor="middle" font-family="Menlo,monospace" font-size="17" font-weight="700" fill="#262626">BaoTriProcessor</text>
  <text x="952" y="102" text-anchor="middle" font-size="16" fill="#404040">1 worker claims each tick</text>
  <text x="952" y="132" text-anchor="middle" font-size="16" font-weight="700" fill="#1f6b40">retries · history · failed list</text>
</svg>`;

/* SVG 6 — Slow run (4.5 s) vs 2 s cron interval: default overlap vs waitForCompletion. */
const overlapSvg = () => `<svg viewBox="0 0 1110 214" width="1110" height="214" font-family="Arial">
  <!-- Vertical tick grid lines (0s, 2s, 4s, 6s, 8s) -->
  <line x1="220" y1="10" x2="220" y2="190" stroke="#d8d8d8" stroke-width="1.5" stroke-dasharray="5 4"/>
  <line x1="410" y1="10" x2="410" y2="190" stroke="#d8d8d8" stroke-width="1.5" stroke-dasharray="5 4"/>
  <line x1="600" y1="10" x2="600" y2="190" stroke="#d8d8d8" stroke-width="1.5" stroke-dasharray="5 4"/>
  <line x1="790" y1="10" x2="790" y2="190" stroke="#d8d8d8" stroke-width="1.5" stroke-dasharray="5 4"/>
  <line x1="980" y1="10" x2="980" y2="190" stroke="#d8d8d8" stroke-width="1.5" stroke-dasharray="5 4"/>

  <!-- Top lane: Default -->
  <text x="8" y="44" font-size="18" font-weight="800" fill="#a52a1d">Default</text>
  <text x="8" y="68" font-size="16" fill="#666">(overlap ON)</text>

  <rect x="220" y="12" width="427" height="26" rx="6" fill="#fdf0ee" stroke="#c0392b" stroke-width="2"/>
  <text x="433" y="31" text-anchor="middle" font-size="16" font-weight="700" fill="#a52a1d">tick 78 (4.5 s) · active: 1</text>

  <rect x="410" y="43" width="427" height="26" rx="6" fill="#fadbd8" stroke="#c0392b" stroke-width="2"/>
  <text x="623" y="62" text-anchor="middle" font-size="16" font-weight="700" fill="#a52a1d">tick 80 (4.5 s) · active: 2</text>

  <rect x="600" y="74" width="427" height="26" rx="6" fill="#f5b7b1" stroke="#c0392b" stroke-width="2.5"/>
  <text x="813" y="93" text-anchor="middle" font-size="16" font-weight="800" fill="#922b21">tick 82 (4.5 s) · active: 3!</text>

  <line x1="8" y1="112" x2="1095" y2="112" stroke="#e0e0e0" stroke-width="1.5"/>

  <!-- Bottom lane: waitForCompletion: true -->
  <text x="8" y="144" font-size="17" font-weight="800" fill="#1f6b40">waitForCompletion</text>
  <text x="8" y="168" font-size="16" fill="#1f6b40" font-weight="700">: true</text>

  <rect x="220" y="128" width="427" height="30" rx="6" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="433" y="149" text-anchor="middle" font-size="16" font-weight="800" fill="#1f6b40">tick 88 (4.5 s) · active: 1</text>

  <text x="410" y="180" text-anchor="middle" font-size="16" font-weight="700" fill="#b85a2b">2 s skipped ✕</text>
  <text x="600" y="180" text-anchor="middle" font-size="16" font-weight="700" fill="#b85a2b">4 s skipped ✕</text>

  <rect x="790" y="128" width="300" height="30" rx="6" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="940" y="149" text-anchor="middle" font-size="16" font-weight="800" fill="#1f6b40">next run at 6 s · active: 1</text>

  <!-- Time labels -->
  <text x="220" y="208" text-anchor="middle" font-size="16" font-weight="700" fill="#555">0 s</text>
  <text x="410" y="208" text-anchor="middle" font-size="16" font-weight="700" fill="#555">2 s</text>
  <text x="600" y="208" text-anchor="middle" font-size="16" font-weight="700" fill="#555">4 s</text>
  <text x="790" y="208" text-anchor="middle" font-size="16" font-weight="700" fill="#555">6 s</text>
  <text x="980" y="208" text-anchor="middle" font-size="16" font-weight="700" fill="#555">8 s</text>
</svg>`;

/* SVG 7 — Windows Azure leap-day incident (29 Feb 2012). */
const azureSvg = () => `<svg viewBox="0 0 1110 205" width="1110" height="205" font-family="Arial">
  <defs><marker id="ar7" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#b85a2b"/></marker></defs>

  <rect x="10" y="18" width="330" height="172" rx="12" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <rect x="10" y="18" width="330" height="40" rx="12" fill="#336791"/>
  <text x="175" y="45" text-anchor="middle" font-size="17" font-weight="800" fill="#fff">29 Feb 2012 · 00:00 UTC</text>
  <text x="175" y="90" text-anchor="middle" font-size="19" font-weight="800" fill="#245077">Azure guest agent</text>
  <text x="175" y="118" text-anchor="middle" font-size="17" fill="#404040">creates transfer cert valid</text>
  <text x="175" y="144" text-anchor="middle" font-size="17" font-weight="700" fill="#245077">“one year from today”</text>
  <text x="175" y="174" text-anchor="middle" font-size="16" fill="#666">(4:00 pm PST on Feb 28)</text>

  <line x1="344" y1="104" x2="384" y2="104" stroke="#b85a2b" stroke-width="3.5" marker-end="url(#ar7)"/>

  <rect x="390" y="18" width="330" height="172" rx="12" fill="#fdf0ee" stroke="#c0392b" stroke-width="3"/>
  <rect x="390" y="18" width="330" height="40" rx="12" fill="#c0392b"/>
  <text x="555" y="45" text-anchor="middle" font-size="17" font-weight="800" fill="#fff">29 Feb 2013 — INVALID!</text>
  <text x="555" y="90" text-anchor="middle" font-size="20" font-weight="800" fill="#a52a1d">Date does not exist</text>
  <text x="555" y="122" text-anchor="middle" font-size="17" fill="#404040">Certificate creation fails</text>
  <text x="555" y="150" text-anchor="middle" font-size="17" font-weight="700" fill="#a52a1d">New VMs cannot initialise</text>

  <line x1="724" y1="104" x2="764" y2="104" stroke="#b85a2b" stroke-width="3.5" marker-end="url(#ar7)"/>

  <rect x="770" y="18" width="330" height="172" rx="12" fill="#fff7ef" stroke="#e08a1e" stroke-width="2.5"/>
  <rect x="770" y="18" width="330" height="40" rx="12" fill="#e08a1e"/>
  <text x="935" y="45" text-anchor="middle" font-size="17" font-weight="800" fill="#fff">05:23 PST · 13+ hours later</text>
  <text x="935" y="90" text-anchor="middle" font-size="19" font-weight="800" fill="#b85a2b">Service management</text>
  <text x="935" y="118" text-anchor="middle" font-size="19" font-weight="800" fill="#b85a2b">restored for most users</text>
  <text x="935" y="154" text-anchor="middle" font-size="16" fill="#555">Root cause: untested leap day</text>
</svg>`;

/* Small line icons for icards. */
const icoRetry = iconSvg('<path d="M3 12a9 9 0 1 0 3-6.7L3 8"/><path d="M3 3v5h5"/>', '#2f7d4f', 40);
const icoList  = iconSvg('<path d="M8 6h13M8 12h13M8 18h13M3 6h.01M3 12h.01M3 18h.01"/>', '#336791', 40);
const icoCpu   = iconSvg('<rect x="5" y="5" width="14" height="14" rx="2"/><path d="M9 9h6v6H9zM9 1v4M15 1v4M9 19v4M15 19v4M1 9h4M1 15h4M19 9h4M19 15h4"/>', '#b85a2b', 40);

export const slides = lamDeck({ chuong: 'Chapter 9 — Work outside the request', bai: '9.2' }, [
  /* 1. Cover */
  {
    cover: true,
    t: 'Scheduled work:<br>easy to write, easy to<br>run three times',
    sub: '@nestjs/schedule: @Cron, @Interval, @Timeout —<br>and running once across replicas.',
  },

  /* 2. Learning goals */
  {
    t: 'What you will get from this lesson',
    giua: true,
    body: `
<p style="margin:0">Every backend needs work nobody clicks — expiring <b>PENDING</b> bookings, clearing old refresh tokens, emailing a 7 am report. In production, multiple replicas turn one decorator into three runs:</p>
${steps([
  `Wire background timers with ${c('@Cron')}, ${c('@Interval')}, ${c('@Timeout')} and inspect them via ${c('SchedulerRegistry')}`,
  `Measure why <b>N replicas ⇒ N runs per tick</b> on 3 live NestJS processes`,
  `Run each tick <b>exactly once</b>: a <b>Redis lock per tick</b> vs a <b>BullMQ Job Scheduler</b>`,
  `Avoid three production traps: <b>overlapping slow runs</b>, <b>silent cron errors</b>, and <b>UTC container time zones</b>`,
  `Defend against calendar edge bugs (<b>Windows Azure, 29 Feb 2012</b>) and build a cron that fails safely`,
])}
${two(
  box('Foundations to revisit', 'Scheduling concepts in <b>Node.js 13.4</b> · Redis atomic locks in <b>Node.js 12.4</b> · BullMQ workers in <b>NestJS 9.1</b>.', 'lam'),
  box('Live measurements in this deck', 'Every log, Redis counter, and key comes from real runs on <b>Node 22 · NestJS 12 · Redis · BullMQ</b>.', 'xanh'),
)}`,
  },

  /* 3. Everyday analogy */
  {
    t: 'Everyday analogy: one alarm, three devices',
    body: `
${alarmSvg()}
<p style="font-size:23px;margin:0">Set the same “take medicine” alarm on your phone, tablet, and watch, and you may take <b>three doses</b>. App replicas behind a load balancer are those three devices.</p>
${two(
  box('Work nobody clicks', 'Expire <b>PENDING</b> bookings past start time, delete old refresh tokens, email a 7 am daily report.', 'lam'),
  box('The replica surprise', `${c('@nestjs/schedule')} turns that into one decorator — running in <b>every</b> process that loads it.`, 'do2'),
)}`,
  },

  /* 4. Three decorators & cron syntax */
  {
    t: 'Three decorators & six-field cron syntax',
    body: `
${bang(['Decorator', 'When it runs', 'Demo usage', 'Watch out'], [
  [c('@Cron(pattern, opts)'), 'On matching calendar ticks', `${c("@Cron('*/2 * * * * *',")}<br>${c("{ name: 'don-dep' })")}`, 'Runs on every replica; set timeZone'],
  [c('@Interval(name, ms)'), 'Every N milliseconds', c("@Interval('nhip', 5000)"), 'In-process timer only'],
  [c('@Timeout(name?, ms)'), 'Once after N ms on startup', c('@Timeout(1000)'), 'Unnamed ⇒ random UUID in registry'],
], { co: 19, crit: true })}
${cronFieldsSvg()}
${box('Testing tip', `Import ${c('ScheduleModule.forRoot()')} once; omit it from test modules to keep crons quiet during tests.`, 'xanh')}`,
  },

  /* 5. Demo service code */
  {
    t: 'The demo service: DonDepService',
    body: `
${ts(`@Injectable()
export class DonDepService implements OnApplicationShutdown {
  private log = new Logger(\`DonDep#\${process.pid}\`);
  readonly r = new Redis(process.env.REDIS_URL!);
  @Cron('*/2 * * * * *', { name: 'don-dep', waitForCompletion: !!process.env.WAIT })
  async donDep() {
    const tick = Math.floor(Date.now() / 2000) * 2;        // even second of this tick
    const dang = await this.r.incr('nst:dang-chay');
    this.log.log(\`lượt \${tick % 100}: bắt đầu (đang chạy cùng lúc: \${dang})\`);
    if (process.env.NEM) throw new Error('DB mất kết nối');
    await new Promise((ok) => setTimeout(ok, VIEC_MS));
    await this.r.decr('nst:dang-chay'); await this.r.incr(\`nst:lan:\${tick}\`);
  }
}`, { sm: true, hl: [5, 8, 12] })}
${two(
  box('Also in DonDepService', `${c("@Interval('nhip', 5000)")} logs every 5 s · ${c('@Timeout(1000)')} runs once after boot · ${c('onApplicationShutdown()')} quits Redis.`, 'lam'),
  box('What we measure', `Redis tracks ${c('nst:dang-chay')} (concurrent runs) and ${c('nst:lan:<tick>')} (runs per tick) so we observe real behavior.`, ''),
)}`,
  },

  /* 6. Controlling jobs at runtime: SchedulerRegistry */
  {
    t: 'Controlling jobs at runtime: SchedulerRegistry',
    body: `
${runTs(`@Controller('lich')
export class LichController {
  constructor(private readonly reg: SchedulerRegistry) {}
  @Get() ds() {
    const cron = [...this.reg.getCronJobs()].map(([ten, j]) =>
      ({ ten, chay: j.isActive, lanToi: j.nextDate().toISO() }));
    return { cron, interval: this.reg.getIntervals(), timeout: this.reg.getTimeouts() };
  }
  @Delete(':ten') dung(@Param('ten') t: string) { this.reg.getCronJob(t).stop(); return { daDung: t }; }
}`, `$ curl -s localhost:41921/lich | jq -c
{"cron":[{"ten":"don-dep","chay":true,"lanToi":"2026-11-24T08:45:42.000+07:00"}],
 "interval":["nhip"],"timeout":["7d33b231-60c8-475a-b0ac-b76da49a6839"]}
[Nest] LOG [DonDep#4007731] timeout 1 s: chạy đúng một lần sau khởi động`, { hl: [5, 9], hlOut: [3] })}
${box('Name every job you might touch', `${c('SchedulerRegistry')} lists jobs, reads ${c('nextDate()')}, and stops or adds jobs live. Unnamed ${c('@Timeout')} gets a random UUID — always pass a name.`, 'lam')}`,
  },

  /* 7. Three replicas => three runs per tick */
  {
    t: 'Three replicas ⇒ three runs per tick',
    body: `
${threePodsSvg()}
${two(
  term(`# số lần chạy của từng lượt (khoá = mốc giây)
nst:lan:1795484754 → 3
nst:lan:1795484756 → 3
nst:lan:1795484758 → 3
nst:lan:1795484760 → 3
[DonDep#4051716] lượt 54: bắt đầu (đang chạy cùng lúc: 3)
[DonDep#4051718] lượt 54: bắt đầu (đang chạy cùng lúc: 2)
[DonDep#4051718] lượt 60: bắt đầu (đang chạy cùng lúc: 3)`, { sm: true, hl: [2, 6, 8] }),
  cot(
    box('Harmless when idempotent', 'Expiring old PENDING bookings runs an <b>UPDATE</b> — running it 3× leaves the same rows expired.', 'xanh'),
    box('Dangerous when not idempotent', 'Daily 7 am report, monthly billing, or ministry export ⇒ <b>3 reports, 3 charges, 3 exports</b>.', 'do2'),
  ),
  'r64',
)}`,
  },

  /* 8. Fix 1 — Redis lock per tick */
  {
    t: 'Fix 1 — a Redis lock per tick',
    body: `
${redisLockSvg()}
${two(
  ts(`const tick = Math.floor(Date.now() / 2000) * 2;
if (CACH === 'khoa') {
  const duoc = await this.r.set(
    \`nst:khoa:don-dep:\${tick}\`,
    String(process.pid), 'PX', 60_000, 'NX',
  );
  if (!duoc) return;
}`, { sm: true, hl: [3, 5, 7] }),
  term(`nst:lan:1795484762 → 1
nst:lan:1795484764 → 1
nst:lan:1795484766 → 1
[DonDep#4074562] lượt 62: bắt đầu (đang chạy cùng lúc: 1)
[DonDep#4074562] lượt 64: bắt đầu (đang chạy cùng lúc: 1)
[DonDep#4074567] lượt 66: bắt đầu (đang chạy cùng lúc: 1)
[DonDep#4074567] lượt 68: bắt đầu (đang chạy cùng lúc: 1)`, { sm: true, hl: [1, 4, 6] }),
)}
${box('Limits of a tick lock', '<b>Clock skew:</b> replicas whose clocks drift more than one interval compute different tick keys. <b>Winner crash:</b> if the winner dies mid-run, that tick is skipped (usually acceptable for cleanup).', '')}`,
  },

  /* 9. Fix 2 — BullMQ Job Scheduler (architecture + code) */
  {
    t: 'Fix 2 — let BullMQ own the schedule',
    body: `
${bullmqSchedSvg()}
${ts(`@Injectable() export class LichBaoTri implements OnApplicationBootstrap {
  constructor(@InjectQueue('bao-tri') private readonly q: Queue) {}
  onApplicationBootstrap() {
    return this.q.upsertJobScheduler('don-dep',
      { pattern: '*/2 * * * * *', tz: 'Asia/Ho_Chi_Minh' }, { name: 'don-dep' });
  }
}
@Processor('bao-tri') export class BaoTriProcessor extends WorkerHost {
  async process(job: Job) {
    const tick = Number(job.id!.split(':').pop()) / 1000; // repeat:don-dep:<ms>
    this.log.log(\`job \${job.id}\`); await this.r.incr(\`nst:lan:\${tick}\`);
  }
}`, { sm: true, hl: [4, 10] })}`,
  },

  /* 10. BullMQ Job Scheduler — real output & benefits */
  {
    t: 'BullMQ Job Scheduler: real Redis keys & logs',
    body: `
${term(`$ redis-cli KEYS bull:bao-tri:repeat*
bull:bao-tri:repeat:don-dep:1795484858000
bull:bao-tri:repeat:don-dep:1795484854000
bull:bao-tri:repeat:don-dep:1795484852000
bull:bao-tri:repeat:don-dep
# số lần chạy của từng lượt (khoá = mốc giây)
nst:lan:1795484852 → 1
nst:lan:1795484854 → 1
nst:lan:1795484856 → 1
[Nest] LOG [BaoTri#157416] job repeat:don-dep:1795484854000
[Nest] LOG [BaoTri#157417] job repeat:don-dep:1795484852000`, { sm: true, hl: [5, 7, 10, 11] })}
${icards([
  [icoRetry, 'Retries & failed list', `Built-in ${c('attempts')} and backoff; failed runs stay inspectable instead of disappearing in logs.`],
  [icoList, 'History & audit trail', `Job id encodes scheduled time:<br>${c('repeat:don-dep:<ms>')} · keep bounded via ${c('removeOnComplete/Fail')}.`],
  [icoCpu, 'Worker isolation', 'Jobs run in the <b>worker role</b>, keeping heavy scheduled work out of HTTP API pods.'],
], 3, { fs: 18 })}`,
  },

  /* 11. Comparing the three ways to run once */
  {
    t: 'Three ways to run once — how they compare',
    body: `
${bang(['Criterion', 'Redis lock per tick', 'BullMQ Job Scheduler', 'Single “cron” replica'], [
  ['How it works', `${c('SET key NX PX')} in each pod`, `${c('upsertJobScheduler')} in Redis`, `Import ${c('ScheduleModule')} on 1 pod`],
  ['Retries & history', 'None — crash skips the tick', '<b>Built-in</b> (attempts, failed list)', 'None'],
  ['Clock skew risk', 'Yes (local clock picks tick)', 'No (Redis owns schedule)', 'No (single clock)'],
  ['Scaling hazard', 'Safe across N replicas', 'Safe across N workers', '<span class="do">Breaks if scaled to 2</span>'],
  ['Where it runs', 'Inside API pods', 'Dedicated <b>worker</b> pods', 'Dedicated cron pod'],
  ['When to pick', 'Simple idempotent cleanup', '<span class="xanh">Default for critical jobs</span>', 'Avoid in auto-scaled prod'],
], { co: 19, crit: true, hl: [5] })}
${box('Decision rule', 'When duplicate runs hurt (reports, billing, exports) or retries matter → choose <b>BullMQ Job Scheduler</b>.', 'xanh')}`,
  },

  /* 12. Trap 1 — Slow run overlaps the next tick */
  {
    t: 'Trap 1: a slow run overlaps the next tick',
    body: `
${overlapSvg()}
${two(
  term(`—— log bản 1 (VIEC_MS=4500, default)
[DonDep#4115632] lượt 78: bắt đầu (đang chạy cùng lúc: 1)
[DonDep#4115632] lượt 80: bắt đầu (đang chạy cùng lúc: 2)
[DonDep#4115632] lượt 82: bắt đầu (đang chạy cùng lúc: 3)
[DonDep#4115632] lượt 84: bắt đầu (đang chạy cùng lúc: 3)`, { sm: true, hl: [3, 4] }),
  term(`—— log bản 1 (waitForCompletion: true)
[DonDep#4148772] lượt 88: bắt đầu (đang chạy cùng lúc: 1)`, { sm: true, hl: [2] }),
)}
${box('One option stops overlap', `By default, the cron library starts tick N+1 while tick N is still running — 3 copies in <b>one process</b>. Set ${c('waitForCompletion: true')} to skip ticks until active work finishes.`, 'xanh')}`,
  },

  /* 13. Trap 2 — Errors are only a log line */
  {
    t: 'Trap 2: an error in a cron is just a log line',
    body: `
${term(`[Nest] LOG [DonDep#4183353] lượt 96: bắt đầu (đang chạy cùng lúc: 1)
[Nest] ERROR [Scheduler] Error: DB mất kết nối
    at DonDepService.donDep (file:///home/sv/app/dist/b92/don-dep.service.js:28:19)
    at async CronJob.<anonymous> (.../@nestjs/schedule/dist/schedule.explorer.js:121:17)
[Nest] LOG [DonDep#4183353] lượt 98: bắt đầu (đang chạy cùng lúc: 2)
[Nest] ERROR [Scheduler] Error: DB mất kết nối
[Nest] LOG [DonDep#4183353] lượt 0: bắt đầu (đang chạy cùng lúc: 3)
[Nest] ERROR [Scheduler] Error: DB mất kết nối`, { sm: true, hl: [2, 5, 7] })}
${vsd(
  `<p style="font-size:19px;margin:0">Nest catches the error and logs ${c('[Scheduler] Error')} — the process lives on with <b>no retry and no alert</b>.</p><p style="font-size:19px;margin:8px 0 0">${c("decr('nst:dang-chay')")} after the throw never ran ⇒ counter leaked <span class="do">1 → 2 → 3</span> even though nothing was running.</p>`,
  `<p style="font-size:19px;margin:0">Restore any state changed at the start inside ${c('finally')}.</p><p style="font-size:19px;margin:8px 0 0">Catch with context and fire your own alert — or move the job to <b>BullMQ</b>, where failures are recorded and retried.</p>`,
  '✗ Unhandled error in @Cron',
  '✓ Safe cleanup & alerting',
)}`,
  },

  /* 14. Trap 3 — "7 am" in which time zone? */
  {
    t: 'Trap 3: “7 am” in which time zone?',
    body: `
${js(`for (const tz of ['Asia/Ho_Chi_Minh', 'Asia/Saigon', 'UTC', 'Asia/HoChiMinh']) {
  try { const j = CronJob.from({ cronTime: '0 0 7 * * *', onTick() {}, timeZone: tz });
        console.log(tz.padEnd(17), '→ lần tới', j.nextDate().toISO()); }
  catch (e) { console.log(tz.padEnd(17), '→ LỖI', e.message); }
}`, { sm: true, hl: [1, 2] })}
${term(`$ node tz.mjs
Asia/Ho_Chi_Minh  → lần tới 2026-11-25T07:00:00.000+07:00
Asia/HoChiMinh    → LỖI Invalid timezone.
(không timeZone)  → lần tới 2026-11-25T07:00:00.000+07:00  TZ tiến trình = Asia/Saigon
$ TZ=UTC node tz.mjs     # như trong container node:22-alpine
Asia/Ho_Chi_Minh  → lần tới 2026-11-25T07:00:00.000+07:00
(không timeZone)  → lần tới 2026-11-24T07:00:00.000Z  TZ tiến trình = UTC`, { sm: true, hl: [3, 4, 7] })}
${two(
  box('Laptop (+07) vs Docker (UTC)', `Without ${c('timeZone')}, cron uses the process TZ. A ${c('node:22-alpine')} container runs UTC — “7 am” fires at <b>14:00 Vietnam time</b>!`, 'do2'),
  box('Fail fast on typos', `Always set ${c("timeZone: 'Asia/Ho_Chi_Minh'")} (or BullMQ ${c('tz')}). A typo throws ${c('Invalid timezone.')} at startup — loud is good.`, 'xanh'),
)}`,
  },

  /* 15. Real incident — Windows Azure (29/02/2012) */
  {
    t: 'Real incident: a date that does not exist (Azure, 2012)',
    body: `
${azureSvg()}
<p style="font-size:21px;margin:0">Microsoft’s post-incident summary (<b>29 Feb 2012</b>): the guest agent added 1 year to 29/02/2012, producing <b>29/02/2013</b> — an invalid date that blocked new VMs for over 13 hours.</p>
${two(
  box('Calendar edges break schedules', 'Leap days (Feb 29), month ends, time-zone / DST shifts, and “now” read from a machine in another zone.', 'do2'),
  box('Test with a fake Clock', `Never trust the day you wrote the code. Inject the project’s ${c('Clock')} (Chapter 2) and test Feb 28/29 and UTC containers.`, 'xanh'),
)}`,
  },

  /* 16. On the job: duplicate nightly export */
  {
    t: 'On the job: “the nightly export appears twice”',
    body: `
<p style="font-size:22px;margin:0">A classic OJT production ticket. Walk through four concrete checks before guessing:</p>
${steps([
  `<b>Check deployment replica count first</b> — it was 1 when written, and 3 after autoscaling was added`,
  `<b>Check the export filename</b> — a date (${c('export-2026-11-24.csv')}) overwrites idempotently; a timestamp creates a duplicate`,
  `<b>Move the schedule to BullMQ</b> (${c('upsertJobScheduler')}) and make the output idempotent`,
  `<b>Add a fake-clock test</b> pinned to the last day of February`,
])}
${vsd(
  `<p style="font-size:19px;margin:0">${c('@Cron')} inside 3 auto-scaled API pods + filename with timestamp ${c('2026-11-24T07-00-01.csv')} ⇒ duplicate files every morning.</p>`,
  `<p style="font-size:19px;margin:0"><b>BullMQ Job Scheduler</b> with ${c("tz: 'Asia/Ho_Chi_Minh'")} + idempotent date filename ${c('export-2026-11-24.csv')} + leap-day test.</p>`,
  '✗ Fragile setup',
  '✓ Production fix',
)}`,
  },

  /* 17. Exercise — code */
  {
    t: 'Exercise (15 min): a cron that fails safely',
    body: `
${box('Goal', `Rewrite ${c('donDep()')} so: (1) errors never leak ${c('nst:dang-chay')}, (2) overlapping runs skip with a warning, (3) replicas still run each tick once. Run with ${c('NEM=1')} and ${c('VIEC_MS=4500')}.`, 'lam')}
${ts(`private dangChay = false;
@Cron('*/2 * * * * *', { name: 'don-dep' }) async donDep() {
  if (this.dangChay) { this.log.warn('lượt trước chưa xong — bỏ lượt này'); return; }
  const tick = Math.floor(Date.now() / 2000) * 2;
  if (!(await this.r.set(\`nst:khoa:don-dep:\${tick}\`, String(process.pid), 'PX', 60_000, 'NX'))) return;
  this.dangChay = true;
  const dang = await this.r.incr('nst:dang-chay');
  try {
    this.log.log(\`lượt \${tick % 100}: bắt đầu (đang chạy cùng lúc: \${dang})\`);
    if (process.env.NEM) throw new Error('DB mất kết nối');
    await new Promise((ok) => setTimeout(ok, Number(process.env.VIEC_MS ?? 200)));
  } catch (e) { this.log.error(\`lượt \${tick % 100} hỏng: \${(e as Error).message}\`); }
  finally { await this.r.decr('nst:dang-chay'); this.dangChay = false; }
}`, { sm: true, hl: [3, 5, 12, 13] })}`,
  },

  /* 18. Exercise verified — real output & TTL insight */
  {
    t: 'Exercise verified: NEM=1 & VIEC_MS=4500',
    body: `
${term(`# Run 1: NEM=1 — errors caught, counter stays clean (0)
$ redis-cli GET nst:dang-chay
0
[Nest] LOG [DonDep#3017504] lượt 56: bắt đầu (đang chạy cùng lúc: 1)
[Nest] ERROR [DonDep#3017504] lượt 56 hỏng: DB mất kết nối
[Nest] LOG [DonDep#3017504] lượt 58: bắt đầu (đang chạy cùng lúc: 1)
[Nest] ERROR [DonDep#3017504] lượt 58 hỏng: DB mất kết nối`, { sm: true, hl: [3, 5] })}
${term(`# Run 2: VIEC_MS=4500 — overlapping ticks skipped; killed mid-run
$ redis-cli GET nst:dang-chay
1
[Nest] LOG [DonDep#3042913] lượt 64: bắt đầu (đang chạy cùng lúc: 1)
[Nest] WARN [DonDep#3042913] lượt trước chưa xong — bỏ lượt này
[Nest] LOG [DonDep#3042913] lượt 70: bắt đầu (đang chạy cùng lúc: 1)`, { sm: true, hl: [3, 5] })}
${box('Why locks are keys with TTL, not counters', `In Run 2, ${c('nst:dang-chay')} stayed at <b>1</b> because the process was killed mid-run — a Redis counter cannot know its owner died. Always lock with a key + TTL (${c('PX')}).`, 'do2')}`,
  },

  /* 19. Check yourself / Interviewers will ask */
  {
    t: 'Check yourself — interviewers will ask',
    giua: true,
    body: `
<p class="nho" style="margin:0">Pause and answer each question aloud before checking the green box.</p>
${steps([
  `You deploy <b>three replicas</b> with a ${c('@Cron')}. What happens — and how do you fix it?`,
  `Why prefer a <b>BullMQ Job Scheduler</b> over ${c('@Cron')} for critical work?`,
  `A cron job runs <b>longer than its interval</b>. What happens by default?`,
  `Your <b>7 am</b> job fires at <b>2 pm</b> in production. Why?`,
])}
${box('Answers', `<b>1)</b> Runs 3× per tick — fix with a Redis lock per tick, BullMQ Job Scheduler, or one dedicated cron process. <b>2)</b> One shared schedule, one job per tick, retries, failure history, runs on worker pods. <b>3)</b> Runs overlap by default — use ${c('waitForCompletion: true')} or a lock, and keep work idempotent. <b>4)</b> Missing ${c('timeZone')}; container runs UTC (+7 h offset in Vietnam).`, 'xanh')}`,
  },

  /* 20. Key terms */
  {
    t: 'Key terms at a glance',
    giua: true,
    body: `
${bang(['Term', 'What it means'], [
  [c('@Cron / @Interval / @Timeout'), 'Run on a cron pattern / every N ms / once after N ms on boot'],
  [c('SchedulerRegistry'), 'Find, stop, or add scheduled jobs at runtime by name'],
  [c('waitForCompletion'), 'Skip new ticks while the previous run is still active'],
  ['Lock per tick', `${c('SET key-of-this-tick NX PX')} — first replica wins the tick`],
  ['Job scheduler (BullMQ)', 'One schedule stored in Redis; each tick creates one job'],
  [c('timeZone / tz'), 'Zone used to interpret the cron pattern; defaults to process TZ'],
], { co: 21, crit: true })}
${box('Two questions behind every term', '<b>When</b> does it run (pattern, time zone, overlap) — and <b>how many replicas</b> run it (Redis lock vs BullMQ)?', 'lam')}`,
  },

  /* 21. Summary */
  {
    t: 'Summary',
    to: true,
    giua: true,
    body: `
<ul>
<li>${c('@nestjs/schedule')} runs in every process that loads it: <b>N replicas ⇒ N runs</b></li>
<li>Run once: <b>Redis lock per tick</b> (simple cleanup), or <b>BullMQ Job Scheduler</b> (retries, history — default for critical work)</li>
<li>Overlapping runs are <b>on by default</b>; ${c('waitForCompletion: true')} or a lock stops them</li>
<li>Cron errors are <b>only logged</b>: restore state in ${c('finally')}, alert yourself</li>
<li>Always set ${c('timeZone')} / ${c('tz')}; test calendar edges with a fake ${c('Clock')}</li>
</ul>
${box('Connected lessons & docs', 'Review <b>NestJS 9.1</b> (BullMQ queues), <b>Node.js 12.4</b> (Redis locks), and <b>Node.js 13.4</b> (scheduling) · NestJS Task Scheduling & BullMQ Job Schedulers docs.', 'lam')}`,
  },
]);
