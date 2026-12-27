/**
 * sb-08-2 — Spring Boot · Chapter 8 · Lesson 8.2 "Writing versioned migration scripts" (slide EN, kiểu FU).
 * Nguồn: ngu-canh/bai-web.html (Spring Boot 4.1.2, Flyway 12.4.0, PostgreSQL 16.15, Prisma 7.10.1 trên Node 22).
 */
import { lamDeck, sql, java, term, tbl, bang, two, cot, box, steps, icards, iconSvg, flow, kw, vsd, c, cap } from './_sb-chung.mjs';

export const deck = {
  key: 'sb-08-2',
  code: 'SB 8.2',
  title: 'Writing versioned migration scripts',
  sub: 'Naming · flyway_schema_history · checksums · failure & rollback',
};

/* SVG 1 — Everyday analogy: signed work orders & checksum stamp. */
const workOrderSvg = () => `<svg viewBox="0 0 1110 275" width="1110" height="275" font-family="Arial">
  <defs>
    <marker id="arB" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#2f7d4f"/></marker>
    <marker id="arR" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#c0392b"/></marker>
    <marker id="arO" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#b85a2b"/></marker>
  </defs>
  <rect x="10" y="10" width="330" height="255" rx="12" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <text x="175" y="40" text-anchor="middle" font-size="20" font-weight="800" fill="#245077">Building Alpha binder</text>
  <rect x="28" y="56" width="294" height="72" rx="9" fill="#fff" stroke="#b85a2b" stroke-width="2.5"/>
  <text x="175" y="84" text-anchor="middle" font-size="17" font-weight="800" fill="#b85a2b">Order 01 — signed &amp; locked</text>
  <text x="175" y="110" text-anchor="middle" font-size="16" fill="#555">"Room 301 holds 30 people"</text>
  <line x1="175" y1="130" x2="175" y2="168" stroke="#b85a2b" stroke-width="3" marker-end="url(#arO)"/>
  <text x="232" y="154" text-anchor="middle" font-size="16" font-weight="700" fill="#b85a2b">never edit</text>
  <rect x="28" y="174" width="294" height="74" rx="9" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="175" y="202" text-anchor="middle" font-size="17" font-weight="800" fill="#1f6b40">Order 03 — new amendment</text>
  <text x="175" y="228" text-anchor="middle" font-size="16" fill="#555">"Change room 301 to 200"</text>

  <line x1="340" y1="211" x2="380" y2="211" stroke="#2f7d4f" stroke-width="3.5" marker-end="url(#arB)"/>

  <rect x="385" y="10" width="330" height="255" rx="12" fill="#fff7ef" stroke="#e08a1e" stroke-width="2.5"/>
  <text x="550" y="40" text-anchor="middle" font-size="20" font-weight="800" fill="#b85a2b">Building Beta (already ran)</text>
  <rect x="403" y="56" width="294" height="72" rx="9" fill="#fff" stroke="#e08a1e" stroke-width="2"/>
  <text x="550" y="84" text-anchor="middle" font-size="17" font-weight="700" fill="#404040">Already followed Order 01</text>
  <text x="550" y="110" text-anchor="middle" font-size="16" fill="#666">Will NEVER re-read Order 01</text>
  <rect x="403" y="174" width="294" height="74" rx="9" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="550" y="202" text-anchor="middle" font-size="17" font-weight="800" fill="#1f6b40">Reads only new Order 03</text>
  <text x="550" y="228" text-anchor="middle" font-size="16" fill="#555">Both buildings now match</text>

  <rect x="760" y="10" width="340" height="255" rx="12" fill="#fdf0ee" stroke="#c0392b" stroke-width="2.5"/>
  <text x="930" y="40" text-anchor="middle" font-size="20" font-weight="800" fill="#a52a1d">Receptionist's stamp</text>
  <rect x="778" y="56" width="304" height="72" rx="9" fill="#fff" stroke="#c0392b" stroke-width="2"/>
  <text x="930" y="84" text-anchor="middle" font-size="17" font-weight="700" fill="#404040">If Order 01 text changes:</text>
  <text x="930" y="110" text-anchor="middle" font-size="16" fill="#666">Content stamp (checksum) fails</text>
  <line x1="930" y1="130" x2="930" y2="168" stroke="#c0392b" stroke-width="3" marker-end="url(#arR)"/>
  <rect x="778" y="174" width="304" height="74" rx="9" fill="#fff" stroke="#c0392b" stroke-width="3"/>
  <text x="930" y="202" text-anchor="middle" font-size="18" font-weight="800" fill="#c0392b">WORK STOPS AT ONCE</text>
  <text x="930" y="228" text-anchor="middle" font-size="16" fill="#555">until someone explains why</text>
</svg>`;

