/**
 * sb-05-3 — Spring Boot · Chapter 5 · Lesson 5.3 "Custom and cross-field validators" (slide EN, kiểu FU).
 * Nguồn: ngu-canh/bai-web.html (V53App trên Spring Boot 4.1.2, Hibernate Validator 9.1.5.Final, PostgreSQL 16).
 */
import { lamDeck, java, js, term, bang, two, box, icards, iconSvg, layers, vsd, c } from './_sb-chung.mjs';

export const deck = {
  key: 'sb-05-3',
  code: 'SB 5.3',
  title: 'Custom and cross-field validators',
  sub: 'ConstraintValidator · class-level rules · DB race · EL injection',
};

/* SVG #0 (Slide 3): Everyday analogy — desk form check vs filing cabinet race. */
const deskVsCabinet = () => `<svg viewBox="0 0 1110 275" width="1110" height="275" font-family="Arial">
  <defs>
    <marker id="m0r" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#c0392b"/></marker>
  </defs>
  <!-- Left: desk check -->
  <rect x="10" y="10" width="520" height="255" rx="14" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="3"/>
  <text x="270" y="46" text-anchor="middle" font-size="23" font-weight="800" fill="#1f6b40">Desk check (form only)</text>
  <rect x="38" y="68" width="212" height="132" rx="10" fill="#fff" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="144" y="102" text-anchor="middle" font-size="18" font-weight="700" fill="#245077" font-family="Menlo,monospace">ID: SE180123</text>
  <text x="144" y="134" text-anchor="middle" font-size="18" font-weight="700" fill="#245077" font-family="Menlo,monospace">08:00 – 10:00</text>
  <line x1="60" y1="152" x2="228" y2="152" stroke="#d1e7d9" stroke-width="2"/>
  <text x="144" y="180" text-anchor="middle" font-size="16" font-weight="700" fill="#1f6b40">✓ Matches house rules</text>
  <text x="390" y="122" text-anchor="middle" font-size="46">🧑‍💼</text>
  <text x="390" y="160" text-anchor="middle" font-size="18" font-weight="700" fill="#262626">Reads the form alone</text>
  <text x="390" y="186" text-anchor="middle" font-size="16" fill="#555">no other clerk involved</text>
  <text x="270" y="242" text-anchor="middle" font-size="19" font-weight="800" fill="#1f6b40">→ Put in a ConstraintValidator</text>

  <!-- Right: filing cabinet race -->
  <rect x="570" y="10" width="530" height="255" rx="14" fill="#fdf0ee" stroke="#c0392b" stroke-width="3"/>
  <text x="835" y="46" text-anchor="middle" font-size="23" font-weight="800" fill="#a52a1d">Filing cabinet (shared state)</text>
  <text x="646" y="114" text-anchor="middle" font-size="40">🧑‍💼</text>
  <text x="646" y="146" text-anchor="middle" font-size="16" font-weight="700" fill="#262626">Clerk A</text>
  <text x="646" y="170" text-anchor="middle" font-size="16" font-weight="700" fill="#a52a1d">"empty!"</text>
  <line x1="696" y1="118" x2="762" y2="118" stroke="#c0392b" stroke-width="3" marker-end="url(#m0r)"/>

  <rect x="770" y="68" width="130" height="114" rx="10" fill="#fff" stroke="#c0392b" stroke-width="2.5"/>
  <rect x="782" y="80" width="106" height="40" rx="5" fill="#fdf0ee" stroke="#e3a59c" stroke-width="2"/>
  <text x="835" y="106" text-anchor="middle" font-size="16" font-weight="700" fill="#a52a1d">Emails</text>
  <rect x="782" y="130" width="106" height="40" rx="5" fill="#fdf0ee" stroke="#e3a59c" stroke-width="2"/>
  <text x="835" y="156" text-anchor="middle" font-size="16" fill="#555" font-family="Menlo,monospace">0 rows</text>

  <line x1="974" y1="118" x2="908" y2="118" stroke="#c0392b" stroke-width="3" marker-end="url(#m0r)"/>
  <text x="1024" y="114" text-anchor="middle" font-size="40">👩‍💼</text>
  <text x="1024" y="146" text-anchor="middle" font-size="16" font-weight="700" fill="#262626">Clerk B</text>
  <text x="1024" y="170" text-anchor="middle" font-size="16" font-weight="700" fill="#a52a1d">"empty!"</text>
  <text x="835" y="206" text-anchor="middle" font-size="16" font-weight="700" fill="#a52a1d">Both check at the exact same second → both register</text>
  <text x="835" y="242" text-anchor="middle" font-size="19" font-weight="800" fill="#a52a1d">→ Put in Service + DB UNIQUE</text>
</svg>`;

/* SVG #1: Wiring of a custom constraint — Annotation → Validator → Violation. */
const constraintWiring = () => `<svg viewBox="0 0 1110 195" width="1110" height="195" font-family="Arial">
  <defs><marker id="m1" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#b85a2b"/></marker></defs>
  <rect x="10" y="18" width="315" height="156" rx="12" fill="#eef4fa" stroke="#336791" stroke-width="3"/>
  <text x="167" y="54" text-anchor="middle" font-size="22" font-weight="800" fill="#245077">1 · Annotation</text>
  <text x="167" y="88" text-anchor="middle" font-size="19" font-weight="700" fill="#333" font-family="Menlo,monospace">@StudentId</text>
  <text x="167" y="118" text-anchor="middle" font-size="17" fill="#555">declares rule on field/record</text>
  <text x="167" y="144" text-anchor="middle" font-size="16" fill="#555">message · groups · payload</text>

  <line x1="327" y1="96" x2="392" y2="96" stroke="#b85a2b" stroke-width="3.5" marker-end="url(#m1)"/>
  <text x="360" y="82" text-anchor="middle" font-size="16" font-weight="700" fill="#b85a2b">links</text>

  <rect x="398" y="18" width="330" height="156" rx="12" fill="#fff7ef" stroke="#e08a1e" stroke-width="3"/>
  <text x="563" y="54" text-anchor="middle" font-size="22" font-weight="800" fill="#b85a2b">2 · ConstraintValidator</text>
  <text x="563" y="88" text-anchor="middle" font-size="18" font-weight="700" fill="#333" font-family="Menlo,monospace">StudentIdValidator</text>
  <text x="563" y="118" text-anchor="middle" font-size="17" fill="#555">isValid(value, ctx) → boolean</text>
  <text x="563" y="144" text-anchor="middle" font-size="16" fill="#555">null ⇒ true (let @NotBlank check)</text>

  <line x1="730" y1="96" x2="795" y2="96" stroke="#b85a2b" stroke-width="3.5" marker-end="url(#m1)"/>
  <text x="762" y="82" text-anchor="middle" font-size="16" font-weight="700" fill="#b85a2b">false</text>

  <rect x="801" y="18" width="299" height="156" rx="12" fill="#fdf0ee" stroke="#c0392b" stroke-width="3"/>
  <text x="950" y="54" text-anchor="middle" font-size="22" font-weight="800" fill="#a52a1d">3 · HTTP 400 Error</text>
  <text x="950" y="88" text-anchor="middle" font-size="18" font-weight="700" fill="#333" font-family="Menlo,monospace">field: "studentId"</text>
  <text x="950" y="118" text-anchor="middle" font-size="17" fill="#555">ProblemDetail + errors[]</text>
  <text x="950" y="144" text-anchor="middle" font-size="16" fill="#555">controller method never runs</text>
</svg>`;

