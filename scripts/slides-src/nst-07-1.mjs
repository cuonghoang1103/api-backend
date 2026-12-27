/**
 * nst-07-1 — NestJS · Chapter 7 · Lesson 7.1 "JWT in Nest: @nestjs/jwt, a hand-written AuthGuard, and when Passport helps".
 * Nguồn: ngu-canh/bai-web.html (mã & output chạy thật trên Node 22 · Nest 12).
 */
import {
  lamDeck, ts, term, runTs, bang, two, box, steps, cards, icards, iconSvg, vsd, kw,
} from './_nst-chung.mjs';

export const deck = {
  key: 'nst-07-1',
  code: 'NEST 7.1',
  title: 'JWT in Nest: @nestjs/jwt, AuthGuard & Passport',
  sub: 'registerAsync · verifyAsync · PassportStrategy · CVE-2015-9235 · secret hardening',
};

/* SVG 1 — Festival wristband analogy (Slide 3). */
const wristbandSvg = () => `<svg viewBox="0 0 1110 285" width="1110" height="285" font-family="Arial">
  <defs>
    <marker id="wArr" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto">
      <path d="M0,0 L10,5 L0,10 z" fill="#b85a2b"/>
    </marker>
  </defs>
  <!-- Panel 1: Gate / Login -->
  <rect x="8" y="8" width="324" height="269" rx="14" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <text x="170" y="40" text-anchor="middle" font-size="21" font-weight="800" fill="#245077">1. Gate = POST /login</text>
  <!-- ID card icon -->
  <rect x="34" y="68" width="96" height="64" rx="8" fill="#fff" stroke="#336791" stroke-width="2.5"/>
  <circle cx="62" cy="94" r="11" fill="#336791" opacity=".25" stroke="#336791" stroke-width="2"/>
  <path d="M48,118 Q62,107 76,118" fill="none" stroke="#336791" stroke-width="2"/>
  <line x1="86" y1="88" x2="118" y2="88" stroke="#336791" stroke-width="3" stroke-linecap="round"/>
  <line x1="86" y1="102" x2="114" y2="102" stroke="#336791" stroke-width="3" stroke-linecap="round"/>
  <line x1="86" y1="115" x2="108" y2="115" stroke="#8aa8c4" stroke-width="2.5" stroke-linecap="round"/>
  <!-- Arrow to wristband -->
  <line x1="138" y1="100" x2="174" y2="100" stroke="#b85a2b" stroke-width="3" marker-end="url(#wArr)"/>
  <!-- Sealed wristband -->
  <rect x="184" y="82" width="122" height="36" rx="18" fill="#e08a1e" stroke="#b85a2b" stroke-width="2.5"/>
  <rect x="232" y="76" width="26" height="48" rx="5" fill="#fff7ef" stroke="#245077" stroke-width="2.5"/>
  <circle cx="245" cy="100" r="6" fill="#245077"/>
  <text x="170" y="168" text-anchor="middle" font-size="17" font-weight="700" fill="#245077">ID checked once → sealed band</text>
  <text x="170" y="206" text-anchor="middle" font-size="18" font-weight="700" fill="#262626">Password verified once</text>
  <text x="170" y="234" text-anchor="middle" font-size="16" fill="#555">Server signs a JWT wristband</text>
  <text x="170" y="260" text-anchor="middle" font-size="16" font-weight="700" fill="#245077">with its secret key</text>

  <!-- Arrow 1 -> 2 -->
  <line x1="336" y1="142" x2="372" y2="142" stroke="#b85a2b" stroke-width="3.5" marker-end="url(#wArr)"/>

  <!-- Panel 2: Bartender / verifyAsync -->
  <rect x="378" y="8" width="340" height="269" rx="14" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="548" y="40" text-anchor="middle" font-size="21" font-weight="800" fill="#1f6b40">2. Bartender = verifyAsync()</text>
  <!-- Wristband with seal + magnifier -->
  <rect x="434" y="84" width="174" height="34" rx="17" fill="#e08a1e" stroke="#b85a2b" stroke-width="2.5"/>
  <rect x="504" y="77" width="32" height="48" rx="6" fill="#fff" stroke="#1f6b40" stroke-width="3"/>
  <path d="M512,101 L518,107 L529,94" fill="none" stroke="#1f6b40" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>
  <!-- Magnifying lens -->
  <circle cx="634" cy="96" r="22" fill="#fff" stroke="#1f6b40" stroke-width="3"/>
  <path d="M625,96 L631,102 L643,90" fill="none" stroke="#1f6b40" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>
  <line x1="650" y1="112" x2="668" y2="130" stroke="#1f6b40" stroke-width="5" stroke-linecap="round"/>
  <text x="548" y="168" text-anchor="middle" font-size="17" font-weight="700" fill="#1f6b40">Inspects the tamper-proof seal</text>
  <text x="548" y="206" text-anchor="middle" font-size="18" font-weight="700" fill="#262626">Checks signature + claims</text>
  <text x="548" y="234" text-anchor="middle" font-size="16" fill="#555">alg, exp, iss, aud on every call</text>
  <text x="548" y="260" text-anchor="middle" font-size="16" font-weight="700" fill="#1f6b40">✓ Serves real guests only</text>

  <!-- VS badge -->
  <circle cx="745" cy="142" r="20" fill="#fff7ef" stroke="#b85a2b" stroke-width="2.5"/>
  <text x="745" y="148" text-anchor="middle" font-size="16" font-weight="800" fill="#b85a2b">vs</text>

  <!-- Panel 3: Marker fake / decode() -->
  <rect x="772" y="8" width="330" height="269" rx="14" fill="#fdf0ee" stroke="#c0392b" stroke-width="2.5"/>
  <text x="937" y="40" text-anchor="middle" font-size="21" font-weight="800" fill="#a52a1d">3. Bug = jwt.decode()</text>
  <!-- Marker-drawn fake band (dashed, no clasp) -->
  <rect x="810" y="84" width="166" height="34" rx="17" fill="#fde2dc" stroke="#e08a1e" stroke-width="3" stroke-dasharray="8 6"/>
  <text x="893" y="107" text-anchor="middle" font-size="16" font-weight="700" fill="#a52a1d">no seal!</text>
  <!-- Marker pen -->
  <path d="M998,118 L1038,78 L1052,92 L1012,132 Z" fill="#c0392b" stroke="#7d1f16" stroke-width="2"/>
  <polygon points="998,118 986,136 1012,132" fill="#e08a1e" stroke="#7d1f16" stroke-width="1.5"/>
  <text x="937" y="168" text-anchor="middle" font-size="17" font-weight="700" fill="#a52a1d">Looks at colour — ignores seal</text>
  <text x="937" y="206" text-anchor="middle" font-size="18" font-weight="700" fill="#262626">Draws a fake with a marker</text>
  <text x="937" y="234" text-anchor="middle" font-size="16" fill="#555">Base64 decoded, never verified</text>
  <text x="937" y="260" text-anchor="middle" font-size="16" font-weight="700" fill="#a52a1d">✗ Forged admin gets 200 OK</text>
</svg>`;

