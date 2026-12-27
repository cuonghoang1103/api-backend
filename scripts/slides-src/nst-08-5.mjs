/**
 * nst-08-5 — NestJS · Chapter 8 · Lesson 8.5 "Lab: Covering the bookings module — unit, guard and e2e".
 * Nguồn: ngu-canh/bai-web.html (NestJS 8.5 — How good are the tests? Plant eight bugs and count).
 * Mã và output chạy thật lấy nguyên từ bài web (Vitest + dot-bien.py + PostgreSQL).
 */
import { lamDeck, ts, sql, term, bang, two, box, steps, icards, iconSvg, flow, vsd, c } from './_nst-chung.mjs';

export const deck = {
  key: 'nst-08-5',
  code: 'NEST 8.5',
  title: 'Lab: Covering the bookings module',
  sub: 'Unit, guard, policy, filter & e2e — plant 8 bugs and kill 8/8',
};

/* SVG 1: Analogy — smoke detector test button vs mutation testing. */
const smokeDetector = () => `<svg viewBox="0 0 1110 260" width="1110" height="260" font-family="Arial">
  <defs><marker id="smA" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#b85a2b"/></marker></defs>
  <rect x="10" y="8" width="320" height="244" rx="14" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="170" y="40" text-anchor="middle" font-size="20" font-weight="800" fill="#1f6b40">Silent detector — Case A</text>
  <circle cx="170" cy="110" r="42" fill="#fff" stroke="#2f7d4f" stroke-width="3.5"/>
  <circle cx="170" cy="110" r="22" fill="none" stroke="#2f7d4f" stroke-width="2" stroke-dasharray="4 4"/>
  <circle cx="194" cy="92" r="6" fill="#2f7d4f"/>
  <text x="170" y="184" text-anchor="middle" font-size="19" font-weight="700" fill="#262626">House has no fire</text>
  <text x="170" y="212" text-anchor="middle" font-size="16" fill="#555">Green suite: code is really safe</text>
  <text x="170" y="236" text-anchor="middle" font-size="16" font-weight="700" fill="#1f6b40">Looks green ✓</text>

  <text x="362" y="136" text-anchor="middle" font-size="22" font-weight="800" fill="#888">OR</text>

  <rect x="395" y="8" width="320" height="244" rx="14" fill="#fdf0ee" stroke="#c0392b" stroke-width="2.5"/>
  <text x="555" y="40" text-anchor="middle" font-size="20" font-weight="800" fill="#a52a1d">Silent detector — Case B</text>
  <circle cx="555" cy="110" r="42" fill="#fff" stroke="#c0392b" stroke-width="3.5"/>
  <rect x="533" y="97" width="38" height="26" rx="4" fill="#fde2e0" stroke="#c0392b" stroke-width="2.5"/>
  <rect x="571" y="104" width="6" height="12" rx="1" fill="#c0392b"/>
  <path d="M544,103 L560,117 M560,103 L544,117" stroke="#c0392b" stroke-width="3"/>
  <text x="555" y="184" text-anchor="middle" font-size="19" font-weight="700" fill="#a52a1d">Dead battery!</text>
  <text x="555" y="212" text-anchor="middle" font-size="16" fill="#555">Green suite: assertions miss bugs</text>
  <text x="555" y="236" text-anchor="middle" font-size="16" font-weight="700" fill="#a52a1d">Also looks green ✓</text>

  <line x1="720" y1="130" x2="772" y2="130" stroke="#b85a2b" stroke-width="3.5" marker-end="url(#smA)"/>

  <rect x="780" y="8" width="320" height="244" rx="14" fill="#fff7ef" stroke="#e08a1e" stroke-width="3"/>
  <text x="940" y="40" text-anchor="middle" font-size="20" font-weight="800" fill="#b85a2b">Press the TEST button</text>
  <circle cx="940" cy="110" r="42" fill="#fff" stroke="#e08a1e" stroke-width="3.5"/>
  <circle cx="940" cy="110" r="27" fill="#c0392b"/>
  <text x="940" y="116" text-anchor="middle" font-size="16" font-weight="800" fill="#fff">TEST</text>
  <path d="M884,94 Q874,110 884,126 M996,94 Q1006,110 996,126" fill="none" stroke="#e08a1e" stroke-width="3.5" stroke-linecap="round"/>
  <text x="940" y="184" text-anchor="middle" font-size="19" font-weight="700" fill="#b85a2b">Forces an alarm (red!)</text>
  <text x="940" y="212" text-anchor="middle" font-size="16" fill="#555">Plant a bug → suite MUST fail</text>
  <text x="940" y="236" text-anchor="middle" font-size="16" font-weight="700" fill="#245077">Mutants = the test button</text>
</svg>`;

/* SVG 2: Coverage vs Mutation Score bar chart (exact numbers from lesson). */
const coverageChart = () => {
  const rows = [
    ['All files (31 tests)', 89.47, '#336791', '89.47% lines'],
    ['booking.policy.ts', 100, '#336791', '100% — M6 alive!'],
    ['perm.guard.ts', 100, '#336791', '100% — M5 alive!'],
    ['problem.filter.ts', 100, '#336791', '100% — M7 alive!'],
    ['bookings.service.ts', 92.59, '#336791', '92.59% — M1–M4 alive!'],
    ['Mutants killed', 0, '#c0392b', '0 / 8 (0%!)'],
  ];
  const x0 = 245, bw = 590;
  let s = `<svg viewBox="0 0 1110 212" width="1110" height="212" font-family="Arial">`;
  rows.forEach(([lbl, pct, col, note], i) => {
    const y = 6 + i * 34, w = Math.max(8, Math.round((pct / 100) * bw));
    const isZero = pct === 0;
    s += `<text x="${x0 - 14}" y="${y + 20}" text-anchor="end" font-size="17" font-weight="${isZero ? '800' : '700'}" fill="${isZero ? '#c0392b' : '#262626'}">${lbl}</text>`;
    s += `<rect x="${x0}" y="${y + 3}" width="${bw}" height="22" rx="5" fill="#eef2f6" stroke="#d5dde6" stroke-width="1.5"/>`;
    s += `<rect x="${x0}" y="${y + 3}" width="${w}" height="22" rx="5" fill="${col}"/>`;
    s += `<text x="${x0 + bw + 14}" y="${y + 20}" font-size="17" font-weight="800" fill="${isZero || note.includes('alive') ? '#c0392b' : '#245077'}">${note}</text>`;
  });
  return s + '</svg>';
};

