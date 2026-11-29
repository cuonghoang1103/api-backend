/**
 * nst-00-1 — NestJS · Section 0 · Lesson 0.1 "Lab setup: Node 22, Nest CLI 12, ESM vs CommonJS, first run and first test"
 * Source: ngu-canh/bai-web.html. Every command output and version number comes verbatim from the lesson's real runs.
 */
import { lamDeck, ts, sql, term, bang, two, cot, box, steps, icards, iconSvg, kw, vsd, c } from './_nst-chung.mjs';

export const deck = {
  key: 'nst-00-1',
  code: 'NEST 0.1',
  title: 'Lab setup: Node 22, Nest CLI 12 & ESM',
  sub: 'Node 22 · npm 11 · ESM vs CommonJS · first run, first test & Docker PostgreSQL',
};

/* SVG #1 — Everyday analogy: prepping a workshop before building. */
const workbench = () => `<svg viewBox="0 0 1110 275" width="1110" height="275" font-family="Arial">
  <defs><marker id="wbA" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#b85a2b"/></marker></defs>
  <rect x="10" y="12" width="330" height="218" rx="14" fill="#eef4fa" stroke="#336791" stroke-width="3"/>
  <text x="175" y="48" text-anchor="middle" font-size="21" font-weight="800" fill="#245077">1. Right power supply</text>
  <text x="175" y="82" text-anchor="middle" font-size="17" fill="#555">Check voltage before plugging in</text>
  <rect x="35" y="108" width="280" height="44" rx="9" fill="#fff" stroke="#336791" stroke-width="2"/>
  <text x="175" y="136" text-anchor="middle" font-size="17" font-weight="700" fill="#245077">Node 22.12+ &amp; npm 11</text>
  <text x="175" y="182" text-anchor="middle" font-size="16" fill="#555">Wrong Node or buggy npm 10.9</text>
  <text x="175" y="206" text-anchor="middle" font-size="16" fill="#555">breaks before code even starts</text>

  <line x1="344" y1="120" x2="384" y2="120" stroke="#b85a2b" stroke-width="3.5" marker-end="url(#wbA)"/>

  <rect x="390" y="12" width="330" height="218" rx="14" fill="#fff7ef" stroke="#e08a1e" stroke-width="3"/>
  <text x="555" y="48" text-anchor="middle" font-size="21" font-weight="800" fill="#b85a2b">2. Matching plugs</text>
  <text x="555" y="82" text-anchor="middle" font-size="17" fill="#555">Pick one socket standard</text>
  <rect x="415" y="108" width="280" height="44" rx="9" fill="#fff" stroke="#e08a1e" stroke-width="2"/>
  <text x="555" y="136" text-anchor="middle" font-size="17" font-weight="700" fill="#b85a2b">ESM + Vitest (Nest 12)</text>
  <text x="555" y="182" text-anchor="middle" font-size="16" fill="#555">Nest 12 ships ESM packages —</text>
  <text x="555" y="206" text-anchor="middle" font-size="16" fill="#555">CJS + Jest clashes on Node 22</text>

  <line x1="724" y1="120" x2="764" y2="120" stroke="#b85a2b" stroke-width="3.5" marker-end="url(#wbA)"/>

  <rect x="770" y="12" width="330" height="218" rx="14" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="3"/>
  <text x="935" y="48" text-anchor="middle" font-size="21" font-weight="800" fill="#1f6b40">3. Test &amp; lock the door</text>
  <text x="935" y="82" text-anchor="middle" font-size="17" fill="#555">Verify every switch once</text>
  <rect x="795" y="108" width="280" height="44" rx="9" fill="#fff" stroke="#2f7d4f" stroke-width="2"/>
  <text x="935" y="136" text-anchor="middle" font-size="17" font-weight="700" fill="#1f6b40">curl, tests &amp; 127.0.0.1 DB</text>
  <text x="935" y="182" text-anchor="middle" font-size="16" fill="#555">Prove HTTP, unit + e2e tests,</text>
  <text x="935" y="206" text-anchor="middle" font-size="16" fill="#555">and a local-only PostgreSQL</text>

  <text x="555" y="264" text-anchor="middle" font-size="19" font-weight="700" fill="#404040">Set up the lab once, prove every piece works — then focus 100% on NestJS.</text>
</svg>`;

/* SVG #2 — Node.js version support bar for Nest 12. */
const nodeSupport = () => `<svg viewBox="0 0 1110 150" width="1110" height="150" font-family="Arial">
  <text x="10" y="26" font-size="19" font-weight="800" fill="#404040">NestJS 12 Node.js compatibility</text>
  <rect x="10" y="40" width="230" height="96" rx="10" fill="#fdf0ee" stroke="#c0392b" stroke-width="2.5"/>
  <text x="125" y="78" text-anchor="middle" font-size="22" font-weight="800" fill="#a52a1d">&lt; 20.19</text>
  <text x="125" y="110" text-anchor="middle" font-size="17" fill="#a52a1d">✗ Refused</text>

  <rect x="255" y="40" width="240" height="96" rx="10" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <text x="375" y="78" text-anchor="middle" font-size="22" font-weight="800" fill="#245077">20.19+ LTS</text>
  <text x="375" y="110" text-anchor="middle" font-size="17" fill="#245077">✓ Supported</text>

  <rect x="510" y="40" width="200" height="96" rx="10" fill="#fdf0ee" stroke="#c0392b" stroke-width="2.5"/>
  <text x="610" y="78" text-anchor="middle" font-size="22" font-weight="800" fill="#a52a1d">21.x</text>
  <text x="610" y="110" text-anchor="middle" font-size="17" fill="#a52a1d">✗ Refused</text>

  <rect x="725" y="40" width="375" height="96" rx="10" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="3.5"/>
  <text x="912" y="78" text-anchor="middle" font-size="22" font-weight="800" fill="#1f6b40">22.12+ LTS ★</text>
  <text x="912" y="110" text-anchor="middle" font-size="17" fill="#1f6b40">✓ Course baseline (v22.22.2)</text>
</svg>`;

