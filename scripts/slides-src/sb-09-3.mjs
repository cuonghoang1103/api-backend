/**
 * sb-09-3 — Spring Boot · Chapter 9 · Lesson 9.3 "Login and issuing JWTs" (slide EN, kiểu FU).
 * Nguồn: ngu-canh/bai-web.html (c9.d.App · PostgreSQL 16.15 · Spring Boot 4.1.2 · Spring Security 7.1.2 · Nimbus 10.9.1 · Node 22).
 */
import { lamDeck, java, js, term, bang, two, cot, box, steps, icards, iconSvg, kw, vsd, c } from './_sb-chung.mjs';

export const deck = {
  key: 'sb-09-3',
  code: 'SB 9.3',
  title: 'Login and issuing JWTs',
  sub: 'POST /auth/login · AuthenticationManager · HS256 & RS256 · JWT anatomy',
};

/* Icon nét mảnh 1 màu cho icards. */
const icoKey = (m = '#336791') => iconSvg('<circle cx="7.5" cy="15.5" r="4.5"/><path d="M11 12l9-9"/><path d="M16 7l3 3"/><path d="M19 4l2 2"/>', m, 40);
const icoLayers = (m = '#e08a1e') => iconSvg('<polygon points="12 2 2 7 12 12 22 7 12 2"/><polyline points="2 12 12 17 22 12"/><polyline points="2 17 12 22 22 17"/>', m, 40);
const icoShield = (m = '#2f7d4f') => iconSvg('<path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/><path d="M9 12l2 2 4-4"/>', m, 40);
const icoAlert = (m = '#c0392b') => iconSvg('<path d="M10.3 3.9L1.8 18a2 2 0 0 0 1.7 3h17a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0z"/><line x1="12" y1="9" x2="12" y2="13"/><line x1="12" y1="17" x2="12.01" y2="17"/>', m, 40);
const icoCloud = (m = '#336791') => iconSvg('<path d="M18 10h-1.3A8 8 0 1 0 9 20h9a5 5 0 0 0 0-10z"/>', m, 38);
const icoEye = (m = '#e08a1e') => iconSvg('<path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/>', m, 38);
const icoRotate = (m = '#2f7d4f') => iconSvg('<polyline points="23 4 23 10 17 10"/><path d="M20.5 15a9 9 0 1 1-2.1-9.4L23 10"/>', m, 38);
const icoServer = (m = '#b85a2b') => iconSvg('<rect x="2" y="3" width="20" height="7" rx="2"/><rect x="2" y="14" width="20" height="7" rx="2"/><line x1="6" y1="6.5" x2="6.01" y2="6.5"/><line x1="6" y1="17.5" x2="6.01" y2="17.5"/>', m, 40);

/* SVG 1 — Ẩn dụ vòng tay lễ hội (Slide 3). */
const wristbandSvg = () => `<svg viewBox="0 0 1110 285" width="1110" height="285" font-family="Arial">
  <defs>
    <marker id="wArr" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto">
      <path d="M0,0 L10,5 L0,10 z" fill="#b85a2b"/>
    </marker>
  </defs>
  <rect x="8" y="18" width="278" height="212" rx="14" fill="#eef4fa" stroke="#336791" stroke-width="3"/>
  <text x="147" y="54" text-anchor="middle" font-size="22" font-weight="800" fill="#245077">1. Festival Gate</text>
  <rect x="64" y="74" width="166" height="72" rx="8" fill="#fff" stroke="#336791" stroke-width="2"/>
  <circle cx="96" cy="106" r="14" fill="#336791" opacity=".25" stroke="#336791" stroke-width="2"/>
  <line x1="122" y1="98" x2="210" y2="98" stroke="#336791" stroke-width="4" stroke-linecap="round"/>
  <line x1="122" y1="116" x2="188" y2="116" stroke="#8aa8c4" stroke-width="4" stroke-linecap="round"/>
  <text x="147" y="178" text-anchor="middle" font-size="18" font-weight="700" fill="#262626">Show ID once</text>
  <text x="147" y="204" text-anchor="middle" font-size="17" fill="#555">= POST /auth/login</text>

  <line x1="292" y1="124" x2="362" y2="124" stroke="#b85a2b" stroke-width="3.5" marker-end="url(#wArr)"/>
  <text x="327" y="104" text-anchor="middle" font-size="16" font-weight="700" fill="#b85a2b">issues</text>

  <rect x="370" y="8" width="370" height="232" rx="16" fill="#fff7ef" stroke="#e08a1e" stroke-width="3.5"/>
  <text x="555" y="42" text-anchor="middle" font-size="22" font-weight="800" fill="#b85a2b">Wristband = Signed JWT</text>
  <rect x="394" y="58" width="322" height="44" rx="22" fill="#e08a1e"/>
  <text x="515" y="86" text-anchor="middle" font-size="18" font-weight="800" fill="#fff">lan · STUDENT · 15 min</text>
  <polygon points="682,66 686,75 696,76 689,83 691,93 682,88 673,93 675,83 668,76 678,75" fill="#fff3c4" stroke="#b85a2b" stroke-width="1.5"/>

  <rect x="394" y="116" width="322" height="32" rx="7" fill="#eef4fa" stroke="#336791" stroke-width="1.5"/>
  <text x="555" y="138" text-anchor="middle" font-size="16" fill="#245077"><tspan font-weight="800">Colour</tspan> → roles (which areas)</text>
  <rect x="394" y="156" width="322" height="32" rx="7" fill="#fff3c4" stroke="#e08a1e" stroke-width="1.5"/>
  <text x="555" y="178" text-anchor="middle" font-size="16" fill="#9a4a12"><tspan font-weight="800">Date</tspan> → exp (valid until when)</text>
  <rect x="394" y="196" width="322" height="32" rx="7" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="1.5"/>
  <text x="555" y="218" text-anchor="middle" font-size="16" fill="#1f6b40"><tspan font-weight="800">Hologram</tspan> → signature (hard to fake)</text>

  <line x1="746" y1="124" x2="816" y2="124" stroke="#b85a2b" stroke-width="3.5" marker-end="url(#wArr)"/>
  <text x="781" y="104" text-anchor="middle" font-size="16" font-weight="700" fill="#b85a2b">all day</text>

  <rect x="824" y="18" width="278" height="212" rx="14" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="3"/>
  <text x="963" y="54" text-anchor="middle" font-size="22" font-weight="800" fill="#1f6b40">2. Inner Stages</text>
  <circle cx="963" cy="108" r="32" fill="#fff" stroke="#2f7d4f" stroke-width="3"/>
  <path d="M948,108 L959,119 L980,96" fill="none" stroke="#2f7d4f" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>
  <text x="963" y="174" text-anchor="middle" font-size="18" font-weight="700" fill="#262626">Staff check band only</text>
  <text x="963" y="202" text-anchor="middle" font-size="17" fill="#555">Nobody phones the gate</text>

  <text x="555" y="272" text-anchor="middle" font-size="18" font-weight="700" fill="#404040">Password checked once at login → every later API call carries the wristband (Authorization: Bearer …).</text>
</svg>`;

