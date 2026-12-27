/**
 * nst-12-6 — NestJS · Chapter 12 — Capstone · Lesson 12.6 "Defending your project: demo script and the panel's questions".
 * Nguồn: ngu-canh/bai-web.html (EN + VI). Mã và số đo lấy trực tiếp từ kết quả chạy thật trong bài web.
 */
import { lamDeck, sql, ts, term, bang, two, box, steps, cards, icards, iconSvg, flow, vsd, c, cap } from './_nst-chung.mjs';

export const deck = {
  key: 'nst-12-6',
  code: 'NEST 12.6',
  title: 'Defending your project: demo script and the panel’s questions',
  sub: 'demo.sh · Redis-down fail open/closed · 15 panel Q&As · self-grading rubric',
};

/* SVG 1 (Slide 3): Dress rehearsal vs dead-microphone surprise. */
const rehearsalSvg = () => `<svg viewBox="0 0 1110 260" width="1110" height="260" font-family="Arial">
  <defs><marker id="mR" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#b85a2b"/></marker></defs>
  <rect x="8" y="8" width="522" height="244" rx="14" fill="#fff7ef" stroke="#e08a1e" stroke-width="3"/>
  <text x="269" y="42" text-anchor="middle" font-size="22" font-weight="800" fill="#b85a2b">Dress rehearsal on the real stage</text>
  <polygon points="150,62 230,62 268,150 112,150" fill="#e08a1e" opacity=".16"/>
  <rect x="92" y="150" width="196" height="14" rx="5" fill="#b85a2b"/>
  <circle cx="190" cy="96" r="14" fill="#336791"/>
  <path d="M168,148 Q190,116 212,148" fill="#336791"/>
  <circle cx="385" cy="112" r="36" fill="#fff" stroke="#e08a1e" stroke-width="4"/>
  <line x1="385" y1="70" x2="385" y2="78" stroke="#e08a1e" stroke-width="5"/>
  <line x1="385" y1="112" x2="385" y2="88" stroke="#b85a2b" stroke-width="4" stroke-linecap="round"/>
  <line x1="385" y1="112" x2="406" y2="122" stroke="#336791" stroke-width="3" stroke-linecap="round"/>
  <text x="269" y="200" text-anchor="middle" font-size="18" fill="#404040">In costume, with a stopwatch — never “we know the song”</text>
  <text x="269" y="232" text-anchor="middle" font-size="18" font-weight="800" fill="#b85a2b">= demo.sh timed twice on the real stack</text>
  <line x1="538" y1="130" x2="572" y2="130" stroke="#b85a2b" stroke-width="4" marker-end="url(#mR)"/>
  <rect x="580" y="8" width="522" height="244" rx="14" fill="#eef4fa" stroke="#336791" stroke-width="3"/>
  <text x="841" y="42" text-anchor="middle" font-size="22" font-weight="800" fill="#245077">When the microphone fails mid-song</text>
  <rect x="664" y="76" width="24" height="44" rx="12" fill="none" stroke="#c0392b" stroke-width="3.5"/>
  <path d="M652,108 A24,24 0 0 0 700,108" fill="none" stroke="#c0392b" stroke-width="3.5"/>
  <line x1="676" y1="132" x2="676" y2="152" stroke="#c0392b" stroke-width="3.5"/>
  <line x1="650" y1="78" x2="704" y2="148" stroke="#c0392b" stroke-width="4"/>
  <line x1="726" y1="112" x2="788" y2="112" stroke="#336791" stroke-width="3.5" marker-end="url(#mR)"/>
  <rect x="802" y="72" width="220" height="80" rx="12" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="3"/>
  <text x="912" y="106" text-anchor="middle" font-size="20" font-weight="800" fill="#1f6b40">Keep going</text>
  <text x="912" y="134" text-anchor="middle" font-size="17" fill="#555">measured fallback ready</text>
  <text x="841" y="200" text-anchor="middle" font-size="18" fill="#404040">Performers who rehearsed a dead mic stay calm</text>
  <text x="841" y="232" text-anchor="middle" font-size="18" font-weight="800" fill="#245077">= “Redis is down — what happens?”</text>
</svg>`;

/* SVG 2 (Slide 4): 7-minute proportional defence timeline. */
const timeline7m = () => `<svg viewBox="0 0 1110 270" width="1110" height="270" font-family="Arial">
  <rect x="20" y="22" width="152" height="128" rx="10" fill="#eef4fa" stroke="#336791" stroke-width="3"/>
  <text x="96" y="64" text-anchor="middle" font-size="19" font-weight="800" fill="#245077">Problem &amp;</text>
  <text x="96" y="90" text-anchor="middle" font-size="19" font-weight="800" fill="#245077">module map</text>
  <text x="96" y="126" text-anchor="middle" font-size="16" fill="#555">lesson 12.2</text>

  <rect x="180" y="22" width="600" height="128" rx="10" fill="#fff7ef" stroke="#e08a1e" stroke-width="3"/>
  <text x="480" y="62" text-anchor="middle" font-size="22" font-weight="800" fill="#b85a2b">The 7-step demo.sh walkthrough (4 min)</text>
  <rect x="206" y="80" width="548" height="52" rx="8" fill="#fff" stroke="#e08a1e" stroke-width="2"/>
  <text x="480" y="112" text-anchor="middle" font-size="17" font-weight="700" fill="#404040">9 s machine time · explain WHO enforces each rule</text>

  <rect x="788" y="22" width="150" height="128" rx="10" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="3"/>
  <text x="863" y="64" text-anchor="middle" font-size="19" font-weight="800" fill="#1f6b40">Green CI</text>
  <text x="863" y="92" text-anchor="middle" font-size="20" font-weight="800" fill="#1f6b40">15 / 15</text>
  <text x="863" y="126" text-anchor="middle" font-size="16" fill="#555">grader run</text>

  <rect x="946" y="22" width="144" height="128" rx="10" fill="#fdf0ee" stroke="#b85a2b" stroke-width="3"/>
  <text x="1018" y="64" text-anchor="middle" font-size="18" font-weight="800" fill="#b85a2b">1 honest limit</text>
  <text x="1018" y="92" text-anchor="middle" font-size="18" font-weight="800" fill="#b85a2b">&amp; next step</text>
  <text x="1018" y="126" text-anchor="middle" font-size="16" fill="#555">clear scope</text>

  <line x1="20" y1="186" x2="1090" y2="186" stroke="#b85a2b" stroke-width="4"/>
  <circle cx="20" cy="186" r="7" fill="#336791"/><text x="20" y="220" font-size="18" font-weight="800" fill="#336791">0:00</text>
  <circle cx="176" cy="186" r="7" fill="#e08a1e"/><text x="176" y="220" text-anchor="middle" font-size="18" font-weight="800" fill="#e08a1e">1:00</text>
  <circle cx="784" cy="186" r="7" fill="#2f7d4f"/><text x="784" y="220" text-anchor="middle" font-size="18" font-weight="800" fill="#2f7d4f">5:00</text>
  <circle cx="942" cy="186" r="7" fill="#b85a2b"/><text x="942" y="220" text-anchor="middle" font-size="18" font-weight="800" fill="#b85a2b">6:00</text>
  <circle cx="1090" cy="186" r="7" fill="#b85a2b"/><text x="1090" y="220" text-anchor="end" font-size="18" font-weight="800" fill="#b85a2b">7:00</text>
  <text x="555" y="256" text-anchor="middle" font-size="18" fill="#555">Followed immediately by the panel’s questions — every minute saved in the demo buys calm answers.</text>
</svg>`;

