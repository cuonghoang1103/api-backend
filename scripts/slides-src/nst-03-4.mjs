/**
 * nst-03-4 — NestJS · Chapter 3 · Lesson 3.4 "Guards: CanActivate, ExecutionContext, Reflector & custom metadata decorators"
 * Source: ngu-canh/bai-web.html (Chapter 3 · Lesson 3.4). All code & terminal outputs come directly from the real lesson run.
 */
import { lamDeck, ts, term, runTs, bang, two, box, steps, cards, icards, iconSvg, vsd } from './_nst-chung.mjs';

export const deck = {
  key: 'nst-03-4',
  code: 'NEST 3.4',
  title: 'Guards: CanActivate, ExecutionContext & Reflector',
  sub: 'Declarative authorization, custom metadata decorators & APP_GUARD',
};

/* SVG #1 (Slide 3): Everyday analogy — Building gate guard (Middleware) vs Floor receptionist (Guard). */
const analogySvg = () => `<svg viewBox="0 0 1110 310" width="1110" height="310" font-family="Arial">
  <defs>
    <marker id="ar1" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto">
      <path d="M0,0 L10,5 L0,10 z" fill="#b85a2b"/>
    </marker>
    <marker id="arG" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto">
      <path d="M0,0 L10,5 L0,10 z" fill="#2f7d4f"/>
    </marker>
    <marker id="arR" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto">
      <path d="M0,0 L10,5 L0,10 z" fill="#c0392b"/>
    </marker>
  </defs>
  <!-- Visitor -->
  <rect x="8" y="52" width="178" height="190" rx="14" fill="#f8f9fa" stroke="#666" stroke-width="2.5"/>
  <circle cx="97" cy="100" r="19" fill="none" stroke="#404040" stroke-width="3"/>
  <path d="M64,150 C64,126 130,126 130,150" fill="none" stroke="#404040" stroke-width="3" stroke-linecap="round"/>
  <text x="97" y="186" text-anchor="middle" font-size="21" font-weight="800" fill="#262626">Visitor</text>
  <text x="97" y="214" text-anchor="middle" font-size="16" fill="#555">same person,</text>
  <text x="97" y="234" text-anchor="middle" font-size="16" fill="#555">same badge</text>

  <!-- Arrow 1 -->
  <line x1="188" y1="147" x2="254" y2="147" stroke="#b85a2b" stroke-width="3" marker-end="url(#ar1)"/>
  <text x="221" y="135" text-anchor="middle" font-size="16" font-weight="700" fill="#b85a2b">enters</text>

  <!-- Gate guard (Middleware) -->
  <rect x="260" y="42" width="248" height="210" rx="14" fill="#eef4fa" stroke="#336791" stroke-width="3"/>
  <text x="384" y="82" text-anchor="middle" font-size="22" font-weight="800" fill="#245077">Gate Guard</text>
  <text x="384" y="110" text-anchor="middle" font-size="17" font-weight="700" fill="#336791">= Middleware</text>
  <line x1="286" y1="126" x2="482" y2="126" stroke="#c9dbec" stroke-width="1.5"/>
  <text x="384" y="158" text-anchor="middle" font-size="17" fill="#333">Lets you into the</text>
  <text x="384" y="182" text-anchor="middle" font-size="17" fill="#333">building lobby only</text>
  <text x="384" y="218" text-anchor="middle" font-size="16" font-weight="700" fill="#a52a1d">Does NOT know the room</text>

  <!-- Arrow 2 -->
  <line x1="510" y1="147" x2="578" y2="147" stroke="#b85a2b" stroke-width="3" marker-end="url(#ar1)"/>
  <text x="544" y="135" text-anchor="middle" font-size="16" font-weight="700" fill="#b85a2b">floor 4</text>

  <!-- Floor receptionist (Guard) -->
  <rect x="584" y="18" width="286" height="252" rx="14" fill="#fff7ef" stroke="#e08a1e" stroke-width="3.5"/>
  <text x="727" y="54" text-anchor="middle" font-size="22" font-weight="800" fill="#b85a2b">Floor Receptionist</text>
  <text x="727" y="80" text-anchor="middle" font-size="17" font-weight="700" fill="#e08a1e">= NestJS Guard</text>
  <rect x="606" y="96" width="242" height="156" rx="10" fill="#fff" stroke="#e3c9ae" stroke-width="2"/>
  <text x="727" y="124" text-anchor="middle" font-size="16" font-weight="800" fill="#9a4a12">MEETING LIST</text>
  <text x="727" y="152" text-anchor="middle" font-size="18" font-weight="700" fill="#262626">Room 401 · 9:00</text>
  <text x="727" y="182" text-anchor="middle" font-size="16" fill="#555">Checks your name against</text>
  <text x="727" y="204" text-anchor="middle" font-size="16" fill="#555">the exact room requested</text>
  <text x="727" y="234" text-anchor="middle" font-size="16" font-weight="700" fill="#245077">Knows class + handler</text>

  <!-- Branch arrows to Room 401 / Room 402 -->
  <path d="M870,112 L930,80" stroke="#2f7d4f" stroke-width="3" marker-end="url(#arG)"/>
  <path d="M870,182 L930,214" stroke="#c0392b" stroke-width="3" marker-end="url(#arR)"/>

  <!-- Room 401: OK -->
  <rect x="936" y="26" width="166" height="104" rx="12" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="1019" y="58" text-anchor="middle" font-size="19" font-weight="800" fill="#1f6b40">Room 401</text>
  <text x="1019" y="84" text-anchor="middle" font-size="16" fill="#1f6b40">✓ name listed</text>
  <text x="1019" y="112" text-anchor="middle" font-size="16" font-weight="700" fill="#1f6b40" font-family="Menlo,monospace">200 OK</text>

  <!-- Room 402: Forbidden -->
  <rect x="936" y="160" width="166" height="104" rx="12" fill="#fdf0ee" stroke="#c0392b" stroke-width="2.5"/>
  <text x="1019" y="192" text-anchor="middle" font-size="19" font-weight="800" fill="#a52a1d">Room 402</text>
  <text x="1019" y="218" text-anchor="middle" font-size="16" fill="#a52a1d">✗ not on list</text>
  <text x="1019" y="246" text-anchor="middle" font-size="16" font-weight="700" fill="#a52a1d" font-family="Menlo,monospace">403 Forbidden</text>

  <text x="555" y="300" text-anchor="middle" font-size="17" font-weight="700" fill="#404040">Same person, different rooms, different answers — because the guard knows which handler will run.</text>
</svg>`;

