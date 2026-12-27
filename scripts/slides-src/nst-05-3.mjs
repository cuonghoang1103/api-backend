/**
 * nst-05-3 — NestJS · Chapter 5 · Lesson 5.3 "Logging in Nest: Logger, JSON logs, structured params and pino"
 * Source: ngu-canh/bai-web.html (Chapter 5 · Lesson 5.3 — "Logs you can search at 2 a.m.").
 * Every code snippet, terminal output, benchmark number, and incident date comes directly from the source lesson.
 */
import { lamDeck, ts, term, bang, two, three, box, cards, icards, iconSvg, flow, vsd, c } from './_nst-chung.mjs';

export const deck = {
  key: 'nst-05-3',
  code: 'NEST 5.3',
  title: 'Logging in Nest: Logger, JSON & pino',
  sub: 'ConsoleLogger · structured params · redaction · nestjs-pino',
};

/* SVG 1 (Slide 3): Everyday analogy — the ship's logbook mapped to production logging. */
const logbookSvg = () => `<svg viewBox="0 0 1110 265" width="1110" height="265" font-family="Arial">
  <defs><marker id="lbA" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#e08a1e"/></marker></defs>
  <rect x="8" y="8" width="516" height="249" rx="12" fill="#fffaf5" stroke="#b85a2b" stroke-width="2.5"/>
  <rect x="8" y="8" width="516" height="46" rx="12" fill="#b85a2b"/>
  <rect x="8" y="38" width="516" height="16" fill="#b85a2b"/>
  <text x="266" y="38" text-anchor="middle" font-size="20" font-weight="800" fill="#fff">Ship’s Logbook — fixed columns</text>
  <g font-size="16" font-weight="700" fill="#7a3d12">
    <text x="26" y="80">Time</text><text x="112" y="80">Position</text><text x="234" y="80">Event</text><text x="414" y="80">Watch</text>
  </g>
  <line x1="22" y1="90" x2="510" y2="90" stroke="#e3c9ae" stroke-width="2"/>
  <g font-size="16" font-family="Menlo,monospace" fill="#333">
    <text x="26" y="118">02:14</text><text x="112" y="118">14°N 109°E</text><text x="234" y="118">Pump #2 stall</text><text x="414" y="118">Ofc. An</text>
    <text x="26" y="148">02:15</text><text x="112" y="148">14°N 109°E</text><text x="234" y="148">Backup ON</text><text x="414" y="148">Ofc. An</text>
  </g>
  <rect x="24" y="176" width="484" height="62" rx="10" fill="#fdf0ee" stroke="#c0392b" stroke-width="2" stroke-dasharray="7 5"/>
  <text x="266" y="203" text-anchor="middle" font-size="17" font-weight="800" fill="#a52a1d">Safe combination: NEVER written here</text>
  <text x="266" y="226" text-anchor="middle" font-size="16" fill="#666">Many people read the logbook later</text>

  <line x1="530" y1="54" x2="610" y2="54" stroke="#e08a1e" stroke-width="3" marker-end="url(#lbA)"/>
  <line x1="530" y1="133" x2="610" y2="133" stroke="#e08a1e" stroke-width="3" marker-end="url(#lbA)"/>
  <line x1="530" y1="212" x2="610" y2="212" stroke="#e08a1e" stroke-width="3" marker-end="url(#lbA)"/>

  <rect x="618" y="18" width="484" height="70" rx="11" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <text x="640" y="47" font-size="20" font-weight="800" fill="#245077">JSON logs</text>
  <text x="640" y="73" font-size="16" fill="#555">Fixed format — one event = one searchable line</text>

  <rect x="618" y="98" width="484" height="70" rx="11" fill="#fff7ef" stroke="#e08a1e" stroke-width="2.5"/>
  <text x="640" y="127" font-size="20" font-weight="800" fill="#b85a2b">Request ID (req.id)</text>
  <text x="640" y="153" font-size="16" fill="#555">Tags every log of one request (“who was on watch”)</text>

  <rect x="618" y="178" width="484" height="70" rx="11" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="640" y="207" font-size="20" font-weight="800" fill="#1f6b40">Redaction (redact)</text>
  <text x="640" y="233" font-size="16" fill="#555">Keeps passwords, tokens &amp; IDs out of logs</text>
</svg>`;

/* SVG 2 (Slide 5): Multi-line text logs broken apart by a newline-splitting log collector. */
const textSplitSvg = () => `<svg viewBox="0 0 1110 156" width="1110" height="156" font-family="Arial">
  <defs><marker id="tsA" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#b85a2b"/></marker></defs>
  <rect x="8" y="12" width="330" height="132" rx="12" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <text x="173" y="45" text-anchor="middle" font-size="20" font-weight="800" fill="#245077">1 log call (text mode)</text>
  <text x="173" y="80" text-anchor="middle" font-size="18" font-family="Menlo,monospace" fill="#333">Object(4) { ... }</text>
  <text x="173" y="114" text-anchor="middle" font-size="16" fill="#555">11 lines + 1 line per stack frame</text>

  <line x1="344" y1="78" x2="424" y2="78" stroke="#b85a2b" stroke-width="3" marker-end="url(#tsA)"/>
  <text x="384" y="64" text-anchor="middle" font-size="16" font-weight="700" fill="#b85a2b">split \\n</text>

  <rect x="430" y="34" width="210" height="88" rx="12" fill="#fff7ef" stroke="#e08a1e" stroke-width="2.5"/>
  <text x="535" y="72" text-anchor="middle" font-size="20" font-weight="800" fill="#b85a2b">Log collector</text>
  <text x="535" y="100" text-anchor="middle" font-size="16" fill="#555">reads line by line</text>

  <line x1="646" y1="62" x2="712" y2="30" stroke="#c0392b" stroke-width="2.5" marker-end="url(#tsA)"/>
  <line x1="646" y1="78" x2="712" y2="78" stroke="#c0392b" stroke-width="2.5" marker-end="url(#tsA)"/>
  <line x1="646" y1="94" x2="712" y2="126" stroke="#c0392b" stroke-width="2.5" marker-end="url(#tsA)"/>

  <rect x="718" y="10" width="384" height="38" rx="8" fill="#fdf0ee" stroke="#c0392b" stroke-width="2"/>
  <text x="734" y="35" font-size="16" font-family="Menlo,monospace" fill="#a52a1d">#1 [Nest] LOG Object(4) {</text>
  <rect x="718" y="59" width="384" height="38" rx="8" fill="#fdf0ee" stroke="#c0392b" stroke-width="2"/>
  <text x="734" y="84" font-size="16" font-family="Menlo,monospace" fill="#a52a1d">#2   password: 'hunter2',</text>
  <rect x="718" y="108" width="384" height="38" rx="8" fill="#fdf0ee" stroke="#c0392b" stroke-width="2"/>
  <text x="734" y="133" font-size="16" font-family="Menlo,monospace" fill="#a52a1d">#3 …11 unrelated records!</text>
</svg>`;

