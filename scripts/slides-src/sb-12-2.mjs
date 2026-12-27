/**
 * sb-12-2 — Spring Boot · Chapter 12 · Lesson 12.2 "Designing APIs frontend developers enjoy".
 * Source: ngu-canh/bai-web.html (LabFlow, Spring Boot 4.1.2, Spring Framework 7, Node.js 22.22.2, Chrome 150, tc netem).
 */
import {
  lamDeck, java, sql, term, bang, two, box, steps, icards, iconSvg, vsd, c,
} from './_sb-chung.mjs';

export const deck = {
  key: 'sb-12-2',
  code: 'SB 12.2',
  title: 'Designing APIs frontend developers enjoy',
  sub: 'Envelopes · paging & sort allow-lists · 1 + N · JS safe ints · time zones · 401 ProblemDetail · versioning',
};

/* SVG 1: Café menu analogy — bad multi-tap menu vs one-line screen-shaped menu. */
const cafeMenu = () => `<svg viewBox="0 0 1110 300" width="1110" height="300" font-family="Arial">
  <defs>
    <marker id="cmArr" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto">
      <path d="M0,0 L10,5 L0,10 z" fill="#b85a2b"/>
    </marker>
    <marker id="cmRed" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto">
      <path d="M0,0 L10,5 L0,10 z" fill="#c0392b"/>
    </marker>
  </defs>
  <rect x="10" y="8" width="515" height="284" rx="14" fill="#fdf0ee" stroke="#c0392b" stroke-width="3"/>
  <text x="267" y="42" text-anchor="middle" font-size="22" font-weight="800" fill="#a52a1d">Bad menu app — extra taps</text>

  <rect x="28" y="64" width="108" height="44" rx="8" fill="#fff" stroke="#c0392b" stroke-width="2"/>
  <text x="82" y="92" text-anchor="middle" font-size="17" font-weight="700" font-family="Menlo,monospace" fill="#333">DRK-01</text>
  <line x1="138" y1="86" x2="174" y2="86" stroke="#c0392b" stroke-width="2.5" marker-end="url(#cmRed)"/>
  <rect x="178" y="64" width="144" height="44" rx="8" fill="#fff" stroke="#e3a59c" stroke-width="2"/>
  <text x="250" y="92" text-anchor="middle" font-size="16" fill="#a52a1d" font-weight="700">tap 1 → name</text>
  <line x1="324" y1="86" x2="360" y2="86" stroke="#c0392b" stroke-width="2.5" marker-end="url(#cmRed)"/>
  <rect x="364" y="64" width="144" height="44" rx="8" fill="#fff" stroke="#e3a59c" stroke-width="2"/>
  <text x="436" y="92" text-anchor="middle" font-size="16" fill="#a52a1d" font-weight="700">tap 2 → price</text>

  <rect x="28" y="122" width="108" height="44" rx="8" fill="#fff" stroke="#c0392b" stroke-width="2"/>
  <text x="82" y="150" text-anchor="middle" font-size="17" font-weight="700" font-family="Menlo,monospace" fill="#333">DRK-02</text>
  <line x1="138" y1="144" x2="174" y2="144" stroke="#c0392b" stroke-width="2.5" marker-end="url(#cmRed)"/>
  <rect x="178" y="122" width="144" height="44" rx="8" fill="#fff" stroke="#e3a59c" stroke-width="2"/>
  <text x="250" y="150" text-anchor="middle" font-size="16" fill="#a52a1d" font-weight="700">tap 1 → name</text>
  <line x1="324" y1="144" x2="360" y2="144" stroke="#c0392b" stroke-width="2.5" marker-end="url(#cmRed)"/>
  <rect x="364" y="122" width="144" height="44" rx="8" fill="#fff" stroke="#e3a59c" stroke-width="2"/>
  <text x="436" y="150" text-anchor="middle" font-size="16" fill="#a52a1d" font-weight="700">tap 2 → price</text>

  <rect x="28" y="180" width="108" height="44" rx="8" fill="#fff" stroke="#c0392b" stroke-width="2"/>
  <text x="82" y="208" text-anchor="middle" font-size="17" font-weight="700" font-family="Menlo,monospace" fill="#333">DRK-03</text>
  <text x="342" y="208" text-anchor="middle" font-size="18" font-weight="700" fill="#a52a1d">…more round trips per item</text>

  <text x="267" y="266" text-anchor="middle" font-size="17" font-weight="700" fill="#a52a1d">Quick on shop Wi-Fi — painful on a bus</text>

  <line x1="534" y1="150" x2="574" y2="150" stroke="#b85a2b" stroke-width="4" marker-end="url(#cmArr)"/>

  <rect x="585" y="8" width="515" height="284" rx="14" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="3"/>
  <text x="842" y="42" text-anchor="middle" font-size="22" font-weight="800" fill="#1f6b40">Good menu app — shaped for the screen</text>

  <rect x="615" y="64" width="455" height="46" rx="9" fill="#fff" stroke="#2f7d4f" stroke-width="2"/>
  <text x="635" y="93" font-size="18" font-weight="700" fill="#262626">Iced Latte</text>
  <text x="845" y="93" text-anchor="middle" font-size="17" fill="#555">Size M</text>
  <text x="1050" y="93" text-anchor="end" font-size="18" font-weight="800" fill="#1f6b40">45,000 đ</text>

  <rect x="615" y="122" width="455" height="46" rx="9" fill="#fff" stroke="#2f7d4f" stroke-width="2"/>
  <text x="635" y="151" font-size="18" font-weight="700" fill="#262626">Cold Brew</text>
  <text x="845" y="151" text-anchor="middle" font-size="17" fill="#555">Size L</text>
  <text x="1050" y="151" text-anchor="end" font-size="18" font-weight="800" fill="#1f6b40">55,000 đ</text>

  <rect x="615" y="180" width="455" height="46" rx="9" fill="#fff" stroke="#2f7d4f" stroke-width="2"/>
  <text x="635" y="209" font-size="18" font-weight="700" fill="#262626">Matcha Oat</text>
  <text x="845" y="209" text-anchor="middle" font-size="17" fill="#555">Size M</text>
  <text x="1050" y="209" text-anchor="end" font-size="18" font-weight="800" fill="#1f6b40">50,000 đ</text>

  <text x="842" y="266" text-anchor="middle" font-size="17" font-weight="700" fill="#1f6b40">Drink, size &amp; price on one line — 1 request</text>
</svg>`;

