/**
 * nst-01-4 — NestJS · Chapter 1 · Lesson 1.4 "The request lifecycle: middleware → guard → interceptor → pipe → handler → filter"
 * Source: ngu-canh/bai-web.html (Chapter 1 · Lesson 1.4). All TypeScript code and terminal outputs come directly from the real runs in the lesson.
 */
import { lamDeck, ts, term, bang, two, box, steps, icards, iconSvg, flow, vsd, c } from './_nst-chung.mjs';

const zm = (h, z = 0.9) => `<div style="zoom:${z}">${h}</div>`;

export const deck = {
  key: 'nst-01-4',
  code: 'NEST 1.4',
  title: 'The request lifecycle: seven stops to your handler',
  sub: 'middleware → guard → interceptor → pipe → handler → filter',
};

/* SVG 1 — Slide 3: Everyday example: airport security checkpoints mapped to Nest layers. */
const airportSvg = () => {
  const stops = [
    ['🚪', '1. Entrance', 'every passenger', 'Middleware', '#336791'],
    ['🛂', '2. ID & Gate', 'allowed on flight?', 'Guard', '#e08a1e'],
    ['⏱️', '3. Security Tray', 'wraps before & after', 'Interceptor', '#6b4c9a'],
    ['🔍', '4. Bag Check', 'unpack & inspect', 'Pipe', '#2f7d4f'],
    ['✈️', '5. Board Plane', 'the actual flight', 'Handler', '#b85a2b'],
  ];
  let s = `<svg viewBox="0 0 1110 278" width="1110" height="278" font-family="Arial">` +
    `<defs>` +
    `<marker id="apA" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#b85a2b"/></marker>` +
    `<marker id="apR" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#c0392b"/></marker>` +
    `</defs>`;
  stops.forEach(([ic, title, sub, nest, m], i) => {
    const x = 5 + i * 225, bw = 200;
    s += `<rect x="${x}" y="8" width="${bw}" height="154" rx="12" fill="${m}14" stroke="${m}" stroke-width="2.5"/>`;
    s += `<text x="${x + bw / 2}" y="46" text-anchor="middle" font-size="30">${ic}</text>`;
    s += `<text x="${x + bw / 2}" y="78" text-anchor="middle" font-size="18" font-weight="800" fill="${m}">${title}</text>`;
    s += `<text x="${x + bw / 2}" y="102" text-anchor="middle" font-size="16" fill="#555">${sub}</text>`;
    s += `<rect x="${x + 24}" y="118" width="${bw - 48}" height="30" rx="15" fill="${m}"/>`;
    s += `<text x="${x + bw / 2}" y="139" text-anchor="middle" font-size="16" font-weight="700" fill="#fff">${nest}</text>`;
    if (i < stops.length - 1) {
      s += `<line x1="${x + bw + 2}" y1="84" x2="${x + bw + 21}" y2="84" stroke="#b85a2b" stroke-width="3" marker-end="url(#apA)"/>`;
    }
  });
  /* Red detour lines from Guard (i=1), Pipe (i=3), Handler (i=4) down to Exception Filter help desk */
  s += `<path d="M330,162 L330,192 L555,192 L555,208" fill="none" stroke="#c0392b" stroke-width="2.5" stroke-dasharray="6 4" marker-end="url(#apR)"/>`;
  s += `<path d="M780,162 L780,192 L555,192" fill="none" stroke="#c0392b" stroke-width="2.5" stroke-dasharray="6 4"/>`;
  s += `<path d="M1005,162 L1005,192 L780,192" fill="none" stroke="#c0392b" stroke-width="2.5" stroke-dasharray="6 4"/>`;
  s += `<text x="275" y="185" font-size="16" font-weight="700" fill="#c0392b">403</text>`;
  s += `<text x="725" y="185" font-size="16" font-weight="700" fill="#c0392b">400</text>`;
  s += `<text x="950" y="185" font-size="16" font-weight="700" fill="#c0392b">404</text>`;
  s += `<rect x="135" y="212" width="840" height="58" rx="12" fill="#fdf0ee" stroke="#c0392b" stroke-width="2.5"/>`;
  s += `<text x="555" y="248" text-anchor="middle" font-size="18" font-weight="800" fill="#a52a1d">Help Desk (= Exception Filter): turns any rejection into a clear HTTP response</text>`;
  return s + '</svg>';
};

