/**
 * nst-07-3 — NestJS · Chapter 7 · Lesson 7.3 "Global auth with @Public(), roles with @Roles() and a RolesGuard"
 * Nguồn: ngu-canh/bai-web.html (Chapter 7 · Lesson 7.3). Output terminal = chạy thật trên Node 22 · Nest 12 (dist/b73/rbac.js, dist/b73/bt.js).
 */
import { lamDeck, ts, term, runTs, bang, two, cot, box, steps, icards, iconSvg, vsd, c } from './_nst-chung.mjs';

export const deck = {
  key: 'nst-07-3',
  code: 'NEST 7.3',
  title: 'Global auth with @Public(), @Roles() & AccessGuard',
  sub: 'Guard order · permission table · stale JWT roles · undeclared routes',
};

/* Keep HTTP DELETE lines bright in terminal blocks (psql() dims SQL DELETE lines). */
const termHttp = (text, o = {}) => term(text, o).replace(/<span class="dim">(DELETE [^<]*)<\/span>/g, '$1');

/* SVG 1 — Everyday analogy: company security desk (ID card -> floor access list + stale card warning). */
const securityDesk = () => `<svg viewBox="0 0 1110 300" width="1110" height="300" font-family="Arial">
  <defs>
    <marker id="m3" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto">
      <path d="M0,0 L10,5 L0,10 z" fill="#b85a2b"/>
    </marker>
  </defs>
  <!-- Employee + badge -->
  <rect x="10" y="16" width="250" height="170" rx="14" fill="#f7f8fa" stroke="#8a8a8a" stroke-width="2.5"/>
  <rect x="92" y="34" width="86" height="62" rx="8" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <circle cx="116" cy="59" r="11" fill="#336791"/>
  <line x1="134" y1="53" x2="168" y2="53" stroke="#336791" stroke-width="4" stroke-linecap="round"/>
  <line x1="134" y1="67" x2="162" y2="67" stroke="#e08a1e" stroke-width="4" stroke-linecap="round"/>
  <text x="135" y="128" text-anchor="middle" font-size="22" font-weight="800" fill="#262626">Employee</text>
  <text x="135" y="156" text-anchor="middle" font-size="17" fill="#555">shows staff ID card</text>
  <text x="135" y="177" text-anchor="middle" font-size="16" fill="#777">("Manager" printed on it)</text>

  <!-- Arrow 1 -->
  <line x1="264" y1="101" x2="352" y2="101" stroke="#b85a2b" stroke-width="3.5" marker-end="url(#m3)"/>
  <text x="298" y="82" text-anchor="middle" font-size="16" font-weight="700" fill="#b85a2b">Step 1</text>

  <!-- Step 1: Security desk (AuthN) -->
  <rect x="358" y="16" width="320" height="170" rx="14" fill="#eef4fa" stroke="#336791" stroke-width="3"/>
  <text x="518" y="54" text-anchor="middle" font-size="22" font-weight="800" fill="#245077">1. Security Desk</text>
  <text x="518" y="82" text-anchor="middle" font-size="18" font-weight="700" fill="#336791">Authentication (Who?)</text>
  <text x="518" y="114" text-anchor="middle" font-size="17" fill="#404040">Verifies your staff ID card</text>
  <text x="518" y="138" text-anchor="middle" font-size="17" fill="#404040">and checks live HR status</text>
  <rect x="418" y="150" width="200" height="26" rx="6" fill="#fdf0ee" stroke="#c0392b" stroke-width="1.5"/>
  <text x="518" y="168" text-anchor="middle" font-size="16" font-weight="700" fill="#a52a1d">No / bad card → 401</text>

  <!-- Arrow 2 -->
  <line x1="682" y1="101" x2="770" y2="101" stroke="#b85a2b" stroke-width="3.5" marker-end="url(#m3)"/>
  <text x="716" y="82" text-anchor="middle" font-size="16" font-weight="700" fill="#b85a2b">Step 2</text>

  <!-- Step 2: Floor access list (AuthZ) -->
  <rect x="776" y="16" width="324" height="170" rx="14" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="3"/>
  <text x="938" y="54" text-anchor="middle" font-size="22" font-weight="800" fill="#1f6b40">2. Floor Access List</text>
  <text x="938" y="82" text-anchor="middle" font-size="18" font-weight="700" fill="#2f7d4f">Authorization (Allowed?)</text>
  <text x="938" y="114" text-anchor="middle" font-size="17" fill="#404040">Checks if this known person</text>
  <text x="938" y="138" text-anchor="middle" font-size="17" fill="#404040">may enter the target floor</text>
  <rect x="838" y="150" width="200" height="26" rx="6" fill="#fff7ef" stroke="#e08a1e" stroke-width="1.5"/>
  <text x="938" y="168" text-anchor="middle" font-size="16" font-weight="700" fill="#9a4a12">Not on list → 403</text>

  <!-- Bottom two failure-mode callouts -->
  <rect x="10" y="210" width="535" height="78" rx="10" fill="#fdf0ee" stroke="#c0392b" stroke-width="2"/>
  <text x="278" y="240" text-anchor="middle" font-size="18" font-weight="800" fill="#a52a1d">Swapped order?</text>
  <text x="278" y="268" text-anchor="middle" font-size="17" fill="#404040">Floor list first = asking "what may nobody do?"</text>

  <rect x="565" y="210" width="535" height="78" rx="10" fill="#fff7ef" stroke="#e08a1e" stroke-width="2"/>
  <text x="832" y="240" text-anchor="middle" font-size="18" font-weight="800" fill="#9a4a12">Stale printed card?</text>
  <text x="832" y="268" text-anchor="middle" font-size="17" fill="#404040">Still reads "Manager" after demotion — check HR!</text>
</svg>`;

