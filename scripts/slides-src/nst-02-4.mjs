/**
 * nst-02-4 — NestJS · Chapter 2 · Lesson 2.4 "Scopes and lifecycle hooks: singleton, request, transient, startup and shutdown"
 * Nguồn: ngu-canh/bai-web.html (Chapter 2 · Lesson 2.4). Output = chạy thật Node 22 / Nest 12 / Docker.
 */
import { lamDeck, ts, term, runTs, bang, two, cot, box, steps, icards, iconSvg, vsd, c } from './_nst-chung.mjs';

export const deck = {
  key: 'nst-02-4',
  code: 'NEST 2.4',
  title: 'Scopes and lifecycle hooks',
  sub: 'singleton · request · transient · startup & shutdown',
};

/* SVG 1: Everyday analogy — three scopes in a coffee shop. */
const coffeeShop = () => `<svg viewBox="0 0 1110 278" width="1110" height="278" font-family="Arial">
  <defs>
    <marker id="m-cs-b" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#336791"/></marker>
    <marker id="m-cs-o" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#e08a1e"/></marker>
    <marker id="m-cs-g" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#2f7d4f"/></marker>
  </defs>
  <!-- Card 1: Singleton -->
  <rect x="8" y="8" width="346" height="262" rx="14" fill="#eef4fa" stroke="#336791" stroke-width="3"/>
  <text x="181" y="40" text-anchor="middle" font-size="22" font-weight="800" fill="#245077">DEFAULT (Singleton)</text>
  <!-- 3 order pills pointing to 1 shared espresso machine -->
  <rect x="30" y="64" width="74" height="28" rx="6" fill="#fff" stroke="#336791" stroke-width="2"/><text x="67" y="84" text-anchor="middle" font-size="16" fill="#336791" font-weight="700">Req 1</text>
  <rect x="30" y="102" width="74" height="28" rx="6" fill="#fff" stroke="#336791" stroke-width="2"/><text x="67" y="122" text-anchor="middle" font-size="16" fill="#336791" font-weight="700">Req 2</text>
  <rect x="30" y="140" width="74" height="28" rx="6" fill="#fff" stroke="#336791" stroke-width="2"/><text x="67" y="160" text-anchor="middle" font-size="16" fill="#336791" font-weight="700">Req 3</text>
  <line x1="106" y1="78" x2="176" y2="108" stroke="#336791" stroke-width="2.5" marker-end="url(#m-cs-b)"/>
  <line x1="106" y1="116" x2="176" y2="116" stroke="#336791" stroke-width="2.5" marker-end="url(#m-cs-b)"/>
  <line x1="106" y1="154" x2="176" y2="124" stroke="#336791" stroke-width="2.5" marker-end="url(#m-cs-b)"/>
  <rect x="184" y="68" width="144" height="96" rx="12" fill="#336791"/>
  <text x="256" y="108" text-anchor="middle" font-size="19" font-weight="800" fill="#fff">1 Espresso</text>
  <text x="256" y="134" text-anchor="middle" font-size="19" font-weight="800" fill="#fff">Machine</text>
  <text x="181" y="206" text-anchor="middle" font-size="18" font-weight="700" fill="#245077">One shared instance</text>
  <text x="181" y="232" text-anchor="middle" font-size="16" fill="#555">Built at startup · shared by all</text>
  <text x="181" y="254" text-anchor="middle" font-size="16" fill="#245077" font-weight="700">Right ~95% of the time</text>

  <!-- Card 2: Request -->
  <rect x="382" y="8" width="346" height="262" rx="14" fill="#fff7ef" stroke="#e08a1e" stroke-width="3"/>
  <text x="555" y="40" text-anchor="middle" font-size="22" font-weight="800" fill="#b85a2b">Scope.REQUEST</text>
  <!-- 3 separate cups -->
  <rect x="404" y="70" width="90" height="84" rx="10" fill="#fff" stroke="#e08a1e" stroke-width="2.5"/>
  <text x="449" y="106" text-anchor="middle" font-size="17" font-weight="800" fill="#b85a2b">Cup #1</text>
  <text x="449" y="132" text-anchor="middle" font-size="16" fill="#666">Req 1</text>
  <rect x="510" y="70" width="90" height="84" rx="10" fill="#fff" stroke="#e08a1e" stroke-width="2.5"/>
  <text x="555" y="106" text-anchor="middle" font-size="17" font-weight="800" fill="#b85a2b">Cup #2</text>
  <text x="555" y="132" text-anchor="middle" font-size="16" fill="#666">Req 2</text>
  <rect x="616" y="70" width="90" height="84" rx="10" fill="#fff" stroke="#e08a1e" stroke-width="2.5"/>
  <text x="661" y="106" text-anchor="middle" font-size="17" font-weight="800" fill="#b85a2b">Cup #3</text>
  <text x="661" y="132" text-anchor="middle" font-size="16" fill="#666">Req 3</text>
  <text x="555" y="206" text-anchor="middle" font-size="18" font-weight="700" fill="#b85a2b">One fresh instance per order</text>
  <text x="555" y="232" text-anchor="middle" font-size="16" fill="#555">Created on arrival · GC after reply</text>
  <text x="555" y="254" text-anchor="middle" font-size="16" fill="#c0392b" font-weight="700">Bubbles up the entire chain</text>

  <!-- Card 3: Transient -->
  <rect x="756" y="8" width="346" height="262" rx="14" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="3"/>
  <text x="929" y="40" text-anchor="middle" font-size="22" font-weight="800" fill="#1f6b40">Scope.TRANSIENT</text>
  <!-- 2 consumers, each gets own logger -->
  <rect x="778" y="66" width="128" height="36" rx="8" fill="#fff" stroke="#2f7d4f" stroke-width="2"/>
  <text x="842" y="90" text-anchor="middle" font-size="16" font-weight="700" fill="#1f6b40">RoomsSvc</text>
  <rect x="948" y="66" width="132" height="36" rx="8" fill="#fff" stroke="#2f7d4f" stroke-width="2"/>
  <text x="1014" y="90" text-anchor="middle" font-size="16" font-weight="700" fill="#1f6b40">BookingsSvc</text>
  <line x1="842" y1="102" x2="842" y2="124" stroke="#2f7d4f" stroke-width="2.5" marker-end="url(#m-cs-g)"/>
  <line x1="1014" y1="102" x2="1014" y2="124" stroke="#2f7d4f" stroke-width="2.5" marker-end="url(#m-cs-g)"/>
  <rect x="778" y="130" width="128" height="40" rx="8" fill="#2f7d4f"/>
  <text x="842" y="156" text-anchor="middle" font-size="16" font-weight="700" fill="#fff">Logger #1</text>
  <rect x="948" y="130" width="132" height="40" rx="8" fill="#2f7d4f"/>
  <text x="1014" y="156" text-anchor="middle" font-size="16" font-weight="700" fill="#fff">Logger #2</text>
  <text x="929" y="206" text-anchor="middle" font-size="18" font-weight="700" fill="#1f6b40">One private copy per consumer</text>
  <text x="929" y="232" text-anchor="middle" font-size="16" fill="#555">Each injector configures its own</text>
  <text x="929" y="254" text-anchor="middle" font-size="16" fill="#1f6b40" font-weight="700">e.g. per-service logger context</text>
</svg>`;