/* SVG 2 — Luồng đăng nhập và phát JWT (Slide 4). */
const loginFlowSvg = () => `<svg viewBox="0 0 1110 340" width="1110" height="340" font-family="Arial">
  <defs>
    <marker id="fArr" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto">
      <path d="M0,0 L10,5 L0,10 z" fill="#b85a2b"/>
    </marker>
    <marker id="fGrn" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto">
      <path d="M0,0 L10,5 L0,10 z" fill="#2f7d4f"/>
    </marker>
    <marker id="fRed" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto">
      <path d="M0,0 L10,5 L0,10 z" fill="#c0392b"/>
    </marker>
  </defs>

  <rect x="8" y="18" width="196" height="104" rx="12" fill="#eef4fa" stroke="#336791" stroke-width="3"/>
  <text x="106" y="56" text-anchor="middle" font-size="21" font-weight="800" fill="#245077">Client</text>
  <text x="106" y="84" text-anchor="middle" font-size="17" fill="#555">React / Mobile</text>
  <text x="106" y="106" text-anchor="middle" font-size="16" fill="#666">sends password once</text>

  <line x1="208" y1="70" x2="298" y2="70" stroke="#b85a2b" stroke-width="3" marker-end="url(#fArr)"/>
  <text x="250" y="55" text-anchor="middle" font-size="16" font-weight="700" fill="#b85a2b">POST</text>
  <text x="253" y="99" text-anchor="middle" font-size="16" font-weight="700" fill="#b85a2b">/auth/login</text>

  <rect x="304" y="18" width="232" height="104" rx="12" fill="#fff7ef" stroke="#e08a1e" stroke-width="3"/>
  <text x="420" y="54" text-anchor="middle" font-size="20" font-weight="800" fill="#b85a2b">AuthController</text>
  <text x="420" y="82" text-anchor="middle" font-size="16" font-family="Menlo,monospace" fill="#404040">am.authenticate()</text>
  <text x="420" y="106" text-anchor="middle" font-size="16" fill="#555">filter ROLE_ claims</text>

  <line x1="540" y1="70" x2="606" y2="70" stroke="#b85a2b" stroke-width="3" marker-end="url(#fArr)"/>

  <rect x="612" y="18" width="224" height="104" rx="12" fill="#fffaf5" stroke="#b85a2b" stroke-width="3"/>
  <text x="724" y="54" text-anchor="middle" font-size="20" font-weight="800" fill="#b85a2b">DaoAuthProvider</text>
  <text x="724" y="82" text-anchor="middle" font-size="17" fill="#555">UserDetailsService</text>
  <text x="724" y="106" text-anchor="middle" font-size="16" fill="#555">+ bcrypt verify</text>

  <line x1="840" y1="70" x2="904" y2="70" stroke="#b85a2b" stroke-width="3" marker-end="url(#fArr)"/>

  <rect x="910" y="18" width="192" height="104" rx="12" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="3"/>
  <text x="1006" y="56" text-anchor="middle" font-size="21" font-weight="800" fill="#1f6b40">PostgreSQL</text>
  <text x="1006" y="84" text-anchor="middle" font-size="16" font-family="Menlo,monospace" fill="#404040">users table</text>
  <text x="1006" y="106" text-anchor="middle" font-size="16" fill="#555">{bcrypt} hashes</text>

  <line x1="106" y1="212" x2="106" y2="128" stroke="#2f7d4f" stroke-width="3" marker-end="url(#fGrn)"/>
  <text x="120" y="176" font-size="16" font-weight="700" fill="#1f6b40">returns tokens</text>

  <line x1="420" y1="126" x2="420" y2="210" stroke="#2f7d4f" stroke-width="3" marker-end="url(#fGrn)"/>
  <path d="M420,170 L726,170 L726,210" fill="none" stroke="#2f7d4f" stroke-width="3" marker-end="url(#fGrn)"/>
  <text x="573" y="158" text-anchor="middle" font-size="16" font-weight="700" fill="#1f6b40">valid credentials</text>

  <path d="M810,126 L810,170 L997,170 L997,210" fill="none" stroke="#c0392b" stroke-width="2.5" stroke-dasharray="6,4" marker-end="url(#fRed)"/>
  <text x="904" y="158" text-anchor="middle" font-size="16" font-weight="700" fill="#c0392b">invalid</text>

  <rect x="8" y="216" width="196" height="106" rx="12" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="3"/>
  <text x="106" y="254" text-anchor="middle" font-size="20" font-weight="800" fill="#1f6b40">HTTP 200 OK</text>
  <text x="106" y="282" text-anchor="middle" font-size="16" fill="#262626">JSON access_token</text>
  <text x="106" y="306" text-anchor="middle" font-size="16" fill="#555">+ Set-Cookie: rt</text>

  <line x1="300" y1="269" x2="210" y2="269" stroke="#2f7d4f" stroke-width="3.5" marker-end="url(#fGrn)"/>

  <rect x="304" y="216" width="232" height="106" rx="12" fill="#eef4fa" stroke="#336791" stroke-width="3"/>
  <text x="420" y="254" text-anchor="middle" font-size="20" font-weight="800" fill="#245077">NimbusJwtEncoder</text>
  <text x="420" y="282" text-anchor="middle" font-size="17" fill="#555">Signs HS256 / RS256</text>
  <text x="420" y="306" text-anchor="middle" font-size="16" fill="#555">sub, roles, iss, iat, exp</text>

  <rect x="596" y="216" width="260" height="106" rx="12" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="3"/>
  <text x="726" y="254" text-anchor="middle" font-size="20" font-weight="800" fill="#1f6b40">Refresh Token Service</text>
  <text x="726" y="282" text-anchor="middle" font-size="17" fill="#555">Random token stored in DB</text>
  <text x="726" y="306" text-anchor="middle" font-size="16" fill="#555">Revocable · Max-Age=7 days</text>

  <rect x="892" y="216" width="210" height="106" rx="12" fill="#fdf0ee" stroke="#c0392b" stroke-width="2.5" stroke-dasharray="6,4"/>
  <text x="997" y="252" text-anchor="middle" font-size="20" font-weight="800" fill="#c0392b">HTTP 401</text>
  <text x="997" y="280" text-anchor="middle" font-size="16" fill="#a52a1d">Wrong pwd / unknown</text>
  <text x="997" y="304" text-anchor="middle" font-size="16" fill="#555">Same body + timing</text>
</svg>`;

