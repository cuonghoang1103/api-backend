/**
 * nst-12-2 — NestJS · Chapter 12 · Lesson 12.2 "Architecture: modules, data model and API contract first"
 * Source: ngu-canh/bai-web.html (Chapter 12 · Lesson 2 — Architecture you can regenerate, not a diagram that rots).
 */
import {
  lamDeck, ts, js, json, yml, sql, term, bang, two, cot, box, steps, icards, iconSvg, hub, flow, vsd, c,
} from './_nst-chung.mjs';

export const deck = {
  key: 'nst-12-2',
  code: 'NEST 12.2',
  title: 'Architecture: modules, data model and API contract first',
  sub: 'Regenerable module map · Prisma + SQL CHECK · openapi.json CI gate · ADRs',
};

/* SVG 1 — Everyday analogy: house plans & builder's contract. */
const houseAnalogy = () => {
  const cols = [
    {
      x: 10, mau: '#336791', bg: '#eef4fa', title: 'Floor plan', pill: 'Module map',
      d1: 'which room connects', d2: 'to which',
      ico: `<rect x="92" y="28" width="72" height="68" rx="4" fill="#fff" stroke="#336791" stroke-width="3"/>
        <line x1="128" y1="28" x2="128" y2="72" stroke="#336791" stroke-width="3"/>
        <line x1="92" y1="62" x2="118" y2="62" stroke="#336791" stroke-width="3"/>
        <path d="M128,72 A16,16 0 0,1 144,88" fill="none" stroke="#e08a1e" stroke-width="2.5" stroke-dasharray="4 3"/>`,
    },
    {
      x: 288, mau: '#e08a1e', bg: '#fff7ef', title: 'Foundation', pill: 'Data model',
      d1: 'hard & costly to move', d2: 'once built',
      ico: `<rect x="372" y="64" width="88" height="28" rx="3" fill="#e08a1e" fill-opacity=".22" stroke="#e08a1e" stroke-width="3"/>
        <rect x="384" y="42" width="64" height="22" rx="3" fill="#fff" stroke="#e08a1e" stroke-width="3"/>
        <line x1="402" y1="64" x2="402" y2="92" stroke="#e08a1e" stroke-width="2.5"/>
        <line x1="432" y1="64" x2="432" y2="92" stroke="#e08a1e" stroke-width="2.5"/>
        <line x1="362" y1="96" x2="470" y2="96" stroke="#b85a2b" stroke-width="3"/>`,
    },
    {
      x: 566, mau: '#2f7d4f', bg: '#f1f9f4', title: 'Signed contract', pill: 'API contract',
      d1: 'repaint inside; moving', d2: 'a door needs approval',
      ico: `<rect x="662" y="26" width="64" height="72" rx="5" fill="#fff" stroke="#2f7d4f" stroke-width="3"/>
        <line x1="674" y1="44" x2="714" y2="44" stroke="#2f7d4f" stroke-width="2.5"/>
        <line x1="674" y1="58" x2="714" y2="58" stroke="#2f7d4f" stroke-width="2.5"/>
        <path d="M674,80 Q684,70 694,80 T714,78" fill="none" stroke="#e08a1e" stroke-width="3"/>`,
    },
    {
      x: 844, mau: '#b85a2b', bg: '#fff7ef', title: 'Site diary', pill: 'ADRs',
      d1: 'why the wall stands', d2: 'here, not there',
      ico: `<rect x="940" y="26" width="64" height="72" rx="5" fill="#fff" stroke="#b85a2b" stroke-width="3"/>
        <line x1="952" y1="26" x2="952" y2="98" stroke="#b85a2b" stroke-width="2.5"/>
        <line x1="960" y1="46" x2="994" y2="46" stroke="#b85a2b" stroke-width="2.5"/>
        <line x1="960" y1="62" x2="994" y2="62" stroke="#b85a2b" stroke-width="2.5"/>
        <line x1="960" y1="78" x2="986" y2="78" stroke="#b85a2b" stroke-width="2.5"/>`,
    },
  ];
  let s = `<svg viewBox="0 0 1110 306" width="1110" height="306" font-family="Arial">`;
  for (const it of cols) {
    const cx = it.x + 128;
    s += `<rect x="${it.x}" y="6" width="256" height="292" rx="14" fill="${it.bg}" stroke="${it.mau}" stroke-width="2.8"/>`;
    s += it.ico;
    s += `<text x="${cx}" y="138" text-anchor="middle" font-size="22" font-weight="800" fill="${it.mau}">${it.title}</text>`;
    s += `<line x1="${cx}" y1="150" x2="${cx}" y2="174" stroke="${it.mau}" stroke-width="3"/>`;
    s += `<path d="M${cx - 7},169 L${cx},180 L${cx + 7},169 z" fill="${it.mau}"/>`;
    s += `<rect x="${it.x + 22}" y="186" width="212" height="40" rx="9" fill="${it.mau}"/>`;
    s += `<text x="${cx}" y="213" text-anchor="middle" font-size="20" font-weight="800" fill="#fff">${it.pill}</text>`;
    s += `<text x="${cx}" y="254" text-anchor="middle" font-size="16" fill="#404040">${it.d1}</text>`;
    s += `<text x="${cx}" y="276" text-anchor="middle" font-size="16" fill="#404040">${it.d2}</text>`;
  }
  return s + '</svg>';
};

