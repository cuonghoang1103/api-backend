/**
 * sb-05-1 — Spring Boot · Chapter 5 · Lesson 5.1 "Jakarta Bean Validation" (slide EN, kiểu FU).
 * Nguồn: ngu-canh/bai-web.html (V51App trên Spring Boot 4.1.2, Hibernate Validator 9.1.5.Final,
 * Temurin 21.0.12.1; so sánh Express 5.3.0 + zod 4.6.7 trên Node 22).
 */
import { lamDeck, java, sql, term, bang, two, cot, box, steps, icards, iconSvg, vsd, c } from './_sb-chung.mjs';

export const deck = {
  key: 'sb-05-1',
  code: 'SB 5.1',
  title: 'Jakarta Bean Validation',
  sub: 'DTO annotations · @Valid · edges · ReDoS defense',
};

/* SVG 1 (Slide 3): Quầy đăng ký toà Alpha — ví dụ đời thường trước định nghĩa. */
const deskSvg = () => `<svg viewBox="0 0 1110 290" width="1110" height="290" font-family="Arial">
  <defs>
    <marker id="arB" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#b85a2b"/></marker>
    <marker id="arG" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#2f7d4f"/></marker>
    <marker id="arR" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#c0392b"/></marker>
  </defs>
  <rect x="8" y="24" width="244" height="202" rx="14" fill="#eef4fa" stroke="#336791" stroke-width="3"/>
  <text x="130" y="64" text-anchor="middle" font-size="22" font-weight="800" fill="#245077">Paper Form</text>
  <text x="130" y="92" text-anchor="middle" font-size="18" fill="#555">= Incoming DTO</text>
  <rect x="30" y="108" width="200" height="98" rx="8" fill="#fff" stroke="#c9dbec" stroke-width="2"/>
  <text x="44" y="135" font-size="16" fill="#404040">• Name, email</text>
  <text x="44" y="160" font-size="16" fill="#404040">• 10-digit phone</text>
  <text x="44" y="185" font-size="16" fill="#404040">• Future date, ≤ 4h</text>

  <line x1="256" y1="100" x2="338" y2="100" stroke="#b85a2b" stroke-width="3.5" marker-end="url(#arB)"/>
  <text x="297" y="88" text-anchor="middle" font-size="16" font-weight="700" fill="#b85a2b">submit</text>
  <line x1="340" y1="168" x2="258" y2="168" stroke="#c0392b" stroke-width="3" stroke-dasharray="6 4" marker-end="url(#arR)"/>
  <text x="299" y="192" text-anchor="middle" font-size="16" font-weight="700" fill="#c0392b">400 reject</text>

  <rect x="346" y="12" width="374" height="226" rx="14" fill="#fff7ef" stroke="#e08a1e" stroke-width="3.5"/>
  <text x="533" y="48" text-anchor="middle" font-size="23" font-weight="800" fill="#b85a2b">Registration Desk Clerk</text>
  <text x="533" y="75" text-anchor="middle" font-size="18" fill="#555">= Bean Validation at controller door</text>
  <rect x="370" y="90" width="326" height="104" rx="8" fill="#fff" stroke="#f0d5b8" stroke-width="2"/>
  <text x="386" y="116" font-size="17" fill="#1f6b40" font-weight="700">✓ Name filled in · Phone 10 digits</text>
  <text x="386" y="144" font-size="17" fill="#1f6b40" font-weight="700">✓ Date is not last year</text>
  <text x="386" y="172" font-size="17" fill="#1f6b40" font-weight="700">✓ Duration ≤ 4 hours (240 min)</text>
  <text x="533" y="222" text-anchor="middle" font-size="17" font-weight="700" fill="#9a4a12">2-second glance · zero DB lookup</text>

  <line x1="724" y1="125" x2="814" y2="125" stroke="#2f7d4f" stroke-width="3.5" marker-end="url(#arG)"/>
  <text x="769" y="112" text-anchor="middle" font-size="16" font-weight="700" fill="#1f6b40">valid</text>

  <rect x="822" y="24" width="280" height="202" rx="14" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="3"/>
  <text x="962" y="64" text-anchor="middle" font-size="22" font-weight="800" fill="#1f6b40">Lab Manager</text>
  <text x="962" y="92" text-anchor="middle" font-size="18" fill="#555">= Service layer (5.3)</text>
  <rect x="844" y="108" width="236" height="98" rx="8" fill="#fff" stroke="#b9dec6" stroke-width="2"/>
  <text x="962" y="138" text-anchor="middle" font-size="17" font-weight="700" fill="#262626">“Is the lab free</text>
  <text x="962" y="164" text-anchor="middle" font-size="17" font-weight="700" fill="#262626">at 9:00?”</text>
  <text x="962" y="191" text-anchor="middle" font-size="16" fill="#666">needs the database</text>

  <text x="555" y="274" text-anchor="middle" font-size="18" font-weight="700" fill="#404040">Write rules once on the form (DTO); Spring checks them automatically before your controller runs.</text>
</svg>`;