/* SVG 3 (Slide 6): JSON structuredParams vs flattenParams. */
const jsonFlatSvg = () => `<svg viewBox="0 0 1110 154" width="1110" height="154" font-family="Arial">
  <defs><marker id="jfA" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#b85a2b"/></marker></defs>
  <rect x="8" y="8" width="454" height="138" rx="12" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <text x="235" y="36" text-anchor="middle" font-size="19" font-weight="800" fill="#245077">json: true (structuredParams on)</text>
  <text x="24" y="68" font-size="16" font-family="Menlo,monospace" fill="#333">{"level":"log","context":"Bookings",</text>
  <rect x="22" y="79" width="426" height="30" rx="6" fill="#fff3c4" stroke="#e08a1e" stroke-width="1.8"/>
  <text x="30" y="100" font-size="16" font-family="Menlo,monospace" font-weight="700" fill="#7a3d12">"params":{"bookingId":42,"roomId":3}}</text>
  <text x="235" y="133" text-anchor="middle" font-size="16" fill="#555">Query: params.bookingId = 42</text>

  <line x1="468" y1="84" x2="640" y2="84" stroke="#b85a2b" stroke-width="3" marker-end="url(#jfA)"/>
  <text x="554" y="66" text-anchor="middle" font-size="16" font-weight="700" fill="#b85a2b">flattenParams: true</text>

  <rect x="648" y="8" width="454" height="138" rx="12" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="875" y="36" text-anchor="middle" font-size="19" font-weight="800" fill="#1f6b40">json: true, flattenParams: true</text>
  <text x="664" y="68" font-size="16" font-family="Menlo,monospace" fill="#333">{"level":"log","context":"Bookings",</text>
  <rect x="662" y="79" width="426" height="30" rx="6" fill="#d8f3dc" stroke="#2f7d4f" stroke-width="1.8"/>
  <text x="670" y="100" font-size="16" font-family="Menlo,monospace" font-weight="700" fill="#1f6b40">"bookingId":42,"roomId":3}</text>
  <text x="875" y="133" text-anchor="middle" font-size="16" fill="#1f6b40">Root query: bookingId = 42 (easier to index)</text>
</svg>`;

/* SVG 4 (Slide 9): Log injection attack in text mode vs JSON mode. */
const logInjSvg = () => `<svg viewBox="0 0 1110 212" width="1110" height="212" font-family="Arial">
  <defs>
    <marker id="liR" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#c0392b"/></marker>
    <marker id="liG" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#2f7d4f"/></marker>
  </defs>
  <rect x="8" y="38" width="334" height="136" rx="12" fill="#fff7ef" stroke="#e08a1e" stroke-width="2.5"/>
  <text x="175" y="70" text-anchor="middle" font-size="19" font-weight="800" fill="#b85a2b">Attacker input in “name”</text>
  <text x="175" y="104" text-anchor="middle" font-size="16" font-family="Menlo,monospace" font-weight="700" fill="#c0392b">'an\\n[Nest] 1 - LOG [Auth]'</text>
  <text x="175" y="130" text-anchor="middle" font-size="16" font-family="Menlo,monospace" font-weight="700" fill="#c0392b">'admin đăng nhập thành công'</text>
  <text x="175" y="158" text-anchor="middle" font-size="16" fill="#555">contains a newline (\\n)</text>

  <line x1="346" y1="84" x2="424" y2="54" stroke="#c0392b" stroke-width="3" marker-end="url(#liR)"/>
  <line x1="346" y1="128" x2="424" y2="158" stroke="#2f7d4f" stroke-width="3" marker-end="url(#liG)"/>

  <rect x="432" y="8" width="670" height="92" rx="11" fill="#fdf0ee" stroke="#c0392b" stroke-width="2.5"/>
  <text x="452" y="34" font-size="18" font-weight="800" fill="#a52a1d">✗ Text mode → 2 separate lines (forged record!)</text>
  <text x="452" y="60" font-size="16" font-family="Menlo,monospace" fill="#404040">[Nest] WARN [Auth] Đăng nhập sai cho tài khoản an</text>
  <text x="452" y="84" font-size="16" font-family="Menlo,monospace" font-weight="700" fill="#c0392b">[Nest] 1  - LOG [Auth] admin đăng nhập thành công</text>

  <rect x="432" y="112" width="670" height="92" rx="11" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="452" y="138" font-size="18" font-weight="800" fill="#1f6b40">✓ JSON mode → 1 record (\\n escaped inside string)</text>
  <text x="452" y="166" font-size="16" font-family="Menlo,monospace" fill="#1f6b40">{"level":"warn",…,"message":"…an\\n[Nest] 1 - LOG…"}</text>
  <text x="452" y="191" font-size="16" fill="#555">Still one WARN entry — impossible to confuse an investigator</text>
</svg>`;

