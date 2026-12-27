/**
 * sb-12-3 — Spring Boot · Chapter 12 · Lesson 12.3 "CORS configured correctly".
 * Source: ngu-canh/bai-web.html (LabFlow on Spring Boot 4.1.2, Spring Security 7, Chrome 150 headless).
 */
import {
  lamDeck, java, js, term, bang, two, box, steps, cards, icards, iconSvg, vsd, kw, c,
} from './_sb-chung.mjs';

export const deck = {
  key: 'sb-12-3',
  code: 'SB 12.3',
  title: 'CORS configured correctly',
  sub: 'Same-origin policy · preflights · exposed headers · real misconfigurations',
};

/* SVG 1 — Everyday metaphor: Browser as a careful assistant carrying your ID card. */
const assistantSvg = () => `<svg viewBox="0 0 1110 315" width="1110" height="315" font-family="Arial">
  <defs>
    <marker id="m1o" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#b85a2b"/></marker>
    <marker id="m1g" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#2f7d4f"/></marker>
    <marker id="m1b" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#336791"/></marker>
  </defs>
  <!-- Web Page -->
  <rect x="10" y="34" width="225" height="162" rx="14" fill="#eef4fa" stroke="#336791" stroke-width="3"/>
  <text x="122" y="76" text-anchor="middle" font-size="22" font-weight="800" fill="#245077">Web Page</text>
  <text x="122" y="106" text-anchor="middle" font-size="17" fill="#555">JavaScript running on</text>
  <rect x="28" y="122" width="188" height="32" rx="6" fill="#fff" stroke="#9db9d2" stroke-width="1.5"/>
  <text x="122" y="144" text-anchor="middle" font-size="16" font-weight="700" fill="#336791" font-family="Menlo,monospace">localhost:5173</text>
  <text x="122" y="180" text-anchor="middle" font-size="16" fill="#666">wants API data</text>

  <!-- Browser Assistant -->
  <rect x="370" y="14" width="320" height="202" rx="14" fill="#fff7ef" stroke="#e08a1e" stroke-width="3.5"/>
  <text x="530" y="50" text-anchor="middle" font-size="22" font-weight="800" fill="#b85a2b">Browser (Your Assistant)</text>
  <rect x="396" y="66" width="268" height="58" rx="8" fill="#fff" stroke="#e08a1e" stroke-width="2"/>
  <text x="530" y="91" text-anchor="middle" font-size="18" font-weight="700" fill="#404040">Carries your ID card</text>
  <text x="530" y="114" text-anchor="middle" font-size="16" fill="#666">cookies · saved logins</text>
  <rect x="396" y="138" width="268" height="60" rx="8" fill="#fdf0ee" stroke="#c0392b" stroke-width="2"/>
  <text x="530" y="164" text-anchor="middle" font-size="17" font-weight="800" fill="#a52a1d">Checks permission note</text>
  <text x="530" y="187" text-anchor="middle" font-size="16" fill="#555">No note → hides response!</text>

  <!-- Other Website -->
  <rect x="825" y="34" width="275" height="162" rx="14" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="3"/>
  <text x="962" y="72" text-anchor="middle" font-size="22" font-weight="800" fill="#1f6b40">Other Website (API)</text>
  <text x="962" y="100" text-anchor="middle" font-size="16" font-weight="700" fill="#2f7d4f" font-family="Menlo,monospace">localhost:8080</text>
  <rect x="843" y="116" width="239" height="64" rx="8" fill="#fff" stroke="#2f7d4f" stroke-width="2" stroke-dasharray="5 3"/>
  <text x="962" y="142" text-anchor="middle" font-size="16" font-weight="800" fill="#1f6b40">CORS permission note:</text>
  <text x="962" y="166" text-anchor="middle" font-size="16" fill="#404040">“These origins may read”</text>

  <!-- Arrows Left <-> Center -->
  <line x1="238" y1="84" x2="364" y2="84" stroke="#b85a2b" stroke-width="3" marker-end="url(#m1o)"/>
  <text x="301" y="73" text-anchor="middle" font-size="16" font-weight="700" fill="#b85a2b">1. fetch()</text>
  <line x1="366" y1="158" x2="240" y2="158" stroke="#b85a2b" stroke-width="3" marker-end="url(#m1o)"/>
  <text x="303" y="146" text-anchor="middle" font-size="16" font-weight="700" fill="#b85a2b">4. hand over?</text>
  <text x="303" y="180" text-anchor="middle" font-size="16" fill="#666">if allowed</text>

  <!-- Arrows Center <-> Right -->
  <line x1="694" y1="84" x2="820" y2="84" stroke="#336791" stroke-width="3" marker-end="url(#m1b)"/>
  <text x="757" y="73" text-anchor="middle" font-size="16" font-weight="700" fill="#336791">2. request</text>
  <text x="757" y="106" text-anchor="middle" font-size="16" fill="#555">+ Origin</text>
  <line x1="822" y1="158" x2="696" y2="158" stroke="#2f7d4f" stroke-width="3" marker-end="url(#m1g)"/>
  <text x="759" y="146" text-anchor="middle" font-size="16" font-weight="700" fill="#1f6b40">3. answer</text>
  <text x="759" y="180" text-anchor="middle" font-size="16" fill="#1f6b40">+ note</text>

  <!-- Direct visitor strip -->
  <rect x="10" y="240" width="380" height="62" rx="10" fill="#f3f0ea" stroke="#8a8a8a" stroke-width="2"/>
  <text x="200" y="268" text-anchor="middle" font-size="18" font-weight="800" fill="#404040">curl · Postman · another server</text>
  <text x="200" y="291" text-anchor="middle" font-size="16" fill="#666">walks straight in — no browser assistant</text>
  <path d="M394,271 L962,271 L962,202" fill="none" stroke="#2f7d4f" stroke-width="3" stroke-dasharray="7 5" marker-end="url(#m1g)"/>
  <text x="678" y="261" text-anchor="middle" font-size="17" font-weight="700" fill="#1f6b40">Bypasses CORS completely — gets the response</text>
</svg>`;

