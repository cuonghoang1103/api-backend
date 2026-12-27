/**
 * sb-15-1 — Spring Boot · Chapter 15 · Lesson 15.1 "Spring Boot Actuator, safely" (slide EN).
 * Source: ngu-canh/bai-web.html (LabFlow: Spring Boot 4.1.2, Java 21, PostgreSQL 16, Redis 7).
 */
import { lamDeck, java, yml, sql, term, bang, two, box, steps, icards, iconSvg, flow, kw, vsd, c, cap } from './_sb-chung.mjs';

export const deck = {
  key: 'sb-15-1',
  code: 'SB 15.1',
  title: 'Spring Boot Actuator, safely',
  sub: 'Liveness vs readiness · separate management port · heapdump security',
};

/* SVG 1 (Slide 3): Hospital corridor monitor vs locked records room. */
const hospitalSvg = () => `<svg viewBox="0 0 1110 295" width="1110" height="295" font-family="Arial">
  <rect x="10" y="10" width="515" height="275" rx="14" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="3"/>
  <text x="267" y="45" text-anchor="middle" font-size="22" font-weight="800" fill="#1f6b40">Bedside monitor — in the corridor</text>
  <rect x="52" y="66" width="236" height="126" rx="10" fill="#0f1720" stroke="#2f7d4f" stroke-width="3"/>
  <circle cx="270" cy="84" r="6" fill="#27c93f"/>
  <polyline points="68,134 106,134 120,118 134,150 150,88 166,164 182,134 222,134 238,120 250,134 274,134"
            fill="none" stroke="#27c93f" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round"/>
  <rect x="155" y="192" width="30" height="20" fill="#2f7d4f"/>
  <rect x="120" y="212" width="100" height="8" rx="4" fill="#2f7d4f"/>
  <text x="312" y="96" font-size="19" font-weight="700" fill="#1f6b40">Heart rate</text>
  <text x="312" y="126" font-size="19" font-weight="700" fill="#1f6b40">Blood pressure</text>
  <text x="312" y="156" font-size="19" font-weight="700" fill="#1f6b40">Oxygen level</text>
  <text x="312" y="192" font-size="17" fill="#555">Nurses glance</text>
  <text x="312" y="214" font-size="17" fill="#555">from corridor</text>
  <text x="267" y="264" text-anchor="middle" font-size="20" font-weight="800" fill="#1f6b40">= /actuator/health (safe window)</text>

  <circle cx="555" cy="148" r="24" fill="#fff" stroke="#b85a2b" stroke-width="3"/>
  <text x="555" y="155" text-anchor="middle" font-size="18" font-weight="800" fill="#b85a2b">VS</text>

  <rect x="585" y="10" width="515" height="275" rx="14" fill="#fdf0ee" stroke="#c0392b" stroke-width="3"/>
  <text x="842" y="45" text-anchor="middle" font-size="22" font-weight="800" fill="#a52a1d">Records room — behind a lock</text>
  <rect x="635" y="66" width="150" height="154" rx="8" fill="#fff" stroke="#c0392b" stroke-width="3"/>
  <line x1="655" y1="86" x2="765" y2="86" stroke="#e3a59c" stroke-width="4"/>
  <line x1="655" y1="102" x2="745" y2="102" stroke="#e3a59c" stroke-width="4"/>
  <line x1="655" y1="198" x2="765" y2="198" stroke="#e3a59c" stroke-width="4"/>
  <path d="M695,146 L695,134 A15,15 0 0 1 725,134 L725,146" fill="none" stroke="#c0392b" stroke-width="5"/>
  <rect x="686" y="144" width="48" height="38" rx="6" fill="#c0392b"/>
  <circle cx="710" cy="161" r="5" fill="#fff"/>
  <rect x="708" y="163" width="4" height="10" fill="#fff"/>
  <text x="812" y="96" font-size="19" font-weight="700" fill="#a52a1d">Full medical file</text>
  <text x="812" y="126" font-size="19" font-weight="700" fill="#a52a1d">Home address</text>
  <text x="812" y="156" font-size="19" font-weight="700" fill="#a52a1d">ID card &amp; secrets</text>
  <text x="812" y="192" font-size="17" fill="#555">Must stay locked</text>
  <text x="812" y="214" font-size="17" fill="#555">never in corridor</text>
  <text x="842" y="264" text-anchor="middle" font-size="20" font-weight="800" fill="#a52a1d">= /env &amp; /heapdump (must lock!)</text>
</svg>`;

