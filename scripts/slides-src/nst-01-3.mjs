/**
 * nst-01-3 — NestJS · Chapter 1 · Lesson 1.3 "Controllers: routes, params, query, body, status codes and headers"
 * Nguồn: ngu-canh/bai-web.html (Chapter 1 · Lesson 1.3). Mọi mã TS, curl output và số đo ReDoS lấy trực tiếp từ bài web.
 */
import { lamDeck, ts, runTs, bang, two, box, steps, icards, iconSvg, hub, flow, vsd, c, cap } from './_nst-chung.mjs';

export const deck = {
  key: 'nst-01-3',
  code: 'NEST 1.3',
  title: 'Controllers: routes, params, query & headers',
  sub: 'One decorator, one curl — plus route order, @Res() traps & CVE-2024-45296',
};

/* SVG 1 — Slide 3: Controller as a front desk translating HTTP <-> TypeScript method. */
const frontDeskSvg = () => `<svg viewBox="0 0 1110 255" width="1110" height="255" font-family="Arial">
  <defs><marker id="fdA" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#b85a2b"/></marker></defs>
  <rect x="10" y="20" width="285" height="214" rx="14" fill="#eef4fa" stroke="#336791" stroke-width="3"/>
  <text x="152" y="52" text-anchor="middle" font-size="22" font-weight="800" fill="#245077">HTTP Request</text>
  <rect x="26" y="68" width="253" height="32" rx="6" fill="#fff" stroke="#c9dbec" stroke-width="1.5"/>
  <text x="152" y="90" text-anchor="middle" font-size="16" font-family="Menlo,monospace" fill="#333">Path: /demo/users/42</text>
  <rect x="26" y="108" width="253" height="32" rx="6" fill="#fff" stroke="#c9dbec" stroke-width="1.5"/>
  <text x="152" y="130" text-anchor="middle" font-size="16" font-family="Menlo,monospace" fill="#333">Query: ?trang=2&amp;tag=a</text>
  <rect x="26" y="148" width="253" height="32" rx="6" fill="#fff" stroke="#c9dbec" stroke-width="1.5"/>
  <text x="152" y="170" text-anchor="middle" font-size="16" font-family="Menlo,monospace" fill="#333">Header: Content-Type</text>
  <rect x="26" y="188" width="253" height="32" rx="6" fill="#fff" stroke="#c9dbec" stroke-width="1.5"/>
  <text x="152" y="210" text-anchor="middle" font-size="16" font-family="Menlo,monospace" fill="#333">Body: {"ten":"An"}</text>

  <line x1="299" y1="127" x2="390" y2="127" stroke="#b85a2b" stroke-width="3.5" marker-end="url(#fdA)"/>
  <text x="337" y="109" text-anchor="middle" font-size="16" font-weight="700" fill="#b85a2b">unpacks</text>

  <rect x="396" y="10" width="328" height="234" rx="14" fill="#fff7ef" stroke="#e08a1e" stroke-width="3.5"/>
  <text x="560" y="42" text-anchor="middle" font-size="22" font-weight="800" fill="#b85a2b">Controller (Front Desk)</text>
  <text x="560" y="65" text-anchor="middle" font-size="16" font-family="Menlo,monospace" fill="#7a3d12">@Controller('demo')</text>
  <rect x="416" y="76" width="288" height="54" rx="8" fill="#fff" stroke="#e3c9ae" stroke-width="2"/>
  <text x="560" y="99" text-anchor="middle" font-size="16" font-family="Menlo,monospace" font-weight="700" fill="#336791">@Param · @Query</text>
  <text x="560" y="121" text-anchor="middle" font-size="16" font-family="Menlo,monospace" font-weight="700" fill="#336791">@Body · @Headers</text>
  <line x1="560" y1="132" x2="560" y2="166" stroke="#b85a2b" stroke-width="3" marker-end="url(#fdA)"/>
  <rect x="416" y="170" width="288" height="58" rx="8" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2"/>
  <text x="560" y="194" text-anchor="middle" font-size="18" font-weight="800" fill="#1f6b40">TypeScript method</text>
  <text x="560" y="217" text-anchor="middle" font-size="16" font-family="Menlo,monospace" fill="#333">return { id, kieu }</text>

  <line x1="728" y1="127" x2="814" y2="127" stroke="#b85a2b" stroke-width="3.5" marker-end="url(#fdA)"/>
  <text x="764" y="109" text-anchor="middle" font-size="16" font-weight="700" fill="#b85a2b">packs</text>

  <rect x="820" y="20" width="280" height="214" rx="14" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="3"/>
  <text x="960" y="52" text-anchor="middle" font-size="22" font-weight="800" fill="#1f6b40">HTTP Response</text>
  <rect x="838" y="72" width="244" height="38" rx="6" fill="#fff" stroke="#9fd0b2" stroke-width="1.5"/>
  <text x="960" y="97" text-anchor="middle" font-size="16" font-family="Menlo,monospace" fill="#333">Status: 200 / 201</text>
  <rect x="838" y="122" width="244" height="38" rx="6" fill="#fff" stroke="#9fd0b2" stroke-width="1.5"/>
  <text x="960" y="147" text-anchor="middle" font-size="16" font-family="Menlo,monospace" fill="#333">Header: Content-Type</text>
  <rect x="838" y="172" width="244" height="38" rx="6" fill="#fff" stroke="#9fd0b2" stroke-width="1.5"/>
  <text x="960" y="197" text-anchor="middle" font-size="16" font-family="Menlo,monospace" fill="#333">Body: JSON or HTML</text>
</svg>`;

