/**
 * sb-18-4 — Spring Boot · Chapter 18 · Lesson 18.4 "Frontend, final checklist and the Node.js comparison".
 * Source: ngu-canh/bai-web.html (LabFlow capstone: springdoc OpenAPI 3.1, openapi-typescript 7.13.0,
 * openapi-fetch 0.13.8, Vite 7.3.8 + React 19.3.1, CORS, live smoke.ts, BA 2018 Magecart, Node.js comparison).
 */
import {
  lamDeck, java, json, ts, term, bang, two, cot, box, steps, icards, iconSvg, flow, vsd, c,
} from './_sb-chung.mjs';

export const deck = {
  key: 'sb-18-4',
  code: 'SB 18.4',
  title: 'Frontend, final checklist & Node.js comparison',
  sub: 'OpenAPI → TypeScript client · CORS · live smoke test · capstone checklist · Spring Boot vs Node.js',
};

/* SVG 1 (Slide 3): Kitchen recipe book -> printed menu -> waiter & frontend. */
const menuMetaphor = () => `<svg viewBox="0 0 1110 295" width="1110" height="295" font-family="Arial">
  <defs>
    <marker id="mArr" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto">
      <path d="M0,0 L10,5 L0,10 z" fill="#b85a2b"/>
    </marker>
  </defs>
  <rect x="10" y="16" width="295" height="196" rx="14" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="3"/>
  <text x="157" y="54" text-anchor="middle" font-size="22" font-weight="800" fill="#1f6b40">Kitchen Recipe Book</text>
  <text x="157" y="84" text-anchor="middle" font-size="18" font-weight="700" fill="#404040">= Spring Boot code</text>
  <rect x="34" y="102" width="247" height="90" rx="8" fill="#fff" stroke="#2f7d4f" stroke-width="1.5"/>
  <text x="157" y="132" text-anchor="middle" font-size="17" fill="#333">Controllers &amp; records</text>
  <text x="157" y="158" text-anchor="middle" font-size="16" fill="#555" font-family="Menlo,monospace">@NotBlank · @Size</text>
  <text x="157" y="182" text-anchor="middle" font-size="16" fill="#1f6b40" font-weight="700">single source of truth</text>

  <line x1="308" y1="114" x2="386" y2="114" stroke="#b85a2b" stroke-width="3.5" marker-end="url(#mArr)"/>
  <text x="347" y="96" text-anchor="middle" font-size="16" font-weight="700" fill="#b85a2b">generate</text>
  <text x="347" y="138" text-anchor="middle" font-size="16" fill="#666">nightly</text>

  <rect x="394" y="16" width="322" height="196" rx="14" fill="#fff7ef" stroke="#e08a1e" stroke-width="3.5"/>
  <text x="555" y="54" text-anchor="middle" font-size="22" font-weight="800" fill="#b85a2b">Printed Menu</text>
  <text x="555" y="84" text-anchor="middle" font-size="18" font-weight="700" fill="#404040">= OpenAPI 3.1 + api-types.ts</text>
  <rect x="418" y="102" width="274" height="90" rx="8" fill="#fff" stroke="#e08a1e" stroke-width="1.5"/>
  <text x="555" y="132" text-anchor="middle" font-size="17" fill="#333">12 paths &amp; exact schemas</text>
  <text x="555" y="158" text-anchor="middle" font-size="16" fill="#555">required fields · headers</text>
  <text x="555" y="182" text-anchor="middle" font-size="16" fill="#b85a2b" font-weight="700">Bearer JWT auth scheme</text>

  <line x1="719" y1="114" x2="797" y2="114" stroke="#b85a2b" stroke-width="3.5" marker-end="url(#mArr)"/>
  <text x="758" y="96" text-anchor="middle" font-size="16" font-weight="700" fill="#b85a2b">typed</text>
  <text x="758" y="138" text-anchor="middle" font-size="16" fill="#666">client</text>

  <rect x="805" y="16" width="295" height="196" rx="14" fill="#eef4fa" stroke="#336791" stroke-width="3"/>
  <text x="952" y="54" text-anchor="middle" font-size="22" font-weight="800" fill="#245077">Waiter &amp; Frontend</text>
  <text x="952" y="84" text-anchor="middle" font-size="18" font-weight="700" fill="#404040">= React + TypeScript</text>
  <rect x="829" y="102" width="247" height="90" rx="8" fill="#fff" stroke="#336791" stroke-width="1.5"/>
  <text x="952" y="132" text-anchor="middle" font-size="17" fill="#333">Calls API without guessing</text>
  <text x="952" y="158" text-anchor="middle" font-size="16" fill="#555">autocomplete &amp; checks</text>
  <text x="952" y="182" text-anchor="middle" font-size="16" fill="#245077" font-weight="700">compile-time safety</text>

  <rect x="10" y="232" width="1090" height="54" rx="10" fill="#fdf0ee" stroke="#c0392b" stroke-width="2"/>
  <text x="555" y="265" text-anchor="middle" font-size="18" font-weight="700" fill="#a52a1d">Stale menu: kitchen changes a dish without reprinting ⇒ waiter promises a deleted dish (contract drift)</text>
</svg>`;

