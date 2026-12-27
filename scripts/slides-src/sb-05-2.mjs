/**
 * sb-05-2 — Spring Boot · Chapter 5 · Lesson 5.2 "Centralized error handling with ProblemDetail" (slide EN).
 * Source: ngu-canh/bai-web.html (V52App on Spring Boot 4.1.2 + PostgreSQL 16; Express 5.3.0 on Node 22).
 */
import { lamDeck, java, sql, js, term, bang, two, cot, box, steps, icards, iconSvg, flow, vsd, c } from './_sb-chung.mjs';

export const deck = {
  key: 'sb-05-2',
  code: 'SB 5.2',
  title: 'Centralized error handling with ProblemDetail',
  sub: 'RFC 9457 · @RestControllerAdvice · safe 500s with errorId',
};

/* SVG 1 — Everyday example: three registration desks at Alpha building. */
const desksSvg = () => `<svg viewBox="0 0 1110 296" width="1110" height="296" font-family="Arial">
  <!-- Bad desk -->
  <rect x="0" y="6" width="346" height="284" rx="14" fill="#fdf0ee" stroke="#c0392b" stroke-width="2.5"/>
  <text x="173" y="38" text-anchor="middle" font-size="20" font-weight="800" fill="#a52a1d">Bad desk</text>
  <rect x="28" y="54" width="290" height="156" rx="10" fill="#fff" stroke="#e3a59c" stroke-width="2"/>
  <g transform="rotate(-6 173 112)">
    <rect x="88" y="88" width="170" height="44" rx="6" fill="none" stroke="#c0392b" stroke-width="3.5"/>
    <text x="173" y="118" text-anchor="middle" font-size="23" font-weight="800" fill="#c0392b">REJECTED</text>
  </g>
  <text x="173" y="168" text-anchor="middle" font-size="17" fill="#555">No reason · no field</text>
  <text x="173" y="194" text-anchor="middle" font-size="16" fill="#777">Client has to guess</text>
  <text x="173" y="244" text-anchor="middle" font-size="17" font-weight="800" fill="#a52a1d">= Spring Boot default</text>
  <text x="173" y="270" text-anchor="middle" font-size="16" fill="#555">Business errors turn into 500</text>

  <!-- Worse desk -->
  <rect x="382" y="6" width="346" height="284" rx="14" fill="#fff7ef" stroke="#b85a2b" stroke-width="2.5"/>
  <text x="555" y="38" text-anchor="middle" font-size="20" font-weight="800" fill="#9a4a12">Worse desk</text>
  <rect x="410" y="54" width="290" height="156" rx="10" fill="#fff" stroke="#e3c9ae" stroke-width="2"/>
  <text x="555" y="79" text-anchor="middle" font-size="16" font-weight="800" fill="#c0392b">INTERNAL MEMO</text>
  <line x1="426" y1="88" x2="684" y2="88" stroke="#e3c9ae" stroke-width="1.5"/>
  <text x="428" y="112" font-size="16" fill="#333" font-family="Menlo,monospace">SQL: INSERT INTO labs…</text>
  <text x="428" y="138" font-size="16" fill="#333" font-family="Menlo,monospace">key: labs_code_key</text>
  <text x="428" y="164" font-size="16" fill="#333" font-family="Menlo,monospace">LabController.java:42</text>
  <text x="428" y="192" font-size="16" fill="#c0392b" font-weight="700">+ 71 lines of stack trace</text>
  <text x="555" y="244" text-anchor="middle" font-size="17" font-weight="800" fill="#9a4a12">= include-stacktrace=always</text>
  <text x="555" y="270" text-anchor="middle" font-size="16" fill="#555">Leaks internals to strangers</text>

  <!-- Good desk -->
  <rect x="764" y="6" width="346" height="284" rx="14" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="937" y="38" text-anchor="middle" font-size="20" font-weight="800" fill="#1f6b40">Good desk = ProblemDetail</text>
  <rect x="792" y="54" width="290" height="156" rx="10" fill="#fff" stroke="#9fd0b2" stroke-width="2"/>
  <rect x="804" y="66" width="66" height="24" rx="5" fill="#eef4fa"/><text x="837" y="83" text-anchor="middle" font-size="16" font-weight="700" fill="#245077">type</text>
  <text x="880" y="83" font-size="16" fill="#333">stable code to look up</text>
  <rect x="804" y="100" width="66" height="24" rx="5" fill="#fff7ef"/><text x="837" y="117" text-anchor="middle" font-size="16" font-weight="700" fill="#9a4a12">detail</text>
  <text x="880" y="117" font-size="16" fill="#333">one-line explanation</text>
  <rect x="804" y="134" width="66" height="24" rx="5" fill="#f1f9f4"/><text x="837" y="151" text-anchor="middle" font-size="16" font-weight="700" fill="#1f6b40">errors</text>
  <text x="880" y="151" font-size="16" fill="#333">exact boxes to fix</text>
  <rect x="804" y="168" width="66" height="24" rx="5" fill="#fdf0ee"/><text x="837" y="185" text-anchor="middle" font-size="16" font-weight="700" fill="#a52a1d">ref #</text>
  <text x="880" y="185" font-size="16" fill="#333">errorId for support</text>
  <text x="937" y="244" text-anchor="middle" font-size="17" font-weight="800" fill="#1f6b40">= RFC 9457 standard</text>
  <text x="937" y="270" text-anchor="middle" font-size="16" fill="#555">Same JSON slip for every error</text>
</svg>`;

/* SVG 2 — Four stages progression via flow(). */
const stagesFlow = () => flow([
  { t: '1 · Default Boot', s: 'safe, but all 500s', mau: '#b85a2b' },
  { t: '2 · Show Trace', s: 'leaks SQL & 71 lines', mau: '#c0392b' },
  { t: '3 · 1 Property', s: 'RFC 9457 (Spring only)', mau: '#336791' },
  { t: '4 · Global Advice', s: 'full contract + errorId', mau: '#2f7d4f' },
], { h: 126, fs: 21 });

