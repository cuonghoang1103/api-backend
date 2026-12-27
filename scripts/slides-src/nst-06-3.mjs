/**
 * nst-06-3 — NestJS · Chapter 6 · Lesson 6.3 "TypeORM in Nest: entities, repositories, relations and migrations (the JPA-like option)"
 * Nguồn: ngu-canh/bai-web.html (NestJS Chapter 6 · Lesson 6.3).
 */
import { lamDeck, ts, term, runTs, bang, two, cot, box, steps, icards, iconSvg, layers, flow, vsd, c } from './_nst-chung.mjs';

export const deck = {
  key: 'nst-06-3',
  code: 'NEST 6.3',
  title: 'TypeORM in Nest: the JPA-like option',
  sub: 'Entities, repositories, relations, migrations & the synchronize: true trap',
};

/* Slide 3: Everyday analogy — builder with synchronize vs written work order (migration). */
const builderSvg = () => `<svg viewBox="0 0 1110 300" width="1110" height="300" font-family="Arial">
  <defs>
    <marker id="arrR" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#c0392b"/></marker>
    <marker id="arrG" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#2f7d4f"/></marker>
  </defs>
  <!-- Left: synchronize: true -->
  <rect x="6" y="6" width="538" height="288" rx="14" fill="#fdf0ee" stroke="#c0392b" stroke-width="3"/>
  <text x="275" y="40" text-anchor="middle" font-size="22" font-weight="800" fill="#a52a1d">synchronize: true — auto-demolition</text>
  <rect x="26" y="62" width="150" height="114" rx="10" fill="#fff" stroke="#336791" stroke-width="2.5"/>
  <text x="101" y="92" text-anchor="middle" font-size="16" font-weight="800" fill="#336791">Today's drawing</text>
  <line x1="44" y1="108" x2="158" y2="108" stroke="#c9dbec" stroke-width="2"/>
  <text x="101" y="132" text-anchor="middle" font-size="16" fill="#555">oak → pine</text>
  <text x="101" y="156" text-anchor="middle" font-size="16" fill="#555">(type changed)</text>
  <line x1="180" y1="119" x2="226" y2="119" stroke="#c0392b" stroke-width="3.5" marker-end="url(#arrR)"/>
  <rect x="234" y="62" width="290" height="114" rx="10" fill="#fff" stroke="#c0392b" stroke-width="2.5"/>
  <rect x="248" y="76" width="132" height="32" rx="6" fill="#c0392b"/>
  <text x="314" y="98" text-anchor="middle" font-size="16" font-weight="800" fill="#fff">DROP + ADD</text>
  <text x="454" y="98" text-anchor="middle" font-size="16" font-weight="700" fill="#a52a1d">no questions</text>
  <path d="M250,136 L282,124 L314,140 L346,124 L378,140 L410,124 L442,140 L474,124 L508,136" fill="none" stroke="#c0392b" stroke-width="3"/>
  <text x="379" y="164" text-anchor="middle" font-size="17" font-weight="700" fill="#a52a1d">oak floor + furniture gone</text>
  <text x="275" y="216" text-anchor="middle" font-size="18" fill="#404040">Fixes every diff on the spot every morning.</text>
  <text x="275" y="246" text-anchor="middle" font-size="18" font-weight="700" fill="#a52a1d">Move a window: ok. Change type: data gone.</text>
  <text x="275" y="276" text-anchor="middle" font-size="16" fill="#666">Runs automatically at startup — zero review.</text>

  <!-- Right: Migration -->
  <rect x="566" y="6" width="538" height="288" rx="14" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="3"/>
  <text x="835" y="40" text-anchor="middle" font-size="22" font-weight="800" fill="#1f6b40">Migration — written work order</text>
  <rect x="586" y="62" width="154" height="114" rx="10" fill="#fff" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="663" y="92" text-anchor="middle" font-size="16" font-weight="800" fill="#1f6b40">Work order file</text>
  <line x1="604" y1="108" x2="722" y2="108" stroke="#b9dfc8" stroke-width="2"/>
  <text x="663" y="132" text-anchor="middle" font-size="16" fill="#555">draft SQL</text>
  <text x="663" y="156" text-anchor="middle" font-size="16" font-weight="700" fill="#1f6b40">you review it</text>
  <line x1="744" y1="119" x2="790" y2="119" stroke="#2f7d4f" stroke-width="3.5" marker-end="url(#arrG)"/>
  <rect x="798" y="62" width="286" height="114" rx="10" fill="#fff" stroke="#2f7d4f" stroke-width="2.5"/>
  <rect x="812" y="76" width="156" height="32" rx="6" fill="#2f7d4f"/>
  <text x="890" y="98" text-anchor="middle" font-size="16" font-weight="800" fill="#fff">ALTER IN PLACE</text>
  <text x="1028" y="98" text-anchor="middle" font-size="16" font-weight="700" fill="#1f6b40">approved</text>
  <rect x="814" y="124" width="254" height="12" rx="4" fill="#2f7d4f" opacity=".35"/>
  <text x="941" y="164" text-anchor="middle" font-size="17" font-weight="700" fill="#1f6b40">sand &amp; varnish — data stays</text>
  <text x="835" y="216" text-anchor="middle" font-size="18" fill="#404040">Builder hands you a written plan first.</text>
  <text x="835" y="246" text-anchor="middle" font-size="18" font-weight="700" fill="#1f6b40">You edit destructive drafts before running.</text>
  <text x="835" y="276" text-anchor="middle" font-size="16" fill="#666">Tracked in git, reviewed in PRs, logged in DB.</text>
</svg>`;

