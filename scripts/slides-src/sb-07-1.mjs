/**
 * sb-07-1 — Spring Boot · Chapter 7 · Lesson 7.1 "The N+1 problem: detect and fix" (slide EN, khuôn chuẩn PostgreSQL).
 * Nguồn: ngu-canh/bai-web.html (C7App profile e71 · Spring Boot 4.1.2 · Spring Data JPA 4.1.2 · Hibernate ORM 7.4.13.Final
 * · PostgreSQL 16.15 · Prisma 7.10.1 trên Node 22). Mọi output và số đo lấy trực tiếp từ bài web.
 */
import { lamDeck, java, yml, ts, term, bang, two, cot, box, icards, iconSvg, vsd, c } from './_sb-chung.mjs';

export const deck = {
  key: 'sb-07-1',
  code: 'SB 7.1',
  title: 'The N+1 problem: detect and fix',
  sub: 'JOIN FETCH · @EntityGraph · batching · DTO projections',
};

/* SVG 1: Ẩn dụ đời thường — ba kiểu thủ thư lấy 100 phiếu mượn + tên người mượn. */
const librarianSvg = () => `<svg viewBox="0 0 1110 285" width="1110" height="285" font-family="Arial">
  <defs>
    <marker id="sb71r" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#c0392b"/></marker>
    <marker id="sb71o" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#b85a2b"/></marker>
    <marker id="sb71g" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#2f7d4f"/></marker>
  </defs>
  <!-- Panel 1: Slow (no cache) -->
  <rect x="6" y="8" width="346" height="270" rx="14" fill="#fdf0ee" stroke="#c0392b" stroke-width="2.5"/>
  <text x="179" y="40" text-anchor="middle" font-size="21" font-weight="800" fill="#a52a1d">1. Slow (no cache)</text>
  <rect x="24" y="64" width="112" height="58" rx="8" fill="#fff" stroke="#c0392b" stroke-width="2"/>
  <text x="80" y="90" text-anchor="middle" font-size="17" font-weight="700" fill="#333">100 slips</text>
  <text x="80" y="111" text-anchor="middle" font-size="16" fill="#666">1 box</text>
  <rect x="222" y="64" width="112" height="58" rx="8" fill="#fff" stroke="#c0392b" stroke-width="2"/>
  <text x="278" y="90" text-anchor="middle" font-size="17" font-weight="700" fill="#333">Archive</text>
  <text x="278" y="111" text-anchor="middle" font-size="16" fill="#666">names</text>
  <line x1="140" y1="78" x2="216" y2="78" stroke="#c0392b" stroke-width="2.5" marker-end="url(#sb71r)"/>
  <line x1="140" y1="93" x2="216" y2="93" stroke="#c0392b" stroke-width="2.5" stroke-dasharray="5 4" marker-end="url(#sb71r)"/>
  <line x1="140" y1="108" x2="216" y2="108" stroke="#c0392b" stroke-width="2.5" stroke-dasharray="5 4" marker-end="url(#sb71r)"/>
  <text x="179" y="164" text-anchor="middle" font-size="24" font-weight="800" fill="#c0392b">1 + 200 trips</text>
  <text x="179" y="196" text-anchor="middle" font-size="17" fill="#555">Walks back on every slip</text>
  <text x="179" y="220" text-anchor="middle" font-size="17" fill="#555">even for repeat borrowers</text>
  <text x="179" y="258" text-anchor="middle" font-size="16" font-weight="700" fill="#a52a1d">Pure 1 + 2N (no L1 cache)</text>

  <!-- Panel 2: Smarter (L1 cache) -->
  <rect x="382" y="8" width="346" height="270" rx="14" fill="#fff7ef" stroke="#e08a1e" stroke-width="2.5"/>
  <text x="555" y="40" text-anchor="middle" font-size="21" font-weight="800" fill="#b85a2b">2. Smarter (memory)</text>
  <rect x="400" y="64" width="112" height="58" rx="8" fill="#fff" stroke="#e08a1e" stroke-width="2"/>
  <text x="456" y="90" text-anchor="middle" font-size="17" font-weight="700" fill="#333">100 slips</text>
  <text x="456" y="111" text-anchor="middle" font-size="16" fill="#666">+ memo</text>
  <rect x="598" y="64" width="112" height="58" rx="8" fill="#fff" stroke="#e08a1e" stroke-width="2"/>
  <text x="654" y="90" text-anchor="middle" font-size="17" font-weight="700" fill="#333">Archive</text>
  <text x="654" y="111" text-anchor="middle" font-size="16" fill="#666">distinct</text>
  <line x1="516" y1="84" x2="592" y2="84" stroke="#b85a2b" stroke-width="2.5" marker-end="url(#sb71o)"/>
  <line x1="516" y1="104" x2="592" y2="104" stroke="#b85a2b" stroke-width="2.5" stroke-dasharray="5 4" marker-end="url(#sb71o)"/>
  <text x="555" y="164" text-anchor="middle" font-size="23" font-weight="800" fill="#b85a2b">1 + 15 + 100 = 116</text>
  <text x="555" y="196" text-anchor="middle" font-size="17" fill="#555">Remembers repeat borrowers</text>
  <text x="555" y="220" text-anchor="middle" font-size="17" fill="#555">saves 85 walks, still walks 115×</text>
  <text x="555" y="258" text-anchor="middle" font-size="16" font-weight="700" fill="#9a4a12">Hibernate L1 cache (still N+1)</text>

  <!-- Panel 3: Best (JOIN / one list) -->
  <rect x="758" y="8" width="346" height="270" rx="14" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="931" y="40" text-anchor="middle" font-size="21" font-weight="800" fill="#1f6b40">3. Best (one list / JOIN)</text>
  <rect x="776" y="64" width="112" height="58" rx="8" fill="#fff" stroke="#2f7d4f" stroke-width="2"/>
  <text x="832" y="90" text-anchor="middle" font-size="17" font-weight="700" fill="#333">Slips +</text>
  <text x="832" y="111" text-anchor="middle" font-size="17" font-weight="700" fill="#333">names</text>
  <rect x="974" y="64" width="112" height="58" rx="8" fill="#fff" stroke="#2f7d4f" stroke-width="2"/>
  <text x="1030" y="90" text-anchor="middle" font-size="17" font-weight="700" fill="#333">Archive</text>
  <text x="1030" y="111" text-anchor="middle" font-size="16" fill="#666">once</text>
  <line x1="892" y1="93" x2="968" y2="93" stroke="#2f7d4f" stroke-width="4" marker-end="url(#sb71g)"/>
  <text x="931" y="164" text-anchor="middle" font-size="24" font-weight="800" fill="#1f6b40">1 trip total</text>
  <text x="931" y="196" text-anchor="middle" font-size="17" fill="#555">Copies each name right onto</text>
  <text x="931" y="220" text-anchor="middle" font-size="17" fill="#555">the slip in a single pass</text>
  <text x="931" y="258" text-anchor="middle" font-size="16" font-weight="700" fill="#1f6b40">JOIN FETCH · @EntityGraph · DTO</text>
</svg>`;

