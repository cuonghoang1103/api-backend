/**
 * sb-19-6 — Spring Boot · Chapter 19 · Lesson 19.6 "Chapter 19 lab + interview questions" (slide EN, kiểu FU).
 * Nguồn: ngu-canh/bai-web.html (LabFlow / club gear back office, 6 nhiệm vụ, rubric 10 điểm, gợi ý MockMvc, 7 câu phỏng vấn).
 */
import { lamDeck, java, xml, bang, two, box, steps, icards, iconSvg, layers, flow, vsd, c } from './_sb-chung.mjs';

export const deck = {
  key: 'sb-19-6',
  code: 'SB 19.6',
  title: 'Chapter 19 lab + interview questions',
  sub: 'Staff back office beside a JWT API · Thymeleaf · PRG · CSRF · MockMvc · 7 interview Q&As',
};

/* Biểu tượng nét mảnh cho thẻ mục tiêu. */
const icPages = iconSvg('<rect x="3" y="4" width="18" height="16" rx="2"/><line x1="3" y1="9" x2="21" y2="9"/><line x1="9" y1="9" x2="9" y2="20"/>', '#336791');
const icForm = iconSvg('<rect x="4" y="3" width="16" height="18" rx="2"/><path d="M8 8h8M8 12h5M8 16l2 2 4-4"/>', '#2f7d4f');
const icShield = iconSvg('<path d="M12 3l7 3v6c0 4.5-3 7.5-7 9-4-1.5-7-4.5-7-9V6l7-3z"/><path d="M9 12l2 2 4-4"/>', '#e08a1e');
const icMic = iconSvg('<rect x="9" y="3" width="6" height="10" rx="3"/><path d="M5 10a7 7 0 0 0 14 0M12 17v4M8 21h8"/>', '#b85a2b');

/* Slide 3: Ví dụ đời thường — quầy lễ tân (API) vs phòng quản trị nhân viên (Admin). */
const frontVsBackOffice = () => `<svg viewBox="0 0 1110 295" width="1110" height="295" font-family="Arial">
  <defs>
    <marker id="arO" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#b85a2b"/></marker>
    <marker id="arB" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#336791"/></marker>
  </defs>
  <rect x="15" y="18" width="320" height="208" rx="14" fill="#eef4fa" stroke="#336791" stroke-width="3"/>
  <text x="175" y="64" text-anchor="middle" font-size="38">📱</text>
  <text x="175" y="102" text-anchor="middle" font-size="22" font-weight="800" fill="#245077">Front counter</text>
  <text x="175" y="130" text-anchor="middle" font-size="18" font-weight="700" fill="#336791">= /api/** (JWT JSON)</text>
  <text x="175" y="164" text-anchor="middle" font-size="16" fill="#444">Show a ticket (Bearer token)</text>
  <text x="175" y="190" text-anchor="middle" font-size="16" fill="#444">Get compact JSON responses</text>

  <rect x="395" y="42" width="320" height="160" rx="14" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="3"/>
  <text x="555" y="84" text-anchor="middle" font-size="34">🗄️</text>
  <text x="555" y="120" text-anchor="middle" font-size="22" font-weight="800" fill="#1f6b40">Shared store room</text>
  <text x="555" y="148" text-anchor="middle" font-size="18" font-weight="700" fill="#2f7d4f">= LabFlow service &amp; DB</text>
  <text x="555" y="178" text-anchor="middle" font-size="16" fill="#444">Same rules &amp; CreateLab record</text>

  <rect x="775" y="18" width="320" height="208" rx="14" fill="#fff7ef" stroke="#e08a1e" stroke-width="3"/>
  <text x="935" y="64" text-anchor="middle" font-size="38">🪪</text>
  <text x="935" y="102" text-anchor="middle" font-size="22" font-weight="800" fill="#b85a2b">Staff back office</text>
  <text x="935" y="130" text-anchor="middle" font-size="18" font-weight="700" fill="#e08a1e">= /admin/** (Thymeleaf)</text>
  <text x="935" y="164" text-anchor="middle" font-size="16" fill="#444">Sign in with staff badge (form)</text>
  <text x="935" y="190" text-anchor="middle" font-size="16" fill="#444">Manage HTML tables &amp; forms</text>

  <line x1="337" y1="122" x2="390" y2="122" stroke="#336791" stroke-width="3.5" marker-end="url(#arB)"/>
  <text x="364" y="109" text-anchor="middle" font-size="16" font-weight="700" fill="#336791">calls</text>
  <line x1="773" y1="122" x2="720" y2="122" stroke="#b85a2b" stroke-width="3.5" marker-end="url(#arO)"/>
  <text x="746" y="109" text-anchor="middle" font-size="16" font-weight="700" fill="#b85a2b">calls</text>

  <text x="555" y="268" text-anchor="middle" font-size="19" font-weight="700" fill="#404040">One Spring Boot app serves both doors — different security rules, zero duplicated business logic.</text>
</svg>`;

