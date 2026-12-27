/**
 * nst-10-1 — NestJS · Chapter 10 · Lesson 10.1 "WebSocket gateways: @WebSocketGateway, @SubscribeMessage, Socket.IO and ws adapters"
 * Source: ngu-canh/bai-web.html (EN/VI). Code & terminal output taken directly from real runs in the lesson.
 */
import {
  lamDeck, ts, term, runTs, bang, two, box, steps, cards, icards, iconSvg, flow, kw, vsd, c,
} from './_nst-chung.mjs';

export const deck = {
  key: 'nst-10-1',
  code: 'NEST 10.1',
  title: 'WebSocket gateways',
  sub: '@WebSocketGateway · @SubscribeMessage · Socket.IO & ws adapters',
};

/* Everyday analogy: train station departure board (gateway) + counter (HTTP controller) + platforms (rooms). */
const stationSvg = () => `<svg viewBox="0 0 1110 295" width="1110" height="295" font-family="Arial">
  <defs>
    <marker id="m-st-r" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#c0392b"/></marker>
    <marker id="m-st-b" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#336791"/></marker>
    <marker id="m-st-g" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#2f7d4f"/></marker>
  </defs>
  <rect x="10" y="18" width="250" height="114" rx="12" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <text x="135" y="52" text-anchor="middle" font-size="20" font-weight="800" fill="#245077">Passengers · L1</text>
  <text x="135" y="82" text-anchor="middle" font-size="17" fill="#555">An watches platform L1</text>
  <text x="135" y="112" text-anchor="middle" font-size="16" font-weight="700" fill="#336791" font-family="Menlo,monospace">room: phong:L1</text>

  <rect x="10" y="160" width="250" height="114" rx="12" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <text x="135" y="194" text-anchor="middle" font-size="20" font-weight="800" fill="#245077">Passengers · L2</text>
  <text x="135" y="224" text-anchor="middle" font-size="17" fill="#555">Binh watches platform L2</text>
  <text x="135" y="254" text-anchor="middle" font-size="16" font-weight="700" fill="#336791" font-family="Menlo,monospace">room: phong:L2</text>

  <rect x="400" y="12" width="310" height="270" rx="14" fill="#fff7ef" stroke="#e08a1e" stroke-width="3"/>
  <rect x="400" y="12" width="310" height="46" rx="12" fill="#e08a1e"/>
  <text x="555" y="42" text-anchor="middle" font-size="20" font-weight="800" fill="#fff">DEPARTURE BOARD</text>
  <text x="555" y="84" text-anchor="middle" font-size="19" font-weight="800" fill="#b85a2b">BoardGateway</text>
  <rect x="418" y="100" width="274" height="44" rx="8" fill="#fdf0ee" stroke="#c0392b" stroke-width="2"/>
  <text x="555" y="128" text-anchor="middle" font-size="17" font-weight="800" fill="#a52a1d">L1  DANG_DUNG (live)</text>
  <rect x="418" y="156" width="274" height="44" rx="8" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2"/>
  <text x="555" y="184" text-anchor="middle" font-size="17" font-weight="700" fill="#1f6b40">L2  TRONG</text>
  <rect x="418" y="214" width="274" height="48" rx="8" fill="#eef4fa" stroke="#336791" stroke-width="2"/>
  <text x="555" y="244" text-anchor="middle" font-size="17" font-weight="700" fill="#245077">PA: server.emit (all)</text>

  <rect x="845" y="54" width="255" height="184" rx="14" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="3"/>
  <text x="972" y="96" text-anchor="middle" font-size="22" font-weight="800" fill="#1f6b40">Ticket Counter</text>
  <text x="972" y="128" text-anchor="middle" font-size="17" fill="#333">RoomsController (HTTP)</text>
  <text x="972" y="160" text-anchor="middle" font-size="17" fill="#555">Clerk updates the board</text>
  <text x="972" y="202" text-anchor="middle" font-size="16" font-weight="700" fill="#1f6b40" font-family="Menlo,monospace">POST /rooms/L1/status</text>

  <line x1="842" y1="146" x2="716" y2="146" stroke="#2f7d4f" stroke-width="3.5" marker-end="url(#m-st-g)"/>
  <text x="778" y="132" text-anchor="middle" font-size="16" font-weight="700" fill="#1f6b40">board.phat()</text>

  <line x1="398" y1="74" x2="266" y2="74" stroke="#c0392b" stroke-width="3.5" marker-end="url(#m-st-r)"/>
  <text x="331" y="60" text-anchor="middle" font-size="16" font-weight="700" fill="#c0392b">to('phong:L1')</text>

  <path d="M398,238 L330,238 L330,110 L266,110" fill="none" stroke="#336791" stroke-width="2.5" stroke-dasharray="6 4" marker-end="url(#m-st-b)"/>
  <line x1="398" y1="238" x2="266" y2="238" stroke="#336791" stroke-width="2.5" stroke-dasharray="6 4" marker-end="url(#m-st-b)"/>
  <text x="331" y="264" text-anchor="middle" font-size="16" font-weight="700" fill="#245077">server.emit</text>
</svg>`;

