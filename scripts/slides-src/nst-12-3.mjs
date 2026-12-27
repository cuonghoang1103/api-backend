/**
 * nst-12-3 — NestJS · Chapter 12 — Capstone · Lesson 12.3
 * "Core: booking without double booking, approval flow and ownership"
 * Two new rules, one race, one time-zone trap.
 */
import { lamDeck, ts, term, runTs, bang, two, cot, box, steps, icards, iconSvg, vsd, c } from './_nst-chung.mjs';

export const deck = {
  key: 'nst-12-3',
  code: 'NEST 12.3',
  title: 'Core: booking, approval & ownership',
  sub: 'Two new rules, one race, one time-zone trap',
};

/* SVG 1 (Slide 3): Everyday analogy — clinic queue ticket race vs per-patient lock. */
const clinicSvg = () => `<svg viewBox="0 0 1110 262" width="1110" height="262" font-family="Arial">
  <defs>
    <marker id="mClRed" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#c0392b"/></marker>
    <marker id="mClGrn" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#2f7d4f"/></marker>
  </defs>
  <rect x="8" y="6" width="538" height="250" rx="14" fill="#fdf0ee" stroke="#e3a59c" stroke-width="2.5"/>
  <text x="277" y="36" text-anchor="middle" font-size="20" font-weight="800" fill="#a52a1d">✗ Two receptionists check at once</text>
  <rect x="162" y="50" width="230" height="40" rx="8" fill="#fff" stroke="#336791" stroke-width="2"/>
  <text x="277" y="76" text-anchor="middle" font-size="18" font-weight="700" fill="#245077">List: Mr. Nam = 0 tickets</text>
  <line x1="215" y1="90" x2="145" y2="118" stroke="#c0392b" stroke-width="2.5" marker-end="url(#mClRed)"/>
  <line x1="339" y1="90" x2="409" y2="118" stroke="#c0392b" stroke-width="2.5" marker-end="url(#mClRed)"/>
  <rect x="30" y="122" width="220" height="58" rx="10" fill="#fff7ef" stroke="#e08a1e" stroke-width="2"/>
  <text x="140" y="147" text-anchor="middle" font-size="18" font-weight="800" fill="#b85a2b">Receptionist A</text>
  <text x="140" y="170" text-anchor="middle" font-size="16" fill="#555">sees 0 → prints #1</text>
  <rect x="304" y="122" width="220" height="58" rx="10" fill="#fff7ef" stroke="#e08a1e" stroke-width="2"/>
  <text x="414" y="147" text-anchor="middle" font-size="18" font-weight="800" fill="#b85a2b">Receptionist B</text>
  <text x="414" y="170" text-anchor="middle" font-size="16" fill="#555">sees 0 → prints #2</text>
  <line x1="140" y1="180" x2="215" y2="206" stroke="#c0392b" stroke-width="2.5" marker-end="url(#mClRed)"/>
  <line x1="414" y1="180" x2="339" y2="206" stroke="#c0392b" stroke-width="2.5" marker-end="url(#mClRed)"/>
  <rect x="92" y="208" width="370" height="36" rx="10" fill="#c0392b"/>
  <text x="277" y="232" text-anchor="middle" font-size="17" font-weight="800" fill="#fff">Mr. Nam ends up with 2 tickets! ✗</text>

  <rect x="564" y="6" width="538" height="250" rx="14" fill="#f1f9f4" stroke="#9fd0b2" stroke-width="2.5"/>
  <text x="833" y="36" text-anchor="middle" font-size="20" font-weight="800" fill="#1f6b40">✓ One receptionist at a time per patient</text>
  <rect x="615" y="50" width="436" height="40" rx="8" fill="#fff" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="833" y="76" text-anchor="middle" font-size="17" font-weight="800" fill="#1f6b40">Lock: Mr. Nam (other patients run freely)</text>
  <rect x="588" y="118" width="224" height="62" rx="10" fill="#fff" stroke="#2f7d4f" stroke-width="2"/>
  <text x="700" y="145" text-anchor="middle" font-size="18" font-weight="800" fill="#1f6b40">1. Receptionist A</text>
  <text x="700" y="169" text-anchor="middle" font-size="16" fill="#555">prints #1 → unlocks</text>
  <line x1="812" y1="149" x2="852" y2="149" stroke="#2f7d4f" stroke-width="3" marker-end="url(#mClGrn)"/>
  <rect x="858" y="118" width="222" height="62" rx="10" fill="#eef4fa" stroke="#336791" stroke-width="2"/>
  <text x="969" y="145" text-anchor="middle" font-size="18" font-weight="800" fill="#245077">2. Receptionist B</text>
  <text x="969" y="169" text-anchor="middle" font-size="16" fill="#555">sees 1 → refuses</text>
  <rect x="643" y="208" width="380" height="36" rx="10" fill="#2f7d4f"/>
  <text x="833" y="232" text-anchor="middle" font-size="17" font-weight="800" fill="#fff">Exactly 1 ticket · advisory lock ✓</text>
</svg>`;

