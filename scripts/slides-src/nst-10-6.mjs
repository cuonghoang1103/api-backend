/**
 * nst-10-6 — NestJS · Chapter 10 · Lesson 10.6 "Project milestone 10: one real-time feature in your project" (slide EN, kiểu FU).
 * Nguồn: ngu-canh/bai-web.html (10.6 — Milestone 10: a live availability board in lab-booking).
 * Mã và output Vitest/terminal chép sát kết quả chạy thật trong bài web.
 */
import { lamDeck, ts, term, runTs, bang, two, cot, box, steps, cards, icards, iconSvg, vsd, c } from './_nst-chung.mjs';

export const deck = {
  key: 'nst-10-6',
  code: 'NEST 10.6',
  title: 'Milestone 10: a live room availability board',
  sub: 'WebSockets · Redis pub/sub · global guard traps in lab-booking',
};

/* ── Icon SVG nét mảnh (24×24, 1 màu nhấn) ── */
const icShield = iconSvg('<path d="M12 2l8 4v6c0 5-3.5 9-8 10-4.5-1-8-5-8-10V6l8-4z"/><path d="M9 12l2 2 4-4"/>', '#336791');
const icCamera = iconSvg('<rect x="3" y="6" width="18" height="13" rx="2"/><circle cx="12" cy="12.5" r="3"/><path d="M8 6l1.5-2h5L16 6"/>', '#e08a1e');
const icTarget = iconSvg('<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1.5"/>', '#2f7d4f');
const icEyeOff = iconSvg('<path d="M3 3l18 18"/><path d="M10.6 10.6a2 2 0 002.8 2.8"/><path d="M9.9 5.1A10 10 0 0121 12c-1 2.2-2.6 4-4.7 5.1"/><path d="M6.3 6.3C4.4 7.6 3.5 9.7 3 12c1.8 3.8 5.2 6 9 6 1.2 0 2.4-.2 3.5-.7"/>', '#c0392b');
const icNodes  = iconSvg('<circle cx="5" cy="12" r="3"/><circle cx="19" cy="6" r="3"/><circle cx="19" cy="18" r="3"/><path d="M8 11l8-4M8 13l8 4"/>', '#b85a2b');
const icCheck  = iconSvg('<circle cx="12" cy="12" r="9"/><path d="M8 12l3 3 5-6"/>', '#2f7d4f');
const icBell   = iconSvg('<path d="M18 8a6 6 0 10-12 0c0 7-3 8-3 8h18s-3-1-3-8"/><path d="M10 20a2 2 0 004 0"/>', '#e08a1e');
const icBug    = iconSvg('<rect x="8" y="6" width="8" height="12" rx="4"/><path d="M4 10h4M16 10h4M4 15h4M16 15h4M9 6L7 3M15 6l2-3"/>', '#c0392b');

/* ── SVG 1: Ví dụ đời thường — F5 polling vs bảng phòng trực tiếp AL-201 ── */
const boardSvg = () => `<svg viewBox="0 0 1110 295" width="1110" height="295" font-family="Arial">
  <defs>
    <marker id="arR" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#c0392b"/></marker>
    <marker id="arG" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#2f7d4f"/></marker>
  </defs>
  <rect x="10" y="8" width="515" height="278" rx="14" fill="#fdf0ee" stroke="#c0392b" stroke-width="2.5"/>
  <text x="267" y="42" text-anchor="middle" font-size="22" font-weight="800" fill="#a52a1d">Without real-time (press F5)</text>
  <rect x="35" y="76" width="145" height="120" rx="10" fill="#fff" stroke="#c0392b" stroke-width="2"/>
  <text x="107" y="122" text-anchor="middle" font-size="20" font-weight="700" fill="#333">Student</text>
  <text x="107" y="150" text-anchor="middle" font-size="16" fill="#666">watches AL-201</text>
  <text x="107" y="176" text-anchor="middle" font-size="16" font-weight="700" fill="#c0392b">hits F5 again</text>
  <rect x="345" y="76" width="155" height="120" rx="10" fill="#fff" stroke="#c0392b" stroke-width="2"/>
  <text x="422" y="126" text-anchor="middle" font-size="20" font-weight="700" fill="#333">API server</text>
  <text x="422" y="156" text-anchor="middle" font-size="16" fill="#666">waits to be asked</text>
  <line x1="184" y1="106" x2="338" y2="106" stroke="#c0392b" stroke-width="3" marker-end="url(#arR)"/>
  <text x="261" y="96" text-anchor="middle" font-size="16" font-weight="700" fill="#a52a1d">F5 · GET?</text>
  <line x1="184" y1="142" x2="338" y2="142" stroke="#c0392b" stroke-width="3" stroke-dasharray="6 5" marker-end="url(#arR)"/>
  <text x="261" y="133" text-anchor="middle" font-size="16" font-weight="700" fill="#a52a1d">F5 · GET?</text>
  <line x1="338" y1="176" x2="188" y2="176" stroke="#c0392b" stroke-width="3" marker-end="url(#arR)"/>
  <text x="261" y="198" text-anchor="middle" font-size="16" fill="#555">stale screen → 409</text>
  <text x="267" y="256" text-anchor="middle" font-size="18" font-weight="700" fill="#a52a1d">Room looks free until you manually refresh</text>

  <rect x="585" y="8" width="515" height="278" rx="14" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="842" y="42" text-anchor="middle" font-size="22" font-weight="800" fill="#1f6b40">Live room board (Room AL-201)</text>
  <rect x="610" y="64" width="275" height="154" rx="10" fill="#fff" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="747" y="90" text-anchor="middle" font-size="17" font-weight="800" fill="#1f6b40">ROOM AL-201 · LIVE SLOTS</text>
  <rect x="626" y="102" width="243" height="30" rx="6" fill="#fff3c4" stroke="#e08a1e" stroke-width="1.5"/>
  <text x="747" y="123" text-anchor="middle" font-size="16" font-family="Menlo,monospace" font-weight="700" fill="#9a4a12">08:00  PENDING</text>
  <rect x="626" y="139" width="243" height="30" rx="6" fill="#e8f5ee" stroke="#2f7d4f" stroke-width="1.5"/>
  <text x="747" y="160" text-anchor="middle" font-size="16" font-family="Menlo,monospace" font-weight="700" fill="#1f6b40">10:00  APPROVED</text>
  <rect x="626" y="176" width="243" height="30" rx="6" fill="#eef4fa" stroke="#336791" stroke-width="1.5"/>
  <text x="747" y="197" text-anchor="middle" font-size="16" font-family="Menlo,monospace" font-weight="700" fill="#245077">13:00  CANCELLED</text>
  <line x1="890" y1="140" x2="950" y2="140" stroke="#2f7d4f" stroke-width="3.5" marker-end="url(#arG)"/>
  <text x="920" y="126" text-anchor="middle" font-size="16" font-weight="800" fill="#1f6b40">slot</text>
  <rect x="958" y="88" width="124" height="104" rx="10" fill="#fff" stroke="#2f7d4f" stroke-width="2"/>
  <text x="1020" y="134" text-anchor="middle" font-size="18" font-weight="700" fill="#333">Watchers</text>
  <text x="1020" y="162" text-anchor="middle" font-size="16" fill="#1f6b40">zero F5</text>
  <text x="842" y="256" text-anchor="middle" font-size="18" font-weight="700" fill="#1f6b40">Slots appear, approve, or free up live</text>
</svg>`;

