/**
 * nst-01-1 — NestJS · Chapter 1 — Nest under the hood · Lesson 1.1
 * "Decorators and reflect-metadata: build a 62-line @Get router yourself"
 * Source: ngu-canh/bai-web.html (all code & terminal output from real runs).
 */
import { lamDeck, ts, js, json, term, bang, two, cot, box, steps, icards, iconSvg, layers, flow, vsd, c } from './_nst-chung.mjs';

export const deck = {
  key: 'nst-01-1',
  code: 'NEST 1.1',
  title: 'Decorators & reflect-metadata: build a 62-line @Get router',
  sub: 'experimentalDecorators · emitDecoratorMetadata · design:paramtypes · mini Nest',
};

/* SVG 1 (Slide 3): Everyday analogy — delivery hub parcel labels & sorting machine. */
const parcelHub = () => `<svg viewBox="0 0 1110 270" width="1110" height="270" font-family="Arial">
  <defs>
    <marker id="arHub" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto">
      <path d="M0,0 L10,5 L0,10 z" fill="#b85a2b"/>
    </marker>
    <marker id="arBlu" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto">
      <path d="M0,0 L10,5 L0,10 z" fill="#336791"/>
    </marker>
  </defs>
  <!-- Left stage: Packing desk = Decorator -->
  <rect x="8" y="8" width="462" height="254" rx="14" fill="#fff7ef" stroke="#e08a1e" stroke-width="3"/>
  <text x="239" y="42" text-anchor="middle" font-size="22" font-weight="800" fill="#b85a2b">1. Packing desk = Decorator</text>
  <!-- Cardboard parcel box -->
  <rect x="44" y="72" width="196" height="122" rx="10" fill="#f3dfc1" stroke="#b87d3b" stroke-width="2.5"/>
  <line x1="44" y1="104" x2="240" y2="104" stroke="#b87d3b" stroke-width="2"/>
  <text x="142" y="95" text-anchor="middle" font-size="16" font-weight="700" fill="#7a4e1d">Parcel (your class)</text>
  <!-- Sticky labels on box -->
  <rect x="60" y="116" width="84" height="28" rx="6" fill="#c0392b"/>
  <text x="102" y="135" text-anchor="middle" font-size="16" font-weight="700" fill="#fff">fragile</text>
  <rect x="150" y="116" width="76" height="28" rx="6" fill="#336791"/>
  <text x="188" y="135" text-anchor="middle" font-size="16" font-weight="700" fill="#fff">dist. 7</text>
  <rect x="60" y="152" width="166" height="28" rx="6" fill="#e08a1e"/>
  <text x="143" y="171" text-anchor="middle" font-size="16" font-weight="700" fill="#fff">cash on delivery</text>
  <!-- Label gun callout -->
  <rect x="264" y="82" width="186" height="102" rx="10" fill="#fff" stroke="#e08a1e" stroke-width="2"/>
  <text x="357" y="112" text-anchor="middle" font-size="18" font-weight="800" fill="#b85a2b">Label gun</text>
  <text x="357" y="138" text-anchor="middle" font-size="16" fill="#555">sticks tags once</text>
  <text x="357" y="162" text-anchor="middle" font-size="16" fill="#555">at class definition</text>
  <text x="239" y="238" text-anchor="middle" font-size="17" font-weight="700" fill="#555">Writes metadata — never opens the box</text>

  <!-- Conveyor arrow -->
  <line x1="478" y1="134" x2="574" y2="134" stroke="#b85a2b" stroke-width="4" marker-end="url(#arHub)"/>
  <text x="526" y="118" text-anchor="middle" font-size="17" font-weight="800" fill="#b85a2b">metadata</text>
  <text x="526" y="160" text-anchor="middle" font-size="16" fill="#666">read later</text>

  <!-- Right stage: Sorting machine = NestJS -->
  <rect x="584" y="8" width="518" height="254" rx="14" fill="#eef4fa" stroke="#336791" stroke-width="3"/>
  <text x="843" y="42" text-anchor="middle" font-size="22" font-weight="800" fill="#245077">2. Sorting machine = NestJS</text>
  <!-- Scanner box -->
  <rect x="602" y="80" width="204" height="108" rx="10" fill="#fff" stroke="#336791" stroke-width="2.5"/>
  <text x="704" y="116" text-anchor="middle" font-size="19" font-weight="800" fill="#245077">Startup</text>
  <text x="704" y="142" text-anchor="middle" font-size="19" font-weight="800" fill="#245077">scanner</text>
  <text x="704" y="170" text-anchor="middle" font-size="16" fill="#555">Reflect.getMetadata</text>
  <!-- Diverter arrows -->
  <line x1="808" y1="108" x2="884" y2="86" stroke="#336791" stroke-width="3" marker-end="url(#arBlu)"/>
  <line x1="808" y1="134" x2="884" y2="134" stroke="#336791" stroke-width="3" marker-end="url(#arBlu)"/>
  <line x1="808" y1="160" x2="884" y2="182" stroke="#336791" stroke-width="3" marker-end="url(#arBlu)"/>
  <!-- Chutes -->
  <rect x="892" y="64" width="190" height="38" rx="8" fill="#2f7d4f"/>
  <text x="987" y="89" text-anchor="middle" font-size="17" font-weight="700" fill="#fff">HTTP Routes</text>
  <rect x="892" y="115" width="190" height="38" rx="8" fill="#336791"/>
  <text x="987" y="140" text-anchor="middle" font-size="17" font-weight="700" fill="#fff">DI Objects</text>
  <rect x="892" y="166" width="190" height="38" rx="8" fill="#e08a1e"/>
  <text x="987" y="191" text-anchor="middle" font-size="17" font-weight="700" fill="#fff">Pipes &amp; Filters</text>
  <text x="843" y="238" text-anchor="middle" font-size="17" font-weight="700" fill="#555">Reads labels at startup to wire your app</text>
</svg>`;