/* SVG 2 (Slide 4): Three questions, three Actuator endpoints. */
const threeProbesSvg = () => `<svg viewBox="0 0 1110 330" width="1110" height="330" font-family="Arial">
  <g>
    <rect x="2" y="4" width="346" height="320" rx="14" fill="#eef4fa" stroke="#336791" stroke-width="3"/>
    <rect x="2" y="4" width="346" height="54" rx="12" fill="#336791"/>
    <text x="175" y="38" text-anchor="middle" font-size="18" font-weight="800" fill="#fff" font-family="Menlo,monospace">/actuator/health/liveness</text>
    <text x="175" y="92" text-anchor="middle" font-size="21" font-weight="800" fill="#245077">"Is the process stuck?"</text>
    <rect x="22" y="112" width="306" height="50" rx="8" fill="#fff" stroke="#336791" stroke-width="2"/>
    <text x="175" y="144" text-anchor="middle" font-size="19" font-weight="800" fill="#245077">Fail &#x2192; Restart container</text>
    <text x="175" y="196" text-anchor="middle" font-size="18" fill="#333">Checks JVM &amp; app state only</text>
    <text x="175" y="232" text-anchor="middle" font-size="19" font-weight="800" fill="#c0392b">NO database · NO Redis</text>
    <text x="175" y="268" text-anchor="middle" font-size="16" fill="#555">Restarting the app never brings</text>
    <text x="175" y="292" text-anchor="middle" font-size="16" fill="#555">a dead PostgreSQL back</text>
  </g>
  <g>
    <rect x="382" y="4" width="346" height="320" rx="14" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="3"/>
    <rect x="382" y="4" width="346" height="54" rx="12" fill="#2f7d4f"/>
    <text x="555" y="38" text-anchor="middle" font-size="18" font-weight="800" fill="#fff" font-family="Menlo,monospace">/actuator/health/readiness</text>
    <text x="555" y="92" text-anchor="middle" font-size="21" font-weight="800" fill="#1f6b40">"Ready for traffic now?"</text>
    <rect x="402" y="112" width="306" height="50" rx="8" fill="#fff" stroke="#2f7d4f" stroke-width="2"/>
    <text x="555" y="144" text-anchor="middle" font-size="19" font-weight="800" fill="#1f6b40">Fail &#x2192; Stop routing traffic</text>
    <text x="555" y="196" text-anchor="middle" font-size="18" fill="#333">Leaves the process running</text>
    <text x="555" y="232" text-anchor="middle" font-size="19" font-weight="800" fill="#1f6b40">Includes DB (readinessState,db)</text>
    <text x="555" y="268" text-anchor="middle" font-size="16" fill="#555">Only what every request needs;</text>
    <text x="555" y="292" text-anchor="middle" font-size="16" fill="#555">exclude optional caches</text>
  </g>
  <g>
    <rect x="762" y="4" width="346" height="320" rx="14" fill="#fff7ef" stroke="#e08a1e" stroke-width="3"/>
    <rect x="762" y="4" width="346" height="54" rx="12" fill="#e08a1e"/>
    <text x="935" y="38" text-anchor="middle" font-size="18" font-weight="800" fill="#fff" font-family="Menlo,monospace">/actuator/health</text>
    <text x="935" y="92" text-anchor="middle" font-size="21" font-weight="800" fill="#b85a2b">"Is everything OK?"</text>
    <rect x="782" y="112" width="306" height="50" rx="8" fill="#fff" stroke="#e08a1e" stroke-width="2"/>
    <text x="935" y="144" text-anchor="middle" font-size="19" font-weight="800" fill="#b85a2b">For humans &amp; dashboards</text>
    <text x="935" y="196" text-anchor="middle" font-size="18" fill="#333">Every health indicator combined</text>
    <text x="935" y="230" text-anchor="middle" font-size="16" fill="#555">DB · Redis · RabbitMQ · disk · SSL</text>
    <text x="935" y="268" text-anchor="middle" font-size="18" font-weight="800" fill="#c0392b">NEVER wire to auto-restart!</text>
    <text x="935" y="292" text-anchor="middle" font-size="16" fill="#555">One missing broker = restart loop</text>
  </g>
</svg>`;

/* SVG 3 (Slide 5): Two ports, one Spring Security chain. */
const twoPortsSvg = () => `<svg viewBox="0 0 1110 325" width="1110" height="325" font-family="Arial">
  <defs>
    <marker id="m-net-b" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#336791"/></marker>
    <marker id="m-net-g" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#2f7d4f"/></marker>
  </defs>
  <rect x="8" y="42" width="192" height="90" rx="12" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <text x="104" y="80" text-anchor="middle" font-size="21" font-weight="800" fill="#245077">Internet</text>
  <text x="104" y="108" text-anchor="middle" font-size="16" fill="#555">Students · Browsers</text>
  <line x1="200" y1="87" x2="274" y2="87" stroke="#336791" stroke-width="3" marker-end="url(#m-net-b)"/>
  <text x="237" y="76" text-anchor="middle" font-size="16" font-weight="700" fill="#336791">HTTPS</text>

  <rect x="278" y="42" width="204" height="90" rx="12" fill="#fff7ef" stroke="#e08a1e" stroke-width="2.5"/>
  <text x="380" y="80" text-anchor="middle" font-size="21" font-weight="800" fill="#b85a2b">Public LB</text>
  <text x="380" y="108" text-anchor="middle" font-size="16" fill="#555">routes :8080 only</text>
  <line x1="482" y1="87" x2="574" y2="87" stroke="#336791" stroke-width="3" marker-end="url(#m-net-b)"/>
  <text x="528" y="76" text-anchor="middle" font-size="17" font-weight="800" fill="#336791">:8080</text>

  <rect x="8" y="198" width="192" height="90" rx="12" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="104" y="236" text-anchor="middle" font-size="21" font-weight="800" fill="#1f6b40">Internal Ops</text>
  <text x="104" y="264" text-anchor="middle" font-size="16" fill="#555">Prometheus · Probes</text>
  <line x1="200" y1="243" x2="274" y2="243" stroke="#2f7d4f" stroke-width="3" marker-end="url(#m-net-g)"/>
  <text x="237" y="232" text-anchor="middle" font-size="16" font-weight="700" fill="#2f7d4f">LAN</text>

  <rect x="278" y="198" width="204" height="90" rx="12" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="380" y="236" text-anchor="middle" font-size="21" font-weight="800" fill="#1f6b40">Firewall</text>
  <text x="380" y="264" text-anchor="middle" font-size="16" fill="#555">internal network only</text>
  <line x1="482" y1="243" x2="574" y2="243" stroke="#2f7d4f" stroke-width="3" marker-end="url(#m-net-g)"/>
  <text x="528" y="232" text-anchor="middle" font-size="17" font-weight="800" fill="#2f7d4f">:8081</text>

  <rect x="578" y="8" width="524" height="308" rx="16" fill="#fafafa" stroke="#404040" stroke-width="2.5"/>
  <text x="840" y="38" text-anchor="middle" font-size="21" font-weight="800" fill="#404040">LabFlow JVM (Spring Boot 4)</text>

  <rect x="596" y="52" width="144" height="248" rx="10" fill="#fff7ef" stroke="#b85a2b" stroke-width="2.5"/>
  <text x="668" y="132" text-anchor="middle" font-size="19" font-weight="800" fill="#b85a2b">Spring</text>
  <text x="668" y="158" text-anchor="middle" font-size="19" font-weight="800" fill="#b85a2b">Security</text>
  <text x="668" y="184" text-anchor="middle" font-size="19" font-weight="800" fill="#b85a2b">Chain</text>
  <text x="668" y="220" text-anchor="middle" font-size="16" fill="#555">1 chain,</text>
  <text x="668" y="242" text-anchor="middle" font-size="16" fill="#555">both ports</text>

  <line x1="740" y1="106" x2="766" y2="106" stroke="#336791" stroke-width="3" marker-end="url(#m-net-b)"/>
  <rect x="770" y="52" width="316" height="108" rx="10" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <text x="928" y="82" text-anchor="middle" font-size="19" font-weight="800" fill="#245077">Port 8080 · Public API</text>
  <text x="928" y="112" text-anchor="middle" font-size="16" fill="#333" font-family="Menlo,monospace">/api/v1/auth, /labs, /bookings</text>
  <text x="928" y="142" text-anchor="middle" font-size="17" font-weight="700" fill="#c0392b">/actuator/* &#x2192; HTTP 401</text>

  <line x1="740" y1="244" x2="766" y2="244" stroke="#2f7d4f" stroke-width="3" marker-end="url(#m-net-g)"/>
  <rect x="770" y="192" width="316" height="108" rx="10" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="928" y="222" text-anchor="middle" font-size="19" font-weight="800" fill="#1f6b40">Port 8081 · Management</text>
  <text x="928" y="252" text-anchor="middle" font-size="16" font-weight="700" fill="#1f6b40" font-family="Menlo,monospace">health · info · prometheus</text>
  <text x="928" y="282" text-anchor="middle" font-size="16" fill="#555">env, heapdump &#x2192; not exposed (404)</text>
</svg>`;

