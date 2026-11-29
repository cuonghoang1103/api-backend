/**
 * nst-00-8 — NestJS · Section 0 · Lesson 0.8 "Start here (1/2) — What NestJS is, where it came from, and what this course gives you".
 * Nguồn: ngu-canh/bai-web.html (Nest 12 / Node 22 / Express 5.3.0). Slide FULL TIẾNG ANH theo khuôn chuẩn PostgreSQL / NestJS.
 */
import {
  lamDeck, ts, js, term, bang, two, cot, box, steps, icards, iconSvg, hub, layers, flow, vsd, c, cap,
} from './_nst-chung.mjs';

export const deck = {
  key: 'nst-00-8',
  code: 'NEST 0.8',
  title: 'Start here (1/2): What NestJS is',
  sub: 'Where it came from, how it compares, and what this course gives you',
};

const TERM_OPTS = { sm: true, title: 'terminal · Node 22 · Nest 12' };

/* SVG 1: Bare Express after a few weeks vs NestJS shared team shape. */
const expressVsNest = () => `<svg viewBox="0 0 1110 305" width="1110" height="305" font-family="Arial">
  <defs>
    <marker id="arrOr" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#e08a1e"/></marker>
    <marker id="arrGr" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#2f7d4f"/></marker>
  </defs>
  <rect x="10" y="8" width="510" height="288" rx="14" fill="#fdf0ee" stroke="#c0392b" stroke-width="2.5"/>
  <text x="265" y="42" text-anchor="middle" font-size="22" font-weight="800" fill="#a52a1d">Bare Express after a few weeks</text>
  <line x1="142" y1="132" x2="386" y2="184" stroke="#c0392b" stroke-width="2" stroke-dasharray="5 4" opacity=".55"/>
  <line x1="386" y1="132" x2="142" y2="184" stroke="#c0392b" stroke-width="2" stroke-dasharray="5 4" opacity=".55"/>
  <line x1="248" y1="98" x2="282" y2="98" stroke="#c0392b" stroke-width="2" stroke-dasharray="5 4" opacity=".55"/>
  <line x1="248" y1="216" x2="282" y2="216" stroke="#c0392b" stroke-width="2" stroke-dasharray="5 4" opacity=".55"/>
  <rect x="34" y="64" width="214" height="68" rx="10" fill="#fff" stroke="#c0392b" stroke-width="2"/>
  <text x="141" y="94" text-anchor="middle" font-size="18" font-weight="700" fill="#a52a1d">routes.js</text>
  <text x="141" y="118" text-anchor="middle" font-size="16" fill="#555">routes piled in one file</text>
  <rect x="282" y="64" width="214" height="68" rx="10" fill="#fff" stroke="#c0392b" stroke-width="2"/>
  <text x="389" y="94" text-anchor="middle" font-size="18" font-weight="700" fill="#a52a1d">utils.js</text>
  <text x="389" y="118" text-anchor="middle" font-size="16" fill="#555">everybody edits it</text>
  <rect x="34" y="182" width="214" height="68" rx="10" fill="#fff" stroke="#c0392b" stroke-width="2"/>
  <text x="141" y="212" text-anchor="middle" font-size="18" font-weight="700" fill="#a52a1d">DB inside routes</text>
  <text x="141" y="236" text-anchor="middle" font-size="16" fill="#555">SQL mixed with HTTP</text>
  <rect x="282" y="182" width="214" height="68" rx="10" fill="#fff" stroke="#c0392b" stroke-width="2"/>
  <text x="389" y="212" text-anchor="middle" font-size="18" font-weight="700" fill="#a52a1d">Permission checks?</text>
  <text x="389" y="236" text-anchor="middle" font-size="16" fill="#555">nobody sure where</text>
  <text x="265" y="280" text-anchor="middle" font-size="17" font-weight="700" fill="#a52a1d">Every developer invents a different layout</text>

  <line x1="532" y1="152" x2="576" y2="152" stroke="#e08a1e" stroke-width="5" marker-end="url(#arrOr)"/>

  <rect x="590" y="8" width="510" height="288" rx="14" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="845" y="42" text-anchor="middle" font-size="22" font-weight="800" fill="#1f6b40">NestJS: one shared team shape</text>
  <rect x="616" y="58" width="458" height="54" rx="10" fill="#fff7ef" stroke="#e08a1e" stroke-width="2"/>
  <text x="845" y="81" text-anchor="middle" font-size="18" font-weight="800" fill="#b85a2b">Named Request Pipeline</text>
  <text x="845" y="102" text-anchor="middle" font-size="16" fill="#555">guards · pipes · interceptors · filters</text>
  <line x1="845" y1="112" x2="845" y2="136" stroke="#2f7d4f" stroke-width="3" marker-end="url(#arrGr)"/>
  <rect x="616" y="140" width="458" height="114" rx="10" fill="#fff" stroke="#2f7d4f" stroke-width="2" stroke-dasharray="7 4"/>
  <text x="632" y="164" font-size="17" font-weight="800" fill="#1f6b40">@Module (one feature)</text>
  <rect x="632" y="176" width="188" height="64" rx="9" fill="#eef4fa" stroke="#336791" stroke-width="2"/>
  <text x="726" y="204" text-anchor="middle" font-size="18" font-weight="800" fill="#245077">Controller</text>
  <text x="726" y="227" text-anchor="middle" font-size="16" fill="#555">HTTP routes</text>
  <line x1="822" y1="208" x2="866" y2="208" stroke="#2f7d4f" stroke-width="3" marker-end="url(#arrGr)"/>
  <text x="844" y="198" text-anchor="middle" font-size="16" font-weight="800" fill="#1f6b40">DI</text>
  <rect x="870" y="176" width="188" height="64" rx="9" fill="#fff7ef" stroke="#e08a1e" stroke-width="2"/>
  <text x="964" y="204" text-anchor="middle" font-size="18" font-weight="800" fill="#b85a2b">Provider</text>
  <text x="964" y="227" text-anchor="middle" font-size="16" fill="#555">business logic</text>
  <text x="845" y="280" text-anchor="middle" font-size="17" font-weight="700" fill="#1f6b40">Runs on Express or Fastify — structure built in</text>
</svg>`;