/* SVG 3 (Slide 6): Without vs With generated OpenAPI types + CI diff. */
const driftVsCi = () => `<svg viewBox="0 0 1110 210" width="1110" height="210" font-family="Arial">
  <defs>
    <marker id="mRed" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto">
      <path d="M0,0 L10,5 L0,10 z" fill="#c0392b"/>
    </marker>
    <marker id="mGrn" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto">
      <path d="M0,0 L10,5 L0,10 z" fill="#2f7d4f"/>
    </marker>
  </defs>
  <rect x="6" y="8" width="1098" height="90" rx="12" fill="#fdf0ee" stroke="#e3a59c" stroke-width="2"/>
  <text x="26" y="34" font-size="17" font-weight="800" fill="#b0281a">✗ HAND-WRITTEN TYPES</text>
  <rect x="26" y="44" width="275" height="44" rx="8" fill="#fff" stroke="#c0392b" stroke-width="2"/>
  <text x="163" y="72" text-anchor="middle" font-size="17" font-weight="700" fill="#333">Rename field in Java record</text>
  <line x1="304" y1="66" x2="364" y2="66" stroke="#c0392b" stroke-width="3" marker-end="url(#mRed)"/>
  <rect x="372" y="44" width="305" height="44" rx="8" fill="#fff" stroke="#c0392b" stroke-width="2"/>
  <text x="524" y="72" text-anchor="middle" font-size="17" font-weight="700" fill="#333">Frontend builds green (stale TS)</text>
  <line x1="680" y1="66" x2="740" y2="66" stroke="#c0392b" stroke-width="3" marker-end="url(#mRed)"/>
  <rect x="748" y="44" width="336" height="44" rx="8" fill="#c0392b"/>
  <text x="916" y="72" text-anchor="middle" font-size="17" font-weight="800" fill="#fff">Blank cell in production (drift!)</text>

  <rect x="6" y="112" width="1098" height="90" rx="12" fill="#f1f9f4" stroke="#9fd0b2" stroke-width="2"/>
  <text x="26" y="138" font-size="17" font-weight="800" fill="#1f6b40">✓ GENERATED TYPES + CI DIFF</text>
  <rect x="26" y="148" width="275" height="44" rx="8" fill="#fff" stroke="#2f7d4f" stroke-width="2"/>
  <text x="163" y="176" text-anchor="middle" font-size="17" font-weight="700" fill="#333">Rename field in Java record</text>
  <line x1="304" y1="170" x2="364" y2="170" stroke="#2f7d4f" stroke-width="3" marker-end="url(#mGrn)"/>
  <rect x="372" y="148" width="305" height="44" rx="8" fill="#fff" stroke="#2f7d4f" stroke-width="2"/>
  <text x="524" y="176" text-anchor="middle" font-size="17" font-weight="700" fill="#333">CI: gen:api + git diff check</text>
  <line x1="680" y1="170" x2="740" y2="170" stroke="#2f7d4f" stroke-width="3" marker-end="url(#mGrn)"/>
  <rect x="748" y="148" width="336" height="44" rx="8" fill="#2f7d4f"/>
  <text x="916" y="176" text-anchor="middle" font-size="17" font-weight="800" fill="#fff">Red tsc error before merge</text>
</svg>`;

/* SVG 4 (Slide 9): Two-layer double-click defense (UI + Server Idempotency-Key). */
const doubleClickSvg = () => `<svg viewBox="0 0 1110 175" width="1110" height="175" font-family="Arial">
  <defs>
    <marker id="mDc" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto">
      <path d="M0,0 L10,5 L0,10 z" fill="#b85a2b"/>
    </marker>
  </defs>
  <rect x="8" y="20" width="210" height="135" rx="12" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <text x="113" y="54" text-anchor="middle" font-size="19" font-weight="800" fill="#245077">User Intent</text>
  <text x="113" y="84" text-anchor="middle" font-size="17" fill="#333">Double-clicks “Book”</text>
  <text x="113" y="112" text-anchor="middle" font-size="16" font-family="Menlo,monospace" fill="#245077">khoa = UUID #1</text>
  <text x="113" y="138" text-anchor="middle" font-size="16" fill="#555">created once</text>

  <line x1="221" y1="88" x2="262" y2="88" stroke="#b85a2b" stroke-width="3" marker-end="url(#mDc)"/>

  <rect x="270" y="20" width="246" height="135" rx="12" fill="#fff7ef" stroke="#e08a1e" stroke-width="2.5"/>
  <text x="393" y="54" text-anchor="middle" font-size="19" font-weight="800" fill="#b85a2b">Layer 1 · UI Guard</text>
  <text x="393" y="84" text-anchor="middle" font-size="16" font-family="Menlo,monospace" fill="#333">setDangGui(true)</text>
  <text x="393" y="112" text-anchor="middle" font-size="17" fill="#404040">Disables button while</text>
  <text x="393" y="136" text-anchor="middle" font-size="17" fill="#404040">request is in flight</text>

  <line x1="519" y1="88" x2="560" y2="88" stroke="#b85a2b" stroke-width="3" marker-end="url(#mDc)"/>

  <rect x="568" y="20" width="276" height="135" rx="12" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <text x="706" y="54" text-anchor="middle" font-size="19" font-weight="800" fill="#245077">Layer 2 · Server Guard</text>
  <text x="706" y="84" text-anchor="middle" font-size="16" font-family="Menlo,monospace" fill="#333">Idempotency-Key: #1</text>
  <text x="706" y="112" text-anchor="middle" font-size="17" fill="#404040">Retry / 2nd request gets</text>
  <text x="706" y="136" text-anchor="middle" font-size="17" font-weight="700" fill="#1f6b40">same #1 (lapLai=true)</text>

  <line x1="847" y1="88" x2="888" y2="88" stroke="#b85a2b" stroke-width="3" marker-end="url(#mDc)"/>

  <rect x="896" y="20" width="206" height="135" rx="12" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="999" y="54" text-anchor="middle" font-size="19" font-weight="800" fill="#1f6b40">On Success</text>
  <text x="999" y="84" text-anchor="middle" font-size="16" font-family="Menlo,monospace" fill="#333">randomUUID()</text>
  <text x="999" y="112" text-anchor="middle" font-size="17" fill="#404040">Rotate to UUID #2</text>
  <text x="999" y="136" text-anchor="middle" font-size="16" fill="#555">for next booking</text>
</svg>`;

