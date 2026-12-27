/**
 * nst-02-3 — NestJS · Chapter 2 · Lesson 2.3 "Modules: imports, exports, encapsulation, global modules and circular dependencies".
 * Source: ngu-canh/bai-web.html (Node 22 · Nest 12 real outputs).
 */
import { lamDeck, ts, term, runTs, bang, two, cot, box, steps, icards, iconSvg, vsd, c, cap } from './_nst-chung.mjs';

export const deck = {
  key: 'nst-02-3',
  code: 'NEST 2.3',
  title: 'Modules: imports, exports, encapsulation & cycles',
  sub: 'imports · exports · encapsulation · @Global · re-export · circular dependencies',
};

/* SVG 1 — Everyday metaphor: a module is a wall with one door. */
const wallDoor = () => `<svg viewBox="0 0 1110 258" width="1110" height="258" font-family="Arial">
  <defs><marker id="m-wall" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#2f7d4f"/></marker></defs>
  <rect x="10" y="10" width="440" height="238" rx="14" fill="#eef4fa" stroke="#336791" stroke-width="3"/>
  <rect x="10" y="10" width="440" height="44" rx="12" fill="#336791"/>
  <rect x="10" y="42" width="440" height="12" fill="#336791"/>
  <text x="230" y="39" text-anchor="middle" font-size="22" font-weight="800" fill="#fff">RoomsModule</text>
  <rect x="30" y="72" width="320" height="68" rx="10" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="190" y="102" text-anchor="middle" font-size="20" font-weight="800" fill="#1f6b40">RoomsService</text>
  <text x="190" y="126" text-anchor="middle" font-size="16" fill="#555">in providers + exports</text>
  <rect x="30" y="158" width="320" height="68" rx="10" fill="#fdf0ee" stroke="#c0392b" stroke-width="2" stroke-dasharray="6 4"/>
  <text x="190" y="188" text-anchor="middle" font-size="19" font-weight="800" fill="#a52a1d">RoomsRepo (private)</text>
  <text x="190" y="212" text-anchor="middle" font-size="16" fill="#555">stays behind the wall</text>
  <line x1="450" y1="55" x2="450" y2="82" stroke="#b85a2b" stroke-width="8"/>
  <line x1="450" y1="130" x2="450" y2="236" stroke="#b85a2b" stroke-width="8"/>
  <line x1="350" y1="106" x2="392" y2="106" stroke="#2f7d4f" stroke-width="3.5"/>
  <rect x="394" y="82" width="102" height="48" rx="8" fill="#2f7d4f"/>
  <text x="445" y="112" text-anchor="middle" font-size="18" font-weight="800" fill="#fff">exports</text>
  <line x1="350" y1="192" x2="422" y2="192" stroke="#c0392b" stroke-width="2.5" stroke-dasharray="5 4"/>
  <circle cx="432" cy="192" r="12" fill="#c0392b"/>
  <text x="432" y="198" text-anchor="middle" font-size="17" font-weight="800" fill="#fff">✗</text>
  <line x1="498" y1="106" x2="686" y2="106" stroke="#2f7d4f" stroke-width="4" marker-end="url(#m-wall)"/>
  <text x="592" y="76" text-anchor="middle" font-size="17" font-weight="800" fill="#1f6b40">imports:</text>
  <text x="592" y="96" text-anchor="middle" font-size="16" font-weight="700" fill="#1f6b40" font-family="Menlo,monospace">[RoomsModule]</text>
  <text x="592" y="132" text-anchor="middle" font-size="16" fill="#555">shared instance #1</text>
  <rect x="694" y="10" width="406" height="238" rx="14" fill="#fff7ef" stroke="#e08a1e" stroke-width="3"/>
  <rect x="694" y="10" width="406" height="44" rx="12" fill="#e08a1e"/>
  <rect x="694" y="42" width="406" height="12" fill="#e08a1e"/>
  <text x="897" y="39" text-anchor="middle" font-size="22" font-weight="800" fill="#fff">BookingsModule</text>
  <rect x="718" y="72" width="358" height="82" rx="10" fill="#fff" stroke="#b85a2b" stroke-width="2"/>
  <text x="897" y="104" text-anchor="middle" font-size="20" font-weight="800" fill="#b85a2b">BookingsService</text>
  <text x="897" y="134" text-anchor="middle" font-size="16" fill="#333" font-family="Menlo,monospace">constructor(rooms: RoomsService)</text>
  <text x="897" y="192" text-anchor="middle" font-size="17" font-weight="800" fill="#a52a1d">Cannot inject RoomsRepo</text>
  <text x="897" y="218" text-anchor="middle" font-size="16" fill="#666">Rooms team can refactor it freely</text>
</svg>`;