/* Slide 5: ERD rooms (1) —< bookings (many). */
const erdSvg = () => `<svg viewBox="0 0 1110 174" width="1110" height="174" font-family="Arial">
  <!-- rooms table -->
  <rect x="10" y="6" width="440" height="162" rx="12" fill="#fff" stroke="#336791" stroke-width="3"/>
  <rect x="10" y="6" width="440" height="40" rx="12" fill="#336791"/>
  <rect x="10" y="32" width="440" height="14" fill="#336791"/>
  <text x="230" y="34" text-anchor="middle" font-size="21" font-weight="800" fill="#fff" font-family="Menlo,monospace">rooms (@Entity)</text>
  <g font-family="Menlo,monospace" font-size="16" fill="#333">
    <text x="26" y="72"><tspan fill="#b85a2b" font-weight="800">PK</tspan>  id        serial</text>
    <text x="26" y="98"><tspan fill="#336791" font-weight="800">UQ</tspan>  code      varchar</text>
    <text x="26" y="124">    capacity  int  <tspan fill="#777">(DOI_TEN → seats)</tspan></text>
    <text x="26" y="150">    floor     int  <tspan fill="#c0392b">(DOI_KIEU → smallint)</tspan></text>
  </g>
  <!-- 1 to many connector -->
  <line x1="450" y1="88" x2="610" y2="88" stroke="#b85a2b" stroke-width="3.5"/>
  <line x1="466" y1="74" x2="466" y2="102" stroke="#b85a2b" stroke-width="3.5"/>
  <line x1="590" y1="88" x2="610" y2="74" stroke="#b85a2b" stroke-width="3"/>
  <line x1="590" y1="88" x2="610" y2="102" stroke="#b85a2b" stroke-width="3"/>
  <text x="530" y="72" text-anchor="middle" font-size="18" font-weight="800" fill="#b85a2b">1 : many</text>
  <text x="530" y="114" text-anchor="middle" font-size="16" font-weight="700" fill="#555" font-family="Menlo,monospace">FK roomId</text>
  <text x="530" y="138" text-anchor="middle" font-size="16" fill="#666">NOT NULL</text>
  <!-- bookings table -->
  <rect x="610" y="6" width="490" height="162" rx="12" fill="#fff" stroke="#e08a1e" stroke-width="3"/>
  <rect x="610" y="6" width="490" height="40" rx="12" fill="#e08a1e"/>
  <rect x="610" y="32" width="490" height="14" fill="#e08a1e"/>
  <text x="855" y="34" text-anchor="middle" font-size="21" font-weight="800" fill="#fff" font-family="Menlo,monospace">bookings (@Entity)</text>
  <g font-family="Menlo,monospace" font-size="16" fill="#333">
    <text x="626" y="72"><tspan fill="#b85a2b" font-weight="800">PK</tspan> id        <tspan fill="#2f7d4f" font-weight="800">FK</tspan> roomId → rooms.id</text>
    <text x="626" y="98">   studentId   varchar · status 'PENDING'</text>
    <text x="626" y="124">   start, end  timestamptz</text>
    <text x="626" y="150">   version     int (@VersionColumn) · createdAt</text>
  </g>
</svg>`;

/* Slide 7: Wiring diagram — forRootAsync -> forFeature -> @InjectRepository. */
const wiringSvg = () => `<svg viewBox="0 0 1110 144" width="1110" height="144" font-family="Arial">
  <defs><marker id="arrW" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#b85a2b"/></marker></defs>
  <rect x="4" y="8" width="322" height="128" rx="12" fill="#fff7ef" stroke="#b85a2b" stroke-width="2.5"/>
  <text x="165" y="40" text-anchor="middle" font-size="20" font-weight="800" fill="#b85a2b">AppModule</text>
  <text x="165" y="74" text-anchor="middle" font-size="17" font-weight="700" fill="#333" font-family="Menlo,monospace">forRootAsync(...)</text>
  <text x="165" y="108" text-anchor="middle" font-size="16" fill="#555">builds 1 app-wide DataSource</text>

  <line x1="330" y1="72" x2="366" y2="72" stroke="#b85a2b" stroke-width="3.5" marker-end="url(#arrW)"/>

  <rect x="372" y="8" width="368" height="128" rx="12" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <text x="556" y="40" text-anchor="middle" font-size="20" font-weight="800" fill="#336791">RoomsModule</text>
  <text x="556" y="74" text-anchor="middle" font-size="17" font-weight="700" fill="#333" font-family="Menlo,monospace">forFeature([Room, Booking])</text>
  <text x="556" y="108" text-anchor="middle" font-size="16" fill="#555">registers Repository tokens</text>

  <line x1="744" y1="72" x2="780" y2="72" stroke="#b85a2b" stroke-width="3.5" marker-end="url(#arrW)"/>

  <rect x="786" y="8" width="320" height="128" rx="12" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="946" y="40" text-anchor="middle" font-size="20" font-weight="800" fill="#1f6b40">RoomsService</text>
  <text x="946" y="74" text-anchor="middle" font-size="17" font-weight="700" fill="#333" font-family="Menlo,monospace">@InjectRepository(Room)</text>
  <text x="946" y="108" text-anchor="middle" font-size="16" fill="#555">receives Repository&lt;Room&gt;</text>
</svg>`;