/* SVG #2 (Slide 4): Request pipeline showing guard position and short-circuiting. */
const pipelineSvg = () => `<svg viewBox="0 0 1110 286" width="1110" height="286" font-family="Arial">
  <defs>
    <marker id="pA" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto">
      <path d="M0,0 L10,5 L0,10 z" fill="#b85a2b"/>
    </marker>
    <marker id="pG" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto">
      <path d="M0,0 L10,5 L0,10 z" fill="#2f7d4f"/>
    </marker>
    <marker id="pR" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto">
      <path d="M0,0 L10,5 L0,10 z" fill="#c0392b"/>
    </marker>
  </defs>
  <!-- Stage boxes -->
  <rect x="6" y="26" width="118" height="84" rx="12" fill="#f5f5f5" stroke="#666" stroke-width="2.5"/>
  <text x="65" y="62" text-anchor="middle" font-size="20" font-weight="800" fill="#333">Client</text>
  <text x="65" y="88" text-anchor="middle" font-size="16" fill="#555">HTTP req</text>

  <line x1="126" y1="68" x2="158" y2="68" stroke="#b85a2b" stroke-width="3" marker-end="url(#pA)"/>

  <rect x="164" y="26" width="166" height="84" rx="12" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <text x="247" y="62" text-anchor="middle" font-size="20" font-weight="800" fill="#245077">Middleware</text>
  <text x="247" y="88" text-anchor="middle" font-size="16" fill="#555">no handler info</text>

  <line x1="332" y1="68" x2="364" y2="68" stroke="#b85a2b" stroke-width="3" marker-end="url(#pA)"/>

  <rect x="370" y="18" width="176" height="100" rx="14" fill="#fff3c4" stroke="#e08a1e" stroke-width="4"/>
  <text x="458" y="60" text-anchor="middle" font-size="24" font-weight="800" fill="#b85a2b">Guard</text>
  <text x="458" y="88" text-anchor="middle" font-size="16" font-weight="700" fill="#9a4a12" font-family="Menlo,monospace">CanActivate</text>

  <line x1="548" y1="68" x2="594" y2="68" stroke="#2f7d4f" stroke-width="3.5" marker-end="url(#pG)"/>
  <text x="571" y="54" text-anchor="middle" font-size="16" font-weight="800" fill="#1f6b40">true</text>

  <rect x="600" y="26" width="150" height="84" rx="12" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="675" y="62" text-anchor="middle" font-size="20" font-weight="800" fill="#1f6b40">Interceptor</text>
  <text x="675" y="88" text-anchor="middle" font-size="16" fill="#555">before / after</text>

  <line x1="752" y1="68" x2="778" y2="68" stroke="#2f7d4f" stroke-width="3" marker-end="url(#pG)"/>

  <rect x="784" y="26" width="132" height="84" rx="12" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="850" y="62" text-anchor="middle" font-size="20" font-weight="800" fill="#1f6b40">Pipe</text>
  <text x="850" y="88" text-anchor="middle" font-size="16" fill="#555">ParseIntPipe</text>

  <line x1="918" y1="68" x2="944" y2="68" stroke="#2f7d4f" stroke-width="3" marker-end="url(#pG)"/>

  <rect x="950" y="26" width="152" height="84" rx="12" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <text x="1026" y="62" text-anchor="middle" font-size="20" font-weight="800" fill="#245077">Handler</text>
  <text x="1026" y="88" text-anchor="middle" font-size="16" fill="#555">Controller</text>

  <!-- Downward short-circuit branch -->
  <line x1="458" y1="120" x2="458" y2="164" stroke="#c0392b" stroke-width="3.5" marker-end="url(#pR)"/>
  <text x="472" y="148" font-size="16" font-weight="800" fill="#a52a1d">false / throw</text>

  <rect x="210" y="170" width="460" height="106" rx="12" fill="#fdf0ee" stroke="#c0392b" stroke-width="2.5"/>
  <text x="440" y="200" text-anchor="middle" font-size="19" font-weight="800" fill="#a52a1d">Short-circuit: pipe &amp; handler NEVER run</text>
  <text x="440" y="230" text-anchor="middle" font-size="16" fill="#333" font-family="Menlo,monospace">throw UnauthorizedException → 401</text>
  <text x="440" y="256" text-anchor="middle" font-size="16" fill="#333" font-family="Menlo,monospace">return false → 403 Forbidden resource</text>

  <!-- Experiment proof box -->
  <rect x="700" y="170" width="402" height="106" rx="12" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <text x="901" y="200" text-anchor="middle" font-size="18" font-weight="800" fill="#245077">Observed on GET /rooms/abc</text>
  <text x="901" y="230" text-anchor="middle" font-size="16" font-weight="700" fill="#a52a1d" font-family="Menlo,monospace">no key    → 401 (Guard first)</text>
  <text x="901" y="256" text-anchor="middle" font-size="16" font-weight="700" fill="#245077" font-family="Menlo,monospace">valid key → 400 (Pipe after)</text>
</svg>`;

/* SVG #3 (Slide 5): CanActivate three outcomes. */
const canActivateSvg = () => `<svg viewBox="0 0 1110 218" width="1110" height="218" font-family="Arial">
  <defs>
    <marker id="cG" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#2f7d4f"/></marker>
    <marker id="cO" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#e08a1e"/></marker>
    <marker id="cR" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#c0392b"/></marker>
  </defs>
  <rect x="8" y="54" width="328" height="110" rx="14" fill="#eef4fa" stroke="#336791" stroke-width="3"/>
  <text x="172" y="96" text-anchor="middle" font-size="22" font-weight="800" fill="#245077" font-family="Menlo,monospace">canActivate(ctx)</text>
  <text x="172" y="128" text-anchor="middle" font-size="16" fill="#555">returns boolean, Promise,</text>
  <text x="172" y="148" text-anchor="middle" font-size="16" fill="#555">or Observable&lt;boolean&gt;</text>

  <path d="M338,88 L412,36" stroke="#2f7d4f" stroke-width="3" marker-end="url(#cG)"/>
  <path d="M338,109 L412,109" stroke="#e08a1e" stroke-width="3" marker-end="url(#cO)"/>
  <path d="M338,130 L412,182" stroke="#c0392b" stroke-width="3" marker-end="url(#cR)"/>

  <rect x="420" y="6" width="682" height="58" rx="10" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="440" y="42" font-size="18" font-weight="800" fill="#1f6b40" font-family="Menlo,monospace">return true</text>
  <text x="598" y="42" font-size="18" fill="#262626">Proceed to interceptors, pipes &amp; handler</text>

  <rect x="420" y="80" width="682" height="58" rx="10" fill="#fff7ef" stroke="#e08a1e" stroke-width="2.5"/>
  <text x="440" y="116" font-size="18" font-weight="800" fill="#b85a2b" font-family="Menlo,monospace">return false</text>
  <text x="598" y="116" font-size="18" fill="#262626">Nest replies 403 ("Forbidden resource")</text>

  <rect x="420" y="154" width="682" height="58" rx="10" fill="#fdf0ee" stroke="#c0392b" stroke-width="2.5"/>
  <text x="440" y="190" font-size="18" font-weight="800" fill="#a52a1d" font-family="Menlo,monospace">throw Error</text>
  <text x="598" y="190" font-size="18" fill="#262626">Throw UnauthorizedException → 401 Unauthorized</text>
</svg>`;

