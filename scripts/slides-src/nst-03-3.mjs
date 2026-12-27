/**
 * nst-03-3 — NestJS · Chapter 3 · Lesson 3.3 "Pipes: ParseIntPipe, ParseUUIDPipe, default values and custom pipes"
 * Nguồn: ngu-canh/bai-web.html (Chapter 3 · Lesson 3.3). Mọi mã và output lấy nguyên từ bài web (chạy thật trên NestJS).
 */
import {
  lamDeck, ts, term, runTs, bang, two, cot, box, icards, iconSvg, layers, kw, vsd, c, anhAi,
} from './_nst-chung.mjs';

export const deck = {
  key: 'nst-03-3',
  code: 'NEST 3.3',
  title: 'Pipes: ParseIntPipe, ParseUUIDPipe, default values and custom pipes',
  sub: 'ParseIntPipe · ParseUUIDPipe · DefaultValuePipe · custom PipeTransform · DI',
};

/* SVG 1: Vị trí Pipe trong request pipeline (sau Guard và phần before của Interceptor). */
const pipelineSvg = () => `<svg viewBox="0 0 1110 225" width="1110" height="225" font-family="Arial">
  <defs>
    <marker id="pa1" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#b85a2b"/></marker>
    <marker id="pa2" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#c0392b"/></marker>
  </defs>
  <rect x="6" y="24" width="166" height="96" rx="12" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <text x="89" y="58" text-anchor="middle" font-size="20" font-weight="800" fill="#245077">Client</text>
  <text x="89" y="86" text-anchor="middle" font-size="16" font-family="Menlo,monospace" fill="#555">GET /rooms/7</text>
  <line x1="172" y1="72" x2="203" y2="72" stroke="#b85a2b" stroke-width="3" marker-end="url(#pa1)"/>

  <rect x="206" y="24" width="174" height="96" rx="12" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <text x="293" y="58" text-anchor="middle" font-size="20" font-weight="800" fill="#245077">Guard</text>
  <text x="293" y="86" text-anchor="middle" font-size="16" fill="#555">auth &amp; roles</text>
  <line x1="380" y1="72" x2="411" y2="72" stroke="#b85a2b" stroke-width="3" marker-end="url(#pa1)"/>

  <rect x="414" y="24" width="184" height="96" rx="12" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <text x="506" y="58" text-anchor="middle" font-size="20" font-weight="800" fill="#245077">Interceptor</text>
  <text x="506" y="86" text-anchor="middle" font-size="16" fill="#555">“before” hook</text>
  <line x1="598" y1="72" x2="629" y2="72" stroke="#b85a2b" stroke-width="3" marker-end="url(#pa1)"/>

  <rect x="632" y="10" width="236" height="124" rx="14" fill="#fff7ef" stroke="#e08a1e" stroke-width="3.5"/>
  <text x="750" y="46" text-anchor="middle" font-size="22" font-weight="800" fill="#b85a2b">Pipe</text>
  <text x="750" y="76" text-anchor="middle" font-size="17" font-weight="700" fill="#404040">Transform &amp; Validate</text>
  <text x="750" y="108" text-anchor="middle" font-size="16" font-family="Menlo,monospace" fill="#1f6b40">"7" → 7  or  400</text>
  <line x1="868" y1="72" x2="899" y2="72" stroke="#b85a2b" stroke-width="3" marker-end="url(#pa1)"/>

  <rect x="902" y="24" width="202" height="96" rx="12" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="1003" y="58" text-anchor="middle" font-size="20" font-weight="800" fill="#1f6b40">Handler</text>
  <text x="1003" y="86" text-anchor="middle" font-size="16" font-family="Menlo,monospace" fill="#1f6b40">id: number ✓</text>

  <line x1="293" y1="120" x2="293" y2="176" stroke="#c0392b" stroke-width="2.5" stroke-dasharray="6 4" marker-end="url(#pa2)"/>
  <rect x="188" y="180" width="210" height="38" rx="8" fill="#fdf0ee" stroke="#c0392b" stroke-width="2"/>
  <text x="293" y="205" text-anchor="middle" font-size="17" font-weight="700" fill="#a52a1d">401 Unauthorized</text>

  <text x="520" y="204" text-anchor="middle" font-size="16" font-weight="700" fill="#666">401 wins before 400</text>

  <line x1="750" y1="134" x2="750" y2="176" stroke="#c0392b" stroke-width="2.5" stroke-dasharray="6 4" marker-end="url(#pa2)"/>
  <rect x="642" y="180" width="216" height="38" rx="8" fill="#fdf0ee" stroke="#c0392b" stroke-width="2"/>
  <text x="750" y="205" text-anchor="middle" font-size="17" font-weight="700" fill="#a52a1d">400 Bad Request</text>
</svg>`;