/* SVG 2: Real latency measurements for 1+N sequential, 1+N parallel, and 1 merged endpoint. */
const barChart1N = () => {
  const maxMs = 2020, x0 = 225, maxW = 630;
  const bw = (ms) => Math.max(8, Math.round((ms / maxMs) * maxW));
  const groups = [
    {
      y: 52, title: 'Node.js', sub: 'same machine (0 ms)',
      bars: [
        { ms: 288.5, lbl: '288.5 ms', m: '#c0392b' },
        { ms: 73.4, lbl: '73.4 ms', m: '#e08a1e' },
        { ms: 12.0, lbl: '12.0 ms', m: '#2f7d4f' },
      ],
    },
    {
      y: 148, title: 'Node.js', sub: '+80 ms (tc netem)',
      bars: [
        { ms: 1882.0, lbl: '1,882.0 ms', m: '#c0392b' },
        { ms: 212.7, lbl: '212.7 ms', m: '#e08a1e' },
        { ms: 87.0, lbl: '87.0 ms', m: '#2f7d4f' },
      ],
    },
    {
      y: 244, title: 'Chrome 150', sub: '+80 ms (tc netem)',
      bars: [
        { ms: 2020, lbl: '2,020 ms', m: '#c0392b' },
        { ms: 549, lbl: '549 ms  ← 6-conn cap', m: '#e08a1e' },
        { ms: 91, lbl: '91 ms  (22× faster!)', m: '#2f7d4f' },
      ],
    },
  ];
  let s = `<svg viewBox="0 0 1110 336" width="1110" height="336" font-family="Arial">`;
  s += `<rect x="225" y="6" width="18" height="18" rx="4" fill="#c0392b"/><text x="250" y="21" font-size="16" font-weight="700" fill="#a52a1d">A. 1 + N sequential (21 req)</text>`;
  s += `<rect x="510" y="6" width="18" height="18" rx="4" fill="#e08a1e"/><text x="535" y="21" font-size="16" font-weight="700" fill="#b85a2b">B. 1 + N parallel (21 req)</text>`;
  s += `<rect x="780" y="6" width="18" height="18" rx="4" fill="#2f7d4f"/><text x="805" y="21" font-size="16" font-weight="700" fill="#1f6b40">C. 1 merged endpoint (1 req)</text>`;
  s += `<line x1="${x0}" y1="42" x2="${x0}" y2="330" stroke="#bfbfbf" stroke-width="2"/>`;
  groups.forEach((g, idx) => {
    if (idx > 0) s += `<line x1="10" y1="${g.y - 10}" x2="1095" y2="${g.y - 10}" stroke="#eee" stroke-width="1.5"/>`;
    s += `<text x="${x0 - 16}" y="${g.y + 32}" text-anchor="end" font-size="20" font-weight="800" fill="#333">${g.title}</text>`;
    s += `<text x="${x0 - 16}" y="${g.y + 56}" text-anchor="end" font-size="16" fill="#666">${g.sub}</text>`;
    g.bars.forEach((b, j) => {
      const by = g.y + j * 27, w = bw(b.ms);
      s += `<rect x="${x0 + 2}" y="${by}" width="${w}" height="21" rx="4" fill="${b.m}"/>`;
      s += `<text x="${x0 + w + 12}" y="${by + 16}" font-size="16" font-weight="700" fill="${b.m}">${b.lbl}</text>`;
    });
  });
  return s + '</svg>';
};

/* SVG 3: Chrome HTTP/1.1 6-connection limit queuing 21 requests in 4 waves vs 1 merged endpoint. */
const chromeWaterfall = () => `<svg viewBox="0 0 1110 315" width="1110" height="315" font-family="Arial">
  <defs>
    <marker id="cwArr" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto">
      <path d="M0,0 L10,5 L0,10 z" fill="#e08a1e"/>
    </marker>
  </defs>
  <rect x="10" y="6" width="1090" height="212" rx="12" fill="#fffaf5" stroke="#e08a1e" stroke-width="2.5"/>
  <text x="30" y="35" font-size="19" font-weight="800" fill="#b85a2b">B. Chrome HTTP/1.1 parallel — max 6 connections/origin → 21 requests queue in 4 waves</text>

  <text x="148" y="78" text-anchor="end" font-size="17" font-weight="700" fill="#336791">Initial list</text>
  <rect x="160" y="52" width="195" height="38" rx="7" fill="#336791"/>
  <text x="257" y="77" text-anchor="middle" font-size="16" font-weight="700" fill="#fff">GET /bookings/mine</text>

  <path d="M257,92 L257,150 L360,150" fill="none" stroke="#e08a1e" stroke-width="2.5" stroke-dasharray="5 4" marker-end="url(#cwArr)"/>
  <text x="257" y="176" text-anchor="middle" font-size="16" font-weight="700" fill="#b85a2b">then 20 lab calls</text>

  <text x="148" y="142" text-anchor="end" font-size="17" font-weight="700" fill="#b85a2b">6 browser</text>
  <text x="148" y="164" text-anchor="end" font-size="17" font-weight="700" fill="#b85a2b">conn slots</text>

  <rect x="365" y="106" width="152" height="88" rx="9" fill="#e08a1e" fill-opacity=".18" stroke="#e08a1e" stroke-width="2.5"/>
  <text x="441" y="133" text-anchor="middle" font-size="18" font-weight="800" fill="#b85a2b">Wave 1</text>
  <text x="441" y="157" text-anchor="middle" font-size="16" fill="#404040">6 lab reqs</text>
  <text x="441" y="180" text-anchor="middle" font-size="16" fill="#666">conns 1–6</text>

  <rect x="527" y="106" width="152" height="88" rx="9" fill="#e08a1e" fill-opacity=".24" stroke="#e08a1e" stroke-width="2.5"/>
  <text x="603" y="133" text-anchor="middle" font-size="18" font-weight="800" fill="#b85a2b">Wave 2</text>
  <text x="603" y="157" text-anchor="middle" font-size="16" fill="#404040">6 lab reqs</text>
  <text x="603" y="180" text-anchor="middle" font-size="16" fill="#666">waited</text>

  <rect x="689" y="106" width="152" height="88" rx="9" fill="#e08a1e" fill-opacity=".30" stroke="#e08a1e" stroke-width="2.5"/>
  <text x="765" y="133" text-anchor="middle" font-size="18" font-weight="800" fill="#b85a2b">Wave 3</text>
  <text x="765" y="157" text-anchor="middle" font-size="16" fill="#404040">6 lab reqs</text>
  <text x="765" y="180" text-anchor="middle" font-size="16" fill="#666">waited</text>

  <rect x="851" y="106" width="122" height="88" rx="9" fill="#fdf0ee" stroke="#c0392b" stroke-width="2.5"/>
  <text x="912" y="133" text-anchor="middle" font-size="18" font-weight="800" fill="#c0392b">Wave 4</text>
  <text x="912" y="157" text-anchor="middle" font-size="16" fill="#404040">2 reqs</text>
  <text x="912" y="180" text-anchor="middle" font-size="16" font-weight="800" fill="#c0392b">done</text>

  <text x="1035" y="156" text-anchor="middle" font-size="22" font-weight="800" fill="#c0392b">549 ms</text>

  <rect x="10" y="232" width="1090" height="76" rx="12" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="148" y="276" text-anchor="end" font-size="18" font-weight="800" fill="#1f6b40">C. Merged</text>
  <rect x="160" y="248" width="286" height="44" rx="8" fill="#2f7d4f"/>
  <text x="303" y="276" text-anchor="middle" font-size="16" font-weight="700" fill="#fff">1 request (bookings + labName)</text>
  <text x="466" y="276" font-size="18" font-weight="800" fill="#1f6b40">91 ms — 1 round trip (6× vs parallel · 22× vs sequential)</text>
</svg>`;

