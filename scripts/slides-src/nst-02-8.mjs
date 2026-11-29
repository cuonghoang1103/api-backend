/**
 * nst-02-8 — NestJS · Chapter 2 · Lesson 2.8 "Project milestone 2: split your topic into feature modules"
 * Source: ngu-canh/bai-web.html (Chapter 2 · 2.8 — Milestone 2: walls inside your project).
 * All code snippets, container graph output, curl responses, and Vitest output come directly from the lesson.
 */
import { lamDeck, ts, term, runTs, bang, two, cot, box, steps, cards, icards, iconSvg, flow, vsd, c } from './_nst-chung.mjs';

export const deck = {
  key: 'nst-02-8',
  code: 'NEST 2.8',
  title: 'Project milestone 2: split your topic into feature modules',
  sub: 'Feature modules · deliberate exports · injectable Clock · live module graph',
};

/* SVG 1 — Everyday analogy: one open room vs walled feature modules with deliberate doors. */
const wallsAndDoors = () => `<svg viewBox="0 0 1110 280" width="1110" height="280" font-family="Arial">
  <defs>
    <marker id="arrG" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#2f7d4f"/></marker>
    <marker id="arrO" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#b85a2b"/></marker>
  </defs>
  <!-- Left: open-plan tangle -->
  <rect x="10" y="8" width="480" height="264" rx="14" fill="#fdf0ee" stroke="#c0392b" stroke-width="2.5"/>
  <text x="250" y="38" text-anchor="middle" font-size="21" font-weight="800" fill="#a52a1d">One giant room — all in AppModule</text>
  <line x1="128" y1="106" x2="372" y2="162" stroke="#c0392b" stroke-width="2" stroke-dasharray="6 4" opacity=".7"/>
  <line x1="372" y1="106" x2="128" y2="162" stroke="#c0392b" stroke-width="2" stroke-dasharray="6 4" opacity=".7"/>
  <line x1="224" y1="84" x2="276" y2="84" stroke="#c0392b" stroke-width="2" stroke-dasharray="6 4" opacity=".7"/>
  <line x1="224" y1="184" x2="276" y2="184" stroke="#c0392b" stroke-width="2" stroke-dasharray="6 4" opacity=".7"/>
  <rect x="30" y="60" width="194" height="46" rx="8" fill="#fff" stroke="#c0392b" stroke-width="2"/>
  <text x="127" y="89" text-anchor="middle" font-size="17" font-weight="700" fill="#333">RoomsController</text>
  <rect x="276" y="60" width="194" height="46" rx="8" fill="#fff" stroke="#c0392b" stroke-width="2"/>
  <text x="373" y="89" text-anchor="middle" font-size="17" font-weight="700" fill="#333">BookingsService</text>
  <rect x="30" y="160" width="194" height="46" rx="8" fill="#fff" stroke="#c0392b" stroke-width="2"/>
  <text x="127" y="189" text-anchor="middle" font-size="17" fill="#555">private helpers</text>
  <rect x="276" y="160" width="194" height="46" rx="8" fill="#fff" stroke="#c0392b" stroke-width="2"/>
  <text x="373" y="189" text-anchor="middle" font-size="17" fill="#555" font-family="Menlo,monospace">new Date()</text>
  <text x="250" y="248" text-anchor="middle" font-size="17" fill="#a52a1d" font-weight="700">No walls — any file grabs any internal detail</text>
  <!-- Center arrow -->
  <line x1="504" y1="140" x2="554" y2="140" stroke="#b85a2b" stroke-width="4" marker-end="url(#arrO)"/>
  <!-- Right: walled modules -->
  <rect x="570" y="8" width="530" height="264" rx="14" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="835" y="38" text-anchor="middle" font-size="21" font-weight="800" fill="#1f6b40">Feature modules — walls &amp; doors</text>
  <!-- RoomsModule -->
  <rect x="590" y="56" width="205" height="128" rx="10" fill="#fff" stroke="#336791" stroke-width="3"/>
  <text x="692" y="82" text-anchor="middle" font-size="18" font-weight="800" fill="#336791">RoomsModule</text>
  <rect x="606" y="94" width="173" height="32" rx="6" fill="#f3f4f6" stroke="#999" stroke-width="1.5"/>
  <text x="692" y="116" text-anchor="middle" font-size="16" fill="#555">helpers (private)</text>
  <rect x="606" y="136" width="173" height="34" rx="6" fill="#eef4fa" stroke="#336791" stroke-width="2"/>
  <text x="692" y="159" text-anchor="middle" font-size="16" font-weight="700" fill="#245077">RoomsService</text>
  <rect x="787" y="138" width="14" height="30" rx="3" fill="#2f7d4f"/>
  <!-- BookingsModule -->
  <rect x="880" y="56" width="200" height="128" rx="10" fill="#fff" stroke="#e08a1e" stroke-width="3"/>
  <text x="980" y="82" text-anchor="middle" font-size="18" font-weight="800" fill="#b85a2b">BookingsModule</text>
  <rect x="896" y="100" width="168" height="36" rx="6" fill="#fff7ef" stroke="#e08a1e" stroke-width="2"/>
  <text x="980" y="124" text-anchor="middle" font-size="16" font-weight="700" fill="#b85a2b">BookingsService</text>
  <text x="980" y="166" text-anchor="middle" font-size="16" fill="#555">imports Rooms</text>
  <!-- Door arrow -->
  <line x1="803" y1="153" x2="875" y2="153" stroke="#2f7d4f" stroke-width="3" marker-end="url(#arrG)"/>
  <text x="838" y="143" text-anchor="middle" font-size="16" font-weight="700" fill="#1f6b40">export</text>
  <!-- ClockModule infra -->
  <rect x="685" y="216" width="300" height="42" rx="10" fill="#fff7ef" stroke="#b85a2b" stroke-width="2.5"/>
  <text x="835" y="243" text-anchor="middle" font-size="17" font-weight="800" fill="#b85a2b">ClockModule (@Global)</text>
  <line x1="740" y1="216" x2="740" y2="188" stroke="#b85a2b" stroke-width="2.5" stroke-dasharray="5 4" marker-end="url(#arrO)"/>
  <line x1="930" y1="216" x2="930" y2="188" stroke="#b85a2b" stroke-width="2.5" stroke-dasharray="5 4" marker-end="url(#arrO)"/>
</svg>`;

