/**
 * nst-07-2 — NestJS · Chapter 7 · Lesson 7.2 "Register and login: hashing, access + refresh tokens, logout" (slide EN, kiểu FU).
 * Nguồn: ngu-canh/bai-web.html. Mã và output chạy thật trên Node 22 · Nest 12 · argon2@0.45.2.
 */
import { lamDeck, ts, term, bang, two, box, icards, iconSvg, kw, vsd, c } from './_nst-chung.mjs';

export const deck = {
  key: 'nst-07-2',
  code: 'NEST 7.2',
  title: 'Register & login: hashing, tokens & logout',
  sub: 'argon2id · access JWT · opaque rotating refresh · timing & libuv cost',
};

/* Slide 3: Hotel key card (access JWT) vs front desk booking (refresh token). */
const hotelSvg = () => `<svg viewBox="0 0 1110 275" width="1110" height="275" font-family="Arial">
  <defs>
    <marker id="m-ht-b" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#336791"/></marker>
    <marker id="m-ht-o" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#b85a2b"/></marker>
  </defs>
  <!-- Left: Key card -->
  <rect x="8" y="8" width="520" height="258" rx="14" fill="#eef4fa" stroke="#336791" stroke-width="3"/>
  <text x="268" y="42" text-anchor="middle" font-size="22" font-weight="800" fill="#245077">Hotel Key Card = Access Token (JWT)</text>
  <!-- Card graphic -->
  <rect x="34" y="70" width="132" height="82" rx="10" fill="#336791"/>
  <rect x="50" y="88" width="32" height="24" rx="4" fill="#ffd54f"/>
  <rect x="50" y="124" width="96" height="8" rx="4" fill="#dbe7f3" opacity=".8"/>
  <path d="M142,92 Q154,100 142,108 M150,86 Q166,100 150,114" fill="none" stroke="#fff" stroke-width="2.5" stroke-linecap="round"/>
  <!-- Arrow -->
  <line x1="176" y1="112" x2="264" y2="112" stroke="#336791" stroke-width="3.5" marker-end="url(#m-ht-b)"/>
  <text x="220" y="98" text-anchor="middle" font-size="16" font-weight="700" fill="#245077">offline tap</text>
  <!-- Room door -->
  <rect x="276" y="58" width="92" height="114" rx="6" fill="#fff" stroke="#336791" stroke-width="3"/>
  <rect x="288" y="70" width="68" height="38" rx="3" fill="#eef4fa" stroke="#c9dbec" stroke-width="1.5"/>
  <circle cx="352" cy="126" r="7" fill="#2f7d4f"/>
  <rect x="340" y="138" width="18" height="6" rx="3" fill="#404040"/>
  <!-- Offline badge -->
  <rect x="384" y="82" width="128" height="60" rx="10" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2"/>
  <text x="448" y="108" text-anchor="middle" font-size="16" font-weight="800" fill="#1f6b40">Never calls</text>
  <text x="448" y="130" text-anchor="middle" font-size="16" font-weight="800" fill="#1f6b40">the desk!</text>
  <text x="268" y="210" text-anchor="middle" font-size="18" fill="#333">Opens your room for one night (15 min)</text>
  <text x="268" y="242" text-anchor="middle" font-size="16" font-weight="700" fill="#c0392b">Still works until it expires — even after checkout!</text>

  <!-- Right: Front desk -->
  <rect x="582" y="8" width="520" height="258" rx="14" fill="#fff7ef" stroke="#e08a1e" stroke-width="3"/>
  <text x="842" y="42" text-anchor="middle" font-size="22" font-weight="800" fill="#b85a2b">Front Desk Booking = Refresh Token</text>
  <!-- Reception counter -->
  <rect x="610" y="114" width="144" height="56" rx="8" fill="#e08a1e" fill-opacity=".2" stroke="#b85a2b" stroke-width="3"/>
  <rect x="602" y="104" width="160" height="14" rx="5" fill="#e08a1e"/>
  <path d="M660,104 A22,22 0 0,1 704,104 Z" fill="#ffd54f" stroke="#b85a2b" stroke-width="2.5"/>
  <line x1="682" y1="82" x2="682" y2="75" stroke="#b85a2b" stroke-width="3" stroke-linecap="round"/>
  <text x="682" y="149" text-anchor="middle" font-size="17" font-weight="800" fill="#b85a2b">Front Desk</text>
  <!-- Arrow -->
  <line x1="766" y1="114" x2="848" y2="114" stroke="#b85a2b" stroke-width="3.5" marker-end="url(#m-ht-o)"/>
  <text x="807" y="100" text-anchor="middle" font-size="16" font-weight="700" fill="#b85a2b">checks</text>
  <!-- Booking record -->
  <rect x="860" y="64" width="220" height="104" rx="10" fill="#fff" stroke="#e08a1e" stroke-width="2.5"/>
  <text x="970" y="92" text-anchor="middle" font-size="18" font-weight="800" fill="#b85a2b">Booking Ledger</text>
  <text x="970" y="120" text-anchor="middle" font-size="16" fill="#404040" font-family="Menlo,monospace">family: f719</text>
  <text x="970" y="148" text-anchor="middle" font-size="16" font-weight="700" fill="#1f6b40">ACTIVE · 7 days</text>
  <text x="842" y="210" text-anchor="middle" font-size="18" fill="#333">Lets you get a fresh key card tomorrow (7 days)</text>
  <text x="842" y="242" text-anchor="middle" font-size="16" font-weight="700" fill="#1f6b40">Check out (logout) → desk cancels booking at once</text>
</svg>`;

/* Slide 4: Stateless JWT check vs Stateful opaque refresh check. */
const twoTokensSvg = () => `<svg viewBox="0 0 1110 150" width="1110" height="150" font-family="Arial">
  <defs>
    <marker id="m-tt-b" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#336791"/></marker>
    <marker id="m-tt-o" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#b85a2b"/></marker>
  </defs>
  <rect x="4" y="4" width="538" height="142" rx="12" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <text x="273" y="30" text-anchor="middle" font-size="18" font-weight="800" fill="#245077">Access token (JWT) — stateless</text>
  <rect x="18" y="44" width="124" height="58" rx="8" fill="#fff" stroke="#336791" stroke-width="2"/>
  <text x="80" y="69" text-anchor="middle" font-size="17" font-weight="700" fill="#245077">Client</text>
  <text x="80" y="91" text-anchor="middle" font-size="16" fill="#555">Bearer JWT</text>
  <line x1="144" y1="73" x2="184" y2="73" stroke="#336791" stroke-width="3" marker-end="url(#m-tt-b)"/>
  <rect x="188" y="44" width="164" height="58" rx="8" fill="#fff" stroke="#336791" stroke-width="2"/>
  <text x="270" y="69" text-anchor="middle" font-size="17" font-weight="700" fill="#245077">JwtAuthGuard</text>
  <text x="270" y="91" text-anchor="middle" font-size="16" fill="#555">verify sig + exp</text>
  <line x1="354" y1="73" x2="394" y2="73" stroke="#336791" stroke-width="3" marker-end="url(#m-tt-b)"/>
  <rect x="398" y="44" width="128" height="58" rx="8" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2"/>
  <text x="462" y="69" text-anchor="middle" font-size="17" font-weight="700" fill="#1f6b40">Route</text>
  <text x="462" y="91" text-anchor="middle" font-size="16" fill="#555">0 DB hits</text>
  <text x="273" y="130" text-anchor="middle" font-size="16" font-weight="700" fill="#245077">Fast on every API call · cannot be recalled before exp</text>

  <rect x="568" y="4" width="538" height="142" rx="12" fill="#fff7ef" stroke="#e08a1e" stroke-width="2.5"/>
  <text x="837" y="30" text-anchor="middle" font-size="18" font-weight="800" fill="#b85a2b">Refresh token (opaque) — stateful</text>
  <rect x="582" y="44" width="124" height="58" rx="8" fill="#fff" stroke="#e08a1e" stroke-width="2"/>
  <text x="644" y="69" text-anchor="middle" font-size="17" font-weight="700" fill="#b85a2b">Client</text>
  <text x="644" y="91" text-anchor="middle" font-size="16" fill="#555">32B string</text>
  <line x1="708" y1="73" x2="744" y2="73" stroke="#b85a2b" stroke-width="3" marker-end="url(#m-tt-o)"/>
  <rect x="748" y="44" width="148" height="58" rx="8" fill="#fff" stroke="#e08a1e" stroke-width="2"/>
  <text x="822" y="69" text-anchor="middle" font-size="17" font-weight="700" fill="#b85a2b">AuthService</text>
  <text x="822" y="91" text-anchor="middle" font-size="16" fill="#555">sha256(token)</text>
  <line x1="898" y1="73" x2="934" y2="73" stroke="#b85a2b" stroke-width="3" marker-end="url(#m-tt-o)"/>
  <rect x="938" y="44" width="152" height="58" rx="8" fill="#fff" stroke="#b85a2b" stroke-width="2"/>
  <text x="1014" y="69" text-anchor="middle" font-size="17" font-weight="700" fill="#b85a2b">RefreshRepo</text>
  <text x="1014" y="91" text-anchor="middle" font-size="16" fill="#555">lookup + rotate</text>
  <text x="837" y="130" text-anchor="middle" font-size="16" font-weight="700" fill="#b85a2b">Checked on every renewal · revocable &amp; family-tracked</text>
</svg>`;

