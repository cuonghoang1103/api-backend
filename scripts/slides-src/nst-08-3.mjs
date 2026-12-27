/**
 * nst-08-3 — NestJS · Chapter 8 · Lesson 8.3 "E2E tests that test the app you actually ship"
 * Source: ngu-canh/bai-web.html (real Vitest 4.1.12 / Nest 12 / Fastify 5 / PostgreSQL outputs).
 */
import { lamDeck, ts, term, bang, two, box, steps, icards, iconSvg, vsd, c } from './_nst-chung.mjs';

export const deck = {
  key: 'nst-08-3',
  code: 'NEST 8.3',
  title: 'E2E tests: supertest, shared setup & real PostgreSQL',
  sub: 'main.ts parity · app.close() · per-worker Postgres · Fastify inject()',
};

/* SVG #0: 5-part lesson roadmap for Slide 2. */
const lessonMapSvg = () => {
  const items = [
    ['1. main.ts gap', '400 vs 413', '#c0392b', '#fdf0ee'],
    ['2. cauHinhApp()', 'shared setup', '#2f7d4f', '#f1f9f4'],
    ['3. app.close()', 'stop pool leaks', '#e08a1e', '#fff7ef'],
    ['4. 1 DB / worker', 'TEMPLATE clones', '#336791', '#eef4fa'],
    ['5. Fastify E2E', 'init() + inject()', '#2f7d4f', '#f1f9f4'],
  ];
  let out = `<svg viewBox="0 0 1110 92" width="1110" height="92" font-family="Arial">
  <defs><marker id="arM" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#b85a2b"/></marker></defs>`;
  items.forEach(([t, s, stroke, fill], i) => {
    const x = 8 + i * 226;
    const tc = stroke === '#e08a1e' ? '#b85a2b' : stroke === '#c0392b' ? '#a52a1d' : stroke === '#2f7d4f' ? '#1f6b40' : '#245077';
    out += `<rect x="${x}" y="8" width="190" height="76" rx="11" fill="${fill}" stroke="${stroke}" stroke-width="2.5"/>`;
    out += `<text x="${x + 95}" y="39" text-anchor="middle" font-size="17" font-weight="800" fill="${tc}">${t}</text>`;
    out += `<text x="${x + 95}" y="66" text-anchor="middle" font-size="16" fill="#555">${s}</text>`;
    if (i < items.length - 1) {
      out += `<line x1="${x + 192}" y1="46" x2="${x + 222}" y2="46" stroke="#b85a2b" stroke-width="2.5" marker-end="url(#arM)"/>`;
    }
  });
  return out + '</svg>';
};

/* SVG #1: Dress rehearsal analogy — jeans vs full rehearsal. */
const rehearsalSvg = () => `<svg viewBox="0 0 1110 260" width="1110" height="260" font-family="Arial">
  <rect x="8" y="8" width="516" height="244" rx="14" fill="#fdf0ee" stroke="#c0392b" stroke-width="3"/>
  <text x="266" y="44" text-anchor="middle" font-size="23" font-weight="800" fill="#a52a1d">Rehearse in jeans</text>
  <text x="266" y="70" text-anchor="middle" font-size="17" fill="#555">Bare createNestApplication() — skips main.ts</text>
  <rect x="26" y="88" width="148" height="72" rx="10" fill="#fff" stroke="#336791" stroke-width="2"/>
  <text x="100" y="119" text-anchor="middle" font-size="18" font-weight="700" fill="#245077">AppModule</text>
  <text x="100" y="144" text-anchor="middle" font-size="16" fill="#555">real stage</text>
  <rect x="192" y="88" width="148" height="72" rx="10" fill="#fff" stroke="#c0392b" stroke-width="2" stroke-dasharray="6 4"/>
  <text x="266" y="119" text-anchor="middle" font-size="18" font-weight="700" fill="#a52a1d">No main.ts</text>
  <text x="266" y="144" text-anchor="middle" font-size="16" fill="#a52a1d">no lighting plan</text>
  <rect x="358" y="88" width="148" height="72" rx="10" fill="#fff" stroke="#c0392b" stroke-width="2" stroke-dasharray="6 4"/>
  <text x="432" y="119" text-anchor="middle" font-size="18" font-weight="700" fill="#a52a1d">100 KB limit</text>
  <text x="432" y="144" text-anchor="middle" font-size="16" fill="#555">proxy = false</text>
  <text x="266" y="200" text-anchor="middle" font-size="19" font-weight="800" fill="#a52a1d">Test passes a show production never runs</text>
  <text x="266" y="228" text-anchor="middle" font-size="16" fill="#666">The costume tears for the first time in front of the audience</text>

  <circle cx="555" cy="130" r="22" fill="#b85a2b"/>
  <text x="555" y="136" text-anchor="middle" font-size="16" font-weight="800" fill="#fff">VS</text>

  <rect x="586" y="8" width="516" height="244" rx="14" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="3"/>
  <text x="844" y="44" text-anchor="middle" font-size="23" font-weight="800" fill="#1f6b40">Full dress rehearsal</text>
  <text x="844" y="70" text-anchor="middle" font-size="17" fill="#555">taoApp() calls cauHinhApp() — same as main.ts</text>
  <rect x="604" y="88" width="148" height="72" rx="10" fill="#fff" stroke="#336791" stroke-width="2"/>
  <text x="678" y="119" text-anchor="middle" font-size="18" font-weight="700" fill="#245077">AppModule</text>
  <text x="678" y="144" text-anchor="middle" font-size="16" fill="#555">real stage</text>
  <rect x="770" y="88" width="148" height="72" rx="10" fill="#fff" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="844" y="119" text-anchor="middle" font-size="18" font-weight="700" fill="#1f6b40">cauHinhApp()</text>
  <text x="844" y="144" text-anchor="middle" font-size="16" fill="#555">lighting plan</text>
  <rect x="936" y="88" width="148" height="72" rx="10" fill="#fff" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="1010" y="119" text-anchor="middle" font-size="18" font-weight="700" fill="#1f6b40">Real Postgres</text>
  <text x="1010" y="144" text-anchor="middle" font-size="16" fill="#555">real SQL rules</text>
  <text x="844" y="200" text-anchor="middle" font-size="19" font-weight="800" fill="#1f6b40">Catches wiring bugs before opening night</text>
  <text x="844" y="228" text-anchor="middle" font-size="16" fill="#666">Guards, pipes, filters, body limits &amp; DB constraints all run</text>
</svg>`;

