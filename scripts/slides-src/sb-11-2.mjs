/**
 * sb-11-2 — Spring Boot · Chapter 11 · Lesson 11.2 "Mockito: unit-testing services" (slide EN, kiểu FU).
 * Nguồn: ngu-canh/bai-web.html (lab/c11/app · Mockito 5.23.0, Byte Buddy 1.18.15, JUnit Jupiter 6.0.3, Temurin 21.0.12.1, Node 22.23.5).
 */
import { lamDeck, java, xml, js, term, runJava, bang, two, cot, box, steps, icards, iconSvg, vsd, c, cap } from './_sb-chung.mjs';

export const deck = {
  key: 'sb-11-2',
  code: 'SB 11.2',
  title: 'Mockito: unit-testing services',
  sub: 'Stubbing · verification · Clock injection · traps · when NOT to mock',
};

/* SVG 1 (Slide 3): Ẩn dụ buồng lái mô phỏng — Stubbing → Run → Verification. */
const simulatorSvg = () => `<svg viewBox="0 0 1110 264" width="1110" height="264" font-family="Arial">
  <defs><marker id="ms1" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#b85a2b"/></marker></defs>
  <rect x="10" y="14" width="308" height="196" rx="14" fill="#fff7ef" stroke="#e08a1e" stroke-width="3"/>
  <text x="164" y="62" text-anchor="middle" font-size="38">🎛️</text>
  <text x="164" y="100" text-anchor="middle" font-size="22" font-weight="800" fill="#b85a2b">1. Stubbing</text>
  <text x="164" y="130" text-anchor="middle" font-size="17" fill="#555">Instructor programs faults:</text>
  <text x="164" y="156" text-anchor="middle" font-size="17" font-weight="700" fill="#262626">“engine 2 fails at 3,000 ft”</text>
  <text x="164" y="190" text-anchor="middle" font-size="16" font-family="Menlo,monospace" fill="#7a3d12">when(…).thenReturn(…)</text>

  <line x1="322" y1="112" x2="394" y2="112" stroke="#b85a2b" stroke-width="3.5" marker-end="url(#ms1)"/>
  <text x="358" y="98" text-anchor="middle" font-size="16" font-weight="700" fill="#b85a2b">answers</text>

  <rect x="400" y="14" width="310" height="196" rx="14" fill="#eef4fa" stroke="#336791" stroke-width="3"/>
  <text x="555" y="62" text-anchor="middle" font-size="38">🛩️</text>
  <text x="555" y="100" text-anchor="middle" font-size="22" font-weight="800" fill="#245077">2. Pilot / Service</text>
  <text x="555" y="130" text-anchor="middle" font-size="17" fill="#555">Flies the scenario in isolation</text>
  <text x="555" y="156" text-anchor="middle" font-size="17" font-weight="700" fill="#262626">No real Airbus, no real DB</text>
  <text x="555" y="190" text-anchor="middle" font-size="16" font-family="Menlo,monospace" fill="#245077">svc.dat(request)</text>

  <line x1="714" y1="112" x2="786" y2="112" stroke="#b85a2b" stroke-width="3.5" marker-end="url(#ms1)"/>
  <text x="750" y="98" text-anchor="middle" font-size="16" font-weight="700" fill="#b85a2b">calls</text>

  <rect x="792" y="14" width="308" height="196" rx="14" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="3"/>
  <text x="946" y="62" text-anchor="middle" font-size="38">📋</text>
  <text x="946" y="100" text-anchor="middle" font-size="22" font-weight="800" fill="#1f6b40">3. Verification</text>
  <text x="946" y="130" text-anchor="middle" font-size="17" fill="#555">Instructor reviews what ran:</text>
  <text x="946" y="156" text-anchor="middle" font-size="17" font-weight="700" fill="#262626">what was touched &amp; in order</text>
  <text x="946" y="190" text-anchor="middle" font-size="16" font-family="Menlo,monospace" fill="#1f6b40">verify(…).save(…)</text>

  <text x="555" y="250" text-anchor="middle" font-size="19" font-weight="700" fill="#404040">A mock is a simulator for a dependency — programmable answers + recorded interactions.</text>
</svg>`;

/* SVG 2 (Slide 4): Luồng 6 bước trong BookingService.dat(). */
const datFlowSvg = () => {
  const items = [
    ['1. Slot rules', 'now(clock)', '#336791'],
    ['2. Lock lab', '404 missing', '#e08a1e'],
    ['3. Lock student', '404 missing', '#e08a1e'],
    ['4. Overlap', '409 clash', '#c0392b'],
    ['5. Daily limit', '409 if &gt;= 2', '#c0392b'],
    ['6. Save & flush', 'return view', '#2f7d4f'],
  ];
  const bw = 166, gap = 22;
  let s = `<svg viewBox="0 0 1110 92" width="1110" height="92" font-family="Arial">` +
    `<defs><marker id="ms2" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#b85a2b"/></marker></defs>`;
  items.forEach(([t, sub, m], i) => {
    const x = 2 + i * (bw + gap);
    s += `<rect x="${x}" y="6" width="${bw}" height="78" rx="10" fill="${m}" fill-opacity=".1" stroke="${m}" stroke-width="2.5"/>`;
    s += `<text x="${x + bw / 2}" y="38" text-anchor="middle" font-size="17" font-weight="800" fill="${m}">${t}</text>`;
    s += `<text x="${x + bw / 2}" y="64" text-anchor="middle" font-size="16" fill="#555">${sub}</text>`;
    if (i < items.length - 1) s += `<line x1="${x + bw + 2}" y1="45" x2="${x + bw + gap - 2}" y2="45" stroke="#b85a2b" stroke-width="2.5" marker-end="url(#ms2)"/>`;
  });
  return s + '</svg>';
};