/* Slide 4: Kiến trúc toàn bài lab — một ứng dụng, hai chuỗi bảo mật, lõi dùng chung. */
const labArch = () => `<svg viewBox="0 0 1110 310" width="1110" height="310" font-family="Arial">
  <defs>
    <marker id="ar1" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#b85a2b"/></marker>
    <marker id="ar2" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#336791"/></marker>
    <marker id="ar3" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#2f7d4f"/></marker>
  </defs>
  <rect x="10" y="105" width="150" height="100" rx="12" fill="#f5f5f5" stroke="#404040" stroke-width="2.5"/>
  <text x="85" y="148" text-anchor="middle" font-size="22" font-weight="800" fill="#262626">HTTP</text>
  <text x="85" y="178" text-anchor="middle" font-size="19" fill="#555">Request</text>

  <path d="M162,135 L210,70" stroke="#b85a2b" stroke-width="3" fill="none" marker-end="url(#ar1)"/>
  <path d="M162,175 L210,240" stroke="#336791" stroke-width="3" fill="none" marker-end="url(#ar2)"/>

  <rect x="215" y="18" width="265" height="102" rx="12" fill="#fff7ef" stroke="#e08a1e" stroke-width="2.5"/>
  <text x="347" y="50" text-anchor="middle" font-size="19" font-weight="800" fill="#b85a2b">@Order(1) /admin/**</text>
  <text x="347" y="76" text-anchor="middle" font-size="16" fill="#444">Form login · Session</text>
  <text x="347" y="100" text-anchor="middle" font-size="16" fill="#444">CSRF on · role MANAGER</text>

  <line x1="482" y1="69" x2="526" y2="69" stroke="#b85a2b" stroke-width="3" marker-end="url(#ar1)"/>

  <rect x="532" y="18" width="268" height="102" rx="12" fill="#fffaf5" stroke="#b85a2b" stroke-width="2.5"/>
  <text x="666" y="50" text-anchor="middle" font-size="20" font-weight="800" fill="#b85a2b">@Controller</text>
  <text x="666" y="76" text-anchor="middle" font-size="16" fill="#444">Thymeleaf + layout.html</text>
  <text x="666" y="100" text-anchor="middle" font-size="16" fill="#444">Returns HTML / 302 PRG</text>

  <rect x="215" y="190" width="265" height="102" rx="12" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <text x="347" y="222" text-anchor="middle" font-size="19" font-weight="800" fill="#245077">@Order(2) /api/**</text>
  <text x="347" y="248" text-anchor="middle" font-size="16" fill="#444">Bearer JWT · Stateless</text>
  <text x="347" y="272" text-anchor="middle" font-size="16" fill="#444">CSRF off · unchanged</text>

  <line x1="482" y1="241" x2="526" y2="241" stroke="#336791" stroke-width="3" marker-end="url(#ar2)"/>

  <rect x="532" y="190" width="268" height="102" rx="12" fill="#eef4fa" stroke="#245077" stroke-width="2.5"/>
  <text x="666" y="222" text-anchor="middle" font-size="20" font-weight="800" fill="#245077">@RestController</text>
  <text x="666" y="248" text-anchor="middle" font-size="16" fill="#444">JSON serialization</text>
  <text x="666" y="272" text-anchor="middle" font-size="16" fill="#444">Returns 200 / 201 / 401</text>

  <path d="M802,69 L855,130" stroke="#2f7d4f" stroke-width="3" fill="none" marker-end="url(#ar3)"/>
  <path d="M802,241 L855,180" stroke="#2f7d4f" stroke-width="3" fill="none" marker-end="url(#ar3)"/>

  <rect x="860" y="65" width="240" height="180" rx="14" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="3"/>
  <text x="980" y="106" text-anchor="middle" font-size="22" font-weight="800" fill="#1f6b40">Shared Core</text>
  <text x="980" y="142" text-anchor="middle" font-size="18" font-weight="700" fill="#262626">LabService</text>
  <text x="980" y="174" text-anchor="middle" font-size="17" fill="#444">CreateLab record</text>
  <text x="980" y="206" text-anchor="middle" font-size="17" fill="#444">Repository / DB</text>
</svg>`;

/* Slide 6: Ba trang dùng chung fragments/layout.html. */
const layoutMap = () => `<svg viewBox="0 0 1110 272" width="1110" height="272" font-family="Arial">
  <defs><marker id="arL" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#336791"/></marker></defs>
  <rect x="245" y="6" width="620" height="66" rx="12" fill="#eef4fa" stroke="#336791" stroke-width="3"/>
  <text x="555" y="34" text-anchor="middle" font-size="21" font-weight="800" fill="#245077">fragments/layout.html</text>
  <text x="555" y="59" text-anchor="middle" font-size="16" fill="#444">Shared fragment header(title) — included by all 3 pages</text>

  <path d="M360,74 L180,114" stroke="#336791" stroke-width="2.5" fill="none" marker-end="url(#arL)"/>
  <line x1="555" y1="74" x2="555" y2="114" stroke="#336791" stroke-width="2.5" marker-end="url(#arL)"/>
  <path d="M750,74 L930,114" stroke="#336791" stroke-width="2.5" fill="none" marker-end="url(#arL)"/>

  <rect x="15" y="120" width="330" height="146" rx="12" fill="#fffaf5" stroke="#e08a1e" stroke-width="2.5"/>
  <rect x="23" y="128" width="314" height="32" rx="7" fill="#eef4fa" stroke="#c9dbec" stroke-width="1.5"/>
  <text x="180" y="150" text-anchor="middle" font-size="16" font-weight="800" fill="#245077">header("Labs")</text>
  <text x="180" y="186" text-anchor="middle" font-size="18" font-weight="800" fill="#b85a2b">GET /admin/labs</text>
  <text x="180" y="214" text-anchor="middle" font-size="16" fill="#444">Table loop: th:each</text>
  <text x="180" y="240" text-anchor="middle" font-size="16" fill="#444">Status: th:if / th:unless</text>

  <rect x="390" y="120" width="330" height="146" rx="12" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <rect x="398" y="128" width="314" height="32" rx="7" fill="#eef4fa" stroke="#c9dbec" stroke-width="1.5"/>
  <text x="555" y="150" text-anchor="middle" font-size="16" font-weight="800" fill="#245077">header("New lab")</text>
  <text x="555" y="186" text-anchor="middle" font-size="18" font-weight="800" fill="#1f6b40">POST /admin/labs</text>
  <text x="555" y="214" text-anchor="middle" font-size="16" fill="#444">Reuses API Create record</text>
  <text x="555" y="240" text-anchor="middle" font-size="16" fill="#444">Inline errors + PRG flash</text>

  <rect x="765" y="120" width="330" height="146" rx="12" fill="#fff7ef" stroke="#b85a2b" stroke-width="2.5"/>
  <rect x="773" y="128" width="314" height="32" rx="7" fill="#eef4fa" stroke="#c9dbec" stroke-width="1.5"/>
  <text x="930" y="150" text-anchor="middle" font-size="16" font-weight="800" fill="#245077">header("Lab detail")</text>
  <text x="930" y="186" text-anchor="middle" font-size="18" font-weight="800" fill="#b85a2b">GET /admin/labs/{id}</text>
  <text x="930" y="214" text-anchor="middle" font-size="16" fill="#444">Escaped via th:text</text>
  <text x="930" y="240" text-anchor="middle" font-size="16" fill="#444">&lt;script&gt; renders as text</text>
</svg>`;

