/**
 * sb-08-5 — Spring Boot · Chapter 8 · Lesson 8.5 "Chapter 8 lab + interview questions"
 * Nguồn: ngu-canh/bai-web.html (Spring Boot 4.1.2, Flyway 12.4.0, PostgreSQL 16.15).
 */
import { lamDeck, sql, xml, term, sh, bang, two, cot, box, steps, icards, iconSvg, vsd, c } from './_sb-chung.mjs';

export const deck = {
  key: 'sb-08-5',
  code: 'SB 8.5',
  title: 'Chapter 8 lab + interview questions',
  sub: 'Adopting Flyway on a live hand-built database · baseline · idempotency · 5 interview Qs',
};

/* SVG 1 (Slide 3): Analogy — two databases converging to the exact same state. */
const twoTracksSvg = () => {
  const bx = (x, y, t, s, m, dash = false) =>
    `<rect x="${x}" y="${y}" width="190" height="84" rx="11" fill="${m}14" stroke="${m}" stroke-width="2.5"${dash ? ' stroke-dasharray="7 5"' : ''}/>` +
    `<text x="${x + 95}" y="${y + 34}" text-anchor="middle" font-size="20" font-weight="800" fill="${m}">${t}</text>` +
    `<text x="${x + 95}" y="${y + 62}" text-anchor="middle" font-size="16" fill="#444">${s}</text>`;
  const arr = (x1, y, x2, m = '#b85a2b') =>
    `<line x1="${x1}" y1="${y}" x2="${x2}" y2="${y}" stroke="${m}" stroke-width="3" marker-end="url(#m85)"/>`;
  return `<svg viewBox="0 0 1110 270" width="1110" height="270" font-family="Arial">
  <defs><marker id="m85" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#b85a2b"/></marker></defs>
  <text x="10" y="54" font-size="20" font-weight="800" fill="#336791">Empty DB</text>
  <text x="10" y="78" font-size="16" fill="#666">new ship in yard</text>
  ${bx(190, 14, 'V1', 'create 3 tables', '#336791')}
  ${arr(382, 56, 426)}
  ${bx(430, 14, 'V2', 'seed 3 labs', '#2f7d4f')}
  ${arr(622, 56, 666)}
  ${bx(670, 14, 'V3', 'add building', '#e08a1e')}
  ${arr(862, 56, 906)}
  ${bx(910, 14, 'R__', 'lab_usage view', '#b85a2b')}

  <text x="10" y="176" font-size="20" font-weight="800" fill="#b85a2b">Old prod DB</text>
  <text x="10" y="200" font-size="16" fill="#666">already at sea</text>
  ${bx(190, 136, '1 BASELINE', 'V1 skipped!', '#e08a1e', true)}
  ${arr(382, 178, 426)}
  ${bx(430, 136, 'V2', 'ON CONFLICT ok', '#2f7d4f')}
  ${arr(622, 178, 666)}
  ${bx(670, 136, 'V3', 'add building', '#e08a1e')}
  ${arr(862, 178, 906)}
  ${bx(910, 136, 'R__', 'lab_usage view', '#b85a2b')}

  <text x="555" y="256" text-anchor="middle" font-size="18" font-weight="700" fill="#1f6b40">Both paths end at the exact same schema &amp; view — without touching a single live row.</text>
</svg>`;
};

/* SVG 2 (Slide 4): Starting assets & new requirements (left column of two('r46')). */
const situationSvg = () => `<svg viewBox="0 0 430 436" width="430" height="436" font-family="Arial">
  <rect x="6" y="6" width="418" height="118" rx="12" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <text x="24" y="38" font-size="20" font-weight="800" fill="#245077">lab8/starter</text>
  <text x="24" y="68" font-size="16" fill="#333">Lab 7 app (bookings, locking, ProblemDetail)</text>
  <text x="24" y="96" font-size="16" fill="#555">ddl-auto=validate · needs manual schema.sql</text>

  <text x="215" y="148" text-anchor="middle" font-size="22" font-weight="800" fill="#b85a2b">+</text>

  <rect x="6" y="160" width="418" height="122" rx="12" fill="#fff7ef" stroke="#e08a1e" stroke-width="2.5"/>
  <text x="24" y="192" font-size="20" font-weight="800" fill="#b85a2b">lab8/prod-cu.sql</text>
  <text x="24" y="222" font-size="16" fill="#333">Hand-built prod · no flyway_schema_history</text>
  <text x="24" y="252" font-size="17" font-weight="700" fill="#a52a1d">3 labs · 25 students · 5 real bookings</text>

  <text x="215" y="306" text-anchor="middle" font-size="22" font-weight="800" fill="#2f7d4f">↓</text>

  <rect x="6" y="316" width="418" height="114" rx="12" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="24" y="348" font-size="20" font-weight="800" fill="#1f6b40">New requirements</text>
  <text x="24" y="378" font-size="16" fill="#333">1. labs.building NOT NULL (default 'Alpha')</text>
  <text x="24" y="406" font-size="16" fill="#333">2. View lab_usage(code, approved)</text>
</svg>`;