/* SVG 3 (Slide 5): 7-step demo.sh walkthrough map. */
const demoMap = () => {
  const stepBox = (x, y, num, code, title, ep, enf, mau) => `<g>
    <rect x="${x}" y="${y}" width="248" height="148" rx="12" fill="${mau}12" stroke="${mau}" stroke-width="2.5"/>
    <rect x="${x + 12}" y="${y + 12}" width="66" height="28" rx="6" fill="${mau}"/>
    <text x="${x + 45}" y="${y + 32}" text-anchor="middle" font-size="16" font-weight="800" fill="#fff">${num} · ${code}</text>
    <text x="${x + 124}" y="${y + 68}" text-anchor="middle" font-size="19" font-weight="800" fill="#262626">${title}</text>
    <text x="${x + 124}" y="${y + 98}" text-anchor="middle" font-size="16" font-family="Menlo,monospace" fill="#555">${ep}</text>
    <text x="${x + 124}" y="${y + 130}" text-anchor="middle" font-size="16" font-weight="700" fill="${mau}">${enf}</text>
  </g>`;
  return `<svg viewBox="0 0 1110 356" width="1110" height="356" font-family="Arial">
    <defs><marker id="mD" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#b85a2b"/></marker></defs>
    ${stepBox(4, 10, '1', '200', 'Public rooms', 'GET /rooms', 'No auth needed', '#336791')}
    <line x1="254" y1="84" x2="284" y2="84" stroke="#b85a2b" stroke-width="3" marker-end="url(#mD)"/>
    ${stepBox(288, 10, '2', '201', 'An books slot', 'POST /bookings', 'Status → PENDING', '#336791')}
    <line x1="538" y1="84" x2="568" y2="84" stroke="#b85a2b" stroke-width="3" marker-end="url(#mD)"/>
    ${stepBox(572, 10, '3', '409', 'Overlap booking', 'POST /bookings', 'PostgreSQL EXCLUDE', '#c0392b')}
    <line x1="822" y1="84" x2="852" y2="84" stroke="#b85a2b" stroke-width="3" marker-end="url(#mD)"/>
    ${stepBox(856, 10, '4', '400', 'Mass assignment', 'status + userId', 'ValidationPipe', '#c0392b')}

    <path d="M980,158 L980,178 L128,178 L128,194" fill="none" stroke="#b85a2b" stroke-width="3" marker-end="url(#mD)"/>

    ${stepBox(4, 198, '5', '404', 'Other’s booking', 'GET / DELETE', 'Hides existence', '#e08a1e')}
    <line x1="254" y1="272" x2="284" y2="272" stroke="#b85a2b" stroke-width="3" marker-end="url(#mD)"/>
    ${stepBox(288, 198, '6', '200', 'Lecturer approves', 'PATCH /approve', 'Queue → email worker', '#2f7d4f')}
    <line x1="538" y1="272" x2="568" y2="272" stroke="#b85a2b" stroke-width="3" marker-end="url(#mD)"/>
    ${stepBox(572, 198, '7', '200', 'Narrow room hours', 'PUT /rooms/1/hours', 'Keeps slot + notifies', '#2f7d4f')}
    <line x1="822" y1="272" x2="852" y2="272" stroke="#b85a2b" stroke-width="3" marker-end="url(#mD)"/>
    <rect x="856" y="198" width="248" height="148" rx="12" fill="#fff7ef" stroke="#b85a2b" stroke-width="3"/>
    <text x="980" y="248" text-anchor="middle" font-size="28" font-weight="800" fill="#b85a2b">9 seconds</text>
    <text x="980" y="280" text-anchor="middle" font-size="18" fill="#404040">total machine runtime</text>
    <text x="980" y="314" text-anchor="middle" font-size="16" font-weight="700" fill="#2f7d4f">then resets hours back</text>
  </svg>`;
};

