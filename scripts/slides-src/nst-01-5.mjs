/**
 * nst-01-5 — NestJS · Chapter 1 · Lesson 1.5 "Lab: A Notes API in Nest, side by side with its Express version".
 * Source: ngu-canh/bai-web.html (Nest 12 + Node 22 + Vitest 4.1.12; Express baseline from Node.js 5.5).
 */
import { lamDeck, ts, js, term, bang, two, cot, box, steps, cards, icards, iconSvg, layers, vsd, c, cap } from './_nst-chung.mjs';

export const deck = {
  key: 'nst-01-5',
  code: 'NEST 1.5',
  title: 'Lab: Notes API in Nest vs. Express',
  sub: 'Same HTTP contract, two frameworks — code, diff & tests',
};

/* SVG #1 (Slide 3): Same service counter (HTTP contract), two different kitchens behind it. */
const twoKitchens = () => `<svg viewBox="0 0 1110 305" width="1110" height="305" font-family="Arial">
  <defs>
    <marker id="arrOr" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#b85a2b"/></marker>
    <marker id="arrBl" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#336791"/></marker>
  </defs>
  <rect x="175" y="6" width="760" height="66" rx="12" fill="#eef4fa" stroke="#336791" stroke-width="3"/>
  <text x="555" y="34" text-anchor="middle" font-size="22" font-weight="800" fill="#245077">Same Service Counter — HTTP Contract (/api/v1/notes)</text>
  <text x="555" y="59" text-anchor="middle" font-size="17" fill="#404040">Clients send the same 12 curl calls and expect identical status codes &amp; JSON</text>

  <line x1="270" y1="120" x2="380" y2="75" stroke="#b85a2b" stroke-width="3" marker-end="url(#arrOr)"/>
  <line x1="840" y1="120" x2="730" y2="75" stroke="#336791" stroke-width="3" marker-end="url(#arrBl)"/>
  <text x="275" y="96" text-anchor="middle" font-size="16" font-weight="700" fill="#b85a2b">same JSON</text>
  <text x="835" y="96" text-anchor="middle" font-size="16" font-weight="700" fill="#336791">same JSON</text>

  <rect x="15" y="122" width="510" height="176" rx="14" fill="#fff7ef" stroke="#e08a1e" stroke-width="3"/>
  <text x="270" y="152" text-anchor="middle" font-size="21" font-weight="800" fill="#b85a2b">Express Kitchen — one open workbench</text>
  <rect x="35" y="168" width="142" height="62" rx="8" fill="#fff" stroke="#e08a1e" stroke-width="2"/>
  <text x="106" y="196" text-anchor="middle" font-size="17" font-weight="700" fill="#404040">app.mjs</text>
  <text x="106" y="218" text-anchor="middle" font-size="16" fill="#666">app.use order</text>
  <rect x="199" y="168" width="142" height="62" rx="8" fill="#fff" stroke="#e08a1e" stroke-width="2"/>
  <text x="270" y="196" text-anchor="middle" font-size="17" font-weight="700" fill="#404040">routes.mjs</text>
  <text x="270" y="218" text-anchor="middle" font-size="16" fill="#666">req/res logic</text>
  <rect x="363" y="168" width="142" height="62" rx="8" fill="#fff" stroke="#e08a1e" stroke-width="2"/>
  <text x="434" y="196" text-anchor="middle" font-size="17" font-weight="700" fill="#404040">errors.mjs</text>
  <text x="434" y="218" text-anchor="middle" font-size="16" fill="#666">hand-written</text>
  <text x="270" y="264" text-anchor="middle" font-size="17" font-weight="700" fill="#9a4a12">81 lines · manual wiring &amp; singleton import</text>
  <text x="270" y="286" text-anchor="middle" font-size="16" fill="#666">Fast to start — easy to drift on route #50</text>

  <rect x="585" y="122" width="510" height="176" rx="14" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="3"/>
  <text x="840" y="152" text-anchor="middle" font-size="21" font-weight="800" fill="#1f6b40">NestJS Kitchen — modular stations</text>
  <rect x="605" y="168" width="142" height="62" rx="8" fill="#fff" stroke="#2f7d4f" stroke-width="2"/>
  <text x="676" y="196" text-anchor="middle" font-size="17" font-weight="700" fill="#245077">NotesModule</text>
  <text x="676" y="218" text-anchor="middle" font-size="16" fill="#666">wires pieces</text>
  <rect x="769" y="168" width="142" height="62" rx="8" fill="#fff" stroke="#336791" stroke-width="2"/>
  <text x="840" y="196" text-anchor="middle" font-size="17" font-weight="700" fill="#245077">Controller</text>
  <text x="840" y="218" text-anchor="middle" font-size="16" fill="#666">HTTP only</text>
  <rect x="933" y="168" width="142" height="62" rx="8" fill="#fff" stroke="#2f7d4f" stroke-width="2"/>
  <text x="1004" y="196" text-anchor="middle" font-size="17" font-weight="700" fill="#1f6b40">NotesService</text>
  <text x="1004" y="218" text-anchor="middle" font-size="16" fill="#666">pure TS · DI</text>
  <text x="840" y="264" text-anchor="middle" font-size="17" font-weight="700" fill="#1f6b40">93 lines · uniform layout &amp; swappable DI</text>
  <text x="840" y="286" text-anchor="middle" font-size="16" fill="#666">Costs +12 lines — pays off in teams &amp; tests</text>
</svg>`;

