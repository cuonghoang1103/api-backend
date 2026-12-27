/**
 * nst-03-6 — NestJS · Chapter 3 · Lesson 3.6 "Binding scope and execution order: global, controller, route — a full experiment".
 * Nguồn: ngu-canh/bai-web.html (Chapter 3 · Lesson 3.6). Mọi mã và output đều lấy trực tiếp từ bài web.
 */
import { lamDeck, ts, term, runTs, bang, two, cot, box, steps, icards, iconSvg, vsd, c, cap } from './_nst-chung.mjs';

export const deck = {
  key: 'nst-03-6',
  code: 'NEST 3.6',
  title: 'Binding scope and execution order',
  sub: 'global · controller · route — a full experiment',
};

/* SVG 1 — Ẩn dụ sân bay: vào Global → Controller → Route, ra ngược lại. */
const airportSvg = () => `<svg viewBox="0 0 1110 305" width="1110" height="305" font-family="Arial">
  <defs>
    <marker id="m-air-in" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#336791"/></marker>
    <marker id="m-air-out" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#b85a2b"/></marker>
  </defs>
  <text x="555" y="24" text-anchor="middle" font-size="19" font-weight="800" fill="#336791">Entering (request in):  Global  →  Controller  →  Route</text>
  <path d="M180,58 L180,40 L930,40 L930,54" fill="none" stroke="#336791" stroke-width="3" marker-end="url(#m-air-in)"/>
  <g>
    <rect x="25" y="64" width="310" height="148" rx="14" fill="#eef4fa" stroke="#336791" stroke-width="3"/>
    <text x="180" y="106" text-anchor="middle" font-size="34">🏢</text>
    <text x="180" y="140" text-anchor="middle" font-size="22" font-weight="800" fill="#245077">Check-in desk</text>
    <text x="180" y="168" text-anchor="middle" font-size="18" font-weight="700" fill="#336791">Global scope</text>
    <text x="180" y="196" text-anchor="middle" font-size="17" fill="#555">every passenger passes here</text>
  </g>
  <line x1="340" y1="138" x2="394" y2="138" stroke="#336791" stroke-width="3.5" marker-end="url(#m-air-in)"/>
  <g>
    <rect x="400" y="64" width="310" height="148" rx="14" fill="#fff7ef" stroke="#e08a1e" stroke-width="3"/>
    <text x="555" y="106" text-anchor="middle" font-size="34">🚪</text>
    <text x="555" y="140" text-anchor="middle" font-size="22" font-weight="800" fill="#b85a2b">Airline gate</text>
    <text x="555" y="168" text-anchor="middle" font-size="18" font-weight="700" fill="#e08a1e">Controller scope</text>
    <text x="555" y="196" text-anchor="middle" font-size="17" fill="#555">only flights in this group</text>
  </g>
  <line x1="715" y1="138" x2="769" y2="138" stroke="#336791" stroke-width="3.5" marker-end="url(#m-air-in)"/>
  <g>
    <rect x="775" y="64" width="310" height="148" rx="14" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="3"/>
    <text x="930" y="106" text-anchor="middle" font-size="34">✈️</text>
    <text x="930" y="140" text-anchor="middle" font-size="22" font-weight="800" fill="#1f6b40">Plane seat check</text>
    <text x="930" y="168" text-anchor="middle" font-size="18" font-weight="700" fill="#2f7d4f">Route scope</text>
    <text x="930" y="196" text-anchor="middle" font-size="17" fill="#555">only this exact endpoint</text>
  </g>
  <path d="M930,218 L930,256 L180,256 L180,224" fill="none" stroke="#b85a2b" stroke-width="3.5" marker-end="url(#m-air-out)"/>
  <text x="555" y="290" text-anchor="middle" font-size="19" font-weight="800" fill="#b85a2b">Returning (response out):  Route  →  Controller  →  Global  (reversed)</text>
</svg>`;

/* SVG 2 — Toàn bộ vòng đời 7 bước của một request trong NestJS. */
const lifecycleSvg = () => {
  const top = [
    ['1. Middleware', 'app.use → module', '#5a6b7c'],
    ['2. Guards', 'G → C → R', '#336791'],
    ['3. Interceptors', '▶ before (G→C→R)', '#e08a1e'],
    ['4. Pipes', 'G → C → R → param', '#2f7d4f'],
    ['5. Handler', "e.g. @Get(':id')", '#b85a2b'],
  ];
  let s = `<svg viewBox="0 0 1110 350" width="1110" height="350" font-family="Arial">` +
    `<defs>` +
    `<marker id="m-lc-in" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#336791"/></marker>` +
    `<marker id="m-lc-out" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#b85a2b"/></marker>` +
    `</defs>` +
    `<text x="12" y="25" font-size="17" font-weight="800" fill="#336791">REQUEST IN  →</text>`;
  const bw = 194, gap = 31;
  top.forEach(([t, sub, m], i) => {
    const x = 8 + i * (bw + gap);
    const fill = i === 4 ? '#b85a2b' : `${m}15`;
    const tc = i === 4 ? '#fff' : m;
    const sc = i === 4 ? '#fbe9dc' : '#555';
    s += `<rect x="${x}" y="42" width="${bw}" height="96" rx="12" fill="${fill}" stroke="${m}" stroke-width="2.5"/>`;
    s += `<text x="${x + bw / 2}" y="82" text-anchor="middle" font-size="20" font-weight="800" fill="${tc}">${t}</text>`;
    s += `<text x="${x + bw / 2}" y="112" text-anchor="middle" font-size="16" fill="${sc}">${sub}</text>`;
    if (i < 4) {
      s += `<line x1="${x + bw + 3}" y1="90" x2="${x + bw + gap - 4}" y2="90" stroke="#336791" stroke-width="3" marker-end="url(#m-lc-in)"/>`;
    }
  });
  s += `<path d="M1005,140 L1005,244 L868,244" fill="none" stroke="#b85a2b" stroke-width="3.5" marker-end="url(#m-lc-out)"/>`;
  s += `<rect x="476" y="196" width="386" height="96" rx="12" fill="#fff7ef" stroke="#e08a1e" stroke-width="2.5"/>`;
  s += `<text x="669" y="236" text-anchor="middle" font-size="20" font-weight="800" fill="#b85a2b">6. Interceptors ◀ after / error</text>`;
  s += `<text x="669" y="266" text-anchor="middle" font-size="17" fill="#555">R → C → G  (reversed like an onion)</text>`;
  s += `<line x1="472" y1="244" x2="394" y2="244" stroke="#c0392b" stroke-width="3.5" stroke-dasharray="7 5" marker-end="url(#m-lc-out)"/>`;
  s += `<text x="433" y="228" text-anchor="middle" font-size="16" font-weight="700" fill="#c0392b">if error</text>`;
  s += `<rect x="16" y="196" width="370" height="96" rx="12" fill="#fdf0ee" stroke="#c0392b" stroke-width="2.5"/>`;
  s += `<text x="201" y="236" text-anchor="middle" font-size="20" font-weight="800" fill="#a52a1d">7. Exception Filter</text>`;
  s += `<text x="201" y="266" text-anchor="middle" font-size="17" fill="#555">R → C → G · first match wins (1 only)</text>`;
  s += `<text x="555" y="334" text-anchor="middle" font-size="17" font-weight="700" fill="#666">G = Global   ·   C = Controller   ·   R = Route   ·   param = Parameter</text>`;
  return s + '</svg>';
};

