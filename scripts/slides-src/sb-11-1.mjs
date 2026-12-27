/**
 * sb-11-1 — Spring Boot · Chapter 11 · Lesson 11.1 "JUnit 5 and AssertJ" (slide EN, kiểu FU).
 * Nguồn: ngu-canh/bai-web.html (Spring Boot 4.1.2, JUnit Jupiter 6.0.3, AssertJ 3.27.7, Mockito 5.23.0,
 * Maven Surefire 3.5.6, Temurin 21.0.12.1, Node 22.23.5).
 */
import { lamDeck, java, xml, js, term, bang, two, cot, box, steps, icards, iconSvg, flow, kw, vsd, c } from './_sb-chung.mjs';

export const deck = {
  key: 'sb-11-1',
  code: 'SB 11.1',
  title: 'JUnit 5 and AssertJ',
  sub: 'Plain-Java unit tests, boundaries, lifecycle & readable failure messages',
};

/* SVG 1 — Everyday analogy: tasting the sauce pot alone vs tasting the finished dinner. */
const tasteSauceSvg = () => `<svg viewBox="0 0 1110 290" width="1110" height="290" font-family="Arial">
  <rect x="8" y="6" width="520" height="278" rx="14" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="3"/>
  <text x="268" y="42" text-anchor="middle" font-size="23" font-weight="800" fill="#1f6b40">Taste the sauce pot alone</text>
  <!-- Saucepan + handle + steam + spoon -->
  <path d="M185,78 Q192,66 185,56 M215,76 Q222,64 215,54 M245,78 Q252,66 245,56" fill="none" stroke="#e08a1e" stroke-width="2.5" stroke-linecap="round"/>
  <rect x="145" y="106" width="140" height="68" rx="10" fill="#fff7ef" stroke="#b85a2b" stroke-width="3.5"/>
  <rect x="150" y="128" width="130" height="41" rx="6" fill="#e08a1e" opacity=".55"/>
  <line x1="285" y1="120" x2="352" y2="108" stroke="#404040" stroke-width="7" stroke-linecap="round"/>
  <line x1="175" y1="86" x2="215" y2="122" stroke="#336791" stroke-width="4" stroke-linecap="round"/>
  <ellipse cx="220" cy="126" rx="14" ry="8" fill="#336791"/>
  <!-- Green check badge -->
  <circle cx="430" cy="136" r="28" fill="#2f7d4f"/>
  <path d="M417,136 L426,146 L444,126" fill="none" stroke="#fff" stroke-width="4.5" stroke-linecap="round" stroke-linejoin="round"/>
  <text x="268" y="216" text-anchor="middle" font-size="20" font-weight="700" fill="#262626">Too salty? You know in 1 second</text>
  <text x="268" y="250" text-anchor="middle" font-size="18" font-weight="700" fill="#1f6b40">= Unit test: one small piece, exact blame</text>

  <circle cx="555" cy="145" r="22" fill="#fff7ef" stroke="#e08a1e" stroke-width="2.5"/>
  <text x="555" y="152" text-anchor="middle" font-size="18" font-weight="800" fill="#b85a2b">vs</text>

  <rect x="582" y="6" width="520" height="278" rx="14" fill="#eef4fa" stroke="#336791" stroke-width="3"/>
  <text x="842" y="42" text-anchor="middle" font-size="23" font-weight="800" fill="#245077">Taste the finished dinner</text>
  <!-- Dinner plate + rice + sauce + oven -->
  <ellipse cx="755" cy="142" rx="84" ry="44" fill="#fff" stroke="#336791" stroke-width="3.5"/>
  <ellipse cx="755" cy="142" rx="64" ry="30" fill="#eef4fa" stroke="#c9dbec" stroke-width="2"/>
  <circle cx="728" cy="140" r="18" fill="#e08a1e" opacity=".65"/>
  <circle cx="766" cy="134" r="16" fill="#2f7d4f" opacity=".55"/>
  <circle cx="784" cy="152" r="14" fill="#b85a2b" opacity=".55"/>
  <rect x="868" y="106" width="76" height="68" rx="8" fill="#fff" stroke="#404040" stroke-width="3"/>
  <rect x="880" y="128" width="52" height="34" rx="4" fill="#fbe9dc" stroke="#b85a2b" stroke-width="2"/>
  <circle cx="888" cy="117" r="4" fill="#e08a1e"/><circle cx="906" cy="117" r="4" fill="#e08a1e"/><circle cx="924" cy="117" r="4" fill="#e08a1e"/>
  <!-- Orange ? badge -->
  <circle cx="1012" cy="136" r="28" fill="#e08a1e"/>
  <text x="1012" y="147" text-anchor="middle" font-size="30" font-weight="800" fill="#fff">?</text>
  <text x="842" y="216" text-anchor="middle" font-size="20" font-weight="700" fill="#262626">Tastes wrong? Sauce, rice, or oven?</text>
  <text x="842" y="250" text-anchor="middle" font-size="18" font-weight="700" fill="#245077">= Integration test: pieces wired together</text>
</svg>`;