/* SVG 4: Java 64-bit long vs JavaScript 53-bit MAX_SAFE_INTEGER ruler. */
const safeIntRuler = () => `<svg viewBox="0 0 1110 185" width="1110" height="185" font-family="Arial">
  <text x="10" y="45" font-size="19" font-weight="800" fill="#336791">Java long</text>
  <rect x="145" y="20" width="950" height="38" rx="8" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <text x="620" y="45" text-anchor="middle" font-size="17" font-weight="700" fill="#245077">64-bit signed integer · exact up to 9.2 × 10¹⁸</text>

  <text x="10" y="106" font-size="19" font-weight="800" fill="#1f6b40">JS number</text>
  <rect x="145" y="80" width="615" height="38" rx="8" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="452" y="105" text-anchor="middle" font-size="16" font-weight="700" fill="#1f6b40">53-bit exact · MAX_SAFE_INTEGER = 9,007,199,254,740,991 (2⁵³ − 1)</text>

  <rect x="768" y="80" width="327" height="38" rx="8" fill="#fdf0ee" stroke="#c0392b" stroke-width="2.5"/>
  <text x="931" y="105" text-anchor="middle" font-size="16" font-weight="800" fill="#c0392b">Silent rounding (Snowflake/TSID)</text>

  <line x1="764" y1="62" x2="764" y2="142" stroke="#c0392b" stroke-width="2.5" stroke-dasharray="6 4"/>
  <text x="145" y="164" font-size="17" fill="#555">Safe integer range (identity ids)</text>
  <text x="764" y="164" text-anchor="middle" font-size="18" font-weight="800" font-family="Menlo,monospace" fill="#c0392b">9007199254740993 → 9007199254740992</text>
</svg>`;

/* SVG 5: LocalDateTime 7-hour drift vs OffsetDateTime consistent instant. */
const timeShift = () => `<svg viewBox="0 0 1110 198" width="1110" height="198" font-family="Arial">
  <rect x="10" y="6" width="530" height="186" rx="12" fill="#fdf0ee" stroke="#c0392b" stroke-width="2.5"/>
  <text x="275" y="34" text-anchor="middle" font-size="19" font-weight="800" fill="#a52a1d">LocalDateTime (no offset)</text>
  <rect x="105" y="45" width="340" height="32" rx="6" fill="#fff" stroke="#e3a59c" stroke-width="2"/>
  <text x="275" y="67" text-anchor="middle" font-size="17" font-weight="700" font-family="Menlo,monospace" fill="#333">"2026-11-25T09:00:00"</text>
  <text x="28" y="112" font-size="16" font-family="Menlo,monospace" fill="#333">Hanoi  (+07) → 02:00:00.000Z</text>
  <text x="28" y="142" font-size="16" font-family="Menlo,monospace" font-weight="700" fill="#c0392b">London (+00) → 09:00:00.000Z</text>
  <rect x="378" y="96" width="144" height="52" rx="8" fill="#c0392b"/>
  <text x="450" y="118" text-anchor="middle" font-size="17" font-weight="800" fill="#fff">7 hours</text>
  <text x="450" y="140" text-anchor="middle" font-size="17" font-weight="800" fill="#fff">apart!</text>
  <text x="275" y="177" text-anchor="middle" font-size="16" fill="#a52a1d">Browser guesses using the laptop’s time zone</text>

  <rect x="570" y="6" width="530" height="186" rx="12" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="835" y="34" text-anchor="middle" font-size="19" font-weight="800" fill="#1f6b40">OffsetDateTime (offset included)</text>
  <rect x="655" y="45" width="360" height="32" rx="6" fill="#fff" stroke="#9fd0b2" stroke-width="2"/>
  <text x="835" y="67" text-anchor="middle" font-size="17" font-weight="700" font-family="Menlo,monospace" fill="#333">"2026-11-25T09:00:00+07:00"</text>
  <text x="588" y="112" font-size="16" font-family="Menlo,monospace" fill="#1f6b40">Hanoi  (+07) → 02:00:00.000Z</text>
  <text x="588" y="142" font-size="16" font-family="Menlo,monospace" fill="#1f6b40">London (+00) → 02:00:00.000Z</text>
  <rect x="938" y="96" width="144" height="52" rx="8" fill="#2f7d4f"/>
  <text x="1010" y="118" text-anchor="middle" font-size="17" font-weight="800" fill="#fff">Exact same</text>
  <text x="1010" y="140" text-anchor="middle" font-size="17" font-weight="800" fill="#fff">instant</text>
  <text x="835" y="177" text-anchor="middle" font-size="16" fill="#1f6b40">Offset removes every guess across time zones</text>
</svg>`;