/* SVG 2 — Request pipeline: HTTP -> JwtAuthGuard -> AccessGuard -> Handler with @Public bypass & 401/403 exits. */
const pipelineSvg = () => `<svg viewBox="0 0 1110 290" width="1110" height="290" font-family="Arial">
  <defs>
    <marker id="m4" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto">
      <path d="M0,0 L10,5 L0,10 z" fill="#404040"/>
    </marker>
    <marker id="m4r" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto">
      <path d="M0,0 L10,5 L0,10 z" fill="#c0392b"/>
    </marker>
    <marker id="m4g" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto">
      <path d="M0,0 L10,5 L0,10 z" fill="#2f7d4f"/>
    </marker>
  </defs>
  <!-- @Public bypass lane on top -->
  <path d="M97,82 L97,30 L984,30 L984,76" fill="none" stroke="#2f7d4f" stroke-width="2.5" stroke-dasharray="7 5" marker-end="url(#m4g)"/>
  <rect x="420" y="13" width="260" height="34" rx="17" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2"/>
  <text x="550" y="36" text-anchor="middle" font-size="17" font-weight="800" fill="#1f6b40">@Public() skips both guards</text>

  <!-- Stage 1: HTTP Request -->
  <rect x="10" y="82" width="175" height="106" rx="12" fill="#f7f8fa" stroke="#777" stroke-width="2.5"/>
  <text x="97" y="122" text-anchor="middle" font-size="20" font-weight="800" fill="#262626">HTTP Request</text>
  <text x="97" y="150" text-anchor="middle" font-size="16" fill="#555" font-family="Menlo,monospace">Bearer &lt;jwt&gt;</text>

  <!-- Arrow 1->2 -->
  <line x1="185" y1="135" x2="236" y2="135" stroke="#404040" stroke-width="3" marker-end="url(#m4)"/>

  <!-- Stage 2: JwtAuthGuard -->
  <rect x="242" y="82" width="256" height="106" rx="12" fill="#eef4fa" stroke="#336791" stroke-width="3"/>
  <text x="370" y="114" text-anchor="middle" font-size="21" font-weight="800" fill="#245077">1. JwtAuthGuard</text>
  <text x="370" y="142" text-anchor="middle" font-size="16" fill="#404040">verify JWT (+ tokenVersion)</text>
  <text x="370" y="168" text-anchor="middle" font-size="16" font-weight="700" fill="#336791">attaches req.user</text>

  <!-- 401 exit -->
  <line x1="370" y1="188" x2="370" y2="230" stroke="#c0392b" stroke-width="3" marker-end="url(#m4r)"/>
  <rect x="252" y="236" width="236" height="44" rx="10" fill="#fdf0ee" stroke="#c0392b" stroke-width="2.5"/>
  <text x="370" y="264" text-anchor="middle" font-size="18" font-weight="800" fill="#a52a1d">401 Unauthorized</text>

  <!-- Arrow 2->3 -->
  <line x1="498" y1="135" x2="549" y2="135" stroke="#404040" stroke-width="3" marker-end="url(#m4)"/>

  <!-- Stage 3: AccessGuard -->
  <rect x="555" y="82" width="256" height="106" rx="12" fill="#fff7ef" stroke="#e08a1e" stroke-width="3"/>
  <text x="683" y="114" text-anchor="middle" font-size="21" font-weight="800" fill="#b85a2b">2. AccessGuard</text>
  <text x="683" y="142" text-anchor="middle" font-size="16" fill="#404040">reads @Roles / @CanPerm</text>
  <text x="683" y="168" text-anchor="middle" font-size="16" font-weight="700" fill="#9a4a12">checks req.user.roles</text>

  <!-- 403 exit -->
  <line x1="683" y1="188" x2="683" y2="230" stroke="#c0392b" stroke-width="3" marker-end="url(#m4r)"/>
  <rect x="578" y="236" width="210" height="44" rx="10" fill="#fdf0ee" stroke="#c0392b" stroke-width="2.5"/>
  <text x="683" y="264" text-anchor="middle" font-size="18" font-weight="800" fill="#a52a1d">403 Forbidden</text>

  <!-- Arrow 3->4 -->
  <line x1="811" y1="135" x2="862" y2="135" stroke="#404040" stroke-width="3" marker-end="url(#m4)"/>

  <!-- Stage 4: Route Handler -->
  <rect x="868" y="82" width="232" height="106" rx="12" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="3"/>
  <text x="984" y="122" text-anchor="middle" font-size="20" font-weight="800" fill="#1f6b40">Route Handler</text>
  <text x="984" y="150" text-anchor="middle" font-size="16" fill="#404040" font-family="Menlo,monospace">@CurrentUser() u</text>
  <text x="984" y="174" text-anchor="middle" font-size="16" font-weight="700" fill="#2f7d4f">→ 200 OK</text>
</svg>`;

/* SVG 3 — Controllers ask for permissions; QUYEN table decouples roles from handlers. */
const permTableSvg = () => `<svg viewBox="0 0 1110 212" width="1110" height="212" font-family="Arial">
  <defs>
    <marker id="m6" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto">
      <path d="M0,0 L10,5 L0,10 z" fill="#336791"/>
    </marker>
    <marker id="m6o" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto">
      <path d="M0,0 L10,5 L0,10 z" fill="#e08a1e"/>
    </marker>
  </defs>
  <!-- Left: Controllers -->
  <text x="175" y="20" text-anchor="middle" font-size="17" font-weight="800" fill="#245077">Controllers ask for a permission</text>
  <rect x="10" y="32" width="330" height="46" rx="9" fill="#eef4fa" stroke="#336791" stroke-width="2"/>
  <text x="175" y="61" text-anchor="middle" font-size="16" font-family="Menlo,monospace" fill="#245077">@CanPerm('room:read')</text>
  <rect x="10" y="90" width="330" height="46" rx="9" fill="#eef4fa" stroke="#336791" stroke-width="2"/>
  <text x="175" y="119" text-anchor="middle" font-size="16" font-family="Menlo,monospace" fill="#245077">@CanPerm('booking:approve')</text>
  <rect x="10" y="148" width="330" height="46" rx="9" fill="#eef4fa" stroke="#336791" stroke-width="2"/>
  <text x="175" y="177" text-anchor="middle" font-size="16" font-family="Menlo,monospace" fill="#245077">@CanPerm('room:delete')</text>

  <!-- Arrows left -> center -->
  <line x1="342" y1="55" x2="424" y2="96" stroke="#336791" stroke-width="2.5" marker-end="url(#m6)"/>
  <line x1="342" y1="113" x2="424" y2="113" stroke="#336791" stroke-width="2.5" marker-end="url(#m6)"/>
  <line x1="342" y1="171" x2="424" y2="130" stroke="#336791" stroke-width="2.5" marker-end="url(#m6)"/>

  <!-- Center: QUYEN table -->
  <rect x="430" y="38" width="275" height="150" rx="14" fill="#fff7ef" stroke="#e08a1e" stroke-width="3.5"/>
  <text x="567" y="76" text-anchor="middle" font-size="24" font-weight="800" fill="#b85a2b">QUYEN table</text>
  <text x="567" y="106" text-anchor="middle" font-size="17" font-weight="700" fill="#404040">1 place for role → perms</text>
  <text x="567" y="138" text-anchor="middle" font-size="16" fill="#1f6b40" font-weight="700">"lecturers can delete rooms"</text>
  <text x="567" y="164" text-anchor="middle" font-size="16" fill="#555">= edit 1 line, 0 controllers</text>

  <!-- Arrows right -> center -->
  <line x1="788" y1="55" x2="710" y2="96" stroke="#e08a1e" stroke-width="2.5" marker-end="url(#m6o)"/>
  <line x1="788" y1="113" x2="710" y2="113" stroke="#e08a1e" stroke-width="2.5" marker-end="url(#m6o)"/>
  <line x1="788" y1="171" x2="710" y2="130" stroke="#e08a1e" stroke-width="2.5" marker-end="url(#m6o)"/>

  <!-- Right: Roles -->
  <text x="945" y="20" text-anchor="middle" font-size="17" font-weight="800" fill="#1f6b40">Roles evolve freely</text>
  <rect x="792" y="32" width="306" height="46" rx="9" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2"/>
  <text x="945" y="61" text-anchor="middle" font-size="17" font-weight="700" fill="#1f6b40">student · 1 permission</text>
  <rect x="792" y="90" width="306" height="46" rx="9" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2"/>
  <text x="945" y="119" text-anchor="middle" font-size="17" font-weight="700" fill="#1f6b40">lecturer · 2 permissions</text>
  <rect x="792" y="148" width="306" height="46" rx="9" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2"/>
  <text x="945" y="177" text-anchor="middle" font-size="17" font-weight="700" fill="#1f6b40">admin · 4 permissions</text>
</svg>`;