/* SVG #2: Anatomy of SE180123 matching [A-Z]{2}(\d{2})\d{4}. */
const studentIdAnatomy = () => `<svg viewBox="0 0 1110 124" width="1110" height="124" font-family="Arial">
  <rect x="20" y="12" width="144" height="54" rx="10" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <text x="92" y="48" text-anchor="middle" font-size="30" font-weight="800" fill="#245077" font-family="Menlo,monospace">S E</text>
  <text x="92" y="92" text-anchor="middle" font-size="17" font-weight="700" fill="#245077">[A-Z]{2}</text>
  <text x="92" y="114" text-anchor="middle" font-size="16" fill="#555">2 uppercase letters</text>

  <rect x="192" y="12" width="148" height="54" rx="10" fill="#fff3c4" stroke="#e08a1e" stroke-width="2.5"/>
  <text x="266" y="48" text-anchor="middle" font-size="30" font-weight="800" fill="#b85a2b" font-family="Menlo,monospace">1 8</text>
  <text x="266" y="92" text-anchor="middle" font-size="17" font-weight="700" fill="#b85a2b">group(1): (\\d{2})</text>
  <text x="266" y="114" text-anchor="middle" font-size="16" fill="#555">15 ≤ khoa ≤ 20</text>

  <rect x="366" y="12" width="204" height="54" rx="10" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="468" y="48" text-anchor="middle" font-size="30" font-weight="800" fill="#1f6b40" font-family="Menlo,monospace">0 1 2 3</text>
  <text x="468" y="92" text-anchor="middle" font-size="17" font-weight="700" fill="#1f6b40">\\d{4}</text>
  <text x="468" y="114" text-anchor="middle" font-size="16" fill="#555">4 sequence digits</text>

  <rect x="610" y="12" width="230" height="54" rx="10" fill="#fdf0ee" stroke="#c0392b" stroke-width="2"/>
  <text x="725" y="46" text-anchor="middle" font-size="22" font-weight="800" fill="#a52a1d" font-family="Menlo,monospace">se180123</text>
  <text x="725" y="94" text-anchor="middle" font-size="17" font-weight="700" fill="#a52a1d">✗ lowercase → 400</text>

  <rect x="860" y="12" width="230" height="54" rx="10" fill="#fdf0ee" stroke="#c0392b" stroke-width="2"/>
  <text x="975" y="46" text-anchor="middle" font-size="22" font-weight="800" fill="#a52a1d" font-family="Menlo,monospace">SE120001</text>
  <text x="975" y="94" text-anchor="middle" font-size="17" font-weight="700" fill="#a52a1d">✗ intake 12 &lt; 15 → 400</text>
</svg>`;

/* SVG #3: 24-hour timeline showing valid vs rejected @BookingWindow slots. */
const bookingTimeline = () => `<svg viewBox="0 0 1110 255" width="1110" height="255" font-family="Arial">
  <!-- Background axis: 00:00 (x=40) to 24:00 (x=1000) => 40 px per hour -->
  <rect x="40" y="34" width="280" height="36" fill="#f3f4f6" stroke="#d1d5db"/>
  <rect x="320" y="34" width="560" height="36" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2"/>
  <rect x="880" y="34" width="190" height="36" fill="#f3f4f6" stroke="#d1d5db"/>
  <text x="180" y="58" text-anchor="middle" font-size="17" fill="#777">closed (00:00–07:00)</text>
  <text x="600" y="58" text-anchor="middle" font-size="18" font-weight="800" fill="#1f6b40">Lab open: 07:00 – 21:00 (same day, max 240 min)</text>
  <text x="975" y="58" text-anchor="middle" font-size="16" fill="#777">closed → next day</text>

  <g font-size="16" fill="#555" font-weight="700">
    <text x="40" y="24" text-anchor="middle">00:00</text>
    <text x="320" y="24" text-anchor="middle" fill="#1f6b40">07:00</text>
    <text x="600" y="24" text-anchor="middle">14:00</text>
    <text x="880" y="24" text-anchor="middle" fill="#1f6b40">21:00</text>
    <text x="1000" y="24" text-anchor="middle">24:00</text>
  </g>
  <line x1="320" y1="34" x2="320" y2="246" stroke="#2f7d4f" stroke-width="2" stroke-dasharray="5 5"/>
  <line x1="880" y1="34" x2="880" y2="246" stroke="#2f7d4f" stroke-width="2" stroke-dasharray="5 5"/>

  <!-- Row 1: Valid 08:00-10:00 (x=360..440) -->
  <rect x="360" y="84" width="80" height="32" rx="6" fill="#2f7d4f"/>
  <text x="400" y="106" text-anchor="middle" font-size="16" font-weight="800" fill="#fff">08–10</text>
  <text x="454" y="106" font-size="17" font-weight="700" fill="#1f6b40">✓ 08:00–10:00 (120 min) → HTTP 201</text>

  <!-- Row 2: Reversed 10:00->08:00 -->
  <rect x="360" y="126" width="80" height="32" rx="6" fill="#fdf0ee" stroke="#c0392b" stroke-width="2.5"/>
  <text x="400" y="148" text-anchor="middle" font-size="16" font-weight="800" fill="#a52a1d">10←08</text>
  <text x="454" y="148" font-size="17" font-weight="700" fill="#a52a1d">✗ endAt ≤ startAt → field "endAt" (400)</text>

  <!-- Row 3: Too long 08:00-13:00 (x=360..560) -->
  <rect x="360" y="168" width="200" height="32" rx="6" fill="#c0392b" fill-opacity=".18" stroke="#c0392b" stroke-width="2.5"/>
  <text x="460" y="190" text-anchor="middle" font-size="16" font-weight="800" fill="#a52a1d">08:00 – 13:00 (300 min)</text>
  <text x="574" y="190" font-size="17" font-weight="700" fill="#a52a1d">✗ &gt; 240 min → "endAt" (400)</text>

  <!-- Row 4: Crosses close + midnight 20:00-00:30 (x=840..1030) -->
  <rect x="840" y="210" width="190" height="32" rx="6" fill="#c0392b"/>
  <text x="935" y="232" text-anchor="middle" font-size="16" font-weight="800" fill="#fff">20:00 – 00:30</text>
  <text x="826" y="232" text-anchor="end" font-size="17" font-weight="700" fill="#a52a1d">✗ 2 errors: "endAt" (&gt;240m) + "startAt" (hours) →</text>
</svg>`;