/* SVG 3 (Slide 5): Production vs Unit Test isolation (3 repos + Clock). */
const isolationSvg = () => `<svg viewBox="0 0 1110 248" width="1110" height="248" font-family="Arial">
  <defs><marker id="ms3" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#336791"/></marker>
  <marker id="ms3g" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#2f7d4f"/></marker></defs>
  <rect x="4" y="4" width="530" height="240" rx="14" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <text x="269" y="34" text-anchor="middle" font-size="20" font-weight="800" fill="#245077">Production (Spring + PostgreSQL)</text>
  <rect x="22" y="76" width="176" height="106" rx="10" fill="#fff" stroke="#336791" stroke-width="2.5"/>
  <text x="110" y="122" text-anchor="middle" font-size="18" font-weight="800" fill="#245077">BookingService</text>
  <text x="110" y="148" text-anchor="middle" font-size="16" fill="#555">Spring @Service</text>
  <g stroke="#336791" stroke-width="2" marker-end="url(#ms3)">
    <line x1="198" y1="100" x2="248" y2="70"/><line x1="198" y1="120" x2="248" y2="116"/>
    <line x1="198" y1="140" x2="248" y2="162"/><line x1="198" y1="160" x2="248" y2="208"/>
  </g>
  <g font-size="16" font-family="Menlo,monospace">
    <rect x="252" y="52" width="264" height="36" rx="8" fill="#fff" stroke="#336791" stroke-width="2"/><text x="384" y="76" text-anchor="middle" fill="#245077">LabRepository → DB</text>
    <rect x="252" y="98" width="264" height="36" rx="8" fill="#fff" stroke="#336791" stroke-width="2"/><text x="384" y="122" text-anchor="middle" fill="#245077">StudentRepository → DB</text>
    <rect x="252" y="144" width="264" height="36" rx="8" fill="#fff" stroke="#336791" stroke-width="2"/><text x="384" y="168" text-anchor="middle" fill="#245077">BookingRepository → DB</text>
    <rect x="252" y="190" width="264" height="36" rx="8" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2"/><text x="384" y="214" text-anchor="middle" fill="#1f6b40">Clock.systemDefaultZone()</text>
  </g>

  <text x="555" y="132" text-anchor="middle" font-size="20" font-weight="800" fill="#b85a2b">VS</text>

  <rect x="576" y="4" width="530" height="240" rx="14" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="841" y="34" text-anchor="middle" font-size="20" font-weight="800" fill="#1f6b40">Unit Test (Plain Java + Mockito)</text>
  <rect x="594" y="76" width="176" height="106" rx="10" fill="#fff" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="682" y="122" text-anchor="middle" font-size="18" font-weight="800" fill="#1f6b40">BookingService</text>
  <text x="682" y="148" text-anchor="middle" font-size="16" fill="#555">new (no Spring)</text>
  <g stroke="#2f7d4f" stroke-width="2" marker-end="url(#ms3g)">
    <line x1="770" y1="100" x2="820" y2="70"/><line x1="770" y1="120" x2="820" y2="116"/>
    <line x1="770" y1="140" x2="820" y2="162"/><line x1="770" y1="160" x2="820" y2="208"/>
  </g>
  <g font-size="16" font-family="Menlo,monospace">
    <rect x="824" y="52" width="264" height="36" rx="8" fill="#fff7ef" stroke="#e08a1e" stroke-width="2" stroke-dasharray="6 4"/><text x="956" y="76" text-anchor="middle" fill="#b85a2b">@Mock LabRepository</text>
    <rect x="824" y="98" width="264" height="36" rx="8" fill="#fff7ef" stroke="#e08a1e" stroke-width="2" stroke-dasharray="6 4"/><text x="956" y="122" text-anchor="middle" fill="#b85a2b">@Mock StudentRepository</text>
    <rect x="824" y="144" width="264" height="36" rx="8" fill="#fff7ef" stroke="#e08a1e" stroke-width="2" stroke-dasharray="6 4"/><text x="956" y="168" text-anchor="middle" fill="#b85a2b">@Mock BookingRepository</text>
    <rect x="824" y="190" width="264" height="36" rx="8" fill="#fff7ef" stroke="#e08a1e" stroke-width="2"/><text x="956" y="214" text-anchor="middle" fill="#b85a2b">Clock.fixed(2030-02-01)</text>
  </g>
</svg>`;

/* SVG 4 (Slide 8): Thứ tự khoá cố định chống deadlock (InOrder). */
const lockOrderSvg = () => `<svg viewBox="0 0 1110 154" width="1110" height="154" font-family="Arial">
  <defs>
    <marker id="ms4g" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#2f7d4f"/></marker>
    <marker id="ms4r" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#c0392b"/></marker>
  </defs>
  <rect x="6" y="8" width="256" height="58" rx="10" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="134" y="33" text-anchor="middle" font-size="18" font-weight="800" fill="#1f6b40">1. Lock Lab</text>
  <text x="134" y="55" text-anchor="middle" font-size="16" font-family="Menlo,monospace" fill="#555">labs.khoaTheoMa</text>
  <line x1="266" y1="37" x2="334" y2="37" stroke="#2f7d4f" stroke-width="3" marker-end="url(#ms4g)"/>
  <text x="300" y="27" text-anchor="middle" font-size="16" font-weight="700" fill="#1f6b40">then</text>
  <rect x="340" y="8" width="276" height="58" rx="10" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="478" y="33" text-anchor="middle" font-size="18" font-weight="800" fill="#1f6b40">2. Lock Student</text>
  <text x="478" y="55" text-anchor="middle" font-size="16" font-family="Menlo,monospace" fill="#555">students.khoaTheoMa</text>
  <line x1="620" y1="37" x2="674" y2="37" stroke="#2f7d4f" stroke-width="3" marker-end="url(#ms4g)"/>
  <rect x="680" y="8" width="424" height="58" rx="10" fill="#2f7d4f"/>
  <text x="892" y="44" text-anchor="middle" font-size="18" font-weight="800" fill="#fff">✓ InOrder passes — deadlock prevented</text>

  <rect x="6" y="86" width="256" height="58" rx="10" fill="#fdf0ee" stroke="#c0392b" stroke-width="2.5"/>
  <text x="134" y="111" text-anchor="middle" font-size="18" font-weight="800" fill="#a52a1d">1. Lock Student</text>
  <text x="134" y="133" text-anchor="middle" font-size="16" fill="#555">swapped during refactor</text>
  <line x1="266" y1="115" x2="334" y2="115" stroke="#c0392b" stroke-width="3" marker-end="url(#ms4r)"/>
  <text x="300" y="105" text-anchor="middle" font-size="16" font-weight="700" fill="#a52a1d">then</text>
  <rect x="340" y="86" width="276" height="58" rx="10" fill="#fdf0ee" stroke="#c0392b" stroke-width="2.5"/>
  <text x="478" y="111" text-anchor="middle" font-size="18" font-weight="800" fill="#a52a1d">2. Lock Lab</text>
  <text x="478" y="133" text-anchor="middle" font-size="16" fill="#555">opposite lock order!</text>
  <line x1="620" y1="115" x2="674" y2="115" stroke="#c0392b" stroke-width="3" marker-end="url(#ms4r)"/>
  <rect x="680" y="86" width="424" height="58" rx="10" fill="#c0392b"/>
  <text x="892" y="122" text-anchor="middle" font-size="18" font-weight="800" fill="#fff">✗ Red test now — instead of prod deadlock</text>
</svg>`;