/* Slide 7: Nhánh hợp lệ vs không hợp lệ của POST /admin/labs (PRG + flash). */
const prgTask = () => `<svg viewBox="0 0 1110 295" width="1110" height="295" font-family="Arial">
  <defs>
    <marker id="arR" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#c0392b"/></marker>
    <marker id="arG" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#2f7d4f"/></marker>
  </defs>
  <rect x="10" y="95" width="205" height="106" rx="12" fill="#eef4fa" stroke="#336791" stroke-width="3"/>
  <text x="112" y="132" text-anchor="middle" font-size="19" font-weight="800" fill="#245077">POST /admin/labs</text>
  <text x="112" y="160" text-anchor="middle" font-size="16" fill="#444">@Valid CreateLab</text>
  <text x="112" y="184" text-anchor="middle" font-size="16" fill="#444">+ BindingResult</text>

  <path d="M217,125 L312,68" stroke="#c0392b" stroke-width="3" fill="none" marker-end="url(#arR)"/>
  <text x="232" y="74" text-anchor="middle" font-size="16" font-weight="800" fill="#c0392b">hasErrors()</text>

  <rect x="318" y="16" width="332" height="104" rx="12" fill="#fdf0ee" stroke="#c0392b" stroke-width="2.5"/>
  <text x="484" y="50" text-anchor="middle" font-size="19" font-weight="800" fill="#a52a1d">Return 200 OK (same view)</text>
  <text x="484" y="78" text-anchor="middle" font-size="16" fill="#444">No redirect — errors stay in model</text>
  <text x="484" y="102" text-anchor="middle" font-size="16" fill="#444">Messages shown beside inputs</text>

  <line x1="652" y1="68" x2="700" y2="68" stroke="#c0392b" stroke-width="3" marker-end="url(#arR)"/>

  <rect x="706" y="16" width="394" height="104" rx="12" fill="#fff" stroke="#c0392b" stroke-width="2.5"/>
  <text x="903" y="52" text-anchor="middle" font-size="19" font-weight="800" fill="#a52a1d">User fixes input &amp; submits</text>
  <text x="903" y="82" text-anchor="middle" font-size="16" fill="#444">Previously typed values are kept</text>
  <text x="903" y="104" text-anchor="middle" font-size="16" fill="#444">(bound back via th:field)</text>

  <path d="M217,171 L312,226" stroke="#2f7d4f" stroke-width="3" fill="none" marker-end="url(#arG)"/>
  <text x="248" y="222" text-anchor="middle" font-size="16" font-weight="800" fill="#1f6b40">valid</text>

  <rect x="318" y="172" width="332" height="108" rx="12" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="484" y="206" text-anchor="middle" font-size="19" font-weight="800" fill="#1f6b40">Save + addFlashAttribute()</text>
  <text x="484" y="234" text-anchor="middle" font-size="17" font-weight="700" fill="#2f7d4f">Return 302 Found</text>
  <text x="484" y="260" text-anchor="middle" font-size="16" fill="#444">Location: /admin/labs</text>

  <line x1="652" y1="226" x2="700" y2="226" stroke="#2f7d4f" stroke-width="3" marker-end="url(#arG)"/>

  <rect x="706" y="172" width="394" height="108" rx="12" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="903" y="206" text-anchor="middle" font-size="19" font-weight="800" fill="#1f6b40">Browser sends GET /admin/labs</text>
  <text x="903" y="234" text-anchor="middle" font-size="16" fill="#444">200 OK + one-time flash banner</text>
  <text x="903" y="260" text-anchor="middle" font-size="16" fill="#444">F5 refresh safely repeats GET</text>
</svg>`;

/* Slide 8: Luồng chọn chuỗi bảo mật FilterChainProxy. */
const chainDispatch = () => `<svg viewBox="0 0 1110 108" width="1110" height="108" font-family="Arial">
  <defs><marker id="arC" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#b85a2b"/></marker></defs>
  <rect x="6" y="12" width="230" height="84" rx="12" fill="#f5f5f5" stroke="#404040" stroke-width="2.5"/>
  <text x="121" y="48" text-anchor="middle" font-size="20" font-weight="800" fill="#262626">FilterChainProxy</text>
  <text x="121" y="76" text-anchor="middle" font-size="16" fill="#555">checks chains in @Order</text>

  <line x1="238" y1="54" x2="294" y2="54" stroke="#b85a2b" stroke-width="3" marker-end="url(#arC)"/>
  <text x="266" y="40" text-anchor="middle" font-size="16" font-weight="700" fill="#b85a2b">1st</text>

  <rect x="300" y="12" width="360" height="84" rx="12" fill="#fff7ef" stroke="#e08a1e" stroke-width="2.5"/>
  <text x="480" y="48" text-anchor="middle" font-size="20" font-weight="800" fill="#b85a2b">@Order(1) Admin Chain</text>
  <text x="480" y="76" text-anchor="middle" font-size="16" fill="#444">matches /admin/**, /login, /logout</text>

  <line x1="662" y1="54" x2="722" y2="54" stroke="#b85a2b" stroke-width="3" marker-end="url(#arC)"/>
  <text x="692" y="40" text-anchor="middle" font-size="16" font-weight="700" fill="#b85a2b">else</text>

  <rect x="728" y="12" width="376" height="84" rx="12" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <text x="916" y="48" text-anchor="middle" font-size="20" font-weight="800" fill="#245077">@Order(2) /api/** Chain</text>
  <text x="916" y="76" text-anchor="middle" font-size="16" fill="#444">stateless JWT — completely untouched</text>
</svg>`;