/* SVG #4: Check-then-act race — 10 parallel requests all see count(*) == 0 before INSERT. */
const raceSvg = () => `<svg viewBox="0 0 1110 215" width="1110" height="215" font-family="Arial">
  <defs>
    <marker id="mr" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#b85a2b"/></marker>
    <marker id="mrr" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#c0392b"/></marker>
  </defs>
  <!-- Timeline labels -->
  <text x="145" y="24" text-anchor="middle" font-size="18" font-weight="800" fill="#336791">10 parallel requests</text>
  <text x="465" y="24" text-anchor="middle" font-size="18" font-weight="800" fill="#b85a2b">t₁ · Validator checks DB</text>
  <text x="879" y="24" text-anchor="middle" font-size="18" font-weight="800" fill="#a52a1d">t₂ · All 10 run INSERT</text>

  <!-- Request 1 -->
  <rect x="20" y="40" width="250" height="40" rx="8" fill="#eef4fa" stroke="#336791" stroke-width="2"/>
  <text x="145" y="66" text-anchor="middle" font-size="17" font-weight="700" fill="#245077">Req 1 · POST /students</text>
  <line x1="272" y1="60" x2="322" y2="60" stroke="#b85a2b" stroke-width="2.5" marker-end="url(#mr)"/>
  <rect x="328" y="40" width="274" height="40" rx="8" fill="#fff3c4" stroke="#e08a1e" stroke-width="2"/>
  <text x="465" y="66" text-anchor="middle" font-size="16" font-weight="700" fill="#9a4a12">SELECT count(*) ⇒ 0 ✓</text>

  <!-- Request 2 -->
  <rect x="20" y="92" width="250" height="40" rx="8" fill="#eef4fa" stroke="#336791" stroke-width="2"/>
  <text x="145" y="118" text-anchor="middle" font-size="17" font-weight="700" fill="#245077">Req 2 · POST /students</text>
  <line x1="272" y1="112" x2="322" y2="112" stroke="#b85a2b" stroke-width="2.5" marker-end="url(#mr)"/>
  <rect x="328" y="92" width="274" height="40" rx="8" fill="#fff3c4" stroke="#e08a1e" stroke-width="2"/>
  <text x="465" y="118" text-anchor="middle" font-size="16" font-weight="700" fill="#9a4a12">SELECT count(*) ⇒ 0 ✓</text>

  <!-- Request 3..10 -->
  <rect x="20" y="144" width="250" height="40" rx="8" fill="#eef4fa" stroke="#336791" stroke-width="2" stroke-dasharray="6 4"/>
  <text x="145" y="170" text-anchor="middle" font-size="17" font-weight="700" fill="#245077">Req 3..10 · same email</text>
  <line x1="272" y1="164" x2="322" y2="164" stroke="#b85a2b" stroke-width="2.5" marker-end="url(#mr)"/>
  <rect x="328" y="144" width="274" height="40" rx="8" fill="#fff3c4" stroke="#e08a1e" stroke-width="2"/>
  <text x="465" y="170" text-anchor="middle" font-size="16" font-weight="700" fill="#9a4a12">SELECT count(*) ⇒ 0 ✓</text>

  <!-- Collector bracket -> two distinct outcome branches -->
  <path d="M604,60 L624,60 L624,164 L604,164 M604,112 L624,112" fill="none" stroke="#b85a2b" stroke-width="2.5"/>
  <path d="M624,112 L636,112 L636,72 L662,72" fill="none" stroke="#c0392b" stroke-width="2.5" marker-end="url(#mrr)"/>
  <path d="M636,112 L636,151 L662,151" fill="none" stroke="#b85a2b" stroke-width="2.5" marker-end="url(#mr)"/>

  <!-- Outcomes -->
  <rect x="668" y="40" width="422" height="64" rx="10" fill="#fdf0ee" stroke="#c0392b" stroke-width="2.5"/>
  <text x="879" y="67" text-anchor="middle" font-size="18" font-weight="800" fill="#a52a1d">No DB UNIQUE → 10 × 201</text>
  <text x="879" y="92" text-anchor="middle" font-size="16" fill="#555">10 duplicate rows for one email in PostgreSQL</text>

  <rect x="668" y="118" width="422" height="66" rx="10" fill="#fff7ef" stroke="#b85a2b" stroke-width="2.5"/>
  <text x="879" y="146" text-anchor="middle" font-size="17" font-weight="800" fill="#b85a2b">DB UNIQUE, no handler → 1 × 201, 9 × 500</text>
  <text x="879" y="171" text-anchor="middle" font-size="16" fill="#555">9 unhandled DuplicateKeyExceptions in log</text>

  <text x="555" y="208" text-anchor="middle" font-size="17" font-weight="700" fill="#a52a1d">All 10 SELECTs ran before any INSERT committed — check-then-act race (Lesson 4.5).</text>
</svg>`;

