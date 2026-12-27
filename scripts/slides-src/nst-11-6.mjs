/**
 * nst-11-6 — NestJS · Chapter 11 · Lesson 11.6 "Project milestone 11: your project in Docker with CI".
 * Source: ngu-canh/bai-web.html (NestJS 11.6). All code & test outputs come directly from real runs in the lesson.
 */
import { lamDeck, ts, term, bang, two, cot, box, steps, icards, iconSvg, flow, vsd, c } from './_nst-chung.mjs';

export const deck = {
  key: 'nst-11-6',
  code: 'NEST 11.6',
  title: 'Project milestone 11: Docker & CI',
  sub: 'One-command lab-booking stack, Redis rate limiting, graceful shutdown & green CI',
};

/* SVG 1 (Slide 3): Everyday metaphor — sealed shipping container + automated customs gate + one-key handover. */
const shippingGate = () => `<svg viewBox="0 0 1110 286" width="1110" height="286" font-family="Arial">
  <defs><marker id="sgA" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#b85a2b"/></marker></defs>
  <rect x="14" y="16" width="306" height="254" rx="14" fill="#eef4fa" stroke="#336791" stroke-width="3"/>
  <rect x="82" y="44" width="170" height="86" rx="8" fill="#336791"/>
  <line x1="112" y1="54" x2="112" y2="120" stroke="#7fb0d8" stroke-width="4"/>
  <line x1="140" y1="54" x2="140" y2="120" stroke="#7fb0d8" stroke-width="4"/>
  <line x1="168" y1="54" x2="168" y2="120" stroke="#7fb0d8" stroke-width="4"/>
  <line x1="196" y1="54" x2="196" y2="120" stroke="#7fb0d8" stroke-width="4"/>
  <line x1="224" y1="54" x2="224" y2="120" stroke="#7fb0d8" stroke-width="4"/>
  <circle cx="242" cy="122" r="16" fill="#e08a1e" stroke="#fff" stroke-width="3"/>
  <path d="M236,122 L241,127 L249,116" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>
  <text x="167" y="172" text-anchor="middle" font-size="22" font-weight="800" fill="#245077">Sealed container</text>
  <text x="167" y="202" text-anchor="middle" font-size="17" fill="#555">same environment everywhere</text>
  <text x="167" y="236" text-anchor="middle" font-size="17" font-weight="700" fill="#336791">= Docker + Compose</text>

  <line x1="324" y1="143" x2="388" y2="143" stroke="#b85a2b" stroke-width="3.5" marker-end="url(#sgA)"/>
  <text x="356" y="128" text-anchor="middle" font-size="16" font-weight="700" fill="#b85a2b">push</text>

  <rect x="394" y="16" width="322" height="254" rx="14" fill="#fff7ef" stroke="#e08a1e" stroke-width="3"/>
  <path d="M475,130 L475,66 Q475,44 497,44 L613,44 Q635,44 635,66 L635,130" fill="none" stroke="#e08a1e" stroke-width="10" stroke-linecap="round"/>
  <rect x="505" y="78" width="100" height="52" rx="6" fill="#336791" opacity=".88"/>
  <circle cx="555" cy="44" r="20" fill="#2f7d4f" stroke="#fff" stroke-width="3"/>
  <path d="M546,44 L553,51 L565,37" fill="none" stroke="#fff" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round"/>
  <text x="555" y="172" text-anchor="middle" font-size="22" font-weight="800" fill="#b85a2b">Automated gate check</text>
  <text x="555" y="202" text-anchor="middle" font-size="17" fill="#555">verified on every push</text>
  <text x="555" y="236" text-anchor="middle" font-size="17" font-weight="700" fill="#b85a2b">= CI (kiem · e2e · anh)</text>

  <line x1="720" y1="143" x2="784" y2="143" stroke="#b85a2b" stroke-width="3.5" marker-end="url(#sgA)"/>
  <text x="752" y="128" text-anchor="middle" font-size="16" font-weight="700" fill="#1f6b40">green</text>

  <rect x="790" y="16" width="306" height="254" rx="14" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="3"/>
  <circle cx="943" cy="88" r="42" fill="#2f7d4f"/>
  <path d="M931,68 L964,88 L931,108 z" fill="#fff"/>
  <text x="943" y="172" text-anchor="middle" font-size="22" font-weight="800" fill="#1f6b40">One-command launch</text>
  <text x="943" y="202" text-anchor="middle" font-size="17" fill="#555">reviewer clones &amp; runs once</text>
  <text x="943" y="236" text-anchor="middle" font-size="17" font-weight="700" fill="#1f6b40">= compose up -d --wait</text>
</svg>`;