/* SVG 3 (Slide 5): One JAR tested against three databases by cham.sh. */
const threeDbsSvg = () => {
  const db = (x, title, prof, lines, m) =>
    `<rect x="${x}" y="122" width="340" height="186" rx="12" fill="#fff" stroke="${m}" stroke-width="2.5"/>` +
    `<rect x="${x}" y="122" width="340" height="44" rx="12" fill="${m}"/>` +
    `<rect x="${x}" y="154" width="340" height="12" fill="${m}"/>` +
    `<text x="${x + 170}" y="151" text-anchor="middle" font-size="19" font-weight="800" fill="#fff">${title}</text>` +
    `<text x="${x + 170}" y="190" text-anchor="middle" font-size="16" font-weight="700" fill="${m}">${prof}</text>` +
    lines.map((l, i) => `<text x="${x + 16}" y="${220 + i * 27}" font-size="16" fill="#333">${l}</text>`).join('');
  return `<svg viewBox="0 0 1110 316" width="1110" height="316" font-family="Arial">
  <defs><marker id="m3d" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#404040"/></marker></defs>
  <rect x="315" y="6" width="480" height="64" rx="12" fill="#336791"/>
  <text x="555" y="36" text-anchor="middle" font-size="21" font-weight="800" fill="#fff">Your Spring Boot + Flyway App</text>
  <text x="555" y="59" text-anchor="middle" font-size="16" fill="#dbe7f3">one codebase · tested 3 ways by cham.sh</text>
  <line x1="420" y1="70" x2="180" y2="118" stroke="#404040" stroke-width="2.5" marker-end="url(#m3d)"/>
  <line x1="555" y1="70" x2="555" y2="118" stroke="#404040" stroke-width="2.5" marker-end="url(#m3d)"/>
  <line x1="690" y1="70" x2="930" y2="118" stroke="#404040" stroke-width="2.5" marker-end="url(#m3d)"/>
  ${db(10, '1. Empty dev DB', 'profile = dev', [
    '• Runs V1, V2, V3, R__view, R__dev',
    '• History: 5/5 successful rows',
    '• 3 labs + 25 test students · API ok',
  ], '#336791')}
  ${db(385, '2. Old production copy', 'default profile (prod-cu.sql)', [
    '• 1 BASELINE → runs V2, V3, R__view',
    '• History: 4 rows (restart adds 0)',
    '• 5 bookings kept · IOT-01 = 1',
  ], '#e08a1e')}
  ${db(760, '3. Empty "new prod"', 'default profile (no dev)', [
    '• Runs V1, V2, V3, R__view only',
    '• classpath:db/dev is NOT loaded',
    '• 3 reference labs · 0 test students',
  ], '#2f7d4f')}
</svg>`;
};

/* SVG 4 (Slide 8): Score comparison bar chart for all 5 graded builds. */
const shortcutBarsSvg = () => {
  const rows = [
    ['Reference solution (×3)', 8, '#2f7d4f', '8/8 — all checks pass 3 runs in a row'],
    ['Shortcut A: add to V1', 7, '#e08a1e', '7/8 — FAIL 5 (prod missing building)'],
    ['Shortcut B: plain INSERT', 4, '#c0392b', '4/8 — FAIL 3, 5, 6, 8 (duplicate key)'],
    ['Shortcut C: no baseline', 4, '#c0392b', '4/8 — FAIL 3, 5, 6, 8 (non-empty schema)'],
    ['Starter (no Flyway)', 0, '#888888', '0/8 — missing table [bookings]'],
  ];
  let s = `<svg viewBox="0 0 1110 286" width="1110" height="286" font-family="Arial">`;
  rows.forEach(([label, score, mau, note], i) => {
    const y = 14 + i * 54;
    const bw = score === 0 ? 8 : score * 42;
    s += `<text x="248" y="${y + 25}" text-anchor="end" font-size="18" font-weight="700" fill="#333">${label}</text>`;
    s += `<rect x="262" y="${y}" width="336" height="36" rx="6" fill="#f3f0ea"/>`;
    s += `<rect x="262" y="${y}" width="${bw}" height="36" rx="6" fill="${mau}"/>`;
    s += `<text x="616" y="${y + 25}" font-size="17" font-weight="700" fill="${mau}">${note}</text>`;
  });
  return s + '</svg>';
};

