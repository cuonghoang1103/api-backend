/**
 * sb-08-1 — Spring Boot · Chapter 8 · Lesson 8.1 "Why not rely on Hibernate ddl-auto" (slide EN, kiểu FU).
 * Source: ngu-canh/bai-web.html. Real outputs from Spring Boot 4.1.2, Hibernate ORM 7.4.13.Final,
 * Flyway 12.4.0, PostgreSQL 16.15.
 */
import {
  lamDeck, java, sql, xml, term, psql, tbl, bang, two, box, steps, icards, iconSvg, flow, vsd, c, cap,
} from './_sb-chung.mjs';

export const deck = {
  key: 'sb-08-1',
  code: 'SB 8.1',
  title: 'Why not rely on Hibernate ddl-auto',
  sub: 'ddl-auto pitfalls · Flyway in Boot 4 · validate · least-privilege roles',
};

/* SVG 1 — Everyday analogy: Foreman (ddl-auto=update) vs Work-order binder (Flyway). */
const foremanVsBinder = () => `<svg viewBox="0 0 1110 285" width="1110" height="285" font-family="Arial">
  <defs>
    <marker id="sb8m1" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto">
      <path d="M0,0 L10,5 L0,10 z" fill="#c0392b"/>
    </marker>
    <marker id="sb8m2" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto">
      <path d="M0,0 L10,5 L0,10 z" fill="#2f7d4f"/>
    </marker>
  </defs>
  <rect x="10" y="6" width="530" height="273" rx="14" fill="#fdf0ee" stroke="#c0392b" stroke-width="2.5"/>
  <text x="275" y="38" text-anchor="middle" font-size="22" font-weight="800" fill="#a52a1d">Version A: Foreman (ddl-auto=update)</text>
  <rect x="30" y="60" width="195" height="72" rx="10" fill="#fff" stroke="#c0392b" stroke-width="2"/>
  <text x="127" y="90" text-anchor="middle" font-size="18" font-weight="700" fill="#262626">Today's drawing</text>
  <text x="127" y="114" text-anchor="middle" font-size="16" fill="#666">(Java @Entity)</text>
  <line x1="227" y1="96" x2="300" y2="96" stroke="#c0392b" stroke-width="3" marker-end="url(#sb8m1)"/>
  <text x="263" y="84" text-anchor="middle" font-size="16" font-weight="700" fill="#a52a1d">guesses</text>
  <rect x="308" y="60" width="212" height="72" rx="10" fill="#fff" stroke="#c0392b" stroke-width="2"/>
  <text x="414" y="90" text-anchor="middle" font-size="18" font-weight="700" fill="#262626">Building Alpha</text>
  <text x="414" y="114" text-anchor="middle" font-size="16" fill="#666">(live database)</text>
  <rect x="30" y="156" width="225" height="58" rx="10" fill="#fff" stroke="#e3a59c" stroke-width="2"/>
  <text x="142" y="191" text-anchor="middle" font-size="17" font-weight="700" fill="#a52a1d">No list of changes</text>
  <rect x="275" y="156" width="245" height="58" rx="10" fill="#fff" stroke="#e3a59c" stroke-width="2"/>
  <text x="397" y="191" text-anchor="middle" font-size="17" font-weight="700" fill="#a52a1d">Building Beta ≠ Alpha</text>
  <text x="275" y="256" text-anchor="middle" font-size="18" font-weight="700" fill="#a52a1d">Result: every environment drifts differently</text>

  <rect x="570" y="6" width="530" height="273" rx="14" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="835" y="38" text-anchor="middle" font-size="22" font-weight="800" fill="#1f6b40">Version B: Work-order binder (Flyway)</text>
  <rect x="590" y="58" width="225" height="44" rx="8" fill="#fff" stroke="#2f7d4f" stroke-width="2"/>
  <text x="702" y="86" text-anchor="middle" font-size="16" font-weight="700" fill="#262626">01 — build room 301</text>
  <rect x="590" y="110" width="225" height="44" rx="8" fill="#fff" stroke="#2f7d4f" stroke-width="2"/>
  <text x="702" y="138" text-anchor="middle" font-size="16" font-weight="700" fill="#262626">02 — add a door</text>
  <rect x="590" y="164" width="225" height="56" rx="8" fill="#eef4fa" stroke="#336791" stroke-width="2"/>
  <text x="702" y="188" text-anchor="middle" font-size="16" font-weight="700" fill="#245077">Reception binder</text>
  <text x="702" y="210" text-anchor="middle" font-size="16" font-family="Menlo,monospace" fill="#245077">flyway_schema_history</text>
  <path d="M815,80 H840 V132 H815" fill="none" stroke="#2f7d4f" stroke-width="2.5"/>
  <path d="M840,106 H858 V89 H884" fill="none" stroke="#2f7d4f" stroke-width="3" marker-end="url(#sb8m2)"/>
  <path d="M858,106 V179 H884" fill="none" stroke="#2f7d4f" stroke-width="3" marker-end="url(#sb8m2)"/>
  <rect x="890" y="58" width="190" height="62" rx="10" fill="#fff" stroke="#2f7d4f" stroke-width="2"/>
  <text x="985" y="84" text-anchor="middle" font-size="18" font-weight="700" fill="#262626">Building Alpha</text>
  <text x="985" y="107" text-anchor="middle" font-size="16" fill="#1f6b40">orders 01 → 02</text>
  <rect x="890" y="148" width="190" height="62" rx="10" fill="#fff" stroke="#2f7d4f" stroke-width="2"/>
  <text x="985" y="174" text-anchor="middle" font-size="18" font-weight="700" fill="#262626">Building Beta</text>
  <text x="985" y="197" text-anchor="middle" font-size="16" fill="#1f6b40">same 01 → 02</text>
  <text x="835" y="256" text-anchor="middle" font-size="18" font-weight="700" fill="#1f6b40">Result: every database ends up identical</text>
</svg>`;