/* SVG 2 — The Test Pyramid. */
const testPyramidSvg = () => `<svg viewBox="0 0 1110 340" width="1110" height="340" font-family="Arial">
  <defs>
    <marker id="pyUp" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto">
      <path d="M0,0 L10,5 L0,10 z" fill="#b85a2b"/>
    </marker>
  </defs>
  <!-- Left axis: slower / faster -->
  <line x1="168" y1="305" x2="168" y2="38" stroke="#b85a2b" stroke-width="3.5" marker-end="url(#pyUp)"/>
  <text x="150" y="52" text-anchor="end" font-size="18" font-weight="800" fill="#c0392b">Slower</text>
  <text x="150" y="76" text-anchor="end" font-size="16" fill="#666">Full wiring</text>
  <text x="150" y="286" text-anchor="end" font-size="18" font-weight="800" fill="#1f6b40">Faster (ms)</text>
  <text x="150" y="310" text-anchor="end" font-size="16" fill="#666">Isolated</text>

  <!-- Pyramid tiers (center x=435) -->
  <polygon points="435,24 366,112 504,112" fill="#fff7ef" stroke="#e08a1e" stroke-width="3"/>
  <text x="435" y="97" text-anchor="middle" font-size="19" font-weight="800" fill="#b85a2b">E2E</text>

  <polygon points="359,122 511,122 586,214 284,214" fill="#eef4fa" stroke="#336791" stroke-width="3"/>
  <text x="435" y="164" text-anchor="middle" font-size="20" font-weight="800" fill="#245077">Integration / Slice</text>
  <text x="435" y="192" text-anchor="middle" font-size="16" fill="#555">WebMvc · JPA · Security</text>

  <polygon points="277,224 593,224 670,322 200,322" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="3"/>
  <text x="435" y="266" text-anchor="middle" font-size="22" font-weight="800" fill="#1f6b40">Unit tests</text>
  <text x="435" y="296" text-anchor="middle" font-size="17" fill="#555">Plain Java · no Spring · no DB</text>

  <!-- Dashed connectors + right labels -->
  <line x1="485" y1="78" x2="700" y2="78" stroke="#e08a1e" stroke-width="2" stroke-dasharray="6 5"/>
  <text x="712" y="72" font-size="19" font-weight="800" fill="#b85a2b">Few — end-to-end / manual</text>
  <text x="712" y="96" font-size="16" fill="#555">Whole app, real HTTP, slowest</text>

  <line x1="562" y1="170" x2="700" y2="170" stroke="#336791" stroke-width="2" stroke-dasharray="6 5"/>
  <text x="712" y="164" font-size="19" font-weight="800" fill="#245077">Some — Spring &amp; Testcontainers</text>
  <text x="712" y="188" font-size="16" fill="#555">Lessons 11.3–11.5 · checks wiring</text>

  <line x1="646" y1="274" x2="700" y2="274" stroke="#2f7d4f" stroke-width="2" stroke-dasharray="6 5"/>
  <text x="712" y="268" font-size="19" font-weight="800" fill="#1f6b40">Many — JUnit + AssertJ + Mockito</text>
  <text x="712" y="292" font-size="16" fill="#555">Lessons 11.1–11.2 · run on every save</text>
</svg>`;

/* SVG 3 — Boundary value analysis & equivalence partitions. */
const boundariesSvg = () => `<svg viewBox="0 0 1110 278" width="1110" height="278" font-family="Arial">
  <!-- Row 1: Opening hours -->
  <text x="10" y="24" font-size="19" font-weight="800" fill="#262626">Opening hours boundary (07:00 – 22:00)</text>
  <rect x="10" y="38" width="230" height="50" rx="8" fill="#fdf0ee" stroke="#c0392b" stroke-width="2.5"/>
  <text x="125" y="70" text-anchor="middle" font-size="19" font-weight="800" fill="#a52a1d">06:45 ✗</text>

  <rect x="252" y="38" width="606" height="50" rx="8" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="316" y="70" text-anchor="middle" font-size="19" font-weight="800" fill="#1f6b40">07:00 ✓</text>
  <text x="555" y="70" text-anchor="middle" font-size="18" fill="#555">valid partition</text>
  <text x="794" y="70" text-anchor="middle" font-size="19" font-weight="800" fill="#1f6b40">22:00 ✓</text>

  <rect x="870" y="38" width="230" height="50" rx="8" fill="#fdf0ee" stroke="#c0392b" stroke-width="2.5"/>
  <text x="985" y="70" text-anchor="middle" font-size="19" font-weight="800" fill="#a52a1d">22:15 ✗</text>

  <line x1="246" y1="32" x2="246" y2="96" stroke="#e08a1e" stroke-width="3" stroke-dasharray="5 4"/>
  <line x1="864" y1="32" x2="864" y2="96" stroke="#e08a1e" stroke-width="3" stroke-dasharray="5 4"/>
  <text x="125" y="114" text-anchor="middle" font-size="16" fill="#666">before open</text>
  <text x="246" y="114" text-anchor="middle" font-size="16" font-weight="700" fill="#b85a2b">edge 07:00</text>
  <text x="864" y="114" text-anchor="middle" font-size="16" font-weight="700" fill="#b85a2b">edge 22:00</text>
  <text x="985" y="114" text-anchor="middle" font-size="16" fill="#666">after close</text>

  <!-- Row 2: Duration + 15-min grid -->
  <text x="10" y="160" font-size="19" font-weight="800" fill="#262626">Duration boundary (30 min – 4 hours) &amp; 15-min grid</text>
  <rect x="10" y="176" width="206" height="50" rx="8" fill="#fdf0ee" stroke="#c0392b" stroke-width="2.5"/>
  <text x="113" y="208" text-anchor="middle" font-size="19" font-weight="800" fill="#a52a1d">15 min ✗</text>

  <rect x="228" y="176" width="450" height="50" rx="8" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="292" y="208" text-anchor="middle" font-size="19" font-weight="800" fill="#1f6b40">30 min ✓</text>
  <text x="453" y="208" text-anchor="middle" font-size="18" fill="#555">valid length</text>
  <text x="622" y="208" text-anchor="middle" font-size="19" font-weight="800" fill="#1f6b40">4 h ✓</text>

  <rect x="690" y="176" width="200" height="50" rx="8" fill="#fdf0ee" stroke="#c0392b" stroke-width="2.5"/>
  <text x="790" y="208" text-anchor="middle" font-size="19" font-weight="800" fill="#a52a1d">4 h 15 ✗</text>

  <rect x="910" y="176" width="190" height="50" rx="8" fill="#fff7ef" stroke="#e08a1e" stroke-width="2.5"/>
  <text x="1005" y="208" text-anchor="middle" font-size="19" font-weight="800" fill="#b85a2b">08:10 ✗</text>

  <line x1="222" y1="170" x2="222" y2="234" stroke="#e08a1e" stroke-width="3" stroke-dasharray="5 4"/>
  <line x1="684" y1="170" x2="684" y2="234" stroke="#e08a1e" stroke-width="3" stroke-dasharray="5 4"/>
  <text x="113" y="254" text-anchor="middle" font-size="16" fill="#666">too short</text>
  <text x="222" y="254" text-anchor="middle" font-size="16" font-weight="700" fill="#b85a2b">edge 30m</text>
  <text x="684" y="254" text-anchor="middle" font-size="16" font-weight="700" fill="#b85a2b">edge 4h</text>
  <text x="790" y="254" text-anchor="middle" font-size="16" fill="#666">too long</text>
  <text x="1005" y="254" text-anchor="middle" font-size="16" fill="#b85a2b">not ÷ 15 min</text>
</svg>`;