/* SVG 3 — Lỗi 418 nổi ra ngoài: filter route bắt và dừng ngay. */
const filterBubbleSvg = () => `<svg viewBox="0 0 1110 165" width="1110" height="165" font-family="Arial">
  <defs>
    <marker id="m-fb-r" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#c0392b"/></marker>
  </defs>
  <text x="555" y="22" text-anchor="middle" font-size="18" font-weight="800" fill="#404040">Exception bubbling outward — most specific match handles it and stops</text>
  <rect x="10" y="42" width="220" height="106" rx="12" fill="#fdf0ee" stroke="#c0392b" stroke-width="2.5"/>
  <text x="120" y="82" text-anchor="middle" font-size="20" font-weight="800" fill="#a52a1d">throw 418</text>
  <text x="120" y="112" text-anchor="middle" font-size="16" fill="#555">after interceptors</text>
  <text x="120" y="134" text-anchor="middle" font-size="16" fill="#555">unwind (17–19)</text>
  <line x1="234" y1="95" x2="284" y2="95" stroke="#c0392b" stroke-width="3.5" marker-end="url(#m-fb-r)"/>
  <rect x="290" y="38" width="300" height="114" rx="12" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="3.5"/>
  <text x="440" y="74" text-anchor="middle" font-size="21" font-weight="800" fill="#1f6b40">Route Filter ✓</text>
  <text x="440" y="104" text-anchor="middle" font-size="17" fill="#333">matches HttpException</text>
  <text x="440" y="132" text-anchor="middle" font-size="16" font-weight="700" fill="#1f6b40">sends {"batBoi":"route"}</text>
  <line x1="596" y1="95" x2="646" y2="95" stroke="#999" stroke-width="2.5" stroke-dasharray="6 5"/>
  <text x="621" y="82" text-anchor="middle" font-size="20" font-weight="800" fill="#c0392b">✗</text>
  <rect x="652" y="46" width="206" height="98" rx="12" fill="#f7f7f7" stroke="#b0b0b0" stroke-width="2" stroke-dasharray="6 4"/>
  <text x="755" y="88" text-anchor="middle" font-size="18" font-weight="700" fill="#777">Controller Filter</text>
  <text x="755" y="118" text-anchor="middle" font-size="16" fill="#888">never runs</text>
  <line x1="862" y1="95" x2="892" y2="95" stroke="#bbb" stroke-width="2" stroke-dasharray="6 5"/>
  <rect x="896" y="46" width="204" height="98" rx="12" fill="#f7f7f7" stroke="#b0b0b0" stroke-width="2" stroke-dasharray="6 4"/>
  <text x="998" y="88" text-anchor="middle" font-size="18" font-weight="700" fill="#777">Global Filter</text>
  <text x="998" y="118" text-anchor="middle" font-size="16" fill="#888">never runs</text>
</svg>`;