/* SVG 3: 3-tier Test Strategy Pyramid mapped to M1–M8. */
const testPyramid = () => `<svg viewBox="0 0 1110 226" width="1110" height="226" font-family="Arial">
  <defs><marker id="pyA" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#b85a2b"/></marker></defs>
  <rect x="135" y="8" width="220" height="62" rx="10" fill="#fdf0ee" stroke="#c0392b" stroke-width="2.5"/>
  <text x="245" y="35" text-anchor="middle" font-size="19" font-weight="800" fill="#a52a1d">E2E (8.3)</text>
  <text x="245" y="57" text-anchor="middle" font-size="16" fill="#555">HTTP + PostgreSQL</text>
  <line x1="358" y1="39" x2="505" y2="39" stroke="#b85a2b" stroke-width="2.5" marker-end="url(#pyA)"/>
  <rect x="515" y="8" width="585" height="62" rx="10" fill="#fff" stroke="#c0392b" stroke-width="2"/>
  <rect x="527" y="21" width="124" height="36" rx="8" fill="#c0392b"/>
  <text x="589" y="45" text-anchor="middle" font-size="17" font-weight="800" fill="#fff">M3, M8</text>
  <text x="665" y="34" font-size="18" font-weight="700" fill="#262626">2 tests — only the DB can decide</text>
  <text x="665" y="57" font-size="16" fill="#555">Rejected booking filter (notIn) &amp; uppercase email login</text>

  <rect x="80" y="80" width="330" height="62" rx="10" fill="#fff7ef" stroke="#e08a1e" stroke-width="2.5"/>
  <text x="245" y="107" text-anchor="middle" font-size="19" font-weight="800" fill="#b85a2b">Guard · Policy · Filter (8.2)</text>
  <text x="245" y="129" text-anchor="middle" font-size="16" fill="#555">Isolated Nest components</text>
  <line x1="413" y1="111" x2="505" y2="111" stroke="#b85a2b" stroke-width="2.5" marker-end="url(#pyA)"/>
  <rect x="515" y="80" width="585" height="62" rx="10" fill="#fff" stroke="#e08a1e" stroke-width="2"/>
  <rect x="527" y="93" width="124" height="36" rx="8" fill="#e08a1e"/>
  <text x="589" y="117" text-anchor="middle" font-size="17" font-weight="800" fill="#fff">M5, M6, M7</text>
  <text x="665" y="106" font-size="18" font-weight="700" fill="#262626">6 tests — no HTTP server needed</text>
  <text x="665" y="129" font-size="16" fill="#555">Default-deny route, 4 CASL statuses, 500 error masking</text>

  <rect x="25" y="152" width="440" height="62" rx="10" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="245" y="179" text-anchor="middle" font-size="19" font-weight="800" fill="#1f6b40">Unit tests — BookingsService (8.1)</text>
  <text x="245" y="201" text-anchor="middle" font-size="16" fill="#555">Fake Prisma DB + fixed Clock (fastest)</text>
  <line x1="468" y1="183" x2="505" y2="183" stroke="#b85a2b" stroke-width="2.5" marker-end="url(#pyA)"/>
  <rect x="515" y="152" width="585" height="62" rx="10" fill="#fff" stroke="#2f7d4f" stroke-width="2"/>
  <rect x="527" y="165" width="124" height="36" rx="8" fill="#2f7d4f"/>
  <text x="589" y="189" text-anchor="middle" font-size="17" font-weight="800" fill="#fff">M1, M2, M4</text>
  <text x="665" y="178" font-size="18" font-weight="700" fill="#262626">6 tests — boundaries &amp; version check</text>
  <text x="665" y="201" font-size="16" fill="#555">Exact 08:00 start, 30/30 seats, conditional version update</text>
</svg>`;

/* SVG 4: Optimistic locking race (M4). */
const optLockSvg = () => `<svg viewBox="0 0 1110 142" width="1110" height="142" font-family="Arial">
  <defs>
    <marker id="olG" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#2f7d4f"/></marker>
    <marker id="olR" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#c0392b"/></marker>
  </defs>
  <rect x="10" y="28" width="210" height="86" rx="12" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <text x="115" y="62" text-anchor="middle" font-size="20" font-weight="800" fill="#245077">Booking #7</text>
  <text x="115" y="90" text-anchor="middle" font-size="17" fill="#555">PENDING · version: 3</text>

  <path d="M223,54 L268,38" stroke="#2f7d4f" stroke-width="3" marker-end="url(#olG)"/>
  <path d="M223,88 L268,104" stroke="#c0392b" stroke-width="3" marker-end="url(#olR)"/>

  <rect x="275" y="6" width="380" height="58" rx="10" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="465" y="30" text-anchor="middle" font-size="17" font-weight="700" fill="#1f6b40">Manager A approves first</text>
  <text x="465" y="53" text-anchor="middle" font-size="16" font-family="Menlo,monospace" fill="#262626">where: { id: 7, version: 3 }</text>

  <rect x="275" y="76" width="380" height="58" rx="10" fill="#fdf0ee" stroke="#c0392b" stroke-width="2.5"/>
  <text x="465" y="100" text-anchor="middle" font-size="17" font-weight="700" fill="#a52a1d">Manager B approves right after</text>
  <text x="465" y="123" text-anchor="middle" font-size="16" font-family="Menlo,monospace" fill="#262626">where: { id: 7, version: 3 }</text>

  <line x1="658" y1="35" x2="707" y2="35" stroke="#2f7d4f" stroke-width="3" marker-end="url(#olG)"/>
  <line x1="658" y1="105" x2="707" y2="105" stroke="#c0392b" stroke-width="3" marker-end="url(#olR)"/>

  <rect x="715" y="6" width="385" height="58" rx="10" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="907" y="32" text-anchor="middle" font-size="18" font-weight="800" fill="#1f6b40">count: 1 → 200 OK</text>
  <text x="907" y="53" text-anchor="middle" font-size="16" fill="#555">row updated, version becomes 4</text>

  <rect x="715" y="76" width="385" height="58" rx="10" fill="#fdf0ee" stroke="#c0392b" stroke-width="2.5"/>
  <text x="907" y="102" text-anchor="middle" font-size="18" font-weight="800" fill="#a52a1d">count: 0 → 409 Conflict</text>
  <text x="907" y="123" text-anchor="middle" font-size="16" fill="#555">BOOKING_CHANGED (M4 drops version!)</text>
</svg>`;