/* SVG 2: Kiểu TypeScript biến mất lúc chạy (compile-time vs runtime). */
const eraseSvg = () => `<svg viewBox="0 0 1110 168" width="1110" height="168" font-family="Arial">
  <defs><marker id="er1" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#b85a2b"/></marker></defs>
  <rect x="10" y="10" width="320" height="148" rx="12" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <text x="170" y="42" text-anchor="middle" font-size="18" font-weight="800" fill="#245077">1. TypeScript (compile time)</text>
  <text x="170" y="84" text-anchor="middle" font-size="16" font-family="Menlo,monospace" font-weight="700" fill="#262626">@Query('page') page: number</text>
  <text x="170" y="126" text-anchor="middle" font-size="16" fill="#555">a promise, not a runtime check</text>

  <line x1="330" y1="84" x2="394" y2="84" stroke="#b85a2b" stroke-width="3" marker-end="url(#er1)"/>
  <text x="362" y="68" text-anchor="middle" font-size="16" font-weight="700" fill="#b85a2b">tsc</text>
  <text x="362" y="108" text-anchor="middle" font-size="16" fill="#666">erases</text>

  <rect x="398" y="10" width="314" height="148" rx="12" fill="#fff7ef" stroke="#e08a1e" stroke-width="2.5"/>
  <text x="555" y="42" text-anchor="middle" font-size="18" font-weight="800" fill="#b85a2b">2. JavaScript (runtime)</text>
  <text x="555" y="84" text-anchor="middle" font-size="17" font-family="Menlo,monospace" font-weight="700" fill="#262626">page === "2"</text>
  <text x="555" y="126" text-anchor="middle" font-size="16" fill="#555">URL query is still a string</text>

  <line x1="712" y1="84" x2="776" y2="84" stroke="#b85a2b" stroke-width="3" marker-end="url(#er1)"/>
  <text x="744" y="68" text-anchor="middle" font-size="17" font-weight="800" fill="#c0392b">+ 1</text>

  <rect x="780" y="10" width="320" height="148" rx="12" fill="#fdf0ee" stroke="#c0392b" stroke-width="2.5"/>
  <text x="940" y="42" text-anchor="middle" font-size="18" font-weight="800" fill="#a52a1d">3. Silent bug in prod</text>
  <text x="940" y="86" text-anchor="middle" font-size="20" font-family="Menlo,monospace" font-weight="800" fill="#c0392b">"2" + 1 === "21"</text>
  <text x="940" y="126" text-anchor="middle" font-size="16" fill="#a52a1d">page 2 shows page 21!</text>
</svg>`;

/* SVG 3: Trục số quanh Number.MAX_SAFE_INTEGER (2^53 - 1). */
const maxSafeSvg = () => `<svg viewBox="0 0 1110 225" width="1110" height="225" font-family="Arial">
  <defs><marker id="ms1" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#c0392b"/></marker></defs>
  <rect x="20" y="12" width="520" height="168" rx="10" fill="#f1f9f4" stroke="#9fd0b2" stroke-width="2"/>
  <rect x="540" y="12" width="550" height="168" rx="10" fill="#fdf0ee" stroke="#e3a59c" stroke-width="2"/>
  <line x1="540" y1="10" x2="540" y2="184" stroke="#c0392b" stroke-width="3" stroke-dasharray="7 5"/>

  <text x="280" y="42" text-anchor="middle" font-size="19" font-weight="800" fill="#1f6b40">Safe integers (step = 1)</text>
  <text x="815" y="42" text-anchor="middle" font-size="19" font-weight="800" fill="#a52a1d">Beyond 2⁵³ − 1 (step = 2!)</text>

  <line x1="55" y1="118" x2="1055" y2="118" stroke="#404040" stroke-width="3.5"/>

  <circle cx="145" cy="118" r="9" fill="#2f7d4f"/>
  <text x="145" y="156" text-anchor="middle" font-size="17" font-family="Menlo,monospace" fill="#1f6b40">…990</text>

  <circle cx="435" cy="118" r="10" fill="#2f7d4f"/>
  <text x="435" y="88" text-anchor="middle" font-size="16" font-weight="700" fill="#1f6b40">MAX_SAFE_INTEGER</text>
  <text x="435" y="156" text-anchor="middle" font-size="16" font-family="Menlo,monospace" font-weight="700" fill="#1f6b40">9007199254740991</text>

  <circle cx="670" cy="118" r="10" fill="#e08a1e"/>
  <text x="670" y="156" text-anchor="middle" font-size="16" font-family="Menlo,monospace" font-weight="700" fill="#b85a2b">9007199254740992</text>

  <circle cx="855" cy="118" r="10" fill="#fff" stroke="#c0392b" stroke-width="3" stroke-dasharray="4 3"/>
  <text x="855" y="156" text-anchor="middle" font-size="17" font-family="Menlo,monospace" font-weight="700" fill="#c0392b">…993</text>

  <path d="M852,102 Q762,56 680,102" fill="none" stroke="#c0392b" stroke-width="3" marker-end="url(#ms1)"/>
  <text x="765" y="72" text-anchor="middle" font-size="16" font-weight="800" fill="#c0392b">silently rounds to …992</text>

  <circle cx="1005" cy="118" r="9" fill="#e08a1e"/>
  <text x="1005" y="156" text-anchor="middle" font-size="17" font-family="Menlo,monospace" fill="#555">…994</text>

  <text x="555" y="212" text-anchor="middle" font-size="18" font-weight="700" fill="#a52a1d">GET /rooms/9007199254740993 → HTTP 200 for record 9007199254740992!</text>
</svg>`;

