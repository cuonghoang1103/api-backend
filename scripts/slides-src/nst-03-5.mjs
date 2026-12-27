/**
 * nst-03-5 — NestJS · Chapter 3 · Lesson 3.5 "Interceptors: just enough RxJS, timing, response mapping, timeouts and caching".
 * Source: ngu-canh/bai-web.html (Chapter 3 · Lesson 3.5). All code & terminal outputs are taken verbatim from real runs in the lesson.
 */
import { lamDeck, ts, runTs, bang, two, cot, box, steps, icards, iconSvg, flow, vsd, c } from './_nst-chung.mjs';

export const deck = {
  key: 'nst-03-5',
  code: 'NEST 3.5',
  title: 'Interceptors: RxJS, timing, mapping, timeouts & caching',
  sub: 'NestInterceptor · CallHandler · tap · map · catchError · timeout · of',
};

/* SVG 1 — Everyday analogy: the delivery app sits on both sides of the restaurant. */
const deliveryApp = () => `<svg viewBox="0 0 1110 306" width="1110" height="306" font-family="Arial">
  <defs>
    <marker id="m-del" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto">
      <path d="M0,0 L10,5 L0,10 z" fill="#b85a2b"/>
    </marker>
    <marker id="m-del-g" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto">
      <path d="M0,0 L10,5 L0,10 z" fill="#2f7d4f"/>
    </marker>
  </defs>
  <rect x="12" y="42" width="218" height="194" rx="14" fill="#eef4fa" stroke="#336791" stroke-width="3"/>
  <text x="121" y="96" text-anchor="middle" font-size="42">📱</text>
  <text x="121" y="142" text-anchor="middle" font-size="22" font-weight="800" fill="#245077">Customer</text>
  <text x="121" y="172" text-anchor="middle" font-size="18" fill="#555">= HTTP client</text>
  <text x="121" y="204" text-anchor="middle" font-size="16" fill="#666">sends request,</text>
  <text x="121" y="224" text-anchor="middle" font-size="16" fill="#666">waits for meal</text>

  <rect x="326" y="12" width="458" height="252" rx="16" fill="#fff7ef" stroke="#e08a1e" stroke-width="3.5"/>
  <text x="555" y="46" text-anchor="middle" font-size="23" font-weight="800" fill="#b85a2b">🛵 Delivery App (= Interceptor)</text>
  <text x="555" y="72" text-anchor="middle" font-size="17" fill="#666">wraps the call — sees order going in &amp; meal coming back</text>

  <rect x="346" y="90" width="202" height="68" rx="10" fill="#fff" stroke="#2f7d4f" stroke-width="2"/>
  <text x="447" y="118" text-anchor="middle" font-size="18" font-weight="800" fill="#1f6b40" font-family="Menlo,monospace">map</text>
  <text x="447" y="144" text-anchor="middle" font-size="16" fill="#444">branded bag ({ data })</text>

  <rect x="562" y="90" width="202" height="68" rx="10" fill="#fff" stroke="#336791" stroke-width="2"/>
  <text x="663" y="118" text-anchor="middle" font-size="18" font-weight="800" fill="#245077" font-family="Menlo,monospace">tap</text>
  <text x="663" y="144" text-anchor="middle" font-size="16" fill="#444">note cooking time</text>

  <rect x="346" y="174" width="202" height="68" rx="10" fill="#fff" stroke="#c0392b" stroke-width="2"/>
  <text x="447" y="202" text-anchor="middle" font-size="18" font-weight="800" fill="#b0281a" font-family="Menlo,monospace">timeout</text>
  <text x="447" y="228" text-anchor="middle" font-size="16" fill="#444">too slow → refund</text>

  <rect x="562" y="174" width="202" height="68" rx="10" fill="#fff" stroke="#e08a1e" stroke-width="2"/>
  <text x="663" y="202" text-anchor="middle" font-size="18" font-weight="800" fill="#b85a2b" font-family="Menlo,monospace">of(cached)</text>
  <text x="663" y="228" text-anchor="middle" font-size="16" fill="#444">drink from stock</text>

  <rect x="880" y="42" width="218" height="194" rx="14" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="3"/>
  <text x="989" y="96" text-anchor="middle" font-size="42">🍳</text>
  <text x="989" y="142" text-anchor="middle" font-size="22" font-weight="800" fill="#1f6b40">Restaurant</text>
  <text x="989" y="172" text-anchor="middle" font-size="18" fill="#555">= route handler</text>
  <text x="989" y="204" text-anchor="middle" font-size="16" fill="#666">cooks the dish</text>
  <text x="989" y="224" text-anchor="middle" font-size="16" fill="#666">(skipped on cache hit)</text>

  <line x1="234" y1="106" x2="318" y2="106" stroke="#b85a2b" stroke-width="3.5" marker-end="url(#m-del)"/>
  <text x="276" y="94" text-anchor="middle" font-size="16" font-weight="700" fill="#b85a2b">order</text>
  <line x1="322" y1="172" x2="238" y2="172" stroke="#2f7d4f" stroke-width="3.5" marker-end="url(#m-del-g)"/>
  <text x="276" y="198" text-anchor="middle" font-size="16" font-weight="700" fill="#1f6b40">after</text>

  <line x1="788" y1="106" x2="872" y2="106" stroke="#b85a2b" stroke-width="3.5" marker-end="url(#m-del)"/>
  <text x="830" y="94" text-anchor="middle" font-size="16" font-weight="700" fill="#b85a2b">before</text>
  <line x1="876" y1="172" x2="792" y2="172" stroke="#2f7d4f" stroke-width="3.5" marker-end="url(#m-del-g)"/>
  <text x="830" y="198" text-anchor="middle" font-size="16" font-weight="700" fill="#1f6b40">meal</text>

  <text x="555" y="294" text-anchor="middle" font-size="18" font-weight="700" fill="#404040">An interceptor is the ONLY layer that sees both sides — before the handler and after it.</text>
</svg>`;