/* SVG 2 — Three allowed visibility sources vs blocked private provider. */
const visibilityMap = () => `<svg viewBox="0 0 1110 210" width="1110" height="210" font-family="Arial">
  <defs>
    <marker id="m-v1" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#336791"/></marker>
    <marker id="m-v2" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#2f7d4f"/></marker>
    <marker id="m-v3" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#e08a1e"/></marker>
  </defs>
  <rect x="10" y="8" width="390" height="54" rx="10" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <text x="26" y="42" font-size="19" font-weight="800" fill="#245077">1. Own providers</text>
  <text x="384" y="41" text-anchor="end" font-size="16" fill="#555" font-family="Menlo,monospace">BookingsService</text>
  <rect x="10" y="78" width="390" height="54" rx="10" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="26" y="112" font-size="19" font-weight="800" fill="#1f6b40">2. Imported exports</text>
  <text x="384" y="111" text-anchor="end" font-size="16" fill="#555" font-family="Menlo,monospace">RoomsService</text>
  <rect x="10" y="148" width="390" height="54" rx="10" fill="#fff7ef" stroke="#e08a1e" stroke-width="2.5"/>
  <text x="26" y="182" font-size="19" font-weight="800" fill="#b85a2b">3. @Global() exports</text>
  <text x="384" y="181" text-anchor="end" font-size="16" fill="#555" font-family="Menlo,monospace">Clock</text>
  <path d="M402,35 L474,78" stroke="#336791" stroke-width="3" marker-end="url(#m-v1)"/>
  <path d="M402,105 L474,105" stroke="#2f7d4f" stroke-width="3" marker-end="url(#m-v2)"/>
  <path d="M402,175 L474,132" stroke="#e08a1e" stroke-width="3" marker-end="url(#m-v3)"/>
  <rect x="480" y="34" width="300" height="142" rx="14" fill="#fffaf5" stroke="#b85a2b" stroke-width="3.5"/>
  <text x="630" y="78" text-anchor="middle" font-size="22" font-weight="800" fill="#b85a2b">BookingsModule</text>
  <text x="630" y="110" text-anchor="middle" font-size="19" font-weight="700" fill="#404040">DI lookup scope</text>
  <text x="630" y="140" text-anchor="middle" font-size="16" fill="#666">sees only these 3 sources</text>
  <line x1="782" y1="105" x2="854" y2="105" stroke="#c0392b" stroke-width="3" stroke-dasharray="6 4"/>
  <circle cx="818" cy="105" r="16" fill="#c0392b"/>
  <text x="818" y="112" text-anchor="middle" font-size="20" font-weight="800" fill="#fff">✗</text>
  <rect x="858" y="44" width="242" height="122" rx="12" fill="#fdf0ee" stroke="#c0392b" stroke-width="2.5" stroke-dasharray="6 4"/>
  <text x="979" y="80" text-anchor="middle" font-size="19" font-weight="800" fill="#a52a1d">Hidden (private)</text>
  <text x="979" y="110" text-anchor="middle" font-size="17" fill="#333" font-family="Menlo,monospace">RoomsRepo</text>
  <text x="979" y="138" text-anchor="middle" font-size="16" fill="#666">not in exports</text>
</svg>`;

/* SVG 3 — Dissecting "Nest can't resolve dependencies" into 3 parts. */
const errorAnatomy = () => `<svg viewBox="0 0 1110 212" width="1110" height="212" font-family="Arial">
  <rect x="10" y="6" width="1090" height="88" rx="10" fill="#0f1720"/>
  <text x="28" y="38" font-size="16" fill="#d6dde6" font-family="Menlo,monospace">Nest can't resolve dependencies of the <tspan fill="#79c0ff" font-weight="700">BookingsService</tspan> (?).</text>
  <line x1="403" y1="45" x2="547" y2="45" stroke="#79c0ff" stroke-width="2.5"/>
  <text x="28" y="72" font-size="16" fill="#d6dde6" font-family="Menlo,monospace">Make sure that argument <tspan fill="#ffd54f" font-weight="700">RoomsService at index [0]</tspan> is available in the <tspan fill="#ff7b72" font-weight="700">BookingsModule</tspan> module.</text>
  <line x1="259" y1="79" x2="499" y2="79" stroke="#ffd54f" stroke-width="2.5"/>
  <line x1="701" y1="79" x2="836" y2="79" stroke="#ff7b72" stroke-width="2.5"/>
  <polygon points="544,98 566,98 555,110" fill="#8c8c8c"/>
  <rect x="10" y="114" width="345" height="90" rx="10" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <text x="182" y="142" text-anchor="middle" font-size="17" font-weight="800" fill="#245077">1. WHO needs a dependency</text>
  <text x="182" y="168" text-anchor="middle" font-size="18" font-weight="700" fill="#262626" font-family="Menlo,monospace">BookingsService</text>
  <text x="182" y="192" text-anchor="middle" font-size="16" fill="#555">the class Nest is building</text>
  <rect x="375" y="114" width="360" height="90" rx="10" fill="#fff7ef" stroke="#e08a1e" stroke-width="2.5"/>
  <text x="555" y="142" text-anchor="middle" font-size="17" font-weight="800" fill="#b85a2b">2. WHICH argument failed</text>
  <text x="555" y="168" text-anchor="middle" font-size="17" font-weight="700" fill="#262626" font-family="Menlo,monospace">RoomsService at index [0]</text>
  <text x="555" y="192" text-anchor="middle" font-size="16" fill="#555">class name printed → metadata OK</text>
  <rect x="755" y="114" width="345" height="90" rx="10" fill="#fdf0ee" stroke="#c0392b" stroke-width="2.5"/>
  <text x="928" y="142" text-anchor="middle" font-size="17" font-weight="800" fill="#a52a1d">3. WHERE Nest looked</text>
  <text x="928" y="168" text-anchor="middle" font-size="18" font-weight="700" fill="#262626" font-family="Menlo,monospace">BookingsModule</text>
  <text x="928" y="192" text-anchor="middle" font-size="16" fill="#555">instance #1 exists behind the wall</text>
</svg>`;

