/**
 * sb-06-1 — Spring Boot · Chapter 6 · Lesson 6.1 "Entities and repositories" (slide EN, kiểu FU).
 * Nguồn: ngu-canh/bai-web.html (Spring Boot 4.1.2, Spring Data JPA 4.1.2, Hibernate ORM 7.4.13.Final,
 * Java 21, PostgreSQL 16.15; Prisma 7.10.1 trên Node 22).
 */
import {
  lamDeck, java, sql, term, runJava, bang, two, cot, box, steps, icards, iconSvg, layers, flow, kw, vsd, c,
} from './_sb-chung.mjs';

export const deck = {
  key: 'sb-06-1',
  code: 'SB 6.1',
  title: 'Entities and repositories',
  sub: 'JPA · Hibernate 7.4 · Spring Data JPA 4.1 · ddl-auto · ID strategies',
};

/* SVG #1 — Everyday analogy: Alpha building records office. */
const recordsOfficeSvg = () => `<svg viewBox="0 0 1110 246" width="1110" height="246" font-family="Arial">
  <defs>
    <marker id="arO" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto">
      <path d="M0,0 L10,5 L0,10 z" fill="#b85a2b"/>
    </marker>
    <marker id="arO2" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto">
      <path d="M0,0 L10,5 L0,10 z" fill="#2f7d4f"/>
    </marker>
  </defs>
  <rect x="10" y="18" width="276" height="176" rx="14" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <text x="148" y="62" text-anchor="middle" font-size="38">🧑‍💻</text>
  <text x="148" y="102" text-anchor="middle" font-size="21" font-weight="800" fill="#245077">Your Service</text>
  <text x="148" y="132" text-anchor="middle" font-size="16" fill="#555">fills in a request slip:</text>
  <text x="148" y="160" text-anchor="middle" font-size="16" font-weight="700" fill="#336791" font-family="Menlo,monospace">"lab NET-02"</text>

  <line x1="290" y1="80" x2="386" y2="80" stroke="#b85a2b" stroke-width="3" marker-end="url(#arO)"/>
  <text x="338" y="68" text-anchor="middle" font-size="16" font-weight="700" fill="#b85a2b">slip</text>
  <line x1="386" y1="138" x2="290" y2="138" stroke="#2f7d4f" stroke-width="3" marker-end="url(#arO2)"/>
  <text x="338" y="162" text-anchor="middle" font-size="16" font-weight="700" fill="#1f6b40">folder</text>

  <rect x="392" y="8" width="326" height="196" rx="14" fill="#fff7ef" stroke="#e08a1e" stroke-width="3"/>
  <text x="555" y="52" text-anchor="middle" font-size="36">📋 🗂️</text>
  <text x="555" y="92" text-anchor="middle" font-size="22" font-weight="800" fill="#b85a2b">Clerk + Training</text>
  <text x="555" y="122" text-anchor="middle" font-size="17" font-weight="700" fill="#404040">Repository + Hibernate</text>
  <text x="555" y="152" text-anchor="middle" font-size="16" fill="#555">turns your slip into the right</text>
  <text x="555" y="176" text-anchor="middle" font-size="16" fill="#555">drawer and cards (SQL)</text>

  <line x1="722" y1="106" x2="818" y2="106" stroke="#2f7d4f" stroke-width="3" stroke-dasharray="7 5" marker-end="url(#arO2)"/>
  <text x="770" y="93" text-anchor="middle" font-size="16" font-weight="700" fill="#1f6b40">SQL</text>

  <rect x="824" y="18" width="276" height="176" rx="14" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="962" y="62" text-anchor="middle" font-size="38">🗄️</text>
  <text x="962" y="102" text-anchor="middle" font-size="21" font-weight="800" fill="#1f6b40">Filing Cabinets</text>
  <text x="962" y="132" text-anchor="middle" font-size="17" fill="#555">PostgreSQL 16</text>
  <text x="962" y="160" text-anchor="middle" font-size="16" fill="#555">tables, rows &amp; indexes</text>

  <text x="555" y="234" text-anchor="middle" font-size="18" font-weight="700" fill="#404040">👀 Looking over the clerk’s shoulder = SQL logging — nothing stays hidden.</text>
</svg>`;

/* SVG #2 — Regular class (lazy proxy subclass) vs Java record (final, immutable). */
const recordVsEntitySvg = () => `<svg viewBox="0 0 1110 232" width="1110" height="232" font-family="Arial">
  <defs>
    <marker id="arG" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto">
      <path d="M0,0 L10,5 L0,10 z" fill="#2f7d4f"/>
    </marker>
  </defs>
  <rect x="6" y="4" width="530" height="224" rx="12" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="271" y="34" text-anchor="middle" font-size="20" font-weight="800" fill="#1f6b40">Regular class — Entity ✓</text>
  <rect x="22" y="50" width="200" height="122" rx="10" fill="#fff" stroke="#2f7d4f" stroke-width="2"/>
  <text x="122" y="79" text-anchor="middle" font-size="18" font-weight="800" fill="#1f6b40" font-family="Menlo,monospace">class Lab</text>
  <text x="122" y="108" text-anchor="middle" font-size="16" fill="#404040">mutable fields</text>
  <text x="122" y="133" text-anchor="middle" font-size="16" fill="#404040" font-family="Menlo,monospace">protected Lab()</text>
  <text x="122" y="158" text-anchor="middle" font-size="16" fill="#404040">not final</text>
  <line x1="296" y1="111" x2="226" y2="111" stroke="#2f7d4f" stroke-width="3" marker-end="url(#arG)"/>
  <text x="261" y="99" text-anchor="middle" font-size="16" font-weight="700" fill="#1f6b40">extends</text>
  <rect x="300" y="50" width="222" height="122" rx="10" fill="#eef4fa" stroke="#336791" stroke-width="2"/>
  <text x="411" y="79" text-anchor="middle" font-size="16" font-weight="800" fill="#245077" font-family="Menlo,monospace">Lab$HibernateProxy</text>
  <text x="411" y="108" text-anchor="middle" font-size="16" fill="#404040" font-family="Menlo,monospace">extends Lab</text>
  <text x="411" y="133" text-anchor="middle" font-size="16" fill="#404040">lazy loads on getter</text>
  <text x="411" y="158" text-anchor="middle" font-size="16" fill="#336791" font-weight="700">(Lesson 6.3)</text>
  <text x="271" y="206" text-anchor="middle" font-size="16" fill="#404040">Hibernate instantiates via no-arg ctor, then fills fields</text>

  <rect x="574" y="4" width="530" height="224" rx="12" fill="#fdf0ee" stroke="#c0392b" stroke-width="2.5"/>
  <text x="839" y="34" text-anchor="middle" font-size="20" font-weight="800" fill="#a52a1d">Java record — NOT an Entity ✗</text>
  <rect x="590" y="50" width="214" height="122" rx="10" fill="#fff" stroke="#c0392b" stroke-width="2"/>
  <text x="697" y="79" text-anchor="middle" font-size="18" font-weight="800" fill="#a52a1d" font-family="Menlo,monospace">record Lab(…)</text>
  <text x="697" y="108" text-anchor="middle" font-size="16" fill="#404040">implicitly final</text>
  <text x="697" y="133" text-anchor="middle" font-size="16" fill="#404040">all fields final</text>
  <text x="697" y="158" text-anchor="middle" font-size="16" fill="#404040">no no-arg ctor</text>
  <line x1="808" y1="111" x2="880" y2="111" stroke="#c0392b" stroke-width="3" stroke-dasharray="6 5"/>
  <text x="844" y="102" text-anchor="middle" font-size="24" font-weight="800" fill="#c0392b">✗</text>
  <rect x="886" y="50" width="204" height="122" rx="10" fill="#fff" stroke="#c0392b" stroke-width="2" stroke-dasharray="6 4"/>
  <text x="988" y="90" text-anchor="middle" font-size="17" font-weight="800" fill="#a52a1d">Cannot subclass</text>
  <text x="988" y="118" text-anchor="middle" font-size="17" font-weight="800" fill="#a52a1d">Cannot mutate</text>
  <text x="988" y="152" text-anchor="middle" font-size="16" font-weight="700" fill="#1f6b40">Use for DTOs!</text>
  <text x="839" y="206" text-anchor="middle" font-size="16" fill="#404040">Perfect for DTOs and query projections (Lesson 6.4)</text>
</svg>`;

