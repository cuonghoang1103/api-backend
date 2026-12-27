/**
 * nst-12-1 — NestJS · Chapter 12 — Capstone · Lesson 12.1 "The brief: user stories, constraints, deadline and rubric".
 * Nguồn: ngu-canh/bai-web.html (NestJS 12.1). Mã và output cham.mjs giữ đúng theo lần chạy thật trong bài web.
 */
import { lamDeck, js, term, bang, two, box, steps, cards, icards, iconSvg, hub, flow, vsd, c } from './_nst-chung.mjs';

export const deck = {
  key: 'nst-12-1',
  code: 'NEST 12.1',
  title: 'The brief: user stories, constraints, deadline and rubric',
  sub: '10 user stories · 5 constraints · 2 deadlines · cham.mjs (11/15 baseline)',
};

/* SVG 1 — Everyday analogy: messy paper sheet taped to the lab door → 4 testable rules. */
const doorSheet = () => {
  const rows = [
    ['09:00–11:00  Group A / Group B (both!)', 'US-03 · No double booking', 'Overlap ⇒ 409, even at 50 concurrent hits', '#c0392b', '#fdf0ee'],
    ['06:00–08:00  Team C  [door locked]', 'US-05 · Opening hours (VN time)', 'Outside hours ⇒ 400; admin sets room hours', '#e08a1e', '#fff7ef'],
    ['Mon–Fri ALL  Club X  ("just in case")', 'US-06 · Max 3 pending per user', '4th pending ⇒ 409, even under 10 at once', '#336791', '#eef4fa'],
    ['Approval?    Lecturer never sees sheet', 'US-04 · Lecturer approval', 'Managers approve own rooms; others ⇒ 404', '#2f7d4f', '#f1f9f4'],
  ];
  let s = `<svg viewBox="0 0 1110 314" width="1110" height="314" font-family="Arial">` +
    `<defs><marker id="mDoor" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#b85a2b"/></marker></defs>` +
    `<rect x="14" y="12" width="450" height="292" rx="14" fill="#fffaf5" stroke="#b85a2b" stroke-width="3"/>` +
    `<rect x="178" y="3" width="122" height="18" rx="4" fill="#e08a1e" opacity=".8"/>` +
    `<text x="239" y="45" text-anchor="middle" font-size="19" font-weight="800" fill="#404040">LAB AL-201 — DOOR SIGN-UP SHEET</text>`;
  rows.forEach(([left, title, sub, col, bg], i) => {
    const y = 60 + i * 59;
    s += `<rect x="32" y="${y}" width="414" height="48" rx="8" fill="${bg}" stroke="${col}" stroke-width="2"/>`;
    s += `<text x="46" y="${y + 30}" font-size="17" font-weight="700" fill="${col}">${left}</text>`;
    s += `<line x1="468" y1="${y + 24}" x2="546" y2="${y + 24}" stroke="#b85a2b" stroke-width="3" marker-end="url(#mDoor)"/>`;
    s += `<rect x="556" y="${y - 2}" width="540" height="52" rx="10" fill="${bg}" stroke="${col}" stroke-width="2.5"/>`;
    s += `<text x="574" y="${y + 20}" font-size="18" font-weight="800" fill="${col}">${title}</text>`;
    s += `<text x="574" y="${y + 42}" font-size="16" fill="#404040">${sub}</text>`;
  });
  return s + '</svg>';
};

