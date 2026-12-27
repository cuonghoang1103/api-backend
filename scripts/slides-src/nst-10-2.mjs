/**
 * nst-10-2 — NestJS · Chapter 10 · Lesson 10.2
 * "Authenticating sockets, rooms per resource, and scaling with the Redis adapter"
 * Source: ngu-canh/bai-web.html (EN/VI). Code and terminal outputs are real runs from the lesson.
 */
import { lamDeck, ts, term, bang, two, cot, box, steps, cards, icards, iconSvg, kw, vsd, c, cap } from './_nst-chung.mjs';

export const deck = {
  key: 'nst-10-2',
  code: 'NEST 10.2',
  title: 'Authenticating sockets, rooms & Redis adapter',
  sub: 'Four places a "logged-in" socket lies — and scaling across instances',
};

/* SVG 1 — Everyday analogy: the dormitory gate. */
const dormGateSvg = () => `<svg viewBox="0 0 1110 270" width="1110" height="270" font-family="Arial">
  <defs><marker id="dgA" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#b85a2b"/></marker></defs>
  <!-- 1. Gate -->
  <rect x="10" y="10" width="320" height="250" rx="14" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <rect x="128" y="34" width="84" height="62" rx="10" fill="#fff" stroke="#336791" stroke-width="2.5"/>
  <rect x="144" y="50" width="30" height="20" rx="3" fill="#336791"/>
  <circle cx="192" cy="60" r="9" fill="#2f7d4f"/>
  <path d="M104,112 L236,112" stroke="#336791" stroke-width="4" stroke-linecap="round"/>
  <path d="M120,112 L120,136 M220,112 L220,136" stroke="#336791" stroke-width="4" stroke-linecap="round"/>
  <text x="170" y="168" text-anchor="middle" font-size="20" font-weight="800" fill="#245077">Check card at the gate</text>
  <text x="170" y="196" text-anchor="middle" font-size="17" fill="#555">not inside the lobby</text>
  <rect x="30" y="212" width="280" height="34" rx="8" fill="#336791"/>
  <text x="170" y="235" text-anchor="middle" font-size="16" font-weight="700" fill="#fff">= Handshake middleware</text>

  <line x1="336" y1="135" x2="388" y2="135" stroke="#b85a2b" stroke-width="3.5" marker-end="url(#dgA)"/>

  <!-- 2. Floor doors -->
  <rect x="395" y="10" width="320" height="250" rx="14" fill="#fff7ef" stroke="#e08a1e" stroke-width="2.5"/>
  <rect x="468" y="34" width="68" height="96" rx="6" fill="#e2f4e9" stroke="#2f7d4f" stroke-width="2.5"/>
  <circle cx="502" cy="70" r="10" fill="#2f7d4f"/>
  <circle cx="522" cy="92" r="4" fill="#2f7d4f"/>
  <rect x="574" y="34" width="68" height="96" rx="6" fill="#fde2e0" stroke="#c0392b" stroke-width="2.5"/>
  <rect x="598" y="64" width="20" height="16" rx="3" fill="#c0392b"/>
  <path d="M602,64 V58 A6,6 0 0,1 614,58 V64" fill="none" stroke="#c0392b" stroke-width="2.5"/>
  <circle cx="628" cy="92" r="4" fill="#c0392b"/>
  <text x="555" y="168" text-anchor="middle" font-size="20" font-weight="800" fill="#b85a2b">Card opens your floor</text>
  <text x="555" y="196" text-anchor="middle" font-size="17" fill="#555">resident ≠ every room</text>
  <rect x="415" y="212" width="280" height="34" rx="8" fill="#e08a1e"/>
  <text x="555" y="235" text-anchor="middle" font-size="16" font-weight="700" fill="#fff">= Room authorization</text>

  <line x1="721" y1="135" x2="773" y2="135" stroke="#b85a2b" stroke-width="3.5" marker-end="url(#dgA)"/>

  <!-- 3. Expired card -->
  <rect x="780" y="10" width="320" height="250" rx="14" fill="#fdf0ee" stroke="#c0392b" stroke-width="2.5"/>
  <circle cx="940" cy="82" r="44" fill="#fff" stroke="#c0392b" stroke-width="3"/>
  <path d="M940,56 V82 L960,94" fill="none" stroke="#c0392b" stroke-width="3.5" stroke-linecap="round"/>
  <circle cx="976" cy="52" r="14" fill="#c0392b"/>
  <path d="M970,46 L982,58 M982,46 L970,58" stroke="#fff" stroke-width="2.5" stroke-linecap="round"/>
  <text x="940" y="168" text-anchor="middle" font-size="20" font-weight="800" fill="#a52a1d">Expired card stops now</text>
  <text x="940" y="196" text-anchor="middle" font-size="17" fill="#555">not "on next swipe"</text>
  <rect x="800" y="212" width="280" height="34" rx="8" fill="#c0392b"/>
  <text x="940" y="235" text-anchor="middle" font-size="16" font-weight="700" fill="#fff">= Disconnect timer (exp)</text>
</svg>`;

