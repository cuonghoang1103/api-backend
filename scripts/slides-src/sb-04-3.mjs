/**
 * sb-04-3 — Spring Boot · Chapter 4 · Lesson 4.3 "@RequestBody, Jackson 3 and content negotiation".
 * Nguồn: bài web 4.3 (Spring Boot 4.1.2, Jackson 3.1.7 + jackson-dataformat-xml 3.1.7, Temurin 21.0.12.1;
 * Express 5.3.0 / Node 22.22.2).
 */
import { lamDeck, java, js, term, bang, two, cot, box, steps, cards, icards, iconSvg, flow, kw, vsd } from './_sb-chung.mjs';

export const deck = {
  key: 'sb-04-3',
  code: 'SB 4.3',
  title: '@RequestBody, Jackson 3 and content negotiation',
  sub: 'HTTP message converters · Jackson 3 defaults · 7-hour time zone bug · parser security',
};

/* SVG #1 — Đời thường: Quầy tiếp khách quốc tế (Content-Type, Accept, 415 / 406 / 400). */
const receptionDeskSvg = () => `<svg viewBox="0 0 1110 268" width="1110" height="268" font-family="Arial">
  <defs>
    <marker id="mDkB" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto">
      <path d="M0,0 L10,5 L0,10 z" fill="#336791"/>
    </marker>
    <marker id="mDkR" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto">
      <path d="M0,0 L10,5 L0,10 z" fill="#b85a2b"/>
    </marker>
  </defs>
  <!-- Left: Visitor -->
  <rect x="10" y="14" width="290" height="240" rx="14" fill="#fafafa" stroke="#bfbfbf" stroke-width="2"/>
  <text x="155" y="46" text-anchor="middle" font-size="20" font-weight="800" fill="#404040">Visitor at desk</text>
  <rect x="28" y="64" width="254" height="78" rx="10" fill="#eef4fa" stroke="#336791" stroke-width="2.2"/>
  <text x="155" y="94" text-anchor="middle" font-size="18" font-weight="800" fill="#245077">Content-Type</text>
  <text x="155" y="122" text-anchor="middle" font-size="16" fill="#404040">"Form is in Vietnamese"</text>
  <rect x="28" y="158" width="254" height="78" rx="10" fill="#fff7ef" stroke="#e08a1e" stroke-width="2.2"/>
  <text x="155" y="188" text-anchor="middle" font-size="18" font-weight="800" fill="#9a4a12">Accept</text>
  <text x="155" y="216" text-anchor="middle" font-size="16" fill="#404040">"Reply in English"</text>

  <!-- Arrow left to center -->
  <line x1="304" y1="134" x2="349" y2="134" stroke="#336791" stroke-width="3" marker-end="url(#mDkB)"/>

  <!-- Center: Reception Desk -->
  <rect x="355" y="42" width="280" height="184" rx="14" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="495" y="80" text-anchor="middle" font-size="21" font-weight="800" fill="#1f6b40">Reception Desk</text>
  <text x="495" y="109" text-anchor="middle" font-size="16" font-weight="700" fill="#245077">HttpMessageConverters</text>
  <line x1="382" y1="126" x2="608" y2="126" stroke="#9fd0b2" stroke-width="2"/>
  <text x="495" y="157" text-anchor="middle" font-size="16" fill="#333">1. Pick reader (in)</text>
  <text x="495" y="186" text-anchor="middle" font-size="16" fill="#333">2. Pick writer (out)</text>
  <text x="495" y="212" text-anchor="middle" font-size="16" font-weight="700" fill="#1f6b40">Match? → 200 OK</text>

  <!-- Branch lines to 3 error outcomes -->
  <path d="M635,134 L668,134 L668,50 L696,50" fill="none" stroke="#b85a2b" stroke-width="2.5" marker-end="url(#mDkR)"/>
  <line x1="635" y1="134" x2="696" y2="134" stroke="#b85a2b" stroke-width="2.5" marker-end="url(#mDkR)"/>
  <path d="M668,134 L668,218 L696,218" fill="none" stroke="#b85a2b" stroke-width="2.5" marker-end="url(#mDkR)"/>

  <!-- Right: 3 status codes -->
  <rect x="702" y="14" width="398" height="72" rx="10" fill="#fdf0ee" stroke="#c0392b" stroke-width="2.2"/>
  <text x="720" y="44" font-size="18" font-weight="800" fill="#a52a1d">415 Unsupported Media Type</text>
  <text x="720" y="70" font-size="16" fill="#404040">No translator for the form’s language</text>

  <rect x="702" y="98" width="398" height="72" rx="10" fill="#fff7ef" stroke="#e08a1e" stroke-width="2.2"/>
  <text x="720" y="128" font-size="18" font-weight="800" fill="#9a4a12">406 Not Acceptable</text>
  <text x="720" y="154" font-size="16" fill="#404040">Cannot answer in any language visitor reads</text>

  <rect x="702" y="182" width="398" height="72" rx="10" fill="#fdf0ee" stroke="#b85a2b" stroke-width="2.2"/>
  <text x="720" y="212" font-size="18" font-weight="800" fill="#b85a2b">400 Bad Request</text>
  <text x="720" y="238" font-size="16" fill="#404040">Right language, but bad or missing fields</text>
</svg>`;

