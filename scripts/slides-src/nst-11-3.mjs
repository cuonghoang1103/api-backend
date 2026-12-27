/**
 * nst-11-3 — NestJS · Chapter 11 — Production · Lesson 11.3
 * "CI with GitHub Actions: lint, unit, e2e with a Postgres service, build image"
 * Source: ngu-canh/bai-web.html (lab-booking ci.yml + real local runner outputs).
 */
import { lamDeck, yml, term, bang, two, box, steps, cards, icards, iconSvg, vsd, c } from './_nst-chung.mjs';

export const deck = {
  key: 'nst-11-3',
  code: 'NEST 11.3',
  title: 'CI with GitHub Actions: lint, unit, e2e & image build',
  sub: 'NestJS + Prisma + Vitest · real Postgres & Redis services · three real red runs',
};

/* SVG 1 — Everyday analogy: factory exit quality gate (Slide 3). */
const factoryGate = () => `<svg viewBox="0 0 1110 245" width="1110" height="245" font-family="Arial">
  <defs>
    <marker id="fgA" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#b85a2b"/></marker>
    <marker id="fgG" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#2f7d4f"/></marker>
  </defs>
  <rect x="10" y="198" width="925" height="14" rx="7" fill="#555"/>
  <circle cx="55" cy="226" r="10" fill="#8a8a8a"/><circle cx="195" cy="226" r="10" fill="#8a8a8a"/>
  <circle cx="335" cy="226" r="10" fill="#8a8a8a"/><circle cx="475" cy="226" r="10" fill="#8a8a8a"/>
  <circle cx="615" cy="226" r="10" fill="#8a8a8a"/><circle cx="755" cy="226" r="10" fill="#8a8a8a"/>
  <circle cx="895" cy="226" r="10" fill="#8a8a8a"/>
  <rect x="15" y="18" width="208" height="168" rx="12" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <text x="119" y="50" text-anchor="middle" font-size="19" font-weight="800" fill="#336791">1 · Labels</text>
  <text x="119" y="88" text-anchor="middle" font-size="17" font-weight="700" fill="#262626" font-family="Menlo,monospace">lint + typecheck</text>
  <text x="119" y="122" text-anchor="middle" font-size="16" fill="#555">syntax &amp; types match</text>
  <circle cx="119" cy="158" r="10" fill="#2f7d4f"/>
  <line x1="223" y1="102" x2="244" y2="102" stroke="#b85a2b" stroke-width="3" marker-end="url(#fgA)"/>
  <rect x="247" y="18" width="208" height="168" rx="12" fill="#fff7ef" stroke="#e08a1e" stroke-width="2.5"/>
  <text x="351" y="50" text-anchor="middle" font-size="19" font-weight="800" fill="#b85a2b">2 · Parts</text>
  <text x="351" y="88" text-anchor="middle" font-size="17" font-weight="700" fill="#262626" font-family="Menlo,monospace">npm run test:unit</text>
  <text x="351" y="122" text-anchor="middle" font-size="16" fill="#555">each piece works</text>
  <circle cx="351" cy="158" r="10" fill="#2f7d4f"/>
  <line x1="455" y1="102" x2="476" y2="102" stroke="#b85a2b" stroke-width="3" marker-end="url(#fgA)"/>
  <rect x="479" y="18" width="214" height="168" rx="12" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="586" y="50" text-anchor="middle" font-size="19" font-weight="800" fill="#1f6b40">3 · Power &amp; water</text>
  <text x="586" y="88" text-anchor="middle" font-size="16" font-weight="700" fill="#262626" font-family="Menlo,monospace">e2e + Postgres/Redis</text>
  <text x="586" y="122" text-anchor="middle" font-size="16" fill="#555">assembled with real DB</text>
  <circle cx="586" cy="158" r="10" fill="#2f7d4f"/>
  <line x1="693" y1="102" x2="714" y2="102" stroke="#b85a2b" stroke-width="3" marker-end="url(#fgA)"/>
  <rect x="717" y="18" width="208" height="168" rx="12" fill="#fff7ef" stroke="#b85a2b" stroke-width="2.5"/>
  <text x="821" y="50" text-anchor="middle" font-size="19" font-weight="800" fill="#b85a2b">4 · Plug in</text>
  <text x="821" y="88" text-anchor="middle" font-size="17" font-weight="700" fill="#262626" font-family="Menlo,monospace">image smoke test</text>
  <text x="821" y="122" text-anchor="middle" font-size="16" fill="#555">boxed app boots</text>
  <circle cx="821" cy="158" r="10" fill="#2f7d4f"/>
  <line x1="925" y1="102" x2="948" y2="102" stroke="#2f7d4f" stroke-width="3.5" marker-end="url(#fgG)"/>
  <rect x="952" y="34" width="148" height="152" rx="14" fill="#2f7d4f"/>
  <text x="1026" y="88" text-anchor="middle" font-size="36">🚚</text>
  <text x="1026" y="128" text-anchor="middle" font-size="19" font-weight="800" fill="#fff">Ready to ship</text>
  <text x="1026" y="156" text-anchor="middle" font-size="16" fill="#d8f3e2">merge allowed</text>
</svg>`;