/* SVG 2 — Real 7-edge module dependency map + missing BookingsModule import. */
const moduleMapSvg = () => {
  const mods = [
    { x: 4, w: 166, l1: 'AppConfig', l2: 'Module', s: 'env schema', m: '#666666', bg: '#f6f6f6' },
    { x: 184, w: 156, l1: 'Health', l2: 'Module', s: 'exports TatEm', m: '#666666', bg: '#f6f6f6' },
    { x: 354, w: 178, l1: 'Rooms', l2: 'Module', s: 'exports Service', m: '#2f7d4f', bg: '#f1f9f4' },
    { x: 548, w: 186, l1: 'Bookings', l2: 'Module', s: 'exports []', m: '#e08a1e', bg: '#fff7ef' },
    { x: 750, w: 176, l1: 'Notifications', l2: 'Module', s: 'BullMQ jobs', m: '#336791', bg: '#eef4fa' },
    { x: 940, w: 166, l1: 'Realtime', l2: 'Module', s: 'Socket.IO', m: '#336791', bg: '#eef4fa' },
  ];
  let s = `<svg viewBox="0 0 1110 326" width="1110" height="326" font-family="Arial">` +
    `<defs>` +
    `<marker id="amG" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#666"/></marker>` +
    `<marker id="amOk" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#2f7d4f"/></marker>` +
    `<marker id="amEv" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#e08a1e"/></marker>` +
    `</defs>`;
  // Root AppModule
  s += `<rect x="440" y="4" width="230" height="46" rx="10" fill="#336791"/>`;
  s += `<text x="555" y="34" text-anchor="middle" font-size="21" font-weight="800" fill="#fff">AppModule</text>`;
  // Bus from AppModule to all 6 modules
  s += `<line x1="555" y1="50" x2="555" y2="68" stroke="#666" stroke-width="2.5"/>`;
  s += `<line x1="87" y1="68" x2="1023" y2="68" stroke="#666" stroke-width="2.5"/>`;
  for (const b of mods) {
    const cx = b.x + b.w / 2;
    s += `<line x1="${cx}" y1="68" x2="${cx}" y2="92" stroke="#666" stroke-width="2.5" marker-end="url(#amG)"/>`;
    s += `<rect x="${b.x}" y="96" width="${b.w}" height="82" rx="10" fill="${b.bg}" stroke="${b.m}" stroke-width="2.8"/>`;
    s += `<text x="${cx}" y="122" text-anchor="middle" font-size="18" font-weight="800" fill="${b.m}">${b.l1}</text>`;
    s += `<text x="${cx}" y="143" text-anchor="middle" font-size="17" font-weight="700" fill="${b.m}">${b.l2}</text>`;
    s += `<text x="${cx}" y="167" text-anchor="middle" font-size="16" fill="#555">${b.s}</text>`;
  }
  // 7th edge: BookingsModule -> RoomsModule
  s += `<path d="M600,178 L600,214 L443,214 L443,183" fill="none" stroke="#2f7d4f" stroke-width="3.2" marker-end="url(#amOk)"/>`;
  s += `<text x="515" y="238" text-anchor="middle" font-size="16" font-weight="800" fill="#1f6b40">7th edge: imports</text>`;
  // Events from BookingsModule -> Notifications & Realtime (no import!)
  s += `<path d="M685,178 L685,214 L838,214 L838,183" fill="none" stroke="#e08a1e" stroke-width="3" stroke-dasharray="7 5" marker-end="url(#amEv)"/>`;
  s += `<path d="M838,214 L1023,214 L1023,183" fill="none" stroke="#e08a1e" stroke-width="3" stroke-dasharray="7 5" marker-end="url(#amEv)"/>`;
  s += `<rect x="692" y="222" width="388" height="30" rx="7" fill="#fdf0ee" stroke="#c0392b" stroke-width="1.8"/>`;
  s += `<text x="886" y="243" text-anchor="middle" font-size="16" font-weight="800" fill="#a52a1d">events only · ✗ never imports Bookings</text>`;
  // Global footer band
  s += `<rect x="4" y="268" width="1102" height="50" rx="10" fill="#eef4fa" stroke="#336791" stroke-width="2.2" stroke-dasharray="7 5"/>`;
  s += `<text x="555" y="299" text-anchor="middle" font-size="17" font-weight="800" fill="#245077">@Global() infrastructure (no edges drawn):  ConfigLoadedModule · PrismaModule · ClockModule · AuthModule</text>`;
  return s + '</svg>';
};

