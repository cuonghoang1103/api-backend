/**
 * sb-07-2 — Spring Boot · Chapter 7 · Lesson 7.2 "Lazy vs eager, LazyInitializationException and open-in-view".
 * Source: ngu-canh/bai-web.html (C7App profiles e72cli & e72 on Spring Boot 4.1.2, Hibernate ORM 7.4.13.Final,
 * HikariCP 7.0.2 pool=5 timeout=2000ms virtual threads, PostgreSQL 16.15).
 */
import { lamDeck, java, term, runJava, bang, two, cot, box, icards, iconSvg, vsd, c } from './_sb-chung.mjs';

export const deck = {
  key: 'sb-07-2',
  code: 'SB 7.2',
  title: 'Lazy vs eager, LazyInitializationException and open-in-view',
  sub: 'FetchType · HibernateProxy · open-in-view · HikariCP pool starvation',
};

/* Thin-stroke icons (24x24) for icards */
const icBolt = (m = '#c0392b') => iconSvg('<polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"/>', m);
const icBox = (m = '#336791') => iconSvg('<path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z"/><polyline points="3.27 6.96 12 12.01 20.73 6.96"/><line x1="12" y1="22.08" x2="12" y2="12"/>', m);
const icClock = (m = '#e08a1e') => iconSvg('<circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/>', m);
const icShield = (m = '#2f7d4f') => iconSvg('<path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/><polyline points="9 12 11 14 15 10"/>', m);
const icAlert = (m = '#c0392b') => iconSvg('<path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"/><line x1="12" y1="9" x2="12" y2="13"/><line x1="12" y1="17" x2="12.01" y2="17"/>', m);
const icLayers = (m = '#336791') => iconSvg('<polygon points="12 2 2 7 12 12 22 7 12 2"/><polyline points="2 17 12 22 22 17"/><polyline points="2 12 12 17 22 12"/>', m);
const icSettings = (m = '#2f7d4f') => iconSvg('<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 1 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 1 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 1 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 1 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z"/>', m);
const icDb = (m = '#b85a2b') => iconSvg('<ellipse cx="12" cy="5" rx="9" ry="3"/><path d="M21 12c0 1.66-4 3-9 3s-9-1.34-9-3"/><path d="M3 5v14c0 1.66 4 3 9 3s9-1.34 9-3V5"/>', m);

/* SVG 1: Library reading room metaphor (LAZY vs EAGER vs open-in-view) */
const librarySvg = () => `<svg viewBox="0 0 1110 285" width="1110" height="285" font-family="Arial">
  <defs><marker id="mLib" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#666"/></marker></defs>
  <rect x="10" y="8" width="346" height="268" rx="14" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <text x="183" y="38" text-anchor="middle" font-size="22" font-weight="800" fill="#245077">LAZY · claim slip</text>
  <rect x="64" y="56" width="88" height="62" rx="8" fill="#fff" stroke="#336791" stroke-width="2.5"/>
  <line x1="80" y1="76" x2="136" y2="76" stroke="#336791" stroke-width="3" stroke-linecap="round"/>
  <line x1="80" y1="90" x2="124" y2="90" stroke="#99b7d2" stroke-width="3" stroke-linecap="round"/>
  <line x1="80" y1="104" x2="112" y2="104" stroke="#99b7d2" stroke-width="3" stroke-linecap="round"/>
  <line x1="160" y1="87" x2="206" y2="87" stroke="#666" stroke-width="2.5" marker-end="url(#mLib)"/>
  <rect x="218" y="52" width="60" height="72" rx="6" fill="#d9b99b" stroke="#7a4b24" stroke-width="2.5"/>
  <circle cx="248" cy="92" r="13" fill="#c0392b"/>
  <path d="M242,87 v-6 a6,6 0 0 1 12,0 v6" fill="none" stroke="#fff" stroke-width="2.5"/>
  <rect x="242" y="87" width="12" height="10" rx="2" fill="#fff"/>
  <text x="183" y="156" text-anchor="middle" font-size="18" fill="#333">cheap to carry — “chapter is inside”</text>
  <text x="183" y="182" text-anchor="middle" font-size="18" fill="#555">useless once the reading room closes</text>
  <rect x="30" y="206" width="306" height="46" rx="10" fill="#fdf0ee" stroke="#c0392b" stroke-width="2"/>
  <text x="183" y="235" text-anchor="middle" font-size="17" font-weight="800" fill="#a52a1d">LazyInitializationException</text>

  <rect x="382" y="8" width="346" height="268" rx="14" fill="#fff7ef" stroke="#e08a1e" stroke-width="2.5"/>
  <text x="555" y="38" text-anchor="middle" font-size="22" font-weight="800" fill="#b85a2b">EAGER · photocopy all</text>
  <rect x="436" y="76" width="52" height="46" rx="5" fill="#2f7d4f" stroke="#1f6b40" stroke-width="2"/>
  <line x1="446" y1="76" x2="446" y2="122" stroke="#fff" stroke-width="2"/>
  <line x1="498" y1="99" x2="544" y2="99" stroke="#666" stroke-width="2.5" marker-end="url(#mLib)"/>
  <g stroke="#b85a2b" stroke-width="2" fill="#fff">
    <rect x="556" y="106" width="96" height="16" rx="3"/>
    <rect x="560" y="92" width="96" height="16" rx="3"/>
    <rect x="554" y="78" width="96" height="16" rx="3"/>
    <rect x="562" y="64" width="96" height="16" rx="3"/>
    <rect x="556" y="50" width="96" height="16" rx="3"/>
  </g>
  <text x="555" y="156" text-anchor="middle" font-size="18" fill="#333">copies every referenced chapter</text>
  <text x="555" y="182" text-anchor="middle" font-size="18" fill="#555">every time you borrow anything</text>
  <rect x="402" y="206" width="306" height="46" rx="10" fill="#fff3c4" stroke="#e08a1e" stroke-width="2"/>
  <text x="555" y="235" text-anchor="middle" font-size="17" font-weight="800" fill="#9a4a12">even chapters you never open</text>

  <rect x="754" y="8" width="346" height="268" rx="14" fill="#fdf0ee" stroke="#c0392b" stroke-width="2.5"/>
  <text x="927" y="38" text-anchor="middle" font-size="22" font-weight="800" fill="#a52a1d">open-in-view · hold seat</text>
  <rect x="802" y="62" width="84" height="54" rx="8" fill="#fff" stroke="#c0392b" stroke-width="2.5"/>
  <line x1="818" y1="84" x2="870" y2="84" stroke="#c0392b" stroke-width="3"/>
  <line x1="826" y1="84" x2="826" y2="108" stroke="#c0392b" stroke-width="3"/>
  <line x1="862" y1="84" x2="862" y2="108" stroke="#c0392b" stroke-width="3"/>
  <line x1="894" y1="89" x2="958" y2="89" stroke="#c0392b" stroke-width="2.5" stroke-dasharray="6 4"/>
  <circle cx="998" cy="89" r="30" fill="#fff" stroke="#c0392b" stroke-width="2.5"/>
  <line x1="998" y1="89" x2="998" y2="70" stroke="#c0392b" stroke-width="3" stroke-linecap="round"/>
  <line x1="998" y1="89" x2="1014" y2="96" stroke="#c0392b" stroke-width="3" stroke-linecap="round"/>
  <text x="927" y="156" text-anchor="middle" font-size="18" fill="#333">keeps room open &amp; seat reserved</text>
  <text x="927" y="182" text-anchor="middle" font-size="18" fill="#555">until you finish your report at home</text>
  <rect x="774" y="206" width="306" height="46" rx="10" fill="#c0392b"/>
  <text x="927" y="235" text-anchor="middle" font-size="17" font-weight="800" fill="#fff">blocks everyone waiting outside</text>
</svg>`;