/* SVG 2 — Slide 4: Express flat middleware chain vs Nest fixed-order layers. */
const expressVsNestSvg = () => `<svg viewBox="0 0 1110 272" width="1110" height="272" font-family="Arial">
  <defs>
    <marker id="evR" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#c0392b"/></marker>
    <marker id="evG" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#2f7d4f"/></marker>
  </defs>
  <rect x="4" y="6" width="534" height="260" rx="14" fill="#fdf0ee" stroke="#c0392b" stroke-width="2.5"/>
  <text x="271" y="42" text-anchor="middle" font-size="21" font-weight="800" fill="#a52a1d">Express: everything is app.use()</text>
  <text x="271" y="74" text-anchor="middle" font-size="16" fill="#a52a1d" font-weight="700">order depends on who registered app.use() first</text>
  <rect x="24" y="100" width="102" height="72" rx="10" fill="#fff" stroke="#c0392b" stroke-width="2"/>
  <text x="75" y="132" text-anchor="middle" font-size="17" font-weight="800" fill="#404040">auth?</text>
  <text x="75" y="156" text-anchor="middle" font-size="16" fill="#777">next()</text>
  <line x1="126" y1="136" x2="148" y2="136" stroke="#c0392b" stroke-width="2.5" marker-end="url(#evR)"/>
  <rect x="152" y="100" width="102" height="72" rx="10" fill="#fff" stroke="#c0392b" stroke-width="2"/>
  <text x="203" y="132" text-anchor="middle" font-size="17" font-weight="800" fill="#404040">log?</text>
  <text x="203" y="156" text-anchor="middle" font-size="16" fill="#777">next()</text>
  <line x1="254" y1="136" x2="276" y2="136" stroke="#c0392b" stroke-width="2.5" marker-end="url(#evR)"/>
  <rect x="280" y="100" width="102" height="72" rx="10" fill="#fff" stroke="#c0392b" stroke-width="2"/>
  <text x="331" y="132" text-anchor="middle" font-size="17" font-weight="800" fill="#404040">valid?</text>
  <text x="331" y="156" text-anchor="middle" font-size="16" fill="#777">next()</text>
  <line x1="382" y1="136" x2="404" y2="136" stroke="#c0392b" stroke-width="2.5" marker-end="url(#evR)"/>
  <rect x="408" y="100" width="108" height="72" rx="10" fill="#fff" stroke="#c0392b" stroke-width="2"/>
  <text x="462" y="132" text-anchor="middle" font-size="17" font-weight="800" fill="#404040">error?</text>
  <text x="462" y="156" text-anchor="middle" font-size="16" fill="#777">4-arg fn</text>
  <text x="271" y="218" text-anchor="middle" font-size="16" fill="#555">All look identical · easy to mis-order</text>
  <text x="271" y="246" text-anchor="middle" font-size="16" fill="#555">Runs before knowing which handler matched</text>

  <rect x="572" y="6" width="534" height="260" rx="14" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="839" y="42" text-anchor="middle" font-size="21" font-weight="800" fill="#1f6b40">NestJS: distinct layers, fixed order</text>
  <text x="839" y="74" text-anchor="middle" font-size="16" fill="#1f6b40" font-weight="700">Nest enforces the exact pipeline every time</text>
  <rect x="590" y="100" width="84" height="58" rx="9" fill="#336791" />
  <text x="632" y="135" text-anchor="middle" font-size="16" font-weight="800" fill="#fff">MW</text>
  <line x1="674" y1="129" x2="690" y2="129" stroke="#2f7d4f" stroke-width="2.5" marker-end="url(#evG)"/>
  <rect x="694" y="100" width="84" height="58" rx="9" fill="#e08a1e"/>
  <text x="736" y="135" text-anchor="middle" font-size="16" font-weight="800" fill="#fff">Guard</text>
  <line x1="778" y1="129" x2="794" y2="129" stroke="#2f7d4f" stroke-width="2.5" marker-end="url(#evG)"/>
  <rect x="798" y="100" width="84" height="58" rx="9" fill="#6b4c9a"/>
  <text x="840" y="135" text-anchor="middle" font-size="16" font-weight="800" fill="#fff">Intc.</text>
  <line x1="882" y1="129" x2="898" y2="129" stroke="#2f7d4f" stroke-width="2.5" marker-end="url(#evG)"/>
  <rect x="902" y="100" width="84" height="58" rx="9" fill="#2f7d4f"/>
  <text x="944" y="135" text-anchor="middle" font-size="16" font-weight="800" fill="#fff">Pipe</text>
  <line x1="986" y1="129" x2="1002" y2="129" stroke="#2f7d4f" stroke-width="2.5" marker-end="url(#evG)"/>
  <rect x="1006" y="100" width="84" height="58" rx="9" fill="#b85a2b"/>
  <text x="1048" y="135" text-anchor="middle" font-size="16" font-weight="800" fill="#fff">Handl.</text>
  <rect x="694" y="176" width="396" height="36" rx="9" fill="#fdf0ee" stroke="#c0392b" stroke-width="2"/>
  <text x="892" y="200" text-anchor="middle" font-size="16" font-weight="800" fill="#a52a1d">Exception Filter catches errors in ②–⑥</text>
  <text x="839" y="246" text-anchor="middle" font-size="16" fill="#555">One job per layer · Guard &amp; Interceptor know handler</text>
</svg>`;

/* SVG 3 — Slide 5: Complete 7-stop round-trip lifecycle map. */
const lifecycleMapSvg = () => `<svg viewBox="0 0 1110 382" width="1110" height="382" font-family="Arial">
  <defs>
    <marker id="lmA" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#b85a2b"/></marker>
    <marker id="lmP" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#6b4c9a"/></marker>
    <marker id="lmR" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#c0392b"/></marker>
  </defs>
  <!-- Exception layer wrapper covering stops 2..6 -->
  <rect x="260" y="6" width="844" height="248" rx="16" fill="#fdf0ee" fill-opacity=".35" stroke="#c0392b" stroke-width="2" stroke-dasharray="8 5"/>
  <text x="682" y="30" text-anchor="middle" font-size="16" font-weight="800" fill="#a52a1d">Exception layer — any error thrown in ②–⑥ goes to ⑦ Exception Filter</text>

  <!-- Request arrow -->
  <text x="26" y="78" text-anchor="middle" font-size="16" font-weight="800" fill="#336791">req</text>
  <line x1="6" y1="90" x2="54" y2="90" stroke="#b85a2b" stroke-width="3" marker-end="url(#lmA)"/>

  <!-- Stop 1: Middleware -->
  <rect x="58" y="48" width="182" height="84" rx="11" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <text x="149" y="82" text-anchor="middle" font-size="19" font-weight="800" fill="#336791">① Middleware</text>
  <text x="149" y="109" text-anchor="middle" font-size="16" fill="#555">Express next()</text>
  <line x1="240" y1="90" x2="270" y2="90" stroke="#b85a2b" stroke-width="3" marker-end="url(#lmA)"/>

  <!-- Stop 2: Guard -->
  <rect x="274" y="48" width="176" height="84" rx="11" fill="#fff7ef" stroke="#e08a1e" stroke-width="2.5"/>
  <text x="362" y="82" text-anchor="middle" font-size="19" font-weight="800" fill="#b85a2b">② Guard</text>
  <text x="362" y="109" text-anchor="middle" font-size="16" fill="#555">false ⇒ 403</text>
  <line x1="450" y1="90" x2="480" y2="90" stroke="#b85a2b" stroke-width="3" marker-end="url(#lmA)"/>

  <!-- Stop 3: Interceptor before -->
  <rect x="484" y="48" width="194" height="84" rx="11" fill="#f5f0fa" stroke="#6b4c9a" stroke-width="2.5"/>
  <text x="581" y="82" text-anchor="middle" font-size="19" font-weight="800" fill="#6b4c9a">③ Interceptor</text>
  <text x="581" y="109" text-anchor="middle" font-size="16" fill="#555">before handler</text>
  <line x1="678" y1="90" x2="708" y2="90" stroke="#b85a2b" stroke-width="3" marker-end="url(#lmA)"/>

  <!-- Stop 4: Pipe -->
  <rect x="712" y="48" width="166" height="84" rx="11" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="795" y="82" text-anchor="middle" font-size="19" font-weight="800" fill="#1f6b40">④ Pipe</text>
  <text x="795" y="109" text-anchor="middle" font-size="16" fill="#555">invalid ⇒ 400</text>
  <line x1="878" y1="90" x2="908" y2="90" stroke="#b85a2b" stroke-width="3" marker-end="url(#lmA)"/>

  <!-- Stop 5: Handler -->
  <rect x="912" y="48" width="178" height="84" rx="11" fill="#fbe9dc" stroke="#b85a2b" stroke-width="3"/>
  <text x="1001" y="82" text-anchor="middle" font-size="19" font-weight="800" fill="#9a4a12">⑤ Handler</text>
  <text x="1001" y="109" text-anchor="middle" font-size="16" fill="#555">controller method</text>

  <!-- Return path: Handler -> Stop 6 Interceptor (after) -> Response -->
  <path d="M1001,132 L1001,202 L768,202" fill="none" stroke="#6b4c9a" stroke-width="3" marker-end="url(#lmP)"/>
  <text x="888" y="191" text-anchor="middle" font-size="16" font-weight="700" fill="#6b4c9a">return value / error</text>

  <rect x="484" y="164" width="280" height="74" rx="11" fill="#f5f0fa" stroke="#6b4c9a" stroke-width="2.5"/>
  <text x="624" y="196" text-anchor="middle" font-size="19" font-weight="800" fill="#6b4c9a">⑥ Interceptor (after)</text>
  <text x="624" y="222" text-anchor="middle" font-size="16" fill="#555">logs timing · transforms output</text>

  <line x1="484" y1="202" x2="244" y2="202" stroke="#6b4c9a" stroke-width="3" marker-end="url(#lmP)"/>

  <!-- Response badge -->
  <rect x="58" y="164" width="182" height="74" rx="11" fill="#2f7d4f"/>
  <text x="149" y="197" text-anchor="middle" font-size="19" font-weight="800" fill="#fff">HTTP Response</text>
  <text x="149" y="222" text-anchor="middle" font-size="16" fill="#d8f3e3">sent to client</text>

  <!-- Stop 7: Exception Filter -->
  <line x1="624" y1="254" x2="624" y2="288" stroke="#c0392b" stroke-width="3" stroke-dasharray="6 4" marker-end="url(#lmR)"/>
  <text x="640" y="277" font-size="16" font-weight="700" fill="#c0392b">on any throw</text>
  <rect x="314" y="292" width="620" height="82" rx="12" fill="#fdf0ee" stroke="#c0392b" stroke-width="3"/>
  <text x="624" y="326" text-anchor="middle" font-size="20" font-weight="800" fill="#a52a1d">⑦ Exception Filter</text>
  <text x="624" y="354" text-anchor="middle" font-size="17" fill="#555">turns exceptions from ②–⑥ into an HTTP error response</text>
  <path d="M314,333 L149,333 L149,242" fill="none" stroke="#c0392b" stroke-width="3" marker-end="url(#lmR)"/>
</svg>`;