/* Slide 5: AuthModule 4 endpoints + /me architecture. */
const archSvg = () => `<svg viewBox="0 0 1110 255" width="1110" height="255" font-family="Arial">
  <defs>
    <marker id="m-ar" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#b85a2b"/></marker>
    <marker id="m-ag" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#2f7d4f"/></marker>
  </defs>
  <!-- Left: 5 routes -->
  <rect x="6" y="8" width="322" height="40" rx="8" fill="#eef4fa" stroke="#336791" stroke-width="2"/>
  <text x="20" y="34" font-size="16" font-weight="700" fill="#245077" font-family="Menlo,monospace">POST /auth/register → 201</text>
  <rect x="6" y="58" width="322" height="40" rx="8" fill="#eef4fa" stroke="#336791" stroke-width="2"/>
  <text x="20" y="84" font-size="16" font-weight="700" fill="#245077" font-family="Menlo,monospace">POST /auth/login    → 200</text>
  <rect x="6" y="108" width="322" height="40" rx="8" fill="#fff7ef" stroke="#e08a1e" stroke-width="2"/>
  <text x="20" y="134" font-size="16" font-weight="700" fill="#b85a2b" font-family="Menlo,monospace">POST /auth/refresh  → 200</text>
  <rect x="6" y="158" width="322" height="40" rx="8" fill="#fff7ef" stroke="#e08a1e" stroke-width="2"/>
  <text x="20" y="184" font-size="16" font-weight="700" fill="#b85a2b" font-family="Menlo,monospace">POST /auth/logout   → 204</text>
  <rect x="6" y="208" width="322" height="40" rx="8" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2"/>
  <text x="20" y="234" font-size="16" font-weight="700" fill="#1f6b40" font-family="Menlo,monospace">GET  /auth/me       → 200</text>

  <!-- Arrows routes → AuthService -->
  <line x1="330" y1="28" x2="394" y2="66" stroke="#b85a2b" stroke-width="2.5" marker-end="url(#m-ar)"/>
  <line x1="330" y1="78" x2="394" y2="96" stroke="#b85a2b" stroke-width="2.5" marker-end="url(#m-ar)"/>
  <line x1="330" y1="128" x2="394" y2="128" stroke="#b85a2b" stroke-width="2.5" marker-end="url(#m-ar)"/>
  <line x1="330" y1="178" x2="394" y2="158" stroke="#b85a2b" stroke-width="2.5" marker-end="url(#m-ar)"/>
  <line x1="330" y1="228" x2="722" y2="228" stroke="#2f7d4f" stroke-width="2.5" stroke-dasharray="7 5" marker-end="url(#m-ag)"/>
  <text x="518" y="218" text-anchor="middle" font-size="16" font-weight="700" fill="#1f6b40">JwtAuthGuard verifies JWT directly (0 DB hits)</text>

  <!-- Middle: AuthService -->
  <rect x="400" y="18" width="262" height="174" rx="12" fill="#fffaf5" stroke="#e08a1e" stroke-width="3"/>
  <text x="531" y="48" text-anchor="middle" font-size="22" font-weight="800" fill="#b85a2b">AuthService</text>
  <text x="531" y="78" text-anchor="middle" font-size="16" fill="#404040">register() · argon2.hash</text>
  <text x="531" y="104" text-anchor="middle" font-size="16" fill="#404040">login() · dummy verify</text>
  <text x="531" y="130" text-anchor="middle" font-size="16" fill="#404040">rotate() · family reuse check</text>
  <text x="531" y="156" text-anchor="middle" font-size="16" fill="#404040">logout() · mark revokedAt</text>
  <text x="531" y="180" text-anchor="middle" font-size="16" fill="#404040">capCap() · issue pair</text>

  <!-- Arrows AuthService → Repos / JwtService -->
  <line x1="664" y1="54" x2="722" y2="44" stroke="#b85a2b" stroke-width="2.5" marker-end="url(#m-ar)"/>
  <line x1="664" y1="112" x2="722" y2="122" stroke="#b85a2b" stroke-width="2.5" marker-end="url(#m-ar)"/>
  <line x1="664" y1="166" x2="722" y2="202" stroke="#b85a2b" stroke-width="2.5" marker-end="url(#m-ar)"/>

  <!-- Right: 3 dependencies -->
  <rect x="728" y="8" width="374" height="68" rx="10" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <text x="748" y="36" font-size="19" font-weight="800" fill="#245077">UsersRepo</text>
  <text x="748" y="62" font-size="16" fill="#555">email.toLowerCase(), argon2id hash</text>

  <rect x="728" y="90" width="374" height="68" rx="10" fill="#fff7ef" stroke="#e08a1e" stroke-width="2.5"/>
  <text x="748" y="118" font-size="19" font-weight="800" fill="#b85a2b">RefreshRepo</text>
  <text x="748" y="144" font-size="16" fill="#555">Map&lt;sha256, Refresh&gt; · family, status</text>

  <rect x="728" y="176" width="374" height="72" rx="10" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="748" y="206" font-size="19" font-weight="800" fill="#1f6b40">JwtService</text>
  <text x="748" y="232" font-size="16" fill="#555">signAsync({ sub, roles }) · 15 min exp</text>
</svg>`;