/* SVG 2 (Slide 5): 3-phase execution timeline from Experiment 1. */
const execTimeline = () => `<svg viewBox="0 0 1110 176" width="1110" height="176" font-family="Arial">
  <defs>
    <marker id="arTm" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto">
      <path d="M0,0 L10,5 L0,10 z" fill="#b85a2b"/>
    </marker>
  </defs>
  <!-- Phase 1 -->
  <rect x="6" y="10" width="334" height="156" rx="12" fill="#fff7ef" stroke="#e08a1e" stroke-width="2.5"/>
  <text x="173" y="42" text-anchor="middle" font-size="19" font-weight="800" fill="#b85a2b">1. Member decorators</text>
  <text x="173" y="76" text-anchor="middle" font-size="17" fill="#333" font-family="Menlo,monospace">nau: factory → run</text>
  <text x="173" y="104" text-anchor="middle" font-size="17" fill="#333" font-family="Menlo,monospace">don: factory → run</text>
  <text x="173" y="142" text-anchor="middle" font-size="16" fill="#666">top to bottom, before line 4</text>

  <line x1="344" y1="88" x2="380" y2="88" stroke="#b85a2b" stroke-width="3.5" marker-end="url(#arTm)"/>

  <!-- Phase 2 -->
  <rect x="388" y="10" width="334" height="156" rx="12" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <text x="555" y="42" text-anchor="middle" font-size="19" font-weight="800" fill="#245077">2. Class decorator</text>
  <text x="555" y="76" text-anchor="middle" font-size="17" fill="#333" font-family="Menlo,monospace">MonAn: factory → run</text>
  <text x="555" y="106" text-anchor="middle" font-size="17" font-weight="700" fill="#245077">still 0 instances exist</text>
  <text x="555" y="142" text-anchor="middle" font-size="16" fill="#666">runs after all member decorators</text>

  <line x1="726" y1="88" x2="762" y2="88" stroke="#b85a2b" stroke-width="3.5" marker-end="url(#arTm)"/>

  <!-- Phase 3 -->
  <rect x="770" y="10" width="334" height="156" rx="12" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="937" y="42" text-anchor="middle" font-size="19" font-weight="800" fill="#1f6b40">3. new MonAn() / requests</text>
  <text x="937" y="80" text-anchor="middle" font-size="20" font-weight="800" fill="#c0392b">0 decorators run</text>
  <text x="937" y="110" text-anchor="middle" font-size="17" fill="#333">m.nau() → 'phở'</text>
  <text x="937" y="142" text-anchor="middle" font-size="16" fill="#666">runtime code reads saved labels</text>
</svg>`;

/* SVG 3 (Slide 8): TypeScript compile-time types → runtime design:paramtypes erasure. */
const typeErasure = () => `<svg viewBox="0 0 1110 176" width="1110" height="176" font-family="Arial">
  <defs>
    <marker id="arEr" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto">
      <path d="M0,0 L10,5 L0,10 z" fill="#b85a2b"/>
    </marker>
  </defs>
  <!-- TS Source box -->
  <rect x="8" y="8" width="440" height="160" rx="12" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <text x="228" y="38" text-anchor="middle" font-size="19" font-weight="800" fill="#245077">TypeScript constructor params</text>
  <rect x="28" y="52" width="400" height="30" rx="6" fill="#fff" stroke="#2f7d4f" stroke-width="1.8"/>
  <text x="42" y="73" font-size="17" fill="#1f6b40" font-family="Menlo,monospace">dongHo: DongHo          (class)</text>
  <rect x="28" y="90" width="400" height="30" rx="6" fill="#fff" stroke="#c0392b" stroke-width="1.8"/>
  <text x="42" y="111" font-size="17" fill="#a52a1d" font-family="Menlo,monospace">kho:    KhoGhiChu   (interface)</text>
  <rect x="28" y="128" width="400" height="30" rx="6" fill="#fff" stroke="#e08a1e" stroke-width="1.8"/>
  <text x="42" y="149" font-size="17" fill="#b85a2b" font-family="Menlo,monospace">ten:    string      (primitive)</text>

  <!-- Compiler arrow -->
  <line x1="454" y1="88" x2="564" y2="88" stroke="#b85a2b" stroke-width="4" marker-end="url(#arEr)"/>
  <text x="509" y="72" text-anchor="middle" font-size="18" font-weight="800" fill="#b85a2b">tsc</text>
  <text x="509" y="114" text-anchor="middle" font-size="16" fill="#666">emitMetadata</text>

  <!-- Runtime JS box -->
  <rect x="574" y="8" width="528" height="160" rx="12" fill="#fff7ef" stroke="#e08a1e" stroke-width="2.5"/>
  <text x="838" y="38" text-anchor="middle" font-size="19" font-weight="800" fill="#b85a2b">Runtime design:paramtypes array</text>
  <rect x="594" y="52" width="488" height="30" rx="6" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="1.8"/>
  <text x="608" y="73" font-size="17" font-weight="700" fill="#1f6b40" font-family="Menlo,monospace">[0] DongHo  → ✓ injectable by class</text>
  <rect x="594" y="90" width="488" height="30" rx="6" fill="#fdf0ee" stroke="#c0392b" stroke-width="1.8"/>
  <text x="608" y="111" font-size="17" font-weight="700" fill="#a52a1d" font-family="Menlo,monospace">[1] Object  → ✗ interface erased!</text>
  <rect x="594" y="128" width="488" height="30" rx="6" fill="#fff3c4" stroke="#e08a1e" stroke-width="1.8"/>
  <text x="608" y="149" font-size="17" font-weight="700" fill="#9a4a12" font-family="Menlo,monospace">[2] String  → ✗ ambiguous primitive</text>
</svg>`;

