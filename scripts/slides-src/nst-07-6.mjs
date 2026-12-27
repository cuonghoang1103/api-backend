/**
 * nst-07-6 — NestJS · Chapter 7 · Lesson 7.6 "Lab: Students, lecturers, admins — who may do what" (slide EN).
 * Source: ngu-canh/bai-web.html (Chapter 7 · Lab — 7.6 "An authorization matrix, every cell a test").
 * All TypeScript snippets and Vitest terminal outputs are taken directly from the source lesson.
 */
import { lamDeck, ts, term, bang, two, box, steps, cards, icards, iconSvg, layers, flow, vsd, c } from './_nst-chung.mjs';

export const deck = {
  key: 'nst-07-6',
  code: 'NEST 7.6',
  title: 'Lab: Students, lecturers, admins — who may do what',
  sub: 'An authorization matrix, every cell an e2e test',
};

const st = (code) => {
  const m = code >= 200 && code < 300 ? '#1f7a45' : code === 401 ? '#b85a2b' : code === 404 ? '#336791' : '#c0392b';
  return `<span style="color:${m};font-weight:800">${code}</span>`;
};

/* SVG 1 (Slide 3): Everyday campus keycards — 4 callers × reader × 3 doors. */
const campusDoors = () => `<svg viewBox="0 0 1110 270" width="1110" height="270" font-family="Arial">
  <defs><marker id="cdA" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#b85a2b"/></marker></defs>
  <rect x="8" y="8" width="292" height="254" rx="12" fill="#f7f9fc" stroke="#336791" stroke-width="2.5"/>
  <text x="154" y="34" text-anchor="middle" font-size="18" font-weight="800" fill="#245077">4 Callers (badges)</text>
  <rect x="22" y="46" width="264" height="44" rx="8" fill="#fff" stroke="#999" stroke-width="2"/>
  <text x="154" y="74" text-anchor="middle" font-size="17" font-weight="700" fill="#555">Anonymous · no badge</text>
  <rect x="22" y="98" width="264" height="44" rx="8" fill="#eef4fa" stroke="#336791" stroke-width="2"/>
  <text x="154" y="126" text-anchor="middle" font-size="17" font-weight="700" fill="#245077">Student #3 · owns #101</text>
  <rect x="22" y="150" width="264" height="44" rx="8" fill="#fff7ef" stroke="#e08a1e" stroke-width="2"/>
  <text x="154" y="178" text-anchor="middle" font-size="17" font-weight="700" fill="#b85a2b">Lecturer #20 · room 1</text>
  <rect x="22" y="202" width="264" height="44" rx="8" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2"/>
  <text x="154" y="230" text-anchor="middle" font-size="17" font-weight="700" fill="#1f6b40">Admin #1 · full access</text>

  <line x1="302" y1="135" x2="360" y2="135" stroke="#b85a2b" stroke-width="3.5" marker-end="url(#cdA)"/>
  <text x="331" y="122" text-anchor="middle" font-size="16" font-weight="700" fill="#b85a2b">call</text>

  <rect x="366" y="32" width="236" height="206" rx="14" fill="#fff7ef" stroke="#e08a1e" stroke-width="3"/>
  <text x="484" y="66" text-anchor="middle" font-size="20" font-weight="800" fill="#b85a2b">Keycard Gate</text>
  <rect x="384" y="82" width="200" height="42" rx="8" fill="#fff" stroke="#336791" stroke-width="2"/>
  <text x="484" y="109" text-anchor="middle" font-size="17" font-weight="700" fill="#245077">1. Who? → 401</text>
  <rect x="384" y="132" width="200" height="42" rx="8" fill="#fff" stroke="#e08a1e" stroke-width="2"/>
  <text x="484" y="159" text-anchor="middle" font-size="17" font-weight="700" fill="#b85a2b">2. Role? → 403</text>
  <rect x="384" y="182" width="200" height="42" rx="8" fill="#fff" stroke="#2f7d4f" stroke-width="2"/>
  <text x="484" y="209" text-anchor="middle" font-size="17" font-weight="700" fill="#1f6b40">3. Room? → 404/403</text>

  <line x1="604" y1="135" x2="662" y2="135" stroke="#b85a2b" stroke-width="3.5" marker-end="url(#cdA)"/>
  <text x="633" y="122" text-anchor="middle" font-size="16" font-weight="700" fill="#b85a2b">rule</text>

  <rect x="668" y="8" width="434" height="254" rx="12" fill="#f9fbf9" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="885" y="34" text-anchor="middle" font-size="18" font-weight="800" fill="#1f6b40">3 Doors (API resources)</text>
  <rect x="684" y="48" width="402" height="58" rx="8" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2"/>
  <text x="702" y="74" font-size="18" font-weight="800" fill="#1f6b40">Public Lobby · GET /rooms</text>
  <text x="702" y="96" font-size="16" fill="#555">Open door — 200 for all four callers</text>
  <rect x="684" y="116" width="402" height="58" rx="8" fill="#eef4fa" stroke="#336791" stroke-width="2"/>
  <text x="702" y="142" font-size="18" font-weight="800" fill="#245077">Bookings · #101, #102, #103</text>
  <text x="702" y="164" font-size="16" fill="#555">Depends on owner &amp; managed room (CASL)</text>
  <rect x="684" y="184" width="402" height="58" rx="8" fill="#fdf0ee" stroke="#c0392b" stroke-width="2"/>
  <text x="702" y="210" font-size="18" font-weight="800" fill="#a52a1d">Admin Office · rooms &amp; reports</text>
  <text x="702" y="232" font-size="16" fill="#555">Admin only — others get 401 or 403</text>
</svg>`;

