/**
 * nst-05-4 — NestJS · Chapter 5 · Lesson 5.4 "Project structure that scales: feature folders, shared modules, monorepo libraries".
 * Source: ngu-canh/bai-web.html (EN/VI). All code snippets and terminal outputs are real runs from the course lab (Node 22 · Nest 12).
 */
import { lamDeck, ts, json, term, bang, two, cot, box, steps, icards, iconSvg, flow, vsd, c } from './_nst-chung.mjs';

export const deck = {
  key: 'nst-05-4',
  code: 'NEST 5.4',
  title: 'Project structure that scales',
  sub: 'feature folders · shared modules · subpath imports · monorepo libraries',
};

/* SVG 1 — Everyday analogy: hospital organised by file type vs by department. */
const hospitalSvg = () => `<svg viewBox="0 0 1110 296" width="1110" height="296" font-family="Arial">
  <defs>
    <marker id="hArrG" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#2f7d4f"/></marker>
    <marker id="hArrO" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#e08a1e"/></marker>
  </defs>
  <rect x="8" y="8" width="384" height="280" rx="12" fill="#fdf0ee" stroke="#c0392b" stroke-width="2.5"/>
  <text x="200" y="38" text-anchor="middle" font-size="20" font-weight="800" fill="#a52a1d">✗ By file type (layers)</text>
  <rect x="30" y="58" width="340" height="52" rx="8" fill="#fff" stroke="#e3a59c" stroke-width="2"/>
  <text x="200" y="90" text-anchor="middle" font-size="17" fill="#404040">Floor 1: all controllers / beds</text>
  <rect x="30" y="124" width="340" height="52" rx="8" fill="#fff" stroke="#e3a59c" stroke-width="2"/>
  <text x="200" y="156" text-anchor="middle" font-size="17" fill="#404040">Floor 2: all services / doctors</text>
  <rect x="30" y="190" width="340" height="52" rx="8" fill="#fff" stroke="#e3a59c" stroke-width="2"/>
  <text x="200" y="222" text-anchor="middle" font-size="17" fill="#404040">Floor 3: all DTOs / medicines</text>
  <text x="200" y="272" text-anchor="middle" font-size="17" font-weight="700" fill="#a52a1d">One change touches every floor</text>

  <rect x="416" y="8" width="686" height="280" rx="12" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="759" y="38" text-anchor="middle" font-size="20" font-weight="800" fill="#1f6b40">✓ By department (NestJS feature folders)</text>
  <rect x="434" y="56" width="206" height="118" rx="10" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <text x="537" y="86" text-anchor="middle" font-size="20" font-weight="800" fill="#245077">bookings/</text>
  <text x="537" y="110" text-anchor="middle" font-size="16" font-weight="700" fill="#555">Cardiology</text>
  <text x="537" y="136" text-anchor="middle" font-size="16" fill="#404040">controller · service</text>
  <text x="537" y="158" text-anchor="middle" font-size="16" fill="#404040">DTOs · entity · spec</text>

  <rect x="878" y="56" width="206" height="118" rx="10" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <text x="981" y="86" text-anchor="middle" font-size="20" font-weight="800" fill="#245077">rooms/</text>
  <text x="981" y="110" text-anchor="middle" font-size="16" font-weight="700" fill="#555">Radiology</text>
  <text x="981" y="136" text-anchor="middle" font-size="16" fill="#404040">controller · service</text>
  <text x="981" y="158" text-anchor="middle" font-size="16" fill="#404040">DTOs · entity · spec</text>

  <line x1="642" y1="114" x2="684" y2="114" stroke="#e08a1e" stroke-width="3" marker-end="url(#hArrO)"/>
  <rect x="688" y="84" width="142" height="58" rx="9" fill="#fff7ef" stroke="#e08a1e" stroke-width="2.5"/>
  <text x="759" y="110" text-anchor="middle" font-size="17" font-weight="800" fill="#b85a2b">exports</text>
  <text x="759" y="132" text-anchor="middle" font-size="16" fill="#555">request form</text>
  <line x1="832" y1="114" x2="874" y2="114" stroke="#e08a1e" stroke-width="3" marker-end="url(#hArrO)"/>

  <line x1="537" y1="176" x2="537" y2="210" stroke="#2f7d4f" stroke-width="3" marker-end="url(#hArrG)"/>
  <line x1="981" y1="176" x2="981" y2="210" stroke="#2f7d4f" stroke-width="3" marker-end="url(#hArrG)"/>
  <rect x="434" y="214" width="650" height="60" rx="10" fill="#fffaf5" stroke="#b85a2b" stroke-width="2.5"/>
  <text x="759" y="240" text-anchor="middle" font-size="18" font-weight="800" fill="#b85a2b">common/ &amp; config/ — laundry &amp; pharmacy stock</text>
  <text x="759" y="264" text-anchor="middle" font-size="16" fill="#555">serves every department · depends on NO feature</text>
</svg>`;