/* SVG 2 — Three-job pipeline DAG (Slide 4). */
const pipelineDag = () => `<svg viewBox="0 0 1110 292" width="1110" height="292" font-family="Arial">
  <defs><marker id="pdA" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#b85a2b"/></marker></defs>
  <rect x="8" y="92" width="184" height="106" rx="12" fill="#fff7ef" stroke="#e08a1e" stroke-width="2.5"/>
  <text x="100" y="126" text-anchor="middle" font-size="19" font-weight="800" fill="#b85a2b">push (main)</text>
  <text x="100" y="154" text-anchor="middle" font-size="18" font-weight="700" fill="#404040">pull_request</text>
  <text x="100" y="182" text-anchor="middle" font-size="16" fill="#666" font-family="Menlo,monospace">contents: read</text>
  <path d="M192,145 L218,145 L218,74 L248,74" fill="none" stroke="#b85a2b" stroke-width="3" marker-end="url(#pdA)"/>
  <path d="M192,145 L218,145 L218,218 L248,218" fill="none" stroke="#b85a2b" stroke-width="3" marker-end="url(#pdA)"/>
  <rect x="252" y="14" width="404" height="118" rx="12" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <text x="272" y="46" font-size="21" font-weight="800" fill="#336791">Job 1: kiem</text>
  <text x="638" y="45" text-anchor="end" font-size="16" font-weight="700" fill="#666">no DB · 10 min</text>
  <text x="272" y="78" font-size="17" fill="#262626" font-family="Menlo,monospace">npm ci → prisma generate</text>
  <text x="272" y="108" font-size="17" fill="#404040">lint · typecheck · 5 unit tests</text>
  <rect x="252" y="156" width="404" height="122" rx="12" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="272" y="188" font-size="21" font-weight="800" fill="#1f6b40">Job 2: e2e</text>
  <text x="638" y="187" text-anchor="end" font-size="16" font-weight="700" fill="#666">services · 15 min</text>
  <text x="272" y="220" font-size="17" fill="#404040">postgres:16 + redis:7-alpine (healthy)</text>
  <text x="272" y="250" font-size="17" fill="#262626" font-family="Menlo,monospace">npm ci → generate → test:db (46)</text>
  <path d="M656,74 L708,74 L708,145 L770,145" fill="none" stroke="#b85a2b" stroke-width="3" marker-end="url(#pdA)"/>
  <path d="M656,218 L708,218 L708,145" fill="none" stroke="#b85a2b" stroke-width="3"/>
  <rect x="668" y="126" width="90" height="38" rx="8" fill="#fff" stroke="#e08a1e" stroke-width="2"/>
  <text x="713" y="151" text-anchor="middle" font-size="16" font-weight="800" fill="#b85a2b">needs</text>
  <rect x="774" y="54" width="328" height="180" rx="12" fill="#fff7ef" stroke="#b85a2b" stroke-width="2.5"/>
  <text x="794" y="88" font-size="21" font-weight="800" fill="#b85a2b">Job 3: anh</text>
  <text x="1084" y="87" text-anchor="end" font-size="16" font-weight="700" fill="#666">15 min</text>
  <text x="794" y="122" font-size="17" fill="#262626" font-family="Menlo,monospace">docker build :github.sha</text>
  <text x="794" y="152" font-size="17" fill="#404040">assert Config.User = node</text>
  <text x="794" y="182" font-size="17" fill="#404040">compose --wait + 2 probes</text>
  <text x="794" y="212" font-size="16" fill="#a52a1d" font-family="Menlo,monospace">if: failure() → logs --tail 80</text>
</svg>`;

/* SVG 3 — Service containers sharing the runner network namespace (Slide 7). */
const svcNet = () => `<svg viewBox="0 0 1110 176" width="1110" height="176" font-family="Arial">
  <defs>
    <marker id="snA" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#336791"/></marker>
    <marker id="snB" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#b85a2b"/></marker>
  </defs>
  <rect x="6" y="6" width="1098" height="164" rx="14" fill="#fafafa" stroke="#8a8a8a" stroke-width="2" stroke-dasharray="8 5"/>
  <text x="26" y="32" font-size="17" font-weight="800" fill="#555">Shared runner network namespace — service ports map directly to localhost</text>
  <rect x="28" y="48" width="320" height="104" rx="12" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <text x="188" y="82" text-anchor="middle" font-size="20" font-weight="800" fill="#336791">Job e2e (node:22)</text>
  <text x="188" y="110" text-anchor="middle" font-size="17" fill="#262626" font-family="Menlo,monospace">npm run test:db</text>
  <text x="188" y="136" text-anchor="middle" font-size="16" fill="#555">46 Vitest db tests</text>
  <line x1="348" y1="80" x2="546" y2="74" stroke="#336791" stroke-width="3" marker-end="url(#snA)"/>
  <text x="447" y="66" text-anchor="middle" font-size="16" font-weight="700" fill="#336791" font-family="Menlo,monospace">localhost:5432</text>
  <line x1="348" y1="120" x2="546" y2="128" stroke="#b85a2b" stroke-width="3" marker-end="url(#snB)"/>
  <text x="447" y="148" text-anchor="middle" font-size="16" font-weight="700" fill="#b85a2b" font-family="Menlo,monospace">localhost:6379</text>
  <rect x="552" y="46" width="530" height="50" rx="10" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="572" y="77" font-size="18" font-weight="800" fill="#1f6b40">postgres:16</text>
  <text x="716" y="77" font-size="16" fill="#404040" font-family="Menlo,monospace">pg_isready -U ci (2s × 20)</text>
  <rect x="552" y="106" width="530" height="50" rx="10" fill="#fff7ef" stroke="#e08a1e" stroke-width="2.5"/>
  <text x="572" y="137" font-size="18" font-weight="800" fill="#b85a2b">redis:7-alpine</text>
  <text x="716" y="137" font-size="16" fill="#404040" font-family="Menlo,monospace">redis-cli ping (2s × 20)</text>
</svg>`;