/* SVG 2: Persistence Context (L1 Cache) trong cách A — tại sao 116 thay vì 201. */
const l1CacheSvg = () => `<svg viewBox="0 0 1110 330" width="1110" height="330" font-family="Arial">
  <defs>
    <marker id="sb71b2" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#336791"/></marker>
    <marker id="sb71r2" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#c0392b"/></marker>
  </defs>
  <!-- Left: Loop over 100 bookings -->
  <rect x="6" y="16" width="286" height="298" rx="14" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <text x="149" y="50" text-anchor="middle" font-size="21" font-weight="800" fill="#245077">100 Booking rows</text>
  <text x="149" y="76" text-anchor="middle" font-size="16" fill="#555">Loaded by 1st SELECT</text>
  <rect x="24" y="96" width="250" height="44" rx="8" fill="#fff" stroke="#c9dbec" stroke-width="2"/>
  <text x="149" y="124" text-anchor="middle" font-size="16" font-family="Menlo,monospace" fill="#333">#2  lab=2   stu=2</text>
  <rect x="24" y="150" width="250" height="44" rx="8" fill="#fff" stroke="#c9dbec" stroke-width="2"/>
  <text x="149" y="178" text-anchor="middle" font-size="16" font-family="Menlo,monospace" fill="#333">#3  lab=3   stu=3</text>
  <rect x="24" y="204" width="250" height="44" rx="8" fill="#fff" stroke="#c9dbec" stroke-width="2"/>
  <text x="149" y="232" text-anchor="middle" font-size="16" font-family="Menlo,monospace" fill="#333">…   lab=2   stu=100</text>
  <text x="149" y="286" text-anchor="middle" font-size="17" font-weight="700" fill="#245077">getLab() &amp; getStudent()</text>

  <!-- Middle: L1 Cache -->
  <rect x="364" y="16" width="366" height="298" rx="14" fill="#fffaf5" stroke="#e08a1e" stroke-width="2.5"/>
  <text x="547" y="50" text-anchor="middle" font-size="21" font-weight="800" fill="#b85a2b">Persistence Context (L1)</text>
  <text x="547" y="76" text-anchor="middle" font-size="16" fill="#555">Identity map per transaction</text>

  <rect x="384" y="96" width="326" height="92" rx="10" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2"/>
  <text x="547" y="124" text-anchor="middle" font-size="19" font-weight="800" fill="#1f6b40">Lab proxies (100 calls)</text>
  <text x="547" y="150" text-anchor="middle" font-size="17" fill="#1f6b40">85 cache HITs (no SQL)</text>
  <text x="547" y="175" text-anchor="middle" font-size="17" font-weight="700" fill="#c0392b">15 distinct labs → 15 misses</text>

  <rect x="384" y="204" width="326" height="92" rx="10" fill="#fdf0ee" stroke="#c0392b" stroke-width="2"/>
  <text x="547" y="232" text-anchor="middle" font-size="19" font-weight="800" fill="#a52a1d">Student proxies (100 calls)</text>
  <text x="547" y="258" text-anchor="middle" font-size="17" fill="#666">0 cache HITs</text>
  <text x="547" y="283" text-anchor="middle" font-size="17" font-weight="700" fill="#c0392b">100 distinct → 100 misses</text>

  <!-- Right: PostgreSQL -->
  <rect x="802" y="16" width="302" height="298" rx="14" fill="#fdf0ee" stroke="#c0392b" stroke-width="2.5"/>
  <text x="953" y="50" text-anchor="middle" font-size="21" font-weight="800" fill="#a52a1d">PostgreSQL 16.15</text>
  <text x="953" y="76" text-anchor="middle" font-size="16" fill="#555">Statements executed</text>
  <text x="892" y="122" text-anchor="end" font-size="18" font-family="Menlo,monospace" fill="#333">1×</text>
  <text x="904" y="122" font-size="18" font-family="Menlo,monospace" fill="#333">bookings</text>
  <text x="892" y="162" text-anchor="end" font-size="18" font-family="Menlo,monospace" fill="#b85a2b" font-weight="700">15×</text>
  <text x="904" y="162" font-size="18" font-family="Menlo,monospace" fill="#b85a2b" font-weight="700">labs</text>
  <text x="892" y="202" text-anchor="end" font-size="18" font-family="Menlo,monospace" fill="#c0392b" font-weight="700">100×</text>
  <text x="904" y="202" font-size="18" font-family="Menlo,monospace" fill="#c0392b" font-weight="700">students</text>
  <line x1="824" y1="224" x2="1082" y2="224" stroke="#c0392b" stroke-width="2"/>
  <text x="953" y="260" text-anchor="middle" font-size="24" font-weight="800" fill="#c0392b">116 SQL total</text>
  <text x="953" y="290" text-anchor="middle" font-size="17" fill="#555">215 entities · 223 ms</text>

  <!-- Arrows -->
  <line x1="296" y1="142" x2="358" y2="142" stroke="#336791" stroke-width="3" marker-end="url(#sb71b2)"/>
  <line x1="296" y1="250" x2="358" y2="250" stroke="#336791" stroke-width="3" marker-end="url(#sb71b2)"/>
  <line x1="734" y1="142" x2="796" y2="142" stroke="#c0392b" stroke-width="3" marker-end="url(#sb71r2)"/>
  <text x="765" y="130" text-anchor="middle" font-size="16" font-weight="700" fill="#c0392b">15×</text>
  <line x1="734" y1="250" x2="796" y2="250" stroke="#c0392b" stroke-width="3" marker-end="url(#sb71r2)"/>
  <text x="765" y="238" text-anchor="middle" font-size="16" font-weight="700" fill="#c0392b">100×</text>
</svg>`;

/* SVG 3: Biểu đồ cột ngang so sánh số câu SQL (đúng tỉ lệ). */
const sqlBarsSvg = () => `<svg viewBox="0 0 1110 198" width="1110" height="198" font-family="Arial">
  <text x="0" y="22" font-size="18" font-weight="800" fill="#336791">SQL statements per page load (100 approved bookings) — to scale</text>
  <g font-size="18" font-weight="700">
    <text x="0" y="62" fill="#a52a1d">A · Naive LAZY</text>
    <rect x="215" y="42" width="680" height="28" rx="5" fill="#c0392b"/>
    <text x="907" y="62" fill="#a52a1d">116 SQL (223 ms)</text>

    <text x="0" y="102" fill="#b85a2b">Batch size = 16</text>
    <rect x="215" y="82" width="53" height="28" rx="5" fill="#e08a1e"/>
    <text x="280" y="102" fill="#555" font-weight="400">9 SQL (176 ms) — 12.9× fewer statements</text>

    <text x="0" y="142" fill="#245077">B/C · JOIN / Graph</text>
    <rect x="215" y="122" width="10" height="28" rx="3" fill="#336791"/>
    <text x="237" y="142" fill="#555" font-weight="400">1 SQL (37 ms / 33 ms) — 215 entities managed</text>

    <text x="0" y="182" fill="#1f6b40">D · DTO projection</text>
    <rect x="215" y="162" width="10" height="28" rx="3" fill="#2f7d4f"/>
    <text x="237" y="182" fill="#1f6b40">1 SQL (10 ms) — 0 entities, 22× faster</text>
  </g>
</svg>`;

