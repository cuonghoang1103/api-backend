/**
 * nst-01-2 — NestJS · Chapter 1 · Lesson 1.2 "Anatomy of a Nest app: main.ts, NestFactory, AppModule, build and watch".
 * Nguồn: ngu-canh/bai-web.html (output chạy thật Node 22 · Nest 12 · Express 5.3.0 / Fastify · SWC).
 */
import { lamDeck, ts, js, term, bang, two, cot, box, steps, card, icards, iconSvg, hub, layers, flow, vsd, c } from './_nst-chung.mjs';

export const deck = {
  key: 'nst-01-2',
  code: 'NEST 1.2',
  title: 'Anatomy of a Nest app',
  sub: 'main.ts · NestFactory · AppModule · build & watch · SWC · HTTP adapters',
};

/* SVG 1: Everyday analogy — opening a restaurant before unlocking the front door. */
const preOpen = () => {
  const cols = [
    ['STEP 1', 'Check floor plan', 'Which rooms open today?', 'NestFactory', '#336791'],
    ['STEP 2', 'Staff at stations', 'Every chef gets tools', 'InstanceLoader', '#e08a1e'],
    ['STEP 3', 'Post the menu', 'Map dishes to kitchens', 'RouterExplorer', '#b85a2b'],
    ['STEP 4', 'Unlock the door', 'Guests may walk in', 'app.listen()', '#2f7d4f'],
  ];
  const bw = 248, gap = 39;
  let s = `<svg viewBox="0 0 1110 268" width="1110" height="268" font-family="Arial">` +
    `<defs><marker id="poArr" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#b85a2b"/></marker></defs>`;
  cols.forEach(([st, t, d, tag, m], i) => {
    const x = 1 + i * (bw + gap), cx = x + bw / 2;
    s += `<rect x="${x}" y="10" width="${bw}" height="202" rx="14" fill="${m}12" stroke="${m}" stroke-width="2.5"/>`;
    s += `<rect x="${cx - 46}" y="24" width="92" height="28" rx="6" fill="${m}"/>`;
    s += `<text x="${cx}" y="44" text-anchor="middle" font-size="16" font-weight="800" fill="#fff">${st}</text>`;
    s += `<text x="${cx}" y="86" text-anchor="middle" font-size="21" font-weight="800" fill="#262626">${t}</text>`;
    s += `<text x="${cx}" y="116" text-anchor="middle" font-size="16" fill="#555">${d}</text>`;
    s += `<rect x="${x + 20}" y="146" width="${bw - 40}" height="46" rx="9" fill="#fff" stroke="${m}" stroke-width="2"/>`;
    s += `<text x="${cx}" y="175" text-anchor="middle" font-size="17" font-weight="800" fill="${m}" font-family="Menlo,monospace">${tag}</text>`;
    if (i < 3) {
      s += `<line x1="${x + bw + 3}" y1="111" x2="${x + bw + gap - 4}" y2="111" stroke="#b85a2b" stroke-width="3" marker-end="url(#poArr)"/>`;
    }
  });
  s += `<text x="555" y="252" text-anchor="middle" font-size="18" font-weight="700" fill="#404040">No guest enters until all 4 steps finish — real Nest runs this exact sequence in ~10 ms.</text>`;
  return s + '</svg>';
};

/* SVG 2: Module graph — AppModule importing NotesModule vs forgotten manual file. */
const modGraph = () => `<svg viewBox="0 0 530 248" width="530" height="248" font-family="Arial">
  <defs><marker id="mgArr" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#336791"/></marker></defs>
  <rect x="95" y="8" width="340" height="66" rx="12" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <text x="265" y="36" text-anchor="middle" font-size="19" font-weight="800" fill="#245077">AppModule (root)</text>
  <text x="265" y="60" text-anchor="middle" font-size="16" fill="#555">AppController · AppService</text>
  <line x1="210" y1="74" x2="175" y2="116" stroke="#336791" stroke-width="3" marker-end="url(#mgArr)"/>
  <text x="210" y="102" font-size="16" font-weight="700" fill="#336791" font-family="Menlo,monospace">imports: [NotesModule]</text>
  <rect x="8" y="122" width="308" height="78" rx="12" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="162" y="152" text-anchor="middle" font-size="18" font-weight="800" fill="#1f6b40">NotesModule (feature)</text>
  <text x="162" y="180" text-anchor="middle" font-size="16" fill="#555">NotesController · NotesService</text>
  <rect x="336" y="122" width="186" height="78" rx="12" fill="#fdf0ee" stroke="#c0392b" stroke-width="2.5" stroke-dasharray="7 5"/>
  <text x="429" y="152" text-anchor="middle" font-size="18" font-weight="800" fill="#a52a1d">Manual file?</text>
  <text x="429" y="180" text-anchor="middle" font-size="16" fill="#a52a1d">Not in graph!</text>
  <text x="265" y="234" text-anchor="middle" font-size="16" font-weight="700" fill="#404040">CLI auto-runs UPDATE; manual files must be imported.</text>
</svg>`;