/* SVG 3 — Slide 6: Route declaration order — why :id swallows /me. */
const routeOrderSvg = () => `<svg viewBox="0 0 1110 176" width="1110" height="176" font-family="Arial">
  <defs>
    <marker id="roR" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#c0392b"/></marker>
    <marker id="roG" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#2f7d4f"/></marker>
  </defs>
  <rect x="8" y="10" width="248" height="62" rx="10" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <text x="132" y="34" text-anchor="middle" font-size="16" font-weight="700" fill="#245077">Wrong order</text>
  <text x="132" y="58" text-anchor="middle" font-size="16" font-family="Menlo,monospace" fill="#333">GET /demo/users/me</text>
  <line x1="260" y1="41" x2="314" y2="41" stroke="#c0392b" stroke-width="3" marker-end="url(#roR)"/>
  <rect x="320" y="10" width="328" height="62" rx="10" fill="#fdf0ee" stroke="#c0392b" stroke-width="3"/>
  <text x="484" y="35" text-anchor="middle" font-size="17" font-family="Menlo,monospace" font-weight="700" fill="#a52a1d">1. @Get('users/:id')</text>
  <text x="484" y="59" text-anchor="middle" font-size="16" font-weight="800" fill="#c0392b">MATCHES FIRST! id = "me"</text>
  <line x1="652" y1="41" x2="706" y2="41" stroke="#bbb" stroke-width="2.5" stroke-dasharray="6 4"/>
  <rect x="710" y="10" width="390" height="62" rx="10" fill="#f7f7f7" stroke="#bbb" stroke-width="2" stroke-dasharray="6 4"/>
  <text x="905" y="35" text-anchor="middle" font-size="17" font-family="Menlo,monospace" fill="#888">2. @Get('users/me')</text>
  <text x="905" y="59" text-anchor="middle" font-size="16" font-weight="700" fill="#c0392b">SHADOWED — never reached</text>

  <rect x="8" y="102" width="248" height="62" rx="10" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <text x="132" y="126" text-anchor="middle" font-size="16" font-weight="700" fill="#245077">Right order</text>
  <text x="132" y="150" text-anchor="middle" font-size="16" font-family="Menlo,monospace" fill="#333">GET /demo2/users/me</text>
  <line x1="260" y1="133" x2="314" y2="133" stroke="#2f7d4f" stroke-width="3" marker-end="url(#roG)"/>
  <rect x="320" y="102" width="328" height="62" rx="10" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="3"/>
  <text x="484" y="127" text-anchor="middle" font-size="17" font-family="Menlo,monospace" font-weight="700" fill="#1f6b40">1. @Get('users/me')</text>
  <text x="484" y="151" text-anchor="middle" font-size="16" font-weight="800" fill="#1f6b40">MATCHES! runs toi()</text>
  <line x1="652" y1="133" x2="706" y2="133" stroke="#2f7d4f" stroke-width="2.5" marker-end="url(#roG)"/>
  <text x="679" y="122" text-anchor="middle" font-size="16" fill="#555">/42</text>
  <rect x="710" y="102" width="390" height="62" rx="10" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2"/>
  <text x="905" y="127" text-anchor="middle" font-size="17" font-family="Menlo,monospace" font-weight="700" fill="#1f6b40">2. @Get('users/:id')</text>
  <text x="905" y="151" text-anchor="middle" font-size="16" fill="#444">catches /users/42 → id = "42"</text>
</svg>`;

/* SVG 5 — Slide 11: Why plain @Res() hangs when a branch forgets to send. */
const resHangSvg = () => `<svg viewBox="0 0 1110 148" width="1110" height="148" font-family="Arial">
  <defs><marker id="rhA" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#c0392b"/></marker></defs>
  <rect x="8" y="14" width="244" height="120" rx="12" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <text x="130" y="48" text-anchor="middle" font-size="19" font-weight="700" fill="#245077">Handler injects</text>
  <text x="130" y="80" text-anchor="middle" font-size="20" font-family="Menlo,monospace" font-weight="800" fill="#c0392b">@Res() res</text>
  <text x="130" y="112" text-anchor="middle" font-size="16" fill="#555">library-specific mode</text>

  <line x1="256" y1="74" x2="320" y2="74" stroke="#c0392b" stroke-width="3" marker-end="url(#rhA)"/>

  <rect x="326" y="14" width="280" height="120" rx="12" fill="#fdf0ee" stroke="#c0392b" stroke-width="3"/>
  <text x="466" y="46" text-anchor="middle" font-size="19" font-weight="800" fill="#a52a1d">Nest auto-send: OFF</text>
  <text x="466" y="78" text-anchor="middle" font-size="16" font-family="Menlo,monospace" fill="#555">return { tuong: ... }</text>
  <text x="466" y="112" text-anchor="middle" font-size="17" font-weight="800" fill="#c0392b">IGNORED by Nest</text>

  <line x1="610" y1="74" x2="684" y2="74" stroke="#c0392b" stroke-width="3" marker-end="url(#rhA)"/>
  <text x="647" y="60" text-anchor="middle" font-size="16" font-weight="700" fill="#c0392b">no send</text>

  <rect x="690" y="14" width="410" height="120" rx="12" fill="#fff7ef" stroke="#e08a1e" stroke-width="2.5"/>
  <text x="895" y="46" text-anchor="middle" font-size="20" font-weight="800" fill="#b85a2b">Connection hangs forever</text>
  <text x="895" y="78" text-anchor="middle" font-size="17" fill="#444">client waits until its timeout expires</text>
  <text x="895" y="112" text-anchor="middle" font-size="17" font-family="Menlo,monospace" font-weight="800" fill="#c0392b">curl -m 3  →  exit=28</text>
</svg>`;