/* SVG 2 — Module boundary & dependency direction diagram. */
const rulesSvg = () => `<svg viewBox="0 0 1110 272" width="1110" height="272" font-family="Arial">
  <defs>
    <marker id="rArrG" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#2f7d4f"/></marker>
    <marker id="rArrB" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#336791"/></marker>
    <marker id="rArrR" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#c0392b"/></marker>
  </defs>
  <rect x="405" y="4" width="300" height="42" rx="9" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <text x="555" y="31" text-anchor="middle" font-size="19" font-weight="800" fill="#245077">AppModule (root imports)</text>
  <line x1="460" y1="46" x2="210" y2="74" stroke="#336791" stroke-width="2.5" marker-end="url(#rArrB)"/>
  <line x1="650" y1="46" x2="873" y2="74" stroke="#336791" stroke-width="2.5" marker-end="url(#rArrB)"/>

  <rect x="20" y="78" width="340" height="110" rx="10" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <text x="190" y="106" text-anchor="middle" font-size="20" font-weight="800" fill="#245077">bookings/ (Feature A)</text>
  <text x="190" y="138" text-anchor="middle" font-size="16" fill="#404040">module · controller · service</text>
  <text x="190" y="164" text-anchor="middle" font-size="16" fill="#404040">dto/ · booking.entity · .spec</text>

  <rect x="656" y="78" width="434" height="110" rx="10" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="873" y="102" text-anchor="middle" font-size="18" font-weight="800" fill="#1f6b40">rooms/ (Feature B)</text>
  <rect x="688" y="112" width="182" height="66" rx="8" fill="#fff" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="779" y="138" text-anchor="middle" font-size="16" font-weight="800" fill="#1f6b40">exports:</text>
  <text x="779" y="162" text-anchor="middle" font-size="18" font-weight="800" fill="#1f6b40">RoomsService</text>
  <rect x="884" y="112" width="192" height="66" rx="8" fill="#fdf0ee" stroke="#e3a59c" stroke-width="2" stroke-dasharray="6 4"/>
  <text x="980" y="138" text-anchor="middle" font-size="16" font-weight="700" fill="#b0281a">private internals</text>
  <text x="980" y="162" text-anchor="middle" font-size="16" fill="#555">entities/ · dto/</text>

  <line x1="362" y1="126" x2="684" y2="126" stroke="#2f7d4f" stroke-width="3" marker-end="url(#rArrG)"/>
  <text x="508" y="114" text-anchor="middle" font-size="17" font-weight="800" fill="#1f6b40">✓ imports RoomsModule</text>
  <line x1="362" y1="168" x2="650" y2="168" stroke="#c0392b" stroke-width="2.5" stroke-dasharray="7 5" marker-end="url(#rArrR)"/>
  <text x="508" y="156" text-anchor="middle" font-size="16" font-weight="800" fill="#c0392b">✗ never rooms/entities or dto</text>

  <line x1="120" y1="190" x2="120" y2="221" stroke="#2f7d4f" stroke-width="3" marker-end="url(#rArrG)"/>
  <line x1="265" y1="222" x2="265" y2="191" stroke="#c0392b" stroke-width="2.5" stroke-dasharray="5 4" marker-end="url(#rArrR)"/>
  <text x="284" y="213" text-anchor="start" font-size="16" font-weight="800" fill="#c0392b">✗ no upward import</text>
  <line x1="873" y1="190" x2="873" y2="221" stroke="#2f7d4f" stroke-width="3" marker-end="url(#rArrG)"/>

  <rect x="20" y="224" width="1070" height="44" rx="9" fill="#fff7ef" stroke="#e08a1e" stroke-width="2.5"/>
  <text x="555" y="252" text-anchor="middle" font-size="18" font-weight="800" fill="#b85a2b">common/ &amp; config/ — guards · filters · clock · env schema · logger (zero feature imports)</text>
</svg>`;

/* SVG 3 — Plain tsc vs nest build path-alias pipeline. */
const rewriteSvg = () => `<svg viewBox="0 0 1110 192" width="1110" height="192" font-family="Arial">
  <defs>
    <marker id="wArrR" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#c0392b"/></marker>
    <marker id="wArrG" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#2f7d4f"/></marker>
  </defs>
  <rect x="16" y="8" width="290" height="76" rx="10" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <text x="161" y="34" text-anchor="middle" font-size="17" font-weight="800" fill="#245077">Source (.ts)</text>
  <text x="161" y="64" text-anchor="middle" font-size="16" font-family="Menlo,monospace" fill="#262626">from '@common/clock.js'</text>
  <line x1="308" y1="46" x2="348" y2="46" stroke="#c0392b" stroke-width="3" marker-end="url(#wArrR)"/>
  <rect x="352" y="8" width="184" height="76" rx="10" fill="#fdf0ee" stroke="#c0392b" stroke-width="2.5"/>
  <text x="444" y="36" text-anchor="middle" font-size="19" font-weight="800" fill="#a52a1d">plain tsc</text>
  <text x="444" y="64" text-anchor="middle" font-size="16" fill="#555">no rewrite</text>
  <line x1="538" y1="46" x2="578" y2="46" stroke="#c0392b" stroke-width="3" marker-end="url(#wArrR)"/>
  <rect x="582" y="8" width="296" height="76" rx="10" fill="#fdf0ee" stroke="#c0392b" stroke-width="2.5"/>
  <text x="730" y="34" text-anchor="middle" font-size="17" font-weight="800" fill="#a52a1d">Emitted dist (.js)</text>
  <text x="730" y="64" text-anchor="middle" font-size="16" font-family="Menlo,monospace" fill="#a52a1d">from '@common/clock.js'</text>
  <line x1="880" y1="46" x2="920" y2="46" stroke="#c0392b" stroke-width="3" marker-end="url(#wArrR)"/>
  <rect x="924" y="8" width="170" height="76" rx="10" fill="#fdf0ee" stroke="#c0392b" stroke-width="3"/>
  <text x="1009" y="36" text-anchor="middle" font-size="18" font-weight="800" fill="#a52a1d">Node 22</text>
  <text x="1009" y="64" text-anchor="middle" font-size="17" font-weight="800" fill="#c0392b">✗ CRASH</text>

  <rect x="16" y="106" width="290" height="76" rx="10" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <text x="161" y="132" text-anchor="middle" font-size="17" font-weight="800" fill="#245077">Source (.ts)</text>
  <text x="161" y="162" text-anchor="middle" font-size="16" font-family="Menlo,monospace" fill="#262626">from '@common/clock.js'</text>
  <line x1="308" y1="144" x2="348" y2="144" stroke="#2f7d4f" stroke-width="3" marker-end="url(#wArrG)"/>
  <rect x="352" y="106" width="184" height="76" rx="10" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="444" y="134" text-anchor="middle" font-size="19" font-weight="800" fill="#1f6b40">nest build</text>
  <text x="444" y="162" text-anchor="middle" font-size="16" fill="#555">CLI transformer</text>
  <line x1="538" y1="144" x2="578" y2="144" stroke="#2f7d4f" stroke-width="3" marker-end="url(#wArrG)"/>
  <rect x="582" y="106" width="296" height="76" rx="10" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="730" y="132" text-anchor="middle" font-size="17" font-weight="800" fill="#1f6b40">Emitted dist (.js)</text>
  <text x="730" y="162" text-anchor="middle" font-size="16" font-family="Menlo,monospace" fill="#1f6b40">from "../common/clock.js"</text>
  <line x1="880" y1="144" x2="920" y2="144" stroke="#2f7d4f" stroke-width="3" marker-end="url(#wArrG)"/>
  <rect x="924" y="106" width="170" height="76" rx="10" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="3"/>
  <text x="1009" y="134" text-anchor="middle" font-size="18" font-weight="800" fill="#1f6b40">Node 22</text>
  <text x="1009" y="162" text-anchor="middle" font-size="17" font-weight="800" fill="#1f6b40">✓ RUNS</text>
</svg>`;