/* Slide 10: Transaction leak SVG — Connection #1 (manager m) vs Connection #2 (this.bookings). */
const txLeakSvg = () => `<svg viewBox="0 0 1110 198" width="1110" height="198" font-family="Arial">
  <defs>
    <marker id="arrTG" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#2f7d4f"/></marker>
    <marker id="arrTR" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#c0392b"/></marker>
  </defs>
  <rect x="6" y="24" width="248" height="150" rx="12" fill="#eef4fa" stroke="#336791" stroke-width="3"/>
  <text x="130" y="64" text-anchor="middle" font-size="20" font-weight="800" fill="#245077">ds.transaction</text>
  <text x="130" y="96" text-anchor="middle" font-size="17" font-family="Menlo,monospace" fill="#333">async (m) =&gt; {</text>
  <text x="130" y="124" text-anchor="middle" font-size="16" fill="#555">m = EntityManager</text>
  <text x="130" y="148" text-anchor="middle" font-size="16" fill="#555">bound to 1 connection</text>

  <!-- Green path -->
  <path d="M254,68 L334,54" fill="none" stroke="#2f7d4f" stroke-width="3.5" marker-end="url(#arrTG)"/>
  <rect x="342" y="10" width="762" height="82" rx="12" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="364" y="42" font-size="19" font-weight="800" fill="#1f6b40">✓ Conn #1 (inside TX): m.findOneByOrFail() + m.save()</text>
  <text x="364" y="72" font-size="17" fill="#404040">Both queries share START TRANSACTION … COMMIT / ROLLBACK atomically.</text>

  <!-- Red path -->
  <path d="M254,132 L334,146" fill="none" stroke="#c0392b" stroke-width="3.5" stroke-dasharray="7 5" marker-end="url(#arrTR)"/>
  <rect x="342" y="106" width="762" height="82" rx="12" fill="#fdf0ee" stroke="#c0392b" stroke-width="2.5"/>
  <text x="364" y="138" font-size="19" font-weight="800" fill="#a52a1d">✗ Conn #2 (leaked!): this.bookings.save()</text>
  <text x="364" y="168" font-size="17" fill="#404040">Grabs a DIFFERENT pool connection — commits even if the TX rolls back!</text>
</svg>`;

/* Slide 11: 3-run experiment with synchronize: true. */
const syncExpSvg = () => `<svg viewBox="0 0 1110 184" width="1110" height="184" font-family="Arial">
  <defs><marker id="arrS" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#b85a2b"/></marker></defs>
  <!-- Run 1 -->
  <rect x="4" y="8" width="332" height="168" rx="12" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <text x="170" y="38" text-anchor="middle" font-size="20" font-weight="800" fill="#245077">Run 1 · empty DB</text>
  <text x="170" y="72" text-anchor="middle" font-size="17" fill="#333">Creates rooms, bookings &amp; FK</text>
  <text x="170" y="104" text-anchor="middle" font-size="17" fill="#555">Seeds 2 rooms:</text>
  <rect x="32" y="120" width="276" height="38" rx="8" fill="#fff" stroke="#336791" stroke-width="1.8"/>
  <text x="170" y="145" text-anchor="middle" font-size="17" font-weight="700" fill="#245077" font-family="Menlo,monospace">AL-301: 3 · BE-205: 2</text>

  <line x1="340" y1="92" x2="380" y2="92" stroke="#b85a2b" stroke-width="3.5" marker-end="url(#arrS)"/>

  <!-- Run 2 -->
  <rect x="388" y="8" width="334" height="168" rx="12" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="555" y="38" text-anchor="middle" font-size="20" font-weight="800" fill="#1f6b40">Run 2 · DOI_TEN=1</text>
  <text x="555" y="72" text-anchor="middle" font-size="17" fill="#333">Column name: capacity → seats</text>
  <text x="555" y="104" text-anchor="middle" font-size="17" fill="#1f6b40" font-weight="700">TypeORM 1.1 runs RENAME</text>
  <rect x="416" y="120" width="278" height="38" rx="8" fill="#fff" stroke="#2f7d4f" stroke-width="1.8"/>
  <text x="555" y="145" text-anchor="middle" font-size="17" font-weight="700" fill="#1f6b40" font-family="Menlo,monospace">data kept: 3 · 2</text>

  <line x1="726" y1="92" x2="766" y2="92" stroke="#b85a2b" stroke-width="3.5" marker-end="url(#arrS)"/>

  <!-- Run 3 -->
  <rect x="774" y="8" width="332" height="168" rx="12" fill="#fdf0ee" stroke="#c0392b" stroke-width="3"/>
  <text x="940" y="38" text-anchor="middle" font-size="20" font-weight="800" fill="#a52a1d">Run 3 · DOI_KIEU=1</text>
  <text x="940" y="72" text-anchor="middle" font-size="17" fill="#333">floor: integer → smallint</text>
  <text x="940" y="104" text-anchor="middle" font-size="17" fill="#a52a1d" font-weight="700">No error, no warning, exit 0</text>
  <rect x="802" y="120" width="276" height="38" rx="8" fill="#c0392b"/>
  <text x="940" y="145" text-anchor="middle" font-size="17" font-weight="800" fill="#fff" font-family="Menlo,monospace">floor: 0 · 0 (WIPED!)</text>
</svg>`;