/* SVG 5 (Slide 15): Ranh giới mock — giữ thật bên trong, mock ở biên. */
const boundarySvg = () => `<svg viewBox="0 0 1110 220" width="1110" height="220" font-family="Arial">
  <rect x="10" y="10" width="430" height="200" rx="14" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="3"/>
  <text x="225" y="40" text-anchor="middle" font-size="20" font-weight="800" fill="#1f6b40">Keep REAL (never mock)</text>
  <rect x="28" y="56" width="394" height="38" rx="8" fill="#fff" stroke="#2f7d4f" stroke-width="2"/>
  <text x="225" y="81" text-anchor="middle" font-size="17" font-weight="700" fill="#262626">BookingService (system under test)</text>
  <rect x="28" y="104" width="394" height="38" rx="8" fill="#fff" stroke="#2f7d4f" stroke-width="2"/>
  <text x="225" y="129" text-anchor="middle" font-size="16" font-family="Menlo,monospace" fill="#262626">BookingRequest · LocalDateTime · List</text>
  <rect x="28" y="152" width="394" height="38" rx="8" fill="#fff" stroke="#2f7d4f" stroke-width="2"/>
  <text x="225" y="177" text-anchor="middle" font-size="17" fill="#555">QuyTacDat (fast, zero side effects)</text>

  <line x1="505" y1="8" x2="505" y2="212" stroke="#e08a1e" stroke-width="4" stroke-dasharray="8 6"/>
  <rect x="448" y="92" width="114" height="34" rx="17" fill="#e08a1e"/>
  <text x="505" y="115" text-anchor="middle" font-size="16" font-weight="800" fill="#fff">BOUNDARY</text>

  <rect x="570" y="10" width="530" height="200" rx="14" fill="#fff7ef" stroke="#e08a1e" stroke-width="3"/>
  <text x="835" y="40" text-anchor="middle" font-size="20" font-weight="800" fill="#b85a2b">Mock AT the boundary</text>
  <rect x="590" y="56" width="238" height="40" rx="8" fill="#fff" stroke="#e08a1e" stroke-width="2"/>
  <text x="709" y="82" text-anchor="middle" font-size="17" font-weight="700" fill="#b85a2b">Repositories (DB)</text>
  <rect x="842" y="56" width="238" height="40" rx="8" fill="#fff" stroke="#e08a1e" stroke-width="2"/>
  <text x="961" y="82" text-anchor="middle" font-size="17" font-weight="700" fill="#b85a2b">java.time.Clock</text>
  <rect x="590" y="106" width="238" height="40" rx="8" fill="#fff" stroke="#e08a1e" stroke-width="2"/>
  <text x="709" y="132" text-anchor="middle" font-size="17" font-weight="700" fill="#b85a2b">Email / SMS sender</text>
  <rect x="842" y="106" width="238" height="40" rx="8" fill="#fff" stroke="#e08a1e" stroke-width="2"/>
  <text x="961" y="132" text-anchor="middle" font-size="17" font-weight="700" fill="#b85a2b">Payment / HTTP API</text>
  <rect x="590" y="158" width="490" height="36" rx="8" fill="#fdf0ee" stroke="#c0392b" stroke-width="2"/>
  <text x="835" y="182" text-anchor="middle" font-size="16" font-weight="800" fill="#a52a1d">⚠ Stubbing a repo tests reaction — NOT its JPQL query!</text>
</svg>`;

/* SVG 6 (Slide 16): Sự cố Microsoft Zune 31/12/2008 — vòng lặp vô tận ngày 366. */
const zuneSvg = () => `<svg viewBox="0 0 1110 232" width="1110" height="232" font-family="Arial">
  <defs>
    <marker id="ms6" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#404040"/></marker>
    <marker id="ms6r" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#c0392b"/></marker>
  </defs>
  <rect x="10" y="34" width="230" height="122" rx="12" fill="#eef4fa" stroke="#336791" stroke-width="3"/>
  <text x="125" y="70" text-anchor="middle" font-size="22" font-weight="800" fill="#245077">31 Dec 2008</text>
  <text x="125" y="100" text-anchor="middle" font-size="17" fill="#555">Day 366 (leap year)</text>
  <text x="125" y="132" text-anchor="middle" font-size="18" font-family="Menlo,monospace" font-weight="800" fill="#336791">days = 366</text>

  <line x1="244" y1="95" x2="290" y2="95" stroke="#404040" stroke-width="3.5" marker-end="url(#ms6)"/>

  <rect x="296" y="20" width="268" height="150" rx="12" fill="#fff7ef" stroke="#e08a1e" stroke-width="3"/>
  <text x="430" y="54" text-anchor="middle" font-size="18" font-family="Menlo,monospace" font-weight="800" fill="#b85a2b">while (days &gt; 365)</text>
  <text x="430" y="88" text-anchor="middle" font-size="16" font-family="Menlo,monospace" fill="#333">if (isLeapYear)</text>
  <text x="430" y="116" text-anchor="middle" font-size="16" font-family="Menlo,monospace" font-weight="700" fill="#c0392b">if (days &gt; 366)</text>
  <text x="430" y="144" text-anchor="middle" font-size="16" font-family="Menlo,monospace" fill="#c0392b">days -= 366; // false!</text>

  <line x1="568" y1="95" x2="614" y2="95" stroke="#c0392b" stroke-width="3.5" marker-end="url(#ms6r)"/>

  <rect x="620" y="34" width="206" height="122" rx="12" fill="#fdf0ee" stroke="#c0392b" stroke-width="3"/>
  <text x="723" y="74" text-anchor="middle" font-size="20" font-weight="800" fill="#a52a1d">days stays 366</text>
  <text x="723" y="106" text-anchor="middle" font-size="17" fill="#555">neither branch</text>
  <text x="723" y="132" text-anchor="middle" font-size="17" fill="#555">reduces days</text>

  <path d="M723,156 L723,198 L430,198 L430,174" fill="none" stroke="#c0392b" stroke-width="3.5" marker-end="url(#ms6r)"/>
  <text x="576" y="222" text-anchor="middle" font-size="17" font-weight="800" fill="#c0392b">INFINITE LOOP — never exits on day 366</text>

  <line x1="830" y1="95" x2="876" y2="95" stroke="#c0392b" stroke-width="3.5" marker-end="url(#ms6r)"/>

  <rect x="882" y="34" width="218" height="122" rx="12" fill="#c0392b"/>
  <text x="991" y="76" text-anchor="middle" font-size="21" font-weight="800" fill="#fff">❄️ Zune 30 GB</text>
  <text x="991" y="106" text-anchor="middle" font-size="17" fill="#fde2e0">froze worldwide</text>
  <text x="991" y="134" text-anchor="middle" font-size="16" font-weight="700" fill="#fff3c4">“Wait until tomorrow”</text>
</svg>`;