/* SVG #2 — Luồng @RequestBody và Content Negotiation qua HttpMessageConverter. */
const converterPipelineSvg = () => `<svg viewBox="0 0 1110 238" width="1110" height="238" font-family="Arial">
  <defs>
    <marker id="mPlIn" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto">
      <path d="M0,0 L10,5 L0,10 z" fill="#336791"/>
    </marker>
    <marker id="mPlOut" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto">
      <path d="M0,0 L10,5 L0,10 z" fill="#2f7d4f"/>
    </marker>
  </defs>
  <!-- Top row: Request in -->
  <rect x="10" y="16" width="255" height="84" rx="12" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <text x="137" y="49" text-anchor="middle" font-size="18" font-weight="800" fill="#245077">HTTP Request Body</text>
  <text x="137" y="77" text-anchor="middle" font-size="16" fill="#404040">Content-Type: json</text>

  <line x1="269" y1="58" x2="328" y2="58" stroke="#336791" stroke-width="3" marker-end="url(#mPlIn)"/>

  <rect x="334" y="16" width="330" height="84" rx="12" fill="#fff7ef" stroke="#e08a1e" stroke-width="2.5"/>
  <text x="499" y="49" text-anchor="middle" font-size="18" font-weight="800" fill="#9a4a12">HttpMessageConverter</text>
  <text x="499" y="77" text-anchor="middle" font-size="16" fill="#404040">Jackson JsonMapper reads JSON</text>

  <line x1="668" y1="58" x2="742" y2="58" stroke="#336791" stroke-width="3" marker-end="url(#mPlIn)"/>
  <text x="705" y="46" text-anchor="middle" font-size="16" font-weight="700" fill="#245077">req</text>

  <!-- Right: Controller -->
  <rect x="748" y="16" width="352" height="206" rx="14" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="924" y="52" text-anchor="middle" font-size="20" font-weight="800" fill="#1f6b40">BookingController</text>
  <text x="924" y="86" text-anchor="middle" font-size="16" font-family="Menlo,Consolas,monospace" font-weight="700" fill="#245077">@RequestBody BookingRequest</text>
  <text x="924" y="114" text-anchor="middle" font-size="16" fill="#555">receives typed Java record</text>
  <line x1="774" y1="134" x2="1074" y2="134" stroke="#9fd0b2" stroke-width="2"/>
  <text x="924" y="166" text-anchor="middle" font-size="16" font-family="Menlo,Consolas,monospace" font-weight="700" fill="#1f6b40">return new BookingView(…)</text>
  <text x="924" y="196" text-anchor="middle" font-size="16" fill="#555">returns Java object</text>

  <!-- Bottom row: Response out -->
  <line x1="744" y1="180" x2="670" y2="180" stroke="#2f7d4f" stroke-width="3" marker-end="url(#mPlOut)"/>
  <text x="707" y="168" text-anchor="middle" font-size="16" font-weight="700" fill="#1f6b40">view</text>

  <rect x="334" y="138" width="330" height="84" rx="12" fill="#fff7ef" stroke="#e08a1e" stroke-width="2.5"/>
  <text x="499" y="171" text-anchor="middle" font-size="18" font-weight="800" fill="#9a4a12">Content Negotiation</text>
  <text x="499" y="199" text-anchor="middle" font-size="16" fill="#404040">Picked by Accept + converters</text>

  <line x1="330" y1="180" x2="271" y2="180" stroke="#2f7d4f" stroke-width="3" marker-end="url(#mPlOut)"/>

  <rect x="10" y="138" width="255" height="84" rx="12" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <text x="137" y="171" text-anchor="middle" font-size="18" font-weight="800" fill="#245077">HTTP Response Body</text>
  <text x="137" y="199" text-anchor="middle" font-size="16" fill="#404040">JSON, XML, or 406 error</text>
</svg>`;

/* SVG #3 — Lỗi lệch 7 tiếng: cùng một Instant T trên 2 múi giờ server. */
const timezoneBugSvg = () => `<svg viewBox="0 0 1110 210" width="1110" height="210" font-family="Arial">
  <defs>
    <marker id="mTz" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto">
      <path d="M0,0 L10,5 L0,10 z" fill="#336791"/>
    </marker>
  </defs>
  <!-- Top pill -->
  <rect x="235" y="6" width="640" height="42" rx="21" fill="#eef4fa" stroke="#336791" stroke-width="2.2"/>
  <text x="555" y="33" text-anchor="middle" font-size="18" font-weight="800" fill="#245077">Same Instant T = 2026-11-20T01:00:00Z (08:00 Vietnam)</text>

  <line x1="420" y1="48" x2="290" y2="72" stroke="#336791" stroke-width="2.5" marker-end="url(#mTz)"/>
  <line x1="690" y1="48" x2="820" y2="72" stroke="#336791" stroke-width="2.5" marker-end="url(#mTz)"/>

  <!-- Server A -->
  <rect x="10" y="76" width="528" height="128" rx="12" fill="#f8fbf9" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="28" y="104" font-size="18" font-weight="800" fill="#1f6b40">Server A · TZ=Asia/Ho_Chi_Minh (dev laptop)</text>
  <text x="28" y="134" font-size="16" font-family="Menlo,Consolas,monospace" fill="#333">instant        : 2026-11-20T01:00:00Z</text>
  <text x="28" y="160" font-size="16" font-family="Menlo,Consolas,monospace" fill="#333">offsetDateTime : 2026-11-20T08:00:00+07:00</text>
  <rect x="20" y="170" width="508" height="27" rx="5" fill="#fde2e0"/>
  <text x="28" y="189" font-size="16" font-family="Menlo,Consolas,monospace" font-weight="700" fill="#b0281a">localDateTime  : 2026-11-20T08:00:00</text>

  <!-- Server B -->
  <rect x="572" y="76" width="528" height="128" rx="12" fill="#fdf8f7" stroke="#c0392b" stroke-width="2.5"/>
  <text x="590" y="104" font-size="18" font-weight="800" fill="#a52a1d">Server B · TZ=UTC (Docker container default)</text>
  <text x="590" y="134" font-size="16" font-family="Menlo,Consolas,monospace" fill="#333">instant        : 2026-11-20T01:00:00Z</text>
  <text x="590" y="160" font-size="16" font-family="Menlo,Consolas,monospace" fill="#333">offsetDateTime : 2026-11-20T01:00:00Z</text>
  <rect x="582" y="170" width="508" height="27" rx="5" fill="#fde2e0"/>
  <text x="590" y="189" font-size="16" font-family="Menlo,Consolas,monospace" font-weight="700" fill="#b0281a">localDateTime  : 2026-11-20T01:00:00 (-7h!)</text>
</svg>`;