/* SVG 4 (Slide 8): Global ThrottlerGuard turning Redis into a SPOF. */
const spofSvg = () => `<svg viewBox="0 0 1110 166" width="1110" height="166" font-family="Arial">
  <defs><marker id="mS" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#c0392b"/></marker></defs>
  <rect x="6" y="20" width="224" height="126" rx="12" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <text x="118" y="62" text-anchor="middle" font-size="20" font-weight="800" fill="#245077">GET /rooms</text>
  <text x="118" y="92" text-anchor="middle" font-size="17" fill="#555">public endpoint</text>
  <text x="118" y="120" text-anchor="middle" font-size="16" fill="#245077" font-weight="700">no Redis in route code</text>
  <line x1="232" y1="83" x2="274" y2="83" stroke="#c0392b" stroke-width="3" marker-end="url(#mS)"/>

  <rect x="278" y="20" width="246" height="126" rx="12" fill="#fff7ef" stroke="#e08a1e" stroke-width="2.5"/>
  <text x="401" y="62" text-anchor="middle" font-size="19" font-weight="800" fill="#b85a2b">Global ThrottlerGuard</text>
  <text x="401" y="92" text-anchor="middle" font-size="17" fill="#555">runs on EVERY request</text>
  <text x="401" y="120" text-anchor="middle" font-size="16" fill="#b85a2b" font-weight="700">store lives in Redis</text>
  <line x1="526" y1="83" x2="568" y2="83" stroke="#c0392b" stroke-width="3" marker-end="url(#mS)"/>

  <rect x="572" y="20" width="234" height="126" rx="12" fill="#fdf0ee" stroke="#c0392b" stroke-width="3" stroke-dasharray="8 5"/>
  <text x="689" y="62" text-anchor="middle" font-size="20" font-weight="800" fill="#c0392b">Redis stopped</text>
  <text x="689" y="92" text-anchor="middle" font-size="17" fill="#555">ioredis retries × 2</text>
  <text x="689" y="120" text-anchor="middle" font-size="17" font-weight="700" fill="#c0392b">stalls ~1.2 s → throws</text>
  <line x1="808" y1="83" x2="850" y2="83" stroke="#c0392b" stroke-width="3" marker-end="url(#mS)"/>

  <rect x="854" y="20" width="250" height="126" rx="12" fill="#c0392b"/>
  <text x="979" y="66" text-anchor="middle" font-size="22" font-weight="800" fill="#fff">HTTP 500</text>
  <text x="979" y="98" text-anchor="middle" font-size="17" fill="#fde2e0">rate limiter became</text>
  <text x="979" y="124" text-anchor="middle" font-size="17" font-weight="700" fill="#fff">a single point of failure</text>
</svg>`;

/* SVG 5 (Slide 9): ADR-006 fail-open vs fail-closed branching diagram. */
const adr006Svg = () => `<svg viewBox="0 0 1110 264" width="1110" height="264" font-family="Arial">
  <defs>
    <marker id="mG" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#2f7d4f"/></marker>
    <marker id="mB" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#c0392b"/></marker>
  </defs>
  <rect x="8" y="66" width="256" height="132" rx="12" fill="#eef4fa" stroke="#336791" stroke-width="3"/>
  <text x="136" y="106" text-anchor="middle" font-size="20" font-weight="800" fill="#245077">Throttler.increment()</text>
  <text x="136" y="138" text-anchor="middle" font-size="17" fill="#555">Redis unreachable</text>
  <text x="136" y="170" text-anchor="middle" font-size="16" font-weight="700" fill="#c0392b">enableOfflineQueue: false</text>

  <path d="M264,110 L412,68" stroke="#2f7d4f" stroke-width="3.5" marker-end="url(#mG)"/>
  <text x="336" y="68" text-anchor="middle" font-size="17" font-weight="800" fill="#1f6b40">'default'</text>

  <path d="M264,154 L412,196" stroke="#c0392b" stroke-width="3.5" marker-end="url(#mB)"/>
  <text x="336" y="218" text-anchor="middle" font-size="17" font-weight="800" fill="#a52a1d">'login-email'</text>

  <rect x="420" y="12" width="682" height="110" rx="12" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="3"/>
  <text x="442" y="50" font-size="22" font-weight="800" fill="#1f6b40">FAIL OPEN — allow request + log warning ≤ 1 / 10 s</text>
  <text x="442" y="84" font-size="18" fill="#404040">Losing general rate limits for a few minutes beats losing the entire API.</text>
  <text x="442" y="108" font-size="17" font-weight="700" fill="#1f6b40">GET /rooms and POST /bookings keep working in degraded mode.</text>

  <rect x="420" y="142" width="682" height="110" rx="12" fill="#fdf0ee" stroke="#c0392b" stroke-width="3"/>
  <text x="442" y="180" font-size="22" font-weight="800" fill="#a52a1d">FAIL CLOSED — 503 RATE_LIMIT_STORE_DOWN</text>
  <text x="442" y="214" font-size="18" fill="#404040">Without the login counter, password guessing would go completely unchecked.</text>
  <text x="442" y="238" font-size="17" font-weight="700" fill="#a52a1d">Security control takes priority over login availability.</text>
</svg>`;