/* SVG 4 — Decision flow inside AccessGuard. */
const accessDecisionSvg = () => `<svg viewBox="0 0 1110 162" width="1110" height="162" font-family="Arial">
  <defs>
    <marker id="m8" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto">
      <path d="M0,0 L10,5 L0,10 z" fill="#404040"/>
    </marker>
    <marker id="m8g" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto">
      <path d="M0,0 L10,5 L0,10 z" fill="#2f7d4f"/>
    </marker>
    <marker id="m8r" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto">
      <path d="M0,0 L10,5 L0,10 z" fill="#c0392b"/>
    </marker>
  </defs>
  <!-- Box 1: Public -->
  <rect x="10" y="12" width="230" height="72" rx="10" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="125" y="42" text-anchor="middle" font-size="18" font-weight="800" fill="#1f6b40">1. @Public()?</text>
  <text x="125" y="68" text-anchor="middle" font-size="16" fill="#555">handler before class</text>
  <line x1="125" y1="84" x2="125" y2="112" stroke="#2f7d4f" stroke-width="2.5" marker-end="url(#m8g)"/>
  <rect x="40" y="116" width="170" height="36" rx="8" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2"/>
  <text x="125" y="140" text-anchor="middle" font-size="16" font-weight="800" fill="#1f6b40">Yes → allow</text>

  <!-- Arrow 1->2 -->
  <line x1="240" y1="48" x2="294" y2="48" stroke="#404040" stroke-width="2.5" marker-end="url(#m8)"/>
  <text x="267" y="38" text-anchor="middle" font-size="16" fill="#666">No</text>

  <!-- Box 2: Roles -->
  <rect x="300" y="12" width="240" height="72" rx="10" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <text x="420" y="42" text-anchor="middle" font-size="18" font-weight="800" fill="#245077">2. @Roles()?</text>
  <text x="420" y="68" text-anchor="middle" font-size="16" fill="#555">match user.roles</text>
  <line x1="420" y1="84" x2="420" y2="112" stroke="#c0392b" stroke-width="2.5" marker-end="url(#m8r)"/>
  <rect x="315" y="116" width="210" height="36" rx="8" fill="#fdf0ee" stroke="#c0392b" stroke-width="2"/>
  <text x="420" y="140" text-anchor="middle" font-size="16" font-weight="800" fill="#a52a1d">Miss → 403 Role</text>

  <!-- Arrow 2->3 -->
  <line x1="540" y1="48" x2="594" y2="48" stroke="#404040" stroke-width="2.5" marker-end="url(#m8)"/>
  <text x="567" y="38" text-anchor="middle" font-size="16" fill="#666">OK</text>

  <!-- Box 3: CanPerm -->
  <rect x="600" y="12" width="250" height="72" rx="10" fill="#fff7ef" stroke="#e08a1e" stroke-width="2.5"/>
  <text x="725" y="42" text-anchor="middle" font-size="18" font-weight="800" fill="#b85a2b">3. @CanPerm()?</text>
  <text x="725" y="68" text-anchor="middle" font-size="16" fill="#555">lookup QUYEN[role]</text>
  <line x1="725" y1="84" x2="725" y2="112" stroke="#c0392b" stroke-width="2.5" marker-end="url(#m8r)"/>
  <rect x="615" y="116" width="220" height="36" rx="8" fill="#fdf0ee" stroke="#c0392b" stroke-width="2"/>
  <text x="725" y="140" text-anchor="middle" font-size="16" font-weight="800" fill="#a52a1d">Miss → 403 Perm</text>

  <!-- Arrow 3->4 -->
  <line x1="850" y1="48" x2="904" y2="48" stroke="#2f7d4f" stroke-width="2.5" marker-end="url(#m8g)"/>
  <text x="877" y="38" text-anchor="middle" font-size="16" fill="#1f6b40">OK</text>

  <!-- Box 4: Allow -->
  <rect x="910" y="12" width="190" height="72" rx="10" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="3"/>
  <text x="1005" y="44" text-anchor="middle" font-size="20" font-weight="800" fill="#1f6b40">return true</text>
  <text x="1005" y="70" text-anchor="middle" font-size="16" fill="#555">enter handler</text>
</svg>`;

/* SVG 5 — Guard order comparison: right order vs reversed (TypeError -> 500). */
const guardOrderSvg = () => `<svg viewBox="0 0 1110 184" width="1110" height="184" font-family="Arial">
  <defs>
    <marker id="m11g" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto">
      <path d="M0,0 L10,5 L0,10 z" fill="#2f7d4f"/>
    </marker>
    <marker id="m11r" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto">
      <path d="M0,0 L10,5 L0,10 z" fill="#c0392b"/>
    </marker>
  </defs>
  <!-- Correct row -->
  <rect x="10" y="10" width="1090" height="74" rx="12" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="30" y="54" font-size="20" font-weight="800" fill="#1f6b40">✓ Right</text>
  <rect x="140" y="22" width="235" height="50" rx="8" fill="#fff" stroke="#336791" stroke-width="2"/>
  <text x="257" y="53" text-anchor="middle" font-size="18" font-weight="700" fill="#245077">1. JwtAuthGuard</text>
  <line x1="377" y1="47" x2="452" y2="47" stroke="#2f7d4f" stroke-width="3" marker-end="url(#m11g)"/>
  <text x="415" y="36" text-anchor="middle" font-size="16" font-weight="700" fill="#1f6b40">sets user</text>
  <rect x="458" y="22" width="235" height="50" rx="8" fill="#fff" stroke="#e08a1e" stroke-width="2"/>
  <text x="575" y="53" text-anchor="middle" font-size="18" font-weight="700" fill="#b85a2b">2. AccessGuard</text>
  <line x1="695" y1="47" x2="758" y2="47" stroke="#2f7d4f" stroke-width="3" marker-end="url(#m11g)"/>
  <rect x="764" y="22" width="316" height="50" rx="8" fill="#2f7d4f"/>
  <text x="922" y="53" text-anchor="middle" font-size="18" font-weight="800" fill="#fff">200 OK · 401 · 403</text>

  <!-- Reversed row -->
  <rect x="10" y="100" width="1090" height="74" rx="12" fill="#fdf0ee" stroke="#c0392b" stroke-width="2.5"/>
  <text x="30" y="144" font-size="20" font-weight="800" fill="#a52a1d">✗ Wrong</text>
  <rect x="140" y="112" width="235" height="50" rx="8" fill="#fff" stroke="#c0392b" stroke-width="2"/>
  <text x="257" y="143" text-anchor="middle" font-size="18" font-weight="700" fill="#a52a1d">1. AccessGuard</text>
  <line x1="377" y1="137" x2="452" y2="137" stroke="#c0392b" stroke-width="3" marker-end="url(#m11r)"/>
  <text x="415" y="126" text-anchor="middle" font-size="16" font-weight="700" fill="#a52a1d">no user!</text>
  <rect x="458" y="112" width="255" height="50" rx="8" fill="#fff" stroke="#c0392b" stroke-width="2"/>
  <text x="585" y="143" text-anchor="middle" font-size="16" font-family="Menlo,monospace" font-weight="700" fill="#a52a1d">undefined.roles</text>
  <line x1="715" y1="137" x2="758" y2="137" stroke="#c0392b" stroke-width="3" marker-end="url(#m11r)"/>
  <rect x="764" y="112" width="316" height="50" rx="8" fill="#c0392b"/>
  <text x="922" y="143" text-anchor="middle" font-size="18" font-weight="800" fill="#fff">500 TypeError (all routes!)</text>
</svg>`;