/* SVG 4 (Slide 12): Sticky-note metadata map attached to NotesController. */
const metaStickies = () => `<svg viewBox="0 0 1110 210" width="1110" height="210" font-family="Arial">
  <!-- Left board: class target -->
  <rect x="8" y="8" width="680" height="194" rx="12" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <text x="348" y="38" text-anchor="middle" font-size="19" font-weight="800" fill="#245077">Metadata stored on NotesController (class)</text>

  <rect x="24" y="52" width="136" height="34" rx="6" fill="#e08a1e"/>
  <text x="92" y="75" text-anchor="middle" font-size="16" font-weight="700" fill="#fff">@Controller</text>
  <text x="174" y="75" font-size="17" fill="#333" font-family="Menlo,monospace">'prefix' → '/notes'</text>

  <rect x="24" y="98" width="136" height="34" rx="6" fill="#2f7d4f"/>
  <text x="92" y="121" text-anchor="middle" font-size="16" font-weight="700" fill="#fff">@Get (×2)</text>
  <text x="174" y="121" font-size="16" fill="#333" font-family="Menlo,monospace">'routes' → [{GET,'','tatCa'},{GET,'/:id','mot'}]</text>

  <rect x="24" y="144" width="136" height="34" rx="6" fill="#336791"/>
  <text x="92" y="167" text-anchor="middle" font-size="16" font-weight="700" fill="#fff">tsc (auto)</text>
  <text x="174" y="167" font-size="17" fill="#333" font-family="Menlo,monospace">'design:paramtypes' → [NotesService]</text>

  <!-- Right board: prototype method target -->
  <rect x="706" y="8" width="396" height="194" rx="12" fill="#fff7ef" stroke="#e08a1e" stroke-width="2.5"/>
  <text x="904" y="38" text-anchor="middle" font-size="19" font-weight="800" fill="#b85a2b">Metadata on prototype.mot</text>

  <rect x="722" y="62" width="136" height="36" rx="6" fill="#b85a2b"/>
  <text x="790" y="86" text-anchor="middle" font-size="16" font-weight="700" fill="#fff">@Param('id')</text>
  <text x="872" y="86" font-size="17" fill="#333" font-family="Menlo,monospace">'param:0' → 'id'</text>

  <rect x="722" y="120" width="364" height="62" rx="8" fill="#fff" stroke="#e08a1e" stroke-width="1.8"/>
  <text x="904" y="146" text-anchor="middle" font-size="17" font-weight="700" fill="#262626">Zero HTTP code ran here</text>
  <text x="904" y="170" text-anchor="middle" font-size="16" fill="#555">Only Reflect.defineMetadata calls</text>
</svg>`;