/* SVG 4 (Slide 11): Failure behavior matrix across 3 cases. */
const probeFailuresSvg = () => `<svg viewBox="0 0 1110 296" width="1110" height="296" font-family="Arial">
  <defs>
    <marker id="m-pf-g" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#2f7d4f"/></marker>
    <marker id="m-pf-b" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#336791"/></marker>
    <marker id="m-pf-r" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#c0392b"/></marker>
  </defs>
  <g>
    <rect x="2" y="4" width="265" height="84" rx="10" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
    <text x="134" y="39" text-anchor="middle" font-size="20" font-weight="800" fill="#1f6b40">Redis stopped</text>
    <text x="134" y="68" text-anchor="middle" font-size="17" fill="#555">optional cache</text>
    <line x1="268" y1="46" x2="306" y2="46" stroke="#2f7d4f" stroke-width="3" marker-end="url(#m-pf-g)"/>
    <rect x="310" y="4" width="320" height="84" rx="10" fill="#fff" stroke="#2f7d4f" stroke-width="2.5"/>
    <text x="470" y="39" text-anchor="middle" font-size="18" font-weight="700" fill="#1f6b40">readiness &#x2192; 200 UP (14 ms)</text>
    <text x="470" y="68" text-anchor="middle" font-size="17" fill="#555">liveness &#x2192; 200 UP (8 ms)</text>
    <line x1="631" y1="46" x2="669" y2="46" stroke="#2f7d4f" stroke-width="3" marker-end="url(#m-pf-g)"/>
    <rect x="673" y="4" width="435" height="84" rx="10" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
    <text x="890" y="39" text-anchor="middle" font-size="19" font-weight="800" fill="#1f6b40">App keeps serving from PostgreSQL</text>
    <text x="890" y="68" text-anchor="middle" font-size="17" fill="#555">Cache outage never causes full outage</text>
  </g>
  <g>
    <rect x="2" y="106" width="265" height="84" rx="10" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
    <text x="134" y="141" text-anchor="middle" font-size="20" font-weight="800" fill="#245077">PostgreSQL paused</text>
    <text x="134" y="170" text-anchor="middle" font-size="17" fill="#555">required database</text>
    <line x1="268" y1="148" x2="306" y2="148" stroke="#336791" stroke-width="3" marker-end="url(#m-pf-b)"/>
    <rect x="310" y="106" width="320" height="84" rx="10" fill="#fff" stroke="#336791" stroke-width="2.5"/>
    <text x="470" y="141" text-anchor="middle" font-size="18" font-weight="700" fill="#c0392b">readiness &#x2192; timeout (000)</text>
    <text x="470" y="170" text-anchor="middle" font-size="17" fill="#1f6b40">liveness &#x2192; 200 UP (15 ms)</text>
    <line x1="631" y1="148" x2="669" y2="148" stroke="#336791" stroke-width="3" marker-end="url(#m-pf-b)"/>
    <rect x="673" y="106" width="435" height="84" rx="10" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
    <text x="890" y="141" text-anchor="middle" font-size="19" font-weight="800" fill="#245077">LB stops traffic · pod NOT restarted</text>
    <text x="890" y="170" text-anchor="middle" font-size="17" fill="#555">Restarting LabFlow won't unfreeze DB</text>
  </g>
  <g>
    <rect x="2" y="208" width="265" height="84" rx="10" fill="#fdf0ee" stroke="#c0392b" stroke-width="2.5"/>
    <text x="134" y="243" text-anchor="middle" font-size="19" font-weight="800" fill="#a52a1d">Bad: liveness = /health</text>
    <text x="134" y="272" text-anchor="middle" font-size="17" fill="#555">no RabbitMQ or DB blip</text>
    <line x1="268" y1="250" x2="306" y2="250" stroke="#c0392b" stroke-width="3" marker-end="url(#m-pf-r)"/>
    <rect x="310" y="208" width="320" height="84" rx="10" fill="#fff" stroke="#c0392b" stroke-width="2.5"/>
    <text x="470" y="243" text-anchor="middle" font-size="18" font-weight="700" fill="#c0392b">/health &#x2192; 503 DOWN</text>
    <text x="470" y="272" text-anchor="middle" font-size="17" fill="#a52a1d">liveness fails continuously</text>
    <line x1="631" y1="250" x2="669" y2="250" stroke="#c0392b" stroke-width="3" marker-end="url(#m-pf-r)"/>
    <rect x="673" y="208" width="435" height="84" rx="10" fill="#fdf0ee" stroke="#c0392b" stroke-width="2.5"/>
    <text x="890" y="243" text-anchor="middle" font-size="19" font-weight="800" fill="#a52a1d">Orchestrator restarts EVERY pod!</text>
    <text x="890" y="272" text-anchor="middle" font-size="17" fill="#555">A restart storm turns a blip into downtime</text>
  </g>
</svg>`;