/* SVG 2 — Filename anatomy: V1__create_labs.sql. */
const namingSvg = () => `<svg viewBox="0 0 1110 172" width="1110" height="172" font-family="Arial">
  <g font-family="Menlo,monospace" font-size="32" font-weight="800" text-anchor="middle">
    <rect x="239" y="12" width="58" height="56" rx="10" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
    <text x="268" y="51" fill="#245077">V</text>
    <rect x="307" y="12" width="70" height="56" rx="10" fill="#fff7ef" stroke="#e08a1e" stroke-width="2.5"/>
    <text x="342" y="51" fill="#b85a2b">1</text>
    <rect x="387" y="12" width="86" height="56" rx="10" fill="#fdf0ee" stroke="#c0392b" stroke-width="3"/>
    <text x="430" y="51" fill="#c0392b">__</text>
    <rect x="483" y="12" width="262" height="56" rx="10" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
    <text x="614" y="51" fill="#1f6b40">create_labs</text>
    <rect x="755" y="12" width="116" height="56" rx="10" fill="#f3f0ea" stroke="#777" stroke-width="2.5"/>
    <text x="813" y="51" fill="#404040">.sql</text>
  </g>
  <line x1="268" y1="68" x2="110" y2="112" stroke="#336791" stroke-width="2.5"/>
  <line x1="342" y1="68" x2="330" y2="112" stroke="#e08a1e" stroke-width="2.5"/>
  <line x1="430" y1="68" x2="555" y2="112" stroke="#c0392b" stroke-width="2.5"/>
  <line x1="614" y1="68" x2="780" y2="112" stroke="#2f7d4f" stroke-width="2.5"/>
  <line x1="813" y1="68" x2="1000" y2="112" stroke="#777" stroke-width="2.5"/>
  <g text-anchor="middle">
    <text x="110" y="134" font-size="18" font-weight="800" fill="#245077">Prefix</text>
    <text x="110" y="158" font-size="16" fill="#555">V = versioned</text>
    <text x="330" y="134" font-size="18" font-weight="800" fill="#b85a2b">Version</text>
    <text x="330" y="158" font-size="16" fill="#555">1, 1.1, 2_1, timestamp</text>
    <text x="555" y="134" font-size="18" font-weight="800" fill="#c0392b">TWO underscores</text>
    <text x="555" y="158" font-size="16" fill="#555">never a single _</text>
    <text x="780" y="134" font-size="18" font-weight="800" fill="#1f6b40">Description</text>
    <text x="780" y="158" font-size="16" fill="#555">_ becomes spaces</text>
    <text x="1000" y="134" font-size="18" font-weight="800" fill="#404040">Extension</text>
    <text x="1000" y="158" font-size="16" fill="#555">plain .sql file</text>
  </g>
</svg>`;

/* SVG 4 — Checksum mismatch: history table vs edited script on disk. */
const checksumSvg = () => `<svg viewBox="0 0 1110 168" width="1110" height="168" font-family="Arial">
  <defs>
    <marker id="arCk" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#c0392b"/></marker>
  </defs>
  <rect x="10" y="12" width="356" height="144" rx="12" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <text x="188" y="44" text-anchor="middle" font-size="19" font-weight="800" fill="#245077">flyway_schema_history</text>
  <text x="188" y="78" text-anchor="middle" font-size="17" font-family="Menlo,monospace" fill="#404040">V1__create_labs.sql</text>
  <text x="188" y="118" text-anchor="middle" font-size="19" font-family="Menlo,monospace" font-weight="800" fill="#245077">Applied: -74141479</text>

  <line x1="366" y1="84" x2="416" y2="84" stroke="#c0392b" stroke-width="3.5" marker-end="url(#arCk)"/>
  <rect x="422" y="28" width="266" height="112" rx="12" fill="#fdf0ee" stroke="#c0392b" stroke-width="3"/>
  <text x="555" y="68" text-anchor="middle" font-size="20" font-weight="800" fill="#c0392b">CRC32 MISMATCH</text>
  <text x="555" y="102" text-anchor="middle" font-size="17" font-weight="700" fill="#a52a1d">App refuses to start</text>
  <line x1="744" y1="84" x2="694" y2="84" stroke="#c0392b" stroke-width="3.5" marker-end="url(#arCk)"/>

  <rect x="744" y="12" width="356" height="144" rx="12" fill="#fff7ef" stroke="#e08a1e" stroke-width="2.5"/>
  <text x="922" y="44" text-anchor="middle" font-size="19" font-weight="800" fill="#b85a2b">V1 on disk (edited)</text>
  <text x="922" y="78" text-anchor="middle" font-size="16" font-family="Menlo,monospace" fill="#404040">capacity between 1 and 200</text>
  <text x="922" y="118" text-anchor="middle" font-size="19" font-family="Menlo,monospace" font-weight="800" fill="#c0392b">Local: -1974585943</text>
</svg>`;

