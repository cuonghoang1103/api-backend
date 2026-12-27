/**
 * nst-04-1 — NestJS · Chapter 4 · Lesson 4.1 "DTOs with class-validator, ValidationPipe & Standard Schema (Zod)" (slide EN).
 * Source: ngu-canh/bai-web.html (NestJS 12 · Node 22). All code and HTTP/terminal outputs are taken directly from real runs in the lesson.
 */
import { lamDeck, ts, term, runTs, bang, two, cot, box, icards, iconSvg, flow, kw, vsd, c } from './_nst-chung.mjs';

export const deck = {
  key: 'nst-04-1',
  code: 'NEST 4.1',
  title: 'DTOs, ValidationPipe & Standard Schema',
  sub: 'class-validator · design:paramtypes · error shaping · Zod in Nest 12',
};

/* Icon paths (24x24 thin stroke) for icards */
const icForm = iconSvg('<rect x="5" y="3" width="14" height="18" rx="2"/><line x1="9" y1="8" x2="15" y2="8"/><line x1="9" y1="12" x2="15" y2="12"/><line x1="9" y1="16" x2="13" y2="16"/>', '#336791');
const icShield = iconSvg('<path d="M12 3l7 3v5c0 4.5-3 8.2-7 10-4-1.8-7-5.5-7-10V6l7-3z"/><path d="M9 12l2 2 4-4"/>', '#2f7d4f');
const icWarn = iconSvg('<path d="M12 3L2.8 19a1.5 1.5 0 001.3 2.2h15.8a1.5 1.5 0 001.3-2.2L12 3z"/><line x1="12" y1="10" x2="12" y2="14"/><circle cx="12" cy="17.5" r=".7" fill="#c0392b"/>', '#c0392b');
const icPlug = iconSvg('<path d="M12 22v-5"/><path d="M9 8V2"/><path d="M15 8V2"/><path d="M18 8v5a6 6 0 01-12 0V8h12z"/>', '#b85a2b');
const icList = iconSvg('<line x1="9" y1="6" x2="20" y2="6"/><line x1="9" y1="12" x2="20" y2="12"/><line x1="9" y1="18" x2="20" y2="18"/><circle cx="4.5" cy="6" r="1.5"/><circle cx="4.5" cy="12" r="1.5"/><circle cx="4.5" cy="18" r="1.5"/>', '#336791');
const icCode = iconSvg('<polyline points="8 7 3 12 8 17"/><polyline points="16 7 21 12 16 17"/><line x1="14" y1="5" x2="10" y2="19"/>', '#b85a2b');
const icCheck = iconSvg('<circle cx="12" cy="12" r="9"/><path d="M8.5 12.5l2.5 2.5 4.5-5"/>', '#2f7d4f');
const icBug = iconSvg('<rect x="8" y="6" width="8" height="12" rx="4"/><path d="M10 6V4M14 6V4M4 10h4M16 10h4M4 14h4M16 14h4M5 18l3-2M19 18l-3-2"/>', '#c0392b');

/* SVG #1 (Slide 3): Everyday analogy — blank sheet vs printed application form (DTO) + clerk (ValidationPipe). */
const formAnalogy = () => `<svg viewBox="0 0 1110 272" width="1110" height="272" font-family="Arial">
  <defs>
    <marker id="ar1" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#b85a2b"/></marker>
    <marker id="ar1g" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#2f7d4f"/></marker>
    <marker id="ar1r" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#c0392b"/></marker>
  </defs>
  <rect x="8" y="10" width="302" height="252" rx="14" fill="#fdf0ee" stroke="#c0392b" stroke-width="2.5"/>
  <text x="159" y="44" text-anchor="middle" font-size="21" font-weight="800" fill="#a52a1d">Blank sheet (no DTO)</text>
  <rect x="30" y="62" width="258" height="142" rx="10" fill="#fff" stroke="#e3a59c" stroke-width="2"/>
  <text x="50" y="96" font-size="17" fill="#555" font-family="Menlo,monospace">roomId: "1"</text>
  <text x="50" y="128" font-size="17" fill="#555" font-family="Menlo,monospace">attendees: 99</text>
  <text x="50" y="160" font-size="17" fill="#c0392b" font-weight="700" font-family="Menlo,monospace">hack: true</text>
  <text x="50" y="190" font-size="16" fill="#888">applicant writes anything</text>
  <text x="159" y="238" text-anchor="middle" font-size="18" font-weight="700" fill="#a52a1d">Enters unchecked → 201!</text>

  <line x1="330" y1="20" x2="330" y2="252" stroke="#ccc" stroke-width="2" stroke-dasharray="7 6"/>

  <rect x="352" y="14" width="286" height="244" rx="14" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <text x="495" y="46" text-anchor="middle" font-size="21" font-weight="800" fill="#245077">Printed Form = DTO</text>
  <text x="495" y="70" text-anchor="middle" font-size="16" fill="#555">labelled boxes + decorator rules</text>
  <rect x="372" y="86" width="246" height="44" rx="8" fill="#fff" stroke="#7aa3c7" stroke-width="1.8"/>
  <text x="386" y="114" font-size="16" fill="#245077" font-family="Menlo,monospace">roomId: int &gt;= 1</text>
  <rect x="372" y="140" width="246" height="44" rx="8" fill="#fff" stroke="#7aa3c7" stroke-width="1.8"/>
  <text x="386" y="168" font-size="16" fill="#245077" font-family="Menlo,monospace">studentId: ^SE\\d{6}$</text>
  <rect x="372" y="194" width="246" height="44" rx="8" fill="#fff" stroke="#7aa3c7" stroke-width="1.8"/>
  <text x="386" y="222" font-size="16" fill="#245077" font-family="Menlo,monospace">attendees: 1..40</text>

  <line x1="640" y1="136" x2="684" y2="136" stroke="#b85a2b" stroke-width="3.5" marker-end="url(#ar1)"/>

  <rect x="690" y="66" width="194" height="140" rx="14" fill="#fff7ef" stroke="#e08a1e" stroke-width="3"/>
  <text x="787" y="106" text-anchor="middle" font-size="21" font-weight="800" fill="#b85a2b">The Clerk</text>
  <text x="787" y="138" text-anchor="middle" font-size="18" font-weight="700" fill="#333" font-family="Menlo,monospace">ValidationPipe</text>
  <text x="787" y="170" text-anchor="middle" font-size="16" fill="#666">checks every box</text>
  <text x="787" y="192" text-anchor="middle" font-size="16" fill="#666">before handler runs</text>

  <path d="M884,112 L934,76" stroke="#2f7d4f" stroke-width="3.5" fill="none" marker-end="url(#ar1g)"/>
  <path d="M884,160 L934,196" stroke="#c0392b" stroke-width="3.5" fill="none" marker-end="url(#ar1r)"/>

  <rect x="940" y="28" width="162" height="90" rx="12" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="1021" y="66" text-anchor="middle" font-size="20" font-weight="800" fill="#1f6b40">✓ Valid</text>
  <text x="1021" y="96" text-anchor="middle" font-size="17" fill="#555">→ Handler runs</text>

  <rect x="940" y="154" width="162" height="90" rx="12" fill="#fdf0ee" stroke="#c0392b" stroke-width="2.5"/>
  <text x="1021" y="192" text-anchor="middle" font-size="20" font-weight="800" fill="#a52a1d">✗ Invalid</text>
  <text x="1021" y="222" text-anchor="middle" font-size="17" fill="#555">→ HTTP 400</text>
</svg>`;

