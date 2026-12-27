/**
 * sb-07-4 — Spring Boot · Chapter 7 · Lesson 7.4 "Isolation levels in PostgreSQL" (slide EN, kiểu FU).
 * Nguồn: ngu-canh/bai-web.html (C7App profile e74 · Spring Boot 4.1.2 · Hibernate 7.4.13.Final · PostgreSQL 16.15 · Prisma 7.10.1).
 */
import { lamDeck, java, js, term, bang, two, box, cards, icards, iconSvg, flow, vsd, hai_phien, c } from './_sb-chung.mjs';

export const deck = {
  key: 'sb-07-4',
  code: 'SB 7.4',
  title: 'Isolation levels in PostgreSQL',
  sub: 'READ COMMITTED · REPEATABLE READ · SERIALIZABLE · anomalies & retries',
};

const zm = (h, z = 0.92) => `<div style="zoom:${z}">${h}</div>`;

/* Icon SVG nét mảnh cho icards. */
const icLayers = iconSvg('<path d="M12 2L2 7l10 5 10-5-10-5z"/><path d="M2 17l10 5 10-5"/><path d="M2 12l10 5 10-5"/>', '#336791');
const icBug = iconSvg('<circle cx="12" cy="12" r="9"/><path d="M12 8v4"/><path d="M12 16h.01"/>', '#c0392b');
const icRetry = iconSvg('<path d="M3 12a9 9 0 1 0 3-6.7L3 8"/><path d="M3 3v5h5"/>', '#2f7d4f');
const icShield = iconSvg('<path d="M12 2l8 4v6c0 5-3.5 9-8 10-4.5-1-8-5-8-10V6l8-4z"/>', '#e08a1e');
const icClock = iconSvg('<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>', '#b85a2b');
const icIndex = iconSvg('<circle cx="11" cy="11" r="7"/><path d="M21 21l-4.3-4.3"/>', '#336791');

/* SVG #1 — Ví dụ đời thường: hai thầy cô điền tờ điểm danh giấy. */
const attendanceSheet = () => `<svg viewBox="0 0 1110 296" width="1110" height="296" font-family="Arial">
  <defs>
    <marker id="ar1" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#b85a2b"/></marker>
  </defs>
  <!-- READ COMMITTED -->
  <rect x="2" y="4" width="350" height="288" rx="14" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <text x="177" y="36" text-anchor="middle" font-size="21" font-weight="800" fill="#245077">READ COMMITTED</text>
  <rect x="52" y="54" width="250" height="148" rx="10" fill="#fff" stroke="#336791" stroke-width="2"/>
  <text x="177" y="80" text-anchor="middle" font-size="16" font-weight="700" fill="#666">Live paper attendance sheet</text>
  <rect x="74" y="92" width="206" height="36" rx="6" fill="#eef4fa" stroke="#9ab8d4" stroke-width="1.5"/>
  <text x="177" y="116" text-anchor="middle" font-size="18" font-weight="700" fill="#245077">Glance 1 → Absent: 3</text>
  <text x="177" y="148" text-anchor="middle" font-size="16" font-weight="700" fill="#b85a2b">↓ other teacher writes +1</text>
  <rect x="74" y="156" width="206" height="36" rx="6" fill="#fdf0ee" stroke="#e3a59c" stroke-width="1.5"/>
  <text x="177" y="180" text-anchor="middle" font-size="18" font-weight="700" fill="#b0281a">Glance 2 → Absent: 4</text>
  <text x="177" y="240" text-anchor="middle" font-size="18" font-weight="700" fill="#262626">Every glance sees latest writes</text>
  <text x="177" y="268" text-anchor="middle" font-size="16" fill="#555">count may change mid-task</text>

  <!-- REPEATABLE READ -->
  <rect x="380" y="4" width="350" height="288" rx="14" fill="#fff7ef" stroke="#e08a1e" stroke-width="2.5"/>
  <text x="555" y="36" text-anchor="middle" font-size="21" font-weight="800" fill="#b85a2b">REPEATABLE READ</text>
  <rect x="396" y="64" width="136" height="128" rx="8" fill="#fff" stroke="#bfbfbf" stroke-width="2"/>
  <text x="464" y="92" text-anchor="middle" font-size="16" font-weight="700" fill="#666">Live sheet</text>
  <text x="464" y="128" text-anchor="middle" font-size="20" font-weight="800" fill="#999">3 → 4</text>
  <text x="464" y="164" text-anchor="middle" font-size="16" fill="#888">keeps changing</text>
  <line x1="536" y1="128" x2="566" y2="128" stroke="#b85a2b" stroke-width="3" marker-end="url(#ar1)"/>
  <rect x="570" y="64" width="144" height="128" rx="8" fill="#fff" stroke="#e08a1e" stroke-width="2.5" stroke-dasharray="6 4"/>
  <text x="642" y="92" text-anchor="middle" font-size="16" font-weight="800" fill="#b85a2b">Your photo</text>
  <text x="642" y="132" text-anchor="middle" font-size="22" font-weight="800" fill="#262626">Absent: 3</text>
  <text x="642" y="164" text-anchor="middle" font-size="16" fill="#555">frozen at start</text>
  <text x="555" y="240" text-anchor="middle" font-size="18" font-weight="700" fill="#262626">Read only your start photo</text>
  <text x="555" y="268" text-anchor="middle" font-size="16" fill="#555">stable, yet can be outdated</text>

  <!-- SERIALIZABLE -->
  <rect x="758" y="4" width="350" height="288" rx="14" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="933" y="36" text-anchor="middle" font-size="21" font-weight="800" fill="#1f6b40">SERIALIZABLE</text>
  <rect x="786" y="58" width="294" height="68" rx="10" fill="#fff" stroke="#2f7d4f" stroke-width="2"/>
  <text x="933" y="86" text-anchor="middle" font-size="17" font-weight="800" fill="#1f6b40">School office checks afterwards</text>
  <text x="933" y="112" text-anchor="middle" font-size="17" fill="#404040">Same as A → B or B → A?</text>
  <rect x="786" y="146" width="136" height="54" rx="10" fill="#e2f3e8" stroke="#2f7d4f" stroke-width="2"/>
  <text x="854" y="179" text-anchor="middle" font-size="18" font-weight="800" fill="#1f6b40">✓ Yes: keep</text>
  <rect x="944" y="146" width="136" height="54" rx="10" fill="#fdf0ee" stroke="#c0392b" stroke-width="2"/>
  <text x="1012" y="179" text-anchor="middle" font-size="18" font-weight="800" fill="#b0281a">✗ No: redo</text>
  <text x="933" y="240" text-anchor="middle" font-size="18" font-weight="700" fill="#262626">As if teachers took turns</text>
  <text x="933" y="268" text-anchor="middle" font-size="16" fill="#555">conflict ⇒ one must retry</text>
</svg>`;