/* SVG 2 — Where interceptors sit inside the NestJS request pipeline. */
const pipelineSvg = () => `<svg viewBox="0 0 1110 264" width="1110" height="264" font-family="Arial">
  <defs>
    <marker id="m-pipe" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto">
      <path d="M0,0 L10,5 L0,10 z" fill="#b85a2b"/>
    </marker>
    <marker id="m-pipe-b" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto">
      <path d="M0,0 L10,5 L0,10 z" fill="#336791"/>
    </marker>
  </defs>

  <rect x="8" y="68" width="148" height="114" rx="12" fill="#f5f3ef" stroke="#7a6a58" stroke-width="2.5"/>
  <text x="82" y="114" text-anchor="middle" font-size="20" font-weight="800" fill="#594a3c">Middleware</text>
  <text x="82" y="142" text-anchor="middle" font-size="16" fill="#666">HTTP only</text>
  <text x="82" y="164" text-anchor="middle" font-size="16" fill="#666">every req</text>

  <line x1="158" y1="125" x2="188" y2="125" stroke="#b85a2b" stroke-width="3" marker-end="url(#m-pipe)"/>

  <rect x="194" y="68" width="128" height="114" rx="12" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <text x="258" y="114" text-anchor="middle" font-size="20" font-weight="800" fill="#245077">Guard</text>
  <text x="258" y="142" text-anchor="middle" font-size="16" fill="#555">auth / role</text>
  <text x="258" y="164" text-anchor="middle" font-size="16" fill="#555">401 / 403</text>

  <line x1="324" y1="125" x2="354" y2="125" stroke="#b85a2b" stroke-width="3" marker-end="url(#m-pipe)"/>

  <rect x="360" y="12" width="540" height="236" rx="16" fill="#fff7ef" stroke="#e08a1e" stroke-width="3.5"/>
  <text x="630" y="42" text-anchor="middle" font-size="20" font-weight="800" fill="#b85a2b">Interceptor — wraps next.handle()</text>

  <rect x="378" y="62" width="122" height="126" rx="10" fill="#fff" stroke="#e08a1e" stroke-width="2.5"/>
  <text x="439" y="106" text-anchor="middle" font-size="18" font-weight="800" fill="#b85a2b">BEFORE</text>
  <text x="439" y="134" text-anchor="middle" font-size="16" fill="#555">start timer</text>
  <text x="439" y="158" text-anchor="middle" font-size="16" fill="#555">check cache</text>

  <line x1="502" y1="125" x2="528" y2="125" stroke="#b85a2b" stroke-width="3" marker-end="url(#m-pipe)"/>

  <rect x="534" y="58" width="192" height="134" rx="12" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5" stroke-dasharray="7 4"/>
  <text x="630" y="84" text-anchor="middle" font-size="17" font-weight="800" fill="#1f6b40" font-family="Menlo,monospace">next.handle()</text>
  <rect x="554" y="96" width="152" height="36" rx="7" fill="#fff" stroke="#2f7d4f" stroke-width="2"/>
  <text x="630" y="120" text-anchor="middle" font-size="17" font-weight="700" fill="#1f6b40">Pipes</text>
  <rect x="554" y="144" width="152" height="36" rx="7" fill="#2f7d4f"/>
  <text x="630" y="168" text-anchor="middle" font-size="17" font-weight="800" fill="#fff">Handler</text>

  <line x1="728" y1="125" x2="754" y2="125" stroke="#b85a2b" stroke-width="3" marker-end="url(#m-pipe)"/>

  <rect x="760" y="62" width="122" height="126" rx="10" fill="#fff" stroke="#e08a1e" stroke-width="2.5"/>
  <text x="821" y="104" text-anchor="middle" font-size="18" font-weight="800" fill="#b85a2b">AFTER</text>
  <text x="821" y="132" text-anchor="middle" font-size="16" fill="#555" font-family="Menlo,monospace">.pipe(...)</text>
  <text x="821" y="158" text-anchor="middle" font-size="16" fill="#555">tap / map</text>

  <path d="M439,190 L439,224 L821,224 L821,196" fill="none" stroke="#336791" stroke-width="2.5" stroke-dasharray="6 4" marker-end="url(#m-pipe-b)"/>
  <text x="630" y="217" text-anchor="middle" font-size="16" font-weight="700" fill="#245077">cache hit: return of(v) — skip next.handle()</text>

  <line x1="902" y1="125" x2="932" y2="125" stroke="#b85a2b" stroke-width="3" marker-end="url(#m-pipe)"/>

  <rect x="938" y="68" width="164" height="114" rx="12" fill="#fdf0ee" stroke="#c0392b" stroke-width="2.5"/>
  <text x="1020" y="108" text-anchor="middle" font-size="18" font-weight="800" fill="#a52a1d">Response</text>
  <text x="1020" y="134" text-anchor="middle" font-size="16" fill="#555">or Exception</text>
  <text x="1020" y="158" text-anchor="middle" font-size="16" fill="#555">Filter (errors)</text>
</svg>`;