/* Slide 17: Real incident — GitLab.com, 31 January 2017. */
const gitlabSvg = () => `<svg viewBox="0 0 1110 202" width="1110" height="202" font-family="Arial">
  <defs><marker id="arrGL" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#b85a2b"/></marker></defs>
  <!-- Box 1: Primary wiped -->
  <rect x="6" y="8" width="360" height="186" rx="12" fill="#fdf0ee" stroke="#c0392b" stroke-width="3"/>
  <text x="186" y="40" text-anchor="middle" font-size="20" font-weight="800" fill="#a52a1d">1. Wrong directory deleted</text>
  <text x="186" y="74" text-anchor="middle" font-size="17" fill="#333">Late-night replication fix:</text>
  <text x="186" y="102" text-anchor="middle" font-size="17" fill="#333">deleted <tspan font-weight="800" fill="#a52a1d">primary DB</tspan> data dir</text>
  <text x="186" y="130" text-anchor="middle" font-size="17" fill="#555">(believed it was secondary)</text>
  <rect x="34" y="146" width="304" height="34" rx="7" fill="#c0392b"/>
  <text x="186" y="169" text-anchor="middle" font-size="17" font-weight="800" fill="#fff">~6 hours of live data lost</text>

  <line x1="370" y1="101" x2="396" y2="101" stroke="#b85a2b" stroke-width="3.5" marker-end="url(#arrGL)"/>

  <!-- Box 2: 5 backup paths failed -->
  <rect x="402" y="8" width="320" height="186" rx="12" fill="#fff7ef" stroke="#e08a1e" stroke-width="2.5"/>
  <text x="562" y="40" text-anchor="middle" font-size="20" font-weight="800" fill="#b85a2b">2. Five backup paths</text>
  <g transform="translate(426,66)">
    <circle cx="24" cy="24" r="20" fill="#fdf0ee" stroke="#c0392b" stroke-width="2.5"/><text x="24" y="31" text-anchor="middle" font-size="20" font-weight="800" fill="#c0392b">✗</text>
    <circle cx="80" cy="24" r="20" fill="#fdf0ee" stroke="#c0392b" stroke-width="2.5"/><text x="80" y="31" text-anchor="middle" font-size="20" font-weight="800" fill="#c0392b">✗</text>
    <circle cx="136" cy="24" r="20" fill="#fdf0ee" stroke="#c0392b" stroke-width="2.5"/><text x="136" y="31" text-anchor="middle" font-size="20" font-weight="800" fill="#c0392b">✗</text>
    <circle cx="192" cy="24" r="20" fill="#fdf0ee" stroke="#c0392b" stroke-width="2.5"/><text x="192" y="31" text-anchor="middle" font-size="20" font-weight="800" fill="#c0392b">✗</text>
    <circle cx="248" cy="24" r="20" fill="#fdf0ee" stroke="#c0392b" stroke-width="2.5"/><text x="248" y="31" text-anchor="middle" font-size="20" font-weight="800" fill="#c0392b">✗</text>
  </g>
  <text x="562" y="142" text-anchor="middle" font-size="17" fill="#333">None worked well enough</text>
  <text x="562" y="168" text-anchor="middle" font-size="17" font-weight="700" fill="#b85a2b">to restore directly</text>

  <line x1="726" y1="101" x2="752" y2="101" stroke="#b85a2b" stroke-width="3.5" marker-end="url(#arrGL)"/>

  <!-- Box 3: Manual snapshot -->
  <rect x="758" y="8" width="346" height="186" rx="12" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="931" y="40" text-anchor="middle" font-size="20" font-weight="800" fill="#1f6b40">3. Impact &amp; restore</text>
  <text x="931" y="76" text-anchor="middle" font-size="17" fill="#333">Restored from a manual</text>
  <text x="931" y="102" text-anchor="middle" font-size="17" fill="#333">snapshot ~6 hours earlier:</text>
  <text x="931" y="138" text-anchor="middle" font-size="16" font-weight="800" fill="#a52a1d">~5,000 projects · 5,000 comments</text>
  <text x="931" y="166" text-anchor="middle" font-size="16" font-weight="800" fill="#a52a1d">~700 new user accounts lost</text>
</svg>`;

/* Crisp 1-accent-color line icons for icards. */
const icoLink = iconSvg('<path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71"/><path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71"/>', '#336791', 38);
const icoLock = iconSvg('<rect x="3" y="11" width="18" height="11" rx="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/>', '#e08a1e', 38);
const icoClock = iconSvg('<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>', '#2f7d4f', 38);
const icoEye = iconSvg('<path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7-10-7-10-7z"/><circle cx="12" cy="12" r="3"/>', '#336791', 38);
const icoCopy = iconSvg('<rect x="9" y="9" width="12" height="12" rx="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/>', '#e08a1e', 38);
const icoUndo = iconSvg('<path d="M3 7v6h6"/><path d="M21 17a9 9 0 0 0-9-9 9 9 0 0 0-6 2.3L3 13"/>', '#2f7d4f', 38);