/* SVG 4 — Vỏ hành Interceptor (trái) + làn Pipe song song theo tham số (phải). */
const onionPipesSvg = () => {
  const lane = (y, title, items, col, mk) => {
    let g = `<text x="580" y="${y - 10}" font-size="17" font-weight="800" fill="${col}">${title}</text>`;
    const bw = 114, gap = 20;
    items.forEach(([num, lbl], i) => {
      const x = 580 + i * (bw + gap);
      g += `<rect x="${x}" y="${y}" width="${bw}" height="62" rx="10" fill="${col}14" stroke="${col}" stroke-width="2.2"/>`;
      g += `<text x="${x + bw / 2}" y="${y + 25}" text-anchor="middle" font-size="16" font-weight="800" fill="${col}">${num}</text>`;
      g += `<text x="${x + bw / 2}" y="${y + 49}" text-anchor="middle" font-size="16" fill="#333">${lbl}</text>`;
      if (i < items.length - 1) {
        g += `<line x1="${x + bw + 2}" y1="${y + 31}" x2="${x + bw + gap - 4}" y2="${y + 31}" stroke="${col}" stroke-width="2.5" marker-end="url(#${mk})"/>`;
      }
    });
    return g;
  };
  return `<svg viewBox="0 0 1110 314" width="1110" height="314" font-family="Arial">
    <defs>
      <marker id="m-oni-b" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#336791"/></marker>
      <marker id="m-oni-g" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#2f7d4f"/></marker>
    </defs>
    <text x="275" y="24" text-anchor="middle" font-size="20" font-weight="800" fill="#245077">Interceptors wrap like an onion</text>
    <rect x="15" y="38" width="520" height="260" rx="16" fill="#eef4fa" stroke="#336791" stroke-width="3"/>
    <text x="275" y="65" text-anchor="middle" font-size="18" font-weight="800" fill="#245077">6. Global ▶ before</text>
    <rect x="55" y="78" width="440" height="180" rx="14" fill="#fff7ef" stroke="#e08a1e" stroke-width="3"/>
    <text x="275" y="105" text-anchor="middle" font-size="18" font-weight="800" fill="#b85a2b">7. Controller ▶ before</text>
    <rect x="95" y="118" width="360" height="98" rx="12" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="3"/>
    <text x="275" y="143" text-anchor="middle" font-size="17" font-weight="800" fill="#1f6b40">8. Route ▶  …  17. Route ◀</text>
    <rect x="145" y="156" width="260" height="44" rx="9" fill="#b85a2b"/>
    <text x="275" y="185" text-anchor="middle" font-size="18" font-weight="800" fill="#fff">Pipes (9–15) → HANDLER</text>
    <text x="275" y="244" text-anchor="middle" font-size="18" font-weight="800" fill="#b85a2b">18. Controller ◀ after / error</text>
    <text x="275" y="285" text-anchor="middle" font-size="18" font-weight="800" fill="#245077">19. Global ◀ after / error</text>

    <text x="840" y="24" text-anchor="middle" font-size="20" font-weight="800" fill="#1f6b40">Pipes: fixed per param, interleaved</text>
    ${lane(72, "@Query('loi') — 3 scopes", [['#9', 'Global'], ['#11', 'Controller'], ['#13', 'Route']], '#336791', 'm-oni-b')}
    ${lane(182, "@Param('id') — 4 scopes", [['#10', 'Global'], ['#12', 'Controller'], ['#14', 'Route'], ['#15', 'Param id']], '#2f7d4f', 'm-oni-g')}
    <text x="840" y="280" text-anchor="middle" font-size="16" fill="#555">Nest resolves both params concurrently (9,10,11,12…);</text>
    <text x="840" y="302" text-anchor="middle" font-size="16" font-weight="700" fill="#1f6b40">within each param, order is always G → C → R → param</text>
  </svg>`;
};

/* SVG 5 — Trong DI Container (APP_*) vs ngoài DI (main.ts useGlobal*). */
const diScopeSvg = () => `<svg viewBox="0 0 1110 232" width="1110" height="232" font-family="Arial">
  <defs>
    <marker id="m-di-ok" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#2f7d4f"/></marker>
  </defs>
  <rect x="10" y="8" width="528" height="216" rx="14" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="3"/>
  <text x="274" y="38" text-anchor="middle" font-size="21" font-weight="800" fill="#1f6b40">Inside AppModule (DI Container)</text>
  <rect x="34" y="56" width="166" height="62" rx="10" fill="#fff" stroke="#336791" stroke-width="2.2"/>
  <text x="117" y="83" text-anchor="middle" font-size="18" font-weight="800" fill="#245077">Reflector</text>
  <text x="117" y="106" text-anchor="middle" font-size="16" fill="#555">&amp; services</text>
  <line x1="204" y1="87" x2="262" y2="87" stroke="#2f7d4f" stroke-width="3" marker-end="url(#m-di-ok)"/>
  <text x="233" y="76" text-anchor="middle" font-size="16" font-weight="700" fill="#1f6b40">DI</text>
  <rect x="268" y="56" width="248" height="62" rx="10" fill="#fff" stroke="#2f7d4f" stroke-width="2.2"/>
  <text x="392" y="83" text-anchor="middle" font-size="18" font-weight="800" fill="#1f6b40">APP_GUARD / APP_*</text>
  <text x="392" y="106" text-anchor="middle" font-size="16" fill="#555">created by Nest</text>
  <rect x="26" y="138" width="198" height="62" rx="9" fill="#e2f3e8" stroke="#2f7d4f" stroke-width="1.8"/>
  <text x="125" y="165" text-anchor="middle" font-size="17" font-weight="700" fill="#1f6b40">✓ NestFactory.create</text>
  <text x="125" y="188" text-anchor="middle" font-size="16" fill="#444">runs in production</text>
  <rect x="236" y="138" width="286" height="62" rx="9" fill="#e2f3e8" stroke="#2f7d4f" stroke-width="1.8"/>
  <text x="379" y="165" text-anchor="middle" font-size="17" font-weight="700" fill="#1f6b40">✓ createTestingModule</text>
  <text x="379" y="188" text-anchor="middle" font-size="16" fill="#444">active &amp; overrideProvider works</text>

  <rect x="572" y="8" width="528" height="216" rx="14" fill="#fdf0ee" stroke="#c0392b" stroke-width="3"/>
  <text x="836" y="38" text-anchor="middle" font-size="21" font-weight="800" fill="#a52a1d">In main.ts (Outside DI)</text>
  <rect x="598" y="56" width="476" height="62" rx="10" fill="#fff" stroke="#c0392b" stroke-width="2.2"/>
  <text x="836" y="83" text-anchor="middle" font-size="17" font-weight="800" fill="#a52a1d" font-family="Menlo,monospace">app.useGlobalGuards(new RolesGuard())</text>
  <text x="836" y="106" text-anchor="middle" font-size="16" fill="#c0392b">✗ Reflector is undefined → 500 TypeError</text>
  <rect x="598" y="138" width="476" height="62" rx="9" fill="#fae2df" stroke="#c0392b" stroke-width="1.8"/>
  <text x="836" y="165" text-anchor="middle" font-size="17" font-weight="700" fill="#a52a1d">Even with app.get(Reflector):</text>
  <text x="836" y="188" text-anchor="middle" font-size="16" fill="#555">✗ Tests without main.ts run WITHOUT the guard</text>
</svg>`;