/* SVG 2 (Slide 4): Luồng xử lý request trong Spring MVC (Jackson → @Valid → Controller → Service). */
const pipelineSvg = () => `<svg viewBox="0 0 1110 278" width="1110" height="278" font-family="Arial">
  <defs>
    <marker id="pA" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#b85a2b"/></marker>
    <marker id="pR" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#c0392b"/></marker>
    <marker id="pG" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#2f7d4f"/></marker>
  </defs>
  <rect x="8" y="18" width="212" height="104" rx="12" fill="#f5f5f5" stroke="#666" stroke-width="2.5"/>
  <text x="114" y="58" text-anchor="middle" font-size="22" font-weight="800" fill="#333">HTTP JSON</text>
  <text x="114" y="88" text-anchor="middle" font-size="17" fill="#555">POST /v2/bookings</text>

  <line x1="222" y1="70" x2="270" y2="70" stroke="#b85a2b" stroke-width="3" marker-end="url(#pA)"/>

  <rect x="276" y="18" width="234" height="104" rx="12" fill="#eef4fa" stroke="#336791" stroke-width="3"/>
  <text x="393" y="58" text-anchor="middle" font-size="22" font-weight="800" fill="#245077">1. Jackson 3</text>
  <text x="393" y="88" text-anchor="middle" font-size="17" fill="#555">JSON → Java record</text>

  <line x1="512" y1="70" x2="560" y2="70" stroke="#b85a2b" stroke-width="3" marker-end="url(#pA)"/>

  <rect x="566" y="14" width="256" height="112" rx="12" fill="#fff7ef" stroke="#e08a1e" stroke-width="4"/>
  <text x="694" y="56" text-anchor="middle" font-size="22" font-weight="800" fill="#b85a2b">2. @Valid Gate</text>
  <text x="694" y="86" text-anchor="middle" font-size="17" fill="#555">Hibernate Validator</text>
  <text x="694" y="110" text-anchor="middle" font-size="16" font-weight="700" fill="#9a4a12">runs before controller</text>

  <line x1="824" y1="70" x2="872" y2="70" stroke="#b85a2b" stroke-width="3" marker-end="url(#pA)"/>

  <rect x="878" y="18" width="224" height="104" rx="12" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="3"/>
  <text x="990" y="58" text-anchor="middle" font-size="22" font-weight="800" fill="#1f6b40">3. Controller</text>
  <text x="990" y="88" text-anchor="middle" font-size="17" fill="#555">createV2(req) runs</text>

  <line x1="393" y1="124" x2="393" y2="180" stroke="#c0392b" stroke-width="3" marker-end="url(#pR)"/>
  <text x="406" y="158" font-size="16" font-weight="700" fill="#c0392b">parse / type fail</text>
  <rect x="248" y="188" width="290" height="76" rx="10" fill="#fdf0ee" stroke="#c0392b" stroke-width="2.5"/>
  <text x="393" y="220" text-anchor="middle" font-size="20" font-weight="800" fill="#a52a1d">400 Bad Request</text>
  <text x="393" y="246" text-anchor="middle" font-size="16" fill="#555">before @Valid even runs</text>

  <line x1="694" y1="128" x2="694" y2="180" stroke="#c0392b" stroke-width="3" marker-end="url(#pR)"/>
  <text x="708" y="158" font-size="16" font-weight="700" fill="#c0392b">any violation</text>
  <rect x="556" y="188" width="276" height="76" rx="10" fill="#fdf0ee" stroke="#c0392b" stroke-width="2.5"/>
  <text x="694" y="220" text-anchor="middle" font-size="20" font-weight="800" fill="#a52a1d">400 Bad Request</text>
  <text x="694" y="246" text-anchor="middle" font-size="16" fill="#555">your code never executes</text>

  <line x1="990" y1="124" x2="990" y2="180" stroke="#2f7d4f" stroke-width="3" marker-end="url(#pG)"/>
  <rect x="878" y="188" width="224" height="76" rx="10" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="990" y="220" text-anchor="middle" font-size="20" font-weight="800" fill="#1f6b40">Service + DB</text>
  <text x="990" y="246" text-anchor="middle" font-size="16" fill="#555">business rules (5.3)</text>
</svg>`;

/* SVG 3 (Slide 6): Ma trận trực quan @NotNull vs @NotEmpty vs @NotBlank. */
const nullEmptyBlankSvg = () => {
  const rows = [
    ['null', false, false, false],
    ['""', true, false, false],
    ['"   "', true, true, false],
    ['"Lan"', true, true, true],
  ];
  const cols = [
    { name: '@NotNull', sub: 'not null', x: 295, mau: '#336791' },
    { name: '@NotEmpty', sub: 'not null &amp; len &gt; 0', x: 565, mau: '#e08a1e' },
    { name: '@NotBlank', sub: 'non-whitespace char', x: 835, mau: '#2f7d4f' },
  ];
  let s = `<svg viewBox="0 0 1110 310" width="1110" height="310" font-family="Arial">`;
  s += `<rect x="827" y="4" width="275" height="302" rx="14" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="3"/>`;
  s += `<text x="145" y="40" text-anchor="middle" font-size="20" font-weight="800" fill="#404040">Input value</text>`;
  cols.forEach((col) => {
    s += `<text x="${col.x + 128}" y="34" text-anchor="middle" font-size="21" font-weight="800" fill="${col.mau}" font-family="Menlo,monospace">${col.name}</text>`;
    s += `<text x="${col.x + 128}" y="58" text-anchor="middle" font-size="16" fill="#555">${col.sub}</text>`;
  });
  rows.forEach(([val, a, b, d], r) => {
    const y = 74 + r * 56;
    s += `<rect x="16" y="${y}" width="256" height="46" rx="8" fill="#f3f0ea" stroke="#d8cfc0" stroke-width="2"/>`;
    s += `<text x="144" y="${y + 30}" text-anchor="middle" font-size="21" font-weight="700" fill="#7a3d12" font-family="Menlo,monospace">${val}</text>`;
    [a, b, d].forEach((ok, j) => {
      const cx = cols[j].x + 128;
      s += `<rect x="${cols[j].x + 18}" y="${y}" width="220" height="46" rx="8" fill="${ok ? '#f1f9f4' : '#fdf0ee'}" stroke="${ok ? '#2f7d4f' : '#c0392b'}" stroke-width="2"/>`;
      s += `<text x="${cx}" y="${y + 30}" text-anchor="middle" font-size="19" font-weight="800" fill="${ok ? '#1f6b40' : '#b0281a'}">${ok ? '✓ valid' : '✗ rejected'}</text>`;
    });
  });
  return s + '</svg>';
};