/* SVG #3 (Slide 6): Bootstrap & Module DI wiring tree (fits inside right 40% column ~430px). */
const moduleTree = () => `<svg viewBox="0 0 430 330" width="430" height="330" font-family="Arial">
  <defs>
    <marker id="mBoot" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#b85a2b"/></marker>
    <marker id="mDi" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#2f7d4f"/></marker>
  </defs>
  <rect x="65" y="8" width="300" height="52" rx="10" fill="#fff7ef" stroke="#e08a1e" stroke-width="2.5"/>
  <text x="215" y="32" text-anchor="middle" font-size="18" font-weight="800" fill="#b85a2b">main.ts</text>
  <text x="215" y="51" text-anchor="middle" font-size="16" fill="#555">NestFactory + shutdown hooks</text>
  <line x1="215" y1="60" x2="215" y2="88" stroke="#b85a2b" stroke-width="2.5" marker-end="url(#mBoot)"/>

  <rect x="105" y="92" width="220" height="46" rx="10" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <text x="215" y="121" text-anchor="middle" font-size="19" font-weight="800" fill="#245077">AppModule</text>
  <line x1="215" y1="138" x2="215" y2="166" stroke="#b85a2b" stroke-width="2.5" marker-end="url(#mBoot)"/>
  <text x="230" y="157" font-size="16" fill="#666">imports</text>

  <rect x="20" y="170" width="390" height="150" rx="12" fill="#f9fbfd" stroke="#336791" stroke-width="2.5" stroke-dasharray="6 4"/>
  <text x="215" y="198" text-anchor="middle" font-size="19" font-weight="800" fill="#245077">NotesModule</text>

  <rect x="34" y="218" width="164" height="84" rx="10" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <text x="116" y="252" text-anchor="middle" font-size="17" font-weight="800" fill="#245077">NotesController</text>
  <text x="116" y="276" text-anchor="middle" font-size="16" fill="#555">controllers: […]</text>

  <rect x="238" y="218" width="158" height="84" rx="10" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="317" y="252" text-anchor="middle" font-size="17" font-weight="800" fill="#1f6b40">NotesService</text>
  <text x="317" y="276" text-anchor="middle" font-size="16" fill="#555">providers: […]</text>

  <line x1="238" y1="260" x2="202" y2="260" stroke="#2f7d4f" stroke-width="3" marker-end="url(#mDi)"/>
  <text x="218" y="248" text-anchor="middle" font-size="16" font-weight="700" fill="#1f6b40">DI</text>
</svg>`;

/* SVG #4 (Slide 10): 12 curl requests grouped into 4 test categories. */
const testMatrix = () => {
  const g = [
    ['Create & Read (5)', 'POST ×2 · Location', 'GET page & q=nest', '#2f7d4f', '#f1f9f4'],
    ['Update & Delete (3)', 'PATCH /1 [200]', 'DELETE /2 [204 → 404]', '#336791', '#eef4fa'],
    ['Validation & 404 (2)', 'POST no title [422]', 'GET /notes/999 [404]', '#e08a1e', '#fff7ef'],
    ['Framework Edges (2)', 'GET /khong-co [404]', 'broken JSON [400]', '#c0392b', '#fdf0ee'],
  ];
  const bw = 264, gap = 18;
  let s = `<svg viewBox="0 0 1110 116" width="1110" height="116" font-family="Arial">`;
  g.forEach(([h, l1, l2, m, bg], i) => {
    const x = i * (bw + gap);
    s += `<rect x="${x + 2}" y="4" width="${bw - 4}" height="108" rx="12" fill="${bg}" stroke="${m}" stroke-width="2.5"/>`;
    s += `<text x="${x + bw / 2}" y="34" text-anchor="middle" font-size="19" font-weight="800" fill="${m}">${h}</text>`;
    s += `<text x="${x + bw / 2}" y="66" text-anchor="middle" font-size="16" fill="#333">${l1}</text>`;
    s += `<text x="${x + bw / 2}" y="92" text-anchor="middle" font-size="16" fill="#555">${l2}</text>`;
  });
  return s + '</svg>';
};

