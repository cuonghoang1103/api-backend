/**
 * nst-10-5 — NestJS · Chapter 10 · Lesson 10.5 "Lab: A live room-availability board" (slide EN, kiểu FU).
 * Nguồn: ngu-canh/bai-web.html (NestJS 10.5). Mã và output Vitest lấy trực tiếp từ bài web.
 */
import {
  lamDeck, ts, term, bang, two, cot, box, steps, cards, icards, iconSvg, flow, kw, vsd, c,
} from './_nst-chung.mjs';

export const deck = {
  key: 'nst-10-5',
  code: 'NEST 10.5',
  title: 'Lab: A live room-availability board',
  sub: 'Gate auth · Origin check · Redis adapter · atomic SET NX · mutation tests',
};

/* SVG 1: Everyday analogy — two booking desks, one shared stamp ledger, guarded room boards. */
const analogySvg = () => `<svg viewBox="0 0 1110 290" width="1110" height="290" font-family="Arial">
  <defs>
    <marker id="ma1" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto">
      <path d="M0,0 L10,5 L0,10 z" fill="#b85a2b"/>
    </marker>
  </defs>
  <rect x="8" y="14" width="308" height="262" rx="14" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <text x="162" y="46" text-anchor="middle" font-size="21" font-weight="800" fill="#245077">Two Booking Desks</text>
  <rect x="26" y="66" width="272" height="68" rx="10" fill="#fff" stroke="#336791" stroke-width="2"/>
  <text x="162" y="96" text-anchor="middle" font-size="19" font-weight="700" fill="#245077">Desk A (:41991)</text>
  <text x="162" y="120" text-anchor="middle" font-size="16" fill="#555">Student 1 books L3 · 07:30</text>
  <rect x="26" y="150" width="272" height="68" rx="10" fill="#fff" stroke="#336791" stroke-width="2"/>
  <text x="162" y="180" text-anchor="middle" font-size="19" font-weight="700" fill="#245077">Desk B (:41992)</text>
  <text x="162" y="204" text-anchor="middle" font-size="16" fill="#555">Student 2 books L3 · 07:30</text>
  <text x="162" y="254" text-anchor="middle" font-size="16" fill="#555">Private notebooks would double-book</text>

  <line x1="320" y1="145" x2="374" y2="145" stroke="#b85a2b" stroke-width="3.5" marker-end="url(#ma1)"/>
  <text x="347" y="132" text-anchor="middle" font-size="16" font-weight="700" fill="#b85a2b">stamp</text>

  <rect x="378" y="14" width="324" height="262" rx="14" fill="#fff7ef" stroke="#e08a1e" stroke-width="2.5"/>
  <text x="540" y="46" text-anchor="middle" font-size="21" font-weight="800" fill="#b85a2b">One Shared Back Room</text>
  <rect x="396" y="66" width="288" height="74" rx="10" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2"/>
  <text x="540" y="97" text-anchor="middle" font-size="18" font-weight="800" fill="#1f6b40">Shared Stamp Book (SET NX)</text>
  <text x="540" y="122" text-anchor="middle" font-size="16" fill="#555">Only ONE stamp fits → 1 winner</text>
  <rect x="396" y="156" width="288" height="70" rx="10" fill="#fff" stroke="#e08a1e" stroke-width="2"/>
  <text x="540" y="186" text-anchor="middle" font-size="18" font-weight="800" fill="#b85a2b">Intercom (Redis Pub/Sub)</text>
  <text x="540" y="210" text-anchor="middle" font-size="16" fill="#555">Broadcasts confirmed stamps</text>
  <text x="540" y="254" text-anchor="middle" font-size="16" fill="#555">Winner announces AFTER stamping</text>

  <line x1="706" y1="145" x2="760" y2="145" stroke="#b85a2b" stroke-width="3.5" marker-end="url(#ma1)"/>
  <text x="733" y="132" text-anchor="middle" font-size="16" font-weight="700" fill="#b85a2b">push</text>

  <rect x="764" y="14" width="338" height="262" rx="14" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="933" y="46" text-anchor="middle" font-size="21" font-weight="800" fill="#1f6b40">Guarded Room Boards</text>
  <rect x="782" y="64" width="302" height="44" rx="8" fill="#fdf0ee" stroke="#c0392b" stroke-width="2"/>
  <text x="933" y="92" text-anchor="middle" font-size="17" font-weight="700" fill="#a52a1d">Gatekeeper: Badge + Origin</text>
  <rect x="782" y="122" width="302" height="54" rx="10" fill="#fff" stroke="#2f7d4f" stroke-width="2"/>
  <text x="933" y="146" text-anchor="middle" font-size="17" font-weight="700" fill="#1f6b40">Board L1 (on Desk B)</text>
  <text x="933" y="167" text-anchor="middle" font-size="16" fill="#555">Snapshot first, then live update ✓</text>
  <rect x="782" y="188" width="302" height="48" rx="10" fill="#f6f6f6" stroke="#bfbfbf" stroke-width="2"/>
  <text x="933" y="217" text-anchor="middle" font-size="16" fill="#666">Board L2 → stays quiet for L1</text>
  <text x="933" y="256" text-anchor="middle" font-size="16" fill="#555">Expired badge → escorted out</text>
</svg>`;