/* SVG 2 — Two deadline tracks: 2-week project vs 3-hour timed PE exam. */
const schedules = () => {
  const proj = [
    [10, 214, 'Days 1–2', '12.2 Arch & contract', '#336791'],
    [228, 323, 'Days 3–5', '12.3 Core rules (US-05, US-06)', '#e08a1e'],
    [555, 214, 'Days 6–7', '12.4 Queue & RT', '#2f7d4f'],
    [773, 214, 'Days 8–9', '12.5 Tests, CI', '#b85a2b'],
    [991, 109, 'Day 10', '12.6 Demo', '#5c4d7d'],
  ];
  const exam = [
    [10, 178, '30 min', 'Read & migrate', '#336791'],
    [192, 541, '90 min', 'Booking service + controller + DB rule', '#e08a1e'],
    [737, 269, '45 min', '3 e2e tests', '#2f7d4f'],
    [1010, 90, '15m', 'README', '#5c4d7d'],
  ];
  let s = `<svg viewBox="0 0 1110 278" width="1110" height="278" font-family="Arial">` +
    `<text x="10" y="26" font-size="20" font-weight="800" fill="#336791">Project version — 10 evenings × 2 h (2 weeks)</text>`;
  proj.forEach(([x, w, t, sub, m]) => {
    s += `<rect x="${x}" y="40" width="${w}" height="76" rx="10" fill="${m}" fill-opacity=".14" stroke="${m}" stroke-width="2.5"/>`;
    s += `<text x="${x + w / 2}" y="71" text-anchor="middle" font-size="18" font-weight="800" fill="${m}">${t}</text>`;
    s += `<text x="${x + w / 2}" y="99" text-anchor="middle" font-size="16" fill="#404040">${sub}</text>`;
  });
  s += `<text x="10" y="168" font-size="20" font-weight="800" fill="#b85a2b">Timed exam version (PE) — 3 hours (180 min) on starter repo</text>`;
  exam.forEach(([x, w, t, sub, m]) => {
    s += `<rect x="${x}" y="182" width="${w}" height="76" rx="10" fill="${m}" fill-opacity=".14" stroke="${m}" stroke-width="2.5"/>`;
    s += `<text x="${x + w / 2}" y="213" text-anchor="middle" font-size="18" font-weight="800" fill="${m}">${t}</text>`;
    s += `<text x="${x + w / 2}" y="241" text-anchor="middle" font-size="16" fill="#404040">${sub}</text>`;
  });
  return s + '</svg>';
};

/* SVG 3 — 100-point rubric split: 50 automated script + 50 human review. */
const rubricBar = () => `<svg viewBox="0 0 1110 120" width="1110" height="120" font-family="Arial">
  <rect x="10" y="8" width="216" height="54" rx="8" fill="#336791"/>
  <text x="118" y="42" text-anchor="middle" font-size="18" font-weight="800" fill="#fff">Security · 20</text>
  <rect x="230" y="8" width="216" height="54" rx="8" fill="#e08a1e"/>
  <text x="338" y="42" text-anchor="middle" font-size="18" font-weight="800" fill="#fff">Core rules · 20</text>
  <rect x="450" y="8" width="104" height="54" rx="8" fill="#2f7d4f"/>
  <text x="502" y="42" text-anchor="middle" font-size="18" font-weight="800" fill="#fff">RT · 10</text>
  <rect x="558" y="8" width="542" height="54" rx="8" fill="#6b5b53"/>
  <text x="829" y="42" text-anchor="middle" font-size="19" font-weight="800" fill="#fff">Structure, tests, ops, defence · 50</text>
  <path d="M12,72 L12,84 L552,84 L552,72" fill="none" stroke="#336791" stroke-width="2.5"/>
  <text x="282" y="108" text-anchor="middle" font-size="17" font-weight="700" fill="#245077">50 pts — Automated black-box script (15 checks)</text>
  <path d="M560,72 L560,84 L1098,84 L1098,72" fill="none" stroke="#6b5b53" stroke-width="2.5"/>
  <text x="829" y="108" text-anchor="middle" font-size="17" font-weight="700" fill="#555">50 pts — Read &amp; questioned by people</text>
</svg>`;

