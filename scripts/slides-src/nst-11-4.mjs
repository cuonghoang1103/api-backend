/**
 * nst-11-4 — NestJS · Chapter 11 · Lesson 11.4 "Performance & upkeep: Fastify, caching, npm audit & upgrades"
 * Nguồn: ngu-canh/bai-web.html (NestJS 11.4). Mọi mã nguồn, số đo benchmark, output npm audit/outdated/Jest = chạy thật từ bài web.
 */
import { lamDeck, ts, json, term, bang, two, cot, box, steps, cards, icards, iconSvg, flow, kw, vsd, c } from './_nst-chung.mjs';

export const deck = {
  key: 'nst-11-4',
  code: 'NEST 11.4',
  title: 'Performance & upkeep: Fastify, caching, audit & upgrades',
  sub: 'FastifyAdapter · CacheInterceptor · npm audit overrides · Nest 11 → 12',
};

/* SVG 1 (Slide 3): Ẩn dụ bảo dưỡng xe máy — đoán bừa vs đo trước. */
const analogySvg = () => `<svg viewBox="0 0 1110 268" width="1110" height="268" font-family="Arial">
  <defs><marker id="anA" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#b85a2b"/></marker></defs>
  <rect x="10" y="6" width="522" height="256" rx="14" fill="#fdf0ee" stroke="#c0392b" stroke-width="2.5"/>
  <text x="271" y="40" text-anchor="middle" font-size="22" font-weight="800" fill="#a52a1d">Tempting shortcut (guess first)</text>
  <rect x="30" y="58" width="482" height="54" rx="10" fill="#fff" stroke="#e3a59c" stroke-width="2"/>
  <text x="48" y="91" font-size="18" font-weight="700" fill="#333">Fit a racing exhaust</text>
  <text x="496" y="91" text-anchor="end" font-size="17" font-weight="700" fill="#c0392b">tyres are still flat</text>
  <rect x="30" y="124" width="482" height="54" rx="10" fill="#fff" stroke="#e3a59c" stroke-width="2"/>
  <text x="48" y="157" font-size="18" font-weight="700" fill="#333">Swap oil brand from a flyer</text>
  <text x="496" y="157" text-anchor="end" font-size="17" font-weight="700" fill="#c0392b">never read why</text>
  <rect x="30" y="190" width="482" height="54" rx="10" fill="#fff" stroke="#e3a59c" stroke-width="2"/>
  <text x="48" y="223" font-size="18" font-weight="700" fill="#333">Swap parts all at once</text>
  <text x="496" y="223" text-anchor="end" font-size="17" font-weight="700" fill="#c0392b">no test ride</text>

  <line x1="538" y1="134" x2="570" y2="134" stroke="#b85a2b" stroke-width="3.5" marker-end="url(#anA)"/>

  <rect x="578" y="6" width="522" height="256" rx="14" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="839" y="40" text-anchor="middle" font-size="22" font-weight="800" fill="#1f6b40">Production upkeep (measure first)</text>
  <rect x="598" y="58" width="482" height="54" rx="10" fill="#fff" stroke="#9fd0b2" stroke-width="2"/>
  <text x="616" y="91" font-size="18" font-weight="700" fill="#333">Measure where time goes</text>
  <text x="1064" y="91" text-anchor="end" font-size="17" font-weight="700" fill="#1f6b40">DB, cache, or HTTP?</text>
  <rect x="598" y="124" width="482" height="54" rx="10" fill="#fff" stroke="#9fd0b2" stroke-width="2"/>
  <text x="616" y="157" font-size="18" font-weight="700" fill="#333">Read the advisory path</text>
  <text x="1064" y="157" text-anchor="end" font-size="17" font-weight="700" fill="#1f6b40">dev tool or prod?</text>
  <rect x="598" y="190" width="482" height="54" rx="10" fill="#fff" stroke="#9fd0b2" stroke-width="2"/>
  <text x="616" y="223" font-size="18" font-weight="700" fill="#333">Upgrade 1 major at a time</text>
  <text x="1064" y="223" text-anchor="end" font-size="17" font-weight="700" fill="#1f6b40">keep tests green</text>
</svg>`;

/* SVG 2 (Slide 4): Biểu đồ cột ngang Express vs Fastify (lượt 2, b114). */
const benchSvg = () => `<svg viewBox="0 0 1110 166" width="1110" height="166" font-family="Arial">
  <g font-size="17" font-weight="700">
    <text x="220" y="26" text-anchor="end" fill="#336791">Express (plain)</text>
    <rect x="234" y="6" width="94" height="26" rx="5" fill="#336791"/>
    <text x="340" y="25" fill="#404040" font-weight="600">8,108 req/s · p99 15 ms</text>

    <text x="220" y="62" text-anchor="end" fill="#336791">Express (DAY=1)</text>
    <rect x="234" y="42" width="117" height="26" rx="5" fill="#5b89b0"/>
    <text x="363" y="61" fill="#404040" font-weight="600">10,087 req/s · p99 14 ms</text>

    <text x="220" y="98" text-anchor="end" fill="#1f6b40">Fastify (plain)</text>
    <rect x="234" y="78" width="549" height="26" rx="5" fill="#2f7d4f"/>
    <text x="795" y="97" fill="#1f6b40" font-weight="800">47,359 req/s · p99 2 ms</text>

    <text x="220" y="134" text-anchor="end" fill="#b85a2b">Fastify (DAY=1)</text>
    <rect x="234" y="114" width="403" height="26" rx="5" fill="#e08a1e"/>
    <text x="649" y="133" fill="#b85a2b" font-weight="800">34,785 req/s · p99 3 ms</text>
  </g>
  <text x="555" y="160" text-anchor="middle" font-size="16" fill="#666">Run 2 to scale (50 connections, 10 s, 20 static rooms) — Fastify is 4–6× faster on an empty route</text>
</svg>`;