/* SVG 2: Two-instance NestJS + Redis dual-role architecture. */
const archSvg = () => `<svg viewBox="0 0 1110 330" width="1110" height="330" font-family="Arial">
  <defs>
    <marker id="ma2" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto">
      <path d="M0,0 L10,5 L0,10 z" fill="#b85a2b"/>
    </marker>
    <marker id="ma2g" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto">
      <path d="M0,0 L10,5 L0,10 z" fill="#2f7d4f"/>
    </marker>
  </defs>
  <rect x="30" y="4" width="350" height="54" rx="10" fill="#fff7ef" stroke="#e08a1e" stroke-width="2.5"/>
  <text x="205" y="27" text-anchor="middle" font-size="18" font-weight="800" fill="#b85a2b">Student HTTP · POST /lich</text>
  <text x="205" y="49" text-anchor="middle" font-size="16" fill="#555">Bearer JWT + { phong: 'L1', khung: '09:30' }</text>

  <rect x="730" y="4" width="350" height="54" rx="10" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="905" y="27" text-anchor="middle" font-size="18" font-weight="800" fill="#1f6b40">Watcher Tab · socket.io-client</text>
  <text x="905" y="49" text-anchor="middle" font-size="16" fill="#555">Origin + auth.token · joined phong:L1</text>

  <line x1="205" y1="58" x2="205" y2="93" stroke="#b85a2b" stroke-width="3" marker-end="url(#ma2)"/>
  <text x="218" y="81" font-size="16" font-weight="700" fill="#b85a2b">1. book</text>

  <line x1="905" y1="96" x2="905" y2="62" stroke="#2f7d4f" stroke-width="3" marker-end="url(#ma2g)"/>
  <text x="918" y="81" font-size="16" font-weight="700" fill="#1f6b40">4. ≤ 300 ms</text>

  <rect x="30" y="98" width="446" height="92" rx="12" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <text x="253" y="123" text-anchor="middle" font-size="19" font-weight="800" fill="#245077">Instance A · 127.0.0.1:41991</text>
  <rect x="46" y="135" width="194" height="43" rx="8" fill="#fff" stroke="#336791" stroke-width="2"/>
  <text x="143" y="162" text-anchor="middle" font-size="17" font-weight="700" fill="#245077">LichController</text>
  <rect x="256" y="135" width="204" height="43" rx="8" fill="#fff" stroke="#336791" stroke-width="2"/>
  <text x="358" y="162" text-anchor="middle" font-size="16" font-weight="700" fill="#245077">BangGateway + Adapter</text>

  <text x="555" y="136" text-anchor="middle" font-size="16" font-weight="800" fill="#c0392b">Separate</text>
  <text x="555" y="158" text-anchor="middle" font-size="16" font-weight="800" fill="#c0392b">processes</text>
  <text x="555" y="180" text-anchor="middle" font-size="16" fill="#666">no shared RAM</text>

  <rect x="634" y="98" width="446" height="92" rx="12" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <text x="857" y="123" text-anchor="middle" font-size="19" font-weight="800" fill="#245077">Instance B · 127.0.0.1:41992</text>
  <rect x="650" y="135" width="194" height="43" rx="8" fill="#fff" stroke="#336791" stroke-width="2"/>
  <text x="747" y="162" text-anchor="middle" font-size="17" font-weight="700" fill="#245077">LichController</text>
  <rect x="860" y="135" width="204" height="43" rx="8" fill="#fff" stroke="#336791" stroke-width="2"/>
  <text x="962" y="162" text-anchor="middle" font-size="16" font-weight="700" fill="#245077">BangGateway + Adapter</text>

  <line x1="190" y1="190" x2="230" y2="249" stroke="#b85a2b" stroke-width="3" marker-end="url(#ma2)"/>
  <text x="196" y="227" text-anchor="end" font-size="16" font-weight="700" fill="#b85a2b">2. SET NX</text>
  <line x1="410" y1="190" x2="670" y2="250" stroke="#2f7d4f" stroke-width="3" stroke-dasharray="6 4" marker-end="url(#ma2g)"/>
  <text x="462" y="242" text-anchor="middle" font-size="16" font-weight="700" fill="#1f6b40">3. phatDoi()</text>
  <line x1="840" y1="254" x2="940" y2="194" stroke="#2f7d4f" stroke-width="3" stroke-dasharray="6 4" marker-end="url(#ma2g)"/>
  <text x="918" y="236" text-anchor="start" font-size="16" font-weight="700" fill="#1f6b40">Pub/Sub</text>

  <rect x="120" y="254" width="870" height="72" rx="12" fill="#fff7ef" stroke="#e08a1e" stroke-width="2.5"/>
  <text x="555" y="277" text-anchor="middle" font-size="18" font-weight="800" fill="#b85a2b">Redis 7 · redis://127.0.0.1:41901/10 (shared by both instances)</text>
  <rect x="142" y="287" width="385" height="31" rx="7" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="1.8"/>
  <text x="334" y="308" text-anchor="middle" font-size="16" font-weight="700" fill="#1f6b40">Shared state: SET NX + MGET (LichStore)</text>
  <rect x="583" y="287" width="385" height="31" rx="7" fill="#eef4fa" stroke="#336791" stroke-width="1.8"/>
  <text x="775" y="308" text-anchor="middle" font-size="16" font-weight="700" fill="#245077">Pub/Sub bus: @socket.io/redis-adapter</text>
</svg>`;

/* SVG 3: Two-layer handshake gate (allowRequest + server.use). */
const gateSvg = () => `<svg viewBox="0 0 1110 165" width="1110" height="165" font-family="Arial">
  <defs>
    <marker id="mg1" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto">
      <path d="M0,0 L10,5 L0,10 z" fill="#2f7d4f"/>
    </marker>
    <marker id="mg2" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto">
      <path d="M0,0 L10,5 L0,10 z" fill="#c0392b"/>
    </marker>
  </defs>
  <rect x="8" y="12" width="196" height="68" rx="10" fill="#fffaf5" stroke="#b85a2b" stroke-width="2.5"/>
  <text x="106" y="40" text-anchor="middle" font-size="18" font-weight="800" fill="#b85a2b">WS Handshake</text>
  <text x="106" y="64" text-anchor="middle" font-size="16" fill="#555">Origin + auth.token</text>

  <line x1="206" y1="46" x2="254" y2="46" stroke="#2f7d4f" stroke-width="3" marker-end="url(#mg1)"/>

  <rect x="258" y="12" width="248" height="68" rx="10" fill="#fff7ef" stroke="#e08a1e" stroke-width="2.5"/>
  <text x="382" y="40" text-anchor="middle" font-size="18" font-weight="800" fill="#b85a2b">1. allowRequest</text>
  <text x="382" y="64" text-anchor="middle" font-size="16" fill="#555">Origin in CHO_PHEP?</text>

  <line x1="382" y1="80" x2="382" y2="116" stroke="#c0392b" stroke-width="2.5" marker-end="url(#mg2)"/>
  <text x="394" y="104" font-size="16" font-weight="700" fill="#c0392b">no</text>
  <rect x="226" y="120" width="312" height="36" rx="8" fill="#fdf0ee" stroke="#c0392b" stroke-width="2"/>
  <text x="382" y="144" text-anchor="middle" font-size="16" font-weight="700" fill="#a52a1d">✗ connect_error: websocket error</text>

  <line x1="508" y1="46" x2="574" y2="46" stroke="#2f7d4f" stroke-width="3" marker-end="url(#mg1)"/>
  <text x="541" y="36" text-anchor="middle" font-size="16" font-weight="700" fill="#1f6b40">yes</text>

  <rect x="578" y="12" width="256" height="68" rx="10" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <text x="706" y="40" text-anchor="middle" font-size="18" font-weight="800" fill="#245077">2. server.use (JWT)</text>
  <text x="706" y="64" text-anchor="middle" font-size="16" fill="#555">jwt.verifyAsync(token)</text>

  <line x1="706" y1="80" x2="706" y2="116" stroke="#c0392b" stroke-width="2.5" marker-end="url(#mg2)"/>
  <text x="718" y="104" font-size="16" font-weight="700" fill="#c0392b">fail</text>
  <rect x="562" y="120" width="288" height="36" rx="8" fill="#fdf0ee" stroke="#c0392b" stroke-width="2"/>
  <text x="706" y="144" text-anchor="middle" font-size="16" font-weight="700" fill="#a52a1d">✗ connect_error: unauthorized</text>

  <line x1="836" y1="46" x2="896" y2="46" stroke="#2f7d4f" stroke-width="3" marker-end="url(#mg1)"/>
  <text x="866" y="36" text-anchor="middle" font-size="16" font-weight="700" fill="#1f6b40">ok</text>

  <rect x="900" y="12" width="202" height="68" rx="10" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="1001" y="40" text-anchor="middle" font-size="18" font-weight="800" fill="#1f6b40">✓ Connected</text>
  <text x="1001" y="64" text-anchor="middle" font-size="16" fill="#555">client.data.user set</text>
</svg>`;