/* SVG 2: Scope bubbling in Experiment 1. */
const bubbleGraph = () => `<svg viewBox="0 0 1110 326" width="1110" height="326" font-family="Arial">
  <defs>
    <marker id="m-bub-r" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#c0392b"/></marker>
    <marker id="m-bub-b" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#336791"/></marker>
    <marker id="m-bub-g" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#2f7d4f"/></marker>
  </defs>
  <!-- Legend -->
  <rect x="10" y="6" width="308" height="106" rx="10" fill="#fafafa" stroke="#d5d5d5" stroke-width="2"/>
  <text x="26" y="30" font-size="16" font-weight="800" fill="#404040">Scope after 3,003 requests:</text>
  <rect x="26" y="40" width="18" height="18" rx="4" fill="#fdf0ee" stroke="#c0392b" stroke-width="2"/><text x="54" y="55" font-size="16" fill="#a52a1d" font-weight="700">REQUEST (bubbles up)</text>
  <rect x="26" y="64" width="18" height="18" rx="4" fill="#eef4fa" stroke="#336791" stroke-width="2"/><text x="54" y="79" font-size="16" fill="#245077" font-weight="700">SINGLETON (stays 1×)</text>
  <rect x="26" y="88" width="18" height="18" rx="4" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2"/><text x="54" y="103" font-size="16" fill="#1f6b40" font-weight="700">TRANSIENT (per consumer)</text>

  <!-- Nodes -->
  <!-- RoomsController -->
  <rect x="380" y="12" width="350" height="68" rx="12" fill="#fdf0ee" stroke="#c0392b" stroke-width="3"/>
  <text x="555" y="42" text-anchor="middle" font-size="21" font-weight="800" fill="#a52a1d">RoomsController</text>
  <text x="555" y="66" text-anchor="middle" font-size="16" fill="#555">becomes REQUEST · built 3,003×</text>

  <!-- RoomsService -->
  <rect x="170" y="132" width="310" height="68" rx="12" fill="#fdf0ee" stroke="#c0392b" stroke-width="3"/>
  <text x="325" y="162" text-anchor="middle" font-size="21" font-weight="800" fill="#a52a1d">RoomsService</text>
  <text x="325" y="186" text-anchor="middle" font-size="16" fill="#555">becomes REQUEST · built 3,003×</text>

  <!-- BookingsService -->
  <rect x="740" y="132" width="340" height="68" rx="12" fill="#eef4fa" stroke="#336791" stroke-width="3"/>
  <text x="910" y="162" text-anchor="middle" font-size="21" font-weight="800" fill="#245077">BookingsService</text>
  <text x="910" y="186" text-anchor="middle" font-size="16" fill="#555">stays SINGLETON · built 1×</text>

  <!-- Db -->
  <rect x="10" y="246" width="210" height="68" rx="12" fill="#eef4fa" stroke="#336791" stroke-width="3"/>
  <text x="115" y="276" text-anchor="middle" font-size="21" font-weight="800" fill="#245077">Db</text>
  <text x="115" y="300" text-anchor="middle" font-size="16" fill="#555">stays SINGLETON · 1×</text>

  <!-- TenantService -->
  <rect x="290" y="246" width="340" height="68" rx="12" fill="#c0392b" stroke="#922217" stroke-width="3"/>
  <text x="460" y="276" text-anchor="middle" font-size="21" font-weight="800" fill="#fff">TenantService</text>
  <text x="460" y="300" text-anchor="middle" font-size="16" fill="#fde2e0">@Inject(REQUEST) · origin</text>

  <!-- AppLogger -->
  <rect x="740" y="246" width="340" height="68" rx="12" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="3"/>
  <text x="910" y="276" text-anchor="middle" font-size="21" font-weight="800" fill="#1f6b40">AppLogger</text>
  <text x="910" y="300" text-anchor="middle" font-size="16" fill="#555">TRANSIENT · 1 (Bookings) + 1/req</text>

  <!-- Arrows -->
  <!-- Bubbling UP: TenantService -> RoomsService -> RoomsController -->
  <line x1="415" y1="244" x2="360" y2="204" stroke="#c0392b" stroke-width="3.5" marker-end="url(#m-bub-r)"/>
  <text x="456" y="228" text-anchor="middle" font-size="16" font-weight="800" fill="#c0392b">bubbles UP ↑</text>
  <line x1="360" y1="130" x2="460" y2="84" stroke="#c0392b" stroke-width="3.5" marker-end="url(#m-bub-r)"/>
  <text x="496" y="118" text-anchor="middle" font-size="16" font-weight="800" fill="#c0392b">bubbles UP ↑</text>

  <!-- Normal dependencies -->
  <line x1="288" y1="280" x2="225" y2="280" stroke="#336791" stroke-width="2.5" marker-end="url(#m-bub-b)"/>
  <text x="256" y="270" text-anchor="middle" font-size="16" fill="#336791" font-weight="700">uses</text>

  <line x1="650" y1="80" x2="845" y2="128" stroke="#336791" stroke-width="2.5" marker-end="url(#m-bub-b)"/>
  <text x="786" y="96" text-anchor="middle" font-size="16" fill="#336791" font-weight="700">injects</text>

  <line x1="910" y1="202" x2="910" y2="242" stroke="#2f7d4f" stroke-width="2.5" marker-end="url(#m-bub-g)"/>
  <text x="984" y="227" text-anchor="middle" font-size="16" fill="#1f6b40" font-weight="700">1× at boot</text>

  <line x1="482" y1="176" x2="736" y2="262" stroke="#2f7d4f" stroke-width="2.5" stroke-dasharray="7 5" marker-end="url(#m-bub-g)"/>
  <text x="646" y="208" text-anchor="middle" font-size="16" fill="#1f6b40" font-weight="700">new copy / req</text>
</svg>`;