/* SVG #6: EL Injection attack path vs safe addMessageParameter path. */
const elAttackSvg = () => `<svg viewBox="0 0 1110 190" width="1110" height="190" font-family="Arial">
  <defs>
    <marker id="ma" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#c0392b"/></marker>
    <marker id="mg" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#2f7d4f"/></marker>
  </defs>
  <!-- Attacker input -->
  <rect x="10" y="52" width="235" height="84" rx="12" fill="#fdf0ee" stroke="#c0392b" stroke-width="3"/>
  <text x="127" y="84" text-anchor="middle" font-size="19" font-weight="800" fill="#a52a1d">User input</text>
  <text x="127" y="114" text-anchor="middle" font-size="17" font-weight="700" fill="#333" font-family="Menlo,monospace">\${'x'.repeat(…)}</text>

  <!-- Dangerous top branch -->
  <path d="M245,76 L310,44" stroke="#c0392b" stroke-width="3" marker-end="url(#ma)"/>
  <rect x="318" y="8" width="305" height="72" rx="10" fill="#fdf0ee" stroke="#c0392b" stroke-width="2.5"/>
  <text x="470" y="36" text-anchor="middle" font-size="18" font-weight="800" fill="#a52a1d">✗ Concatenated into template</text>
  <text x="470" y="62" text-anchor="middle" font-size="16" fill="#555" font-family="Menlo,monospace">"mã lab " + code + "…"</text>

  <line x1="625" y1="44" x2="682" y2="44" stroke="#c0392b" stroke-width="3" marker-end="url(#ma)"/>
  <rect x="690" y="8" width="410" height="72" rx="10" fill="#c0392b"/>
  <text x="895" y="37" text-anchor="middle" font-size="19" font-weight="800" fill="#fff">Jakarta EL evaluates it!</text>
  <text x="895" y="62" text-anchor="middle" font-size="16" fill="#fde2e0">600 MB OutOfMemoryError · RCE (CVSS 9.8)</text>

  <!-- Safe bottom branch -->
  <path d="M245,112 L310,144" stroke="#2f7d4f" stroke-width="3" marker-end="url(#mg)"/>
  <rect x="318" y="108" width="305" height="72" rx="10" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="470" y="136" text-anchor="middle" font-size="18" font-weight="800" fill="#1f6b40">✓ addMessageParameter</text>
  <text x="470" y="162" text-anchor="middle" font-size="16" fill="#555" font-family="Menlo,monospace">template: "mã lab {code}…"</text>

  <line x1="625" y1="144" x2="682" y2="144" stroke="#2f7d4f" stroke-width="3" marker-end="url(#mg)"/>
  <rect x="690" y="108" width="410" height="72" rx="10" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="895" y="137" text-anchor="middle" font-size="19" font-weight="800" fill="#1f6b40">Inserted as literal text</text>
  <text x="895" y="162" text-anchor="middle" font-size="16" fill="#555">Never interpreted — safe even with EL on</text>
</svg>`;

/* Thin-stroke icons for icards. */
const icoTag = iconSvg('<path d="M20.59 13.41l-7.17 7.17a2 2 0 0 1-2.83 0L2 12V2h10l8.59 8.59a2 2 0 0 1 0 2.82z"/><line x1="7" y1="7" x2="7.01" y2="7"/>', '#336791');
const icoClock = iconSvg('<circle cx="12" cy="12" r="9"/><polyline points="12 7 12 12 15 15"/>', '#2f7d4f');
const icoDb = iconSvg('<ellipse cx="12" cy="5" rx="9" ry="3"/><path d="M21 12c0 1.66-4 3-9 3s-9-1.34-9-3"/><path d="M3 5v14c0 1.66 4 3 9 3s9-1.34 9-3V5"/>', '#e08a1e');
const icoShield = iconSvg('<path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/>', '#c0392b');
const icoBox = iconSvg('<path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z"/><polyline points="3.27 6.96 12 12.01 20.73 6.96"/><line x1="12" y1="22.08" x2="12" y2="12"/>', '#336791');
const icoZap = iconSvg('<polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"/>', '#2f7d4f');
const icoFlag = iconSvg('<path d="M4 15s1-1 4-1 5 2 8 2 4-1 4-1V3s-1 1-4 1-5-2-8-2-4 1-4 1z"/><line x1="4" y1="22" x2="4" y2="15"/>', '#c0392b');
const icoPhone = iconSvg('<rect x="5" y="2" width="14" height="20" rx="2" ry="2"/><line x1="12" y1="18" x2="12.01" y2="18"/>', '#336791');
const icoLock = iconSvg('<rect x="3" y="11" width="18" height="11" rx="2" ry="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/>', '#2f7d4f');