/* SVG 6 — Slide 14: Two params in one segment split ambiguity. */
const twoParamSvg = () => `<svg viewBox="0 0 1110 162" width="1110" height="162" font-family="Arial">
  <defs><marker id="tpA" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#2f7d4f"/></marker></defs>
  <rect x="8" y="8" width="632" height="146" rx="12" fill="#fdf0ee" stroke="#e3a59c" stroke-width="2.5"/>
  <text x="324" y="36" text-anchor="middle" font-size="18" font-weight="800" fill="#a52a1d">Route /:tu-:den   on   /lich/2026-12-01</text>
  <rect x="38" y="52" width="210" height="46" rx="8" fill="#fff3c4" stroke="#e08a1e" stroke-width="2"/>
  <text x="143" y="83" text-anchor="middle" font-size="22" font-family="Menlo,monospace" font-weight="800" fill="#333">2026-12</text>
  <text x="272" y="84" text-anchor="middle" font-size="28" font-weight="800" fill="#c0392b">-</text>
  <rect x="296" y="52" width="106" height="46" rx="8" fill="#eef4fa" stroke="#336791" stroke-width="2"/>
  <text x="349" y="83" text-anchor="middle" font-size="22" font-family="Menlo,monospace" font-weight="800" fill="#333">01</text>
  <text x="520" y="74" text-anchor="middle" font-size="16" font-weight="700" fill="#a52a1d">separator "-" appears</text>
  <text x="520" y="96" text-anchor="middle" font-size="16" font-weight="700" fill="#a52a1d">inside the date itself</text>
  <text x="143" y="130" text-anchor="middle" font-size="17" font-family="Menlo,monospace" font-weight="700" fill="#b85a2b">tu = "2026-12"</text>
  <text x="349" y="130" text-anchor="middle" font-size="17" font-family="Menlo,monospace" font-weight="700" fill="#245077">den = "01"</text>

  <line x1="646" y1="81" x2="694" y2="81" stroke="#2f7d4f" stroke-width="3.5" marker-end="url(#tpA)"/>

  <rect x="700" y="8" width="400" height="146" rx="12" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="900" y="38" text-anchor="middle" font-size="19" font-weight="800" fill="#1f6b40">Prefer query parameters</text>
  <rect x="718" y="56" width="364" height="44" rx="8" fill="#fff" stroke="#9fd0b2" stroke-width="1.5"/>
  <text x="900" y="84" text-anchor="middle" font-size="17" font-family="Menlo,monospace" font-weight="700" fill="#1f6b40">?tu=2026-12-01&amp;den=2026-12-05</text>
  <text x="900" y="132" text-anchor="middle" font-size="17" fill="#444">Each value owns its key — zero ambiguity</text>
</svg>`;

/* SVG 7 — Slide 15: ReDoS CPU time comparison bar chart (real measurements from node do.cjs). */
const redosBarsSvg = () => `<svg viewBox="0 0 536 270" width="536" height="270" font-family="Arial">
  <text x="6" y="24" font-size="18" font-weight="800" fill="#262626">CPU time on 16 KB non-matching URL</text>
  <text x="122" y="68" text-anchor="end" font-size="17" font-family="Menlo,monospace" font-weight="700" fill="#a52a1d">0.1.7</text>
  <rect x="132" y="46" width="276" height="32" rx="6" fill="#c0392b"/>
  <text x="418" y="68" font-size="18" font-weight="800" fill="#c0392b">87.8 ms</text>

  <text x="122" y="120" text-anchor="end" font-size="17" font-family="Menlo,monospace" font-weight="700" fill="#a52a1d">0.1.10</text>
  <rect x="132" y="98" width="275" height="32" rx="6" fill="#e05a47"/>
  <text x="418" y="120" font-size="18" font-weight="800" fill="#c0392b">87.5 ms</text>

  <text x="122" y="172" text-anchor="end" font-size="17" font-family="Menlo,monospace" font-weight="700" fill="#1f6b40">0.1.12</text>
  <rect x="132" y="150" width="6" height="32" rx="3" fill="#2f7d4f"/>
  <text x="150" y="172" font-size="17" font-weight="800" fill="#1f6b40">0.0 ms  (Express 4.21.2)</text>

  <text x="122" y="224" text-anchor="end" font-size="17" font-family="Menlo,monospace" font-weight="700" fill="#1f6b40">8.4.2</text>
  <rect x="132" y="202" width="6" height="32" rx="3" fill="#2f7d4f"/>
  <text x="150" y="224" font-size="17" font-weight="800" fill="#1f6b40">0.0 ms  (Express 5 / Nest 12)</text>

  <text x="6" y="260" font-size="16" fill="#666">Route /:a-:b  ·  URL = '/' + '-' × n + '/x'  (node do.cjs)</text>
</svg>`;