/* SVG 2: Home kitchen (Express) vs Restaurant kitchen (NestJS). */
const kitchenSvg = () => `<svg viewBox="0 0 1110 315" width="1110" height="315" font-family="Arial">
  <defs>
    <marker id="arrKt" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#2f7d4f"/></marker>
  </defs>
  <rect x="10" y="8" width="390" height="298" rx="14" fill="#fff7ef" stroke="#e08a1e" stroke-width="2.5"/>
  <text x="205" y="42" text-anchor="middle" font-size="22" font-weight="800" fill="#b85a2b">Home Kitchen (Express)</text>
  <rect x="34" y="60" width="342" height="158" rx="12" fill="#fff" stroke="#e3c9ae" stroke-width="2"/>
  <text x="205" y="112" text-anchor="middle" font-size="38">🍳  🛒  🧼</text>
  <text x="205" y="154" text-anchor="middle" font-size="20" font-weight="800" fill="#404040">1 cook does everything</text>
  <text x="205" y="186" text-anchor="middle" font-size="16" fill="#666">shop, cook &amp; wash in one corner</text>
  <rect x="34" y="234" width="342" height="52" rx="10" fill="#eef4fa" stroke="#336791" stroke-width="2"/>
  <text x="205" y="266" text-anchor="middle" font-size="18" font-weight="700" fill="#245077">Fast &amp; free for 1 person</text>

  <rect x="430" y="8" width="670" height="298" rx="14" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="765" y="42" text-anchor="middle" font-size="22" font-weight="800" fill="#1f6b40">Restaurant Kitchen (NestJS)</text>

  <rect x="452" y="60" width="176" height="158" rx="10" fill="#eef4fa" stroke="#336791" stroke-width="2"/>
  <text x="540" y="102" text-anchor="middle" font-size="32">📦</text>
  <text x="540" y="136" text-anchor="middle" font-size="18" font-weight="800" fill="#245077">Supply room</text>
  <text x="540" y="162" text-anchor="middle" font-size="16" font-weight="700" fill="#336791">= DI container</text>
  <text x="540" y="190" text-anchor="middle" font-size="16" fill="#555">hands ingredients</text>

  <line x1="630" y1="139" x2="664" y2="139" stroke="#2f7d4f" stroke-width="3" marker-end="url(#arrKt)"/>

  <rect x="668" y="60" width="194" height="158" rx="10" fill="#fff" stroke="#2f7d4f" stroke-width="2"/>
  <text x="765" y="88" text-anchor="middle" font-size="17" font-weight="800" fill="#1f6b40">Stations = Modules</text>
  <rect x="684" y="100" width="162" height="30" rx="6" fill="#fff7ef" stroke="#e08a1e" stroke-width="1.5"/>
  <text x="765" y="121" text-anchor="middle" font-size="16" font-weight="700" fill="#b85a2b">🔥 Grill</text>
  <rect x="684" y="138" width="162" height="30" rx="6" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="1.5"/>
  <text x="765" y="159" text-anchor="middle" font-size="16" font-weight="700" fill="#1f6b40">🥗 Salad</text>
  <rect x="684" y="176" width="162" height="30" rx="6" fill="#eef4fa" stroke="#336791" stroke-width="1.5"/>
  <text x="765" y="197" text-anchor="middle" font-size="16" font-weight="700" fill="#245077">🥐 Pastry</text>

  <line x1="864" y1="139" x2="898" y2="139" stroke="#2f7d4f" stroke-width="3" marker-end="url(#arrKt)"/>

  <rect x="902" y="60" width="176" height="158" rx="10" fill="#fff7ef" stroke="#e08a1e" stroke-width="2"/>
  <text x="990" y="102" text-anchor="middle" font-size="32">🛎️</text>
  <text x="990" y="136" text-anchor="middle" font-size="18" font-weight="800" fill="#b85a2b">The pass</text>
  <text x="990" y="162" text-anchor="middle" font-size="16" font-weight="700" fill="#b85a2b">= Pipeline</text>
  <text x="990" y="190" text-anchor="middle" font-size="16" fill="#555">checks every plate</text>

  <rect x="452" y="234" width="626" height="52" rx="10" fill="#fff" stroke="#2f7d4f" stroke-width="2"/>
  <text x="765" y="266" text-anchor="middle" font-size="17" font-weight="700" fill="#1f6b40">20 cooks work smoothly — new cooks know every spot on day one</text>
</svg>`;