/* SVG #4 — Content Negotiation: 1 method GET /labs, 3 header Accept khác nhau. */
const negotiationSvg = () => `<svg viewBox="0 0 1110 174" width="1110" height="174" font-family="Arial">
  <defs>
    <marker id="mNg" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto">
      <path d="M0,0 L10,5 L0,10 z" fill="#b85a2b"/>
    </marker>
  </defs>
  <rect x="10" y="34" width="246" height="106" rx="12" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <text x="133" y="68" text-anchor="middle" font-size="20" font-weight="800" fill="#245077">GET /labs</text>
  <text x="133" y="97" text-anchor="middle" font-size="16" font-family="Menlo,Consolas,monospace" fill="#333">List&lt;Lab&gt; labs()</text>
  <text x="133" y="123" text-anchor="middle" font-size="16" fill="#555">unchanged controller</text>

  <!-- Branch bus -->
  <path d="M256,87 L286,87 L286,30 L306,30" fill="none" stroke="#b85a2b" stroke-width="2.5" marker-end="url(#mNg)"/>
  <line x1="256" y1="87" x2="306" y2="87" stroke="#b85a2b" stroke-width="2.5" marker-end="url(#mNg)"/>
  <path d="M286,87 L286,144 L306,144" fill="none" stroke="#b85a2b" stroke-width="2.5" marker-end="url(#mNg)"/>

  <!-- Row 1: JSON -->
  <rect x="312" y="6" width="256" height="48" rx="10" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.2"/>
  <text x="440" y="36" text-anchor="middle" font-size="16" font-weight="800" fill="#1f6b40">Accept: */* (default)</text>
  <line x1="570" y1="30" x2="600" y2="30" stroke="#b85a2b" stroke-width="2.5" marker-end="url(#mNg)"/>
  <rect x="606" y="6" width="494" height="48" rx="10" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.2"/>
  <text x="622" y="36" font-size="16" font-weight="700" fill="#1f6b40">200 application/json → [{"code":"AI-01",…}]</text>

  <!-- Row 2: XML -->
  <rect x="312" y="63" width="256" height="48" rx="10" fill="#fff7ef" stroke="#e08a1e" stroke-width="2.2"/>
  <text x="440" y="93" text-anchor="middle" font-size="16" font-weight="800" fill="#9a4a12">Accept: application/xml</text>
  <line x1="570" y1="87" x2="600" y2="87" stroke="#b85a2b" stroke-width="2.5" marker-end="url(#mNg)"/>
  <rect x="606" y="63" width="494" height="48" rx="10" fill="#fff7ef" stroke="#e08a1e" stroke-width="2.2"/>
  <text x="622" y="93" font-size="16" font-weight="700" fill="#9a4a12">200 application/xml → &lt;List&gt;&lt;item&gt;…&lt;/List&gt;</text>

  <!-- Row 3: 406 -->
  <rect x="312" y="120" width="256" height="48" rx="10" fill="#fdf0ee" stroke="#c0392b" stroke-width="2.2"/>
  <text x="440" y="150" text-anchor="middle" font-size="16" font-weight="800" fill="#a52a1d">Accept: text/csv</text>
  <line x1="570" y1="144" x2="600" y2="144" stroke="#b85a2b" stroke-width="2.5" marker-end="url(#mNg)"/>
  <rect x="606" y="120" width="494" height="48" rx="10" fill="#fdf0ee" stroke="#c0392b" stroke-width="2.2"/>
  <text x="622" y="150" font-size="16" font-weight="700" fill="#a52a1d">406 Not Acceptable (lists JSON &amp; XML)</text>
</svg>`;

/* SVG #5 — Góc hacker: 4 payload đánh /echo-depth (độ sâu vs cỡ body 30 MB). */
const parserAttackSvg = () => `<svg viewBox="0 0 1110 164" width="1110" height="164" font-family="Arial">
  <!-- Card 1 -->
  <rect x="6" y="6" width="258" height="152" rx="12" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.2"/>
  <text x="135" y="34" text-anchor="middle" font-size="19" font-weight="800" fill="#1f6b40">d400.json</text>
  <text x="135" y="62" text-anchor="middle" font-size="16" fill="#404040">400 nested [ ] · 801 B</text>
  <text x="135" y="90" text-anchor="middle" font-size="16" fill="#555">Depth 400 ≤ 500</text>
  <rect x="24" y="108" width="222" height="36" rx="8" fill="#2f7d4f"/>
  <text x="135" y="132" text-anchor="middle" font-size="16" font-weight="800" fill="#fff">200 OK · 0.004s</text>

  <!-- Card 2 -->
  <rect x="286" y="6" width="258" height="152" rx="12" fill="#eef4fa" stroke="#336791" stroke-width="2.2"/>
  <text x="415" y="34" text-anchor="middle" font-size="19" font-weight="800" fill="#245077">d600.json</text>
  <text x="415" y="62" text-anchor="middle" font-size="16" fill="#404040">600 nested [ ] · 1.2 KB</text>
  <text x="415" y="90" text-anchor="middle" font-size="16" fill="#555">Stopped at depth 501</text>
  <rect x="304" y="108" width="222" height="36" rx="8" fill="#336791"/>
  <text x="415" y="132" text-anchor="middle" font-size="16" font-weight="800" fill="#fff">400 Blocked · 0.006s</text>

  <!-- Card 3 -->
  <rect x="566" y="6" width="258" height="152" rx="12" fill="#eef4fa" stroke="#336791" stroke-width="2.2"/>
  <text x="695" y="34" text-anchor="middle" font-size="19" font-weight="800" fill="#245077">d1e5.json</text>
  <text x="695" y="62" text-anchor="middle" font-size="16" fill="#404040">100k nested · 200 KB</text>
  <text x="695" y="90" text-anchor="middle" font-size="16" fill="#555">Stopped at depth 501</text>
  <rect x="584" y="108" width="222" height="36" rx="8" fill="#336791"/>
  <text x="695" y="132" text-anchor="middle" font-size="16" font-weight="800" fill="#fff">400 Blocked · 0.009s</text>

  <!-- Card 4 -->
  <rect x="846" y="6" width="258" height="152" rx="12" fill="#fdf0ee" stroke="#c0392b" stroke-width="3"/>
  <text x="975" y="34" text-anchor="middle" font-size="19" font-weight="800" fill="#c0392b">big.json  ⚠</text>
  <text x="975" y="62" text-anchor="middle" font-size="16" fill="#404040">30M "A" string · 30 MB</text>
  <text x="975" y="90" text-anchor="middle" font-size="16" font-weight="700" fill="#a52a1d">No default size cap!</text>
  <rect x="864" y="108" width="222" height="36" rx="8" fill="#c0392b"/>
  <text x="975" y="132" text-anchor="middle" font-size="16" font-weight="800" fill="#fff">200 PASSED · 0.189s</text>
</svg>`;

