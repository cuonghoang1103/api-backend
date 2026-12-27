/**
 * sb-18-2 — Spring Boot · Chapter 18 — Capstone · Lesson 18.2
 * "Building the API: rules, roles, one error format"
 * Source: ngu-canh/bai-web.html (Spring Boot 4.1.2, Hibernate 7.4.13, Spring Modulith 2.1.3,
 * PostgreSQL 16.16, LABFLOW_NOW=2026-11-25T08:00).
 */
import {
  lamDeck, java, term, bang, two, cot, box, steps, icards, iconSvg,
  layers, flow, kw, vsd, c, cap,
} from './_sb-chung.mjs';

export const deck = {
  key: 'sb-18-2',
  code: 'SB 18.2',
  title: 'Building the API: rules, roles, one error format',
  sub: 'State machine · guards · Idempotency-Key · 23P01 · RFC 9457 · Modulith events',
};

/* ── SVG icons for icards (thin stroke, 1 accent colour) ── */
const icShield = iconSvg('<path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/>', '#336791', 38);
const icList   = iconSvg('<line x1="8" y1="6" x2="21" y2="6"/><line x1="8" y1="12" x2="21" y2="12"/><line x1="8" y1="18" x2="21" y2="18"/><circle cx="4" cy="6" r="1"/><circle cx="4" cy="12" r="1"/><circle cx="4" cy="18" r="1"/>', '#e08a1e', 38);
const icClock  = iconSvg('<circle cx="12" cy="12" r="9"/><polyline points="12 7 12 12 15 15"/>', '#2f7d4f', 38);
const icLock   = iconSvg('<rect x="4" y="11" width="16" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/>', '#b85a2b', 38);
const icUsers  = iconSvg('<circle cx="9" cy="7" r="4"/><path d="M3 21v-2a4 4 0 0 1 4-4h4a4 4 0 0 1 4 4v2"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/><path d="M21 21v-2a4 4 0 0 0-3-3.85"/>', '#c0392b', 38);
const icBell   = iconSvg('<path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9"/><path d="M13.73 21a2 2 0 0 1-3.46 0"/>', '#336791', 38);
const icDb     = iconSvg('<ellipse cx="12" cy="5" rx="9" ry="3"/><path d="M21 12c0 1.66-4 3-9 3s-9-1.34-9-3"/><path d="M3 5v14c0 1.66 4 3 9 3s9-1.34 9-3V5"/>', '#336791', 38);
const icCode   = iconSvg('<polyline points="16 18 22 12 16 6"/><polyline points="8 6 2 12 8 18"/>', '#2f7d4f', 38);
const icGlobe  = iconSvg('<circle cx="12" cy="12" r="9"/><line x1="3" y1="12" x2="21" y2="12"/><path d="M12 3a15 15 0 0 1 0 18"/><path d="M12 3a15 15 0 0 0 0 18"/>', '#e08a1e', 38);

/* ── SVG 1: Everyday picture — badminton court reception counter (Slide 3) ── */
const courtSvg = () => {
  const cardsData = [
    ['1 · Student card', 'Receptionist checks your ID', 'JWT verified (NguoiDung)', '#336791'],
    ['2 · Court rules', '1-hour slots, max 2 per week', 'QuyTacDat + 6h/wk quota', '#e08a1e'],
    ['3 · One line per slot', 'Two arrive together — 1 fits', 'DB EXCLUDE (23P01 → 409)', '#c0392b'],
    ['4 · Ask again to check', 'Shows the line you already have', 'Idempotency-Key (200 replay)', '#2f7d4f'],
    ['5 · Big hall booking', 'Needs manager signature', 'PENDING + @Version lock', '#b85a2b'],
    ['6 · SMS confirmation', 'Sent after you leave counter', 'Async after-commit event', '#5c4d9a'],
  ];
  const W = 352, H = 148, gx = 24, gy = 18;
  let s = `<svg viewBox="0 0 1110 326" width="1110" height="326" font-family="Arial">`;
  cardsData.forEach(([badge, real, api, m], i) => {
    const col = i % 3, row = Math.floor(i / 3);
    const x = 3 + col * (W + gx), y = 6 + row * (H + gy);
    s += `<rect x="${x}" y="${y}" width="${W}" height="${H}" rx="12" fill="#fff" stroke="${m}" stroke-width="2.5"/>`;
    s += `<rect x="${x}" y="${y}" width="${W}" height="38" rx="10" fill="${m}"/>`;
    s += `<rect x="${x}" y="${y + 26}" width="${W}" height="12" fill="${m}"/>`;
    s += `<text x="${x + 16}" y="${y + 26}" font-size="18" font-weight="800" fill="#fff">${badge}</text>`;
    s += `<text x="${x + 16}" y="${y + 72}" font-size="18" fill="#404040">${real}</text>`;
    s += `<line x1="${x + 16}" y1="${y + 92}" x2="${x + W - 16}" y2="${y + 92}" stroke="#e3dccf" stroke-width="1.5"/>`;
    s += `<text x="${x + 16}" y="${y + 125}" font-size="18" font-weight="800" fill="${m}">→ ${api}</text>`;
  });
  return s + '</svg>';
};

/* ── SVG 2: Time rules timeline — QuyTacDat (Slide 7) ── */
const timeRuleSvg = () => `<svg viewBox="0 0 1110 110" width="1110" height="110" font-family="Arial">
  <rect x="2" y="4" width="668" height="102" rx="10" fill="#fffaf5" stroke="#e08a1e" stroke-width="2"/>
  <text x="18" y="27" font-size="17" font-weight="800" fill="#b85a2b">Same-day window &amp; 30-min grid (BR-04)</text>
  <rect x="16" y="38" width="116" height="32" rx="5" fill="#fde2e0" stroke="#c0392b" stroke-width="1.5"/>
  <text x="74" y="59" text-anchor="middle" font-size="16" font-weight="700" fill="#a52a1d">&lt; 07:00</text>
  <rect x="138" y="38" width="396" height="32" rx="5" fill="#e6f5ec" stroke="#2f7d4f" stroke-width="2"/>
  <text x="336" y="59" text-anchor="middle" font-size="16" font-weight="800" fill="#1f6b40">07:00 — 21:00 · :00/:30 · ≤ 240 min</text>
  <rect x="540" y="38" width="116" height="32" rx="5" fill="#fde2e0" stroke="#c0392b" stroke-width="1.5"/>
  <text x="598" y="59" text-anchor="middle" font-size="16" font-weight="700" fill="#a52a1d">&gt; 21:00</text>
  <text x="336" y="94" text-anchor="middle" font-size="16" fill="#555">BAD_RANGE · NOT_30_MIN_GRID · OUTSIDE_OPENING_HOURS · TOO_LONG</text>

  <rect x="686" y="4" width="422" height="102" rx="10" fill="#eef4fa" stroke="#336791" stroke-width="2"/>
  <text x="702" y="27" font-size="17" font-weight="800" fill="#245077">Booking horizon (now passed in)</text>
  <rect x="700" y="38" width="84" height="32" rx="5" fill="#fde2e0" stroke="#c0392b" stroke-width="1.5"/>
  <text x="742" y="59" text-anchor="middle" font-size="16" font-weight="700" fill="#a52a1d">≤ now</text>
  <rect x="790" y="38" width="192" height="32" rx="5" fill="#e6f5ec" stroke="#2f7d4f" stroke-width="2"/>
  <text x="886" y="59" text-anchor="middle" font-size="16" font-weight="800" fill="#1f6b40">now &lt; start ≤ +14d</text>
  <rect x="988" y="38" width="110" height="32" rx="5" fill="#fde2e0" stroke="#c0392b" stroke-width="1.5"/>
  <text x="1043" y="59" text-anchor="middle" font-size="16" font-weight="700" fill="#a52a1d">&gt; +14 days</text>
  <text x="897" y="94" text-anchor="middle" font-size="16" fill="#555">IN_THE_PAST  ·  TOO_FAR_AHEAD</text>
</svg>`;