/* SVG 4 — Mapping the 4 failures + 1 spec mismatch to Chapter 12 lessons. */
const backlogMap = () => {
  const rows = [
    ['✗ L4: 02:00 booking ⇒ 201', '✗ L5: set opening hours ⇒ 404', '#c0392b', '#fdf0ee', 'US-05 (new)', 'Room opening hours (VN)', 'Lesson 12.3 — Core rules', 'VN hours check + admin route'],
    ['✗ L6: 6 sequential ⇒ all 201', '✗ L7: 10 concurrent ⇒ 10× 201', '#c0392b', '#fdf0ee', 'US-06 (new)', 'Max 3 pending per user', 'Lesson 12.3 — Core rules', 'DB lock enforces cap under race'],
    ['⚠ M9 spec mismatch', 'Reminder = 30 min, not 1 day', '#e08a1e', '#fff7ef', 'US-08 (update)', 'Email + 1-day reminder', 'Lesson 12.4 — Queue &amp; RT', '1-day delay · worker-safe retry'],
  ];
  let s = `<svg viewBox="0 0 1110 340" width="1110" height="340" font-family="Arial">` +
    `<defs><marker id="mMap" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#b85a2b"/></marker></defs>` +
    `<text x="185" y="24" text-anchor="middle" font-size="18" font-weight="800" fill="#c0392b">WHAT FAILED / DRIFTED</text>` +
    `<text x="565" y="24" text-anchor="middle" font-size="18" font-weight="800" fill="#245077">USER STORY</text>` +
    `<text x="935" y="24" text-anchor="middle" font-size="18" font-weight="800" fill="#1f6b40">CHAPTER 12 LESSON &amp; FIX</text>`;
  rows.forEach(([l1, l2, col, bg, us, usSub, les, fix], i) => {
    const y = 42 + i * 100;
    s += `<rect x="10" y="${y}" width="350" height="84" rx="10" fill="${bg}" stroke="${col}" stroke-width="2.5"/>`;
    s += `<text x="26" y="${y + 34}" font-size="17" font-weight="700" fill="${col}">${l1}</text>`;
    s += `<text x="26" y="${y + 62}" font-size="17" font-weight="700" fill="${col}">${l2}</text>`;
    s += `<line x1="364" y1="${y + 42}" x2="422" y2="${y + 42}" stroke="#b85a2b" stroke-width="3" marker-end="url(#mMap)"/>`;
    s += `<rect x="430" y="${y}" width="270" height="84" rx="10" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>`;
    s += `<text x="565" y="${y + 34}" text-anchor="middle" font-size="20" font-weight="800" fill="#245077">${us}</text>`;
    s += `<text x="565" y="${y + 62}" text-anchor="middle" font-size="16" fill="#555">${usSub}</text>`;
    s += `<line x1="704" y1="${y + 42}" x2="762" y2="${y + 42}" stroke="#b85a2b" stroke-width="3" marker-end="url(#mMap)"/>`;
    s += `<rect x="770" y="${y}" width="330" height="84" rx="10" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>`;
    s += `<text x="935" y="${y + 34}" text-anchor="middle" font-size="18" font-weight="800" fill="#1f6b40">${les}</text>`;
    s += `<text x="935" y="${y + 62}" text-anchor="middle" font-size="16" fill="#404040">${fix}</text>`;
  });
  return s + '</svg>';
};

/* SVG 5 — On the job: turning a vague client email into signed acceptance criteria. */
const clientFlow = () => `<svg viewBox="0 0 1110 272" width="1110" height="272" font-family="Arial">
  <defs><marker id="mCli" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#b85a2b"/></marker></defs>
  <rect x="10" y="18" width="290" height="236" rx="12" fill="#fdf0ee" stroke="#c0392b" stroke-width="2.5"/>
  <text x="155" y="50" text-anchor="middle" font-size="20" font-weight="800" fill="#a52a1d">1. Client email</text>
  <rect x="28" y="68" width="254" height="118" rx="8" fill="#fff" stroke="#e3a59c" stroke-width="2"/>
  <text x="155" y="102" text-anchor="middle" font-size="18" fill="#333">“Students should be</text>
  <text x="155" y="130" text-anchor="middle" font-size="18" fill="#333">able to book labs,</text>
  <text x="155" y="158" text-anchor="middle" font-size="18" fill="#333">lecturers approve.”</text>
  <text x="155" y="224" text-anchor="middle" font-size="17" font-weight="700" fill="#c0392b">Vague — dispute risk</text>
  <line x1="304" y1="136" x2="362" y2="136" stroke="#b85a2b" stroke-width="3" marker-end="url(#mCli)"/>
  <text x="333" y="122" text-anchor="middle" font-size="16" font-weight="700" fill="#b85a2b">ask</text>
  <rect x="370" y="10" width="380" height="252" rx="12" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <text x="560" y="42" text-anchor="middle" font-size="20" font-weight="800" fill="#245077">2. Questions before estimating</text>
  <rect x="388" y="60" width="344" height="52" rx="8" fill="#fff" stroke="#c9dbec" stroke-width="2"/>
  <text x="560" y="92" text-anchor="middle" font-size="17" fill="#333">Whose time zone sets room hours?</text>
  <rect x="388" y="124" width="344" height="52" rx="8" fill="#fff" stroke="#c9dbec" stroke-width="2"/>
  <text x="560" y="156" text-anchor="middle" font-size="17" fill="#333">Does PENDING block the slot?</text>
  <rect x="388" y="188" width="344" height="52" rx="8" fill="#fff" stroke="#c9dbec" stroke-width="2"/>
  <text x="560" y="220" text-anchor="middle" font-size="17" fill="#333">Narrowing hours → old bookings?</text>
  <line x1="754" y1="136" x2="812" y2="136" stroke="#b85a2b" stroke-width="3" marker-end="url(#mCli)"/>
  <text x="783" y="122" text-anchor="middle" font-size="16" font-weight="700" fill="#1f6b40">sign</text>
  <rect x="820" y="18" width="280" height="236" rx="12" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="960" y="50" text-anchor="middle" font-size="20" font-weight="800" fill="#1f6b40">3. Signed criteria</text>
  <text x="844" y="102" font-size="17" font-weight="700" fill="#333">✓ Written in the ticket</text>
  <text x="844" y="138" font-size="17" font-weight="700" fill="#333">✓ Client signs off</text>
  <text x="844" y="174" font-size="17" font-weight="700" fill="#333">✓ Scriptable tests</text>
  <text x="960" y="224" text-anchor="middle" font-size="17" font-weight="700" fill="#1f6b40">Shared “done” contract</text>
</svg>`;

