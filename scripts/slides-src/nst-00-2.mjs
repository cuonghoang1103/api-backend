/**
 * nst-00-2 — NestJS · Section 0 · Lesson 0.2 "The course project: pick a topic, and the lab-booking capstone"
 * Nguồn: content/courses/nestjs/s00-why-nestjs.mjs › nst-0-2 (bai-web.html).
 */
import { lamDeck, bang, two, cot, box, steps, icards, iconSvg, hub, flow, vsd, c } from './_nst-chung.mjs';

export const deck = {
  key: 'nst-00-2',
  code: 'NEST 0.2',
  title: 'The course project & lab-booking capstone',
  sub: 'Your own topic (11 milestones) · Lab-booking capstone · 100-point rubric',
};

/* SVG 1 — Reading about a Guard vs Writing the Guard yourself (Slide 3). */
const readVsBuild = () => `<svg viewBox="0 0 1110 295" width="1110" height="295" font-family="Arial">
  <defs><marker id="ar3" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#404040"/></marker>
  <marker id="ar3g" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#2f7d4f"/></marker></defs>
  <rect x="10" y="10" width="500" height="275" rx="14" fill="#fff7ef" stroke="#e08a1e" stroke-width="3"/>
  <text x="260" y="46" text-anchor="middle" font-size="23" font-weight="800" fill="#b85a2b">Reading about a Guard</text>
  <g transform="translate(218,64)" fill="none" stroke="#b85a2b" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round">
    <path d="M4,8 Q22,2 42,10 L42,58 Q22,50 4,56 Z" fill="#fff"/>
    <path d="M80,8 Q62,2 42,10 L42,58 Q62,50 80,56 Z" fill="#fff"/>
    <line x1="14" y1="22" x2="32" y2="24"/><line x1="14" y1="34" x2="32" y2="36"/><line x1="14" y1="45" x2="30" y2="47"/>
    <line x1="52" y1="24" x2="70" y2="22"/><line x1="52" y1="36" x2="70" y2="34"/><line x1="54" y1="47" x2="70" y2="45"/>
  </g>
  <text x="260" y="160" text-anchor="middle" font-size="18" fill="#404040">You recognise the word “guard”</text>
  <text x="260" y="190" text-anchor="middle" font-size="18" fill="#555">No real attacker, no race condition, no tests</text>
  <rect x="55" y="220" width="410" height="44" rx="9" fill="#fde2e0" stroke="#e3a59c" stroke-width="2"/>
  <text x="260" y="248" text-anchor="middle" font-size="18" font-weight="800" fill="#a52a1d">Teaches vocabulary — not NestJS</text>

  <line x1="522" y1="148" x2="578" y2="148" stroke="#404040" stroke-width="4" marker-end="url(#ar3)"/>

  <rect x="595" y="10" width="505" height="275" rx="14" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="3"/>
  <text x="847" y="46" text-anchor="middle" font-size="23" font-weight="800" fill="#1f6b40">Writing the Guard yourself</text>
  <rect x="615" y="76" width="150" height="66" rx="10" fill="#fff" stroke="#336791" stroke-width="2.5"/>
  <text x="690" y="104" text-anchor="middle" font-size="18" font-weight="700" fill="#336791">Classmate</text>
  <text x="690" y="128" text-anchor="middle" font-size="16" fill="#555">cancel #7</text>
  <line x1="765" y1="109" x2="798" y2="109" stroke="#2f7d4f" stroke-width="3" marker-end="url(#ar3g)"/>
  <rect x="802" y="76" width="130" height="66" rx="10" fill="#eef4fa" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="867" y="104" text-anchor="middle" font-size="18" font-weight="800" fill="#1f6b40">Owner</text>
  <text x="867" y="128" text-anchor="middle" font-size="18" font-weight="800" fill="#1f6b40">Guard</text>
  <line x1="932" y1="109" x2="965" y2="109" stroke="#2f7d4f" stroke-width="3" marker-end="url(#ar3g)"/>
  <rect x="969" y="76" width="114" height="66" rx="10" fill="#fde2e0" stroke="#c0392b" stroke-width="2.5"/>
  <text x="1026" y="104" text-anchor="middle" font-size="20" font-weight="800" fill="#a52a1d">403</text>
  <text x="1026" y="128" text-anchor="middle" font-size="16" font-weight="700" fill="#a52a1d">Blocked</text>
  <text x="847" y="176" text-anchor="middle" font-size="18" fill="#404040">Stops a classmate cancelling your booking</text>
  <text x="847" y="202" text-anchor="middle" font-size="17" fill="#555">You feel exactly why Nest splits each layer</text>
  <rect x="642" y="220" width="410" height="44" rx="9" fill="#d7f0e0" stroke="#9fd0b2" stroke-width="2"/>
  <text x="847" y="248" text-anchor="middle" font-size="18" font-weight="800" fill="#1f6b40">Teaches NestJS for real</text>
</svg>`;