/* ── SVG 3: Booking entity state machine (Slide 8) ── */
const stateMachineSvg = () => `<svg viewBox="0 0 1110 218" width="1110" height="218" font-family="Arial">
  <defs>
    <marker id="smA" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto">
      <path d="M0,0 L10,5 L0,10 z" fill="#404040"/>
    </marker>
    <marker id="smG" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto">
      <path d="M0,0 L10,5 L0,10 z" fill="#2f7d4f"/>
    </marker>
    <marker id="smR" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto">
      <path d="M0,0 L10,5 L0,10 z" fill="#c0392b"/>
    </marker>
  </defs>

  <rect x="4" y="70" width="184" height="74" rx="12" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <text x="96" y="102" text-anchor="middle" font-size="19" font-weight="800" fill="#245077">new Booking</text>
  <text x="96" y="128" text-anchor="middle" font-size="16" fill="#555">requiresApproval?</text>

  <path d="M188,92 L252,52" stroke="#404040" stroke-width="2.5" marker-end="url(#smA)"/>
  <text x="206" y="64" font-size="16" font-weight="700" fill="#b85a2b">yes</text>
  <path d="M188,122 L252,162" stroke="#2f7d4f" stroke-width="2.5" marker-end="url(#smG)"/>
  <text x="208" y="164" font-size="16" font-weight="700" fill="#1f6b40">no</text>

  <rect x="258" y="16" width="186" height="64" rx="12" fill="#fff7ef" stroke="#e08a1e" stroke-width="3"/>
  <text x="351" y="55" text-anchor="middle" font-size="21" font-weight="800" fill="#b85a2b">PENDING</text>

  <rect x="258" y="136" width="186" height="64" rx="12" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="3"/>
  <text x="351" y="175" text-anchor="middle" font-size="21" font-weight="800" fill="#1f6b40">CONFIRMED</text>

  <line x1="351" y1="80" x2="351" y2="132" stroke="#2f7d4f" stroke-width="3" marker-end="url(#smG)"/>
  <text x="364" y="113" font-size="17" font-weight="700" fill="#1f6b40">duyet()</text>

  <rect x="606" y="16" width="186" height="64" rx="12" fill="#fdf0ee" stroke="#c0392b" stroke-width="3"/>
  <text x="699" y="55" text-anchor="middle" font-size="21" font-weight="800" fill="#a52a1d">REJECTED</text>

  <rect x="606" y="136" width="186" height="64" rx="12" fill="#f4f5f7" stroke="#5a6570" stroke-width="3"/>
  <text x="699" y="175" text-anchor="middle" font-size="21" font-weight="800" fill="#404040">CANCELLED</text>

  <line x1="444" y1="48" x2="600" y2="48" stroke="#c0392b" stroke-width="3" marker-end="url(#smR)"/>
  <text x="522" y="38" text-anchor="middle" font-size="17" font-weight="700" fill="#a52a1d">tuChoi(lyDo)</text>

  <path d="M444,68 L601,148" stroke="#404040" stroke-width="2.5" marker-end="url(#smA)"/>
  <text x="542" y="106" font-size="17" font-weight="700" fill="#404040">huy()</text>

  <line x1="444" y1="168" x2="600" y2="168" stroke="#404040" stroke-width="2.5" marker-end="url(#smA)"/>
  <text x="522" y="192" text-anchor="middle" font-size="17" font-weight="700" fill="#404040">huy()</text>

  <rect x="824" y="16" width="282" height="184" rx="12" fill="#fdf0ee" stroke="#c0392b" stroke-width="2.5" stroke-dasharray="7 5"/>
  <text x="965" y="48" text-anchor="middle" font-size="19" font-weight="800" fill="#a52a1d">Wrong transition?</text>
  <text x="965" y="82" text-anchor="middle" font-size="17" fill="#404040">Reject a CONFIRMED slot</text>
  <text x="965" y="108" text-anchor="middle" font-size="17" fill="#404040">or cancel a REJECTED one</text>
  <rect x="848" y="124" width="234" height="34" rx="7" fill="#c0392b"/>
  <text x="965" y="147" text-anchor="middle" font-size="17" font-weight="800" fill="#fff">409 BAD_TRANSITION</text>
  <text x="965" y="184" text-anchor="middle" font-size="16" fill="#666">Never a silent overwrite</text>
</svg>`;

