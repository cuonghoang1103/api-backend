/**
 * sb-19-5 — Spring Boot · Chapter 19 · Lesson 19.5 "Form login, sessions and CSRF next to a JWT API"
 * Nguồn: ngu-canh/bai-web.html (Chapter 19 · Server-rendered pages · 19.5).
 */
import { lamDeck, java, xml, term, bang, two, box, steps, icards, iconSvg, vsd } from './_sb-chung.mjs';

export const deck = {
  key: 'sb-19-5',
  code: 'SB 19.5',
  title: 'Form login, sessions and CSRF next to a JWT API',
  sub: 'Two SecurityFilterChain beans · session cookies + CSRF · stateless JWT',
};

/* SVG 1: Everyday analogy — wristband (auto-checked) vs keycard (tapped by hand). */
const analogySvg = () => `<svg viewBox="0 0 1110 272" width="1110" height="272" font-family="Arial">
  <defs>
    <marker id="ma1" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#b85a2b"/></marker>
    <marker id="ma2" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#336791"/></marker>
  </defs>
  <rect x="8" y="6" width="530" height="260" rx="14" fill="#fff7ef" stroke="#e08a1e" stroke-width="3"/>
  <text x="273" y="40" text-anchor="middle" font-size="22" font-weight="800" fill="#b85a2b">Wristband = session cookie</text>
  <rect x="34" y="64" width="166" height="98" rx="12" fill="#fff" stroke="#e08a1e" stroke-width="2.5"/>
  <rect x="70" y="80" width="94" height="20" rx="10" fill="#e08a1e"/>
  <text x="117" y="126" text-anchor="middle" font-size="18" font-weight="700" fill="#333">On your wrist</text>
  <text x="117" y="148" text-anchor="middle" font-size="16" fill="#666">after login</text>
  <line x1="206" y1="113" x2="338" y2="113" stroke="#b85a2b" stroke-width="3.5" marker-end="url(#ma1)"/>
  <text x="272" y="92" text-anchor="middle" font-size="16" font-weight="700" fill="#b85a2b">browser sends</text>
  <text x="272" y="137" text-anchor="middle" font-size="16" font-weight="700" fill="#b85a2b">automatically</text>
  <rect x="348" y="64" width="166" height="98" rx="12" fill="#fff" stroke="#b85a2b" stroke-width="2.5"/>
  <text x="431" y="102" text-anchor="middle" font-size="19" font-weight="800" fill="#b85a2b">Every door</text>
  <text x="431" y="128" text-anchor="middle" font-size="16" fill="#555">sees the band</text>
  <text x="431" y="148" text-anchor="middle" font-size="16" fill="#555">on every request</text>
  <rect x="30" y="184" width="486" height="64" rx="10" fill="#fdf0ee" stroke="#c0392b" stroke-width="2"/>
  <text x="273" y="211" text-anchor="middle" font-size="17" font-weight="700" fill="#a52a1d">If a trickster pushes you to a side door,</text>
  <text x="273" y="235" text-anchor="middle" font-size="17" fill="#a52a1d">the wristband still gets you through → needs CSRF!</text>

  <rect x="572" y="6" width="530" height="260" rx="14" fill="#eef4fa" stroke="#336791" stroke-width="3"/>
  <text x="837" y="40" text-anchor="middle" font-size="22" font-weight="800" fill="#245077">Keycard in pocket = JWT Bearer</text>
  <rect x="598" y="64" width="166" height="98" rx="12" fill="#fff" stroke="#336791" stroke-width="2.5"/>
  <rect x="640" y="78" width="82" height="26" rx="5" fill="#336791"/>
  <text x="681" y="126" text-anchor="middle" font-size="18" font-weight="700" fill="#333">In your pocket</text>
  <text x="681" y="148" text-anchor="middle" font-size="16" fill="#666">JS holds token</text>
  <line x1="770" y1="113" x2="902" y2="113" stroke="#336791" stroke-width="3.5" marker-end="url(#ma2)"/>
  <text x="836" y="92" text-anchor="middle" font-size="16" font-weight="700" fill="#245077">JS attaches</text>
  <text x="836" y="137" text-anchor="middle" font-size="16" font-weight="700" fill="#245077">by hand</text>
  <rect x="912" y="64" width="166" height="98" rx="12" fill="#fff" stroke="#336791" stroke-width="2.5"/>
  <text x="995" y="102" text-anchor="middle" font-size="19" font-weight="800" fill="#245077">API door</text>
  <text x="995" y="128" text-anchor="middle" font-size="16" fill="#555">checks header</text>
  <text x="995" y="148" text-anchor="middle" font-size="16" fill="#555">Authorization</text>
  <rect x="594" y="184" width="486" height="64" rx="10" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2"/>
  <text x="837" y="211" text-anchor="middle" font-size="17" font-weight="700" fill="#1f6b40">If a trickster pushes you to the API door,</text>
  <text x="837" y="235" text-anchor="middle" font-size="17" fill="#1f6b40">the card stays in your pocket → no CSRF risk.</text>
</svg>`;