/* Three ways a gateway sends data back: ack, named event, room/global push. */
const replyModesSvg = () => `<svg viewBox="0 0 1110 190" width="1110" height="190" font-family="Arial">
  <rect x="4" y="6" width="350" height="178" rx="12" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <text x="179" y="38" text-anchor="middle" font-size="20" font-weight="800" fill="#245077">1. Return plain value</text>
  <text x="179" y="72" text-anchor="middle" font-size="17" font-weight="700" fill="#333" font-family="Menlo,monospace">return { pong: 42 }</text>
  <text x="179" y="106" text-anchor="middle" font-size="18" fill="#333">Becomes the <tspan font-weight="700">ack</tspan> to caller</text>
  <text x="179" y="136" text-anchor="middle" font-size="16" fill="#555">emitWithAck('ping', 42) receives it</text>
  <text x="179" y="164" text-anchor="middle" font-size="16" fill="#c0392b" font-weight="700">No callback? Value goes nowhere</text>

  <rect x="380" y="6" width="350" height="178" rx="12" fill="#fff7ef" stroke="#e08a1e" stroke-width="2.5"/>
  <text x="555" y="38" text-anchor="middle" font-size="20" font-weight="800" fill="#b85a2b">2. Return { event, data }</text>
  <text x="555" y="72" text-anchor="middle" font-size="17" font-weight="700" fill="#333" font-family="Menlo,monospace">{ event: 'tra-loi', data }</text>
  <text x="555" y="106" text-anchor="middle" font-size="18" fill="#333">Emits a different event back</text>
  <text x="555" y="136" text-anchor="middle" font-size="16" fill="#555">Sent to the same socket only</text>
  <text x="555" y="164" text-anchor="middle" font-size="16" fill="#b85a2b" font-weight="700">Replaces the ack for that call</text>

  <rect x="756" y="6" width="350" height="178" rx="12" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="931" y="38" text-anchor="middle" font-size="20" font-weight="800" fill="#1f6b40">3. Rooms &amp; server push</text>
  <text x="931" y="72" text-anchor="middle" font-size="17" font-weight="700" fill="#333" font-family="Menlo,monospace">server.to('phong:L1').emit</text>
  <text x="931" y="106" text-anchor="middle" font-size="18" fill="#333">Targeted push via room name</text>
  <text x="931" y="136" text-anchor="middle" font-size="16" fill="#555">server.emit(...) reaches all tabs</text>
  <text x="931" y="164" text-anchor="middle" font-size="16" fill="#1f6b40" font-weight="700">Name rooms after resources</text>
</svg>`;

/* HTTP Controller -> Gateway -> Targeted Room vs Broadcast. */
const archSvg = () => `<svg viewBox="0 0 1110 185" width="1110" height="185" font-family="Arial">
  <defs>
    <marker id="m-ar" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#b85a2b"/></marker>
    <marker id="m-ag" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#2f7d4f"/></marker>
    <marker id="m-ab" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#336791"/></marker>
  </defs>
  <rect x="4" y="24" width="228" height="136" rx="12" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <text x="118" y="60" text-anchor="middle" font-size="20" font-weight="800" fill="#245077">HTTP Client</text>
  <text x="118" y="92" text-anchor="middle" font-size="16" fill="#444" font-family="Menlo,monospace">POST /rooms/L1/status</text>
  <text x="118" y="122" text-anchor="middle" font-size="16" fill="#444" font-family="Menlo,monospace">POST /rooms/thong-bao</text>

  <line x1="234" y1="92" x2="278" y2="92" stroke="#b85a2b" stroke-width="3" marker-end="url(#m-ar)"/>

  <rect x="284" y="24" width="214" height="136" rx="12" fill="#fff7ef" stroke="#e08a1e" stroke-width="2.5"/>
  <text x="391" y="58" text-anchor="middle" font-size="20" font-weight="800" fill="#b85a2b">RoomsController</text>
  <text x="391" y="92" text-anchor="middle" font-size="17" fill="#333">1. rooms.set(id, t)</text>
  <text x="391" y="124" text-anchor="middle" font-size="17" fill="#333">2. board.phat(kq)</text>

  <line x1="500" y1="92" x2="548" y2="92" stroke="#b85a2b" stroke-width="3" marker-end="url(#m-ar)"/>
  <text x="524" y="78" text-anchor="middle" font-size="16" font-weight="700" fill="#b85a2b">DI</text>

  <rect x="554" y="24" width="214" height="136" rx="12" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="661" y="58" text-anchor="middle" font-size="20" font-weight="800" fill="#1f6b40">BoardGateway</text>
  <text x="661" y="92" text-anchor="middle" font-size="17" fill="#333">@WebSocketServer()</text>
  <text x="661" y="124" text-anchor="middle" font-size="17" fill="#555">Socket.IO Server</text>

  <line x1="770" y1="62" x2="856" y2="48" stroke="#2f7d4f" stroke-width="3" marker-end="url(#m-ag)"/>
  <text x="806" y="37" text-anchor="middle" font-size="16" font-weight="700" fill="#1f6b40">phong:L1</text>

  <line x1="770" y1="122" x2="856" y2="138" stroke="#336791" stroke-width="3" stroke-dasharray="6 4" marker-end="url(#m-ab)"/>
  <text x="813" y="158" text-anchor="middle" font-size="16" font-weight="700" fill="#245077">all</text>

  <rect x="862" y="12" width="242" height="72" rx="10" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="983" y="42" text-anchor="middle" font-size="19" font-weight="800" fill="#1f6b40">An (phong:L1)</text>
  <text x="983" y="68" text-anchor="middle" font-size="16" fill="#444">trang-thai + thong-bao</text>

  <rect x="862" y="102" width="242" height="72" rx="10" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <text x="983" y="132" text-anchor="middle" font-size="19" font-weight="800" fill="#245077">Binh (phong:L2)</text>
  <text x="983" y="158" text-anchor="middle" font-size="16" fill="#444">thong-bao only</text>
</svg>`;