/* SVG 4 — dist/ directory shift after widening rootDir for libs/. */
const distShiftSvg = () => `<svg viewBox="0 0 1110 206" width="1110" height="206" font-family="Arial">
  <defs>
    <marker id="dArr" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#b85a2b"/></marker>
  </defs>
  <rect x="8" y="6" width="474" height="194" rx="12" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="245" y="36" text-anchor="middle" font-size="19" font-weight="800" fill="#1f6b40">Before: single app (rootDir: "./src")</text>
  <text x="34" y="70" font-size="17" font-family="Menlo,monospace" fill="#333">dist/</text>
  <text x="34" y="98" font-size="17" font-family="Menlo,monospace" font-weight="700" fill="#1f6b40">├── main.js          ← entry point</text>
  <text x="34" y="126" font-size="17" font-family="Menlo,monospace" fill="#555">└── rooms/rooms.service.js</text>
  <rect x="30" y="148" width="430" height="36" rx="7" fill="#fff" stroke="#2f7d4f" stroke-width="2"/>
  <text x="245" y="172" text-anchor="middle" font-size="16" font-weight="800" fill="#1f6b40">✓ node dist/main.js  (start:prod / Docker)</text>

  <line x1="490" y1="104" x2="588" y2="104" stroke="#b85a2b" stroke-width="4" marker-end="url(#dArr)"/>
  <text x="539" y="88" text-anchor="middle" font-size="17" font-weight="800" fill="#b85a2b">rootDir: "."</text>
  <text x="539" y="130" text-anchor="middle" font-size="17" font-weight="700" fill="#b85a2b">+ libs/</text>

  <rect x="598" y="6" width="504" height="194" rx="12" fill="#fdf0ee" stroke="#c0392b" stroke-width="2.5"/>
  <text x="850" y="36" text-anchor="middle" font-size="19" font-weight="800" fill="#a52a1d">After: with libs/ (rootDir: ".")</text>
  <text x="624" y="70" font-size="17" font-family="Menlo,monospace" fill="#333">dist/</text>
  <text x="624" y="98" font-size="17" font-family="Menlo,monospace" fill="#555">├── libs/common/src/index.js</text>
  <text x="624" y="126" font-size="17" font-family="Menlo,monospace" font-weight="700" fill="#245077">└── src/main.js      ← moved down!</text>
  <rect x="620" y="148" width="460" height="36" rx="7" fill="#fff" stroke="#c0392b" stroke-width="2"/>
  <text x="850" y="172" text-anchor="middle" font-size="16" font-weight="800" fill="#c0392b">✗ node dist/main.js → MODULE NOT FOUND</text>
</svg>`;

