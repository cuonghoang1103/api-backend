/**
 * nst-03-1 — NestJS · Chapter 3 · Lesson 3.1
 * "Middleware: functional and class middleware, consumer.apply, and Express middleware reuse"
 * Nguồn: ngu-canh/bai-web.html (output chạy thật Node 22 · Nest 12 · Express 5 · helmet 8.3.0).
 */
import {
  lamDeck, ts, term, runTs, bang, two, cot, box, icards, iconSvg, hub, layers, vsd, c, anhAi,
} from './_nst-chung.mjs';

export const deck = {
  key: 'nst-03-1',
  code: 'NEST 3.1',
  title: 'Middleware in NestJS',
  sub: 'Functional & class middleware, consumer.apply, Express reuse, and Nest 11+ wildcards',
};

/* SVG 1 — Vị trí của Middleware trong dây chuyền request của NestJS. */
const pipelineSvg = () => {
  const boxes = [
    { x: 15, w: 190, t: 'Middleware', s: '1st · paths · 404s', m: '#e08a1e', fill: '#fff7ef', sw: 3.5, fs: 20 },
    { x: 231, w: 152, t: 'Guard', s: 'lesson 3.4', m: '#336791', fill: '#eef4fa', sw: 2.5, fs: 19 },
    { x: 409, w: 152, t: 'Interceptor', s: 'lesson 3.5', m: '#336791', fill: '#eef4fa', sw: 2.5, fs: 19 },
    { x: 587, w: 152, t: 'Pipe', s: 'lesson 3.3', m: '#336791', fill: '#eef4fa', sw: 2.5, fs: 19 },
    { x: 765, w: 152, t: 'Handler', s: 'controller', m: '#2f7d4f', fill: '#f1f9f4', sw: 2.5, fs: 19 },
    { x: 943, w: 152, t: 'Filter', s: 'lesson 3.2', m: '#c0392b', fill: '#fdf0ee', sw: 2.5, fs: 19 },
  ];
  let s = `<svg viewBox="0 0 1110 220" width="1110" height="220" font-family="Arial">` +
    `<defs><marker id="pArr" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#b85a2b"/></marker></defs>`;
  boxes.forEach((b, i) => {
    const cx = b.x + b.w / 2;
    s += `<rect x="${b.x}" y="18" width="${b.w}" height="92" rx="12" fill="${b.fill}" stroke="${b.m}" stroke-width="${b.sw}"/>`;
    s += `<text x="${cx}" y="58" text-anchor="middle" font-size="${b.fs}" font-weight="800" fill="${b.m}">${b.t}</text>`;
    s += `<text x="${cx}" y="88" text-anchor="middle" font-size="16" fill="#555">${b.s}</text>`;
    if (i < boxes.length - 1) {
      const nx = boxes[i + 1].x;
      s += `<line x1="${b.x + b.w + 2}" y1="64" x2="${nx - 4}" y2="64" stroke="#b85a2b" stroke-width="3" marker-end="url(#pArr)"/>`;
    }
  });
  // Ngoặc chú thích dưới Middleware vs các tầng sau
  s += `<path d="M18,124 L18,136 L202,136 L202,124 M110,136 L110,148" fill="none" stroke="#e08a1e" stroke-width="2.5"/>`;
  s += `<text x="110" y="174" text-anchor="middle" font-size="18" font-weight="700" fill="#b85a2b" font-family="Menlo,monospace">req, res, next</text>`;
  s += `<text x="110" y="200" text-anchor="middle" font-size="16" fill="#555">no ExecutionContext</text>`;
  s += `<path d="M234,124 L234,136 L1092,136 L1092,124 M663,136 L663,148" fill="none" stroke="#336791" stroke-width="2.5"/>`;
  s += `<text x="663" y="174" text-anchor="middle" font-size="19" font-weight="700" fill="#245077">Nest knows the controller class, handler method &amp; route metadata</text>`;
  s += `<text x="663" y="200" text-anchor="middle" font-size="16" fill="#555">ExecutionContext is available here — never inside middleware</text>`;
  return s + '</svg>';
};