/* SVG #4 (Slide 6): ExecutionContext extends ArgumentsHost + multi-transport switching. */
const execContextSvg = () => `<svg viewBox="0 0 1110 318" width="1110" height="318" font-family="Arial">
  <defs>
    <marker id="eB" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#b85a2b"/></marker>
    <marker id="eU" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="8" markerHeight="8" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#336791"/></marker>
  </defs>
  <!-- ArgumentsHost -->
  <rect x="10" y="12" width="414" height="114" rx="12" fill="#eef4fa" stroke="#336791" stroke-width="3"/>
  <text x="217" y="46" text-anchor="middle" font-size="22" font-weight="800" fill="#245077">ArgumentsHost</text>
  <text x="217" y="78" text-anchor="middle" font-size="16" fill="#333" font-family="Menlo,monospace">getType() → 'http' | 'rpc' | 'ws'</text>
  <text x="217" y="106" text-anchor="middle" font-size="16" fill="#555" font-family="Menlo,monospace">switchToHttp() / Rpc() / Ws()</text>

  <!-- Inheritance arrow -->
  <line x1="217" y1="168" x2="217" y2="132" stroke="#336791" stroke-width="3" marker-end="url(#eU)"/>
  <text x="232" y="156" font-size="16" font-weight="700" fill="#336791">extends</text>

  <!-- ExecutionContext -->
  <rect x="10" y="172" width="414" height="134" rx="12" fill="#fff7ef" stroke="#e08a1e" stroke-width="3.5"/>
  <text x="217" y="206" text-anchor="middle" font-size="22" font-weight="800" fill="#b85a2b">ExecutionContext</text>
  <text x="217" y="236" text-anchor="middle" font-size="17" fill="#262626" font-family="Menlo,monospace">getHandler() → log() method</text>
  <text x="217" y="264" text-anchor="middle" font-size="17" fill="#262626" font-family="Menlo,monospace">getClass()   → RoomsController</text>
  <text x="217" y="292" text-anchor="middle" font-size="16" font-weight="700" fill="#b85a2b">Unlocks Reflector metadata lookup</text>

  <!-- Connector from both classes to transport router -->
  <path d="M424,69 L444,69 L444,239 L424,239" fill="none" stroke="#b85a2b" stroke-width="2.5" stroke-linejoin="round"/>
  <line x1="444" y1="158" x2="480" y2="158" stroke="#b85a2b" stroke-width="3" marker-end="url(#eB)"/>
  <rect x="486" y="108" width="174" height="100" rx="14" fill="#fff3c4" stroke="#e08a1e" stroke-width="2.5"/>
  <text x="573" y="142" text-anchor="middle" font-size="18" font-weight="800" fill="#b85a2b" font-family="Menlo,monospace">getType()</text>
  <text x="573" y="170" text-anchor="middle" font-size="16" fill="#555">same guard,</text>
  <text x="573" y="192" text-anchor="middle" font-size="16" fill="#555">3 transports</text>

  <!-- Branch arrows -->
  <path d="M662,140 L728,58" stroke="#b85a2b" stroke-width="3" marker-end="url(#eB)"/>
  <path d="M662,158 L728,158" stroke="#b85a2b" stroke-width="3" marker-end="url(#eB)"/>
  <path d="M662,176 L728,258" stroke="#b85a2b" stroke-width="3" marker-end="url(#eB)"/>

  <!-- 3 Transport cards -->
  <rect x="734" y="12" width="368" height="88" rx="12" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <text x="754" y="38" font-size="18" font-weight="800" fill="#245077">'http' — REST / GraphQL</text>
  <text x="754" y="63" font-size="16" fill="#333" font-family="Menlo,monospace">switchToHttp().getRequest()</text>
  <text x="754" y="86" font-size="16" fill="#555">Read x-api-key, Bearer JWT, cookies</text>

  <rect x="734" y="114" width="368" height="88" rx="12" fill="#fff7ef" stroke="#e08a1e" stroke-width="2.5"/>
  <text x="754" y="140" font-size="18" font-weight="800" fill="#b85a2b">'rpc' — Microservices (Ch 10)</text>
  <text x="754" y="165" font-size="16" fill="#333" font-family="Menlo,monospace">switchToRpc().getContext()</text>
  <text x="754" y="188" font-size="16" fill="#555">Inspect message headers / metadata</text>

  <rect x="734" y="216" width="368" height="88" rx="12" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="754" y="242" font-size="18" font-weight="800" fill="#1f6b40">'ws' — WebSocket Gateways</text>
  <text x="754" y="267" font-size="16" fill="#333" font-family="Menlo,monospace">switchToWs().getClient()</text>
  <text x="754" y="290" font-size="16" fill="#555">Read handshake auth token on socket</text>
</svg>`;