/* SVG 3 — Giải phẫu JWT 3 phần Base64URL (Slide 9). */
const jwtAnatomySvg = () => `<svg viewBox="0 0 1110 345" width="1110" height="345" font-family="Arial">
  <defs>
    <marker id="jO" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#e08a1e"/></marker>
    <marker id="jB" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#336791"/></marker>
    <marker id="jG" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#2f7d4f"/></marker>
  </defs>

  <rect x="6" y="14" width="222" height="54" rx="10" fill="#fff7ef" stroke="#e08a1e" stroke-width="3"/>
  <text x="117" y="47" text-anchor="middle" font-size="16" font-weight="700" font-family="Menlo,monospace" fill="#b85a2b">eyJhbGciOiJIUzI1NiJ9</text>
  <text x="240" y="52" text-anchor="middle" font-size="34" font-weight="800" fill="#404040">.</text>

  <rect x="252" y="14" width="400" height="54" rx="10" fill="#eef4fa" stroke="#336791" stroke-width="3"/>
  <text x="452" y="47" text-anchor="middle" font-size="16" font-weight="700" font-family="Menlo,monospace" fill="#245077">eyJpc3MiOiJsYWJmbG93Iiwic3ViIjoibGFuI…</text>
  <text x="664" y="52" text-anchor="middle" font-size="34" font-weight="800" fill="#404040">.</text>

  <rect x="676" y="14" width="428" height="54" rx="10" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="3"/>
  <text x="890" y="47" text-anchor="middle" font-size="16" font-weight="700" font-family="Menlo,monospace" fill="#1f6b40">GQQGwNDZ460IFElpZxiX2l7NOck0vOP9dV6bbotDdfc</text>

  <line x1="117" y1="70" x2="117" y2="114" stroke="#e08a1e" stroke-width="3" marker-end="url(#jO)"/>
  <line x1="452" y1="70" x2="452" y2="114" stroke="#336791" stroke-width="3" marker-end="url(#jB)"/>
  <line x1="890" y1="70" x2="890" y2="114" stroke="#2f7d4f" stroke-width="3" marker-end="url(#jG)"/>

  <rect x="6" y="120" width="268" height="214" rx="12" fill="#fff7ef" stroke="#e08a1e" stroke-width="2.5"/>
  <text x="140" y="152" text-anchor="middle" font-size="21" font-weight="800" fill="#b85a2b">1. Header</text>
  <rect x="22" y="170" width="236" height="44" rx="7" fill="#fff" stroke="#e3c9ae" stroke-width="1.5"/>
  <text x="140" y="198" text-anchor="middle" font-size="17" font-family="Menlo,monospace" fill="#262626">{"alg":"HS256"}</text>
  <text x="140" y="246" text-anchor="middle" font-size="17" fill="#404040">Algorithm (+ optional kid)</text>
  <text x="140" y="278" text-anchor="middle" font-size="16" font-weight="700" fill="#b85a2b">Base64URL encoded</text>
  <text x="140" y="306" text-anchor="middle" font-size="16" fill="#666">Readable by anyone</text>

  <rect x="292" y="120" width="440" height="214" rx="12" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <text x="512" y="152" text-anchor="middle" font-size="21" font-weight="800" fill="#245077">2. Payload (Claims)</text>
  <rect x="308" y="168" width="408" height="96" rx="7" fill="#fff" stroke="#c9dbec" stroke-width="1.5"/>
  <text x="322" y="194" font-size="16" font-family="Menlo,monospace" fill="#262626">{"iss":"labflow","sub":"lan",</text>
  <text x="322" y="220" font-size="16" font-family="Menlo,monospace" fill="#262626"> "exp":1795142109,"iat":1795141209,</text>
  <text x="322" y="246" font-size="16" font-family="Menlo,monospace" fill="#262626"> "roles":["STUDENT"]}</text>
  <text x="512" y="294" text-anchor="middle" font-size="17" font-weight="700" fill="#c0392b">Encoded — NOT encrypted!</text>
  <text x="512" y="320" text-anchor="middle" font-size="16" fill="#555">exp − iat = 900s (15 min) · total 176 chars</text>

  <rect x="750" y="120" width="354" height="214" rx="12" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="927" y="152" text-anchor="middle" font-size="21" font-weight="800" fill="#1f6b40">3. Signature</text>
  <rect x="766" y="168" width="322" height="96" rx="7" fill="#fff" stroke="#b9dfc7" stroke-width="1.5"/>
  <text x="927" y="196" text-anchor="middle" font-size="16" font-family="Menlo,monospace" fill="#1f6b40">HMAC-SHA256(</text>
  <text x="927" y="222" text-anchor="middle" font-size="16" font-family="Menlo,monospace" fill="#262626">  header + "." + payload,</text>
  <text x="927" y="248" text-anchor="middle" font-size="16" font-family="Menlo,monospace" fill="#1f6b40">  secret )</text>
  <text x="927" y="294" text-anchor="middle" font-size="17" font-weight="700" fill="#1f6b40">32 bytes = 43 Base64URL chars</text>
  <text x="927" y="320" text-anchor="middle" font-size="16" fill="#555">Edit 1 char in payload → invalid!</text>
</svg>`;

/* SVG 4 — Lỗi 500 đội lốt 401 khi secret quá ngắn (Slide 11). */
const shortSecretSvg = () => `<svg viewBox="0 0 1110 186" width="1110" height="186" font-family="Arial">
  <defs>
    <marker id="eR" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#c0392b"/></marker>
    <marker id="eG" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#2f7d4f"/></marker>
  </defs>

  <rect x="6" y="10" width="184" height="68" rx="10" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <text x="98" y="39" text-anchor="middle" font-size="17" font-weight="800" fill="#245077">POST /auth/login</text>
  <text x="98" y="64" text-anchor="middle" font-size="16" fill="#555">16-byte secret</text>

  <line x1="194" y1="44" x2="234" y2="44" stroke="#c0392b" stroke-width="3" marker-end="url(#eR)"/>

  <rect x="240" y="10" width="234" height="68" rx="10" fill="#fdf0ee" stroke="#c0392b" stroke-width="2.5"/>
  <text x="357" y="39" text-anchor="middle" font-size="17" font-weight="800" fill="#a52a1d">KeyLengthException</text>
  <text x="357" y="64" text-anchor="middle" font-size="16" fill="#555">Nimbus requires ≥ 256 bits</text>

  <line x1="478" y1="44" x2="518" y2="44" stroke="#c0392b" stroke-width="3" marker-end="url(#eR)"/>

  <rect x="524" y="10" width="188" height="68" rx="10" fill="#fff7ef" stroke="#e08a1e" stroke-width="2.5"/>
  <text x="618" y="39" text-anchor="middle" font-size="17" font-weight="800" fill="#b85a2b">Tomcat forwards</text>
  <text x="618" y="64" text-anchor="middle" font-size="16" font-family="Menlo,monospace" fill="#404040">GET /error</text>

  <line x1="716" y1="44" x2="770" y2="44" stroke="#c0392b" stroke-width="3" marker-end="url(#eR)"/>
  <rect x="776" y="10" width="328" height="68" rx="10" fill="#fdf0ee" stroke="#c0392b" stroke-width="3"/>
  <text x="940" y="39" text-anchor="middle" font-size="18" font-weight="800" fill="#c0392b">/error blocked → HTTP 401!</text>
  <text x="940" y="64" text-anchor="middle" font-size="16" fill="#555">Server bug disguised as bad login</text>

  <path d="M618,80 L618,142 L770,142" fill="none" stroke="#2f7d4f" stroke-width="3" marker-end="url(#eG)"/>
  <text x="602" y="134" text-anchor="end" font-size="16" font-weight="700" fill="#1f6b40">Add "/error" to permitAll()</text>

  <rect x="776" y="108" width="328" height="68" rx="10" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="3"/>
  <text x="940" y="137" text-anchor="middle" font-size="18" font-weight="800" fill="#1f6b40">/error open → HTTP 500</text>
  <text x="940" y="162" text-anchor="middle" font-size="16" fill="#555">Shows true Internal Server Error</text>
</svg>`;