/* SVG #3 — Startup proxy chain behind LabRepository. */
const proxyChainSvg = () => `<svg viewBox="0 0 1110 144" width="1110" height="144" font-family="Arial">
  <defs>
    <marker id="arB" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto">
      <path d="M0,0 L10,5 L0,10 z" fill="#b85a2b"/>
    </marker>
  </defs>
  <rect x="4" y="12" width="180" height="118" rx="12" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <text x="94" y="48" text-anchor="middle" font-size="17" font-weight="800" fill="#245077" font-family="Menlo,monospace">LabRepository</text>
  <text x="94" y="78" text-anchor="middle" font-size="16" fill="#404040">your interface</text>
  <text x="94" y="104" text-anchor="middle" font-size="16" fill="#666">(no Impl class)</text>

  <text x="230" y="64" text-anchor="middle" font-size="16" font-weight="700" fill="#b85a2b">startup</text>
  <line x1="190" y1="78" x2="270" y2="78" stroke="#b85a2b" stroke-width="3" marker-end="url(#arB)"/>

  <rect x="276" y="12" width="228" height="118" rx="12" fill="#fff7ef" stroke="#e08a1e" stroke-width="2.5"/>
  <text x="390" y="48" text-anchor="middle" font-size="16" font-weight="800" fill="#b85a2b" font-family="Menlo,monospace">jdk.proxy2.$Proxy105</text>
  <text x="390" y="78" text-anchor="middle" font-size="16" fill="#404040">generated JDK proxy</text>
  <text x="390" y="104" text-anchor="middle" font-size="16" fill="#666">registered as bean</text>

  <text x="556" y="64" text-anchor="middle" font-size="16" font-weight="700" fill="#b85a2b">intercepts</text>
  <line x1="510" y1="78" x2="602" y2="78" stroke="#b85a2b" stroke-width="3" marker-end="url(#arB)"/>

  <rect x="608" y="12" width="202" height="118" rx="12" fill="#fffaf5" stroke="#b85a2b" stroke-width="2.5"/>
  <text x="709" y="48" text-anchor="middle" font-size="17" font-weight="800" fill="#9a4a12">Spring Interceptors</text>
  <text x="709" y="78" text-anchor="middle" font-size="16" fill="#404040">transactions</text>
  <text x="709" y="104" text-anchor="middle" font-size="16" fill="#404040">exception translation</text>

  <text x="856" y="64" text-anchor="middle" font-size="16" font-weight="700" fill="#b85a2b">delegates</text>
  <line x1="816" y1="78" x2="896" y2="78" stroke="#b85a2b" stroke-width="3" marker-end="url(#arB)"/>

  <rect x="902" y="12" width="204" height="118" rx="12" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="1004" y="48" text-anchor="middle" font-size="16" font-weight="800" fill="#1f6b40" font-family="Menlo,monospace">SimpleJpaRepository</text>
  <text x="1004" y="78" text-anchor="middle" font-size="16" fill="#404040">calls EntityManager</text>
  <text x="1004" y="104" text-anchor="middle" font-size="16" fill="#1f6b40" font-weight="700">→ PostgreSQL 16</text>
</svg>`;

/* SVG #4 — ddl-auto=update field rename leaves orphaned column + empty new column. */
const updateTrapSvg = () => `<svg viewBox="0 0 536 276" width="536" height="276" font-family="Arial">
  <defs>
    <marker id="arR" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto">
      <path d="M0,0 L10,5 L0,10 z" fill="#c0392b"/>
    </marker>
    <clipPath id="tblClip">
      <rect x="10" y="104" width="516" height="164" rx="10"/>
    </clipPath>
  </defs>
  <rect x="10" y="6" width="516" height="52" rx="10" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <text x="268" y="39" text-anchor="middle" font-size="18" font-weight="800" fill="#245077">Java rename: capacity → maxSeats</text>

  <line x1="268" y1="60" x2="268" y2="96" stroke="#c0392b" stroke-width="3" marker-end="url(#arR)"/>
  <text x="282" y="84" font-size="16" font-weight="800" fill="#c0392b">ddl-auto=update</text>

  <g clip-path="url(#tblClip)">
    <rect x="10" y="104" width="516" height="164" fill="#fff"/>
    <rect x="10" y="104" width="136" height="38" fill="#336791"/>
    <rect x="146" y="104" width="190" height="38" fill="#c0392b"/>
    <rect x="336" y="104" width="190" height="38" fill="#e08a1e"/>
    <rect x="146" y="142" width="190" height="126" fill="#fdf0ee"/>
    <rect x="336" y="142" width="190" height="126" fill="#fff7ef"/>
    <line x1="146" y1="104" x2="146" y2="268" stroke="#bfbfbf" stroke-width="1.5"/>
    <line x1="336" y1="104" x2="336" y2="268" stroke="#bfbfbf" stroke-width="1.5"/>
    <line x1="10" y1="180" x2="526" y2="180" stroke="#e0e0e0" stroke-width="1.5"/>
    <line x1="10" y1="218" x2="526" y2="218" stroke="#e0e0e0" stroke-width="1.5"/>
  </g>
  <rect x="10" y="104" width="516" height="164" rx="10" fill="none" stroke="#404040" stroke-width="2"/>

  <text x="78" y="129" text-anchor="middle" font-size="17" font-weight="800" fill="#fff" font-family="Menlo,monospace">code</text>
  <text x="241" y="129" text-anchor="middle" font-size="17" font-weight="800" fill="#fff" font-family="Menlo,monospace">capacity</text>
  <text x="431" y="129" text-anchor="middle" font-size="17" font-weight="800" fill="#fff" font-family="Menlo,monospace">max_seats</text>

  <text x="78" y="167" text-anchor="middle" font-size="17" fill="#333" font-family="Menlo,monospace">IOT-01</text>
  <text x="78" y="205" text-anchor="middle" font-size="17" fill="#333" font-family="Menlo,monospace">NET-02</text>

  <text x="241" y="167" text-anchor="middle" font-size="17" fill="#a52a1d" font-family="Menlo,monospace">30</text>
  <text x="241" y="205" text-anchor="middle" font-size="17" fill="#a52a1d" font-family="Menlo,monospace">24</text>
  <text x="241" y="249" text-anchor="middle" font-size="16" font-weight="800" fill="#c0392b">orphaned data!</text>

  <text x="431" y="167" text-anchor="middle" font-size="17" fill="#888" font-style="italic" font-family="Menlo,monospace">NULL</text>
  <text x="431" y="205" text-anchor="middle" font-size="17" fill="#888" font-style="italic" font-family="Menlo,monospace">NULL</text>
  <text x="431" y="249" text-anchor="middle" font-size="16" font-weight="800" fill="#b85a2b">empty new col!</text>
</svg>`;