/* SVG 7 (Slide 19): Lab 11 "Mocks-Only" Scoreboard — 5/8 diệt, 3/8 lọt. */
const lab11MutantsSvg = () => {
  const caught = ['Daily limit', '"Now" clock', 'Book for other', 'Self-approval', 'Stale version'];
  const missed = ['Overlap boundary (JPQL)', 'Cancelled filter (JPQL)', 'IDOR (Quyen mocked)'];
  let s = `<svg viewBox="0 0 1110 154" width="1110" height="154" font-family="Arial">`;
  s += `<rect x="2" y="4" width="1106" height="68" rx="12" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>`;
  s += `<rect x="14" y="16" width="186" height="44" rx="8" fill="#2f7d4f"/>`;
  s += `<text x="107" y="44" text-anchor="middle" font-size="18" font-weight="800" fill="#fff">5 / 8 CAUGHT</text>`;
  caught.forEach((lbl, i) => {
    const x = 214 + i * 178;
    s += `<rect x="${x}" y="18" width="168" height="40" rx="8" fill="#fff" stroke="#2f7d4f" stroke-width="2"/>`;
    s += `<text x="${x + 84}" y="44" text-anchor="middle" font-size="16" font-weight="700" fill="#1f6b40">${lbl}</text>`;
  });
  s += `<rect x="2" y="82" width="1106" height="68" rx="12" fill="#fdf0ee" stroke="#c0392b" stroke-width="2.5"/>`;
  s += `<rect x="14" y="94" width="186" height="44" rx="8" fill="#c0392b"/>`;
  s += `<text x="107" y="122" text-anchor="middle" font-size="18" font-weight="800" fill="#fff">3 / 8 MISSED</text>`;
  missed.forEach((lbl, i) => {
    const x = 214 + i * 297;
    s += `<rect x="${x}" y="96" width="286" height="40" rx="8" fill="#fff" stroke="#c0392b" stroke-width="2"/>`;
    s += `<text x="${x + 143}" y="122" text-anchor="middle" font-size="16" font-weight="700" fill="#a52a1d">${lbl}</text>`;
  });
  return s + '</svg>';
};

const icBolt = iconSvg('<polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"/>', '#e08a1e');
const icCheck = iconSvg('<path d="M9 11l3 3L22 4"/><path d="M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11"/>', '#2f7d4f');
const icClock = iconSvg('<circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/>', '#336791');
const icShield = iconSvg('<path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/>', '#c0392b');
const icBan = iconSvg('<circle cx="12" cy="12" r="10"/><line x1="4.93" y1="4.93" x2="19.07" y2="19.07"/>', '#c0392b');
const icBox = iconSvg('<path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z"/>', '#336791');
const icDb = iconSvg('<ellipse cx="12" cy="5" rx="9" ry="3"/><path d="M21 12c0 1.66-4 3-9 3s-9-1.34-9-3"/><path d="M3 5v14c0 1.66 4 3 9 3s9-1.34 9-3V5"/>', '#e08a1e');
const icPlug = iconSvg('<path d="M12 22v-5"/><path d="M9 8V2"/><path d="M15 8V2"/><path d="M18 8v5a4 4 0 0 1-4 4h-4a4 4 0 0 1-4-4V8z"/>', '#2f7d4f');

