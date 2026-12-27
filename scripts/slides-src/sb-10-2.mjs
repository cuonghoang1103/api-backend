/**
 * sb-10-2 — Spring Boot · Chapter 10 · Lesson 10.2 "IDOR and broken object-level authorization" (slide EN, kiểu FU).
 * Nguồn: ngu-canh/bai-web.html (lab/c10/app — V0Booking, Quyen, XemTheoChu, IdorTest · Spring Boot 4.1.2 · Spring Security 7.1.2 · PostgreSQL 16.15).
 */
import { lamDeck, java, term, runJava, tbl, bang, two, cot, box, steps, cards, icards, iconSvg, vsd, c } from './_sb-chung.mjs';

export const deck = {
  key: 'sb-10-2',
  code: 'SB 10.2',
  title: 'IDOR & broken object-level authorization',
  sub: 'BOLA · BFLA · @PreAuthorize · owner-scoped queries · IdorTest',
};

/* Slide 3 — Gym locker everyday analogy: Authentication (door) vs Object Authorization (locker 18 vs 19). */
const gymLocker = () => `<svg viewBox="0 0 1110 265" width="1110" height="265" font-family="Arial">
  <defs><marker id="mGym" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#b85a2b"/></marker>
  <marker id="mRed" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#c0392b"/></marker></defs>
  <rect x="8" y="16" width="312" height="232" rx="14" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <text x="164" y="48" text-anchor="middle" font-size="21" font-weight="800" fill="#245077">Front desk (AuthN ✓)</text>
  <rect x="88" y="68" width="152" height="86" rx="10" fill="#fff" stroke="#336791" stroke-width="2"/>
  <circle cx="122" cy="102" r="14" fill="#eef4fa" stroke="#336791" stroke-width="2"/>
  <path d="M104,132 Q122,118 140,132" fill="none" stroke="#336791" stroke-width="2"/>
  <line x1="150" y1="96" x2="220" y2="96" stroke="#8aa8c4" stroke-width="4" stroke-linecap="round"/>
  <line x1="150" y1="112" x2="205" y2="112" stroke="#8aa8c4" stroke-width="4" stroke-linecap="round"/>
  <circle cx="228" cy="144" r="16" fill="#2f7d4f"/>
  <path d="M220,144 L226,150 L237,137" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>
  <text x="164" y="194" text-anchor="middle" font-size="18" font-weight="700" fill="#333">Member badge valid?</text>
  <text x="164" y="222" text-anchor="middle" font-size="17" font-weight="700" fill="#1f6b40">“Welcome in!” (logged in)</text>

  <line x1="326" y1="132" x2="394" y2="132" stroke="#b85a2b" stroke-width="3.5" marker-end="url(#mGym)"/>
  <text x="360" y="118" text-anchor="middle" font-size="16" font-weight="700" fill="#b85a2b">inside</text>

  <rect x="404" y="16" width="698" height="232" rx="14" fill="#fffaf5" stroke="#e08a1e" stroke-width="2.5"/>
  <text x="753" y="48" text-anchor="middle" font-size="19" font-weight="800" fill="#b85a2b">Locker room — identical locks, nobody checks WHOSE locker</text>

  <rect x="434" y="68" width="136" height="158" rx="10" fill="#f3f4f6" stroke="#9ca3af" stroke-width="2"/>
  <line x1="464" y1="84" x2="540" y2="84" stroke="#9ca3af" stroke-width="3" stroke-linecap="round"/>
  <line x1="464" y1="94" x2="540" y2="94" stroke="#9ca3af" stroke-width="3" stroke-linecap="round"/>
  <text x="502" y="142" text-anchor="middle" font-size="22" font-weight="800" fill="#666">#17</text>
  <text x="502" y="174" text-anchor="middle" font-size="16" fill="#777">closed</text>

  <rect x="594" y="68" width="140" height="158" rx="10" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="3"/>
  <line x1="626" y1="84" x2="702" y2="84" stroke="#2f7d4f" stroke-width="3" stroke-linecap="round"/>
  <line x1="626" y1="94" x2="702" y2="94" stroke="#2f7d4f" stroke-width="3" stroke-linecap="round"/>
  <text x="664" y="140" text-anchor="middle" font-size="23" font-weight="800" fill="#1f6b40">#18</text>
  <text x="664" y="172" text-anchor="middle" font-size="16" font-weight="700" fill="#1f6b40">Your key</text>
  <text x="664" y="198" text-anchor="middle" font-size="16" fill="#1f6b40">✓ allowed</text>

  <rect x="758" y="68" width="144" height="158" rx="10" fill="#fdf0ee" stroke="#c0392b" stroke-width="3"/>
  <line x1="792" y1="84" x2="868" y2="84" stroke="#c0392b" stroke-width="3" stroke-linecap="round"/>
  <line x1="792" y1="94" x2="868" y2="94" stroke="#c0392b" stroke-width="3" stroke-linecap="round"/>
  <text x="830" y="140" text-anchor="middle" font-size="23" font-weight="800" fill="#a52a1d">#19</text>
  <text x="830" y="172" text-anchor="middle" font-size="16" font-weight="700" fill="#a52a1d">Not yours!</text>
  <text x="830" y="198" text-anchor="middle" font-size="16" font-weight="800" fill="#c0392b">✗ still opens</text>

  <line x1="958" y1="146" x2="910" y2="146" stroke="#c0392b" stroke-width="3.5" marker-end="url(#mRed)"/>
  <text x="1022" y="114" text-anchor="middle" font-size="17" font-weight="800" fill="#c0392b">paper clip</text>
  <text x="1022" y="140" text-anchor="middle" font-size="16" fill="#555">(swap id</text>
  <text x="1022" y="164" text-anchor="middle" font-size="16" font-weight="700" fill="#c0392b">18 → 19)</text>
  <text x="1022" y="196" text-anchor="middle" font-size="16" fill="#a52a1d">nothing</text>
  <text x="1022" y="218" text-anchor="middle" font-size="16" fill="#a52a1d">stops you</text>
</svg>`;