/* SVG 2 — Four verdicts from the V1 → V2 ddl-auto=update experiment. */
const v2Anatomy = () => {
  const cols = [
    { x: 0, m: '#2f7d4f', bg: '#f1f9f4', h: '1 · Applied', code: 'code → varchar(50)', l1: 'Hibernate 7 DOES widen', l2: 'column types in update', l3: 'Measure your version' },
    { x: 282, m: '#e08a1e', bg: '#fff7ef', h: '2 · Applied, wrong', code: 'capacity ≠ seats', l1: 'Added empty seats col;', l2: 'left 30, 24, 16 orphaned', l3: 'App now sees 0 seats!' },
    { x: 564, m: '#c0392b', bg: '#fdf0ee', h: '3 · Failed quietly', code: 'building NOT NULL', l1: 'No default → PG refused', l2: 'Logged WARN &amp; kept going', l3: 'Crashed at first SELECT' },
    { x: 846, m: '#336791', bg: '#eef4fa', h: '4 · Never done', code: 'no drop · no history', l1: 'Never drops or moves data', l2: 'Never adds extra CHECKs', l3: 'Staging &amp; laptops drift' },
  ];
  return `<svg viewBox="0 0 1110 204" width="1110" height="204" font-family="Arial">` +
    cols.map((k) =>
      `<rect x="${k.x + 2}" y="4" width="260" height="196" rx="12" fill="${k.bg}" stroke="${k.m}" stroke-width="2.5"/>` +
      `<text x="${k.x + 132}" y="34" text-anchor="middle" font-size="19" font-weight="800" fill="${k.m}">${k.h}</text>` +
      `<rect x="${k.x + 16}" y="48" width="232" height="34" rx="7" fill="#fff" stroke="${k.m}" stroke-width="1.5"/>` +
      `<text x="${k.x + 132}" y="71" text-anchor="middle" font-size="16" font-weight="700" font-family="Menlo,monospace" fill="#262626">${k.code}</text>` +
      `<text x="${k.x + 132}" y="110" text-anchor="middle" font-size="16" fill="#333">${k.l1}</text>` +
      `<text x="${k.x + 132}" y="135" text-anchor="middle" font-size="16" fill="#333">${k.l2}</text>` +
      `<text x="${k.x + 132}" y="176" text-anchor="middle" font-size="16" font-weight="700" fill="${k.m}">${k.l3}</text>`,
    ).join('') + `</svg>`;
};

/* SVG 3 — What ddl-auto=validate catches vs what slips through the net. */
const validateNet = () => {
  const caught = [
    '✓ Missing table  (missing table [labs])',
    '✓ Missing or renamed column  ([name])',
    '✓ Incompatible column type',
    '✓ Fails fast at startup — never 500s users',
  ];
  const missed = [
    '✗ Wider integer types (int → bigint passed!)',
    '✗ CHECK and UNIQUE constraints',
    '✗ Column DEFAULT values &amp; NOT NULL',
    '✗ Missing or dropped indexes',
  ];
  return `<svg viewBox="0 0 1110 248" width="1110" height="248" font-family="Arial">
    <rect x="6" y="4" width="526" height="240" rx="14" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
    <text x="269" y="36" text-anchor="middle" font-size="22" font-weight="800" fill="#1f6b40">✓ Caught by ddl-auto=validate</text>
    ${caught.map((t, i) => `<rect x="24" y="${52 + i * 46}" width="490" height="38" rx="8" fill="#fff" stroke="#9fd0b2" stroke-width="1.5"/>` +
      `<text x="40" y="${77 + i * 46}" font-size="18" font-weight="700" fill="#1f6b40">${t}</text>`).join('')}
    <rect x="578" y="4" width="526" height="240" rx="14" fill="#fdf0ee" stroke="#c0392b" stroke-width="2.5"/>
    <text x="841" y="36" text-anchor="middle" font-size="22" font-weight="800" fill="#a52a1d">✗ Slips through the net</text>
    ${missed.map((t, i) => `<rect x="596" y="${52 + i * 46}" width="490" height="38" rx="8" fill="#fff" stroke="#e3a59c" stroke-width="1.5"/>` +
      `<text x="612" y="${77 + i * 46}" font-size="18" font-weight="700" fill="#a52a1d">${t}</text>`).join('')}
  </svg>`;
};