/* SVG #3 — ESM vs CommonJS side-by-side comparison. */
const esmVsCjs = () => `<svg viewBox="0 0 1110 198" width="1110" height="198" font-family="Arial">
  <rect x="10" y="6" width="525" height="186" rx="12" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="3"/>
  <text x="272" y="38" text-anchor="middle" font-size="20" font-weight="800" fill="#1f6b40">ESM (ECMAScript Modules) — Nest 12</text>
  <rect x="28" y="54" width="489" height="44" rx="8" fill="#1e1e1e"/>
  <text x="272" y="82" text-anchor="middle" font-size="16" font-family="Menlo,monospace" fill="#d4d4d4">import { AppModule } from './app.module.js';</text>
  <text x="34" y="130" font-size="17" fill="#333">• Standard JS — all <tspan font-family="Menlo,monospace" font-size="16">@nestjs/*</tspan> 12 ship as ESM</text>
  <text x="34" y="160" font-size="17" fill="#333">• Relative imports keep <tspan font-family="Menlo,monospace" font-weight="700" fill="#1f6b40">.js</tspan> even inside <tspan font-family="Menlo,monospace">.ts</tspan> files</text>

  <rect x="575" y="6" width="525" height="186" rx="12" fill="#eef4fa" stroke="#336791" stroke-width="3"/>
  <text x="837" y="38" text-anchor="middle" font-size="20" font-weight="800" fill="#245077">CommonJS — older Node &amp; Nest 10/11</text>
  <rect x="593" y="54" width="489" height="44" rx="8" fill="#1e1e1e"/>
  <text x="837" y="82" text-anchor="middle" font-size="16" font-family="Menlo,monospace" fill="#d4d4d4">const { AppModule } = require('./app.module');</text>
  <text x="599" y="130" font-size="17" fill="#333">• Node's legacy <tspan font-family="Menlo,monospace" font-size="16">require</tspan>/<tspan font-family="Menlo,monospace" font-size="16">module.exports</tspan> system</text>
  <text x="599" y="160" font-size="17" fill="#333">• Most Nest 10/11 apps in companies use CJS + Jest</text>
</svg>`;

/* SVG #4 — Generated Nest 12 ESM project map (every file accounted for). */
const projectMap = () => `<svg viewBox="0 0 1110 410" width="1110" height="410" font-family="Arial">
  <rect x="445" y="4" width="220" height="42" rx="10" fill="#e08a1e"/>
  <text x="555" y="32" text-anchor="middle" font-size="22" font-weight="800" font-family="Menlo,monospace" fill="#fff">nst-esm/</text>
  <path d="M555,46 L555,74 M185,60 L925,60 M185,60 L185,74 M925,60 L925,74" stroke="#b85a2b" stroke-width="2.5" fill="none"/>

  <rect x="10" y="74" width="350" height="330" rx="12" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <rect x="10" y="74" width="350" height="42" rx="12" fill="#336791"/>
  <text x="185" y="102" text-anchor="middle" font-size="19" font-weight="800" fill="#fff">Config &amp; tooling</text>
  <g font-size="16">
    <text x="24" y="142" font-family="Menlo,monospace" font-weight="700" fill="#245077">AGENTS.md</text>
    <text x="24" y="162" fill="#555">AI assistant notes (new in Nest 12)</text>
    <text x="24" y="190" font-family="Menlo,monospace" font-weight="700" fill="#245077">nest-cli.json</text>
    <text x="24" y="210" fill="#555">source root, delete dist before build</text>
    <text x="24" y="238" font-family="Menlo,monospace" font-weight="700" fill="#245077">package.json</text>
    <text x="24" y="258" fill="#555">start, start:dev, build, test, e2e, lint</text>
    <text x="24" y="286" font-family="Menlo,monospace" font-weight="700" fill="#245077">tsconfig.json / .build.json</text>
    <text x="24" y="306" fill="#555">nodenext, decorators; build skips tests</text>
    <text x="24" y="338" font-family="Menlo,monospace" font-weight="700" fill="#245077">.oxlintrc.json · .prettierrc</text>
    <text x="24" y="358" fill="#555">linter and code formatter config</text>
  </g>

  <rect x="375" y="74" width="360" height="330" rx="12" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <rect x="375" y="74" width="360" height="42" rx="12" fill="#2f7d4f"/>
  <text x="555" y="102" text-anchor="middle" font-size="19" font-weight="800" fill="#fff">App source — src/</text>
  <g font-size="16">
    <text x="391" y="144" font-family="Menlo,monospace" font-weight="700" fill="#1f6b40">src/main.ts</text>
    <text x="391" y="164" fill="#555">entry: NestFactory.create + listen</text>
    <text x="391" y="198" font-family="Menlo,monospace" font-weight="700" fill="#1f6b40">src/app.module.ts</text>
    <text x="391" y="218" fill="#555">root module: controllers &amp; providers</text>
    <text x="391" y="252" font-family="Menlo,monospace" font-weight="700" fill="#1f6b40">src/app.controller.ts</text>
    <text x="391" y="272" fill="#555">maps GET / to AppService</text>
    <text x="391" y="306" font-family="Menlo,monospace" font-weight="700" fill="#1f6b40">src/app.service.ts</text>
    <text x="391" y="326" fill="#555">returns 'Hello World!'</text>
    <text x="391" y="360" font-family="Menlo,monospace" font-weight="700" fill="#1f6b40">src/app.controller.spec.ts</text>
    <text x="391" y="380" fill="#555">unit test for AppController</text>
  </g>

  <rect x="750" y="74" width="350" height="330" rx="12" fill="#fff7ef" stroke="#e08a1e" stroke-width="2.5"/>
  <rect x="750" y="74" width="350" height="42" rx="12" fill="#e08a1e"/>
  <text x="925" y="102" text-anchor="middle" font-size="19" font-weight="800" fill="#fff">Vitest &amp; test/</text>
  <g font-size="16">
    <text x="766" y="150" font-family="Menlo,monospace" font-weight="700" fill="#b85a2b">vitest.config.ts</text>
    <text x="766" y="172" fill="#555">unit tests: **/*.spec.ts</text>
    <text x="766" y="220" font-family="Menlo,monospace" font-weight="700" fill="#b85a2b">vitest.config.e2e.ts</text>
    <text x="766" y="242" fill="#555">e2e tests: **/*.e2e-spec.ts</text>
    <text x="766" y="290" font-family="Menlo,monospace" font-weight="700" fill="#b85a2b">test/app.e2e-spec.ts</text>
    <text x="766" y="312" fill="#555">boots full app in memory</text>
    <text x="766" y="334" fill="#555">and tests GET / over HTTP</text>
  </g>
</svg>`;