/* SVG 4 — Measured timing bar chart (Slide 9). */
const timingBars = () => `<svg viewBox="0 0 1110 212" width="1110" height="212" font-family="Arial">
  <text x="8" y="24" font-size="19" font-weight="800" fill="#404040">Where the seconds go (real measured runs, cold npm cache)</text>
  <text x="8" y="79" font-size="20" font-weight="800" fill="#336791">kiem</text>
  <rect x="110" y="48" width="612" height="44" rx="6" fill="#e08a1e"/>
  <text x="416" y="76" text-anchor="middle" font-size="18" font-weight="800" fill="#fff">npm ci · 20.4 s</text>
  <rect x="724" y="48" width="27" height="44" rx="4" fill="#7d8b99"/>
  <rect x="753" y="48" width="81" height="44" rx="6" fill="#2f7d4f"/>
  <text x="793" y="76" text-anchor="middle" font-size="16" font-weight="800" fill="#fff">2.7 s</text>
  <text x="848" y="76" font-size="17" font-weight="700" fill="#333">24.0 s steps (unit: 0.5 s)</text>
  <text x="8" y="139" font-size="20" font-weight="800" fill="#1f6b40">e2e</text>
  <rect x="110" y="108" width="78" height="44" rx="6" fill="#336791"/>
  <text x="149" y="136" text-anchor="middle" font-size="16" font-weight="800" fill="#fff">2.6 s</text>
  <rect x="190" y="108" width="501" height="44" rx="6" fill="#e08a1e"/>
  <text x="440" y="136" text-anchor="middle" font-size="18" font-weight="800" fill="#fff">npm ci · 16.7 s</text>
  <rect x="693" y="108" width="33" height="44" rx="4" fill="#7d8b99"/>
  <rect x="728" y="108" width="201" height="44" rx="6" fill="#2f7d4f"/>
  <text x="828" y="136" text-anchor="middle" font-size="17" font-weight="800" fill="#fff">46 db · 6.7 s</text>
  <text x="944" y="136" font-size="17" font-weight="700" fill="#333">27.1 s total</text>
  <rect x="110" y="176" width="18" height="18" rx="4" fill="#e08a1e"/>
  <text x="136" y="191" font-size="16" fill="#404040">npm ci (dominates — cache npm first)</text>
  <rect x="446" y="176" width="18" height="18" rx="4" fill="#2f7d4f"/>
  <text x="472" y="191" font-size="16" fill="#404040">lint / tsc / tests</text>
  <rect x="616" y="176" width="18" height="18" rx="4" fill="#336791"/>
  <text x="642" y="191" font-size="16" fill="#404040">services healthy</text>
  <rect x="796" y="176" width="18" height="18" rx="4" fill="#7d8b99"/>
  <text x="822" y="191" font-size="16" fill="#404040">prisma generate (0.9–1.1 s)</text>
</svg>`;

/* SVG 5 — Laptop vs clean CI checkout (Slide 11). */
const laptopVsCi = () => `<svg viewBox="0 0 1110 150" width="1110" height="150" font-family="Arial">
  <rect x="8" y="6" width="516" height="138" rx="12" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="266" y="36" text-anchor="middle" font-size="20" font-weight="800" fill="#1f6b40">Your laptop ("works on my machine")</text>
  <rect x="38" y="50" width="456" height="36" rx="8" fill="#fff" stroke="#2f7d4f" stroke-width="2"/>
  <text x="266" y="74" text-anchor="middle" font-size="17" font-weight="700" fill="#1f6b40" font-family="Menlo,monospace">src/generated/prisma/  ✓ exists</text>
  <text x="266" y="120" text-anchor="middle" font-size="17" fill="#404040">Left over from last generate → tsc passes</text>
  <text x="555" y="82" text-anchor="middle" font-size="21" font-weight="800" fill="#8a8a8a">vs</text>
  <rect x="586" y="6" width="516" height="138" rx="12" fill="#fdf0ee" stroke="#c0392b" stroke-width="2.5"/>
  <text x="844" y="36" text-anchor="middle" font-size="20" font-weight="800" fill="#a52a1d">CI runner (clean git checkout)</text>
  <rect x="616" y="50" width="456" height="36" rx="8" fill="#fff" stroke="#c0392b" stroke-width="2"/>
  <text x="844" y="74" text-anchor="middle" font-size="17" font-weight="700" fill="#a52a1d" font-family="Menlo,monospace">src/generated/prisma/  ✗ .gitignored</text>
  <text x="844" y="120" text-anchor="middle" font-size="17" fill="#a52a1d">PrismaService loses booking/user/room → TS2339</text>
</svg>`;

/* SVG 6 — Hidden race condition timeline (Slide 12). */
const raceTimeline = () => `<svg viewBox="0 0 1110 212" width="1110" height="212" font-family="Arial">
  <rect x="8" y="6" width="1094" height="94" rx="12" fill="#f1f9f4" stroke="#9fd0b2" stroke-width="2"/>
  <text x="24" y="46" font-size="18" font-weight="800" fill="#1f6b40">Cold cache</text>
  <text x="24" y="70" font-size="16" fill="#555">(local run)</text>
  <rect x="160" y="18" width="116" height="30" rx="6" fill="#336791"/>
  <text x="218" y="39" text-anchor="middle" font-size="16" font-weight="700" fill="#fff">PG ~2 s</text>
  <circle cx="284" cy="33" r="6" fill="#2f7d4f"/>
  <text x="298" y="39" font-size="16" font-weight="700" fill="#1f6b40">ready early</text>
  <rect x="160" y="58" width="530" height="30" rx="6" fill="#e08a1e"/>
  <text x="425" y="79" text-anchor="middle" font-size="16" font-weight="700" fill="#fff">npm ci (19.5 s) — slow step hides the race</text>
  <rect x="698" y="58" width="210" height="30" rx="6" fill="#2f7d4f"/>
  <text x="803" y="79" text-anchor="middle" font-size="16" font-weight="700" fill="#fff">test:db ✓ 46 pass</text>
  <text x="922" y="79" font-size="16" font-weight="800" fill="#1f6b40">green by luck</text>
  <rect x="8" y="112" width="1094" height="94" rx="12" fill="#fdf0ee" stroke="#e3a59c" stroke-width="2"/>
  <text x="24" y="152" font-size="18" font-weight="800" fill="#a52a1d">Warm cache</text>
  <text x="24" y="176" font-size="16" fill="#555">(GitHub CI)</text>
  <line x1="244" y1="116" x2="244" y2="200" stroke="#c0392b" stroke-width="2.5" stroke-dasharray="5 4"/>
  <rect x="160" y="124" width="175" height="30" rx="6" fill="#336791"/>
  <text x="247" y="145" text-anchor="middle" font-size="16" font-weight="700" fill="#fff">PG still booting…</text>
  <circle cx="244" cy="154" r="4" fill="#c0392b"/>
  <rect x="160" y="164" width="76" height="30" rx="6" fill="#e08a1e"/>
  <text x="198" y="185" text-anchor="middle" font-size="16" font-weight="700" fill="#fff">fast</text>
  <rect x="244" y="164" width="246" height="30" rx="6" fill="#c0392b"/>
  <text x="367" y="185" text-anchor="middle" font-size="16" font-weight="700" fill="#fff">test:db ✗ refuses conn</text>
  <text x="506" y="185" font-size="17" font-weight="800" fill="#a52a1d">hits port 5432 too early → flaky red</text>
</svg>`;