/* SVG 4 — JUnit default PER_METHOD lifecycle. */
const lifecycleSvg = () => `<svg viewBox="0 0 1110 232" width="1110" height="232" font-family="Arial">
  <defs>
    <marker id="lcA" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto">
      <path d="M0,0 L10,5 L0,10 z" fill="#b85a2b"/>
    </marker>
  </defs>
  <!-- @BeforeAll -->
  <rect x="6" y="72" width="144" height="88" rx="10" fill="#fff7ef" stroke="#e08a1e" stroke-width="2.5"/>
  <text x="78" y="110" text-anchor="middle" font-size="18" font-weight="800" fill="#b85a2b">@BeforeAll</text>
  <text x="78" y="138" text-anchor="middle" font-size="16" fill="#666">static · once</text>

  <!-- Branch arrows in -->
  <path d="M150,116 L178,58" fill="none" stroke="#b85a2b" stroke-width="2.5" marker-end="url(#lcA)"/>
  <path d="M150,116 L178,174" fill="none" stroke="#b85a2b" stroke-width="2.5" marker-end="url(#lcA)"/>

  <!-- Instance #1 -->
  <rect x="184" y="8" width="742" height="100" rx="12" fill="#eef4fa" stroke="#336791" stroke-width="2.5" stroke-dasharray="7 4"/>
  <text x="200" y="32" font-size="16" font-weight="800" fill="#245077">Instance #1  new VongDoiTest() @4b3c354a   (dem starts at 0)</text>
  <rect x="200" y="44" width="180" height="50" rx="8" fill="#fff" stroke="#336791" stroke-width="2"/>
  <text x="290" y="75" text-anchor="middle" font-size="17" font-weight="700" fill="#336791">@BeforeEach</text>
  <line x1="382" y1="69" x2="412" y2="69" stroke="#b85a2b" stroke-width="2.5" marker-end="url(#lcA)"/>
  <rect x="418" y="44" width="250" height="50" rx="8" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="543" y="75" text-anchor="middle" font-size="17" font-weight="800" fill="#1f6b40">@Test a() · dem → 1</text>
  <line x1="670" y1="69" x2="700" y2="69" stroke="#b85a2b" stroke-width="2.5" marker-end="url(#lcA)"/>
  <rect x="706" y="44" width="204" height="50" rx="8" fill="#fff" stroke="#336791" stroke-width="2"/>
  <text x="808" y="75" text-anchor="middle" font-size="17" font-weight="700" fill="#336791">@AfterEach (dem=1)</text>

  <!-- Instance #2 -->
  <rect x="184" y="124" width="742" height="100" rx="12" fill="#eef4fa" stroke="#336791" stroke-width="2.5" stroke-dasharray="7 4"/>
  <text x="200" y="148" font-size="16" font-weight="800" fill="#245077">Instance #2  new VongDoiTest() @7b64240d   (dem resets to 0)</text>
  <rect x="200" y="160" width="180" height="50" rx="8" fill="#fff" stroke="#336791" stroke-width="2"/>
  <text x="290" y="191" text-anchor="middle" font-size="17" font-weight="700" fill="#336791">@BeforeEach</text>
  <line x1="382" y1="185" x2="412" y2="185" stroke="#b85a2b" stroke-width="2.5" marker-end="url(#lcA)"/>
  <rect x="418" y="160" width="250" height="50" rx="8" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="543" y="191" text-anchor="middle" font-size="17" font-weight="800" fill="#1f6b40">@Test b() · dem → 1</text>
  <line x1="670" y1="185" x2="700" y2="185" stroke="#b85a2b" stroke-width="2.5" marker-end="url(#lcA)"/>
  <rect x="706" y="160" width="204" height="50" rx="8" fill="#fff" stroke="#336791" stroke-width="2"/>
  <text x="808" y="191" text-anchor="middle" font-size="17" font-weight="700" fill="#336791">@AfterEach (dem=1)</text>

  <!-- Branch arrows out -->
  <path d="M926,58 L954,112" fill="none" stroke="#b85a2b" stroke-width="2.5" marker-end="url(#lcA)"/>
  <path d="M926,174 L954,120" fill="none" stroke="#b85a2b" stroke-width="2.5" marker-end="url(#lcA)"/>

  <!-- @AfterAll -->
  <rect x="960" y="72" width="144" height="88" rx="10" fill="#fff7ef" stroke="#e08a1e" stroke-width="2.5"/>
  <text x="1032" y="110" text-anchor="middle" font-size="18" font-weight="800" fill="#b85a2b">@AfterAll</text>
  <text x="1032" y="138" text-anchor="middle" font-size="16" fill="#666">static · once</text>
</svg>`;