/* SVG 8 — Slide 16: CVE-2024-45296 & CVE-2024-52798 timeline. */
const cveTimelineSvg = () => {
  const ev = [
    ['09 Sep 2024', 'CVE-2024-45296', 'GHSA-9wv6 published', '#c0392b'],
    ['10 Sep 2024', 'Express 4.20.0', '0.1.10 — still 87.5 ms!', '#e08a1e'],
    ['05 Dec 2024', 'CVE-2024-52798', '0.1.12 · Express 4.21.2', '#336791'],
    ['09 Dec 2024', 'Nest 10.4.14', 'pinned Express bumped', '#2f7d4f'],
    ['Nest 11 / 12', 'Express 5 + v8', 'v8.4.2 — 0.0 ms', '#1f6b40'],
  ];
  const W = 1110, H = 240, cy = 120, xs = [115, 335, 555, 775, 995];
  let s = `<svg viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" font-family="Arial">`;
  s += `<line x1="55" y1="${cy}" x2="${W - 55}" y2="${cy}" stroke="#bfbfbf" stroke-width="5" stroke-linecap="round"/>`;
  ev.forEach(([date, title, desc, color], i) => {
    const x = xs[i], up = i % 2 === 0;
    s += `<circle cx="${x}" cy="${cy}" r="13" fill="${color}" stroke="#fff" stroke-width="3.5"/>`;
    s += `<text x="${x}" y="${up ? 30 : 162}" text-anchor="middle" font-size="19" font-weight="800" fill="${color}">${date}</text>`;
    s += `<text x="${x}" y="${up ? 58 : 190}" text-anchor="middle" font-size="18" font-weight="700" fill="#262626">${title}</text>`;
    s += `<text x="${x}" y="${up ? 84 : 216}" text-anchor="middle" font-size="16" fill="#555">${desc}</text>`;
  });
  return s + '</svg>';
};

/* Crisp 24x24 line icons for Slide 2. */
const icoIn = iconSvg('<path d="M12 3v12m0 0l-4-4m4 4l4-4M4 17v2a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-2"/>', '#336791');
const icoOut = iconSvg('<path d="M12 19V7m0 0l-4 4m4-4l4 4M4 5h16"/>', '#2f7d4f');
const icoWarn = iconSvg('<path d="M10.3 3.9L1.8 18a2 2 0 0 0 1.7 3h17a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0zM12 9v4m0 4h.01"/>', '#e08a1e');
const icoShield = iconSvg('<path d="M12 2l7 4v6c0 5-3.5 8.5-7 10-3.5-1.5-7-5-7-10V6l7-4z"/>', '#c0392b');