export const slides = lamDeck({ chuong: 'Chapter 5 — Validation and error…', bai: '5.3' }, [
  /* 1. Cover */
  {
    cover: true,
    t: 'Custom &amp; cross-field<br>validators',
    sub: 'Domain annotations, class-level rules,<br>the DB race trap — and EL injection.',
  },

  /* 2. Learning goals */
  {
    t: 'What you will get from this lesson',
    body: icards([
      [icoTag, 'Custom constraints', 'Write your own <b>@StudentId</b> annotation + <b>ConstraintValidator</b> — and know when to compose <b>@Pattern</b> instead.'],
      [icoClock, 'Cross-field rules', 'Validate a whole record (<b>@BookingWindow</b>) and attach each error to the exact field with <b>addPropertyNode</b>.'],
      [icoDb, 'The DB-query race', 'Why checking uniqueness in a validator creates <b>10 duplicate rows</b> under 10 parallel requests — and the 409 fix.'],
      [icoShield, 'Hacker corner: EL injection', 'How string concatenation in a message template turns ' + c('${1+1}') + ' into ' + c('2') + ' and triggers <b>OutOfMemoryError</b> / RCE.'],
    ], 2, { fs: 20 }) +
    box('Verified on a real stack', 'All outputs were run on <b>V53App</b>: <b>Spring Boot 4.1.2</b> · <b>Hibernate Validator 9.1.5.Final</b> · <b>PostgreSQL 16</b>.', 'lam'),
  },

  /* 3. Everyday analogy first */
  {
    t: 'Everyday example first: desk check vs filing cabinet',
    body: deskVsCabinet() +
      `<p style="margin:0;font-size:22px">The registration clerk from Lesson 5.1 knows house rules no printed form mentions: student ids look like ${c('SE180123')}, and the lab is open <b>07:00–21:00</b>. Checking whether an email already exists needs the shared filing cabinet.</p>` +
      two(
        box('Form-only rules → validators', 'Everything decidable from the incoming request alone: formats, ranges, and relationships between fields.', 'xanh'),
        box('Shared-state rules → service &amp; DB', 'Anything that depends on other users or existing rows cannot be trusted to a validator check.', 'do2'),
      ),
  },

  /* 4. Anatomy of a custom constraint */
  {
    t: 'How a custom constraint is wired together',
    body: constraintWiring() +
      bang(['Piece', 'Role in Jakarta Validation', 'Key detail'], [
        [c('@Target') + ' · ' + c('@Retention'), 'Where the annotation can sit and keeping it at runtime', 'Include ' + c('RECORD_COMPONENT') + ' for Java records; ' + c('RUNTIME') + ' is required'],
        [c('@Constraint(validatedBy)'), 'Connects the annotation to its validator class', 'Empty ' + c('{}') + ' when composing built-in constraints like ' + c('@Pattern')],
        [c('message / groups / payload'), 'Three mandatory members on every constraint annotation', 'Hibernate Validator fails at startup if any one is missing'],
        [c('ConstraintValidator<A, T>'), 'Checks value of type ' + c('T') + ' in ' + c('isValid(value, ctx)'), 'Return ' + c('true') + ' for ' + c('null') + ' — let ' + c('@NotNull') + '/' + c('@NotBlank') + ' enforce presence'],
      ], { crit: true, co: 18 }),
  },

  /* 5. Step 1: The @StudentId annotation */
  {
    t: 'Step 1: declare the @StudentId annotation',
    body: java(`@Target({ElementType.FIELD, ElementType.PARAMETER, ElementType.RECORD_COMPONENT})
@Retention(RetentionPolicy.RUNTIME)
@Constraint(validatedBy = StudentIdValidator.class)
public @interface StudentId {
    String message() default "mã sinh viên phải gồm 2 chữ in hoa + 6 chữ số, "
        + "khoá từ 15 tới 20 (vd SE180123)";
    Class<?>[] groups() default {};
    Class<? extends Payload>[] payload() default {};
}`, { hl: [3, 5] }) +
      two(
        box('Mandatory contract', 'Every Jakarta constraint must declare ' + c('message()') + ', ' + c('groups()') + ', and ' + c('payload()') + '. Add custom parameters (like ' + c('maxMinutes()') + ') as extra methods with defaults.', 'lam'),
        box('Shortcut: composed constraints', 'For a pure format rule, put ' + c('@Pattern') + ' directly on your annotation, add ' + c('@ReportAsSingleViolation') + ', and set ' + c('validatedBy = {}') + ' — no validator class needed (used in Lab 5).', 'xanh'),
      ),
  },

  /* 6. Step 2: StudentIdValidator + anatomy */
  {
    t: 'Step 2: implement StudentIdValidator',
    body: java(`public class StudentIdValidator implements ConstraintValidator<StudentId, String> {
    private static final Pattern FORMAT = Pattern.compile("[A-Z]{2}(\\\\d{2})\\\\d{4}");

    @Override
    public boolean isValid(String value, ConstraintValidatorContext ctx) {
        if (value == null) return true;   // let @NotBlank report missing values
        var m = FORMAT.matcher(value);
        if (!m.matches()) return false;
        int khoa = Integer.parseInt(m.group(1));   // SE18xxxx => intake 18
        return khoa >= 15 && khoa <= 20;
    }
}`, { sm: true, hl: [6, 9, 10] }) +
      studentIdAnatomy() +
      box('Why null returns true', 'Every built-in constraint follows this convention so ' + c('@NotBlank @StudentId') + ' produces <b>one</b> clear "must not be blank" error instead of two.', 'lam'),
  },

  /* 7. Cross-field: @BookingWindow on NewBooking */
  {
    t: 'Cross-field rules: validate the whole record',
    body: two(
      java(`@BookingWindow
public record NewBooking(
        @NotNull @Positive Long labId,
        @NotBlank @StudentId String studentId,
        @NotNull @Future LocalDateTime startAt,
        @NotNull LocalDateTime endAt) {
}`, { hl: [1, 4] }),
      box('Class-level constraint', 'Field annotations only see <b>one value</b>. Putting ' + c('@BookingWindow') + ' on the record type lets ' + c('isValid(NewBooking b, ctx)') + ' compare ' + c('startAt') + ' and ' + c('endAt') + ' together — while field rules still run on each component.', 'lam'),
      'r64',
    ) + bookingTimeline(),
  },

  /* 8. Attaching errors to the right field */
  {
    t: 'Attaching cross-field errors to the right field',
    body: java(`public class BookingWindowValidator implements ConstraintValidator<BookingWindow, NewBooking> {
    private BookingWindow rule;
    @Override public void initialize(BookingWindow rule) { this.rule = rule; }
    @Override public boolean isValid(NewBooking b, ConstraintValidatorContext ctx) {
        if (b == null || b.startAt() == null || b.endAt() == null) return true;
        ctx.disableDefaultConstraintViolation();
        boolean ok = true;
        if (!b.endAt().isAfter(b.startAt())) ok = fail(ctx, "endAt", "phải sau startAt");
        else if (Duration.between(b.startAt(), b.endAt()).toMinutes() > rule.maxMinutes())
            ok = fail(ctx, "endAt", "một lượt đặt tối đa " + rule.maxMinutes() + " phút");
        // … same-day & 07:00–21:00 check => fail(ctx, "startAt", "lab mở 7:00–21:00…")
        return ok;
    }
}`, { sm: true, hl: [3, 6, 8] }) +
      vsd(
        `<p style="font-size:18px;margin:0">Returning ${c('false')} with the default violation attaches the error to the anonymous <b>object</b> — the frontend cannot tell which input to highlight red.</p>`,
        `<p style="font-size:18px;margin:0">Call ${c('disableDefaultConstraintViolation()')}, then ${c('buildConstraintViolationWithTemplate(msg)')} + ${c('addPropertyNode(field)')} + ${c('addConstraintViolation()')} to underline ${c('endAt')} or ${c('startAt')}.</p>`,
        '✗ Default object-level error',
        '✓ Targeted with addPropertyNode(field)',
      ),
  },

  /* 9. Real outputs for @BookingWindow & @StudentId */
  {
    t: 'Live run: @BookingWindow & @StudentId outputs',
    body: term(`$ curl -X POST :41870/bookings … -d '{…,"startAt":"2030-01-15T08:00:00","endAt":"2030-01-15T10:00:00"}'
{"labId":1,"studentId":"SE180123","startAt":"2030-01-15T08:00:00","endAt":"2030-01-15T10:00:00"}  [HTTP 201]

$ curl -X POST :41870/bookings … -d '{…,"startAt":"2030-01-15T10:00:00","endAt":"2030-01-15T08:00:00"}'
{"status":400,"title":"Bad Request",…,"errors":[{"field":"endAt","message":"phải sau startAt"}]}  [HTTP 400]

$ curl -X POST :41870/bookings … -d '{…,"startAt":"2030-01-15T20:00:00","endAt":"2030-01-16T00:30:00"}'
{"status":400,…,"errors":[{"field":"endAt","message":"một lượt đặt tối đa 240 phút"},
  {"field":"startAt","message":"lab mở 7:00–21:00 trong cùng một ngày"}]}  [HTTP 400]

$ curl -X POST :41870/bookings … -d '{"labId":1,"studentId":"SE120001",…}'
{"status":400,…,"errors":[{"field":"studentId","message":"mã sinh viên phải gồm 2 chữ in hoa…"}]} [HTTP 400]`, { sm: true, hl: [2, 5, 8, 9, 12] }) +
      two(
        box('Multiple violations in one pass', 'The ' + c('20:00–00:30') + ' booking breaks <b>both</b> duration and opening hours — reporting both lets the user fix everything in one submit.', 'xanh'),
        box('Parameterized via initialize()', c('initialize(rule)') + ' reads annotation attributes once, so ' + c('@BookingWindow(maxMinutes = 120)') + ' reuses the same validator for another lab.', 'lam'),
      ),
  },

  /* 10. Trap 1: UniqueEmailValidator querying the DB */
  {
    t: 'Trap 1: a validator that asks the database',
    body: java(`// Spring creates validators via SpringConstraintValidatorFactory => beans can be injected
public class UniqueEmailValidator implements ConstraintValidator<UniqueEmail, String> {
    private final JdbcClient db;
    public UniqueEmailValidator(JdbcClient db) { this.db = db; }

    @Override
    public boolean isValid(String email, ConstraintValidatorContext ctx) {
        if (email == null) return true;
        return db.sql("SELECT count(*) FROM " + Tables.students() + " WHERE email = ?")
                .param(email).query(Long.class).single() == 0;
    }
}`, { sm: true, hl: [4, 9, 10] }) +
      two(
        box('Why it fools you in a demo', 'Constructor injection of ' + c('JdbcClient') + ' works out of the box, and a sequential 11th request receives a tidy <b>400 "email đã được dùng"</b>.', 'lam'),
        box('The hidden flaw', 'It runs an extra ' + c('SELECT') + ' on every valid request — and the check happens <b>outside</b> the database write, leaving a concurrency gap.', 'do2'),
      ),
  },

  /* 11. The race measured live */
  {
    t: 'Ten parallel requests: the check-then-act race',
    body: raceSvg() +
      term(`# 1) Table WITHOUT UNIQUE constraint (10 parallel POST /students)
$ for i in $(seq 10); do curl -X POST :41870/students -d '{"email":"lan@…","name":"Lan"}' & done
        10 201        # so_dong: 10 rows for one email!
$ curl -X POST :41870/students -d '{"email":"lan@…","name":"Lan"}'   # 11th request
{"status":400,"title":"Bad Request",…,"errors":[{"field":"email","message":"email đã được dùng"}]}

# 2) Table WITH UNIQUE constraint (still @UniqueEmail, no 409 handler)
$ for i in $(seq 10); do curl -X POST :41870/students -d '{"email":"lan@…","name":"Lan"}' & done
         1 201        # so_dong: 1 — database stopped duplicates,
         9 500        # but 9 callers got HTTP 500 (DuplicateKeyException on students_email_key)!`, { sm: true, hl: [3, 9, 10] }),
  },

  /* 12. The fix: DB UNIQUE + 409 Conflict */
  {
    t: 'The fix: enforce in PostgreSQL, map error to 409',
    body: bang(['Setup (10 parallel POSTs)', 'HTTP responses', 'DB rows', 'Verdict'], [
      [c('@UniqueEmail') + ', no DB ' + c('UNIQUE'), '10 × 201', '<span class="do">10 rows</span>', 'Data corrupted — duplicates inserted'],
      [c('@UniqueEmail') + ' + DB ' + c('UNIQUE'), '1 × 201 · <span class="do">9 × 500</span>', '1 row', 'Wasted SELECT + unhandled 500s'],
      [c('@NotBlank @Email') + ' + DB ' + c('UNIQUE') + ' + 409', '<span class="xanh">1 × 201 · 9 × 409</span>', '<span class="xanh">1 row</span>', 'Atomic, fast, clean HTTP 409 Conflict'],
    ], { crit: true, hl: [2], co: 19 }) +
      term(`$ for i in $(seq 10); do curl -X POST :41870/v2/students -d '{"email":"minh@…","name":"Minh"}' & done
         1 201
         9 409
$ curl -X POST :41870/v2/students -H 'Content-Type: application/json' -d '{"email":"minh@…",…}'
{"detail":"email đã được dùng","instance":"/v2/students","status":409,"title":"Conflict"}
[HTTP 409]   # SELECT count(*) => so_dong: 1 (1 row)`, { sm: true, hl: [2, 3, 5] }) +
      box('How /v2/students does it', c('NewStudentV2') + ' validates shape only (' + c('@NotBlank @Email') + '). PostgreSQL ' + c('UNIQUE') + ' decides atomically, and the exception handler maps ' + c('DuplicateKeyException') + ' → <b>409 Conflict</b>.', 'xanh'),
  },

  /* 13. Where each rule belongs (layers SVG) */
  {
    t: 'Where each validation rule belongs',
    body: layers([
      { t: '1 · Validator (DTO)', s: 'decidable from request alone', mau: '#336791', ben: 'Format, range, cross-field, fixed set → 400' },
      { t: '2 · Service layer', s: 'needs current domain state', mau: '#e08a1e', ben: 'Lab exists? Slot free? Quota? → 404 / 409' },
      { t: '3 · Database', s: 'final atomic guarantee', mau: '#2f7d4f', ben: 'UNIQUE, FK, CHECK, exclusion (Ch. 7)' },
    ], { bh: 88, gap: 38, fs: 22, mui: ['passes shape check', 'attempts atomic write'] }) +
      box('One-sentence rule of thumb', 'If the answer could change while your request is in flight, it does <b>not</b> belong in a ' + c('ConstraintValidator') + ' — enforce it in the service and the database.', 'xanh'),
  },

  /* 14. Hacker corner: LabCodeValidator */
  {
    t: '🕵️ Hacker corner: user input inside a message template',
    body: java(`// LabCodeValidator — CODES = Set.of("IOT-01", "NET-02", "SEC-04")
@Override public boolean isValid(String code, ConstraintValidatorContext ctx) {
  if (code == null || CODES.contains(code)) return true;
  ctx.disableDefaultConstraintViolation();
  if (Boolean.getBoolean("c53.safe")) {         // SAFE: value is a parameter
    ctx.unwrap(HibernateConstraintValidatorContext.class)
      .addMessageParameter("code", code)
      .buildConstraintViolationWithTemplate("mã lab {code} không tồn tại").addConstraintViolation();
  } else {                                      // DANGEROUS: value concatenated into template
    ctx.buildConstraintViolationWithTemplate("mã lab " + code + " không tồn tại")
      .addConstraintViolation();
  }
  return false;
}`, { sm: true, hl: [7, 8, 10] }) +
      vsd(
        `<p style="font-size:19px;margin:0">Validator messages are <b>templates</b>: ${c('{min}')} substitutes parameters, while ${c('${…}')} is evaluated as <b>Jakarta Expression Language (EL)</b> when enabled.</p>`,
        `<p style="font-size:19px;margin:0">${c('addMessageParameter("code", code)')} binds user input as plain data for ${c('{code}')} — it is substituted as text and <b>never parsed as EL</b>.</p>`,
        '✗ Concatenated into template',
        '✓ Passed as a message parameter',
      ),
  },

  /* 15. Live exploit: EL off vs EL on */
  {
    t: 'Live exploit: EL off (HV 9 default) vs EL on',
    body: java(`@Configuration @ConditionalOnProperty("c53.el")
class ElConfig {   // re-enables EL for custom violations (matches HV < 6.2)
    @Bean ValidationConfigurationCustomizer elForCustomViolations() {
        return cfg -> cfg.addProperty(
            "hibernate.validator.custom_violation_expression_language_feature_level", "bean-methods");
    } }`, { sm: true, hl: [5] }) +
      term(`$ curl -X POST :41870/labs/lookup … -d '{"code":"\${1+1}"}'
{"status":400,…,"errors":[{"field":"code","message":"mã lab 2 không tồn tại"}]}   [HTTP 400]
$ curl -X POST :41870/labs/lookup … -d "{\\"code\\":\\"\\\${'ha'.repeat(5)}\\"}"
{"status":400,…,"errors":[{"field":"code","message":"mã lab hahahahaha không tồn tại"}]}  [HTTP 400]
$ curl -X POST :41870/labs/lookup … -d "{\\"code\\":\\"\\\${'x'.repeat(600000000).length()}\\"}"
{"timestamp":"2026-11-18T23:00:56.223Z","status":500,"error":"Internal Server Error","path":"/labs/lookup"}
[HTTP 500]  ← log: OutOfMemoryError: Java heap space (600 MB allocated in one request!)`, { sm: true, hl: [2, 4, 6, 7] }) +
      two(
        box('Why HV 9 stays safe by default', '<p style="margin:0;font-size:19px">Since <b>HV 6.2 (2021)</b>, EL is off for custom templates — teams enabling ' + c('${validatedValue}') + ' re-open it (' + c('Class.forName') + ' refusal is only a mitigation).</p>', 'lam'),
        box('Safe version tested with EL ON', '<p style="margin:0;font-size:19px">With ' + c('addMessageParameter("code", code)') + ', all three payloads return literal ' + c('${…}') + ' text as <b>HTTP 400</b> — even while EL stays on.</p>', 'xanh'),
      ),
  },

  /* 16. Real incident: Netflix Conductor (2020) */
  {
    t: 'Real incident: Netflix Conductor (2020) & defense',
    body: elAttackSvg() +
      two(
        box('Netflix Conductor, 2020 — CVE-2020-9296', '<p style="margin:0;font-size:19px"><b>GHSL-2020-027 · CVSS 9.8 (Critical)</b> · fixed in Conductor <b>2.25.3</b>.</p><p style="margin:6px 0 0;font-size:19px">Custom validators built error messages from user workflow fields → <b>Remote Code Execution</b> on Hibernate Validator of that era. Related: <b>CVE-2020-10693</b> bypassed HV escaping. Same shape as Equifax (Lesson 5.2).</p>', 'do2'),
        box('How to prevent EL injection', `<ul style="margin:4px 0 0;font-size:19px;gap:5px">
<li><b>Never</b> concatenate user input into a violation template</li>
<li>Use ${c('addMessageParameter')} or ${c('addExpressionVariable')}</li>
<li>Keep Hibernate Validator’s default EL feature level (off)</li>
<li>Keep Hibernate Validator up to date</li>
</ul>`, 'xanh'),
      ),
  },

  /* 17. Compared with Node.js (Zod) */
  {
    t: 'Compared with Node.js (Zod)',
    body: js(`// Zod: cross-field rule (.refine) — plain code, no annotation/validator split
import { z } from 'zod';
const Booking = z.object({
  studentId: z.string().regex(/^[A-Z]{2}\\d{6}$/),
  startAt: z.iso.datetime({ local: true }),
  endAt: z.iso.datetime({ local: true }),
}).refine((b) => b.endAt > b.startAt, { path: ['endAt'], message: 'phải sau startAt' });`, { sm: true, hl: [7] }) +
      bang(['Aspect', 'Spring Boot (Bean Validation)', 'Node.js (Zod)'], [
        ['Custom &amp; cross-field', 'Annotation + ' + c('ConstraintValidator<A, T>'), 'Plain schema + ' + c('.refine(fn, opts)')],
        ['Target a field', c('addPropertyNode("endAt")'), c("path: ['endAt']")],
        ['EL template injection', 'Risk if concatenating user input into template', 'None — messages are plain JS strings'],
        ['DB check in validator', 'Check-then-act race (use DB ' + c('UNIQUE') + ' + 409)', '<b>Same race</b> in an async ' + c('.refine()') + '!'],
      ], { crit: true, co: 19 }),
  },

  /* 18. In real life, at work & in interviews */
  {
    t: 'At work and in interviews',
    body: icards([
      [icoBox, 'Shared constraints module', 'Keep <b>@StudentId</b>, <b>@VietnamesePhone</b>, <b>@TaxCode</b> in one library shared by every service so rules change in one place.'],
      [icoZap, 'Unit-test in milliseconds', 'Call <code class="i">Validation.<wbr>buildDefaultValidatorFactory().<wbr>getValidator().<wbr>validate(dto)</code> — no Spring context (Ch. 11).'],
      [icoFlag, 'Code review red flag', 'Spot a <b>ConstraintValidator</b> injecting a repository? Ask: <i>"What happens with two requests at once?"</i>'],
    ], 3, { fs: 18 }) +
      bang(['Interview question', 'What a strong answer covers'], [
        ['How do you write a custom annotation?', c('@Constraint(validatedBy)') + ', ' + c('message/groups/payload') + ', and ' + c('ConstraintValidator') + ' where ' + c('null ⇒ true')],
        ['How to validate endDate &gt; startDate?', 'Class-level constraint + ' + c('disableDefaultConstraintViolation()') + ' + ' + c('addPropertyNode("endDate")')],
        ['Can a validator use a repository?', 'Spring injects it, but uniqueness races — enforce with DB ' + c('UNIQUE') + ' and map error to <b>409</b>'],
        ['Any security risk in error messages?', '<b>EL injection</b> if user input is concatenated into the template (<b>CVE-2020-9296</b>); use message parameters'],
      ], { crit: true, co: 18 }),
  },

  /* 19. Practice exercise (task + test cases) */
  {
    t: 'Practice (25 min): @VnMobile & @PasswordsMatch',
    body: icards([
      [icoPhone, '1 · @VnMobile (field-level)', 'Accept 10 digits starting with <b>03 / 05 / 07 / 08 / 09</b>, tolerating spaces and dots typed by the user. Treat ' + c('null') + ' as valid.'],
      [icoLock, '2 · @PasswordsMatch (class-level)', 'Place on ' + c('SignUp(password, confirmPassword)') + '. Report mismatches on ' + c('confirmPassword') + ' and <b>never</b> echo either password.'],
    ], 2, { fs: 19 }) +
      bang(['Test input', 'Expected', 'Rule verified'], [
        [c('"090.123.4567"'), '<span class="xanh">Pass</span>', 'Stripping spaces and dots leaves 10 valid digits starting with 09'],
        [c('"0123456789"'), '<span class="do">Fail → 400</span>', 'Prefix 01 is outside {03, 05, 07, 08, 09}'],
        [c('SignUp("abc", "xyz")'), '<span class="do">Fail → 400</span>', 'Exactly 1 error on field ' + c('confirmPassword') + ' — no password leaked'],
        [c('SignUp(null, null)'), '<span class="xanh">Pass (here)</span>', 'Let ' + c('@NotBlank') + ' on each field report missing values'],
      ], { crit: true, co: 19 }) +
      box('Try before peeking', 'Use ' + c('disableDefaultConstraintViolation()') + ' + ' + c('addPropertyNode("confirmPassword")') + ' in ' + c('PasswordsMatchValidator') + ' — compare with the solution next.', 'lam'),
  },

  /* 20. Practice solution */
  {
    t: 'Practice solution: @VnMobile & @PasswordsMatch',
    body: java(`public class VnMobileValidator implements ConstraintValidator<VnMobile, String> {
    private static final Pattern P = Pattern.compile("0[35789]\\\\d{8}");
    public boolean isValid(String v, ConstraintValidatorContext ctx) {
        return v == null || P.matcher(v.replaceAll("[ .]", "")).matches();
    }
}`, { sm: true, hl: [4] }) +
      java(`public class PasswordsMatchValidator implements ConstraintValidator<PasswordsMatch, SignUp> {
    public boolean isValid(SignUp s, ConstraintValidatorContext ctx) {
        if (s == null || s.password() == null || s.password().equals(s.confirmPassword())) return true;
        ctx.disableDefaultConstraintViolation();
        ctx.buildConstraintViolationWithTemplate("không khớp mật khẩu")   // no input in template
           .addPropertyNode("confirmPassword").addConstraintViolation();
        return false;
    }
}`, { sm: true, hl: [5, 6] }) +
      box('Watch out: normalize in the service too', 'Stripping spaces/dots inside ' + c('VnMobileValidator') + ' only checks validity — save the normalized digits in the service so the DB never stores ' + c('"090.123.4567"') + '.', 'xanh'),
  },

  /* 21. Check yourself */
  {
    t: 'Check yourself',
    to: true,
    giua: true,
    body: `<ol>
<li>Why should a custom ${c('ConstraintValidator.isValid')} return ${c('true')} when the value is ${c('null')}?</li>
<li>Why did 10 parallel requests to ${c('@UniqueEmail')} insert 10 duplicate rows — or return nine <b>500</b>s?</li>
<li>What makes ${c('"mã lab " + code')} dangerous in a violation message, and how do you fix it?</li>
</ol>` +
      box('Answers', '1) So ' + c('@NotBlank @StudentId') + ' reports one "required" error instead of two — matching every built-in constraint. 2) All 10 ' + c('SELECT count(*)') + ' checks ran before any ' + c('INSERT') + ' committed (check-then-act race); enforce ' + c('UNIQUE') + ' in PostgreSQL and map ' + c('DuplicateKeyException') + ' to <b>409</b>. 3) Concatenating user input into a message template opens <b>EL injection</b> (CVE-2020-9296); pass it via ' + c('addMessageParameter("code", code)') + ' and ' + c('{code}') + '.', 'xanh'),
  },

  /* 22. Summary & key terms */
  {
    t: 'Summary & key terms',
    body: bang(['Key term', 'Meaning'], [
      [c('ConstraintValidator'), 'The class that decides whether a value or whole object satisfies a constraint'],
      ['Class-level constraint', 'Annotation placed on a record/class; sees all fields; used for cross-field rules'],
      ['Composed constraint', 'Built from existing annotations (' + c('@Pattern') + ' + ' + c('@ReportAsSingleViolation') + ', ' + c('validatedBy = {}') + ')'],
      ['Check-then-act race', 'Reading a condition and acting in two separate steps while parallel requests do the same'],
      ['EL injection', 'User input evaluated as a Jakarta Expression Language expression inside a message template'],
    ], { crit: true, co: 18 }) +
      `<ul style="font-size:20px;gap:5px">
<li><b>Custom constraint</b> = annotation + ${c('ConstraintValidator')}; ${c('null ⇒ true')}; read attributes in ${c('initialize()')}.</li>
<li><b>Cross-field</b> = class-level annotation + ${c('addPropertyNode(field)')} so the UI highlights the exact input.</li>
<li><b>Uniqueness</b> belongs in PostgreSQL (${c('UNIQUE')} → <b>409</b>), never a DB-querying validator.</li>
<li><b>Messages</b> = never concatenate user input into templates; use ${c('addMessageParameter')}.</li>
</ul>` +
      box('Next lesson', '<b>5.4 — Partial updates (PATCH) &amp; validation</b>: handling missing vs null fields cleanly.', 'lam'),
  },
]);