/* SVG 2: One app, two SecurityFilterChain beans dispatched by @Order + securityMatcher. */
const routingSvg = () => `<svg viewBox="0 0 1110 315" width="1110" height="315" font-family="Arial">
  <defs>
    <marker id="mr1" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#b85a2b"/></marker>
    <marker id="mr2" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#336791"/></marker>
  </defs>
  <rect x="10" y="100" width="198" height="114" rx="14" fill="#f5f5f5" stroke="#404040" stroke-width="2.5"/>
  <text x="109" y="146" text-anchor="middle" font-size="21" font-weight="800" fill="#262626">HTTP Request</text>
  <text x="109" y="174" text-anchor="middle" font-size="17" fill="#555">browser or</text>
  <text x="109" y="196" text-anchor="middle" font-size="17" fill="#555">API client</text>

  <line x1="208" y1="157" x2="266" y2="157" stroke="#b85a2b" stroke-width="3.5" marker-end="url(#mr1)"/>

  <rect x="272" y="80" width="236" height="154" rx="14" fill="#fffaf5" stroke="#b85a2b" stroke-width="3"/>
  <text x="390" y="120" text-anchor="middle" font-size="21" font-weight="800" fill="#b85a2b">FilterChainProxy</text>
  <text x="390" y="150" text-anchor="middle" font-size="17" fill="#404040">checks chains</text>
  <text x="390" y="174" text-anchor="middle" font-size="17" fill="#404040">in @Order</text>
  <rect x="302" y="190" width="176" height="30" rx="6" fill="#fbe9dc"/>
  <text x="390" y="211" text-anchor="middle" font-size="16" font-weight="700" fill="#9a4a12">first match wins</text>

  <path d="M508,124 L606,76" stroke="#b85a2b" stroke-width="3.5" fill="none" marker-end="url(#mr1)"/>
  <text x="550" y="86" text-anchor="middle" font-size="16" font-weight="700" fill="#b85a2b">1st</text>
  <path d="M508,190 L606,238" stroke="#336791" stroke-width="3.5" fill="none" marker-end="url(#mr2)"/>
  <text x="550" y="236" text-anchor="middle" font-size="16" font-weight="700" fill="#336791">2nd</text>

  <rect x="614" y="8" width="486" height="136" rx="14" fill="#fff7ef" stroke="#e08a1e" stroke-width="3"/>
  <rect x="632" y="20" width="112" height="30" rx="6" fill="#e08a1e"/>
  <text x="688" y="41" text-anchor="middle" font-size="17" font-weight="800" fill="#fff">@Order(1)</text>
  <text x="760" y="42" font-size="22" font-weight="800" fill="#b85a2b">admin chain (Thymeleaf)</text>
  <text x="632" y="78" font-size="16" font-family="Menlo,monospace" fill="#333">matcher: /admin/**, /login, /logout</text>
  <rect x="632" y="96" width="144" height="34" rx="8" fill="#fff" stroke="#e08a1e" stroke-width="2"/>
  <text x="704" y="118" text-anchor="middle" font-size="16" font-weight="700" fill="#9a4a12">Session cookie</text>
  <rect x="788" y="96" width="128" height="34" rx="8" fill="#fff" stroke="#e08a1e" stroke-width="2"/>
  <text x="852" y="118" text-anchor="middle" font-size="16" font-weight="700" fill="#9a4a12">Form login</text>
  <rect x="928" y="96" width="154" height="34" rx="8" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2"/>
  <text x="1005" y="118" text-anchor="middle" font-size="16" font-weight="700" fill="#1f6b40">CSRF ON ✓</text>

  <rect x="614" y="170" width="486" height="136" rx="14" fill="#eef4fa" stroke="#336791" stroke-width="3"/>
  <rect x="632" y="182" width="112" height="30" rx="6" fill="#336791"/>
  <text x="688" y="203" text-anchor="middle" font-size="17" font-weight="800" fill="#fff">@Order(2)</text>
  <text x="760" y="204" font-size="22" font-weight="800" fill="#245077">api chain (REST JSON)</text>
  <text x="632" y="240" font-size="16" font-family="Menlo,monospace" fill="#333">matcher: /api/**</text>
  <rect x="632" y="258" width="134" height="34" rx="8" fill="#fff" stroke="#336791" stroke-width="2"/>
  <text x="699" y="280" text-anchor="middle" font-size="16" font-weight="700" fill="#245077">STATELESS</text>
  <rect x="778" y="258" width="144" height="34" rx="8" fill="#fff" stroke="#336791" stroke-width="2"/>
  <text x="850" y="280" text-anchor="middle" font-size="16" font-weight="700" fill="#245077">JWT Bearer</text>
  <rect x="934" y="258" width="148" height="34" rx="8" fill="#fff" stroke="#336791" stroke-width="2"/>
  <text x="1008" y="280" text-anchor="middle" font-size="16" font-weight="700" fill="#245077">CSRF OFF</text>
</svg>`;

/* SVG 3: Shared UserDetailsService + PasswordEncoder + member table. */
const sharedAuthSvg = () => `<svg viewBox="0 0 1110 180" width="1110" height="180" font-family="Arial">
  <defs>
    <marker id="ms1" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#2f7d4f"/></marker>
    <marker id="ms2" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#336791"/></marker>
  </defs>
  <rect x="10" y="8" width="276" height="70" rx="12" fill="#fff7ef" stroke="#e08a1e" stroke-width="2.5"/>
  <text x="148" y="37" text-anchor="middle" font-size="20" font-weight="800" fill="#b85a2b">Admin form login</text>
  <text x="148" y="63" text-anchor="middle" font-size="16" font-family="Menlo,monospace" fill="#555">POST /login</text>

  <rect x="10" y="102" width="276" height="70" rx="12" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <text x="148" y="131" text-anchor="middle" font-size="20" font-weight="800" fill="#245077">REST API login</text>
  <text x="148" y="157" text-anchor="middle" font-size="16" fill="#555">milestone 10 (JWT)</text>

  <path d="M286,43 L374,77" stroke="#2f7d4f" stroke-width="3" fill="none" marker-end="url(#ms1)"/>
  <path d="M286,137 L374,103" stroke="#2f7d4f" stroke-width="3" fill="none" marker-end="url(#ms1)"/>

  <rect x="380" y="20" width="338" height="140" rx="14" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="3"/>
  <text x="549" y="51" text-anchor="middle" font-size="20" font-weight="800" fill="#1f6b40">Shared auth beans</text>
  <rect x="400" y="65" width="298" height="35" rx="7" fill="#fff" stroke="#9fd0b2" stroke-width="2"/>
  <text x="549" y="89" text-anchor="middle" font-size="17" font-family="Menlo,monospace" fill="#1f6b40">UserDetailsService</text>
  <rect x="400" y="109" width="298" height="35" rx="7" fill="#fff" stroke="#9fd0b2" stroke-width="2"/>
  <text x="549" y="133" text-anchor="middle" font-size="16" font-family="Menlo,monospace" fill="#1f6b40">PasswordEncoder (BCrypt)</text>

  <line x1="718" y1="90" x2="804" y2="90" stroke="#336791" stroke-width="3.5" marker-end="url(#ms2)"/>
  <text x="761" y="78" text-anchor="middle" font-size="16" font-weight="700" fill="#336791">reads</text>

  <rect x="812" y="30" width="288" height="120" rx="14" fill="#eef4fa" stroke="#336791" stroke-width="3"/>
  <text x="956" y="63" text-anchor="middle" font-size="19" font-family="Menlo,monospace" font-weight="700" fill="#245077">MemberRepository</text>
  <text x="956" y="93" text-anchor="middle" font-size="18" font-weight="700" fill="#333">member table</text>
  <text x="956" y="123" text-anchor="middle" font-size="16" fill="#555">email · passwordHash · role</text>
</svg>`;