/* SVG #5 (Slide 8): Reflector getAllAndOverride vs getAllAndMerge on RoomsController. */
const reflectorSvg = () => `<svg viewBox="0 0 1110 236" width="1110" height="236" font-family="Arial">
  <defs>
    <marker id="rA" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#b85a2b"/></marker>
  </defs>
  <!-- Controller class outer box -->
  <rect x="8" y="8" width="446" height="220" rx="14" fill="#eef4fa" stroke="#336791" stroke-width="3" stroke-dasharray="8 5"/>
  <text x="28" y="38" font-size="17" font-weight="800" fill="#245077" font-family="Menlo,monospace">@Roles(['sv', 'gv'])</text>
  <text x="28" y="64" font-size="17" fill="#404040" font-family="Menlo,monospace">class RoomsController</text>
  <text x="434" y="38" text-anchor="end" font-size="16" font-weight="700" fill="#336791">2. class</text>

  <!-- Method handler inner box -->
  <rect x="28" y="84" width="406" height="126" rx="12" fill="#fff7ef" stroke="#e08a1e" stroke-width="3"/>
  <text x="48" y="114" font-size="16" fill="#555" font-family="Menlo,monospace">@Get(':id/nhat-ky')</text>
  <text x="48" y="144" font-size="18" font-weight="800" fill="#b85a2b" font-family="Menlo,monospace">@Roles(['gv'])</text>
  <text x="48" y="174" font-size="16" fill="#262626" font-family="Menlo,monospace">log(@Param('id', ...) id)</text>
  <text x="414" y="114" text-anchor="end" font-size="16" font-weight="700" fill="#b85a2b">1. handler</text>
  <text x="48" y="198" font-size="16" fill="#555">Order: [getHandler(), getClass()]</text>

  <!-- Arrows -->
  <path d="M458,86 L532,60" stroke="#b85a2b" stroke-width="3" marker-end="url(#rA)"/>
  <path d="M458,150 L532,176" stroke="#b85a2b" stroke-width="3" marker-end="url(#rA)"/>

  <!-- Result 1: getAllAndOverride -->
  <rect x="538" y="8" width="564" height="102" rx="12" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="3"/>
  <text x="558" y="38" font-size="17" font-weight="800" fill="#1f6b40" font-family="Menlo,monospace">getAllAndOverride(Roles, [handler, class])</text>
  <text x="558" y="68" font-size="17" fill="#333">Returns the 1st match found → method overrides class</text>
  <text x="558" y="96" font-size="17" font-weight="800" fill="#1f6b40" font-family="Menlo,monospace">Result: ['gv']  (teachers only ✓)</text>

  <!-- Result 2: getAllAndMerge -->
  <rect x="538" y="126" width="564" height="102" rx="12" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <text x="558" y="156" font-size="17" font-weight="800" fill="#245077" font-family="Menlo,monospace">getAllAndMerge(Roles, [handler, class])</text>
  <text x="558" y="186" font-size="17" fill="#333">Combines arrays from both handler and class levels</text>
  <text x="558" y="214" font-size="17" font-weight="800" fill="#245077" font-family="Menlo,monospace">Result: ['gv', 'sv', 'gv']  (students allowed!)</text>
</svg>`;

/* SVG #6 (Slide 12): Real bug trace — @Public() returning 403 when two global guards interact. */
const bugTraceSvg = () => `<svg viewBox="0 0 1110 232" width="1110" height="232" font-family="Arial">
  <defs>
    <marker id="bG" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#2f7d4f"/></marker>
    <marker id="bR" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#c0392b"/></marker>
    <marker id="bA" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#b85a2b"/></marker>
  </defs>
  <!-- Box 1: Request -->
  <rect x="6" y="10" width="212" height="154" rx="12" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <text x="112" y="40" text-anchor="middle" font-size="19" font-weight="800" fill="#245077" font-family="Menlo,monospace">GET /rooms</text>
  <text x="112" y="68" text-anchor="middle" font-size="16" fill="#555" font-family="Menlo,monospace">x-api-key: none</text>
  <line x1="26" y1="84" x2="198" y2="84" stroke="#c9dbec" stroke-width="1.5"/>
  <text x="112" y="114" text-anchor="middle" font-size="16" font-weight="700" fill="#1f6b40" font-family="Menlo,monospace">list(): @Public()</text>
  <text x="112" y="142" text-anchor="middle" font-size="16" font-weight="700" fill="#b85a2b" font-family="Menlo,monospace">class: @Roles(…)</text>

  <line x1="220" y1="87" x2="260" y2="87" stroke="#b85a2b" stroke-width="3" marker-end="url(#bA)"/>

  <!-- Box 2: ApiKeyGuard -->
  <rect x="266" y="10" width="246" height="154" rx="12" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="389" y="40" text-anchor="middle" font-size="19" font-weight="800" fill="#1f6b40">1. ApiKeyGuard</text>
  <text x="389" y="70" text-anchor="middle" font-size="16" fill="#333">Sees @Public() on list()</text>
  <text x="389" y="102" text-anchor="middle" font-size="18" font-weight="800" fill="#1f6b40" font-family="Menlo,monospace">returns true ✓</text>
  <text x="389" y="138" text-anchor="middle" font-size="16" font-weight="700" fill="#b85a2b" font-family="Menlo,monospace">req.user = undefined</text>

  <line x1="514" y1="87" x2="554" y2="87" stroke="#2f7d4f" stroke-width="3" marker-end="url(#bG)"/>

  <!-- Box 3: RolesGuard -->
  <rect x="560" y="10" width="276" height="154" rx="12" fill="#fdf0ee" stroke="#c0392b" stroke-width="3"/>
  <text x="698" y="38" text-anchor="middle" font-size="19" font-weight="800" fill="#a52a1d">2. RolesGuard</text>
  <text x="698" y="66" text-anchor="middle" font-size="16" fill="#333">Finds @Roles(['sv','gv'])</text>
  <text x="698" y="90" text-anchor="middle" font-size="16" fill="#333">on RoomsController class</text>
  <text x="698" y="119" text-anchor="middle" font-size="16" fill="#a52a1d" font-family="Menlo,monospace">user?.vaiTro → undef</text>
  <text x="698" y="147" text-anchor="middle" font-size="18" font-weight="800" fill="#a52a1d" font-family="Menlo,monospace">returns false ✗</text>

  <line x1="838" y1="87" x2="878" y2="87" stroke="#c0392b" stroke-width="3" marker-end="url(#bR)"/>

  <!-- Box 4: 403 Result -->
  <rect x="884" y="10" width="220" height="154" rx="12" fill="#fde2e0" stroke="#c0392b" stroke-width="3"/>
  <text x="994" y="58" text-anchor="middle" font-size="36" font-weight="800" fill="#a52a1d">403</text>
  <text x="994" y="88" text-anchor="middle" font-size="18" font-weight="700" fill="#a52a1d">Forbidden resource</text>
  <text x="994" y="122" text-anchor="middle" font-size="16" fill="#555">Public route broken</text>
  <text x="994" y="144" text-anchor="middle" font-size="16" font-weight="700" fill="#a52a1d">by guard interaction!</text>

  <!-- Fix banner -->
  <rect x="6" y="180" width="1098" height="44" rx="10" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2"/>
  <text x="555" y="208" text-anchor="middle" font-size="17" font-weight="700" fill="#1f6b40">1-line fix: RolesGuard must also honour @Public() — or merge both checks into a single guard.</text>
</svg>`;