/* ── SVG 4: Half-open [) overlap diagram on IOT-01 (Slide 13) ── */
const overlapSvg = () => `<svg viewBox="0 0 1110 188" width="1110" height="188" font-family="Arial">
  <text x="210" y="22" text-anchor="middle" font-size="17" font-weight="800" fill="#404040">09:00</text>
  <text x="410" y="22" text-anchor="middle" font-size="17" font-weight="800" fill="#404040">10:00</text>
  <text x="610" y="22" text-anchor="middle" font-size="17" font-weight="800" fill="#404040">11:00</text>
  <text x="810" y="22" text-anchor="middle" font-size="17" font-weight="800" fill="#404040">12:00</text>

  <line x1="210" y1="30" x2="210" y2="180" stroke="#d5dde6" stroke-width="2" stroke-dasharray="5 4"/>
  <line x1="410" y1="30" x2="410" y2="180" stroke="#d5dde6" stroke-width="2" stroke-dasharray="5 4"/>
  <line x1="610" y1="30" x2="610" y2="180" stroke="#d5dde6" stroke-width="2" stroke-dasharray="5 4"/>
  <line x1="810" y1="30" x2="810" y2="180" stroke="#d5dde6" stroke-width="2" stroke-dasharray="5 4"/>

  <text x="10" y="64" font-size="18" font-weight="800" fill="#245077">An · IOT-01</text>
  <rect x="210" y="38" width="400" height="38" rx="7" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <circle cx="210" cy="57" r="6" fill="#336791"/>
  <circle cx="610" cy="57" r="6" fill="#fff" stroke="#336791" stroke-width="2.5"/>
  <text x="410" y="63" text-anchor="middle" font-size="17" font-weight="800" fill="#245077">[09:00, 11:00)  id=1</text>
  <text x="832" y="63" font-size="17" font-weight="800" fill="#1f6b40">201 CONFIRMED</text>

  <text x="10" y="114" font-size="18" font-weight="800" fill="#a52a1d">Binh · try 1</text>
  <rect x="410" y="88" width="400" height="38" rx="7" fill="#fdf0ee" stroke="#c0392b" stroke-width="2.5"/>
  <rect x="410" y="88" width="200" height="38" rx="5" fill="#c0392b" opacity=".22"/>
  <text x="510" y="113" text-anchor="middle" font-size="16" font-weight="800" fill="#a52a1d">OVERLAP</text>
  <text x="710" y="113" text-anchor="middle" font-size="17" fill="#a52a1d">[10:00, 12:00)</text>
  <text x="832" y="113" font-size="17" font-weight="800" fill="#c0392b">23P01 → 409 SLOT_TAKEN</text>

  <text x="10" y="164" font-size="18" font-weight="800" fill="#1f6b40">Binh · try 2</text>
  <rect x="610" y="138" width="200" height="38" rx="7" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <circle cx="610" cy="157" r="6" fill="#2f7d4f"/>
  <circle cx="810" cy="157" r="6" fill="#fff" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="710" y="163" text-anchor="middle" font-size="17" font-weight="800" fill="#1f6b40">[11:00, 12:00)</text>
  <text x="832" y="163" font-size="17" font-weight="800" fill="#1f6b40">201 Created — half-open [)</text>
</svg>`;

/* ── SVG 5: After-commit async event flow (Slide 17) ── */
const eventFlowSvg = () => `<svg viewBox="0 0 1110 158" width="1110" height="158" font-family="Arial">
  <defs>
    <marker id="evA" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto">
      <path d="M0,0 L10,5 L0,10 z" fill="#b85a2b"/>
    </marker>
    <marker id="evG" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto">
      <path d="M0,0 L10,5 L0,10 z" fill="#2f7d4f"/>
    </marker>
  </defs>

  <rect x="2" y="8" width="1106" height="60" rx="10" fill="#eef4fa" stroke="#336791" stroke-width="2"/>
  <text x="16" y="34" font-size="17" font-weight="800" fill="#245077">HTTP Thread</text>
  <text x="16" y="56" font-size="16" fill="#555">Tx 1 (booking)</text>

  <rect x="172" y="17" width="184" height="42" rx="8" fill="#fff" stroke="#336791" stroke-width="2"/>
  <text x="264" y="44" text-anchor="middle" font-size="17" font-weight="700" fill="#245077">saveAndFlush()</text>
  <line x1="356" y1="38" x2="390" y2="38" stroke="#b85a2b" stroke-width="2.5" marker-end="url(#evA)"/>

  <rect x="394" y="17" width="252" height="42" rx="8" fill="#fff7ef" stroke="#e08a1e" stroke-width="2"/>
  <text x="520" y="44" text-anchor="middle" font-size="17" font-weight="700" fill="#b85a2b">INSERT event_publication</text>

  <line x1="666" y1="4" x2="666" y2="154" stroke="#c0392b" stroke-width="3" stroke-dasharray="7 5"/>
  <rect x="612" y="69" width="108" height="22" rx="5" fill="#c0392b"/>
  <text x="666" y="85" text-anchor="middle" font-size="16" font-weight="800" fill="#fff">COMMIT</text>

  <line x1="646" y1="38" x2="684" y2="38" stroke="#2f7d4f" stroke-width="2.5" marker-end="url(#evG)"/>
  <rect x="688" y="17" width="202" height="42" rx="8" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2"/>
  <text x="789" y="44" text-anchor="middle" font-size="17" font-weight="800" fill="#1f6b40">HTTP 201 fast!</text>
  <text x="904" y="44" font-size="16" font-weight="700" fill="#a52a1d">Rollback → 0 emails</text>

  <rect x="2" y="92" width="1106" height="60" rx="10" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2"/>
  <text x="16" y="118" font-size="17" font-weight="800" fill="#1f6b40">Async Thread</text>
  <text x="16" y="140" font-size="16" fill="#555">Tx 2 (new tx)</text>

  <text x="172" y="118" font-size="17" font-weight="800" fill="#1f6b40">@ApplicationModuleListener (3-in-1)</text>
  <text x="172" y="141" font-size="16" fill="#404040">After commit · @Async · REQUIRES_NEW</text>

  <path d="M520,59 L520,80 L682,122" fill="none" stroke="#2f7d4f" stroke-width="2.5" marker-end="url(#evG)"/>
  <rect x="686" y="101" width="244" height="42" rx="8" fill="#fff" stroke="#2f7d4f" stroke-width="2"/>
  <text x="808" y="128" text-anchor="middle" font-size="16" font-weight="700" fill="#1f6b40">ON CONFLICT DO NOTHING</text>
  <line x1="930" y1="122" x2="950" y2="122" stroke="#2f7d4f" stroke-width="2.5" marker-end="url(#evG)"/>
  <rect x="954" y="101" width="146" height="42" rx="8" fill="#fff7ef" stroke="#e08a1e" stroke-width="2"/>
  <text x="1027" y="128" text-anchor="middle" font-size="16" font-weight="800" fill="#b85a2b">Mark complete</text>
</svg>`;