/* SVG 4: nest build compilation pipeline (src/*.ts -> dist/*.js, .d.ts, .js.map). */
const buildPipe = () => `<svg viewBox="0 0 1110 210" width="1110" height="210" font-family="Arial">
  <defs><marker id="bpArr" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#b85a2b"/></marker></defs>
  <rect x="8" y="54" width="234" height="102" rx="12" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <text x="125" y="96" text-anchor="middle" font-size="22" font-weight="800" fill="#245077" font-family="Menlo,monospace">src/*.ts</text>
  <text x="125" y="128" text-anchor="middle" font-size="16" fill="#555">TypeScript + decorators</text>
  <line x1="244" y1="105" x2="318" y2="105" stroke="#b85a2b" stroke-width="3" marker-end="url(#bpArr)"/>
  <rect x="324" y="60" width="194" height="90" rx="12" fill="#fff7ef" stroke="#e08a1e" stroke-width="2.5"/>
  <text x="421" y="99" text-anchor="middle" font-size="21" font-weight="800" fill="#b85a2b" font-family="Menlo,monospace">nest build</text>
  <text x="421" y="128" text-anchor="middle" font-size="16" fill="#555">runs tsc compiler</text>
  <path d="M520,86 L596,38" stroke="#b85a2b" stroke-width="3" marker-end="url(#bpArr)"/>
  <path d="M520,105 L596,105" stroke="#b85a2b" stroke-width="3" marker-end="url(#bpArr)"/>
  <path d="M520,124 L596,172" stroke="#b85a2b" stroke-width="3" marker-end="url(#bpArr)"/>
  <rect x="604" y="10" width="498" height="56" rx="10" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="622" y="45" font-size="19" font-weight="800" fill="#1f6b40" font-family="Menlo,monospace">dist/*.js</text>
  <text x="1084" y="44" text-anchor="end" font-size="16" fill="#404040">plain JS — run via node dist/main.js</text>
  <rect x="604" y="77" width="498" height="56" rx="10" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <text x="622" y="112" font-size="19" font-weight="800" fill="#245077" font-family="Menlo,monospace">dist/*.d.ts</text>
  <text x="1084" y="111" text-anchor="end" font-size="16" fill="#404040">type declarations for editors</text>
  <rect x="604" y="144" width="498" height="56" rx="10" fill="#fff7ef" stroke="#e08a1e" stroke-width="2.5"/>
  <text x="622" y="179" font-size="19" font-weight="800" fill="#b85a2b" font-family="Menlo,monospace">dist/*.js.map</text>
  <text x="1084" y="178" text-anchor="end" font-size="16" fill="#404040">source maps for TS stack traces</text>
</svg>`;

/* SVG 5: Watch mode restart cycle (PID 187 -> 199). */
const watchCycle = () => {
  const items = [
    ['1. Save .ts file', 'edit app.service.ts', '#336791'],
    ['2. Incremental tsc', 'recompiles diff only', '#e08a1e'],
    ['3. Kill PID 187', 'RAM state is wiped', '#c0392b'],
    ['4. Boot PID 199', 'fresh Nest startup', '#2f7d4f'],
  ];
  const bw = 248, gap = 39;
  let s = `<svg viewBox="0 0 1110 176" width="1110" height="176" font-family="Arial">` +
    `<defs><marker id="wcArr" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#b85a2b"/></marker></defs>`;
  items.forEach(([t, d, m], i) => {
    const x = 1 + i * (bw + gap), cx = x + bw / 2;
    s += `<rect x="${x}" y="10" width="${bw}" height="106" rx="12" fill="${m}14" stroke="${m}" stroke-width="2.5"/>`;
    s += `<text x="${cx}" y="54" text-anchor="middle" font-size="20" font-weight="800" fill="${m}">${t}</text>`;
    s += `<text x="${cx}" y="86" text-anchor="middle" font-size="17" fill="#555">${d}</text>`;
    if (i < 3) {
      s += `<line x1="${x + bw + 3}" y1="63" x2="${x + bw + gap - 4}" y2="63" stroke="#b85a2b" stroke-width="3" marker-end="url(#wcArr)"/>`;
    }
  });
  s += `<rect x="4" y="132" width="1102" height="38" rx="8" fill="#eef4fa" stroke="#c9dbec" stroke-width="1.5"/>`;
  s += `<text x="555" y="157" text-anchor="middle" font-size="17" font-weight="700" fill="#245077">In-memory arrays reset on every save — that is normal; real data lives in a database from Chapter 6.</text>`;
  return s + '</svg>';
};