/* SVG 7 — Smoke test locked door vs two probes (Slide 13). */
const smokeDoor = () => `<svg viewBox="0 0 1110 176" width="1110" height="176" font-family="Arial">
  <defs><marker id="sdA" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#c0392b"/></marker></defs>
  <rect x="8" y="10" width="286" height="62" rx="10" fill="#fdf0ee" stroke="#c0392b" stroke-width="2.5"/>
  <text x="151" y="36" text-anchor="middle" font-size="17" font-weight="800" fill="#a52a1d">Red #3 · smoke test</text>
  <text x="151" y="60" text-anchor="middle" font-size="16" fill="#404040" font-family="Menlo,monospace">curl :42150/health/ready</text>
  <line x1="294" y1="41" x2="352" y2="41" stroke="#c0392b" stroke-width="3" marker-end="url(#sdA)"/>
  <rect x="356" y="10" width="254" height="62" rx="10" fill="#fdf0ee" stroke="#c0392b" stroke-width="2.5"/>
  <text x="483" y="36" text-anchor="middle" font-size="17" font-weight="800" fill="#a52a1d">nginx (Lesson 11.5)</text>
  <text x="483" y="60" text-anchor="middle" font-size="16" fill="#404040">blocks /health/ on purpose</text>
  <line x1="610" y1="41" x2="668" y2="41" stroke="#c0392b" stroke-width="3" marker-end="url(#sdA)"/>
  <rect x="672" y="10" width="430" height="62" rx="10" fill="#c0392b"/>
  <text x="887" y="48" text-anchor="middle" font-size="18" font-weight="800" fill="#fff">HTTP 404 → curl: (22) · exit 22 (RED)</text>
  <rect x="8" y="94" width="538" height="72" rx="10" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="26" y="122" font-size="17" font-weight="800" fill="#1f6b40">Fix Probe 1 (inside api1): /health/ready → 200</text>
  <text x="26" y="150" font-size="16" fill="#404040" font-family="Menlo,monospace">docker compose exec -T api1 wget -qO- …</text>
  <rect x="564" y="94" width="538" height="72" rx="10" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <text x="582" y="122" font-size="17" font-weight="800" fill="#245077">Fix Probe 2 (via nginx LB): /rooms → 200</text>
  <text x="582" y="150" font-size="16" fill="#404040" font-family="Menlo,monospace">curl -fsS http://127.0.0.1:42150/rooms</text>
</svg>`;

/* SVG 8 — tj-actions/changed-files attack chain (Slide 14). */
const tjAttack = () => `<svg viewBox="0 0 1110 156" width="1110" height="156" font-family="Arial">
  <defs><marker id="tjA" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#c0392b"/></marker></defs>
  <rect x="8" y="14" width="248" height="128" rx="12" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <text x="132" y="48" text-anchor="middle" font-size="18" font-weight="800" fill="#336791">1 · Your workflow</text>
  <text x="132" y="84" text-anchor="middle" font-size="16" fill="#262626" font-family="Menlo,monospace">uses: tj-actions/…@v45</text>
  <text x="132" y="116" text-anchor="middle" font-size="16" fill="#555">tag = mutable pointer</text>
  <line x1="256" y1="78" x2="290" y2="78" stroke="#c0392b" stroke-width="3" marker-end="url(#tjA)"/>
  <rect x="294" y="14" width="248" height="128" rx="12" fill="#fff7ef" stroke="#e08a1e" stroke-width="2.5"/>
  <text x="418" y="48" text-anchor="middle" font-size="18" font-weight="800" fill="#b85a2b">2 · Tag hijacked</text>
  <text x="418" y="84" text-anchor="middle" font-size="16" fill="#262626">14–15 March 2025</text>
  <text x="418" y="116" text-anchor="middle" font-size="16" fill="#a52a1d">@v45 → malicious commit</text>
  <line x1="542" y1="78" x2="576" y2="78" stroke="#c0392b" stroke-width="3" marker-end="url(#tjA)"/>
  <rect x="580" y="14" width="248" height="128" rx="12" fill="#fdf0ee" stroke="#c0392b" stroke-width="2.5"/>
  <text x="704" y="48" text-anchor="middle" font-size="18" font-weight="800" fill="#a52a1d">3 · Runner executes</text>
  <text x="704" y="84" text-anchor="middle" font-size="16" fill="#262626">reads CI secrets</text>
  <text x="704" y="116" text-anchor="middle" font-size="16" fill="#a52a1d">prints them to logs</text>
  <line x1="828" y1="78" x2="862" y2="78" stroke="#c0392b" stroke-width="3" marker-end="url(#tjA)"/>
  <rect x="866" y="14" width="236" height="128" rx="12" fill="#c0392b"/>
  <text x="984" y="48" text-anchor="middle" font-size="18" font-weight="800" fill="#fff">4 · Massive leak</text>
  <text x="984" y="84" text-anchor="middle" font-size="18" font-weight="800" fill="#fff3c4">&gt; 23,000 repos hit</text>
  <text x="984" y="116" text-anchor="middle" font-size="16" fill="#fff" font-family="Menlo,monospace">CVE-2025-30066</text>
</svg>`;