/* SVG #2 — Hai kết nối JDBC chạy xen kẽ trên một luồng. */
const twoSessions = () => `<svg viewBox="0 0 1110 162" width="1110" height="162" font-family="Arial">
  <defs>
    <marker id="ar2" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#b85a2b"/></marker>
  </defs>
  <rect x="4" y="26" width="248" height="110" rx="12" fill="#fff7ef" stroke="#e08a1e" stroke-width="2.5"/>
  <text x="128" y="66" text-anchor="middle" font-size="21" font-weight="800" fill="#b85a2b">1 Java thread</text>
  <text x="128" y="96" text-anchor="middle" font-size="17" fill="#555">steps A &amp; B alternately</text>
  <text x="128" y="120" text-anchor="middle" font-size="16" fill="#777">exact order, zero luck</text>

  <line x1="254" y1="62" x2="348" y2="42" stroke="#b85a2b" stroke-width="3" marker-end="url(#ar2)"/>
  <line x1="254" y1="100" x2="348" y2="120" stroke="#b85a2b" stroke-width="3" marker-end="url(#ar2)"/>

  <rect x="356" y="8" width="330" height="64" rx="10" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <text x="521" y="36" text-anchor="middle" font-size="19" font-weight="800" fill="#245077">Session A (JDBC Conn 1)</text>
  <text x="521" y="59" text-anchor="middle" font-size="16" fill="#555">autoCommit = false · custom level</text>

  <rect x="356" y="90" width="330" height="64" rx="10" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <text x="521" y="118" text-anchor="middle" font-size="19" font-weight="800" fill="#245077">Session B (JDBC Conn 2)</text>
  <text x="521" y="141" text-anchor="middle" font-size="16" fill="#555">autoCommit = false · custom level</text>

  <line x1="688" y1="40" x2="778" y2="66" stroke="#b85a2b" stroke-width="3" marker-end="url(#ar2)"/>
  <line x1="688" y1="122" x2="778" y2="96" stroke="#b85a2b" stroke-width="3" marker-end="url(#ar2)"/>

  <rect x="786" y="20" width="320" height="122" rx="12" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="946" y="58" text-anchor="middle" font-size="22" font-weight="800" fill="#1f6b40">PostgreSQL 16.15</text>
  <text x="946" y="90" text-anchor="middle" font-size="17" fill="#404040">2 concurrent transactions</text>
  <text x="946" y="118" text-anchor="middle" font-size="16" fill="#555">default: read committed</text>
</svg>`;

/* SVG #3 — Snapshot theo câu (RC) vs theo giao dịch (RR). */
const rcVsRrSnapshot = () => `<svg viewBox="0 0 1110 210" width="1110" height="210" font-family="Arial">
  <!-- Left: RC -->
  <rect x="2" y="4" width="540" height="202" rx="12" fill="#fff7ef" stroke="#e08a1e" stroke-width="2.5"/>
  <text x="272" y="34" text-anchor="middle" font-size="19" font-weight="800" fill="#b85a2b">READ COMMITTED — snapshot per statement</text>
  <line x1="34" y1="112" x2="510" y2="112" stroke="#bfbfbf" stroke-width="4"/>
  <circle cx="92" cy="112" r="10" fill="#336791"/>
  <rect x="26" y="52" width="132" height="38" rx="8" fill="#eef4fa" stroke="#336791" stroke-width="2"/>
  <text x="92" y="77" text-anchor="middle" font-size="17" font-weight="800" fill="#245077">Snap #1: 500</text>
  <text x="92" y="142" text-anchor="middle" font-size="16" font-weight="700" fill="#404040">B reads #1</text>

  <circle cx="272" cy="112" r="10" fill="#e08a1e"/>
  <rect x="190" y="132" width="164" height="36" rx="8" fill="#fff" stroke="#e08a1e" stroke-width="2"/>
  <text x="272" y="156" text-anchor="middle" font-size="16" font-weight="700" fill="#b85a2b">A commits 400</text>

  <circle cx="452" cy="112" r="10" fill="#c0392b"/>
  <rect x="386" y="52" width="132" height="38" rx="8" fill="#fdf0ee" stroke="#c0392b" stroke-width="2"/>
  <text x="452" y="77" text-anchor="middle" font-size="17" font-weight="800" fill="#b0281a">Snap #2: 400</text>
  <text x="452" y="142" text-anchor="middle" font-size="16" font-weight="700" fill="#b0281a">B reads #2</text>
  <text x="272" y="194" text-anchor="middle" font-size="16" font-weight="700" fill="#b0281a">Fresh snapshot on 2nd SELECT → value changed</text>

  <!-- Right: RR -->
  <rect x="568" y="4" width="540" height="202" rx="12" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="838" y="34" text-anchor="middle" font-size="19" font-weight="800" fill="#1f6b40">REPEATABLE READ — snapshot per transaction</text>
  <rect x="598" y="48" width="480" height="38" rx="8" fill="#e2f3e8" stroke="#2f7d4f" stroke-width="2"/>
  <text x="838" y="73" text-anchor="middle" font-size="17" font-weight="800" fill="#1f6b40">ONE snapshot for all of B (points = 500)</text>
  <line x1="600" y1="118" x2="1076" y2="118" stroke="#bfbfbf" stroke-width="4"/>
  <circle cx="658" cy="118" r="10" fill="#2f7d4f"/>
  <text x="658" y="148" text-anchor="middle" font-size="16" font-weight="700" fill="#1f6b40">B reads: 500</text>
  <circle cx="838" cy="118" r="10" fill="#e08a1e"/>
  <rect x="756" y="136" width="164" height="34" rx="8" fill="#fff" stroke="#e08a1e" stroke-width="2" stroke-dasharray="5 3"/>
  <text x="838" y="159" text-anchor="middle" font-size="16" font-weight="700" fill="#b85a2b">A commits 400</text>
  <circle cx="1018" cy="118" r="10" fill="#2f7d4f"/>
  <text x="1018" y="148" text-anchor="middle" font-size="16" font-weight="700" fill="#1f6b40">B reads: 500</text>
  <text x="838" y="194" text-anchor="middle" font-size="16" font-weight="700" fill="#1f6b40">A’s commit is invisible to B’s frozen snapshot</text>
</svg>`;