/* SVG 3 — Anatomy of intercept(ctx, next) with before/after zones and success vs error channels. */
const anatomySvg = () => `<svg viewBox="0 0 1110 270" width="1110" height="270" font-family="Arial">
  <defs>
    <marker id="m-anat" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto">
      <path d="M0,0 L10,5 L0,10 z" fill="#b85a2b"/>
    </marker>
  </defs>

  <rect x="10" y="14" width="295" height="242" rx="14" fill="#eef4fa" stroke="#336791" stroke-width="3"/>
  <text x="157" y="48" text-anchor="middle" font-size="21" font-weight="800" fill="#245077">1. Before handler</text>
  <text x="157" y="88" text-anchor="middle" font-size="17" fill="#333">Has full ExecutionContext:</text>
  <text x="157" y="116" text-anchor="middle" font-size="16" font-weight="700" fill="#245077" font-family="Menlo,monospace">ctx.getClass().name</text>
  <text x="157" y="142" text-anchor="middle" font-size="16" font-weight="700" fill="#245077" font-family="Menlo,monospace">ctx.getHandler().name</text>
  <line x1="36" y1="164" x2="278" y2="164" stroke="#c9dbec" stroke-width="2"/>
  <text x="157" y="194" text-anchor="middle" font-size="17" fill="#444">Start timer · check cache</text>
  <text x="157" y="224" text-anchor="middle" font-size="17" font-weight="700" fill="#1f6b40">Or short-circuit: of(v)</text>

  <line x1="308" y1="135" x2="342" y2="135" stroke="#b85a2b" stroke-width="3.5" marker-end="url(#m-anat)"/>

  <rect x="348" y="34" width="254" height="202" rx="14" fill="#fff7ef" stroke="#e08a1e" stroke-width="3"/>
  <text x="475" y="72" text-anchor="middle" font-size="20" font-weight="800" fill="#b85a2b" font-family="Menlo,monospace">2. next.handle()</text>
  <text x="475" y="110" text-anchor="middle" font-size="18" font-weight="700" fill="#333">Returns lazy Observable</text>
  <text x="475" y="144" text-anchor="middle" font-size="17" fill="#555">Runs Pipes → Handler</text>
  <text x="475" y="176" text-anchor="middle" font-size="16" fill="#666">Wraps plain value or</text>
  <text x="475" y="200" text-anchor="middle" font-size="16" fill="#666">Promise automatically</text>

  <line x1="605" y1="135" x2="639" y2="135" stroke="#b85a2b" stroke-width="3.5" marker-end="url(#m-anat)"/>

  <rect x="645" y="14" width="455" height="242" rx="14" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="3"/>
  <text x="872" y="48" text-anchor="middle" font-size="21" font-weight="800" fill="#1f6b40">3. After — .pipe(operators)</text>

  <rect x="668" y="68" width="409" height="76" rx="10" fill="#fff" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="688" y="98" font-size="18" font-weight="800" fill="#1f6b40">Success stream (next)</text>
  <text x="688" y="128" font-size="17" fill="#444">tap (log, cache, header) · map ({ data })</text>

  <rect x="668" y="160" width="409" height="76" rx="10" fill="#fdf0ee" stroke="#c0392b" stroke-width="2.5"/>
  <text x="688" y="190" font-size="18" font-weight="800" fill="#a52a1d">Error stream (error)</text>
  <text x="688" y="220" font-size="17" fill="#444">tap({ error }) · catchError (map 408)</text>
</svg>`;

/* SVG 4 — Four interceptors stacked around RoomsController in the experiment. */
const stackSvg = () => `<svg viewBox="0 0 436 372" width="430" height="367" font-family="Arial">
  <rect x="4" y="4" width="428" height="364" rx="14" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <text x="218" y="34" text-anchor="middle" font-size="18" font-weight="800" fill="#245077">1. Global · TimingInterceptor</text>

  <rect x="22" y="48" width="392" height="304" rx="12" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="218" y="78" text-anchor="middle" font-size="18" font-weight="800" fill="#1f6b40">2. Global · BocInterceptor</text>

  <rect x="40" y="92" width="356" height="244" rx="12" fill="#fff7ef" stroke="#e08a1e" stroke-width="2.5"/>
  <text x="218" y="122" text-anchor="middle" font-size="18" font-weight="800" fill="#b85a2b">3. Controller · TimeoutInterceptor</text>

  <rect x="58" y="138" width="320" height="182" rx="10" fill="#fff" stroke="#b85a2b" stroke-width="2" stroke-dasharray="6 4"/>
  <text x="218" y="166" text-anchor="middle" font-size="17" font-weight="800" fill="#9a4a12">4. Route · CacheInterceptor</text>
  <text x="218" y="190" text-anchor="middle" font-size="16" fill="#666">(only on /rooms/trong/:ngay)</text>

  <rect x="78" y="206" width="280" height="98" rx="10" fill="#245077"/>
  <text x="218" y="236" text-anchor="middle" font-size="19" font-weight="800" fill="#fff">RoomsController</text>
  <text x="218" y="264" text-anchor="middle" font-size="16" fill="#dbe7f3" font-family="Menlo,monospace">/rooms/:id · /rooms/cham</text>
  <text x="218" y="288" text-anchor="middle" font-size="16" fill="#dbe7f3" font-family="Menlo,monospace">/rooms/trong/:ngay</text>
</svg>`;

/* SVG 5 — map() transforms success values, while errors bypass map(). */
const mapForkSvg = () => `<svg viewBox="0 0 1110 218" width="1110" height="218" font-family="Arial">
  <defs>
    <marker id="m-map-g" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto">
      <path d="M0,0 L10,5 L0,10 z" fill="#2f7d4f"/>
    </marker>
    <marker id="m-map-r" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto">
      <path d="M0,0 L10,5 L0,10 z" fill="#c0392b"/>
    </marker>
  </defs>

  <rect x="10" y="64" width="204" height="90" rx="12" fill="#fff7ef" stroke="#e08a1e" stroke-width="3"/>
  <text x="112" y="102" text-anchor="middle" font-size="19" font-weight="800" fill="#b85a2b" font-family="Menlo,monospace">next.handle()</text>
  <text x="112" y="132" text-anchor="middle" font-size="17" fill="#555">Pipes + Handler</text>

  <path d="M216,90 L316,54" fill="none" stroke="#2f7d4f" stroke-width="3.5" marker-end="url(#m-map-g)"/>
  <text x="260" y="54" text-anchor="middle" font-size="16" font-weight="700" fill="#1f6b40">{ id: 1 }</text>

  <rect x="324" y="14" width="286" height="78" rx="12" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="3"/>
  <text x="467" y="46" text-anchor="middle" font-size="18" font-weight="800" fill="#1f6b40" font-family="Menlo,monospace">map(data =&gt; ({ data }))</text>
  <text x="467" y="74" text-anchor="middle" font-size="16" fill="#444">runs on successful values</text>

  <line x1="612" y1="53" x2="676" y2="53" stroke="#2f7d4f" stroke-width="3.5" marker-end="url(#m-map-g)"/>

  <rect x="684" y="14" width="416" height="78" rx="12" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="892" y="44" text-anchor="middle" font-size="16" font-weight="700" fill="#1f6b40">GET /rooms/1 → 200 (wrapped)</text>
  <text x="892" y="74" text-anchor="middle" font-size="18" font-weight="800" fill="#262626" font-family="Menlo,monospace">{"data":{"id":1}}</text>

  <path d="M216,128 L324,164 L676,164" fill="none" stroke="#c0392b" stroke-width="3.5" stroke-dasharray="8 5" marker-end="url(#m-map-r)"/>
  <text x="490" y="150" text-anchor="middle" font-size="17" font-weight="800" fill="#c0392b">BadRequestException bypasses map()!</text>

  <rect x="684" y="124" width="416" height="78" rx="12" fill="#fdf0ee" stroke="#c0392b" stroke-width="2.5"/>
  <text x="892" y="154" text-anchor="middle" font-size="16" font-weight="700" fill="#a52a1d">GET /rooms/abc → 400 (NOT wrapped)</text>
  <text x="892" y="184" text-anchor="middle" font-size="17" font-weight="700" fill="#262626" font-family="Menlo,monospace">{"message":"…","statusCode":400}</text>
</svg>`;