/* SVG 6: Real build timing bars (tsc vs swc, measured 3 runs). */
const swcBars = () => `<svg viewBox="0 0 1110 212" width="1110" height="212" font-family="Arial">
  <line x1="255" y1="10" x2="255" y2="176" stroke="#888" stroke-width="2"/>
  <line x1="255" y1="176" x2="1080" y2="176" stroke="#888" stroke-width="2"/>
  <text x="242" y="47" text-anchor="end" font-size="19" font-weight="800" fill="#b85a2b">tsc (3 runs)</text>
  <rect x="257" y="20" width="607" height="40" rx="6" fill="#e08a1e"/>
  <text x="876" y="47" font-size="17" font-weight="700" fill="#404040">1755 / 1778 / 1669 ms</text>
  <text x="242" y="103" text-anchor="end" font-size="19" font-weight="800" fill="#245077">swc + CLI (3 runs)</text>
  <rect x="257" y="76" width="322" height="40" rx="6" fill="#336791"/>
  <text x="592" y="103" font-size="17" font-weight="700" fill="#245077">935 / 1004 / 817 ms (~2x faster)</text>
  <text x="242" y="159" text-anchor="end" font-size="19" font-weight="800" fill="#1f6b40">swc compile only</text>
  <rect x="257" y="132" width="26" height="40" rx="6" fill="#2f7d4f"/>
  <text x="296" y="159" font-size="17" font-weight="700" fill="#1f6b40">69.53 ms (10 files — CLI startup is most of the ~900 ms)</text>
  <g font-size="16" fill="#666" text-anchor="middle">
    <text x="257" y="202">0 ms</text><text x="432" y="202">500 ms</text><text x="607" y="202">1000 ms</text><text x="782" y="202">1500 ms</text>
  </g>
</svg>`;

/* SVG 8: Dissecting UnknownDependenciesException as an English sentence. */
const errAnatomy = () => {
  const parts = [
    ['NotesController (?)', 'The ? marks the constructor', 'slot Nest could not fill', '#c0392b'],
    ['NotesService at index [0]', 'Which dependency class', 'and parameter index failed', '#b85a2b'],
    ['in the NotesModule module', 'Where Nest searched — add to', 'providers or import its module', '#336791'],
  ];
  const bw = 346, gap = 36;
  let s = `<svg viewBox="0 0 1110 156" width="1110" height="156" font-family="Arial">`;
  parts.forEach(([code, l1, l2, m], i) => {
    const x = i * (bw + gap), cx = x + bw / 2;
    s += `<rect x="${x + 2}" y="6" width="${bw - 4}" height="144" rx="12" fill="${m}12" stroke="${m}" stroke-width="2.5"/>`;
    s += `<rect x="${x + 16}" y="20" width="${bw - 32}" height="42" rx="8" fill="#fff" stroke="${m}" stroke-width="2"/>`;
    s += `<text x="${cx}" y="47" text-anchor="middle" font-size="17" font-weight="800" fill="${m}" font-family="Menlo,monospace">${code}</text>`;
    s += `<text x="${cx}" y="96" text-anchor="middle" font-size="18" font-weight="700" fill="#262626">${l1}</text>`;
    s += `<text x="${cx}" y="124" text-anchor="middle" font-size="18" fill="#555">${l2}</text>`;
  });
  return s + '</svg>';
};