/* SVG 3: Timeline 2017 -> 2026 (from GitHub & npm registry). */
const timelineSvg = () => {
  const ev = [
    ['Feb 2017', 'GitHub repo', 'Kamil Myśliwiec (MIT)', '#336791'],
    ['May 2017', '@nestjs/core', 'first publish on npm', '#336791'],
    ['Sep 2017', 'Nest 4.0', 'early architecture', '#e08a1e'],
    ['2020–2023', 'v7 · v9 · v10', '~1 major / year', '#e08a1e'],
    ['Jan 2025', 'Nest 11.0', 'wide team adoption', '#b85a2b'],
    ['Aug 2026', 'Nest 12.0', '27 Aug · ESM-first', '#2f7d4f'],
  ];
  const W = 1110, H = 260, x0 = 100, step = (W - 200) / (ev.length - 1), cy = 130;
  let s = `<svg viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" font-family="Arial">`;
  s += `<line x1="40" y1="${cy}" x2="${W - 32}" y2="${cy}" stroke="#bfbfbf" stroke-width="5" stroke-linecap="round"/>`;
  s += `<path d="M${W - 34},${cy - 10} L${W - 14},${cy} L${W - 34},${cy + 10} z" fill="#b85a2b"/>`;
  ev.forEach(([y, t, d, m], i) => {
    const x = Math.round(x0 + i * step), up = i % 2 === 0;
    s += `<line x1="${x}" y1="${up ? cy - 30 : cy + 12}" x2="${x}" y2="${up ? cy - 12 : cy + 30}" stroke="${m}" stroke-width="2.5"/>`;
    s += `<circle cx="${x}" cy="${cy}" r="11" fill="${m}" stroke="#fff" stroke-width="3"/>`;
    s += `<text x="${x}" y="${up ? 32 : 186}" text-anchor="middle" font-size="22" font-weight="800" fill="${m}">${y}</text>`;
    s += `<text x="${x}" y="${up ? 60 : 214}" text-anchor="middle" font-size="19" font-weight="700" fill="#262626">${t}</text>`;
    s += `<text x="${x}" y="${up ? 86 : 240}" text-anchor="middle" font-size="16" fill="#555">${d}</text>`;
  });
  return s + '</svg>';
};

/* SVG 4: NestJS <-> Spring Boot mapping. */
const springMapSvg = () => {
  const rows = [
    ['@Module', 'groups feature & exports', '@Configuration', 'declares bean wiring', '#336791'],
    ['@Injectable', 'managed provider / service', '@Service', 'managed Spring bean', '#2f7d4f'],
    ['Guards', 'auth & permission checks', 'Spring Security filters', 'request access control', '#e08a1e'],
    ['Pipes + DTOs', 'validate & shape input', '@Valid + Bean Validation', 'DTO constraints', '#b85a2b'],
  ];
  let s = `<svg viewBox="0 0 1110 348" width="1110" height="348" font-family="Arial">`;
  s += `<text x="245" y="30" text-anchor="middle" font-size="23" font-weight="800" fill="#b85a2b">NestJS (TypeScript)</text>`;
  s += `<text x="865" y="30" text-anchor="middle" font-size="23" font-weight="800" fill="#1f6b40">Spring Boot (Java)</text>`;
  rows.forEach(([lt, ls, rt, rs, m], i) => {
    const y = 48 + i * 76;
    s += `<rect x="40" y="${y}" width="410" height="62" rx="10" fill="${m}" fill-opacity=".09" stroke="${m}" stroke-width="2.5"/>`;
    s += `<text x="245" y="${y + 28}" text-anchor="middle" font-size="20" font-weight="800" fill="${m}">${lt}</text>`;
    s += `<text x="245" y="${y + 51}" text-anchor="middle" font-size="16" fill="#555">${ls}</text>`;
    s += `<line x1="452" y1="${y + 31}" x2="658" y2="${y + 31}" stroke="#bfbfbf" stroke-width="3" stroke-dasharray="6 4"/>`;
    s += `<circle cx="555" cy="${y + 31}" r="19" fill="#fff7ef" stroke="#e08a1e" stroke-width="2.5"/>`;
    s += `<text x="555" y="${y + 39}" text-anchor="middle" font-size="24" font-weight="800" fill="#b85a2b">≈</text>`;
    s += `<rect x="660" y="${y}" width="410" height="62" rx="10" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>`;
    s += `<text x="865" y="${y + 28}" text-anchor="middle" font-size="20" font-weight="800" fill="#1f6b40">${rt}</text>`;
    s += `<text x="865" y="${y + 51}" text-anchor="middle" font-size="16" fill="#555">${rs}</text>`;
  });
  return s + '</svg>';
};