/* SVG 5 — Apple "goto fail" (CVE-2014-1266) control-flow bypass. */
const gotoFailSvg = () => `<svg viewBox="0 0 1110 248" width="1110" height="248" font-family="Arial">
  <defs>
    <marker id="gfR" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto">
      <path d="M0,0 L10,5 L0,10 z" fill="#c0392b"/>
    </marker>
    <marker id="gfB" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto">
      <path d="M0,0 L10,5 L0,10 z" fill="#336791"/>
    </marker>
  </defs>
  <!-- Left: C code panel -->
  <rect x="8" y="8" width="460" height="232" rx="12" fill="#1e1e1e" stroke="#404040" stroke-width="2"/>
  <text x="26" y="36" font-size="16" font-weight="700" fill="#f2cc60">TLS server signature check (iOS 7.0.5)</text>
  <g font-family="Menlo,Consolas,monospace" font-size="16">
    <text x="26" y="68" fill="#d4d4d4">if ((err = checkHash(...)) != 0)</text>
    <text x="52" y="94" fill="#9cdcfe">goto fail;</text>
    <rect x="18" y="103" width="440" height="28" rx="4" fill="#c0392b" fill-opacity=".35" stroke="#ff7b72" stroke-width="1.5"/>
    <text x="52" y="122" fill="#ff7b72" font-weight="700">goto fail;  // DUPLICATED!</text>
    <text x="26" y="156" fill="#7d8b99">err = verifySignature(...);</text>
    <line x1="24" y1="150" x2="292" y2="150" stroke="#ff7b72" stroke-width="2"/>
    <text x="26" y="186" fill="#dcdcaa">fail:</text>
    <text x="52" y="214" fill="#7ee787">return err; // err is still 0!</text>
  </g>

  <!-- Right: Control flow -->
  <rect x="502" y="12" width="256" height="58" rx="10" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <text x="630" y="37" text-anchor="middle" font-size="17" font-weight="800" fill="#245077">1. Hash check passes</text>
  <text x="630" y="59" text-anchor="middle" font-size="16" fill="#555">err = 0 (no error)</text>
  <line x1="630" y1="70" x2="630" y2="92" stroke="#336791" stroke-width="3" marker-end="url(#gfB)"/>

  <rect x="502" y="96" width="256" height="58" rx="10" fill="#fdf0ee" stroke="#c0392b" stroke-width="3"/>
  <text x="630" y="121" text-anchor="middle" font-size="17" font-weight="800" fill="#a52a1d">2. Extra goto fail;</text>
  <text x="630" y="143" text-anchor="middle" font-size="16" font-weight="700" fill="#c0392b">unconditional jump!</text>

  <rect x="502" y="180" width="256" height="58" rx="10" fill="#f5f5f5" stroke="#999" stroke-width="2" stroke-dasharray="6 5"/>
  <text x="630" y="205" text-anchor="middle" font-size="17" fill="#777">3. Verify TLS signature</text>
  <text x="630" y="227" text-anchor="middle" font-size="16" font-weight="800" fill="#c0392b">SKIPPED</text>

  <!-- Bypass arrow to Result -->
  <line x1="758" y1="125" x2="836" y2="125" stroke="#c0392b" stroke-width="3.5" marker-end="url(#gfR)"/>
  <text x="790" y="106" text-anchor="middle" font-size="16" font-weight="800" fill="#c0392b">jumps</text>

  <rect x="844" y="64" width="258" height="122" rx="12" fill="#fdf0ee" stroke="#c0392b" stroke-width="3"/>
  <text x="973" y="100" text-anchor="middle" font-size="20" font-weight="800" fill="#a52a1d">return err (0)</text>
  <text x="973" y="132" text-anchor="middle" font-size="17" fill="#333">Fake bank certificate</text>
  <text x="973" y="164" text-anchor="middle" font-size="19" font-weight="800" fill="#c0392b">ACCEPTED as valid!</text>
</svg>`;

/* Crisp 24x24 monochrome icons for icards. */
const ICO_BOLT = iconSvg('<path d="M13 2L3 14h9l-1 8 10-12h-9l1-8z"/>', '#2f7d4f');
const ICO_GRID = iconSvg('<rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/>', '#336791');
const ICO_CYCLE = iconSvg('<path d="M21 12a9 9 0 1 1-2.64-6.36"/><path d="M21 3v6h-6"/>', '#e08a1e');
const ICO_CHECK = iconSvg('<circle cx="12" cy="12" r="9"/><path d="M9 12l2 2 4-4"/>', '#b85a2b');
const ICO_CI = iconSvg('<circle cx="12" cy="12" r="9"/><path d="M10 8l6 4-6 4V8z"/>', '#336791', 36);
const ICO_BUG = iconSvg('<path d="M8 2l1.88 1.88M14.12 3.88L16 2M9 7.13v-1a3 3 0 1 1 6 0v1"/><path d="M12 20c-3.3 0-6-2.7-6-6v-3a4 4 0 0 1 4-4h4a4 4 0 0 1 4 4v3c0 3.3-2.7 6-6 6z"/><path d="M6 13H2M22 13h-4"/>', '#c0392b', 36);
const ICO_DOC = iconSvg('<path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><path d="M14 2v6h6M8 13h8M8 17h6"/>', '#2f7d4f', 36);