/* SVG #5 — How NestJS boots from main.ts to open HTTP port. */
const bootFlow = () => {
  const cols = [
    { n: '1. Entry', t: 'main.ts', s: 'NestFactory.create()', tag: '[NestFactory]', m: '#336791' },
    { n: '2. Root module', t: 'AppModule', s: 'walks module tree', tag: '[InstanceLoader]', m: '#e08a1e' },
    { n: '3. Providers', t: 'AppService', s: 'instances created', tag: 'deps initialized', m: '#2f7d4f' },
    { n: '4. Routes', t: 'AppController', s: 'maps GET /', tag: '[RouterExplorer]', m: '#b85a2b' },
    { n: '5. Listen', t: 'PORT ?? 3000', s: 'opens HTTP port', tag: '[NestApplication]', m: '#2f7d4f' },
  ];
  const bw = 194, gap = 34;
  let s = `<svg viewBox="0 0 1110 245" width="1110" height="245" font-family="Arial">` +
    `<defs><marker id="bfA" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#b85a2b"/></marker></defs>`;
  cols.forEach((it, i) => {
    const x = 2 + i * (bw + gap), cx = x + bw / 2;
    s += `<rect x="${x}" y="12" width="${bw}" height="136" rx="12" fill="${it.m}14" stroke="${it.m}" stroke-width="2.5"/>`;
    s += `<text x="${cx}" y="42" text-anchor="middle" font-size="18" font-weight="800" fill="${it.m}">${it.n}</text>`;
    s += `<text x="${cx}" y="80" text-anchor="middle" font-size="17" font-weight="700" font-family="Menlo,monospace" fill="#262626">${it.t}</text>`;
    s += `<text x="${cx}" y="114" text-anchor="middle" font-size="16" fill="#555">${it.s}</text>`;
    s += `<line x1="${cx}" y1="148" x2="${cx}" y2="180" stroke="#999" stroke-width="2" stroke-dasharray="4 3"/>`;
    s += `<rect x="${x + 4}" y="182" width="${bw - 8}" height="34" rx="7" fill="#0f1720"/>`;
    s += `<text x="${cx}" y="204" text-anchor="middle" font-size="16" font-family="Menlo,monospace" fill="#7ee787">${it.tag}</text>`;
    if (i < cols.length - 1) {
      s += `<line x1="${x + bw + 3}" y1="80" x2="${x + bw + gap - 4}" y2="80" stroke="#b85a2b" stroke-width="3" marker-end="url(#bfA)"/>`;
    }
  });
  s += `<text x="555" y="238" text-anchor="middle" font-size="17" fill="#555">Watch these startup log markers appear in order when you run <tspan font-family="Menlo,monospace" fill="#262626">npm run start</tspan>.</text></svg>`;
  return s;
};