/* SVG 5 — Rule 3: out-of-order late branch V2_1 after V3. */
const outOfOrderSvg = () => `<svg viewBox="0 0 1110 172" width="1110" height="172" font-family="Arial">
  <defs>
    <marker id="arM" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#336791"/></marker>
    <marker id="arR5" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#c0392b"/></marker>
    <marker id="arO5" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#e08a1e"/></marker>
  </defs>
  <text x="12" y="52" font-size="18" font-weight="800" fill="#336791">main</text>
  <rect x="85" y="20" width="112" height="50" rx="9" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <text x="141" y="52" text-anchor="middle" font-size="20" font-weight="800" fill="#245077">V1</text>
  <line x1="197" y1="45" x2="248" y2="45" stroke="#336791" stroke-width="3" marker-end="url(#arM)"/>

  <rect x="253" y="20" width="112" height="50" rx="9" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <text x="309" y="52" text-anchor="middle" font-size="20" font-weight="800" fill="#245077">V2</text>
  <line x1="365" y1="45" x2="416" y2="45" stroke="#336791" stroke-width="3" marker-end="url(#arM)"/>

  <rect x="421" y="20" width="144" height="50" rx="9" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="3"/>
  <text x="493" y="52" text-anchor="middle" font-size="20" font-weight="800" fill="#1f6b40">V3 (now)</text>

  <text x="12" y="140" font-size="17" font-weight="800" fill="#b85a2b">late PR</text>
  <path d="M309,70 L309,134 L355,134" fill="none" stroke="#e08a1e" stroke-width="3" stroke-dasharray="6 4" marker-end="url(#arO5)"/>
  <rect x="360" y="108" width="260" height="50" rx="9" fill="#fff7ef" stroke="#e08a1e" stroke-width="2.5"/>
  <text x="490" y="140" text-anchor="middle" font-size="16" font-family="Menlo,monospace" font-weight="800" fill="#b85a2b">V2_1__add_booking_note</text>

  <line x1="620" y1="124" x2="674" y2="48" stroke="#c0392b" stroke-width="3" marker-end="url(#arR5)"/>
  <line x1="620" y1="134" x2="674" y2="134" stroke="#e08a1e" stroke-width="3" marker-end="url(#arO5)"/>

  <rect x="680" y="12" width="420" height="68" rx="10" fill="#fdf0ee" stroke="#c0392b" stroke-width="2.5"/>
  <text x="890" y="42" text-anchor="middle" font-size="18" font-weight="800" fill="#c0392b">Default: BLOCKED (2.1 &lt; 3)</text>
  <text x="890" y="66" text-anchor="middle" font-size="16" fill="#555">FlywayValidateException on startup</text>

  <rect x="680" y="96" width="420" height="68" rx="10" fill="#fff7ef" stroke="#e08a1e" stroke-width="2.5"/>
  <text x="890" y="126" text-anchor="middle" font-size="18" font-weight="800" fill="#b85a2b">out-of-order=true: WARN</text>
  <text x="890" y="150" text-anchor="middle" font-size="16" fill="#555">Runs V2.1, reports "now at v2.1"</text>
</svg>`;

/* SVG 6 — Hacker corner: Salesforce Pardot incident (17 May 2019). */
const incidentSvg = () => `<svg viewBox="0 0 1110 144" width="1110" height="144" font-family="Arial">
  <defs>
    <marker id="arInc" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#c0392b"/></marker>
  </defs>
  <rect x="10" y="14" width="242" height="116" rx="12" fill="#fff7ef" stroke="#b85a2b" stroke-width="2.5"/>
  <text x="131" y="42" text-anchor="middle" font-size="16" font-weight="700" fill="#b85a2b">17 MAY 2019</text>
  <text x="131" y="74" text-anchor="middle" font-size="20" font-weight="800" fill="#262626">Faulty DB script</text>
  <text x="131" y="104" text-anchor="middle" font-size="16" fill="#555">Salesforce Pardot</text>

  <line x1="252" y1="72" x2="286" y2="72" stroke="#c0392b" stroke-width="3" marker-end="url(#arInc)"/>

  <rect x="292" y="14" width="242" height="116" rx="12" fill="#fdf0ee" stroke="#c0392b" stroke-width="2.5"/>
  <text x="413" y="42" text-anchor="middle" font-size="16" font-weight="700" fill="#c0392b">IMPACT</text>
  <text x="413" y="74" text-anchor="middle" font-size="20" font-weight="800" fill="#a52a1d">All-data R/W</text>
  <text x="413" y="104" text-anchor="middle" font-size="16" fill="#555">ignores permissions</text>

  <line x1="534" y1="72" x2="568" y2="72" stroke="#c0392b" stroke-width="3" marker-end="url(#arInc)"/>

  <rect x="574" y="14" width="242" height="116" rx="12" fill="#fdf0ee" stroke="#c0392b" stroke-width="2.5"/>
  <text x="695" y="42" text-anchor="middle" font-size="16" font-weight="700" fill="#c0392b">RESPONSE</text>
  <text x="695" y="74" text-anchor="middle" font-size="20" font-weight="800" fill="#a52a1d">All orgs blocked</text>
  <text x="695" y="104" text-anchor="middle" font-size="16" fill="#555">~1 day service outage</text>

  <line x1="816" y1="72" x2="850" y2="72" stroke="#c0392b" stroke-width="3" marker-end="url(#arInc)"/>

  <rect x="856" y="14" width="242" height="116" rx="12" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <text x="977" y="42" text-anchor="middle" font-size="16" font-weight="700" fill="#336791">TAKEAWAY</text>
  <text x="977" y="74" text-anchor="middle" font-size="20" font-weight="800" fill="#245077">No hacker needed</text>
  <text x="977" y="104" text-anchor="middle" font-size="16" fill="#555">unreviewed script only</text>
</svg>`;