/* SVG 6 — Timeout race timeline: client gets 408 at 200 ms, handler still finishes at 500 ms. */
const timeoutSvg = () => `<svg viewBox="0 0 1110 242" width="1110" height="242" font-family="Arial">
  <line x1="185" y1="30" x2="1050" y2="30" stroke="#bfbfbf" stroke-width="2.5"/>
  <text x="190" y="22" text-anchor="middle" font-size="17" font-weight="800" fill="#404040">0 ms</text>
  <text x="530" y="22" text-anchor="middle" font-size="17" font-weight="800" fill="#b85a2b">200 ms (timeout)</text>
  <text x="1005" y="22" text-anchor="middle" font-size="17" font-weight="800" fill="#c0392b">500 ms</text>

  <line x1="530" y1="30" x2="530" y2="205" stroke="#e08a1e" stroke-width="3" stroke-dasharray="7 5"/>

  <text x="168" y="82" text-anchor="end" font-size="19" font-weight="800" fill="#245077">Client / HTTP</text>
  <rect x="190" y="54" width="340" height="44" rx="8" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <text x="360" y="82" text-anchor="middle" font-size="17" font-weight="700" fill="#245077">waiting for /rooms/cham…</text>

  <rect x="544" y="54" width="330" height="44" rx="8" fill="#fdf0ee" stroke="#c0392b" stroke-width="2.5"/>
  <text x="709" y="82" text-anchor="middle" font-size="17" font-weight="800" fill="#b0281a">← 408 Request Timeout (202 ms)</text>

  <text x="168" y="164" text-anchor="end" font-size="19" font-weight="800" fill="#b0281a">Handler / DB</text>
  <rect x="190" y="136" width="340" height="44" rx="8" fill="#fff7ef" stroke="#e08a1e" stroke-width="2.5"/>
  <text x="360" y="164" text-anchor="middle" font-size="17" font-weight="700" fill="#b85a2b">cham() working…</text>

  <rect x="530" y="136" width="475" height="44" rx="8" fill="#c0392b"/>
  <text x="767" y="164" text-anchor="middle" font-size="17" font-weight="800" fill="#fff">STILL running! DB write still commits at 500 ms</text>

  <circle cx="1005" cy="158" r="10" fill="#fff" stroke="#c0392b" stroke-width="4"/>

  <text x="555" y="228" text-anchor="middle" font-size="18" font-weight="700" fill="#404040">RxJS timeout() stops waiting on the Observable — it cannot abort an already-running Promise or DB query.</text>
</svg>`;

/* SVG 7 — CacheInterceptor decision flow: hit short-circuits, miss populates cache via tap(). */
const cacheFlowSvg = () => `<svg viewBox="0 0 1110 228" width="1110" height="228" font-family="Arial">
  <defs>
    <marker id="m-cac-b" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto">
      <path d="M0,0 L10,5 L0,10 z" fill="#336791"/>
    </marker>
    <marker id="m-cac-g" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto">
      <path d="M0,0 L10,5 L0,10 z" fill="#2f7d4f"/>
    </marker>
  </defs>

  <rect x="8" y="74" width="176" height="80" rx="12" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <text x="96" y="108" text-anchor="middle" font-size="19" font-weight="800" fill="#245077">GET request</text>
  <text x="96" y="136" text-anchor="middle" font-size="16" fill="#555" font-family="Menlo,monospace">originalUrl</text>

  <line x1="186" y1="114" x2="226" y2="114" stroke="#336791" stroke-width="3" marker-end="url(#m-cac-b)"/>

  <rect x="232" y="68" width="222" height="92" rx="14" fill="#fff7ef" stroke="#e08a1e" stroke-width="3"/>
  <text x="343" y="106" text-anchor="middle" font-size="19" font-weight="800" fill="#b85a2b">In Map &amp;</text>
  <text x="343" y="136" text-anchor="middle" font-size="18" font-weight="700" fill="#b85a2b">het &gt; Date.now()?</text>

  <path d="M456,92 L528,52" fill="none" stroke="#2f7d4f" stroke-width="3.5" marker-end="url(#m-cac-g)"/>
  <text x="476" y="52" text-anchor="middle" font-size="17" font-weight="800" fill="#1f6b40">HIT</text>

  <rect x="536" y="14" width="216" height="76" rx="12" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="3"/>
  <text x="644" y="48" text-anchor="middle" font-size="19" font-weight="800" fill="#1f6b40" font-family="Menlo,monospace">return of(o.v)</text>
  <text x="644" y="74" text-anchor="middle" font-size="16" fill="#444">no next.handle()</text>

  <line x1="754" y1="52" x2="804" y2="52" stroke="#2f7d4f" stroke-width="3.5" marker-end="url(#m-cac-g)"/>

  <rect x="812" y="14" width="290" height="76" rx="12" fill="#2f7d4f"/>
  <text x="957" y="48" text-anchor="middle" font-size="19" font-weight="800" fill="#fff">0 ms · handler skipped</text>
  <text x="957" y="74" text-anchor="middle" font-size="16" fill="#d9f2e3">lanGoiHandler stays 1</text>

  <path d="M456,136 L528,176" fill="none" stroke="#336791" stroke-width="3.5" marker-end="url(#m-cac-b)"/>
  <text x="472" y="186" text-anchor="middle" font-size="17" font-weight="800" fill="#245077">MISS</text>

  <rect x="536" y="138" width="232" height="76" rx="12" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <text x="652" y="170" text-anchor="middle" font-size="18" font-weight="800" fill="#245077" font-family="Menlo,monospace">next.handle()</text>
  <text x="652" y="196" text-anchor="middle" font-size="16" fill="#444">handler runs (81 ms)</text>

  <line x1="770" y1="176" x2="804" y2="176" stroke="#336791" stroke-width="3.5" marker-end="url(#m-cac-b)"/>

  <rect x="812" y="138" width="290" height="76" rx="12" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <text x="957" y="170" text-anchor="middle" font-size="18" font-weight="800" fill="#245077">tap() → Map.set()</text>
  <text x="957" y="196" text-anchor="middle" font-size="16" fill="#444">stores value with 5 s TTL</text>
</svg>`;