/* SVG 3 (Slide 5): Ngân sách thời gian 1.00 ms trên route thật GET /rooms. */
const budgetSvg = () => `<svg viewBox="0 0 1110 222" width="1110" height="222" font-family="Arial">
  <text x="555" y="24" text-anchor="middle" font-size="19" font-weight="800" fill="#262626">Real GET /rooms (nginx + PostgreSQL + Redis throttler): ~1,000 req/s per process ≈ 1.00 ms / request</text>

  <text x="168" y="80" text-anchor="end" font-size="19" font-weight="800" fill="#336791">With Express</text>
  <rect x="180" y="48" width="108" height="52" rx="6" fill="#e08a1e"/>
  <text x="234" y="80" text-anchor="middle" font-size="17" font-weight="800" fill="#fff">0.12 ms</text>
  <rect x="292" y="48" width="788" height="52" rx="6" fill="#336791"/>
  <text x="686" y="80" text-anchor="middle" font-size="18" font-weight="700" fill="#fff">~0.88 ms — nginx, PostgreSQL query, Redis throttler, JSON</text>

  <text x="168" y="152" text-anchor="end" font-size="19" font-weight="800" fill="#1f6b40">With Fastify</text>
  <rect x="180" y="120" width="23" height="52" rx="4" fill="#2f7d4f"/>
  <rect x="207" y="120" width="788" height="52" rx="6" fill="#336791"/>
  <text x="601" y="152" text-anchor="middle" font-size="18" font-weight="700" fill="#fff">~0.88 ms — same DB, Redis &amp; app work</text>
  <rect x="999" y="120" width="81" height="52" rx="6" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5" stroke-dasharray="6 4"/>
  <text x="1039" y="151" text-anchor="middle" font-size="17" font-weight="800" fill="#1f6b40">~0.1 ms</text>

  <text x="180" y="202" font-size="17" font-weight="700" fill="#1f6b40">▲ 0.025 ms Fastify overhead</text>
  <text x="1039" y="202" text-anchor="middle" font-size="17" font-weight="700" fill="#1f6b40">saved (~10%)</text>
</svg>`;

/* SVG 4 (Slide 7): Sơ đồ lộ dữ liệu mặc định của CacheInterceptor (CACHE=1). */
const cacheLeakSvg = () => `<svg viewBox="0 0 1110 226" width="1110" height="226" font-family="Arial">
  <defs>
    <marker id="ckB" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#336791"/></marker>
    <marker id="ckG" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#2f7d4f"/></marker>
    <marker id="ckR" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#c0392b"/></marker>
  </defs>

  <rect x="10" y="14" width="200" height="78" rx="12" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <text x="110" y="46" text-anchor="middle" font-size="20" font-weight="800" fill="#245077">User: an</text>
  <text x="110" y="74" text-anchor="middle" font-size="17" font-family="Menlo,monospace" fill="#555">X-User: an</text>

  <rect x="10" y="132" width="200" height="78" rx="12" fill="#fdf0ee" stroke="#c0392b" stroke-width="2.5"/>
  <text x="110" y="164" text-anchor="middle" font-size="20" font-weight="800" fill="#a52a1d">User: binh</text>
  <text x="110" y="192" text-anchor="middle" font-size="17" font-family="Menlo,monospace" fill="#555">X-User: binh</text>

  <rect x="424" y="18" width="302" height="190" rx="14" fill="#fff7ef" stroke="#e08a1e" stroke-width="3"/>
  <text x="575" y="48" text-anchor="middle" font-size="20" font-weight="800" fill="#b85a2b">Global CacheInterceptor</text>
  <rect x="444" y="64" width="262" height="44" rx="8" fill="#fff" stroke="#e08a1e" stroke-width="2"/>
  <text x="575" y="92" text-anchor="middle" font-size="17" font-weight="700" font-family="Menlo,monospace" fill="#262626">key = "/me/bookings"</text>
  <text x="575" y="138" text-anchor="middle" font-size="17" fill="#333">cached: an’s private bookings</text>
  <text x="575" y="168" text-anchor="middle" font-size="16" font-weight="800" fill="#c0392b">ignores X-User &amp; Authorization!</text>
  <text x="575" y="194" text-anchor="middle" font-size="16" fill="#666">TTL: 30,000 ms</text>

  <rect x="866" y="48" width="234" height="128" rx="12" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="983" y="84" text-anchor="middle" font-size="20" font-weight="800" fill="#1f6b40">PhongController</text>
  <text x="983" y="114" text-anchor="middle" font-size="16" font-family="Menlo,monospace" fill="#333">@Get('me/bookings')</text>
  <text x="983" y="148" text-anchor="middle" font-size="16" fill="#555">runs ONLY once (for an)</text>

  <line x1="214" y1="52" x2="418" y2="52" stroke="#336791" stroke-width="3" marker-end="url(#ckB)"/>
  <text x="316" y="40" text-anchor="middle" font-size="16" font-weight="700" fill="#245077">1. GET /me/bookings</text>

  <line x1="730" y1="98" x2="860" y2="98" stroke="#2f7d4f" stroke-width="3" marker-end="url(#ckG)"/>
  <text x="795" y="86" text-anchor="middle" font-size="16" font-weight="700" fill="#1f6b40">MISS → run</text>

  <line x1="214" y1="154" x2="418" y2="154" stroke="#c0392b" stroke-width="3" marker-end="url(#ckR)"/>
  <text x="316" y="142" text-anchor="middle" font-size="16" font-weight="700" fill="#a52a1d">2. GET /me/bookings</text>

  <line x1="418" y1="190" x2="218" y2="190" stroke="#c0392b" stroke-width="3" stroke-dasharray="6 4" marker-end="url(#ckR)"/>
  <text x="318" y="212" text-anchor="middle" font-size="16" font-weight="800" fill="#c0392b">HIT → returns an’s data!</text>
</svg>`;