/* SVG #2 (Slide 4): Compile-time TS vs Runtime JS — why class survives and interface vanishes. */
const classVsInterface = () => `<svg viewBox="0 0 1110 272" width="1110" height="272" font-family="Arial">
  <defs>
    <marker id="ar2r" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#c0392b"/></marker>
    <marker id="ar2g" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#2f7d4f"/></marker>
  </defs>
  <text x="148" y="22" text-anchor="middle" font-size="16" font-weight="700" fill="#666">1. TYPESCRIPT SOURCE</text>
  <text x="462" y="22" text-anchor="middle" font-size="16" font-weight="700" fill="#666">2. AFTER tsc COMPILE</text>
  <text x="748" y="22" text-anchor="middle" font-size="16" font-weight="700" fill="#666">3. RUNTIME METADATA</text>
  <text x="1010" y="22" text-anchor="middle" font-size="16" font-weight="700" fill="#666">4. VALIDATIONPIPE</text>

  <!-- Row 1: interface -->
  <rect x="10" y="36" width="276" height="96" rx="12" fill="#fdf0ee" stroke="#c0392b" stroke-width="2.5"/>
  <text x="148" y="72" text-anchor="middle" font-size="18" font-weight="700" fill="#a52a1d" font-family="Menlo,monospace">interface Booking</text>
  <text x="148" y="104" text-anchor="middle" font-size="16" fill="#666">compile-time type only</text>

  <line x1="288" y1="84" x2="344" y2="84" stroke="#c0392b" stroke-width="3" marker-end="url(#ar2r)"/>
  <text x="315" y="72" text-anchor="middle" font-size="16" font-weight="700" fill="#a52a1d">tsc</text>

  <rect x="350" y="36" width="224" height="96" rx="12" fill="#fff" stroke="#c0392b" stroke-width="2.5" stroke-dasharray="7 5"/>
  <text x="462" y="76" text-anchor="middle" font-size="20" font-weight="800" fill="#a52a1d">ERASED</text>
  <text x="462" y="106" text-anchor="middle" font-size="16" fill="#666">0 bytes in dist/*.js</text>

  <line x1="576" y1="84" x2="620" y2="84" stroke="#c0392b" stroke-width="3" marker-end="url(#ar2r)"/>

  <rect x="626" y="36" width="244" height="96" rx="12" fill="#fdf0ee" stroke="#c0392b" stroke-width="2.5"/>
  <text x="748" y="72" text-anchor="middle" font-size="16" fill="#555" font-family="Menlo,monospace">design:paramtypes</text>
  <text x="748" y="106" text-anchor="middle" font-size="20" font-weight="800" fill="#a52a1d" font-family="Menlo,monospace">[Object]</text>

  <line x1="872" y1="84" x2="914" y2="84" stroke="#c0392b" stroke-width="3" marker-end="url(#ar2r)"/>

  <rect x="920" y="36" width="180" height="96" rx="12" fill="#c0392b"/>
  <text x="1010" y="76" text-anchor="middle" font-size="21" font-weight="800" fill="#fff">Skipped!</text>
  <text x="1010" y="106" text-anchor="middle" font-size="16" fill="#fde2e0">bad body → 201</text>

  <!-- Row 2: class -->
  <rect x="10" y="160" width="276" height="96" rx="12" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="148" y="196" text-anchor="middle" font-size="17" font-weight="700" fill="#1f6b40" font-family="Menlo,monospace">class CreateBookingDto</text>
  <text x="148" y="228" text-anchor="middle" font-size="16" fill="#555">@IsInt() @Min(1) …</text>

  <line x1="288" y1="208" x2="344" y2="208" stroke="#2f7d4f" stroke-width="3" marker-end="url(#ar2g)"/>
  <text x="315" y="196" text-anchor="middle" font-size="16" font-weight="700" fill="#1f6b40">tsc</text>

  <rect x="350" y="160" width="224" height="96" rx="12" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="462" y="200" text-anchor="middle" font-size="20" font-weight="800" fill="#1f6b40">SURVIVES</text>
  <text x="462" y="230" text-anchor="middle" font-size="16" fill="#555">class + rules kept in JS</text>

  <line x1="576" y1="208" x2="620" y2="208" stroke="#2f7d4f" stroke-width="3" marker-end="url(#ar2g)"/>

  <rect x="626" y="160" width="244" height="96" rx="12" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="748" y="196" text-anchor="middle" font-size="16" fill="#555" font-family="Menlo,monospace">design:paramtypes</text>
  <text x="748" y="230" text-anchor="middle" font-size="17" font-weight="800" fill="#1f6b40" font-family="Menlo,monospace">[CreateBookingDto]</text>

  <line x1="872" y1="208" x2="914" y2="208" stroke="#2f7d4f" stroke-width="3" marker-end="url(#ar2g)"/>

  <rect x="920" y="160" width="180" height="96" rx="12" fill="#2f7d4f"/>
  <text x="1010" y="200" text-anchor="middle" font-size="21" font-weight="800" fill="#fff">Validated!</text>
  <text x="1010" y="230" text-anchor="middle" font-size="16" fill="#dff2e6">bad body → 400</text>
</svg>`;