/* SVG 5: ProblemFilter 500 error masking vs M7 leak. */
const filterSvg = () => `<svg viewBox="0 0 1110 148" width="1110" height="148" font-family="Arial">
  <defs>
    <marker id="flA" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#b85a2b"/></marker>
    <marker id="flG" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#2f7d4f"/></marker>
    <marker id="flR" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#c0392b"/></marker>
  </defs>
  <rect x="10" y="28" width="365" height="92" rx="12" fill="#fdf0ee" stroke="#c0392b" stroke-width="2.5"/>
  <text x="192" y="62" text-anchor="middle" font-size="19" font-weight="800" fill="#a52a1d">Unexpected DB Error</text>
  <text x="192" y="94" text-anchor="middle" font-size="16" font-family="Menlo,monospace" fill="#262626">relation "users" does not exist</text>

  <line x1="378" y1="74" x2="438" y2="74" stroke="#b85a2b" stroke-width="3" marker-end="url(#flA)"/>

  <rect x="446" y="24" width="224" height="100" rx="12" fill="#eef4fa" stroke="#336791" stroke-width="3"/>
  <text x="558" y="64" text-anchor="middle" font-size="21" font-weight="800" fill="#245077">ProblemFilter</text>
  <text x="558" y="96" text-anchor="middle" font-size="17" font-family="Menlo,monospace" fill="#336791">status &gt;= 500 ?</text>

  <path d="M673,58 L732,38" stroke="#2f7d4f" stroke-width="3" marker-end="url(#flG)"/>
  <path d="M673,90 L732,110" stroke="#c0392b" stroke-width="3" marker-end="url(#flR)"/>

  <rect x="740" y="6" width="360" height="60" rx="10" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="920" y="33" text-anchor="middle" font-size="18" font-weight="800" fill="#1f6b40">✓ Real: status &gt;= 500</text>
  <text x="920" y="55" text-anchor="middle" font-size="16" fill="#555">HTTP 500 · detail hides "users"</text>

  <rect x="740" y="80" width="360" height="60" rx="10" fill="#fdf0ee" stroke="#c0392b" stroke-width="2.5"/>
  <text x="920" y="107" text-anchor="middle" font-size="18" font-weight="800" fill="#a52a1d">✗ Mutant M7: status &gt; 500</text>
  <text x="920" y="129" text-anchor="middle" font-size="16" fill="#555">HTTP 500 · leaks DB table name!</text>
</svg>`;

/* SVG 6: CrowdStrike Falcon incident (19 July 2024). */
const crowdstrikeSvg = () => `<svg viewBox="0 0 1110 180" width="1110" height="180" font-family="Arial">
  <defs>
    <marker id="csA" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#b85a2b"/></marker>
    <marker id="csR" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#c0392b"/></marker>
  </defs>
  <rect x="10" y="12" width="250" height="130" rx="12" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <text x="135" y="46" text-anchor="middle" font-size="20" font-weight="800" fill="#245077">Template Type</text>
  <text x="135" y="80" text-anchor="middle" font-size="18" font-weight="700" fill="#262626">Defines 21 fields</text>
  <text x="135" y="110" text-anchor="middle" font-size="17" fill="#c0392b" font-weight="700">Caller passes only 20</text>

  <line x1="264" y1="77" x2="298" y2="77" stroke="#b85a2b" stroke-width="3" marker-end="url(#csA)"/>

  <rect x="305" y="12" width="255" height="130" rx="12" fill="#fff7ef" stroke="#e08a1e" stroke-width="3"/>
  <text x="432" y="46" text-anchor="middle" font-size="20" font-weight="800" fill="#b85a2b">Content Validator</text>
  <text x="432" y="80" text-anchor="middle" font-size="18" font-weight="700" fill="#a52a1d">Logic bug in checker</text>
  <text x="432" y="110" text-anchor="middle" font-size="17" fill="#555">Let bad update PASS ✓</text>

  <line x1="564" y1="77" x2="598" y2="77" stroke="#b85a2b" stroke-width="3" marker-end="url(#csA)"/>

  <rect x="605" y="12" width="235" height="130" rx="12" fill="#fdf0ee" stroke="#c0392b" stroke-width="2.5"/>
  <text x="722" y="46" text-anchor="middle" font-size="20" font-weight="800" fill="#a52a1d">Falcon Sensor</text>
  <text x="722" y="80" text-anchor="middle" font-size="18" font-weight="700" fill="#262626">Reads 21st entry</text>
  <text x="722" y="110" text-anchor="middle" font-size="17" fill="#a52a1d">Out-of-bounds memory</text>

  <line x1="844" y1="77" x2="878" y2="77" stroke="#c0392b" stroke-width="3" marker-end="url(#csR)"/>

  <rect x="885" y="12" width="215" height="130" rx="12" fill="#c0392b"/>
  <text x="992" y="48" text-anchor="middle" font-size="20" font-weight="800" fill="#fff">Windows Kernel</text>
  <text x="992" y="82" text-anchor="middle" font-size="19" font-weight="700" fill="#ffd54f">Global BSOD</text>
  <text x="992" y="112" text-anchor="middle" font-size="16" fill="#fde2e0">Airlines · hospitals · banks</text>

  <text x="555" y="170" text-anchor="middle" font-size="16" fill="#666">Source: CrowdStrike Channel File 291 Root Cause Analysis (6 August 2024)</text>
</svg>`;