/* SVG 5 (Slide 10): Chuỗi phụ thuộc bắc cầu của GHSA-7589-6fvf-x4pw. */
const auditChainSvg = () => `<svg viewBox="0 0 1110 174" width="1110" height="174" font-family="Arial">
  <defs><marker id="auA" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#b85a2b"/></marker></defs>
  <rect x="6" y="10" width="228" height="88" rx="12" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <text x="120" y="46" text-anchor="middle" font-size="20" font-weight="800" fill="#245077">lab-booking</text>
  <text x="120" y="76" text-anchor="middle" font-size="16" fill="#555">package.json</text>

  <line x1="238" y1="54" x2="290" y2="54" stroke="#b85a2b" stroke-width="3" marker-end="url(#auA)"/>

  <rect x="296" y="10" width="228" height="88" rx="12" fill="#fff7ef" stroke="#e08a1e" stroke-width="2.5"/>
  <text x="410" y="46" text-anchor="middle" font-size="20" font-weight="800" fill="#b85a2b">prisma 7.10.1</text>
  <text x="410" y="76" text-anchor="middle" font-size="16" fill="#555">devOptional (11.1)</text>

  <line x1="528" y1="54" x2="580" y2="54" stroke="#b85a2b" stroke-width="3" marker-end="url(#auA)"/>

  <rect x="586" y="10" width="228" height="88" rx="12" fill="#fff7ef" stroke="#b85a2b" stroke-width="2.5"/>
  <text x="700" y="46" text-anchor="middle" font-size="19" font-weight="800" fill="#b85a2b">@prisma/config</text>
  <text x="700" y="76" text-anchor="middle" font-size="16" fill="#555">pins effect 3.20.0</text>

  <line x1="818" y1="54" x2="870" y2="54" stroke="#b85a2b" stroke-width="3" marker-end="url(#auA)"/>

  <rect x="876" y="10" width="228" height="88" rx="12" fill="#fdf0ee" stroke="#c0392b" stroke-width="3"/>
  <text x="990" y="46" text-anchor="middle" font-size="20" font-weight="800" fill="#a52a1d">effect 3.20.0</text>
  <text x="990" y="76" text-anchor="middle" font-size="16" font-weight="700" fill="#c0392b">ReDoS (≤ 3.22.0)</text>

  <rect x="6" y="120" width="1098" height="46" rx="10" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2"/>
  <text x="555" y="149" text-anchor="middle" font-size="17" font-weight="700" fill="#1f6b40">Runtime image (--omit=optional) omits prisma &amp; effect · Advisory GHSA-7589-6fvf-x4pw (19/11/2026)</text>
</svg>`;

/* SVG 6 (Slide 12): Chuỗi tấn công CVE-2025-54782 trên máy lập trình viên. */
const cveSvg = () => `<svg viewBox="0 0 1110 210" width="1110" height="210" font-family="Arial">
  <defs><marker id="cvA" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#c0392b"/></marker></defs>
  <rect x="8" y="14" width="230" height="110" rx="12" fill="#fdf0ee" stroke="#c0392b" stroke-width="2.5"/>
  <text x="123" y="54" text-anchor="middle" font-size="20" font-weight="800" fill="#a52a1d">1. Malicious site</text>
  <text x="123" y="88" text-anchor="middle" font-size="16" fill="#555">dev visits a web page</text>

  <line x1="242" y1="69" x2="290" y2="69" stroke="#c0392b" stroke-width="3" marker-end="url(#cvA)"/>

  <rect x="296" y="14" width="230" height="110" rx="12" fill="#fff7ef" stroke="#e08a1e" stroke-width="2.5"/>
  <text x="411" y="54" text-anchor="middle" font-size="20" font-weight="800" fill="#b85a2b">2. CSRF call</text>
  <text x="411" y="88" text-anchor="middle" font-size="16" fill="#555">hits local DevTools</text>

  <line x1="530" y1="69" x2="578" y2="69" stroke="#c0392b" stroke-width="3" marker-end="url(#cvA)"/>

  <rect x="584" y="14" width="230" height="110" rx="12" fill="#fdf0ee" stroke="#b85a2b" stroke-width="2.5"/>
  <text x="699" y="54" text-anchor="middle" font-size="20" font-weight="800" fill="#a52a1d">3. Sandbox escape</text>
  <text x="699" y="88" text-anchor="middle" font-size="16" fill="#555">runs code on laptop</text>

  <line x1="818" y1="69" x2="866" y2="69" stroke="#c0392b" stroke-width="3" marker-end="url(#cvA)"/>

  <rect x="872" y="14" width="230" height="110" rx="12" fill="#fdf0ee" stroke="#a52a1d" stroke-width="3"/>
  <text x="987" y="54" text-anchor="middle" font-size="20" font-weight="800" fill="#a52a1d">4. RCE on host</text>
  <text x="987" y="88" text-anchor="middle" font-size="16" font-weight="700" fill="#c0392b">prod secrets at risk</text>

  <rect x="8" y="148" width="1094" height="48" rx="10" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="555" y="178" text-anchor="middle" font-size="17" font-weight="700" fill="#1f6b40">Defense: keep in devDependencies · never enable by default · update dev packages like production code</text>
</svg>`;