/* SVG 3 — Anatomy of an RFC 9457 ProblemDetail response. */
const problemAnatomy = () => {
  const rows = [
    [106, '#336791', '#eef4fa', 'type', 'URI clients switch on (or about:blank)'],
    [152, '#b85a2b', '#fff7ef', 'title', 'short summary of the type (constant)'],
    [198, '#336791', '#eef4fa', 'status', 'HTTP code repeated (proxies rewrite)'],
    [244, '#2f7d4f', '#f1f9f4', 'detail', 'explanation of this occurrence (human)'],
    [290, '#7a5230', '#f7f3ee', 'instance', 'request path of this error (auto-filled)'],
    [336, '#7c4d9e', '#f5f0fa', 'extensions', 'extra data: errors, labId, errorId…'],
  ];
  const lines = [
    [106, '  "type": "https://labflow…/lab-not-found",', '#9cdcfe'],
    [152, '  "title": "Lab không tồn tại",', '#ce9178'],
    [198, '  "status": 404,', '#b5cea8'],
    [244, '  "detail": "Lab 99 không tồn tại",', '#ce9178'],
    [290, '  "instance": "/bookings",', '#dcdcaa'],
    [336, '  "labId": 99', '#c586c0'],
  ];
  let s = `<svg viewBox="0 0 1110 382" width="1110" height="382" font-family="Arial">` +
    `<defs><marker id="pa" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#b85a2b"/></marker></defs>`;
  s += `<rect x="4" y="6" width="546" height="370" rx="12" fill="#1e1e1e"/>`;
  s += `<rect x="4" y="6" width="546" height="38" rx="12" fill="#24303d"/>`;
  s += `<rect x="4" y="30" width="546" height="14" fill="#24303d"/>`;
  s += `<text x="20" y="31" font-size="16" font-weight="700" fill="#7ee787">HTTP/1.1 404</text>`;
  s += `<text x="135" y="31" font-size="16" fill="#d6dde6">Content-Type: application/problem+json</text>`;
  s += `<text x="20" y="74" font-size="17" fill="#d4d4d4" font-family="Menlo,monospace">{</text>`;
  lines.forEach(([y, txt, col]) => {
    s += `<rect x="14" y="${y - 22}" width="526" height="34" rx="6" fill="rgba(255,255,255,0.06)"/>`;
    s += `<text x="20" y="${y}" font-size="16" fill="${col}" font-family="Menlo,monospace">${txt}</text>`;
  });
  s += `<text x="20" y="366" font-size="17" fill="#d4d4d4" font-family="Menlo,monospace">}</text>`;
  rows.forEach(([y, stroke, bg, k, desc]) => {
    s += `<line x1="552" y1="${y - 5}" x2="594" y2="${y - 5}" stroke="#b85a2b" stroke-width="2.5" marker-end="url(#pa)"/>`;
    s += `<rect x="600" y="${y - 25}" width="504" height="38" rx="8" fill="${bg}" stroke="${stroke}" stroke-width="2"/>`;
    s += `<text x="614" y="${y}" font-size="16" font-weight="800" fill="${stroke}">${k}</text>`;
    s += `<text x="724" y="${y}" font-size="16" fill="#333">${desc}</text>`;
  });
  return s + '</svg>';
};

/* SVG 4 — Stage 4 request & exception flow through @RestControllerAdvice. */
const adviceFlow = () => `<svg viewBox="0 0 1110 342" width="1110" height="342" font-family="Arial">
  <defs>
    <marker id="af" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#b85a2b"/></marker>
    <marker id="af1" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#336791"/></marker>
    <marker id="af2" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#2f7d4f"/></marker>
    <marker id="af3" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#e08a1e"/></marker>
    <marker id="afr" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#c0392b"/></marker>
  </defs>
  <!-- Main horizontal pipeline -->
  <rect x="4" y="88" width="122" height="86" rx="12" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <text x="65" y="125" text-anchor="middle" font-size="18" font-weight="800" fill="#245077">Client</text>
  <text x="65" y="151" text-anchor="middle" font-size="16" fill="#555">HTTP request</text>
  <line x1="128" y1="131" x2="150" y2="131" stroke="#b85a2b" stroke-width="3" marker-end="url(#af)"/>

  <rect x="154" y="88" width="150" height="86" rx="12" fill="#fff7ef" stroke="#b85a2b" stroke-width="2.5"/>
  <text x="229" y="125" text-anchor="middle" font-size="17" font-weight="800" fill="#9a4a12">Servlet Filters</text>
  <text x="229" y="151" text-anchor="middle" font-size="16" fill="#555">auth · CORS</text>
  <line x1="306" y1="131" x2="328" y2="131" stroke="#b85a2b" stroke-width="3" marker-end="url(#af)"/>

  <!-- Filter bypass branch -->
  <line x1="229" y1="176" x2="229" y2="236" stroke="#c0392b" stroke-width="2.5" stroke-dasharray="6 4" marker-end="url(#afr)"/>
  <rect x="34" y="242" width="390" height="84" rx="12" fill="#fdf0ee" stroke="#c0392b" stroke-width="2"/>
  <text x="229" y="276" text-anchor="middle" font-size="17" font-weight="800" fill="#a52a1d">Filter / pre-dispatch errors</text>
  <text x="229" y="304" text-anchor="middle" font-size="16" fill="#555">Never reach Advice → go to /error (4.4)</text>

  <rect x="332" y="88" width="152" height="86" rx="12" fill="#fff7ef" stroke="#e08a1e" stroke-width="2.5"/>
  <text x="408" y="125" text-anchor="middle" font-size="18" font-weight="800" fill="#b85a2b">Controller</text>
  <text x="408" y="151" text-anchor="middle" font-size="16" fill="#555">throws exception</text>
  <line x1="486" y1="131" x2="508" y2="131" stroke="#b85a2b" stroke-width="3" marker-end="url(#af)"/>

  <rect x="512" y="64" width="280" height="134" rx="14" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="3"/>
  <text x="652" y="96" text-anchor="middle" font-size="17" font-weight="800" fill="#1f6b40">@RestControllerAdvice</text>
  <text x="652" y="124" text-anchor="middle" font-size="17" font-weight="700" fill="#333">GlobalErrors</text>
  <text x="652" y="153" text-anchor="middle" font-size="16" fill="#666">extends</text>
  <text x="652" y="177" text-anchor="middle" font-size="16" fill="#444">ResponseEntityExceptionHandler</text>

  <!-- 4 output branches -->
  <path d="M794,98 C820,98 818,42 844,42" fill="none" stroke="#336791" stroke-width="2.5" marker-end="url(#af1)"/>
  <path d="M794,120 C820,120 818,126 844,126" fill="none" stroke="#2f7d4f" stroke-width="2.5" marker-end="url(#af2)"/>
  <path d="M794,142 C820,142 818,210 844,210" fill="none" stroke="#e08a1e" stroke-width="2.5" marker-end="url(#af3)"/>
  <path d="M794,164 C820,164 818,294 844,294" fill="none" stroke="#c0392b" stroke-width="2.5" marker-end="url(#afr)"/>

  <rect x="848" y="8" width="258" height="68" rx="10" fill="#eef4fa" stroke="#336791" stroke-width="2"/>
  <text x="977" y="36" text-anchor="middle" font-size="17" font-weight="800" fill="#245077">~20 Spring MVC errors</text>
  <text x="977" y="60" text-anchor="middle" font-size="16" fill="#555">400 · 404 · 405 (built-in)</text>

  <rect x="848" y="92" width="258" height="68" rx="10" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2"/>
  <text x="977" y="120" text-anchor="middle" font-size="17" font-weight="800" fill="#1f6b40">Domain exceptions</text>
  <text x="977" y="144" text-anchor="middle" font-size="16" fill="#555">404 labId · 409 conflict</text>

  <rect x="848" y="176" width="258" height="68" rx="10" fill="#fff7ef" stroke="#e08a1e" stroke-width="2"/>
  <text x="977" y="204" text-anchor="middle" font-size="17" font-weight="800" fill="#9a4a12">Database exceptions</text>
  <text x="977" y="228" text-anchor="middle" font-size="16" fill="#555">409 duplicate (no SQL)</text>

  <rect x="848" y="260" width="258" height="68" rx="10" fill="#fdf0ee" stroke="#c0392b" stroke-width="2"/>
  <text x="977" y="288" text-anchor="middle" font-size="17" font-weight="800" fill="#a52a1d">Catch-all Exception</text>
  <text x="977" y="312" text-anchor="middle" font-size="16" fill="#555">500 + errorId → server log</text>
</svg>`;