/* SVG 4 — Experiment 2: duplicate provider silently creates two instances. */
const splitState = () => `<svg viewBox="0 0 1110 198" width="1110" height="198" font-family="Arial">
  <rect x="10" y="8" width="495" height="182" rx="12" fill="#eef4fa" stroke="#336791" stroke-width="3"/>
  <text x="257" y="38" text-anchor="middle" font-size="21" font-weight="800" fill="#245077">RoomsModule</text>
  <rect x="36" y="54" width="443" height="72" rx="10" fill="#fff" stroke="#336791" stroke-width="2"/>
  <text x="257" y="84" text-anchor="middle" font-size="20" font-weight="800" fill="#245077">RoomsService #1</text>
  <text x="257" y="112" text-anchor="middle" font-size="17" fill="#555">POST /rooms creates new rooms here</text>
  <text x="257" y="164" text-anchor="middle" font-size="17" font-weight="700" fill="#1f6b40">RoomsController injects #1</text>
  <line x1="555" y1="14" x2="555" y2="184" stroke="#c0392b" stroke-width="3" stroke-dasharray="6 5"/>
  <circle cx="555" cy="98" r="24" fill="#c0392b"/>
  <text x="555" y="108" text-anchor="middle" font-size="28" font-weight="800" fill="#fff">≠</text>
  <rect x="605" y="8" width="495" height="182" rx="12" fill="#fdf0ee" stroke="#c0392b" stroke-width="3"/>
  <text x="852" y="38" text-anchor="middle" font-size="20" font-weight="800" fill="#a52a1d">BookingsModule (re-listed RoomsService!)</text>
  <rect x="631" y="54" width="443" height="72" rx="10" fill="#fff" stroke="#c0392b" stroke-width="2"/>
  <text x="852" y="84" text-anchor="middle" font-size="20" font-weight="800" fill="#c0392b">RoomsService #2</text>
  <text x="852" y="112" text-anchor="middle" font-size="17" fill="#555">BookingsService checks here → "no such room"</text>
  <text x="852" y="164" text-anchor="middle" font-size="17" font-weight="700" fill="#a52a1d">Compiles &amp; starts with ZERO warnings</text>
</svg>`;

/* SVG 5 — @Global() broadcast vs Re-export forwarding. */
const globalVsReexport = () => `<svg viewBox="0 0 1110 172" width="1110" height="172" font-family="Arial">
  <defs>
    <marker id="m-gl" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#e08a1e"/></marker>
    <marker id="m-re" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#336791"/></marker>
  </defs>
  <rect x="10" y="6" width="525" height="160" rx="12" fill="#fff7ef" stroke="#e08a1e" stroke-width="2.5"/>
  <text x="272" y="33" text-anchor="middle" font-size="18" font-weight="800" fill="#b85a2b">@Global() — import once, visible everywhere</text>
  <rect x="28" y="54" width="186" height="92" rx="10" fill="#fff" stroke="#e08a1e" stroke-width="2.5"/>
  <text x="121" y="86" text-anchor="middle" font-size="18" font-weight="800" fill="#b85a2b">CoreModule</text>
  <text x="121" y="112" text-anchor="middle" font-size="16" fill="#555">@Global()</text>
  <text x="121" y="134" text-anchor="middle" font-size="16" fill="#333" font-family="Menlo,monospace">Clock</text>
  <line x1="216" y1="84" x2="314" y2="70" stroke="#e08a1e" stroke-width="3" marker-end="url(#m-gl)"/>
  <line x1="216" y1="116" x2="314" y2="128" stroke="#e08a1e" stroke-width="3" marker-end="url(#m-gl)"/>
  <rect x="320" y="48" width="195" height="44" rx="8" fill="#fff" stroke="#b85a2b" stroke-width="2"/>
  <text x="417" y="76" text-anchor="middle" font-size="17" font-weight="700" fill="#404040">ReportModule</text>
  <rect x="320" y="106" width="195" height="44" rx="8" fill="#fff" stroke="#b85a2b" stroke-width="2"/>
  <text x="417" y="134" text-anchor="middle" font-size="17" font-weight="700" fill="#404040">Any other module</text>
  <rect x="560" y="6" width="540" height="160" rx="12" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <text x="830" y="33" text-anchor="middle" font-size="18" font-weight="800" fill="#245077">Re-export — bundle modules behind one door</text>
  <rect x="576" y="60" width="136" height="82" rx="10" fill="#fff" stroke="#336791" stroke-width="2"/>
  <text x="644" y="92" text-anchor="middle" font-size="17" font-weight="800" fill="#245077">MailModule</text>
  <text x="644" y="120" text-anchor="middle" font-size="16" fill="#555" font-family="Menlo,monospace">Mailer</text>
  <line x1="714" y1="101" x2="744" y2="101" stroke="#336791" stroke-width="3" marker-end="url(#m-re)"/>
  <rect x="750" y="60" width="152" height="82" rx="10" fill="#fff" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="826" y="92" text-anchor="middle" font-size="17" font-weight="800" fill="#1f6b40">SharedModule</text>
  <text x="826" y="120" text-anchor="middle" font-size="16" fill="#555">re-exports it</text>
  <line x1="904" y1="101" x2="934" y2="101" stroke="#336791" stroke-width="3" marker-end="url(#m-re)"/>
  <rect x="940" y="60" width="146" height="82" rx="10" fill="#fff" stroke="#336791" stroke-width="2"/>
  <text x="1013" y="92" text-anchor="middle" font-size="17" font-weight="800" fill="#245077">ReportModule</text>
  <text x="1013" y="120" text-anchor="middle" font-size="16" fill="#555">sees Mailer</text>
</svg>`;