/* SVG 3: Benchmark visual comparison (latency + GC allocations). */
const benchBars = () => `<svg viewBox="0 0 1110 176" width="1110" height="176" font-family="Arial">
  <!-- Left: Latency -->
  <rect x="0" y="4" width="540" height="168" rx="12" fill="#fafafa" stroke="#d5d5d5" stroke-width="2"/>
  <text x="20" y="34" font-size="19" font-weight="800" fill="#404040">3,000 sequential requests (2 runs)</text>
  <text x="20" y="78" font-size="18" font-weight="700" fill="#1f6b40">singleton</text>
  <rect x="116" y="56" width="184" height="32" rx="6" fill="#2f7d4f"/>
  <text x="310" y="78" font-size="17" font-weight="700" fill="#1f6b40">1,968 / 1,934 ms</text>
  <text x="20" y="128" font-size="18" font-weight="700" fill="#a52a1d">request</text>
  <rect x="116" y="106" width="244" height="32" rx="6" fill="#c0392b"/>
  <text x="370" y="128" font-size="17" font-weight="700" fill="#a52a1d">2,598 / 2,577 ms</text>
  <text x="20" y="160" font-size="16" fill="#666">≈ 1/3 slower on this test machine (rough ms)</text>

  <!-- Right: Allocations -->
  <rect x="570" y="4" width="540" height="168" rx="12" fill="#fafafa" stroke="#d5d5d5" stroke-width="2"/>
  <text x="590" y="34" font-size="19" font-weight="800" fill="#404040">RoomsController instances built</text>
  <text x="590" y="78" font-size="18" font-weight="700" fill="#1f6b40">singleton</text>
  <rect x="686" y="56" width="12" height="32" rx="4" fill="#2f7d4f"/>
  <text x="710" y="78" font-size="18" font-weight="800" fill="#1f6b40">1 object total</text>
  <text x="590" y="128" font-size="18" font-weight="700" fill="#a52a1d">request</text>
  <rect x="686" y="106" width="286" height="32" rx="6" fill="#c0392b"/>
  <text x="982" y="128" font-size="18" font-weight="800" fill="#a52a1d">3,003×</text>
  <text x="590" y="160" font-size="16" fill="#666">+ 3,000 extra objects per provider for GC</text>
</svg>`;

/* SVG 4: Async race condition across await in a stateful singleton. */
const raceTimeline = () => `<svg viewBox="0 0 1110 256" width="1110" height="256" font-family="Arial">
  <!-- Time vertical guidelines -->
  <line x1="170" y1="26" x2="170" y2="244" stroke="#d8d8d8" stroke-width="2" stroke-dasharray="4 4"/>
  <line x1="380" y1="26" x2="380" y2="244" stroke="#d8d8d8" stroke-width="2" stroke-dasharray="4 4"/>
  <line x1="620" y1="26" x2="620" y2="244" stroke="#d8d8d8" stroke-width="2" stroke-dasharray="4 4"/>
  <line x1="840" y1="26" x2="840" y2="244" stroke="#d8d8d8" stroke-width="2" stroke-dasharray="4 4"/>
  <text x="170" y="18" text-anchor="middle" font-size="16" font-weight="700" fill="#666">0 ms</text>
  <text x="380" y="18" text-anchor="middle" font-size="16" font-weight="700" fill="#666">+20 ms</text>
  <text x="620" y="18" text-anchor="middle" font-size="16" font-weight="700" fill="#666">+30 ms</text>
  <text x="840" y="18" text-anchor="middle" font-size="16" font-weight="700" fill="#666">+100 ms</text>

  <!-- Lane 1: Request An -->
  <text x="10" y="66" font-size="18" font-weight="800" fill="#245077">Req A (an)</text>
  <rect x="170" y="36" width="180" height="46" rx="8" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <text x="260" y="65" text-anchor="middle" font-size="16" font-weight="700" fill="#245077">set field = 'an'</text>
  <line x1="350" y1="59" x2="836" y2="59" stroke="#336791" stroke-width="3" stroke-dasharray="8 6"/>
  <rect x="442" y="33" width="302" height="22" rx="4" fill="#fff"/>
  <text x="593" y="49" text-anchor="middle" font-size="16" fill="#555">await DB (100 ms) — yields event loop</text>
  <rect x="840" y="36" width="264" height="46" rx="8" fill="#fdf0ee" stroke="#c0392b" stroke-width="3"/>
  <text x="972" y="65" text-anchor="middle" font-size="17" font-weight="800" fill="#a52a1d">reads 'binh' → DATA LEAK!</text>

  <!-- Lane 2: Shared Singleton Field -->
  <text x="10" y="140" font-size="16" font-weight="800" fill="#b85a2b">this.nguoiDung</text>
  <rect x="170" y="110" width="208" height="46" rx="8" fill="#fff7ef" stroke="#e08a1e" stroke-width="2.5"/>
  <text x="274" y="139" text-anchor="middle" font-size="18" font-weight="800" fill="#b85a2b" font-family="Menlo,monospace">'an'</text>
  <rect x="380" y="110" width="724" height="46" rx="8" fill="#fdf0ee" stroke="#c0392b" stroke-width="2.5"/>
  <text x="742" y="139" text-anchor="middle" font-size="18" font-weight="800" fill="#a52a1d" font-family="Menlo,monospace">'binh'  ← overwritten while An awaited!</text>

  <!-- Lane 3: Request Binh -->
  <text x="10" y="214" font-size="18" font-weight="800" fill="#1f6b40">Req B (binh)</text>
  <rect x="380" y="184" width="176" height="46" rx="8" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="468" y="213" text-anchor="middle" font-size="16" font-weight="700" fill="#1f6b40">set field = 'binh'</text>
  <line x1="556" y1="207" x2="618" y2="207" stroke="#2f7d4f" stroke-width="3" stroke-dasharray="5 4"/>
  <rect x="620" y="184" width="184" height="46" rx="8" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="712" y="213" text-anchor="middle" font-size="16" font-weight="700" fill="#1f6b40">returns 'binh' ✓</text>
</svg>`;