/* SVG 4 (Slide 9): Hai đường validate → hai ngoại lệ khác nhau, cả hai thành HTTP 400. */
const twoExceptionsSvg = () => `<svg viewBox="0 0 1110 206" width="1110" height="206" font-family="Arial">
  <defs><marker id="eA" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#b85a2b"/></marker></defs>
  <rect x="8" y="10" width="328" height="82" rx="12" fill="#eef4fa" stroke="#336791" stroke-width="3"/>
  <text x="172" y="44" text-anchor="middle" font-size="20" font-weight="800" fill="#245077" font-family="Menlo,monospace">@Valid @RequestBody</text>
  <text x="172" y="72" text-anchor="middle" font-size="17" fill="#555">JSON request body DTO</text>
  <line x1="338" y1="51" x2="386" y2="51" stroke="#b85a2b" stroke-width="3" marker-end="url(#eA)"/>
  <rect x="392" y="10" width="466" height="82" rx="12" fill="#fff7ef" stroke="#e08a1e" stroke-width="3"/>
  <text x="625" y="44" text-anchor="middle" font-size="19" font-weight="800" fill="#b85a2b" font-family="Menlo,monospace">MethodArgumentNotValidException</text>
  <text x="625" y="72" text-anchor="middle" font-size="17" fill="#555">carries field paths (startAt, contact.phone)</text>
  <line x1="860" y1="51" x2="908" y2="51" stroke="#b85a2b" stroke-width="3" marker-end="url(#eA)"/>
  <rect x="914" y="10" width="188" height="82" rx="12" fill="#fdf0ee" stroke="#c0392b" stroke-width="3"/>
  <text x="1008" y="58" text-anchor="middle" font-size="23" font-weight="800" fill="#a52a1d">HTTP 400</text>

  <rect x="8" y="114" width="328" height="82" rx="12" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="3"/>
  <text x="172" y="148" text-anchor="middle" font-size="17" font-weight="800" fill="#1f6b40" font-family="Menlo,monospace">@PathVariable/@RequestParam</text>
  <text x="172" y="176" text-anchor="middle" font-size="16" fill="#555">Spring 6.1+: no @Validated needed</text>
  <line x1="338" y1="155" x2="386" y2="155" stroke="#b85a2b" stroke-width="3" marker-end="url(#eA)"/>
  <rect x="392" y="114" width="466" height="82" rx="12" fill="#fff7ef" stroke="#e08a1e" stroke-width="3"/>
  <text x="625" y="148" text-anchor="middle" font-size="19" font-weight="800" fill="#b85a2b" font-family="Menlo,monospace">HandlerMethodValidationException</text>
  <text x="625" y="176" text-anchor="middle" font-size="17" fill="#555">direct constraint on method parameter</text>
  <line x1="860" y1="155" x2="908" y2="155" stroke="#b85a2b" stroke-width="3" marker-end="url(#eA)"/>
  <rect x="914" y="114" width="188" height="82" rx="12" fill="#fdf0ee" stroke="#c0392b" stroke-width="3"/>
  <text x="1008" y="162" text-anchor="middle" font-size="23" font-weight="800" fill="#a52a1d">HTTP 400</text>
</svg>`;

/* SVG 5 (Slide 10): Lan xuống đối tượng lồng — quên @Valid vs có @Valid. */
const cascadeSvg = () => `<svg viewBox="0 0 1110 218" width="1110" height="218" font-family="Arial">
  <defs>
    <marker id="cG" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#2f7d4f"/></marker>
    <marker id="cB" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#336791"/></marker>
  </defs>
  <rect x="8" y="6" width="538" height="206" rx="14" fill="#fdf0ee" stroke="#c0392b" stroke-width="2.5"/>
  <text x="277" y="36" text-anchor="middle" font-size="20" font-weight="800" fill="#a52a1d">✗ Forgot @Valid on contact (silent hole)</text>
  <rect x="20" y="58" width="96" height="74" rx="10" fill="#fff" stroke="#336791" stroke-width="2.5"/>
  <text x="68" y="90" text-anchor="middle" font-size="19" font-weight="800" fill="#245077">Req</text>
  <text x="68" y="116" text-anchor="middle" font-size="16" fill="#2f7d4f">@Valid</text>
  <line x1="118" y1="95" x2="206" y2="95" stroke="#336791" stroke-width="3" marker-end="url(#cB)"/>
  <text x="162" y="82" text-anchor="middle" font-size="16" font-weight="700" fill="#336791">@NotNull</text>
  <rect x="212" y="58" width="116" height="74" rx="10" fill="#fff" stroke="#336791" stroke-width="2.5"/>
  <text x="270" y="90" text-anchor="middle" font-size="19" font-weight="800" fill="#245077">Contact</text>
  <text x="270" y="116" text-anchor="middle" font-size="16" fill="#2f7d4f">✓ non-null</text>
  <line x1="350" y1="54" x2="350" y2="138" stroke="#c0392b" stroke-width="4"/>
  <text x="350" y="158" text-anchor="middle" font-size="16" font-weight="800" fill="#c0392b">stops!</text>
  <rect x="372" y="58" width="158" height="74" rx="10" fill="#fff" stroke="#999" stroke-width="2" stroke-dasharray="6 4"/>
  <text x="451" y="90" text-anchor="middle" font-size="18" font-weight="700" fill="#777" font-family="Menlo,monospace">phone: ""</text>
  <text x="451" y="116" text-anchor="middle" font-size="16" fill="#a52a1d">SKIPPED</text>
  <text x="277" y="194" text-anchor="middle" font-size="17" font-weight="700" fill="#a52a1d">POST /nested {"contact":{"phone":""}} → HTTP 200!</text>

  <rect x="564" y="6" width="538" height="206" rx="14" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="833" y="36" text-anchor="middle" font-size="20" font-weight="800" fill="#1f6b40">✓ @Valid cascades into nested records</text>
  <rect x="576" y="58" width="96" height="74" rx="10" fill="#fff" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="624" y="90" text-anchor="middle" font-size="19" font-weight="800" fill="#1f6b40">Req</text>
  <text x="624" y="116" text-anchor="middle" font-size="16" fill="#2f7d4f">@Valid</text>
  <line x1="674" y1="95" x2="754" y2="95" stroke="#2f7d4f" stroke-width="3" marker-end="url(#cG)"/>
  <text x="714" y="82" text-anchor="middle" font-size="16" font-weight="700" fill="#1f6b40">@Valid</text>
  <rect x="760" y="58" width="116" height="74" rx="10" fill="#fff" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="818" y="90" text-anchor="middle" font-size="19" font-weight="800" fill="#1f6b40">Contact</text>
  <text x="818" y="116" text-anchor="middle" font-size="16" fill="#555">cascades</text>
  <line x1="878" y1="95" x2="924" y2="95" stroke="#2f7d4f" stroke-width="3" marker-end="url(#cG)"/>
  <rect x="930" y="58" width="156" height="74" rx="10" fill="#fdf0ee" stroke="#c0392b" stroke-width="2.5"/>
  <text x="1008" y="90" text-anchor="middle" font-size="18" font-weight="700" fill="#a52a1d" font-family="Menlo,monospace">phone: ""</text>
  <text x="1008" y="116" text-anchor="middle" font-size="16" font-weight="700" fill="#a52a1d">CAUGHT!</text>
  <text x="833" y="194" text-anchor="middle" font-size="17" font-weight="700" fill="#1f6b40">Logs contact.phone → HTTP 400</text>
</svg>`;