/* SVG #5 (Slide 12): Proportional stacked line-count chart (wc -l: Express 81 vs Nest 93). */
const wcChart = () => {
  const px = 7.4; // 93 * 7.4 = 688px bar width
  const x0 = 155;
  const ex = [
    ['app', 12, '#e08a1e'],
    ['', 4, '#b85a2b'],
    ['err', 9, '#c0392b'],
    ['notes.routes (36)', 36, '#336791'],
    ['service (20)', 20, '#2f7d4f'],
  ];
  const ns = [
    ['', 5, '#e08a1e'],
    ['', 6, '#b85a2b'],
    ['', 6, '#8e5ea2'],
    ['notes.controller (49)', 49, '#336791'],
    ['service (27)', 27, '#2f7d4f'],
  ];
  const row = (y, label, total, parts, lc) => {
    let x = x0, out = `<text x="6" y="${y + 29}" font-size="20" font-weight="800" fill="${lc}">${label}</text>`;
    parts.forEach(([t, n, m]) => {
      const w = Math.round(n * px);
      out += `<rect x="${x}" y="${y}" width="${w - 2}" height="42" rx="5" fill="${m}"/>`;
      if (t) out += `<text x="${x + (w - 2) / 2}" y="${y + 27}" text-anchor="middle" font-size="16" font-weight="700" fill="#fff">${t}</text>`;
      x += w;
    });
    out += `<text x="${x + 12}" y="${y + 29}" font-size="20" font-weight="800" fill="${lc}">${total} lines</text>`;
    return out;
  };
  return `<svg viewBox="0 0 1110 164" width="1110" height="164" font-family="Arial">` +
    `<text x="6" y="20" font-size="17" font-weight="700" fill="#555">wc -l across all 5 files (exact real counts) — Nest is NOT shorter (+12 lines)</text>` +
    row(36, 'Express', 81, ex, '#b85a2b') +
    row(92, 'NestJS', 93, ns, '#245077') +
    `<text x="${x0}" y="152" font-size="16" fill="#666">Tiny left segments — Express: index.mjs (4) · Nest: app.module (5), main.ts (6), notes.module (6)</text>` +
    `</svg>`;
};

/* SVG #6 (Slide 14): Dependency Injection swap in unit tests (Prod vs useValue fake). */
const diSwap = () => `<svg viewBox="0 0 1110 162" width="1110" height="162" font-family="Arial">
  <defs>
    <marker id="mProd" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#336791"/></marker>
    <marker id="mTest" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#2f7d4f"/></marker>
  </defs>
  <rect x="6" y="6" width="528" height="150" rx="12" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <text x="270" y="34" text-anchor="middle" font-size="19" font-weight="800" fill="#245077">Production (NotesModule)</text>
  <rect x="26" y="54" width="188" height="76" rx="10" fill="#fff" stroke="#336791" stroke-width="2"/>
  <text x="120" y="88" text-anchor="middle" font-size="18" font-weight="700" fill="#245077">NotesController</text>
  <text x="120" y="112" text-anchor="middle" font-size="16" fill="#555">unchanged class</text>
  <line x1="320" y1="92" x2="218" y2="92" stroke="#336791" stroke-width="3" marker-end="url(#mProd)"/>
  <text x="269" y="81" text-anchor="middle" font-size="16" font-weight="700" fill="#245077">DI injects</text>
  <rect x="322" y="54" width="192" height="76" rx="10" fill="#fff" stroke="#2f7d4f" stroke-width="2"/>
  <text x="418" y="88" text-anchor="middle" font-size="18" font-weight="700" fill="#1f6b40">NotesService</text>
  <text x="418" y="112" text-anchor="middle" font-size="16" fill="#555">real Map store</text>

  <rect x="576" y="6" width="528" height="150" rx="12" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="840" y="34" text-anchor="middle" font-size="19" font-weight="800" fill="#1f6b40">Unit Test (Test.createTestingModule)</text>
  <rect x="596" y="54" width="188" height="76" rx="10" fill="#fff" stroke="#336791" stroke-width="2"/>
  <text x="690" y="88" text-anchor="middle" font-size="18" font-weight="700" fill="#245077">NotesController</text>
  <text x="690" y="112" text-anchor="middle" font-size="16" fill="#1f6b40">0 lines edited!</text>
  <line x1="890" y1="92" x2="788" y2="92" stroke="#2f7d4f" stroke-width="3" stroke-dasharray="6 4" marker-end="url(#mTest)"/>
  <text x="839" y="81" text-anchor="middle" font-size="16" font-weight="700" fill="#1f6b40">useValue</text>
  <rect x="892" y="54" width="192" height="76" rx="10" fill="#fff7ef" stroke="#e08a1e" stroke-width="2.5"/>
  <text x="988" y="88" text-anchor="middle" font-size="18" font-weight="700" fill="#b85a2b">Fake Service</text>
  <text x="988" y="112" text-anchor="middle" font-size="16" fill="#555">{ get: () =&gt; id 7 }</text>
</svg>`;