/* SVG 5 (Slide 10): Nest 12 log level ladder with NEST_LOG_LEVEL=warn cutoff. */
const levelsSvg = () => {
  const lv = [
    ['verbose', false, '#9aa5b1'], ['debug', false, '#9aa5b1'], ['log', false, '#9aa5b1'],
    ['warn', true, '#e08a1e'], ['error', true, '#c0392b'], ['fatal', true, '#8b1e1e'],
  ];
  let s = `<svg viewBox="0 0 1110 138" width="1110" height="138" font-family="Arial">`;
  s += `<text x="555" y="24" text-anchor="middle" font-size="19" font-weight="800" fill="#b85a2b">NEST_LOG_LEVEL=warn</text>`;
  lv.forEach(([name, on, m], i) => {
    const x = 32 + i * 178;
    s += `<rect x="${x}" y="42" width="156" height="54" rx="10" fill="${on ? `${m}1a` : '#f4f6f8'}" stroke="${m}" stroke-width="${on ? 3 : 2}"${on ? '' : ' stroke-dasharray="5 4"'}/>`;
    s += `<text x="${x + 78}" y="76" text-anchor="middle" font-size="20" font-weight="800" fill="${on ? m : '#8a94a0'}">${name}</text>`;
  });
  s += `<line x1="555" y1="34" x2="555" y2="108" stroke="#b85a2b" stroke-width="3.5" stroke-dasharray="6 4"/>`;
  s += `<text x="290" y="128" text-anchor="middle" font-size="17" fill="#777">filtered out (silent)</text>`;
  s += `<text x="820" y="128" text-anchor="middle" font-size="17" font-weight="700" fill="#1f6b40">emitted to stdout</text>`;
  return s + '</svg>';
};

/* SVG 6 (Slide 13): Request ID propagation through AsyncLocalStorage. */
const alsFlowSvg = () => {
  const nodes = [
    ['HTTP Request', 'x-request-id?', '#336791'],
    ['pino-http', 'genReqId + redact', '#e08a1e'],
    ['RoomsService', 'new Logger(...)', '#2f7d4f'],
    ['Exceptions', 'level 50 on err', '#c0392b'],
    ['HTTP Response', 'header echoed', '#336791'],
  ];
  const bw = 188, gap = 34, x0 = 16;
  let s = `<svg viewBox="0 0 1110 210" width="1110" height="210" font-family="Arial">` +
    `<defs><marker id="alA" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#b85a2b"/></marker>` +
    `<marker id="alO" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#e08a1e"/></marker></defs>`;
  nodes.forEach(([t, sub, m], i) => {
    const x = x0 + i * (bw + gap);
    s += `<rect x="${x}" y="12" width="${bw}" height="68" rx="11" fill="${m}14" stroke="${m}" stroke-width="2.5"/>`;
    s += `<text x="${x + bw / 2}" y="42" text-anchor="middle" font-size="18" font-weight="800" fill="${m}">${t}</text>`;
    s += `<text x="${x + bw / 2}" y="65" text-anchor="middle" font-size="16" fill="#555">${sub}</text>`;
    if (i < nodes.length - 1) {
      s += `<line x1="${x + bw + 2}" y1="46" x2="${x + bw + gap - 4}" y2="46" stroke="#b85a2b" stroke-width="2.8" marker-end="url(#alA)"/>`;
    }
  });
  const x1 = x0 + 1 * (bw + gap) + bw / 2;
  const x2 = x0 + 2 * (bw + gap) + bw / 2;
  const x3 = x0 + 3 * (bw + gap) + bw / 2;
  s += `<rect x="238" y="128" width="634" height="72" rx="12" fill="#fff7ef" stroke="#e08a1e" stroke-width="2.5" stroke-dasharray="7 5"/>`;
  s += `<text x="555" y="158" text-anchor="middle" font-size="19" font-weight="800" fill="#b85a2b">AsyncLocalStorage (per-request child logger)</text>`;
  s += `<text x="555" y="185" text-anchor="middle" font-size="16" fill="#555">stores req.id = "fe-7f3a91c2" — every log inside the request is tagged</text>`;
  s += `<line x1="${x1}" y1="82" x2="${x1}" y2="124" stroke="#e08a1e" stroke-width="2.8" marker-end="url(#alO)"/>`;
  s += `<text x="${x1 + 12}" y="110" font-size="16" font-weight="700" fill="#b85a2b">stores</text>`;
  s += `<line x1="${x2}" y1="126" x2="${x2}" y2="84" stroke="#e08a1e" stroke-width="2.8" marker-end="url(#alO)"/>`;
  s += `<text x="${x2 + 12}" y="110" font-size="16" font-weight="700" fill="#1f6b40">auto-tags</text>`;
  s += `<line x1="${x3}" y1="126" x2="${x3}" y2="84" stroke="#e08a1e" stroke-width="2.8" marker-end="url(#alO)"/>`;
  s += `<text x="${x3 + 12}" y="110" font-size="16" font-weight="700" fill="#c0392b">auto-tags</text>`;
  return s + '</svg>';
};