/* SVG 4 — Slide 9: Run 1 happy path 6-step flow. */
const happyFlowSvg = () => {
  const items = [
    ['1. Middleware', 'raw req', '#336791'],
    ['2. Guard', 'cho qua ✓', '#2f7d4f'],
    ['3. Interceptor', 'before', '#6b4c9a'],
    ['4. Pipe', '"7" → 7', '#2f7d4f'],
    ['5. Handler', 'returns {id:7}', '#b85a2b'],
    ['6. Interceptor', 'after (0.8ms)', '#6b4c9a'],
  ];
  let s = `<svg viewBox="0 0 1110 106" width="1110" height="106" font-family="Arial">` +
    `<defs><marker id="hfA" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#2f7d4f"/></marker></defs>`;
  items.forEach(([t, sub, m], i) => {
    const x = 4 + i * 188, bw = 162;
    s += `<rect x="${x}" y="8" width="${bw}" height="90" rx="11" fill="${m}14" stroke="${m}" stroke-width="2.5"/>`;
    s += `<text x="${x + bw / 2}" y="44" text-anchor="middle" font-size="17" font-weight="800" fill="${m}">${t}</text>`;
    s += `<text x="${x + bw / 2}" y="74" text-anchor="middle" font-size="16" fill="#404040">${sub}</text>`;
    if (i < items.length - 1) {
      s += `<line x1="${x + bw + 2}" y1="53" x2="${x + bw + 23}" y2="53" stroke="#2f7d4f" stroke-width="3" marker-end="url(#hfA)"/>`;
    }
  });
  return s + '</svg>';
};

/* SVG 5 — Slide 12: Four runs visual trace comparison. */
const fourRunsSvg = () => {
  const cols = ['① MW', '② Guard', '③ Intc. in', '④ Pipe', '⑤ Handler', '⑥ Intc. out', '⑦ Filter'];
  const xs = [242, 376, 510, 644, 778, 912, 1046];
  const rows = [
    { req: 'GET /vd/7', st: '200 OK', stC: '#1f6b40', steps: ['1', '2', '3', '4', '5', '6', null], fail: -1 },
    { req: 'GET /vd/abc', st: '400 Bad Req', stC: '#c0392b', steps: ['1', '2', '3', '4✕', null, '5!', '6'], fail: 3 },
    { req: 'GET /vd/0', st: '404 Not Found', stC: '#c0392b', steps: ['1', '2', '3', '4', '5✕', '6!', '7'], fail: 4 },
    { req: 'x-chan: 1', st: '403 Forbidden', stC: '#c0392b', steps: ['1', '2✕', null, null, null, null, '3'], fail: 1 },
  ];
  let s = `<svg viewBox="0 0 1110 336" width="1110" height="336" font-family="Arial">`;
  /* Header bar */
  s += `<rect x="4" y="4" width="1102" height="40" rx="8" fill="#336791"/>`;
  s += `<text x="92" y="30" text-anchor="middle" font-size="17" font-weight="800" fill="#fff">Request</text>`;
  cols.forEach((lbl, cIdx) => {
    s += `<text x="${xs[cIdx]}" y="30" text-anchor="middle" font-size="16" font-weight="800" fill="#fff">${lbl}</text>`;
  });
  rows.forEach((r, rIdx) => {
    const y = 84 + rIdx * 68;
    s += `<rect x="4" y="${y - 30}" width="1102" height="60" rx="8" fill="${rIdx % 2 === 0 ? '#fffaf5' : '#f7f9fc'}" stroke="#e3dccf" stroke-width="1.2"/>`;
    s += `<text x="18" y="${y - 4}" font-size="18" font-weight="800" fill="#262626" font-family="Menlo,monospace">${r.req}</text>`;
    s += `<text x="18" y="${y + 18}" font-size="16" font-weight="700" fill="${r.stC}">${r.st}</text>`;
    /* Connect active steps with lines */
    const active = r.steps.map((v, idx) => (v ? idx : -1)).filter((idx) => idx >= 0);
    for (let k = 0; k < active.length - 1; k++) {
      const a = active[k], b = active[k + 1];
      const skipped = b - a > 1;
      const col = r.fail >= 0 && a >= r.fail ? '#c0392b' : '#2f7d4f';
      s += `<line x1="${xs[a] + 22}" y1="${y}" x2="${xs[b] - 22}" y2="${y}" stroke="${col}" stroke-width="3"${skipped ? ' stroke-dasharray="7 5"' : ''}/>`;
    }
    /* Draw node circles */
    r.steps.forEach((val, cIdx) => {
      const cx = xs[cIdx];
      if (!val) {
        s += `<circle cx="${cx}" cy="${y}" r="18" fill="#fff" stroke="#bbb" stroke-width="2" stroke-dasharray="4 3"/>`;
        s += `<text x="${cx}" y="${y + 5}" text-anchor="middle" font-size="16" fill="#aaa">—</text>`;
      } else {
        const isFail = cIdx === r.fail;
        const isErrOut = val.endsWith('!') || (r.fail >= 0 && cIdx === 6);
        const fill = isFail ? '#c0392b' : isErrOut ? '#e08a1e' : '#2f7d4f';
        s += `<circle cx="${cx}" cy="${y}" r="21" fill="${fill}"/>`;
        s += `<text x="${cx}" y="${y + 6}" text-anchor="middle" font-size="16" font-weight="800" fill="#fff">${val}</text>`;
      }
    });
  });
  return s + '</svg>';
};