/* Slide 4 — BOLA (wrong object) vs BFLA (wrong function). */
const bolaVsBfla = () => `<svg viewBox="0 0 1110 236" width="1110" height="236" font-family="Arial">
  <defs>
    <marker id="mBola" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#c0392b"/></marker>
    <marker id="mBfla" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#b85a2b"/></marker>
  </defs>
  <rect x="8" y="6" width="532" height="224" rx="14" fill="#fdf0ee" stroke="#c0392b" stroke-width="2.5"/>
  <text x="274" y="38" text-anchor="middle" font-size="22" font-weight="800" fill="#a52a1d">BOLA / IDOR (API1:2023)</text>
  <text x="274" y="64" text-anchor="middle" font-size="17" fill="#555">Wrong OBJECT — reading someone else’s row</text>
  <rect x="22" y="84" width="120" height="78" rx="10" fill="#fff" stroke="#336791" stroke-width="2"/>
  <text x="82" y="116" text-anchor="middle" font-size="19" font-weight="800" fill="#245077">Lan</text>
  <text x="82" y="144" text-anchor="middle" font-size="16" fill="#555" font-family="Menlo,monospace">SE180123</text>
  <line x1="148" y1="123" x2="356" y2="123" stroke="#c0392b" stroke-width="3" marker-end="url(#mBola)"/>
  <text x="252" y="110" text-anchor="middle" font-size="16" font-weight="700" fill="#c0392b" font-family="Menlo,monospace">GET /v0/bookings/18</text>
  <text x="252" y="148" text-anchor="middle" font-size="16" font-weight="800" fill="#c0392b">HTTP 200!</text>
  <rect x="366" y="84" width="160" height="78" rx="10" fill="#fff" stroke="#c0392b" stroke-width="2"/>
  <text x="446" y="116" text-anchor="middle" font-size="18" font-weight="800" fill="#a52a1d">Booking #18</text>
  <text x="446" y="144" text-anchor="middle" font-size="16" fill="#555">Owner: An</text>
  <text x="274" y="206" text-anchor="middle" font-size="17" font-weight="700" fill="#a52a1d">Valid JWT ✓  ·  Object ownership check ✗</text>

  <rect x="570" y="6" width="532" height="224" rx="14" fill="#fff7ef" stroke="#e08a1e" stroke-width="2.5"/>
  <text x="836" y="38" text-anchor="middle" font-size="22" font-weight="800" fill="#b85a2b">BFLA (API5:2023)</text>
  <text x="836" y="64" text-anchor="middle" font-size="17" fill="#555">Wrong FUNCTION — calling an admin action</text>
  <rect x="584" y="84" width="116" height="78" rx="10" fill="#fff" stroke="#336791" stroke-width="2"/>
  <text x="642" y="116" text-anchor="middle" font-size="19" font-weight="800" fill="#245077">Lan</text>
  <text x="642" y="144" text-anchor="middle" font-size="16" fill="#555" font-family="Menlo,monospace">STUDENT</text>
  <line x1="706" y1="123" x2="918" y2="123" stroke="#b85a2b" stroke-width="3" marker-end="url(#mBfla)"/>
  <text x="812" y="110" text-anchor="middle" font-size="16" font-weight="700" fill="#b85a2b" font-family="Menlo,monospace">PATCH /v0/…/approve</text>
  <text x="812" y="148" text-anchor="middle" font-size="16" font-weight="800" fill="#c0392b">HTTP 200!</text>
  <rect x="928" y="84" width="160" height="78" rx="10" fill="#fff" stroke="#e08a1e" stroke-width="2"/>
  <text x="1008" y="116" text-anchor="middle" font-size="18" font-weight="800" fill="#b85a2b" font-family="Menlo,monospace">duyet(id)</text>
  <text x="1008" y="144" text-anchor="middle" font-size="16" fill="#555">ADMIN only</text>
  <text x="836" y="206" text-anchor="middle" font-size="17" font-weight="700" fill="#b85a2b">Valid JWT ✓  ·  Role / function check ✗</text>
</svg>`;

/* Slide 7 — Sequential ID enumeration bar (1..30 = 200, 31..40 = 404 in 454 ms). */
const enumBar = () => `<svg viewBox="0 0 1110 120" width="1110" height="120" font-family="Arial">
  <text x="10" y="22" font-size="18" font-weight="700" fill="#404040">Looping /v0/bookings/1..40 with Lan’s token finished in 454 ms:</text>
  <rect x="10" y="34" width="780" height="46" rx="8" fill="#fdf0ee" stroke="#c0392b" stroke-width="2.5"/>
  <text x="400" y="64" text-anchor="middle" font-size="18" font-weight="800" fill="#a52a1d">ids 1 .. 30  →  30 × HTTP 200  (25 students + all phones)</text>
  <rect x="804" y="34" width="296" height="46" rx="8" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <text x="952" y="64" text-anchor="middle" font-size="18" font-weight="800" fill="#245077">ids 31 .. 40 → 10 × 404</text>
  <text x="555" y="110" text-anchor="middle" font-size="17" font-weight="700" fill="#555">The 404s reveal the exact boundary (30 rows) — sequential IDs make the whole table enumerable.</text>
</svg>`;

