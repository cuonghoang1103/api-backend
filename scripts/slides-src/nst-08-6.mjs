/**
 * nst-08-6 — NestJS · Chapter 8 · Lesson 8.6 "Project milestone 8: tests that catch real bugs in the project"
 * Source: ngu-canh/bai-web.html (NestJS 8.6 — Milestone 8: let the brief write the tests).
 * All code snippets and terminal outputs are taken directly from real runs in the source lesson.
 */
import { lamDeck, ts, sql, json, term, bang, two, cot, box, steps, icards, iconSvg, flow, vsd, c, cap } from './_nst-chung.mjs';

export const deck = {
  key: 'nst-08-6',
  code: 'NEST 8.6',
  title: 'Milestone 8: tests that catch real bugs',
  sub: 'spec tests from brief & contract · 2 real bugs fixed · unit/db projects · coverage floor · 8/8 mutants',
};

/* SVG 1 — Everyday metaphor: Builder's memory vs Inspector's blueprint (Slide 3). */
const blueprintSvg = () => `<svg viewBox="0 0 1110 272" width="1110" height="272" font-family="Arial">
  <defs>
    <marker id="arR" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#c0392b"/></marker>
    <marker id="arG" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#2f7d4f"/></marker>
    <marker id="arN" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#404040"/></marker>
  </defs>
  <rect x="10" y="8" width="522" height="256" rx="14" fill="#fdf0ee" stroke="#c0392b" stroke-width="3"/>
  <text x="271" y="42" text-anchor="middle" font-size="20" font-weight="800" fill="#a52a1d">Builder checks from memory (Milestone 1–7)</text>
  <rect x="34" y="62" width="196" height="66" rx="10" fill="#fff" stroke="#c0392b" stroke-width="2"/>
  <text x="132" y="92" text-anchor="middle" font-size="19" font-weight="700" fill="#333">Write code</text>
  <text x="132" y="115" text-anchor="middle" font-size="16" fill="#666">same author</text>
  <rect x="312" y="62" width="196" height="66" rx="10" fill="#fff" stroke="#c0392b" stroke-width="2"/>
  <text x="410" y="92" text-anchor="middle" font-size="19" font-weight="700" fill="#333">Write tests</text>
  <text x="410" y="115" text-anchor="middle" font-size="16" fill="#666">right after</text>
  <line x1="234" y1="84" x2="306" y2="84" stroke="#c0392b" stroke-width="3" marker-end="url(#arR)"/>
  <line x1="308" y1="108" x2="236" y2="108" stroke="#c0392b" stroke-width="3" stroke-dasharray="5 4" marker-end="url(#arR)"/>
  <text x="271" y="162" text-anchor="middle" font-size="18" font-weight="700" fill="#a52a1d">Tests only check what the code already does</text>
  <rect x="38" y="180" width="466" height="68" rx="10" fill="#fff" stroke="#e3a59c" stroke-width="2"/>
  <text x="271" y="208" text-anchor="middle" font-size="17" font-weight="700" fill="#c0392b">Blind spot: short notes, happy paths</text>
  <text x="271" y="234" text-anchor="middle" font-size="16" fill="#555">→ 2 real bugs survived across milestones</text>

  <line x1="538" y1="136" x2="570" y2="136" stroke="#404040" stroke-width="4" marker-end="url(#arN)"/>

  <rect x="578" y="8" width="522" height="256" rx="14" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="3"/>
  <text x="839" y="42" text-anchor="middle" font-size="20" font-weight="800" fill="#1f6b40">Inspector uses the blueprint (Milestone 8)</text>
  <rect x="602" y="62" width="206" height="66" rx="10" fill="#fff" stroke="#336791" stroke-width="2.5"/>
  <text x="705" y="92" text-anchor="middle" font-size="18" font-weight="700" fill="#245077">Brief + Contract</text>
  <text x="705" y="115" text-anchor="middle" font-size="16" fill="#666">0.2 &amp; OpenAPI DTO</text>
  <line x1="812" y1="95" x2="866" y2="95" stroke="#2f7d4f" stroke-width="3" marker-end="url(#arG)"/>
  <rect x="872" y="62" width="204" height="66" rx="10" fill="#fff" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="974" y="92" text-anchor="middle" font-size="18" font-weight="700" fill="#1f6b40">Spec tests</text>
  <text x="974" y="115" text-anchor="middle" font-size="16" fill="#666">boundary &amp; clock</text>
  <text x="839" y="162" text-anchor="middle" font-size="18" font-weight="700" fill="#1f6b40">Tests verify what we promised users</text>
  <rect x="606" y="180" width="466" height="68" rx="10" fill="#fff" stroke="#9fd0b2" stroke-width="2"/>
  <text x="839" y="208" text-anchor="middle" font-size="17" font-weight="700" fill="#1f6b40">Independent checklist exposes drift</text>
  <text x="839" y="234" text-anchor="middle" font-size="16" fill="#555">→ catches both real bugs + 1 open question</text>
</svg>`;