/* SVG #2: Full E2E request pipeline highlighting the main.ts boundary. */
const e2ePipelineSvg = () => `<svg viewBox="0 0 1110 212" width="1110" height="212" font-family="Arial">
  <defs><marker id="ar1" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#b85a2b"/></marker></defs>
  <text x="341" y="24" text-anchor="middle" font-size="16" font-weight="800" fill="#c0392b">Configured in main.ts!</text>
  <line x1="341" y1="30" x2="341" y2="48" stroke="#c0392b" stroke-width="2.5"/>

  <rect x="8" y="52" width="174" height="94" rx="12" fill="#fff7ef" stroke="#e08a1e" stroke-width="2.5"/>
  <text x="95" y="92" text-anchor="middle" font-size="20" font-weight="800" fill="#b85a2b">supertest</text>
  <text x="95" y="120" text-anchor="middle" font-size="16" fill="#555">real HTTP req</text>

  <line x1="184" y1="99" x2="220" y2="99" stroke="#b85a2b" stroke-width="3" marker-end="url(#ar1)"/>

  <rect x="226" y="52" width="230" height="94" rx="12" fill="#fdf0ee" stroke="#c0392b" stroke-width="3" stroke-dasharray="7 4"/>
  <text x="341" y="92" text-anchor="middle" font-size="20" font-weight="800" fill="#a52a1d">Express layer</text>
  <text x="341" y="120" text-anchor="middle" font-size="16" fill="#555">BODY_LIMIT · proxy</text>

  <line x1="458" y1="99" x2="494" y2="99" stroke="#b85a2b" stroke-width="3" marker-end="url(#ar1)"/>

  <rect x="500" y="52" width="196" height="94" rx="12" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <text x="598" y="92" text-anchor="middle" font-size="20" font-weight="800" fill="#245077">Nest pipeline</text>
  <text x="598" y="120" text-anchor="middle" font-size="16" fill="#555">Guard·Pipe·Filter</text>

  <line x1="698" y1="99" x2="732" y2="99" stroke="#b85a2b" stroke-width="3" marker-end="url(#ar1)"/>

  <rect x="738" y="52" width="160" height="94" rx="12" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <text x="818" y="92" text-anchor="middle" font-size="20" font-weight="800" fill="#245077">App code</text>
  <text x="818" y="120" text-anchor="middle" font-size="16" fill="#555">Ctrl → Service</text>

  <line x1="900" y1="99" x2="934" y2="99" stroke="#b85a2b" stroke-width="3" marker-end="url(#ar1)"/>

  <rect x="940" y="52" width="162" height="94" rx="12" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="1021" y="92" text-anchor="middle" font-size="20" font-weight="800" fill="#1f6b40">PostgreSQL</text>
  <text x="1021" y="120" text-anchor="middle" font-size="16" fill="#555">real SQL &amp; locks</text>

  <path d="M226,158 L226,170 L456,170 L456,158" fill="none" stroke="#c0392b" stroke-width="2.5"/>
  <text x="341" y="196" text-anchor="middle" font-size="17" font-weight="700" fill="#a52a1d">Skipped unless shared!</text>

  <path d="M500,158 L500,170 L1102,170 L1102,158" fill="none" stroke="#336791" stroke-width="2.5"/>
  <text x="801" y="196" text-anchor="middle" font-size="17" font-weight="700" fill="#245077">Built by Test.createTestingModule({ imports: [AppModule] })</text>
</svg>`;

/* SVG #3: Same 50 KB request → 400 in bare test vs 413 in production. */
const diff400vs413Svg = () => `<svg viewBox="0 0 1110 266" width="1110" height="266" font-family="Arial">
  <defs>
    <marker id="arR" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#c0392b"/></marker>
    <marker id="arG" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#2f7d4f"/></marker>
  </defs>

  <rect x="8" y="6" width="1094" height="120" rx="12" fill="#fdf0ee" stroke="#c0392b" stroke-width="2.5"/>
  <text x="26" y="34" font-size="18" font-weight="800" fill="#a52a1d">TEST WITHOUT main.ts (bare createNestApplication)</text>
  <rect x="24" y="46" width="200" height="66" rx="9" fill="#fff" stroke="#c0392b" stroke-width="2"/>
  <text x="124" y="74" text-anchor="middle" font-size="17" font-weight="700" fill="#333">POST /auth/login</text>
  <text x="124" y="99" text-anchor="middle" font-size="16" fill="#666">50 KB JSON body</text>
  <line x1="226" y1="79" x2="258" y2="79" stroke="#c0392b" stroke-width="3" marker-end="url(#arR)"/>

  <rect x="264" y="46" width="242" height="66" rx="9" fill="#fff" stroke="#e08a1e" stroke-width="2"/>
  <text x="385" y="74" text-anchor="middle" font-size="17" font-weight="700" fill="#b85a2b">Express default parser</text>
  <text x="385" y="99" text-anchor="middle" font-size="16" fill="#555">100 KB limit → passes!</text>
  <line x1="508" y1="79" x2="540" y2="79" stroke="#c0392b" stroke-width="3" marker-end="url(#arR)"/>

  <rect x="546" y="46" width="234" height="66" rx="9" fill="#fff" stroke="#336791" stroke-width="2"/>
  <text x="663" y="74" text-anchor="middle" font-size="17" font-weight="700" fill="#245077">ValidationPipe</text>
  <text x="663" y="99" text-anchor="middle" font-size="16" fill="#555">password &gt; 128 chars</text>
  <line x1="782" y1="79" x2="814" y2="79" stroke="#c0392b" stroke-width="3" marker-end="url(#arR)"/>

  <rect x="820" y="46" width="266" height="66" rx="9" fill="#c0392b"/>
  <text x="953" y="74" text-anchor="middle" font-size="19" font-weight="800" fill="#fff">400 Bad Request</text>
  <text x="953" y="99" text-anchor="middle" font-size="16" fill="#fde2e0">trust proxy = false</text>

  <rect x="8" y="140" width="1094" height="120" rx="12" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="26" y="168" font-size="18" font-weight="800" fill="#1f6b40">PRODUCTION (node dist/main.js)</text>
  <rect x="24" y="180" width="200" height="66" rx="9" fill="#fff" stroke="#2f7d4f" stroke-width="2"/>
  <text x="124" y="208" text-anchor="middle" font-size="17" font-weight="700" fill="#333">POST /auth/login</text>
  <text x="124" y="233" text-anchor="middle" font-size="16" fill="#666">50 KB JSON body</text>
  <line x1="226" y1="213" x2="258" y2="213" stroke="#2f7d4f" stroke-width="3" marker-end="url(#arG)"/>

  <rect x="264" y="180" width="242" height="66" rx="9" fill="#fff7ef" stroke="#e08a1e" stroke-width="2.5"/>
  <text x="385" y="208" text-anchor="middle" font-size="17" font-weight="800" fill="#b85a2b">BODY_LIMIT = 16 KB</text>
  <text x="385" y="233" text-anchor="middle" font-size="16" fill="#555">rejects before Nest</text>
  <line x1="508" y1="213" x2="540" y2="213" stroke="#2f7d4f" stroke-width="3" marker-end="url(#arG)"/>

  <rect x="546" y="180" width="268" height="66" rx="9" fill="#2f7d4f"/>
  <text x="680" y="208" text-anchor="middle" font-size="19" font-weight="800" fill="#fff">413 Too Large</text>
  <text x="680" y="233" text-anchor="middle" font-size="16" fill="#ddf3e4">request entity too large</text>

  <rect x="838" y="180" width="248" height="66" rx="9" fill="#f5f5f5" stroke="#999" stroke-width="2" stroke-dasharray="6 4"/>
  <text x="962" y="208" text-anchor="middle" font-size="17" font-weight="700" fill="#666">Nest never reached</text>
  <text x="962" y="233" text-anchor="middle" font-size="16" fill="#666">trust proxy = configured</text>
</svg>`;