/* Slide 9 — @PreAuthorize request flow with early 403 branch. */
const preAuthFlow = () => `<svg viewBox="0 0 1110 155" width="1110" height="155" font-family="Arial">
  <defs>
    <marker id="mOk" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#b85a2b"/></marker>
    <marker id="mNo" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#c0392b"/></marker>
  </defs>
  <rect x="6" y="14" width="198" height="70" rx="11" fill="#fff7ef" stroke="#e08a1e" stroke-width="2.5"/>
  <text x="105" y="42" text-anchor="middle" font-size="18" font-weight="800" fill="#b85a2b">HTTP Request</text>
  <text x="105" y="68" text-anchor="middle" font-size="16" fill="#555" font-family="Menlo,monospace">GET /bookings/18</text>
  <line x1="206" y1="49" x2="246" y2="49" stroke="#b85a2b" stroke-width="3" marker-end="url(#mOk)"/>

  <rect x="252" y="14" width="212" height="70" rx="11" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <text x="358" y="42" text-anchor="middle" font-size="18" font-weight="800" fill="#245077">JWT Filter</text>
  <text x="358" y="68" text-anchor="middle" font-size="16" fill="#555">AuthN: Lan ✓</text>
  <line x1="466" y1="49" x2="506" y2="49" stroke="#b85a2b" stroke-width="3" marker-end="url(#mOk)"/>

  <rect x="512" y="14" width="268" height="70" rx="11" fill="#fff3c4" stroke="#b85a2b" stroke-width="2.5"/>
  <text x="646" y="42" text-anchor="middle" font-size="18" font-weight="800" fill="#9a4a12">@PreAuthorize</text>
  <text x="646" y="68" text-anchor="middle" font-size="16" fill="#555" font-family="Menlo,monospace">@quyen.chuHoacAdmin</text>
  <line x1="782" y1="49" x2="834" y2="49" stroke="#b85a2b" stroke-width="3" marker-end="url(#mOk)"/>
  <text x="808" y="38" text-anchor="middle" font-size="16" font-weight="800" fill="#1f6b40">true</text>

  <rect x="840" y="14" width="264" height="70" rx="11" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="972" y="42" text-anchor="middle" font-size="18" font-weight="800" fill="#1f6b40">Controller → DB</text>
  <text x="972" y="68" text-anchor="middle" font-size="16" fill="#555">HTTP 200 (owner/admin)</text>

  <path d="M646,84 L646,126 L682,126" fill="none" stroke="#c0392b" stroke-width="3" marker-end="url(#mNo)"/>
  <text x="634" y="122" text-anchor="end" font-size="16" font-weight="800" fill="#c0392b">false</text>
  <rect x="688" y="104" width="416" height="44" rx="10" fill="#fdf0ee" stroke="#c0392b" stroke-width="2.5"/>
  <text x="896" y="132" text-anchor="middle" font-size="17" font-weight="800" fill="#a52a1d">HTTP 403 Forbidden (both id 18 &amp; id 999)</text>
</svg>`;

/* Slide 11 — 403 vs 404 consistency (existence oracle). */
const oracleSvg = () => `<svg viewBox="0 0 1110 154" width="1110" height="154" font-family="Arial">
  <defs>
    <marker id="mOr1" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#c0392b"/></marker>
    <marker id="mOr2" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#2f7d4f"/></marker>
  </defs>
  <rect x="6" y="4" width="538" height="146" rx="12" fill="#fdf0ee" stroke="#c0392b" stroke-width="2.5"/>
  <text x="275" y="32" text-anchor="middle" font-size="19" font-weight="800" fill="#a52a1d">✗ Inconsistent — existence oracle</text>
  <text x="28" y="66" font-size="16" fill="#333" font-family="Menlo,monospace">id 18 (An’s row)</text>
  <line x1="205" y1="60" x2="352" y2="60" stroke="#c0392b" stroke-width="2.5" marker-end="url(#mOr1)"/>
  <rect x="362" y="44" width="156" height="30" rx="7" fill="#fff" stroke="#c0392b" stroke-width="2"/>
  <text x="440" y="65" text-anchor="middle" font-size="16" font-weight="800" fill="#c0392b">HTTP 403</text>
  <text x="28" y="104" font-size="16" fill="#333" font-family="Menlo,monospace">id 999 (missing)</text>
  <line x1="205" y1="98" x2="352" y2="98" stroke="#c0392b" stroke-width="2.5" marker-end="url(#mOr1)"/>
  <rect x="362" y="82" width="156" height="30" rx="7" fill="#fff" stroke="#336791" stroke-width="2"/>
  <text x="440" y="103" text-anchor="middle" font-size="16" font-weight="800" fill="#245077">HTTP 404</text>
  <text x="275" y="138" text-anchor="middle" font-size="16" font-weight="700" fill="#a52a1d">Attacker learns id 18 exists in the DB!</text>

  <rect x="566" y="4" width="538" height="146" rx="12" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="835" y="32" text-anchor="middle" font-size="19" font-weight="800" fill="#1f6b40">✓ Consistent — hides the ID space</text>
  <text x="588" y="66" font-size="16" fill="#333">Fix 1 (id 18 &amp; id 999)</text>
  <line x1="812" y1="60" x2="914" y2="60" stroke="#2f7d4f" stroke-width="2.5" marker-end="url(#mOr2)"/>
  <rect x="924" y="44" width="156" height="30" rx="7" fill="#fff" stroke="#2f7d4f" stroke-width="2"/>
  <text x="1002" y="65" text-anchor="middle" font-size="16" font-weight="800" fill="#1f6b40">both 403</text>
  <text x="588" y="104" font-size="16" fill="#333">Fix 2 / GitHub (18 &amp; 999)</text>
  <line x1="812" y1="98" x2="914" y2="98" stroke="#2f7d4f" stroke-width="2.5" marker-end="url(#mOr2)"/>
  <rect x="924" y="82" width="156" height="30" rx="7" fill="#fff" stroke="#2f7d4f" stroke-width="2"/>
  <text x="1002" y="103" text-anchor="middle" font-size="16" font-weight="800" fill="#1f6b40">both 404</text>
  <text x="835" y="138" text-anchor="middle" font-size="16" font-weight="700" fill="#1f6b40">Same answer for “not yours” and “not found”.</text>
</svg>`;