/* SVG #3 (Slide 10): Decorator evaluation order — bottom-up / closest to property runs first. */
const decoratorOrder = () => `<svg viewBox="0 0 1110 132" width="1110" height="132" font-family="Arial">
  <rect x="8" y="6" width="538" height="120" rx="12" fill="#fdf0ee" stroke="#c0392b" stroke-width="2.5"/>
  <text x="277" y="32" text-anchor="middle" font-size="18" font-weight="800" fill="#a52a1d">✗ Confusing: @Min(1) runs 1st on "1"</text>
  <rect x="26" y="46" width="118" height="40" rx="8" fill="#fff" stroke="#bbb" stroke-width="2"/>
  <text x="85" y="72" text-anchor="middle" font-size="17" fill="#555" font-family="Menlo,monospace">@IsInt()</text>
  <text x="85" y="110" text-anchor="middle" font-size="16" fill="#777">2nd</text>
  <rect x="160" y="46" width="122" height="40" rx="8" fill="#fde2e0" stroke="#c0392b" stroke-width="2.5"/>
  <text x="221" y="72" text-anchor="middle" font-size="17" font-weight="700" fill="#a52a1d" font-family="Menlo,monospace">@Min(1)</text>
  <text x="221" y="110" text-anchor="middle" font-size="16" font-weight="800" fill="#a52a1d">1st (closest)</text>
  <text x="302" y="72" font-size="19" font-weight="800" fill="#333" font-family="Menlo,monospace">roomId</text>
  <text x="392" y="72" font-size="17" font-weight="700" fill="#a52a1d">→ "min" error!</text>

  <rect x="564" y="6" width="538" height="120" rx="12" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="833" y="32" text-anchor="middle" font-size="18" font-weight="800" fill="#1f6b40">✓ Clear: @IsInt() runs 1st on "1"</text>
  <rect x="582" y="46" width="118" height="40" rx="8" fill="#fff" stroke="#bbb" stroke-width="2"/>
  <text x="641" y="72" text-anchor="middle" font-size="17" fill="#555" font-family="Menlo,monospace">@Min(1)</text>
  <text x="641" y="110" text-anchor="middle" font-size="16" fill="#777">2nd</text>
  <rect x="716" y="46" width="122" height="40" rx="8" fill="#dff2e6" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="777" y="72" text-anchor="middle" font-size="17" font-weight="700" fill="#1f6b40" font-family="Menlo,monospace">@IsInt()</text>
  <text x="777" y="110" text-anchor="middle" font-size="16" font-weight="800" fill="#1f6b40">1st (closest)</text>
  <text x="858" y="72" font-size="19" font-weight="800" fill="#333" font-family="Menlo,monospace">roomId</text>
  <text x="946" y="72" font-size="17" font-weight="700" fill="#1f6b40">→ "isInt" error</text>
</svg>`;