/* SVG 6 (Slide 13): Thước đơn vị UTF-16 cho @Size(max = 5) — NFC vs NFD vs Emoji. */
const utf16Svg = () => {
  const rows = [
    { label: '"Hoàng" (NFC)', units: ['H', 'o', 'à', 'n', 'g'], ok: true, res: '✓ length() = 5' },
    { label: '"Hoàng" (NFD)', units: ['H', 'o', 'a', '\\u0300', 'n', 'g'], ok: false, res: '✗ len = 6 (macOS paste)' },
    { label: '"🐱🐱🐱" (3 emoji)', units: ['D83D', 'DC31', 'D83D', 'DC31', 'D83D', 'DC31'], ok: false, res: '✗ len = 6 (3 codePoints)' },
  ];
  const x0 = 266, bw = 68, bh = 44;
  const limX = x0 + 5 * bw;
  let s = `<svg viewBox="0 0 1110 236" width="1110" height="236" font-family="Arial">`;
  s += `<text x="${limX}" y="22" text-anchor="middle" font-size="18" font-weight="800" fill="#b85a2b" font-family="Menlo,monospace">@Size(max = 5)</text>`;
  s += `<line x1="${limX}" y1="30" x2="${limX}" y2="230" stroke="#e08a1e" stroke-width="3.5" stroke-dasharray="7 5"/>`;
  rows.forEach((r, idx) => {
    const y = 42 + idx * 62;
    s += `<text x="14" y="${y + 29}" font-size="19" font-weight="700" fill="#262626">${r.label}</text>`;
    r.units.forEach((u, k) => {
      const over = k >= 5;
      const fill = over ? '#fde2e0' : (idx === 2 ? '#fff7ef' : '#eef4fa');
      const stroke = over ? '#c0392b' : (idx === 2 ? '#e08a1e' : '#336791');
      s += `<rect x="${x0 + k * bw}" y="${y}" width="${bw}" height="${bh}" fill="${fill}" stroke="${stroke}" stroke-width="2"/>`;
      s += `<text x="${x0 + k * bw + bw / 2}" y="${y + 29}" text-anchor="middle" font-size="${u.length > 4 ? 16 : 18}" font-weight="700" fill="${over ? '#a52a1d' : '#262626'}" font-family="Menlo,monospace">${u}</text>`;
    });
    s += `<text x="702" y="${y + 29}" font-size="19" font-weight="800" fill="${r.ok ? '#1f6b40' : '#b0281a'}">${r.res}</text>`;
  });
  return s + '</svg>';
};

/* SVG 7 (Slide 14): Biểu đồ cột O(n²) thời gian phản hồi thực đo khi gặp ReDoS vs @Size(max = 500). */
const redosChartSvg = () => `<svg viewBox="0 0 530 470" width="530" height="470" font-family="Arial">
  <rect x="4" y="4" width="522" height="462" rx="14" fill="#fffaf5" stroke="#e3c9ae" stroke-width="2"/>
  <text x="265" y="38" text-anchor="middle" font-size="21" font-weight="800" fill="#262626">Measured latency: N spaces + "x"</text>
  <line x1="56" y1="362" x2="500" y2="362" stroke="#404040" stroke-width="2.5"/>
  <line x1="56" y1="68" x2="56" y2="362" stroke="#404040" stroke-width="2.5"/>
  <text x="48" y="366" text-anchor="end" font-size="16" fill="#666">0s</text>
  <text x="48" y="218" text-anchor="end" font-size="16" fill="#666">1.7s</text>
  <text x="48" y="80" text-anchor="end" font-size="16" fill="#666">3.4s</text>

  <rect x="82" y="344" width="76" height="18" rx="4" fill="#e08a1e"/>
  <text x="120" y="336" text-anchor="middle" font-size="17" font-weight="800" fill="#b85a2b">0.22 s</text>
  <text x="120" y="388" text-anchor="middle" font-size="16" font-weight="700" fill="#404040">10k raw</text>

  <rect x="190" y="290" width="76" height="72" rx="4" fill="#d96b1f"/>
  <text x="228" y="280" text-anchor="middle" font-size="17" font-weight="800" fill="#b85a2b">0.85 s</text>
  <text x="228" y="388" text-anchor="middle" font-size="16" font-weight="700" fill="#404040">20k raw</text>

  <rect x="298" y="80" width="76" height="282" rx="4" fill="#c0392b"/>
  <text x="336" y="70" text-anchor="middle" font-size="19" font-weight="800" fill="#a52a1d">3.36 s</text>
  <text x="336" y="388" text-anchor="middle" font-size="16" font-weight="700" fill="#a52a1d">40k raw</text>

  <path d="M126,314 Q234,256 292,126" fill="none" stroke="#c0392b" stroke-width="3" stroke-dasharray="6 4"/>
  <rect x="70" y="96" width="186" height="58" rx="8" fill="#fdf0ee" stroke="#c0392b" stroke-width="2"/>
  <text x="163" y="121" text-anchor="middle" font-size="17" font-weight="800" fill="#a52a1d">O(n²) explosion</text>
  <text x="163" y="144" text-anchor="middle" font-size="16" fill="#555">×2 input → ×4 time</text>

  <rect x="406" y="356" width="76" height="6" rx="2" fill="#2f7d4f"/>
  <rect x="386" y="246" width="116" height="64" rx="8" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="444" y="274" text-anchor="middle" font-size="18" font-weight="800" fill="#1f6b40">10 ms</text>
  <text x="444" y="298" text-anchor="middle" font-size="16" font-weight="700" fill="#1f6b40">HTTP 400</text>
  <line x1="444" y1="312" x2="444" y2="352" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="444" y="388" text-anchor="middle" font-size="16" font-weight="700" fill="#1f6b40">40k safe</text>

  <text x="265" y="426" text-anchor="middle" font-size="17" font-weight="700" fill="#1f6b40">@Size(max = 500) refuses before trimEnd() runs</text>
  <text x="265" y="450" text-anchor="middle" font-size="16" fill="#666">Spring Boot 4.1.2 · Java 21 · 4 CPU container</text>
</svg>`;