/* Slide 12 — Why UUIDs alone fail (4 leak vectors). */
const uuidLeaks = () => `<svg viewBox="0 0 1110 214" width="1110" height="214" font-family="Arial">
  <defs>
    <marker id="mU1" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#e08a1e"/></marker>
    <marker id="mU2" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#c0392b"/></marker>
  </defs>
  <rect x="8" y="54" width="232" height="106" rx="14" fill="#eef4fa" stroke="#336791" stroke-width="3"/>
  <text x="124" y="98" text-anchor="middle" font-size="24" font-weight="800" fill="#245077">UUID v4</text>
  <text x="124" y="130" text-anchor="middle" font-size="16" fill="#555">stops blind 1, 2, 3…</text>

  <line x1="242" y1="88" x2="294" y2="29" stroke="#e08a1e" stroke-width="2.5" marker-end="url(#mU1)"/>
  <line x1="242" y1="100" x2="294" y2="81" stroke="#e08a1e" stroke-width="2.5" marker-end="url(#mU1)"/>
  <line x1="242" y1="114" x2="294" y2="133" stroke="#e08a1e" stroke-width="2.5" marker-end="url(#mU1)"/>
  <line x1="242" y1="126" x2="294" y2="185" stroke="#e08a1e" stroke-width="2.5" marker-end="url(#mU1)"/>

  <rect x="300" y="8" width="386" height="42" rx="9" fill="#fff7ef" stroke="#e08a1e" stroke-width="2"/>
  <text x="493" y="35" text-anchor="middle" font-size="17" font-weight="700" fill="#b85a2b">Shared URLs &amp; chat links</text>
  <rect x="300" y="60" width="386" height="42" rx="9" fill="#fff7ef" stroke="#e08a1e" stroke-width="2"/>
  <text x="493" y="87" text-anchor="middle" font-size="17" font-weight="700" fill="#b85a2b">Browser history &amp; Referer headers</text>
  <rect x="300" y="112" width="386" height="42" rx="9" fill="#fff7ef" stroke="#e08a1e" stroke-width="2"/>
  <text x="493" y="139" text-anchor="middle" font-size="17" font-weight="700" fill="#b85a2b">Server, proxy &amp; support logs</text>
  <rect x="300" y="164" width="386" height="42" rx="9" fill="#fff7ef" stroke="#e08a1e" stroke-width="2"/>
  <text x="493" y="191" text-anchor="middle" font-size="17" font-weight="700" fill="#b85a2b">Other API responses (10.1 studentId)</text>

  <line x1="688" y1="29" x2="750" y2="86" stroke="#c0392b" stroke-width="2.5" marker-end="url(#mU2)"/>
  <line x1="688" y1="81" x2="750" y2="100" stroke="#c0392b" stroke-width="2.5" marker-end="url(#mU2)"/>
  <line x1="688" y1="133" x2="750" y2="114" stroke="#c0392b" stroke-width="2.5" marker-end="url(#mU2)"/>
  <line x1="688" y1="185" x2="750" y2="128" stroke="#c0392b" stroke-width="2.5" marker-end="url(#mU2)"/>

  <rect x="756" y="42" width="346" height="130" rx="14" fill="#fdf0ee" stroke="#c0392b" stroke-width="3"/>
  <text x="929" y="82" text-anchor="middle" font-size="20" font-weight="800" fill="#a52a1d">1 valid ID leaks →</text>
  <text x="929" y="114" text-anchor="middle" font-size="17" fill="#555">Without an AuthZ check,</text>
  <text x="929" y="142" text-anchor="middle" font-size="18" font-weight="800" fill="#c0392b">the record is still exposed</text>
</svg>`;

/* Slide 13 — IdorTest auto-discovery pipeline (all text >= 16px). */
const idorTestFlow = () => {
  const items = [
    ['1. Ask Spring MVC', 'HandlerMapping routes', '#336791'],
    ['2. Filter &amp; sort', 'GET routes with {id}', '#e08a1e'],
    ['3. Call as Lan', 'jwt("SE180123") + An’s id', '#b85a2b'],
    ['4. Assert status', 'must be 403 or 404', '#2f7d4f'],
  ];
  const bw = 246, gap = 42;
  let s = `<svg viewBox="0 0 1110 104" width="1110" height="104" font-family="Arial">` +
    `<defs><marker id="mIt" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#b85a2b"/></marker></defs>`;
  items.forEach(([t, sub, m], i) => {
    const x = i * (bw + gap);
    s += `<rect x="${x + 2}" y="10" width="${bw - 4}" height="84" rx="12" fill="${m}" fill-opacity=".09" stroke="${m}" stroke-width="2.5"/>`;
    s += `<text x="${x + bw / 2}" y="44" text-anchor="middle" font-size="19" font-weight="800" fill="${m}">${t}</text>`;
    s += `<text x="${x + bw / 2}" y="72" text-anchor="middle" font-size="16" fill="#555">${sub}</text>`;
    if (i < 3) s += `<line x1="${x + bw + 2}" y1="52" x2="${x + bw + gap - 4}" y2="52" stroke="#b85a2b" stroke-width="3" marker-end="url(#mIt)"/>`;
  });
  return s + '</svg>';
};