/* SVG 2 — Vì sao TimingMiddleware phải chờ res.on('finish'). */
const finishTimelineSvg = () => {
  const items = [
    { x: 10, t: '1. Before handler', s: 't0 = clock.now()', m: '#336791', fill: '#eef4fa', mono: true },
    { x: 291, t: '2. Register listener', s: "res.on('finish', fn)", m: '#e08a1e', fill: '#fff7ef', mono: true },
    { x: 572, t: '3. Call next()', s: 'controller sends reply', m: '#2f7d4f', fill: '#f1f9f4', mono: false },
    { x: 853, t: "4. 'finish' fires", s: 'log statusCode &amp; ms', m: '#b85a2b', fill: '#fffaf5', mono: false },
  ];
  let s = `<svg viewBox="0 0 1110 112" width="1110" height="112" font-family="Arial">` +
    `<defs><marker id="fArr" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#b85a2b"/></marker></defs>`;
  items.forEach((it, i) => {
    const cx = it.x + 123.5;
    s += `<rect x="${it.x}" y="12" width="247" height="86" rx="11" fill="${it.fill}" stroke="${it.m}" stroke-width="2.5"/>`;
    s += `<text x="${cx}" y="48" text-anchor="middle" font-size="18" font-weight="800" fill="${it.m}">${it.t}</text>`;
    s += `<text x="${cx}" y="78" text-anchor="middle" font-size="16" fill="#444"${it.mono ? ' font-family="Menlo,monospace"' : ''}>${it.s}</text>`;
    if (i < items.length - 1) {
      s += `<line x1="${it.x + 249}" y1="55" x2="${items[i + 1].x - 4}" y2="55" stroke="#b85a2b" stroke-width="3" marker-end="url(#fArr)"/>`;
    }
  });
  return s + '</svg>';
};

/* SVG 3 — CORS: trình duyệt chặn JS, còn curl/script vẫn đọc dữ liệu 200 OK. */
const corsSvg = () => `<svg viewBox="0 0 1110 250" width="1110" height="250" font-family="Arial">
  <defs>
    <marker id="cAr" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#336791"/></marker>
    <marker id="cRed" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#c0392b"/></marker>
    <marker id="cGrn" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#2f7d4f"/></marker>
  </defs>
  <!-- Lane 1: Browser -->
  <rect x="6" y="4" width="1098" height="114" rx="14" fill="#fffaf5" stroke="#e3c9ae" stroke-width="2"/>
  <rect x="24" y="19" width="234" height="84" rx="11" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <text x="141" y="53" text-anchor="middle" font-size="20" font-weight="800" fill="#245077">Browser</text>
  <text x="141" y="82" text-anchor="middle" font-size="16" fill="#555">origin: evil.example</text>

  <line x1="262" y1="45" x2="394" y2="45" stroke="#336791" stroke-width="3" marker-end="url(#cAr)"/>
  <text x="328" y="36" text-anchor="middle" font-size="16" font-weight="700" fill="#245077">GET /rooms</text>
  <line x1="394" y1="79" x2="264" y2="79" stroke="#2f7d4f" stroke-width="3" marker-end="url(#cGrn)"/>
  <text x="328" y="102" text-anchor="middle" font-size="16" font-weight="700" fill="#1f6b40">200 OK + JSON</text>

  <rect x="400" y="19" width="306" height="84" rx="11" fill="#fff7ef" stroke="#e08a1e" stroke-width="2.5"/>
  <text x="553" y="53" text-anchor="middle" font-size="20" font-weight="800" fill="#b85a2b">NestJS Server</text>
  <text x="553" y="82" text-anchor="middle" font-size="16" fill="#555" font-family="Menlo,monospace">ACAO: https://lab.…</text>

  <line x1="710" y1="61" x2="778" y2="61" stroke="#2f7d4f" stroke-width="3" stroke-dasharray="6 4" marker-end="url(#cGrn)"/>
  <rect x="784" y="19" width="302" height="84" rx="11" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="935" y="53" text-anchor="middle" font-size="20" font-weight="800" fill="#1f6b40">Browser blocks JS</text>
  <text x="935" y="82" text-anchor="middle" font-size="16" fill="#555">origin mismatch → hidden</text>

  <!-- Lane 2: curl / Postman / script -->
  <rect x="6" y="132" width="1098" height="114" rx="14" fill="#fdf0ee" stroke="#e3a59c" stroke-width="2"/>
  <rect x="24" y="147" width="234" height="84" rx="11" fill="#fff" stroke="#c0392b" stroke-width="2.5"/>
  <text x="141" y="181" text-anchor="middle" font-size="20" font-weight="800" fill="#a52a1d">curl / script</text>
  <text x="141" y="210" text-anchor="middle" font-size="16" fill="#555">origin: evil.example</text>

  <line x1="262" y1="173" x2="394" y2="173" stroke="#c0392b" stroke-width="3" marker-end="url(#cRed)"/>
  <text x="328" y="164" text-anchor="middle" font-size="16" font-weight="700" fill="#a52a1d">GET /rooms</text>
  <line x1="394" y1="207" x2="264" y2="207" stroke="#c0392b" stroke-width="3" marker-end="url(#cRed)"/>
  <text x="328" y="230" text-anchor="middle" font-size="16" font-weight="700" fill="#a52a1d">200 OK + JSON</text>

  <rect x="400" y="147" width="306" height="84" rx="11" fill="#fff7ef" stroke="#e08a1e" stroke-width="2.5"/>
  <text x="553" y="181" text-anchor="middle" font-size="20" font-weight="800" fill="#b85a2b">NestJS Server</text>
  <text x="553" y="210" text-anchor="middle" font-size="16" fill="#a52a1d" font-weight="700">still answers 200 OK!</text>

  <line x1="710" y1="189" x2="778" y2="189" stroke="#c0392b" stroke-width="3" marker-end="url(#cRed)"/>
  <rect x="784" y="147" width="302" height="84" rx="11" fill="#fff" stroke="#c0392b" stroke-width="2.5"/>
  <text x="935" y="181" text-anchor="middle" font-size="20" font-weight="800" fill="#a52a1d">Script reads data!</text>
  <text x="935" y="210" text-anchor="middle" font-size="16" fill="#555">CORS is NOT server auth</text>
</svg>`;