/* SVG 2 (Slide 5): Compose startup order + runtime traffic topology. */
const composeStack = () => `<svg viewBox="0 0 1110 374" width="1110" height="374" font-family="Arial">
  <defs>
    <marker id="csA" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#b85a2b"/></marker>
    <marker id="csB" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#336791"/></marker>
    <marker id="csG" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#2f7d4f"/></marker>
    <marker id="csP" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#6c5ce7"/></marker>
  </defs>
  <text x="10" y="22" font-size="16" font-weight="800" fill="#777">STARTUP ORDER (depends_on)</text>
  <rect x="10" y="32" width="234" height="40" rx="8" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2"/>
  <text x="127" y="58" text-anchor="middle" font-size="16" font-weight="700" fill="#1f6b40">1. DB &amp; Redis healthy</text>
  <line x1="246" y1="52" x2="282" y2="52" stroke="#b85a2b" stroke-width="2.5" marker-end="url(#csA)"/>
  <rect x="286" y="32" width="228" height="40" rx="8" fill="#fff7ef" stroke="#e08a1e" stroke-width="2"/>
  <text x="400" y="58" text-anchor="middle" font-size="16" font-weight="700" fill="#b85a2b">2. migrate completed</text>
  <line x1="516" y1="52" x2="552" y2="52" stroke="#b85a2b" stroke-width="2.5" marker-end="url(#csA)"/>
  <rect x="556" y="32" width="276" height="40" rx="8" fill="#eef4fa" stroke="#336791" stroke-width="2"/>
  <text x="694" y="58" text-anchor="middle" font-size="16" font-weight="700" fill="#245077">3. 2 API replicas + worker</text>
  <line x1="834" y1="52" x2="870" y2="52" stroke="#b85a2b" stroke-width="2.5" marker-end="url(#csA)"/>
  <rect x="874" y="32" width="226" height="40" rx="8" fill="#fdf0ee" stroke="#b85a2b" stroke-width="2"/>
  <text x="987" y="58" text-anchor="middle" font-size="16" font-weight="700" fill="#b85a2b">4. Load balancer</text>

  <line x1="10" y1="88" x2="1100" y2="88" stroke="#e0d6cc" stroke-width="1.5" stroke-dasharray="6 4"/>

  <rect x="10" y="164" width="176" height="120" rx="12" fill="#f7f7f7" stroke="#666" stroke-width="2.5"/>
  <text x="98" y="204" text-anchor="middle" font-size="20" font-weight="800" fill="#333">Client</text>
  <text x="98" y="232" text-anchor="middle" font-size="16" font-family="Menlo,monospace" fill="#555">:42150/rooms</text>
  <text x="98" y="262" text-anchor="middle" font-size="16" font-weight="700" fill="#c0392b">no /health/*</text>

  <line x1="188" y1="224" x2="230" y2="224" stroke="#b85a2b" stroke-width="3" marker-end="url(#csA)"/>
  <text x="209" y="212" text-anchor="middle" font-size="16" font-weight="700" fill="#b85a2b">HTTP</text>

  <rect x="234" y="120" width="234" height="208" rx="12" fill="#fff7ef" stroke="#e08a1e" stroke-width="3"/>
  <text x="351" y="156" text-anchor="middle" font-size="21" font-weight="800" fill="#b85a2b">Load Balancer</text>
  <text x="351" y="182" text-anchor="middle" font-size="16" fill="#555">nginx · trust proxy = 1</text>
  <rect x="248" y="200" width="206" height="48" rx="8" fill="#fdf0ee" stroke="#c0392b" stroke-width="2"/>
  <text x="351" y="230" text-anchor="middle" font-size="16" font-weight="700" fill="#c0392b">blocks /health/*</text>
  <rect x="248" y="260" width="206" height="48" rx="8" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2"/>
  <text x="351" y="290" text-anchor="middle" font-size="16" font-weight="700" fill="#1f6b40">polls /health/ready</text>

  <line x1="470" y1="178" x2="532" y2="146" stroke="#b85a2b" stroke-width="3" marker-end="url(#csA)"/>
  <line x1="470" y1="242" x2="532" y2="236" stroke="#b85a2b" stroke-width="3" marker-end="url(#csA)"/>

  <rect x="536" y="106" width="248" height="78" rx="10" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <text x="660" y="138" text-anchor="middle" font-size="20" font-weight="800" fill="#245077">api-1 (node)</text>
  <text x="660" y="166" text-anchor="middle" font-size="16" fill="#555">exec CMD · TatEm</text>

  <rect x="536" y="196" width="248" height="78" rx="10" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <text x="660" y="228" text-anchor="middle" font-size="20" font-weight="800" fill="#245077">api-2 (node)</text>
  <text x="660" y="256" text-anchor="middle" font-size="16" fill="#555">exec CMD · TatEm</text>

  <rect x="536" y="286" width="248" height="74" rx="10" fill="#f6f2fb" stroke="#6c5ce7" stroke-width="2.5"/>
  <text x="660" y="318" text-anchor="middle" font-size="20" font-weight="800" fill="#5042b8">worker</text>
  <text x="660" y="344" text-anchor="middle" font-size="16" fill="#555">queues · 4-stage image</text>

  <line x1="786" y1="136" x2="848" y2="148" stroke="#336791" stroke-width="2.5" marker-end="url(#csB)"/>
  <line x1="786" y1="224" x2="848" y2="192" stroke="#336791" stroke-width="2.5" marker-end="url(#csB)"/>
  <line x1="786" y1="160" x2="848" y2="266" stroke="#2f7d4f" stroke-width="2.5" marker-end="url(#csG)"/>
  <line x1="786" y1="248" x2="848" y2="299" stroke="#2f7d4f" stroke-width="2.5" marker-end="url(#csG)"/>
  <line x1="786" y1="326" x2="848" y2="332" stroke="#6c5ce7" stroke-width="2.5" marker-end="url(#csP)"/>

  <rect x="852" y="114" width="248" height="108" rx="12" fill="#eef4fa" stroke="#336791" stroke-width="3"/>
  <text x="976" y="152" text-anchor="middle" font-size="21" font-weight="800" fill="#245077">PostgreSQL</text>
  <text x="976" y="180" text-anchor="middle" font-size="16" fill="#555">lab-booking tables</text>
  <text x="976" y="206" text-anchor="middle" font-size="16" font-weight="700" fill="#336791">via /health/ready</text>

  <rect x="852" y="242" width="248" height="114" rx="12" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="3"/>
  <text x="976" y="278" text-anchor="middle" font-size="21" font-weight="800" fill="#1f6b40">Redis</text>
  <text x="976" y="306" text-anchor="middle" font-size="16" fill="#555">shared rate limits</text>
  <text x="976" y="332" text-anchor="middle" font-size="16" font-weight="700" fill="#1f6b40">realtime + queues</text>
</svg>`;