/* SVG #7 (Slide 14): Real incident timeline — Optus API breach (2018 → 2024). */
const optusTimelineSvg = () => `<svg viewBox="0 0 1110 232" width="1110" height="232" font-family="Arial">
  <line x1="60" y1="98" x2="1050" y2="98" stroke="#bfbfbf" stroke-width="5" stroke-linecap="round"/>
  <!-- 2018 -->
  <circle cx="145" cy="98" r="14" fill="#fff" stroke="#e08a1e" stroke-width="5"/>
  <text x="145" y="56" text-anchor="middle" font-size="25" font-weight="800" fill="#b85a2b">2018</text>
  <text x="145" y="144" text-anchor="middle" font-size="19" font-weight="700" fill="#262626">Coding error</text>
  <text x="145" y="172" text-anchor="middle" font-size="16" fill="#555">Access control disabled</text>
  <text x="145" y="196" text-anchor="middle" font-size="16" fill="#555">on a rarely used API</text>
  <!-- 2021 -->
  <circle cx="418" cy="98" r="14" fill="#fff" stroke="#336791" stroke-width="5"/>
  <text x="418" y="56" text-anchor="middle" font-size="25" font-weight="800" fill="#245077">2021</text>
  <text x="418" y="144" text-anchor="middle" font-size="19" font-weight="700" fill="#262626">Partial fix</text>
  <text x="418" y="172" text-anchor="middle" font-size="16" fill="#555">Fixed on main domain,</text>
  <text x="418" y="196" text-anchor="middle" font-size="16" fill="#555">missed on subdomain</text>
  <!-- Sept 2022 -->
  <circle cx="691" cy="98" r="17" fill="#c0392b" stroke="#fff" stroke-width="4"/>
  <text x="691" y="56" text-anchor="middle" font-size="25" font-weight="800" fill="#c0392b">Sept 2022</text>
  <text x="691" y="144" text-anchor="middle" font-size="19" font-weight="700" fill="#a52a1d">17–20 Sept breach</text>
  <text x="691" y="172" text-anchor="middle" font-size="16" fill="#555">Attacker scrapes records</text>
  <text x="691" y="196" text-anchor="middle" font-size="16" fill="#555">via 10,000s of rotated IPs</text>
  <!-- June 2024 -->
  <circle cx="965" cy="98" r="14" fill="#fff" stroke="#b85a2b" stroke-width="5"/>
  <text x="965" y="56" text-anchor="middle" font-size="25" font-weight="800" fill="#b85a2b">June 2024</text>
  <text x="965" y="144" text-anchor="middle" font-size="19" font-weight="700" fill="#262626">ACMA court filing</text>
  <text x="965" y="172" text-anchor="middle" font-size="16" fill="#555">~3.6M customers in filing</text>
  <text x="965" y="196" text-anchor="middle" font-size="16" fill="#555">(up to 9.5M in reporting)</text>
</svg>`;

/* Clean thin-stroke 24x24 icons for Slide 2 icards. */
const icoShield = iconSvg('<path d="M12 3l7 3v5c0 5-3.5 8.5-7 10-3.5-1.5-7-5-7-10V6l7-3z"/><path d="M9 12l2 2 4-4"/>', '#336791');
const icoCompass = iconSvg('<circle cx="12" cy="12" r="9"/><polygon points="16,8 14,14 8,16 10,10"/>', '#e08a1e');
const icoTag = iconSvg('<path d="M20.6 13.4l-7.2 7.2a2 2 0 0 1-2.8 0L3 13V3h10l7.6 7.6a2 2 0 0 1 0 2.8z"/><circle cx="7.5" cy="7.5" r="1.5"/>', '#2f7d4f');
const icoLock = iconSvg('<rect x="4" y="11" width="16" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/>', '#b85a2b');
const icoBug = iconSvg('<path d="M8 7h8v6a4 4 0 0 1-8 0V7z"/><path d="M10 4l-1-2M14 4l1-2M4 10h4M16 10h4M5 15l3-1M19 15l-3-1"/>', '#c0392b');
const icoCheck = iconSvg('<path d="M9 11l3 3L22 4"/><path d="M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11"/>', '#245077');

