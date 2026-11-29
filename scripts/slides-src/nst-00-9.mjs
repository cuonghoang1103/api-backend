/**
 * nst-00-9 — NestJS · Section 0 · Lesson 0.9 "Start here (2/2) — Express without structure, and how to learn this course"
 * Nguồn: ngu-canh/bai-web.html. Mọi mã và output đều lấy nguyên từ bài web (chạy thật trên Node 22 / Nest 12).
 */
import {
  lamDeck, ts, js, term, runTs, bang, two, cot, box, steps, icards, iconSvg, kw, vsd, c, anhAi,
} from './_nst-chung.mjs';

export const deck = {
  key: 'nst-00-9',
  code: 'NEST 0.9',
  title: 'Express without structure & how to learn',
  sub: 'Mass assignment · DTO whitelist trap · CVE-2025-54782 · Study plan',
};

/* SVG 1 — 5 named places in NestJS (Guard, Interceptor, Pipe, Controller, Provider + Exception Filter). */
const nestPlaces = () => `<svg viewBox="0 0 1110 286" width="1110" height="286" font-family="Arial">
  <defs>
    <marker id="arN" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto">
      <path d="M0,0 L10,5 L0,10 z" fill="#b85a2b"/>
    </marker>
    <marker id="arR" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto">
      <path d="M0,0 L10,5 L0,10 z" fill="#c0392b"/>
    </marker>
  </defs>
  <rect x="8" y="12" width="190" height="110" rx="12" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <text x="103" y="56" text-anchor="middle" font-size="22" font-weight="800" fill="#336791">Guard</text>
  <text x="103" y="86" text-anchor="middle" font-size="17" fill="#555">role checks</text>
  <line x1="200" y1="67" x2="225" y2="67" stroke="#b85a2b" stroke-width="3" marker-end="url(#arN)"/>

  <rect x="228" y="12" width="206" height="110" rx="12" fill="#fff7ef" stroke="#e08a1e" stroke-width="2.5"/>
  <text x="331" y="56" text-anchor="middle" font-size="22" font-weight="800" fill="#b85a2b">Interceptor</text>
  <text x="331" y="86" text-anchor="middle" font-size="17" fill="#555">timing &amp; logging</text>
  <line x1="436" y1="67" x2="461" y2="67" stroke="#b85a2b" stroke-width="3" marker-end="url(#arN)"/>

  <rect x="464" y="12" width="190" height="110" rx="12" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="559" y="56" text-anchor="middle" font-size="22" font-weight="800" fill="#1f6b40">Pipe</text>
  <text x="559" y="86" text-anchor="middle" font-size="17" fill="#555">validation &amp; DTO</text>
  <line x1="656" y1="67" x2="681" y2="67" stroke="#b85a2b" stroke-width="3" marker-end="url(#arN)"/>

  <rect x="684" y="12" width="180" height="110" rx="12" fill="#fffaf5" stroke="#b85a2b" stroke-width="2.5"/>
  <text x="774" y="56" text-anchor="middle" font-size="22" font-weight="800" fill="#b85a2b">Controller</text>
  <text x="774" y="86" text-anchor="middle" font-size="17" fill="#555">HTTP routes</text>
  <line x1="866" y1="67" x2="891" y2="67" stroke="#b85a2b" stroke-width="3" marker-end="url(#arN)"/>

  <rect x="894" y="12" width="208" height="110" rx="12" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="998" y="50" text-anchor="middle" font-size="22" font-weight="800" fill="#1f6b40">Provider</text>
  <text x="998" y="78" text-anchor="middle" font-size="17" fill="#555">business logic</text>
  <text x="998" y="102" text-anchor="middle" font-size="16" fill="#1f6b40" font-weight="700">testable alone</text>

  <line x1="103" y1="124" x2="103" y2="192" stroke="#c0392b" stroke-width="2" stroke-dasharray="5 4" marker-end="url(#arR)"/>
  <line x1="331" y1="124" x2="331" y2="192" stroke="#c0392b" stroke-width="2" stroke-dasharray="5 4" marker-end="url(#arR)"/>
  <line x1="559" y1="124" x2="559" y2="192" stroke="#c0392b" stroke-width="2" stroke-dasharray="5 4" marker-end="url(#arR)"/>
  <line x1="774" y1="124" x2="774" y2="192" stroke="#c0392b" stroke-width="2" stroke-dasharray="5 4" marker-end="url(#arR)"/>
  <line x1="998" y1="124" x2="998" y2="192" stroke="#c0392b" stroke-width="2" stroke-dasharray="5 4" marker-end="url(#arR)"/>
  <rect x="480" y="144" width="158" height="24" rx="4" fill="#fff"/>
  <text x="559" y="161" text-anchor="middle" font-size="16" font-weight="700" fill="#c0392b">any thrown error</text>

  <rect x="8" y="196" width="1094" height="82" rx="12" fill="#fdf0ee" stroke="#c0392b" stroke-width="2.5"/>
  <text x="555" y="231" text-anchor="middle" font-size="22" font-weight="800" fill="#a52a1d">Exception Filter</text>
  <text x="555" y="260" text-anchor="middle" font-size="18" fill="#555">one consistent error format across every route (no { error } vs { message } drift)</text>
</svg>`;