/* SVG 2 — Anatomy of an Origin: scheme + host + port. */
const originSvg = () => `<svg viewBox="0 0 1110 180" width="1110" height="180" font-family="Arial">
  <text x="88" y="24" text-anchor="middle" font-size="17" font-weight="800" fill="#245077">SCHEME</text>
  <text x="296" y="24" text-anchor="middle" font-size="17" font-weight="800" fill="#1f6b40">HOST</text>
  <text x="488" y="24" text-anchor="middle" font-size="17" font-weight="800" fill="#b85a2b">PORT</text>

  <!-- Row 1: Frontend -->
  <rect x="24" y="34" width="128" height="46" rx="8" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <text x="88" y="65" text-anchor="middle" font-size="22" font-weight="800" fill="#245077" font-family="Menlo,monospace">http</text>
  <text x="179" y="65" text-anchor="middle" font-size="22" font-weight="800" fill="#666" font-family="Menlo,monospace">://</text>
  <rect x="206" y="34" width="180" height="46" rx="8" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="296" y="65" text-anchor="middle" font-size="22" font-weight="800" fill="#1f6b40" font-family="Menlo,monospace">localhost</text>
  <text x="404" y="65" text-anchor="middle" font-size="22" font-weight="800" fill="#666" font-family="Menlo,monospace">:</text>
  <rect x="422" y="34" width="132" height="46" rx="8" fill="#fff7ef" stroke="#e08a1e" stroke-width="2.5"/>
  <text x="488" y="65" text-anchor="middle" font-size="22" font-weight="800" fill="#b85a2b" font-family="Menlo,monospace">5173</text>
  <text x="582" y="64" font-size="20" font-weight="700" fill="#404040">React dev server  (Origin A)</text>

  <!-- Row 2: Backend -->
  <rect x="24" y="114" width="128" height="46" rx="8" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <text x="88" y="145" text-anchor="middle" font-size="22" font-weight="800" fill="#245077" font-family="Menlo,monospace">http</text>
  <text x="179" y="145" text-anchor="middle" font-size="22" font-weight="800" fill="#666" font-family="Menlo,monospace">://</text>
  <rect x="206" y="114" width="180" height="46" rx="8" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="296" y="145" text-anchor="middle" font-size="22" font-weight="800" fill="#1f6b40" font-family="Menlo,monospace">localhost</text>
  <text x="404" y="145" text-anchor="middle" font-size="22" font-weight="800" fill="#666" font-family="Menlo,monospace">:</text>
  <rect x="422" y="114" width="132" height="46" rx="8" fill="#fdf0ee" stroke="#c0392b" stroke-width="3"/>
  <text x="488" y="145" text-anchor="middle" font-size="22" font-weight="800" fill="#c0392b" font-family="Menlo,monospace">8080</text>
  <text x="582" y="144" font-size="20" font-weight="700" fill="#c0392b">LabFlow API  (Origin B — different port!)</text>

  <!-- Vertical mismatch indicator -->
  <line x1="488" y1="81" x2="488" y2="112" stroke="#c0392b" stroke-width="2.5"/>
  <circle cx="488" cy="97" r="13" fill="#fdf0ee" stroke="#c0392b" stroke-width="2"/>
  <text x="488" y="103" text-anchor="middle" font-size="17" font-weight="800" fill="#c0392b">≠</text>
</svg>`;

/* SVG 3 — Simple request vs Preflighted request. */
const preflightSvg = () => `<svg viewBox="0 0 1110 345" width="1110" height="345" font-family="Arial">
  <defs>
    <marker id="m3b" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#336791"/></marker>
    <marker id="m3o" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#e08a1e"/></marker>
    <marker id="m3g" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#2f7d4f"/></marker>
  </defs>

  <!-- Left Panel: Simple -->
  <rect x="4" y="4" width="536" height="337" rx="14" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <text x="272" y="38" text-anchor="middle" font-size="22" font-weight="800" fill="#245077">Simple request (1 round trip)</text>
  <rect x="20" y="56" width="116" height="38" rx="8" fill="#fff" stroke="#336791" stroke-width="2"/>
  <text x="78" y="81" text-anchor="middle" font-size="18" font-weight="700" fill="#245077">Browser</text>
  <rect x="394" y="56" width="132" height="38" rx="8" fill="#fff" stroke="#336791" stroke-width="2"/>
  <text x="460" y="81" text-anchor="middle" font-size="18" font-weight="700" fill="#245077">Spring Boot</text>
  <line x1="78" y1="94" x2="78" y2="280" stroke="#9db9d2" stroke-width="2.5" stroke-dasharray="5 4"/>
  <line x1="460" y1="94" x2="460" y2="280" stroke="#9db9d2" stroke-width="2.5" stroke-dasharray="5 4"/>

  <line x1="83" y1="138" x2="454" y2="138" stroke="#336791" stroke-width="3" marker-end="url(#m3b)"/>
  <text x="269" y="125" text-anchor="middle" font-size="17" font-weight="700" fill="#245077" font-family="Menlo,monospace">GET /api/v1/labs</text>
  <text x="269" y="160" text-anchor="middle" font-size="16" fill="#555">Origin: http://localhost:5173</text>

  <rect x="376" y="176" width="154" height="32" rx="6" fill="#fff3c4" stroke="#e08a1e" stroke-width="1.5"/>
  <text x="453" y="198" text-anchor="middle" font-size="16" font-weight="700" fill="#9a4a12">Server runs it!</text>

  <line x1="455" y1="240" x2="84" y2="240" stroke="#2f7d4f" stroke-width="3" marker-end="url(#m3g)"/>
  <text x="269" y="227" text-anchor="middle" font-size="17" font-weight="700" fill="#1f6b40">200 OK + Allow-Origin?</text>
  <text x="269" y="262" text-anchor="middle" font-size="16" fill="#555">Browser shows or hides body</text>

  <text x="272" y="316" text-anchor="middle" font-size="17" font-weight="700" fill="#245077">Sent immediately — no asking first</text>

  <!-- Right Panel: Preflighted -->
  <rect x="564" y="4" width="542" height="337" rx="14" fill="#fff7ef" stroke="#e08a1e" stroke-width="2.5"/>
  <text x="835" y="38" text-anchor="middle" font-size="22" font-weight="800" fill="#b85a2b">Preflighted request (2 round trips)</text>
  <rect x="576" y="56" width="114" height="38" rx="8" fill="#fff" stroke="#e08a1e" stroke-width="2"/>
  <text x="633" y="81" text-anchor="middle" font-size="18" font-weight="700" fill="#b85a2b">Browser</text>
  <rect x="962" y="56" width="132" height="38" rx="8" fill="#fff" stroke="#e08a1e" stroke-width="2"/>
  <text x="1028" y="81" text-anchor="middle" font-size="18" font-weight="700" fill="#b85a2b">Spring Boot</text>
  <line x1="633" y1="94" x2="633" y2="288" stroke="#e3c9ae" stroke-width="2.5" stroke-dasharray="5 4"/>
  <line x1="1028" y1="94" x2="1028" y2="288" stroke="#e3c9ae" stroke-width="2.5" stroke-dasharray="5 4"/>

  <line x1="638" y1="130" x2="1022" y2="130" stroke="#e08a1e" stroke-width="3" stroke-dasharray="7 4" marker-end="url(#m3o)"/>
  <text x="830" y="117" text-anchor="middle" font-size="16" font-weight="800" fill="#b85a2b" font-family="Menlo,monospace">1. OPTIONS /api/v1/bookings</text>
  <text x="830" y="150" text-anchor="middle" font-size="16" fill="#555">Req-Method: POST · Req-Headers: Auth…</text>

  <line x1="1023" y1="186" x2="639" y2="186" stroke="#2f7d4f" stroke-width="3" marker-end="url(#m3g)"/>
  <text x="830" y="173" text-anchor="middle" font-size="16" font-weight="700" fill="#1f6b40">2. 200 + Allow-Origin/Methods/Headers</text>

  <line x1="638" y1="234" x2="1022" y2="234" stroke="#336791" stroke-width="3" marker-end="url(#m3b)"/>
  <text x="830" y="221" text-anchor="middle" font-size="16" font-weight="700" fill="#245077" font-family="Menlo,monospace">3. POST /api/v1/bookings + Bearer</text>

  <line x1="1023" y1="276" x2="639" y2="276" stroke="#336791" stroke-width="3" marker-end="url(#m3b)"/>
  <text x="830" y="263" text-anchor="middle" font-size="16" font-weight="700" fill="#245077">4. 201 Created</text>

  <text x="835" y="318" text-anchor="middle" font-size="17" font-weight="700" fill="#b85a2b">Real POST runs ONLY if preflight passes</text>
</svg>`;