/* SVG 7 (Slide 14): Benchmark bar chart — 200,000 JSON lines sync to /dev/null. */
const benchSvg = () => {
  const runs = [
    ['Run 1', 554, 356, '1.6×'],
    ['Run 2', 551, 354, '1.6×'],
    ['Run 3', 565, 387, '1.5×'],
  ];
  const scale = 0.80;
  let s = `<svg viewBox="0 0 1110 176" width="1110" height="176" font-family="Arial">`;
  runs.forEach(([lbl, con, pin, mul], i) => {
    const y = 8 + i * 56;
    const wc = Math.round(con * scale), wp = Math.round(pin * scale);
    s += `<text x="8" y="${y + 32}" font-size="18" font-weight="800" fill="#404040">${lbl}</text>`;
    s += `<rect x="88" y="${y}" width="${wc}" height="22" rx="4" fill="#336791"/>`;
    s += `<text x="${96 + wc}" y="${y + 17}" font-size="16" fill="#245077" font-weight="700">${con} ms (Console)</text>`;
    s += `<rect x="88" y="${y + 26}" width="${wp}" height="22" rx="4" fill="#2f7d4f"/>`;
    s += `<text x="${96 + wp}" y="${y + 43}" font-size="16" fill="#1f6b40" font-weight="700">${pin} ms (pino · ${mul})</text>`;
  });
  s += `<rect x="752" y="8" width="350" height="160" rx="12" fill="#fffaf5" stroke="#e08a1e" stroke-width="2.5"/>`;
  s += `<text x="927" y="40" text-anchor="middle" font-size="20" font-weight="800" fill="#b85a2b">200,000 JSON lines</text>`;
  s += `<text x="927" y="66" text-anchor="middle" font-size="16" fill="#666">sync to /dev/null · after warm-up</text>`;
  s += `<text x="927" y="110" text-anchor="middle" font-size="30" font-weight="800" fill="#1f6b40">~1.6× faster</text>`;
  s += `<text x="927" y="144" text-anchor="middle" font-size="16" fill="#404040">pino ~1.8 µs vs Console ~2.8 µs/line</text>`;
  return s + '</svg>';
};

/* SVG 8 (Slide 15): Incident causal chain separated from the prevention step. */
const incidentSvg = () => `<svg viewBox="0 0 1110 118" width="1110" height="118" font-family="Arial">
  <defs><marker id="inA" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#b85a2b"/></marker></defs>
  <rect x="8" y="10" width="242" height="98" rx="12" fill="#fdf0ee" stroke="#c0392b" stroke-width="2.5"/>
  <text x="129" y="51" text-anchor="middle" font-size="19" font-weight="800" fill="#a52a1d">Log raw req body</text>
  <text x="129" y="80" text-anchor="middle" font-size="16" fill="#555">before hashing</text>
  <line x1="254" y1="59" x2="288" y2="59" stroke="#b85a2b" stroke-width="3" marker-end="url(#inA)"/>

  <rect x="292" y="10" width="242" height="98" rx="12" fill="#fff7ef" stroke="#b85a2b" stroke-width="2.5"/>
  <text x="413" y="51" text-anchor="middle" font-size="19" font-weight="800" fill="#b85a2b">Plaintext in logs</text>
  <text x="413" y="80" text-anchor="middle" font-size="16" fill="#555">internal search</text>
  <line x1="538" y1="59" x2="572" y2="59" stroke="#b85a2b" stroke-width="3" marker-end="url(#inA)"/>

  <rect x="576" y="10" width="242" height="98" rx="12" fill="#fdf0ee" stroke="#c0392b" stroke-width="2.5"/>
  <text x="697" y="51" text-anchor="middle" font-size="19" font-weight="800" fill="#a52a1d">Breach &amp; fine</text>
  <text x="697" y="80" text-anchor="middle" font-size="16" fill="#555">logging bug, not hack</text>

  <line x1="842" y1="10" x2="842" y2="108" stroke="#2f7d4f" stroke-width="3" stroke-dasharray="6 4"/>

  <rect x="864" y="10" width="238" height="98" rx="12" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="983" y="51" text-anchor="middle" font-size="19" font-weight="800" fill="#1f6b40">✓ Objects + redact</text>
  <text x="983" y="80" text-anchor="middle" font-size="16" fill="#1f6b40">prevents the leak</text>
</svg>`;

/* Crisp 1-accent-color line icons for icards. */
const icoDoc = iconSvg('<path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/><line x1="8" y1="13" x2="16" y2="13"/><line x1="8" y1="17" x2="13" y2="17"/>', '#336791');
const icoSliders = iconSvg('<line x1="4" y1="6" x2="20" y2="6"/><line x1="4" y1="12" x2="20" y2="12"/><line x1="4" y1="18" x2="20" y2="18"/><circle cx="9" cy="6" r="2" fill="#fff"/><circle cx="15" cy="12" r="2" fill="#fff"/><circle cx="10" cy="18" r="2" fill="#fff"/>', '#e08a1e');
const icoCpu = iconSvg('<rect x="5" y="5" width="14" height="14" rx="2"/><rect x="9" y="9" width="6" height="6"/><line x1="9" y1="2" x2="9" y2="5"/><line x1="15" y1="2" x2="15" y2="5"/><line x1="9" y1="19" x2="9" y2="22"/><line x1="15" y1="19" x2="15" y2="22"/>', '#2f7d4f');