/* SVG 6: Spring Security Filter Chain short-circuiting 401 before @RestControllerAdvice. */
const filterTrap = () => `<svg viewBox="0 0 1110 190" width="1110" height="190" font-family="Arial">
  <defs>
    <marker id="ftArr" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto">
      <path d="M0,0 L10,5 L0,10 z" fill="#b85a2b"/>
    </marker>
    <marker id="ftRed" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto">
      <path d="M0,0 L10,5 L0,10 z" fill="#c0392b"/>
    </marker>
    <marker id="ftGrn" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto">
      <path d="M0,0 L10,5 L0,10 z" fill="#2f7d4f"/>
    </marker>
  </defs>
  <rect x="10" y="12" width="170" height="66" rx="10" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <text x="95" y="42" text-anchor="middle" font-size="18" font-weight="800" fill="#245077">React Client</text>
  <text x="95" y="64" text-anchor="middle" font-size="16" fill="#555">fetch() + JWT</text>
  <line x1="182" y1="45" x2="226" y2="45" stroke="#b85a2b" stroke-width="3" marker-end="url(#ftArr)"/>

  <rect x="232" y="12" width="268" height="66" rx="10" fill="#fff7ef" stroke="#e08a1e" stroke-width="3"/>
  <text x="366" y="41" text-anchor="middle" font-size="18" font-weight="800" fill="#b85a2b">Security Filter Chain</text>
  <text x="366" y="64" text-anchor="middle" font-size="16" fill="#555">checks token BEFORE MVC</text>
  <line x1="502" y1="45" x2="546" y2="45" stroke="#b85a2b" stroke-width="3" marker-end="url(#ftArr)"/>

  <rect x="552" y="12" width="212" height="66" rx="10" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <text x="658" y="41" text-anchor="middle" font-size="18" font-weight="800" fill="#245077">DispatcherServlet</text>
  <text x="658" y="64" text-anchor="middle" font-size="16" fill="#555">routes to handler</text>
  <line x1="766" y1="45" x2="810" y2="45" stroke="#b85a2b" stroke-width="3" marker-end="url(#ftArr)"/>

  <rect x="816" y="12" width="284" height="66" rx="10" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="958" y="41" text-anchor="middle" font-size="18" font-weight="800" fill="#1f6b40">Controller + Advice</text>
  <text x="958" y="64" text-anchor="middle" font-size="16" fill="#555">@RestControllerAdvice</text>

  <line x1="366" y1="80" x2="366" y2="112" stroke="#c0392b" stroke-width="3" marker-end="url(#ftRed)"/>
  <rect x="128" y="118" width="476" height="64" rx="10" fill="#fdf0ee" stroke="#c0392b" stroke-width="2.5"/>
  <text x="366" y="144" text-anchor="middle" font-size="18" font-weight="800" fill="#c0392b">401 Unauthorized · Content-Length: 0</text>
  <text x="366" y="169" text-anchor="middle" font-size="16" fill="#555">Never reaches advice → response.json() throws!</text>

  <line x1="958" y1="80" x2="958" y2="112" stroke="#2f7d4f" stroke-width="3" marker-end="url(#ftGrn)"/>
  <rect x="680" y="118" width="420" height="64" rx="10" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="890" y="144" text-anchor="middle" font-size="18" font-weight="800" fill="#1f6b40">400 / 404 ProblemDetail JSON</text>
  <text x="890" y="169" text-anchor="middle" font-size="16" fill="#555">Consistent { status, code, detail }</text>
</svg>`;

/* SVG 7: Peloton 2021 OWASP API3 (BOPLA) — hiding in UI vs filtering in backend DTO. */
const pelotonLeak = () => `<svg viewBox="0 0 1110 290" width="1110" height="290" font-family="Arial">
  <defs>
    <marker id="plRed" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto">
      <path d="M0,0 L10,5 L0,10 z" fill="#c0392b"/>
    </marker>
    <marker id="plGrn" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto">
      <path d="M0,0 L10,5 L0,10 z" fill="#2f7d4f"/>
    </marker>
    <marker id="plGray" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto">
      <path d="M0,0 L10,5 L0,10 z" fill="#888"/>
    </marker>
  </defs>
  <rect x="10" y="6" width="1090" height="158" rx="12" fill="#fdf0ee" stroke="#c0392b" stroke-width="2.5"/>
  <text x="30" y="34" font-size="19" font-weight="800" fill="#a52a1d">✗ Peloton (2021) — app hid private fields, but the API sent everything</text>

  <rect x="28" y="54" width="194" height="90" rx="10" fill="#fff" stroke="#c0392b" stroke-width="2"/>
  <text x="125" y="92" text-anchor="middle" font-size="19" font-weight="800" fill="#a52a1d">Peloton API</text>
  <text x="125" y="118" text-anchor="middle" font-size="16" fill="#555">returns full object</text>
  <line x1="224" y1="99" x2="276" y2="99" stroke="#c0392b" stroke-width="3" marker-end="url(#plRed)"/>

  <rect x="282" y="48" width="356" height="102" rx="10" fill="#1e1e1e"/>
  <text x="300" y="75" font-size="16" font-family="Menlo,monospace" fill="#d4d4d4">{ "name": "Alex",</text>
  <text x="318" y="102" font-size="16" font-family="Menlo,monospace" font-weight="700" fill="#ff7b72">"age": 34, "weight": 72,</text>
  <text x="318" y="129" font-size="16" font-family="Menlo,monospace" font-weight="700" fill="#ff7b72">"city": "…", "workouts": […] }</text>

  <path d="M640,80 L706,72" stroke="#888" stroke-width="2.5" marker-end="url(#plGray)"/>
  <rect x="712" y="46" width="368" height="46" rx="8" fill="#fff" stroke="#888" stroke-width="2"/>
  <text x="896" y="75" text-anchor="middle" font-size="16" fill="#404040">App UI hides private fields on screen</text>

  <path d="M640,120 L706,128" stroke="#c0392b" stroke-width="3" marker-end="url(#plRed)"/>
  <rect x="712" y="104" width="368" height="46" rx="8" fill="#c0392b"/>
  <text x="896" y="133" text-anchor="middle" font-size="16" font-weight="800" fill="#fff">Direct curl reads ALL private data!</text>

  <rect x="10" y="178" width="1090" height="104" rx="12" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="30" y="206" font-size="19" font-weight="800" fill="#1f6b40">✓ Fix: Backend enforces property-level authorization (OWASP API3:2023)</text>

  <rect x="28" y="220" width="244" height="48" rx="8" fill="#fff" stroke="#2f7d4f" stroke-width="2"/>
  <text x="150" y="250" text-anchor="middle" font-size="17" font-weight="800" fill="#1f6b40">Backend checks caller</text>
  <line x1="274" y1="244" x2="334" y2="244" stroke="#2f7d4f" stroke-width="3" marker-end="url(#plGrn)"/>

  <rect x="340" y="220" width="298" height="48" rx="8" fill="#1e1e1e"/>
  <text x="489" y="250" text-anchor="middle" font-size="17" font-family="Menlo,monospace" fill="#7ee787">{ "name": "Alex" }</text>
  <line x1="640" y1="244" x2="704" y2="244" stroke="#2f7d4f" stroke-width="3" marker-end="url(#plGrn)"/>

  <rect x="712" y="220" width="368" height="48" rx="8" fill="#fff" stroke="#2f7d4f" stroke-width="2"/>
  <text x="896" y="250" text-anchor="middle" font-size="17" font-weight="700" fill="#1f6b40">UI &amp; curl see only allowed fields</text>
</svg>`;