/* SVG 4: CSWSH attack vs allowRequest defense. */
const cswshSvg = () => `<svg viewBox="0 0 1110 250" width="1110" height="250" font-family="Arial">
  <defs>
    <marker id="mcR" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto">
      <path d="M0,0 L10,5 L0,10 z" fill="#c0392b"/>
    </marker>
    <marker id="mcG" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto">
      <path d="M0,0 L10,5 L0,10 z" fill="#2f7d4f"/>
    </marker>
  </defs>
  <rect x="10" y="60" width="300" height="130" rx="12" fill="#fdf0ee" stroke="#c0392b" stroke-width="2.5"/>
  <text x="160" y="96" text-anchor="middle" font-size="21" font-weight="800" fill="#a52a1d">Foreign Page (CSWSH)</text>
  <text x="160" y="128" text-anchor="middle" font-size="16" font-weight="700" fill="#333" font-family="Menlo,monospace">Origin: http://evil.example</text>
  <text x="160" y="160" text-anchor="middle" font-size="16" fill="#555">Opens WS even with a valid JWT</text>

  <path d="M312,102 L372,56" stroke="#c0392b" stroke-width="3" marker-end="url(#mcR)"/>
  <rect x="378" y="10" width="330" height="96" rx="12" fill="#fdf0ee" stroke="#c0392b" stroke-width="2.5"/>
  <text x="543" y="46" text-anchor="middle" font-size="19" font-weight="800" fill="#a52a1d">cors: { origin } ONLY</text>
  <text x="543" y="76" text-anchor="middle" font-size="16" fill="#555">WebSocket upgrade skips CORS</text>

  <line x1="710" y1="58" x2="764" y2="58" stroke="#c0392b" stroke-width="3" marker-end="url(#mcR)"/>
  <rect x="770" y="10" width="330" height="96" rx="12" fill="#fdf0ee" stroke="#c0392b" stroke-width="2.5"/>
  <text x="935" y="46" text-anchor="middle" font-size="20" font-weight="800" fill="#a52a1d">✗ Socket CONNECTS</text>
  <text x="935" y="76" text-anchor="middle" font-size="16" fill="#555">Break 2 fails test 2 immediately</text>

  <path d="M312,148 L372,192" stroke="#2f7d4f" stroke-width="3" marker-end="url(#mcG)"/>
  <rect x="378" y="142" width="330" height="96" rx="12" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="543" y="178" text-anchor="middle" font-size="19" font-weight="800" fill="#1f6b40">cors + allowRequest</text>
  <text x="543" y="208" text-anchor="middle" font-size="16" fill="#555">Checks req.headers.origin at upgrade</text>

  <line x1="710" y1="190" x2="764" y2="190" stroke="#2f7d4f" stroke-width="3" marker-end="url(#mcG)"/>
  <rect x="770" y="142" width="330" height="96" rx="12" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="935" y="178" text-anchor="middle" font-size="20" font-weight="800" fill="#1f6b40">✓ Upgrade REJECTED</text>
  <text x="935" y="208" text-anchor="middle" font-size="16" fill="#555">websocket error · test 2 passes</text>
</svg>`;

/* SVG 5: Token expiry timer lifecycle. */
const expirySvg = () => `<svg viewBox="0 0 1110 200" width="1110" height="200" font-family="Arial">
  <defs>
    <marker id="meB" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto">
      <path d="M0,0 L10,5 L0,10 z" fill="#336791"/>
    </marker>
    <marker id="meR" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto">
      <path d="M0,0 L10,5 L0,10 z" fill="#c0392b"/>
    </marker>
  </defs>
  <rect x="10" y="58" width="246" height="84" rx="12" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <text x="133" y="92" text-anchor="middle" font-size="19" font-weight="800" fill="#245077">handleConnection</text>
  <text x="133" y="118" text-anchor="middle" font-size="16" fill="#555">Arms timer: exp × 1000 − now</text>

  <line x1="258" y1="100" x2="318" y2="100" stroke="#336791" stroke-width="3" marker-end="url(#meB)"/>

  <rect x="322" y="58" width="224" height="84" rx="12" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="434" y="92" text-anchor="middle" font-size="19" font-weight="800" fill="#1f6b40">Live Socket</text>
  <text x="434" y="118" text-anchor="middle" font-size="16" fill="#555">Receives room updates</text>

  <path d="M548,84 L622,42" stroke="#336791" stroke-width="3" marker-end="url(#meB)"/>
  <rect x="628" y="8" width="472" height="72" rx="10" fill="#eef4fa" stroke="#336791" stroke-width="2.2"/>
  <text x="864" y="38" text-anchor="middle" font-size="18" font-weight="800" fill="#245077">Tab closes early → client.once('disconnect')</text>
  <text x="864" y="64" text-anchor="middle" font-size="16" fill="#555">Calls clearTimeout(t) — prevents dangling timer leak</text>

  <path d="M548,116 L622,156" stroke="#c0392b" stroke-width="3" marker-end="url(#meR)"/>
  <rect x="628" y="118" width="472" height="72" rx="10" fill="#fdf0ee" stroke="#c0392b" stroke-width="2.2"/>
  <text x="864" y="148" text-anchor="middle" font-size="18" font-weight="800" fill="#a52a1d">Timer fires at exp → client.disconnect(true)</text>
  <text x="864" y="174" text-anchor="middle" font-size="16" fill="#555">Client gets 'io server disconnect' (test 6 passes)</text>
</svg>`;