/* SVG 5 (Slide 15): 10-point scoring bar. */
const scoreBarSvg = () => `<svg viewBox="0 0 1110 108" width="1110" height="108" font-family="Arial">
  <rect x="10" y="8" width="654" height="58" rx="8" fill="#2f7d4f"/>
  <text x="337" y="45" text-anchor="middle" font-size="21" font-weight="800" fill="#fff">Grader 8/8 (×3 runs) — 6 pts</text>

  <rect x="670" y="8" width="104" height="58" rx="8" fill="#336791"/>
  <text x="722" y="45" text-anchor="middle" font-size="20" font-weight="800" fill="#fff">1 pt</text>
  <text x="722" y="94" text-anchor="middle" font-size="16" font-weight="700" fill="#336791">pg_dump diff</text>

  <rect x="780" y="8" width="212" height="58" rx="8" fill="#e08a1e"/>
  <text x="886" y="45" text-anchor="middle" font-size="20" font-weight="800" fill="#fff">README — 2 pts</text>

  <rect x="998" y="8" width="102" height="58" rx="8" fill="#b85a2b"/>
  <text x="1049" y="45" text-anchor="middle" font-size="20" font-weight="800" fill="#fff">1 pt</text>
  <text x="1049" y="94" text-anchor="middle" font-size="16" font-weight="700" fill="#b85a2b">DML role</text>
</svg>`;

/* SVG 6 (Slide 17): Expand / Contract zero-downtime column change (Q5). */
const expandContractSvg = () => {
  const step = (x, t, l1, l2, m) =>
    `<rect x="${x}" y="14" width="240" height="122" rx="12" fill="${m}14" stroke="${m}" stroke-width="2.5"/>` +
    `<text x="${x + 120}" y="48" text-anchor="middle" font-size="20" font-weight="800" fill="${m}">${t}</text>` +
    `<text x="${x + 120}" y="82" text-anchor="middle" font-size="16" fill="#333">${l1}</text>` +
    `<text x="${x + 120}" y="108" text-anchor="middle" font-size="16" fill="#555">${l2}</text>`;
  const arr = (x1, x2) =>
    `<line x1="${x1}" y1="75" x2="${x2}" y2="75" stroke="#b85a2b" stroke-width="3" marker-end="url(#mec)"/>`;
  return `<svg viewBox="0 0 1110 182" width="1110" height="182" font-family="Arial">
  <defs><marker id="mec" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#b85a2b"/></marker></defs>
  ${step(10, '1. Expand', 'ADD new column', 'with lock_timeout', '#336791')}
  ${arr(254, 289)}
  ${step(293, '2. Deploy 1', 'app writes BOTH', 'backfill old rows', '#e08a1e')}
  ${arr(537, 572)}
  ${step(576, '3. Deploy 2', 'read & write NEW', 'old column unused', '#2f7d4f')}
  ${arr(820, 855)}
  ${step(859, '4. Contract', 'DROP old column', 'with lock_timeout', '#b85a2b')}
  <text x="555" y="168" text-anchor="middle" font-size="17" font-weight="700" fill="#1f6b40">Zero-downtime rollout: old and new app pods coexist cleanly across two deploys.</text>
</svg>`;
};

/* Clean thin-stroke icons for icards. */
const icDb = iconSvg('<ellipse cx="12" cy="5" rx="9" ry="3"/><path d="M3 5v14c0 1.66 4 3 9 3s9-1.34 9-3V5"/><path d="M3 12c0 1.66 4 3 9 3s9-1.34 9-3"/>', '#336791');
const icShield = iconSvg('<path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/><path d="M9 12l2 2 4-4"/>', '#2f7d4f');
const icLayers = iconSvg('<polygon points="12 2 2 7 12 12 22 7 12 2"/><polyline points="2 17 12 22 22 17"/><polyline points="2 12 12 17 22 12"/>', '#e08a1e');
const icMic = iconSvg('<path d="M12 1a3 3 0 0 0-3 3v8a3 3 0 0 0 6 0V4a3 3 0 0 0-3-3z"/><path d="M19 10v2a7 7 0 0 1-14 0v-2"/><line x1="12" y1="19" x2="12" y2="23"/><line x1="8" y1="23" x2="16" y2="23"/>', '#b85a2b');
const icDoc = iconSvg('<path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/><line x1="8" y1="13" x2="16" y2="13"/><line x1="8" y1="17" x2="13" y2="17"/>', '#e08a1e');
const icLock = iconSvg('<rect x="3" y="11" width="18" height="11" rx="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/>', '#b85a2b');
const icFlag = iconSvg('<path d="M4 15s1-1 4-1 5 2 8 2 4-1 4-1V3s-1 1-4 1-5-2-8-2-4 1-4 1z"/><line x1="4" y1="22" x2="4" y2="15"/>', '#336791');
const icRefresh = iconSvg('<polyline points="23 4 23 10 17 10"/><path d="M20.49 15a9 9 0 1 1-2.12-9.36L23 10"/>', '#2f7d4f');