/* SVG 2 — How mass assignment overwrites protected fields. */
const massAssignSvg = () => `<svg viewBox="0 0 1110 278" width="1110" height="278" font-family="Arial">
  <defs>
    <marker id="arM" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto">
      <path d="M0,0 L10,5 L0,10 z" fill="#c0392b"/>
    </marker>
  </defs>
  <rect x="8" y="14" width="292" height="106" rx="12" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <text x="154" y="45" text-anchor="middle" font-size="19" font-weight="800" fill="#245077">What the UI form shows</text>
  <text x="154" y="76" text-anchor="middle" font-size="17" font-family="Menlo,monospace" fill="#333">ten · email</text>
  <text x="154" y="102" text-anchor="middle" font-size="16" fill="#666">attacker ignores your UI</text>

  <rect x="8" y="146" width="292" height="118" rx="12" fill="#fdf0ee" stroke="#c0392b" stroke-width="2.5"/>
  <text x="154" y="177" text-anchor="middle" font-size="19" font-weight="800" fill="#a52a1d">Attacker sends via curl</text>
  <text x="154" y="210" text-anchor="middle" font-size="17" font-family="Menlo,monospace" fill="#333">ten: "Lan Anh"</text>
  <text x="154" y="240" text-anchor="middle" font-size="18" font-family="Menlo,monospace" font-weight="800" fill="#c0392b">vaiTro: "ADMIN"</text>

  <line x1="302" y1="67" x2="360" y2="112" stroke="#999" stroke-width="2" stroke-dasharray="6 5"/>
  <text x="336" y="74" font-size="16" font-weight="800" fill="#999">bypassed</text>
  <line x1="302" y1="205" x2="366" y2="162" stroke="#c0392b" stroke-width="3.5" marker-end="url(#arM)"/>

  <rect x="370" y="96" width="290" height="88" rx="12" fill="#fff7ef" stroke="#e08a1e" stroke-width="3"/>
  <text x="515" y="132" text-anchor="middle" font-size="18" font-family="Menlo,monospace" font-weight="800" fill="#b85a2b">Object.assign(</text>
  <text x="515" y="160" text-anchor="middle" font-size="18" font-family="Menlo,monospace" font-weight="800" fill="#b85a2b">nguoiDung, req.body)</text>
  <line x1="662" y1="140" x2="710" y2="140" stroke="#c0392b" stroke-width="3.5" marker-end="url(#arM)"/>

  <rect x="716" y="20" width="386" height="238" rx="12" fill="#fff"/>
  <path d="M728,20 h362 a12,12 0 0 1 12,12 v32 h-386 v-32 a12,12 0 0 1 12,-12 z" fill="#c0392b"/>
  <rect x="716" y="20" width="386" height="238" rx="12" fill="none" stroke="#c0392b" stroke-width="3"/>
  <text x="909" y="50" text-anchor="middle" font-size="20" font-weight="800" fill="#fff">nguoiDung after PATCH /toi</text>
  <text x="738" y="96" font-size="17" font-family="Menlo,monospace" fill="#666">id:</text>
  <text x="826" y="96" font-size="17" font-family="Menlo,monospace" fill="#333">7</text>
  <text x="738" y="128" font-size="17" font-family="Menlo,monospace" fill="#666">ten:</text>
  <text x="826" y="128" font-size="17" font-family="Menlo,monospace" fill="#333">"Lan Anh"</text>
  <text x="738" y="160" font-size="17" font-family="Menlo,monospace" fill="#666">email:</text>
  <text x="826" y="160" font-size="17" font-family="Menlo,monospace" fill="#333">"lan@sv.fpt.edu.vn"</text>
  <rect x="728" y="180" width="362" height="58" rx="8" fill="#fde2e0"/>
  <text x="738" y="207" font-size="18" font-family="Menlo,monospace" font-weight="800" fill="#a52a1d">vaiTro:</text>
  <text x="826" y="207" font-size="18" font-family="Menlo,monospace" font-weight="800" fill="#a52a1d">"ADMIN"</text>
  <text x="738" y="229" font-size="16" fill="#a52a1d" font-weight="700">self-promoted from SINH_VIEN!</text>
</svg>`;