/* SVG 4 — GitLab 31 January 2017 database outage timeline. */
const gitlabTimeline = () => {
  const items = [
    { x: 0, m: '#e08a1e', bg: '#fff7ef', tag: '31 Jan 2017', t: 'Manual fix', l1: 'Fixing replication', l2: 'late at night' },
    { x: 288, m: '#c0392b', bg: '#fdf0ee', tag: 'Wrong host', t: 'Deleted PRIMARY', l1: '~300 GB data dir', l2: 'gone in seconds' },
    { x: 576, m: '#b85a2b', bg: '#fff7ef', tag: '0 / 5 backups', t: 'Silent failures', l1: 'Nightly pg_dump', l2: 'version mismatch' },
    { x: 864, m: '#336791', bg: '#eef4fa', tag: '6h-old copy', t: 'Data lost', l1: '6 hours of issues,', l2: 'MRs &amp; comments' },
  ];
  return `<svg viewBox="0 0 1110 198" width="1110" height="198" font-family="Arial">
    <defs>
      <marker id="sb8m3" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto">
        <path d="M0,0 L10,5 L0,10 z" fill="#b85a2b"/>
      </marker>
    </defs>
    ${items.map((it, i) =>
      `<rect x="${it.x + 2}" y="12" width="242" height="174" rx="12" fill="${it.bg}" stroke="${it.m}" stroke-width="2.5"/>` +
      `<rect x="${it.x + 42}" y="26" width="162" height="30" rx="15" fill="${it.m}"/>` +
      `<text x="${it.x + 123}" y="47" text-anchor="middle" font-size="16" font-weight="800" fill="#fff">${it.tag}</text>` +
      `<text x="${it.x + 123}" y="94" text-anchor="middle" font-size="21" font-weight="800" fill="#262626">${it.t}</text>` +
      `<text x="${it.x + 123}" y="130" text-anchor="middle" font-size="17" fill="#555">${it.l1}</text>` +
      `<text x="${it.x + 123}" y="156" text-anchor="middle" font-size="17" fill="#555">${it.l2}</text>` +
      (i < 3 ? `<line x1="${it.x + 246}" y1="99" x2="${it.x + 284}" y2="99" stroke="#b85a2b" stroke-width="3.5" marker-end="url(#sb8m3)"/>` : ''),
    ).join('')}
  </svg>`;
};

/* SVG 5 — Two-account least-privilege architecture (Flyway owner vs DML runtime role). */
const twoAccounts = () => `<svg viewBox="0 0 1110 214" width="1110" height="214" font-family="Arial">
  <defs>
    <marker id="sb8m4" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto">
      <path d="M0,0 L10,5 L0,10 z" fill="#e08a1e"/>
    </marker>
    <marker id="sb8m5" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto">
      <path d="M0,0 L10,5 L0,10 z" fill="#2f7d4f"/>
    </marker>
  </defs>
  <rect x="6" y="8" width="446" height="90" rx="12" fill="#fff7ef" stroke="#e08a1e" stroke-width="2.5"/>
  <text x="24" y="36" font-size="20" font-weight="800" fill="#b85a2b">Flyway (migration account)</text>
  <text x="24" y="62" font-size="16" font-family="Menlo,monospace" fill="#262626">spring.flyway.user = postgres</text>
  <text x="24" y="86" font-size="16" fill="#555">Owns schema · runs DDL migrations</text>

  <rect x="6" y="116" width="446" height="90" rx="12" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="24" y="144" font-size="20" font-weight="800" fill="#1f6b40">App runtime account</text>
  <text x="24" y="170" font-size="16" font-family="Menlo,monospace" fill="#262626">spring.datasource.username = labflow_app</text>
  <text x="24" y="194" font-size="16" fill="#555">DML only · never owns tables</text>

  <line x1="454" y1="53" x2="700" y2="53" stroke="#e08a1e" stroke-width="3.5" marker-end="url(#sb8m4)"/>
  <text x="577" y="42" text-anchor="middle" font-size="16" font-weight="700" fill="#b85a2b">CREATE · ALTER · DROP</text>

  <line x1="454" y1="146" x2="700" y2="146" stroke="#2f7d4f" stroke-width="3.5" marker-end="url(#sb8m5)"/>
  <text x="577" y="135" text-anchor="middle" font-size="16" font-weight="700" fill="#1f6b40">SELECT · INSERT · UPDATE</text>

  <line x1="454" y1="190" x2="700" y2="190" stroke="#c0392b" stroke-width="2.5" stroke-dasharray="7 5"/>
  <text x="577" y="180" text-anchor="middle" font-size="16" font-weight="700" fill="#c0392b">✗ DROP · ALTER · TRUNCATE</text>

  <rect x="708" y="16" width="396" height="182" rx="14" fill="#eef4fa" stroke="#336791" stroke-width="3"/>
  <text x="906" y="52" text-anchor="middle" font-size="22" font-weight="800" fill="#245077">PostgreSQL (public)</text>
  <rect x="732" y="72" width="348" height="44" rx="8" fill="#fff" stroke="#336791" stroke-width="1.8"/>
  <text x="906" y="100" text-anchor="middle" font-size="17" font-family="Menlo,monospace" fill="#262626">labs · bookings · lab_types</text>
  <rect x="732" y="130" width="348" height="44" rx="8" fill="#fff" stroke="#336791" stroke-width="1.8"/>
  <text x="906" y="158" text-anchor="middle" font-size="17" font-family="Menlo,monospace" fill="#245077">flyway_schema_history</text>
</svg>`;

