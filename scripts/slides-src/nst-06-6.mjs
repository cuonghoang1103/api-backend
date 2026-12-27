/**
 * nst-06-6 — NestJS · Chapter 6 · Lesson 6.6 "Lab: Room booking storage that survives concurrent requests".
 * Source: ngu-canh/bai-web.html (Chapter 6 · Lab 6.6). All code and terminal outputs come from the real lab run.
 */
import { lamDeck, ts, term, runTs, bang, two, box, cards, icards, iconSvg, hub, layers, vsd, c } from './_nst-chung.mjs';

export const deck = {
  key: 'nst-06-6',
  code: 'NEST 6.6',
  title: 'Room booking storage that survives concurrent requests',
  sub: 'PrismaService · EXCLUDE constraint · Optimistic locking · Real PostgreSQL e2e tests',
};

/* SVG 1 (Slide 3): Everyday metaphor — "ask first" vs single turnstile gatekeeper. */
const turnstileSvg = () => `<svg viewBox="0 0 1110 310" width="1110" height="310" font-family="Arial">
  <defs>
    <marker id="arrR" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#c0392b"/></marker>
    <marker id="arrG" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#2f7d4f"/></marker>
    <marker id="arrO" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#e08a1e"/></marker>
  </defs>
  <!-- Left: Ask first (broken under concurrency) -->
  <rect x="6" y="8" width="536" height="294" rx="14" fill="#fdf0ee" stroke="#c0392b" stroke-width="2.5"/>
  <text x="274" y="42" text-anchor="middle" font-size="21" font-weight="800" fill="#a52a1d">✗ Ask first: "Is room AL-301 free?"</text>
  <rect x="26" y="70" width="136" height="44" rx="8" fill="#fff" stroke="#c0392b" stroke-width="2"/>
  <text x="94" y="98" text-anchor="middle" font-size="17" font-weight="700" fill="#333">Student #1</text>
  <rect x="26" y="130" width="136" height="44" rx="8" fill="#fff" stroke="#c0392b" stroke-width="2"/>
  <text x="94" y="158" text-anchor="middle" font-size="17" font-weight="700" fill="#333">Student #2</text>
  <rect x="26" y="190" width="136" height="44" rx="8" fill="#fff" stroke="#c0392b" stroke-width="2"/>
  <text x="94" y="218" text-anchor="middle" font-size="17" font-weight="700" fill="#333">Student #3</text>
  <line x1="164" y1="92" x2="228" y2="132" stroke="#c0392b" stroke-width="2.5" marker-end="url(#arrR)"/>
  <line x1="164" y1="152" x2="228" y2="152" stroke="#c0392b" stroke-width="2.5" marker-end="url(#arrR)"/>
  <line x1="164" y1="212" x2="228" y2="172" stroke="#c0392b" stroke-width="2.5" marker-end="url(#arrR)"/>
  <rect x="234" y="106" width="124" height="92" rx="10" fill="#fff" stroke="#e08a1e" stroke-width="2.5"/>
  <text x="296" y="142" text-anchor="middle" font-size="17" font-weight="800" fill="#b85a2b">SELECT</text>
  <text x="296" y="168" text-anchor="middle" font-size="16" fill="#555">"Yes, free!"</text>
  <text x="296" y="188" text-anchor="middle" font-size="16" fill="#555">(to all 3)</text>
  <line x1="360" y1="152" x2="394" y2="152" stroke="#c0392b" stroke-width="3" marker-end="url(#arrR)"/>
  <rect x="400" y="96" width="126" height="112" rx="10" fill="#fff" stroke="#c0392b" stroke-width="2.5"/>
  <text x="463" y="136" text-anchor="middle" font-size="18" font-weight="800" fill="#a52a1d">AL-301</text>
  <text x="463" y="164" text-anchor="middle" font-size="16" font-weight="700" fill="#c0392b">3 INSERTs</text>
  <text x="463" y="188" text-anchor="middle" font-size="16" fill="#555">double-booked</text>
  <text x="274" y="278" text-anchor="middle" font-size="17" font-weight="700" fill="#a52a1d">Gap between check and insert = race condition</text>

  <!-- Right: Single turnstile gatekeeper -->
  <rect x="568" y="8" width="536" height="294" rx="14" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="836" y="42" text-anchor="middle" font-size="21" font-weight="800" fill="#1f6b40">✓ One turnstile at the door (DB EXCLUDE)</text>
  <rect x="586" y="92" width="130" height="118" rx="10" fill="#fff" stroke="#336791" stroke-width="2.5"/>
  <text x="651" y="134" text-anchor="middle" font-size="22" font-weight="800" fill="#336791">50 POSTs</text>
  <text x="651" y="164" text-anchor="middle" font-size="16" fill="#555">same room</text>
  <text x="651" y="186" text-anchor="middle" font-size="16" fill="#555">same instant</text>
  <line x1="718" y1="151" x2="754" y2="151" stroke="#2f7d4f" stroke-width="3" marker-end="url(#arrG)"/>
  <!-- Turnstile gate -->
  <rect x="760" y="84" width="154" height="134" rx="10" fill="#eef4fa" stroke="#336791" stroke-width="3"/>
  <text x="837" y="122" text-anchor="middle" font-size="18" font-weight="800" fill="#245077">EXCLUDE</text>
  <text x="837" y="148" text-anchor="middle" font-size="16" fill="#555">atomic index</text>
  <text x="837" y="172" text-anchor="middle" font-size="16" fill="#555">gatekeeper</text>
  <text x="837" y="198" text-anchor="middle" font-size="16" font-weight="700" fill="#245077">SQLSTATE 23P01</text>
  <!-- 1 enters -->
  <line x1="916" y1="120" x2="952" y2="108" stroke="#2f7d4f" stroke-width="3" marker-end="url(#arrG)"/>
  <rect x="958" y="72" width="130" height="66" rx="10" fill="#fff" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="1023" y="102" text-anchor="middle" font-size="19" font-weight="800" fill="#1f6b40">1 × 201</text>
  <text x="1023" y="125" text-anchor="middle" font-size="16" fill="#555">1 row saved</text>
  <!-- 49 bounce -->
  <line x1="916" y1="184" x2="952" y2="196" stroke="#e08a1e" stroke-width="3" marker-end="url(#arrO)"/>
  <rect x="958" y="164" width="130" height="66" rx="10" fill="#fff7ef" stroke="#e08a1e" stroke-width="2.5"/>
  <text x="1023" y="194" text-anchor="middle" font-size="19" font-weight="800" fill="#b85a2b">49 × 409</text>
  <text x="1023" y="217" text-anchor="middle" font-size="16" fill="#555">clean conflict</text>
  <text x="836" y="278" text-anchor="middle" font-size="17" font-weight="700" fill="#1f6b40">No pre-check query — PostgreSQL decides atomically</text>
</svg>`;