/* SVG 8 (Slide 15): Ma trận 3 lượt chạy Jest trên Nest 12 (ESM). */
const jestMatrixSvg = () => `<svg viewBox="0 0 1110 212" width="1110" height="212" font-family="Arial">
  <rect x="8" y="8" width="346" height="162" rx="12" fill="#fdf0ee" stroke="#c0392b" stroke-width="2.5"/>
  <text x="181" y="38" text-anchor="middle" font-size="20" font-weight="800" fill="#a52a1d">Run 1 · Node 22</text>
  <text x="181" y="72" text-anchor="middle" font-size="22" font-weight="800" fill="#c0392b">✗ FAIL</text>
  <text x="181" y="106" text-anchor="middle" font-size="16" fill="#333">CommonJS cannot require ESM</text>
  <text x="181" y="132" text-anchor="middle" font-size="16" fill="#555">Flag alone still fails on Node 22</text>
  <text x="181" y="156" text-anchor="middle" font-size="16" fill="#666">(no hasAsyncGraph before 24.9)</text>

  <rect x="382" y="8" width="346" height="162" rx="12" fill="#fff7ef" stroke="#e08a1e" stroke-width="2.5"/>
  <text x="555" y="38" text-anchor="middle" font-size="20" font-weight="800" fill="#b85a2b">Run 2 · Node 24.22.3</text>
  <text x="555" y="72" text-anchor="middle" font-size="22" font-weight="800" fill="#c0392b">✗ STILL FAILS</text>
  <text x="555" y="106" text-anchor="middle" font-size="16" fill="#333">Test Suites: 2 failed · 0 tests</text>
  <text x="555" y="132" text-anchor="middle" font-size="16" fill="#555">jest-runtime needs vm.SourceTextModule</text>
  <text x="555" y="156" text-anchor="middle" font-size="16" fill="#666">which is disabled by default</text>

  <rect x="756" y="8" width="346" height="162" rx="12" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="3"/>
  <text x="929" y="38" text-anchor="middle" font-size="20" font-weight="800" fill="#1f6b40">Run 3 · Node 24.22.3 + flag</text>
  <text x="929" y="72" text-anchor="middle" font-size="22" font-weight="800" fill="#1f6b40">✓ 4 / 4 PASSED</text>
  <text x="929" y="106" text-anchor="middle" font-size="16" font-family="Menlo,monospace" fill="#1f6b40">--experimental-vm-modules</text>
  <text x="929" y="132" text-anchor="middle" font-size="16" fill="#333">Test Suites: 2 passed (3.1 s)</text>
  <text x="929" y="156" text-anchor="middle" font-size="16" fill="#555">Open-handle warning = intentional 8.x test</text>

  <text x="555" y="200" text-anchor="middle" font-size="16" font-weight="700" fill="#404040">Source-code root cause: jest-runtime checks vm.SourceTextModule.prototype.hasAsyncGraph (Node ≥ 24.9 + flag)</text>
</svg>`;

/* Icon SVG mảnh dùng trong icards. */
const icoBolt = iconSvg('<path d="M13 2L3 14h9l-1 8 10-12h-9l1-8z"/>', '#e08a1e');
const icoShield = iconSvg('<path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/><path d="M12 8v4"/><path d="M12 16h.01"/>', '#c0392b');
const icoSearch = iconSvg('<circle cx="11" cy="11" r="7"/><path d="M21 21l-4.35-4.35"/>', '#336791');
const icoUp = iconSvg('<path d="M12 19V5"/><path d="M5 12l7-7 7 7"/>', '#2f7d4f');