/* SVG 6 — Circular dependency in ESM (fits left column of r46, 430px wide). */
const esmCycle = () => `<svg viewBox="0 0 430 220" width="430" height="220" font-family="Arial">
  <defs><marker id="m-cy" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#c0392b"/></marker></defs>
  <rect x="25" y="8" width="380" height="62" rx="10" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <text x="215" y="34" text-anchor="middle" font-size="19" font-weight="800" fill="#245077">UsersModule</text>
  <text x="215" y="58" text-anchor="middle" font-size="16" fill="#555">needs AuthService on register</text>
  <rect x="25" y="150" width="380" height="62" rx="10" fill="#fff7ef" stroke="#e08a1e" stroke-width="2.5"/>
  <text x="215" y="176" text-anchor="middle" font-size="19" font-weight="800" fill="#b85a2b">AuthModule</text>
  <text x="215" y="200" text-anchor="middle" font-size="16" fill="#555">needs UsersService on login</text>
  <line x1="120" y1="72" x2="120" y2="144" stroke="#c0392b" stroke-width="3.5" marker-end="url(#m-cy)"/>
  <text x="106" y="114" text-anchor="end" font-size="16" font-weight="700" fill="#c0392b">imports</text>
  <line x1="310" y1="148" x2="310" y2="76" stroke="#c0392b" stroke-width="3.5" marker-end="url(#m-cy)"/>
  <text x="324" y="114" text-anchor="start" font-size="16" font-weight="700" fill="#c0392b">imports</text>
  <rect x="148" y="92" width="134" height="34" rx="8" fill="#fdf0ee" stroke="#c0392b" stroke-width="2"/>
  <text x="215" y="115" text-anchor="middle" font-size="16" font-weight="800" fill="#a52a1d">ESM crash!</text>
</svg>`;

/* SVG 7 — Before (cycle) -> After (extract 3rd module, DAG). */
const breakCycle = () => `<svg viewBox="0 0 1110 136" width="1110" height="136" font-family="Arial">
  <defs>
    <marker id="m-bc-r" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#c0392b"/></marker>
    <marker id="m-bc-g" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#2f7d4f"/></marker>
    <marker id="m-bc-o" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#e08a1e"/></marker>
  </defs>
  <rect x="8" y="4" width="368" height="128" rx="12" fill="#fdf0ee" stroke="#c0392b" stroke-width="2.5"/>
  <text x="192" y="28" text-anchor="middle" font-size="18" font-weight="800" fill="#a52a1d">✗ Before: circular graph</text>
  <rect x="26" y="48" width="134" height="56" rx="8" fill="#fff" stroke="#c0392b" stroke-width="2"/>
  <text x="93" y="82" text-anchor="middle" font-size="17" font-weight="800" fill="#333">UsersModule</text>
  <rect x="224" y="48" width="134" height="56" rx="8" fill="#fff" stroke="#c0392b" stroke-width="2"/>
  <text x="291" y="82" text-anchor="middle" font-size="17" font-weight="800" fill="#333">AuthModule</text>
  <line x1="162" y1="66" x2="220" y2="66" stroke="#c0392b" stroke-width="2.5" marker-end="url(#m-bc-r)"/>
  <line x1="222" y1="88" x2="164" y2="88" stroke="#c0392b" stroke-width="2.5" marker-end="url(#m-bc-r)"/>
  <line x1="386" y1="68" x2="438" y2="68" stroke="#e08a1e" stroke-width="4" marker-end="url(#m-bc-o)"/>
  <rect x="450" y="4" width="652" height="128" rx="12" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="776" y="28" text-anchor="middle" font-size="18" font-weight="800" fill="#1f6b40">✓ After: extract CryptoModule (no cycle)</text>
  <rect x="470" y="42" width="158" height="56" rx="8" fill="#fff" stroke="#2f7d4f" stroke-width="2"/>
  <text x="549" y="66" text-anchor="middle" font-size="17" font-weight="800" fill="#1f6b40">AuthModule</text>
  <text x="549" y="88" text-anchor="middle" font-size="16" fill="#555">AuthService</text>
  <line x1="630" y1="70" x2="684" y2="70" stroke="#2f7d4f" stroke-width="3" marker-end="url(#m-bc-g)"/>
  <rect x="690" y="42" width="166" height="56" rx="8" fill="#fff" stroke="#2f7d4f" stroke-width="2"/>
  <text x="773" y="66" text-anchor="middle" font-size="17" font-weight="800" fill="#1f6b40">UsersModule</text>
  <text x="773" y="88" text-anchor="middle" font-size="16" fill="#555">UsersService</text>
  <line x1="858" y1="70" x2="912" y2="70" stroke="#2f7d4f" stroke-width="3" marker-end="url(#m-bc-g)"/>
  <rect x="918" y="42" width="166" height="56" rx="8" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <text x="1001" y="66" text-anchor="middle" font-size="17" font-weight="800" fill="#245077">CryptoModule</text>
  <text x="1001" y="88" text-anchor="middle" font-size="16" fill="#555">PasswordService</text>
  <path d="M549,100 Q775,130 996,100" fill="none" stroke="#2f7d4f" stroke-width="2.5" stroke-dasharray="6 4" marker-end="url(#m-bc-g)"/>
</svg>`;

/* Thin-stroke Lucide-style icons for icards. */
const icoShield = iconSvg('<path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/>', '#336791');
const icoAlert = iconSvg('<circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/>', '#c0392b');
const icoGlobe = iconSvg('<circle cx="12" cy="12" r="10"/><line x1="2" y1="12" x2="22" y2="12"/><path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z"/>', '#e08a1e');
const icoCycle = iconSvg('<polyline points="23 4 23 10 17 10"/><polyline points="1 20 1 14 7 14"/><path d="M3.51 9a9 9 0 0 1 14.85-3.36L23 10M1 14l4.64 4.36A9 9 0 0 0 20.49 15"/>', '#2f7d4f');
const icoCopy = iconSvg('<rect x="9" y="9" width="13" height="13" rx="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/>', '#c0392b');
const icoDb = iconSvg('<ellipse cx="12" cy="5" rx="9" ry="3"/><path d="M21 12c0 1.66-4 3-9 3s-9-1.34-9-3"/><path d="M3 5v14c0 1.66 4 3 9 3s9-1.34 9-3V5"/>', '#b85a2b');
const icoLayers = iconSvg('<polygon points="12 2 2 7 12 12 22 7 12 2"/><polyline points="2 17 12 22 22 17"/><polyline points="2 12 12 17 22 12"/>', '#336791');
const icoCheck = iconSvg('<path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"/><polyline points="22 4 12 14.01 9 11.01"/>', '#2f7d4f');
const icoGraph = iconSvg('<circle cx="18" cy="5" r="3"/><circle cx="6" cy="12" r="3"/><circle cx="18" cy="19" r="3"/><line x1="8.59" y1="13.51" x2="15.42" y2="17.49"/><line x1="15.41" y1="6.51" x2="8.59" y2="10.49"/>', '#336791');