/* SVG 2 — Two projects running side by side (Slide 4). */
const twoTracks = () => {
  let dots = '';
  for (let i = 0; i < 11; i++) {
    const x = 52 + i * 74;
    dots += `<circle cx="${x}" cy="84" r="16" fill="#336791" stroke="#fff" stroke-width="2.5"/>` +
      `<text x="${x}" y="90" text-anchor="middle" font-size="16" font-weight="800" fill="#fff">${i + 1}</text>`;
  }
  return `<svg viewBox="0 0 1110 305" width="1110" height="305" font-family="Arial">
  <defs><marker id="ar4" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#2f7d4f"/></marker></defs>
  <rect x="10" y="10" width="820" height="132" rx="14" fill="#eef4fa" stroke="#336791" stroke-width="3"/>
  <text x="32" y="44" font-size="21" font-weight="800" fill="#245077">Track 1 — Your own topic (Chapters 1 → 11)</text>
  <line x1="52" y1="84" x2="792" y2="84" stroke="#336791" stroke-width="4"/>
  ${dots}
  <text x="32" y="128" font-size="17" fill="#404040">One milestone at the end of every chapter · grows from skeleton to Docker + CI</text>

  <rect x="10" y="162" width="820" height="132" rx="14" fill="#fff7ef" stroke="#e08a1e" stroke-width="3"/>
  <text x="32" y="196" font-size="21" font-weight="800" fill="#b85a2b">Track 2 — Shared Capstone: Lab-Booking API (Chapter 12)</text>
  <rect x="32" y="216" width="242" height="58" rx="10" fill="#fff" stroke="#e08a1e" stroke-width="2"/>
  <text x="153" y="251" text-anchor="middle" font-size="18" font-weight="700" fill="#404040">Same brief for everyone</text>
  <rect x="298" y="216" width="242" height="58" rx="10" fill="#fff" stroke="#e08a1e" stroke-width="2"/>
  <text x="419" y="251" text-anchor="middle" font-size="18" font-weight="700" fill="#404040">One 100-point rubric</text>
  <rect x="564" y="216" width="242" height="58" rx="10" fill="#fff" stroke="#e08a1e" stroke-width="2"/>
  <text x="685" y="251" text-anchor="middle" font-size="18" font-weight="700" fill="#404040">7-min live defence</text>

  <line x1="830" y1="76" x2="862" y2="118" stroke="#2f7d4f" stroke-width="3" marker-end="url(#ar4)"/>
  <line x1="830" y1="228" x2="862" y2="188" stroke="#2f7d4f" stroke-width="3" marker-end="url(#ar4)"/>

  <rect x="868" y="10" width="232" height="284" rx="14" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="3"/>
  <text x="984" y="44" text-anchor="middle" font-size="20" font-weight="800" fill="#1f6b40">Connected Courses</text>
  <rect x="886" y="64" width="196" height="62" rx="9" fill="#fff" stroke="#2f7d4f" stroke-width="2"/>
  <text x="984" y="90" text-anchor="middle" font-size="17" font-weight="700" fill="#245077">Node.js Path</text>
  <text x="984" y="114" text-anchor="middle" font-size="16" fill="#555">Project 1 / 0.4 rewrite</text>
  <rect x="886" y="140" width="196" height="62" rx="9" fill="#fff" stroke="#2f7d4f" stroke-width="2"/>
  <text x="984" y="166" text-anchor="middle" font-size="17" font-weight="700" fill="#b85a2b">API Design</text>
  <text x="984" y="190" text-anchor="middle" font-size="16" fill="#555">LabFlow domain</text>
  <rect x="886" y="216" width="196" height="62" rx="9" fill="#fff" stroke="#2f7d4f" stroke-width="2"/>
  <text x="984" y="242" text-anchor="middle" font-size="17" font-weight="700" fill="#1f6b40">Debugging 12.1</text>
  <text x="984" y="266" text-anchor="middle" font-size="16" fill="#555">10 bugs to hunt</text>
</svg>`;
};

/* SVG 3 — Git milestone history timeline (Slide 9). */
const gitTimeline = () => `<svg viewBox="0 0 1110 124" width="1110" height="124" font-family="Arial">
  <rect x="4" y="4" width="1102" height="116" rx="12" fill="#f8fafc" stroke="#c9dbec" stroke-width="2"/>
  <line x1="80" y1="54" x2="1030" y2="54" stroke="#336791" stroke-width="5" stroke-linecap="round"/>
  <circle cx="145" cy="54" r="13" fill="#336791" stroke="#fff" stroke-width="3"/>
  <text x="145" y="30" text-anchor="middle" font-size="17" font-weight="800" fill="#336791">milestone 1</text>
  <text x="145" y="94" text-anchor="middle" font-size="16" fill="#555">skeleton + resource</text>

  <rect x="292" y="70" width="246" height="36" rx="8" fill="#fff3c4" stroke="#e08a1e" stroke-width="2"/>
  <circle cx="415" cy="54" r="15" fill="#e08a1e" stroke="#fff" stroke-width="3"/>
  <text x="415" y="30" text-anchor="middle" font-size="17" font-weight="800" fill="#b85a2b">milestone 4</text>
  <text x="415" y="94" text-anchor="middle" font-size="16" font-weight="700" fill="#7a3d12">DTOs + global whitelist</text>

  <circle cx="695" cy="54" r="13" fill="#336791" stroke="#fff" stroke-width="3"/>
  <text x="695" y="30" text-anchor="middle" font-size="17" font-weight="800" fill="#336791">milestone 7</text>
  <text x="695" y="94" text-anchor="middle" font-size="16" fill="#555">default-deny + roles</text>

  <circle cx="965" cy="54" r="13" fill="#2f7d4f" stroke="#fff" stroke-width="3"/>
  <text x="965" y="30" text-anchor="middle" font-size="17" font-weight="800" fill="#1f6b40">milestone 11</text>
  <text x="965" y="94" text-anchor="middle" font-size="16" fill="#555">Docker + CI badge</text>
</svg>`;