/* SVG 2 — HTTP vs WebSocket lifecycle. */
const httpVsWsSvg = () => `<svg viewBox="0 0 1110 245" width="1110" height="245" font-family="Arial">
  <defs><marker id="hwA" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#336791"/></marker></defs>
  <!-- HTTP row -->
  <rect x="10" y="12" width="170" height="94" rx="12" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <text x="95" y="54" text-anchor="middle" font-size="22" font-weight="800" fill="#245077">HTTP</text>
  <text x="95" y="82" text-anchor="middle" font-size="16" fill="#555">checked every call</text>

  <rect x="215" y="24" width="245" height="70" rx="10" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="337" y="54" text-anchor="middle" font-size="18" font-weight="700" fill="#1f6b40">Req 1 + JWT</text>
  <text x="337" y="80" text-anchor="middle" font-size="16" fill="#555">passes Guard → 200</text>

  <rect x="500" y="24" width="245" height="70" rx="10" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="622" y="54" text-anchor="middle" font-size="18" font-weight="700" fill="#1f6b40">Req 2 + JWT</text>
  <text x="622" y="80" text-anchor="middle" font-size="16" fill="#555">passes Guard → 200</text>

  <rect x="785" y="24" width="310" height="70" rx="10" fill="#fdf0ee" stroke="#c0392b" stroke-width="2.5"/>
  <text x="940" y="54" text-anchor="middle" font-size="18" font-weight="700" fill="#a52a1d">Req 3 (expired JWT)</text>
  <text x="940" y="80" text-anchor="middle" font-size="16" fill="#a52a1d">blocked by Guard → 401</text>

  <!-- WebSocket row -->
  <rect x="10" y="132" width="170" height="100" rx="12" fill="#fff7ef" stroke="#e08a1e" stroke-width="2.5"/>
  <text x="95" y="176" text-anchor="middle" font-size="22" font-weight="800" fill="#b85a2b">Socket</text>
  <text x="95" y="204" text-anchor="middle" font-size="16" fill="#555">lives for hours</text>

  <rect x="215" y="140" width="245" height="84" rx="10" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <text x="337" y="174" text-anchor="middle" font-size="19" font-weight="800" fill="#245077">1× Handshake</text>
  <text x="337" y="204" text-anchor="middle" font-size="16" fill="#555">checked once (if at all)</text>

  <line x1="464" y1="182" x2="494" y2="182" stroke="#336791" stroke-width="3" marker-end="url(#hwA)"/>

  <rect x="500" y="140" width="595" height="84" rx="10" fill="#fdf0ee" stroke="#c0392b" stroke-width="2.5" stroke-dasharray="8 5"/>
  <text x="797" y="174" text-anchor="middle" font-size="19" font-weight="800" fill="#a52a1d">Open for hours — broadcasts &amp; room events keep flowing</text>
  <text x="797" y="204" text-anchor="middle" font-size="16" fill="#555">No guard on connect · 100 ms race · open rooms · no 401 on exp</text>
</svg>`;

/* SVG 3 — Lie #2: 100 ms race in handleConnection vs server.use(). */
const raceSvg = () => `<svg viewBox="0 0 1110 286" width="1110" height="286" font-family="Arial">
  <defs>
    <marker id="rRed" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#c0392b"/></marker>
    <marker id="rGrn" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#2f7d4f"/></marker>
  </defs>
  <!-- Wrong track -->
  <rect x="8" y="8" width="1094" height="126" rx="12" fill="#fdf0ee" stroke="#c0392b" stroke-width="2.5"/>
  <text x="26" y="34" font-size="18" font-weight="800" fill="#a52a1d">✗ KIEU=connection — handleConnection() runs AFTER Socket.IO accepts</text>

  <rect x="26" y="48" width="195" height="72" rx="9" fill="#fff" stroke="#c0392b" stroke-width="2"/>
  <text x="123" y="78" text-anchor="middle" font-size="17" font-weight="700" fill="#262626">Socket accepted</text>
  <text x="123" y="104" text-anchor="middle" font-size="16" fill="#666">joins default room</text>
  <line x1="224" y1="84" x2="250" y2="84" stroke="#c0392b" stroke-width="3" marker-end="url(#rRed)"/>

  <rect x="256" y="48" width="180" height="72" rx="9" fill="#fff" stroke="#c0392b" stroke-width="2"/>
  <text x="346" y="78" text-anchor="middle" font-size="17" font-weight="700" fill="#262626">Client sees</text>
  <text x="346" y="104" text-anchor="middle" font-size="16" fill="#a52a1d">'connect' event</text>
  <line x1="439" y1="84" x2="465" y2="84" stroke="#c0392b" stroke-width="3" marker-end="url(#rRed)"/>

  <rect x="471" y="48" width="365" height="72" rx="9" fill="#fde2e0" stroke="#c0392b" stroke-width="2.5"/>
  <text x="653" y="78" text-anchor="middle" font-size="17" font-weight="800" fill="#a52a1d">await xacThuc() — 100 ms DB check</text>
  <text x="653" y="104" text-anchor="middle" font-size="16" font-weight="700" fill="#a52a1d">21 broadcasts leak in (every 5 ms)!</text>
  <line x1="839" y1="84" x2="865" y2="84" stroke="#c0392b" stroke-width="3" marker-end="url(#rRed)"/>

  <rect x="871" y="48" width="214" height="72" rx="9" fill="#fff" stroke="#c0392b" stroke-width="2"/>
  <text x="978" y="78" text-anchor="middle" font-size="17" font-weight="700" fill="#262626">disconnect(true)</text>
  <text x="978" y="104" text-anchor="middle" font-size="16" fill="#666">too late for SV 9</text>

  <!-- Right track -->
  <rect x="8" y="152" width="1094" height="126" rx="12" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="26" y="178" font-size="18" font-weight="800" fill="#1f6b40">✓ KIEU=middleware — server.use() in afterInit() runs BEFORE accept</text>

  <rect x="26" y="192" width="225" height="72" rx="9" fill="#fff" stroke="#2f7d4f" stroke-width="2"/>
  <text x="138" y="222" text-anchor="middle" font-size="17" font-weight="700" fill="#262626">Handshake arrives</text>
  <text x="138" y="248" text-anchor="middle" font-size="16" fill="#666">not in any room yet</text>
  <line x1="254" y1="228" x2="294" y2="228" stroke="#2f7d4f" stroke-width="3" marker-end="url(#rGrn)"/>

  <rect x="300" y="192" width="380" height="72" rx="9" fill="#fff" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="490" y="222" text-anchor="middle" font-size="17" font-weight="800" fill="#1f6b40">server.use() awaits xacThuc() — 100 ms</text>
  <text x="490" y="248" text-anchor="middle" font-size="16" fill="#555">broadcasts never reach this socket</text>
  <line x1="683" y1="228" x2="723" y2="228" stroke="#2f7d4f" stroke-width="3" marker-end="url(#rGrn)"/>

  <rect x="729" y="192" width="356" height="72" rx="9" fill="#e2f4e9" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="907" y="222" text-anchor="middle" font-size="17" font-weight="800" fill="#1f6b40">next(new Error('unauthorized: …'))</text>
  <text x="907" y="248" text-anchor="middle" font-size="16" fill="#1f6b40">connect_error · 0 msgs received</text>
</svg>`;