/* SVG 2: Experiment I (36 SQL fan-out) vs Experiment I2 (1 LEFT JOIN) */
const eagerVsFindSvg = () => `<svg viewBox="0 0 1110 225" width="1110" height="225" font-family="Arial">
  <defs><marker id="mRed" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#c0392b"/></marker></defs>
  <rect x="8" y="6" width="542" height="213" rx="14" fill="#fdf0ee" stroke="#c0392b" stroke-width="2.5"/>
  <text x="279" y="34" text-anchor="middle" font-size="20" font-weight="800" fill="#a52a1d">Experiment I · JPQL / derived query</text>
  <rect x="22" y="58" width="168" height="84" rx="10" fill="#fff" stroke="#c0392b" stroke-width="2"/>
  <text x="106" y="92" text-anchor="middle" font-size="17" font-weight="800" fill="#333">findTop20…</text>
  <text x="106" y="120" text-anchor="middle" font-size="16" fill="#666">1× SELECT bookings</text>
  <line x1="190" y1="86" x2="232" y2="74" stroke="#c0392b" stroke-width="3" marker-end="url(#mRed)"/>
  <line x1="190" y1="114" x2="232" y2="128" stroke="#c0392b" stroke-width="3" marker-end="url(#mRed)"/>
  <rect x="236" y="50" width="300" height="44" rx="8" fill="#fff" stroke="#c0392b" stroke-width="2"/>
  <text x="386" y="78" text-anchor="middle" font-size="16" font-weight="700" fill="#a52a1d">15× SELECT labs WHERE id=?</text>
  <rect x="236" y="106" width="300" height="44" rx="8" fill="#fff" stroke="#c0392b" stroke-width="2"/>
  <text x="386" y="134" text-anchor="middle" font-size="16" font-weight="700" fill="#a52a1d">20× SELECT students WHERE id=?</text>
  <rect x="22" y="166" width="514" height="40" rx="9" fill="#c0392b"/>
  <text x="279" y="192" text-anchor="middle" font-size="18" font-weight="800" fill="#fff">36 SQL · 55 entities loaded · 157 ms</text>

  <rect x="566" y="6" width="536" height="213" rx="14" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="834" y="34" text-anchor="middle" font-size="20" font-weight="800" fill="#1f6b40">Experiment I2 · em.find(BookingEager, 5L)</text>
  <rect x="586" y="54" width="496" height="96" rx="10" fill="#fff" stroke="#2f7d4f" stroke-width="2"/>
  <text x="834" y="88" text-anchor="middle" font-size="19" font-weight="800" fill="#1f6b40">1× SELECT bookings</text>
  <text x="834" y="116" text-anchor="middle" font-size="17" fill="#333">LEFT JOIN labs ON … LEFT JOIN students ON …</text>
  <text x="834" y="140" text-anchor="middle" font-size="16" fill="#666">only primary-key lookup turns EAGER into a join</text>
  <rect x="586" y="166" width="496" height="40" rx="9" fill="#2f7d4f"/>
  <text x="834" y="192" text-anchor="middle" font-size="18" font-weight="800" fill="#fff">1 SQL · 3 entities loaded · 4 ms</text>
</svg>`;

/* SVG 3: Anatomy of Lab$HibernateProxy (Experiment J) */
const proxySvg = () => `<svg viewBox="0 0 1110 205" width="1110" height="205" font-family="Arial">
  <defs>
    <marker id="mBlue" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#336791"/></marker>
    <marker id="mGrn" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#2f7d4f"/></marker>
    <marker id="mErr" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#c0392b"/></marker>
  </defs>
  <rect x="8" y="28" width="188" height="148" rx="12" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <text x="102" y="58" text-anchor="middle" font-size="20" font-weight="800" fill="#245077">Booking b</text>
  <text x="24" y="92" font-size="17" fill="#333" font-family="Menlo,monospace">id     = 5</text>
  <text x="24" y="122" font-size="17" font-weight="700" fill="#b85a2b" font-family="Menlo,monospace">lab_id = 5</text>
  <text x="24" y="152" font-size="16" fill="#666">(tx now closed)</text>

  <line x1="196" y1="102" x2="250" y2="102" stroke="#336791" stroke-width="3" marker-end="url(#mBlue)"/>
  <text x="223" y="90" text-anchor="middle" font-size="16" font-weight="700" fill="#245077">lab</text>

  <rect x="256" y="12" width="304" height="180" rx="12" fill="#fff7ef" stroke="#e08a1e" stroke-width="3" stroke-dasharray="7 4"/>
  <text x="408" y="42" text-anchor="middle" font-size="20" font-weight="800" fill="#b85a2b">Lab$HibernateProxy</text>
  <rect x="274" y="56" width="268" height="38" rx="8" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2"/>
  <text x="408" y="81" text-anchor="middle" font-size="17" font-weight="700" fill="#1f6b40">id = 5  (known from FK)</text>
  <rect x="274" y="104" width="268" height="38" rx="8" fill="#f3f0ea" stroke="#bfbfbf" stroke-width="2"/>
  <text x="408" y="129" text-anchor="middle" font-size="17" fill="#555">initialized = false</text>
  <text x="408" y="172" text-anchor="middle" font-size="16" fill="#777">target entity = not loaded yet</text>

  <path d="M560,74 L686,52" stroke="#2f7d4f" stroke-width="3" marker-end="url(#mGrn)"/>
  <text x="624" y="46" text-anchor="middle" font-size="16" font-weight="800" fill="#1f6b40">getId()</text>
  <rect x="692" y="12" width="410" height="78" rx="12" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="897" y="44" text-anchor="middle" font-size="19" font-weight="800" fill="#1f6b40">Returns 5 — zero SQL needed</text>
  <text x="897" y="72" text-anchor="middle" font-size="16" fill="#555">identifier already lives inside the proxy</text>

  <path d="M560,130 L686,148" stroke="#c0392b" stroke-width="3" marker-end="url(#mErr)"/>
  <text x="624" y="166" text-anchor="middle" font-size="16" font-weight="800" fill="#c0392b">getName()</text>
  <rect x="692" y="104" width="410" height="88" rx="12" fill="#fdf0ee" stroke="#c0392b" stroke-width="2.5"/>
  <text x="897" y="130" text-anchor="middle" font-size="19" font-weight="800" fill="#a52a1d">Session closed → NO SESSION</text>
  <text x="897" y="155" text-anchor="middle" font-size="17" font-weight="700" fill="#c0392b">LazyInitializationException</text>
  <text x="897" y="179" text-anchor="middle" font-size="16" fill="#555">Could not initialize proxy [Lab#5]</text>
</svg>`;