/* SVG 5 — Production: API Gateway → Nest requestId validation → Logs & Response. */
const gatewaySvg = () => `<svg viewBox="0 0 1110 218" width="1110" height="218" font-family="Arial">
  <defs><marker id="gArr" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#b85a2b"/></marker></defs>
  <rect x="10" y="18" width="232" height="182" rx="12" fill="#fdf0ee" stroke="#c0392b" stroke-width="2.5"/>
  <text x="126" y="52" text-anchor="middle" font-size="19" font-weight="800" fill="#a52a1d">Client / Attacker</text>
  <text x="126" y="92" text-anchor="middle" font-size="16" fill="#1f6b40" font-weight="700">valid: abc123</text>
  <text x="126" y="128" text-anchor="middle" font-size="16" fill="#a52a1d" font-family="Menlo,monospace">&lt;script&gt;alert(1)</text>
  <text x="126" y="164" text-anchor="middle" font-size="16" fill="#a52a1d">10 KB garbage</text>

  <line x1="244" y1="109" x2="282" y2="109" stroke="#b85a2b" stroke-width="3" marker-end="url(#gArr)"/>

  <rect x="286" y="38" width="220" height="142" rx="12" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <text x="396" y="78" text-anchor="middle" font-size="20" font-weight="800" fill="#245077">API Gateway</text>
  <text x="396" y="114" text-anchor="middle" font-size="16" fill="#555">Kong · AWS ALB</text>
  <text x="396" y="144" text-anchor="middle" font-size="16" fill="#555">Azure API Mgmt</text>

  <line x1="508" y1="109" x2="546" y2="109" stroke="#b85a2b" stroke-width="3" marker-end="url(#gArr)"/>

  <rect x="550" y="18" width="280" height="182" rx="12" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="3"/>
  <text x="690" y="52" text-anchor="middle" font-size="19" font-weight="800" fill="#1f6b40">requestId middleware</text>
  <text x="690" y="92" text-anchor="middle" font-size="16" fill="#262626" font-family="Menlo,monospace">/^[\\w-]{1,64}$/</text>
  <text x="690" y="130" text-anchor="middle" font-size="16" fill="#1f6b40" font-weight="700">✓ match → keep ID</text>
  <text x="690" y="166" text-anchor="middle" font-size="16" fill="#b85a2b" font-weight="700">✗ fail → fresh UUID</text>

  <line x1="832" y1="109" x2="870" y2="109" stroke="#b85a2b" stroke-width="3" marker-end="url(#gArr)"/>

  <rect x="874" y="38" width="226" height="142" rx="12" fill="#fff7ef" stroke="#e08a1e" stroke-width="2.5"/>
  <text x="987" y="78" text-anchor="middle" font-size="20" font-weight="800" fill="#b85a2b">Logs &amp; Reply</text>
  <text x="987" y="114" text-anchor="middle" font-size="16" fill="#444" font-family="Menlo,monospace">x-request-id: ok</text>
  <text x="987" y="144" text-anchor="middle" font-size="16" fill="#555">safe across services</text>
</svg>`;