/* SVG 2 — Two independent sources converging on dac-ta.e2e.spec.ts (Slide 5). */
const sourcesSvg = () => `<svg viewBox="0 0 1110 278" width="1110" height="278" font-family="Arial">
  <defs>
    <marker id="arB" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#b85a2b"/></marker>
  </defs>
  <rect x="10" y="12" width="346" height="114" rx="12" fill="#eef4fa" stroke="#336791" stroke-width="3"/>
  <text x="183" y="44" text-anchor="middle" font-size="20" font-weight="800" fill="#245077">Published Contract (DTO)</text>
  <text x="183" y="74" text-anchor="middle" font-size="16" fill="#444" font-family="Menlo,monospace">@Length(0, 300) on note</text>
  <text x="183" y="104" text-anchor="middle" font-size="17" font-weight="700" fill="#336791">Boundaries: 0, 200, 300, 301</text>

  <rect x="10" y="152" width="346" height="114" rx="12" fill="#fff7ef" stroke="#e08a1e" stroke-width="3"/>
  <text x="183" y="184" text-anchor="middle" font-size="20" font-weight="800" fill="#b85a2b">Project Brief (Lesson 0.2)</text>
  <text x="183" y="214" text-anchor="middle" font-size="17" fill="#444">“Cancel before the start time”</text>
  <text x="183" y="244" text-anchor="middle" font-size="17" font-weight="700" fill="#b85a2b">Both sides: before vs 08:00</text>

  <path d="M358,69 L418,128" stroke="#b85a2b" stroke-width="3" fill="none" marker-end="url(#arB)"/>
  <path d="M358,209 L418,150" stroke="#b85a2b" stroke-width="3" fill="none" marker-end="url(#arB)"/>

  <rect x="424" y="66" width="290" height="146" rx="14" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="3"/>
  <text x="569" y="110" text-anchor="middle" font-size="19" font-weight="800" fill="#1f6b40" font-family="Menlo,monospace">dac-ta.e2e.spec.ts</text>
  <text x="569" y="142" text-anchor="middle" font-size="18" fill="#333">6 spec-driven e2e tests</text>
  <text x="569" y="174" text-anchor="middle" font-size="16" font-weight="700" fill="#2f7d4f">taoApp() + injectable Clock</text>

  <line x1="716" y1="139" x2="770" y2="139" stroke="#b85a2b" stroke-width="3.5" marker-end="url(#arB)"/>

  <rect x="776" y="34" width="324" height="210" rx="14" fill="#fdf0ee" stroke="#c0392b" stroke-width="3"/>
  <text x="938" y="70" text-anchor="middle" font-size="21" font-weight="800" fill="#a52a1d">2 Real Bugs Exposed</text>
  <rect x="796" y="88" width="284" height="62" rx="9" fill="#fff" stroke="#e3a59c" stroke-width="2"/>
  <text x="938" y="114" text-anchor="middle" font-size="17" font-weight="700" fill="#c0392b">Bug 1: note = 300 chars</text>
  <text x="938" y="138" text-anchor="middle" font-size="16" fill="#555">expected 201 → got 500</text>
  <rect x="796" y="162" width="284" height="62" rx="9" fill="#fff" stroke="#e3a59c" stroke-width="2"/>
  <text x="938" y="188" text-anchor="middle" font-size="17" font-weight="700" fill="#c0392b">Bug 2: cancel at 08:00</text>
  <text x="938" y="212" text-anchor="middle" font-size="16" fill="#555">expected 403 → got 200</text>
</svg>`;

/* SVG 3 — Contract vs DB Column Drift Ruler (Slide 8). */
const driftSvg = () => `<svg viewBox="0 0 1110 212" width="1110" height="212" font-family="Arial">
  <text x="235" y="24" text-anchor="middle" font-size="16" font-weight="800" fill="#1f6b40">0 → 201 ✓</text>
  <text x="670" y="24" text-anchor="middle" font-size="16" font-weight="800" fill="#1f6b40">200 → 201 ✓</text>
  <text x="890" y="24" text-anchor="middle" font-size="16" font-weight="800" fill="#c0392b">300 → 500 ✗</text>
  <text x="1032" y="24" text-anchor="middle" font-size="16" font-weight="800" fill="#245077">301 → 400 ✓</text>

  <line x1="230" y1="34" x2="230" y2="176" stroke="#999" stroke-width="1.5" stroke-dasharray="4 4"/>
  <line x1="670" y1="34" x2="670" y2="176" stroke="#c0392b" stroke-width="2" stroke-dasharray="4 4"/>
  <line x1="910" y1="34" x2="910" y2="176" stroke="#336791" stroke-width="2" stroke-dasharray="4 4"/>

  <text x="10" y="66" font-size="19" font-weight="800" fill="#245077">DTO / OpenAPI</text>
  <text x="10" y="90" font-size="16" fill="#555" font-family="Menlo,monospace">@Length(0, 300)</text>
  <rect x="230" y="44" width="680" height="50" rx="8" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="570" y="75" text-anchor="middle" font-size="18" font-weight="700" fill="#1f6b40">Published contract accepts 0 – 300 chars (Milestone 4)</text>
  <rect x="910" y="44" width="188" height="50" rx="8" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <text x="1004" y="75" text-anchor="middle" font-size="17" font-weight="700" fill="#245077">400 Bad Req</text>

  <text x="10" y="142" font-size="19" font-weight="800" fill="#b85a2b">PostgreSQL DB</text>
  <text x="10" y="166" font-size="16" fill="#555" font-family="Menlo,monospace">VARCHAR(200)</text>
  <rect x="230" y="120" width="440" height="50" rx="8" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="450" y="151" text-anchor="middle" font-size="18" font-weight="700" fill="#1f6b40">DB stores 0 – 200 chars (Milestone 6)</text>
  <rect x="670" y="120" width="240" height="50" rx="8" fill="#fdf0ee" stroke="#c0392b" stroke-width="3"/>
  <text x="790" y="151" text-anchor="middle" font-size="18" font-weight="800" fill="#c0392b">201–300: PG 500!</text>
  <rect x="910" y="120" width="188" height="50" rx="8" fill="#f6f6f6" stroke="#bbb" stroke-width="2" stroke-dasharray="5 4"/>
  <text x="1004" y="151" text-anchor="middle" font-size="16" fill="#666">blocked by DTO</text>

  <text x="660" y="202" text-anchor="middle" font-size="17" font-weight="700" fill="#1f6b40">Fix: widen DB column to VARCHAR(300) — matches published contract, zero breaking change</text>
</svg>`;