/* SVG 3 (Slide 7): Why in-memory rate limiting doubles across 2 replicas vs shared Redis. */
const ramVsRedis = () => `<svg viewBox="0 0 1110 302" width="1110" height="302" font-family="Arial">
  <defs>
    <marker id="rvA" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#b85a2b"/></marker>
    <marker id="rvG" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#2f7d4f"/></marker>
  </defs>
  <rect x="10" y="8" width="530" height="286" rx="14" fill="#fdf0ee" stroke="#c0392b" stroke-width="3"/>
  <text x="275" y="42" text-anchor="middle" font-size="21" font-weight="800" fill="#b0281a">✗ Default RAM counter: 2 × limit</text>
  <rect x="28" y="114" width="122" height="74" rx="10" fill="#fff" stroke="#b0281a" stroke-width="2"/>
  <text x="89" y="146" text-anchor="middle" font-size="19" font-weight="800" fill="#333">1 IP</text>
  <text x="89" y="172" text-anchor="middle" font-size="16" fill="#555">200 req/min</text>
  <line x1="152" y1="134" x2="218" y2="104" stroke="#b85a2b" stroke-width="3" marker-end="url(#rvA)"/>
  <line x1="152" y1="168" x2="218" y2="198" stroke="#b85a2b" stroke-width="3" marker-end="url(#rvA)"/>
  <rect x="224" y="64" width="294" height="78" rx="10" fill="#fff" stroke="#c0392b" stroke-width="2.5"/>
  <text x="371" y="96" text-anchor="middle" font-size="19" font-weight="800" fill="#245077">api-1 RAM: 100 / 100</text>
  <text x="371" y="124" text-anchor="middle" font-size="16" fill="#555">all 100 return 200 OK</text>
  <rect x="224" y="160" width="294" height="78" rx="10" fill="#fff" stroke="#c0392b" stroke-width="2.5"/>
  <text x="371" y="192" text-anchor="middle" font-size="19" font-weight="800" fill="#245077">api-2 RAM: 100 / 100</text>
  <text x="371" y="220" text-anchor="middle" font-size="16" fill="#555">all 100 return 200 OK</text>
  <text x="275" y="274" text-anchor="middle" font-size="18" font-weight="800" fill="#c0392b">Result: 200 requests slip through!</text>

  <rect x="570" y="8" width="530" height="286" rx="14" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="3"/>
  <text x="835" y="42" text-anchor="middle" font-size="21" font-weight="800" fill="#1f6b40">✓ Shared Redis storage: 1 limit</text>
  <rect x="590" y="72" width="150" height="68" rx="10" fill="#fff" stroke="#336791" stroke-width="2.5"/>
  <text x="665" y="102" text-anchor="middle" font-size="19" font-weight="800" fill="#245077">api-1</text>
  <text x="665" y="126" text-anchor="middle" font-size="16" fill="#555">50 requests</text>
  <rect x="590" y="164" width="150" height="68" rx="10" fill="#fff" stroke="#336791" stroke-width="2.5"/>
  <text x="665" y="194" text-anchor="middle" font-size="19" font-weight="800" fill="#245077">api-2</text>
  <text x="665" y="218" text-anchor="middle" font-size="16" fill="#555">51 requests</text>
  <line x1="742" y1="106" x2="804" y2="132" stroke="#2f7d4f" stroke-width="3" marker-end="url(#rvG)"/>
  <line x1="742" y1="198" x2="804" y2="172" stroke="#2f7d4f" stroke-width="3" marker-end="url(#rvG)"/>
  <rect x="810" y="74" width="270" height="156" rx="12" fill="#fff" stroke="#2f7d4f" stroke-width="3"/>
  <text x="945" y="108" text-anchor="middle" font-size="21" font-weight="800" fill="#1f6b40">Redis (shared)</text>
  <text x="945" y="138" text-anchor="middle" font-size="16" font-family="Menlo,monospace" fill="#333">thr:default:&lt;ip&gt;</text>
  <text x="945" y="168" text-anchor="middle" font-size="16" fill="#555">MULTI: INCR + PEXPIRE NX</text>
  <text x="945" y="204" text-anchor="middle" font-size="18" font-weight="800" fill="#c0392b">hit #101 → 429</text>
  <text x="835" y="274" text-anchor="middle" font-size="18" font-weight="800" fill="#1f6b40">Result: #101 blocked on either replica</text>
</svg>`;

/* SVG 4 (Slide 10): One instance registered under two tokens -> double parallel shutdown hook. */
const doubleHook = () => `<svg viewBox="0 0 1110 212" width="1110" height="212" font-family="Arial">
  <defs>
    <marker id="dhA" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#b85a2b"/></marker>
    <marker id="dhG" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#2f7d4f"/></marker>
  </defs>
  <rect x="14" y="16" width="332" height="72" rx="10" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <text x="180" y="47" text-anchor="middle" font-size="18" font-weight="800" fill="#245077">Token 1: RedisThrottlerStorage</text>
  <text x="180" y="72" text-anchor="middle" font-size="16" fill="#555">from ThrottlerStorageModule</text>

  <rect x="14" y="122" width="332" height="72" rx="10" fill="#fff7ef" stroke="#e08a1e" stroke-width="2.5"/>
  <text x="180" y="153" text-anchor="middle" font-size="18" font-weight="800" fill="#b85a2b">Token 2: ThrottlerStorage</text>
  <text x="180" y="178" text-anchor="middle" font-size="16" fill="#555">inside ThrottlerModule</text>

  <line x1="348" y1="52" x2="454" y2="90" stroke="#b85a2b" stroke-width="3" marker-end="url(#dhA)"/>
  <line x1="348" y1="158" x2="454" y2="120" stroke="#b85a2b" stroke-width="3" marker-end="url(#dhA)"/>

  <rect x="460" y="36" width="320" height="140" rx="12" fill="#fdf0ee" stroke="#c0392b" stroke-width="3"/>
  <text x="620" y="72" text-anchor="middle" font-size="20" font-weight="800" fill="#262626">Same provider instance</text>
  <text x="620" y="106" text-anchor="middle" font-size="17" font-family="Menlo,monospace" fill="#333">onApplicationShutdown()</text>
  <text x="620" y="144" text-anchor="middle" font-size="18" font-weight="800" fill="#c0392b">Nest calls it TWICE in parallel!</text>

  <line x1="782" y1="106" x2="834" y2="106" stroke="#2f7d4f" stroke-width="3" marker-end="url(#dhG)"/>

  <rect x="840" y="36" width="256" height="140" rx="12" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="3"/>
  <text x="968" y="72" text-anchor="middle" font-size="19" font-weight="800" fill="#1f6b40">Idempotent fix</text>
  <text x="968" y="106" text-anchor="middle" font-size="17" font-family="Menlo,monospace" fill="#1f6b40">this.dong ??=</text>
  <text x="968" y="130" text-anchor="middle" font-size="17" font-family="Menlo,monospace" fill="#1f6b40">this.redis.quit()</text>
  <text x="968" y="160" text-anchor="middle" font-size="16" fill="#555">quit() runs only once</text>
</svg>`;