/* SVG 5 — How errorId links client, support, and server log. */
const errorIdLoop = () => `<svg viewBox="0 0 426 274" width="426" height="274" font-family="Arial">
  <defs><marker id="el" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#b85a2b"/></marker></defs>
  <rect x="6" y="4" width="414" height="68" rx="10" fill="#eef4fa" stroke="#336791" stroke-width="2"/>
  <text x="213" y="32" text-anchor="middle" font-size="17" font-weight="800" fill="#245077">1 · Client receives safe 500</text>
  <text x="213" y="56" text-anchor="middle" font-size="16" fill="#333">errorId: "781404e3" (zero SQL leaked)</text>
  <line x1="213" y1="74" x2="213" y2="99" stroke="#b85a2b" stroke-width="2.5" marker-end="url(#el)"/>

  <rect x="6" y="103" width="414" height="68" rx="10" fill="#fff7ef" stroke="#e08a1e" stroke-width="2"/>
  <text x="213" y="131" text-anchor="middle" font-size="17" font-weight="800" fill="#9a4a12">2 · User sends ID to support</text>
  <text x="213" y="155" text-anchor="middle" font-size="16" fill="#333">"Error 781404e3 on /labs/stats"</text>
  <line x1="213" y1="173" x2="213" y2="198" stroke="#b85a2b" stroke-width="2.5" marker-end="url(#el)"/>

  <rect x="6" y="202" width="414" height="68" rx="10" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2"/>
  <text x="213" y="230" text-anchor="middle" font-size="17" font-weight="800" fill="#1f6b40">3 · Developer greps server log</text>
  <text x="213" y="254" text-anchor="middle" font-size="16" fill="#333">Finds exact SQL typo + full stack trace</text>
</svg>`;

/* SVG 6 — Equifax 2017 (CVE-2017-5638) attack chain. */
const equifaxSvg = () => `<svg viewBox="0 0 1110 198" width="1110" height="198" font-family="Arial">
  <defs><marker id="eq" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#c0392b"/></marker></defs>
  <text x="4" y="24" font-size="19" font-weight="800" fill="#a52a1d">Real incident — Equifax, 2017 (CVE-2017-5638 · Apache Struts 2)</text>

  <rect x="4" y="38" width="250" height="100" rx="12" fill="#fdf0ee" stroke="#c0392b" stroke-width="2.5"/>
  <text x="129" y="68" text-anchor="middle" font-size="18" font-weight="800" fill="#a52a1d">1 · Hostile header</text>
  <text x="129" y="95" text-anchor="middle" font-size="16" fill="#333">Invalid Content-Type</text>
  <text x="129" y="119" text-anchor="middle" font-size="16" fill="#555">containing OGNL code</text>
  <line x1="256" y1="88" x2="284" y2="88" stroke="#c0392b" stroke-width="3" marker-end="url(#eq)"/>

  <rect x="288" y="38" width="250" height="100" rx="12" fill="#fdf0ee" stroke="#c0392b" stroke-width="2.5"/>
  <text x="413" y="68" text-anchor="middle" font-size="18" font-weight="800" fill="#a52a1d">2 · Parser fails</text>
  <text x="413" y="95" text-anchor="middle" font-size="16" fill="#333">Jakarta multipart parser</text>
  <text x="413" y="119" text-anchor="middle" font-size="16" fill="#555">builds an error message</text>
  <line x1="540" y1="88" x2="568" y2="88" stroke="#c0392b" stroke-width="3" marker-end="url(#eq)"/>

  <rect x="572" y="38" width="250" height="100" rx="12" fill="#fdf0ee" stroke="#c0392b" stroke-width="2.5"/>
  <text x="697" y="68" text-anchor="middle" font-size="18" font-weight="800" fill="#a52a1d">3 · Eval error text</text>
  <text x="697" y="95" text-anchor="middle" font-size="16" fill="#333">Error message evaluated</text>
  <text x="697" y="119" text-anchor="middle" font-size="16" fill="#555">as an OGNL expression</text>
  <line x1="824" y1="88" x2="852" y2="88" stroke="#c0392b" stroke-width="3" marker-end="url(#eq)"/>

  <rect x="856" y="38" width="250" height="100" rx="12" fill="#c0392b"/>
  <text x="981" y="68" text-anchor="middle" font-size="18" font-weight="800" fill="#fff">4 · Server takeover</text>
  <text x="981" y="95" text-anchor="middle" font-size="16" fill="#fde2e0">OS commands execute</text>
  <text x="981" y="119" text-anchor="middle" font-size="16" fill="#fde2e0">~147M people's data</text>

  <rect x="4" y="152" width="1102" height="38" rx="8" fill="#fff7ef" stroke="#e08a1e" stroke-width="2"/>
  <text x="555" y="177" text-anchor="middle" font-size="16" font-weight="700" fill="#9a4a12">March 2017 patch unapplied  →  Attackers exfiltrated data May–July 2017  (GAO-18-559)</text>
</svg>`;