/* SVG 4: Form login request/response cycle. */
const loginFlowSvg = () => `<svg viewBox="0 0 1110 190" width="1110" height="190" font-family="Arial">
  <defs>
    <marker id="ml1" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#b85a2b"/></marker>
    <marker id="ml2" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#2f7d4f"/></marker>
    <marker id="ml3" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#c0392b"/></marker>
  </defs>
  <rect x="8" y="38" width="224" height="114" rx="12" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <text x="120" y="70" text-anchor="middle" font-size="19" font-weight="800" fill="#245077">1. GET /login</text>
  <text x="120" y="100" text-anchor="middle" font-size="16" fill="#404040">renders login page</text>
  <text x="120" y="126" text-anchor="middle" font-size="16" font-weight="700" fill="#245077">+ hidden _csrf</text>

  <line x1="232" y1="95" x2="280" y2="95" stroke="#b85a2b" stroke-width="3" marker-end="url(#ml1)"/>

  <rect x="288" y="38" width="246" height="114" rx="12" fill="#fff7ef" stroke="#e08a1e" stroke-width="2.5"/>
  <text x="411" y="70" text-anchor="middle" font-size="19" font-weight="800" fill="#b85a2b">2. POST /login</text>
  <text x="411" y="100" text-anchor="middle" font-size="16" font-family="Menlo,monospace" fill="#404040">username + password</text>
  <text x="411" y="126" text-anchor="middle" font-size="16" font-family="Menlo,monospace" fill="#b85a2b">+ _csrf token</text>

  <line x1="534" y1="95" x2="582" y2="95" stroke="#b85a2b" stroke-width="3" marker-end="url(#ml1)"/>

  <rect x="590" y="38" width="212" height="114" rx="12" fill="#f5f5f5" stroke="#404040" stroke-width="2.5"/>
  <text x="696" y="70" text-anchor="middle" font-size="19" font-weight="800" fill="#262626">3. Verify</text>
  <text x="696" y="100" text-anchor="middle" font-size="16" fill="#404040">UserDetailsService</text>
  <text x="696" y="126" text-anchor="middle" font-size="16" fill="#404040">BCrypt match</text>

  <path d="M802,72 L856,44" stroke="#2f7d4f" stroke-width="3" fill="none" marker-end="url(#ml2)"/>
  <path d="M802,118 L856,146" stroke="#c0392b" stroke-width="3" fill="none" marker-end="url(#ml3)"/>

  <rect x="864" y="6" width="238" height="76" rx="12" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="983" y="36" text-anchor="middle" font-size="18" font-weight="800" fill="#1f6b40">✓ 302 /admin/gear</text>
  <text x="983" y="64" text-anchor="middle" font-size="16" fill="#404040">sets session cookie</text>

  <rect x="864" y="108" width="238" height="76" rx="12" fill="#fdf0ee" stroke="#c0392b" stroke-width="2.5"/>
  <text x="983" y="138" text-anchor="middle" font-size="18" font-weight="800" fill="#a52a1d">✗ 302 /login?error</text>
  <text x="983" y="166" text-anchor="middle" font-size="16" fill="#404040">reads param.error</text>
</svg>`;