/* SVG 2 — Shared x-api-key vs Signed Bearer JWT (Slide 4). */
const apiKeyVsJwt = () => `<svg viewBox="0 0 1110 285" width="1110" height="285" font-family="Arial">
  <defs>
    <marker id="kArr" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto">
      <path d="M0,0 L10,5 L0,10 z" fill="#b85a2b"/>
    </marker>
  </defs>
  <!-- Left: Shared x-api-key -->
  <rect x="8" y="8" width="468" height="269" rx="14" fill="#fdf0ee" stroke="#c0392b" stroke-width="2.5"/>
  <text x="242" y="42" text-anchor="middle" font-size="22" font-weight="800" fill="#a52a1d">Milestone 3: shared x-api-key</text>
  <rect x="28" y="70" width="154" height="46" rx="10" fill="#fff" stroke="#c0392b" stroke-width="2"/>
  <text x="105" y="99" text-anchor="middle" font-size="18" font-weight="700" fill="#333">Student An</text>
  <rect x="28" y="132" width="154" height="46" rx="10" fill="#fff" stroke="#c0392b" stroke-width="2"/>
  <text x="105" y="161" text-anchor="middle" font-size="18" font-weight="700" fill="#333">Lecturer Lan</text>
  <line x1="184" y1="93" x2="262" y2="118" stroke="#c0392b" stroke-width="2.5" marker-end="url(#kArr)"/>
  <line x1="184" y1="155" x2="262" y2="132" stroke="#c0392b" stroke-width="2.5" marker-end="url(#kArr)"/>
  <text x="224" y="78" text-anchor="middle" font-size="16" font-weight="700" fill="#a52a1d">same key</text>
  <rect x="268" y="76" width="188" height="96" rx="12" fill="#fff" stroke="#c0392b" stroke-width="2.5"/>
  <text x="362" y="114" text-anchor="middle" font-size="19" font-weight="800" fill="#262626">Nest API</text>
  <text x="362" y="146" text-anchor="middle" font-size="16" fill="#a52a1d">“someone has key”</text>
  <text x="242" y="222" text-anchor="middle" font-size="18" font-weight="800" fill="#a52a1d">No user id · no roles · no expiry</text>
  <text x="242" y="252" text-anchor="middle" font-size="16" fill="#555">Server cannot tell Student An from Lecturer Lan</text>

  <!-- Center transition arrow -->
  <line x1="486" y1="142" x2="540" y2="142" stroke="#b85a2b" stroke-width="5" marker-end="url(#kArr)"/>

  <!-- Right: Signed Bearer JWT -->
  <rect x="554" y="8" width="548" height="269" rx="14" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="828" y="42" text-anchor="middle" font-size="22" font-weight="800" fill="#1f6b40">Chapter 7: signed Bearer JWT</text>
  <!-- 3 JWT parts -->
  <rect x="574" y="66" width="144" height="78" rx="10" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <text x="646" y="96" text-anchor="middle" font-size="18" font-weight="800" fill="#245077">Header</text>
  <text x="646" y="124" text-anchor="middle" font-size="16" font-family="Menlo,monospace" fill="#444">alg: HS256</text>
  <text x="730" y="112" text-anchor="middle" font-size="28" font-weight="800" fill="#555">.</text>
  <rect x="742" y="66" width="184" height="78" rx="10" fill="#fff7ef" stroke="#e08a1e" stroke-width="2.5"/>
  <text x="834" y="96" text-anchor="middle" font-size="18" font-weight="800" fill="#b85a2b">Payload</text>
  <text x="834" y="124" text-anchor="middle" font-size="16" font-family="Menlo,monospace" fill="#444">sub, roles, exp</text>
  <text x="938" y="112" text-anchor="middle" font-size="28" font-weight="800" fill="#555">.</text>
  <rect x="950" y="66" width="132" height="78" rx="10" fill="#e5f5ec" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="1016" y="96" text-anchor="middle" font-size="18" font-weight="800" fill="#1f6b40">Signature</text>
  <text x="1016" y="124" text-anchor="middle" font-size="16" fill="#444">HMAC seal</text>
  <!-- req.user box -->
  <rect x="582" y="168" width="492" height="50" rx="10" fill="#fff" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="828" y="199" text-anchor="middle" font-size="17" font-weight="700" font-family="Menlo,monospace" fill="#1f6b40">req.user = { id: 7, roles: ['student'] }</text>
  <text x="828" y="252" text-anchor="middle" font-size="17" font-weight="700" fill="#1f6b40">Per-user identity verified on every single request</text>
</svg>`;