/* Slide 10: Thanh tỉ lệ 10 điểm rubric. */
const rubricBar = () => `<svg viewBox="0 0 1110 76" width="1110" height="76" font-family="Arial">
  <rect x="15" y="10" width="216" height="44" rx="6" fill="#336791"/>
  <text x="123" y="39" text-anchor="middle" font-size="17" font-weight="800" fill="#fff">List &amp; Detail · 2</text>
  <rect x="235" y="10" width="320" height="44" rx="6" fill="#e08a1e"/>
  <text x="395" y="39" text-anchor="middle" font-size="17" font-weight="800" fill="#fff">Form, Validation &amp; PRG · 3</text>
  <rect x="559" y="10" width="104" height="44" rx="6" fill="#b85a2b"/>
  <text x="611" y="39" text-anchor="middle" font-size="16" font-weight="800" fill="#fff">Layout · 1</text>
  <rect x="667" y="10" width="212" height="44" rx="6" fill="#2f7d4f"/>
  <text x="773" y="39" text-anchor="middle" font-size="17" font-weight="800" fill="#fff">2 Chains &amp; CSRF · 2</text>
  <rect x="883" y="10" width="212" height="44" rx="6" fill="#6c4a8a"/>
  <text x="989" y="39" text-anchor="middle" font-size="17" font-weight="800" fill="#fff">4 MockMvc Tests · 2</text>
  <text x="555" y="72" text-anchor="middle" font-size="16" fill="#666">Total = 10 points (Form + Validation + PRG is the largest single slice)</text>
</svg>`;

/* Slide 13: So sánh Không PRG vs Có PRG + Flash (Q3). */
const prgVsNoPrg = () => `<svg viewBox="0 0 1110 236" width="1110" height="236" font-family="Arial">
  <rect x="10" y="4" width="535" height="228" rx="14" fill="#fdf0ee" stroke="#c0392b" stroke-width="2.5"/>
  <text x="277" y="36" text-anchor="middle" font-size="20" font-weight="800" fill="#a52a1d">✗ Without PRG (POST → 200 HTML)</text>
  <rect x="30" y="50" width="495" height="42" rx="8" fill="#fff" stroke="#e3a59c" stroke-width="1.5"/>
  <text x="277" y="77" text-anchor="middle" font-size="17" fill="#333">1. POST /admin/labs  →  inserts Lab #1</text>
  <rect x="30" y="104" width="495" height="42" rx="8" fill="#fff" stroke="#e3a59c" stroke-width="1.5"/>
  <text x="277" y="131" text-anchor="middle" font-size="17" fill="#333">2. Server returns 200 HTML directly</text>
  <rect x="30" y="158" width="495" height="54" rx="8" fill="#fde2e0" stroke="#c0392b" stroke-width="2"/>
  <text x="277" y="191" text-anchor="middle" font-size="17" font-weight="800" fill="#a52a1d">3. User hits F5 → resends POST → duplicate!</text>

  <rect x="565" y="4" width="535" height="228" rx="14" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="832" y="36" text-anchor="middle" font-size="20" font-weight="800" fill="#1f6b40">✓ With PRG + Flash (POST → 302 → GET)</text>
  <rect x="585" y="50" width="495" height="42" rx="8" fill="#fff" stroke="#9fd0b2" stroke-width="1.5"/>
  <text x="832" y="77" text-anchor="middle" font-size="17" fill="#333">1. POST /admin/labs  →  saves Lab #1 + flash</text>
  <rect x="585" y="104" width="495" height="42" rx="8" fill="#fff" stroke="#9fd0b2" stroke-width="1.5"/>
  <text x="832" y="131" text-anchor="middle" font-size="17" fill="#333">2. 302 Redirect  →  browser sends GET /admin/labs</text>
  <rect x="585" y="158" width="495" height="54" rx="8" fill="#e1f3e8" stroke="#2f7d4f" stroke-width="2"/>
  <text x="832" y="191" text-anchor="middle" font-size="17" font-weight="800" fill="#1f6b40">3. Flash shown once &amp; cleared; F5 repeats GET</text>
</svg>`;