/* SVG 3 — Storage vs API contract separation. */
const storageVsContractSvg = () => `<svg viewBox="0 0 1110 304" width="1110" height="304" font-family="Arial">
  <defs><marker id="asC" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="8" markerHeight="8" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#b85a2b"/></marker></defs>
  <rect x="8" y="14" width="344" height="214" rx="12" fill="#eef4fa" stroke="#336791" stroke-width="3"/>
  <rect x="8" y="14" width="344" height="44" rx="12" fill="#336791"/>
  <text x="180" y="43" text-anchor="middle" font-size="20" font-weight="800" fill="#fff">PostgreSQL · rooms</text>
  <g font-family="Menlo,monospace" font-size="16" fill="#262626">
    <text x="22" y="88">open_min   = <tspan font-weight="800" fill="#245077">420</tspan></text>
    <text x="22" y="116">close_min  = <tspan font-weight="800" fill="#245077">1260</tspan></text>
    <text x="22" y="152" fill="#1f6b40">CHECK: 0 &lt;= open &lt; close &lt;= 1440</text>
    <text x="22" y="180" fill="#1f6b40">CHECK: open % 30 = 0</text>
    <text x="22" y="208" fill="#1f6b40">CHECK: close % 30 = 0</text>
  </g>
  <line x1="356" y1="120" x2="408" y2="120" stroke="#b85a2b" stroke-width="3.5" marker-end="url(#asC)"/>
  <rect x="414" y="38" width="256" height="166" rx="12" fill="#fff7ef" stroke="#e08a1e" stroke-width="3"/>
  <rect x="414" y="38" width="256" height="44" rx="12" fill="#e08a1e"/>
  <text x="542" y="67" text-anchor="middle" font-size="20" font-weight="800" fill="#fff">Mapper: raPhong()</text>
  <text x="542" y="116" text-anchor="middle" font-family="Menlo,monospace" font-size="18" font-weight="700" fill="#262626">420  → "07:00"</text>
  <text x="542" y="148" text-anchor="middle" font-family="Menlo,monospace" font-size="18" font-weight="700" fill="#262626">1260 → "21:00"</text>
  <text x="542" y="184" text-anchor="middle" font-size="16" fill="#666">hides internal columns</text>
  <line x1="674" y1="120" x2="726" y2="120" stroke="#b85a2b" stroke-width="3.5" marker-end="url(#asC)"/>
  <rect x="732" y="14" width="370" height="214" rx="12" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="3"/>
  <rect x="732" y="14" width="370" height="44" rx="12" fill="#2f7d4f"/>
  <text x="917" y="43" text-anchor="middle" font-size="20" font-weight="800" fill="#fff">API Response · JSON</text>
  <g font-family="Menlo,monospace" font-size="17" fill="#262626">
    <text x="756" y="92">{ "id": 1,</text>
    <text x="756" y="122">  "code": "AL-201",</text>
    <text x="756" y="152" font-weight="800" fill="#1f6b40">  "open": "07:00",</text>
    <text x="756" y="182" font-weight="800" fill="#1f6b40">  "close": "21:00" }</text>
  </g>
  <rect x="8" y="246" width="1094" height="48" rx="10" fill="#fdf0ee" stroke="#c0392b" stroke-width="2.2"/>
  <text x="555" y="277" text-anchor="middle" font-size="18" font-weight="800" fill="#a52a1d">e2e contract test asserts: openMin NEVER leaks into HTTP responses</text>
</svg>`;

/* SVG 4 — Measured proofs from ADR-002 & ADR-004. */
const adrProofsSvg = () => `<svg viewBox="0 0 1110 182" width="1110" height="182" font-family="Arial">
  <rect x="2" y="4" width="540" height="174" rx="12" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <text x="272" y="32" text-anchor="middle" font-size="18" font-weight="800" fill="#245077">ADR-002 measured: 10 concurrent requests</text>
  <text x="18" y="70" font-size="16" font-weight="700" fill="#404040">No lock</text>
  <rect x="138" y="48" width="200" height="30" rx="6" fill="#c0392b"/>
  <text x="350" y="70" font-size="16" font-weight="800" fill="#a52a1d">8 accepted (race)</text>
  <text x="18" y="118" font-size="16" font-weight="700" fill="#404040">With lock</text>
  <rect x="138" y="96" width="75" height="30" rx="6" fill="#2f7d4f"/>
  <text x="225" y="118" font-size="16" font-weight="800" fill="#1f6b40">3 accepted (exact limit)</text>
  <text x="272" y="160" text-anchor="middle" font-family="Menlo,monospace" font-size="16" fill="#245077">pg_advisory_xact_lock(1, userId)</text>

  <rect x="568" y="4" width="540" height="174" rx="12" fill="#fff7ef" stroke="#e08a1e" stroke-width="2.5"/>
  <text x="838" y="32" text-anchor="middle" font-size="18" font-weight="800" fill="#b85a2b">ADR-004 trap caught by tests</text>
  <rect x="586" y="48" width="504" height="48" rx="8" fill="#fdf0ee" stroke="#c0392b" stroke-width="2"/>
  <text x="600" y="78" font-family="Menlo,monospace" font-size="16" fill="#262626">AT TIME ZONE '+07'</text>
  <text x="1076" y="78" text-anchor="end" font-size="17" font-weight="800" fill="#c0392b">✗ POSIX = UTC−7</text>
  <rect x="586" y="110" width="504" height="48" rx="8" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2"/>
  <text x="600" y="140" font-family="Menlo,monospace" font-size="16" fill="#262626">AT TIME ZONE INTERVAL '+07:00'</text>
  <text x="1076" y="140" text-anchor="end" font-size="17" font-weight="800" fill="#1f6b40">✓ ISO = UTC+7</text>
</svg>`;

/* SVG 5 — On the job: 9 a.m. offshore build failure vs CI contract gate. */
const offshoreSvg = () => {
  const lane = (y, bg, border, head, headC, stepsArr, arrowId) => {
    let s = `<rect x="4" y="${y}" width="1102" height="142" rx="12" fill="${bg}" stroke="${border}" stroke-width="2.5"/>`;
    s += `<text x="24" y="${y + 30}" font-size="19" font-weight="800" fill="${headC}">${head}</text>`;
    stepsArr.forEach(([t, d], i) => {
      const x = 22 + i * 276;
      s += `<rect x="${x}" y="${y + 46}" width="230" height="78" rx="10" fill="#fff" stroke="${border}" stroke-width="2.2"/>`;
      s += `<text x="${x + 115}" y="${y + 78}" text-anchor="middle" font-size="18" font-weight="800" fill="${headC}">${t}</text>`;
      s += `<text x="${x + 115}" y="${y + 106}" text-anchor="middle" font-size="16" fill="#404040">${d}</text>`;
      if (i < stepsArr.length - 1) {
        s += `<line x1="${x + 232}" y1="${y + 85}" x2="${x + 271}" y2="${y + 85}" stroke="${border}" stroke-width="3" marker-end="url(#${arrowId})"/>`;
      }
    });
    return s;
  };
  return `<svg viewBox="0 0 1110 314" width="1110" height="314" font-family="Arial">` +
    `<defs>` +
    `<marker id="aoR" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#c0392b"/></marker>` +
    `<marker id="aoG" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#2f7d4f"/></marker>` +
    `</defs>` +
    lane(6, '#fdf0ee', '#c0392b', '✗ Without committed openapi.json', '#a52a1d', [
      ['Backend PR', 'renames field quietly'],
      ['9:00 a.m. offshore', 'FE regenerates client'],
      ['FE build breaks', 'blocked all morning'],
      ['Ticket returns', '"API broken"'],
    ], 'aoR') +
    lane(166, '#f1f9f4', '#2f7d4f', '✓ With committed openapi.json + CI diff gate', '#1f6b40', [
      ['Backend PR', 'renames field'],
      ['CI runs diff', 'exit 1 ⇒ red check'],
      ['PR reviewed', 'breaking label + log'],
      ['9:00 a.m. offshore', 'FE updates cleanly'],
    ], 'aoG') +
    `</svg>`;
};