/* SVG 5 — Kiến trúc HS256 vs RS256 (Slide 14). */
const hsVsRsSvg = () => `<svg viewBox="0 0 1110 222" width="1110" height="222" font-family="Arial">
  <defs>
    <marker id="kG" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#2f7d4f"/></marker>
  </defs>

  <rect x="6" y="6" width="468" height="210" rx="14" fill="#eef4fa" stroke="#336791" stroke-width="3"/>
  <text x="240" y="38" text-anchor="middle" font-size="21" font-weight="800" fill="#245077">HS256 — One Shared Secret</text>
  <rect x="34" y="56" width="412" height="78" rx="10" fill="#fff" stroke="#336791" stroke-width="2"/>
  <text x="240" y="88" text-anchor="middle" font-size="19" font-weight="700" fill="#262626">Single Spring Boot App</text>
  <text x="240" y="116" text-anchor="middle" font-size="17" fill="#336791">Same secret key signs &amp; verifies</text>
  <text x="240" y="168" text-anchor="middle" font-size="17" font-weight="700" fill="#b85a2b">Share the secret with another service?</text>
  <text x="240" y="194" text-anchor="middle" font-size="16" fill="#555">Then that service can forge tokens for anyone.</text>

  <rect x="498" y="6" width="606" height="210" rx="14" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="3"/>
  <text x="801" y="38" text-anchor="middle" font-size="21" font-weight="800" fill="#1f6b40">RS256 — Private Key Signs, Public Key Verifies</text>

  <rect x="516" y="54" width="198" height="122" rx="10" fill="#fff7ef" stroke="#e08a1e" stroke-width="2.5"/>
  <text x="615" y="84" text-anchor="middle" font-size="18" font-weight="800" fill="#b85a2b">Auth Server</text>
  <text x="615" y="110" text-anchor="middle" font-size="16" font-weight="700" fill="#c0392b">Private Key</text>
  <text x="615" y="134" text-anchor="middle" font-size="16" fill="#555">Only it can sign</text>
  <text x="615" y="158" text-anchor="middle" font-size="16" font-family="Menlo,monospace" fill="#666">kid: labflow-…</text>

  <line x1="718" y1="115" x2="874" y2="71" stroke="#2f7d4f" stroke-width="2.5" marker-end="url(#kG)"/>
  <line x1="718" y1="115" x2="874" y2="115" stroke="#2f7d4f" stroke-width="2.5" marker-end="url(#kG)"/>
  <line x1="718" y1="115" x2="874" y2="159" stroke="#2f7d4f" stroke-width="2.5" marker-end="url(#kG)"/>
  <text x="796" y="70" text-anchor="middle" font-size="16" font-weight="700" fill="#1f6b40">Public Key</text>
  <text x="801" y="202" text-anchor="middle" font-size="16" fill="#555">Public keys published via JWKS (/.well-known/)</text>

  <rect x="880" y="54" width="206" height="34" rx="8" fill="#fff" stroke="#2f7d4f" stroke-width="2"/>
  <text x="983" y="77" text-anchor="middle" font-size="17" font-weight="700" fill="#1f6b40">API Gateway</text>
  <rect x="880" y="98" width="206" height="34" rx="8" fill="#fff" stroke="#2f7d4f" stroke-width="2"/>
  <text x="983" y="121" text-anchor="middle" font-size="17" font-weight="700" fill="#1f6b40">Resource Server</text>
  <rect x="880" y="142" width="206" height="34" rx="8" fill="#fff" stroke="#2f7d4f" stroke-width="2"/>
  <text x="983" y="165" text-anchor="middle" font-size="17" font-weight="700" fill="#1f6b40">Partner Service</text>
</svg>`;

/* SVG 6 — Vòng đời Access Token vs Refresh Token (Slide 15). */
const lifetimeSvg = () => `<svg viewBox="0 0 1110 206" width="1110" height="206" font-family="Arial">
  <defs>
    <marker id="lArr" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#b85a2b"/></marker>
  </defs>
  <text x="10" y="24" font-size="18" font-weight="800" fill="#245077">Access Token (JWT · 15 min / expires_in: 900 · cannot be revoked)</text>
  <rect x="10" y="36" width="236" height="44" rx="8" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <text x="128" y="64" text-anchor="middle" font-size="17" font-weight="700" fill="#245077">AT #1 · 0–15 min</text>
  <line x1="250" y1="58" x2="276" y2="58" stroke="#b85a2b" stroke-width="2.5" marker-end="url(#lArr)"/>
  <rect x="282" y="36" width="236" height="44" rx="8" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <text x="400" y="64" text-anchor="middle" font-size="17" font-weight="700" fill="#245077">AT #2 · 15–30 min</text>
  <line x1="522" y1="58" x2="548" y2="58" stroke="#b85a2b" stroke-width="2.5" marker-end="url(#lArr)"/>
  <rect x="554" y="36" width="236" height="44" rx="8" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <text x="672" y="64" text-anchor="middle" font-size="17" font-weight="700" fill="#245077">AT #3 · 30–45 min</text>
  <text x="814" y="64" font-size="22" font-weight="800" fill="#888">…</text>
  <rect x="854" y="36" width="248" height="44" rx="8" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2"/>
  <text x="978" y="64" text-anchor="middle" font-size="17" font-weight="700" fill="#1f6b40">iss: "labflow" checked</text>

  <text x="264" y="108" text-anchor="middle" font-size="16" font-weight="700" fill="#b85a2b">↻ /auth/refresh</text>
  <text x="536" y="108" text-anchor="middle" font-size="16" font-weight="700" fill="#b85a2b">↻ /auth/refresh</text>

  <text x="10" y="142" font-size="18" font-weight="800" fill="#b85a2b">Refresh Token (HttpOnly cookie on /auth · stored in PostgreSQL · revocable)</text>
  <rect x="10" y="154" width="1092" height="44" rx="8" fill="#fff7ef" stroke="#e08a1e" stroke-width="2.5"/>
  <text x="556" y="182" text-anchor="middle" font-size="18" font-weight="700" fill="#b85a2b">Lives for days (Max-Age=604800) — user does NOT re-enter password every 15 min · revoke in DB anytime</text>
</svg>`;