/* SVG 4 — Spring Security Filter Chain: without vs with http.cors(). */
const filterChainSvg = () => `<svg viewBox="0 0 1110 264" width="1110" height="264" font-family="Arial">
  <defs>
    <marker id="m4r" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#c0392b"/></marker>
    <marker id="m4g" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#2f7d4f"/></marker>
    <marker id="m4b" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#336791"/></marker>
  </defs>

  <!-- Row 1: Missing http.cors() -->
  <rect x="4" y="4" width="1102" height="118" rx="12" fill="#fdf0ee" stroke="#e3a59c" stroke-width="2"/>
  <text x="22" y="28" font-size="17" font-weight="800" fill="#a52a1d">✗ WITHOUT http.cors() — Auth runs first</text>

  <rect x="22" y="40" width="235" height="68" rx="9" fill="#fff" stroke="#8a8a8a" stroke-width="2"/>
  <text x="139" y="68" text-anchor="middle" font-size="17" font-weight="800" fill="#404040" font-family="Menlo,monospace">OPTIONS /bookings</text>
  <text x="139" y="93" text-anchor="middle" font-size="16" fill="#666">no Authorization header</text>

  <line x1="259" y1="74" x2="313" y2="74" stroke="#c0392b" stroke-width="3" marker-end="url(#m4r)"/>

  <rect x="319" y="40" width="250" height="68" rx="9" fill="#fff" stroke="#c0392b" stroke-width="2.5"/>
  <text x="444" y="68" text-anchor="middle" font-size="18" font-weight="800" fill="#a52a1d">Auth / JWT Filter</text>
  <text x="444" y="93" text-anchor="middle" font-size="16" fill="#555">“No Bearer token!”</text>

  <line x1="571" y1="74" x2="625" y2="74" stroke="#c0392b" stroke-width="3" marker-end="url(#m4r)"/>

  <rect x="631" y="40" width="215" height="68" rx="9" fill="#c0392b"/>
  <text x="738" y="68" text-anchor="middle" font-size="19" font-weight="800" fill="#fff">401 Unauthorized</text>
  <text x="738" y="93" text-anchor="middle" font-size="16" fill="#fde2e0">preflight blocked</text>

  <rect x="886" y="40" width="202" height="68" rx="9" fill="#fff" stroke="#bfbfbf" stroke-width="2" stroke-dasharray="6 4"/>
  <text x="987" y="68" text-anchor="middle" font-size="18" font-weight="700" fill="#8a8a8a">Controller</text>
  <text x="987" y="93" text-anchor="middle" font-size="16" fill="#9a9a9a">never reached</text>

  <!-- Row 2: With http.cors() -->
  <rect x="4" y="140" width="1102" height="118" rx="12" fill="#f1f9f4" stroke="#9fd0b2" stroke-width="2"/>
  <text x="22" y="164" font-size="17" font-weight="800" fill="#1f6b40">✓ WITH http.cors(Customizer.withDefaults()) — CorsFilter runs first</text>

  <rect x="22" y="176" width="235" height="68" rx="9" fill="#fff" stroke="#336791" stroke-width="2"/>
  <text x="139" y="204" text-anchor="middle" font-size="17" font-weight="800" fill="#245077" font-family="Menlo,monospace">OPTIONS /bookings</text>
  <text x="139" y="229" text-anchor="middle" font-size="16" fill="#555">Origin: localhost:5173</text>

  <line x1="259" y1="210" x2="313" y2="210" stroke="#2f7d4f" stroke-width="3" marker-end="url(#m4g)"/>

  <rect x="319" y="176" width="250" height="68" rx="9" fill="#fff" stroke="#2f7d4f" stroke-width="3"/>
  <text x="444" y="204" text-anchor="middle" font-size="18" font-weight="800" fill="#1f6b40">CorsFilter (FIRST)</text>
  <text x="444" y="229" text-anchor="middle" font-size="16" fill="#555">origin &amp; method allowed ✓</text>

  <line x1="571" y1="210" x2="625" y2="210" stroke="#2f7d4f" stroke-width="3" marker-end="url(#m4g)"/>

  <rect x="631" y="176" width="215" height="68" rx="9" fill="#2f7d4f"/>
  <text x="738" y="204" text-anchor="middle" font-size="19" font-weight="800" fill="#fff">200 + CORS headers</text>
  <text x="738" y="229" text-anchor="middle" font-size="16" fill="#d8f0e2">answered before Auth</text>

  <line x1="848" y1="210" x2="880" y2="210" stroke="#336791" stroke-width="3" marker-end="url(#m4b)"/>

  <rect x="886" y="176" width="202" height="68" rx="9" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <text x="987" y="204" text-anchor="middle" font-size="18" font-weight="800" fill="#245077">Real POST + JWT</text>
  <text x="987" y="229" text-anchor="middle" font-size="16" fill="#555">now enters Auth → 201</text>
</svg>`;

/* SVG 5 — Preflight caching: max-age=0 vs max-age=3600 across 5 POSTs. */
const maxAgeSvg = () => {
  const pill = (x, y, txt, bg, bd, fg) =>
    `<rect x="${x}" y="${y}" width="76" height="36" rx="8" fill="${bg}" stroke="${bd}" stroke-width="2"/>` +
    `<text x="${x + 38}" y="${y + 24}" text-anchor="middle" font-size="16" font-weight="800" fill="${fg}" font-family="Menlo,monospace">${txt}</text>`;
  let topPills = '';
  for (let i = 0; i < 5; i++) {
    const bx = 215 + i * 176;
    topPills += pill(bx, 34, 'OPT', '#fff7ef', '#e08a1e', '#b85a2b');
    topPills += pill(bx + 86, 34, 'POST', '#eef4fa', '#336791', '#245077');
  }
  let botPills = pill(215, 148, 'OPT', '#fff7ef', '#e08a1e', '#b85a2b');
  for (let i = 0; i < 5; i++) {
    botPills += pill(315 + i * 92, 148, 'POST', '#eef4fa', '#336791', '#245077');
  }
  return `<svg viewBox="0 0 1110 232" width="1110" height="232" font-family="Arial">
    <!-- Lane 1: max-age=0 -->
    <rect x="4" y="6" width="1102" height="100" rx="12" fill="#fdf0ee" stroke="#e3a59c" stroke-width="2"/>
    <text x="24" y="48" font-size="20" font-weight="800" fill="#a52a1d">max-age = 0</text>
    <text x="24" y="76" font-size="17" font-weight="700" fill="#666">10 round trips</text>
    ${topPills}
    <text x="650" y="94" text-anchor="middle" font-size="16" font-weight="700" fill="#a52a1d">5 OPTIONS + 5 POST — adds +80 ms to EVERY click on an 80 ms network</text>

    <!-- Lane 2: max-age=3600 -->
    <rect x="4" y="122" width="1102" height="104" rx="12" fill="#f1f9f4" stroke="#9fd0b2" stroke-width="2"/>
    <text x="24" y="164" font-size="20" font-weight="800" fill="#1f6b40">max-age = 3600</text>
    <text x="24" y="192" font-size="17" font-weight="700" fill="#555">6 round trips</text>
    ${botPills}
    <rect x="790" y="144" width="296" height="44" rx="10" fill="#2f7d4f"/>
    <text x="938" y="172" text-anchor="middle" font-size="18" font-weight="800" fill="#fff">4 preflights eliminated!</text>
    <text x="545" y="210" text-anchor="middle" font-size="16" font-weight="700" fill="#1f6b40">1 OPTIONS cached by browser → next 4 POSTs go straight through</text>
  </svg>`;
};