/* SVG 5 (Slide 14): HTTP request dispatch flow for GET /notes/1 and 404. */
const reqDispatch = () => `<svg viewBox="0 0 1110 226" width="1110" height="226" font-family="Arial">
  <defs>
    <marker id="arRq" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto">
      <path d="M0,0 L10,5 L0,10 z" fill="#b85a2b"/>
    </marker>
    <marker id="arRd" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto">
      <path d="M0,0 L10,5 L0,10 z" fill="#c0392b"/>
    </marker>
  </defs>
  <!-- Box 1: Request -->
  <rect x="6" y="16" width="212" height="106" rx="12" fill="#fff7ef" stroke="#e08a1e" stroke-width="2.5"/>
  <text x="112" y="50" text-anchor="middle" font-size="19" font-weight="800" fill="#b85a2b">1. Request</text>
  <text x="112" y="82" text-anchor="middle" font-size="17" fill="#333" font-family="Menlo,monospace">GET /notes/1</text>
  <text x="112" y="108" text-anchor="middle" font-size="16" fill="#666">arrives at http</text>

  <line x1="220" y1="69" x2="256" y2="69" stroke="#b85a2b" stroke-width="3" marker-end="url(#arRq)"/>

  <!-- Box 2: Regex match -->
  <rect x="262" y="16" width="286" height="106" rx="12" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <text x="405" y="48" text-anchor="middle" font-size="19" font-weight="800" fill="#245077">2. Match route Map</text>
  <text x="405" y="78" text-anchor="middle" font-size="16" fill="#333" font-family="Menlo,monospace">^/notes/(?&lt;id&gt;[^/]+)$</text>
  <text x="405" y="106" text-anchor="middle" font-size="16" fill="#1f6b40" font-weight="700">groups = { id: "1" }</text>

  <line x1="550" y1="69" x2="586" y2="69" stroke="#b85a2b" stroke-width="3" marker-end="url(#arRq)"/>

  <!-- Box 3: Param metadata -->
  <rect x="592" y="16" width="246" height="106" rx="12" fill="#fff7ef" stroke="#b85a2b" stroke-width="2.5"/>
  <text x="715" y="48" text-anchor="middle" font-size="19" font-weight="800" fill="#b85a2b">3. Read param:0</text>
  <text x="715" y="78" text-anchor="middle" font-size="16" fill="#333" font-family="Menlo,monospace">param:0 → "id"</text>
  <text x="715" y="106" text-anchor="middle" font-size="16" fill="#333" font-family="Menlo,monospace">obj.mot("1")</text>

  <line x1="840" y1="69" x2="876" y2="69" stroke="#b85a2b" stroke-width="3" marker-end="url(#arRq)"/>

  <!-- Box 4: JSON response -->
  <rect x="882" y="16" width="222" height="106" rx="12" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="993" y="48" text-anchor="middle" font-size="19" font-weight="800" fill="#1f6b40">4. Response</text>
  <text x="993" y="80" text-anchor="middle" font-size="16" fill="#333" font-family="Menlo,monospace">{"id":"1",</text>
  <text x="993" y="104" text-anchor="middle" font-size="16" fill="#333" font-family="Menlo,monospace">"note":"học DI"}</text>

  <!-- 404 branch -->
  <path d="M405,124 L405,178 L466,178" fill="none" stroke="#c0392b" stroke-width="3" marker-end="url(#arRd)"/>
  <text x="394" y="160" text-anchor="end" font-size="16" font-weight="700" fill="#c0392b">no match</text>
  <rect x="474" y="150" width="440" height="56" rx="10" fill="#fdf0ee" stroke="#c0392b" stroke-width="2.5"/>
  <text x="694" y="184" text-anchor="middle" font-size="17" font-weight="700" fill="#a52a1d" font-family="Menlo,monospace">404  {"message":"Not Found"}</text>
</svg>`;

/* Icons for Slide 17 (icards). */
const icoRoute = iconSvg('<circle cx="6" cy="19" r="3"/><path d="M9 19h8.5a3.5 3.5 0 0 0 0-7h-11a3.5 3.5 0 0 1 0-7H15"/><circle cx="18" cy="5" r="3"/>', '#336791');
const icoDi = iconSvg('<rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="8.5" y="14" width="7" height="7" rx="1.5"/><path d="M6.5 10v2a2 2 0 0 0 2 2h7a2 2 0 0 0 2-2v-2"/>', '#2f7d4f');
const icoPipe = iconSvg('<polygon points="22 3 2 3 10 12.5 10 19 14 21 14 12.5 22 3"/>', '#e08a1e');
const icoFilter = iconSvg('<path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/>', '#c0392b');