/* SVG 4: Phân trang khi fetch collection — Hibernate cũ (HHH90003004) vs Hibernate 7.4.13. */
const pagingCompareSvg = () => `<svg viewBox="0 0 1110 196" width="1110" height="196" font-family="Arial">
  <defs>
    <marker id="sb71p1" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#c0392b"/></marker>
    <marker id="sb71p2" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#2f7d4f"/></marker>
  </defs>
  <!-- Left: Older Hibernate -->
  <rect x="6" y="4" width="538" height="188" rx="14" fill="#fdf0ee" stroke="#c0392b" stroke-width="2.5"/>
  <text x="275" y="34" text-anchor="middle" font-size="20" font-weight="800" fill="#a52a1d">Older Hibernate (classic trap)</text>
  <rect x="24" y="50" width="150" height="64" rx="8" fill="#fff" stroke="#c0392b" stroke-width="2"/>
  <text x="99" y="76" text-anchor="middle" font-size="16" font-weight="700" fill="#333">SQL JOIN</text>
  <text x="99" y="100" text-anchor="middle" font-size="16" fill="#c0392b">all 2,000 rows</text>
  <line x1="178" y1="82" x2="206" y2="82" stroke="#c0392b" stroke-width="2.5" marker-end="url(#sb71p1)"/>
  <rect x="212" y="50" width="144" height="64" rx="8" fill="#fff" stroke="#c0392b" stroke-width="2"/>
  <text x="284" y="76" text-anchor="middle" font-size="16" font-weight="700" fill="#333">JVM RAM</text>
  <text x="284" y="100" text-anchor="middle" font-size="16" fill="#c0392b">loads ALL</text>
  <line x1="360" y1="82" x2="388" y2="82" stroke="#c0392b" stroke-width="2.5" marker-end="url(#sb71p1)"/>
  <rect x="394" y="50" width="132" height="64" rx="8" fill="#fff" stroke="#c0392b" stroke-width="2"/>
  <text x="460" y="76" text-anchor="middle" font-size="16" font-weight="700" fill="#333">Slice 5</text>
  <text x="460" y="100" text-anchor="middle" font-size="16" fill="#666">in memory</text>
  <text x="275" y="146" text-anchor="middle" font-size="17" font-weight="700" fill="#a52a1d">WARN HHH90003004 — paging in memory</text>
  <text x="275" y="174" text-anchor="middle" font-size="16" fill="#555">Cannot put LIMIT 5 on joined rows directly</text>

  <!-- Right: Hibernate 7.4.13 -->
  <rect x="566" y="4" width="538" height="188" rx="14" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="835" y="34" text-anchor="middle" font-size="20" font-weight="800" fill="#1f6b40">Hibernate ORM 7.4.13 (measured)</text>
  <rect x="584" y="50" width="166" height="64" rx="8" fill="#fff" stroke="#2f7d4f" stroke-width="2"/>
  <text x="667" y="76" text-anchor="middle" font-size="16" font-weight="700" fill="#333">Subquery labs</text>
  <text x="667" y="100" text-anchor="middle" font-size="16" fill="#1f6b40">FETCH FIRST 5</text>
  <line x1="754" y1="82" x2="782" y2="82" stroke="#2f7d4f" stroke-width="2.5" marker-end="url(#sb71p2)"/>
  <rect x="788" y="50" width="144" height="64" rx="8" fill="#fff" stroke="#2f7d4f" stroke-width="2"/>
  <text x="860" y="76" text-anchor="middle" font-size="16" font-weight="700" fill="#333">JOIN bookings</text>
  <text x="860" y="100" text-anchor="middle" font-size="16" fill="#1f6b40">5 labs only</text>
  <line x1="936" y1="82" x2="964" y2="82" stroke="#2f7d4f" stroke-width="2.5" marker-end="url(#sb71p2)"/>
  <rect x="970" y="50" width="118" height="64" rx="8" fill="#fff" stroke="#2f7d4f" stroke-width="2"/>
  <text x="1029" y="76" text-anchor="middle" font-size="16" font-weight="700" fill="#1f6b40">1 SQL</text>
  <text x="1029" y="100" text-anchor="middle" font-size="16" fill="#555">75 ms</text>
  <text x="835" y="146" text-anchor="middle" font-size="17" font-weight="700" fill="#1f6b40">5 labs · 500 bookings · 505 entities</text>
  <text x="835" y="174" text-anchor="middle" font-size="16" fill="#555">Always inspect generated SQL on your version</text>
</svg>`;

/* SVG 5: Tích Descartes khi fetch hai bag (List) cùng lúc -> MultipleBagFetchException. */
const cartesianSvg = () => `<svg viewBox="0 0 1110 232" width="1110" height="232" font-family="Arial">
  <defs>
    <marker id="sb71c" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#b85a2b"/></marker>
  </defs>
  <rect x="6" y="64" width="170" height="104" rx="12" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <text x="91" y="108" text-anchor="middle" font-size="22" font-weight="800" fill="#245077">1 Lab</text>
  <text x="91" y="138" text-anchor="middle" font-size="17" fill="#555">id = 1</text>

  <line x1="180" y1="96" x2="254" y2="62" stroke="#b85a2b" stroke-width="3" marker-end="url(#sb71c)"/>
  <line x1="180" y1="136" x2="254" y2="170" stroke="#b85a2b" stroke-width="3" marker-end="url(#sb71c)"/>

  <rect x="260" y="16" width="270" height="86" rx="12" fill="#fff7ef" stroke="#e08a1e" stroke-width="2.5"/>
  <text x="395" y="50" text-anchor="middle" font-size="19" font-weight="800" fill="#b85a2b">List&lt;Booking&gt; bookings</text>
  <text x="395" y="80" text-anchor="middle" font-size="17" fill="#555">100 rows (unordered bag)</text>

  <rect x="260" y="128" width="270" height="86" rx="12" fill="#fff7ef" stroke="#e08a1e" stroke-width="2.5"/>
  <text x="395" y="162" text-anchor="middle" font-size="19" font-weight="800" fill="#b85a2b">List&lt;String&gt; rules</text>
  <text x="395" y="192" text-anchor="middle" font-size="17" fill="#555">2 rows (@ElementCollection)</text>

  <text x="580" y="126" text-anchor="middle" font-size="38" font-weight="800" fill="#c0392b">×</text>
  <line x1="536" y1="60" x2="624" y2="104" stroke="#c0392b" stroke-width="3"/>
  <line x1="536" y1="170" x2="624" y2="128" stroke="#c0392b" stroke-width="3"/>

  <rect x="632" y="16" width="472" height="198" rx="14" fill="#fdf0ee" stroke="#c0392b" stroke-width="3"/>
  <text x="868" y="54" text-anchor="middle" font-size="22" font-weight="800" fill="#a52a1d">Cartesian product = 200 rows / lab</text>
  <text x="868" y="88" text-anchor="middle" font-size="17" fill="#333">100 bookings × 2 rules = every row duplicated</text>
  <text x="868" y="122" text-anchor="middle" font-size="17" fill="#555">A bag allows duplicates, so Hibernate cannot tell</text>
  <text x="868" y="148" text-anchor="middle" font-size="17" fill="#555">which duplicates are real vs caused by the JOIN</text>
  <rect x="656" y="166" width="424" height="34" rx="8" fill="#c0392b"/>
  <text x="868" y="189" text-anchor="middle" font-size="17" font-weight="800" fill="#fff">Refuses at query creation — 0 SQL sent</text>
</svg>`;