/* SVG 5: Steam Christmas 2015 shared cache incident. */
const steamCache = () => `<svg viewBox="0 0 1110 240" width="1110" height="240" font-family="Arial">
  <defs>
    <marker id="m-st-b" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#336791"/></marker>
    <marker id="m-st-r" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#c0392b"/></marker>
  </defs>
  <!-- User A -->
  <rect x="14" y="16" width="214" height="82" rx="12" fill="#eef4fa" stroke="#336791" stroke-width="3"/>
  <text x="121" y="50" text-anchor="middle" font-size="20" font-weight="800" fill="#245077">User A</text>
  <text x="121" y="76" text-anchor="middle" font-size="16" fill="#555">opens /account</text>

  <!-- User B -->
  <rect x="14" y="138" width="214" height="82" rx="12" fill="#fff7ef" stroke="#e08a1e" stroke-width="3"/>
  <text x="121" y="172" text-anchor="middle" font-size="20" font-weight="800" fill="#b85a2b">User B</text>
  <text x="121" y="198" text-anchor="middle" font-size="16" fill="#555">opens /account</text>

  <!-- Shared HTTP Cache -->
  <rect x="384" y="24" width="356" height="188" rx="14" fill="#fdf0ee" stroke="#c0392b" stroke-width="3.5"/>
  <text x="562" y="58" text-anchor="middle" font-size="21" font-weight="800" fill="#a52a1d">Shared HTTP Cache</text>
  <text x="562" y="84" text-anchor="middle" font-size="16" fill="#666">misconfigured during DDoS defense</text>
  <rect x="404" y="102" width="316" height="88" rx="10" fill="#fff" stroke="#c0392b" stroke-width="2"/>
  <text x="562" y="132" text-anchor="middle" font-size="17" font-weight="800" fill="#a52a1d">Cached: User A's page</text>
  <text x="562" y="156" text-anchor="middle" font-size="16" fill="#555">billing address · email</text>
  <text x="562" y="178" text-anchor="middle" font-size="16" fill="#555">last digits of payment card</text>

  <!-- Origin -->
  <rect x="854" y="64" width="242" height="108" rx="12" fill="#eef4fa" stroke="#336791" stroke-width="3"/>
  <text x="975" y="108" text-anchor="middle" font-size="20" font-weight="800" fill="#245077">Steam Origin</text>
  <text x="975" y="136" text-anchor="middle" font-size="16" fill="#555">builds User A's page</text>
  <text x="975" y="158" text-anchor="middle" font-size="16" fill="#555">and sends it back</text>

  <!-- Arrows -->
  <line x1="230" y1="54" x2="378" y2="54" stroke="#336791" stroke-width="3" marker-end="url(#m-st-b)"/>
  <text x="306" y="42" text-anchor="middle" font-size="16" font-weight="700" fill="#245077">1. GET</text>

  <line x1="742" y1="100" x2="848" y2="100" stroke="#336791" stroke-width="3" marker-end="url(#m-st-b)"/>
  <text x="796" y="88" text-anchor="middle" font-size="16" font-weight="700" fill="#245077">forward</text>
  <line x1="848" y1="138" x2="744" y2="138" stroke="#c0392b" stroke-width="3" marker-end="url(#m-st-r)"/>
  <text x="796" y="162" text-anchor="middle" font-size="16" font-weight="700" fill="#a52a1d">stored!</text>

  <line x1="230" y1="164" x2="378" y2="164" stroke="#336791" stroke-width="3" marker-end="url(#m-st-b)"/>
  <text x="306" y="154" text-anchor="middle" font-size="16" font-weight="700" fill="#245077">2. GET</text>

  <line x1="380" y1="196" x2="232" y2="196" stroke="#c0392b" stroke-width="3.5" marker-end="url(#m-st-r)"/>
  <text x="306" y="220" text-anchor="middle" font-size="16" font-weight="800" fill="#a52a1d">User A's data!</text>
</svg>`;

/* SVG 6: Lifecycle hooks — startup (leaves-first) vs shutdown (root-first) mirror. */
const lifecycleMirror = () => `<svg viewBox="0 0 1110 348" width="1110" height="348" font-family="Arial">
  <defs>
    <marker id="m-lf-g" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#2f7d4f"/></marker>
    <marker id="m-lf-r" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#c0392b"/></marker>
    <marker id="m-lf-o" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#b85a2b"/></marker>
  </defs>
  <!-- Startup Column -->
  <text x="255" y="24" text-anchor="middle" font-size="20" font-weight="800" fill="#1f6b40">STARTUP — leaves-first (Db → Users → App)</text>
  <rect x="16" y="40" width="478" height="58" rx="10" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <text x="36" y="66" font-size="19" font-weight="800" fill="#245077">1. constructor()</text>
  <text x="476" y="66" text-anchor="end" font-size="16" fill="#555">sync only — never await</text>
  <text x="36" y="88" font-size="16" fill="#555">All providers instantiated (App, Users, Db)</text>

  <line x1="255" y1="98" x2="255" y2="118" stroke="#2f7d4f" stroke-width="3" marker-end="url(#m-lf-g)"/>

  <rect x="16" y="122" width="478" height="62" rx="10" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="3"/>
  <text x="36" y="149" font-size="19" font-weight="800" fill="#1f6b40">2. onModuleInit()</text>
  <text x="476" y="149" text-anchor="end" font-size="16" font-weight="700" fill="#1f6b40">awaited ✓</text>
  <text x="36" y="173" font-size="16" fill="#555">Db → Users → App · open DB pool here</text>

  <line x1="255" y1="184" x2="255" y2="204" stroke="#2f7d4f" stroke-width="3" marker-end="url(#m-lf-g)"/>

  <rect x="16" y="208" width="478" height="58" rx="10" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="36" y="234" font-size="19" font-weight="800" fill="#1f6b40">3. onApplicationBootstrap()</text>
  <text x="476" y="234" text-anchor="end" font-size="16" font-weight="700" fill="#1f6b40">awaited ✓</text>
  <text x="36" y="256" font-size="16" fill="#555">Db → Users → App · all modules initialized</text>

  <line x1="255" y1="266" x2="255" y2="286" stroke="#2f7d4f" stroke-width="3" marker-end="url(#m-lf-g)"/>

  <rect x="16" y="290" width="478" height="48" rx="10" fill="#2f7d4f"/>
  <text x="255" y="321" text-anchor="middle" font-size="19" font-weight="800" fill="#fff">4. app.listen(3000) resolves — ready</text>

  <!-- Center bridge -->
  <line x1="500" y1="196" x2="606" y2="196" stroke="#b85a2b" stroke-width="3.5" stroke-dasharray="7 5" marker-end="url(#m-lf-o)"/>
  <text x="553" y="182" text-anchor="middle" font-size="16" font-weight="800" fill="#b85a2b">SIGTERM</text>
  <text x="553" y="218" text-anchor="middle" font-size="16" fill="#666">close()</text>

  <!-- Shutdown Column -->
  <text x="855" y="24" text-anchor="middle" font-size="20" font-weight="800" fill="#a52a1d">SHUTDOWN — root-first (App → Users → Db)</text>
  <rect x="616" y="40" width="478" height="58" rx="10" fill="#fff7ef" stroke="#e08a1e" stroke-width="2.5"/>
  <text x="636" y="66" font-size="19" font-weight="800" fill="#b85a2b">1. onModuleDestroy()</text>
  <text x="1076" y="66" text-anchor="end" font-size="16" font-weight="700" fill="#b85a2b">awaited ✓</text>
  <text x="636" y="88" font-size="16" fill="#555">App → Users → Db · stop new work</text>

  <line x1="855" y1="98" x2="855" y2="118" stroke="#c0392b" stroke-width="3" marker-end="url(#m-lf-r)"/>

  <rect x="616" y="122" width="478" height="62" rx="10" fill="#fdf0ee" stroke="#c0392b" stroke-width="3"/>
  <text x="636" y="149" font-size="19" font-weight="800" fill="#a52a1d">2. beforeApplicationShutdown(sig)</text>
  <text x="1076" y="149" text-anchor="end" font-size="16" font-weight="700" fill="#a52a1d">awaited ✓</text>
  <text x="636" y="173" font-size="16" fill="#555">App → Users → Db · receives 'SIGTERM'</text>

  <line x1="855" y1="184" x2="855" y2="204" stroke="#c0392b" stroke-width="3" marker-end="url(#m-lf-r)"/>

  <rect x="616" y="208" width="478" height="58" rx="10" fill="#fdf0ee" stroke="#c0392b" stroke-width="2.5"/>
  <text x="636" y="234" font-size="19" font-weight="800" fill="#a52a1d">3. onApplicationShutdown(sig)</text>
  <text x="1076" y="234" text-anchor="end" font-size="16" font-weight="700" fill="#a52a1d">awaited ✓</text>
  <text x="636" y="256" font-size="16" fill="#555">App → Users → Db · DB closes LAST</text>

  <line x1="855" y1="266" x2="855" y2="286" stroke="#c0392b" stroke-width="3" marker-end="url(#m-lf-r)"/>

  <rect x="616" y="290" width="478" height="48" rx="10" fill="#b85a2b"/>
  <text x="855" y="321" text-anchor="middle" font-size="19" font-weight="800" fill="#fff">4. Process exits cleanly (ExitCode 0)</text>
</svg>`;