/* SVG 6 — Slide 14: Before vs after routing — why ExecutionContext matters. */
const execCtxSvg = () => `<svg viewBox="0 0 1110 278" width="1110" height="278" font-family="Arial">
  <defs><marker id="ecA" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#b85a2b"/></marker></defs>
  <rect x="6" y="28" width="278" height="222" rx="14" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <text x="145" y="66" text-anchor="middle" font-size="21" font-weight="800" fill="#336791">① Middleware</text>
  <text x="145" y="96" text-anchor="middle" font-size="16" font-weight="700" fill="#a52a1d">runs BEFORE routing</text>
  <rect x="26" y="114" width="238" height="46" rx="8" fill="#fff" stroke="#336791" stroke-width="1.8"/>
  <text x="145" y="143" text-anchor="middle" font-size="16" font-family="Menlo,monospace" fill="#333">(req, res, next)</text>
  <rect x="26" y="176" width="238" height="54" rx="8" fill="#fdf0ee" stroke="#c0392b" stroke-width="1.8"/>
  <text x="145" y="209" text-anchor="middle" font-size="17" font-weight="800" fill="#c0392b">handler = unknown</text>

  <line x1="284" y1="139" x2="328" y2="139" stroke="#b85a2b" stroke-width="3.5" marker-end="url(#ecA)"/>

  <rect x="332" y="76" width="184" height="126" rx="14" fill="#fff7ef" stroke="#e08a1e" stroke-width="3"/>
  <text x="424" y="118" text-anchor="middle" font-size="20" font-weight="800" fill="#b85a2b">Nest Router</text>
  <text x="424" y="148" text-anchor="middle" font-size="16" fill="#555">resolves route</text>
  <text x="424" y="178" text-anchor="middle" font-size="16" font-family="Menlo,monospace" font-weight="700" fill="#333">GET /vd/:id</text>

  <line x1="516" y1="139" x2="560" y2="139" stroke="#b85a2b" stroke-width="3.5" marker-end="url(#ecA)"/>

  <rect x="564" y="10" width="540" height="258" rx="14" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="834" y="44" text-anchor="middle" font-size="20" font-weight="800" fill="#1f6b40">② Guard &amp; ③ Interceptor: ExecutionContext</text>
  <rect x="586" y="62" width="496" height="52" rx="9" fill="#fff" stroke="#2f7d4f" stroke-width="1.8"/>
  <text x="604" y="94" font-size="16" font-family="Menlo,monospace" fill="#245077" font-weight="700">ctx.switchToHttp().getRequest()</text>
  <text x="1064" y="94" text-anchor="end" font-size="16" fill="#555">HTTP req</text>

  <rect x="586" y="126" width="496" height="56" rx="9" fill="#fff3c4" stroke="#e08a1e" stroke-width="2"/>
  <text x="604" y="160" font-size="16" font-family="Menlo,monospace" fill="#9a4a12" font-weight="700">getClass() + getHandler()</text>
  <text x="1064" y="160" text-anchor="end" font-size="16" font-weight="800" fill="#262626">VongDoiController.mot</text>

  <rect x="586" y="194" width="496" height="56" rx="9" fill="#fff" stroke="#2f7d4f" stroke-width="1.8"/>
  <text x="604" y="228" font-size="16" font-family="Menlo,monospace" fill="#1f6b40" font-weight="700">Reflector metadata</text>
  <text x="1064" y="228" text-anchor="end" font-size="16" fill="#404040">reads @Roles('admin')</text>
</svg>`;

/* SVG 7 — Slide 19: Narrow @Catch filter skips unmatched exception -> Nest built-in global filter. */
const filterFallbackSvg = () => `<svg viewBox="0 0 1110 184" width="1110" height="184" font-family="Arial">
  <defs>
    <marker id="ffR" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#c0392b"/></marker>
    <marker id="ffB" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#336791"/></marker>
  </defs>
  <rect x="6" y="28" width="268" height="128" rx="12" fill="#fff7ef" stroke="#e08a1e" stroke-width="2.5"/>
  <text x="140" y="68" text-anchor="middle" font-size="20" font-weight="800" fill="#b85a2b">Guard returns false</text>
  <text x="140" y="100" text-anchor="middle" font-size="16" fill="#555">Nest throws</text>
  <text x="140" y="128" text-anchor="middle" font-size="17" font-weight="800" fill="#c0392b" font-family="Menlo,monospace">ForbiddenException</text>

  <line x1="274" y1="92" x2="322" y2="92" stroke="#c0392b" stroke-width="3" marker-end="url(#ffR)"/>

  <rect x="326" y="18" width="332" height="148" rx="12" fill="#fdf0ee" stroke="#c0392b" stroke-width="2.5" stroke-dasharray="7 5"/>
  <text x="492" y="54" text-anchor="middle" font-size="20" font-weight="800" fill="#a52a1d">Your GhiFilter</text>
  <text x="492" y="88" text-anchor="middle" font-size="16" font-family="Menlo,monospace" fill="#404040">@Catch(BadRequestException)</text>
  <rect x="372" y="108" width="240" height="38" rx="8" fill="#c0392b"/>
  <text x="492" y="133" text-anchor="middle" font-size="16" font-weight="800" fill="#fff">403 ≠ 400 → SKIPS IT</text>

  <line x1="658" y1="92" x2="722" y2="92" stroke="#336791" stroke-width="3" marker-end="url(#ffB)"/>
  <text x="690" y="78" text-anchor="middle" font-size="16" font-weight="700" fill="#336791">next</text>

  <rect x="726" y="18" width="378" height="148" rx="12" fill="#eef4fa" stroke="#336791" stroke-width="3"/>
  <text x="915" y="54" text-anchor="middle" font-size="20" font-weight="800" fill="#245077">Nest Built-in Global Filter</text>
  <text x="915" y="88" text-anchor="middle" font-size="17" fill="#404040">catches any uncaught exception</text>
  <text x="915" y="120" text-anchor="middle" font-size="16" font-weight="700" fill="#1f6b40">HttpException → default JSON (403)</text>
  <text x="915" y="146" text-anchor="middle" font-size="16" font-weight="700" fill="#a52a1d">plain Error → safe 500 (hides details)</text>
</svg>`;