export const slides = lamDeck({ chuong: 'Chapter 11 — Testing', bai: '11.2' }, [
  /* 1 — Cover */
  {
    cover: true,
    t: 'Mockito:<br>unit-testing services',
    sub: 'Stubbing, verification, Clock injection,<br>traps — and knowing when NOT to mock.',
  },

  /* 2 — Learning goals */
  {
    t: 'What you will get from this lesson',
    body: icards([
      [icBolt, 'Fast isolated service tests', `Test ${c('BookingService.dat')} alone in ~1.4 s with ${c('@ExtendWith(MockitoExtension.class)')} — zero Spring context, zero PostgreSQL.`],
      [icCheck, 'Stubbing & verification', `Program answers (${c('when…thenReturn')}, ${c('thenAnswer')}), capture arguments (${c('ArgumentCaptor')}), and enforce lock order (${c('InOrder')}).`],
      [icClock, 'Deterministic time with Clock', `Inject ${c('java.time.Clock')} as a bean and freeze time with ${c('Clock.fixed(…)')} so date rules never flake.`],
      [icShield, 'Traps, agent fix & limits', `Avoid ${c('@InjectMocks')} nulls, embrace strict stubs, fix the JDK 21 agent warning, and know what mocks cannot catch.`],
    ], 2, { fs: 20 }) +
      box('Where this fits in Chapter 11', `11.1 tested pure logic (${c('QuyTacDat')}) · <b>11.2 tests services with Mockito</b> · 11.3 tests web slices (${c('@WebMvcTest')}) · 11.4 tests real SQL &amp; PostgreSQL.`, 'lam'),
  },

  /* 3 — Everyday example first */
  {
    t: 'Everyday example first: a flight simulator',
    body: simulatorSvg() +
      `<p style="font-size:22px;margin:0">A flight school does not hand a student a real Airbus on day one. It uses a <b>simulator</b>: instruments react as programmed, and afterwards the instructor reviews every action and its order.</p>` +
      two(
        box('Why it shines', 'Fast, safe, repeatable — test rare failures (overlap, stale version, past clock) in <b>milliseconds</b>.', 'xanh'),
        box('The simulator catch', 'A simulator is <b>only as truthful as its program</b>. If your stub lies about SQL, a green test proves nothing.', 'do2'),
      ),
  },

  /* 4 — Code under test */
  {
    t: 'The service under test: BookingService.dat',
    body: datFlowSvg() +
      java(`@Transactional
public BookingView dat(BookingRequest r) {
  QuyTacDat.loi(r.startAt(), r.endAt(), LocalDateTime.now(clock))
    .ifPresent(l -> { throw LoiNghiepVu.sai(l); });
  Lab lab = labs.khoaTheoMa(r.labCode()).orElseThrow(() -> LoiNghiepVu.khongThay("lab " + r.labCode()));
  Student st = students.khoaTheoMa(r.studentCode())
    .orElseThrow(() -> LoiNghiepVu.khongThay("sinh viên " + r.studentCode()));
  bookings.trung(lab, r.startAt(), r.endAt(), Limit.of(1)).stream()
    .findFirst().ifPresent(id -> { throw LoiNghiepVu.trung(id); });
  LocalDate ngay = r.startAt().toLocalDate();
  if (bookings.trongNgay(st, ngay.atStartOfDay(), ngay.plusDays(1).atStartOfDay()) >= 2)
    throw LoiNghiepVu.hanMuc(r.studentCode());
  Booking b = bookings.save(new Booking(lab, st, r.startAt(), r.endAt()));
  bookings.flush(); return bookings.view(b.getId()); }`, { sm: true, hl: [3, 5, 6, 13] }) +
      cap('Checks slot rules BEFORE any lock; fixed lock order (lab → student) prevents deadlocks.'),
  },

  /* 5 — Architecture isolation + Clock bean */
  {
    t: 'Isolating the service: three mocks + a Clock bean',
    body: isolationSvg() +
      two(
        java(`@SpringBootApplication
public class Lab11App {
  public static void main(String[] args) {
    SpringApplication.run(Lab11App.class, args);
  }
  @Bean
  Clock clock() { return Clock.systemDefaultZone(); }
}`, { sm: true, hl: [6, 7] }),
        box('Why make “now” a bean?', `Production injects ${c('Clock.systemDefaultZone()')}; unit tests pass ${c('Clock.fixed(…)')} so time-dependent rules run identically today, next year, and on leap days.`, 'xanh'),
        'r64',
      ),
  },

  /* 6 — BookingServiceTest setup */
  {
    t: 'Setting up BookingServiceTest: plain Java, no Spring',
    body: java(`@ExtendWith(MockitoExtension.class)
class BookingServiceTest {
  @Mock LabRepository labs;
  @Mock StudentRepository students;
  @Mock BookingRepository bookings;
  final Clock dongHo = Clock.fixed(Instant.parse("2030-01-31T23:00:00Z"),
      ZoneId.of("Asia/Ho_Chi_Minh")); // 06:00 01/02/2030 VN
  final Lab iot = new Lab();   final Student lan = new Student();
  BookingService svc;
  static final LocalDateTime TAM_GIO = LocalDateTime.parse("2030-02-01T08:00"),
      MUOI_GIO = LocalDateTime.parse("2030-02-01T10:00");
  static final BookingRequest YEU_CAU = new BookingRequest("IOT-01", "SE180123", TAM_GIO, MUOI_GIO);
  @BeforeEach void taoService() { svc = new BookingService(labs, students, bookings, dongHo); }
}`, { sm: true, hl: [1, 6, 13] }) +
      two(
        box('@ExtendWith(MockitoExtension.class)', `Creates every ${c('@Mock')} before each test and checks for unused stubs after — <b>no Spring context</b> is started.`, 'lam'),
        box('Constructor injection pays off', `We build ${c('BookingService')} with ${c('new')}. Same-package tests can also call protected constructors on ${c('Lab')} and ${c('Student')}.`, 'xanh'),
      ),
  },

  /* 7 — Stubbing & matchers */
  {
    t: 'Stubbing & matchers: programming the happy path',
    body: java(`void coPhongVaSinhVien() {
  when(labs.khoaTheoMa("IOT-01")).thenReturn(Optional.of(iot));
  when(students.khoaTheoMa("SE180123")).thenReturn(Optional.of(lan));
}
@Test void datThanhCong_luuMotLuotPENDING() {
  coPhongVaSinhVien();
  when(bookings.trung(eq(iot), eq(TAM_GIO), eq(MUOI_GIO), any(Limit.class))).thenReturn(List.of());
  when(bookings.trongNgay(eq(lan), any(), any())).thenReturn(1L);
  when(bookings.save(any(Booking.class))).thenAnswer(i -> i.getArgument(0));
  BookingView ketQua = new BookingView(41L, "IOT-01", "SE180123", TAM_GIO, MUOI_GIO, "PENDING", 0);
  when(bookings.view(any())).thenReturn(ketQua);
  assertThat(svc.dat(YEU_CAU)).isEqualTo(ketQua);
}`, { sm: true, hl: [7, 9, 12] }) +
      two(
        box('thenReturn vs thenAnswer', `${c('thenReturn(v)')} returns a canned value. ${c('thenAnswer(i -> i.getArgument(0))')} echoes the passed entity — just like JPA ${c('save()')}.`, 'lam'),
        box('All-or-nothing matcher rule', `If <b>one</b> argument uses a matcher (${c('any()')}, ${c('eq()')}), <b>every</b> argument in that call must use a matcher — never mix raw values and matchers.`, 'do2'),
      ),
  },

  /* 8 — Verification: ArgumentCaptor & InOrder */
  {
    t: 'Verification: ArgumentCaptor & InOrder lock checks',
    body: lockOrderSvg() +
      two(
        cot(
          cap('Inspect the object passed to save():'),
          java(`ArgumentCaptor<Booking> daLuu =
    ArgumentCaptor.forClass(Booking.class);
verify(bookings).save(daLuu.capture());
assertThat(daLuu.getValue().getStatus())
    .isEqualTo("PENDING");
verify(bookings).flush();`, { sm: true, hl: [3, 4] }),
          box('Why ArgumentCaptor?', `Catches the newly created ${c('Booking')} inside ${c('dat()')} so we can assert its status is ${c('PENDING')}.`, 'lam'),
        ),
        cot(
          cap('Lock room BEFORE student (prevents deadlocks):'),
          java(`@Test
void khoaPhongTruocRoiMoiKhoaSinhVien() {
  coPhongVaSinhVien();
  when(bookings.trung(any(),any(),any(),any()))
      .thenReturn(List.of(7L));
  assertThatThrownBy(() -> svc.dat(YEU_CAU))
      .isInstanceOf(ResponseStatusException.class);
  InOrder thuTu = inOrder(labs, students);
  thuTu.verify(labs).khoaTheoMa("IOT-01");
  thuTu.verify(students).khoaTheoMa("SE180123");
}`, { sm: true, hl: [8, 9, 10] }),
        ),
      ),
  },

  /* 9 — All 8 tests overview table */
  {
    t: 'All 8 tests in BookingServiceTest at a glance',
    body: bang(
      ['Test method', 'What we stub / set', 'What we assert & verify'],
      [
        [c('datThanhCong_luuMotLuotPENDING'), 'Room + student, no clash, count = 1', `Returns view; ${c('PENDING')} captured; ${c('flush()')}`],
        [c('khoaPhongTruocRoiMoiKhoaSinhVien'), 'Room + student, clash [7L]', `${c('InOrder')}: locks ${c('labs')} before ${c('students')}`],
        [c('trungGio_409_vaKhongLuuGi'), 'Overlap returns [7L]', `409 “trùng giờ…”; ${c('never().save(any())')}`],
        [c('daCoHaiLuotTrongNgay_409'), `${c('trongNgay')} returns 2L`, `409 “đã có 2 lượt…”; ${c('never().save(any())')}`],
        [c('phongKhongTonTai_404'), `${c('labs')} returns ${c('Optional.empty()')}`, `404 lab missing; ${c('verifyNoInteractions(students)')}`],
        [c('khungGioSai_400_truocKhiChamCSDL'), 'End before start (no stubs!)', `400; ${c('verifyNoInteractions(labs,students,bookings)')}`],
        [c('duyetBanCu_409_khongDoiTrangThai'), 'Real Booking (version 0), pass v=3', `409 stale version; stays PENDING; ${c('never().flush()')}`],
        [c('gioDaQuaTheoDongHo_400'), 'Fixed clock 06:00, slot yesterday', '400 “không đặt giờ đã qua”'],
      ],
      { crit: true, co: 17 },
    ) +
      box('Prefer state assertions, verify critical side effects', `Assert the return value or exception first; use ${c('never()')} / ${c('verifyNoInteractions()')} / ${c('InOrder')} only where a side effect (or lack of one) truly matters.`, 'xanh'),
  },

  /* 10 — Failure tests in code */
  {
    t: 'Failure paths: never(), verifyNoInteractions, & Clock',
    body: two(
      cot(
        java(`@Test
void trungGio_409_vaKhongLuuGi() {
  coPhongVaSinhVien();
  when(bookings.trung(any(),any(),any(),any()))
    .thenReturn(List.of(7L));
  assertThatThrownBy(() -> svc.dat(YEU_CAU))
    .isInstanceOf(ResponseStatusException.class)
    .hasMessageContaining("409")
    .hasMessageContaining("trùng giờ với lượt đặt 7");
  verify(bookings, never()).save(any());
}`, { sm: true, hl: [10] }),
      ),
      cot(
        java(`@Test
void khungGioSai_400_truocKhiChamCSDL() {
  assertThatThrownBy(() -> svc.dat(
    new BookingRequest("IOT-01", "SE180123",
      MUOI_GIO, TAM_GIO)))
    .hasMessageContaining("400")
    .hasMessageContaining("endAt phải sau startAt");
  verifyNoInteractions(labs, students, bookings);
}`, { sm: true, hl: [8] }),
      ),
    ) +
      java(`@Test void gioDaQuaTheoDongHo_400() {
  // clock fixed at 06:00 01/02/2030 ⇒ 08:00–10:00 on 31/01 is already in the past
  BookingRequest homQua = new BookingRequest("IOT-01", "SE180123",
      TAM_GIO.minusDays(1), MUOI_GIO.minusDays(1));
  assertThatThrownBy(() -> svc.dat(homQua)).hasMessageContaining("không đặt giờ đã qua");
}`, { sm: true, hl: [3, 4, 5] }) +
      cap('Notice: khungGioSai_400 needs zero stubs — strict mode even forbids adding unused stubs here.'),
  },

  /* 11 — First real run & JDK 21 warning */
  {
    t: 'First real run: 8 tests in 2.5 s + the JDK 21 warning',
    body: term(`$ ./mvnw test -Dtest=BookingServiceTest
Running labflow.BookingServiceTest
Mockito is currently self-attaching to enable the inline-mock-maker. This will no longer work
in future releases of the JDK. Please add Mockito as an agent to your build…
OpenJDK 64-Bit Server VM warning: Sharing is only supported for boot loader classes…
WARNING: A Java agent has been loaded dynamically (…/byte-buddy-agent-1.18.15.jar)
WARNING: If a serviceability tool is in use, please run with -XX:+EnableDynamicAgentLoading…
WARNING: If a serviceability tool is not in use, please run with -Djdk.instrument.traceUsage…
WARNING: Dynamic loading of agents will be disallowed by default in a future release
Tests run: 8, Failures: 0, Errors: 0, Skipped: 0, Time elapsed: 2.568 s -- in labflow.BookingServiceTest`, { sm: true, hl: [6, 9, 10] }) +
      two(
        box('8 tests in ~2.5 seconds', 'Most of that <b>2.568 s</b> is starting Mockito. Zero database, zero open ports, zero Spring boot-up.', 'xanh'),
        box('Do not ignore the warning', 'Mockito attaches itself dynamically at runtime. JDK 21 warns; a <b>future JDK will disallow it</b> and break your build.', 'do2'),
      ),
  },

  /* 12 — Silencing the agent warning in Maven */
  {
    t: 'Silencing the agent warning the right way (Maven)',
    body: `<div style="zoom:0.92">${xml(`<plugin>
  <groupId>org.apache.maven.plugins</groupId>
  <artifactId>maven-dependency-plugin</artifactId>
  <executions><execution><goals><goal>properties</goal></goals></execution></executions>
</plugin>
<plugin>
  <groupId>org.apache.maven.plugins</groupId>
  <artifactId>maven-surefire-plugin</artifactId>
  <configuration>
    <argLine>@{argLine} -javaagent:\${org.mockito:mockito-core:jar} -Xshare:off</argLine>
    <excludedGroups>\${nhom.bo}</excludedGroups>
  </configuration>
</plugin>`, { sm: true, hl: [4, 10] })}</div>` +
      term(`$ ./mvnw test -Dtest=BookingServiceTest,MockitoBayTest -Dnhom.bo=khong
Running labflow.BookingServiceTest
Tests run: 8, Failures: 0, Errors: 0, Skipped: 0, Time elapsed: 1.408 s -- in labflow.BookingServiceTest`, { sm: true, hl: [3] }) +
      box('Why @{argLine} matters', `${c('maven-dependency-plugin:properties')} exposes the Mockito jar path; ${c('@{argLine}')} preserves JaCoCo’s agent (lesson 11.6). Zero warnings and down to <b>1.408 s</b>!`, 'lam'),
  },

  /* 13 — Trap 1: @InjectMocks silently passes null */
  {
    t: 'Trap 1: @InjectMocks silently passes null',
    body: vsd(
      java(`@Mock LabRepository labs;
@Mock StudentRepository students;
@Mock BookingRepository bookings;
@InjectMocks BookingService svc;
// No Clock mock ⇒ Mockito passes null!`, { sm: true, hl: [4] }),
      java(`@BeforeEach
void taoService() {
  svc = new BookingService(
      labs, students, bookings, dongHo);
} // Missing param? Compile error!`, { sm: true, hl: [3, 4] }),
      '✗ @InjectMocks — fails late at runtime',
      '✓ Plain new — caught by the compiler',
    ) +
      term(`Running labflow.MockitoBayTest
ERROR Tests run: 2, Failures: 0, Errors: 2, Skipped: 0, Time elapsed: 0.062 s <<< FAILURE!
ERROR labflow.MockitoBayTest.injectMocksImLangTruyenNull -- Time elapsed: 0.027 s <<< ERROR!
java.lang.NullPointerException: clock`, { sm: true, hl: [4] }) +
      box('Rule of thumb', `Constructor injection already makes wiring trivial. Prefer ${c('new BookingService(…)')} so adding a constructor parameter breaks test compilation immediately.`, 'xanh'),
  },

  /* 14 — Trap 2: Strict stubs */
  {
    t: 'Trap 2: Strict stubs — unused or wrong when()',
    body: runJava(`@Test
void stubThuaBiStrictStubsBat() {
  when(labs.findByCode(any())).thenReturn(Optional.empty());                 // never called
  when(students.findByStudentCode("SE180123")).thenReturn(Optional.empty());
  students.findByStudentCode("SE180124");                                    // different arg!
}`, `ERROR labflow.MockitoBayTest.stubThuaBiStrictStubsBat -- Time elapsed: 0.021 s <<< ERROR!
org.mockito.exceptions.misusing.UnnecessaryStubbingException:
Unnecessary stubbings detected.
Clean & maintainable test code requires zero unnecessary code.
Following stubbings are unnecessary (click to navigate to relevant line of code):
  1. -> at labflow.MockitoBayTest.stubThuaBiStrictStubsBat(MockitoBayTest.java:32)
  2. -> at labflow.MockitoBayTest.stubThuaBiStrictStubsBat(MockitoBayTest.java:33)
Please remove unnecessary stubbings or use 'lenient' strictness.`, { sm: true, hl: [3, 5], hlOut: [2, 6, 7] }) +
      two(
        box('Why strictness is your friend', 'An unused stub usually means the test <b>no longer tests what its name says</b> — dead setup fails fast.', 'lam'),
        box('Use lenient() sparingly', `Only wrap a stub in ${c('lenient().when(…)')} when sharing a helper across tests that use it differently.`, ''),
      ),
  },

  /* 15 — When NOT to mock */
  {
    t: 'When NOT to mock — draw the boundary',
    body: boundarySvg() +
      icards([
        [icBan, 'Never mock the SUT', `Mocking a method of ${c('BookingService')} inside ${c('BookingServiceTest')} tests nothing.`],
        [icBox, 'Never mock value objects', `Create real ${c('BookingRequest')}, ${c('LocalDateTime')}, and ${c('List')} instances.`],
        [icDb, 'Never mock a query to test it', `Lesson 11.4 breaks 1 char of the ${c('trung')} JPQL query — every test here still stays green.`],
        [icPlug, 'Mock only at your boundary', 'Repositories, email, HTTP clients, clock — use real objects when fast &amp; side-effect-free.'],
      ], 2, { fs: 19 }),
  },

  /* 16 — Hacker corner: Zune 31 Dec 2008 */
  {
    t: 'Hacker corner — Microsoft Zune, 31 Dec 2008',
    body: zuneSvg() +
      two(
        box('Why tests missed a global freeze', 'Microsoft’s clock driver <b>had been tested</b> — just never on day 366 of a leap year, because tests used the <b>real system clock</b> and nobody ran them on 31 December 2008.', 'do2'),
        box('How you defend with Clock', `Never call ${c('now()')} directly. Inject ${c('Clock')} and test dangerous dates with ${c('Clock.fixed(…)')}: <b>31/12 leap year, 29/2, DST transitions, midnight</b> — attackers also abuse time on tokens, coupons, and holds.`, 'xanh'),
      ),
  },

  /* 17 — Compared with Node.js */
  {
    t: 'Compared with Node.js (node:test mock.fn)',
    body: `<div style="zoom:0.92">${js(`import { test, mock } from 'node:test';
import assert from 'node:assert/strict';
import { dat } from './dat.mjs';

test('trùng giờ ⇒ 409 và không lưu gì', async () => {
  const repo = { trung: mock.fn(async () => 7), save: mock.fn() };
  await assert.rejects(dat(repo, { labCode: 'IOT-01' }),
    { status: 409, message: 'trùng giờ với lượt đặt 7' });
  assert.equal(repo.save.mock.callCount(), 0);
  console.log('trung được gọi với:', repo.trung.mock.calls[0].arguments);
});`, { sm: true, hl: [6, 9] })}</div>` +
      term(`$ node --test --test-reporter=spec dat.test.mjs
trung được gọi với: [ 'IOT-01', undefined, undefined ]
✔ trùng giờ ⇒ 409 và không lưu gì (3.709454ms)
ℹ tests 1`, { sm: true, title: 'terminal · Node.js 22.23.5', hl: [3] }) +
      two(
        box('Zero setup — zero type check', `JS objects are open, so no extension is needed. Trade-off: if ${c('save')} is renamed, this fake keeps the old name and the test <b>still passes</b>.`, 'do2'),
        box('Module mocking vs DI', `Jest adds ${c("jest.mock('./repo')")} to replace a whole module. Mockito has no equivalent — Spring teams rely on <b>dependency injection</b> instead.`, 'lam'),
      ),
  },

  /* 18 — At work & interview prep */
  {
    t: 'At work & what interviewers ask',
    body: bang(
      ['Question / Topic', 'Concise, battle-tested answer'],
      [
        ['Mock vs stub vs spy', '<b>Stub</b> returns prepared answers · <b>Mock</b> also records calls to verify (Mockito mocks do both) · <b>Spy</b> wraps a real object and lets most calls through.'],
        [`${c('@Mock')} vs ${c('@MockitoBean')}`, `${c('@Mock')} = plain Mockito (no Spring). ${c('@MockitoBean')} (Spring Framework 6.2+, replaces Boot’s ${c('@MockBean')}) injects a mock into a Spring test context (11.3).`],
        [`${c('verify')} vs ${c('assert')}`, `${c('assert')} checks state/results (prefer first); ${c('verify')} checks critical interactions (${c('never().save()')}, ${c('InOrder')}).`],
        ['Testing current time', `Inject ${c('java.time.Clock')} into the service; pass ${c('Clock.fixed(…)')} in tests.`],
        ['What mocks miss', 'Wrong JPQL queries, JPA mapping, transaction boundaries, bean wiring, security config → need integration tests.'],
      ],
      { crit: true, co: 18 },
    ) +
      box('Real-world code review smell', `“This test has 14 ${c('when')} lines and checks one thing” → class does too much or test is at the wrong level. Mocks shine for <b>reproducing bugs fast</b> (${c('trongNgay')} → 2) and external boundaries (payments, SMS, email, partner APIs).`, ''),
  },

  /* 19 — Practice & Lab 11 mutation check */
  {
    t: 'Practice (25 min) & Lab 11 mutation check',
    body: two(
      steps([
        `Write ${c('sinhVienKhongTonTai_404')}: room exists, student missing → 404 + ${c('never().save(any())')} (do not stub ${c('trung')}).`,
        `Mutate ${c('>= 2')} → ${c('> 2')} in ${c('dat()')}: ${c('daCoHaiLuotTrongNgay_409')} turns red with NPE instead of the quota message.`,
        `Predict which of Lab 11’s <b>8 planted bugs</b> a mocks-only suite (11.1–11.3) catches — and which slip through.`,
      ]),
      cot(
        cap('Real Lab 11 run — mutant M3 (>= 2 ⇒ > 2) killed:'),
        term(`$ ./mvnw test -Dtest=BookingServiceTest
# đột biến M3 (cho 3 lượt một ngày): ">= 2" ⇒ "> 2"
ERROR labflow.BookingServiceTest.daCoHaiLuotTrongNgay_409 … FAILURE!
java.lang.AssertionError:
Expecting throwable message:
  "Cannot invoke "labflow.Booking.getId()" because "b" is null"
to contain:
  "đã có 2 lượt trong ngày"
but did not.`, { sm: true, hl: [3, 6] }),
      ),
      'r46',
    ) + lab11MutantsSvg(),
  },

  /* 20 — Check yourself */
  {
    t: 'Check yourself',
    to: true,
    giua: true,
    body: `<ol>
<li>Why is ${c('new BookingService(labs, students, bookings, dongHo)')} safer than ${c('@InjectMocks')}?</li>
<li>Your Mockito test stubs ${c('bookings.trung(…)')} and passes. Does that guarantee the overlap JPQL query works? Why?</li>
<li>How do you test a rule that checks “cannot book in the past” without the test breaking tomorrow?</li>
</ol>` +
      box('Answers', `1) ${c('@InjectMocks')} silently passes ${c('null')} for any missing dependency (causing a late NPE); ${c('new')} makes the compiler catch missing parameters immediately. 2) <b>No</b> — it only proves the service reacts properly to a stubbed overlap; the actual JPQL must be tested against PostgreSQL (lesson 11.4). 3) Inject ${c('java.time.Clock')} and pass ${c('Clock.fixed(…)')} in the test.`, 'xanh'),
  },

  /* 21 — Summary */
  {
    t: 'Summary',
    to: true,
    giua: true,
    body: `<ul>
<li><b>Mockito</b> tests a service alone in ~1.4 s: stub dependencies, call, assert state, verify critical calls (${c('never()')}, ${c('InOrder')}, ${c('ArgumentCaptor')})</li>
<li>Constructor injection keeps tests plain Java — prefer ${c('new')} over ${c('@InjectMocks')} and keep <b>strict stubs</b> on</li>
<li>Inject ${c('Clock')} and test edge dates with ${c('Clock.fixed(…)')}; never call ${c('now()')} directly</li>
<li>Load Mockito via ${c('-javaagent')} + ${c('@{argLine}')} to silence the JDK 21 warning</li>
<li>Mocks only test <b>reactions</b> — queries, security &amp; wiring need integration tests</li>
</ul>` +
      box('Next — Lesson 11.3', `Testing the web layer with ${c('@WebMvcTest')} and ${c('@MockitoBean')} — controllers, JSON serialization, validation, and status codes.`, 'lam'),
  },
]);