/* SVG 5: Hacker view — CSRF attack without token vs blocked with _csrf. */
const csrfAttackSvg = () => `<svg viewBox="0 0 1110 344" width="1110" height="344" font-family="Arial">
  <defs>
    <marker id="mc1" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#c0392b"/></marker>
    <marker id="mc2" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#2f7d4f"/></marker>
  </defs>

  <rect x="8" y="6" width="1094" height="156" rx="14" fill="#fdf0ee" stroke="#c0392b" stroke-width="2.5" stroke-dasharray="8 5"/>
  <text x="28" y="36" font-size="20" font-weight="800" fill="#a52a1d">✗ WITHOUT CSRF protection — hostile page rides on the valid session cookie</text>

  <rect x="28" y="54" width="236" height="90" rx="10" fill="#fff" stroke="#c0392b" stroke-width="2"/>
  <text x="146" y="88" text-anchor="middle" font-size="19" font-weight="800" fill="#a52a1d">Hostile page</text>
  <text x="146" y="114" text-anchor="middle" font-size="16" fill="#555">tricks admin into</text>
  <text x="146" y="134" text-anchor="middle" font-size="16" fill="#555">POST /admin/gear</text>

  <line x1="264" y1="99" x2="322" y2="99" stroke="#c0392b" stroke-width="3" marker-end="url(#mc1)"/>

  <rect x="330" y="54" width="296" height="90" rx="10" fill="#fff" stroke="#e08a1e" stroke-width="2"/>
  <text x="478" y="88" text-anchor="middle" font-size="19" font-weight="800" fill="#b85a2b">Admin’s browser</text>
  <text x="478" y="114" text-anchor="middle" font-size="16" font-weight="700" fill="#a52a1d">auto-attaches session cookie!</text>
  <text x="478" y="134" text-anchor="middle" font-size="16" fill="#555">name=Hacked&amp;category=x</text>

  <line x1="626" y1="99" x2="684" y2="99" stroke="#c0392b" stroke-width="3" marker-end="url(#mc1)"/>

  <rect x="692" y="54" width="388" height="90" rx="10" fill="#fff" stroke="#c0392b" stroke-width="2.5"/>
  <text x="886" y="88" text-anchor="middle" font-size="19" font-weight="800" fill="#a52a1d">localhost:8090/admin/gear</text>
  <text x="886" y="116" text-anchor="middle" font-size="17" fill="#333">Sees valid STAFF cookie → <tspan font-weight="800" fill="#c0392b">executes POST!</tspan></text>

  <rect x="8" y="182" width="1094" height="156" rx="14" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="28" y="212" font-size="20" font-weight="800" fill="#1f6b40">✓ WITH CSRF protection (default on admin chain) — missing token is rejected</text>

  <rect x="28" y="230" width="236" height="90" rx="10" fill="#fff" stroke="#2f7d4f" stroke-width="2"/>
  <text x="146" y="260" text-anchor="middle" font-size="19" font-weight="800" fill="#333">Hostile page</text>
  <text x="146" y="286" text-anchor="middle" font-size="16" fill="#555">cannot read _csrf</text>
  <text x="146" y="308" text-anchor="middle" font-size="16" fill="#555">from our form</text>

  <line x1="264" y1="275" x2="322" y2="275" stroke="#2f7d4f" stroke-width="3" marker-end="url(#mc2)"/>

  <rect x="330" y="230" width="296" height="90" rx="10" fill="#fff" stroke="#2f7d4f" stroke-width="2"/>
  <text x="478" y="260" text-anchor="middle" font-size="19" font-weight="800" fill="#333">Admin’s browser</text>
  <text x="478" y="286" text-anchor="middle" font-size="17" fill="#1f6b40">cookie ✓   <tspan fill="#c0392b" font-weight="800">_csrf ✗</tspan></text>
  <text x="478" y="308" text-anchor="middle" font-size="16" fill="#555">cookie valid, token missing</text>

  <line x1="626" y1="275" x2="684" y2="275" stroke="#2f7d4f" stroke-width="3" marker-end="url(#mc2)"/>

  <rect x="692" y="230" width="388" height="90" rx="10" fill="#fff" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="886" y="264" text-anchor="middle" font-size="19" font-weight="800" fill="#1f6b40">Spring Security CSRF check</text>
  <text x="886" y="294" text-anchor="middle" font-size="18" font-weight="800" fill="#1f6b40">No _csrf from our form → 403 Forbidden</text>
</svg>`;

/* SVG 6: Forgotten securityMatcher swallows every request and shadows @Order(2). */
const matcherTrapSvg = () => `<svg viewBox="0 0 1110 176" width="1110" height="176" font-family="Arial">
  <defs>
    <marker id="mt1" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#c0392b"/></marker>
  </defs>
  <rect x="8" y="36" width="212" height="104" rx="12" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <text x="114" y="72" text-anchor="middle" font-size="19" font-weight="800" fill="#245077">Any request</text>
  <text x="114" y="99" text-anchor="middle" font-size="16" font-family="Menlo,monospace" fill="#555">/admin/**</text>
  <text x="114" y="123" text-anchor="middle" font-size="16" font-family="Menlo,monospace" fill="#555">/api/**</text>

  <line x1="220" y1="88" x2="278" y2="88" stroke="#c0392b" stroke-width="3.5" marker-end="url(#mt1)"/>

  <rect x="286" y="8" width="368" height="160" rx="14" fill="#fdf0ee" stroke="#c0392b" stroke-width="3"/>
  <text x="470" y="40" text-anchor="middle" font-size="21" font-weight="800" fill="#a52a1d">@Order(1) admin chain</text>
  <rect x="314" y="55" width="312" height="34" rx="8" fill="#c0392b"/>
  <text x="470" y="78" text-anchor="middle" font-size="17" font-family="Menlo,monospace" font-weight="700" fill="#fff">no securityMatcher(...)</text>
  <text x="470" y="118" text-anchor="middle" font-size="18" font-weight="700" fill="#333">matches [any request]</text>
  <text x="470" y="146" text-anchor="middle" font-size="16" fill="#a52a1d">swallows /api/** before chain 2 runs!</text>

  <line x1="654" y1="88" x2="730" y2="88" stroke="#999" stroke-width="3" stroke-dasharray="6 6"/>
  <text x="692" y="78" text-anchor="middle" font-size="26" font-weight="800" fill="#c0392b">✗</text>

  <rect x="738" y="18" width="364" height="140" rx="14" fill="#f5f5f5" stroke="#888" stroke-width="2.5" stroke-dasharray="8 5"/>
  <text x="920" y="50" text-anchor="middle" font-size="20" font-weight="800" fill="#666">@Order(2) api chain</text>
  <text x="920" y="80" text-anchor="middle" font-size="16" font-family="Menlo,monospace" fill="#666">securityMatcher("/api/**")</text>
  <text x="920" y="114" text-anchor="middle" font-size="19" font-weight="800" fill="#c0392b">UNREACHABLE</text>
  <text x="920" y="140" text-anchor="middle" font-size="16" fill="#555">Spring Security 7 fails at startup</text>
</svg>`;