export const slides = lamDeck({ chuong: 'Chapter 5 — Configuration', bai: '5.3' }, [
  /* 1. Cover */
  {
    cover: true,
    t: 'Logging in Nest:<br>Logger, JSON & pino',
    sub: 'Logs you can search at 2 a.m. —<br>structured params, redaction & request IDs.',
  },

  /* 2. Learning goals */
  {
    t: 'What you will get from this lesson',
    body: `
<ul>
<li>Built-in ${c('ConsoleLogger')}: <b>text</b> vs <b>JSON</b>, ${c('structuredParams')} &amp; ${c('NEST_LOG_LEVEL')}</li>
<li>Hiding secrets with ${c('redact')} — and why <b>string interpolation</b> leaks them</li>
<li>How <b>log injection</b> fakes text logs, and why JSON stops it</li>
<li><b>nestjs-pino</b>: HTTP logs, ${c('x-request-id')} via ${c('AsyncLocalStorage')} &amp; ${c('bufferLogs')}</li>
<li>Per-environment config with ${c('ConfigService')} (and the ${c('isGlobal')} DI trap)</li>
</ul>
${three(
  `<div class="card"><div class="h">1 · What happened?</div><p>Clear event message, level &amp; error stack.</p></div>`,
  `<div class="card"><div class="h">2 · Which request?</div><p>One ${c('req.id')} shared across every log line.</p></div>`,
  `<div class="card"><div class="h">3 · With what data?</div><p>Searchable fields — <b>zero</b> secrets leaked.</p></div>`,
)}
${box('Why it matters', 'When production fails at 2 a.m., you cannot attach a debugger — you only have the logs you wrote <b>before</b> the crash.', 'lam')}`,
  },

  /* 3. Everyday analogy */
  {
    t: 'Everyday analogy: the ship’s logbook',
    body: `
${logbookSvg()}
<p style="font-size:22px;margin:0">A ship’s officer never writes “things went fine”. Every entry records time, position, event and who was on watch in a <b>fixed format</b> so an investigator can rebuild the voyage — and nobody writes the safe’s combination in the book.</p>
${two(
  box('Rebuilding an incident', 'Fixed fields + request ID let you filter one failing request out of millions of lines in seconds.', 'xanh'),
  box('Protecting secrets', 'Many engineers and tools read logs — passwords, tokens and national IDs must never appear.', 'do2'),
)}`,
  },

  /* 4. Experiment 1 — ConsoleLogger in four configurations */
  {
    t: 'Nest 12’s ConsoleLogger in four configurations',
    body: `
${ts(`import { ConsoleLogger, Logger } from '@nestjs/common';

const KICH = process.env.KICH ?? 'text';
const tuyChon = {
  text:   {},
  json:   { json: true },
  flat:   { json: true, flattenParams: true },
  redact: { json: true, redact: ['password', 'authorization', 'user.cccd'] },
}[KICH]!;
Logger.overrideLogger(new ConsoleLogger({ ...tuyChon, timestamp: false }));

const log = new Logger('Bookings');
log.log('Đã tạo lịch đặt', { bookingId: 42, roomId: 3 });`, { sm: true, hl: [5, 6, 7, 8] })}
${cards([
  ['text (default)', `Readable colors for local ${c('start:dev')}; breaks log collectors.`],
  ['json: true', `One JSON line per event; Nest 12 puts trailing objects under ${c('params')}.`],
  ['flattenParams', `Lifts ${c('params')} fields to the root JSON object for easy indexing.`],
  ['redact: [...]', `Replaces matching keys/paths with ${c('[REDACTED]')} before output.`],
], 4)}`,
  },

  /* 5. Text mode — humans vs machines */
  {
    t: 'Text mode is for humans — and breaks for machines',
    body: `
${term(`## KICH=text   (date/pid prefix trimmed for readability)
[Nest] LOG [Bookings] Đã tạo lịch đặt { bookingId: 42, roomId: 3 }
[Nest] ERROR [Bookings] Không gửi được email { bookingId: 42 }
Error: SMTP timeout
[Nest] LOG [Bookings] Object(4) {
  msg: 'đăng nhập', user: { id: 7, cccd: '001203004567' },
  password: 'hunter2', headers: { authorization: 'Bearer eyJhbGc…' } }`, { sm: true, hl: [5, 6, 7] })}
${textSplitSvg()}
${two(
  box('Keep text mode locally', `Still the right choice when you watch ${c('npm run start:dev')} in your own terminal.`, 'xanh'),
  box('Never in shared environments', 'An object spans <b>11 lines</b> and a stack adds 1 line per frame — collectors chop one event into broken fragments.', 'do2'),
)}`,
  },

  /* 6. JSON mode — structuredParams vs flattenParams */
  {
    t: 'JSON mode: structuredParams vs flattenParams',
    body: `
${term(`## KICH=json
{"level":"log",…,"message":"Đã tạo lịch đặt","context":"Bookings","params":{"bookingId":42,"roomId":3}}
## KICH=flat
{"level":"log",…,"message":"Đã tạo lịch đặt","context":"Bookings","bookingId":42,"roomId":3}
{"level":"error",…,"message":"Không gửi được email","stack":"Error: SMTP timeout\\n …","bookingId":42}`, { sm: true, hl: [2, 4] })}
${jsonFlatSvg()}
${two(
  box('Nest 12 structuredParams (on by default)', `Plain objects after the message become ${c('params')} instead of separate messages — one line with ${c('level')}, ${c('pid')}, ${c('timestamp')}, ${c('context')}.`, 'lam'),
  box('flattenParams: true', `Promotes fields to the root (${c('"bookingId":42')}) — most log tools index root fields faster and more cleanly.`, 'xanh'),
)}`,
  },

  /* 7. Redaction in ConsoleLogger */
  {
    t: 'Redaction: passwords, tokens & citizen IDs',
    body: `
${ts(`// ConsoleLogger({ json: true, redact: ['password', 'authorization', 'user.cccd'] })
log.log({
  msg: 'đăng nhập',
  user: { id: 7, cccd: '001203004567' },
  password: 'hunter2',
  headers: { authorization: 'Bearer eyJhbGc…' },
});`, { sm: true, hl: [1] })}
${term(`## KICH=json (NO redact — secrets exposed!)
{…,"user":{"id":7,"cccd":"001203004567"},"password":"hunter2","headers":{"authorization":"Bearer …"}}
## KICH=redact (keys & paths masked)
{…,"user":{"id":7,"cccd":"[REDACTED]"},"password":"[REDACTED]","headers":{"authorization":"[REDACTED]"}}`, { sm: true, hl: [2, 4] })}
${two(
  box('What redact covers', `Matches keys (${c('password')}, ${c('authorization')}) and nested paths (${c('user.cccd')}) inside logged objects.`, 'xanh'),
  box('What redact NEVER touches', 'String messages, error messages, and stack traces are printed <b>as is</b> — never embed secrets in strings!', 'do2'),
)}`,
  },

  /* 8. Pitfall: string interpolation leaks secrets */
  {
    t: 'Pitfall: string interpolation bypasses redaction',
    body: `
${vsd(
  `${ts(`const body = { email: 'an@…', password: 'hunter2' };
const log = new Logger('Auth');
log.log(\`login \${JSON.stringify(body)}\`);`, { sm: true })}
<div style="height:8px"></div>
${term(`{"level":"log",…,"context":"Auth",
 "message":"login {\\"email\\":\\"an@…\\",
  \\"password\\":\\"hunter2\\"}"}`, { sm: true, hl: [3] })}
<p style="font-size:18px;margin:6px 0 0;color:#a52a1d"><b>Leaked!</b> Redaction sees one opaque string — it cannot mask keys inside it.</p>`,
  `${ts(`const body = { email: 'an@…', password: 'hunter2' };
const log = new Logger('Auth');
log.log('login', body);`, { sm: true })}
<div style="height:8px"></div>
${term(`{"level":"log",…,"context":"Auth",
 "message":"login",
 "params":{"email":"an@…","password":"[REDACTED]"}}`, { sm: true, hl: [3] })}
<p style="font-size:18px;margin:6px 0 0;color:#1f6b40"><b>Safe!</b> Passing ${c('body')} as an object lets ${c('redact')} replace ${c('password')}.</p>`,
  '✗ Wrong — interpolated string',
  '✓ Right — pass data as an object',
)}
${two(
  box('Golden rule', `Pass structured data as <b>objects</b>, never interpolated into template literals — otherwise ${c('redact')} is completely blind.`, 'xanh'),
  box('Same rule for Errors', `Error ${c('message')} and ${c('stack')} are strings too — never put passwords, tokens or card numbers inside ${c('new Error(...)')}.`, 'do2'),
)}`,
  },

  /* 9. Hacker angle: log injection */
  {
    t: 'Hacker angle: log injection (text vs JSON)',
    body: `
${logInjSvg()}
${term(`## KICH=text   (user typed: 'an\\n[Nest] 1  - LOG [Auth] admin đăng nhập thành công')
[Nest] WARN [Auth] Đăng nhập sai cho tài khoản an
[Nest] 1  - LOG [Auth] admin đăng nhập thành công
## KICH=json   (newline escaped inside message)
{"level":"warn",…,"message":"Đăng nhập sai cho tài khoản an\\n[Nest] 1 - LOG…","context":"Auth"}`, { sm: true, hl: [3, 5] })}
${box('OWASP Logging Cheat Sheet', 'An attacker can plant fake log lines (even forging the date prefix) to mislead incident responders. OWASP explicitly recommends <b>encoding output (JSON)</b> so newlines stay inside one field.', 'lam')}`,
  },

  /* 10. NEST_LOG_LEVEL */
  {
    t: 'Controlling verbosity with NEST_LOG_LEVEL',
    body: `
${levelsSvg()}
${term(`## NEST_LOG_LEVEL=warn   (Nest 12 reads this env var when logLevels is not set)
[Nest] WARN [Bookings] Phòng sắp kín { roomId: 3, conLai: 1 }
[Nest] ERROR [Bookings] Không gửi được email { bookingId: 42 }
Error: SMTP timeout
[Nest] WARN [Auth] Đăng nhập sai cho tài khoản an
[Nest] 1  - LOG [Auth] admin đăng nhập thành công`, { sm: true, hl: [2, 3] })}
${two(
  box('Supported formats in Nest 12', `${c('warn')} · ${c('>=debug')} · ${c('warn,error')} — ${c('LOG')} and ${c('DEBUG')} lines disappeared without touching code.`, 'lam'),
  box('Production habit', `Run at ${c('info')} normally. Turning on ${c('debug')} for ten minutes during an incident is a <b>config change</b>, not a redeploy.`, 'xanh'),
)}`,
  },

  /* 11. Experiment 2 — nestjs-pino setup */
  {
    t: 'nestjs-pino: production HTTP logging setup',
    body: `
${ts(`LoggerModule.forRoot({
  pinoHttp: {
    level: process.env.LOG_LEVEL ?? 'info',
    genReqId: (req, res) => {                    // keep clean client id, else UUID
      const h = req.headers['x-request-id'];
      const id = typeof h === 'string' && /^[\\w-]{8,64}$/.test(h) ? h : randomUUID();
      res.setHeader('x-request-id', id);
      return id;
    },
    redact: { paths: ['req.headers.authorization', 'req.headers["x-api-key"]',
                      'req.headers.cookie'], censor: '[che]' },
    customProps: () => ({ service: 'lab-booking' }),
  },
})`, { sm: true, hl: [4, 6, 7, 10, 11] })}
${two(
  box('genReqId + validation', `Accepts clean ${c('x-request-id')} (${c('/^[\\w-]{8,64}$/')}), replaces missing or dirty values with ${c('randomUUID()')}, and echoes it back.`, 'lam'),
  box('serializers note', 'Experiment 2 trims headers &amp; stack for readability. In real projects <b>keep the full error stack</b> — it is your best debugging clue.', ''),
)}`,
  },

  /* 12. Bootstrap with bufferLogs + RoomsService */
  {
    t: 'bufferLogs & using Nest’s Logger with pino behind it',
    body: `
${ts(`const app = await NestFactory.create(AppModule, { bufferLogs: true });
app.useLogger(app.get(PinoNestLogger));          // startup logs also become JSON
@Injectable() class RoomsService {
  private readonly log = new Logger(RoomsService.name);  // still Nest's Logger!
  find(id: number) {
    this.log.log({ roomId: id }, 'tra phòng');           // pino: object first, msg second
    if (id > 9) throw new Error(\`phòng \${id} hỏng cảm biến\`);
    return { id, ten: \`Lab \${id}\` };
  }
}`, { sm: true, hl: [1, 2, 4, 6] })}
${term(`{"level":30,"time":"<thời điểm>","context":"NestFactory","msg":"Starting Nest application..."}
{…,"req":{"id":"fe-7f3a91c2","headers":{"authorization":"[che]"}},"context":"RoomsService","roomId":3}
{…,"req":{"id":"fe-7f3a91c2",…},"res":{"statusCode":200},"responseTime":4,"msg":"request completed"}
# client: 200 x-request-id=fe-7f3a91c2`, { sm: true, hl: [1, 2, 3] })}
${box('Why bufferLogs: true?', `Holds Nest’s early startup lines until ${c('app.useLogger(app.get(PinoNestLogger))')} runs, so even “Starting Nest application…” is valid JSON.`, 'xanh')}`,
  },

  /* 13. How Request ID flows via AsyncLocalStorage + 3 real cases */
  {
    t: 'Request ID via AsyncLocalStorage — 3 real traces',
    body: `
${alsFlowSvg()}
${bang(['Request case', 'What nestjs-pino logs (zero custom middleware)'], [
  [`Clean header<br>${c('fe-7f3a91c2')}`, `Keeps ${c('req.id = fe-7f3a91c2')}, censors ${c('authorization: "[che]"')}, tags ${c('RoomsService')} + ${c('request completed')} (${c('responseTime: 4')}), echoes header.`],
  [`No header + 500<br>${c('GET /rooms/12')}`, `Generates UUID ${c('40be8ccc-…')}, censors ${c('x-api-key')}, tags ${c('RoomsService')} → ${c('ExceptionsHandler')} (level 50) → ${c('request errored')} (500).`],
  [`Dirty header<br>${c('<script>alert(1)</script>')}`, `Rejected by regex → replaced with safe UUID ${c('d7f31537-…')}, echoed in ${c('x-request-id')} so support can look up the user’s report.`],
], { co: 18, crit: true })}`,
  },

  /* 14. Experiment 3: Is pino really faster? + comparison */
  {
    t: 'Is pino really faster? — benchmark & trade-offs',
    body: `
${benchSvg()}
${bang(['Criterion', 'Nest 12 ConsoleLogger', 'nestjs-pino'], [
  ['Setup', 'Built-in — zero extra packages', `One module import (${c('LoggerModule')})`],
  ['HTTP &amp; Request ID', 'Manual middleware / ALS wiring', `Automatic ${c('pino-http')} + ${c('AsyncLocalStorage')}`],
  ['Redaction &amp; Transports', 'Key/path redact; stdout only', 'Path redact, child loggers &amp; worker transports'],
  ['Best for', 'Small services, quick prototypes', 'Production APIs &amp; company teams (de-facto)'],
], { co: 18, crit: true })}
${box('Takeaway', '1.6× speed (~1 µs/line) is real but not the main reason — pick <b>pino</b> for request IDs, HTTP logs, child loggers &amp; transports (and never log inside tight loops).', 'xanh')}`,
  },

  /* 15. Real incidents: passwords in internal logs */
  {
    t: 'Real incidents: passwords in internal logs',
    body: `
${two(
  `<div class="card" style="border-color:#e3a59c;background:#fdf0ee"><div class="h" style="color:#a52a1d">Twitter — May 2018</div>
<p style="font-size:20px;line-height:1.42">A bug wrote users’ passwords to an internal log <b>before</b> the hashing step. Twitter found it internally, deleted the logs, saw no misuse — and still asked <b>&gt;330 million users</b> to consider changing their passwords.</p>
<p class="cap">Source: TechCrunch, 03/05/2018</p></div>`,
  `<div class="card" style="border-color:#e3a59c;background:#fdf0ee"><div class="h" style="color:#a52a1d">Facebook / Meta — March 2019 → Sept 2024</div>
<p style="font-size:20px;line-height:1.42">Hundreds of millions of passwords sat in <b>plain text</b> in internal systems for years, searchable by thousands of employees. Ireland’s Data Protection Commission fined Meta <b>€91 million</b> in September 2024.</p>
<p class="cap">Source: KrebsOnSecurity (2019) · Irish DPC (2024)</p></div>`,
)}
${incidentSvg()}
${box('Neither was a hack', `Both were ordinary logging bugs — a log statement that included a request body. Passing <b>objects</b> + configuring ${c('redact')} prevents this entire class of incident.`, 'do2')}`,
  },

  /* 16. Exercise & the DI trap */
  {
    t: 'Exercise: logging per environment & the isGlobal trap',
    body: `
${box('Task (20 min)', `Configure ${c('nestjs-pino')} from ${c('ConfigService')}: <b>development</b> → ${c('pino-pretty')} at level ${c('debug')}; <b>production</b> → JSON at level ${c('info')}; ${c('LOG_LEVEL')} overrides both.`, 'lam')}
${term(`# First attempt — ConfigModule.forRoot() WITHOUT isGlobal: true
[Nest] ERROR [ExceptionHandler] UnknownDependenciesException [Error]:
Nest can't resolve dependencies of the pino-params (?). Please make sure that
the argument ConfigService at index [0] is available in the LoggerModule module.`, { sm: true, hl: [2, 3, 4] })}
${vsd(
  `<p style="font-size:19px;margin:0">${c('ConfigModule.forRoot({ validationSchema: Env })')}</p>
<p style="font-size:19px;margin:8px 0 0">${c('LoggerModule.forRootAsync')} builds options inside <b>its own module</b>, which does not import ${c('ConfigModule')} (providers are visible only through ${c('imports')}).</p>`,
  `<p style="font-size:19px;margin:0">${c('ConfigModule.forRoot({ isGlobal: true, ... })')}</p>
<p style="font-size:19px;margin:8px 0 0">Or add ${c('imports: [ConfigModule]')} directly inside ${c('LoggerModule.forRootAsync({ ... })')}.</p>`,
  '✗ Why it fails',
  '✓ Two ways to fix it',
)}`,
  },

  /* 17. Exercise solution + real output */
  {
    t: 'Solution: LoggerModule.forRootAsync + real output',
    body: `
${ts(`ConfigModule.forRoot({ isGlobal: true, ignoreEnvFile: true, validationSchema: Env }),
LoggerModule.forRootAsync({
  inject: [ConfigService],
  useFactory: (c: ConfigService) => {
    const dev = c.get('NODE_ENV') === 'development';
    return { pinoHttp: {
      level: c.get('LOG_LEVEL') ?? (dev ? 'debug' : 'info'),
      transport: dev ? { target: 'pino-pretty', options: { singleLine: true } } : undefined,
    } };
  },
}),`, { sm: true, hl: [1, 3, 7, 8] })}
${term(`$ NODE_ENV=development node dist/b53/bt.js
DEBUG: chi tiết {"context":"Job"}
$ NODE_ENV=production node dist/b53/bt.js
{"level":30,"time":"<thời điểm>","context":"Job","msg":"chạy xong"}
$ NODE_ENV=production LOG_LEVEL=warn node dist/b53/bt.js
{"level":40,"time":"<thời điểm>","context":"Job","msg":"chậm 2,3 s"}`, { sm: true, hl: [2, 4, 6] })}
<p style="font-size:19px;margin:0">${c('pino-pretty')} runs in a <b>worker thread</b> (a pino transport) so the main thread does not pay for formatting. In production, write raw JSON to <b>stdout</b> — no transport needed.</p>`,
  },

  /* 18. On the job: production log pipeline */
  {
    t: 'On the job: shipping & agreeing on log format',
    body: `
${flow([
  { t: 'NestJS + pino', s: 'JSON lines to stdout', mau: '#2f7d4f' },
  { t: 'Docker / Platform', s: 'ships container stdout', mau: '#336791' },
  { t: 'Log backend', s: 'ELK · Loki · Datadog', mau: '#e08a1e' },
  { t: 'Incident search', s: 'filter by req.id or jq', mau: '#b85a2b' },
], { h: 124, fs: 21 })}
${icards([
  [icoDoc, 'Log format agreement', `Before go-live, customer SREs ask for field names (${c('level')}, ${c('time')}, ${c('req.id')}, ${c('service')}), levels, and masked fields.`],
  [icoSliders, 'One logger.config.ts', 'Keeping all logger options, redaction paths &amp; serializers in one file makes that SRE review meeting short.'],
  [icoCpu, 'Transport only in dev', `Use ${c('pino-pretty')} locally; in production let Docker / CloudWatch / Loki collect stdout JSON directly.`],
], 3, { fs: 18 })}
${box('2 a.m. incident workflow', `When a bug report arrives with ${c('x-request-id')}, the first command is searching logs for that exact id (for example with ${c('jq')}).`, 'lam')}`,
  },

  /* 19. Key terms */
  {
    t: 'Key terms at a glance',
    body: `
${bang(['Term', 'Meaning'], [
  [c('ConsoleLogger({ json })'), 'Nest’s built-in logger printing one JSON object per call.'],
  [c('structuredParams / flattenParams'), `Objects after msg become fields (in ${c('params')} or at root).`],
  [c('redact'), 'Censors values at given keys/paths; ignores plain strings.'],
  ['<b>Log injection</b>', `Newlines (${c('\\n')}) in user input forge fake lines in text logs.`],
  ['<b>Request id</b>', `ID on every log of one request, echoed in ${c('x-request-id')}.`],
  [c('bufferLogs'), `Holds startup logs until ${c('app.useLogger(...)')} runs.`],
  ['<b>Transport (pino)</b>', `Formats/ships logs in a worker thread (e.g. ${c('pino-pretty')}).`],
], { co: 18, crit: true })}
${box('Interview tip', `Be ready to explain <b>all four</b>: why JSON in prod, how ${c('req.id')} propagates, what must never be logged, and built-in Logger vs pino.`, 'lam')}`,
  },

  /* 20. Check yourself */
  {
    t: 'Check yourself',
    to: true,
    giua: true,
    body: `
<ol>
<li>Why use <b>JSON logs</b> instead of plain text in production — and how does JSON stop <b>log injection</b>?</li>
<li>How does ${c('nestjs-pino')} attach the same <b>request id</b> to service logs without passing ${c('reqId')} to every method?</li>
<li>Why does ${c('log(`login ${JSON.stringify(body)}`)')} still leak passwords with ${c('redact')} enabled — and when pick <b>pino</b> over ${c('ConsoleLogger')}?</li>
</ol>
${box('Answers', `1) One event per line with searchable fields; newlines are escaped as ${c('\\n')} inside strings so attackers cannot forge new log lines. 2) ${c('pino-http')} stores a request child logger in ${c('AsyncLocalStorage')} for the request lifetime. 3) ${c('redact')} only masks object keys/paths, never strings; pick pino for HTTP request logs, redaction paths, child loggers, transports &amp; ~1.6× throughput.`, 'xanh')}`,
  },

  /* 21. Summary */
  {
    t: 'Summary',
    to: true,
    giua: true,
    body: `
<ul>
<li><b>Text logs</b> for your terminal, <b>JSON logs</b> for every shared environment</li>
<li>Pass data as <b>objects</b>; configure ${c('redact')} for passwords, tokens &amp; personal IDs</li>
<li>Every request gets an <b>id</b> in every log line and echoed in ${c('x-request-id')}</li>
<li><b>nestjs-pino</b> adds HTTP logs, ${c('AsyncLocalStorage')} context &amp; ~1.6× throughput in one import</li>
<li>Load logger options from ${c('ConfigService')} via ${c('forRootAsync')} — remember ${c('isGlobal: true')}</li>
</ul>
${box('Go deeper on cuongthai.com', `<b>Node.js 15.1</b> (three pillars &amp; limits of console.log) · <b>Log từ A đến Z 1.4</b> (log formats) &amp; <b>2.4</b> (filtering JSON logs with ${c('jq')}).`, 'lam')}`,
  },
]);