/* SVG 6: Góc hacker — OWASP API4:2023 làm cạn connection pool bằng N+1 + size lớn. */
const hackerAttackSvg = () => `<svg viewBox="0 0 1110 246" width="1110" height="246" font-family="Arial">
  <defs>
    <marker id="sb71h" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#c0392b"/></marker>
  </defs>
  <rect x="6" y="10" width="242" height="112" rx="12" fill="#fdf0ee" stroke="#c0392b" stroke-width="2.5"/>
  <text x="127" y="44" text-anchor="middle" font-size="20" font-weight="800" fill="#a52a1d">1. Uncapped page</text>
  <text x="127" y="76" text-anchor="middle" font-size="16" font-family="Menlo,monospace" fill="#333">?size=100000</text>
  <text x="127" y="104" text-anchor="middle" font-size="16" fill="#555">10 parallel requests</text>

  <line x1="252" y1="66" x2="290" y2="66" stroke="#c0392b" stroke-width="3.5" marker-end="url(#sb71h)"/>

  <rect x="296" y="10" width="242" height="112" rx="12" fill="#fff7ef" stroke="#e08a1e" stroke-width="2.5"/>
  <text x="417" y="44" text-anchor="middle" font-size="20" font-weight="800" fill="#b85a2b">2. N+1 explosion</text>
  <text x="417" y="76" text-anchor="middle" font-size="18" font-weight="700" fill="#c0392b">10,000+ SQL / req</text>
  <text x="417" y="104" text-anchor="middle" font-size="16" fill="#555">1 RTT per distinct parent</text>

  <line x1="542" y1="66" x2="580" y2="66" stroke="#c0392b" stroke-width="3.5" marker-end="url(#sb71h)"/>

  <rect x="586" y="10" width="242" height="112" rx="12" fill="#fdf0ee" stroke="#c0392b" stroke-width="2.5"/>
  <text x="707" y="44" text-anchor="middle" font-size="20" font-weight="800" fill="#a52a1d">3. Pool pinned</text>
  <text x="707" y="76" text-anchor="middle" font-size="18" font-weight="700" fill="#c0392b">10 / 10 conns busy</text>
  <text x="707" y="104" text-anchor="middle" font-size="16" fill="#555">Held for entire query loop</text>

  <line x1="832" y1="66" x2="870" y2="66" stroke="#c0392b" stroke-width="3.5" marker-end="url(#sb71h)"/>

  <rect x="876" y="10" width="228" height="112" rx="12" fill="#262626" stroke="#c0392b" stroke-width="2.5"/>
  <text x="990" y="44" text-anchor="middle" font-size="20" font-weight="800" fill="#ff7b72">4. Outage</text>
  <text x="990" y="76" text-anchor="middle" font-size="18" font-weight="700" fill="#fff">All users blocked</text>
  <text x="990" y="104" text-anchor="middle" font-size="16" fill="#ccc">Pool timeout / 503</text>

  <!-- Connection pool bar (10 slots all red, cleanly below heading) -->
  <text x="6" y="156" font-size="18" font-weight="800" fill="#404040">Hikari connection pool (10 slots — Lesson 6.5): every slot occupied</text>
  ${Array.from({ length: 10 }, (_, i) => `<rect x="${6 + i * 110}" y="170" width="100" height="34" rx="6" fill="#c0392b"/><text x="${56 + i * 110}" y="193" text-anchor="middle" font-size="16" font-weight="700" fill="#fff">conn #${i + 1}</text>`).join('')}
  <text x="555" y="232" text-anchor="middle" font-size="17" font-weight="700" fill="#a52a1d">Zero connections left for normal users until slow N+1 loops finish</text>