/* SVG 6: Room validation, switch & Snapshot + updates. */
const roomsSvg = () => `<svg viewBox="0 0 1110 185" width="1110" height="185" font-family="Arial">
  <defs>
    <marker id="mr1" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto">
      <path d="M0,0 L10,5 L0,10 z" fill="#2f7d4f"/>
    </marker>
  </defs>
  <rect x="8" y="8" width="356" height="169" rx="12" fill="#fdf0ee" stroke="#c0392b" stroke-width="2.5"/>
  <text x="186" y="38" text-anchor="middle" font-size="19" font-weight="800" fill="#a52a1d">Unknown Room ('L9')</text>
  <rect x="26" y="54" width="320" height="66" rx="8" fill="#fff" stroke="#c0392b" stroke-width="1.8"/>
  <text x="186" y="81" text-anchor="middle" font-size="16" font-weight="700" fill="#333" font-family="Menlo,monospace">{ ok: false,</text>
  <text x="186" y="106" text-anchor="middle" font-size="16" font-weight="700" fill="#a52a1d" font-family="Menlo,monospace">  loi: 'PHONG_KHONG_CO' }</text>
  <text x="186" y="154" text-anchor="middle" font-size="16" fill="#555">Returned in ack — client never hangs</text>

  <rect x="386" y="8" width="716" height="169" rx="12" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="744" y="38" text-anchor="middle" font-size="19" font-weight="800" fill="#1f6b40">Valid Switch ('L1' → 'L2'): Snapshot + Updates</text>

  <rect x="404" y="54" width="194" height="62" rx="8" fill="#fff" stroke="#336791" stroke-width="2"/>
  <text x="501" y="81" text-anchor="middle" font-size="17" font-weight="700" fill="#245077">1. Leave old</text>
  <text x="501" y="103" text-anchor="middle" font-size="16" fill="#555">leave('phong:L1')</text>

  <line x1="600" y1="85" x2="640" y2="85" stroke="#2f7d4f" stroke-width="3" marker-end="url(#mr1)"/>

  <rect x="644" y="54" width="194" height="62" rx="8" fill="#fff" stroke="#2f7d4f" stroke-width="2"/>
  <text x="741" y="81" text-anchor="middle" font-size="17" font-weight="700" fill="#1f6b40">2. Join new</text>
  <text x="741" y="103" text-anchor="middle" font-size="16" fill="#555">join('phong:L2')</text>

  <line x1="840" y1="85" x2="880" y2="85" stroke="#2f7d4f" stroke-width="3" marker-end="url(#mr1)"/>

  <rect x="884" y="54" width="200" height="62" rx="8" fill="#fff7ef" stroke="#e08a1e" stroke-width="2"/>
  <text x="984" y="81" text-anchor="middle" font-size="17" font-weight="700" fill="#b85a2b">3. Return snapshot</text>
  <text x="984" y="103" text-anchor="middle" font-size="16" fill="#555">{ ok: true, banDo }</text>

  <rect x="404" y="130" width="680" height="34" rx="7" fill="#fff" stroke="#9fd0b2" stroke-width="1.5"/>
  <text x="744" y="153" text-anchor="middle" font-size="16" fill="#1f6b40" font-weight="700">Then only deltas (khung-doi) arrive for phong:L2 — L1 traffic stops immediately</text>
</svg>`;

/* SVG 7: Race condition — announce before commit vs after commit. */
const raceSvg = () => `<svg viewBox="0 0 1110 212" width="1110" height="212" font-family="Arial">
  <rect x="8" y="8" width="536" height="196" rx="12" fill="#fdf0ee" stroke="#c0392b" stroke-width="2.5"/>
  <text x="276" y="38" text-anchor="middle" font-size="19" font-weight="800" fill="#a52a1d">✗ Bug: phatDoi() BEFORE store.dat()</text>
  <rect x="26" y="54" width="500" height="40" rx="8" fill="#fff" stroke="#c0392b" stroke-width="1.8"/>
  <text x="276" y="80" text-anchor="middle" font-size="16" fill="#333"><tspan font-weight="700">A:</tspan> phatDoi() → SET NX = OK → <tspan fill="#1f6b40" font-weight="700">201</tspan></text>
  <rect x="26" y="104" width="500" height="40" rx="8" fill="#fff" stroke="#c0392b" stroke-width="1.8"/>
  <text x="276" y="130" text-anchor="middle" font-size="16" fill="#333"><tspan font-weight="700">B:</tspan> <tspan fill="#c0392b" font-weight="700">phatDoi() sent!</tspan> → SET NX = nil → <tspan fill="#c0392b" font-weight="700">409</tspan></text>
  <text x="276" y="182" text-anchor="middle" font-size="17" font-weight="800" fill="#a52a1d">Watcher gets 2 messages for 1 slot (Break 3 fails test 4)</text>

  <rect x="566" y="8" width="536" height="196" rx="12" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="834" y="38" text-anchor="middle" font-size="19" font-weight="800" fill="#1f6b40">✓ Right: store.dat() BEFORE phatDoi()</text>
  <rect x="584" y="54" width="500" height="40" rx="8" fill="#fff" stroke="#2f7d4f" stroke-width="1.8"/>
  <text x="834" y="80" text-anchor="middle" font-size="16" fill="#333"><tspan font-weight="700">A:</tspan> SET NX = OK → phatDoi() → <tspan fill="#1f6b40" font-weight="700">201</tspan></text>
  <rect x="584" y="104" width="500" height="40" rx="8" fill="#fff" stroke="#2f7d4f" stroke-width="1.8"/>
  <text x="834" y="130" text-anchor="middle" font-size="16" fill="#333"><tspan font-weight="700">B:</tspan> SET NX = nil → <tspan fill="#245077" font-weight="700">throw 409</tspan> (never emits)</text>
  <text x="834" y="182" text-anchor="middle" font-size="17" font-weight="800" fill="#1f6b40">Watcher gets exactly 1 update (Test 4 passes)</text>
</svg>`;