/* SVG 7 — 5-second HTTP status decision tree. */
const statusTree = () => {
  const branches = [
    [6, '#e08a1e', '#fff7ef', '400 Bad Request', 'Malformed JSON or failed @Valid field rules'],
    [54, '#336791', '#eef4fa', '404 Not Found', 'Resource does not exist (e.g., unknown labId 99)'],
    [102, '#b85a2b', '#fff7ef', '409 Conflict', 'Valid input, clashes with state (duplicate, overlap)'],
    [150, '#7c4d9e', '#f5f0fa', '422 Unprocessable', 'Well-formed payload, fails deeper semantic rule'],
    [198, '#c0392b', '#fdf0ee', '500 Internal Error', 'Unexpected server bug ONLY — log trace + errorId'],
  ];
  let s = `<svg viewBox="0 0 1110 246" width="1110" height="246" font-family="Arial">` +
    `<defs><marker id="st" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#b85a2b"/></marker></defs>`;
  s += `<rect x="4" y="76" width="212" height="92" rx="12" fill="#fffaf5" stroke="#b85a2b" stroke-width="3"/>`;
  s += `<text x="110" y="115" text-anchor="middle" font-size="22" font-weight="800" fill="#b85a2b">What went</text>`;
  s += `<text x="110" y="145" text-anchor="middle" font-size="22" font-weight="800" fill="#b85a2b">wrong?</text>`;
  branches.forEach(([y, stroke, bg, code, desc]) => {
    const cy = y + 20;
    s += `<path d="M218,122 C252,122 252,${cy} 284,${cy}" fill="none" stroke="#b85a2b" stroke-width="2.5" marker-end="url(#st)"/>`;
    s += `<rect x="290" y="${y}" width="230" height="40" rx="8" fill="${bg}" stroke="${stroke}" stroke-width="2"/>`;
    s += `<text x="405" y="${y + 26}" text-anchor="middle" font-size="18" font-weight="800" fill="${stroke}">${code}</text>`;
    s += `<text x="540" y="${y + 26}" font-size="17" fill="#333">${desc}</text>`;
  });
  return s + '</svg>';
};

/* Crisp thin-stroke SVG icons for icards. */
const icoAlert = iconSvg('<circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/>', '#c0392b');
const icoDoc = iconSvg('<path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/><line x1="8" y1="13" x2="16" y2="13"/><line x1="8" y1="17" x2="13" y2="17"/>', '#336791');
const icoLayers = iconSvg('<polygon points="12 2 2 7 12 12 22 7 12 2"/><polyline points="2 17 12 22 22 17"/><polyline points="2 12 12 17 22 12"/>', '#2f7d4f');
const icoShield = iconSvg('<path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/>', '#b85a2b');
const icoEye = iconSvg('<path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/>', '#c0392b');
const icoZap = iconSvg('<polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"/>', '#b85a2b');
const icoCode = iconSvg('<polyline points="16 18 22 12 16 6"/><polyline points="8 6 2 12 8 18"/>', '#336791');
const icoBell = iconSvg('<path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9"/><path d="M13.73 21a2 2 0 0 1-3.46 0"/>', '#2f7d4f');
const icoMic = iconSvg('<path d="M12 1a3 3 0 0 0-3 3v8a3 3 0 0 0 6 0V4a3 3 0 0 0-3-3z"/><path d="M19 10v2a7 7 0 0 1-14 0v-2"/><line x1="12" y1="19" x2="12" y2="23"/>', '#b85a2b');