/* SVG #6 — Đi làm thật: "Đặt lúc 8:00, web hiện 15:00" (lệch +7 lần hai). */
const doubleShiftSvg = () => `<svg viewBox="0 0 1110 174" width="1110" height="174" font-family="Arial">
  <defs>
    <marker id="mDs" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto">
      <path d="M0,0 L10,5 L0,10 z" fill="#c0392b"/>
    </marker>
  </defs>
  <rect x="10" y="8" width="298" height="92" rx="12" fill="#fff7ef" stroke="#e08a1e" stroke-width="2.5"/>
  <text x="159" y="42" text-anchor="middle" font-size="19" font-weight="800" fill="#9a4a12">Mobile app (Vietnam)</text>
  <text x="159" y="74" text-anchor="middle" font-size="16" fill="#404040">Sends "08:00:00" (no offset)</text>

  <line x1="312" y1="54" x2="386" y2="54" stroke="#c0392b" stroke-width="3" marker-end="url(#mDs)"/>
  <text x="349" y="42" text-anchor="middle" font-size="16" font-weight="700" fill="#c0392b">no tz</text>

  <rect x="392" y="8" width="324" height="92" rx="12" fill="#fdf0ee" stroke="#c0392b" stroke-width="2.5"/>
  <text x="554" y="42" text-anchor="middle" font-size="19" font-weight="800" fill="#a52a1d">Server (Docker UTC)</text>
  <text x="554" y="74" text-anchor="middle" font-size="16" fill="#404040">Stores as 08:00:00Z (wrong!)</text>

  <line x1="720" y1="54" x2="794" y2="54" stroke="#c0392b" stroke-width="3" marker-end="url(#mDs)"/>
  <text x="757" y="42" text-anchor="middle" font-size="16" font-weight="700" fill="#c0392b">+07:00</text>

  <rect x="800" y="8" width="300" height="92" rx="12" fill="#fdf0ee" stroke="#c0392b" stroke-width="2.5"/>
  <text x="950" y="42" text-anchor="middle" font-size="19" font-weight="800" fill="#a52a1d">Web app (Vietnam)</text>
  <text x="950" y="74" text-anchor="middle" font-size="16" font-weight="700" fill="#c0392b">Displays 15:00 (+7h bug!)</text>

  <rect x="10" y="118" width="1090" height="48" rx="10" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.2"/>
  <text x="555" y="148" text-anchor="middle" font-size="18" font-weight="800" fill="#1f6b40">Contract fix: Send ISO-8601 + offset → Store timestamptz → Return UTC Z → Client formats</text>
</svg>`;