/* Slide 16: Góc hacker — CSRF trên cookie session vs Bearer JWT header (Q6). */
const csrfVsJwt = () => `<svg viewBox="0 0 1110 258" width="1110" height="258" font-family="Arial">
  <defs>
    <marker id="arCR" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#c0392b"/></marker>
    <marker id="arCG" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#2f7d4f"/></marker>
  </defs>
  <rect x="10" y="6" width="535" height="246" rx="14" fill="#fdf0ee" stroke="#c0392b" stroke-width="2.5"/>
  <text x="277" y="38" text-anchor="middle" font-size="20" font-weight="800" fill="#a52a1d">Session Cookie (Pages) — Needs CSRF</text>
  <rect x="26" y="56" width="150" height="72" rx="10" fill="#fff" stroke="#c0392b" stroke-width="2"/>
  <text x="101" y="86" text-anchor="middle" font-size="17" font-weight="800" fill="#a52a1d">evil.example</text>
  <text x="101" y="112" text-anchor="middle" font-size="16" fill="#555">hidden form</text>
  <line x1="178" y1="92" x2="342" y2="92" stroke="#c0392b" stroke-width="3" marker-end="url(#arCR)"/>
  <text x="260" y="79" text-anchor="middle" font-size="16" font-weight="700" fill="#333">POST /admin/labs</text>
  <text x="260" y="116" text-anchor="middle" font-size="16" font-weight="800" fill="#c0392b">+ cookie (auto!)</text>
  <rect x="348" y="56" width="180" height="72" rx="10" fill="#fff" stroke="#404040" stroke-width="2"/>
  <text x="438" y="86" text-anchor="middle" font-size="17" font-weight="800" fill="#262626">Spring App</text>
  <text x="438" y="112" text-anchor="middle" font-size="16" fill="#555">trusts cookie!</text>
  <rect x="26" y="148" width="502" height="88" rx="10" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2"/>
  <text x="277" y="180" text-anchor="middle" font-size="18" font-weight="800" fill="#1f6b40">✓ Defense: secret CSRF token per form</text>
  <text x="277" y="212" text-anchor="middle" font-size="16" fill="#333">evil.example cannot read the token → 403 Forbidden</text>

  <rect x="565" y="6" width="535" height="246" rx="14" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="832" y="38" text-anchor="middle" font-size="20" font-weight="800" fill="#1f6b40">Bearer JWT Header (API) — CSRF Safe</text>
  <rect x="581" y="56" width="150" height="72" rx="10" fill="#fff" stroke="#336791" stroke-width="2"/>
  <text x="656" y="86" text-anchor="middle" font-size="17" font-weight="800" fill="#245077">evil.example</text>
  <text x="656" y="112" text-anchor="middle" font-size="16" fill="#555">forged call</text>
  <line x1="733" y1="92" x2="897" y2="92" stroke="#2f7d4f" stroke-width="3" marker-end="url(#arCG)"/>
  <text x="815" y="79" text-anchor="middle" font-size="16" font-weight="700" fill="#333">POST /api/labs</text>
  <text x="815" y="116" text-anchor="middle" font-size="16" font-weight="800" fill="#1f6b40">no Auth header</text>
  <rect x="903" y="56" width="180" height="72" rx="10" fill="#fff" stroke="#336791" stroke-width="2"/>
  <text x="993" y="86" text-anchor="middle" font-size="17" font-weight="800" fill="#245077">Spring API</text>
  <text x="993" y="112" text-anchor="middle" font-size="16" fill="#555">rejects → 401</text>
  <rect x="581" y="148" width="502" height="88" rx="10" fill="#eef4fa" stroke="#336791" stroke-width="2"/>
  <text x="832" y="180" text-anchor="middle" font-size="18" font-weight="800" fill="#245077">Why: browsers never auto-send Bearer</text>
  <text x="832" y="212" text-anchor="middle" font-size="16" fill="#333">JS must attach Authorization — other sites lack it</text>
</svg>`;

const qBar = (n, text) =>
  `<div style="background:#eef4fa;border-left:6px solid #336791;border-radius:0 8px 8px 0;padding:8px 14px;font-size:21px;color:#245077"><b>🎤 Interview Q${n}:</b> ${text}</div>`;