/* SVG #7 (Slide 18): Route declaration order trap (/notes/stats vs /notes/:id). */
const routeOrder = () => `<svg viewBox="0 0 1110 142" width="1110" height="142" font-family="Arial">
  <defs>
    <marker id="mErr" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#c0392b"/></marker>
    <marker id="mOk" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#2f7d4f"/></marker>
  </defs>
  <rect x="6" y="4" width="536" height="134" rx="12" fill="#fdf0ee" stroke="#c0392b" stroke-width="2.5"/>
  <text x="274" y="30" text-anchor="middle" font-size="18" font-weight="800" fill="#a52a1d">✗ Wrong order — :id steals "stats"</text>
  <rect x="18" y="44" width="174" height="36" rx="6" fill="#fff" stroke="#c0392b" stroke-width="2"/>
  <text x="105" y="68" text-anchor="middle" font-size="16" font-weight="700" fill="#a52a1d" font-family="Menlo,monospace">1. @Get(':id')</text>
  <rect x="18" y="90" width="174" height="36" rx="6" fill="#fff" stroke="#ccc" stroke-width="1.5"/>
  <text x="105" y="114" text-anchor="middle" font-size="16" fill="#888" font-family="Menlo,monospace">2. @Get('stats')</text>
  <line x1="194" y1="62" x2="236" y2="62" stroke="#c0392b" stroke-width="3" marker-end="url(#mErr)"/>
  <text x="244" y="58" font-size="16" font-weight="700" fill="#a52a1d">GET /notes/stats</text>
  <text x="244" y="82" font-size="16" fill="#555">id = "stats" → Number(id) = NaN</text>
  <text x="244" y="106" font-size="16" font-weight="700" fill="#a52a1d">⇒ 404 Note stats does not exist</text>

  <rect x="568" y="4" width="536" height="134" rx="12" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="836" y="30" text-anchor="middle" font-size="18" font-weight="800" fill="#1f6b40">✓ Right order — static path first</text>
  <rect x="580" y="44" width="174" height="36" rx="6" fill="#fff" stroke="#2f7d4f" stroke-width="2"/>
  <text x="667" y="68" text-anchor="middle" font-size="16" font-weight="700" fill="#1f6b40" font-family="Menlo,monospace">1. @Get('stats')</text>
  <rect x="580" y="90" width="174" height="36" rx="6" fill="#fff" stroke="#336791" stroke-width="1.5"/>
  <text x="667" y="114" text-anchor="middle" font-size="16" fill="#245077" font-family="Menlo,monospace">2. @Get(':id')</text>
  <line x1="756" y1="62" x2="798" y2="62" stroke="#2f7d4f" stroke-width="3" marker-end="url(#mOk)"/>
  <text x="806" y="58" font-size="16" font-weight="700" fill="#1f6b40">GET /notes/stats</text>
  <text x="806" y="82" font-size="16" fill="#555">matches static route directly</text>
  <text x="806" y="106" font-size="16" font-weight="700" fill="#1f6b40">⇒ 200 { total, longestTitle }</text>
</svg>`;

/* Line icons for icards (24×24 stroke SVG). */
const icoCode = iconSvg('<polyline points="16 18 22 12 16 6"/><polyline points="8 6 2 12 8 18"/>', '#336791');
const icoDiff = iconSvg('<path d="M12 3v18"/><path d="M5 8h4"/><path d="M7 6v4"/><path d="M15 16h4"/><rect x="3" y="3" width="18" height="18" rx="3"/>', '#e08a1e');
const icoScale = iconSvg('<path d="M12 3v18"/><path d="M5 7h14"/><path d="M4 15l3-8 3 8a3 3 0 0 1-6 0z"/><path d="M14 15l3-8 3 8a3 3 0 0 1-6 0z"/>', '#b85a2b');
const icoCheck = iconSvg('<path d="M9 11l3 3L22 4"/><path d="M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11"/>', '#2f7d4f');
const icoLayers = iconSvg('<polygon points="12 2 2 7 12 12 22 7 12 2"/><polyline points="2 17 12 22 22 17"/><polyline points="2 12 12 17 22 12"/>', '#336791');
const icoShield = iconSvg('<path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/><path d="M9 12l2 2 4-4"/>', '#2f7d4f');