/* Slide 6: Refresh token hashed with SHA-256 before storage. */
const refreshStoreSvg = () => `<svg style="flex-shrink:0" viewBox="0 0 1110 116" width="1110" height="116" font-family="Arial">
  <defs>
    <marker id="m-sh" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#b85a2b"/></marker>
  </defs>
  <rect x="6" y="10" width="236" height="96" rx="10" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <text x="124" y="38" text-anchor="middle" font-size="18" font-weight="800" fill="#245077">Raw refreshToken</text>
  <text x="124" y="64" text-anchor="middle" font-size="16" fill="#404040" font-family="Menlo,monospace">randomBytes(32)</text>
  <text x="124" y="90" text-anchor="middle" font-size="16" fill="#555">sent to client only</text>

  <line x1="244" y1="58" x2="306" y2="58" stroke="#b85a2b" stroke-width="3" marker-end="url(#m-sh)"/>
  <text x="275" y="44" text-anchor="middle" font-size="16" font-weight="700" fill="#c0392b">never</text>
  <text x="275" y="80" text-anchor="middle" font-size="16" font-weight="700" fill="#c0392b">saved</text>

  <rect x="312" y="16" width="184" height="84" rx="10" fill="#fff7ef" stroke="#e08a1e" stroke-width="2.5"/>
  <text x="404" y="48" text-anchor="middle" font-size="18" font-weight="800" fill="#b85a2b">sha256(token)</text>
  <text x="404" y="76" text-anchor="middle" font-size="16" fill="#555">fast 256-bit hash</text>

  <line x1="498" y1="58" x2="554" y2="58" stroke="#b85a2b" stroke-width="3" marker-end="url(#m-sh)"/>
  <text x="526" y="44" text-anchor="middle" font-size="16" font-weight="700" fill="#b85a2b">key</text>

  <rect x="560" y="10" width="276" height="96" rx="10" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="698" y="38" text-anchor="middle" font-size="18" font-weight="800" fill="#1f6b40">RefreshRepo.ds</text>
  <text x="698" y="64" text-anchor="middle" font-size="16" fill="#404040">{ hash, userId, family,</text>
  <text x="698" y="90" text-anchor="middle" font-size="16" fill="#404040">expiresAt, revokedAt }</text>

  <line x1="838" y1="58" x2="884" y2="58" stroke="#b85a2b" stroke-width="3" marker-end="url(#m-sh)"/>

  <rect x="890" y="10" width="214" height="96" rx="10" fill="#fdf0ee" stroke="#c0392b" stroke-width="2.5"/>
  <text x="997" y="38" text-anchor="middle" font-size="18" font-weight="800" fill="#a52a1d">If DB leaks?</text>
  <text x="997" y="64" text-anchor="middle" font-size="16" fill="#404040">Only hashes inside</text>
  <text x="997" y="90" text-anchor="middle" font-size="16" font-weight="700" fill="#1f6b40">Cannot replay!</text>
</svg>`;

/* Slide 7: Anatomy of real stored argon2id hash string. */
const argonAnatomySvg = () => `<svg viewBox="0 0 1110 162" width="1110" height="162" font-family="Arial">
  <rect x="24" y="12" width="212" height="50" rx="8" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <text x="130" y="45" text-anchor="middle" font-size="22" font-weight="800" fill="#245077" font-family="Menlo,monospace">$argon2id</text>

  <rect x="242" y="12" width="118" height="50" rx="8" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="301" y="45" text-anchor="middle" font-size="22" font-weight="800" fill="#1f6b40" font-family="Menlo,monospace">$v=19</text>

  <rect x="366" y="12" width="176" height="50" rx="8" fill="#fff7ef" stroke="#e08a1e" stroke-width="2.5"/>
  <text x="454" y="45" text-anchor="middle" font-size="22" font-weight="800" fill="#b85a2b" font-family="Menlo,monospace">$m=65536</text>

  <rect x="548" y="12" width="98" height="50" rx="8" fill="#fdf0ee" stroke="#c0392b" stroke-width="2.5"/>
  <text x="597" y="45" text-anchor="middle" font-size="22" font-weight="800" fill="#a52a1d" font-family="Menlo,monospace">,t=3</text>

  <rect x="652" y="12" width="98" height="50" rx="8" fill="#f3effa" stroke="#6c4fa1" stroke-width="2.5"/>
  <text x="701" y="45" text-anchor="middle" font-size="22" font-weight="800" fill="#523783" font-family="Menlo,monospace">,p=4</text>

  <rect x="756" y="12" width="330" height="50" rx="8" fill="#f4f4f4" stroke="#555" stroke-width="2.5"/>
  <text x="921" y="45" text-anchor="middle" font-size="22" font-weight="800" fill="#333" font-family="Menlo,monospace">$P… (salt + hash)</text>

  <!-- Connector ticks -->
  <line x1="130" y1="64" x2="130" y2="96" stroke="#336791" stroke-width="2.5"/>
  <line x1="301" y1="64" x2="301" y2="96" stroke="#2f7d4f" stroke-width="2.5"/>
  <line x1="454" y1="64" x2="454" y2="96" stroke="#e08a1e" stroke-width="2.5"/>
  <line x1="597" y1="64" x2="597" y2="96" stroke="#c0392b" stroke-width="2.5"/>
  <line x1="701" y1="64" x2="701" y2="96" stroke="#6c4fa1" stroke-width="2.5"/>
  <line x1="921" y1="64" x2="921" y2="96" stroke="#555" stroke-width="2.5"/>

  <!-- Labels -->
  <text x="130" y="122" text-anchor="middle" font-size="17" font-weight="700" fill="#245077">argon2id</text>
  <text x="130" y="146" text-anchor="middle" font-size="16" fill="#555">memory-hard</text>

  <text x="301" y="122" text-anchor="middle" font-size="17" font-weight="700" fill="#1f6b40">version</text>
  <text x="301" y="146" text-anchor="middle" font-size="16" fill="#555">v1.3 (19)</text>

  <text x="454" y="122" text-anchor="middle" font-size="17" font-weight="700" fill="#b85a2b">64 MiB RAM</text>
  <text x="454" y="146" text-anchor="middle" font-size="16" fill="#555">65,536 KiB</text>

  <text x="597" y="122" text-anchor="middle" font-size="17" font-weight="700" fill="#a52a1d">3 passes</text>
  <text x="597" y="146" text-anchor="middle" font-size="16" fill="#555">~50 ms</text>

  <text x="701" y="122" text-anchor="middle" font-size="17" font-weight="700" fill="#523783">4 lanes</text>
  <text x="701" y="146" text-anchor="middle" font-size="16" fill="#555">parallel</text>

  <text x="921" y="122" text-anchor="middle" font-size="17" font-weight="700" fill="#333">random salt + digest</text>
  <text x="921" y="146" text-anchor="middle" font-size="16" fill="#555">old hashes verify after cost upgrades</text>
</svg>`;