/* SVG 6 — Hai công cụ decorator: createParamDecorator và applyDecorators. */
const decoratorsSvg = () => `<svg viewBox="0 0 1110 210" width="1110" height="210" font-family="Arial">
  <defs>
    <marker id="m-dec-b" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#336791"/></marker>
    <marker id="m-dec-o" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#b85a2b"/></marker>
  </defs>
  <rect x="8" y="8" width="530" height="194" rx="13" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <text x="273" y="36" text-anchor="middle" font-size="19" font-weight="800" fill="#245077">createParamDecorator — hide raw Request</text>
  <rect x="20" y="54" width="164" height="68" rx="9" fill="#fff" stroke="#336791" stroke-width="2"/>
  <text x="102" y="84" text-anchor="middle" font-size="16" font-weight="700" fill="#245077">ExecutionContext</text>
  <text x="102" y="106" text-anchor="middle" font-size="16" fill="#555">req.user</text>
  <line x1="188" y1="88" x2="218" y2="88" stroke="#336791" stroke-width="3" marker-end="url(#m-dec-b)"/>
  <rect x="224" y="54" width="154" height="68" rx="9" fill="#336791"/>
  <text x="301" y="84" text-anchor="middle" font-size="16" font-weight="800" fill="#fff" font-family="Menlo,monospace">@NguoiDung</text>
  <text x="301" y="106" text-anchor="middle" font-size="16" fill="#dbe7f3">('ten')</text>
  <line x1="382" y1="88" x2="412" y2="88" stroke="#336791" stroke-width="3" marker-end="url(#m-dec-b)"/>
  <rect x="418" y="54" width="104" height="68" rx="9" fill="#fff" stroke="#2f7d4f" stroke-width="2"/>
  <text x="470" y="84" text-anchor="middle" font-size="17" font-weight="800" fill="#1f6b40">"an"</text>
  <text x="470" y="106" text-anchor="middle" font-size="16" fill="#555">typed</text>
  <text x="273" y="156" text-anchor="middle" font-size="16" fill="#404040">Handler never touches req directly;</text>
  <text x="273" y="180" text-anchor="middle" font-size="16" font-weight="700" fill="#245077">swap to JWT or WebSocket in one place later</text>

  <rect x="572" y="8" width="530" height="194" rx="13" fill="#fff7ef" stroke="#e08a1e" stroke-width="2.5"/>
  <text x="837" y="36" text-anchor="middle" font-size="19" font-weight="800" fill="#b85a2b">applyDecorators — one readable line per route</text>
  <rect x="594" y="68" width="210" height="62" rx="10" fill="#e08a1e"/>
  <text x="699" y="96" text-anchor="middle" font-size="17" font-weight="800" fill="#fff" font-family="Menlo,monospace">@ChiDanh('sv','gv')</text>
  <text x="699" y="118" text-anchor="middle" font-size="16" fill="#fff7ef">1 line on route</text>
  <path d="M808,90 L858,64" stroke="#b85a2b" stroke-width="2.5" marker-end="url(#m-dec-o)"/>
  <path d="M808,99 L858,104" stroke="#b85a2b" stroke-width="2.5" marker-end="url(#m-dec-o)"/>
  <path d="M808,108 L858,148" stroke="#b85a2b" stroke-width="2.5" stroke-dasharray="5 4" marker-end="url(#m-dec-o)"/>
  <rect x="864" y="46" width="220" height="36" rx="7" fill="#fff" stroke="#b85a2b" stroke-width="2"/>
  <text x="974" y="70" text-anchor="middle" font-size="16" font-weight="700" fill="#333" font-family="Menlo,monospace">@Roles(['sv','gv'])</text>
  <rect x="864" y="88" width="220" height="36" rx="7" fill="#fff" stroke="#b85a2b" stroke-width="2"/>
  <text x="974" y="112" text-anchor="middle" font-size="16" font-weight="700" fill="#333" font-family="Menlo,monospace">@SetMetadata(…)</text>
  <rect x="864" y="130" width="220" height="36" rx="7" fill="#fffaf5" stroke="#c89a6e" stroke-width="1.8" stroke-dasharray="5 4"/>
  <text x="974" y="154" text-anchor="middle" font-size="16" fill="#777">+ @UseGuards / Swagger</text>
  <text x="837" y="190" text-anchor="middle" font-size="16" fill="#555">Reads like documentation instead of 4 stacked lines</text>
</svg>`;

/* SVG 7 — Hai sự cố thật đi làm do thứ tự lớp nằm ở các tệp khác nhau. */
const onTheJobSvg = () => `<svg viewBox="0 0 1110 278" width="1110" height="278" font-family="Arial">
  <defs>
    <marker id="m-job" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#404040"/></marker>
  </defs>
  <rect x="8" y="6" width="1094" height="124" rx="13" fill="#fdf0ee" stroke="#c0392b" stroke-width="2.5"/>
  <text x="28" y="34" font-size="19" font-weight="800" fill="#a52a1d">Ticket 1:  "Audit log misses rejected logins"</text>
  <rect x="28" y="50" width="150" height="62" rx="9" fill="#fff" stroke="#336791" stroke-width="2"/>
  <text x="103" y="87" text-anchor="middle" font-size="17" font-weight="700" fill="#245077">POST /login</text>
  <line x1="182" y1="81" x2="226" y2="81" stroke="#404040" stroke-width="2.5" marker-end="url(#m-job)"/>
  <rect x="232" y="50" width="236" height="62" rx="9" fill="#c0392b"/>
  <text x="350" y="77" text-anchor="middle" font-size="17" font-weight="800" fill="#fff">Step 2 · Guard rejects</text>
  <text x="350" y="100" text-anchor="middle" font-size="16" fill="#fde2e0">returns 401 / 403</text>
  <line x1="474" y1="81" x2="522" y2="81" stroke="#c0392b" stroke-width="2.5" stroke-dasharray="6 5"/>
  <text x="498" y="70" text-anchor="middle" font-size="20" font-weight="800" fill="#c0392b">✗</text>
  <rect x="528" y="50" width="268" height="62" rx="9" fill="#f7f7f7" stroke="#999" stroke-width="2" stroke-dasharray="6 4"/>
  <text x="662" y="77" text-anchor="middle" font-size="17" font-weight="700" fill="#666">Step 3 · Audit Interceptor</text>
  <text x="662" y="100" text-anchor="middle" font-size="16" fill="#888">never reached!</text>
  <text x="820" y="68" font-size="17" font-weight="700" fill="#a52a1d">Why missed in review?</text>
  <text x="820" y="91" font-size="16" fill="#555">Guard &amp; interceptor live</text>
  <text x="820" y="112" font-size="16" fill="#555">in completely different files.</text>

  <rect x="8" y="148" width="1094" height="124" rx="13" fill="#fff7ef" stroke="#e08a1e" stroke-width="2.5"/>
  <text x="28" y="176" font-size="19" font-weight="800" fill="#b85a2b">Ticket 2:  "Response time metric excludes validation"</text>
  <rect x="28" y="192" width="260" height="62" rx="9" fill="#fff" stroke="#336791" stroke-width="2.2"/>
  <text x="158" y="219" text-anchor="middle" font-size="17" font-weight="800" fill="#245077">app.module.ts</text>
  <text x="158" y="242" text-anchor="middle" font-size="16" fill="#555">Global Validation Pipe</text>
  <text x="322" y="230" text-anchor="middle" font-size="22" font-weight="800" fill="#e08a1e">≠</text>
  <rect x="356" y="192" width="286" height="62" rx="9" fill="#fff" stroke="#e08a1e" stroke-width="2.2"/>
  <text x="499" y="219" text-anchor="middle" font-size="17" font-weight="800" fill="#b85a2b">controller.ts (route)</text>
  <text x="499" y="242" text-anchor="middle" font-size="16" fill="#555">Route Metric Interceptor</text>
  <text x="672" y="209" font-size="17" font-weight="700" fill="#b85a2b">Scope mismatch across files:</text>
  <text x="672" y="232" font-size="16" fill="#555">Scope boundaries decide what sits inside</text>
  <text x="672" y="253" font-size="16" fill="#555">a timer or logger — trace all 7 steps first.</text>
</svg>`;