/* SVG 2 (Slide 4): Booking state machine + EXCLUDE + CASL ownership. */
const flowSvg = () => `<svg viewBox="0 0 1110 226" width="1110" height="226" font-family="Arial">
  <defs>
    <marker id="mFl" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#b85a2b"/></marker>
    <marker id="mFlG" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#555"/></marker>
  </defs>
  <path d="M108,92 L108,18 L972,18 L972,38" fill="none" stroke="#555" stroke-width="2.5" marker-end="url(#mFlG)"/>
  <rect x="380" y="4" width="320" height="26" rx="6" fill="#fff"/>
  <text x="540" y="22" text-anchor="middle" font-size="16" font-weight="700" fill="#555">owner (before start) / admin</text>

  <rect x="18" y="92" width="180" height="66" rx="12" fill="#fff7ef" stroke="#e08a1e" stroke-width="3"/>
  <text x="108" y="122" text-anchor="middle" font-size="21" font-weight="800" fill="#b85a2b">PENDING</text>
  <text x="108" y="146" text-anchor="middle" font-size="16" font-weight="700" fill="#b85a2b">holds slot</text>

  <path d="M198,110 L232,69 L404,69" fill="none" stroke="#b85a2b" stroke-width="2.5" marker-end="url(#mFl)"/>
  <text x="318" y="60" text-anchor="middle" font-size="16" font-weight="700" fill="#1f6b40">lecturer / admin</text>
  <rect x="410" y="40" width="192" height="58" rx="12" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="3"/>
  <text x="506" y="67" text-anchor="middle" font-size="20" font-weight="800" fill="#1f6b40">APPROVED</text>
  <text x="506" y="88" text-anchor="middle" font-size="16" font-weight="700" fill="#1f6b40">holds slot</text>

  <line x1="198" y1="130" x2="404" y2="130" stroke="#b85a2b" stroke-width="2.5" marker-end="url(#mFl)"/>
  <text x="304" y="121" text-anchor="middle" font-size="16" font-weight="700" fill="#a52a1d">lecturer / admin</text>
  <rect x="410" y="106" width="192" height="48" rx="12" fill="#fdf0ee" stroke="#c0392b" stroke-width="2.5"/>
  <text x="506" y="137" text-anchor="middle" font-size="20" font-weight="800" fill="#a52a1d">REJECTED</text>

  <path d="M198,146 L232,188 L404,188" fill="none" stroke="#555" stroke-width="2.5" marker-end="url(#mFlG)"/>
  <text x="318" y="179" text-anchor="middle" font-size="16" font-weight="700" fill="#555">cron het-han (5m)</text>
  <rect x="410" y="164" width="192" height="48" rx="12" fill="#f3f4f6" stroke="#666" stroke-width="2.5"/>
  <text x="506" y="195" text-anchor="middle" font-size="20" font-weight="800" fill="#555">EXPIRED</text>

  <line x1="602" y1="69" x2="846" y2="69" stroke="#555" stroke-width="2.5" marker-end="url(#mFlG)"/>
  <text x="724" y="60" text-anchor="middle" font-size="16" font-weight="700" fill="#555">owner / admin</text>
  <rect x="852" y="40" width="242" height="58" rx="12" fill="#f3f4f6" stroke="#555" stroke-width="2.5"/>
  <text x="973" y="67" text-anchor="middle" font-size="20" font-weight="800" fill="#404040">CANCELLED</text>
  <text x="973" y="88" text-anchor="middle" font-size="16" fill="#555">releases the slot</text>

  <rect x="630" y="112" width="466" height="100" rx="10" fill="#eef4fa" stroke="#336791" stroke-width="2"/>
  <text x="648" y="140" font-size="18" font-weight="800" fill="#245077">Guards active since milestones 6–7:</text>
  <text x="648" y="168" font-size="17" fill="#333">• EXCLUDE covers PENDING + APPROVED (ADR-002)</text>
  <text x="648" y="194" font-size="17" fill="#333">• CASL ownership (7.4): hidden → 404 · read-only → 403</text>
</svg>`;

/* SVG 3 (Slide 6): Vietnam-day 24h ruler showing 5 unit-tested opening-hours edge cases. */
const hoursSvg = () => `<svg viewBox="0 0 1110 278" width="1110" height="278" font-family="Arial">
  <rect x="70" y="34" width="280" height="212" fill="#fdf0ee"/>
  <rect x="350" y="34" width="560" height="212" fill="#f1f9f4"/>
  <rect x="910" y="34" width="120" height="212" fill="#fdf0ee"/>
  <rect x="70" y="34" width="960" height="212" fill="none" stroke="#bfbfbf" stroke-width="2"/>
  <line x1="350" y1="34" x2="350" y2="246" stroke="#2f7d4f" stroke-width="2.5" stroke-dasharray="6 4"/>
  <line x1="910" y1="34" x2="910" y2="246" stroke="#2f7d4f" stroke-width="2.5" stroke-dasharray="6 4"/>
  <text x="630" y="24" text-anchor="middle" font-size="18" font-weight="800" fill="#1f6b40">OPEN WINDOW: 07:00 – 21:00 (Vietnam UTC+7)</text>
  <text x="210" y="24" text-anchor="middle" font-size="16" font-weight="700" fill="#a52a1d">closed</text>
  <text x="970" y="24" text-anchor="middle" font-size="16" font-weight="700" fill="#a52a1d">closed</text>

  <rect x="350" y="48" width="560" height="28" rx="6" fill="#2f7d4f"/>
  <text x="630" y="68" text-anchor="middle" font-size="16" font-weight="700" fill="#fff">1. Exact edges 07:00–21:00 → ✓ PASS</text>

  <rect x="350" y="86" width="120" height="28" rx="6" fill="#336791"/>
  <text x="482" y="106" font-size="16" font-weight="700" fill="#245077">2. UTC 00:00Z = 07:00 VN → ✓ PASS</text>

  <rect x="330" y="124" width="60" height="28" rx="6" fill="#c0392b"/>
  <rect x="870" y="124" width="60" height="28" rx="6" fill="#c0392b"/>
  <text x="630" y="144" text-anchor="middle" font-size="16" font-weight="700" fill="#a52a1d">3. 06:30 or 21:30 → ✗ 400 OUTSIDE_OPENING_HOURS</text>

  <rect x="950" y="162" width="120" height="28" rx="6" fill="#c0392b"/>
  <text x="900" y="182" text-anchor="end" font-size="16" font-weight="700" fill="#a52a1d">4. Crosses midnight → ✗ same-day rule</text>

  <rect x="870" y="200" width="160" height="28" rx="6" fill="#e08a1e"/>
  <text x="858" y="220" text-anchor="end" font-size="16" font-weight="700" fill="#b85a2b">5. Ends at 24:00 (next day 00:00 → 1440) → ✓ same day</text>

  <g font-size="16" fill="#555" text-anchor="middle" font-weight="700">
    <text x="70" y="268">00:00</text><text x="350" y="268" fill="#1f6b40">07:00</text>
    <text x="550" y="268">12:00</text><text x="910" y="268" fill="#1f6b40">21:00</text>
    <text x="1030" y="268">24:00</text>
  </g>
</svg>`;