/* SVG 4 — Capstone booking state machine & reminders (Slide 11). */
const bookingFlow = () => `<svg viewBox="0 0 1110 302" width="1110" height="302" font-family="Arial">
  <defs>
    <marker id="amB" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#404040"/></marker>
    <marker id="amG" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#2f7d4f"/></marker>
    <marker id="amR" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#c0392b"/></marker>
    <marker id="amBl" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#336791"/></marker>
  </defs>

  <rect x="10" y="116" width="142" height="72" rx="12" fill="#eef4fa" stroke="#336791" stroke-width="3"/>
  <text x="81" y="148" text-anchor="middle" font-size="20" font-weight="800" fill="#245077">Student</text>
  <text x="81" y="172" text-anchor="middle" font-size="16" fill="#555">books room</text>
  <line x1="152" y1="152" x2="196" y2="152" stroke="#404040" stroke-width="3" marker-end="url(#amB)"/>

  <rect x="200" y="116" width="186" height="72" rx="12" fill="#fff7ef" stroke="#e08a1e" stroke-width="3.5"/>
  <text x="293" y="148" text-anchor="middle" font-size="22" font-weight="800" fill="#b85a2b">PENDING</text>
  <text x="293" y="172" text-anchor="middle" font-size="16" fill="#555">awaiting review</text>

  <!-- PENDING -> APPROVED -->
  <path d="M386,124 L412,124 L412,48 L536,48" fill="none" stroke="#2f7d4f" stroke-width="3" marker-end="url(#amG)"/>
  <text x="454" y="36" text-anchor="middle" font-size="16" font-weight="700" fill="#1f6b40">Lecturer approves</text>
  <rect x="540" y="12" width="206" height="72" rx="12" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="3.5"/>
  <text x="643" y="44" text-anchor="middle" font-size="22" font-weight="800" fill="#1f6b40">APPROVED</text>
  <text x="643" y="68" text-anchor="middle" font-size="16" fill="#555">DB: zero overlap</text>

  <!-- APPROVED -> Reminder Job -->
  <line x1="746" y1="48" x2="854" y2="48" stroke="#336791" stroke-width="3" stroke-dasharray="7 5" marker-end="url(#amBl)"/>
  <text x="800" y="36" text-anchor="middle" font-size="16" font-weight="700" fill="#245077">day before</text>
  <rect x="858" y="12" width="242" height="72" rx="12" fill="#eef4fa" stroke="#336791" stroke-width="3" stroke-dasharray="7 4"/>
  <text x="979" y="44" text-anchor="middle" font-size="20" font-weight="800" fill="#245077">Reminder Job</text>
  <text x="979" y="68" text-anchor="middle" font-size="16" fill="#555">async queue / cron</text>

  <!-- PENDING -> CANCELLED -->
  <line x1="386" y1="152" x2="536" y2="152" stroke="#404040" stroke-width="3" marker-end="url(#amB)"/>
  <text x="476" y="142" text-anchor="middle" font-size="16" font-weight="700" fill="#404040">owner cancels</text>
  <!-- APPROVED -> CANCELLED -->
  <line x1="643" y1="84" x2="643" y2="112" stroke="#404040" stroke-width="3" marker-end="url(#amB)"/>
  <text x="656" y="105" font-size="16" font-weight="700" fill="#404040">cancels before start</text>
  <rect x="540" y="116" width="206" height="72" rx="12" fill="#f3f4f6" stroke="#5c6b7a" stroke-width="3"/>
  <text x="643" y="148" text-anchor="middle" font-size="21" font-weight="800" fill="#404040">CANCELLED</text>
  <text x="643" y="172" text-anchor="middle" font-size="16" fill="#555">only before start time</text>

  <!-- PENDING -> REJECTED -->
  <path d="M386,180 L412,180 L412,256 L536,256" fill="none" stroke="#c0392b" stroke-width="3" marker-end="url(#amR)"/>
  <text x="460" y="282" text-anchor="middle" font-size="16" font-weight="700" fill="#a52a1d">Lecturer rejects</text>
  <rect x="540" y="220" width="206" height="72" rx="12" fill="#fdf0ee" stroke="#c0392b" stroke-width="3"/>
  <text x="643" y="252" text-anchor="middle" font-size="21" font-weight="800" fill="#a52a1d">REJECTED</text>
  <text x="643" y="276" text-anchor="middle" font-size="16" fill="#555">slot stays free</text>

  <!-- Core rule callout inside SVG right bottom -->
  <rect x="816" y="152" width="284" height="140" rx="12" fill="#fdf0ee" stroke="#c0392b" stroke-width="2.5"/>
  <text x="958" y="186" text-anchor="middle" font-size="19" font-weight="800" fill="#a52a1d">Core Rule (DB)</text>
  <text x="958" y="218" text-anchor="middle" font-size="17" fill="#404040">Two APPROVED bookings</text>
  <text x="958" y="244" text-anchor="middle" font-size="17" fill="#404040">of the same room can</text>
  <text x="958" y="272" text-anchor="middle" font-size="18" font-weight="800" fill="#a52a1d">never overlap</text>
</svg>`;