export const slides = lamDeck({ chuong: 'Chapter 5 — Validation and error…', bai: '5.2' }, [
  /* 1. Cover */
  {
    cover: true,
    t: 'Centralized error handling<br>with ProblemDetail',
    sub: 'RFC 9457 · @RestControllerAdvice · safe 500s with errorId',
  },

  /* 2. Learning goals */
  {
    t: 'What you will get from this lesson',
    body: `
${icards([
  [icoAlert, 'Why defaults fail', 'Business errors turn into 500 — and turning on stack traces leaks SQL and 71 lines of internals.'],
  [icoDoc, 'RFC 9457 ProblemDetail', `One standard JSON contract (${c('application/problem+json')}) with stable codes and extensions.`],
  [icoLayers, 'One @RestControllerAdvice', `Map domain, validation, and DB errors cleanly — plus translated messages and a safe ${c('errorId')}.`],
  [icoShield, 'Security & real work', 'Why error paths are attack surface (Equifax 2017), Express 5 comparison, and HTTP status rules.'],
], 2, { fs: 20 })}
${box('Same LabFlow controller, four real stages', 'Every output in this lesson was measured on <b>V52App</b> (Spring Boot 4.1.2 + PostgreSQL 16) and compared with <b>Express 5.3.0</b> on Node 22.', 'lam')}`,
  },

  /* 3. Everyday example first */
  {
    t: 'Everyday example first: the registration desk',
    body: `
${desksSvg()}
<p style="font-size:22px;margin:0">Hand a form to the Alpha building's registration desk and get it back. A good desk always returns the <b>same printed slip</b>: problem kind, one-line reason, boxes to fix, and a reference number.</p>
${box('RFC 9457 (replaced RFC 7807 in 2023)', `<b>ProblemDetail</b> is that slip for HTTP APIs: one standard JSON shape (${c('application/problem+json')}) for every error.`, 'xanh')}`,
  },

  /* 4. Four-stage roadmap */
  {
    t: 'One LabFlow API through four stages',
    body: `
${stagesFlow()}
${bang(
  ['Real request', 'Stage 1 (Default)', 'Stage 2 (+ trace)', 'Stage 3 (1 prop)', 'Stage 4 (Advice)'],
  [
    ['Duplicate lab code', '500 generic', '500 + SQL + 71 lines', '500 generic', '<b>409</b> /duplicate'],
    ['Unknown labId = 99', '500 generic', '500 + file:line 42', '500 generic', '<b>404</b> + labId: 99'],
    ['Invalid booking body', '400 no fields', '400 + binding dump', '400 problem+json', '<b>400</b> + errors[3]'],
    ['SQL typo (/labs/stats)', '500 generic', '500 + SQL + stack', '500 generic', '<b>500</b> + errorId'],
  ],
  { crit: true, co: 19, hl: [0, 3] },
)}
${box('The goal', 'Help mobile/web clients and support teams — while revealing <b>nothing</b> useful to an attacker.', 'lam')}`,
  },

  /* 5. Stage 1 — Spring Boot's default */
  {
    t: "Stage 1 — Spring Boot's default",
    body: `
${java(`// Business exception: knows nothing about HTTP
public class LabNotFoundException extends RuntimeException {
    private final long labId;
    public LabNotFoundException(long labId) {
        super("Lab " + labId + " không tồn tại"); this.labId = labId;
    }
    public long labId() { return labId; }
}`, { sm: true, hl: [2, 5] })}
${term(`$ curl -i -X POST localhost:41870/labs -H 'Content-Type: application/json' -d '{"code":"IOT-01",…}'
HTTP/1.1 500 · Content-Type: application/json
{"timestamp":"2026-11-18T22:47:07.925Z","status":500,"error":"Internal Server Error","path":"/labs"}
$ curl -i -X POST localhost:41870/bookings … -d '{"labId":99,"studentName":"Lan",…}'
HTTP/1.1 500 · {"timestamp":"…","status":500,"error":"Internal Server Error","path":"/bookings"}
$ curl -i -X POST localhost:41870/bookings … -d '{"labId":1,"studentName":"","minutes":5,…}'
HTTP/1.1 400 · {"timestamp":"…","status":400,"error":"Bad Request","path":"/bookings"}`, { sm: true, hl: [2, 5, 7] })}
${box('Safe, but useless', `Every domain error — duplicate code, unknown lab, time clash, missing row — returns <b>500</b> from ${c('BasicErrorController')} (${c('/error')}), waking up on-call engineers. Validation 400 has no field list.`, 'do2')}`,
  },

  /* 6. Stage 2 — "just show me the error" */
  {
    t: 'Stage 2 — "just show me the error" (and what it leaks)',
    body: `
${sql(`java … --spring.web.error.include-message=always \\
       --spring.web.error.include-stacktrace=always --spring.web.error.include-binding-errors=always`, { lang: 'bash', sm: true })}
${term(`$ curl -i -X POST localhost:41870/labs … -d '{"code":"IOT-01","name":"Lab IoT 2"}'
HTTP/1.1 500 · Content-Type: application/json
{"status":500,"error":"Internal Server Error","path":"/labs",
 "message":"PreparedStatementCallback; SQL [INSERT INTO labs(code, name) VALUES (?, ?) RETURNING id];
            ERROR: duplicate key value violates unique constraint \\"labs_code_key\\"
            Detail: Key (code)=(IOT-01) already exists.",
 "trace":"org.springframework.dao.DuplicateKeyException: … (full trace: 6,495 chars, 71 lines)"}
$ curl -i -X POST localhost:41870/bookings … -d '{"labId":99,…}'
 … "trace":"…LabNotFoundException … at LabController.book(LabController.java:42) … (4,160 chars, 46 lines)"`, { sm: true, hl: [4, 5, 7, 9] })}
${two(
  box('What a stranger just learned', `Exact SQL, table & columns, constraint ${c('labs_code_key')}, existing key, PostgreSQL wording, library, package, file & line 42 — <b>OWASP API Top 10</b> info disclosure.`, 'do2'),
  box('Spring Boot 4 key change', `Keys moved to ${c('spring.web.error.*')}. Old ${c('server.error.include-*')} keys are <b>silently ignored</b>. Keep traces strictly on dev machines.`, 'lam'),
)}`,
  },

  /* 7. Stage 3 — RFC 9457 with one property */
  {
    t: 'Stage 3 — RFC 9457 with one property',
    body: `
${sql(`spring.mvc.problemdetails.enabled=true`, { lang: 'properties' })}
${two(
  cot(
    box('Changed → application/problem+json', `Spring MVC exceptions (400, 404, 405, 415) and ${c('ResponseStatusException')} (410):`, 'xanh'),
    term(`# Invalid booking (400)
Content-Type: application/problem+json
{"detail":"Invalid request content.",
 "instance":"/bookings","status":400,…}

# DELETE /labs/1 (405)
{"detail":"Method 'DELETE' is not supported.",
 "instance":"/labs/1","status":405,…}

# GET /labs/2/archive (410)
{"detail":"Lab 2 đã ngừng nhận đặt lịch",
 "instance":"/labs/2/archive","status":410,…}`, { sm: true, hl: [2, 3] }),
  ),
  cot(
    box('Unchanged → still plain 500', 'Our domain exceptions and SQL/DB errors are untouched:', 'do2'),
    term(`# Duplicate code IOT-01 (POST /labs)
HTTP/1.1 500 · Content-Type: application/json
{"status":500,"error":"Internal Server Error",
 "path":"/labs",…}

# Unknown labId 99 (POST /bookings)
HTTP/1.1 500 · Content-Type: application/json
{"status":500,"error":"Internal Server Error",
 "path":"/bookings",…}

# Time clash & GET /labs/99 & /labs/stats
→ all still plain 500 JSON`, { sm: true, hl: [2, 7] }),
  ),
)}`,
  },

  /* 8. Anatomy of RFC 9457 ProblemDetail */
  {
    t: 'Anatomy of RFC 9457 ProblemDetail',
    body: `
${problemAnatomy()}
${box('Contract rule', `Programs branch on ${c('type')} and ${c('status')}; humans read ${c('title')} and ${c('detail')}. Default ${c('type')} is ${c('about:blank')} (omitted when only the status matters).`, 'xanh')}`,
  },

  /* 9. Stage 4 architecture */
  {
    t: 'Stage 4 — one @RestControllerAdvice for the API',
    body: `
${adviceFlow()}
${two(
  box('Extend ResponseEntityExceptionHandler', 'Already maps <b>~20 Spring MVC exceptions</b> to ProblemDetail. Override only what you want to enrich (like validation).', 'xanh'),
  box('Keep business exceptions HTTP-free', `${c('LabNotFoundException')} knows nothing about 404 — so services can be reused in cron jobs or queue listeners.`, 'lam'),
)}`,
  },

  /* 10. Stage 4 (1/3) — Validation errors */
  {
    t: 'Stage 4 (1/3) — Enriching 400 validation errors',
    body: `
${java(`record FieldProblem(String field, String message) { }
@Override
protected ResponseEntity<Object> handleMethodArgumentNotValid(
        MethodArgumentNotValidException ex, HttpHeaders h, HttpStatusCode st, WebRequest req) {
    ProblemDetail pd = ex.updateAndGetBody(getMessageSource(), LocaleContextHolder.getLocale());
    pd.setType(URI.create(BASE + "validation"));
    List<FieldProblem> errors = ex.getBindingResult().getFieldErrors().stream()
        .map(fe -> new FieldProblem(fe.getField(), fe.getDefaultMessage()))
        .sorted(Comparator.comparing(FieldProblem::field)).toList();
    pd.setProperty("errors", errors);
    return handleExceptionInternal(ex, pd, h, st, req);
}`, { sm: true, hl: [1, 5, 8, 10] })}
${term(`HTTP/1.1 400 · Content-Type: application/problem+json
{"detail":"Invalid request content.","instance":"/bookings","status":400,"title":"Bad Request",
 "type":"https://labflow.cuongthai.com/problems/validation",
 "errors":[{"field":"minutes","message":"must be greater than or equal to 30"}, … (3 fields)]}`, { sm: true, hl: [3, 4] })}
${box('Never echo rejected values', `Returning the rejected input leaks passwords or turns ${c('<script>')} into an <b>XSS vector</b> if a front-end renders it.`, 'do2')}`,
  },

  /* 11. Stage 4 (2/3) — Domain & DB exceptions */
  {
    t: 'Stage 4 (2/3) — Domain & database exceptions',
    body: `
${two(
  java(`@ExceptionHandler(LabNotFoundException.class)
ProblemDetail labNotFound(LabNotFoundException ex) {
  var pd = ProblemDetail.forStatusAndDetail(
      HttpStatus.NOT_FOUND, ex.getMessage());
  pd.setType(URI.create(BASE + "lab-not-found"));
  pd.setTitle("Lab không tồn tại");
  pd.setProperty("labId", ex.labId());
  return pd;
}
// Same pattern: BookingConflictException → 409
// type: .../booking-conflict + conflictingBookingId`, { sm: true, hl: [5, 7] }),
  java(`@ExceptionHandler(DuplicateKeyException.class)
ProblemDetail duplicate(DuplicateKeyException ex) {
  var pd = ProblemDetail.forStatusAndDetail(
      HttpStatus.CONFLICT, "Mã lab đã tồn tại");
  pd.setType(URI.create(BASE + "duplicate"));
  pd.setTitle("Trùng dữ liệu");
  return pd; // NEVER ex.getMessage() (has SQL!)
}
@ExceptionHandler(EmptyResultDataAccessException.class)
ProblemDetail notFound(
    EmptyResultDataAccessException ex) {
  return ProblemDetail.forStatusAndDetail(
      HttpStatus.NOT_FOUND, "Không tìm thấy");
}`, { sm: true, hl: [4, 7] }),
)}
${term(`409 · {"detail":"Mã lab đã tồn tại","instance":"/labs","type":"…/duplicate",…}
404 · {"detail":"Lab 99 không tồn tại","instance":"/bookings","type":"…/lab-not-found","labId":99}
409 · {"detail":"Trùng giờ với lượt đặt 1","type":"…/booking-conflict","conflictingBookingId":1,…}`, { sm: true, hl: [2, 3] })}
${box('Actionable extensions', `With ${c('conflictingBookingId')}, the UI can offer a "View existing booking" button without parsing Vietnamese text.`, 'xanh')}`,
  },

  /* 12. Stage 4 (3/3) — Catch-all 500 + errorId */
  {
    t: 'Stage 4 (3/3) — Catch-all 500 with errorId',
    body: `
${two(
  java(`@ExceptionHandler(Exception.class)
ProblemDetail unexpected(Exception ex) {
  String errorId = UUID.randomUUID().toString()
      .substring(0, 8);
  log.error("errorId={} lỗi không lường trước",
      errorId, ex);
  var pd = ProblemDetail.forStatusAndDetail(
      HttpStatus.INTERNAL_SERVER_ERROR,
      "Có lỗi phía máy chủ. Gửi mã lỗi này…");
  pd.setType(URI.create(BASE + "internal"));
  pd.setProperty("errorId", errorId);
  return pd;
}`, { sm: true, hl: [3, 5, 11] }),
  errorIdLoop(),
  'r64',
)}
${term(`$ curl -i localhost:41870/labs/stats   # report query has typo "stauts"
HTTP/1.1 500 · Content-Type: application/problem+json
{"detail":"Có lỗi phía máy chủ. Gửi mã lỗi này cho bộ phận hỗ trợ.","instance":"/labs/stats",
 "status":500,"title":"Internal Server Error","type":"…/internal","errorId":"781404e3"}
# Server log (never sent to client):
ERROR 1 --- [nio-8080-exec-4] c.c.c5.v52.GlobalErrors : errorId=781404e3 lỗi không lường trước
org.springframework.jdbc.BadSqlGrammarException: … [SELECT … FROM bookings WHERE stauts = 'ACTIVE']`, { sm: true, hl: [4, 6] })}`,
  },

  /* 13. All 10 requests compared */
  {
    t: 'All 10 requests: Stage 1 → Stage 3 → Stage 4',
    body: `
${bang(
  ['Request', 'Stage 1 (Default)', 'Stage 3 (1 prop)', 'Stage 4 (GlobalErrors)'],
  [
    [`${c('POST /labs')} (duplicate code)`, '500 plain', '500 plain', '<b>409</b> problem+json · /duplicate'],
    [`${c('POST /bookings')} (lab 99)`, '500 plain', '500 plain', '<b>404</b> problem+json · labId: 99'],
    [`${c('POST /bookings')} (bad fields)`, '400 no fields', '400 problem', '<b>400</b> problem+json · errors[3]'],
    [`${c('POST /bookings')} (time clash)`, '500 plain', '500 plain', '<b>409</b> problem+json · conflictingBookingId'],
    [`${c('GET /labs/99')} (empty row)`, '500 plain', '500 plain', '<b>404</b> problem+json'],
    [`${c('DELETE')} · bad JSON · ${c('/khong-co')}`, '405 / 400 / 404', '405/400/404 problem', '<b>405 / 400 / 404</b> (Spring built-in)'],
    [`${c('GET /labs/2/archive')}`, '410 plain', '410 problem', '<b>410</b> (ResponseStatusException)'],
    [`${c('GET /labs/stats')} (SQL typo)`, '500 plain', '500 plain', '<b>500</b> problem+json · errorId: 781404e3'],
  ],
  { crit: true, co: 18, hl: [0, 1, 2, 3, 7] },
)}
${box('Consistent contract', `Every single failure returns ${c('application/problem+json')} — 4xx for client/business issues, 500 strictly for server bugs.`, 'xanh')}`,
  },

  /* 14. Messages in the user's language */
  {
    t: "Messages in the user's language (i18n)",
    body: `
${sql(`# messages_vi.properties (read by ResponseEntityExceptionHandler via MessageSource)
problemDetail.title.org.springframework.web.bind.MethodArgumentNotValidException=Dữ liệu không hợp lệ
problemDetail.org.springframework.web.bind.MethodArgumentNotValidException=\\
  Dữ liệu gửi lên có lỗi ở các trường trong errors.`, { lang: 'properties', sm: true })}
${term(`$ curl -i -X POST localhost:41870/bookings -H 'Content-Type: application/json' -H 'Accept-Language: vi' \\
  -d '{"labId":1,"studentName":"","startAt":"2020-01-15T08:00:00","minutes":5}'
HTTP/1.1 400 · Content-Type: application/problem+json
{"detail":"Dữ liệu gửi lên có lỗi ở các trường trong errors.","instance":"/bookings","status":400,
 "title":"Dữ liệu không hợp lệ","type":"https://labflow.cuongthai.com/problems/validation",
 "errors":[{"field":"minutes","message":"phải lớn hơn hoặc bằng 30"},
           {"field":"startAt","message":"phải là thời điểm trong tương lai"},
           {"field":"studentName","message":"không được để trống"}]}`, { sm: true, hl: [5, 6] })}
${two(
  box('Translated for humans', `${c('title')}, ${c('detail')}, and field ${c('message')} follow ${c('Accept-Language')} (using ${c('messages_vi.properties')} from lesson 5.1).`, 'xanh'),
  box('English for programs', `${c('type')} URIs and ${c('errors[].field')} names stay in English — code switches on them, never on prose.`, 'lam'),
)}`,
  },

  /* 15. Common pitfalls (vsd) */
  {
    t: 'Common error-handling traps',
    body: `
${vsd(
  `<ul style="font-size:20px">
<li>Returning ${c('ex.getMessage()')} from DB/library exceptions → leaks SQL &amp; constraint names</li>
<li>Echoing rejected values in ${c('errors[]')} → exposes passwords or creates XSS</li>
<li>Letting business failures return <b>500</b> → triggers false retries &amp; 3 AM pages</li>
<li>Skipping ${c('ResponseEntityExceptionHandler')} → breaks ~20 built-in Spring MVC errors</li>
</ul>`,
  `<ul style="font-size:20px">
<li>Write fixed, human-written ${c('detail')} messages for DB and library errors</li>
<li>Return only ${c('{ field, message }')} — never the rejected input</li>
<li>Map business rules to <b>404 / 409 / 400</b>; reserve <b>500</b> + ${c('errorId')} for bugs</li>
<li>Extend ${c('ResponseEntityExceptionHandler')} and override only what you enrich</li>
</ul>`,
)}
${box('Spring Boot 4 config trap', `Remember: ${c('server.error.include-*')} is silently ignored in Spring Boot 4. The new keys are ${c('spring.web.error.include-*')} — and must only be enabled in a local profile.`, 'do2')}`,
  },

  /* 16. Hacker corner — Equifax 2017 */
  {
    t: 'Hacker corner — error paths are attack surface',
    body: `
${icards([
  [icoEye, '1 · Leaking (info disclosure)', 'Stage 2 SQL &amp; constraints aid SQLi; stack lines reveal CVEs; "no such user" vs "wrong password" enables account enumeration (Ch. 9).'],
  [icoZap, '2 · Executing (injection)', 'Error handlers are tested least yet face the most hostile input. Feeding user text into an interpreter turns an error into RCE.'],
], 2, { fs: 18 })}
${equifaxSvg()}
${box('How to prevent it', `One central handler · fixed ${c('detail')} text · never echo library ${c('ex.getMessage()')} · never evaluate messages containing user input · stack traces local-only · patch frameworks fast. <b>Lesson 5.3</b> shows the same bug in Bean Validation (Netflix Conductor, 2020).`, 'xanh')}`,
  },

  /* 17. Compared with Node.js (Express 5) */
  {
    t: 'Compared with Node.js (Express 5)',
    body: `
${two(
  js(`// Express 5: async errors auto-forward here
app.use((err, req, res, next) => { // 4 args
  const pd = err instanceof LabNotFound
    ? { type: BASE + 'lab-not-found', status: 404,
        detail: err.message, labId: err.labId }
    : err.type === 'entity.parse.failed'
      ? { title: 'Bad Request', status: 400 }
      : { title: 'Internal Error', status: 500 };
  res.status(pd.status)
     .type('application/problem+json')
     .json({ ...pd, instance: req.originalUrl });
});`, { sm: true, hl: [2, 10] }),
  term(`# Default (no NODE_ENV=production):
HTTP/1.1 500 · text/html
<pre>Error: column "stauts" does not exist
  at file:///w/err.mjs:9:40 …</pre>
# With NODE_ENV=production:
HTTP/1.1 500 · <pre>Internal Server Error</pre>
# With 4-arg ProblemDetail middleware:
HTTP/1.1 404 · application/problem+json
{"type":"…/lab-not-found","status":404,
 "labId":99,"instance":"/labs/99",…}`, { sm: true, title: 'Express 5.3 · Node 22', hl: [3, 8] }),
)}
${bang(
  ['Aspect', 'Spring Boot 4', 'Express 5 (Node 22)'],
  [
    ['Default error output', 'Safe JSON (no trace), all domain errors 500', `HTML stack trace by default (until ${c('NODE_ENV=production')})`],
    ['Central error handler', `${c('@RestControllerAdvice')} + ${c('ResponseEntityExceptionHandler')}`, `4-arg middleware ${c('(err, req, res, next)')}`],
    ['Built-in 405 / 400 / JSON', '<b>~20 mappings free</b> via base class', `You check manually (e.g. ${c('entity.parse.failed')})`],
  ],
  { crit: true, co: 17 },
)}`,
  },

  /* 18. In real life, at work & in interviews */
  {
    t: 'In real life, at work & in interviews',
    body: `
${statusTree()}
${icards([
  [icoCode, 'Front-end contract', `React binds ${c('errors[].field')} to inputs and switches on ${c('type')} URI (OpenAPI Ch. 12). Copy edits never break UI.`],
  [icoBell, 'Alerting & on-call', `4xx = client issue; 5xx = wake our team. One ${c('grep 781404e3')} finds the exact SQL stack trace (Ch. 15 adds trace IDs).`],
  [icoMic, 'Interview trap', `${c('@RestControllerAdvice')} sees handler exceptions only — servlet filter / pre-dispatch errors go to ${c('/error')} (Lesson 4.4).`],
], 3, { fs: 18 })}`,
  },

  /* 19. Practice exercise */
  {
    t: 'Exercise: handle a lab under maintenance',
    body: `
${two(
  steps([
    `Add business exception ${c('LabClosedException(labId, reopenDate)')} when booking a lab under maintenance.`,
    `Map it to the right status, ${c('type')} ${c('/lab-closed')}, and ${c('reopenDate')} so the UI can suggest a date.`,
    `Verify an unexpected ${c('NullPointerException')} in the same endpoint still exposes only ${c('errorId')}.`,
  ]),
  java(`@ExceptionHandler(LabClosedException.class)
ProblemDetail labClosed(LabClosedException ex) {
  var pd = ProblemDetail.forStatusAndDetail(
      HttpStatus.CONFLICT,
      "Lab " + ex.labId() + " đang bảo trì");
  pd.setType(URI.create(BASE + "lab-closed"));
  pd.setTitle("Lab đang bảo trì");
  pd.setProperty("reopenDate", ex.reopenDate());
  return pd; // LocalDate → "2030-02-01"
}`, { sm: true, hl: [4, 6, 8] }),
  'r46',
)}
${box('Why 409 (not 503) — and why NPE needs no extra code', `<b>409 Conflict</b> fits because the request is valid but clashes with <i>this</i> lab's state (<b>503</b> would claim the whole API is down). The catch-all ${c('@ExceptionHandler(Exception.class)')} already catches and logs the NPE with an ${c('errorId')}.`, 'xanh')}`,
  },

  /* 20. Check yourself */
  {
    t: 'Check yourself',
    to: true,
    giua: true,
    body: `
<ol>
<li>Why should ${c('@RestControllerAdvice')} extend ${c('ResponseEntityExceptionHandler')} — and which exceptions still bypass it?</li>
<li>Why must you never return ${c('ex.getMessage()')} from a database or library exception to the client?</li>
<li>What are the five standard RFC 9457 ${c('ProblemDetail')} fields, and which one should front-end code switch on?</li>
</ol>
${box('Answers', `1) It maps ~20 Spring MVC exceptions (400, 405, 415…) to ProblemDetail automatically; exceptions in servlet filters or before dispatch still skip advice and go to ${c('/error')}. 2) It can leak SQL, constraint names, internal packages, or change across versions. 3) ${c('type')}, ${c('title')}, ${c('status')}, ${c('detail')}, ${c('instance')} (plus extensions) — front-end code switches on ${c('type')}.`, 'xanh')}`,
  },

  /* 21. Summary */
  {
    t: 'Summary',
    to: true,
    giua: true,
    body: `
<ul>
<li>Default Boot turns domain errors into <b>500</b>; enabling traces leaks SQL, ${c('labs_code_key')}, and 6,495 chars of stack</li>
<li>${c('spring.mvc.problemdetails.enabled=true')} gives <b>RFC 9457</b> (${c('application/problem+json')}) for Spring MVC errors only</li>
<li>One ${c('@RestControllerAdvice')} adds field errors (no rejected values), domain <b>404/409</b> with custom ${c('type')} + extensions, translated messages, and a safe <b>500</b> + ${c('errorId')}</li>
<li>Error paths face hostile input: fixed ${c('detail')}, never evaluate it (<b>Equifax 2017</b>)</li>
<li>Next: <b>5.3 — Custom Bean Validation</b> (and the Netflix Conductor 2020 injection bug)</li>
</ul>
${box('Go deeper', '<b>rfc-editor.org/rfc/rfc9457</b> · Spring Error Responses · Lab 5 on <b>cuongthai.com</b>', 'lam')}`,
  },
]);