const icServer = iconSvg('<rect x="3" y="4" width="18" height="6" rx="2"/><rect x="3" y="14" width="18" height="6" rx="2"/><circle cx="7" cy="7" r="1"/><circle cx="7" cy="17" r="1"/>', '#c0392b', 40);
const icAlert = iconSvg('<path d="M12 9v4"/><path d="M12 17h.01"/><path d="M10.3 3.9L1.8 18a2 2 0 0 0 1.7 3h17a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0z"/>', '#b85a2b', 40);
const icDb = iconSvg('<ellipse cx="12" cy="5" rx="8" ry="3"/><path d="M4 5v14c0 1.7 3.6 3 8 3s8-1.3 8-3V5"/><path d="M4 12c0 1.7 3.6 3 8 3s8-1.3 8-3"/>', '#2f7d4f', 40);

export const slides = lamDeck({ chuong: 'Chapter 3 — The request pipeline', bai: '3.5' }, [
  { cover: true, t: 'Interceptors: wrap the handler,<br>before and after', sub: 'Just enough RxJS, timing, response mapping,<br>timeouts and caching in NestJS.' },

  { t: 'What you will get from this lesson', body: `
${flow([
  { t: 'Before handler', s: 'timer · cache', mau: '#336791' },
  { t: 'Pipes + Handler', s: 'next.handle()', mau: '#e08a1e' },
  { t: 'After (RxJS)', s: 'tap · map · catch', mau: '#2f7d4f' },
  { t: 'HTTP Response', s: 'wrapped or 408', mau: '#b85a2b' },
], { h: 112, fs: 21 })}
<ul style="font-size:23px">
<li>How an <b>interceptor</b> wraps pipes and the handler — before and after</li>
<li>The <b>five RxJS operators</b> you need: ${c('tap')}, ${c('map')}, ${c('catchError')}, ${c('timeout')}, ${c('of')}</li>
<li>Four live interceptors on ${c('RoomsController')}: <b>timing</b>, <b>envelope</b>, <b>timeout</b>, and <b>cache</b></li>
<li>Two production traps: <b>timeouts don’t cancel work</b> and <b>URL-only caching leaks</b></li>
<li><b>Interceptor vs Middleware</b> — and an exercise setting ${c('Server-Timing')} headers</li>
</ul>
${box('Good news for controllers', 'You never have to return RxJS Observables from controllers — Nest automatically wraps plain values and ' + c('Promise') + 's into an Observable.', 'lam')}` },

  { t: 'Everyday analogy: the delivery app', body: `
${deliveryApp()}
${two(
  box('Before the restaurant sees it', 'The app receives your order first — it can start a stopwatch or serve a ready drink from stock without bothering the kitchen.', 'lam'),
  box('After the dish leaves the kitchen', 'The app receives the meal before you do — it can pack it in a branded bag, log the cooking time, or refund if it takes too long.', 'xanh'),
)}` },

  { t: 'Where interceptors sit in the request pipeline', body: `
${pipelineSvg()}
${two(
  box('What next.handle() wraps', 'Both <b>pipes</b> and the <b>handler</b> run inside ' + c('next.handle()') + ' — so a validation pipe error enters the interceptor’s error stream.', 'lam'),
  box('What stays outside', '<b>Middleware</b> and <b>guards</b> run first. A 404 or guard-rejected 401/403 request never enters an interceptor.', ''),
)}
<p style="font-size:21px;margin:0">Every interceptor implements <b>${c('NestInterceptor')}</b>: ${c('intercept(ctx: ExecutionContext, next: CallHandler)')} returns an RxJS ${c('Observable')}.</p>` },

  { t: 'RxJS, just enough: Observables are lazy', body: `
${runTs(`const handler = new Observable<number>((sub) => {
  console.log('  [handler] bắt đầu chạy'); sub.next(42); sub.complete();
});
console.log('1) đã tạo Observable — chưa có dòng [handler] nào');
const kq = handler.pipe(
  tap((v) => console.log('  [tap] nhìn thấy', v, '— không đổi giá trị')),
  map((v) => ({ data: v })),
);
console.log('2) đã pipe — vẫn chưa chạy');
console.log('3) subscribe →', JSON.stringify(await firstValueFrom(kq)));`,
`1) đã tạo Observable — chưa có dòng [handler] nào
2) đã pipe — vẫn chưa chạy
  [handler] bắt đầu chạy
  [tap] nhìn thấy 42 — không đổi giá trị
3) subscribe → {"data":42}`, { hl: [1, 5, 10], hlOut: [1, 2, 5], title: 'node · RxJS standalone (no Nest needed)' })}
${box('An Observable is a recipe', 'Lines 1–2 print <b>before</b> the handler runs; Nest subscribes after interceptors build the ' + c('pipe') + '.', 'xanh')}` },

  { t: 'The five RxJS operators you need', body: `
${runTs(`const loi = throwError(() => new Error('DB sập'));
const r4 = await firstValueFrom(loi.pipe(catchError((e) => of({ loi: e.message }))));
console.log('4) catchError →', JSON.stringify(r4));
try { await firstValueFrom(of('chậm').pipe(delay(300), timeout(100))); }
catch (e: any) { console.log('5) timeout(100) với nguồn chậm 300 ms →', e.name); }`,
`4) catchError → {"loi":"DB sập"}
5) timeout(100) với nguồn chậm 300 ms → TimeoutError`, { hlOut: [1, 2], title: 'node · RxJS error & timeout demo' })}
${bang(['Operator', 'What it does', 'Interceptor job'], [
  [c('tap(fn)'), 'Looks at value or error without changing it', 'Timing logs, headers, saving to cache'],
  [c('map(fn)'), 'Transforms every successful emitted value', 'Response envelope ' + c('{ data }')],
  [c('catchError(fn)'), 'Replaces an error with a value or new error', 'Turn ' + c('TimeoutError') + ' into HTTP 408'],
  [c('timeout(ms)'), 'Fails with ' + c('TimeoutError') + ' if too slow', 'Cap response wait time'],
  [c('of(value)'), 'Emits a value immediately as an Observable', 'Return cached response, skip handler'],
], { crit: true, co: 18 })}` },

  { t: 'Anatomy of a NestJS Interceptor', body: `
${anatomySvg()}
${two(
  box('Route or controller scope', c('@UseInterceptors(TimeoutInterceptor)') + ' attaches an interceptor to one route method or an entire controller.', 'lam'),
  box('Global scope with DI', c('{ provide: APP_INTERCEPTOR, useClass: TimingInterceptor }') + ' registers globally inside a module so Nest injects its dependencies.', 'xanh'),
)}` },

  { t: 'Experiment: four interceptors on RoomsController', body: `
${two(
  cot(
    ts(`@Controller('rooms')
@UseInterceptors(TimeoutInterceptor)
class RoomsController {
  @Get('cham') async cham() { await ngu(500); … }
  @Get('trong/:ngay') @UseInterceptors(CacheInterceptor)
  async trong(@Param('ngay') ngay: string) { … }
  @Get(':id') one(@Param('id', ParseIntPipe) id: number) {
    return { id };
  }
}`, { sm: true, hl: [2, 5] }),
    ts(`@Module({ controllers: [RoomsController], providers: [
  { provide: APP_INTERCEPTOR, useClass: TimingInterceptor },
  { provide: APP_INTERCEPTOR, useClass: BocInterceptor },
] }) class AppModule {}`, { sm: true, hl: [2, 3] }),
  ),
  stackSvg(),
  'r64',
)}
<p style="font-size:20px;margin:0">We fire <b>5 real requests</b> at ${c('127.0.0.1:3000')}: ${c('/rooms/1')}, ${c('/rooms/abc')}, ${c('/rooms/cham')}, and ${c('/rooms/trong/2026-11-25')} twice.</p>` },

  { t: 'Interceptor #1: timing with tap & ExecutionContext', body: `
${runTs(`@Injectable() class TimingInterceptor implements NestInterceptor {
  private log = new Logger('Time');
  intercept(ctx: ExecutionContext, next: CallHandler) {
    const t0 = performance.now(), ten = \`\${ctx.getClass().name}.\${ctx.getHandler().name}\`;
    return next.handle().pipe(tap({
      next: () => this.log.log(\`\${ten} ok \${(performance.now() - t0).toFixed(0)} ms\`),
      error: (e) =>
        this.log.warn(\`\${ten} lỗi \${e.constructor.name} \${(performance.now() - t0).toFixed(0)} ms\`),
    }));
  } }`,
`[Nest] LOG [Time] RoomsController.one ok 1 ms
GET /rooms/1 → 200 {"data":{"id":1}}
[Nest] WARN [Time] RoomsController.one lỗi BadRequestException 0 ms
GET /rooms/abc → 400 {"message":"Validation failed (numeric string is expected)",…}`, { hl: [4, 6, 8], hlOut: [1, 3] })}
${two(
  box('Knows the handler', 'Logs ' + c('RoomsController.one') + ' (class + method). Middleware cannot know this.', 'lam'),
  box('Pipes run inside next.handle()', c('ParseIntPipe') + ' threw on ' + c('/rooms/abc') + ', and ' + c('TimingInterceptor') + ' still saw and timed the error.', 'xanh'),
)}` },

  { t: 'Interceptor #2: response envelope with map', body: `
${ts(`@Injectable()
class BocInterceptor implements NestInterceptor {
  intercept(_c: ExecutionContext, next: CallHandler) {
    return next.handle().pipe(map((data) => ({ data })));
  }
}`, { sm: true, hl: [4] })}
${mapForkSvg()}
${box('💼 On the job: lock the envelope early', 'Clients often ask for ' + c('{ data, meta, errors }') + '. Build it in <b>one interceptor</b>, not every handler — and lock it early, because changing it later breaks installed mobile apps.', 'lam')}` },

  { t: 'Interceptor #3: timeouts with timeout & catchError', body: `
${runTs(`@Injectable()
class TimeoutInterceptor implements NestInterceptor {
  intercept(_c: ExecutionContext, next: CallHandler) {
    return next.handle().pipe(timeout(200), catchError((e) =>
      e instanceof TimeoutError
        ? throwError(() => new RequestTimeoutException('Quá 200 ms'))
        : throwError(() => e)));
  }
}
// @Get('cham') async cham() { await ngu(500); console.log('  [cham] handler VẪN chạy xong…'); … }`,
`[Nest] WARN [Time] RoomsController.cham lỗi RequestTimeoutException 202 ms
GET /rooms/cham → 408 {"message":"Quá 200 ms","error":"Request Timeout","statusCode":408}
  [cham] handler VẪN chạy xong sau 500 ms — timeout không huỷ được việc đang làm`, { hl: [4, 6], hlOut: [2, 3] })}
${box('Look at the highlighted last line!', 'After 200 ms the client got <b>408 Request Timeout</b> — yet 300 ms later the handler STILL printed <i>"handler VẪN chạy xong sau 500 ms"</i>.', 'do2')}` },

  { t: 'Trap: a timeout ends the wait, NOT the work', body: `
${timeoutSvg()}
${vsd(
  `<p style="font-size:20px;margin:0"><b>Relying on RxJS ${c('timeout(200)')} alone</b></p>
   <p style="font-size:19px;margin:8px 0 0">The client receives <b>408</b> and may retry, while the slow handler’s <b>database write still finishes</b> in the background — risking duplicate writes.</p>`,
  `<p style="font-size:20px;margin:0"><b>Propagate real cancellation</b></p>
   <p style="font-size:19px;margin:8px 0 0">Pass an ${c('AbortSignal')} down to your HTTP client (${c('fetch(url, { signal })')}) or set a database query timeout so the actual work stops.</p>`,
)}` },

  { t: 'Interceptor #4: caching by skipping next.handle()', body: `
${runTs(`@Injectable()
class CacheInterceptor implements NestInterceptor {
  private kho = new Map<string, { het: number; v: unknown }>();
  intercept(ctx: ExecutionContext, next: CallHandler) {
    const k = ctx.switchToHttp().getRequest().originalUrl;
    const o = this.kho.get(k);
    if (o && o.het > Date.now()) return of(o.v);          // skips next.handle()!
    return next.handle().pipe(tap((v) => this.kho.set(k, { het: Date.now() + 5000, v })));
  }
}`,
`[Nest] LOG [Time] RoomsController.trong ok 81 ms
GET /rooms/trong/2026-11-25 → 200 {"data":{"ngay":"2026-11-25","phongTrong":["401","402"],"lanGoiHandler":1}}
[Nest] LOG [Time] RoomsController.trong ok 0 ms
GET /rooms/trong/2026-11-25 → 200 {"data":{"ngay":"2026-11-25","phongTrong":["401","402"],"lanGoiHandler":1}}`, { hl: [7, 8], hlOut: [1, 3] })}
${box('Short-circuiting the pipeline', '1st call ran the handler (<b>81 ms</b>, ' + c('lanGoiHandler: 1') + '). 2nd call returned ' + c('of(o.v)') + ' without calling ' + c('next.handle()') + ' — <b>0 ms</b>, handler never ran.', 'xanh')}` },

  { t: 'How cache hit vs miss flows — and why Map is a demo', body: `
${cacheFlowSvg()}
${icards([
  [icServer, 'Multi-instance drift', 'Two instances behind a load balancer keep two separate in-process <b>Map</b>s — clients see inconsistent results.'],
  [icAlert, 'No eviction policy', 'Nothing removes expired keys from the <b>Map</b>, so memory grows over time until the process runs out of RAM.'],
  [icDb, 'Use a real cache', 'In production use <b>Redis</b> (shared across instances, API Design 9.2) or ' + c('@nestjs/cache-manager') + '.'],
], 3, { fs: 18 })}` },

  { t: 'Security trap: never cache per-user data by URL only', body: `
${box('🚨 Real incident — the Steam caching leak (Lesson 2.4)', 'Caching personalized account pages under a <b>URL-only key</b> caused users to see another person’s private account details. Putting a URL-keyed ' + c('CacheInterceptor') + ' on an authenticated route recreates that exact bug.', 'do2')}
${vsd(
  `<p style="font-size:20px;margin:0"><b>URL-only key on a private route</b></p>
   <p style="font-size:19px;margin:8px 0 0">User A calls ${c('GET /me/bookings')} → cached under key ${c("'/me/bookings'")}.<br>User B calls the same URL 2 s later → <span class="do">gets User A’s private data!</span></p>`,
  `<p style="font-size:20px;margin:0"><b>Public-only or user-scoped keys</b></p>
   <p style="font-size:19px;margin:8px 0 0">Cache only <b>public, shared routes</b> by URL (e.g. ${c('/rooms/trong/:ngay')}). For user data, include user/tenant ID in the key — or skip shared caching.</p>`,
)}
${box('Hacker angle', 'Attackers probe endpoints like ' + c('/me') + ' or ' + c('/orders') + ' under load to check whether a naive shared cache leaks another user’s response.', 'lam')}` },

  { t: 'Interceptor or Middleware?', body: `
${bang(['Criterion', 'Middleware', 'Interceptor'], [
  ['Knows handler (class, method, metadata)', 'No', '<b>Yes</b> (' + c('ExecutionContext') + ')'],
  ['Runs for 404 / guard-rejected requests', '<b>Yes</b>', 'No — only when handler is about to run'],
  ['Sees the returned value', 'No (raw bytes only)', '<b>Yes</b>, and can transform it'],
  ['Works for WebSocket / microservices', 'No (HTTP only)', '<b>Yes</b>'],
], { crit: true, co: 21 })}
${two(
  box('Pick Middleware for…', 'An <b>access log of every HTTP request</b>, CORS, compression, or raw request parsing — including 404s and guard-rejected requests.', 'lam'),
  box('Pick an Interceptor for…', '<b>"How long did ' + c('BookingsController.create') + ' take?"</b>, response envelopes, timeouts, caching, or error mapping.', 'xanh'),
)}
${box('Rule of thumb — combine both in real apps', 'Keep HTTP-level concerns (access logs, CORS, compression) in <b>middleware</b>, and handler-aware logic (timing, envelopes, timeouts, caching) in <b>interceptors</b>.', '')}` },

  { t: 'Exercise (10 min): Server-Timing header interceptor', body: `
<p style="margin:0">Add a <b>global interceptor</b> that sets the ${c('Server-Timing')} HTTP response header with the handler’s duration, so it appears in <b>Chrome DevTools’ Timing tab</b>.</p>
${steps([
  'Create ' + c('@Injectable() class ServerTiming implements NestInterceptor'),
  'Capture ' + c('const t0 = performance.now()') + ' before calling ' + c('next.handle()'),
  'Inside ' + c('.pipe(tap(...))') + ', call ' + c("res.setHeader('server-timing', `app;dur=${ms}`)") + ' via ' + c('ctx.switchToHttp().getResponse()'),
  'Register globally in ' + c('AppModule') + ' with ' + c('{ provide: APP_INTERCEPTOR, useClass: ServerTiming }'),
])}
${two(
  box('Expected output (40 ms handler)', c('GET /rooms → 200 server-timing: app;dur=40.7'), 'lam'),
  box('Think before peeking', 'Why does ' + c('setHeader') + ' succeed inside ' + c('tap()') + ', whereas setting it in ' + c('finalize()') + ' crashes?', ''),
)}` },

  { t: 'Exercise solution & the headers-sent timing rule', body: `
${runTs(`@Injectable()
class ServerTiming implements NestInterceptor {
  intercept(ctx: ExecutionContext, next: CallHandler) {
    const t0 = performance.now();
    return next.handle().pipe(tap(() =>
      ctx.switchToHttp().getResponse()
        .setHeader('server-timing', \`app;dur=\${(performance.now() - t0).toFixed(1)}\`)));
  }
}
// @Module({ controllers: [C], providers: [{ provide: APP_INTERCEPTOR, useClass: ServerTiming }] })`,
`GET /rooms → 200 server-timing: app;dur=40.7`, { hl: [5, 6, 7], hlOut: [1] })}
${vsd(
  `<p style="font-size:20px;margin:0"><b>Setting headers in ${c('finalize()')} / after send</b></p>
   <p style="font-size:19px;margin:8px 0 0">Nest has already flushed the HTTP response → crashes with <span class="do">${c('ERR_HTTP_HEADERS_SENT')}</span> (Lesson 3.2).</p>`,
  `<p style="font-size:20px;margin:0"><b>Setting headers in ${c('tap()')}</b></p>
   <p style="font-size:19px;margin:8px 0 0">${c('tap')} runs as soon as the handler’s value arrives, <b>before</b> Nest serializes and sends the response — still in time!</p>`,
)}` },

  { t: 'Key terms at a glance', giua: true, body: `
${bang(['Term', 'Meaning'], [
  [c('NestInterceptor'), c('intercept(ctx, next)') + ' returns an Observable — usually ' + c('next.handle().pipe(…)')],
  [c('CallHandler'), c('next.handle()') + ': the Observable of the rest of the pipeline (pipes + handler)'],
  [c('ExecutionContext'), 'Exposes controller class, handler method, and HTTP request / response'],
  [c('tap / map'), 'Observe without changing / transform the emitted value'],
  [c('catchError / timeout'), 'Replace an error / fail with ' + c('TimeoutError') + ' when no value arrives in time'],
  [c('of(value)'), 'Emit a value immediately as an Observable — skips ' + c('next.handle()') + ' for cache hits'],
  [c('APP_INTERCEPTOR'), 'DI token to register a global interceptor across the whole app'],
], { crit: true, co: 21 })}
${box('One-sentence mental model', 'Code <b>before</b> ' + c('next.handle()') + ' runs on the way in; RxJS operators inside ' + c('.pipe()') + ' run on the way out.', 'xanh')}` },

  { t: 'Check yourself', to: true, giua: true, body: `
<ol>
<li>Why did ${c('TimingInterceptor')} log ${c('/rooms/abc')}’s pipe error while ${c('BocInterceptor')} did <b>not</b> wrap it?</li>
<li>A 500 ms DB write runs behind a 200 ms ${c('TimeoutInterceptor')}. What happens to the client and the write?</li>
<li>How does ${c('CacheInterceptor')} skip the handler, and why is a URL-keyed ${c('Map')} unsafe for user routes?</li>
</ol>
${box('Answers', '1) Pipes run inside ' + c('next.handle()') + ', so errors hit ' + c('tap({ error })') + '; ' + c('map') + ' only runs on success. 2) Client gets <b>408</b> at ~200 ms, yet the DB write still finishes (pass ' + c('AbortSignal') + '). 3) Returning ' + c('of(v)') + ' skips ' + c('next.handle()') + '; a local ' + c('Map') + ' drifts, never evicts, and leaks per-user data.', 'xanh')}` },

  { t: 'Summary', giua: true, body: `
<ul style="font-size:26px;gap:12px">
<li>Interceptors wrap <b>pipes + handler</b>: run code before, transform the stream after</li>
<li>Five RxJS operators cover nearly every case: ${c('tap')}, ${c('map')}, ${c('catchError')}, ${c('timeout')}, ${c('of')}</li>
<li><b>A timeout ends the wait, not the work</b> — pass ${c('AbortSignal')} to cancel work</li>
<li>Returning ${c('of(x)')} without ${c('next.handle()')} <b>skips the handler</b> — how caching works</li>
<li><b>Middleware</b> for every HTTP request; <b>interceptors</b> when you need the handler</li>
</ul>
${two(
  box('Next lesson', '<b>3.6 — Execution order of the request pipeline</b>: middleware, guards, interceptors, pipes and filters running together.', 'xanh'),
  box('Go deeper', '<b>API Design 9.2</b> (Redis server caching) · <b>Node.js 15.1</b> (Three pillars of observability) · NestJS Interceptors &amp; RxJS docs.', 'lam'),
)}` },
]);