/* SVG 2 (Slide 9): Two admins racing on PATCH /bookings/:id/status with version = 1. */
const versionRaceSvg = () => `<svg viewBox="0 0 1110 350" width="1110" height="350" font-family="Arial">
  <defs>
    <marker id="vG" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#2f7d4f"/></marker>
    <marker id="vR" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#c0392b"/></marker>
    <marker id="vB" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#336791"/></marker>
  </defs>
  <!-- Headers -->
  <rect x="16" y="10" width="210" height="50" rx="10" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <text x="121" y="42" text-anchor="middle" font-size="20" font-weight="800" fill="#245077">Admin A</text>
  <rect x="405" y="10" width="300" height="50" rx="10" fill="#fff7ef" stroke="#e08a1e" stroke-width="2.5"/>
  <text x="555" y="42" text-anchor="middle" font-size="20" font-weight="800" fill="#b85a2b">PostgreSQL (Booking #1)</text>
  <rect x="884" y="10" width="210" height="50" rx="10" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <text x="989" y="42" text-anchor="middle" font-size="20" font-weight="800" fill="#245077">Admin B</text>

  <!-- Lifelines -->
  <line x1="121" y1="60" x2="121" y2="338" stroke="#c9d5e2" stroke-width="3" stroke-dasharray="6 5"/>
  <line x1="555" y1="60" x2="555" y2="338" stroke="#e3c9ae" stroke-width="3" stroke-dasharray="6 5"/>
  <line x1="989" y1="60" x2="989" y2="338" stroke="#c9d5e2" stroke-width="3" stroke-dasharray="6 5"/>

  <!-- t0: initial row state -->
  <rect x="415" y="76" width="280" height="44" rx="8" fill="#fff" stroke="#336791" stroke-width="2"/>
  <text x="555" y="104" text-anchor="middle" font-size="17" font-weight="700" fill="#245077">status = PENDING · version = 1</text>
  <line x1="412" y1="98" x2="128" y2="98" stroke="#336791" stroke-width="2.5" marker-end="url(#vB)"/>
  <line x1="698" y1="98" x2="982" y2="98" stroke="#336791" stroke-width="2.5" marker-end="url(#vB)"/>
  <text x="270" y="90" text-anchor="middle" font-size="16" fill="#555">sees version 1</text>
  <text x="840" y="90" text-anchor="middle" font-size="16" fill="#555">sees version 1</text>

  <!-- t1: Admin A updates first -->
  <line x1="124" y1="154" x2="404" y2="154" stroke="#2f7d4f" stroke-width="3" marker-end="url(#vG)"/>
  <text x="264" y="144" text-anchor="middle" font-size="16" font-weight="700" fill="#1f6b40">PATCH { APPROVED, v: 1 }</text>
  <rect x="410" y="134" width="290" height="62" rx="8" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="555" y="160" text-anchor="middle" font-size="17" font-weight="800" fill="#1f6b40">count = 1 → row updated</text>
  <text x="555" y="184" text-anchor="middle" font-size="16" fill="#1f6b40">status = APPROVED · version = 2</text>
  <line x1="408" y1="186" x2="128" y2="186" stroke="#2f7d4f" stroke-width="2.5" stroke-dasharray="6 4" marker-end="url(#vG)"/>
  <text x="264" y="208" text-anchor="middle" font-size="16" font-weight="700" fill="#1f6b40">200 OK (version: 2)</text>

  <!-- t2: Admin B sends stale version 1 -->
  <line x1="986" y1="252" x2="706" y2="252" stroke="#c0392b" stroke-width="3" marker-end="url(#vR)"/>
  <text x="846" y="242" text-anchor="middle" font-size="16" font-weight="700" fill="#a52a1d">PATCH { REJECTED, v: 1 }</text>
  <rect x="410" y="232" width="290" height="62" rx="8" fill="#fdf0ee" stroke="#c0392b" stroke-width="2.5"/>
  <text x="555" y="258" text-anchor="middle" font-size="17" font-weight="800" fill="#a52a1d">WHERE v=1 &amp; PENDING</text>
  <text x="555" y="282" text-anchor="middle" font-size="16" fill="#a52a1d">matches 0 rows (count === 0)</text>
  <line x1="702" y1="284" x2="982" y2="284" stroke="#c0392b" stroke-width="2.5" stroke-dasharray="6 4" marker-end="url(#vR)"/>
  <text x="846" y="308" text-anchor="middle" font-size="16" font-weight="800" fill="#a52a1d">409 STALE_VERSION</text>
</svg>`;