/* SVG #4: Both main.ts and taoApp() call the same cauHinhApp(). */
const sharedSetupSvg = () => `<svg viewBox="0 0 1110 194" width="1110" height="194" font-family="Arial">
  <defs><marker id="arS" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#2f7d4f"/></marker></defs>
  <rect x="8" y="8" width="318" height="78" rx="12" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <text x="167" y="40" text-anchor="middle" font-size="20" font-weight="800" fill="#245077">main.ts (production)</text>
  <text x="167" y="68" text-anchor="middle" font-size="16" fill="#555">Logger · Swagger · listen(PORT)</text>

  <rect x="8" y="108" width="318" height="78" rx="12" fill="#fff7ef" stroke="#e08a1e" stroke-width="2.5"/>
  <text x="167" y="140" text-anchor="middle" font-size="20" font-weight="800" fill="#b85a2b">taoApp() (E2E tests)</text>
  <text x="167" y="168" text-anchor="middle" font-size="16" fill="#555">logger: false · Clock · app.init()</text>

  <path d="M328,47 L388,84" fill="none" stroke="#2f7d4f" stroke-width="3" marker-end="url(#arS)"/>
  <path d="M328,147 L388,110" fill="none" stroke="#2f7d4f" stroke-width="3" marker-end="url(#arS)"/>

  <rect x="394" y="24" width="332" height="146" rx="14" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="3.5"/>
  <text x="560" y="60" text-anchor="middle" font-size="22" font-weight="800" fill="#1f6b40">cauHinhApp(app)</text>
  <text x="560" y="86" text-anchor="middle" font-size="16" fill="#555">setup-app.ts — one source of truth</text>
  <text x="560" y="118" text-anchor="middle" font-size="16" font-family="Menlo,monospace" fill="#1f6b40">BODY_LIMIT · TRUST_PROXY</text>
  <text x="560" y="146" text-anchor="middle" font-size="16" font-family="Menlo,monospace" fill="#1f6b40">enableShutdownHooks()</text>

  <line x1="728" y1="97" x2="778" y2="97" stroke="#2f7d4f" stroke-width="3" marker-end="url(#arS)"/>

  <rect x="784" y="24" width="318" height="146" rx="14" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <text x="943" y="60" text-anchor="middle" font-size="22" font-weight="800" fill="#245077">AppModule</text>
  <text x="943" y="86" text-anchor="middle" font-size="16" fill="#555">global Nest providers</text>
  <text x="943" y="118" text-anchor="middle" font-size="16" font-family="Menlo,monospace" fill="#245077">APP_PIPE · APP_GUARD</text>
  <text x="943" y="146" text-anchor="middle" font-size="16" font-family="Menlo,monospace" fill="#245077">APP_FILTER · APP_INTERCEPTOR</text>
</svg>`;

/* SVG #5: Connection pool leak hitting PostgreSQL max_connections = 100. */
const poolLeakSvg = () => {
  let bars = '';
  for (let i = 0; i < 10; i++) {
    const h = (i + 1) * 14;
    const x = 42 + i * 48;
    const y = 212 - h;
    const fill = i < 6 ? '#e08a1e' : i < 9 ? '#d35400' : '#c0392b';
    bars += `<rect x="${x}" y="${y}" width="36" height="${h}" rx="4" fill="${fill}"/>`;
    if (i % 2 === 1) {
      const ly = i === 9 ? 63 : y - 8;
      bars += `<text x="${x + 18}" y="${ly}" text-anchor="middle" font-size="16" font-weight="800" fill="${fill}">${(i + 1) * 10}</text>`;
    }
  }
  let okBars = '';
  for (let i = 0; i < 5; i++) {
    const x = 800 + i * 54;
    okBars += `<rect x="${x}" y="194" width="36" height="18" rx="4" fill="#2f7d4f"/>`;
    okBars += `<text x="${x + 18}" y="184" text-anchor="middle" font-size="17" font-weight="800" fill="#1f6b40">0</text>`;
  }
  return `<svg viewBox="0 0 1110 256" width="1110" height="256" font-family="Arial">
    <rect x="8" y="6" width="734" height="244" rx="12" fill="#fdf0ee" stroke="#c0392b" stroke-width="2.5"/>
    <text x="375" y="34" text-anchor="middle" font-size="17" font-weight="800" fill="#a52a1d">max_connections = 100 (PostgreSQL default)</text>
    <line x1="28" y1="72" x2="720" y2="72" stroke="#c0392b" stroke-width="2.5" stroke-dasharray="8 6"/>
    <line x1="28" y1="212" x2="720" y2="212" stroke="#888" stroke-width="2"/>
    ${bars}
    <rect x="530" y="92" width="194" height="90" rx="10" fill="#c0392b"/>
    <text x="627" y="126" text-anchor="middle" font-size="18" font-weight="800" fill="#fff">File #11 fails!</text>
    <text x="627" y="151" text-anchor="middle" font-size="16" fill="#fde2e0">"too many clients"</text>
    <text x="627" y="172" text-anchor="middle" font-size="16" fill="#fde2e0">far from the leak</text>
    <text x="375" y="238" text-anchor="middle" font-size="16" fill="#555">10 files × DB_POOL=10 without app.close() exhausts the server</text>

    <rect x="762" y="6" width="340" height="244" rx="12" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
    <text x="932" y="44" text-anchor="middle" font-size="21" font-weight="800" fill="#1f6b40">With app.close()</text>
    <text x="932" y="74" text-anchor="middle" font-size="16" font-family="Menlo,monospace" fill="#555">afterAll(() =&gt; app.close())</text>
    <text x="932" y="114" text-anchor="middle" font-size="17" fill="#555">runs onModuleDestroy()</text>
    <text x="932" y="140" text-anchor="middle" font-size="17" fill="#555">and closes the Prisma pool</text>
    <line x1="786" y1="212" x2="1078" y2="212" stroke="#888" stroke-width="2"/>
    ${okBars}
    <text x="932" y="238" text-anchor="middle" font-size="16" font-weight="700" fill="#1f6b40">0 leaked connections</text>
  </svg>`;
};