/* SVG 3 (Slide 6): 401 vs 403 vs 404 decision tree. */
const statusTree = () => `<svg viewBox="0 0 1110 264" width="1110" height="264" font-family="Arial">
  <defs>
    <marker id="stG" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#2f7d4f"/></marker>
    <marker id="stR" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#c0392b"/></marker>
  </defs>
  <rect x="8" y="16" width="194" height="84" rx="10" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <text x="105" y="50" text-anchor="middle" font-size="18" font-weight="800" fill="#245077">1. Valid JWT?</text>
  <text x="105" y="76" text-anchor="middle" font-size="16" fill="#555">unless @Public</text>

  <line x1="202" y1="58" x2="240" y2="58" stroke="#2f7d4f" stroke-width="3" marker-end="url(#stG)"/>
  <text x="221" y="46" text-anchor="middle" font-size="16" font-weight="700" fill="#1f6b40">yes</text>

  <rect x="244" y="16" width="194" height="84" rx="10" fill="#fff7ef" stroke="#e08a1e" stroke-width="2.5"/>
  <text x="341" y="50" text-anchor="middle" font-size="18" font-weight="800" fill="#b85a2b">2. Route perm?</text>
  <text x="341" y="76" text-anchor="middle" font-size="16" fill="#555">PermGuard</text>

  <line x1="438" y1="58" x2="476" y2="58" stroke="#2f7d4f" stroke-width="3" marker-end="url(#stG)"/>
  <text x="457" y="46" text-anchor="middle" font-size="16" font-weight="700" fill="#1f6b40">yes</text>

  <rect x="480" y="16" width="194" height="84" rx="10" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <text x="577" y="50" text-anchor="middle" font-size="18" font-weight="800" fill="#245077">3. Can READ?</text>
  <text x="577" y="76" text-anchor="middle" font-size="16" fill="#555">CASL abilityFor</text>

  <line x1="674" y1="58" x2="712" y2="58" stroke="#2f7d4f" stroke-width="3" marker-end="url(#stG)"/>
  <text x="693" y="46" text-anchor="middle" font-size="16" font-weight="700" fill="#1f6b40">yes</text>

  <rect x="716" y="16" width="194" height="84" rx="10" fill="#fff7ef" stroke="#e08a1e" stroke-width="2.5"/>
  <text x="813" y="50" text-anchor="middle" font-size="18" font-weight="800" fill="#b85a2b">4. Can ACT?</text>
  <text x="813" y="76" text-anchor="middle" font-size="16" fill="#555">cancel / approve</text>

  <line x1="910" y1="58" x2="946" y2="58" stroke="#2f7d4f" stroke-width="3" marker-end="url(#stG)"/>
  <text x="928" y="46" text-anchor="middle" font-size="16" font-weight="700" fill="#1f6b40">yes</text>

  <rect x="950" y="16" width="152" height="84" rx="10" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="3"/>
  <text x="1026" y="50" text-anchor="middle" font-size="19" font-weight="800" fill="#1f6b40">Allowed</text>
  <text x="1026" y="76" text-anchor="middle" font-size="16" fill="#1f6b40">200 · 201 · 204</text>

  <line x1="105" y1="100" x2="105" y2="174" stroke="#c0392b" stroke-width="3" marker-end="url(#stR)"/>
  <text x="120" y="144" font-size="16" font-weight="700" fill="#c0392b">no</text>
  <rect x="8" y="178" width="194" height="72" rx="10" fill="#fff7ef" stroke="#b85a2b" stroke-width="2.5"/>
  <text x="105" y="208" text-anchor="middle" font-size="18" font-weight="800" fill="#b85a2b">401 Unauthorized</text>
  <text x="105" y="234" text-anchor="middle" font-size="16" fill="#555">no / forged token</text>

  <line x1="341" y1="100" x2="341" y2="174" stroke="#c0392b" stroke-width="3" marker-end="url(#stR)"/>
  <text x="356" y="144" font-size="16" font-weight="700" fill="#c0392b">no</text>
  <rect x="244" y="178" width="194" height="72" rx="10" fill="#fdf0ee" stroke="#c0392b" stroke-width="2.5"/>
  <text x="341" y="208" text-anchor="middle" font-size="18" font-weight="800" fill="#c0392b">403 Forbidden</text>
  <text x="341" y="234" text-anchor="middle" font-size="16" fill="#555">role / unmarked</text>

  <line x1="577" y1="100" x2="577" y2="174" stroke="#c0392b" stroke-width="3" marker-end="url(#stR)"/>
  <text x="592" y="144" font-size="16" font-weight="700" fill="#c0392b">no</text>
  <rect x="480" y="178" width="194" height="72" rx="10" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <text x="577" y="208" text-anchor="middle" font-size="18" font-weight="800" fill="#245077">404 Not Found</text>
  <text x="577" y="234" text-anchor="middle" font-size="16" fill="#555">hides existence</text>

  <line x1="813" y1="100" x2="813" y2="174" stroke="#c0392b" stroke-width="3" marker-end="url(#stR)"/>
  <text x="828" y="144" font-size="16" font-weight="700" fill="#c0392b">no</text>
  <rect x="716" y="178" width="194" height="72" rx="10" fill="#fdf0ee" stroke="#c0392b" stroke-width="2.5"/>
  <text x="813" y="208" text-anchor="middle" font-size="18" font-weight="800" fill="#c0392b">403 Forbidden</text>
  <text x="813" y="234" text-anchor="middle" font-size="16" fill="#555">can see, can't do</text>
</svg>`;