/* SVG 4 — Pure CASL Policy + Injected Clock Architecture (Slide 9). */
const clockPolicySvg = () => `<svg viewBox="0 0 1110 264" width="1110" height="264" font-family="Arial">
  <defs>
    <marker id="arP" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#b85a2b"/></marker>
    <marker id="arPR" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#c0392b"/></marker>
    <marker id="arPG" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#2f7d4f"/></marker>
  </defs>
  <rect x="10" y="16" width="206" height="98" rx="12" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <text x="113" y="48" text-anchor="middle" font-size="19" font-weight="800" fill="#245077">Injected Clock</text>
  <text x="113" y="75" text-anchor="middle" font-size="16" fill="#333" font-family="Menlo,monospace">clock.now()</text>
  <text x="113" y="100" text-anchor="middle" font-size="16" fill="#555">08:00 in test</text>

  <rect x="10" y="148" width="206" height="98" rx="12" fill="#fff7ef" stroke="#e08a1e" stroke-width="2.5"/>
  <text x="113" y="180" text-anchor="middle" font-size="19" font-weight="800" fill="#b85a2b">Booking Row</text>
  <text x="113" y="207" text-anchor="middle" font-size="16" fill="#333" font-family="Menlo,monospace">start: 07:30</text>
  <text x="113" y="232" text-anchor="middle" font-size="16" fill="#555">status: APPROVED</text>

  <path d="M218,65 L252,115" stroke="#b85a2b" stroke-width="3" fill="none" marker-end="url(#arP)"/>
  <path d="M218,197 L252,147" stroke="#b85a2b" stroke-width="3" fill="none" marker-end="url(#arP)"/>

  <rect x="256" y="54" width="266" height="154" rx="12" fill="#fffaf5" stroke="#b85a2b" stroke-width="3"/>
  <text x="389" y="92" text-anchor="middle" font-size="19" font-weight="800" fill="#b85a2b">BookingsService.kiem()</text>
  <text x="389" y="122" text-anchor="middle" font-size="16" fill="#555">computes time flag:</text>
  <text x="389" y="152" text-anchor="middle" font-size="16" font-weight="700" fill="#245077" font-family="Menlo,monospace">started = start &lt;= now</text>
  <text x="389" y="186" text-anchor="middle" font-size="16" fill="#666">I/O &amp; Clock stay here</text>

  <line x1="524" y1="131" x2="564" y2="131" stroke="#b85a2b" stroke-width="3.5" marker-end="url(#arP)"/>

  <rect x="568" y="38" width="242" height="186" rx="14" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="3"/>
  <text x="689" y="76" text-anchor="middle" font-size="19" font-weight="800" fill="#1f6b40" font-family="Menlo,monospace">bookingAbility(u)</text>
  <text x="689" y="108" text-anchor="middle" font-size="18" font-weight="700" fill="#2f7d4f">Pure CASL Policy</text>
  <text x="689" y="142" text-anchor="middle" font-size="16" fill="#444">No DB · No HTTP</text>
  <text x="689" y="168" text-anchor="middle" font-size="16" fill="#444">No Date.now()</text>
  <text x="689" y="202" text-anchor="middle" font-size="16" font-weight="700" fill="#1f6b40">Unit-tested in ms!</text>

  <path d="M812,102 L852,72" stroke="#c0392b" stroke-width="3" fill="none" marker-end="url(#arPR)"/>
  <path d="M812,160 L852,190" stroke="#2f7d4f" stroke-width="3" fill="none" marker-end="url(#arPG)"/>

  <rect x="856" y="16" width="244" height="104" rx="12" fill="#fdf0ee" stroke="#c0392b" stroke-width="2.5"/>
  <text x="978" y="46" text-anchor="middle" font-size="16" font-weight="700" fill="#333" font-family="Menlo,monospace">role !== 'ADMIN'</text>
  <text x="978" y="72" text-anchor="middle" font-size="16" fill="#555">&amp; started === true</text>
  <text x="978" y="102" text-anchor="middle" font-size="17" font-weight="800" fill="#c0392b">→ 403 Lịch đã bắt đầu</text>

  <rect x="856" y="142" width="244" height="104" rx="12" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="978" y="172" text-anchor="middle" font-size="16" font-weight="700" fill="#333" font-family="Menlo,monospace">role === 'ADMIN'</text>
  <text x="978" y="198" text-anchor="middle" font-size="16" fill="#555">keeps cancel right</text>
  <text x="978" y="228" text-anchor="middle" font-size="17" font-weight="800" fill="#1f6b40">→ 200 (broken room)</text>
</svg>`;