/* SVG #4 — Write skew: hai phiên kiểm cùng khung giờ, chèn 2 dòng khác nhau. */
const writeSkewDiagram = () => `<svg viewBox="0 0 1110 310" width="1110" height="310" font-family="Arial">
  <defs>
    <marker id="ar4" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#404040"/></marker>
  </defs>
  <rect x="180" y="4" width="750" height="42" rx="10" fill="#eef4fa" stroke="#336791" stroke-width="2"/>
  <text x="555" y="31" text-anchor="middle" font-size="19" font-weight="800" fill="#245077">Target slot: LAB-02 · 2031-01-10 08:00 (0 bookings at start)</text>

  <!-- Session A -->
  <rect x="10" y="64" width="286" height="52" rx="10" fill="#fff" stroke="#336791" stroke-width="2.5"/>
  <text x="153" y="96" text-anchor="middle" font-size="18" font-weight="700" fill="#245077">A: check overlap → 0</text>
  <line x1="153" y1="116" x2="153" y2="136" stroke="#404040" stroke-width="2.5" marker-end="url(#ar4)"/>
  <rect x="10" y="140" width="286" height="52" rx="10" fill="#fff7ef" stroke="#e08a1e" stroke-width="2.5"/>
  <text x="153" y="172" text-anchor="middle" font-size="18" font-weight="700" fill="#b85a2b">A: INSERT new row #1</text>
  <line x1="153" y1="192" x2="153" y2="212" stroke="#404040" stroke-width="2.5" marker-end="url(#ar4)"/>
  <rect x="10" y="216" width="286" height="46" rx="10" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="153" y="245" text-anchor="middle" font-size="18" font-weight="800" fill="#1f6b40">A: COMMIT ✓</text>

  <!-- Middle badge -->
  <rect x="304" y="148" width="60" height="36" rx="8" fill="#fdf0ee" stroke="#c0392b" stroke-width="2"/>
  <text x="334" y="172" text-anchor="middle" font-size="16" font-weight="800" fill="#b0281a">≠ row</text>

  <!-- Session B -->
  <rect x="372" y="64" width="286" height="52" rx="10" fill="#fff" stroke="#336791" stroke-width="2.5"/>
  <text x="515" y="96" text-anchor="middle" font-size="18" font-weight="700" fill="#245077">B: check overlap → 0</text>
  <line x1="515" y1="116" x2="515" y2="136" stroke="#404040" stroke-width="2.5" marker-end="url(#ar4)"/>
  <rect x="372" y="140" width="286" height="52" rx="10" fill="#fff7ef" stroke="#e08a1e" stroke-width="2.5"/>
  <text x="515" y="172" text-anchor="middle" font-size="18" font-weight="700" fill="#b85a2b">B: INSERT new row #2</text>
  <line x1="515" y1="192" x2="515" y2="212" stroke="#404040" stroke-width="2.5" marker-end="url(#ar4)"/>
  <rect x="372" y="216" width="286" height="46" rx="10" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <text x="515" y="245" text-anchor="middle" font-size="18" font-weight="800" fill="#245077">B: COMMIT ?</text>

  <text x="334" y="294" text-anchor="middle" font-size="17" font-weight="700" fill="#555">Both read the same slot, each writes a DIFFERENT row</text>

  <!-- Outcomes on the right -->
  <rect x="698" y="64" width="406" height="106" rx="12" fill="#fdf0ee" stroke="#c0392b" stroke-width="2.5"/>
  <text x="901" y="94" text-anchor="middle" font-size="19" font-weight="800" fill="#b0281a">At REPEATABLE READ</text>
  <text x="901" y="124" text-anchor="middle" font-size="17" fill="#404040">No single row updated twice</text>
  <text x="901" y="152" text-anchor="middle" font-size="18" font-weight="800" fill="#b0281a">Both commit → 2 bookings! ✗</text>

  <rect x="698" y="188" width="406" height="114" rx="12" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="901" y="218" text-anchor="middle" font-size="19" font-weight="800" fill="#1f6b40">At SERIALIZABLE (SSI)</text>
  <text x="901" y="248" text-anchor="middle" font-size="17" fill="#404040">Sees read/write dependency cycle</text>
  <text x="901" y="278" text-anchor="middle" font-size="18" font-weight="800" fill="#1f6b40">B fails (40001) → 1 booking ✓</text>
</svg>`;