</svg>`;

/* SVG 7: Cây quyết định chọn cách sửa N+1 phù hợp cho từng màn hình. */
const pickFixSvg = () => `<svg viewBox="0 0 1110 278" width="1110" height="278" font-family="Arial">
  <defs>
    <marker id="sb71d" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#b85a2b"/></marker>
  </defs>
  <rect x="6" y="92" width="228" height="92" rx="12" fill="#fffaf5" stroke="#b85a2b" stroke-width="3"/>
  <text x="120" y="131" text-anchor="middle" font-size="21" font-weight="800" fill="#b85a2b">Which fix for</text>
  <text x="120" y="160" text-anchor="middle" font-size="21" font-weight="800" fill="#b85a2b">this screen?</text>

  <path d="M236,112 L302,38" stroke="#b85a2b" stroke-width="3" marker-end="url(#sb71d)"/>
  <path d="M236,128 L302,104" stroke="#b85a2b" stroke-width="3" marker-end="url(#sb71d)"/>
  <path d="M236,148 L302,174" stroke="#b85a2b" stroke-width="3" marker-end="url(#sb71d)"/>
  <path d="M236,166 L302,240" stroke="#b85a2b" stroke-width="3" marker-end="url(#sb71d)"/>

  <rect x="308" y="8" width="350" height="58" rx="10" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="483" y="34" text-anchor="middle" font-size="20" font-weight="800" fill="#1f6b40">DTO projection</text>
  <text x="483" y="56" text-anchor="middle" font-size="16" fill="#555">1 SQL · 0 entities · 10 ms</text>
  <text x="684" y="34" font-size="18" font-weight="800" fill="#1f6b40">Read-only list pages</text>
  <text x="684" y="56" font-size="16" fill="#555">Default choice — no dirty checking</text>

  <rect x="308" y="76" width="350" height="58" rx="10" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <text x="483" y="102" text-anchor="middle" font-size="20" font-weight="800" fill="#245077">JOIN FETCH / @EntityGraph</text>
  <text x="483" y="124" text-anchor="middle" font-size="16" fill="#555">1 SQL · managed entities · 33–37 ms</text>
  <text x="684" y="102" font-size="18" font-weight="800" fill="#245077">Need to edit entities</text>
  <text x="684" y="124" font-size="16" fill="#555">INNER (join fetch) vs LEFT (graph)</text>

  <rect x="308" y="144" width="350" height="58" rx="10" fill="#fff7ef" stroke="#e08a1e" stroke-width="2.5"/>
  <text x="483" y="170" text-anchor="middle" font-size="20" font-weight="800" fill="#b85a2b">2 queries in 1 transaction</text>
  <text x="483" y="192" text-anchor="middle" font-size="16" fill="#555">page IDs first · 1 bag per query</text>
  <text x="684" y="170" font-size="18" font-weight="800" fill="#b85a2b">Collection paging or 2 bags</text>
  <text x="684" y="192" font-size="16" fill="#555">Portable &amp; avoids Cartesian product</text>

  <rect x="308" y="212" width="350" height="58" rx="10" fill="#fdf0ee" stroke="#c0392b" stroke-width="2.5"/>
  <text x="483" y="238" text-anchor="middle" font-size="20" font-weight="800" fill="#a52a1d">default_batch_fetch_size</text>
  <text x="483" y="260" text-anchor="middle" font-size="16" fill="#555">id = any (?) chunks · 9 SQL</text>
  <text x="684" y="238" font-size="18" font-weight="800" fill="#a52a1d">Code you cannot rewrite</text>
  <text x="684" y="260" font-size="16" fill="#555">Global safety net, not a final design</text>
</svg>`;

export const slides = lamDeck({ chuong: 'Chapter 7 — JPA in depth', bai: '7.1' }, [
  /* 1. Cover */
  {
    cover: true,
    t: 'The N+1 problem:<br>detect and fix',
    sub: 'From 116 SQL statements down to 1 —<br>JOIN FETCH, @EntityGraph, batching &amp; DTOs.',
  },

  /* 2. Learning goals */
  {
    t: 'What you will get from this lesson',
    to: true,
    giua: true,
    body: `
<ul>
<li>Why one repository call fires <b>116 SQL</b> — and how L1 cache hides it</li>
<li>Four fixes measured: <b>JOIN FETCH</b>, <b>@EntityGraph</b>, <b>DTO</b>, <b>batching</b></li>
<li>Two collection traps: <b>paging a fetch</b> (7.4 vs old) &amp; <b>two bags</b></li>
<li><b>Detecting N+1</b> in dev, CI, prod — plus the <b>OWASP API4:2023</b> risk</li>
<li><b>Hibernate vs Prisma</b> (Node.js) measured on the exact same tables</li>
</ul>
${box('Measured on real PostgreSQL', 'Spring Boot 4.1.2 · Hibernate ORM 7.4.13.Final · PostgreSQL 16.15 (20 labs, 200 students, 2,000 bookings) · Prisma 7.10.1 on Node 22.', 'lam')}`,
  },

  /* 3. Everyday analogy */
  {
    t: 'Everyday example first: the librarian’s walk',
    body: `
${librarianSvg()}
<p style="font-size:22px;margin:0">Asked for <b>100 borrowing slips + borrower names</b>, the slow librarian fetches the box of slips, then walks to the archive once per slip. The <b>N+1 problem is the walking</b>.</p>
${two(
  box('Why we count 116, not 201', 'A smarter librarian remembers repeat borrowers — that is Hibernate’s <b>first-level cache</b>.', 'lam'),
  box('The real fix', 'Ask the archive for all needed names in <b>one trip</b> — or put each name onto the slip with a SQL <b>JOIN</b>.', 'xanh'),
)}`,
  },

  /* 4. Mapping & measurement harness */
  {
    t: 'The entity mapping & measurement harness',
    body: two(
      cot(
        `<div class="tcap" style="font-size:18px">Booking entity — both relations explicitly LAZY</div>`,
        java(`@Entity @Table(name = "bookings")
public class Booking {
  @Id @GeneratedValue(strategy = IDENTITY)
  private Long id;
  @ManyToOne(fetch = FetchType.LAZY)
  @JoinColumn(name = "lab_id")
  private Lab lab;
  @ManyToOne(fetch = FetchType.LAZY)
  @JoinColumn(name = "student_id")
  private Student student;
  private String status; // + startAt, endAt
}`, { sm: true, hl: [5, 8] }),
        box('Dataset (schema7.sql)', '<b>20</b> labs · <b>200</b> students · <b>2,000</b> bookings (3 in 4 <code class="i">APPROVED</code>). Recall Lesson 6.3: <code class="i">@ManyToOne</code> defaults to EAGER unless set LAZY.', 'lam'),
      ),
      cot(
        `<div class="tcap" style="font-size:18px">Measured inside 1 transaction per run</div>`,
        java(`st.clear(); DemSql.xoa();