/* SVG 4 — Lie #3: Room IDOR over WebSocket. */
const roomIdorSvg = () => `<svg viewBox="0 0 1110 170" width="1110" height="170" font-family="Arial">
  <defs>
    <marker id="riR" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#c0392b"/></marker>
    <marker id="riG" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#2f7d4f"/></marker>
  </defs>
  <rect x="10" y="23" width="215" height="124" rx="12" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <text x="117" y="60" text-anchor="middle" font-size="22" font-weight="800" fill="#245077">SV 7</text>
  <text x="117" y="90" text-anchor="middle" font-size="16" fill="#444">authenticated (sub: 7)</text>
  <text x="117" y="116" text-anchor="middle" font-size="16" font-weight="700" fill="#b85a2b">emits theo-doi-lich "2"</text>

  <line x1="229" y1="62" x2="296" y2="44" stroke="#c0392b" stroke-width="3" marker-end="url(#riR)"/>
  <line x1="229" y1="108" x2="296" y2="126" stroke="#2f7d4f" stroke-width="3" marker-end="url(#riG)"/>

  <!-- Unchecked path -->
  <rect x="304" y="6" width="350" height="72" rx="10" fill="#fdf0ee" stroke="#c0392b" stroke-width="2.5"/>
  <text x="479" y="35" text-anchor="middle" font-size="17" font-weight="800" fill="#a52a1d">✗ No owner check</text>
  <text x="479" y="61" text-anchor="middle" font-size="16" fill="#444">client.join('lich:2') succeeds</text>
  <line x1="658" y1="42" x2="718" y2="42" stroke="#c0392b" stroke-width="3" marker-end="url(#riR)"/>

  <rect x="726" y="6" width="374" height="72" rx="10" fill="#fde2e0" stroke="#c0392b" stroke-width="2.5"/>
  <text x="913" y="35" text-anchor="middle" font-size="17" font-weight="800" fill="#a52a1d">Room lich:2 (belongs to SV 8)</text>
  <text x="913" y="61" text-anchor="middle" font-size="16" fill="#a52a1d">leaks "mã cửa phòng lab 4471"</text>

  <!-- Checked path -->
  <rect x="304" y="92" width="350" height="72" rx="10" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="479" y="121" text-anchor="middle" font-size="17" font-weight="800" fill="#1f6b40">✓ KIEM_CHU=1 in join handler</text>
  <text x="479" y="147" text-anchor="middle" font-size="16" fill="#444">ADMIN or CHU_LICH[id] === nd.sub</text>
  <line x1="658" y1="128" x2="718" y2="128" stroke="#2f7d4f" stroke-width="3" marker-end="url(#riG)"/>

  <rect x="726" y="92" width="374" height="72" rx="10" fill="#e2f4e9" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="913" y="121" text-anchor="middle" font-size="17" font-weight="800" fill="#1f6b40">Rejected → WsException</text>
  <text x="913" y="147" text-anchor="middle" font-size="16" fill="#1f6b40">"Không phải lịch của bạn" · 0 leaks</text>
</svg>`;

/* SVG 5 — Lie #4: Token expires at 2s, socket stays alive without timer. */
const expirySvg = () => `<svg viewBox="0 0 1110 194" width="1110" height="194" font-family="Arial">
  <defs>
    <marker id="exR" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#c0392b"/></marker>
    <marker id="exG" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#2f7d4f"/></marker>
  </defs>
  <line x1="455" y1="8" x2="455" y2="188" stroke="#e08a1e" stroke-width="3" stroke-dasharray="7 5"/>
  <rect x="372" y="2" width="166" height="28" rx="6" fill="#e08a1e"/>
  <text x="455" y="22" text-anchor="middle" font-size="16" font-weight="800" fill="#fff">t = 2 s · JWT exp</text>

  <rect x="10" y="60" width="235" height="84" rx="12" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <text x="127" y="96" text-anchor="middle" font-size="18" font-weight="800" fill="#245077">t = 0 s · SV 7 connects</text>
  <text x="127" y="124" text-anchor="middle" font-size="16" fill="#555">JWT valid for 2 seconds</text>

  <path d="M249,88 L540,66" stroke="#c0392b" stroke-width="3" marker-end="url(#exR)"/>
  <path d="M249,116 L540,142" stroke="#2f7d4f" stroke-width="3" marker-end="url(#exG)"/>

  <rect x="548" y="34" width="552" height="68" rx="10" fill="#fdf0ee" stroke="#c0392b" stroke-width="2.5"/>
  <text x="824" y="62" text-anchor="middle" font-size="18" font-weight="800" fill="#a52a1d">✗ Default: t = 3 s (1 s past exp) → connected=true</text>
  <text x="824" y="88" text-anchor="middle" font-size="16" fill="#555">still receives 2 broadcasts — sockets never send a "next request"</text>

  <rect x="548" y="114" width="552" height="68" rx="10" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="824" y="142" text-anchor="middle" font-size="18" font-weight="800" fill="#1f6b40">✓ HET_HAN=1: timer fires at exp → disconnect(true)</text>
  <text x="824" y="168" text-anchor="middle" font-size="16" fill="#555">t = 3 s → connected=false, 0 broadcasts; client refreshes &amp; reconnects</text>
</svg>`;

/* SVG 6 — Hacker corner: CSWSH attack flow. */
const cswshSvg = () => `<svg viewBox="0 0 1110 215" width="1110" height="215" font-family="Arial">
  <defs><marker id="csA" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#c0392b"/></marker></defs>
  <rect x="10" y="20" width="235" height="145" rx="12" fill="#fff7ef" stroke="#e08a1e" stroke-width="2.5"/>
  <text x="127" y="56" text-anchor="middle" font-size="19" font-weight="800" fill="#b85a2b">1. Victim visits link</text>
  <text x="127" y="92" text-anchor="middle" font-size="17" fill="#444">opens evil.com</text>
  <text x="127" y="122" text-anchor="middle" font-size="16" fill="#666">already logged into app</text>
  <line x1="248" y1="92" x2="286" y2="92" stroke="#c0392b" stroke-width="3.5" marker-end="url(#csA)"/>

  <rect x="292" y="20" width="245" height="145" rx="12" fill="#fdf0ee" stroke="#c0392b" stroke-width="2.5"/>
  <text x="414" y="56" text-anchor="middle" font-size="19" font-weight="800" fill="#a52a1d">2. Opens WebSocket</text>
  <text x="414" y="92" text-anchor="middle" font-size="16" font-family="Menlo,monospace" fill="#333">new WebSocket(app)</text>
  <text x="414" y="122" text-anchor="middle" font-size="16" fill="#a52a1d">no SOP / no CORS block</text>
  <line x1="540" y1="92" x2="578" y2="92" stroke="#c0392b" stroke-width="3.5" marker-end="url(#csA)"/>

  <rect x="584" y="20" width="245" height="145" rx="12" fill="#fdf0ee" stroke="#c0392b" stroke-width="2.5"/>
  <text x="706" y="56" text-anchor="middle" font-size="19" font-weight="800" fill="#a52a1d">3. Auto-sends cookie</text>
  <text x="706" y="92" text-anchor="middle" font-size="16" fill="#444">victim's session cookie</text>
  <text x="706" y="122" text-anchor="middle" font-size="16" font-family="Menlo,monospace" fill="#a52a1d">Origin: evil.com</text>
  <line x1="832" y1="92" x2="870" y2="92" stroke="#c0392b" stroke-width="3.5" marker-end="url(#csA)"/>

  <rect x="876" y="20" width="224" height="145" rx="12" fill="#fde2e0" stroke="#c0392b" stroke-width="3"/>
  <text x="988" y="56" text-anchor="middle" font-size="19" font-weight="800" fill="#a52a1d">4. Account hijacked</text>
  <text x="988" y="92" text-anchor="middle" font-size="16" fill="#444">server ignores Origin</text>
  <text x="988" y="122" text-anchor="middle" font-size="16" font-weight="700" fill="#a52a1d">reads &amp; sends msgs</text>

  <text x="555" y="200" text-anchor="middle" font-size="18" font-weight="700" fill="#a52a1d">Cookie auth + missing Origin check = Cross-Site WebSocket Hijacking (CSWSH)</text>
</svg>`;