/* ── SVG 2: Kiến trúc tách rời Bookings → EventEmitter2 → Realtime → Redis ── */
const archSvg = () => `<svg viewBox="0 0 1110 310" width="1110" height="310" font-family="Arial">
  <defs>
    <marker id="arB" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#b85a2b"/></marker>
  </defs>
  <rect x="10" y="16" width="210" height="96" rx="12" fill="#fff7ef" stroke="#e08a1e" stroke-width="2.5"/>
  <text x="115" y="56" text-anchor="middle" font-size="20" font-weight="800" fill="#b85a2b">HTTP request</text>
  <text x="115" y="86" text-anchor="middle" font-size="16" font-family="Menlo,monospace" fill="#555">POST /bookings</text>

  <rect x="266" y="16" width="246" height="96" rx="12" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <text x="389" y="56" text-anchor="middle" font-size="20" font-weight="800" fill="#245077">BookingsService</text>
  <text x="389" y="86" text-anchor="middle" font-size="16" fill="#555">DB commit FIRST</text>

  <rect x="558" y="16" width="250" height="96" rx="12" fill="#fff7ef" stroke="#b85a2b" stroke-width="2.5"/>
  <text x="683" y="56" text-anchor="middle" font-size="20" font-weight="800" fill="#b85a2b">EventEmitter2</text>
  <text x="683" y="86" text-anchor="middle" font-size="16" font-family="Menlo,monospace" fill="#555">BookingSlotChanged</text>

  <rect x="854" y="16" width="246" height="96" rx="12" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="977" y="56" text-anchor="middle" font-size="20" font-weight="800" fill="#1f6b40">RealtimeListener</text>
  <text x="977" y="86" text-anchor="middle" font-size="16" font-family="Menlo,monospace" fill="#555">@OnEvent</text>

  <line x1="222" y1="64" x2="260" y2="64" stroke="#b85a2b" stroke-width="3" marker-end="url(#arB)"/>
  <line x1="514" y1="64" x2="552" y2="64" stroke="#b85a2b" stroke-width="3" marker-end="url(#arB)"/>
  <line x1="810" y1="64" x2="848" y2="64" stroke="#b85a2b" stroke-width="3" marker-end="url(#arB)"/>

  <line x1="977" y1="114" x2="977" y2="188" stroke="#b85a2b" stroke-width="3" marker-end="url(#arB)"/>
  <text x="990" y="156" font-size="16" font-weight="700" fill="#b85a2b">gw.phat()</text>

  <rect x="750" y="196" width="350" height="96" rx="12" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="925" y="236" text-anchor="middle" font-size="20" font-weight="800" fill="#1f6b40">AvailabilityGateway</text>
  <text x="925" y="266" text-anchor="middle" font-size="16" font-family="Menlo,monospace" fill="#555">server?.to('room:1')</text>

  <rect x="408" y="196" width="272" height="96" rx="12" fill="#fdf0ee" stroke="#c0392b" stroke-width="2.5"/>
  <text x="544" y="236" text-anchor="middle" font-size="20" font-weight="800" fill="#a52a1d">Redis Pub/Sub</text>
  <text x="544" y="266" text-anchor="middle" font-size="16" fill="#555">Socket.IO Redis adapter</text>

  <rect x="10" y="196" width="328" height="96" rx="12" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <text x="174" y="236" text-anchor="middle" font-size="20" font-weight="800" fill="#245077">Room watchers</text>
  <text x="174" y="266" text-anchor="middle" font-size="16" fill="#555">API #1 &amp; API #2 receive 'slot'</text>

  <line x1="748" y1="244" x2="686" y2="244" stroke="#b85a2b" stroke-width="3" marker-end="url(#arB)"/>
  <text x="717" y="232" text-anchor="middle" font-size="16" font-weight="700" fill="#b85a2b">emit</text>
  <line x1="406" y1="244" x2="344" y2="244" stroke="#b85a2b" stroke-width="3" marker-end="url(#arB)"/>
  <text x="375" y="232" text-anchor="middle" font-size="16" font-weight="700" fill="#b85a2b">fan-out</text>
</svg>`;

/* ── SVG 3: Cổng xác thực lúc bắt tay (WsAuth) ── */
const handshakeSvg = () => `<svg viewBox="0 0 1110 148" width="1110" height="148" font-family="Arial">
  <defs>
    <marker id="arH" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#b85a2b"/></marker>
    <marker id="arHG" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#2f7d4f"/></marker>
    <marker id="arHR" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#c0392b"/></marker>
  </defs>
  <rect x="6" y="34" width="214" height="80" rx="10" fill="#fff7ef" stroke="#e08a1e" stroke-width="2.5"/>
  <text x="113" y="68" text-anchor="middle" font-size="19" font-weight="800" fill="#b85a2b">Socket handshake</text>
  <text x="113" y="96" text-anchor="middle" font-size="16" font-family="Menlo,monospace" fill="#555">auth: { token }</text>

  <line x1="222" y1="74" x2="262" y2="74" stroke="#b85a2b" stroke-width="3" marker-end="url(#arH)"/>

  <rect x="268" y="26" width="380" height="96" rx="10" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <text x="458" y="60" text-anchor="middle" font-size="19" font-weight="800" fill="#245077">server.use(auth.middleware())</text>
  <text x="458" y="88" text-anchor="middle" font-size="16" fill="#404040">1) Verify JWT signature &amp; exp</text>
  <text x="458" y="110" text-anchor="middle" font-size="16" fill="#404040">2) Check DB u.tokenVersion === p.ver</text>

  <line x1="650" y1="54" x2="718" y2="38" stroke="#2f7d4f" stroke-width="3" marker-end="url(#arHG)"/>
  <line x1="650" y1="94" x2="718" y2="110" stroke="#c0392b" stroke-width="3" marker-end="url(#arHR)"/>

  <rect x="726" y="6" width="378" height="60" rx="10" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="915" y="33" text-anchor="middle" font-size="18" font-weight="800" fill="#1f6b40">✓ next() → connected</text>
  <text x="915" y="55" text-anchor="middle" font-size="16" fill="#555">client.data.user &amp; exp saved</text>

  <rect x="726" y="82" width="378" height="60" rx="10" fill="#fdf0ee" stroke="#c0392b" stroke-width="2.5"/>
  <text x="915" y="109" text-anchor="middle" font-size="18" font-weight="800" fill="#a52a1d">✗ next(Error('unauthorized'))</text>
  <text x="915" y="131" text-anchor="middle" font-size="16" fill="#555">connect_error · 0 s in connected state</text>
</svg>`;