/* SVG #4 (Slide 12): Standard Schema in Nest 12 — Zod, Valibot, ArkType -> one interface -> Nest 12 pipe. */
const standardSchemaSvg = () => `<svg viewBox="0 0 1110 264" width="1110" height="264" font-family="Arial">
  <defs>
    <marker id="ar4" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#b85a2b"/></marker>
    <marker id="ar4g" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#2f7d4f"/></marker>
  </defs>
  <rect x="10" y="14" width="214" height="66" rx="12" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <text x="117" y="44" text-anchor="middle" font-size="22" font-weight="800" fill="#245077">Zod</text>
  <text x="117" y="68" text-anchor="middle" font-size="16" fill="#555" font-family="Menlo,monospace">z.object({ … })</text>

  <rect x="10" y="99" width="214" height="66" rx="12" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <text x="117" y="129" text-anchor="middle" font-size="22" font-weight="800" fill="#245077">Valibot</text>
  <text x="117" y="153" text-anchor="middle" font-size="16" fill="#555" font-family="Menlo,monospace">v.object({ … })</text>

  <rect x="10" y="184" width="214" height="66" rx="12" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <text x="117" y="214" text-anchor="middle" font-size="22" font-weight="800" fill="#245077">ArkType</text>
  <text x="117" y="238" text-anchor="middle" font-size="16" fill="#555" font-family="Menlo,monospace">type({ … })</text>

  <path d="M226,47 L300,104" stroke="#b85a2b" stroke-width="3" fill="none" marker-end="url(#ar4)"/>
  <path d="M226,132 L300,132" stroke="#b85a2b" stroke-width="3" fill="none" marker-end="url(#ar4)"/>
  <path d="M226,217 L300,160" stroke="#b85a2b" stroke-width="3" fill="none" marker-end="url(#ar4)"/>

  <rect x="308" y="54" width="270" height="156" rx="14" fill="#fff7ef" stroke="#e08a1e" stroke-width="3"/>
  <text x="443" y="102" text-anchor="middle" font-size="23" font-weight="800" fill="#b85a2b">Standard Schema</text>
  <text x="443" y="136" text-anchor="middle" font-size="18" fill="#444">one common interface</text>
  <text x="443" y="166" text-anchor="middle" font-size="16" fill="#666">implemented by all three</text>
  <text x="443" y="194" text-anchor="middle" font-size="16" fill="#336791" font-family="Menlo,monospace">standardschema.dev</text>

  <line x1="580" y1="132" x2="646" y2="132" stroke="#2f7d4f" stroke-width="3.5" marker-end="url(#ar4g)"/>

  <rect x="654" y="26" width="446" height="212" rx="14" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="3"/>
  <text x="877" y="64" text-anchor="middle" font-size="24" font-weight="800" fill="#1f6b40">Nest 12 Parameter Decorator</text>
  <rect x="678" y="82" width="398" height="48" rx="9" fill="#fff" stroke="#8bc4a0" stroke-width="2"/>
  <text x="877" y="112" text-anchor="middle" font-size="17" font-weight="700" fill="#245077" font-family="Menlo,monospace">@Body({ schema, pipes: […] })</text>
  <rect x="678" y="144" width="398" height="72" rx="9" fill="#fff" stroke="#8bc4a0" stroke-width="2"/>
  <text x="877" y="174" text-anchor="middle" font-size="17" font-weight="800" fill="#1f6b40" font-family="Menlo,monospace">StandardSchemaValidationPipe</text>
  <text x="877" y="202" text-anchor="middle" font-size="16" fill="#555">validates body · infers type via z.infer</text>
</svg>`;

/* SVG #5 (Slide 15): Exercise 4 test cases for @SauTruong('start', 240). */
const exerciseCases = () => `<svg viewBox="0 0 1110 238" width="1110" height="238" font-family="Arial">
  <!-- Row 1: 07:30 -> 09:30 PASS -->
  <rect x="10" y="6" width="290" height="48" rx="9" fill="#eef4fa" stroke="#336791" stroke-width="2"/>
  <text x="155" y="36" text-anchor="middle" font-size="18" font-weight="700" fill="#245077" font-family="Menlo,monospace">07:30 → 09:30</text>
  <rect x="318" y="6" width="534" height="48" rx="9" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2"/>
  <rect x="340" y="22" width="140" height="16" rx="5" fill="#2f7d4f"/>
  <text x="498" y="36" font-size="17" font-weight="700" fill="#1f6b40">120 min (≤ 240 min limit)</text>
  <rect x="870" y="6" width="230" height="48" rx="9" fill="#2f7d4f"/>
  <text x="985" y="36" text-anchor="middle" font-size="19" font-weight="800" fill="#fff">✓ 201 Valid</text>

  <!-- Row 2: 09:30 -> 07:30 FAIL -->
  <rect x="10" y="66" width="290" height="48" rx="9" fill="#eef4fa" stroke="#336791" stroke-width="2"/>
  <text x="155" y="96" text-anchor="middle" font-size="18" font-weight="700" fill="#245077" font-family="Menlo,monospace">09:30 → 07:30</text>
  <rect x="318" y="66" width="534" height="48" rx="9" fill="#fdf0ee" stroke="#c0392b" stroke-width="2"/>
  <rect x="340" y="82" width="140" height="16" rx="5" fill="#c0392b" opacity=".35"/>
  <text x="498" y="96" font-size="17" font-weight="700" fill="#a52a1d">end is BEFORE start (end ≤ start)</text>
  <rect x="870" y="66" width="230" height="48" rx="9" fill="#c0392b"/>
  <text x="985" y="96" text-anchor="middle" font-size="19" font-weight="800" fill="#fff">✗ 400 Rejected</text>

  <!-- Row 3: 07:00 -> 13:00 FAIL -->
  <rect x="10" y="126" width="290" height="48" rx="9" fill="#eef4fa" stroke="#336791" stroke-width="2"/>
  <text x="155" y="156" text-anchor="middle" font-size="18" font-weight="700" fill="#245077" font-family="Menlo,monospace">07:00 → 13:00</text>
  <rect x="318" y="126" width="534" height="48" rx="9" fill="#fdf0ee" stroke="#c0392b" stroke-width="2"/>
  <rect x="340" y="142" width="245" height="16" rx="5" fill="#c0392b"/>
  <text x="602" y="156" font-size="17" font-weight="700" fill="#a52a1d">360 min (&gt; 240 min!)</text>
  <rect x="870" y="126" width="230" height="48" rx="9" fill="#c0392b"/>
  <text x="985" y="156" text-anchor="middle" font-size="19" font-weight="800" fill="#fff">✗ 400 Rejected</text>

  <!-- Row 4: 2027-02-30 FAIL -->
  <rect x="10" y="186" width="290" height="48" rx="9" fill="#eef4fa" stroke="#336791" stroke-width="2"/>
  <text x="155" y="216" text-anchor="middle" font-size="18" font-weight="700" fill="#245077" font-family="Menlo,monospace">2027-02-30 07→08</text>
  <rect x="318" y="186" width="534" height="48" rx="9" fill="#fdf0ee" stroke="#c0392b" stroke-width="2"/>
  <text x="585" y="216" text-anchor="middle" font-size="17" font-weight="700" fill="#a52a1d">Feb 30 invalid → @IsISO8601({ strict: true })</text>
  <rect x="870" y="186" width="230" height="48" rx="9" fill="#c0392b"/>
  <text x="985" y="216" text-anchor="middle" font-size="19" font-weight="800" fill="#fff">✗ 400 Rejected</text>
</svg>`;