/* SVG 9: Staging 404 triage decision tree. */
const triageTree = () => `<svg viewBox="0 0 1110 286" width="1110" height="286" font-family="Arial">
  <defs><marker id="trArr" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#b85a2b"/></marker></defs>
  <rect x="6" y="88" width="274" height="110" rx="12" fill="#fffaf5" stroke="#b85a2b" stroke-width="3"/>
  <text x="143" y="130" text-anchor="middle" font-size="19" font-weight="800" fill="#b85a2b">Search staging log</text>
  <text x="143" y="164" text-anchor="middle" font-size="18" font-weight="700" fill="#245077" font-family="Menlo,monospace">Mapped {/reports</text>
  <path d="M282,122 L352,48" stroke="#b85a2b" stroke-width="3" marker-end="url(#trArr)"/>
  <path d="M282,143 L352,143" stroke="#b85a2b" stroke-width="3" marker-end="url(#trArr)"/>
  <path d="M282,164 L352,238" stroke="#b85a2b" stroke-width="3" marker-end="url(#trArr)"/>
  <rect x="360" y="10" width="294" height="76" rx="10" fill="#fdf0ee" stroke="#c0392b" stroke-width="2.5"/>
  <text x="507" y="42" text-anchor="middle" font-size="19" font-weight="800" fill="#a52a1d">Line is MISSING</text>
  <text x="507" y="68" text-anchor="middle" font-size="16" fill="#555">no RoutesResolver or Mapped</text>
  <rect x="360" y="105" width="294" height="76" rx="10" fill="#fff7ef" stroke="#e08a1e" stroke-width="2.5"/>
  <text x="507" y="137" text-anchor="middle" font-size="19" font-weight="800" fill="#b85a2b">Different path printed</text>
  <text x="507" y="163" text-anchor="middle" font-size="16" fill="#555">e.g. /api/reports/monthly</text>
  <rect x="360" y="200" width="294" height="76" rx="10" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="507" y="232" text-anchor="middle" font-size="19" font-weight="800" fill="#1f6b40">Exact line is PRESENT</text>
  <text x="507" y="258" text-anchor="middle" font-size="16" fill="#555">route is registered in Nest</text>
  <g font-size="18">
    <text x="676" y="40" font-weight="800" fill="#a52a1d">Module not imported</text>
    <text x="676" y="66" font-size="16" fill="#555">a merge dropped a line in app.module.ts</text>
    <text x="676" y="135" font-weight="800" fill="#b85a2b">Global prefix or typo</text>
    <text x="676" y="161" font-size="16" fill="#555">check global prefix or @Controller path</text>
    <text x="676" y="230" font-weight="800" fill="#1f6b40">Look outside Nest</text>
    <text x="676" y="256" font-size="16" fill="#555">check reverse proxy, gateway or deploy</text>
  </g>
</svg>`;

const icModules = iconSvg('<rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="8.5" y="14" width="7" height="7" rx="1.5"/><path d="M6.5 10v2h11v-2M12 12v2"/>', '#336791');
const icBoot = iconSvg('<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>', '#e08a1e');
const icBuild = iconSvg('<path d="M4 7l8-4 8 4-8 4-8-4z"/><path d="M4 12l8 4 8-4"/><path d="M4 17l8 4 8-4"/>', '#2f7d4f');
const icSwc = iconSvg('<path d="M13 2L4 14h7l-1 8 9-12h-7l1-8z"/>', '#b85a2b');
const icAdapter = iconSvg('<path d="M7 7h10v4H7zM10 11v6M14 11v6M6 17h12"/>', '#336791');
const icBug = iconSvg('<circle cx="12" cy="12" r="9"/><path d="M12 8v5M12 16h.01"/>', '#c0392b');