export const slides = lamDeck({ chuong: 'Chapter 8 — Migrations with Flyway', bai: '8.2' }, [
  {
    cover: true,
    t: 'Writing versioned<br>migration scripts',
    sub: 'Naming, flyway_schema_history, checksums,<br>and every rule broken on purpose.',
  },

  {
    t: 'What you will get from this lesson',
    giua: true,
    body: `<p style="font-size:23px;margin:0">A migration is a plain SQL file with a version in its name. Instead of only showing the happy path, we read Flyway’s real logs and break every rule on purpose.</p>` +
    icards([
      [iconSvg('<path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/><line x1="8" y1="13" x2="16" y2="13"/><line x1="8" y1="17" x2="13" y2="17"/>', '#336791'),
        'Naming contract & SQL',
        'How <code class="i">V1__…sql</code>, <code class="i">R__…sql</code>, and <code class="i">U1__…sql</code> work — and what two real migrations look like.'],
      [iconSvg('<rect x="3" y="4" width="18" height="16" rx="2"/><line x1="3" y1="10" x2="21" y2="10"/><line x1="9" y1="4" x2="9" y2="20"/>', '#e08a1e'),
        'Startup log & history table',
        'Every step Flyway runs at boot, line by line, and what it stores in <code class="i">flyway_schema_history</code>.'],
      [iconSvg('<path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/>', '#c0392b'),
        'Three rules broken live',
        'Edit an applied file, misname a script, merge an older version — and see the exact errors.'],
      [iconSvg('<polyline points="23 4 23 10 17 10"/><path d="M20.49 15a9 9 0 1 1-2.12-9.36L23 10"/>', '#2f7d4f'),
        'Failures, security & Prisma',
        'Transactional DDL rollback, <code class="i">clean</code>, the Salesforce Pardot incident, and how Prisma Migrate compares.'],
    ], 2, { fs: 21 }) +
    box('Real runs — nothing invented', 'Every log, checksum, and error in this lesson was copied from a real run of <b>Spring Boot 4.1.2</b>, <b>Flyway 12.4.0</b>, and <b>PostgreSQL 16.15</b> (plus <b>Prisma 7.10.1</b> on Node 22).', 'lam'),
  },

  {
    t: 'Everyday example: signed work orders',
    body: `${workOrderSvg()}
<p style="font-size:22px;margin:0">A migration is a <b>signed work order</b>: once executed, you never rewrite it — you add a new order to change the result.</p>
${two(
  box('Roll forward, never rewrite', 'Building Beta already ran Order 01 and will never re-read it. Only a <b>new Order 03</b> brings both buildings into sync.', 'xanh'),
  box('The stamp is the checksum', 'If Order 01’s wording changes after execution, the receptionist spots the mismatch and <b>halts work</b> immediately.', 'do2'),
)}`,
  },

  {
    t: 'Naming: the contract with Flyway',
    body: `${namingSvg()}
${bang(['Pattern', 'Kind', 'When it runs'], [
  [c('V1__create_labs.sql'), '<b>Versioned</b>', 'Runs <b>once</b>, in version order. Version can be <code class="i">1</code>, <code class="i">1.1</code>, <code class="i">2_1</code> (= 2.1), or a timestamp.'],
  [c('R__lab_summary.sql'), '<b>Repeatable</b>', 'No version. Runs <b>after</b> all V files, and again whenever its content changes (lesson 8.3).'],
  [c('U1__…sql'), '<b>Undo</b>', 'Flyway <b>paid editions only</b>. In practice, teams roll forward with a new <code class="i">V</code> script.'],
], { co: 19, crit: true })}
${box('Why the name matters', 'Flyway parses the filename to decide <b>type</b>, <b>order</b>, and <b>description</b> — a wrong separator silently breaks that contract.', 'lam')}`,
  },

  {
    t: 'Two real migrations: V1 and V2',
    body: two(
      cot(
        cap('<b>V1__create_labs.sql</b> — labs table'),
        sql(`-- V1: labs table
create table labs (
  id       bigint generated by default
           as identity primary key,
  code     varchar(20)  not null unique,
  name     varchar(100) not null,
  capacity int not null check (capacity > 0)
);`, { sm: true }),
        box('Auto-named check constraint', 'PostgreSQL names the inline <code class="i">check (capacity &gt; 0)</code> as <code class="i">labs_capacity_check</code> — you will drop and tighten it in V3.', 'lam'),
      ),
      cot(cap('<b>V2__create_bookings.sql</b> — bookings + index'), sql(`-- V2: bookings table
create table bookings (
  id           bigint generated by default
               as identity primary key,
  lab_id       bigint not null references labs,
  student_code varchar(8)  not null,
  start_at     timestamp   not null,
  end_at       timestamp   not null,
  status       varchar(20) not null
               default 'PENDING',
  check (end_at > start_at)
);
create index idx_bookings_lab_start
  on bookings (lab_id, start_at);`, { sm: true })),
    ) +
    box('Plain SQL in Git', 'No DSL to learn: every migration is standard SQL with constraints and indexes, reviewed in pull requests alongside the Java code.', 'xanh'),
  },

  {
    t: 'First start: what Flyway does, in order',
    body: `${flow([
      { t: '1. History', s: 'create if missing', mau: '#336791' },
      { t: '2. Validate', s: 'disk vs table', mau: '#e08a1e' },
      { t: '3. Lock &amp; Migrate', s: '1 tx per script', mau: '#2f7d4f' },
      { t: '4. Record', s: 'checksum + time', mau: '#336791' },
    ], { h: 132, fs: 21 })}
${steps([
  'Sees <code class="i">flyway_schema_history</code> missing and creates it in the same schema (<code class="i">public</code>).',
  '<b>Validates</b> scripts on disk against recorded rows (none yet on an empty schema).',
  'Acquires a <b>lock</b> so two starting instances wait instead of racing, then runs each pending script in version order — <b>one transaction per file</b> on PostgreSQL.',
  'Inserts one history row per script: rank, version, description, script, checksum, user, duration (ms), and success.',
])}
${box('On the next restart', 'No new files → <code class="i">Schema "public" is up to date. No migration necessary.</code> — the <b>history table</b> decides, not the tables themselves.', 'lam')}`,
  },

  {
    t: 'Reading the startup log & history table',
    body: `${term(`INFO  JdbcTableSchemaHistory : Schema history table "public"."flyway_schema_history" does not exist yet
INFO  DbValidate : Successfully validated 2 migrations (execution time 00:00.020s)
INFO  JdbcTableSchemaHistory : Creating Schema History table "public"."flyway_schema_history" ...
INFO  DbMigrate : Current version of schema "public": << Empty Schema >>
INFO  DbMigrate : Migrating schema "public" to version "1 - create labs"
INFO  DbMigrate : Migrating schema "public" to version "2 - create bookings"
INFO  DbMigrate : Successfully applied 2 migrations ..., now at version v2 (execution time 00:00.931s)`, { sm: true, hl: [4, 7], title: 'Spring Boot 4.1.2 · Flyway 12.4.0 · PostgreSQL 16.15' })}
${tbl(['rank', 'ver', 'description', 'type', 'script', 'checksum', 'user', 'ms', 'ok'], [
  ['1', '1', 'create labs', 'SQL', 'V1__create_labs.sql', '-74141479', 'postgres', '893', 'true'],
  ['2', '2', 'create bookings', 'SQL', 'V2__create_bookings.sql', '-312475528', 'postgres', '38', 'true'],
], { cap: 'flyway_schema_history after first boot', o: [[0, 5], [1, 5]] })}
<p style="font-size:21px;margin:0">Keep those two highlighted <b>checksums</b> (<code class="i">-74141479</code>, <code class="i">-312475528</code>) in mind — Flyway checks them on <b>every</b> future startup.</p>`,
  },

  {
    t: 'Rule 1: never edit a migration that ran',
    body: `${term(`Migration checksum mismatch for migration version 1
-> Applied to database : -74141479
-> Resolved locally    : -1974585943
Either revert the changes to the migration, or run repair to update the schema history.
Caused by: ...FlywayValidateException: Validate failed: Migrations have failed validation`, { sm: true, hl: [1, 2, 3], title: 'teammate changed capacity > 0 to capacity between 1 and 200 in V1' })}
${checksumSvg()}
${box('The real fix is right in the message', '<b>Revert V1</b> to its applied version and put the tightened check in a <b>new migration (V3)</b>. Editing V1 never re-runs it on databases that already passed V1.', 'do2')}`,
  },

  {
    t: 'What changes a CRC32 checksum?',
    body: `${bang(['Change to V1__create_labs.sql', 'Local checksum', 'Startup result', 'Why'], [
  ['Edit SQL (<code class="i">between 1 and 200</code>)', '<span class="do">-1974585943</span>', '<span class="do">FAILS</span>', 'Script content changed vs <code class="i">-74141479</code>'],
  ['Convert LF → Windows <b>CRLF</b>', '<span class="xanh">-74141479</span>', '<span class="xanh">PASSES</span>', 'Flyway hashes <b>line by line</b> (ignores line endings)'],
  ['Add <b>one comment line</b>', '<span class="do">635141799</span>', '<span class="do">FAILS</span>', 'Comments are <b>part of the script</b>'],
], { co: 19, crit: true })}
${two(
  cot(cap('Windows CRLF — unchanged'), term(`INFO  DbValidate : Successfully validated 2
  migrations (execution time 00:00.028s)
INFO  DbMigrate : Current version ...: 2
INFO  DbMigrate : Schema "public" is up to
  date. No migration necessary.`, { sm: true, title: 'CRLF test' })),
  cot(cap('+1 comment line — mismatch'), term(`Migration checksum mismatch for version 1
-> Applied to database : -74141479
-> Resolved locally    : 635141799`, { sm: true, hl: [2, 3], title: 'comment test' })),
)}
${box('Practical rule for teams', 'Git line-ending conversions (<code class="i">LF</code> ↔ Windows <code class="i">CRLF</code>) will <b>not</b> break deploys — but never “tidy up” comments or formatting inside an already-applied script.', 'lam')}`,
  },

  {
    t: 'Using repair & FlywayMigrationStrategy',
    body: two(
      cot(
        cap('Hook before default <code class="i">migrate()</code> in Spring Boot'),
        java(`@Bean
FlywayMigrationStrategy chienLuoc(
    @Value("\${c8.chien-luoc:migrate}") String cl) {
  return flyway -> { switch (cl) {
    case "repair-migrate" -> {
      System.out.println("repair: "
        + flyway.repair().repairActions);
      flyway.migrate();
    }
    case "validate" -> flyway.validateWithResult();
    case "info"     -> flyway.info().all();
    default         -> flyway.migrate();
  }};
}`, { sm: true, hl: [5, 6, 7, 8] }),
      ),
      cot(
        cap('Output with <code class="i">repair-migrate</code>'),
        term(`INFO  DbRepair : Successfully repaired
  "public"."flyway_schema_history" (00:00.071s).
repair: [Aligned applied migration checksums]
INFO  DbMigrate : Schema "public" is up to date.
  [1, 635141799]
  [2, -312475528]`, { sm: true, hl: [3, 5], title: 'repair output' }),
        box('Use repair with extreme care', '<code class="i">repair</code> overwrites the stored checksum — it <b>hides</b> differences instead of fixing them. Use only for harmless edits (a comment typo) when every DB is identical. <b>Never leave a repair strategy in production code.</b>', 'do2'),
      ),
    ),
  },

  {
    t: 'Rule 2: a misnamed file is silence',
    body: `${bang(['File added after V2', 'Mistake', 'What Flyway did (default)'], [
  [c('V3_add_building.sql'), 'Only <b>one</b> underscore (<code class="i">_</code>)', '<span class="do">Silently skipped</span> (1 INFO line)'],
  [c('v4__add_floor.sql'), 'Lower-case <code class="i">v</code>', '<span class="do">Silently skipped</span> (1 INFO line)'],
  [c('V5__add_note.SQL'), 'Upper-case <code class="i">.SQL</code>', '<span class="xanh">Executed!</span> DB jumped straight to <b>v5</b>'],
], { co: 19, crit: true })}
${term(`INFO  ResourceNameValidator : Set 'validateMigrationNaming' to true to fail fast ...
INFO  DbValidate : Successfully validated 3 migrations (execution time 00:00.025s)
INFO  DbMigrate : Current version of schema "public": 2
INFO  DbMigrate : Migrating schema "public" to version "5 - add note"
INFO  DbMigrate : Successfully applied 1 migration ..., now at version v5 (00:00.013s)`, { sm: true, hl: [1, 4, 5], title: 'default behaviour — no error thrown' })}
${box('The trap', 'Because the database is already at <b>version 5</b>, renaming <code class="i">V3_add_building.sql</code> to <code class="i">V3__add_building.sql</code> later will <b>still fail</b> — version 3 is now older than 5!', 'do2')}`,
  },

  {
    t: 'Turn silent skips into a startup error',
    giua: true,
    body: `${vsd(
      `<p style="margin:0;font-size:21px"><b>Default:</b> <code class="i">validate-migration-naming=false</code></p>
<p style="margin:8px 0 0;font-size:19px">Bad filenames log a single <code class="i">INFO</code> line and vanish while later migrations run ahead.</p>`,
      `<p style="margin:0;font-size:21px"><b>Every project:</b> <code class="i">validate-migration-naming=true</code></p>
<p style="margin:8px 0 0;font-size:19px">Startup <b>fails fast</b> and lists every invalid SQL filename before anything runs.</p>`,
      '✗ Silent skip (default)',
      '✓ Fail fast (recommended)',
    )}
${term(`Invalid SQL filenames found:
Invalid versioned migration name format: V3_add_building.sql
  (could not recognise version number 3_add_building)
Unrecognised migration name format: v4__add_floor.sql`, { sm: true, hl: [1, 2, 4], title: 'spring.flyway.validate-migration-naming=true' })}
${box('One line in application.yml', 'Set <code class="i">spring.flyway.validate-migration-naming=true</code> in <b>every</b> Spring Boot project so a missing underscore never slips into staging or production.', 'xanh')}`,
  },

  {
    t: 'Rule 3: versions only go up',
    body: `${outOfOrderSvg()}
${term(`$ # DB is at V3; add V2_1__add_booking_note.sql and restart
Detected resolved migration not applied to database: 2.1.
Caused by: ...FlywayValidateException: Validate failed: Migrations have failed validation
$ # restart with spring.flyway.out-of-order=true
WARN  DbMigrate : outOfOrder mode is active. Migration of schema "public" may not be reproducible.
INFO  DbMigrate : Migrating schema "public" to version "2.1 - add booking note" [out of order]
INFO  DbMigrate : Successfully applied 1 migration ..., now at version v2.1 (00:00.019s)`, { sm: true, hl: [2, 5, 7], title: 'late branch merged after V3' })}
${box('Avoid out-of-order in practice', 'DBs that ran V3→V2.1 and fresh DBs running V2.1→V3 may diverge (and notice the odd <code class="i">now at version v2.1</code>). <b>Renumber to V4 before merging</b> — or use timestamps (<code class="i">V20261120_0930__…</code>) on busy teams.', 'xanh')}`,
  },

  {
    t: 'When a migration fails halfway',
    body: `${sql(`-- V4: lab types (typo in line 4: cod instead of code)
create table lab_types (code varchar(10) primary key, label varchar(50) not null);
alter table labs add column type_code varchar(10) references lab_types;
update labs set type_code = 'IOT' where cod = 'IOT-01';`, { sm: true, hl: [4] })}
${two(
  cot(
    term(`INFO  DbMigrate : Migrating ... "4 - lab types"
ERROR DbMigrate : Migration ... "4 - lab types"
  failed! Changes successfully rolled back.
SQL State  : 42703
Message    : ERROR: column "cod" does not exist
Location   : .../V4__lab_types.sql   Line : 4`, { sm: true, hl: [2, 3, 5], title: 'Flyway failure output' }),
    box('Clean rollback on PostgreSQL', 'Both <code class="i">create table</code> and <code class="i">alter table</code> rolled back with the failed <code class="i">update</code> — fix the typo and restart.', 'xanh'),
  ),
  cot(
    tbl(['version', 'script', 'success'], [
      ['1', 'V1__create_labs.sql', 't'],
      ['2', 'V2__create_bookings.sql', 't'],
      ['3', 'V3__add_building.sql', 't'],
    ], { cap: 'flyway_schema_history (no V4 row)' }),
    tbl(['Schema', 'Name', 'Type'], [
      ['public', 'bookings', 'table'],
      ['public', 'flyway_schema_history', 'table'],
      ['public', 'labs', 'table'],
    ], { cap: 'psql \\dt (no lab_types table)' }),
  ),
)}`,
  },

  {
    t: 'Transactional DDL & the clean danger',
    giua: true,
    body: `${bang(['Criterion', 'PostgreSQL', 'MySQL / Oracle'], [
  ['<b>DDL in a transaction?</b>', '<span class="xanh">Yes</span> — transactional DDL', '<span class="do">No</span> — each DDL statement auto-commits'],
  ['<b>Halfway failure leaves</b>', 'Nothing: schema &amp; history untouched', 'Half-applied tables + a <code class="i">failed</code> history row'],
  ['<b>Recovery</b>', 'Fix the SQL typo and restart', 'Manual SQL cleanup + <code class="i">flyway repair</code>'],
], { co: 20, crit: true })}
${two(
  cot(cap('<b>flyway clean</b> — disabled by default since Flyway 9'), term(`clean: Unable to execute clean as it has
  been disabled with the
  'flyway.cleanDisabled' property.`, { sm: true, hl: [1, 3], title: 'clean protection' })),
  box('Never enable clean in shared config', '<code class="i">flyway clean</code> <b>drops every object</b> in the configured schemas. Never put <code class="i">clean-disabled=false</code> in a shared file — drop &amp; recreate your laptop DB manually instead.', 'do2'),
)}
<p style="font-size:19px;margin:0;color:#555"><i>Note:</i> Lesson 8.4 shows the one PostgreSQL statement that cannot run inside a transaction either.</p>`,
  },

  {
    t: 'Hacker corner: root access to your data',
    body: `${incidentSvg()}
${icards([
  [iconSvg('<path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/>', '#336791'),
    'Review like security code',
    'Treat <code class="i">db/migration</code> as privileged code — restrict who can approve and merge into it.'],
  [iconSvg('<ellipse cx="12" cy="5" rx="9" ry="3"/><path d="M21 12c0 1.66-4 3-9 3s-9-1.34-9-3"/><path d="M3 5v14c0 1.66 4 3 9 3s9-1.34 9-3V5"/>', '#2f7d4f'),
    'Test on a production copy',
    'Run every migration against a staging copy of production data before touching live users.'],
  [iconSvg('<rect x="3" y="11" width="18" height="11" rx="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/>', '#c0392b'),
    'Isolate permission changes',
    'Never bundle <code class="i">GRANT</code>/<code class="i">REVOKE</code> or role/permission data updates with unrelated schema work.'],
  [iconSvg('<polyline points="20 6 9 17 4 12"/>', '#e08a1e'),
    'Fail CI on checksum drift',
    'Let your CI pipeline fail immediately if an already-applied migration changes (lesson 8.4).'],
], 2, { fs: 19 })}`,
  },

  {
    t: 'Compared with Node.js (Prisma Migrate)',
    body: two(
      cot(
        cap('Real run: Prisma 7.10.1 on Node 22'),
        term(`$ npx prisma migrate deploy
Applying migration \`20261120000000_init\`
All migrations have been successfully applied.
# append 1 comment line to migration.sql
$ npx prisma migrate deploy
No pending migrations to apply.
$ npx prisma migrate status
Database schema is up to date!
migration_name      | checksum         | steps
--------------------+------------------+------
20261120000000_init | ed7ae0f759792fa0 |     1`, { sm: true, hl: [6, 8, 11], title: 'Prisma 7.10.1 · _prisma_migrations' }),
      ),
      cot(
        cap('Same lesson, stricter default'),
        bang(['Feature', 'Flyway 12.4.0', 'Prisma 7.10.1'], [
          ['History table', c('flyway_schema_history'), c('_prisma_migrations')],
          ['Checksum', 'CRC32 (line-based)', 'SHA-256'],
          ['Edit applied file', '<span class="xanh">Blocked on every boot</span> (incl. prod)', '<span class="do">deploy &amp; status stay silent</span>'],
          ['Who catches it?', 'Every app start', 'Only <code class="i">migrate dev</code> (needs shadow DB)'],
        ], { co: 17, crit: true }),
      ),
    ) +
    box('Takeaway', 'The file’s SHA-256 changed from <code class="i">ed7ae0f7…</code> to <code class="i">68237006…</code>, yet Prisma <code class="i">deploy</code> and <code class="i">status</code> reported “up to date”. Flyway validates on <b>every startup</b>, including production.', 'lam'),
  },

  {
    t: 'At work & in interviews',
    body: `${icards([
      [iconSvg('<path d="M9 11l3 3L22 4"/><path d="M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11"/>', '#2f7d4f'),
        'PR review checklist',
        'One purpose per file · new file instead of edit · next free version on <code class="i">main</code> · tested on empty DB &amp; prod copy.'],
      [iconSvg('<line x1="6" y1="3" x2="6" y2="15"/><circle cx="18" cy="6" r="3"/><circle cx="6" cy="18" r="3"/><path d="M18 9a9 9 0 0 1-9 9"/>', '#336791'),
        'Two branches, both V7',
        'The second branch to merge must rename its file to <b>V8</b> before merging — or startup validation fails.'],
      [iconSvg('<circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/>', '#c0392b'),
        'Checksum mismatch?',
        'Ask <b>“who edited an applied migration and why?”</b> — not “how do I silence the error?”.'],
    ], 3, { fs: 18 })}
${bang(['Interview question', 'Crisp answer'], [
  ['How does Flyway know what to run?', 'Compares classpath scripts vs <code class="i">flyway_schema_history</code> (version, checksum, success), then runs pending files in order under a lock.'],
  ['What if you edit an applied migration?', 'Checksum mismatch at validation → app won’t start. Revert &amp; add a new V; <code class="i">repair</code> only for harmless edits.'],
  ['A migration fails halfway — what now?', 'PostgreSQL rolls back → fix &amp; restart. MySQL/Oracle → clean up applied DDL by hand, then <code class="i">repair</code>.'],
  ['How do branches avoid version clashes?', 'Renumber before merge or use timestamp versions; <code class="i">out-of-order</code> only as a rare exception.'],
], { co: 17, crit: true })}`,
  },

  {
    t: 'Practice (15 min): tighten capacity to 1–200',
    body: two(
      cot(
        box('Task — starting from a DB at V2', '<ol style="margin:4px 0 0;font-size:19px;gap:4px"><li>Restrict lab capacity to <b>1–200</b> so every existing DB receives it, <b>without touching V1</b>.</li><li>Prove inserting capacity <b>300</b> fails with <code class="i">labs_capacity_check</code>.</li></ol>', 'lam'),
        cap('<b>Solution: V3__capacity_limit.sql</b>'),
        sql(`-- V3: tighten capacity — NEW file, do not edit V1
alter table labs
  drop constraint labs_capacity_check,
  add constraint labs_capacity_check
    check (capacity between 1 and 200);`, { sm: true, hl: [3, 4, 5] }),
      ),
      cot(
        cap('Real run + proof in psql'),
        term(`INFO  DbMigrate : Migrating ... to
  "3 - capacity limit"
INFO  DbMigrate : Successfully applied 1
  migration ..., now at version v3 (00:00.009s)
$ psql -c "insert into labs (code, name, capacity)
  values ('BIG-01', 'Hội trường', 300)"
ERROR:  new row for relation "labs" violates
  check constraint "labs_capacity_check"
DETAIL:  Failing row contains
  (1, BIG-01, Hội trường, 300).`, { sm: true, hl: [4, 7, 8], title: 'V3 applied & verified' }),
        box('Why staging matters', 'Adding the check validates <b>existing rows</b> too — a row with capacity 250 makes V3 fail and roll back safely on staging.', 'xanh'),
      ),
    ),
  },

  {
    t: 'Check yourself',
    to: true,
    giua: true,
    body: `<ol>
<li>You add a comment to applied <code class="i">V1</code>; a teammate converts LF to CRLF. Which breaks startup?</li>
<li>Why is <code class="i">V3_add_building.sql</code> risky by default, and which flag catches it?</li>
<li>A migration fails on statement 3 of 3. How does recovery differ on <b>PostgreSQL</b> vs <b>MySQL</b>?</li>
</ol>
${box('Answers', '1) <b>The comment</b> changes the CRC32 checksum and halts boot; CRLF is ignored (line-based hash). 2) V3 is silently skipped while V5 runs, locking DB at v5 — set <code class="i">validate-migration-naming=true</code>. 3) PostgreSQL rolls back all DDL (fix &amp; restart); MySQL commits DDL per statement, needing manual cleanup + <code class="i">repair</code>.', 'xanh')}`,
  },

  {
    t: 'Summary',
    to: true,
    giua: true,
    body: `<ul>
<li>Boot: <b>history → validate → lock → 1 tx/file → record row</b></li>
<li>Never edit applied scripts; <b>CRLF ignored, comments count</b></li>
<li>Set <code class="i">validate-migration-naming=true</code> in every project</li>
<li>Renumber late PRs (avoid <code class="i">out-of-order</code>); keep <code class="i">clean</code> disabled</li>
<li>PostgreSQL rolls back failed DDL; review SQL like security code</li>
</ul>
<div style="display:flex;flex-wrap:wrap;gap:8px">${kw('V&lt;ver&gt;__&lt;desc&gt;.sql', 'runs once')} ${kw('CRC32', 'checksum')} ${kw('Transactional DDL', 'PostgreSQL')} ${kw('FlywayMigrationStrategy', 'boot hook')}</div>
${box('Next — Lesson 8.3', 'Repeatable migrations (<code class="i">R__…sql</code>) for views and functions — and when SQL re-runs on every change.', 'lam')}`,
  },
]);