export const slides = lamDeck({ chuong: 'Chapter 1 — Nest under the hood', bai: '1.1' }, [
  {
    cover: true,
    t: 'Decorators &amp; reflect-metadata:<br>build a 62-line @Get router',
    sub: 'Decorators are not magic: they write sticky notes,<br>and Nest reads them later.',
  },

  {
    t: 'What you will get from this lesson',
    body: `
${flow([
  { t: 'Exp 1: Timing', s: 'when they run', mau: '#e08a1e' },
  { t: 'Exp 2: Metadata', s: 'design:paramtypes', mau: '#336791' },
  { t: 'Exp 3: Switches', s: 'traps &amp; TS1206', mau: '#c0392b' },
  { t: 'Exp 4: Mini Nest', s: '62-line @Get + DI', mau: '#2f7d4f' },
], { h: 128, fs: 21 })}
<ul>
  <li><b>When decorators actually execute</b> — and why they never run per HTTP request</li>
  <li>What TypeScript emits under ${c('experimentalDecorators')} + ${c('emitDecoratorMetadata')}</li>
  <li>Why ${c('@Injectable()')} is required even with an empty body, and why <b>interfaces vanish</b></li>
  <li>How to build a <b>62-line mini Nest</b> that wires ${c('@Get')}, ${c('@Param')}, and DI from metadata</li>
</ul>
${box('Why this matters', 'If you treat <code>@Something()</code> as magic words, the first <b>"Nest can\'t resolve dependencies…"</b> error feels random. After these 4 experiments, Chapters 1–3 have zero black boxes.', 'lam')}`,
  },

  {
    t: 'Everyday picture: labels on parcels',
    body: `
${parcelHub()}
<p style="font-size:22px;margin:0">At a delivery hub, nobody opens the boxes. A worker sticks labels when boxes are packed (<b>fragile</b>, <b>district 7</b>, <b>cash on delivery</b>); later, the sorting machine reads those labels and routes each box.</p>
${two(
  box('Decorator = label gun', 'Runs <b>once</b> when the class is <i>defined</i>, sticking metadata onto the class or its members.', ''),
  box('NestJS = sorting machine', 'Runs at <b>startup</b>, reads the sticky notes via <code>Reflect</code>, and builds routes and objects.', 'lam'),
)}`,
  },

  {
    t: 'Experiment 1 — when does a decorator run?',
    body: `
<p style="font-size:21px;margin:0">Run a small logger decorator on a class and two methods — predict the order of numbers <b>1 → 5</b>:</p>
${ts(`console.log('1. trước khi định nghĩa class');
function Ghi(nhan: string) {
  console.log(\`2. gọi hàm tạo decorator: \${nhan}\`);
  return (target: any, key?: string) => {
    console.log(\`3. decorator chạy: \${nhan} trên \${key ?? target.name}\`);
  };
}
@Ghi('class')
class MonAn {
  @Ghi('phương thức nau') nau() { return 'phở'; }
  @Ghi('phương thức don') don() { return 'dọn bàn'; }
}
console.log('4. class đã định nghĩa xong — chưa có đối tượng nào');
const m = new MonAn(); console.log('5. new MonAn() →', m.nau());`, { sm: true, hl: [2, 4, 8, 10, 11, 14] })}
${two(
  box('Two steps per decorator', '<code>Ghi(nhan)</code> is the <b>decorator factory</b> (takes arguments); the returned inner function is the <b>decorator</b> itself.', 'lam'),
  box('Question to predict', 'Does <code>new MonAn()</code> trigger <code>Ghi</code> again? Which runs first: <code>@Ghi(\'class\')</code> or <code>@Ghi(\'phương thức nau\')</code>?', ''),
)}`,
  },

  {
    t: 'Experiment 1 — real output &amp; timing',
    body: `
${term(`$ npx tsc && node dist/thu-tu.js
1. trước khi định nghĩa class
2. gọi hàm tạo decorator: phương thức nau
3. decorator chạy: phương thức nau trên nau
2. gọi hàm tạo decorator: phương thức don
3. decorator chạy: phương thức don trên don
2. gọi hàm tạo decorator: class
3. decorator chạy: class trên MonAn
4. class đã định nghĩa xong — chưa có đối tượng nào
5. new MonAn() → phở`, { sm: true, hl: [7, 8, 9, 10] })}
${execTimeline()}
<p style="font-size:21px;margin:0"><b>The whole design of Nest:</b> a decorator cannot “check every request” — it can only <b>record</b> metadata once for another piece of code to read later.</p>`,
  },

  {
    t: 'Experiment 2 — metadata TypeScript writes for you',
    body: `
${two(
  box('Switch 1: experimentalDecorators', 'Legacy decorator dialect — allows decorators on <b>method &amp; constructor parameters</b>.', 'lam'),
  box('Switch 2: emitDecoratorMetadata', 'Tells <code>tsc</code> to write the <b>types</b> it sees next to any decorated class or member.', 'xanh'),
)}
${ts(`import 'reflect-metadata';
interface KhoGhiChu { tim(id: number): string } // interface: vanishes after compile
class DongHo { bayGio() { return new Date(0).toISOString(); } }
const Injectable = (): ClassDecorator => () => {}; // empty — only triggers TS metadata
const Body = (): ParameterDecorator => () => {};
@Injectable() class NotesService {
  constructor(private dongHo: DongHo, private kho: KhoGhiChu, private ten: string) {}
  tao(@Body() _x: number): DongHo { return this.dongHo; }
}
console.log('design:paramtypes (constructor):', Reflect.getMetadata('design:paramtypes', NotesService));
console.log('design:paramtypes (tao):',
  Reflect.getMetadata('design:paramtypes', NotesService.prototype, 'tao'));
console.log('design:returntype (tao):',
  Reflect.getMetadata('design:returntype', NotesService.prototype, 'tao'));`, { sm: true, hl: [2, 4, 5, 7, 8] })}`,
  },

  {
    t: 'What TypeScript actually emits (dist/meta.js)',
    body: `
${term(`$ node dist/meta.js        # tsconfig: experimentalDecorators + emitDecoratorMetadata
design:paramtypes (constructor): [ [class DongHo], [Function: Object], [Function: String] ]
design:paramtypes (tao):         [ [Function: Number] ]
design:returntype (tao):         [class DongHo]`, { sm: true, hl: [2] })}
${js(`__decorate([
    __param(0, Body()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Number]),
    __metadata("design:returntype", DongHo)
], NotesService.prototype, "tao", null);
NotesService = __decorate([
    Injectable(),
    __metadata("design:paramtypes", [DongHo, Object, String])
], NotesService);`, { sm: true, hl: [4, 5, 9] })}
${box('Look closely at line 9', 'Even though <code>Injectable()</code> and <code>Body()</code> are empty functions, <code>tsc</code> injected <code>__metadata("design:paramtypes", [DongHo, Object, String])</code> right into the compiled JS.', 'lam')}`,
  },

  {
    t: 'Three metadata facts that cause real Nest errors',
    body: `
${typeErasure()}
${bang(
  ['TS parameter type', 'design:paramtypes', 'Inject by type?', 'Why &amp; what to do'],
  [
    [`Class ${c('DongHo')}`, c('[class DongHo]'), '<span class="xanh">Yes ✓</span>', 'Nest DI reads this list in order and injects <b>DongHo</b>'],
    [`Interface ${c('KhoGhiChu')}`, c('[Function: Object]'), '<span class="do">No ✗</span>', 'Interfaces vanish after compile → use a token + ' + c('@Inject()') + ' (2.2)'],
    [`Primitive ${c('string')}/${c('number')}`, c('[Function: String]'), '<span class="do">No ✗</span>', 'Present, but there is no “the string” to inject → token + ' + c('@Inject()')],
  ],
  { crit: true, co: 19 },
)}`,
  },

  {
    t: 'Experiment 3 — take the switches away',
    body: `
${term(`$ npx tsc --emitDecoratorMetadata false --outDir dist2 && node dist2/meta.js
design:paramtypes (constructor): undefined
design:paramtypes (tao):         undefined
design:returntype (tao):         undefined`, { sm: true, hl: [2, 3, 4] })}
${two(
  cot(
    ts(`import 'reflect-metadata';
class DongHo {}
class KhongDecorator { constructor(public d: DongHo) {} }
console.log('không decorator trên class →',
  Reflect.getMetadata('design:paramtypes', KhongDecorator));`, { sm: true, hl: [3] }),
    term(`$ node dist/khong-deco.js
không decorator trên class → undefined`, { sm: true, hl: [2] }),
  ),
  box('Why every service wears @Injectable()', 'Even with <code>emitDecoratorMetadata: true</code>, a class with <b>no decorator at all</b> gets <b>no metadata</b>.<br><br><code>@Injectable()</code> is the <b>trigger</b> that makes TypeScript record constructor types.', 'do2'),
  'r64',
)}
${term(`$ npx tsc -p tsconfig.tc39.json     # experimentalDecorators: false = decorator chuẩn TC39
meta.ts(12,7): error TS1206: Decorators are not valid here.`, { sm: true, hl: [2] })}`,
  },

  {
    t: 'Legacy decorators vs standard TC39 decorators',
    body: `
${bang(
  ['Capability', 'Legacy (experimentalDecorators: true)', 'Standard TC39 (false)'],
  [
    ['Parameter decorators', `<span class="xanh">Supported</span> (${c('@Body')}, ${c('@Param')}, ${c('@Inject')})`, `<span class="do">Not supported</span> (${c('TS1206')})`],
    ['Type metadata', `${c('emitDecoratorMetadata')} writes ${c('design:*')}`, '<span class="do">Not emitted</span>'],
    ['NestJS 12 status', '<span class="xanh">Required</span> in tsconfig.json', '<span class="do">Fails to compile</span> Nest controllers'],
    ['Where taught', 'This course (NestJS 1.1)', 'TypeScript 14.4'],
  ],
  { crit: true, co: 20 },
)}
${two(
  json(`{
  "compilerOptions": {
    "experimentalDecorators": true,
    "emitDecoratorMetadata": true
  }
}`, { sm: true, hl: [3, 4] }),
  box('Spot TS1206 in 5 seconds', 'Copied a <code>tsconfig.json</code> from another project and saw <code>error TS1206: Decorators are not valid here</code> on <code>@Body()</code>? Check <code>experimentalDecorators</code> first.', 'do2'),
  'r46',
)}`,
  },

  {
    t: 'Experiment 4 — architecture of our 62-line mini Nest',
    body: `
${layers([
  { t: '1. Decorators', s: '@Controller · @Get · @Param · @Injectable', mau: '#e08a1e', ben: 'only WRITE sticky notes once' },
  { t: '2. User Code', s: 'NotesService · NotesController', mau: '#2f7d4f', ben: 'holds metadata; looks like real NestJS' },
  { t: '3. Mini Framework', s: 'taoDoiTuong · khoiDong · node:http', mau: '#336791', ben: 'READS metadata at startup &amp; wires HTTP' },
], { bh: 84, gap: 38, fs: 21, mui: ['Reflect.defineMetadata(…) onto classes', 'Reflect.getMetadata(…) at startup'] })}
${box('Only two imports — zero frameworks', 'We import <code>reflect-metadata</code> and Node’s built-in <code>node:http</code>. Three small parts show how routing and dependency injection work under the hood.', 'lam')}`,
  },

  {
    t: 'Mini Nest (1/4) — decorators only write metadata',
    body: `
${ts(`type Route = { method: string; path: string; handler: string };
const Controller = (prefix: string): ClassDecorator => (target) =>
  Reflect.defineMetadata('prefix', prefix, target);
const Get = (path = ''): MethodDecorator => (target, key) => {
  const routes: Route[] = Reflect.getMetadata('routes', target.constructor) ?? [];
  routes.push({ method: 'GET', path, handler: String(key) });
  Reflect.defineMetadata('routes', routes, target.constructor);
};
const Param = (name: string): ParameterDecorator => (target, key, index) =>
  Reflect.defineMetadata(\`param:\${index}\`, name, target, key!);
const Injectable = (): ClassDecorator => () => {};`, { sm: true, hl: [3, 7, 10, 11] })}
${metaStickies()}`,
  },

  {
    t: 'Mini Nest (2/4) — 3-line DI &amp; startup route scanner',
    body: `
${ts(`function taoDoiTuong(cls: any): any {
  const phuThuoc: any[] = Reflect.getMetadata('design:paramtypes', cls) ?? [];
  return new cls(...phuThuoc.map(taoDoiTuong));          // 3-line DI (Ch. 2 expands this)
}`, { sm: true, hl: [2, 3] })}
${ts(`function khoiDong(controllers: any[], port: number) {
  const bang = new Map<string, (p: Record<string, string>) => unknown>();
  for (const C of controllers) {
    const obj = taoDoiTuong(C);
    for (const r of Reflect.getMetadata('routes', C) as Route[]) {
      const duong = \`\${Reflect.getMetadata('prefix', C)}\${r.path}\`;
      console.log(\`Mapped {\${duong}, \${r.method}}\`);
      bang.set(\`\${r.method} \${duong}\`, (p) => {
        const so = obj[r.handler].length;
        const args = Array.from({ length: so }, (_, i) =>
          p[Reflect.getMetadata(\`param:\${i}\`, obj, r.handler)]);
        return obj[r.handler](...args);
      });
  } }`, { sm: true, hl: [4, 5, 6, 7] })}
<p style="font-size:20px;margin:0"><b>Startup scan:</b> ${c('taoDoiTuong')} builds dependencies recursively from ${c('design:paramtypes')}; ${c('khoiDong')} reads ${c('prefix')}, ${c('routes')}, and ${c('param:i')} into a route ${c('Map')}.</p>`,
  },

  {
    t: 'Mini Nest (3/4) — HTTP matcher &amp; request dispatch',
    body: `
${ts(`  createServer((req, res) => {
    for (const [k, fn] of bang) {                          // naive "/notes/:id" match
      const [m, mau] = k.split(' ');
      const re = new RegExp('^' + mau.replace(/:(\\w+)/g, '(?<$1>[^/]+)') + '$');
      const kq = req.method === m && req.url!.match(re);
      if (kq) return res.end(JSON.stringify(fn(kq.groups ?? {})));
    }
    res.statusCode = 404; res.end('{"message":"Not Found"}');
  }).listen(port, () => console.log(\`nghe cổng \${port}\`));`, { sm: true, hl: [4, 5, 6, 8] })}
${reqDispatch()}`,
  },

  {
    t: 'Mini Nest (4/4) — user code looks just like Nest',
    body: `
${ts(`@Injectable()
class NotesService {
  private ds = ['học decorator', 'học DI'];
  tatCa() { return this.ds; }
  mot(id: number) { return this.ds[id] ?? null; }
}
@Controller('/notes')
class NotesController {
  constructor(private readonly notes: NotesService) {}
  @Get() tatCa() { return this.notes.tatCa(); }
  @Get('/:id') mot(@Param('id') id: string) { return { id, note: this.notes.mot(Number(id)) }; }
}
khoiDong([NotesController], 3000);`, { sm: true, hl: [1, 7, 9, 10, 11, 13] })}
${two(
  box('Zero manual wiring', 'No <code>new NotesService()</code>, no <code>new NotesController()</code>, and no imperative route list — <code>khoiDong</code> discovers everything from metadata.', 'xanh'),
  box('Same work as Express', 'Underneath, this mini router does the exact job of <code>app.get()</code> (Node.js 5.2) — only declared via sticky-note decorators.', 'lam'),
)}`,
  },

  {
    t: 'Running mini Nest — real startup &amp; curl output',
    body: `
${term(`$ node dist/mini-nest.js
Mapped {/notes, GET}
Mapped {/notes/:id, GET}
nghe cổng 3000`, { sm: true, hl: [2, 3] })}
${term(`$ curl localhost:3000/notes
["học decorator","học DI"]
$ curl localhost:3000/notes/1
{"id":"1","note":"học DI"}
$ curl localhost:3000/notes/abc
{"id":"abc","note":null}
$ curl localhost:3000/khong-co
{"message":"Not Found"}`, { sm: true, hl: [6, 8] })}
${two(
  box('Startup log', '<code>Mapped {/notes, GET}</code> prints while <b>reading labels at startup</b> — Nest’s <code>RouterExplorer</code> logs the same.', 'lam'),
  box('Notice /notes/abc', 'Path params arrive as strings and we have <b>no validation step</b>, so <code>Number("abc")</code> yields <code>NaN</code> — no note matches, so the response shows <code>"note": null</code>.', ''),
)}`,
  },

  {
    t: 'From 62 lines to real NestJS',
    body: `
${icards([
  [icoRoute, 'Mapped {…} → RouterExplorer', 'Our startup loop reads <code>prefix</code> and <code>routes</code>. Real Nest’s <b>RouterExplorer</b> scans controller metadata the same way when booting.'],
  [icoDi, 'taoDoiTuong → DI Container', 'Our 3-line helper reads <code>design:paramtypes</code>. <b>Chapter 2</b> grows it into a full container: singletons, custom tokens, and cycle detection.'],
  [icoPipe, '/notes/abc → Pipes', 'Path params are strings; our router returned <code>null</code> for <code>"abc"</code>. Nest solves parsing and validation with <b>Pipes</b> (lessons 1.4, 3.3).'],
  [icoFilter, 'Manual 404 → Exception Filters', 'We hand-wrote <code>res.statusCode = 404</code>. Real Nest formats errors consistently through <b>Exception Filters</b> (lesson 3.2).'],
], 2, { fs: 19 })}
${box('One mental model for the whole framework', 'Routes, DI, pipes, guards, and filters in NestJS all follow the same pattern: <b>decorators attach labels, and Nest reads them to wire behavior</b>.', 'xanh')}`,
  },

  {
    t: 'Common traps with decorators &amp; metadata',
    body: `
${vsd(
  `<ul style="font-size:20px;margin:0;gap:9px">
    <li>Expecting a decorator to <b>run on every HTTP request</b> (it only runs once at class definition)</li>
    <li>Omitting ${c('@Injectable()')} on a service with dependencies → ${c('design:paramtypes')} is ${c('undefined')}</li>
    <li>Injecting an <b>interface</b> or <b>primitive</b> by type → erased to ${c('Object')} or ambiguous ${c('String')}</li>
    <li>Using ${c('experimentalDecorators: false')} → ${c('error TS1206')} on ${c('@Body()')}</li>
  </ul>`,
  `<ul style="font-size:20px;margin:0;gap:9px">
    <li>Use decorators only to <b>write metadata</b>; let Nest’s runtime (router, pipes, guards) act per request</li>
    <li>Put ${c('@Injectable()')} on every provider so ${c('tsc')} always emits constructor types</li>
    <li>Inject interfaces &amp; primitives with a <b>token + ${c('@Inject()')}</b> (lesson 2.2)</li>
    <li>Keep both ${c('experimentalDecorators')} and ${c('emitDecoratorMetadata')} set to <b>true</b></li>
  </ul>`,
)}
${box('First checklist when DI fails', 'When you hit <b>"Nest can\'t resolve dependencies…"</b>, check in order: <b>1)</b> missing <code>@Injectable()</code>, <b>2)</b> interface/primitive param, <b>3)</b> tsconfig switches.', 'lam')}`,
  },

  {
    t: 'Key terms',
    giua: true,
    body: `
${bang(
  ['Term', 'Meaning', 'Example in 1.1'],
  [
    [c('decorator'), 'Function applied to a class, method, property, or parameter when the class is <b>defined</b>.', c('@Ghi') + ' · ' + c('@Get') + ' · ' + c('@Param')],
    [c('decorator factory'), 'Function that accepts arguments and <b>returns</b> a decorator.', c("@Get('/:id')") + ' · ' + c("@Controller('/notes')")],
    [c('metadata'), 'Data attached with ' + c('Reflect.defineMetadata') + ', read back with ' + c('getMetadata') + '.', c("'prefix'") + ' · ' + c("'routes'") + ' · ' + c("'param:0'")],
    [c('design:paramtypes'), 'Constructor or method parameter types emitted by ' + c('tsc') + '; <b>input to Nest DI</b>.', c('[DongHo, Object, String]')],
    [c('experimentalDecorators'), 'Legacy TypeScript decorator dialect required by Nest 12.', 'Enables parameter decorators + metadata'],
  ],
  { crit: true, co: 20 },
)}`,
  },

  {
    t: 'Practice (20 min)',
    body: `
${steps([
  `Add ${c('@Post()')} to the mini Nest (method ${c('POST')}, read the body with ${c("req.on('data')")}) and a ${c('@Body()')} parameter decorator.`,
  `Add a constructor parameter typed as an <b>interface</b> to ${c('NotesController')}. Predict what ${c('taoDoiTuong')} does, then run it.`,
  `Remove ${c('@Injectable()')} from ${c('NotesService')} while giving it a constructor dependency. What breaks, and why?`,
])}
${box('Answers (for #2 and #3)', `<p style="margin:0 0 8px"><b>2)</b> ${c('design:paramtypes')} contains ${c('Object')}, so ${c('taoDoiTuong(Object)')} runs ${c('new Object()')} — you get an empty object, and the first method call fails with <i>"is not a function"</i>. Real Nest refuses earlier, at startup, with a clear message.</p><p style="margin:0"><b>3)</b> Without any decorator, TypeScript emits no metadata → ${c('getMetadata')} returns ${c('undefined')} → ${c('?? []')} injects nothing → the dependency is ${c('undefined')} at runtime. That is why the decorator matters even with an empty body.</p>`, 'xanh')}`,
  },

  {
    t: 'Check yourself',
    to: true,
    giua: true,
    body: `
<ol>
  <li>When does a decorator run — at class definition, at ${c('new Class()')}, or on every HTTP request?</li>
  <li>Why does an empty ${c('@Injectable()')} still matter, and what happens to a constructor parameter typed as an <b>interface</b>?</li>
  <li>Why does Nest 12 fail with ${c('TS1206')} when ${c('experimentalDecorators')} is ${c('false')}?</li>
</ol>
${box('Answers', `<b>1)</b> Once at <b>class definition</b> (members top-to-bottom, then the class) — never on ${c('new')} or per request. <b>2)</b> Any decorator triggers ${c('tsc')} to emit ${c('design:paramtypes')}; interfaces vanish into ${c('Object')}, so they need a token + ${c('@Inject()')}. <b>3)</b> Standard TC39 decorators do not support parameter decorators (${c('@Body')}, ${c('@Param')}, ${c('@Inject')}) or type metadata.`, 'xanh')}`,
  },

  {
    t: 'Summary',
    to: true,
    giua: true,
    body: `
<ul>
  <li>Decorators run <b>once</b> at class definition; Nest reads their metadata at startup</li>
  <li>${c('emitDecoratorMetadata')} + any decorator ⇒ ${c('tsc')} emits ${c('design:paramtypes')} for DI</li>
  <li>Interfaces become ${c('Object')} — cannot be injected by type (use a token in <b>Lesson 2.2</b>)</li>
  <li>Nest 12 still requires ${c('experimentalDecorators')}; TC39 decorators reject parameter decorators (${c('TS1206')})</li>
  <li>Routes, DI, pipes, and filters all follow <b>“read the labels, then act”</b> — proven by our 62-line router</li>
</ul>
${box('Related &amp; Next', 'See <b>TypeScript 14.4</b> (TC39 decorators) &amp; <b>Node.js 5.2</b> (Express routing). Next: <b>Lesson 1.2</b> &amp; <b>Chapter 2</b> (building a real DI container: singletons, tokens, cycles).', 'lam')}`,
  },
]);