/* SVG 2 — Architecture map paired with src/ layout (540×430). */
const moduleMap = () => `<svg viewBox="0 0 540 430" width="540" height="430" font-family="Arial">
  <defs>
    <marker id="mB" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#b85a2b"/></marker>
    <marker id="mG" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#2f7d4f"/></marker>
    <marker id="mBl" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#336791"/></marker>
  </defs>
  <!-- AppModule -->
  <rect x="135" y="10" width="270" height="62" rx="12" fill="#fff7ef" stroke="#b85a2b" stroke-width="3"/>
  <text x="270" y="38" text-anchor="middle" font-size="21" font-weight="800" fill="#b85a2b">AppModule</text>
  <text x="270" y="61" text-anchor="middle" font-size="16" fill="#555">imports only · 0 providers</text>
  <!-- Arrows from AppModule -->
  <line x1="180" y1="72" x2="95" y2="122" stroke="#b85a2b" stroke-width="2.5" marker-end="url(#mB)"/>
  <line x1="270" y1="72" x2="270" y2="122" stroke="#b85a2b" stroke-width="2.5" marker-end="url(#mB)"/>
  <line x1="360" y1="72" x2="445" y2="122" stroke="#b85a2b" stroke-width="2.5" marker-end="url(#mB)"/>
  <!-- Three modules -->
  <rect x="8" y="128" width="166" height="86" rx="10" fill="#fff3c4" stroke="#e08a1e" stroke-width="2.5"/>
  <text x="91" y="156" text-anchor="middle" font-size="18" font-weight="800" fill="#9a4a12">ClockModule</text>
  <text x="91" y="180" text-anchor="middle" font-size="16" font-weight="700" fill="#b85a2b">@Global()</text>
  <text x="91" y="203" text-anchor="middle" font-size="16" fill="#555">Clock → System</text>

  <rect x="188" y="128" width="166" height="86" rx="10" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <text x="271" y="156" text-anchor="middle" font-size="18" font-weight="800" fill="#245077">RoomsModule</text>
  <text x="271" y="180" text-anchor="middle" font-size="16" fill="#333">RoomsService</text>
  <text x="271" y="203" text-anchor="middle" font-size="16" font-weight="700" fill="#1f6b40">exported ✓</text>

  <rect x="368" y="128" width="164" height="86" rx="10" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="450" y="156" text-anchor="middle" font-size="17" font-weight="800" fill="#1f6b40">BookingsModule</text>
  <text x="450" y="180" text-anchor="middle" font-size="16" fill="#333">BookingsService</text>
  <text x="450" y="203" text-anchor="middle" font-size="16" fill="#666">exports: —</text>

  <!-- Constructor injection panel -->
  <rect x="8" y="256" width="524" height="164" rx="12" fill="#fafafa" stroke="#bfbfbf" stroke-width="2"/>
  <text x="270" y="286" text-anchor="middle" font-size="18" font-weight="800" fill="#404040">What BookingsService injects</text>
  <rect x="26" y="304" width="186" height="44" rx="8" fill="#eef4fa" stroke="#336791" stroke-width="2"/>
  <text x="119" y="332" text-anchor="middle" font-size="17" font-weight="700" fill="#245077">RoomsService</text>
  <rect x="26" y="362" width="186" height="44" rx="8" fill="#fff3c4" stroke="#e08a1e" stroke-width="2"/>
  <text x="119" y="390" text-anchor="middle" font-size="17" font-weight="700" fill="#9a4a12">Clock</text>
  <rect x="304" y="326" width="212" height="58" rx="10" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="410" y="352" text-anchor="middle" font-size="18" font-weight="800" fill="#1f6b40">BookingsService</text>
  <text x="410" y="374" text-anchor="middle" font-size="16" fill="#555">injects(rooms, clock)</text>
  <line x1="214" y1="326" x2="298" y2="346" stroke="#336791" stroke-width="2.5" marker-end="url(#mBl)"/>
  <text x="256" y="324" text-anchor="middle" font-size="16" fill="#336791" font-weight="700">import</text>
  <line x1="214" y1="384" x2="298" y2="364" stroke="#e08a1e" stroke-width="2.5" stroke-dasharray="5 4" marker-end="url(#mB)"/>
  <text x="256" y="396" text-anchor="middle" font-size="16" fill="#b85a2b" font-weight="700">global</text>
</svg>`;