/* Crisp 1-accent SVG icons for icards. */
const icoLock = iconSvg('<rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/>', '#336791', 38);
const icoShield = iconSvg('<path d="M12 3l7 4v5c0 5-3.5 8-7 9-3.5-1-7-4-7-9V7l7-4z"/><path d="M9 12l2 2 4-4"/>', '#c0392b', 38);
const icoSync = iconSvg('<path d="M4 12a8 8 0 0 1 13.7-5.6L20 9"/><path d="M20 4v5h-5"/><path d="M20 12a8 8 0 0 1-13.7 5.6L4 15"/><path d="M4 20v-5h5"/>', '#2f7d4f', 38);
const icoBolt = iconSvg('<polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"/>', '#e08a1e', 38);
const icoDoor = iconSvg('<path d="M4 21h16"/><path d="M6 21V5a2 2 0 0 1 2-2h8a2 2 0 0 1 2 2v16"/><circle cx="14" cy="12" r="1"/>', '#b85a2b', 38);
const icoClock = iconSvg('<circle cx="12" cy="12" r="9"/><polyline points="12 7 12 12 15 14"/>', '#336791', 38);
const icoTerm = iconSvg('<rect x="3" y="4" width="18" height="16" rx="2"/><polyline points="7 9 10 12 7 15"/><line x1="12" y1="15" x2="17" y2="15"/>', '#336791', 38);
const icoCheck = iconSvg('<circle cx="12" cy="12" r="9"/><path d="M9 12l2 2 4-4"/>', '#2f7d4f', 38);
const icoCam = iconSvg('<rect x="3" y="6" width="18" height="13" rx="2"/><circle cx="12" cy="12.5" r="3"/><path d="M8 6l1.5-2h5L16 6"/>', '#e08a1e', 38);
const icoRefresh = iconSvg('<path d="M21 12a9 9 0 1 1-2.6-6.4L21 8"/><path d="M21 3v5h-5"/>', '#b85a2b', 38);