/* ── SVG 4: Nhiều bản API qua Redis adapter ── */
const redisSvg = () => `<svg viewBox="0 0 1110 185" width="1110" height="185" font-family="Arial">
  <defs>
    <marker id="arM" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#b85a2b"/></marker>
  </defs>
  <rect x="10" y="18" width="320" height="148" rx="12" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <text x="170" y="54" text-anchor="middle" font-size="21" font-weight="800" fill="#245077">API Instance #1</text>
  <text x="170" y="88" text-anchor="middle" font-size="17" fill="#333">An sends POST /bookings</text>
  <text x="170" y="118" text-anchor="middle" font-size="16" font-family="Menlo,monospace" fill="#245077">BookingSlotChanged</text>
  <text x="170" y="146" text-anchor="middle" font-size="16" fill="#555">→ server.to('room:1').emit()</text>

  <rect x="420" y="32" width="270" height="120" rx="14" fill="#fdf0ee" stroke="#c0392b" stroke-width="3"/>
  <text x="555" y="76" text-anchor="middle" font-size="22" font-weight="800" fill="#a52a1d">Redis Pub/Sub</text>
  <text x="555" y="106" text-anchor="middle" font-size="16" font-family="Menlo,monospace" fill="#555">ganRedisAdapter()</text>
  <text x="555" y="132" text-anchor="middle" font-size="16" fill="#555">syncs rooms across nodes</text>

  <rect x="780" y="18" width="320" height="148" rx="12" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="940" y="54" text-anchor="middle" font-size="21" font-weight="800" fill="#1f6b40">API Instance #2</text>
  <text x="940" y="88" text-anchor="middle" font-size="17" fill="#333">Binh / Lan watches room:1</text>
  <text x="940" y="118" text-anchor="middle" font-size="16" font-family="Menlo,monospace" fill="#1f6b40">socket.on('slot')</text>
  <text x="940" y="146" text-anchor="middle" font-size="16" font-weight="700" fill="#1f6b40">receives PENDING live!</text>

  <line x1="334" y1="92" x2="412" y2="92" stroke="#b85a2b" stroke-width="3.5" marker-end="url(#arM)"/>
  <text x="373" y="80" text-anchor="middle" font-size="16" font-weight="700" fill="#b85a2b">PUB</text>
  <line x1="694" y1="92" x2="772" y2="92" stroke="#b85a2b" stroke-width="3.5" marker-end="url(#arM)"/>
  <text x="733" y="80" text-anchor="middle" font-size="16" font-weight="700" fill="#b85a2b">SUB</text>
</svg>`;

/* ── SVG 5: Bẫy #1 — APP_GUARD chạy cho cả HTTP và WS ── */
const guardTrapSvg = () => `<svg viewBox="0 0 1110 218" width="1110" height="218" font-family="Arial">
  <defs>
    <marker id="arTG" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#2f7d4f"/></marker>
    <marker id="arTR" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#c0392b"/></marker>
  </defs>
  <rect x="10" y="49" width="270" height="120" rx="12" fill="#fff7ef" stroke="#e08a1e" stroke-width="3"/>
  <text x="145" y="91" text-anchor="middle" font-size="22" font-weight="800" fill="#b85a2b">APP_GUARD</text>
  <text x="145" y="121" text-anchor="middle" font-size="17" font-family="Menlo,monospace" fill="#404040">JwtAuthGuard</text>
  <text x="145" y="147" text-anchor="middle" font-size="17" font-family="Menlo,monospace" fill="#404040">PermGuard</text>

  <line x1="284" y1="86" x2="364" y2="52" stroke="#2f7d4f" stroke-width="3" marker-end="url(#arTG)"/>
  <line x1="284" y1="132" x2="364" y2="166" stroke="#c0392b" stroke-width="3" marker-end="url(#arTR)"/>

  <rect x="372" y="8" width="728" height="88" rx="12" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="394" y="40" font-size="19" font-weight="800" fill="#1f6b40">ctx.getType() === 'http'</text>
  <text x="646" y="40" font-size="17" fill="#404040">→ HTTP controller route</text>
  <text x="394" y="74" font-size="17" font-family="Menlo,monospace" fill="#333">switchToHttp().getRequest().headers.authorization  ✓ OK</text>

  <rect x="372" y="114" width="728" height="96" rx="12" fill="#fdf0ee" stroke="#c0392b" stroke-width="2.5"/>
  <text x="394" y="146" font-size="19" font-weight="800" fill="#a52a1d">ctx.getType() === 'ws'</text>
  <text x="646" y="146" font-size="17" fill="#404040">→ @SubscribeMessage('watch-room')</text>
  <text x="394" y="176" font-size="17" font-family="Menlo,monospace" fill="#a52a1d">getRequest() returns Socket → .headers is undefined → TypeError!</text>
  <text x="394" y="200" font-size="16" font-weight="700" fill="#a52a1d">WsExceptionsHandler emits 'exception', no ack → client times out (5000 ms)</text>
</svg>`;