/* SVG 6 (Slide 12): Instagram July 2019 concurrent recovery-code attack. */
const instaAttackSvg = () => `<svg viewBox="0 0 1110 240" width="1110" height="240" font-family="Arial">
  <defs><marker id="mI" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#c0392b"/></marker></defs>
  <rect x="10" y="24" width="258" height="190" rx="12" fill="#fdf0ee" stroke="#c0392b" stroke-width="3"/>
  <text x="139" y="64" text-anchor="middle" font-size="22" font-weight="800" fill="#a52a1d">1,000 machines</text>
  <text x="139" y="98" text-anchor="middle" font-size="18" fill="#404040">concurrent requests</text>
  <rect x="34" y="118" width="210" height="74" rx="8" fill="#fff" stroke="#e3a59c" stroke-width="2"/>
  <text x="139" y="148" text-anchor="middle" font-size="18" font-weight="700" fill="#c0392b">~200 attempts / IP</text>
  <text x="139" y="176" text-anchor="middle" font-size="17" fill="#555">× 1,000 distinct IPs</text>

  <line x1="270" y1="119" x2="366" y2="119" stroke="#c0392b" stroke-width="4" marker-end="url(#mI)"/>
  <text x="318" y="96" text-anchor="middle" font-size="17" font-weight="800" fill="#c0392b">200,000</text>
  <text x="318" y="150" text-anchor="middle" font-size="16" fill="#555">guesses</text>

  <rect x="372" y="24" width="326" height="190" rx="12" fill="#fff7ef" stroke="#e08a1e" stroke-width="3"/>
  <text x="535" y="64" text-anchor="middle" font-size="22" font-weight="800" fill="#b85a2b">Instagram Recovery</text>
  <text x="535" y="102" text-anchor="middle" font-size="19" font-weight="700" fill="#404040">6-digit code = 1,000,000</text>
  <text x="535" y="138" text-anchor="middle" font-size="17" fill="#555">guarded only by per-IP limit</text>
  <rect x="406" y="156" width="258" height="38" rx="8" fill="#fde2e0"/>
  <text x="535" y="181" text-anchor="middle" font-size="17" font-weight="800" fill="#a52a1d">no effective global cap</text>

  <line x1="700" y1="119" x2="778" y2="119" stroke="#c0392b" stroke-width="4" marker-end="url(#mI)"/>

  <rect x="784" y="24" width="316" height="190" rx="12" fill="#c0392b"/>
  <text x="942" y="66" text-anchor="middle" font-size="24" font-weight="800" fill="#fff">20% hit in test</text>
  <text x="942" y="104" text-anchor="middle" font-size="18" fill="#fde2e0">enough IPs ⇒ takeover</text>
  <text x="942" y="132" text-anchor="middle" font-size="18" fill="#fde2e0">of any account</text>
  <rect x="814" y="154" width="256" height="40" rx="8" fill="#fff"/>
  <text x="942" y="180" text-anchor="middle" font-size="18" font-weight="800" fill="#a52a1d">$30,000 Facebook bounty</text>
</svg>`;

/* SVG 7 (Slide 13): Active health-check cascade when /health/ready still checks Redis. */
const readinessSvg = () => `<svg viewBox="0 0 1110 206" width="1110" height="206" font-family="Arial">
  <defs><marker id="mH" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#c0392b"/></marker></defs>
  <rect x="8" y="34" width="232" height="138" rx="12" fill="#eef4fa" stroke="#336791" stroke-width="3"/>
  <text x="124" y="76" text-anchor="middle" font-size="20" font-weight="800" fill="#245077">HAProxy / Compose</text>
  <text x="124" y="108" text-anchor="middle" font-size="17" fill="#555">active health check</text>
  <text x="124" y="140" text-anchor="middle" font-size="16" font-family="Menlo,monospace" fill="#245077">GET /health/ready</text>

  <line x1="242" y1="103" x2="298" y2="103" stroke="#c0392b" stroke-width="3.5" marker-end="url(#mH)"/>

  <rect x="304" y="18" width="352" height="170" rx="12" fill="#fff7ef" stroke="#e08a1e" stroke-width="3"/>
  <text x="480" y="54" text-anchor="middle" font-size="20" font-weight="800" fill="#b85a2b">API Replicas (healthy!)</text>
  <text x="480" y="86" text-anchor="middle" font-size="16" fill="#1f6b40" font-weight="700">GET /rooms &amp; POST /bookings = OK</text>
  <rect x="336" y="104" width="288" height="66" rx="8" fill="#fdf0ee" stroke="#c0392b" stroke-width="2"/>
  <text x="480" y="132" text-anchor="middle" font-size="17" font-weight="700" fill="#a52a1d">readiness still pings Redis</text>
  <text x="480" y="158" text-anchor="middle" font-size="17" font-weight="800" fill="#c0392b">⇒ returns HTTP 503</text>

  <line x1="658" y1="103" x2="732" y2="103" stroke="#c0392b" stroke-width="3.5" marker-end="url(#mH)"/>
  <text x="695" y="86" text-anchor="middle" font-size="16" font-weight="800" fill="#c0392b">drains</text>
  <text x="695" y="132" text-anchor="middle" font-size="16" font-weight="800" fill="#c0392b">ALL</text>

  <rect x="738" y="34" width="364" height="138" rx="12" fill="#c0392b"/>
  <text x="920" y="78" text-anchor="middle" font-size="22" font-weight="800" fill="#fff">0 replicas in rotation</text>
  <text x="920" y="112" text-anchor="middle" font-size="18" fill="#fde2e0">Partial Redis outage turns into</text>
  <text x="920" y="142" text-anchor="middle" font-size="19" font-weight="800" fill="#fff">TOTAL API DOWNTIME</text>
</svg>`;

/* Crisp thin-stroke SVG icons for Slide 18 icards. */
const icoSpof = iconSvg('<path d="M10.3 3.9 1.8 18a2 2 0 0 0 1.7 3h17a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0Z"/><line x1="12" y1="9" x2="12" y2="13"/><line x1="12" y1="17" x2="12.01" y2="17"/>', '#c0392b');
const icoGate = iconSvg('<path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/><path d="m9 12 2 2 4-4"/>', '#336791');
const icoDemo = iconSvg('<circle cx="12" cy="12" r="10"/><polygon points="10 8 16 12 10 16 10 8"/>', '#2f7d4f');