/* SVG 7: UI hiding (sec:authorize) vs Server route enforcement (hasRole). */
const defenseLayersSvg = () => `<svg viewBox="0 0 1110 264" width="1110" height="264" font-family="Arial">
  <defs>
    <marker id="md1" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#b85a2b"/></marker>
    <marker id="md2" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#c0392b"/></marker>
  </defs>

  <rect x="8" y="72" width="206" height="114" rx="14" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <text x="111" y="114" text-anchor="middle" font-size="20" font-weight="800" fill="#245077">Non-STAFF</text>
  <text x="111" y="142" text-anchor="middle" font-size="18" fill="#404040">logged-in user</text>
  <text x="111" y="166" text-anchor="middle" font-size="16" fill="#666">or attacker</text>

  <path d="M214,104 L294,64" stroke="#b85a2b" stroke-width="3" fill="none" marker-end="url(#md1)"/>
  <text x="232" y="56" text-anchor="middle" font-size="16" font-weight="700" fill="#b85a2b">browser</text>

  <rect x="302" y="14" width="356" height="104" rx="12" fill="#fff7ef" stroke="#e08a1e" stroke-width="2.5"/>
  <text x="480" y="44" text-anchor="middle" font-size="19" font-weight="800" fill="#b85a2b">1. Thymeleaf view (UI)</text>
  <text x="480" y="72" text-anchor="middle" font-size="16" font-family="Menlo,monospace" fill="#333">sec:authorize="hasRole('STAFF')"</text>
  <text x="480" y="100" text-anchor="middle" font-size="16" fill="#666">removes button from HTML only</text>

  <path d="M214,160 C320,234 590,234 734,174" stroke="#c0392b" stroke-width="3.5" stroke-dasharray="8 5" fill="none" marker-end="url(#md2)"/>
  <rect x="330" y="188" width="320" height="36" rx="8" fill="#fdf0ee" stroke="#c0392b" stroke-width="1.5"/>
  <text x="490" y="212" text-anchor="middle" font-size="16" font-weight="700" fill="#a52a1d">bypass UI: direct POST with curl!</text>

  <path d="M658,66 L734,100" stroke="#b85a2b" stroke-width="2.5" stroke-dasharray="5 5" fill="none" marker-end="url(#md1)"/>

  <rect x="742" y="34" width="360" height="190" rx="14" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="3.5"/>
  <text x="922" y="70" text-anchor="middle" font-size="21" font-weight="800" fill="#1f6b40">2. Server route (enforcer)</text>
  <rect x="762" y="88" width="320" height="38" rx="8" fill="#fff" stroke="#2f7d4f" stroke-width="2"/>
  <text x="922" y="113" text-anchor="middle" font-size="16" font-family="Menlo,monospace" font-weight="700" fill="#1f6b40">anyRequest().hasRole("STAFF")</text>
  <text x="922" y="158" text-anchor="middle" font-size="17" fill="#333">Runs on EVERY HTTP request</text>
  <text x="922" y="186" text-anchor="middle" font-size="18" font-weight="800" fill="#1f6b40">Stops the direct POST → 403 ✓</text>
  <text x="922" y="212" text-anchor="middle" font-size="16" fill="#555">Real security boundary</text>
</svg>`;

/* Reusable 24x24 thin-stroke icons */
const icShield = iconSvg('<path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/>', '#2f7d4f');
const icLayers = iconSvg('<polygon points="12 2 2 7 12 12 22 7 12 2"/><polyline points="2 17 12 22 22 17"/><polyline points="2 12 12 17 22 12"/>', '#336791');
const icKey = iconSvg('<circle cx="7.5" cy="15.5" r="5.5"/><path d="m21 2-9.6 9.6"/><path d="m15.5 7.5 3 3L22 7l-3-3"/>', '#e08a1e');
const icLock = iconSvg('<rect x="3" y="11" width="18" height="11" rx="2" ry="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/>', '#b85a2b');
const icEye = iconSvg('<path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/>', '#336791');
const icCheck = iconSvg('<path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"/><polyline points="22 4 12 14.01 9 11.01"/>', '#2f7d4f');
const icAlert = iconSvg('<path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"/><line x1="12" y1="9" x2="12" y2="13"/><line x1="12" y1="17" x2="12.01" y2="17"/>', '#c0392b');