/* Error track vs Ack track: why emitWithAck hangs forever on throw. */
const errorTrackSvg = () => `<svg viewBox="0 0 1110 250" width="1110" height="250" font-family="Arial">
  <defs>
    <marker id="m-eg" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#2f7d4f"/></marker>
    <marker id="m-er" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#c0392b"/></marker>
    <marker id="m-eb" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#336791"/></marker>
  </defs>
  <rect x="8" y="12" width="215" height="96" rx="10" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <text x="115" y="48" text-anchor="middle" font-size="19" font-weight="800" fill="#245077">Client</text>
  <text x="115" y="78" text-anchor="middle" font-size="16" fill="#333" font-family="Menlo,monospace">emitWithAck('xem')</text>

  <line x1="226" y1="42" x2="432" y2="42" stroke="#336791" stroke-width="3" marker-end="url(#m-eb)"/>
  <text x="329" y="31" text-anchor="middle" font-size="16" font-weight="700" fill="#245077">event 'xem'</text>

  <line x1="434" y1="82" x2="230" y2="82" stroke="#2f7d4f" stroke-width="3.5" marker-end="url(#m-eg)"/>
  <text x="331" y="104" text-anchor="middle" font-size="16" font-weight="700" fill="#1f6b40">ACK arrives</text>

  <rect x="440" y="12" width="236" height="96" rx="10" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="558" y="48" text-anchor="middle" font-size="19" font-weight="800" fill="#1f6b40">Handler returns</text>
  <text x="558" y="78" text-anchor="middle" font-size="16" fill="#444">{ id:'L1', trangThai }</text>

  <rect x="708" y="12" width="394" height="96" rx="10" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="905" y="48" text-anchor="middle" font-size="20" font-weight="800" fill="#1f6b40">Promise resolves right away</text>
  <text x="905" y="80" text-anchor="middle" font-size="17" fill="#444">Return value rides on the ack callback</text>

  <rect x="8" y="138" width="215" height="100" rx="10" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <text x="115" y="176" text-anchor="middle" font-size="19" font-weight="800" fill="#245077">Client</text>
  <text x="115" y="206" text-anchor="middle" font-size="16" fill="#333" font-family="Menlo,monospace">emitWithAck('loi')</text>

  <line x1="226" y1="168" x2="432" y2="168" stroke="#336791" stroke-width="3" marker-end="url(#m-eb)"/>
  <text x="329" y="157" text-anchor="middle" font-size="16" font-weight="700" fill="#245077">event 'loi'</text>

  <line x1="434" y1="210" x2="230" y2="210" stroke="#c0392b" stroke-width="3.5" stroke-dasharray="7 5" marker-end="url(#m-er)"/>
  <text x="336" y="236" text-anchor="middle" font-size="16" font-weight="800" fill="#c0392b">'exception' (NO ACK!)</text>

  <rect x="440" y="138" width="236" height="100" rx="10" fill="#fdf0ee" stroke="#c0392b" stroke-width="2.5"/>
  <text x="558" y="174" text-anchor="middle" font-size="19" font-weight="800" fill="#a52a1d">Handler throws</text>
  <text x="558" y="206" text-anchor="middle" font-size="16" fill="#444">WsExceptionsHandler</text>

  <rect x="708" y="138" width="394" height="100" rx="10" fill="#fdf0ee" stroke="#c0392b" stroke-width="2.5"/>
  <text x="905" y="174" text-anchor="middle" font-size="20" font-weight="800" fill="#a52a1d">await emitWithAck HANGS</text>
  <text x="905" y="206" text-anchor="middle" font-size="17" fill="#444">Waits until timeout — or forever</text>
</svg>`;

/* ValidationPipe HTTP vs WS exception flow. */
const pipeFlowSvg = () => `<svg viewBox="0 0 1110 186" width="1110" height="186" font-family="Arial">
  <defs>
    <marker id="m-pr" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#c0392b"/></marker>
    <marker id="m-pg" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#2f7d4f"/></marker>
  </defs>
  <rect x="4" y="10" width="242" height="72" rx="10" fill="#fdf0ee" stroke="#c0392b" stroke-width="2.5"/>
  <text x="125" y="42" text-anchor="middle" font-size="18" font-weight="800" fill="#a52a1d">Default ValidationPipe</text>
  <text x="125" y="66" text-anchor="middle" font-size="16" fill="#555">no exceptionFactory</text>
  <line x1="248" y1="46" x2="282" y2="46" stroke="#c0392b" stroke-width="3" marker-end="url(#m-pr)"/>

  <rect x="288" y="10" width="246" height="72" rx="10" fill="#fdf0ee" stroke="#c0392b" stroke-width="2.5"/>
  <text x="411" y="42" text-anchor="middle" font-size="18" font-weight="800" fill="#a52a1d">BadRequestException</text>
  <text x="411" y="66" text-anchor="middle" font-size="16" fill="#555">an HTTP exception</text>
  <line x1="536" y1="46" x2="570" y2="46" stroke="#c0392b" stroke-width="3" marker-end="url(#m-pr)"/>

  <rect x="576" y="10" width="206" height="72" rx="10" fill="#fdf0ee" stroke="#c0392b" stroke-width="2.5"/>
  <text x="679" y="42" text-anchor="middle" font-size="18" font-weight="800" fill="#a52a1d">WS filter</text>
  <text x="679" y="66" text-anchor="middle" font-size="16" fill="#555">does not know it</text>
  <line x1="784" y1="46" x2="818" y2="46" stroke="#c0392b" stroke-width="3" marker-end="url(#m-pr)"/>

  <rect x="824" y="10" width="282" height="72" rx="10" fill="#fdf0ee" stroke="#c0392b" stroke-width="2.5"/>
  <text x="965" y="42" text-anchor="middle" font-size="18" font-weight="800" fill="#a52a1d">"Internal server error"</text>
  <text x="965" y="66" text-anchor="middle" font-size="16" fill="#555">and empty server log</text>

  <rect x="4" y="104" width="242" height="72" rx="10" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="125" y="136" text-anchor="middle" font-size="18" font-weight="800" fill="#1f6b40">PIPE_WS</text>
  <text x="125" y="160" text-anchor="middle" font-size="16" fill="#555">custom exceptionFactory</text>
  <line x1="248" y1="140" x2="282" y2="140" stroke="#2f7d4f" stroke-width="3" marker-end="url(#m-pg)"/>

  <rect x="288" y="104" width="246" height="72" rx="10" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="411" y="136" text-anchor="middle" font-size="18" font-weight="800" fill="#1f6b40">WsException(errors)</text>
  <text x="411" y="160" text-anchor="middle" font-size="16" fill="#555">flattened constraints</text>
  <line x1="536" y1="140" x2="570" y2="140" stroke="#2f7d4f" stroke-width="3" marker-end="url(#m-pg)"/>

  <rect x="576" y="104" width="206" height="72" rx="10" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="679" y="136" text-anchor="middle" font-size="18" font-weight="800" fill="#1f6b40">WS filter</text>
  <text x="679" y="160" text-anchor="middle" font-size="16" fill="#555">forwards payload</text>
  <line x1="784" y1="140" x2="818" y2="140" stroke="#2f7d4f" stroke-width="3" marker-end="url(#m-pg)"/>

  <rect x="824" y="104" width="282" height="72" rx="10" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="965" y="136" text-anchor="middle" font-size="18" font-weight="800" fill="#1f6b40">Clear field errors</text>
  <text x="965" y="160" text-anchor="middle" font-size="16" fill="#555">client sees why it failed</text>
</svg>`;