/* SVG 3 (Slide 11): Exception filter flow — throw e escapes Nest vs super.catch stays inside Nest. */
const filterFlowSvg = () => `<svg viewBox="0 0 1110 330" width="1110" height="330" font-family="Arial">
  <defs>
    <marker id="fR" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#c0392b"/></marker>
    <marker id="fG" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#2f7d4f"/></marker>
  </defs>
  <!-- Top lane: Wrong (throw e) -->
  <rect x="6" y="8" width="1098" height="148" rx="14" fill="#fdf0ee" stroke="#e3a59c" stroke-width="2"/>
  <text x="24" y="36" font-size="18" font-weight="800" fill="#a52a1d">✗ BUGGY: implements ExceptionFilter + throw e</text>
  <rect x="24" y="54" width="182" height="80" rx="10" fill="#fff" stroke="#c0392b" stroke-width="2"/>
  <text x="115" y="88" text-anchor="middle" font-size="18" font-weight="700" fill="#333">Service throws</text>
  <text x="115" y="114" text-anchor="middle" font-size="16" fill="#a52a1d">ConflictException</text>
  <line x1="208" y1="94" x2="246" y2="94" stroke="#c0392b" stroke-width="3" marker-end="url(#fR)"/>

  <rect x="252" y="54" width="230" height="80" rx="10" fill="#fff" stroke="#c0392b" stroke-width="2.5"/>
  <text x="367" y="86" text-anchor="middle" font-size="18" font-weight="800" fill="#a52a1d">BookingConflictFilter</text>
  <text x="367" y="114" text-anchor="middle" font-size="16" font-family="Menlo,monospace" fill="#c0392b">throw e; // exits!</text>
  <line x1="484" y1="94" x2="582" y2="94" stroke="#c0392b" stroke-width="3" marker-end="url(#fR)"/>
  <text x="535" y="82" text-anchor="middle" font-size="16" font-weight="700" fill="#a52a1d">escapes</text>

  <rect x="588" y="54" width="216" height="80" rx="10" fill="#fff" stroke="#c0392b" stroke-width="2"/>
  <text x="696" y="88" text-anchor="middle" font-size="18" font-weight="700" fill="#333">Express default</text>
  <text x="696" y="114" text-anchor="middle" font-size="16" fill="#555">error handler</text>
  <line x1="806" y1="94" x2="844" y2="94" stroke="#c0392b" stroke-width="3" marker-end="url(#fR)"/>

  <rect x="850" y="54" width="236" height="80" rx="10" fill="#c0392b"/>
  <text x="968" y="86" text-anchor="middle" font-size="17" font-weight="800" fill="#fff">text/html + stack trace</text>
  <text x="968" y="114" text-anchor="middle" font-size="16" fill="#fde2e0">body.code is undefined</text>

  <!-- Bottom lane: Fixed (super.catch) -->
  <rect x="6" y="174" width="1098" height="148" rx="14" fill="#f1f9f4" stroke="#9fd0b2" stroke-width="2"/>
  <text x="24" y="202" font-size="18" font-weight="800" fill="#1f6b40">✓ FIXED: extends BaseExceptionFilter + return super.catch(e, host)</text>
  <rect x="24" y="220" width="182" height="80" rx="10" fill="#fff" stroke="#2f7d4f" stroke-width="2"/>
  <text x="115" y="254" text-anchor="middle" font-size="18" font-weight="700" fill="#333">Service throws</text>
  <text x="115" y="280" text-anchor="middle" font-size="16" fill="#1f6b40">ConflictException</text>
  <line x1="208" y1="260" x2="246" y2="260" stroke="#2f7d4f" stroke-width="3" marker-end="url(#fG)"/>

  <rect x="252" y="220" width="230" height="80" rx="10" fill="#fff" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="367" y="252" text-anchor="middle" font-size="18" font-weight="800" fill="#1f6b40">BookingConflictFilter</text>
  <text x="367" y="280" text-anchor="middle" font-size="16" font-family="Menlo,monospace" fill="#1f6b40">super.catch(e, host)</text>
  <line x1="484" y1="260" x2="582" y2="260" stroke="#2f7d4f" stroke-width="3" marker-end="url(#fG)"/>
  <text x="535" y="248" text-anchor="middle" font-size="16" font-weight="700" fill="#1f6b40">delegates</text>

  <rect x="588" y="220" width="216" height="80" rx="10" fill="#fff" stroke="#2f7d4f" stroke-width="2"/>
  <text x="696" y="254" text-anchor="middle" font-size="18" font-weight="700" fill="#333">BaseExceptionFilter</text>
  <text x="696" y="280" text-anchor="middle" font-size="16" fill="#555">Nest built-in handler</text>
  <line x1="806" y1="260" x2="844" y2="260" stroke="#2f7d4f" stroke-width="3" marker-end="url(#fG)"/>

  <rect x="850" y="220" width="236" height="80" rx="10" fill="#2f7d4f"/>
  <text x="968" y="252" text-anchor="middle" font-size="18" font-weight="800" fill="#fff">JSON 409 response</text>
  <text x="968" y="280" text-anchor="middle" font-size="16" fill="#e1f5ea">code: "STALE_VERSION"</text>
</svg>`;