/* Thin-stroke icons for Slide 11 & Slide 20 */
const icoStop = iconSvg('<circle cx="12" cy="12" r="9"/><line x1="5.6" y1="5.6" x2="18.4" y2="18.4"/>', '#c0392b');
const icoShield = iconSvg('<path d="M12 3l7 3v6c0 5-3.5 8-7 9-3.5-1-7-4-7-9V6l7-3z"/><path d="M9 12l2 2 4-4"/>', '#e08a1e');
const icoBolt = iconSvg('<polygon points="13 2 4 14 12 14 11 22 20 10 12 10 13 2"/>', '#2f7d4f');
const icoFlow = iconSvg('<circle cx="5" cy="12" r="2.5"/><circle cx="12" cy="12" r="2.5"/><circle cx="19" cy="12" r="2.5"/><line x1="7.5" y1="12" x2="9.5" y2="12"/><line x1="14.5" y1="12" x2="16.5" y2="12"/>', '#336791');
const icoCtx = iconSvg('<rect x="3" y="4" width="18" height="16" rx="2"/><line x1="3" y1="10" x2="21" y2="10"/><circle cx="8" cy="15" r="1.5"/><line x1="12" y1="15" x2="17" y2="15"/>', '#2f7d4f');
const icoLayers = iconSvg('<polygon points="12 3 21 8 12 13 3 8 12 3"/><polyline points="3 13 12 18 21 13"/><polyline points="3 17 12 22 21 17"/>', '#6b4c9a');
const icoPin = iconSvg('<path d="M12 21v-7"/><path d="M6 14h12l-2-5V5h1V3H7v2h1v4l-2 5z"/>', '#b85a2b');