/* SVG 5 — Vitest Two-Project Architecture: unit vs db (Slide 12). */
const projectsSvg = () => `<svg viewBox="0 0 1110 310" width="1110" height="310" font-family="Arial">
  <defs>
    <marker id="arU" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#2f7d4f"/></marker>
    <marker id="arD" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#336791"/></marker>
  </defs>
  <rect x="10" y="10" width="1090" height="132" rx="14" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="3"/>
  <rect x="26" y="26" width="178" height="100" rx="10" fill="#2f7d4f"/>
  <text x="115" y="68" text-anchor="middle" font-size="26" font-weight="800" fill="#fff">unit</text>
  <text x="115" y="102" text-anchor="middle" font-size="16" fill="#e6f5ec">test:unit / watch</text>
  <line x1="206" y1="76" x2="232" y2="76" stroke="#2f7d4f" stroke-width="3" marker-end="url(#arU)"/>
  <rect x="236" y="34" width="248" height="84" rx="10" fill="#fff" stroke="#9fd0b2" stroke-width="2"/>
  <text x="360" y="68" text-anchor="middle" font-size="17" font-weight="700" fill="#1f6b40" font-family="Menlo,monospace">src/**/*.spec.ts</text>
  <text x="360" y="98" text-anchor="middle" font-size="16" fill="#555">excludes *.db &amp; *.e2e</text>
  <line x1="486" y1="76" x2="518" y2="76" stroke="#2f7d4f" stroke-width="3" marker-end="url(#arU)"/>
  <rect x="522" y="34" width="246" height="84" rx="10" fill="#fff" stroke="#9fd0b2" stroke-width="2"/>
  <text x="645" y="68" text-anchor="middle" font-size="19" font-weight="800" fill="#1f6b40">Node.js ONLY</text>
  <text x="645" y="98" text-anchor="middle" font-size="16" fill="#555">No PostgreSQL needed</text>
  <line x1="770" y1="76" x2="802" y2="76" stroke="#2f7d4f" stroke-width="3" marker-end="url(#arU)"/>
  <rect x="806" y="34" width="278" height="84" rx="10" fill="#fff" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="945" y="68" text-anchor="middle" font-size="19" font-weight="800" fill="#1f6b40">16 tests in 711 ms</text>
  <text x="945" y="98" text-anchor="middle" font-size="16" fill="#555">3 files · run on every save</text>

  <rect x="10" y="164" width="1090" height="136" rx="14" fill="#eef4fa" stroke="#336791" stroke-width="3"/>
  <rect x="26" y="180" width="178" height="104" rx="10" fill="#336791"/>
  <text x="115" y="224" text-anchor="middle" font-size="26" font-weight="800" fill="#fff">db</text>
  <text x="115" y="258" text-anchor="middle" font-size="16" fill="#dce9f5">test:db / CI push</text>
  <line x1="206" y1="232" x2="232" y2="232" stroke="#336791" stroke-width="3" marker-end="url(#arD)"/>
  <rect x="236" y="186" width="248" height="92" rx="10" fill="#fff" stroke="#b9d0e4" stroke-width="2"/>
  <text x="360" y="216" text-anchor="middle" font-size="16" font-weight="700" fill="#245077" font-family="Menlo,monospace">*.e2e.spec.ts</text>
  <text x="360" y="242" text-anchor="middle" font-size="16" font-weight="700" fill="#245077" font-family="Menlo,monospace">*.db.spec.ts</text>
  <text x="360" y="266" text-anchor="middle" font-size="16" fill="#555">filename names project</text>
  <line x1="486" y1="232" x2="518" y2="232" stroke="#336791" stroke-width="3" marker-end="url(#arD)"/>
  <rect x="522" y="186" width="246" height="92" rx="10" fill="#fff" stroke="#b9d0e4" stroke-width="2"/>
  <text x="645" y="216" text-anchor="middle" font-size="18" font-weight="800" fill="#245077">Template → w1…wN</text>
  <text x="645" y="244" text-anchor="middle" font-size="16" fill="#555">globalSetup + db-reset</text>
  <text x="645" y="268" text-anchor="middle" font-size="16" fill="#555">1 DB per worker</text>
  <line x1="770" y1="232" x2="802" y2="232" stroke="#336791" stroke-width="3" marker-end="url(#arD)"/>
  <rect x="806" y="186" width="278" height="92" rx="10" fill="#fff" stroke="#336791" stroke-width="2.5"/>
  <text x="945" y="218" text-anchor="middle" font-size="18" font-weight="800" fill="#245077">All 51 tests in 5.22 s</text>
  <text x="945" y="244" text-anchor="middle" font-size="16" fill="#555">8 db + 3 unit = 11 files</text>
  <text x="945" y="268" text-anchor="middle" font-size="16" font-weight="700" fill="#1f6b40">(was 8.71 s serially for 31)</text>
</svg>`;

/* SVG 6 — Coverage Floor vs Target Meter (Slide 14). */
const covMeterSvg = () => `<svg viewBox="0 0 1110 164" width="1110" height="164" font-family="Arial">
  <text x="10" y="54" font-size="20" font-weight="800" fill="#1f6b40">Lines</text>
  <rect x="150" y="28" width="750" height="36" rx="8" fill="#eef2f5" stroke="#ccd6e0" stroke-width="1.5"/>
  <rect x="150" y="28" width="698" height="36" rx="8" fill="#2f7d4f"/>
  <text x="480" y="53" text-anchor="middle" font-size="18" font-weight="800" fill="#fff">Actual: 93.01%</text>
  <line x1="825" y1="22" x2="825" y2="70" stroke="#e08a1e" stroke-width="3.5" stroke-dasharray="5 3"/>
  <text x="820" y="17" text-anchor="end" font-size="16" font-weight="800" fill="#b85a2b">Floor 90% ✓</text>
  <line x1="863" y1="22" x2="863" y2="70" stroke="#c0392b" stroke-width="3.5" stroke-dasharray="5 3"/>
  <text x="916" y="53" font-size="17" font-weight="800" fill="#c0392b">95% → Exit 1 ✗</text>

  <text x="10" y="134" font-size="20" font-weight="800" fill="#245077">Branches</text>
  <rect x="150" y="108" width="750" height="36" rx="8" fill="#eef2f5" stroke="#ccd6e0" stroke-width="1.5"/>
  <rect x="150" y="108" width="575" height="36" rx="8" fill="#336791"/>
  <text x="430" y="133" text-anchor="middle" font-size="18" font-weight="800" fill="#fff">Actual: 76.72%</text>
  <line x1="713" y1="102" x2="713" y2="150" stroke="#e08a1e" stroke-width="3.5" stroke-dasharray="5 3"/>
  <text x="713" y="96" text-anchor="middle" font-size="16" font-weight="800" fill="#b85a2b">Floor 75% ✓</text>
  <text x="916" y="133" font-size="17" font-weight="800" fill="#b85a2b">Just below actual</text>
</svg>`;