/* SVG 4: Thứ tự chạy trái → phải: DefaultValuePipe đứng trước vs đứng sau. */
const orderSvg = () => `<svg viewBox="0 0 1110 200" width="1110" height="200" font-family="Arial">
  <defs>
    <marker id="or1" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#2f7d4f"/></marker>
    <marker id="or2" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#c0392b"/></marker>
  </defs>
  <rect x="6" y="16" width="176" height="68" rx="10" fill="#eef4fa" stroke="#336791" stroke-width="2"/>
  <text x="94" y="45" text-anchor="middle" font-size="17" font-weight="700" fill="#245077">GET /ds</text>
  <text x="94" y="70" text-anchor="middle" font-size="16" font-family="Menlo,monospace" fill="#555">page = undef</text>
  <line x1="182" y1="50" x2="220" y2="50" stroke="#2f7d4f" stroke-width="3" marker-end="url(#or1)"/>

  <rect x="224" y="12" width="276" height="76" rx="10" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="362" y="44" text-anchor="middle" font-size="18" font-weight="800" fill="#1f6b40">1. DefaultValuePipe(1)</text>
  <text x="362" y="72" text-anchor="middle" font-size="16" font-family="Menlo,monospace" fill="#555">undefined → 1</text>
  <line x1="500" y1="50" x2="548" y2="50" stroke="#2f7d4f" stroke-width="3" marker-end="url(#or1)"/>
  <text x="524" y="38" text-anchor="middle" font-size="16" font-weight="700" fill="#1f6b40">1</text>

  <rect x="552" y="12" width="236" height="76" rx="10" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="670" y="44" text-anchor="middle" font-size="18" font-weight="800" fill="#1f6b40">2. ParseIntPipe</text>
  <text x="670" y="72" text-anchor="middle" font-size="16" font-family="Menlo,monospace" fill="#555">1 → 1 (number)</text>
  <line x1="788" y1="50" x2="834" y2="50" stroke="#2f7d4f" stroke-width="3" marker-end="url(#or1)"/>

  <rect x="838" y="12" width="266" height="76" rx="10" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="3"/>
  <text x="971" y="44" text-anchor="middle" font-size="19" font-weight="800" fill="#1f6b40">✓ 200 OK</text>
  <text x="971" y="72" text-anchor="middle" font-size="17" font-family="Menlo,monospace" fill="#1f6b40">{"page":1}</text>

  <rect x="6" y="118" width="176" height="68" rx="10" fill="#eef4fa" stroke="#336791" stroke-width="2"/>
  <text x="94" y="147" text-anchor="middle" font-size="17" font-weight="700" fill="#245077">GET /ds-nguoc</text>
  <text x="94" y="172" text-anchor="middle" font-size="16" font-family="Menlo,monospace" fill="#555">page = undef</text>
  <line x1="182" y1="152" x2="220" y2="152" stroke="#c0392b" stroke-width="3" marker-end="url(#or2)"/>

  <rect x="224" y="114" width="276" height="76" rx="10" fill="#fdf0ee" stroke="#c0392b" stroke-width="2.5"/>
  <text x="362" y="146" text-anchor="middle" font-size="18" font-weight="800" fill="#a52a1d">1. ParseIntPipe</text>
  <text x="362" y="174" text-anchor="middle" font-size="16" fill="#a52a1d">sees undefined → throws!</text>
  <line x1="500" y1="152" x2="548" y2="152" stroke="#c0392b" stroke-width="3" marker-end="url(#or2)"/>

  <rect x="552" y="114" width="262" height="76" rx="10" fill="#fdf0ee" stroke="#c0392b" stroke-width="3"/>
  <text x="683" y="146" text-anchor="middle" font-size="19" font-weight="800" fill="#a52a1d">✗ 400 Bad Request</text>
  <text x="683" y="174" text-anchor="middle" font-size="16" fill="#a52a1d">numeric string expected</text>

  <rect x="838" y="114" width="266" height="76" rx="10" fill="#f7f7f7" stroke="#999" stroke-width="2" stroke-dasharray="6 4"/>
  <text x="971" y="146" text-anchor="middle" font-size="18" font-weight="700" fill="#777">2. DefaultValuePipe(1)</text>
  <text x="971" y="174" text-anchor="middle" font-size="16" fill="#777">never reached</text>
</svg>`;