/* SVG 6 — Hacker corner: James Kettle (2016) origin reflection exploit. */
const attackSvg = () => `<svg viewBox="0 0 1110 242" width="1110" height="242" font-family="Arial">
  <defs>
    <marker id="m6r" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#c0392b"/></marker>
    <marker id="m6o" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#e08a1e"/></marker>
  </defs>
  <rect x="8" y="22" width="262" height="198" rx="14" fill="#fdf0ee" stroke="#c0392b" stroke-width="3"/>
  <text x="139" y="58" text-anchor="middle" font-size="21" font-weight="800" fill="#a52a1d">Malicious Page</text>
  <text x="139" y="84" text-anchor="middle" font-size="16" font-weight="700" fill="#c0392b" font-family="Menlo,monospace">https://evil.example</text>
  <text x="139" y="120" text-anchor="middle" font-size="16" fill="#404040">Runs JS in victim’s tab:</text>
  <text x="139" y="146" text-anchor="middle" font-size="16" font-weight="700" fill="#404040" font-family="Menlo,monospace">credentials:'include'</text>
  <rect x="20" y="164" width="238" height="40" rx="8" fill="#c0392b"/>
  <text x="139" y="190" text-anchor="middle" font-size="16" font-weight="800" fill="#fff">Steals API key &amp; coins!</text>

  <rect x="415" y="22" width="265" height="198" rx="14" fill="#fff7ef" stroke="#e08a1e" stroke-width="3"/>
  <text x="547" y="58" text-anchor="middle" font-size="21" font-weight="800" fill="#b85a2b">Victim’s Browser</text>
  <text x="547" y="86" text-anchor="middle" font-size="17" fill="#555">Logged into exchange</text>
  <rect x="440" y="106" width="215" height="46" rx="8" fill="#fff" stroke="#e08a1e" stroke-width="2"/>
  <text x="547" y="135" text-anchor="middle" font-size="17" font-weight="700" fill="#404040">Holds session cookie</text>
  <text x="547" y="180" text-anchor="middle" font-size="16" fill="#a52a1d" font-weight="700">Reflected Origin +</text>
  <text x="547" y="202" text-anchor="middle" font-size="16" fill="#a52a1d" font-weight="700">Credentials: true → OK!</text>

  <rect x="822" y="22" width="280" height="198" rx="14" fill="#eef4fa" stroke="#336791" stroke-width="3"/>
  <text x="962" y="58" text-anchor="middle" font-size="21" font-weight="800" fill="#245077">Bitcoin Exchange</text>
  <text x="962" y="84" text-anchor="middle" font-size="16" fill="#555">Misconfigured CORS</text>
  <rect x="838" y="102" width="248" height="62" rx="8" fill="#fff" stroke="#c0392b" stroke-width="2"/>
  <text x="962" y="128" text-anchor="middle" font-size="16" font-weight="700" fill="#a52a1d">Echoes ANY Origin</text>
  <text x="962" y="152" text-anchor="middle" font-size="16" font-weight="700" fill="#a52a1d">+ Allow-Credentials: true</text>
  <text x="962" y="196" text-anchor="middle" font-size="16" fill="#555">Kettle, AppSec USA 2016</text>

  <!-- Arrows -->
  <line x1="274" y1="80" x2="409" y2="80" stroke="#e08a1e" stroke-width="3" marker-end="url(#m6o)"/>
  <text x="342" y="69" text-anchor="middle" font-size="16" font-weight="700" fill="#b85a2b">1. fetch()</text>
  <line x1="411" y1="168" x2="276" y2="168" stroke="#c0392b" stroke-width="3" marker-end="url(#m6r)"/>
  <text x="343" y="157" text-anchor="middle" font-size="16" font-weight="800" fill="#c0392b">4. private key</text>

  <line x1="684" y1="80" x2="816" y2="80" stroke="#e08a1e" stroke-width="3" marker-end="url(#m6o)"/>
  <text x="750" y="69" text-anchor="middle" font-size="16" font-weight="700" fill="#b85a2b">2. + cookie</text>
  <text x="750" y="102" text-anchor="middle" font-size="16" fill="#555">+ Origin</text>
  <line x1="818" y1="168" x2="686" y2="168" stroke="#c0392b" stroke-width="3" marker-end="url(#m6r)"/>
  <text x="752" y="157" text-anchor="middle" font-size="16" font-weight="800" fill="#c0392b">3. Origin + key</text>
  <text x="752" y="190" text-anchor="middle" font-size="16" fill="#a52a1d">+ Credentials</text>
</svg>`;