/* SVG 4: Request Lifecycle Timeline — open-in-view=true vs false */
const osivTimelineSvg = () => `<svg viewBox="0 0 1110 355" width="1110" height="355" font-family="Arial">
  <g font-size="16" font-weight="800" fill="#fff">
    <rect x="164" y="8" width="116" height="42" rx="8" fill="#556677"/>
    <text x="222" y="35" text-anchor="middle">HTTP In</text>
    <rect x="292" y="8" width="150" height="42" rx="8" fill="#336791"/>
    <text x="367" y="35" text-anchor="middle">Controller</text>
    <rect x="454" y="8" width="234" height="42" rx="8" fill="#2f7d4f"/>
    <text x="571" y="35" text-anchor="middle">@Transactional Service</text>
    <rect x="700" y="8" width="268" height="42" rx="8" fill="#e08a1e"/>
    <text x="834" y="35" text-anchor="middle">Controller (sleep 1s / JSON)</text>
    <rect x="980" y="8" width="120" height="42" rx="8" fill="#556677"/>
    <text x="1040" y="35" text-anchor="middle">HTTP Out</text>
  </g>
  <g stroke="#d4d4d4" stroke-width="2" stroke-dasharray="5 5">
    <line x1="286" y1="54" x2="286" y2="346"/>
    <line x1="448" y1="54" x2="448" y2="346"/>
    <line x1="694" y1="54" x2="694" y2="346"/>
    <line x1="974" y1="54" x2="974" y2="346"/>
  </g>

  <rect x="6" y="66" width="146" height="128" rx="10" fill="#fdf0ee" stroke="#c0392b" stroke-width="2.5"/>
  <text x="79" y="104" text-anchor="middle" font-size="18" font-weight="800" fill="#a52a1d">open-in-view</text>
  <text x="79" y="132" text-anchor="middle" font-size="20" font-weight="800" fill="#c0392b">= true</text>
  <text x="79" y="160" text-anchor="middle" font-size="16" fill="#666">(default)</text>

  <rect x="164" y="72" width="936" height="44" rx="9" fill="#fde2e0" stroke="#c0392b" stroke-width="2"/>
  <text x="632" y="100" text-anchor="middle" font-size="17" font-weight="700" fill="#a52a1d">OpenEntityManagerInViewInterceptor keeps EntityManager open until response ends</text>
  <rect x="454" y="126" width="646" height="58" rx="9" fill="#c0392b"/>
  <text x="777" y="151" text-anchor="middle" font-size="18" font-weight="800" fill="#fff">JDBC Connection HELD across Service + 1s sleep + view!</text>
  <text x="777" y="173" text-anchor="middle" font-size="16" fill="#ffe5e2">Hidden 2nd SELECT can still fire in Controller outside any transaction</text>

  <rect x="6" y="214" width="146" height="128" rx="10" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="79" y="252" text-anchor="middle" font-size="18" font-weight="800" fill="#1f6b40">open-in-view</text>
  <text x="79" y="280" text-anchor="middle" font-size="20" font-weight="800" fill="#2f7d4f">= false</text>
  <text x="79" y="308" text-anchor="middle" font-size="16" fill="#666">(safe setting)</text>

  <rect x="454" y="220" width="234" height="44" rx="9" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2"/>
  <text x="571" y="248" text-anchor="middle" font-size="17" font-weight="700" fill="#1f6b40">EntityManager open</text>
  <rect x="454" y="274" width="234" height="58" rx="9" fill="#2f7d4f"/>
  <text x="571" y="299" text-anchor="middle" font-size="18" font-weight="800" fill="#fff">DB Conn (ms)</text>
  <text x="571" y="321" text-anchor="middle" font-size="16" fill="#d9f2e3">released on commit</text>

  <rect x="700" y="274" width="400" height="58" rx="9" fill="#f4f7f9" stroke="#2f7d4f" stroke-width="2.5" stroke-dasharray="7 5"/>
  <text x="900" y="299" text-anchor="middle" font-size="18" font-weight="800" fill="#1f6b40">Connection back in HikariPool!</text>
  <text x="900" y="321" text-anchor="middle" font-size="16" fill="#555">Lazy access here fails loudly (catch in dev)</text>
</svg>`;