long t0 = System.nanoTime();
String kq = tx.execute(s -> viec.get());
long ms = (System.nanoTime() - t0) / 1_000_000;
DemSql.in(); // groups identical SQL as N×
// Prints st.getPrepareStatementCount(),
//        st.getEntityLoadCount(), ms`, { sm: true, hl: [1, 5] }),
        box('Two instruments', '<b>Hibernate Statistics</b> counts prepared statements &amp; loaded entities; <b>StatementInspector</b> records every SQL string and groups repeats as <code class="i">N×</code>.', 'xanh'),
        box('The screen we build', '<b>“100 approved bookings: lab code / student code”</b> — e.g. <code class="i">LAB-02/SE180002</code>.', ''),
      ),
    ),
  },

  /* 5. Approach A: Naive N+1 */
  {
    t: 'Approach A: one innocent call → 116 SQL statements',
    body: `
${java(`// Repository: List<Booking> findTop100ByStatusOrderByIdAsc(String status);
bookings.findTop100ByStatusOrderByIdAsc("APPROVED").stream()
    .map(b -> b.getLab().getCode() + "/" + b.getStudent().getStudentCode())
    .toList();`, { sm: true, hl: [3] })}
${term(`=== A. findTop100… rồi chạm b.getLab() + b.getStudent() từng dòng
     1× select b1_0.id,b1_0.end_at,b1_0.lab_id,… from bookings b1_0 where b1_0.status=? …
    15× select l1_0.id,l1_0.capacity,l1_0.code,l1_0.name from labs l1_0 where l1_0.id=?
   100× select s1_0.id,s1_0.email,s1_0.student_code from students s1_0 where s1_0.id=?
  kết quả: 100 dòng, đầu tiên [LAB-02/SE180002, LAB-03/SE180003, LAB-04/SE180004]
  Statistics: 116 câu SQL · 215 entity nạp · 223 ms`, { sm: true, hl: [3, 4, 6] })}
${two(
  box('1 + 15 + 100 = 116 statements', '1 query for bookings, <b>15</b> for distinct labs, <b>100</b> for distinct students. Every loop iteration can silently hit PostgreSQL.', 'do2'),
  box('Across a real network', 'Local RTT is &lt;1 ms. At just <b>1 ms/RTT</b> over a network, 115 extra queries add <b>&gt;115 ms</b> per page view before PostgreSQL does any work.', ''),
)}`,
  },

  /* 6. L1 Cache shapes N+1 */
  {
    t: 'Why 116, not 201? Hibernate’s L1 cache hides N+1',
    body: `
${l1CacheSvg()}
${box('The production trap', '<b>N = number of distinct parents</b>, not rows. In a test database with 3 labs and 5 students, N+1 fires 9 tiny queries and looks instant — then explodes to 116+ statements on real production data.', 'do2')}`,
  },

  /* 7. Fixes B & C: JOIN FETCH & @EntityGraph */
  {
    t: 'Fixes B & C: JOIN FETCH and @EntityGraph',
    body: two(
      cot(
        `<div class="tcap" style="font-size:18px">B · JPQL JOIN FETCH (inner join)</div>`,
        java(`@Query("""
  select b from Booking b
  join fetch b.lab join fetch b.student
  where b.status = :st
  order by b.id limit 100""")
List<Booking> joinFetch(String st);`, { sm: true, hl: [3] }),
        term(`1× select b1_0.id,…,l1_0.code,…,s1_0.student_code
   from bookings b1_0 join labs l1_0 …
   join students s1_0 …
Statistics: 1 câu SQL · 215 entity nạp · 37 ms`, { sm: true, hl: [4], title: 'B · JPQL join fetch' }),
        box('INNER JOIN', '1 statement, <b>37 ms</b>, same 215 managed entities. Drops bookings whose <code class="i">lab</code> is null.', 'lam'),
      ),
      cot(
        `<div class="tcap" style="font-size:18px">C · @EntityGraph (left join)</div>`,
        java(`@EntityGraph(
  attributePaths = {"lab", "student"})
@Query("""
  select b from Booking b where b.status = :st
  order by b.id limit 100""")
List<Booking> voiGraph(String st);`, { sm: true, hl: [1, 2] }),
        term(`1× select b1_0.id,…,l1_0.code,…,s1_0.student_code
   from bookings b1_0 left join labs l1_0 …
   left join students s1_0 …
Statistics: 1 câu SQL · 215 entity nạp · 33 ms`, { sm: true, hl: [4], title: 'C · @EntityGraph' }),
        box('LEFT JOIN', '1 statement, <b>33 ms</b>, keeps bookings with null <code class="i">lab</code>. Keeps query text unchanged.', 'xanh'),
      ),
    ),
  },

  /* 8. Fix D: DTO projection */
  {
    t: 'Fix D: DTO projection — 1 SQL, 0 entities, 10 ms',
    body: `
${java(`// public record BookingRow(Long id, String labCode, String studentCode) {}
@Query("""
    select new com.cuongthai.c7.mo.BookingRow(b.id, l.code, s.studentCode)
    from Booking b join b.lab l join b.student s
    where b.status = :st order by b.id limit 100""")
List<BookingRow> dto(String st);`, { sm: true, hl: [3] })}
${term(`=== D. DTO projection (record BookingRow)
     1× select b1_0.id,l1_0.code,s1_0.student_code from bookings b1_0 join labs l1_0 … join students …
  kết quả: 100 dòng, đầu tiên [LAB-02/SE180002, LAB-03/SE180003, LAB-04/SE180004]
  Statistics: 1 câu SQL · 0 entity nạp · 10 ms`, { sm: true, hl: [2, 4] })}
${two(
  box('Why it is the cheapest', 'Fetches only <b>3 columns</b> and loads <b>0 entities</b> into the persistence context — no hydration, no snapshots, no dirty checking at commit.', 'xanh'),
  box('When NOT to use DTOs', 'DTOs are read-only. If you need to edit fields and let Hibernate flush updates, fetch entities with <code class="i">JOIN FETCH</code> or <code class="i">@EntityGraph</code>.', 'lam'),
)}`,
  },

  /* 9. Batch fetching */
  {
    t: 'Batch fetching: when you cannot change the query',
    body: `
${two(
  yml(`spring:
  jpa:
    properties:
      hibernate.default_batch_fetch_size: 16`, { sm: true, hl: [4] }),
  cot(
    java(`@Entity
@BatchSize(size = 16)
public class Student { … }`, { sm: true, hl: [2] }),
    `<p style="font-size:19px;margin:0;color:#555">Rerun Approach <b>A</b> with <b>zero code changes</b> — proxies load in chunks of 16:</p>`,
  ),
)}
${term(`=== A. findTop100… rồi chạm b.getLab() + b.getStudent() từng dòng
     1× select b1_0.id,b1_0.end_at,b1_0.lab_id,… from bookings b1_0 where b1_0.status=? …
     1× select l1_0.id,l1_0.capacity,l1_0.code,l1_0.name from labs l1_0 where l1_0.id = any (?)
     7× select s1_0.id,s1_0.email,s1_0.student_code from students s1_0 where s1_0.id = any (?)
  kết quả: 100 dòng, đầu tiên [LAB-02/SE180002, LAB-03/SE180003, LAB-04/SE180004]
  Statistics: 9 câu SQL · 215 entity nạp · 176 ms`, { sm: true, hl: [3, 4, 6], title: 'terminal · default_batch_fetch_size=16' })}
${box('A mitigation, not a design', 'Drops 116 → <b>9 SQL</b>: 1 bookings + 1 array query for all 15 labs (<code class="i">id = any (?)</code>) + 7 chunks of 16 for 100 students. Great global safety net, but statement count still grows with data.', '')}`,
  },

  /* 10. All five Hibernate approaches compared */
  {
    t: 'All five Hibernate approaches side by side',
    body: `
${bang(
  ['Approach', 'SQL', 'Entities', 'Time (local)', 'Best for'],
  [
    ['A · Naive LAZY', '<span class="do">116</span>', '215', '223 ms', 'Bug — hides in dev, explodes in prod'],
    ['Batch size = 16', '9', '215', '176 ms', 'Global safety net for callers you don’t own'],
    ['B · JOIN FETCH', '<span class="xanh">1</span> (inner)', '215', '37 ms', 'Edit entities; required relations'],
    ['C · @EntityGraph', '<span class="xanh">1</span> (left)', '215', '33 ms', 'Edit entities; keep query text clean'],
    ['D · DTO projection', '<span class="xanh">1</span> (3 cols)', '<span class="xanh">0</span>', '<span class="xanh">10 ms</span>', 'Read-only lists — cheapest default'],
  ],
  { crit: true, co: 19, hl: [4] },
)}
${sqlBarsSvg()}`,
  },

  /* 11. Paging a fetched collection: Hibernate 7.4 vs trap */
  {
    t: 'Paging a fetched collection: Hibernate 7.4 vs the trap',
    body: `
<p style="font-size:20px;margin:0">Reversed screen: <b>“5 labs per page + bookings”</b> — ${c('select l from Lab l join fetch l.bookings')} + ${c('Pageable')}</p>
${pagingCompareSvg()}
${term(`=== F. join fetch l.bookings + phân trang (trang 0, 5 phòng)
     1× select l1_0.id,b1_0.lab_id,… from (select l1_0.id,… from labs l1_0 where exists(…)
        order by l1_0.id offset ? rows fetch first ? rows only) l1_0 join bookings b1_0 …
  kết quả: 5 phòng, tổng 500 lượt đặt  ·  Statistics: 1 câu SQL · 505 entity nạp · 75 ms`, { sm: true, hl: [3, 4] })}
${box('Measure on your version', 'Tutorials warn about <code class="i">HHH90003004</code> (in-memory paging). Hibernate 7.4.13 pushes paging into a <b>subquery</b> on <code class="i">labs</code> — verify your SQL before rewriting.', 'lam')}`,
  },

  /* 12. Portable fix: page IDs first, then fetch */
  {
    t: 'Portable fix: page IDs first, then fetch by ID (G)',
    body: `
${java(`// Step 1: page ONLY the parent IDs in SQL
@Query("select l.id from Lab l order by l.id")
List<Long> idTrang(Pageable p);

// Step 2: fetch full entities + bookings for those 5 IDs
@Query("select distinct l from Lab l join fetch l.bookings where l.id in :ids order by l.id")
List<Lab> fetchTheoId(List<Long> ids);`, { sm: true, hl: [2, 6] })}
${term(`=== G. Sửa F: phân trang trên id, rồi fetch theo id
     1× select l1_0.id from labs l1_0 order by l1_0.id fetch first ? rows only
     1× select distinct l1_0.id,b1_0.lab_id,… from labs l1_0 join bookings b1_0 on l1_0.id=b1_0.lab_id w…
  kết quả: 5 phòng [1, 2, 3, 4, 5], tổng 500 lượt đặt
  Statistics: 2 câu SQL · 505 entity nạp · 41 ms`, { sm: true, hl: [2, 5] })}
${two(
  box('Works on every version', 'Identical behavior on Hibernate 5, 6, and 7: fixed <b>2 SQL</b> statements, <b>41 ms</b>, zero risk of in-memory paging.', 'xanh'),
  box('When to choose G over F', 'Whenever your project must stay portable across Hibernate versions, or when complex filters prevent subquery pushdown.', 'lam'),
)}`,
  },

  /* 13. Two lists in one fetch: MultipleBagFetchException */
  {
    t: 'Two lists in one fetch: MultipleBagFetchException',
    body: `
${cartesianSvg()}
${java(`em.createQuery("select l from Lab l join fetch l.bookings join fetch l.rules", Lab.class)
  .getResultList();`, { sm: true, hl: [1] })}
${term(`=== H. join fetch HAI túi (bookings + rules) trong một câu
  kết quả: LỖI IllegalArgumentException ← MultipleBagFetchException:
  cannot simultaneously fetch multiple bags: […Lab.bookings, …Lab.rules]
  Statistics: 0 câu SQL · 0 entity nạp · 5 ms`, { sm: true, hl: [2, 3] })}`,
  },

  /* 14. Fixing multiple bags: split queries */
  {
    t: 'Fixing multiple bags: split queries, don’t just use Set',
    body: `
${vsd(
  `<p style="font-size:19px;margin:0">Change ${c('List')} to ${c('Set')} blindly</p><p style="font-size:18px;margin:6px 0 0">Silences the exception, <b>NOT</b> the Cartesian product! Still transfers <b>100 × 2 = 200</b> rows/lab (or 100 × 50 = 5,000).</p>`,
  `<p style="font-size:19px;margin:0">Two queries in the <b>same transaction</b></p><p style="font-size:18px;margin:6px 0 0">Fetch one collection per query. The <b>persistence context</b> stitches both onto the same ${c('Lab')} instances.</p>`,
  '✗ Wrong: hide the symptom',
  '✓ Right: one bag per query (H2)',
)}
${java(`List<Lab> ds = em.createQuery("select distinct l from Lab l join fetch l.bookings where l.id <= 5",
    Lab.class).getResultList();
em.createQuery("select distinct l from Lab l join fetch l.rules where l in :ds",
    Lab.class).setParameter("ds", ds).getResultList();`, { sm: true, hl: [1, 3] })}
${term(`=== H2. Sửa: hai câu trong cùng giao dịch, mỗi câu fetch một túi
     1× select distinct l1_0.id,b1_0.lab_id,… from labs l1_0 join bookings b1_0 …
     1× select distinct l1_0.id,…,r1_0.rule from labs l1_0 join lab_rules … where l1_0.id in (?,?,?,?,?)
  kết quả: 5 phòng, 100 lượt + [Tắt máy khi về, Không mang đồ ăn] ở phòng đầu
  Statistics: 2 câu SQL · 505 entity nạp · 26 ms`, { sm: true, hl: [5] })}`,
  },

  /* 15. Detect N+1 before your users do */
  {
    t: 'Detect N+1 before your users do',
    giua: true,
    body: `
${icards([
  [
    iconSvg('<circle cx="11" cy="11" r="7"/><path d="M21 21l-4.35-4.35"/>', '#336791'),
    '1. Development',
    `Enable ${c('org.hibernate.SQL')} at debug to spot repeats, or turn on ${c('generate_statistics')} and check JDBC statement counts per session.`,
  ],
  [
    iconSvg('<path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/><path d="M9 12l2 2 4-4"/>', '#2f7d4f'),
    '2. Automated tests',
    `Assert prepared-statement counts via ${c('Statistics')} (Chapter 11). A screen that suddenly needs <b>116</b> statements fails CI immediately.`,
  ],
  [
    iconSvg('<polyline points="22 12 18 12 15 21 9 3 6 12 2 12"/>', '#e08a1e'),
    '3. Production',
    `Slow page + low DB CPU + thousands of identical tiny queries with huge ${c('calls')} in ${c('pg_stat_statements')} (Chapter 16) is almost always N+1.`,
  ],
], 3, { fs: 19 })}
${two(
  yml(`logging:
  level.org.hibernate.SQL: debug
spring.jpa.properties.hibernate:
  generate_statistics: true`, { sm: true }),
  box('Code review & test rule', 'Any loop touching <code class="i">entity.getX()</code> on a lazy relation is suspect; every list endpoint must declare its SQL count and assert <code class="i">st.getPrepareStatementCount()</code> in tests.', 'lam'),
)}`,
  },

  /* 16. Hacker corner: OWASP API4:2023 */
  {
    t: 'Hacker corner: N+1 turns page size into a weapon',
    body: `
${hackerAttackSvg()}
${two(
  box('OWASP API4:2023 — Unrestricted Resource Consumption', 'Combine N+1 with an endpoint that accepts any <code class="i">size</code>: one request becomes tens of thousands of statements and holds a pooled connection the whole time. Recall Lesson 6.5: <b>10 slow transactions</b> exhaust a 10-connection pool.', 'do2'),
  box('Three defences', '1) <b>Cap page size</b> on the server (<code class="i">Math.min(size, 50)</code>, Lab 6)<br>2) <b>Constant-query fetch</b> (JOIN FETCH / EntityGraph / DTO)<br>3) Set a DB <code class="i">statement_timeout</code> for API roles', 'xanh'),
)}`,
  },

  /* 17. Compared with Node.js (Prisma) */
  {
    t: 'Compared with Node.js (Prisma 7.10.1)',
    body: `
${bang(
  ['Prisma 7.10.1 (same tables)', 'SQL', 'Time', 'What happens under the hood'],
  [
    ['P1 · for + await findUnique', '<span class="do">201</span>', '230 ms', 'No L1 cache ⇒ pure 1 + 2N (1 + 100 labs + 100 students)'],
    ['P2 · Promise.all(findUnique…)', '<span class="xanh">3</span>', '46 ms', 'Built-in dataloader batches same-tick calls into IN ($1,…)'],
    ['P3 · include: { lab, student }', '<span class="xanh">3</span>', '<span class="xanh">13 ms</span>', 'Deliberately 1 IN (…) query per relation, not a SQL JOIN'],
  ],
  { crit: true, co: 19, hl: [2] },
)}
${term(`=== P3. include: { lab: true, student: true }
     1× SELECT "public"."bookings"."id", "public"."bookings"."lab_id", … FROM "public"."bookings" …
     1× SELECT … FROM "public"."students" WHERE "public"."students"."id" IN ($1,$2,$3,…)
     1× SELECT … FROM "public"."labs" WHERE "public"."labs"."id" IN ($1,$2,$3,…)
  kết quả: 100 dòng, đầu tiên ["LAB-02/SE180002","LAB-03/SE180003","LAB-04/SE180004"] · 3 câu · 13 ms`, { sm: true, hl: [3, 4, 5], title: 'terminal · Node 22 · Prisma 7.10.1' })}
${two(
  ts(`prisma.booking.findMany({
  where: { status: "APPROVED" },
  orderBy: { id: "asc" }, take: 100,
  include: { lab: true, student: true },
}); // 3 SQL (bookings + 2× IN) · 13 ms`, { sm: true, hl: [4] }),
  box('Interview phrasing', '“<b>Hibernate</b> solves N+1 with SQL joins or batch fetching; <b>Prisma</b> loads relations with one extra <code class="i">IN (…)</code> query per relation.”', 'lam'),
)}`,
  },

  /* 18. Practice exercise & solution */
  {
    t: 'Practice: 50 newest PENDING bookings of LAB-05',
    body: `