/* ── SVG 6: Starbucks 2015 TOCTOU race condition (Slide 18) ── */
const raceSvg = () => `<svg viewBox="0 0 1110 212" width="1110" height="212" font-family="Arial">
  <defs>
    <marker id="rcA" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto">
      <path d="M0,0 L10,5 L0,10 z" fill="#404040"/>
    </marker>
    <marker id="rcR" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto">
      <path d="M0,0 L10,5 L0,10 z" fill="#c0392b"/>
    </marker>
  </defs>

  <rect x="190" y="6" width="356" height="172" rx="10" fill="#c0392b" opacity=".09" stroke="#c0392b" stroke-width="2" stroke-dasharray="6 5"/>
  <text x="368" y="28" text-anchor="middle" font-size="16" font-weight="800" fill="#a52a1d">RACE WINDOW — both pass check!</text>

  <text x="12" y="74" font-size="18" font-weight="800" fill="#245077">Request A</text>
  <rect x="204" y="42" width="236" height="48" rx="9" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <text x="322" y="72" text-anchor="middle" font-size="17" font-weight="700" fill="#245077">SELECT check → OK!</text>
  <line x1="440" y1="66" x2="564" y2="66" stroke="#404040" stroke-width="2.5" marker-end="url(#rcA)"/>
  <rect x="570" y="42" width="218" height="48" rx="9" fill="#fff7ef" stroke="#e08a1e" stroke-width="2.5"/>
  <text x="679" y="72" text-anchor="middle" font-size="17" font-weight="700" fill="#b85a2b">UPDATE / INSERT #1</text>

  <text x="12" y="146" font-size="18" font-weight="800" fill="#a52a1d">Request B</text>
  <rect x="288" y="114" width="242" height="48" rx="9" fill="#fdf0ee" stroke="#c0392b" stroke-width="2.5"/>
  <text x="409" y="144" text-anchor="middle" font-size="17" font-weight="700" fill="#a52a1d">SELECT check → OK!</text>
  <line x1="530" y1="138" x2="594" y2="138" stroke="#c0392b" stroke-width="2.5" marker-end="url(#rcR)"/>
  <rect x="600" y="114" width="218" height="48" rx="9" fill="#fdf0ee" stroke="#c0392b" stroke-width="2.5"/>
  <text x="709" y="144" text-anchor="middle" font-size="17" font-weight="800" fill="#c0392b">UPDATE / INSERT #2!</text>

  <rect x="838" y="18" width="268" height="156" rx="12" fill="#fdf0ee" stroke="#c0392b" stroke-width="2.5"/>
  <text x="972" y="48" text-anchor="middle" font-size="18" font-weight="800" fill="#a52a1d">Without DB guards:</text>
  <text x="856" y="82" font-size="17" fill="#404040">• Free Starbucks balance</text>
  <text x="856" y="112" font-size="17" fill="#404040">• 2 students in 1 lab slot</text>
  <text x="856" y="142" font-size="17" fill="#404040">• Quota beaten via 2 tabs</text>

  <text x="555" y="202" text-anchor="middle" font-size="17" font-weight="700" fill="#404040">App-level "check, then write" always loses under parallel load — enforce invariants in PostgreSQL.</text>
</svg>`;