export const slides = lamDeck({ chuong: 'Chapter 10 — Real time and…', bai: '10.5' }, [
  {
    cover: true,
    t: 'Lab: A live room-<br>availability board',
    sub: 'Authenticated at the gate, Origin-checked,<br>and accurate across two running instances.',
  },

  {
    t: 'Lab goal & the 6 pass criteria',
    body: `
<p style="margin:0;font-size:21px">Rebuild lesson 10.1's live board — tested on <b>two real NestJS processes</b> with ${c('socket.io-client')}:</p>
${icards([
  [icoLock, '1 · Gate auth', `Missing/forged JWT gets ${c('connect_error: unauthorized')} — never connects.`],
  [icoShield, '2 · Origin check', `Foreign ${c('Origin')} is rejected at upgrade even with a valid token (CSWSH).`],
  [icoSync, '3 · Cross-instance sync', 'Book on A → tab watching that room on B sees it in <b>300 ms</b>; other rooms stay quiet.'],
  [icoBolt, '4 · Race safety', 'Concurrent booking on A &amp; B → one <b>201</b>, one <b>409</b>, watcher gets <b>1</b> update.'],
  [icoDoor, '5 · Clean rooms & ack', `Unknown room → <span style="white-space:nowrap">${c('{ ok: false }')}</span> in ack; switching rooms stops old updates.`],
  [icoClock, '6 · Token expiry', `Expired JWT → server disconnects socket (${c('io server disconnect')}).`],
], 3, { fs: 18 })}
${box('Rule of the lab', 'The e2e test suite is given — <b>never edit the tests to make them pass</b>. Later we deliberately break the code 3 times to prove the tests catch real bugs.', 'lam')}`,
  },

  {
    t: 'Everyday analogy: two desks, one live board',
    body: `
${analogySvg()}
<p style="margin:0;font-size:22px">A live room board across two servers behaves like <b>two booking counters</b> sharing <b>one stamp book</b> and <b>one intercom</b> behind a strict lobby gatekeeper.</p>
${two(
  box('Why private notebooks fail', 'If Desk A and Desk B track slots in memory, two students can book the same slot — and a spectator at Desk B never hears about bookings made at Desk A.', 'do2'),
  box('Why stamp before shouting', 'Announcing over the intercom <i>before</i> stamping lets a losing desk announce a booking that never happened.', 'xanh'),
)}`,
  },

  {
    t: 'Two-instance architecture & shared Redis',
    body: `
${archSvg()}
${two(
  box('Two jobs for one Redis', `<b>1) Shared state:</b> ${c('LichStore')} uses atomic ${c('SET NX')} &amp; ${c('MGET')}. <b>2) Pub/Sub bus:</b> ${c('RedisIoAdapter')} forwards room emits from A to B.`, 'lam'),
  box('Never use an in-memory Map', 'Separate Node processes share zero RAM. Both state <i>and</i> Socket.IO fan-out must go through shared infrastructure.', 'do2'),
)}`,
  },

  {
    t: 'Setup & given shared store (LichStore)',
    body: `
${term(`$ docker run -d --rm --name nst-redis -p 127.0.0.1:41901:6379 redis:7-alpine
$ npm i @nestjs/websockets @nestjs/platform-socket.io @socket.io/redis-adapter ioredis @nestjs/jwt
$ npm i -D socket.io-client`, { sm: true, title: 'setup · Redis 7 + NestJS WebSockets' })}
${ts(`export const PHONG = ['L1', 'L2', 'L3'], KHUNG = ['07:30', '09:30', '12:30', '14:30'];
@Injectable()
export class LichStore implements OnApplicationShutdown {
  private readonly r = new Redis(process.env.REDIS_URL ?? 'redis://127.0.0.1:41901/10');
  async dat(phong: string, khung: string, sv: number) {
    return (await this.r.set(\`slot:\${phong}:\${khung}\`, String(sv), 'NX')) === 'OK';
  }
  async banDo(phong: string) {
    const v = await this.r.mget(KHUNG.map((k) => \`slot:\${phong}:\${k}\`));
    return Object.fromEntries(KHUNG.map((k, i) => [k, v[i] ? 'DA_DAT' : 'TRONG']));
  }
  onApplicationShutdown() { this.r.disconnect(); }
}`, { sm: true, hl: [6, 9] })}
${box('Atomic SET NX', `Redis ${c("SET key val NX")} sets the key only if absent — atomic across every instance. ${c('banDo()')} reads all 4 slots in one ${c('MGET')} round-trip.`, 'xanh')}`,
  },

  {
    t: 'Auth config & your 6 gateway TODOs',
    body: `
${ts(`import { JwtService } from '@nestjs/jwt';
export type NguoiDung = { sub: number; role: 'STUDENT' | 'ADMIN'; exp: number };
export const jwt = new JwtService({
  secret: process.env.JWT_SECRET ?? 'bi-mat-lab-10-5-chi-dung-o-may-ban',
});
export const CHO_PHEP = (process.env.ORIGINS ?? 'http://localhost:5173').split(',');`, { sm: true })}
${bang(['TODO', 'Hook / method', 'What you implement', '<span style="white-space:nowrap">Pass test</span>'], [
  ['<span style="white-space:nowrap">TODO 1</span>', c('@WebSocketGateway'), `In ${c('allowRequest')}: reject if ${c('req.headers.origin')} ∉ ${c('CHO_PHEP')}`, '<span style="white-space:nowrap">Test 2</span>'],
  ['<span style="white-space:nowrap">TODO 2</span>', c('afterInit(server)'), `Verify ${c('handshake.auth.token')} via ${c('server.use')}`, '<span style="white-space:nowrap">Test 1</span>'],
  ['<span style="white-space:nowrap">TODO 3</span>', c('handleConnection'), `Arm ${c('setTimeout')} to disconnect at ${c('nd.exp')}; clear on leave`, '<span style="white-space:nowrap">Test 6</span>'],
  ['<span style="white-space:nowrap">TODO 4</span>', c("'theo-doi-phong'"), `Unknown room → ${c("{ ok: false, loi: 'PHONG_KHONG_CO' }")}`, '<span style="white-space:nowrap">Test 5</span>'],
  ['<span style="white-space:nowrap">TODO 5</span>', c("'theo-doi-phong'"), `Leave ${c('phong:*')}, join ${c('phong:<id>')}, return ${c('{ ok: true, banDo }')}`, '<span style="white-space:nowrap">Tests 3, 5</span>'],
  ['<span style="white-space:nowrap">TODO 6</span>', c('phatDoi(phong, khung)'), `Emit ${c("'khung-doi'")} to ${c('server.to(`phong:${phong}`)')}`, '<span style="white-space:nowrap">Tests 3, 4</span>'],
], { co: 18, crit: true })}`,
  },

  {
    t: 'Gate security: Origin & handshake JWT (TODO 1–2)',
    body: `
${ts(`@WebSocketGateway({
  cors: { origin: CHO_PHEP },
  allowRequest: (req: IncomingMessage, cb: (e: string | null, ok: boolean) => void) =>
    cb(null, CHO_PHEP.includes(req.headers.origin ?? '')),
})
export class BangGateway implements OnGatewayInit, OnGatewayConnection {
  afterInit(server: Server) {
    server.use((client, next) => {
      jwt.verifyAsync<NguoiDung>(String(client.handshake.auth?.token ?? '')).then(
        (nd) => { client.data.user = nd; next(); },
        () => next(new Error('unauthorized')),
      );
    });
  }`, { sm: true, hl: [3, 4, 8, 11] })}
${gateSvg()}`,
  },

  {
    t: 'Why cors alone does not stop CSWSH',
    giua: true,
    body: `
${cswshSvg()}
${vsd(
  `<p style="font-size:19px;margin:0"><b>Relying on ${c('cors: { origin: CHO_PHEP }')} alone</b></p>
<p style="font-size:18px;margin:6px 0 0">Browsers do not enforce CORS preflight on raw WebSocket upgrades. A malicious site (${c('http://evil.example')}) connects straight through.</p>`,
  `<p style="font-size:19px;margin:0"><b>${c('cors')} + ${c('allowRequest')} allow-list</b></p>
<p style="font-size:18px;margin:6px 0 0">Checking ${c('req.headers.origin')} inside ${c('allowRequest')} rejects foreign origins at the HTTP upgrade — before Socket.IO even runs middleware.</p>`,
)}`,
  },

  {
    t: 'Enforcing token expiry on live sockets (TODO 3)',
    body: `
${ts(`handleConnection(client: Socket) {
  const nd: NguoiDung = client.data.user;
  const t = setTimeout(() => client.disconnect(true), nd.exp * 1000 - Date.now());
  client.once('disconnect', () => clearTimeout(t));
}`, { hl: [3, 4] })}
${expirySvg()}
${box('What should the client do on io server disconnect?', 'A WebSocket handshake only verifies the JWT once at connect time. When kicked out at expiry, the client must <b>refresh the access token → reconnect → re-join the room → take the fresh snapshot</b>.', 'lam')}`,
  },

  {
    t: 'Rooms, ack errors & Snapshot + updates (TODO 4–6)',
    body: `
${ts(`@SubscribeMessage('theo-doi-phong')
async theoDoi(@MessageBody() phong: unknown, @ConnectedSocket() client: Socket) {
  if (typeof phong !== 'string' || !PHONG.includes(phong))
    return { ok: false, loi: 'PHONG_KHONG_CO' };
  for (const r of client.rooms) if (r.startsWith('phong:')) void client.leave(r);
  void client.join(\`phong:\${phong}\`);
  return { ok: true, banDo: await this.store.banDo(phong) };
}
phatDoi(phong: string, khung: string) {
  this.server.to(\`phong:\${phong}\`).emit('khung-doi',
    { phong, khung, trangThai: 'DA_DAT', tu: process.env.PORT });
}`, { sm: true, hl: [4, 5, 7, 10] })}
${roomsSvg()}`,
  },

  {
    t: 'Booking controller: commit first, announce second',
    body: `
${ts(`class DatDto { @IsString() @IsIn(PHONG) phong: string; @IsString() @IsIn(KHUNG) khung: string; }
@Controller('lich')
export class LichController {
  constructor(private readonly store: LichStore, private readonly bang: BangGateway) {}
  @Post()
  async dat(@Body() dto: DatDto, @Headers('authorization') auth = '') {
    const nd = await jwt.verifyAsync<NguoiDung>(auth.replace(/^Bearer /, ''))
      .catch(() => { throw new UnauthorizedException(); });
    if (!(await this.store.dat(dto.phong, dto.khung, nd.sub)))
      throw new ConflictException('Khung giờ đã có người đặt');
    this.bang.phatDoi(dto.phong, dto.khung);   // ONLY emit after SET NX succeeds
    return { ...dto, sv: nd.sub };
  }
}`, { sm: true, hl: [9, 11] })}
${flow([
  { t: '1. Verify JWT', s: '401 if invalid', mau: '#336791' },
  { t: '2. Redis SET NX', s: '409 if already taken', mau: '#e08a1e' },
  { t: '3. phatDoi()', s: 'emit after commit', mau: '#2f7d4f' },
  { t: '4. Return 201', s: '{ phong, khung, sv }', mau: '#b85a2b' },
], { h: 120, fs: 19 })}`,
  },

  {
    t: 'Bootstrap (main.ts) & two-instance e2e harness',
    giua: true,
    body: `
${two(
  cot(
    ts(`const app = await NestFactory.create(AppModule,
  { logger: ['error', 'warn'] });
app.useGlobalPipes(new ValidationPipe(
  { whitelist: true }));
const adapter = new RedisIoAdapter(app);
await adapter.connectToRedis(
  process.env.REDIS_URL
  ?? 'redis://127.0.0.1:41901/10');
app.useWebSocketAdapter(adapter);
app.enableShutdownHooks();
await app.listen(
  Number(process.env.PORT ?? 41991), '127.0.0.1');`, { sm: true, hl: [6, 9, 10] }),
    box('Why enableShutdownHooks()?', `Ensures ${c('LichStore.onApplicationShutdown()')} closes Redis cleanly when tests send ${c('SIGTERM')}.`, 'lam'),
  ),
  cot(
    `<p style="margin:0;font-size:21px"><b>How ${c('lab105.e2e.spec.ts')} tests two real apps:</b></p>`,
    steps([
      `<b>beforeAll:</b> ${c('redis.flushdb()')}, spawn two real ${c('node dist/lab105/main.js')} processes on ports <b>41991</b> and <b>41992</b>, wait until ready.`,
      `<b>Real clients:</b> connect ${c('socket.io-client')} with ${c("transports: ['websocket']")}, ${c('Origin')}, and ${c('auth.token')}.`,
      `<b>afterEach:</b> close all open sockets and call ${c('redis.flushdb()')} so every test starts clean.`,
      `<b>afterAll:</b> send ${c('SIGTERM')} to both child processes and disconnect the test Redis client.`,
    ]),
  ),
)}`,
  },

  {
    t: 'All 6 real e2e tests passing (Vitest)',
    body: `
${term(` RUN  v4.1.12 /home/sv/app
 ✓ …/lab105.e2e.spec.ts > 1. socket không token / token sai bị từ chối lúc bắt tay 37ms
 ✓ …/lab105.e2e.spec.ts > 2. Origin lạ bị từ chối dù token đúng (CSWSH) 10ms
 ✓ …/lab105.e2e.spec.ts > 3. đặt ở bản A, tab xem cùng phòng ở bản B thấy ngay; … 351ms
 ✓ …/lab105.e2e.spec.ts > 4. hai người đặt cùng khung ở hai bản cùng lúc: … 326ms
 ✓ …/lab105.e2e.spec.ts > 5. phòng không có ⇒ ack báo lỗi, không treo; đổi phòng … 329ms
 ✓ …/lab105.e2e.spec.ts > 6. token hết hạn ⇒ server ngắt socket 1440ms
 Test Files  1 passed (1)
      Tests  6 passed (6)
   Start at  09:38:22
   Duration  4.24s (transform 57ms, setup 0ms, import 377ms, tests 3.60s, environment 0ms)`, { sm: true, title: 'vitest · real two-instance run', hl: [9] })}
${cards([
  ['⏱ Why ~330 ms on tests 3–5?', `Cross-instance assertions wait ${c('ngu(300)')} (300 ms deadline) to verify the event arrives — or that unwanted events stay absent.`],
  ['⏱ Why 1440 ms on test 6?', `Test 6 signs a 2-second JWT (${c('tok(7, 2)')}) and awaits <span style="white-space:nowrap">${c("'io server disconnect'")}</span>.`],
  ['🧪 Real sockets, real ports', `Test 3 asserts ${c("tu: '41991'")} on a watcher connected to <b>41992</b> — proving cross-process delivery via Redis.`],
], 3)}`,
  },

  {
    t: 'Prove the tests have teeth: 3 mutation checks',
    giua: true,
    body: `
<p style="margin:0;font-size:22px">Green tests only matter if they turn <b>red</b> for the bug they test — ${kw('Mutation check', 'break code on purpose')}</p>
${bang(['Deliberate break', 'Which tests fail', 'Score', 'Lesson revealed'], [
  [`<b>Break 1:</b> remove ${c('useWebSocketAdapter')}`, 'Tests 3 &amp; 4', '<span class="do">2 failed · 4 passed</span>', 'Zero runtime errors — watcher on B silently gets <b>[]</b>'],
  [`<b>Break 2:</b> remove ${c('allowRequest')}`, 'Test 2 only', '<span class="do">1 failed · 5 passed</span>', `${c('cors')} alone does not block the ${c('websocket')} transport`],
  [`<b>Break 3:</b> ${c('phatDoi()')} before ${c('store.dat()')}`, 'Test 4 only', '<span class="do">1 failed · 5 passed</span>', 'Race loser emits a fake update → watcher gets <b>2</b> messages'],
], { co: 19, crit: true })}
${box('Rebuild warning after hand-editing dist/', `Edit the compiled JS in ${c('dist/')} to run each mutation, then rebuild from scratch with ${c('rm -rf dist *.tsbuildinfo')} — an incremental TypeScript build will <b>not</b> overwrite a hand-edited ${c('dist/')} file.`, 'do2')}`,
  },

  {
    t: 'Real failure output from the 3 mutations',
    body: `
${term(`   × 3. đặt ở bản A, tab xem cùng phòng ở bản B thấy ngay; phòng khác không thấy 355ms
   × 4. hai người đặt cùng khung ở hai bản cùng lúc: một 201, một 409, … 324ms
AssertionError: expected [] to deeply equal [ { phong: 'L1', …(3) } ]
      Tests  2 failed | 4 passed (6)`, { sm: true, title: 'Break 1 · remove app.useWebSocketAdapter(adapter)', hl: [3] })}
${term(`   × 2. Origin lạ bị từ chối dù token đúng (CSWSH) 11ms
AssertionError: expected 'connect' to be 'connect_error: websocket error' // Object.is equality
      Tests  1 failed | 5 passed (6)`, { sm: true, title: 'Break 2 · remove allowRequest', hl: [2] })}
${term(`   × 4. hai người đặt cùng khung ở hai bản cùng lúc: một 201, một 409, … 337ms
AssertionError: expected [ { phong: 'L3', …(3) }, …(1) ] to have a length of 1 but got 2
      Tests  1 failed | 5 passed (6)`, { sm: true, title: 'Break 3 · phatDoi() BEFORE store.dat()', hl: [2] })}
${box('Why Break 1 is the scariest in production', 'Nothing throws and single-instance tests stay green — you only discover the silent blackout on instance B when you test with <b>two real instances</b>.', 'lam')}`,
  },

  {
    t: 'Common traps: race order, state & room cleanup',
    giua: true,
    body: `
${raceSvg()}
${vsd(
  `<ul style="font-size:18px;margin:0;padding-left:22px;gap:5px">
<li>Emit ${c('khung-doi')} before ${c('store.dat()')} commits</li>
<li>Store room slots in an in-memory ${c('Map')}</li>
<li>Ignore unknown rooms or forget to leave old ${c('phong:*')}</li>
</ul>`,
  `<ul style="font-size:18px;margin:0;padding-left:22px;gap:5px">
<li>Commit via Redis ${c('SET NX')} first, emit <b>only on OK</b></li>
<li>Keep both slot state and Socket.IO adapter in Redis</li>
<li>Return ${c('{ ok: false }')} in ack; leave old room before joining</li>
</ul>`,
)}`,
  },

  {
    t: 'Interviewers will ask',
    giua: true,
    body: `
${icards([
  [icoTerm, '1 · E2E-testing across 2 instances?', 'Start <b>two real app processes</b>, connect real clients to different instances, act via HTTP on one, and assert on the other within a deadline.'],
  [icoCheck, '2 · Why announce only after SET NX?', 'An announcement is a <b>statement of fact</b>. In a concurrent race, the losing request (409) must never announce a booking that did not happen.'],
  [icoCam, '3 · Why return a snapshot in the ack?', `Live updates only report changes <i>after</i> joining. Without the initial ${c('banDo')} snapshot, the tab starts from stale or empty data.`],
  [icoRefresh, '4 · Client action on token expiry?', `On ${c('io server disconnect')}: refresh the access token, reconnect the socket, re-join the room, and apply the fresh snapshot from the ack.`],
], 2, { fs: 19 })}
${box('Vocabulary that signals real experience', `${kw('Snapshot + updates', 'full state in ack, then deltas')} &nbsp; ${kw('SET NX', 'atomic winner')} &nbsp; ${kw('Mutation check', 'break to prove tests')}`, 'lam')}`,
  },

  {
    t: 'Mini-exercise: predict the bug & timer cleanup',
    giua: true,
    body: `
<p style="margin:0">Before reading the green box, trace these three lab scenarios:</p>
${steps([
  `Delete ${c('for (const r of client.rooms) ... client.leave(r)')} from ${c('theoDoi()')}. Which test (1–6) turns red, and what ends up in ${c('nb')}?`,
  `A client connects with a 2 s token and closes its tab at 0.5 s. Why does ${c("client.once('disconnect', () => clearTimeout(t))")} matter at scale?`,
  `After hand-editing ${c('dist/')} for Break 1, you run a normal incremental build. Why might tests 3 &amp; 4 stay red?`,
])}
${box('Solution', `1) <b>Test 5 fails</b>: after switching ${c('L1')} → ${c('L2')}, the client stays in ${c('phong:L1')}, so booking ${c('L1 · 12:30')} pushes a ${c('khung-doi')} event into ${c('nb')} instead of ${c('[]')}.<br>2) Without ${c('clearTimeout(t)')}, thousands of closed sockets leave timers and closures pinned in RAM until expiry.<br>3) Incremental TypeScript skips unchanged ${c('.ts')} files — run ${c('rm -rf dist *.tsbuildinfo')} for a clean rebuild.`, 'xanh')}`,
  },

  {
    t: 'Check yourself',
    to: true,
    giua: true,
    body: `
<ol>
<li>Why must we add ${c('allowRequest')} when ${c('@WebSocketGateway({ cors: { origin: CHO_PHEP } })')} is already configured?</li>
<li>Two students book ${c('L3 · 07:30')} simultaneously on instance A and instance B. Which two mechanisms ensure one <b>201</b>, one <b>409</b>, and exactly one update?</li>
<li>Why does ${c('theo-doi-phong')} return ${c("{ ok: false, loi: 'PHONG_KHONG_CO' }")} in the ack instead of staying silent?</li>
</ol>
${box('Answers', `1) CORS does not block raw WebSocket upgrades; ${c('allowRequest')} stops foreign ${c('Origin')} headers (CSWSH) at handshake. 2) Atomic Redis ${c('SET NX')} picks one winner, and calling ${c('phatDoi()')} <i>after</i> ${c('store.dat()')} ensures the loser never emits. 3) The client awaits ${c('emitWithAck')} with a timeout — returning a structured ack reports business errors immediately without hanging.`, 'xanh')}`,
  },

  {
    t: 'Summary & key terms',
    body: `
${bang(['Key term', 'Meaning in this lab'], [
  ['Snapshot + updates', `Full room state (${c('banDo')}) returned in the join ack, followed only by incremental ${c('khung-doi')} changes.`],
  ['SET NX', 'Atomic Redis "set if absent" — guarantees exactly one booking winner across all instances.'],
  ['Mutation check', 'Deliberately breaking the built code to verify the exact right test fails.'],
], { co: 19, crit: true })}
<ul style="font-size:21px;gap:5px">
<li><b>Gate:</b> JWT in handshake middleware (${c('server.use')}) + ${c('Origin')} allow-list (${c('allowRequest')}) + expiry timer.</li>
<li><b>Rooms:</b> one room per resource (${c('phong:<id>')}), one room per tab, business errors inside the ack.</li>
<li><b>Scale:</b> two instances need <b>both</b> the Redis adapter and shared state — never in-memory maps.</li>
<li><b>Integrity:</b> announce only after commit; prove every test has teeth by breaking the code.</li>
</ul>
${box('Related lessons & docs', `<b>Lessons:</b> NestJS 10.2 (auth &amp; adapter) · NestJS 9.4 (mutation checks) · Node.js 12.4 (Redis ${c('SET NX')})<br><b>Docs:</b> Socket.IO Testing (${c('emitWithAck')}) · Redis ${c('SET')} (${c('NX')} option)`, 'lam')}`,
  },
]);