/* SVG 5: ParseDatePipe chuyển ngày trần thành nửa đêm UTC (lệch 7 giờ ở Việt Nam). */
const utcSvg = () => `<svg viewBox="0 0 1110 185" width="1110" height="185" font-family="Arial">
  <defs><marker id="ut1" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#b85a2b"/></marker></defs>
  <rect x="6" y="24" width="214" height="136" rx="12" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <text x="113" y="58" text-anchor="middle" font-size="18" font-weight="800" fill="#245077">URL param</text>
  <text x="113" y="100" text-anchor="middle" font-size="22" font-family="Menlo,monospace" font-weight="800" fill="#262626">2026-11-24</text>
  <text x="113" y="136" text-anchor="middle" font-size="16" fill="#555">no timezone offset</text>

  <line x1="220" y1="92" x2="326" y2="92" stroke="#b85a2b" stroke-width="3" marker-end="url(#ut1)"/>
  <text x="273" y="76" text-anchor="middle" font-size="16" font-weight="700" fill="#b85a2b">ParseDate</text>

  <rect x="330" y="24" width="310" height="136" rx="12" fill="#fff7ef" stroke="#e08a1e" stroke-width="3"/>
  <text x="485" y="58" text-anchor="middle" font-size="18" font-weight="800" fill="#b85a2b">JS Date (UTC)</text>
  <text x="485" y="100" text-anchor="middle" font-size="17" font-family="Menlo,monospace" font-weight="800" fill="#262626">2026-11-24T00:00:00.000Z</text>
  <text x="485" y="136" text-anchor="middle" font-size="16" fill="#555">midnight UTC (00:00Z)</text>

  <path d="M640,72 L712,48" stroke="#b85a2b" stroke-width="3" marker-end="url(#ut1)"/>
  <path d="M640,112 L712,138" stroke="#b85a2b" stroke-width="3" marker-end="url(#ut1)"/>

  <rect x="716" y="10" width="388" height="74" rx="10" fill="#fff7ef" stroke="#e08a1e" stroke-width="2.5"/>
  <text x="910" y="41" text-anchor="middle" font-size="18" font-weight="800" fill="#b85a2b">Vietnam (UTC+7): Nov 24 · 07:00</text>
  <text x="910" y="68" text-anchor="middle" font-size="16" fill="#555">already 7 hours into the day</text>

  <rect x="716" y="100" width="388" height="74" rx="10" fill="#fdf0ee" stroke="#c0392b" stroke-width="2.5"/>
  <text x="910" y="131" text-anchor="middle" font-size="18" font-weight="800" fill="#a52a1d">UTC−5 client: Nov 23 · 19:00</text>
  <text x="910" y="158" text-anchor="middle" font-size="16" fill="#a52a1d">booking for the 24th shows on the 23rd!</text>
</svg>`;

/* Icon nét mảnh dùng cho thẻ icards. */
const icoShield = (m = '#336791') => iconSvg('<path d="M12 3l7 3v5c0 5-3.5 8.5-7 10-3.5-1.5-7-5-7-10V6l7-3z"/><path d="M9 12l2 2 4-4"/>', m);
const icoFilter = (m = '#e08a1e') => iconSvg('<polygon points="22 3 2 3 10 12.5 10 19 14 21 14 12.5 22 3"/>', m);
const icoWrench = (m = '#2f7d4f') => iconSvg('<path d="M14.7 6.3a4 4 0 0 0-5.4 5.4L4 17v3h3l5.3-5.3a4 4 0 0 0 5.4-5.4l-2.3 2.3-2-2 2.3-2.3z"/>', m);
const icoLayers = (m = '#b85a2b') => iconSvg('<polygon points="12 2 2 7 12 12 22 7 12 2"/><polyline points="2 12 12 17 22 12"/><polyline points="2 17 12 22 22 17"/>', m);
const icoBug = (m = '#c0392b') => iconSvg('<circle cx="12" cy="12" r="9"/><line x1="12" y1="8" x2="12" y2="12"/><circle cx="12" cy="16" r="0.8" fill="currentColor"/>', m);
const icoClock = (m = '#e08a1e') => iconSvg('<circle cx="12" cy="12" r="9"/><polyline points="12 7 12 12 15 14"/>', m);
const icoDb = (m = '#336791') => iconSvg('<ellipse cx="12" cy="5" rx="8" ry="3"/><path d="M4 5v14c0 1.7 3.6 3 8 3s8-1.3 8-3V5"/><path d="M4 12c0 1.7 3.6 3 8 3s8-1.3 8-3"/>', m);
const icoLock = (m = '#c0392b') => iconSvg('<rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/>', m);