export const slides = lamDeck({ chuong: 'Chapter 11 — Testing', bai: '11.1' }, [
  /* 1. Cover */
  {
    cover: true,
    t: 'JUnit 5 and AssertJ',
    sub: 'Plain-Java unit tests, boundary values,<br>test lifecycle &amp; readable failure messages.',
  },

  /* 2. Learning goals */
  {
    t: 'What you will get from this lesson',
    giua: true,
    body: `${icards([
      [ICO_BOLT, 'Fast unit tests', `Test plain Java rules (${c('QuyTacDat')}) in milliseconds — no Spring context, no database.`],
      [ICO_GRID, 'Readable specs &amp; boundaries', `Organise cases with ${c('@Nested')}, ${c('@DisplayName')}, ${c('@CsvSource')} &amp; ${c('@MethodSource')}.`],
      [ICO_CYCLE, 'Lifecycle &amp; isolation', `Why JUnit builds a fresh object per ${c('@Test')}, and why ${c('@BeforeAll')} is ${c('static')}.`],
      [ICO_CHECK, 'AssertJ &amp; refusal tests', `Failure messages that show the actual data, ${c('SoftAssertions')}, and Apple’s 2014 bug.`],
    ], 2, { fs: 20 })}
${flow([
  { t: '1. Pure rule', s: 'QuyTacDat · no DB', mau: '#2f7d4f' },
  { t: '2. JUnit specs', s: '@Nested · @CsvSource', mau: '#336791' },
  { t: '3. Lifecycle', s: 'fresh object per test', mau: '#e08a1e' },
  { t: '4. AssertJ', s: 'clear diffs &amp; refusals', mau: '#b85a2b' },
], { h: 100, fs: 21 })}
${box('Real run environment (all outputs in this lesson)', `<b>Spring Boot 4.1.2</b> · <b>JUnit Jupiter 6.0.3</b> · <b>AssertJ 3.27.7</b> · <b>Mockito 5.23.0</b> · Maven Surefire 3.5.6 · Temurin Java 21.0.12.1 · Node 22.23.5`, 'lam')}`,
  },

  /* 3. Everyday analogy first */
  {
    t: 'Everyday example first: taste the sauce alone',
    body: `${tasteSauceSvg()}
<p style="font-size:22px;margin:0">For ten chapters we proved LabFlow by running ${c('curl')} by hand — proof that vanishes the moment someone edits the code. Tasting one pot alone catches a fault in a second and names the exact culprit.</p>
${two(
  box('Unit test', 'Checks <b>one small piece in isolation</b> — fast, no Spring, no DB, fails with a precise reason.', 'xanh'),
  box('Integration test', 'Checks <b>several pieces working together</b> (HTTP, JPA, Security, DB — lessons 11.3–11.5).', 'lam'),
)}`,
  },

  /* 4. The test pyramid */
  {
    t: 'The test pyramid',
    body: `${testPyramidSvg()}
${box('Chapter 11 goal', 'Turn manual checks into automated tests that run in <b>about half a minute</b> on every change. A healthy project has <b>many</b> fast unit tests at the base and <b>fewer</b> slow integration and E2E tests above.', 'lam')}`,
  },

  /* 5. JUnit 5 in 2026 & Spring Boot 4 starters */
  {
    t: '“JUnit 5” in 2026 &amp; Spring Boot 4 starters',
    body: `${bang(
      ['Aspect', 'JUnit 4 (old)', 'JUnit 5.10+ (Boot 3)', 'JUnit 6.0.3 (Boot 4)'],
      [
        ['Annotations', `${c('@Before')}, ${c('@RunWith')}`, `${c('@BeforeEach')}, ${c('@ExtendWith')}`, `Same ${c('org.junit.jupiter.api')}`],
        ['Engine &amp; features', 'Old JUnit 4 runner', 'Platform + Jupiter, nested &amp; params', 'Drops old JUnit 4 runner'],
        ['Java / compatibility', 'Java 8', 'Java 8+ (older capstone apps)', 'Requires <b>Java 17+</b> (same code)'],
      ],
      { crit: true, co: 18 },
    )}
${two(
  xml(`<!-- Boot 4: one starter per test slice -->
<dependency>
  <groupId>org.springframework.boot</groupId>
  <artifactId>
    spring-boot-starter-webmvc-test
  </artifactId>
  <scope>test</scope>
</dependency>`, { sm: true }),
  cot(
    box('LabFlow’s 5 test starters (scope: test)', `<span style="font-size:18px">${c('spring-boot-starter-webmvc-test')} · ${c('data-jpa-test')} · ${c('security-test')} · ${c('spring-boot-testcontainers')} · ${c('testcontainers-postgresql')} (11.4)</span>`, 'lam'),
    box('You never add JUnit by hand', `<span style="font-size:18px">Each pulls in ${c('spring-boot-starter-test')}: JUnit Jupiter, AssertJ, Mockito, Hamcrest, JsonPath &amp; JSONassert.</span>`, 'xanh'),
  ),
)}`,
  },

  /* 6. A rule worth testing: QuyTacDat */
  {
    t: 'A rule worth testing: QuyTacDat',
    body: `${java(`// QuyTacDat: MO=07:00, DONG=22:00, NGAN_NHAT=30 min, DAI_NHAT=4 h
public static Optional<String> loi(LocalDateTime start, LocalDateTime end, LocalDateTime now) {
  if (start == null || end == null) return Optional.of("cần startAt và endAt");
  if (!end.isAfter(start)) return Optional.of("endAt phải sau startAt");
  if (!start.toLocalDate().equals(end.toLocalDate()))
    return Optional.of("lượt đặt phải nằm trong một ngày");
  if (!tron(start) || !tron(end)) return Optional.of("giờ phải tròn 15 phút");
  Duration d = Duration.between(start, end);
  if (d.compareTo(NGAN_NHAT) < 0) return Optional.of("ngắn nhất 30 phút");
  if (d.compareTo(DAI_NHAT) > 0) return Optional.of("dài nhất 4 giờ");
  if (start.toLocalTime().isBefore(MO) || end.toLocalTime().isAfter(DONG))
    return Optional.of("phòng mở 07:00–22:00");
  if (!start.isAfter(now)) return Optional.of("không đặt giờ đã qua");
  return Optional.empty(); }`, { sm: true, hl: [2, 13] })}
${two(
  box('The design trick: pass now in', `Taking ${c('now')} as a parameter instead of calling ${c('LocalDateTime.now()')} is what makes time rules deterministic and testable.`, 'xanh'),
  box('Plain Java = milliseconds', `Returns ${c('Optional<String>')} (empty = valid). ${c('BookingService.dat')} calls it first and turns a reason into <b>HTTP 400</b> before locking (11.2).`, 'lam'),
)}`,
  },

  /* 7. Anatomy of a JUnit test */
  {
    t: 'Test anatomy: @Test, @DisplayName, @Nested',
    body: `${java(`@DisplayName("QuyTacDat — khung giờ một lượt đặt")
class QuyTacDatTest {
  static final LocalDateTime BAY_GIO = LocalDateTime.parse("2030-02-01T06:00");
  static LocalDateTime t(String hhmm) { return LocalDateTime.parse("2030-02-01T" + hhmm); }
  @Test @DisplayName("08:00–10:00 sáng mai là hợp lệ")
  void luotHaiTiengHopLe() {
    assertThat(QuyTacDat.loi(t("08:00"), t("10:00"), BAY_GIO)).isEmpty();
  }
  @Nested @DisplayName("giờ kết thúc") class KetThuc {
    @Test @DisplayName("bằng giờ bắt đầu ⇒ từ chối")
    void bangGioBatDau() {
      assertThat(QuyTacDat.loi(t("08:00"), t("08:00"), BAY_GIO)).contains("endAt phải sau startAt");
    } // + truocGioBatDau(), sangNgayKhac()
  }`, { sm: true, hl: [3, 5, 9] })}
${flow([
  { t: '1. Arrange', s: 'fixed BAY_GIO &amp; inputs', mau: '#336791' },
  { t: '2. Act', s: 'call QuyTacDat.loi(…)', mau: '#e08a1e' },
  { t: '3. Assert', s: 'assertThat(…).contains(…)', mau: '#2f7d4f' },
], { h: 112, fs: 21 })}
<p style="font-size:19px;margin:0">${c('@Test')}: package-private ${c('void')}, passes if nothing thrown · ${c('@DisplayName')} = sentence · ${c('@Nested')} = spec tree.</p>`,
  },

  /* 8. Parameterized tests: @CsvSource */
  {
    t: 'Parameterized tests: @CsvSource',
    body: `${java(`@ParameterizedTest(name = "{0}–{1} ⇒ \\"{2}\\"")
@DisplayName("các biên của quy tắc")
@CsvSource(delimiter = '|', textBlock = """
    07:00 | 07:30 | ''
    06:45 | 08:00 | phòng mở 07:00–22:00
    21:00 | 22:00 | ''
    21:00 | 22:15 | phòng mở 07:00–22:00
    08:00 | 08:15 | ngắn nhất 30 phút
    08:00 | 12:00 | ''
    08:00 | 12:15 | dài nhất 4 giờ
    08:10 | 09:10 | giờ phải tròn 15 phút
    """)
void bien(String tu, String den, String mongDoi) {
  assertThat(QuyTacDat.loi(t(tu), t(den), BAY_GIO).orElse("")).isEqualTo(mongDoi); }`, { sm: true, hl: [1, 3, 4] })}
${two(
  box('One method, 8 independent test runs', `JUnit runs ${c('bien')} once per row and formats each report line with ${c('name = "{0}–{1} ⇒ …"')}.`, 'xanh'),
  box('Empty string in a text block', `Inside ${c('@CsvSource')}, ${c("''")} means an empty string ${c('""')} (representing a valid slot via ${c('.orElse("")')}).`, 'lam'),
)}`,
  },

  /* 9. @MethodSource & running the suite */
  {
    t: '@MethodSource &amp; running with Maven',
    body: `${java(`static Stream<Arguments> daQua() {
  LocalDateTime bayGio = t("09:00");
  return Stream.of(
    Arguments.of("hôm qua", LocalDateTime.parse("2030-01-31T08:00"), bayGio),
    Arguments.of("đang diễn ra", t("08:00"), bayGio),
    Arguments.of("đúng bây giờ", t("09:00"), bayGio)); }
@ParameterizedTest(name = "{0}") @MethodSource("daQua")
@DisplayName("giờ đã qua ⇒ từ chối")
void gioDaQua(String ten, LocalDateTime start, LocalDateTime bayGio) {
  assertThat(QuyTacDat.loi(start, start.plusHours(1), bayGio)).contains("không đặt giờ đã qua"); }`, { sm: true, hl: [1, 7] })}
${term(`$ ./mvnw test -Dtest=QuyTacDatTest,VongDoiTest
Running QuyTacDat — khung giờ một lượt đặt
Running giờ kết thúc
Tests run: 15, Failures: 0, Errors: 0, Skipped: 0, Time elapsed: 0.011 s -- in giờ kết thúc
Tests run: 0, Failures: 0, Errors: 0, Skipped: 0, Time elapsed: 0.289 s -- in QuyTacDat — …`, { sm: true, hl: [4] })}
${box('15 tests in 0.011 s (+ Surefire 3.5.6 quirk)', `Use ${c('@MethodSource')} when inputs are Java objects. Surefire credits all 15 to the nested class when both have ${c('@DisplayName')} — trust the final total or IDE tree.`, 'lam')}`,
  },

  /* 10. Boundary value analysis & equivalence partitioning */
  {
    t: 'Choosing inputs: boundaries &amp; partitions',
    body: `${boundariesSvg()}
${two(
  box('Boundary value analysis', `Bugs live on edges: writing ${c('<')} where ${c('<=')} was meant. Always test <b>both sides</b> of every edge (06:45 vs 07:00, 22:00 vs 22:15, 15m vs 30m, 4h vs 4h15).`, 'xanh'),
  box('Equivalence partitioning', `Group inputs that behave the same (“any time before opening”) and pick one representative — a few table rows cover the whole input space.`, 'lam'),
)}`,
  },

  /* 11. Test class lifecycle: VongDoiTest */
  {
    t: 'Test lifecycle in action: VongDoiTest',
    body: `${two(
      java(`@TestMethodOrder(MethodOrderer.MethodName.class)
class VongDoiTest {
  int dem = 0;
  VongDoiTest() {
    var h = Integer.toHexString(
      System.identityHashCode(this));
    System.out.println("  new VongDoiTest()  @" + h); }
  @BeforeAll  static void truocHet()  { … }
  @BeforeEach void truocMoi(TestInfo i) { … }
  @AfterEach  void sauMoi() { /* prints dem */ }
  @AfterAll   static void sauCung()   { … }
  @Test void a() { dem++; assertThat(dem).isEqualTo(1); }
  @Test void b() { dem++; assertThat(dem).isEqualTo(1); }
}`, { sm: true, hl: [3, 12, 13] }),
      term(`Running labflow.VongDoiTest
@BeforeAll
  new VongDoiTest()  @4b3c354a
  @BeforeEach  a()
    a()
  @AfterEach   dem = 1
  new VongDoiTest()  @7b64240d
  @BeforeEach  b()
    b()
  @AfterEach   dem = 1
@AfterAll
Tests run: 2, Failures: 0 … (0.022 s)
Results:
Tests run: 17, Failures: 0, Errors: 0`, { sm: true, hl: [3, 7] }),
      'r64',
    )}
${box('Two different hash codes: @4b3c354a and @7b64240d', `JUnit creates a <b>new test object for every @Test</b>. Field ${c('dem')} restarts at 0 each time, so tests cannot leak state through instance fields.`, 'xanh')}`,
  },

  /* 12. Lifecycle order & isolation rules */
  {
    t: 'Lifecycle order &amp; isolation rules',
    body: `${lifecycleSvg()}
${bang(
  ['Hook / Option', 'When it runs', 'Static?', 'What to remember'],
  [
    [`${c('@BeforeAll')} / ${c('@AfterAll')}`, 'Once per class', '<b>Yes</b> (default)', 'No instance exists yet when BeforeAll runs'],
    [`${c('@BeforeEach')} / ${c('@AfterEach')}`, 'Around every test', 'No', 'Runs on the fresh instance built for that test'],
    [c('@TestInstance(PER_CLASS)'), '1 shared object', 'Not required', 'Shared fields become your problem — avoid unless needed'],
    [c('@TestMethodOrder'), 'Fixes run order', 'Class level', 'Demo printout only — a test needing order is a <b>bug</b>'],
  ],
  { crit: true, co: 18 },
)}`,
  },

  /* 13. Why AssertJ: read the failure, not the code */
  {
    t: 'Why AssertJ: read the failure, not the code',
    body: `${vsd(
      cot(
        java(`// ma = ["IOT-01", "NET-02", "AI-03"]
@Test void junitAssertTrue() {
  assertTrue(ma.contains("AI-04")); }
@Test void junitAssertEquals() {
  assertEquals(4, ma.size()); }`, { sm: true }),
        term(`AssertionFailedError:
  expected: <true> but was: <false>
AssertionFailedError:
  expected: <4> but was: <3>`, { sm: true, hl: [2, 4] }),
        `<p style="font-size:17px;margin:0">You must open the test code to learn what was checked.</p>`,
      ),
      cot(
        java(`// ma = ["IOT-01", "NET-02", "AI-03"]
@Test void assertjContains() {
  assertThat(ma).contains("AI-04"); }`, { sm: true }),
        term(`java.lang.AssertionError:
Expecting ListN:
  ["IOT-01", "NET-02", "AI-03"]
to contain:
  ["AI-04"]
but could not find the following element(s):
  ["AI-04"]`, { sm: true, hl: [3, 7] }),
        `<p style="font-size:17px;margin:0">Prints the actual data, reads like English, type-safe autocomplete.</p>`,
      ),
      '✗ JUnit assertTrue / assertEquals',
      '✓ AssertJ assertThat',
    )}
${box('@Tag("demo") — intentionally failing class', `Excluded from normal builds via ${c('<excludedGroups>')} in ${c('pom.xml')}. Run manually:<br>${c('./mvnw test -Dgroups=demo -Dnhom.bo=khong -Dtest=ThongBaoLoiTest')}`, 'lam')}`,
  },

  /* 14. Multiple checks at once: SoftAssertions */
  {
    t: 'Multiple checks at once: SoftAssertions',
    body: `${java(`@Test void assertjMem() { // t("06:30") = LocalDateTime.parse("2030-02-01T06:30")
  LocalDateTime bayGio = LocalDateTime.parse("2030-02-01T06:00");
  SoftAssertions.assertSoftly(s -> {
    s.assertThat(QuyTacDat.loi(t("06:30"), t("07:30"), bayGio)).as("06:30–07:30").isEmpty();
    s.assertThat(QuyTacDat.loi(t("08:00"), t("12:30"), bayGio)).as("08:00–12:30").isEmpty();
    s.assertThat(ma).as("số phòng").hasSize(3);
  });
}`, { sm: true, hl: [3, 4, 5] })}
${term(`org.assertj.core.error.AssertJMultipleFailuresError:
Multiple Failures (2 failures)
-- failure 1 --
[06:30–07:30]
Expecting an empty Optional but was containing value: "phòng mở 07:00–22:00"
-- failure 2 --
[08:00–12:30]
Expecting an empty Optional but was containing value: "dài nhất 4 giờ"`, { sm: true, hl: [2, 5, 8] })}
${box('Why SoftAssertions?', `Normal assertions stop at failure #1. ${c('assertSoftly')} runs every check and reports <b>both</b> broken rules together, each labelled with ${c('.as("…")')}.`, 'xanh')}`,
  },

  /* 15. Common unit-testing traps */
  {
    t: 'Three common unit-testing traps',
    giua: true,
    body: `${vsd(
      `<ul style="font-size:20px;gap:12px">
<li><b>Calling ${c('LocalDateTime.now()')} inside the rule</b><br><span class="nho">Test passes today, breaks tomorrow or after 22:00.</span></li>
<li><b>Sharing mutable fields / relying on run order</b><br><span class="nho">${c('PER_CLASS')} or test ${c('b()')} assuming ${c('a()')} ran first ⇒ flaky suite.</span></li>
<li><b>Only testing happy paths &amp; ${c('assertTrue(…)')}</b><br><span class="nho">Missed refusal bugs &amp; cryptic ${c('expected: <true>')} errors.</span></li>
</ul>`,
      `<ul style="font-size:20px;gap:12px">
<li><b>Pass ${c('now')} (or a ${c('Clock')}) as a parameter</b><br><span class="nho">Fixed ${c('BAY_GIO')} makes every run 100% deterministic.</span></li>
<li><b>Keep default fresh instance per ${c('@Test')}</b><br><span class="nho">Every test arranges its own state and passes in any order.</span></li>
<li><b>Test boundaries + refusals with AssertJ</b><br><span class="nho">${c('assertThat(x).contains(…)')} shows real data on failure.</span></li>
</ul>`,
      '✗ Trap',
      '✓ Do this instead',
    )}
${box('Golden rule of unit tests', 'A test is judged on <b>the day it fails</b> — make it fast, deterministic, independent, and self-explaining.', 'lam')}`,
  },

  /* 16. Hacker corner: Apple goto fail (2014) */
  {
    t: '🕵️ Hacker corner — Apple “goto fail” (2014)',
    body: `${gotoFailSvg()}
${two(
  box('CVE-2014-1266 · iOS 7.0.6 (Feb 2014)', 'The code compiled cleanly and <b>every valid certificate worked</b>. Any attacker on the same Wi-Fi could present a fake bank certificate and iPhones accepted it (Adam Langley, 2014).', 'do2'),
  box('What you do', `Write <b>more “must refuse” tests than “must accept” tests</b> for anything guarding money, identity, or data. ${c('QuyTacDatTest')} has <b>4 accepting vs 11 refusing</b> cases on purpose.`, 'xanh'),
)}`,
  },

  /* 17. Compared with Node.js */
  {
    t: 'Compared with Node.js (node:test + assert)',
    body: `${two(
      js(`import { test, describe } from 'node:test';
import assert from 'node:assert/strict';
import { loi } from './quy-tac.mjs';
describe('QuyTacDat — khung giờ…', () => {
  test('08:00–10:00 là hợp lệ', () =>
    assert.equal(loi('08:00', '10:00'), null));
  for (const [tu, den, mong] of rows)
    test(\`\${tu}–\${den} ⇒ \${mong}\`, () =>
      assert.equal(loi(tu, den), mong));
  test('cố ý đỏ: so danh sách', () =>
    assert.deepEqual(['IOT-01',…], […,'AI-04']));
});`, { sm: true }),
      term(`$ node --test --test-reporter=spec
▶ QuyTacDat — khung giờ một lượt đặt
  ✔ 08:00–10:00 là hợp lệ (0.89707ms)
  ✔ 07:00–07:30 ⇒ null (0.189114ms)
  ✔ 06:45–08:00 ⇒ phòng mở 07:00–22:00
  ✖ cố ý đỏ: so danh sách (1.959226ms)
ℹ tests 6 · pass 5 · fail 1 (103.3 ms)
  + actual - expected
    [ 'IOT-01', 'NET-02',
  +   'AI-03'
  -   'AI-04' ]`, { sm: true, title: 'terminal · Node 22.23.5', hl: [6, 10, 11] }),
    )}
${bang(
  ['Concept', 'Java (JUnit + AssertJ)', 'Node.js (node:test + assert)'],
  [
    ['Grouping / rows', `${c('@Nested')} · ${c('@ParameterizedTest')}`, `${c('describe(…)')} · ${c('for (const […] of rows)')}`],
    ['Failure diff', `AssertJ ${c('assertThat')} (stronger than ${c('assertEquals')})`, `${c('assert.deepEqual')} prints clear + / - diff`],
    ['Feedback loop', `IDE test runner &amp; ${c('-Dtest=')}`, 'No compile step — instant save → test'],
  ],
  { crit: true, co: 18 },
)}`,
  },

  /* 18. At work & interview questions */
  {
    t: 'At work &amp; what interviewers ask',
    giua: true,
    body: `${two(
      icards([
        [ICO_CI, 'CI pipeline gate', `Runs ${c('./mvnw test')} on every PR; a red test blocks the merge.`],
        [ICO_BUG, 'Bug-fix workflow', 'Write a failing test first → fix code → green forever (no regressions).'],
        [ICO_DOC, 'Project demo proof', `Readable ${c('@DisplayName')} tree proves your rules actually work.`],
      ], 1, { fs: 18 }),
      bang(
        ['Interview question', 'Sharp answer'],
        [
          ['Unit vs integration?', '1 class isolated, ms, no I/O vs wired parts (DB, HTTP, Spring).'],
          [`${c('@BeforeEach')} vs ${c('@BeforeAll')}?`, 'Every test (fresh object) vs once per class (static unless PER_CLASS).'],
          ['How to pick inputs?', 'Equivalence partitions + both sides of every boundary + refusals.'],
          ['Why AssertJ?', 'Fluent, type-specific checks, actual-data failures, soft assertions.'],
          ['JUnit 4 vs 5 / 6?', `${c('@Before')}→${c('@BeforeEach')}, ${c('@RunWith')}→${c('@ExtendWith')}; Jupiter engine; JUnit 6 needs Java 17+.`],
        ],
        { crit: true, co: 17 },
      ),
      'r46',
    )}
${box('Why teams enforce unit tests on every PR', `Your tests are the <b>only reviewer who reads every line, every time</b> — catching regressions before merge and serving as live proof in capstone / SWP391 demos.`, 'lam')}`,
  },

  /* 19. Practice exercise */
  {
    t: 'Practice: predict outputs &amp; add boundaries',
    giua: true,
    body: `${two(
      cot(
        `<p style="font-size:20px;margin:0"><b>1.</b> Predict ${c('QuyTacDat.loi')} (${c('now = 06:00')} same day):</p>`,
        bang(
          ['Slot', 'Real result'],
          [
            ['21:45–22:00', 'ngắn nhất 30 phút'],
            ['07:00–11:00', '<span class="xanh">valid</span> (empty)'],
            ['06:59–08:00', 'giờ phải tròn 15 phút <i>(checked before open!)</i>'],
            ['21:30–22:15', 'phòng mở 07:00–22:00'],
            ['18:00–22:00', '<span class="xanh">valid</span> (exact 4h, ends at close)'],
            ['07:00–07:15', 'ngắn nhất 30 phút'],
          ],
          { crit: true, co: 19 },
        ),
      ),
      cot(
        box('Task 2 — End-of-day 30-min CSV rows', `<p style="font-size:19px;margin:0">Add “too short” and “just long enough” rows at closing:</p><p style="font-size:17px;margin:6px 0 0">${c('21:45 | 22:00 | ngắn nhất 30 phút')}<br>${c("21:30 | 22:00 | ''")}</p>`, 'xanh'),
        box('Task 3 — VongDoiTest hash codes', `<p style="font-size:19px;margin:0"><b>Why 2 hash codes?</b> JUnit builds a new instance per test so ${c('dem')} restarts at 0.</p><p style="font-size:19px;margin:6px 0 0"><b>With ${c('PER_CLASS')}:</b> one object serves both tests → ${c('b()')} sees ${c('dem = 2')} and <b>fails</b>.</p>`, 'lam'),
      ),
      'r64',
    )}
${box('Done when (20-minute self-check)', `All <b>6 predictions</b> match the table above, your <b>2 new CSV rows</b> pass in ${c('./mvnw test')}, and your sentence clearly mentions <b>“a new instance per test”</b>.`, '')}`,
  },

  /* 20. Check yourself */
  {
    t: 'Check yourself',
    to: true,
    giua: true,
    body: `${steps([
      `Why does ${c('QuyTacDat.loi')} take ${c('now')} as a parameter instead of calling ${c('LocalDateTime.now()')}?`,
      `What happens to instance fields between ${c('@Test a()')} and ${c('@Test b()')} by default — and why must ${c('@BeforeAll')} be ${c('static')}?`,
      `Why did Apple’s 2014 ${c('goto fail')} bug slip past compilation and happy-path checks, and what habit prevents it?`,
    ])}
${box('Answers', `<b>1)</b> So tests pass a fixed clock and stay deterministic on any date/time. <b>2)</b> JUnit creates a fresh object per test, resetting fields to initial values; ${c('@BeforeAll')} runs before any instance exists. <b>3)</b> Every valid certificate still passed — write more <b>refusal</b> tests than acceptance tests for security, money, and data.`, 'xanh')}`,
  },

  /* 21. Summary */
  {
    t: 'Summary &amp; key terms',
    giua: true,
    body: `<ul style="font-size:22px">
<li><b>Unit tests</b> check plain Java in milliseconds — pass all inputs (even ${c('now')}) as parameters</li>
<li>${c('@Nested')}, ${c('@DisplayName')}, ${c('@CsvSource')} &amp; ${c('@MethodSource')} turn tests into a readable spec</li>
<li>Test <b>both sides of every boundary</b>, and test <b>refusals</b> more than acceptances</li>
<li>JUnit creates a <b>new instance per test</b>; ${c('@BeforeAll')} / ${c('@AfterAll')} are ${c('static')}</li>
<li><b>AssertJ</b> prints the actual data on failure; ${c('SoftAssertions')} reports every broken rule at once</li>
</ul>
<div style="display:flex;flex-wrap:wrap;gap:8px">${kw('Unit test')}${kw('Assertion')}${kw('Parameterized test')}${kw('Boundary value')}${kw('Soft assertion')}${kw('Test pyramid')}${kw('JUnit Platform / Jupiter')}</div>
${box('Next: Lesson 11.2 — Mockito', `Test ${c('BookingService')} in isolation by mocking repositories and verifying call order — without touching a database.`, 'lam')}`,
  },
]);