/* SVG 5 — Decision tree: common/ folder vs Nest monorepo. */
const monorepoDecisionSvg = () => `<svg viewBox="0 0 1110 292" width="1110" height="292" font-family="Arial">
  <defs>
    <marker id="mArr" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#b85a2b"/></marker>
  </defs>
  <rect x="10" y="92" width="252" height="108" rx="12" fill="#fffaf5" stroke="#b85a2b" stroke-width="3"/>
  <text x="136" y="130" text-anchor="middle" font-size="20" font-weight="800" fill="#b85a2b">How many</text>
  <text x="136" y="156" text-anchor="middle" font-size="20" font-weight="800" fill="#b85a2b">deployables</text>
  <text x="136" y="182" text-anchor="middle" font-size="20" font-weight="800" fill="#b85a2b">share code?</text>

  <path d="M262,126 L336,74" stroke="#b85a2b" stroke-width="3.5" marker-end="url(#mArr)"/>
  <path d="M262,166 L336,218" stroke="#b85a2b" stroke-width="3.5" marker-end="url(#mArr)"/>

  <rect x="342" y="14" width="356" height="118" rx="12" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="3"/>
  <text x="520" y="48" text-anchor="middle" font-size="20" font-weight="800" fill="#1f6b40">One API (single deployable)</text>
  <text x="520" y="80" text-anchor="middle" font-size="18" font-weight="700" fill="#262626">Keep src/common/ &amp; src/config/</text>
  <text x="520" y="108" text-anchor="middle" font-size="16" fill="#555">standard mode · dist/main.js intact</text>

  <text x="724" y="48" font-size="18" fill="#262626">• Zero bundler switch (no rspack)</text>
  <text x="724" y="78" font-size="18" fill="#262626">• Dockerfile &amp; start:prod unchanged</text>
  <text x="724" y="108" font-size="18" fill="#262626">• Fast builds, simple onboarding</text>

  <rect x="342" y="160" width="356" height="118" rx="12" fill="#eef4fa" stroke="#336791" stroke-width="3"/>
  <text x="520" y="194" text-anchor="middle" font-size="20" font-weight="800" fill="#245077">2+ deployables (API + worker)</text>
  <text x="520" y="226" text-anchor="middle" font-size="18" font-weight="700" fill="#262626">nest g app + nest g library</text>
  <text x="520" y="254" text-anchor="middle" font-size="16" fill="#555">monorepo mode · apps/ + libs/</text>

  <text x="724" y="194" font-size="18" fill="#262626">• Share code across API &amp; worker</text>
  <text x="724" y="224" font-size="18" fill="#262626">• Update Docker &amp; CI in the same PR</text>
  <text x="724" y="254" font-size="18" fill="#262626">• Deliberate move, never a shortcut</text>
</svg>`;

/* Thin-stroke 24×24 SVG icons for icards. */
const icoFolder = iconSvg('<path d="M3 7a2 2 0 0 1 2-2h5l2 2h7a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/>', '#336791');
const icoAlert = iconSvg('<path d="M12 3 2 20h20L12 3z"/><line x1="12" y1="9" x2="12" y2="14"/><circle cx="12" cy="17" r=".8" fill="#c0392b"/>', '#c0392b');
const icoHash = iconSvg('<line x1="4" y1="9" x2="20" y2="9"/><line x1="4" y1="15" x2="20" y2="15"/><line x1="10" y1="3" x2="8" y2="21"/><line x1="16" y1="3" x2="14" y2="21"/>', '#2f7d4f');
const icoBoxes = iconSvg('<rect x="3" y="3" width="8" height="8" rx="1.5"/><rect x="13" y="3" width="8" height="8" rx="1.5"/><rect x="8" y="13" width="8" height="8" rx="1.5"/>', '#e08a1e');
const icoShield = iconSvg('<path d="M12 3 4 6v6c0 5 3.5 8 8 9 4.5-1 8-4 8-9V6l-8-3z"/><path d="m9 12 2 2 4-4"/>', '#2f7d4f');
const icoTest = iconSvg('<path d="M9 3h6M10 3v6l-5 9a2 2 0 0 0 1.7 3h10.6a2 2 0 0 0 1.7-3l-5-9V3"/>', '#b85a2b');