/* SVG 4 (Slide 7): POSIX '+07' (UTC-7 west!) vs INTERVAL '+07:00' / Asia/Ho_Chi_Minh (UTC+7 east). */
const tzTrapSvg = () => `<svg viewBox="0 0 1110 210" width="1110" height="210" font-family="Arial">
  <defs>
    <marker id="mTzR" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#c0392b"/></marker>
    <marker id="mTzG" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#2f7d4f"/></marker>
  </defs>
  <rect x="385" y="10" width="340" height="64" rx="10" fill="#eef4fa" stroke="#336791" stroke-width="3"/>
  <text x="555" y="38" text-anchor="middle" font-size="18" font-weight="800" fill="#245077">Stored timestamptz (UTC)</text>
  <text x="555" y="62" text-anchor="middle" font-size="18" font-family="Menlo,monospace" fill="#262626">2027-03-01 00:00:00Z</text>

  <path d="M385,42 L245,42 L245,112" fill="none" stroke="#c0392b" stroke-width="3" marker-end="url(#mTzR)"/>
  <text x="310" y="32" text-anchor="middle" font-size="17" font-weight="800" fill="#c0392b">−7h (WEST!)</text>
  <rect x="16" y="118" width="468" height="82" rx="10" fill="#fdf0ee" stroke="#c0392b" stroke-width="2.5"/>
  <text x="250" y="148" text-anchor="middle" font-size="18" font-weight="800" fill="#a52a1d">✗ AT TIME ZONE '+07' (POSIX string)</text>
  <text x="250" y="182" text-anchor="middle" font-size="20" font-weight="700" font-family="Menlo,monospace" fill="#c0392b">2027-02-28 17:00:00  (UTC−7)</text>

  <path d="M725,42 L865,42 L865,112" fill="none" stroke="#2f7d4f" stroke-width="3" marker-end="url(#mTzG)"/>
  <text x="800" y="32" text-anchor="middle" font-size="17" font-weight="800" fill="#1f6b40">+7h (EAST ✓)</text>
  <rect x="626" y="118" width="468" height="82" rx="10" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="860" y="148" text-anchor="middle" font-size="18" font-weight="800" fill="#1f6b40">✓ INTERVAL '+07:00' or 'Asia/Ho_Chi_Minh'</text>
  <text x="860" y="182" text-anchor="middle" font-size="20" font-weight="700" font-family="Menlo,monospace" fill="#1f6b40">2027-03-01 07:00:00  (UTC+7)</text>

  <text x="555" y="166" text-anchor="middle" font-size="19" font-weight="800" fill="#c0392b">14h off!</text>
</svg>`;

/* SVG 5 (Slide 11): Check-then-act race vs pg_advisory_xact_lock timeline. */
const raceSvg = () => `<svg viewBox="0 0 1110 296" width="1110" height="296" font-family="Arial">
  <rect x="8" y="6" width="538" height="284" rx="12" fill="#fdf0ee" stroke="#e3a59c" stroke-width="2"/>
  <text x="277" y="35" text-anchor="middle" font-size="20" font-weight="800" fill="#a52a1d">✗ Naive count-then-insert (race!)</text>
  <text x="24" y="102" font-size="18" font-weight="800" fill="#333">Req A</text>
  <text x="24" y="206" font-size="18" font-weight="800" fill="#333">Req B</text>
  <rect x="96" y="68" width="140" height="52" rx="8" fill="#fff7ef" stroke="#e08a1e" stroke-width="2"/>
  <text x="166" y="100" text-anchor="middle" font-size="17" font-weight="700" fill="#b85a2b">COUNT → 2</text>
  <rect x="304" y="68" width="164" height="52" rx="8" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2"/>
  <text x="386" y="100" text-anchor="middle" font-size="17" font-weight="700" fill="#1f6b40">INSERT #3 ✓</text>
  <rect x="136" y="172" width="140" height="52" rx="8" fill="#fff7ef" stroke="#e08a1e" stroke-width="2"/>
  <text x="206" y="204" text-anchor="middle" font-size="17" font-weight="700" fill="#b85a2b">COUNT → 2</text>
  <rect x="332" y="172" width="184" height="52" rx="8" fill="#fde2e0" stroke="#c0392b" stroke-width="2.5"/>
  <text x="424" y="204" text-anchor="middle" font-size="17" font-weight="800" fill="#a52a1d">INSERT #4 ✗</text>
  <line x1="290" y1="62" x2="290" y2="232" stroke="#c0392b" stroke-width="2" stroke-dasharray="5 4"/>
  <rect x="98" y="135" width="358" height="24" rx="4" fill="#fdf0ee"/>
  <text x="277" y="152" text-anchor="middle" font-size="16" font-weight="800" fill="#c0392b">both read 2 &lt; 3 before either inserts</text>
  <text x="277" y="268" text-anchor="middle" font-size="16" fill="#666">time →</text>

  <rect x="564" y="6" width="538" height="284" rx="12" fill="#f1f9f4" stroke="#9fd0b2" stroke-width="2"/>
  <text x="833" y="35" text-anchor="middle" font-size="20" font-weight="800" fill="#1f6b40">✓ pg_advisory_xact_lock(1, userId)</text>
  <text x="580" y="102" font-size="18" font-weight="800" fill="#333">Req A</text>
  <text x="580" y="206" font-size="18" font-weight="800" fill="#333">Req B</text>
  <rect x="652" y="64" width="220" height="60" rx="8" fill="#fff" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="762" y="90" text-anchor="middle" font-size="17" font-weight="800" fill="#1f6b40">COUNT 2 → INSERT</text>
  <text x="762" y="114" text-anchor="middle" font-size="16" fill="#555">COMMIT unlocks</text>
  <rect x="652" y="172" width="220" height="52" rx="8" fill="#eef4fa" stroke="#336791" stroke-width="2" stroke-dasharray="6 4"/>
  <text x="762" y="204" text-anchor="middle" font-size="17" font-weight="700" fill="#245077">waits for lock(1, id)</text>
  <line x1="880" y1="62" x2="880" y2="232" stroke="#2f7d4f" stroke-width="2.5" stroke-dasharray="5 4"/>
  <rect x="888" y="172" width="196" height="52" rx="8" fill="#fff7ef" stroke="#e08a1e" stroke-width="2.5"/>
  <text x="986" y="204" text-anchor="middle" font-size="17" font-weight="800" fill="#b85a2b">COUNT 3 → 409 ✓</text>
  <rect x="692" y="135" width="282" height="24" rx="4" fill="#f1f9f4"/>
  <text x="833" y="152" text-anchor="middle" font-size="16" font-weight="800" fill="#1f6b40">A commits → B wakes &amp; sees 3</text>
  <text x="833" y="268" text-anchor="middle" font-size="16" font-weight="700" fill="#245077">Other users lock (1, otherId) → never blocked</text>
</svg>`;