/* Clean thin-stroke icons for icards. */
const icoTarget = iconSvg('<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1.5"/>', '#336791');
const icoBug = iconSvg('<path d="M8 7a4 4 0 0 1 8 0v8a4 4 0 0 1-8 0V7z"/><path d="M4 10h4M16 10h4M4 14h4M16 14h4M9 4l-2-2M15 4l2-2"/>', '#c0392b');
const icoShield = iconSvg('<path d="M12 3l8 4v5c0 5-3.5 8-8 9-4.5-1-8-4-8-9V7l8-4z"/><path d="M9 12l2 2 4-4"/>', '#2f7d4f');
const icoLayers = iconSvg('<path d="M12 3l9 4.5-9 4.5-9-4.5L12 3z"/><path d="M3 12l9 4.5 9-4.5"/><path d="M3 16.5l9 4.5 9-4.5"/>', '#e08a1e');
const icoWarn = iconSvg('<path d="M12 3L2 20h20L12 3z"/><path d="M12 9v5M12 17h.01"/>', '#c0392b');
const icoCheck = iconSvg('<circle cx="12" cy="12" r="9"/><path d="M8 12l3 3 5-6"/>', '#2f7d4f');
const icoSliders = iconSvg('<path d="M4 7h16M4 12h16M4 17h16"/><circle cx="9" cy="7" r="2" fill="#fff"/><circle cx="15" cy="12" r="2" fill="#fff"/><circle cx="10" cy="17" r="2" fill="#fff"/>', '#336791');
const icoStep = iconSvg('<path d="M4 18h4v-4h4v-4h4V6h4"/>', '#e08a1e');
const icoChat = iconSvg('<path d="M4 5h16v11H8l-4 4V5z"/><path d="M8 9h8M8 13h5"/>', '#336791');