/* SVG 5 — 50 concurrent requests: race condition vs DB enforcement (Slide 12). */
const concurrencyBattle = () => `<svg viewBox="0 0 1110 295" width="1110" height="295" font-family="Arial">
  <defs>
    <marker id="ar12r" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#c0392b"/></marker>
    <marker id="ar12g" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#2f7d4f"/></marker>
    <marker id="ar12o" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#e08a1e"/></marker>
  </defs>
  <!-- Left: app-only check -->
  <rect x="10" y="10" width="535" height="275" rx="14" fill="#fdf0ee" stroke="#c0392b" stroke-width="3"/>
  <text x="277" y="44" text-anchor="middle" font-size="21" font-weight="800" fill="#a52a1d">✗ App-only check (race condition)</text>
  <rect x="26" y="78" width="136" height="114" rx="10" fill="#fff" stroke="#c0392b" stroke-width="2.5"/>
  <text x="94" y="112" text-anchor="middle" font-size="18" font-weight="800" fill="#a52a1d">50 reqs</text>
  <text x="94" y="140" text-anchor="middle" font-size="16" fill="#555">same room</text>
  <text x="94" y="164" text-anchor="middle" font-size="16" fill="#555">same slot</text>
  <line x1="162" y1="106" x2="196" y2="106" stroke="#c0392b" stroke-width="2.5" marker-end="url(#ar12r)"/>
  <line x1="162" y1="135" x2="196" y2="135" stroke="#c0392b" stroke-width="2.5" marker-end="url(#ar12r)"/>
  <line x1="162" y1="164" x2="196" y2="164" stroke="#c0392b" stroke-width="2.5" marker-end="url(#ar12r)"/>
  <rect x="200" y="78" width="152" height="114" rx="10" fill="#fff" stroke="#c0392b" stroke-width="2.5"/>
  <text x="276" y="112" text-anchor="middle" font-size="17" font-weight="700" fill="#404040">if (!exists)</text>
  <text x="276" y="140" text-anchor="middle" font-size="16" fill="#555">many read</text>
  <text x="276" y="164" text-anchor="middle" font-size="16" font-weight="700" fill="#a52a1d">“room free!”</text>
  <line x1="352" y1="118" x2="386" y2="118" stroke="#c0392b" stroke-width="2.5" marker-end="url(#ar12r)"/>
  <line x1="352" y1="152" x2="386" y2="152" stroke="#c0392b" stroke-width="2.5" marker-end="url(#ar12r)"/>
  <rect x="390" y="78" width="138" height="114" rx="10" fill="#fde2e0" stroke="#c0392b" stroke-width="2.5"/>
  <text x="459" y="124" text-anchor="middle" font-size="19" font-weight="800" fill="#a52a1d">2+ rows</text>
  <text x="459" y="152" text-anchor="middle" font-size="16" font-weight="700" fill="#a52a1d">inserted!</text>
  <text x="277" y="246" text-anchor="middle" font-size="18" font-weight="800" fill="#a52a1d">Double booking → loses the 20-pt core rule</text>

  <!-- Right: DB enforced -->
  <rect x="565" y="10" width="535" height="275" rx="14" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="3"/>
  <text x="832" y="44" text-anchor="middle" font-size="21" font-weight="800" fill="#1f6b40">✓ Enforced by PostgreSQL</text>
  <rect x="581" y="78" width="136" height="114" rx="10" fill="#fff" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="649" y="112" text-anchor="middle" font-size="18" font-weight="800" fill="#1f6b40">50 reqs</text>
  <text x="649" y="140" text-anchor="middle" font-size="16" fill="#555">same room</text>
  <text x="649" y="164" text-anchor="middle" font-size="16" fill="#555">same slot</text>
  <line x1="717" y1="106" x2="751" y2="128" stroke="#2f7d4f" stroke-width="2.5" marker-end="url(#ar12g)"/>
  <line x1="717" y1="135" x2="751" y2="135" stroke="#2f7d4f" stroke-width="2.5" marker-end="url(#ar12g)"/>
  <line x1="717" y1="164" x2="751" y2="142" stroke="#2f7d4f" stroke-width="2.5" marker-end="url(#ar12g)"/>
  <rect x="755" y="78" width="150" height="114" rx="10" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <text x="830" y="112" text-anchor="middle" font-size="18" font-weight="800" fill="#245077">PostgreSQL</text>
  <text x="830" y="140" text-anchor="middle" font-size="16" fill="#404040">DB constraint</text>
  <text x="830" y="164" text-anchor="middle" font-size="16" fill="#404040">serialises</text>
  <line x1="905" y1="112" x2="939" y2="104" stroke="#2f7d4f" stroke-width="2.5" marker-end="url(#ar12g)"/>
  <line x1="905" y1="158" x2="939" y2="166" stroke="#e08a1e" stroke-width="2.5" marker-end="url(#ar12o)"/>
  <rect x="943" y="78" width="140" height="50" rx="9" fill="#d7f0e0" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="1013" y="110" text-anchor="middle" font-size="17" font-weight="800" fill="#1f6b40">1 wins (201)</text>
  <rect x="943" y="142" width="140" height="50" rx="9" fill="#fff7ef" stroke="#e08a1e" stroke-width="2.5"/>
  <text x="1013" y="174" text-anchor="middle" font-size="17" font-weight="800" fill="#b85a2b">49 → 409</text>
  <text x="832" y="246" text-anchor="middle" font-size="18" font-weight="800" fill="#1f6b40">Exactly one wins — proven by concurrency test</text>
</svg>`;