/* SVG 4 (Slide 9): PermGuard 3 metadata branches. */
const permBranches = () => `<svg viewBox="0 0 1110 156" width="1110" height="156" font-family="Arial">
  <defs><marker id="pbA" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#b85a2b"/></marker></defs>
  <rect x="8" y="34" width="210" height="88" rx="12" fill="#fff7ef" stroke="#e08a1e" stroke-width="3"/>
  <text x="113" y="72" text-anchor="middle" font-size="21" font-weight="800" fill="#b85a2b">PermGuard</text>
  <text x="113" y="100" text-anchor="middle" font-size="16" fill="#555">reads route metadata</text>

  <path d="M218,62 L292,28" stroke="#b85a2b" stroke-width="2.8" marker-end="url(#pbA)"/>
  <path d="M218,78 L292,78" stroke="#b85a2b" stroke-width="2.8" marker-end="url(#pbA)"/>
  <path d="M218,94 L292,128" stroke="#b85a2b" stroke-width="2.8" marker-end="url(#pbA)"/>

  <rect x="298" y="6" width="804" height="44" rx="9" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.2"/>
  <text x="316" y="34" font-size="17" font-weight="800" fill="#1f6b40">@Public() or @DuocDung()</text>
  <text x="610" y="34" font-size="17" fill="#333">→ return true (handler or CASL decides)</text>

  <rect x="298" y="56" width="804" height="44" rx="9" fill="#eef4fa" stroke="#336791" stroke-width="2.2"/>
  <text x="316" y="84" font-size="17" font-weight="800" fill="#245077">@CanPerm(perm)</text>
  <text x="610" y="84" font-size="17" fill="#333">→ QUYEN[u.role].includes(perm) ? true : 403</text>

  <rect x="298" y="106" width="804" height="44" rx="9" fill="#fdf0ee" stroke="#c0392b" stroke-width="2.2"/>
  <text x="316" y="134" font-size="17" font-weight="800" fill="#c0392b">No marker (!perm)</text>
  <text x="610" y="134" font-size="17" fill="#333">→ 403 'Route chưa khai quyền' (closed default)</text>
</svg>`;

/* SVG 5 (Slide 10): Lecturer #20 tracing 3 bookings through bk(). */
const caslCases = () => `<svg viewBox="0 0 1110 230" width="1110" height="230" font-family="Arial">
  <defs>
    <marker id="ccA" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#b85a2b"/></marker>
    <marker id="ccB" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#336791"/></marker>
  </defs>
  <text x="10" y="26" font-size="19" font-weight="800" fill="#b85a2b">Caller: Lecturer #20 (manages room 1)</text>
  <text x="398" y="26" font-size="17" font-weight="700" fill="#245077">Line 7 · a.can('read', b)</text>
  <text x="664" y="26" font-size="17" font-weight="700" fill="#b85a2b">Line 8 · a.can(act, b)</text>
  <text x="926" y="26" font-size="17" font-weight="700" fill="#404040">HTTP status</text>

  <rect x="8" y="40" width="336" height="52" rx="9" fill="#f7f9fc" stroke="#336791" stroke-width="2"/>
  <text x="24" y="72" font-size="17" font-weight="700" fill="#262626">#102 (room 1, other) · read</text>
  <line x1="344" y1="66" x2="390" y2="66" stroke="#b85a2b" stroke-width="2.5" marker-end="url(#ccA)"/>
  <rect x="396" y="40" width="218" height="52" rx="9" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2"/>
  <text x="505" y="72" text-anchor="middle" font-size="17" font-weight="700" fill="#1f6b40">YES (room 1)</text>
  <line x1="614" y1="66" x2="656" y2="66" stroke="#b85a2b" stroke-width="2.5" marker-end="url(#ccA)"/>
  <rect x="662" y="40" width="212" height="52" rx="9" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2"/>
  <text x="768" y="72" text-anchor="middle" font-size="17" font-weight="700" fill="#1f6b40">read? YES</text>
  <line x1="874" y1="66" x2="916" y2="66" stroke="#b85a2b" stroke-width="2.5" marker-end="url(#ccA)"/>
  <rect x="922" y="40" width="180" height="52" rx="9" fill="#2f7d4f"/>
  <text x="1012" y="73" text-anchor="middle" font-size="19" font-weight="800" fill="#fff">200 OK</text>

  <rect x="8" y="104" width="336" height="52" rx="9" fill="#f7f9fc" stroke="#336791" stroke-width="2"/>
  <text x="24" y="136" font-size="17" font-weight="700" fill="#262626">#101 (room 1, student) · cancel</text>
  <line x1="344" y1="130" x2="390" y2="130" stroke="#b85a2b" stroke-width="2.5" marker-end="url(#ccA)"/>
  <rect x="396" y="104" width="218" height="52" rx="9" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2"/>
  <text x="505" y="136" text-anchor="middle" font-size="17" font-weight="700" fill="#1f6b40">YES (room 1)</text>
  <line x1="614" y1="130" x2="656" y2="130" stroke="#b85a2b" stroke-width="2.5" marker-end="url(#ccA)"/>
  <rect x="662" y="104" width="212" height="52" rx="9" fill="#fdf0ee" stroke="#c0392b" stroke-width="2"/>
  <text x="768" y="136" text-anchor="middle" font-size="17" font-weight="700" fill="#c0392b">cancel? NO</text>
  <line x1="874" y1="130" x2="916" y2="130" stroke="#b85a2b" stroke-width="2.5" marker-end="url(#ccA)"/>
  <rect x="922" y="104" width="180" height="52" rx="9" fill="#c0392b"/>
  <text x="1012" y="137" text-anchor="middle" font-size="19" font-weight="800" fill="#fff">403 Forbidden</text>

  <rect x="8" y="168" width="336" height="52" rx="9" fill="#f7f9fc" stroke="#336791" stroke-width="2"/>
  <text x="24" y="200" font-size="17" font-weight="700" fill="#262626">#103 (room 2, other) · approve</text>
  <line x1="344" y1="194" x2="390" y2="194" stroke="#b85a2b" stroke-width="2.5" marker-end="url(#ccA)"/>
  <rect x="396" y="168" width="218" height="52" rx="9" fill="#eef4fa" stroke="#336791" stroke-width="2"/>
  <text x="505" y="200" text-anchor="middle" font-size="17" font-weight="700" fill="#245077">NO (not room 1)</text>
  <line x1="614" y1="194" x2="656" y2="194" stroke="#999" stroke-width="2.5" stroke-dasharray="6 4"/>
  <rect x="662" y="168" width="212" height="52" rx="9" fill="#f5f5f5" stroke="#bbb" stroke-width="2" stroke-dasharray="6 4"/>
  <text x="768" y="200" text-anchor="middle" font-size="16" fill="#666">stopped at line 7</text>
  <line x1="874" y1="194" x2="916" y2="194" stroke="#336791" stroke-width="2.5" marker-end="url(#ccB)"/>
  <rect x="922" y="168" width="180" height="52" rx="9" fill="#336791"/>
  <text x="1012" y="201" text-anchor="middle" font-size="19" font-weight="800" fill="#fff">404 Not Found</text>
</svg>`;