export const slides = lamDeck({ chuong: 'Chapter 8 — Testing Nest apps', bai: '8.5' }, [
  {
    cover: true,
    t: 'Lab: Covering the<br>bookings module',
    sub: 'How good are the tests? Plant 8 bugs and count —<br>unit, guard, policy, filter &amp; e2e until 8/8 die.',
  },

  {
    t: 'Goal and pass criteria',
    body: icards([
      [icoBug, 'Plant 8 realistic bugs', 'Flip ' + c('<=') + ' to ' + c('<') + ', drop a filter status, open an undeclared route — real developer mistakes.'],
      [icoTarget, 'Measure real catching power', 'See why <b>31 green tests</b> and <b>89% line coverage</b> still catch <b>0/8</b> planted bugs.'],
      [icoLayers, 'Apply all 3 Chapter 8 levels', 'Unit (8.1), guard/policy/filter (8.2), and e2e (8.3) — always pick the cheapest level.'],
      [icoShield, 'Check the checker', 'Prove your test suite can go red, and verify a green baseline before trusting any result.'],
    ], 2, { fs: 20 }) +
    box('Starting point & pass criteria',
      `<ul style="margin:4px 0 0;font-size:21px">
        <li><b>Start:</b> project after milestone 7 + milestone 8 test setup (${c('taoApp()')}, 1 DB per worker) — <b>31 green tests</b>.</li>
        <li><b>Pass:</b> ${c('dot-bien.py')} reports <b>8/8 caught</b>, suite is <b>green on unmodified code</b>, and every test name is clear to a reviewer without reading the body.</li>
      </ul>`, 'xanh'),
  },

  {
    t: 'Everyday analogy first: the smoke detector test button',
    body: `${smokeDetector()}
<p style="font-size:22px;margin:0"><b>"All tests green"</b> says nothing on its own — just like a quiet smoke detector might mean <b>no fire</b> or <b>no battery</b>. The test button tells those two apart.</p>
${two(
  box('What mutants do', 'Planting a deliberate bug is pressing the <b>test button</b> on your test suite — a real test must beep (go red).', 'xanh'),
  box('This lab in one line', 'Done by hand with <b>8 realistic mutants</b> across the bookings &amp; auth modules until every mutant dies.', 'lam')
)}`,
  },

  {
    t: 'Mutation testing: loop and five key terms',
    body: flow([
      { t: '1. Baseline', s: 'must pass (green)', mau: '#2f7d4f' },
      { t: '2. Plant 1 bug', s: 'edit 1 line in src', mau: '#c0392b' },
      { t: '3. Run vitest', s: 'restore in finally', mau: '#336791' },
      { t: '4. Score', s: 'red: killed · green: gap', mau: '#e08a1e' },
    ], { h: 122, fs: 21 }) +
    bang(['Term', 'Meaning in this lab'], [
      ['Mutant', 'A copy of the source code with <b>one small deliberate change</b> (e.g. ' + c('<=') + ' → ' + c('<') + ').'],
      ['Killed / Survived', '<b>Killed</b> = ≥ 1 test failed (red) · <b>Survived</b> = all tests stayed green with the bug in place.'],
      ['Boundary value', 'The exact value at a rule limit (' + c('08:00') + ' when now is ' + c('08:00') + ', ' + c('30') + ' of ' + c('30') + ' seats).'],
      ['Default deny', 'The guard branch for an <b>undeclared route</b> — must have its own dedicated unit test.'],
      ['Baseline run', 'Running the suite on <b>unmodified code first</b>; a red baseline makes every mutant score fake.'],
    ], { crit: true, co: 19 }),
  },

  {
    t: 'Step 1 — How dot-bien.py plants and scores bugs',
    body: sql(`# dot-bien.py — plant 1 mutant, run vitest, always restore file
chay = lambda: subprocess.run(['npx', 'vitest', 'run', '--reporter=dot'], ...)
goc = chay()  # MUST be green on unmodified code — red baseline fakes 8/8!
if goc.returncode != 0: sys.exit('Bộ test đang ĐỎ trên mã gốc...')

for ma, tep, cu, moi, mota in DB:
    p = GOC / tep; s = p.read_text()
    assert s.count(cu) == 1, f'{ma}: không thấy đúng 1 chỗ "{cu}" trong {tep}'
    p.write_text(s.replace(cu, moi))
    try:    r = chay()
    finally: p.write_text(s)          # always restore even on Ctrl-C / error
    do = r.returncode != 0
    print(f'{ma} {"BẮT ✔" if do else "SỐNG ✘"}  {mota:42s} ...')`, { lang: 'python', sm: true, hl: [3, 4, 8, 11] }) +
    steps([
      '<b>Baseline check (lines 3–4):</b> aborts immediately if unmodified code is already failing.',
      '<b>Exact match (line 8):</b> asserts the snippet appears <b>once</b> so a typo cannot silently skip a mutant.',
      '<b>Safe cleanup (line 11):</b> ' + c('finally') + ' restores the original file after every single run.',
    ]),
  },

  {
    t: 'The eight realistic mutants (M1–M8)',
    body: bang(['ID', 'File', 'Planted mutation (real → mutated)', 'Bug introduced'], [
      ['M1', c('bookings.service.ts'), c('s <= this.clock.now()') + ' → ' + c('s < ...'), 'Allows booking at exact now'],
      ['M2', c('bookings.service.ts'), c('attendees > capacity') + ' → ' + c('>='), 'Rejects full 30/30 room'],
      ['M3', c('bookings.service.ts'), c("notIn: ['CANCELLED','REJECTED']") + ' → ' + c("['CANCELLED']"), 'Rejected slot stays busy'],
      ['M4', c('bookings.service.ts'), c('where: { id, version: b.version }') + ' → ' + c('{ id }'), 'Drops optimistic lock'],
      ['M5', c('perm.guard.ts'), c('if (!perm) throw Forbidden...') + ' → ' + c('return true;'), 'Undeclared route left OPEN'],
      ['M6', c('booking.policy.ts'), c("{ managerId: u.id, status: 'PENDING' }") + ' → drop status', 'Re-approves closed booking'],
      ['M7', c('problem.filter.ts'), c('status >= 500 ?') + ' → ' + c('status > 500 ?'), 'HTTP 500 leaks raw message'],
      ['M8', c('auth.service.ts'), c('d.email.toLowerCase()') + ' → ' + c('d.email'), 'Case-sensitive email login'],
    ], { crit: true, co: 16 }) +
    box('Notice', 'Every mutant is a <b>single-line mistake</b> real developers ship in PRs — boundary flips, dropped conditions, missing normalization.', 'lam'),
  },

  {
    t: 'Step 2 — Running against the 31 existing tests',
    body: term(`$ python3 dot-bien.py      # bộ test của mốc 7: 31 test
mã gốc: Tests  31 passed (31)
M1 SỐNG ✘  cho đặt lịch bắt đầu ĐÚNG lúc này          Tests  31 passed (31)
M2 SỐNG ✘  đủ 30/30 chỗ cũng bị từ chối               Tests  31 passed (31)
M3 SỐNG ✘  lịch bị từ chối vẫn hiện là "bận"          Tests  31 passed (31)
M4 SỐNG ✘  mất khoá lạc quan (hai người cùng duyệt)   Tests  31 passed (31)
M5 SỐNG ✘  route quên khai quyền thì MỞ               Tests  31 passed (31)
M6 SỐNG ✘  duyệt lại lịch đã duyệt/đã từ chối         Tests  31 passed (31)
M7 SỐNG ✘  lỗi 500 lộ thông điệp gốc                  Tests  31 passed (31)
M8 SỐNG ✘  đăng nhập phân biệt hoa/thường email       Tests  31 passed (31)
— bắt 0/8 đột biến`, { sm: true, hl: [11] }) +
    two(
      box('Zero caught (0/8)', 'All 31 tests of milestone 7 are good tests — each checks a real rule through HTTP — yet <b>every single planted bug survived</b>.', 'do2'),
      box('Why they missed', 'They only walked <b>main paths</b>: 07:30, 5 attendees, 1 approval, declared routes — no boundaries, no concurrency, no undeclared route.', '')
    ),
  },

  {
    t: 'The coverage trap: 100% lines, 0/8 bugs caught',
    body: `${coverageChart()}
${bang(['File (milestone 7 · 31 tests)', '% Stmts', '% Branch', '% Funcs', '% Lines', 'Mutants caught'], [
      ['All files', '86.31', '69.42', '85.52', '89.47', '<span class="do">0 / 8</span>'],
      [c('booking.policy.ts'), '90', '75', '100', '<b>100</b>', '<span class="do">M6 survived</span>'],
      [c('perm.guard.ts'), '92.3', '80', '100', '<b>100</b>', '<span class="do">M5 survived</span>'],
      [c('problem.filter.ts'), '94.11', '62.06', '100', '<b>100</b>', '<span class="do">M7 survived</span>'],
      [c('bookings.service.ts'), '82.05', '70.83', '85.71', '92.59', '<span class="do">M1–M4 survived</span>'],
    ], { crit: true, co: 16 })}
<p style="font-size:20px;margin:0"><b>Lesson:</b> Coverage only proves a line <b>executed</b> — not that an assertion noticed when the line broke.</p>`,
  },

  {
    t: 'Step 3 — Pick the cheapest level that sees the bug',
    body: `${testPyramid()}
${bang(['Mutants', 'Level', 'Design hint'], [
      ['M1, M2', 'Unit (8.1)', 'Fixed clock at ' + c('08:00') + '; book at exact ' + c('08:00') + '; book exact ' + c('30') + ' of ' + c('30') + ' seats.'],
      ['M4', 'Unit (8.1)', 'Real race is non-deterministic; assert ' + c('updateMany') + ' filters by ' + c('version') + ' and ' + c('count: 0') + ' ⇒ 409.'],
      ['M5, M6, M7', 'Component (8.2)', 'No-decorator handler ⇒ 403; pure CASL table over 4 statuses; unknown error with table name.'],
      ['M3, M8', 'E2E (8.3)', 'Reject booking then read room busy list; log in with uppercase email via HTTP + DB.'],
    ], { crit: true, co: 18 })}`,
  },

  {
    t: 'Unit tests (1/2): boundaries with a fixed Clock (M1, M2)',
    body: ts(`// lab85/don-vi.spec.ts — fake Prisma DB + fixed Clock (08:00)
const BAY_GIO = new Date('2027-01-05T08:00:00+07:00');
// Test.createTestingModule: PrismaService → db, Clock → { now: () => BAY_GIO }
const dat = (start: string, attendees = 5) => svc.create({ roomId: 1, attendees,
  start: \`2027-01-05T\${start}:00+07:00\`, end: '2027-01-05T11:00:00+07:00' }, NGUOI.an);
describe('biên thời gian (bây giờ = 08:00)', () => {
  it('07:30 ⇒ quá khứ', () => expect(dat('07:30')).rejects.toMatchObject({ errorCode: 'BOOKING_IN_PAST' }));
  it('08:00 (M1)', () => expect(dat('08:00')).rejects.toMatchObject({ errorCode: 'BOOKING_IN_PAST' }));
  it('08:30 ⇒ được', () => expect(dat('08:30')).resolves.toMatchObject({ userId: NGUOI.an.id }));
});
describe('biên sức chứa (phòng 30 chỗ)', () => {
  it('30 ⇒ được (M2)', () => expect(dat('09:00', 30)).resolves.toBeDefined());
  it('31 ⇒ 400', () => expect(dat('09:00', 31)).rejects.toMatchObject({ status: 400 }));
});`, { sm: true, hl: [8, 12] }) +
    two(
      box('Kills M1 (exact now)', 'Injecting a fixed ' + c('Clock') + ' lets us sit <b>right on 08:00</b> with zero flakiness.', 'xanh'),
      box('Kills M2 (30/30 seats)', 'Testing <b>30</b> (allowed) right next to <b>31</b> (400) catches ' + c('>') + ' flipped to ' + c('>=') + '.', 'lam')
    ),
  },

  {
    t: 'Unit tests (2/2): proving the optimistic lock (M4)',
    body: ts(`// lab85/don-vi.spec.ts — M4: conditional UPDATE with version
it('đổi trạng thái là UPDATE có điều kiện version (khoá lạc quan)', async () => {
  db.booking.findUnique.mockResolvedValue({ id: 7, userId: NGUOI.an.id, roomId: 1,
    status: 'PENDING', version: 3, room: { managerId: NGUOI.gv.id } });
  db.booking.updateMany.mockResolvedValue({ count: 0 });
  await expect(svc.setStatus(NGUOI.gv, 7, 'approve'))
    .rejects.toMatchObject({ status: 409, errorCode: 'BOOKING_CHANGED' });
  expect(db.booking.updateMany.mock.calls[0][0].where).toEqual({ id: 7, version: 3 });
});`, { sm: true, hl: [5, 8] }) +
    optLockSvg() +
    box('Why unit instead of e2e for M4?', 'Two parallel HTTP requests rarely collide deterministically. Mocking ' + c('count: 0') + ' AND asserting ' + c('where: { id: 7, version: 3 }') + ' proves both the 409 handling and the SQL predicate.', 'xanh'),
  },

  {
    t: 'Component test: default-deny PermGuard (M5)',
    body: ts(`// lab85/thanh-phan.spec.ts — PermGuard (M5)
it('PermGuard: handler không khai @Public/@AnyUser/@CanPerm ⇒ 403', () => {
  class C { quen() {} }
  const ctx = createMock<ExecutionContext>({
    getHandler: () => C.prototype.quen,
    getClass: () => C,
    switchToHttp: () => ({ getRequest: () => ({ user: { id: 1, role: 'ADMIN' } }) }),
  });
  expect(() => new PermGuard(new Reflector()).canActivate(ctx))
    .toThrow(expect.objectContaining({ status: 403, errorCode: 'ROUTE_NOT_DECLARED' }));
});`, { sm: true, hl: [3, 9, 10] }) +
    two(
      box('Why ONLY a unit test catches M5', 'Every real controller route already has a decorator. Only a synthetic ' + c('class C { quen() {} }') + ' exercises the default-deny branch.', 'do2'),
      box('Even ADMIN is blocked', 'Notice the mocked user has ' + c("role: 'ADMIN'") + ': an undeclared route must fail closed for <b>everyone</b>, not open up by accident.', 'xanh')
    ),
  },

  {
    t: 'Component test: pure CASL policy table (M6)',
    body: ts(`// lab85/thanh-phan.spec.ts — bookingAbility (M6)
describe('bookingAbility — giảng viên quản lý phòng 1', () => {
  const a = bookingAbility(NGUOI.gv);
  const lich = (status: string) => subject('Booking', {
    userId: NGUOI.an.id, roomId: 1, status, managerId: NGUOI.gv.id, started: false,
  });
  it.each([['PENDING', true], ['APPROVED', false], ['REJECTED', false], ['CANCELLED', false]])(
    'approve lịch %s ⇒ %s', (st, mong) => {
      expect(a.can('approve', lich(st))).toBe(mong);
      expect(a.can('reject', lich(st))).toBe(mong);
    });
});`, { sm: true, hl: [7, 8, 9, 10] }) +
    bang(['Booking status', 'Real policy (status: PENDING)', 'Mutant M6 (status dropped)', 'Outcome'], [
      [c('PENDING'), '<span class="xanh">true</span>', 'true', 'Both allow'],
      [c('APPROVED'), '<span class="xanh">false</span>', '<span class="do">true (bug!)</span>', 'Killed by ' + c('it.each') + ' ✔'],
      [c('REJECTED'), '<span class="xanh">false</span>', '<span class="do">true (bug!)</span>', 'Killed by ' + c('it.each') + ' ✔'],
      [c('CANCELLED'), '<span class="xanh">false</span>', '<span class="do">true (bug!)</span>', 'Killed by ' + c('it.each') + ' ✔'],
    ], { crit: true, co: 17 }),
  },

  {
    t: 'Component test: hiding internal 500 errors (M7)',
    body: ts(`// lab85/thanh-phan.spec.ts — ProblemFilter (M7)
it('ProblemFilter: lỗi lạ ⇒ 500 và detail KHÔNG chứa thông điệp gốc', () => {
  Logger.overrideLogger(false); const reply = vi.fn();   // silence expected 500 log
  const f = new ProblemFilter({ httpAdapter: { reply, setHeader: vi.fn() } } as never);
  const host = createMock<ArgumentsHost>({ switchToHttp: () => ({
    getRequest: () => ({ id: 'r1', originalUrl: '/x' }), getResponse: () => ({}) }) });
  f.catch(new Error('relation "users" does not exist'), host);
  expect(reply.mock.calls[0][2]).toBe(500);
  expect(reply.mock.calls[0][1].detail).not.toContain('users');
});`, { sm: true, hl: [7, 8, 9] }) +
    filterSvg() +
    box('Security angle', 'Flipping ' + c('>= 500') + ' to ' + c('> 500') + ' leaves HTTP 500 unmasked — attackers learn internal table names (' + c('"users"') + ') from raw Postgres errors.', 'do2'),
  },

  {
    t: 'E2E tests: what only PostgreSQL can decide (M3, M8)',
    body: ts(`// lab85/http.e2e.spec.ts — real HTTP (supertest) + real PostgreSQL via taoApp()
beforeAll(async () => { app = await taoApp(); }); afterAll(() => app.close());
const http = () => request(app.getHttpServer());
it('lịch bị TỪ CHỐI trả lại khung giờ: không còn trong danh sách bận', async () => { // M3
  const b = (await http().post('/bookings').set(bearer(app, 'an')).send({ roomId: 1,
    start: '2027-01-08T07:30:00+07:00', end: '2027-01-08T09:30:00+07:00', attendees: 5 }).expect(201)).body;
  await http().patch(\`/bookings/\${b.id}/reject\`).set(bearer(app, 'gv')).expect(200);
  const ban = (await http().get('/bookings/room/1').set(bearer(app, 'binh')).expect(200)).body;
  expect(ban.map((x: { id: number }) => x.id)).not.toContain(b.id);
});
it('email không phân biệt hoa/thường khi đăng nhập', async () => {                    // M8
  await http().post('/auth/login')
    .send({ email: NGUOI.an.email.toUpperCase(), password: MAT_KHAU }).expect(200);
});`, { sm: true, hl: [7, 9, 13] }) +
    two(
      box('Kills M3 (busy list)', 'Exercises the real Prisma ' + c("notIn: ['CANCELLED', 'REJECTED']") + ' SQL query end to end.', 'xanh'),
      box('Kills M8 (case-insensitive)', 'Sends ' + c('email.toUpperCase()') + ' through ' + c('/auth/login') + ' against real user rows in PostgreSQL.', 'lam')
    ),
  },

  {
    t: 'Step 4 — Running dot-bien.py again: 8/8 killed!',
    body: term(`$ python3 dot-bien.py      # thêm 3 tệp test của lab
mã gốc: Tests  45 passed (45)
M1 BẮT ✔  cho đặt lịch bắt đầu ĐÚNG lúc này          Tests  1 failed | 44 passed (45)
M2 BẮT ✔  đủ 30/30 chỗ cũng bị từ chối               Tests  1 failed | 44 passed (45)
M3 BẮT ✔  lịch bị từ chối vẫn hiện là "bận"          Tests  1 failed | 44 passed (45)
M4 BẮT ✔  mất khoá lạc quan (hai người cùng duyệt)   Tests  1 failed | 44 passed (45)
M5 BẮT ✔  route quên khai quyền thì MỞ               Tests  1 failed | 44 passed (45)
M6 BẮT ✔  duyệt lại lịch đã duyệt/đã từ chối         Tests  1 failed | 44 passed (45)
M7 BẮT ✔  lỗi 500 lộ thông điệp gốc                  Tests  1 failed | 44 passed (45)
M8 BẮT ✔  đăng nhập phân biệt hoa/thường email       Tests  1 failed | 44 passed (45)
— bắt 8/8 đột biến`, { sm: true, hl: [2, 11] }) +
    bang(['Suite', 'Tests', 'Stmts %', 'Branch %', 'Lines %', 'Mutants killed'], [
      ['Before (milestone 7)', '31', '86.31', '69.42', '89.47', '<span class="do">0 / 8</span>'],
      ['After (+3 lab files)', '<b>45</b> (+14, &lt; 1s)', '<b>90.52</b>', '<b>77.07</b>', '<b>92.98</b>', '<span class="xanh">8 / 8 (1 fail each!)</span>'],
    ], { crit: true, co: 17 }) +
    box('Surgical precision', '14 new tests in under 1 second (only 2 touch HTTP + DB) — and each mutant fails <b>exactly 1 test</b>, naming the broken rule.', 'xanh'),
  },

  {
    t: 'Trap: break it on purpose — a checker with a bug',
    body: vsd(
      `<p style="font-size:20px;margin:0"><b>Run mutants without checking baseline</b></p>
       <ul style="font-size:19px;margin:8px 0 0">
         <li>Suite is <b>already red</b> on unmodified code.</li>
         <li>Every mutant run exits non-zero → script proudly prints <b>8/8 caught!</b></li>
         <li>False confidence: a broken checker catches nothing.</li>
       </ul>`,
      `<p style="font-size:20px;margin:0"><b>Run unmodified baseline FIRST</b></p>
       <ul style="font-size:19px;margin:8px 0 0">
         <li>If ${c('goc.returncode != 0')}, <b>abort immediately</b> before mutating any file.</li>
         <li>Only when baseline is <b>100% green</b> does a red mutant run mean a bug was caught.</li>
         <li>Same discipline applies to every CI check.</li>
       </ul>`,
      '✗ False 8/8 (happened on our first run!)',
      '✓ Verified baseline (how dot-bien.py works now)'
    ) +
    icards([
      [icoWarn, 'Real cause #1: wrong test expectation', 'One solution test asserted the wrong value, so it was red even on untouched, correct code.'],
      [icoBug, 'Real cause #2: missing DATABASE_URL_TEST', 'Without the env var, global setup crashed on every single run — making all 8 mutants look "killed".'],
    ], 2, { fs: 19 }),
  },

  {
    t: 'Real incident: CrowdStrike Falcon (19 July 2024)',
    body: `${crowdstrikeSvg()}
${icards([
      [icoCheck, '1. Prove checks can go red', 'A validator that cannot reject bad input is not a check — test your tests with mutants.'],
      [icoSliders, '2. Test declared vs passed', 'Template declared 21 fields, caller passed 20. Test exact contract boundaries (like M2).'],
      [icoStep, '3. Roll out gradually', 'Never push unverified updates to all hosts at once — CrowdStrike now stages releases.'],
    ], 3, { fs: 18 })}
${box('Why this belongs in a NestJS lab', 'No test ever ran that combination of <b>real input + real code</b>. The automated <b>Content Validator</b> itself had a logic bug and let bad data ship to millions of machines.', 'do2')}`,
  },

  {
    t: 'On the job & what interviewers will ask',
    body: icards([
      [icoChat, '“90% coverage — well tested?”', 'No. Here <b>89% line coverage caught 0/8 bugs</b>. Coverage finds untouched lines; mutants measure assertion strength.'],
      [icoBug, '“What is mutation testing?”', 'Make small automatic code edits and check that ≥ 1 test fails for each. Surviving mutants reveal missing assertions (tool: <b>Stryker</b>).'],
      [icoLayers, '“Which Nest tests first?”', 'Business rule boundaries (unit), default-deny guard &amp; policy paths (unit), plus a few e2e tests for DB-only rules.'],
      [icoCheck, '“How do you know a test can fail?”', '<b>See it red once:</b> write it before the fix, or deliberately break the code like we did with M1–M8.'],
    ], 2, { fs: 18 }) +
    box('💼 On the job: ending the QA debate', 'Before a release, QA asks <i>“how do you know your tests are good?”</i>. A coverage number invites doubts; a short table — <b>“8 typical bugs planted, 8 caught, here is the script”</b> — ends the meeting. On large repos, run <b>Stryker</b> on the most critical module only (full runs are slow).', 'lam'),
  },

  {
    t: 'Mini-exercise: pick the level and kill the mutant',
    body: `<p style="font-size:21px;margin:0">Suppose we add three more mutants to the bookings module. For each one, pick the <b>cheapest test level</b> (Unit / Component / E2E) and name the <b>exact assertion</b> that kills it:</p>
${bang(['New mutant', 'Code change', 'Your choice (level + assertion)'], [
      ['M9', c('end <= start') + ' → ' + c('end < start') + ' in ' + c('BookingsService'), 'Unit (8.1) or E2E? Which start/end pair?'],
      ['M10', c('role === "ADMIN"') + ' bypass dropped in ' + c('PermGuard'), 'Unit / Guard (8.2) or E2E? How to call?'],
      ['M11', 'Unique exclusion constraint dropped in Postgres migration', 'Unit (8.1) or E2E (8.3)? Why?'],
    ], { crit: true, co: 18 })}
${box('Solution',
      `<ul style="margin:4px 0 0;font-size:19px">
        <li><b>M9 → Unit (8.1):</b> fake DB + fixed Clock; pass ${c('start === end')} (e.g. both 09:00) and expect rejection — exact boundary!</li>
        <li><b>M10 → Guard (8.2):</b> instantiate ${c('new PermGuard(new Reflector())')} with a declared ${c('@CanPerm')} handler and an ${c('ADMIN')} user; expect ${c('true')}.</li>
        <li><b>M11 → E2E (8.3):</b> only <b>real PostgreSQL</b> enforces a DB constraint — a mocked Prisma client can never see a missing constraint.</li>
      </ul>`, 'xanh')}`,
  },

  {
    t: 'Check yourself',
    to: true,
    giua: true,
    body: `<ol>
  <li>In this lab, ${c('perm.guard.ts')} and ${c('booking.policy.ts')} had <b>100% line coverage</b>, yet M5 and M6 survived. How is that possible?</li>
  <li>Why did we test M5 (undeclared route) and M4 (optimistic lock) at the <b>unit / component</b> level instead of e2e?</li>
  <li>Why does ${c('dot-bien.py')} run the full suite on <b>unmodified code first</b> and abort if it fails?</li>
</ol>
${box('Answers',
  '1) Line coverage only checks that lines <b>ran</b>, not that tests asserted the exact condition or tested the missing-decorator / non-PENDING branches. ' +
  '2) M5: no undeclared route exists in the real app; M4: a real race is non-deterministic, whereas mocking ' + c('count: 0') + ' + checking ' + c('where: { id, version }') + ' is fast and deterministic. ' +
  '3) If the baseline is already red (wrong assertion or missing ' + c('DATABASE_URL_TEST') + '), every mutant run exits non-zero and falsely reports 8/8 caught.', 'xanh')}`,
  },

  {
    t: 'Summary',
    to: true,
    giua: true,
    body: `<ul>
  <li><b>31 green tests</b> and <b>89.47% line coverage</b> caught <b>0/8</b> planted bugs.</li>
  <li><b>14 targeted tests</b> (12 unit/component + 2 e2e, &lt; 1 second) killed <b>8/8</b> — each mutant by exactly one test.</li>
  <li>Pick the <b>cheapest level</b> that can see the bug: unit for rules &amp; pure policies, e2e for what only PostgreSQL decides.</li>
  <li><b>Check the checker:</b> green baseline first, prove tests can go red (<b>CrowdStrike 2024</b>).</li>
</ul>
${box('Keep learning & next up',
  '<b>Next:</b> Lesson <b>8.6</b> (boundary &amp; schema traps) · Cross-links: <b>Testing 8.1</b> (Coverage) · <b>Testing 8.2</b> (Mutation testing &amp; Stryker) · <b>NestJS 7.6</b> (Permission matrix lab).', 'lam')}`,
  },
]);