/* SVG 3 — NestJS request pipeline with guard (Slide 6). */
const guardPipeline = () => `<svg viewBox="0 0 1110 262" width="1110" height="262" font-family="Arial">
  <defs>
    <marker id="pArr" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto">
      <path d="M0,0 L10,5 L0,10 z" fill="#b85a2b"/>
    </marker>
    <marker id="pRed" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto">
      <path d="M0,0 L10,5 L0,10 z" fill="#c0392b"/>
    </marker>
  </defs>
  <!-- 4 stages -->
  <rect x="8" y="20" width="234" height="106" rx="12" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <text x="125" y="52" text-anchor="middle" font-size="19" font-weight="800" fill="#245077">1. HTTP Request</text>
  <text x="125" y="82" text-anchor="middle" font-size="16" font-family="Menlo,monospace" fill="#444">Authorization:</text>
  <text x="125" y="106" text-anchor="middle" font-size="16" font-family="Menlo,monospace" fill="#444">Bearer eyJhbG…</text>

  <line x1="244" y1="73" x2="292" y2="73" stroke="#b85a2b" stroke-width="3.5" marker-end="url(#pArr)"/>

  <rect x="298" y="20" width="244" height="106" rx="12" fill="#fff7ef" stroke="#e08a1e" stroke-width="3"/>
  <text x="420" y="52" text-anchor="middle" font-size="19" font-weight="800" fill="#b85a2b">2. AuthGuard</text>
  <text x="420" y="82" text-anchor="middle" font-size="16" fill="#444">extract Bearer token</text>
  <text x="420" y="106" text-anchor="middle" font-size="16" font-weight="700" font-family="Menlo,monospace" fill="#b85a2b">verifyAsync(token)</text>

  <line x1="544" y1="73" x2="592" y2="73" stroke="#b85a2b" stroke-width="3.5" marker-end="url(#pArr)"/>
  <text x="568" y="61" text-anchor="middle" font-size="16" font-weight="700" fill="#1f6b40">ok</text>

  <rect x="598" y="20" width="224" height="106" rx="12" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="710" y="52" text-anchor="middle" font-size="19" font-weight="800" fill="#1f6b40">3. Attach User</text>
  <text x="710" y="82" text-anchor="middle" font-size="16" font-family="Menlo,monospace" fill="#1f6b40">req.user =</text>
  <text x="710" y="106" text-anchor="middle" font-size="16" font-family="Menlo,monospace" fill="#444">{ id, roles }</text>

  <line x1="824" y1="73" x2="872" y2="73" stroke="#b85a2b" stroke-width="3.5" marker-end="url(#pArr)"/>

  <rect x="878" y="20" width="224" height="106" rx="12" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <text x="990" y="52" text-anchor="middle" font-size="19" font-weight="800" fill="#245077">4. Controller</text>
  <text x="990" y="82" text-anchor="middle" font-size="16" font-family="Menlo,monospace" fill="#444">GET /me</text>
  <text x="990" y="106" text-anchor="middle" font-size="16" fill="#1f6b40" font-weight="700">returns 200 JSON</text>

  <!-- Failure branch down from AuthGuard -->
  <line x1="420" y1="128" x2="420" y2="174" stroke="#c0392b" stroke-width="3.5" marker-end="url(#pRed)"/>
  <text x="454" y="158" font-size="16" font-weight="700" fill="#c0392b">fail</text>
  <rect x="195" y="180" width="430" height="72" rx="12" fill="#fdf0ee" stroke="#c0392b" stroke-width="2.5"/>
  <text x="410" y="210" text-anchor="middle" font-size="17" fill="#a52a1d">Missing, tampered, alg: none, wrong aud, expired</text>
  <text x="410" y="238" text-anchor="middle" font-size="17" font-weight="800" fill="#a52a1d">→ 401 Unauthorized (controller never runs)</text>

  <!-- Plug-in note on right -->
  <rect x="652" y="180" width="450" height="72" rx="12" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2"/>
  <text x="877" y="210" text-anchor="middle" font-size="17" font-weight="800" fill="#1f6b40">Both guard styles plug in at Step 2:</text>
  <text x="877" y="238" text-anchor="middle" font-size="16" fill="#444">Hand-written CanActivate  OR  AuthGuard('jwt')</text>
</svg>`;

/* SVG 4 — Passport split architecture (Slide 8). */
const passportSplit = () => `<svg viewBox="0 0 1110 138" width="1110" height="138" font-family="Arial">
  <defs>
    <marker id="psArr" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto">
      <path d="M0,0 L10,5 L0,10 z" fill="#b85a2b"/>
    </marker>
  </defs>
  <rect x="8" y="16" width="234" height="108" rx="12" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <text x="125" y="48" text-anchor="middle" font-size="17" font-weight="800" font-family="Menlo,monospace" fill="#245077">@UseGuards(</text>
  <text x="125" y="74" text-anchor="middle" font-size="17" font-weight="800" font-family="Menlo,monospace" fill="#245077">AuthGuard('jwt'))</text>
  <text x="125" y="106" text-anchor="middle" font-size="16" fill="#555">ready-made Nest guard</text>

  <line x1="244" y1="70" x2="288" y2="70" stroke="#b85a2b" stroke-width="3" marker-end="url(#psArr)"/>

  <rect x="294" y="16" width="322" height="108" rx="12" fill="#fff7ef" stroke="#e08a1e" stroke-width="2.5"/>
  <text x="455" y="46" text-anchor="middle" font-size="18" font-weight="800" fill="#b85a2b">JwtStrategy (passport-jwt)</text>
  <text x="455" y="76" text-anchor="middle" font-size="16" font-family="Menlo,monospace" fill="#444">ExtractJwt.fromAuthHeader…</text>
  <text x="455" y="106" text-anchor="middle" font-size="16" fill="#555">checks secret, alg, iss, aud, exp</text>

  <line x1="618" y1="70" x2="662" y2="70" stroke="#b85a2b" stroke-width="3" marker-end="url(#psArr)"/>

  <rect x="668" y="16" width="204" height="108" rx="12" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="770" y="50" text-anchor="middle" font-size="18" font-weight="800" font-family="Menlo,monospace" fill="#1f6b40">validate(p)</text>
  <text x="770" y="80" text-anchor="middle" font-size="16" fill="#555">maps payload</text>
  <text x="770" y="106" text-anchor="middle" font-size="16" font-family="Menlo,monospace" fill="#1f6b40">→ { id, roles }</text>

  <line x1="874" y1="70" x2="918" y2="70" stroke="#b85a2b" stroke-width="3" marker-end="url(#psArr)"/>

  <rect x="924" y="16" width="178" height="108" rx="12" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <text x="1013" y="64" text-anchor="middle" font-size="22" font-weight="800" font-family="Menlo,monospace" fill="#245077">req.user</text>
  <text x="1013" y="98" text-anchor="middle" font-size="16" fill="#555">ready in handler</text>
</svg>`;