/* SVG 7 — Two clean production topologies: Same-origin proxy vs Separate domains. */
const prodTopologiesSvg = () => `<svg viewBox="0 0 1110 306" width="1110" height="306" font-family="Arial">
  <defs>
    <marker id="m7g" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#2f7d4f"/></marker>
    <marker id="m7b" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#336791"/></marker>
  </defs>

  <!-- Setup A: Same origin -->
  <rect x="4" y="4" width="538" height="298" rx="14" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="273" y="38" text-anchor="middle" font-size="22" font-weight="800" fill="#1f6b40">Setup A — Same origin (no CORS!)</text>

  <rect x="22" y="98" width="118" height="72" rx="10" fill="#fff" stroke="#2f7d4f" stroke-width="2"/>
  <text x="81" y="130" text-anchor="middle" font-size="18" font-weight="800" fill="#1f6b40">Browser</text>
  <text x="81" y="154" text-anchor="middle" font-size="16" fill="#555">1 origin</text>

  <line x1="142" y1="134" x2="178" y2="134" stroke="#2f7d4f" stroke-width="3" marker-end="url(#m7g)"/>

  <rect x="184" y="76" width="150" height="116" rx="10" fill="#fff" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="259" y="110" text-anchor="middle" font-size="18" font-weight="800" fill="#1f6b40">Reverse Proxy</text>
  <text x="259" y="136" text-anchor="middle" font-size="16" font-weight="700" fill="#2f7d4f" font-family="Menlo,monospace">labflow.vn</text>
  <text x="259" y="164" text-anchor="middle" font-size="16" fill="#555">same domain</text>

  <line x1="336" y1="106" x2="378" y2="90" stroke="#2f7d4f" stroke-width="2.5" marker-end="url(#m7g)"/>
  <line x1="336" y1="162" x2="378" y2="178" stroke="#2f7d4f" stroke-width="2.5" marker-end="url(#m7g)"/>

  <rect x="384" y="58" width="142" height="62" rx="9" fill="#fff" stroke="#2f7d4f" stroke-width="2"/>
  <text x="455" y="84" text-anchor="middle" font-size="17" font-weight="800" fill="#404040">React build</text>
  <text x="455" y="106" text-anchor="middle" font-size="16" fill="#555" font-family="Menlo,monospace">/</text>

  <rect x="384" y="144" width="142" height="62" rx="9" fill="#fff" stroke="#2f7d4f" stroke-width="2"/>
  <text x="455" y="170" text-anchor="middle" font-size="17" font-weight="800" fill="#404040">Spring Boot</text>
  <text x="455" y="192" text-anchor="middle" font-size="16" fill="#555" font-family="Menlo,monospace">/api/**</text>

  <rect x="22" y="226" width="504" height="58" rx="9" fill="#2f7d4f"/>
  <text x="274" y="252" text-anchor="middle" font-size="17" font-weight="800" fill="#fff">Nothing to misconfigure — zero preflights</text>
  <text x="274" y="274" text-anchor="middle" font-size="16" fill="#d8f0e2">In dev: Vite proxy (12.4) gives the same single origin</text>

  <!-- Setup B: Separate domains -->
  <rect x="564" y="4" width="542" height="298" rx="14" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <text x="835" y="38" text-anchor="middle" font-size="22" font-weight="800" fill="#245077">Setup B — Separate domains</text>

  <rect x="584" y="64" width="215" height="74" rx="10" fill="#fff" stroke="#336791" stroke-width="2"/>
  <text x="691" y="94" text-anchor="middle" font-size="18" font-weight="800" fill="#245077">Frontend SPA</text>
  <text x="691" y="120" text-anchor="middle" font-size="16" font-weight="700" fill="#336791" font-family="Menlo,monospace">app.labflow.vn</text>

  <line x1="801" y1="101" x2="869" y2="101" stroke="#336791" stroke-width="3" marker-end="url(#m7b)"/>
  <text x="835" y="90" text-anchor="middle" font-size="16" font-weight="700" fill="#336791">CORS</text>

  <rect x="875" y="64" width="212" height="74" rx="10" fill="#fff" stroke="#336791" stroke-width="2"/>
  <text x="981" y="94" text-anchor="middle" font-size="18" font-weight="800" fill="#245077">Spring Boot API</text>
  <text x="981" y="120" text-anchor="middle" font-size="16" font-weight="700" fill="#336791" font-family="Menlo,monospace">api.labflow.vn</text>

  <rect x="584" y="158" width="503" height="126" rx="10" fill="#fff" stroke="#336791" stroke-width="2"/>
  <text x="604" y="186" font-size="17" font-weight="800" fill="#245077">LABFLOW_CORS_ORIGINS per environment:</text>
  <text x="604" y="216" font-size="16" fill="#666" font-weight="700" font-family="Menlo,monospace">dev</text>
  <text x="698" y="216" font-size="16" fill="#404040" font-family="Menlo,monospace">http://localhost:5173</text>
  <text x="604" y="242" font-size="16" fill="#666" font-weight="700" font-family="Menlo,monospace">staging</text>
  <text x="698" y="242" font-size="16" fill="#404040" font-family="Menlo,monospace">https://stg.labflow.vn</text>
  <text x="604" y="268" font-size="16" fill="#1f6b40" font-weight="700" font-family="Menlo,monospace">prod</text>
  <text x="698" y="268" font-size="16" fill="#1f6b40" font-weight="700" font-family="Menlo,monospace">https://app.labflow.vn</text>
</svg>`;

/* Thin-stroke icons for icards */
const icShield = iconSvg('<path d="M12 3l7 4v5c0 5-3.5 8-7 9-3.5-1-7-4-7-9V7l7-4z"/><path d="M9 12l2 2 4-4"/>', '#336791');
const icArrows = iconSvg('<path d="M4 8h16m0 0l-4-4m4 4l-4 4"/><path d="M20 16H4m0 0l4-4m-4 4l4 4"/>', '#e08a1e');
const icEye = iconSvg('<path d="M2 12s3.5-6 10-6 10 6 10 6-3.5 6-10 6-10-6-10-6z"/><circle cx="12" cy="12" r="3"/>', '#2f7d4f');
const icBug = iconSvg('<path d="M12 9v4m0 4h.01"/><path d="M10.3 3.9L1.8 18a2 2 0 0 0 1.7 3h17a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0z"/>', '#c0392b');
const icMirror = iconSvg('<rect x="3" y="4" width="7" height="16" rx="1"/><rect x="14" y="4" width="7" height="16" rx="1"/><path d="M10 12h4"/>', '#c0392b', 38);
const icNull = iconSvg('<circle cx="12" cy="12" r="9"/><path d="M5.6 5.6l12.8 12.8"/>', '#b85a2b', 38);
const icSuffix = iconSvg('<path d="M4 7h16M4 12h10M4 17h16"/><path d="M17 10l3 2-3 2"/>', '#336791', 38);