/* Thin-stroke 1-color icons for icards. */
const icoFlow = iconSvg('<rect x="3" y="4" width="6" height="6" rx="1"/><rect x="15" y="4" width="6" height="6" rx="1"/><rect x="9" y="14" width="6" height="6" rx="1"/><path d="M6 10v2h12v-2M12 12v2"/>', '#336791');
const icoDb = iconSvg('<ellipse cx="12" cy="5" rx="8" ry="3"/><path d="M4 5v14c0 1.7 3.6 3 8 3s8-1.3 8-3V5M4 12c0 1.7 3.6 3 8 3s8-1.3 8-3"/>', '#2f7d4f');
const icoWarn = iconSvg('<path d="M10.3 3.9 1.8 18a2 2 0 0 0 1.7 3h17a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0z"/><path d="M12 9v4M12 17h.01"/>', '#c0392b');
const icoShield = iconSvg('<path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/><path d="m9 12 2 2 4-4"/>', '#b85a2b');
const icoLock = iconSvg('<rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/>', '#336791');
const icoPin = iconSvg('<path d="M12 17v5M9 10.8V4a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v6.8l2 2.2v2H7v-2l2-2.2z"/>', '#2f7d4f');
const icoCheck = iconSvg('<path d="M9 11l3 3L22 4"/><path d="M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11"/>', '#336791');
const icoBug = iconSvg('<rect x="8" y="6" width="8" height="14" rx="4"/><path d="M6 13H2M22 13h-4M6 9l-3-2M18 9l3-2M6 17l-3 2M18 17l3 2M10 6l-1-3M14 6l1-3"/>', '#c0392b');
const icoClock = iconSvg('<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>', '#e08a1e');