export const slides = lamDeck({ chuong: 'Chapter 2 — Modules and the DI…', bai: '2.3' }, [
  {
    cover: true,
    t: 'Modules: imports, exports,<br>encapsulation & cycles',
    sub: 'A module is a wall with one door —<br>global modules, re-exports, and circular dependencies in ESM.',
  },

  {
    t: 'What you will get from this lesson',
    giua: true,
    body: icards([
      [icoShield, 'Module encapsulation', 'Why providers stay private by default, and the 3-part rule for what a module can see.'],
      [icoAlert, 'Reading DI errors & traps', 'How to dissect <b>"Nest can\'t resolve"</b> and why listing a provider twice silently splits state.'],
      [icoGlobe, '@Global() and re-export', 'How to share infrastructure globally or bundle modules cleanly behind one import.'],
      [icoCycle, 'Circular dependencies in ESM', 'Why <b>forwardRef</b> alone still crashes in ESM, how <b>Ref&lt;T&gt;</b> works, and the real architectural fix.'],
    ], 2, { fs: 21 }) +
      box('From Lesson 2.2 to 2.3', 'Our 52-line DIY container let everybody see everything. Real NestJS builds a <b>wall around every module</b> — this lesson breaks that wall in every common way and reads the real output each time.', 'lam'),
  },

  {
    t: 'Everyday example first: a wall with one door',
    body: wallDoor() +
      `<p style="font-size:23px;margin:0">Think of a module as a <b>department office with a single service counter</b> (${c('exports')}). Other teams walk up to the counter (${c('imports')}); nobody enters the back office (${c('RoomsRepo')}).</p>` +
      two(
        box('Why the wall matters', 'Keeps a <b>60-module codebase</b> from becoming one big bag of services — internals change safely.', 'xanh'),
        box('The one rule to remember', '<b>Visible</b> = own providers + imported modules\' exports + ' + c('@Global()') + ' modules.', 'lam'),
      ),
  },

  {
    t: 'Visibility rule: what a module can see',
    body: visibilityMap() +
      bang(
        ['Source', 'How it becomes visible', 'Example in this lesson'],
        [
          ['Own providers', 'Listed in this module\'s ' + c('providers: [...]'), c('BookingsService') + ' inside ' + c('BookingsModule')],
          ['Imported exports', 'Another module lists it in ' + c('exports') + ' AND you list that module in ' + c('imports'), c('RoomsService') + ' exported by ' + c('RoomsModule')],
          ['@Global() exports', 'Exported by a ' + c('@Global()') + ' module imported once (usually in ' + c('AppModule') + ')', c('Clock') + ' from ' + c('CoreModule')],
          ['Un-exported provider', '<span class="do">Never visible outside</span> — even if its module is imported', c('RoomsRepo') + ' stays private inside ' + c('RoomsModule')],
        ],
        { crit: true, co: 19 },
      ),
  },

  {
    t: 'Experiment 1: RoomsModule and BookingsModule',
    body: two(
      ts(`// rooms.module.ts
let dem = 0;
@Injectable() export class RoomsService {
  readonly so = ++dem;
  constructor() {
    console.log(\`  tạo RoomsService #\${this.so}\`);
  }
  tonTai(id: number) { return id <= 3; }
}
@Injectable() export class RoomsRepo {}
@Module({ providers: [RoomsService, RoomsRepo],
  exports: process.env.EXPORT === '1'
    ? [RoomsService] : [] })
export class RoomsModule {}`, { sm: true, hl: [4, 12, 13] }),
      ts(`// bookings.module.ts
@Injectable() export class BookingsService {
  constructor(readonly rooms: RoomsService) {}
  dat(roomId: number) {
    return this.rooms.tonTai(roomId)
      ? \`đã đặt phòng \${roomId}\`
      : \`không có phòng \${roomId}\`;
  }
}
@Module({ imports: [RoomsModule],
  providers: process.env.KHAI_LAI === '1'
    ? [BookingsService, RoomsService]
    : [BookingsService] })
export class BookingsModule {}`, { sm: true, hl: [3, 10, 11, 12] }),
    ) +
      box('How the experiment works', c('RoomsService') + ' numbers every instance it creates (' + c('#1') + ', ' + c('#2') + '…). Two env flags toggle the exact mistakes teams make: ' + c('EXPORT=1') + ' opens the door, and ' + c('KHAI_LAI=1') + ' re-lists ' + c('RoomsService') + ' in ' + c('BookingsModule') + '.', 'lam'),
  },

  {
    t: 'Experiment 1a: forget exports → startup crash',
    body: runTs(
      `@Module({ imports: [RoomsModule, BookingsModule] }) class AppModule {}
const app = await NestFactory.createApplicationContext(AppModule, {
  logger: false, abortOnError: false,
});
// Run with NO flags → RoomsModule has exports: []`,
      `  tạo RoomsService #1
Nest can't resolve dependencies of the BookingsService (?). Please make sure that the
argument RoomsService at index [0] is available in the BookingsModule module.

Potential solutions:
- Is BookingsModule a valid NestJS module?
- If RoomsService is a provider, is it part of the current BookingsModule?
- If RoomsService is exported from a separate @Module, is that module imported within
  BookingsModule?
  @Module({ imports: [ /* the Module containing RoomsService */ ] })`,
      { hl: [5], hlOut: [1, 2, 3, 8, 9] },
    ) +
      box('Spot the clue on line 1', c('tạo RoomsService #1') + ' already printed! Nest <b>built the service</b> inside ' + c('RoomsModule') + ' — it simply stays hidden behind the wall because ' + c('exports') + ' is empty.', 'do2'),
  },

  {
    t: 'Anatomy of "Nest can\'t resolve dependencies"',
    body: errorAnatomy() +
      bang(
        ['Error shape', 'What Nest prints', 'Root cause & fix'],
        [
          ['Named class (Lesson 2.3)', c('argument RoomsService at index [0] is available in BookingsModule'), '<b>Wall problem (90%):</b> export from owner module + import that module'],
          ['No class name (Lesson 2.2)', c('argument dependency at index [0]') + ' — only ' + c('(?)') + ', no class name', '<b>Token problem:</b> parameter typed as ' + c('interface') + ' or ' + c('import type') + ' (erased at runtime)'],
        ],
        { crit: true, co: 19 },
      ) +
      box('Rule of thumb', 'Hints 2 and 3 in Nest\'s error are the two real fixes — and <b>90% of the time it is hint 3</b> (export + import), NOT adding the class to the second module.', 'xanh'),
  },

  {
    t: 'Experiment 1b: open the door with exports',
    giua: true,
    body: runTs(
      `@Module({
  providers: [RoomsService, RoomsRepo],
  exports: [RoomsService],           // EXPORT=1 — RoomsRepo stays private
})
export class RoomsModule {}

// AppModule boots and resolves BookingsService + RoomsService:`,
      `  tạo RoomsService #1
  đã đặt phòng 2 | không có phòng 9
  BookingsService dùng RoomsService #1; RoomsModule giữ #1; get() lấy #1`,
      { hl: [3], hlOut: [1, 3] },
    ) +
      two(
        box('One shared singleton (#1)', c('BookingsService') + ', ' + c('RoomsModule') + ', and ' + c('app.get()') + ' all point to the <b>exact same object #1</b> across the wall.', 'xanh'),
        box('RoomsRepo stays private', c('BookingsModule') + ' still cannot inject ' + c('RoomsRepo') + ' — you can rename or delete it without breaking other teams.', 'lam'),
      ),
  },

  {
    t: 'Experiment 2: "just add it to providers too"',
    body: term(`  tạo RoomsService #1
  tạo RoomsService #2
  đã đặt phòng 2 | không có phòng 9
  BookingsService dùng RoomsService #2; RoomsModule giữ #1; get() lấy #2`, { sm: true, hl: [1, 2, 4], title: 'EXPORT=1 KHAI_LAI=1 · Node 22 · Nest 12' }) +
      splitState() +
      box('Golden rule', 'A provider listed in two modules is <b>two recipes → two objects</b>. List every provider in <b>exactly one module</b>; everybody else imports that module.', 'do2'),
  },

  {
    t: 'Wrong vs Right: sharing a provider',
    body: vsd(
      ts(`@Module({
  imports: [RoomsModule],
  providers: [
    BookingsService,
    RoomsService, // ✗ creates #2!
  ],
}) export class BookingsModule {}`, { sm: true, hl: [5] }),
      ts(`// RoomsModule opens the door:
@Module({ providers: [RoomsService, RoomsRepo],
  exports: [RoomsService] })
export class RoomsModule {}
// BookingsModule only imports:
@Module({ imports: [RoomsModule],
  providers: [BookingsService] })
export class BookingsModule {}`, { sm: true, hl: [3, 6] }),
      '✗ Wrong — re-listing in providers',
      '✓ Right — export once, import everywhere',
    ) +
      icards([
        [icoCopy, 'Split memory', 'Room added via ' + c('POST /rooms') + ' lives in <b>#1</b>; bookings checks <b>#2</b> → "no such room".'],
        [icoDb, 'Duplicate DB pools', 'With a real database, two instances silently open <b>two connection pools</b>.'],
        [icoLayers, 'Stale caches', 'Clearing cache in <b>#1</b> never invalidates <b>#2</b> — hours of painful debugging.'],
      ], 3, { fs: 18 }),
  },

  {
    t: 'Experiment 3: @Global() and re-exporting',
    body: runTs(
      `@Injectable() class Clock { now() { return '2026-11-24T08:00Z'; } }
@Injectable() class Mailer {}
// ① @Global: export once at root → every module sees it without imports
@Global() @Module({ providers: [Clock], exports: [Clock] }) class CoreModule {}
// ② re-export: SharedModule bundles MailModule behind one import
@Module({ providers: [Mailer], exports: [Mailer] }) class MailModule {}
@Module({ imports: [MailModule], exports: [MailModule] }) class SharedModule {}
@Injectable() class ReportService {
  constructor(readonly clock: Clock, readonly mail: Mailer) {}
}
@Module({ imports: [SharedModule], providers: [ReportService] }) class ReportModule {}
@Module({ imports: [CoreModule, ReportModule] }) class AppModule {}`,
      `ReportService thấy Clock (global): 2026-11-24T08:00Z | thấy Mailer (qua SharedModule): Mailer`,
      { hl: [4, 7], hlOut: [1] },
    ) +
      two(
        box('@Global() — root once', 'Import ' + c('CoreModule') + ' once in ' + c('AppModule') + '; every module sees ' + c('Clock') + ' with no extra ' + c('imports') + '.', ''),
        box('Re-export — forward a module', c('exports: [MailModule]') + ' lets ' + c('SharedModule') + ' pass ' + c('Mailer') + ' straight through to ' + c('ReportModule') + '.', 'lam'),
      ),
  },

  {
    t: 'When to use imports, re-export, or @Global()',
    body: globalVsReexport() +
      bang(
        ['Mechanism', 'Use it for', 'Watch out for'],
        [
          ['Regular ' + c('imports') + ' / ' + c('exports'), 'Feature-to-feature calls (default choice)', 'Never re-list another module\'s provider in ' + c('providers')],
          ['Re-export (' + c('exports: [Mod]') + ')', 'Bundling a few tightly related modules behind one import', 'Turns into a giant bottleneck if everyone dumps services into it'],
          [c('@Global()'), '<b>True infrastructure only:</b> config, logger, clock, database', 'Using it for feature services destroys the wall — back to a bag of services'],
        ],
        { crit: true, co: 19 },
      ) +
      box('Remember', c('@Global()') + ' still requires importing the module <b>once</b> (typically in ' + c('AppModule') + ') — otherwise Nest never loads it.', 'xanh'),
  },

  {
    t: 'Experiment 4a: circular dependencies in ESM',
    body: two(
      cot(
        esmCycle(),
        box('Why it explodes in ESM', 'Same root cause as Lesson 2.1 exp 3, now across two files: ESM runs ' + c('auth.module.js') + ' first, and its decorator metadata touches ' + c('UsersService') + ' before ' + c('users.module.js') + ' initializes.', 'do2'),
      ),
      cot(
        ts(`// users.module.ts
@Injectable() export class UsersService {
  constructor(readonly auth: AuthService) {}
}
@Module({ imports: [AuthModule], providers: [UsersService],
  exports: [UsersService] }) export class UsersModule {}
// auth.module.ts
@Injectable() export class AuthService {
  constructor(readonly users: UsersService) {}
}
@Module({ imports: [UsersModule], providers: [AuthService],
  exports: [AuthService] }) export class AuthModule {}`, { sm: true, hl: [3, 9] }),
        term(`file:///app/c2/app/dist/b23/vong1/auth.module.js:20
    __metadata("design:paramtypes", [UsersService])
                                     ^
ReferenceError: Cannot access 'UsersService'
    before initialization`, { sm: true, hl: [2, 4, 5] }),
      ),
      'r46',
    ),
  },

  {
    t: 'Experiment 4b: why forwardRef alone still crashes',
    body: runTs(
      `import { Inject, Injectable, Module, forwardRef } from '@nestjs/common';
@Injectable() export class UsersService {
  constructor(@Inject(forwardRef(() => AuthService)) readonly auth: AuthService) {}
  ten() { return 'UsersService'; }
}
@Module({ imports: [forwardRef(() => AuthModule)],
  providers: [UsersService], exports: [UsersService] }) export class UsersModule {}`,
      `file:///app/c2/app/dist/b23/vong2/auth.module.js:25
    __metadata("design:paramtypes", [UsersService])
                                     ^
ReferenceError: Cannot access 'UsersService' before initialization`,
      { hl: [3, 6], hlOut: [2, 4] },
    ) +
      steps([
        c('forwardRef(() => AuthService)') + ' delays <b>Nest\'s</b> runtime lookup — not JavaScript module evaluation.',
        'The type annotation ' + c('readonly auth: AuthService') + ' still makes TypeScript emit ' + c('[UsersService]') + ' / ' + c('[AuthService]') + ' <b>eagerly</b>.',
        'In ESM, referencing a class before its file finishes executing throws ' + c('ReferenceError') + ' (see TS 10.1).',
      ]),
  },

  {
    t: 'Experiment 4c: the Ref&lt;T&gt; workaround',
    body: ts(`import { Inject, Injectable, Module, forwardRef } from '@nestjs/common';
type Ref<T> = T;  // type alias → TS emits Object instead of class reference at load
import { AuthModule, AuthService } from './auth.module.js';
@Injectable() export class UsersService {
  constructor(@Inject(forwardRef(() => AuthService)) readonly auth: Ref<AuthService>) {}
  ten() { return 'UsersService'; }
}
@Module({ imports: [forwardRef(() => AuthModule)],
  providers: [UsersService], exports: [UsersService] }) export class UsersModule {}`, { sm: true, hl: [2, 5] }) +
      term(`chạy được: UsersService → AuthService → UsersService | cùng một bản: true
dist/b23/vong3/auth.module.js:25:    __metadata("design:paramtypes", [Object])
dist/b23/vong3/users.module.js:25:    __metadata("design:paramtypes", [Object])`, { sm: true, hl: [1, 2, 3] }) +
      two(
        box('Why it works', c('Ref<AuthService>') + ' emits harmless ' + c('[Object]') + ' in metadata; ' + c('@Inject(forwardRef(...))') + ' provides the real token later — one instance each.', 'lam'),
        box('Why it is a design smell', '<b>Three layers of trickery</b> (' + c('forwardRef') + ' on modules, ' + c('forwardRef') + ' on inject, and ' + c('Ref<T>') + ') just to keep a circular dependency alive.', 'do2'),
      ),
  },

  {
    t: 'The better fix: extract a third module',
    body: breakCycle() +
      runTs(
        `@Injectable() class PasswordService { bam(p: string) { return \`băm(\${p})\`; } }
@Module({ providers: [PasswordService], exports: [PasswordService] }) class CryptoModule {}
@Injectable() class UsersService { constructor(readonly pw: PasswordService) {}
  tao(p: string) { return { hash: this.pw.bam(p) }; } }
@Module({ imports: [CryptoModule], providers: [UsersService],
  exports: [UsersService] }) class UsersModule {}
@Injectable() class AuthService {
  constructor(readonly users: UsersService, readonly pw: PasswordService) {}
  dangNhap(p: string) { return this.pw.bam(p) === this.users.tao(p).hash; } }
@Module({ imports: [UsersModule, CryptoModule], providers: [AuthService] }) class AuthModule {}`,
        `Crypto ← Users ← Auth, không vòng; đăng nhập: true`,
        { hl: [2, 5, 6, 10], hlOut: [1] },
      ) +
      cap('Same philosophy as Spring Boot 2.6+ (which bans circular dependencies by default): fix the design, do not patch it.'),
  },

  {
    t: 'On the job: the giant SharedModule & PR checklist',
    giua: true,
    body: box('Real-world anti-pattern: the giant SharedModule', 'Company projects often grow one huge ' + c('SharedModule') + ' exporting a dozen services that everybody imports. Handy at first — a <b>bottleneck later</b>, when every edit reruns every feature\'s tests.', 'do2') +
      icards([
        [icoCheck, 'One owner per provider?', 'In PR review, check that no provider is listed in two different modules\' ' + c('providers') + ' arrays.'],
        [icoGlobe, 'Really needs @Global()?', 'Reject ' + c('@Global()') + ' on feature modules — keep it strictly for config, logger, clock, database.'],
        [icoGraph, 'Draw the module map', 'Keep a module diagram in the README (milestone 2.8) so the team spots cycles forming early.'],
      ], 3, { fs: 19 }) +
      box('Cross-ecosystem takeaway', 'Whether in NestJS or Spring Boot, healthy module graphs stay <b>acyclic (DAG)</b>: ask <i>"what do both sides need?"</i> and move that piece down into a shared lower module.', 'lam'),
  },

  {
    t: 'Practice (15 min): trace two real module bugs',
    giua: true,
    body: steps([
      '<b>In Experiment 2</b> (' + c('EXPORT=1 KHAI_LAI=1') + '), which instance does ' + c('RoomsController') + ' (declared inside ' + c('RoomsModule') + ') receive? Which line of output proves it?',
      'You hit ' + c("Nest can't resolve dependencies of the ReportService (Clock, ?)") + '. List, <b>in order</b>, the three things you check.',
    ]) +
      bang(
        ['Question', 'Answer & proof'],
        [
          ['1. RoomsController instance', 'Gets <b>#1</b>. Output line ' + c('RoomsModule giữ #1') + ' comes from ' + c('select(RoomsModule).get(..., { strict: true })') + ' — the instance RoomsModule\'s own classes get. Only BookingsModule gets <b>#2</b>.'],
          ['2. ReportService (Clock, ?)', '<b>(a)</b> Is arg 2 typed as an ' + c('interface') + ' or ' + c('import type') + '? (A real class prints its name.) <b>(b)</b> Is it registered in a module? <b>(c)</b> Exported + imported (or ' + c('@Global()') + ')?'],
        ],
        { crit: true, co: 19 },
      ) +
      box('Debugging habit', 'Always check <b>whether Nest printed a class name</b> before editing ' + c('@Module') + ' arrays — it immediately separates a token bug from an encapsulation wall.', 'xanh'),
  },

  {
    t: 'Check yourself',
    to: true,
    giua: true,
    body: `<ol>
<li>What three sources make a provider visible inside a NestJS module?</li>
<li>Why is re-listing ${c('RoomsService')} inside ${c('BookingsModule.providers')} worse than a startup error?</li>
<li>Why does ${c('forwardRef(() => AuthService)')} alone still throw ${c('ReferenceError')} in ESM — and what is the preferred fix?</li>
</ol>` +
      box('Answers', '1) Own ' + c('providers') + ' + ' + c('exports') + ' of imported modules + ' + c('@Global()') + ' modules. 2) It compiles and boots with zero errors, silently creating a <b>second instance (#2)</b> — causing split memory, duplicate DB pools, or stale caches. 3) TypeScript\'s class type annotation still emits eager ' + c('design:paramtypes') + ' metadata; prefer extracting the shared logic into a <b>third module</b>.', 'xanh'),
  },

  {
    t: 'Key terms & Summary',
    giua: true,
    body: bang(
      ['Term', 'Meaning'],
      [
        ['encapsulation', 'A module\'s providers are private by default unless listed in ' + c('exports') + '.'],
        [c('exports'), 'The only door: providers (or whole modules) other modules may use.'],
        [c('@Global()'), 'Exports visible to every module once imported at root; infrastructure only.'],
        ['re-export', 'Exporting an imported module so importers receive its exports too.'],
        [c('forwardRef'), 'Delays Nest\'s lookup in a cycle; does not stop TS\'s eager ESM metadata.'],
      ],
      { crit: true, co: 18 },
    ) +
      `<ul style="font-size:20px;gap:4px">
<li><b>Visible</b> = own providers + imported modules' exports + ${c('@Global()')} modules</li>
<li><b>Named class</b> in "Can't resolve" ⇒ export/import wall · <b>${c('(?)')} with no name</b> ⇒ token problem</li>
<li><b>One module per provider</b> (twice ⇒ 2 instances); prefer a <b>third module</b> over ${c('forwardRef')} + ${c('Ref<T>')}</li>
</ul>` +
      box('Further reading', 'NestJS Docs: <b>Modules</b> · <b>Circular dependency</b> · <b>Common errors</b> — cross-links: <b>TS 10.1</b> (ES modules) &amp; <b>Spring Boot 3.2</b> (DI &amp; cycles).', 'lam'),
  },
]);