export const slides = lamDeck({ chuong: 'Chapter 12 — An API frontends love', bai: '12.3' }, [
  /* 1. Cover */
  {
    cover: true,
    t: 'CORS configured<br>correctly',
    sub: 'Same-origin policy, preflights, exposed headers &amp; real bugs —<br>tested in Chrome against LabFlow.',
  },

  /* 2. Learning goals */
  {
    t: 'What you will get from this lesson',
    giua: true,
    body: `<p style="margin:0;font-size:22px"><b>“It works in Postman, why does Chrome say CORS?”</b> — four questions answered with live experiments:</p>` +
      icards([
        [icShield, 'What CORS really protects', 'Why “works in Postman, fails in Chrome” happens — and why CORS is <b>never</b> access control.'],
        [icArrows, 'Simple vs preflight & filter order', 'Why JSON or Bearer calls send <code class="i">OPTIONS</code> first — and why forgetting <code class="i">http.cors()</code> returns <b>401</b>.'],
        [icEye, 'Exposed headers & max-age', 'Why <code class="i">Location</code> reads as <code class="i">null</code> in JS, and how <code class="i">max-age</code> cuts extra round trips.'],
        [icBug, 'Wildcard traps & real exploits', 'Why <code class="i">*</code> + credentials crashes (500), and how origin reflection stole Bitcoin keys (Kettle, 2016).'],
      ], 2, { fs: 21 }) +
      two(
        box('Real experiments', 'Every output comes from <b>Google Chrome 150</b> calling <b>LabFlow</b> (Spring Boot 4.1.2, Spring Security&nbsp;7).', 'lam'),
        box('Both sides of the wire', 'A request-logging filter sits <b>before</b> Spring Security, so you see what Chrome blocked and what Spring actually ran.', 'xanh'),
      ),
  },

  /* 3. Everyday metaphor */
  {
    t: 'Everyday picture first: your browser assistant',
    body: assistantSvg() +
      two(
        box('Who CORS protects', '<b>You, the user</b> — stopping a random website from reading your private data using your browser’s saved cookies or logins.', 'xanh'),
        box('What CORS does NOT stop', 'Anyone walking straight into the API with <b>curl, Postman, or another server</b>. There is no browser assistant there.', 'do2'),
      ),
  },

  /* 4. Origin & SOP */
  {
    t: 'Origin = scheme + host + port',
    body: originSvg() +
      bang(['Compare to http://localhost:5173/labs', 'Same origin?', 'Why'], [
        [c('http://localhost:5173/bookings'), '<span class="xanh">Yes</span>', 'Same scheme, host and port (path does not matter)'],
        [c('http://localhost:8080/api/v1/labs'), '<span class="do">No (cross-origin)</span>', 'Different <b>port</b> (5173 vs 8080)'],
        [c('https://localhost:5173/labs'), '<span class="do">No (cross-origin)</span>', 'Different <b>scheme</b> (http vs https)'],
        [c('http://127.0.0.1:5173/labs'), '<span class="do">No (cross-origin)</span>', 'Different <b>host</b> string (localhost vs 127.0.0.1)'],
      ], { co: 19, crit: true }) +
      box('Same-origin policy', 'JavaScript on Origin A may <b>send</b> requests to Origin B, but may not <b>read</b> responses unless Origin B replies with <code class="i">Access-Control-Allow-Origin</code> naming Origin A.', 'lam'),
  },

  /* 5. Experiment 1: disallowed origin */
  {
    t: 'Experiment 1: an origin not on the list',
    body: `<p style="margin:0;font-size:21px">LabFlow allows only <code class="i">LABFLOW_CORS_ORIGINS=https://labflow.vn</code>; test page opens from <code class="i">http://localhost:5173</code>:</p>` +
      term(`# Chrome console (http://localhost:5173)
[console.error] Access to fetch at 'http://localhost:8080/api/v1/labs?size=1' from origin
  'http://localhost:5173' has been blocked by CORS policy: No 'Access-Control-Allow-Origin' …
[console.error] Failed to load resource: net::ERR_FAILED
# Server log (filter before Security)
GET /api/v1/labs?size=1 origin=http://localhost:5173 -> 403
$ curl -s -i -H 'Origin: http://localhost:5173' localhost:8080/api/v1/labs?size=1 | grep …
HTTP/1.1 403
Vary: Origin
Invalid CORS request
$ curl -s 'localhost:8080/api/v1/labs?size=1' | head -c 60   # no Origin header
{"items":[{"id":3,"code":"AI-03","name":"Lab AI","capacity":`, { sm: true, hl: [6, 8, 10, 12], title: 'Chrome 150 + LabFlow log + curl' }) +
      two(
        box('Spring CorsFilter', 'Seeing a disallowed <code class="i">Origin</code>, Spring answers <b>403 Invalid CORS request</b> without calling the controller.', 'lam'),
        box('CORS is NOT access control', '<code class="i">curl</code> sends no <code class="i">Origin</code> and gets the data. Private endpoints need auth &amp; authz (Chapters 9–10).', 'do2'),
      ),
  },

  /* 6. Simple vs preflight */
  {
    t: 'Simple requests vs preflighted requests',
    body: preflightSvg() +
      box('What triggers a preflight?', 'A <code class="i">POST</code> with <code class="i">Content-Type: application/json</code>, custom headers (<code class="i">Authorization</code>, <code class="i">Idempotency-Key</code>), or methods beyond <code class="i">GET/HEAD/POST</code>. <b>Every LabFlow frontend call except listing labs is preflighted.</b>', 'lam'),
  },

  /* 7. Forgetting http.cors() */
  {
    t: 'Classic bug: forgetting http.cors() in Security',
    body: `<p style="margin:0;font-size:21px"><code class="i">CorsConfigurationSource</code> bean exists, but <code class="i">SecurityFilterChain</code> never calls <code class="i">http.cors(…)</code>:</p>` +
      term(`# Chrome console on login
Access to fetch at 'http://localhost:8080/api/v1/auth/login' … blocked by CORS policy:
  Response to preflight request doesn't pass access control check: No 'Access-Control-Allow-Origin'…
# LabFlow server log
GET     /api/v1/labs?size=1  origin=http://localhost:5173 -> 200
OPTIONS /api/v1/auth/login   origin=http://localhost:5173 -> 200
$ curl -s -i -X OPTIONS -H 'Origin: http://localhost:5173' \\
  -H 'Access-Control-Request-Method: POST' localhost:8080/api/v1/bookings | head -3
HTTP/1.1 401
WWW-Authenticate: Bearer resource_metadata="http://localhost:8080/.well-known/oauth-protected-resource"`, { sm: true, hl: [5, 6, 9], title: 'Chrome + LabFlow log + curl preflight' }) +
      cards([
        ['GET /labs → 200', 'The simple GET <b>actually ran</b>; Chrome only hid the result. A cross-site form POST would run too.'],
        ['OPTIONS /login → 200', 'Reached Spring MVC, which returned 200 with <b>no CORS headers</b> → Chrome blocked it.'],
        ['OPTIONS /bookings → 401', 'Browsers <b>never send Authorization</b> on a preflight, so Spring Security answered 401!'],
      ], 3),
  },

  /* 8. Filter chain ordering */
  {
    t: 'Filter order: why http.cors() must run first',
    body: filterChainSvg() +
      two(
        java(`@Bean
SecurityFilterChain chain(HttpSecurity http) throws Exception {
    http.cors(Customizer.withDefaults())
        .csrf(c -> c.disable()) // Bearer token, no cookie
    // ... auth rules from Chapter 9`, { sm: true, hl: [3] }),
        box('What http.cors() does', 'Places Spring’s <code class="i">CorsFilter</code> <b>ahead of authentication filters</b> in the Security chain (Ch 9.1), so preflights are answered before JWT checks run.', 'xanh'),
        'r64',
      ),
  },

  /* 9. The correct Spring Boot configuration */
  {
    t: 'The right Spring Boot CORS configuration',
    body: java(`@Bean
CorsConfigurationSource corsConfigurationSource(
        @Value("\${labflow.cors.origins}") List<String> origins) {
    CorsConfiguration c = new CorsConfiguration();
    c.setAllowedOrigins(origins);                    // exact frontend origins, never "*"
    c.setAllowedMethods(List.of("GET", "POST", "PATCH", "DELETE"));
    c.setAllowedHeaders(List.of("Authorization", "Content-Type", "Idempotency-Key"));
    c.setExposedHeaders(List.of("Location", "Idempotent-Replayed"));
    c.setMaxAge(3600L);
    UrlBasedCorsConfigurationSource s = new UrlBasedCorsConfigurationSource();
    s.registerCorsConfiguration("/api/**", c);
    return s;
}`, { sm: true, hl: [5, 8, 9] }) +
      cards([
        ['Exact origins', 'Injected from <code class="i">LABFLOW_CORS_ORIGINS</code> — different for dev, staging, and prod.'],
        ['Explicit methods & headers', 'Only what the frontend needs — unlisted methods or headers get <code class="i">403</code>.'],
        ['Exposed headers & max-age', 'Lets JS read <code class="i">Location</code> and <code class="i">Idempotent-Replayed</code>; caches preflights 1h.'],
      ], 3),
  },

  /* 10. Headers JS cannot see */
  {
    t: 'Headers JavaScript cannot see (Expose-Headers)',
    body: `<p style="margin:0;font-size:21px">Two <code class="i">POST /api/v1/bookings</code> calls with the same <code class="i">Idempotency-Key</code> (<b>201</b>, then <b>200</b> replay):</p>` +
      vsd(
        term(`# Chrome JS: r.headers.get(...)
run 1: 201 id=21
  Location=null
  Idempotent-Replayed=null
run 2: 200 id=21
  Location=null
  Idempotent-Replayed=null
JS sees: cache-control, content-type,
  expires, pragma`, { sm: true, hl: [3, 4, 6, 7], title: 'without setExposedHeaders' }),
        term(`# Chrome JS: r.headers.get(...)
run 1: 201 id=22
  Location=/api/v1/bookings/22
  Idempotent-Replayed=null
run 2: 200 id=22
  Location=null
  Idempotent-Replayed=true
JS sees: …, location (run 1)
  and idempotent-replayed (run 2)`, { sm: true, hl: [3, 7], title: 'with setExposedHeaders' }),
        '✗ Without setExposedHeaders',
        '✓ With setExposedHeaders',
      ) +
      box('7 CORS-safelisted response headers', 'Cross-origin JS only sees <code class="i">Cache-Control</code>, <code class="i">Content-Language</code>, <code class="i">Content-Length</code>, <code class="i">Content-Type</code>, <code class="i">Expires</code>, <code class="i">Last-Modified</code>, <code class="i">Pragma</code>. Node.js smoke tests (18.4) never catch this — CORS only exists in browsers.', 'lam'),
  },

  /* 11. Preflight cost & max-age */
  {
    t: 'Preflight cost and Access-Control-Max-Age',
    body: maxAgeSvg() +
      term(`# Chrome runs 5 consecutive POST /api/v1/bookings -> 201 201 201 201 201
max-age=3600  ->  OPTIONS /api/v1/bookings = 1  ·  POST /api/v1/bookings = 5
max-age=0     ->  OPTIONS /api/v1/bookings = 5  ·  POST /api/v1/bookings = 5`, { sm: true, hl: [2, 3], title: 'LabFlow server request count (nam.html)' }) +
      box('Browser cap', 'Each preflight is a full round trip before the real request. Setting <code class="i">3600</code> (1 hour) removes repeated preflights. <b>Chrome caps max-age at 2 hours</b> — larger numbers do not help.', 'lam'),
  },

  /* 12. Internet trap #1 */
  {
    t: 'Internet trap #1: allowedOrigins("*") + credentials',
    body: java(`c.setAllowedOrigins(List.of("*"));
c.setAllowCredentials(true);   // forbidden by the CORS specification`, { sm: true, hl: [1, 2] }) +
      term(`# Chrome console
Access to fetch at 'http://localhost:8080/api/v1/labs?size=1' … blocked by CORS policy:
  No 'Access-Control-Allow-Origin' header is present on the requested resource.
# LabFlow server log
GET /api/v1/labs?size=1 origin=http://localhost:5173 -> 500
ERROR Servlet.service() for servlet [dispatcherServlet] threw exception
java.lang.IllegalArgumentException: When allowCredentials is true, allowedOrigins cannot
  contain the special value "*" since that cannot be set on the "Access-Control-Allow-Origin"
  response header. To allow credentials …, list them explicitly or use "allowedOriginPatterns".`, { sm: true, hl: [5, 7], title: 'Chrome + Spring Boot 500 error' }) +
      two(
        box('Crashes on the first request', 'Spring Boot <b>starts fine</b> — then throws <b>500</b> on every cross-origin request.', 'do2'),
        box('Hidden behind a CORS message', 'The 500 error has no CORS headers, so Chrome blames CORS instead of showing 500.', ''),
      ),
  },

  /* 13. Internet trap #2 */
  {
    t: 'Internet trap #2: allowedOriginPatterns("*") reflects all',
    body: `<p style="margin:0;font-size:21px">The forum’s “fix” — <code class="i">setAllowedOriginPatterns(List.of("*"))</code> + <code class="i">allowCredentials(true)</code>:</p>` +
      term(`$ curl -s -D - -o /dev/null -H 'Origin: http://localhost:5173' localhost:8080/api/v1/labs | grep …
Access-Control-Allow-Origin: http://localhost:5173
Access-Control-Allow-Credentials: true
$ curl -s -D - -o /dev/null -H 'Origin: http://localhost:5174' localhost:8080/api/v1/labs | grep …
Access-Control-Allow-Origin: http://localhost:5174
Access-Control-Allow-Credentials: true
$ curl -s -D - -o /dev/null -H 'Origin: https://ke-xau.example' localhost:8080/api/v1/labs | grep …
Access-Control-Allow-Origin: https://ke-xau.example
Access-Control-Expose-Headers: Location, Idempotent-Replayed
Access-Control-Allow-Credentials: true`, { sm: true, hl: [2, 5, 8, 10], title: 'curl — Spring echoes ANY Origin back' }) +
      box('Origin reflection = trusting the entire internet', 'Spring copies whatever <code class="i">Origin</code> arrives into the response. LabFlow’s <code class="i">Authorization</code> Bearer header limits damage today — but the day someone adds a <b>session or login cookie</b>, any website the user visits can read their private data.', 'do2'),
  },

  /* 14. Hacker corner */
  {
    t: 'Hacker corner: CORS for Bitcoins & bounties (2016)',
    body: attackSvg() +
      icards([
        [icMirror, 'Origin reflection', 'Echoing any <code class="i">Origin</code> + <code class="i" style="white-space:nowrap">Allow-Credentials</code> let an attacker read a logged-in user’s Bitcoin exchange API key.'],
        [icNull, 'Trusting Origin: null', 'Sandboxed <code class="i">&lt;iframe&gt;</code> and local files send <code class="i">Origin: null</code>. Never whitelist <code class="i">null</code>.'],
        [icSuffix, 'Weak suffix checks', 'Checking “ends with <code class="i">example.com</code>” accepts <code class="i">evilexample.com</code>. Always use an exact origin list.'],
      ], 3, { fs: 18 }),
  },

  /* 15. Compared with Node.js */
  {
    t: 'Compared with Node.js (Express): same trap, same fix',
    body: vsd(
      js(`// Seen in many tutorials — same hole!
app.use(cors({
  origin: true,       // reflects ANY Origin
  credentials: true   // like patterns("*")
}));`, { sm: true, hl: [3, 4] }),
      js(`// Mount BEFORE auth middleware
app.use(cors({
  origin: ['https://labflow.vn'],
  exposedHeaders: [
    'Location', 'Idempotent-Replayed'],
}));`, { sm: true, hl: [3] }),
      '✗ Reflection trap in Express',
      '✓ Exact list, before auth',
    ) +
      bang(['Concern', 'Spring Boot', 'Express (cors middleware)'], [
        ['Exact allow-list', c('setAllowedOrigins(origins)'), c("origin: ['https://labflow.vn']")],
        ['Reflection trap', c('allowedOriginPatterns("*")') + ' + cred', c('origin: true') + ' + ' + c('credentials: true')],
        ['Order vs auth', c('http.cors()') + ' puts CorsFilter first', 'Mount ' + c('cors()') + ' before auth middleware'],
        ['Exposed headers', c('setExposedHeaders(...)'), c('exposedHeaders: [...]')],
      ], { co: 19, crit: true }),
  },

  /* 16. At work */
  {
    t: 'At work: two clean production setups',
    body: prodTopologiesSvg() +
      box('Code-review checklist', 'Keep CORS in <b>one bean</b> · reject any <code class="i">*</code> next to credentials · only enable credentials when using cookies · write an automated test proving a foreign origin gets <b>no</b> <code class="i">Access-Control-Allow-Origin</code> (Chapter 12 lab grader item 7).', 'xanh'),
  },

  /* 17. Interview questions */
  {
    t: 'What interviewers ask about CORS',
    body: bang(['Interview question', 'Sharp, accurate answer'], [
      ['“What is CORS and what does it protect?”', 'A browser mechanism relaxing the same-origin policy for server-named origins. Protects <b>users</b> from other sites reading responses with their credentials — <b>not</b> servers from direct requests.'],
      ['“Why does my POST trigger OPTIONS?”', 'JSON body or <code class="i">Authorization</code> makes it non-simple, so the browser sends a <b>preflight</b> first. The server must answer it <b>before authentication</b>.'],
      ['“Why not <code class="i">*</code>?”', 'Forbidden with credentials (Spring throws <code class="i">IllegalArgumentException</code>); replacing it with reflection trusts every site. Without credentials, <code class="i">*</code> fits only truly public data.'],
      ['“Frontend can’t read <code class="i">Location</code>. Why?”', 'Cross-origin JS only sees the 7 safelisted headers. Add <code class="i">Location</code> to <code class="i" style="white-space:nowrap">Access-Control-Expose-Headers</code>.'],
    ], { co: 19, crit: true }) +
      box('Bonus point', 'Mention that <code class="i">curl</code> and Postman ignore CORS — showing you know <i>where</i> the rule is enforced.', 'lam'),
  },

  /* 18. Practice */
  {
    t: 'Practice: predict Chrome & Spring',
    body: steps([
      'With the right LabFlow config, send a <code class="i">curl</code> preflight with <code class="i">Access-Control-Request-Headers: x-debug</code>. What status &amp; headers come back, and would Chrome send the real request?',
      'Allowed methods are <code class="i">GET, POST, PATCH, DELETE</code>. From the page, call <code class="i">fetch(API + \'/api/v1/bookings/1\', { method: \'PUT\' })</code>. What do the server log and Chrome print?',
      'Allow <code class="i">https://*.labflow.vn</code> via <code class="i">allowedOriginPatterns</code>. Which pass: <code class="i">https://app.labflow.vn</code>, <code class="i">https://labflow.vn</code>, <code class="i">https://evil-labflow.vn</code>, <code class="i">http://app.labflow.vn</code>?',
    ]) +
      box('Answers',
        '<b>1)</b> Spring rejects the unlisted header with <code class="i">403 Invalid CORS request</code> and no <code class="i">Access-Control-Allow-*</code> headers. Chrome reports a failed preflight and never sends the real request.<br>' +
        '<b>2)</b> Only the preflight reaches the server (<code class="i">403 Invalid CORS request</code>). Chrome prints a failed preflight error and <code class="i">TypeError: Failed to fetch</code>; the <code class="i">PUT</code> is never sent.<br>' +
        '<b>3)</b> <b>Only <code class="i">https://app.labflow.vn</code></b> — requires <code class="i">https</code>, at least one subdomain label, and the exact <code class="i">.labflow.vn</code> suffix. Add <code class="i">https://labflow.vn</code> separately if needed.',
        'xanh'),
  },

  /* 19. Check yourself */
  {
    t: 'Check yourself',
    giua: true,
    body: steps([
      'Why does <code class="i">curl</code> return JSON when Chrome from <code class="i">localhost:5173</code> hits <b>403</b>?',
      '<code class="i">CorsConfigurationSource</code> exists, yet preflight to <code class="i">/bookings</code> gives <b>401</b>. Why?',
      'Why is <code class="i">allowedOriginPatterns("*")</code> + credentials worse than <code class="i">allowedOrigins("*")</code>?',
    ]) +
      cards([
        ['Answer 1 · Direct call', '<code class="i">curl</code> sends no <code class="i">Origin</code> header, so CORS never runs. Only browsers enforce CORS — private APIs still need auth &amp; authz.'],
        ['Answer 2 · Filter order', 'Missing <code class="i">http.cors()</code> lets auth run first. Browsers omit <code class="i">Authorization</code> on preflight <code class="i">OPTIONS</code>, so Security returns <b>401</b>.'],
        ['Answer 3 · Loud vs silent', '<code class="i">allowedOrigins("*")</code> fails loudly (<b>500</b>). <code class="i">patterns("*")</code> silently reflects every origin with credentials — trusting the whole web.'],
      ], 3) +
      box('Key terms',
        '<div style="display:flex;flex-wrap:wrap;gap:8px;margin-top:4px">' +
        kw('Origin', 'scheme + host + port') +
        kw('SOP', 'read-response rule') +
        kw('Simple request', 'no OPTIONS') +
        kw('Preflight', 'OPTIONS check') +
        kw('Expose-Headers', 'JS-readable') +
        kw('Max-Age', 'preflight cache') +
        kw('Origin reflection', 'echoes any Origin') +
        '</div>',
        'lam'),
  },

  /* 20. Summary */
  {
    t: 'Summary',
    to: true,
    giua: true,
    body: `<ul>
<li><b>CORS protects browser users</b> — <code class="i">curl</code> ignores it; Spring returns <b>403</b></li>
<li>No <code class="i">http.cors()</code>: simple GET runs (200); protected preflight ⇒ <b>401</b></li>
<li>No <code class="i">exposedHeaders</code>: <code class="i">Location</code> &amp; <code class="i">Idempotent-Replayed</code> ⇒ <code class="i">null</code></li>
<li><code class="i">max-age</code> 3,600 s: <b>1 preflight</b> per 5 POSTs (<code class="i">0</code> ⇒ 5 preflights)</li>
<li><code class="i">*</code> + cred ⇒ <b>500</b>; <code class="i">patterns("*")</code> + cred ⇒ <b>reflects all</b> (Kettle, 2016)</li>
</ul>` +
      box('Next — Lesson 12.4', 'Connect React cleanly with the <b>Vite dev proxy</b> (one origin in dev) · Docs: Spring Security CORS · MDN · PortSwigger (2016).', 'lam'),
  },
]);