/* SVG 8 (Slide 16): So sánh thực thi regex ([A-Za-z]+\s?)* trên Java 21 vs Node 22. */
const javaVsNodeSvg = () => `<svg viewBox="0 0 1110 202" width="1110" height="202" font-family="Arial">
  <rect x="8" y="6" width="538" height="190" rx="14" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="277" y="36" text-anchor="middle" font-size="19" font-weight="800" fill="#1f6b40">Java 21 · 200 Tomcat threads + JDK cache</text>
  <rect x="28" y="54" width="498" height="44" rx="8" fill="#fff" stroke="#b9dec6" stroke-width="2"/>
  <rect x="34" y="60" width="16" height="32" rx="4" fill="#2f7d4f"/>
  <text x="64" y="82" font-size="18" font-weight="800" fill="#1f6b40">28–30 "a" + "!": 0.3–0.4 ms</text>
  <text x="28" y="130" font-size="17" fill="#333">• JDK caches failed positions in greedy loops</text>
  <text x="28" y="158" font-size="17" fill="#333">• Polynomial O(n²) still hurts 1 thread</text>
  <text x="28" y="184" font-size="16" fill="#1f6b40" font-weight="700">  (other 199 threads still answer /health)</text>

  <rect x="564" y="6" width="538" height="190" rx="14" fill="#fdf0ee" stroke="#c0392b" stroke-width="2.5"/>
  <text x="833" y="36" text-anchor="middle" font-size="19" font-weight="800" fill="#a52a1d">Node 22 · 1 Event Loop (blocks all traffic!)</text>
  <rect x="584" y="54" width="498" height="38" rx="7" fill="#c0392b"/>
  <text x="833" y="79" text-anchor="middle" font-size="17" font-weight="800" fill="#fff">POST /name (28 "a" + "!"): 10.85 s</text>
  <rect x="614" y="102" width="468" height="38" rx="7" fill="#e08a1e"/>
  <text x="848" y="127" text-anchor="middle" font-size="17" font-weight="800" fill="#fff">GET /health (0.5 s later): waited 10.35 s!</text>
  <text x="833" y="174" text-anchor="middle" font-size="17" font-weight="700" fill="#a52a1d">One regex froze the entire Node process</text>
</svg>`;

const icShield = iconSvg('<path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/><path d="M9 12l2 2 4-4"/>', '#2f7d4f', 40);
const icSlash = iconSvg('<circle cx="12" cy="12" r="9"/><line x1="5.6" y1="5.6" x2="18.4" y2="18.4"/>', '#c0392b', 40);
const icCode = iconSvg('<polyline points="16 18 22 12 16 6"/><polyline points="8 6 2 12 8 18"/>', '#336791', 40);
const icCpu = iconSvg('<rect x="5" y="5" width="14" height="14" rx="2"/><line x1="9" y1="2" x2="9" y2="5"/><line x1="15" y1="2" x2="15" y2="5"/><line x1="9" y1="19" x2="9" y2="22"/><line x1="15" y1="19" x2="15" y2="22"/><line x1="2" y1="9" x2="5" y2="9"/><line x1="2" y1="15" x2="5" y2="15"/><line x1="19" y1="9" x2="22" y2="9"/><line x1="19" y1="15" x2="22" y2="15"/>', '#e08a1e', 40);
const icCheck = iconSvg('<path d="M9 11l3 3L22 4"/><path d="M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11"/>', '#2f7d4f', 40);
const icClock = iconSvg('<circle cx="12" cy="12" r="9"/><polyline points="12 7 12 12 15 15"/>', '#e08a1e', 40);
const icLock = iconSvg('<rect x="4" y="11" width="16" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/>', '#336791', 40);