/* SVG 4 (Slide 15): Half-open [) vs Closed [] interval edge at 9:30. */
const rangeEdgeSvg = () => `<svg viewBox="0 0 1110 296" width="1110" height="296" font-family="Arial">
  <!-- Row 1: Half-open [) -->
  <rect x="6" y="6" width="1098" height="134" rx="12" fill="#f1f9f4" stroke="#9fd0b2" stroke-width="2"/>
  <text x="26" y="34" font-size="19" font-weight="800" fill="#1f6b40">✓ Half-open range '[)' — touching at 9:30 is NOT an overlap</text>
  <line x1="70" y1="92" x2="770" y2="92" stroke="#bfbfbf" stroke-width="3"/>
  <line x1="415" y1="54" x2="415" y2="105" stroke="#2f7d4f" stroke-width="1.5" stroke-dasharray="4 3" opacity="0.55"/>
  <!-- Booking 1: [7:30, 9:30) -->
  <rect x="110" y="62" width="294" height="26" rx="6" fill="#2f7d4f" fill-opacity=".22" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="257" y="81" text-anchor="middle" font-size="16" font-weight="700" fill="#1f6b40">SE1: [07:30, 09:30)</text>
  <circle cx="110" cy="92" r="7" fill="#2f7d4f"/>
  <circle cx="404" cy="92" r="7" fill="#fff" stroke="#2f7d4f" stroke-width="3"/>
  <!-- Booking 2: [9:30, 11:00) -->
  <rect x="426" y="62" width="274" height="26" rx="6" fill="#336791" fill-opacity=".22" stroke="#336791" stroke-width="2.5"/>
  <text x="563" y="81" text-anchor="middle" font-size="16" font-weight="700" fill="#245077">SE2: [09:30, 11:00)</text>
  <circle cx="426" cy="92" r="7" fill="#336791"/>
  <circle cx="700" cy="92" r="7" fill="#fff" stroke="#336791" stroke-width="3"/>
  <!-- Time ticks -->
  <text x="110" y="124" text-anchor="middle" font-size="17" font-weight="700" fill="#404040">07:30</text>
  <text x="415" y="124" text-anchor="middle" font-size="17" font-weight="800" fill="#1f6b40">09:30 (SE2 only)</text>
  <text x="700" y="124" text-anchor="middle" font-size="17" font-weight="700" fill="#404040">11:00</text>
  <!-- Result badge -->
  <rect x="815" y="48" width="265" height="68" rx="10" fill="#2f7d4f"/>
  <text x="947" y="79" text-anchor="middle" font-size="20" font-weight="800" fill="#fff">Both return 201</text>
  <text x="947" y="103" text-anchor="middle" font-size="16" fill="#e1f5ea">09:30 excluded from SE1</text>

  <!-- Row 2: Closed [] -->
  <rect x="6" y="156" width="1098" height="134" rx="12" fill="#fdf0ee" stroke="#e3a59c" stroke-width="2"/>
  <text x="26" y="184" font-size="19" font-weight="800" fill="#a52a1d">✗ Closed range '[]' — 9:30 belongs to BOTH bookings</text>
  <line x1="70" y1="242" x2="770" y2="242" stroke="#bfbfbf" stroke-width="3"/>
  <rect x="110" y="212" width="305" height="26" rx="6" fill="#e08a1e" fill-opacity=".22" stroke="#e08a1e" stroke-width="2.5"/>
  <text x="262" y="231" text-anchor="middle" font-size="16" font-weight="700" fill="#b85a2b">SE1: [07:30, 09:30]</text>
  <rect x="415" y="212" width="285" height="26" rx="6" fill="#c0392b" fill-opacity=".22" stroke="#c0392b" stroke-width="2.5"/>
  <text x="557" y="231" text-anchor="middle" font-size="16" font-weight="700" fill="#a52a1d">SE2: [09:30, 11:00]</text>
  <circle cx="110" cy="242" r="7" fill="#e08a1e"/>
  <circle cx="415" cy="242" r="9" fill="#c0392b" stroke="#fff" stroke-width="2.5"/>
  <circle cx="700" cy="242" r="7" fill="#c0392b"/>
  <text x="110" y="274" text-anchor="middle" font-size="17" font-weight="700" fill="#404040">07:30</text>
  <text x="415" y="274" text-anchor="middle" font-size="17" font-weight="800" fill="#c0392b">09:30 COLLISION!</text>
  <text x="700" y="274" text-anchor="middle" font-size="17" font-weight="700" fill="#404040">11:00</text>
  <rect x="815" y="198" width="265" height="68" rx="10" fill="#c0392b"/>
  <text x="947" y="229" text-anchor="middle" font-size="20" font-weight="800" fill="#fff">SE2 gets 409</text>
  <text x="947" y="253" text-anchor="middle" font-size="16" fill="#fde2e0">edge test fails loudly</text>
</svg>`;

/* Crisp single-color outline icons for icards (24x24). */
const icoBolt = iconSvg('<polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"/>', '#e08a1e', 40);
const icoClock = iconSvg('<circle cx="12" cy="12" r="9"/><polyline points="12 7 12 12 15 15"/>', '#336791', 40);
const icoUnlock = iconSvg('<rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 7.6-1.7"/>', '#2f7d4f', 40);
const icoLayers = iconSvg('<polygon points="12 2 2 7 12 12 22 7 12 2"/><polyline points="2 17 12 22 22 17"/><polyline points="2 12 12 17 22 12"/>', '#b85a2b', 40);
const icoShield = iconSvg('<path d="M12 2l8 4v6c0 5-3.5 9.4-8 10-4.5-.6-8-5-8-10V6l8-4z"/><line x1="9" y1="9" x2="15" y2="15"/><line x1="15" y1="9" x2="9" y2="15"/>', '#c0392b', 40);