/* SVG 5: HikariCP 5-connection pool timeline under 20 concurrent requests */
const poolStarvationSvg = () => `<svg viewBox="0 0 1110 245" width="1110" height="245" font-family="Arial">
  <rect x="8" y="6" width="542" height="233" rx="14" fill="#fdf0ee" stroke="#c0392b" stroke-width="2.5"/>
  <text x="279" y="33" text-anchor="middle" font-size="19" font-weight="800" fill="#a52a1d">open-in-view = true · pool = 5, timeout = 2s</text>
  <g font-size="16" font-weight="700" fill="#555">
    <text x="20" y="66">C1</text><text x="20" y="90">C2</text><text x="20" y="114">C3</text><text x="20" y="138">C4</text><text x="20" y="162">C5</text>
  </g>
  <g fill="#e08a1e">
    <rect x="52" y="50" width="168" height="20" rx="4"/><rect x="52" y="74" width="168" height="20" rx="4"/>
    <rect x="52" y="98" width="168" height="20" rx="4"/><rect x="52" y="122" width="168" height="20" rx="4"/>
    <rect x="52" y="146" width="168" height="20" rx="4"/>
  </g>
  <text x="136" y="113" text-anchor="middle" font-size="16" font-weight="800" fill="#fff">Req 1–5 (1s)</text>
  <g fill="#d9534f">
    <rect x="224" y="50" width="168" height="20" rx="4"/><rect x="224" y="74" width="168" height="20" rx="4"/>
    <rect x="224" y="98" width="168" height="20" rx="4"/><rect x="224" y="122" width="168" height="20" rx="4"/>
    <rect x="224" y="146" width="168" height="20" rx="4"/>
  </g>
  <text x="308" y="113" text-anchor="middle" font-size="16" font-weight="800" fill="#fff">Req 6–10 (1s)</text>
  <line x1="398" y1="45" x2="398" y2="174" stroke="#a52a1d" stroke-width="3" stroke-dasharray="5 4"/>
  <rect x="406" y="50" width="132" height="116" rx="8" fill="#c0392b"/>
  <text x="472" y="90" text-anchor="middle" font-size="17" font-weight="800" fill="#fff">Req 11–20</text>
  <text x="472" y="118" text-anchor="middle" font-size="19" font-weight="800" fill="#ffd54f">HTTP 500</text>
  <text x="472" y="144" text-anchor="middle" font-size="16" fill="#ffe5e2">timeout 2s</text>
  <text x="52" y="189" font-size="16" fill="#666">0s</text>
  <text x="218" y="189" font-size="16" fill="#666">1s</text>
  <text x="386" y="189" font-size="16" font-weight="700" fill="#a52a1d">2.0s</text>
  <rect x="20" y="198" width="518" height="32" rx="8" fill="#a52a1d"/>
  <text x="279" y="220" text-anchor="middle" font-size="17" font-weight="800" fill="#fff">10 × 200 · 10 × 500 · total 2.18 s</text>

  <rect x="566" y="6" width="536" height="233" rx="14" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="834" y="33" text-anchor="middle" font-size="19" font-weight="800" fill="#1f6b40">open-in-view = false · same pool, 20 requests</text>
  <g font-size="16" font-weight="700" fill="#555">
    <text x="578" y="66">C1</text><text x="578" y="90">C2</text><text x="578" y="114">C3</text><text x="578" y="138">C4</text><text x="578" y="162">C5</text>
  </g>
  <g fill="#2f7d4f">
    <rect x="610" y="50" width="24" height="20" rx="3"/><rect x="610" y="74" width="24" height="20" rx="3"/>
    <rect x="610" y="98" width="24" height="20" rx="3"/><rect x="610" y="122" width="24" height="20" rx="3"/>
    <rect x="610" y="146" width="24" height="20" rx="3"/>
  </g>
  <rect x="644" y="50" width="444" height="116" rx="10" fill="#fff" stroke="#2f7d4f" stroke-width="2" stroke-dasharray="6 5"/>
  <text x="866" y="98" text-anchor="middle" font-size="19" font-weight="800" fill="#1f6b40">Connections returned in ms</text>
  <text x="866" y="128" text-anchor="middle" font-size="17" fill="#555">all 20 requests sleep 1s concurrently</text>
  <text x="866" y="152" text-anchor="middle" font-size="16" fill="#2f7d4f">(virtual threads · zero pool waiting)</text>
  <text x="610" y="189" font-size="16" fill="#666">0s (SQL)</text>
  <text x="1032" y="189" font-size="16" font-weight="700" fill="#1f6b40">1.10s</text>
  <rect x="578" y="198" width="510" height="32" rx="8" fill="#1f6b40"/>
  <text x="833" y="220" text-anchor="middle" font-size="17" font-weight="800" fill="#fff">20 × 200 · 0 × 500 · total 1.10 s</text>
</svg>`;

/* SVG 6: Hacker corner — DB-pool Slowloris attack + 5-layer defence */
const slowlorisSvg = () => `<svg viewBox="0 0 1110 218" width="1110" height="218" font-family="Arial">
  <defs><marker id="mAtk" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#c0392b"/></marker></defs>
  <rect x="8" y="8" width="234" height="92" rx="12" fill="#fdf0ee" stroke="#c0392b" stroke-width="2.5"/>
  <text x="125" y="36" text-anchor="middle" font-size="19" font-weight="800" fill="#a52a1d">20 slow requests</text>
  <text x="125" y="63" text-anchor="middle" font-size="16" fill="#333" font-family="Menlo,monospace">GET /e72/cham/{id}</text>
  <text x="125" y="86" text-anchor="middle" font-size="16" fill="#666">legitimate endpoint</text>

  <line x1="242" y1="54" x2="286" y2="54" stroke="#c0392b" stroke-width="3" marker-end="url(#mAtk)"/>

  <rect x="292" y="8" width="246" height="92" rx="12" fill="#fff7ef" stroke="#e08a1e" stroke-width="2.5"/>
  <text x="415" y="36" text-anchor="middle" font-size="19" font-weight="800" fill="#b85a2b">open-in-view = true</text>
  <text x="415" y="63" text-anchor="middle" font-size="16" fill="#333">binds 1 DB connection</text>
  <text x="415" y="86" text-anchor="middle" font-size="16" fill="#666">to every waiting request</text>

  <line x1="538" y1="54" x2="582" y2="54" stroke="#c0392b" stroke-width="3" marker-end="url(#mAtk)"/>

  <rect x="588" y="8" width="222" height="92" rx="12" fill="#c0392b"/>
  <text x="699" y="36" text-anchor="middle" font-size="19" font-weight="800" fill="#fff">HikariPool-1</text>
  <text x="699" y="63" text-anchor="middle" font-size="17" font-weight="700" fill="#ffd54f">active=5 · idle=0</text>
  <text x="699" y="86" text-anchor="middle" font-size="16" fill="#ffe5e2">waiting=7 · starved</text>

  <line x1="810" y1="54" x2="854" y2="54" stroke="#c0392b" stroke-width="3" marker-end="url(#mAtk)"/>

  <rect x="860" y="8" width="242" height="92" rx="12" fill="#fdf0ee" stroke="#7b1f18" stroke-width="2.5"/>
  <text x="981" y="36" text-anchor="middle" font-size="19" font-weight="800" fill="#a52a1d">Whole app down</text>
  <text x="981" y="63" text-anchor="middle" font-size="17" font-weight="700" fill="#c0392b">HTTP 500 timeout</text>
  <text x="981" y="86" text-anchor="middle" font-size="16" fill="#666">other DB endpoints fail</text>

  <text x="12" y="132" font-size="18" font-weight="800" fill="#1f6b40">5-layer defence:</text>
  <g>
    <rect x="8" y="144" width="208" height="66" rx="10" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2"/>
    <text x="112" y="172" text-anchor="middle" font-size="17" font-weight="800" fill="#1f6b40">1. Disable OSIV</text>
    <text x="112" y="196" text-anchor="middle" font-size="16" fill="#555">open-in-view=false</text>

    <rect x="229" y="144" width="208" height="66" rx="10" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2"/>
    <text x="333" y="172" text-anchor="middle" font-size="17" font-weight="800" fill="#1f6b40">2. Short tx (6.5)</text>
    <text x="333" y="196" text-anchor="middle" font-size="16" fill="#555">no network in tx</text>

    <rect x="450" y="144" width="208" height="66" rx="10" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2"/>
    <text x="554" y="172" text-anchor="middle" font-size="17" font-weight="800" fill="#1f6b40">3. Timeouts</text>
    <text x="554" y="196" text-anchor="middle" font-size="16" fill="#555">on outgoing calls</text>

    <rect x="671" y="144" width="208" height="66" rx="10" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2"/>
    <text x="775" y="172" text-anchor="middle" font-size="17" font-weight="800" fill="#1f6b40">4. Rate limits</text>
    <text x="775" y="196" text-anchor="middle" font-size="16" fill="#555">Chapter 10</text>

    <rect x="892" y="144" width="210" height="66" rx="10" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2"/>
    <text x="997" y="172" text-anchor="middle" font-size="17" font-weight="800" fill="#1f6b40">5. Pool alerts</text>
    <text x="997" y="196" text-anchor="middle" font-size="16" fill="#555">connections_pending</text>
  </g>
</svg>`;