export const slides = lamDeck({ chuong: 'Chapter 4 — DTOs', bai: '4.1' }, [
  {
    cover: true,
    t: 'DTOs, ValidationPipe &amp;<br>Standard Schema (Zod)',
    sub: 'Write down exactly what a client may send —<br>and catch five ways validation silently fails.',
  },

  {
    t: 'What you will get from this lesson',
    giua: true,
    body: `<p style="font-size:23px;margin:0">In <b>Lesson 4.1</b> we turn an untrusted JSON request body into a strict, verified contract at the edge of your controller:</p>
${icards([
      [icForm, 'DTO as a runtime contract', 'Why a DTO must be a <b>class</b> (survives compilation) — never an interface.'],
      [icShield, 'class-validator &amp; ValidationPipe', 'Attach rules to fields, customize error messages, and reject bad bodies with <b>400</b>.'],
      [icWarn, 'Five silent traps', 'Missing pipe, <code>interface</code>, <code>import type</code>, literal <code>$value</code>, and decorator order.'],
      [icPlug, 'Error shaping &amp; Nest 12 Zod', '<code>stopAtFirstError</code>, <code>exceptionFactory</code>, <code>StandardSchemaValidationPipe</code>, and cross-field rules.'],
    ], 2, { fs: 20 })}
${box('From Chapter 3 to Chapter 4', 'Chapter 3 used pipes on <b>single values</b>. A request body is a whole object from a stranger — it can miss fields, carry wrong types, add extra keys, or even be an array like ' + c('[1,2]') + '.', 'lam')}`,
  },

  {
    t: 'Everyday analogy first: the printed application form',
    body: `${formAnalogy()}
<p style="font-size:21px;margin:0">The <b>DTO</b> is the printed form, the <b>decorators</b> are the rules next to each box, and ${c('ValidationPipe')} is the clerk who returns bad forms before they reach your office.</p>
${two(
  box('Why it works', 'Bad data is rejected at the door with <b>HTTP 400</b> — your handler never sees invalid input.', 'xanh'),
  box('The catch', 'It only works if the clerk gets the <b>real form</b>, not a photocopy of its outline (the interface trap).', 'do2'),
)}`,
  },

  {
    t: 'Why a class — and never an interface?',
    body: `${classVsInterface()}
${two(
  box('How Nest knows which rules to run', `With ${c('emitDecoratorMetadata')} (Lesson 1.1), TypeScript writes the parameter's class into ${c('design:paramtypes')}. ${c('ValidationPipe')} reads that class to find its decorators.`, 'lam'),
  box('The golden rule', '<b>No class at runtime ⇒ no metadata ⇒ no validation.</b> TypeScript interfaces vanish during compilation, so the pipe sees ' + c('Object') + ' and skips checking.', 'do2'),
)}`,
  },

  {
    t: 'Writing a DTO with class-validator',
    body: `${ts(`export enum Loai { hoc = 'hoc', thi = 'thi', clb = 'clb' }

export class CreateBookingDto {
  @IsInt() @Min(1) roomId: number;
  @Matches(/^SE\\d{6}$/, { message: 'studentId phải dạng SE + 6 chữ số, ví dụ SE170001' })
  studentId: string;
  @IsEmail({}, { message: 'email không hợp lệ' }) email: string;
  @IsString() @Length(5, 200) purpose: string;
  @IsInt() @Min(1) @Max(40, { message: 'phòng lab tối đa $constraint1 người, bạn ghi $value' })
  attendees: number;
  @IsEnum(Loai) loai: Loai;
  @IsOptional() @IsString() note?: string;
}`, { sm: true, hl: [3, 5, 9, 12] })}
${two(
  box('Custom messages &amp; placeholders', `${c('$constraint1')} expands to the rule limit (${c('40')}); ${c('$value')} expands to the value the client sent.`, 'lam'),
  box('Required by default', `Every field is required unless marked ${c('@IsOptional()')}. When ${c('note')} is ${c('undefined')}, ${c('@IsString()')} is skipped.`, 'xanh'),
)}`,
  },

  {
    t: 'Without a pipe, a DTO is just decoration',
    body: `${runTs(`@Controller()
class C {
  @Post('tho') tho(@Body() dto: CreateBookingDto) {
    return { nhan: dto, laDto: dto instanceof CreateBookingDto }; }
  @Post('dto') dto(@Body(new ValidationPipe()) dto: CreateBookingDto) {
    return { nhan: dto, laDto: dto instanceof CreateBookingDto }; }
}`, `POST /tho  {"roomId":"1","studentId":"an","email":"an@","purpose":"x","attendees":99,"loai":"tiec"}
  → 201 {"nhan":{"roomId":"1","studentId":"an",…,"attendees":99,"loai":"tiec"},"laDto":false}
POST /dto  {"roomId":1,"studentId":"SE170001",…,"attendees":20,"loai":"hoc"}
  → 201 {"nhan":{"roomId":1,"studentId":"SE170001",…,"attendees":20,"loai":"hoc"},"laDto":false}
POST /dto  {"roomId":"1","studentId":"an","email":"an@","purpose":"x","attendees":99,"loai":"tiec"}
  → 400 {"message":["roomId must not be less than 1",…],"error":"Bad Request","statusCode":400}`, { hl: [3, 5], hlOut: [2, 4, 6] })}
${two(
  box('Trap #1: No pipe = no checks', `${c('/tho')} accepted ${c('roomId: "1"')} and 99 attendees with <b>201</b>. Declaring ${c('dto: CreateBookingDto')} alone does nothing.`, 'do2'),
  box('Look at laDto: false!', `Even on ${c('/dto')}, ${c('dto instanceof CreateBookingDto')} is <b>false</b> without ${c('transform: true')} (Lesson 4.2).`, 'lam'),
)}`,
  },

  {
    t: 'Default 400 error shape — and two edge cases',
    body: `${term(`POST /dto  {"roomId":"1","studentId":"an","email":"an@","purpose":"x","attendees":99,"loai":"tiec"}
  → 400 {"message":["roomId must not be less than 1","roomId must be an integer number",
         "studentId phải dạng SE + 6 chữ số, ví dụ SE170001","email không hợp lệ",
         "purpose must be longer than or equal to 5 characters",
         "phòng lab tối đa 40 người, bạn ghi 99","loai must be one of the following values: hoc, thi, clb"],
         "error":"Bad Request","statusCode":400}
POST /dto  {}
  → 400 {"message":[…,"phòng lab tối đa 40 người, bạn ghi $value",…],"statusCode":400}
POST /dto  [1,2]
  → 400 {"message":[…,"phòng lab tối đa 40 người, bạn ghi $value",…],"statusCode":400}`, { sm: true, hl: [2, 8, 10], title: 'real HTTP 400 output · Nest 12' })}
${icards([
  [icList, 'Multiple sentences / field', `${c('roomId: "1"')} triggered <b>two</b> errors at once — awkward for forms underlining one input.`],
  [icWarn, 'Trap #2: Literal $value', `On ${c('{}')}, ${c('attendees')} is ${c('undefined')} so literal ${c('$value')} leaks out! Test missing fields.`],
  [icShield, 'Array body [1,2]', 'Treated as an object missing every field → same 10 errors, safely rejected with <b>400</b>.'],
], 3, { fs: 18 })}`,
  },

  {
    t: 'Silent killer: interface and import type',
    body: `${ts(`import type { CreateBookingDto as BookingKieu } from './booking.dto.js';  // type-only!
export interface CreateBookingInterface { roomId: number; studentId: string }
@Post('iface') iface(@Body(new ValidationPipe()) dto: CreateBookingInterface) { return { nhan: dto }; }
@Post('import-type') importType(@Body(new ValidationPipe()) dto: BookingKieu) { return { nhan: dto }; }`, { sm: true, hl: [1, 2] })}
${term(`POST /iface        {"roomId":"gì cũng được","hack":true}  → 201 {"nhan":{"roomId":"gì cũng được","hack":true}}
POST /import-type  {"roomId":"1","studentId":"an",…,"attendees":99}  → 201 {"nhan":{"roomId":"1",…}}
$ grep -n "design:paramtypes" dist/b41/dto.js
41:    __metadata("design:paramtypes", [CreateBookingDto]),     ← /tho
48:    __metadata("design:paramtypes", [CreateBookingDto]),     ← /dto
55:    __metadata("design:paramtypes", [Object]),               ← /iface
62:    __metadata("design:paramtypes", [Function]),             ← /import-type`, { sm: true, hl: [1, 2, 6, 7], title: 'HTTP output + compiled dist/b41/dto.js' })}
${box('Trap #3 &amp; #4: No error, no warning, no 400', `Interface emits ${c('[Object]')} (skipped by design); ${c('import type')} emits ${c('[Function]')}.<br>ESLint ${c('consistent-type-imports')} or TS ${c('verbatimModuleSyntax')} can silently disable validation!`, 'do2')}`,
  },

  {
    t: 'Closing the silent trap — and the security angle',
    giua: true,
    body: `${vsd(
      `${ts(`import type { CreateBookingDto as BookingKieu }
  from './booking.dto.js';
export interface CreateBookingInterface { … }
@Post('import-type')
f(@Body(new ValidationPipe()) d: BookingKieu)`, { sm: true })}
<ul style="font-size:19px;margin-top:8px">
<li>Type-only import or ${c('interface')} erases runtime class</li>
<li>Missing ${c('ValidationPipe')} lets bad JSON pass</li>
<li>No bad-body test ⇒ silent failure ships to prod</li>
</ul>`,
      `${ts(`import { CreateBookingDto }
  from './booking.dto.js';
export class CreateBookingDto { @IsInt() … }
@Post('dto')
f(@Body(new ValidationPipe()) d: CreateBookingDto)`, { sm: true })}
<ul style="font-size:19px;margin-top:8px">
<li>Always import DTOs as <b>values</b>, never ${c('import type')}</li>
<li>Attach ${c('ValidationPipe')} (per-route or globally)</li>
<li>Write <b>one bad-body test per route</b> (Lab 4.5)</li>
</ul>`,
      '✗ Silent failure (returns 201!)',
      '✓ Safe boundary (returns 400)',
    )}
${box('Security perspective: what an attacker sends', `When validation turns off silently, payloads like ${c('{"roomId":"gì cũng được","hack":true}')} walk straight into your service and database — causing type confusion and unvalidated writes. Always test rejection explicitly.`, 'do2')}`,
  },

  {
    t: 'Decorator order &amp; stopAtFirstError',
    body: `${decoratorOrder()}
${two(
  ts(`class A { @IsInt() @Min(1) roomId: unknown; }
class B { @Min(1) @IsInt() roomId: unknown; }
for (const K of [A, B]) {
  const o = Object.assign(new K(), { roomId: '1' });
  const e = await validate(o, { stopAtFirstError: true });
  console.log(K.name, JSON.stringify(e[0].constraints));
}`, { sm: true, hl: [1, 2] }),
  cot(
    term(`A {"min":"roomId must not be less than 1"}
B {"isInt":"roomId must be an integer number"}`, { sm: true, hl: [1, 2], title: 'output · stopAtFirstError' }),
    box('One error per field', `Use ${c('stopAtFirstError: true')} on ${c('ValidationPipe')} (${c('/mot-loi')}).`, 'lam'),
  ),
  'r64',
)}
${box('Trap #5: Decorators run bottom-up (closest to property first)', `With ${c('stopAtFirstError: true')}, put the <b>type check closest to the property name</b> (${c('@Min(1) @IsInt() roomId')}) so ${c('"1"')} reports "must be an integer", not "must not be less than 1".`, 'xanh')}`,
  },

  {
    t: 'Shaping errors for frontends: exceptionFactory',
    body: `${ts(`function theoTruong(errs: ValidationError[]) {
  return new BadRequestException({
    code: 'VALIDATION',
    errors: Object.fromEntries(errs.map((e) => [e.property, Object.values(e.constraints ?? {})[0]])),
  });
}
@Post('loi-gon') loiGon(
  @Body(new ValidationPipe({ stopAtFirstError: true, exceptionFactory: theoTruong })) dto: CreateBookingDto,
) { return dto; }`, { sm: true, hl: [3, 4, 8] })}
${term(`POST /loi-gon  {"roomId":"1","studentId":"an","email":"an@","purpose":"x","attendees":99,"loai":"tiec"}
  → 400 {"code":"VALIDATION","errors":{
      "roomId":"roomId must not be less than 1",
      "studentId":"studentId phải dạng SE + 6 chữ số, ví dụ SE170001",
      "email":"email không hợp lệ", "attendees":"phòng lab tối đa 40 người, bạn ghi 99", …}}`, { sm: true, hl: [2, 3, 4, 5], title: 'POST /loi-gon → field-mapped 400' })}
${box('Why frontend teams prefer this', `Instead of guessing which sentence belongs to which input in ${c('message: string[]')}, the form reads ${c('errors.email')} directly.`, 'xanh')}`,
  },

  {
    t: 'New in Nest 12: Standard Schema &amp; Zod',
    body: `${standardSchemaSvg()}
${two(
  box('Single source of truth', `No separate DTO class to maintain: define the schema once and derive the TypeScript type with ${c('z.infer<typeof BookingSchema>')}.`, 'xanh'),
  box('Flexible registration', `Pass ${c('new StandardSchemaValidationPipe()')} directly inside ${c('@Body({ schema, pipes })')} or register it globally.`, 'lam'),
)}`,
  },

  {
    t: 'Zod in action on Nest 12',
    body: `${ts(`const BookingSchema = z.object({
  roomId: z.number().int().min(1),
  studentId: z.string().regex(/^SE\\d{6}$/),
  attendees: z.number().int().min(1).max(40),
});

@Post('zod')
zod(
  @Body({ schema: BookingSchema, pipes: [new StandardSchemaValidationPipe()] })
  dto: z.infer<typeof BookingSchema>,
) { return { nhan: dto }; }`, { sm: true, hl: [1, 9, 10] })}
${term(`POST /zod  {"roomId":1,"studentId":"SE170001","attendees":20}
  → 201 {"nhan":{"roomId":1,"studentId":"SE170001","attendees":20}}
POST /zod  {"roomId":"1","studentId":"an","attendees":99}
  → 400 {"message":["roomId: Invalid input: expected number, received string",
         "studentId: Invalid string: must match pattern /^SE\\\\d{6}$/",
         "attendees: Too big: expected number to be <=40"],"error":"Bad Request","statusCode":400}`, { sm: true, hl: [2, 4, 5, 6] })}
<p class="nho" style="margin:0">Notice each error message is automatically prefixed with its field path (${c('roomId: …')}, ${c('studentId: …')}, ${c('attendees: …')}).</p>`,
  },

  {
    t: 'class-validator or Zod? Honest trade-offs',
    giua: true,
    body: `${bang(
      ['Criterion', 'class-validator DTO', 'Zod / Standard Schema'],
      [
        ['Where the rules live', 'Decorators on a <b>class</b>', 'A <b>schema value</b>; type inferred via ' + c('z.infer')],
        ['Nest ecosystem', 'OpenAPI plugin reads it (4.4), mapped types (4.3), serialization', 'OpenAPI needs extra work; mapped types do not apply'],
        ['Share with TS frontend', 'Awkward (decorators, ' + c('reflect-metadata') + ')', 'Easy — the <b>same schema</b> validates the form'],
        ['Typical in companies', 'The default in most Nest codebases today', 'Growing; common in full-stack TypeScript teams'],
      ],
      { crit: true, co: 20 },
    )}
${box('Path in this course', 'We use <b>class-validator</b> as the main path because it dominates existing Nest codebases and feeds OpenAPI docs for free (Lesson 4.4). Zod at the boundary is taught from zero in TypeScript Ch. 13.', 'lam')}`,
  },

  {
    t: 'Exercise (20 min): a rule across two fields',
    body: `<p style="font-size:22px;margin:0">Write a custom decorator ${c("@SauTruong('start', 240)")} using ${c('registerDecorator')}: ${c('end')} must be <b>strictly after</b> ${c('start')} and at most <b>240 minutes</b> later. Verify all four cases:</p>
${exerciseCases()}
${box('Design hint', `Single-field decorators only see one value. Inside a custom validator, ${c('ValidationArguments.object')} gives you the <b>entire DTO</b> so ${c('end')} can read ${c('start')}. Combine with ${c('@IsISO8601({ strict: true })')}.`, 'lam')}`,
  },

  {
    t: 'Solution (1/2): registerDecorator across fields',
    body: `${ts(`export function SauTruong(ten: string, toiDaPhut: number, opts?: ValidationOptions) {
  return (obj: object, prop: string) => registerDecorator({
    name: 'sauTruong', target: obj.constructor, propertyName: prop,
    constraints: [ten, toiDaPhut], options: opts, validator: {
      validate(v: unknown, a: ValidationArguments) {
        const truoc = Date.parse((a.object as Record<string, string>)[a.constraints[0]]);
        const sau = Date.parse(String(v));
        if (Number.isNaN(truoc) || Number.isNaN(sau)) return false;
        return sau > truoc && sau - truoc <= a.constraints[1] * 60_000;
      },
      defaultMessage: (a) =>
        \`\${a.property} phải sau \${a.constraints[0]} và không quá \${a.constraints[1]} phút\`,
    },
  }); }`, { sm: true, hl: [2, 6, 9, 12] })}
${box('Key detail', `${c('a.constraints')} carries ${c("['start', 240]")}, and ${c('a.object')} holds the incoming DTO — letting one property validate itself against another.`, 'xanh')}`,
  },

  {
    t: 'Solution (2/2): real output &amp; what stays out of DTOs',
    body: `${ts(`class KhungGioDto {
  @IsISO8601({ strict: true }) start: string;
  @IsISO8601({ strict: true }) @SauTruong('start', 240) end: string;
}`, { sm: true, hl: [2, 3] })}
${term(`POST /khung  {"start":"2027-01-05T07:30:00+07:00","end":"2027-01-05T09:30:00+07:00"}
  → 201 {"start":"2027-01-05T07:30:00+07:00","end":"2027-01-05T09:30:00+07:00"}
POST /khung  {"start":"2027-01-05T09:30:00+07:00","end":"2027-01-05T07:30:00+07:00"}
  → 400 {"message":["end phải sau start và không quá 240 phút"],"error":"Bad Request","statusCode":400}
POST /khung  {"start":"2027-01-05T07:00:00+07:00","end":"2027-01-05T13:00:00+07:00"}
  → 400 {"message":["end phải sau start và không quá 240 phút"],"error":"Bad Request","statusCode":400}
POST /khung  {"start":"2027-02-30T07:00:00+07:00","end":"2027-02-30T08:00:00+07:00"}
  → 400 {"message":["start must be a valid ISO 8601 date string","end must be a valid ISO 8601…"]}`, { sm: true, hl: [2, 4, 6, 8] })}
${box('Notice what is NOT in the DTO: "not in the past"', `Checking against "now" depends on the clock. Put that rule in the <b>service</b> using an injected ${c('Clock')} (Lesson 2.8) so tests can freeze time — keep DTOs pure shape &amp; format checks.`, 'lam')}`,
  },

  {
    t: 'On the job: from API spec to code review',
    body: `${flow([
      { t: '1. Spec / OpenAPI', s: 'field · type · rule', mau: '#336791' },
      { t: '2. DTO decorators', s: '1 row → 1 decorator', mau: '#e08a1e' },
      { t: '3. Bad-body test', s: 'prove 400 per route', mau: '#2f7d4f' },
      { t: '4. Code review', s: 'class + value import', mau: '#b85a2b' },
    ], { h: 126, fs: 21 })}
${icards([
  [icCode, 'Mechanical &amp; reviewable', 'Customer spreadsheets or OpenAPI rows translate 1-to-1 into decorator lines everyone can audit.'],
  [icBug, 'Fast bug fixes', 'Tester reports "API accepted 99 people"? The fix and its proof are <b>one decorator + one test case</b>.'],
  [icCheck, 'PR review question', 'Ask on every PR: is every <code>@Body()</code> typed with a <b>class</b>, imported as a <b>value</b>?'],
], 3, { fs: 19 })}
${box('Key terms', `${kw('DTO')} ${kw('ValidationPipe')} ${kw('design:paramtypes')} ${kw('stopAtFirstError')} ${kw('Standard Schema')}`, 'lam')}`,
  },

  {
    t: 'Check yourself',
    to: true,
    giua: true,
    body: `<ol>
<li>Why do an ${c('interface')} and ${c('import type')} both silently disable ${c('ValidationPipe')} — and what ends up in ${c('design:paramtypes')}?</li>
<li>With ${c('stopAtFirstError: true')}, why does ${c('@Min(1) @IsInt() roomId')} give a clearer error on ${c('"1"')} than ${c('@IsInt() @Min(1) roomId')}?</li>
<li>Why does "booking cannot be in the past" belong in the <b>service</b> rather than inside the DTO?</li>
</ol>
${box('Answers', `1) Neither exists at runtime: ${c('interface')} emits ${c('[Object]')} (skipped by design) and ${c('import type')} emits ${c('[Function]')}. 2) Decorators run bottom-up (closest to property first), so putting ${c('@IsInt()')} next to ${c('roomId')} catches the wrong type before the range check. 3) It depends on the clock; injecting a ${c('Clock')} in the service lets unit tests freeze time cleanly.`, 'xanh')}`,
  },

  {
    t: 'Summary',
    to: true,
    giua: true,
    body: `<ul>
<li>A DTO must be a <b>class imported as a value</b> — ${c('interface')} or ${c('import type')} disables validation silently</li>
<li>${c('ValidationPipe')} returns <b>400</b> with ${c('message: string[]')}; customize per rule (${c('message')}) or whole shape (${c('exceptionFactory')})</li>
<li>Always test messages using ${c('$value')} with the field missing (${c('{}')})</li>
<li>With ${c('stopAtFirstError')}, put the <b>type check closest</b> to the property name</li>
<li><b>Nest 12</b> adds Standard Schema (${c('@Body({ schema })')}) for <b>Zod / Valibot / ArkType</b></li>
</ul>
${box('Next: Lesson 4.2 — ValidationPipe options', `Find out why ${c('laDto')} was ${c('false')}: ${c('transform: true')}, ${c('whitelist')}, ${c('forbidNonWhitelisted')}, and global pipe setup.`, 'lam')}`,
  },
]);