/* Adapter stack & wire protocol compatibility: IoAdapter vs WsAdapter. */
const adapterLayersSvg = () => `<svg viewBox="0 0 1110 306" width="1110" height="306" font-family="Arial">
  <defs>
    <marker id="m-adb" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#336791"/></marker>
    <marker id="m-ado" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#b85a2b"/></marker>
    <marker id="m-adr" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#c0392b"/></marker>
  </defs>
  <rect x="10" y="6" width="520" height="294" rx="14" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <text x="270" y="38" text-anchor="middle" font-size="21" font-weight="800" fill="#245077">Default: IoAdapter (Socket.IO)</text>

  <rect x="40" y="54" width="460" height="54" rx="10" fill="#fff" stroke="#336791" stroke-width="2"/>
  <text x="270" y="88" text-anchor="middle" font-size="18" font-weight="700" fill="#262626">BoardGateway · @SubscribeMessage</text>
  <line x1="270" y1="110" x2="270" y2="132" stroke="#336791" stroke-width="3" marker-end="url(#m-adb)"/>

  <rect x="40" y="138" width="460" height="62" rx="10" fill="#fff" stroke="#336791" stroke-width="2"/>
  <text x="270" y="166" text-anchor="middle" font-size="18" font-weight="800" fill="#245077">IoAdapter → Socket.IO v4 Server</text>
  <text x="270" y="190" text-anchor="middle" font-size="16" fill="#555">handshake · rooms · acks · auto-reconnect</text>
  <line x1="270" y1="202" x2="270" y2="224" stroke="#336791" stroke-width="3" marker-end="url(#m-adb)"/>

  <rect x="40" y="230" width="460" height="54" rx="10" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="270" y="264" text-anchor="middle" font-size="18" font-weight="800" fill="#1f6b40">Socket.IO v4 Client ✓  (wire-compatible)</text>

  <rect x="580" y="6" width="520" height="294" rx="14" fill="#fff7ef" stroke="#e08a1e" stroke-width="2.5"/>
  <text x="840" y="38" text-anchor="middle" font-size="21" font-weight="800" fill="#b85a2b">Swapped: WsAdapter (plain ws)</text>

  <rect x="610" y="54" width="460" height="54" rx="10" fill="#fff" stroke="#e08a1e" stroke-width="2"/>
  <text x="840" y="88" text-anchor="middle" font-size="18" font-weight="700" fill="#262626">BoardGateway · @SubscribeMessage</text>
  <line x1="840" y1="110" x2="840" y2="132" stroke="#b85a2b" stroke-width="3" marker-end="url(#m-ado)"/>

  <rect x="610" y="138" width="460" height="62" rx="10" fill="#fff" stroke="#e08a1e" stroke-width="2"/>
  <text x="840" y="166" text-anchor="middle" font-size="18" font-weight="800" fill="#b85a2b">WsAdapter (@nestjs/platform-ws)</text>
  <text x="840" y="190" text-anchor="middle" font-size="16" fill="#555">RFC 6455 · JSON { event, data } · no rooms/acks</text>

  <line x1="725" y1="202" x2="725" y2="224" stroke="#b85a2b" stroke-width="3" marker-end="url(#m-ado)"/>
  <line x1="955" y1="202" x2="955" y2="224" stroke="#c0392b" stroke-width="3" stroke-dasharray="5 4" marker-end="url(#m-adr)"/>

  <rect x="610" y="230" width="224" height="54" rx="10" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="722" y="263" text-anchor="middle" font-size="17" font-weight="800" fill="#1f6b40">Plain ws Client ✓</text>

  <rect x="846" y="230" width="224" height="54" rx="10" fill="#fdf0ee" stroke="#c0392b" stroke-width="2.5"/>
  <text x="958" y="263" text-anchor="middle" font-size="17" font-weight="800" fill="#a52a1d">Socket.IO Client ✗</text>
</svg>`;

/* Clean thin-stroke SVG icons for icards. */
const icoPlug = iconSvg('<path d="M12 22v-5"/><path d="M9 8V2"/><path d="M15 8V2"/><path d="M18 8v5a6 6 0 0 1-12 0V8Z"/>', '#336791');
const icoDoc = iconSvg('<path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8Z"/><path d="M14 2v6h6"/><path d="M8 13h8"/><path d="M8 17h6"/>', '#e08a1e');
const icoShield = iconSvg('<path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10Z"/><path d="M12 8v4"/><path d="M12 16h.01"/>', '#2f7d4f');