export const slides = lamDeck({ chuong: 'Chapter 6 — Databases in Nest', bai: '6.3' }, [
  {
    cover: true,
    t: 'TypeORM in Nest:<br>the JPA-like option',
    sub: 'Entities, repositories, relations &amp; migrations —<br>and the one setting that destroys data quietly.',
  },

  {
    t: 'What you will get from this lesson',
    body: `
<ul style="font-size:22px">
  <li><b>Why learn TypeORM?</b> This course uses Prisma for lab-booking, but many Nest codebases at work use <b>TypeORM</b> — and it maps closely to Spring / JPA.</li>
  <li><b>Core Nest wiring</b>: ${c('forRootAsync')}, ${c('forFeature')}, ${c('@InjectRepository')} and ${c('DataSource.transaction')}.</li>
  <li><b>The silent killer</b>: real experiment proving how ${c('synchronize: true')} wipes column data on a type change.</li>
  <li><b>Safe migrations</b>: generating, reviewing, hand-editing, and guarding startup with ${c('showMigrations()')}.</li>
</ul>
${bang(
  ['Spring / JPA concept', 'TypeORM equivalent', 'Role'],
  [
    ['@Entity · @Column · @ManyToOne', '@Entity · @Column · @ManyToOne', 'Map classes + decorators to tables &amp; FKs'],
    ['JpaRepository&lt;T, ID&gt;', 'Repository&lt;T&gt; + @InjectRepository', 'Per-entity CRUD &amp; query provider'],
    ['EntityManager', 'EntityManager (inside ds.transaction)', 'Unit of work bound to a transaction'],
    ['@Version · @CreationTimestamp', '@VersionColumn · @CreateDateColumn', 'Optimistic locking &amp; audit timestamp'],
    ['spring.jpa.hibernate.ddl-auto=update', 'synchronize: true', 'Auto-ALTER at boot — forbidden in prod!'],
  ],
  { crit: true, co: 18, cap: 'Coming from Spring Boot / JPA? Almost every concept translates 1-to-1:' },
)}`,
  },

  {
    t: 'Everyday analogy: a builder who reads your drawing',
    body: `
${builderSvg()}
${box('Why this analogy matters', `Moving a window on the drawing (<b>renaming a column</b>) can be harmless. Changing “oak floor” to “pine floor” (<b>changing a column type</b>) makes ${c('synchronize: true')} rip out the floor — furniture and all. A <b>migration</b> lets you say: <i>“no — sand and re-varnish, keep the furniture.”</i>`, 'lam')}`,
  },

  {
    t: 'How TypeORM fits into a NestJS application',
    body: `
${layers(
  [
    { t: 'Nest Service', s: 'RoomsService · BookingsService', ben: '@InjectRepository(Entity) · DataSource', mau: '#e08a1e' },
    { t: 'Repository&lt;T&gt; / EntityManager', s: 'find · save · ds.transaction(m)', ben: 'Registered per module via forFeature()', mau: '#336791' },
    { t: 'DataSource', s: 'pool + entity metadata', ben: 'Created once via forRootAsync()', mau: '#b85a2b' },
    { t: 'PostgreSQL', s: 'rooms · bookings · migrations', ben: 'Real tables, constraints &amp; SQL', mau: '#2f7d4f' },
  ],
  { bh: 66, gap: 26, fs: 21, mui: ['injects & calls', 'borrows connection', 'executes SQL'] },
)}
${box('Shared Nest discipline', 'Even though the API looks like JPA instead of Prisma, every Chapter 6 rule stays identical: <b>one DataSource</b>, <b>fail fast</b>, <b>short transactions</b>, and <b>constraints in PostgreSQL</b>.', 'xanh')}`,
  },

  {
    t: 'Step 1a: Entities — classes + decorators = tables',
    body: `
${erdSvg()}
${ts(`// entities.ts — like JPA: class + decorators => table
@Entity('rooms')
export class Room {
  @PrimaryGeneratedColumn() id: number;
  @Column({ unique: true }) code: string;
  @Column(process.env.DOI_TEN ? { name: 'seats' } : {}) capacity: number;
  @Column({ type: process.env.DOI_KIEU ? 'smallint' : 'integer', default: 0 })
  floor: number;
  @OneToMany(() => Booking, (b) => b.room) bookings: Booking[];
}`, { sm: true, hl: [6, 7, 8] })}
${box('Simulated future edits', `Two env switches simulate real schema changes later in this lesson: ${c('DOI_TEN=1')} renames ${c('capacity')} → ${c('seats')}; ${c('DOI_KIEU=1')} shrinks ${c('floor')} from ${c('integer')} to ${c('smallint')}.`, 'lam')}`,
  },

  {
    t: 'Step 1b: The Booking entity & relations',
    body: `
${ts(`@Entity('bookings')
export class Booking {
  @PrimaryGeneratedColumn() id: number;
  @ManyToOne(() => Room, (r) => r.bookings, { nullable: false }) room: Room;
  @Column() studentId: string;
  @Column({ type: 'timestamptz' }) start: Date;
  @Column({ type: 'timestamptz' }) end: Date;
  @Column({ default: 'PENDING' }) status: string;
  @VersionColumn() version: number;
  @CreateDateColumn({ type: 'timestamptz' }) createdAt: Date;
}`, { sm: true, hl: [4, 9, 10] })}
${icards([
  [icoLink, '@ManyToOne owns the FK', `Creates ${c('roomId')} on ${c('bookings')} referencing ${c('rooms.id')}. Option ${c('nullable: false')} enforces <b>NOT NULL</b> in PostgreSQL.`],
  [icoLock, '@VersionColumn()', `Same as JPA ${c('@Version')} — auto-increments on update for <b>optimistic locking</b> (covered in Lesson 6.5).`],
  [icoClock, '@CreateDateColumn', `Same as Hibernate ${c('@CreationTimestamp')} — stored as ${c('timestamptz')} so timestamps stay timezone-safe.`],
], 3, { fs: 18 })}`,
  },

  {
    t: 'Step 2a: Wiring TypeORM into Nest',
    body: `
${wiringSvg()}
${ts(`@Injectable()
class RoomsService {
  constructor(@InjectRepository(Room) private readonly rooms: Repository<Room>) {}
  list() { return this.rooms.find({ order: { id: 'ASC' } }); }
}
@Module({ imports: [TypeOrmModule.forFeature([Room, Booking])], providers: [RoomsService] })
class RoomsModule {}
@Module({ imports: [
  TypeOrmModule.forRootAsync({ useFactory: () => ({   // real app: inject: [ConfigService]
    type: 'postgres', url: process.env.TYPEORM_URL, entities: [Room, Booking],
    synchronize: true,                                // ⚠ alters DB at boot — demo only!
    logging: process.env.SQL ? ['schema', 'query'] : ['schema'],
  }) }), RoomsModule ] }) class AppModule {}`, { sm: true, hl: [3, 6, 9, 11] })}`,
  },

  {
    t: 'What happens when you forget forFeature?',
    body: `
${runTs(
  `const thieu = process.env.KICH === 'thieu-feature';
@Module({ imports: thieu ? [] : [TypeOrmModule.forFeature([Booking])],
  providers: [BookingsService] })
class BookingsModule {}`,
  `$ KICH=thieu-feature node dist/b63/repo.js
[Nest] ERROR [ExceptionHandler] UnknownDependenciesException [Error]:
  Nest can't resolve dependencies of the BookingsService (?, DataSource).
  Please make sure that the argument "BookingRepository" at index [0]
  is available in the BookingsModule module.
Potential solutions:
- Is BookingsModule a valid NestJS module?
- If "BookingRepository" is a provider, is it part of BookingsModule?
  type: 'BookingsService',`,
  { hl: [2], hlOut: [2, 3, 4] },
)}
${box('Read the token name in the error', `Nest names the exact missing token: ${c('"BookingRepository"')} at index ${c('[0]')}. That is what ${c('@InjectRepository(Booking)')} asks for — and ${c('TypeOrmModule.forFeature([Booking])')} is what registers it in that module.`, 'do2')}`,
  },

  {
    t: 'Step 2b: Transactions with EntityManager',
    body: `
${runTs(
  `// BookingsService — constructor(@InjectRepository(Booking) bookings, ds: DataSource)
async dat(roomId: number) {
  return this.ds.transaction(async (m) => {          // m = transaction EntityManager
    const room = await m.findOneByOrFail(Room, { id: roomId });
    return m.save(Booking, { room, studentId: 'SE170001', start, end });
  });
}
lichCuaPhong(roomId: number) {
  return this.bookings.find({ where: { room: { id: roomId } }, relations: { room: true } });
}`,
  `$ SQL=1 node dist/b63/repo.js
query: START TRANSACTION
query: SELECT "Room"."id" AS "Room_id", … FROM "rooms" "Room" WHERE (("Room"."id" = $1)) LIMIT 1
query: INSERT INTO "bookings"("studentId", "start", "end", "status", "version", "createdAt", "roomId")
       VALUES ($1, $2, $3, DEFAULT, 1, DEFAULT, $4) RETURNING "id", "status", "version", "createdAt"
query: COMMIT
đã đặt booking 1 · version 1
lịch phòng 1: 1 booking · phòng của booking đầu: AL-301`,
  { hl: [3, 4, 5], hlOut: [2, 6, 7] },
)}`,
  },

  {
    t: 'Trap: calling this.bookings inside ds.transaction',
    body: `
${txLeakSvg()}
${vsd(
  ts(`this.ds.transaction(async (m) => {
  const r = await m.findOneByOrFail(Room, { id });
  // BUG: uses default repo on OTHER conn!
  return this.bookings.save({ room: r, … });
});`, { sm: true, hl: [4] }),
  ts(`this.ds.transaction(async (m) => {
  const r = await m.findOneByOrFail(Room, { id });
  // SAFE: uses m bound to this transaction
  return m.save(Booking, { room: r, … });
});`, { sm: true, hl: [4] }),
  '✗ Wrong — leaks outside transaction',
  '✓ Right — stays on transaction manager m',
)}
<p style="font-size:20px;margin:0">Same leak as calling ${c('PrismaService')} inside ${c('$transaction')} (Lesson 6.2). Want Spring-style ${c('@Transactional')}? <b>nestjs-cls</b> has a TypeORM adapter for it.</p>`,
  },

  {
    t: 'Experiment: synchronize: true on live data',
    body: `
${syncExpSvg()}
${term(`$ node dist/b63/sync.js                      # Run 1: empty DB
creating a new table: public.rooms  /  public.bookings  /  FK on "bookings"
phòng: [{"id":1,"code":"AL-301","capacity":30,"floor":3},{"id":2,"code":"BE-205","capacity":24,"floor":2}]
$ DOI_TEN=1 node dist/b63/sync.js            # Run 2: rename column { name: "seats" }
renaming column "capacity" in "rooms" to "seats"
phòng: [{"id":1,"code":"AL-301","capacity":30,"floor":3},{"id":2,"code":"BE-205","capacity":24,"floor":2}]
$ DOI_TEN=1 DOI_KIEU=1 node dist/b63/sync.js # Run 3: floor integer -> smallint
columns changed in "rooms". updating: floor
phòng: [{"id":1,"code":"AL-301","capacity":30,"floor":0},{"id":2,"code":"BE-205","capacity":24,"floor":0}]`, { sm: true, hl: [5, 8, 9] })}
<p style="font-size:20px;margin:0">Note Run 2: older folklore says TypeORM <i>always</i> drops on rename — <b>TypeORM 1.1</b> ran ${c('RENAME')} and kept data. <b>Measure, don't repeat.</b> Then Run 3 wiped every floor to 0 silently.</p>`,
  },

  {
    t: 'Behind Run 3: why floor silently became 0',
    body: `
${term(`$ SQL=1 DOI_KIEU=1 node dist/b63/sync.js | grep ALTER
query: ALTER TABLE "rooms" DROP COLUMN "floor"
query: ALTER TABLE "rooms" ADD "floor" smallint NOT NULL DEFAULT '0'
phòng: [{"id":1,"code":"AL-301","capacity":30,"floor":0},{"id":2,"code":"BE-205","capacity":24,"floor":0}]`, { sm: true, hl: [2, 3, 4] })}
${vsd(
  `<p style="font-size:19px;margin:0"><b>What ${c('synchronize: true')} ran</b></p><p style="font-size:18px;margin:6px 0 0">${c('DROP COLUMN "floor"')}<br>then ${c('ADD "floor" smallint DEFAULT 0')}</p><p style="font-size:18px;margin:6px 0 0">Every existing row loses its floor value and gets the default <b>0</b> — exit code 0, zero warnings.</p>`,
  `<p style="font-size:19px;margin:0"><b>What PostgreSQL can actually do</b></p><p style="font-size:18px;margin:6px 0 0">${c('ALTER TABLE "rooms" ALTER COLUMN "floor" TYPE smallint')}</p><p style="font-size:18px;margin:6px 0 0">Converts the column <b>in place</b> — floors <b>3</b> and <b>2</b> survive untouched.</p>`,
  '✗ Destructive auto-diff',
  '✓ In-place PostgreSQL ALTER',
)}
${box('Production rule', `${c('synchronize: true')} (like Hibernate's ${c('ddl-auto=update')}) is allowed <b>only on a throw-away local DB</b>. Everywhere else — staging and production — use <b>migrations</b>.`, 'do2')}`,
  },

  {
    t: 'Step 3a: Migrations with the TypeORM CLI',
    body: `
${runTs(
  `// data-source.ts — shared config for TypeORM CLI (migration:generate / migration:run)
import 'reflect-metadata';
import { DataSource } from 'typeorm';
import { Booking, Room } from './entities.js';
export default new DataSource({
  type: 'postgres', url: process.env.TYPEORM_URL, entities: [Room, Booking],
  migrations: ['dist/b63/migrations/*.js'], synchronize: false,
});`,
  `$ npx typeorm migration:run -d dist/b63/data-source.js
query: CREATE TABLE "migrations" ("id" SERIAL NOT NULL, "timestamp" bigint NOT NULL, …)
0 migrations are already loaded in the database.
1 migrations were found in the source code.
query: CREATE TABLE "rooms" ("id" SERIAL NOT NULL, "code" character varying NOT NULL, …)
query: CREATE TABLE "bookings" ("id" SERIAL NOT NULL, "studentId" character varying NOT NULL, …)
query: INSERT INTO "migrations"("timestamp", "name") VALUES ($1, $2) -- [1795477430968,"Init1795477430968"]
Migration Init1795477430968 has been executed successfully.`,
  { hl: [7], hlOut: [2, 7, 8] },
)}
${box('Tracking history', `TypeORM creates a ${c('"migrations"')} table and inserts a row for every executed migration so each one runs <b>once</b>.`, 'lam')}`,
  },

  {
    t: 'Step 3b: Review generated migration drafts',
    body: `
${flow([
  { t: '1. Edit entity', s: 'floor → smallint', mau: '#336791' },
  { t: '2. Generate draft', s: 'migration:generate', mau: '#e08a1e' },
  { t: '3. Review &amp; edit', s: 'fix DROP + ADD', mau: '#c0392b' },
  { t: '4. Apply safely', s: 'migration:run', mau: '#2f7d4f' },
], { h: 130, fs: 21 })}
${term(`$ DOI_KIEU=1 npx typeorm migration:generate -d dist/b63/data-source.js src/b63/migrations/FloorSmallint
Migration /home/sv/app/src/b63/migrations/1795477457606-FloorSmallint.ts has been generated successfully.
$ grep query src/b63/migrations/1795477457606-FloorSmallint.ts
7:        await queryRunner.query(\`ALTER TABLE "rooms" DROP COLUMN "floor"\`);
8:        await queryRunner.query(\`ALTER TABLE "rooms" ADD "floor" smallint NOT NULL DEFAULT '0'\`);
12:       await queryRunner.query(\`ALTER TABLE "rooms" DROP COLUMN "floor"\`);
13:       await queryRunner.query(\`ALTER TABLE "rooms" ADD "floor" integer NOT NULL DEFAULT '0'\`);`, { sm: true, hl: [4, 5] })}
${box('Same generator, huge difference', 'The CLI emitted the <b>exact same destructive SQL</b> that synchronize ran — the difference is that it is now <b>a file on disk you can read and fix</b> before it ever touches data.', 'do2')}`,
  },

  {
    t: 'Rewriting the draft — floors 3 and 2 survive',
    body: `
${ts(`public async up(queryRunner: QueryRunner): Promise<void> {
  // hand-edited: convert column type IN PLACE to keep data (generator emitted DROP + ADD)
  await queryRunner.query(\`ALTER TABLE "rooms" ALTER COLUMN "floor" TYPE smallint\`);
}
public async down(queryRunner: QueryRunner): Promise<void> {
  await queryRunner.query(\`ALTER TABLE "rooms" ALTER COLUMN "floor" TYPE integer\`);
}`, { sm: true, hl: [3, 6] })}
${term(`$ npx typeorm migration:run -d dist/b63/data-source.js
1 migrations are new migrations must be executed.
query: ALTER TABLE "rooms" ALTER COLUMN "floor" TYPE smallint
Migration FloorSmallint1795477457606 has been executed successfully.
$ psql -c "SELECT code, floor, pg_typeof(floor) FROM rooms"
  code  | floor | pg_typeof
--------+-------+-----------
 AL-301 |     3 | smallint
 BE-205 |     2 | smallint`, { sm: true, hl: [3, 8, 9] })}
${box('Ownership rule', 'A generated migration is only a <b>draft</b>. The developer who commits it owns every SQL statement inside it.', 'xanh')}`,
  },

  {
    t: 'Prisma 7 vs TypeORM 1.1',
    body: `
${bang(
  ['Criterion', 'Prisma 7', 'TypeORM 1.1'],
  [
    ['Model lives in', `${c('schema.prisma')} (its own schema language)`, 'TypeScript classes + decorators'],
    ['Query results', `Plain objects, types computed per query (${c('select')})`, 'Entity class instances'],
    ['Migrations', `${c('migrate dev')} / ${c('deploy')}, plain SQL files`, `${c('migration:generate')} / ${c('run')}, TypeScript files`],
    ['Feels like', 'A strongly-typed query builder', 'JPA / Hibernate (EntityManager, repositories, lazy relations)'],
    ['Nest integration', `Write ${c('PrismaService')} yourself (Lesson 6.1)`, `Official ${c('@nestjs/typeorm')} module`],
  ],
  { crit: true, co: 20 },
)}
${box('Which should you pick?', 'Both are production-ready. On a new project pick one with your team; on an existing project learn the one it uses. Every Nest pattern of Chapter 6 — <b>one client, fail fast, short transactions, DB constraints, HTTP error mapping</b> — stays the same.', 'xanh')}`,
  },

  {
    t: 'Real incident: GitLab.com, 31 January 2017',
    body: `
${gitlabSvg()}
${icards([
  [icoEye, '1. Reviewed', 'Schema and DB changes live in a migration file reviewed in a PR — never blind auto-ALTER or ad-hoc midnight commands.'],
  [icoCopy, '2. Rehearsed on a copy', 'Run and verify migrations on a staging copy or snapshot before touching live customer tables.'],
  [icoUndo, '3. Reversible', 'Write a real ' + c('down()') + ' plan and test your backup restore regularly — untested backups are not backups.'],
], 3, { fs: 18 })}
${box('Lesson from the postmortem', 'The takeaway is not “type more carefully”. Production database changes must be <b>reviewed, rehearsed on a copy, and reversible</b> — exactly what migrations give you and ' + c('synchronize') + ' does not.', 'do2')}`,
  },

  {
    t: 'On the job: day-one audit & key terms',
    body: `
${two(
  cot(
    `<p style="margin:0;font-weight:800;color:#b85a2b;font-size:21px">Day 1 on a legacy Nest codebase</p>`,
    steps([
      `Search the repo for ${c('synchronize')}.`,
      `If ${c('true')} — or an env var that could be ${c('true')} in staging — <b>raise it immediately</b>.`,
      `Generate a <b>baseline migration</b> from prod before anyone edits an entity.`,
    ]),
    box('Why baseline first?', 'Turning off ' + c('synchronize') + ' without a baseline leaves migration history empty — future diffs try to recreate existing tables.', 'lam'),
  ),
  bang(
    ['Key term', 'Meaning'],
    [
      [c('forRoot(Async)'), 'Creates app-wide DataSource (pool + metadata) once'],
      [c('forFeature'), 'Registers Repository&lt;T&gt; for @InjectRepository'],
      [c('EntityManager'), 'Unit-of-work API bound to ds.transaction(m)'],
      [c('synchronize'), 'Auto-ALTER on boot; type change ⇒ DROP + ADD'],
      [c('migration:run'), 'Runs pending migrations &amp; logs in "migrations"'],
      [c('showMigrations()'), 'Returns true if pending migrations exist'],
    ],
    { crit: true, co: 17 },
  ),
)}
${box('Quick day-one check', `Run ${c('grep -rn "synchronize" src/')} on any existing Nest repo — confirm ${c('synchronize: false')} (or omitted) in every non-test config, and verify a ${c('migrations/')} folder exists before opening a schema PR.`, 'xanh')}`,
  },

  {
    t: 'Exercise & solution: fail fast on pending migrations',
    body: `
${ts(`@Injectable()
class MigrationGuard implements OnApplicationBootstrap {
  constructor(private readonly ds: DataSource) {}
  async onApplicationBootstrap() {
    if (await this.ds.showMigrations()) // true = code has migrations not yet run on DB
      throw new Error('DB chưa chạy hết migration — chạy "typeorm migration:run" trước khi triển khai');
    new Logger('MigrationGuard').log('lược đồ DB khớp với mã');
  }
}`, { sm: true, hl: [5, 6] })}
${term(`$ node dist/b63/bt.js; echo "mã thoát $?"          # fresh DB, 2 pending migrations
Error: DB chưa chạy hết migration — chạy "typeorm migration:run" trước khi triển khai
mã thoát 1
$ npx typeorm migration:run -d dist/b63/data-source.js && node dist/b63/bt.js
[Nest] LOG [MigrationGuard] lược đồ DB khớp với mã
[Nest] LOG [NestApplication] Nest application successfully started +1ms`, { sm: true, hl: [2, 3, 5] })}
${box('Why not migrationsRun: true?', `Running migrations automatically on boot causes <b>multiple replicas starting together to race</b>. Refuse to start on pending migrations (exit 1), and run ${c('migration:run')} as a <b>separate deploy step</b> (Lesson 11.3).`, 'lam')}`,
  },

  {
    t: 'Check yourself',
    to: true,
    giua: true,
    body: `
<ol>
  <li>Why is ${c('synchronize: true')} forbidden in production, even if renaming a column kept data?</li>
  <li>What is the difference between ${c('TypeOrmModule.forRootAsync')} and ${c('TypeOrmModule.forFeature')}?</li>
  <li>Inside ${c('dataSource.transaction(async (m) => …)')}, why must you call ${c('m.save()')} instead of ${c('this.bookings.save()')}?</li>
</ol>
${box('Answers', `1) It applies unreviewed schema diffs at startup; on a column type change it runs ${c('DROP COLUMN')} + ${c('ADD')}, silently wiping live data to the default. 2) ${c('forRootAsync')} builds one app-wide ${c('DataSource')}; ${c('forFeature')} registers ${c('Repository<T>')} tokens inside a feature module for ${c('@InjectRepository')}. 3) ${c('m')} is bound to the transaction's connection; ${c('this.bookings')} uses a separate pool connection and leaks outside the transaction.`, 'xanh')}`,
  },

  {
    t: 'Summary',
    giua: true,
    body: `
<ul>
  <li><b>JPA-like mapping</b>: ${c('@Entity')}, ${c('@ManyToOne')}, ${c('@VersionColumn')}, ${c('Repository<T>')}, ${c('EntityManager')}</li>
  <li><b>Nest wiring</b>: ${c('forRootAsync')} once, ${c('forFeature')} per module, ${c('@InjectRepository')} in services</li>
  <li><b>Transactions</b>: use the callback's ${c('EntityManager')} (${c('m')}), never the injected repository directly</li>
  <li><b>Never ${c('synchronize: true')} outside disposable local DBs</b>: type changes emit ${c('DROP COLUMN')} + ${c('ADD')}</li>
  <li><b>Migrations</b>: treat generated files as drafts, hand-edit destructive SQL, guard boot with ${c('showMigrations()')}</li>
</ul>
${box('Go deeper', 'Compare with <b>Spring Boot 6.3</b> (JPA relations), <b>Spring Boot 8.1</b> (Flyway vs ddl-auto), and <b>Prisma ORM 6.5</b> (production migrations) on cuongthai.com. Next: <b>Lesson 6.4</b>.', 'lam')}`,
  },
]);