export const slides = lamDeck({ chuong: 'Chapter 18 — Capstone', bai: '18.2' }, [
  /* ── 1. Cover ── */
  {
    cover: true,
    t: 'Building the API:<br>rules, roles, one error format',
    sub: 'From 18.1 design to running code — booking rules,<br>four guards, ownership, RFC 9457 &amp; async notifications.',
  },

  /* ── 2. Learning goals (icards + box) ── */
  {
    t: 'What you will build in this lesson',
    body: icards([
      [icShield, 'Identity &amp; JWT', `Read the caller via ${c('NguoiDung')}; stop mass assignment in ${c('DangKy')}.`],
      [icList, 'One list format', `Uniform paging envelope + allow-list sorting (${c('422 BAD_SORT')}).`],
      [icClock, 'Rules &amp; states', `Pure-Java ${c('QuyTacDat')} + ${c('Booking')} state machine (${c('409 BAD_TRANSITION')}).`],
      [icLock, 'Four service guards', `Per-user advisory lock, ${c('Idempotency-Key')}, rules, DB ${c('23P01')} exclusion.`],
      [icUsers, 'Roles &amp; ownership', `${c('401/403/404')} IDOR shield, ${c('@Version')} approval, 2-hour cancel window.`],
      [icBell, 'Errors &amp; events', `One RFC 9457 ${c('ProblemDetail')} shape + after-commit async notifications.`],
    ], 3, { fs: 18 }) +
    box('Verified on a real running stack',
      `Every response in this lesson came from <b>Spring Boot 4.1.2</b> · <b>Hibernate 7.4.13</b> · <b>Spring Modulith 2.1.3</b> · <b>PostgreSQL 16.16</b> with fixed clock ${c('LABFLOW_NOW=2026-11-25T08:00')}.`, 'lam'),
  },

  /* ── 3. Everyday picture first (SVG 1) ── */
  {
    t: 'Everyday picture first: the badminton court desk',
    body: courtSvg() +
      `<p style="font-size:21px;margin:0">Think of a sports-centre counter: check your student card, enforce slot limits, allow only one name per line, show your existing line on repeat, require a manager's signature for the big hall, and text you after you walk away.</p>` +
      box('Why start here?', 'Every safeguard in the LabFlow booking API maps 1-to-1 to a concrete rule you already understand from daily life.', 'xanh'),
  },

  /* ── 4. Identity public API & SecurityFilterChain (SVG flow + Java) ── */
  {
    t: 'Who is calling: identity’s public API',
    body: flow([
      { t: 'Bearer JWT', s: 'Authorization header', mau: '#e08a1e' },
      { t: 'Spring Security', s: 'verifies sig · exp · iss', mau: '#336791' },
      { t: 'NguoiDung.tu(jwt)', s: 'public identity record', mau: '#2f7d4f' },
      { t: 'Other modules', s: 'no accounts table access', mau: '#b85a2b' },
    ], { h: 108, fs: 21 }) +
    java(`public record NguoiDung(long id, String email, String role) {
    public static NguoiDung tu(Jwt jwt) {
        List<String> roles = jwt.getClaimAsStringList("roles");
        return new NguoiDung(
            ((Number) jwt.getClaim("uid")).longValue(), jwt.getSubject(), roles.getFirst());
    }
    public boolean laQuanLy() { return role.equals("MANAGER") || role.equals("ADMIN"); }
}`, { sm: true, hl: [1, 7] }) +
    two(
      box('SecurityFilterChain (stateless)', `CORS on · CSRF disabled (Bearer header, no session cookie) · ${c('STATELESS')} · ${c('oauth2ResourceServer().jwt(...)')}.`, 'lam'),
      box('PermitAll vs Authenticated', `Open: ${c('/api/v1/auth/**')}, ${c('/error')}, ${c('GET /api/v1/labs*')}, Swagger, ${c('/actuator/health/**')}. Everything else: <b>authenticated</b>.`, 'xanh'),
    ),
  },

  /* ── 5. Registration, mass assignment & JWT output ── */
  {
    t: 'Mass assignment shield &amp; real JWT output',
    body: java(`/** BR-01: school email. No role field ⇒ sending "role":"MANAGER" changes nothing. */
record DangKy(
    @NotBlank @Email @Pattern(regexp = ".+@fpt\\\\.edu\\\\.vn$",
        message = "phải là email @fpt.edu.vn") String email,
    @NotBlank @Size(max = 100) String fullName,
    @NotBlank @Size(min = 10, max = 72,
        message = "mật khẩu dài 10–72 ký tự") String password) { }`, { sm: true, hl: [2] }) +
    term(`$ curl -s -w '\\n%{http_code}\\n' … -d '{"email":"an.nguyen@fpt.edu.vn",…}' …/auth/register
{"id":2,"email":"an.nguyen@fpt.edu.vn","fullName":"Nguyễn An","role":"STUDENT"}
201
$ curl -s … -d '{"email":"an@gmail.com","password":"x","role":"MANAGER"}' …/auth/register
{"status":400,"code":"VALIDATION","fields":{"email":"phải là email @fpt.edu.vn","password":"…"}}
$ echo "$AN" | cut -d. -f2 | base64 -d 2>/dev/null | jq -c .
{"iss":"labflow","sub":"an.nguyen@fpt.edu.vn","uid":2,"exp":1795570200,"roles":["STUDENT"]}
$ curl -s … -d '{"email":"an.nguyen@fpt.edu.vn","password":"sai-mat-khau-roi"}' …/auth/login
{"status":401,"code":"BAD_CREDENTIALS","detail":"sai email hoặc mật khẩu"}`, { sm: true, hl: [2, 7] }) +
    box('JWT payload is base64, not encrypted', `Anyone can read ${c('uid')} and ${c('roles')} from the middle segment — signing only prevents tampering. Never put private secrets inside a JWT.`, 'do2'),
  },

  /* ── 6. One list format & allow-list sorting ── */
  {
    t: 'One list format &amp; allow-list sorting',
    body: term(`$ curl -s "$API/api/v1/labs?size=2&sort=capacity,desc" | jq -c .
{"items":[{"id":3,"code":"AI-03","name":"Lab AI","capacity":40,"status":"ACTIVE",
  "requiresApproval":true},{"id":2,"code":"NET-02","name":"Lab Mạng","capacity":30,
  "status":"ACTIVE","requiresApproval":false}],"page":0,"size":2,"totalItems":4,"totalPages":2}

$ curl -s "$API/api/v1/labs?sort=password" | jq -c '{status,code,detail}'
{"status":422,"code":"BAD_SORT","detail":"chỉ sắp xếp theo [name, capacity, code]"}`, { sm: true, hl: [4, 7] }) +
    two(
      bang(['Field', 'Role in the common envelope'], [
        [c('items'), 'Array of page rows — same key on every list endpoint'],
        [`${c('page')} / ${c('size')}`, '0-based page index and requested page size'],
        [`${c('totalItems')} / ${c('totalPages')}`, 'Totals so the frontend builds <b>one</b> reusable table'],
      ], { crit: true, co: 18 }),
      box('Allow-list sorting (Lesson 10.3)', `A column name from the URL <b>never</b> enters SQL as raw text. Only ${c('[name, capacity, code]')} are allowed; anything else returns <b>422 BAD_SORT</b>.`, 'xanh'),
      'r64',
    ),
  },

  /* ── 7. Pure-Java time rules (QuyTacDat + SVG 2) ── */
  {
    t: 'Booking rules in plain Java: QuyTacDat',
    body: java(`final class QuyTacDat {
    static final LocalTime MO = LocalTime.of(7, 0), DONG = LocalTime.of(21, 0);
    static Optional<String> loi(LocalDateTime start, LocalDateTime end, LocalDateTime now) {
        if (!end.isAfter(start)) return Optional.of("BAD_RANGE");
        if (start.getMinute() % 30 != 0 || end.getMinute() % 30 != 0
            || start.getSecond() != 0 || end.getSecond() != 0) return Optional.of("NOT_30_MIN_GRID");
        if (!start.toLocalDate().equals(end.toLocalDate()) || start.toLocalTime().isBefore(MO)
            || end.toLocalTime().isAfter(DONG)) return Optional.of("OUTSIDE_OPENING_HOURS");
        if (Duration.between(start, end).toMinutes() > 240) return Optional.of("TOO_LONG");
        if (!start.isAfter(now)) return Optional.of("IN_THE_PAST");
        if (start.isAfter(now.plusDays(14))) return Optional.of("TOO_FAR_AHEAD");
        return Optional.empty();
    } }`, { sm: true, hl: [3] }) +
    timeRuleSvg() +
    box('Why pure Java?', `No Spring, no database, and ${c('now')} is passed as a parameter ⇒ unit-testable in milliseconds (Lesson 18.3) and readable at a glance.`, 'xanh'),
  },

  /* ── 8. Entity state machine (SVG 3 + Java) ── */
  {
    t: 'Booking entity &amp; state machine',
    body: stateMachineSvg() +
      two(
        java(`void duyet() { chiKhi(Status.PENDING, "duyệt");
    status = Status.CONFIRMED; }
void tuChoi(String lyDo) {
    chiKhi(Status.PENDING, "từ chối");
    status = Status.REJECTED; rejectReason = lyDo; }
void huy() {
    if (status != Status.PENDING
        && status != Status.CONFIRMED)
      throw LoiNghiepVu.xungDot("BAD_TRANSITION", "…");
    status = Status.CANCELLED; }`, { sm: true, hl: [9] }),
        cot(
          box('Module boundary', `${c('labId')} and ${c('ownerId')} are plain ${c('long')} IDs — no cross-module ${c('@ManyToOne')}.`, 'lam'),
          box('Optimistic lock', `${c('@Version private int version')} protects manager decisions from stale overwrites.`, ''),
        ),
        'r64',
      ),
  },

  /* ── 9. Four guards in deliberate order (SVG layers) ── */
  {
    t: 'The service: four guards in a deliberate order',
    body: layers([
      { t: '1. Advisory lock', s: 'pg_advisory_xact_lock(ownerId)', mau: '#336791', ben: 'Queues same user; others never wait' },
      { t: '2. Idempotency-Key', s: 'findByOwnerIdAndIdempotencyKey', mau: '#2f7d4f', ben: 'Replay returns existing row (200)' },
      { t: '3. Domain rules', s: 'lab status · QuyTacDat · 6h/wk', mau: '#e08a1e', ben: 'Bad lab / slot / quota → 404 or 422' },
      { t: '4. saveAndFlush + event', s: 'INSERT now · publishEvent', mau: '#b85a2b', ben: '23P01 → 409 before event publishes' },
    ], { bh: 66, gap: 28, fs: 20, mui: ['then', 'if new key', 'if rules pass'] }) +
    box('Why saveAndFlush(), not save()?', `Flushing inside ${c('@Transactional')} sends the SQL ${c('INSERT')} immediately so PostgreSQL’s exclusion constraint (${c('23P01')}) surfaces as <b>409</b> before any event is published.`, 'lam'),
  },

  /* ── 10. Inside BookingService.dat() ── */
  {
    t: 'Inside BookingService.dat()',
    body: java(`@Transactional
KetQua dat(NguoiDung u, YeuCauDat r, String idemKey) {
    db.sql("select pg_advisory_xact_lock(?)").param(u.id()).query().listOfRows();
    var cu = bookings.findByOwnerIdAndIdempotencyKey(u.id(), idemKey);
    if (cu.isPresent()) return new KetQua(view(cu.get(), …), true);
    LabInfo lab = catalog.timTheoMa(r.labCode()).orElseThrow(…);
    if (!lab.datDuoc()) throw LoiNghiepVu.quyTac("LAB_UNAVAILABLE", …);
    QuyTacDat.loi(r.startAt(), r.endAt(), LocalDateTime.now(clock))
        .ifPresent(code -> { throw LoiNghiepVu.quyTac(code, …); });
    if (!u.laQuanLy() && da + them > HAN_MUC_PHUT_TUAN)
        throw LoiNghiepVu.quyTac("QUOTA_EXCEEDED", "vượt hạn mức 6 giờ/tuần …");
    Booking b = bookings.saveAndFlush(new Booking(lab.id(), u.id(), …, idemKey, …));
    events.publishEvent(new BookingCreated(b.getId(), u.id(), lab.code(), …));
    return new KetQua(view(b, Map.of(lab.id(), lab)), false); }`, { sm: true, hl: [3, 4, 12, 13] }) +
    two(
      box('Same user → queued', `${c('pg_advisory_xact_lock(ownerId)')} stops one student with two browser tabs from racing the 6-hour weekly quota or idempotency check.`, 'xanh'),
      box('Different users → parallel', `Two students booking at once never block each other on this lock — PostgreSQL’s exclusion constraint handles room overlaps.`, 'lam'),
    ),
  },

  /* ── 11. Mandatory Idempotency-Key & replay output ── */
  {
    t: 'Double-click guard: mandatory Idempotency-Key',
    body: java(`@PostMapping
ResponseEntity<BookingView> dat(@AuthenticationPrincipal Jwt jwt,
    @RequestHeader("Idempotency-Key") @Size(min = 8, max = 64,
        message = "dài 8–64 ký tự") String key, @Valid @RequestBody DatRequest r) {
    var kq = service.dat(NguoiDung.tu(jwt), new YeuCauDat(…), key);
    if (kq.lapLai()) return ResponseEntity.ok().header("Idempotent-Replayed", "true").body(kq.view());
    return ResponseEntity.created(URI.create("/api/v1/bookings/" + kq.view().id())).body(kq.view());
}`, { sm: true, hl: [3, 6] }) +
    term(`$ curl -s -i -H "Authorization: Bearer $AN" -H 'Idempotency-Key: an-iot-2611-0900' …/bookings
HTTP/1.1 201
Location: /api/v1/bookings/1
{"id":1,"labCode":"IOT-01","startAt":"2026-11-26T09:00:00","status":"CONFIRMED","version":0}
$ curl -s -i -H "Authorization: Bearer $AN" -H 'Idempotency-Key: an-iot-2611-0900' …/bookings
HTTP/1.1 200
Idempotent-Replayed: true
{"id":1,"labCode":"IOT-01","startAt":"2026-11-26T09:00:00","status":"CONFIRMED","version":0}`, { sm: true, hl: [2, 6, 7] }) +
    box('Honest replay', `Same key on slow Wi-Fi ⇒ <b>200 OK</b> + ${c('Idempotent-Replayed: true')} with the exact same booking ${c('id: 1')}.`, 'xanh'),
  },

  /* ── 12. One error format: RFC 9457 ProblemDetail ── */
  {
    t: 'One error format for every failure: RFC 9457',
    body: term(`$ curl -s … -d '{"labCode":"IOT-01",…}' $API/api/v1/bookings | jq -c '{status,code,detail}'
{"status":400,"code":"BAD_REQUEST","detail":"Required header 'Idempotency-Key' is not present."}
$ curl -s … -H 'Idempotency-Key: abc' … $API/api/v1/bookings | jq -c '{status,code,fields}'
{"status":400,"code":"VALIDATION","fields":{"Idempotency-Key":"dài 8–64 ký tự"}}
$ curl -s … -H 'Idempotency-Key: an-thieu-truong' -d '{"labCode":"IOT-01"}' …/bookings
{"status":400,"code":"VALIDATION","fields":{"endAt":"must not be null","purpose":"…","startAt":"…"}}`, { sm: true, hl: [2, 4, 6] }) +
    two(
      bang(['ProblemDetail field', 'Purpose'], [
        [`${c('type')} · ${c('title')} · ${c('status')}`, 'Standard RFC 9457 URI, reason, HTTP status'],
        [`${c('detail')} · ${c('instance')}`, 'Human-readable message + endpoint path'],
        [`${c('code')} (custom)`, `Stable machine code (${c('VALIDATION')}, ${c('SLOT_TAKEN')}…)`],
        [`${c('fields')} (optional)`, 'Map of field → message so forms highlight inputs'],
      ], { crit: true, co: 18 }),
      box('Never leak internals', `Three distinct 400s — and every 401/403/404/409/422 — share this <b>exact JSON contract</b>. Stack traces and SQL never leave the server.`, 'lam'),
      'r64',
    ),
  },

  /* ── 13. Database says no: half-open [) overlap & 23P01 (SVG 4 + term) ── */
  {
    t: 'The database says no — and the API says it politely',
    body: overlapSvg() +
      term(`$ curl -s -H "Authorization: Bearer $BINH" … "startAt":"2026-11-26T10:00","endAt":"…12:00" …
{"detail":"khung giờ này vừa có người đặt, hãy chọn giờ khác","instance":"/api/v1/bookings",
 "status":409,"title":"Conflict","type":"https://labflow.vn/errors/slot-taken","code":"SLOT_TAKEN"}
$ curl -s -o /dev/null -w '%{http_code}\\n' … "startAt":"2026-11-26T11:00","endAt":"…12:00" …
201
$ curl -s … "startAt":"2026-11-27T07:15","endAt":"2026-11-27T08:00" … | jq -c '{status,code}'
{"status":422,"code":"NOT_30_MIN_GRID"}
$ curl -s … "startAt":"2026-12-10T09:00","endAt":"2026-12-10T10:00" … | jq -c '{status,code}'
{"status":422,"code":"TOO_FAR_AHEAD"}`, { sm: true, hl: [3, 5, 7, 9] }),
  },

  /* ── 14. Measured trap: Hibernate 7.4 & SQLState 23P01 (vsd + Java) ── */
  {
    t: 'Measured trap: Hibernate 7.4 &amp; EXCLUDE constraints',
    body: vsd(
      `<p style="font-size:19px;margin:0">Compare ${c('getConstraintName()')} to ${c('"bookings_khong_trung"')}</p>
       <p style="font-size:18px;margin:6px 0 0"><b>Hibernate 7.4.13 returns ${c('null')}</b> for PostgreSQL ${c('EXCLUDE')} constraints ⇒ API returned generic ${c('409 CONFLICT')} instead of ${c('SLOT_TAKEN')}, breaking the UI message.</p>`,
      `<p style="font-size:19px;margin:0">Walk the cause chain for standard <b>SQLState ${c('"23P01"')}</b></p>
       <p style="font-size:18px;margin:6px 0 0">Relies on PostgreSQL’s standard ${c('exclusion_violation')} code — independent of Hibernate parsing or locale text.</p>`,
      '✗ Wrong: constraint name', '✓ Right: SQLState 23P01',
    ) +
    java(`@ExceptionHandler(DataIntegrityViolationException.class)
ProblemDetail rangBuoc(DataIntegrityViolationException e) {
    for (Throwable t = e; t != null; t = t.getCause())
        if (t instanceof SQLException q && "23P01".equals(q.getSQLState()))
            return pd(HttpStatus.CONFLICT, "SLOT_TAKEN", "khung giờ này vừa có người đặt, …");
    return pd(HttpStatus.CONFLICT, "CONFLICT", "dữ liệu xung đột với bản ghi đã có");
}`, { sm: true, hl: [4, 5] }) +
    box('Testing lesson', `Always assert the <b>machine error ${c('code')}</b> (${c('SLOT_TAKEN')}), not only the HTTP status (${c('409')}).`, 'do2'),
  },

  /* ── 15. Roles, ownership & IDOR (bang + term + Java) ── */
  {
    t: 'Roles, ownership &amp; IDOR: 401 vs 403 vs 404',
    body: bang(['Status', 'Meaning', 'LabFlow example'], [
      ['<b>401</b>', 'No valid identity (missing/bad JWT or credentials)', `Wrong password → ${c('BAD_CREDENTIALS')}`],
      ['<b>403</b>', 'Identity known, role missing', `Student calls ${c('/approve')} (${c("@PreAuthorize(\"hasRole('MANAGER')\")")})`],
      ['<b>404</b>', 'Missing <b>or</b> owned by someone else (anti-IDOR)', `Bình requests An’s #4 or missing #999 → identical ${c('NOT_FOUND')}`],
    ], { crit: true, co: 18 }) +
    term(`$ curl -s -o /dev/null -w '%{http_code}\\n' -H "Authorization: Bearer $AN" … /bookings/4/approve
403
$ curl -s -H "Authorization: Bearer $BINH" $API/api/v1/bookings/4   | jq -c '{status,code,detail}'
{"status":404,"code":"NOT_FOUND","detail":"không tìm thấy lượt đặt 4"}
$ curl -s -H "Authorization: Bearer $BINH" $API/api/v1/bookings/999 | jq -c '{status,code,detail}'
{"status":404,"code":"NOT_FOUND","detail":"không tìm thấy lượt đặt 999"}`, { sm: true, hl: [2, 4, 6] }) +
    java(`@Transactional(readOnly = true)
Page<BookingView> cuaToi(NguoiDung u, Pageable p) {
    Page<Booking> trang = bookings.findByOwnerId(u.id(), p);
    Map<Long, LabInfo> labs = catalog.theoIds(trang.map(Booking::getLabId).toSet()); // 1 batch query
    return trang.map(b -> view(b, labs));
}`, { sm: true, hl: [4] }),
  },

  /* ── 16. Manager decision (@Version) & cancel window ── */
  {
    t: 'Manager decisions (@Version) &amp; 2-hour cancel rule',
    body: java(`@Transactional BookingView quyetDinh(long id, int version, boolean dongY, String lyDo) {
    Booking b = bookings.findById(id).orElseThrow(…);
    if (b.getVersion() != version) throw LoiNghiepVu.xungDot("STALE", "…");
    if (dongY) b.duyet(); else b.tuChoi(lyDo);
    bookings.flush();
    events.publishEvent(new BookingDecided(b.getId(), b.getOwnerId(), lab.code(), …));
}
// BR-07 huy(u, id): findByIdAndOwnerId ⇒ 404 for non-owners;
// LocalDateTime.now(clock).plusHours(2).isAfter(b.getStartAt()) ⇒ 422 TOO_LATE_TO_CANCEL`, { sm: true, hl: [3, 4, 9] }) +
    term(`$ curl -s -H "… $QL" -d '{"version":0}' …/bookings/4/reject   | jq -c '{status,code,fields}'
{"status":400,"code":"VALIDATION","fields":{"reason":"từ chối phải có lý do"}}
$ curl -s -H "… $QL" -d '{"version":0}' …/bookings/4/approve  | jq -c '{id,status,version}'
{"id":4,"status":"CONFIRMED","version":1}
$ curl -s -H "… $QL" -d '{"version":0,"reason":"…"}' …/bookings/4/reject  # stale v0, then v1
{"status":409,"code":"STALE","detail":"bạn đang xem phiên bản 0, lượt đặt đã ở phiên bản 1"}
{"status":409,"code":"BAD_TRANSITION","detail":"chỉ từ chối được lượt PENDING, … CONFIRMED"}
$ curl -s -X POST -H "… $AN" …/bookings/5/cancel   # < 2h before start; then /bookings/1/cancel
{"status":422,"code":"TOO_LATE_TO_CANCEL","detail":"chỉ huỷ được trước giờ bắt đầu ít nhất 2 giờ"}
{"id":1,"status":"CANCELLED","version":1}`, { sm: true, hl: [4, 6, 7, 9] }),
  },

  /* ── 17. Notifications after commit & schedule privacy (SVG 5 + Java + term) ── */
  {
    t: 'Notifications: after commit, async &amp; idempotent',
    body: eventFlowSvg() +
      java(`@Component class ThongBao {
    @ApplicationModuleListener
    void khiDat(BookingCreated e) { … ghi(e.ownerId(), e.bookingId(), "CREATED_" + e.status(), msg); }
    private void ghi(long accountId, long bookingId, String kind, String msg) {
        int n = db.sql("insert into notifications (…) values (?,?,?,?) on conflict do nothing")….update();
        if (n == 1) log.info("[email giả] tới tài khoản {}: {}", accountId, msg);
    } }`, { sm: true, hl: [2, 5] }) +
      term(`$ curl -s -H "Authorization: Bearer $AN" $API/api/v1/notifications/mine | jq -r …
CREATED_CONFIRMED   Đã giữ phòng IOT-01 2026-11-26T09:00 → 11:00
$ curl -s -H "Authorization: Bearer $BINH" "$API/api/v1/bookings/schedule?lab=IOT-01&date=2026-11-26"
{"startAt":"2026-11-26T11:00:00","endAt":"2026-11-26T12:00:00","status":"CONFIRMED"}`, { sm: true, hl: [4] }) +
      cap('The schedule endpoint returns busy slots only — no student names, no booking IDs (US-6).'),
  },

  /* ── 18. Hacker corner: Starbucks 2015 (SVG 6 + two boxes) ── */
  {
    t: 'Hacker corner: Starbucks gift cards (2015)',
    body: raceSvg() +
      two(
        box('Real incident — May 2015', `<b>Egor Homakov</b> (sakurity.com) transferred balance between two Starbucks gift cards using parallel requests. Several requests passed the "enough balance?" check before any wrote — creating free money.`, 'do2'),
        box('How LabFlow closes every gap', `<b>1)</b> DB ${c('EXCLUDE')} constraint (${c('23P01')}) stops room overlaps · <b>2)</b> ${c('pg_advisory_xact_lock(ownerId)')} serialises per-user quota · <b>3)</b> ${c('Idempotency-Key')} makes retries safe · <b>4)</b> Attack it with <b>50 parallel requests</b> in Lesson 18.3.`, 'xanh'),
        'r46',
      ),
  },

  /* ── 19. Compared with Node.js & where business rules live (bang + icards) ── */
  {
    t: 'Compared with Node.js — &amp; where rules live',
    body: bang(['Concern', 'Spring Boot (LabFlow)', 'Node.js (Express)'], [
      ['Routing &amp; 400s', `Controllers + Bean Validation (${c('@Valid')})`, `Router per module + ${c('zod')} / ${c('express-validator')}`],
      ['DB overlap 23P01', `${c('@ExceptionHandler')} → ${c('409 SLOT_TAKEN')}`, `Error middleware mapping ${c("err.code === '23P01'")} (same DB rule!)`],
      ['Transactions', `Declarative ${c('@Transactional')} on service`, 'Pass DB client / transaction object manually'],
      ['After-commit events', `Built-in Modulith ${c('event_publication')}`, 'Build your own outbox table (Chapter 14)'],
    ], { crit: true, co: 19 }) +
    icards([
      [icDb, '1 · Database', `Concurrency invariants (${c('EXCLUDE')}, ${c('UNIQUE')}, ${c('CHECK')}, ${c('@Version')}).`],
      [icCode, '2 · Plain domain code', `Pure functions (${c('QuyTacDat')}) &amp; entity methods — fast unit tests.`],
      [icGlobe, '3 · Thin controllers', `Translate HTTP, headers &amp; status codes only — zero business logic.`],
    ], 3, { fs: 18 }),
  },

  /* ── 20. Practice exercises (60 min) + answers ── */
  {
    t: 'Practice (60 minutes): extend LabFlow',
    body: steps([
      `Add ${c('GET /api/v1/bookings/pending')} for managers: next 7 days of ${c('PENDING')} bookings, sorted by start time, in the common page format (students get <b>403</b>).`,
      `Send the same ${c('Idempotency-Key')} twice with a <b>different body</b> (another lab). What does the current code return — and how would you fix it?`,
      `Implement <b>no-show</b>: a ${c('CONFIRMED')} booking with no check-in 15 min after start becomes ${c('NO_SHOW')}. Which module publishes which event, and what changes in the migration?`,
    ]) +
    box('Solutions',
      `<b>1)</b> Repo ${c('findByStatusAndStartAtBetween(PENDING, now, now.plusDays(7), pageable)')} + ${c("@PreAuthorize(\"hasRole('MANAGER')\")")} + ${c('Trang.tu(...)')} + batch ${c('theoIds')}.<br>` +
      `<b>2)</b> Today it returns the <b>first</b> booking (200 replay) and ignores the new body. Stripe-style fix: store a <b>request body hash</b> next to the key and reject mismatches with <b>422</b>.<br>` +
      `<b>3)</b> <b>Booking</b> runs a scheduled job → sets ${c('NO_SHOW')}, publishes ${c('BookingNoShow')} (notification listens). Migration must update the ${c('CHECK')} on ${c('status')} and exclude ${c('NO_SHOW')} from the exclusion constraint ${c('WHERE')} so the slot frees up.`,
      'xanh'),
  },

  /* ── 21. Check yourself (interview questions) ── */
  {
    t: 'Check yourself',
    to: true,
    giua: true,
    body: `<ol>
  <li>How do you make ${c('POST /api/v1/bookings')} idempotent even under concurrent double-clicks?</li>
  <li>When should an API return <b>401</b> vs <b>403</b> vs <b>404</b> for someone else’s booking?</li>
  <li>Why publish domain events <b>after commit</b> — and why must the listener still be idempotent?</li>
</ol>` +
    box('Answers',
      `<b>1)</b> Client sends an ${c('Idempotency-Key')} per intent; server serialises per user (${c('pg_advisory_xact_lock')}), stores it with a unique constraint, and replays the saved booking.<br>` +
      `<b>2)</b> <b>401</b>: no valid identity · <b>403</b>: known user lacks role · <b>404</b>: someone else’s resource looks identical to a missing one so IDs cannot be enumerated (IDOR).<br>` +
      `<b>3)</b> Otherwise a rolled-back booking still sends an email; persisted ${c('event_publication')} gives at-least-once delivery after crashes, so ${c('ON CONFLICT DO NOTHING')} prevents duplicates.`,
      'xanh'),
  },

  /* ── 22. Summary & Key terms ── */
  {
    t: 'Summary &amp; key terms',
    body: `<ul style="font-size:21px">
  <li><b>Identity boundary:</b> modules read callers via ${c('NguoiDung')}; ${c('DangKy')} ignores any ${c('role')} field.</li>
  <li><b>Four booking guards:</b> per-user lock → idempotency → rules/quota → ${c('saveAndFlush')} (${c('23P01')} ⇒ ${c('409 SLOT_TAKEN')}).</li>
  <li><b>Roles &amp; state:</b> student approve ⇒ <b>403</b> · other’s booking ⇒ <b>404</b> · stale version ⇒ <b>409 STALE</b> · wrong transition ⇒ <b>409 BAD_TRANSITION</b>.</li>
  <li><b>One error format:</b> RFC 9457 ${c('ProblemDetail')} with stable ${c('code')} and per-field ${c('fields')}.</li>
  <li><b>Async notifications:</b> ${c('@ApplicationModuleListener')} + ${c('event_publication')} + ${c('ON CONFLICT DO NOTHING')}.</li>
</ul>` +
    `<div style="display:flex;flex-wrap:wrap;gap:8px;margin-top:4px">` +
      kw('Idempotency-Key', 'safe retries') +
      kw('pg_advisory_xact_lock', 'per-user queue') +
      kw('SQLState 23P01', 'exclusion_violation') +
      kw('ProblemDetail', 'RFC 9457') +
      kw('@ApplicationModuleListener', 'after-commit async') +
      kw('event_publication', 'crash recovery') +
    `</div>` +
    box('Next — Lesson 18.3', `Testing the capstone: unit-testing ${c('QuyTacDat')} in milliseconds, asserting machine error codes, and firing <b>50 parallel requests</b> at the live API.`, 'lam'),
  },
]);