/* SVG 6 — Stale JWT timeline: 08:00 login -> 08:05 demote -> 08:06 replay old token (200 vs 401). */
const staleJwtTimeline = () => `<svg viewBox="0 0 1110 318" width="1110" height="318" font-family="Arial">
  <defs>
    <marker id="m13" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto">
      <path d="M0,0 L10,5 L0,10 z" fill="#404040"/>
    </marker>
    <marker id="m13r" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto">
      <path d="M0,0 L10,5 L0,10 z" fill="#c0392b"/>
    </marker>
    <marker id="m13g" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto">
      <path d="M0,0 L10,5 L0,10 z" fill="#2f7d4f"/>
    </marker>
  </defs>
  <!-- Main timeline spine -->
  <line x1="36" y1="158" x2="612" y2="158" stroke="#bfbfbf" stroke-width="5"/>

  <!-- 08:00 -->
  <circle cx="132" cy="158" r="14" fill="#336791" stroke="#fff" stroke-width="3"/>
  <text x="132" y="128" text-anchor="middle" font-size="22" font-weight="800" fill="#245077">08:00</text>
  <rect x="10" y="182" width="244" height="114" rx="12" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <text x="132" y="210" text-anchor="middle" font-size="18" font-weight="800" fill="#245077">Lecturer #2 logs in</text>
  <text x="132" y="236" text-anchor="middle" font-size="16" fill="#404040">Gets 15-minute JWT:</text>
  <text x="132" y="262" text-anchor="middle" font-size="16" font-family="Menlo,monospace" fill="#336791">roles:["lecturer"]</text>
  <text x="132" y="284" text-anchor="middle" font-size="16" font-family="Menlo,monospace" fill="#336791">ver: 1</text>

  <!-- 08:05 -->
  <circle cx="398" cy="158" r="14" fill="#e08a1e" stroke="#fff" stroke-width="3"/>
  <text x="398" y="128" text-anchor="middle" font-size="22" font-weight="800" fill="#b85a2b">08:05</text>
  <rect x="274" y="182" width="248" height="114" rx="12" fill="#fff7ef" stroke="#e08a1e" stroke-width="2.5"/>
  <text x="398" y="210" text-anchor="middle" font-size="18" font-weight="800" fill="#b85a2b">Admin demotes #2</text>
  <text x="398" y="236" text-anchor="middle" font-size="16" fill="#404040">DB row updated:</text>
  <text x="398" y="262" text-anchor="middle" font-size="16" font-family="Menlo,monospace" fill="#b85a2b">roles:["student"]</text>
  <text x="398" y="284" text-anchor="middle" font-size="16" font-family="Menlo,monospace" fill="#b85a2b">tokenVersion: 2</text>

  <!-- 08:06 Fork -->
  <circle cx="612" cy="158" r="14" fill="#404040" stroke="#fff" stroke-width="3"/>
  <text x="612" y="128" text-anchor="middle" font-size="22" font-weight="800" fill="#262626">08:06</text>
  <text x="612" y="198" text-anchor="middle" font-size="16" font-weight="700" fill="#404040">Replays old JWT</text>
  <text x="612" y="220" text-anchor="middle" font-size="16" font-family="Menlo,monospace" fill="#666">approve #6</text>

  <!-- Upper branch: Trust token (BAD) -->
  <path d="M626,154 L712,154 L712,79 L742,79" fill="none" stroke="#c0392b" stroke-width="3.5" marker-end="url(#m13r)"/>
  <rect x="748" y="18" width="352" height="122" rx="12" fill="#fdf0ee" stroke="#c0392b" stroke-width="3"/>
  <text x="924" y="48" text-anchor="middle" font-size="19" font-weight="800" fill="#a52a1d">✗ Default: trust token claims</text>
  <text x="924" y="76" text-anchor="middle" font-size="16" fill="#404040">Guard sees old roles:["lecturer"]</text>
  <text x="924" y="102" text-anchor="middle" font-size="18" font-weight="800" fill="#c0392b">→ 200 {"daDuyet":6}</text>
  <text x="924" y="126" text-anchor="middle" font-size="16" fill="#666">keeps approving for up to 15 min!</text>

  <!-- Lower branch: Check DB tokenVersion (GOOD) -->
  <path d="M626,162 L712,162 L712,237 L742,237" fill="none" stroke="#2f7d4f" stroke-width="3.5" marker-end="url(#m13g)"/>
  <rect x="748" y="176" width="352" height="122" rx="12" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="3"/>
  <text x="924" y="206" text-anchor="middle" font-size="19" font-weight="800" fill="#1f6b40">✓ VAI_TRO=csdl: check DB</text>
  <text x="924" y="234" text-anchor="middle" font-size="16" fill="#404040">DB tokenVersion (2) ≠ token ver (1)</text>
  <text x="924" y="260" text-anchor="middle" font-size="18" font-weight="800" fill="#1f6b40">→ 401 Phiên đã bị thu hồi</text>
  <text x="924" y="284" text-anchor="middle" font-size="16" fill="#555">revoked on the very next request</text>
</svg>`;

/* SVG 7 — Cash App incident timeline (offboarding -> download -> SEC filing). */
const cashAppTimelineSvg = () => `<svg viewBox="0 0 1110 98" width="1110" height="98" font-family="Arial">
  <defs>
    <marker id="m15r" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto">
      <path d="M0,0 L10,5 L0,10 z" fill="#c0392b"/>
    </marker>
    <marker id="m15o" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto">
      <path d="M0,0 L10,5 L0,10 z" fill="#b85a2b"/>
    </marker>
  </defs>
  <rect x="10" y="10" width="276" height="78" rx="12" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <text x="148" y="42" text-anchor="middle" font-size="19" font-weight="800" fill="#245077">1. Employment ends</text>
  <text x="148" y="69" text-anchor="middle" font-size="16" fill="#404040">role should end immediately</text>

  <line x1="288" y1="49" x2="408" y2="49" stroke="#c0392b" stroke-width="3" stroke-dasharray="6 4" marker-end="url(#m15r)"/>
  <text x="342" y="34" text-anchor="middle" font-size="16" font-weight="800" fill="#a52a1d">still active!</text>

  <rect x="414" y="10" width="286" height="78" rx="12" fill="#fdf0ee" stroke="#c0392b" stroke-width="3"/>
  <text x="557" y="42" text-anchor="middle" font-size="19" font-weight="800" fill="#a52a1d">2. 10 Dec 2021</text>
  <text x="557" y="69" text-anchor="middle" font-size="16" fill="#404040">internal reports downloaded</text>

  <line x1="702" y1="49" x2="818" y2="49" stroke="#b85a2b" stroke-width="3" marker-end="url(#m15o)"/>
  <text x="754" y="34" text-anchor="middle" font-size="16" font-weight="700" fill="#9a4a12">4 mo later</text>

  <rect x="824" y="10" width="276" height="78" rx="12" fill="#fff7ef" stroke="#e08a1e" stroke-width="2.5"/>
  <text x="962" y="42" text-anchor="middle" font-size="19" font-weight="800" fill="#9a4a12">3. 4 Apr 2022 (SEC)</text>
  <text x="962" y="69" text-anchor="middle" font-size="16" fill="#404040">~8.2M customers contacted</text>
</svg>`;