/* SVG 7: Docker stop timeline — HOOKS=1 vs HOOKS=0. */
const dockerStop = () => `<svg viewBox="0 0 1110 232" width="1110" height="232" font-family="Arial">
  <defs>
    <marker id="m-dk-g" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#2f7d4f"/></marker>
    <marker id="m-dk-r" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#c0392b"/></marker>
  </defs>
  <!-- Row 1: HOOKS=1 -->
  <rect x="4" y="8" width="1102" height="98" rx="12" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="22" y="48" font-size="20" font-weight="800" fill="#1f6b40">HOOKS=1</text>
  <text x="22" y="74" font-size="16" fill="#555">enableShutdownHooks()</text>

  <rect x="234" y="26" width="136" height="60" rx="10" fill="#fff" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="302" y="53" text-anchor="middle" font-size="18" font-weight="800" fill="#1f6b40">SIGTERM</text>
  <text x="302" y="76" text-anchor="middle" font-size="16" fill="#555">docker stop</text>

  <line x1="372" y1="56" x2="414" y2="56" stroke="#2f7d4f" stroke-width="3" marker-end="url(#m-dk-g)"/>

  <rect x="420" y="26" width="320" height="60" rx="10" fill="#fff" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="580" y="53" text-anchor="middle" font-size="18" font-weight="800" fill="#1f6b40">Nest runs shutdown hooks</text>
  <text x="580" y="76" text-anchor="middle" font-size="16" fill="#555">App → Users → Db (awaits 100 ms)</text>

  <line x1="742" y1="56" x2="790" y2="56" stroke="#2f7d4f" stroke-width="3" marker-end="url(#m-dk-g)"/>

  <rect x="796" y="26" width="292" height="60" rx="10" fill="#2f7d4f"/>
  <text x="942" y="53" text-anchor="middle" font-size="19" font-weight="800" fill="#fff">Stopped in 0.2 s</text>
  <text x="942" y="76" text-anchor="middle" font-size="16" fill="#dff3e7">ExitCode = 0 · graceful</text>

  <!-- Row 2: HOOKS=0 -->
  <rect x="4" y="122" width="1102" height="102" rx="12" fill="#fdf0ee" stroke="#c0392b" stroke-width="2.5"/>
  <text x="22" y="164" font-size="20" font-weight="800" fill="#a52a1d">HOOKS=0</text>
  <text x="22" y="190" font-size="16" fill="#555">default (missing call)</text>

  <rect x="234" y="142" width="136" height="60" rx="10" fill="#fff" stroke="#c0392b" stroke-width="2.5"/>
  <text x="302" y="169" text-anchor="middle" font-size="18" font-weight="800" fill="#a52a1d">SIGTERM</text>
  <text x="302" y="192" text-anchor="middle" font-size="16" fill="#555">ignored (PID 1)</text>

  <line x1="372" y1="172" x2="578" y2="172" stroke="#c0392b" stroke-width="3" stroke-dasharray="8 6" marker-end="url(#m-dk-r)"/>
  <text x="475" y="158" text-anchor="middle" font-size="17" font-weight="800" fill="#a52a1d">Docker waits 10 s…</text>
  <text x="475" y="196" text-anchor="middle" font-size="16" fill="#666">no hook runs</text>

  <rect x="584" y="142" width="156" height="60" rx="10" fill="#fff" stroke="#c0392b" stroke-width="2.5"/>
  <text x="662" y="169" text-anchor="middle" font-size="18" font-weight="800" fill="#a52a1d">SIGKILL</text>
  <text x="662" y="192" text-anchor="middle" font-size="16" fill="#555">hard kill</text>

  <line x1="742" y1="172" x2="790" y2="172" stroke="#c0392b" stroke-width="3" marker-end="url(#m-dk-r)"/>

  <rect x="796" y="142" width="292" height="60" rx="10" fill="#c0392b"/>
  <text x="942" y="169" text-anchor="middle" font-size="19" font-weight="800" fill="#fff">Killed at 10.1 s</text>
  <text x="942" y="192" text-anchor="middle" font-size="16" fill="#fde2e0">ExitCode = 137 · cuts traffic</text>
</svg>`;

const icoLayers = iconSvg('<polygon points="12 2 2 7 12 12 22 7 12 2"/><polyline points="2 17 12 22 22 17"/><polyline points="2 12 12 17 22 12"/>', '#336791');
const icoBolt = iconSvg('<polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"/>', '#e08a1e');
const icoShield = iconSvg('<path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/>', '#c0392b');
const icoPower = iconSvg('<path d="M18.36 6.64a9 9 0 1 1-12.73 0"/><line x1="12" y1="2" x2="12" y2="12"/>', '#2f7d4f');