/* Slide 15 — Optus 2022 breach anatomy (4 stages, all text >= 16px). */
const optusSvg = () => {
  const items = [
    ['Sept 2022 · Optus', 'Australian telco', 'disclosed 22/9/2022', '#336791'],
    ['1 missed API route', 'access-control fix missed', 'an internet-facing route', '#e08a1e'],
    ['Sequential ID loop', 'walked customer IDs', 'same loop as LabFlow', '#b85a2b'],
    ['~9.8M customers', 'names, DOBs, phones,', 'passports &amp; licences', '#c0392b'],
  ];
  const bw = 246, gap = 42;
  let s = `<svg viewBox="0 0 1110 142" width="1110" height="142" font-family="Arial">` +
    `<defs><marker id="mOp" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#b85a2b"/></marker></defs>`;
  items.forEach(([t, l1, l2, m], i) => {
    const x = i * (bw + gap);
    s += `<rect x="${x + 2}" y="10" width="${bw - 4}" height="122" rx="12" fill="${m}" fill-opacity=".09" stroke="${m}" stroke-width="2.5"/>`;
    s += `<text x="${x + bw / 2}" y="44" text-anchor="middle" font-size="19" font-weight="800" fill="${m}">${t}</text>`;
    s += `<text x="${x + bw / 2}" y="78" text-anchor="middle" font-size="16" fill="#404040">${l1}</text>`;
    s += `<text x="${x + bw / 2}" y="104" text-anchor="middle" font-size="16" fill="#555">${l2}</text>`;
    if (i < 3) s += `<line x1="${x + bw + 2}" y1="71" x2="${x + bw + gap - 4}" y2="71" stroke="#b85a2b" stroke-width="3" marker-end="url(#mOp)"/>`;
  });
  return s + '</svg>';
};

/* Reusable thin-stroke icons for icards. */
const icoKey = iconSvg('<circle cx="8" cy="15" r="4"/><path d="M11 12l9-9M17 6l3 3M14 9l3 3"/>', '#b85a2b', 38);
const icoLeak = iconSvg('<path d="M12 2L3 7v6c0 5 3.8 8.5 9 9 5.2-.5 9-4 9-9V7l-9-5z"/><path d="M12 8v4M12 16h.01"/>', '#c0392b', 38);
const icoUi = iconSvg('<rect x="3" y="4" width="18" height="14" rx="2"/><path d="M3 9h18M8 20h8"/>', '#c0392b', 38);
const icoBounty = iconSvg('<circle cx="12" cy="12" r="9"/><path d="M12 7v10M9 9.5c0-1 1.3-1.5 3-1.5s3 .7 3 2-1.3 2-3 2-3 .7-3 2 1.3 2 3 2 3-.6 3-1.5"/>', '#e08a1e', 38);
const icoReview = iconSvg('<path d="M9 11l3 3L22 4"/><path d="M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11"/>', '#2f7d4f', 38);