export const slides = lamDeck({ chuong: 'Chapter 8 — Migrations with Flyway', bai: '8.5' }, [
  /* 1. Cover */
  {
    cover: true,
    t: 'Chapter 8 lab +<br>interview questions',
    sub: 'Move a live hand-built LabFlow database onto Flyway from V1 —<br>plus the five migration questions interviewers actually ask.',
  },

  /* 2. Learning goals */
  {
    t: 'What this lab & lesson test',
    body: `
<p style="margin:0">You take the <b>Lab 7 reference app</b> (which still needs manual ${c('schema.sql')}) and put it on <b>Flyway</b> — without breaking a hand-built production database that already holds live bookings.</p>
${icards([
  [icDb, 'Adopt Flyway on live prod', 'Turn today’s production schema into <b>V1</b> and baseline existing tables without losing a row.'],
  [icLayers, 'Separate data by role', '<b>Reference data</b> (3 real labs) runs everywhere idempotently; <b>25 test students</b> live in dev only.'],
  [icShield, 'Prove it on 3 databases', 'Pass all <b>8 automated checks</b> across empty dev, old prod copy, and empty "new prod".'],
  [icMic, 'Defend it in interviews', 'Answer the <b>5 real Chapter 8 questions</b>: baseline, ON CONFLICT, test data, checksums, DDL locks.'],
], 2, { fs: 20 })}
${box('Verified environment', 'All grader runs & outputs in this lesson come from <b>Spring Boot 4.1.2</b>, <b>Flyway 12.4.0</b>, and <b>PostgreSQL 16.15</b>.', 'lam')}`,
  },

  /* 3. Everyday analogy first */
  {
    t: 'Everyday analogy: adopting a logbook mid-voyage',
    body: `
${twoTracksSvg()}
<p style="font-size:22px;margin:0">Think of <b>Flyway</b> as a ship’s build log. A new ship starts at page 1 (<b>V1</b>). A ship already at sea cannot be rebuilt from scratch — you stamp <b>"page 1 already built"</b> (<b>baseline</b>) and log every upgrade from page 2 onward.</p>
${two(
  box('Why baseline works', 'Old prod skips <b>V1</b>, keeps all 5 live bookings intact, and still applies <b>V2, V3, R__</b> automatically.', 'xanh'),
  box('The hidden trap', 'Because old production <b>never runs V1</b>, any edit you slip into V1 silently vanishes on production.', 'do2'),
)}`,
  },

  /* 4. The situation & six tasks */
  {
    t: 'The Lab 8 situation & your six tasks',
    body: two(
      situationSvg(),
      steps([
        `Add Flyway (<b>Boot 4 way</b>, lesson 8.1) &amp; keep <span style="white-space:nowrap">${c('ddl-auto=validate')}</span>.`,
        `Write ${c('V1')} so an empty DB ends with the exact schema prod has today.`,
        `Make the old prod DB accept Flyway without recreating tables or losing a row.`,
        `Seed the <b>3 real labs</b> as reference data: present everywhere, never duplicated.`,
        `Deliver ${c('building')} and ${c('lab_usage')} so <b>both</b> empty and old DBs get them.`,
        `Keep the <b>25 test students</b> strictly in profile ${c('dev')} — 0 in new prod.`,
      ]),
      'r46',
    ),
  },

  /* 5. Three databases graded by cham.sh */
  {
    t: 'One app, three databases: how cham.sh grades you',
    body: `
${threeDbsSvg()}
${box('Done when', `${c('cham.sh')} prints <b>ĐIỂM: 8/8</b> three runs in a row, ${c('V1')} matches production column for column, and no migration file that has already run on production is ever edited.`, 'xanh')}
<p class="nho" style="margin:0">A solution that only works on a fresh laptop DB fails as soon as it meets the copy of old production.</p>`,
  },

  /* 6. Rubric table */
  {
    t: 'The 8 rubric checks in cham.sh',
    body: `
${bang(
  ['#', 'Scope', 'What the automated grader verifies'],
  [
    ['1', 'Empty dev', 'App starts, API returns <b>201 / 404 / 409</b> (Lab 6), history 5/5 ok'],
    ['2', 'Config + JPA', `${c('ddl-auto=validate')} + ${c('spring-boot-starter-flyway')}; Hibernate validates`],
    ['3', 'Old prod copy', `App starts, first history row is ${c('1 BASELINE')}, bookings 5 → 5`],
    ['4', 'Reference data', 'Exactly <b>AI-03, IOT-01, NET-02</b> in both DBs — no duplicates'],
    ['5', 'New column', `${c('labs.building')} is ${c('NOT NULL')} in new DB and ${c("'Alpha'")} on old rows`],
    ['6', 'Stats view', `${c('lab_usage')}: ${c('IOT-01')} has <b>1</b> approved in old DB; <b>3 rows</b> in new DB`],
    ['7', 'Empty new prod', 'Default profile (no dev): <b>0 students</b> — no test data leak'],
    ['8', 'Restart old prod', 'Second boot adds <b>0</b> history rows (stays at 4); validate clean'],
  ],
  { co: 19, crit: true },
)}
${box('Every check tests a real deployment risk', 'Checks 1–2 verify fresh setup; 3–6 &amp; 8 protect live production; check 7 prevents dev test data from reaching production.', 'lam')}`,
  },

  /* 7. Starter run: 0/8 */
  {
    t: 'Running the starter: why it scores 0/8',
    body: `
${sh(`$ bash ~/vbg-dp/scratchpad/sb/lab/c8/run.sh net   # PostgreSQL sb-c8-pg, port 41900
$ bash lab8/chay.sh $PWD/lab8/starter             # build
$ bash lab8/cham.sh $PWD/lab8/starter             # grade`, { sm: true })}
${term(`FAIL 1 CSDL trống ⇒ tự dựng schema, API 201/404/409 — app: Schema validation: missing table [bookings]…
FAIL 2 ddl-auto=validate + starter Flyway, Hibernate kiểm khớp — cấu hình=0 · app: Schema validation:…
FAIL 3 CSDL production cũ ⇒ baseline V1, giữ nguyên lượt đặt — app: UP · lượt đặt 5⇒5 · dòng đầu: không có
FAIL 4 dữ liệu tham chiếu: đúng 3 phòng ở cả hai CSDL — dev: ? · prod: AI-03,IOT-01,NET-02
FAIL 5 cột labs.building có ở CẢ HAI CSDL — dev: không có · prod: không có
FAIL 6 view lab_usage — prod IOT-01: không có · dev: không có dòng
FAIL 7 production mới (không profile dev): 0 sinh viên thử — app: Schema validation: missing table…
FAIL 8 khởi động lại ⇒ không chạy thêm gì, validate sạch —
ĐIỂM: 0/8`, { sm: true, hl: [1, 3, 9], title: 'cham.sh — lab8/starter' })}
${two(
  box('Checks 1, 2, 7 (empty DBs)', 'Hibernate fails immediately: <b>missing table [bookings]</b> — nobody builds the schema.', 'do2'),
  box('Checks 3–6, 8 (old prod)', 'App boots (5 bookings intact), but there is no history table, no <b>building</b>, no view.', 'lam'),
)}`,
  },

  /* 8. Three shortcuts overview */
  {
    t: 'Three tempting shortcuts we graded',
    body: `
<p style="margin:0">Every shortcut below looks reasonable on a developer’s empty database — and breaks when tested against the copy of old production:</p>
${shortcutBarsSvg()}
${box('Why grading shortcuts matters', 'Most Flyway incidents in production come from one of these three mistakes. Seeing the exact failure output makes them easy to spot in code review.', 'do2')}`,
  },

  /* 9. Shortcut A (7/8) */
  {
    t: 'Shortcut A (7/8): "Just add building to V1"',
    body: `
${term(`FAIL 5 cột labs.building có ở CẢ HAI CSDL — dev: character varying NO · prod: không có
ĐIỂM: 7/8`, { sm: true, hl: [1, 2], title: 'cham.sh — Shortcut A (no V3)' })}
${vsd(
  `<p style="font-size:20px;margin:0"><b>Edit V1 to add ${c('building')}</b></p>
<ul style="font-size:19px;margin-top:6px">
<li>Empty dev DB runs V1 → gets ${c('building')} ✓</li>
<li>Old prod was baselined <b>at version 1</b> → V1 <b>never runs</b></li>
<li>Old prod stays missing ${c('building')} forever ✗</li>
</ul>`,
  `<p style="font-size:20px;margin:0"><b>Freeze V1; add ${c('V3')}</b></p>
<ul style="font-size:19px;margin-top:6px">
<li>V1 stays an exact snapshot of old prod</li>
<li>${c('V3')} runs ${c('ALTER TABLE labs ADD COLUMN building…')}</li>
<li>Both empty DB and old prod get ${c('building')} ✓</li>
</ul>`,
  '✗ Wrong (7/8)',
  '✓ Right (8/8)',
)}
${box('Most common real-world Flyway mistake', 'It passes every local test and CI run (all fresh DBs) — and stays invisible until the first query hits production.', 'do2')}`,
  },

  /* 10. Shortcuts B & C (4/8) */
  {
    t: 'Shortcuts B & C (4/8): duplicate keys & no baseline',
    body: `
<p style="font-size:20px;margin:0"><b>B. Reference labs with plain ${c('INSERT')} (no ${c('ON CONFLICT')})</b> — V2 collides with existing ${c('IOT-01')}, rolls back, blocks V3 &amp; R__:</p>
${term(`FAIL 3 CSDL production cũ … app: ERROR: duplicate key value violates unique constraint · 1 BASELINE
FAIL 5, FAIL 6, FAIL 8 … prod: không có · lịch sử 1⇒1
ĐIỂM: 4/8`, { sm: true, hl: [1, 3], title: 'cham.sh — Shortcut B' })}
<p style="font-size:20px;margin:0"><b>C. Forgetting ${c('baseline-on-migrate=true')}</b> — Flyway refuses to run V1 over existing tables in ${c('public')}:</p>
${term(`FAIL 3 CSDL production cũ … app: Found non-empty schema · lượt đặt 5⇒5 · dòng đầu: không có
FAIL 5, FAIL 6, FAIL 8 … Found non-empty schema · lịch sử ⇒
ĐIỂM: 4/8`, { sm: true, hl: [1, 3], title: 'cham.sh — Shortcut C' })}
${box('Safety guard, not a bug', `Shortcut C’s error — ${c('Found non-empty schema(s) "public" but no schema history table')} — protects live data. Combine <b>baseline</b> + <b>ON CONFLICT</b> so V2+ run cleanly.`, 'xanh')}`,
  },

  /* 11. Solution 1/4: dependencies & properties */
  {
    t: 'Solution (1/4): Boot 4 starter & properties',
    body: `
<p style="font-size:21px;margin:0">Add the Boot 4 Flyway starter + PostgreSQL module, keep <b>ddl-auto=validate</b>, and baseline existing prod at version 1:</p>
${xml(`<!-- pom.xml — Spring Boot 4 starter + PostgreSQL Flyway module -->
<dependency><groupId>org.springframework.boot</groupId>
  <artifactId>spring-boot-starter-flyway</artifactId></dependency>
<dependency><groupId>org.flywaydb</groupId>
  <artifactId>flyway-database-postgresql</artifactId></dependency>`, { sm: true, hl: [3, 5] })}
${two(
  sql(`# application.properties
spring.datasource.url=jdbc:postgresql://localhost:5432/labflow
spring.datasource.username=postgres
spring.datasource.password=sb
spring.main.banner-mode=off
spring.jpa.hibernate.ddl-auto=validate
spring.jpa.open-in-view=false
spring.mvc.problemdetails.enabled=true
spring.flyway.baseline-on-migrate=true
spring.flyway.baseline-version=1`, { lang: 'properties', sm: true, hl: [6, 9, 10] }),
  cot(
    sql(`# application-dev.properties
spring.flyway.locations=\\
  classpath:db/migration,classpath:db/dev`, { lang: 'properties', sm: true, hl: [2, 3] }),
    box('How the two flags work', 'Existing prod has tables but no history → stamps <b>1 BASELINE</b> and starts at <b>V2</b>. Empty DBs run <b>V1, V2, V3…</b>', 'xanh'),
  ),
  'r64',
)}`,
  },

  /* 12. Solution 2/4: V1 schema */
  {
    t: 'Solution (2/4): V1 = today’s production schema',
    body: `
${two(
  sql(`create table labs (
  id       bigint generated by default
             as identity primary key,
  code     varchar(20)  not null unique,
  name     varchar(100) not null,
  capacity int          not null
);
create table students (
  id           bigint generated by default
                 as identity primary key,
  student_code varchar(8)   not null unique,
  email        varchar(255) not null,
  phone        varchar(20)
);`, { sm: true }),
  cot(
    sql(`create table bookings (
  id         bigint generated by default
               as identity primary key,
  lab_id     bigint      not null references labs,
  student_id bigint      not null references students,
  start_at   timestamp   not null,
  end_at     timestamp   not null,
  status     varchar(20) not null default 'PENDING',
  version    int         not null default 0
);`, { sm: true }),
    box('How V1 is created', `Export production with ${c('pg_dump --schema-only')}, clean up tool noise, and commit as ${c('V1')}. Live data stays untouched in production.`, 'lam'),
  ),
)}
${box('Golden rule', 'V1 captures what production ALREADY has — no more, no less. Never add new features (like <b>building</b>) to V1.', 'xanh')}`,
  },

  /* 13. Solution 3/4: V2, V3, R__ */
  {
    t: 'Solution (3/4): V2 reference data, V3 column & R__ view',
    body: `
${two(
  sql(`-- V2: reference data (safe on old & empty DBs)
insert into labs (code, name, capacity) values
  ('IOT-01', 'Phòng IoT tầng 3', 30),
  ('NET-02', 'Phòng mạng',       24),
  ('AI-03',  'Phòng AI và GPU',  16)
on conflict (code) do nothing;`, { sm: true, hl: [6] }),
  cot(
    sql(`-- V3: new change is ALWAYS a new file
alter table labs add column building
  varchar(50) not null default 'Alpha';`, { sm: true, hl: [2, 3] }),
    box('Why V3, not V1?', 'Old prod skipped V1 via baseline — putting <b>building</b> in V3 updates both DBs.', ''),
  ),
  'r64',
)}
${sql(`-- R__: repeatable view for statistics — edit the file and Flyway re-runs it automatically
create or replace view lab_usage as
select l.code, count(b.id) filter (where b.status = 'APPROVED') as approved
from labs l
left join bookings b on b.lab_id = l.id
group by l.code;`, { sm: true, hl: [2, 3] })}
${box('Why R__ for views?', 'A view holds no table rows. Keeping it in a repeatable migration lets you evolve one SQL file cleanly instead of scattering V4/V5 patches.', 'xanh')}`,
  },

  /* 14. Solution 4/4: dev data & 8/8 run */
  {
    t: 'Solution (4/4): dev-only data & the 8/8 run',
    body: `
${sql(`-- db/dev/R__dev_students.sql (loaded ONLY with profile dev; idempotent)
insert into students (student_code, email, phone) values
  ('SE180123', 'lan@…', '0901234567'), ('SE180124', 'an@…', '0912345678'), …
on conflict (student_code) do nothing;
insert into students (student_code, email)
select 'SE' || (180200 + n), 'sv' || n || '@…' from generate_series(1, 21) n
on conflict (student_code) do nothing;`, { sm: true, hl: [4, 7] })}
${term(`PASS 1 CSDL trống ⇒ tự dựng schema, API 201/404/409, lịch sử 5/5 thành công
PASS 2 ddl-auto=validate + starter Flyway, Hibernate kiểm khớp
PASS 3 CSDL production cũ ⇒ baseline V1, giữ nguyên 5 lượt đặt
PASS 4 dữ liệu tham chiếu: đúng 3 phòng ở cả hai CSDL, không nhân đôi
PASS 5 cột labs.building (NOT NULL, mặc định Alpha) có ở CẢ HAI CSDL
PASS 6 view lab_usage: prod IOT-01 = 1 lượt duyệt, dev 3 dòng
PASS 7 production mới (không profile dev): 0 sinh viên thử
PASS 8 khởi động lại ⇒ không chạy thêm gì (4 dòng lịch sử), validate sạch
ĐIỂM: 8/8`, { sm: true, hl: [3, 8, 9], title: 'cham.sh — reference solution (3 runs in a row)' })}
<p style="font-size:19px;margin:0">Check 8: old prod has <b>4 rows</b> (${c('1 BASELINE')}, ${c('V2')}, ${c('V3')}, ${c('R__')}, +0 on restart); dev has <b>5</b> (+ ${c('R__dev')}).</p>`,
  },

  /* 15. Scoring out of 10 */
  {
    t: 'Scoring out of 10: beyond the automated grader',
    body: `
${scoreBarSvg()}
${icards([
  [icShield, 'Grader 8/8 — 6 pts', `${c('cham.sh')} passes <b>8/8</b> three runs in a row across empty dev, old prod, and empty new prod.`],
  [icDb, 'Schema parity proof — 1 pt', `Diff your ${c('V1')} against ${c('pg_dump --schema-only')} of the production copy and show the comparison.`],
  [icDoc, 'Short team README — 2 pts', `Booting on a new laptop, adding V4+, and <b>never-dos</b>: edit applied files, ${c('clean')}, <span style="white-space:nowrap">${c('out-of-order')}</span>.`],
  [icLock, 'Least privilege (extra) — 1 pt', 'App runs with a <b>DML-only</b> DB user; Flyway runs as schema owner with default privileges (lesson 8.1).'],
], 2, { fs: 20 })}
${box('Why the extra 4 points matter', 'Scripts verify SQL today; a <b>pg_dump diff</b>, clear <b>README</b>, and <b>DML-only role</b> protect the team in production.', 'lam')}`,
  },

  /* 16. Interview questions 1/2 */
  {
    t: 'Interview questions (1/2): baseline, data & seeding',
    body: `
${bang(
  ['Interview question', 'Strong, senior-level answer'],
  [
    [
      '1. Production DB was built by hand. How do you introduce Flyway?',
      `Dump the current schema into ${c('V1')} (${c('pg_dump --schema-only')}), baseline production at 1 (${c('baselineOnMigrate')} + ${c('baselineVersion=1')}). New DBs run V1; every later change is V2, V3… <b>Never edit V1 again.</b>`,
    ],
    [
      '2. Migrations run once — why use ON CONFLICT for reference data?',
      `Some DBs already contain those rows without Flyway knowing (baselined prod or manual fixes). Without ${c('ON CONFLICT')}, V2 fails on old prod and <b>blocks every later migration</b> behind it.`,
    ],
    [
      '3. Where should test / sample data go?',
      `<b>Never</b> in versioned migrations (high version numbers block later versions). Put it in a <b>dev-only location</b> (${c('classpath:db/dev')}) as a repeatable (${c('R__')}), or seed it inside tests.`,
    ],
  ],
  { co: 19, crit: true },
)}
${box('Interview tip', 'Mention the concrete failure you prevent — e.g. "plain INSERT crashed V2 on baselined prod and blocked V3" — it proves real hands-on experience.', 'lam')}`,
  },

  /* 17. Interview questions 2/2 */
  {
    t: 'Interview questions (2/2): checksums & live DDL',
    body: `
${box('4. "Checksum mismatch on deploy — what do you do?"', `Find who edited an applied migration, <b>revert it</b>, and put the new change in a <b>new migration</b>. Use ${c('repair')} only for a proven harmless edit.`, 'do2')}
<p style="font-size:21px;font-weight:700;color:#245077;margin:0">5. "How do you change a column used by the running version?"</p>
${expandContractSvg()}
${box('Why lock_timeout on DDL?', `If a long query holds a table lock, ${c('ALTER TABLE')} queues live traffic behind it. Setting ${c('lock_timeout')} makes DDL fail fast so you retry safely.`, 'xanh')}`,
  },

  /* 18. Key terms */
  {
    t: 'Key terms to lock in',
    giua: true,
    body: `
${icards([
  [icFlag, 'Baseline', 'Mark an existing database as already being at a given version (e.g. <b>1</b>), so Flyway starts running migrations after it.'],
  [icRefresh, 'baselineOnMigrate', `Automatically record a baseline when ${c('migrate')} finds a non-empty schema with no ${c('flyway_schema_history')} table.`],
  [icDb, 'Schema dump', `${c('pg_dump --schema-only')}: exports the exact DDL of an existing PostgreSQL database — the starting point of ${c('V1')}.`],
  [icLayers, 'Reference data', `Rows every environment needs to function (like the 3 LabFlow labs); always written <b>idempotently</b> (${c('ON CONFLICT')}).`],
], 2, { fs: 21 })}
${box('Memory hook', '<b>Baseline</b> = "start tracking here" · <b>Schema dump</b> = V1 blueprint · <b>Idempotent reference data</b> = safe on both old and new DBs.', 'lam')}`,
  },

  /* 19. Check yourself */
  {
    t: 'Check yourself',
    to: true,
    giua: true,
    body: `
<ol>
<li>Why did Shortcut A ("just add ${c('building')} to V1") pass on dev but fail check 5 on old production?</li>
<li>On the old production DB, how many rows are in ${c('flyway_schema_history')} after the first start — and after a restart?</li>
<li>Why do dev test students belong in ${c('db/dev')} as a repeatable (${c('R__')}) instead of a high version like ${c('V99')}?</li>
</ol>
${box('Answers', `1) Old prod was baselined at version 1, so Flyway skips V1 there; new columns must go in a new version (V3). 2) <b>4 rows</b> (${c('1 BASELINE')}, V2, V3, R__) — and still <b>4 rows</b> after restart. 3) A high versioned file like V99 would block lower-numbered real migrations (V4, V5…) on dev, and versioned migrations in ${c('db/migration')} would leak into new prod.`, 'xanh')}`,
  },

  /* 20. Summary */
  {
    t: 'Summary',
    to: true,
    giua: true,
    body: `
<ul>
<li>Grader scores: starter <b>0/8</b> · add to V1 <b>7/8</b> · plain insert <b>4/8</b> · no baseline <b>4/8</b> · solution <b>8/8 (×3 runs)</b></li>
<li><b>Baselined DBs never run V1</b>: every change after V1 must be a new version</li>
<li><b>Idempotent reference data</b> (${c('ON CONFLICT')}) serves both old and new DBs</li>
<li>Put <b>dev seed data</b> in a dev-only location (${c('R__')}); never leak test rows to prod</li>
<li>Interview 5: <b>baseline</b> · <b>ON CONFLICT</b> · <b>dev-only data</b> · <b>revert checksums</b> · <b>expand/contract + lock_timeout</b></li>
</ul>
${box('Next step', `Run ${c('cham.sh')} until <b>8/8 ×3</b>, check your ${c('pg_dump')} diff, and write the short team README — then move to Chapter 9.`, 'lam')}`,
  },
]);