/* SVG 5 (Slide 10): CORS Preflight OPTIONS allow :5173 vs block evil.example. */
const corsSvg = () => `<svg viewBox="0 0 1110 185" width="1110" height="185" font-family="Arial">
  <defs>
    <marker id="mCG" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto">
      <path d="M0,0 L10,5 L0,10 z" fill="#2f7d4f"/>
    </marker>
    <marker id="mCR" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto">
      <path d="M0,0 L10,5 L0,10 z" fill="#c0392b"/>
    </marker>
  </defs>
  <rect x="8" y="10" width="290" height="72" rx="10" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="153" y="40" text-anchor="middle" font-size="18" font-weight="800" fill="#1f6b40">http://localhost:5173</text>
  <text x="153" y="66" text-anchor="middle" font-size="16" fill="#404040">LabFlow React (Vite dev)</text>

  <rect x="8" y="102" width="290" height="72" rx="10" fill="#fdf0ee" stroke="#c0392b" stroke-width="2.5"/>
  <text x="153" y="132" text-anchor="middle" font-size="18" font-weight="800" fill="#a52a1d">https://evil.example</text>
  <text x="153" y="158" text-anchor="middle" font-size="16" fill="#404040">Unlisted third-party origin</text>

  <line x1="302" y1="46" x2="412" y2="76" stroke="#2f7d4f" stroke-width="3" marker-end="url(#mCG)"/>
  <text x="355" y="44" text-anchor="middle" font-size="16" font-weight="700" fill="#1f6b40">OPTIONS</text>
  <line x1="302" y1="138" x2="412" y2="112" stroke="#c0392b" stroke-width="3" marker-end="url(#mCR)"/>
  <text x="355" y="152" text-anchor="middle" font-size="16" font-weight="700" fill="#a52a1d">OPTIONS</text>

  <rect x="420" y="34" width="268" height="118" rx="14" fill="#eef4fa" stroke="#336791" stroke-width="3"/>
  <text x="554" y="72" text-anchor="middle" font-size="20" font-weight="800" fill="#245077">Spring Boot :8080</text>
  <text x="554" y="100" text-anchor="middle" font-size="16" font-family="Menlo,monospace" fill="#333">CorsConfig (/api/**)</text>
  <text x="554" y="128" text-anchor="middle" font-size="16" fill="#555">checks origin allowlist</text>

  <line x1="692" y1="76" x2="778" y2="46" stroke="#2f7d4f" stroke-width="3" marker-end="url(#mCG)"/>
  <line x1="692" y1="112" x2="778" y2="138" stroke="#c0392b" stroke-width="3" marker-end="url(#mCR)"/>

  <rect x="786" y="10" width="316" height="72" rx="10" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="944" y="40" text-anchor="middle" font-size="18" font-weight="800" fill="#1f6b40">200 OK · Allow-Origin</text>
  <text x="944" y="66" text-anchor="middle" font-size="16" fill="#404040">POST + Bearer + Key proceed</text>

  <rect x="786" y="102" width="316" height="72" rx="10" fill="#fdf0ee" stroke="#c0392b" stroke-width="2.5"/>
  <text x="944" y="132" text-anchor="middle" font-size="18" font-weight="800" fill="#a52a1d">403 Invalid CORS request</text>
  <text x="944" y="158" text-anchor="middle" font-size="16" fill="#404040">Browser blocks actual POST</text>
</svg>`;

/* SVG 6 (Slide 14): British Airways 2018 Magecart skimming path + 4 defenses. */
const magecartSvg = () => `<svg viewBox="0 0 1110 245" width="1110" height="245" font-family="Arial">
  <defs>
    <marker id="mAtk" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto">
      <path d="M0,0 L10,5 L0,10 z" fill="#c0392b"/>
    </marker>
  </defs>
  <rect x="8" y="4" width="1094" height="38" rx="8" fill="#fdf0ee" stroke="#e3a59c" stroke-width="1.5"/>
  <text x="555" y="29" text-anchor="middle" font-size="18" font-weight="800" fill="#a52a1d">22 Jun – 5 Sep 2018  ·  ~429,000 customers &amp; staff exposed  ·  £20M UK ICO fine (Oct 2020)</text>

  <rect x="8" y="54" width="290" height="108" rx="12" fill="#fdf0ee" stroke="#c0392b" stroke-width="2.5"/>
  <text x="153" y="88" text-anchor="middle" font-size="19" font-weight="800" fill="#a52a1d">1. Altered JS File</text>
  <text x="153" y="116" text-anchor="middle" font-size="17" fill="#333">Attackers modified a script</text>
  <text x="153" y="142" text-anchor="middle" font-size="17" fill="#333">on BA’s payment page</text>

  <line x1="302" y1="108" x2="366" y2="108" stroke="#c0392b" stroke-width="3.5" marker-end="url(#mAtk)"/>

  <rect x="374" y="54" width="356" height="108" rx="12" fill="#fff7ef" stroke="#e08a1e" stroke-width="2.5"/>
  <text x="552" y="88" text-anchor="middle" font-size="19" font-weight="800" fill="#b85a2b">2. Full Access in Browser</text>
  <text x="552" y="116" text-anchor="middle" font-size="17" fill="#333">Script sees every form field,</text>
  <text x="552" y="142" text-anchor="middle" font-size="17" font-weight="700" fill="#a52a1d">the DOM, and localStorage</text>

  <line x1="734" y1="108" x2="798" y2="108" stroke="#c0392b" stroke-width="3.5" marker-end="url(#mAtk)"/>

  <rect x="806" y="54" width="296" height="108" rx="12" fill="#c0392b"/>
  <text x="954" y="88" text-anchor="middle" font-size="19" font-weight="800" fill="#fff">3. Look-alike Domain</text>
  <text x="954" y="116" text-anchor="middle" font-size="17" fill="#fde2e0">Card details &amp; stolen tokens</text>
  <text x="954" y="142" text-anchor="middle" font-size="17" fill="#fde2e0">sent out silently</text>

  <rect x="8" y="178" width="262" height="58" rx="10" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2"/>
  <text x="139" y="204" text-anchor="middle" font-size="17" font-weight="800" fill="#1f6b40">No localStorage JWT</text>
  <text x="139" y="226" text-anchor="middle" font-size="16" fill="#404040">memory + HttpOnly cookie</text>

  <rect x="285" y="178" width="262" height="58" rx="10" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2"/>
  <text x="416" y="204" text-anchor="middle" font-size="17" font-weight="800" fill="#1f6b40">Strict CSP Header</text>
  <text x="416" y="226" text-anchor="middle" font-size="16" fill="#404040">allow only your scripts</text>

  <rect x="562" y="178" width="262" height="58" rx="10" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2"/>
  <text x="693" y="204" text-anchor="middle" font-size="17" font-weight="800" fill="#1f6b40">Subresource Integrity</text>
  <text x="693" y="226" text-anchor="middle" font-size="16" fill="#404040">hash-check 3rd-party JS</text>

  <rect x="839" y="178" width="263" height="58" rx="10" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2"/>
  <text x="970" y="204" text-anchor="middle" font-size="17" font-weight="800" fill="#1f6b40">Safe Rendering</text>
  <text x="970" y="226" text-anchor="middle" font-size="16" fill="#404040">avoid raw HTML injection</text>
</svg>`;