/* SVG #6 — Unit test vs E2E test scope. */
const unitVsE2e = () => `<svg viewBox="0 0 1110 165" width="1110" height="165" font-family="Arial">
  <defs><marker id="uvA" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#336791"/></marker>
  <marker id="uvB" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#2f7d4f"/></marker></defs>
  <rect x="10" y="6" width="530" height="152" rx="12" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <text x="275" y="34" text-anchor="middle" font-size="19" font-weight="800" fill="#245077">Unit test — **/*.spec.ts (444ms)</text>
  <rect x="34" y="54" width="110" height="44" rx="8" fill="#fff" stroke="#336791" stroke-width="2"/>
  <text x="89" y="82" text-anchor="middle" font-size="17" font-weight="700" fill="#245077">Vitest</text>
  <line x1="146" y1="76" x2="196" y2="76" stroke="#336791" stroke-width="2.5" marker-end="url(#uvA)"/>
  <rect x="202" y="54" width="154" height="44" rx="8" fill="#fff" stroke="#336791" stroke-width="2"/>
  <text x="279" y="82" text-anchor="middle" font-size="16" font-family="Menlo,monospace" fill="#262626">AppController</text>
  <line x1="358" y1="76" x2="404" y2="76" stroke="#336791" stroke-width="2.5" marker-end="url(#uvA)"/>
  <rect x="410" y="54" width="112" height="44" rx="8" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2"/>
  <text x="466" y="82" text-anchor="middle" font-size="16" font-weight="700" fill="#1f6b40">string ✓</text>
  <text x="275" y="138" text-anchor="middle" font-size="16" fill="#555">Calls the class directly — no HTTP layer</text>

  <rect x="570" y="6" width="530" height="152" rx="12" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="835" y="34" text-anchor="middle" font-size="19" font-weight="800" fill="#1f6b40">E2E test — **/*.e2e-spec.ts (570ms)</text>
  <rect x="590" y="56" width="102" height="44" rx="8" fill="#fff" stroke="#2f7d4f" stroke-width="2"/>
  <text x="641" y="84" text-anchor="middle" font-size="17" font-weight="700" fill="#1f6b40">Vitest</text>
  <line x1="694" y1="78" x2="770" y2="78" stroke="#2f7d4f" stroke-width="2.5" marker-end="url(#uvB)"/>
  <text x="729" y="65" text-anchor="middle" font-size="16" font-family="Menlo,monospace" fill="#1f6b40">GET /</text>
  <rect x="776" y="56" width="164" height="44" rx="8" fill="#fff" stroke="#2f7d4f" stroke-width="2"/>
  <text x="858" y="84" text-anchor="middle" font-size="16" font-weight="700" fill="#262626">Full Nest App</text>
  <line x1="942" y1="78" x2="986" y2="78" stroke="#2f7d4f" stroke-width="2.5" marker-end="url(#uvB)"/>
  <rect x="992" y="56" width="90" height="44" rx="8" fill="#2f7d4f"/>
  <text x="1037" y="84" text-anchor="middle" font-size="16" font-weight="700" fill="#fff">200 OK</text>
  <text x="835" y="138" text-anchor="middle" font-size="16" fill="#555">Starts the whole app in memory and calls it over HTTP</text>
</svg>`;

/* SVG #7 — Security lens: 127.0.0.1 vs 0.0.0.0 Docker port publishing. */
const dockerBind = () => `<svg viewBox="0 0 1110 185" width="1110" height="185" font-family="Arial">
  <defs><marker id="dkG" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#2f7d4f"/></marker>
  <marker id="dkR" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#c0392b"/></marker></defs>
  <rect x="10" y="6" width="530" height="172" rx="12" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="275" y="34" text-anchor="middle" font-size="19" font-weight="800" fill="#1f6b40">✓ Local only: -p 127.0.0.1:5432:5432</text>
  <rect x="30" y="52" width="132" height="44" rx="8" fill="#fff" stroke="#2f7d4f" stroke-width="2"/>
  <text x="96" y="80" text-anchor="middle" font-size="16" font-weight="700" fill="#1f6b40">Your Nest app</text>
  <line x1="164" y1="74" x2="210" y2="74" stroke="#2f7d4f" stroke-width="2.5" marker-end="url(#dkG)"/>
  <rect x="216" y="52" width="154" height="44" rx="8" fill="#fff" stroke="#2f7d4f" stroke-width="2"/>
  <text x="293" y="80" text-anchor="middle" font-size="16" font-family="Menlo,monospace" fill="#262626">127.0.0.1:5432</text>
  <line x1="372" y1="74" x2="412" y2="74" stroke="#2f7d4f" stroke-width="2.5" marker-end="url(#dkG)"/>
  <rect x="418" y="52" width="104" height="44" rx="8" fill="#2f7d4f"/>
  <text x="470" y="80" text-anchor="middle" font-size="16" font-weight="700" fill="#fff">nest-pg</text>
  <text x="275" y="132" text-anchor="middle" font-size="16" font-weight="700" fill="#1f6b40">Internet scanners ──✗ cannot reach loopback</text>
  <text x="275" y="158" text-anchor="middle" font-size="16" fill="#555">Only processes on your machine can connect</text>

  <rect x="570" y="6" width="530" height="172" rx="12" fill="#fdf0ee" stroke="#c0392b" stroke-width="2.5"/>
  <text x="835" y="34" text-anchor="middle" font-size="19" font-weight="800" fill="#a52a1d">✗ All interfaces: -p 5432:5432</text>
  <rect x="590" y="52" width="142" height="44" rx="8" fill="#fff" stroke="#c0392b" stroke-width="2"/>
  <text x="661" y="80" text-anchor="middle" font-size="16" font-weight="700" fill="#a52a1d">Port scanner</text>
  <line x1="734" y1="74" x2="778" y2="74" stroke="#c0392b" stroke-width="2.5" marker-end="url(#dkR)"/>
  <rect x="784" y="52" width="146" height="44" rx="8" fill="#fff" stroke="#c0392b" stroke-width="2"/>
  <text x="857" y="80" text-anchor="middle" font-size="16" font-family="Menlo,monospace" fill="#a52a1d">0.0.0.0:5432</text>
  <line x1="932" y1="74" x2="972" y2="74" stroke="#c0392b" stroke-width="2.5" marker-end="url(#dkR)"/>
  <rect x="978" y="52" width="104" height="44" rx="8" fill="#c0392b"/>
  <text x="1030" y="80" text-anchor="middle" font-size="16" font-weight="700" fill="#fff">nest-pg</text>
  <text x="835" y="132" text-anchor="middle" font-size="16" font-weight="700" fill="#a52a1d">Exposed on public Wi-Fi / VPS within hours</text>
  <text x="835" y="158" text-anchor="middle" font-size="16" fill="#555">Weak dev password + 0.0.0.0 = easy compromise</text>
</svg>`;