<p style="font-size:20px;margin:0">Task: load <b>50 newest PENDING bookings</b> of ${c('LAB-05')} with student code &amp; lab name in constant SQL.</p>
${java(`public record PendingRow(Long id, String studentCode, String labName, LocalDateTime startAt) {}
@Query("""
    select new com.cuongthai.c7.mo.PendingRow(b.id, s.studentCode, l.name, b.startAt)
    from Booking b join b.lab l join b.student s
    where l.code = :code and b.status = 'PENDING'
    order by b.startAt desc, b.id desc limit 50""")
List<PendingRow> pendingOfLab(String code);`, { sm: true, hl: [3] })}
${term(`=== Thực hành 7.1 — ngây thơ
     1× bookings …  |  10× students where id=?  |  1× labs where id=?
  Statistics: 12 câu SQL · 61 entity nạp · 194 ms
=== Thực hành 7.1 — lời giải
     1× select b1_0.id,s1_0.student_code,l1_0.name,b1_0.start_at from bookings b1_0 join …
  Statistics: 1 câu SQL · 0 entity nạp · 29 ms`, { sm: true, hl: [3, 6] })}
${box('Why DTO wins here', 'Naive fired <b>12 SQL</b> (1 + 10 distinct students + 1 lab). DTO runs <b>1 SQL · 0 entities · 29 ms</b> — lab name repeats on all 50 rows so Postgres reads that lab row once. Use <code class="i">join fetch</code> only if you must modify entities.', 'xanh')}`,
  },

  /* 19. Check yourself */
  {
    t: 'Check yourself — interview questions',
    to: true,
    giua: true,
    body: `