export const slides = lamDeck({ chuong: 'Chapter 19 — Server-rendered pages', bai: '19.6' }, [
  {
    cover: true,
    t: 'Chapter 19 lab +<br>interview questions',
    sub: 'Build a staff back office next to a JWT API —<br>and nail the 7 server-rendered MVC questions.',
  },

  {
    t: 'What you will build and prove',
    body: `
<p style="margin:0;font-size:22px">Combine everything from Chapter 19 into a real staff back office for <b>LabFlow</b> (or the sample “club gear” app):</p>
${icards([
  [icPages, '1. Server-rendered pages', `List (${c('GET /admin/labs')}), detail (${c('GET /admin/labs/{id}')}), and a shared ${c('fragments/layout.html')}.`],
  [icForm, '2. Forms, validation & PRG', `Reuse the API create record, show inline errors, keep values, redirect with a flash message.`],
  [icShield, '3. Dual security chains', `${c('@Order(1)')} form login (${c('MANAGER')}) + CSRF for pages while ${c('/api/**')} stays stateless JWT.`],
  [icMic, '4. Tests & 7 interview Q&As', `Verify 4 HTTP cases with ${c('@WebMvcTest')} / ${c('MockMvc')} and prepare crisp answers for interviews.`],
], 2, { fs: 19 })}
${box('Golden rule of this lab', `Your existing JWT API under ${c('/api/**')} must <b>keep working untouched</b> after you add the staff HTML pages.`, 'xanh')}`,
  },

  {
    t: 'Everyday example first: front counter vs back office',
    body: `
${frontVsBackOffice()}
${two(
  box('Why add HTML pages at all?', `Staff need a quick table and form to manage labs — server-rendered <b>Thymeleaf</b> takes minutes with no separate frontend repo.`, 'lam'),
  box('Why keep the API untouched?', `Mobile apps, SPAs, and external clients still depend on stateless <b>JWT JSON</b> endpoints. Both entrances share one service.`, 'xanh'),
)}`,
  },

  {
    t: 'Lab architecture: one app, two worlds',
    body: `
${labArch()}
${box('Design takeaway', `Two ${c('SecurityFilterChain')} beans separate browser sessions from stateless tokens, while ${c('@Controller')} and ${c('@RestController')} both call the <b>exact same</b> ${c('LabService')} and create record.`, 'lam')}`,
  },

  {
    t: 'The 6 lab tasks at a glance',
    body: `
<p style="margin:0;font-size:21px">Six hands-on deliverables turn your Chapter 19 concepts into a working staff back office:</p>
${steps([
  `${c('GET /admin/labs')}: labs table with ${c('th:each')}; status with ${c('th:if')} / ${c('th:unless')}.`,
  `${c('POST /admin/labs')}: reuse API create record; inline errors; PRG + flash.`,
  `${c('GET /admin/labs/{id}')}: detail page; ${c('<script>')} in a name renders as text.`,
  `${c('fragments/layout.html')} with ${c('header(title)')}, shared by all three pages.`,
  `Admin chain ${c('@Order(1)')} + form login (${c('MANAGER')}); ${c('/api/**')} chain unchanged.`,
  `${c('@WebMvcTest')} / ${c('MockMvc')}: assert ${c('302')} login, ${c('200')} error, ${c('302')} ok, ${c('403')} no-CSRF.`,
])}
${two(
  box('Domain flexibility', `Build on the course’s <b>LabFlow API</b> or the sample <b>“club gear”</b> app — every task and rubric item applies identically.`, 'lam'),
  box('Suggested build order', `1) Layout + list/detail pages → 2) Validated form + PRG → 3) ${c('@Order(1)')} admin security chain → 4) All 4 ${c('MockMvc')} tests.`, 'xanh'),
)}`,
  },

  {
    t: 'Tasks 1, 3 & 4: list, detail & shared layout',
    body: `
${layoutMap()}
${two(
  box('Tasks 1 & 4 — List + Layout', `Render rows with ${c('th:each')} and status badges with ${c('th:if')} / ${c('th:unless')}. Put the navbar and title in ${c('fragments/layout.html')} (${c('header(title)')}) for all three pages.`, 'lam'),
  box('Task 3 — Detail & XSS proof', `Create a lab whose name contains an HTML ${c('<script>')} tag and open ${c('/admin/labs/{id}')}. With ${c('th:text')}, the tag renders literally as harmless text.`, 'xanh'),
)}`,
  },

  {
    t: 'Task 2: form validation, PRG & flash message',
    body: `
${prgTask()}
${box('Why reuse the API create record?', `Binding the HTML form to the <b>same validated record</b> as ${c('/api/**')} keeps Bean Validation annotations (${c('@NotBlank')}, lengths, constraints) in one single source of truth — zero drift between pages and API.`, 'xanh')}`,
  },

  {
    t: 'Task 5: coexisting security chains (@Order)',
    body: `
${chainDispatch()}
${bang(['Criterion', 'Admin chain (@Order(1))', 'API chain (/api/**)'], [
  ['URL matcher', `${c('/admin/**')}, ${c('/login')}, ${c('/logout')}`, `${c('/api/**')} (unchanged)`],
  ['Authentication', `Form login (${c('/login')} page)`, 'Bearer JWT token'],
  ['Session policy', 'Stateful HTTP session (cookie)', `${c('STATELESS')} (no session)`],
  ['CSRF protection', '<span class="xanh">Enabled</span> (default for forms)', 'Disabled (stateless bearer)'],
  ['Access rule', `${c('MANAGER')} role required`, 'Existing API rules untouched'],
], { co: 19, crit: true })}
${box('Smoke test both sides', `After wiring ${c('@Order(1)')}, verify ${c('GET /admin/labs')} redirects to ${c('/login')} <b>and</b> ${c('GET /api/...')} still returns ${c('401')} / JSON without redirecting.`, 'lam')}`,
  },

  {
    t: 'Task 6: testing all 4 cases with MockMvc',
    body: `
${java(`// Hint from the lab brief — invalid form case (200 OK + validation message in HTML)
mockMvc.perform(post("/admin/labs")
    .with(csrf())
    .with(user("m").roles("MANAGER"))
    .param("name", ""))
  .andExpect(status().isOk())
  .andExpect(content().string(containsString("must not be blank")));`, { sm: true, hl: [3, 6, 7] })}
${bang(['Test case', 'Request setup', 'Expected assertion'], [
  ['1. Anonymous user', `No ${c('.with(user(...))')}`, `${c('302')} redirect to ${c('/login')}`],
  ['2. Invalid form', `${c('MANAGER')} + ${c('.with(csrf())')} + blank ${c('name')}`, `${c('200')} + error (${c('"must not be blank"')})`],
  ['3. Valid form', `${c('MANAGER')} + ${c('.with(csrf())')} + valid fields`, `${c('302')} redirect (PRG)`],
  ['4. Missing CSRF', `${c('MANAGER')} + valid fields, <b>drop</b> ${c('.with(csrf())')}`, `${c('403')} Forbidden`],
], { co: 18, crit: true })}
${box('One test class, four guarantees', `Run with ${c('@WebMvcTest')} (fast slice) or ${c('MockMvc')} inside ${c('@SpringBootTest')} — all four status codes prove auth, validation, PRG, and CSRF.`, 'xanh')}`,
  },

  {
    t: 'Rubric (10 points) & submission checklist',
    body: `
${rubricBar()}
${bang(['Criterion', 'What the grader checks', 'Points'], [
  ['List + detail', 'Both pages render real data and escape HTML safely', '<b style="color:#336791">2</b>'],
  ['Form + PRG', 'Validation errors beside inputs, typed values kept, PRG + flash', '<b style="color:#b85a2b">3</b>'],
  ['Layout fragment', `${c('fragments/layout.html')} with ${c('header(title)')} used on all 3 pages`, '<b style="color:#b85a2b">1</b>'],
  ['Security chains', `Two chains, CSRF active on pages, ${c('/api/**')} still stateless`, '<b style="color:#1f6b40">2</b>'],
  ['Page tests', `${c('@WebMvcTest')} / ${c('MockMvc')} covers all 4 cases (${c('302')}, ${c('200')}, ${c('302')}, ${c('403')})`, '<b style="color:#6c4a8a">2</b>'],
], { co: 19, crit: true })}
${box('Check before finishing', `Run the full test suite and manually test creating a lab named ${c('<script>alert(1)</script>')} — seeing plain text confirms your XSS protection.`, 'xanh')}`,
  },

  {
    t: 'Interview Q1: @Controller & HTML rendering',
    body: `
${qBar(1, `What does a ${c('@Controller')} method return, and who turns it into HTML?`)}
${flow([
  { t: '@Controller', s: 'fills Model, returns name', mau: '#e08a1e' },
  { t: 'DispatcherServlet', s: 'coordinates MVC flow', mau: '#b85a2b' },
  { t: 'ViewResolver', s: 'maps name → template', mau: '#336791' },
  { t: 'Thymeleaf Engine', s: 'merges Model → HTML', mau: '#2f7d4f' },
], { h: 145, fs: 21 })}
${two(
  box('The crisp answer', `A ${c('@Controller')} method populates a ${c('Model')} and returns a <b>logical view name</b> (a ${c('String')} like ${c('"labs/list"')}, or ${c('"redirect:/admin/labs"')}). ${c('DispatcherServlet')} asks ${c('ThymeleafViewResolver')} to locate the template and the <b>Thymeleaf template engine</b> renders the final HTML.`, 'xanh'),
  box('Compare with @RestController', `${c('@RestController')} adds ${c('@ResponseBody')}: Spring skips the ${c('ViewResolver')} and writes the return object straight to the HTTP body via ${c('HttpMessageConverter')} (usually JSON).`, 'lam'),
)}`,
  },

  {
    t: 'Interview Q2: th:text vs th:utext (XSS defense)',
    body: `
${qBar(2, `${c('th:text')} vs ${c('th:utext')} — when is ${c('th:utext')} acceptable?`)}
${vsd(
  xml(`<!-- Template -->
<p th:utext="\${lab.name}"></p>
<!-- Browser receives raw script! -->
<p><script>alert(1)</script></p>`, { sm: true, hl: [2, 4] }) +
  `<p style="font-size:18px;margin:8px 0 0">Browser executes the injected script inside the manager’s authenticated session → <span class="do">Stored XSS</span>.</p>`,
  xml(`<!-- Template -->
<p th:text="\${lab.name}"></p>
<!-- Browser receives escaped text -->
<p>&lt;script&gt;alert(1)&lt;/script&gt;</p>`, { sm: true, hl: [2, 4] }) +
  `<p style="font-size:18px;margin:8px 0 0">Thymeleaf encodes ${c('<')}, ${c('>')}, ${c('&')}, ${c('"')} into entities → browser prints literal text safely. <span class="xanh">Default choice.</span></p>`,
  '✗ th:utext (unescaped — XSS risk)',
  '✓ th:text (HTML-escaped — safe default)',
)}
${two(
  box('When is th:utext acceptable?', `<b>Only</b> for HTML that is completely server-authored (trusted static/i18n markup) or scrubbed by a strict <b>server-side HTML sanitizer</b> allowlist — <b>never</b> on raw user input.`, 'lam'),
  box('LabFlow Task 3 tie-in', `Naming a lab ${c('<script>alert(1)</script>')} and viewing ${c('/admin/labs/{id}')} proves your template uses ${c('th:text')} and escapes user data safely.`, 'xanh'),
)}`,
  },

  {
    t: 'Interview Q3: Post/Redirect/Get & flash attributes',
    body: `
${qBar(3, 'Explain Post/Redirect/Get and flash attributes.')}
${prgVsNoPrg()}
${two(
  box('Why regular Model fails across 302', `A regular ${c('Model')} lives for one request only — it is discarded as soon as the ${c('302')} response leaves the server.`, 'do2'),
  box('How flash attributes survive the hop', `${c('RedirectAttributes.addFlashAttribute(...)')} stores data in the HTTP session for the next ${c('GET')}, then deletes it automatically.`, 'xanh'),
)}`,
  },

  {
    t: 'Interview Q4: BindingResult placement rule',
    body: `
${qBar(4, `Why must ${c('BindingResult')} follow the model attribute directly? What happens otherwise?`)}
${vsd(
  java(`@PostMapping("/admin/labs")
String create(
    @Valid CreateLab form,
    Model model,
    BindingResult br) { // ✗ broken!`, { sm: true, hl: [4, 5] }) +
  `<p style="font-size:18px;margin:8px 0 0">Spring does <b>not</b> pair ${c('br')} with ${c('form')} → throws ${c('MethodArgumentNotValidException')} (HTTP <b>400</b> / error page) before your method runs.</p>`,
  java(`@PostMapping("/admin/labs")
String create(
    @Valid CreateLab form,
    BindingResult br,   // ✓ right after!
    Model model) {`, { sm: true, hl: [3, 4] }) +
  `<p style="font-size:18px;margin:8px 0 0">Spring captures validation failures into ${c('br')} and enters your method, so you return the form view with errors beside inputs.</p>`,
  '✗ Wrong: Model in between',
  '✓ Right: immediately after @Valid',
)}
${box('Why Spring enforces this', `A handler can accept multiple model objects — Spring binds each ${c('BindingResult')} strictly to the <b>immediately preceding</b> ${c('@ModelAttribute')} / ${c('@Valid')} parameter.`, 'lam')}`,
  },

  {
    t: 'Interview Q5: form login & JWT in one app',
    body: `