/* Icon nét mảnh dùng cho icards. */
const icoGate = iconSvg('<path d="M3 20h18M5 20V8l7-4 7 4v12M9 20v-6h6v6"/>', '#e08a1e');
const icoCode = iconSvg('<path d="M8 9l-4 3 4 3M16 9l4 3-4 3M13 6l-2 12"/>', '#336791');
const icoRoute = iconSvg('<circle cx="6" cy="6" r="2.5"/><circle cx="18" cy="6" r="2.5"/><circle cx="18" cy="18" r="2.5"/><path d="M8.5 6H15.5M6 8.5V15a3 3 0 0 0 3 3h6.5"/>', '#2f7d4f');
const icoShield = iconSvg('<path d="M12 3l7 3v5c0 4.5-3 8-7 10-4-2-7-5.5-7-10V6l7-3z"/><path d="M9 12l2 2 4-4"/>', '#c0392b');
const icoOrder = iconSvg('<path d="M4 7h12M13 4l3 3-3 3M4 17h12M13 14l3 3-3 3"/>', '#336791');
const icoSkip = iconSvg('<circle cx="12" cy="12" r="9"/><path d="M8 12h8"/>', '#c0392b');
const icoTarget = iconSvg('<circle cx="12" cy="12" r="8"/><circle cx="12" cy="12" r="4"/><circle cx="12" cy="12" r="1"/>', '#2f7d4f');