/* SVG 8 — Bài tập: route chỉ @Catch(NotFoundException) → controller bắt 418. */
const exerciseSvg = () => `<svg viewBox="0 0 536 168" width="536" height="168" font-family="Arial">
  <rect x="4" y="4" width="528" height="46" rx="9" fill="#f7f7f7" stroke="#b0b0b0" stroke-width="2" stroke-dasharray="6 4"/>
  <text x="18" y="33" font-size="16" font-weight="700" fill="#666">1. Route: @Catch(NotFoundException)</text>
  <rect x="406" y="12" width="114" height="30" rx="6" fill="#ececec"/>
  <text x="463" y="33" text-anchor="middle" font-size="16" font-weight="800" fill="#777">✗ no match</text>

  <rect x="4" y="61" width="528" height="46" rx="9" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="3"/>
  <text x="18" y="90" font-size="16" font-weight="800" fill="#1f6b40">2. Controller: @Catch(HttpException)</text>
  <rect x="406" y="69" width="114" height="30" rx="6" fill="#2f7d4f"/>
  <text x="463" y="90" text-anchor="middle" font-size="16" font-weight="800" fill="#fff">✓ CATCHES</text>

  <rect x="4" y="118" width="528" height="46" rx="9" fill="#f7f7f7" stroke="#ccc" stroke-width="2" stroke-dasharray="6 4"/>
  <text x="18" y="147" font-size="16" fill="#888">3. Global: @Catch(HttpException)</text>
  <rect x="406" y="126" width="114" height="30" rx="6" fill="#ececec"/>
  <text x="463" y="147" text-anchor="middle" font-size="16" fill="#888">skipped</text>
</svg>`;