/* SVG #6 — Chi phí ẩn của SERIALIZABLE đo từ log PostgreSQL. */
const serializableCosts = () => `<svg viewBox="0 0 1110 190" width="1110" height="190" font-family="Arial">
  <defs>
    <marker id="ar6a" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#e08a1e"/></marker>
    <marker id="ar6b" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#c0392b"/></marker>
    <marker id="ar6c" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#336791"/></marker>
  </defs>
  <rect x="4" y="10" width="234" height="170" rx="12" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <text x="121" y="56" text-anchor="middle" font-size="21" font-weight="800" fill="#245077">Connection pool</text>
  <text x="121" y="88" text-anchor="middle" font-size="17" fill="#404040">default isolation:</text>
  <text x="121" y="114" text-anchor="middle" font-size="17" font-weight="700" fill="#336791">READ COMMITTED</text>
  <text x="121" y="150" text-anchor="middle" font-size="16" fill="#666">restores on return</text>

  <!-- Step 1 -->
  <line x1="246" y1="42" x2="742" y2="42" stroke="#e08a1e" stroke-width="3.5" marker-end="url(#ar6a)"/>
  <text x="494" y="30" text-anchor="middle" font-size="17" font-weight="800" fill="#b85a2b">1. SET SESSION … SERIALIZABLE  (logged 167×)</text>

  <!-- Step 2 -->
  <line x1="246" y1="98" x2="742" y2="98" stroke="#c0392b" stroke-width="3.5" stroke-dasharray="7 5" marker-end="url(#ar6b)"/>
  <text x="494" y="86" text-anchor="middle" font-size="17" font-weight="800" fill="#b0281a">2. Run TX + 35 retries on 40001  (466–646 ms)</text>

  <!-- Step 3 -->
  <line x1="746" y1="154" x2="250" y2="154" stroke="#336791" stroke-width="3.5" marker-end="url(#ar6c)"/>
  <text x="494" y="142" text-anchor="middle" font-size="17" font-weight="800" fill="#245077">3. Reset to READ COMMITTED  (logged 183×)</text>

  <rect x="756" y="10" width="350" height="170" rx="12" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="931" y="48" text-anchor="middle" font-size="21" font-weight="800" fill="#1f6b40">PostgreSQL 16 (SSI)</text>
  <text x="931" y="82" text-anchor="middle" font-size="17" fill="#404040">+2 extra round trips per TX</text>
  <text x="931" y="114" text-anchor="middle" font-size="17" fill="#404040">SSI tracks every scanned row</text>
  <text x="931" y="150" text-anchor="middle" font-size="17" font-weight="800" fill="#b0281a">Seq Scan ⇒ tracks whole table!</text>
</svg>`;

/* SVG #7 — Góc hacker: ACIDRain (SIGMOD 2017). */
const acidRainDiagram = () => `<svg viewBox="0 0 1110 218" width="1110" height="218" font-family="Arial">
  <defs>
    <marker id="ar7" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#c0392b"/></marker>
  </defs>
  <rect x="4" y="12" width="256" height="194" rx="12" fill="#fdf0ee" stroke="#c0392b" stroke-width="2.5"/>
  <text x="132" y="46" text-anchor="middle" font-size="21" font-weight="800" fill="#b0281a">Attacker</text>
  <text x="132" y="74" text-anchor="middle" font-size="16" fill="#555">no source code needed</text>
  <rect x="30" y="90" width="204" height="30" rx="6" fill="#fff" stroke="#e3a59c" stroke-width="1.5"/>
  <text x="132" y="111" text-anchor="middle" font-size="16" font-weight="700" fill="#b0281a">POST /redeem #1</text>
  <rect x="30" y="126" width="204" height="30" rx="6" fill="#fff" stroke="#e3a59c" stroke-width="1.5"/>
  <text x="132" y="147" text-anchor="middle" font-size="16" font-weight="700" fill="#b0281a">POST /redeem #2</text>
  <rect x="30" y="162" width="204" height="30" rx="6" fill="#fff" stroke="#e3a59c" stroke-width="1.5"/>
  <text x="132" y="183" text-anchor="middle" font-size="16" font-weight="700" fill="#b0281a">POST /redeem #N</text>

  <line x1="264" y1="105" x2="346" y2="105" stroke="#c0392b" stroke-width="3" marker-end="url(#ar7)"/>
  <line x1="264" y1="141" x2="346" y2="141" stroke="#c0392b" stroke-width="3" marker-end="url(#ar7)"/>
  <line x1="264" y1="177" x2="346" y2="177" stroke="#c0392b" stroke-width="3" marker-end="url(#ar7)"/>

  <rect x="354" y="12" width="348" height="194" rx="12" fill="#fff7ef" stroke="#e08a1e" stroke-width="2.5"/>
  <text x="528" y="46" text-anchor="middle" font-size="20" font-weight="800" fill="#b85a2b">App @ READ COMMITTED</text>
  <rect x="380" y="64" width="296" height="38" rx="8" fill="#fff" stroke="#e08a1e" stroke-width="1.5"/>
  <text x="528" y="89" text-anchor="middle" font-size="17" fill="#333">T1: check voucher → valid ✓</text>
  <rect x="380" y="110" width="296" height="38" rx="8" fill="#fff" stroke="#e08a1e" stroke-width="1.5"/>
  <text x="528" y="135" text-anchor="middle" font-size="17" fill="#333">T2: check voucher → valid ✓</text>
  <text x="528" y="182" text-anchor="middle" font-size="17" font-weight="800" fill="#b0281a">All pass check before COMMIT</text>

  <line x1="706" y1="109" x2="758" y2="109" stroke="#c0392b" stroke-width="3.5" marker-end="url(#ar7)"/>

  <rect x="766" y="12" width="340" height="194" rx="12" fill="#fdf0ee" stroke="#c0392b" stroke-width="2.5"/>
  <text x="936" y="48" text-anchor="middle" font-size="20" font-weight="800" fill="#b0281a">ACIDRain (SIGMOD 2017)</text>
  <text x="936" y="76" text-anchor="middle" font-size="16" fill="#666">Warszawski &amp; Bailis · Stanford</text>
  <text x="936" y="114" text-anchor="middle" font-size="19" font-weight="800" fill="#262626">12 open-source shops</text>
  <text x="936" y="146" text-anchor="middle" font-size="19" font-weight="800" fill="#c0392b">→ 22 concurrency bugs</text>
  <text x="936" y="182" text-anchor="middle" font-size="16" fill="#555">gift cards · vouchers · oversold stock</text>
</svg>`;