const badge = (name) =>
  `<span style="display:inline-flex;align-items:center;justify-content:center;padding:8px 14px;border-radius:8px;background:#eef4fa;border:1.5px solid #c9dbec;font-weight:800;font-size:19px;color:#245077">${name}</span>`;

export const slides = lamDeck({ chuong: 'Section 0 — Why NestJS', bai: '0.8' }, [
  /* 1. Cover */
  {
    cover: true,
    t: 'What NestJS is,<br>where it came from,<br>&amp; what you will build',
    sub: 'Start here (1/2): one shared backend architecture for Node.js teams<br>using TypeScript, modules, and dependency injection.',
  },

  /* 2. Learning goals */
  {
    t: 'What you will get from this lesson',
    body: icards([
      [iconSvg('<rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/>', '#336791'),
        'Why NestJS exists', 'How modules, controllers, providers, and DI give a team one shared backend shape.'],
      [iconSvg('<polyline points="16 18 22 12 16 6"/><polyline points="8 6 2 12 8 18"/>', '#e08a1e'),
        'Express vs Nest 12', 'The same endpoint side by side, real Node 22 startup logs, and the #1 beginner error.'],
      [iconSvg('<circle cx="12" cy="12" r="9"/><polyline points="12 7 12 12 15 15"/>', '#2f7d4f'),
        'History & Nest 12', 'From Kamil Myśliwiec (2017) to Nest 12 (Aug 2026): ESM, Standard Schema, Vitest.'],
      [iconSvg('<line x1="18" y1="20" x2="18" y2="10"/><line x1="12" y1="20" x2="12" y2="4"/><line x1="6" y1="20" x2="6" y2="14"/>', '#b85a2b'),
        'Honest comparisons', 'NestJS vs Express, Fastify, Hono, and Spring Boot — plus reading logo walls critically.'],
      [iconSvg('<path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"/><polyline points="22 4 12 14.01 9 11.01"/>', '#336791'),
        'Course outcomes', 'What you will build, prerequisites, and how this course connects to the rest of the site.'],
      [iconSvg('<path d="M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.77-3.77a6 6 0 0 1-7.94 7.94l-6.91 6.91a2.12 2.12 0 0 1-3-3l6.91-6.91a6 6 0 0 1 7.94-7.94l-3.76 3.76z"/>', '#2f7d4f'),
        'Hands-on practice', 'Diagnose a real <code class="i">UnknownDependenciesException</code> before you ever hit it yourself.'],
    ], 3, { fs: 18 }) +
    box('Focused scope', 'This course teaches <b>only what is specific to NestJS</b>. JavaScript, Express, REST, Prisma, and JWT have their own courses on cuongthai.com — we link to the exact lesson whenever needed.', 'lam'),
  },

  /* 3. Why teams outgrow bare Express */
  {
    t: 'Why teams outgrow bare Express',
    body: `${expressVsNest()}
${two(
  box('The Express pain after a few weeks', 'Routes pile into one file, DB calls live inside route handlers, everybody edits <code class="i">utils.js</code>, and nobody agrees where permission checks belong.', 'do2'),
  box('What NestJS answers for the whole team', 'Every feature is a <b>module</b>, HTTP lives in <b>controllers</b>, logic in <b>providers</b> injected by DI, and cross-cutting work has a named pipeline layer.', 'xanh'),
)}`,
  },

  /* 4. Everyday analogy */
  {
    t: 'Everyday analogy: home kitchen vs restaurant kitchen',
    body: `${kitchenSvg()}
${two(
  box('Why it feels heavier at first', 'For one quick dish, cooking at home (Express) is faster. Setting up stations and a pass feels like extra ceremony for a single route.', ''),
  box('Why companies pick NestJS', 'The supply room (<b>DI container</b>) brings ingredients so cooks never shop. Twenty cooks work in parallel, and new hires find everything on day one.', 'xanh'),
)}`,
  },

  /* 5. Express first */
  {
    t: 'See it first: GET /chao/:ten in Express',
    body: `${js(`import express from 'express';

const chao = (ten) => ({ loiChao: \`Xin chào \${ten}!\`, luc: new Date().toISOString() });

const app = express();
app.get('/chao/:ten', (req, res) => res.json(chao(req.params.ten)));
app.listen(3000, () => console.log('Express chạy ở cổng 3000'));`)}
${flow([
  { t: 'HTTP Request', s: 'GET /chao/Cuong', mau: '#336791' },
  { t: 'Express route', s: 'app.get handler', mau: '#e08a1e' },
  { t: 'chao(ten)', s: 'called directly', mau: '#b85a2b' },
  { t: 'JSON Response', s: '200 OK · res.json', mau: '#2f7d4f' },
], { h: 118, fs: 21 })}
${two(
  box('Great for small apps', '7 lines, zero boilerplate — one helper, one route, and port 3000 under your full control. Both Express and Nest 12 ran in Node 22 for this lesson.', 'xanh'),
  box('Now imagine 40 endpoints', 'Where do services, DTO validation, JWT guards, transactions, and unified error formats live? Express leaves every choice to you.', ''),
)}`,
  },

  /* 6. Nest 12 code */
  {
    t: 'The same endpoint in Nest 12',
    body: `${two(
      cot(
        cap('1 · Business logic — Provider (@Injectable)'),
        ts(`@Injectable()
class ChaoService {
  chao(ten: string) {
    return {
      loiChao: \`Xin chào \${ten}!\`,
      luc: new Date().toISOString(),
    };
  }
}`, { sm: true, hl: [1] }),
      ),
      cot(
        cap('2 · HTTP layer — Controller (@Controller)'),
        ts(`@Controller('chao')
class ChaoController {
  constructor(
    private readonly chaoService: ChaoService
  ) {} // Nest injects ChaoService
  @Get(':ten')
  chao(@Param('ten') ten: string) {
    return this.chaoService.chao(ten);
  }
}`, { sm: true, hl: [1, 3, 6] }),
      ),
    )}
${two(
  cot(
    cap('3 · Feature box & bootstrap — @Module + NestFactory'),
    ts(`// imports from '@nestjs/common' & '@nestjs/core'
@Module({ controllers: [ChaoController], providers: [ChaoService] })
class AppModule {}
const app = await NestFactory.create(AppModule);
await app.listen(3000);`, { sm: true, hl: [2, 4] }),
  ),
  box('Notice what is missing', 'You never wrote <code class="i">new ChaoService()</code>.<br><br>Nest’s DI container creates <code class="i">ChaoService</code> and injects it into <code class="i">ChaoController</code>.', 'xanh'),
  'r64',
)}`,
  },

  /* 7. Real startup log + curl */
  {
    t: 'Real output: reading the Nest 12 startup log',
    body: `${term(`$ node dist/main.js
[Nest] 8  - 11/23/2026, 8:27:52 PM     LOG [NestFactory] Starting Nest application...
[Nest] 8  - 11/23/2026, 8:27:52 PM     LOG [InstanceLoader] AppModule dependencies initialized +7ms
[Nest] 8  - 11/23/2026, 8:27:52 PM     LOG [RoutesResolver] ChaoController {/chao}: +3ms
[Nest] 8  - 11/23/2026, 8:27:52 PM     LOG [RouterExplorer] Mapped {/chao/:ten, GET} route +2ms
[Nest] 8  - 11/23/2026, 8:27:52 PM     LOG [NestApplication] Nest application successfully started +1ms
$ curl -s localhost:3000/chao/Cuong
{"loiChao":"Xin chào Cuong!","luc":"2026-11-23T20:27:54.302Z"}`, { ...TERM_OPTS, hl: [3, 4, 5, 8] })}
${flow([
  { t: '1. NestFactory', s: 'starts from AppModule', mau: '#336791' },
  { t: '2. InstanceLoader', s: 'creates objects (+7ms)', mau: '#e08a1e' },
  { t: '3. RouterExplorer', s: 'maps /chao/:ten GET', mau: '#b85a2b' },
  { t: '4. NestApplication', s: 'listens on port 3000', mau: '#2f7d4f' },
], { h: 120, fs: 21 })}
${box('Read the boot sequence', 'Nest <b>instantiates</b> every provider in <code class="i">AppModule</code>, <b>discovers</b> controllers and routes from decorators, and only then starts accepting HTTP requests.', 'lam')}`,
  },

  /* 8. The #1 beginner error */
  {
    t: '#1 error: UnknownDependenciesException',
    body: `<p style="margin:0;font-size:20px">Remove ${c('providers: [ChaoService]')} from ${c('AppModule')} and start again:</p>
${term(`[Nest] 8  - 11/23/2026, 8:28:00 PM     LOG [NestFactory] Starting Nest application...
[Nest] 8  - 11/23/2026, 8:28:00 PM   ERROR [ExceptionHandler] UnknownDependenciesException [Error]:
  Nest can't resolve dependencies of the ChaoController (?). Please make sure that the argument
  ChaoService at index [0] is available in the AppModule module.
Potential solutions:
- Is AppModule a valid NestJS module?
- If ChaoService is a provider, is it part of the current AppModule?
- If ChaoService is exported from a separate @Module, is that module imported within AppModule?`, { ...TERM_OPTS, hl: [2, 3, 4] })}
${vsd(
  ts(`@Module({
  controllers: [ChaoController],
  // providers: [ChaoService]  <-- missing!
})`, { sm: true }),
  ts(`@Module({
  controllers: [ChaoController],
  providers: [ChaoService],
})`, { sm: true, hl: [3] }),
  '✗ Missing provider',
  '✓ Registered in AppModule',
)}
<p style="margin:0;font-size:19px"><b>Three clues in one line:</b> class (${c('ChaoController')}) · missing arg (${c('ChaoService')} at index ${c('[0]')}) · module (${c('AppModule')}). Chapter 2 teaches you to read it in 5 seconds.</p>`,
  },

  /* 9. Six core NestJS terms (hub SVG) */
  {
    t: 'Six core NestJS terms at a glance',
    body: `${hub(['NestJS', 'Core'], [
      { t: '@Module', s: 'groups feature & sets exports', mau: '#2f7d4f' },
      { t: '@Controller', s: 'maps HTTP routes to methods', mau: '#336791' },
      { t: 'Provider (@Injectable)', s: 'service created by container', mau: '#e08a1e' },
      { t: 'Dependency Injection', s: 'receive deps — never call new', mau: '#b85a2b' },
      { t: 'Decorator (@Name)', s: 'attaches metadata & behaviour', mau: '#336791' },
      { t: 'Express / Fastify', s: 'underlying HTTP server engine', mau: '#2f7d4f' },
    ], { h: 446, bw: 292, bh: 80, fs: 20 })}
<p style="margin:0;font-size:20px;text-align:center"><b>NestJS</b> is a TypeScript application framework for Node.js that wires these six building blocks together.</p>`,
  },

  /* 10. Layers / Request pipeline */
  {
    t: 'Architecture: a named layer for every concern',
    body: `${layers([
      { t: '1. HTTP Engine', s: 'Express 5.3.0 (or Fastify)', mau: '#336791', ben: 'Receives raw HTTP request' },
      { t: '2. Middleware & Guards', s: 'auth · roles · permissions', mau: '#e08a1e', ben: 'Decides who is allowed in' },
      { t: '3. Pipes & Interceptors', s: 'DTO validation · logging', mau: '#b85a2b', ben: 'Validates input & wraps output' },
      { t: '4. Controller → Provider', s: 'route → injected service', mau: '#2f7d4f', ben: 'Runs your feature business logic' },
      { t: '5. Exception Filters', s: 'unified error responses', mau: '#c0392b', ben: 'Turns errors into clean HTTP JSON' },
    ], { bh: 58, gap: 22, fs: 21, mui: ['passes req', 'allowed', 'validated', 'throws on error'] })}
${box('Not a new HTTP server', 'Nest runs <b>on top of Express</b> by default (Express 5.3.0 in our run) and can swap to <b>Fastify</b> with one adapter — adding structure without hiding Node.js.', 'lam')}`,
  },

  /* 11. History & scale */
  {
    t: 'Where NestJS came from (2017 → 2026)',
    body: `${timelineSvg()}
${two(
  box('Origin & philosophy', 'Created by <b>Kamil Myśliwiec</b> (MIT). Official docs: Node had great libraries, but <i>“none of them effectively solves the main problem of architecture”</i> — Nest’s design is heavily inspired by <b>Angular</b>.', 'lam'),
  box('Ecosystem scale (Nov 2026)', '<b>77,131</b> GitHub stars · <b>25.4M</b> weekly npm downloads of <code class="i">@nestjs/core</code> (16–22 Nov 2026). Express: <b>209.8M</b> — still the base layer of most Node backends, including Nest.', 'xanh'),
)}`,
  },

  /* 12. What changed in Nest 12 */
  {
    t: 'What changed in Nest 12 (27 August 2026)',
    giua: true,
    body: icards([
      [iconSvg('<path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z"/>', '#336791'),
        'ESM-first packages', 'Core packages ship as native ES Modules. You will learn to work cleanly in both ESM and CommonJS projects.'],
      [iconSvg('<path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/><polyline points="9 12 11 14 15 10"/>', '#2f7d4f'),
        'Standard Schema validation', 'Works smoothly with modern TypeScript validators such as <b>Zod</b> and <b>Valibot</b>, alongside DTO classes.'],
      [iconSvg('<polyline points="4 17 10 11 4 5"/><line x1="12" y1="19" x2="20" y2="19"/>', '#e08a1e'),
        'Rebuilt CLI', 'A redesigned Nest CLI for generating modules, controllers, providers, and project scaffolding faster.'],
      [iconSvg('<polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"/>', '#b85a2b'),
        'Vitest & modern Node', '<b>Vitest</b> is the default test runner for new ESM projects. Requires <b>Node 20.19+</b> or <b>22.12+</b>.'],
    ], 2, { fs: 20 }) +
    box('Job-ready across versions', 'We build with <b>Nest 12</b> on Node 22 — and the core architecture carries over so you can read any existing <b>Nest 10 or 11</b> codebase at work.', 'lam'),
  },

  /* 13. Comparison table */
  {
    t: 'How NestJS differs from nearby technologies',
    body: `${bang(
      ['Framework', 'What it is', 'Structure', 'When people choose it'],
      [
        ['Express', 'Minimal HTTP library: routes + middleware', 'You invent it', 'Small services, learning, full control'],
        ['Fastify', 'Fast HTTP framework with schemas & plugins', 'Plugins, light', 'Throughput matters, team likes JSON Schema'],
        ['Hono', 'Tiny framework on Web standards (Node, Bun, edge)', 'Light', 'Edge/serverless, very small APIs'],
        ['NestJS', 'App framework on top of Express / Fastify', 'Modules, DI, decorators, fixed pipeline', 'Medium/large teams, long-lived TS backends, enterprise'],
        ['Spring Boot', 'Java application framework', 'IoC container, annotations, starters', 'Java enterprise; same ideas in another language'],
      ],
      { crit: true, hl: [3], co: 18 },
    )}
${box('Choosing pragmatically', 'Small service or edge API → <b>Express</b>, <b>Fastify</b>, or <b>Hono</b>. Medium/large team building a long-lived TypeScript backend → <b>NestJS</b>.', 'xanh')}`,
  },

  /* 14. Coming from Spring Boot */
  {
    t: 'Coming from Spring Boot? Same ideas in Nest',
    body: `${springMapSvg()}
${box('Learning both pays off', 'NestJS and Spring Boot solve the same architectural problems in two ecosystems. <b>Chapter 2</b> includes the full Nest ↔ Spring IoC translation table — and shows where the analogy breaks.', 'lam')}`,
  },

  /* 15. Production users & engineering skepticism */
  {
    t: 'Who runs Nest? Read sources like an engineer',
    giua: true,
    body: `${two(
      `<div class="card" style="padding:14px 16px"><div class="h">nestjs.com logo wall (checked 24 Nov 2026)</div>` +
      `<div style="display:flex;flex-wrap:wrap;gap:10px;margin:10px 0 12px">` +
      ['IBM', 'Adidas', 'Sanofi', 'Mercedes', 'BMW', 'Capgemini', 'GitLab', 'Decathlon', 'Roche', 'Société Générale'].map(badge).join('') +
      `</div><div class="cap">“Trusted by thousands of leading companies and organizations worldwide” — nestjs.com</div></div>`,
      box('Sponsors ≠ production users', '<b>Microsoft</b> and <b>Trilon</b> appear separately on nestjs.com as principal <i>sponsors</i>.<br><br>Sponsoring an open-source project is <b>not</b> proof of running it in production, so we do not count them.', 'do2'),
      'r64',
    )}
${vsd(
  `<p style="margin:0;font-size:20px">“IBM and BMW are on the homepage, so their whole company runs on NestJS — and Microsoft uses it too!”</p>`,
  `<p style="margin:0;font-size:20px">A logo means the company uses NestJS <b>somewhere</b>, not in every system. Always verify what a source actually claims.</p>`,
  '✗ Uncritical hype',
  '✓ Engineer’s reading',
)}`,
  },

  /* 16. After this course you can... */
  {
    t: 'After this course, you will be able to…',
    body: icards([
      [iconSvg('<rect x="2" y="2" width="8" height="6" rx="1.5"/><rect x="14" y="2" width="8" height="6" rx="1.5"/><rect x="8" y="15" width="8" height="6" rx="1.5"/><path d="M6 8v3.5h12V8"/><line x1="12" y1="11.5" x2="12" y2="15"/>', '#336791'),
        'Architecture & DI', 'Build Nest 12 (ESM/CJS), read Nest 10/11, master tokens/scopes/dynamic modules & prove DI with a 60-line container.'],
      [iconSvg('<polygon points="12 2 2 7 12 12 22 7 12 2"/><polyline points="2 17 12 22 22 17"/><polyline points="2 12 12 17 22 12"/>', '#e08a1e'),
        'Request pipeline', 'Place every concern cleanly: middleware, guards, interceptors, pipes, exception filters, custom decorators.'],
      [iconSvg('<path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/><line x1="9" y1="15" x2="15" y2="15"/>', '#2f7d4f'),
        'DTOs & OpenAPI', 'Validate inputs with DTOs, stop mass assignment, hide sensitive fields, and generate OpenAPI docs.'],
      [iconSvg('<ellipse cx="12" cy="5" rx="9" ry="3"/><path d="M21 12c0 1.66-4 3-9 3s-9-1.34-9-3"/><path d="M3 5v14c0 1.66 4 3 9 3s9-1.34 9-3V5"/>', '#b85a2b'),
        'Data & concurrency', 'Wire Prisma or TypeORM into DI, run transactions, and prevent double booking under concurrent load.'],
      [iconSvg('<rect x="3" y="11" width="18" height="11" rx="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/>', '#336791'),
        'Security & testing', 'Global JWT guard, roles & ownership checks; unit and end-to-end tests with Vitest and Jest.'],
      [iconSvg('<polyline points="22 12 18 12 15 21 9 3 6 12 2 12"/>', '#2f7d4f'),
        'Async & shipping', 'BullMQ jobs, schedules, events, WebSockets, microservices, Docker, health checks, and CI.'],
    ], 3, { fs: 17 }) +
    box('Capstone & job titles', 'Deliver and defend a <b>lab-booking API</b>. Common roles: <b>Backend Developer (Node.js/TS)</b>, <b>Full-stack (React + NestJS)</b>, and offshore/outsourcing teams for Japanese &amp; European clients.', 'xanh'),
  },

  /* 17. Prerequisites & related courses */
  {
    t: 'What you need before starting — and course map',
    giua: true,
    body: two(
      cot(
        box('Required', 'Small Express REST API (Node.js ch 1–8), basic TS classes/interfaces/generics, introductory SQL.', 'do2'),
        box('Helpful', 'TS 14.4 decorators, Docker basics (PostgreSQL &amp; Redis containers), Spring Boot for comparisons.', ''),
        box('Not required', 'Angular, RxJS (Ch 3 teaches the 3 operators you need), or any previous Nest experience.', 'xanh'),
      ),
      bang(
        ['When', 'Course', 'Why'],
        [
          ['Before', 'Node.js (ch 1–8), TypeScript (1–6, 14)', 'Nest is TS on Express — base must be solid'],
          ['Alongside', 'Prisma, Auth, API Design, Testing', 'Ch 4–8 link to them instead of re-teaching'],
          ['Alongside', 'Spring Boot', 'Same architecture ideas in Java'],
          ['After', 'Docker, CI, System Design, Fullstack', 'Deploy and scale what you build here'],
          ['School', 'Academy SDN302 (ch 8)', '1-session intro; this course is the full version'],
        ],
        { crit: true, co: 17, cap: 'Courses before, alongside & after' },
      ),
      'r46',
    ),
  },

  /* 18. Practice (10 min) */
  {
    t: 'Practice (10 min): read a Nest error before you need to',
    giua: true,
    body: `${steps([
      'From the <b>UnknownDependenciesException</b> output (slide 8), name: the <b>class</b> that failed, the <b>missing constructor argument</b>, and the <b>expected module</b>.',
      'Write the <b>one-line fix</b> in <code class="i">AppModule</code>.',
      '<b>Bonus:</b> guess the error if <code class="i">ChaoService</code> lives in a separate <code class="i">ChaoModule</code> imported by <code class="i">AppModule</code>, but <code class="i">ChaoModule</code> forgot to <code class="i">export</code> it.',
    ])}
${ts(`@Module({ controllers: [ChaoController], providers: [ChaoService] }) // 2) fix in AppModule
@Module({ providers: [ChaoService], exports: [ChaoService] })        // 3) bonus: ChaoModule`, { sm: true })}
${box('Answer', '<b>1)</b> Failed: <code class="i">ChaoController</code> · missing: arg index <code class="i">[0]</code> (<code class="i">ChaoService</code>) · expected in: <code class="i">AppModule</code>. <b>2)</b> Register <code class="i">ChaoService</code> in <code class="i">providers</code>. <b>3)</b> Same “can’t resolve dependencies” message — a module only shares what it puts in <code class="i">exports</code>.', 'xanh')}`,
  },

  /* 19. Check yourself */
  {
    t: 'Check yourself',
    to: true,
    giua: true,
    body: `<ol>
<li>Why does NestJS run <b>on top of</b> Express or Fastify — and what problem in Node does it solve?</li>
<li>We never wrote <code class="i">new ChaoService()</code>. Who created it, and why did removing <code class="i">providers</code> crash boot?</li>
<li>When does Express/Hono beat NestJS — and why don’t we count Microsoft as a Nest user?</li>
</ol>
${box('Answers', '<b>1)</b> Gives teams one shared architecture (modules, DI, pipeline) without rebuilding HTTP. <b>2)</b> Nest’s DI container (<code class="i">InstanceLoader</code>) creates registered providers; missing it throws <code class="i">UnknownDependenciesException</code>. <b>3)</b> Small, fast, or edge APIs; Microsoft is a principal <i>sponsor</i>, not a listed production user.', 'xanh')}`,
  },

  /* 20. Summary */
  {
    t: 'Summary',
    giua: true,
    body: `<ul>
<li><b>NestJS</b> = TypeScript framework on Express/Fastify with one shared shape: <b>modules, controllers, providers, request pipeline</b></li>
<li>Created in <b>2017</b> by <b>Kamil Myśliwiec</b> (Angular-inspired); <b>Nest 12</b> (Aug 2026) ships ESM-first with Standard Schema &amp; Vitest</li>
<li><b>DI</b> means Nest creates and injects objects; the #1 beginner error is a provider missing from a module (or not exported)</li>
<li><b>Express / Hono</b> for small &amp; fast · <b>NestJS</b> for teams &amp; long-lived backends · <b>Spring Boot</b> is the same idea in Java</li>
<li>Homepage logos (IBM, Adidas, BMW, GitLab, Roche…) prove <i>use</i>, not scale — read engineering sources critically</li>
</ul>
${box('Next lesson', '<b>Start here (2/2)</b>: real backend pitfalls, the full course roadmap, and how to study NestJS · <b>cuongthai.com/courses/nestjs</b>', 'xanh')}`,
  },
]);