/* SVG #6: Parallel workers colliding on a single shared database. */
const raceDbSvg = () => `<svg viewBox="0 0 1110 150" width="1110" height="150" font-family="Arial">
  <defs><marker id="arC" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#c0392b"/></marker></defs>
  <rect x="8" y="8" width="308" height="58" rx="10" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <text x="162" y="43" text-anchor="middle" font-size="18" font-weight="700" fill="#245077">Worker 1 · moc4.e2e.spec.ts</text>

  <rect x="8" y="84" width="308" height="58" rx="10" fill="#fff7ef" stroke="#e08a1e" stroke-width="2.5"/>
  <text x="162" y="119" text-anchor="middle" font-size="18" font-weight="700" fill="#b85a2b">Worker 2 · moc5.e2e.spec.ts</text>

  <path d="M318,37 L522,64" fill="none" stroke="#c0392b" stroke-width="3" marker-end="url(#arC)"/>
  <path d="M318,113 L522,86" fill="none" stroke="#c0392b" stroke-width="3" marker-end="url(#arC)"/>
  <text x="418" y="28" text-anchor="middle" font-size="16" font-weight="700" fill="#b85a2b">TRUNCATE + seed</text>
  <text x="418" y="136" text-anchor="middle" font-size="16" font-weight="700" fill="#b85a2b">TRUNCATE + seed</text>

  <rect x="528" y="22" width="232" height="106" rx="12" fill="#fdf0ee" stroke="#c0392b" stroke-width="3"/>
  <text x="644" y="64" text-anchor="middle" font-size="20" font-weight="800" fill="#a52a1d">1 shared test DB</text>
  <text x="644" y="96" text-anchor="middle" font-size="16" fill="#555">same 5 seed users</text>

  <line x1="762" y1="75" x2="804" y2="75" stroke="#c0392b" stroke-width="3" marker-end="url(#arC)"/>

  <rect x="810" y="22" width="292" height="106" rx="12" fill="#c0392b"/>
  <text x="956" y="64" text-anchor="middle" font-size="19" font-weight="800" fill="#fff">Unique constraint failed</text>
  <text x="956" y="96" text-anchor="middle" font-size="17" font-family="Menlo,monospace" fill="#fde2e0">users_email_key</text>
</svg>`;

/* SVG #7: Per-worker PostgreSQL databases via TEMPLATE + VITEST_POOL_ID. */
const perWorkerDbSvg = () => `<svg viewBox="0 0 1110 296" width="1110" height="296" font-family="Arial">
  <defs>
    <marker id="arB" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#336791"/></marker>
    <marker id="arO" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#e08a1e"/></marker>
  </defs>
  <rect x="8" y="10" width="332" height="276" rx="14" fill="#eef4fa" stroke="#336791" stroke-width="3"/>
  <text x="174" y="42" text-anchor="middle" font-size="20" font-weight="800" fill="#245077">1. global-setup.ts</text>
  <text x="174" y="66" text-anchor="middle" font-size="16" fill="#555">runs ONCE per test run</text>

  <rect x="26" y="82" width="296" height="72" rx="10" fill="#fff" stroke="#336791" stroke-width="2"/>
  <text x="174" y="112" text-anchor="middle" font-size="16" font-family="Menlo,monospace" font-weight="700" fill="#245077">prisma migrate deploy</text>
  <text x="174" y="138" text-anchor="middle" font-size="16" fill="#555">migrates template moc8_test</text>

  <line x1="174" y1="156" x2="174" y2="180" stroke="#336791" stroke-width="3" marker-end="url(#arB)"/>

  <rect x="26" y="186" width="296" height="82" rx="10" fill="#fff" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="174" y="214" text-anchor="middle" font-size="16" font-family="Menlo,monospace" font-weight="700" fill="#1f6b40">CREATE DATABASE …</text>
  <text x="174" y="238" text-anchor="middle" font-size="16" font-family="Menlo,monospace" fill="#1f6b40">TEMPLATE "moc8_test"</text>
  <text x="174" y="260" text-anchor="middle" font-size="16" fill="#555">clones 1..N in milliseconds</text>

  <line x1="342" y1="148" x2="436" y2="54" stroke="#336791" stroke-width="2.5" marker-end="url(#arB)"/>
  <line x1="342" y1="148" x2="436" y2="148" stroke="#336791" stroke-width="2.5" marker-end="url(#arB)"/>
  <line x1="342" y1="148" x2="436" y2="242" stroke="#336791" stroke-width="2.5" marker-end="url(#arB)"/>

  <rect x="442" y="16" width="240" height="76" rx="12" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="562" y="48" text-anchor="middle" font-size="19" font-family="Menlo,monospace" font-weight="800" fill="#1f6b40">moc8_test_w1</text>
  <text x="562" y="74" text-anchor="middle" font-size="16" fill="#555">isolated PostgreSQL DB</text>

  <rect x="442" y="110" width="240" height="76" rx="12" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="562" y="142" text-anchor="middle" font-size="19" font-family="Menlo,monospace" font-weight="800" fill="#1f6b40">moc8_test_w2</text>
  <text x="562" y="168" text-anchor="middle" font-size="16" fill="#555">isolated PostgreSQL DB</text>

  <rect x="442" y="204" width="240" height="76" rx="12" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="562" y="236" text-anchor="middle" font-size="19" font-family="Menlo,monospace" font-weight="800" fill="#1f6b40">moc8_test_wN</text>
  <text x="562" y="262" text-anchor="middle" font-size="16" fill="#555">isolated PostgreSQL DB</text>

  <line x1="750" y1="54" x2="688" y2="54" stroke="#e08a1e" stroke-width="3" marker-end="url(#arO)"/>
  <line x1="750" y1="148" x2="688" y2="148" stroke="#e08a1e" stroke-width="3" marker-end="url(#arO)"/>
  <line x1="750" y1="242" x2="688" y2="242" stroke="#e08a1e" stroke-width="3" marker-end="url(#arO)"/>

  <rect x="754" y="16" width="348" height="76" rx="12" fill="#fff7ef" stroke="#e08a1e" stroke-width="2.5"/>
  <text x="928" y="48" text-anchor="middle" font-size="19" font-weight="800" fill="#b85a2b">Worker 1 · VITEST_POOL_ID=1</text>
  <text x="928" y="74" text-anchor="middle" font-size="16" fill="#555">db-reset.ts sets DATABASE_URL</text>

  <rect x="754" y="110" width="348" height="76" rx="12" fill="#fff7ef" stroke="#e08a1e" stroke-width="2.5"/>
  <text x="928" y="142" text-anchor="middle" font-size="19" font-weight="800" fill="#b85a2b">Worker 2 · VITEST_POOL_ID=2</text>
  <text x="928" y="168" text-anchor="middle" font-size="16" fill="#555">runs BEFORE importing AppModule</text>

  <rect x="754" y="204" width="348" height="76" rx="12" fill="#fff7ef" stroke="#e08a1e" stroke-width="2.5"/>
  <text x="928" y="236" text-anchor="middle" font-size="19" font-weight="800" fill="#b85a2b">Worker N · VITEST_POOL_ID=N</text>
  <text x="928" y="262" text-anchor="middle" font-size="16" fill="#555">parallel files, zero collisions</text>
</svg>`;