export const slides = lamDeck({ chuong: 'Chapter 11 — Production', bai: '11.4' }, [
  {
    cover: true,
    t: 'Performance &amp; upkeep:<br>Fastify, caching,<br>audit &amp; upgrades',
    sub: 'Four production maintenance jobs — each measured<br>on a real NestJS project before deciding.',
  },

  {
    t: 'What you will get from this lesson',
    body: `
${icards([
  [icoBolt, '1. Express vs Fastify', 'Measure synthetic vs real DB-bound routes — and know the true migration cost before switching adapters.'],
  [icoShield, '2. Safe caching', 'Reproduce the default <b>CacheInterceptor</b> data leak, fix it with <b>trackBy()</b>, and share cache across replicas.'],
  [icoSearch, '3. npm audit triage', 'Trace transitive advisories, avoid destructive <b>--force</b> downgrades, use clean <b>overrides</b>, and respect dev CVEs.'],
  [icoUp, '4. Nest 11 → 12 upgrade', 'Walk through a real major upgrade: synced packages, TypeScript 6 defaults, and Jest + ESM on Node 24.9+.'],
], 2, { fs: 20 })}
${box('Core habit', 'Every maintenance job has a tempting shortcut that breaks production. Measure first, read the dependency path, and move one step at a time with CI green.', 'lam')}`,
  },

  {
    t: 'Everyday analogy: servicing a motorbike',
    body: `
${analogySvg()}
<p style="font-size:22px;margin:0">A faster exhaust does nothing when the tyres are flat; changing oil brands because a flyer says “high risk” without reading why is how engines get damaged.</p>
${box('Same rule in production', 'Measure where request time goes before swapping adapters, read what an advisory actually touches before running fixes, and upgrade one major version at a time with tests green.', 'xanh')}`,
  },

  {
    t: 'Express vs Fastify: the synthetic benchmark',
    body: `
${term(`/rooms NEN=express                 7751 req/s · p99 14 ms · lỗi 0 · non2xx 0
/rooms NEN=express DAY=1           7028 req/s · p99 17 ms · lỗi 0 · non2xx 0
/rooms NEN=fastify                36931 req/s · p99 4 ms · lỗi 0 · non2xx 0
/rooms NEN=fastify DAY=1          30884 req/s · p99 5 ms · lỗi 0 · non2xx 0
/rooms NEN=express                 8108 req/s · p99 15 ms · lỗi 0 · non2xx 0
/rooms NEN=express DAY=1          10087 req/s · p99 14 ms · lỗi 0 · non2xx 0
/rooms NEN=fastify                47359 req/s · p99 2 ms · lỗi 0 · non2xx 0
/rooms NEN=fastify DAY=1          34785 req/s · p99 3 ms · lỗi 0 · non2xx 0`, { sm: true, hl: [5, 7], title: 'b114 · autocannon -c 50 -d 10 (load ~8)' })}
${benchSvg()}
${box('Setup', `${c('b114')} serves 20 static rooms; ${c('DAY=1')} adds global ${c('ValidationPipe')} + guard + interceptor. Fastify wins <b>4–6×</b> when the handler does almost nothing.`, 'lam')}`,
  },

  {
    t: 'Why Fastify is rarely your first fix',
    body: `
${budgetSvg()}
<p style="font-size:22px;margin:0">In <b>lab-booking</b> (11.5), ${c('GET /rooms')} serves ~16,000 req in 8 s ≈ 2,000 req/s over 2 API processes ≈ 1,000 req/s each (~1 ms/req). Express takes ~1/8,000 s = <b>0.12 ms</b>; Fastify ~<b>0.025 ms</b>.</p>
${two(
  box('Fix these first', 'Measure route timing, fix slow queries / missing indexes (prisma-orm course), and add safe caching — those save <b>milliseconds</b>, not 0.1 ms.', 'lam'),
  box('When Fastify IS worth it', 'High-throughput proxies, gateways, or ultra-hot endpoints with almost no DB work where framework overhead is a major share.', 'xanh'),
)}`,
  },

  {
    t: 'The real cost of switching to Fastify',
    body: `
<p style="font-size:22px;margin:0">Running ${c('grep')} across <b>lab-booking</b> shows every place Express assumptions live in the codebase:</p>
${bang(['Area', 'Express code found by grep', 'Fastify migration work'], [
  ['setup-app.ts', `${c("app.set('trust proxy')")} · ${c('useBodyParser')}`, `Configure ${c('trustProxy')} &amp; body limits on ${c('FastifyAdapter')}`],
  ['Middleware', `Express-typed ${c('TatEm')} middleware`, 'Rewrite with Fastify hooks or raw req/res signatures'],
  ['TypeScript types', `${c('NestExpressApplication')} · ${c('@types/express')} in guards`, `Migrate to ${c('NestFastifyApplication')} &amp; Fastify request types`],
  ['Ecosystem glue', `${c('pino-http')} · ${c('Socket.IO')} setup`, 'Re-configure Fastify logger &amp; WebSocket adapter bindings'],
], { crit: true, co: 20 })}
${box('Not a one-line swap', `Every item has a Fastify equivalent, so switching adapters is a <b>real migration with its own test run</b> — not a quick one-line edit in ${c('main.ts')}.`, '')}`,
  },

  {
    t: 'CacheInterceptor: the leak that happens by default',
    body: `
${cacheLeakSvg()}
${term(`GET /me/bookings với X-User: an → {"user":"an","bookings":["lịch riêng của an"]}
GET /me/bookings với X-User: binh → {"user":"an","bookings":["lịch riêng của an"]}`, { sm: true, hl: [2], title: 'CACHE=1 · global APP_INTERCEPTOR: CacheInterceptor' })}
${box('Why it leaked', `The default cache key is the <b>URL</b>, which is identical for every user. In <b>lab-booking</b>, identity lives in ${c('Authorization')}, so ${c('GET /bookings/mine')} leaks the exact same way.`, 'do2')}`,
  },

  {
    t: 'Fixing the leak with trackBy()',
    body: `
${ts(`// main.ts (b114) — CACHE=2: cache anonymous requests only
@Controller() class PhongController {
  @Get('me/bookings') cuaToi(@Headers('x-user') u: string) {
    return { user: u, bookings: [\`lịch riêng của \${u}\`] };
  }
}
@Injectable() class CacheAnDanh extends CacheInterceptor {
  protected trackBy(c: ExecutionContext) {
    const req = c.switchToHttp().getRequest();
    return req.headers.authorization || req.headers['x-user']
      ? undefined : super.trackBy(c);
  }
}`, { sm: true, hl: [7, 8, 9, 10, 11] })}
${term(`GET /me/bookings với X-User: an → {"user":"an","bookings":["lịch riêng của an"]}
GET /me/bookings với X-User: binh → {"user":"binh","bookings":["lịch riêng của binh"]}`, { sm: true, hl: [2], title: 'CACHE=2 · trackBy() returns undefined when identity header exists' })}
${box('Rule', `${kw('trackBy', 'returns cache key or undefined')} Returning ${c('undefined')} bypasses both cache reads and writes for authenticated requests.`, 'xanh')}`,
  },

  {
    t: 'Production caching rules & the multi-replica trap',
    body: `
${vsd(
  `<ul style="font-size:19px;margin:0;padding-left:22px">
    <li>Global ${c('APP_INTERCEPTOR: CacheInterceptor')} on an auth API</li>
    <li>Default in-memory store on 2+ replicas (divergent caches)</li>
    <li>Forgetting to clear cache after writes</li>
  </ul>`,
  `<ul style="font-size:19px;margin:0;padding-left:22px">
    <li>Only on <b>public GETs</b> via ${c('@UseInterceptors(CacheInterceptor)')}</li>
    <li>Shared Redis store (${c('@keyv/redis@5.1.6')}) across replicas</li>
    <li>Invalidate on writes + short TTL safety net</li>
  </ul>`,
  '✗ Dangerous defaults', '✓ Production-safe caching',
)}
${cards([
  ['1. Scope', 'Never register <b>CacheInterceptor</b> globally on an authenticated API — annotate public routes explicitly.'],
  ['2. Shared store', 'Multiple API replicas need Redis so all instances read and invalidate one cache.'],
  ['3. Stale data', 'Delete cache keys in create/update/remove, or document an acceptable stale TTL in writing.'],
], 3)}
${box('Version pitfall: @keyv/redis', `${c('@keyv/redis')} v6 needs ${c('keyv')} 6, while ${c('cache-manager')} 7.2.9 needs ${c('keyv')} 5 — install <b>${c('@keyv/redis@5.1.6')}</b> so dependencies resolve cleanly.`, 'lam')}`,
  },

  {
    t: 'npm audit: read the path before you "fix"',
    body: `
${term(`# npm audit report
effect  <=3.22.0
Severity: high
Effect: ReDoS in Schema.TemplateLiteral compiled regex - …/GHSA-7589-6fvf-x4pw
fix available via \`npm audit fix --force\`
Will install prisma@6.12.0, which is a breaking change
node_modules/effect
  @prisma/config  >=6.13.0-dev.1  …  prisma  >=6.13.0-dev.1
3 high severity vulnerabilities`, { sm: true, hl: [3, 6], title: 'CI output from 11.3 · npm audit' })}
${auditChainSvg()}
<p style="font-size:21px;margin:0">A red “high severity” line is a <b>starting point for triage</b> — never a command to run ${c('npm audit fix --force')} blindly.</p>`,
  },

  {
    t: 'Triaging the advisory & the clean overrides fix',
    body: two(
      cot(
        `<p style="font-size:22px;margin:0"><b>Three facts decide what to do:</b></p>`,
        steps([
          `${c('npm audit fix --force')} would <b>downgrade</b> Prisma 7 → <b>6.12.0</b> — a breaking change for a dev tool.`,
          `${c('npm audit --omit=dev')} still flags it because ${c('prisma')} is ${c('devOptional')} (11.1), yet the runtime image (<span style="white-space:nowrap">${c('--omit=optional')}</span>) does not contain ${c('effect')}.`,
          `The vulnerable regex runs on <b>your own config</b>, not user input — low risk, but a red scanner trains teams to ignore alerts.`,
        ]),
      ),
      cot(
        json(`{
  "overrides": {
    "effect": "^3.22.1"
  }
}`, { sm: true, hl: [3] }),
        term(`$ npm audit
found 0 vulnerabilities`, { sm: true, hl: [2], title: 'after adding overrides to package.json' }),
        box('CI proof & hygiene', `Clean ${c('npm ci')} locked <b>effect@3.22.5</b> → <span style="white-space:nowrap">${c('prisma generate')}</span>, <span style="white-space:nowrap">${c('migrate deploy')}</span> &amp; all <b>46 db tests green</b>. Write the reason + removal condition (<span style="white-space:nowrap">${c('@prisma/config >= x')}</span>) in the PR.`, 'xanh'),
      ),
    ),
  },

  {
    t: 'Hacker corner: CVE-2025-54782 (dev tools matter)',
    body: `
<p style="font-size:20px;margin:0"><b>August 2025</b> · ${c('@nestjs/devtools-integration <= 0.2.0')} (patched ${c('0.2.1')}, 01/08/2025) · ${c('GHSA-85cg-cmq5-qjm7')}</p>
${cveSvg()}
${two(
  box('Why dev-only ≠ safe', 'Even though DevTools never ships to production containers, <b>the developer’s laptop holds production secrets</b>, cloud tokens, and SSH keys.', 'do2'),
  box('What to do', `Keep dev-time packages strictly in ${c('devDependencies')}, never enable them by default, and patch them with the same discipline as runtime code.`, 'xanh'),
)}`,
  },

  {
    t: 'Upgrading Nest 11 → 12: step 1, see the distance',
    body: `
${term(`Package                   Current   Wanted   Latest  Location                               Depended by
@nestjs/cli               11.0.24  11.0.24  12.0.15  node_modules/@nestjs/cli               nang
@nestjs/common             11.1.6   11.1.6   12.6.0  node_modules/@nestjs/common            nang
@nestjs/core               11.1.6   11.1.6   12.6.0  node_modules/@nestjs/core              nang
@nestjs/platform-express   11.1.6   11.1.6   12.6.0  node_modules/@nestjs/platform-express  nang
@nestjs/schematics         11.1.0   11.1.0   12.0.0  node_modules/@nestjs/schematics        nang
@nestjs/testing            11.1.6   11.1.6   12.6.0  node_modules/@nestjs/testing           nang
class-validator            0.14.4   0.14.4   0.15.1  node_modules/class-validator           nang
typescript                  5.9.3    5.9.3    7.0.2  node_modules/typescript                nang`, { sm: true, hl: [2, 3, 4, 9], title: 'npm outdated · Nest 11.1.6 CommonJS + Jest (4 e2e tests green)' })}
${flow([
  { t: '1. npm outdated', s: 'check version gap', mau: '#336791' },
  { t: '2. Sync @nestjs/*', s: 'same version for all', mau: '#e08a1e' },
  { t: '3. CLI + TS 6', s: 'fix tsconfig defaults', mau: '#b85a2b' },
  { t: '4. Jest + CI', s: 'verify ESM & tests', mau: '#2f7d4f' },
], { h: 118, fs: 21 })}
${box('Step 2 rule', `Upgrade <b>all</b> ${c('@nestjs/*')} runtime packages together to the same version, then confirm only one copy is installed with ${c('npm ls @nestjs/core')}.`, 'lam')}`,
  },

  {
    t: 'Hit #1 & #2: Nest CLI 12 needs TypeScript 6',
    body: `
${term(`npm error code ERESOLVE
Found: typescript@5.9.3
peer typescript@">=6.0.0" from @nestjs/schematics@12.0.0
…
error TS5101: Option 'baseUrl' is deprecated and will stop functioning in TypeScript 7.0.
src/rooms/rooms.service.ts:4:44 - error TS2564: Property 'capacity' has no initializer …
test/quen.e2e-spec.ts:6:1 - error TS2593: Cannot find name 'describe'. …`, { sm: true, hl: [3, 5, 6, 7], title: 'CLI upgrade ERESOLVE → TypeScript 6 build & Jest errors' })}
${bang(['TS 6 Error', 'Why it appeared after upgrading', 'Fix in tsconfig.json'], [
  [c('TS5101'), `${c('baseUrl')} is deprecated in TS 6 (removed in TS 7)`, `Remove ${c('baseUrl')} from ${c('tsconfig.json')}`],
  [c('TS2564'), 'Stricter property-initializer defaults in TS 6', `Set ${c('"strict": false')} now; turn strict flags on later (1 PR each)`],
  [c('TS2593'), `TS 6 no longer auto-includes every ${c('@types')} package`, `Add ${c('"types": ["node", "jest"]')}`],
], { crit: true, co: 18 })}
${box('Keep upgrades focused', 'Build is now green — keep strict-mode refactors out of this PR and land them in separate PRs.', 'xanh')}`,
  },

  {
    t: 'Hit #3: Nest 12 (ESM) + Jest on Node 22 vs 24',
    body: `
${term(`FAIL test/rooms.e2e-spec.ts
  ● Test suite failed to run
    Must use import to load ES Module: …/node_modules/@nestjs/common/index.js
    - Use Node v24.9+ where Jest supports require(esm) natively
    > 1 | import { INestApplication, ValidationPipe } from '@nestjs/common';`, { sm: true, hl: [3, 4], title: 'Jest on Node 22 after Nest 12 build passes' })}
${jestMatrixSvg()}
${box('Real requirement for Nest 12 + Jest', `You need <b>both</b> Node ≥ 24.9 <b>and</b> ${c('NODE_OPTIONS=--experimental-vm-modules')} — or switch the test runner to <b>Vitest</b> (Lesson 8.4).`, 'xanh')}`,
  },

  {
    t: 'Key terms & on the job',
    body: `
${bang(['Term', 'Definition'], [
  ['Platform adapter', `The HTTP library under Nest: ${c('platform-express')} (default) or ${c('platform-fastify')}.`],
  ['trackBy', `${c('CacheInterceptor')} method returning the cache key; ${c('undefined')} means “do not cache”.`],
  ['Transitive dependency', 'A package you did not install directly, pulled in by one you did.'],
  ['overrides', `${c('package.json')} field forcing a specific version for a transitive dependency.`],
  ['ReDoS', 'A regular expression that takes exponential time on crafted input.'],
], { crit: true, co: 20 })}
${box('On the job: upgrade & audit tickets', 'New team members often get these tickets because they look simple. Show method: <b>one branch per step</b>, paste before/after <b>npm outdated</b> &amp; <b>npm audit</b> output in the PR, document exact errors hit (like the Jest flag) and CI proof. Teams remember the person whose upgrade did not break production.', 'lam')}`,
  },

  {
    t: 'Exercise (20 min) & model answers',
    body: `
${steps([
  `<b>lab-booking</b> needs a faster ${c('GET /rooms/:id/availability')}. List, in order, what you measure and try before switching to Fastify.`,
  `Add caching to public ${c('GET /rooms')} safely for two replicas. What is the key, where is it stored, and when is it cleared?`,
  `A scanner reports a critical CVE in a package you do not recognise. Write the four questions you answer before changing anything.`,
])}
${box('Model answers', `<div style="font-size:19px;line-height:1.42;display:flex;flex-direction:column;gap:6px">
  <div><b>1)</b> Measure route time split (log timing, 5.x) → read SQL query plan (missing index? N+1?) → cache if slight staleness is OK → trim per-request interceptors/serialization → switch adapter only if framework overhead is a measured, major share.</div>
  <div><b>2)</b> Key: URL (public, same for all). Store: Redis via ${c('@keyv/redis@5.1.6')} shared by both replicas. Clear: delete key in ${c('RoomsService.create/update/remove')} + TTL safety net (e.g. 60 s); apply ${c('@UseInterceptors(CacheInterceptor)')} on that handler only.</div>
  <div><b>3)</b> (1) Which path pulls it in (${c('npm ls <pkg>')}) — dev or runtime? (2) Reachable by attacker input? (3) Patch, override, or parent major? (4) How will CI prove nothing broke?</div>
</div>`, 'xanh')}`,
  },

  {
    t: 'Interviewers will ask',
    body: `
${icards([
  [icoBolt, 'Express or Fastify for Nest?', 'Fastify has less overhead (measured 4–6× on an empty route), but in a DB-bound API that is a fraction of a millisecond. Express has the bigger middleware ecosystem. <b>Measure first.</b>'],
  [icoShield, 'Danger of CacheInterceptor?', 'The default key is the URL; on authenticated routes one user’s response is served to another. Cache <b>public GETs only</b> (or key by user) with a shared store across replicas.'],
  [icoSearch, 'High CVE in a transitive dep?', 'Trace the dependency path, check reachability and whether it ships to production, prefer a patch or <b>overrides</b> over <b>--force</b>, and prove stability with CI.'],
  [icoUp, 'How to upgrade a major?', 'One major at a time, all related packages together, read the migration guide, adjust new config defaults (like TS 6), and keep tests green between every step.'],
], 2, { fs: 19 })}
${box('Interview formula', 'Same discipline in all four answers: <b>measure or trace first → weigh cost vs risk → prove the result in CI</b>.', 'xanh')}`,
  },

  {
    t: 'Check yourself',
    to: true,
    giua: true,
    body: `
<ol>
  <li>Fastify was 4–6× faster in ${c('b114')}, yet saved only ~0.1 ms on real ${c('GET /rooms')}. Why?</li>
  <li>Why did ${c('npm audit --omit=dev')} still report ${c('effect')} even though the runtime Docker image did not contain it?</li>
  <li>What two things are required to run Jest on a CommonJS project upgraded to Nest 12?</li>
</ol>
${box('Answers', `<div style="display:flex;flex-direction:column;gap:6px">
  <div><b>1)</b> Real ${c('GET /rooms')} (~1 ms/req) spends ~0.88 ms in PostgreSQL, nginx &amp; Redis; Express is ~0.12 ms vs Fastify ~0.025 ms.</div>
  <div><b>2)</b> ${c('prisma')} is ${c('devOptional')}, so ${c('--omit=dev')} keeps it, whereas the runtime build uses <span style="white-space:nowrap">${c('--omit=optional')}</span>.</div>
  <div><b>3)</b> Node ≥ 24.9 <b>and</b> <span style="white-space:nowrap">${c('NODE_OPTIONS=--experimental-vm-modules')}</span> (for <span style="white-space:nowrap">${c('vm.SourceTextModule.prototype.hasAsyncGraph')}</span>), or switch to Vitest.</div>
</div>`, 'xanh')}`,
  },

  {
    t: 'Summary',
    to: true,
    giua: true,
    body: `
<ul>
  <li><b>Fastify vs Express:</b> ~37–47k vs ~8k req/s on static JSON; real DB route ~2k req/s — fix queries and caching first</li>
  <li><b>CacheInterceptor:</b> global setup leaked ${c('an')}’s bookings to ${c('binh')} — cache public GETs only, shared Redis, invalidate on write</li>
  <li><b>npm audit:</b> ${c('--force')} downgraded Prisma; ${c('overrides')} (${c('effect@^3.22.1')} → 3.22.5) passed 46 db tests; patch dev tools too (CVE-2025-54782)</li>
  <li><b>Nest 11 → 12:</b> sync all ${c('@nestjs/*')}, fix TS 6 defaults; Jest needs <span style="white-space:nowrap">Node ≥ 24.9 + ${c('--experimental-vm-modules')}</span></li>
</ul>
${box('Related lessons & next', 'Deep dives: <b>Node.js 12.2</b> (cache-aside) · <b>NestJS 8.4</b> (Jest) · <b>NestJS 0.9</b> (CVE-2025-54782) · <b>GitHub Actions 14.2</b> (Dependabot). Next up: <b>Lesson 11.5</b>.', 'lam')}`,
  },
]);