export const slides = lamDeck({ chuong: 'Chapter 7 — JPA in depth', bai: '7.2' }, [
  /* 1. Cover */
  {
    cover: true,
    t: 'Lazy vs eager,<br>LazyInitializationException<br>&amp; open-in-view',
    sub: 'Why Stack Overflow’s two favorite quick fixes<br>quietly drain your database and connection pool.',
  },

  /* 2. Learning goals */
  {
    t: 'What you will get from this lesson',
    giua: true,
    body: `
${icards([
  [icBolt('#c0392b'), 'EAGER does not mean JOIN', `Why default ${c('@ManyToOne')} fired <b>36 SQL statements</b> for 20 rows without touching a single relation.`],
  [icBox('#336791'), 'How LAZY proxies work', `Why ${c('getId()')} succeeds on ${c('Lab$HibernateProxy')} while ${c('getName()')} throws ${c('LazyInitializationException')}.`],
  [icClock('#e08a1e'), 'The open-in-view trap', 'How Spring Boot’s default hides lazy bugs — and turned <b>20 ordinary requests into 10 HTTP 500s</b> on a 5-connection pool.'],
  [icShield('#2f7d4f'), 'Safe fixes &amp; defence', `Disable ${c('open-in-view')}, fetch per use case with DTOs, and defend against database-pool Slowloris.`],
], 2, { fs: 21 })}
${box('Measured on real code (C7App)', 'Spring Boot <b>4.1.2</b> · Hibernate ORM <b>7.4.13.Final</b> · HikariCP <b>7.0.2</b> (pool 5, connection-timeout 2000 ms, virtual threads) · PostgreSQL <b>16.15</b>.', 'lam')}`,
  },

  /* 3. Everyday example first */
  {
    t: 'Everyday example first: the library reading room',
    body: `
${librarySvg()}
<p style="font-size:22px;margin:0">You borrow a reference book from a library reading room; you may read it only while inside. Each strategy chooses a different trade-off between <b>carrying cost</b> and <b>holding the room open</b>.</p>
${box('The two Stack Overflow traps', `“Just make it EAGER” and “just keep open-in-view on” both make ${c('LazyInitializationException')} disappear — and both move the cost somewhere you do not see until production.`, 'do2')}`,
  },

  /* 4. JPA fetch defaults */
  {
    t: 'JPA fetch defaults: the hidden EAGER trap',
    body: `
${bang(['Annotation', 'JPA default', 'What loads on a query', 'Recommended'], [
  [c('@ManyToOne'), '<span class="do">EAGER</span>', 'Parent row loaded immediately', '<span class="xanh">FetchType.LAZY</span>'],
  [c('@OneToOne'), '<span class="do">EAGER</span>', 'Associated row loaded immediately', '<span class="xanh">FetchType.LAZY</span>'],
  [c('@OneToMany'), '<span class="xanh">LAZY</span>', 'Unloaded collection proxy', '<span class="xanh">FetchType.LAZY</span>'],
  [c('@ManyToMany'), '<span class="xanh">LAZY</span>', 'Unloaded collection proxy', '<span class="xanh">FetchType.LAZY</span>'],
], { crit: true, co: 21 })}
${java(`@ManyToOne(fetch = FetchType.LAZY)   // override JPA's EAGER default!
@JoinColumn(name = "lab_id")
private Lab lab;`, { hl: [1] })}
${box('Team rule of thumb', `Mark <b>every</b> ${c('@ManyToOne')} and ${c('@OneToOne')} as <b>LAZY</b>, then fetch what each use case needs inside the service (Lesson 7.1: fetch join, entity graph, or DTO).`, 'xanh')}`,
  },

  /* 5. Experiment I: EAGER does not mean JOIN */
  {
    t: '1. EAGER does not mean JOIN (Experiment I)',
    body: `
${java(`@Entity @Table(name = "bookings") @Immutable
public class BookingEager {
    @Id private Long id;
    @ManyToOne @JoinColumn(name = "lab_id")     private Lab lab;         // EAGER
    @ManyToOne @JoinColumn(name = "student_id") private Student student; // EAGER
    private String status;
}
// Experiment I: derived query, touches NO relation at all
eager.findTop20ByStatusOrderByIdAsc("APPROVED").size();`, { sm: true, hl: [4, 5, 9] })}
${term(`=== I. EAGER + truy vấn suy từ tên: findTop20…, KHÔNG chạm quan hệ nào
     1× select be1_0.id,be1_0.lab_id,be1_0.status,be1_0.student_id from bookings be1_0 where …
    15× select l1_0.id,l1_0.capacity,l1_0.code,l1_0.name from labs l1_0 where l1_0.id=?
    20× select s1_0.id,s1_0.email,s1_0.student_code from students s1_0 where s1_0.id=?
  kết quả: 20 lượt đặt
  Statistics: 36 câu SQL · 55 entity nạp · 157 ms`, { sm: true, hl: [3, 4, 6] })}
${box('EAGER = N+1 you cannot switch off', `The JPQL query cannot turn ${c('@ManyToOne')} into a join, so Hibernate immediately fired <b>15 lab + 20 student SELECTs</b> — 36 statements without touching any relation.`, 'do2')}`,
  },

  /* 6. Why EAGER fools you: JPQL vs em.find() */
  {
    t: 'Why EAGER fools you: JPQL vs em.find()',
    body: `
${eagerVsFindSvg()}
${term(`=== I2. EAGER + em.find(BookingEager.class, 5)
     1× select be1_0.id,l1_0.id,l1_0.capacity,l1_0.code,l1_0.name,be1_0.status,s1_0.id,…
        from bookings be1_0 left join labs l1_0 on l1_0.id=be1_0.lab_id left join students…
  kết quả: phòng LAB-05
  Statistics: 1 câu SQL · 3 entity nạp · 4 ms`, { sm: true, hl: [3, 5] })}
${box('The illusion in unit tests', `${c('em.find(BookingEager.class, 5L)')} is the <b>one</b> case where EAGER becomes a single ${c('LEFT JOIN')} (4 ms). That is why EAGER looks harmless in a quick test — until a list query ships.`, '')}`,
  },

  /* 7. Inside a LAZY proxy (Experiment J) */
  {
    t: 'Inside a LAZY proxy & LazyInitializationException',
    body: `
${proxySvg()}
${term(`=== J. LAZY: nạp trong giao dịch, dùng SAU khi giao dịch đóng
  lớp của b.getLab(): Lab$HibernateProxy
  Hibernate.isInitialized(b.getLab()) = false
  b.getLab().getId() = 5   (id có sẵn trong proxy, không cần CSDL)
  b.getLab().getName() ⇒ org.hibernate.LazyInitializationException:
    Could not initialize proxy [com.cuongthai.c7.mo.Lab#5] - no session`, { sm: true, hl: [2, 4, 5, 6] })}
${box('Why getId() does not hit the database', `Hibernate builds ${c('Lab$HibernateProxy')} from the ${c('lab_id')} foreign key already on ${c('bookings')}, so ${c('getId()')} returns <b>5</b> without SQL. Any other getter needs an open session.`, 'lam')}`,
  },

  /* 8. Fixing Experiment J with a DTO (Experiment K) */
  {
    t: 'The real fix: fetch what you need inside the tx (K)',
    body: `
${runJava(`// K. Fetch exact fields inside the transaction as a DTO
bookings.row(5L).toString();`, `=== K. Sửa J: lấy đúng thứ cần ngay trong giao dịch (DTO)
     1× select b1_0.id,l1_0.code,s1_0.student_code from bookings b1_0
        join labs l1_0 on l1_0.id=b1_0.lab_id join students s1_0 on s1_0.id=b1_0.student_id where b1_0.id=?
  kết quả: BookingRow[id=5, labCode=LAB-05, studentCode=SE180005]
  Statistics: 1 câu SQL · 0 entity nạp · 12 ms`, { sm: true, hlOut: [4, 5] })}
${bang(['Experiment', 'SQL', 'Entities', 'Time', 'Verdict'], [
  ['I · EAGER + derived query', '<span class="do">36</span>', '55', '157 ms', 'Hidden N+1; cannot switch off'],
  ['I2 · EAGER + em.find(5)', '1 (left join)', '3', '4 ms', 'Only for primary-key find'],
  ['J · LAZY outside tx', '1 + error', '1', '—', 'LazyInitializationException'],
  ['K · DTO inside tx', '<span class="xanh">1 (join)</span>', '<span class="xanh">0</span>', '12 ms', 'Exact columns, no proxy'],
], { crit: true, co: 18, hl: [3] })}
${box('Key idea', `Do not load more — decide what you need while ${c('@Transactional')} is open: <b>1 SQL join, 0 managed entities</b>.`, 'xanh')}`,
  },

  /* 9. Enter open-in-view: the web demo */
  {
    t: '2. open-in-view: the web demo (E72)',
    body: `
<p style="font-size:21px;margin:0">Same lazy access, now in a controller — plus a second endpoint that reads a DTO, commits, then waits 1 second for an external API:</p>
${two(
  java(`@RestController @Profile("e72") // svc injected
class E72Controller {
  @GetMapping("/e72/bookings/{id}/lab")
  String lab(@PathVariable Long id) {
    Booking b = svc.tim(id);     // service tx closed
    return "lượt " + b.getId() + " ở " + b.getLab().getName();
  }
  @GetMapping("/e72/cham/{id}")
  String cham(@PathVariable Long id) throws InterruptedException {
    BookingRow r = svc.dong(id); // DB done, tx committed
    Thread.sleep(1000);          // "external API" takes 1s
    return r.labCode();
  }
}`, { sm: true, hl: [5, 6, 10, 11] }),
  cot(
    java(`@Service @Profile("e72")
class E72Service {
  private final BookingRepo bookings;
  @Transactional(readOnly = true)
  public Booking tim(Long id) {
    return bookings.findById(id)
                   .orElseThrow();
  }
  @Transactional(readOnly = true)
  public BookingRow dong(Long id) {
    return bookings.row(id);
  }
}`, { sm: true, hl: [4, 9] }),
    box('Spring Boot startup WARN', `${c('spring.jpa.open-in-view')} is enabled by default. Database queries may run during view rendering.`, ''),
  ),
  'r64',
)}`,
  },

  /* 10. How open-in-view holds your JDBC connection */
  {
    t: 'How open-in-view holds your JDBC connection',
    body: `
${osivTimelineSvg()}
${box('Same code, same pool — one property', `${c('OpenEntityManagerInViewInterceptor')} opens the EntityManager when the HTTP request starts and closes it only after the response is written — keeping a JDBC connection locked through every non-DB wait.`, 'do2')}`,
  },

  /* 11. Run 1: default open-in-view=true */
  {
    t: 'Run 1: open-in-view=true (default) under load',
    body: `
<p style="font-size:21px;margin:0">Default config (no ${c('spring.jpa.open-in-view')} set), HikariCP pool of <b>5 connections</b>, <b>2-second</b> connection-timeout:</p>
${term(`$ curl -s -w " → %{http_code}\\n" localhost:41890/e72/bookings/5/lab
lượt 5 ở Phòng thực hành 5 → 200
DEBUG SQL : select b1_0.id,b1_0.end_at,b1_0.lab_id,…,b1_0.student_id from bookings b1_0 where b1_0.id=?
DEBUG SQL : select l1_0.id,l1_0.capacity,l1_0.code,l1_0.name from labs l1_0 where l1_0.id=?

$ seq 20 | xargs -P 20 -I{} curl -s -o /dev/null -w "%{http_code}\\n" \\
    localhost:41890/e72/cham/{} | sort | uniq -c
     10 200
     10 500
tổng thời gian: 2.18 s
  HikariPool-1 - Connection is not available, request timed out after 2000ms
    (total=5, active=5, idle=0, waiting=7)`, { sm: true, hl: [2, 4, 9, 11] })}
${two(
  box('Lazy bug silently hidden', `${c('/e72/bookings/5/lab')} returned <b>200</b> by firing a 2nd ${c('SELECT')} from the controller, outside any transaction.`, ''),
  box('50% server errors (pool starved)', '5 connections, 1 s sleep, 2 s timeout ⇒ <b>10 succeeded, 10 got HTTP 500</b> with HikariPool timeout.', 'do2'),
)}`,
  },

  /* 12. Run 2: open-in-view=false */
  {
    t: 'Run 2: open-in-view=false — loud bug, healthy pool',
    body: `
<p style="font-size:21px;margin:0">Exact same code and 5-connection pool — changing only ${c('spring.jpa.open-in-view=false')} (startup WARN disappears):</p>
${term(`$ curl -s -w " → %{http_code}\\n" localhost:41890/e72/bookings/5/lab
{"status":500,"error":"Internal Server Error","path":"/e72/bookings/5/lab"} → 500
DEBUG SQL : select b1_0.id,b1_0.end_at,b1_0.lab_id,…,b1_0.student_id from bookings b1_0 where b1_0.id=?
ERROR [dispatcherServlet] : org.hibernate.LazyInitializationException:
  Could not initialize proxy [com.cuongthai.c7.mo.Lab#5] - no session

$ seq 20 | xargs -P 20 -I{} curl -s -o /dev/null -w "%{http_code}\\n" \\
    localhost:41890/e72/cham/{} | sort | uniq -c
     20 200
tổng thời gian: 1.10 s`, { sm: true, hl: [2, 5, 9, 10] })}
${two(
  box('Bug caught early in dev', `The controller’s lazy access fails loudly with ${c('LazyInitializationException')} — easy to spot and fix with a DTO.`, 'lam'),
  box('Slow endpoint is healthy', '<b>20 × 200 in 1.10 s</b> (zero errors): every request returned its connection the moment the service committed.', 'xanh'),
)}`,
  },

  /* 13. Pool of 5 side-by-side */
  {
    t: 'Side-by-side: 5-connection pool under 20 requests',
    body: `
${poolStarvationSvg()}
${bang(['Behavior', 'open-in-view = true (default)', 'open-in-view = false'], [
  ['Startup log', 'WARN: enabled by default', 'Clean (no warning)'],
  ['Lazy getter in controller', '200 (silent 2nd SELECT outside tx)', '500 LazyInitializationException'],
  ['20 × /e72/cham (pool=5)', '<span class="do">10 × 200 · 10 × 500 (2.18 s)</span>', '<span class="xanh">20 × 200 · 0 × 500 (1.10 s)</span>'],
], { crit: true, co: 19, hl: [2] })}`,
  },

  /* 14. Trap: quick fixes that make things worse */
  {
    t: 'Trap: “quick fixes” that make things worse',
    body: `
${vsd(
  `<ul style="font-size:20px;margin:0;padding-left:24px">
    <li><b>Switch to ${c('FetchType.EAGER')}</b> — hidden N+1 (36 SQL for 20 rows); cannot disable per query</li>
    <li><b>Leave ${c('open-in-view=true')}</b> — hides lazy bugs in controllers and starves HikariCP on slow requests</li>
    <li><b>Set ${c('hibernate.enable_lazy_load_no_trans=true')}</b> — opens a <b>temporary session + connection</b> per lazy access (N+1 + extra connection per item!)</li>
  </ul>`,
  `<ul style="font-size:20px;margin:0;padding-left:24px">
    <li><b>Disable ${c('open-in-view')}</b> on day one (${c('spring.jpa.open-in-view=false')})</li>
    <li>Keep every relation <b>${c('FetchType.LAZY')}</b></li>
    <li>Fetch what each use case needs <b>inside ${c('@Transactional')}</b>: DTO projection, ${c('JOIN FETCH')}, or ${c('@EntityGraph')}</li>
    <li>Return <b>DTOs</b> from services and controllers</li>
  </ul>`,
  '✗ Wrong — hides the symptom, pays hidden cost',
  '✓ Right — explicit fetch boundary',
)}
${box('Same bug via Jackson (Chapter 4)', `Returning a JPA entity from a ${c('@RestController')} lets Jackson call every getter during JSON serialization — triggering lazy loads (OSIV on) or ${c('LazyInitializationException')} (OSIV off). Returning DTOs avoids both.`, 'lam')}`,
  },

  /* 15. Hacker corner: DB-pool Slowloris */
  {
    t: '🕵️ Hacker corner: slow requests are enough',
    body: `
${slowlorisSvg()}
${box('Real-world precedent: Slowloris (June 2009)', `Published by <b>Robert “RSnake” Hansen</b> in June 2009 and used against Iranian government websites during the June 2009 election protests. It needed <b>no exploit</b> — only deliberately slow requests holding scarce server connections. With ${c('open-in-view=true')}, 20 requests to one slow endpoint do the exact same thing to your <b>database pool</b>.`, 'do2')}
${box('Observability alert (Chapter 15)', `Monitor pool metrics and alert on ${c('hikaricp_connections_pending')} — queued threads are the earliest sign of pool starvation.`, 'lam')}`,
  },

  /* 16. Compared with Node.js (Prisma) & In real life */
  {
    t: 'Compared with Prisma & rules for real projects',
    body: `
${bang(['Aspect', 'Spring Data JPA / Hibernate', 'Node.js / Prisma'], [
  ['Lazy loading & proxies', `Yes — ${c('Lab$HibernateProxy')}`, 'No lazy loading, no proxies'],
  ['Fetching relations', `${c('LAZY')} + join fetch / graph / DTO`, `Explicit ${c('include')} or ${c('select')} only`],
  ['Missing relation bug', `Runtime ${c('LazyInitializationException')}`, 'TypeScript compile-time error'],
  ['Connection lifetime', 'OSIV holds for whole HTTP request (default)', 'Pooled connection held only during query'],
], { crit: true, co: 19, cap: 'JPA vs Prisma: runtime proxy vs compile-time contract' })}
${icards([
  [icSettings('#2f7d4f'), 'Day-one setting', `Set ${c('open-in-view=false')} on day one; turning it off later breaks controllers that relied on it.`],
  [icAlert('#e08a1e'), 'Ask the right question', `${c('LazyInitializationException')}? Ask “which use case needs this?” — never add EAGER globally.`],
  [icLayers('#336791'), 'DTO boundary', 'Keep entities inside services; controllers return DTOs so Jackson never triggers lazy SQL.'],
], 3, { fs: 18 })}`,
  },

  /* 17. Practice (20 minutes) + Solution */
  {
    t: 'Practice (20 min): fix /e72/bookings/{id}/lab',
    body: `
${box('Task (with open-in-view=false)', `Fix ${c('GET /e72/bookings/{id}/lab')} so it returns ${c('lượt 5 ở Phòng thực hành 5')} (HTTP 200), the controller touches <b>no entity</b>, the request runs <b>exactly 1 SQL statement</b>, and the pool test still passes <b>20 × 200</b>.`, 'lam')}
${two(
  java(`public record LabOfBooking(
    Long id, String labName) { }

// BookingRepo
@Query("select new com.cuongthai.c7.e72."
     + "LabOfBooking(b.id, l.name) "
     + "from Booking b join b.lab l "
     + "where b.id = :id")
LabOfBooking labOf(Long id);`, { sm: true, hl: [1, 5, 7] }),
  java(`// E72Service
@Transactional(readOnly = true)
public LabOfBooking labOf(Long id) {
    return bookings.labOf(id);
}
// E72Controller
@GetMapping("/e72/bookings/{id}/lab")
String lab(@PathVariable Long id) {
    LabOfBooking v = svc.labOf(id);
    return "lượt " + v.id() + " ở " + v.labName();
}`, { sm: true, hl: [2, 9] }),
)}
${box('Why this solution is airtight', `One SQL statement with an explicit ${c('JOIN')}; nothing lazy leaves the service, so the controller cannot trigger hidden SQL even by accident.`, 'xanh')}`,
  },

  /* 18. Check yourself (Interview questions) */
  {
    t: 'Check yourself — interview questions',
    giua: true,
    body: `
<ol style="font-size:22px;gap:8px">
  <li><b>LAZY or EAGER by default?</b> What are JPA’s defaults, and what happened with EAGER in Experiment I?</li>
  <li><b>What causes ${c('LazyInitializationException')}</b> — and how should you fix it?</li>
  <li><b>What is ${c('open-in-view')} and why disable it?</b> What happened in the 20-request pool test?</li>
  <li><b>Why does ${c('getId()')} on a lazy proxy not hit the database?</b></li>
</ol>
${box('Answers',
  `<b>1)</b> JPA defaults: ${c('@ManyToOne')}/${c('@OneToOne')} are EAGER, collections are LAZY. Make everything LAZY and fetch per use case — EAGER sent 36 SQL for 20 rows without touching relations.<br>` +
  '<b>2)</b> Initializing a proxy after its persistence context closed. Fix by fetching inside the transaction (join fetch, entity graph, or DTO).<br>' +
  '<b>3)</b> Keeps the EntityManager open for the whole web request, hiding N+1 and holding DB connections — 10 of 20 requests timed out with HTTP 500.<br>' +
  '<b>4)</b> Hibernate creates the proxy from the foreign key column, so it already knows the identifier.',
  'xanh')}`,
  },

  /* 19. Key terms at a glance */
  {
    t: 'Key terms at a glance',
    giua: true,
    body: `
${icards([
  [icBox('#336791'), 'FetchType.LAZY', 'Load the relation on first access through a proxy — default for collections; recommended for all relations.'],
  [icBolt('#e08a1e'), 'FetchType.EAGER', `Loads immediately: ${c('em.find')} uses ${c('LEFT JOIN')}; JPQL fires extra ${c('SELECT')}s.`],
  [icLayers('#336791'), 'Proxy', `Generated subclass (${c('Lab$HibernateProxy')}) standing in for an entity not loaded yet; knows its id from the FK.`],
  [icAlert('#c0392b'), 'LazyInitializationException', `Thrown when initializing a proxy after its persistence context has closed (${c('no session')}).`],
  [icClock('#b85a2b'), 'Open-in-View (OSIV)', `EntityManager kept open for the entire web request (${c('spring.jpa.open-in-view')}, default ${c('true')}).`],
  [icDb('#c0392b'), 'Pool starvation', 'All pooled HikariCP connections are busy; new requests queue up and time out with HTTP 500.'],
], 3, { fs: 18 })}
${box('How the six terms connect', 'A <b>LAZY</b> relation returns a <b>Proxy</b>; touching it after the session closes throws <b>LazyInitializationException</b>. Keeping <b>OSIV</b> on hides the error at the cost of <b>Pool starvation</b>.', 'lam')}`,
  },

  /* 20. Summary */
  {
    t: 'Summary',
    to: true,
    giua: true,
    body: `
<ul>
  <li><b>EAGER on ${c('@ManyToOne')}</b>: 36 SQL for 20 rows without touching relations; single join only for ${c('em.find')}</li>
  <li><b>LAZY proxy outside tx</b>: ${c('getId()')} works (from FK); ${c('getName()')} ⇒ ${c('LazyInitializationException')}</li>
  <li><b>${c('open-in-view=true')}</b> (default + WARN): hides lazy bug; 20 slow requests on pool 5 ⇒ <b>10 × 200, 10 × 500</b></li>
  <li><b>${c('open-in-view=false')}</b>: bug fails loudly in dev; same load ⇒ <b>20 × 200 in 1.10 s</b></li>
  <li><b>Golden rule</b>: all relations ${c('LAZY')}, fetch per use case inside service, return <b>DTOs</b></li>
</ul>
${box('Next &amp; go deeper', 'Next: <b>Lesson 7.3 — Transaction propagation</b> · Docs: Spring Boot OSIV reference, Vlad Mihalcea’s OSIV anti-pattern, Hibernate ORM 7 Fetching Guide.', 'lam')}`,
  },
]);