/* SVG 3 — GitHub 4 March 2012 mass-assignment incident timeline. */
const githubTimeline = () => `<svg viewBox="0 0 1110 248" width="1110" height="248" font-family="Arial">
  <line x1="70" y1="114" x2="1040" y2="114" stroke="#bfbfbf" stroke-width="5"/>
  <path d="M135,54 L135,36 L695,36 L695,54" fill="none" stroke="#b85a2b" stroke-width="2.5" stroke-dasharray="6 4"/>
  <text x="415" y="28" text-anchor="middle" font-size="17" font-weight="800" fill="#b85a2b">~1 hour from exploit to fix (4 March 2012)</text>

  <circle cx="135" cy="114" r="14" fill="#c0392b" stroke="#fff" stroke-width="3"/>
  <text x="135" y="84" text-anchor="middle" font-size="22" font-weight="800" fill="#c0392b">8:49 am PT</text>
  <text x="135" y="156" text-anchor="middle" font-size="19" font-weight="800" fill="#262626">Public-key form</text>
  <text x="135" y="182" text-anchor="middle" font-size="17" fill="#555">User adds own SSH key</text>
  <text x="135" y="206" text-anchor="middle" font-size="17" fill="#555">to the "rails" org</text>

  <circle cx="415" cy="114" r="14" fill="#e08a1e" stroke="#fff" stroke-width="3"/>
  <text x="415" y="84" text-anchor="middle" font-size="22" font-weight="800" fill="#b85a2b">Demo push</text>
  <text x="415" y="156" text-anchor="middle" font-size="19" font-weight="800" fill="#262626">Proof on Rails repo</text>
  <text x="415" y="182" text-anchor="middle" font-size="17" fill="#555">Pushes a new file to</text>
  <text x="415" y="206" text-anchor="middle" font-size="17" fill="#555">Ruby on Rails project</text>

  <circle cx="695" cy="114" r="14" fill="#2f7d4f" stroke="#fff" stroke-width="3"/>
  <text x="695" y="84" text-anchor="middle" font-size="22" font-weight="800" fill="#1f6b40">9:53 am PT</text>
  <text x="695" y="156" text-anchor="middle" font-size="19" font-weight="800" fill="#262626">Fix rolled out</text>
  <text x="695" y="182" text-anchor="middle" font-size="17" fill="#555">Key removed, user</text>
  <text x="695" y="206" text-anchor="middle" font-size="17" fill="#555">suspended, bug patched</text>

  <circle cx="975" cy="114" r="14" fill="#336791" stroke="#fff" stroke-width="3"/>
  <text x="975" y="84" text-anchor="middle" font-size="22" font-weight="800" fill="#336791">Aftermath</text>
  <text x="975" y="156" text-anchor="middle" font-size="19" font-weight="800" fill="#262626">Full codebase audit</text>
  <text x="975" y="182" text-anchor="middle" font-size="17" fill="#555">GitHub audits every</text>
  <text x="975" y="206" text-anchor="middle" font-size="17" fill="#555">form for same flaw</text>
</svg>`;

/* SVG 4 — Why email disappeared (ES2023 + classToPlain + Object.assign). */
const trapFlow = () => `<svg viewBox="0 0 1110 206" width="1110" height="206" font-family="Arial">
  <defs>
    <marker id="arT" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto">
      <path d="M0,0 L10,5 L0,10 z" fill="#c0392b"/>
    </marker>
  </defs>
  <rect x="8" y="8" width="322" height="190" rx="12" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <text x="169" y="38" text-anchor="middle" font-size="20" font-weight="800" fill="#245077">1 · TypeScript (ES2023)</text>
  <text x="169" y="68" text-anchor="middle" font-size="17" fill="#404040">Declared field email?: string</text>
  <text x="169" y="94" text-anchor="middle" font-size="17" fill="#404040">becomes a real own property:</text>
  <rect x="28" y="112" width="282" height="72" rx="8" fill="#fff" stroke="#c9dbec" stroke-width="1.5"/>
  <text x="169" y="140" text-anchor="middle" font-size="16" font-family="Menlo,monospace" fill="#333">{ ten: "Lan Anh",</text>
  <text x="169" y="168" text-anchor="middle" font-size="16" font-family="Menlo,monospace" font-weight="800" fill="#c0392b">  email: undefined }</text>

  <circle cx="355" cy="103" r="18" fill="#e08a1e"/>
  <text x="355" y="111" text-anchor="middle" font-size="26" font-weight="800" fill="#fff">+</text>

  <rect x="380" y="8" width="336" height="190" rx="12" fill="#fff7ef" stroke="#e08a1e" stroke-width="2.5"/>
  <text x="548" y="38" text-anchor="middle" font-size="20" font-weight="800" fill="#b85a2b">2 · Nest 12 ValidationPipe</text>
  <text x="548" y="68" text-anchor="middle" font-size="16" font-family="Menlo,monospace" fill="#555">validation.pipe.js</text>
  <text x="548" y="96" text-anchor="middle" font-size="17" fill="#404040">whitelist without transform: true</text>
  <text x="548" y="132" text-anchor="middle" font-size="18" font-family="Menlo,monospace" font-weight="800" fill="#b85a2b">classToPlain(entity)</text>
  <text x="548" y="168" text-anchor="middle" font-size="17" font-weight="700" fill="#c0392b">keeps those undefined keys!</text>

  <line x1="718" y1="103" x2="758" y2="103" stroke="#c0392b" stroke-width="3.5" marker-end="url(#arT)"/>

  <rect x="764" y="8" width="338" height="190" rx="12" fill="#fdf0ee" stroke="#c0392b" stroke-width="2.5"/>
  <text x="933" y="38" text-anchor="middle" font-size="20" font-weight="800" fill="#a52a1d">3 · Silent data loss</text>
  <text x="933" y="72" text-anchor="middle" font-size="17" fill="#404040">Object.assign copies</text>
  <text x="933" y="102" text-anchor="middle" font-size="17" font-family="Menlo,monospace" font-weight="800" fill="#c0392b">email: undefined</text>
  <text x="933" y="132" text-anchor="middle" font-size="17" fill="#404040">over the real email — and</text>
  <text x="933" y="164" text-anchor="middle" font-size="17" font-weight="800" fill="#a52a1d">JSON.stringify hides it!</text>
</svg>`;