/* ── SVG 6: Bẫy #2 — ThrottlerGuard dùng chung 1 xô "undefined" ── */
const throttleSvg = () => `<svg viewBox="0 0 1110 184" width="1110" height="184" font-family="Arial">
  <defs>
    <marker id="arXR" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#c0392b"/></marker>
    <marker id="arXG" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#2f7d4f"/></marker>
  </defs>
  <rect x="8" y="4" width="566" height="176" rx="12" fill="#fdf0ee" stroke="#c0392b" stroke-width="2.5"/>
  <text x="291" y="32" text-anchor="middle" font-size="19" font-weight="800" fill="#a52a1d">✗ Default ThrottlerGuard (tracks req.ip)</text>
  <rect x="22" y="48" width="180" height="50" rx="8" fill="#fff" stroke="#c0392b" stroke-width="2"/>
  <text x="112" y="70" text-anchor="middle" font-size="17" font-weight="700" fill="#333">User A · 60 msgs</text>
  <text x="112" y="91" text-anchor="middle" font-size="16" font-family="Menlo,monospace" fill="#c0392b">req.ip = undef</text>
  <rect x="22" y="112" width="180" height="50" rx="8" fill="#fff" stroke="#c0392b" stroke-width="2"/>
  <text x="112" y="134" text-anchor="middle" font-size="17" font-weight="700" fill="#333">User B · 60 msgs</text>
  <text x="112" y="155" text-anchor="middle" font-size="16" font-family="Menlo,monospace" fill="#c0392b">req.ip = undef</text>
  <line x1="204" y1="73" x2="250" y2="98" stroke="#c0392b" stroke-width="2.5" marker-end="url(#arXR)"/>
  <line x1="204" y1="137" x2="250" y2="112" stroke="#c0392b" stroke-width="2.5" marker-end="url(#arXR)"/>
  <rect x="256" y="48" width="304" height="116" rx="10" fill="#fff" stroke="#c0392b" stroke-width="2.5"/>
  <text x="408" y="76" text-anchor="middle" font-size="18" font-weight="800" fill="#a52a1d">ONE bucket: "undefined"</text>
  <text x="408" y="104" text-anchor="middle" font-size="17" fill="#404040">100 msgs/min for WHOLE server</text>
  <text x="408" y="132" text-anchor="middle" font-size="16" font-family="Menlo,monospace" font-weight="700" fill="#c0392b">a:50 · b:50 · loi:20</text>
  <text x="408" y="154" text-anchor="middle" font-size="16" fill="#666">both users blocked together</text>

  <rect x="592" y="4" width="510" height="176" rx="12" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="847" y="32" text-anchor="middle" font-size="19" font-weight="800" fill="#1f6b40">✓ HttpThrottlerGuard</text>
  <rect x="608" y="50" width="218" height="112" rx="10" fill="#fff" stroke="#2f7d4f" stroke-width="2"/>
  <text x="717" y="84" text-anchor="middle" font-size="18" font-weight="700" fill="#1f6b40">shouldSkip(ctx)</text>
  <text x="717" y="114" text-anchor="middle" font-size="16" font-family="Menlo,monospace" fill="#333">getType() !== 'http'</text>
  <text x="717" y="142" text-anchor="middle" font-size="16" fill="#555">skips WS</text>
  <line x1="828" y1="106" x2="862" y2="106" stroke="#2f7d4f" stroke-width="3" marker-end="url(#arXG)"/>
  <rect x="868" y="50" width="218" height="112" rx="10" fill="#fff" stroke="#2f7d4f" stroke-width="2"/>
  <text x="977" y="84" text-anchor="middle" font-size="17" font-weight="800" fill="#1f6b40">WS: 120 / 120 ok</text>
  <text x="977" y="114" text-anchor="middle" font-size="16" font-family="Menlo,monospace" font-weight="700" fill="#1f6b40">a:60 · b:60 · loi:0</text>
  <text x="977" y="142" text-anchor="middle" font-size="16" fill="#555">HTTP still limited</text>
</svg>`;

/* ── SVG 7: Chạy thật 2 bản API (cổng 41993 & 41994) ── */
const demoSvg = () => `<svg viewBox="0 0 1110 158" width="1110" height="158" font-family="Arial">
  <defs>
    <marker id="arD" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#b85a2b"/></marker>
    <marker id="arDG" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#2f7d4f"/></marker>
    <marker id="arDR" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#c0392b"/></marker>
  </defs>
  <rect x="8" y="14" width="212" height="130" rx="10" fill="#fff7ef" stroke="#e08a1e" stroke-width="2.5"/>
  <text x="114" y="48" text-anchor="middle" font-size="19" font-weight="800" fill="#b85a2b">An · curl</text>
  <text x="114" y="78" text-anchor="middle" font-size="16" font-family="Menlo,monospace" fill="#333">1) POST → 201</text>
  <text x="114" y="106" text-anchor="middle" font-size="16" font-family="Menlo,monospace" fill="#c0392b">2) dup → 409</text>
  <text x="114" y="130" text-anchor="middle" font-size="16" fill="#666">(0 socket msgs)</text>

  <line x1="222" y1="78" x2="262" y2="78" stroke="#b85a2b" stroke-width="3" marker-end="url(#arD)"/>

  <rect x="268" y="24" width="194" height="110" rx="10" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <text x="365" y="64" text-anchor="middle" font-size="19" font-weight="800" fill="#245077">API Instance 1</text>
  <text x="365" y="96" text-anchor="middle" font-size="17" font-family="Menlo,monospace" fill="#245077">:41993</text>
  <text x="365" y="122" text-anchor="middle" font-size="16" fill="#555">writes DB + emits</text>

  <line x1="464" y1="78" x2="504" y2="78" stroke="#b85a2b" stroke-width="3" marker-end="url(#arD)"/>

  <rect x="510" y="34" width="134" height="90" rx="10" fill="#fdf0ee" stroke="#c0392b" stroke-width="2.5"/>
  <text x="577" y="74" text-anchor="middle" font-size="19" font-weight="800" fill="#a52a1d">Redis</text>
  <text x="577" y="102" text-anchor="middle" font-size="16" fill="#555">pub/sub</text>

  <line x1="646" y1="78" x2="686" y2="78" stroke="#b85a2b" stroke-width="3" marker-end="url(#arD)"/>

  <rect x="692" y="24" width="194" height="110" rx="10" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <text x="789" y="64" text-anchor="middle" font-size="19" font-weight="800" fill="#245077">API Instance 2</text>
  <text x="789" y="96" text-anchor="middle" font-size="17" font-family="Menlo,monospace" fill="#245077">:41994</text>
  <text x="789" y="122" text-anchor="middle" font-size="16" fill="#555">pushes to room:1</text>

  <line x1="888" y1="54" x2="928" y2="46" stroke="#2f7d4f" stroke-width="3" marker-end="url(#arDG)"/>
  <line x1="888" y1="104" x2="928" y2="114" stroke="#c0392b" stroke-width="2.5" stroke-dasharray="5 4" marker-end="url(#arDR)"/>

  <rect x="934" y="10" width="168" height="68" rx="10" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="1018" y="38" text-anchor="middle" font-size="17" font-weight="800" fill="#1f6b40">Lan's tab ✓</text>
  <text x="1018" y="62" text-anchor="middle" font-size="16" fill="#1f6b40">gets PENDING</text>

  <rect x="934" y="88" width="168" height="62" rx="10" fill="#fdf0ee" stroke="#c0392b" stroke-width="2"/>
  <text x="1018" y="114" text-anchor="middle" font-size="16" font-weight="800" fill="#a52a1d">No token ✗</text>
  <text x="1018" y="138" text-anchor="middle" font-size="16" fill="#a52a1d">unauthorized</text>
</svg>`;