/* SVG 7 (Slide 16): Measured container startup & image size bars (Spring Boot vs Node.js). */
const benchBars = () => `<svg viewBox="0 0 1110 116" width="1110" height="116" font-family="Arial">
  <rect x="6" y="4" width="535" height="108" rx="10" fill="#fffaf5" stroke="#e3c9ae" stroke-width="2"/>
  <text x="24" y="29" font-size="18" font-weight="800" fill="#b85a2b">Container Start-up (measured here)</text>
  <text x="24" y="62" font-size="17" font-weight="700" fill="#333">Spring Boot</text>
  <rect x="144" y="44" width="300" height="24" rx="5" fill="#e08a1e"/>
  <text x="456" y="62" font-size="17" font-weight="800" fill="#b85a2b">~9 s</text>
  <text x="24" y="96" font-size="17" font-weight="700" fill="#333">Node.js 22</text>
  <rect x="144" y="78" width="34" height="24" rx="5" fill="#2f7d4f"/>
  <text x="190" y="96" font-size="17" font-weight="800" fill="#1f6b40">&lt; 1 s</text>

  <rect x="568" y="4" width="536" height="108" rx="10" fill="#eef4fa" stroke="#c9dbec" stroke-width="2"/>
  <text x="586" y="29" font-size="18" font-weight="800" fill="#245077">Docker Image Size (measured here)</text>
  <text x="586" y="62" font-size="17" font-weight="700" fill="#333">Spring Boot</text>
  <rect x="706" y="44" width="296" height="24" rx="5" fill="#336791"/>
  <text x="1014" y="62" font-size="17" font-weight="800" fill="#245077">616 MB</text>
  <text x="586" y="96" font-size="17" font-weight="700" fill="#333">Node.js 22</text>
  <rect x="706" y="78" width="114" height="24" rx="5" fill="#2f7d4f"/>
  <text x="832" y="96" font-size="17" font-weight="800" fill="#1f6b40">238 MB (alpine)</text>
</svg>`;

/* SVG 8 (Slide 17): Spring Boot request lifecycle pipeline (Interview Q1). */
const reqFlowSvg = () => {
  const row1 = [
    ['1. Tomcat Thread', '#336791'],
    ['2. Security Filters', '#c0392b'],
    ['3. DispatcherServlet', '#e08a1e'],
    ['4. Args + Validation', '#b85a2b'],
  ];
  const row2 = [
    ['5. Controller', '#336791'],
    ['6. Service Proxy (@Tx)', '#2f7d4f'],
    ['7. Repository / DB', '#2f7d4f'],
    ['8. JSON / Exceptions', '#b85a2b'],
  ];
  const bw = 240, gap = 46;
  let s = `<svg viewBox="0 0 1110 142" width="1110" height="142" font-family="Arial">` +
    `<defs><marker id="mRq" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#b85a2b"/></marker></defs>`;
  row1.forEach(([t, m], i) => {
    const x = 6 + i * (bw + gap);
    s += `<rect x="${x}" y="6" width="${bw}" height="48" rx="10" fill="${m}14" stroke="${m}" stroke-width="2.5"/>`;
    s += `<text x="${x + bw / 2}" y="36" text-anchor="middle" font-size="17" font-weight="800" fill="${m}">${t}</text>`;
    if (i < 3) s += `<line x1="${x + bw + 3}" y1="30" x2="${x + bw + gap - 5}" y2="30" stroke="#b85a2b" stroke-width="3" marker-end="url(#mRq)"/>`;
  });
  s += `<path d="M984,56 L984,70 L126,70 L126,84" fill="none" stroke="#b85a2b" stroke-width="3" marker-end="url(#mRq)"/>`;
  row2.forEach(([t, m], i) => {
    const x = 6 + i * (bw + gap);
    s += `<rect x="${x}" y="88" width="${bw}" height="48" rx="10" fill="${m}14" stroke="${m}" stroke-width="2.5"/>`;
    s += `<text x="${x + bw / 2}" y="118" text-anchor="middle" font-size="17" font-weight="800" fill="${m}">${t}</text>`;
    if (i < 3) s += `<line x1="${x + bw + 3}" y1="112" x2="${x + bw + gap - 5}" y2="112" stroke="#b85a2b" stroke-width="3" marker-end="url(#mRq)"/>`;
  });
  return s + '</svg>';
};

/* Crisp stroke icons for icards. */
const icDoc = iconSvg('<path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/><line x1="8" y1="13" x2="16" y2="13"/><line x1="8" y1="17" x2="14" y2="17"/>', '#336791');
const icCode = iconSvg('<polyline points="16 18 22 12 16 6"/><polyline points="8 6 2 12 8 18"/>', '#2f7d4f');
const icShield = iconSvg('<path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/><polyline points="9 12 11 14 15 10"/>', '#e08a1e');
const icAward = iconSvg('<circle cx="12" cy="8" r="6"/><path d="M15.477 12.89 17 22l-5-3-5 3 1.523-9.11"/>', '#b85a2b');
const icPlug = iconSvg('<path d="M12 22v-5"/><path d="M9 8V2"/><path d="M15 8V2"/><path d="M18 8v5a4 4 0 0 1-4 4h-4a4 4 0 0 1-4-4V8Z"/>', '#2f7d4f');
const icGlobe = iconSvg('<circle cx="12" cy="12" r="10"/><line x1="2" y1="12" x2="22" y2="12"/><path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z"/>', '#336791');
const icWarn = iconSvg('<path d="M10.29 3.86 1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"/><line x1="12" y1="9" x2="12" y2="13"/><line x1="12" y1="17" x2="12.01" y2="17"/>', '#c0392b');
const icSplit = iconSvg('<polyline points="16 3 21 3 21 8"/><line x1="4" y1="20" x2="21" y2="3"/><polyline points="21 16 21 21 16 21"/><line x1="15" y1="15" x2="21" y2="21"/>', '#b85a2b');