export const slides = lamDeck({ chuong: 'Chapter 1 — Nest under the hood', bai: '1.3' }, [
  /* 1 — Cover */
  {
    cover: true,
    t: 'Controllers: routes, params,<br>query, body &amp; headers',
    sub: 'One decorator, one curl — how Nest maps HTTP to methods,<br>three traps that bite in practice, and a real ReDoS CVE.',
  },

  /* 2 — Learning goals */
  {
    t: 'What you will get from this lesson',
    giua: true,
    body: `${icards([
      [icoIn, 'Read HTTP inputs', 'Extract path params, query strings, JSON bodies, and headers — and see why URL values are always strings.'],
      [icoOut, 'Shape HTTP responses', 'Default 201 vs 200 status codes, custom headers, dynamic redirects, async handlers, and built-in exceptions.'],
      [icoWarn, 'Avoid three daily traps', 'Routes silently shadowing each other, repeated query keys turning into arrays, and @Res() hanging requests.'],
      [icoShield, 'Real ReDoS incident', 'How CVE-2024-45296 / 52798 burned CPU on /:a-:b routes in Express 4 (Nest 10) — and how to check your app.'],
    ], 2, { fs: 20 })}
    ${box('How we learn here', 'Every decorator below is tested with a real <code class="i">curl</code> against a live Nest server — every output is copied verbatim.', 'lam')}`,
  },

  /* 3 — Everyday example first */
  {
    t: 'Everyday example first: the front desk',
    body: `${frontDeskSvg()}
    <p style="font-size:23px;margin:0">A <b>controller</b> is the front desk of your server: it translates an HTTP request into a function call, and packs the return value (or thrown error) back into an HTTP response.</p>
    ${two(
      box('What you write', 'Decorators declare <b>which part</b> of HTTP your method needs; your method simply <b>returns</b> data.', 'xanh'),
      box('What Nest handles', 'Route matching, JSON parsing, status codes, <code class="i">Content-Type</code>, async awaiting, and error JSON.', 'lam'),
    )}`,
  },

  /* 4 — Decorator map (hub SVG) */
  {
    t: 'One decorator per part of HTTP',
    body: `${hub(['@Controller', "('demo')"], [
      { t: '@Get · @Post · @Delete', s: 'bind HTTP method + path', mau: '#336791' },
      { t: '@Param · @Query', s: 'URL segments &amp; ?k=v', mau: '#e08a1e' },
      { t: '@Body · @Headers', s: 'JSON payload &amp; headers', mau: '#2f7d4f' },
      { t: '@HttpCode · @Header', s: 'override status &amp; header', mau: '#b85a2b' },
      { t: '@Redirect', s: '302 target, dynamic URL', mau: '#336791' },
      { t: '@Res()', s: 'raw Express response', mau: '#c0392b' },
    ], { w: 1110, h: 392, bw: 290, bh: 74, fs: 20 })}
    ${box('Mental model', 'Input decorators sit on <b>method parameters</b> (<code class="i">@Param</code>, <code class="i">@Query</code>, <code class="i">@Body</code>, <code class="i">@Headers</code>); route &amp; output decorators sit on the <b>method</b>.', 'lam')}`,
  },

  /* 5 — Params and query: always strings */
  {
    t: 'Params and query: always strings',
    body: `${runTs(`@Get('users/:id') // inside @Controller('demo')
motUser(@Param('id') id: string) {
  return { id, kieu: typeof id };
}
@Get('tim')
tim(@Query() q: Record<string, unknown>, @Query('trang') trang?: string) {
  return { q, trang, kieuTrang: typeof trang };
}`, `$ curl localhost:3000/demo/users/42
{"id":"42","kieu":"string"}
$ curl 'localhost:3000/demo/tim?q=nest&trang=2&tag=a&tag=b'
{"q":{"q":"nest","trang":"2","tag":["a","b"]},"trang":"2","kieuTrang":"string"}`, { hl: [2, 6], hlOut: [2, 4] })}
    ${two(
      box('TypeScript types convert nothing', 'Writing <code class="i">id: number</code> still gives <code class="i">"42"</code> at runtime. Converting is a <b>pipe’s</b> job (<code class="i">ParseIntPipe</code>, lesson 3.3).', 'do2'),
      box('Repeated keys become arrays', '<code class="i">tag=a&amp;tag=b</code> gives <code class="i">["a","b"]</code>. Typing <code class="i">@Query(\'tag\') tag: string</code> breaks if a client repeats the key (validate in Ch 4).', ''),
    )}`,
  },

  /* 6 — Trap 1: Route order */
  {
    t: 'Trap 1: route order can swallow a route',
    body: `${routeOrderSvg()}
    ${vsd(
      `${ts(`@Get('users/:id')
motUser(@Param('id') id: string) {
  return { id, kieu: typeof id };
}
@Get('users/me')  // never reached!
toi() { return { toi: 'người đang đăng nhập' }; }`, { sm: true, hl: [1, 5] })}
      <p style="font-size:17.5px;margin:8px 0 0"><code class="i">/demo/users/me</code> → <code class="i">{"id":"me","kieu":"string"}</code></p>`,
      `${ts(`@Get('users/me')  // fixed path FIRST
toi() {
  return { toi: 'người đang đăng nhập' };
}
@Get('users/:id')
mot(@Param('id') id: string) { return { id }; }`, { sm: true, hl: [1] })}
      <p style="font-size:17.5px;margin:8px 0 0"><code class="i">/demo2/users/me</code> → <code class="i">{"toi":"người đang đăng nhập"}</code></p>`,
      '✗ Wrong — :id declared first',
      '✓ Right — fixed path before :id',
    )}`,
  },

  /* 7 — Body, headers & default status codes */
  {
    t: 'Body, headers and default status codes',
    body: `${runTs(`@Post('echo')
echo(@Body() body: unknown, @Headers('content-type') ct?: string) {
  return { nhan: body, ct };
}
@Post('dang-nhap') @HttpCode(200) // POST defaults to 201; login creates nothing
dangNhap() { return { ok: true }; }`, `$ curl -i -X POST localhost:3000/demo/echo -H 'Content-Type: application/json' -d '{"ten":"An"}'
HTTP/1.1 201 Created
Content-Type: application/json; charset=utf-8
{"nhan":{"ten":"An"},"ct":"application/json"}
$ curl -X POST localhost:3000/demo/echo -H 'Content-Type: text/plain' -d 'chữ thường'
{"ct":"text/plain"}
$ curl -s -o /dev/null -w '%{http_code}\\n' -X POST localhost:3000/demo/dang-nhap
200`, { hl: [2, 5], hlOut: [2, 6, 8] })}
    ${two(
      box('Default status codes', '<code class="i">POST</code> defaults to <b>201 Created</b>; other methods <b>200</b>. Override with <code class="i">@HttpCode(200)</code>.', 'lam'),
      box('Default body parser', 'Parses <b>JSON</b> &amp; <b>URL-encoded</b> only. <code class="i">text/plain</code> left <code class="i">body</code> as <code class="i">undefined</code> (omitted).', 'do2'),
    )}`,
  },

  /* 8 — Return types, @Header & @Redirect */
  {
    t: 'Return types, @Header and @Redirect',
    body: `${runTs(`@Get('bang-gia') @Header('Cache-Control', 'no-store')
bangGia() { return 'giá hôm nay'; }            // string ⇒ text/html
@Get('tai-lieu') @Redirect('https://docs.nestjs.com', 302)
taiLieu(@Query('ban') ban?: string) {
  if (ban === '10') return { url: 'https://docs.nestjs.com/v10/' };
}`, `$ curl -i localhost:3000/demo/bang-gia
HTTP/1.1 200 OK
Cache-Control: no-store
Content-Type: text/html; charset=utf-8
giá hôm nay
$ curl -s -o /dev/null -w '%{http_code} %{redirect_url}\\n' localhost:3000/demo/tai-lieu
302 https://docs.nestjs.com/
$ curl -s -o /dev/null -w '%{http_code} %{redirect_url}\\n' 'localhost:3000/demo/tai-lieu?ban=10'
302 https://docs.nestjs.com/v10/`, { hl: [1, 3, 5], hlOut: [3, 4, 7, 9] })}
    ${box('Takeaways', 'Returning a <b>string</b> sends <code class="i">text/html</code>; an <b>object/array</b> sends JSON. <code class="i">@Redirect(url, code)</code> sets a default, and returning <code class="i">{ url }</code> overrides it per request.', 'xanh')}`,
  },

  /* 9 — DELETE, 204 & HttpException */
  {
    t: 'DELETE, 204 No Content and exceptions',
    body: `${runTs(`@Delete('notes/:id')
xoa(@Param('id') id: string) {
  if (id !== '1') throw new NotFoundException(\`Note \${id} không tồn tại\`);
  // returns nothing
}`, `$ curl -i -X DELETE localhost:3000/demo/notes/1
HTTP/1.1 200 OK
…
Content-Length: 0
$ curl -X DELETE localhost:3000/demo/notes/9
{"message":"Note 9 không tồn tại","error":"Not Found","statusCode":404}`, { hl: [3], hlOut: [2, 4, 6] })}
    ${bang(['Handler outcome', 'Default Nest response', 'Production best practice'], [
      ['Returns nothing on DELETE', `${c('200 OK')}, ${c('Content-Length: 0')}`, `Add ${c('@HttpCode(204)')} for "deleted, nothing to say"`],
      [`Throws ${c('NotFoundException')}`, `${c('404')} + JSON error body`, `Throw ${c('HttpException')} subclasses — no ${c('try/catch')}`],
      ['Built-in exception layer', 'Catches &amp; formats automatically', 'Covered in detail in lesson 3.2'],
    ], { co: 18, crit: true })}`,
  },

  /* 10 — Async: Promise or Observable */
  {
    t: 'Async handlers: Promise or Observable',
    body: `${runTs(`@Get('cham')
async cham() {
  await new Promise((r) => setTimeout(r, 200));
  return { xong: 'sau 200ms' };
}
@Get('luong') luong() { return of({ tu: 'Observable' }).pipe(delay(100)); }`, `$ curl localhost:3000/demo/cham
{"xong":"sau 200ms"}
$ curl localhost:3000/demo/luong
{"tu":"Observable"}`, { hl: [2, 6], hlOut: [2, 4] })}
    ${flow([
      { t: 'Handler returns', s: 'value · Promise · Observable', mau: '#336791' },
      { t: 'Nest resolves it', s: 'awaits Promise / subscribes RxJS', mau: '#e08a1e' },
      { t: 'HTTP response sent', s: 'status + headers + JSON body', mau: '#2f7d4f' },
    ], { w: 1110, h: 106, fs: 21 })}
    ${box('', '<b>async / Promise</b> is the everyday norm; <b>Observables (RxJS)</b> matter mainly for interceptors (lesson 3.5) and microservices.', 'lam')}`,
  },

  /* 11 — Trap 2: @Res() escape hatch and the hang */
  {
    t: 'Trap 2: @Res() can make a request hang',
    body: `${runTs(`@Get('res-quen')
resQuen(@Res() res: Response) {
  if (Math.random() > 2) res.json({ khong: 'bao giờ' });
  return { tuong: 'Nest sẽ gửi cái này' };   // ignored! request hangs
}`, `$ curl -m 3 localhost:3000/demo/res-quen; echo "exit=$?"
exit=28`, { hl: [2, 4], hlOut: [2] })}
    ${resHangSvg()}
    ${box('The price of plain @Res()', '1) Forget <code class="i">res.json()</code> on one branch ⇒ client times out (<code class="i">exit=28</code> after 3 s). 2) Result-transforming interceptors (3.5) stop working. 3) Handler is now locked to Express (1.2).', 'do2')}`,
  },

  /* 12 — The fix: @Res({ passthrough: true }) */
  {
    t: 'The safe middle ground: passthrough',
    body: `${runTs(`@Get('res-passthrough')
resPass(@Res({ passthrough: true }) res: Response) {
  res.cookie('xem', '1', { httpOnly: true });
  return { van: 'Nest gửi giúp' };
}`, `$ curl -i localhost:3000/demo/res-passthrough
HTTP/1.1 200 OK
Set-Cookie: xem=1; Path=/; HttpOnly
Content-Type: application/json; charset=utf-8
…
{"van":"Nest gửi giúp"}`, { hl: [2, 3], hlOut: [3, 6] })}
    ${bang(['Mode', 'Who sends body?', 'Interceptors?', 'When to use'], [
      ['Standard (no @Res)', 'Nest', '<span class="xanh">Yes</span>', 'Default choice for almost every route'],
      [c('@Res({ passthrough: true })'), 'Nest', '<span class="xanh">Yes</span>', 'Add a cookie or dynamic header, still return data'],
      [`Plain ${c('@Res()')}`, 'You (manual)', '<span class="do">No</span>', 'Low-level work only (e.g. streaming a file)'],
    ], { co: 18, crit: true, hl: [1] })}`,
  },

  /* 13 — Named wildcards on Express 5 / Nest 11+ */
  {
    t: 'Express 5 wildcards: name them or get {}',
    body: `${runTs(`@Get('tep/*duong')      // Express 5 / Nest 11+: wildcard must have a name
tep(@Param('duong') duong: string[]) { return { duong }; }`, `$ curl localhost:3000/demo2/tep/2026/11/bao-cao.pdf
{"duong":["2026","11","bao-cao.pdf"]}

# Old syntax (Nest <= 10 / Express 4): @Get('tep/*')
WARN [LegacyRouteConverter] Unsupported route path: "/demo2/tep/*".
  … path-to-regexp now requires named parameters (e.g. /users/{*path}).
  … Attempting to auto-convert to "/demo2/tep/{*path}"...
$ curl localhost:3000/demo2/tep/2026/11/a.pdf
{}`, { hl: [1], hlOut: [2, 5, 9] })}
    ${vsd(
      `<p style="font-size:19px;margin:0"><code class="i">@Get('tep/*')</code> still starts, logs a <code class="i">WARN</code>, and auto-converts to <code class="i">{*path}</code> — silently renaming the param to <code class="i">"path"</code> so <code class="i">@Param('duong')</code> reads <b>nothing</b> (<code class="i">{}</code>).</p>`,
      `<p style="font-size:19px;margin:0">Name every wildcard: <code class="i">@Get('tep/*duong')</code>. Express 5 collects the remaining path segments into a clean <code class="i">string[]</code> array matching <code class="i">@Param('duong')</code>.</p>`,
      '✗ Legacy unnamed wildcard',
      '✓ Named wildcard (Nest 11+ / Express 5)',
    )}`,
  },

  /* 14 — Trap 3: Two params in one segment */
  {
    t: 'Trap 3: two params in one segment',
    body: `${runTs(`@Get('lich/:tu-:den')
lich(@Param() p: Record<string, string>, @Req() req: Request) {
  return { p, url: req.url };
}`, `$ curl localhost:3000/demo2/lich/2026-12-01
{"p":{"tu":"2026-12","den":"01"},"url":"/demo2/lich/2026-12-01"}`, { hl: [1], hlOut: [2] })}
    ${twoParamSvg()}
    ${box('Why to avoid two params in one segment', '1) <b>Ambiguous</b> whenever the separator can appear inside values. 2) This exact route shape (<code class="i">/:a-:b</code>) caused a real <b>ReDoS</b> CPU-burning vulnerability in Express — next slide.', 'do2')}`,
  },

  /* 15 — Hacker's corner: CVE-2024-45296 */
  {
    t: 'Hacker’s corner — CVE-2024-45296 (ReDoS)',
    body: `<p style="font-size:21px;margin:0">In <code class="i">path-to-regexp</code> (Express’s route matcher), a route like <code class="i">/:a-:b</code> compiled into a <b>backtracking regex</b>. A crafted non-matching URL forces it to try every split — measured live:</p>
    ${two(
      redosBarsSvg(),
      `<div>${bang(['path-to-regexp', '1,003 ch', '4,003 ch', '16,003 ch'], [
        [c('0.1.7'), '0.5 ms', '5.5 ms', '<span class="do">87.8 ms</span>'],
        [`${c('0.1.10')} (Sep)`, '0.4 ms', '5.5 ms', '<span class="do">87.5 ms</span>'],
        [`${c('0.1.12')} (Dec)`, '0.1 ms', '0.0 ms', '<span class="xanh">0.0 ms</span>'],
        [`${c('8.4.2')} (v5)*`, '0.1 ms', '0.0 ms', '<span class="xanh">0.0 ms</span>'],
      ], { co: 18, crit: true, cap: 'Measured CPU time (node do.cjs)' })}${cap('*8.4.2 measured at 1,000 / 4,000 / 16,000 chars (Nest 12)')}</div>`,
    )}
    ${box('Quadratic blow-up on a single thread', '<b>4× longer URL ⇒ 16× CPU time.</b> One 16 KB request burns <b>~88 ms</b> on Node’s single main thread — a dozen requests per second saturate a CPU core and stall every other user.', 'do2')}`,
  },

  /* 16 — CVE timeline & defense */
  {
    t: 'The incomplete fix — and how to defend',
    giua: true,
    body: `${cveTimelineSvg()}
    ${two(
      box('Why September’s patch wasn’t enough', 'Express 4.20.0 shipped <code class="i">0.1.10</code> — still <b>87.5 ms</b>. Because <code class="i" style="white-space:nowrap">@nestjs/platform-express</code> pins an <b>exact</b> Express version, Nest 10 stayed vulnerable until <b>Nest 10.4.14</b> (09 Dec 2024).', 'do2'),
      box('What to do at work', '1) Never put two params in one segment (<code class="i" style="white-space:nowrap">/:a-:b</code>).<br>2) On Nest 10, run <code class="i" style="white-space:nowrap">npm ls path-to-regexp</code> — below <b>0.1.12</b> is a ticket.<br>3) Nest 11/12 (Express 5 + v8): safe at <b>0 ms</b>.', 'xanh'),
    )}`,
  },

  /* 17 — Practice (20 min) */
  {
    t: 'Practice (20 min)',
    giua: true,
    body: `${steps([
      `Add ${c('GET /rooms/:id/bookings?from=&to=')}. Return ${c('{ id, from, to }')} with ${c('typeof')} of each. Call it with ${c('from')} repeated twice — what type do you get?`,
      `Make ${c('DELETE /notes/:id')} return <b>204</b> and verify the status line and empty body with ${c('curl -i')}.`,
      `Write a ${c('@Res()')} handler that sends on only one branch, reproduce the hang (${c('curl -m 3')}), then fix it with ${c('passthrough')}.`,
    ])}
    ${box('Answer for task 1', '<code class="i">id</code> is <code class="i">"string"</code>; repeating <code class="i">from</code> turns it into an array <code class="i">["…","…"]</code> whose <code class="i">typeof</code> is <code class="i">"object"</code>. Every value from the URL is a string or string array until a pipe or DTO converts and validates it.', 'xanh')}
    ${box('Hints for tasks 2 &amp; 3', '<b>Task 2:</b> add <code class="i">@HttpCode(204)</code> above the <code class="i">@Delete</code> handler.<br><b>Task 3:</b> switch <code class="i">@Res()</code> to <code class="i" style="white-space:nowrap">@Res({ passthrough: true })</code> so Nest still sends your return value.', 'lam')}`,
  },

  /* 18 — Check yourself */
  {
    t: 'Check yourself',
    to: true,
    giua: true,
    body: `<ol>
      <li>You write ${c("@Get('users/:id') get(@Param('id') id: number)")}. A client calls ${c('/users/42')}. What is ${c('typeof id')} — and why?</li>
      <li>Why did ${c('GET /demo/users/me')} return ${c('{"id":"me"}')} instead of calling ${c('toi()')}, and how do you fix it?</li>
      <li>You need to set an ${c('httpOnly')} cookie while still returning JSON so interceptors keep working. What do you write?</li>
    </ol>
    ${box('Answers', '<b>1)</b> <code class="i">"string"</code> — TS types disappear at runtime; convert with a pipe (<code class="i">ParseIntPipe</code>).<br><b>2)</b> <code class="i">users/:id</code> was declared first and matched <code class="i">"me"</code>; place fixed routes before <code class="i">:id</code>.<br><b>3)</b> <code class="i" style="white-space:nowrap">@Res({ passthrough: true })</code> — plain <code class="i">@Res()</code> turns off auto-send and hangs on missed branches.', 'xanh')}`,
  },

  /* 19 — Key terms */
  {
    t: 'Key terms',
    giua: true,
    body: `${bang(['Term', 'Meaning'], [
      ['route handler', 'The controller method bound to one HTTP method + path.'],
      ['route parameter', `${c(':id')} in the path, read with ${c("@Param('id')")} — always a string.`],
      ['library-specific mode', `Injecting ${c('@Res()')}: you send the response; Nest’s return-value handling is off.`],
      ['passthrough', `${c('@Res({ passthrough: true })')}: touch ${c('res')} (cookies, headers) while Nest sends the body.`],
      ['ReDoS', 'Denial of service via a regular expression whose run time explodes on crafted input.'],
    ], { co: 20, crit: true })}
    ${box('References', '<b>Docs:</b> NestJS Controllers &amp; Migration guide (Express v5 routes)<br><b>Advisories:</b> GHSA-9wv6-86v2-598j (CVE-2024-45296) &amp; GHSA-rhx6-c78j-4q9w (CVE-2024-52798)', 'lam')}`,
  },

  /* 20 — Summary */
  {
    t: 'Summary',
    to: true,
    giua: true,
    body: `<ul>
      <li>URL params &amp; query arrive as <b>strings</b> (or arrays); TypeScript types do not convert them</li>
      <li><b>POST ⇒ 201</b> by default (override with ${c('@HttpCode')}); return a string ⇒ ${c('text/html')}, object ⇒ JSON</li>
      <li>Throw ${c('HttpException')} subclasses instead of setting status codes by hand</li>
      <li>${c('@Res()')} disables Nest’s response handling — prefer <code class="i" style="white-space:nowrap">@Res({ passthrough: true })</code></li>
      <li>Put fixed routes before ${c(':id')}; name Express 5 wildcards; avoid ${c('/:a-:b')} (<span style="white-space:nowrap">CVE-2024-45296 / 52798</span>)</li>
    </ul>
    ${box('Related &amp; next', 'Review HTTP method &amp; status code design in <b>Node.js 6.1–6.2</b>. Next in Chapter 1: <b>Providers, DI &amp; Modules</b> — keeping business logic out of controllers.', 'lam')}`,
  },
]);