/* Crisp thin-stroke SVG icons for icards. */
const icoGrid = iconSvg('<rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/>', '#336791');
const icoDb = iconSvg('<ellipse cx="12" cy="5" rx="8" ry="3"/><path d="M4 5v14c0 1.7 3.6 3 8 3s8-1.3 8-3V5"/><path d="M4 12c0 1.7 3.6 3 8 3s8-1.3 8-3"/>', '#e08a1e');
const icoFile = iconSvg('<path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/><path d="M9 15l2 2 4-4"/>', '#2f7d4f');
const icoBook = iconSvg('<path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"/><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"/><line x1="9" y1="7" x2="16" y2="7"/><line x1="9" y1="11" x2="14" y2="11"/>', '#b85a2b');
const icoSplit = iconSvg('<path d="M16 3h5v5"/><path d="M8 3H3v5"/><path d="M12 22v-8.3a4 4 0 0 0-1.17-2.83L3 3"/><path d="M15 9l6-6"/>', '#336791');
const icoShield = iconSvg('<path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/><path d="M9 12l2 2 4-4"/>', '#2f7d4f');
const icoGlobe = iconSvg('<circle cx="12" cy="12" r="9"/><line x1="3" y1="12" x2="21" y2="12"/><path d="M12 3a14 14 0 0 1 0 18M12 3a14 14 0 0 0 0 18"/>', '#e08a1e');
const icoChart = iconSvg('<line x1="18" y1="20" x2="18" y2="10"/><line x1="12" y1="20" x2="12" y2="4"/><line x1="6" y1="20" x2="6" y2="14"/><line x1="2" y1="20" x2="22" y2="20"/>', '#b85a2b');