/* Slide 11: Refresh rotation and token family reuse detection. */
const rotationSvg = () => `<svg viewBox="0 0 1110 342" width="1110" height="342" font-family="Arial">
  <defs>
    <marker id="m-rot" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#b85a2b"/></marker>
    <marker id="m-red" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#c0392b"/></marker>
  </defs>
  <!-- Row 1: Normal rotation -->
  <rect x="6" y="10" width="214" height="86" rx="10" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <text x="113" y="38" text-anchor="middle" font-size="18" font-weight="800" fill="#245077">1. Owner logs in</text>
  <text x="113" y="63" text-anchor="middle" font-size="16" fill="#404040">Issues R1 (active)</text>
  <text x="113" y="85" text-anchor="middle" font-size="16" fill="#336791" font-family="Menlo,monospace">family: f719</text>

  <line x1="222" y1="53" x2="268" y2="53" stroke="#b85a2b" stroke-width="3" marker-end="url(#m-rot)"/>

  <rect x="274" y="10" width="256" height="86" rx="10" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="402" y="38" text-anchor="middle" font-size="18" font-weight="800" fill="#1f6b40">2. Owner refreshes R1</text>
  <text x="402" y="63" text-anchor="middle" font-size="16" fill="#404040">R1 marked revokedAt</text>
  <text x="402" y="85" text-anchor="middle" font-size="16" font-weight="700" fill="#1f6b40">Issues R2 (same f719)</text>

  <line x1="532" y1="53" x2="578" y2="53" stroke="#b85a2b" stroke-width="3" marker-end="url(#m-rot)"/>

  <rect x="584" y="10" width="520" height="86" rx="10" fill="#fffaf5" stroke="#e08a1e" stroke-width="2.5"/>
  <text x="844" y="38" text-anchor="middle" font-size="18" font-weight="800" fill="#b85a2b">RefreshRepo state (family f719)</text>
  <text x="844" y="66" text-anchor="middle" font-size="16" fill="#404040" font-family="Menlo,monospace">R1: revoked (replacedBy R2)  |  R2: ACTIVE</text>

  <!-- Row 2: Thief replays R1 -->
  <rect x="6" y="126" width="234" height="90" rx="10" fill="#fdf0ee" stroke="#c0392b" stroke-width="3"/>
  <text x="123" y="156" text-anchor="middle" font-size="18" font-weight="800" fill="#a52a1d">3. Thief replays R1</text>
  <text x="123" y="181" text-anchor="middle" font-size="16" fill="#404040">POST /auth/refresh</text>
  <text x="123" y="204" text-anchor="middle" font-size="16" fill="#a52a1d">with stolen old R1</text>

  <line x1="242" y1="171" x2="288" y2="171" stroke="#c0392b" stroke-width="3.5" marker-end="url(#m-red)"/>

  <rect x="294" y="126" width="286" height="90" rx="10" fill="#fdf0ee" stroke="#c0392b" stroke-width="3"/>
  <text x="437" y="156" text-anchor="middle" font-size="18" font-weight="800" fill="#a52a1d">Server sees r.revokedAt!</text>
  <text x="437" y="181" text-anchor="middle" font-size="16" fill="#404040">R1 was ALREADY rotated</text>
  <text x="437" y="204" text-anchor="middle" font-size="16" font-weight="700" fill="#a52a1d">⇒ Duplicate holder detected</text>

  <line x1="582" y1="171" x2="628" y2="171" stroke="#c0392b" stroke-width="3.5" marker-end="url(#m-red)"/>

  <rect x="634" y="126" width="470" height="90" rx="10" fill="#c0392b" fill-opacity=".14" stroke="#c0392b" stroke-width="3"/>
  <text x="869" y="156" text-anchor="middle" font-size="19" font-weight="800" fill="#a52a1d">Revoke ENTIRE family f719!</text>
  <text x="869" y="182" text-anchor="middle" font-size="16" fill="#404040" font-family="Menlo,monospace">R1: REVOKED   |   R2: REVOKED</text>
  <text x="869" y="206" text-anchor="middle" font-size="16" font-weight="700" fill="#a52a1d">Returns 401 — thief blocked</text>

  <!-- Row 3: Real owner uses R2 -->
  <rect x="6" y="246" width="254" height="86" rx="10" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <text x="133" y="274" text-anchor="middle" font-size="18" font-weight="800" fill="#245077">4. Real owner uses R2</text>
  <text x="133" y="299" text-anchor="middle" font-size="16" fill="#404040">POST /auth/refresh</text>
  <text x="133" y="321" text-anchor="middle" font-size="16" fill="#555">with their newest R2</text>

  <line x1="262" y1="289" x2="308" y2="289" stroke="#b85a2b" stroke-width="3" marker-end="url(#m-rot)"/>

  <rect x="314" y="246" width="320" height="86" rx="10" fill="#fff7ef" stroke="#e08a1e" stroke-width="2.5"/>
  <text x="474" y="276" text-anchor="middle" font-size="18" font-weight="800" fill="#b85a2b">R2 is revoked too → 401</text>
  <text x="474" y="304" text-anchor="middle" font-size="16" fill="#404040">Owner is forced to sign in again</text>

  <line x1="636" y1="289" x2="682" y2="289" stroke="#b85a2b" stroke-width="3" marker-end="url(#m-rot)"/>

  <rect x="688" y="246" width="416" height="86" rx="10" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="896" y="276" text-anchor="middle" font-size="18" font-weight="800" fill="#1f6b40">Safe recovery</text>
  <text x="896" y="304" text-anchor="middle" font-size="16" fill="#404040">New login → fresh family 319f · thief out</text>
</svg>`;

/* Slide 13: Real timing attack measurements bar chart. */
const timingChartSvg = () => `<svg viewBox="0 0 546 318" width="546" height="318" font-family="Arial">
  <rect x="2" y="2" width="542" height="314" rx="12" fill="#fffaf5" stroke="#e3c9ae" stroke-width="2"/>
  <text x="273" y="30" text-anchor="middle" font-size="18" font-weight="800" fill="#404040">Median latency (15 runs, wrong password)</text>

  <!-- Group 1: Naive -->
  <text x="16" y="60" font-size="17" font-weight="800" fill="#a52a1d">LOGIN=ngay-tho (early return — 34× gap!)</text>
  <text x="16" y="88" font-size="16" fill="#404040">Exists</text>
  <rect x="92" y="70" width="330" height="24" rx="5" fill="#c0392b"/>
  <text x="430" y="88" font-size="16" font-weight="800" fill="#a52a1d">79.3 ms</text>
  <text x="16" y="118" font-size="16" fill="#404040">Missing</text>
  <rect x="92" y="100" width="10" height="24" rx="3" fill="#e08a1e"/>
  <text x="110" y="118" font-size="16" font-weight="800" fill="#a52a1d">2.3 ms ← leaks account!</text>

  <!-- Divider -->
  <line x1="16" y1="138" x2="530" y2="138" stroke="#e3c9ae" stroke-width="1.5" stroke-dasharray="5 4"/>

  <!-- Group 2: Fixed run 1 -->
  <text x="16" y="164" font-size="17" font-weight="800" fill="#1f6b40">LOGIN=dung (dummy hash · run 1)</text>
  <text x="16" y="191" font-size="16" fill="#404040">Exists</text>
  <rect x="92" y="173" width="246" height="22" rx="5" fill="#336791"/>
  <text x="346" y="190" font-size="16" font-weight="700" fill="#245077">59.2 ms</text>
  <text x="16" y="218" font-size="16" fill="#404040">Missing</text>
  <rect x="92" y="200" width="235" height="22" rx="5" fill="#2f7d4f"/>
  <text x="335" y="217" font-size="16" font-weight="700" fill="#1f6b40">56.6 ms</text>

  <!-- Group 3: Fixed run 2 -->
  <text x="16" y="248" font-size="17" font-weight="800" fill="#1f6b40">LOGIN=dung (dummy hash · run 2)</text>
  <text x="16" y="274" font-size="16" fill="#404040">Exists</text>
  <rect x="92" y="256" width="270" height="22" rx="5" fill="#336791"/>
  <text x="370" y="273" font-size="16" font-weight="700" fill="#245077">64.9 ms</text>
  <text x="16" y="301" font-size="16" fill="#404040">Missing</text>
  <rect x="92" y="283" width="239" height="22" rx="5" fill="#2f7d4f"/>
  <text x="339" y="300" font-size="16" font-weight="700" fill="#1f6b40">57.5 ms</text>
</svg>`;

/* Slide 14: libuv thread pool queuing 16 concurrent argon2 verifications. */
const threadPoolSvg = () => {
  const waveCols = ['#b85a2b', '#cc6b1d', '#dc7d1f', '#e5922e'];
  let l4 = '', l8 = '';
  for (let t = 0; t < 4; t++) {
    const y = 44 + t * 26;
    l4 += `<text x="18" y="${y + 17}" font-size="16" font-weight="700" fill="#b85a2b">T${t + 1}</text>`;
    for (let w = 0; w < 4; w++) {
      l4 += `<rect x="${56 + w * 116}" y="${y}" width="108" height="20" rx="4" fill="${waveCols[w]}"/>`;
      l4 += `<text x="${110 + w * 116}" y="${y + 15}" text-anchor="middle" font-size="16" fill="#fff" font-weight="700">#${t + 1 + w * 4}</text>`;
    }
  }
  for (let t = 0; t < 4; t++) {
    const y = 44 + t * 26;
    l8 += `<text x="582" y="${y + 17}" font-size="16" font-weight="700" fill="#1f6b40">T${t * 2 + 1}-${t * 2 + 2}</text>`;
    for (let w = 0; w < 2; w++) {
      l8 += `<rect x="${652 + w * 222}" y="${y}" width="212" height="20" rx="4" fill="${w === 0 ? '#246b42' : '#3a8c5c'}"/>`;
      l8 += `<text x="${758 + w * 222}" y="${y + 15}" text-anchor="middle" font-size="16" fill="#fff" font-weight="700">2 logins · wave ${w + 1}</text>`;
    }
  }
  return `<svg viewBox="0 0 1110 176" width="1110" height="176" font-family="Arial">
    <rect x="4" y="4" width="538" height="168" rx="12" fill="#fff7ef" stroke="#e08a1e" stroke-width="2.5"/>
    <text x="273" y="30" text-anchor="middle" font-size="18" font-weight="800" fill="#b85a2b">UV_THREADPOOL_SIZE=4 (default) → 649 ms</text>
    ${l4}
    <text x="273" y="162" text-anchor="middle" font-size="16" fill="#555">16 logins queued 4-deep · 1 single register = 56 ms</text>

    <rect x="568" y="4" width="538" height="168" rx="12" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
    <text x="837" y="30" text-anchor="middle" font-size="18" font-weight="800" fill="#1f6b40">UV_THREADPOOL_SIZE=8 → 504 ms</text>
    ${l8}
    <text x="837" y="162" text-anchor="middle" font-size="16" fill="#555">8 threads cut queue depth in half · still CPU-bound!</text>
  </svg>`;
};