export const slides = lamDeck({ chuong: 'Chapter 5 — Validation and error…', bai: '5.1' }, [
  {
    cover: true,
    t: 'Jakarta Bean Validation',
    sub: 'Put a gate at the controller door —<br>stop bad input before your code runs.',
  },

  {
    t: 'What you will get from this lesson',
    to: true,
    giua: true,
    body: `${steps([
      `Declare rules on the <b>DTO</b> (${c('@NotBlank')}, ${c('@Size')}, ${c('@Email')}, ${c('@Future')}) + ${c('@Valid')}`,
      `Know both Spring 400 exceptions: body vs method parameters`,
      `Fix the silent nested-DTO trap and localize messages to Vietnamese`,
      `Test real edges: ${c('a@b')}, zero-width spaces, and UTF-16 length`,
      `Use ${c('@Size')} against <b>ReDoS</b> — and compare Spring Boot with Node + zod`,
    ])}
${two(
  box('Stack in this lesson', `${c('spring-boot-starter-validation')} brings <b>Hibernate Validator 9.1.5</b> (<b>Jakarta Validation 3.1</b>) on Spring Boot 4.1.2 · Java 21.`, 'lam'),
  box('Why this lesson matters', `In Chapter 4, ${c('labId = -1')} and 5,000-minute bookings in 2020 got ${c('201 Created')} — and one 40 KB note held a thread for <b>3.4 s</b>.`, 'do2')
)}`,
  },

  {
    t: 'Everyday example first: the registration desk',
    body: `${deskSvg()}
${two(
  box('Bean Validation (Lesson 5.1)', 'The clerk’s <b>2-second glance</b>: checks shape, format, and bounds at the controller door with <b>zero database calls</b>.', 'xanh'),
  box('Business Rules (Lesson 5.3)', 'The lab manager’s decision: <b>“is the lab free at 9:00?”</b> needs the database and belongs in the service layer.', 'lam')
)}`,
  },

  {
    t: 'Where Bean Validation sits in Spring MVC',
    body: `${pipelineSvg()}
<p style="font-size:22px;margin:0">In Chapter 4, every JSON body went straight into your controller — even ${c('labId = -1')}, a spaces-only name, or a <b>5,000-minute</b> booking in <b>2020</b> returned ${c('201 Created')}.</p>
${box('Order matters', 'Jackson builds the typed Java record <b>first</b>; then Spring invokes Hibernate Validator <b>before</b> entering your controller method.', 'lam')}`,
  },

  {
    t: 'Declaring rules on the DTO',
    body: `${java(`public record CreateBookingRequest(
    @NotNull @Positive Long labId,
    @NotBlank @Size(max = 80) String studentName,
    @NotBlank @Email String email,
    @NotNull @Future LocalDateTime startAt,
    @Min(30) @Max(240) int minutes,
    @Size(max = 500) String note,
    @Size(max = 5) List<@NotBlank @Size(max = 30) String> equipment,
    @Valid @NotNull Contact contact) {
  public record Contact(
      @NotBlank @Pattern(regexp = "0\\\\d{9}",
          message = "phải là số di động 10 chữ số, bắt đầu bằng 0")
      String phone) {}
}`, { sm: true, hl: [8, 9, 11] })}
${two(
  box('One starter dependency', `Add ${c('spring-boot-starter-validation')}. All annotations come from ${c('jakarta.validation.*')}.`, 'lam'),
  box('Nested &amp; element rules', `${c('List<@NotBlank … String>')} checks every list item; ${c('@Valid')} on ${c('contact')} cascades into ${c('Contact')}.`, 'xanh')
)}`,
  },

  {
    t: '@NotNull vs @NotEmpty vs @NotBlank',
    body: `${nullEmptyBlankSvg()}
${two(
  box('For strings: almost always @NotBlank', `Rejects ${c('null')}, ${c('""')}, and whitespace-only strings like <code class="i" style="white-space:pre">"   "</code>. Use ${c('@NotEmpty')} for non-empty collections.`, 'xanh'),
  box('Why @Size(max = 10) accepts null', `By Jakarta spec, <b>every constraint except null-checks treats null as valid</b> so constraints compose. Pair with ${c('@NotNull')} when required.`, 'lam')
)}`,
  },

  {
    t: 'Built-in constraints you will use every day',
    body: `${bang(
      ['Constraint', 'What it checks', 'Key detail'],
      [
        [`${c('@NotNull')} · ${c('@NotEmpty')} · ${c('@NotBlank')}`, 'Not null · len/size &gt; 0 · has non-whitespace', `For strings, almost always ${c('@NotBlank')}`],
        [c('@Size(min, max)'), 'String length; collection, map, or array size', `${c('null')} is valid — combine with ${c('@NotNull')}`],
        [`${c('@Min')} · ${c('@Max')} · ${c('@Positive')}`, `Numeric bounds (also ${c('@PositiveOrZero')})`, `Missing primitive ${c('int')} fails in Jackson first`],
        [`${c('@Email')} · ${c('@Pattern(regexp)')}`, 'Email shape · regular expression', `${c('@Pattern')} matches the <b>whole</b> string (${c('matches()')})`],
        [`${c('@Past')} · ${c('@Future')}`, `Date/time bounds (also ${c('…OrPresent')})`, 'Compared to server clock &amp; time zone'],
        [`${c('@Valid')} · ${c('List<@NotBlank T>')}`, 'Cascade into nested DTO or list elements', `Without ${c('@Valid')}, nested rules are skipped`],
      ],
      { crit: true, co: 19 }
    )}
${box('Optional fields compose cleanly', `${c('@Size(max = 500) String note')} allows ${c('null')} (optional note) while still blocking a 40 KB payload.`, 'lam')}`,
  },

  {
    t: 'Before and after @Valid: real runs',
    body: `${vsd(
      `${java(`@PostMapping("/v1/bookings")
@ResponseStatus(HttpStatus.CREATED)
public CreateBookingRequest createV1(
    @RequestBody CreateBookingRequest req) {
  return req;
}`, { sm: true })}
<div style="height:8px"></div>
${term(`$ curl -X POST …/v1/bookings -d '{"labId":-1,
  "studentName":"   ","minutes":5000,…}'
{"labId":-1,"studentName":"   ",…}  [HTTP 201]`, { sm: true, hl: [3] })}`,
      `${java(`@PostMapping("/v2/bookings")
@ResponseStatus(HttpStatus.CREATED)
public CreateBookingRequest createV2(
    @Valid @RequestBody CreateBookingRequest req) {
  return req;
}`, { sm: true, hl: [4] })}
<div style="height:8px"></div>
${term(`$ curl -X POST …/v2/bookings -d '{"labId":-1,…}'
{"status":400,"error":"Bad Request",
 "path":"/v2/bookings"}   [HTTP 400]`, { sm: true, hl: [2, 3] })}`,
      '✗ v1 — no @Valid (saves garbage)',
      '✓ v2 — with @Valid (blocked at door)'
    )}
${box('Safe default: field details stay in server logs', `Spring logged <b>WARN MethodArgumentNotValidException … with 8 errors</b> (${c('startAt')}, ${c('contact.phone')}, ${c('equipment[0]')}…), while returning only “Bad Request” (${c('spring.web.error.include-binding-errors=never')}). <b>Lesson 5.2</b> publishes RFC 9457 ${c('application/problem+json')}.`, 'lam')}`,
  },

  {
    t: 'Body vs method parameters: two exceptions',
    body: `${twoExceptionsSvg()}
${two(
  java(`@GetMapping("/bookings/{id}")
public Map<String, Object> one(
    @PathVariable @Positive long id) {
  return Map.of("id", id);
}
@GetMapping("/bookings")
public Map<String, Object> page(
    @RequestParam(defaultValue = "20") @Max(100) int size) {
  return Map.of("size", size);
}`, { sm: true, hl: [3, 8] }),
  term(`$ curl localhost:41870/bookings/-5
{"status":400,"error":"Bad Request",…}
[HTTP 400]
$ curl localhost:41870/bookings?size=1000
{"status":400,"error":"Bad Request",…}
[HTTP 400]
$ curl localhost:41870/bookings/7
{"id":7}   [HTTP 200]`, { sm: true, hl: [3, 6, 8] }),
  'r64'
)}`,
  },

  {
    t: 'Trap: forgetting @Valid on a nested object',
    body: `${cascadeSvg()}
${vsd(
  java(`public record Contact(@NotBlank String phone) {}
public record Req(
    @NotBlank String studentName,
    @NotNull Contact contact) {} // skipped!`, { sm: true, hl: [4] }),
  java(`public record Req(
    @NotBlank String studentName,
    @Valid @NotNull Contact contact,
    List<@Valid Item> items) {}`, { sm: true, hl: [3, 4] }),
  '✗ Compiles & passes the happy path',
  '✓ Always cascade into your own types'
)}
<p style="font-size:21px;margin:0"><b>Rule of thumb:</b> every field whose type is one of your own records gets ${c('@Valid')}; every collection of records gets ${c('List<@Valid Item>')}.</p>`,
  },

  {
    t: 'Calling Validator yourself & Vietnamese messages',
    body: `${two(
      java(`private final Validator validator; // auto bean

@PostMapping("/check")
public List<String> check(
    @RequestBody CreateBookingRequest req) {
  return validator.validate(req).stream()
      .map(v -> v.getPropertyPath() + ": "
          + v.getMessage()
          + " (" + v.getInvalidValue() + ")")
      .sorted().toList();
}`, { sm: true, hl: [1, 6] }),
      term(`$ curl -X POST …/check -d '{…bad payload…}'
["contact.phone: phải là số di động 10 chữ số…",
 "labId: must be greater than 0 (-1)",
 "studentName: must not be blank (   )", …]

$ curl -H 'Accept-Language: vi' -X POST …/check
["contact.phone: phải là số di động 10 chữ số…",
 "labId: phải lớn hơn 0 (-1)",
 "studentName: không được để trống (   )", …]`, { sm: true, hl: [6, 8, 9] })
    )}
${sql(`# Hibernate ships 27 languages, not Vietnamese — override in messages_vi.properties:
jakarta.validation.constraints.NotBlank.message=không được để trống
jakarta.validation.constraints.Positive.message=phải lớn hơn 0
jakarta.validation.constraints.Max.message=phải nhỏ hơn hoặc bằng {value}`, { lang: 'properties', sm: true })}
${box('Measured i18n trap', `Spring Boot <b>ignored</b> ${c('messages_vi.properties')} until an empty base ${c('messages.properties')} existed (needed to create ${c('MessageSource')}). Hardcoded ${c('message="…"')} on ${c('contact.phone')} stays identical in every language.`, 'do2')}`,
  },

  {
    t: 'Edges before you trust annotations (1/2)',
    body: `${bang(
      ['Input tested', 'Measured', 'Why it happened &amp; what to do'],
      [
        [c('"email": "a@b"'), '<span class="do">201 Created</span>', 'Hibernate follows RFC loosely (no dot needed). Only a confirmation link proves an email is real.'],
        [c('"studentName": "\\u200b\\u200b"'), '<span class="do">201 Created</span>', `Two zero-width spaces: ${c('Character.isWhitespace')} ignores U+200B. Strip/reject invisible chars (5.3).`],
        [c('"contact": null'), '<span class="xanh">400 Bad Request</span>', `Caught by ${c('@NotNull')} on ${c('contact')} — works as expected.`],
        [`Missing ${c('minutes')} (${c('int')})`, '<span class="lam">400<br>(Jackson 3)</span>', `Primitive ${c('int')} fails ${c('FAIL_ON_NULL_FOR_PRIMITIVES')} (4.3) before validation. Use ${c('Integer')} + ${c('@NotNull')} for per-field errors.`],
      ],
      { crit: true, co: 19 }
    )}
${term(`$ curl -X POST localhost:41870/v2/bookings -d '{"labId":2,"studentName":"Lan","email":"a@b",…}'
{"labId":2,"studentName":"Lan","email":"a@b",…}   [HTTP 201]

$ curl -X POST localhost:41870/v2/bookings -d '{"labId":2,"studentName":"\\u200b\\u200b",…}'
{"labId":2,"studentName":"​​",…}   [HTTP 201]`, { sm: true, hl: [2, 5] })}`,
  },

  {
    t: 'Edges (2/2): @Size counts UTF-16 code units',
    body: `${utf16Svg()}
${term(`$ curl -X POST localhost:41870/nick -d '{"nick":"Hoàng"}'
[]   [HTTP 200]
$ curl -X POST localhost:41870/nick -d '{"nick":"Hoàng"}'
["length()=6 codePoints=6 ⇒ size must be between 0 and 5"]   [HTTP 200]
$ curl -X POST localhost:41870/nick -d '{"nick":"🐱🐱🐱"}'
["length()=6 codePoints=3 ⇒ size must be between 0 and 5"]   [HTTP 200]`, { sm: true, hl: [4, 6] })}
${box('Practical rule', `${c('@Size')} measures ${c('String.length()')} (UTF-16 code units), not visual characters. Set generous limits for human text, and normalize to NFC (${c('java.text.Normalizer')}) before storing.`, 'xanh')}`,
  },

  {
    t: 'Hacker corner: why @Size is a security control',
    body: `${two(
      cot(
        java(`public record Note(String text) {}
public record SafeNote(
    @Size(max = 500) String text) {}

// Exact regex from Stack Overflow 2016 outage
static String trimEnd(String s) {
  return s.replaceAll("[\\\\s\\\\u200c]+$", "");
}
// /notes/raw → Note | /notes/safe → @Valid SafeNote`, { sm: true, hl: [3, 7] }),
        term(`# N spaces then "x" (@note-N.json)
raw  10k → lưu 10001 ký tự [200, 0.215045 s]
raw  20k → lưu 20001 ký tự [200, 0.849596 s]
raw  40k → lưu 40001 ký tự [200, 3.362979 s]
safe 40k →                 [400, 0.009630 s]`, { sm: true, hl: [4, 5] }),
        box('Thread exhaustion', 'Each 40 KB note ties up <b>1 of Tomcat’s 200 worker threads</b> for 3.4 s. A few hundred small requests stall the whole API.', 'do2')
      ),
      redosChartSvg()
    )}`,
  },

  {
    t: 'Real ReDoS outages & how to prevent them',
    body: `${two(
      box('Stack Overflow · 20 July 2016', `<ul style="margin:4px 0 0;font-size:19px"><li>Post with <b>~20,000</b> consecutive spaces hit ${c('^[\\s\\u200c]+|[\\s\\u200c]+$')}</li><li>Burned CPU on every home page view → <b>34 minutes downtime</b></li><li>Fix: replaced regex with a plain <b>substring loop</b></li></ul>`, 'do2'),
      box('Cloudflare · 2 July 2019', `<ul style="margin:4px 0 0;font-size:19px"><li>A single WAF rule with a backtracking regex spiked CPU across edge servers</li><li>Took Cloudflare’s network down worldwide for <b>~27 minutes</b></li><li>Lesson: one unsafe regex can halt an entire fleet</li></ul>`, 'do2')
    )}
${icards([
  [icShield, 'Cap every input', `Put ${c('@Size')} on every external ${c('String')} and ${c('List')}, and cap HTTP body size (lesson 4.4).`],
  [icSlash, 'No nested quantifiers', `Avoid nested ${c('+')} or ${c('*')} in ${c('@Pattern')} (e.g. <span style="white-space:nowrap">${c('([A-Za-z]+\\s?)*')}</span>).`],
  [icCode, 'Plain code over regex', 'Use simple loops or built-in string helpers instead of backtracking regexes.'],
  [icCpu, 'Know your engine', 'Java 21 caches failed loop positions, but polynomial O(n²) bugs still burn CPU.'],
], 2, { fs: 18 })}`,
  },

  {
    t: 'Compared with Node.js (Express 5 + zod 4)',
    body: `${bang(
      ['Criterion', 'Spring Boot 4 + Bean Validation', 'Node 22 + Express 5 + zod 4'],
      [
        ['When it runs', 'After Jackson builds typed record (type error = Jackson 400)', 'Validates raw JSON &amp; returns typed object in one step'],
        ['Default 400 body', `Hides field list (${c('include-binding-errors=never')})`, `Returns ${c('errors')} array in body by default`],
        [`${c('@Email')} on ${c('a@b')}`, '<span class="do">Accepted (201)</span>', '<span class="xanh">Rejected (400)</span>'],
        [`${c('\\u200b\\u200b')}<br>zero-width`, '<span class="do">Accepted (201)</span>', '<span class="do">Accepted</span>'],
      ],
      { crit: true, co: 18 }
    )}
${javaVsNodeSvg()}`,
  },

  {
    t: 'In real life: code review & interview lens',
    body: `${icards([
  [icLock, 'Frontend ≠ security', `React validation is convenience for honest users — ${c('curl')} skips it. Treat DTO annotations as the server contract.`],
  [icCheck, 'Code review checklist', `Every ${c('@RequestBody')} has ${c('@Valid')}; every nested DTO has ${c('@Valid')}; every ${c('String')}/${c('List')} has ${c('@Size')}; no nested ${c('+')}/${c('*')} in ${c('@Pattern')}.`],
  [icClock, 'Past-booking ticket', `“System accepted a past booking” usually means missing ${c('@Future')} — or a UTC server comparing Vietnam ${c('LocalDateTime')} (4.3).`],
], 3, { fs: 19 })}
${box('🎤 Interviewer question — “Is validation a security measure?”', 'It is <b>input hygiene</b> and a <b>first line of defense</b> against resource abuse (length limits, ReDoS). It does <b>not</b> replace authentication/authorization, parameterized SQL, or output encoding.', 'lam')}
${box('Top interview checks from this lesson', `${c('@NotNull')} vs ${c('@NotEmpty')} vs ${c('@NotBlank')} · why ${c('@Size')} allows ${c('null')} · ${c('@Valid')} cascade + ${c('List<@Valid Item>')} · both Spring 400 exceptions.`, 'xanh')}`,
  },

  {
    t: 'Practice (20 min): design RecurringBooking',
    body: `<p style="font-size:21px;margin:0">Expose ${c('POST /recurring')} with: <b>labId</b> (&gt;0), <b>weekdays</b> (1–7, 1–5 items), <b>startTime</b> (${c('LocalTime')}), <b>weeks</b> (1–15), and up to 10 <b>attendees</b> (${c('studentId')}, ${c('email')}).</p>
${java(`public record RecurringBooking(
    @NotNull @Positive Long labId,
    @NotEmpty @Size(max = 5) List<@NotNull @Min(1) @Max(7) Integer> weekdays,
    @NotNull LocalTime startTime,
    @Min(1) @Max(15) int weeks,
    @Size(max = 10) List<@Valid @NotNull Attendee> attendees) {

  public record Attendee(
      @NotBlank String studentId, @NotBlank @Email String email) {}
}`, { sm: true, hl: [3, 6, 9] })}
${box('Measured violation paths (done when your log shows these)', `Sending ${c('"weekdays":[0,8]')} and one attendee with a blank email logs: ${c('weekdays[0]')} (must be &gt;= 1), ${c('weekdays[1]')} (must be &lt;= 7), and ${c('attendees[0].email')} (must not be blank).`, 'xanh')}`,
  },

  {
    t: 'Check yourself',
    to: true,
    giua: true,
    body: `<ol>
<li>Why does ${c('@Size(max = 10)')} accept ${c('null')} — and which annotation fits a required ${c('String')}?</li>
<li>What happens without nested ${c('@Valid')}, and which two 400 exceptions does Spring throw?</li>
<li>Why did ${c('@Size(max = 500)')} cut 3.4 s to 10 ms — and what does validation <b>not</b> replace?</li>
</ol>
${box('Answers', `1) Non-null checks treat ${c('null')} as valid so rules compose; use ${c('@NotBlank')} for strings. 2) Nested rules are skipped (HTTP 200); body → ${c('MethodArgumentNotValidException')}, params → ${c('HandlerMethodValidationException')}. 3) Blocks O(n²) ReDoS early; never replaces auth, parameterized SQL, or output encoding.`, 'xanh')}`,
  },

  {
    t: 'Summary',
    to: true,
    giua: true,
    body: `<ul>
<li>Annotate the <b>DTO</b> + put ${c('@Valid')} on ${c('@RequestBody')} and nested records → bad input returns <b>400</b> early</li>
<li>Spring hides field errors by default (${c('include-binding-errors=never')}) → published in <b>5.2</b></li>
<li>Measured edges: ${c('a@b')} passes ${c('@Email')}, ${c('\\u200b\\u200b')} passes ${c('@NotBlank')}, ${c('@Size')} counts <b>UTF-16 units</b></li>
<li>${c('@Size(max = 500)')} turned a <b>3.4 s</b> ReDoS request into a <b>10 ms</b> 400</li>
<li>Next: <b>5.2 — Global error handling &amp; RFC 9457 ProblemDetail</b></li>
</ul>
${box('Key terms', '<b>Jakarta Bean Validation 3.1</b> · <b>Hibernate Validator 9.1.5</b> · <b>ConstraintViolation</b> · <b>Method validation</b> · <b>ReDoS</b>', 'lam')}`,
  },
]);