export const slides = lamDeck({ chuong: 'Chapter 3 — The request pipeline', bai: '3.6' }, [
  /* 1 — Bìa */
  {
    cover: true,
    t: 'Binding scope &amp;<br>execution order',
    sub: 'Global, controller, route — one full experiment<br>to see the exact order NestJS runs every layer.',
  },

  /* 2 — Mục tiêu bài */
  {
    t: 'What you will get from this lesson',
    to: true,
    giua: true,
    body: `<p style="margin:0;font-size:22px;color:#555">Five takeaways from running all five NestJS pipeline layers together:</p>` +
      steps([
        'The <b>7-stage request lifecycle</b> — observed from a real run, not memorized',
        'Scope order inside every layer: <b>global → controller → route</b> (and reversed on return)',
        'Why <b>pipes interleave</b> across parameters, and why <b>only one filter</b> catches an error',
        `Why ${c('APP_GUARD')} / ${c('APP_*')} providers beat ${c('app.useGlobal*(new …)')}`,
        `Two custom decorator helpers: ${c('createParamDecorator')} and ${c('applyDecorators')}`,
      ]) + two(
        box('Putting Chapter 3 together', 'Lessons 3.1–3.5 covered each layer alone. Real apps stack all five across scopes.', 'lam'),
        box('Two live experiments', `Run all 5 layers on ${c('GET /rooms/7')} &amp; ${c('?loi=1')}, then compare ${c('APP_GUARD')} vs ${c('useGlobal*')}.`, 'xanh'),
      ),
  },

  /* 3 — Ví dụ đời thường TRƯỚC: sân bay */
  {
    t: 'Everyday analogy first: the airport',
    body: airportSvg() + two(
      box('Entering & returning', 'You pass the <b>check-in desk</b> (global), then the <b>airline gate</b> (controller), then the <b>seat check</b> (route). Leaving reverses the path: plane → gate → terminal.', 'lam'),
      box('When something goes wrong', 'The <b>nearest staff member</b> deals with the problem — not the seat attendant, the gate agent, and the terminal desk all at once.', 'do2'),
    ),
  },

  /* 4 — Toàn cảnh vòng đời 7 bước */
  {
    t: 'The full 7-stage request lifecycle',
    body: lifecycleSvg() +
      box('Experiment over memorization', 'Instead of memorizing a chart, we will bind a logging version of <b>every layer at every scope</b> on one endpoint and read the exact sequence NestJS prints.', 'xanh'),
  },

  /* 5 — Xây dựng thí nghiệm: 4 hàm tạo lớp ghi vết */
  {
    t: 'The experiment: four logger factories',
    body: `<p style="margin:0;font-size:21px">Four helper factories push each call into ${c('vet: string[]')} so one request prints the entire execution trace:</p>` +
      ts(`const vet: string[] = []; const ghi = (s: string) => vet.push(s);
const G = (ten: string) => { @Injectable() class X implements CanActivate {
  canActivate() { ghi(\`guard \${ten}\`); return true; } } return X; };
const I = (ten: string) => { @Injectable() class X implements NestInterceptor {
  intercept(_c: ExecutionContext, n: CallHandler) {
    ghi(\`interceptor \${ten} ▶ trước\`);
    return n.handle().pipe(tap({ next: () => ghi(\`interceptor \${ten} ◀ sau\`),
      error: () => ghi(\`interceptor \${ten} ◀ thấy lỗi\`) })); } } return X; };
const P = (ten: string) => { @Injectable() class X implements PipeTransform {
  transform(v: unknown, m: any) {
    ghi(\`pipe \${ten} (\${m.type}:\${m.data})\`); return v; } } return X; };
const F = (ten: string) => { @Catch(HttpException) class X implements ExceptionFilter {
  catch(e: HttpException, h: ArgumentsHost) { ghi(\`filter \${ten} BẮT\`);
    h.switchToHttp().getResponse<Response>().status(e.getStatus()).json({ batBoi: ten }); } } return X; };`, { sm: true, hl: [2, 4, 9, 12] }) +
      box('Trace tags in the real output', `${c('toàn cục')} = global · ${c('▶ trước')} = before handler · ${c('◀ sau')} = after handler · ${c('◀ thấy lỗi')} = sees error · ${c('BẮT')} = catches · ${c('tham số id')} = param id`, 'lam'),
  },

  /* 6 — Gắn đủ 5 lớp ở mọi mức */
  {
    t: 'Wiring every layer at every scope',
    body: two(
      ts(`@Controller('rooms')
@UseGuards(G('controller'))
@UseInterceptors(I('controller'))
@UsePipes(P('controller'))
@UseFilters(F('controller'))
class RoomsController {
  @Get(':id')
  @UseGuards(G('route')) @UseInterceptors(I('route'))
  @UsePipes(P('route'))  @UseFilters(F('route'))
  one(@Param('id', P('tham số id')) id: string,
      @Query('loi') loi?: string) {
    ghi('HANDLER');
    if (loi) throw new HttpException('lỗi thử', 418);
    return { id }; } }`, { sm: true, hl: [2, 8, 10, 13] }),
      ts(`@Module({
  controllers: [RoomsController],
  providers: [
    { provide: APP_GUARD, useClass: G('toàn cục') },
    { provide: APP_INTERCEPTOR,
      useClass: I('toàn cục') },
    { provide: APP_PIPE, useClass: P('toàn cục') },
    { provide: APP_FILTER,
      useClass: F('toàn cục') },
  ],
}) class AppModule implements NestModule {
  configure(c: MiddlewareConsumer) {
    c.apply(modMw).forRoutes('*path');
  } }  // + app.use(appMw) before app.listen(3000)`, { sm: true, hl: [4, 5, 7, 8, 13] }),
    ) + box('Two test requests', `We send ${c('GET /rooms/7')} (happy path → 200) and ${c('GET /rooms/7?loi=1')} (handler throws 418), clearing ${c('vet')} between requests and printing every line.`, 'xanh'),
  },

  /* 7 — Kết quả chạy thật 1: 200 OK */
  {
    t: 'Real output (1/2): happy path — 200 OK',
    body: two(
      cot(
        term(`   1. middleware app.use
   2. middleware module
   3. guard toàn cục
   4. guard controller
   5. guard route
   6. interceptor toàn cục ▶ trước
   7. interceptor controller ▶ trước
   8. interceptor route ▶ trước
   9. pipe toàn cục (query:loi)
  10. pipe toàn cục (param:id)
   …  (11–14: controller & route pipes)
  15. pipe tham số id (param:id)
  16. HANDLER
  17. interceptor route ◀ sau
  18. interceptor controller ◀ sau
  19. interceptor toàn cục ◀ sau`, { title: 'GET /rooms/7 → 200 {"id":"7"}', hl: [1, 3, 6, 9, 13, 14] }),
        cap('Full trace has 19 lines — lines 11–14 repeat controller &amp; route pipes for both params (shown in Slide 9).'),
      ),
      cot(
        box('1–2 · Middleware', `${c('app.use()')} runs <b>before</b> module middleware.`, 'lam'),
        box('3–8 · Guards & Interceptors ▶', 'Both walk outside-in: <b>global → controller → route</b>.', ''),
        box('9–15 · Pipes', '<b>G → C → R → param</b>. Both parameters interleave because Nest resolves them concurrently.', 'xanh'),
        box('16–19 · Handler & Return ◀', 'Handler runs, then interceptors unwind in <b>reverse</b>: route → controller → global.', 'lam'),
      ),
      'r64',
    ),
  },

  /* 8 — Kết quả chạy thật 2: lỗi 418 */
  {
    t: 'Real output (2/2): error path — 418',
    body: two(
      term(`## GET /rooms/7?loi=1 → 418 {"batBoi":"route"}
   1. middleware app.use
   2. middleware module
   …  (lines 3–15 identical to 200 OK)
  16. HANDLER
  17. interceptor route ◀ thấy lỗi
  18. interceptor controller ◀ thấy lỗi
  19. interceptor toàn cục ◀ thấy lỗi
  20. filter route BẮT`, { sm: true, hl: [6, 7, 8, 9] }),
      cot(
        box('Interceptors still unwind', `RxJS ${c('tap({ error })')} fires in reverse order (<b>route → controller → global</b>) before any filter runs.`, ''),
        box('Only ONE filter executes', `Line 20: ${c('filter route BẮT')} caught the 418 and sent the response. Controller and global filters never ran.`, 'do2'),
      ),
      'r64',
    ) + filterBubbleSvg(),
  },

  /* 9 — Mô hình vỏ hành & pipe song song */
  {
    t: 'The onion model & concurrent pipes',
    body: onionPipesSvg() + two(
      box('Consequences you will use', 'A <b>global guard</b> rejects before any controller guard runs. A <b>global interceptor</b> measures the widest span (including route interceptors &amp; pipes).', 'lam'),
      box('Targeted error formatting', 'A <b>route-level filter</b> can special-case one endpoint’s errors without modifying your application-wide error shape.', 'xanh'),
    ),
  },

  /* 10 — 7 luật thực thi đọc thẳng từ output */
  {
    t: 'The 7 rules, read straight off the output',
    body: bang(
      ['Step', 'Layer', 'Scope order', 'Rule to remember'],
      [
        ['1', 'Middleware', `${c('app.use()')} → module`, 'Always runs first; HTTP transport only'],
        ['2', 'Guards', 'global → controller → route', 'First false / throw stops everything after it'],
        ['3', 'Interceptors ▶', 'global → controller → route', 'Before-handler phase runs outside-in'],
        ['4', 'Pipes', 'global → ctrl → route → param', 'Fixed per param; params resolve concurrently'],
        ['5', 'Handler', 'route method', 'Runs only after all guards &amp; pipes succeed'],
        ['6', 'Interceptors ◀', 'route → controller → global', `Reversed (onion); sees errors via ${c('tap({ error })')}`],
        ['7', 'Exception Filter', 'route → controller → global', 'Most specific match wins — only <b>one</b> runs'],
      ],
      { crit: true, co: 19, hl: [5, 6] },
    ) + box('Rule of thumb', 'Going <b>in</b> (steps 1–4): broad → narrow (global → route). Coming <b>out</b> (steps 6–7): narrow → broad (route → global).', 'xanh'),
  },

  /* 11 — Bẫy gắn toàn cục: thí nghiệm APP_GUARD vs useGlobalGuards */
  {
    t: 'Experiment: APP_GUARD vs app.useGlobalGuards',
    body: runTs(
`const CACH = process.env.CACH ?? 'app-guard';
@Module({ controllers: [MeController], providers: CACH === 'app-guard'
  ? [{ provide: APP_GUARD, useClass: ApiKeyGuard }, { provide: APP_GUARD, useClass: RolesGuard }]
  : [] }) class AppModule {}
const app = await NestFactory.create(AppModule, { logger: ['error'] });
if (CACH === 'new')
  app.useGlobalGuards(new ApiKeyGuard(undefined as any), new RolesGuard(undefined as any));
if (CACH === 'get')
  app.useGlobalGuards(new ApiKeyGuard(app.get(Reflector)), new RolesGuard(app.get(Reflector)));`,
`CACH=app-guard: GET /me → 200 {"ten":"an","u":{"ten":"an","vaiTro":["sv"]}}
[Nest] ERROR [ExceptionsHandler] TypeError: Cannot read properties of undefined (reading 'getAllAndOverride')
CACH=new: GET /me → 500 {"statusCode":500,"message":"Internal server error"}
CACH=get: GET /me → 200 {"ten":"an","u":{"ten":"an","vaiTro":["sv"]}}`,
      { sm: true, hl: [3, 7, 9], hlOut: [2, 3] },
    ) + box('What just crashed?', `With ${c('CACH=new')}, ${c('RolesGuard')} was constructed outside Nest’s DI container — ${c('Reflector')} was ${c('undefined')}, so the very first request crashed with <b>500</b>.`, 'do2'),
  },

  /* 12 — Vì sao APP_* thắng useGlobal* */
  {
    t: 'Why APP_* providers beat useGlobal*',
    body: diScopeSvg() + vsd(
      `<p style="font-size:19px;margin:0">${c('app.useGlobalGuards(new RolesGuard())')}</p>` +
      `<ul style="font-size:18px;margin-top:6px"><li>Built by hand in ${c('main.ts')} → <b>no DI</b> (${c('Reflector')} missing)</li><li>Passing ${c('app.get(Reflector)')} works at runtime, but stays <b>invisible</b> to ${c('Test.createTestingModule')}</li><li>${c('overrideProvider')} cannot mock or swap it in tests</li></ul>`,
      `<p style="font-size:19px;margin:0">${c('{ provide: APP_GUARD, useClass: RolesGuard }')}</p>` +
      `<ul style="font-size:18px;margin-top:6px"><li>Lives inside the module → <b>full DI</b> for every dependency</li><li>Automatically active in ${c('Test.createTestingModule')}</li><li>Same pattern for ${c('APP_INTERCEPTOR')}, ${c('APP_PIPE')}, ${c('APP_FILTER')}</li></ul>`,
      '✗ Avoid: useGlobal*(new …)',
      '✓ Prefer: APP_* provider tokens',
    ),
  },

  /* 13 — Hai công cụ decorator: createParamDecorator & applyDecorators */
  {
    t: 'Two custom decorator helpers',
    body: two(
      ts(`export const NguoiDung = createParamDecorator(
  (truong: string | undefined,
   ctx: ExecutionContext) => {
    const u = ctx.switchToHttp().getRequest().user;
    return truong ? u?.[truong] : u;
  },
);`, { sm: true, hl: [1, 4] }),
      ts(`export const ChiDanh = (...vaiTro: string[]) =>
  applyDecorators(Roles(vaiTro),
    SetMetadata('ghiNhatKy', true));
@Controller('me') class MeController {
  @Get() @ChiDanh('sv', 'gv')
  me(@NguoiDung('ten') ten: string,
     @NguoiDung() u: object) { return { ten, u }; } }`, { sm: true, hl: [2, 5, 6] }),
    ) + decoratorsSvg() +
      `<p style="margin:0;font-size:20px">Custom param decorators + ${c('applyDecorators')} keep controllers short, typed, and intention-revealing.</p>`,
  },

  /* 14 — Bảng tra nhanh 5 lớp */
  {
    t: 'Quick reference: binding all 5 layers',
    body: bang(
      ['Layer', 'Global (preferred)', 'Controller / route'],
      [
        ['Middleware', c("consumer.apply().forRoutes('{*path}')"), `${c('app.use(fn)')} — HTTP only`],
        ['Guard', c('{ provide: APP_GUARD, useClass }'), c('@UseGuards(X)')],
        ['Interceptor', c('{ provide: APP_INTERCEPTOR, useClass }'), c('@UseInterceptors(X)')],
        ['Pipe', c('{ provide: APP_PIPE, useClass }'), `${c('@UsePipes(X)')} · ${c("@Param('id', X)")}`],
        ['Exception Filter', c('{ provide: APP_FILTER, useClass }'), c('@UseFilters(X)')],
      ],
      { crit: true, co: 20 },
    ) + two(
      box('Multiple global providers', `You may register several ${c('APP_GUARD')} (or ${c('APP_PIPE')} / ${c('APP_INTERCEPTOR')}) providers in ${c('AppModule')} — Nest runs them in registration order.`, 'lam'),
      box('Middleware is HTTP-only', `${c('app.use(fn)')} runs on Express/Fastify before Nest routing. Guards, interceptors, pipes, and filters work across HTTP, WebSockets, and microservices.`, 'xanh'),
    ),
  },

  /* 15 — Tình huống đi làm thật */
  {
    t: 'On the job: debugging layer-order bugs',
    body: `<p style="margin:0;font-size:21px">Order bugs slip past code review because each layer sits in a <b>different file</b>:</p>` +
      onTheJobSvg() +
      box('Habit before touching code', 'When a ticket says logs, metrics, or errors behave strangely, <b>write down the 7 pipeline steps for that route</b> — with each layer’s scope — before editing a single line.', 'xanh'),
  },

  /* 16 — Bài tập nhỏ + lời giải */
  {
    t: 'Exercise (10 min): predict, then verify',
    body: box('Challenge', `Change the route-level filter to ${c('@Catch(NotFoundException)')} only, keeping everything else the same. The handler throws ${c("HttpException('lỗi thử', 418)")}. <b>Which filter answers, and does any other filter run?</b>`, 'lam') +
      two(
        cot(
          term(`  18. interceptor controller ◀ thấy lỗi
  19. interceptor toàn cục ◀ thấy lỗi
  20. filter controller BẮT`, { title: 'terminal · Node 22 · Nest 12 (BT=1)', hl: [3] }),
          cap('Only lines 18–20 shown — lines 1–17 are identical to the first run.'),
        ),
        exerciseSvg(),
      ) +
      box('Answer', `The route filter only catches ${c('NotFoundException')}, so it ignores 418. Nest steps outward one scope: the <b>controller filter</b> matches ${c('HttpException')} and handles it. The global filter still does not run — <b>one error, one filter</b>.`, 'xanh'),
  },

  /* 17 — Thuật ngữ chính */
  {
    t: 'Key terms',
    body: icards([
      [iconSvg('<path d="M12 3l7 4v5c0 5-3.5 8-7 9-3.5-1-7-4-7-9V7l7-4z"/><path d="M9 12l2 2 4-4"/>', '#2f7d4f'),
        'APP_GUARD / _INTERCEPTOR / _PIPE / _FILTER',
        'DI tokens that register global layers as module providers — keeping full dependency injection and testability.'],
      [iconSvg('<circle cx="12" cy="12" r="9"/><path d="M12 8v4m0 4h.01"/>', '#c0392b'),
        'useGlobal*',
        `Registers manually created instances in ${c('main.ts')} — no automatic DI and invisible to ${c('Test.createTestingModule')}.`],
      [iconSvg('<circle cx="12" cy="8" r="4"/><path d="M5 20a7 7 0 0 1 14 0"/>', '#336791'),
        'createParamDecorator',
        `Builds a custom parameter decorator reading from ${c('ExecutionContext')} so handlers never touch raw requests.`],
      [iconSvg('<polygon points="12 3 21 8 12 13 3 8 12 3"/><polyline points="3 13 12 18 21 13"/><polyline points="3 18 12 23 21 18"/>', '#e08a1e'),
        'applyDecorators',
        'Bundles multiple decorators (roles, metadata, guards, docs) into one self-documenting decorator per route.'],
    ], 2, { fs: 19 }) +
      box('Official documentation', '<b>Request lifecycle (FAQ):</b> docs.nestjs.com/faq/request-lifecycle<br><b>Custom decorators:</b> docs.nestjs.com/custom-decorators', 'lam'),
  },

  /* 18 — Tự kiểm 3 câu */
  {
    t: 'Check yourself',
    to: true,
    giua: true,
    body: `<ol>
<li>In what order do global, controller, and route <b>interceptors</b> run before vs. after the handler — and what if an error is thrown?</li>
<li>Why can ${c('app.useGlobalGuards(new RolesGuard())')} cause a 500 error, and why is ${c('app.get(Reflector)')} still worse than ${c('APP_GUARD')}?</li>
<li>A route filter catches ${c('NotFoundException')}; both controller and global filters catch ${c('HttpException')}. The handler throws 418. Which filter(s) run?</li>
</ol>` +
      box('Answers', `1) Before: <b>global → controller → route</b>; after (and on error): <b>route → controller → global</b>. 2) Manual ${c('new')} skips DI (${c('Reflector')} is undefined); ${c('app.get()')} in ${c('main.ts')} is still invisible to ${c('Test.createTestingModule')}. 3) <b>Only the controller filter</b> — Nest walks outward until the first match and stops.`, 'xanh'),
  },

  /* 19 — Tóm tắt & bài sau */
  {
    t: 'Summary',
    to: true,
    giua: true,
    body: `<ul>
<li><b>Order</b>: Middleware → guards → interceptors (before) → pipes → handler → interceptors (after, reversed) → one filter</li>
<li><b>Within a layer</b>: global → controller → route (→ parameter for pipes)</li>
<li><b>Filters</b>: most specific match wins, and <b>only one</b> runs</li>
<li><b>Global binding</b>: prefer ${c('APP_*')} providers over ${c('useGlobal*(new …)')}</li>
<li><b>Decorators</b>: ${c('createParamDecorator')} and ${c('applyDecorators')} keep handlers clean</li>
</ul>` +
      box('Chapter 3 complete', 'You now have the full mental model of NestJS’s request pipeline. Next: <b>Chapter 4</b> — combining guards, custom decorators, and API contracts in a real service.', 'lam'),
  },
]);