/* SVG 6 — Conditional V4 migration converging drifted prod DB and clean new DB. */
const driftConvergence = () => `<svg viewBox="0 0 1110 206" width="1110" height="206" font-family="Arial">
  <defs>
    <marker id="sb8m6" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto">
      <path d="M0,0 L10,5 L0,10 z" fill="#b85a2b"/>
    </marker>
    <marker id="sb8m7" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto">
      <path d="M0,0 L10,5 L0,10 z" fill="#2f7d4f"/>
    </marker>
  </defs>
  <rect x="6" y="8" width="314" height="84" rx="12" fill="#fdf0ee" stroke="#c0392b" stroke-width="2.5"/>
  <text x="163" y="38" text-anchor="middle" font-size="18" font-weight="800" fill="#a52a1d">Drifted DB (hand-edited)</text>
  <text x="163" y="68" text-anchor="middle" font-size="16" font-family="Menlo,monospace" fill="#333">id, code, title, …</text>

  <rect x="6" y="114" width="314" height="84" rx="12" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <text x="163" y="144" text-anchor="middle" font-size="18" font-weight="800" fill="#245077">Brand-new DB (clean)</text>
  <text x="163" y="174" text-anchor="middle" font-size="16" font-family="Menlo,monospace" fill="#333">id, code, name, …</text>

  <line x1="322" y1="50" x2="374" y2="76" stroke="#b85a2b" stroke-width="3" marker-end="url(#sb8m6)"/>
  <line x1="322" y1="156" x2="374" y2="130" stroke="#b85a2b" stroke-width="3" marker-end="url(#sb8m6)"/>

  <rect x="380" y="16" width="334" height="174" rx="14" fill="#fff7ef" stroke="#e08a1e" stroke-width="3"/>
  <text x="547" y="48" text-anchor="middle" font-size="17" font-weight="800" font-family="Menlo,monospace" fill="#b85a2b">V4__undo_hand_rename.sql</text>
  <text x="547" y="80" text-anchor="middle" font-size="17" font-weight="700" fill="#262626">IF EXISTS column 'title'</text>
  <rect x="398" y="96" width="298" height="34" rx="7" fill="#fdf0ee" stroke="#e3a59c" stroke-width="1.5"/>
  <text x="547" y="119" text-anchor="middle" font-size="16" font-weight="700" fill="#a52a1d">true → rename title to name</text>
  <rect x="398" y="140" width="298" height="34" rx="7" fill="#eef4fa" stroke="#c9dbec" stroke-width="1.5"/>
  <text x="547" y="163" text-anchor="middle" font-size="16" font-weight="700" fill="#245077">false → do nothing (no error)</text>

  <line x1="716" y1="103" x2="766" y2="103" stroke="#2f7d4f" stroke-width="3.5" marker-end="url(#sb8m7)"/>

  <rect x="772" y="28" width="332" height="150" rx="14" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="3"/>
  <text x="938" y="64" text-anchor="middle" font-size="21" font-weight="800" fill="#1f6b40">Both DBs identical</text>
  <text x="938" y="98" text-anchor="middle" font-size="16" font-family="Menlo,monospace" fill="#262626">[id, code, name,</text>
  <text x="938" y="122" text-anchor="middle" font-size="16" font-family="Menlo,monospace" fill="#262626"> capacity, building]</text>
  <text x="938" y="158" text-anchor="middle" font-size="17" font-weight="800" fill="#1f6b40">✓ ddl-auto=validate passes</text>
</svg>`;

/* Crisp 1-accent inline icons for icards. */
const icoBan = iconSvg('<circle cx="12" cy="12" r="9"/><line x1="5.6" y1="5.6" x2="18.4" y2="18.4"/>', '#c0392b');
const icoRefresh = iconSvg('<path d="M21 12a9 9 0 1 1-2.6-6.4"/><polyline points="21 3 21 9 15 9"/>', '#336791');
const icoShield = iconSvg('<path d="M12 3l7 3v6c0 4.5-3 7.5-7 9-4-1.5-7-4.5-7-9V6l7-3z"/><polyline points="9 12 11 14 15 10"/>', '#2f7d4f');
const icoUsers = iconSvg('<circle cx="9" cy="8" r="3.5"/><path d="M2.5 19a6.5 6.5 0 0 1 13 0"/><circle cx="17" cy="9" r="2.5"/><path d="M17 13a4.5 4.5 0 0 1 4.5 6"/>', '#336791');
const icoSearch = iconSvg('<circle cx="11" cy="11" r="7"/><line x1="21" y1="21" x2="16.65" y2="16.65"/>', '#b85a2b');
const icoFlag = iconSvg('<path d="M5 3v18"/><path d="M5 4h11l-2 4 2 4H5"/>', '#2f7d4f');