/* SVG 5 — Real incident 2015: alg: none & CVE-2015-9235 (Slide 12). */
const cve2015Diagram = () => `<svg viewBox="0 0 1110 296" width="1110" height="296" font-family="Arial">
  <defs>
    <marker id="cRed" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto">
      <path d="M0,0 L10,5 L0,10 z" fill="#c0392b"/>
    </marker>
  </defs>
  <!-- Attack 1 -->
  <rect x="8" y="8" width="538" height="280" rx="14" fill="#fdf0ee" stroke="#c0392b" stroke-width="2.5"/>
  <text x="277" y="42" text-anchor="middle" font-size="21" font-weight="800" fill="#a52a1d">Attack 1: alg: "none" bypass</text>
  <rect x="30" y="60" width="494" height="54" rx="10" fill="#fff" stroke="#e3a59c" stroke-width="2"/>
  <text x="277" y="93" text-anchor="middle" font-size="16" font-weight="700" font-family="Menlo,monospace" fill="#a52a1d">{"alg":"none"}.{"sub":"1","roles":["admin"]}.</text>
  <line x1="277" y1="116" x2="277" y2="148" stroke="#c0392b" stroke-width="3" marker-end="url(#cRed)"/>
  <rect x="30" y="152" width="494" height="54" rx="10" fill="#fff7ef" stroke="#e08a1e" stroke-width="2"/>
  <text x="277" y="185" text-anchor="middle" font-size="17" fill="#333">Vulnerable library reads header → skips signature check</text>
  <text x="277" y="238" text-anchor="middle" font-size="18" font-weight="800" fill="#a52a1d">Attacker forges admin with zero key</text>
  <text x="277" y="268" text-anchor="middle" font-size="16" font-weight="700" fill="#1f6b40">Pinned Nest run → 401 "jwt signature is required"</text>

  <!-- Attack 2 -->
  <rect x="564" y="8" width="538" height="280" rx="14" fill="#fdf0ee" stroke="#c0392b" stroke-width="2.5"/>
  <text x="833" y="42" text-anchor="middle" font-size="21" font-weight="800" fill="#a52a1d">Attack 2: RS256 → HS256 (CVE-2015-9235)</text>
  <rect x="586" y="60" width="494" height="54" rx="10" fill="#fff" stroke="#e3a59c" stroke-width="2"/>
  <text x="833" y="93" text-anchor="middle" font-size="16" font-weight="700" fill="#333">Attacker signs HS256 using server’s PUBLIC RSA key</text>
  <line x1="833" y1="116" x2="833" y2="148" stroke="#c0392b" stroke-width="3" marker-end="url(#cRed)"/>
  <rect x="586" y="152" width="494" height="54" rx="10" fill="#fff7ef" stroke="#e08a1e" stroke-width="2"/>
  <text x="833" y="185" text-anchor="middle" font-size="17" fill="#333">Server expects RS256, but trusts token’s HS256 header</text>
  <text x="833" y="238" text-anchor="middle" font-size="18" font-weight="800" fill="#a52a1d">jsonwebtoken &lt; 4.2.2: attacker mints any user</text>
  <text x="833" y="268" text-anchor="middle" font-size="16" font-weight="700" fill="#1f6b40">Pinned algorithms: ['RS256'] → HS256 rejected</text>
</svg>`;

/* SVG 6 — Startup timeline trap (Slide 14). */
const startupTimeline = () => `<svg viewBox="0 0 1110 118" width="1110" height="118" font-family="Arial">
  <line x1="70" y1="50" x2="1040" y2="50" stroke="#bfbfbf" stroke-width="5" stroke-linecap="round"/>
  <circle cx="145" cy="50" r="12" fill="#c0392b" stroke="#fff" stroke-width="3"/>
  <text x="145" y="26" text-anchor="middle" font-size="18" font-weight="800" fill="#a52a1d">1. Module import</text>
  <text x="145" y="82" text-anchor="middle" font-size="16" font-family="Menlo,monospace" fill="#444">JWT_SECRET</text>
  <text x="145" y="106" text-anchor="middle" font-size="16" font-weight="700" fill="#a52a1d">is undefined</text>

  <circle cx="418" cy="50" r="12" fill="#e08a1e" stroke="#fff" stroke-width="3"/>
  <text x="418" y="26" text-anchor="middle" font-size="18" font-weight="800" fill="#b85a2b">2. ConfigModule</text>
  <text x="418" y="82" text-anchor="middle" font-size="16" fill="#444">loads .env file</text>
  <text x="418" y="106" text-anchor="middle" font-size="16" font-weight="700" fill="#b85a2b">(too late!)</text>

  <circle cx="691" cy="50" r="12" fill="#2f7d4f" stroke="#fff" stroke-width="3"/>
  <text x="691" y="26" text-anchor="middle" font-size="18" font-weight="800" fill="#1f6b40">3. App boots</text>
  <text x="691" y="82" text-anchor="middle" font-size="16" fill="#444">port 41701 opens</text>
  <text x="691" y="106" text-anchor="middle" font-size="16" font-weight="700" fill="#1f6b40">health check = 200</text>

  <circle cx="964" cy="50" r="12" fill="#c0392b" stroke="#fff" stroke-width="3"/>
  <text x="964" y="26" text-anchor="middle" font-size="18" font-weight="800" fill="#a52a1d">4. First POST /login</text>
  <text x="964" y="82" text-anchor="middle" font-size="16" font-weight="800" fill="#a52a1d">500 Internal error</text>
  <text x="964" y="106" text-anchor="middle" font-size="16" fill="#444">secret must have value</text>
</svg>`;

/* SVG 7 — On the job: External IdP + JWKS RS256 flow (Slide 16). */
const jwksFlow = () => `<svg viewBox="0 0 1110 248" width="1110" height="248" font-family="Arial">
  <defs>
    <marker id="jArr" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto">
      <path d="M0,0 L10,5 L0,10 z" fill="#b85a2b"/>
    </marker>
    <marker id="jOrg" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto">
      <path d="M0,0 L10,5 L0,10 z" fill="#e08a1e"/>
    </marker>
  </defs>
  <!-- IdP -->
  <rect x="8" y="14" width="292" height="112" rx="12" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <text x="154" y="48" text-anchor="middle" font-size="20" font-weight="800" fill="#245077">Client’s Identity Server</text>
  <text x="154" y="78" text-anchor="middle" font-size="16" fill="#555">Keycloak · Azure AD · Cognito</text>
  <text x="154" y="106" text-anchor="middle" font-size="16" font-weight="700" fill="#245077">Signs JWT with PRIVATE key</text>

  <!-- JWKS -->
  <rect x="8" y="152" width="292" height="82" rx="12" fill="#fff7ef" stroke="#e08a1e" stroke-width="2.5"/>
  <text x="154" y="185" text-anchor="middle" font-size="18" font-weight="800" fill="#b85a2b">JWKS Endpoint</text>
  <text x="154" y="214" text-anchor="middle" font-size="16" fill="#555">Publishes PUBLIC RSA keys</text>

  <!-- Client App -->
  <rect x="424" y="14" width="222" height="112" rx="12" fill="#fffaf5" stroke="#b85a2b" stroke-width="2.5"/>
  <text x="535" y="52" text-anchor="middle" font-size="20" font-weight="800" fill="#b85a2b">Client App</text>
  <text x="535" y="84" text-anchor="middle" font-size="16" fill="#555">sends Bearer RS256</text>
  <text x="535" y="108" text-anchor="middle" font-size="16" fill="#555">token on each call</text>

  <!-- NestJS API -->
  <rect x="768" y="14" width="334" height="220" rx="14" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="3"/>
  <text x="935" y="50" text-anchor="middle" font-size="22" font-weight="800" fill="#1f6b40">Your NestJS API</text>
  <text x="935" y="84" text-anchor="middle" font-size="17" font-weight="800" fill="#262626">Same AuthGuard code!</text>
  <text x="935" y="114" text-anchor="middle" font-size="16" fill="#555">Only verifyOptions change:</text>
  <rect x="802" y="128" width="266" height="62" rx="8" fill="#fff" stroke="#2f7d4f" stroke-width="2"/>
  <text x="935" y="154" text-anchor="middle" font-size="16" font-family="Menlo,monospace" fill="#1f6b40">algorithms: ['RS256']</text>
  <text x="935" y="178" text-anchor="middle" font-size="16" font-family="Menlo,monospace" fill="#1f6b40">publicKey from JWKS</text>
  <text x="935" y="218" text-anchor="middle" font-size="17" font-weight="800" fill="#1f6b40">Holds NO signing secret</text>

  <!-- Arrows -->
  <line x1="302" y1="70" x2="418" y2="70" stroke="#b85a2b" stroke-width="3.5" marker-end="url(#jArr)"/>
  <text x="354" y="50" text-anchor="middle" font-size="16" font-weight="700" fill="#b85a2b">RS256 JWT</text>
  <line x1="648" y1="70" x2="762" y2="70" stroke="#b85a2b" stroke-width="3.5" marker-end="url(#jArr)"/>
  <text x="702" y="50" text-anchor="middle" font-size="16" font-weight="700" fill="#b85a2b">Bearer</text>
  <line x1="302" y1="193" x2="762" y2="193" stroke="#e08a1e" stroke-width="3" stroke-dasharray="8 6" marker-end="url(#jOrg)"/>
  <text x="535" y="182" text-anchor="middle" font-size="16" font-weight="700" fill="#b85a2b">fetch &amp; cache public key (JWKS URL)</text>
</svg>`;