/* Slide 16: Okta October 2023 HAR token replay incident chain. */
const oktaSvg = () => `<svg viewBox="0 0 1110 212" width="1110" height="212" font-family="Arial">
  <defs>
    <marker id="m-ok" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#c0392b"/></marker>
  </defs>
  <rect x="8" y="16" width="234" height="132" rx="12" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <text x="125" y="48" text-anchor="middle" font-size="19" font-weight="800" fill="#245077">1. Support ticket</text>
  <text x="125" y="80" text-anchor="middle" font-size="16" fill="#404040">Staff asks customer</text>
  <text x="125" y="104" text-anchor="middle" font-size="16" fill="#404040">for a browser</text>
  <text x="125" y="128" text-anchor="middle" font-size="17" font-weight="700" fill="#245077">HAR recording</text>

  <line x1="244" y1="82" x2="288" y2="82" stroke="#c0392b" stroke-width="3" marker-end="url(#m-ok)"/>

  <rect x="294" y="16" width="234" height="132" rx="12" fill="#fff7ef" stroke="#e08a1e" stroke-width="2.5"/>
  <text x="411" y="48" text-anchor="middle" font-size="19" font-weight="800" fill="#b85a2b">2. Tokens inside</text>
  <text x="411" y="80" text-anchor="middle" font-size="16" fill="#404040">HAR captures live</text>
  <text x="411" y="104" text-anchor="middle" font-size="16" font-weight="700" fill="#b85a2b">cookies &amp; session</text>
  <text x="411" y="128" text-anchor="middle" font-size="16" font-weight="700" fill="#b85a2b">tokens in plaintext</text>

  <line x1="530" y1="82" x2="574" y2="82" stroke="#c0392b" stroke-width="3" marker-end="url(#m-ok)"/>

  <rect x="580" y="16" width="234" height="132" rx="12" fill="#fdf0ee" stroke="#c0392b" stroke-width="2.5"/>
  <text x="697" y="48" text-anchor="middle" font-size="19" font-weight="800" fill="#a52a1d">3. Portal breach</text>
  <text x="697" y="80" text-anchor="middle" font-size="16" fill="#404040">Attacker enters</text>
  <text x="697" y="104" text-anchor="middle" font-size="16" fill="#404040">Okta support system</text>
  <text x="697" y="128" text-anchor="middle" font-size="16" font-weight="700" fill="#a52a1d">&amp; downloads HARs</text>

  <line x1="816" y1="82" x2="860" y2="82" stroke="#c0392b" stroke-width="3" marker-end="url(#m-ok)"/>

  <rect x="866" y="16" width="236" height="132" rx="12" fill="#c0392b" fill-opacity=".14" stroke="#c0392b" stroke-width="3"/>
  <text x="984" y="48" text-anchor="middle" font-size="19" font-weight="800" fill="#a52a1d">4. Admin hijack</text>
  <text x="984" y="80" text-anchor="middle" font-size="16" fill="#404040">Replays session token</text>
  <text x="984" y="104" text-anchor="middle" font-size="16" font-weight="800" fill="#a52a1d">No password asked</text>
  <text x="984" y="128" text-anchor="middle" font-size="16" font-weight="800" fill="#a52a1d">No MFA prompt</text>

  <rect x="8" y="164" width="1094" height="40" rx="8" fill="#eef4fa" stroke="#336791" stroke-width="2"/>
  <text x="555" y="190" text-anchor="middle" font-size="16" font-weight="700" fill="#245077">18 Oct 2023: Cloudflare detected intrusion (&gt;24 h before Okta notice) · Nov 2023 report: 5 customers targeted</text>
</svg>`;

/* Slide 18: Distinguishing real reuse from logout / password change with revokedReason. */
const revokedReasonSvg = () => `<svg viewBox="0 0 1110 210" width="1110" height="210" font-family="Arial">
  <defs>
    <marker id="m-rr-r" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#c0392b"/></marker>
    <marker id="m-rr-o" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#e08a1e"/></marker>
    <marker id="m-rr-g" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#2f7d4f"/></marker>
  </defs>
  <rect x="6" y="64" width="234" height="82" rx="12" fill="#eef4fa" stroke="#336791" stroke-width="3"/>
  <text x="123" y="98" text-anchor="middle" font-size="19" font-weight="800" fill="#245077">rotate(token)</text>
  <text x="123" y="126" text-anchor="middle" font-size="16" fill="#404040">r.revokedAt is set</text>

  <!-- 3 branches -->
  <path d="M242,88 L320,38" stroke="#c0392b" stroke-width="3" marker-end="url(#m-rr-r)"/>
  <path d="M242,105 L320,105" stroke="#e08a1e" stroke-width="3" marker-end="url(#m-rr-o)"/>
  <path d="M242,122 L320,172" stroke="#2f7d4f" stroke-width="3" marker-end="url(#m-rr-g)"/>

  <rect x="326" y="10" width="388" height="56" rx="10" fill="#fdf0ee" stroke="#c0392b" stroke-width="2.5"/>
  <text x="520" y="44" text-anchor="middle" font-size="17" font-weight="800" fill="#a52a1d" font-family="Menlo,monospace">revokedReason === 'ROTATED'</text>
  <line x1="716" y1="38" x2="758" y2="38" stroke="#c0392b" stroke-width="3" marker-end="url(#m-rr-r)"/>
  <rect x="764" y="10" width="340" height="56" rx="10" fill="#c0392b" fill-opacity=".14" stroke="#c0392b" stroke-width="2.5"/>
  <text x="934" y="44" text-anchor="middle" font-size="17" font-weight="800" fill="#a52a1d">Theft! Revoke family + alert</text>

  <rect x="326" y="77" width="388" height="56" rx="10" fill="#fff7ef" stroke="#e08a1e" stroke-width="2.5"/>
  <text x="520" y="111" text-anchor="middle" font-size="16" font-weight="800" fill="#b85a2b" font-family="Menlo,monospace">revokedReason === 'PASSWORD_CHANGED'</text>
  <line x1="716" y1="105" x2="758" y2="105" stroke="#e08a1e" stroke-width="3" marker-end="url(#m-rr-o)"/>
  <rect x="764" y="77" width="340" height="56" rx="10" fill="#fff7ef" stroke="#e08a1e" stroke-width="2.5"/>
  <text x="934" y="111" text-anchor="middle" font-size="17" font-weight="700" fill="#b85a2b">Return 401 · no theft alert</text>

  <rect x="326" y="144" width="388" height="56" rx="10" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="520" y="178" text-anchor="middle" font-size="17" font-weight="800" fill="#1f6b40" font-family="Menlo,monospace">revokedReason === 'LOGOUT'</text>
  <line x1="716" y1="172" x2="758" y2="172" stroke="#2f7d4f" stroke-width="3" marker-end="url(#m-rr-g)"/>
  <rect x="764" y="144" width="340" height="56" rx="10" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="934" y="178" text-anchor="middle" font-size="17" font-weight="700" fill="#1f6b40">Return 401 · no theft alert</text>
</svg>`;