export const slides = lamDeck({ chuong: 'Chapter 12 — Capstone', bai: '12.1' }, [
  { cover: true, t: 'The brief: user stories,<br>constraints, deadline & rubric', sub: 'A brief the panel can check by running a script —<br>and letting real failures plan Chapter 12.' },

  { t: 'What you will get from this lesson', body: `
${flow([
  { t: '1. Stories', s: '10 US + criteria', mau: '#336791' },
  { t: '2. Limits', s: 'DB · auth · ops', mau: '#b85a2b' },
  { t: '3. Grader', s: 'cham.mjs (15)', mau: '#e08a1e' },
  { t: '4. M11 run', s: '11/15 passing', mau: '#2f7d4f' },
  { t: '5. Plan', s: 'L4–L7 + US-08', mau: '#c0392b' },
], { h: 112, fs: 21 })}
<ul>
<li>Turn the 0.2 lab-booking brief into <b>10 user stories</b> with script-checkable acceptance criteria</li>
<li>Lock down the <b>5 hard constraints</b> and two schedules: <b>2-week project</b> vs <b>3-hour timed exam</b></li>
<li>Convert the 100-point rubric’s automated half into ${c('cham/cham.mjs')} — and debug the grader itself</li>
<li>Benchmark <b>Milestone 11</b> (11/15) so the 4 real failures define the Chapter 12 work plan</li>
</ul>
${box('Starting point from Lesson 11.6', 'Milestone 11 already ships <b>52 passing tests</b>, Docker Compose, and a <b>3-job CI pipeline</b> — eight of the ten stories are already backed by tests.', 'lam')}` },

  { t: 'Everyday analogy: the paper on the lab door', body: `
${doorSheet()}
<p style="font-size:22px;margin:0">Paper sign-up sheets on lab doors fail in the exact four ways our rules prevent.</p>
${box('Core insight', 'Every user story in a solid brief is one <b>real-world failure</b> rewritten as a concrete, testable rule.', 'xanh')}` },

  { t: 'Stories, acceptance criteria & four key terms', body: `
${flow([
  { t: '1. User story', s: 'who needs what', mau: '#336791' },
  { t: '2. Criterion', s: 'checkable condition', mau: '#2f7d4f' },
  { t: '3. Public test', s: 'HTTP / WebSocket', mau: '#e08a1e' },
  { t: '4. Team DoD', s: 'tests · docs · CI', mau: '#b85a2b' },
], { h: 104, fs: 21 })}
${icards([
  [iconSvg('<path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/>', '#336791'),
    'User story', '“As a &lt;role&gt;, I want &lt;goal&gt;” — states <b>who needs what</b>, never how to implement it.'],
  [iconSvg('<path d="M9 11l3 3L22 4"/><path d="M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11"/>', '#2f7d4f'),
    'Acceptance criterion', 'A <b>checkable condition</b> a tester uses to decide whether a story is truly done.'],
  [iconSvg('<rect x="3" y="4" width="18" height="14" rx="2"/><path d="M8 20h8M12 18v2M7 10l2 2-2 2M12 14h4"/>', '#e08a1e'),
    'Acceptance test', 'A test written from the <b>user’s side</b>, hitting only the public HTTP / WebSocket interface.'],
  [iconSvg('<path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/><path d="M9 12l2 2 4-4"/>', '#b85a2b'),
    'Definition of Done', 'Team-wide <b>checklist</b> every story must satisfy: tests, docs, code review, and CI green.'],
], 2, { fs: 20 })}
${box('Why the second half matters', 'Without an acceptance criterion, <b>“students can book rooms”</b> passes any quick demo — even one that double-books under two clicks.', 'do2')}` },

  { t: 'User stories (1/2): auth, rooms, booking & hours', body: `
${bang(['ID', 'Story', 'Accepted when', 'Since'], [
  ['US&#8209;01', 'Student registers &amp; signs in with a school email', 'Wrong email or password ⇒ same 401; role ignored in body', 'M7'],
  ['US&#8209;02', 'Anyone sees rooms, capacity &amp; hours; signed-in sees busy slots', 'Busy slots hide owner and booking note', '<span style="white-space:nowrap">M1, 10</span>'],
  ['US&#8209;03', 'Student requests a slot; starts as PENDING', 'Overlap with active booking ⇒ 409, even at 50 concurrent hits', 'M6'],
  ['US&#8209;04', 'Lecturer approves or rejects own managed rooms', 'Other rooms ⇒ 404; already decided ⇒ 403', 'M7'],
  ['US&#8209;05', 'Admin manages rooms &amp; opening hours (VN time)', 'Outside hours ⇒ 400; narrowing hours lists affected bookings', '<b style="white-space:nowrap">12 (new)</b>'],
], { crit: true, hl: [4], co: 18 })}
${two(
  box('Already working (M1–M10)', '<b>US-01..US-04</b> already ship tested auth, room listing, DB overlap lock, and manager-scoped approval.', 'lam'),
  box('US-05 · New in Chapter 12', 'Admin sets opening hours in <b>Vietnam time</b>; outside hours ⇒ <b>400</b>; narrowing hours lists affected slots.', ''),
)}` },

  { t: 'User stories (2/2): quota, cancel, async & ops', body: `
${bang(['ID', 'Story', 'Accepted when', 'Since'], [
  ['US&#8209;06', 'A user holds at most 3 pending requests', 'The 4th ⇒ 409, even when 10 requests arrive at once', '<b style="white-space:nowrap">12 (new)</b>'],
  ['US&#8209;07', 'Owner cancels before the start time', 'After start ⇒ 403 “Lịch đã bắt đầu”; admin may still cancel', 'M8'],
  ['US&#8209;08', 'Owner gets 1 approval email + 1-day reminder', 'Worker killed mid-job ⇒ still exactly one email', '<b style="white-space:nowrap">M9 → 12</b>'],
  ['US&#8209;09', 'A board shows a room’s slots live', 'Socket without token or foreign Origin ⇒ rejected', 'M10'],
  ['US&#8209;10', 'Panel starts stack in 1 command &amp; sees CI green', `${c('docker compose up')} on clean box; health, logs, OpenAPI`, 'M11'],
], { crit: true, hl: [0, 2], co: 18 })}
${two(
  box('US-06 · New in Lesson 12.3', 'At most <b>3 PENDING</b> requests per user — 4th ⇒ <b>409</b> even under 10 concurrent hits (DB lock).', ''),
  box('US-08 · Fix in Lesson 12.4', 'Milestone 9 reminded at <b>30 min</b>, while the brief says <b>1 day</b> — keeps exactly-once delivery.', 'xanh'),
)}
${box('Overall 10-story baseline at Milestone 11', '<b>8/10</b> stories pass tests in M1–M11 — only <b>US-05</b>, <b>US-06</b>, and <b>US-08</b>’s delay remain.', 'lam')}` },

  { t: 'Five technical constraints', body: `
${hub(['Capstone', 'Constraints'], [
  { t: 'Tech stack', s: 'Nest 12 · PG · Redis · Node 22', mau: '#336791' },
  { t: 'DB holds truth', s: 'EXCLUDE, CHECK, locks — not if()', mau: '#c0392b' },
  { t: 'Closed by default', s: 'Token required unless @Public()', mau: '#e08a1e' },
  { t: 'Time handling', s: 'ISO 8601 offset · VN local hours', mau: '#2f7d4f' },
  { t: 'One-command ops', s: 'docker compose up · health · JSON', mau: '#b85a2b' },
], { w: 1110, h: 440, bw: 326, bh: 80, fs: 20 })}
<p style="font-size:20px;margin:0;text-align:center;color:#555"><b>TypeScript</b> with Prisma or TypeORM · <b>No secrets</b> committed to the repository · <b>JSON logs</b> for production observability.</p>` },

  { t: 'Two deadlines: 2-week project vs 3-hour exam', body: `
${schedules()}
${two(
  box('Project mode (full capstone)', 'All 10 user stories, Docker Compose, 3-job CI, and a live defence in <b>12.6</b> (~20 hours over 10 evenings).', 'lam'),
  box('Timed 3h mode (starter has auth + rooms)', 'Deliver: <b>create + approve</b>, DB no-overlap rule, and <b>3 e2e tests</b> (409 overlap, 404 other user, 404 non-manager).', 'xanh'),
)}` },

  { t: 'The 100-point rubric: half script, half human', body: `
${rubricBar()}
${bang(['Rubric line', 'Points', 'How it is checked'], [
  ['Security: closed by default, roles, ownership, validation', '20', 'Script checks <b>B1–B5</b>'],
  ['Core rule under concurrency', '20', 'Script checks <b>L1–L7</b>'],
  ['Async + real time', '10', 'Script checks <b>T1–T3</b>'],
  ['Structure, tests, operations, defence', '50', 'Read by people: <b>12.2, 12.5, 12.6</b>'],
], { crit: true, co: 19 })}
${box('Black-box principle', 'The automated half talks only via public HTTP, Socket.IO, and the dev mail inbox — <b>zero access</b> to your NestJS source code.', 'lam')}` },

  { t: 'Turning the rubric into cham/cham.mjs', body: `
${js(`// cham.mjs — panel black-box grader (HTTP + Socket.IO + dev inbox)
import { io } from 'socket.io-client';
// … (each run picks a new date from the current minute)
// ── Quy tắc lõi (20) ──
const ma50 = (await Promise.all(
  Array.from({ length: 50 }, (_, i) => dat(sv[7 + (i % 5)], BE, 13))
)).map((x) => x.s);
ghi('L1', 'Lõi', '50 request đồng thời cùng khung ⇒ đúng một 201',
  dem(ma50)[201] === 1, JSON.stringify(dem(ma50)));
// … (15 checks total: B1–B5, L1–L7, T1–T3)`, { sm: true, hl: [5, 6, 7, 8, 9] })}
${cards([
  ['🌐 Plain Node 22 + fetch', 'Zero imports from the app under test. Uses only <b>fetch</b>, <b>socket.io-client</b>, and optional Redis dev inbox.'],
  ['📅 Fresh date per run', 'Derives the test date from the current minute so re-runs on the same DB never collide with old bookings.'],
  ['⚡ Real concurrency', `<b>Promise.all</b> fires 50 requests at the same room slot and verifies ${c('dem(ma50)[201] === 1')}.`],
], 3)}` },

  { t: 'First run: the grader was wrong (4/15)', body: `
${term(`cham.mjs — http://127.0.0.1:42201 — ngày thử 2027-07-30 — 12 tài khoản SV mới
✓ B1 [Bảo mật] đặt lịch không token ⇒ 401 — nhận 401
✓ B2 [Bảo mật] mass assignment (status, userId trong body) ⇒ 400 — nhận 400
✗ B3 [Bảo mật] Bình xem lịch của An ⇒ 404 — nhận 400
✗ B4 [Bảo mật] Bình huỷ lịch của An ⇒ 404 — nhận 400
✗ B5 [Bảo mật] sinh viên tự duyệt lịch mình ⇒ 403 — nhận 400
✗ L1 [Lõi] 50 request đồng thời cùng khung ⇒ đúng một 201 — {"400":50}
✗ L2 [Lõi] giảng viên duyệt lịch phòng KHÔNG phụ trách ⇒ 404 — nhận 400
✗ L3 [Lõi] duyệt ⇒ APPROVED; duyệt lần hai ⇒ 403 — nhận 400 400, rồi 400
…
KẾT QUẢ: 4/15 đạt — trượt: B3 B4 B5 L1 L2 L3 L5 L6 L7 T2 T3`, { sm: true, hl: [4, 7, 11], title: 'node cham/cham.mjs — run 1 (2027-07-30)' })}
${two(
  box('Grader bug #1: milliseconds', `The API was fine! The script built ${c('end')} with ${c('toISOString()')} (${c('…T03:00:00.000Z')}), while Lesson 4.1’s DTO rejects milliseconds ⇒ every booking returned <b>400</b>.`, 'do2'),
  box('Grader bug #2: colliding slots', 'Right after, two checks booked overlapping hours, making a valid API look broken. Fix: give each quota check its <b>own day</b>.', 'lam'),
)}` },

  { t: 'Trap: false positives — why L4 passed when broken', body: `
${flow([
  { t: 'Grader bug', s: 'toISOString() adds .000Z', mau: '#c0392b' },
  { t: 'DTO rejects ms', s: 'returns HTTP 400', mau: '#e08a1e' },
  { t: 'L4 expects 400', s: 'marked ✓ PASS wrongly!', mau: '#c0392b' },
], { h: 124, fs: 22 })}
${vsd(
  `<p style="font-size:20px;margin:0"><b>Trust every green/red check blindly</b></p>
<p style="font-size:19px;margin:8px 0 0">A check expecting <b>400</b> is satisfied by <i>any</i> broken request — even when the feature under test does not exist yet.</p>
<p style="font-size:19px;margin:8px 0 0">Debugging the API before checking the script wastes hours on a bug that isn’t there.</p>`,
  `<p style="font-size:20px;margin:0"><b>Sanity-check the test tool first</b></p>
<p style="font-size:19px;margin:8px 0 0">Run a <b>happy-path</b> request that <i>must</i> return <b>201</b> before reading any 400/403/409 check.</p>
<p style="font-size:19px;margin:8px 0 0"><b>A test tool is code too</b> — prove it fails on broken code and passes on working code.</p>`,
  '✗ Wrong — blind trust in a script',
  '✓ Right — verify the grader first',
)}
${box('Rule of thumb before debugging the API', 'Always assert <b>one happy-path 201</b> at the top of your grader — otherwise a broken payload turns every <b>400</b> check into a silent false positive.', 'lam')}` },

  { t: 'Milestone 11 against the fixed grader (11/15)', body: `
${term(`cham.mjs — http://127.0.0.1:42201 — ngày thử 2027-07-31 — 12 tài khoản SV mới
✓ B1 [Bảo mật] đặt lịch không token ⇒ 401 — nhận 401
…
✓ L1 [Lõi] 50 request đồng thời cùng khung ⇒ đúng một 201 — {"201":1,"409":49}
✓ L3 [Lõi] duyệt ⇒ APPROVED; duyệt lần hai ⇒ 403 — nhận 200 APPROVED, rồi 403
✗ L4 [Lõi] đặt 02:00 (ngoài giờ mở cửa 07:00–21:00) ⇒ 400 — nhận 201
✗ L5 [Lõi] đặt giờ mở cửa: SV ⇒ 403, admin ⇒ 200 — nhận 404, 404
✗ L6 [Lõi] một SV giữ 6 khung chờ duyệt liên tiếp ⇒ chỉ 3 được nhận — 201 201 201 201 201 201
✗ L7 [Lõi] một SV bắn 10 khung khác nhau CÙNG LÚC ⇒ chỉ 3 được nhận — {"201":10}
✓ T1 [Thời gian thực] socket không token ⇒ bị từ chối — từ chối (unauthorized)
✓ T2 [Thời gian thực] người xem phòng thấy lịch mới qua socket ≤ 3 s — nhận slot #70 PENDING sau 11 ms
✓ T3 [Bất đồng bộ] duyệt ⇒ đúng MỘT email "đã được duyệt" trong 10 s — 1 email sau 13 ms
KẾT QUẢ: 11/15 đạt — trượt: L4 L5 L6 L7`, { sm: true, hl: [6, 7, 8, 9, 13], title: 'node cham/cham.mjs — Milestone 11 baseline (2027-07-31)' })}
${two(
  box('11/15 already hold', '<b>B1–B5</b> security, <b>L1–L3</b> overlap (1×201, 49×409) &amp; approval, <b>T1–T2</b> sockets (11 ms), and <b>T3</b> single email (13 ms).', 'xanh'),
  box('4 red lines = exact backlog', '<b>L4–L5</b>: no opening hours (02:00 gets 201; route 404). <b>L6–L7</b>: no pending limit (6 seq &amp; 10 concurrent all 201).', 'do2'),
)}` },

  { t: 'From 4 failures to the Chapter 12 build plan', body: `
${backlogMap()}
${box('Let the failing script drive the chapter', 'No guessing what to build next: <b>Lesson 12.3</b> implements US-05 and US-06 to turn L4–L7 green, and <b>Lesson 12.4</b> updates US-08’s reminder from 30 minutes to 1 day.', 'lam')}` },

  { t: 'On the job: turning a vague email into signed criteria', body: `
${clientFlow()}
${two(
  box('In outsourcing teams', 'The “brief” is usually a one-line client email. Before estimating, a strong developer or BA replies with a <b>criteria table</b> and surfaces edge cases.', 'lam'),
  box('Why sign the ticket first?', 'Many “bugs” reported after delivery are actually <b>disagreements about criteria nobody wrote down</b>.', 'xanh'),
)}` },

  { t: 'Interviewers will ask: 4 capstone questions', body: `
${icards([
  [iconSvg('<circle cx="12" cy="12" r="10"/><path d="M12 8v4l3 3"/>', '#336791'),
    '“Tell me about your capstone.”', 'One sentence on the problem, then the hardest rule + proof: <b>DB exclusion constraint</b> + 50 concurrent hits ⇒ exactly one <b>201</b>.'],
  [iconSvg('<path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"/><path d="M22 4L12 14.01l-3-3"/>', '#2f7d4f'),
    '“How did you know you were done?”', 'Acceptance criteria written first, an <b>automated acceptance script</b>, and CI running it on a clean stack.'],
  [iconSvg('<path d="M3 6h18M7 12h10M10 18h4"/>', '#e08a1e'),
    '“What did you leave out?”', 'Name it honestly and explain why: <b>no recurring bookings, no waiting list</b> — scoped intentionally to fit two weeks.'],
  [iconSvg('<path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"/><line x1="12" y1="9" x2="12" y2="13"/><line x1="12" y1="17" x2="12.01" y2="17"/>', '#c0392b'),
    '“How do you know your test is right?”', 'Run it where it <b>must fail</b> and where it <b>must pass</b> — cite the <b>L4</b> false-positive story.'],
], 2, { fs: 19 })}
${box('Defence tip', 'Interviewers remember <b>one concrete invariant you proved under load</b> far more than a long list of CRUD endpoints.', 'lam')}` },

  { t: 'Exercise (45 min) & sample solution', body: `
${steps([
  'Write <b>≥ 8 user stories</b> in table form, each with a script-checkable criterion.',
  'Build a grader with <b>≥ 8 checks</b> (incl. 1 concurrency test) — sanity-check a 201 path first.',
  'Run it against your <b>Milestone 11</b> — the failures become your Chapter 12 plan.',
])}
${term(`B1  buy without token ⇒ 401
B2  body with "price": 0 ⇒ 400 (whitelist)
B3  another user's ticket ⇒ 404
L1  100 concurrent buys for the last 1 seat ⇒ exactly one 201
L2  check-in the same QR twice ⇒ second is 200 with "already checked in", count stays 1
L3  buy after the event started ⇒ 400
T1  organiser sees the seat count drop live (socket) ≤ 3 s
T2  buying sends exactly one email even if the worker restarts`, { sm: true, title: 'sample solution — topic 2: event tickets (8 checks)' })}
${box('Sanity check first', 'One normal purchase must return <b>201</b> — if it returns 400, fix the grader before reading anything else.', 'xanh')}` },

  { t: 'Check yourself', to: true, giua: true, body: `
<ol>
<li>Why is “students can book rooms” incomplete without an <b>acceptance criterion</b> — and why must concurrency rules live in PostgreSQL?</li>
<li>Why did check <b>L4</b> show ✓ PASS on Run 1 even though opening hours did not exist yet?</li>
<li>Milestone 11 scored <b>11/15</b>. Which two new user stories explain all four failures <span style="white-space:nowrap">(<b>L4–L7</b>)?</span></li>
</ol>
${box('Answers', `1) Without a checkable condition any demo passes; an app ${c('if')} races, while PostgreSQL (${c('EXCLUDE')}, ${c('CHECK')}, locks) enforces rules atomically. 2) ${c('toISOString()')} sent milliseconds so the DTO returned 400 for an unrelated reason. 3) <b>US-05</b> (opening hours: L4–L5) and <b>US-06</b> (max 3 pending: L6–L7).`, 'xanh')}` },

  { t: 'Summary & next lesson', to: true, giua: true, body: `
<ul>
<li><b>10 user stories</b> with checkable criteria: <b>US-05</b> &amp; <b>US-06</b> are new; <b>US-08</b> shifts <span style="white-space:nowrap">30 min → 1 day</span></li>
<li><b>5 constraints</b>: Nest 12 + PG + Redis, DB-held truth, ${c('@Public()')}, ISO + VN time, one-command Docker</li>
<li><b>Two tracks</b>: 2-week capstone (10 evenings) or 3-hour timed PE exam</li>
<li><b>Rubric script</b> (${c('cham/cham.mjs')}, 15 checks = 50 pts) — sanity-check happy paths first</li>
<li><b>Milestone 11 = 11/15</b>; red lines <b>L4–L7</b> plan Lessons 12.3 &amp; 12.4</li>
</ul>
${box('Next — Lesson 12.2', '<b>Architecture &amp; API contract</b>: module boundaries, schema changes for US-05 / US-06, and OpenAPI before coding.', 'lam')}` },
]);