export const slides = lamDeck({ chuong: 'Chapter 12 — Capstone', bai: '12.6' }, [
  {
    cover: true,
    t: 'Defending your project:<br>demo script &amp; panel questions',
    sub: 'Seven minutes, fifteen questions, one surprise —<br>prepare your defence like production code.',
  },

  {
    t: 'What you will get from this lesson',
    body: `
<ul>
<li>How to script a repeatable <b>7-step demo</b> (${c('demo.sh')}) that runs in 9 seconds and fits 7 minutes</li>
<li>How to measure — not guess — the surprise question: <b>“Redis is down — what happens?”</b></li>
<li><b>ADR-006</b>: fail open for general traffic, fail closed for login — backed by the <b>Instagram 2019</b> case</li>
<li><b>15 questions panels actually ask</b>, answered with mechanisms, ADRs, and real test evidence</li>
<li>A <b>100-point self-grading rubric</b> and the 10-second rule for opening evidence beforehand</li>
</ul>
${flow([
  { t: '1. demo.sh', s: '7 steps · 9 s runtime', mau: '#336791' },
  { t: '2. Redis down', s: 'fail open vs closed', mau: '#c0392b' },
  { t: '3. 15 Q&amp;As', s: 'evidence-based', mau: '#e08a1e' },
  { t: '4. Self-grade', s: '100-pt rubric', mau: '#2f7d4f' },
], { h: 118, fs: 21 })}
${box('Why the defence matters', 'Worth <b>10 points directly</b> — and much more indirectly: the panel decides how much of the other <b>90 points</b> they believe.', 'lam')}`,
  },

  {
    t: 'Everyday analogy: the dress rehearsal',
    body: `
${rehearsalSvg()}
<p style="font-size:23px;margin:0">A school performance is rehearsed on the <b>real stage</b>, in costume, with a <b>stopwatch</b> — not “we know the song”. The surprise question is the moment the microphone dies mid-song.</p>
${two(
  box('Prepare it like code', 'Write a script, run a test rehearsal, and bring <b>measured answers</b> instead of improvising under pressure.', 'xanh'),
  box('Rehearse failure too', 'Teams that have already stopped Redis and read the real numbers stay calm when the panel asks “what if?”.', ''),
)}`,
  },

  {
    t: 'The 7-minute defence timeline',
    body: `
${timeline7m()}
${two(
  box('Say WHO enforces each rule', 'Machine runtime is only <b>9 seconds</b>. Use the other minutes to explain <i>who</i> guards each invariant — e.g. at step 3: <b>“PostgreSQL EXCLUDE blocked this, not an if in code.”</b>', 'xanh'),
  box('Keep a screen recording', `Always save one clean video capture of the exact ${c('demo.sh')} run on your laptop, in case the projector, Docker, or room network fails.`, 'do2'),
)}`,
  },

  {
    t: 'The demo is a script: 7 steps in 9 seconds',
    body: `
${demoMap()}
${box('Why script instead of typing live?', `Typing ${c('curl')} commands live costs minutes and invites typos. Each step in ${c('demo.sh')} is <b>one line</b> and pipes JSON through ${c('ngan')} to print <b>only the fields you talk about</b>.`, 'lam')}`,
  },

  {
    t: 'demo.sh in action: steps 1 to 4',
    body: `
${sql(`buoc "1. Phòng và giờ mở cửa (công khai)"
curl -s $U/rooms | ngan code capacity managerId open close
buoc "2. An đặt AL-201 09:00–11:00 ⇒ CHỜ DUYỆT"
R=$(DAT "$AN" 09:00 11:00 ""); echo "$R" | ngan id status start end
buoc "3. Bình đặt chồng 10:00–12:00 ⇒ 409 (PostgreSQL EXCLUDE chặn, không phải if trong mã)"
DAT "$BINH" 10:00 12:00 "" | ngan status type detail
buoc "4. Bình gửi kèm status/userId (mass assignment) ⇒ 400"
DAT "$BINH" 13:00 14:00 ',"status":"APPROVED","userId":1' | ngan status errors`, { lang: 'bash', sm: true, hl: [5, 7] })}
${term(`── 1. Phòng và giờ mở cửa (công khai)
[{"code":"AL-201","capacity":30,"managerId":2,"open":"07:00","close":"21:00"}, …]
── 2. An đặt AL-201 09:00–11:00 ⇒ CHỜ DUYỆT
{"id":1,"status":"PENDING","start":"2027-09-18T02:00:00.000Z","end":"2027-09-18T04:00:00.000Z"}
── 3. Bình đặt chồng 10:00–12:00 ⇒ 409 (PostgreSQL EXCLUDE chặn, không phải if trong mã)
{"status":409,"type":"https://lab-booking.example/errors/BOOKING_CONFLICT","detail":"khung giờ đã có người đặt"}
── 4. Bình gửi kèm status/userId (mass assignment) ⇒ 400
{"status":400,"errors":["property status should not exist","property userId should not exist"]}`, { sm: true, hl: [6, 8], title: 'output · ./cham/demo.sh (steps 1–4)' })}
${cap('Helpers: tok() logs in and extracts accessToken; DAT() posts a booking on a fresh date; ngan() filters JSON keys.')}`,
  },

  {
    t: 'demo.sh in action: steps 5 to 7',
    body: `
${sql(`buoc "5. Bình xem / huỷ lịch của An ⇒ 404 (không lộ lịch có tồn tại)"
curl -s $U/bookings/$ID -H "authorization: Bearer $BINH" | ngan status detail
curl -s -X DELETE $U/bookings/$ID -H "authorization: Bearer $BINH" | ngan status detail
buoc "6. Giảng viên phụ trách duyệt ⇒ 200; worker gửi email qua hàng đợi"
curl -s -X PATCH $U/bookings/$ID/approve -H "authorization: Bearer $GV" | ngan id status
sleep 1; $HOPTHU | grep "#$ID " || true
buoc "7. Admin thu hẹp giờ 10:00–21:00 ⇒ lịch của An ra ngoài giờ: không bị huỷ, An được báo"
curl -s -X PUT $U/rooms/1/hours -H "$J" -H "authorization: Bearer $AD" -d '{"open":"10:00",…}' | ngan …`, { lang: 'bash', sm: true, hl: [2, 5, 8] })}
${term(`── 5. Bình xem / huỷ lịch của An ⇒ 404 (không lộ lịch có tồn tại)
{"status":404,"detail":"không có lịch 1"}
{"status":404,"detail":"không có lịch 1"}
── 6. Giảng viên phụ trách duyệt ⇒ 200; worker gửi email qua hàng đợi
{"id":1,"status":"APPROVED"}
… | Lịch #1 (phòng AL-201) đã được duyệt
── 7. Admin thu hẹp giờ 10:00–21:00 ⇒ lịch của An ra ngoài giờ: không bị huỷ, An được báo
{"code":"AL-201","open":"10:00","close":"21:00","ngoaiGioMoi":[1]}
… | Phòng AL-201 đổi giờ mở cửa 10:00–21:00: lịch #1 nằm ngoài giờ mới, hãy đổi hoặc huỷ`, { sm: true, hl: [2, 5, 8], title: 'output · ./cham/demo.sh (steps 5–7)' })}
${cap('Final line of demo.sh resets room 1 hours back to 07:00–21:00 so the script stays repeatable.')}`,
  },

  {
    t: 'Surprise question: “Redis is down — what happens?”',
    body: `
${spofSvg()}
${term(`## Redis còn sống
GET /rooms                        200 0.010269s  [{"id":1,"code":"AL-201","building":"Alpha",…
POST /bookings                    201 0.040971s  {"id":1,"roomId":1,"userId":3,…
## docker stop nst-redis
GET /rooms                        500 1.234583s  {"type":"https://lab-booking.example/errors/500",…
POST /bookings                    500 1.942440s  {"type":"https://lab-booking.example/errors/500",…
GET /health/ready                 503 0.005745s  {"type":"https://lab-booking.example/errors/503",…
## docker start nst-redis
GET /rooms                        200 0.007249s  [{"id":1,"code":"AL-201","building":"Alpha",…`, { sm: true, hl: [5, 6], title: 'measured · BEFORE fix (docker stop nst-redis)' })}
<p style="font-size:21px;margin:0"><b>Do not guess — measure.</b> Stopping Redis broke even public ${c('GET /rooms')}: the global throttler guard retried twice (~1.2 s) and threw, turning a rate limiter into a <b>single point of failure</b>.</p>`,
  },

  {
    t: 'ADR-006: Fail open vs fail closed',
    body: `
${adr006Svg()}
${cards([
  ['Single point of failure', 'A component whose failure stops the whole system — here, Redis inside the global throttler.'],
  ['Fail open / fail closed', 'When a control cannot decide: <b>allow</b> to protect availability, or <b>deny</b> to protect security.'],
  ['Degraded mode', 'Running with reduced features (reads &amp; bookings live, logins paused) instead of failing completely.'],
], 3)}`,
  },

  {
    t: 'Implementing ADR-006 in ThrottlerStorage',
    body: `
${ts(`constructor(c: ConfigService<Env, true>) {
  this.redis = new Redis(c.get('REDIS_URL', { infer: true }),
    { maxRetriesPerRequest: 2, enableOfflineQueue: false });
}
async increment(key: string, ttl: number, limit: number, blockDuration: number, name: string) {
  try { return await this.dem(key, ttl, limit, blockDuration, name); }
  catch (err) {
    if (name === 'login-email') throw new ServiceUnavailableException(
      'tạm thời không đăng nhập được, thử lại sau ít phút', { errorCode: 'RATE_LIMIT_STORE_DOWN' });
    if (Date.now() - this.canhBaoLuc > 10_000) {
      this.canhBaoLuc = Date.now(); this.log.warn(\`Redis hỏng, tạm bỏ giới hạn '\${name}': …\`);
    }
    return { totalHits: 0, timeToExpire: 0, isBlocked: false, timeToBlockExpire: 0 };
  } }`, { sm: true, hl: [3, 8, 9, 13] })}
${two(
  box('No more 1.2 s stall', `${c('enableOfflineQueue: false')} makes commands fail <b>immediately</b> when Redis disconnects instead of queueing every request.`, 'lam'),
  box('Pinned by 2 unit tests', 'Two unit tests with a <b>fake Redis</b> lock in both branches: general limit opens with throttled warnings; login throws 503.', 'xanh'),
)}`,
  },

  {
    t: 'Re-measuring with Redis stopped: before vs after',
    body: `
${bang(['Endpoint (Redis stopped)', 'Before fix (SPOF)', 'After ADR-006 (degraded mode)'], [
  [c('GET /rooms'), '<span class="do">500 · 1.235 s</span>', '<span class="xanh">200 · 0.007 s</span> — fails open'],
  [c('POST /bookings'), '<span class="do">500 · 1.942 s</span>', '<span class="xanh">201 · 0.013 s</span> — fails open'],
  [c('POST /auth/login'), '500 (accidental)', '<b>503 · 0.003 s</b> — ' + c('RATE_LIMIT_STORE_DOWN')],
  [c('GET /health/ready'), '503 · 0.006 s', '503 · 0.008 s — <i>open question next!</i>'],
], { crit: true, co: 19 })}
${term(`## Redis còn sống
GET /rooms                        200 0.011010s  [{"id":1,"code":"AL-201",…
POST /bookings                    201 0.058399s  {"id":1,"roomId":1,"userId":3,…
## docker stop nst-redis
GET /rooms                        200 0.007081s  [{"id":1,"code":"AL-201",…
POST /bookings                    201 0.013106s  {"id":2,"roomId":1,"userId":3,…
GET /health/ready                 503 0.007881s  {"type":"https://lab-booking.example/errors/503",…
POST /auth/login                  503 0.002835s  {"type":"…/errors/RATE_LIMIT_STORE_DOWN",…
## docker start nst-redis
GET /rooms                        200 0.005444s  [{"id":1,"code":"AL-201",…`, { sm: true, hl: [5, 6, 8], title: 'measured · AFTER ADR-006 (docker stop nst-redis)' })}`,
  },

  {
    t: 'Hacker corner: Instagram password reset (July 2019)',
    body: `
${instaAttackSvg()}
${two(
  box('Real incident — July 2019', 'Researcher <b>Laxman Muthiyah</b> found Instagram’s 6-digit recovery code was guarded only by ~200 tries per IP. Sending concurrently from 1,000 machines hit <b>200,000 guesses</b> (20% of all codes). Facebook paid a <b>$30,000 bounty</b>.', 'do2'),
  box('Lesson for our login throttler', 'Login and recovery rate limits are a <b>security control</b>, not a performance feature. When the counter store is down, <b>fail closed (503)</b> instead of allowing unlimited password guesses.', 'xanh'),
)}`,
  },

  {
    t: 'Open defence trap: /health/ready vs degraded mode',
    body: `
${readinessSvg()}
${vsd(
  `<p style="font-size:19px;margin:0"><b>Redis stays in ${c('/health/ready')}</b></p>
<p style="font-size:18px;margin:6px 0 0">Compose and HAProxy treat 503 as “do not send traffic”. Every replica is drained — turning a partial Redis outage into a <b>full API outage</b>.</p>`,
  `<p style="font-size:19px;margin:0"><b>Split ${c('/health/ready')} &amp; ${c('/health/deps')}</b></p>
<p style="font-size:18px;margin:6px 0 0">Keep <b>PostgreSQL</b> in ${c('/health/ready')} (nothing works without it). Move <b>Redis</b> to ${c('/health/deps')} for alerts + test 200 when Redis fails. <i>(Keep Redis in ready only if most traffic is logins.)</i></p>`,
  '✗ Trap: draining healthy replicas',
  '✓ Better: match readiness to degraded mode',
)}`,
  },

  {
    t: 'Panel questions (1/3): NestJS & concurrency',
    body: `
${bang(['# · Panel question', 'Evidence-backed answer', 'Ref'], [
  ['1. Guard vs middleware?', 'Guard runs after routing and sees handler metadata (' + c('@Public') + ', ' + c('@CanPerm') + '); middleware does not know which handler will run.', '1.4, 3.4'],
  ['2. Stop double booking?', 'PostgreSQL ' + c('EXCLUDE') + ' constraint; service maps ' + c('23P01') + ' → 409. Show L1: <b>1 × 201, 49 × 409</b>.', '6.5,<br><span style="white-space:nowrap">ADR-001</span>'],
  ['3. Why pending holds slot?', 'First come, first served + one-click approval; abuse capped at <b>3 pending per user</b>.', '<span style="white-space:nowrap">ADR-002</span>'],
  ['4. Pending limit under load?', 'L7: 10 concurrent ⇒ <b>exact 3</b> (without advisory lock ⇒ 8). A transaction alone is not enough.', '12.3'],
  ['5. Why 404, not 403?', '403 confirms the id exists; 404 reveals nothing. Use 403 only when you may view but not edit.', '7.4'],
], { crit: true, co: 18 })}
${box('Answer formula', 'Never say “it should work”. Name the <b>mechanism</b>, point to the <b>ADR or test</b>, and cite the <b>measured number</b>.', 'xanh')}`,
  },

  {
    t: 'Panel questions (2/3): Security, async & time zones',
    body: `
${bang(['# · Panel question', 'Evidence-backed answer', 'Ref'], [
  ['6. Send "status":"APPROVED"?', 'Global ' + c('ValidationPipe') + ' with ' + c('whitelist') + ' + ' + c('forbidNonWhitelisted') + ' ⇒ <b>400</b> listing the fields.', '4.2'],
  ['7. Kill worker — duplicate mail?', 'No: job id, ' + c('email_log') + ' row, provider idempotency key; 9.4 SIGKILL test; each layer tested.', '9.4, 12.4'],
  ['8. Redis down — what works?', 'Reads &amp; bookings work; login is <b>503</b> on purpose; queued emails wait &amp; sweep job re-queues.', '12.6'],
  ['9. Two replicas share sockets?', 'Socket.IO Redis adapter; CI test <b>T2</b> passes through nginx across two API replicas.', '10.2'],
  ['10. Where does timezone live?', 'Instants in UTC (' + c('timestamptz') + '); opening hours in VN minutes; fixed ' + c('+07:00') + ' &amp; POSIX "+07" trap.', '<span style="white-space:nowrap">ADR-004</span>'],
], { crit: true, co: 18 })}
${box('Why panels love Q7–Q10', 'Anyone can demo the happy path. Crashes (SIGKILL), dependency loss (Redis), multi-replica events, and time zones prove real engineering.', 'lam')}`,
  },

  {
    t: 'Panel questions (3/3): Testing, deploys & reflection',
    body: `
${bang(['# · Panel question', 'Evidence-backed answer', 'Ref'], [
  ['11. Tests test the right thing?', 'Every protection was removed once ⇒ test went red; one stayed green and got a new assertion.', '12.3, 12.4'],
  ['12. Deploy while users book?', 'Migrate once before start; graceful stop + ' + c('Connection: close') + '; nginx retries the other replica.', '11.5'],
  ['13. Why NestJS over Express?', 'Same Express underneath; Nest adds DI, fixed places, testable modules. Name costs: decorators, magic, startup.', '0.8'],
  ['14. With two more weeks?', 'Pick <b>one</b> with a reason: recurring bookings, waiting list, or readiness without Redis — never “more features”.', 'next'],
  ['15. Hardest part?', 'Tell <b>one real bug</b>: wrong grader (12.1) or "+07" trap (12.3) — symptom, root cause, regression test.', '12.1, 12.3'],
], { crit: true, co: 18 })}
${box('Honesty beats perfection', 'On Q13–Q15, naming real trade-offs and a real bug you hunted down proves you actually built and understood the system.', 'xanh')}`,
  },

  {
    t: 'Grade yourself first: the 100-point rubric',
    body: `
${bang(['Criterion', 'Pts', 'Evidence you open before the defence'], [
  ['Core rule under concurrency', '<b>20</b>', 'cham L1–L7 <b>15/15</b>; 12.3 concurrency measurements'],
  ['Security', '<b>20</b>', 'B1–B5; 404 vs 403; whitelist; login fails closed'],
  ['Nest structure', '<b>15</b>', 'module map (7 edges), events instead of imports, ADRs'],
  ['Tests in CI', '<b>15</b>', '70 tests ↔ 10 stories; break protection → red'],
  ['Async + real time', '<b>10</b>', 'T1–T3; 9.4 SIGKILL; job-count test'],
  ['Operations', '<b>10</b>', 'compose + seed; CI ' + c('anh') + ' green; Redis-down behaviour'],
  ['Docs + defence', '<b>10</b>', 'README EN, ' + c('openapi.json') + ', demo ≤ 7 min, 15 answers'],
], { crit: true, co: 18 })}
${box('The 10-second rule', 'Open every piece of evidence on your laptop <b>before walking in</b>. If you cannot point to it in <b>10 seconds</b>, the panel will assume it does not exist.', 'do2')}`,
  },

  {
    t: 'On the job & in interviews',
    body: `
${box('💼 On the job — sprint reviews', 'Every sprint review at an outsourcing company is a small defence in front of the client: a <b>scripted demo</b> on a prepared environment, acceptance results on screen, and short honest answers — <b>“we measured it, here is the number”</b> instead of <i>“it should be fine”</i>.', 'lam')}
<p style="font-size:22px;font-weight:800;color:#262626;margin:4px 0 0">🎤 Interviewers will ask (same capstone material)</p>
${icards([
  [icoSpof, '“What is a SPOF?”', 'Show the Redis measurement: one SPOF was found and removed; <b>PostgreSQL</b> remains, by design.'],
  [icoGate, '“Fail open or closed?”', 'Depends on what the control protects: availability ⇒ <b>open</b>, security ⇒ <b>closed</b>. Give both examples.'],
  [icoDemo, '“2-minute demo?”', 'Walk straight through <b>steps 2, 3, and 6</b> of ' + c('demo.sh') + ': book → 409 conflict → approve + email.'],
], 3, { fs: 19 })}
${box('Same habits in every room', 'Capstone panel, client sprint review, or hiring interview — the winning formula stays the same: <b>scripted demo</b>, <b>measured numbers</b> on screen, and <b>honest trade-offs</b>.', 'xanh')}`,
  },

  {
    t: 'Exercise: rehearse & harden readiness (60 min)',
    body: `
${flow([
  { t: '1. Stopwatch × 2', s: 'trim demo.sh ≤ 7 min', mau: '#336791' },
  { t: '2. /health/ready', s: 'decide, code/ADR, test', mau: '#2f7d4f' },
  { t: '3. 5 random Q&amp;As', s: 'record &amp; listen back', mau: '#e08a1e' },
], { h: 106, fs: 21 })}
${steps([
  'Run your ' + c('demo.sh') + ' script <b>twice with a stopwatch</b>; trim explanations until the whole walkthrough fits inside <b>7 minutes</b>.',
  'Answer the open question: should ' + c('/health/ready') + ' include Redis now that the API survives without it? Decide, change the code or write an ADR, and verify by stopping Redis.',
  'Have a friend ask you <b>5 of the 15 questions</b> at random; record your answers and listen back.',
])}
${box('One reasonable answer to Exercise 2 (/health/ready)', 'Readiness means <b>“send me traffic”</b>. Keep PostgreSQL in ' + c('/health/ready') + ' (nothing works without it), move Redis to ' + c('/health/deps') + ' for monitoring alerts, and add a test that ' + c('/health/ready') + ' stays <b>200</b> when Redis fails. The opposite choice is defensible only if most traffic is logins.', 'xanh')}`,
  },

  {
    t: 'Check yourself',
    to: true,
    giua: true,
    body: `
<ol>
<li>Why did stopping Redis make even public ${c('GET /rooms')} return <b>500</b> after ~1.2 s — and what two changes fixed it?</li>
<li>Why does the general throttler <b>fail open</b> while the login throttler <b>fails closed</b>? Name the 2019 real-world incident.</li>
<li>If an interviewer asks for a <b>2-minute demo</b> of your project, which three steps of ${c('demo.sh')} should you run?</li>
</ol>
${box('Answers', '1) Global ThrottlerGuard hit Redis on every request and ioredis retried twice (~1.2 s); ADR-006 added ' + c('enableOfflineQueue: false') + ' and split fail-open vs fail-closed. 2) Availability beats brief unthrottled reads, whereas login limits are a security control (Instagram July 2019: 1,000 IPs → 200,000 guesses, $30k bounty). 3) Steps <b>2, 3, and 6</b>: book → 409 EXCLUDE conflict → lecturer approve + email.', 'xanh')}`,
  },

  {
    t: 'Summary & next lesson',
    giua: true,
    body: `
<ul>
<li><b>Demo = a 7-step script</b> (9 s machine time) + your 7-minute explanation; keep a backup recording</li>
<li><b>Redis down</b> caused 500 on every request; now reads &amp; bookings work (fail open) and login returns <b>503</b> (fail closed)</li>
<li><b>Readiness check:</b> split PostgreSQL (${c('/health/ready')}) from Redis (${c('/health/deps')}) so partial outages stay partial</li>
<li><b>15 panel questions</b> answered with mechanisms &amp; numbers; <b>self-grade (100 pts)</b> with evidence open beforehand</li>
<li>Next: <b>12.7 — Interview questions</b> (turning the same capstone into strong interview answers)</li>
</ul>
${box('Review links before defence', '<b>NestJS 7.5</b> — Per-email throttler · <b>NestJS 11.2</b> — Liveness &amp; readiness · <b>NestJS 12.7</b> — Interview questions', 'lam')}`,
  },
]);