/* SVG 3 — Time-interval overlap vs touching boundaries (1110×228). */
const overlapSvg = () => `<svg viewBox="0 0 1110 228" width="1110" height="228" font-family="Arial">
  <!-- Grid & axis -->
  <g stroke="#e0e0e0" stroke-width="1.5">
    <line x1="240" y1="34" x2="240" y2="198"/><line x1="500" y1="34" x2="500" y2="198"/>
    <line x1="760" y1="34" x2="760" y2="198"/><line x1="1020" y1="34" x2="1020" y2="198"/>
  </g>
  <g font-size="17" font-weight="700" fill="#666" text-anchor="middle" font-family="Menlo,monospace">
    <text x="240" y="24">07:00</text><text x="500" y="24">08:00</text>
    <text x="760" y="24">09:00</text><text x="1020" y="24">10:00</text>
  </g>
  <!-- Row 1: existing booking #1 (07:30-09:00 => x=370..760) -->
  <text x="16" y="70" font-size="18" font-weight="800" fill="#245077">Existing #1</text>
  <rect x="370" y="44" width="390" height="38" rx="8" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <text x="565" y="69" text-anchor="middle" font-size="17" font-weight="700" fill="#245077">07:30 – 09:00 · SE180001</text>
  <!-- Row 2: overlapping booking (08:30-10:00 => x=630..1020) -->
  <text x="16" y="122" font-size="18" font-weight="800" fill="#a52a1d">Overlap → 409</text>
  <rect x="630" y="96" width="390" height="38" rx="8" fill="#fdf0ee" stroke="#c0392b" stroke-width="2.5"/>
  <rect x="630" y="96" width="130" height="38" rx="6" fill="#c0392b" opacity=".22"/>
  <text x="695" y="121" text-anchor="middle" font-size="16" font-weight="800" fill="#a52a1d">clash!</text>
  <text x="890" y="121" text-anchor="middle" font-size="17" font-weight="700" fill="#a52a1d">08:30 – 10:00</text>
  <!-- Row 3: touching slot (09:00-10:00 => x=760..1020) -->
  <text x="16" y="174" font-size="18" font-weight="800" fill="#1f6b40">Touching → 201</text>
  <rect x="760" y="148" width="260" height="38" rx="8" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="890" y="173" text-anchor="middle" font-size="17" font-weight="700" fill="#1f6b40">09:00 – 10:00 (id: 2)</text>
  <!-- 09:00 boundary line -->
  <line x1="760" y1="36" x2="760" y2="202" stroke="#2f7d4f" stroke-width="2.5" stroke-dasharray="6 4"/>
  <text x="760" y="222" text-anchor="middle" font-size="16" font-weight="700" fill="#1f6b40">09:00 boundary: 09:00 &lt; 09:00 is false → allowed</text>
</svg>`;

/* SVG 4 — Live ModulesContainer graph showing explicit vs @Global auto-linked imports (540×325). */
const globalGraphSvg = () => `<svg viewBox="0 0 540 325" width="540" height="325" font-family="Arial">
  <defs>
    <marker id="gBl" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#336791"/></marker>
    <marker id="gOr" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#e08a1e"/></marker>
    <marker id="gBr" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#b85a2b"/></marker>
  </defs>
  <!-- AppModule -->
  <rect x="170" y="8" width="200" height="50" rx="10" fill="#fff7ef" stroke="#b85a2b" stroke-width="2.5"/>
  <text x="270" y="40" text-anchor="middle" font-size="20" font-weight="800" fill="#b85a2b">AppModule</text>
  <line x1="210" y1="58" x2="125" y2="108" stroke="#b85a2b" stroke-width="2.5" marker-end="url(#gBr)"/>
  <line x1="330" y1="58" x2="415" y2="108" stroke="#b85a2b" stroke-width="2.5" marker-end="url(#gBr)"/>
  <!-- RoomsModule & BookingsModule -->
  <rect x="8" y="114" width="214" height="68" rx="10" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <text x="115" y="143" text-anchor="middle" font-size="19" font-weight="800" fill="#245077">RoomsModule</text>
  <text x="115" y="168" text-anchor="middle" font-size="16" fill="#555">exports: RoomsService</text>

  <rect x="318" y="114" width="214" height="68" rx="10" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="425" y="143" text-anchor="middle" font-size="19" font-weight="800" fill="#1f6b40">BookingsModule</text>
  <text x="425" y="168" text-anchor="middle" font-size="16" fill="#555">exports: —</text>

  <!-- Explicit import -->
  <line x1="316" y1="148" x2="226" y2="148" stroke="#336791" stroke-width="3" marker-end="url(#gBl)"/>
  <text x="270" y="138" text-anchor="middle" font-size="16" font-weight="700" fill="#245077">imports</text>

  <!-- ClockModule global -->
  <rect x="115" y="248" width="310" height="66" rx="12" fill="#fff3c4" stroke="#e08a1e" stroke-width="3"/>
  <text x="270" y="277" text-anchor="middle" font-size="20" font-weight="800" fill="#9a4a12">ClockModule (global)</text>
  <text x="270" y="301" text-anchor="middle" font-size="16" fill="#555">providers &amp; exports: Clock</text>

  <!-- Auto-linked dashed arrows -->
  <line x1="114" y1="184" x2="188" y2="244" stroke="#e08a1e" stroke-width="3" stroke-dasharray="6 4" marker-end="url(#gOr)"/>
  <line x1="426" y1="184" x2="352" y2="244" stroke="#e08a1e" stroke-width="3" stroke-dasharray="6 4" marker-end="url(#gOr)"/>
  <text x="74" y="226" text-anchor="middle" font-size="16" font-weight="700" fill="#b85a2b">auto-linked</text>
  <text x="466" y="226" text-anchor="middle" font-size="16" font-weight="700" fill="#b85a2b">auto-linked</text>
</svg>`;