/* Clean thin-stroke SVG icons for icards. */
const icoShield = iconSvg('<path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/><path d="M9 12l2 2 4-4"/>', '#336791');
const icoLock = iconSvg('<rect x="3" y="11" width="18" height="11" rx="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/>', '#e08a1e');
const icoRotate = iconSvg('<path d="M21 2v6h-6"/><path d="M3 12a9 9 0 0 1 15-6.7L21 8"/><path d="M3 22v-6h6"/><path d="M21 12a9 9 0 0 1-15 6.7L3 16"/>', '#2f7d4f');
const icoGauge = iconSvg('<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 3"/>', '#c0392b');

export const slides = lamDeck({ chuong: 'Chapter 7 — Authentication and…', bai: '7.2' }, [
  /* 1 — Cover */
  {
    cover: true,
    t: 'Register &amp; login:<br>hashing, tokens &amp; logout',
    sub: 'Four endpoints in AuthModule —<br>and the details that decide whether they are safe.',
  },

  /* 2 — Learning goals */
  {
    t: 'What you will get from this lesson',
    giua: true,
    body: icards([
      [icoShield, 'Four AuthModule routes', `Build ${c('register')}, ${c('login')}, ${c('refresh')}, ${c('logout')} (+ ${c('GET /me')}) with strict DTOs and explicit HTTP codes.`],
      [icoLock, 'argon2id &amp; timing defense', 'Hash passwords with memory-hard argon2id and eliminate the 79 ms vs 2 ms login timing leak using a dummy hash.'],
      [icoRotate, 'Opaque rotating refresh', 'Store only SHA-256 hashes of 32-byte random tokens, rotate on every use, and revoke whole families on replay.'],
      [icoGauge, 'Logout limits &amp; CPU cost', 'Measure why logout leaves JWTs valid until exp, how libuv queues 16 logins, and what happened at Okta (2023).'],
    ], 2, { fs: 20 }) +
      box('Scope of this lesson', `Users (${c('UsersRepo')}) and refresh records (${c('RefreshRepo')}) stay <b>in memory</b> here so every security line stays visible. <b>Milestone 7</b> persists them with Prisma.`, 'lam'),
  },

  /* 3 — Everyday analogy */
  {
    t: 'Everyday analogy: hotel key card &amp; front desk',
    body: `${hotelSvg()}
<p style="font-size:23px;margin:0">Every behaviour you will measure below follows from this split: a <b>fast offline card</b> for requests, and a <b>cancellable booking</b> at the desk for renewals.</p>
${two(
  box('Offline door = fast', 'The door never phones reception — <b>0 storage hits</b> per API request, so the card must expire soon (<b>15 min</b>).', 'lam'),
  box('Checkout = logout', 'The desk cancels tomorrow’s renewal immediately — yet the card in your pocket still opens the door until <b>exp</b>.', ''),
)}`,
  },

  /* 4 — Two tokens compared */
  {
    t: 'Why two tokens: access JWT vs opaque refresh',
    body: `${bang(
      ['Property', 'Access token', 'Refresh token'],
      [
        ['Format', `Signed JWT (${c('sub, roles, exp')})`, `Opaque 32-byte random (${c('base64url')})`],
        ['Lifetime', 'Short — <b>15 minutes</b>', 'Longer — <b>7 days</b>'],
        ['Checked by', `${c('JwtAuthGuard')} — 0 DB hits`, `${c('AuthService.rotate()')} — lookup SHA-256`],
        ['Stored on server?', 'No (stateless)', `Yes — only ${c('sha256(token)')} + metadata`],
        ['Revocable?', `<span class="do">No</span> — lives until ${c('exp')}`, '<span class="xanh">Yes</span> — revocable &amp; rotated on use'],
      ],
      { crit: true, co: 19 },
    )}
${twoTokensSvg()}
${box('Token family', 'Every refresh token born from one login shares a <b>family</b> UUID — the key to catching stolen token reuse.', 'xanh')}`,
  },

  /* 5 — AuthModule architecture + AuthController */
  {
    t: 'AuthModule: four routes and a test guard',
    body: `${archSvg()}
${ts(`@Controller('auth')
class AuthController {
  constructor(private readonly auth: AuthService) {}
  @Post('register') register(@Body() d: DangKyDto) { return this.auth.register(d); }
  @Post('login') @HttpCode(200) login(@Body() d: DangNhapDto) { return this.auth.login(d); }
  @Post('refresh') @HttpCode(200)
    refresh(@Body() d: RefreshDto) { return this.auth.rotate(d.refreshToken); }
  @Post('logout') @HttpCode(204) logout(@Body() d: RefreshDto) { this.auth.logout(d.refreshToken); }
  @Get('me') @UseGuards(JwtAuthGuard) me(@Req() r: any) { return r.user; }
}`, { sm: true, hl: [5, 6, 7, 8, 9] })}`,
  },

  /* 6 — DTOs and storage */
  {
    t: 'DTOs and storage: never store raw refresh tokens',
    body: `${two(
      ts(`class DangKyDto {
  @IsEmail() email: string;
  @IsString() @MinLength(12) password: string;
}
class DangNhapDto {
  @IsString() email: string;
  @IsString() password: string;
}
class RefreshDto {
  @IsString() refreshToken: string;
}`, { sm: true, hl: [3] }),
      ts(`type Refresh = { hash: string; userId: number;
  family: string; expiresAt: number;
  revokedAt?: number; replacedBy?: string; };
@Injectable() export class UsersRepo { // M7: Prisma
  private readonly ds: User[] = [];
  findByEmail(e: string) { return this.ds.find(
    (u) => u.email === e.toLowerCase()); }
} // create(): lowercase email + roles:['student']
@Injectable() export class RefreshRepo {
  readonly ds = new Map<string, Refresh>(); // sha256
}`, { sm: true, hl: [1, 10] }),
    )}
${refreshStoreSvg()}
${box('SHA-256 helper', `${c("const sha256 = (s: string) => createHash('sha256').update(s).digest('hex');")} — 32 random bytes already have 256 bits of entropy, so a fast hash needs no salt.`, 'lam')}`,
  },

  /* 7 — Password hashing: argon2id vs SHA-256 */
  {
    t: 'Password hashing: why argon2id, not SHA-256',
    body: `${argonAnatomySvg()}
${bang(
      ['Criterion', 'Password → argon2id', 'Refresh token → SHA-256'],
      [
        ['Entropy', '<b>Low</b> — human-chosen strings', '<b>High</b> — 32 random bytes (256 bits)'],
        ['Cost per hash', '<b>Slow &amp; memory-hard</b> (64 MiB, ~50 ms)', '<b>Fast</b> (microseconds, no salt needed)'],
        ['If DB leaks', 'Offline guessing is <b>prohibitively expensive</b>', 'Hashes <b>cannot be replayed</b> or inverted'],
        ['Cost upgrades', `Params (${c('m,t,p')}) live in the hash string`, 'Rotated naturally on next refresh'],
      ],
      { crit: true, co: 19 },
    )}
${box('Self-describing hash', `Real stored hash: ${c('$argon2id$v=19$m=65536,t=3,p=4$P…')} — raising the cost later still verifies old hashes so you can re-hash at the next login.`, 'xanh')}`,
  },

  /* 8 — AuthService: register & login */
  {
    t: 'AuthService: register and login',
    body: `${ts(`@Injectable() export class AuthService {
  private readonly hashGia = argon2.hash('mat-khau-gia-de-can-thoi-gian'); // once at startup
  constructor(private users: UsersRepo, private refresh: RefreshRepo, private jwt: JwtService) {}
  async register(d: DangKyDto) {
    if (this.users.findByEmail(d.email)) throw new ConflictException('Email đã được đăng ký');
    const u = this.users.create(d.email, await argon2.hash(d.password)); // m=64MiB, t=3, p=4
    return { id: u.id, email: u.email }; // explicit fields — never leak passwordHash
  }
  async login(d: DangNhapDto) {
    const u = this.users.findByEmail(d.email);
    const dung = await argon2.verify(u?.passwordHash ?? (await this.hashGia), d.password);
    if (!u || !dung) throw new UnauthorizedException('Email hoặc mật khẩu không đúng');
    return this.capCap(u, randomUUID()); // starts a new token family
  }`, { sm: true, hl: [2, 7, 11] })}
${two(
  box('Explicit return from register', `Returning ${c('{ id, email }')} guarantees ${c('passwordHash')} never leaves the server — even if someone adds fields to ${c('User')}.`, 'xanh'),
  box('Constant-work login', `When ${c('u')} is missing, we still call ${c('argon2.verify')} on ${c('hashGia')} — identical 401 message <b>and</b> identical CPU cost.`, 'lam'),
)}`,
  },

  /* 9 — AuthService: rotate, logout & capCap */
  {
    t: 'AuthService: rotate, logout and token pair',
    giua: true,
    body: `${ts(`async rotate(token: string) {
  const r = this.refresh.ds.get(sha256(token));
  if (!r || r.expiresAt < Date.now()) throw new UnauthorizedException('Refresh token không hợp lệ');
  if (r.revokedAt) { // already used ⇒ revoke entire family
    for (const x of this.refresh.ds.values()) if (x.family === r.family) x.revokedAt ??= Date.now();
    throw new UnauthorizedException('Refresh token đã dùng — thu hồi cả họ token');
  }
  r.revokedAt = Date.now();
  const cap = await this.capCap(this.users.findById(r.userId)!, r.family);
  r.replacedBy = sha256(cap.refreshToken); return cap;
}
logout(token: string) { const r = this.refresh.ds.get(sha256(token)); if (r) r.revokedAt ??= Date.now(); }`, { sm: true, hl: [4, 5, 12] })}
${ts(`private async capCap(u: User, family: string) {
  const refreshToken = randomBytes(32).toString('base64url'); // opaque, NOT a JWT
  const h = sha256(refreshToken);
  this.refresh.ds.set(h, { hash: h, userId: u.id, family, expiresAt: Date.now() + 7 * 864e5 });
  return { accessToken: await this.jwt.signAsync({ sub: String(u.id), roles: u.roles }), refreshToken };
}`, { sm: true, hl: [2, 4] })}`,
  },

  /* 10 — Running register & login (real output) */
  {
    t: 'Running register and login (real output)',
    body: `${term(`$ node dist/b72/auth.js
register an (mật khẩu 15 ký tự)  → 201 {"id":1,"email":"an@…"}
register lại an@…                → 409 {"message":"Email đã được đăng ký","error":"Conflict",…}
register kèm roles:["admin"]     → 400 {"message":["property roles should not exist"],…}
hash trong kho: $argon2id$v=19$m=65536,t=3,p=4$P…
login sai mật khẩu               → 401 {"message":"Email hoặc mật khẩu không đúng",…}
login email không có             → 401 {"message":"Email hoặc mật khẩu không đúng",…}
login đúng                       → 200 {"accessToken":"eyJhbGciOiJI…","refreshToken":"M7smnkwMcNlP…"}`, { sm: true, hl: [3, 4, 6, 7] })}
<ul style="font-size:22px">
<li><b>Email normalisation</b>: ${c('An@…')} was stored as ${c('an@…')} → duplicate register returns <b>409</b>. (Registration always leaks existing emails — Authentication 6.4 covers mitigations.)</li>
<li><b>Mass assignment blocked</b>: ${c('roles:["admin"]')} → <b>400</b> via ${c('forbidNonWhitelisted')} (lesson 4.2); without a DTO it would reach the database.</li>
<li><b>Identical login errors</b>: wrong password and unknown email return the exact same <b>401</b> text.</li>
</ul>`,
  },

  /* 11 — Refresh rotation & reuse detection diagram */
  {
    t: 'Refresh rotation and reuse detection',
    body: `${rotationSvg()}
${box('Intentional trade-off', `When stolen <b>R1</b> reappears, the entire family (${c('f719')}) is revoked — killing the real owner’s <b>R2</b> too. A brief re-login for the owner, a <b>dead session</b> for the thief.`, 'xanh')}`,
  },

  /* 12 — Running refresh, theft & logout (real output) */
  {
    t: 'Running refresh, theft and logout (real output)',
    body: `${term(`refresh R1 → cặp mới (R2)       → 200 {"accessToken":"eyJhbGciOiJI…","refreshToken":"EjPKWPl-c9z6…"}
KẺ CẮP dùng lại R1              → 401 {"message":"Refresh token đã dùng — thu hồi cả họ token",…}
chủ thật dùng R2 (mới nhất)     → 401 {"message":"Refresh token đã dùng — thu hồi cả họ token",…}
logout (thu hồi refresh)        → 204 null
refresh sau logout              → 401 {"message":"Refresh token đã dùng — thu hồi cả họ token",…}
GET /me bằng access SAU logout  → 200 {"id":1,"roles":["student"]}
trong RefreshRepo:
  b9341628… họ f719 thu hồi | 9721f3c4… họ f719 thu hồi | 0fa37caa… họ 319f thu hồi`, { sm: true, hl: [2, 3, 6] })}
<p style="font-size:21px;margin:0">In ${c('RefreshRepo')}, both tokens in family ${c('f719')} were revoked on replay, and family ${c('319f')} on logout.</p>
${two(
  box('Why GET /me still returns 200', `A JWT is verified without asking storage. Logout kills the refresh token, but the access JWT lives until ${c('exp')} (≤ 15 min).`, 'do2'),
  box('Need instant revocation?', `When a 15-minute window is unacceptable (e.g. firing an employee), add a per-request check: <b>lesson 7.3</b> adds ${c('tokenVersion')}.`, 'lam'),
)}`,
  },

  /* 13 — Timing attack: same message is not enough */
  {
    t: 'Same error message is not enough: timing',
    body: `${two(
      term(`$ KICH=thoi-gian LOGIN=ngay-tho node dist/b72/auth.js
LOGIN=ngay-tho — trung vị 15 lần, mật khẩu sai:
  email CÓ tồn tại    an@…      79.3 ms
  email KHÔNG tồn tại khong@…   2.3 ms
$ KICH=thoi-gian LOGIN=dung node dist/b72/auth.js #1
LOGIN=dung — trung vị 15 lần, mật khẩu sai:
  email CÓ tồn tại    an@…      59.2 ms
  email KHÔNG tồn tại khong@…   56.6 ms
$ KICH=thoi-gian LOGIN=dung node dist/b72/auth.js #2
  email CÓ tồn tại    an@…      64.9 ms
  email KHÔNG tồn tại khong@…   57.5 ms`, { sm: true, hl: [3, 4, 7, 8] }),
      timingChartSvg(),
    )}
${box('Closing the 34× timing gap', `An early return skips ${c('argon2.verify')} (79.3 ms vs 2.3 ms), letting attackers enumerate accounts without reading an error message. Verifying a startup <b>dummy hash</b> puts both paths in the same 57–65 ms noise band.`, 'xanh')}`,
  },

  /* 14 — Price of a slow hash: libuv & CPU */
  {
    t: 'The price of a slow hash: libuv and CPU',
    body: `${term(`$ KICH=dong-thoi node dist/b72/auth.js
UV_THREADPOOL_SIZE=4 (mặc định): 16 login cùng lúc xong sau 649 ms; 1 register lẻ 56 ms
$ KICH=dong-thoi UV_THREADPOOL_SIZE=8 node dist/b72/auth.js
UV_THREADPOOL_SIZE=8: 16 login cùng lúc xong sau 504 ms; 1 register lẻ 51 ms`, { sm: true, hl: [2, 4] })}
${threadPoolSvg()}
${two(
  box('CPU DoS vector → rate limit', `Each verify burns ~50 ms of CPU on purpose. An unthrottled ${c('/login')} is a cheap way to saturate your server — <b>lesson 7.5</b> adds rate limiting.`, 'do2'),
  box('Native module: argon2@0.45.2', `Uses ${c('node-gyp-build')} (ships prebuilt Linux x64 glibc binary). On Docker <b>Alpine/musl</b>, install <em>inside</em> the image (<b>lesson 11.1</b>).`, 'lam'),
)}`,
  },

  /* 15 — Common auth bugs caught in PR review */
  {
    t: 'Common auth bugs caught in PR review',
    giua: true,
    body: `${vsd(
      `<ul style="font-size:20px;gap:8px">
<li>Return full ${c('user')} entity from ${c('register')} → <b>leaks ${c('passwordHash')}</b></li>
<li>Return 401 early when email is missing → <b>79 ms vs 2 ms</b> account enumeration</li>
<li>Skip ${c('forbidNonWhitelisted')} → client sends <span style="white-space:nowrap">${c('roles:["admin"]')}</span></li>
<li>Leave ${c('@Public() /refresh')} unthrottled → <b>DB hit on every spam request</b></li>
</ul>`,
      `<ul style="font-size:20px;gap:8px">
<li>Return explicit ${c('{ id, email }')} or a <b>response DTO</b> (lesson 4.3)</li>
<li>Always verify against startup <b>dummy hash</b> (${c('hashGia')})</li>
<li>Enable strict ${c('ValidationPipe')} with ${c('forbidNonWhitelisted: true')}</li>
<li>Rate-limit both ${c('/login')} and ${c('/refresh')} (lesson 7.5)</li>
</ul>`,
      '✗ Caught in PR review',
      '✓ Production-safe',
    )}
${box('On the job', `Returning the raw ${c('user')} entity from ${c('register')} and leaving ${c('@Public() /refresh')} without a rate limit are the two most common intern PR comments — both are checked in <b>milestone 7</b>.`, 'lam')}`,
  },

  /* 16 — Real incident: Okta support system (Oct 2023) */
  {
    t: 'Real incident: Okta support system (Oct 2023)',
    body: `${oktaSvg()}
${two(
  box('What happened', `<ul style="font-size:19px;margin:4px 0 0;gap:5px"><li>Customers uploaded <b>HAR files</b> containing live cookies &amp; session tokens to support tickets</li><li>Attackers downloaded those files and entered customer admin consoles — <b>no password, no MFA</b></li></ul>`, 'do2'),
  box('Lessons mapped to NestJS', `<ul style="font-size:19px;margin:4px 0 0;gap:5px"><li><b>Bearer tokens are the credential</b>: short-lived access JWT + rotating, revocable refresh token</li><li>Never paste tokens in tickets/chat; redact ${c('authorization')} in Nest logs (<b>lesson 5.3</b>)</li></ul>`, 'xanh'),
)}`,
  },

  /* 17 — Exercise: revoke all sessions on password change */
  {
    t: 'Exercise: revoke all sessions on password change',
    body: `<p style="font-size:21px;margin:0"><b>Task (15 min):</b> Write ${c('PasswordService.change(userId, cu, moi)')} — verify the old password, store the new hash, and revoke <b>all</b> refresh tokens of that user so laptop and phone must log in again.</p>
${two(
  ts(`@Injectable() class PasswordService {
  async change(userId: number, cu: string, moi: string) {
    const u = this.users.findById(userId)!;
    if (!(await argon2.verify(u.passwordHash, cu)))
      throw new BadRequestException('Mật khẩu hiện tại không đúng');
    u.passwordHash = await argon2.hash(moi);
    let n = 0;
    for (const r of this.refresh.ds.values())
      if (r.userId === userId && !r.revokedAt) {
        r.revokedAt = Date.now(); n++;
      }
    return n;
  }
}`, { sm: true, hl: [4, 9, 10] }),
  term(`$ node dist/b72/bt.js
đổi mật khẩu → thu hồi 2 refresh token
refresh của laptop:
  401 Refresh token đã dùng — thu hồi cả họ…
refresh của điện thoại:
  401 Refresh token đã dùng — thu hồi cả họ…
đăng nhập bằng mật khẩu mới: được`, { sm: true, hl: [4, 6] }),
  'r64',
)}
${box('Spot the hidden production bug!', `Both devices are kicked out and the new password works — but look at the 401 text: ${c('rotate()')} blames <b>token reuse</b> and fires a <b>false theft alarm</b>!`, 'do2')}`,
  },

  /* 18 — Solving the false theft alarm */
  {
    t: 'Fixing the false alarm: store revokedReason',
    body: `${revokedReasonSvg()}
${bang(
      ['revokedReason', 'When it is set', 'Behaviour if token reappears in rotate()'],
      [
        [c("'ROTATED'"), 'Normal refresh replaced this token', '<span class="do">Reuse theft!</span> Revoke entire family + alert'],
        [c("'PASSWORD_CHANGED'"), 'User changed password (all devices)', 'Return 401 — <b>no theft alert</b> (expected)'],
        [c("'LOGOUT'"), 'User explicitly logged out', 'Return 401 — <b>no theft alert</b>'],
      ],
      { crit: true, co: 19 },
    )}
${box('Why it matters in production', `Without ${c('revokedReason')}, every password change or stale mobile tab floods your security dashboard with fake reuse alerts (Authentication 5.5).`, 'xanh')}`,
  },

  /* 19 — Check yourself (interview questions) */
  {
    t: 'Check yourself (interview questions)',
    to: true,
    giua: true,
    body: `<ol style="font-size:25px">
<li>Why split into <b>two tokens</b> — and does calling ${c('logout')} invalidate an active JWT?</li>
<li>How do you prevent <b>user enumeration</b> on login when identical 401 messages are not enough?</li>
<li>Why hash passwords with <b>argon2id</b> but hash refresh tokens with <b>SHA-256</b>?</li>
</ol>
${box('Answers', `<b>1)</b> Access JWT needs 0 DB hits so it stays short-lived (15 min); opaque refresh hits storage so it can live 7 days and be revoked. Logout only revokes refresh — the JWT lives until ${c('exp')} unless checked via ${c('tokenVersion')} (7.3).<br><b>2)</b> Same status, same text, <b>and</b> same CPU work: verify against a startup dummy hash when the email does not exist (79 ms vs 2 ms → ~60 ms both).<br><b>3)</b> Passwords are low-entropy (need slow, memory-hard hashing); 256-bit random refresh tokens are high-entropy so fast SHA-256 + metadata &amp; rotation is safe.`, 'xanh')}`,
  },

  /* 20 — Summary & key terms */
  {
    t: 'Summary and key terms',
    body: `${icards([
      [icoShield, 'Register safely', `Normalise email, hash with argon2id, block extra fields (${c('forbidNonWhitelisted')}), never return ${c('passwordHash')}.`],
      [icoLock, 'Constant-work login', 'Same 401 message + startup dummy hash eliminates the 79 ms vs 2 ms timing side channel.'],
      [icoRotate, 'Rotating opaque refresh', `Store only SHA-256; group by family; revoke whole family on ${c("'ROTATED'")} reuse — store ${c('revokedReason')}.`],
      [icoGauge, 'Respect the limits', `Logout cannot recall a JWT before ${c('exp')}; argon2 runs on libuv pool → protect with rate limits.`],
    ], 2, { fs: 18 })}
<div style="display:flex;flex-wrap:wrap;gap:8px">
  ${kw('argon2id', '64 MiB · t=3 · p=4 · ~50 ms')}
  ${kw('Opaque refresh', '32B random · SHA-256')}
  ${kw('Rotation', 'new pair per use')}
  ${kw('Token family', 'reuse ⇒ revoke all')}
  ${kw('Dummy hash', 'equalises login time')}
  ${kw('UV_THREADPOOL_SIZE', 'libuv (default 4)')}
</div>
${box('Next up', `<b>Lesson 7.3</b> adds roles and ${c('tokenVersion')} for instant JWT revocation · <b>Lesson 7.5</b> adds rate limiting for ${c('/login')} and ${c('/refresh')}.`, 'lam')}`,
  },
]);