/* Thin-stroke monochrome SVG icons (24x24) for icards. */
const icoBox = iconSvg('<path d="M21 8l-9-5-9 5v8l9 5 9-5V8z"/><path d="M3.3 8.2L12 13l8.7-4.8"/><path d="M12 13v9"/>', '#336791', 38);
const icoFilter = iconSvg('<path d="M3 5h18l-7 8v6l-4-2v-4L3 5z"/>', '#b85a2b', 38);
const icoBolt = iconSvg('<path d="M13 2L4 14h7l-1 8 9-12h-7l1-8z"/>', '#2f7d4f', 38);
const icoHash = iconSvg('<path d="M5 9h14M5 15h14M10 4L8 20M16 4l-2 16"/>', '#c0392b', 38);
const icoClock = iconSvg('<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>', '#336791', 38);
const icoShield = iconSvg('<path d="M12 3l8 4v5c0 5-3.5 8-8 9-4.5-1-8-4-8-9V7l8-4z"/><path d="M9 12l2 2 4-4"/>', '#b85a2b', 38);
const icoTag = iconSvg('<path d="M20 13l-7 7-9-9V4h7l9 9z"/><circle cx="8.5" cy="8.5" r="1.5"/>', '#2f7d4f', 38);

export const slides = lamDeck({ chuong: 'Chapter 12 — An API frontends love', bai: '12.2' }, [
  /* 1. Cover */
  {
    cover: true,
    t: 'Designing APIs<br>frontend developers enjoy',
    sub: 'List envelopes · paging &amp; sort allow-lists · 1 + N requests ·<br>JS safe integers · time zones · 401 ProblemDetail · versioning',
  },

  /* 2. Learning goals */
  {
    t: 'Six backend choices that make — or break — React',
    body: `
<p style="margin:0;font-size:22px">An API can pass every Java test and still create six bugs on the frontend. We measure each one on <b>LabFlow</b> and fix it once on the backend:</p>
${icards([
  [icoBox, '1. One list envelope', 'Return 4 chosen paging fields instead of leaking 12 Spring Data <code class="i">PageImpl</code> internals.'],
  [icoFilter, '2. Query convention', 'Uniform <code class="i">page</code>, <code class="i">size</code>, <code class="i">sort</code> with an allow-list and clear 400 / 422 errors.'],
  [icoBolt, '3. Kill 1 + N calls', 'Shape responses for the screen; beat Chrome’s 6-connection HTTP/1.1 cap.'],
  [icoHash, '4. Safe 64-bit ids', 'Send ids past 2<sup>53</sup> − 1 as strings so <code class="i">JSON.parse</code> never corrupts them.'],
  [icoClock, '5. Honest timestamps', 'Send offsets (<code class="i">+07:00</code> / <code class="i">Z</code>) for events; document local wall-clock times.'],
  [icoShield, '6. 401 &amp; versioning', 'Give Spring Security’s 401 a ProblemDetail body + Spring Framework 7 API versions.'],
], 3, { fs: 18 })}
${box('Measured for real', 'Measured on <b>LabFlow</b> (Spring Boot 4.1.2, Spring Framework 7), Node.js 22.22.2, Chrome 150, and <code class="i" style="white-space:nowrap">tc netem</code>.', 'lam')}`,
  },

  /* 3. Everyday picture first */
  {
    t: 'Everyday example first: ordering at a café',
    body: `
${cafeMenu()}
<p style="margin:0;font-size:23px">An API is the <b>menu</b> your frontend reads: it should fit the screen, stay consistent from page to page, and stay honest about numbers and times.</p>
${box('Fix it once on the backend', 'Every problem in this lesson is valid Java — yet each one turns into a bug or slow screen in React. Fixing it on the server fixes it for <b>every</b> client at once.', 'xanh')}`,
  },

  /* 4. One envelope for every list */
  {
    t: '1. One envelope for every list',
    body: `
${term(`$ curl -s -H "Authorization: Bearer $AN" localhost:8080/api/v1/demo/labs-page | jq -c 'del(.content)'
{"empty":false,"first":true,"last":true,"number":0,"numberOfElements":4,"pageable":{"offset":0,
  "pageNumber":0,"pageSize":20,"paged":true,"sort":{"empty":true,…},"unpaged":false},"size":20,…}
$ curl -s "localhost:8080/api/v1/labs?size=2&sort=capacity,desc" | jq -c 'del(.items)'
{"page":0,"size":2,"totalItems":4,"totalPages":2}
$ curl -s -H "Authorization: Bearer $AN" "localhost:8080/api/v1/bookings/mine?size=2" | jq -c 'del(.items)'
{"page":0,"size":2,"totalItems":20,"totalPages":10}`, { sm: true, hl: [5, 7], title: 'raw PageImpl (12 fields) vs LabFlow Trang<T> (4 paging fields)' })}
${java(`/** One page envelope for EVERY list endpoint in the API. */
record Trang<T>(List<T> items, int page, int size, long totalItems, int totalPages) {
    static <T> Trang<T> tu(Page<T> p) {
        return new Trang<>(p.getContent(), p.getNumber(), p.getSize(),
                           p.getTotalElements(), p.getTotalPages());
    }
}`, { sm: true, hl: [2] })}
${two(
  box('Avoid raw PageImpl', 'Leaks 12 Spring Data internals. Spring warns against raw <code class="i">PageImpl</code> and offers <code class="i" style="white-space:nowrap">pageSerializationMode = VIA_DTO</code>.', 'do2'),
  box('Own your contract', 'One 5-field <code class="i">Trang&lt;T&gt;</code> record across every list endpoint ⇒ React writes <b>one</b> table component and <b>one</b> pager for the app.', 'xanh'),
)}`,
  },

  /* 5. Filtering, sorting and paging by one convention */
  {
    t: '2. Filtering, sorting &amp; paging by one convention',
    body: `
${java(`private static final Set<String> SAP_XEP = Set.of("code", "name", "capacity"); // allow-list
@GetMapping @Transactional(readOnly = true)
Trang<LabInfo> danhSach(@RequestParam(defaultValue = "") String q,
  @RequestParam(required = false) String building, @RequestParam(defaultValue = "0") @Min(0) int page,
  @RequestParam(defaultValue = "20") @Min(1) @Max(100) int size,
  @RequestParam(defaultValue = "code") String sort) {
  String[] s = sort.split(",");
  if (!SAP_XEP.contains(s[0])) throw LoiNghiepVu.quyTac("BAD_SORT", "chỉ sắp xếp theo " + SAP_XEP);
  var dir = s.length > 1 && s[1].equalsIgnoreCase("desc") ? Sort.Direction.DESC : Sort.Direction.ASC;
  return Trang.tu(labs.tim(q, building, PageRequest.of(page, size, Sort.by(dir, s[0]))).map(Lab::info)); }`, { sm: true, hl: [1, 8] })}
${term(`$ curl -s "localhost:8080/api/v1/labs?building=Beta&sort=name,asc" | jq -c '[.items[].code]'
["AI-03","HW-04"]
$ curl -s "localhost:8080/api/v1/labs?size=1000" | jq -c '{status,code,fields}'
{"status":400,"code":"VALIDATION","fields":{"size":"must be less than or equal to 100"}}
$ curl -s "localhost:8080/api/v1/labs?sort=password" | jq -c '{status,code,detail}'
{"status":422,"code":"BAD_SORT","detail":"chỉ sắp xếp theo [capacity, code, name]"}`, { sm: true, hl: [4, 6] })}
${box('Security + developer experience', 'An allow-list stops <code class="i">?sort=password</code> from becoming a SQL oracle that leaks hashes (Ch 10) and fails fast with 422 on typos.', 'do2')}`,
  },

  /* 6. Shape responses for the screen: 1 + N measurements */
  {
    t: '3. Shape the response for the screen: 1 + N requests',
    body: `
${barChart1N()}
${two(
  box('Measured on LabFlow (20 bookings)', '“My bookings” needs each booking’s <b>lab name</b>, but <code class="i">BookingView</code> only has <code class="i">labCode</code>. Adding 80 ms via <code class="i">tc netem</code> mimics mobile latency.', 'lam'),
  box('The numbers speak', 'In Chrome at 80 ms: <b>2,020 ms</b> sequential → <b>549 ms</b> parallel → <b>91 ms</b> with one merged endpoint (<b>22× faster</b>).', 'xanh'),
)}`,
  },

  /* 7. Why parallel requests still stall in Chrome */
  {
    t: 'Why parallel requests stall in Chrome (6 connections)',
    body: `
${chromeWaterfall()}
<p style="margin:0;font-size:22px">Parallel <code class="i">fetch()</code> looked fast in Node.js (<b>212.7 ms</b>), because Node has no browser cap. Real browsers open at most <b>6 HTTP/1.1 connections per origin</b>, queueing 21 requests into 4 waves.</p>
${box('Design rule (and where GraphQL / BFF fit)', 'If a screen needs a field every time, put it in the response (or add a read endpoint for that screen). <b>GraphQL</b> and <b>BFF</b> solve this generally; in a monolith like LabFlow, one read endpoint is enough.', 'lam')}`,
  },

  /* 8. Numbers JavaScript cannot hold */
  {
    t: '4. Numbers JavaScript cannot hold',
    body: `
${safeIntRuler()}
${term(`$ curl -s -H "Authorization: Bearer $AN" localhost:8080/api/v1/demo/id-lon
{"id":9007199254740993,"idText":"9007199254740993"}
$ curl -s …/api/v1/demo/id-lon | node -e '… JSON.parse(s) …'
JSON.parse ⇒ id = 9007199254740992 · idText = 9007199254740993 · Number.isSafeInteger(id): false`, { sm: true, hl: [4] })}
${two(
  box('Silent wrong-record bug', 'No exception, no warning — React now holds a <b>different record’s id</b>, and <code class="i">DELETE /bookings/{id}</code> deletes the wrong row.', 'do2'),
  box('Rule for 64-bit ids', 'Auto-increment identity stays small, but <b>Snowflake</b> and <b>TSID</b> ids exceed 2<sup>53</sup> on day one → send them as <b>strings</b>.', 'xanh'),
)}`,
  },

  /* 9. Times: say which clock */
  {
    t: '5. Times: say which clock',
    body: `
${timeShift()}
${term(`$ curl -s -H "Authorization: Bearer $AN" localhost:8080/api/v1/demo/gio | jq -c .
{"local":"2026-11-25T09:00:00","offset":"2026-11-25T09:00:00+07:00","instant":"2026-11-25T02:00:00Z"}
$ for tz in Asia/Saigon Europe/London; do TZ=$tz node -e '… new Date(g.local), g.offset …'; done
Asia/Saigon   local ⇒ 2026-11-25T02:00:00.000Z · offset ⇒ 2026-11-25T02:00:00.000Z
Europe/London local ⇒ 2026-11-25T09:00:00.000Z · offset ⇒ 2026-11-25T02:00:00.000Z`, { sm: true, hl: [4, 5] })}
${two(
  box('1. Events (createdAt, approvedAt)', 'Send <code class="i">OffsetDateTime</code> or <code class="i">Instant</code> — always carries <code class="i">+07:00</code> or <code class="i">Z</code> so every client parses the exact same instant.', 'xanh'),
  box('2. Wall-clock time of a place', '“9:00 in IOT-01, Hanoi”: keep local time, document in <code class="i">@Schema</code> (12.1), and display as text — never <code class="i" style="white-space:nowrap">new Date()</code>.', 'lam'),
)}`,
  },

  /* 10. Every error in one shape — the Filter Chain trap */
  {
    t: '6. Every error in one shape — the 401 trap',
    body: `
${filterTrap()}
${term(`# Controller errors (handled by @RestControllerAdvice):
{"status":404,"code":"NOT_FOUND","detail":"No static resource api/v1/khong-co."}
{"status":400,"code":"BAD_REQUEST","detail":"Failed to read request"}
{"status":404,"code":"NOT_FOUND","detail":"không tìm thấy lượt đặt 999"}
# Default Spring Security 401 (curl -s -i localhost:8080/api/v1/bookings/mine):
HTTP/1.1 401
WWW-Authenticate: Bearer resource_metadata="http://localhost:8080/.well-known/oauth-protected-resource"
Content-Length: 0`, { sm: true, hl: [6, 8] })}
${box('Why React crashes right where it matters most', 'An expired token is the <b>most common</b> frontend error, yet default Spring Security sends <b>0 bytes</b> — <code class="i">response.json()</code> throws.', 'do2')}`,
  },

  /* 11. Fixing Spring Security's 401 */
  {
    t: 'Giving Spring Security’s 401 a ProblemDetail body',
    body: `
${java(`// BaoMat.java: wire .authenticationEntryPoint(loi401()) in exceptionHandling() & oauth2ResourceServer()
static AuthenticationEntryPoint loi401() {
    BearerTokenAuthenticationEntryPoint chuan = new BearerTokenAuthenticationEntryPoint();
    return (q, s, ex) -> {
        chuan.commence(q, s, ex);  // keeps RFC 6750 WWW-Authenticate header
        s.setContentType("application/problem+json"); s.setCharacterEncoding("UTF-8");
        s.getWriter().write("""
            {"type":"https://labflow.vn/errors/unauthorized","title":"Unauthorized","status":401,\\
            "detail":"thiếu token, token sai hoặc đã hết hạn","instance":"%s","code":"UNAUTHORIZED"}"""
            .formatted(q.getRequestURI())); }; }`, { sm: true, hl: [5, 6] })}
${term(`HTTP/1.1 401
WWW-Authenticate: Bearer resource_metadata="http://localhost:8080/.well-known/oauth-protected-resource"
Content-Type: application/problem+json;charset=UTF-8
Content-Length: 202
{"type":"https://labflow.vn/errors/unauthorized","title":"Unauthorized","status":401,"detail":
  "thiếu token, token sai hoặc đã hết hạn","instance":"/api/v1/bookings/mine","code":"UNAUTHORIZED"}`, { sm: true, hl: [3, 5, 6], title: 'After attaching loi401() — curl -s -i localhost:8080/api/v1/bookings/mine' })}
${box('One frontend error handler', 'Keeps the standard RFC 6750 <code class="i">WWW-Authenticate</code> header while returning the exact same ProblemDetail shape as 400 / 404 / 422.', 'xanh')}`,
  },

  /* 12. Versioning, when you really must break */
  {
    t: '7. Versions, when you really must break',
    body: `
${two(
  sql(`# application.properties (Spring Framework 7)
spring.mvc.apiversion.use.header=API-Version
spring.mvc.apiversion.default=1
spring.mvc.apiversion.supported=1,2`, { lang: 'properties', sm: true, hl: [2] }),
  box('When to version', 'Adding optional fields <b>never</b> needs a new version (12.1). Header (<code class="i">API-Version</code>) or path (<code class="i">/api/v2/…</code>) are both fine — <b>never mix both</b>.', 'lam'),
)}
${java(`record LabV1(String code, String name) { }
record LabV2(String code, String name, int capacity, boolean requiresApproval) { }
@GetMapping(path = "/ver/{code}", version = "1")
LabV1 v1(@PathVariable String code) { var l = …; return new LabV1(l.code(), l.name()); }
@GetMapping(path = "/ver/{code}", version = "2+")
LabV2 v2(@PathVariable String code) {
    var l = …; return new LabV2(l.code(), l.name(), l.capacity(), l.requiresApproval()); }`, { sm: true, hl: [3, 5] })}
${term(`$ curl -s -H "Authorization: Bearer $AN" localhost:8080/api/v1/demo/ver/IOT-01
{"code":"IOT-01","name":"Lab IoT"}
$ curl -s -H "Authorization: Bearer $AN" -H 'API-Version: 2' …/demo/ver/IOT-01
{"code":"IOT-01","name":"Lab IoT","capacity":24,"requiresApproval":false}
$ curl -s -H "Authorization: Bearer $AN" -H 'API-Version: 3' …/ver/IOT-01 | jq -c '{status,code,detail}'
{"status":400,"code":"BAD_REQUEST","detail":"Invalid API version: '3.0.0'."}`, { sm: true, hl: [4, 6] })}`,
  },

  /* 13. Common API traps (vsd) */
  {
    t: 'Common backend traps vs frontend-friendly design',
    body: `
${vsd(
  `<ul style="font-size:20px;gap:8px">
    <li>Return Spring Data ${c('PageImpl')} raw (12 internal fields)</li>
    <li>Sort by any client column (${c('?sort=password')} oracle)</li>
    <li>Force 1 + N fetches (stalled by 6-conn browser cap)</li>
    <li>Send 64-bit Snowflake/TSID ids as JSON numbers</li>
    <li>Send event times as ${c('LocalDateTime')} (no offset)</li>
    <li>Leave 401 empty; mix path &amp; header versions</li>
  </ul>`,
  `<ul style="font-size:20px;gap:8px">
    <li>Own a 5-field ${c('Trang<T>')} envelope across every list</li>
    <li>Allow-list ${c('?sort=')} fields → explicit ${c('422 BAD_SORT')}</li>
    <li>Return screen data in 1 endpoint (no 1 + N)</li>
    <li>Send ids &gt; 2<sup>53</sup> as strings (${c('"9007199254740993"')})</li>
    <li>Use ${c('OffsetDateTime')}/${c('Instant')}; document wall-clock</li>
    <li>Return ProblemDetail on 401; pick one version style</li>
  </ul>`,
  '✗ Traps that hurt frontends',
  '✓ Frontend-friendly contract',
)}
${box('Spot the pattern', 'Not one of the traps on the left throws a Java error — every single one becomes a bug, a slow page, or a security hole in production.', 'lam')}`,
  },

  /* 14. Hacker corner — Peloton, 2021 */
  {
    t: '🕵️ Hacker corner — Peloton, 2021 (OWASP API3)',
    body: `
${pelotonLeak()}
${two(
  box('What happened (Jan → May 2021)', '<b>Pen Test Partners</b> found Peloton’s API returned age, gender, city, weight, and workout stats for any user id — even “private” profiles, initially without login.', 'do2'),
  box('OWASP API3:2023 (BOPLA)', '<b>Broken Object Property Level Authorization</b>: hiding fields in React still sends them over the network. The <b>backend</b> decides what each caller may see.', 'xanh'),
)}`,
  },

  /* 15. Compared with Node.js & At work */
  {
    t: 'Compared with Node.js — and one page at work',
    body: `
${bang(
  ['Topic', 'Spring Boot (Java)', 'Node.js / Express'],
  [
    ['64-bit integers', 'Java <code class="i">long</code> serializes as JSON number (JS rounds past 2<sup>53</sup>)', '<code class="i">node-postgres</code> returns <code class="i">bigint</code> as string; careless <code class="i">Number()</code> breaks it'],
    ['BigInt in JSON', 'Send as <code class="i">String</code> (e.g. <code class="i">idText</code>) when id can exceed 2<sup>53</sup>', '<code class="i">JSON.stringify</code> throws <code class="i">TypeError: Do not know how to serialize a BigInt</code>'],
    ['Error envelope', '<code class="i">@RestControllerAdvice</code> handles controllers', 'Express has no global error shape until you write error middleware'],
    ['401 auth errors', 'Filter chain writes empty 401 before advice runs', 'Auth middleware must also emit your error shape — not Spring-specific'],
  ],
  { crit: true, co: 18 },
)}
${box('At work — write docs/api-conventions.md (1 page)', 'Record 6 rules in your repo: <b>list envelope · paging · error shape &amp; codes · timestamps · id format · versioning</b>. Review every new endpoint against it — fewer questions and cleaner generated clients (12.1).', 'xanh')}`,
  },

  /* 16. Interview corner */
  {
    t: '🎤 What the interviewer will ask',
    body: `
${icards([
  [icoBolt, '“Page is slow from many API calls?”', 'Check DevTools waterfall; recall HTTP/1.1’s <b>6 connections/origin</b> cap. Return screen data in 1 response, add a read endpoint, or use batching/GraphQL.'],
  [icoClock, '“How do you send dates in REST?”', '<b>ISO-8601</b>. Send offsets or <code class="i">Z</code> for events; use local date-times only for a place’s wall clock and document it. Never let the browser guess.'],
  [icoHash, '“Why send numeric ids as strings?”', 'JS numbers are exact only up to <b>2<sup>53</sup> − 1</b> (<code class="i">MAX_SAFE_INTEGER</code>). 64-bit Snowflake/TSID ids silently lose their last digits.'],
  [icoTag, '“How do you version a REST API?”', 'Prefer additive changes (optional fields). When breaking: path or header; <b>Spring Framework 7</b> supports both natively via <code class="i">version</code> on mappings.'],
], 2, { fs: 19 })}
${box('Interview tip', 'Name the concrete limit (<b>6 connections</b>, <b>2<sup>53</sup> − 1</b>, <b>ISO-8601</b>, <b>Spring 7</b>) — it shows you have measured real systems, not memorized buzzwords.', 'lam')}`,
  },

  /* 17. Practice (30 minutes) */
  {
    t: '🧪 Practice (30 minutes) — on LabFlow',
    body: `
${steps([
  `Add ${c('labName')} to ${c('BookingView')} (from ${c('LabCatalog')}) and re-measure “My bookings” at 80 ms delay. How many requests now?`,
  `Expose ${c('createdAt')} as ${c('OffsetDateTime')}. What does the JSON look like, and what does <code class="i" style="white-space:nowrap">new Date(createdAt).toISOString()</code> print in Hanoi vs London?`,
  `Configure an access-denied handler: 403s from ${c('@PreAuthorize')} already reach LabFlow’s advice — which 403s do <b>not</b>?`,
])}
${box('Answers',
  `<p style="margin:0 0 6px;font-size:19px"><b>1.</b> <b>1 request</b> (${c('GET /api/v1/bookings/mine')}, ~90 ms vs 21 requests). Keep the field optional if old clients exist.</p>` +
  `<p style="margin:0 0 6px;font-size:19px"><b>2.</b> e.g. ${c('"createdAt":"2026-11-25T08:00:00.123+07:00"')} — both Hanoi and London print ${c('2026-11-25T01:00:00.123Z')}.</p>` +
  `<p style="margin:0;font-size:19px"><b>3.</b> Filter-chain 403s (${c('authorizeHttpRequests')} like ${c('.hasRole("MANAGER")')} or CSRF failure) never reach a controller → wire ${c('.accessDeniedHandler(…)')}. Rejected CORS (${c('"Invalid CORS request"')}, 12.3) is a third path.</p>`,
  'xanh')}`,
  },

  /* 18. Check yourself */
  {
    t: 'Check yourself',
    to: true,
    giua: true,
    body: `
<ol>
  <li>Why should you avoid returning Spring Data’s ${c('Page')} raw, and why must ${c('?sort=')} use an allow-list?</li>
  <li>Why did 21 parallel requests take <b>549 ms</b> in Chrome (vs 213 ms in Node.js) with an 80 ms delay?</li>
  <li>Why did ${c('9007199254740993')} arrive as ${c('9007199254740992')} in JS, and why did ${c('LocalDateTime')} shift 7 hours in London?</li>
</ol>
${box('Answers',
  '1) <code class="i">PageImpl</code> leaks 12 library internals; an allow-list blocks <code class="i">?sort=password</code> SQL oracles and fails fast with 422. ' +
  '2) Browsers cap HTTP/1.1 at <b>6 connections per origin</b>, queueing 21 requests in 4 waves. ' +
  '3) JS numbers lose precision past 2<sup>53</sup> − 1 (send large ids as strings); <code class="i">LocalDateTime</code> has no offset so each browser assumes its local zone.',
  'xanh')}`,
  },

  /* 19. Summary */
  {
    t: 'Summary',
    to: true,
    giua: true,
    body: `
<ul>
  <li><b>Own the list envelope</b>: 4 chosen paging fields + ${c('items')}, not 12 fields of ${c('PageImpl')}</li>
  <li><b>One query rule</b>: ${c('page')}/${c('size')}/${c('sort')} + allow-listed sort → explicit <b>400 / 422</b></li>
  <li><b>Beat 1 + N</b>: 20 bookings @ 80 ms → 2,020 ms seq · 549 ms (6 conns) · <b>91 ms</b> merged</li>
  <li><b>Honest types</b>: ids &gt; 2<sup>53</sup> as strings; ${c('OffsetDateTime')}/${c('Instant')} for events; document wall-clock times</li>
  <li><b>Uniform 401, versions &amp; security</b>: ProblemDetail on 401, Spring 7 ${c('API-Version')}, filter private fields on the backend (OWASP API3)</li>
</ul>
${box('Next — Lesson 12.3: CORS', 'Why browsers block cross-origin calls and how Spring Security handles rejected CORS requests (<code class="i">Invalid CORS request</code>).', 'lam')}`,
  },
]);