export const slides = lamDeck({ chuong: 'Chapter 1 — Nest under the hood', bai: '1.2' }, [
  {
    cover: true,
    t: 'Anatomy of a Nest app:<br>main.ts, NestFactory &amp; build',
    sub: 'From node dist/main.js to “successfully started” —<br>what Nest does in 10 milliseconds, SWC, adapters &amp; module traps.',
  },

  {
    t: 'What you will get from this lesson',
    body: icards([
      [icModules, 'Module wiring', `How ${c('nest g resource')} connects a feature module into ${c('AppModule')}.`],
      [icBoot, '10 ms boot log', `Read every ${c('NestFactory')}, ${c('InstanceLoader')} and ${c('RouterExplorer')} line.`],
      [icBuild, 'Build &amp; watch', `What ${c('dist/')} holds for production and why ${c('start:dev')} resets RAM.`],
      [icSwc, 'SWC speed &amp; trap', 'Twice as fast overall — and why it never checks TypeScript types.'],
      [icAdapter, 'HTTP adapters', 'Swap Express for Fastify in one line, and see what breaks.'],
      [icBug, 'Two module traps', 'Missing provider (loud exit 1) vs missing controller (silent 404).'],
    ], 3) + box('From Lesson 1.1 to real Nest', 'In 1.1 your mini Nest read decorator metadata and mapped routes. Real Nest runs the same logic in a <b>fixed order</b> and logs every step — learn to read it and startup bugs explain themselves.', 'lam'),
  },

  {
    t: 'Everyday example first: opening a restaurant',
    body: preOpen() +
      two(
        box('Why order matters', 'You cannot serve a dish before staff are at their stations and the menu is posted. Nest refuses to open the HTTP port until <b>every module and dependency</b> is ready.', 'xanh'),
        box('Why Nest prints a log', 'Think of the boot log as the opening checklist. When something goes wrong on staging, the checklist tells you <b>which exact step stopped</b> — or was skipped.', 'lam'),
      ),
  },

  {
    t: 'Step 1 — Generate a resource & wire AppModule',
    body: term(`$ npx nest g resource notes --no-spec
Not prompting, so using the defaults: --type rest, --crud. Pass the flags to choose otherwise.
CREATE src/notes/notes.controller.ts (903 bytes)
CREATE src/notes/notes.module.ts (254 bytes)
CREATE src/notes/notes.service.ts (615 bytes)
CREATE src/notes/dto/create-note.dto.ts (30 bytes)
CREATE src/notes/dto/update-note.dto.ts (172 bytes)
CREATE src/notes/entities/note.entity.ts (21 bytes)
UPDATE src/app.module.ts (321 bytes)`, { sm: true, hl: [9] }) +
      two(
        ts(`import { Module } from '@nestjs/common';
import { AppController } from './app.controller.js';
import { AppService } from './app.service.js';
import { NotesModule } from './notes/notes.module.js';

@Module({
  imports: [NotesModule],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}`, { sm: true, hl: [4, 7] }),
        modGraph(),
      ),
  },

  {
    t: 'Step 2 — main.ts and the startup log',
    body: two(
      ts(`import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module.js';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  await app.listen(process.env.PORT ?? 3000);
}
await bootstrap();`, { sm: true, hl: [5, 6] }),
      cot(
        term(`$ curl -X POST localhost:3000/notes
This action adds a new note
$ curl localhost:3000/notes/7
This action returns a #7 note`, { sm: true }),
        box('Read the +7ms delta', 'Elapsed time since the previous line — a slow 2s DB factory stands out immediately.', 'lam'),
      ),
    ) + term(`$ npm run build && node dist/main.js
[Nest] 67  - 11/23/2026, 9:15:12 PM  LOG [NestFactory] Starting Nest application...
[Nest] 67  - 11/23/2026, 9:15:12 PM  LOG [InstanceLoader] AppModule dependencies initialized +7ms
[Nest] 67  - 11/23/2026, 9:15:12 PM  LOG [InstanceLoader] NotesModule dependencies initialized +0ms
[Nest] 67  - 11/23/2026, 9:15:12 PM  LOG [RoutesResolver] NotesController {/notes}: +0ms
[Nest] 67  - 11/23/2026, 9:15:12 PM  LOG [RouterExplorer] Mapped {/notes, POST} route +1ms
[Nest] 67  - 11/23/2026, 9:15:12 PM  LOG [RouterExplorer] Mapped {/notes/:id, GET} route +0ms
…
[Nest] 67  - 11/23/2026, 9:15:12 PM  LOG [NestApplication] Nest application successfully started +1ms`, { sm: true, hl: [2, 3, 6, 9] }),
  },

  {
    t: 'Decoding the startup log, phase by phase',
    body: flow([
      { t: '1. NestFactory', s: 'build module graph', mau: '#336791' },
      { t: '2. InstanceLoader', s: 'instantiate DI tree', mau: '#e08a1e' },
      { t: '3. RouterExplorer', s: 'mount HTTP routes', mau: '#b85a2b' },
      { t: '4. NestApplication', s: 'open port &amp; listen', mau: '#2f7d4f' },
    ], { h: 122, fs: 21 }) +
      bang(['Log line', 'What just happened'], [
        [c('[NestFactory] Starting'), `${c('NestFactory.create(AppModule)')} walks ${c('imports')} recursively to build the <b>module graph</b>.`],
        [c('[InstanceLoader] … initialized'), `Providers and controllers are instantiated via ${c('design:paramtypes')} (1.1). Missing dependency stops startup here.`],
        [c('[RoutesResolver] NotesController {/notes}'), `Reads the controller’s ${c("@Controller('notes')")} path prefix.`],
        [c('[RouterExplorer] Mapped {/notes/:id, GET}'), `Each ${c('@Get/@Post…')} becomes a route on the HTTP adapter. Printed order = matching order.`],
        [c('[NestApplication] successfully started'), `${c('app.listen()')} opened the port. Before this line, no HTTP request can arrive.`],
      ], { crit: true, co: 18 }),
  },

  {
    t: 'Step 3 — What nest build really produces',
    body: term(`$ ls dist dist/notes
dist:
app.controller.d.ts    app.controller.js    app.controller.js.map
app.module.d.ts        app.module.js        app.module.js.map
app.service.d.ts       app.service.js       app.service.js.map
main.d.ts              main.js              main.js.map
dist/notes:
dto  entities
notes.controller.d.ts  notes.controller.js  notes.controller.js.map
notes.module.d.ts      notes.module.js      notes.module.js.map`, { sm: true, hl: [3, 6] }) + buildPipe(),
  },

  {
    t: 'Inside dist/app.controller.js: plain JS + metadata',
    body: two(
      cot(
        js(`// dist/app.controller.js (helpers omitted)
let AppController = class AppController {
  constructor(appService) { this.appService = appService; }
  getHello() { return this.appService.getHello(); }
};
__decorate([
  Get(),
  __metadata("design:paramtypes", []),
], AppController.prototype, "getHello", null);
AppController = __decorate([
  Controller(),
  __metadata("design:paramtypes", [AppService])
], AppController);
export { AppController };`, { sm: true, hl: [6, 10, 12] }),
        box('No compile-time magic', `At startup, ${c('InstanceLoader')} reads ${c('design:paramtypes')} to inject ${c('AppService')}.`, 'lam'),
      ),
      cot(
        card('Same tsc output as Lesson 1.1', `Each decorator compiles to ${c('__decorate(...)')} plus ${c('__metadata(...)')} with ${c('AppService')}.`),
        card('Why .d.ts and .js.map exist', `${c('.d.ts')} carries type info for editors; ${c('.js.map')} maps runtime stack traces back to TS lines.`),
        box('In production: start:prod', `Production runs ${c('node dist/main.js')} directly — <b>no TypeScript compiler, no Nest CLI</b>.`, 'xanh'),
      ),
      'r64',
    ),
  },

  {
    t: 'Step 4 — Watch mode (start:dev) restarts the process',
    body: term(`$ npm run start:dev
[9:15:37 PM] Starting compilation in watch mode...
[9:15:38 PM] Found 0 errors. Watching for file changes.
[Nest] 187  - 11/23/2026, 9:15:38 PM  LOG [NestApplication] Nest application successfully started +1ms
$ curl localhost:3000
Hello World!
# edit app.service.ts: 'Hello World!' -> 'Xin chào Nest!', save file
[9:15:43 PM] File change detected. Starting incremental compilation...
[9:15:43 PM] Found 0 errors. Watching for file changes.
[Nest] 199  - 11/23/2026, 9:15:43 PM  LOG [NestFactory] Starting Nest application...
$ curl localhost:3000
Xin chào Nest!`, { sm: true, hl: [4, 10] }) + watchCycle(),
  },

  {
    t: 'Step 5 — SWC: twice as fast overall',
    body: term(`$ npm i -D @swc/cli @swc/core
$ npx nest build -b swc
>  SWC  Running...
Successfully compiled: 10 files with swc (69.53ms)
# full command (incl. CLI startup), 3 runs: tsc 1755/1778/1669 ms · swc 935/1004/817 ms`, { sm: true, hl: [4] }) +
      swcBars() +
      box('What is SWC?', 'A compiler written in <b>Rust</b> that compiles files in ~70 ms instead of most of tsc’s ~1.7 s. Tempting — until you introduce a TypeScript type error…', 'lam'),
  },

  {
    t: 'The SWC trap: it strips types, never checks them',
    body: term(`# deliberate type error in app.controller.ts:   const x: number = "chuoi";
$ npx nest build; echo "exit=$?"
src/app.controller.ts:10:11 - error TS2322: Type 'string' is not assignable to type 'number'.
 Error  Found 1 compilation error(s).
exit=1
$ npx nest build -b swc; echo "exit=$?"
Successfully compiled: 10 files with swc (101.54ms)
exit=0
$ npx nest build -b swc --type-check; echo "exit=$?"
src/app.controller.ts:10:11 - error TS2322: Type 'string' is not assignable to type 'number'.
exit=1`, { sm: true, hl: [5, 8, 11] }) +
      vsd(
        `<p style="margin:0;font-size:20px"><b>Using ${c('-b swc')} alone in CI</b></p><p style="margin:6px 0 0;font-size:19px">SWC only strips type annotations. A broken type compiles in 101 ms and returns <b>exit=0</b> — CI turns green on buggy code.</p>`,
        `<p style="margin:0;font-size:20px"><b>Fast locally, checked in CI</b></p><p style="margin:6px 0 0;font-size:19px">Use ${c('-b swc')} for local ${c('start:dev')} (your IDE flags errors). In CI, pass ${c('--type-check')} or run ${c('npx tsc --noEmit')} (Ch 11).</p>`,
      ),
  },

  {
    t: 'Step 6 — Express or Fastify underneath',
    body: layers([
      { t: 'Your Nest App', s: '@Controller · @Get · @Param', mau: '#336791', ben: 'portable business code' },
      { t: 'HTTP Adapter Layer', s: 'NestFactory.create(...)', mau: '#e08a1e', ben: 'translates HTTP ↔ Nest' },
      { t: 'HTTP Server Engine', s: 'Express 5.3.0  or  Fastify', mau: '#2f7d4f', ben: 'actually speaks HTTP' },
    ], { bh: 64, gap: 24, fs: 22, mui: ['delegates HTTP', 'binds routes'] }) +
      two(
        ts(`// Default: Express 5.3.0 underneath
const app = await NestFactory.create(AppModule);`, { sm: true }),
        ts(`// 1-line switch to FastifyAdapter
const app = await NestFactory
  .create<NestFastifyApplication>(
    AppModule, new FastifyAdapter(),
  );`, { sm: true, hl: [2, 3, 4] }),
      ) +
      box('One line changes more than speed', 'Nest does not handle HTTP itself; an <b>HTTP adapter</b> does. Next slide shows what survives the switch — and what breaks.', 'lam'),
  },

  {
    t: 'Switching to Fastify: what survives vs what breaks',
    body: bang(['Test case', 'Express 5.3.0 (default)', 'FastifyAdapter'], [
      ['Headers', `${c('X-Powered-By: Express')}, ${c('ETag')}, ${c('Set-Cookie')}`, `Lowercase headers, ${c('Keep-Alive: timeout=72')}, no ${c('X-Powered-By')}`],
      [`${c('GET /demo/users/42')} (${c('@Param')})`, `200 OK — ${c('{"id":"42","kieu":"string"}')}`, `<span class="xanh">Unchanged</span> — ${c('{"id":"42","kieu":"string"}')}`],
      [`${c('GET /demo/res-passthrough')} (${c('res.cookie')})`, `200 OK — ${c('{"van":"Nest gửi giúp"}')}`, `<span class="do">500 Internal server error</span>`],
    ], { crit: true, co: 18, hl: [2] }) +
      term(`# Running with FastifyAdapter:
$ curl localhost:3000/demo/res-passthrough   # handler calls Express res.cookie(...)
{"statusCode":500,"message":"Internal server error"}
# server log:
ERROR [ExceptionsHandler] TypeError: res.cookie is not a function
    at DemoController.resPass (file:///app/c1/app/dist/demo.controller.js:55:13)`, { sm: true, hl: [3, 5] }) +
      box('Portability rule', `Everything written with Nest decorators (${c('@Param')}, ${c('@Body')}, return values) survived unchanged. Lesson 1.3 shows when touching ${c('res')} is still worth it; 11.4 measures speed.`, 'xanh'),
  },

  {
    t: 'Step 7 — Mistake A: missing provider (loud failure)',
    body: term(`$ node dist/main.js    # NotesModule: providers: []  (forgot NotesService)
[Nest] 117  - 11/23/2026, 9:15:33 PM  LOG [NestFactory] Starting Nest application...
ERROR [ExceptionHandler] UnknownDependenciesException [Error]:
  Nest can't resolve dependencies of the NotesController (?).
  Please make sure that the argument NotesService at index [0]
  is available in the NotesModule module.
$ echo $?
1`, { sm: true, hl: [3, 4, 5, 6, 8] }) +
      errAnatomy() +
      box('Failing loudly is a feature', 'Exit code <b>1</b> stops a broken deploy immediately instead of serving runtime 500s. This is the #1 Nest error — Chapter 2 covers exports, circular imports &amp; interface tokens.', 'xanh'),
  },

  {
    t: 'Mistake B: missing controller (silent 404) & logger',
    body: term(`$ node dist/main.js    # NotesModule: controllers: []  (forgot NotesController)
…  (no "NotesController {/notes}" line in startup log — and NO error)
$ curl localhost:3000/notes
{"message":"Cannot GET /notes","error":"Not Found","statusCode":404}`, { sm: true, hl: [2, 4] }) +
      bang(['Aspect', 'Mistake A — Missing provider', 'Mistake B — Missing controller / import'], [
        ['Startup', '<span class="do">Crashes with UnknownDependenciesException</span>', '<span class="xanh">Starts cleanly</span> — completely silent'],
        ['Exit code', `${c('1')} (deploy fails loudly)`, `${c('0')} (app runs, route returns <b>404</b>)`],
        ['First check', 'Read the 3-part error sentence', `Search boot log for ${c('Mapped')} / ${c('RoutesResolver')}`],
      ], { crit: true, co: 18 }) +
      box('Watch out for the logger option', `${c("NestFactory.create(AppModule, { logger: ['error', 'warn'] })")} silences all ${c('LOG')} lines — hiding the route map too. Teams often mute ${c('LOG')} in prod; keep it on in dev.`, 'do2'),
  },

  {
    t: 'At work: debugging a staging 404 in 2 minutes',
    body: box('Your first ticket on an outsourcing project', `“The new endpoint ${c('/reports/monthly')} returns <b>404 on staging</b>, works on my machine.”`, 'do2') +
      triageTree() +
      box('Senior habit', `Ask for the staging startup log and search ${c('Mapped {/reports')} <b>before</b> opening any controller file. It takes two minutes and is the first thing a senior will ask you anyway.`, 'xanh'),
  },

  {
    t: 'Practice (20 min): break & fix a rooms resource',
    giua: true,
    body: steps([
      `Run ${c('nest g resource rooms')}. Before starting, predict every ${c('Mapped')} line; then start and compare.`,
      `Remove ${c('RoomsService')} from ${c('providers')}; read the error aloud as a sentence. Put it back.`,
      `Remove ${c('RoomsModule')} from ${c('AppModule.imports')}. Check what the log shows and what ${c('curl /rooms')} returns.`,
      `Add a type error and build with ${c('-b swc')}, then ${c('--type-check')}. Write your CI choice and reason in ${c('README')}.`,
    ]) +
      box('Answer for step 3', `No ${c('[InstanceLoader] RoomsModule')} line, no ${c('RoomsController {/rooms}')}, no error. ${c('curl /rooms')} returns ${c('{"message":"Cannot GET /rooms","error":"Not Found","statusCode":404}')}. An unimported module is still compiled to ${c('dist/')} but never enters the module graph.`, 'xanh') +
      box('CI guideline for step 4', `Use ${c('-b swc')} for fast local ${c('start:dev')} (your IDE checks types); in CI always add ${c('--type-check')} or run <span style="white-space:nowrap">${c('npx tsc --noEmit')}</span> as a separate step.`, 'lam'),
  },

  {
    t: 'Key terms at a glance',
    giua: true,
    body: hub(['NestJS', 'Anatomy'], [
      { t: 'NestFactory', s: 'scans, wires &amp; mounts app', mau: '#336791' },
      { t: 'module graph', s: 'modules reached via imports', mau: '#e08a1e' },
      { t: 'feature module', s: 'controller + service group', mau: '#2f7d4f' },
      { t: 'HTTP adapter', s: 'Express or Fastify engine', mau: '#b85a2b' },
      { t: 'SWC', s: 'fast Rust TS stripper', mau: '#7c3aed' },
    ], { w: 1110, h: 468, bw: 295, bh: 82, fs: 20 }),
  },

  {
    t: 'Check yourself',
    to: true,
    giua: true,
    body: `<ol>
<li>Why did the PID change from <b>187 → 199</b> in ${c('start:dev')}, and what happens to an in-memory array?</li>
<li>Why is ${c('npx nest build -b swc')} unsafe as the only build step in CI?</li>
<li>A new route returns <b>404</b> with zero startup errors — what do you search in the boot log first?</li>
</ol>` +
      box('Answers', `1) ${c('start:dev')} restarts the Node process after incremental compilation, so all in-memory data is wiped. 2) SWC strips types without checking them, exiting <b>0</b> on type errors — add ${c('--type-check')} or ${c('tsc --noEmit')}. 3) Search for ${c('Mapped')} (or ${c('RoutesResolver')}) to see if the module/controller ever entered the graph.`, 'xanh'),
  },

  {
    t: 'Summary',
    giua: true,
    body: `<ul>
<li>Startup order: <b>scan modules → instantiate DI → map routes → listen</b>; the log prints every step and ${c('+ms')} delta</li>
<li>${c('dist/')} is plain JS with ${c('__decorate')}/${c('__metadata')}; production runs <span style="white-space:nowrap">${c('node dist/main.js')}</span></li>
<li>${c('start:dev')} restarts the Node process on save — new PID, so in-memory arrays reset</li>
<li>Missing provider ⇒ <b>loud exit 1</b>; missing controller or import ⇒ <b>silent 404</b> (check ${c('Mapped')} lines)</li>
<li><b>SWC</b> is ~2× faster overall but skips type checking; CI needs ${c('--type-check')} or <span style="white-space:nowrap">${c('tsc --noEmit')}</span></li>
<li>Code inside Nest decorators survives switching to <b>Fastify</b>; direct Express ${c('res')} calls do not</li>
</ul>` +
      two(
        box('Next lesson', `<b>1.3 — Controllers, routing &amp; HTTP handling</b>: decorators, parameters, and when touching ${c('res')} directly is still worth it.`, 'lam'),
        box('Related background', `<b>Node.js 5.1 — From http to Express</b>: what Express does underneath — Nest runs on it by default.`, 'xanh'),
      ),
  },
]);