export const slides = lamDeck({ chuong: 'Chapter 2 — Modules and the DI', bai: '2.4' }, [
  {
    cover: true,
    t: 'Scopes &amp; lifecycle hooks',
    sub: 'How many of you are there, and when do you wake up?<br>Singleton · Request · Transient · Startup · Shutdown',
  },

  {
    t: 'What you will get from this lesson',
    body: icards([
      [icoLayers, 'Three DI scopes', 'Singleton (default), <b>REQUEST</b>, and <b>TRANSIENT</b> — and why singleton is right ~95% of the time.'],
      [icoBolt, 'Scope bubbling &amp; real cost', 'How one request-scoped provider or ' + c('@Inject(REQUEST)') + ' pulls the whole chain into per-request creation.'],
      [icoShield, 'The shared-state leak', 'Why single-threaded Node still leaks User B’s data to User A across ' + c('await') + ' — plus Steam’s 2015 incident.'],
      [icoPower, 'Startup, shutdown &amp; Docker', 'The five lifecycle hooks, exact leaves-first vs root-first order, and why ' + c('enableShutdownHooks()') + ' saves 10 s on deploy.'],
    ], 2, { fs: 20 }) +
    box('Coming from Spring Boot?', 'Compare NestJS ' + c('onModuleInit') + ' / ' + c('onModuleDestroy') + ' with ' + c('@PostConstruct') + ' / ' + c('@PreDestroy') + ', and NestJS ' + c('REQUEST') + ' / ' + c('TRANSIENT') + ' with Spring’s ' + c('request') + ' / ' + c('prototype') + ' scopes.', 'lam'),
  },

  {
    t: 'Everyday example first: a busy coffee shop',
    body: coffeeShop() +
      two(
        box('Why default to singleton?', 'Building the espresso machine <b>once at opening</b> is why NestJS is fast. Buying a new machine for every latte would crush throughput.', 'xanh'),
        box('When the other 5% matter', 'Some objects hold per-consumer config (a logger context) or per-request context — knowing the trade-offs stops accidental slowdowns and leaks.', ''),
      ),
  },

  {
    t: 'The three provider scopes in NestJS',
    body: bang(
      ['Scope', 'When created', 'Bubbles up?', 'Typical use', 'Watch out for'],
      [
        [c('Scope.DEFAULT') + '<br><span class="nho">(singleton)</span>', 'Once at app startup', 'No', 'Services, repositories, DB pools (~95%)', 'Never store per-request data in a field'],
        [c('Scope.REQUEST'), 'Once per incoming HTTP request', '<span class="do">Yes — all dependants</span>', 'Per-request context (rare; prefer CLS)', 'Rebuilds services &amp; controllers every request'],
        [c('Scope.TRANSIENT'), 'Once per consumer that injects it', 'No (except inside a request chain)', 'Per-consumer stateful helpers (e.g. ' + c('AppLogger') + ')', 'Not shared across modules or services'],
      ],
      { crit: true, co: 19 },
    ) +
    ts(`@Injectable()                           class Db {}            // Scope.DEFAULT (singleton)
@Injectable({ scope: Scope.REQUEST })   class TenantRequest {} // 1 new instance per HTTP request
@Injectable({ scope: Scope.TRANSIENT }) class AppLogger {}     // 1 private copy per consumer`, { sm: true }) +
    box('Rule of thumb', 'Keep providers <b>singleton</b> by default. Reach for ' + c('TRANSIENT') + ' when each consumer needs its own instance; avoid ' + c('REQUEST') + ' unless you measured the bubbling cost.', 'xanh'),
  },

  {
    t: 'Experiment 1: counting instances (setup)',
    body: two(
      cot(
        ts(`@Injectable() class Db { constructor() { tao('Db'); } }
@Injectable({ scope: Scope.TRANSIENT })
class AppLogger {
  ctx = '?'; constructor() { tao('AppLogger'); }
  setContext(c: string) { this.ctx = c; return this; }
}
@Injectable({ scope: Scope.REQUEST })
class TenantRequest {
  constructor(private db: Db,
    @Inject(REQUEST) private req: Request) {
    tao('TenantService');
  }
}`, { sm: true, hl: [2, 7, 10] }),
        box('Counting constructor calls', c('tao(name)') + ' increments ' + c('dem[name]') + ' in every constructor so we can print exact counts at startup and after requests.', ''),
      ),
      cot(
        ts(`// ngam: NO scope option, only @Inject(REQUEST)
@Injectable() class T {
  constructor(
    @Inject(REQUEST) private req: Request) {
    tao('TenantService');
  }
}
@Injectable() class RoomsService {
  constructor(readonly t: TenantService,
              readonly log: AppLogger) {
    tao('RoomsService'); log.setContext('Rooms');
  }
}`, { sm: true, hl: [4] }),
        box('Also in AppModule', c('BookingsService') + ' injects only ' + c('AppLogger') + ' (not ' + c('TenantService') + '). ' + c('RoomsController') + ' injects both services. We run 3 modes: <b>singleton</b>, <b>ngam</b>, <b>request</b>.', 'lam'),
      ),
    ),
  },

  {
    t: 'Experiment 1: real counts across three modes',
    body: term(`## CHE_DO=singleton — sau khởi động:
  {"Db":1,"AppLogger":2,"TenantService":1,"BookingsService":1,"RoomsService":1,"RoomsController":1}
  GET /rooms (x-tenant: hust) → {"tenant":"hust","log1":"Rooms","log2":"Bookings"}
  sau 3 request:
  {"Db":1,"AppLogger":2,"TenantService":1,"BookingsService":1,"RoomsService":1,"RoomsController":1}
## CHE_DO=ngam — sau khởi động: {"Db":1,"AppLogger":1,"BookingsService":1}
  sau 3 request:
  {"Db":1,"AppLogger":4,"BookingsService":1,"TenantService":3,"RoomsService":3,"RoomsController":3}
## CHE_DO=request — sau khởi động: {"Db":1,"AppLogger":1,"BookingsService":1}`, { sm: true, hl: [2, 6, 8] }) +
    bang(
      ['Mode', 'What happened'],
      [
        [c('singleton'), 'Everything built once at startup. ' + c('AppLogger') + ' = 2 (transient gave Rooms &amp; Bookings separate contexts).'],
        [c('ngam') + ' (implicit)', 'No ' + c('scope') + ' option — only ' + c('@Inject(REQUEST)') + '. Still built Tenant, Rooms, and Controller <b>per request</b>!'],
        [c('request'), 'Identical counts to ' + c('ngam') + '. ' + c('Db') + ' and ' + c('BookingsService') + ' stay singletons (not on the chain).'],
      ],
      { crit: true, co: 18 },
    ),
  },

  {
    t: 'Scope bubbling: one REQUEST infects the chain',
    body: bubbleGraph() +
      two(
        box('Injecting REQUEST is a declaration', 'Even without ' + c('{ scope: Scope.REQUEST }') + ', writing ' + c('@Inject(REQUEST)') + ' silently turns the provider — and every dependant above it — into request scope.', 'do2'),
        box('Notice what stays singleton', 'Dependencies <b>below</b> (' + c('Db') + ') and sibling branches (' + c('BookingsService') + ') stay singletons. ' + c('AppLogger') + ' is built 1× for Bookings + 1× per request for Rooms.', 'lam'),
      ),
  },

  {
    t: 'What request scope actually costs',
    body: term(`singleton:  3000 request tuần tự: 1968 ms; RoomsController đã tạo 1 lần
request:    3000 request tuần tự: 2598 ms; RoomsController đã tạo 3003 lần
singleton:  3000 request tuần tự: 1934 ms; RoomsController đã tạo 1 lần
request:    3000 request tuần tự: 2577 ms; RoomsController đã tạo 3003 lần`, { sm: true, hl: [2, 4] }) +
      benchBars() +
      two(
        box('The real danger: chain effect', 'With a real DB query the relative ms gap shrinks, but one request-scoped provider in a shared module can turn <b>half the app</b> per-request.', 'do2'),
        box('Keep it singleton (Chapter 6)', 'Need tenant id, request id, or current user deep inside services? Pass parameters, or use ' + c('AsyncLocalStorage') + ' via ' + c('nestjs-cls') + '.', 'xanh'),
      ),
  },

  {
    t: 'Experiment 2: the shared-state leak',
    body: runTs(`@Injectable() class ProfileService {          // singleton — ONE instance
  private nguoiDung = '';                     // ⚠ request state in a field
  async hoSo(user: string) {
    this.nguoiDung = user;
    await ngu(user === 'an' ? 100 : 10);      // An's DB query is slower
    return { hoiBoi: user, traVe: \`hồ sơ + số điện thoại của \${this.nguoiDung}\` };
  }
  async hoSoDung(user: string) {              // fix: keep in parameter
    await ngu(user === 'an' ? 100 : 10);
    return { hoiBoi: user, traVe: \`hồ sơ + số điện thoại của \${user}\` }; }
}`, `## singleton giữ trạng thái
An   nhận: {"hoiBoi":"an","traVe":"hồ sơ + số điện thoại của binh"}
Bình nhận: {"hoiBoi":"binh","traVe":"hồ sơ + số điện thoại của binh"}
## SUA=1
An   nhận: {"hoiBoi":"an","traVe":"hồ sơ + số điện thoại của an"}
Bình nhận: {"hoiBoi":"binh","traVe":"hồ sơ + số điện thoại của binh"}`, { hl: [2, 4, 5], hlOut: [2, 5] }) +
      `<p style="margin:0;font-size:21px">An requested her own profile and received <b class="do">Bình’s phone number</b> — reproduced 3 out of 3 runs. With <code class="i">SUA=1</code>, both users receive their own data.</p>`,
  },

  {
    t: 'Why single-threaded Node still leaks across await',
    body: raceTimeline() +
      vsd(
        `<p style="font-size:19px;margin:0"><b>Stateful singleton field</b></p><p style="font-size:18px;margin:6px 0 0">Node has one JS thread, <b>but every ${c('await')} yields</b> to another request. A field like ${c('this.nguoiDung')} is shared memory between all users.</p>`,
        `<p style="font-size:19px;margin:0"><b>Stateless singleton (boring &amp; safe)</b></p><p style="font-size:18px;margin:6px 0 0">Keep per-request data in <b>function parameters and local variables</b> (or ${c('nestjs-cls')} in Ch 6). Each async call keeps its own closure.</p>`,
        '✗ Temptation that leaks',
        '✓ Keep singletons stateless',
      ),
  },

  {
    t: 'Real incident: Steam, Christmas Day 2015',
    body: steamCache() +
      two(
        box('What happened (25 Dec 2015)', 'Under a DDoS attack, Steam’s caching partner deployed a config that cached logged-in pages for <b>~90 minutes</b>. Valve (30 Dec 2015) reported <b>~34,000 accounts</b> exposed: billing address, email, and last card digits.', 'do2'),
        box('Same root cause, different layer', 'An HTTP cache instead of a Nest service, yet the exact same bug: <b>per-user data stored in a place shared by all requests</b>.<br><b>Review rule:</b> “Is this per-user data, and is this object shared?”', 'lam'),
      ),
  },

  {
    t: 'Lifecycle hooks: startup &amp; shutdown mirror',
    body: lifecycleMirror() +
      box('Why open DB pools in onModuleInit — not constructor?', 'A JavaScript <b>constructor cannot be awaited</b>. Nest awaits async ' + c('onModuleInit') + ' hooks leaves-first so the pool is open before ' + c('UsersService') + ' runs and before ' + c('app.listen()') + ' accepts traffic. On shutdown, root closes first so the DB closes <b>last</b>.', 'lam'),
  },

  {
    t: 'Experiment 3: wiring the five hooks &amp; Docker',
    body: ts(`@Injectable() class S implements OnModuleInit, OnApplicationBootstrap,
  OnModuleDestroy, BeforeApplicationShutdown, OnApplicationShutdown {
  constructor() { log(\`\${ten}: constructor\`); }
  async onModuleInit() {
    if (ten === 'DbService') { log(\`\${ten}: onModuleInit — mở pool…\`); await ngu(200); }
    log(\`\${ten}: onModuleInit xong\`);
  }
  onApplicationBootstrap() { log(\`\${ten}: onApplicationBootstrap\`); }
  onModuleDestroy() { log(\`\${ten}: onModuleDestroy\`); }
  async beforeApplicationShutdown(sig?: string) {
    log(\`\${ten}: beforeApplicationShutdown(\${sig})\`); if (ten === 'DbService') await ngu(100); }
  onApplicationShutdown(sig?: string) { log(\`\${ten}: onApplicationShutdown(\${sig})\`); }
}
// AppModule → UsersModule → DbModule;  if (HOOKS !== '0') app.enableShutdownHooks();`, { sm: true, hl: [5, 10, 11, 14] }) +
      term(`$ docker run -d --name nst-run-hook1 -e HOOKS=1 … nst-node:22 node dist/b24/hooks.js
$ sleep 3
$ docker stop nst-run-hook1          # sends SIGTERM; after 10 s → SIGKILL
$ docker inspect -f '{{.State.ExitCode}}' nst-run-hook1`, { sm: true, title: 'terminal · Docker (node is PID 1)' }),
  },

  {
    t: 'Experiment 3: real startup &amp; shutdown log',
    body: two(
      term(`+  65 ms  AppService: constructor
+  66 ms  UsersService: constructor
+  66 ms  DbService: constructor
+  70 ms  DbService: onModuleInit — mở pool…
+ 271 ms  DbService: onModuleInit xong
+ 271 ms  UsersService: onModuleInit xong
+ 271 ms  AppService: onModuleInit xong
+ 272 ms  DbService: onApplicationBootstrap
+ 274 ms  đang nghe — pid 1, chờ tín hiệu
+2772 ms  AppService: onModuleDestroy
+2772 ms  AppService: beforeApplicationShutdown(SIGTERM)
+2772 ms  DbService: beforeApplicationShutdown(SIGTERM)
+2873 ms  AppService: onApplicationShutdown(SIGTERM)
docker stop mất 0.2 s`, { sm: true, title: 'HOOKS=1 · docker stop (excerpt)', hl: [4, 5, 10, 12, 13] }),
      steps([
        '<span style="font-size:19px"><b>+65–66 ms:</b> All constructors run first (sync).</span>',
        '<span style="font-size:19px"><b>+70 → +271 ms:</b> Nest <i>awaits</i> ' + c('DbService.onModuleInit') + ' (200 ms) before Users &amp; App init.</span>',
        '<span style="font-size:19px"><b>+272 → +274 ms:</b> ' + c('onApplicationBootstrap') + ' runs leaves-first, then ' + c('listen') + ' opens port 3000.</span>',
        '<span style="font-size:19px"><b>+2772 → +2873 ms:</b> Mirror shutdown (' + c('App') + ' → ' + c('Users') + ' → ' + c('Db') + '); Db’s 100 ms await delays final hook → <b>0.2 s, exit 0</b>.</span>',
      ]),
      'r64',
    ) + box('Key takeaway', 'Async hooks are <b>strictly awaited</b>: ' + c('UsersService') + ' waited 200 ms for the DB pool to open, and ' + c('onApplicationShutdown') + ' waited 100 ms for ' + c('DbService.beforeApplicationShutdown') + ' to finish.', 'xanh'),
  },

  {
    t: 'The Docker trap: forgetting enableShutdownHooks()',
    body: dockerStop() +
      two(
        term(`## HOOKS=1 — docker stop
docker stop mất 0.2 s
HOOKS=1 ExitCode=0
## HOOKS=0 — docker stop
docker stop mất 10.1 s
HOOKS=0 ExitCode=137`, { sm: true, hl: [2, 3, 5, 6] }),
        box('Why every deploy pays the price', 'Without ' + c('app.enableShutdownHooks()') + ', Node as <b>PID 1</b> ignores ' + c('SIGTERM') + '. No destroy hook runs, Docker waits its full <b>10 seconds</b>, then sends ' + c('SIGKILL') + ' (exit <b>137</b>) — cutting in-flight requests on every deploy and rollback.', 'do2'),
        'r46',
      ),
  },

  {
    t: 'On the job &amp; key terms',
    body: bang(
      ['Term', 'Meaning'],
      [
        [c('Scope.DEFAULT'), 'Singleton: one instance for the app lifetime (default).'],
        [c('Scope.REQUEST'), 'New instance per incoming request; bubbles up to every dependant.'],
        [c('Scope.TRANSIENT'), 'New instance for every consumer that injects it.'],
        [c('REQUEST') + ' token', 'Injects the current request object; implicitly enables request scope.'],
        [c('enableShutdownHooks'), 'Makes Nest listen for ' + c('SIGTERM') + '/' + c('SIGINT') + ' and run destroy/shutdown hooks.'],
      ],
      { crit: true, co: 19 },
    ) +
    two(
      box('Ops question on K8s / Docker', '“Does it shut down gracefully?” Proof = Experiment 3: ordered hook logs, ' + c('docker stop') + ' under 1 s, <b>exit&nbsp;0</b>.', 'xanh'),
      box('Code review red flag', 'Spot ' + c('private currentUser') + ' or ' + c('this.tenant =') + ' in an ' + c('@Injectable()') + ' with no scope? Stop and recall Experiment 2.', 'do2'),
    ),
  },

  {
    t: 'Practice (15 min): fix with Scope.REQUEST?',
    body: `<p style="margin:0;font-size:21px"><b>Task:</b> Keep the field in ${c('ProfileService')} <i>without</i> changing ${c('hoSo()')}. Mark ${c('ProfileService')} as ${c('Scope.REQUEST')}, count how many ${c('MeController')} instances are created for 2 requests, and decide: is this a good fix?</p>` +
      ts(`@Injectable({ scope: Scope.REQUEST })      // only change to ProfileService; keep this.nguoiDung
class ProfileService { private nguoiDung = ''; /* hoSo() unchanged */ }
@Controller('me') class MeController { constructor(private p: ProfileService) { demMe++; } }`, { sm: true, hl: [1, 3] }) +
      term(`An   nhận: {"hoiBoi":"an","traVe":"hồ sơ + số điện thoại của an"}
Bình nhận: {"hoiBoi":"binh","traVe":"hồ sơ + số điện thoại của binh"}
MeController đã tạo: 2 lần`, { sm: true, hl: [3] }) +
      vsd(
        `<p style="font-size:19px;margin:0"><b>Fixing via Scope.REQUEST</b></p><p style="font-size:18px;margin:6px 0 0">Leak disappears (each request gets its own field), <b>but</b> ${c('MeController')} is now rebuilt per request (2 for 2) — and so is everything depending on ${c('ProfileService')}.</p>`,
        `<p style="font-size:19px;margin:0"><b>Fixing via parameters (better)</b></p><p style="font-size:18px;margin:6px 0 0">Pass ${c('user')} as a parameter / local variable. Zero bubbling, zero extra allocations, and ${c('ProfileService')} stays a plain, testable singleton.</p>`,
        '⚠ Works, but expensive',
        '✓ Cheaper &amp; cleaner fix',
      ),
  },

  {
    t: 'Check yourself',
    to: true,
    giua: true,
    body: `<ol>
<li>Why did adding ${c('@Inject(REQUEST)')} to ${c('TenantService')} cause ${c('RoomsController')} to be built <b>3,003 times</b> even without ${c('Scope.REQUEST')}?</li>
<li>Node.js runs JavaScript on a single thread — how did An still receive Bình’s phone number in Experiment 2?</li>
<li>Why do startup hooks run <b>leaves-first</b> while shutdown hooks run <b>root-first</b>, and what happens in Docker if ${c('enableShutdownHooks()')} is missing?</li>
</ol>` +
      box('Answers', '1) Injecting ' + c('REQUEST') + ' implicitly makes a provider request-scoped, and scope bubbles up to every dependant (' + c('TenantService → RoomsService → RoomsController') + '). 2) Every ' + c('await') + ' yields the event loop; Bình’s request overwrote the shared singleton field while An’s query awaited. 3) So the DB opens first before callers use it and closes last after callers stop; without ' + c('enableShutdownHooks()') + ', PID 1 ignores ' + c('SIGTERM') + ' → 10 s hang → ' + c('SIGKILL') + ' (exit 137).', 'xanh'),
  },

  {
    t: 'Summary',
    to: true,
    giua: true,
    body: `<ul>
<li>Default to <b>singletons</b>; pass per-request data via parameters (or ${c('nestjs-cls')} in Ch 6)</li>
<li><b>Request scope bubbles up</b> the chain; ${c('@Inject(REQUEST)')} alone triggers it</li>
<li>A field on a singleton is <b>shared memory</b> across users — every ${c('await')} can leak</li>
<li>Init hooks run <b>leaves-first</b> and are awaited; shutdown hooks run <b>root-first</b></li>
<li>In Docker, always call ${c('app.enableShutdownHooks()')} — avoid 10 s waits and exit 137</li>
</ul>` +
      box('Go deeper', 'Node.js 17.3 (PID 1 &amp; graceful shutdown) · Docker 1.3 (container lifecycle) · Spring Boot 3.4 (bean lifecycle &amp; scopes) · <b>docs.nestjs.com/fundamentals/injection-scopes</b> &amp; <b>lifecycle-events</b>', 'lam'),
  },
]);