/* Thin vector icons for icards. */
const icoKey = iconSvg('<circle cx="7.5" cy="15.5" r="4.5"/><path d="M10.7 12.3 20 3M16 7l3 3M18 5l2.5 2.5"/>', '#336791');
const icoShield = iconSvg('<path d="M12 3 4 6v6c0 5 3.4 8.2 8 9 4.6-.8 8-4 8-9V6l-8-3z"/><path d="m9 12 2 2 4-4"/>', '#2f7d4f');
const icoSplit = iconSvg('<path d="M4 12h6l3-6h7M10 12l3 6h7"/>', '#e08a1e');
const icoBug = iconSvg('<path d="M8 9h8v6a4 4 0 0 1-8 0V9zM9 9V7a3 3 0 0 1 6 0v2M4 11h4M16 11h4M5 16l3-1M19 16l-3-1"/>', '#c0392b');
const icoIdp = iconSvg('<rect x="3" y="4" width="18" height="16" rx="2"/><circle cx="9" cy="11" r="2.5"/><path d="M14 10h4M14 14h4M6.5 16.5c.8-1.5 4.2-1.5 5 0"/>', '#336791');
const icoAlg = iconSvg('<rect x="5" y="11" width="14" height="9" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/>', '#e08a1e');
const icoTarget = iconSvg('<circle cx="12" cy="12" r="8"/><circle cx="12" cy="12" r="4"/><circle cx="12" cy="12" r="1"/>', '#2f7d4f');