export const slides = lamDeck({ chuong: 'Chapter 8 — Testing Nest apps', bai: '8.6' }, [
  {
    cover: true,
    t: 'Project milestone 8:<br>tests that catch real bugs',
    sub: 'Let the brief and the published contract write the tests —<br>then organise unit/DB projects, a coverage floor, and mutation checks.',
  },

  {
    t: 'What you will build in Milestone 8',
    giua: true,
    body: `
${flow([
  { t: 'Brief & DTO', s: '0.2 + OpenAPI', mau: '#336791' },
  { t: 'Spec tests', s: '2 red bugs', mau: '#c0392b' },
  { t: 'Fix & log', s: 'DB, CASL, README', mau: '#e08a1e' },
  { t: 'Scale & guard', s: 'unit/db · 8/8', mau: '#2f7d4f' },
], { h: 106, fs: 21 })}
${steps([
  'Write <b>specification tests</b> directly from the <b>brief (0.2)</b> and the <b>published DTO/OpenAPI contract</b>',
  'Expose and fix <b>two real bugs</b> that hid in the project across multiple milestones',
  'Tell a <b>bug</b> apart from an <b>open product question</b> — ask and log instead of guessing',
  'Split Vitest into <b>unit</b> (0.7 s, no DB) and <b>db</b> (parallel per-worker DB; all 51 tests in 5.22 s)',
  'Lock in quality with a <b>coverage floor</b> (90% lines / 75% branches) and an <b>8/8 mutation check</b>',
])}
${box('Milestone goal', 'Move from “tests that confirm what I just typed” to an independent safety net that catches real contract, logic, and security regressions.', 'lam')}`,
  },

  {
    t: 'Everyday example: let the blueprint write the checklist',
    body: `
${blueprintSvg()}
<p style="font-size:22px;margin:0">If a builder inspects their own house from memory, they check what they built — not what the blueprint promised. Up to Milestone 7, every test was written by the code author right after coding.</p>
${two(
  box('What changed in Milestone 8', `We test from <b>two external sources</b>: the brief (0.2) and the published DTO limits shown in ${c('/docs')}.`, 'xanh'),
  box('Why it works', 'Both sources immediately exposed <b>two real bugs</b> that had passed every earlier milestone.', ''),
)}`,
  },

  {
    t: 'What changes: Milestone 7 → Milestone 8',
    body: `
${bang(['Area', 'Milestone 7', 'Milestone 8'], [
  ['App setup in tests', `${c('createNestApplication()')} without ${c('main.ts')} settings`, `${c('taoApp()')} + ${c('cauHinhApp()')} shared with ${c('main.ts')} (8.3)`],
  ['Global guards', `${c('APP_GUARD useClass')}`, `${c('useExisting')} — replaceable in tests (8.2)`],
  ['Test database', 'One DB, files run serially (<b>8.71&nbsp;s</b>)', 'Per-worker TEMPLATE DB, parallel (<b>5.22&nbsp;s</b>)'],
  ['Suites', 'One combined suite', `${c('unit')} (no DB) and ${c('db')} projects`],
  ['Tests', '31 tests', '<b>51 tests</b> (+14 from lab 8.5, +6 from brief)'],
  ['Bugs', '<span class="do">2 unknown</span>', '<span class="xanh">2 found and fixed</span>'],
], { crit: true, co: 20, hl: [5] })}
${box('Faster AND stronger', 'Running <b>65% more tests</b> (31 → 51) in <b>40% less time</b> (8.71 s → 5.22 s) — while catching two bugs that lived in the project for milestones.', 'xanh')}`,
  },

  {
    t: 'Two independent sources of specification tests',
    body: `
${sourcesSvg()}
${two(
  box('Boundary values (Testing 1.4)', `For ${c('@Length(0, 300)')}, never stop at a short happy-path note. Probe the exact edges: <b>0, 200, 300, 301</b>.`, 'lam'),
  box('Controllable time', `Pass ${c('taoApp({ now: () => bayGio })')} to jump from 07:30 to 08:00 in ms — zero ${c('sleep()')}.`, ''),
)}`,
  },

  {
    t: 'Writing spec tests: dac-ta.e2e.spec.ts',
    body: `
${ts(`let bayGio = new Date('2026-12-01T00:00:00Z');
beforeAll(async () => { app = await taoApp({ now: () => bayGio }); });
describe('ghi chú: DTO công bố tối đa 300 ký tự', () => {
  it.each([[0, 201], [200, 201], [300, 201], [301, 400]])('note %i ký tự ⇒ %i', async (n, ma) => {
    const r = await dat(String(10 + (n % 17)).padStart(2, '0'), { note: 'x'.repeat(n) });
    expect({ n, status: r.status }).toEqual({ n, status: ma }); }); });`, { sm: true, hl: [2, 4] })}
${ts(`describe('đề 0.2: "người đặt được HUỶ trước giờ bắt đầu"', () => {
  it('đã bắt đầu (07:30, bây giờ 08:00) ⇒ không huỷ được', async () => {
    const id = (await dat('04').expect(201)).body.id;
    bayGio = new Date('2027-02-04T08:00:00+07:00');
    const r = await http().delete(\`/bookings/\${id}\`).set(bearer(app, 'an'));
    bayGio = new Date('2026-12-01T00:00:00Z');
    expect({ status: r.status, detail: r.body.detail })
      .toEqual({ status: 403, detail: 'Lịch đã bắt đầu' }); }); });`, { sm: true, hl: [4, 7, 8] })}
${box('Readable test names', `Each ${c('describe')} quotes the exact requirement sentence or published DTO limit — plus a sibling test checks cancelling <i>before</i> start ⇒ 200.`, 'lam')}`,
  },

  {
    t: 'Running spec tests against Milestone 7 → 2 real bugs!',
    body: `
${term(` ✓ dac-ta.e2e.spec.ts > ghi chú: DTO công bố tối đa 300 ký tự > note 0 ký tự ⇒ 201 65ms
 ✓ dac-ta.e2e.spec.ts > ghi chú: DTO công bố tối đa 300 ký tự > note 200 ký tự ⇒ 201 11ms
 × dac-ta.e2e.spec.ts > ghi chú: DTO công bố tối đa 300 ký tự > note 300 ký tự ⇒ 201 18ms
   → expected { n: 300, status: 500 } to deeply equal { n: 300, status: 201 }
 ✓ dac-ta.e2e.spec.ts > ghi chú: DTO công bố tối đa 300 ký tự > note 301 ký tự ⇒ 400 13ms
 ✓ dac-ta.e2e.spec.ts > đề 0.2: … > trước giờ bắt đầu ⇒ huỷ được 30ms
 × dac-ta.e2e.spec.ts > đề 0.2: … > đã bắt đầu (07:30, bây giờ 08:00) ⇒ không huỷ được 16ms
   → expected { status: 200, detail: undefined } to deeply equal { status: 403, …(1) }
      Tests  2 failed | 4 passed (6)`, { sm: true, title: 'vitest run dac-ta.e2e.spec.ts (Milestone 7)', hl: [3, 4, 7, 8, 9] })}
${two(
  box('Failure #1 — note 300 chars', 'Boundary <b>200</b> passed, <b>301</b> returned 400 — but <b>300</b> crashed with <span class="do">500</span>!', 'do2'),
  box('Failure #2 — cancel at 08:00', 'Booking started at <b>07:30</b>, yet DELETE at <b>08:00</b> returned <span class="do">200 OK</span> instead of <b>403</b>.', 'do2'),
)}
${cap('Keep this red output in your PR description: it proves the new tests fail before the fix.')}`,
  },

  {
    t: 'Bug 1 — The contract says 300, the column says 200',
    body: `
${driftSvg()}
${two(
  cot(
    sql(`-- AlterTable (migration 20261124011541_ghi_chu_300)
ALTER TABLE "bookings"
  ALTER COLUMN "note" SET DATA TYPE VARCHAR(300);`, { sm: true }),
    term(`$ npx prisma migrate dev --name ghi_chu_300
Applying migration \`20261124011541_ghi_chu_300\`
Your database is now in sync with your schema.`, { sm: true, title: 'prisma migrate' }),
  ),
  box('Which side is right?', `<ul style="margin:6px 0 0;font-size:18px;gap:5px">
<li>DTO is a <b>published contract</b> — ${c('/docs')} and frontend ${c('maxLength')} already say <b>300</b>.</li>
<li>Widening ${c('VARCHAR(200)')} → ${c('VARCHAR(300)')} is <b>safe</b> for existing rows.</li>
<li>Shrinking the DTO to 200 is a <b>breaking change</b> for clients and needs a version note.</li>
</ul>`, 'xanh'),
  'r64',
)}`,
  },

  {
    t: 'Bug 2 — Pure CASL policy with an injected Clock',
    body: `
${clockPolicySvg()}
${two(
  box('Why keep bookingAbility() pure?', `Computing ${c('started')} in the service lets ${c('bookingAbility(u)')} stay a <b>pure function</b> — unit-testable in milliseconds with zero HTTP or DB.`, 'xanh'),
  box('Deliberate product decision', '<b>Admins</b> still keep cancel rights after start (e.g., room breaks down mid-session). Document it in a comment so it is never accidental.', 'lam'),
)}`,
  },

  {
    t: 'Fixing Bug 2 — Policy, service check & green run',
    body: `
${ts(`// booking.policy.ts — pure CASL rule (no HTTP / DB / Date.now)
export type BookingSubject = { userId: number | null; roomId: number;
  status: string; managerId: number | null; started: boolean };
if (u.role !== 'ADMIN')
  cannot('cancel', 'Booking', { started: true }).because('Lịch đã bắt đầu');
// bookings.service.ts — kiem() computes started with injected Clock
const sub = subject('Booking', { userId: b.userId, roomId: b.roomId,
  status: b.status, managerId: b.room.managerId, started: b.start <= this.clock.now() });`, { sm: true, hl: [4, 5, 8] })}
${term(` ✓ dac-ta.e2e.spec.ts > ghi chú: DTO công bố tối đa 300 ký tự > note 0 ký tự ⇒ 201 74ms
 ✓ dac-ta.e2e.spec.ts > ghi chú: DTO công bố tối đa 300 ký tự > note 200 ký tự ⇒ 201 14ms
 ✓ dac-ta.e2e.spec.ts > ghi chú: DTO công bố tối đa 300 ký tự > note 300 ký tự ⇒ 201 10ms
 ✓ dac-ta.e2e.spec.ts > ghi chú: DTO công bố tối đa 300 ký tự > note 301 ký tự ⇒ 400 9ms
 ✓ dac-ta.e2e.spec.ts > đề 0.2: … > trước giờ bắt đầu ⇒ huỷ được 35ms
 ✓ dac-ta.e2e.spec.ts > đề 0.2: … > đã bắt đầu (07:30, bây giờ 08:00) ⇒ không huỷ được 20ms
      Tests  6 passed (6)`, { sm: true, title: 'vitest run dac-ta.e2e.spec.ts (after fixes)', hl: [7] })}
${box('Result', `All 6 specification tests turn green — and ${c('ForbiddenException')} surfaces CASL’s reason ${c('Lịch đã bắt đầu')}.`, 'xanh')}`,
  },

  {
    t: 'A question, not a fix — when the brief is silent',
    body: `
<p style="font-size:22px;margin:0">While probing the brief, a booking from <b>1 Feb to 1 Aug 2027</b> — holding one room for <b>6 months</b> — was accepted (real run: ${c('201 PENDING')}). The brief never states a maximum duration.</p>
${vsd(
  `<p style="font-size:20px;margin:0"><b>Invent a rule silently in code</b></p><p style="font-size:19px;margin:6px 0 0">Hard-coding “max 4 hours” without asking risks breaking real workflows (e.g., exam week or multi-day workshops).</p>`,
  `<p style="font-size:20px;margin:0"><b>Ask, log, then turn the answer into a test</b></p><p style="font-size:19px;margin:6px 0 0">Ask the BA or customer “maximum duration?”, record it in README, and write a spec test once confirmed.</p>`,
)}
${sql(`## Open questions
- Maximum booking duration? (6 months is accepted today)`, { lang: 'markdown', sm: true })}
${box('Why this matters', 'Specification testing exposes not only <b>bugs in code</b>, but also <b>ambiguities in requirements</b> before users reach production.', 'lam')}`,
  },

  {
    t: 'Organising the suite: unit vs db Vitest projects',
    body: `
${projectsSvg()}
${box('Filename = project ownership', `The DB-backed service test was renamed ${c('bookings.service.db.spec.ts')}: every teammate and Vitest itself can tell immediately whether a test needs PostgreSQL.`, 'lam')}`,
  },

  {
    t: 'vitest.config.ts & real execution speed',
    body: `
${ts(`export default defineConfig({
  test: {
    projects: [
      { extends: true, test: { name: 'unit', include: ['src/**/*.spec.ts'],
          exclude: ['src/**/*.e2e.spec.ts', 'src/**/*.db.spec.ts', 'src/thu/**'], env } },
      { extends: true, test: { name: 'db',
          include: ['src/**/*.e2e.spec.ts', 'src/**/*.db.spec.ts'], env,
          globalSetup: ['src/test/global-setup.ts'], setupFiles: ['src/test/db-reset.ts'] } },
    ],
    coverage: { thresholds: { lines: 90, branches: 75 } }, // floor, not target
  },
});`, { sm: true, hl: [4, 6, 8, 10] })}
${term(`$ unset DATABASE_URL_TEST; npm run test:unit
 Test Files  3 passed (3)   | Tests  16 passed (16)
 Duration  711ms (transform 173ms, setup 0ms, tests 101ms)
$ DATABASE_URL_TEST=postgresql://nst:nst@127.0.0.1:41601/moc8_test npm test
 Test Files  11 passed (11) | Tests  51 passed (51)
 Duration  5.22s (transform 2.10s, setup 6.83s, tests 9.33s)`, { sm: true, hl: [3, 6] })}`,
  },

  {
    t: 'Coverage is a floor, not a target',
    body: `
${covMeterSvg()}
${term(`$ npm run test:cov
File               | % Stmts | % Branch | % Funcs | % Lines | Uncovered Line #s
All files          |   90.59 |    76.72 |   90.78 |   93.01 |
  ...ing.policy.ts |   91.66 |    66.66 |     100 |     100 | 11,20
  rooms.service.ts |      76 |       50 |    87.5 |      75 | 9,23,29,36
$ npx vitest run --coverage --coverage.thresholds.lines=95
ERROR: Coverage for lines (93.01%) does not meet global threshold (95%)
[exit code 1]`, { sm: true, hl: [3, 7] })}
${box('Set the floor just below today’s numbers', `<b>90% lines / 75% branches</b> blocks PRs that add untested code — without forcing pointless tests on trivial ${c('rooms.service.ts')} getters just to chase 100%.`, 'xanh')}`,
  },

  {
    t: 'Mutation check: proving tests catch bugs (8/8)',
    body: `
${flow([
  { t: '1. Clean code', s: '51 / 51 pass', mau: '#2f7d4f' },
  { t: '2. Plant 1 bug', s: 'M1 … M8', mau: '#e08a1e' },
  { t: '3. Run suite', s: 'Vitest 51 tests', mau: '#336791' },
  { t: '4. Must FAIL!', s: 'Caught ✔ 8/8', mau: '#c0392b' },
], { h: 112, fs: 21 })}
${term(`$ npm run test:dot-bien
mã gốc: Tests  51 passed (51)
M1 BẮT ✔  cho đặt lịch bắt đầu ĐÚNG lúc này        Tests  1 failed | 50 passed (51)
M2 BẮT ✔  đủ 30/30 chỗ cũng bị từ chối             Tests  1 failed | 50 passed (51)
M3 BẮT ✔  lịch bị từ chối vẫn hiện là "bận"        Tests  1 failed | 50 passed (51)
M4 BẮT ✔  mất khoá lạc quan (hai người cùng duyệt) Tests  1 failed | 50 passed (51)
M5 BẮT ✔  route quên khai quyền thì MỞ             Tests  1 failed | 50 passed (51)
M6 BẮT ✔  duyệt lại lịch đã duyệt/đã từ chối       Tests  1 failed | 50 passed (51)
M7 BẮT ✔  lỗi 500 lộ thông điệp gốc                Tests  1 failed | 50 passed (51)
M8 BẮT ✔  đăng nhập phân biệt hoa/thường email     Tests  1 failed | 50 passed (51)
— bắt 8/8 đột biến`, { sm: true, title: 'mutation check (lab 8.5)', hl: [11] })}
${box('Coverage vs Mutation', 'Coverage only proves a line <b>executed</b>; mutation testing proves your assertions <b>actually fail when logic breaks</b>.', 'lam')}`,
  },

  {
    t: 'Common testing traps in NestJS projects',
    giua: true,
    body: `
${vsd(
  `<ul style="font-size:20px;margin:4px 0 0;gap:10px">
<li>Writing tests only for code you just typed, using short ${c('"test"')} notes</li>
<li>Booting tests with raw ${c('createNestApplication()')} — missing ${c('main.ts')} pipes &amp; filters</li>
<li>Chasing <b>100% coverage</b> by testing trivial getters</li>
<li>Pointing DB tests at your <b>dev database</b> or running files serially</li>
</ul>`,
  `<ul style="font-size:20px;margin:4px 0 0;gap:10px">
<li>Quote the <b>brief</b> &amp; <b>DTO boundaries</b> (${c('0, 200, 300, 301')})</li>
<li>Share ${c('cauHinhApp()')} via ${c('taoApp()')} and use ${c('APP_GUARD useExisting')}</li>
<li>Use a <b>coverage floor</b> (90% / 75%) + <b>mutation checks</b></li>
<li>Require ${c('DATABASE_URL_TEST')} + per-worker template DBs</li>
</ul>`,
  '✗ Trap',
  '✓ Milestone 8 practice',
)}
${box('Code review habit', 'Always attach the <b>red test output from before the fix</b> in your PR — a test that has never been seen failing might never fail at all.', 'xanh')}`,
  },

  {
    t: 'Production & security risks caught by these tests',
    giua: true,
    body: `
${icards([
  [iconSvg('<path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/><path d="M9 12l2 2 4-4"/>', '#c0392b'), 'Open route by mistake (M5)', 'Forgetting a permission decorator leaves an endpoint publicly accessible — a default-deny guard + spec test catches it immediately.'],
  [iconSvg('<rect x="3" y="11" width="18" height="11" rx="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/>', '#b85a2b'), '500 leaks DB internals (M7 & Bug 1)', 'PostgreSQL rejecting 201+ chars triggered a 500; without a strict exception filter, raw DB error strings leak schema details to attackers.'],
  [iconSvg('<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>', '#336791'), 'Time-window bypass (M1 & Bug 2)', `Cancelling an already-started session or booking in the past breaks audit rules — inject ${c('Clock')} and test both sides of the boundary.`],
  [iconSvg('<path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/>', '#2f7d4f'), 'Race condition on approval (M4)', 'Two managers approving at once without optimistic locking corrupts state — isolated DB concurrency tests catch missing version checks.'],
], 2, { fs: 20 })}
${box('Next step in real teams', `In <b>Chapter 11</b> (and Testing 9.3), wire ${c('test:unit')} and ${c('test:db')} into CI as mandatory gates so broken PRs cannot merge.`, 'lam')}`,
  },

  {
    t: 'Self-assessment rubric (10 pts) & README',
    body: two(
      cot(
        bang(['Milestone 8 criterion', 'Pts'], [
          ['≥ 4 tests from brief/contract, names quote sentence', '2'],
          ['≥ 1 real bug found, fixed, red output kept in PR', '2'],
          ['e2e uses main.ts setup; global guards replaceable', '2'],
          [`${c('unit')} runs without DB; ${c('db')} parallel &amp; isolated`, '2'],
          ['Coverage floor + mutation check ≥ 6/8 caught', '2'],
        ], { co: 17 }),
        box('Your own project topic', 'Pick the <b>two brief sentences</b> that hurt most if broken, write boundary tests first, and report findings — “no bug” is valid if tests were red once.', 'xanh'),
      ),
      cot(
        json(`{
  "test": "vitest run",
  "test:watch": "vitest --project unit",
  "test:unit": "vitest run --project unit",
  "test:db": "vitest run --project db",
  "test:cov": "vitest run --coverage",
  "test:dot-bien": "python3 ../lab85/dot-bien.py"
}`, { sm: true }),
        sql(`## Tests
- npm run test:unit   — no DB (≈ 0.7 s)
- npm run test:db     — needs DATABASE_URL_TEST
- npm run test:cov    — fails < 90% L / 75% B
- npm run test:dot-bien — 8 planted bugs caught
## Open questions
- Max booking duration? (6 months accepted)`, { lang: 'markdown', sm: true }),
        cap('Document test scripts (package.json) and open questions right in README.md.'),
      ),
    ),
  },

  {
    t: 'Mini-exercise: let a new brief rule write the test',
    body: `
<p style="font-size:22px;margin:0">Suppose the customer answers our Open Question: <i>“A booking cannot exceed 4 hours”</i>, and the DTO declares ${c('@Min(1) @Max(30)')} on ${c('attendees')}.</p>
${steps([
  `Pick the <b>boundary values</b> you will put in ${c('it.each')} for both duration and ${c('attendees')}.`,
  `Decide whether the 4-hour rule belongs in a <b>pure domain function</b> (${c('unit')}) or only in an e2e test — and why.`,
  'Name the <b>two outputs</b> you should include in your PR when this spec test catches a bug.',
])}
${box('Suggested solution', `<b>1)</b> Duration: 0.5h, <b>4h (201)</b>, <b>4h 1m (400)</b>; attendees: <b>0 (400), 1 (201), 30 (201), 31 (400)</b>. <b>2)</b> Put the check in a pure domain/policy rule so ${c('unit')} runs in &lt; 1 s with no DB, plus one e2e smoke test. <b>3)</b> Keep the <b>red failing output</b> before the fix and the <b>green passing output</b> after.`, 'xanh')}`,
  },

  {
    t: 'Check yourself',
    to: true,
    giua: true,
    body: `
<ol>
<li>Why did a 300-character ${c('note')} return <b>500</b> instead of <b>201</b> — and why did we widen the DB column rather than shrink the DTO?</li>
<li>Why does ${c('BookingsService.kiem()')} compute ${c('started')} with ${c('Clock')} instead of calling ${c('new Date()')} inside ${c('bookingAbility()')}?</li>
<li>Why set ${c('coverage.thresholds')} to <b>90% lines / 75% branches</b> (below today’s 93.01% / 76.72%) instead of 100%?</li>
</ol>
${box('Answers', `1) DTO allowed 300 while Prisma had ${c('@db.VarChar(200)')}; the DTO is a published contract, so shrinking it breaks clients. 2) Keeping ${c('bookingAbility()')} pure lets unit tests run without HTTP/DB and makes time deterministic. 3) It acts as a regression floor blocking untested PRs without forcing pointless getter tests; mutation checks prove real bug detection.`, 'xanh')}`,
  },

  {
    t: 'Summary & what comes next',
    to: true,
    giua: true,
    body: `
<ul>
<li>Let the <b>brief</b> and <b>published contract</b> write tests — author tests alone miss spec/DB drift</li>
<li><b>2 real bugs fixed</b>: ${c('VARCHAR(200) → VARCHAR(300)')} and blocking non-admin cancel after ${c('start')}</li>
<li>When the brief is silent (6-month booking), <b>ask &amp; log in README</b> — never invent rules</li>
<li>Split Vitest into <b>unit</b> (0.7 s, no DB) and <b>db</b> (parallel per-worker DB, 5.22 s)</li>
<li>Use coverage (<b>90% / 75%</b>) as a <b>floor</b>, and verify strength with <b>mutation checks (8/8)</b></li>
</ul>
${box('Next up', 'See <b>Testing 1.4</b> (boundary values) &amp; <b>Testing 9.3</b> (mandatory CI test gates) — wired into CI in <b>Chapter 11</b>.', 'lam')}`,
  },
]);