/* SVG #4b — Schema ownership split: Flyway owns DDL, Hibernate only validates. */
const ddlOwnershipSvg = () => `<svg viewBox="0 0 1110 82" width="1110" height="82" font-family="Arial">
  <defs>
    <marker id="arD1" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto">
      <path d="M0,0 L10,5 L0,10 z" fill="#2f7d4f"/>
    </marker>
    <marker id="arD2" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto">
      <path d="M0,0 L10,5 L0,10 z" fill="#336791"/>
    </marker>
  </defs>
  <rect x="6" y="6" width="290" height="70" rx="10" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="151" y="36" text-anchor="middle" font-size="18" font-weight="800" fill="#1f6b40">Flyway / Liquibase</text>
  <text x="151" y="62" text-anchor="middle" font-size="16" fill="#404040">versioned SQL migrations</text>

  <text x="356" y="34" text-anchor="middle" font-size="16" font-weight="700" fill="#1f6b40">owns DDL</text>
  <line x1="302" y1="48" x2="410" y2="48" stroke="#2f7d4f" stroke-width="3" marker-end="url(#arD1)"/>

  <rect x="416" y="6" width="278" height="70" rx="10" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <text x="555" y="36" text-anchor="middle" font-size="19" font-weight="800" fill="#245077">PostgreSQL 16</text>
  <text x="555" y="62" text-anchor="middle" font-size="16" fill="#404040">tables &amp; constraints</text>

  <text x="754" y="34" text-anchor="middle" font-size="16" font-weight="700" fill="#245077">validates</text>
  <line x1="808" y1="48" x2="700" y2="48" stroke="#336791" stroke-width="3" marker-end="url(#arD2)"/>

  <rect x="814" y="6" width="290" height="70" rx="10" fill="#fff7ef" stroke="#e08a1e" stroke-width="2.5"/>
  <text x="959" y="36" text-anchor="middle" font-size="18" font-weight="800" fill="#b85a2b">Hibernate ORM</text>
  <text x="959" y="62" text-anchor="middle" font-size="16" font-weight="700" fill="#555" font-family="Menlo,monospace">ddl-auto=validate</text>
</svg>`;

/* SVG #5 — IDENTITY one-by-one vs Pooled SEQUENCE(50) JDBC batching. */
const batchCompareSvg = () => `<svg viewBox="0 0 1110 190" width="1110" height="190" font-family="Arial">
  <defs>
    <marker id="arS" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto">
      <path d="M0,0 L10,5 L0,10 z" fill="#2f7d4f"/>
    </marker>
  </defs>
  <rect x="4" y="4" width="1102" height="84" rx="12" fill="#fdf0ee" stroke="#c0392b" stroke-width="2.5"/>
  <rect x="16" y="20" width="166" height="52" rx="8" fill="#c0392b"/>
  <text x="99" y="53" text-anchor="middle" font-size="20" font-weight="800" fill="#fff">IDENTITY</text>

  <rect x="200" y="22" width="122" height="48" rx="8" fill="#fff" stroke="#c0392b" stroke-width="2"/>
  <text x="261" y="52" text-anchor="middle" font-size="17" font-weight="700" fill="#a52a1d" font-family="Menlo,monospace">INSERT #1</text>
  <text x="366" y="52" text-anchor="middle" font-size="16" font-weight="700" fill="#c0392b">⇄ id=1</text>

  <rect x="410" y="22" width="122" height="48" rx="8" fill="#fff" stroke="#c0392b" stroke-width="2"/>
  <text x="471" y="52" text-anchor="middle" font-size="17" font-weight="700" fill="#a52a1d" font-family="Menlo,monospace">INSERT #2</text>
  <text x="576" y="52" text-anchor="middle" font-size="16" font-weight="700" fill="#c0392b">⇄ id=2</text>

  <rect x="620" y="22" width="122" height="48" rx="8" fill="#fff" stroke="#c0392b" stroke-width="2"/>
  <text x="681" y="52" text-anchor="middle" font-size="17" font-weight="700" fill="#a52a1d" font-family="Menlo,monospace">INSERT #3</text>
  <text x="786" y="52" text-anchor="middle" font-size="16" font-weight="700" fill="#c0392b">⇄ id=3</text>

  <text x="844" y="42" font-size="18" font-weight="800" fill="#a52a1d">No JDBC batching</text>
  <text x="844" y="68" font-size="16" fill="#555">DB assigns ID during INSERT</text>

  <rect x="4" y="98" width="1102" height="88" rx="12" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <rect x="16" y="116" width="166" height="52" rx="8" fill="#2f7d4f"/>
  <text x="99" y="149" text-anchor="middle" font-size="19" font-weight="800" fill="#fff">SEQUENCE (50)</text>

  <rect x="200" y="113" width="268" height="58" rx="8" fill="#fff" stroke="#336791" stroke-width="2"/>
  <text x="334" y="137" text-anchor="middle" font-size="16" font-weight="700" fill="#245077" font-family="Menlo,monospace">select nextval(…)</text>
  <text x="334" y="161" text-anchor="middle" font-size="16" fill="#555">1 trip → 50 IDs in RAM</text>

  <line x1="472" y1="142" x2="516" y2="142" stroke="#2f7d4f" stroke-width="3" marker-end="url(#arS)"/>

  <rect x="522" y="113" width="300" height="58" rx="8" fill="#fff" stroke="#2f7d4f" stroke-width="2"/>
  <text x="672" y="137" text-anchor="middle" font-size="18" font-weight="800" fill="#1f6b40">BATCH INSERT (50 rows)</text>
  <text x="672" y="161" text-anchor="middle" font-size="16" fill="#555" font-family="Menlo,monospace">jdbc.batch_size=50</text>

  <text x="844" y="137" font-size="18" font-weight="800" fill="#1f6b40">2.6–2.9× faster</text>
  <text x="844" y="163" font-size="16" fill="#555">IDs known before INSERT</text>
</svg>`;