export const slides = lamDeck({ chuong: 'Chapter 18 — Capstone', bai: '18.4' }, [
  /* 1. Cover */
  {
    cover: true,
    t: 'Frontend, final checklist<br>&amp; the Node.js comparison',
    sub: 'Connect React + TypeScript via OpenAPI · verify CORS &amp; live flows ·<br>close the course with a full checklist &amp; interview prep.',
  },

  /* 2. Learning goals */
  {
    t: 'What you will get from this lesson',
    body: icards([
      [icDoc, 'OpenAPI → TypeScript', `Generate an OpenAPI 3.1 contract from Spring Boot (${c('springdoc')}) and turn it into ${c('src/api-types.ts')}.`],
      [icCode, 'One typed API client', `Centralize ${c('openapi-fetch')} middleware: token in memory, <b>401 vs 403</b>, stable error codes, and ${c('Idempotency-Key')}.`],
      [icShield, 'CORS &amp; live proof', `Allow ${c('localhost:5173')}, block ${c('evil.example')}, build with Vite, and run ${c('smoke.ts')} against the live API.`],
      [icAward, 'Capstone wrap-up', '8-area mastery checklist, honest Spring Boot vs Node.js comparison, BA 2018 attack, and 10 interview Q&amp;As.'],
    ], 2, { fs: 20 }) +
    box('Core principle', 'An API is finished when a real frontend can use it <b>without guessing</b> — and every core guarantee (no double booking, idempotency, ownership) lives in <b>PostgreSQL</b> and the <b>API design</b>.', 'xanh'),
  },

  /* 3. Everyday picture first (SVG 1) */
  {
    t: 'Everyday picture first: recipe book → menu',
    body: `${menuMetaphor()}
${two(
  box('Without generation', 'The kitchen changes a dish and nobody reprints the menu — the UI ships with mismatched field names and silent blank cells.', 'do2'),
  box('With OpenAPI generation', 'Reprinting the menu from the recipe book every build removes contract drift: a renamed Java field fails frontend compilation immediately.', 'xanh')
)}`,
  },

  /* 4. Section 1a: ApiDocs + curl contract */
  {
    t: '1 · OpenAPI 3.1 contract from running code',
    body: `${java(`@Configuration
@OpenAPIDefinition(
  info = @Info(title = "LabFlow API", version = "v1",
    description = "Đặt lịch phòng lab — capstone khoá Spring Boot"),
  security = @SecurityRequirement(name = "bearer"))
@SecurityScheme(name = "bearer", type = SecuritySchemeType.HTTP,
  scheme = "bearer", bearerFormat = "JWT")
class ApiDocs { }`, { sm: true, hl: [2, 5, 6] })}
${term(`$ curl -s $API/v3/api-docs | jq -r '.info.title + " " + .openapi'
LabFlow API 3.1.0

$ curl -s $API/v3/api-docs | jq -c '{title: .info.title, security, schemes: .components.securitySchemes}'
{"title":"LabFlow API","security":[{"bearer":[]}],"schemes":{"bearer":{"type":"http",…}}}`, { sm: true, hl: [2, 5] })}
${box('Free from annotations — and a production warning', `<b>springdoc</b> extracts ${c('required')} from ${c('@NotBlank')}/${c('@NotNull')}, ${c('maxLength: 200')} from ${c('@Size')}, and the mandatory ${c('Idempotency-Key')} header. Swagger UI sits at ${c('/swagger-ui.html')} — in production, protect it or set ${c('springdoc.api-docs.enabled=false')}.`, 'lam')}`,
  },

  /* 5. Section 1b: 12 paths + contract pipeline (SVG 2) */
  {
    t: '1 · Twelve LabFlow paths &amp; the contract pipeline',
    body: `${flow([
      { t: 'Spring Boot', s: 'controllers & records', mau: '#2f7d4f' },
      { t: '/v3/api-docs', s: 'OpenAPI 3.1 (8.7 kB)', mau: '#e08a1e' },
      { t: 'openapi-ts', s: '7.13.0 → api-types.ts', mau: '#336791' },
      { t: 'tsc -b & CI', s: 'catches drift early', mau: '#b85a2b' },
    ], { h: 118, fs: 21 })}
${two(
  term(`$ curl -s $API/v3/api-docs | jq -r '.paths | …'
/api/v1/labs  get,post
/api/v1/labs/{code}/status  patch
/api/v1/bookings  post
/api/v1/bookings/{id}  get
/api/v1/bookings/{id}/approve  post
/api/v1/bookings/{id}/reject  post
/api/v1/bookings/{id}/cancel  post
/api/v1/bookings/schedule  get
/api/v1/bookings/mine  get
/api/v1/auth/register  post
/api/v1/auth/login  post
/api/v1/notifications/mine  get`, { sm: true, title: '12 paths · /v3/api-docs' }),
  cot(
    box('DatRequest schema (auto)', `All 4 fields marked ${c('required')}: ${c('labCode')} (min 1), ${c('startAt')} &amp; ${c('endAt')} (${c('date-time')}), ${c('purpose')} (max 200).`, 'lam'),
    box('Idempotency-Key header', `Generated on ${c('POST /api/v1/bookings')}: ${c('in: "header"')}, ${c('required: true')}, length <b>8–64</b> — zero hand-written YAML.`, 'xanh')
  ),
  'r64'
)}`,
  },

  /* 6. Section 2: TypeScript types & CI drift guard (SVG 3) */
  {
    t: '2 · TypeScript types from the contract',
    body: `${two(
      json(`"scripts": {
  "gen:api": "openapi-typescript openapi.json -o src/api-types.ts",
  "dev": "vite",
  "build": "tsc -b && vite build",
  "smoke": "tsx smoke.ts"
}`, { sm: true, hl: [2, 4] }),
      ts(`DatRequest: {
  labCode: string;
  /** Format: date-time */
  startAt: string;
  /** Format: date-time */
  endAt: string;
  purpose: string;
};`, { sm: true, hl: [2] }),
      'r64'
    )}
${driftVsCi()}
<p style="font-size:21px;margin:0">${c('npm run gen:api')} (<b>openapi-typescript 7.13.0</b>) turns the 8.7 kB OpenAPI doc into ${c('src/api-types.ts')}. Make it a CI step: regenerate and fail if ${c('git diff')} is not empty.</p>`,
  },

  /* 7. Section 3a: One API client — middleware & 401 vs 403 */
  {
    t: '3 · One API client: middleware &amp; 401 vs 403',
    body: two(
      cot(
        ts(`const api = createClient<paths>({ baseUrl });
const ganToken: Middleware = {
  onRequest({ request }) {
    const t = layToken();
    if (t) request.headers.set("Authorization", \`Bearer \${t}\`);
    return request;
  },
  onResponse({ request, response }) {
    if (response.status === 401 &&
        !new URL(request.url).pathname.startsWith("/api/v1/auth"))
      khiHetPhien();
    return response;
  },
};`, { sm: true, hl: [5, 9, 10, 11] }),
        box('Generated type aliases', `${c('Lab')}, ${c('Booking')}, ${c('DatPhong')} come from ${c('components["schemas"]')}; ${c('Loi')} models RFC 9457 (${c('status, code, detail, fields')}).`, 'lam')
      ),
      cot(
        box('401 vs 403 in the UI', '<b>401</b> (missing, expired, or forged token) ⇒ clear token &amp; go to login.<br><b>403</b> ⇒ stay logged in &amp; show “not allowed”. Mixing them kicks users out when they click a manager button.', 'do2'),
        box('Token in memory', `Never keep JWTs in ${c('localStorage')} — any script in the page can read it. Reload requires login again unless paired with Ch. 9’s <b>HttpOnly refresh cookie</b>.`, 'xanh')
      ),
      'r64'
    ),
  },

  /* 8. Section 3b: Stable error codes & datPhong */
  {
    t: '3 · Error codes &amp; idempotent booking',
    body: `${ts(`export function loiChoNguoiDung(e: Loi): string {
  switch (e.code) {
    case "SLOT_TAKEN":      return "Khung giờ này vừa có người đặt. Hãy chọn giờ khác.";
    case "QUOTA_EXCEEDED":  return "Bạn đã dùng hết 6 giờ đặt phòng của tuần này.";
    case "NOT_30_MIN_GRID": return "Giờ bắt đầu và kết thúc phải tròn 30 phút (9:00, 9:30…).";
    case "VALIDATION": return Object.entries(e.fields ?? {}).map(([k, v]) => \`\${k}: \${v}\`).join(" · ");
    default: return e.detail;
  }
}`, { sm: true, hl: [2] })}
${ts(`export async function datPhong(api: Api, body: DatPhong, khoa: string) {
  const { data, error, response } = await api.POST("/api/v1/bookings",
    { params: { header: { "Idempotency-Key": khoa } }, body });
  const lapLai = response.headers.get("Idempotent-Replayed") === "true";
  return data ? { ok: true, booking: data, lapLai } : { ok: false, loi: error as unknown as Loi };
}`, { sm: true, hl: [3, 4] })}
${two(
  box('Map by stable code', `Never parse server prose — switch on stable ${c('code')} (${c('SLOT_TAKEN')}, ${c('VALIDATION')}).`, 'lam'),
  box('One key per user intent', `Reuse one ${c('Idempotency-Key')} per click; check ${c('Idempotent-Replayed')} for replays.`, 'xanh')
)}`,
  },

  /* 9. Section 3c: Double-click defense in React (SVG 4) */
  {
    t: '3 · Double-click defense in React: UI + Server',
    body: `${doubleClickSvg()}
${ts(`const [khoa, setKhoa] = useState(() => crypto.randomUUID()); // one key per intent
async function dat(e: React.FormEvent) {
  e.preventDefault();
  setDangGui(true);                                          // Layer 1: disable button
  const kq = await datPhong(api,
    { labCode: lab, startAt: \`\${ngay}T\${tu}\`, endAt: \`\${ngay}T\${den}\`, purpose: "đặt từ web" }, khoa);
  setDangGui(false);
  if (kq.ok) {
    setThongBao(kq.booking.status === "PENDING" ? "Đã gửi, chờ quản lý duyệt." : "Đã giữ phòng.");
    setKhoa(crypto.randomUUID());                            // new intent => new key
    void taiLai();
  } else setThongBao(loiChoNguoiDung(kq.loi));
}`, { sm: true, hl: [1, 4, 10] })}`,
  },

  /* 10. Section 4a: CORS preflight + Java config (SVG 5) */
  {
    t: '4 · CORS preflight: allow :5173, block evil.example',
    body: `${corsSvg()}
${java(`@Bean
CorsConfigurationSource corsConfigurationSource(
    @Value("\${labflow.cors.origins}") List<String> origins) {
  CorsConfiguration c = new CorsConfiguration();
  c.setAllowedOrigins(origins);                 // list exact frontend origins, never "*"
  c.setAllowedMethods(List.of("GET", "POST", "PATCH", "DELETE"));
  c.setAllowedHeaders(List.of("Authorization", "Content-Type", "Idempotency-Key"));
  c.setMaxAge(3600L);
  UrlBasedCorsConfigurationSource s = new UrlBasedCorsConfigurationSource();
  s.registerCorsConfiguration("/api/**", c);
  return s;
}`, { sm: true, hl: [5, 7, 10] })}`,
  },

  /* 11. Section 4b: Proof — Vite build & CORS curl */
  {
    t: '4 · Proof: Vite build &amp; CORS preflight test',
    body: `${term(`$ npm run build
transforming...  ✓ 30 modules transformed.  …
dist/index.html                  0.22 kB │ gzip:  0.19 kB
dist/assets/index-D9rH4h1k.js  232.54 kB │ gzip: 73.33 kB
✓ built in 2.02s`, { sm: true, title: 'terminal · node:22-alpine · Vite 7.3.8 · TS 5.9.3', hl: [5] })}
${term(`$ curl -s -i -X OPTIONS -H 'Origin: http://localhost:5173' … $API/api/v1/bookings
HTTP/1.1 200
Access-Control-Allow-Origin: http://localhost:5173
Access-Control-Allow-Methods: GET,POST,PATCH,DELETE
Access-Control-Allow-Headers: authorization, content-type, idempotency-key
Access-Control-Max-Age: 3600

$ curl -s -i -X OPTIONS -H 'Origin: https://evil.example' … $API/api/v1/bookings
HTTP/1.1 403
Invalid CORS request`, { sm: true, title: 'terminal · CORS preflight verification', hl: [2, 9] })}
${box('Verified', `${c('tsc -b && vite build')} passed in <b>2.02 s</b>; preflight allowed ${c(':5173')} and blocked ${c('evil.example')} with <b>403</b>.`, 'xanh')}`,
  },

  /* 12. Section 4c: Proof — live smoke.ts & measured gap */
  {
    t: '4 · Proof: live smoke.ts run &amp; measured gap',
    body: `${term(`$ API=http://localhost:8080 npx tsx smoke.ts
đăng nhập an.nguyen@…: có token
phòng: AI-03* HW-04 IOT-01 NET-02
bấm lần 1: #1 CONFIRMED lapLai=false
bấm lần 2: #1 CONFIRMED lapLai=true
đăng nhập binh.tran@…: có token
bình đặt chồng giờ: 409 SLOT_TAKEN ⇒ "Khung giờ này vừa có người đặt. Hãy chọn giờ khác."
giờ lẻ: 422 NOT_30_MIN_GRID ⇒ "Giờ bắt đầu và kết thúc phải tròn 30 phút (9:00, 9:30…)."
sinh viên gọi approve: 403 (token vẫn giữ: true )
  ↳ 401 ⇒ xoá token, về màn đăng nhập
token bị sửa: 401 token còn: null`, { sm: true, title: 'terminal · same src/api.ts against live :8080', hl: [4, 5, 7, 9, 11] })}
${two(
  box('Every client branch hit', `Replay returned ${c('lapLai=true')} with id <b>#1</b>; <b>409</b> &amp; <b>422</b> mapped cleanly; <b>403</b> kept the token; a 2-char tampered token triggered <b>401</b> and cleared it.`, 'xanh'),
  box('Measured gap in OpenAPI', `Generated ${c('error')} typed as ${c('undefined')} everywhere (${c('tsc')} refused narrowing). Fix: add ${c('@ApiResponse')} with ${c('ProblemDetail.class')} (or an ${c('OpenApiCustomizer')}) and regenerate.`, 'do2')
)}`,
  },

  /* 13. Common traps (vsd) */
  {
    t: 'Common frontend–backend integration traps',
    body: `${vsd(
      `<ul style="font-size:19px;gap:8px">
        <li><b>Log out on 403</b> — users get kicked to login just for clicking a manager-only button</li>
        <li><b>Parse server message text</b> — UI breaks whenever backend edits Vietnamese wording</li>
        <li><b>JWT in ${c('localStorage')} &amp; CORS ${c('*')}</b> — any injected JS steals tokens; wildcard CORS weakens isolation</li>
        <li><b>Omit error responses in OpenAPI</b> — ${c('error')} types as ${c('undefined')}, forcing ${c('as unknown as')} casts</li>
      </ul>`,
      `<ul style="font-size:19px;gap:8px">
        <li><b>401 → login, 403 → stay</b> — clear token only on 401 (outside ${c('/auth')}); show “not allowed” on 403</li>
        <li><b>Switch on stable ${c('code')}</b> — map ${c('SLOT_TAKEN')}, ${c('QUOTA_EXCEEDED')}, ${c('NOT_30_MIN_GRID')}, ${c('VALIDATION')}</li>
        <li><b>Memory + HttpOnly &amp; exact origins</b> — access JWT in memory, refresh cookie HttpOnly, list ${c(':5173')}</li>
        <li><b>Declare ${c('@ApiResponse(ProblemDetail)')}</b> — document 409/422 in springdoc and regenerate types</li>
      </ul>`
    )}
${box('CI contract gate', `Run ${c('npm run gen:api && git diff --exit-code src/api-types.ts')} in CI so backend/frontend drift fails the pipeline before merge.`, 'lam')}`,
  },

  /* 14. Hacker corner — British Airways 2018 (SVG 6) */
  {
    t: '🕵️ Hacker corner — British Airways (2018)',
    body: `${magecartSvg()}
${two(
  box('Why localStorage is risky', `A <b>Magecart</b> or XSS script running in your page sees everything: payment inputs, the DOM, and ${c('localStorage')}. Storing JWTs there hands attackers full session access.`, 'do2'),
  box('What you do', `Keep access tokens in <b>memory</b> + refresh tokens in an <b>HttpOnly</b> cookie; enforce strict <b>CSP</b>, add <b>Subresource Integrity (SRI)</b> to third-party scripts, and never use ${c('dangerouslySetInnerHTML')} on server text.`, 'xanh')
)}`,
  },

  /* 15. Section 5: Final checklist (8 areas) */
  {
    t: '5 · Final checklist: what you can now do',
    body: `${bang(
      ['Area', 'You can…', 'Where'],
      [
        ['Java', 'model data with records/sealed types, choose collections, reason about threads, virtual threads, GC', 'Ch. 1–2'],
        ['Spring core', 'explain beans, DI, lifecycle, proxies, auto-configuration', 'Ch. 3'],
        ['REST', 'design resources, status codes, validation, one error format', 'Ch. 4–5, 18.2'],
        ['Data', 'JPA without N+1, transactions, isolation, optimistic locking, Flyway per module', 'Ch. 6–8, 18.1'],
        ['Security', 'JWT, roles, ownership checks, and attack your own API', 'Ch. 9–10, 18.2'],
        ['Proof', 'unit, slice, Testcontainers and concurrency tests; module boundary tests', 'Ch. 11, 18.3'],
        ['Delivery', 'Docker image, Compose, CI pipeline', '18.3'],
        ['Integration', 'OpenAPI contract, generated client, CORS', '18.4'],
      ],
      { crit: true, co: 17 }
    )}
${box('Capstone reality', 'Every row above is running in <b>LabFlow</b> — proven with real PostgreSQL tests, Docker/CI delivery, and a generated TypeScript client.', 'xanh')}`,
  },

  /* 16. Section 6: Spring Boot vs Node.js (SVG 7 + bang) */
  {
    t: '6 · Spring Boot or Node.js?',
    body: `${bang(
      ['Dimension', 'Spring Boot (this course)', 'Node.js (Express / NestJS)'],
      [
        ['Start-up / image', '~9 s in container; 616 MB (JRE base)', '&lt; 1 s; node:22-alpine 238 MB'],
        ['CPU-heavy work', 'real threads, JIT — strong', 'one event loop; needs worker threads'],
        ['Tx, security, data', 'declarative and complete out of the box', 'assembled from libraries, more choices'],
        ['TS type sharing', 'via OpenAPI generation (18.4)', 'can share TypeScript types directly'],
        ['Employers in VN', 'banks, telcos, enterprise, JP/EU outsource', 'start-ups, product companies, realtime apps'],
      ],
      { crit: true, co: 17 }
    )}
${benchBars()}
${box('Choose by team &amp; problem, not benchmarks', 'Both handle LabFlow’s rules the same way — because the guarantees that matter (no double booking, idempotency, ownership) live in <b>PostgreSQL</b> and the <b>API design</b>.', 'lam')}`,
  },

  /* 17. Interview round 1/2 (SVG 8 + bang) */
  {
    t: '🎤 Interview round (1/2): flow, JPA &amp; concurrency',
    body: `<p style="font-size:19px;margin:0"><b>Q1. What happens when a request hits a Spring Boot app?</b></p>
${reqFlowSvg()}
${bang(
  ['Question', 'Concise, production-grade answer'],
  [
    ['2. Private / self-call @Transactional?', 'Works via a Spring proxy — calls that do not pass through the proxy are never intercepted.'],
    ['3. N+1 &amp; how to fix it?', '1 list query + N lazy queries; fix with fetch join, entity graph, batching, DTO query, or cross-module batch (theoIds).'],
    ['4. Optimistic vs pessimistic lock?', 'Version column + retry (low contention, user edits) vs SELECT … FOR UPDATE / advisory lock (high contention, short critical section).'],
    ['5. Stop double booking?', 'Database constraint (exclusion/unique) + Idempotency-Key; prove it with a concurrent test on real PostgreSQL.'],
  ],
  { crit: true, co: 17 }
)}`,
  },

  /* 18. Interview round 2/2 */
  {
    t: '🎤 Interview round (2/2): security, testing &amp; architecture',
    body: `${bang(
      ['Question', 'Concise, production-grade answer'],
      [
        ['6. Session vs JWT?', 'Sessions are easy to revoke and need shared storage; JWTs are self-contained and hard to revoke — keep them short + pair with refresh tokens.'],
        ['7. How to test a service?', 'Pure unit tests for rules, Mockito for orchestration, slices for web/JPA, Testcontainers for queries/migrations/concurrency, a few E2E flows.'],
        ['8. Monolith or microservices?', 'Modular monolith first with enforced boundaries &amp; events; split when a module needs independent scaling or deployment.'],
        ['9. Keep API &amp; frontend in sync?', 'Generated OpenAPI contract, generated client types, CI contract diff, additive changes or versioned endpoints.'],
        ['10. Spring Boot or Node.js?', 'Weigh team skills, CPU vs I/O, and ecosystem; core correctness guarantees should never depend on the framework.'],
      ],
      { crit: true, co: 18 }
    )}
${box('Stand out in interviews', 'Anchor each answer to real proof you built in <b>LabFlow</b>: exclusion constraints, Testcontainers concurrency tests, and OpenAPI CI diffs.', 'xanh')}`,
  },

  /* 19. Key terms */
  {
    t: 'Key terms',
    body: `${icards([
      [icDoc, 'OpenAPI', 'Machine-readable description of an HTTP API: paths, parameters, schemas, and security.'],
      [icCode, 'springdoc', 'Library that generates an OpenAPI 3.1 document from Spring MVC code at runtime.'],
      [icPlug, 'openapi-ts / fetch', 'Generates TypeScript types from OpenAPI and a typed fetch client using them.'],
      [icGlobe, 'CORS preflight', 'The browser’s OPTIONS request asking whether a cross-origin request is allowed.'],
      [icWarn, 'Magecart', 'Attacks that inject card-skimming JavaScript into web pages (e.g., British Airways 2018).'],
      [icSplit, 'Contract drift', 'Backend and frontend disagree on the API shape without anyone noticing.'],
    ], 3, { fs: 18 })}
${box('How they fit together', '<b>springdoc</b> emits <b>OpenAPI</b> → <b>openapi-ts / fetch</b> prevents <b>contract drift</b> → <b>CORS preflight</b> &amp; browser hardening defend against <b>Magecart</b>.', 'lam')}`,
  },

  /* 20. Practice (90 minutes) */
  {
    t: '🧪 Practice (90 minutes)',
    body: `${steps([
      `Add <b>409</b> and <b>422</b> ${c('ProblemDetail')} responses to ${c('POST /api/v1/bookings')} in OpenAPI, regenerate types, and remove ${c('as unknown as')} casts.`,
      `Add a <b>“My bookings”</b> table with a Cancel button (${c('POST /api/v1/bookings/{id}/cancel')}), handle ${c('TOO_LATE_TO_CANCEL')}, and refresh on success.`,
      `Add a <b>CI step</b> that runs ${c('npm run gen:api')} against the backend’s generated OpenAPI doc and fails if ${c('src/api-types.ts')} changed.`,
    ])}
${two(
  box('Done when', `${c('npm run build')} passes with zero casts on errors; cancelling your own booking works (and warns when too late); renaming a Java field turns CI red.`, 'xanh'),
  box('Hints', `1) ${c('@ApiResponse')} with ${c('application/problem+json')} or an ${c('OpenApiCustomizer')} bean. 2) Add ${c('TOO_LATE_TO_CANCEL')} to ${c('loiChoNguoiDung')}. 3) ${c('npm run gen:api && git diff --exit-code src/api-types.ts')}.`, 'lam')
)}`,
  },

  /* 21. Check yourself (Text-only #1) */
  {
    t: 'Check yourself',
    to: true,
    giua: true,
    body: `<ol>
  <li>How should the frontend handle <b>401</b> vs <b>403</b> — and what breaks if you treat them the same?</li>
  <li>Why is storing a JWT in ${c('localStorage')} dangerous, and what pattern replaces it safely?</li>
  <li>How do ${c('springdoc')}, ${c('openapi-typescript')}, and CI stop <b>contract drift</b> before production?</li>
</ol>
${box('Answers', `1) <b>401</b> (outside ${c('/auth')}) clears token → login; <b>403</b> stays logged in &amp; shows “not allowed” (mixing them logs users out on manager buttons). 2) Any injected JS reads ${c('localStorage')}; keep access JWT in <b>memory</b> + an <b>HttpOnly</b> refresh cookie. 3) ${c('springdoc')} emits OpenAPI, ${c('openapi-typescript')} generates ${c('api-types.ts')}, and CI fails on ${c('git diff')} so renames fail ${c('tsc')}.`, 'xanh')}`,
  },

  /* 22. Summary (Text-only #2) */
  {
    t: 'Summary &amp; course finale',
    giua: true,
    body: `<ul>
  <li><b>springdoc</b> serves OpenAPI 3.1 from live code (12 paths, validation schemas, Bearer JWT)</li>
  <li><b>openapi-typescript</b> turns it into types — a renamed Java field becomes a frontend ${c('tsc')} error</li>
  <li><b>One client module</b>: token in memory, 401 → login, 403 → stay, messages by ${c('code')}, one ${c('Idempotency-Key')} per intent</li>
  <li><b>Live proof</b>: Vite build passed, CORS allowed ${c(':5173')} &amp; blocked ${c('evil.example')} (403), ${c('smoke.ts')} verified replay, 409, 422, 403 &amp; 401</li>
  <li><b>Correctness lives in PostgreSQL &amp; API design</b> — identical in Spring Boot and Node.js</li>
</ul>
${box('Go deeper', '<b>springdoc.org</b> (annotations &amp; customizers) · <b>openapi-ts.dev</b> (types &amp; typed fetch) · <b>MDN CORS</b> · <b>ICO British Airways notice (2020)</b>', 'lam')}`,
  },
]);