/* SVG #8: Measured duration & pass rate across 31 tests (7 files). */
const speedBarsSvg = () => `<svg viewBox="0 0 1110 156" width="1110" height="156" font-family="Arial">
  <text x="8" y="38" font-size="19" font-weight="700" fill="#555">Serial (1 DB)</text>
  <rect x="290" y="14" width="520" height="34" rx="6" fill="#8a8a8a"/>
  <text x="824" y="38" font-size="18" font-weight="700" fill="#555">8.71 s · 7/7 passed</text>

  <text x="8" y="88" font-size="19" font-weight="700" fill="#c0392b">Parallel (1 shared DB)</text>
  <rect x="290" y="64" width="227" height="34" rx="6" fill="#c0392b"/>
  <text x="532" y="88" font-size="18" font-weight="800" fill="#c0392b">3.81 s · 5/7 FAILED (users_email_key)</text>

  <text x="8" y="138" font-size="19" font-weight="700" fill="#1f6b40">Parallel (1 DB / worker)</text>
  <rect x="290" y="114" width="276" height="34" rx="6" fill="#2f7d4f"/>
  <text x="580" y="138" font-size="18" font-weight="800" fill="#1f6b40">4.62 s · 7/7 passed (~1.9× faster)</text>
</svg>`;

export const slides = lamDeck({ chuong: 'Chapter 8 — Testing Nest apps', bai: '8.3' }, [
  {
    cover: true,
    t: 'E2E tests that test the<br>app you actually ship',
    sub: 'Supertest, the same global setup as main.ts,<br>and a real PostgreSQL database.',
  },

  {
    t: 'What you will get from this lesson',
    giua: true,
    body: `${lessonMapSvg()}
${steps([
      `Why a bare ${c('createNestApplication()')} tests a <b>different app</b> than ${c('main.ts')} (400 vs 413)`,
      `One shared setup function (${c('cauHinhApp()')}) so <b>production and E2E match</b>`,
      `Why forgetting ${c('app.close()')} leaks Prisma pools until PostgreSQL hits ${c('max_connections = 100')}`,
      `<b>One PostgreSQL DB per Vitest worker</b> (${c('TEMPLATE')} + ${c('VITEST_POOL_ID')}) for fast, green parallel runs`,
      `E2E testing <b>Fastify</b> with ${c('app.inject()')} — and why ${c('app.init()')} is what really matters`,
    ])}
${box('Scope', `Supertest basics live in the Testing course (Lesson 5.1). Here we focus on the <b>NestJS-specific wiring</b>, measured on the real ${c('lab-booking')} project.`, 'lam')}`,
  },

  {
    t: 'Everyday analogy: a dress rehearsal',
    body: `${rehearsalSvg()}
<p style="font-size:22px;margin:0">An E2E test in Nest builds the whole ${c('AppModule')}, sends real HTTP requests with <b>supertest</b>, and runs every guard, pipe, and filter — the <b>only</b> test that catches wiring mistakes.</p>
${two(
  box('What it catches', 'Wrong guard order, missing global pipes, exception filters, body limits, and real PostgreSQL constraints.', 'xanh'),
  box('Where suites start to lie', `Skipping ${c('main.ts')} setup and sharing one database across parallel test files.`, 'do2'),
)}`,
  },

  {
    t: 'What actually runs in a Nest E2E request',
    body: `${e2ePipelineSvg()}
${bang(
  ['Test layer', 'Express / HTTP config', 'Guards · Pipes · Filters', 'PostgreSQL'],
  [
    ['Unit test (8.1)', 'None', 'Mocked or skipped', 'Mocked (fake 23P01)'],
    ['Bare E2E (AppModule)', 'Express defaults (100 KB, proxy=false)', `Runs (${c('APP_*')} only)`, 'Real DB'],
    ['Full E2E (taoApp)', `Exact ${c('main.ts')} setup (16 KB, proxy)`, 'Runs (identical to prod)', 'Real DB (per worker)'],
  ],
  { crit: true, co: 19, hl: [2] },
)}`,
  },

  {
    t: '1. What main.ts does that the test does not',
    body: `${ts(`// b83/main-khac.e2e.spec.ts — bare createNestApplication() never runs main.ts
const to = { email: 'an@uni.edu', password: 'x'.repeat(50_000) }; // ~50 KB; BODY_LIMIT = 16kb
it('createNestApplication trần', async () => {
  const m = await Test.createTestingModule({ imports: [AppModule] }).compile();
  const app = m.createNestApplication<NestExpressApplication>({ logger: false }); await app.init();
  const r = await request(app.getHttpServer()).post('/auth/login').send(to);
  console.log('test (không main.ts) → POST /auth/login 50 KB:', r.status, r.body.errors ?? r.body.detail);
  console.log('trust proxy =', app.getHttpAdapter().getInstance().get('trust proxy'));
  await app.close();
});`, { sm: true, hl: [5, 6] })}
${term(` RUN  v4.1.12 /home/sv/app
test (không main.ts) → POST /auth/login 50 KB: 400 [ 'password must be shorter than or equal to 128 characters' ]
trust proxy = false
 ✓ src/thu/b83/main-khac.e2e.spec.ts > createNestApplication trần 134ms`, { sm: true, hl: [2, 3], title: 'vitest · bare createNestApplication' })}
${term(`$ curl -s -XPOST localhost:41811/auth/login -H 'content-type: application/json' \\
  --data @to.json | jq -c '{status, detail}'
{"status":413,"detail":"request entity too large"}`, { sm: true, hl: [3], title: 'production · node dist/main.js' })}`,
  },

  {
    t: 'Why the test says 400 while production says 413',
    body: `${diff400vs413Svg()}
${two(
  box('Danger of a lying test', `A test asserting <b>"body &gt; 16 KB ⇒ 413"</b> turns red while production is right — someone "fixes" it by deleting the test. Per-IP rate-limit tests also run with ${c('trust proxy = false')}.`, 'do2'),
  box('Why ValidationPipe still ran', `Since milestone 4, ${c('ValidationPipe')} is registered via ${c('APP_PIPE')} inside ${c('AppModule')} — not ${c('app.useGlobalPipes()')} in ${c('main.ts')} — for this exact reason.`, 'lam'),
)}`,
  },

  {
    t: '2. The fix: one shared setup function cauHinhApp()',
    body: `${sharedSetupSvg()}
${ts(`// setup-app.ts — ALL app-level config in one place; main.ts and E2E tests both call it
import type { NestExpressApplication } from '@nestjs/platform-express';
import { ConfigService } from '@nestjs/config';
import type { Env } from './config/env.schema.js';

export function cauHinhApp(app: NestExpressApplication) {
  const c: ConfigService<Env, true> = app.get(ConfigService);
  app.useBodyParser('json', { limit: c.get('BODY_LIMIT', { infer: true }) });
  app.set('trust proxy', c.get('TRUST_PROXY', { infer: true })); // 0 = no proxy; 1 = behind 1 nginx
  app.enableShutdownHooks();
  return app;
}`, { sm: true, hl: [8, 9, 10] })}`,
  },

  {
    t: 'taoApp() matches production: 400 → 413',
    body: `${ts(`// tao-app.ts — same AppModule, same cauHinhApp(); only override Clock (and optional edits)
export async function taoApp(
  dongHo: { now(): Date } = { now: () => new Date('2026-12-01T00:00:00Z') },
  sua: (b: TestingModuleBuilder) => TestingModuleBuilder = (b) => b,
) {
  const { AppModule } = await import('../app.module.js');
  const m = await sua(Test.createTestingModule({ imports: [AppModule] })
    .overrideProvider(Clock).useValue(dongHo)).compile();
  const app = cauHinhApp(m.createNestApplication<NestExpressApplication>({ logger: false }));
  await app.init();
  return app;
}`, { sm: true, hl: [9] })}
${term(` RUN  v4.1.12 /home/sv/app
test (không main.ts) → POST /auth/login 50 KB: 400 [ 'password must be shorter than or equal to 128 characters' ]
trust proxy = false
test (taoApp)        → POST /auth/login 50 KB: 413 request entity too large
 ✓ src/thu/b83/main-khac.e2e.spec.ts > createNestApplication trần 123ms
 ✓ src/thu/b83/main-khac.e2e.spec.ts > sau khi sửa: taoApp() gọi cauHinhApp() như main.ts 37ms`, { sm: true, hl: [4] })}`,
  },

  {
    t: 'Where does each global setting belong?',
    body: `${bang(
      ['Layer', 'What belongs here', 'In main.ts?', 'In E2E tests?'],
      [
        [c('AppModule'), `${c('APP_PIPE')}, ${c('APP_GUARD')}, ${c('APP_FILTER')}, ${c('APP_INTERCEPTOR')}`, 'Yes (auto)', 'Yes (auto)'],
        [c('cauHinhApp()'), `${c('BODY_LIMIT')}, ${c('TRUST_PROXY')}, ${c('enableShutdownHooks()')}`, 'Yes (called)', `Yes (via ${c('taoApp()')})`],
        [c('main.ts') + ' only', `${c('app.listen(PORT)')}, Swagger UI, production ${c('Logger')}`, 'Yes', '<span class="do">No</span> (no open port)'],
      ],
      { crit: true, co: 19 },
    )}
${two(
  ts(`// main.ts — delegates shared config to cauHinhApp()
async function bootstrap() {
  const app = await NestFactory.create<NestExpressApplication>(
    AppModule, { bufferLogs: true });
  app.useLogger(app.get(Logger));
  const c: ConfigService<Env, true> = app.get(ConfigService);
  cauHinhApp(app);           // body limit, proxy, shutdown
  if (c.get('SWAGGER', { infer: true })) { /* Swagger */ }
  await app.listen(c.get('PORT', { infer: true }));
}`, { sm: true, hl: [7] }),
  box('The rule', `Anything that changes <b>HTTP behaviour</b> goes into ${c('AppModule')} or ${c('cauHinhApp()')}.<br><br>${c('main.ts')} keeps only what tests must <b>not</b> do: listening on a port, Swagger, and the production logger.`, 'xanh'),
  'r64',
)}`,
  },

  {
    t: '3. Forgetting app.close(): leaking DB connections',
    body: `${ts(`// b83/quen-close.e2e.spec.ts — count active PostgreSQL connections after each app
const dem = async () => {
  const c = new pg.Client({ connectionString: process.env.DATABASE_URL }); await c.connect();
  const { rows } = await c.query(
    \`SELECT count(*)::int - 1 AS n FROM pg_stat_activity WHERE datname = current_database()\`);
  await c.end(); return rows[0].n;
};
// 5 apps WITHOUT close():  for (i = 0..4) { app = await taoApp(); GET /rooms; ds.push(await dem()); }
// 5 apps WITH    close():  for (i = 0..4) { app = await taoApp(); GET /rooms; await app.close(); ... }`, { sm: true, hl: [8, 9] })}
${term(` RUN  v4.1.12 /home/sv/app
quên close — kết nối sau mỗi app: 1 → 2 → 3 → 4 → 5
 ✓ src/thu/b83/quen-close.e2e.spec.ts > 5 app, không close 759ms
có close     — kết nối thêm sau mỗi app: 0 → 0 → 0 → 0 → 0
 ✓ src/thu/b83/quen-close.e2e.spec.ts > 5 app, có close 234ms`, { sm: true, hl: [2, 4] })}
${box('Always close', `Write ${c('afterAll(() => app.close())')} in every E2E suite — it triggers ${c('onModuleDestroy')} and closes the Prisma connection pool.`, 'xanh')}`,
  },

  {
    t: 'How leaked pools blow up far from the bug',
    body: `${poolLeakSvg()}
${two(
  box('Vitest masks the hang', `Vitest kills worker processes at the end, so a missing ${c('close()')} hides as a slow leak (whereas <b>Jest</b> hangs outright — Lesson 8.4). A booking test with 20 parallel requests opens up to ${c('DB_POOL=10')}.`, ''),
  box('Notice the speed too', `Closing each app dropped the 5-app loop from <b>759 ms</b> to <b>234 ms</b> — over 3× faster, with zero leftover pools to break unrelated files later.`, 'xanh'),
)}`,
  },

  {
    t: '4. Parallel files on one database: real flakiness',
    body: `${term(`$ npx vitest run --fileParallelism
 FAIL  src/common/moc4.e2e.spec.ts [ src/common/moc4.e2e.spec.ts ]
 FAIL  src/common/moc5.e2e.spec.ts [ src/common/moc5.e2e.spec.ts ]
 FAIL  src/common/moc6.e2e.spec.ts [ src/common/moc6.e2e.spec.ts ]
 FAIL  src/common/moc7.e2e.spec.ts [ src/common/moc7.e2e.spec.ts ]
 FAIL  src/bookings/bookings.service.spec.ts [ src/bookings/bookings.service.spec.ts ]
Unique constraint failed on the constraint: \`users_email_key\`
 ❯ src/test/db-reset.ts:11:41
 Test Files  5 failed | 2 passed (7)
      Tests  8 passed | 23 skipped (31)
   Duration  3.81s (transform 1.13s, setup 4.73s, import 4.43s, tests 2.49s, environment 1ms)`, { sm: true, hl: [7, 9] })}
${raceDbSvg()}
<p style="font-size:21px;margin:0"><b>5 of 7 files fail before running a single test</b> — and which files fail changes from run to run. Fix isolation, not speed.</p>`,
  },

  {
    t: 'Fix: one PostgreSQL database per Vitest worker',
    body: `${perWorkerDbSvg()}
${two(
  box('Why TEMPLATE is fast', `PostgreSQL copies an already-migrated database with ${c('CREATE DATABASE x TEMPLATE y')} in milliseconds — no re-running Prisma migrations for every worker.`, 'xanh'),
  box('Critical load order', `${c('DATABASE_URL')} must be set in ${c('setupFiles')} <b>before</b> the test file imports ${c('AppModule')}, because ${c('ConfigModule')} reads it at import time.`, 'do2'),
)}`,
  },

  {
    t: 'Per-worker DBs: global-setup.ts & db-reset.ts',
    body: `${ts(`// global-setup.ts — runs ONCE before all test files
export default async function setup() {
  const url = process.env.DATABASE_URL_TEST;
  if (!url) throw new Error('Thiếu DATABASE_URL_TEST — … (KHÔNG trỏ DB dev)');
  execSync('npx prisma migrate deploy', { stdio: 'pipe', env: { ...process.env, DATABASE_URL: url } });
  const u = new URL(url), mau = u.pathname.slice(1);
  const pgUrl = Object.assign(new URL(url), { pathname: '/postgres' });
  const c = new pg.Client({ connectionString: pgUrl.toString() }); await c.connect();
  for (let i = 1; i <= availableParallelism(); i++) {
    await c.query(\`DROP DATABASE IF EXISTS "\${mau}_w\${i}" WITH (FORCE)\`);
    await c.query(\`CREATE DATABASE "\${mau}_w\${i}" TEMPLATE "\${mau}"\`);
  } await c.end();
}`, { sm: true, hl: [4, 10, 11] })}
${two(
  ts(`// db-reset.ts (setupFiles) — BEFORE AppModule import
const u = new URL(process.env.DATABASE_URL_TEST!);
u.pathname += \`_w\${process.env.VITEST_POOL_ID}\`;
process.env.DATABASE_URL = u.toString();`, { sm: true, hl: [3, 4] }),
  box('Fail fast with a clear error', `Old setup ran ${c('prisma migrate deploy')} with ${c("stdio: 'ignore'")} and died with unreadable ${c('Command failed')} when ${c('DATABASE_URL_TEST')} was missing.`, 'lam'),
  'r64',
)}`,
  },

  {
    t: 'Measured: 7/7 green and nearly 2× faster',
    body: `${term(` RUN  v4.1.12 /home/sv/app
 ✓ src/config/env.schema.spec.ts (4 tests) 287ms
 ✓ src/common/pipeline.e2e.spec.ts (4 tests) 625ms
 ✓ src/common/moc5.e2e.spec.ts (2 tests) 659ms
 ✓ src/bookings/bookings.service.spec.ts (3 tests) 678ms
 ✓ src/common/moc4.e2e.spec.ts (5 tests) 703ms
 ✓ src/common/moc6.e2e.spec.ts (3 tests) 970ms
 ✓ src/common/moc7.e2e.spec.ts (10 tests) 1380ms
 Test Files  7 passed (7)
      Tests  31 passed (31)
   Duration  4.62s (transform 2.55s, setup 4.71s, import 5.15s, tests 5.30s, environment 1ms)`, { sm: true, hl: [9, 11] })}
${speedBarsSvg()}
<p style="font-size:20px;margin:0">Same 31 tests across 7 files: parallel execution drops runtime from <b>8.71 s</b> to <b>4.62 s</b> with <b>zero flakiness</b>.</p>`,
  },

  {
    t: '5. Fastify: app.inject() instead of supertest',
    body: `${ts(`@Controller() class C { @Get('ping') ping() { return { ok: true }; } }
@Module({ controllers: [C] }) class M {}
const tao = async () => {
  const m = await Test.createTestingModule({ imports: [M] }).compile();
  return m.createNestApplication<NestFastifyApplication>(new FastifyAdapter(), { logger: false });
};
// 1) await app.init(); await app.getHttpAdapter().getInstance().ready();  → app.inject(...)
// 2) await app.init();  /* no ready() */                                  → app.inject(...)
// 3) /* forgot app.init() */                                              → app.inject(...)`, { sm: true, hl: [5, 8, 9] })}
${term(` RUN  v4.1.12 /home/sv/app
có ready(): 200 {"ok":true}
không ready(): 200 {"ok":true}
quên init(): 404 {"message":"Route GET:/ping not found","error":"Not Found","statusCode":404}
 Test Files  1 passed (1)`, { sm: true, hl: [3, 4] })}
${two(
  box('Nest 12 + Fastify 5', `Older guides require ${c('getInstance().ready()')}. Measured here: <b>not needed</b> — ${c('inject()')} waits for Fastify itself, with no open port.`, 'lam'),
  box('What actually breaks', `Forgetting ${c('await app.init()')}: routes are not registered yet, so every request returns a confident <b>404</b>.`, 'do2'),
)}`,
  },

  {
    t: 'Common E2E traps — and how teams fix flaky CI',
    body: `${vsd(
      `<ul style="font-size:20px">
<li>Using bare ${c('createNestApplication()')} — body limits and ${c('trust proxy')} silently differ from ${c('main.ts')}</li>
<li>Skipping ${c('afterAll(() => app.close())')} — Prisma pools pile up until another file hits ${c('max_connections = 100')}</li>
<li>Running parallel files on one DB, or setting ${c('DATABASE_URL')} after ${c('AppModule')} is imported</li>
<li>Forgetting ${c('await app.init()')} before ${c('app.inject()')} on Fastify</li>
</ul>`,
      `<ul style="font-size:20px">
<li>Put HTTP config in ${c('AppModule')} (${c('APP_*')}) or ${c('cauHinhApp()')}; call ${c('taoApp()')} in every E2E test</li>
<li>Always ${c('afterAll(() => app.close())')} so ${c('onModuleDestroy')} closes every pool cleanly</li>
<li>Clone per-worker DBs with ${c('TEMPLATE')} in ${c('globalSetup')} and assign ${c('VITEST_POOL_ID')} in ${c('setupFiles')}</li>
<li>Call ${c('await app.init()')} before ${c('app.inject()')} (no open port)</li>
</ul>`,
    )}
${box('💼 On the job — fixing a flaky CI job', `When a team says <i>"CI e2e is red sometimes, re-run and it's green"</i>, nobody trusts it. Look first for <b>shared state</b>: one DB for parallel jobs, leftover rows from earlier tests, or a real clock. Proper isolation often turns a flaky <b>20-minute</b> job into a reliable <b>5-minute</b> one — a visible win in your first month.`, 'lam')}`,
  },

  {
    t: 'Exercise (20 min): ten students click "Book" at once',
    body: `<p style="font-size:20px;margin:0"><b>Task:</b> 10 concurrent ${c('POST /bookings')} (An &amp; Bình, same slot) via ${c('taoApp()')} ⇒ <b>1×201</b>, <b>9×409</b>, <b>1</b> busy slot.</p>
${ts(`beforeAll(async () => { app = await taoApp(); }); afterAll(() => app.close());
it('10 request cùng khung ⇒ 1×201 + 9×409 BOOKING_CONFLICT', async () => {
  const ai = ['an', 'binh'] as const; // khung: roomId 1, 07:30–09:30+07:00, attendees 4
  const kq = await Promise.all(Array.from({ length: 10 }, (_, i) =>
    request(app.getHttpServer()).post('/bookings').set(bearer(app, ai[i % 2])).send(khung)));
  const nhan = (r: request.Response) =>
    \`\${r.status} \${r.status === 201 ? r.body.status : r.body.type.split('/').pop()}\`;
  const dem: Record<string, number> = {};
  for (const r of kq) dem[nhan(r)] = (dem[nhan(r)] ?? 0) + 1;
  expect(dem).toEqual({ '201 PENDING': 1, '409 BOOKING_CONFLICT': 9 });
  const ban = await request(app.getHttpServer()).get('/bookings/room/1').set(bearer(app, 'gv')).expect(200);
  expect(ban.body).toHaveLength(1);
});`, { sm: true, hl: [4, 5, 10] })}
${two(
  term(` RUN  v4.1.12 /home/sv/app
{ '201 PENDING': 1, '409 BOOKING_CONFLICT': 9 }
 ✓ src/thu/b83/bt.e2e.spec.ts > đặt đồng thời… 157ms`, { sm: true, hl: [2] }),
  box('Unit vs E2E', `Lesson 8.1 only checked "if DB returns ${c('23P01')} → 409"; this proves Postgres truly raises ${c('23P01')} under real concurrency.`, 'xanh'),
  'r64',
)}`,
  },

  {
    t: 'Key terms to remember',
    giua: true,
    body: `${icards([
      [iconSvg('<rect x="3" y="4" width="18" height="14" rx="2"/><path d="M8 21h8M12 18v3"/>', '#336791'), 'createNestApplication', `Builds an HTTP app from a testing module — <b>without</b> running ${c('main.ts')}.`],
      [iconSvg('<circle cx="12" cy="12" r="3"/><path d="M12 2v3M12 19v3M4.9 4.9l2.1 2.1M17 17l2.1 2.1M2 12h3M19 12h3M4.9 19.1L7 17M17 7l2.1-2.1"/>', '#2f7d4f'), 'cauHinhApp()', `The one place for app-level settings, called by both ${c('main.ts')} and E2E tests.`],
      [iconSvg('<path d="M4 6h16M4 12h16M4 18h10"/><circle cx="19" cy="18" r="2"/>', '#e08a1e'), 'globalSetup / setupFiles', 'Once per run (migrate & clone DBs) / before each test file (env & seed).'],
      [iconSvg('<rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/>', '#b85a2b'), 'VITEST_POOL_ID', 'Worker number running the current file — the key for one DB per worker.'],
      [iconSvg('<ellipse cx="12" cy="5" rx="8" ry="3"/><path d="M4 5v14c0 1.7 3.6 3 8 3s8-1.3 8-3V5M4 12c0 1.7 3.6 3 8 3s8-1.3 8-3"/>', '#336791'), 'TEMPLATE database', `${c('CREATE DATABASE … TEMPLATE')} clones a migrated DB in milliseconds.`],
      [iconSvg('<path d="M13 2L4 14h7l-1 8 9-12h-7z"/>', '#2f7d4f'), 'app.inject()', `Fastify's in-process request — the Fastify counterpart of supertest.`],
    ], 3, { fs: 19 })}
${box('Related lessons in the Testing course', '<b>5.1 Supertest</b> (no open port) · <b>4.3 Testcontainers</b> (spin up Postgres per run) · <b>4.4 Isolation</b> (transaction vs truncate) · <b>8.3 Flaky tests</b> (shared state).', 'lam')}`,
  },

  {
    t: 'Check yourself & interview prep',
    giua: true,
    body: `<ol style="font-size:23px">
<li>What is the difference between your E2E app and production — and how do you eliminate it?</li>
<li>How do you isolate E2E tests that run in parallel against a real PostgreSQL database?</li>
<li>Why can a test suite hang or fail later with <b>"too many clients"</b>?</li>
<li>How do you E2E-test a Fastify-based Nest app without opening a network port?</li>
</ol>
${box('Answers', `<b>1)</b> Everything configured in ${c('main.ts')}. Move global rules into ${c('AppModule')} (${c('APP_*')}) or a shared ${c('cauHinhApp()')} called by both ${c('main.ts')} and ${c('taoApp()')}.<br><b>2)</b> Dedicated test DB, reset per file, plus <b>one DB per parallel worker</b> via ${c('TEMPLATE')} + ${c('VITEST_POOL_ID')} (or rolled-back transactions).<br><b>3)</b> A forgotten ${c('app.close()')} keeps Prisma pools open; ${c('afterAll(() => app.close())')} triggers ${c('onModuleDestroy')}.<br><b>4)</b> Call ${c('await app.init()')} then ${c('app.inject({ method, url })')} — no port is bound.`, 'xanh')}`,
  },

  {
    t: 'Summary',
    giua: true,
    body: `<ul style="font-size:25px">
<li>An E2E app is <b>not</b> production unless ${c('main.ts')} and tests share one setup function (${c('cauHinhApp()')})</li>
<li>Measured: 50 KB body ⇒ <b>400</b> in bare test, <b>413</b> in production; fixed via ${c('taoApp()')}</li>
<li>Always ${c('afterAll(() => app.close())')} — leaked Prisma pools break unrelated tests later</li>
<li>Parallel files need isolated DBs: <b>5/7 red</b> on 1 DB → <b>7/7 green</b> &amp; ~2× faster (<b>4.62 s</b> vs 8.71 s)</li>
<li>Fastify: ${c('app.inject()')} after ${c('app.init()')} (${c('ready()')} not needed on Nest 12 + Fastify 5)</li>
</ul>
${box('Next & docs', '<b>Lesson 8.4</b> — test runners, open handles &amp; why Jest hangs when an app is not closed.<br>Docs: <b>docs.nestjs.com/fundamentals/testing</b> · <b>vitest.dev/guide/parallelism</b><br><b>postgresql.org/docs/16/manage-ag-templatedbs.html</b>', 'lam')}`,
  },
]);