export const slides = lamDeck({ chuong: 'Chapter 8 — Migrations with Flyway', bai: '8.1' }, [
  /* 1 — Cover */
  {
    cover: true,
    t: 'Why not rely on<br>Hibernate ddl-auto',
    sub: 'What ddl-auto=update really does to live data —<br>and how Flyway + validate replace it.',
  },

  /* 2 — Learning goals */
  {
    t: 'What you will get from this lesson',
    to: true,
    giua: true,
    body: `<p style="margin:0;font-size:24px;color:#555">Hand-run ${c('schema.sql')} and ${c('ddl-auto')} both break once a database holds real data:</p>` +
      steps([
        `See what ${c('ddl-auto=update')} does when renaming a field on live rows`,
        `Compare all four ${c('ddl-auto')} modes — and why ${c('validate')} is the one to keep`,
        `Wire <b>Flyway</b> in <b>Spring Boot 4</b> without the silent missing-starter trap`,
        `Know what ${c('validate')} catches — and what slips right through the net`,
        `Lock down production with <b>two DB accounts</b> and ${c('ALTER DEFAULT PRIVILEGES')}`,
      ]) + two(
        box(
          'Measured on a real stack',
          '<b>Spring Boot 4.1.2</b> · <b>Hibernate 7.4.13.Final</b> · <b>Flyway 12.4.0</b> · <b>PostgreSQL 16.15</b>.',
          'lam',
        ),
        box(
          'Production replacement',
          `Versioned SQL migrations via <b>Flyway</b> paired with ${c('ddl-auto=validate')} as the startup safety net.`,
          'xanh',
        ),
      ),
  },

  /* 3 — Everyday analogy first */
  {
    t: 'Everyday example first: foreman vs binder',
    body: `${foremanVsBinder()}
<p style="font-size:22px;margin:0">${c('ddl-auto=update')} is the foreman who edits from today's drawing. <b>Flyway</b> is the numbered work-order binder — and its table ${c('flyway_schema_history')} is the log at reception.</p>
${two(
  box('No history', 'Change Building Alpha by sight and you can never reproduce it reliably in Building Beta.', 'do2'),
  box('Repeatable history', 'Run the same numbered orders in order on any database and every copy ends up identical.', 'xanh'),
)}`,
  },

  /* 4 — Experiment V1 */
  {
    t: 'Experiment V1: starting clean with ddl-auto=update',
    body: `${java(`@Entity @Table(name = "labs")
public class Lab {
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
    Long id;
    @Column(nullable = false, unique = true, length = 20)
    String code;
    Integer capacity;
    // … constructor, toString
}`, { sm: true })}
${term(`DEBUG SQL : create table labs (id bigint generated by default as identity, capacity integer, …)
DEBUG SQL : alter table if exists labs add constraint UKlfu7lbuny1iu963fvyst98n2e unique (code)
…
DEBUG SQL : insert into labs (capacity,code) values (?,?)
Lab[id=1, code=IOT-01, capacity=30]
Lab[id=2, code=NET-02, capacity=24]
Lab[id=3, code=AI-03, capacity=16]`, { sm: true, title: 'Hibernate 7.4 · V1 startup on empty PostgreSQL', hl: [5, 6, 7] })}
${box('So far so good', `On an empty database, ${c('spring.jpa.hibernate.ddl-auto=update')} creates ${c('labs')} and inserts 3 real rows.`, 'xanh')}`,
  },

  /* 5 — Experiment V2 */
  {
    t: 'Experiment V2: rename capacity to seats',
    body: `${java(`@Entity @Table(name = "labs")
public class Lab {
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY) Long id;
    @Column(nullable = false, unique = true, length = 50)  // widened 20 → 50
    String code;
    Integer seats;                                         // renamed from capacity
    @Column(nullable = false) String building;             // new required column
}`, { sm: true, hl: [4, 6, 7] })}
${term(`DEBUG SQL : alter table if exists labs add column building varchar(255) not null
DEBUG SQL : alter table if exists labs alter column code set data type varchar(50)
DEBUG SQL : alter table if exists labs add column seats integer
WARN  ExceptionHandlerLoggedImpl : … Error executing DDL
Caused by: PSQLException: ERROR: column "building" of relation "labs" contains null values
DEBUG SQL : select l1_0.id,l1_0.building,l1_0.code,l1_0.seats from labs l1_0 order by l1_0.id
WARN  error : ERROR: column l1_0.building does not exist
ERROR SpringApplication : Application run failed`, { sm: true, title: 'Hibernate 7.4 · V2 startup on 3 live rows', hl: [4, 5, 7, 8] })}
${box('Silent DDL failure', `PG refused ${c('building NOT NULL')}; Hibernate logged a <b>WARN</b> and crashed later on the first ${c('SELECT')}.`, 'do2')}`,
  },

  /* 6 — What PostgreSQL ended up with */
  {
    t: 'What PostgreSQL actually ended up with',
    body: `${two(
      tbl(
        ['id', 'capacity', 'code', 'seats'],
        [
          ['1', '30', 'IOT-01', null],
          ['2', '24', 'NET-02', null],
          ['3', '16', 'AI-03', null],
        ],
        { cap: 'SELECT * FROM labs (3 rows after V2)', o: [[0, 1], [1, 1], [2, 1], [0, 3], [1, 3], [2, 3]] },
      ),
      psql(`  Column  |         Type          | Nullable
----------+-----------------------+----------
 id       | bigint                | not null
 capacity | integer               |
 code     | character varying(50) | not null
 seats    | integer               |`, { title: 'psql — \\d public.labs', sm: true, hl: [4, 5, 6] }),
      'r46',
    )}
${v2Anatomy()}
<p class="nho" style="margin:0">Note: schema errors never stop startup unless you set ${c('hibernate.hbm2ddl.halt_on_error=true')}.</p>`,
  },

  /* 7 — All ddl-auto modes */
  {
    t: 'All ddl-auto modes — and the one to keep',
    body: `${bang(
      ['Mode', 'What Hibernate does', 'Verdict'],
      [
        [c('create') + '<br>' + c('create-drop'), 'Drops and recreates tables on every start (and shutdown for create-drop)', '<span class="do">Demo only — wipes prod</span>'],
        [c('update'), 'Best-effort diff: no renames, no data moves, no history', '<span class="do">Unsafe on real data</span>'],
        [c('none'), 'Spring Boot default for PostgreSQL: does nothing and checks nothing', 'Silent drift risk'],
        [c('validate'), 'Changes nothing; compares entities vs real schema at startup and refuses mismatches', '<span class="xanh">Keep as safety net</span>'],
      ],
      { crit: true, co: 19, hl: [3] },
    )}
${term(`SchemaManagementException: Schema validation: missing column [building] in table [labs]`, { title: 'V2 entity against the same DB with ddl-auto=validate', hl: [1] })}
${box('Fail at deploy, not on the first user', `${c('validate')} catches mismatches at startup — but it only <i>checks</i>. A migration tool (<b>Flyway</b>) makes the reviewed, repeatable changes.`, 'xanh')}`,
  },

  /* 8 — Flyway in Spring Boot 4 dependency trap */
  {
    t: 'Flyway in Spring Boot 4: the dependency trap',
    body: `${vsd(
      `${xml(`<dependency>
  <groupId>org.flywaydb</groupId>
  <artifactId>flyway-core</artifactId>
</dependency>`, { sm: true })}
<p style="font-size:18px;margin:8px 0 0">Boot 4 split auto-configuration into modules. With only ${c('flyway-core')}, Flyway runs <b>nothing</b> — no error, no log line.</p>`,
      `${xml(`<dependency>
  <groupId>org.springframework.boot</groupId>
  <artifactId>spring-boot-starter-flyway</artifactId>
</dependency>
<dependency>
  <groupId>org.flywaydb</groupId>
  <artifactId>flyway-database-postgresql</artifactId>
</dependency>`, { sm: true })}`,
      '✗ Boot 3 recipe — silent no-op in Boot 4',
      '✓ Spring Boot 4 + PostgreSQL',
    )}
${term(`### target/dep2 = all jars EXCEPT spring-boot-flyway
Schema validation: missing table [labs]
### target/dep = with spring-boot-flyway (spring-boot-starter-flyway)
INFO  DbMigrate : Current version of schema "public": << Empty Schema >>
INFO  DbMigrate : Migrating schema "public" to version "1 - create labs"
INFO  DbMigrate : Migrating schema "public" to version "2 - create bookings"`, { sm: true, title: 'Same app run twice — without vs with spring-boot-flyway', hl: [2, 5, 6] })}
<p class="nho" style="margin:0">${c('spring-boot-starter-flyway')} brings ${c('spring-boot-flyway')} + ${c('flyway-core')} 12.4.0 (Boot 4.1.2); since Flyway 10 each DB has its own module.</p>`,
  },

  /* 9 — First migration, config & startup order */
  {
    t: 'First migration, config & startup order',
    body: `${two(
      sql(`-- db/migration/V1__create_labs.sql
create table labs (
  id       bigint generated by default
           as identity primary key,
  code     varchar(20)  not null unique,
  name     varchar(100) not null,
  capacity int not null
           check (capacity > 0)
);`, { sm: true }),
      sql(`spring.datasource.url=jdbc:postgresql://localhost:5432/labflow
spring.datasource.username=postgres
spring.datasource.password=sb
spring.jpa.hibernate.ddl-auto=validate
spring.jpa.open-in-view=false
spring.mvc.problemdetails.enabled=true
# Existing prod DB with no history: mark as V1, run from V2
spring.flyway.baseline-on-migrate=true
spring.flyway.baseline-version=1`, { lang: 'properties', sm: true, hl: [4, 8, 9] }),
      'r46',
    )}
${flow([
  { t: '1 · App starts', s: 'Spring Boot boots', mau: '#e08a1e' },
  { t: '2 · Flyway runs', s: 'applies V1, V2… SQL', mau: '#336791' },
  { t: '3 · JPA validates', s: 'checks Entity vs DB', mau: '#2f7d4f' },
  { t: '4 · Ready / fail', s: 'mismatch stops boot', mau: '#b85a2b' },
], { h: 120, fs: 21 })}
${box('Startup order guaranteed', `Spring Boot runs Flyway <b>before</b> building the JPA ${c('EntityManagerFactory')}, so ${c('validate')} always checks the migrated schema. Lesson 8.2 reads that log line by line.`, 'lam')}`,
  },

  /* 10 — validate is a net, not a proof */
  {
    t: 'validate is a net, not a proof',
    body: `${term(`$ psql -c "alter table labs alter column capacity type bigint"
ALTER TABLE
Started FApp`, { title: 'Hand edit on migrated DB → restart with ddl-auto=validate', hl: [1, 3] })}
${validateNet()}
${box('Who covers the rest?', 'Versioned <b>Flyway migrations</b> own constraints, defaults, and indexes — and <b>integration tests on real PostgreSQL</b> (Chapter 11) verify the rest.', 'lam')}`,
  },

  /* 11 — Hacker corner 1/2: GitLab incident */
  {
    t: 'Hacker corner: GitLab’s 300 GB outage (2017)',
    body: `${gitlabTimeline()}
${icards([
  [icoBan, 'No manual prod edits', 'Never SSH in to run hand DDL. Every schema change is scripted and code-reviewed in Git.'],
  [icoRefresh, 'Test your restores', 'Five backup mechanisms existed, yet none worked as assumed. Untested backups are wishes.'],
  [icoShield, 'Least privilege', `If the running app connects as table owner, any SQL injection turns into ${c('DROP TABLE')}.`],
], 3, { fs: 18 })}
${box('Why this belongs in Chapter 8', 'Manual changes and overly powerful DB accounts turn one mistake into hours of lost data — script every change and separate privileges.', '')}
${cap('Source: GitLab — Postmortem of database outage of January 31 (published 10 Feb 2017).')}`,
  },

  /* 12 — Hacker corner 2/2: Two DB accounts */
  {
    t: 'Least privilege: split the two DB accounts',
    body: `${twoAccounts()}
${sql(`-- Runtime account: read/write rows only, NEVER owns tables
create role labflow_app login password 'app';
grant usage on schema public to labflow_app;
grant select, insert, update, delete on all tables in schema public to labflow_app;
grant usage on all sequences in schema public to labflow_app;`, { sm: true })}
${box('Two credentials in application.properties', `Give Flyway the owner role (${c('spring.flyway.user')} / ${c('spring.flyway.password')}) and the runtime app ${c('labflow_app')} via ${c('spring.datasource.*')}.`, 'xanh')}`,
  },

  /* 13 — Proof in psql */
  {
    t: 'Proof in psql: what labflow_app can and cannot do',
    body: `${psql(`labflow_app=> select count(*) from labs;
 count
-------
     0
(1 row)

labflow_app=> update labs set capacity = 31 where code = 'IOT-01';
UPDATE 0
labflow_app=> drop table bookings;
ERROR:  must be owner of table bookings
labflow_app=> alter table labs add column x int;
ERROR:  must be owner of table labs
labflow_app=> truncate labs cascade;
ERROR:  permission denied for table labs`, { title: 'psql — connected as labflow_app', sm: true, hl: [10, 12, 14] })}
${vsd(
  `<p style="font-size:19px;margin:0">${c('DROP TABLE')}, ${c('ALTER TABLE')}, ${c('TRUNCATE CASCADE')} — PostgreSQL blocks them at the permission layer.</p>`,
  `<p style="font-size:19px;margin:0">${c('SELECT')}, ${c('INSERT')}, ${c('UPDATE')}, ${c('DELETE')} and sequence ${c('USAGE')} — everything the running API needs.</p>`,
  '✗ Blocked (DDL & truncate)',
  '✓ Allowed (DML only)',
)}`,
  },

  /* 14 — The default privileges trap */
  {
    t: 'The trap: tables created by later migrations',
    body: `${term(`INFO  DbMigrate : Migrating schema "public" to version "4 - lab types"
INFO  DbMigrate : Migrating schema "public" to version "5 - seed labs"
INFO  DbMigrate : Migrating schema "public" with repeatable migration "lab summary"
INFO  DbMigrate : Successfully applied 3 migrations to schema "public", now at version v5 …
> select current_user
  [labflow_app]
> select * from lab_types
ERROR: permission denied for table lab_types`, { sm: true, title: 'New table created by V4 is NOT covered by earlier GRANT', hl: [8] })}
<p style="font-size:20px;margin:0"><b>Why:</b> ${c('grant … on all tables')} only grants on tables that exist <i>today</i>. Fix future objects once with <b>default privileges</b>:</p>
${two(
  sql(`-- Auto-grant on future objects created by postgres
alter default privileges for role postgres in schema public
  grant select, insert, update, delete on tables to labflow_app;
alter default privileges for role postgres in schema public
  grant usage on sequences to labflow_app;`, { sm: true }),
  term(`> select current_user
  [labflow_app]
> select * from lab_types order by code
  [AI, Trí tuệ nhân tạo]
  [IOT, Internet of Things]
  [NET, Mạng máy tính]`, { sm: true, title: 'After ALTER DEFAULT PRIVILEGES', hl: [4, 5, 6] }),
  'r64',
)}`,
  },

  /* 15 — Compared with Node.js & at work */
  {
    t: 'Compared with Node.js — and in real teams',
    body: `${bang(
      ['Concept', 'Spring Boot + Flyway', 'Node.js + Prisma'],
      [
        ['Quick schema sync (dev)', `${c('ddl-auto=update')} (no history)`, `${c('prisma db push')} (warns before drop)`],
        ['Versioned SQL files', `${c('db/migration/V1__….sql')}`, `${c('prisma migrate dev')} → ${c('prisma/migrations')}`],
        ['Apply in production', `Flyway on boot + ${c('validate')}`, c('prisma migrate deploy')],
        ['History table', c('flyway_schema_history'), c('_prisma_migrations')],
      ],
      { crit: true, co: 19 },
    )}
${icards([
  [icoUsers, 'SWP391 teams', `4 laptops on ${c('update')} = 4 schemas (+ a 5th on the demo box). Migrations in Git make all 5 identical.`],
  [icoSearch, 'Review SQL carefully', 'One bad line locks a table or drops a column for everyone. Keep each migration small and focused.'],
  [icoFlag, 'Legacy prod DBs', `Never start from scratch: Flyway can <b>baseline</b> an existing hand-built DB (Lab 8).`],
], 3, { fs: 18 })}
${cap('Knex, TypeORM, and Sequelize have migration folders too — “schema sync for prototypes, versioned migrations for anything with data”.')}`,
  },

  /* 16 — Practice exercise */
  {
    t: 'Practice: fix schema drift without breaking clean DBs',
    body: `${steps([
      `Migrate a database with V1–V3 and start the app with ${c('ddl-auto=validate')}`,
      `Simulate a manual "hotfix": ${c('alter table labs rename column name to title')} — restart and copy the exact error`,
      `Bring the drifted DB back in line <b>with a V4 migration</b>, without breaking brand-new databases`,
    ])}
${driftConvergence()}
${box('Why a naive V4 fails', `A plain ${c('alter table labs rename column title to name')} crashes on every database that was never hand-edited (column ${c('title')} does not exist).`, 'do2')}`,
  },

  /* 17 — Practice solution */
  {
    t: 'Solution: conditional V4 migration in PostgreSQL',
    body: `${sql(`-- V4: undo a hand rename on prod (name → title); untouched DBs do nothing
do $$
begin
  if exists (select 1 from information_schema.columns
             where table_schema = 'public' and table_name = 'labs'
               and column_name = 'title') then
    alter table labs rename column title to name;
  end if;
end $$;`, { sm: true, hl: [4, 7] })}
${term(`$ psql -c "alter table labs rename column name to title"
ALTER TABLE
Schema validation: missing column [name] in table [labs]
$ # add V4__undo_hand_rename.sql and restart (ddl-auto=validate)
INFO  DbMigrate : Successfully applied 1 migration …, now at version v4 (execution time 00:00.016s)
  [id,code,name,capacity,building]
$ # same V1–V4 on a brand-new database (never hand-edited)
INFO  DbMigrate : Successfully applied 4 migrations …, now at version v4 (execution time 00:00.021s)
  [id,code,name,capacity,building]`, { sm: true, title: 'Both drifted and clean databases pass ddl-auto=validate', hl: [3, 6, 9] })}
<p class="nho" style="margin:0;color:#1f6b40"><b>Better still:</b> forbid manual edits (your runtime role ${c('labflow_app')} cannot even run ${c('ALTER')}), so schema drift cannot happen.</p>`,
  },

  /* 18 — Key terms */
  {
    t: 'Key terms to remember',
    giua: true,
    body: `${bang(
      ['Term', 'Meaning'],
      [
        [c('ddl-auto'), `${c('spring.jpa.hibernate.ddl-auto')}: whether Hibernate creates, updates, validates, or ignores the schema`],
        ['Migration', 'A numbered, reviewed script that moves the schema (and data) from one version to the next'],
        ['Flyway', `Migration tool that runs SQL files in version order and records them in ${c('flyway_schema_history')}`],
        ['Schema drift', 'A database whose real schema differs from what migrations describe — usually after a hand edit'],
        ['Least privilege', 'The runtime account gets only the rights it needs (DML), never table ownership'],
        ['Default privileges', `${c('ALTER DEFAULT PRIVILEGES')}: rights granted automatically on objects created later by a role`],
      ],
      { crit: true, co: 19 },
    )}
${box('One-line interview answer', '<b>“Schema sync for prototypes, versioned migrations for anything with data.”</b>', 'lam')}`,
  },

  /* 19 — Check yourself */
  {
    t: 'Check yourself',
    to: true,
    giua: true,
    body: `<ol style="gap:12px">
<li>Why not use ${c('ddl-auto=update')} in production — and what replaces it?</li>
<li>What does ${c('ddl-auto=validate')} <b>not</b> check, and what covers the gaps?</li>
<li>Should the app connect as table owner? What trap hits future migrations?</li>
</ol>
${box(
  'Answers',
  `<div style="display:flex;flex-direction:column;gap:8px">` +
  `<div><b>1)</b> ${c('update')} cannot detect renames (orphans old values), skips ${c('NOT NULL')} with a WARN, and leaves no history — use ${c('validate')} + <b>Flyway</b>.</div>` +
  `<div><b>2)</b> Constraints, indexes, defaults, nullability, and wider types (${c('int → bigint')}) — cover with migrations + real PostgreSQL tests.</div>` +
  `<div><b>3)</b> No — split migration owner &amp; DML runtime role, and run ${c('ALTER DEFAULT PRIVILEGES')} for future tables.</div>` +
  `</div>`,
  'xanh',
)}`,
  },

  /* 20 — Summary */
  {
    t: 'Summary',
    to: true,
    giua: true,
    body: `<ul>
<li>${c('update')} on real data: rename → empty column + orphaned old one; ${c('NOT NULL')} → WARN then crash</li>
<li>PostgreSQL default is ${c('none')} — set ${c('validate')} so mismatches fail at boot</li>
<li>Boot 4 needs ${c('spring-boot-starter-flyway')} + ${c('flyway-database-postgresql')}</li>
<li>${c('validate')} is a net, not a proof: missed ${c('int → bigint')}, caught a rename</li>
<li>Split migration & runtime accounts, plus ${c('ALTER DEFAULT PRIVILEGES')}</li>
</ul>
${box('Next · Lesson 8.2', `Reading the Flyway startup log line by line — naming rules, checksums, and ${c('flyway_schema_history')}.`, 'lam')}`,
  },
]);