/* SVG 7 — Góc hacker: alg: none và nhầm khoá RS256→HS256 (Slide 16). */
const hackerSvg = () => `<svg viewBox="0 0 1110 296" width="1110" height="296" font-family="Arial">
  <rect x="8" y="6" width="1094" height="36" rx="8" fill="#fdf0ee" stroke="#e3a59c" stroke-width="1.5"/>
  <text x="555" y="30" text-anchor="middle" font-size="18" font-weight="800" fill="#a52a1d">Tim McLean (31 March 2015) · CVE-2015-9235 (Node jsonwebtoken &lt; 4.2.2)</text>

  <rect x="8" y="54" width="346" height="234" rx="12" fill="#fdf0ee" stroke="#c0392b" stroke-width="3"/>
  <text x="181" y="88" text-anchor="middle" font-size="21" font-weight="800" fill="#a52a1d">Attack 1: "alg": "none"</text>
  <rect x="18" y="104" width="326" height="62" rx="8" fill="#fff" stroke="#e3a59c" stroke-width="1.5"/>
  <text x="181" y="130" text-anchor="middle" font-size="16" font-family="Menlo,monospace" fill="#c0392b">{"alg":"none"}</text>
  <text x="181" y="154" text-anchor="middle" font-size="16" font-family="Menlo,monospace" fill="#262626">{"sub":"lan","roles":["ADMIN"]}</text>
  <text x="181" y="198" text-anchor="middle" font-size="17" fill="#404040">Delete part 3 (empty signature)</text>
  <text x="181" y="226" text-anchor="middle" font-size="17" fill="#404040">Buggy lib trusts token header</text>
  <text x="181" y="264" text-anchor="middle" font-size="19" font-weight="800" fill="#c0392b">→ Unsigned token ACCEPTED!</text>

  <rect x="374" y="54" width="362" height="234" rx="12" fill="#fdf0ee" stroke="#c0392b" stroke-width="3"/>
  <text x="555" y="88" text-anchor="middle" font-size="21" font-weight="800" fill="#a52a1d">Attack 2: Key Confusion</text>
  <rect x="392" y="104" width="326" height="62" rx="8" fill="#fff" stroke="#e3a59c" stroke-width="1.5"/>
  <text x="555" y="130" text-anchor="middle" font-size="16" font-family="Menlo,monospace" fill="#c0392b">RS256 → change to "HS256"</text>
  <text x="555" y="154" text-anchor="middle" font-size="16" fill="#262626">Sign with server’s PUBLIC key</text>
  <text x="555" y="198" text-anchor="middle" font-size="17" fill="#404040">Public key is known to everyone</text>
  <text x="555" y="226" text-anchor="middle" font-size="17" fill="#404040">Buggy lib feeds it to HMAC</text>
  <text x="555" y="264" text-anchor="middle" font-size="19" font-weight="800" fill="#c0392b">→ Forged token ACCEPTED!</text>

  <rect x="756" y="54" width="346" height="234" rx="12" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="3"/>
  <text x="929" y="88" text-anchor="middle" font-size="21" font-weight="800" fill="#1f6b40">Spring Security Defense</text>
  <rect x="774" y="104" width="310" height="62" rx="8" fill="#fff" stroke="#9fd0b2" stroke-width="1.5"/>
  <text x="929" y="130" text-anchor="middle" font-size="16" font-weight="700" fill="#1f6b40">Decoder pins alg to key type</text>
  <text x="929" y="154" text-anchor="middle" font-size="16" font-family="Menlo,monospace" fill="#404040">withPublicKey() → RSA only</text>
  <text x="929" y="198" text-anchor="middle" font-size="17" fill="#404040">Lesson 9.4 sends alg: none →</text>
  <text x="929" y="226" text-anchor="middle" font-size="16" font-family="Menlo,monospace" fill="#1f6b40">"Unsupported algorithm of none"</text>
  <text x="929" y="264" text-anchor="middle" font-size="19" font-weight="800" fill="#1f6b40">→ Rejected with HTTP 401 ✓</text>
</svg>`;