export const slides = lamDeck({ chuong: 'Chapter 1 — Nest under the hood', bai: '1.4' }, [
  /* 1. Cover */
  {
    cover: true,
    t: 'The request lifecycle:<br>seven stops to your handler',
    sub: 'middleware → guard → interceptor → pipe → handler → filter<br>Watch one request pass every stop — and three fail early.',
  },

  /* 2. Learning goals */
  {
    t: 'What you will get from this lesson',
    to: true,
    body: `
<ul>
<li>Why Nest splits Express’s single “middleware” into <b>distinct layers</b> with a <b>fixed order</b></li>
<li>The <b>7 stops</b> from socket to controller handler and back out to the HTTP response</li>
<li>Live proof: watch <b>one happy request</b> and <b>three failed requests</b> trace every stop</li>
<li>Why ${c('ExecutionContext')} (knowing the handler) is the key difference from Express</li>
<li>How Nest maps to <b>Express</b> and <b>Spring MVC</b> — plus the real-world code-review rule</li>
</ul>
${box('This lesson is the map', 'Chapter 3 teaches each layer in depth (3.1 Middleware through 3.6 Binding). Here you build the mental model of the whole road first.', 'lam')}`,
  },

  /* 3. Everyday example first */
  {
    t: 'Everyday example first: airport security checkpoints',
    body: `
${airportSvg()}
<p style="font-size:22px;margin:0">You never walk straight from the curb onto the airplane. Every passenger crosses the <b>same checkpoints in the same order</b> — and if any check fails, you stop early and visit the help desk instead of reaching the gate.</p>
${two(
  box('Fixed order saves work', 'If your boarding pass is rejected at the ID gate (<b>Guard</b>), nobody wastes time x-raying or unpacking your bag.', 'xanh'),
  box('One desk handles rejections', 'Whether you fail at the gate, bag check, or boarding door, one <b>Exception Filter</b> turns the problem into a clear answer.', 'lam'),
)}`,
  },

  /* 4. Express vs Nest */
  {
    t: 'Express vs Nest: why split middleware into layers?',
    body: `
${expressVsNestSvg()}
${two(
  box('The Express headache', `Auth, logging, validation, and error handling are all ${c('app.use(...)')} functions. Their order depends on <b>who registered which line first</b> — easy to break during a refactor.`, 'do2'),
  box('The Nest guarantee', 'Each job gets its own layer and slot. You attach a guard, pipe, or filter anywhere, and Nest <b>always</b> runs them in the same documented order.', 'xanh'),
)}`,
  },

  /* 5. The 7-stop map */
  {
    t: 'The complete 7-stop lifecycle map',
    body: `
${lifecycleMapSvg()}
${box('Read it as a round trip', '<b>Inbound:</b> Middleware → Guard → Interceptor (before) → Pipe → Handler. <b>Outbound:</b> Interceptor (after) → Response. Any throw in ②–⑥ is caught by ⑦ Exception Filter.', 'lam')}`,
  },

  /* 6. Experiment 1/3: Middleware & Guard */
  {
    t: 'The experiment (1/3): Middleware & Guard',
    body: `
${two(
  ts(`// Shared helper: ghi(lop, viec) prints
// " 1. middleware   ..." (buoc resets per req)
@Injectable()
class GhiMiddleware implements NestMiddleware {
  use(req: Request, _res: Response,
      next: NextFunction) {
    buoc = 0;
    console.log(
      \`── \${req.method} \${req.originalUrl}\`);
    ghi('middleware',
      'chưa biết handler nào sẽ chạy');
    next();
  }
}`, { sm: true, hl: [10, 11] }),
  ts(`@Injectable()
class GhiGuard implements CanActivate {
  canActivate(ctx: ExecutionContext) {
    const req = ctx.switchToHttp()
      .getRequest<Request>();
    const cho = req.headers['x-chan'] !== '1';
    const fn = \`\${ctx.getClass().name}\`
      + \`.\${ctx.getHandler().name}\`;
    ghi('guard', \`biết handler: \${fn}\`
      + \` → \${cho ? 'cho qua' : 'CHẶN'}\`);
    return cho;
  }
}`, { sm: true, hl: [6, 7, 8] }),
)}
${two(
  box('Stop ① — Middleware', `Standard Express signature. Logs that it <b>does not know</b> which handler will run yet, then calls ${c('next()')}.`, 'lam'),
  box('Stop ② — Guard', `Reads ${c('x-chan')} header: ${c('cho qua')} (allow) vs ${c('CHẶN')} (block). Already knows ${c('VongDoiController.mot')}.`, ''),
)}`,
  },

  /* 7. Experiment 2/3: Interceptor & Pipe */
  {
    t: 'The experiment (2/3): Interceptor & Pipe',
    body: `
${two(
  ts(`@Injectable()
class GhiInterceptor implements NestInterceptor {
  intercept(_: ExecutionContext, next: CallHandler) {
    ghi('interceptor', 'trước handler');
    const t = performance.now();
    return next.handle().pipe(tap({
      next: () => ghi('interceptor',
        \`sau handler (\${(performance.now() - t)
          .toFixed(1)}ms)\`),
      error: (e) => ghi('interceptor',
        \`thấy lỗi đi ngang: \${e.constructor.name}\`),
    }));
  }
}`, { sm: true, hl: [4, 7, 10] }),
  ts(`class SoPipe implements PipeTransform {
  transform(v: string) {
    const n = Number(v);
    ghi('pipe', \`"\${v}" → \` + (
      Number.isInteger(n) ? n : 'KHÔNG PHẢI SỐ'
    ));
    if (!Number.isInteger(n)) {
      throw new BadRequestException(
        'id phải là số nguyên');
    }
    return n;
  }
}`, { sm: true, hl: [3, 8, 11] }),
)}
${two(
  box('Stops ③ & ⑥ — Interceptor', `Runs before ${c('next.handle()')} and taps the returned RxJS Observable to see both <b>results</b> and <b>errors</b> flowing out.`, 'lam'),
  box('Stop ④ — Pipe', `Converts the string param to an integer or throws ${c('BadRequestException')} (400). Runs <b>per argument</b>.`, 'xanh'),
)}`,
  },

  /* 8. Experiment 3/3: Filter, Controller & Module */
  {
    t: 'The experiment (3/3): Filter, Controller & Module',
    body: `
${two(
  ts(`@Catch(HttpException)
class GhiFilter implements ExceptionFilter {
  catch(e: HttpException,
        host: ArgumentsHost) {
    ghi('filter',
      \`bắt \${e.getStatus()} \${e.message}\`);
    host.switchToHttp()
      .getResponse<Response>()
      .status(e.getStatus())
      .json({ loi: e.message });
  }
}`, { sm: true, hl: [1, 9, 10] }),
  ts(`@Controller('vd')
@UseGuards(GhiGuard)
@UseInterceptors(GhiInterceptor)
@UseFilters(GhiFilter)
class VongDoiController {
  @Get(':id')
  mot(@Param('id', SoPipe) id: number) {
    ghi('handler', \`nhận id=\${id} (kiểu \${typeof id})\`);
    if (id === 0) throw new HttpException(
      'không có phòng số 0', 404);
    return { id };
  }
}
// VongDoiModule: consumer.apply(GhiMiddleware).forRoutes('vd')`, { sm: true, hl: [2, 3, 4, 7] }),
  'r46',
)}
${box('How the pieces are bound', `Middleware is registered on the module via ${c("MiddlewareConsumer.forRoutes('vd')")}. Guard, Interceptor, and Filter are bound at controller level; ${c('SoPipe')} is bound directly to ${c("@Param('id')")}.`, 'lam')}`,
  },

  /* 9. Run 1: Happy path */
  {
    t: 'Run 1: the happy path (GET /vd/7)',
    body: `
${happyFlowSvg()}
${term(`── GET /vd/7
 1. middleware   chưa biết handler nào sẽ chạy
 2. guard        biết handler: VongDoiController.mot → cho qua
 3. interceptor  trước handler
 4. pipe         "7" → 7
 5. handler      nhận id=7 (kiểu number)
 6. interceptor  sau handler (0.8ms)
   client nhận: {"id":7}`, { hl: [5, 6] })}
${box('What happened', `Order <b>1 → 6</b>. ${c('SoPipe')} converted ${c('"7"')} into number ${c('7')} <b>before</b> the handler saw it — so the handler printed ${c('kiểu number')} and trusted its argument. No filter ran because nothing threw.`, 'xanh')}`,
  },

  /* 10. Run 2 & Run 3: Pipe 400 vs Handler 404 */
  {
    t: 'Run 2 & Run 3: Pipe ⇒ 400 vs Handler ⇒ 404',
    body: `
<div style="display:flex;flex-direction:column;gap:8px">
${zm(term(`── GET /vd/abc
 1. middleware   chưa biết handler nào sẽ chạy
 2. guard        biết handler: VongDoiController.mot → cho qua
 3. interceptor  trước handler
 4. pipe         "abc" → KHÔNG PHẢI SỐ
 5. interceptor  thấy lỗi đi ngang: BadRequestException
 6. filter       bắt 400 id phải là số nguyên
   client nhận: {"loi":"id phải là số nguyên"}`, { sm: true, hl: [5, 6, 7], title: 'Run 2 — invalid param stopped by Pipe (400)' }), 0.88)}
${zm(term(`── GET /vd/0
 1. middleware   chưa biết handler nào sẽ chạy
 2. guard        biết handler: VongDoiController.mot → cho qua
 3. interceptor  trước handler
 4. pipe         "0" → 0
 5. handler      nhận id=0 (kiểu number)
 6. interceptor  thấy lỗi đi ngang: HttpException
 7. filter       bắt 404 không có phòng số 0
   client nhận: {"loi":"không có phòng số 0"}`, { sm: true, hl: [6, 7, 8], title: 'Run 3 — business error thrown by Handler (404)' }), 0.88)}
</div>
${two(
  box('Run 2 (/vd/abc): handler never ran', 'The interceptor <b>still saw the error</b> (step 5) because it wraps both the pipe and the handler.', 'do2'),
  box('Run 3 (/vd/0): same exit path', `Handler threw 404; interceptor saw it and filter sent JSON — nobody wrote ${c('res.status(404)')}.`, 'lam'),
)}`,
  },

  /* 11. Run 4: Guard blocks early */
  {
    t: 'Run 4: Guard blocks early (x-chan: 1 ⇒ 403)',
    body: `
${term(`(header x-chan: 1)
── GET /vd/7
 1. middleware   chưa biết handler nào sẽ chạy
 2. guard        biết handler: VongDoiController.mot → CHẶN
 3. filter       bắt 403 Forbidden resource
   client nhận: {"loi":"Forbidden resource"}`, { hl: [4, 5], title: 'Run 4 — blocked at Stop ② Guard (403)' })}
${icards([
  [icoStop, 'Stops 3–6 skipped', 'Interceptor, pipe, and handler <strong>never ran</strong>. Execution jumped straight from guard to filter.'],
  [icoShield, 'false ⇒ 403', 'Nest automatically converted the guard’s <strong>false</strong> into <strong>ForbiddenException</strong>, which the filter caught.'],
  [icoBolt, 'Cheap rejection', 'Unauthorized callers are turned away before argument parsing, validation, or any database query.'],
], 3)}
${box('Takeaway', 'Put authentication and role checks in a <b>Guard</b>, never inside the controller — unauthorized traffic costs almost zero work.', 'xanh')}`,
  },

  /* 12. Reading all four runs */
  {
    t: 'Reading the four runs side by side',
    body: `
${fourRunsSvg()}
${two(
  box('Interceptor wraps Pipe + Handler', `In ${c('/vd/abc')}, step 5 is the interceptor seeing ${c('BadRequestException')} on the way out — pipes execute <b>inside</b> the interceptor stream.`, 'lam'),
  box('Guard sits outside Interceptor', `In ${c('x-chan: 1')}, step 2 jumps straight to step 3 (filter). The interceptor never started and never saw the error.`, 'xanh'),
)}`,
  },

  /* 13. One question per layer */
  {
    t: 'One question per layer',
    body: `
${bang(
  ['Layer', 'Question it answers', 'Knows handler?', 'Ch.'],
  [
    ['Middleware', 'Something every request needs, regardless of route (request id, CORS, raw logging)', 'No — before routing is resolved', '3.1'],
    ['Guard', 'May this request reach <em>this</em> handler? (logged in, role)', `Yes: ${c('ctx.getHandler()')} + metadata`, '<span style="white-space:nowrap">3.4, 7</span>'],
    ['Interceptor', 'What should happen around the call? (timing, response shape, cache, timeout)', 'Yes', '3.5'],
    ['Pipe', 'Is this argument valid, and in which type?', 'Per argument', '<span style="white-space:nowrap">3.3, 4</span>'],
    ['Filter', 'This exception — which HTTP response?', 'Yes (via host)', '3.2'],
  ],
  { crit: true, co: 19 },
)}
${box('Mental shortcut', 'Before writing code, ask which of those five questions you are answering. That immediately tells you which Nest layer owns it.', 'xanh')}`,
  },

  /* 14. Key difference from Express: ExecutionContext */
  {
    t: 'Key difference from Express: ExecutionContext',
    body: `
${execCtxSvg()}
${box('Why “knows the handler?” changes everything', `Our guard printed ${c('VongDoiController.mot')} because Nest resolved the route first. That lets a guard read decorators like ${c("@Roles('admin')")} on that exact method (lesson 3.4) — something raw Express middleware cannot do.`, 'lam')}`,
  },

  /* 15. Compared with Express and Spring MVC */
  {
    t: 'Compared with Express and Spring MVC',
    body: `
${bang(
  ['Job', 'Express', 'NestJS', 'Spring MVC'],
  [
    ['Every request', c('app.use(fn)'), '<b>middleware</b>', `Servlet ${c('Filter')}`],
    ['Allowed to call handler?', 'middleware on the route', '<b>guard</b>', `${c('HandlerInterceptor.preHandle')} / Spring Security`],
    ['Around the call', '(wrap by hand)', '<b>interceptor</b>', `${c('preHandle')} + ${c('postHandle')}, AOP ${c('@Around')}`],
    ['Convert / validate args', 'by hand in the handler', '<b>pipe</b>', `argument resolver + ${c('@Valid')}`],
    ['Exception ⇒ response', '4-arg error middleware', '<b>exception filter</b>', `${c('@ControllerAdvice')} + ${c('@ExceptionHandler')}`],
  ],
  { crit: true, co: 20 },
)}
${two(
  box('Coming from Express?', `Everything you used to chain with ${c('app.use(...)')} now has its own dedicated slot — no more guessing registration order or hand-wrapping handlers.`, 'lam'),
  box('Coming from Spring Boot?', 'The mapping is nearly <b>one-to-one</b> — not by accident. Both frameworks exist to keep cross-cutting concerns out of your controllers.', 'xanh'),
)}`,
  },

  /* 16. At work: code review & security trap */
  {
    t: 'At work: never check roles inside controllers',
    body: `
${vsd(
  ts(`@Delete(':id')
remove(@Req() req) {
  if (req.user.role !== 'admin')
    throw new ForbiddenException();
  return this.svc.remove(req.params.id);
}
// Repeated across 10 handlers...
// Handler #11 next month forgets → open door!`, { sm: true, hl: [3, 4, 8] }) +
  `<p style="font-size:18px;margin:8px 0 0">Same trap with ${c('console.time')} copy-pasted into every handler.</p>`,
  ts(`@UseGuards(RolesGuard)
@Roles('admin')
@Delete(':id')
remove(@Param('id', SoPipe) id: number) {
  return this.svc.remove(id);
}
// Declarative · visible in one place ·
// tested once for every protected route.`, { sm: true, hl: [1, 2] }) +
  `<p style="font-size:18px;margin:8px 0 0">Timing lives in <b>one Interceptor</b> instead of repeating it per method.</p>`,
  '✗ Wrong — role check inside each handler',
  '✓ Right — declarative Guard + metadata',
)}
${box('Code review takeaway', `“Don’t check the role inside the controller.” Security that relies on remembering an ${c('if')} line in every new endpoint always fails eventually.`, 'do2')}`,
  },

  /* 17. Practice (15 min) */
  {
    t: 'Practice (15 min): predict before you run',
    to: true,
    body: `
<p style="margin:0">Without running anything, predict the numbered lines for each change to our experiment — then add it and check:</p>
${steps([
  `The guard throws ${c('new UnauthorizedException()')} instead of returning ${c('false')}.`,
  `The handler returns normally, but the interceptor’s ${c('tap')} callback throws a plain ${c('Error')}.`,
  `The filter is narrowed to ${c('@Catch(BadRequestException)')} only, and the guard blocks (<span style="white-space:nowrap">${c('x-chan: 1')}</span>).`,
])}
${two(
  box('Think about #1 & #3', `What exception type is thrown, and does ${c('GhiFilter')}’s ${c('@Catch(...)')} list match it?`, 'lam'),
  box('Think about #2', `Is an interceptor inside the exception layer? And is a plain ${c('Error')} an ${c('HttpException')}?`, ''),
)}`,
  },

  /* 18. Practice answers (1/2): Cases 1 & 2 */
  {
    t: 'Practice answers (1/2): Cases 1 & 2',
    body: `
${term(`── GET /vd/7
 1. middleware   chưa biết handler nào sẽ chạy
 2. guard        biết handler: VongDoiController.mot → CHẶN
 3. filter       bắt 401 Unauthorized
   client nhận: {"loi":"Unauthorized"}`, { sm: true, hl: [4, 5], title: 'Case 1 — guard throws UnauthorizedException()' })}
${term(`── GET /vd/7
 1. middleware   chưa biết handler nào sẽ chạy
 2. guard        biết handler: VongDoiController.mot → cho qua
 3. interceptor  trước handler
 4. pipe         "7" → 7
 5. handler      nhận id=7 (kiểu number)
   client nhận: {"statusCode":500,"message":"Internal server error"}`, { sm: true, hl: [7], title: 'Case 2 — interceptor tap throws plain Error' })}
${two(
  box('1 — 401 via GhiFilter', `Same short-circuit as 403, because ${c('UnauthorizedException')} extends ${c('HttpException')}.`, 'xanh'),
  box('2 — no GhiFilter line ⇒ safe 500', `Interceptors sit inside the exception layer, but plain ${c('Error')} skips ${c('@Catch(HttpException)')}. Nest’s built-in filter returns 500 and <b>hides internal details</b>.`, 'do2'),
)}`,
  },

  /* 19. Practice answers (2/2): Case 3 & built-in filter fallback */
  {
    t: 'Practice answers (2/2): narrow @Catch & built-in filter',
    body: `
${term(`── GET /vd/7
 1. middleware   chưa biết handler nào sẽ chạy
 2. guard        biết handler: VongDoiController.mot → CHẶN
   client nhận: {"message":"Forbidden resource","error":"Forbidden","statusCode":403}`, { sm: true, hl: [4], title: 'Case 3 — @Catch(BadRequestException), guard blocks' })}
${filterFallbackSvg()}
${box('Rule to remember', `A filter catches <b>only</b> what its ${c('@Catch(...)')} lists. Everything else falls through to Nest’s built-in global filter, which returns standard JSON for ${c('HttpException')} and a safe 500 for unexpected errors.`, 'lam')}`,
  },

  /* 20. Key terms */
  {
    t: 'Key terms to remember',
    giua: true,
    body: `
${icards([
  [icoFlow, 'request lifecycle', 'The <strong>fixed sequence</strong> of layers every request crosses in Nest: middleware → guard → interceptor → pipe → handler → interceptor → filter.'],
  [icoCtx, 'ExecutionContext', 'Object given to guards and interceptors: holds the request <strong>plus</strong> which controller class and handler method will run.'],
  [icoLayers, 'cross-cutting concern', 'A rule that applies to many handlers (auth, logging, timing, errors) and should <strong>not</strong> be copy-pasted into each method.'],
  [icoPin, 'binding', `Attaching a layer globally, to a controller, or to one route (${c('@UseGuards')}, ${c('@UseInterceptors')}, ${c('@UseFilters')} — lesson 3.6).`],
], 2, { fs: 20 })}
${box('Where these live next', 'Chapter 3 zooms into each layer one by one: <b>3.1 Middleware · 3.2 Filters · 3.3 Pipes · 3.4 Guards · 3.5 Interceptors · 3.6 Binding</b>.', 'lam')}`,
  },

  /* 21. Check yourself */
  {
    t: 'Check yourself',
    to: true,
    giua: true,
    body: `
<ol>
<li>Why can a <b>Guard</b> read ${c('@Roles(\'admin\')')} on a controller method, while <b>Middleware</b> cannot?</li>
<li>A request fails inside a <b>Pipe</b> with ${c('BadRequestException')}. Does the handler run? Which layers run after the pipe?</li>
<li>Your filter uses ${c('@Catch(HttpException)')}, and an interceptor throws a plain <span style="white-space:nowrap">${c("new Error('boom')")}</span>. What does the client receive and why?</li>
</ol>
${box('Answers', `1) Middleware runs <b>before</b> routing resolves the handler; a Guard receives ${c('ExecutionContext')} with ${c('getClass()')} and ${c('getHandler()')}. 2) Handler does <b>not</b> run; the <b>interceptor</b> sees the error on the way out, then the <b>exception filter</b> returns 400. 3) ${c('500 Internal server error')} from Nest’s built-in global filter — plain ${c('Error')} is not an ${c('HttpException')}, and hiding internal error text protects clients from leaking internals.`, 'xanh')}`,
  },

  /* 22. Summary */
  {
    t: 'Summary',
    body: `
${flow([
  { t: 'Middleware', s: '3.1 · raw req', mau: '#336791' },
  { t: 'Guard', s: '3.4 · 403', mau: '#e08a1e' },
  { t: 'Interceptor', s: '3.5 · wrap', mau: '#6b4c9a' },
  { t: 'Pipe', s: '3.3 · 400', mau: '#2f7d4f' },
  { t: 'Filter', s: '3.2 · errors', mau: '#c0392b' },
], { h: 112, fs: 21 })}
<ul style="font-size:22px">
<li><b>Order in:</b> middleware → guard → interceptor → pipe → handler; <b>out:</b> interceptor → filter.</li>
<li><b>Middleware</b> does not know the handler; <b>guards &amp; interceptors</b> do via ${c('ExecutionContext')}.</li>
<li><b>Guard rejects (403)</b> ⇒ nothing after it runs. <b>Pipe rejects (400)</b> ⇒ handler never runs.</li>
<li>Any exception from guard to interceptor ends in a <b>filter</b>; custom filters catch only what ${c('@Catch')} lists.</li>
<li><b>Nest ≈ Spring:</b> Filter, HandlerInterceptor, argument resolver / ${c('@Valid')}, ${c('@ControllerAdvice')}.</li>
</ul>
${box('Further reading & next', 'Review <b>Node.js 5.3–5.4</b> (Express middleware &amp; error handling) and <b>NestJS Docs — Request lifecycle</b>. Chapter 3 builds each layer for real.', 'lam')}`,
  },
]);