/* SVG 7 — Two instances: in-memory split vs Redis adapter. */
const redisScaleSvg = () => `<svg viewBox="0 0 1110 272" width="1110" height="272" font-family="Arial">
  <defs>
    <marker id="rdA" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#b85a2b"/></marker>
    <marker id="rdG" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#2f7d4f"/></marker>
  </defs>
  <!-- Left: Default in-memory -->
  <rect x="8" y="8" width="532" height="256" rx="14" fill="#fdf0ee" stroke="#c0392b" stroke-width="2.5"/>
  <text x="274" y="38" text-anchor="middle" font-size="19" font-weight="800" fill="#a52a1d">✗ Default in-memory adapter (room split)</text>

  <rect x="26" y="56" width="222" height="106" rx="10" fill="#fff" stroke="#336791" stroke-width="2.5"/>
  <text x="137" y="84" text-anchor="middle" font-size="18" font-weight="800" fill="#245077">Instance A :41971</text>
  <text x="137" y="112" text-anchor="middle" font-size="16" fill="#444">lich:1 → [SV 7]</text>
  <text x="137" y="140" text-anchor="middle" font-size="16" font-weight="700" fill="#1f6b40">POST /duyet → SV 7 ✓</text>

  <line x1="274" y1="58" x2="274" y2="160" stroke="#c0392b" stroke-width="3" stroke-dasharray="6 5"/>
  <circle cx="274" cy="109" r="15" fill="#c0392b"/>
  <path d="M268,103 L280,115 M280,103 L268,115" stroke="#fff" stroke-width="2.5"/>

  <rect x="300" y="56" width="222" height="106" rx="10" fill="#fff" stroke="#336791" stroke-width="2.5"/>
  <text x="411" y="84" text-anchor="middle" font-size="18" font-weight="800" fill="#245077">Instance B :41972</text>
  <text x="411" y="112" text-anchor="middle" font-size="16" fill="#444">lich:1 → [admin]</text>
  <text x="411" y="140" text-anchor="middle" font-size="16" font-weight="700" fill="#a52a1d">hears nothing ✗</text>

  <rect x="26" y="182" width="496" height="66" rx="9" fill="#fde2e0" stroke="#c0392b" stroke-width="1.5"/>
  <text x="274" y="210" text-anchor="middle" font-size="17" font-weight="800" fill="#a52a1d">cucBo: 1 · toanCum: 1</text>
  <text x="274" y="236" text-anchor="middle" font-size="16" fill="#555">Each room lives in one process's RAM — silent miss</text>

  <!-- Right: Redis adapter -->
  <rect x="570" y="8" width="532" height="256" rx="14" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="836" y="38" text-anchor="middle" font-size="19" font-weight="800" fill="#1f6b40">✓ RedisIoAdapter (@socket.io/redis-adapter)</text>

  <rect x="588" y="56" width="224" height="92" rx="10" fill="#fff" stroke="#336791" stroke-width="2.5"/>
  <text x="700" y="86" text-anchor="middle" font-size="18" font-weight="800" fill="#245077">Instance A :41971</text>
  <text x="700" y="116" text-anchor="middle" font-size="16" font-weight="700" fill="#1f6b40">SV 7 gets lich-doi ✓</text>

  <rect x="860" y="56" width="224" height="92" rx="10" fill="#fff" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="972" y="86" text-anchor="middle" font-size="18" font-weight="800" fill="#1f6b40">Instance B :41972</text>
  <text x="972" y="116" text-anchor="middle" font-size="16" font-weight="700" fill="#1f6b40">admin gets lich-doi ✓</text>

  <path d="M715,150 L768,184" stroke="#b85a2b" stroke-width="3" marker-end="url(#rdA)"/>
  <text x="690" y="177" text-anchor="middle" font-size="16" font-weight="700" fill="#b85a2b">pub</text>
  <path d="M904,184 L957,150" stroke="#2f7d4f" stroke-width="3" marker-end="url(#rdG)"/>
  <text x="974" y="177" text-anchor="middle" font-size="16" font-weight="700" fill="#1f6b40">sub</text>

  <rect x="650" y="186" width="372" height="66" rx="10" fill="#fff7ef" stroke="#e08a1e" stroke-width="2.5"/>
  <text x="836" y="214" text-anchor="middle" font-size="18" font-weight="800" fill="#b85a2b">Redis Pub/Sub (pub + sub)</text>
  <text x="836" y="240" text-anchor="middle" font-size="16" fill="#555">relays room emits · cucBo: 1 · toanCum: 2</text>
</svg>`;