/* SVG 6 (Slide 14): Forged JWT anatomy. */
const forgedJwt = () => `<svg viewBox="0 0 1110 132" width="1110" height="132" font-family="Arial">
  <defs><marker id="fjA" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#2f7d4f"/></marker></defs>
  <rect x="8" y="12" width="174" height="82" rx="10" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <text x="95" y="45" text-anchor="middle" font-size="18" font-weight="800" fill="#245077">Header (h)</text>
  <text x="95" y="73" text-anchor="middle" font-size="16" fill="#555">from student JWT</text>
  <text x="196" y="64" text-anchor="middle" font-size="34" font-weight="800" fill="#404040">.</text>

  <rect x="210" y="12" width="346" height="82" rx="10" fill="#fdf0ee" stroke="#c0392b" stroke-width="3" stroke-dasharray="7 4"/>
  <text x="383" y="44" text-anchor="middle" font-size="18" font-weight="800" fill="#c0392b">Forged Payload (p)</text>
  <text x="383" y="74" text-anchor="middle" font-size="16" font-weight="700" fill="#333" font-family="Menlo,monospace">{ sub:'3', role:'admin' }</text>
  <text x="570" y="64" text-anchor="middle" font-size="34" font-weight="800" fill="#404040">.</text>

  <rect x="584" y="12" width="190" height="82" rx="10" fill="#fff7ef" stroke="#e08a1e" stroke-width="2.5"/>
  <text x="679" y="45" text-anchor="middle" font-size="18" font-weight="800" fill="#b85a2b">Old Sig (s)</text>
  <text x="679" y="73" text-anchor="middle" font-size="16" fill="#555">signed for student</text>

  <line x1="776" y1="53" x2="824" y2="53" stroke="#2f7d4f" stroke-width="3.5" marker-end="url(#fjA)"/>

  <rect x="830" y="12" width="272" height="82" rx="10" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="3"/>
  <text x="966" y="45" text-anchor="middle" font-size="18" font-weight="800" fill="#1f6b40">verifyAsync() rejects</text>
  <text x="966" y="73" text-anchor="middle" font-size="17" font-weight="800" fill="#b85a2b">→ 401 Unauthorized</text>
  <text x="555" y="122" text-anchor="middle" font-size="16" fill="#666">Modifying payload p without the server secret breaks signature s — caught before PermGuard ever runs.</text>
</svg>`;

/* SVG 7 (Slide 15): Sabotage comparison on GET /reports/usage row. */
const sabotageVisual = () => {
  const cell = (x, y, txt, ok) =>
    `<rect x="${x}" y="${y}" width="94" height="48" rx="8" fill="${ok ? '#f1f9f4' : '#c0392b'}" stroke="${ok ? '#2f7d4f' : '#96281b'}" stroke-width="2"/>` +
    `<text x="${x + 47}" y="${y + 31}" text-anchor="middle" font-size="18" font-weight="800" fill="${ok ? '#1f6b40' : '#fff'}">${txt}</text>`;
  return `<svg viewBox="0 0 1110 264" width="1110" height="264" font-family="Arial">
  <text x="14" y="24" font-size="17" font-weight="800" fill="#404040">GET /reports/usage</text>
  <text x="345" y="24" text-anchor="middle" font-size="17" font-weight="800" fill="#555">an</text>
  <text x="455" y="24" text-anchor="middle" font-size="17" font-weight="800" fill="#555">sv</text>
  <text x="565" y="24" text-anchor="middle" font-size="17" font-weight="800" fill="#555">gv</text>
  <text x="675" y="24" text-anchor="middle" font-size="17" font-weight="800" fill="#555">ad</text>
  <text x="746" y="24" font-size="17" font-weight="800" fill="#404040">Production impact</text>

  <rect x="8" y="38" width="276" height="62" rx="9" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2"/>
  <text x="22" y="65" font-size="17" font-weight="800" fill="#1f6b40">Normal run</text>
  <text x="22" y="88" font-size="16" fill="#555">@CanPerm + closed</text>
  ${cell(298, 45, '401 ✓', true)}${cell(408, 45, '403 ✓', true)}${cell(518, 45, '403 ✓', true)}${cell(628, 45, '200 ✓', true)}
  <text x="746" y="65" font-size="17" font-weight="800" fill="#1f6b40">33 / 33 passed — exact contract</text>
  <text x="746" y="89" font-size="16" fill="#555">Only admin reads usage report</text>

  <rect x="8" y="114" width="276" height="62" rx="9" fill="#fff7ef" stroke="#e08a1e" stroke-width="2.5"/>
  <text x="22" y="141" font-size="17" font-weight="800" fill="#b85a2b">PHA=quen · CLOSED</text>
  <text x="22" y="164" font-size="16" fill="#555">forgot @CanPerm</text>
  ${cell(298, 121, '401 ✓', true)}${cell(408, 121, '403 ✓', true)}${cell(518, 121, '403 ✓', true)}${cell(628, 121, '403 ✗', false)}
  <text x="746" y="141" font-size="17" font-weight="800" fill="#b85a2b">1 red cell (ad): loud 403, ZERO leak</text>
  <text x="746" y="165" font-size="16" fill="#555">Annoying &amp; visible — costs a bug ticket</text>

  <rect x="8" y="190" width="276" height="62" rx="9" fill="#fdf0ee" stroke="#c0392b" stroke-width="2.5"/>
  <text x="22" y="217" font-size="17" font-weight="800" fill="#c0392b">PHA=mo · OPEN</text>
  <text x="22" y="240" font-size="16" fill="#555">forgot + open default</text>
  ${cell(298, 197, '401 ✓', true)}${cell(408, 197, '200 ✗', false)}${cell(518, 197, '200 ✗', false)}${cell(628, 197, '200 ✓', true)}
  <text x="746" y="217" font-size="17" font-weight="800" fill="#c0392b">2 red cells: SILENT DATA LEAK!</text>
  <text x="746" y="241" font-size="16" fill="#555">Admin sees no error while sv &amp; gv read it</text>
</svg>`;
};