export const slides = lamDeck({ chuong: 'Chapter 11 — Production', bai: '11.3' }, [
  {
    cover: true,
    t: 'CI with GitHub Actions:<br>lint, unit, e2e &amp; image build',
    sub: 'A real CI pipeline for lab-booking —<br>and three times it went red for real reasons.',
  },

  {
    t: 'What you will get from this lesson',
    giua: true,
    body: `${icards([
      [icoFlow, 'Three-job pipeline', `<b>kiem</b> (lint, tsc, unit) and <b>e2e</b> run in parallel; <b>anh</b> builds &amp; smoke-tests the image only when both pass.`],
      [icoDb, 'Real DB &amp; Redis services', `Spin up ${c('postgres:16')} and ${c('redis:7-alpine')} service containers with Docker health checks for the 46 db tests.`],
      [icoWarn, 'Three real reds + 1 race', `Dissect real failures: YAML ${c('${{ }}')}, missing ${c('prisma generate')}, blocked ${c('/health/')}, and a hidden race.`],
      [icoShield, 'CI supply-chain security', `Lessons from <b>tj-actions/changed-files</b> (CVE-2025-30066): minimal permissions, zero PR secrets, SHA pinning.`],
    ], 2, { fs: 20 })}
    ${box('Scope of this lesson', `General GitHub Actions mechanics (triggers, runners, caching, secrets, rulesets) live in the GitHub Actions course. Here we focus on what is specific to <b>NestJS + Prisma + Vitest</b> and our image from Lesson 11.1.`, 'lam')}`,
  },

  {
    t: 'Everyday analogy: a factory exit quality gate',
    body: `${factoryGate()}
    <p style="font-size:23px;margin:0">Every pallet passes the <b>same four gates</b> before loading onto the truck: labels right, each part works, assembled product runs on real power and water, and the boxed product turns on when plugged in.</p>
    ${two(
      box('What CI replaces', 'Manual "I ran the tests earlier" checklists — every push and pull request goes through the exact same machine.', 'xanh'),
      box('No exceptions', 'A worker saying <b>"it worked on my bench"</b> never opens the gate. CI starts from a clean git checkout.', 'do2'),
    )}`,
  },

  {
    t: 'The three-job pipeline at a glance',
    body: `${pipelineDag()}
    ${two(
      box('Each job is a fresh machine', `Steps inside one job share the same filesystem; separate jobs share <b>nothing</b>. That is why ${c('prisma generate')} runs in both ${c('kiem')} and ${c('e2e')}.`, 'lam'),
      box('needs: [kiem, e2e]', `Acts as a hard gate: if lint, types, unit tests, or any of the 46 db tests fail, ${c('anh')} is <b>skipped automatically</b> — saving build minutes.`, 'xanh'),
    )}`,
  },

  {
    t: 'Honest note: how this workflow was run',
    body: `${bang(
      ['Aspect', 'Local runner (ci-cuc-bo.py)', 'GitHub-hosted runner'],
      [
        ['Checkout', `Copies repo minus ${c('.gitignore')} (89–91 files, no ${c('src/generated')})`, 'Fresh git clone on clean VM'],
        ['Runtime &amp; OS', `${c('node:22')} container (Debian/glibc, Node v22.23.5)`, `${c('ubuntu-24.04')} + ${c('setup-node@v5')}`],
        ['Services', `Shared network namespace (${c('localhost:5432/6379')}) + raw ${c('options')}`, 'Identical Docker service behavior'],
        ['Shell &amp; errors', `${c('bash -e -o pipefail')}; ${c('if: failure()')} still runs on red`, 'Identical step runner semantics'],
        ['Not reproduced', 'No GitHub npm cache, local speed, no concurrency cancel', `Caches npm, faster warm runs, cancels stale PRs`],
      ],
      { co: 19, crit: true, hl: [4] },
    )}
    ${box('Real execution, zero guesswork', `Instead of pasting an untested YAML file, every timing and error in this lesson came from executing ${c('.github/workflows/ci.yml')} directly. Push the same file to GitHub and it runs unchanged.`, 'xanh')}`,
  },

  {
    t: 'Workflow header &amp; Job 1: kiem (fast feedback)',
    body: `${two(
      yml(`name: ci
on:
  push: { branches: [main] }
  pull_request:
permissions: { contents: read }
concurrency:
  group: ci-\${{ github.ref }}
  cancel-in-progress: true`, { sm: true, hl: [5, 6, 7, 8] }),
      box('Top-level guards', `<ul style="margin:4px 0 0;font-size:20px"><li><b>Triggers</b>: every push to ${c('main')} &amp; every PR</li><li><b>Least privilege</b>: ${c('contents: read')} cannot push</li><li><b>Concurrency</b>: new commit cancels stale run on same ref</li></ul>`, 'lam'),
      'r46',
    )}
    ${yml(`kiem:                                # fastest feedback — no database needed
  runs-on: ubuntu-24.04
  timeout-minutes: 10
  steps:
    - uses: actions/checkout@v5
    - uses: actions/setup-node@v5
      with: { node-version: 22, cache: npm }
    - run: npm ci
    - run: DATABASE_URL=postgresql://ci:ci@localhost:5432/ci npx prisma generate
    - run: npm run lint
    - run: npm run typecheck
    - run: npm run test:unit`, { sm: true, hl: [9] })}`,
  },

  {
    t: 'Job 2 (e2e): service containers &amp; health checks',
    body: `${yml(`services:
  postgres:
    image: postgres:16
    env: { POSTGRES_USER: ci, POSTGRES_PASSWORD: ci, POSTGRES_DB: lab_test }
    ports: ['5432:5432']
    options: >-
      --health-cmd "pg_isready -U ci" --health-interval 2s --health-timeout 5s --health-retries 20
  redis:
    image: redis:7-alpine
    ports: ['6379:6379']
    options: >-
      --health-cmd "redis-cli ping" --health-interval 2s --health-timeout 5s --health-retries 20`, { sm: true, hl: [6, 7, 11, 12] })}
    ${svcNet()}`,
  },

  {
    t: 'Job 3 (anh): build, non-root &amp; smoke test',
    body: `${yml(`anh:
  needs: [kiem, e2e]
  steps:
    - uses: actions/checkout@v5
    - uses: docker/setup-buildx-action@v3
    - run: docker build -t lab-booking:\${{ github.sha }} .
    - run: test "$(docker image inspect -f '{{.Config.User}}' lab-booking:\${{ github.sha }})" = node
    - run: |
        echo "JWT_SECRET=$(openssl rand -base64 33)" > .env
        IMAGE=lab-booking:\${{ github.sha }} docker compose up -d --wait --wait-timeout 120
        docker compose exec -T api1 wget -qO- http://127.0.0.1:3000/health/ready
        curl -fsS http://127.0.0.1:42150/rooms
    - if: failure()
      run: docker compose logs --no-color --tail 80`, { sm: true, hl: [2, 7, 11, 13] })}
    ${cards([
      ['Non-root guard', `Asserts ${c('Config.User = node')} — fails immediately if a Dockerfile edit reverts to ${c('root')}.`],
      ['Compose --wait + probes', `Waits up to 120 s for healthy services, checks readiness in ${c('api1')}, then hits ${c('/rooms')} via nginx.`],
      ['Debug on red', `${c('if: failure()')} runs only after a red step, dumping the last 80 lines of Compose logs.`],
    ], 3)}`,
  },

  {
    t: 'Green runs: real timings across kiem &amp; e2e',
    body: `${two(
      term(`▶ checkout: 89 tệp (đã bỏ thứ .gitignore loại)
▶ run: npm ci
  ⏱ 20.4 s · mã thoát 0
…
▶ run: npm run lint
  ⏱ 0.4 s · mã thoát 0
▶ run: npm run test:unit
         Tests  5 passed (5)
  ⏱ 0.5 s · mã thoát 0
✓ job kiem XANH`, { sm: true, title: 'job kiem — green run', hl: [3, 8, 10] }),
      term(`▶ service postgres (postgres:16) healthy sau 2.6 s
▶ service redis (redis:7-alpine) healthy sau 2.0 s
▶ run: npm ci
  ⏱ 16.7 s · mã thoát 0
▶ run: DATABASE_URL=$DATABASE_URL_TEST npx prisma…
  ⏱ 1.1 s · mã thoát 0
▶ run: npm run test:db
         Tests  46 passed (46)
  ⏱ 6.7 s · mã thoát 0
✓ job e2e XANH`, { sm: true, title: 'job e2e — green run', hl: [1, 4, 8, 10] }),
    )}
    ${timingBars()}`,
  },

  {
    t: 'Red run #1: YAML flow mapping + ${{ }}',
    body: `${vsd(
      yml(`concurrency: { group: ci-\${{ github.ref }},
               cancel-in-progress: true }`, { sm: true, hl: [1] }),
      yml(`concurrency:
  group: ci-\${{ github.ref }}
  cancel-in-progress: true`, { sm: true, hl: [2] }),
      '✗ Wrong — flow mapping { … }',
      '✓ Right — block style',
    )}
    ${term(`            "expected ',' or '}', but got %r" % token.id, token.start_mark)
yaml.parser.ParserError: while parsing a flow mapping
  in ".github/workflows/ci.yml", line 7, column 14
expected ',' or '}', but got '{'
  in ".github/workflows/ci.yml", line 7, column 27`, { sm: true, title: 'YAML parser error', hl: [2, 4] })}
    ${box('Why it broke — and two cousin traps', `Inside a flow mapping ${c('{ … }')}, the ${c('{')} of ${c('${{')} starts another mapping. The exact same trap hit ${c('compose.yaml')} (11.5) with ${c('${GRACE:-3000}')}. Side note: PyYAML (YAML 1.1) parses key ${c('on:')} as boolean ${c('True')}; GitHub’s parser does not.`, 'lam')}`,
  },

  {
    t: 'Red run #2: missing prisma generate',
    body: `${laptopVsCi()}
    ${term(`▶ run: DATABASE_URL=… npx prisma generate — THỬ PHÁ: bỏ bước này
▶ run: npm run lint
  ⏱ 0.8 s · mã thoát 0
▶ run: npm run typecheck
   src/realtime/availability.gateway.ts(44,30): error TS2339: Property 'booking' does not exist…
   src/realtime/availability.gateway.ts(48,39): error TS7006: Parameter 'b' implicitly has an 'any'…
   src/realtime/ws-auth.ts(24,29): error TS2339: Property 'user' does not exist on type 'PrismaService'.
   src/rooms/rooms.service.ts(17,20): error TS2339: Property 'room' does not exist on type 'PrismaService'.`, { sm: true, title: 'BO_BUOC — skipping prisma generate', hl: [1, 5, 7, 8] })}
    ${box('Most common first CI failure on Prisma repos', `Run ${c('npx prisma generate')} in <b>every</b> job that compiles or tests (an explicit step keeps the dummy ${c('DATABASE_URL')} visible), or add ${c('"postinstall": "prisma generate"')} in ${c('package.json')}.`, 'xanh')}`,
  },

  {
    t: 'A break that stayed green: hidden DB race',
    body: `${raceTimeline()}
    ${two(
      term(`▶ service postgres: THỬ PHÁ — bỏ options health, không chờ
▶ service redis: THỬ PHÁ — bỏ options health, không chờ
▶ run: npm ci
  ⏱ 19.5 s · mã thoát 0
…
▶ run: npm run test:db
         Tests  46 passed (46)
✓ job e2e XANH`, { sm: true, title: 'BO_HEALTH — removed health checks', hl: [1, 4, 8] }),
      box('Green for the wrong reason', `Postgres booted in <b>~2 s</b>, while ${c('npm ci')} took <b>19.5 s</b> — accidentally masking the race.<br><br>With GitHub’s warm npm cache, or a DB-first job, this fails intermittently. <b>Keep the health options.</b>`, 'do2'),
      'r64',
    )}`,
  },

  {
    t: 'Red run #3: the smoke test hit a locked door',
    body: `${smokeDoor()}
    ${two(
      term(`▶ run: docker build -t lab-booking:c11local .
  ⏱ 31.7 s · mã thoát 0
▶ run: test "$(docker image inspect …)" = node
  ⏱ 0.1 s · mã thoát 0
▶ run: echo "JWT_SECRET=…" > .env …
   curl: (22) The requested URL returned error: 404
  ⏱ 19.7 s · mã thoát 22
✗ job anh ĐỎ ở bước trên`, { sm: true, title: 'Before fix — hitting /health/ via nginx', hl: [6, 8] }),
      term(`▶ run: docker build -t lab-booking:c11local .
  ⏱ 2.2 s · mã thoát 0
▶ run: test "$(docker image inspect …)" = node
  ⏱ 0.0 s · mã thoát 0
▶ run: echo "JWT_SECRET=…" > .env …
  ⏱ 13.4 s · mã thoát 0
✓ job anh XANH`, { sm: true, title: 'After fix — exec inside api1 + /rooms via LB', hl: [2, 7] }),
    )}
    ${box('Bonus observation', `Notice the Docker build cache effect: cold build took <b>31.7 s</b> on the first run and dropped to <b>2.2 s</b> on the second run.`, 'lam')}`,
  },

  {
    t: 'Hacker corner: tj-actions (CVE-2025-30066)',
    body: `${tjAttack()}
    ${icards([
      [icoLock, 'Minimal permissions', `Set ${c('permissions: { contents: read }')} so the GitHub token cannot push commits, tags, or releases.`],
      [icoShield, 'Zero secrets in PR jobs', `PR workflows run untrusted code — keep production secrets completely out of ${c('kiem')}, ${c('e2e')}, and ${c('anh')}.`],
      [icoPin, 'Pin full commit SHA', `A tag like ${c('@v45')} is a mutable pointer, not a version. Pin third-party actions to a 40-char SHA (${c('ga-4.2')}).`],
    ], 3, { fs: 19 })}
    ${box('Real incident reference', `<b>tj-actions/changed-files</b> · GitHub Advisory <b>GHSA-mrrh-fwg8-r2c3</b> · 14–15 March 2025 · &gt; 23,000 repos exposed; patched in <b>46.0.1</b>.`, 'do2')}`,
  },

  {
    t: 'Hardening your CI workflow: risky vs safe',
    giua: true,
    body: `${vsd(
      yml(`# Default token may have write scope
jobs:
  e2e:
    steps:
      - uses: third-party/act@v45
      - run: npm run test:db
        env:
          PROD_KEY: \${{ secrets.PROD_KEY }}`, { sm: true, hl: [5, 8] }),
      yml(`permissions: { contents: read }
jobs:
  e2e:
    steps:
      # Pin 40-char SHA, version in comment
      - uses: third-party/act@<full-sha> # v46.0.1
      - run: npm run test:db
        # No production secrets in PR jobs`, { sm: true, hl: [1, 6, 8] }),
      '✗ Risky — mutable tag &amp; broad secrets',
      '✓ Safe — least privilege &amp; pinned SHA',
    )}
    ${two(
      box('Required status checks', `Enable branch protection / rulesets requiring ${c('kiem')}, ${c('e2e')}, and ${c('anh')} — a red X that does not block merge protects nothing.`, 'lam'),
      box('Review every update', `Pinning by SHA freezes behavior; inspect the diff before bumping a third-party action to a newer commit.`, 'xanh'),
    )}`,
  },

  {
    t: 'On the job: getting a CI PR approved fast',
    giua: true,
    body: `<p style="margin:0;font-size:23px">At an outsourcing company, the <b>client owns the repo and CI settings</b> — and the reviewer approving your workflow PR often does <b>not</b> know NestJS. Structure your PR description with three pieces of evidence:</p>
    ${icards([
      [icoCheck, '1 · What each job checks', `Plain-English scope of ${c('kiem')}, ${c('e2e')}, and ${c('anh')} — do not force reviewers to reverse-engineer 70 lines of YAML.`],
      [icoBug, '2 · One red run per job', `Link a real red run for every job proving it actually catches a broken type, failing DB test, or root image.`],
      [icoClock, '3 · Time added to PRs', `State measured seconds (${c('npm ci')} 17–24 s, tests 0.5–7.5 s) and note how npm caching trims warm runs.`],
    ], 3, { fs: 19 })}
    ${two(
      box('Sample PR evidence block', `<ul style="margin:3px 0 0;font-size:19px;gap:4px"><li><b>Jobs</b>: ${c('kiem')} (lint/tsc/unit) · ${c('e2e')} (46 db) · ${c('anh')} (smoke)</li><li><b>Red proofs</b>: TS2339 (${c('kiem')}) · db fail (${c('e2e')}) · root/404 (${c('anh')})</li><li><b>Cost</b>: 33–37 s cold (${c('npm ci')} 17–24 s); warm cache trims install</li></ul>`, 'lam'),
      box('Rule of thumb', `Reviewers approve <b>evidence</b> much faster than raw YAML. Red runs prove each gate catches real bugs; measured seconds show CI stays fast.`, 'xanh'),
      'r64',
    )}`,
  },

  {
    t: 'Key terms to lock in',
    body: `${bang(
      ['Term', 'What it means in GitHub Actions'],
      [
        ['Job / step', 'A <b>job</b> is a fresh machine; <b>steps</b> share its filesystem. Separate jobs share nothing unless you pass artifacts.'],
        ['Service container', `A container started beside the job (PostgreSQL, Redis), reachable on ${c('localhost')} via its mapped ports.`],
        [c('needs'), 'Makes a downstream job wait for listed upstream jobs — and skips it automatically if any upstream job fails.'],
        ['Smoke test', 'The smallest end-to-end check proving the built artifact actually boots and answers real HTTP requests.'],
        ['Required check', 'A status check configured in branch protection / rulesets that must pass before merging into a protected branch.'],
      ],
      { co: 20, crit: true },
    )}
    ${box('Quick check', `Notice how all five terms map straight onto our ${c('ci.yml')}: three jobs, two services, one ${c('needs')} gate, two smoke probes, and three required checks.`, 'lam')}`,
  },

  {
    t: 'Mini lab (30 min): break it three ways',
    body: `${steps([
      `Push your milestone project to GitHub with ${c('.github/workflows/ci.yml')}. Break it on purpose <b>three ways</b>: a type error, a failing e2e test, and a Dockerfile running as ${c('root')}. Verify each fails at the exact step you expect.`,
      `Turn on branch protection / rulesets requiring ${c('kiem')}, ${c('e2e')}, and ${c('anh')}. Open a PR with a broken test and confirm the merge button is blocked.`,
      `Measure total runtime with a <b>cold</b> vs <b>warm</b> npm cache. Which step dominates?`,
    ])}
    ${box('Expected results', `<b>1)</b> Type error → ${c('kiem')} red at ${c('typecheck')} &amp; ${c('anh')} skipped · e2e fail → ${c('e2e')} red at ${c('test:db')} · root image → ${c('anh')} red at ${c('test "$(… .Config.User)" = node')}.<br><b>2)</b> PR shows <i>"Required statuses must pass before merging"</i>.<br><b>3)</b> Locally, ${c('npm ci')} took <b>17–24 s</b> of a <b>33–37 s</b> job (unit 0.5 s, db 6–7.5 s) → dependency install dominates, so <b>cache npm first</b> before parallelizing tests.`, 'xanh')}`,
  },

  {
    t: 'Check yourself (interview questions)',
    to: true,
    giua: true,
    body: `<ol>
      <li>How do you run <b>e2e tests against a real database</b> in CI?</li>
      <li>Your CI <b>passes locally but fails on GitHub</b> — what are your first suspects?</li>
      <li>How do you make CI actually <b>block a bad merge</b>?</li>
      <li>How do you <b>limit damage</b> from a compromised third-party GitHub Action?</li>
    </ol>
    ${box('Answers', `<b>1)</b> Health-checked service containers (or Testcontainers), a disposable DB per run, migrations run by test setup — never a shared staging DB. <b>2)</b> Local-only files (generated Prisma client, ${c('.env')}), service readiness timing, OS/libc differences, Node version. <b>3)</b> Required status checks on the protected branch. <b>4)</b> Minimal ${c('permissions')}, zero secrets in PR workflows, pin third-party actions by full commit SHA, review updates.`, 'xanh')}`,
  },

  {
    t: 'Summary &amp; further reading',
    giua: true,
    body: `<ul style="font-size:25px;gap:10px">
      <li><b>Three jobs</b>: ${c('kiem')} (lint, tsc, 5 unit), ${c('e2e')} (Postgres + Redis services, 46 db tests), ${c('anh')} (build, non-root assert, Compose ${c('--wait')}, smoke test)</li>
      <li>Run ${c('prisma generate')} in every job that compiles or tests — ${c('src/generated')} is not in git</li>
      <li><b>Three real reds</b>: YAML ${c('{ }')} + ${c('${{ }}')}; missing generate (${c('TS2339')}); smoke test hitting nginx’s blocked ${c('/health/')} (404)</li>
      <li>A slow step (${c('npm ci')} 19.5 s) can hide a race — keep service health checks anyway</li>
      <li>Least-privilege token, zero secrets in PR jobs, pin actions by SHA (<b>tj-actions</b>, 2025)</li>
    </ul>
    ${box('Go deeper', `GitHub Actions course: <b>ga-15-1</b> (PR CI) · <b>ga-13-3</b> (service containers) · <b>ga-1-1</b> (YAML traps) · <b>ga-4-2</b> (SHA pinning) · <b>ga-14-1</b> (required checks) · NestJS <b>8.3</b> (e2e db suite).`, 'lam')}`,
  },
]);