/* SVG 5 (Slide 15): 4 secrets extracted from 168 MB heap.hprof. */
const heapSecretsSvg = () => `<svg viewBox="0 0 1110 182" width="1110" height="182" font-family="Arial">
  <g>
    <rect x="2" y="6" width="262" height="170" rx="12" fill="#fdf0ee" stroke="#c0392b" stroke-width="2.5"/>
    <text x="133" y="38" text-anchor="middle" font-size="19" font-weight="800" fill="#a52a1d">JWT Signing Key</text>
    <text x="133" y="82" text-anchor="middle" font-size="28" font-weight="800" fill="#c0392b">5&#x00D7; in heap</text>
    <text x="133" y="118" text-anchor="middle" font-size="16" fill="#404040" font-family="Menlo,monospace">LABFLOW_JWT_SECRET</text>
    <text x="133" y="152" text-anchor="middle" font-size="17" font-weight="700" fill="#a52a1d">Mint MANAGER token!</text>
  </g>
  <g>
    <rect x="283" y="6" width="262" height="170" rx="12" fill="#fdf0ee" stroke="#c0392b" stroke-width="2.5"/>
    <text x="414" y="38" text-anchor="middle" font-size="19" font-weight="800" fill="#a52a1d">PostgreSQL Password</text>
    <text x="414" y="82" text-anchor="middle" font-size="28" font-weight="800" fill="#c0392b">3&#x00D7; in heap</text>
    <text x="414" y="118" text-anchor="middle" font-size="16" fill="#404040" font-family="Menlo,monospace">LABFLOW_DB_PASSWORD</text>
    <text x="414" y="152" text-anchor="middle" font-size="17" font-weight="700" fill="#a52a1d">Direct DB access</text>
  </g>
  <g>
    <rect x="564" y="6" width="262" height="170" rx="12" fill="#fff7ef" stroke="#e08a1e" stroke-width="2.5"/>
    <text x="695" y="38" text-anchor="middle" font-size="19" font-weight="800" fill="#b85a2b">Student Password</text>
    <text x="695" y="82" text-anchor="middle" font-size="28" font-weight="800" fill="#e08a1e">1&#x00D7; in heap</text>
    <text x="695" y="118" text-anchor="middle" font-size="16" fill="#404040">Typed during login</text>
    <text x="695" y="152" text-anchor="middle" font-size="17" fill="#555">Request body still in RAM</text>
  </g>
  <g>
    <rect x="845" y="6" width="262" height="170" rx="12" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
    <text x="976" y="38" text-anchor="middle" font-size="19" font-weight="800" fill="#245077">Live JWT Token</text>
    <text x="976" y="82" text-anchor="middle" font-size="28" font-weight="800" fill="#336791">1&#x00D7; in heap</text>
    <text x="976" y="118" text-anchor="middle" font-size="16" fill="#404040" font-family="Menlo,monospace">eyJhbGciOiJIUzI1NiJ9…</text>
    <text x="976" y="152" text-anchor="middle" font-size="17" fill="#555">Active bearer session</text>
  </g>
</svg>`;

/* SVG 6 (Slide 16): VW / Cariad Dec 2024 attack chain. */
const vwCariadSvg = () => `<svg viewBox="0 0 1110 205" width="1110" height="205" font-family="Arial">
  <defs>
    <marker id="m-vw" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="8" markerHeight="8" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#b85a2b"/></marker>
  </defs>
  <g>
    <rect x="2" y="12" width="244" height="180" rx="14" fill="#fff7ef" stroke="#e08a1e" stroke-width="3"/>
    <rect x="74" y="26" width="100" height="28" rx="6" fill="#e08a1e"/>
    <text x="124" y="46" text-anchor="middle" font-size="16" font-weight="800" fill="#fff">ENTRY</text>
    <text x="124" y="96" text-anchor="middle" font-size="20" font-weight="800" fill="#b85a2b">Open heapdump</text>
    <text x="124" y="130" text-anchor="middle" font-size="17" fill="#555">Spring Boot Actuator</text>
    <text x="124" y="156" text-anchor="middle" font-size="17" fill="#555">on a Cariad server</text>
  </g>
  <line x1="248" y1="102" x2="286" y2="102" stroke="#b85a2b" stroke-width="3.5" marker-end="url(#m-vw)"/>
  <g>
    <rect x="290" y="12" width="244" height="180" rx="14" fill="#fdf0ee" stroke="#c0392b" stroke-width="3"/>
    <rect x="362" y="26" width="100" height="28" rx="6" fill="#c0392b"/>
    <text x="412" y="46" text-anchor="middle" font-size="16" font-weight="800" fill="#fff">SECRETS</text>
    <text x="412" y="96" text-anchor="middle" font-size="20" font-weight="800" fill="#a52a1d">Cloud credentials</text>
    <text x="412" y="130" text-anchor="middle" font-size="17" fill="#555">Extracted straight from</text>
    <text x="412" y="156" text-anchor="middle" font-size="17" fill="#555">the JVM memory dump</text>
  </g>
  <line x1="536" y1="102" x2="574" y2="102" stroke="#b85a2b" stroke-width="3.5" marker-end="url(#m-vw)"/>
  <g>
    <rect x="578" y="12" width="244" height="180" rx="14" fill="#fdf0ee" stroke="#c0392b" stroke-width="3"/>
    <rect x="650" y="26" width="100" height="28" rx="6" fill="#c0392b"/>
    <text x="700" y="46" text-anchor="middle" font-size="16" font-weight="800" fill="#fff">DATA</text>
    <text x="700" y="96" text-anchor="middle" font-size="22" font-weight="800" fill="#a52a1d">~800,000 EVs</text>
    <text x="700" y="130" text-anchor="middle" font-size="17" fill="#555">VW, Seat, Audi, Skoda</text>
    <text x="700" y="156" text-anchor="middle" font-size="17" fill="#555">movement history</text>
  </g>
  <line x1="824" y1="102" x2="862" y2="102" stroke="#b85a2b" stroke-width="3.5" marker-end="url(#m-vw)"/>
  <g>
    <rect x="866" y="12" width="242" height="180" rx="14" fill="#eef4fa" stroke="#336791" stroke-width="3"/>
    <rect x="937" y="26" width="100" height="28" rx="6" fill="#336791"/>
    <text x="987" y="46" text-anchor="middle" font-size="16" font-weight="800" fill="#fff">IMPACT</text>
    <text x="987" y="96" text-anchor="middle" font-size="20" font-weight="800" fill="#245077">Owner contacts</text>
    <text x="987" y="130" text-anchor="middle" font-size="17" fill="#555">Personal details linked</text>
    <text x="987" y="156" text-anchor="middle" font-size="17" fill="#555">to vehicle locations</text>
  </g>
</svg>`;