/* SVG 5 (Slide 11): Vertical graceful shutdown timeline (fits 4fr right column). */
const shutdownSeq = () => `<svg viewBox="0 0 436 372" width="436" height="372" font-family="Arial">
  <defs><marker id="ssA" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#b85a2b"/></marker></defs>
  <rect x="4" y="4" width="428" height="72" rx="10" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <text x="218" y="34" text-anchor="middle" font-size="19" font-weight="800" fill="#245077">1. SIGTERM → app.close()</text>
  <text x="218" y="60" text-anchor="middle" font-size="16" fill="#555">exec-form CMD delivers signal to node</text>
  <line x1="218" y1="78" x2="218" y2="100" stroke="#b85a2b" stroke-width="3" marker-end="url(#ssA)"/>

  <rect x="4" y="102" width="428" height="72" rx="10" fill="#fff7ef" stroke="#e08a1e" stroke-width="2.5"/>
  <text x="218" y="132" text-anchor="middle" font-size="19" font-weight="800" fill="#b85a2b">2. TatEm.onModuleDestroy()</text>
  <text x="218" y="158" text-anchor="middle" font-size="16" fill="#555">middleware sends Connection: close</text>
  <line x1="218" y1="176" x2="218" y2="198" stroke="#b85a2b" stroke-width="3" marker-end="url(#ssA)"/>

  <rect x="4" y="200" width="428" height="72" rx="10" fill="#fdf0ee" stroke="#b85a2b" stroke-width="2.5"/>
  <text x="218" y="230" text-anchor="middle" font-size="19" font-weight="800" fill="#b85a2b">3. Grace wait (SHUTDOWN_GRACE_MS)</text>
  <text x="218" y="256" text-anchor="middle" font-size="16" fill="#555">≥ LB poll cycle; in-flight requests finish</text>
  <line x1="218" y1="274" x2="218" y2="296" stroke="#b85a2b" stroke-width="3" marker-end="url(#ssA)"/>

  <rect x="4" y="298" width="428" height="70" rx="10" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="218" y="328" text-anchor="middle" font-size="19" font-weight="800" fill="#1f6b40">4. onApplicationShutdown()</text>
  <text x="218" y="354" text-anchor="middle" font-size="16" fill="#555">DB &amp; Redis pools close cleanly</text>
</svg>`;

/* SVG 6 (Slide 17): 10-point milestone self-assessment score bar. */
const scoreBar = () => {
  const segs = [
    ['2 pts', 'Docker image', '#336791'],
    ['2 pts', 'Compose up', '#e08a1e'],
    ['2 pts', 'Health probes', '#b85a2b'],
    ['2 pts', 'CI 3 jobs', '#2f7d4f'],
    ['2 pts', 'Restart load', '#245077'],
  ];
  const bw = 214, gap = 10;
  return `<svg viewBox="0 0 1110 86" width="1110" height="86" font-family="Arial">` +
    segs.map(([pts, lbl, m], i) => {
      const x = i * (bw + gap);
      return `<rect x="${x}" y="6" width="${bw}" height="74" rx="10" fill="${m}"/>` +
        `<text x="${x + bw / 2}" y="38" text-anchor="middle" font-size="23" font-weight="800" fill="#fff">${pts}</text>` +
        `<text x="${x + bw / 2}" y="64" text-anchor="middle" font-size="17" fill="#f3f3f3">${lbl}</text>`;
    }).join('') + `</svg>`;
};