export const slides = lamDeck({ chuong: 'Chapter 7 — Authentication and…', bai: '7.1' }, [
  {
    cover: true,
    t: 'JWT in Nest:<br>@nestjs/jwt, AuthGuard &amp; Passport',
    sub: 'Where the secret comes from, where the token is verified,<br>and what breaks when you wire it slightly wrong.',
  },

  {
    t: 'What you will get from this lesson',
    giua: true,
    body: icards([
      [icoKey, 'Async secret wiring', 'Register <b>JwtModule.registerAsync</b> from validated <code class="i">ConfigService</code> and pin <code class="i">verifyOptions</code> once.'],
      [icoSplit, 'Custom guard vs Passport', 'Build a 20-line <code class="i">CanActivate</code> guard, compare it with <code class="i">PassportStrategy</code>, and know when each fits.'],
      [icoShield, '7-token live test', 'Run 1 valid + 6 hostile tokens (tampered, <code class="i">alg: none</code>, wrong <code class="i">aud</code>, expired) through both guards.'],
      [icoBug, 'Real traps & hardening', 'Expose <code class="i">decode()</code> bugs, CVE-2015-9235, offline HS256 cracking, boot-time <code class="i">undefined</code> secrets, and Zod checks.'],
    ], 2, { fs: 20 }) +
    box('How this fits the course', 'Replaces Milestone 3’s shared <code class="i">x-api-key</code> with per-user JWTs. Deep JWT theory (header, <code class="i">alg</code>, 7 claims) is in <b>Authentication 4.1–4.3</b>; guard mechanics &amp; <code class="i">APP_GUARD</code> come from <b>NestJS 3.4</b>.', 'lam'),
  },

  {
    t: 'Everyday analogy: a festival wristband',
    body: `${wristbandSvg()}
<p style="font-size:21px;margin:0">A JWT is that sealed wristband: login verifies your password once, then every API request shows the token.</p>
${two(
  box('Guard = bartender', 'Inspects the cryptographic seal on every request before your controller handler runs.', 'xanh'),
  box('decode() = checking colour only', 'Anyone who draws a fake band with a marker gets served — we break this live on Slide 11.', 'do2'),
)}`,
  },

  {
    t: 'From a shared API key to a signed JWT',
    body: `${apiKeyVsJwt()}
${two(
  box('What this lesson focuses on', 'The <b>NestJS wiring</b>: where the secret comes from, where the token is checked, and what breaks when wired slightly wrong.', 'lam'),
  box('What changes in lab-booking', 'Routes can now inspect <code class="i">req.user.id</code> and <code class="i">req.user.roles</code> instead of only knowing “someone has the shared key”.', 'xanh'),
)}`,
  },

  {
    t: 'Register JwtModule with secret from config',
    body: ts(`@Module({
  imports: [
    ConfigModule.forRoot({ ignoreEnvFile: true, isGlobal: true }),
    JwtModule.registerAsync({
      inject: [ConfigService],
      useFactory: (cfg: ConfigService) => ({
        secret: cfg.getOrThrow<string>('JWT_SECRET'),
        signOptions: { expiresIn: '15m', issuer: 'lab-booking', audience: 'lab-booking-api' },
        verifyOptions: { algorithms: ['HS256'], issuer: 'lab-booking', audience: 'lab-booking-api' },
      }),
    }),
    PassportModule,
  ], controllers: [MeController], providers: [JwtAuthGuard, JwtStrategy],
})`, { sm: true, hl: [4, 7, 9] }) +
    cards([
      ['registerAsync + inject', 'Factory runs <b>after</b> <code class="i">ConfigModule</code> loads &amp; validates env vars (Lesson 5.1).'],
      ['signOptions', 'Defaults applied automatically to every <code class="i">jwt.sign()</code> / <code class="i">signAsync()</code> call.'],
      ['verifyOptions (pinned)', 'Checked on <b>every</b> <code class="i">verify()</code> — pinning <code class="i">algorithms</code>, <code class="i">issuer</code> &amp; <code class="i">audience</code> here prevents call-site mistakes.'],
    ], 3),
  },

  {
    t: 'Inside a Nest request: where the guard runs',
    body: `${guardPipeline()}
${two(
  box('Global protection (Lesson 3.4)', 'Register your JWT guard globally via <code class="i">APP_GUARD</code> so routes are protected by default, and mark open endpoints like login with <code class="i">@Public()</code>.', 'lam'),
  box('Same security underneath', 'Whether you write a custom guard or use <code class="i">@nestjs/passport</code>, the actual cryptographic check comes from <code class="i">jsonwebtoken</code>.', 'xanh'),
)}`,
  },

  {
    t: 'Way 1: a 20-line hand-written AuthGuard',
    body: ts(`@Injectable()
export class JwtAuthGuard implements CanActivate {
  constructor(private readonly jwt: JwtService) {}
  async canActivate(ctx: ExecutionContext): Promise<boolean> {
    const req = ctx.switchToHttp().getRequest<Request & { user?: NguoiDung }>();
    const [kieu, token] = req.headers.authorization?.split(' ') ?? [];
    if (kieu !== 'Bearer' || !token) throw new UnauthorizedException('Thiếu Bearer token');
    try {
      const p = await this.jwt.verifyAsync<Payload>(token);  // ✓ sig, alg, exp, iss, aud
      req.user = { id: Number(p.sub), roles: p.roles };
      return true;
    } catch (e) { throw new UnauthorizedException((e as Error).message); }
  }
}`, { sm: true, hl: [6, 9, 10] }) +
    steps([
      'Read <code class="i">Authorization</code> header and reject anything that is not <code class="i">Bearer &lt;token&gt;</code>.',
      'Call <code class="i">verifyAsync(token)</code> — enforces signature + module-wide <code class="i">verifyOptions</code>.',
      'Attach <code class="i">req.user = { id, roles }</code> and return <code class="i">true</code>; convert any error to HTTP <b>401</b>.',
    ]),
  },

  {
    t: "Way 2: Passport strategy + AuthGuard('jwt')",
    body: `${passportSplit()}
${ts(`@Injectable()
class JwtStrategy extends PassportStrategy(Strategy, 'jwt') {
  constructor(cfg: ConfigService) {
    super({
      jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(),
      secretOrKey: cfg.getOrThrow('JWT_SECRET'),
      algorithms: ['HS256'], issuer: 'lab-booking', audience: 'lab-booking-api',
    });
  }
  validate(p: Payload): NguoiDung { return { id: Number(p.sub), roles: p.roles }; }
}`, { sm: true, hl: [2, 7, 10] })}
${box('How Passport wires req.user', '<code class="i">validate(p)</code> runs <b>only after</b> signature, algorithm, issuer, audience &amp; expiry pass — its return value becomes <code class="i">req.user</code>.', 'xanh')}`,
  },

  {
    t: 'Experiment: 7 tokens through both guards',
    body: ts(`const tot = await jwt.signAsync({ sub: '7', roles: ['student'] });
const [h, , s] = tot.split('.');
const sua = \`\${h}.\${b64({ ...jwt.decode(tot), roles: ['admin'] })}.\${s}\`;      // tamper roles
const none = \`\${b64({ alg: 'none', typ: 'JWT' })}.\${b64({ sub: '1', roles: ['admin'], … })}.\`;
const khacAud = await jwt.signAsync({ sub: '7', roles: ['student'] }, { audience: 'payment-api' });
const hetHan = await jwt.signAsync({ sub: '7', roles: ['student'] }, { expiresIn: '1s' });
await new Promise((r) => setTimeout(r, 1100));`, { sm: true, hl: [3, 4, 5, 6] }) +
    bang(['#', 'Test case', 'What is sent', 'Expected'], [
      ['1', 'Missing header', 'no <code class="i">Authorization</code> header', '<span class="do">401</span>'],
      ['2', 'Malformed token', '<code class="i">Bearer abc</code> (not 3 dot-separated parts)', '<span class="do">401</span>'],
      ['3', 'Valid token', 'signed for <code class="i">sub: 7</code>, <code class="i">student</code>, valid <code class="i">iss/aud/exp</code>', '<span class="xanh">200</span>'],
      ['4', 'Tampered payload', 'payload edited to <code class="i">roles: [\'admin\']</code>, old signature kept', '<span class="do">401</span>'],
      ['5', '<code class="i">alg: none</code>', 'hand-made unsigned header + admin payload', '<span class="do">401</span>'],
      ['6', 'Wrong audience', 'valid signature, but <code class="i">aud: \'payment-api\'</code>', '<span class="do">401</span>'],
      ['7', 'Expired token', '<code class="i">expiresIn: \'1s\'</code>, waited 1,100 ms', '<span class="do">401</span>'],
    ], { co: 17, crit: true, hl: [2] }),
  },

  {
    t: 'Real run: /me vs /me-passport',
    body: term(`$ node dist/b71/jwt.js     # GET /me (guard tự viết) và /me-passport
—— GET /me
không header         → 401 {"message":"Thiếu Bearer token","error":"Unauthorized",…}
"Bearer abc"         → 401 {"message":"jwt malformed","error":"Unauthorized",…}
token đúng           → 200 {"id":7,"roles":["student"]}
đổi roles → admin    → 401 {"message":"invalid signature","error":"Unauthorized",…}
alg: none            → 401 {"message":"jwt signature is required","error":"Unauthorized",…}
aud của dịch vụ khác → 401 {"message":"jwt audience invalid. expected: lab-booking-api",…}
hết hạn 1 s          → 401 {"message":"jwt expired","error":"Unauthorized",…}
—— GET /me-passport
không header         → 401 {"message":"Unauthorized","statusCode":401}
token đúng           → 200 {"id":7,"roles":["student"]}
(5 bad tokens)       → 401 {"message":"Unauthorized","statusCode":401}   # all 6 rejected`, { sm: true, hl: [5, 12] }) +
    two(
      box('Do not leak error details to clients', 'Custom guard returned <code class="i">invalid signature</code> / <code class="i">jwt expired</code>; Passport returned bare <code class="i">Unauthorized</code>. Detailed reasons help attackers probe — log them on the server only.', 'do2'),
      box('Why aud matters in a company', 'Payment and booking services often share a signing key. Without <code class="i">audience</code> checking, a token minted for <code class="i">payment-api</code> works on <code class="i">lab-booking-api</code>.', 'lam'),
    ),
  },

  {
    t: 'The silent bug: decode() instead of verifyAsync()',
    body: vsd(
      `${ts(`this.jwt.decode<Payload>(token)`, { sm: true })}<p style="font-size:18px;margin:6px 0 0">Only base64-decodes the payload — meant for reading an already-trusted token (e.g. expiry in UI), <b>never</b> for auth.</p>`,
      `${ts(`await this.jwt.verifyAsync<Payload>(token)`, { sm: true })}<p style="font-size:18px;margin:6px 0 0">Verifies cryptographic signature, pinned <code class="i">alg</code>, <code class="i">exp</code>, <code class="i">iss</code>, and <code class="i">aud</code> on every request.</p>`,
      '✗ Wrong — jwt.decode()',
      '✓ Right — jwt.verifyAsync()',
    ) +
    term(`$ GUARD=decode node dist/b71/jwt.js
không header         → 401 {"message":"Thiếu Bearer token","error":"Unauthorized",…}
"Bearer abc"         → 401 {"message":"Cannot read properties of null (reading 'sub')",…}
token đúng           → 200 {"id":7,"roles":["student"]}
đổi roles → admin    → 200 {"id":7,"roles":["admin"]}
alg: none            → 200 {"id":1,"roles":["admin"]}
aud của dịch vụ khác → 200 {"id":7,"roles":["student"]}
hết hạn 1 s          → 200 {"id":7,"roles":["student"]}`, { sm: true, hl: [5, 6, 7, 8] }) +
    box('Why manual tests miss it completely', 'The valid token still gets <b>200</b>, so every manual happy-path check passes while 4 forged/dead tokens walk right in. Put all 6 bad tokens into your e2e suite (Lab 7.6).', 'do2'),
  },

  {
    t: 'Real incident (2015): trusting the token’s alg header',
    body: `${cve2015Diagram()}
${box('The universal fix: the server decides the algorithm', 'Disclosed <b>31 March 2015</b> by Tim McLean (Auth0 blog). Pin <code class="i">verifyOptions: { algorithms: [\'HS256\'] }</code> (or <code class="i">[\'RS256\']</code>) on the server so an incoming token header can never downgrade to <code class="i">none</code> or switch asymmetric RS256 to symmetric HS256.', 'xanh')}`,
  },

  {
    t: 'Weak HS256 secrets: offline cracking',
    body: runTs(`import { createHmac } from 'node:crypto';
const token = new JwtService({ secret: process.env.KHOA_YEU }).sign({ sub: '7', roles: ['student'] });
const [h, p, s] = token.split('.');
const TU_DIEN = ['123456', 'password', 'admin', 'jwt', 'changeme', …, 'secret', 'mysecret', 'labbooking'];
const ky = (k: string) => createHmac('sha256', k).update(\`\${h}.\${p}\`).digest('base64url');
const thay = TU_DIEN.find((k) => ky(k) === s);       // offline — zero HTTP calls to server
// benchmark: 300_000 HMAC tries on 1 CPU core → extrapolate 32-char random secret`, `$ KHOA_YEU=secret node dist/b71/doan.js
khoá "secret" → tìm thấy: secret sau 0.19 ms
tốc độ thử trên 1 nhân CPU: ~619 nghìn khoá/giây
khoá 32 ký tự ngẫu nhiên [A-Za-z0-9] (~190 bit): cần ~10^44 năm
$ KHOA_YEU=k7Gm2pQx9vT4rW8yN3bF6hJ1sL5dZ0cA node dist/b71/doan.js
khoá "k7Gm2pQx9vT4rW8yN3bF6hJ1sL5dZ0cA" → tìm thấy: không sau 0.33 ms
tốc độ thử trên 1 nhân CPU: ~566 nghìn khoá/giây`, { hl: [5, 6], hlOut: [2, 3, 4] }) +
    box('Never hand-type a secret', 'Generate it with <code class="i">openssl rand -base64 32</code>. At ~600k tries/sec on one CPU core (and far faster on a GPU), wordlists crack weak secrets offline in seconds — once leaked, attackers mint tokens for any user and role.', 'do2'),
  },

  {
    t: 'Startup trap: undefined secret until first login',
    body: `${startupTimeline()}
${runTs(`@Controller() class AuthController {
  constructor(private readonly jwt: JwtService) {}
  @Post('login') login() { return { accessToken: this.jwt.sign({ sub: '7' }) }; }
}
@Module({ imports: [JwtModule.register({ secret: process.env.JWT_SECRET })], controllers: [AuthController] })
class AppModule {}`, `$ JWT_SECRET= node dist/b71/thieu-khoa.js
ứng dụng đã khởi động, nghe cổng 41701
[Nest] ERROR [ExceptionsHandler] Error: secretOrPrivateKey must have a value
POST /login → 500 {"statusCode":500,"message":"Internal server error"}`, { hl: [5], hlOut: [2, 3, 4] })}
${box('Fix', 'Use <code class="i">JwtModule.registerAsync</code> + <code class="i">ConfigService</code> and validate secret length at startup.', 'xanh')}`,
  },

  {
    t: 'Hand-written guard vs Passport: when to pick which',
    giua: true,
    body: bang(['Criterion', 'Hand-written guard', 'Passport (@nestjs/passport)'], [
      ['Size for JWT', '~20 lines, every line visible', 'strategy + guard + 3 packages'],
      ['Error messages', 'yours to choose &amp; control', 'bare 401 unless you override <code class="i">handleRequest</code>'],
      ['Strong point', 'easy to read &amp; unit-test; enough for Bearer JWT', '500+ strategies: Google/Microsoft OAuth, SAML, LDAP, local login'],
      ['Pick when', 'one token type you issue yourself', 'several login methods, or an existing codebase already on Passport'],
    ], { co: 20, crit: true }) +
    two(
      box('Rule of thumb', 'Single Bearer JWT issued by your Nest API → <b>start with the 20-line guard</b>. Add Passport when multiple auth strategies actually justify it.', 'xanh'),
      box('Still learn PassportStrategy', 'Many company Nest projects use Passport because official docs taught it for years — reading <code class="i">PassportStrategy</code> code is a required skill.', 'lam'),
    ),
  },

  {
    t: 'On the job: external IdP & RS256 / JWKS',
    body: `${jwksFlow()}
${icards([
  [icoIdp, 'Day-one question 1', '<b>Who issues tokens?</b> Keycloak, Azure AD, Cognito, or our own service — and where is the JWKS URL?'],
  [icoAlg, 'Day-one question 2', '<b>Which algorithm?</b> Pin <code class="i">RS256</code> (or <code class="i">ES256</code>) in <code class="i">verifyOptions</code>; never accept HS256 with a public key.'],
  [icoTarget, 'Day-one question 3', '<b>Which audience is ours?</b> Check <code class="i">aud</code> so tokens issued for another internal API are rejected.'],
], 3, { fs: 18 })}`,
  },

  {
    t: 'Exercise (15 min): harden startup & error responses',
    giua: true,
    body: steps([
      'Refuse to start if <code class="i">JWT_SECRET</code> is shorter than <b>32 characters</b> (validate with Zod at boot).',
      'Send the client only a bare <b>401 Unauthorized</b>; log the real failure reason with <code class="i">req.method</code> and <code class="i">req.url</code>.',
    ]) +
    ts(`@Injectable() class JwtAuthGuard implements CanActivate {
  private readonly log = new Logger('JwtAuthGuard'); constructor(private readonly jwt: JwtService) {}
  async canActivate(ctx: ExecutionContext) {
    const req = ctx.switchToHttp().getRequest();
    const [kieu, token] = req.headers.authorization?.split(' ') ?? [];
    try {
      if (kieu !== 'Bearer' || !token) throw new Error('thiếu Bearer');
      req.user = await this.jwt.verifyAsync(token); return true;
    } catch (e) {
      this.log.warn(\`từ chối \${req.method} \${req.url}: \${(e as Error).message}\`);
      throw new UnauthorizedException();       // client sees bare 401 only
    }
  }
}`, { sm: true, hl: [2, 10, 11] }),
  },

  {
    t: 'Exercise solution: module wiring & real output',
    body: runTs(`const EnvSchema = z.object({ JWT_SECRET: z.string().min(32, 'JWT_SECRET phải ≥ 32 ký tự (…)') });
@Module({ imports: [
  ConfigModule.forRoot({ ignoreEnvFile: true, isGlobal: true, validate: (e) => EnvSchema.parse(e) }),
  JwtModule.registerAsync({ inject: [ConfigService], useFactory: (c: ConfigService) => ({
    secret: c.getOrThrow('JWT_SECRET'), verifyOptions: { algorithms: ['HS256'] },
  }) }),
], controllers: [MeController], providers: [JwtAuthGuard] })`, `$ JWT_SECRET=secret node dist/b71/bt.js; echo "exit $?"
[Nest] ERROR [ExceptionHandler] ZodError: [
    "message": "JWT_SECRET phải ≥ 32 ký tự (openssl rand -base64 32)"
exit 1
$ JWT_SECRET=$(openssl rand -base64 32) node dist/b71/bt.js
[Nest] WARN [JwtAuthGuard] từ chối GET /me: jwt malformed
GET /me "Bearer abc" → 401 {"message":"Unauthorized","statusCode":401}`, { hl: [1, 3, 5], hlOut: [2, 4, 6, 7] }) +
    two(
      box('Fail fast before any port opens', 'Zod runs inside <code class="i">ConfigModule.forRoot</code> — a weak secret exits with code <b>1</b> immediately.', 'xanh'),
      box('Clean client, actionable log', 'Client gets <code class="i">{"message":"Unauthorized"}</code>; server log captures <code class="i">GET /me: jwt malformed</code>.', 'lam'),
    ),
  },

  {
    t: 'Check yourself & interview questions',
    giua: true,
    body: steps([
      'How do you protect NestJS routes with JWT app-wide without repeating <code class="i">@UseGuards</code>?',
      'What is the difference between <code class="i">jwt.decode()</code> and <code class="i">jwt.verifyAsync()</code>?',
      'When should you write a custom guard vs adopting <code class="i">@nestjs/passport</code>?',
      'Why must <code class="i">algorithms</code> be pinned in <code class="i">verifyOptions</code>?',
    ]) +
    box('Answers', `<div style="display:flex;flex-direction:column;gap:7px;font-size:19.5px;line-height:1.4">
<div><b>1)</b> Register <code class="i">JwtModule.registerAsync</code> (secret from config), write a guard calling <code class="i">verifyAsync</code> to set <code class="i">req.user</code>, bind it globally via <code class="i">APP_GUARD</code>, and mark open routes <code class="i">@Public()</code>.</div>
<div><b>2)</b> <code class="i">decode</code> only base64-reads the payload; <code class="i">verifyAsync</code> checks signature, <code class="i">alg</code>, <code class="i">exp</code>, <code class="i">iss</code>, and <code class="i">aud</code> — only <code class="i">verify</code> belongs in a guard.</div>
<div><b>3)</b> Custom 20-line guard for a single Bearer JWT; Passport for multiple strategies (OAuth, SAML, LDAP, local) or an existing Passport codebase.</div>
<div><b>4)</b> Stops tokens from choosing <code class="i">alg: none</code> or switching RS256 to HS256 using the server’s public RSA key (<b>CVE-2015-9235</b>).</div>
</div>`, 'xanh'),
  },

  {
    t: 'Summary & key terms',
    giua: true,
    body: `<ul style="font-size:21px;line-height:1.36">
<li>Register <code class="i">JwtModule</code> <b>asynchronously</b> from validated config; pin <code class="i">algorithms</code>, <code class="i">issuer</code> &amp; <code class="i">audience</code> in <code class="i">verifyOptions</code>.</li>
<li>A 20-line guard is enough for Bearer JWT; <b>Passport</b> earns its weight with multiple login strategies.</li>
<li><code class="i">decode()</code> in a guard lets forged, unsigned &amp; expired tokens pass while the happy path stays green — always test bad tokens.</li>
<li>Weak HS256 secrets crack offline from 1 token; an <code class="i">undefined</code> secret fails only at first login with 500.</li>
</ul>
<div style="display:flex;flex-wrap:wrap;gap:8px;font-size:17px">
  ${kw('JwtModule.registerAsync', 'async factory after ConfigService')}
  ${kw('verifyAsync', 'checks sig, alg, exp, iss, aud')}
  ${kw('decode', 'base64 read only — never for auth')}
  ${kw('PassportStrategy', 'validate() result → req.user')}
  ${kw('aud (audience)', 'blocks tokens from other services')}
  ${kw('HS256 secret', '≥ 32 random bytes (openssl rand)')}
</div>
${box('Go deeper & next', 'Related: <b>Authentication 4.1–4.3</b> (JWT structure, <code class="i">alg</code>, 7 claims) · <b>NestJS 3.4</b> (Guards, <code class="i">APP_GUARD</code>, <code class="i">@Public()</code>). Next: login, password hashing &amp; issuing real tokens in Chapter 7.', 'lam')}`,
  },
]);