export const slides = lamDeck({ chuong: 'Chapter 19 — Server-rendered pages', bai: '19.5' }, [
  /* 1. Cover */
  {
    cover: true,
    t: 'Form login, sessions and CSRF<br>next to a JWT API',
    sub: 'Two SecurityFilterChain beans in one Spring Boot app —<br>cookie sessions + CSRF for Thymeleaf pages, stateless JWT for /api/**.',
  },

  /* 2. Learning goals */
  {
    t: 'What you will get from this lesson',
    giua: true,
    body: icards([
      [icShield, 'Why pages need CSRF', 'Browsers send session cookies <b>automatically</b> on every request — even requests triggered by a hostile page.'],
      [icLayers, 'Two SecurityFilterChain beans', 'Combine stateful form login for <code class="i">/admin/**</code> and stateless JWT for <code class="i">/api/**</code> using <code class="i">@Order</code> + <code class="i">securityMatcher</code>.'],
      [icKey, 'Shared accounts & Thymeleaf login', 'Reuse one <code class="i">UserDetailsService</code> and BCrypt <code class="i">PasswordEncoder</code> across both doors, plus a clean HTML login form.'],
      [icEye, 'Real curl proofs & role checks', 'Verify 302 login redirects, 403 CSRF rejection, Spring Security 7 matcher validation, and <code class="i">sec:authorize</code> vs server routes.'],
    ], 2, { fs: 20 }) +
    box('One question this lesson answers', 'Why do we keep <b>CSRF enabled</b> for server-rendered admin pages, <b>disable CSRF</b> for the REST API, and isolate them in two separate filter chains?', 'lam'),
  },

  /* 3. Everyday analogy */
  {
    t: 'Everyday example first: wristband vs keycard',
    body: `${analogySvg()}
<p style="font-size:21px;margin:0">The whole difference is <b>who attaches the credential</b>: the browser sends a session cookie <i>by itself</i>; JavaScript attaches a bearer token <i>by hand</i>.</p>
${two(
  box('Admin pages (browser)', 'A session cookie acts like a wristband — any page can make your browser flash it.', ''),
  box('REST API (JWT)', 'A bearer token stays in your pocket unless your own JS explicitly sets <code class="i">Authorization</code>.', 'lam'),
)}`,
  },

  /* 4. Comparison table */
  {
    t: 'Browser pages vs JWT API — side by side',
    body: bang(
      ['Criteria', 'Admin pages (/admin/**)', 'REST API (/api/**)'],
      [
        ['Credential', 'Session cookie (issued after form login)', 'JWT in <code class="i">Authorization: Bearer ...</code>'],
        ['Who sends it?', 'Browser sends it <b>automatically</b>', 'Client / JS attaches it <b>by hand</b>'],
        ['Server state', 'Stateful HTTP session', '<code class="i">SessionCreationPolicy.STATELESS</code>'],
        ['Unauthenticated hit', '<code class="i">302</code> redirect to <code class="i">/login</code>', 'API error status (no redirect to HTML)'],
        ['CSRF attack risk', '<span class="do">High</span> — hostile page rides on cookie', '<span class="xanh">None</span> — forged request has no header'],
        ['CSRF setting', '<span class="xanh">Enabled (default)</span> + hidden <code class="i">_csrf</code>', '<code class="i">csrf(c -&gt; c.disable())</code>'],
      ],
      { crit: true, co: 20 },
    ) +
    box('Why two chains?', 'You cannot pick one setting for the whole app: turning CSRF off globally exposes <code class="i">/admin/**</code>; turning sessions on globally breaks your stateless JWT API.', 'lam'),
  },

  /* 5. Architecture diagram — two filter chains */
  {
    t: 'One application, two SecurityFilterChain beans',
    body: `${routingSvg()}
${two(
  box('Ordered dispatch', 'Spring Security tests each bean in <code class="i">@Order</code> sequence. The <b>first chain whose matcher fits</b> handles the request; later chains do not run.', 'lam'),
  box('Clean isolation', 'Admin pages keep sessions, form login, and CSRF. The API stays stateless and untouched — neither side breaks the other.', 'xanh'),
)}`,
  },

  /* 6. Chain 1: Admin pages */
  {
    t: 'Chain 1: admin pages with form login & CSRF',
    body: java(`// Chain 1 — Thymeleaf admin pages: session + form login + CSRF
@Bean @Order(1)
SecurityFilterChain admin(HttpSecurity http) throws Exception {
    http.securityMatcher("/admin/**", "/login", "/logout")
        .authorizeHttpRequests(a -> a
            .requestMatchers("/login").permitAll()
            .anyRequest().hasRole("STAFF"))
        .formLogin(f -> f.loginPage("/login")
            .defaultSuccessUrl("/admin/gear", true))
        .logout(Customizer.withDefaults());
    return http.build();
}`, { sm: true, hl: [2, 4, 8, 9] }) +
    icards([
      [icLayers, 'securityMatcher(...)', 'Limits this chain strictly to <code class="i">/admin/**</code>, <code class="i">/login</code>, and <code class="i">/logout</code>.'],
      [icLock, 'Form login & logout', 'Unauthenticated hits redirect to <code class="i">/login</code>; success always lands on <code class="i">/admin/gear</code> (<code class="i">true</code>).'],
      [icShield, 'Session + CSRF ON', 'We do <b>not</b> disable CSRF or sessions here — Spring Security’s browser-safe defaults stay active.'],
    ], 3, { fs: 18 }),
  },

  /* 7. Chain 2: Stateless JWT API */
  {
    t: 'Chain 2: stateless JWT API',
    giua: true,
    body: java(`// Chain 2 — REST API: stateless JWT Bearer, no CSRF (no auth cookies)
@Bean @Order(2)
SecurityFilterChain api(HttpSecurity http) throws Exception {
    http.securityMatcher("/api/**")
        .csrf(c -> c.disable())
        .sessionManagement(s -> s
            .sessionCreationPolicy(SessionCreationPolicy.STATELESS))
        // ... as in milestone 10
    return http.build();
}`, { hl: [2, 4, 5, 7] }) +
    two(
      box('Why disable CSRF here?', 'The API does not use cookies to authenticate. A forged cross-site request carries no <code class="i">Authorization</code> bearer header, so CSRF does not apply.', 'xanh'),
      box('Why STATELESS?', '<code class="i">SessionCreationPolicy.STATELESS</code> tells Spring Security never to create or read an HTTP session for <code class="i">/api/**</code>.', 'lam'),
    ),
  },

  /* 8. Shared UserDetailsService + PasswordEncoder */
  {
    t: 'One member table, two login doors',
    body: `${sharedAuthSvg()}
${java(`// Admin form login reads the exact same member table
@Bean
UserDetailsService users(MemberRepository members) {
    return email -> members.findByEmailIgnoreCase(email)
        .map(m -> User.withUsername(m.getEmail())
            .password(m.getPasswordHash())
            .roles(m.getRole().name()).build())
        .orElseThrow(() -> new UsernameNotFoundException(email));
}`, { sm: true, hl: [3, 4, 6, 7] })}
<p style="font-size:20px;margin:0">Password verification uses the <b>same <code class="i">PasswordEncoder</code></b> and the <b>same BCrypt hashes</b> as the API login of milestone 10 — no duplicate user table.</p>`,
  },

  /* 9. The Thymeleaf login page */
  {
    t: 'The Thymeleaf login page',
    body: xml(`<p th:if="\${param.error}" class="error">Wrong email or password.</p>
<form th:action="@{/login}" method="post">
  <label>Email <input name="username" type="email" required></label>
  <label>Password <input name="password" type="password" required></label>
  <button>Sign in</button>
</form>`, { sm: true, hl: [1, 2, 3, 4] }) +
    loginFlowSvg() +
    box('Two Spring Security conventions', 'Form login expects <code class="i">username</code> and <code class="i">password</code> POSTed to <code class="i">/login</code> (and redirects to <code class="i">/login?error</code> on failure). Using <code class="i">th:action</code> automatically injects the hidden <code class="i">_csrf</code> field.', 'lam'),
  },

  /* 10. Hacker view: CSRF attack & defense */
  {
    t: 'Hacker view: how a CSRF attack works',
    body: `${csrfAttackSvg()}
${box('Why the token stops the attack', 'The forged request has a <b>perfectly valid session cookie</b> — that is what makes CSRF dangerous. Requiring a <code class="i">_csrf</code> token embedded in <i>our own</i> form proves the request really came from our page.', 'xanh')}`,
  },

  /* 11. Real curl proof */
  {
    t: 'Real run: redirect, login, and 403 without _csrf',
    body: term(`$ curl -s -o /dev/null -w "%{http_code} %{redirect_url}" localhost:8090/admin/gear
302 http://localhost:8090/login
# fetch _csrf from the login form, then sign in with a STAFF account
POST /login -> 302 http://localhost:8090/admin/gear
# same add-gear form POST, but WITHOUT _csrf (hostile page tricks admin)
$ curl -s -o /dev/null -w "%{http_code}" -b cookies -X POST \\
  localhost:8090/admin/gear --data-urlencode "name=Hacked" --data-urlencode "category=x"
403`, { sm: true, hl: [2, 4, 8] }) +
    steps([
      'No cookie yet → <code class="i">GET /admin/gear</code> gets <b>302</b> to <code class="i">/login</code>.',
      'Valid STAFF credentials + <code class="i">_csrf</code> → <code class="i">POST /login</code> sets the session cookie and redirects to <code class="i">/admin/gear</code>.',
      'Valid cookie (<code class="i">-b cookies</code>) <b>without</b> <code class="i">_csrf</code> → refused with <span class="do">403</span>.',
    ]) +
    box('Takeaway from line 8', 'Even with a real logged-in STAFF cookie, a POST missing <code class="i">_csrf</code> is blocked before the controller ever runs.', 'xanh'),
  },

  /* 12. Measured: forgotten securityMatcher */
  {
    t: 'Measured: two chains, one forgotten matcher',
    body: term(`# remove securityMatcher(...) from the admin chain and start the app:
... Factory method 'springSecurityFilterChain' threw exception with message:
A filter chain that matches any request [DefaultSecurityFilterChain defined as 'admin'
... matching [any request] ...] has already been configured, which means that this
filter chain [DefaultSecurityFilterChain defined as 'api' ...
APPLICATION FAILED TO START`, { sm: true, hl: [3, 6] }) +
    matcherTrapSvg() +
    box('Fail fast beats a silent bug', 'A chain without <code class="i">securityMatcher</code> matches <b>every</b> request, so later chains never run. Spring Security 7 fails at startup — far better than older setups silently redirecting JWT clients to <code class="i">/login</code>.', 'do2'),
  },

  /* 13. Common traps: wrong vs right */
  {
    t: 'Three classic traps: wrong vs right',
    body: vsd(
      `<ul style="font-size:20px;gap:10px;padding-left:24px">
        <li><b>No matcher on @Order(1):</b> chain 1 matches <code class="i">any request</code> and shadows <code class="i">/api/**</code> (startup fails).</li>
        <li><b>Disabling CSRF globally:</b> turns off protection on cookie-authenticated <code class="i">/admin/**</code> forms.</li>
        <li><b>Only hiding buttons in HTML:</b> <code class="i">sec:authorize</code> removes the button, but leaves the POST route open.</li>
      </ul>`,
      `<ul style="font-size:20px;gap:10px;padding-left:24px">
        <li><b>Explicit matcher on every chain (except last):</b> <code class="i">admin</code> matches <code class="i">/admin/**, /login, /logout</code>; <code class="i">api</code> matches <code class="i">/api/**</code>.</li>
        <li><b>Disable CSRF only on JWT chain:</b> keep CSRF ON wherever cookies authenticate the browser.</li>
        <li><b>Enforce role on the server route:</b> pair <code class="i">sec:authorize</code> with <code class="i">anyRequest().hasRole("STAFF")</code>.</li>
      </ul>`,
    ) +
    box('Golden rule', 'Security configuration is scoped by <b>how the client authenticates</b> (cookie vs header) and enforced on the <b>server route</b>, never only in the template.', 'lam'),
  },

  /* 14. Showing parts of a page by role */
  {
    t: 'Showing parts of a page by role: UI vs server',
    body: `${defenseLayersSvg()}
${two(
  box('What sec:authorize does', '<code class="i">sec:authorize="hasRole(\'STAFF\')"</code> removes an HTML element for users without that role. It keeps the interface clean — nothing more.', ''),
  box('What actually protects you', 'The server route (<code class="i">anyRequest().hasRole("STAFF")</code>) must enforce the exact same check, because <b>hiding a button does not stop a POST</b>.', 'xanh'),
)}`,
  },

  /* 15. Hands-on Practice */
  {
    t: 'Practice (20 minutes): wire and verify both chains',
    body: steps([
      'Add the <code class="i">admin</code> <code class="i">SecurityFilterChain</code> with <code class="i">@Order(1)</code> and <code class="i">securityMatcher("/admin/**", "/login", "/logout")</code>; keep your JWT chain unchanged.',
      'Sign in through the HTML form at <code class="i">/login</code>, then call your <code class="i">/api/**</code> endpoint with <code class="i">curl</code> and a JWT: <b>both must work</b>.',
      'Replay an admin <code class="i">POST</code> with your valid session cookie (<code class="i">-b cookies</code>) but <b>without <code class="i">_csrf</code></b>, and confirm <code class="i">403</code>.',
    ]) +
    icards([
      [icLock, 'Admin pages', 'Sessions + form login + CSRF active on <code class="i">/admin/**</code>.'],
      [icKey, 'REST API', 'Stateless JWT Bearer still works on <code class="i">/api/**</code>.'],
      [icAlert, 'Forged POST', 'Valid cookie without <code class="i">_csrf</code> returns <b>403</b>.'],
    ], 3, { fs: 18 }) +
    box('Done when', 'Browser pages use sessions + CSRF, the API stays stateless, and neither breaks the other.', 'xanh'),
  },

  /* 16. Interview questions */
  {
    t: 'What interviewers ask',
    giua: true,
    body: two(
      box('Q1: Why disable CSRF for API, not pages?', 'CSRF abuses credentials the browser sends <b>automatically</b> (cookies). A bearer JWT in an <code class="i">Authorization</code> header is never sent automatically, so a forged request has no credentials.', 'lam'),
      box('Q2: How to combine form login and JWT?', 'Two <code class="i">SecurityFilterChain</code> beans with <code class="i">@Order</code> and distinct <code class="i">securityMatcher</code> paths, sharing the same <code class="i">UserDetailsService</code> and <code class="i">PasswordEncoder</code> over one <code class="i">member</code> table.', 'xanh'),
    ) +
    bang(
      ['Interview prompt', 'Key mechanism to name', 'Why it matters'],
      [
        ['Why CSRF on pages?', 'Auto-sent session cookie vs <code class="i">_csrf</code>', 'Proves the POST came from our own form'],
        ['How to isolate chains?', '<code class="i">@Order</code> + <code class="i">securityMatcher</code>', 'Prevents chain 1 from swallowing <code class="i">/api/**</code>'],
        ['Shared user accounts?', '<code class="i">UserDetailsService</code> + BCrypt', 'Both doors read the exact same <code class="i">member</code> table'],
        ['UI role hiding enough?', '<code class="i">sec:authorize</code> vs route <code class="i">hasRole</code>', 'Hiding a button never blocks a direct POST'],
      ],
      { crit: true, co: 19 },
    ),
  },

  /* 17. Check yourself */
  {
    t: 'Check yourself',
    to: true,
    giua: true,
    body: `<ol>
  <li>Why does <code class="i">/admin/**</code> keep CSRF on while <code class="i">/api/**</code> disables it?</li>
  <li>What happens in Spring Security 7 if <code class="i">@Order(1)</code> omits <code class="i">securityMatcher</code>?</li>
  <li>Does <code class="i">sec:authorize="hasRole('STAFF')"</code> protect the POST endpoint?</li>
</ol>
${box('Answers', `<ol style="font-size:23px;line-height:1.45;gap:8px;margin-top:6px">
  <li>Pages use <b>auto-sent session cookies</b> (vulnerable to CSRF); the API uses a manually attached bearer JWT.</li>
  <li><b>APPLICATION FAILED TO START</b> — chain 1 matches every request, making chain 2 unreachable at boot.</li>
  <li><b>No</b> — it only hides HTML elements; the server route (<code class="i">anyRequest().hasRole("STAFF")</code>) must enforce access.</li>
</ol>`, 'xanh')}`,
  },

  /* 18. Summary */
  {
    t: 'Summary & references',
    giua: true,
    body: icards([
      [icShield, 'Pages vs API', 'Pages: session cookie + form login + <b>CSRF ON</b>.<br>API: bearer JWT, <b>STATELESS</b>, <b>CSRF OFF</b>.'],
      [icLayers, 'Matchers & @Order', 'Every chain except the last needs a <code class="i">securityMatcher</code>; Spring Security 7 refuses to start otherwise.'],
      [icCheck, 'UI hides, server decides', 'Share <code class="i">UserDetailsService</code> + BCrypt; pair <code class="i">sec:authorize</code> with route-level <code class="i">hasRole("STAFF")</code>.'],
    ], 3, { fs: 19 }) +
    box('One takeaway for production', 'Always match your CSRF and session policy to <b>how credentials travel</b> — and verify with <code class="i">curl</code> (302 to login, working JWT on <code class="i">/api/**</code>, 403 without <code class="i">_csrf</code>).', 'xanh') +
    box('Official Spring Security documentation', `<ul style="margin:4px 0 0;font-size:19px;gap:4px">
      <li><b>Multiple SecurityFilterChain</b> — ordering and matching of several chains (<code class="i" style="white-space:nowrap">docs.spring.io/spring-security/.../java.html</code>)</li>
      <li><b>Cross Site Request Forgery (CSRF)</b> — when CSRF protection is needed and how the token works (<code class="i" style="white-space:nowrap">docs.spring.io/spring-security/.../csrf.html</code>)</li>
    </ul>`, 'lam'),
  },
]);