export const slides = lamDeck({ chuong: 'Chapter 10 — Real time and…', bai: '10.1' }, [
  {
    cover: true,
    t: 'WebSocket gateways<br>in NestJS',
    sub: '@WebSocketGateway · @SubscribeMessage ·<br>errors, validation &amp; Socket.IO vs ws adapters',
  },

  {
    t: 'What you will get from this lesson',
    to: true,
    giua: true,
    body: `${steps([
      `How Nest wraps WebSockets in a <b>gateway</b> — a provider you can inject into controllers`,
      `<b>Replies &amp; rooms</b>: return value as ack, ${c('{ event, data }')} responses, and resource-based rooms`,
      `<b>The error trap</b>: why throwing never sends an ack — and how to stop clients from hanging`,
      `<b>ValidationPipe on sockets</b>: why errors disappear silently, and the ${c('exceptionFactory')} fix`,
      `<b>Adapters</b> (${c('IoAdapter')} vs ${c('WsAdapter')}): why swapping Socket.IO for ${c('ws')} is a protocol choice`,
    ])}
${box('Scope of this lesson', 'WebSocket handshakes, Socket.IO internals, and room addressing are covered in Node.js Ch. 11. Here we focus strictly on <b>what Nest adds on top</b> — and where sockets behave differently from HTTP.', 'lam')}`,
  },

  {
    t: 'Everyday analogy: the station departure board',
    body: `${stationSvg()}
<p style="font-size:22px;margin:0">Nobody walks to the ticket counter every minute to ask “is my train late?”. The departure board updates itself, and you watch only the line for your platform.</p>
${two(
  box('Counter = HTTP controller', 'Still handles requests and changes state — and the <b>counter clerk updates the board</b>.', 'xanh'),
  box('Board = WebSocket gateway', 'Each platform is a <b>room</b> (<code class="i">phong:L1</code>); the station loudspeaker everyone hears is <code class="i">server.emit</code>.', ''),
)}`,
  },

  {
    t: 'Gateway vs Controller: same Nest, different transport',
    giua: true,
    body: `${bang(
      ['Aspect', 'HTTP Controller', 'WebSocket Gateway'],
      [
        ['Class decorator', c('@Controller(\'rooms\')'), c('@WebSocketGateway()')],
        ['Handler routing', `HTTP method + path (${c('@Post(\':id/status\')')})`, `Event name (${c('@SubscribeMessage(\'xem\')')})`],
        ['Reading input', `${c('@Param')}, ${c('@Body')}, ${c('@Query')}`, `${c('@MessageBody()')}, ${c('@ConnectedSocket()')}`],
        ['Return value', 'HTTP response body (200 / 201)', `<b>Ack</b> callback — or ${c('{ event, data }')}`],
        ['Server push', 'Cannot push without a request', `${c('@WebSocketServer()')} → ${c('server.to(room).emit')}`],
        ['Nest pipeline', 'DI, pipes, guards, interceptors, filters', 'Same DI &amp; primitives — <b>WS exception semantics</b>'],
      ],
      { co: 19, crit: true },
    )}
${box('Mental model', 'A gateway is a <b>Nest provider</b> bound to a WebSocket server instead of HTTP routes: inject services into it, and inject the gateway into controllers.', 'xanh')}`,
  },

  {
    t: 'Inside BoardGateway: decorators & lifecycle',
    body: `${ts(`@WebSocketGateway(Number(process.env.WS_PORT ?? 0) || undefined) // no port ⇒ share HTTP
export class BoardGateway implements OnGatewayInit, OnGatewayConnection, OnGatewayDisconnect {
  @WebSocketServer() server: Server;
  private readonly log = new Logger(BoardGateway.name);
  constructor(private readonly rooms: RoomsService) {}

  afterInit() { this.log.log('afterInit: server WebSocket đã tạo'); }
  handleConnection(c: Socket) {
    this.log.log(\`+ \${c.data.ten = c.handshake.query.ten} (\${this.server.engine.clientsCount} kết nối)\`);
  }
  handleDisconnect(c: Socket) { this.log.log(\`- \${c.data.ten}\`); }
}`, { sm: true, hl: [1, 3, 7, 8, 11] })}
${flow([
  { t: 'afterInit()', s: 'once when server exists', mau: '#336791' },
  { t: 'handleConnection', s: 'each socket connects', mau: '#2f7d4f' },
  { t: '@SubscribeMessage', s: 'events while open', mau: '#e08a1e' },
  { t: 'handleDisconnect', s: 'each socket closes', mau: '#b85a2b' },
], { h: 106, fs: 21 })}
${box('Port & auth rules', `${c('@WebSocketGateway()')} without a port shares HTTP (1 server, 1 TLS cert, 1 proxy rule; a separate port like ${c('41962')} is rarely worth it). Lesson 10.2 shows why ${c('handleConnection')} is the <b>wrong</b> place for auth.`, 'lam')}`,
  },

  {
    t: 'Three ways a gateway sends data back',
    body: `${ts(`@SubscribeMessage('ping')
ping(@MessageBody() data: unknown) {
  return { pong: data, luc: 'server' };           // 1) plain return ⇒ ack
}
@SubscribeMessage('hoi')
hoi() { return { event: 'tra-loi', data: { gio: 'server trả bằng một sự kiện khác' } }; }
@SubscribeMessage('xem')
xem(@MessageBody() phong: string, @ConnectedSocket() client: Socket) {
  void client.join(\`phong:\${phong}\`);             // 3) room per resource
  return this.rooms.get(phong);
}`, { sm: true, hl: [3, 6, 9] })}
${replyModesSvg()}`,
  },

  {
    t: 'HTTP changes state, the gateway broadcasts it',
    body: `${ts(`@Controller('rooms')
export class RoomsController {
  constructor(private readonly rooms: RoomsService, private readonly board: BoardGateway) {}
  @Post(':id/status') doi(@Param('id') id: string, @Body('trangThai') t: TrangThai) {
    const kq = this.rooms.set(id, t);
    this.board.phat(kq);           // server.to(\`phong:\${kq.id}\`).emit('trang-thai', kq)
    return kq;
  }
  @Post('thong-bao') thongBao(@Body('noiDung') noiDung: string) {
    this.board.server.emit('thong-bao', noiDung);  // every connected socket
    return { daGui: this.board.server.engine.clientsCount };
  }
}`, { sm: true, hl: [3, 6, 10] })}
${archSvg()}`,
  },

  {
    t: 'Real run: two clients, rooms & startup logs',
    body: `${term(`[An] ack ping: {"pong":42,"luc":"server"}
[An] xem L1 ⇒ {"id":"L1","trangThai":"TRONG"}
[Binh] xem L2 ⇒ {"id":"L2","trangThai":"TRONG"}
$ curl -X POST /rooms/L1/status -d '{"trangThai":"DANG_DUNG"}'
[An] nhận 'trang-thai': {"id":"L1","trangThai":"DANG_DUNG"}
$ curl -X POST /rooms/thong-bao -d '{"noiDung":"Bảo trì 22h"}'
[An] nhận 'thong-bao': "Bảo trì 22h"
[Binh] nhận 'thong-bao': "Bảo trì 22h"
201 {"daGui":2}
[An] nhận 'tra-loi': {"gio":"server trả bằng một sự kiện khác"}
[An] emit không callback ⇒ không có gì quay về`, { sm: true, title: 'clients (An → L1, Binh → L2) & curl', hl: [5, 7, 8, 11] })}
${term(`[Nest] LOG [BoardGateway] afterInit: server WebSocket đã tạo
[Nest] LOG [WebSocketsController] BoardGateway subscribed to the "ping" message +0ms
[Nest] LOG [NestApplication] Nest application successfully started +1ms
[Nest] LOG [BoardGateway] + An (1 kết nối)
[Nest] LOG [BoardGateway] + Binh (2 kết nối)
[Nest] LOG [BoardGateway] - An`, { sm: true, title: 'server log · Nest 12', hl: [2] })}
<p class="nho" style="margin:0">Notice line 2 in the server log: Nest prints every subscribed handler at startup — your fastest check that a handler registered.</p>`,
  },

  {
    t: 'Errors on a socket: WsException vs plain Error',
    body: `${ts(`@SubscribeMessage('loi')
loi(@MessageBody() kieu: string) {
  if (kieu === 'ws') throw new WsException('Phòng không tồn tại');
  throw new Error('lỗi nội bộ: mật khẩu DB = hunter2');
}`, { sm: true, hl: [3, 4] })}
${term(`[An] nhận 'exception': {"status":"error","message":"Phòng không tồn tại",
  "cause":{"pattern":"loi","data":"ws"}}
[An] nhận 'exception': {"status":"error","message":"Internal server error",
  "cause":{"pattern":"loi","data":"thuong"}}
[An] ack khi lỗi: "hết giờ chờ ack: operation has timed out"
—— log server
[Nest] ERROR [WsExceptionsHandler] Error: lỗi nội bộ: mật khẩu DB = hunter2
    at BoardGateway.loi (file:///home/sv/app/dist/b101/board.gateway.js:44:15)`, { sm: true, hl: [5, 7] })}
${two(
  box('WsException → forwarded', `Emits an ${c('exception')} event with your message + ${c('cause')} (echoes pattern &amp; client data). Never put secrets inside it.`, 'lam'),
  box('Other Error → masked', `Client only sees ${c('"Internal server error"')}; the DB password stays in the server log — no leak.`, 'xanh'),
)}`,
  },

  {
    t: 'The error trap: why emitWithAck hangs forever',
    body: `${errorTrackSvg()}
${vsd(
  `<p style="font-size:19px;margin:0"><b>1.</b> ${c('await socket.emitWithAck(\'loi\', \'ws\')')} with <b>no timeout</b></p>
<p style="font-size:19px;margin:8px 0 0"><b>2.</b> Throwing ${c('WsException')} for expected business errors (“room full”, “not found”)</p>
<p style="font-size:18px;margin:8px 0 0;color:#a52a1d">Throwing emits ${c('exception')}, never an ack → caller hangs.</p>`,
  `<p style="font-size:19px;margin:0"><b>1.</b> Always call ${c('socket.timeout(ms).emitWithAck(…)')} on clients</p>
<p style="font-size:19px;margin:8px 0 0"><b>2.</b> Return business errors <b>in the ack</b>: <span style="white-space:nowrap">${c('{ ok: false, error }')}</span></p>
<p style="font-size:18px;margin:8px 0 0;color:#1f6b40">Reserve thrown exceptions for unexpected bugs.</p>`,
)}`,
  },

  {
    t: 'Validation on a socket: same pipe, surprise result',
    body: `${ts(`export class DoiTrangThaiDto {
  @IsString() @Length(2, 10) phong: string;
  @IsIn(['TRONG', 'DANG_DUNG', 'BAO_TRI']) trangThai: 'TRONG' | 'DANG_DUNG' | 'BAO_TRI';
}
@UsePipes(new ValidationPipe())
@SubscribeMessage('doi')
doi(@MessageBody() dto: DoiTrangThaiDto) { … }`, { sm: true, hl: [5] })}
${term(`[An] doi hợp lệ ⇒ {"ok":true}
[An] nhận 'exception': {"status":"error","message":"Internal server error",
  "cause":{"pattern":"doi","data":{"phong":"L1","trangThai":"NO_TUNG","admin":true}}}
—— log server
[Nest] LOG [BoardGateway] + An (1 kết nối)
[Nest] LOG [BoardGateway] - An`, { sm: true, hl: [2] })}
${box('Why it went silent', `The pipe did reject ${c('NO_TUNG')}, but default ${c('ValidationPipe')} throws HTTP ${c('BadRequestException')}. The WebSocket filter does not recognise it — so it hides it as ${c('"Internal server error"')} and logs <b>nothing</b> on the server.`, 'do2')}`,
  },

  {
    t: 'Fixing ValidationPipe with exceptionFactory',
    body: `${pipeFlowSvg()}
${runTs(`const PIPE_WS = new ValidationPipe({
  exceptionFactory: (loi) =>
    new WsException(loi.map((e) => Object.values(e.constraints ?? {})).flat()),
});
@UsePipes(PIPE_WS)
@SubscribeMessage('doi')
doi(@MessageBody() dto: DoiTrangThaiDto) { … }`, `[An] doi hợp lệ ⇒ {"ok":true}
[An] nhận 'exception':
  ["trangThai must be one of the following values: TRONG, DANG_DUNG, BAO_TRI"]`, { sm: true, hl: [2, 3], hlOut: [3] })}`,
  },

  {
    t: 'Do global pipes apply to gateways?',
    body: `${ts(`// main.ts
if (process.env.PIPE_GLOBAL === '1') app.useGlobalPipes(new ValidationPipe());

// board.gateway.ts — no @UsePipes decorator on this handler
@SubscribeMessage('doi-tran')
doiTran(@MessageBody() dto: DoiTrangThaiDto) { return this.rooms.set(dto.phong, dto.trangThai); }`, { sm: true, hl: [2, 5] })}
${vsd(
  term(`$ # không pipe nào
[An] doi-tran sai kiểu ⇒
  {"id":"L1","trangThai":"NO_TUNG"}`, { sm: true, title: 'no pipe — invalid value saved!', hl: [3] }),
  term(`$ # PIPE_GLOBAL=1
[An] nhận 'exception': {"status":"error",
  "message":"Internal server error",…}
[An] doi-tran sai kiểu ⇒ "hết giờ chờ ack"`, { sm: true, title: 'global pipe — rejected', hl: [4] }),
  '✗ Without global pipe',
  '✓ With app.useGlobalPipes()',
)}
${box('Yes — in a normal Nest app', 'Global pipes <b>do</b> run for gateways in a standard app (still add a WS-aware factory/filter so clients see clear errors). Lesson 10.3 shows the exception: <b>hybrid apps</b>.', 'lam')}`,
  },

  {
    t: 'Swapping the adapter: IoAdapter vs WsAdapter',
    body: `${ts(`import { NestFactory } from '@nestjs/core';
import { WsAdapter } from '@nestjs/platform-ws';

const app = await NestFactory.create(AppModule, { logger: ['log', 'error', 'warn'] });
if (process.env.ADAPTER === 'ws') app.useWebSocketAdapter(new WsAdapter(app));
await app.listen(Number(process.env.PORT ?? 41961), '127.0.0.1');`, { sm: true, hl: [2, 5] })}
${adapterLayersSvg()}`,
  },

  {
    t: 'What breaks when you swap Socket.IO for ws',
    body: `${term(`> gửi {event:'ping', data:42}
[ws] nhận: {"event":"exception","data":{"status":"error","message":"Internal server error",…}}
[ws] nhận: {"pong":42,"luc":"server"}
> gửi {event:'xem', data:'L1'}
[ws] nhận: {"event":"exception","data":{"status":"error","message":"Internal server error",…}}
> gửi 'ping' (không phải JSON)
—— log server
[Nest] ERROR [WsExceptionsHandler] TypeError: Cannot read properties of undefined (reading 'query')
[Nest] ERROR [WsExceptionsHandler] TypeError: client.join is not a function
[Nest] ERROR [WsExceptionsHandler] TypeError: Cannot read properties of undefined (reading 'ten')
$ # client Socket.IO vào server ws thuần
[sio] connect_error: websocket error`, { sm: true, title: 'same BoardGateway running on WsAdapter', hl: [3, 8, 9, 12] })}
${cards([
  ['ping still answered', `Handler ran, but the return value arrived as a <b>plain JSON message</b> — no ack mechanism.`],
  ['Socket.IO APIs crashed', `No ${c('client.handshake')}, no ${c('client.join()')}, no ${c('client.data')} — rooms and query parsing broke.`],
  ['Incompatible protocol', `Non-JSON frames are dropped silently; a Socket.IO client fails with ${c('connect_error')}.`],
], 3)}`,
  },

  {
    t: 'Choosing once at the start: Socket.IO vs ws',
    giua: true,
    body: `${bang(
      ['Criterion', 'IoAdapter (Socket.IO — default)', 'WsAdapter (@nestjs/platform-ws)'],
      [
        ['Wire protocol', 'Socket.IO framing (needs Socket.IO client)', `Standard RFC 6455 WS + ${c('{ event, data }')} JSON`],
        ['Rooms &amp; acks', `Built in (${c('client.join')}, ${c('emitWithAck')})`, 'None — must build yourself'],
        ['Reconnect &amp; scale', 'Auto-reconnect + Redis adapter (10.2)', 'Manual reconnect &amp; pub/sub'],
        ['Memory / socket', 'Higher overhead per connection', 'Lighter — handles more raw sockets'],
        ['Client ecosystem', 'Web / mobile using matching major version', 'Any language, IoT, browser WebSocket'],
        ['Best fit', '<b>Most business web apps</b> (boards, chat)', 'IoT, non-JS clients, extreme connection counts'],
      ],
      { co: 19, crit: true, hl: [5] },
    )}
${box('Not a config switch', 'The adapter is part of your <b>wire contract</b> with the front-end. Choose once at project start — switching later rewrites both gateway code and every client.', 'xanh')}`,
  },

  {
    t: 'On the job: agree on 3 things before coding',
    giua: true,
    body: `<p style="margin:0;font-size:21px">Outsourcing projects often receive <b>“add realtime notifications”</b> as a one-line change request. Before writing a gateway, agree with the front-end team <b>in writing</b> on three things:</p>
${icards([
  [icoPlug, '1. Library & major version', `Lock transport &amp; major version: a <b>Socket.IO 4 client</b> talks only to a <b>Socket.IO 4 server</b>.`],
  [icoDoc, '2. Events & payloads', `Document every event &amp; payload. <b>AsyncAPI</b> is to events what OpenAPI is to HTTP.`],
  [icoShield, '3. Error convention', `Agree on expected errors: in the ack (<span style="white-space:nowrap">${c('{ ok: false }')}</span>) or via ${c('exception')} event.`],
], 3, { fs: 18 })}
${bang(
  ['Sample wiki event', 'Direction', 'Payload', 'Response / error'],
  [
    [c('doi'), 'Client → Server', c('{ phong, trangThai }'), `${c('{ ok: true }')} or ${c('exception')}`],
    [c('trang-thai'), 'Server → Room', c('{ id, trangThai }'), 'broadcast push (no ack)'],
  ],
  { co: 17, crit: true },
)}
${box('Save a week of debugging', 'You do not need heavy tooling on day one — even a <b>10-line event table in the team wiki</b> prevents days of “why is my event not arriving?”.', 'lam')}`,
  },

  {
    t: 'Exercise (15 min): "who is watching this room?"',
    body: `<p style="margin:0;font-size:20px">Add ${c('roi')} (leave room) and ${c('dem')} (count watchers via ${c('fetchSockets()')}). A malformed room code must return <span style="white-space:nowrap">${c('{ ok: false }')}</span> in the ack — never throw.</p>
${two(
  ts(`@SubscribeMessage('roi')
roi(@MessageBody() phong: string,
    @ConnectedSocket() client: Socket) {
  void client.leave(\`phong:\${phong}\`);
  return { ok: true };
}
@SubscribeMessage('dem')
async dem(@MessageBody() phong: unknown) {
  if (typeof phong !== 'string' || !/^L\\d{1,2}$/.test(phong))
    return { ok: false, loi: 'MA_PHONG_SAI' };
  const s = await this.server.in(\`phong:\${phong}\`).fetchSockets();
  return { ok: true, phong, dangXem: s.length };
}`, { sm: true, hl: [9, 10, 11] }),
  term(`dem L1 ⇒
  {"ok":true,"phong":"L1","dangXem":2}
[Binh] roi L1 ⇒ {"ok":true}
dem L1 ⇒
  {"ok":true,"phong":"L1","dangXem":1}
dem 'L1; DROP' ⇒
  {"ok":false,"loi":"MA_PHONG_SAI"}`, { sm: true, title: 'real test run', hl: [2, 5, 7] }),
  'r64',
)}
${box('Why fetchSockets() instead of adapter.rooms.get(room).size?', `The local map only counts sockets in <b>this</b> Node process. With the Redis adapter (Lesson 10.2), ${c('fetchSockets()')} queries <b>every</b> app instance.`, 'xanh')}`,
  },

  {
    t: 'Check yourself',
    to: true,
    giua: true,
    body: `<ol>
<li>How is a Nest <b>gateway</b> different from a controller — and how does a controller push updates to sockets?</li>
<li>A client awaits ${c('emitWithAck')} and <b>hangs</b> when the handler throws. Why — and what two rules fix it?</li>
<li>Does ${c('ValidationPipe')} give useful errors on sockets by default, and can you swap Socket.IO for ${c('ws')} via config?</li>
</ol>
${box('Answers', `<div style="font-size:19px;line-height:1.38"><b>1)</b> A gateway is a provider bound to a WebSocket server (event-keyed handlers, return = ack); inject it into controllers to push after HTTP writes.<br><b>2)</b> Throwing emits ${c('exception')}, never an ack → always use ${c('socket.timeout(ms).emitWithAck')} and return business errors inside the ack.<br><b>3)</b> No — default ${c('ValidationPipe')} throws HTTP ${c('BadRequestException')} ⇒ silent <span style="white-space:nowrap">${c('"Internal server error"')}</span> (use ${c('exceptionFactory ⇒ WsException')}); Socket.IO vs ${c('ws')} are not wire-compatible, so choose early.</div>`, 'xanh')}`,
  },

  {
    t: 'Summary & key terms',
    body: `<div style="display:flex;flex-wrap:wrap;gap:8px;font-size:19px">
${kw('Gateway', '@WebSocketGateway() provider')}
${kw('@SubscribeMessage', 'return value = ack')}
${kw('@WebSocketServer', 'underlying Server')}
${kw('WsException', 'forwarded as exception event')}
${kw('Adapter', 'IoAdapter vs WsAdapter')}
</div>
<ul style="font-size:22px">
<li><b>Gateway = provider</b>: inject services into it; inject it into controllers to broadcast after HTTP updates</li>
<li><b>Return value = ack</b>; ${c('{ event, data }')} emits a named event; name rooms after resources (${c('phong:<id>')})</li>
<li><b>Errors never produce an ack</b> ⇒ set client timeouts and return business errors inside the ack</li>
<li><b>ValidationPipe</b> on sockets needs ${c('exceptionFactory ⇒ WsException')}; global pipes apply in normal apps</li>
<li><b>The adapter is a protocol choice</b>, not a config switch — pick Socket.IO or ${c('ws')} at the start</li>
</ul>
${box('Next: Lesson 10.2 — Auth, rooms & Redis adapter', `Why ${c('handleConnection')} is the wrong place for authentication, securing room joins, and scaling across multiple instances with Redis.`, 'lam')}`,
  },
]);