${qBar(5, 'How do form login and JWT coexist in one Spring Boot app?')}
${layers([
  { t: '@Order(1) Admin', s: '"/admin/**", "/login", "/logout"', mau: '#e08a1e', ben: 'Form login · Session · CSRF · MANAGER' },
  { t: '@Order(2) REST API', s: 'securityMatcher("/api/**")', mau: '#336791', ben: 'Bearer JWT · Stateless · CSRF off' },
  { t: 'Fallback / Public', s: 'CSS, static assets, or default deny', mau: '#2f7d4f', ben: 'Non-admin, non-API requests' },
], { bh: 66, gap: 26, mui: ['if path does not match', 'if path does not match'] })}
${box('The #1 mistake interviewers ask about', `Forgetting ${c('securityMatcher(...)')} on the ${c('@Order(1)')} chain makes it match ${c('/**')} and swallow every request — suddenly API clients receive ${c('302 /login')} HTML instead of ${c('401')} JSON!`, 'do2')}`,
  },

  {
    t: 'Interview Q6: CSRF on pages vs Bearer JWT APIs',
    body: `
${qBar(6, 'Why does a session-based page need CSRF protection while a bearer-token API does not?')}
${csrfVsJwt()}
${box('Bonus point interviewers love', `The rule is about <b>how credentials travel</b>, not “HTML vs JSON”. If you store a JWT in a <b>cookie</b>, browsers auto-send it too — so cookie-based JWT APIs <b>do</b> need CSRF protection!`, 'lam')}`,
  },

  {
    t: 'Interview Q7: Thymeleaf vs React SPA for admin',
    body: `