export const slides = lamDeck({ chuong: 'Chapter 10 — Real time and…', bai: '10.2' }, [
  /* 1. Cover */
  {
    cover: true,
    t: 'Authenticating sockets,<br>rooms &amp; Redis adapter',
    sub: 'Four places a "logged-in" socket lies to you —<br>and how two NestJS instances behave as one.',
  },

  /* 2. Learning goals */
  {
    t: 'What you will get from this lesson',
    body: `
${steps([
  `Why ${c('@UseGuards')} never runs on connect — and how anonymous sockets catch broadcasts`,
  `The <b>100 ms race</b> in ${c('handleConnection')} vs authenticating in ${c('server.use()')} middleware`,
  `Preventing <b>IDOR over WebSocket</b> by authorizing every room join per resource`,
  `Disconnecting sockets when a <b>JWT expires</b>, and stopping <b>CSWSH</b> with ${c('allowRequest')}`,
  `Scaling across multiple NestJS instances with ${c('RedisIoAdapter')} so rooms never split`,
])}
${cards([
  ['21 leaked broadcasts', 'Measured during a 100 ms DB check in <code class="i">handleConnection</code>.'],
  ['0 CORS protection', 'WebSocket ignores CORS — <code class="i">allowRequest</code> enforces <code class="i">Origin</code>.'],
  ['2 pods → 1 room', 'With <code class="i">RedisIoAdapter</code>, <code class="i">fetchSockets()</code> counts the cluster.'],
], 3)}
${box('Scope &amp; prior lessons', 'Generic WebSocket theory (handshake tokens, authenticated ≠ authorized) is in <b>Node.js 11.3</b>; sticky sessions &amp; backpressure are in <b>Node.js 11.4</b>. Here we measure the NestJS-specific traps on real runs.', 'lam')}`,
  },

  /* 3. Everyday analogy */
  {
    t: 'Everyday analogy: the dormitory gate',
    body: `
${dormGateSvg()}
<p style="font-size:23px;margin:0">A dormitory checks your card <b>at the gate</b>, not after you sit in the lobby hearing announcements. Being a resident opens <b>your floor</b>, not every door. A card that expired last night stops working immediately.</p>
${box('Three checks you must wire yourself', 'Over HTTP every request flashes its token to a guard. A socket is checked once (if at all) and lives for hours — Nest leaves all three gates to you.', 'lam')}`,
  },

  /* 4. HTTP vs WebSocket */
  {
    t: 'HTTP vs WebSocket: four places a socket lies',
    body: `
${httpVsWsSvg()}
${cards([
  ['1 · @UseGuards', 'Runs per message only — anonymous sockets still connect &amp; hear broadcasts.'],
  ['2 · handleConnection', 'Runs <b>after</b> accept: a 100 ms async DB lookup leaks 21 messages.'],
  ['3 · Room joins', 'Logged-in SV 7 joins SV 8\'s room <code class="i">lich:2</code> with zero error.'],
  ['4 · Expired JWT', 'Token expires after 2 s, yet the socket stays open and receives events.'],
], 4)}`,
  },

  /* 5. Lie #1: @UseGuards */
  {
    t: 'Lie #1: @UseGuards does not guard the connection',
    body: `
${ts(`@Injectable()
export class WsDaDangNhap implements CanActivate {
  canActivate(ctx: ExecutionContext) {
    const client = ctx.switchToWs().getClient<Socket>();
    if (!client.data.user) throw new WsException('Chưa đăng nhập');
    return true;
  }
}`, { sm: true, hl: [5] })}
${term(`[khách (không token)] connect
$ curl -X POST 41971/thong-bao -d '{"n":3}'
[khách] đã nhận 3 thông báo phát cho mọi người
[khách (không token)] nhận 'exception': {"status":"error","message":"Chưa đăng nhập",…}
[khách (không token)] disconnect: io client disconnect (đã nhận 3 thông báo)
[Nest] LOG [PhongGateway] + ẩn danh (origin -)`, { sm: true, hl: [1, 3] })}
${box('Class-level @UseGuards changes nothing', 'The guard blocked <code class="i">theo-doi-lich</code>, but the anonymous client connected and got <b>all 3 broadcasts</b>. Putting <code class="i">@UseGuards</code> on the whole gateway class gives the exact same result — Nest never runs guards on connect.', 'do2')}`,
  },

  /* 6. Lie #2: 100 ms window diagram */
  {
    t: 'Lie #2: handleConnection or middleware — a 100 ms window',
    body: `
${raceSvg()}
${two(
  box('Why the leak hides in simple tests', 'Fast rejections (no token, bad signature) leak <b>0</b> in both modes. The leak appears on slow async checks — locked accounts, revoked sessions.', 'do2'),
  box('Front-end UI lies too', 'In <code class="i">handleConnection</code> every rejected client still sees <code class="i">connect</code> first — an app showing "online" on <code class="i">connect</code> flashes a false state.', 'lam')
)}`,
  },

  /* 7. Auth code: xacThuc & afterInit */
  {
    t: 'Handshake authentication: xacThuc &amp; afterInit',
    body: `
${ts(`export type NguoiDung = { sub: number; role: 'STUDENT' | 'ADMIN'; exp: number };
export async function xacThuc(client: Socket): Promise<NguoiDung> {
  const token = client.handshake.auth?.token;              // NEVER read cookie
  if (typeof token !== 'string') throw new Error('thiếu token');
  const nd = await jwt.verifyAsync<NguoiDung>(token);
  await ngu(Number(process.env.TRA_DB_MS ?? 0));           // simulates 100 ms DB check
  if (nd.sub === 9) throw new Error('tài khoản bị khoá');  // SV 9 locked after login
  return nd;
}`, { sm: true, hl: [3, 6, 7] })}
${ts(`afterInit(server: Server) {
  if (KIEU !== 'middleware') return;
  server.use((client, next) => {                           // runs BEFORE accept
    xacThuc(client).then((nd) => { client.data.user = nd; next(); },
      (e) => next(new Error('unauthorized: ' + e.message)));
  });
}`, { sm: true, hl: [3, 5] })}
${box('Key design choice', 'Client sends the JWT via <code class="i">io(url, { auth: { token } })</code>. Rejecting with <code class="i">next(new Error(…))</code> sends <code class="i">connect_error</code> cleanly and never calls <code class="i">handleConnection</code>.', 'xanh')}`,
  },

  /* 8. Measured proof: connection vs middleware */
  {
    t: 'Measured proof: handleConnection vs server.use()',
    body: `
${term(`$ # KIEU=connection — kiểm trong handleConnection
[khách (không token)] disconnect: io server disconnect (đã nhận 0 thông báo)
[SV 9 (token thật, tài khoản bị khoá)] connect
[SV 9 (token thật, tài khoản bị khoá)] disconnect: io server disconnect (đã nhận 21 thông báo)
kết quả: không token nhận 0, token giả nhận 0, SV 9 bị khoá nhận 21
[Nest] WARN [PhongGateway] ngắt 62b_2i0crE6VEyVvAAAC: tài khoản bị khoá`, { sm: true, hl: [4, 5], title: 'KIEU=connection · broadcast every 5 ms' })}
${term(`$ # KIEU=middleware — server.use() trong afterInit
[khách (không token)] connect_error: unauthorized: thiếu token
[khách (token giả)] connect_error: unauthorized: invalid token
[SV 9 (token thật, tài khoản bị khoá)] connect_error: unauthorized: tài khoản bị khoá
kết quả: không token nhận 0, token giả nhận 0, SV 9 bị khoá nhận 0
—— log server a`, { sm: true, hl: [4, 5], title: 'KIEU=middleware · server.use() in afterInit' })}
${box('Verdict', 'During the 100 ms DB check, locked <b>SV 9 received 21 broadcasts</b> in <code class="i">handleConnection</code>. Moving <code class="i">xacThuc</code> to <code class="i">server.use()</code> dropped leaks to <b>0</b> and <code class="i">handleConnection</code> never ran.', 'xanh')}`,
  },

  /* 9. Lie #3: Rooms per resource */
  {
    t: 'Lie #3: rooms per resource need authorization',
    body: `
${roomIdorSvg()}
${ts(`@SubscribeMessage('theo-doi-lich')
theoDoi(@MessageBody() lichId: string, @ConnectedSocket() client: Socket) {
  const nd = client.data.user;
  if (process.env.KIEM_CHU === '1' && nd.role !== 'ADMIN' && CHU_LICH[lichId] !== nd.sub) {
    throw new WsException('Không phải lịch của bạn');
  }
  void client.join(\`lich:\${lichId}\`);
  return { ok: true, phong: \`lich:\${lichId}\` };
}`, { sm: true, hl: [4, 5] })}
${box('Authenticated ≠ authorized', 'With <code class="i">CHU_LICH = { \'1\': 7, \'2\': 8 }</code>, being logged in proves <b>who</b> SV 7 is — never which booking room SV 7 may join. Check ownership or role before <code class="i">client.join()</code>.', 'lam')}`,
  },

  /* 10. Room authorization before & after */
  {
    t: 'Room authorization: IDOR over a socket, before &amp; after',
    body: `
${term(`[SV 7] connect
[SV 7] theo-doi-lich 2 ⇒ {"ok":true,"phong":"lich:2"}
$ curl -X POST 41971/lich/2/duyet -d '{"ghiChu":"SV 8, mã cửa phòng lab 4471"}'
[SV 7] nhận 'lich-doi': {"id":"2","status":"APPROVED","ghiChu":"SV 8, mã cửa phòng lab 4471","tu":"41971"}`, { sm: true, hl: [2, 4], title: 'without owner check — SV 7 joins lich:2' })}
${term(`[SV 7] connect
[SV 7] nhận 'exception': {"status":"error","message":"Không phải lịch của bạn",…}
[SV 7] theo-doi-lich 2 ⇒ "không có ack"
$ curl -X POST 41971/lich/2/duyet -d '{"ghiChu":"SV 8, mã cửa phòng lab 4471"}'
[SV 7] disconnect: io client disconnect (đã nhận 0 thông báo)`, { sm: true, hl: [2, 3], title: 'KIEM_CHU=1 — owner check inside theoDoi()' })}
${box('Worse than HTTP IDOR (Lesson 7.4)', 'With an unprotected <code class="i">GET /bookings/2</code>, an attacker has to poll. With an unprotected room join, the server <b>pushes every future private update</b> (like the lab door code <code class="i">4471</code>) straight to the attacker.', 'do2')}`,
  },

  /* 11. Lie #4: Token expires */
  {
    t: 'Lie #4: the token expires, the socket does not',
    body: `
${expirySvg()}
${two(
  ts(`const nd = client.data.user;
if (nd && process.env.HET_HAN === '1') {
  const t = setTimeout(
    () => client.disconnect(true),
    nd.exp * 1000 - Date.now(),
  );
  client.once('disconnect', () => clearTimeout(t));
}`, { sm: true, hl: [3, 4, 7] }),
  term(`… 3 giây sau, token đã hết hạn 1 giây
$ curl -X POST 41971/thong-bao -d '{"n":2}'
[SV 7] connected=true, đã nhận 2 thông báo
… HET_HAN=1
[SV 7 (token 2 giây)] disconnect: io server disconnect
$ curl -X POST 41971/thong-bao -d '{"n":2}'
[SV 7] connected=false, đã nhận 0 thông báo`, { sm: true, hl: [3, 5, 7], title: 'default vs HET_HAN=1 (2 s token)' })
)}
${box('Always clear the timer', 'Attach <code class="i">client.once(\'disconnect\', () =&gt; clearTimeout(t))</code> so closed sockets do not leak timers. On kick, the client uses its refresh token to fetch a fresh JWT and reconnect.', 'xanh')}`,
  },

  /* 12. Hacker corner: CSWSH & Gitpod 2023 */
  {
    t: 'Hacker corner: Cross-Site WebSocket Hijacking — Gitpod, 2023',
    body: `
${cswshSvg()}
${two(
  box('Real incident — Gitpod (CVE-2023-0957)', 'In Feb 2023, <b>Snyk Security Labs</b> reported that Gitpod\'s WS handshake accepted <code class="i">Origin: evil.com</code>, its JSON-RPC channel lacked extra auth, and a SameSite bypass enabled <b>full account takeover</b> via one link. Reported 13/02, fixed 14/02/2023.', 'do2'),
  box('Why CORS does not stop CSWSH', 'Browsers do <b>not</b> enforce Same-Origin Policy or CORS on WebSocket connections. Using <code class="i">handshake.auth</code> tokens (never cookies) prevents CSWSH — <code class="i">evil.com</code> cannot read the token.', 'xanh')
)}`,
  },

  /* 13. Why cors fails & allowRequest fixes it */
  {
    t: 'Why cors fails — and fixing it with allowRequest',
    body: `
${two(
  ts(`const CHO_PHEP = ['http://localhost:5173'];
@WebSocketGateway({
  cors: { origin: CHO_PHEP, credentials: true },
  ...(process.env.ORIGIN === '1' && {
    allowRequest: (req: IncomingMessage, cb) =>
      cb(null, CHO_PHEP.includes(req.headers.origin ?? '')),
  }),
})`, { sm: true, hl: [5, 6] }),
  box('Defense in depth', '<code class="i">cors</code> only adds HTTP response headers for long-polling; websocket transport has no CORS. <code class="i">allowRequest</code> runs on the handshake for <b>every</b> transport. Check <code class="i">Origin</code> even with tokens — if someone later switches to cookies, the gate is already there.', 'lam'),
  'r64'
)}
${term(`[trang hợp lệ] connect
[evil.example, websocket] connect
[evil.example, polling] connect
[Nest] LOG [PhongGateway] + ẩn danh (origin http://evil.example)`, { sm: true, hl: [2, 3], title: 'cors only — all three connect' })}
${term(`[trang hợp lệ] connect
[evil.example, websocket] connect_error: websocket error
[evil.example, polling] connect_error: xhr poll error
[Nest] LOG [PhongGateway] + ẩn danh (origin http://localhost:5173)`, { sm: true, hl: [2, 3], title: 'ORIGIN=1 — allowRequest checks Origin' })}`,
  },

  /* 14. Scaling to two instances: diagram */
  {
    t: 'Scaling to two instances: the Redis adapter',
    body: `
${redisScaleSvg()}
${two(
  box('Silent failure without Redis', 'No error is thrown when you add a second instance behind a load balancer. SV 7 on 41971 gets the approval; the admin on 41972 simply never hears about it.', 'do2'),
  box('Why two Redis connections?', 'A Redis connection in <code class="i">SUBSCRIBE</code> mode cannot run publish commands, so the adapter needs <code class="i">pub</code> and <code class="i">sub = pub.duplicate()</code>.', 'lam')
)}`,
  },

  /* 15. Wiring RedisIoAdapter */
  {
    t: 'Building &amp; wiring RedisIoAdapter in NestJS',
    body: `
${two(
  cot(
    cap('redis-io.adapter.ts'),
    ts(`export class RedisIoAdapter extends IoAdapter {
  private adapterConstructor: ReturnType<typeof createAdapter>;
  async connectToRedis(url: string) {
    const pub = new Redis(url);
    const sub = pub.duplicate();      // dedicated SUBSCRIBE conn
    this.adapterConstructor = createAdapter(pub, sub);
  }
  createIOServer(port: number, opts?: ServerOptions) {
    const server = super.createIOServer(port, opts);
    server.adapter(this.adapterConstructor);
    return server;
  }
}`, { sm: true, hl: [5, 6, 10] })
  ),
  cot(
    cap('main.ts'),
    ts(`const app = await NestFactory.create(
  AppModule,
);
if (process.env.REDIS_ADAPTER === '1') {
  const adapter = new RedisIoAdapter(app);
  const url = process.env.REDIS_URL
    ?? 'redis://127.0.0.1:41901';
  await adapter.connectToRedis(url);
  app.useWebSocketAdapter(adapter);
}
await app.listen(
  Number(process.env.PORT ?? 41971),
);`, { sm: true, hl: [9] })
  ),
  'r64'
)}
${box('Wire before listen() &amp; clean up on close()', 'Call <code class="i">app.useWebSocketAdapter(adapter)</code> <b>before</b> <code class="i">app.listen()</code>, and override <code class="i">close(server)</code> to call <code class="i">c.disconnect()</code> on both <code class="i">pub</code> and <code class="i">sub</code>. Sticky sessions &amp; backpressure: <b>Node.js 11.4</b>.', 'lam')}`,
  },

  /* 16. Measured proof: 2 instances */
  {
    t: 'Measured proof: default adapter vs REDIS_ADAPTER=1',
    body: `
${term(`[SV 7 @41971] connect
[admin @41972] connect
[admin] đếm phòng lich:1 ⇒ {"cucBo":1,"toanCum":1}
$ curl -X POST 41971/lich/1/duyet -d '{"ghiChu":"duyệt từ bản 1"}'
[SV 7 @41971] nhận 'lich-doi': {"id":"1","status":"APPROVED","ghiChu":"duyệt từ bản 1","tu":"41971"}`, { sm: true, hl: [3], title: 'two instances · default in-memory adapter' })}
${term(`[admin] đếm phòng lich:1 ⇒ {"cucBo":1,"toanCum":2}
$ curl -X POST 41971/lich/1/duyet -d '{"ghiChu":"duyệt từ bản 1"}'
[SV 7 @41971] nhận 'lich-doi': {"id":"1","status":"APPROVED","ghiChu":"duyệt từ bản 1","tu":"41971"}
[admin @41972] nhận 'lich-doi': {"id":"1","status":"APPROVED","ghiChu":"duyệt từ bản 1","tu":"41971"}`, { sm: true, hl: [1, 4], title: 'two instances · REDIS_ADAPTER=1' })}
${bang(['Metric in dem()', 'Expression', 'In-memory', 'Redis adapter'], [
  ['cucBo (local)', c('server.sockets.adapter.rooms.get(phong)?.size ?? 0'), '1', '1 (local map only)'],
  ['toanCum (cluster)', c('(await server.in(phong).fetchSockets()).length'), '1 (blind to :41971)', '<span class="xanh">2 (whole cluster)</span>'],
], { crit: true, co: 18 })}`,
  },

  /* 17. On the job: PR checklist */
  {
    t: 'On the job: WebSocket gateway PR checklist',
    body: `
${bang(['Checkpoint', 'Where to enforce', 'What it stops'], [
  ['Handshake auth', c('server.use()') + ' in ' + c('afterInit'), 'Missing, forged, or revoked tokens before accept'],
  ['Origin allow-list', c('allowRequest(req, cb)'), 'CSWSH across both websocket and polling transports'],
  ['Room authorization', 'Owner / role check in join handler', 'IDOR — listening to another user\'s resource room'],
  ['Token expiry', 'Disconnect timer at ' + c('exp') + ' (+ guard)', 'Expired sessions receiving broadcasts indefinitely'],
  ['Payload scoping', 'Event DTO / room audience check', 'Leaking fields that other room members must not see'],
  ['Multi-instance', c('RedisIoAdapter') + ' when replicas &gt; 1', 'Silent event loss when clients land on different pods'],
], { crit: true, co: 18 })}
${box('Why pentests catch teams here', 'Security reviews at outsourcing teams (and customer pentests before go-live) inspect HTTP endpoints carefully but overlook WebSockets — put these 6 checks directly in your PR template.', 'lam')}`,
  },

  /* 18. Exercise + solution code */
  {
    t: 'Exercise (15 min): reject expired-socket messages',
    body: `
${steps([
  `Add guard ${c('WsConHan')} to check ${c('client.data.user?.exp')} on every message.`,
  `If ${c('exp * 1000 <= Date.now()')}, throw ${c('WsException')} and disconnect.`,
  `Test with a 2 s token: <b>0.3 s</b> succeeds; <b>2.8 s</b> is rejected &amp; closed.`,
])}
${ts(`@Injectable()
export class WsConHan implements CanActivate {
  canActivate(ctx: ExecutionContext) {
    const client = ctx.switchToWs().getClient<Socket>();
    const exp: number | undefined = client.data.user?.exp;
    if (!exp) throw new WsException('Chưa đăng nhập');
    if (exp * 1000 <= Date.now()) {
      setImmediate(() => client.disconnect(true));     // let exception event leave first
      throw new WsException('Token đã hết hạn — đăng nhập lại');
    }
    return true;
  }
}`, { sm: true, hl: [7, 8, 9] })}`,
  },

  /* 19. Exercise solution output & takeaway */
  {
    t: 'Exercise solution: real output &amp; why you keep the timer',
    body: `
${term(`[SV 7 (token 2 giây)] connect
[SV 7] theo-doi-lich 1 lúc còn hạn ⇒ {"ok":true,"phong":"lich:1"}
… 2,5 giây sau
[SV 7 (token 2 giây)] nhận 'exception': {"status":"error","message":"Token đã hết hạn — đăng nhập lại",…}
[SV 7 (token 2 giây)] disconnect: io server disconnect (đã nhận 0 thông báo)
[SV 7] theo-doi-lich 1 lúc hết hạn ⇒ "không có ack"`, { sm: true, hl: [2, 4, 5] })}
${vsd(
  `<p style="font-size:20px;margin:0"><b>Guard alone is not enough</b></p><p style="font-size:19px;margin:6px 0 0">An <b>idle</b> socket sends zero messages — the guard never runs, yet the expired client still receives every server broadcast.</p>`,
  `<p style="font-size:20px;margin:0"><b>Timer + per-message guard</b></p><p style="font-size:19px;margin:6px 0 0">The timer cuts off idle sockets at <code class="i">exp</code>; <code class="i">WsConHan</code> catches any message arriving at the boundary.</p>`
)}
${box('Why setImmediate()?', 'Calling <code class="i">client.disconnect(true)</code> synchronously cuts the socket before Socket.IO flushes the <code class="i">exception</code> event. <code class="i">setImmediate</code> lets the error message leave first.', 'lam')}`,
  },

  /* 20. Check yourself */
  {
    t: 'Check yourself',
    to: true,
    giua: true,
    body: `
<ol>
<li>Where should you authenticate a WebSocket in NestJS — and why are <code class="i">@UseGuards</code> and <code class="i">handleConnection</code> not enough?</li>
<li>What is <b>CSWSH</b>, and does adding <code class="i">cors: { origin }</code> to <code class="i">@WebSocketGateway</code> prevent it?</li>
<li>You scale to two NestJS instances and events silently vanish for half the room. Why, and what fixes it?</li>
</ol>
${box('Answers', '1) In <code class="i">server.use()</code> registered in <code class="i">afterInit</code> (or a custom adapter). Guards only run per message; <code class="i">handleConnection</code> runs after accept (100 ms async check leaked 21 broadcasts). 2) Cross-Site WebSocket Hijacking: a foreign page opens a socket with your cookies. CORS does not apply to WebSocket — check <code class="i">Origin</code> in <code class="i">allowRequest</code> and prefer <code class="i">handshake.auth</code> tokens. 3) Rooms live in per-process RAM; configure <code class="i">RedisIoAdapter</code> with <code class="i">pub</code> + <code class="i">sub = pub.duplicate()</code>.', 'xanh')}`,
  },

  /* 21. Summary */
  {
    t: 'Summary &amp; key terms',
    body: `
${icards([
  [iconSvg('<path d="M12 2L4 5v6c0 5.5 3.5 10.7 8 12 4.5-1.3 8-6.5 8-12V5l-8-3z"/>', '#336791'), 'Handshake middleware', 'Authenticate in <code class="i">server.use()</code> before accept — never rely on guards or <code class="i">handleConnection</code> alone.'],
  [iconSvg('<rect x="3" y="11" width="18" height="11" rx="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/>', '#e08a1e'), 'Rooms &amp; expiry', 'Authorize every room join per resource (stop IDOR) and disconnect sockets at JWT <code class="i">exp</code>.'],
  [iconSvg('<circle cx="12" cy="12" r="9"/><path d="M3.6 9h16.8M3.6 15h16.8M12 3a14 14 0 0 0 0 18M12 3a14 14 0 0 1 0 18"/>', '#c0392b'), 'CSWSH &amp; allowRequest', '<code class="i">cors</code> does not guard websocket transport — enforce <code class="i">Origin</code> in <code class="i">allowRequest</code>; use tokens, not cookies.'],
  [iconSvg('<rect x="2" y="4" width="8" height="6" rx="1"/><rect x="14" y="4" width="8" height="6" rx="1"/><rect x="8" y="15" width="8" height="6" rx="1"/><path d="M6 10v3h12v-3M12 13v2"/>', '#2f7d4f'), 'RedisIoAdapter', 'With &gt;1 instance, rooms split silently — relay broadcasts via Redis pub/sub (<code class="i">pub</code> + <code class="i">duplicate()</code>).'],
], 2, { fs: 19 })}
<div style="display:flex;flex-wrap:wrap;gap:9px;font-size:19px">
  ${kw('Handshake middleware', 'runs before accept')}
  ${kw('handleConnection', 'runs after accept')}
  ${kw('CSWSH', 'cookie hijack via foreign Origin')}
  ${kw('allowRequest', 'Origin gate for every transport')}
  ${kw('Redis adapter', 'pub/sub room relay across pods')}
</div>
${box('Related lessons &amp; practice', '<b>Node.js 11.3</b> (socket auth theory) · <b>Node.js 11.4</b> (sticky sessions &amp; backpressure) · <b>NestJS 7.4</b> (ownership authorization) · Practice on <b>cuongthai.com/courses/nestjs</b>', 'lam')}`,
  },
]);