/* Crisp thin-stroke 24x24 icons for icards. */
const icoNode = iconSvg('<path d="M12 2L3 7v10l9 5 9-5V7z"/><path d="M12 22V12"/><path d="M21 7l-9 5-9-5"/>', '#2f7d4f');
const icoCli = iconSvg('<rect x="3" y="4" width="18" height="16" rx="2"/><path d="M7 9l3 3-3 3"/><path d="M13 15h4"/>', '#336791');
const icoTest = iconSvg('<path d="M9 12l2 2 4-4"/><circle cx="12" cy="12" r="9"/>', '#e08a1e');
const icoDb = iconSvg('<ellipse cx="12" cy="5" rx="8" ry="3"/><path d="M4 5v14c0 1.66 3.58 3 8 3s8-1.34 8-3V5"/><path d="M4 12c0 1.66 3.58 3 8 3s8-1.34 8-3"/>', '#b85a2b');
const icoMod = iconSvg('<rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><path d="M14 17.5h7M17.5 14v7"/>', '#2f7d4f');
const icoEye = iconSvg('<path d="M2 12s3.5-6 10-6 10 6 10 6-3.5 6-10 6-10-6-10-6z"/><circle cx="12" cy="12" r="3"/>', '#336791');

export const slides = lamDeck({ chuong: 'Section 0 — Why NestJS', bai: '0.1' }, [
  {
    cover: true,
    t: 'Lab setup: Node 22,<br>Nest CLI 12 &amp; ESM',
    sub: 'Set up once, correctly — ESM vs CommonJS,<br>first run, first green test &amp; PostgreSQL in Docker.',
  },

  {
    t: 'What you will have by the end of this lesson',
    giua: true,
    body: `<p style="font-size:22px;margin:0">By the end of Lesson 0.1, you will have four verified pieces ready for the rest of the course:</p>` +
    icards([
      [icoNode, 'Node 22 + npm 11', 'A verified Node 22 LTS runtime and npm 11 — bypassing a real npm 10.9 crash.'],
      [icoCli, 'Running Nest 12 app', 'An ESM project scaffolded by Nest CLI 12 that boots and answers ' + c('curl') + '.'],
      [icoTest, 'Green unit &amp; e2e tests', 'Both test suites passing with Vitest — and why CommonJS + Jest breaks on Node 22.'],
      [icoDb, 'PostgreSQL 16 in Docker', 'A local database bound strictly to ' + c('127.0.0.1') + ', ready for later chapters.'],
    ], 2, { fs: 20 }) +
    two(
      box('Two real problems included', 'While preparing this lesson on Node 22, we hit <b>two real crashes</b> (npm 10.9 &amp; Jest + ESM) — both are covered with exact logs and fixes.', ''),
      box('New to Node or Docker?', 'Every step is shown cleanly. The web lesson also links starters for <b>Node.js 0.3</b> (install from scratch) and <b>Docker</b> (just ' + c('docker run') + ').', 'lam'),
    ),
  },

  {
    t: 'Everyday analogy first: prep the workbench',
    body: `${workbench()}
<p style="font-size:22px;margin:0">Before writing business logic, a backend developer verifies the <b>runtime</b>, the <b>module system</b>, the <b>test loop</b>, and <b>local security</b> — just like checking voltage, plugs, and locks before opening a workshop.</p>
${two(
  box('Why do this first?', 'An environment bug disguised as a NestJS bug wastes hours. Fixing it up front keeps later chapters clean.', 'xanh'),
  box('What makes Nest 12 different?', 'All ' + c('@nestjs/*') + ' 12 packages now ship as <b>ESM</b> — changing how npm, imports, and tests behave on Node 22.', 'lam'),
)}`,
  },

  {
    t: 'Step 1 — Check Node and npm',
    body: `${nodeSupport()}
${term(`$ node -v
v22.22.2
$ npm -v
10.9.7`)}
${two(
  box('Version rule', 'Nest 12 requires <b>Node 20.19+ or 22.12+</b> (the 21.x line is refused). Any Node 22 LTS from 22.12 on works.', 'lam'),
  box('Switching versions cleanly', 'Windows: official installer or ' + c('nvm-windows') + '. macOS / Linux: ' + c('nvm') + ' or ' + c('fnm') + ' lets you switch per project.', 'xanh'),
)}`,
  },

  {
    t: 'Real problem #1 — npm 10.9 crashes during nest new',
    body: `${term(`$ nest new thu --type esm --package-manager npm --skip-git --no-interactive
✨  We will scaffold your app in a few seconds..
CREATE thu/src/main.ts (237 bytes)
…
Failed to execute command: npm install --silent
✖ Installation in progress... ☕
🙀  Packages installation failed!
consider manually running the failed command npm install to see more details…
$ cd thu && npm install
npm error Cannot read properties of null (reading 'edgesOut')
2264 verbose stack TypeError: Cannot read properties of null (reading 'edgesOut')
2264 verbose stack   at #loadPeerSet (…/@npmcli/arborist/…/build-ideal-tree.js:1289:38)`, { sm: true, hl: [5, 7, 10, 12] })}
${box('Root cause: a bug inside npm 10.9, not NestJS', 'Node 22 bundles <b>npm 10.9</b>. The debug log shows the crash happens inside npm\'s dependency-tree builder (' + c('@npmcli/arborist') + ') while resolving peer dependencies.', 'do2')}`,
  },

  {
    t: 'Step 2 — Fix with npm 11 & keep the debugging habit',
    body: `${term(`$ npx -y npm@11 install
…
$ ls node_modules/.bin | wc -l
19`)}
${vsd(
  `<p style="font-size:20px;margin:0">Stop at <b>"Packages installation failed!"</b> and assume Nest 12 is broken, or keep retrying with npm 10.9.</p>`,
  `<p style="font-size:20px;margin:0">Upgrade once: ${c('npm install -g npm@11')} (or run ${c('npx -y npm@11 install')} inside the project).</p>`,
  '✗ Stuck at the wrapper error',
  '✓ Upgrade npm to 11',
)}
${box('Debugging habit from the CLI\'s own hint', 'Nest CLI ran ' + c('npm install --silent') + ' and honestly told us: <i>"consider manually running the failed command"</i>. Whenever a tool hides an error, run the underlying command yourself.', 'lam')}`,
  },

  {
    t: 'Step 3 — Install Nest CLI 12 and create the project',
    giua: true,
    body: `${sql(`npm install -g @nestjs/cli@12      # or use npx @nestjs/cli@12 each time
nest new nst-lab --type esm --package-manager npm`, { lang: 'bash' })}
<p style="font-size:22px;margin:0">${c('nest new')} asks two questions you should understand before pressing Enter:</p>
${icards([
  [icoMod, '1. Module system: ESM or CommonJS?', 'Since Nest 12, all ' + c('@nestjs/*') + ' packages ship as <b>ESM</b>. New ESM projects keep ' + c('.js') + ' in relative imports and test with <b>Vitest</b>; CommonJS projects test with <b>Jest</b>.'],
  [icoEye, '2. Observability (@nestjs/observe)?', 'Answer <b>no</b> for now (or pass ' + c('--no-observe') + '). Keeping the starter project minimal lets you focus on core NestJS; <b>Chapter 5</b> covers structured logging.'],
], 2, { fs: 20 })}
${two(
  box('Key term', kw('Nest CLI', 'the nest command') + '<div style="margin-top:6px">Creates projects, generates files, compiles TypeScript, and starts your app.</div>', 'lam'),
  box('Skip global install?', 'Prefer not to install globally? Run ' + c('npx @nestjs/cli@12 new nst-lab') + ' anytime, and add ' + c('--no-observe') + ' to skip the prompt.', 'xanh'),
)}`,
  },

  {
    t: 'ESM vs CommonJS in NestJS 12',
    body: `${esmVsCjs()}
${bang(['Aspect', 'ESM (Nest 12 default)', 'CommonJS (Nest 10/11)'], [
  ['Syntax', c("import … from './app.module.js'"), c("const … = require('./app.module')")],
  ['Relative imports in .ts', 'Must end with <b>.js</b> (Node ESM resolver needs output name)', 'Extension omitted'],
  ['Default test runner', '<b>Vitest</b>', '<b>Jest</b>'],
  ['Where you see it', 'New Nest 12 projects &amp; this course\'s main lab', 'Most existing Nest 10/11 apps at companies'],
], { crit: true, co: 18 })}`,
  },

  {
    t: 'Real problem #2 — CommonJS + Jest fails on Node 22',
    body: `${term(`$ npm test        # project created with --type cjs (Jest 30), Node 22
FAIL src/app.controller.spec.ts
  ● Test suite failed to run

    Must use import to load ES Module: …/node_modules/@nestjs/testing/index.js

    The file contains ESM syntax (import/export) that could not be executed as CommonJS:
      - Configure a transform (e.g. babel-jest) that compiles this file to CommonJS
      - Adjust "transformIgnorePatterns" for node_modules
      - Use Node v24.9+ where Jest supports require(esm) natively

    > 1 | import { Test, TestingModule } from '@nestjs/testing';
        | ^
Test Suites: 1 failed, 1 total`, { sm: true, hl: [2, 5, 10] })}
${box('Why it broke', 'Jest runs tests with its own module loader. To ' + c('require()') + ' an ESM package like ' + c('@nestjs/testing') + ' 12, Jest needs <b>Node 24.9+</b>. Transforming ' + c('@nestjs/*') + ' via ' + c('transformIgnorePatterns') + ' got one file further and failed again.', 'do2')}`,
  },

  {
    t: 'Course decision: Vitest now, Jest in Chapter 8',
    body: `${bang(['', 'Main project of the course', 'Chapter 8 — "Jest on existing projects"'], [
  ['Nest', '<b>12, ESM</b>', '<b>11, CommonJS</b> (what most companies run today)'],
  ['Test runner', '<b>Vitest</b> (Nest 12 default)', '<b>Jest</b>'],
  ['Node', '<b>22</b>', '<b>22</b> (Nest 11 packages are CJS, so Jest works)'],
], { crit: true, co: 19 })}
${vsd(
  ts(`import { AppModule } from './app.module';
// ESM error: Cannot find module './app.module'`, { sm: true }),
  ts(`import { AppModule } from './app.module.js';
// Node's ESM resolver finds compiled app.module.js`, { sm: true }),
  '✗ Missing .js extension in ESM',
  '✓ Include .js even inside .ts files',
)}
${box('Learn one, read the other', 'Vitest and Jest share nearly the same API: ' + c('describe') + ', ' + c('it') + ', ' + c('expect') + ' — only mocks differ slightly (' + c('vi.fn()') + ' vs ' + c('jest.fn()') + ').', 'xanh')}`,
  },

  {
    t: 'Step 4 — Read every generated file',
    body: `${projectMap()}
${box('Notice what is new in Nest 12', '<b>AGENTS.md</b> ships out of the box to guide AI coding assistants toward current Nest 12 docs, and <b>Vitest + Oxlint</b> replace Jest + ESLint in the ESM template.', 'lam')}`,
  },

  {
    t: 'Inside src/main.ts and src/app.module.ts',
    body: `${two(
      cot(
        `<div class="tcap" style="font-size:18px">src/main.ts — entry point</div>`,
        ts(`import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module.js';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  await app.listen(process.env.PORT ?? 3000);
}
await bootstrap();`, { sm: true, hl: [2, 5, 6] }),
      ),
      cot(
        `<div class="tcap" style="font-size:18px">src/app.module.ts — root module</div>`,
        ts(`import { Module } from '@nestjs/common';
import { AppController } from './app.controller.js';
import { AppService } from './app.service.js';

@Module({
  imports: [],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}`, { sm: true, hl: [5, 7, 8] }),
      ),
    )}
${two(
  box('Critical tsconfig.json flags', c('experimentalDecorators') + ' and ' + c('emitDecoratorMetadata') + ' are switched on — Chapter 1 shows why DI cannot work without the second one.', 'lam'),
  box('Root module', kw('root module', 'passed to NestFactory.create') + ' — the starting point from which Nest builds the whole application tree.', 'xanh'),
)}`,
  },

  {
    t: 'How NestJS boots: from main.ts to HTTP',
    body: `${bootFlow()}
<p style="font-size:22px;margin:0">${c('main.ts')} asks ${c('NestFactory')} to build the app from ${c('AppModule')}: Nest walks the module tree, creates providers, maps every route, and <b>only then</b> calls ${c('listen')} to open the port.</p>
${two(
  box('Fail fast on boot', 'If a provider or dependency is missing, Nest crashes during step 2–3 <b>before</b> accepting a single HTTP request.', 'xanh'),
  box('Configurable port', c('process.env.PORT ?? 3000') + ' lets you switch ports via environment variable without editing code.', 'lam'),
)}`,
  },

  {
    t: 'Step 5 (1/2) — Check versions with nest info',
    giua: true,
    body: two(
      term(`$ npx nest info
[System Information]
OS Version     : Linux 7.1.3-201.fc44.x86_64
NodeJS Version : v22.23.5
NPM Version    : 10.9.9
[Nest CLI]
Nest CLI Version : 12.0.15
[Nest Platform Information]
platform-express version : 12.6.0
schematics version       : 12.0.16
testing version          : 12.6.0
common version           : 12.6.0
core version             : 12.6.0
cli version              : 12.0.15`, { sm: true, hl: [4, 7, 9, 12, 13] }),
      cot(
        box('First thing to paste when asking for help', '<b>Versions explain half of all Nest problems.</b> Always include ' + c('npx nest info') + ' in bug reports, Discord questions, or class submissions.', 'lam'),
        box('What to check in the output', '<ul style="margin:4px 0 0;font-size:19px"><li>NodeJS is <b>v22.12+</b> (or 20.19+)</li><li>Nest CLI is <b>12.x</b></li><li>' + c('core') + ', ' + c('common') + ', ' + c('testing') + ', and ' + c('platform-express') + ' all match at <b>12.6.0</b></li></ul>', 'xanh'),
      ),
      'r64',
    ),
  },

  {
    t: 'Step 5 (2/2) — First run and curl check',
    body: `${term(`$ npm run start
> nst-esm@0.0.1 start
> nest start
[Nest] 33  - 11/23/2026, 8:35:40 PM     LOG [NestFactory] Starting Nest application...
[Nest] 33  - 11/23/2026, 8:35:40 PM     LOG [InstanceLoader] AppModule dependencies initialized +6ms
[Nest] 33  - 11/23/2026, 8:35:40 PM     LOG [RoutesResolver] AppController {/}: +2ms
[Nest] 33  - 11/23/2026, 8:35:40 PM     LOG [RouterExplorer] Mapped {/, GET} route +2ms
[Nest] 33  - 11/23/2026, 8:35:40 PM     LOG [NestApplication] Nest application successfully started +1ms
$ curl -s localhost:3000
Hello World!`, { sm: true, hl: [5, 7, 10] })}
<p style="font-size:21px;margin:0">Those five log lines trace the boot pipeline from Slide 13: <b>NestFactory</b> starts, <b>InstanceLoader</b> initializes module &amp; providers, <b>RoutesResolver + RouterExplorer</b> map ${c('GET /')}, and <b>NestApplication</b> listens.</p>
${two(
  box('While coding: watch mode', 'Use ' + c('npm run start:dev') + ' — it recompiles TypeScript and restarts the server automatically on every file save.', 'xanh'),
  box('Port 3000 already in use?', 'If you see ' + c('EADDRINUSE :::3000') + ', launch on another port: ' + c('PORT=3001 npm run start') + '.', ''),
)}`,
  },

  {
    t: 'First green tests — Unit and E2E with Vitest',
    body: `${unitVsE2e()}
${term(`$ npx vitest run --reporter=verbose
 RUN  v4.1.12 /home/…/nst-esm
 ✓ src/app.controller.spec.ts > AppController > root > should return "Hello World!" 58ms
 Test Files  1 passed (1)
      Tests  1 passed (1)
   Duration  444ms (transform 31ms, setup 0ms, import 230ms, tests 59ms, environment 0ms)
$ npm run test:e2e
> nst-esm@0.0.1 test:e2e
> vitest run --config ./vitest.config.e2e.ts
 Test Files  1 passed (1)
      Tests  1 passed (1)
   Duration  570ms (transform 81ms, setup 0ms, import 333ms, tests 78ms, environment 0ms)`, { sm: true, hl: [3, 4, 10] })}`,
  },

  {
    t: 'Step 6 — PostgreSQL 16 in Docker, bound to 127.0.0.1',
    body: `${dockerBind()}
${term(`$ docker run -d --name nest-pg \\
  -e POSTGRES_PASSWORD=matkhau-dev -e POSTGRES_DB=nestlab \\
  -p 127.0.0.1:5432:5432 postgres:16
$ docker exec nest-pg pg_isready -U postgres
/var/run/postgresql:5432 - accepting connections
$ docker exec nest-pg psql -U postgres -d nestlab -c 'select version();'
 PostgreSQL 16.16 (Debian 16.16-1.pgdg13+1) on x86_64-pc-linux-gnu, …
(1 row)`, { sm: true, hl: [3, 5, 7] })}
${box('Security rule', 'Always publish dev databases on <b>127.0.0.1</b> only — never all interfaces with a weak password.', 'do2')}`,
  },

  {
    t: 'Troubleshooting — 5 errors you will actually hit',
    body: `${bang(['Symptom', 'Cause', 'Fix'], [
  [c('Packages installation failed') + ', then ' + c("reading 'edgesOut'"), 'Bug in npm 10.9', c('npm i -g npm@11') + ', run ' + c('npm install') + ' again'],
  [c('Must use import to load ES Module') + ' in Jest', 'Jest + Nest 12 ESM packages on Node &lt; 24.9', 'Use the ESM + Vitest project, or Node 24.9+'],
  [c('EADDRINUSE :::3000'), 'Another app holds port 3000', c('PORT=3001 npm run start')],
  [c('Cannot find native binding') + ' (rolldown) in Docker', c('node_modules') + ' installed on another OS copied into container', 'Install inside the image (Chapter 11)'],
  ['ESM: ' + c("Cannot find module './x'"), 'Missing ' + c('.js') + ' in a relative import', 'Write ' + c("'./x.js'")],
], { crit: true, co: 17 })}
${box('Fast triage checklist', '1) Read the real underlying error (run the inner command). 2) Check ' + c('npx nest info') + '. 3) In ESM, verify ' + c('.js') + ' relative imports.', 'xanh')}`,
  },

  {
    t: 'Lab (30 min) — a clean environment you can prove',
    body: `${steps([
      'Upgrade npm to 11, install Nest CLI 12, and create ' + c('nst-lab') + ' as ESM.',
      'Change ' + c('app.service.ts') + ' to return ' + c('Xin chào Nest!') + '. Run ' + c('npm test') + ': it <b>must fail</b>. Read the failure, then fix the test.',
      'Start with ' + c('PORT=3001 npm run start:dev') + ', call it with ' + c('curl') + ', edit the greeting again and watch the automatic restart.',
      'Start PostgreSQL 16 in Docker (Step 6) and run ' + c('select now();') + '.',
      'Paste your ' + c('npx nest info') + ' output into ' + c('MOI-TRUONG.md') + ' inside the project.',
    ])}
${two(
  box('Done when', 'Four outputs saved (<b>failing test, passing test, curl, psql</b>) and ' + c('MOI-TRUONG.md') + ' exists.', 'xanh'),
  box('Hint for step 2', 'Vitest prints: ' + c("AssertionError: expected 'Xin chào Nest!' to be 'Hello World!'") + ' — the test caught your change. Update ' + c('app.controller.spec.ts') + '.', 'lam'),
)}`,
  },

  {
    t: 'Check yourself',
    to: true,
    giua: true,
    body: `<ol>
<li>Why did ${c('nest new')} crash with ${c("reading 'edgesOut'")} on Node 22 — and what general habit helps you diagnose wrapper failures?</li>
<li>Why does this course use <b>ESM + Vitest</b> for Nest 12 instead of CommonJS + Jest on Node 22, and why do ${c('.ts')} imports end in ${c('.js')}?</li>
<li>Why bind Docker PostgreSQL to ${c('127.0.0.1:5432:5432')} instead of ${c('5432:5432')}?</li>
</ol>
${box('Answers', '1) Bug in npm 10.9\'s arborist; upgrade to <b>npm 11</b>. When a tool hides an error, run the underlying command directly. 2) Nest 12 ships ESM packages, and Jest needs <b>Node 24.9+</b> to ' + c('require(esm)') + '; Node\'s ESM resolver requires the compiled ' + c('.js') + ' filename. 3) Binding to ' + c('127.0.0.1') + ' prevents internet scanners from finding a dev database with a weak password.', 'xanh')}`,
  },

  {
    t: 'Summary & key terms',
    body: `<div style="display:flex;flex-wrap:wrap;gap:8px;font-size:19px">
${kw('Nest CLI', 'create, generate, build, start')}
${kw('ESM', 'import/export · Nest 12 packages')}
${kw('CommonJS', 'require · Nest 10/11 apps')}
${kw('root module', 'entry to module tree')}
${kw('e2e test', 'full app in memory over HTTP')}
</div>
<ul style="font-size:21px;gap:6px">
<li>Nest 12 needs <b>Node 20.19+ / 22.12+</b>; upgrade to <b>npm 11</b> first (npm 10.9 crashes on ESM install).</li>
<li>ESM projects use <b>Vitest</b>; CommonJS + Jest cannot load Nest 12 ESM packages on Node 22.</li>
<li>This course: <b>Nest 12 ESM + Vitest</b> for the main project; <b>Nest 11 CJS + Jest</b> in Chapter 8.</li>
<li>${c('main.ts')} → ${c('NestFactory.create(AppModule)')} → module tree → routes → ${c('listen')}.</li>
<li>Bind dev databases to ${c('127.0.0.1')} only; paste ${c('npx nest info')} whenever asking for help.</li>
</ul>
${box('Docs & next step', 'References: <b>NestJS Docs — First steps</b> · <b>NestJS v12.0.0 release notes</b> · <b>Jest ESM docs</b>. Next: <b>Chapter 1</b> — why ' + c('emitDecoratorMetadata') + ' powers Dependency Injection.', 'lam')}`,
  },
]);