/* SVG 8 — Startup audit loop catching undeclared routes before the port opens. */
const startupScanSvg = () => `<svg viewBox="0 0 1110 210" width="1110" height="210" font-family="Arial">
  <defs>
    <marker id="m16" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto">
      <path d="M0,0 L10,5 L0,10 z" fill="#b85a2b"/>
    </marker>
    <marker id="m16g" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto">
      <path d="M0,0 L10,5 L0,10 z" fill="#2f7d4f"/>
    </marker>
    <marker id="m16r" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto">
      <path d="M0,0 L10,5 L0,10 z" fill="#c0392b"/>
    </marker>
  </defs>
  <!-- Step 1 -->
  <rect x="10" y="16" width="210" height="98" rx="12" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <text x="115" y="55" text-anchor="middle" font-size="18" font-weight="800" fill="#245077">DiscoveryService</text>
  <text x="115" y="86" text-anchor="middle" font-size="16" font-family="Menlo,monospace" fill="#555">getControllers()</text>

  <line x1="220" y1="65" x2="254" y2="65" stroke="#b85a2b" stroke-width="3" marker-end="url(#m16)"/>

  <!-- Step 2 -->
  <rect x="260" y="16" width="218" height="98" rx="12" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <text x="369" y="55" text-anchor="middle" font-size="18" font-weight="800" fill="#245077">MetadataScanner</text>
  <text x="369" y="86" text-anchor="middle" font-size="16" font-family="Menlo,monospace" fill="#555">getAllMethodNames()</text>

  <line x1="478" y1="65" x2="512" y2="65" stroke="#b85a2b" stroke-width="3" marker-end="url(#m16)"/>

  <!-- Step 3 -->
  <rect x="518" y="16" width="210" height="98" rx="12" fill="#fff7ef" stroke="#e08a1e" stroke-width="2.5"/>
  <text x="623" y="48" text-anchor="middle" font-size="18" font-weight="800" fill="#b85a2b">Is it a route?</text>
  <text x="623" y="76" text-anchor="middle" font-size="16" font-family="Menlo,monospace" fill="#555">PATH_METADATA</text>
  <text x="623" y="100" text-anchor="middle" font-size="16" fill="#777">skip helper methods</text>

  <line x1="728" y1="65" x2="762" y2="65" stroke="#b85a2b" stroke-width="3" marker-end="url(#m16)"/>

  <!-- Step 4 -->
  <rect x="768" y="16" width="332" height="98" rx="12" fill="#fff7ef" stroke="#e08a1e" stroke-width="3"/>
  <text x="934" y="48" text-anchor="middle" font-size="18" font-weight="800" fill="#b85a2b">Has access decorator?</text>
  <text x="934" y="76" text-anchor="middle" font-size="16" font-family="Menlo,monospace" fill="#404040">@Public | @Roles | @CanPerm</text>
  <text x="934" y="100" text-anchor="middle" font-size="16" fill="#666">checked on handler &amp; class</text>

  <!-- Branches below Step 4 -->
  <path d="M800,114 L800,146" stroke="#2f7d4f" stroke-width="3" marker-end="url(#m16g)"/>
  <rect x="682" y="152" width="218" height="46" rx="10" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="791" y="181" text-anchor="middle" font-size="17" font-weight="800" fill="#1f6b40">All declared → boot!</text>

  <path d="M1008,114 L1008,146" stroke="#c0392b" stroke-width="3" marker-end="url(#m16r)"/>
  <rect x="916" y="152" width="184" height="46" rx="10" fill="#fdf0ee" stroke="#c0392b" stroke-width="2.5"/>
  <text x="1008" y="181" text-anchor="middle" font-size="17" font-weight="800" fill="#a52a1d">Missing → exit 1</text>

  <!-- Left note under steps 1-3 -->
  <rect x="10" y="152" width="654" height="46" rx="10" fill="#f7f8fa" stroke="#bfbfbf" stroke-width="1.5"/>
  <text x="337" y="181" text-anchor="middle" font-size="17" fill="#404040">Runs in <tspan font-family="Menlo,monospace" fill="#245077" font-weight="700">onApplicationBootstrap()</tspan> before the port opens</text>
</svg>`;

/* Crisp 1-color stroke icons for icards. */
const icOrder = iconSvg('<path d="M8 6h13M8 12h13M8 18h13M3 6h.01M3 12h.01M3 18h.01"/>', '#336791');
const icClock = iconSvg('<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>', '#e08a1e');
const icEyeOff = iconSvg('<path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/><path d="M12 8v4m0 4h.01"/>', '#c0392b');
const icCal = iconSvg('<rect x="3" y="4" width="18" height="18" rx="2"/><path d="M16 2v4M8 2v4M3 10h18"/>', '#336791');
const icUsers = iconSvg('<path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/>', '#c0392b');
const icKey = iconSvg('<circle cx="7.5" cy="15.5" r="4.5"/><path d="M21 2l-9.6 9.6M15.5 7.5l3 3"/>', '#e08a1e');