/* SVG 6 — NestJS request defence pipeline (Slide 13). */
const securityPipeline = () => `<svg viewBox="0 0 1110 140" width="1110" height="140" font-family="Arial">
  <defs><marker id="ar13" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#b85a2b"/></marker></defs>
  <rect x="4" y="4" width="1102" height="132" rx="12" fill="#f8fafc" stroke="#c9dbec" stroke-width="2"/>
  <text x="555" y="27" text-anchor="middle" font-size="17" font-weight="800" fill="#245077">NestJS Request Defence Pipeline — each layer owns one security job</text>

  <rect x="16" y="39" width="132" height="86" rx="10" fill="#fff" stroke="#5c6b7a" stroke-width="2.5"/>
  <text x="82" y="74" text-anchor="middle" font-size="18" font-weight="800" fill="#404040">Request</text>
  <text x="82" y="102" text-anchor="middle" font-size="16" fill="#555">HTTP in</text>
  <line x1="148" y1="82" x2="174" y2="82" stroke="#b85a2b" stroke-width="3" marker-end="url(#ar13)"/>

  <rect x="178" y="39" width="182" height="86" rx="10" fill="#f3f4f6" stroke="#5c6b7a" stroke-width="2.5"/>
  <text x="269" y="66" text-anchor="middle" font-size="18" font-weight="800" fill="#5c6b7a">Middleware</text>
  <text x="269" y="92" text-anchor="middle" font-size="16" fill="#555">CORS · logs</text>
  <text x="269" y="114" text-anchor="middle" font-size="16" fill="#555">no route meta</text>
  <line x1="360" y1="82" x2="386" y2="82" stroke="#b85a2b" stroke-width="3" marker-end="url(#ar13)"/>

  <rect x="390" y="39" width="226" height="86" rx="10" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <text x="503" y="66" text-anchor="middle" font-size="18" font-weight="800" fill="#245077">Guards (Ch 7)</text>
  <text x="503" y="92" text-anchor="middle" font-size="16" fill="#245077">no token → 401</text>
  <text x="503" y="114" text-anchor="middle" font-size="16" fill="#245077">wrong ID → 403</text>
  <line x1="616" y1="82" x2="642" y2="82" stroke="#b85a2b" stroke-width="3" marker-end="url(#ar13)"/>

  <rect x="646" y="39" width="226" height="86" rx="10" fill="#fdf0ee" stroke="#c0392b" stroke-width="2.5"/>
  <text x="759" y="66" text-anchor="middle" font-size="18" font-weight="800" fill="#a52a1d">Pipes (Ch 4)</text>
  <text x="759" y="92" text-anchor="middle" font-size="16" fill="#a52a1d">global whitelist</text>
  <text x="759" y="114" text-anchor="middle" font-size="16" fill="#a52a1d">strips extra fields</text>
  <line x1="872" y1="82" x2="898" y2="82" stroke="#b85a2b" stroke-width="3" marker-end="url(#ar13)"/>

  <rect x="902" y="39" width="192" height="86" rx="10" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="998" y="66" text-anchor="middle" font-size="18" font-weight="800" fill="#1f6b40">Controller</text>
  <text x="998" y="92" text-anchor="middle" font-size="16" fill="#1f6b40">trusted user</text>
  <text x="998" y="114" text-anchor="middle" font-size="16" fill="#1f6b40">clean DTO</text>
</svg>`;

/* SVG 7 — 100-point rubric weight bar (Slide 14). */
const rubricBar = () => {
  const segs = [
    [20, '20 · Core Rule', '#c0392b'],
    [20, '20 · Security', '#336791'],
    [15, '15 · Nest', '#e08a1e'],
    [15, '15 · Tests', '#2f7d4f'],
    [10, '10 Async', '#7d4e9a'],
    [10, '10 Ops', '#b85a2b'],
    [10, '10 Docs', '#5c6b7a'],
  ];
  let x = 10, bars = '';
  const totalW = 1090;
  segs.forEach(([pts, label, col]) => {
    const w = (pts / 100) * totalW;
    bars += `<rect x="${x}" y="34" width="${w - 3}" height="46" rx="6" fill="${col}"/>` +
      `<text x="${x + (w - 3) / 2}" y="63" text-anchor="middle" font-size="16" font-weight="800" fill="#fff">${label}</text>`;
    x += w;
  });
  return `<svg viewBox="0 0 1110 88" width="1110" height="88" font-family="Arial">
    <text x="228" y="22" text-anchor="middle" font-size="16" font-weight="800" fill="#245077">40 pts — Correctness &amp; Security</text>
    <text x="609" y="22" text-anchor="middle" font-size="16" font-weight="800" fill="#1f6b40">30 pts — Structure &amp; Tests</text>
    <text x="936" y="22" text-anchor="middle" font-size="16" font-weight="800" fill="#b85a2b">30 pts — Runtime &amp; Defence</text>
    ${bars}
  </svg>`;
};

/* Icon helpers for icards */
const icUsers = iconSvg('<path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/>', '#336791');
const icBolt = iconSvg('<polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"/>', '#c0392b');
const icClock = iconSvg('<circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/>', '#2f7d4f');
const icShield = iconSvg('<path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/>', '#c0392b');
const icLock = iconSvg('<rect x="3" y="11" width="18" height="11" rx="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/>', '#336791');
const icKey = iconSvg('<circle cx="7.5" cy="15.5" r="5.5"/><path d="M21 2l-9.6 9.6"/><path d="M15.5 7.5l3 3L22 7l-3-3"/>', '#b85a2b');
const icLayers = iconSvg('<polygon points="12 2 2 7 12 12 22 7 12 2"/><polyline points="2 17 12 22 22 17"/><polyline points="2 12 12 17 22 12"/>', '#336791');
const icAward = iconSvg('<circle cx="12" cy="8" r="7"/><polyline points="8.21 13.89 7 23 12 20 17 23 15.79 13.88"/>', '#e08a1e');