/* SVG 6 (Slide 13): Real benchmark bars from cham/ep.mjs (pool of 10 connections). */
const loadSvg = () => `<svg viewBox="0 0 1110 152" width="1110" height="152" font-family="Arial">
  <text x="0" y="22" font-size="17" font-weight="800" fill="#245077">One account firing N concurrent requests (cham/ep.mjs, pool = 10 connections):</text>
  <g font-size="18" font-weight="700">
    <text x="0" y="59" fill="#1f6b40">N = 10</text>
    <rect x="102" y="38" width="127" height="28" rx="6" fill="#2f7d4f"/>
    <text x="242" y="59" fill="#333" font-weight="400"><tspan font-weight="800">361 ms</tspan> slowest · {"201":3,"409":7} · 0× 5xx</text>

    <text x="0" y="99" fill="#245077">N = 60</text>
    <rect x="102" y="78" width="194" height="28" rx="6" fill="#336791"/>
    <text x="309" y="99" fill="#333" font-weight="400"><tspan font-weight="800">551 ms</tspan> slowest · {"201":3,"409":57} · 0× 5xx</text>

    <text x="0" y="139" fill="#b85a2b">N = 200</text>
    <rect x="102" y="118" width="480" height="28" rx="6" fill="#e08a1e"/>
    <text x="595" y="139" fill="#333" font-weight="400"><tspan font-weight="800">1368 ms</tspan> slowest · {"201":3,"409":197} · 0× 5xx</text>
  </g>
</svg>`;

/* SVG 7 (Slide 17): SQLSTATE 40001 arriving via two paths in Prisma pg driver adapter. */
const serErrSvg = () => `<svg viewBox="0 0 1110 152" width="1110" height="152" font-family="Arial">
  <defs>
    <marker id="mSrG" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#2f7d4f"/></marker>
    <marker id="mSrR" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#c0392b"/></marker>
  </defs>
  <rect x="12" y="38" width="276" height="76" rx="10" fill="#fff7ef" stroke="#e08a1e" stroke-width="3"/>
  <text x="150" y="68" text-anchor="middle" font-size="18" font-weight="800" fill="#b85a2b">PostgreSQL SERIALIZABLE</text>
  <text x="150" y="96" text-anchor="middle" font-size="19" font-weight="700" font-family="Menlo,monospace" fill="#333">SQLSTATE 40001</text>

  <path d="M288,64 L345,38 L398,38" fill="none" stroke="#2f7d4f" stroke-width="3" marker-end="url(#mSrG)"/>
  <rect x="404" y="6" width="690" height="62" rx="10" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="424" y="33" font-size="18" font-weight="800" fill="#1f6b40">Statement fails → Prisma code P2034</text>
  <text x="424" y="56" font-size="16" fill="#555">Caught when your retry loop checks e.code === 'P2034' ✓</text>

  <path d="M288,88 L345,114 L398,114" fill="none" stroke="#c0392b" stroke-width="3" marker-end="url(#mSrR)"/>
  <rect x="404" y="84" width="690" height="62" rx="10" fill="#fdf0ee" stroke="#c0392b" stroke-width="2.5"/>
  <text x="424" y="111" font-size="18" font-weight="800" fill="#a52a1d">COMMIT fails → raw DriverAdapterError</text>
  <text x="424" y="134" font-size="16" fill="#a52a1d">cause.originalCode === '40001' — missed by P2034 check → HTTP 500! ✗</text>
</svg>`;

/* Crisp line icons for icards. */
const icoFlow = iconSvg('<circle cx="5" cy="12" r="3"/><circle cx="19" cy="6" r="3"/><circle cx="19" cy="18" r="3"/><path d="M8 11l8-4M8 13l8 4"/>', '#336791');
const icoClock = iconSvg('<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>', '#2f7d4f');
const icoGlobe = iconSvg('<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3a14 14 0 0 1 0 18M12 3a14 14 0 0 0 0 18"/>', '#c0392b');
const icoLock = iconSvg('<rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/>', '#e08a1e');
const icoCard = iconSvg('<rect x="3" y="6" width="18" height="12" rx="2"/><path d="M3 10h18M7 15h4"/>', '#c0392b');
const icoCal = iconSvg('<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M16 3v4M8 3v4M3 10h18"/>', '#e08a1e');
const icoEye = iconSvg('<path d="M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>', '#336791');