/* SVG 5 — Concurrent double-booking race condition sequence diagram (1110×285). */
const raceSvg = () => `<svg viewBox="0 0 1110 285" width="1110" height="285" font-family="Arial">
  <defs>
    <marker id="rBl" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#336791"/></marker>
    <marker id="rRd" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#c0392b"/></marker>
    <marker id="rGr" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#2f7d4f"/></marker>
  </defs>
  <!-- Headers -->
  <rect x="25" y="8" width="270" height="46" rx="10" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <text x="160" y="38" text-anchor="middle" font-size="19" font-weight="800" fill="#245077">Request A (08:30–10:00)</text>
  <rect x="377" y="8" width="356" height="46" rx="10" fill="#fff7ef" stroke="#b85a2b" stroke-width="2.5"/>
  <text x="555" y="38" text-anchor="middle" font-size="19" font-weight="800" fill="#b85a2b">BookingsService (check → save)</text>
  <rect x="815" y="8" width="270" height="46" rx="10" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="950" y="38" text-anchor="middle" font-size="19" font-weight="800" fill="#1f6b40">Request B (08:30–10:00)</text>
  <!-- Lifelines -->
  <line x1="160" y1="54" x2="160" y2="275" stroke="#336791" stroke-width="2" stroke-dasharray="6 5"/>
  <line x1="555" y1="54" x2="555" y2="275" stroke="#b85a2b" stroke-width="2" stroke-dasharray="6 5"/>
  <line x1="950" y1="54" x2="950" y2="275" stroke="#2f7d4f" stroke-width="2" stroke-dasharray="6 5"/>
  <!-- t1 -->
  <text x="20" y="96" font-size="17" font-weight="800" fill="#888">t1</text>
  <line x1="165" y1="92" x2="548" y2="92" stroke="#336791" stroke-width="3" marker-end="url(#rBl)"/>
  <text x="356" y="82" text-anchor="middle" font-size="17" font-weight="700" fill="#245077">1. check overlap → none</text>
  <!-- t2 -->
  <text x="20" y="146" font-size="17" font-weight="800" fill="#888">t2</text>
  <line x1="945" y1="142" x2="562" y2="142" stroke="#c0392b" stroke-width="3" marker-end="url(#rRd)"/>
  <text x="754" y="132" text-anchor="middle" font-size="17" font-weight="700" fill="#a52a1d">2. check → none (A not saved yet)</text>
  <!-- t3 -->
  <text x="20" y="198" font-size="17" font-weight="800" fill="#888">t3</text>
  <line x1="548" y1="194" x2="167" y2="194" stroke="#2f7d4f" stroke-width="3" marker-end="url(#rGr)"/>
  <text x="356" y="184" text-anchor="middle" font-size="17" font-weight="700" fill="#1f6b40">3. save booking #1 → 201 Created</text>
  <!-- t4 -->
  <text x="20" y="250" font-size="17" font-weight="800" fill="#c0392b">t4</text>
  <line x1="562" y1="246" x2="943" y2="246" stroke="#c0392b" stroke-width="3.5" marker-end="url(#rRd)"/>
  <rect x="590" y="214" width="330" height="28" rx="6" fill="#fdf0ee" stroke="#c0392b" stroke-width="1.5"/>
  <text x="755" y="234" text-anchor="middle" font-size="17" font-weight="800" fill="#a52a1d">4. save #2 → 201 DOUBLE BOOKED</text>
</svg>`;

/* SVG 6 — 5-gate pre-commit self-check bar (1110×126). */
const gatesSvg = () => {
  const gates = [
    ['1. Starts', 'app boots clean', '#336791'],
    ['2. Acyclic', 'no circular edge', '#336791'],
    ['3. Unique', '1 module / provider', '#e08a1e'],
    ['4. Door test', 'drop export → fails', '#c0392b'],
    ['5. Fixed test', 'Clock overridden', '#2f7d4f'],
  ];
  const w = 1110, gap = 26, bw = (w - gap * 4) / 5;
  let s = `<svg viewBox="0 0 ${w} 126" width="${w}" height="126" font-family="Arial">` +
    `<defs><marker id="gtA" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#b85a2b"/></marker></defs>`;
  gates.forEach(([t, sub, m], i) => {
    const x = i * (bw + gap);
    s += `<rect x="${x + 2}" y="12" width="${bw - 4}" height="102" rx="12" fill="${m}14" stroke="${m}" stroke-width="2.5"/>`;
    s += `<text x="${x + bw / 2}" y="54" text-anchor="middle" font-size="19" font-weight="800" fill="${m}">${t}</text>`;
    s += `<text x="${x + bw / 2}" y="86" text-anchor="middle" font-size="16" fill="#444">${sub}</text>`;
    if (i < gates.length - 1) {
      s += `<line x1="${x + bw}" y1="63" x2="${x + bw + gap - 3}" y2="63" stroke="#b85a2b" stroke-width="2.5" marker-end="url(#gtA)"/>`;
    }
  });
  return s + '</svg>';
};