export const slides = lamDeck({ chuong: 'Chapter 12 — Capstone', bai: '12.2' }, [
  /* 1 — Cover */
  {
    cover: true,
    t: 'Architecture: modules,<br>data model & API contract first',
    sub: 'Architecture you can regenerate from running code —<br>not a hand-drawn diagram that rots.',
  },

  /* 2 — Learning goals */
  {
    t: 'What you will get from this lesson',
    body: icards([
      [icoGrid, '1 · Regenerable module map', 'Walk Nest’s DI container in <b>preview mode</b> to print the real dependency graph — zero DB or Redis needed.'],
      [icoDb, '2 · Data model + SQL CHECK', 'Combine Prisma schema with hand-written PostgreSQL constraints, and map rows cleanly for the API.'],
      [icoFile, '3 · Committed API contract', 'Catch silent empty OpenAPI schemas and enforce <code class="i">openapi.json</code> diffs automatically in CI.'],
      [icoBook, '4 · Measurable ADRs', 'Document key architectural decisions with context, consequences, and measured numbers for defence panels.'],
    ], 2, { fs: 20 }) +
    box('Core principle', 'A defence panel asks three questions: <b>how code is split</b>, <b>what data looks like</b>, and <b>what the API promises</b>. Generate every answer from running code so it can never go stale.', 'lam'),
  },

  /* 3 — Everyday analogy FIRST */
  {
    t: 'Everyday analogy: house plans & the builder’s contract',
    body: houseAnalogy() +
      two(
        box('Hand-drawn diagrams rot', 'A slide drawn once before your defence goes stale the very next commit — nobody remembers to redraw it.', 'do2'),
        box('Regenerate from running code', 'DI container + Prisma/SQL + <code class="i">openapi.json</code> + ADRs stay coupled to the codebase automatically.', 'xanh'),
      ),
  },

  /* 4 — Key terms */
  {
    t: 'Four core terms before we dive in',
    body: bang(
      ['Term', 'What it means', 'In our NestJS capstone'],
      [
        ['Preview mode', `${c('{ preview: true }')}: Nest builds the DI graph without instantiating providers`, `${c('so-do-module.mjs')}, ${c('xuat-openapi.mjs')}`],
        ['API contract', 'The exact paths, inputs, and outputs clients may rely on', `Committed ${c('openapi.json')} in repo`],
        ['Contract drift', 'Running code and the published contract no longer match', `Caught by ${c('git diff --exit-code')}`],
        ['ADR', 'Architecture Decision Record: context, decision, consequences', `6 Markdown files (${c('001')}–${c('006')})`],
      ],
      { crit: true, co: 20 },
    ) +
    box('Why these four fit together', 'Preview mode inspects the app safely; the contract locks what clients see; CI prevents contract drift; ADRs record <b>why</b> each trade-off was chosen.', 'lam'),
  },

  /* 5 — Section 1: Reading the module map from DI container */
  {
    t: 'Reading the module map from the DI container',
    body: js(`// scripts/so-do-module.mjs — read real module graph (no DB/Redis)
import { NestFactory, ModulesContainer } from '@nestjs/core';
for (const [k, v] of Object.entries({ NODE_ENV: 'development',
  JWT_SECRET: 'chi-de-ve-so-do-khong-phai-bi-mat',
  DATABASE_URL: 'postgresql://x:x@127.0.0.1:1/x',
  REDIS_URL: 'redis://127.0.0.1:1' })) process.env[k] ||= v;
const { AppModule } = await import('../dist/app.module.js');

const app = await NestFactory.create(AppModule, {
  preview: true, logger: ['error'], abortOnError: false,
});
const mods = [...app.get(ModulesContainer).values()];
// filter library modules (THU_VIEN) & !x.isGlobal -> print Mermaid`, { sm: true, hl: [6, 7, 10, 12] }) +
    two(
      box('Why { preview: true }?', 'Nest compiles the full module/provider graph <b>without</b> running provider constructors — no live PostgreSQL or Redis required.', 'xanh'),
      box('Why ||= and dynamic import?', '<code class="i">ConfigModule</code> validates env on import. Static <code class="i">import</code> hoists too early; <code class="i">||=</code> replaces empty <code class="i">NODE_ENV=</code> too.', 'lam'),
    ),
  },

  /* 6 — 55 raw edges vs 7 real edges */
  {
    t: 'The @Global() surprise: 55 raw edges vs 7 real edges',
    body: two(
      cot(
        term(`  AppModule --> AppConfigModule
  AppModule --> PrismaModule
  AppModule --> ClockModule
  AppModule --> AuthModule
  AppModule --> RoomsModule
  AppModule --> BookingsModule
  AppConfigModule --> ConfigLoadedModule
  AppConfigModule --> PrismaModule
  AppConfigModule --> AuthModule
  … (55 cạnh)`, { sm: true, hl: [7, 8, 9, 10], title: 'raw container imports (all edges)' }),
        box('Why 55 edges?', 'After scanning, Nest binds every <code class="i">@Global()</code> module into <b>every</b> module’s imports — even into each other.', 'do2'),
      ),
      cot(
        term(`graph LR
  AppModule --> AppConfigModule
  AppModule --> RoomsModule
  AppModule --> BookingsModule
  AppModule --> RealtimeModule
  AppModule --> HealthModule
  AppModule --> NotificationsModule
  BookingsModule --> RoomsModule
  %% toàn cục: ConfigLoadedModule,
  %% PrismaModule, ClockModule, AuthModule`, { sm: true, hl: [8, 9, 10], title: 'filtered (!x.isGlobal) — real graph' }),
        box('Filter !x.isGlobal', 'Drop edges to global modules and list them once. The real <b>7-edge</b> architecture appears.', 'xanh'),
      ),
    ) +
    box('How so-do-module.mjs filters globals', 'After scanning, Nest’s container no longer separates declared imports from globals. Filter edges with <code class="i">!x.isGlobal</code> (plus <code class="i">cuaMinh(x)</code> to skip libraries) and list the 4 globals once as a comment.', 'lam'),
  },

  /* 7 — Real module map SVG + missing edge */
  {
    t: 'The real module map & the missing edge',
    body: moduleMapSvg() +
      box('The most valuable edge is the MISSING one', 'Nothing imports <b>BookingsModule</b>. Notifications (BullMQ) and Realtime (Socket.IO) react to events (lesson 9.3), so booking rules can change without touching email or sockets.', 'xanh'),
  },

  /* 8 — Module responsibilities table */
  {
    t: 'Module responsibilities & hidden library links',
    body: bang(
      ['Module', 'Responsibility', 'Talks to others via'],
      [
        [c('BookingsModule'), 'Booking rules: hours, pending limit, ownership, status', `imports ${c('RoomsModule')}; emits events`],
        [c('RoomsModule'), 'Rooms and opening hours', `exports ${c('RoomsService')}; emits ${c('RoomHoursChanged')}`],
        [c('NotificationsModule'), `Events → BullMQ jobs (${c('WorkerModule')} runs them)`, 'listens to events — never imports Bookings'],
        [c('RealtimeModule'), 'Socket.IO gateway, Redis adapter', 'listens to events'],
        [c('AuthModule (global)'), 'JWT, guards, CASL policy, throttler storage', `${c('APP_GUARD')} in ${c('AppModule')}`],
        [`${c('Prisma')}, ${c('Clock')} (global)`, 'Infrastructure every module needs', 'injected anywhere'],
        [c('HealthModule'), 'Liveness / readiness probes', `exports ${c('TatEm')} (graceful shutdown)`],
      ],
      { crit: true, co: 17 },
    ) +
    box('Why ThrottlerStorageModule & WorkerModule have no edges', 'They appear in container output (1 and 5 providers) but not in Mermaid edges — they are imported by library modules (<code class="i">ThrottlerModule.forRootAsync</code>, <code class="i">ConditionalModule</code>) that the script filters out.', 'lam'),
  },

  /* 9 — Section 2: Data model (Prisma + hand-written CHECK) */
  {
    t: 'Data model: Prisma schema + hand-written CHECK',
    body: two(
      ts(`model Room {
  id        Int       @id @default(autoincrement())
  code      String    @unique @db.VarChar(6)
  building  String    @db.VarChar(10)
  capacity  Int
  managerId Int?      @map("manager_id")
  openMin   Int       @default(420)  @map("open_min")
  closeMin  Int       @default(1260) @map("close_min")
  manager   User?     @relation("RoomManager", ...)
  bookings  Booking[]
  @@map("rooms")
}`, { sm: true, hl: [7, 8] }),
      sql(`-- AlterTable (generated)
ALTER TABLE "rooms"
  ADD COLUMN "close_min" INTEGER NOT NULL
    DEFAULT 1260,
  ADD COLUMN "open_min"  INTEGER NOT NULL
    DEFAULT 420;
-- Hand-written: Prisma cannot express CHECK
ALTER TABLE "rooms" ADD CONSTRAINT
  "rooms_gio_mo_cua" CHECK (
    open_min >= 0 AND close_min <= 1440
    AND open_min < close_min
    AND open_min % 30 = 0 AND close_min % 30 = 0
  );`, { sm: true, hl: [8, 9, 10, 11, 12] }),
    ) +
    box('Store what is easy to constrain', 'Minutes since midnight (<code class="i">420</code> = 07:00, <code class="i">1260</code> = 21:00, Vietnam time) are trivial to compare and guard with a PostgreSQL <code class="i">CHECK</code> enforcing 30-minute slots.', 'xanh'),
  },

  /* 10 — Storage vs API contract separation */
  {
    t: 'Storage vs API contract: never leak internal columns',
    body: storageVsContractSvg() +
      two(
        box('Database owns invariants', 'Store numbers and constraints that keep invalid states impossible at the SQL level.', 'lam'),
        box('Contract follows the user', 'Clients read <code class="i">"07:00"</code>, not <code class="i">420</code>. Rename or reshape columns freely behind <code class="i">raPhong()</code>.', 'xanh'),
      ),
  },

  /* 11 — Section 3: API contract in repo (16 paths & two silent holes) */
  {
    t: 'API contract in the repo: 16 paths & two silent holes',
    body: two(
      bang(
        ['Group', '16 Endpoints in openapi.json'],
        [
          ['Auth (5)', `${c('POST /auth/register')} · ${c('/login')} · ${c('/refresh')}<br>${c('POST /auth/logout')} · ${c('GET /auth/me')}`],
          ['Rooms (3)', `${c('POST, GET /rooms')} · ${c('PUT /rooms/{id}/hours')}<br>${c('GET, PATCH, DELETE /rooms/{id}')}`],
          ['Bookings (6)', `${c('POST /bookings')} · ${c('GET /bookings/mine')}<br>${c('GET /bookings/room/{roomId}')}<br>${c('GET, DELETE /bookings/{id}')}<br>${c('PATCH /bookings/{id}/approve, /reject')}`],
          ['Health (2)', `${c('GET /health/live')} · ${c('GET /health/ready')}`],
        ],
        { crit: true, co: 16 },
      ),
      cot(
        term(`BookingResponse {"type":"object","properties":{}}
RoomResponse    {"type":"object","properties":{}}`, { sm: true, hl: [1, 2], title: 'openapi.json — before milestone 12' }),
        box('Silent hole since milestone 4', 'The Swagger CLI plugin only scans <code class="i">.dto.ts</code> and <code class="i">.entity.ts</code> — it skipped <code class="i">booking.response.ts</code>, and Rooms had no response class. <code class="i">/docs</code> still looked fine!', 'do2'),
      ),
    ) +
    box('Code-first generation, contract-first review', 'Nest generates OpenAPI from decorators and plugins — committing <code class="i">openapi.json</code> makes every API change visible in pull requests <b>before</b> anyone builds on it.', 'lam'),
  },

  /* 12 — Fixing empty schemas */
  {
    t: 'Fixing empty schemas: suffix + response classes',
    body: two(
      cot(
        json(`{
  "plugins": [{
    "name": "@nestjs/swagger",
    "options": {
      "introspectComments": true,
      "classValidatorShim": true,
      "dtoFileNameSuffix": [
        ".dto.ts", ".entity.ts", ".response.ts"
      ] } }]
}`, { sm: true, hl: [7, 8] }),
        box('nest-cli.json + one response file', 'Adding <code class="i">.response.ts</code> lets the plugin read JSDoc comments and types automatically.', 'xanh'),
      ),
      ts(`// room.response.ts
export class RoomResponse {
  id: number;
  code: string;     /** e.g. AL-201 */
  building: string;
  capacity: number;
  managerId: number | null;
  open: string;     /** e.g. 07:00 */
  close: string;    /** e.g. 21:00; 24:00 */
}
export class RoomHoursResponse extends RoomResponse {
  ngoaiGioMoi: number[]; // out-of-hours ids
}`, { sm: true, hl: [2, 7, 11, 12] }),
    ) +
    term(`BookingResponse   required: id,roomId,userId,start,end,attendees,status
RoomResponse      required: id,code,building,capacity,managerId,open,close
RoomHoursResponse required: id,code,building,capacity,managerId,open,close,ngoaiGioMoi`, { sm: true, hl: [1, 2, 3], title: 'verified openapi.json schemas' }),
  },

  /* 13 — Generating openapi.json in CI with zero secrets */
  {
    t: 'Generating openapi.json in CI with zero secrets',
    body: flow([
      { t: 'typecheck', s: 'npm run typecheck', mau: '#336791' },
      { t: 'unit tests', s: 'npm run test:unit', mau: '#336791' },
      { t: 'build + openapi', s: 'preview: true', mau: '#e08a1e' },
      { t: 'git diff', s: '--exit-code', mau: '#c0392b' },
    ], { h: 118, fs: 21 }) +
    two(
      js(`// scripts/xuat-openapi.mjs
import { writeFileSync } from 'node:fs';
import { NestFactory } from '@nestjs/core';
for (const [k, v] of Object.entries({ NODE_ENV: 'development',
  JWT_SECRET: 'chi-de-sinh-openapi-khong-phai-bi-mat',
  DATABASE_URL: 'postgresql://x:x@127.0.0.1:1/x',
  REDIS_URL: 'redis://127.0.0.1:1' })) process.env[k] ||= v;
const { AppModule } = await import('../dist/app.module.js');
const { taoTaiLieu } = await import('../dist/openapi.js');
const app = await NestFactory.create(
  AppModule, { preview: true, logger: ['error'] });
writeFileSync(new URL('../openapi.json', import.meta.url),
  JSON.stringify(taoTaiLieu(app), null, 2) + '\\n');`, { sm: true, hl: [7, 8, 11] }),
      cot(
        yml(`# .github/workflows/ci.yml
- run: npm run typecheck
- run: npm run test:unit
- run: npm run build && npm run openapi
- run: git diff --exit-code -- openapi.json`, { sm: true, hl: [4, 5] }),
        box('Why zero secrets work', 'Placeholder env vars satisfy <code class="i">ConfigModule</code> at import time, and <code class="i">preview: true</code> never connects to PostgreSQL or Redis.', 'xanh'),
      ),
      'r64',
    ),
  },

  /* 14 — Proof the CI gate works */
  {
    t: 'Proof the CI gate works: one leaked field = red CI',
    body: two(
      term(`diff --git a/openapi.json b/openapi.json
@@ -1007,6 +1007,10 @@
           "status": { "type": "string"
+          },
+          "note": {
+            "type": "string",
+            "nullable": true
           }
         },
         "required": [ …,
-          "status"
+          "status",
+          "note"
         ]`, { sm: true, hl: [4, 5, 6, 7, 12, 13], title: 'git diff --exit-code -- openapi.json (exit 1)' }),
      cot(
        box('Exit code 1 ⇒ CI RED', 'A teammate “just” exposed <code class="i">note</code>. Adding a required response field affects frontend — and exposing free-text notes is a <b>privacy decision</b>.', 'do2'),
        box('Fix the PR, never silence CI', 'Run <code class="i">npm run openapi</code> and commit the new <code class="i">openapi.json</code> so reviewers see the exact diff.', 'xanh'),
        box('Local lab note', 'Non-git labs run <code class="i">git diff --no-index</code> against the checkout copy — same check, different plumbing.', 'lam'),
      ),
      'r64',
    ),
  },

  /* 15 — Section 4: Architecture Decision Records (ADRs) */
  {
    t: 'Architecture Decision Records (ADRs): the site diary',
    body: hub(['6 ADRs', 'in repo'], [
      { t: '001 · Double booking', s: 'DB EXCLUDE prevents overlap', mau: '#336791' },
      { t: '002 · Pending holds slot', s: 'max 3 + advisory lock', mau: '#2f7d4f' },
      { t: '003 · One image, 2 roles', s: 'same build: API & worker', mau: '#b85a2b' },
      { t: '004 · Fixed UTC+7', s: 'no Vietnam DST since 1975', mau: '#e08a1e' },
      { t: '005 · Narrowing hours', s: 'warns admin, no auto-cancel', mau: '#336791' },
      { t: '006 · Redis down', s: 'rate-limit fallback policy', mau: '#c0392b' },
    ], { h: 374, bw: 315, bh: 74, fs: 20 }) +
    box('One short file per choice', 'Format: <b>Status · Context · Decision · Consequences</b> — plus a <b>measured number</b> whenever you have one. When a panel asks “why?”, open the ADR instead of improvising.', 'lam'),
  },

  /* 16 — Inside ADR-002 & ADR-004 */
  {
    t: 'Inside two real ADRs: ADR-002 & ADR-004',
    body: two(
      box('ADR-002 — Pending holds slot (max 3/user)', `<ul style="margin:4px 0 0;font-size:19px">
<li><b>Context:</b> brief only forbids overlapping <i>approved</i> slots; alt = many pending per slot</li>
<li><b>Decision:</b> <code class="i">EXCLUDE</code> covers <code class="i">PENDING</code> too (first come, first served; 1-click approve)</li>
<li><b>Consequence:</b> cap at 3 pending/user (admins exempt) using an advisory transaction lock</li>
</ul>`, 'lam'),
      box('ADR-004 — Fixed UTC+7 opening hours', `<ul style="margin:4px 0 0;font-size:19px">
<li><b>Context:</b> rooms open 07:00–21:00 local; DB stores <code class="i">timestamptz</code> (UTC)</li>
<li><b>Decision:</b> fixed <code class="i">+07:00</code> (<code class="i">LECH_VN_PHUT</code> in TS); Vietnam has no DST since 1975, <code class="i">node:alpine</code> lacks tzdata</li>
<li><b>Future path:</b> switch to IANA <code class="i">Asia/Ho_Chi_Minh</code> if serving DST regions</li>
</ul>`, ''),
    ) + adrProofsSvg(),
  },

  /* 17 — Common traps vs automated guards */
  {
    t: 'Common traps & automated guards',
    body: vsd(
      `<ul style="font-size:19px;margin:0">
<li>Using <code class="i">??=</code> + static <code class="i">import</code> — empty <code class="i">NODE_ENV=</code> survives and config runs too early</li>
<li>Checking <code class="i">/docs</code> by eye — routes look fine while response schemas are empty <code class="i">{}</code></li>
<li>Writing <code class="i">AT TIME ZONE '+07'</code> — PostgreSQL reads POSIX sign = <b>UTC−7</b></li>
<li>Marking feature services <code class="i">@Global()</code> — hides dependencies (55-edge spaghetti)</li>
</ul>`,
      `<ul style="font-size:19px;margin:0">
<li>Use <code class="i">||=</code> + dynamic <code class="i">await import(...)</code> — placeholders load before validation</li>
<li>Commit <code class="i">openapi.json</code> + CI <code class="i">git diff --exit-code</code> — fails fast on any schema drift</li>
<li>Use <code class="i">AT TIME ZONE INTERVAL '+07:00'</code> — unambiguous UTC+7, verified by tests</li>
<li>Reserve <code class="i">@Global()</code> for shared infra (<code class="i">Prisma</code>, <code class="i">Clock</code>, <code class="i">Auth</code>); decouple features with events</li>
</ul>`,
      '✗ Silent traps caught in this lesson',
      '✓ Automated guards that fail fast',
    ) +
    box('Rule of thumb', 'Every architectural promise should be enforced by a machine — a SQL <code class="i">CHECK</code>, an e2e assertion, or a red CI step.', 'lam'),
  },

  /* 18 — On the job: offshore 9 a.m. incident */
  {
    t: 'On the job: preventing the 9 a.m. offshore break',
    body: offshoreSvg() +
      box('Real team workflow', 'Offshore frontend teams regenerate typed API clients from your <code class="i">openapi.json</code> every morning. A committed contract plus a red CI diff turns a 9 a.m. outage into yesterday’s pull-request comment — many teams also add a <b>breaking change</b> label and a changelog line.', 'lam'),
  },

  /* 19 — Interview & defence questions */
  {
    t: 'What interviewers & defence panels will ask',
    body: icards([
      [icoSplit, '“How did you split modules?”', 'By rules and change: booking rules stay inside <b>BookingsModule</b>; other features react to events and never import it.'],
      [icoShield, '“Code-first or contract-first?”', '<b>Code-first generation, contract-first review</b>: <code class="i">openapi.json</code> is committed and CI fails on unreviewed changes.'],
      [icoGlobe, '“When is @Global() acceptable?”', 'Only for infra every module needs (DB, clock) — never feature services, which hide dependencies (the 55-edge graph).'],
      [icoChart, '“Show me an ADR.”', 'Keep <b>ADR-002</b> ready — explain why pending holds the slot and cite the measured <b>8 vs 3</b> lock result.'],
    ], 2, { fs: 19 }) +
    box('Defence tip', 'Show evidence instead of opinions: open the generated Mermaid graph, an <code class="i">openapi.json</code> diff, and an ADR with a real measurement.', 'xanh'),
  },

  /* 20 — Exercise (40 min) */
  {
    t: 'Exercise (40 min): audit your own capstone',
    body: steps([
      `Run the <b>module-map script</b> on your project. Which module is imported by the most others — a shared kernel, or leaked business rules?`,
      `Commit ${c('openapi.json')} and add the two CI steps (${c('build && openapi')} + ${c('git diff --exit-code')}). Rename one response field and confirm CI turns red.`,
      `Write <b>two ADRs</b> for your project: one rule enforced by the database, and one alternative you rejected.`,
    ]) +
    box('Hints', `<ul style="margin:4px 0 0;font-size:19px">
<li>If one feature module is imported by four others, look for code that should become an <b>event</b> (9.3) or a smaller exported service.</li>
<li>If OpenAPI outputs <code class="i">"type":"object","properties":{}</code>, check <code class="i">dtoFileNameSuffix</code> before adding decorators by hand.</li>
<li>A rejected option deserves an ADR whenever someone will suggest it again — record the measurement that killed it.</li>
</ul>`, 'xanh') +
    box('What to show after 40 min', 'Bring three artifacts to your next review: your generated <b>Mermaid module graph</b>, a red-then-green CI log from an <code class="i">openapi.json</code> diff, and <b>two Markdown ADRs</b> backed by concrete numbers.', 'lam'),
  },

  /* 21 — Check yourself */
  {
    t: 'Check yourself',
    giua: true,
    body: `<ol>
<li>Why did the first module-map script print <b>55 edges</b> instead of <b>7</b> — and why is the missing import on <code class="i">BookingsModule</code> so important?</li>
<li>Why were <code class="i">BookingResponse</code> and <code class="i">RoomResponse</code> empty objects in OpenAPI even though <code class="i">/docs</code> showed every route?</li>
<li>Why does <code class="i">xuat-openapi.mjs</code> set env placeholders with <code class="i">||=</code> <b>before</b> a dynamic <code class="i">await import(...)</code>?</li>
</ol>
${box('Answers', '1) Nest binds every <code class="i">@Global()</code> module into every module’s imports; filtering <code class="i">!x.isGlobal</code> leaves 7 edges, showing Notifications &amp; Realtime use events instead of importing Bookings. 2) The Swagger plugin only scans <code class="i">.dto.ts</code> and <code class="i">.entity.ts</code> by default (skipping <code class="i">.response.ts</code>), and Rooms lacked a response class. 3) Static imports hoist before env setup; <code class="i">||=</code> also replaces empty env strings like <code class="i">NODE_ENV=</code> before <code class="i">ConfigModule</code> validates.', 'xanh')}`,
  },

  /* 22 — Summary */
  {
    t: 'Summary',
    to: true,
    giua: true,
    body: `<ul>
<li><b>Module map:</b> 55 raw edges (<code class="i">@Global</code>) → <b>7 real edges</b>; nothing imports <code class="i">BookingsModule</code></li>
<li><b>Data model:</b> store minutes + SQL <code class="i">CHECK</code>; return <code class="i">"07:00"</code> via <code class="i">raPhong()</code></li>
<li><b>API contract:</b> adding <code class="i">.response.ts</code> fixed empty schemas since milestone 4</li>
<li><b>CI gate:</b> regenerate + <code class="i">git diff --exit-code openapi.json</code> ⇒ exit 1 on drift</li>
<li><b>Six ADRs:</b> context, decision, consequences + measured proof (8 vs 3, UTC−7)</li>
</ul>
${box('Related lessons & next', 'See <b>NestJS 2.3</b> (Modules), <b>NestJS 4.4</b> (OpenAPI), and <b>API Design 4.1 / 7.2</b> (breaking diffs &amp; typed client codegen). Next in Chapter 12: building and verifying the capstone.', 'lam')}`,
  },
]);