export const slides = lamDeck({ chuong: 'Chapter 3 — The request pipeline', bai: '3.4' }, [
  /* 1. Cover */
  {
    cover: true,
    t: 'Guards: CanActivate,<br>ExecutionContext &amp; Reflector',
    sub: 'Who may enter this particular room —<br>declarative authorization, custom decorators &amp; APP_GUARD.',
  },

  /* 2. Learning goals (icards) */
  {
    t: 'What you will get from this lesson',
    body: `${icards([
      [icoShield, 'CanActivate & 401 vs 403', 'Return <code class="i">true</code>, <code class="i">false</code> (403), or throw (401) to gate routes.'],
      [icoCompass, 'ExecutionContext', 'Read <code class="i">getHandler()</code>, <code class="i">getClass()</code> &amp; <code class="i">getType()</code> across transports.'],
      [icoTag, 'Typed metadata decorators', 'Build <code class="i">@Public()</code> &amp; <code class="i">@Roles()</code> with <code class="i">Reflector.createDecorator</code>.'],
      [icoLock, 'Deny by default (APP_GUARD)', 'Protect every controller globally so nothing leaks if forgotten.'],
      [icoBug, 'Guard interaction bugs', 'Debug why <code class="i">@Public()</code> returned 403 with two global guards.'],
      [icoCheck, 'Real breach & pentests', 'Lessons from Optus (2022) and OpenAPI route-walk audits.'],
    ], 2, { fs: 18 })}
    ${box('Pipeline reminder', 'Guards run <b>after middleware</b> and <b>before interceptors, pipes, and the route handler</b> — blocking unauthorized callers before validation or business logic executes.', 'lam')}`,
  },

  /* 3. Everyday analogy FIRST (SVG #1) */
  {
    t: 'Everyday example: the receptionist on each floor',
    body: `${analogySvg()}
    ${two(
      box('Middleware = gate guard', 'Lets you into the building lobby (logging, CORS, parsing). It runs before Nest maps the URL to a controller method.', 'lam'),
      box('Guard = 4th-floor receptionist', 'Looks at the meeting list for <b>room 401 at 9:00</b>. Knowing the exact handler makes declarative rules like <code class="i">@Public()</code> and <code class="i">@Roles([\'gv\'])</code> possible.', 'xanh'),
    )}`,
  },

  /* 4. Request pipeline & guard placement (SVG #2) */
  {
    t: 'Where a guard sits in the request pipeline',
    body: `${pipelineSvg()}
    ${two(
      box('One focused job', 'A guard answers a single question: <b>may this request reach this handler?</b> Keep business logic and input parsing out of guards.', ''),
      box('Why order matters', 'Because guards run <b>before pipes</b>, an unauthenticated request to <code class="i">/rooms/abc</code> gets <b>401</b> — it never reveals validation details (400) to strangers.', 'xanh'),
    )}`,
  },

  /* 5. CanActivate & 401 vs 403 (SVG #3 + bang) */
  {
    t: 'CanActivate and the three outcomes',
    body: `${canActivateSvg()}
    ${bang(
      ['Status', 'Question answered', 'When to use it', 'How a Nest guard produces it'],
      [
        ['401 Unauthorized', '“Who are you?”', 'Missing, expired, or invalid API key / token', 'Throw <code class="i">UnauthorizedException</code>'],
        ['403 Forbidden', '“I know you — and no.”', 'Authenticated user lacks the required role', 'Return <code class="i">false</code> (or throw <code class="i">ForbiddenException</code>)'],
      ],
      { crit: true, co: 19 },
    )}
    <p class="nho" style="margin:0">Returning <code class="i">false</code> makes Nest automatically respond with <code class="i">403 {"message":"Forbidden resource","error":"Forbidden","statusCode":403}</code>.</p>`,
  },

  /* 6. ExecutionContext (SVG #4) */
  {
    t: 'ExecutionContext: how a guard knows the room',
    body: `${execContextSvg()}
    ${box('In two sentences', '<code class="i">ExecutionContext</code> extends <code class="i">ArgumentsHost</code> with <code class="i">getHandler()</code> and <code class="i">getClass()</code>. Because <code class="i">getType()</code> returns <code class="i">\'http\'</code>, <code class="i">\'rpc\'</code>, or <code class="i">\'ws\'</code>, the same guard can protect REST routes, microservices, and WebSockets — just switch to the right context to extract credentials.', 'lam')}`,
  },

  /* 7. Custom metadata decorators with Reflector.createDecorator (code + vsd) */
  {
    t: 'Typed metadata decorators with Reflector',
    body: `${ts(`// Typed metadata decorator + key in one line (Nest 10+)
export const Public = Reflector.createDecorator<boolean>({ transform: () => true });
export const Roles = Reflector.createDecorator<string[]>();`, { hl: [2, 3] })}
    ${vsd(
      `<p style="margin:0 0 6px;font-size:19px"><b>Old style:</b> shared string constant</p>
      ${ts(`const ROLES_KEY = 'roles';
export const Roles = (...r: string[]) =>
  SetMetadata(ROLES_KEY, r);
// Guard must import ROLES_KEY & cast`, { sm: true })}
      <p style="margin:6px 0 0;font-size:18px;color:#a52a1d">Typo in string key or wrong type compiles silently.</p>`,
      `<p style="margin:0 0 6px;font-size:19px"><b>Nest 10+:</b> <code class="i">Reflector.createDecorator</code></p>
      ${ts(`export const Roles =
  Reflector.createDecorator<string[]>();
// Controller: @Roles(['gv'])
// Guard: reflector.getAllAndOverride(Roles, …)`, { sm: true })}
      <p style="margin:6px 0 0;font-size:18px;color:#1f6b40">Decorator and typed key in one object — TypeScript checks both ends.</p>`,
      '✗ Manual SetMetadata + string key',
      '✓ Reflector.createDecorator&lt;T&gt;()',
    )}
    ${box('Why transform: () => true on @Public()?', 'It lets you write <code class="i">@Public()</code> with <b>no argument</b> instead of <code class="i">@Public(true)</code>, while still storing a typed <code class="i">boolean</code>.', 'xanh')}`,
  },

  /* 8. getAllAndOverride vs getAllAndMerge (SVG #5 + bang) */
  {
    t: 'getAllAndOverride vs getAllAndMerge',
    body: `${reflectorSvg()}
    ${bang(
      ['Method', 'Lookup rule', 'Best used for'],
      [
        ['reflector.get<br><span style="font-weight:400">(Key, target)</span>', 'Reads metadata from <b>one</b> target only (method OR class)', 'Single-level flags that never inherit'],
        ['getAllAndOverride<br><span style="font-weight:400">(Key, [h, c])</span>', 'Returns the <b>first</b> non-undefined value in the array', '<code class="i">@Public()</code>, <code class="i">@Roles()</code> — method overrides class default'],
        ['getAllAndMerge<br><span style="font-weight:400">(Key, [h, c])</span>', 'Merges arrays/objects across all targets', 'Additive tags, audit scopes, or combined permissions'],
      ],
      { crit: true, co: 18 },
    )}`,
  },

  /* 9. Experiment (1/3): ApiKeyGuard & timingSafeEqual */
  {
    t: 'Experiment (1/3): ApiKeyGuard & timingSafeEqual',
    body: `${ts(`const bang = (a: string, b: string) =>
  a.length === b.length && timingSafeEqual(Buffer.from(a), Buffer.from(b));
@Injectable() export class ApiKeyGuard implements CanActivate {
  constructor(private readonly reflector: Reflector) {}
  canActivate(ctx: ExecutionContext): boolean {
    if (this.reflector.getAllAndOverride(Public, [ctx.getHandler(), ctx.getClass()])) return true;
    const req = ctx.switchToHttp().getRequest<Request>();
    const key = req.header('x-api-key') ?? '';
    const ai = Object.entries(KHOA).find(([k]) => bang(k, key))?.[1];
    if (!ai) throw new UnauthorizedException('Thiếu hoặc sai x-api-key'); // 401
    (req as any).user = ai;
    return true;
  }
}`, { sm: true, hl: [2, 6, 10, 11] })}
    ${two(
      box('Test keys (KHOA) & req.user', '<code class="i">k-sv-0001</code> → <code class="i">{ ten: \'an\', vaiTro: [\'sv\'] }</code><br><code class="i">k-gv-0002</code> → <code class="i">{ ten: \'binh\', vaiTro: [\'gv\'] }</code><br>Attaching <code class="i">req.user</code> passes identity to later guards.', 'lam'),
      box('Why timingSafeEqual instead of ===?', 'Plain <code class="i">===</code> stops at the <b>first differing character</b>. Over many measurements, response time can leak how many prefix characters matched.', 'do2'),
    )}`,
  },

  /* 10. Experiment (2/3): RolesGuard, RoomsController & APP_GUARD */
  {
    t: 'Experiment (2/3): RolesGuard & RoomsController',
    body: `${two(
      ts(`@Injectable()
export class RolesGuard implements CanActivate {
  constructor(private reflector: Reflector) {}
  canActivate(ctx: ExecutionContext): boolean {
    const dich = [ctx.getHandler(), ctx.getClass()];
    const can = this.reflector
      .getAllAndOverride(Roles, dich);
    if (!can) return true;
    const user = ctx.switchToHttp()
      .getRequest().user;
    return can.some((v) =>
      user?.vaiTro.includes(v)); // false ⇒ 403
  }
}`, { sm: true, hl: [5, 6, 7, 11, 12] }),
      ts(`@Controller('rooms')
@Roles(['sv', 'gv'])             // class default
class RoomsController {
  @Get() @Public() list() { return ['Lab 401', …]; }
  @Get(':id')
  one(@Param('id', ParseIntPipe) id: number) { … }
  @Get(':id/nhat-ky') @Roles(['gv'])  // override
  log(@Param('id', ParseIntPipe) id: number) { … }
}
// Registered globally in AppModule (order matters!)
providers: [
  { provide: APP_GUARD, useClass: ApiKeyGuard },
  { provide: APP_GUARD, useClass: RolesGuard },
]`, { sm: true, hl: [2, 4, 7, 12, 13] }),
    )}
    ${box('Order of global guards', 'Nest runs <code class="i">APP_GUARD</code> providers <b>in registration order</b>: <code class="i">ApiKeyGuard</code> authenticates and populates <code class="i">req.user</code> first, then <code class="i">RolesGuard</code> checks roles against <code class="i">@Roles()</code>.', 'lam')}`,
  },

  /* 11. Experiment (3/3): Running global APP_GUARD (real output) */
  {
    t: 'Experiment (3/3): real output with APP_GUARD',
    body: `${term(`## toàn cục (APP_GUARD)
GET /rooms           key=-         → 403 {"message":"Forbidden resource","error":"Forbidden",…}
GET /rooms/1         key=-         → 401 {"message":"Thiếu hoặc sai x-api-key","error":"Unauthorized",…}
GET /rooms/abc       key=-         → 401 {"message":"Thiếu hoặc sai x-api-key","error":"Unauthorized",…}
GET /rooms/abc       key=k-sv-0001 → 400 {"message":"Validation failed (numeric string is expected)",…}
GET /rooms/1         key=k-sv-0001 → 200 {"id":1}
GET /rooms/1/nhat-ky key=k-sv-0001 → 403 {"message":"Forbidden resource","error":"Forbidden",…}
GET /rooms/1/nhat-ky key=k-gv-0002 → 200 {"id":1,"nhatKy":"…"}
GET /reports         key=-         → 401 {"message":"Thiếu hoặc sai x-api-key","error":"Unauthorized",…}`, { sm: true, hl: [2, 4, 5, 7, 9] })}
    ${cards([
      ['401 vs 403 in action', '<code class="i">/rooms/1</code> with no key → <b>401</b>. Student key on teacher-only <code class="i">/nhat-ky</code> → <b>403</b>.'],
      ['Guard before Pipe', '<code class="i">/rooms/abc</code> is <b>401</b> without a key, then <b>400</b> from <code class="i">ParseIntPipe</code> once authenticated.'],
      ['Method overrides Class', '<code class="i">@Roles([\'gv\'])</code> on <code class="i">log()</code> overrode class <code class="i">@Roles([\'sv\',\'gv\'])</code> — teacher gets <b>200</b>.'],
      ['Spot the bug on line 1!', '<code class="i">GET /reports</code> is safely <b>401</b> — but why did <code class="i">@Public()</code> <code class="i">GET /rooms</code> return <b style="color:#d42020">403</b>?'],
    ], 2)}`,
  },

  /* 12. Real bug found while writing this lesson (SVG #6 + real output) */
  {
    t: 'A real bug: when two global guards collide',
    body: `${bugTraceSvg()}
    ${term(`## SUA=1 (RolesGuard cũng tôn trọng @Public)
GET /rooms             key=-          → 200 ["Lab 401","Lab 402"]`, { sm: true, hl: [2] })}
    ${box('Why unit tests alone miss this', 'Each guard looked completely correct in isolation; combined, they broke a public route. Always test guard combinations at the <b>HTTP level</b> (Lab 3.7), including <code class="i">@Public()</code> routes.', 'lam')}`,
  },

  /* 13. Trap: controller @UseGuards vs global APP_GUARD (vsd) */
  {
    t: 'Trap: controller @UseGuards vs global APP_GUARD',
    body: `${vsd(
      `${ts(`@UseGuards(ApiKeyGuard, RolesGuard)
@Controller('rooms') class RoomsController { … }
// Added next week — author forgot @UseGuards:
@Controller('reports') class ReportsController`, { sm: true })}
      ${term(`## CHE_DO=controller
GET /reports → 200 {"doanhThu":"12 800 000 đ",…}`, { sm: true, hl: [2] })}
      <p style="margin:6px 0 0;font-size:18px;color:#a52a1d">Nobody wrote a vulnerability — someone simply forgot one decorator. Revenue &amp; student phone numbers leak to anyone.</p>`,
      `${ts(`providers: [
  { provide: APP_GUARD, useClass: ApiKeyGuard },
  { provide: APP_GUARD, useClass: RolesGuard },
]`, { sm: true })}
      ${term(`## toàn cục (APP_GUARD)
GET /reports → 401 {"message":"Thiếu hoặc sai…"}`, { sm: true, hl: [2] })}
      <p style="margin:6px 0 0;font-size:18px;color:#1f6b40"><b>Deny by default:</b> new routes are closed until someone explicitly writes <code class="i">@Public()</code> — visible immediately in code review diffs.</p>`,
      '✗ Opt-in @UseGuards per controller',
      '✓ Global APP_GUARD (deny by default)',
    )}
    ${box('Why APP_GUARD instead of app.useGlobalGuards()?', 'Registering via the <code class="i">APP_GUARD</code> provider token puts the guard inside NestJS DI — so it can inject <code class="i">Reflector</code> and other services cleanly.', 'lam')}`,
  },

  /* 14. Real incident: Optus, September 2022 (SVG #7) */
  {
    t: 'Real incident: Optus API breach (Sept 2022)',
    body: `${optusTimelineSvg()}
    ${two(
      box('What happened (ACMA June 2024 filing)', 'ACMA alleged a 2018 coding error rendered access controls ineffective on a rarely used API; fixed on the main domain in 2021, missed on the subdomain. Optus disputed negligence.', 'do2'),
      box('Same lesson as /reports (OWASP API5)', 'Access control that must be remembered per endpoint will eventually be forgotten or broken on one of them. <b>Deny by default, open explicitly, and test the closed state.</b>', 'xanh'),
    )}`,
  },

  /* 15. On the job: penetration testing & authorization boundaries (steps) */
  {
    t: 'On the job: how pentesters audit your routes',
    body: `<p style="margin:0">Penetration testers hired by outsourcing clients run our <code class="i">/reports</code> experiment at scale across your entire API:</p>
    ${steps([
      'Extract <b>every route</b> from your OpenAPI / Swagger document (Chapter 4).',
      'Call every endpoint <b>without credentials</b> — flag any route returning 200.',
      'Replay every endpoint with a <b>low-privilege account</b> — flag any admin/staff route returning 200.',
      'Deliver a findings report under <b>OWASP API5:2023 — Broken Function Level Authorization</b>.',
    ])}
    ${two(
      box('Cheapest defense', 'Global <code class="i">APP_GUARD</code> (deny by default) + an automated HTTP test that walks every route and asserts closed status keeps that pentest report empty.', 'xanh'),
      box('Know the boundary', 'A guard checks <b>role / function access</b> (Auth 9.2 RBAC). Checking <i>“does this record belong to this user?”</i> is object-level authorization (API Design 6.2).', 'lam'),
    )}`,
  },

  /* 16. Key terms at a glance (bang) */
  {
    t: 'Key terms at a glance',
    body: `${bang(
      ['Term', 'What it is & why it matters'],
      [
        ['CanActivate', 'Guard interface: <code class="i">canActivate(ctx)</code> returns <code class="i">boolean</code> (or a <code class="i">Promise</code> / <code class="i">Observable</code> of one).'],
        ['ExecutionContext', 'Extends <code class="i">ArgumentsHost</code> with <code class="i">getHandler()</code>, <code class="i">getClass()</code>, and <code class="i">getType()</code> (<code class="i">\'http\'</code> | <code class="i">\'rpc\'</code> | <code class="i">\'ws\'</code>).'],
        ['Reflector', 'Reads decorator metadata via <code class="i">createDecorator</code>, <code class="i">get</code>, <code class="i">getAllAndOverride</code>, and <code class="i">getAllAndMerge</code>.'],
        ['APP_GUARD', 'DI token to register a global guard as a module provider (supports dependency injection).'],
        ['401 / 403', '<b>401 Unauthorized</b> = not authenticated (“who are you?”); <b>403 Forbidden</b> = authenticated but not allowed.'],
      ],
      { crit: true, co: 20 },
    )}
    ${box('How they snap together', '<code class="i">APP_GUARD</code> runs your <code class="i">CanActivate</code> guard → it inspects <code class="i">ExecutionContext</code> → uses <code class="i">Reflector</code> to read <code class="i">@Public()</code> / <code class="i">@Roles()</code> → replies <b>200</b>, <b>401</b>, or <b>403</b>.', 'xanh')}`,
  },

  /* 17. Exercise (15 min) + Solution */
  {
    t: 'Exercise (15 min): fix @Public() with global guards',
    body: `<p style="margin:0;font-size:21px"><b>Task:</b> Make <code class="i">GET /rooms</code> public again while keeping <b>both guards global</b> and <code class="i">@Roles([\'sv\',\'gv\'])</code> on <code class="i">RoomsController</code>. Then verify <code class="i">/rooms/1/nhat-ky</code> still returns <b>403</b> for student <code class="i">k-sv-0001</code>.</p>
    ${runTs(`canActivate(ctx: ExecutionContext): boolean {
  const dich = [ctx.getHandler(), ctx.getClass()];
  if (this.reflector.getAllAndOverride(Public, dich)) return true; // skip role check too
  const can = this.reflector.getAllAndOverride(Roles, dich);
  if (!can) return true;
  return can.some((v) => ctx.switchToHttp().getRequest().user?.vaiTro.includes(v));
}`, `## SUA=1 (RolesGuard cũng tôn trọng @Public)
GET /rooms             key=-          → 200 ["Lab 401","Lab 402"]`, { hl: [3], hlOut: [2] })}
    ${box('Verification', 'All remaining routes stay unchanged: <code class="i">GET /rooms/1/nhat-ky</code> still returns <b>403</b> for <code class="i" style="white-space:nowrap">k-sv-0001</code> and <b>200</b> for <code class="i" style="white-space:nowrap">k-gv-0002</code>.', 'xanh')}`,
  },

  /* 18. Check yourself */
  {
    t: 'Check yourself',
    to: true,
    giua: true,
    body: `${steps([
      'Why can a <b>guard</b> read <code class="i">@Roles()</code> on a route handler when <b>middleware</b> cannot?',
      'What status does returning <code class="i">false</code> produce — and how do you return <b>401</b> instead?',
      'Why does <code class="i">GET /rooms/abc</code> without a key return <b>401</b> instead of <b>400</b>?',
    ])}
    ${box('Answers', `<div style="display:flex;flex-direction:column;gap:8px">
      <div><b>1)</b> Guards receive <code class="i">ExecutionContext</code> (<code class="i">getHandler()</code> + <code class="i">getClass()</code>) for <code class="i">Reflector</code>; middleware runs before route mapping.</div>
      <div><b>2)</b> Returning <code class="i">false</code> produces <b>403 Forbidden</b> (<code class="i">Forbidden resource</code>); throw <code class="i">UnauthorizedException</code> to return <b>401 Unauthorized</b>.</div>
      <div><b>3)</b> Guards run <b>before pipes</b> in the pipeline, so <code class="i">ApiKeyGuard</code> rejects the request with <b>401</b> before <code class="i">ParseIntPipe</code> executes.</div>
    </div>`, 'xanh')}`,
  },

  /* 19. Summary & next */
  {
    t: 'Summary & what comes next',
    giua: true,
    body: `<ul>
      <li><b>Guards</b> decide access after middleware and before interceptors &amp; pipes, reading route metadata via <code class="i">ExecutionContext</code>.</li>
      <li>Return <code class="i">false</code> ⇒ <b>403</b>; throw <code class="i">UnauthorizedException</code> for “who are you?” ⇒ <b>401</b>.</li>
      <li><code class="i">Reflector.createDecorator</code> + <code class="i">getAllAndOverride([handler, class])</code>: typed metadata where method overrides class.</li>
      <li><b>Deny by default</b> with <code class="i">APP_GUARD</code>; opening a route with <code class="i">@Public()</code> must be explicit and reviewable.</li>
      <li>Guards interact — test the full combination over <b>HTTP</b>, including public routes.</li>
    </ul>
    ${two(
      box('Next lesson: 3.5 — Interceptors', 'Wrapping handler execution before &amp; after with RxJS: logging, timing, and response shaping.', 'xanh'),
      box('Go deeper', '<b>Auth 9.2</b> (RBAC) · <b>API Design 6.2</b> (object-level authorization) · <b>Lab 3.7</b> (HTTP pipeline tests).', 'lam'),
    )}`,
  },
]);