export const slides = lamDeck({ chuong: 'Chapter 7 — Authentication and…', bai: '7.3' }, [
  {
    cover: true,
    t: 'Global auth with @Public(),<br>@Roles() &amp; AccessGuard',
    sub: 'Who you are, then what you may do —<br>in that order, everywhere.',
  },

  {
    t: 'What you will get from this lesson',
    body: `
<ul style="font-size:22px;gap:5px">
<li>Separate <b>authentication</b> (${c('JwtAuthGuard')} → 401) from <b>authorization</b> (${c('AccessGuard')} → 403) globally</li>
<li>Replace scattered ${c('@Roles()')} checks with <b>permissions</b> (${c('@CanPerm()')}) backed by one ${c('QUYEN')} table</li>
<li>Prevent <b>stale JWT roles</b> after demotion using live DB checks and ${c('tokenVersion')}</li>
<li>Make <b>undeclared routes</b> impossible by failing fast at startup (or returning 403)</li>
</ul>
${box('Building on Lesson 3.4', `Lesson 3.4 built global ${c('APP_GUARD')}, ${c('@Public()')}, and ${c('@Roles()')} with API keys. Switching to <b>JWT</b> introduces three new production problems:`, 'lam')}
${icards([
  [icOrder, '1. Guard order', 'Global guards run in <b>providers</b> order — swap them and every protected route breaks.'],
  [icClock, '2. Stale claims', 'Roles copied into a JWT stay valid after a user is demoted until expiry.'],
  [icEyeOff, '3. Undeclared routes', 'A route without any access decorator stays open to <b>every</b> logged-in user.'],
], 3, { fs: 18 })}`,
  },

  {
    t: 'Everyday analogy: ID card &amp; access list',
    body: `
${securityDesk()}
${two(
  box('Authentication — who are you?', 'The security desk checks your <b>staff ID card</b> first. No card or a fake card stops you at the lobby (<b>401</b>).', 'lam'),
  box('Authorization — what may you do?', 'Only after knowing who you are does the guard check the <b>floor access list</b>. Wrong floor → denied (<b>403</b>).', 'xanh'),
)}`,
  },

  {
    t: 'The request pipeline: AuthN → AuthZ',
    body: `
${pipelineSvg()}
${two(
  box('401 Unauthorized (unknown caller)', `Thrown by ${c('JwtAuthGuard')}: missing ${c('Bearer')} header, invalid/expired JWT, or revoked ${c('tokenVersion')}.`, 'do2'),
  box('403 Forbidden (known, not allowed)', `Thrown by ${c('AccessGuard')}: identity is verified, but ${c('req.user.roles')} lacks the required role or permission.`, ''),
)}`,
  },

  {
    t: 'Decorators &amp; one permission table',
    body: `
${ts(`export const Public = Reflector.createDecorator<boolean>({ transform: () => true });
export const Roles = Reflector.createDecorator<Role[]>();
export const CanPerm = Reflector.createDecorator<Perm>();
export const CurrentUser = createParamDecorator(
  (_: unknown, ctx: ExecutionContext): NguoiDung => ctx.switchToHttp().getRequest().user,
);
// One single place stating which role holds which permissions
const QUYEN: Record<Role, Perm[]> = {
  student: ['room:read'],
  lecturer: ['room:read', 'booking:approve'],
  admin: ['room:read', 'room:delete', 'booking:approve', 'report:read'],
};`, { sm: true, hl: [1, 3, 8] })}
${bang(
  ['Role', 'room:read', 'booking:approve', 'room:delete', 'report:read'],
  [
    ['student', '<span class="xanh">✓</span>', '—', '—', '—'],
    ['lecturer', '<span class="xanh">✓</span>', '<span class="xanh">✓</span>', '—', '—'],
    ['admin', '<span class="xanh">✓</span>', '<span class="xanh">✓</span>', '<span class="xanh">✓</span>', '<span class="xanh">✓</span>'],
  ],
  { co: 19, crit: true },
)}`,
  },

  {
    t: 'Why permissions beat roles in controllers',
    body: `
${permTableSvg()}
${vsd(
  `<p style="font-size:19px;margin:0"><b>Roles hardcoded on handlers:</b></p>
<p style="font-size:18px;margin:6px 0 0">${c("@Roles(['admin', 'lecturer'])")} repeated across dozens of routes. When the faculty lets lecturers delete rooms, you must hunt through every controller — missing one is a security bug.</p>`,
  `<p style="font-size:19px;margin:0"><b>Permissions at call sites + one table:</b></p>
<p style="font-size:18px;margin:6px 0 0">Controllers ask for ${c("@CanPerm('booking:approve')")}. Role rules live in ${c('QUYEN')}. Keep ${c("@Roles(['admin'])")} only for rare cases where the role itself is the rule (e.g. an admin-only screen).</p>`,
  '✗ Hardcoded roles everywhere',
  '✓ Permissions + single QUYEN table',
)}`,
  },

  {
    t: 'Global guard 1: JwtAuthGuard',
    body: `
${ts(`// @Injectable() class JwtAuthGuard implements CanActivate (jwt, reflector, users)
async canActivate(ctx: ExecutionContext) {
  if (this.reflector.getAllAndOverride(Public, [ctx.getHandler(), ctx.getClass()])) return true;
  const req = ctx.switchToHttp().getRequest();
  const token = /^Bearer (.+)$/.exec(req.headers.authorization ?? '')?.[1];
  const p = token && (await this.jwt.verifyAsync(token).catch(() => null));
  if (!p) throw new UnauthorizedException();
  const id = Number(p.sub);
  if (process.env.VAI_TRO === 'csdl') {           // fix A: read live role from DB each request
    const u = this.users.ds.get(id);
    if (!u || u.tokenVersion !== p.ver) throw new UnauthorizedException('Phiên đã bị thu hồi');
    req.user = { id, roles: u.roles };
  } else req.user = { id, roles: p.roles };       // default: trust role written in the token
  return true; }`, { sm: true, hl: [3, 7, 9, 11] })}
${two(
  box('Default mode (stateless)', `Trusts ${c('p.roles')} inside the signed JWT — zero DB reads, but stale after a role change.`, ''),
  box('VAI_TRO=csdl mode (live check)', `Fetches user ${c('u')} by PK, compares ${c('u.tokenVersion !== p.ver')}, and attaches current ${c('u.roles')}.`, 'xanh'),
)}`,
  },

  {
    t: 'Global guard 2: AccessGuard',
    body: `
${ts(`// @Injectable() class AccessGuard implements CanActivate (reflector injected)
canActivate(ctx: ExecutionContext) {
  const dich = [ctx.getHandler(), ctx.getClass()];
  if (this.reflector.getAllAndOverride(Public, dich)) return true;
  const user: NguoiDung = ctx.switchToHttp().getRequest().user;
  const roles = this.reflector.getAllAndOverride(Roles, dich);
  const perm = this.reflector.getAllAndOverride(CanPerm, dich);
  if (roles && !roles.some((r) => user.roles.includes(r)))
    throw new ForbiddenException(\`Cần vai trò \${roles.join('/')}\`);
  if (perm && !user.roles.some((r) => QUYEN[r].includes(perm)))
    throw new ForbiddenException(\`Cần quyền \${perm}\`);
  return true;
}`, { sm: true, hl: [4, 5, 8, 10] })}
${accessDecisionSvg()}`,
  },

  {
    t: 'Wiring controllers &amp; APP_GUARD order',
    body: `
${two(
  cot(
    ts(`@Controller()
class AppController {
  @Get('health') @Public()
  health() { return 'ok'; }
  @Get('rooms') @CanPerm('room:read')
  rooms(@CurrentUser() u: NguoiDung) { … }
  @Delete('rooms/:id') @CanPerm('room:delete')
  xoa(@Param('id', ParseIntPipe) id: number) { … }
  @Patch('bookings/:id/approve')
  @CanPerm('booking:approve') duyet(…) { … }
  @Get('reports') @Roles(['admin']) bao() { … }
  @Patch('admin/users/:id/demote') @Roles(['admin'])
  ha(…) { u.roles=['student']; u.tokenVersion++; }
}`, { sm: true, hl: [3, 6, 13] }),
  ),
  cot(
    ts(`const THU_TU = process.env.THU_TU === 'nguoc'
  ? [AccessGuard, JwtAuthGuard]
  : [JwtAuthGuard, AccessGuard];

@Module({
  imports: [JwtModule.register({ … })], // 15m
  controllers: [AppController],
  providers: [UsersRepo, ...THU_TU.map(
    (g) => ({ provide: APP_GUARD, useClass: g }),
  )],
})`, { sm: true, hl: [3, 9] }),
    box('Order &amp; @CurrentUser()', `Global guards run in exact ${c('providers')} array order. ${c('@CurrentUser()')} hands the route the ${c('req.user')} attached by guard #1.`, 'lam'),
  ),
)}`,
  },

  {
    t: 'Live run: 200, 401 and 403 in action',
    body: `
${termHttp(`$ node dist/b73/rbac.js
GET /health                    -      → 200 ok
GET /rooms                     -      → 401 {"message":"Unauthorized"}
GET /rooms                     sv     → 200 {"xem":"Lab 401, Lab 402","boi":3}
DELETE /rooms/1                sv     → 403 {"message":"Cần quyền room:delete","error":"Forbidden"}
PATCH /bookings/5/approve      sv     → 403 {"message":"Cần quyền booking:approve","error":"Forbidden"}
PATCH /bookings/5/approve      gv     → 200 {"daDuyet":5}
GET /reports                   gv     → 403 {"message":"Cần vai trò admin","error":"Forbidden"}
DELETE /rooms/1                admin  → 200 {"daXoa":1}`, { sm: true, hl: [3, 5, 6, 8] })}
${bang(
  ['Status', 'Example in real run', 'Which guard answered', 'Meaning'],
  [
    ['<span class="xanh">200 OK</span>', 'anon → /health · gv → approve · admin → delete', 'Both passed (or @Public)', 'Valid identity &amp; allowed'],
    ['<span class="do">401</span>', 'anon → GET /rooms', 'JwtAuthGuard', 'We do not know who you are'],
    ['<span style="color:#b85a2b;font-weight:700">403</span>', 'sv → delete/approve · gv → /reports', 'AccessGuard', 'We know you — not allowed'],
  ],
  { co: 18, crit: true },
)}`,
  },

  {
    t: 'Trap 1: global guards in the wrong order',
    body: `
${guardOrderSvg()}
${termHttp(`$ THU_TU=nguoc node dist/b73/rbac.js   # AccessGuard before JwtAuthGuard
GET /health                    -      → 200 ok
[Nest] ERROR [ExceptionsHandler] TypeError: Cannot read properties of undefined (reading 'roles')
    at AccessGuard.canActivate (file:///home/sv/app/dist/b73/rbac.js:79:27)
GET /rooms                     -      → 500 {"statusCode":500,"message":"Internal server error"}
GET /rooms                     sv     → 500 {"statusCode":500,"message":"Internal server error"}
… (same TypeError logged on all 7 protected requests)
GET /reports                   gv     → 500 {"statusCode":500,"message":"Internal server error"}
DELETE /rooms/1                admin  → 500 {"statusCode":500,"message":"Internal server error"}`, { sm: true, hl: [3, 5, 9] })}
<p style="font-size:20px;margin:0">With ${c('AccessGuard')} first, ${c('req.user')} is missing — only ${c('/health')} (${c('@Public()')}) survives; even <b>admin</b> gets 500.</p>`,
  },

  {
    t: 'Why crashing with 500 was actually lucky',
    body: `
${bang(
  ['Code in AccessGuard', 'Result when guard order is flipped', 'Impact'],
  [
    [c('user.roles.includes(r)'), '<b>500 TypeError</b> on every protected route', '<span class="xanh">Loud — fixed in minutes</span>'],
    [c('user?.roles ?? []'), '<b>403 Forbidden</b> for every caller (incl. admin)', '<span style="color:#b85a2b;font-weight:700">Silent — hard to diagnose</span>'],
    [c('if (!user) return true'), '<b>200 OK</b> for unauthenticated requests', '<span class="do">Critical — total auth bypass!</span>'],
  ],
  { co: 18, crit: true, hl: [2] },
)}
${vsd(
  `<ul style="font-size:18px;margin:0">
<li>${c('user?.roles ?? []')} hides the broken guard order behind a mysterious <b>403 for everyone</b>.</li>
<li>${c('if (!user) return true')} silently <b>opens every protected route</b> to anonymous callers!</li>
</ul>`,
  `<ul style="font-size:18px;margin:0">
<li>Keep both ${c('APP_GUARD')} entries together in ${c('AppModule')}: ${c('[JwtAuthGuard, AccessGuard]')}.</li>
<li>Pin the order with an automated test (<b>Lab 7.6</b>): anon → 401, wrong role → 403, valid → 200.</li>
</ul>`,
  '✗ Quiet workarounds (dangerous)',
  '✓ Structural fix (safe)',
)}
${box('Security principle: fail loud on miswiring', `A loud <b>500</b> in development gets caught and fixed immediately. Quiet fallbacks turn a one-line wiring mistake into a silent outage — or a production auth bypass.`, 'do2')}`,
  },

  {
    t: 'Trap 2: a role in a JWT is a photograph',
    body: `
${staleJwtTimeline()}
${box('Why a JWT goes stale', 'A JWT is signed at login time — the server cannot reach into a client’s browser to edit a token already issued. It is a <b>photograph</b> of the past, not a live database query.', 'lam')}`,
  },

  {
    t: 'Stale token: real run &amp; revocation trade-offs',
    body: `
${term(`$ KICH=ha-vai-tro node dist/b73/rbac.js
PATCH /bookings/5/approve      gv     → 200 {"daDuyet":5}
PATCH /admin/users/2/demote    admin  → 200 {"id":2,"roles":["student"]}
PATCH /bookings/6/approve      gv     → 200 {"daDuyet":6}
$ KICH=ha-vai-tro VAI_TRO=csdl node dist/b73/rbac.js
PATCH /bookings/5/approve      gv     → 200 {"daDuyet":5}
PATCH /admin/users/2/demote    admin  → 200 {"id":2,"roles":["student"]}
PATCH /bookings/6/approve      gv     → 401 {"message":"Phiên đã bị thu hồi","error":"Unauthorized"}`, { sm: true, hl: [4, 8] })}
${bang(
  ['Approach', 'Revocation delay', 'Cost per request'],
  [
    ['Role in token only', 'Up to the token lifetime (15 min)', 'None'],
    ['Shorter access token (2–5 min) + refresh', 'A few minutes', 'More refresh calls'],
    ['tokenVersion / live role from DB (or cache)', 'Immediate (next request)', '1 indexed lookup (or short cache)'],
  ],
  { co: 18, crit: true, hl: [2] },
)}
<p style="font-size:19px;margin:0"><b>Milestone 7</b> picks row 3: one primary-key lookup is cheap compared with a demoted lecturer approving bookings.</p>`,
  },

  {
    t: 'Real incident: Cash App (December 2021)',
    body: `
${cashAppTimelineSvg()}
${icards([
  [icCal, 'Former employee access', 'Downloaded internal reports on <b>10 Dec 2021</b> after employment ended; Block (parent company) filed with the SEC in April 2022.'],
  [icUsers, '~8.2 million customers', 'Reports held full names, brokerage account numbers, and for some customers portfolio value and holdings.'],
  [icKey, 'Access outlived the role', 'Block declined to say why access remained open — the exact failure we just measured with a stale token.'],
], 3, { fs: 18 })}
${two(
  box('Attacker / insider angle', 'When someone leaves a team or is demoted, any lingering session or stale token claim lets them keep exporting sensitive data until it expires — or indefinitely if never revoked.', 'do2'),
  box('Engineering defense in your API', `Verify ${c('tokenVersion')} and account status against live storage (or a short-lived cache). Removing a role or deactivating an account must take effect on the <b>next request</b>.`, 'xanh'),
)}`,
  },

  {
    t: 'Trap 3 &amp; Exercise: catch undeclared routes',
    body: `
<p style="font-size:21px;margin:0"><b>"Closed by default"</b> in Lesson 3.4 only meant <i>authenticated</i> by default — a new route without ${c('@Public')}, ${c('@Roles')}, or ${c('@CanPerm')} is still <b>open to every logged-in user</b>!</p>
${startupScanSvg()}
${box('Exercise (20 min)', `At startup (${c('OnApplicationBootstrap')}), scan every controller route and list any route that declares <b>none</b> of ${c('@Public')}, ${c('@Roles')}, or ${c('@CanPerm')} — then refuse to boot.<br><b>Hint:</b> ${c('DiscoveryService')}, ${c('MetadataScanner')}, and ${c('PATH_METADATA')}.`, 'lam')}`,
  },

  {
    t: 'Exercise solution: fail fast at startup',
    body: `
${runTs(
  `onApplicationBootstrap() { const thieu: string[] = [];
  for (const w of this.disc.getControllers()) {
    const proto = Object.getPrototypeOf(w.instance);
    for (const ten of this.scan.getAllMethodNames(proto)) {
      const h = proto[ten], dich = [h, w.metatype as Function];
      if (Reflect.getMetadata(PATH_METADATA, h) === undefined) continue;
      const ok = [Public, Roles, CanPerm].some(d => this.reflector.getAllAndOverride(d, dich) !== undefined);
      if (!ok) thieu.push(\`\${w.name}.\${ten}\`);
  } } if (thieu.length) throw new Error(\`Route chưa khai quyền: \${thieu.join(', ')}\`);
  console.log('mọi route đã khai quyền'); }`,
  `$ node dist/b73/bt.js; echo "exit $?"
Error: Route chưa khai quyền: ExportsController.csv
exit 1
$ SUA=1 node dist/b73/bt.js   # only RoomsController (all declared)
mọi route đã khai quyền`,
  { sm: true, hl: [6, 7, 9], hlOut: [2, 3, 5] },
)}
${box('Milestone 7 runtime alternative', `${c('ExportsController.csv')} is caught before the port opens (${c('exit 1')} fails CI). Milestone 7 variant: ${c('PermGuard')} returns <b>403</b> "Route chưa khai quyền" at runtime.`, 'xanh')}`,
  },

  {
    t: 'On the job &amp; interviewer questions',
    body: `
${two(
  cot(
    box('On the job: a real ticket', `<i>"Add role <b>HEAD_OF_DEPARTMENT</b> who can approve bookings of the whole building."</i><br><br>• <b>With ${c('QUYEN')} table:</b> 1 new row + ownership rule (Lesson 7.4).<br>• <b>With ${c('@Roles')} on 40 handlers:</b> a 40-file PR where missing 1 route is a security bug.`, ''),
    box('Week-1 OJT win', `Spot scattered ${c("@Roles(['admin', 'lecturer'])")} in an OJT repo and propose a central permission table — a classic, welcome refactor.`, 'xanh'),
  ),
  cot(
    `<div style="font-weight:800;color:#245077;font-size:21px;margin-bottom:2px">4 questions interviewers will ask</div>`,
    steps([
      `<span style="font-size:19px"><b>401 or 403?</b> 401 = not authenticated (missing/bad token); 403 = authenticated, not allowed.</span>`,
      `<span style="font-size:19px"><b>RBAC in NestJS?</b> Metadata decorator (${c('@Roles')}/${c('@CanPerm')}) + guard reading ${c('Reflector.getAllAndOverride')} vs ${c('req.user')}, registered as ${c('APP_GUARD')} after auth.</span>`,
      `<span style="font-size:19px"><b>Roles or permissions?</b> Permissions at call sites, 1 role→permission table; roles change, call sites stay stable.</span>`,
      `<span style="font-size:19px"><b>When does demotion apply?</b> Token-only: at expiry. Immediate: verify live role or ${c('tokenVersion')} per request.</span>`,
    ]),
  ),
  'r46',
)}`,
  },

  {
    t: 'Check yourself',
    to: true,
    giua: true,
    body: `
<ol>
<li>What happens if ${c('AccessGuard')} runs before ${c('JwtAuthGuard')} — and why is writing ${c('user?.roles ?? []')} worse than crashing with 500?</li>
<li>Why should controllers ask for ${c("@CanPerm('booking:approve')")} instead of ${c("@Roles(['admin', 'lecturer'])")}?</li>
<li>A lecturer is demoted 5 minutes into a 15-minute JWT. How do you revoke their access on the very next request?</li>
</ol>
${box('Answers', `1) ${c('req.user')} is undefined → 500 on every protected route; ${c('user?.roles ?? []')} hides the miswiring as a quiet 403 for everyone. 2) Roles change often; one ${c('QUYEN')} table lets you edit 1 line instead of 40 handlers. 3) Store ${c('tokenVersion')} in the DB and JWT; increment it on demotion and verify it per request in ${c('JwtAuthGuard')}.`, 'xanh')}`,
  },

  {
    t: 'Summary &amp; key terms',
    body: `
${bang(
  ['Key term', 'Meaning'],
  [
    ['Authentication / Authorization', 'Who you are (unknown → 401) / what you may do (not allowed → 403)'],
    ['Permission', 'Named action (booking:approve) checked by the guard; roles map to sets of permissions'],
    ['@CurrentUser()', 'Param decorator returning req.user attached by the authentication guard'],
    ['Guard order', 'Global APP_GUARDs run in providers-array order; authentication must come first'],
    ['Stale claim', 'A role copied into a JWT that no longer matches the live database'],
    ['tokenVersion', 'Counter in the user row &amp; JWT; increment it to kill every issued token immediately'],
  ],
  { co: 17, crit: true },
)}
<ul style="font-size:19px;gap:3px">
<li><b>JwtAuthGuard → AccessGuard</b> in ${c('providers')} · controllers ask for <b>permissions</b>, mapped in one table</li>
<li>Verify live ${c('tokenVersion')} so demotions take effect immediately · forbid <b>undeclared routes</b> (boot error or 403)</li>
</ul>
${box('Next: Lesson 7.4 — Ownership rules', 'Roles and permissions say <i>who can approve bookings</i>; next we enforce <i>which specific bookings</i> they own or manage.', 'lam')}`,
  },
]);