export const slides = lamDeck({ chuong: 'Chapter 1 — Nest under the hood', bai: '1.5' }, [
  {
    cover: true,
    t: 'Lab: A Notes API in Nest,<br>side by side with Express',
    sub: 'Same HTTP contract, two frameworks —<br>compare the code, diff the output, test with DI.',
  },

  {
    t: 'What you will build & learn in this lab',
    body: `<p style="margin:0;font-size:23px">The clearest way to see what Nest adds is to port an API you already built in Express (<b>Node.js 5.5</b>) and keep the contract identical.</p>
${icards([
  [icoCode, 'Port /api/v1/notes', 'Build all 5 routes in a fresh <b>Nest 12</b> project (in memory, no database) with strict separation.'],
  [icoDiff, 'Run 1 script & diff', `Fire the same 12 ${c('curl')} calls at Express and Nest — dissect the exact 2 lines that differ.`],
  [icoScale, 'Compare honestly', 'Check real line counts (<b>81</b> vs <b>93</b>), wiring, error handling, and what you truly buy.'],
  [icoCheck, 'Test almost for free', `Write 1 unit test using ${c('useValue')} DI swap and 1 port-free e2e test with ${c('supertest')}.`],
], 2, { fs: 20 })}
${box('Done when', `The ${c('curl')} script produces the same lines as Express (except the 2 documented default-error diffs), and both the unit test and e2e test pass.`, 'xanh')}`,
  },

  {
    t: 'Everyday analogy: same counter, two kitchens',
    body: `${twoKitchens()}
<p style="font-size:22px;margin:0">Clients only ever see the <b>counter</b> (URLs, status codes, JSON). Putting two different frameworks behind the exact same contract exposes every trade-off clearly.</p>
${two(
  box('What stays identical', `All 5 endpoints, status codes (<b>200, 201, 204, 404, 422</b>), ${c('Location')} header, and custom error JSON.`, 'lam'),
  box('What every diff points to', 'The two tiny differences in output point directly to <b>Chapter 2 (DI)</b> and <b>Chapter 3 (Exception Filters)</b>.', 'xanh')
)}`,
  },

  {
    t: 'The lab brief: /api/v1/notes contract (90 min)',
    body: `${bang(
      ['Request', 'Must return (in-memory, Nest 12)'],
      [
        [`${c('GET /api/v1/notes?page=&limit=&q=')}`, `${c('200')} ${c('{items, page, limit, total}')}; limit capped at <b>50</b>; ${c('q')} filters title (case-insensitive)`],
        [`${c('GET /api/v1/notes/:id')}`, `${c('200')} note, or ${c('404 {"error":{"code":"NOTE_NOT_FOUND",…}}')}`],
        [`${c('POST /api/v1/notes')}`, `${c('201')} + header ${c('Location: /api/v1/notes/<id>')}; missing/blank title ⇒ ${c('422 VALIDATION_FAILED')}`],
        [`${c('PATCH /api/v1/notes/:id')}`, `${c('200')} updated note; only fields sent are changed; unknown id ⇒ ${c('404')}`],
        [`${c('DELETE /api/v1/notes/:id')}`, `${c('204')} empty body; second delete ⇒ ${c('404')}`],
      ],
      { crit: true, co: 19 }
    )}
${box('Hints before coding', `The error response body is whatever object you pass to an ${c('HttpException')} subclass — e.g. ${c('new NotFoundException({ error: {…} })')}. Review lesson 1.3 for ${c('@HttpCode')} and ${c('passthrough')}.`, 'lam')}`,
  },

  {
    t: 'Three non-negotiable architecture rules',
    body: `${layers([
      { t: 'HTTP Layer', s: 'Express adapter · JSON', mau: '#e08a1e', ben: 'Rule 2: no @Res() unless needed' },
      { t: 'NotesController', s: 'routes · status · exceptions', mau: '#336791', ben: 'Rule 3: zero try/catch blocks' },
      { t: 'NotesService', s: 'Map&lt;number, Note&gt; · pure TS', mau: '#2f7d4f', ben: 'Rule 1: zero HTTP imports' },
    ], { bh: 74, gap: 28, fs: 21, mui: ['decorators map requests', 'constructor DI injects service'] })}
${cards([
  ['1 · HTTP-free service', `No ${c('HttpException')}, no ${c('Response')}. The same service works in HTTP, CLI, cron, or tests.`],
  ['2 · Minimal @Res()', `Avoid ${c('@Res()')} — use<br>${c('@Res({ passthrough: true })')}<br>only for dynamic headers.`],
  ['3 · Zero try/catch', 'Throw built-in Nest exceptions and let the framework filter turn them into HTTP responses.'],
], 3)}`,
  },

  {
    t: 'Bootstrapping & wiring the Nest app',
    body: `${two(
      ts(`// src/main.ts
const app = await NestFactory.create(AppModule);
app.enableShutdownHooks(); // SIGTERM => graceful close
await app.listen(process.env.PORT ?? 3000);

// src/app.module.ts
@Module({ imports: [NotesModule] })
export class AppModule {}

// src/notes/notes.module.ts
@Module({
  controllers: [NotesController],
  providers: [NotesService],
}) export class NotesModule {}`, { sm: true, hl: [3, 12, 13] }),
      moduleTree(),
      'r64'
    )}
${box('Why enableShutdownHooks()?', `Calling ${c('app.enableShutdownHooks()')} lets Nest close the server gracefully on ${c('SIGTERM')} instead of dropping in-flight requests (covered in depth in <b>Chapter 11</b>).`, 'lam')}`,
  },

  {
    t: 'The pure service: NotesService',
    body: `${ts(`@Injectable() export class NotesService {
  private notes = new Map<number, Note>(); private nextId = 1;
  list({ page, limit, q }: { page: number; limit: number; q?: string }) {
    let items = [...this.notes.values()];
    if (q) items = items.filter((n) => n.title.toLowerCase().includes(q.toLowerCase()));
    return { items: items.slice((page - 1) * limit, page * limit), page, limit, total: items.length };
  }
  get(id: number) { return this.notes.get(id); }
  create(d: { title: string; body: string }): Note {
    const note = { id: this.nextId++, ...d, createdAt: new Date().toISOString() };
    this.notes.set(note.id, note); return note; }
  update(id: number, patch: Partial<Pick<Note, 'title' | 'body'>>) {
    const note = this.notes.get(id); if (note) Object.assign(note, patch); return note; }
  remove(id: number) { return this.notes.delete(id); } }`, { sm: true, hl: [1, 8, 14] })}
${two(
  box('Zero HTTP coupling', `When a note is missing, ${c('get')} returns ${c('undefined')} and ${c('remove')} returns ${c('false')}. The service never decides HTTP status codes.`, 'xanh'),
  box('Why @Injectable()?', `Marks ${c('NotesService')} as a provider so the Nest container builds one instance and injects it into ${c('NotesController')}.`, 'lam')
)}`,
  },

  {
    t: 'NotesController (1/2): list, get, patch, delete',
    body: `${ts(`@Controller('api/v1/notes')
export class NotesController {
  constructor(private readonly notes: NotesService) {}
  @Get() list(@Query('page') page = '1', @Query('limit') limit = '10', @Query('q') q?: string) {
    return this.notes.list({ page: Number(page), limit: Math.min(Number(limit), 50), q });
  }
  @Get(':id') get(@Param('id') id: string) {
    const note = this.notes.get(Number(id)); if (!note) throw khongThay(id); return note; }
  @Patch(':id') update(@Param('id') id: string, @Body() b: { title?: string; body?: string }) {
    const patch = Object.fromEntries(Object.entries({ title: b?.title, body: b?.body })
      .filter(([, v]) => v !== undefined));
    const note = this.notes.update(Number(id), patch); if (!note) throw khongThay(id); return note; }
  @Delete(':id') @HttpCode(204) remove(@Param('id') id: string) {
    if (!this.notes.remove(Number(id))) throw khongThay(id); } }`, { sm: true, hl: [3, 8, 13] })}
${two(
  box('Custom error payload', `${c("khongThay(id)")} returns ${c("new NotFoundException({ error: { code: 'NOTE_NOT_FOUND', message } })")} — no ${c('try/catch')} needed.`, 'lam'),
  box('Partial PATCH & 204', `Filtering out ${c('undefined')} keys guarantees PATCH only mutates sent fields; ${c('@HttpCode(204)')} returns an empty body.`, 'xanh')
)}`,
  },

  {
    t: 'NotesController (2/2): POST & dynamic Location',
    body: `${ts(`@Post()                                  // POST returns 201 by default
create(
  @Body() b: { title?: unknown; body?: unknown },
  @Res({ passthrough: true }) res: Response,
) {
  if (typeof b?.title !== 'string' || b.title.trim() === '')
    throw new UnprocessableEntityException(loi('VALIDATION_FAILED', 'title is required'));
  const body = typeof b.body === 'string' ? b.body : '';
  const note = this.notes.create({ title: b.title.trim(), body });
  res.location(\`/api/v1/notes/\${note.id}\`);
  return note;
}`, { sm: true, hl: [1, 4, 7, 10] })}
${vsd(
  `<p style="font-size:19px;margin:0">Using plain <b>${c('@Res()')}</b> hands total control to Express. Forgetting ${c('res.json()')} makes the request <b>hang</b>, disables interceptors, and breaks Fastify portability.</p>`,
  `<p style="font-size:19px;margin:0"><b>${c('@Res({ passthrough: true })')}</b> sets the dynamic ${c('Location')} header (which static ${c('@Header()')} cannot), while Nest still serializes ${c('return note')}. <i>Ch 3: an interceptor removes res completely.</i></p>`,
  '✗ Plain @Res()', '✓ @Res({ passthrough: true })'
)}`,
  },

  {
    t: 'One test script (kich-ban.sh), 12 real requests',
    body: `${testMatrix()}
${term(`$ curl -X POST localhost:3000/api/v1/notes … -d '{"title":"Learning Nest","body":"chapter 1"}'
{"id":1,"title":"Learning Nest","body":"chapter 1","createdAt":"…"}   [201]
$ curl -X POST localhost:3000/api/v1/notes … -d '{"body":"no title"}'
{"error":{"code":"VALIDATION_FAILED","message":"title is required"}}   [422]
$ curl -sI -X POST …  (Location header)
Location: /api/v1/notes/3
$ curl localhost:3000/api/v1/notes?q=nest
{"items":[{"id":1,"title":"Learning Nest",…}],"page":1,"limit":10,"total":1}   [200]
$ curl localhost:3000/api/v1/notes/999
{"error":{"code":"NOTE_NOT_FOUND","message":"Note 999 does not exist"}}   [404]
$ curl -X DELETE localhost:3000/api/v1/notes/2
   [204]`, { sm: true, hl: [2, 4, 6, 10, 12] })}
${cap('Real Nest 12 output from kich-ban.sh (timestamps masked with "…"). The exact same script ran against Express.')}`,
  },

  {
    t: 'The diff surprise: 10/12 identical, 2 differ',
    body: `${term(`22c22
< {"error":{"code":"NOT_FOUND","message":"Cannot GET /api/v1/khong-co"}}   [404]
---
> {"message":"Cannot GET /api/v1/khong-co","error":"Not Found","statusCode":404}   [404]
24c24
< {"error":{"code":"INTERNAL","message":"Unexpected end of JSON input"}}   [400]
---
> {"message":"Unexpected end of JSON input","error":"Bad Request","statusCode":400}   [400]`, { sm: true, title: 'diff express.out nest.out   (< Express, > Nest)', hl: [2, 4, 6, 8] })}
${two(
  box('Line 22 — unknown route (404)', `A non-existent route never reaches ${c('NotesController')}, so Nest’s built-in filter answers with its default shape. One global <b>ExceptionFilter</b> (Lesson 3.2) unifies every error.`, 'lam'),
  box('Line 24 — broken JSON: hidden Express bug!', `Look at Express: HTTP <b>400</b> with ${c('"code":"INTERNAL"')}! The hand-written ${c('errorHandler')} forgot body-parser errors. Nobody noticed until both apps were diffed.`, 'do2')
)}
${box('Takeaway', 'Both diffs happen outside your controller handlers — proving why one tested global exception filter beats ad-hoc error middleware.', 'xanh')}`,
  },

  {
    t: 'Side by side: Express vs. Nest code & size',
    body: `${two(
      cot(cap('<b>Express</b> — src/routes/notes.routes.mjs'), js(`router.get('/:id', (req, res) => {
  const note = service.get(Number(req.params.id));
  if (!note) throw khongThay(req.params.id);
  res.json(note);
});
router.delete('/:id', (req, res) => {
  if (!service.remove(Number(req.params.id)))
    throw khongThay(req.params.id);
  res.status(204).end();
});`, { sm: true })),
      cot(cap('<b>Nest</b> — src/notes/notes.controller.ts'), ts(`@Get(':id')
get(@Param('id') id: string) {
  const note = this.notes.get(Number(id));
  if (!note) throw khongThay(id);
  return note;
}
@Delete(':id') @HttpCode(204)
remove(@Param('id') id: string) {
  if (!this.notes.remove(Number(id)))
    throw khongThay(id);
}`, { sm: true }))
    )}
${wcChart()}`,
  },

  {
    t: 'Honest comparison: what you actually buy',
    body: `${bang(
      ['Dimension', 'Express', 'NestJS'],
      [
        ['Lines (5 files)', '81', '93 — Nest is <b>not</b> shorter'],
        ['Where wiring lives', `${c('app.mjs')}: order of ${c('app.use')} matters`, 'modules + decorators; fixed lifecycle (1.4)'],
        ['Who creates service', 'route imports a module-level singleton', 'DI container; controller asks in constructor'],
        ['Error handling', `hand-written ${c('AppError')} + middleware (holes)`, 'built-in exceptions; 1 global filter (3.2)'],
        ['Test without HTTP', `awkward: handler needs ${c('req')}/${c('res')}`, `call ${c("controller.get('999')")}; swap via ${c('useValue')}`],
        ['Test over HTTP', `${c('supertest(createApp())')} (split app/server)`, `${c('createNestApplication()')} + ${c('init()')}, no port`],
      ],
      { crit: true, co: 18 }
    )}
${box('The honest conclusion', 'On a 5-route API, Nest costs a dozen extra lines. What you buy is that the <b>50th route looks like the 5th</b>, new teammates know where everything goes, and tests can replace any dependency.', 'xanh')}`,
  },

  {
    t: 'Unit tests: swapping dependencies with useValue',
    body: `${ts(`describe('NotesController', () => {
  it('missing id => NotFoundException with NOTE_NOT_FOUND', async () => {
    const mod = await Test.createTestingModule({
      controllers: [NotesController], providers: [NotesService],
    }).compile();
    expect(() => mod.get(NotesController).get('999')).toThrow(NotFoundException);
  });
  it('swap real service with fake (useValue)', async () => {
    const mod = await Test.createTestingModule({
      controllers: [NotesController],
      providers: [{ provide: NotesService, useValue: { get: () => ({ id: 7, title: 'giả' }) } }],
    }).compile();
    expect(mod.get(NotesController).get('7')).toEqual({ id: 7, title: 'giả' }); }); });`, { sm: true, hl: [11, 13] })}
${diSwap()}`,
  },

  {
    t: 'E2E tests without a port — and real Vitest output',
    body: `${ts(`beforeAll(async () => {
  const mod = await Test.createTestingModule({ imports: [AppModule] }).compile();
  app = mod.createNestApplication();
  await app.init();                              // listens on no port
});
it('POST => 201 + Location, then GET reads it back', async () => {
  const tao = await request(app.getHttpServer()).post('/api/v1/notes').send({ title: 'e2e' }).expect(201);
  expect(tao.headers.location).toBe(\`/api/v1/notes/\${tao.body.id}\`);
  await request(app.getHttpServer()).get(tao.headers.location).expect(200); });`, { sm: true, hl: [4, 7, 8] })}
${term(`$ npx vitest run --reporter=verbose
 RUN  v4.1.12 …/notes-nest
 ✓ src/notes/notes.controller.spec.ts > NotesController > GET :id … 56ms
 ✓ src/notes/notes.controller.spec.ts > NotesController > … (useValue) 3ms
   Duration  450ms (transform 52ms, setup 0ms, import 234ms, tests 60ms, …)
$ npm run test:e2e -- --reporter=verbose
 ✓ test/notes.e2e-spec.ts > Notes API (e2e) > POST ⇒ 201 + Location … 30ms
 ✓ test/notes.e2e-spec.ts > Notes API (e2e) > POST thiếu title ⇒ 422 3ms`, { sm: true, hl: [3, 4, 7, 8] })}
${cap('Real Vitest v4.1.12 run: unit suite 450ms (2 passed), e2e suite 520ms (2 passed) — zero ports opened.')}`,
  },

  {
    t: 'Common traps from this lab',
    body: `${vsd(
      `<p style="font-size:19px;margin:0">Throwing ${c('NotFoundException')} or calling ${c('res.status(404)')} inside ${c('NotesService')} — couples business logic to HTTP and breaks reuse in CLI, queues, or unit tests.</p>`,
      `<p style="font-size:19px;margin:0">Keep ${c('NotesService')} pure TypeScript (returns ${c('undefined')} or ${c('false')}); let ${c('NotesController')} translate missing items into HTTP exceptions.</p>`,
      '✗ Trap 1 — HTTP inside the service', '✓ Pure service, translating controller'
    )}
${vsd(
      `<p style="font-size:19px;margin:0">Express ${c('errorHandler')} falls back to ${c("err.code ?? 'INTERNAL'")} — silently tagging broken JSON (${c('400')}) as ${c('"INTERNAL"')} because body-parser errors lack ${c('err.code')}.</p>`,
      `<p style="font-size:19px;margin:0">Handle ${c("err.type === 'entity.parse.failed'")} explicitly in Express — or install one tested global ${c('ExceptionFilter')} in Nest (Lesson 3.2).</p>`,
      '✗ Trap 2 — Unhandled body-parser error', '✓ Explicit parse error / global filter'
    )}
${box('Mental check', 'Every layer has one clear job: <b>service</b> = domain rules, <b>controller</b> = HTTP translation, <b>filter</b> = one error shape.', 'lam')}`,
  },

  {
    t: 'Interview round: Chapter 1 questions',
    body: `${bang(
      ['Interviewer asks…', 'Crisp, senior-ready answer'],
      [
        [`What does ${c('@Injectable()')} actually do?`, `Marks a provider and, with ${c('emitDecoratorMetadata')}, records constructor types (${c('design:paramtypes')}) for DI. No decorator ⇒ no metadata.`],
        ['Middleware vs. guard?', `Middleware runs <b>before</b> routing (no handler info); guard runs <b>after</b> with ${c('ExecutionContext')} (class, handler, role metadata).`],
        [`Why does ${c('GET /users/me')} fail?`, `Declared <b>after</b> ${c('GET /users/:id')} — ${c(':id')} matched ${c('"me"')} first. Put static routes first; verify in ${c('Mapped')} logs.`],
        [`When would you use ${c('@Res()')}?`, `Low-level work (streaming). You lose auto-response (hangs if forgotten), interceptors, and Fastify portability. Use ${c('passthrough: true')} for headers.`],
        ['Is Nest faster than Express?', '<b>No</b> — default adapter <i>is</i> Express + a layer. Chosen for structure, DI, and testability. Use Fastify adapter (11.4) for raw throughput.'],
      ],
      { crit: true, co: 18 }
    )}
${box('How to answer like a senior', `Tie every answer back to Nest’s mechanics: <b>metadata</b> (${c('design:paramtypes')}), <b>request lifecycle</b> (1.4), and <b>adapter trade-offs</b> (Express default vs. Fastify in 11.4).`, 'xanh')}`,
  },

  {
    t: 'Extra exercises & the route-order trap',
    body: `${steps([
      `Add ${c('GET /api/v1/notes/stats')} returning ${c('{ total, longestTitle }')}. Where must it be declared, and why?`,
      `Write the missing unit test: ${c('POST')} without a title throws ${c('UnprocessableEntityException')}, without starting HTTP.`,
      `Fix Express’s ${c('errorHandler')} for body-parser (${c("err.type === 'entity.parse.failed'")}), then run ${c('diff')} again.`,
    ])}
${routeOrder()}
${box('Answer to Exercise 1', `Declare ${c("@Get('stats')")} <b>before</b> ${c("@Get(':id')")} — routes match top-to-bottom (the exact same trap as ${c('/users/me')} in lesson 1.3).`, 'xanh')}`,
  },

  {
    t: 'Check yourself',
    to: true,
    giua: true,
    body: `<ol>
<li>Why did ${c('POST /api/v1/notes')} use ${c('@Res({ passthrough: true })')} instead of ${c('@Header()')} or plain ${c('@Res()')}?</li>
<li>Why did Express and Nest differ on 2 of 12 ${c('curl')} calls — and what Express bug did ${c('diff')} expose?</li>
<li>Nest uses 93 lines vs. Express’s 81 on 5 routes. Why pick Nest anyway?</li>
</ol>
${box('Answers', `1) ${c('@Header()')} is static while ${c('Location')} needs the new id; ${c('passthrough')} keeps Nest’s auto-JSON. 2) Unknown route &amp; broken JSON hit Nest’s default filter; Express tagged broken JSON (400) as ${c('"INTERNAL"')}. 3) Route #50 stays uniform, layout is clear for teams, and DI swaps fakes via ${c('useValue')}.`, 'xanh')}`,
  },

  {
    t: 'Summary & what comes next',
    body: `<p style="margin:0;font-size:23px">Chapter 1 complete — you ported a real Express API to <b>Nest 12</b> and proved every diff with <b>Vitest</b>.</p>
${icards([
      [icoCheck, '10 / 12 responses identical', `Same HTTP contract across Express and Nest — verified side by side with one ${c('curl')} script.`],
      [icoShield, '2 default-error diffs', `Unknown route &amp; broken JSON bypass handlers — fixed by a global ${c('ExceptionFilter')} (Ch 3).`],
      [icoScale, 'Uniformity over brevity', '<b>93</b> lines vs <b>81</b>: Nest isn’t shorter; it stays predictable at scale and swaps dependencies in tests.'],
      [icoLayers, 'Clean layer boundaries', 'Services stay HTTP-free; controllers translate; exceptions replace manual status codes.'],
    ], 2, { fs: 20 })}
${two(
  box('Next up — Chapter 2', `<b>Dependency Injection</b>: how ${c('@Injectable()')}, providers, and ${c('useValue')} work under the hood (plus Ch 3 global ${c('ExceptionFilter')}).`, 'xanh'),
  box('References & cross-links', '<b>Node.js 5.5</b> (Express baseline) · <b>Testing</b> course (unit/e2e basics; Ch 8 for Nest) · <b>NestJS Docs</b> (Testing &amp; Exception Filters).', 'lam')
)}`,
  },
]);