export const slides = lamDeck({ chuong: "Chapter 10 — The hacker's view", bai: '10.2' }, [
  { cover: true, t: 'IDOR &amp; broken object-level<br>authorization', sub: 'BOLA · BFLA · @PreAuthorize · owner-scoped queries ·<br>and a test that discovers unprotected routes by itself.' },

  { t: 'What you will get from this lesson', to: true, giua: true, body: `
<ul>
<li>Tell <b>authentication</b> from <b>object authorization</b> (BOLA vs BFLA)</li>
<li>Watch one loop scrape <b>30 bookings of 25 students in 454 ms</b></li>
<li>Compare two fixes: ${c('@PreAuthorize')} bean vs <b>owner-scoped SQL</b></li>
<li>See why <b>UUIDs alone fail</b> and <b>403 vs 404</b> must stay consistent</li>
<li>Write ${c('IdorTest')} to scan new routes — and dissect <b>Optus 2022</b></li>
</ul>
${box('Real runs in LabFlow', 'Every command and Maven test output ran on <b>lab/c10/app</b> (Spring Boot 4.1.2 · Spring Security 7.1.2 · PostgreSQL 16.15).', 'lam')}` },

  { t: 'Everyday example first: the gym locker', body: `
${gymLocker()}
${two(
  box('Authentication ≠ Authorization', 'Being a gym member (valid JWT) only lets you through the door. It does <b>not</b> prove locker 19 belongs to you.', 'lam'),
  box('IDOR / BOLA — OWASP API1', '<b>Insecure Direct Object Reference</b> (OWASP calls it <b>Broken Object Level Authorization</b>) — #1 on the API Top 10 since 2019.', 'do2')
)}` },

  { t: 'BOLA vs BFLA — wrong object vs wrong function', body: `
${bolaVsBfla()}
${bang(['Criterion', 'BOLA / IDOR (API1:2023)', 'BFLA (API5:2023)'], [
  ['Question missed', 'Does this <b>object</b> belong to the caller?', 'Is this <b>function</b> allowed for this role?'],
  ['LabFlow attack', `Lan calls ${c('GET /v0/bookings/18')} (An’s row)`, `Lan calls ${c('PATCH /v0/bookings/18/approve')}`],
  ['Primary fix', 'Ownership check (bean or scoped SQL)', `Role rule: ${c("@PreAuthorize(\"hasRole('ADMIN')\")")}`],
], { crit: true, co: 19 })}` },

  { t: 'The vulnerable code in LabFlow', body: `
${java(`@GetMapping("/bookings/{id}")
BookingFull xem(@PathVariable long id) {
    return db.sql(FULL + "where b.id = ?").param(id)
        .query(BookingFull.class).optional()
        .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND));
}

@PatchMapping("/bookings/{id}/approve")
@Transactional
BookingFull duyet(@PathVariable long id) {
    db.sql("update bookings set status = 'APPROVED', version = version + 1 where id = ?")
        .param(id).update();
    return xem(id);
}`, { sm: true, hl: [3, 11] })}
${two(
  box('Passes the naive test', `Both routes sit behind ${c('anyRequest().authenticated()')}: anonymous still gets <b>401</b>, so “no token ⇒ 401” stays green.`, 'do2'),
  box('What is missing', 'Neither route asks <b>whose</b> booking this is (returns email &amp; phone!) or <b>which role</b> may approve it.', '')
)}` },

  { t: 'Experiment (1/2): changing 25 to 18', body: `
${term(`$ curl -X GET /v0/bookings/25 -H "Authorization: Bearer $LAN"
{"id":25,"labCode":"NET-02","studentCode":"SE180123","email":"lan@fpt.edu.vn",
 "phone":"0901234567","startAt":"2030-03-03T08:00:00",…,"status":"PENDING"}
HTTP 200

$ curl -X GET /v0/bookings/18 -H "Authorization: Bearer $LAN"
{"id":18,"labCode":"IOT-01","studentCode":"SE180124","email":"an@fpt.edu.vn",
 "phone":"0912345678","startAt":"2030-03-03T01:00:00",…,"status":"PENDING"}
HTTP 200`, { sm: true, hl: [6, 7, 8] })}
${icards([
  [icoKey, 'Nothing clever in the request', 'Lan owns booking <b>25</b>. Swapping <b>25 → 18</b> with her own valid JWT returns An’s booking with HTTP 200.'],
  [icoLeak, 'Personal data exposed', 'The JSON leaks An’s <b>studentCode</b>, <b>email</b>, and <b>phone number</b> — ready to scrape at scale.'],
], 2, { fs: 20 })}
${box('Why it matters', 'No SQL injection or exploit tool was needed — any logged-in student can read another student’s private contact info by changing one integer.', 'do2')}` },

  { t: 'Experiment (2/2): scraping 30 bookings in 454 ms', body: `
${enumBar()}
${two(
  cot(
    term(`$ for i in $(seq 1 40); do curl -s -o /tmp/b$i.json \\
    -w "%{http_code}\\n" -H "Authorization: Bearer $LAN" \\
    localhost:8080/v0/bookings/$i; done | sort | uniq -c
     30 200
     10 404
$ cat /tmp/b*.json | jq -r .studentCode | sort -u | wc -l
25
an@fpt.edu.vn  0912345678
binh@fpt.edu.vn  0923456789
chi@fpt.edu.vn  0934567890   …`, { sm: true, hl: [4, 5, 7], title: 'Step 2 · ID enumeration (454 ms)' }),
    box('Scale warning', 'One shell loop leaked <b>25 students</b> in <b>454 ms</b>. Real attackers run thousands of requests in parallel.', '')
  ),
  cot(
    term(`$ curl -X PATCH /v0/bookings/18/approve \\
  -H "Authorization: Bearer $LAN"
{"id":18,"labCode":"IOT-01",
 "studentCode":"SE180124",
 "email":"an@fpt.edu.vn",
 "phone":"0912345678",…
 "status":"APPROVED"}
HTTP 200`, { sm: true, hl: [7, 8], title: 'Step 3 · BFLA (student approves)' }),
    box('BFLA in one call', 'Lan approved An’s booking — an <b>ADMIN</b> action behind “logged in” only.', 'do2')
  ),
  'r64'
)}` },

  { t: 'Fix 1: declarative check with @PreAuthorize', body: `
${java(`@Component("quyen")
class Quyen {
    private final JdbcClient db;
    Quyen(JdbcClient db) { this.db = db; }
    static boolean laAdmin(Authentication a) {
        return a.getAuthorities().stream().anyMatch(g -> g.getAuthority().equals("ROLE_ADMIN"));
    }
    public boolean chuHoacAdmin(long bookingId, Authentication a) {
        if (laAdmin(a)) return true;
        return db.sql("select s.student_code from bookings b " +
            "join students s on s.id = b.student_id where b.id = ?")
            .param(bookingId).query(String.class).optional().map(a.getName()::equals).orElse(false);
    }
}`, { sm: true, hl: [8, 9, 10, 11, 12] })}
${two(
  box('On view & cancel (closes IDOR)', `${c('@PreAuthorize("@quyen.chuHoacAdmin(#id, authentication)")')}<br><span style="font-size:18px;color:#555">Also ${c('chinhMinhHoacAdmin(studentCode, a)')} for student-scoped endpoints.</span>`, 'xanh'),
  box('On approve (closes BFLA)', `${c("@PreAuthorize(\"hasRole('ADMIN')\")")}<br><span style="font-size:18px;color:#555">Students are blocked before the method runs.</span>`, 'lam'),
  'r64'
)}` },

  { t: 'Fix 1 in action: real output & trade-off', body: `
${preAuthFlow()}
${two(
  term(`$ curl -X GET /bookings/18 -H "Authorization: Bearer $LAN"
HTTP 403
$ curl -X GET /bookings/999 -H "Authorization: Bearer $LAN"
HTTP 403
$ curl -X GET /bookings/18 -H "Authorization: Bearer $AN"
{"id":18,"labCode":"IOT-01","studentCode":"SE180124",…,
 "status":"APPROVED","version":1}
HTTP 200
$ curl -X PATCH /bookings/18/approve \\
  -H "Authorization: Bearer $LAN" -d '{"version":1}'
HTTP 403`, { sm: true, hl: [2, 4, 8, 11], title: 'Fix 1 · @PreAuthorize verified' }),
  cot(
    box('ID space can no longer be probed', 'Lan gets <b>403</b> for An’s booking (18) <i>and</i> for missing id 999 — identical answers. An still sees her own (200); Lan’s approve gets <b>403</b>.', 'xanh'),
    box('Trade-off to remember', 'Costs <b>+1 small DB query</b> per request, and the rule lives on the controller — <b>every new endpoint must remember</b> it.', '')
  ),
  'r64'
)}` },

  { t: 'Fix 2: put the owner inside the SQL query', body: `
${runJava(`@GetMapping("/v2/bookings/{id}")
V0Booking.BookingFull xem(@PathVariable long id, Authentication a) {
    return db.sql(V0Booking.FULL + "where b.id = :id and (s.student_code = :me or :admin)")
        .param("id", id).param("me", a.getName()).param("admin", Quyen.laAdmin(a))
        .query(V0Booking.BookingFull.class).optional()
        .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND));
}`, `$ curl -X GET /v2/bookings/18 -H "Authorization: Bearer $LAN"
{"instance":"/v2/bookings/18","status":404,"title":"Not Found"}
HTTP 404
$ curl -X GET /v2/bookings/999 -H "Authorization: Bearer $LAN"
HTTP 404
$ curl -X GET /v2/bookings/18 -H "Authorization: Bearer $AN"
{"id":18,"labCode":"IOT-01","studentCode":"SE180124","email":"an@fpt.edu.vn",…,"status":"APPROVED"}
HTTP 200`, { sm: true, hl: [3, 4], hlOut: [3, 5, 8], title: 'Fix 2 · /v2 owner-scoped query' })}
${box('Also protects lists and searches', `“Not yours” is literally 404 (same as id 999). Works for list queries (${c('where s.student_code = :me')}), where ${c('@PreAuthorize')} on an id cannot help.`, 'xanh')}` },

  { t: 'Comparing Fix 1 vs Fix 2 — and 403 vs 404', body: `
${bang(['Criterion', 'Fix 1 · @PreAuthorize + Quyen', 'Fix 2 · Owner-scoped SQL (/v2)'], [
  ['DB round-trips', '2 queries (check + fetch)', '1 query (ownership in WHERE)'],
  ['Single object /{id}', 'Yes — declarative on handler', 'Yes — impossible to leak row'],
  ['Lists &amp; searches', 'Does not help without an id', '<b>Yes</b> — filters every row by caller'],
  ['Status for others / 999', 'Both return <b>403</b>', 'Both return <b>404</b> (like GitHub private repos)'],
  ['Easy to forget?', 'Must annotate every new route', 'Must scope every new query'],
], { crit: true, co: 19 })}
${oracleSvg()}` },

  { t: 'Trap: “Just use UUIDs”', body: `
${uuidLeaks()}
${vsd(
  `<p style="font-size:20px;margin:0"><b>UUID as the fix</b></p><p style="font-size:19px;margin:6px 0 0">“Nobody can guess a UUID v4, so skip the ownership check.”<br>One leaked link, log line, or API response exposes the record forever.</p>`,
  `<p style="font-size:20px;margin:0"><b>UUID as Layer 2 (defense in depth)</b></p><p style="font-size:19px;margin:6px 0 0">Enforce ownership check <b>first</b>; add random public IDs to make blind scraping useless.</p>`,
  '✗ Wrong mindset',
  '✓ Right mindset'
)}` },

  { t: 'Automated defense: a test that discovers routes', body: `
${idorTestFlow()}
${java(`static RequestPostProcessor sv(String code) { return jwt().jwt(j -> j.subject(code))
    .authorities(new SimpleGrantedAuthority("ROLE_STUDENT")); }
@TestFactory Stream<DynamicTest> moiTuyenGetCoId() {
    long cuaAn = luotDauCua("SE180124");
    return hm.getHandlerMethods().keySet().stream()
        .filter(i -> i.getMethodsCondition().getMethods().contains(RequestMethod.GET))
        .flatMap(i -> i.getPatternValues().stream()).filter(p -> p.contains("{id}")).sorted()
        .map(p -> DynamicTest.dynamicTest("GET " + p, () -> {
            int s = mvc.perform(get(p, cuaAn).with(sv("SE180123")))
                .andReturn().getResponse().getStatus();
            assertTrue(s == 403 || s == 404, "Lan đọc được … qua " + p + " (HTTP " + s + ")");
        }));
}`, { sm: true, hl: [1, 5, 6, 7, 11] })}
<p style="font-size:18px;margin:0;color:#555">Uses ${c('@SpringBootTest')}, ${c('@AutoConfigureMockMvc')}, ${c('RequestMappingHandlerMapping')}, and ${c('jwt()')} from ${c('spring-security-test')} (no real login needed).</p>` },

  { t: 'IdorTest catches /v0/bookings/{id} automatically', body: `
${term(`$ ./mvnw test -Dtest=IdorTest
[INFO] Running labflow.IdorTest
[ERROR] Tests run: 4, Failures: 1, Errors: 0, Skipped: 0, Time elapsed: 6.201 s <<< FAILURE!
[ERROR] labflow.IdorTest.moiTuyenGetCoId()[2] -- Time elapsed: 0.024 s <<< FAILURE!
org.opentest4j.AssertionFailedError: Lan đọc được lượt đặt 18 của An qua /v0/bookings/{id}
  (HTTP 200) ==> expected: <true> but was: <false>
[INFO] BUILD FAILURE`, { sm: true, hl: [3, 4, 5], title: 'Maven · IdorTest (real PostgreSQL + Flyway)' })}
${tbl(['Index', 'Discovered GET route (sorted)', 'Lan calling with An’s id 18', 'Result'], [
  ['[1]', '/bookings/{id}', 'HTTP 403', 'PASS (@PreAuthorize)'],
  ['[2]', '/v0/bookings/{id}', 'HTTP 200 (leaked!)', 'FAIL — caught automatically'],
  ['[3]', '/v2/bookings/{id}', 'HTTP 404', 'PASS (owner-scoped SQL)'],
], { hl: [1] })}
${box('No stale hand-written lists', `When a teammate adds ${c('GET /bookings/{id}/invoice')} next month without a check, this test turns red on their PR. Chapter 11 moves it to Testcontainers.`, 'xanh')}` },

  { t: 'Hacker corner — Optus 2022', body: `
${optusSvg()}
${box('What you do — 5 layers of defense', steps([
  '<b>Ownership or role check on every object endpoint</b> — annotation or owner-scoped SQL.',
  '<b>Same response for “not yours” and “not found”</b> — both 403 or both 404.',
  '<b>Random public IDs (UUID)</b> as an extra layer against blind scraping.',
  '<b>Automated route-discovery test</b> over all routes with IDs in CI.',
  '<b>Rate limits and alerts</b> on many 403/404 bursts from one user (Lesson 10.5).',
]), 'xanh')}` },

  { t: 'Compared with Node.js — and at work', body: `
${bang(['Aspect', 'Spring Boot (LabFlow)', 'Node.js / Express + Prisma'], [
  ['Method-level check', `${c('@PreAuthorize')} + bean on handler`, 'No built-in method security — manual check or middleware per route'],
  ['Owner-scoped query', `${c('where b.id = :id and (s.student_code = :me …)')}`, `${c('findFirst({ where: { id, student: { code: req.user.sub } } })')}`],
  ['Route-discovery test', `Clean via ${c('RequestMappingHandlerMapping')}`, 'Harder (routes live inside Express router stack)'],
], { crit: true, co: 18 })}
${icards([
  [icoUi, 'Classic SWP391 bug', `${c('GET /api/orders/{id}')} checks login only because the UI “only shows your orders”. <b>Frontend is not a security boundary.</b>`],
  [icoBounty, 'Bug bounty top earner', 'Programs pay more for IDOR than almost any other API bug — common and leaks real customer data.'],
  [icoReview, '3 code-review questions', 'For every new route ask: <b>who</b> may call it, <b>which object</b> it touches, and <b>which line</b> ties them together.'],
], 3, { fs: 18 })}` },

  { t: 'Practice: trace the attack and the test', body: `
<ol style="font-size:21px;gap:5px">
<li><b>Predict Lan’s HTTP status</b> for all seven requests below before checking the answer box.</li>
<li>From the loop output (${c('30 200')}, ${c('10 404')}), explain how an attacker knows the table holds <b>exactly 30 bookings</b>.</li>
<li>${c('IdorTest')} found three GET routes with ${c('{id}')}. Name them in <b>sorted order</b> and say which index failed and why.</li>
</ol>
<table class="t" style="font-size:16px">
<tr><th>GET<br>/v0/bookings/18</th><th>GET<br>/bookings/18</th><th>GET<br>/bookings/999</th><th>GET<br>/v2/bookings/18</th><th>GET<br>/v2/bookings/999</th><th>PATCH<br>/v0/…/approve</th><th>PATCH<br>/…/approve</th></tr>
<tr><td style="text-align:center;font-weight:700;color:#b85a2b">?</td><td style="text-align:center;font-weight:700;color:#b85a2b">?</td><td style="text-align:center;font-weight:700;color:#b85a2b">?</td><td style="text-align:center;font-weight:700;color:#b85a2b">?</td><td style="text-align:center;font-weight:700;color:#b85a2b">?</td><td style="text-align:center;font-weight:700;color:#b85a2b">?</td><td style="text-align:center;font-weight:700;color:#b85a2b">?</td></tr>
</table>
${box('Answers', '<b>1)</b> <b>200, 403, 403, 404, 404, 200, 403</b> (experiment steps 1, 3, 4, 5).<br><b>2)</b> IDs 1–30 returned 200 while 31–40 returned 404, revealing the exact existing range.<br><b>3)</b> Sorted: [1] ' + c('/bookings/{id}') + ' (403, pass), [2] ' + c('/v0/bookings/{id}') + ' (200, <b>fail</b> — no ownership check), [3] ' + c('/v2/bookings/{id}') + ' (404, pass).', 'xanh')}` },

  { t: 'Check yourself & interview questions', to: true, giua: true, body: `
<ol>
<li>How does <b>BOLA (IDOR)</b> differ from <b>BFLA</b>? Give one LabFlow example each.</li>
<li>Where should ownership checks live in Spring (single object vs list)?</li>
<li>Should an API return <b>403</b> or <b>404</b> for another user’s object — and why?</li>
<li>Do <b>UUIDs</b> fix IDOR? Explain when they help and when they fail.</li>
</ol>
${box('Answers', '<div style="display:flex;flex-direction:column;gap:8px">' +
  '<div><b>1)</b> BOLA = wrong object (Lan reads An’s booking); BFLA = wrong function (student approves).</div>' +
  '<div><b>2)</b> ' + c('@PreAuthorize') + ' + bean or owner-scoped SQL — <b>always scoped SQL for lists</b>; never UI only.</div>' +
  '<div><b>3)</b> Either (404 hides existence), <b>if consistent</b> — never 403 for existing &amp; 404 for missing.</div>' +
  '<div><b>4)</b> No — UUIDs only stop blind loops; any leaked ID still works without an AuthZ check.</div>' +
  '</div>', 'xanh')}` },

  { t: 'Summary & key terms', body: `
<ul style="font-size:22px">
<li><b>Logged in ≠ authorized</b>: one loop read 30 bookings of 25 students (+ phones) in <b>454 ms</b></li>
<li><b>404 vs 200</b> on sequential IDs leaks table size — answer “not yours” and “missing” the same</li>
<li>Fix IDOR with ${c('@PreAuthorize')} + bean, or an <b>owner-scoped query</b> (also protects lists)</li>
<li>Fix <b>BFLA</b> with role rules (${c("hasRole('ADMIN')")}) on privileged functions like approve</li>
<li>Let ${c('IdorTest')} enumerate all ${c('{id}')} routes — caught ${c('/v0/bookings/{id}')} without a manual list</li>
</ul>
${cards([
  ['IDOR / BOLA (API1:2023)', 'Object reachable by ID without checking caller ownership.'],
  ['BFLA (API5:2023)', 'Calling a function reserved for another role (e.g. approve).'],
  ['Owner-scoped query', 'Caller is in SQL <b>WHERE</b>, so others’ rows cannot be returned.'],
], 3)}
${box('Next in Chapter 10', 'Continue <b>The hacker’s view</b> — rate limits and alerts on repeated 403/404 bursts appear in <b>Lesson 10.5</b>.', 'lam')}` },
]);