/* SVG 5 — CVE-2025-54782 5-step RCE attack chain. */
const cveChain = () => {
  const st = [
    ['1 · Dev runs app', 'devtools ≤ 0.2.0', 'on localhost', '#336791'],
    ['2 · Visits site', 'opens any malicious', 'page in browser', '#e08a1e'],
    ['3 · Cross-origin', 'POST /inspector/', 'graph/interact', '#b85a2b'],
    ['4 · Escape vm', 'submitted JS breaks', 'weak Node sandbox', '#c0392b'],
    ['5 · Full RCE', 'runs commands:', 'code, SSH, cloud', '#991b1b'],
  ];
  const bw = 198, gap = 28;
  let s = `<svg viewBox="0 0 1110 185" width="1110" height="185" font-family="Arial">` +
    `<defs><marker id="arC" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#c0392b"/></marker></defs>`;
  st.forEach(([h, a, b, m], i) => {
    const x = 4 + i * (bw + gap);
    s += `<rect x="${x}" y="18" width="${bw}" height="148" rx="12" fill="${m}14"/>`;
    s += `<path d="M${x + 12},18 h${bw - 24} a12,12 0 0 1 12,12 v32 h-${bw} v-32 a12,12 0 0 1 12,-12 z" fill="${m}"/>`;
    s += `<rect x="${x}" y="18" width="${bw}" height="148" rx="12" fill="none" stroke="${m}" stroke-width="2.5"/>`;
    s += `<text x="${x + bw / 2}" y="47" text-anchor="middle" font-size="18" font-weight="800" fill="#fff">${h}</text>`;
    s += `<text x="${x + bw / 2}" y="98" text-anchor="middle" font-size="16" fill="#333">${a}</text>`;
    s += `<text x="${x + bw / 2}" y="126" text-anchor="middle" font-size="16" font-weight="700" fill="${m}">${b}</text>`;
    if (i < st.length - 1) {
      s += `<line x1="${x + bw + 2}" y1="92" x2="${x + bw + gap - 4}" y2="92" stroke="#c0392b" stroke-width="3" marker-end="url(#arC)"/>`;
    }
  });
  return s + '</svg>';
};

/* SVG 6 — 60–90 min study session breakdown bar. */
const studyBar = () => `<svg viewBox="0 0 1110 165" width="1110" height="165" font-family="Arial">
  <text x="0" y="30" font-size="21" font-weight="800" fill="#404040">One lesson per study session (60–90 minutes)</text>
  <rect x="0" y="48" width="276" height="66" rx="10" fill="#336791"/>
  <text x="138" y="88" text-anchor="middle" font-size="20" font-weight="800" fill="#fff">20 min · Read</text>
  <text x="138" y="142" text-anchor="middle" font-size="17" fill="#555">grasp the concept first</text>

  <rect x="286" y="48" width="538" height="66" rx="10" fill="#e08a1e"/>
  <text x="555" y="88" text-anchor="middle" font-size="20" font-weight="800" fill="#fff">40 min · Type every example (no paste!)</text>
  <text x="555" y="142" text-anchor="middle" font-size="17" fill="#555">build muscle memory &amp; meet real errors</text>

  <rect x="834" y="48" width="276" height="66" rx="10" fill="#2f7d4f"/>
  <text x="972" y="88" text-anchor="middle" font-size="20" font-weight="800" fill="#fff">20 min · Exercise</text>
  <text x="972" y="142" text-anchor="middle" font-size="17" fill="#555">prove you can apply it</text>
</svg>`;