export const slides = lamDeck({ chuong: 'Chapter 4 — REST controllers', bai: '4.3' }, [
  {
    cover: true,
    t: '@RequestBody, Jackson 3<br>&amp; content negotiation',
    sub: 'HTTP message converters, Jackson 3 defaults, the 7-hour bug,<br>and hardening JSON parsers in Spring Boot 4.',
  },

  {
    t: 'What you will get from this lesson',
    body: steps([
      'How <b>Content-Type</b>, <b>Accept</b>, and <code class="i">HttpMessageConverter</code> turn JSON into Java objects and back',
      'Exact HTTP statuses (<b>415 / 406 / 400</b>) and server <code class="i">WARN</code> logs for five broken request bodies',
      'What changed in <b>Jackson 3</b> (Spring Boot 4) — why older Stack Overflow answers fail to compile or mislead',
      'The <b>seven-hour time zone bug</b> (<code class="i">LocalDateTime</code> vs <code class="i">Instant</code> / <code class="i">OffsetDateTime</code>) and JSON shaping',
      'Attacking the parser (<b>deep nesting</b>, <b>30 MB body</b>, <b>CVEs</b>) and comparing defaults with <b>Node.js / Express 5</b>',
    ]) + flow([
      { t: '1 · Converters', s: 'Content-Type &amp; Accept', mau: '#336791' },
      { t: '2 · Jackson 3', s: 'packages &amp; defaults', mau: '#e08a1e' },
      { t: '3 · Time &amp; shape', s: 'UTC vs local · XML', mau: '#2f7d4f' },
      { t: '4 · Security', s: 'depth, 30 MB, CVEs', mau: '#c0392b' },
    ], { h: 104, fs: 21 }) + box('Verified on real servers', 'All outputs ran on <b>Spring Boot 4.1.2</b>, <b>Jackson 3.1.7</b> (+ <code class="i">jackson-dataformat-xml</code>), <b>Temurin 21</b>, and <b>Express 5.3.0</b> (Node 22.22.2).', 'lam'),
  },

  {
    t: 'Everyday example first: the international desk',
    body: receptionDeskSvg() +
      `<p style="font-size:21px;margin:0">At an international desk, a visitor hands over a form and states two things: what language the form is in, and what language they can read back.</p>` +
      two(
        box('Content-Type (what I send)', 'Tells the server which reader to pick for the request body. Missing or unsupported ⇒ <b>415</b>.', 'lam'),
        box('Accept (what I can read back)', 'Tells the server which writer to pick for the response body. Nothing matches ⇒ <b>406</b>.', 'xanh'),
      ),
  },

  {
    t: 'How a request body becomes a Java object',
    body: converterPipelineSvg() +
      two(
        box('Inbound — @RequestBody', 'Asks Spring MVC to select an <code class="i">HttpMessageConverter</code> matching <code class="i">Content-Type</code> and target parameter type. For <code class="i">application/json</code>, that converter uses the app’s <code class="i">JsonMapper</code> bean.', 'lam'),
        box('Outbound — Content negotiation', 'Spring MVC picks a converter for the return value using the client’s <code class="i">Accept</code> header and the converters on the classpath (JSON by default, XML if added).', 'xanh'),
      ) +
      box('One clean mental model', '<b>Content-Type</b> selects the <i>reader</i> on the way in; <b>Accept</b> selects the <i>writer</i> on the way out. Your controller only sees Java objects.', ''),
  },

  {
    t: 'BookingController — JSON in, Java record out',
    body: java(`@RestController
public class BookingController {
  public record BookingRequest(String labCode, int seats, LocalDateTime startAt, Instant endAt) {}
  public record BookingView(String labCode, int seats, LocalDateTime startAt,
      Instant endAt, String serverSees) {}

  @PostMapping(value = "/bookings", consumes = MediaType.APPLICATION_JSON_VALUE)
  public BookingView create(@RequestBody BookingRequest req) {
    return new BookingView(req.labCode(), req.seats(), req.startAt(), req.endAt(), req.toString());
  }
}`, { sm: true, hl: [3, 7, 8] }) +
      term(`$ curl -X POST localhost:8080/bookings -H 'Content-Type: application/json' \\
  -d '{"labCode":"AI-01","seats":2,"startAt":"2026-11-20T08:00:00","endAt":"2026-11-20T03:00:00Z"}'
{"labCode":"AI-01","seats":2,"startAt":"2026-11-20T08:00:00","endAt":"2026-11-20T03:00:00Z",
 "serverSees":"BookingRequest[labCode=AI-01, seats=2, startAt=2026-11-20T08:00, …]"}`, { sm: true, hl: [4] }) +
      box('Watch the two time types', '<code class="i">startAt</code> is a <code class="i">LocalDateTime</code> (no time zone) while <code class="i">endAt</code> is an <code class="i">Instant</code> (a point on the UTC timeline). That difference drives the 7-hour bug ahead.', 'lam'),
  },

  {
    t: 'Five ways a request body goes wrong',
    body: term(`$ curl -i -X POST localhost:8080/bookings -H 'Content-Type: text/plain' -d AI-01
HTTP/1.1 415 · Accept: application/json · {"status":415,"error":"Unsupported Media Type",…}
$ curl -X POST localhost:8080/bookings -H 'Content-Type: application/json' -d '{"labCode":"AI-01","seats":2'
{"status":400,"error":"Bad Request","path":"/bookings"}   # broken JSON
$ curl -X POST localhost:8080/bookings … -d '{"labCode":"AI-01","seats":"hai"}'  # → 400 Bad Request
$ curl -X POST localhost:8080/bookings … -d '{"labCode":"AI-01"}'                # → 400 Bad Request
$ curl -X POST localhost:8080/bookings … -d '{"labCode":"AI-01","seats":2,"isAdmin":true}'
{"labCode":"AI-01","seats":2,"startAt":null,"endAt":null,"serverSees":"BookingRequest[…]"}`, { sm: true, hl: [2, 6, 8] }) +
      bang(['Input sent', 'Status', 'Why Spring answered that way'], [
        ['<code class="i">Content-Type: text/plain</code>', '<span class="do">415</span>', '<code class="i">consumes = APPLICATION_JSON</code>; response header even replies <code class="i">Accept: application/json</code>'],
        ['Broken JSON (missing <code class="i">}</code>)', '<span class="do">400</span>', 'Parser hit unexpected end-of-input before reaching the controller'],
        ['<code class="i">"seats":"hai"</code>', '<span class="do">400</span>', 'String is not a valid <code class="i">int</code>; unlike Express, the controller never runs'],
        ['Missing <code class="i">seats</code>', '<span class="do">400</span>', '<b>New in Jackson 3:</b> <code class="i">FAIL_ON_NULL_FOR_PRIMITIVES = true</code> (Jackson 2 gave <code class="i">0</code>!)'],
        ['Extra <code class="i">"isAdmin":true</code>', '<span class="xanh">200</span>', 'Unknown property ignored (<code class="i">FAIL_ON_UNKNOWN_PROPERTIES = false</code>, Lesson 4.2)'],
      ], { crit: true, co: 17 }),
  },

  {
    t: 'Read the server WARN log — exact causes',
    body: term(`# Real Spring Boot 4.1.2 WARN log lines for the bad requests in this lesson
WARN … HttpMediaTypeNotSupportedException: Content-Type 'text/plain' is not supported
WARN … HttpMessageNotReadableException: JSON parse error: Unexpected end-of-input
WARN … HttpMessageNotReadableException: Cannot deserialize \`int\` from String "hai"
WARN … HttpMessageNotReadableException: Cannot map \`null\` into type \`int\`
WARN … HttpMessageNotReadableException: Cannot deserialize \`LocalDateTime\` from "…08:00:00+07:00"
WARN … HttpMessageNotReadableException: Cannot deserialize \`Instant\` from "2026-11-20T08:00:00"
WARN … HttpMediaTypeNotAcceptableException: No acceptable representation`, { sm: true, hl: [2, 5, 6, 7] }) +
      two(
        box('New in Jackson 3: missing primitives fail', 'A missing <code class="i">int</code> used to become <code class="i">0</code> silently in Boot 3 / Jackson 2. In Boot 4 it fails with <code class="i">400</code>. Use <code class="i">Integer</code> for optional numbers, or <code class="i">@NotNull</code> (Chapter 5) for clear error messages.', 'do2'),
        box('Why logs say "Source: REDACTED"', 'Clients only receive generic <code class="i">"Bad Request"</code> — read the <code class="i">WARN</code> line for exact field and type. Jackson hides the raw body in error text by default because bodies can contain passwords.', 'lam'),
      ),
  },

  {
    t: 'Printing Jackson 3’s real defaults in Boot 4',
    body: java(`import tools.jackson.databind.json.JsonMapper;  // Jackson 3 (was com.fasterxml)
import static tools.jackson.databind.DeserializationFeature.*;
import static tools.jackson.databind.MapperFeature.SORT_PROPERTIES_ALPHABETICALLY;
import static tools.jackson.databind.cfg.DateTimeFeature.WRITE_DATES_AS_TIMESTAMPS;

@Configuration public class JacksonInfo {
  @Bean ApplicationRunner printJackson(JsonMapper m) { return args -> { // Boot 4 bean
    System.out.println("mapper class = " + m.getClass().getName());
    System.out.println("FAIL_ON_UNKNOWN_PROPERTIES  = " + m.isEnabled(FAIL_ON_UNKNOWN_PROPERTIES));
    System.out.println("FAIL_ON_NULL_FOR_PRIMITIVES = " + m.isEnabled(FAIL_ON_NULL_FOR_PRIMITIVES));
    System.out.println("SORT_PROPERTIES_ALPHABETICALLY = " + m.isEnabled(SORT_PROPERTIES_ALPHABETICALLY));
    System.out.println("WRITE_DATES_AS_TIMESTAMPS   = " + m.isEnabled(WRITE_DATES_AS_TIMESTAMPS));
  }; }
}`, { sm: true, hl: [1, 7, 10, 11] }) +
      term(`$ java … JsonApp
mapper class                = tools.jackson.databind.json.JsonMapper
FAIL_ON_UNKNOWN_PROPERTIES  = false
FAIL_ON_NULL_FOR_PRIMITIVES = true
SORT_PROPERTIES_ALPHABETICALLY = true
WRITE_DATES_AS_TIMESTAMPS   = false
INDENT_OUTPUT               = false`, { sm: true, hl: [2, 4, 5, 6] }),
  },

  {
    t: 'What changed in Jackson 3 (Boot 3 → Boot 4)',
    body: bang(['Area', 'Jackson 2 (Spring Boot 3)', 'Jackson 3 (Spring Boot 4)'], [
      ['Core packages', '<code class="i">com.fasterxml.jackson.databind</code>', '<code class="i">tools.jackson.databind</code> (annotations stay old!)'],
      ['Mapper bean', 'Mutable <code class="i">ObjectMapper</code>', 'Immutable <code class="i">JsonMapper</code> built via builder'],
      ['Exceptions', 'Checked <code class="i">JsonProcessingException</code>', 'Unchecked <code class="i">JacksonException</code> (<code class="i">RuntimeException</code>)'],
      ['Java 8 date/time', 'Extra <code class="i">jackson-datatype-jsr310</code> module', 'Built in; ISO-8601 strings by default (not numbers)'],
      ['Missing primitive', 'Silently becomes <code class="i">0</code> / <code class="i">false</code>', '<b>400 error</b> (<code class="i">FAIL_ON_NULL_FOR_PRIMITIVES = true</code>)'],
      ['Property order', 'Declaration order', 'JavaBeans sorted alphabetically (<b>records</b> keep order)'],
    ], { crit: true, co: 18, hl: [0, 4] }) +
      box('Why old Stack Overflow answers break', 'Copying a Jackson 2 configuration class into Spring Boot 4 fails to compile immediately on <code class="i">com.fasterxml.jackson.databind</code>. DTOs using <code class="i">@JsonProperty</code> / <code class="i">@JsonIgnore</code> rarely change because <code class="i">com.fasterxml.jackson.annotation</code> stayed.', 'lam'),
  },

  {
    t: 'The seven-hour bug — same instant, two servers',
    body: timezoneBugSvg() +
      term(`# TZ=Asia/Ho_Chi_Minh   ($ curl localhost:8080/times)
{"instant":"2026-11-20T01:00:00Z","localDateTime":"2026-11-20T08:00:00",
 "offsetDateTime":"2026-11-20T08:00:00+07:00","localDate":"2026-11-20","duration":"PT1H30M",…}
# TZ=UTC (Docker default)  ($ curl localhost:8080/times)
{"instant":"2026-11-20T01:00:00Z","localDateTime":"2026-11-20T01:00:00",
 "offsetDateTime":"2026-11-20T01:00:00Z","localDate":"2026-11-20","duration":"PT1H30M",…}`, { sm: true, hl: [2, 5] }) +
      box('Why every Vietnamese team hits this once', '<code class="i">Instant</code>, <code class="i">OffsetDateTime</code>, and <code class="i">ZonedDateTime</code> carry the zone. <code class="i">LocalDateTime</code> does not — it silently shifts <b>7 hours</b> when your code moves from a Vietnam laptop to a UTC Docker container.', 'do2'),
  },

  {
    t: 'Choosing Java date/time types for APIs',
    body: bang(['Java type', 'JSON example', 'When to use it'], [
      ['<code class="i">Instant</code>', '<code class="i" style="white-space:nowrap">2026-11-20T01:00:00Z</code>', '<b>Default</b> for "when did/will this happen" in APIs &amp; DB (<code class="i">timestamptz</code>)'],
      ['<code class="i">OffsetDateTime</code>', '<code class="i" style="white-space:nowrap">2026-11-20T08:00:00+07:00</code>', 'Best <b>request input</b> type: forces client to state its offset explicitly'],
      ['<code class="i">LocalDateTime</code> / <code class="i">LocalDate</code>', '<code class="i" style="white-space:nowrap">2026-11-20T08:00:00</code>', 'Wall-clock values only ("lab opens 07:00", birthdays) — <b>never</b> a moment'],
      ['<code class="i">java.util.Date</code>', '<code class="i" style="white-space:nowrap">2026-11-20T01:00:00.000Z</code>', 'Legacy type (UTC + ms); <b>do not use</b> in new code'],
    ], { crit: true, co: 18, hl: [0, 1] }) +
      vsd(
        `<p style="font-size:18px;margin:0"><code class="i">"…08:00:00+07:00"</code> → <code class="i">LocalDateTime</code>: Jackson refuses to drop the offset silently.<br>
<code class="i">"…08:00:00"</code> → <code class="i">Instant</code>: a moment without a zone is meaningless.</p>`,
        `<p style="font-size:18px;margin:0"><code class="i">"endAt":"2026-11-20T08:00:00+07:00"</code> → <code class="i">Instant endAt</code><br>
Java receives <code class="i">2026-11-20T01:00:00Z</code> — unambiguous on any server.</p>`,
        '✗ Mismatched inputs → 400 (correctly!)',
        '✓ Valid offset → normalized to UTC',
      ),
  },

  {
    t: 'Content negotiation — one method, JSON or XML',
    body: negotiationSvg() +
      term(`# Add tools.jackson.dataformat:jackson-dataformat-xml — controller code does NOT change
$ curl -i localhost:8080/labs
HTTP/1.1 200 · Content-Type: application/json
[{"code":"AI-01","name":"Lab AI","capacity":30},{"code":"IOT-02","name":"Lab IoT","capacity":24}]
$ curl -i localhost:8080/labs -H 'Accept: application/xml'
HTTP/1.1 200 · Content-Type: application/xml;charset=UTF-8
<List><item><code>AI-01</code><name>Lab AI</name><capacity>30</capacity></item>…</List>
$ curl -i localhost:8080/labs -H 'Accept: text/csv'
HTTP/1.1 406 · Accept: application/json, application/*+json, application/xml;charset=UTF-8, …`, { sm: true, hl: [3, 6, 9] }) +
      `<p style="font-size:19px;margin:0">Use <code class="i">produces = …</code> to restrict output just like <code class="i">consumes</code> restricts input. This exact mechanism also serves <code class="i">application/problem+json</code> errors (Chapter 5) and file downloads.</p>`,
  },

  {
    t: 'Shaping JSON per field — Jackson annotations',
    body: java(`@RestController public class CustomController {
  @JsonInclude(JsonInclude.Include.NON_NULL)            // drop null fields from JSON
  public record DeviceView(
      @JsonProperty("serial_no") String serialNo,       // rename just this field
      String name, String note,                         // note is null ⇒ omitted
      @JsonIgnore String internalLocation,              // never serialized out
      Instant lastSeenAt) {}
  @GetMapping("/devices/1") public DeviceView device() {
    return new DeviceView("SN-7781", "Router Cisco 2901", null,
        "Tủ B2 - ngăn 3", Instant.parse("2026-11-19T02:15:00Z"));
  }
}`, { sm: true, hl: [2, 4, 5, 6] }) +
      term(`$ curl localhost:8080/devices/1
{"serial_no":"SN-7781","name":"Router Cisco 2901","lastSeenAt":"2026-11-19T02:15:00Z"}`, { sm: true, hl: [2] }) +
      cards([
        ['@JsonProperty', 'Renames one field (<code class="i">serialNo</code> → <code class="i">serial_no</code>) without touching other fields.'],
        ['@JsonIgnore', 'Excludes <code class="i">internalLocation</code> completely from the JSON output.'],
        ['@JsonInclude(NON_NULL)', 'Drops null fields (<code class="i">note</code> disappeared cleanly from the response).'],
      ], 3),
  },

  {
    t: 'Global JSON config — properties vs customizer',
    body: term(`# One property switches EVERY request and response to snake_case:
# --spring.jackson.property-naming-strategy=SNAKE_CASE
$ curl -X POST localhost:8080/bookings -H 'Content-Type: application/json' \\
  -d '{"lab_code":"AI-01","seats":2,"end_at":"2026-11-20T03:00:00Z"}'
{"lab_code":"AI-01","seats":2,"start_at":null,"end_at":"2026-11-20T03:00:00Z",
 "server_sees":"BookingRequest[labCode=AI-01, seats=2, startAt=null, endAt=2026-11-20T03:00:00Z]"}`, { sm: true, hl: [2, 5] }) +
      vsd(
        `<p style="font-size:19px;margin:0"><b>Replacing <code class="i">JsonMapper</code> directly</b></p>
<p style="font-size:18px;margin:6px 0 0">Declaring your own <code class="i">@Bean JsonMapper</code> wipes out Spring Boot’s auto-configured defaults and properties.</p>`,
        `<p style="font-size:19px;margin:0"><b>Using <code class="i">JsonMapperBuilderCustomizer</code></b></p>
<p style="font-size:18px;margin:6px 0 0">Define a <code class="i">JsonMapperBuilderCustomizer</code> bean to adjust Boot’s mapper while keeping every Boot 4 default intact.</p>`,
      ) +
      box('Global switches break live clients', 'Changing a naming strategy on a live API renames every field for every client. Pick camelCase or snake_case once at project start and lock it in your OpenAPI contract (Chapter 12).', 'do2'),
  },

  {
    t: 'Hacker corner — attacking the JSON parser',
    body: parserAttackSvg() +
      term(`# d400 = 400 nested [ ] · d600 = 600 · d1e5 = 100,000 · big = {"note": 30M "A"}
$ curl -s -o /dev/null -w '%{http_code} %{time_total}s\\n' … --data-binary @d400.json …/echo-depth
200 0.004169s
$ curl … --data-binary @d600.json …/echo-depth       # 1,201 B   → 400 0.005645s
$ curl … --data-binary @d1e5.json …/echo-depth       # 200,001 B → 400 0.009036s
$ curl … --data-binary @big.json  …/echo-depth       # 30 MB     → 200 0.189341s
WARN … Document nesting depth (501) exceeds the maximum allowed (500, from StreamReadConstraints)`, { sm: true, hl: [6, 7] }) +
      box('Half-protected by default', 'Jackson 3 caps nesting depth at <b>500</b> in milliseconds — but neither Tomcat nor Jackson caps a <b>30 MB</b> JSON body. Every concurrent request of that size allocates 30 MB of heap.', 'do2'),
  },

  {
    t: 'Real parser CVEs & defense in depth',
    body: icards([
      [iconSvg('<polyline points="22 12 18 12 15 21 9 3 6 12 2 12"/>', '#e08a1e'),
        'Deep nesting DoS',
        '<b>CVE-2022-42003 / 42004</b> (Oct 2022, CVSS 7.5): nested arrays exhausted stack/CPU; led to Jackson’s <code class="i">StreamReadConstraints</code> (max 500).'],
      [iconSvg('<rect x="3" y="3" width="18" height="18" rx="2"/><line x1="9" y1="9" x2="15" y2="15"/><line x1="15" y1="9" x2="9" y2="15"/>', '#c0392b'),
        'Unbounded body size',
        '30 MB passed with <b>200 OK</b>. Add a Servlet filter returning <b>413</b> before Jackson reads a byte (Lesson 4.4) + nginx <code class="i">client_max_body_size</code>.'],
      [iconSvg('<path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/>', '#b85a2b'),
        'Polymorphic RCE',
        '<b>CVE-2017-7525</b> (CVSS 9.8): default typing let JSON pick arbitrary Java gadget classes. Never use <code class="i">Id.CLASS</code>; use <code class="i">sealed interface</code> + <code class="i">Id.NAME</code>.'],
    ], 3, { fs: 18 }) +
      flow([
        { t: '1 · Reverse proxy', s: 'client_max_body_size', mau: '#336791' },
        { t: '2 · Size filter', s: '413 before Jackson', mau: '#c0392b' },
        { t: '3 · Constraints', s: 'nesting ≤ 500', mau: '#e08a1e' },
        { t: '4 · Safe DTOs', s: 'records + Id.NAME', mau: '#2f7d4f' },
      ], { h: 108, fs: 21 }) +
      box('Rule of thumb', 'Never let untrusted JSON pick a Java class (<code class="i">default typing</code> / <code class="i">Id.CLASS</code>), and cap request size <b>before</b> the parser touches the stream.', 'xanh'),
  },

  {
    t: 'Compared with Node.js (Express 5)',
    body: two(
      js(`// body.mjs — Express 5.3.0 (Node 22.22.2)
import express from 'express';
const app = express();
app.use(express.json()); // default limit '100kb'
app.post('/bookings', (req, res) =>
  res.json({ body: req.body ?? null,
    typeofStartAt: typeof req.body?.startAt }));
app.post('/echo-depth', (req, res) =>
  res.send('ok'));
app.use((err, req, res, next) =>
  res.status(err.status ?? 500)
    .json({ error: err.type ?? err.message }));`, { sm: true, hl: [4, 7] }),
      term(`$ curl … -d '{"seats":"hai","startAt":"2026…"}'
{"body":{"seats":"hai",…},
 "typeofStartAt":"string"}
$ curl … -H 'Content-Type: text/plain' -d AI-01
{"body":null,"typeofStartAt":"undefined"}
$ curl … --data-binary @d1e5.json …/echo-depth
{"error":"entity.too.large"} 413
$ curl … --data-binary @big.json  …/echo-depth
{"error":"entity.too.large"} 413`, { sm: true, hl: [3, 5, 7, 9], title: 'terminal · Node 22 · Express 5' }),
    ) +
      bang(['Scenario', 'Spring Boot 4 (Jackson 3)', 'Express 5 (express.json)'], [
        ['<code class="i">"seats":"hai"</code> / date string', '<span class="xanh">400</span> typed conversion before controller', 'Passes as raw strings — validate yourself (Zod)'],
        ['<code class="i">Content-Type: text/plain</code>', '<span class="xanh">415</span> Unsupported Media Type', 'Skipped silently (<code class="i">req.body === undefined</code>)'],
        ['200 KB / 30 MB JSON body', '<span class="do">200</span> for 30 MB (needs filter in 4.4)', '<span class="xanh">413</span> blocked by default (<code class="i">100kb</code> limit)'],
      ], { crit: true, co: 17 }),
  },

  {
    t: 'In real life and at work',
    body: doubleShiftSvg() +
      icards([
        [iconSvg('<circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/>', '#c0392b'),
          '"Booked at 8, shows 15:00"',
          'Mobile sends local time without offset, UTC server saves it as UTC, web adds +7 again. Lock the contract: offset in, <code class="i">timestamptz</code> stored, UTC <code class="i">Z</code> out.'],
        [iconSvg('<polyline points="16 18 22 12 16 6"/><polyline points="8 6 2 12 8 18"/>', '#e08a1e'),
          'Upgrading Boot 3 ⇒ 4',
          'Custom serializers and <code class="i">ObjectMapper</code> config move to <code class="i">tools.jackson</code>; missing primitives now return <b>400</b> instead of <code class="i">0</code>. Run the full API test suite first.'],
        [iconSvg('<path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><line x1="16" y1="13" x2="8" y2="13"/><line x1="16" y1="17" x2="8" y2="17"/>', '#336791'),
          'The 400 nobody understands',
          'Clients only see <code class="i">"Bad Request"</code>. Read the server <code class="i">WARN</code> line for the exact field and type, then build useful error bodies in Chapter 5.'],
      ], 3, { fs: 18 }),
  },

  {
    t: 'Practice (15 min) & one clean solution',
    body: steps([
      'Make <code class="i">BookingRequest</code> <b>require</b> a timezone offset on <code class="i">startAt</code> (missing offset ⇒ <code class="i">400</code>).',
      'Return <code class="i">startAt</code> as a UTC <code class="i">Instant</code>, plus <code class="i">localVietnam</code> showing the Vietnam wall-clock time.',
    ]) + two(
      java(`@RestController public class BookingController {
  public record BookingRequest(
      String labCode, OffsetDateTime startAt) {}
  public record BookingView(
      String labCode, Instant startAt, String localVietnam) {}
  @PostMapping(value = "/bookings",
      consumes = MediaType.APPLICATION_JSON_VALUE)
  public BookingView create(@RequestBody BookingRequest req) {
    Instant start = req.startAt().toInstant();
    String vn = start.atZone(ZoneId.of("Asia/Ho_Chi_Minh"))
        .toLocalDateTime().toString();
    return new BookingView(req.labCode(), start, vn);
  }
}`, { sm: true, hl: [3, 9, 10] }),
      cot(
        term(`# 08:00+07:00 → UTC 01:00Z + VN 08:00
$ curl … -d '{"labCode":"AI-01",
  "startAt":"2026-11-20T08:00:00+07:00"}'
{"labCode":"AI-01",
 "startAt":"2026-11-20T01:00:00Z",
 "localVietnam":"2026-11-20T08:00"}
# 01:00Z → identical JSON response!
# 08:00 (no offset) → HTTP 400`, { sm: true, hl: [5, 6, 8] }),
        box('Done when', '<code class="i">08:00+07:00</code> and <code class="i">01:00Z</code> give the exact same JSON, and <code class="i">08:00</code> without offset gives <b>400</b>.', 'xanh'),
      ),
      'r64',
    ),
  },

  {
    t: 'Check yourself (interview questions)',
    giua: true,
    body: `<ol style="font-size:22px;gap:8px">
<li>How does Spring turn JSON into an object — and how do <b>415</b>, <b>406</b>, and <b>400</b> differ?</li>
<li><code class="i">LocalDateTime</code> vs <code class="i">Instant</code> / <code class="i">OffsetDateTime</code> in an API: which do you choose and why?</li>
<li>What are the key changes in <b>Jackson 3</b> inside Spring Boot 4?</li>
<li>How do you protect a JSON endpoint from parser and payload abuse?</li>
</ol>
${box('Answers', `<ul style="margin:4px 0 0;font-size:19px;gap:4px">
<li><b>1)</b> <code class="i">@RequestBody</code> picks an <code class="i">HttpMessageConverter</code> by <code class="i">Content-Type</code> (Jackson <code class="i">JsonMapper</code>); response is picked by <code class="i">Accept</code>. <b>415</b> = cannot read format; <b>406</b> = cannot produce accepted format; <b>400</b> = format understood, content invalid.</li>
<li><b>2)</b> <code class="i">Instant</code> (or <code class="i">OffsetDateTime</code> for input) for moments + <code class="i">timestamptz</code> in DB; <code class="i">LocalDateTime</code> only for wall-clock values (containers run in UTC).</li>
<li><b>3)</b> <code class="i">tools.jackson</code> packages (annotations unchanged), immutable <code class="i">JsonMapper</code>, unchecked exceptions, ISO dates &amp; built-in <code class="i">java.time</code>, alphabetical beans, missing primitives fail.</li>
<li><b>4)</b> Cap body size (filter/nginx), keep nesting limits, never enable default typing (<code class="i">Id.CLASS</code>), use strict DTOs + validation (Ch 5).</li>
</ul>`, 'xanh')}`,
  },

  {
    t: 'Summary & key terms',
    giua: true,
    body: `<ul>
<li><b>Content-Type</b> picks the reader (<b>415</b> if none), <b>Accept</b> picks the writer (<b>406</b> if none), bad content is <b>400</b> — read the <code class="i">WARN</code> log</li>
<li><b>Jackson 3</b> in Boot 4: <code class="i">tools.jackson</code> packages, ISO-8601 dates, alphabetical bean fields, missing primitives fail, unknown fields ignored</li>
<li>Use <code class="i">Instant</code> / <code class="i">OffsetDateTime</code> for moments; <code class="i">LocalDateTime</code> shifts with the server’s time zone</li>
<li>Nesting depth (500) is capped for you; request body size is not — add a limit before Jackson reads a byte</li>
</ul>
<div style="display:flex;flex-wrap:wrap;gap:8px;font-size:18px">${kw('HttpMessageConverter', 'body ↔ object')} ${kw('Content-Type / Accept', 'in vs out media type')} ${kw('Content negotiation', 'choose response format')} ${kw('JsonMapper', 'immutable Jackson 3 bean')} ${kw('ISO-8601', '2026-11-20T01:00:00Z')} ${kw('StreamReadConstraints', 'depth &amp; size limits')}</div>
${two(
  box('Go deeper', '<b>Migrating to Jackson 3</b> (official package &amp; default changes) &amp; <b>Spring Framework — @RequestBody</b> reference.', 'xanh'),
  box('Next lesson', 'Next: <b>Lesson 4.4 — DispatcherServlet &amp; Filters</b> (including the <b>413</b> body-size filter before Jackson parses a byte).', 'lam'),
)}`,
  },
]);