const icBox = iconSvg('<path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z"/><polyline points="3.27 6.96 12 12.01 20.73 6.96"/><line x1="12" y1="22.08" x2="12" y2="12"/>', '#336791');
const icDoor = iconSvg('<path d="M13 4h3a2 2 0 0 1 2 2v14"/><path d="M2 20h20"/><path d="M13 20V4L6 6v14"/><circle cx="10.5" cy="12" r="1"/>', '#2f7d4f');
const icClock = iconSvg('<circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/>', '#e08a1e');
const icGraph = iconSvg('<circle cx="18" cy="5" r="3"/><circle cx="6" cy="12" r="3"/><circle cx="18" cy="19" r="3"/><line x1="8.59" y1="13.51" x2="15.42" y2="17.49"/><line x1="15.41" y1="6.51" x2="8.59" y2="10.49"/>', '#b85a2b');

export const slides = lamDeck({ chuong: 'Chapter 2 — Modules and the DI', bai: '2.8' }, [
  {
    cover: true,
    t: 'Project milestone 2:<br>walls inside your project',
    sub: 'Split your topic into feature modules —<br>deliberate doors, an injectable Clock, and a live module graph.',
  },

  {
    t: 'What you will build in Milestone 2',
    giua: true,
    body: `
${icards([
  [icBox, 'A second feature module', `Add a second resource that <b>depends on</b> Milestone 1’s resource, placed in its own module (${c('BookingsModule')} → ${c('RoomsModule')}).`],
  [icDoor, 'Deliberate export doors', `Export <b>only</b> the service another module calls. Keep repositories, arrays, and internal helpers private.`],
  [icClock, 'An injectable Clock', `Move time (${c('new Date()')}) behind an abstract ${c('Clock')} provider so unit tests can pin "now" with ${c('overrideProvider')}.`],
  [icGraph, 'Live graph + README', `Print the real module graph from Nest’s ${c('ModulesContainer')} and document the rules in your ${c('README.md')}.`],
], 2, { fs: 20 })}
${box('Milestone 1 → Milestone 2', 'In Lesson 1.6 you built one in-memory resource. Here, the deliverable is <b>not</b> just more endpoints — it is a clear module structure a teammate can read straight from the README.', 'lam')}`,
  },

  {
    t: 'Everyday example: walls and doors inside a building',
    body: `
${wallsAndDoors()}
<p style="font-size:23px;margin:0">A NestJS <b>module</b> is a room with solid walls and an explicit door (${c('exports')}). Another module can only talk through the door — never reach past the wall into private helpers.</p>
${two(
  box('Why walls help', 'When storage changes from an array to PostgreSQL in Chapter 6, only the module behind that wall needs to change.', 'xanh'),
  box('Why doors must be deliberate', 'Exporting everything defeats the wall. Export only the public service contract other modules actually call.', ''),
)}`,
  },

  {
    t: 'The six steps of Milestone 2',
    body: `
${steps([
  `<b>One module per feature</b> (${c('nest g module')}, ${c('service')}, ${c('controller')}). The second resource must call the first’s service.`,
  `<b>Export only what another module calls.</b> Repositories and helpers stay private inside their module.`,
  `<b>Inject non-determinism.</b> Anything depending on time, randomness, or env becomes a provider (at least a ${c('Clock')}).`,
  `<b>At most one ${c('@Global')} module</b> — strictly for infrastructure, with the reason written in the README.`,
  `<b>Print the real module graph</b> from the running container and paste it into the README with the rules.`,
  `<b>Add a unit test</b> for the new service using ${c('overrideProvider')}, then commit: ${c('feat: tách module tính năng (mốc 2)')}.`,
])}
${box('Rule of thumb', 'Every step above has a mechanical check — you will verify all of them before committing.', 'xanh')}`,
  },

  {
    t: 'Worked example: folder layout & module map',
    body: two(
      cot(
        term(`src/
├── app.module.ts          (imports only)
├── common/
│   └── clock.module.ts    (@Global Clock)
├── rooms/
│   ├── rooms.module.ts    exports RoomsService
│   ├── rooms.controller.ts
│   └── rooms.service.ts
└── bookings/
    ├── bookings.module.ts imports RoomsModule
    ├── bookings.controller.ts
    ├── bookings.service.ts
    └── booking.entity.ts`, { title: 'lab-booking · src/ structure', sm: true, hl: [2, 4, 6, 10] }),
        box('Notice app.module.ts', `Root ${c('AppModule')} only lists ${c('imports')} — zero providers, zero business logic.`, 'lam'),
      ),
      moduleMap(),
    ),
  },

  {
    t: 'ClockModule: making time injectable with @Global',
    body: `
${ts(`import { Global, Module } from '@nestjs/common';

// Clock is a dependency: tests swap in a fixed timestamp
export abstract class Clock { abstract now(): Date; }
class SystemClock extends Clock { now() { return new Date(); } }

@Global() // shared infrastructure — a rare valid @Global case
@Module({ providers: [{ provide: Clock, useClass: SystemClock }], exports: [Clock] })
export class ClockModule {}`, { hl: [4, 7, 8] })}
${cards([
  ['Why abstract class?', `TypeScript ${c('interface')} disappears at compile time. An ${c('abstract class')} exists at runtime, so it doubles as both a type and a Nest DI token.`],
  ['Why useClass?', `Production binds ${c('Clock')} to ${c('SystemClock')} (${c('new Date()')}). Tests override ${c('Clock')} with a fixed date — zero changes to ${c('BookingsService')}.`],
  ['Why @Global() here?', 'Time is cross-cutting infrastructure used across modules. Never mark a feature module like Rooms or Bookings as @Global.'],
], 3)}`,
  },

  {
    t: 'Wiring the walls: Rooms, Bookings & AppModule',
    body: `
${two(
  ts(`// src/rooms/rooms.module.ts
import { Module } from '@nestjs/common';
import { RoomsService } from './rooms.service.js';
import { RoomsController }
  from './rooms.controller.js';

@Module({
  controllers: [RoomsController],
  providers: [RoomsService],
  exports: [RoomsService], // the only door out
})
export class RoomsModule {}`, { sm: true, hl: [10] }),
  ts(`// src/bookings/bookings.module.ts
import { Module } from '@nestjs/common';
import { RoomsModule } from '../rooms/rooms.module.js';
import { BookingsController }
  from './bookings.controller.js';
import { BookingsService }
  from './bookings.service.js';

@Module({
  imports: [RoomsModule], // needs RoomsService
  controllers: [BookingsController],
  providers: [BookingsService],
})
export class BookingsModule {}`, { sm: true, hl: [10] }),
)}
${two(
  ts(`// src/app.module.ts — wiring only, no providers
@Module({
  imports: [ClockModule, RoomsModule, BookingsModule],
})
export class AppModule {}`, { sm: true, hl: [3] }),
  box('Single-owner rule', `Declare each provider in <b>ONE</b> module. Another module imports the <b>module</b> (${c('RoomsModule')}), never re-registers ${c('RoomsService')}.`, 'xanh'),
  'r64',
)}`,
  },

  {
    t: 'BookingsService: cross-module DI & validation guards',
    body: `
${ts(`@Injectable()
export class BookingsService {
  private bookings: Booking[] = [];
  private nextId = 1;
  constructor(private readonly rooms: RoomsService, private readonly clock: Clock) {}

  create(b: Omit<Booking, 'id'>): Booking {
    const room = this.rooms.findOne(b.roomId);
    if (!room) throw new NotFoundException(\`không có phòng \${b.roomId}\`);
    const s = new Date(b.start), e = new Date(b.end);
    if (!(s < e)) throw new BadRequestException('start phải trước end');
    if (s <= this.clock.now()) throw new BadRequestException('không đặt lịch trong quá khứ');
    if (b.attendees > room.capacity)
      throw new BadRequestException(\`phòng \${room.code} chỉ chứa \${room.capacity}\`);`, { sm: true, hl: [5, 8, 12] })}
${two(
  box('Cross-module call', `${c('this.rooms.findOne(b.roomId)')} crosses from ${c('BookingsModule')} into ${c('RoomsModule')} through its exported door.`, 'lam'),
  box('Testable clock', `${c('this.clock.now()')} replaces raw ${c('new Date()')} — so "in the past" behaves identically today and next year.`, 'xanh'),
)}`,
  },

  {
    t: 'Overlap check: intervals vs touching boundaries',
    body: `
${ts(`    const trung = this.bookings.find(
      (x) => x.roomId === b.roomId && new Date(x.start) < e && s < new Date(x.end));
    if (trung) throw new ConflictException(\`trùng lịch #\${trung.id}\`); // ⚠ Ch. 6 race
    const moi = { id: this.nextId++, ...b };
    this.bookings.push(moi); return moi;`, { sm: true, hl: [2, 3] })}
${overlapSvg()}
${box('Why strict < instead of <= ?', 'Two intervals <b>[a, b)</b> and <b>[s, e)</b> overlap iff <b>a &lt; e && s &lt; b</b>. Back-to-back bookings (ending 09:00, starting 09:00) share only a point, so the second succeeds.', 'xanh')}`,
  },

  {
    t: 'Verifying every rule with real HTTP calls',
    body: `
${bang(['Status', 'Request scenario', 'Real JSON response'], [
  ['<span class="xanh">201</span>', 'Room 1 · 07:30–09:00 · 12 people', c('{"id":1,"roomId":1,"studentId":"SE180001",…}')],
  ['<span class="do">409</span>', 'Room 1 · 08:30–10:00 (overlaps #1)', c('{"message":"trùng lịch #1","error":"Conflict",…}')],
  ['<span class="do">400</span>', 'Room 2 · 40 attendees (cap 24)', c('{"message":"phòng BE-105 chỉ chứa 24",…}')],
  ['<span class="do">404</span>', 'Room 7 (does not exist)', c('{"message":"không có phòng 7","error":"Not Found",…}')],
  ['<span class="do">400</span>', 'Start 2025-01-01 (in the past)', c('{"message":"không đặt lịch trong quá khứ",…}')],
  ['<span class="lam">200</span>', c('GET /bookings/room/1'), c('[{"id":1,"roomId":1,"studentId":"SE180001",…}]')],
], { crit: true, co: 18 })}
${term(`$ curl -X POST /bookings -H 'Content-Type: application/json' \\
  -d '{"roomId":1,"studentId":"SE180002","start":"2026-12-01T08:30:00+07:00",…}'
{"message":"trùng lịch #1","error":"Conflict","statusCode":409}   [409]
$ curl /bookings/room/1
[{"id":1,"roomId":1,"studentId":"SE180001","start":"2026-12-01T07:30:00+07:00",…}]   [200]`, { sm: true, hl: [3, 5] })}`,
  },

  {
    t: 'Printing the REAL module graph from ModulesContainer',
    body: `
${ts(`import { NestFactory, ModulesContainer } from '@nestjs/core';
import { AppModule } from './app.module.js';

const app = await NestFactory.createApplicationContext(AppModule, { logger: false });
const an = new Set(['InternalCoreModule']);
for (const m of app.get(ModulesContainer).values()) {
  if (an.has(m.name)) continue;
  const imp = [...m.imports].map((x) => x.name).filter((n) => !an.has(n));
  const pro = [...m.providers.keys()].map((k) => (typeof k === 'function' ? k.name : String(k)))
    .filter((n) => ![m.name, 'ModuleRef', 'ApplicationConfig'].includes(n));
  const exp = [...m.exports].map((k) => (typeof k === 'function' ? k.name : String(k)));
  console.log(\`\${m.name}\${m.isGlobal ? ' (global)' : ''}\\n  imports: \${imp.join(', ') || '—'} …\`);
}
await app.close();`, { sm: true, hl: [4, 6, 8, 12] })}
${box('Why query the container instead of drawing by hand?', `${c('createApplicationContext')} boots only the DI container (no HTTP port). Because the graph comes directly from ${c('ModulesContainer')}, it can <b>never drift</b> from the real code.`, 'lam')}`,
  },

  {
    t: 'Real container output & how @Global works internally',
    body: two(
      cot(
        term(`AppModule
  imports: ClockModule, RoomsModule, BookingsModule
  providers: 
  exports: —
ClockModule (global)
  imports: —
  providers: Clock
  exports: Clock
RoomsModule
  imports: ClockModule
  providers: RoomsService
  exports: RoomsService
BookingsModule
  imports: RoomsModule, ClockModule
  providers: BookingsService
  exports: —`, { title: 'node dist/do-thi.js (real output)', sm: true, hl: [5, 10, 14] }),
      ),
      cot(
        globalGraphSvg(),
        box('Look closely at RoomsModule', `Nobody wrote ${c('imports: [ClockModule]')} in ${c('RoomsModule')} — yet it appears here. Internally, Nest links every ${c('@Global')} module into every other module.`, 'lam'),
      ),
    ),
  },

  {
    t: 'Deterministic unit tests with overrideProvider(Clock)',
    body: `
${runTs(`const m = await Test.createTestingModule({ imports: [AppModule] })
  .overrideProvider(Clock)
  .useValue({ now: () => new Date('2026-12-01T08:00:00+07:00') })
  .compile();
svc = m.get(BookingsService);
const dat = (start: string, end: string) =>
  svc.create({ roomId: 1, studentId: 'SE1', start, end, attendees: 3 });
it('8:00 "bây giờ" ⇒ 7:30 là quá khứ', () => {
  expect(() => dat('2026-12-01T07:30:00+07:00', '2026-12-01T09:00:00+07:00')).toThrow('quá khứ');
});
it('hai lịch chạm mép không trùng (9:00 kết thúc, 9:00 bắt đầu)', () => {
  dat('2026-12-01T08:30:00+07:00', '2026-12-01T09:00:00+07:00');
  expect(dat('2026-12-01T09:00:00+07:00', '2026-12-01T10:00:00+07:00').id).toBe(2);
});`, ` ✓ src/bookings/bookings.service.spec.ts > … > 8:00 "bây giờ" ⇒ 7:30 là quá khứ 59ms
 ✓ src/bookings/bookings.service.spec.ts > … > hai lịch chạm mép không trùng (9:00…) 3ms
      Tests  2 passed (2)`, { sm: true, hl: [2, 3], hlOut: [3] })}
<p style="font-size:20px;margin:0"><span class="xanh">Time-proof:</span> "now" is pinned to <b>2026-12-01 08:00</b> on every run — this test will still pass next year.</p>`,
  },

  {
    t: 'Common traps: boundaries, duplicates & hidden time',
    body: `
${vsd(
  `${ts(`@Module({
  providers: [BookingsService, RoomsService],
}) // creates a 2nd separate RoomsService!`, { sm: true })}
  <p style="margin:6px 0 0;font-size:19px">Empty in-memory state + broken encapsulation.</p>`,
  `${ts(`@Module({
  imports: [RoomsModule],
  providers: [BookingsService],
}) // reuses the exported singleton`, { sm: true })}
  <p style="margin:6px 0 0;font-size:19px">One owner, one shared instance across modules.</p>`,
  '✗ Trap 1 — Re-declaring a provider',
  '✓ Fix — Import the owning module',
)}
${vsd(
  `<p style="margin:0;font-size:19px"><b>Raw ${c('new Date()')} &amp; ${c('@Global')} everywhere</b></p>
  <p style="margin:6px 0 0;font-size:18px">Hard-coded dates make tests fail next year; marking feature modules ${c('@Global')} hides dependencies from teammates.</p>`,
  `<p style="margin:0;font-size:19px"><b>Injectable ${c('Clock')} &amp; max one ${c('@Global')}</b></p>
  <p style="margin:6px 0 0;font-size:18px">Pin time via ${c('overrideProvider(Clock)')}; keep ${c('@Global')} for one infrastructure module and document why in README.</p>`,
  '✗ Trap 2 — Untestable time & global soup',
  '✓ Fix — Disciplined DI',
)}
${box('Trap 3 — Exporting internals (and how to test your walls)', `Listing repositories or internal helpers in ${c('exports')} breaks encapsulation. Keep exports narrow, then run the <b>break-the-door test</b>: temporarily remove an export and confirm Nest fails to start with "can’t resolve".`, 'lam')}`,
  },

  {
    t: 'Production warning: the ⚠ race condition in create()',
    body: `
${raceSvg()}
${two(
  box('Why check-then-insert breaks at scale', `Once ${c('bookings')} moves to an async database, two simultaneous requests can both pass the overlap query before either writes — creating a <b>double booking</b>.`, 'do2'),
  box('How Milestone 2 prepares the fix', `In <b>Chapter 6</b>, PostgreSQL enforces uniqueness / exclusion atomically. Because storage sits behind ${c('BookingsModule')}’s walls, the refactor stays inside one module.`, 'xanh'),
)}`,
  },

  {
    t: 'The README deliverable & pre-commit self-check',
    body: `
${term(`## Module và phụ thuộc (mốc 2)

AppModule ─┬─► ClockModule (global)   Clock
           ├─► RoomsModule            RoomsService  (export)
           └─► BookingsModule ──────► RoomsModule
                                      BookingsService ← RoomsService, Clock

Rule: declare each provider in ONE module; others only use exported providers.
No dependency cycles (check: node dist/do-thi.js).`, { title: 'README.md — paste graph + rules', sm: true, hl: [3, 4, 5, 9] })}
<p style="font-size:20px;font-weight:700;margin:4px 0 0;color:#262626">Self-check before committing — verify all 5 gates:</p>
${gatesSvg()}`,
  },

  {
    t: 'Your turn: apply Milestone 2 to your project topic',
    body: `
<p style="margin:0;font-size:22px">Map the lab-booking reference onto your own course topic before writing code:</p>
${bang(['Deliverable', 'Lab booking (worked example)', 'Your project topic'], [
  ['Module 1 (M1)', `${c('RoomsModule')} exports ${c('RoomsService')}`, 'Your Milestone 1 resource exports its service'],
  ['Module 2 (M2)', `${c('BookingsModule')} imports ${c('RoomsModule')}`, 'Second resource that calls Module 1’s service'],
  ['@Global infra', `${c('ClockModule')} (${c('Clock')} ⇒ ${c('SystemClock')})`, 'Time, ID generator, or config — max 1 module'],
  ['Break-the-door test', `Remove ${c('exports: [RoomsService]')} → boot fails`, 'Confirm "can’t resolve" once, then revert it'],
  ['Unit test', `${c('overrideProvider(Clock)')} pinned at 08:00`, 'Test a time rule + a boundary case'],
], { crit: true, co: 19 })}
${box('Finish & commit', `Run ${c('node dist/do-thi.js')}, paste the graph and rules into ${c('README.md')}, confirm tests pass, and commit: ${c('feat: tách module tính năng (mốc 2)')}.`, 'xanh')}`,
  },

  {
    t: 'Check yourself',
    to: true,
    giua: true,
    body: `
<ol>
<li>Why did ${c('RoomsModule')} show ${c('imports: ClockModule')} in ${c('ModulesContainer')} even though nobody wrote that line?</li>
<li>What goes wrong if you list ${c('RoomsService')} inside ${c('BookingsModule.providers')} instead of importing ${c('RoomsModule')}?</li>
<li>Why is ${c('Clock')} an ${c('abstract class')} instead of an ${c('interface')}, and why override it in tests?</li>
</ol>
${box('Answers', `1) That is how ${c('@Global()')} works internally — Nest auto-links the global module into every module. 2) Nest creates a second, separate ${c('RoomsService')} instance (losing shared state and breaking encapsulation). 3) Interfaces vanish at runtime; an ${c('abstract class')} serves as both type and DI token, letting ${c('overrideProvider(Clock)')} freeze time so tests stay green forever.`, 'xanh')}`,
  },

  {
    t: 'Summary & project trajectory',
    body: `
${flow([
  { t: 'Milestone 1 (1.6)', s: '1 resource in memory', mau: '#336791' },
  { t: 'Milestone 2 (2.8)', s: 'feature modules + Clock', mau: '#e08a1e' },
  { t: 'Chapter 6 (DB)', s: 'PostgreSQL + race fix', mau: '#2f7d4f' },
], { h: 126, fs: 21 })}
<ul>
<li>Split by feature: <b>one module per resource</b>, exporting only the public service door</li>
<li>Declare every provider in <b>one module</b>; keep ${c('AppModule')} to ${c('imports')} only</li>
<li>Wrap time/randomness in an injectable provider (${c('Clock')}) and pin it via ${c('overrideProvider')}</li>
<li>Generate the module graph from ${c('ModulesContainer')} so your ${c('README.md')} never lies</li>
</ul>
${box('Course references', 'Review <b>0.2 — Course-long project</b> for the milestone rubric, or revisit <b>1.6 — Milestone 1</b> if you need the starting point.', 'lam')}`,
  },
]);