const icoShield = iconSvg('<path d="M12 2l7 4v6c0 5-3.5 9-7 10-3.5-1-7-5-7-10V6l7-4z"/><path d="M9 12l2 2 4-4"/>', '#336791');
const icoLock = iconSvg('<rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V7a4 4 0 018 0v4"/>', '#e08a1e');
const icoKey = iconSvg('<circle cx="8" cy="15" r="4"/><path d="M11 12l9-9M17 6l3 3M14 9l3 3"/>', '#2f7d4f');

export const slides = lamDeck({ chuong: 'Chapter 7 — Authentication and…', bai: '7.6' }, [
  /* 1. Cover */
  {
    cover: true,
    t: 'Lab: Students, lecturers,<br>admins — who may do what',
    sub: 'An authorization matrix, every cell an e2e test —<br>and proving the suite catches real leaks.',
  },

  /* 2. Learning goals & pass criteria */
  {
    t: 'Goal and pass criteria',
    body: `
<p style="margin:0">Authorization bugs hide in cells nobody tests — like <i>"lecturer on someone else's booking"</i> or <i>"student on usage reports"</i>. Turn the full access table into automated e2e tests.</p>
${icards([
  [icoShield, 'Global guards (auth first)', `${c('JwtAuthGuard')} then ${c('PermGuard')} globally, with three markers: ${c('@Public')}, ${c('@CanPerm')}, ${c('@DuocDung')}.`],
  [icoLock, 'Closed by default', 'Any route without an explicit permission declaration answers <b>403 Forbidden</b> — never silently open.'],
  [icoKey, 'Object-level CASL', `Reuse ${c('abilityFor()')} from lesson 7.4 in ${c('policy.ts')} to guard per-booking read, cancel, and approve.`],
], 3)}
${flow([
  { t: '1. Access matrix', s: '8 actions × 4 callers', mau: '#336791' },
  { t: '2. Guards + CASL', s: 'closed by default', mau: '#e08a1e' },
  { t: '3. 33 e2e tests', s: '32 cells + forged JWT', mau: '#2f7d4f' },
  { t: '4. Sabotage check', s: 'PHA=quen vs PHA=mo', mau: '#c0392b' },
], { h: 104, fs: 21 })}
${box('Pass criteria', `<b>33 green e2e tests</b> (8 actions × 4 callers + 1 forged admin token), and <b>both sabotage runs</b> (${c('PHA=quen')} and ${c('PHA=mo')}) fail on the exact expected cells.`, 'xanh')}`,
  },

  /* 3. Everyday example first */
  {
    t: 'Everyday example first: campus keycards',
    body: `
${campusDoors()}
<p style="margin:0;font-size:22px">Think of the booking API as a university building. Every caller carries a different badge, and each door checks <b>who you are</b>, <b>your role</b>, and <b>which room</b> the booking belongs to.</p>
${two(
  box('Write the table first', 'Agree on every <b>caller × action</b> cell on paper before writing a single guard or controller.', 'lam'),
  box('Why every cell matters', 'Checking only happy paths misses the dangerous cells — like a student reading admin reports.', ''),
)}`,
  },

  /* 4. Architecture: two global guards + CASL */
  {
    t: 'Architecture: two global guards + CASL policy',
    body: `
${layers([
  { t: 'HTTP Request', s: 'method + path + Bearer JWT', mau: '#404040', ben: '4 callers: an, sv, gv, ad' },
  { t: '1. JwtAuthGuard', s: 'verifies JWT · sets req.user', mau: '#336791', ben: 'Missing or forged token → 401' },
  { t: '2. PermGuard', s: '@Public · @DuocDung · @CanPerm', mau: '#e08a1e', ben: 'No marker → 403 (closed by default)' },
  { t: '3. Controller + CASL', s: 'abilityFor(u) per Booking', mau: '#2f7d4f', ben: "Can't read → 404 · Can't act → 403" },
], { bh: 68, gap: 28, fs: 22, mui: ['runs first', 'authenticated req.user', 'route allowed'] })}
${box('Why this exact order?', 'Authentication (<b>who are you?</b> → 401) must always run before route permissions (<b>what role?</b> → 403) and object rules (<b>which booking?</b> → 404 / 403).', 'lam')}`,
  },

  /* 5. The Authorization Matrix */
  {
    t: 'The matrix: write it before the code',
    body: `
${bang(
  ['Action', 'anonymous', 'student #3', 'lecturer #20 (room 1)', 'admin'],
  [
    [c('GET /rooms'), st(200), st(200), st(200), st(200)],
    [c('POST /rooms'), st(401), st(403), st(403), st(201)],
    [c('DELETE /rooms/2'), st(401), st(403), st(403), st(204)],
    [c('POST /bookings'), st(401), st(201), st(201), st(201)],
    [`${c('GET /bookings/102')} <span class="nho" style="font-size:16px">(other, room 1)</span>`, st(401), st(404), st(200), st(200)],
    [`${c('DELETE /bookings/101')} <span class="nho" style="font-size:16px">(student's own)</span>`, st(401), st(200), st(403), st(200)],
    [`${c('PATCH /bookings/103/approve')} <span class="nho" style="font-size:16px">(room 2)</span>`, st(401), st(404), st(404), st(200)],
    [c('GET /reports/usage'), st(401), st(403), st(403), st(200)],
  ],
  { crit: true, co: 17, hl: [4, 5, 6] },
)}
${box('32 matrix cells + 1 forged token = 33 tests', 'Look closely at the highlighted booking rows: the same role receives <b>200</b>, <b>403</b>, or <b>404</b> depending on ownership and which room they manage.', 'lam')}`,
  },

  /* 6. Subtle cells: 401 vs 403 vs 404 */
  {
    t: 'Reading the subtle cells: 401 vs 403 vs 404',
    body: `
${statusTree()}
${cards([
  ['Lecturer · GET #102 → 200', 'Booking #102 belongs to another student, but it is in <b>room 1</b> (managed by lecturer #20) — allowed to read.'],
  ['Lecturer · DELETE #101 → 403', 'Lecturer can <b>see</b> #101 in room 1, so it is not 404 — but may not cancel a student\'s booking → <b>403</b>.'],
  ['Lecturer · PATCH #103 → 404', 'Booking #103 is in <b>room 2</b> (not managed by lecturer #20) — to them it does not exist → <b>404</b>.'],
], 3)}`,
  },

  /* 7. Step 1a: Permissions map & markers */
  {
    t: 'Step 1a: Permissions map & three route markers',
    body: `
${ts(`type Perm = 'room:read' | 'room:write' | 'booking:create' | 'report:read';
const QUYEN: Record<User['role'], Perm[]> = {
  student: ['room:read', 'booking:create'],
  lecturer: ['room:read', 'booking:create'],
  admin: ['room:read', 'room:write', 'booking:create', 'report:read'],
};
export const Public = Reflector.createDecorator<boolean>({ transform: () => true });
export const CanPerm = Reflector.createDecorator<Perm>();
export const DuocDung = Reflector.createDecorator<boolean>({ transform: () => true });
const CurrentUser = createParamDecorator(
  (_: unknown, c: ExecutionContext): User => c.switchToHttp().getRequest().user);`, { sm: true, hl: [7, 8, 9] })}
${cards([
  [c('@Public()'), 'Skips both <b>JwtAuthGuard</b> and <b>PermGuard</b>. Used only for truly public routes like ' + c('GET /rooms') + '.'],
  [c('@CanPerm(perm)'), 'Requires a valid JWT and checks whether ' + c('QUYEN[u.role]') + ' includes that permission.'],
  [c('@DuocDung()'), '<i>"Any logged-in user"</i> — must be declared explicitly so ' + c('PermGuard') + ' lets the service/CASL decide.'],
], 3)}`,
  },

  /* 8. Step 1b: JwtAuthGuard */
  {
    t: 'Step 1b: JwtAuthGuard — authentication first',
    body: `
${ts(`@Injectable()
class JwtAuthGuard implements CanActivate {
  constructor(private readonly jwt: JwtService, private readonly reflector: Reflector) {}
  async canActivate(ctx: ExecutionContext) {
    if (this.reflector.getAllAndOverride(Public, [ctx.getHandler(), ctx.getClass()]))
      return true;
    const req = ctx.switchToHttp().getRequest();
    const token = /^Bearer (.+)$/.exec(req.headers.authorization ?? '')?.[1];
    const p = token && (await this.jwt.verifyAsync(token).catch(() => null));
    if (!p) throw new UnauthorizedException();
    req.user = { id: Number(p.sub), role: p.role };
    return true;
  }
}`, { sm: true, hl: [5, 6, 9, 10, 11] })}
${two(
  box('Registered globally & first', `Every route requires a valid Bearer JWT unless marked ${c('@Public()')}. Attaching ${c('req.user')} feeds both ${c('PermGuard')} and ${c('@CurrentUser()')}.`, 'lam'),
  box('Bad token → clean 401', `${c('.catch(() => null)')} converts tampered signatures, malformed strings, or expired tokens into <b>401 Unauthorized</b> instead of a 500 error.`, 'xanh'),
)}`,
  },

  /* 9. Step 1c: PermGuard */
  {
    t: 'Step 1c: PermGuard — closed by default',
    body: `
${ts(`@Injectable()
class PermGuard implements CanActivate {
  constructor(private readonly reflector: Reflector) {}
  canActivate(ctx: ExecutionContext) {
    const dich = [ctx.getHandler(), ctx.getClass()];
    if (this.reflector.getAllAndOverride(Public, dich) ||
        this.reflector.getAllAndOverride(DuocDung, dich)) return true;
    const perm = this.reflector.getAllAndOverride(CanPerm, dich);
    if (!perm && process.env.PHA === 'mo') return true;          // sabotage: open
    if (!perm) throw new ForbiddenException('Route chưa khai quyền'); // closed
    const u: User = ctx.switchToHttp().getRequest().user;
    if (!QUYEN[u.role].includes(perm)) throw new ForbiddenException();
    return true;
  } }`, { sm: true, hl: [9, 10] })}
${permBranches()}`,
  },

  /* 10. Step 1d: Object-level checks with CASL */
  {
    t: 'Step 1d: Object-level checks in bk() with CASL',
    body: `
${ts(`@Controller()
class AppController {
  constructor(private readonly s: Store) {}
  private bk(u: User, id: number, act: 'read' | 'cancel' | 'approve') {
    const b = this.s.bookings.find((x) => x.id === id);
    const a = abilityFor(u);
    if (!b || !a.can('read', subject('Booking', b))) throw new NotFoundException();
    if (!a.can(act, subject('Booking', b))) throw new ForbiddenException();
    return b;
  }`, { sm: true, hl: [7, 8] })}
${caslCases()}`,
  },

  /* 11. Step 1e: Wiring all 8 routes */
  {
    t: 'Step 1e: Wiring all 8 routes in AppController',
    body: `
${ts(`  @Get('rooms') @Public() rooms() { return this.s.rooms; }
  @Post('rooms') @CanPerm('room:write')
  taoPhong(@Body() b: { code: string }) { /* push room */ … }
  @Delete('rooms/:id') @HttpCode(204) @CanPerm('room:write')
  xoaPhong(@Param('id', ParseIntPipe) id: number) { /* filter rooms */ … }
  @Post('bookings') @CanPerm('booking:create')
  dat(@CurrentUser() u: User, @Body() b: { roomId: number }) { … }
  @Get('bookings/:id') @DuocDung()
  xem(@CurrentUser() u: User, @Param('id', ParseIntPipe) id: number) { return this.bk(u, id, 'read'); }
  @Delete('bookings/:id') @DuocDung() huy(…) { const b = this.bk(u, id, 'cancel'); … }
  @Patch('bookings/:id/approve') @DuocDung() duyet(…) { const b = this.bk(u, id, 'approve'); … }
  @Get('reports/usage') @QuyenBaoCao bao() { return { dat: this.s.bookings.length }; }`, { sm: true, hl: [1, 8, 12] })}
${two(
  box(`Why ${c('@DuocDung()')} on booking :id routes?`, `Role alone cannot decide booking #101 vs #103. ${c('@DuocDung()')} tells ${c('PermGuard')} "logged-in user allowed here; ${c('bk()')} + CASL checks the object."`, 'lam'),
  box(`What is ${c('@QuyenBaoCao')}?`, `Normally applies ${c("@CanPerm('report:read')")}. In Step 3, setting ${c('PHA=quen')} or ${c('PHA=mo')} omits it to simulate a forgotten decorator.`, 'do2'),
)}`,
  },

  /* 12. Step 2a: The matrix as table-driven tests */
  {
    t: 'Step 2a: Turning the matrix into table-driven tests',
    body: `
${ts(`// sv = student #3, gv = lecturer #20 (room 1), ad = admin #1, an = no token
const MA_TRAN: [string, string, string, { an: number; sv: number; gv: number; ad: number }][] = [
  ['xem danh sách phòng', 'GET', '/rooms', {an:200,sv:200,gv:200,ad:200}],
  ['tạo phòng', 'POST', '/rooms', {an:401,sv:403,gv:403,ad:201}],
  ['xoá phòng', 'DELETE', '/rooms/2', {an:401,sv:403,gv:403,ad:204}],
  ['đặt lịch', 'POST', '/bookings', {an:401,sv:201,gv:201,ad:201}],
  ['xem lịch của người khác (#102, phòng 1)', 'GET', '/bookings/102', {an:401,sv:404,gv:200,ad:200}],
  ['huỷ lịch của chính sinh viên (#101)', 'DELETE', '/bookings/101', {an:401,sv:200,gv:403,ad:200}],
  ['duyệt lịch phòng 2 (#103)', 'PATCH', '/bookings/103/approve', {an:401,sv:404,gv:404,ad:200}],
  ['xem báo cáo', 'GET', '/reports/usage', {an:401,sv:403,gv:403,ad:200}],
];`, { sm: true, hl: [7, 8, 9] })}
${steps([
  `<b>One ${c('it')} per cell</b> with a readable name (${c('sv · xem báo cáo → 403')}) — reviewers read the table, not loops.`,
  `<b>Fresh data before every test</b> (${c('Store.reset()')}): cancelling #101 must not break the next cell.`,
  `<b>Real tokens signed by ${c('JwtService')}</b> from the running app (same secret and options).`,
  '<b>One extra test with a forged admin payload</b> to verify signature checking is live.',
])}`,
  },

  /* 13. Step 2b: Setup & it.each(O) */
  {
    t: 'Step 2b: Signing real JWTs & running it.each(O)',
    body: `
${ts(`const AI = { sv: { sub: '3', role: 'student' },
  gv: { sub: '20', role: 'lecturer' }, ad: { sub: '1', role: 'admin' } } as const;
beforeAll(async () => {
  const m = await Test.createTestingModule({ imports: [AppModule] }).compile();
  app = m.createNestApplication(); await app.init();
  const jwt = app.get(JwtService);
  token = Object.fromEntries(Object.entries(AI).map(([k, p]) => [k, jwt.sign(p)]));
});
afterAll(() => app.close());  beforeEach(() => app.get(Store).reset());`, { sm: true, hl: [7, 9] })}
${ts(`const O = MA_TRAN.flatMap(([ten, m, u, mong]) => (['an', 'sv', 'gv', 'ad'] as const)
  .map((ai) => [\`\${ai} · \${ten} → \${mong[ai]}\`, m, u, ai, mong[ai]] as const));
it.each(O)('%s', async (_, m, u, ai, ma) => {
  let r = request(app.getHttpServer())[m.toLowerCase() as 'get'](u);
  if (ai !== 'an') r = r.set('authorization', \`Bearer \${token[ai]}\`);
  if (m === 'POST') r = r.send({ code: 'AL-301', roomId: 1 });
  expect((await r).status).toBe(ma);
});`, { sm: true, hl: [1, 3] })}
${box('', `${c('MA_TRAN.flatMap(...)')} expands 8 actions × 4 callers into <b>32 named ${c('it.each')} cases</b> — zero boilerplate.`, 'xanh')}`,
  },

  /* 14. Test #33: Forged admin token & real Vitest output */
  {
    t: 'Test #33: Forged admin token & real Vitest run',
    body: `
${forgedJwt()}
${ts(`it('token giả chữ ký với role admin bị từ chối', async () => {
  const [h, , s] = token.sv.split('.');
  const p = Buffer.from(JSON.stringify({ sub: '3', role: 'admin' })).toString('base64url');
  expect((await request(app.getHttpServer()).get('/reports/usage')
    .set('authorization', \`Bearer \${h}.\${p}.\${s}\`)).status).toBe(401);
});`, { sm: true, hl: [3, 5] })}
${term(`$ npx vitest run src/lab76
 RUN  v4.1.12 /home/sv/app
 Test Files  1 passed (1)
      Tests  33 passed (33)
   Start at  07:24:51
   Duration  1.02s (transform 98ms, setup 0ms, import 506ms, tests 246ms, environment 0ms)`, { sm: true, hl: [4] })}`,
  },

  /* 15. Step 3: Break it on purpose */
  {
    t: 'Step 3: Break it on purpose (PHA=quen vs PHA=mo)',
    body: `
${term(`$ PHA=quen npx vitest run src/lab76
      Tests  1 failed | 32 passed (33)
   × ad · xem báo cáo → 200 10ms
$ PHA=mo npx vitest run src/lab76
      Tests  2 failed | 31 passed (33)
   × gv · xem báo cáo → 403 2ms
   × sv · xem báo cáo → 403 9ms`, { sm: true, hl: [3, 6, 7] })}
${sabotageVisual()}`,
  },

  /* 16. Common traps */
  {
    t: 'Common traps: closed default & negative tests',
    body: `
${vsd(
  `<ul style="font-size:20px;margin:0">
  <li><b>Open by default</b>: missing ${c('@CanPerm')} lets ${c('sv')} &amp; ${c('gv')} read ${c('/reports/usage')} with zero errors in prod.</li>
  <li><b>Positive tests only</b>: testing only "admin gets 200" still passes if you delete ${c('PermGuard')}!</li>
  <li><b>Shared mutable state</b>: cancelling #101 in one test silently corrupts later cells.</li>
</ul>`,
  `<ul style="font-size:20px;margin:0">
  <li><b>Closed by default</b>: missing marker throws <b>403</b> — a mistake costs a loud bug report, not a data leak.</li>
  <li><b>Explicit negative cells</b>: test every <b>401</b>, <b>403</b>, and <b>404</b> — only refusal tests catch missing checks.</li>
  <li><b>Reset before every cell</b>: ${c('beforeEach(() => app.get(Store).reset())')} keeps all 33 tests isolated.</li>
</ul>`,
  '✗ Wrong — silent security holes',
  '✓ Right — safe & provable',
)}
${box('Industry standard (OWASP)', 'Listing every <b>role × resource</b> in a matrix and automating every cell — including refusal cells — is the core pattern of the <b>OWASP Authorization Testing Automation Cheat Sheet</b>.', 'lam')}`,
  },

  /* 17. On the job & Interview questions */
  {
    t: 'On the job & what interviewers will ask',
    body: `
${flow([
  { t: 'Matrix in PR', s: 'BA & QA review table', mau: '#336791' },
  { t: 'Edit 1 cell', s: 'e.g. lecturer cancel', mau: '#e08a1e' },
  { t: 'Edit 1 policy', s: '1 line in policy.ts', mau: '#b85a2b' },
  { t: 'Red → Green', s: 'e2e suite verifies', mau: '#2f7d4f' },
], { h: 120, fs: 21 })}
${bang(
  ['Interviewer question', 'Strong answer'],
  [
    ['How do you test authorization?', 'Build a role × action matrix → 1 e2e test per cell (including negative cells); reset data per test.'],
    ['Why test negative cases explicitly?', 'Positive tests pass for an app that allows everything; only refusal tests catch missing checks.'],
    ['Closed or open by default?', 'Closed: a forgotten rule becomes a visible 403 (1 red cell) instead of a silent leak (2 leaking cells).'],
    ['Where do e2e tokens come from?', `Sign with the app's own ${c('JwtService')} (same secret/options), plus a few tests covering the real login endpoint.`],
    ['Why 403 on #101 vs 404 on #103?', '404 when CASL says lecturer may not see the booking; 403 when they may see it but cannot do the action.'],
  ],
  { crit: true, co: 17 },
)}`,
  },

  /* 18. Mini-exercise (Extensions) */
  {
    t: 'Exercise: extending the matrix',
    body: `
${steps([
  `Add a 5th column <b>lecturer #21 (manages room 2)</b> — how many cells change compared to lecturer #20?`,
  `Add ${c('PATCH /bookings/:id/reject')} with the same rules as ${c('approve')} — write the matrix row <b>first</b>.`,
  `Add forged-token variants from lesson 7.1 (${c('alg: none')}, expired, wrong audience) — what code must all return?`,
])}
${bang(
  ['Booking action', 'lecturer #20 (room 1)', 'lecturer #21 (room 2)', 'Why'],
  [
    [c('GET /bookings/102') + ' (room 1)', st(200), st(404), '#21 does not manage room 1'],
    [c('DELETE /bookings/101') + ' (room 1)', st(403), st(404), '#21 cannot even read #101'],
    [c('PATCH /bookings/103/approve') + ' (room 2)', st(404), st(200), '#21 manages room 2 → allowed!'],
  ],
  { crit: true, co: 17 },
)}
${box('Answers', `1) <b>3 cells change</b> (#102, #101, #103 above). 2) New ${c('reject')} row mirrors ${c('approve')}: ${c('{ an: 401, sv: 404, gv20: 404, gv21: 200, ad: 200 }')}. 3) Every forged-token variant must return <b>401 Unauthorized</b>.`, 'xanh')}`,
  },

  /* 19. Check yourself */
  {
    t: 'Check yourself',
    to: true,
    giua: true,
    body: `
<ol>
<li>Why did ${c('PHA=quen')} fail <b>1 cell</b> (${c('ad')}) while ${c('PHA=mo')} failed <b>2 cells</b> (${c('sv')}, ${c('gv')}) — and which is safer?</li>
<li>Why does lecturer #20 get <b>403</b> on ${c('DELETE /bookings/101')} but <b>404</b> on ${c('PATCH /bookings/103/approve')}?</li>
<li>Why call ${c('Store.reset()')} in ${c('beforeEach')} and sign tokens with the app's own ${c('JwtService')}?</li>
</ol>
${box('Answers', `1) Closed default turns a missing marker into 403 for all (loud, safe); open default silently leaks to ${c('sv')} &amp; ${c('gv')}. 2) Lecturer sees room 1 (#101 → 403) but not room 2 (#103 → 404). 3) Reset isolates tests; ${c('JwtService')} exercises the real secret &amp; options.`, 'xanh')}`,
  },

  /* 20. Summary & next steps */
  {
    t: 'Summary & further reading',
    to: true,
    giua: true,
    body: `
<ul>
<li>Write the <b>role × action matrix before the code</b> — attach it to PRs for BA &amp; QA</li>
<li>Run <b>JwtAuthGuard → PermGuard globally</b>, closed by default (no marker = <b>403</b>)</li>
<li>Use ${c('@Public')}, ${c('@CanPerm')}, ${c('@DuocDung')} + <b>CASL</b> (${c('bk()')}) for 404-then-403 checks</li>
<li>Turn every cell into an e2e test (${c('it.each')}) + forged token = <b>33 tests in ~0.25 s</b></li>
<li><b>Sabotage the app</b> (${c('PHA=quen')}, ${c('PHA=mo')}) to prove the right cells go red</li>
</ul>
${box('Related reading', '<b>OWASP</b> Authorization Testing Automation Cheat Sheet · <b>Authentication Lab 9</b> (single auth gate) · <b>Testing</b> (table-driven tests).', 'lam')}`,
  },
]);