export const slides = lamDeck({ chuong: 'Chapter 3 — The request pipeline', bai: '3.1' }, [
  /* 1 — Cover */
  {
    cover: true,
    t: 'Middleware: the gate before<br>Nest knows anything',
    sub: 'Functional &amp; class middleware, consumer.apply,<br>Express reuse, and Nest 11+ wildcards.',
  },

  /* 2 — Learning goals */
  {
    t: 'What you will get from this lesson',
    to: true,
    giua: true,
    body: `
${icards([
  [icoGate, 'First layer in the pipeline', `Why middleware sees only ${c('(req, res, next)')} — never which controller method runs.`],
  [icoCode, 'Functional vs class middleware', `Plain functions for simple tasks; ${c('@Injectable()')} classes when you need Nest DI.`],
  [icoRoute, 'MiddlewareConsumer &amp; wildcards', `Chain ${c('apply()')}, ${c('exclude()')}, ${c('forRoutes()')} — and avoid Nest 11+ wildcard traps.`],
  [icoShield, 'Express reuse &amp; common pitfalls', `Plug in ${c('helmet()')} and CORS via ${c('app.use()')}, and never hang a request by forgetting ${c('next()')}.`],
], 2, { fs: 20 })}
${box('Mental model', 'Middleware is <b>intentionally the dumbest layer</b>: it runs on URL paths before routing, which makes it perfect for cross-cutting work that applies to every request.', 'lam')}`,
  },

  /* 3 — Everyday analogy */
  {
    t: "Everyday analogy: the building's front gate",
    giua: true,
    body: two(
      anhAi('nst-03-1-gate', {
        w: 510,
        h: 390,
        cap: 'Gate guard: logs every visitor and hands out badges — before knowing the room.',
      }),
      cot(
        `<p style="margin:0;font-size:23px">At the front gate of an office building, the guard writes every visitor into the logbook and hands out a <b>visitor badge</b>.</p>`,
        box('Gate guard ≠ floor receptionist', 'The gate guard does <b>not</b> know which meeting room you are heading to or whether you are allowed in — that is the floor receptionist (a Nest <b>Guard</b>, lesson 3.4).', 'lam'),
        box('Forget to open the barrier?', `If the guard never raises the barrier (${c('next()')}), nobody gets in — and nobody gets told why. The visitor just stands there waiting.`, 'do2'),
      ),
    ),
  },

  /* 4 — Pipeline position (SVG #1) */
  {
    t: 'First in the NestJS request pipeline',
    body: `
<p style="margin:0;font-size:23px">Chapter 1.4 introduced the six-stage pipeline. <b>Middleware runs first</b> — right on top of Express, before Nest’s router picks any controller handler.</p>
${pipelineSvg()}
${two(
  box('Dumb on purpose', `It sees only raw ${c('req')}, ${c('res')}, and ${c('next')} — zero knowledge of controllers, decorators, or return values.`, 'lam'),
  box('Why that is useful', 'Ideal for work that applies to <b>every</b> request (even 404s): request IDs, access logs, security headers, CORS, and body limits.', 'xanh'),
)}`,
  },

  /* 5 — Functional vs class middleware */
  {
    t: 'Two shapes: functional vs class middleware',
    giua: true,
    body: `
<p style="margin:0;font-size:23px">NestJS supports two styles of middleware — choose based on whether you need <b>Dependency Injection</b>:</p>
${bang(
  ['Criteria', 'Functional middleware', 'Class middleware'],
  [
    ['Signature', `${c('(req, res, next) => void')}`, `${c('@Injectable()')} + ${c('implements NestMiddleware')}`],
    ['Nest DI', 'None — plain Express-style function', 'Full constructor DI (Clock, Config, Logger, repo)'],
    ['Boilerplate', 'Minimal — one exported function', `Class + ${c('use(req, res, next)')} method`],
    ['When to use', 'Stateless tasks: request ID, header hygiene', 'Any middleware that depends on a Nest provider'],
  ],
  { co: 21, crit: true },
)}
${box('Rule of thumb', 'Start with a <b>functional middleware</b> when it needs no services. Switch to a <b>class middleware</b> the moment you need Dependency Injection.', 'xanh')}`,
  },

  /* 6 — Experiment 1a: Functional middleware */
  {
    t: 'Experiment 1 (1/3): Functional middleware — requestId',
    body: `
${ts(`// 1) Functional middleware: no DI, plain (req, res, next) like Express
export function requestId(req: Request, res: Response, next: NextFunction) {
  const raw = req.header('x-request-id');
  // Accept upstream ID, NEVER trust blindly: [\\w-] only, max 64 chars
  const id = raw && /^[\\w-]{1,64}$/.test(raw)
    ? raw
    : randomUUID().slice(0, 8);
  (req as any).id = id;
  res.setHeader('x-request-id', id);
  next();
}`, { hl: [5, 6, 7, 10] })}
${two(
  box('Propagate or generate', `Keeps a valid ${c('x-request-id')} from an upstream gateway so one ID follows the request; otherwise mints an 8-char UUID prefix.`, 'lam'),
  box('Never trust a request header', `A header copied into logs and responses is <b>untrusted user input</b>. The allowlist regex rejects ${c('<script>')} payloads and oversized garbage.`, 'do2'),
)}`,
  },

  /* 7 — Experiment 1b: Class middleware + SVG #2 */
  {
    t: 'Experiment 1 (2/3): TimingMiddleware (class)',
    body: `
${ts(`@Injectable() export class Clock { now() { return performance.now(); } }
@Injectable()
export class TimingMiddleware implements NestMiddleware {
  private log = new Logger('HTTP');
  constructor(private readonly clock: Clock) {}
  use(req: Request, res: Response, next: NextFunction) {
    const t0 = this.clock.now();
    res.on('finish', () => {
      const ms = (this.clock.now() - t0).toFixed(1);
      this.log.log(\`\${req.method} \${req.originalUrl} → \${res.statusCode} \${ms} ms id=\${(req as any).id}\`);
    });
    next();
  }
}`, { sm: true, hl: [3, 5, 8, 12] })}
${finishTimelineSvg()}`,
  },

  /* 8 — Experiment 1c: NestModule & MiddlewareConsumer */
  {
    t: 'Experiment 1 (3/3): Wiring with MiddlewareConsumer',
    body: `
${ts(`@Module({ controllers: [RoomsController, HealthController], providers: [Clock] })
class AppModule implements NestModule {
  configure(consumer: MiddlewareConsumer) {
    consumer
      .apply(requestId, TimingMiddleware)                    // runs in listed order
      .exclude({ path: 'health', method: RequestMethod.GET }) // skips BOTH middlewares
      .forRoutes('*path');                                   // Nest 11+: named wildcard
  }
}`, { hl: [5, 6, 7] })}
${icards([
  [icoOrder, 'apply(a, b)', `Executes strictly left-to-right: ${c('requestId')} runs first so ${c('TimingMiddleware')} can log ${c('req.id')}.`],
  [icoSkip, 'exclude(…)', `Applies to the <b>entire</b> ${c('apply()')} group — keeps noisy load-balancer ${c('GET /health')} probes out of access logs.`],
  [icoTarget, 'forRoutes(…)', `Accepts path strings, ${c('{ path, method }')} objects, or controller classes like ${c('RoomsController')}.`],
], 3, { fs: 18 })}`,
  },

  /* 9 — Experiment 1 real output */
  {
    t: 'Experiment 1: Real output — five things to notice',
    body: `
${term(`[Nest] LOG [NestApplication] Nest application successfully started +1ms
[Nest] LOG [HTTP] GET /rooms → 200 2.8 ms id=4d3491d8
  /rooms → 200  x-request-id=4d3491d8
[Nest] LOG [HTTP] GET /rooms/7 → 200 0.7 ms id=abc123
  /rooms/7 → 200  x-request-id=abc123
[Nest] LOG [HTTP] GET /rooms → 200 0.3 ms id=e73baffa
  /rooms → 200  x-request-id=e73baffa
  /health → 200  x-request-id=null
[Nest] LOG [HTTP] GET /khong-co → 404 0.7 ms id=d3fcab16
  /khong-co → 404  x-request-id=d3fcab16`, { sm: true, hl: [6, 8, 9] })}
${bang(
  ['Request', 'Result in output', 'What it proves'],
  [
    [c('GET /rooms'), `id=${c('4d3491d8')} in header &amp; log`, `Generated by ${c('requestId')}, read by ${c('TimingMiddleware')} (order works)`],
    [`${c('/rooms/7')} + ${c('abc123')}`, `kept id=${c('abc123')}`, 'Valid upstream trace ID passes through unchanged'],
    [`${c('/rooms')} + ${c('<script>…')}`, `replaced with ${c('e73baffa')}`, 'Untrusted header failed allowlist regex and was replaced'],
    [c('GET /health'), `${c('x-request-id=null')}, no log`, `${c('exclude()')} skipped <b>both</b> middlewares in the group`],
    [c('GET /khong-co'), `404 still got ${c('d3fcab16')}`, 'Middleware runs on paths <b>before</b> Nest picks a handler'],
  ],
  { co: 17, crit: true },
)}`,
  },

  /* 10 — Experiment 2a: Reusing Express middleware (helmet) */
  {
    t: 'Experiment 2: Express middleware via app.use()',
    body: `
${ts(`const app = await NestFactory.create(AppModule, { logger: ['warn', 'error'] });
if (process.env.HELMET) app.use(helmet());            // Express middleware as-is
app.enableCors({ origin: 'https://lab.…' });          // configured before listen()
await app.listen(3000);`, { sm: true, hl: [2, 3] })}
${two(
  term(`  GET /rooms → 200
    access-control-allow-origin: https://lab.…
    content-type: application/json; charset=utf-8
    vary: Origin
    x-powered-by: Express`, { sm: true, title: 'without helmet()', hl: [5] }),
  term(`## HELMET=1
  GET /rooms → 200
    content-security-policy: default-src 'self';…
    strict-transport-security: max-age=31536000;…
    x-content-type-options: nosniff
    x-frame-options: SAMEORIGIN (+8 sec headers)`, { sm: true, title: 'with app.use(helmet())', hl: [3, 5] }),
)}
${box('No wrapper required', `Any Express middleware (${c('helmet')}, ${c('compression')}, raw-body parsers) attaches directly via ${c('app.use()')} in ${c('main.ts')} before ${c('listen()')}. ${c('helmet()')} adds security headers and removes ${c('x-powered-by: Express')}.`, 'xanh')}`,
  },

  /* 11 — Experiment 2b: CORS myth vs reality (SVG #3) */
  {
    t: 'CORS does not protect your server',
    body: `
<p style="margin:0;font-size:22px">In Experiment 2, we sent ${c('origin: https://evil.example')} — yet Nest still returned <b>200 OK</b> with the JSON body and ${c('access-control-allow-origin: https://lab.…')}.</p>
${corsSvg()}
${two(
  box('What CORS actually enforces', 'It instructs <b>web browsers</b> not to expose the response to JavaScript from another origin. The server already executed the request.', 'lam'),
  box('What protects the API', `Tools like ${c('curl')}, Postman, and scripts ignore CORS completely. Authentication and authorization belong in a <b>Guard</b> (lesson 3.4).`, 'do2'),
)}`,
  },

  /* 12 — Experiment 3: Forgetting next() trap */
  {
    t: 'Trap: forgetting next() hangs the request silently',
    body: `
${vsd(
  ts(`function quenNext(req: Request,
  _res: Response, _next: NextFunction) {
  console.log(\`[quenNext] \${req.originalUrl}\`);
  // forgot next() — or early if-return!
}`, { sm: true, hl: [4] }),
  ts(`function safeMw(req: Request,
  res: Response, next: NextFunction) {
  if (!isAllowed(req))
    return res.status(400).json({ ok: false });
  next(); // or next(err)
}`, { sm: true, hl: [4, 5] }),
  '✗ Wrong — request stuck forever',
  '✓ Right — every path terminates',
)}
${term(`  [quenNext] thấy GET /rooms … rồi quên gọi next()
  GET /rooms → sau 2 s vẫn không có phản hồi (AbortError)`, { sm: true, title: 'Experiment 3 · real output (2 s AbortController)', hl: [2] })}
${box('Hard rule', `No exception, no log, no HTTP response — the client hangs until timeout (2 s in our test; browsers wait minutes). Every branch in a middleware must end with ${c('next()')}, ${c('next(err)')}, or sending a response.`, 'do2')}`,
  },

  /* 13 — Experiment 4: Nest 11+ / Express 5 wildcards */
  {
    t: 'Experiment 4: Nest 11+ (Express 5) wildcards',
    body: `
${runTs(
`configure(c: MiddlewareConsumer) {
  c.apply(dem).forRoutes(P);  // requests: GET / · GET /rooms · GET /rooms/7/bookings
}`,
`  forRoutes('*') → middleware chạy cho: ["/","/rooms","/rooms/7/bookings"]
  forRoutes('*path') → middleware chạy cho: ["/rooms","/rooms/7/bookings"]
  forRoutes('{*path}') → middleware chạy cho: ["/","/rooms","/rooms/7/bookings"]
[Nest] WARN [LegacyRouteConverter] Unsupported route path: "/rooms/*". …
  forRoutes('rooms/*') → middleware chạy cho: ["/rooms/7/bookings"]
  forRoutes('rooms/{*path}') → middleware chạy cho: ["/rooms/7/bookings"]`,
  { sm: true, hlOut: [2, 3, 4] },
)}
${bang(
  ['Pattern', '/', '/rooms', '/rooms/7/bookings', 'Verdict (Express 5 / path-to-regexp 8)'],
  [
    [c("'*'"), '✓', '✓', '✓', 'Silently converted by Nest'],
    [c("'*path'"), '<span class="do">✗</span>', '✓', '✓', 'Needs ≥ 1 segment — <b>misses /</b>'],
    [c("'{*path}'"), '<span class="xanh">✓</span>', '<span class="xanh">✓</span>', '<span class="xanh">✓</span>', '<span class="xanh">Use this for "every route"</span> (braces = optional)'],
    [c("'rooms/*'"), '✗', '✗', '✓', '<span class="do">WARN LegacyRouteConverter</span> — old Nest 10 syntax'],
    [c("'rooms/{*path}'"), '✗', '<span class="do">✗</span>', '✓', 'Missed /rooms despite braces — always test patterns'],
  ],
  { co: 17, crit: true },
)}`,
  },

  /* 14 — Where middleware fits (SVG #4: layers) */
  {
    t: 'Where middleware fits — and where it does not',
    body: `
${layers([
  { t: 'Middleware (3.1)', s: 'req, res, next · even 404s', mau: '#e08a1e', ben: 'Request ID, access log, helmet, CORS, raw body' },
  { t: 'Guard (3.4)', s: 'ExecutionContext · allow/deny', mau: '#336791', ben: 'Auth &amp; role checks using route metadata' },
  { t: 'Interceptor (3.5)', s: 'wraps handler before/after', mau: '#2f7d4f', ben: 'Transform return value, time handler only' },
  { t: 'Pipe (3.3)', s: 'transforms &amp; validates args', mau: '#6f42c1', ben: 'Parse params &amp; body into typed DTOs' },
  { t: 'Exception Filter (3.2)', s: 'catches thrown errors', mau: '#c0392b', ben: 'Standard HTTP error response shape' },
], { bh: 60, gap: 20, fs: 21 })}
${box('Quick decision test', `Need route metadata (like ${c('@Roles()')}) or the handler’s return value? <b>Not middleware</b> — put it in a Guard, Pipe, Interceptor, or Filter.`, 'lam')}`,
  },

  /* 15 — On the job: API gateway tracing & security review (SVG #5) */
  {
    t: 'On the job: gateway trace IDs & security review',
    body: `
${gatewaySvg()}
${two(
  box('Classic first ticket', 'Production services usually sit behind an API gateway (<b>Kong</b>, <b>AWS ALB</b>, <b>Azure API Management</b>) that stamps a trace header. Common onboarding ticket: <i>"preserve the gateway’s request ID and log it everywhere"</i> — Experiment 1 with your gateway’s header name.', 'lam'),
  box('What security reviewers ask', `<b>"What happens when a client sends 10 KB of garbage or control characters in that header?"</b> Echoing raw headers into logs enables log forging and storage bloat. Validate format &amp; length with <span style="white-space:nowrap">${c('/^[\\w-]{1,64}$/')}</span> before trusting.`, 'do2'),
)}`,
  },

  /* 16 — Exercise (15 min) & double-execution trap */
  {
    t: 'Exercise: match /rooms and children, skip /',
    body: `
${box('Task (15 min)', `Run the timing middleware for ${c('/rooms')} and every route under it (${c('/rooms/7/bookings')}), but <b>NOT</b> for ${c('/')}. Check with the Experiment 4 counting script.`, 'lam')}
${term(`  forRoutes('rooms') → middleware chạy cho: ["/rooms","/rooms/7/bookings"]
  forRoutes('rooms,rooms/*path') → middleware chạy cho: ["/rooms","/rooms/7/bookings","/rooms/7/bookings"]`, { sm: true, title: 'Real verification output', hl: [2] })}
${vsd(
  `<p style="margin:0;font-size:19px">Adding ${c("'rooms/*path'")} "just to be safe" overlaps the prefix mount:</p>
   <p style="margin:6px 0 0;font-size:19px">${c('/rooms/7/bookings')} runs <b>TWICE</b> — duplicate log lines, two request IDs, double-counted metrics!</p>`,
  `<p style="margin:0;font-size:19px">${c("forRoutes('rooms')")} is enough — a plain path mounts like Express ${c("app.use('/rooms')")} (prefix match), so children are already included.</p>
   <p style="margin:6px 0 0;font-size:19px">${c('forRoutes(RoomsController)')} also works and survives path renames.</p>`,
  '✗ Trap: overlapping patterns run twice',
  '✓ Answer: plain prefix or controller',
)}`,
  },

  /* 17 — Key terms (SVG #6: hub) */
  {
    t: 'Key terms to remember',
    giua: true,
    body: hub('Middleware', [
      { t: 'NestMiddleware', s: 'class interface · use() + DI', mau: '#336791' },
      { t: 'MiddlewareConsumer', s: 'apply().exclude().forRoutes()', mau: '#e08a1e' },
      { t: 'forRoutes', s: 'paths, methods, or controllers', mau: '#2f7d4f' },
      { t: '{*path}', s: 'optional wildcard (Nest 11+)', mau: '#b85a2b' },
      { t: 'helmet', s: 'Express headers via app.use()', mau: '#c0392b' },
    ], { w: 1110, h: 465, bw: 330, bh: 84, fs: 21 }),
  },

  /* 18 — Check yourself */
  {
    t: 'Check yourself',
    to: true,
    giua: true,
    body: `
<ol>
  <li>Why can middleware <b>not</b> check a route’s ${c('@Roles()')} metadata — and which layer should do it instead?</li>
  <li>What happens if a middleware returns early without calling ${c('next()')} or sending a response?</li>
  <li>In Nest 11+ (Express 5), why does ${c("forRoutes('*path')")} miss ${c('/')}, and what should you write instead?</li>
</ol>
${box('Answers', `1) Middleware runs on URL paths before Nest selects a handler and has no ${c('ExecutionContext')} — use a <b>Guard</b> (3.4). 2) The request hangs silently with no error or log until the client times out. 3) ${c('*path')} requires at least one path segment; use ${c("'{*path}'")} (braces = optional) to match ${c('/')} too.`, 'xanh')}`,
  },

  /* 19 — Summary */
  {
    t: 'Summary',
    to: true,
    giua: true,
    body: `
<ul>
  <li><b>Runs first</b> before routing (even 404s) — knows nothing about handlers</li>
  <li><b>Function</b> for simple tasks; <b>class</b> when you need Nest DI</li>
  <li>Every branch must end in ${c('next()')}, ${c('next(err)')}, or a response — or requests hang silently</li>
  <li>Reuse Express middleware (${c('helmet')}, CORS, compression) via ${c('app.use()')} — CORS never replaces auth</li>
  <li>Nest 11+: ${c("'{*path}'")} for all routes; plain ${c("'rooms'")} covers children; overlaps run twice</li>
</ul>
${box('Next lesson', '<b>3.2 — Exception filters</b>: catching thrown errors and returning one consistent HTTP error shape.', 'lam')}`,
  },
]);