export const slides = lamDeck({ chuong: 'Chapter 10 — Real time and…', bai: '10.6' }, [
  {
    cover: true,
    t: 'Milestone 10: a live room<br>availability board',
    sub: 'Adding one real-time feature to lab-booking —<br>WebSockets, Redis pub/sub, and two global-guard traps.',
  },

  {
    t: 'Milestone goal: the 6 pass criteria',
    body: icards([
      [icShield, '1. Reject bad handshakes', `Reject missing token, revoked ${c('tokenVersion')}, and any foreign ${c('Origin')}.`],
      [icCamera, '2. Snapshot + error in ack', `${c('watch-room')} returns current slots; unknown room ⇒ ${c('{ ok: false, error }')}.`],
      [icTarget, '3. Room targeting only', `Create / approve / cancel emits ${c('slot')} to that room; other rooms &amp; 409 get nothing.`],
      [icEyeOff, '4. Zero private data', `Payloads never contain ${c('userId')}, ${c('studentCode')}, or booking ${c('note')}.`],
      [icNodes,  '5. Works across instances', 'Two API nodes via Redis: book on instance 1, socket on instance 2 sees it live.'],
      [icCheck,  '6. Milestone 9 stays green', 'All <b>42 tests</b> from 9.5 still pass alongside 5 new real-time e2e tests.'],
    ], 3, { fs: 18 }) +
    box('Starting point (Lesson 9.5)', `We build on Milestone 9 (42 passing tests, ${c('BookingStatusChanged')}, Redis, split API/worker) using everything from 10.1–10.5 — and tests immediately expose two global enhancers never written for sockets.`, 'lam'),
  },

  {
    t: 'Everyday example first: a live room board',
    body: boardSvg() +
    `<p style="font-size:21px;margin:0">Like an airport departure board, a student looking at room <b>AL-201</b> sees slots appear, become <b>APPROVED</b>, or free up again without ever pressing <b>F5</b>.</p>` +
    two(
      box('Why push beats refresh', 'Changes arrive in milliseconds — far fewer wasted requests and fewer <b>409 Conflict</b> surprises from stale screens.', 'xanh'),
      box('Why it must stay public-safe', 'Anyone logged in can watch AL-201, so the board shows <b>time &amp; status only</b> — never who booked it or their private note.', 'lam'),
    ),
  },

  {
    t: 'Architecture: decoupled event-to-socket pipeline',
    body: archSvg() +
    two(
      box('Loose coupling', `${c('BookingsModule')} never imports WebSockets or ${c('AvailabilityGateway')} — it only emits an event.`, 'xanh'),
      box('Best-effort live board', `Emitted <b>after</b> DB commit via plain ${c('emit()')}: a failing realtime listener must never fail a valid booking.`, 'lam'),
    ),
  },

  {
    t: 'Step 1 — Add WS_ORIGINS & update schema test',
    body: `<p style="font-size:21px;margin:0">HTTP CORS does <b>not</b> block WebSocket transport, so the gateway validates ${c('Origin')} itself from ${c('WS_ORIGINS')}:</p>` +
    runTs(
      `// env.schema.ts — allowed origins for WebSocket upgrades\n` +
      `WS_ORIGINS: z.string().default('http://localhost:5173')\n` +
      `  .transform((s) => s.split(',').map((x) => x.trim())),`,
      ` FAIL  |unit| src/config/env.schema.spec.ts > EnvSchema của lab-booking > dev: mặc định đủ\n` +
      `AssertionError: expected { NODE_ENV: 'development', …(14) } to deeply equal { …(13) }\n` +
      `- Expected   + Received\n` +
      `     "TRUST_PROXY": 0,\n` +
      `+   "WS_ORIGINS": [\n` +
      `+     "http://localhost:5173",\n` +
      `+   ],\n` +
      ` Test Files  1 failed | 9 passed (10)\n` +
      `      Tests  1 failed | 46 passed | 1 skipped (48)`,
      { sm: true, hl: [2, 3], hlOut: [5, 6, 7] },
    ) +
    box('Good failure!', `The Milestone 5 schema test pins every default env key, so adding ${c('WS_ORIGINS')} turns it red right away — update the expected object to confirm the new default.`, 'xanh'),
  },

  {
    t: 'Step 2 — A public-safe event: BookingSlotChanged',
    body: ts(
      `// booking.events.ts — other modules listen by name, never import BookingsService\n` +
      `export class BookingStatusChanged {\n` +
      `  static readonly TEN = 'booking.status-changed';\n` +
      `  constructor(readonly bookingId: number, readonly status: string, readonly start: Date) {}\n` +
      `}\n` +
      `\n` +
      `export class BookingSlotChanged {\n` +
      `  static readonly TEN = 'booking.slot-changed';\n` +
      `  constructor(\n` +
      `    readonly roomId: number, readonly bookingId: number,\n` +
      `    readonly start: Date, readonly end: Date, readonly status: string,\n` +
      `  ) {}\n` +
      `}`,
      { sm: true, hl: [7, 8, 10, 11] },
    ) +
    vsd(
      `<p style="font-size:19px;margin:0"><b>Never put on the room board:</b> ${c('userId')}, ${c('studentCode')}, ${c('note')} (e.g. <i>'mật: nhóm đồ án X'</i>), ${c('createdBy')}. Keep private fields in internal/email flows.</p>`,
      `<p style="font-size:19px;margin:0"><b>Separate public-safe event:</b> ${c('BookingSlotChanged')} carries only ${c('roomId')}, ${c('bookingId')}, ${c('start')}, ${c('end')}, ${c('status')} — safe for every room watcher.</p>`,
      '✗ Reusing email / DB row objects',
      '✓ Dedicated BookingSlotChanged',
    ),
  },

  {
    t: 'Step 2 (cont.) — Emit after DB commit, best effort',
    body: ts(
      `const moi = await this.db.booking.create({ data: {\n` +
      `  roomId: b.roomId, userId: u.id, studentId: u.studentCode,\n` +
      `  start: s, end: e, attendees: b.attendees, note: b.note, createdBy: \`user:\${u.id}\`,\n` +
      `} });\n` +
      `// emit AFTER INSERT commits; sync emit() swallows listener errors by default\n` +
      `this.events.emit(BookingSlotChanged.TEN,\n` +
      `  new BookingSlotChanged(moi.roomId, moi.id, moi.start, moi.end, moi.status));\n` +
      `return moi;\n` +
      `// … approve / cancel:\n` +
      `} catch (err) {\n` +
      `  this.log.warn(\`lịch \${id} đã \${status} nhưng xếp hàng thông báo hỏng: …\`);\n` +
      `}\n` +
      `this.events.emit(BookingSlotChanged.TEN, new BookingSlotChanged(b.roomId, id, b.start, b.end, status));`,
      { sm: true, hl: [6, 7, 13] },
    ) +
    two(
      box('Nothing emitted on 409', `A conflicting booking throws inside Prisma <b>before</b> ${c('emit()')} runs, so watchers never see a phantom slot.`, 'xanh'),
      box('Why plain emit()', `With ${c('suppressErrors')} on by default, a broken socket listener never breaks a committed booking.`, 'lam'),
    ),
  },

  {
    t: 'Step 3a — Handshake authentication (WsAuth)',
    body: handshakeSvg() +
    ts(
      `middleware() {\n` +
      `  return (client: Socket, next: (err?: Error) => void) => {\n` +
      `    this.xacThuc(String(client.handshake.auth?.token ?? '')).then(\n` +
      `      ({ user, exp }) => { client.data.user = user; client.data.exp = exp; next(); },\n` +
      `      () => next(new Error('unauthorized')),\n` +
      `    );\n` +
      `  };\n` +
      `}\n` +
      `private async xacThuc(token: string) {\n` +
      `  const p = await this.jwt.verifyAsync<{ sub: string; ver: number; exp: number }>(token);\n` +
      `  const u = await this.db.user.findUnique({ where: { id: Number(p.sub) },\n` +
      `    select: { id: true, role: true, studentCode: true, tokenVersion: true } });\n` +
      `  if (!u || u.tokenVersion !== p.ver) throw new Error('phiên đã bị thu hồi');\n` +
      `  return { user: { id: u.id, role: u.role, studentCode: u.studentCode }, exp: p.exp }; }`,
      { sm: true, hl: [4, 5, 10, 13] },
    ),
  },

  {
    t: 'Step 3b — Gateway Origin check & token expiry',
    body: ts(
      `let ORIGINS: string[] = []; // decorator runs at class load ⇒ filled in afterInit\n` +
      `@WebSocketGateway({\n` +
      `  cors: { origin: (o, cb) => cb(null, !!o && ORIGINS.includes(o)) },\n` +
      `  allowRequest: (req, cb) => cb(null, ORIGINS.includes(req.headers.origin ?? '')),\n` +
      `})\n` +
      `export class AvailabilityGateway implements OnGatewayInit, OnGatewayConnection {\n` +
      `  afterInit(server: Server) {\n` +
      `    ORIGINS = this.c.get('WS_ORIGINS', { infer: true }); server.use(this.auth.middleware());\n` +
      `  }\n` +
      `  handleConnection(client: Socket) {\n` +
      `    const t = setTimeout(() => client.disconnect(true), client.data.exp * 1000 - Date.now());\n` +
      `    client.once('disconnect', () => clearTimeout(t));\n` +
      `  }\n` +
      `}`,
      { sm: true, hl: [1, 3, 4, 8, 11] },
    ) +
    two(
      box('Why module variable ORIGINS?', `Decorator options execute when the class loads — before DI injects ${c('ConfigService')}. Filling ${c('ORIGINS')} in ${c('afterInit()')} bridges the timing gap.`, 'lam'),
      box('15-min token expiry', `An open socket outlives its JWT unless you stop it. Schedule ${c('disconnect(true)')} at ${c('exp')} and clear the timer on disconnect; the client refreshes and reconnects.`, 'xanh'),
    ),
  },

  {
    t: 'Step 3c — watch-room snapshot & ack errors',
    body: ts(
      `@SubscribeMessage('watch-room')\n` +
      `async watch(@MessageBody() roomId: unknown, @ConnectedSocket() client: Socket) {\n` +
      `  if (!Number.isInteger(roomId) || !(await this.db.room.findUnique({\n` +
      `    where: { id: roomId as number }, select: { id: true } })))\n` +
      `    return { ok: false, error: 'ROOM_NOT_FOUND' };\n` +
      `  for (const r of client.rooms) if (r.startsWith('room:')) void client.leave(r);\n` +
      `  void client.join(phongWs(roomId as number));\n` +
      `  const ds = await this.db.booking.findMany({\n` +
      `    where: { roomId: roomId as number, status: { in: ['PENDING', 'APPROVED'] } },\n` +
      `    orderBy: { start: 'asc' },\n` +
      `    select: { id: true, roomId: true, start: true, end: true, status: true },\n` +
      `  });\n` +
      `  return { ok: true, slots: ds.map((b): SlotDto => ({ roomId: b.roomId, … })) };\n` +
      `}`,
      { sm: true, hl: [5, 6, 11] },
    ) +
    cards([
      ['Ack errors, never hang', `Bad IDs (${c('99')}, ${c("'1 OR 1=1'")}) return ${c('{ ok: false, error }')} fast so ${c('emitWithAck')} never hangs.`],
      ['Narrow Prisma select', `Explicit ${c('select')} omits ${c('userId')} &amp; ${c('note')}; leaving old ${c('room:*')} keeps one room per tab.`],
      ['Safe in worker (9.5)', `${c('this.server?.to(…)')} ${c(".emit('slot', s)")} — optional chaining handles the HTTP-less worker.`],
    ], 3),
  },

  {
    t: 'Step 3d — Wiring RealtimeModule & Redis adapter',
    body: two(
      ts(
        `// realtime.listener.ts\n` +
        `@Injectable()\n` +
        `export class RealtimeListener {\n` +
        `  constructor(private readonly gw: AvailabilityGateway) {}\n` +
        `  @OnEvent(BookingSlotChanged.TEN)\n` +
        `  khiDoi(e: BookingSlotChanged) {\n` +
        `    this.gw.phat({\n` +
        `      roomId: e.roomId, bookingId: e.bookingId,\n` +
        `      start: e.start.toISOString(),\n` +
        `      end: e.end.toISOString(), status: e.status,\n` +
        `    });\n` +
        `  }\n` +
        `}`,
        { sm: true, hl: [5, 7] },
      ),
      cot(
        ts(
          `// realtime.module.ts\n` +
          `@Module({\n` +
          `  providers: [WsAuth,\n` +
          `    AvailabilityGateway, RealtimeListener],\n` +
          `})\n` +
          `export class RealtimeModule {}`,
          { sm: true },
        ),
        ts(
          `// main.ts — after cauHinhApp(app)\n` +
          `await ganRedisAdapter(\n` +
          `  app, c.get('REDIS_URL', { infer: true }),\n` +
          `);`,
          { sm: true, hl: [2] },
        ),
      ),
      'r64',
    ) + redisSvg(),
  },

  {
    t: 'Step 4 — Real e2e tests, and the first-run surprise',
    body: ts(
      `// tao-app.ts — hook to attach Redis WS adapter before app.init(); tests bind app.listen(0)\n` +
      `export async function taoApp(dongHo = …, sua = (b) => b, truocInit = async () => {}) {\n` +
      `  const m = await sua(Test.createTestingModule({ imports: [AppModule] })… ).compile();\n` +
      `  const app = cauHinhApp(m.createNestApplication<NestExpressApplication>({ logger: false }));\n` +
      `  await truocInit(app); await app.init(); return app;\n` +
      `}`,
      { sm: true, hl: [2, 5] },
    ) +
    term(
      ` RUN  v4.1.12 /home/sv/app\n` +
      ` ❯ |db| src/realtime/moc10.e2e.spec.ts (5 tests | 4 failed) 20807ms\n` +
      `   ✓ từ chối lúc bắt tay: không token, phiên đã thu hồi (tokenVersion), Origin lạ 57ms\n` +
      `   × watch-room: phòng có ⇒ ảnh chụp ban đầu; phòng không có ⇒ ack lỗi, không treo 5002ms\n` +
      `   × An đặt phòng 1 ⇒ Bình đang xem phòng 1 thấy ngay, … 5005ms\n` +
      `   × duyệt rồi huỷ ⇒ hai tin APPROVED, CANCELLED; đặt trùng (409) ⇒ không tin nào 5002ms\n` +
      `   × hai bản API dùng Redis adapter: đặt ở bản 1, socket nối vào bản 2 vẫn nhận 5007ms\n` +
      `Error: Test timed out in 5000ms.   (cả 4 test)\n` +
      `      Tests  4 failed | 1 passed (5)`,
      { sm: true, hl: [3, 8] },
    ) +
    box('What just happened?', `Handshake passed in <b>57 ms</b>, yet <b>every</b> test sending a message hung for 5000 ms. Enabling error logs and listening for ${c('exception')} exposes Trap #1…`, 'do2'),
  },

  {
    t: 'Trap #1 — Global APP_GUARD runs on WS too!',
    body: term(
      ` RUN  v4.1.12 /home/sv/app\n` +
      `[Nest] ERROR [WsExceptionsHandler] TypeError: Cannot read properties of undefined (reading 'authorization')\n` +
      `    at JwtAuthGuard.canActivate (/home/sv/app/src/auth/jwt-auth.guard.ts:15:53)\n` +
      `    at GuardsConsumer.tryActivate (…/@nestjs/core/guards/guards-consumer.js:13:34)\n` +
      `EXCEPTION {"status":"error","message":"Internal server error","cause":{"pattern":"watch-room","data":1}}`,
      { sm: true, hl: [2, 5] },
    ) +
    guardTrapSvg() +
    box('Why it happened', `Guards registered via ${c('APP_GUARD')} (Chapter 7) apply to <b>all</b> controllers and gateways. Calling ${c('switchToHttp().getRequest()')} inside a WS handler returns the Socket — crashing before the ack is sent.`, 'do2'),
  },

  {
    t: 'Fixing JwtAuthGuard & PermGuard with ctx.getType()',
    body: vsd(
      ts(
        `// jwt-auth.guard.ts (Chapter 7 — HTTP only)\n` +
        `async canActivate(ctx: ExecutionContext) {\n` +
        `  if (this.reflector.getAllAndOverride(\n` +
        `    Public, [ctx.getHandler(), ctx.getClass()]\n` +
        `  )) return true;\n` +
        `  const req = ctx.switchToHttp().getRequest();\n` +
        `  // WS Socket has no .headers ⇒ TypeError!\n` +
        `  const token = /^Bearer (\\S+)$/\n` +
        `    .exec(req.headers.authorization ?? '')?.[1];\n` +
        `  …\n` +
        `}`,
        { sm: true, hl: [6, 7] },
      ),
      ts(
        `// jwt-auth.guard.ts (Milestone 10)\n` +
        `async canActivate(ctx: ExecutionContext) {\n` +
        `  // APP_GUARD runs on WS too ⇒ skip non-HTTP\n` +
        `  if (ctx.getType() !== 'http') return true;\n` +
        `  if (this.reflector.getAllAndOverride(\n` +
        `    Public, [ctx.getHandler(), ctx.getClass()]\n` +
        `  )) return true;\n` +
        `  const req = ctx.switchToHttp().getRequest();\n` +
        `  const token = /^Bearer (\\S+)$/\n` +
        `    .exec(req.headers.authorization ?? '')?.[1];\n` +
        `  …\n` +
        `}`,
        { sm: true, hl: [3, 4] },
      ),
      '✗ Assumes every request is HTTP',
      '✓ Check ctx.getType() first',
    ) +
    box('Apply the same 2 lines to PermGuard', `${c('ctx.getType()')} returns ${c("'http' | 'ws' | 'rpc'")}. Because ${c('WsAuth')} already verified the user and ${c('tokenVersion')} at handshake, HTTP-only guards return ${c('true')} for non-HTTP contexts.`, 'xanh'),
  },

  {
    t: 'Trap #2 — ThrottlerGuard’s "undefined" bucket',
    body: throttleSvg() +
    two(
      ts(
        `// http-throttler.guard.ts (APP_GUARD)\n` +
        `@Injectable()\n` +
        `export class HttpThrottlerGuard extends ThrottlerGuard {\n` +
        `  protected override async shouldSkip(ctx: ExecutionContext) {\n` +
        `    return ctx.getType() !== 'http';\n` +
        `  }\n` +
        `}`,
        { sm: true, hl: [4, 5] },
      ),
      term(
        `# 2 users × 60 watch-room msgs (before):\n` +
        `EXCEPTION {"status":"error",…}  (× 20)\n` +
        `KQ {"a":50,"b":50,"loi":20}\n` +
        `\n` +
        `# With HttpThrottlerGuard (after):\n` +
        `KQ {"a":60,"b":60,"loi":0}`,
        { sm: true, hl: [3, 6] },
      ),
      'r64',
    ) +
    box('Backlog note', `If sockets later need rate limiting, key it on ${c('client.data.user.id')} — never share one ${c('"undefined"')} counter when ${c('req.ip')} is missing.`, 'lam'),
  },

  {
    t: 'Step 5 — All 47 tests green (42 from M9 + 5 new)',
    body: two(
      term(
        ` ✓ |unit| src/config/env.schema.spec.ts (5 tests) 24ms\n` +
        ` ✓ |db| src/bookings/bookings.service.db.spec.ts (3 tests) 968ms\n` +
        ` ✓ |db| src/bookings/dac-ta.e2e.spec.ts (6 tests) 1895ms\n` +
        ` ✓ |db| src/common/moc5.e2e.spec.ts (2 tests) 1024ms\n` +
        ` ✓ |db| src/common/pipeline.e2e.spec.ts (4 tests) 1043ms\n` +
        ` ✓ |db| src/notifications/moc9.e2e.spec.ts (4 tests) 1820ms\n` +
        ` ✓ |db| src/common/moc4.e2e.spec.ts (5 tests) 1111ms\n` +
        ` ✓ |db| src/common/moc6.e2e.spec.ts (3 tests) 1407ms\n` +
        ` ✓ |db| src/common/moc7.e2e.spec.ts (10 tests) 1908ms\n` +
        ` ✓ |db| src/realtime/moc10.e2e.spec.ts (5 tests) 2862ms\n` +
        ` Test Files  10 passed (10)\n` +
        `      Tests  47 passed (47)`,
        { sm: true, hl: [10, 12] },
      ),
      bang(
        ['Test', 'What moc10.e2e.spec.ts proves'],
        [
          ['#1', `Handshake rejects no token, revoked ${c('tokenVersion')}, evil ${c('Origin')}`],
          ['#2', `${c('watch-room')} snapshot; ${c('99')} &amp; ${c("'1 OR 1=1'")} ⇒ ack error`],
          ['#3', `Room 1 sees ${c('slot')} (no ${c('userId')}/${c('note')}); Room 2 sees ${c('[]')}`],
          ['#4', `${c('409')} emits nothing; approve &amp; cancel emit ${c('APPROVED')}, ${c('CANCELLED')}`],
          ['#5', `Two instances + Redis: book on ${c('a1')} → socket on ${c('a2')} receives it`],
        ],
        { co: 16, crit: true },
      ),
      'r64',
    ) +
    box('Zero regressions', 'All <b>10 test files (47/47)</b> pass — both global guards work cleanly for HTTP without breaking WebSocket handlers.', 'xanh'),
  },

  {
    t: 'Step 5 (cont.) — Live run across two API instances',
    body: demoSvg() +
    term(
      `$ node xem10-client.mjs http://127.0.0.1:41994 $TOKEN_GV &        # Lan's tab on INSTANCE 2\n` +
      `[tab @41994] watch-room 1 ⇒ ok=true, 0 khung đang giữ\n` +
      `$ node xem10-client.mjs http://127.0.0.1:41994 ""                 # tab without token\n` +
      `[tab] connect_error: unauthorized\n` +
      `$ curl -X POST localhost:41993/bookings …                         # An books via INSTANCE 1\n` +
      `{"id":1,"status":"PENDING","roomId":1}\n` +
      `[tab] slot: {"roomId":1,"bookingId":1,"start":"2026-12-10T01:00:00.000Z",…,"status":"PENDING"}\n` +
      `$ curl -X POST … (same slot, 2nd time)\n` +
      `{"type":"…/BOOKING_CONFLICT","status":409,"detail":"khung giờ đã có người đặt",…}\n` +
      `# log cảnh báo/lỗi hai bản:`,
      { sm: true, hl: [2, 4, 7, 9] },
    ) +
    `<p style="font-size:19px;margin:0;color:#555">An books via <b>:41993</b>; Lan's tab on <b>:41994</b> receives the public-safe ${c('slot')} immediately. The duplicate <b>409</b> emits nothing, and both server logs stay clean.</p>`,
  },

  {
    t: 'Self-assessment rubric (10 points) & your project',
    body: bang(
      ['Criterion', 'Pts', 'Evidence'],
      [
        ['Handshake auth incl. revoked session, Origin check', '3', 'test 1, xem10.sh'],
        ['Snapshot + errors in the ack', '1', 'test 2'],
        ['Correct room targeting, nothing on 409', '2', 'tests 3–4'],
        ['No private data in payloads', '2', `exact ${c('toEqual')} in test 3, narrow ${c('select')}`],
        ['Works across instances', '1', 'test 5, xem10.sh'],
        ['Global guards fixed for non-HTTP contexts', '1', '47/47'],
      ],
      { co: 19, crit: true },
    ) +
    box('Apply to your own project', `Pick the <b>one screen</b> where users today press <b>F5</b> to see updates — an <b>order status</b>, a <b>seat map</b>, or a <b>queue number</b> — and make it live with the exact same structure (domain event → listener → gateway + Redis + handshake auth). Commit as ${c('milestone 10: realtime board')}.`, 'xanh'),
  },

  {
    t: 'Check yourself',
    to: true,
    giua: true,
    body: steps([
      `Why did ${c('JwtAuthGuard')} make ${c('watch-room')} clients time out at 5000 ms, and how does ${c('ctx.getType()')} fix it?`,
      `Why did two users sending 60 socket messages each hit a 100-message cap together under ${c('ThrottlerGuard')}?`,
      `Why emit ${c('BookingSlotChanged')} (not ${c('BookingStatusChanged')}) <b>after</b> the DB write with plain ${c('emit()')}?`,
    ]) +
    box('Answers', `1) ${c('APP_GUARD')} runs on WS handlers too; ${c('switchToHttp().getRequest()')} returns a Socket with no ${c('.headers')}, throwing ${c('TypeError')} and dropping the ack — skip when ${c("ctx.getType() !== 'http'")}. 2) Sockets have no ${c('req.ip')}, so every user shares one ${c('"undefined"')} bucket (100/min server-wide). 3) Keeps payloads public-safe, avoids phantom events on 409/rollback, and never lets a socket listener break a booking.`, 'xanh'),
  },

  {
    t: 'Summary',
    to: true,
    giua: true,
    body: icards([
      [icBell,   'Public-safe domain event', `${c('BookingsModule')} emits ${c('BookingSlotChanged')} after commit; ${c('RealtimeModule')} broadcasts per room.`],
      [icShield, 'Handshake = HTTP auth', `Verify JWT + DB ${c('tokenVersion')} + ${c('Origin')} once at handshake; disconnect at token ${c('exp')}.`],
      [icBug,    'Check ctx.getType()', `Every global enhancer (${c('APP_GUARD')}, ${c('ThrottlerGuard')}) runs on gateways too — restrict HTTP guards to HTTP.`],
      [icCheck,  'Tests caught both traps', 'E2e + stress tests caught both global-guard bugs before any real user ever saw them.'],
    ], 2, { fs: 19 }) +
    box('Connected lessons & docs', `Builds on <b>NestJS 9.5</b> (Milestone 9), <b>7.5</b> (Throttler &amp; Helmet), and <b>0.2</b> (Project brief) · NestJS docs: ${c('Guards (global)')} &amp; ${c('ExecutionContext.getType()')}.`, 'lam'),
  },
]);