<ol>
<li>Why did Approach A fire <b>116</b> statements for 100 bookings instead of <b>201</b>?</li>
<li>How does <b>Hibernate 7.4</b> handle ${c('JOIN FETCH')} + ${c('Pageable')} on a collection, and what is the portable fix?</li>
<li>Why does fetching two ${c('List')} bags fail, and why is switching to ${c('Set')} a trap?</li>
</ol>
${box('Answers', '1) 1 bookings + 15 distinct labs + 100 distinct students — L1 cache saved 85 repeat lab lookups. 2) 7.4 rewrites to a subquery (older versions paged in RAM, <code class="i">HHH90003004</code>); portable fix: page IDs, then fetch by IDs. 3) Two bags create a Cartesian product; <code class="i">Set</code> only hides the error — run 1 query per bag in 1 transaction.', 'xanh')}`,
  },

  /* 20. Summary & decision guide */
  {
    t: 'Summary & choosing the right fix',
    body: `
${pickFixSvg()}
${two(
  box('Key numbers to remember', '• Naive LAZY: <b>116 SQL</b> (223 ms) → Batch 16: <b>9 SQL</b> → JOIN/Graph: <b>1 SQL</b> → DTO: <b>1 SQL · 0 entities · 10 ms</b><br>• Prisma: naive loop <b>201</b> → <code class="i">include</code> / <code class="i">Promise.all</code> <b>3 SQL</b>', 'lam'),
  box('Practice & Go deeper', 'Run the <b>LAB-05</b> exercise in C7App · Read Hibernate ORM 7 Fetching Guide, Spring Data JPA <code class="i">@EntityGraph</code> &amp; OWASP API4:2023 · <b>cuongthai.com/courses/spring-boot</b>', 'xanh'),
)}`,
  },
]);