export const slides = lamDeck({ chuong: 'Chapter 7 — JPA in depth', bai: '7.4' }, [
  {
    cover: true,
    t: 'Isolation levels<br>in PostgreSQL',
    sub: 'READ COMMITTED · REPEATABLE READ · SERIALIZABLE<br>Every textbook anomaly reproduced — and why you need retries.',
  },

  {
    t: 'What you will get from this lesson',
    body: `${icards([
      [icLayers, 'MVCC & 4 isolation levels', 'How PostgreSQL snapshots work — and where PostgreSQL is stricter than the SQL standard.'],
      [icBug, '5 anomalies reproduced live', 'Dirty read, non-repeatable read, phantom, lost update &amp; write skew on real PostgreSQL 16.'],
      [icRetry, 'SERIALIZABLE + outer retry', 'Replay the Lesson 6.5 wallet race, inspect SQLState 40001, and put the retry loop in the right place.'],
      [icShield, 'Security, cost & Prisma', 'ACIDRain (2017) parallel attacks, hidden pool round trips, and Node.js Prisma (P2034).'],
    ], 2, { fs: 20 })}
${box('Picking up from Lesson 6.5', 'Ten concurrent wallet transactions each did the right thing — and together lost nine updates. The <b>“I” in ACID (Isolation)</b> decides what one transaction may see of another. Every output here ran on <b>PostgreSQL 16.15</b> + <b>Spring Boot 4.1.2</b>.', 'lam')}`,
  },

  {
    t: 'Everyday example first: two teachers, one sheet',
    body: `${attendanceSheet()}
<p style="font-size:22px;margin:0">Two teachers fill the same paper attendance sheet. Isolation chooses between seeing <b>every finished edit immediately</b>, freezing a <b>photo at the start</b>, or letting the office <b>check for conflicts afterwards</b>.</p>
${box('Mental model', 'Stronger isolation catches more bugs automatically — at the cost of <b>rejecting conflicting work</b> so the caller must redo it.', 'lam')}`,
  },

  {
    t: 'Lab setup: two JDBC sessions, fixed order',
    body: `${java(`static Connection mo(javax.sql.DataSource ds, int muc) throws SQLException {
    Connection c = ds.getConnection();
    c.setAutoCommit(false);
    c.setTransactionIsolation(muc);
    return c;
}`, { sm: true, hl: [3, 4] })}
${twoSessions()}
${two(
      term(`=== 0. Mặc định của PostgreSQL: read committed`, { sm: true, title: 'C7App · profile e74 · PostgreSQL 16.15' }),
      box('Spring default', `${c('Isolation.DEFAULT')} means <b>use the database’s default</b> — PostgreSQL’s ${c('read committed')}.`, 'lam'),
      'r64',
    )}`,
  },

  {
    t: 'Case 1: Dirty read? Never in PostgreSQL',
    body: `${term(`=== 1. Dirty read? B đặt READ UNCOMMITTED
  A │ update points = 0 (CHƯA commit)
  B │ đọc points = 500   (B đang ở mức: read uncommitted)
  A │ rollback`, { sm: true, hl: [3], title: 'C7App · profile e74' })}
${hai_phien([
      ['t1', 'UPDATE wallet SET points = 0;', '', 'uncommitted change'],
      ['t2', '', 'SELECT points FROM wallet;', 'returns 500 (not 0!)', '#f1f9f4'],
      ['t3', 'ROLLBACK;', '', 'A aborts; B never saw 0'],
    ], { fs: 18 })}
${box('PostgreSQL quirk', `PostgreSQL accepts ${c('READ UNCOMMITTED')} (${c('show transaction_isolation')} even prints it), yet runs it as <b>READ COMMITTED</b>. Dirty reads are impossible at every level.`, 'xanh')}`,
  },

  {
    t: 'Case 2: Non-repeatable read (RC vs RR)',
    body: `${two(
      term(`=== 2. Non-repeatable read — B ở READ COMMITTED
  B │ lần 1 đọc points = 500
  A │ update points = 400, COMMIT
  B │ lần 2 đọc points = 400`, { sm: true, hl: [4], title: 'READ COMMITTED' }),
      term(`=== 2. Non-repeatable read — B ở REPEATABLE READ
  B │ lần 1 đọc points = 500
  A │ update points = 400, COMMIT
  B │ lần 2 đọc points = 500`, { sm: true, hl: [4], title: 'REPEATABLE READ' }),
    )}
${rcVsRrSnapshot()}
${box('Why they differ', 'A <b>snapshot (MVCC)</b> is a consistent view of committed data. <b>READ COMMITTED</b> takes a new snapshot per statement; <b>REPEATABLE READ</b> takes one snapshot for the whole transaction.', 'lam')}`,
  },

  {
    t: 'Case 3: Phantom read — PostgreSQL RR blocks it too',
    body: `${two(
      term(`=== 3. Phantom read — B ở READ COMMITTED
  B │ lần 1 đếm lượt LAB-01 ngày 01/03 = 9
  A │ insert một lượt 06:00, COMMIT
  B │ lần 2 đếm = 10`, { sm: true, hl: [4], title: 'READ COMMITTED' }),
      term(`=== 3. Phantom read — B ở REPEATABLE READ
  B │ lần 1 đếm lượt LAB-01 ngày 01/03 = 9
  A │ insert một lượt 06:00, COMMIT
  B │ lần 2 đếm = 9`, { sm: true, hl: [4], title: 'REPEATABLE READ' }),
    )}
${bang(
      ['At REPEATABLE READ', 'SQL Standard allows', 'PostgreSQL 16 actually does'],
      [
        ['Same row re-read (Non-repeatable)', 'Forbidden', 'Forbidden (stays 500)'],
        ['New matching row (Phantom read)', 'Allowed by standard', '<span class="xanh">Forbidden in PostgreSQL (stays 9)</span>'],
      ],
      { crit: true, co: 20 },
    )}
${two(
      box('Phantom read', 'Same query returns a <b>different set of rows</b> (count jumped <b>9 → 10</b> at READ COMMITTED).', 'do2'),
      box('Stricter than SQL standard', 'Because PostgreSQL’s RR holds one transaction-wide MVCC snapshot, newly inserted rows stay invisible.', 'xanh'),
    )}`,
  },

  {
    t: 'Case 4: Lost update (read-modify-write in Java)',
    body: `<p style="font-size:21px;margin:0">B reads <b>500</b> into Java, computes <b>400</b>, and writes ${c('UPDATE … = 400')} while A subtracts 100 first:</p>
${term(`=== 4. Lost update (đọc rồi ghi giá trị tính trong Java) — B ở READ COMMITTED
  B │ đọc points = 500, định ghi 400
  A │ points = points - 100, COMMIT
  B │ update points = 400, COMMIT
  CSDL sau cùng: points = 400 (đúng phải là 300 nếu cả hai trừ)

=== 4. Lost update (đọc rồi ghi giá trị tính trong Java) — B ở REPEATABLE READ
  B │ đọc points = 500, định ghi 400
  A │ points = points - 100, COMMIT
  B │ LỖI SQLState 40001: ERROR: could not serialize access due to concurrent update
  CSDL sau cùng: points = 400 (đúng phải là 300 nếu cả hai trừ)`, { sm: true, hl: [5, 10], title: 'C7App · profile e74 · RC vs RR' })}
${two(
      box('RC: silent corruption', 'Final balance is <b>400</b> instead of <b>300</b> — A’s deduction vanished with no error.', 'do2'),
      box('RR: caught with 40001', `PostgreSQL refuses B’s update (${c('SQLState 40001')}) because the row changed after B’s snapshot.`, 'xanh'),
    )}`,
  },

  {
    t: 'Case 5: Write skew — why RR is not enough',
    body: `${writeSkewDiagram()}
${box('Lost update vs Write skew', '<b>Lost update</b> touches the <i>same row</i> — PostgreSQL’s REPEATABLE READ catches it. <b>Write skew</b> checks a shared rule and writes <i>different rows</i> — only <b>SERIALIZABLE</b> (or a lock/constraint) catches it.', 'lam')}`,
  },

  {
    t: 'Case 5 output: RR vs SERIALIZABLE',
    body: `${two(
      term(`=== 5. Write skew … — cả hai ở REPEATABLE READ
  A │ kiểm trùng = 0
  B │ kiểm trùng = 0
  A │ insert
  B │ insert
  A │ COMMIT
  B │ COMMIT
  CSDL: số lượt trùng khung giờ đó = 2`, { sm: true, hl: [8], title: 'REPEATABLE READ · LAB-02 · 2031-01-10 08:00' }),
      term(`=== 5. Write skew … — cả hai ở SERIALIZABLE
  A │ kiểm trùng = 0
  B │ kiểm trùng = 0
  A │ insert
  B │ insert
  A │ COMMIT
  B │ COMMIT ⇒ LỖI SQLState 40001:
      ERROR: could not serialize access due to
      read/write dependencies among transactions
  CSDL: số lượt trùng khung giờ đó = 1`, { sm: true, hl: [7, 8, 9, 10], title: 'SERIALIZABLE · LAB-02 · 2031-01-10 08:00' }),
    )}
${two(
      box('At REPEATABLE READ', 'Both commits succeed — <b>2 overlapping bookings</b> saved for the same slot.', 'do2'),
      box('At SERIALIZABLE (SSI)', 'B’s commit fails with <b>SQLState 40001</b> — only <b>1 booking</b> saved.', 'xanh'),
    )}
${box('SSI (Serializable Snapshot Isolation)', 'PostgreSQL tracks read/write dependencies across transactions without heavy blocking locks; when a dangerous cycle forms, one commit fails with <b>SQLState 40001</b>.', 'lam')}`,
  },

  {
    t: 'PostgreSQL isolation levels at a glance',
    body: `${bang(
      ['Level', 'Snapshot', 'Dirty read', 'Non-repeat.', 'Phantom', 'Lost update', 'Write skew'],
      [
        ['READ UNCOMMITTED', 'Same as RC', '<span class="xanh">Blocked</span>', '<span class="do">Possible</span>', '<span class="do">Possible</span>', '<span class="do">Possible</span>', '<span class="do">Possible</span>'],
        ['READ COMMITTED (default)', 'Per statement', '<span class="xanh">Blocked</span>', '<span class="do">Possible</span>', '<span class="do">Possible</span>', '<span class="do">Possible</span>', '<span class="do">Possible</span>'],
        ['REPEATABLE READ', 'Per transaction', '<span class="xanh">Blocked</span>', '<span class="xanh">Blocked</span>', '<span class="xanh">Blocked (PG)</span>', '<span class="xanh">40001</span>', '<span class="do">Possible</span>'],
        ['SERIALIZABLE (SSI)', 'Per tx + SSI', '<span class="xanh">Blocked</span>', '<span class="xanh">Blocked</span>', '<span class="xanh">Blocked</span>', '<span class="xanh">40001</span>', '<span class="xanh">40001</span>'],
      ],
      { crit: true, co: 18, hl: [1] },
    )}
${cards([
      ['READ COMMITTED', 'Snapshot per statement. Allows non-repeatable reads, phantoms, lost updates and write skew.'],
      ['REPEATABLE READ', 'Snapshot per transaction. In PostgreSQL blocks phantoms and same-row lost updates (<strong>40001</strong>). Allows write skew.'],
      ['SERIALIZABLE (SSI)', 'Acts as if transactions ran one by one; any dangerous pattern raises <strong>40001</strong> — caller must retry.'],
    ], 3)}`,
  },

  {
    t: 'Case 6: Wallet race at SERIALIZABLE — no retry',
    body: `${zm(`${java(`@Transactional(isolation = Isolation.SERIALIZABLE)
public boolean tru() {
  Wallet w = wallets.findById(1L).orElseThrow();
  if (w.getPoints() < 100) return false;
  try { Thread.sleep(50); } catch (InterruptedException e) { Thread.currentThread().interrupt(); }
  w.setPoints(w.getPoints() - 100);
  LocalDateTime t = LocalDateTime.of(2031, 2, 1, 8, 0);
  bookings.save(new Booking(labs.getReferenceById(3L),
      students.getReferenceById(3L), t, t.plusHours(1), "E74-VI"));
  return true;
}`, { sm: true, hl: [1, 6] })}<div style="height:10px"></div>${term(`=== 6. Cuộc đua ví điểm (bài 6.5) với @Transactional(isolation = SERIALIZABLE), 10 luồng — KHÔNG thử lại
  vòng 1: {CannotAcquireLockException=9, đặt được=1} · ví = 400 · lượt đặt = 1 · lần thử lại = 0 · 187 ms
  vòng 2: {CannotAcquireLockException=9, đặt được=1} · ví = 400 · lượt đặt = 1 · lần thử lại = 0 · 102 ms
  vòng 3: {CannotAcquireLockException=9, đặt được=1} · ví = 400 · lượt đặt = 1 · lần thử lại = 0 · 100 ms`, { sm: true, hl: [2], title: '10 threads · wallet starts at 500 · NO retry' })}`, 0.93)}
${box('Correct data, broken user experience', `Spring translates SQLState ${c('40001')} into ${c('CannotAcquireLockException')}. Wallet is safe at <b>400</b> (1 booking), yet <b>9 users got errors</b> even though 400 points remained.`, 'do2')}`,
  },

  {
    t: 'Case 7: Retry OUTSIDE the transaction',
    body: `${zm(`${java(`String truCoThuLai() {
  for (int lan = 1; ; lan++) {
    try { return vi.tru() ? "đặt được" : "không đủ điểm"; }
    catch (org.springframework.dao.ConcurrencyFailureException e) {
      if (lan == 10) return "bỏ cuộc: " + e.getClass().getSimpleName();
      dem.incrementAndGet();
      try { Thread.sleep(10L * lan); } catch (InterruptedException ie) {
        Thread.currentThread().interrupt();
      }
    }
  }
}`, { sm: true, hl: [3, 4, 5, 7] })}<div style="height:10px"></div>${term(`=== 7. Như 6, có vòng thử lại bên NGOÀI giao dịch (tối đa 10 lần, khi ConcurrencyFailureException)
  vòng 1: {không đủ điểm=5, đặt được=5} · ví = 0 · lượt đặt = 5 · lần thử lại = 35 · 646 ms
  vòng 2: {không đủ điểm=5, đặt được=5} · ví = 0 · lượt đặt = 5 · lần thử lại = 35 · 470 ms
  vòng 3: {không đủ điểm=5, đặt được=5} · ví = 0 · lượt đặt = 5 · lần thử lại = 35 · 466 ms`, { sm: true, hl: [2, 3, 4], title: '10 threads · retry outside @Transactional' })}`, 0.92)}
${box('Three rounds, exact every time', `Catching ${c('ConcurrencyFailureException')} (parent of Spring’s 40001 translations) outside the transaction yields <b>5 bookings</b>, wallet = <b>0</b>, <b>35 retries</b>, 466–646 ms.`, 'xanh')}`,
  },

  {
    t: 'Trap: retrying inside @Transactional & side effects',
    body: `${flow([
      { t: 'Caller loop', s: 'outside TX', mau: '#336791' },
      { t: 'Spring proxy', s: 'opens fresh TX', mau: '#e08a1e' },
      { t: 'PostgreSQL SSI', s: 'checks conflicts', mau: '#b85a2b' },
      { t: '40001? Retry', s: 'backoff + cap', mau: '#2f7d4f' },
    ], { h: 122, fs: 21 })}
${vsd(
      `<ul style="font-size:20px;margin:0">
  <li><b>Retry inside ${c('@Transactional')}</b>: once PostgreSQL throws ${c('40001')}, that transaction is dead and cannot be reused.</li>
  <li><b>Send emails / charge cards inside TX</b>: every retry repeats the side effect (duplicate emails or charges!).</li>
  <li><b>Unbounded retry loop</b>: hot contention spins forever.</li>
</ul>`,
      `<ul style="font-size:20px;margin:0">
  <li><b>Retry in the caller</b> (outside ${c('@Transactional')}): each attempt starts a brand-new transaction.</li>
  <li><b>Keep retried unit idempotent</b>: database work only; trigger emails or webhooks <i>after</i> commit.</li>
  <li><b>Cap attempts + backoff</b> (e.g. max 10, ${c('10L * lan')}).</li>
</ul>`,
      '✗ Wrong retry design',
      '✓ Safe retry design',
    )}
${box('At work', 'Most Spring apps run at <b>READ COMMITTED</b> all their life, and protect specific invariants explicitly rather than turning SERIALIZABLE on everywhere.', 'lam')}`,
  },

  {
    t: 'Hidden costs of SERIALIZABLE (from PG logs)',
    body: `${serializableCosts()}
${icards([
      [icClock, 'Extra round trips', `${c('log_statement=all')} logged <b>167×</b> SET SERIALIZABLE and <b>183×</b> reset to RC — 2 extra trips per TX.`],
      [icRetry, 'Repeated work', `Every ${c('40001')} replays the full method from line 1 (35 retries for 5 bookings: 466–646 ms).`],
      [icIndex, 'Seq Scan ⇒ SSI flood', 'Sudden <i>could not serialize access</i> flood after a release? A Seq Scan makes SSI track the whole table — add an index.'],
    ], 3, { fs: 18 })}
${box('Detecting vs avoiding conflicts', 'Isolation <b>detects</b> conflicts after the fact. <b>Lesson 7.5</b> covers <b>avoiding</b> them with conditional updates and locks — usually cheaper for a single hot row.', 'lam')}`,
  },

  {
    t: 'Hacker corner: ACIDRain (SIGMOD 2017)',
    body: `${acidRainDiagram()}
${two(
      box('Weak isolation is an attack surface', 'Attackers do not need your source code: they send the same request many times in parallel and watch whether a balance, voucher, or stock count breaks. Most of the <b>22 bugs in ACIDRain</b> happened because apps ran at default isolation.', 'do2'),
      box('How to defend', '1) List every <b>check-then-write</b> invariant (balance, voucher, stock, slot).<br>2) Protect each with a <b>DB constraint</b>, <b>conditional update</b>, <b>lock (7.5)</b>, or <b>SERIALIZABLE + retry</b>.<br>3) Test with parallel requests (Lab 7).', 'xanh'),
    )}`,
  },

  {
    t: 'Compared with Node.js (Prisma)',
    body: `${zm(`${js(`await dua("P4. $transaction({ isolationLevel: Serializable }) như P1", () =>
  prisma.$transaction(async (tx) => {
    const w = await tx.wallet.findUniqueOrThrow({ where: { id: 1n } });
    if (w.points < 100) return "không đủ điểm";
    await ngu(50);
    await tx.wallet.update({ where: { id: 1n }, data: { points: w.points - 100 } });
    return "đặt được";
  }, { isolationLevel: "Serializable" }));`, { sm: true, hl: [8] })}<div style="height:10px"></div>${term(`=== P4. $transaction({ isolationLevel: Serializable }) như P1
  {"P2034":9,"đặt được":1} · ví = 400`, { sm: true, hl: [2], title: 'Node 22 · Prisma 7.10.1 · script p75.ts' })}`, 0.94)}
${bang(
      ['Feature', 'Spring Boot (JPA)', 'Node.js (Prisma 7)'],
      [
        ['Set isolation', c('@Transactional(isolation = Isolation.SERIALIZABLE)'), c('$transaction(fn, { isolationLevel: "Serializable" })')],
        ['SQLState 40001', `${c('CannotAcquireLockException')} / ${c('ConcurrencyFailureException')}`, `${c('P2034')} ("write conflict or a deadlock, please retry")`],
        ['Built-in retry?', 'No — write retry loop outside TX', 'No — write retry loop outside TX'],
      ],
      { crit: true, co: 17 },
    )}`,
  },

  {
    t: 'Practice: wallet race at REPEATABLE READ',
    body: `<ol style="font-size:21px;gap:4px">
  <li>Predict first, then measure: run Cases 6 &amp; 7 with ${c('Isolation.REPEATABLE_READ')} (without and with retry).</li>
  <li>Using Cases 4 &amp; 5, name the minimum isolation level for the <b>wallet race</b> vs the <b>booking slot race</b>.</li>
</ol>
${term(`=== 6. Cuộc đua ví điểm (bài 6.5) với @Transactional(isolation = REPEATABLE_READ), 10 luồng — KHÔNG thử lại
  vòng 1: {CannotAcquireLockException=9, đặt được=1} · ví = 400 · lượt đặt = 1 · lần thử lại = 0 · 195 ms
  vòng 2: {CannotAcquireLockException=9, đặt được=1} · ví = 400 · lượt đặt = 1 · lần thử lại = 0 · 73 ms
  vòng 3: {CannotAcquireLockException=9, đặt được=1} · ví = 400 · lượt đặt = 1 · lần thử lại = 0 · 76 ms
=== 7. Như 6, có vòng thử lại bên NGOÀI giao dịch (tối đa 10 lần, khi ConcurrencyFailureException)
  vòng 1: {không đủ điểm=5, đặt được=5} · ví = 0 · lượt đặt = 5 · lần thử lại = 35 · 488 ms
  vòng 2: {không đủ điểm=5, đặt được=5} · ví = 0 · lượt đặt = 5 · lần thử lại = 35 · 478 ms
  vòng 3: {không đủ điểm=5, đặt được=5} · ví = 0 · lượt đặt = 5 · lần thử lại = 35 · 484 ms`, { sm: true, hl: [2, 6], title: 'Measured output · Isolation.REPEATABLE_READ' })}
${box('Answer — one-sentence distinction', 'Same counts as SERIALIZABLE! The <b>wallet race</b> is a <b>lost update on one row</b> (Case 4) so <b>REPEATABLE READ</b> catches it; the <b>booking slot race</b> is <b>write skew across different rows</b> (Case 5) so it needs <b>SERIALIZABLE</b> (or a lock/constraint in 7.5).', 'xanh')}`,
  },

  {
    t: 'Check yourself — interview questions',
    body: `<ol style="font-size:22px;gap:6px">
  <li>Name the four isolation levels and the anomalies — plus two PostgreSQL facts measured in this lesson.</li>
  <li>What is PostgreSQL’s default isolation level, and what does Spring’s ${c('Isolation.DEFAULT')} do?</li>
  <li>What is <b>write skew</b>, and why does ${c('REPEATABLE READ')} miss it?</li>
  <li>How should you handle a serialization failure (${c('SQLState 40001')}) in Spring and Prisma?</li>
</ol>
${box('Answers', `<div style="font-size:19px;line-height:1.42">
<b>1)</b> READ UNCOMMITTED/COMMITTED, REPEATABLE READ, SERIALIZABLE; dirty read, non-repeatable read, phantom, lost update, write skew. In PostgreSQL: <b>no dirty reads at any level</b>, and <b>RR blocks phantoms too</b>.<br>
<b>2)</b> PostgreSQL defaults to <b>READ COMMITTED</b>; Spring’s ${c('Isolation.DEFAULT')} keeps the database’s default.<br>
<b>3)</b> Two transactions check the same condition and write <b>different rows</b> (no row conflict) — 2 bookings at RR, 1 at SERIALIZABLE.<br>
<b>4)</b> Retry the whole transaction <b>from outside</b> with a cap + backoff (catch ${c('ConcurrencyFailureException')} in Spring, ${c('P2034')} in Prisma).
</div>`, 'xanh')}`,
  },

  {
    t: 'Summary & key terms',
    body: `${cards([
      ['Snapshot (MVCC)', 'Consistent view of committed rows: per statement in <strong>RC</strong>, per transaction in <strong>RR</strong>.'],
      ['SSI', '<strong>Serializable Snapshot Isolation</strong> — PostgreSQL’s SERIALIZABLE engine tracking read/write dependencies.'],
      ['SQLState 40001', 'Serialization failure — Spring throws <strong>CannotAcquireLockException</strong>; Prisma throws <strong>P2034</strong>. Retry outside TX.'],
    ], 3)}
<ul style="font-size:21px;gap:5px">
  <li>PostgreSQL default = <b>READ COMMITTED</b>; <b>READ UNCOMMITTED</b> behaves as RC (B read 500, never 0).</li>
  <li><b>RR</b> gave stable reads (500, 500), no phantoms (9, 9), and caught same-row lost updates (40001) — yet allowed write skew (2 bookings).</li>
  <li><b>SERIALIZABLE</b> stopped write skew (1 booking); wallet race needed an <b>outer retry loop</b> (5 bookings, wallet 0, 35 retries).</li>
</ul>
${box('Next: Lesson 7.5 — Locks & conditional updates', 'Isolation <i>detects</i> conflicts after they happen; Lesson 7.5 shows how to <i>avoid</i> them on hot rows with conditional UPDATEs, optimistic locking, and pessimistic locks.', 'lam')}`,
  },
]);