export const slides = lamDeck({ chuong: 'Chapter 3 — The request pipeline', bai: '3.3' }, [
  {
    cover: true,
    t: 'Pipes: ParseIntPipe,<br>ParseUUIDPipe, defaults<br>&amp; custom pipes',
    sub: 'Turning untrusted URL strings into typed,<br>validated values before your handler runs.',
  },

  {
    t: 'What you will get from this lesson',
    body: icards([
      [icoFilter('#e08a1e'), 'Why pipes exist', 'Everything in a URL arrives as a <b>string</b> — TypeScript types disappear at runtime, leaving silent bugs unless a pipe runs.'],
      [icoShield('#336791'), 'Built-in pipes &amp; traps', `${c('ParseIntPipe')}, ${c('ParseUUIDPipe')}, ${c('DefaultValuePipe')}, ${c('ParseDatePipe')} — plus ${c('MAX_SAFE_INTEGER')} &amp; UTC traps.`],
      [icoWrench('#2f7d4f'), 'Custom pipes &amp; DI', `Implement ${c('PipeTransform')}, read ${c('ArgumentMetadata')}, quote errors safely, and inject repos without creating BOLA holes.`],
      [icoLayers('#b85a2b'), 'Scopes &amp; pipeline order', `Bind pipes on a parameter, route, controller, or globally (${c('APP_PIPE')}) — running <b>after guards</b>.`],
    ], 2, { fs: 19 }) +
    box('Looking ahead to Chapter 4', `Chapter 4 uses the most important built-in pipe — ${c('ValidationPipe')} — to validate JSON request bodies &amp; DTOs. This lesson masters the pipe mechanism on simple values first.`, 'lam'),
  },

  {
    t: 'Everyday example first: the currency exchange counter',
    giua: true,
    body: two(
      anhAi('nst-03-3-exchange', { w: 510, h: 390, cap: 'Mixed cash in → verified & converted → clean currency for the shop' }),
      cot(
        `<p style="font-size:22px;margin:0">You hand over cash in whatever form you have. The counter <b>checks it is real</b>, <b>converts it</b> to the currency the shop accepts, or <b>refuses</b> and tells you why.</p>`,
        box('Why it helps', 'The shop (<b>route handler</b>) never touches a fake note or the wrong currency — it trusts what arrives.', 'xanh'),
        box('When it refuses', 'Bad input stops at the counter with a clear reason (usually <b>HTTP 400</b>) before business logic ever runs.', 'do2'),
      ),
    ),
  },

  {
    t: 'What a pipe does — and where it runs',
    body: pipelineSvg() +
      two(
        box('Job 1 — Transformation', 'Convert raw input into the shape your handler needs: string → <b>number</b>, <b>boolean</b>, <b>Date</b>, or a loaded <b>record</b>.', 'lam'),
        box('Job 2 — Validation', 'Verify the value meets format rules; if not, throw an exception (usually <b>400 Bad Request</b>).', 'xanh'),
      ) +
      box('Why running AFTER guards matters for security', 'Pipes run after guards and after the “before” part of interceptors (Lesson 3.6). An unauthenticated request with a malformed ID gets <b>401</b>, not 400 — you never tell strangers which IDs look well-formed.', 'do2'),
  },

  {
    t: 'Trap #1: a TypeScript type is a promise, not a check',
    body: runTs(
`@Get('tho')
tho(@Query('page') page: number) {
  return { typeof: typeof page, 'page + 1': page + 1 };  // NO pipe!
}`,
`GET /tho?page=2  → 200 {"typeof":"string","page + 1":"21"}`,
      { hl: [2], hlOut: [1] },
    ) +
    eraseSvg() +
    box('How this hits production', 'TypeScript types vanish at runtime — nothing converted the query string. This ships as <b>“page 2 returns page 21”</b> or <b>“price + tax”</b> concatenated as text.', 'do2'),
  },

  {
    t: 'ParseIntPipe: strict — except for huge IDs',
    body: runTs(
`@Get('rooms/:id')
one(@Param('id', ParseIntPipe) id: number) {
  return { id, typeof: typeof id };
}`,
`GET /rooms/7                 → 200 {"id":7,"typeof":"number"}
GET /rooms/abc               → 400 {"message":"Validation failed (numeric string is expected)",…}
GET /rooms/7.5               → 400 {"message":"Validation failed (numeric string is expected)",…}
GET /rooms/1e3               → 400 {"message":"Validation failed (numeric string is expected)",…}
GET /rooms/9007199254740993  → 200 {"id":9007199254740992,"typeof":"number"}`,
      { hl: [2], hlOut: [5] },
    ) +
    two(
      box('Strict on syntax', `${c('abc')}, ${c('7.5')}, and ${c('1e3')} are all rejected with a clear <b>400</b>; ${c('7')} becomes a real JS ${c('number')}.`, 'xanh'),
      box('Look closely at line 5!', `${c('9007199254740993')} → <b>200</b> with ${c('9007199254740992')} — silently becomes a <b>different ID</b>!`, 'do2'),
    ),
  },

  {
    t: 'The MAX_SAFE_INTEGER silent rounding trap',
    body: maxSafeSvg() +
      vsd(
        `<p style="font-size:20px;margin:0">Using ${c('ParseIntPipe')} for <b>BIGINT</b> or <b>Snowflake / Twitter</b> IDs.</p>
<p style="font-size:19px;margin:8px 0 0">Beyond ${c('Number.MAX_SAFE_INTEGER')} (2<sup>53</sup> − 1), a JavaScript ${c('number')} cannot represent every integer — IDs silently round to a neighbor with <b>no error</b>.</p>`,
        `<p style="font-size:20px;margin:0">Keep 64-bit / Snowflake IDs as <b>strings end-to-end</b>.</p>
<p style="font-size:19px;margin:8px 0 0">Or write a custom pipe that checks ${c('Number.isSafeInteger(n)')} and <b>throws 400</b> instead of rounding (see the Exercise slide).</p>`,
        '✗ ParseIntPipe on huge IDs',
        '✓ Safe ID handling',
      ),
  },

  {
    t: 'Order matters: DefaultValuePipe goes first',
    body: orderSvg() +
      vsd(
        ts(`@Get('ds-nguoc')
dsNguoc(
  @Query('page', ParseIntPipe,
    new DefaultValuePipe(1)) page: number,
) { return { page }; }`, { sm: true, hl: [3] }) +
        `<p style="font-size:17px;margin:6px 0 0;font-family:Menlo,monospace;color:#a52a1d">GET /ds-nguoc → 400 numeric string expected</p>`,
        ts(`@Get('ds')
ds(
  @Query('page', new DefaultValuePipe(1),
    ParseIntPipe) page: number,
) { return { page }; }`, { sm: true, hl: [3] }) +
        `<p style="font-size:17px;margin:6px 0 0;font-family:Menlo,monospace;color:#1f6b40">GET /ds → 200 {"page":1} · ?page=3 → {"page":3}</p>`,
        '✗ Reversed order (400 when omitted)',
        '✓ DefaultValuePipe first (left → right)',
      ),
  },

  {
    t: 'The built-in pipes at a glance',
    body: bang(
      ['Pipe', 'Converts / checks', 'Watch out'],
      [
        [c('ParseIntPipe'), `${c('"7"')} → ${c('7')} (integer)`, `Rejects ${c('7.5')}, ${c('1e3')}; rounds past ${c('MAX_SAFE_INTEGER')}`],
        [c('ParseFloatPipe'), `${c('"3.14"')} → ${c('3.14')} (float)`, 'Binary float — do not use for money'],
        [c('ParseUUIDPipe'), `UUID string (${c("{ version: '4' }")})`, 'Stops bad UUIDs with 400 before PostgreSQL 500s'],
        [c('ParseBoolPipe'), `${c('"true"')} / ${c('"false"')} → boolean`, `Rejects ${c('1')} and ${c('0')} with 400 — check your frontend`],
        [c('ParseEnumPipe'), `Matches a TS ${c('enum')}`, 'Rejects unknown enum strings with 400'],
        [c('ParseArrayPipe'), `${c('"1,2,3"')} → ${c('[1, 2, 3]')}`, `Set ${c('{ items: Number, separator: \',\' }')}`],
        [c('ParseDatePipe'), `${c('"2026-11-24"')} → ${c('Date')}`, `Rejects ${c('2026-02-30')}; bare date = midnight UTC`],
        [c('DefaultValuePipe'), `${c('undefined')}/${c('null')} → default`, 'Must be placed <b>before</b> any parse pipe'],
      ],
      { crit: true, co: 18 },
    ) +
    box('Optional query parameters', `Pass ${c('{ optional: true }')} to built-in parse pipes when a query param may be omitted without a default value.`, 'lam'),
  },

  {
    t: 'UUID, Enum, Bool & Array pipes in action',
    body: runTs(
`enum TrangThai { cho = 'cho', duyet = 'duyet', huy = 'huy' }
@Get('bookings/:id') bk(@Param('id', new ParseUUIDPipe({ version: '4' })) id: string) { return { id }; }
@Get('loc') loc(
  @Query('trangThai', new ParseEnumPipe(TrangThai)) tt: TrangThai,
  @Query('conTrong', new ParseBoolPipe({ optional: true })) conTrong?: boolean,
  @Query('ids', new ParseArrayPipe({ items: Number, separator: ',', optional: true })) ids?: number[],
) { return { tt, conTrong, ids }; }`,
`GET /bookings/123                                  → 400 {"message":"Validation failed (uuid v 4 is expected)",…}
GET /bookings/9b2f6c3e-8a41-4d6e-b0c2-1f3a5d7e9c10 → 200 {"id":"9b2f6c3e-8a41-4d6e-b0c2-1f3a5d7e9c10"}
GET /loc?trangThai=duyet&conTrong=true&ids=1,2,3   → 200 {"tt":"duyet","conTrong":true,"ids":[1,2,3]}
GET /loc?trangThai=xong                            → 400 {"message":"Validation failed (enum string is expected)",…}
GET /loc?trangThai=cho&conTrong=1                  → 400 {"message":"Validation failed (boolean string is expected)",…}`,
      { hlOut: [1, 5] },
    ) +
    two(
      box('Reject bad UUIDs before the DB', `A malformed UUID passed to a PostgreSQL ${c('uuid')} column causes a <b>500</b>, not a 404. ${c('ParseUUIDPipe')} stops it cleanly at 400.`, 'xanh'),
      box('Align booleans with frontend', `${c('ParseBoolPipe')} accepts only ${c('true')}/${c('false')} — ${c('conTrong=1')} returns 400. Check what your frontend sends.`, 'do2'),
    ),
  },

  {
    t: 'ParseDatePipe & the 7-hour UTC trap',
    body: runTs(
`@Get('ngay/:d')
ngay(@Param('d', ParseDatePipe) d: Date) { return { iso: d.toISOString() }; }`,
`GET /ngay/2026-11-24  → 200 {"iso":"2026-11-24T00:00:00.000Z"}
GET /ngay/2026-02-30  → 400 {"message":"Validation failed (invalid date format)",…}`,
      { hlOut: [1] },
    ) +
    utcSvg() +
    two(
      box('Good: real calendar check', `${c('2026-02-30')} is rejected with 400 — ${c('ParseDatePipe')} checks that the calendar day actually exists.`, 'xanh'),
      box('Fix for booking systems', `Send full ISO timestamps with an offset (${c('+07:00')}), or treat date-only fields as plain ${c('YYYY-MM-DD')} strings.`, 'lam'),
    ),
  },

  {
    t: 'Custom pipes: PipeTransform & ArgumentMetadata',
    body: ts(`@Injectable()
export class KhungGioPipe implements PipeTransform<string, { tu: number; den: number }> {
  transform(v: string, meta: ArgumentMetadata) {
    const m = /^(\\d{2}):(\\d{2})-(\\d{2}):(\\d{2})$/.exec(v ?? '');
    if (!m)
      throw new BadRequestException(\`\${meta.data}: cần dạng HH:MM-HH:MM, nhận "\${String(v).slice(0, 20)}"\`);
    const [tu, den] = [+m[1] * 60 + +m[2], +m[3] * 60 + +m[4]];
    if (tu % 30 || den % 30) throw new BadRequestException(\`\${meta.data}: phòng lab đặt theo bước 30 phút\`);
    if (tu >= den) throw new BadRequestException(\`\${meta.data}: giờ bắt đầu phải trước giờ kết thúc\`);
    if (tu < 7 * 60 || den > 21 * 60) throw new BadRequestException(\`\${meta.data}: phòng mở 07:00–21:00\`);
    return { tu, den };
  }
}`, { sm: true, hl: [3, 6] }) +
      two(
        cot(
          box('PipeTransform&lt;T, R&gt;', `Mark ${c('@Injectable()')} and implement ${c('transform(v, meta)')}: return the new value or throw.`, 'lam'),
          ts(`@Get('dat') dat(@Query('khung', KhungGioPipe)
  k: { tu: number; den: number }) { return k; }`, { sm: true }),
        ),
        bang(
          ['ArgumentMetadata', 'What NestJS passes'],
          [
            [c('type'), `${c('body')}, ${c('query')}, ${c('param')}, or ${c('custom')}`],
            [c('data'), `parameter name (here ${c('"khung"')})`],
            [c('metatype'), `declared TS type (e.g. ${c('Number')})`],
          ],
          { crit: true, co: 18 },
        ),
      ),
  },

  {
    t: 'Custom pipe results, safe errors & pipe vs service',
    body: term(
`GET /dat?khung=08:00-10:30             → 200 {"tu":480,"den":630}
GET /dat?khung=08:15-09:00             → 400 {"message":"khung: phòng lab đặt theo bước 30 phút",…}
GET /dat?khung=20:00-22:00             → 400 {"message":"khung: phòng mở 07:00–21:00",…}
GET /dat?khung=8h-10h                  → 400 {"message":"khung: cần dạng HH:MM-HH:MM, nhận \\"8h-10h\\"",…}
GET /dat?khung=AAAAAAAAAAA…(311 ký tự) → 400 {"message":"khung: … nhận \\"AAAAAAAAAAAAAAAAAAAA\\"",…}`,
      { sm: true, hl: [5] },
    ) +
    box('Security: cap echoed input (Lesson 3.2)', `The 311-char input was truncated to 20 chars via ${c('String(v).slice(0, 20)')}. Quoting full, unescaped user input into HTML or logs turns error paths into attack paths.`, 'do2') +
    two(
      box('Belongs in a Pipe', `<b>Format &amp; static shape rules</b>: “is this a valid <span style="white-space:nowrap">${c('HH:MM-HH:MM')}</span> range in 30-min steps?”`, 'lam'),
      box('Belongs in a Service', '<b>Changing or DB-backed rules</b>: “this specific room closes at 17:00 on Saturdays” or “already booked”.', 'xanh'),
    ),
  },

  {
    t: 'Pipes with DI (id → record) & the BOLA trap',
    body: runTs(
`@Injectable()
class RoomByIdPipe implements PipeTransform<number> {
  constructor(private readonly repo: RoomsRepo) {}
  transform(id: number) {
    const r = this.repo.find(id);
    if (!r) throw new NotFoundException(\`Không có phòng \${id}\`);
    return r;
  }
}
@Get('phong/:id') phong(@Param('id', ParseIntPipe, RoomByIdPipe) room: object) { return room; }`,
`GET /phong/1  → 200 {"id":1,"ten":"Lab 401"}
GET /phong/2  → 404 {"message":"Không có phòng 2","error":"Not Found","statusCode":404}`,
      { hl: [3, 10], hlOut: [2] },
    ) +
    two(
      box('Two cautions', '1) A DB query is now <b>hidden inside a decorator</b>.<br>2) Loading room 2 says <b>nothing</b> about whether <i>this user</i> may view it — classic <b>BOLA</b> (OWASP API #1).', 'do2'),
      box('How to stay safe', 'Keep <b>ownership &amp; authorization checks explicit in the service</b> (see API Design 6.2 — BOLA).<br>Or pass the parsed ID to the service instead of loading in a pipe.', 'xanh'),
    ),
  },

  {
    t: 'Where to bind pipes (4 scopes)',
    body: layers([
      { t: '1. Parameter', s: "@Param('id', ParseIntPipe)", mau: '#2f7d4f', ben: 'one single argument' },
      { t: '2. Route', s: '@Get() @UsePipes(MyPipe)', mau: '#336791', ben: 'all params of one route' },
      { t: '3. Controller', s: '@UsePipes(MyPipe) class RoomsController', mau: '#e08a1e', ben: 'all routes in controller' },
      { t: '4. Global (DI)', s: '{ provide: APP_PIPE, useClass: … }', mau: '#b85a2b', ben: 'entire app (Ch 4 ValidationPipe)' },
    ], { bh: 48, gap: 28, fs: 20, mui: ['wider scope', 'wider scope', 'wider scope'] }) +
    ts(`@Get(':id') one(@Param('id', ParseIntPipe) id: number)        // single parameter
@Get() @UsePipes(MyPipe) list(@Query() q: object)             // all params of a route
@Controller('rooms') @UsePipes(MyPipe) class RoomsController  // all routes of a controller
{ provide: APP_PIPE, useClass: ValidationPipe }               // global, with DI (Chapter 4)`, { sm: true, hl: [4] }) +
    box('Why APP_PIPE?', `Registering via the ${c('APP_PIPE')} provider token lets NestJS inject dependencies into a global pipe.`, 'lam'),
  },

  {
    t: 'On the job: production bugs & code review',
    body: icards([
      [icoBug('#c0392b'), '“Page 2 shows page 21”', `Missing pipe on ${c("@Query('page') page: number")}. String concatenation silently breaks pagination and price math.`],
      [icoClock('#e08a1e'), '“Booked 24th → shows 23rd”', `Bare ${c('YYYY-MM-DD')} parsed by ${c('ParseDatePipe')} as midnight UTC shifts by 7h in Vietnam or lands on the previous day.`],
      [icoDb('#336791'), 'PostgreSQL 500s &amp; BIGINT drift', `Malformed UUIDs trigger DB 500s without ${c('ParseUUIDPipe')}; ${c('ParseIntPipe')} silently rounds IDs past ${c('2^53 − 1')}.`],
      [icoLock('#c0392b'), 'Hidden BOLA in loader pipes', `A DI pipe turning ${c('id → record')} checks existence (404), never ownership (403). Verify access in the service.`],
    ], 2, { fs: 19 }) +
    box('Code review checklist', `Flag any ${c('@Query()')} or ${c('@Param()')} typed as ${c('number')}, ${c('boolean')}, or ${c('Date')} that has <b>no pipe</b> (and no global ${c('ValidationPipe')} with ${c('transform')}, Chapter 4).`, 'xanh'),
  },

  {
    t: 'Exercise: write a safe ParseIdPipe',
    body: `<p style="font-size:21px;margin:0">Accept only positive integers without leading zeros, and <b>refuse</b> — instead of rounding — anything beyond ${c('Number.MAX_SAFE_INTEGER')}.</p>` +
      runTs(
`@Injectable()
export class ParseIdPipe implements PipeTransform<string, number> {
  transform(v: string) {
    if (!/^[1-9]\\d*$/.test(v))
      throw new BadRequestException('id phải là số nguyên dương, không có số 0 đứng đầu');
    const n = Number(v);
    if (!Number.isSafeInteger(n))
      throw new BadRequestException('id vượt Number.MAX_SAFE_INTEGER — dùng chuỗi/BigInt');
    return n;
  }
}`,
`GET /rooms/7                 → 200 {"id":7}
GET /rooms/0                 → 400 {"message":"id phải là số nguyên dương, không có số 0 đứng đầu",…}
GET /rooms/007               → 400 {"message":"id phải là số nguyên dương, không có số 0 đứng đầu",…}
GET /rooms/-3                → 400 {"message":"id phải là số nguyên dương, không có số 0 đứng đầu",…}
GET /rooms/9007199254740991  → 200 {"id":9007199254740991}
GET /rooms/9007199254740993  → 400 {"message":"id vượt Number.MAX_SAFE_INTEGER — dùng chuỗi/BigInt",…}`,
        { hl: [4, 7], hlOut: [5, 6] },
      ),
  },

  {
    t: 'Check yourself & key terms',
    giua: true,
    body: `<ol style="font-size:22px">
<li>Why does ${c("@Query('page') page: number")} still give ${c('"21"')} for ${c('page + 1')} without a pipe?</li>
<li>What happens when ${c("@Query('page', ParseIntPipe, new DefaultValuePipe(1))")} receives no ${c('page')} param?</li>
<li>Why is a DI pipe like ${c('RoomByIdPipe')} not enough to secure a resource endpoint?</li>
</ol>` +
      box('Answers', `1) TypeScript types are erased at runtime; URL values stay strings until a pipe transforms them.<br>2) Pipes run left to right, so ${c('ParseIntPipe')} sees ${c('undefined')} and throws 400 before the default runs.<br>3) Loading a record checks existence (404), not whether this caller owns it (BOLA).`, 'xanh') +
      `<div style="display:grid;grid-template-columns:1fr 1fr;gap:10px;font-size:19px">${kw('PipeTransform', 'transform(value, meta) → value or throw')}${kw('ArgumentMetadata', 'type · data (name) · metatype')}${kw('DefaultValuePipe', 'replaces undefined/null — put first')}${kw('MAX_SAFE_INTEGER', '2⁵³ − 1 · silent rounding beyond')}</div>`,
  },

  {
    t: 'Summary',
    to: true,
    giua: true,
    body: `<ul>
<li>Without a pipe, every route parameter is a <b>string</b>, whatever TypeScript says</li>
<li>Built-in pipes handle <b>int, float, bool, UUID, enum, array, date</b> with clear 400s</li>
<li>Watch the gaps: IDs past <b>MAX_SAFE_INTEGER</b> round silently; bare dates = <b>midnight UTC</b></li>
<li>Pipes run <b>left to right</b> (${c('DefaultValuePipe')} first) and <b>after guards</b> (401 before 400)</li>
<li>Custom pipes for <b>format rules</b>; changing business rules &amp; <b>BOLA checks</b> belong in services</li>
</ul>` +
      box('Next &amp; references', 'Chapter 4: <b>ValidationPipe</b> (bodies &amp; DTOs) · <b>docs.nestjs.com/pipes</b> · <b>API Design 6.2 (BOLA)</b>', 'lam'),
  },
]);