${qBar(7, 'Thymeleaf or a React SPA for an internal admin tool — and why?')}
${bang(['Criterion', 'Thymeleaf (Server-rendered)', 'React SPA (Client-rendered)'], [
  ['Build & deploy', 'One Spring Boot JAR — zero CORS, zero separate CI', 'Separate Node build, static host, CORS / API contract'],
  ['Security & forms', 'Built-in session, CSRF & Bean Validation out of the box', 'Must wire token lifecycle, refresh, and client validation'],
  ['Best fit', 'Small–medium internal CRUD back office (tables + forms)', 'Rich interactive workspace (drag-drop, offline, live boards)'],
  ['Team speed', 'Backend Java devs ship alone in hours', 'Shines when you already have a dedicated frontend team'],
], { co: 19, crit: true })}
${box('Strong interview answer', `<b>Default to Thymeleaf</b> for a small internal staff tool like LabFlow back office: lower complexity, one codebase, built-in security. Choose a <b>React SPA</b> only when UI interactivity or team structure genuinely justifies a second app.`, 'xanh')}`,
  },

  {
    t: 'Check yourself',
    giua: true,
    body: `
<ol>
  <li>Your ${c('MockMvc')} ${c('POST /admin/labs')} test includes ${c('.with(user("m").roles("MANAGER"))')} yet returns <b>403</b>. What is missing?</li>
  <li>A lab is named ${c('<script>alert(1)</script>')}. Why does ${c('th:text')} keep ${c('/admin/labs/{id}')} safe while ${c('th:utext')} fails?</li>
  <li>You add an ${c('@Order(1)')} admin ${c('SecurityFilterChain')} without ${c('securityMatcher(...)')}. What breaks on ${c('/api/**')}?</li>
</ol>
${box('Answers', `1) ${c('.with(csrf())')} — CSRF is active on the admin chain, so a ${c('POST')} without a token gets ${c('403')}. 2) ${c('th:text')} HTML-escapes tags into plain text; ${c('th:utext')} emits raw HTML and triggers Stored XSS. 3) Without a matcher, the ${c('@Order(1)')} chain catches ${c('/**')} and redirects ${c('/api/**')} clients to ${c('302 /login')}.`, 'xanh')}`,
  },

  {
    t: 'Summary & lab sign-off',
    body: `
<p style="margin:0;font-size:21px">Key takeaways from Chapter 19 — ready for your lab submission and Spring MVC interviews:</p>
${icards([
  [icPages, 'Server-rendered MVC', `${c('@Controller')} returns a view name → ${c('ViewResolver')} + Thymeleaf render HTML; ${c('layout.html')} shares ${c('header(title)')}; ${c('th:text')} stops XSS.`],
  [icForm, 'Safe form lifecycle', `Reuse the API create record; place ${c('BindingResult')} right after ${c('@Valid')}; use PRG (${c('302')}) + flash attributes to prevent F5 duplicates.`],
  [icShield, 'Coexisting security', `${c('@Order(1)')} admin chain (${c('securityMatcher')}, session, CSRF, ${c('MANAGER')}) runs beside untouched stateless JWT ${c('/api/**')}.`],
  [icMic, 'Tests & trade-offs', `4 ${c('MockMvc')} cases (${c('302')}, ${c('200')}, ${c('302')}, ${c('403')}) prove the lab; default to Thymeleaf for internal CRUD, React SPA for rich client state.`],
], 2, { fs: 18 })}
${two(
  box('Rubric target (10 points)', `List + detail (<b>2</b>) · Form + PRG (<b>3</b>) · Layout (<b>1</b>) · Two chains + CSRF (<b>2</b>) · Four ${c('MockMvc')} tests (<b>2</b>).`, 'xanh'),
  box('Final sign-off', `Build on <b>LabFlow</b> (or club gear), get all 4 tests green, and verify a ${c('<script>')} lab name renders as plain text.`, 'lam'),
)}`,
  },
]);