export const slides = lamDeck({ chuong: 'Chapter 5 — Configuration', bai: '5.4' }, [
  {
    cover: true,
    t: 'Project structure that scales:<br>feature folders, shared modules<br>&amp; monorepo libraries',
    sub: 'A layout that survives the third developer —<br>plus three real build experiments on Nest 12.',
  },

  {
    t: 'What you will get from this lesson',
    to: true,
    giua: true,
    body: `
${icards([
  [icoFolder, 'Feature folders & 3 rules', 'A NestJS folder layout that survives deadlines — and why barrel files hurt ESM.'],
  [icoAlert, 'tsconfig paths trap', 'Why path aliases compile cleanly with <code class="i">tsc</code> and crash with <code class="i">ERR_MODULE_NOT_FOUND</code> in Node.'],
  [icoHash, 'Node subpath imports', 'Native <code class="i">#common/*</code> aliases in <code class="i">package.json</code> — and the Vitest <code class="i">ssr.resolve.conditions</code> fix.'],
  [icoBoxes, 'nest g library reality', 'What Nest 12 actually changes: <code class="i">rspack</code>, <code class="i">TS6059</code>, and a moved <code class="i">dist/src/main.js</code> entry point.'],
], 2, { fs: 22 })}
${box('Plus: make the rules stick', 'A 20-line <b>architecture test</b> in Vitest that catches forbidden cross-folder imports automatically, plus real interview &amp; on-the-job practices.', 'lam')}`,
  },

  {
    t: 'Everyday analogy first: a hospital by department',
    body: `
${hospitalSvg()}
<p style="font-size:22px;margin:0">A hospital does not put all beds on floor 1 and all medicines on floor 2. Each department owns its own beds, nurses and medicines, and requests another department’s help through a formal form.</p>
${two(
  box('Feature folders = departments', 'Each feature owns its controller, service, DTOs, entity and unit tests in one place.', 'xanh'),
  box('exports = request form · common/ = laundry', 'Modules expose a small public surface; shared services serve all but depend on none.', 'lam'),
)}`,
  },

  {
    t: 'The course layout after Milestone 5',
    body: `
${two(
  term(`$ find src -type f | sort   # features
src/bookings/booking.entity.ts
src/bookings/bookings.controller.ts
src/bookings/bookings.module.ts
src/bookings/bookings.service.spec.ts
src/bookings/bookings.service.ts
src/bookings/dto/booking.response.ts
src/bookings/dto/create-booking.dto.ts
src/rooms/dto/create-room.dto.ts
src/rooms/dto/update-room.dto.ts
src/rooms/entities/room.entity.ts
src/rooms/rooms.controller.ts
src/rooms/rooms.module.ts
src/rooms/rooms.service.ts`, { sm: true, hl: [4, 13] }),
  term(`$ find src -type f | sort   # root + shared
src/app.module.ts
src/main.ts
src/common/api-key.guard.ts
src/common/clock.module.ts
src/common/moc4.e2e.spec.ts
src/common/moc5.e2e.spec.ts
src/common/pipeline.e2e.spec.ts
src/common/problem.filter.ts
src/config/app-config.module.ts
src/config/env.schema.spec.ts
src/config/env.schema.ts
src/config/logger.config.ts`, { sm: true, hl: [2, 5, 10] }),
)}
${box('Notice the shape', 'Generated naturally by <code class="i">nest g resource</code>: changing “bookings” touches <b>one folder</b>. Root <code class="i">app.module.ts</code> imports every top-level module and acts as the map of the system.', 'xanh')}`,
  },

  {
    t: 'Three rules that keep dependencies clean',
    body: `
${rulesSvg()}
${steps([
  '<b>One folder per feature</b> (<code class="i">rooms/</code>, <code class="i">bookings/</code>): module, controller, service, DTOs, entities, unit tests live together.',
  '<b>Talk only through module exports</b>: <code class="i">RoomsModule</code> exports <code class="i">RoomsService</code> only — <code class="i">bookings</code> never imports <code class="i">rooms/entities</code> or <code class="i">rooms/dto</code> directly (Lesson 2.3 encapsulation).',
  '<b><code class="i">common/</code> and <code class="i">config/</code> depend on no feature</b>: if a helper needs “rooms”, it is not common — move it into <code class="i">rooms/</code>.',
])}`,
  },

  {
    t: 'Naming conventions & the barrel-file trap',
    body: `
${bang(['Area', 'Nest team convention', 'Course example'], [
  ['File name', 'kebab-case + role suffix', `${c('create-booking.dto.ts')} · ${c('api-key.guard.ts')}`],
  ['Granularity', 'One class per file', `${c('RoomsService')} in ${c('rooms.service.ts')}`],
  ['Unit tests', `${c('*.spec.ts')} right next to the code`, `${c('bookings.service.spec.ts')} · ${c('env.schema.spec.ts')}`],
  ['E2E tests', `${c('*.e2e.spec.ts')} for full app boot`, `${c('pipeline.e2e.spec.ts')} · ${c('moc5.e2e.spec.ts')}`],
], { crit: true, co: 20 })}
${vsd(
  `<p style="font-size:19px;margin:0">Adding barrel <code class="i">index.ts</code> files inside app folders (<code class="i">rooms/index.ts</code> re-exporting everything).</p><p style="font-size:18px;margin:6px 0 0;color:#555">With ESM, barrels make circular imports (Lesson 2.3) easy to trigger and hard to trace.</p>`,
  `<p style="font-size:19px;margin:0">Importing the exact file directly (<code class="i">../rooms/rooms.service.js</code>).</p><p style="font-size:18px;margin:6px 0 0;color:#555">Every dependency edge is explicit, reviewable, and checkable by an architecture test.</p>`,
  '✗ Avoid barrel index.ts in app code',
  '✓ Import concrete files directly',
)}`,
  },

  {
    t: 'Experiment 1 (1/2): tsconfig paths compile, then crash',
    body: `
<p style="font-size:21px;margin:0">To avoid <code class="i">../../../common/clock.js</code>, teams add <code class="i">"paths": { "@common/*": ["./src/common/*"] }</code> to <code class="i">tsconfig.json</code> and import <code class="i">'@common/clock.js'</code>:</p>
${term(`$ tsc && node dist/main.js
tsc exit=0
Error [ERR_MODULE_NOT_FOUND]: Cannot find package '@common/clock.js'
  imported from /app/c5/a54/dist/rooms/rooms.service.js
$ grep import dist/rooms/rooms.service.js
import { now } from '@common/clock.js'; // alias khai trong tsconfig "paths"`, { sm: true, hl: [2, 3, 6] })}
${two(
  box('Why Node crashed', '<code class="i">paths</code> only tells TypeScript where to find <b>types</b>. <code class="i">tsc</code> never rewrites import strings — so Node looks for an npm package named <code class="i">@common/clock.js</code>.', 'do2'),
  box('The dangerous illusion', 'Your IDE shows zero red squiggles and <code class="i">tsc</code> exits <b>0</b>. CI looks green — until the container crashes on startup.', 'lam'),
)}`,
  },

  {
    t: 'Experiment 1 (2/2): nest build rewrites — with a catch',
    body: `
${term(`$ nest build && node dist/main.js
rooms lúc 2027-01-05T00:30:00.000Z
$ grep import dist/rooms/rooms.service.js
import { now } from "../common/clock.js"; // alias khai trong tsconfig "paths"`, { sm: true, hl: [2, 4] })}
${rewriteSvg()}
${box('The hidden constraint', '<code class="i">tsconfig</code> paths are safe <b>only</b> when every build goes through <code class="i">nest build</code> — not a plain <code class="i">tsc</code> in a Dockerfile, and not a script run by another tool.', '')}`,
  },

  {
    t: 'Experiment 2 (1/2): Node subpath imports (#common/*)',
    body: `
<p style="font-size:21px;margin:0">Node.js supports native aliases via <code class="i">"imports"</code> in <code class="i">package.json</code> with <code class="i">#</code>-prefixed keys — no rewriting required:</p>
${two(
  cot(
    json(`{
  "name": "a54b",
  "type": "module",
  "imports": {
    "#common/*": "./dist/common/*"
  }
}`, { sm: true, hl: [4, 5, 6] }),
    ts(`// src/rooms/rooms.service.ts
import { now } from '#common/clock.js';`, { sm: true, hl: [2] }),
    term(`$ tsc && node dist/main.js
rooms lúc 2027-01-05T00:30:00.000Z`, { sm: true, hl: [2] }),
  ),
  cot(
    box('Native to Node.js', 'Node resolves <code class="i">#common/*</code> directly at runtime — zero CLI transformers or path-rewrite plugins.', 'xanh'),
    box('TypeScript understands it', 'With <code class="i">moduleResolution: nodenext</code>, TypeScript maps <code class="i">dist</code> back to <code class="i">src</code> automatically for type checking.', 'lam'),
    box('Works with plain tsc', 'IDE, <code class="i">tsc</code>, <code class="i">nest build</code>, and <code class="i">node dist/main.js</code> all resolve the exact same import.', ''),
  ),
  'r46',
)}`,
  },

  {
    t: 'Experiment 2 (2/2): the Vitest ssr.resolve trap',
    body: `
<p style="font-size:20px;margin:0">Vitest runs <code class="i">.ts</code> before <code class="i">dist/</code> exists — enable <code class="i">"source": "./src/common/*.ts"</code> in the <b>right</b> key:</p>
${vsd(
  cot(
    ts(`// vitest.sai.ts (vitest/config)
export default defineConfig({
  resolve: { conditions: ['source'] },
});`, { sm: true, hl: [3] }),
    term(`$ rm -rf dist && npx vitest run -c vitest.sai.ts
Error: Cannot find module '#common/clock.js'
  imported from .../src/rooms/rooms.service.ts
 Test Files  1 failed (1)
      Tests  no tests`, { sm: true, hl: [2, 4] }),
  ),
  cot(
    ts(`// vitest.ssr.ts (vitest/config)
export default defineConfig({
  ssr: { resolve: { conditions: ['source'] } },
});`, { sm: true, hl: [3] }),
    term(`$ rm -rf dist && npx vitest run -c vitest.ssr.ts
 Test Files  1 passed (1)
      Tests  1 passed (1)`, { sm: true, hl: [2, 3] }),
  ),
  '✗ Wrong — top-level resolve (browser)',
  '✓ Right — ssr.resolve (Node test env)',
)}
${box('Why?', 'Vitest executes tests inside Vite’s server-side (<b>ssr</b>) environment. Top-level <code class="i">resolve.conditions</code> applies to browser code and changes nothing.', 'lam')}`,
  },

  {
    t: 'Comparing the three import strategies',
    giua: true,
    body: `
${bang(['Import style', 'Plain tsc + Node', 'nest build', 'Vitest (no dist/)', 'Best for'], [
  ['Relative (' + c('./') + ', ' + c('../') + ')', '<span class="xanh">Works</span>', '<span class="xanh">Works</span>', '<span class="xanh">Works</span>', '<b>Inside a feature folder</b>'],
  ['Subpath (' + c('#common/*') + ')', '<span class="xanh">Works natively</span>', '<span class="xanh">Works</span>', 'Needs ' + c('ssr.resolve.conditions'), '<b>Shared common/ when deep</b>'],
  ['tsconfig ' + c('paths'), '<span class="do">ERR_MODULE_NOT_FOUND</span>', 'Works (rewritten)', 'Needs extra alias config', '<b>Nest monorepo mode only</b>'],
], { crit: true, co: 20, hl: [0, 1] })}
${two(
  box('Course default', 'Use <b>relative imports</b> inside a feature, and <code class="i">#common/…</code> <b>subpath imports</b> if <code class="i">common/</code> paths get long.', 'xanh'),
  box('Skip tsconfig paths (for now)', 'Avoid <code class="i">tsconfig</code> paths in a single-app project — they only pay off once you adopt Nest monorepo mode.', 'lam'),
)}`,
  },

  {
    t: 'Experiment 3 (1/3): nest g library switches to rspack',
    body: `
<p style="font-size:21px;margin:0">When multiple deployables share code (e.g. API + Ch 9 queue worker), teams reach for <code class="i">nest g library</code>:</p>
${two(
  term(`$ nest g library common --prefix @lab
  Added @rspack/core, fork-ts-checker-webpack-plugin,
  tsconfig-paths-webpack-plugin, webpack-node-externals
  for the rspack builder; running "npm install"
CREATE libs/common/tsconfig.lib.json (244 bytes)
CREATE libs/common/src/index.ts (73 bytes)
CREATE libs/common/src/common.module.ts (195 bytes)
CREATE libs/common/src/common.service.spec.ts (463 bytes)
CREATE libs/common/src/common.service.ts (90 bytes)
UPDATE nest-cli.json (631 bytes)
UPDATE package.json (1805 bytes)
UPDATE tsconfig.json (772 bytes)
$ grep builder nest-cli.json
    "builder": "rspack"`, { sm: true, hl: [2, 3, 4, 14] }),
  cot(
    json(`// tsconfig.json (updated)
"paths": {
  "@lab/common": [
    "./libs/common/src/index.ts"
  ],
  "@lab/common/*": [
    "./libs/common/src/*"
  ]
}`, { sm: true, hl: [3, 4, 6, 7] }),
    box('Surprise #1: bundler switch', 'Nest 12 switches <code class="i">builder</code> to <b>rspack</b>, adds 4 devDependencies, and runs <code class="i">npm install</code> (which hangs offline). It changes how <code class="i">dist/</code> is built.', 'do2'),
  ),
  'r64',
)}`,
  },

  {
    t: 'Experiment 3 (2/3): switching back to tsc hits TS6059',
    body: `
<p style="font-size:21px;margin:0">Setting <code class="i">builder</code> back to <code class="i">tsc</code> fails immediately because <code class="i">tsconfig.build.json</code> still has <code class="i">"rootDir": "./src"</code>:</p>
${term(`$ nest build   # tsconfig.build.json still has "rootDir": "./src"
libs/common/src/common.module.ts:2:31 - error TS6059:
  File '/app/c5/a54lib/libs/common/src/common.service.ts' is not under
  'rootDir' '/app/c5/a54lib/src'. 'rootDir' is expected to contain all source files.
libs/common/src/index.ts:1:15 - error TS6059: ...
src/slug-demo.ts:5:45 - error TS6059: ...`, { sm: true, hl: [2, 3, 4] })}
${two(
  json(`// tsconfig.build.json (fixed)
{
  "extends": "./tsconfig.json",
  "compilerOptions": { "rootDir": "." },
  "include": ["src", "libs"],
  "exclude": ["node_modules", "test", "dist", "**/*spec.ts"]
}`, { sm: true, hl: [4, 5] }),
  box('Surprise #2: rootDir mismatch', 'A <code class="i">nest new</code> app compiles only <code class="i">./src</code>. Adding <code class="i">libs/</code> outside it triggers <b>TS6059</b> until you widen <code class="i">rootDir</code> to <code class="i">"."</code> and include both <code class="i">src</code> and <code class="i">libs</code>.', ''),
  'r64',
)}`,
  },

  {
    t: 'Experiment 3 (3/3): widening rootDir breaks dist/main.js',
    body: `
${distShiftSvg()}
${term(`$ nest build && find dist -name "*.js" | sort | head -4
dist/libs/common/src/common.module.js
dist/libs/common/src/common.service.js
dist/libs/common/src/index.js
dist/src/main.js
$ node dist/src/slug-demo.js
phong-lab-dien-tu-304
$ grep "from" dist/src/slug-demo.js | tail -1
import { CommonModule, CommonService } from "../libs/common/src/index.js";
$ node dist/main.js   # old start:prod & Dockerfile
Error: Cannot find module '/app/c5/a54lib/dist/main.js'`, { sm: true, hl: [5, 7, 11] })}`,
  },

  {
    t: 'Decision rule: common/ folder vs Nest monorepo',
    body: `
${monorepoDecisionSvg()}
${box('Never run nest g library on a deadline', 'For a single API, <code class="i">src/common/</code> is enough. Convert to a monorepo (<code class="i">nest g app</code> moves apps into <code class="i">apps/</code>) only when a second deployable truly arrives — and update <code class="i">start:prod</code>, Docker, and CI in the <b>same pull request</b>.', 'do2')}`,
  },

  {
    t: 'Exercise (1/2): enforce rules with an architecture test',
    body: `
<p style="font-size:20px;margin:0">Rules on a wiki break in the first rush. Scan every non-spec <code class="i">.ts</code> file under <code class="i">src/</code> in a 20-line Vitest test:</p>
${ts(`// kien-truc.spec.ts — tatCa(SRC) lists all *.ts except *.spec.ts
const SRC = resolve(import.meta.dirname), vi: string[] = [];
const vung = (f: string) => relative(SRC, f).split('/')[0]; // 'rooms'|'bookings'|'common'
for (const f of tatCa(SRC)) {
  for (const [, dich] of readFileSync(f, 'utf8').matchAll(/from '(\\.[^']+)'/g)) {
    const toi = resolve(dirname(f), dich), [tu, den] = [vung(f), vung(toi)];
    if (tu === den || !den) continue;
    const ten = relative(SRC, toi);
    if (tu === 'common') vi.push(\`\${relative(SRC, f)} → \${ten}: common không được phụ thuộc tính năng\`);
    else if (den !== 'common' && !/\\.(module|service)\\.js$/.test(ten))
      vi.push(\`\${relative(SRC, f)} → \${ten}: chỉ được dùng module/service của tính năng khác\`);
  }
}
test('luật phụ thuộc giữa các thư mục', () => { expect(vi).toEqual([]); });`, { sm: true, hl: [9, 10, 11, 14] })}
${box('Production equivalents', 'Java teams use <b>ArchUnit</b>; TypeScript teams scale this idea with <code class="i">dependency-cruiser</code> or ESLint boundary rules.', 'lam')}`,
  },

  {
    t: 'Exercise (2/2): plant two violations and watch it fail',
    body: `
${term(`$ npx vitest run src/kien-truc.spec.ts
      Tests  1 passed (1)
# add to bookings.controller.ts: import { Room } from '../rooms/entities/room.entity.js';
# and create common/xau.ts importing rooms.service
$ npx vitest run src/kien-truc.spec.ts
   × luật phụ thuộc giữa các thư mục 9ms
⎯⎯⎯⎯⎯⎯⎯ Failed Tests 1 ⎯⎯⎯⎯⎯⎯⎯
+ "bookings/bookings.controller.ts → rooms/entities/room.entity.js:
     chỉ được dùng module/service của tính năng khác",
+ "common/xau.ts → rooms/rooms.service.js:
     common không được phụ thuộc tính năng",
      Tests  1 failed (1)`, { sm: true, hl: [2, 6, 8, 10, 12] })}
${flow([
  { t: 'Bad import added', s: 'under deadline', mau: '#c0392b' },
  { t: 'vitest run', s: 'takes 9 ms', mau: '#336791' },
  { t: 'CI turns red', s: 'blocks bad PR', mau: '#e08a1e' },
  { t: 'Exact fix named', s: 'file + broken rule', mau: '#2f7d4f' },
], { h: 126, fs: 21 })}`,
  },

  {
    t: 'On the job & interviewers will ask',
    giua: true,
    body: `
${box('💼 First hour on an existing Nest project', 'Read <code class="i">app.module.ts</code> and the folder tree first — root imports are the <b>map of the system</b>. In outsourcing teams, follow the client’s layout while keeping dependencies <b>one-way</b>. To propose a change, bring an <b>architecture test</b>, not an opinion.', 'lam')}
${icards([
  [icoFolder, 'How do you organise Nest?', 'By feature: one module per business area, exported providers only, feature-free <code class="i">common/</code> &amp; <code class="i">config/</code>.'],
  [icoAlert, 'Why do tsconfig paths fail?', '<code class="i">paths</code> is type-only; plain <code class="i">tsc</code> leaves aliases in JS. Use <code class="i">nest build</code> or Node <code class="i">#</code> subpath imports.'],
  [icoBoxes, 'When pick a Nest monorepo?', 'When 2+ deployables share code (API + worker). Not for one API — it shifts build tooling and <code class="i">dist/</code>.'],
  [icoShield, 'How to prevent decay?', 'Code review plus an automated architecture test or lint rule that fails CI on forbidden imports.'],
], 2, { fs: 19 })}`,
  },

  {
    t: 'Key terms',
    giua: true,
    body: `
${icards([
  [icoFolder, 'Feature folder', 'Everything for one business area in one folder, wrapped by its Nest module.'],
  [icoAlert, 'tsconfig paths', 'Type-resolution aliases; not rewritten by <code class="i">tsc</code>, rewritten by <code class="i">nest build</code>.'],
  [icoHash, 'Subpath imports', '<code class="i">package.json</code> <code class="i">"imports"</code> with <code class="i">#</code>-prefixed keys; resolved natively by Node.'],
  [icoTest, 'ssr.resolve.conditions', 'Where Vitest (Node tests) reads import/export conditions such as <code class="i">"source"</code>.'],
  [icoBoxes, 'Nest monorepo', '<code class="i">nest-cli.json</code> with <code class="i">projects</code> (<code class="i">apps</code> + <code class="i">libs</code>); Nest 12 builds it with <code class="i">rspack</code>.'],
  [icoShield, 'Architecture test', 'An automated test that fails the build on forbidden dependencies between folders.'],
], 2, { fs: 19 })}`,
  },

  {
    t: 'Check yourself',
    to: true,
    giua: true,
    body: `
<ol>
<li>Why can <code class="i">bookings</code> import <code class="i">RoomsModule</code>, yet must never import <code class="i">rooms/entities/room.entity.js</code> directly?</li>
<li>Why does <code class="i">tsc &amp;&amp; node dist/main.js</code> fail on <code class="i">'@common/clock.js'</code> while <code class="i">'#common/clock.js'</code> succeeds?</li>
<li>You run <code class="i">nest g library</code> and switch back to <code class="i">tsc</code> with <code class="i">"rootDir": "."</code> — why does <code class="i">node dist/main.js</code> break?</li>
</ol>
${box('Answers', '1) Module exports are the feature’s public contract; reaching into internals breaks encapsulation and creates tight coupling. 2) <code class="i">tsconfig</code> paths are type-only and never rewritten by <code class="i">tsc</code>; <code class="i">#common/*</code> in <code class="i">package.json</code> is resolved natively by Node. 3) Widening <code class="i">rootDir</code> moves the entry point to <code class="i">dist/src/main.js</code>, breaking old <code class="i">start:prod</code> scripts and Dockerfiles.', 'xanh')}`,
  },

  {
    t: 'Summary',
    to: true,
    giua: true,
    body: `
<ul>
<li>Organise by <b>feature</b>; talk only through module <b>exports</b>; <code class="i">common/</code> depends on nothing</li>
<li><code class="i">tsconfig</code> paths + plain <code class="i">tsc</code> = <b>ERR_MODULE_NOT_FOUND</b> (<code class="i">nest build</code> rewrites)</li>
<li>Node <b>subpath imports</b> (<code class="i">#common/*</code>) are native; for Vitest put <code class="i">source</code> in <code class="i">ssr.resolve.conditions</code></li>
<li><code class="i">nest g library</code> switches to <b>rspack</b> and shifts <code class="i">dist/</code> — treat it as a deliberate decision, not a shortcut</li>
<li>Encode structure rules in an <b>architecture test</b> so they survive deadlines</li>
</ul>
${box('Next up', '<b>Lesson 5.5 — Chapter 5 Lab</b> &amp; <b>Lesson 5.6 — Project Milestone 5</b> · See also <b>Node.js 18.2</b> (feature folders) &amp; <b>NestJS 2.3</b> (module exports &amp; ESM cycles).', 'lam')}`,
  },
]);