/* SVG 7 — Spread-order comparison for Practice #3 vs #4 (last key wins). */
const spreadOrderSvg = () => `<svg viewBox="0 0 1110 104" width="1110" height="104" font-family="Arial">
  <rect x="4" y="4" width="540" height="96" rx="10" fill="#fff7ef" stroke="#e08a1e" stroke-width="2.5"/>
  <rect x="16" y="16" width="38" height="28" rx="6" fill="#e08a1e"/>
  <text x="35" y="36" text-anchor="middle" font-size="16" font-weight="800" fill="#fff">#3</text>
  <text x="68" y="36" font-size="17" font-family="Menlo,monospace" font-weight="700" fill="#333">{ ...req.body, <tspan fill="#1f6b40">role: 'STUDENT'</tspan> }</text>
  <text x="20" y="76" font-size="16" fill="#404040"><tspan font-weight="700" fill="#1f6b40">role</tspan> safe ✓ · other keys (<tspan font-family="Menlo,monospace" fill="#b85a2b">emailVerified</tspan>) leak</text>

  <rect x="566" y="4" width="540" height="96" rx="10" fill="#fdf0ee" stroke="#c0392b" stroke-width="2.5"/>
  <rect x="578" y="16" width="38" height="28" rx="6" fill="#c0392b"/>
  <text x="597" y="36" text-anchor="middle" font-size="16" font-weight="800" fill="#fff">#4</text>
  <text x="630" y="36" font-size="17" font-family="Menlo,monospace" font-weight="700" fill="#333">{ role: 'STUDENT', <tspan fill="#c0392b">...req.body</tspan> }</text>
  <text x="582" y="76" font-size="16" fill="#404040"><tspan font-family="Menlo,monospace" font-weight="700" fill="#c0392b">...req.body</tspan> runs last → <tspan font-family="Menlo,monospace" font-weight="700" fill="#c0392b">role</tspan> becomes <tspan font-family="Menlo,monospace" font-weight="700" fill="#c0392b">"ADMIN"</tspan></text>
</svg>`;

/* Crisp SVG icons for icards. */
const icShield = iconSvg('<path d="M12 3l7 3v5c0 5-3.5 8.5-7 10-3.5-1.5-7-5-7-10V6l7-3z"/><path d="M9 12l2 2 4-4"/>', '#2f7d4f', 40);
const icPatch = iconSvg('<path d="M21 12a9 9 0 1 1-2.6-6.4"/><path d="M21 3v6h-6"/>', '#336791', 40);
const icLock = iconSvg('<rect x="4" y="11" width="16" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/><circle cx="12" cy="16" r="1.5"/>', '#c0392b', 40);
const icType = iconSvg('<rect x="2" y="5" width="20" height="14" rx="2"/><path d="M6 9h.01M10 9h.01M14 9h.01M18 9h.01M8 13h8"/>', '#e08a1e', 40);
const icBook = iconSvg('<path d="M4 4h11a3 3 0 0 1 3 3v13H7a3 3 0 0 0-3 3V4z"/><path d="M18 20h2V7a3 3 0 0 0-3-3"/><path d="M8 9h6M8 13h4"/>', '#336791', 40);
const icCompare = iconSvg('<path d="M7 7h12l-3-3M17 17H5l3 3"/>', '#2f7d4f', 40);