/* Thin-stroke icons for Slide 18 (At work). */
const icoRestart = iconSvg('<path d="M21 12a9 9 0 1 1-3-6.7L21 8"/><path d="M21 3v5h-5"/>', '#c0392b', 40);
const icoShield  = iconSvg('<path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/><path d="M9 12l2 2 4-4"/>', '#336791', 40);
const icoTerm    = iconSvg('<rect x="3" y="4" width="18" height="16" rx="2"/><path d="M7 10l3 2-3 2"/><path d="M13 14h4"/>', '#2f7d4f', 40);

export const slides = lamDeck({ chuong: 'Chapter 15 — Observability', bai: '15.1' }, [
  /* 1. Cover */
  { cover: true,
    t: 'Spring Boot Actuator,<br>safely',
    sub: 'Health probes, separate management ports,<br>and why an open heapdump leaks every secret.' },

  /* 2. Learning goals */
  { t: 'What you will get from this lesson', to: true, giua: true, body: `
<ul>
<li>Tell <b>liveness</b>, <b>readiness</b> and total <b>health</b> apart — and wire each probe right</li>
<li>Put Actuator on a <b>separate management port</b> (8081) and expose only 3 endpoints</li>
<li>Measure what happens when <b>Redis stops</b> vs when <b>PostgreSQL freezes</b></li>
<li>See an open <b>168 MB heapdump</b> leak JWT keys, DB passwords and a user’s password</li>
<li>Apply a <b>5-point production checklist</b> — and recognize the VW/Cariad 2024 breach</li>
</ul>
${box('Real lab measurements', 'Every response, HTTP status, byte count and latency in this lesson was measured on <b>LabFlow</b> (Spring Boot 4.1.2, Java 21, PostgreSQL 16, Redis 7).', 'lam')}` },

  /* 3. Everyday picture first */
  { t: 'Everyday picture first: monitor vs records room', body: `
${hospitalSvg()}
<p style="font-size:22px;margin:0">Actuator is the <b>window into a running app</b>: nurses glance at vitals from the corridor without opening the patient up — while the records room stays locked.</p>
${two(
  box('The common mistake', 'Moving the records room into the corridor <i>"so it is easier to debug"</i> — exposing <b>env</b>, <b>loggers</b> and <b>heapdump</b> to the Internet.', 'do2'),
  box('Our goal', 'Open only the vitals window on an <b>internal management port</b>; keep every secret, config dump and debug tool locked out.', 'xanh'),
)}` },

  /* 4. Three questions, three endpoints */
  { t: 'Three questions, three Actuator endpoints', body: `
${threeProbesSvg()}
${box('Rule of thumb', 'Mixing these three up is the #1 Actuator mistake. Never point a liveness probe at total ' + c('/actuator/health') + ' — a single optional dependency down will restart your app forever.', 'do2')}` },

  /* 5. Two ports, one Security chain */
  { t: 'Safe architecture: two ports, one Security chain', body: `
${twoPortsSvg()}
${two(
  box('Defense layer 1: Network', 'The public load balancer routes <b>port 8080 only</b>. Port 8081 lives behind the internal firewall for Prometheus and health probes.', 'lam'),
  box('Defense layer 2: Exposure &amp; roles', 'Only <b>health, info, prometheus</b> exist on port 8081. Component details require role <b>MANAGER</b>; debug endpoints stay unexposed.', 'xanh'),
)}` },

  /* 6. Safe application.properties */
  { t: 'Safe configuration: application.properties', body: `
${sql(`management.server.port=\${LABFLOW_MANAGEMENT_PORT:8081}
management.endpoints.web.exposure.include=health,info,prometheus
management.endpoint.health.probes.enabled=true
management.endpoint.health.show-details=when-authorized
management.endpoint.health.roles=MANAGER
management.endpoint.health.group.readiness.include=readinessState,db
management.info.env.enabled=true`, { lang: 'properties', sm: true, hl: [1, 2, 5, 6] })}
${bang(['Property', 'What it guarantees'], [
  [c('management.server.port=8081'), 'Moves Actuator off public port 8080 onto an internal management port'],
  [c('exposure.include=health,info,prometheus'), 'Explicit allow-list — never ' + c('*') + ' (blocks env, heapdump, loggers…)'],
  [c('show-details=when-authorized') + ' + ' + c('roles=MANAGER'), 'Strangers &amp; students see UP/DOWN only; MANAGER sees component details'],
  [c('group.readiness.include=readinessState,db'), 'Readiness requires PostgreSQL, not optional caches like Redis or RabbitMQ'],
], { crit: true, co: 18 })}
${box('Small Boot 2.6+ trap', c('/actuator/info') + ' starts empty until ' + c('management.info.env.enabled=true') + ' is set — easy to overlook.', '')}` },

  /* 7. Spring Security chain */
  { t: 'Protecting both ports with Spring Security', body: `
${java(`SecurityFilterChain chain(HttpSecurity http) throws Exception {
    http.cors(Customizer.withDefaults()).csrf(c -> c.disable())
        .sessionManagement(s -> s.sessionCreationPolicy(STATELESS))
        .authorizeHttpRequests(a -> a
            .requestMatchers("/api/v1/auth/**", "/error").permitAll()
            .requestMatchers(GET, "/api/v1/labs", "/api/v1/labs/*").permitAll()
            .requestMatchers(EndpointRequest.to("health","info","prometheus"))
                .permitAll()
            .requestMatchers(EndpointRequest.toAnyEndpoint()).hasRole("MANAGER")
            .anyRequest().authenticated())
        .oauth2ResourceServer(o -> o.jwt(j -> j.jwtAuthenticationConverter(vaiTro())))
        .addFilterAfter(new NguoiDungMdc(), BearerTokenAuthenticationFilter.class);
    return http.build();
}`, { sm: true, hl: [7, 8, 9] })}
${two(
  box('Why EndpointRequest?', 'Matches Actuator endpoints by <b>id</b> regardless of base path or port — safer than hardcoding ' + c('/actuator/**') + '.', 'lam'),
  box('One chain, both ports', 'LabFlow’s single ' + c('SecurityFilterChain') + ' in ' + c('BaoMat.java') + ' guards both ports (8080 &amp; 8081).', 'xanh'),
)}` },

  /* 8. Stranger vs student vs manager */
  { t: 'What a stranger, a student and a manager see', body: `
${term(`$ curl -s -w '  HTTP %{http_code}\\n' $QL/actuator/health
{"groups":["liveness","readiness"],"status":"DOWN"}  HTTP 503
$ curl -s -w '  HTTP %{http_code}\\n' $QL/actuator/health/liveness
{"status":"UP"}  HTTP 200
$ curl -s -w '  HTTP %{http_code}\\n' $QL/actuator/health/readiness
{"status":"UP"}  HTTP 200
$ curl -s -H "Authorization: Bearer $TQ" $QL/actuator/health | jq -c '.components|map_values(.status)'
{"db":"UP","diskSpace":"UP","livenessState":"UP","ping":"UP",
 "rabbit":"DOWN","readinessState":"UP","redis":"UP","ssl":"UP"}
$ curl -s -H "Authorization: Bearer $TQ" $QL/actuator/health | jq -r '.components.rabbit.details.error'
org.springframework.amqp.AmqpConnectException: java.net.ConnectException: Connection refused`, { sm: true, hl: [2, 9] })}
${bang(['Caller', '/actuator/health', '/actuator (index)'], [
  ['Stranger (no token)', 'DOWN only · HTTP 503', 'HTTP 401'],
  ['Student (Bearer token)', 'DOWN only · HTTP 503', 'HTTP 401'],
  ['MANAGER (Bearer token)', 'All 8 components + RabbitMQ error', '5 links: health, info, prometheus…'],
], { crit: true, co: 18 })}
<p class="nho" style="margin:0">Why is total health <b>DOWN</b> while both probes are <b>UP</b>? LabFlow carries the RabbitMQ starter from Lab 14 with no running broker — that one indicator pulls ${c('/actuator/health')} down.</p>` },

  /* 9. 401 vs 404 — not exposed beats protected */
  { t: 'Not exposed beats protected: 401 vs 404', body: `
${term(`$ curl -s -o /dev/null -w 'GET 8080/actuator/health      HTTP %{http_code}\\n' $API/actuator/health
GET 8080/actuator/health      HTTP 401
$ curl -s -o /dev/null -w 'GET 8080/actuator/prometheus  HTTP %{http_code}\\n' $API/actuator/prometheus
GET 8080/actuator/prometheus  HTTP 401
$ curl -s -o /dev/null -w 'GET 8081/actuator/env         HTTP %{http_code}\\n' $QL/actuator/env
GET 8081/actuator/env         HTTP 401
$ curl -s -o /dev/null -w 'HTTP %{http_code}\\n' -H "Authorization: Bearer $TQ" $QL/actuator/env
HTTP 404   # GET 8081/actuator/env (MANAGER)
$ curl -s -o /dev/null -w 'HTTP %{http_code}\\n' -H "Authorization: Bearer $TQ" $QL/actuator/heapdump
HTTP 404   # GET 8081/actuator/heapdump (MANAGER)
$ curl -s $QL/actuator/info
{"app":{"name":"labflow","version":"1.0.0"}}`, { sm: true, hl: [2, 8, 10] })}
${two(
  box('Why 401 on port 8080 (not 404)?', 'Actuator does not exist on 8080 — Spring Security stops the unauthenticated request <b>before</b> it ever reaches a handler.', 'lam'),
  box('Why 404 even for MANAGER on 8081?', c('env') + ' and ' + c('heapdump') + ' are <b>not exposed at all</b>. Not exposed beats protected: there is nothing left to misconfigure later.', 'xanh'),
)}` },

  /* 10. Experiment: when dependencies fail */
  { t: 'Experiment: when a dependency fails', body: `
${bang(['Scenario', '/health', '/health/liveness', '/health/readiness', 'GET /api/v1/labs'], [
  ['Normal (no RabbitMQ)', '503 · 0.64s', '200 · 0.018s', '200 · 0.009s', '200 OK'],
  ['Redis stopped (cache)', '503 · 0.63s', '200 · 0.008s', '200 · 0.014s', '200 (slower)'],
  ['PostgreSQL paused', '000 · 15.00s', '200 · 0.015s', '000 · 15.00s', '500 · 30.19s'],
  ['PostgreSQL unpaused', '503 · 0.03s', '200 · 0.011s', '200 · 0.013s', '200 OK'],
], { crit: true, hl: [2], co: 18 })}
${term(`$ docker pause postgres >/dev/null     # process stays up, never replies (like a hung network)
$ hoi
/actuator/health             HTTP 000 · 15.002416s
/actuator/health/liveness    HTTP 200 · 0.015333s
/actuator/health/readiness   HTTP 000 · 15.002683s
$ curl -s -o /dev/null -m 40 -w 'GET /api/v1/labs  HTTP %{http_code} · %{time_total}s\\n' $API/api/v1/labs
GET /api/v1/labs           HTTP 500 · 30.190747s`, { sm: true, hl: [4, 5, 7] })}
${cap('Measured on LabFlow (curl timeout -m 15s for probes, -m 40s for API). HTTP 000 means curl gave up waiting.')}` },

  /* 11. Why each probe behaved that way */
  { t: 'Why each probe behaved that way', body: `
${probeFailuresSvg()}
${box('Hidden latency lesson (Chapter 16 preview)', 'Why did readiness hang past 15 s and ' + c('GET /labs') + ' hit 500 at <b>30.19 s</b>? HikariCP defaults to a <b>30 s</b> ' + c('connection-timeout') + '. K8s times out its probe in 1–3 s and marks the pod unready, yet each probe still holds a management thread up to 30 s.', 'do2')}` },

  /* 12. Kubernetes probes YAML + lifecycle flow */
  { t: 'Wiring probes in Kubernetes', body: `
${yml(`livenessProbe:            # hung -> restart container
  httpGet: { path: /actuator/health/liveness, port: 8081 }
  periodSeconds: 10
  failureThreshold: 3
readinessProbe:           # not ready -> stop routing traffic, do NOT restart
  httpGet: { path: /actuator/health/readiness, port: 8081 }
  periodSeconds: 5
  timeoutSeconds: 2
startupProbe:             # give JVM time to boot before liveness starts counting
  httpGet: { path: /actuator/health/liveness, port: 8081 }
  failureThreshold: 30
  periodSeconds: 2`, { sm: true, hl: [2, 6, 10] })}
${flow([
  { t: '1. startupProbe', s: 'up to 60s (30 × 2s) for JVM', mau: '#336791' },
  { t: '2. readinessProbe', s: 'every 5s · timeout 2s → LB', mau: '#2f7d4f' },
  { t: '3. livenessProbe', s: 'every 10s · 3 fails → restart', mau: '#e08a1e' },
], { h: 122, fs: 20 })}
${cap('Configuration sample for Kubernetes (Docker Compose in Chapter 17 uses the same probe path in healthcheck).')}` },

  /* 13. The wrong way: tutorial trap */
  { t: 'The wrong way: "open Actuator to debug"', body: `
${java(`// Profile c15-mo (demo ONLY) — the dangerous tutorial pattern
@Profile("c15-mo") @Configuration
class DemoActuatorMo {
    @Bean @Order(0)
    SecurityFilterChain actuatorMo(HttpSecurity http) throws Exception {
        http.securityMatcher(EndpointRequest.toAnyEndpoint())
            .csrf(c -> c.disable())              // copied from API chain!
            .authorizeHttpRequests(a -> a.anyRequest().permitAll());
        return http.build();
    }
}`, { sm: true, hl: [7, 8] })}
${vsd(
  `<p style="font-size:19px;margin:0"><b>Tutorial disaster (c15-mo)</b></p>
   <ul style="font-size:18px;margin:6px 0 0;gap:4px">
     <li>${c('management.server.port=8080')} (public!)</li>
     <li>${c('exposure.include=*')} + ${c('heapdump.access=unrestricted')}</li>
     <li>${c('permitAll()')} + ${c('csrf.disable()')} removes even accidental POST protection (CSRF returned <b>403</b> before it was disabled!)</li>
   </ul>`,
  `<p style="font-size:19px;margin:0"><b>Safe LabFlow production</b></p>
   <ul style="font-size:18px;margin:6px 0 0;gap:4px">
     <li>${c('management.server.port=8081')} (internal LAN)</li>
     <li>${c('exposure.include=health,info,prometheus')}</li>
     <li>Boot 4 keeps ${c('heapdump')} &amp; ${c('shutdown')} at ${c('access=none')} by default; details gated to <b>MANAGER</b></li>
   </ul>`,
)}` },

  /* 14. Attacking LabFlow 1/2: Recon & /env illusion */
  { t: 'Attacking LabFlow (1/2): Recon & /env', body: `
${term(`# From the Internet, no Bearer token — running with c15-mo + include=*:
$ curl -s $API/actuator | jq -r '._links | keys | "\\(length) links: \\(join(" "))"'
25 links: beans caches caches-cache conditions configprops env flyway
health health-path heapdump info loggers loggers-name mappings metrics
modulith prometheus sbom sbom-id scheduledtasks self threaddump ...

$ curl -s $API/actuator/env | jq -c '... {LABFLOW_JWT_SECRET, LABFLOW_DB_PASSWORD}'
{"LABFLOW_JWT_SECRET":"******","LABFLOW_DB_PASSWORD":"******"}`, { sm: true, hl: [3, 4, 8] })}
${two(
  box('25 recon links handed over', 'Every Spring bean, URL mapping, Flyway history, scheduled task, and the <b>SBOM</b> (every library + version — an instant CVE lookup list).', 'do2'),
  box('The /actuator/env illusion', 'Since Boot 3, ' + c('show-values') + ' defaults to ' + c('never') + ', printing ' + c('******') + '. Most teams check ' + c('/env') + ', see stars, and stop checking.', ''),
)}
${box('Masking is NOT access control', c('/env') + ' still leaks variable names, hosts and topology — and the unmasked secrets sit right next door in ' + c('/heapdump') + '.', 'lam')}` },

  /* 15. Attacking LabFlow 2/2: 168 MB heapdump & loggers */
  { t: 'Attacking LabFlow (2/2): heapdump & loggers', body: `
${term(`$ curl -s -o /tmp/heap.hprof -w 'HTTP %{http_code} · %{size_download} byte · %{time_total}s\\n' \\
  $API/actuator/heapdump
HTTP 200 · 168731805 byte · 1.391832s

$ curl -s -o /dev/null -w 'POST loggers/ROOT DEBUG => HTTP %{http_code}\\n' \\
  -H "$J" -d '{"configuredLevel":"DEBUG"}' $API/actuator/loggers/ROOT
POST loggers/ROOT DEBUG => HTTP 204      # 5 GET /api/v1/labs requests now emit 370 log lines!

$ curl -s -o /dev/null -w 'POST /actuator/shutdown => HTTP %{http_code}\\n' -X POST $API/actuator/shutdown
POST /actuator/shutdown => HTTP 401      # stays closed even with * (Boot 4 default: access=none)`, { sm: true, hl: [3, 7] })}
${heapSecretsSvg()}
${cap('Extracted via plain strings | grep on /tmp/heap.hprof — plus anonymous DEBUG logging can fill disks or mute security logs.')}` },

  /* 16. Real incident: Volkswagen / Cariad (Dec 2024) */
  { t: 'Hacker corner: Volkswagen / Cariad (December 2024)', body: `
${vwCariadSvg()}
${two(
  box('No password was "cracked"', 'Presented at <b>38C3 (Dec 2024)</b> by the Chaos Computer Club. An open Spring Boot Actuator ' + c('heapdump') + ' on a Cariad server leaked cloud credentials for <b>~800,000 electric cars</b>. The service handed over its own memory — just like LabFlow on the previous slide.', 'do2'),
  box('How to prevent it', '<ul style="font-size:19px;margin:4px 0 0;gap:5px"><li>Never expose ' + c('heapdump') + ' — follow the 5-point checklist</li><li>Scan public URLs for ' + c('/actuator') + ' in CI &amp; uptime checks</li><li>Rotate every secret from any unaccounted heap dump</li><li>Use short-lived, minimum-scope cloud credentials</li></ul>', 'xanh'),
)}` },

  /* 17. Safe production checklist */
  { t: 'A safe checklist for every Spring Boot service', body: `
${steps([
  '<b>Expose only what you use:</b> ' + c('health,info,prometheus') + '. Never put ' + c('*') + ' in a shared ' + c('application.properties') + '.',
  '<b>Separate management port:</b> run Actuator on port ' + c('8081') + ', unrouted by the public LB and firewalled to the internal network.',
  '<b>Never expose debug endpoints:</b> keep ' + c('heapdump') + ', ' + c('threaddump') + ', ' + c('env') + ', ' + c('loggers') + ', ' + c('configprops') + ' off. Take dumps on the host with ' + c('jcmd <pid> GC.heap_dump') + ' and treat the file as a secret.',
  '<b>Gate details &amp; split probes:</b> ' + c('show-details=when-authorized') + ' for an operator role; liveness without DB; readiness with required dependencies only.',
  '<b>Test like an attacker in CI:</b> ' + c('curl') + ' every actuator path on the public port from outside — expect <b>401/404</b>, never <b>200</b>.',
])}
${box('Spring Boot 4 per-endpoint access', 'Boot 4 adds ' + c('access') + ' (' + c('none') + ', ' + c('read-only') + ', ' + c('unrestricted') + ') per endpoint: ' + c('heapdump') + ' and ' + c('shutdown') + ' stay ' + c('none') + ' unless you explicitly unlock them.', 'lam')}` },

  /* 18. Compared with Node.js + At work */
  { t: 'Compared with Node.js — and at work', body: `
${bang(['Capability', 'Spring Boot', 'Node.js / Express'], [
  ['Health probes', 'Built-in ' + c('/actuator/health/{liveness,readiness}'), 'Hand-written ' + c('/healthz') + ', ' + c('/readyz') + ' (terminus, lightship)'],
  ['Metrics', 'Built-in ' + c('/actuator/prometheus') + ' on port 8081', c('prom-client') + ' served on a separate port'],
  ['Heap snapshot', c('/actuator/heapdump') + ' (keep off!) or ' + c('jcmd'), c('node --inspect') + ' or ' + c('v8.writeHeapSnapshot()')],
  ['Trade-off', 'One dependency gives a lot — easy to over-expose', 'Manual wiring — same rules: no DB in liveness, debug private'],
], { crit: true, co: 18 })}
${icards([
  [icoRestart, 'Pods restarting?', 'First ticket on a new team: check which path <b>livenessProbe</b> calls before reading any Java code.'],
  [icoShield, 'Pentest #1 target', 'Security reviews scan ' + c('/actuator') + ' first — one of the most common findings on Spring apps.'],
  [icoTerm, 'Team README rule', 'Actuator on 8081, 3 endpoints, and a CI curl check that fails if ' + c('8080/actuator/env') + ' returns 200.'],
], 3, { fs: 19 })}
${box('Same rules in both worlds', 'Whether you ship Spring Boot or Node.js: keep <b>liveness</b> free of the DB, include only required dependencies in <b>readiness</b>, and keep debug/heap endpoints off the public network.', 'lam')}` },

  /* 19. Exercise + solution */
  { t: 'Practice: three production scenarios', body: `
<ol style="font-size:21px;gap:5px">
<li>With PostgreSQL frozen, readiness hung &gt; 15 s. Which property makes it fail in <b>2 s</b> — and what changes for normal API calls?</li>
<li>A teammate adds ${c('exposure.include=*')} "only in ${c('application-dev.properties')}", then CI starts public staging with ${c('SPRING_PROFILES_ACTIVE=dev')}. What leaks?</li>
<li>Write a CI shell check against the public port that fails the build on any exposed sensitive actuator endpoint.</li>
</ol>
${sql(`for p in env heapdump loggers configprops threaddump beans mappings; do
  c=$(curl -s -o /dev/null -w '%{http_code}' https://staging.example/actuator/$p)
  [ "$c" = 200 ] && { echo "EXPOSED /actuator/$p"; exit 1; }
done`, { lang: 'bash', sm: true, hl: [3] })}
${box('Answers (1 &amp; 2)', '<b>1)</b> ' + c('spring.datasource.hikari.connection-timeout=2000') + ' (ms) — normal requests also fail fast (500/503 in 2 s instead of hanging 30 s; measured in Ch. 16).<br><b>2)</b> All 25 links, ' + c('/env') + ', ' + c('/heapdump') + ' &amp; ' + c('/loggers') + ' leak: profiles define <i>how</i> an app starts, not <i>where</i> it runs. Give staging production rules and block port 8081 at the network.', 'xanh')}` },

  /* 20. Check yourself */
  { t: 'Check yourself', to: true, giua: true, body: `
<ol>
<li><b>Liveness vs readiness:</b> what happens when each fails, and why must liveness never check PostgreSQL?</li>
<li>${c('/actuator/env')} masks secrets as ${c('******')} — why is exposing it still unsafe?</li>
<li>Health turns <b>DOWN</b> because Redis (cache) stopped — what do you change?</li>
</ol>
${box('Answers', '<b>1)</b> Liveness fails ⇒ restart container; readiness fails ⇒ stop routing traffic, keep process. Checking DB in liveness turns a DB blip into a restart storm.<br><b>2)</b> ' + c('/env') + ' still leaks variable names, hosts and structure, and ' + c('/heapdump') + ' holds the real values. Masking is a last line, not access control.<br><b>3)</b> Set ' + c('management.endpoint.health.group.readiness.include=readinessState,db') + ' so only required dependencies gate readiness; keep Redis on dashboards/alerts.', 'xanh')}` },

  /* 21. Summary & key terms */
  { t: 'Summary', giua: true, body: `
<ul style="font-size:23px">
<li><b>Liveness</b> without DB, <b>readiness</b> with DB, total <b>health</b> for humans — Redis down kept LabFlow ready; paused PostgreSQL made it unready while staying alive</li>
<li><b>3 exposed endpoints</b> (${c('health,info,prometheus')}) on internal port <b>8081</b>; details for <b>MANAGER</b> only</li>
<li>Tutorial ${c('include=*')} + ${c('permitAll')} leaked a <b>168 MB heap</b> with JWT key, DB password &amp; user password — the same class of mistake as <b>VW/Cariad (2024)</b></li>
</ul>
<div style="display:flex;flex-wrap:wrap;gap:9px;margin-top:4px">
  ${kw('Actuator', 'operational endpoints')}
  ${kw('Exposure', 'HTTP allow-list')}
  ${kw('Access (Boot 4)', 'none · read-only · unrestricted')}
  ${kw('Management port', 'separate internal port')}
  ${kw('Health group', 'named indicator subset')}
  ${kw('Liveness / readiness', 'restart vs stop traffic')}
  ${kw('Heap dump', 'full JVM memory file')}
</div>
${box('Next &amp; references', 'Next: <b>Lesson 15.2</b> — observing metrics &amp; percentiles with Prometheus · 38C3 VW/Cariad talk (Dec 2024)<br>Docs: <b>docs.spring.io/spring-boot/reference/actuator/endpoints.html</b>', 'lam')}` },
]);