/* SVG #6 — Real 10,000-row benchmark across 3 runs (exact timings from bai-web.html). */
const benchSvg = () => {
  const panels = [
    { x: 0, title: 'Run 1 (cold JVM)', max: 2400, note: 'IDENTITY 5.5× slower (cold)', rows: [
      ['IDENTITY', 2306, '#c0392b'], ['SEQ (50)', 422, '#2f7d4f'], ['UUID v7', 343, '#336791'],
    ] },
    { x: 377, title: 'Run 2 (warm JVM)', max: 640, note: 'IDENTITY 2.9× slower', rows: [
      ['IDENTITY', 596, '#c0392b'], ['SEQ (50)', 206, '#2f7d4f'], ['UUID v7', 188, '#336791'],
    ] },
    { x: 754, title: 'Run 3 (warm JVM)', max: 640, note: 'IDENTITY 2.6× slower', rows: [
      ['IDENTITY', 401, '#c0392b'], ['SEQ (50)', 152, '#2f7d4f'], ['UUID v7', 223, '#336791'],
    ] },
  ];
  const W = 356, barMax = 148;
  let s = `<svg viewBox="0 0 1110 222" width="1110" height="222" font-family="Arial">`;
  for (const p of panels) {
    s += `<rect x="${p.x + 2}" y="4" width="${W - 4}" height="214" rx="12" fill="#fffaf5" stroke="#e3c9ae" stroke-width="2"/>`;
    s += `<text x="${p.x + W / 2}" y="32" text-anchor="middle" font-size="19" font-weight="800" fill="#404040">${p.title}</text>`;
    p.rows.forEach(([lbl, ms, m], i) => {
      const y = 56 + i * 44;
      const bw = Math.max(18, Math.round((ms / p.max) * barMax));
      const msTxt = `${ms.toLocaleString('en-US')} ms`;
      s += `<text x="${p.x + 14}" y="${y + 22}" font-size="16" font-weight="700" fill="${m}">${lbl}</text>`;
      s += `<rect x="${p.x + 104}" y="${y + 4}" width="${bw}" height="26" rx="5" fill="${m}"/>`;
      s += `<text x="${p.x + 112 + bw}" y="${y + 22}" font-size="16" font-weight="700" fill="#333">${msTxt}</text>`;
    });
    s += `<text x="${p.x + W / 2}" y="204" text-anchor="middle" font-size="16" font-weight="700" fill="#b85a2b">${p.note}</text>`;
  }
  return s + '</svg>';
};

/* Thin-stroke icons for icards. */
const icoShield = iconSvg('<path d="M12 3l7 3v5c0 5-3.5 8.5-7 10-3.5-1.5-7-5-7-10V6l7-3z"/><path d="M9.5 12l2 2 3.5-4"/>', '#2f7d4f');
const icoKey = iconSvg('<circle cx="8" cy="14" r="4"/><path d="M11 11l9-9M16 6l2 2M19 3l2 2"/>', '#336791');
const icoAlert = iconSvg('<path d="M12 3L2 20h20L12 3z"/><path d="M12 10v4M12 17h.01"/>', '#e08a1e');
const icoCheck = iconSvg('<rect x="4" y="3" width="16" height="18" rx="2"/><path d="M9 11l2 2 4-4M9 16h6"/>', '#c0392b');
const icoTerm = iconSvg('<rect x="3" y="4" width="18" height="16" rx="2"/><path d="M7 9l3 3-3 3M13 15h4"/>', '#336791');
const icoDb = iconSvg('<ellipse cx="12" cy="6" rx="7" ry="3"/><path d="M5 6v12c0 1.7 3.1 3 7 3s7-1.3 7-3V6M5 12c0 1.7 3.1 3 7 3s7-1.3 7-3"/>', '#2f7d4f');