export const slides = lamDeck({ chuong: 'Chapter 11 — Production', bai: '11.6' }, [
  {
    cover: true,
    t: 'Project milestone 11:<br>Docker &amp; CI in action',
    sub: 'lab-booking starts with one command —<br>and CI proves every push stays green.',
  },

  {
    t: 'What Milestone 11 adds to lab-booking',
    body: `
${flow([
  { t: 'Milestone 10', s: '47 tests · realtime', mau: '#336791' },
  { t: 'Docker & Compose', s: '4 stages · 2 replicas', mau: '#e08a1e' },
  { t: 'Health & Shutdown', s: 'terminus · TatEm', mau: '#b85a2b' },
  { t: 'Redis Limit & CI', s: '52 tests · 3 CI jobs', mau: '#2f7d4f' },
], { h: 126, fs: 21 })}
<ul>
  <li>Satisfies the project brief (0.2): a reviewer runs <b>one command</b> to boot the stack and sees <b>green CI</b></li>
  <li>Builds directly on <b>Milestone 10 (10.6)</b> — 47 tests, realtime gateway, two API replicas via Redis adapter</li>
  <li>Wires in every production piece measured in <b>11.1–11.5</b>: Docker, Compose, health, shutdown, shared rate limit, CI</li>
  <li>Adds <b>5 targeted e2e tests</b> (52/52 passing) and proves each test fails when its protection is removed</li>
</ul>
${box('Your own project', 'You will follow the <b>exact same six criteria</b> — only your service names and ORM/frontend choices change.', 'lam')}`,
  },

  {
    t: 'Everyday example first: a sealed container at customs',
    body: `
${shippingGate()}
<p style="font-size:23px;margin:0">Shipping loose parts with handwritten setup notes invites <b>“it worked on my laptop”</b>. Sealing the goods in a standard container and sending every shipment through an automated inspection gate makes delivery predictable.</p>
${two(
  box('Docker + Compose = the sealed container', 'Your reviewer does not install Node, Postgres, or Redis by hand — <b>one command</b> starts the exact same stack.', 'lam'),
  box('CI = the automated customs gate', 'Every push runs lint, types, 52 tests against real DB/Redis, and a full Docker build before code can merge.', 'xanh'),
)}`,
  },

  {
    t: 'Six pass criteria for Milestone 11',
    body: `
${icards([
  [iconSvg('<path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z"/><path d="M3.27 6.96L12 12.01l8.73-5.05M12 22.08V12"/>', '#336791'),
    '1. 4-stage Dockerfile', `Runtime as non-root ${c('node')}, exec-form ${c('CMD')}; ${c('.dockerignore')} excludes ${c('node_modules')}, ${c('src/generated')}, ${c('.env*')}.`],
  [iconSvg('<rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/>', '#e08a1e'),
    '2. compose.yaml stack', `DB &amp; Redis healthy → ${c('migrate')} done → 2 API replicas + worker → LB; ${c('/health/')} blocked externally.`],
  [iconSvg('<path d="M22 12h-4l-3 9L9 3l-3 9H2"/>', '#2f7d4f'),
    '3. Health endpoints', `${c('/health/live')} (no deps) &amp; ${c('/health/ready')} (DB + Redis, 1 s timeout), public and not throttled.`],
  [iconSvg('<path d="M18.36 6.64a9 9 0 1 1-12.73 0"/><line x1="12" y1="2" x2="12" y2="12"/>', '#b85a2b'),
    '4. Graceful shutdown', `Grace from config, ${c('Connection: close')} from first hook, DB/Redis pools closed in ${c('onApplicationShutdown')}.`],
  [iconSvg('<path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/>', '#336791'),
    '5. Shared rate limit', `One rate limit across all API replicas backed by <b>Redis storage</b>, covered by a multi-replica test.`],
  [iconSvg('<polyline points="9 11 12 14 22 4"/><path d="M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11"/>', '#2f7d4f'),
    '6. CI &amp; README', `${c('.github/workflows/ci.yml')} with ${c('kiem')}, ${c('e2e')}, ${c('anh')}; CI badge and one-command run steps in README.`],
], 3, { fs: 18 })}
${box('From checklist to proof', 'Every single criterion above is checked either by automated tests (Step 4–5), CI jobs (Step 6), or restart experiments (11.5).', 'lam')}`,
  },

  {
    t: 'Architecture: one command boots the whole stack',
    body: `
${composeStack()}
${box('Why this topology works in production', `Health gates guarantee ${c('migrate')} finishes before any API boots; nginx keeps ${c('/health/')} internal so attackers cannot inspect dependencies while the LB polls ${c('/health/ready')} continuously.`, 'xanh')}`,
  },

  {
    t: 'Step 1 — two new configuration variables',
    body: `
<p style="margin:0;font-size:23px">Add two validated fields to ${c('env.schema.ts')}. Both carry defaults so local development and existing test suites keep running without edits:</p>
${ts(`// env.schema.ts — Milestone 11 additions
RATE_LIMIT_PER_MIN: z.coerce.number().int().min(1).default(100),
SHUTDOWN_GRACE_MS:  z.coerce.number().int().min(0).max(30_000).default(0),`, { hl: [2, 3] })}
${bang(['Variable', 'Zod constraint', 'Default', 'Dev / Test', 'Production'], [
  [c('RATE_LIMIT_PER_MIN'), `int, ${c('min(1)')}`, c('100'), 'Shared limit in Redis', 'Same key across all replicas'],
  [c('SHUTDOWN_GRACE_MS'), `int, ${c('0..30_000')}`, c('0'), 'Fast exit in tests (0 ms)', '≥ LB health-check interval'],
], { crit: true, co: 20 })}
${box('Safe defaults by design', `Setting ${c('SHUTDOWN_GRACE_MS')} to <b>0</b> by default prevents every test suite from sleeping on teardown, while production overrides it via Compose env.`, 'xanh')}`,
  },

  {
    t: 'Why in-memory throttling fails with two replicas',
    body: `
${ramVsRedis()}
<p style="font-size:22px;margin:0">Nest's default throttler stores hit counters in each process's <b>RAM</b>. Run two API replicas behind nginx and every IP silently gets <b>2 × limit</b> — discovered in lab 11.5.</p>
${box('Why write RedisThrottlerStorage ourselves (~25 lines)?', `${c('@nest-lab/throttler-storage-redis')} 1.2.0 did not accept Nest 12 yet (lesson 7.7), so we implement ${c('ThrottlerStorage')} directly on ${c('ioredis')}.`, 'lam')}`,
  },

  {
    t: 'Step 2a — implementing RedisThrottlerStorage',
    body: `
${ts(`@Injectable()
export class RedisThrottlerStorage implements ThrottlerStorage, OnApplicationShutdown {
  // constructor: this.redis = new Redis(REDIS_URL, { maxRetriesPerRequest: 2 })
  async increment(key: string, ttl: number, limit: number, blockDuration: number, name: string) {
    const k = \`thr:\${name}:\${key}\`, kChan = \`\${k}:chan\`;
    const kq = await this.redis.multi().incr(k).pexpire(k, ttl, 'NX').pttl(k).pttl(kChan).exec();
    const [hits, , conLai, conChan] = kq!.map(([loi, v]) => { if (loi) throw loi; return Number(v); });
    let chanMs = conChan;
    if (chanMs <= 0 && hits > limit) {
      await this.redis.set(kChan, '1', 'PX', blockDuration); chanMs = blockDuration;
    }
    return { totalHits: hits, timeToExpire: Math.ceil(conLai / 1000),
      isBlocked: chanMs > 0, timeToBlockExpire: chanMs > 0 ? Math.ceil(chanMs / 1000) : 0 };
  }`, { sm: true, hl: [6, 9, 10] })}
${two(
  box('Atomic fixed window', `${c('MULTI')} runs ${c('INCR')} + ${c('PEXPIRE ... NX')} + ${c('PTTL')} together: ${c('NX')} sets TTL only on the first hit so the window never slides forever.`, 'lam'),
  box('Separate block key', `When ${c('hits > limit')}, ${c('kChan')} is stored with ${c('PX blockDuration')} so subsequent requests stay blocked until it expires.`, ''),
)}`,
  },

  {
    t: 'Step 2b — wiring AppModule & resetting Redis in tests',
    body: `
${two(
  ts(`// app.module.ts
ThrottlerModule.forRootAsync({
  imports: [ThrottlerStorageModule],
  inject: [ConfigService, RedisThrottlerStorage],
  useFactory: (
    c: ConfigService<Env, true>,
    storage: RedisThrottlerStorage,
  ) => ({
    throttlers: throttlers(
      c.get('RATE_LIMIT_PER_MIN', { infer: true })),
    storage,
  }),
}),
HealthModule, // /health/live + /health/ready`, { sm: true, hl: [3, 4, 11, 14] }),
  cot(
    ts(`// db-reset.ts — run before every test file
const r = new Redis(process.env.REDIS_URL!);
const ks = await r.keys('thr:*');
if (ks.length) await r.del(...ks);
await r.quit();`, { sm: true, hl: [3, 4] }),
    box('Why clear thr:* between files?', 'Now that counters live in <b>Redis</b> instead of per-process RAM, file A can burn the 100-request quota of file B unless reset.', 'do2'),
  ),
)}
${box('Module export', `${c('ThrottlerStorageModule')} provides and exports ${c('RedisThrottlerStorage')} so ${c('ThrottlerModule.forRootAsync')} can inject the shared instance.`, 'lam')}`,
  },

  {
    t: 'Milestone 11 trap: double shutdown hook',
    body: `
${doubleHook()}
${vsd(
  `<p style="font-size:20px;margin:0 0 8px"><b>Calling quit() directly:</b></p>` +
  ts(`onApplicationShutdown() {
  return this.redis.quit();
}`, { sm: true, hl: [2] }) +
  `<p style="font-size:18px;margin:8px 0 0">Second parallel call throws <b class="do">"Connection is closed"</b> during shutdown.</p>`,
  `<p style="font-size:20px;margin:0 0 8px"><b>Memoize the closing promise (idempotent):</b></p>` +
  ts(`private dong?: Promise<unknown>;
onApplicationShutdown() {
  return (this.dong ??= this.redis.quit());
}`, { sm: true, hl: [3] }) +
  `<p style="font-size:18px;margin:8px 0 0">Called 2× or 10× — <b class="xanh">quit() runs exactly once</b>.</p>`,
)}`,
  },

  {
    t: 'Step 3 — health & graceful shutdown wiring',
    body: `
${two(
  cot(
    ts(`// setup-app.ts — shared by main.ts & e2e tests
export function cauHinhApp(app: NestExpressApplication) {
  const c: ConfigService<Env, true> = app.get(ConfigService);
  app.useBodyParser('json', {
    limit: c.get('BODY_LIMIT', { infer: true }),
  });
  app.set('trust proxy',
    c.get('TRUST_PROXY', { infer: true }));
  app.enableShutdownHooks();
  app.use(app.get(TatEm).middleware);
  return app;
}`, { sm: true, hl: [7, 9, 10] }),
    box('trust proxy', `${c('0')} = ignore ${c('X-Forwarded-For')}; ${c('1')} = trust one nginx hop so rate limiting sees the real client IP.`, 'lam'),
  ),
  shutdownSeq(),
  'r64',
)}
${box('Single source of truth', `Both ${c('main.ts')} and ${c('taoApp()')} in e2e tests call ${c('cauHinhApp(app)')}, guaranteeing tests exercise the exact production middleware.`, 'xanh')}`,
  },

  {
    t: 'Step 4a — five new e2e tests (moc11.e2e.spec.ts)',
    body: `
${ts(`// moc11.e2e.spec.ts — runs against real PostgreSQL + Redis (excerpts)
expect((await http().get('/health/live').expect(200)).body)
  .toEqual({ status: 'ok', info: {}, error: {}, details: {} });
for (let i = 0; i < 120; i++) await http().get('/health/live').expect(200);
const [a, b] = [await taoApp(), await taoApp()];
const ma: number[] = [];
for (let i = 0; i < 101; i++)
  ma.push((await request((i % 2 ? b : a).getHttpServer()).get('/rooms')).status);
expect(ma.slice(0, 100).every((m) => m === 200)).toBe(true); expect(ma[100]).toBe(429);`, { sm: true, hl: [4, 8, 9] })}
${bang(['#', 'Test in moc11.e2e.spec.ts', 'What it asserts'], [
  ['1', c('/health/live'), `Returns 200 with empty ${c('info/error/details')} — zero DB or Redis calls`],
  ['2', c('/health/ready'), `DB + Redis up; each key exposes only ${c("['responseTime', 'status']")} (no leaks)`],
  ['3', 'Public & unthrottled', `120 rapid calls to ${c('/health/live')} all return 200 (no token, no 429)`],
  ['4', 'Shared Redis throttler', `2 apps ${c('[a, b]')} alternating ${c('/rooms')}: 100 × 200 OK, #101 → 429`],
  ['5', 'Graceful shutdown', `After ${c('TatEm.onModuleDestroy()')}, response header flips to ${c('Connection: close')}`],
], { crit: true, co: 18 })}`,
  },

  {
    t: 'Step 4b — first run red & two testing traps',
    body: `
${term(` FAIL  |unit| src/config/env.schema.spec.ts > EnvSchema của lab-booking (mốc 5 → 10) > dev: mặc định đủ
AssertionError: expected { NODE_ENV: 'development', …(15) } to deeply equal { NODE_ENV: 'development', …(14) }
+   "SHUTDOWN_GRACE_MS": 0,
 Test Files  1 failed | 10 passed (11)
      Tests  1 failed | 49 passed (50)`, { sm: true, hl: [1, 3], title: 'vitest · first run after Milestone 11 wiring' })}
${box('Red for the right reason', `${c('env.schema.spec.ts')} pins every default key — adding ${c('SHUTDOWN_GRACE_MS')} must be a deliberate, reviewed update to the schema contract.`, 'xanh')}
${vsd(
  `<ul style="font-size:19px;margin:0;padding-left:22px">
    <li>Testing ${c('Connection: close')} without ${c('keep-alive')} passed even with middleware deleted (supertest closes by default)</li>
    <li>Shutdown test hit ${c('/rooms')} and got <b>429</b> because the rate-limit test right above it spent the shared Redis quota</li>
  </ul>`,
  `<ul style="font-size:19px;margin:0;padding-left:22px">
    <li>Send ${c(".set('Connection', 'keep-alive')")} explicitly so the test proves ${c('TatEm')} flips it to ${c('close')}</li>
    <li>Hit ${c('/health/live')} in the shutdown test — it skips the throttler and stays independent</li>
  </ul>`,
  '✗ Two surprises while writing moc11 tests',
  '✓ How we fixed both tests',
)}`,
  },

  {
    t: 'Step 5 — 52/52 green & proof that the tests bite',
    body: `
${two(
  term(` ✓ |unit| src/config/env.schema.spec.ts (5 tests) 100ms
 ✓ |db| src/bookings/dac-ta.e2e.spec.ts (6 tests) 2164ms
 ✓ |db| src/common/moc5.e2e.spec.ts (2 tests) 1112ms
 ✓ |db| src/common/pipeline.e2e.spec.ts (4 tests) 1294ms
 ✓ |db| src/common/moc4.e2e.spec.ts (5 tests) 1341ms
 ✓ |db| src/common/moc6.e2e.spec.ts (3 tests) 1634ms
 ✓ |db| src/health/moc11.e2e.spec.ts (5 tests) 2841ms
 ✓ |db| src/common/moc7.e2e.spec.ts (10 tests) 2064ms
 ✓ |db| src/realtime/moc10.e2e.spec.ts (5 tests) 3182ms
 … (+ 2 more passing db files: 7 tests)
 Test Files  11 passed (11)
      Tests  52 passed (52)`, { sm: true, hl: [7, 11, 12], title: 'vitest · full suite green' }),
  term(`# 1) remove @SkipThrottle() on HealthController
⎯⎯⎯⎯⎯⎯⎯ Failed Tests 1 ⎯⎯⎯⎯⎯⎯⎯
Error: expected 200 "OK", got 429 "Too Many Requests"
      Tests  1 failed | 2 passed (3)
# 2) remove Redis storage (back to RAM)
⎯⎯⎯⎯⎯⎯⎯ Failed Tests 1 ⎯⎯⎯⎯⎯⎯⎯
AssertionError: expected 200 to be 429
      Tests  1 failed | 3 passed (4)
# 3) remove app.use(TatEm.middleware)
⎯⎯⎯⎯⎯⎯⎯ Failed Tests 1 ⎯⎯⎯⎯⎯⎯⎯
AssertionError: expected 'keep-alive' to be 'close'
      Tests  1 failed | 4 passed (5)`, { sm: true, hl: [3, 7, 11], title: 'vitest · 3 deliberate breaks caught' }),
)}
${box('Mutation check = trust in your tests', 'Each protection was removed once and its matching test turned red with the <b>exact expected message</b>. Then all three CI jobs passed (11.3) and the stack passed restart experiments (11.5).', 'xanh')}`,
  },

  {
    t: 'Step 6 — CI pipeline (ci.yml) & one-command README',
    body: `
${flow([
  { t: 'git push / PR', s: 'triggers ci.yml', mau: '#336791' },
  { t: 'Job 1: kiem', s: 'lint · types · unit', mau: '#e08a1e' },
  { t: 'Job 2: e2e', s: 'Postgres · Redis · 52', mau: '#b85a2b' },
  { t: 'Job 3: anh', s: 'Docker build · smoke', mau: '#2f7d4f' },
], { h: 126, fs: 21 })}
${two(
  term(`# CI badge at top of README.md
…/actions/workflows/ci.yml/badge.svg?branch=main

# Run the entire stack in 3 lines
$ echo "JWT_SECRET=$(openssl rand -base64 33)" > .env
$ docker compose up -d --build --wait
$ curl -s http://127.0.0.1:42150/rooms`, { sm: true, hl: [5, 6, 7], title: 'README.md' }),
  steps([
    `Generate a fresh ${c('JWT_SECRET')} locally (never committed to git)`,
    `Build &amp; boot every service, waiting until healthchecks pass (${c('--wait')})`,
    `Verify the live API responds behind the load balancer on port ${c('42150')}`,
  ]),
)}
${box('CI proves it on every push', `The README badge links directly to ${c('ci.yml')} on ${c('main')} — any reviewer sees green status before cloning.`, 'xanh')}`,
  },

  {
    t: 'Adapting Milestone 11 to your own project',
    body: `
${icards([
  [iconSvg('<ellipse cx="12" cy="5" rx="9" ry="3"/><path d="M21 12c0 1.66-4 3-9 3s-9-1.34-9-3"/><path d="M3 5v14c0 1.66 4 3 9 3s9-1.34 9-3V5"/>', '#336791'),
    'TypeORM instead of Prisma', `No ${c('prisma generate')} stage needed, but migrations <b>must still run as a separate one-shot service</b> before APIs start.`],
  [iconSvg('<circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/>', '#e08a1e'),
    'No Redis in your stack?', 'An in-memory throttler is acceptable <b>only with one API replica</b> — document that constraint explicitly in your README.'],
  [iconSvg('<rect x="2" y="3" width="20" height="14" rx="2"/><line x1="8" y1="21" x2="16" y2="21"/><line x1="12" y1="17" x2="12" y2="21"/>', '#2f7d4f'),
    'Have a frontend app?', `Add it as another service behind the <b>same load balancer</b> so one entry port serves both UI and API, while ${c('/health/')} stays private.`],
  [iconSvg('<path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/><line x1="16" y1="13" x2="8" y2="13"/><line x1="16" y1="17" x2="8" y2="17"/>', '#b85a2b'),
    'Keep the 11.5 restart test', 'Running a restart-under-load test with real numbers and an explanation is your <b>strongest evidence in a project defence</b>.'],
], 2, { fs: 20 })}
${box('Same discipline, any domain', 'Whether you build a shop, clinic, or booking system, all six criteria apply unchanged — only service names differ.', 'lam')}`,
  },

  {
    t: 'Self-assessment rubric (10 points)',
    body: `
${scoreBar()}
${bang(['Area', 'Pts', 'Evidence required for full marks'], [
  ['Docker image', '2', `Builds from clean clone, runs as non-root ${c('node')}, pull size written in README`],
  ['Compose stack', '2', `${c('docker compose up -d --build --wait')} turns green starting from ${c('down -v')}`],
  ['Health probes', '2', `${c('/health/live')} &amp; ${c('/health/ready')} behave correctly; details blocked from public`],
  ['CI workflow', '2', `All 3 jobs (${c('kiem')}, ${c('e2e')}, ${c('anh')}) required on ${c('main')}; one deliberately red run per job`],
  ['Restart under load', '2', 'Measured restart-under-load experiment from 11.5 with numbers &amp; explanation'],
], { crit: true, co: 19 })}
${box('Before you submit', `Run ${c('docker compose down -v')} first — a stack that only works with leftover local volumes fails criterion 2.`, 'do2')}`,
  },

  {
    t: 'Exercise: diagnose three Milestone 11 bugs',
    body: `
<p style="margin:0;font-size:22px">A teammate deploys two API replicas behind nginx with Redis throttler and runs ${c('moc11.e2e.spec.ts')}. Diagnose the root cause and fix for each symptom:</p>
${steps([
  `On container stop, logs throw ${c('Error: Connection is closed')} inside ${c('RedisThrottlerStorage')}.`,
  `One IP sends 150 requests in 60 seconds and gets <b>zero 429s</b> (limit is 100/min).`,
  `Their ${c('Connection: close')} shutdown test still passes even after they delete ${c('app.use(TatEm.middleware)')}.`,
])}
${box('Answers',
  `<b>1)</b> Provider registered under two tokens (${c('RedisThrottlerStorage')} + ${c('ThrottlerStorage')}) ⇒ Nest calls ${c('onApplicationShutdown')} twice in parallel. Fix: ${c('return (this.dong ??= this.redis.quit())')}.<br>` +
  `<b>2)</b> ${c('ThrottlerModule')} fell back to RAM storage (2 replicas = 200 req/min). Fix: pass ${c('storage')} (${c('RedisThrottlerStorage')}) in ${c('forRootAsync')}.<br>` +
  `<b>3)</b> Supertest closes connections by default. Fix: add ${c(".set('Connection', 'keep-alive')")} to the request.`, 'xanh')}`,
  },

  {
    t: 'Check yourself',
    to: true,
    giua: true,
    body: `
<ol>
  <li>Why did ${c('env.schema.spec.ts')} turn red on the first Milestone 11 run — and why is that a good sign?</li>
  <li>Why must ${c('db-reset.ts')} delete ${c('thr:*')} keys from Redis before every e2e test file?</li>
  <li>How do you prove your new Milestone 11 tests actually catch regressions instead of passing by luck?</li>
</ol>
${box('Answers',
  `<b>1)</b> Adding ${c('SHUTDOWN_GRACE_MS')} changed the pinned default object; the test ensures every new env variable is intentional.<br>` +
  `<b>2)</b> Counters are shared in Redis across apps/files, so one test file would spend the rate limit of the next.<br>` +
  `<b>3)</b> Remove each protection once (${c('@SkipThrottle()')}, Redis ${c('storage')}, ${c('TatEm.middleware')}) and verify its test fails with the expected error.`, 'xanh')}`,
  },

  {
    t: 'Summary — Milestone 11 complete',
    to: true,
    giua: true,
    body: `
<ul>
  <li><b>One-command stack</b>: 4-stage non-root Docker, health-gated Compose with ${c('migrate')}, 2 API replicas &amp; nginx LB</li>
  <li><b>Shared rate limit</b>: ${c('RedisThrottlerStorage')} (${c('MULTI')}) with an idempotent shutdown hook (${c('this.dong ??=')})</li>
  <li><b>Health &amp; shutdown</b>: ${c('/health/live')}, ${c('/health/ready')}, ${c('TatEm')} (${c('Connection: close')})</li>
  <li><b>Verified</b>: 52/52 tests green, 3 breaks caught, 3-job CI green, 3-line README launch</li>
</ul>
${box('Next step', `Run the 10-point rubric on your own repo, push a clean PR through ${c('ci.yml')}, and keep your 11.5 restart numbers ready for defence.`, 'lam')}`,
  },
]);