export const slides = lamDeck({ chuong: 'Chapter 12 — Capstone', bai: '12.3' }, [
  {
    cover: true,
    t: 'Core: booking, approval<br>&amp; ownership',
    sub: 'Two new rules, one race, one time-zone trap —<br>opening hours, pending quotas &amp; advisory locks.',
  },

  {
    t: 'What you will get from this lesson',
    body: `
<p style="margin:0;font-size:21px">The grader in <b>12.1</b> failed on four checks: <b>opening hours (L4, L5)</b> and <b>pending limit (L6, L7)</b>. Overlap (${c('EXCLUDE')}) and ownership (CASL) already hold since milestones 6–7.</p>
${icards([
  [icoFlow, 'Booking flow & ownership', `State transitions, ${c('EXCLUDE')} on PENDING + APPROVED, and CASL 404 vs 403.`],
  [icoClock, 'Opening hours as a pure function', `Fixed ${c('+07:00')} Vietnam minutes (ADR-004) with 5 DB-free edge unit tests.`],
  [icoGlobe, 'PostgreSQL POSIX zone trap', `Why ${c("AT TIME ZONE '+07'")} means UTC−7 and how an e2e test caught it.`],
  [icoLock, 'Stopping the quota race', `Why count-then-insert leaks 8/10, fixing with ${c('pg_advisory_xact_lock')}, and ${c('SERIALIZABLE')} trade-offs.`],
], 2, { fs: 19 })}
${box('Method', 'Build the naive version first where it teaches something, measure every step on real PostgreSQL, then prove every guard by intentionally breaking it.', 'lam')}`,
  },

  {
    t: 'Everyday analogy: the clinic queue ticket',
    body: `
${clinicSvg()}
<p style="margin:0;font-size:21px">A clinic hands out numbered tickets <b>only during opening hours</b>, and each patient may hold <b>one ticket per department</b>. If two receptionists both check the list and see “Mr. Nam has no ticket”, both print one.</p>
${two(
  box('Rule 1 — Opening hours', 'Refuse requests outside clinic hours up front — a fast pure check before any write.', 'lam'),
  box('Rule 2 — Quota needs serialization', 'The fix is not “look more carefully” — it is <b>one receptionist at a time for Mr. Nam</b> (= advisory lock).', 'xanh'),
)}`,
  },

  {
    t: '1. The booking flow & ownership',
    body: `
${flowSvg()}
${bang(['From', 'To', 'Who', 'Condition'], [
  [c('PENDING'), `${c('APPROVED')} / ${c('REJECTED')}`, 'lecturer of the room, admin', 'only while PENDING'],
  [`${c('PENDING')} / ${c('APPROVED')}`, c('CANCELLED'), 'owner (before start), admin (any time)', 'releases the slot'],
  [c('PENDING'), c('EXPIRED'), `cron ${c('het-han')} every 5 min`, 'start time passed, nobody decided'],
], { co: 18, crit: true })}`,
  },

  {
    t: '2. Opening hours as a pure function',
    body: `
${ts(`export const LECH_VN_PHUT = 7 * 60; // gio-mo-cua.ts — fixed +07:00 (ADR-004), pure function
export function gioVN(d: Date) {
  const t = Math.floor(d.getTime() / 60_000) + LECH_VN_PHUT;
  return { ngay: Math.floor(t / 1440), phut: ((t % 1440) + 1440) % 1440 };
}
export const hhmm = (p: number) =>
  \`\${String(Math.floor(p / 60)).padStart(2, '0')}:\${String(p % 60).padStart(2, '0')}\`;
export function ngoaiGioMoCua(start: Date, end: Date, openMin: number, closeMin: number) {
  const a = gioVN(start), b = gioVN(end);
  const cuoi = b.ngay === a.ngay + 1 && b.phut === 0 ? 1440 : b.phut; // end 24:00 = same day
  if (b.ngay !== a.ngay && cuoi !== 1440) return 'lịch phải … cùng một ngày (giờ Việt Nam)';
  if (a.phut < openMin || cuoi > closeMin) return \`phòng mở \${hhmm(openMin)}–\${hhmm(closeMin)}…\`;
  return null;
}`, { sm: true, hl: [1, 10] })}
${ts(`// In BookingsService — two lines before the transaction:
const ngoai = ngoaiGioMoCua(s, e, room.openMin, room.closeMin);
if (ngoai) throw new BadRequestException(ngoai, { errorCode: 'OUTSIDE_OPENING_HOURS' });`, { sm: true })}
<p style="margin:0;font-size:20px;color:#555">Returns ${c('null')} when valid, or the exact rejection message passed straight into <b>400</b> ${c('BadRequestException')}.</p>`,
  },

  {
    t: 'Pinning the 5 boundary cases without a database',
    body: `
${hoursSvg()}
${two(
  box('Why fixed +07:00? (ADR-004)', `Vietnam has had no daylight saving time since 1975, and ${c('node:alpine')} images omit full tzdata. If labs ever expand to DST countries → switch to ${c('Temporal')} / ${c('Intl')}.`, 'lam'),
  box('Pure function = cheap, strict tests', `Five unit tests run with <b>zero database</b>: exact ${c('07:00')}/${c('21:00')}, UTC ${c('00:00Z')} = ${c('07:00')} VN, ${c('06:30')}/${c('21:30')}, cross-midnight, and ending at ${c('24:00')}.`, 'xanh'),
)}`,
  },

  {
    t: '3. Changing hours — the PostgreSQL POSIX trap',
    body: `
${tzTrapSvg()}
${term(`     chuoi '+07'     |  interval '+07:00'  |  Asia/Ho_Chi_Minh   
---------------------+---------------------+---------------------
 2027-02-28 17:00:00 | 2027-03-01 07:00:00 | 2027-03-01 07:00:00
(1 row)`, { sm: true, title: 'psql · AT TIME ZONE comparison', hl: [3] })}
${box('PostgreSQL docs B.5 — POSIX ≠ ISO 8601', `A string like ${c("'+07'")} is a <b>POSIX time-zone spec</b>, where <i>“the positive sign is used for zones west of Greenwich”</i> — the exact opposite of ISO 8601. ${c("'+07'")} means <b>UTC−7</b>!`, 'do2')}`,
  },

  {
    t: 'The e2e test caught the time-zone trap first',
    body: two(
      term(`AssertionError: expected { id: 1, … }
- Expected
+ Received
  {
    "close": "20:00",
    "id": 1,
    "ngoaiGioMoi": [
-     4,
+     2,
+     5,
      6,
    ],
    "open": "08:00",`, { sm: true, title: 'vitest · e2e diff', hl: [8, 9, 10] }),
      cot(
        box('What the wrong sign broke', 'Booking <b>4</b> (07:30–09:30) was outside 08:00–20:00 and was <b>missed</b>. Booking <b>5</b> (10:00–12:00, safely inside) was <b>wrongly flagged</b>.', 'do2'),
        vsd(
          `<p style="font-size:18px;margin:0">${c("AT TIME ZONE '+07'")}<br>POSIX string → <b>UTC−7</b><br><span style="color:#a52a1d">14 hours off (West!)</span></p>`,
          `<p style="font-size:18px;margin:0">${c("INTERVAL '+07:00'")}<br>or ${c("'Asia/Ho_Chi_Minh'")}<br>→ <b>UTC+7 (East ✓)</b></p>`,
        ),
        box('Takeaway', 'The e2e test caught this bug before any human reasoning did.', 'lam'),
      ),
      'r46',
    ),
  },

  {
    t: 'Fixed setHours() — notify, never silently cancel',
    body: `
${ts(`async setHours(id: number, d: RoomHoursDto) {
  const openMin = docHhmm(d.open), closeMin = docHhmm(d.close);
  if (openMin >= closeMin)
    throw new BadRequestException(\`open (\${d.open}) phải trước close (\${d.close})\`,
      { errorCode: 'ROOM_HOURS_INVALID' });
  const room = await this.db.room.update({ where: { id }, data: { openMin, closeMin } })
    .catch((e) => { if (laPrisma(e, 'P2025')) throw new NotFoundException(…); throw e; });
  const ngoai = await this.db.$queryRaw<{ id: number }[]>\`
    SELECT id FROM bookings
    WHERE room_id = \${id} AND status IN ('PENDING', 'APPROVED') AND start > \${this.clock.now()}
      AND (extract(hour FROM start AT TIME ZONE INTERVAL '+07:00') * 60 + … < \${openMin}
        OR extract(hour FROM "end" AT TIME ZONE INTERVAL '+07:00') * 60 + … > \${closeMin})
    ORDER BY start\`;
}`, { sm: true, hl: [11, 12] })}
${two(
  box('ADR-005: Tell people', `Narrowing hours never silently cancels existing bookings — it returns ${c('ngoaiGioMoi')} so admins notify affected users.`, 'xanh'),
  box('Explicit failure codes', `Invalid range → <b>400</b> ${c('ROOM_HOURS_INVALID')} · Missing room (${c('P2025')}) → <b>404</b> ${c('ROOM_NOT_FOUND')}.`, 'lam'),
)}`,
  },

  {
    t: '4. Pending limit: naive count-then-insert',
    body: `
${runTs(`if (u.role !== 'ADMIN') {
  // NAIVE: count, then insert — two separate statements
  const dangCho = await this.db.booking.count({
    where: { userId: u.id, status: 'PENDING', start: { gt: this.clock.now() } },
  });
  if (dangCho >= TOI_DA_CHO_DUYET)
    throw new ConflictException(\`bạn đã có \${dangCho} lịch chờ duyệt…\`, { errorCode: 'PENDING_LIMIT' });
}`, `✓ L6 [Lõi] một SV giữ 6 khung chờ duyệt liên tiếp ⇒ chỉ 3 được nhận — 201 201 201 409 409 409
✗ L7 [Lõi] một SV bắn 10 khung khác nhau CÙNG LÚC ⇒ chỉ 3 được nhận — {"201":8,"409":2}
KẾT QUẢ: 14/15 đạt — trượt: L7`, { hl: [3, 6], hlOut: [2, 3], title: 'grader · L6 sequential vs L7 concurrent' })}
${two(
  box('L6 sequential: ✓ passes', `Six sequential requests → ${c('201 201 201 409 409 409')}. Easy to ship thinking the rule works!`, 'xanh'),
  box('L7 concurrent: ✗ 8 of 10 slip in!', `Ten concurrent requests on different slots → ${c('{"201":8,"409":2}')}. Every request saw count &lt; 3.`, 'do2'),
)}`,
  },

  {
    t: 'Why 8 of 10 slipped through — race vs advisory lock',
    body: `
${raceSvg()}
${box('Why EXCLUDE, READ COMMITTED, and FOR UPDATE cannot fix this', `<b>EXCLUDE</b> only prevents overlapping slots, not row counts across slots · A plain transaction at <b>READ COMMITTED</b> still lets both read 2 · ${c('SELECT … FOR UPDATE')} locks existing rows, but there is no single row for “the set of my pending bookings” — so we lock a number instead.`, 'lam')}`,
  },

  {
    t: 'Fix: per-user pg_advisory_xact_lock in a transaction',
    body: `
${runTs(`const moi = await this.db.$transaction(async (tx) => {
  if (u.role !== 'ADMIN') {
    await tx.$executeRaw\`SELECT pg_advisory_xact_lock(1, \${u.id}::int)\`;
    const dangCho = await tx.booking.count({
      where: { userId: u.id, status: 'PENDING', start: { gt: this.clock.now() } },
    });
    if (dangCho >= TOI_DA_CHO_DUYET) throw new ConflictException(…, { errorCode: 'PENDING_LIMIT' });
  }
  return tx.booking.create({ data: { roomId: b.roomId, userId: u.id, start: s, end: e, … } });
});`, `✓ L1 [Lõi] 50 request đồng thời cùng khung ⇒ đúng một 201 — {"201":1,"409":49}
✓ L6 [Lõi] một SV giữ 6 khung chờ duyệt liên tiếp ⇒ chỉ 3 được nhận — 201 201 201 409 409 409
✓ L7 [Lõi] một SV bắn 10 khung khác nhau CÙNG LÚC ⇒ chỉ 3 được nhận — {"201":3,"409":7}
KẾT QUẢ: 15/15 đạt`, { hl: [3], hlOut: [3, 4], title: 'grader · 15/15 passed' })}
${box('Key (1, userId) = scoped & leak-proof', `<b>1</b> = lock namespace for pending quota · <b>userId</b> = other students never wait · ${c('_xact_lock')} auto-releases on commit or rollback (impossible to forget to unlock).`, 'xanh')}`,
  },

  {
    t: 'What does waiting cost? Load test & alternatives',
    body: `
${loadSvg()}
${bang(['Approach', 'How it works', 'Trade-off to name in a defence'], [
  [c('pg_advisory_xact_lock'), 'Per-user lock in DB transaction', '<b>Chosen:</b> exact, 0 retries, no extra tables/services; same user waits'],
  [c('SERIALIZABLE') + ' + retry', 'DB detects read/write anomaly', 'Correct, but losers get SQLSTATE 40001 and must retry (7–11× for 10 reqs)'],
  ['Counter on ' + c('users'), c('SELECT … FOR UPDATE') + ' counter', 'Works, but adds one more derived column you must keep in sync'],
  ['Redis lock', 'Lock key in Redis before DB write', 'Fast, but correctness now depends on a second system (Node.js 12.4)'],
], { co: 18, crit: true, hl: [0] })}
<p style="margin:0;font-size:19px;color:#555">At 200 concurrent calls from one user, the slowest waited <b>1.4 s</b> with <b>zero 5xx</b> — and the global rate limit (<b>100/min/IP</b>) stops abusive clients long before that.</p>`,
  },

  {
    t: 'Hacker corner & on-the-job code review',
    body: `
${icards([
  [icoCard, 'Starbucks gift-card race (2015)', 'Two concurrent transfers both read the old balance (lesson <b>6.5</b>). Same shape as L7: check-then-act in two steps. Rate limits and “careful” code do not fix it — a pessimistic lock does.'],
  [icoCal, 'Azure leap-day outage (29/02/2012)', 'A subtle calendar bug took down cloud services (lesson <b>9.2</b>). That is why our opening-hours logic is small, boring, pure, and unit-tested at every boundary.'],
  [icoEye, 'Code review red flag', `Whenever you see ${c('count()')} or ${c('findFirst()')} followed by ${c('create()')}, ask: <b>“what if two run at once?”</b> — and demand a real concurrency test.`],
], 3, { fs: 19 })}
${vsd(
  `<p style="margin:0;font-size:18px">${c('count()')} / ${c('findFirst()')} → ${c('create()')} verified only with a mocked unit test.</p>`,
  `<p style="margin:0;font-size:18px">DB constraint or ${c('pg_advisory_xact_lock')} + real ${c('Promise.all')} DB concurrency test.</p>`,
  '✗ Red flag in PR review',
  '✓ Ask for this instead',
)}
${box('Where “count then insert” hides in real tickets', 'Vouchers per customer · free trials per device · seats per class · loans per student. <b>Unit tests with mocks can NEVER catch this race</b> — only concurrent requests hitting a real database do.', 'do2')}`,
  },

  {
    t: '5. Four old tests went red — three different causes',
    body: `
${term(`⎯⎯⎯⎯⎯⎯⎯ Failed Tests 4 ⎯⎯⎯⎯⎯⎯⎯
FAIL bookings.service.db.spec.ts > 20 lượt đặt đồng thời ⇒ 1 thành công, 19 BOOKING_CONFLICT
  expected [ 'PENDING_LIMIT', …(18) ] to deeply equal [ 'BOOKING_CONFLICT', …(18) ]
FAIL dac-ta.e2e.spec.ts > huỷ trước giờ / đã bắt đầu (2 tests) → expected 201, got 409
FAIL moc4.e2e.spec.ts > PATCH phòng → expected { id: 1, code: 'AL-201', …(5) } to equal { …(3) }
      Tests  4 failed | 53 passed (57)`, { sm: true, title: 'vitest · before updating old tests', hl: [3, 6] })}
${bang(['Failed test(s)', 'Why it went red', 'Proper fix (never blindly update!)'], [
  ['20-concurrent DB test', 'Test user already held pending bookings from earlier tests → quota fired before EXCLUDE', `Book as ${c('admin')} (exempt from quota) so only ${c('EXCLUDE')} decides`],
  ['2 cancel e2e tests', `Same test user hit the new limit of 3 pending bookings (${c('409')} instead of ${c('201')})`, 'Run cancel scenarios with a separate student account'],
  ['PATCH room (mốc 4)', `Room response gained ${c('open')} and ${c('close')} fields`, `Deliberate contract change — updated on purpose (visible in ${c('openapi.json')})`],
], { co: 18, crit: true })}`,
  },

  {
    t: 'New US-06 tests — proving guards by breaking them',
    body: `
${ts(`describe('US-06 — mỗi người tối đa 3 lịch CHỜ DUYỆT', () => {
  it('lịch thứ 4 ⇒ 409 PENDING_LIMIT; huỷ một cái thì đặt lại được', async () => { … });
  it('lịch ĐÃ DUYỆT không tính vào hạn mức', async () => { … });
  it('10 request CÙNG LÚC của một người (khung khác nhau) ⇒ đúng 3 thành công', async () => {
    const kq = await Promise.all(Array.from({ length: 10 }, (_, i) => dat('gv2', String(12 + i), …)));
    expect(kq.map((r) => r.status).sort((x, y) => x - y)).toEqual([201, 201, 201, ...Array(7).fill(409)]);
  });
  it('admin không vướng hạn mức', async () => { … }); // 5 bookings → all 201
});`, { sm: true, hl: [5, 6] })}
${two(
  term(`Test Files  13 passed (13) · Tests  65 passed (65)
# THỬ PHÁ 1: remove pg_advisory_xact_lock
FAIL expected [201,201,201,201,201,409,…]
     to equal [201,201,201,409,409,409,…]
# THỬ PHÁ 2: INTERVAL '+07:00' → '+07'
FAIL expected { id: 1, open: '08:00', … }`, { sm: true, title: 'mutation check · break both guards', hl: [1, 3, 6] }),
  box('Caution: flaky concurrency greens', 'Both protections were removed once and failed with the exact expected message. Still, a concurrency test can pass by luck if requests do not overlap — <b>run it several times</b> before trusting a green.', 'lam'),
  'r64',
)}
<p style="margin:0;font-size:19px;color:#555">Mutation check rule: if removing a guard leaves tests green, the test is not proving that guard.</p>`,
  },

  {
    t: 'Exercise: compare Advisory Lock vs SERIALIZABLE',
    body: `
${box('🧪 Exercise (60 min)', `<b>1)</b> Pick a quota rule in your project (seats/event, loans/student…), write naive count-then-insert + 10-concurrent test, and watch it fail. <b>2)</b> Fix with an advisory lock, then build a ${c('SERIALIZABLE')} retry loop and compare accepted count, 5xx count, and slowest request.`, 'lam')}
${serErrSvg()}
${term(`# First attempt (scripts/thu-serializable.mjs): retried ONLY on Prisma P2034
kết quả: {"TAO":3,"PENDING_LIMIT":6,"LỖI DriverAdapterError":1} · {"P2034":5,"DriverAdapterError":1}
kết quả: {"TAO":3,"PENDING_LIMIT":5,"LỖI DriverAdapterError":2} · {"DriverAdapterError":2,"P2034":5}
lịch PENDING trong DB: 3   ← quota held, but 1–2 requests leaked HTTP 500!`, { sm: true, title: 'node scripts/thu-serializable.mjs (v1)', hl: [2, 3] })}`,
  },

  {
    t: 'SERIALIZABLE retry fixed — and the real trade-off',
    body: `
<div style="display:flex;flex-direction:column;gap:8px;zoom:0.93">
${runTs(`for (let lan = 1; ; lan++) {
  try {
    return await db.$transaction(async (tx) => {
      const n = await tx.booking.count({ where: { userId: u.id, status: 'PENDING', … } });
      if (n >= 3) return 'PENDING_LIMIT';
      await tx.booking.create({ data: { roomId: room.id, userId: u.id, … } }); return 'TAO';
    }, { isolationLevel: 'Serializable' });
  } catch (e) {
    const ma = e instanceof Prisma.PrismaClientKnownRequestError ? e.code : e.constructor.name;
    const tuanTu = ma === 'P2034' || e?.cause?.originalCode === '40001'; // query OR COMMIT
    if (tuanTu && lan < (Number(process.env.SO_LAN) || 5)) { thuLai++; continue; }
    return \`LỖI \${ma}\`;
  }
}`, `kết quả: {"TAO":3,"PENDING_LIMIT":7} · lượt thử lại: 10 · {"DriverAdapterError":3,"P2034":7}
kết quả: {"TAO":3,"PENDING_LIMIT":7} · lượt thử lại: 11 · {"DriverAdapterError":5,"P2034":6}
kết quả: {"TAO":3,"PENDING_LIMIT":7} · lượt thử lại: 7  · {"DriverAdapterError":3,"P2034":4}`, { hl: [10, 11], hlOut: [1, 2, 3], title: 'node scripts/thu-serializable.mjs (fixed · 3 runs)' })}
</div>
${box('Trade-off to explain', `Three runs: always <b>3 created, 0 errors</b> — at the cost of <b>7–11 retries</b> for 10 requests. ${c('pg_advisory_xact_lock')} gave the exact same result with <b>zero retries</b>.`, 'xanh')}`,
  },

  {
    t: 'Check yourself: what interviewers will ask',
    body: `
${steps([
  `<b>“Why didn’t a transaction alone fix the quota?”</b>`,
  `<b>“Advisory lock vs ${c('SELECT FOR UPDATE')}?”</b>`,
  `<b>“How do you store times and local rules?”</b>`,
  `<b>“Your test went red after a change — did you just update it?”</b>`,
])}
${box('Model answers', `<b>1)</b> At ${c('READ COMMITTED')}, two transactions still read the old count; nothing makes one wait — you need a lock, constraint, or ${c('SERIALIZABLE')} + retry.<br><b>2)</b> ${c('FOR UPDATE')} locks existing rows; “my set of pending bookings” has no row, so lock a key derived from ${c('userId')}.<br><b>3)</b> Instants as ${c('timestamptz')} (UTC); local rules (opening hours) as local values with an explicit zone — never compare local strings across zones.<br><b>4)</b> Explain the cause first: our 4 reds had 3 different causes, and only 1 was a deliberate contract change.`, 'xanh')}`,
  },

  {
    t: 'Key terms & summary',
    body: `
${bang(['Term', 'Meaning'], [
  ['Check-then-act race', 'Two requests check a condition before either acts, so both act.'],
  ['Advisory lock', 'A lock on an application-chosen number; the database does not know what it protects.'],
  [c('pg_advisory_xact_lock'), 'Advisory lock held until the transaction ends — no explicit unlock needed.'],
  ['POSIX time-zone string', `Format where ${c("'+07'")} means 7 hours <i>west</i> of UTC (opposite of ISO 8601).`],
], { co: 18, crit: true })}
<ul style="font-size:20px;gap:5px">
<li><b>Opening hours:</b> pure function on Vietnam minutes (+07:00) + DB CHECK; 5 DB-free edge tests</li>
<li><b>SQL time zones:</b> ${c("AT TIME ZONE '+07'")} is UTC−7 — use ${c("INTERVAL '+07:00'")} or ${c("'Asia/Ho_Chi_Minh'")}</li>
<li><b>Pending quota:</b> per-user ${c('pg_advisory_xact_lock(1, userId)')} → 3/10, 0× 5xx at N=200; <b>65/65</b> tests green &amp; mutation-proven</li>
</ul>
${box('Related lessons', 'Revisit <b>NestJS 6.5</b> (EXCLUDE) · <b>7.4</b> (CASL ownership) · <b>9.2</b> (cron &amp; TZ) · <b>Node.js 12.4</b> (Redis locks).', 'lam')}`,
  },
]);