export const slides = lamDeck({ chuong: 'Chapter 6 — Spring Data JPA +…', bai: '6.1' }, [
  /* 1. Cover */
  {
    cover: true,
    t: 'Entities and repositories',
    sub: 'JPA · Hibernate 7.4 · Spring Data JPA 4.1 —<br>map tables to classes and see every SQL statement.',
  },

  /* 2. Learning goals */
  {
    t: 'What you will get from this lesson',
    body: `
${steps([
  '<b>Four layers</b>: JPA specification, Hibernate ORM 7.4, Spring Data JPA 4.1, and PostgreSQL JDBC + HikariCP',
  '<b>First entity &amp; repository</b>: map a table with <code class="i">@Entity</code>, <code class="i">@Id</code>, <code class="i">@Column</code> and write zero <code class="i">Impl</code> classes',
  '<b>Inspect every SQL</b>: turn on <code class="i">org.hibernate.SQL=debug</code>, see bound values safely, catch typos at startup',
  '<b>Schema &amp; IDs</b>: pick the right <code class="i">ddl-auto</code> and compare <code class="i">IDENTITY</code>, pooled <code class="i">SEQUENCE</code>, and <code class="i">UUID v7</code>',
  '<b>Security &amp; Prisma</b>: defend against IDOR (First American 2019) and compare JPA with Node.js Prisma 7',
])}
${flow([
  { t: 'Map &amp; Query', s: '@Entity + Repository', mau: '#336791' },
  { t: 'Inspect SQL', s: 'SQL=debug &amp; bind', mau: '#2f7d4f' },
  { t: 'Own Schema', s: 'ddl-auto &amp; IDs', mau: '#e08a1e' },
  { t: 'Ship Safely', s: 'IDOR &amp; Prisma 7', mau: '#b85a2b' },
], { h: 104, fs: 21 })}
${box('One starter, real outputs', 'Add <code class="i">spring-boot-starter-data-jpa</code> + <code class="i">postgresql</code> (runtime). Every log and benchmark in this deck ran on <b>Spring Boot 4.1.2 · Hibernate 7.4 · PostgreSQL 16</b>.', 'lam')}`,
  },

  /* 3. Everyday analogy first (SVG #1) */
  {
    t: 'Everyday life first: the records office',
    body: `
${recordsOfficeSvg()}
${two(
  bang(
    ['In the Alpha office', 'In Spring Data JPA'],
    [
      ['Folder template', '<b>Entity</b> — agreed class &amp; fields for one row'],
      ['Archive clerk', '<b>Repository</b> — interface you ask for data'],
      ['Clerk’s training', '<b>Hibernate</b> — turns slips into real SQL'],
      ['Watching the clerk', '<b>SQL logging</b> — inspect every statement'],
    ],
    { co: 17, crit: true },
  ),
  box('Why move past hand-written SQL?', 'Chapters 4–5 <code class="i">JdbcClient</code> is honest and fast, but every new table means another <code class="i">INSERT</code>, row mapper, and string <code class="i">WHERE</code>. JPA maps each table once — and SQL logging keeps every query visible.', 'xanh'),
  'r64',
)}`,
  },

  /* 4. The four layers (SVG #1: layers) */
  {
    t: 'The four layers under your repository',
    body: `
${layers([
  { t: 'Spring Data JPA 4.1', s: 'writes repos at startup', mau: '#2f7d4f', ben: 'save, findById, derived queries, paging' },
  { t: 'JPA (jakarta.persistence)', s: 'specification only', mau: '#e08a1e', ben: '@Entity, @Id, EntityManager interfaces' },
  { t: 'Hibernate ORM 7.4', s: 'JPA implementation', mau: '#336791', ben: 'generates SQL, tracks objects, calls JDBC' },
  { t: 'PostgreSQL JDBC + HikariCP', s: 'driver &amp; pool', mau: '#b85a2b', ben: 'pooled connections to PostgreSQL 16' },
], { bh: 68, gap: 26, fs: 21, mui: ['generates & calls', 'implemented by', 'talks SQL via'] })}
${box('How they fit together', 'You import <code class="i">spring-boot-starter-data-jpa</code> + <code class="i">postgresql</code> (runtime scope). You write interfaces against <b>Spring Data</b> and <b>JPA</b>; <b>Hibernate</b> generates the SQL underneath.', 'lam')}`,
  },

  /* 5. First entity: Lab */
  {
    t: 'Your first entity: Lab',
    body: two(
      cot(
        java(`@Entity
@Table(name = "labs")
public class Lab {
  @Id
  @GeneratedValue(strategy = GenerationType.IDENTITY)
  private Long id;
  @Column(nullable = false, unique = true, length = 20)
  private String code;
  @Column(nullable = false, length = 100)
  private String name;
  private int capacity;
  protected Lab() { } // JPA needs a no-arg constructor
  public Lab(String code, String name, int capacity) { … }
}`, { sm: true, hl: [1, 2, 4, 5, 7, 12] }),
        box('Without @Table?', 'If you omit <code class="i">@Table(name = "labs")</code>, the table name defaults to the class name.', 'lam'),
      ),
      cot(
        `<ul style="font-size:20px">
<li><b>${c('@Entity')} + ${c('@Table')}</b>: maps this Java class to table ${c('labs')}; each object is one row.</li>
<li><b>${c('@Id')} + ${c('IDENTITY')}</b>: database generates the primary key (${c('generated by default as identity')}).</li>
<li><b>${c('protected Lab()')}</b>: required by JPA — Hibernate creates the object first, then fills fields. Keep the public constructor for your code.</li>
</ul>`,
        box('@Column ≠ runtime check', '<code class="i">nullable</code>, <code class="i">unique</code>, <code class="i">length</code> guide Hibernate when generating or validating DDL. They do <b>not</b> validate Java values at runtime — that is <b>Bean Validation</b>’s job (Chapter 5).', ''),
      ),
      'r64',
    ),
  },

  /* 6. Why not a record? (SVG #2 + vsd) */
  {
    t: 'Why an entity cannot be a Java record',
    body: `
${recordVsEntitySvg()}
${vsd(
  `<p style="font-size:20px;margin:0"><b>Java ${c('record')} as ${c('@Entity')}</b></p>
<p style="font-size:19px;margin:6px 0 0">A record is implicitly <b>final</b> and <b>immutable</b>. Hibernate cannot call a no-arg constructor, mutate fields, or subclass it for lazy proxies (Lesson 6.3).</p>`,
  `<p style="font-size:20px;margin:0"><b>Class for Entity · ${c('record')} for DTO</b></p>
<p style="font-size:19px;margin:6px 0 0">Use a mutable class with a <code class="i">protected</code> no-arg constructor for entities. Use Java <code class="i">record</code> for <b>DTOs and read-only projections</b> (Lesson 6.4).</p>`,
)}`,
  },

  /* 7. The repository interface (Java + SVG #3) */
  {
    t: 'The repository: an interface, no class',
    body: `
${java(`public interface LabRepository extends JpaRepository<Lab, Long> {
  Optional<Lab> findByCode(String code);
  List<Lab> findByCapacityGreaterThanEqualOrderByCodeAsc(int min);
  long countByNameContainingIgnoreCase(String part);
  boolean existsByCode(String code);
}`, { hl: [1, 2, 3, 4, 5] })}
${proxyChainSvg()}
${box('Zero boilerplate, real proxy', 'We never write <code class="i">class LabRepositoryImpl</code>. At startup Spring Data checks every method name against <code class="i">Lab</code>’s fields and builds a JDK proxy (<code class="i">$Proxy105</code>) over <code class="i">SimpleJpaRepository</code>.', 'lam')}`,
  },

  /* 8. Real Hibernate startup DDL & inserts */
  {
    t: 'What Hibernate actually sends: DDL & inserts',
    body: `
<p style="font-size:20px;margin:0">Real run with ${c('logging.level.org.hibernate.SQL=debug')} and ${c('spring.jpa.hibernate.ddl-auto=create-drop')}:</p>
${term(`DEBUG SQL    : drop table if exists labs cascade
DEBUG SQL    : create sequence student_seq start with 1 increment by 50
DEBUG SQL    : create table labs (capacity integer not null, id bigint generated by default as identity,
                 code varchar(20) not null unique, name varchar(100) not null, primary key (id))
INFO  E61App : Started E61App in 4.968 seconds (process running for 5.818)
=== lớp thật của labs: jdk.proxy2.$Proxy105
đằng sau proxy: org.springframework.data.jpa.repository.support.SimpleJpaRepository
=== save 3 lab (IDENTITY)
DEBUG SQL    : insert into labs (capacity,code,name) values (?,?,?)
DEBUG SQL    : insert into labs (capacity,code,name) values (?,?,?)
DEBUG SQL    : insert into labs (capacity,code,name) values (?,?,?)`, { sm: true, hl: [4, 6, 7, 9] })}
${two(
  box('Annotations became DDL', '<code class="i">@Column(nullable=false, unique=true, length=20)</code> produced <code class="i">varchar(20) not null unique</code>; <code class="i">IDENTITY</code> produced <code class="i">generated by default as identity</code>.', 'lam'),
  box('Real proxy + 3 separate inserts', 'The bean is <code class="i">jdk.proxy2.$Proxy105</code> wrapping <code class="i">SimpleJpaRepository</code>. Every value is a <code class="i">?</code> placeholder — never pasted into SQL.', 'xanh'),
)}`,
  },

  /* 9. Derived queries -> real parameterized SQL */
  {
    t: 'Derived queries become parameterized SQL',
    body: `
${bang(
  ['Repository call', 'Actual SQL sent to PostgreSQL 16', 'Returned'],
  [
    [`${c('findByCode("NET-02")')}`, `${c('select l1_0.id,… from labs l1_0 where l1_0.code=?')}`, `${c('Optional[Lab#2(NET-02, 24 chỗ)]')}`],
    [`${c('findByCapacityGreaterThanEqual')}<br>${c('OrderByCodeAsc(20)')}`, `${c('… from labs l1_0 where l1_0.capacity>=? order by l1_0.code')}`, `${c('[Lab#1(IOT-01, 30 chỗ),')}<br>${c(' Lab#2(NET-02, 24 chỗ)]')}`],
    [`${c('countByNameContainingIgnoreCase')}<br>${c('("phòng")')}`, `${c("select count(l1_0.id) from labs l1_0 where upper(l1_0.name) like upper(?) escape '\\'")}`, `${c('3')}`],
    [`${c('existsByCode("XYZ")')}`, `${c('select l1_0.id from labs l1_0 where l1_0.code=? fetch first ? rows only')}`, `${c('false')}`],
  ],
  { co: 16, crit: true },
)}
${two(
  box('Immune to SQL injection', 'Every argument is bound to a <code class="i">?</code> parameter, never concatenated into SQL. (Lesson 6.4 shows how hand-built string JPQL breaks this guarantee.)', 'xanh'),
  box('Smart SQL under the hood', '<code class="i">existsByCode</code> does not load the full row or scan the whole table — it fetches a single <code class="i">id</code> with <code class="i">fetch first ? rows only</code>.', 'lam'),
)}`,
  },

  /* 10. Seeing the bound values & the logging trap */
  {
    t: 'Seeing the values — and the logging trap',
    body: `
<p style="font-size:20px;margin:0">The ${c('?')} hides real values. Add ${c('logging.level.org.hibernate.orm.jdbc.bind=trace')} locally to inspect them:</p>
${term(`=== save 3 lab (IDENTITY)
DEBUG SQL  : insert into labs (capacity,code,name) values (?,?,?)
TRACE bind : binding parameter (1:INTEGER) <- [30]
TRACE bind : binding parameter (2:VARCHAR) <- [IOT-01]
TRACE bind : binding parameter (3:VARCHAR) <- [Phòng IoT tầng 3]
DEBUG SQL  : insert into labs (capacity,code,name) values (?,?,?)
TRACE bind : binding parameter (1:INTEGER) <- [24]
TRACE bind : binding parameter (2:VARCHAR) <- [NET-02]
TRACE bind : binding parameter (3:VARCHAR) <- [Phòng mạng]`, { sm: true, hl: [3, 4, 5] })}
${vsd(
  `<ul style="font-size:19px;margin:0">
<li><b>${c('jdbc.bind=trace')} in staging/prod</b>: leaks real data — <b>emails, password hashes, tokens</b> — straight into log files</li>
<li><b>${c('spring.jpa.show-sql=true')}</b>: old switch; dumps to stdout, ignores your logging config, has no log levels</li>
</ul>`,
  `<ul style="font-size:19px;margin:0">
<li><b>${c('logging.level.org.hibernate.SQL=debug')}</b>: goes through your logger with proper levels</li>
<li><b>${c('jdbc.bind=trace')}</b>: turn on <b>on your laptop only</b> while debugging, then turn off</li>
</ul>`,
)}`,
  },

  /* 11. Typos caught at startup */
  {
    t: 'Typos are caught at startup (fail fast)',
    body: `
${runJava(
  `Optional<Lab> findByCodee(String code);   // one extra 'e'`,
  `ERROR SpringApplication : Application run failed
org.springframework.beans.factory.BeanCreationException:
  Error creating bean with name 'labRepository' defined in com.cuongthai.c6.e61loi.LabRepository ...
Caused by: org.springframework.data.repository.query.QueryCreationException:
  Cannot create query for method [LabRepository.findByCodee(java.lang.String)]; No property 'codee' found
Caused by: org.springframework.data.core.PropertyReferenceException:
  No property 'codee' found for type 'Lab'; Did you mean 'code'`,
  { sm: true, hl: [1], hlOut: [1, 7] },
)}
${vsd(
  `<p style="font-size:20px;margin:0"><b>String SQL (hand-written)</b></p>
<p style="font-size:19px;margin:6px 0 0">A typo like <code class="i">WHERE codee = ?</code> compiles and boots fine — and crashes <b>only when a real user hits that endpoint</b>.</p>`,
  `<p style="font-size:20px;margin:0"><b>Derived query (Spring Data)</b></p>
<p style="font-size:19px;margin:6px 0 0">Validated against <code class="i">Lab</code>’s properties <b>at startup</b>. The app refuses to serve broken code and even hints: <code class="i">Did you mean 'code'</code>.</p>`,
)}`,
  },

  /* 12. ddl-auto table */
  {
    t: 'ddl-auto: who owns the schema?',
    body: `
${bang(
  ['spring.jpa.hibernate.ddl-auto', 'What Hibernate does at startup / shutdown', 'Verdict'],
  [
    [c('create-drop'), 'Creates schema on start, <b>drops everything on shutdown</b>', '<span class="do">Tests &amp; demos only</span>'],
    [c('create'), 'Drops and recreates schema on start — <b>wipes data on restart</b>', '<span class="do">Throwaway demos</span>'],
    [c('update'), 'Adds missing tables/columns; <b>never drops or renames</b>', '<span class="do">Dangerous in prod</span>'],
    [c('validate'), 'Changes nothing; refuses to start if DB ≠ entities', '<span class="xanh">Production default</span>'],
    [c('none'), 'Does nothing (Spring Boot default for PostgreSQL)', '<span class="xanh">Production safe</span>'],
  ],
  { co: 19, crit: true, hl: [3] },
)}
${ddlOwnershipSvg()}
${box('The professional setup (Chapter 8 onward)', '<b>Flyway</b> (or Liquibase) owns the schema via versioned SQL migrations. Hibernate runs with <code class="i">ddl-auto=validate</code> — if code and DB ever drift, startup fails immediately.', 'xanh')}`,
  },

  /* 13. Why Hibernate should not own production DDL (Real logs + SVG #4) */
  {
    t: 'Why Hibernate should not own production DDL',
    body: two(
      cot(
        term(`INFO  ... Closing JPA EntityManagerFactory
DEBUG SQL : drop table if exists labs cascade
DEBUG SQL : drop table if exists students cascade
DEBUG SQL : drop sequence if exists student_seq`, { sm: true, title: '1. create-drop wiped all data on shutdown', hl: [2, 3] }),
        term(`Caused by: SchemaManagementException:
  Schema validation: missing column [capacity]
  in table [labs]`, { sm: true, title: '2. validate catches a missing column', hl: [2] }),
        term(`WARN  error : HHH000247: ErrorCode: 0, SQLState: 23505
WARN  error : ERROR: duplicate key value violates
  unique constraint "uke2rndfrsx22acpq2ty1caeuyw"`, { sm: true, title: '3. Unreadable Hibernate constraint name', hl: [3] }),
      ),
      cot(
        updateTrapSvg(),
        box('Why Flyway + validate wins', 'Human-readable constraints (<code class="i">uq_students_email</code>), explicit <code class="i">RENAME COLUMN</code> migrations, and no surprise drops or orphaned data.', 'xanh'),
      ),
    ),
  },

  /* 14. ID strategies: IDENTITY, SEQUENCE, UUID v7 (Java + SVG #5) */
  {
    t: 'ID strategies: IDENTITY, SEQUENCE, or UUID v7?',
    body: `
${two(
  java(`@Entity @Table(name = "students")
public class Student {
  @Id
  @GeneratedValue(strategy = GenerationType.SEQUENCE,
                  generator = "student_seq")
  @SequenceGenerator(name = "student_seq",
    sequenceName = "student_seq", allocationSize = 50)
  private Long id;
  @Column(nullable = false, unique = true)
  private String email;
}`, { sm: true, hl: [4, 5, 6, 7] }),
  cot(
    java(`@Entity @Table(name = "ev_uuid")
public class EvUuid {
  @Id @GeneratedValue
  @UuidGenerator(style = Style.VERSION_7)
  UUID id;
  String note;
}`, { sm: true, hl: [4] }),
    box('UUID v7 (Hibernate 7)', '<span style="font-size:19px">Generated in RAM (0 DB calls); time-ordered for B-tree indexes.</span>', 'lam'),
  ),
  'r64',
)}
${batchCompareSvg()}`,
  },

  /* 15. 10,000-row benchmark, ID gaps & UUID v7 (SVG #6 + real outputs) */
  {
    t: 'Benchmark: 10,000 rows, ID gaps & UUID v7',
    body: `
${benchSvg()}
${two(
  cot(
    term(` id |      email
----+-----------------
 52 | an@fpt.edu.vn
 53 | binh@fpt.edu.vn
 54 | chi@fpt.edu.vn
 55 | dung@fpt.edu.vn
 56 | em@fpt.edu.vn`, { sm: true, title: 'Restart (update): IDs jumped 1..5 → 52..56', hl: [3] }),
    '<p style="font-size:17px;margin:0;color:#555">Unused block discarded on restart. <b>Never use IDs to count rows or number invoices.</b></p>',
  ),
  cot(
    term(`UUID v7: 01a1f186-ca3f-7a55-8f51-27fd53a3aebe
UUID v7: 01a1f186-ca41-734f-8ed5-8454435b55c1
UUID v7: 01a1f186-ca42-780f-8bf2-b99c7d3fc232`, { sm: true, title: 'UUID v7 — 48-bit timestamp prefix + random', hl: [1, 2, 3] }),
    box('Trade-off of UUID v7', 'First 48 bits = ms timestamp (<code class="i">…ca3f</code> → <code class="i">…ca41</code> → <code class="i">…ca42</code>): sortable &amp; index-friendly (unlike random v4), but leaks creation time.', 'lam'),
  ),
  'r46',
)}`,
  },

  /* 16. Hacker corner: IDOR & First American (2019) */
  {
    t: 'Hacker corner: IDOR & First American (2019)',
    body: `
${two(
  term(`$ for i in $(seq 1 7); do curl -s …/students/$i; done
an@fpt.edu.vn ← /students/1 [200]
binh@fpt.edu.vn ← /students/2 [200]
chi@fpt.edu.vn ← /students/3 [200]
dung@fpt.edu.vn ← /students/4 [200]
em@fpt.edu.vn ← /students/5 [200]
 ← /students/6 [404]
 ← /students/7 [404]`, { sm: true, title: '7 requests listed every student & exact count (5)', hl: [2, 7] }),
  box('Real incident — First American (May 2019)', '<span style="font-size:18px">Sequential numbers in document URLs exposed <b>~885 million records</b> back to 2003 (bank accounts, mortgages, taxes, SSNs) with no login. Reported by KrebsOnSecurity (24 May 2019); fined by NY financial regulator.</span>', 'do2'),
  'r64',
)}
<p style="font-size:19px;margin:0">${kw('IDOR', 'Insecure Direct Object Reference')} — <b>OWASP API Top 10 #1</b> (Broken Object Level Authorization). Defend in depth:</p>
${icards([
  [icoShield, '1. Authorize every object', 'Check ownership on every access: “does this booking belong to the logged-in student?” (Ch 9).'],
  [icoKey, '2. Public UUID (optional)', 'Expose a non-guessable UUID instead of the DB key. Slows scraping — <b>never replaces #1</b>.'],
  [icoAlert, '3. Rate-limit &amp; alert', 'Throttle rapid sequential requests and alert when one client triggers many 404s.'],
], 3, { fs: 17 })}`,
  },

  /* 17. Compared with Node.js (Prisma 7) */
  {
    t: 'Compared with Node.js (Prisma 7)',
    body: `
${two(
  sql(`model Lab {
  id     Int    @id @default(autoincrement())
  code   String @unique @db.VarChar(20)
  name   String @db.VarChar(100)
  capacity Int
  @@map("labs_node")
}`, { lang: 'typescript', sm: true }),
  term(`=== create 1 lab
SQL : INSERT INTO "labs_node" ("code","name","capacity")
      VALUES ($1,$2,$3) RETURNING "id","code","name","capacity"
=== findUnique 2 lần cùng id (no L1 cache)
SQL : SELECT … FROM "labs_node" WHERE ("code"=$1 AND 1=1) …
SQL : SELECT … FROM "labs_node" WHERE ("code"=$1 AND 1=1) …
a === b ? false`, { sm: true, title: 'Prisma 7 + @prisma/adapter-pg (Node 22)', hl: [5, 6, 7] }),
  'r46',
)}
${bang(
  ['Aspect', 'Spring Data JPA (Java)', 'Prisma 7 (Node.js)'],
  [
    ['Model', '<b>Code-first</b>: annotated Java class (<code class="i">@Entity</code>)', '<b>Schema-first</b>: <code class="i">schema.prisma</code> + generated client'],
    ['Queries', 'Derived method names, JPQL', 'Object API (<code class="i">findUnique({ where })</code>)'],
    ['Schema changes', 'Flyway / Liquibase + <code class="i">validate</code>', '<code class="i">prisma migrate</code> (<code class="i">db push</code> ≈ <code class="i">ddl-auto=update</code>)'],
    ['Objects', '<b>Tracked, mutable</b> entities (Lesson 6.2)', '<b>Plain objects</b>, nothing tracked (<code class="i">a === b</code> is <code class="i">false</code>)'],
  ],
  { co: 17, crit: true },
)}`,
  },

  /* 18. On the job: three habits */
  {
    t: 'On the job: three habits that save projects',
    body: `
${icards([
  [icoCheck, 'Day 1: check ddl-auto', 'Find the property controlling the schema. If production runs <code class="i">ddl-auto=update</code>, raise it — one renamed field silently orphans customer data.'],
  [icoTerm, 'Slow API? Read the SQL', 'When a ticket says “the API is slow”, enable <code class="i">org.hibernate.SQL=debug</code> locally and read what Hibernate sends before guessing.'],
  [icoDb, 'SWP391 / capstone tip', 'Teams sharing a laptop DB with <code class="i">create-drop</code> wake up to an empty DB on demo day. Use <code class="i">validate</code> + a seed script.'],
], 3, { fs: 19 })}
${vsd(
  `<ul style="font-size:19px;margin:0">
<li>Shipping <code class="i">ddl-auto=update</code> or <code class="i">create-drop</code></li>
<li>Using <code class="i">show-sql=true</code> or leaving <code class="i">jdbc.bind=trace</code> on in staging/prod</li>
<li>Exposing raw sequential IDs with no ownership check</li>
</ul>`,
  `<ul style="font-size:19px;margin:0">
<li>Flyway owns DDL; Hibernate runs <code class="i">ddl-auto=validate</code></li>
<li>Inspect SQL via <code class="i">org.hibernate.SQL=debug</code> locally</li>
<li>Pooled <code class="i">SEQUENCE(50)</code> for PostgreSQL + per-object authorization</li>
</ul>`,
  '✗ Habits that break in production',
  '✓ Habits that hold up at work',
)}`,
  },

  /* 19. Practice + Solution */
  {
    t: 'Practice (20 min): build Equipment & validate it',
    body: two(
      cot(
        `<ol style="font-size:19px">
<li>Add <code class="i">@Entity Equipment</code> (table <code class="i">equipment</code>: <code class="i">id</code> via <code class="i">equipment_seq</code>, <code class="i">name</code> unique ≤ 60, <code class="i">quantity</code> int, <code class="i">labCode</code> → <code class="i">lab_code</code> ≤ 20).</li>
<li>Add <code class="i">EquipmentRepository</code>: all by lab sorted by name; count with quantity below threshold; case-insensitive name exists.</li>
<li>Run with SQL log on and <code class="i">ddl-auto=validate</code> against the SQL below.</li>
</ol>`,
        sql(`create sequence equipment_seq
  start with 1 increment by 50;
create table equipment (id bigint primary key,
  name varchar(60) not null unique,
  quantity int not null, lab_code varchar(20));`, { sm: true }),
        box('Done when', '<code class="i">validate</code> passes (checks <code class="i">increment by</code> = <code class="i">allocationSize</code>), and logs show <code class="i">order by</code>, <code class="i">count(…)</code>, and <code class="i">fetch first ? rows only</code>.', 'xanh'),
      ),
      cot(
        java(`@Entity @Table(name = "equipment")
public class Equipment {
  @Id @GeneratedValue(strategy = SEQUENCE,
    generator = "equipment_seq")
  @SequenceGenerator(name = "equipment_seq",
    sequenceName = "equipment_seq",
    allocationSize = 50)
  private Long id;
  @Column(nullable=false, unique=true, length=60)
  private String name;
  private int quantity;
  @Column(name="lab_code", length=20) String labCode;
  protected Equipment() { }
}`, { sm: true, hl: [3, 5, 7, 13] }),
        java(`public interface EquipmentRepository
    extends JpaRepository<Equipment, Long> {
  List<Equipment> findByLabCodeOrderByNameAsc(String c);
  long countByQuantityLessThan(int threshold);
  boolean existsByNameIgnoreCase(String name);
}`, { sm: true, hl: [3, 4, 5] }),
      ),
    ),
  },

  /* 20. Check yourself (Interview questions) */
  {
    t: 'Check yourself — interview questions',
    body: `
<p style="font-size:19px;margin:0;color:#555">Pause on each question and answer aloud before checking the right column:</p>
${bang(
  ['Interview question', 'Key answer'],
  [
    ['1. Difference between <b>JPA</b>, <b>Hibernate</b>, and <b>Spring Data JPA</b>?', '<b>JPA</b> = specification (interfaces); <b>Hibernate</b> = implementation (SQL + tracking); <b>Spring Data JPA</b> = repository &amp; query generator on top.'],
    ['2. Why a <b>no-arg constructor</b>? Can an entity be a Java <b>record</b>?', 'Hibernate instantiates then populates fields, and subclasses for lazy proxies. Records are <code class="i">final</code> &amp; immutable — use them for <b>DTOs/projections</b>.'],
    ['3. <b>IDENTITY</b> or <b>SEQUENCE</b> in PostgreSQL — and why?', 'Pooled <code class="i">SEQUENCE(50)</code> allows JDBC batching (<b>2.6–2.9× faster</b> on 10,000 rows). <code class="i">IDENTITY</code> inserts one by one; ID gaps are normal.'],
    ['4. Which <code class="i">ddl-auto</code> mode do you use in production?', '<code class="i">validate</code> (or <code class="i">none</code>), with versioned SQL migrations managed by <b>Flyway</b> or <b>Liquibase</b>.'],
  ],
  { co: 19, crit: true },
)}
${box('What strong answers have in common', 'Explain the <b>why</b> and the <b>trade-off</b> — e.g. <code class="i">SEQUENCE(50)</code> unlocks JDBC batching at the cost of harmless ID gaps; <code class="i">validate</code> catches schema drift at startup.', 'xanh')}`,
  },

  /* 21. Summary */
  {
    t: 'Summary',
    giua: true,
    body: `
<ul style="font-size:23px">
<li><b>Entity</b> = annotated class with <code class="i">@Id</code> and a <code class="i">protected</code> no-arg constructor; use <code class="i">record</code> for DTOs</li>
<li><b>Repository</b> = interface + derived method names → parameterized SQL (<code class="i">?</code>); typos fail fast at startup</li>
<li><b>SQL logging</b> = <code class="i">org.hibernate.SQL=debug</code>; bind values (<code class="i">jdbc.bind=trace</code>) on your laptop only</li>
<li><b>Production DDL</b> = Flyway owns schema, Hibernate <code class="i">validate</code>s (<code class="i">create-drop</code> wipes data on shutdown)</li>
<li><b>IDs</b> = pooled <code class="i">SEQUENCE(50)</code> batched 10k inserts <b>2.6–2.9× faster</b> than <code class="i">IDENTITY</code>; gaps (5 → 52) are normal</li>
<li><b>Security</b> = sequential IDs invite IDOR (First American 2019, ~885M records) — authorize every object</li>
</ul>
${box('Next &amp; references', 'Next: <b>6.2 — Entity lifecycle &amp; persistence context</b> (why JPA tracks entities while Prisma does not). Go deeper: <b>Spring Data JPA Query Methods</b> · <b>Hibernate 7 Introduction</b>.', 'lam')}`,
  },
]);