export const slides = lamDeck({ chuong: 'Section 0 — Why NestJS', bai: '0.2' }, [
  { cover: true, t: 'The course project:<br>your topic &amp; the<br>lab-booking capstone', sub: 'One milestone per chapter, one shared capstone —<br>built to defend in 7 minutes.' },

  { t: 'What you will get from this lesson', to: true, giua: true, body: `
<ul>
<li>Why we run <b>two projects side by side</b>: your topic + one shared capstone</li>
<li>Picking a <b>strong topic</b>: 5 curated ideas or your own (3 ingredients)</li>
<li>The <b>11 chapter milestones</b> and why your git history becomes portfolio proof</li>
<li>The <b>Chapter 12 lab-booking capstone</b>: actors, workflow, DB overlap rule &amp; production bar</li>
<li>The <b>100-point grading rubric</b> (live concurrency &amp; security checks) + 3-hour timed PE</li>
</ul>
${box('Core philosophy', 'Reading about guards teaches you the word “guard”. Writing the guard that stops a classmate from cancelling your booking teaches you Nest.', 'xanh')}` },

  { t: 'Everyday example first: reading vs building', body: `
${readVsBuild()}
<p style="font-size:23px;margin:0">Reading about guards teaches you the word <b>“guard”</b>. Writing the guard that stops a classmate from cancelling your booking teaches you <b>Nest</b>.</p>
${two(
  box('Why building works', 'Real constraints — permissions, concurrent requests, background jobs — force you to learn which Nest layer owns each job.', 'xanh'),
  box('How we put it to work', 'You do not wait until the end: you grow <b>your own project</b> every chapter, then build a shared <b>capstone</b> in Chapter 12.', 'lam')
)}` },

  { t: 'Two projects, running side by side', body: `
${twoTracks()}
${two(
  box('Project A — Your own topic (Ch 1–11)', 'You choose a domain you care about and ship <b>one milestone at the end of every chapter</b> — concrete “done when” checks every step.', 'lam'),
  box('Project B — Shared Capstone (Ch 12)', 'Every learner builds the <b>same lab-booking API brief</b> so the panel can grade fairly with one 100-point rubric.', '')
)}` },

  { t: 'Choose your topic: five curated options', body: `
${bang(['#', 'Topic', 'The hard part that makes it worth doing', 'Level'], [
  ['1', '<b>Clinic appointment API</b> — doctors, specialties, free slots, booking', 'Two patients must never hold the same slot', '★★'],
  ['2', '<b>Club event ticketing</b> — events, seat limits, check-in by QR code', 'Selling the last seat exactly once under load; idempotent check-in', '★★'],
  ['3', '<b>Equipment lending for a faculty</b> — cameras, laptops, borrow/return, fines', 'Overdue jobs on a schedule; ownership rules (borrower sees own loans)', '★★'],
  ['4', '<b>Internship job board</b> — companies post, students apply, mentors review CVs', 'Three roles with different permissions; file upload; status workflow', '★★★'],
  ['5', '<b>Group-project task tracker</b> — projects, tasks, comments, live updates', 'Real-time board over WebSocket; row-level permissions per project', '★★★'],
], { co: 18, crit: true })}
${box('Why every option has a “hard part”', 'Plain CRUD never tests Nest’s real strengths. Each topic above forces <b>roles, concurrency protection, and async or real-time work</b>.', 'lam')}` },

  { t: 'Or pitch your own topic: 3 mandatory ingredients', body: `
<p style="margin:0;font-size:22px">Bringing your own idea? The reviewer checks that your topic includes all three ingredients:</p>
${icards([
  [icUsers, '≥ 2 distinct roles', 'Different permissions and ownership rules (e.g. student vs lecturer) so guards and RBAC actually protect real actions.'],
  [icBolt, '≥ 1 concurrency rule', 'A rule concurrent requests can break — double booking, overselling the last seat — forcing DB-level enforcement.'],
  [icClock, '≥ 1 background job', 'Scheduled scans or retried queue jobs (reminders, overdue fines) so async workers and crons solve a real need.'],
], 3, { fs: 18 })}
${two(
  box('Already built an Express project (Node.js 0.4)?', 'You may <b>rewrite that exact topic in NestJS</b>. Comparing the two versions (line counts, where checks live, how tests look) is one of the best interview stories you can have.', 'xanh'),
  box('How topic approval works', 'Write your topic in the registration box below lesson 0.2 — the reviewer verifies all three ingredients before you start Chapter 1.', 'lam')
)}` },

  { t: 'Pitfall: picking a CRUD-only toy topic', body: `
${vsd(
  `<ul style="font-size:19px;margin:0;gap:6px">
<li><b>Example:</b> a personal to-do list for one user</li>
<li>Only <b>1 role</b> → role &amp; ownership guards feel pointless</li>
<li>No shared scarce resource → concurrency bugs never show up</li>
<li>No scheduled work → queue &amp; cron jobs are bolted on awkwardly</li>
<li><b>Outcome:</b> boilerplate that looks like a copied tutorial</li>
</ul>`,
  `<ul style="font-size:19px;margin:0;gap:6px">
<li><b>Example:</b> club event ticketing or clinic appointments</li>
<li><b>≥ 2 roles</b> → real default-deny, RBAC &amp; ownership guards</li>
<li><b>Last seat / single slot</b> → real DB constraint + concurrency test</li>
<li><b>Reminders / check-in</b> → real retried queue job + idempotency</li>
<li><b>Outcome:</b> a system you can defend in technical interviews</li>
</ul>`,
  '✗ Weak topic — plain CRUD',
  '✓ Strong topic — real NestJS domain'
)}
${box('Quick test before you register', 'Ask: <i>“What happens if 50 users hit the main endpoint in the same millisecond, and what should run while nobody is online?”</i> If both have clear answers, your topic is strong.', '')}` },

  { t: 'One milestone per chapter (Chapters 1–6)', body: `
${flow([
  { t: 'Ch 1', s: 'Skeleton', mau: '#336791' },
  { t: 'Ch 2', s: 'Modules', mau: '#336791' },
  { t: 'Ch 3', s: 'Pipeline', mau: '#e08a1e' },
  { t: 'Ch 4', s: 'DTOs + Docs', mau: '#e08a1e' },
  { t: 'Ch 5', s: 'Config + Log', mau: '#2f7d4f' },
  { t: 'Ch 6', s: 'PostgreSQL', mau: '#2f7d4f' },
], { w: 1110, h: 106, fs: 21 })}
${bang(['Ch', 'Milestone deliverable', 'Lesson'], [
  ['1', 'Skeleton + first in-memory resource', c('nst-1-6-moc-du-an')],
  ['2', 'Feature modules, dependency diagram', c('nst-2-8-moc-du-an')],
  ['3', 'Unified errors, timing interceptor, first guard', c('nst-3-8-moc-du-an')],
  ['4', 'DTOs, global whitelist, response DTOs, ' + c('/docs'), c('nst-4-6-moc-du-an')],
  ['5', 'Validated config, ' + c('.env.example') + ', JSON logs', c('nst-5-6-moc-du-an')],
  ['6', 'PostgreSQL + migrations, DB errors → HTTP codes', c('nst-6-7-moc-du-an')],
], { co: 18, crit: true })}
${box('First half of the build', 'By Chapter 6 your topic has clean feature modules, validated input/output, Swagger docs, structured logs, and a real PostgreSQL schema.', 'lam')}` },

  { t: 'One milestone per chapter (Chapters 7–11) & Git story', body: `
${bang(['Ch', 'Milestone deliverable', 'Lesson'], [
  ['7', 'Accounts, default-deny guard, roles + ownership', c('nst-7-7-moc-du-an')],
  ['8', 'Unit + e2e tests that catch real bugs', c('nst-8-6-moc-du-an')],
  ['9', 'One retried job, one cron', c('nst-9-5-moc-du-an')],
  ['10', 'One authenticated real-time feature', c('nst-10-6-moc-du-an')],
  ['11', 'Dockerfile, compose, CI badge', c('nst-11-6-moc-du-an')],
], { co: 18, crit: true })}
${gitTimeline()}
${box('Commit at every milestone', 'Each milestone lesson lists concrete <b>“done when”</b> checks. Commits like ' + c('milestone 4: DTOs + global whitelist') + ' turn your git history into a growth story that reviewers actually inspect.', 'xanh')}` },

  { t: 'The Chapter 12 capstone: Lab-Booking API', body: `
${hub(['Lab-Booking', 'Capstone'], [
  { t: 'Students', s: 'book rooms & cancel own', mau: '#336791' },
  { t: 'Lecturers', s: 'approve or reject own labs', mau: '#e08a1e' },
  { t: 'Admins', s: 'rooms & opening hours', mau: '#b85a2b' },
  { t: 'No Overlap', s: 'DB-enforced core rule', mau: '#c0392b' },
  { t: 'Reminders', s: 'day-before async job', mau: '#2f7d4f' },
  { t: 'Production Bar', s: 'OpenAPI · CI · Docker · logs', mau: '#336791' },
], { w: 1110, h: 405, bw: 290, bh: 78, fs: 20 })}
${box('One domain across three courses', 'Same brief as <b>Project 1</b> of the Node path, <b>LabFlow</b> (API Design), and <b>Systematic Debugging Ch 12</b> — what you build here is the system you later debug and extend.', 'lam')}` },

  { t: 'Capstone workflow: booking states & non-functionals', body: `
${bookingFlow()}
${two(
  box('Three actors, clear boundaries', '<b>Students</b> book rooms &amp; cancel their own before start; <b>Lecturers</b> approve/reject bookings for their labs; <b>Admins</b> manage rooms &amp; opening hours.', 'lam'),
  box('Non-functional requirements', '<b>OpenAPI docs</b>, unit + e2e tests in <b>CI</b>, <b>Docker Compose</b> up in one command, structured <b>JSON logs</b>, and a <b>health check</b>.', 'xanh')
)}` },

  { t: 'The core rule under fire: 50 concurrent requests', body: `
${concurrencyBattle()}
${two(
  box('What the panel runs live (20 points)', 'A script fires <b>50 concurrent requests</b> for the exact same room and time slot. <b>Exactly one must win</b> — the other 49 must fail cleanly without double booking.', 'do2'),
  box('How you prove it before defence', 'Enforce the overlap rule <b>inside PostgreSQL</b> (never trust an app-side check alone) and back it with an automated <b>concurrency test</b>.', 'xanh')
)}` },

  { t: 'Panel security checks: attacker’s view & Nest defence', body: `
<p style="margin:0;font-size:22px">Security carries <b>20 points</b> — and the panel actively tries to break your API during defence:</p>
${icards([
  [icShield, 'Mass assignment', '<b>Attack:</b> send extra fields like ' + c('role') + ' or ' + c('status: "APPROVED"') + '.<br><b>Defence:</b> DTOs + global whitelist (Ch 4).'],
  [icLock, 'Another user’s ID', '<b>Attack:</b> Student A cancels or views Student B’s booking ID.<br><b>Defence:</b> ownership &amp; role checks (Ch 7).'],
  [icKey, 'Missing token', '<b>Attack:</b> hit a route without an auth token.<br><b>Defence:</b> default-deny global guard (Ch 7).'],
], 3, { fs: 18 })}
${securityPipeline()}
${box('Nest structure question the panel WILL ask (15 points)', '<i>“Why is this check a Guard and not Middleware — or a Pipe?”</i> Good Nest structure puts modules, providers, guards, pipes, and interceptors in the <b>exact layer</b> that owns each concern.', 'lam')}` },

  { t: 'How the capstone is graded (100 points)', body: `
${rubricBar()}
${bang(['Criterion', 'Pts', 'What the panel checks live'], [
  ['Correctness of core rule (no double booking / overselling)', '<b>20</b>', 'A script sends 50 concurrent requests live; exactly one wins'],
  ['Security: default-deny auth, roles, ownership, validation', '<b>20</b>', 'Panel tries mass assignment, another user’s id, a missing token'],
  ['Nest structure: modules, providers, right layer per concern', '<b>15</b>', '“Why is this a guard and not middleware?”'],
  ['Tests: unit + e2e, run in CI', '<b>15</b>', 'CI green; one test is broken on purpose — does it go red?'],
  ['Async + real time: queue job with retry, live update', '<b>10</b>', 'Kill the worker mid-job; no duplicate notification'],
  ['Operations: Docker, health check, config, logs', '<b>10</b>', c('docker compose up') + ' on a clean machine'],
  ['Docs and defence: OpenAPI, README in English, answers', '<b>10</b>', '7-minute demo + questions'],
], { co: 17, crit: true })}` },

  { t: 'Defence day — and the 3-hour timed PE exam', body: `
${flow([
  { t: '1. Clean Boot', s: 'docker compose up', mau: '#336791' },
  { t: '2. Stress Test', s: '50 reqs · security', mau: '#c0392b' },
  { t: '3. Honest CI', s: 'break 1 → red', mau: '#e08a1e' },
  { t: '4. 7-Min Demo', s: 'OpenAPI + Q&amp;A', mau: '#b85a2b' },
  { t: '5. Debug 12.1', s: 'hunt 10 lab bugs', mau: '#2f7d4f' },
], { w: 1110, h: 102, fs: 21 })}
${two(
  box('Live defence checklist', steps([
    '<b>Clean boot:</b> ' + c('docker compose up') + ' starts API, DB &amp; health check on a fresh machine',
    '<b>Live stress &amp; chaos:</b> 50 concurrent bookings, security probes, kill worker mid-job (no duplicate alert)',
    '<b>Test honesty:</b> break one test on purpose — CI must turn red',
    '<b>7-minute demo + Q&amp;A:</b> OpenAPI docs, English README, justify your Nest layers',
  ]), 'lam'),
  cot(
    box('Timed PE-style option (3 hours)', `<p style="margin:0 0 6px;font-size:20px">Like a university Practical Exam (PE):</p><ul style="font-size:19px;margin:0;gap:5px">
<li><b>Starter repo</b> provided at minute 0</li>
<li>Implement <b>booking + approval</b></li>
<li>Enforce the <b>no-overlap rule</b></li>
<li>Pass <b>three e2e tests</b></li>
</ul>`, ''),
    box('What happens after Chapter 12?', 'Move straight to <b>Systematic Debugging 12.1</b> — a lab-booking app planted with <b>10 real bugs</b> in the exact domain you built here.', 'xanh')
  )
)}` },

  { t: 'Exercise (10 min): register your topic now', body: `
${flow([
  { t: '1. Pick or Pitch', s: '5 ideas or 3-line brief', mau: '#336791' },
  { t: '2. Create Repo', s: 'empty git repo + README', mau: '#e08a1e' },
  { t: '3. Submit Topic', s: 'box below lesson 0.2', mau: '#b85a2b' },
  { t: '4. Reviewer Gate', s: 'roles · rule · bg job', mau: '#2f7d4f' },
], { w: 1110, h: 102, fs: 21 })}
${two(
  cot(
    `<p style="margin:0;font-size:22px"><b>Do it now — before starting Chapter 1:</b></p>`,
    steps([
      'Pick one of the <b>5 topics</b> — or write your own in <b>three lines</b>: who uses it, what they do, which rule must never break.',
      'Create an empty <b>git repository</b> named after your topic and add a ' + c('README.md') + ' with those three lines.',
      'Submit your topic in the <b>registration box</b> below lesson 0.2 so the reviewer can check all three ingredients.',
    ])
  ),
  cot(
    box('Worked example — 3-line README.md', `<p style="margin:0;font-size:19px;line-height:1.45"><b>Who:</b> Patients, doctors, and clinic admins.<br><b>What:</b> Patients book free slots; doctors manage schedules; reminders run nightly.<br><b>Never break:</b> Two patients can never hold the same doctor’s time slot.</p>`, 'xanh'),
    box('Reviewer check (all 3 required)', `<p style="margin:0;font-size:19px;line-height:1.45">✓ <b>≥ 2 roles:</b> patient, doctor, admin<br>✓ <b>Concurrency rule:</b> one patient per slot<br>✓ <b>Background job:</b> nightly reminder cron</p>`, 'lam')
  )
)}` },

  { t: 'Check yourself', to: true, giua: true, body: `
<ol>
<li>What <b>three mandatory ingredients</b> must a custom project topic have — and why?</li>
<li>Why should you commit at every milestone (e.g. ${c('milestone 4: DTOs + global whitelist')}) instead of pushing one big commit at the end?</li>
<li>In the 100-point capstone rubric, which <b>two criteria carry 20 points each</b>, and how does the panel test them live?</li>
</ol>
${box('Answers', '1) ≥ 2 roles, ≥ 1 concurrency-sensitive rule, and ≥ 1 background job — so guards, DB constraints, and queues solve real problems. 2) Each milestone proves concrete “done when” progress and turns your git log into an evolution story reviewers inspect. 3) Core rule correctness (50 concurrent requests live, exactly 1 wins) and Security (mass assignment, another user’s ID, missing token).', 'xanh')}` },

  { t: 'Summary', body: `
${icards([
  [icLayers, 'Two parallel projects', 'Your own topic (<b>11 chapter milestones</b>) + the shared <b>lab-booking capstone</b> (Ch 12).'],
  [icUsers, 'Three topic ingredients', 'Every topic needs <b>≥ 2 roles</b>, a <b>concurrency rule</b>, and a <b>background job</b> (Express rewrites welcome).'],
  [icShield, 'Capstone core & workflow', 'Students book, lecturers approve/reject, admins manage rooms; <b>PostgreSQL</b> enforces zero overlap.'],
  [icAward, '100-point rubric & PE', '<b>40 pts</b> correctness + security, <b>30 pts</b> structure + CI tests, <b>30 pts</b> async, ops &amp; 7-min defence (+ 3-hr PE).'],
], 2, { fs: 19 })}
${two(
  box('Action item (10 min)', 'Create your topic git repo, write the 3-line ' + c('README.md') + ', and submit it in the registration box below lesson 0.2.', 'xanh'),
  box('Cross-course links', '<b>Node.js 0.4</b> (rewrite your Express project in Nest) · <b>Systematic Debugging 12.1</b> (hunt 10 bugs in a lab-booking app).', 'lam')
)}` },
]);