export const slides = lamDeck({ chuong: 'Section 0 — Why NestJS', bai: '0.9' }, [
  /* 1 · Cover */
  {
    cover: true,
    t: 'Express without structure,<br>and how to learn this course',
    sub: 'Start here (2/2): why teams adopt NestJS, two real security incidents,<br>one hidden trap we hit — and a study plan that sticks.',
  },

  /* 2 · Learning goals */
  {
    t: 'What you will get from this lesson',
    body: steps([
      'What an unstructured Express codebase turns into by Week 6 — and the <b>five named places</b> NestJS gives you',
      'A real <b>mass assignment</b> attack run with ' + c('curl') + ' — plus the <b>GitHub 2012</b> incident',
      'How NestJS <b>DTO + ValidationPipe whitelist</b> blocks it in one place',
      'A real <b>ES2023 + Nest 12 trap</b> and a real <b>2025 NestJS CVE</b> — why structure alone never replaces understanding',
      'A concrete <b>study plan</b>: two paths, 60–90 min sessions, and an error notebook',
    ]) + box('Core message', 'A framework moves cross-cutting problems to <b>one named place</b> — it does <b>not</b> remove the need to understand what happens underneath.', 'lam'),
  },

  /* 3 · Story: 2,000-line server.js (AI illustration + story) */
  {
    t: 'Story: the 2,000-line server.js',
    body: two(
      anhAi('nst-00-9-spaghetti', { w: 420, h: 420, cap: 'One monolithic file vs five named compartments' }),
      cot(
        `<p style="margin:0;font-size:20px;color:#666"><i>Illustrative student group project (not a real team):</i></p>`,
        `<ul style="font-size:20px">
          <li><b>Week 1:</b> one ${c('server.js')}, 10 routes — clean and easy to read.</li>
          <li><b>Week 6:</b> <b>2,000 lines</b>. Every route repeats token parsing, role checks, validation, ${c('try/catch')}, and error formatting slightly differently.</li>
          <li><b>Drift:</b> login has a rate limit, password reset does not; one teammate returns ${c('{ error }')}, another returns ${c('{ message }')}.</li>
          <li><b>Testing:</b> testing one route means starting the whole server + real database.</li>
        </ul>`,
        box('Not a bug yet', 'It is the <b>soil bugs grow in</b> — every inconsistency is a hole waiting to happen.'),
      ),
      'r46',
    ),
  },

  /* 4 · 5 Named Places in NestJS (SVG #1) */
  {
    t: 'NestJS gives every concern one named place',
    body: nestPlaces() + two(
      box('Express without conventions', 'Each developer solves validation, auth, logging, and errors per route — easy to forget on route #47.', 'do2'),
      box('NestJS with named places', 'Nest does not make anyone a better programmer, but it gives every cross-cutting job <b>one standard home</b>.', 'xanh'),
    ),
  },

  /* 5 · The attack: mass assignment, run for real */
  {
    t: 'The attack: mass assignment, run for real',
    body: js(`import express from 'express';

const nguoiDung = { id: 7, ten: 'Lan', email: 'lan@sv.fpt.edu.vn', vaiTro: 'SINH_VIEN' };

const app = express();
app.use(express.json());
app.patch('/toi', (req, res) => {
  Object.assign(nguoiDung, req.body);
  res.json(nguoiDung);
});
app.listen(3000);`, { sm: true, hl: [8] }) +
      term(`$ curl -s -X PATCH localhost:3000/toi \\
  -H "Content-Type: application/json" -d '{"ten":"Lan Anh","vaiTro":"ADMIN"}'
{"id":7,"ten":"Lan Anh","email":"lan@sv.fpt.edu.vn","vaiTro":"ADMIN"}`, { sm: true, hl: [3] }) +
      box('OWASP API3 (2023) — Broken Object Property Level Authorization',
        `A student just became <b class="do">ADMIN</b> with one ${c('curl')}. The front end only shows name &amp; email — but attackers never use your front end.`, 'do2'),
  },

  /* 6 · How mass assignment works (SVG #2) */
  {
    t: 'How mass assignment works under the hood',
    body: massAssignSvg() +
      `<p style="margin:0;font-size:21px">${kw('mass assignment', 'wholesale copy of client input into a record')} — lets clients set forbidden fields (${c('role')}, ${c('status')}, ${c('owner')}).</p>` +
      two(
        box('Why it happens', 'Trusting that the client will only send the fields drawn on your HTML form.', 'do2'),
        box('Golden rule', '<b>The server</b>, not the form, decides which fields a client may set.', 'xanh'),
      ),
  },

  /* 7 · Real incident: GitHub, 4 March 2012 (SVG #3) */
  {
    t: 'Real incident: GitHub, 4 March 2012',
    body: githubTimeline() + two(
      box('GitHub’s official root cause',
        'GitHub’s blog post named the exact bug: <i>“a failure to properly check incoming form parameters, a problem known as the <b>mass-assignment vulnerability</b>”</i> — the same mistake as our ' + c('Object.assign') + '.', 'do2'),
      box('Why this still matters today',
        'Even Ruby on Rails’s own host was hit when developers had to remember field filtering per form. Every modern backend framework now pushes you toward an <b>explicit allow-list</b>.', 'lam'),
    ),
  },

  /* 8 · The same endpoint in Nest: DTO and whitelist */
  {
    t: 'The same endpoint in Nest: DTO + whitelist',
    body: two(
      ts(`class CapNhatHoSoDto {
  @IsOptional() @IsString() @Length(1, 50)
  ten?: string;

  @IsOptional() @IsEmail()
  email?: string;
}`, { sm: true, hl: [2, 5] }),
      ts(`@Controller('toi')
class ToiController {
  @Patch()
  capNhat(@Body() dto: CapNhatHoSoDto) {
    Object.assign(nguoiDung, dto);
    return nguoiDung;
  }
}`, { sm: true, hl: [4] }),
    ) +
      ts(`@Module({ controllers: [ToiController] })
class AppModule {}

const app = await NestFactory.create(AppModule, { logger: false });
app.useGlobalPipes(new ValidationPipe({ whitelist: true, forbidNonWhitelisted: true }));
await app.listen(3000);`, { sm: true, hl: [5] }) +
      box('Three pieces working together',
        `${kw('DTO', 'Data Transfer Object')} lists allowed fields · ${kw('ValidationPipe', 'runs class-validator')}<br>${kw('whitelist', 'strips unlisted keys')} · ${c('forbidNonWhitelisted')} rejects unlisted keys with <b>400</b>.`, 'lam'),
  },

  /* 9 · Running the Nest endpoint: attack blocked — and a surprise */
  {
    t: 'Attack blocked — and a surprise',
    body: term(`$ curl -s -i -X PATCH localhost:3000/toi \\
  -H "Content-Type: application/json" -d '{"ten":"Lan Anh","vaiTro":"ADMIN"}'
HTTP/1.1 400 Bad Request
Content-Type: application/json; charset=utf-8
Content-Length: 87

{"message":["property vaiTro should not exist"],"error":"Bad Request","statusCode":400}`, { sm: true, hl: [3, 7] }) +
      term(`$ curl -s -X PATCH localhost:3000/toi \\
  -H "Content-Type: application/json" -d '{"ten":"Lan Anh"}'
{"id":7,"ten":"Lan Anh","vaiTro":"SINH_VIEN"}`, { sm: true, hl: [3] }) +
      two(
        box('Attack defeated', `${c('vaiTro')} is not on ${c('CapNhatHoSoDto')} → rejected with <b>400 Bad Request</b> before the controller runs.`, 'xanh'),
        box('Wait — where did email go?!', `We only sent ${c('ten')}, yet <b>email disappeared</b> from the response!`, 'do2'),
      ),
  },

  /* 10 · The trap we hit while writing this lesson (SVG #4 + real node proof) */
  {
    t: 'The trap we hit while writing this lesson',
    body: trapFlow() +
      term(`$ node --input-type=module -e '
class A { ten; email; }
const a = new A(); a.ten = "Lan Anh";
console.log(Object.keys(a),
  JSON.stringify(Object.assign({ ten: "Lan", email: "lan@sv.fpt.edu.vn" }, a)));'
[ 'ten', 'email' ] {"ten":"Lan Anh"}`, { sm: true, hl: [6] }) +
      box('Silent data loss in production', `With a real database, updating only a user’s name like this silently overwrites ${c('email')} with ${c('undefined')}!`, 'do2'),
  },

  /* 11 · Fixing the trap — two layers of defence */
  {
    t: 'Fixing the trap — two layers of defence',
    body: runTs(`app.useGlobalPipes(new ValidationPipe({
  whitelist: true, forbidNonWhitelisted: true,
  transformOptions: { exposeUnsetFields: false },
}));`, `$ curl -s -X PATCH localhost:3000/toi \\
  -H "Content-Type: application/json" -d '{"ten":"Lan Anh"}'
{"id":7,"ten":"Lan Anh","email":"lan@sv.fpt.edu.vn","vaiTro":"SINH_VIEN"}`, { sm: true, hl: [3], hlOut: [3] }) +
      vsd(
        `<p style="margin:0;font-size:19px">${c('Object.assign(nguoiDung, dto)')} blindly merges every key on ${c('dto')}, including ${c('undefined')}.</p>`,
        `<p style="margin:0;font-size:19px">Set ${c('exposeUnsetFields: false')} <b>AND</b> map allowed fields explicitly instead of ${c('Object.assign')}.</p>`,
        '✗ Fragile', '✓ Solid (Ch. 4)',
      ) +
      box('Moral', 'A framework moves problems to <b>one place</b> — it never replaces <b>understanding that place</b>.', 'lam'),
  },

  /* 12 · Real incident in Nest tooling: CVE-2025-54782 (SVG #5 + icards) */
  {
    t: 'Real incident in Nest tooling: CVE-2025-54782',
    body: `<p style="margin:0;font-size:21px"><b>1 Aug 2025</b> (${c('GHSA-85cg-cmq5-qjm7')}): critical flaw in ${c('@nestjs/devtools-integration')} ≤ ${c('0.2.0')} (fixed in <b>0.2.1</b>). ${kw('CVE', 'Common Vulnerabilities &amp; Exposures')}</p>` +
      cveChain() +
      icards([
        [icShield, 'Keep dev tools out of prod', 'Never bundle or enable dev-only packages in production builds.'],
        [icPatch, 'Patch dependencies', `Run ${c('npm audit')} and enable Dependabot so fixes like <b>0.2.1</b> land fast.`],
        [icLock, 'localhost ≠ safe', 'Your own browser can send requests to local ports — more in Ch. 11.'],
      ], 3, { fs: 18 }),
  },

  /* 13 · Practice (15 min) — spot the mass assignment */
  {
    t: 'Practice (15 min): spot the mass assignment',
    body: `<p style="margin:0;font-size:22px">Which Express + Prisma handlers let a client set forbidden fields? Name the dangerous field an attacker would send.</p>` +
      ts(`// 1
await prisma.booking.update({ where: { id }, data: req.body });

// 2
const { note } = req.body;
await prisma.booking.update({ where: { id }, data: { note } });

// 3
await prisma.user.create({ data: { ...req.body, role: 'STUDENT' } });

// 4
await prisma.user.create({ data: { role: 'STUDENT', ...req.body } });`, { sm: true }) +
      box('Pause and think before the next slide', 'Check handlers <b>3</b> and <b>4</b> closely — what does the order of object spread (' + c('...req.body') + ') change?', 'lam'),
  },

  /* 14 · Practice answers */
  {
    t: 'Practice answers: why spread order traps you',
    body: bang(
      ['#', 'Code pattern', 'Verdict', 'Dangerous field / why'],
      [
        ['1', `<span style="white-space:nowrap">${c('data: req.body')}</span>`, '<span class="do">Vulnerable</span>', `Client can send ${c('status: "APPROVED"')}, ${c('userId')}, ${c('roomId')}.`],
        ['2', `<span style="white-space:nowrap">${c('const { note } = req.body')}</span>`, '<span class="xanh">Safe</span>', `Only ${c('note')} is extracted and passed to Prisma.`],
        ['3', `<span style="white-space:nowrap">${c('{ ...req.body, role: \'STUDENT\' }')}</span>`, '<span style="color:#b85a2b;font-weight:700;white-space:nowrap">Partial risk</span>', `${c('role')} is safe (written last), but other columns like ${c('emailVerified')} stay client-controlled.`],
        ['4', `<span style="white-space:nowrap">${c('{ role: \'STUDENT\', ...req.body }')}</span>`, '<span class="do">Vulnerable</span>', `${c('req.body')} spreads last and overrides ${c('role')} with ${c('"ADMIN"')}.`],
      ],
      { crit: true, co: 20 },
    ) +
      spreadOrderSvg() +
      box('Takeaway', 'One swapped property order turns a “safe” spread into privilege escalation. That is why Nest moves the allow-list into a <b>DTO whitelist</b> instead of relying on every handler.', 'xanh'),
  },

  /* 15 · How to learn this course: paths & session rhythm (bang + SVG #6) */
  {
    t: 'How to learn this course without burning out',
    body: bang(
      ['Path', 'Lessons', 'For whom'],
      [
        ['Minimum (job-ready core)', 'Section 0, Chapters 1–4, 6–8, capstone', 'You need NestJS for an internship soon'],
        ['Full', 'Everything, in order', 'You want to own a Nest backend end to end'],
      ],
      { crit: true, co: 20 },
    ) +
      studyBar() +
      box('Weekly pace', 'Aim for <b>one chapter per week</b>, ending each week with its project milestone.', 'lam'),
  },

  /* 16 · Three study habits & key terms */
  {
    t: 'Three study habits — and five key terms',
    body: icards([
      [icType, 'Type, never paste', 'Typing builds fluency with decorators, DTOs, and real Nest compiler/runtime errors.'],
      [icBook, 'Keep an error notebook', 'Log each Nest error: message → 1-line cause → fix. In a month you will debug fastest on your team.'],
      [icCompare, 'Compare constantly', 'After every concept ask: “How in Express? How in Spring?” Comparison makes it stick.'],
    ], 3, { fs: 18 }) +
      bang(
        ['Key term', 'Meaning'],
        [
          ['mass assignment', 'Copying client input wholesale into a record, letting clients set forbidden fields (role, status, owner).'],
          ['DTO', 'Data transfer object — a class describing the exact shape of data allowed in or out.'],
          ['ValidationPipe', 'Nest pipe that converts the body into a DTO and checks class-validator rules.'],
          ['whitelist', `ValidationPipe option that strips (or, with ${c('forbidNonWhitelisted')}, rejects) unlisted properties.`],
          ['CVE', 'Common Vulnerabilities and Exposures — a public ID for a known security flaw.'],
        ],
        { crit: true, co: 17 },
      ),
  },

  /* 17 · Check yourself */
  {
    t: 'Check yourself',
    to: true,
    giua: true,
    body: `<ol>
      <li>Why is ${c('Object.assign(nguoiDung, req.body)')} unsafe when the UI only has two inputs?</li>
      <li>Why did ${c('email')} vanish despite ${c('whitelist: true')} — and what are the two fixes?</li>
      <li>Why did <b>CVE-2025-54782</b> work even though devtools only listened on ${c('localhost')}?</li>
    </ol>` +
      box('Answers',
        `<b>1)</b> Attackers skip the UI (${c('curl')}) and send extra keys like ${c('vaiTro: "ADMIN"')}.<br>` +
        `<b>2)</b> ES2023 sets omitted DTO fields to ${c('undefined')} and ${c('classToPlain')} kept them; fix with ${c('exposeUnsetFields: false')} and explicit field mapping.<br>` +
        `<b>3)</b> Your own browser can send cross-origin requests to ${c('localhost')} without origin checks.`, 'xanh'),
  },

  /* 18 · Summary */
  {
    t: 'Summary',
    giua: true,
    body: `<ul>
      <li>Unstructured Express repeats cross-cutting work differently per route; NestJS gives each concern <b>one named place</b> (Guard, Interceptor, Pipe, Filter, Provider).</li>
      <li><b>Mass assignment</b> (OWASP API3) lets clients set forbidden fields like ${c('vaiTro')}; <b>GitHub (March 2012)</b> was hit by this exact bug.</li>
      <li><b>DTO + ValidationPipe whitelist</b> blocks it — watch out for ES2023 ${c('undefined')} fields (${c('exposeUnsetFields: false')} + explicit mapping).</li>
      <li>Framework tooling has bugs too (<b>CVE-2025-54782</b>): keep dev tools out of prod, patch often, never trust ${c('localhost')} alone.</li>
      <li>Study 1 lesson/session (20–40–20), type everything, keep an error notebook, and compare with Express &amp; Spring.</li>
    </ul>` +
      box('Next step', 'Set up Node 22 &amp; Nest 12 and build your first structured modules in <b>Chapter 1</b> — and revisit DTOs &amp; validation deeply in <b>Chapter 4</b>.', 'lam'),
  },
]);