export const slides = lamDeck({ chuong: 'Chapter 6 — Databases in Nest', bai: '6.6' }, [
  /* 1. Cover */
  {
    cover: true,
    t: 'Lab: Room booking storage<br>that survives concurrent requests',
    sub: 'PrismaService · EXCLUDE constraint · Optimistic locking ·<br>Real PostgreSQL e2e tests',
  },

  /* 2. Chapter synthesis hub (SVG #1) */
  {
    t: 'What this lab pulls together',
    body: `${hub(['Lab 6.6', 'Bookings'], [
      { t: 'PrismaService (6.1)', s: 'shared client & pool lifecycle', mau: '#336791' },
      { t: 'Error Mapping (6.4)', s: 'DB conflict → 409 problem+json', mau: '#e08a1e' },
      { t: 'EXCLUDE Guard (6.5)', s: 'one DB gatekeeper for overlaps', mau: '#2f7d4f' },
      { t: 'Optimistic Lock (6.5)', s: 'version column guards PATCH', mau: '#b85a2b' },
      { t: 'Real PG E2E Suite (6.6)', s: 'only test that catches a race', mau: '#7a3d91' },
    ], { w: 1110, h: 416, bw: 310, bh: 76, fs: 20 })}
${box('Goal of Lab 6.6', 'Combine every piece of Chapter 6 into one small booking service — and <b>prove under 50 concurrent requests</b> that it never double-books.', 'lam')}`,
  },

  /* 3. Everyday example first (SVG #2) */
  {
    t: 'Everyday example first: 50 students, one turnstile',
    body: `${turnstileSvg()}
<p style="font-size:22px;margin:0">Asking “is the room free?” fails at rush hour: 50 requests hear “yes” before the first insert commits.</p>
${two(
  box('No pre-check SELECT', 'Never query “does an overlapping booking exist?” in application code — two requests slip through the gap.', 'do2'),
  box('Single source of truth', 'Let PostgreSQL’s <b>EXCLUDE constraint</b> act as one atomic turnstile: <b>1 enters (201)</b>, <b>49 bounce (409)</b>.', 'xanh'),
)}`,
  },

  /* 4. Lab requirements (Table with crit: true) */
  {
    t: 'Lab requirements: the 5 rules',
    body: `${bang(['Area', 'Requirement'], [
      ['Create booking', `${c('POST /bookings')} with ${c('roomId, studentId, start, end')} (ISO 8601) — validated by DTO.`],
      ['Change status', `${c('PATCH /bookings/:id/status')} with ${c('status')} (${c('APPROVED')}/${c('REJECTED')}) and the ${c('version')} the admin saw.`],
      ['Overlap check', '<b>No</b> “is it free?” query before inserting — the database constraint is the single source of truth.'],
      ['Error format', `All DB overlap errors (any shape) → ${c('409 BOOKING_CONFLICT')} as ${c('application/problem+json')}; others keep Nest defaults.`],
      ['Test database', `Dedicated PostgreSQL database (${c('lab66')}), migrated via ${c('prisma migrate deploy')}.`],
    ], { co: 20, crit: true })}
${box('Migrations hint', `Reuse the two migrations from Lesson 6.5 (${c('init')} + ${c('khong_dat_trung')}): run ${c('DATABASE_URL=…/lab66 npx prisma migrate deploy')}.`, 'lam')}`,
  },

  /* 5. Five pass criteria (icards with SVG icons) */
  {
    t: 'Pass criteria: 5 tests that must turn green',
    body: `${icards([
      [icoBolt, '50 concurrent POSTs', `Same slot ⇒ exactly <b>1 × 201</b>, <b>49 × 409</b>, and exactly <b>1 row</b> in ${c('Booking')}.`],
      [icoClock, 'Touching edges', `${c('7:30–9:30')} then ${c('9:30–11:00')} ⇒ <b>both 201</b> (half-open range).`],
      [icoUnlock, 'Rejected frees slot', 'Setting a booking to <b>REJECTED</b> releases its window for a new booking.'],
    ], 3, { fs: 19 })}
${icards([
      [icoLayers, 'Stale version rejected', `Two status updates with the same ${c('version')} ⇒ the second gets ${c('409 STALE_VERSION')}.`],
      [icoShield, 'Inverted time range', `${c('end')} before ${c('start')} <b>never</b> becomes ${c('201')} (blocked by DB ${c('CHECK')}).`],
    ], 2, { fs: 19 })}
${box('Tooling', `Send HTTP calls with ${c('supertest')} against ${c('app.getHttpServer()')} and fire the 50 requests together with ${c('Promise.all')}.`, 'xanh')}`,
  },

  /* 6. Architecture layers (SVG #3) */
  {
    t: 'Request architecture: NestJS to PostgreSQL',
    body: `${layers([
      { t: 'ValidationPipe', s: 'whitelist · transform', mau: '#e08a1e', ben: 'rejects bad DTOs with 400' },
      { t: 'BookingsController', s: 'POST /bookings · PATCH /:id/status', mau: '#336791', ben: 'ParseIntPipe on :id' },
      { t: 'BookingsService', s: 'direct create · atomic updateMany', mau: '#2f7d4f', ben: 'no pre-check SELECT' },
      { t: 'PostgreSQL (lab66)', s: 'EXCLUDE [) · CHECK · version', mau: '#b85a2b', ben: 'single source of truth' },
    ], { bh: 68, gap: 28, fs: 21, mui: ['validated DTO', 'calls service', 'SQL via PrismaService'] })}
${box('On the way out: BookingConflictFilter', `Maps DB overlap &amp; write conflicts (${c('23P01')}, ${c('P2034')}, ${c('TransactionWriteConflict')}) to ${c('409 BOOKING_CONFLICT')} and hands other errors back to Nest.`, 'lam')}`,
  },

  /* 7. DTOs & validation (code + cards) */
  {
    t: 'DTOs & input validation (bookings.ts)',
    body: `${ts(`// bookings.ts — validated by ValidationPipe({ whitelist: true, transform: true })
export class CreateBookingDto {
  @IsInt() roomId: number;
  @IsString() studentId: string;
  @IsISO8601({ strict: true }) start: string;
  @IsISO8601({ strict: true }) end: string;
}

export class DoiTrangThaiDto {
  @IsIn(['APPROVED', 'REJECTED']) status: 'APPROVED' | 'REJECTED';
  @Type(() => Number) @IsInt() @Min(1) version: number;
}`, { hl: [5, 6, 10, 11] })}
${cards([
      ['Strict ISO 8601', `${c('{ strict: true }')} rejects impossible dates before they ever reach ${c('new Date(…)')}.`],
      ['Allowed transitions', `${c('@IsIn')} restricts status updates strictly to ${c('APPROVED')} or ${c('REJECTED')}.`],
      ['Version coercion', `${c('@Type(() => Number)')} converts payload values and enforces ${c('@Min(1)')}.`],
    ], 3)}`,
  },

  /* 8. Service, controller & module (code + two boxes) */
  {
    t: 'Service: direct insert + optimistic lock',
    body: `${ts(`create(b: CreateBookingDto) { // no pre-check: EXCLUDE is the sole gatekeeper
  return this.db.booking.create({
    data: { roomId: b.roomId, studentId: b.studentId, start: new Date(b.start), end: new Date(b.end) },
    select: { id: true, roomId: true, start: true, end: true, status: true, version: true },
  }); }
async doiTrangThai(id: number, d: DoiTrangThaiDto) {
  const { count } = await this.db.booking.updateMany({
    where: { id, version: d.version, status: 'PENDING' },
    data: { status: d.status, version: { increment: 1 } },
  });
  if (count === 0)
    throw new ConflictException({ status: 409, code: 'STALE_VERSION', title: 'Booking đã đổi — tải lại' });
  return this.db.booking.findUniqueOrThrow({
    where: { id }, select: { id: true, status: true, version: true } }); }`, { sm: true, hl: [1, 7, 8, 9, 11, 12] })}
${two(
  box('Controller & Module', `${c('@Post()')} routes to ${c('create()')}; ${c("@Patch(':id/status')")} parses ${c(':id')} with ${c('ParseIntPipe')} and calls ${c('doiTrangThai()')}.`, 'lam'),
  box('Why updateMany?', `Checks ${c('version')} and ${c("status: 'PENDING'")} + increments ${c('version')} in <b>one atomic SQL UPDATE</b>.`, 'xanh'),
)}`,
  },

  /* 9. Optimistic locking sequence (SVG #4) */
  {
    t: 'How version stops admins overwriting each other',
    body: `${versionRaceSvg()}
${box('Atomic conditional update', `Because ${c('WHERE id = $1 AND version = 1 AND status = \'PENDING\'')} runs inside PostgreSQL, only the first ${c('PATCH')} matches (${c('count = 1')}). The second sees ${c('count === 0')} and returns ${c('409 STALE_VERSION')}.`, 'xanh')}`,
  },

  /* 10. The bug hit first (code + real HTML output) */
  {
    t: 'The bug hit first: throwing inside a Nest filter',
    body: `${ts(`@Catch()
export class BookingConflictFilter implements ExceptionFilter {
  catch(e: any, host: ArgumentsHost) {
    if (!laDungLich(e) && !laXungDotGhi(e)) throw e; // meant to pass to next filter
    host.switchToHttp().getResponse<Response>().status(409).type('application/problem+json')
      .json({ status: 409, code: 'BOOKING_CONFLICT', title: 'Khung giờ đã có người đặt' });
  }
}`, { sm: true, hl: [4] })}
${term(`BODY text/html; charset=utf-8 <!DOCTYPE html> <html lang="en"> <head> <meta charset="utf-8">
<title>Error</title> </head> <body> <pre>ConflictException: Conflict Exception<br>
   at BookingsService.doiTrangThai (/home/sv/app/src/lab66/bookings.ts:27:28)<br>
   at process.pr…`, { sm: true, hl: [1, 3], title: 'actual HTTP response body (measured)' })}
${box('What broke in the test?', `Status was ${c('409')}, yet ${c('body.code')} was ${c('undefined')} — Nest never formatted ${c('ConflictException')} into JSON; Express rendered an HTML error page instead!`, 'do2')}`,
  },

  /* 11. Why throwing inside a filter leaks stack traces (SVG #5) */
  {
    t: 'Why throw e escapes Nest — and leaks stack traces',
    body: `${filterFlowSvg()}
${two(
  box('Security impact (Hacker’s eye)', `When ${c('NODE_ENV')} ≠ ${c('production')}, Express prints internal paths (${c('/home/sv/app/src/lab66/bookings.ts:27:28')}) to anyone sending two ${c('PATCH')} calls.`, 'do2'),
  box('The Nest filter rule (Lesson 3.6)', `An exception thrown <i>inside</i> a filter is <b>never</b> passed to another Nest filter. Extend ${c('BaseExceptionFilter')} and call ${c('return super.catch(e, host)')}.`, 'xanh'),
)}`,
  },

  /* 12. The fixed filter (code + two boxes) */
  {
    t: 'The fixed filter: BaseExceptionFilter + DB error shapes',
    body: `${ts(`// booking-conflict.filter.ts — map all DB overlap/write conflicts to 409
const goc = (e: any): string | undefined =>
  e?.meta?.driverAdapterError?.cause?.originalCode ?? e?.cause?.originalCode;
export const laDungLich = (e: any) => goc(e) === '23P01'; // exclusion constraint
export const laXungDotGhi = (e: any) => e?.code === 'P2034'
  || e?.cause?.kind === 'TransactionWriteConflict' || e?.message === 'TransactionWriteConflict';
@Catch()
export class BookingConflictFilter extends BaseExceptionFilter {
  catch(e: any, host: ArgumentsHost) {
    if (!laDungLich(e) && !laXungDotGhi(e)) return super.catch(e, host);
    host.switchToHttp().getResponse<Response>().status(409).type('application/problem+json')
      .json({ status: 409, code: 'BOOKING_CONFLICT', title: 'Khung giờ đã có người đặt' });
  }
}`, { sm: true, hl: [3, 4, 8, 10] })}
${two(
  box('Why inspect multiple paths?', `With Prisma’s adapter, ${c('23P01')} lives at ${c('meta.driverAdapterError.cause.originalCode')}. Write conflicts arrive as ${c('P2034')} or without a ${c('code')}.`, 'lam'),
  box('Wiring the filter', `Pass the adapter when registering globally: ${c('app.useGlobalFilters(new BookingConflictFilter(app.getHttpAdapter()))')}.`, 'xanh'),
)}`,
  },

  /* 13. Real PG e2e setup (code + two boxes) */
  {
    t: 'Real PostgreSQL e2e setup (bookings.e2e.spec.ts)',
    body: `${ts(`// bookings.e2e.spec.ts — real PostgreSQL (DATABASE_URL=…/lab66)
beforeAll(async () => {
  const m = await Test.createTestingModule({ imports: [PrismaModule, BookingsModule] }).compile();
  app = m.createNestApplication({ logger: false });
  app.useGlobalPipes(new ValidationPipe({ whitelist: true, transform: true }));
  app.useGlobalFilters(new BookingConflictFilter(app.getHttpAdapter()));
  await app.init();
  db = app.get(PrismaService);
});
beforeEach(async () => {
  await db.$executeRaw\`TRUNCATE "AuditLog", "Booking", "Room" RESTART IDENTITY CASCADE\`;
  await db.room.create({ data: { code: 'AL-301', capacity: 30 } });
});
afterAll(() => app.close());`, { sm: true, hl: [5, 6, 11, 12] })}
${two(
  box('Isolated database', `Run ${c('DATABASE_URL=…/lab66 npx prisma migrate deploy')} before Vitest so tests never touch dev data.`, 'lam'),
  box('Clean slate every test', `${c('TRUNCATE … RESTART IDENTITY CASCADE')} resets ${c('roomId')} back to ${c('1')} (${c('AL-301')}, capacity 30) in milliseconds.`, 'xanh'),
)}`,
  },

  /* 14. The 50-request race test & real Vitest run */
  {
    t: '50 concurrent requests & the real Vitest run',
    body: `${runTs(`it('50 concurrent requests for one slot ⇒ 1 × 201, 49 × 409', async () => {
  const srv = app.getHttpServer();
  const ma = await Promise.all(Array.from({ length: 50 }, (_, i) =>
    request(srv).post('/bookings').send(don(\`SE1700\${i}\`)).then((r) => r.status)));
  expect(ma.filter((m) => m === 201)).toHaveLength(1);
  expect(ma.filter((m) => m === 409)).toHaveLength(49);
  expect(await db.booking.count()).toBe(1);
});`, `$ DATABASE_URL=…/lab66 npx vitest run src/lab66
 RUN  v4.1.12 /home/sv/app
 ✓ src/lab66/bookings.e2e.spec.ts > 50 request đồng thời cùng khung giờ ⇒ đúng 1 × 201, 49 × 409 259ms
 ✓ src/lab66/bookings.e2e.spec.ts > chạm mép không phải trùng: 9:30 kết thúc, 9:30 bắt đầu ⇒ 201 27ms
 ✓ src/lab66/bookings.e2e.spec.ts > booking bị từ chối nhả khung giờ 37ms
 ✓ src/lab66/bookings.e2e.spec.ts > hai người duyệt cùng version ⇒ người sau nhận 409 STALE_VERSION 30ms
 ✓ src/lab66/bookings.e2e.spec.ts > end trước start ⇒ CHECK của DB chặn, không lọt thành 201 24ms
 Test Files  1 passed (1)
      Tests  5 passed (5)`, { hl: [3, 4, 7], hlOut: [3, 9] })}
<p style="font-size:19px;margin:0;color:#555">All 5 tests ran against real PostgreSQL: 50 concurrent POSTs settled in <b>259ms</b> with exactly <b>1 row</b> in ${c('Booking')}.</p>`,
  },

  /* 15. Touching edges & rejected slot (SVG #6) */
  {
    t: 'Edge cases: touching slots [) & rejected bookings',
    body: `${rangeEdgeSvg()}
${two(
  box('Touching edges test (27ms)', `${c('07:30–09:30')} → ${c('201')}, then ${c('09:30–11:00')} → ${c('201')}. Half-open ${c('[)')} keeps back-to-back classes legal.`, 'xanh'),
  box('Rejected frees the slot (37ms)', `${c('POST')} (${c('201')}) → ${c('PATCH { REJECTED, version: 1 }')} (${c('200')}) → re-booking the same slot returns ${c('201')}.`, 'lam'),
)}`,
  },

  /* 16. Break it! Prove the test protects what you think */
  {
    t: 'Break it! Prove your test is not decoration',
    body: `${term(`$ psql -c 'ALTER TABLE "Booking" DROP CONSTRAINT "Booking_khong_trung"'   # break #1
$ npx vitest run src/lab66
 × src/lab66/bookings.e2e.spec.ts > 50 request đồng thời cùng khung giờ ⇒ đúng 1 × 201, 49 × 409 200ms
   → expected [ 201, 201, 201, 201, 201, 201, …(44) ] to have a length of 1 but got 50
      Tests  1 failed | 4 passed (5)`, { sm: true, hl: [3, 4], title: 'break #1 — drop EXCLUDE constraint' })}
${term(`$ (ràng buộc đổi '[)' thành '[]') npx vitest run src/lab66                 # break #2
 × src/lab66/bookings.e2e.spec.ts > chạm mép không phải trùng: 9:30 kết thúc, 9:30 bắt đầu ⇒ 201
   → expected 201 "Created", got 409 "Conflict"
      Tests  1 failed | 4 passed (5)`, { sm: true, hl: [2, 3], title: 'break #2 — change range from [) to []' })}
${two(
  box('Both breaks fail loudly', `Dropping the constraint let <b>all 50</b> requests succeed; flipping to closed ${c('[]')} broke the 9:30 boundary immediately.`, 'do2'),
  box('The mutation rule', `<b>A test that stays green when you remove what it guards is decoration.</b> Restore the constraint (or ${c('migrate reset')}) afterwards.`, 'xanh'),
)}`,
  },

  /* 17. Mini exercise: close the intentional 500 gap */
  {
    t: 'Exercise: turn the 500 for end before start into 400',
    body: `<p style="font-size:21px;margin:0">One gap was left open on purpose: ${c('end')} before ${c('start')} is blocked by PostgreSQL’s ${c('CHECK')}, so it never becomes ${c('201')} — but the client gets a raw <b>500</b>.</p>
${vsd(
  `<p style="font-size:19px;margin:0"><b>Measured today:</b></p>
<p style="font-size:18px;margin:6px 0 0">${c('500 {"statusCode":500,"message":"Internal server error"}')}</p>
<p style="font-size:18px;margin:6px 0 0">Test only asserts ${c('expect(r.status).not.toBe(201)')}. Clients cannot tell bad input from a server outage.</p>`,
  `<p style="font-size:19px;margin:0"><b>Your fix (pick one or both):</b></p>
<p style="font-size:18px;margin:6px 0 0">1) Validate ${c('end > start')} in ${c('CreateBookingDto')}, <i>or</i><br>2) Map SQLSTATE ${c('23514')} (${c('check_violation')}) to ${c('400')} in the filter, then tighten the test to ${c('expect(400)')}.</p>`,
  '⚠ Gap left open in lab',
  '✓ Target behavior',
)}
${ts(`// Solution sketch — map PostgreSQL CHECK violation (23514) to 400 Bad Request
if (goc(e) === '23514')
  return host.switchToHttp().getResponse<Response>().status(400).type('application/problem+json')
    .json({ status: 400, code: 'INVALID_TIME_RANGE', title: 'end must be after start' });
// And in bookings.e2e.spec.ts:  expect(r.status).toBe(400);`, { sm: true, hl: [2, 5] })}`,
  },

  /* 18. Interviewers will ask (Check yourself) */
  {
    t: 'Interviewers will ask (Check yourself)',
    to: true,
    giua: true,
    body: `<ol>
<li><b>How do you test a race condition?</b></li>
<li><b>Why an e2e test and not a unit test with a mocked repository?</b></li>
<li><b>What happens if a Nest exception filter throws?</b></li>
</ol>
${box('Answers',
  `<b>1)</b> Send truly concurrent requests against a real DB (warm pool, ${c('Promise.all')}), assert exact status &amp; row counts, then drop the guard and check the test fails.<br>` +
  `<b>2)</b> The guarantee lives in PostgreSQL; a mock only echoes your own assumptions.<br>` +
  `<b>3)</b> The error escapes Nest to Express’s default handler (HTML + stack trace). Extend ${c('BaseExceptionFilter')} and call ${c('super.catch(e, host)')}.`,
  'xanh')}`,
  },

  /* 19. Summary */
  {
    t: 'Summary: Chapter 6 in one working service',
    to: true,
    giua: true,
    body: `<ul>
<li><b>No pre-check SELECT</b> — ${c('EXCLUDE')} (${c('23P01')}) is the single overlap gate</li>
<li><b>Optimistic lock</b> — atomic ${c('updateMany')} on ${c('version')} → ${c('409 STALE_VERSION')}</li>
<li><b>Safe filters</b> — extend ${c('BaseExceptionFilter')}, call ${c('super.catch(e, host)')}</li>
<li><b>Real DB e2e</b> — 50 concurrent POSTs via ${c('Promise.all')} on ${c('lab66')}</li>
<li><b>Break it</b> — drop the guard or flip ${c('[)')} → ${c('[]')} to prove tests bite</li>
</ul>
${box('Cross-references', 'Revisit <b>NestJS 6.5 — No double booking</b> (why EXCLUDE beats pre-check) and <b>NestJS 3.6 — Pipeline order</b> (why only one filter handles each error).', 'lam')}`,
  },
]);