export const slides = lamDeck({ chuong: 'Chapter 9 — Spring Security + JWT', bai: '9.3' }, [
  /* 1. Cover */
  {
    cover: true,
    t: 'Login and issuing JWTs',
    sub: 'POST /auth/login · AuthenticationManager · HS256 &amp; RS256 · two real traps',
  },

  /* 2. Learning goals */
  {
    t: 'What you will get from this lesson',
    body: `
<p style="margin:0;font-size:23px">HTTP Basic sends the password with <b>every</b> request; a React SPA or mobile app should send it <b>once</b>.</p>
${icards([
  [icoKey('#336791'), 'Users in PostgreSQL', `Authenticate with ${c('UserDetailsService')} and ${c('AuthenticationManager')} (Spring Security 7).`],
  [icoLayers('#e08a1e'), 'Signed JWTs by hand', `Mint tokens with ${c('NimbusJwtEncoder')}, dissect all 3 Base64URL parts, and verify in Node.js.`],
  [icoShield('#2f7d4f'), 'HS256 vs RS256', `Choose between one shared secret (176 chars) and RSA private/public keys (${c('kid')}, JWKS, 507 chars).`],
  [icoAlert('#c0392b'), 'Real traps &amp; attacks', `Debug a <b>500 hidden as 401</b>, the ${c('R_PASSWORD')} bug, and the 2015 ${c('alg: none')} exploit.`],
], 2, { fs: 20 })}
${box('Environment of all real outputs', `${c('c9.d.App')} in ${c('lab/c9/sec')} · PostgreSQL 16.15 · Spring Boot 4.1.2 · Spring Security 7.1.2 · Nimbus JOSE+JWT 10.9.1 · Node 22.`, 'lam')}`,
  },

  /* 3. Everyday example */
  {
    t: 'Everyday example first: a festival wristband',
    body: `
${wristbandSvg()}
${two(
  box('What the token states', `Like a festival wristband, a JWT says <b>who</b> (${c('sub')}), <b>what</b> (${c('roles')}), and <b>until when</b> (${c('exp')}) — staff check it on the spot.`, 'lam'),
  box('Why it cannot be faked', 'Just as a hologram stops counterfeit bands, a cryptographic <b>signature</b> guarantees only the server could have issued the token.', 'xanh'),
)}`,
  },

  /* 4. End-to-end architecture flow */
  {
    t: 'End-to-end login & JWT issuance flow',
    body: `
${loginFlowSvg()}
${box('Two tokens on login', `Success returns a short-lived <b>access token</b> in the JSON body (${c('expires_in: 900')}) and a long-lived <b>refresh token</b> in an ${c('HttpOnly')} cookie scoped to ${c('/auth')} (lesson 9.5).`, 'lam')}`,
  },

  /* 5. Users in PostgreSQL */
  {
    t: 'Users in PostgreSQL, checked by Spring',
    body: `
${java(`@Bean
UserDetailsService userDetailsService(JdbcClient db) {
    return username -> db.sql("select username, password_hash, role from users where username = ?")
        .param(username).query((rs, i) -> User.withUsername(rs.getString(1))
            .password(rs.getString(2)).roles(rs.getString(3)).build())
        .optional().orElseThrow(() -> new UsernameNotFoundException(username));
}
@Bean
AuthenticationManager authenticationManager(UserDetailsService uds, PasswordEncoder pe) {
    DaoAuthenticationProvider p = new DaoAuthenticationProvider(uds);
    p.setPasswordEncoder(pe);
    return new ProviderManager(p);
}`, { sm: true, hl: [10] })}
${two(
  box('Spring Security 7 change', `${c('DaoAuthenticationProvider(uds)')} takes ${c('UserDetailsService')} in its <b>constructor</b> — the old no-arg constructor and setter are gone.`, ''),
  box('Timing safety (from 9.2)', `${c('DaoAuthenticationProvider')} checks passwords via ${c('PasswordEncoder')} and runs a <b>dummy hash</b> for unknown usernames.`, 'xanh'),
)}`,
  },

  /* 6. Registration + DB output */
  {
    t: 'Registration: ignoring sneaky roles',
    body: `
${term(`$ curl -X POST …/auth/register -d {"username":"lan","password":"Lan-LabFlow-2026","role":"ADMIN"}
{"role":"STUDENT","username":"lan"}  ⇒ HTTP 201
$ curl -X POST …/auth/register -d {"username":"binh","password":"Binh-LabFlow-2026"}
{"role":"STUDENT","username":"binh"}  ⇒ HTTP 201
$ curl -X POST …/auth/register -d {"username":"lan","password":"Khac-LabFlow-2026"}
{"detail":"tên đã có người dùng","instance":"/auth/register","status":409,…}  ⇒ HTTP 409
$ curl -X POST …/auth/register -d {"username":"chi","password":"123456"}
{"detail":"tên 3–50 ký tự [a-z0-9._-], mật khẩu ≥ 10 ký tự",…,"status":400}  ⇒ HTTP 400
$ psql: select username, role, password_hash from users
 username |  role   |                            password_hash
----------+---------+----------------------------------------------------------------------
 admin    | ADMIN   | {bcrypt}$2a$10$HSzOvAR.4YG9IB8duwXN..uJkdKrOjheUyg7YQWWL3KtlqBpUyZsy
 lan      | STUDENT | {bcrypt}$2a$10$dDw79W8ijFx5vZcubfO0qOIuYnq.nFBR3SYTBCPp5FYHVxEwhhUM.`, { sm: true, hl: [2, 6, 8], title: 'curl + psql · PostgreSQL 16.15' })}
${two(
  box('No role escalation', `The request record only has ${c('username')} and ${c('password')}, so ${c('"role":"ADMIN"')} has nowhere to land — ${c('lan')} is created as <b>STUDENT</b>.`, 'xanh'),
  box('Validation &amp; hashes', `Duplicate username → <b>409</b> · 6-char password → <b>400</b> · PostgreSQL stores ${c('{bcrypt}')} hashes only, never plaintext.`, 'lam'),
)}`,
  },

  /* 7. Login endpoint */
  {
    t: 'The POST /auth/login endpoint',
    body: `
${java(`@PostMapping("/login") ResponseEntity<?> dangNhap(@RequestBody DangNhap r) {
    Authentication a = am.authenticate(
        UsernamePasswordAuthenticationToken.unauthenticated(r.username(), r.password()));
    List<String> roles = a.getAuthorities().stream().map(x -> x.getAuthority())
        .filter(x -> x.startsWith("ROLE_")).map(x -> x.substring("ROLE_".length())).toList();
    String rt = refresh.cap(a.getName(), UUID.randomUUID());
    return traToken(a.getName(), roles, rt);
}`, { sm: true, hl: [2, 5] })}
${term(`$ curl -i -X POST …/auth/login -d {"username":"lan","password":"Lan-LabFlow-2026"}  # HTTP/1.1 200
Set-Cookie: rt=hOI6183F…fguBk; Path=/auth; Max-Age=604800; Secure; HttpOnly; SameSite=Strict
{"token_type":"Bearer","expires_in":900,"access_token":"eyJhbGciOiJIUzI1NiJ9.eyJpc3MiOiJsYWJmbG93…"}
$ curl -X POST …/auth/login -d {"username":"lan","password":"sai-mat-khau"}
{"detail":"sai tên đăng nhập hoặc mật khẩu","instance":"/auth/login","status":401,…}  ⇒ HTTP 401
$ curl -X POST …/auth/login -d {"username":"khong-co-ai","password":"sai-mat-khau"}
[login] thất bại: BadCredentialsException — Bad credentials`, { sm: true, hl: [2, 5, 7] })}
${box('Zero user enumeration', 'Wrong password and unknown username return the <b>exact same 401 body</b> and the <b>same response time</b> (from lesson 9.2).', 'lam')}`,
  },

  /* 8. Signing with HS256 */
  {
    t: 'Signing the token: HS256 beans & claims',
    body: `
${two(
  java(`@Bean @Profile("!rs")
SecretKey hmacKey(@Value("\${c9.secret}") String s) {
  return new SecretKeySpec(
    s.getBytes(StandardCharsets.UTF_8),
    "HmacSHA256");
}
@Bean @Profile("!rs")
JwtEncoder hsEncoder(SecretKey k) {
  return new NimbusJwtEncoder(
    new ImmutableSecret<>(k));
}
// hsDecoder validates timestamp (skew PT60S)
// and JwtIssuerValidator("labflow")`, { sm: true, hl: [2, 9] }),
  java(`String access(String username, List<String> roles) {
  Instant now = Instant.now();
  JwtClaimsSet claims = JwtClaimsSet.builder()
    .issuer("labflow")
    .subject(username)
    .issuedAt(now)
    .expiresAt(now.plus(ttl))
    .claim("roles", roles)
    .build();
  JwsHeader header = JwsHeader
    .with(MacAlgorithm.HS256).build();
  return enc.encode(JwtEncoderParameters
    .from(header, claims)).getTokenValue();
}`, { sm: true, hl: [10, 11] }),
)}
${box('Name HS256 explicitly in the header', `${c('NimbusJwtEncoder')} (from the resource-server starter) defaults to <b>RS256</b>. With HS256 (one shared HMAC-SHA256 secret), always pass ${c('JwsHeader.with(MacAlgorithm.HS256)')}.`, '')}`,
  },

  /* 9. Anatomy of a JWT */
  {
    t: 'Anatomy of a JWT: three Base64URL parts',
    body: `
${jwtAnatomySvg()}
${box('Encoded, NOT encrypted — keep personal data out', 'Anyone holding the token can Base64URL-decode header and payload in one line. <b>Never put a phone number, e-mail, or grade inside a JWT.</b> The signature only prevents tampering.', 'do2')}`,
  },

  /* 10. Experiment 1: dissect & verify in Node.js */
  {
    t: 'Experiment 1: take it apart & verify in Node.js',
    body: `
<p style="margin:0;font-size:22px">JWT is a cross-language standard (<b>RFC 7519</b>): a token minted by Spring Boot can be verified in Node.js with zero JWT libraries.</p>
${two(
  term(`token = eyJhbGciOiJIUzI1NiJ9.eyJpc3MiOiJsYWJmbG93…
phần 1 (header)  = {"alg":"HS256"}
phần 2 (payload) = {
  "iss":"labflow", "sub":"lan",
  "exp":1795142109, "iat":1795141209,
  "roles":["STUDENT"]
}
phần 3 (chữ ký)  = GQQGwNDZ460IFElpZxiX2l7NOck0…
độ dài token = 176 ký tự`, { sm: true, title: '1 · Dissect Spring JWT' }),
  term(`// Node 22 built-in crypto module only
chữ ký tính lại = GQQGwNDZ460IFElpZxiX2l7NOck0…
khớp            = true
payload         = {
  iss: 'labflow',
  sub: 'lan',
  exp: 1795142109,
  iat: 1795141209,
  roles: [ 'STUDENT' ]
}`, { sm: true, hl: [3], title: '2 · Verify in Node.js 22' }),
)}
${two(
  box('Interchangeable tokens', `Both runtimes compute the exact same 32-byte HMAC-SHA256 over ${c('header.payload')}: ${c('khớp = true')}.`, 'xanh'),
  box('The HS256 warning', 'Whoever knows the secret can <b>mint tokens for anyone</b>. Keep it in an environment variable, never in Git, and <b>≥ 256 bits</b>.', 'do2'),
)}`,
  },

  /* 11. Experiment 2: 16-byte secret (Trap 1) */
  {
    t: 'Trap 1: a 16-byte secret returns 401 instead of 500',
    body: `
${shortSecretSvg()}
${term(`DEBUG o.s.security.web.FilterChainProxy : Securing POST /auth/login
ERROR …[dispatcherServlet] : …JwtEncodingException: Failed to create a JWS Signer
com.nimbusds.jose.KeyLengthException: The secret length must be at least 256 bits
DEBUG o.s.security.web.FilterChainProxy : Securing GET /error
# after adding "/error" to permitAll()
$ curl -X POST localhost:8080/auth/login -d {"username":"lan","password":"Lan-LabFlow-2026"}
{"timestamp":"2026-11-20T02:21:49.545Z","status":500,"error":"Internal Server Error",…} ⇒ HTTP 500`, { sm: true, hl: [3, 4, 7], title: 'c9.secret=ngan-qua-16-byte (128 bits)' })}
${box('Two fixes', `Add ${c('"/error"')} to ${c('permitAll()')} in every filter chain — and validate secret length (≥ 256 bits) <b>at startup</b> so the app refuses to boot.`, 'xanh')}`,
  },

  /* 12. Experiment 3: R_PASSWORD (Trap 2) */
  {
    t: 'Trap 2: the mysterious role called R_PASSWORD',
    body: `
<p style="margin:0;font-size:21px">Spring Security 7 adds ${c('FACTOR_PASSWORD')} after password login — blindly cutting 5 chars (${c('ROLE_')}) produces <b class="do">R_PASSWORD</b>!</p>
${vsd(
  java(`// Authorities: ROLE_STUDENT, FACTOR_PASSWORD
List<String> roles = a.getAuthorities().stream()
  .map(x -> x.getAuthority())
  .map(x -> x.substring("ROLE_".length()))
  .toList();
// Result: ["STUDENT", "R_PASSWORD"]  ← BUG`, { sm: true, hl: [4, 6] }),
  java(`// Keep only ROLE_* before stripping prefix
List<String> roles = a.getAuthorities().stream()
  .map(x -> x.getAuthority())
  .filter(x -> x.startsWith("ROLE_"))
  .map(x -> x.substring("ROLE_".length()))
  .toList();
// Result: ["STUDENT"]`, { sm: true, hl: [4, 7] }),
  '✗ Wrong — strips 5 chars from everything',
  '✓ Right — filter ROLE_ first',
)}
${term(`phần 1 (header)  = {"alg":"HS256"}
phần 2 (payload) = {"iss":"labflow","sub":"lan","exp":1795142074,…,"roles":["STUDENT","R_PASSWORD"]}
độ dài token = 193 ký tự   (vs 176 ký tự after filtering ROLE_)`, { sm: true, hl: [2], title: 'Experiment 3 — buggy token before filter' })}
<p style="margin:0;font-size:20px;color:#245077"><b>Upgrading from Spring Security 6 → 7?</b> Search your codebase for ${c('getAuthorities()')} — ${c('FACTOR_*')} authorities appear there too.</p>`,
  },

  /* 13. RS256 code + real output */
  {
    t: 'RS256: sign with a private key, verify with public',
    body: `
${java(`@Bean @Profile("rs") KeyPair rsaKeyPair() throws Exception {
    KeyPairGenerator g = KeyPairGenerator.getInstance("RSA");
    g.initialize(2048);  return g.generateKeyPair();
}
@Bean @Profile("rs") RSAKey rsaJwk(KeyPair kp) {
    return new RSAKey.Builder((RSAPublicKey) kp.getPublic())
        .privateKey(kp.getPrivate()).keyID("labflow-2026-11").build();
}
// rsEncoder: new NimbusJwtEncoder(new ImmutableJWKSet<>(new JWKSet(k)))
// rsDecoder: NimbusJwtDecoder.withPublicKey((RSAPublicKey) kp.getPublic()).build()`, { sm: true, hl: [3, 7] })}
${term(`header (RS256)  = {"kid":"labflow-2026-11","alg":"RS256"}
chữ ký = 342 ký tự base64url (256 byte RSA-2048) · độ dài token = 507 ký tự
$ curl -i -H "Authorization: Bearer $AT" localhost:8080/me   # HTTP/1.1 200
{"name":"lan","expiresAt":"2026-11-20T02:35:55Z","authenticationClass":"JwtAuthenticationToken",
 "sameAsContextHolder":true,"authorities":["ROLE_STUDENT","FactorGrantedAuthority[FACTOR_BEARER]"]}`, { sm: true, hl: [1, 2, 4], title: 'profile "rs" · RS256 output' })}
${box('Notice the header &amp; size', `${c('kid')} names which key signed so keys can rotate cleanly. RSA-2048 signatures grow the token from <b>176</b> to <b>507 chars</b>.`, 'lam')}`,
  },

  /* 14. HS256 vs RS256 */
  {
    t: 'HS256 vs RS256: when to pick which',
    body: `
${hsVsRsSvg()}
${bang(['Criterion', 'HS256 (HMAC-SHA256)', 'RS256 (RSA-SHA256)'], [
  ['Key model', '1 shared secret (≥ 256 bits)', 'Private key signs · Public key verifies'],
  ['Token size (this lab)', '<b>176 chars</b> (32-byte signature)', '<b>507 chars</b> (256-byte RSA-2048)'],
  ['Key rotation', 'Rotating secret logs everyone out', `Publish new public key + ${c('kid')} in JWKS`],
  ['Rule of thumb', 'One app both signs and verifies', '2+ services, API gateway, or external IdP'],
], { crit: true, co: 19, hl: [3] })}`,
  },

  /* 15. Token lifetime & JWT vs Session */
  {
    t: 'How long should a token live? JWT vs Session',
    body: `
${lifetimeSvg()}
${bang(['Criterion', 'Server Session', 'Stateless JWT (Access + Refresh)'], [
  ['Where state lives', 'Server memory / Redis / DB', 'Signed inside the token (client holds it)'],
  ['Horizontal scaling', 'Needs sticky sessions or shared store', 'Any node verifies with key — no lookup'],
  ['Instant revocation', 'Easy — delete session record', `Access lives until ${c('exp')}; revoke refresh in DB`],
  ['Recommended setup', 'Server-rendered apps / monolith', 'Short access (5–15 min) + DB refresh (9.5)'],
], { crit: true, co: 19, hl: [3] })}`,
  },

  /* 16. Hacker corner: alg: none & key confusion (2015) */
  {
    t: 'Hacker corner: "alg": "none" & key confusion (2015)',
    body: `
${hackerSvg()}
${box('Three rules to stay safe', `1) <b>The server decides the algorithm</b> — never trust the token’s ${c('alg')} field. &nbsp; 2) <b>Keep JWT libraries updated.</b> &nbsp; <span style="white-space:nowrap">3) <b>Use separate keys per purpose.</b></span>`, 'xanh')}`,
  },

  /* 17. Compared with Node.js + In real life */
  {
    t: 'Compared with Node.js — and in production',
    body: `
${two(
  cot(
    js(`const ok = await bcrypt.compare(pwd, hash);
const token = jwt.sign(
  { sub, roles }, secret,
  { algorithm: "HS256", expiresIn: "15m" }
);`, { sm: true }),
    '<div class="cap">Express equivalent: same 3 parts, same claims — tokens work across both stacks.</div>',
  ),
  box('Spring’s architectural difference', `${c('AuthenticationManager')} and ${c('UserDetailsService')} are standard interfaces — switching from PostgreSQL to <b>LDAP</b> or <b>Keycloak / Google</b> changes configuration, <b>not controllers</b>.`, 'lam'),
)}
<p style="margin:2px 0 0;font-size:21px;font-weight:800;color:#404040">In real life and at work</p>
${icards([
  [icoCloud('#336791'), 'Dedicated IdP', `Production apps often let <b>Keycloak, Auth0, Cognito, or Entra</b> issue JWTs; Spring Boot is the <b>resource server</b> (9.4).`],
  [icoEye('#e08a1e'), 'The jwt.io test', 'Paste any token into <b>jwt.io</b> to read its claims — and remember an attacker can do the exact same thing.'],
  [icoRotate('#2f7d4f'), 'Secret rotation', 'Rotate the secret when someone leaves the team. With <b>HS256</b> that logs everyone out — plan ahead.'],
], 3, { fs: 18 })}`,
  },

  /* 18. Interview questions */
  {
    t: 'What the interviewer will ask',
    body: `
${icards([
  [icoLayers('#336791'), '1. "What is inside a JWT?"', `Header (${c('alg')}, ${c('kid')}), payload (claims: ${c('sub')}, ${c('exp')}, ${c('iat')}, ${c('iss')}, ${c('roles')}), and signature over the first two. <b>Encoded, not encrypted.</b>`],
  [icoKey('#e08a1e'), '2. "HS256 or RS256?"', `<b>HS256</b>: one shared secret, single app. <b>RS256</b>: private key signs, public key verifies across many services; supports rotation via ${c('kid')}.`],
  [icoServer('#b85a2b'), '3. "JWT or server session?"', `Session: easy logout, needs shared store. JWT: stateless scaling, cannot revoke before ${c('exp')} → keep short + pair with revocable refresh token.`],
  [icoAlert('#c0392b'), '4. "What is alg: none?"', 'An unsigned token exploit (CVE-2015-9235). A server must <b>never</b> let the incoming token pick its own verification algorithm.'],
], 2, { fs: 19 })}
${box('Interview tip', 'Always state the <b>trade-off</b>, not just the definition — e.g., why access tokens stay at 5–15 min while refresh tokens live in the database.', 'xanh')}`,
  },

  /* 19. Hands-on practice */
  {
    t: 'Practice (20 minutes)',
    body: `
${steps([
  `Log in, copy ${c('access_token')}, decode parts 1 &amp; 2 with ${c('base64 -d')} (swap ${c('-_')} → ${c('+/')}, add ${c('=')} padding), and compute ${c('exp − iat')}.`,
  `Verify the third part (signature) yourself in <b>Node.js</b> (${c('crypto')}) or <b>Java</b> with the secret from ${c('application.properties')}.`,
  `Start the app with a <b>16-byte secret</b>, explain the status code from ${c('/auth/login')}, then change config so it returns <b>500</b>.`,
])}
${box('Done when', `You read ${c('sub')}, ${c('roles')}, and ${c('exp − iat = 900')}; your computed signature matches part 3; and you name both the exception and the filter rule that hid 500 as 401.`, 'lam')}
${box('Solution', `Decoding matches Experiment 1 (${c('1795142109 − 1795141209 = 900s')}); Node prints ${c('khớp = true')}. A 16-byte secret throws ${c('KeyLengthException')} inside ${c('JwtEncodingException')}; forwarding to protected ${c('/error')} returns 401; adding ${c('"/error"')} to ${c('permitAll()')} reveals the real 500.`, 'xanh')}`,
  },

  /* 20. Check yourself */
  {
    t: 'Check yourself',
    to: true,
    giua: true,
    body: `
<ol>
<li>Why must you filter ${c('ROLE_')} authorities before building the JWT ${c('roles')} claim in Spring Security 7?</li>
<li>Why did a 16-byte HS256 secret return HTTP <b>401</b> instead of <b>500</b> — and how do you fix it?</li>
<li>An Auth Service issues tokens verified by 3 microservices. Pick <b>HS256</b> or <b>RS256</b> and justify.</li>
</ol>
${box('Answers', `1) Security 7 adds ${c('FACTOR_PASSWORD')}; blindly cutting 5 chars creates ${c('R_PASSWORD')}. 2) Nimbus threw ${c('KeyLengthException')}, Tomcat forwarded to protected ${c('/error')} → 401; permit ${c('"/error"')} and check ≥ 256 bits at startup. 3) <b>RS256</b> — only Auth holds the private key; the 3 services verify via public key (JWKS) without minting tokens.`, 'xanh')}`,
  },

  /* 21. Summary & key terms */
  {
    t: 'Summary & key terms',
    body: `
<ul style="font-size:22px">
<li>${c('/auth/login')}: ${c('AuthenticationManager.authenticate')} → signed JWT with ${c('sub')}, ${c('roles')}, ${c('iss')}, ${c('iat')}, ${c('exp')}.</li>
<li>A JWT is <b>readable by anyone</b>; the signature only prevents changes — keep personal data out.</li>
<li><b>HS256</b> needs a ≥ 256-bit env-var secret; use <b>RS256</b> (+ ${c('kid')} / JWKS) when other services verify.</li>
<li>Permit ${c('/error')} in every chain, or server crashes masquerade as <b>401 Unauthorized</b>.</li>
<li>Spring Security 7 adds ${c('FACTOR_*')} authorities: always filter ${c('ROLE_')} before building claims.</li>
</ul>
<div style="display:flex;flex-wrap:wrap;gap:8px;font-size:18px">
  ${kw('JWT', 'RFC 7519')} ${kw('Claim', 'sub·exp·iat·iss·roles')} ${kw('HS256', 'shared ≥256b')} ${kw('RS256', 'priv/pub RSA')} ${kw('JWKS / kid', 'key rotation')} ${kw('AuthenticationManager', 'checks creds')} ${kw('Access token', 'Bearer JWT')}
</div>
${box('Next: Lesson 9.4 — Verifying JWTs as a Resource Server', `We turn Spring Boot into a Resource Server: verifying signatures, rejecting tampered payloads and ${c('alg: none')}, and inspecting ${c('JwtAuthenticationToken')}.`, 'lam')}`,
  },
]);
