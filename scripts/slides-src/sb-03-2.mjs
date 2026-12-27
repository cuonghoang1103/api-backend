/**
 * sb-03-2 — Spring Boot · Chapter 3 — Spring core · Lesson 3.2 "Dependency injection: constructor vs field" (slide EN).
 * Nguồn: ngu-canh/bai-web.html. Mọi output chạy thật trên Spring Boot 4.1.2 (DiApp, DupApp, ByNameApp, CycleApp)
 * và Node.js 22.22.2 (wiring.mjs).
 */
import { lamDeck, java, term, runJava, bang, two, cot, box, steps, cards, icards, iconSvg, kw, vsd, c } from './_sb-chung.mjs';

export const deck = {
  key: 'sb-03-2',
  code: 'SB 3.2',
  title: 'Dependency injection: constructor vs field',
  sub: 'Constructor vs setter vs field · @Primary · @Qualifier · List/Map · cycles · ObjectProvider',
};

/* SVG 1 (Slide 3): Ẩn dụ đời thường — laptop đóng hộp đủ pin+sạc vs hộp rỗng kèm giấy hẹn. */
const laptopAnalogy = () => `<svg viewBox="0 0 1110 280" width="1110" height="280" font-family="Arial">
  <!-- Left: Constructor injection -->
  <rect x="2" y="4" width="522" height="272" rx="14" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="3"/>
  <text x="263" y="36" text-anchor="middle" font-size="22" font-weight="800" fill="#1f6b40">Constructor — complete in the box</text>
  <!-- Box -->
  <rect x="44" y="54" width="438" height="142" rx="12" fill="#fff" stroke="#2f7d4f" stroke-width="2.5"/>
  <!-- Laptop icon -->
  <rect x="74" y="76" width="136" height="80" rx="6" fill="#eef4fa" stroke="#336791" stroke-width="3"/>
  <rect x="84" y="86" width="116" height="60" rx="3" fill="#d9e8f5"/>
  <circle cx="142" cy="116" r="14" fill="#2f7d4f"/>
  <path d="M135,116 L140,122 L150,110" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>
  <path d="M58,158 L226,158 L216,172 L68,172 Z" fill="#336791"/>
  <!-- Battery pack -->
  <rect x="262" y="70" width="186" height="48" rx="8" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2"/>
  <rect x="276" y="82" width="38" height="24" rx="4" fill="#fff" stroke="#2f7d4f" stroke-width="2.5"/>
  <rect x="314" y="88" width="5" height="12" rx="1" fill="#2f7d4f"/>
  <rect x="281" y="87" width="28" height="14" rx="2" fill="#2f7d4f"/>
  <text x="332" y="100" font-size="18" font-weight="700" fill="#1f6b40">Battery ✓</text>
  <!-- Charger -->
  <rect x="262" y="130" width="186" height="48" rx="8" fill="#fff7ef" stroke="#e08a1e" stroke-width="2"/>
  <rect x="276" y="142" width="26" height="24" rx="4" fill="#e08a1e"/>
  <line x1="302" y1="149" x2="314" y2="149" stroke="#b85a2b" stroke-width="3" stroke-linecap="round"/>
  <line x1="302" y1="159" x2="314" y2="159" stroke="#b85a2b" stroke-width="3" stroke-linecap="round"/>
  <text x="332" y="160" font-size="18" font-weight="700" fill="#b85a2b">Charger ✓</text>
  <!-- Check badge -->
  <circle cx="482" cy="54" r="18" fill="#2f7d4f"/>
  <path d="M473,54 L479,60 L491,47" fill="none" stroke="#fff" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round"/>
  <text x="263" y="230" text-anchor="middle" font-size="20" font-weight="700" fill="#1f6b40">Cannot buy or build it incomplete</text>
  <text x="263" y="258" text-anchor="middle" font-size="18" fill="#555">Works anywhere — in Spring or in plain tests</text>

  <!-- Center VS badge -->
  <circle cx="555" cy="140" r="24" fill="#fff7ef" stroke="#e08a1e" stroke-width="3"/>
  <text x="555" y="147" text-anchor="middle" font-size="18" font-weight="800" fill="#b85a2b">VS</text>

  <!-- Right: Field injection -->
  <rect x="586" y="4" width="522" height="272" rx="14" fill="#fdf0ee" stroke="#c0392b" stroke-width="3"/>
  <text x="847" y="36" text-anchor="middle" font-size="22" font-weight="800" fill="#a52a1d">Field — empty box + a note</text>
  <!-- Box -->
  <rect x="628" y="54" width="438" height="142" rx="12" fill="#fff" stroke="#c0392b" stroke-width="2.5"/>
  <!-- Dead Laptop icon -->
  <rect x="658" y="76" width="136" height="80" rx="6" fill="#f5f5f5" stroke="#888" stroke-width="3"/>
  <rect x="668" y="86" width="116" height="60" rx="3" fill="#e6e6e6"/>
  <text x="726" y="126" text-anchor="middle" font-size="28" font-weight="800" fill="#c0392b">?</text>
  <path d="M642,158 L810,158 L800,172 L652,172 Z" fill="#888"/>
  <!-- Missing battery slot -->
  <rect x="846" y="70" width="186" height="48" rx="8" fill="#fdf0ee" stroke="#c0392b" stroke-width="2" stroke-dasharray="6 4"/>
  <text x="939" y="100" text-anchor="middle" font-size="18" font-weight="700" fill="#a52a1d" font-family="Menlo,monospace">battery = null</text>
  <!-- Sticky note -->
  <rect x="846" y="130" width="186" height="48" rx="8" fill="#fff3c4" stroke="#e08a1e" stroke-width="2"/>
  <text x="939" y="151" text-anchor="middle" font-size="16" font-weight="700" fill="#9a4a12">“Shop will install</text>
  <text x="939" y="170" text-anchor="middle" font-size="16" font-weight="700" fill="#9a4a12">the battery later”</text>
  <!-- X badge -->
  <circle cx="1066" cy="54" r="18" fill="#c0392b"/>
  <path d="M1058,46 L1074,62 M1074,46 L1058,62" stroke="#fff" stroke-width="3.5" stroke-linecap="round"/>
  <text x="847" y="230" text-anchor="middle" font-size="20" font-weight="700" fill="#a52a1d">Fine only while you buy from that shop</text>
  <text x="847" y="258" text-anchor="middle" font-size="18" fill="#555">A surprise the day you test it at home</text>
</svg>`;

/* SVG 2 (Slide 4): Ba kiểu tiêm phụ thuộc — Constructor, Setter, Field. */
const threeStylesSvg = () => `<svg viewBox="0 0 1110 190" width="1110" height="190" font-family="Arial">
  <defs>
    <marker id="ag" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#2f7d4f"/></marker>
    <marker id="ao" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#e08a1e"/></marker>
    <marker id="ar" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#c0392b"/></marker>
  </defs>
  <!-- 1. Constructor -->
  <rect x="2" y="4" width="350" height="182" rx="12" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="177" y="34" text-anchor="middle" font-size="21" font-weight="800" fill="#1f6b40">1 · Constructor</text>
  <rect x="18" y="68" width="76" height="44" rx="8" fill="#fff" stroke="#2f7d4f" stroke-width="2"/>
  <text x="56" y="96" text-anchor="middle" font-size="18" font-weight="700" fill="#1f6b40" font-family="Menlo,monospace">dep</text>
  <line x1="96" y1="90" x2="142" y2="90" stroke="#2f7d4f" stroke-width="3" marker-end="url(#ag)"/>
  <rect x="148" y="52" width="188" height="78" rx="10" fill="#fff" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="242" y="83" text-anchor="middle" font-size="18" font-weight="700" fill="#262626" font-family="Menlo,monospace">new Bean(dep)</text>
  <text x="242" y="112" text-anchor="middle" font-size="17" font-weight="700" fill="#1f6b40">final field ✓</text>
  <text x="177" y="168" text-anchor="middle" font-size="18" font-weight="700" fill="#1f6b40">Complete at birth (recommended)</text>

  <!-- 2. Setter -->
  <rect x="380" y="4" width="350" height="182" rx="12" fill="#fff7ef" stroke="#e08a1e" stroke-width="2.5"/>
  <text x="555" y="34" text-anchor="middle" font-size="21" font-weight="800" fill="#b85a2b">2 · Setter</text>
  <rect x="396" y="68" width="76" height="44" rx="8" fill="#fff" stroke="#e08a1e" stroke-width="2"/>
  <text x="434" y="96" text-anchor="middle" font-size="18" font-weight="700" fill="#b85a2b" font-family="Menlo,monospace">dep</text>
  <line x1="474" y1="90" x2="520" y2="90" stroke="#e08a1e" stroke-width="3" marker-end="url(#ao)"/>
  <text x="497" y="79" text-anchor="middle" font-size="16" font-weight="700" fill="#b85a2b">later</text>
  <rect x="526" y="52" width="188" height="78" rx="10" fill="#fff" stroke="#e08a1e" stroke-width="2.5"/>
  <text x="620" y="82" text-anchor="middle" font-size="17" fill="#555" font-family="Menlo,monospace">new Bean()</text>
  <text x="620" y="112" text-anchor="middle" font-size="17" font-weight="700" fill="#b85a2b" font-family="Menlo,monospace">setDep(dep)</text>
  <text x="555" y="168" text-anchor="middle" font-size="18" font-weight="700" fill="#b85a2b">Brief empty window · optional</text>

  <!-- 3. Field -->
  <rect x="758" y="4" width="350" height="182" rx="12" fill="#fdf0ee" stroke="#c0392b" stroke-width="2.5"/>
  <text x="933" y="34" text-anchor="middle" font-size="21" font-weight="800" fill="#a52a1d">3 · Field (@Autowired)</text>
  <rect x="772" y="68" width="84" height="44" rx="8" fill="#fff" stroke="#c0392b" stroke-width="2"/>
  <text x="814" y="96" text-anchor="middle" font-size="17" font-weight="700" fill="#a52a1d">Spring</text>
  <line x1="858" y1="90" x2="914" y2="90" stroke="#c0392b" stroke-width="3" stroke-dasharray="6 4" marker-end="url(#ar)"/>
  <text x="886" y="79" text-anchor="middle" font-size="16" font-weight="700" fill="#a52a1d">reflect</text>
  <rect x="920" y="52" width="174" height="78" rx="10" fill="#fff" stroke="#c0392b" stroke-width="2.5"/>
  <text x="1007" y="82" text-anchor="middle" font-size="17" fill="#555" font-family="Menlo,monospace">new Bean()</text>
  <text x="1007" y="112" text-anchor="middle" font-size="17" font-weight="700" fill="#a52a1d" font-family="Menlo,monospace">private dep</text>
  <text x="933" y="168" text-anchor="middle" font-size="18" font-weight="700" fill="#a52a1d">Hidden — null outside Spring</text>
</svg>`;

/* SVG 3 (Slide 5): Giao diện NotificationSender và 3 bean cài đặt. */
const implTreeSvg = () => `<svg viewBox="0 0 1110 182" width="1110" height="182" font-family="Arial">
  <rect x="365" y="4" width="380" height="48" rx="10" fill="#eef4fa" stroke="#336791" stroke-width="3"/>
  <text x="555" y="36" text-anchor="middle" font-size="21" font-weight="800" fill="#245077" font-family="Menlo,monospace">interface NotificationSender</text>
  <path d="M555,52 L555,72 M185,72 L925,72 M185,72 L185,88 M555,72 L555,88 M925,72 L925,88" fill="none" stroke="#8a8a8a" stroke-width="2.5"/>

  <!-- SmsSender -->
  <rect x="15" y="88" width="340" height="88" rx="12" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="185" y="118" text-anchor="middle" font-size="21" font-weight="800" fill="#1f6b40">SmsSender</text>
  <text x="185" y="144" text-anchor="middle" font-size="17" fill="#262626" font-family="Menlo,monospace">bean name: "sms"</text>
  <text x="185" y="168" text-anchor="middle" font-size="17" font-weight="700" fill="#1f6b40">@Component("sms") · @Order(1)</text>

  <!-- EmailSender -->
  <rect x="385" y="88" width="340" height="88" rx="12" fill="#fff7ef" stroke="#e08a1e" stroke-width="2.5"/>
  <text x="555" y="118" text-anchor="middle" font-size="21" font-weight="800" fill="#b85a2b">EmailSender</text>
  <text x="555" y="144" text-anchor="middle" font-size="17" fill="#262626" font-family="Menlo,monospace">bean name: "emailSender"</text>
  <text x="555" y="168" text-anchor="middle" font-size="17" font-weight="700" fill="#b85a2b">@Primary · @Order(2)</text>

  <!-- ZaloSender -->
  <rect x="755" y="88" width="340" height="88" rx="12" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <text x="925" y="118" text-anchor="middle" font-size="21" font-weight="800" fill="#245077">ZaloSender</text>
  <text x="925" y="144" text-anchor="middle" font-size="17" fill="#262626" font-family="Menlo,monospace">bean name: "zaloSender"</text>
  <text x="925" y="168" text-anchor="middle" font-size="17" font-weight="700" fill="#245077">@Component · @Order(3)</text>
</svg>`;

/* SVG 4 (Slide 7): Container nối 3 bean tới 4 kiểu điểm tiêm. */
const wiringSvg = () => `<svg viewBox="0 0 1110 306" width="1110" height="306" font-family="Arial">
  <defs>
    <marker id="wo" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#e08a1e"/></marker>
    <marker id="wg" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#2f7d4f"/></marker>
    <marker id="wb" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#336791"/></marker>
    <marker id="wr" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#b85a2b"/></marker>
  </defs>
  <!-- Left container -->
  <rect x="4" y="6" width="346" height="294" rx="14" fill="#f8fbfe" stroke="#336791" stroke-width="2.5" stroke-dasharray="8 5"/>
  <text x="177" y="34" text-anchor="middle" font-size="19" font-weight="800" fill="#245077">Spring ApplicationContext</text>

  <rect x="22" y="50" width="310" height="66" rx="10" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="177" y="79" text-anchor="middle" font-size="19" font-weight="800" fill="#1f6b40" font-family="Menlo,monospace">sms</text>
  <text x="177" y="104" text-anchor="middle" font-size="16" fill="#555">SmsSender · @Order(1)</text>

  <rect x="22" y="132" width="310" height="66" rx="10" fill="#fff7ef" stroke="#e08a1e" stroke-width="2.5"/>
  <text x="177" y="161" text-anchor="middle" font-size="19" font-weight="800" fill="#b85a2b" font-family="Menlo,monospace">emailSender</text>
  <text x="177" y="186" text-anchor="middle" font-size="16" fill="#555">EmailSender · @Primary · @Order(2)</text>

  <rect x="22" y="214" width="310" height="66" rx="10" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <text x="177" y="243" text-anchor="middle" font-size="19" font-weight="800" fill="#245077" font-family="Menlo,monospace">zaloSender</text>
  <text x="177" y="268" text-anchor="middle" font-size="16" fill="#555">ZaloSender · @Order(3)</text>

  <!-- Connector arrows -->
  <path d="M332,155 C415,155 435,38 524,38" fill="none" stroke="#e08a1e" stroke-width="3" marker-end="url(#wo)"/>
  <path d="M332,83 C415,83 435,114 524,114" fill="none" stroke="#2f7d4f" stroke-width="3" marker-end="url(#wg)"/>
  <path d="M358,74 L374,74 L374,254 L358,254" fill="none" stroke="#8a8a8a" stroke-width="2.5"/>
  <path d="M374,190 L524,190" fill="none" stroke="#336791" stroke-width="3" marker-end="url(#wb)"/>
  <text x="448" y="180" text-anchor="middle" font-size="16" font-weight="700" fill="#245077">all · @Order</text>
  <path d="M374,230 C410,230 420,266 524,266" fill="none" stroke="#b85a2b" stroke-width="3" marker-end="url(#wr)"/>
  <text x="454" y="286" text-anchor="middle" font-size="16" font-weight="700" fill="#b85a2b">key = name</text>

  <!-- Right 4 injection points -->
  <rect x="530" y="8" width="576" height="62" rx="10" fill="#fff7ef" stroke="#e08a1e" stroke-width="2.5"/>
  <text x="548" y="34" font-size="17" font-weight="800" fill="#b85a2b" font-family="Menlo,monospace">Reminder(NotificationSender sender)</text>
  <text x="548" y="58" font-size="16" fill="#555">Plain by-type → picks @Primary (EmailSender)</text>

  <rect x="530" y="84" width="576" height="62" rx="10" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="548" y="110" font-size="17" font-weight="800" fill="#1f6b40" font-family="Menlo,monospace">@Qualifier("sms") NotificationSender urgent</text>
  <text x="548" y="134" font-size="16" fill="#555">Overrides @Primary at this parameter → SmsSender</text>

  <rect x="530" y="160" width="576" height="62" rx="10" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <text x="548" y="186" font-size="17" font-weight="800" fill="#245077" font-family="Menlo,monospace">List&lt;NotificationSender&gt; all</text>
  <text x="548" y="210" font-size="16" fill="#555">Sorted by @Order → [SmsSender, EmailSender, ZaloSender]</text>

  <rect x="530" y="236" width="576" height="62" rx="10" fill="#fffaf5" stroke="#b85a2b" stroke-width="2.5"/>
  <text x="548" y="262" font-size="17" font-weight="800" fill="#b85a2b" font-family="Menlo,monospace">Map&lt;String, NotificationSender&gt; byName</text>
  <text x="548" y="286" font-size="16" fill="#555">Keys = bean names → {emailSender, sms, zaloSender}</text>
</svg>`;

/* SVG 5 (Slide 9): Vòng đời tạo đối tượng ngoài Spring — Constructor vs Field. */
const lifecycleSvg = () => `<svg viewBox="0 0 1110 220" width="1110" height="220" font-family="Arial">
  <defs>
    <marker id="lg" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#2f7d4f"/></marker>
    <marker id="lr" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#c0392b"/></marker>
  </defs>
  <!-- Top row: Constructor -->
  <text x="4" y="64" font-size="20" font-weight="800" fill="#1f6b40">Constructor</text>
  <rect x="140" y="16" width="286" height="78" rx="10" fill="#fff" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="283" y="48" text-anchor="middle" font-size="17" font-weight="700" fill="#262626" font-family="Menlo,monospace">new BookingNotifier(dep)</text>
  <text x="283" y="76" text-anchor="middle" font-size="16" fill="#1f6b40">compiler forces every dep</text>
  <line x1="428" y1="55" x2="472" y2="55" stroke="#2f7d4f" stroke-width="3" marker-end="url(#lg)"/>

  <rect x="478" y="16" width="256" height="78" rx="10" fill="#fff" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="606" y="48" text-anchor="middle" font-size="17" font-weight="700" fill="#1f6b40" font-family="Menlo,monospace">this.urgent = dep</text>
  <text x="606" y="76" text-anchor="middle" font-size="16" fill="#555">final · non-null ✓</text>
  <line x1="736" y1="55" x2="780" y2="55" stroke="#2f7d4f" stroke-width="3" marker-end="url(#lg)"/>

  <rect x="786" y="16" width="320" height="78" rx="10" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="3"/>
  <text x="946" y="48" text-anchor="middle" font-size="17" font-weight="800" fill="#1f6b40" font-family="Menlo,monospace">confirm("chi", 44)</text>
  <text x="946" y="76" text-anchor="middle" font-size="17" font-weight="700" fill="#1f6b40">Passes in Spring &amp; tests ✓</text>

  <!-- Bottom row: Field -->
  <text x="4" y="174" font-size="20" font-weight="800" fill="#a52a1d">Field</text>
  <rect x="140" y="126" width="286" height="78" rx="10" fill="#fff" stroke="#c0392b" stroke-width="2.5"/>
  <text x="283" y="158" text-anchor="middle" font-size="17" font-weight="700" fill="#262626" font-family="Menlo,monospace">new LegacyNotifier()</text>
  <text x="283" y="186" text-anchor="middle" font-size="16" fill="#a52a1d">compiles with 0 arguments!</text>
  <line x1="428" y1="165" x2="472" y2="165" stroke="#c0392b" stroke-width="3" marker-end="url(#lr)"/>

  <rect x="478" y="126" width="256" height="78" rx="10" fill="#fff" stroke="#c0392b" stroke-width="2.5" stroke-dasharray="6 4"/>
  <text x="606" y="158" text-anchor="middle" font-size="17" font-weight="700" fill="#a52a1d" font-family="Menlo,monospace">this.sender == null</text>
  <text x="606" y="186" text-anchor="middle" font-size="16" fill="#555">no Spring → no reflection</text>
  <line x1="736" y1="165" x2="780" y2="165" stroke="#c0392b" stroke-width="3" marker-end="url(#lr)"/>

  <rect x="786" y="126" width="320" height="78" rx="10" fill="#fdf0ee" stroke="#c0392b" stroke-width="3"/>
  <text x="946" y="158" text-anchor="middle" font-size="17" font-weight="800" fill="#a52a1d" font-family="Menlo,monospace">confirm("binh", 43)</text>
  <text x="946" y="186" text-anchor="middle" font-size="17" font-weight="700" fill="#a52a1d">NullPointerException ✗</text>
</svg>`;

/* SVG 6 (Slide 14): Vòng phụ thuộc và 3 cách gỡ (tốt nhất → đường cùng). */
const breakCycleSvg = () => `<svg viewBox="0 0 1110 340" width="1110" height="340" font-family="Arial">
  <defs>
    <marker id="cr" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#c0392b"/></marker>
    <marker id="cg" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#2f7d4f"/></marker>
    <marker id="cb" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#336791"/></marker>
  </defs>
  <!-- Left: The cycle -->
  <rect x="2" y="6" width="302" height="328" rx="14" fill="#fdf0ee" stroke="#c0392b" stroke-width="2.5" stroke-dasharray="7 5"/>
  <text x="153" y="38" text-anchor="middle" font-size="21" font-weight="800" fill="#a52a1d">The cycle</text>
  <text x="153" y="62" text-anchor="middle" font-size="17" fill="#a52a1d">prohibited since Boot 2.6</text>

  <rect x="44" y="84" width="218" height="54" rx="10" fill="#fff" stroke="#c0392b" stroke-width="2.5"/>
  <text x="153" y="118" text-anchor="middle" font-size="19" font-weight="700" fill="#262626">BookingService</text>

  <rect x="44" y="214" width="218" height="54" rx="10" fill="#fff" stroke="#c0392b" stroke-width="2.5"/>
  <text x="153" y="248" text-anchor="middle" font-size="19" font-weight="700" fill="#262626">InvoiceService</text>

  <path d="M210,140 C248,158 248,194 210,212" fill="none" stroke="#c0392b" stroke-width="3" marker-end="url(#cr)"/>
  <path d="M96,212 C58,194 58,158 96,140" fill="none" stroke="#c0392b" stroke-width="3" marker-end="url(#cr)"/>
  <text x="153" y="182" text-anchor="middle" font-size="16" font-weight="700" fill="#a52a1d">each needs other</text>
  <text x="153" y="310" text-anchor="middle" font-size="17" font-weight="700" fill="#a52a1d">No valid creation order</text>

  <!-- Right row 1: Redesign -->
  <rect x="332" y="6" width="774" height="98" rx="12" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="352" y="42" font-size="20" font-weight="800" fill="#1f6b40">1 · Redesign (Best)</text>
  <text x="352" y="72" font-size="16" fill="#555">Move shared logic to a 3rd bean</text>
  <rect x="614" y="30" width="124" height="48" rx="8" fill="#fff" stroke="#2f7d4f" stroke-width="2"/>
  <text x="676" y="60" text-anchor="middle" font-size="17" font-weight="700" fill="#262626">Booking</text>
  <line x1="740" y1="54" x2="776" y2="54" stroke="#2f7d4f" stroke-width="3" marker-end="url(#cg)"/>
  <rect x="782" y="26" width="154" height="56" rx="8" fill="#2f7d4f"/>
  <text x="859" y="60" text-anchor="middle" font-size="18" font-weight="800" fill="#fff">PricingRules</text>
  <line x1="974" y1="54" x2="940" y2="54" stroke="#2f7d4f" stroke-width="3" marker-end="url(#cg)"/>
  <rect x="976" y="30" width="114" height="48" rx="8" fill="#fff" stroke="#2f7d4f" stroke-width="2"/>
  <text x="1033" y="60" text-anchor="middle" font-size="17" font-weight="700" fill="#262626">Invoice</text>

  <!-- Right row 2: Events -->
  <rect x="332" y="121" width="774" height="98" rx="12" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <text x="352" y="157" font-size="20" font-weight="800" fill="#245077">2 · Events (Ch 14)</text>
  <text x="352" y="187" font-size="16" fill="#555">Publish instead of calling back</text>
  <rect x="614" y="145" width="114" height="48" rx="8" fill="#fff" stroke="#336791" stroke-width="2"/>
  <text x="671" y="175" text-anchor="middle" font-size="17" font-weight="700" fill="#262626">Booking</text>
  <line x1="730" y1="169" x2="762" y2="169" stroke="#336791" stroke-width="3" marker-end="url(#cb)"/>
  <rect x="768" y="143" width="178" height="52" rx="26" fill="#336791"/>
  <text x="857" y="175" text-anchor="middle" font-size="17" font-weight="700" fill="#fff">BookingConfirmed</text>
  <line x1="948" y1="169" x2="976" y2="169" stroke="#336791" stroke-width="3" marker-end="url(#cb)"/>
  <rect x="982" y="145" width="108" height="48" rx="8" fill="#fff" stroke="#336791" stroke-width="2"/>
  <text x="1036" y="175" text-anchor="middle" font-size="17" font-weight="700" fill="#262626">Invoice</text>

  <!-- Right row 3: Last resort -->
  <rect x="332" y="236" width="774" height="98" rx="12" fill="#fff7ef" stroke="#e08a1e" stroke-width="2.5"/>
  <text x="352" y="272" font-size="20" font-weight="800" fill="#b85a2b">3 · Last resort</text>
  <text x="352" y="302" font-size="16" fill="#555">Patches symptom, keeps debt</text>
  <text x="614" y="272" font-size="17" fill="#262626">• <tspan font-weight="700" fill="#b85a2b">@Lazy</tspan> on 1 param → injects a proxy (resolves on 1st call)</text>
  <text x="614" y="304" font-size="16" fill="#a52a1d" font-family="Menlo,monospace">spring.main.allow-circular-references=true</text>
</svg>`;

/* SVG 7 (Slide 16): Cây quyết định chọn công cụ nối bean. */
const decisionTreeSvg = () => `<svg viewBox="0 0 1110 340" width="1110" height="340" font-family="Arial">
  <defs><marker id="dt" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#b85a2b"/></marker></defs>
  <rect x="6" y="118" width="222" height="98" rx="12" fill="#fffaf5" stroke="#b85a2b" stroke-width="3"/>
  <text x="117" y="158" text-anchor="middle" font-size="21" font-weight="800" fill="#b85a2b">What does your</text>
  <text x="117" y="188" text-anchor="middle" font-size="21" font-weight="800" fill="#b85a2b">bean need?</text>

  <path d="M228,144 L298,42" stroke="#b85a2b" stroke-width="3" marker-end="url(#dt)"/>
  <path d="M228,158 L298,128" stroke="#b85a2b" stroke-width="3" marker-end="url(#dt)"/>
  <path d="M228,176 L298,214" stroke="#b85a2b" stroke-width="3" marker-end="url(#dt)"/>
  <path d="M228,192 L298,300" stroke="#b85a2b" stroke-width="3" marker-end="url(#dt)"/>

  <!-- Branch 1 -->
  <rect x="304" y="8" width="318" height="68" rx="10" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="463" y="38" text-anchor="middle" font-size="20" font-weight="800" fill="#1f6b40">1 required bean</text>
  <text x="463" y="63" text-anchor="middle" font-size="16" fill="#555">the default case</text>
  <text x="648" y="36" font-size="20" font-weight="800" fill="#1f6b40">Constructor + final fields</text>
  <text x="648" y="63" font-size="17" fill="#555">single constructor needs no @Autowired</text>

  <!-- Branch 2 -->
  <rect x="304" y="94" width="318" height="68" rx="10" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <text x="463" y="124" text-anchor="middle" font-size="20" font-weight="800" fill="#245077">Multiple beans</text>
  <text x="463" y="149" text-anchor="middle" font-size="16" fill="#555">same interface / type</text>
  <text x="648" y="122" font-size="20" font-weight="800" fill="#245077">@Primary · @Qualifier · List · Map</text>
  <text x="648" y="149" font-size="17" fill="#555">avoid relying on parameter names</text>

  <!-- Branch 3 -->
  <rect x="304" y="180" width="318" height="68" rx="10" fill="#fff7ef" stroke="#e08a1e" stroke-width="2.5"/>
  <text x="463" y="210" text-anchor="middle" font-size="20" font-weight="800" fill="#b85a2b">May be absent</text>
  <text x="463" y="235" text-anchor="middle" font-size="16" fill="#555">optional per environment</text>
  <text x="648" y="208" font-size="20" font-weight="800" fill="#b85a2b">ObjectProvider&lt;T&gt; or List&lt;T&gt;</text>
  <text x="648" y="235" font-size="17" fill="#555">never @Autowired(required = false) fields</text>

  <!-- Branch 4 -->
  <rect x="304" y="266" width="318" height="68" rx="10" fill="#fdf0ee" stroke="#c0392b" stroke-width="2.5"/>
  <text x="463" y="296" text-anchor="middle" font-size="20" font-weight="800" fill="#a52a1d">A ↔ B cycle</text>
  <text x="463" y="321" text-anchor="middle" font-size="16" fill="#555">fails fast at startup</text>
  <text x="648" y="294" font-size="20" font-weight="800" fill="#a52a1d">Extract 3rd bean or Event</text>
  <text x="648" y="321" font-size="17" fill="#555">@Lazy only as a last resort</text>
</svg>`;

/* SVG 8 (Slide 17): Node.js nối dây thủ công vs Spring container tự động. */
const nodeVsSpringSvg = () => `<svg viewBox="0 0 540 296" width="540" height="296" font-family="Arial">
  <defs><marker id="ns" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#336791"/></marker></defs>
  <!-- Top: Node.js -->
  <rect x="4" y="4" width="532" height="118" rx="12" fill="#fff7ef" stroke="#e08a1e" stroke-width="2.5"/>
  <text x="22" y="34" font-size="19" font-weight="800" fill="#b85a2b">Node.js / Express — you are the container</text>
  <rect x="22" y="48" width="496" height="36" rx="7" fill="#fff" stroke="#e08a1e" stroke-width="1.8"/>
  <text x="270" y="72" text-anchor="middle" font-size="16" fill="#262626" font-family="Menlo,monospace">new BookingNotifier(smsSender)  // manual wiring</text>
  <text x="22" y="109" font-size="16" fill="#555">Same constructor DI pattern — pass a fake in tests easily</text>

  <!-- Arrow down -->
  <line x1="88" y1="124" x2="88" y2="162" stroke="#336791" stroke-width="3" marker-end="url(#ns)"/>
  <text x="106" y="149" font-size="16" font-weight="700" fill="#245077">Spring automates the composition root</text>

  <!-- Bottom: Spring -->
  <rect x="4" y="170" width="532" height="122" rx="12" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="22" y="200" font-size="19" font-weight="800" fill="#1f6b40">Spring Container handles for you:</text>
  <rect x="22" y="212" width="240" height="30" rx="7" fill="#fff" stroke="#2f7d4f" stroke-width="1.8"/>
  <text x="142" y="233" text-anchor="middle" font-size="16" font-weight="700" fill="#1f6b40">Creation ordering</text>
  <rect x="278" y="212" width="240" height="30" rx="7" fill="#fff" stroke="#2f7d4f" stroke-width="1.8"/>
  <text x="398" y="233" text-anchor="middle" font-size="16" font-weight="700" fill="#1f6b40">Single shared instances</text>
  <rect x="22" y="250" width="240" height="30" rx="7" fill="#fff" stroke="#2f7d4f" stroke-width="1.8"/>
  <text x="142" y="271" text-anchor="middle" font-size="16" font-weight="700" fill="#1f6b40">@Primary / @Qualifier</text>
  <rect x="278" y="250" width="240" height="30" rx="7" fill="#fff" stroke="#2f7d4f" stroke-width="1.8"/>
  <text x="398" y="271" text-anchor="middle" font-size="16" font-weight="700" fill="#1f6b40">Fail fast when missing</text>
</svg>`;

/* Icons cho icards (Slide 10). */
const icoLock = iconSvg('<rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/>', '#2f7d4f');
const icoShield = iconSvg('<path d="M12 3l7 3v6c0 5-3.5 8-7 9-3.5-1-7-4-7-9V6l7-3z"/><path d="M9 12l2 2 4-4"/>', '#336791');
const icoEye = iconSvg('<path d="M2 12s3.5-6 10-6 10 6 10 6-3.5 6-10 6-10-6-10-6z"/><circle cx="12" cy="12" r="3"/>', '#e08a1e');
const icoZap = iconSvg('<polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"/>', '#c0392b');

export const slides = lamDeck({ chuong: 'Chapter 3 — Spring core', bai: '3.2' }, [
  /* 1 · Cover */
  {
    cover: true,
    t: 'Dependency injection:<br>constructor vs field',
    sub: 'Why constructor injection wins for tests, immutability &amp; cycles —<br>plus @Primary, @Qualifier, List/Map and ObjectProvider.',
  },

  /* 2 · Learning goals */
  {
    t: 'What you will get from this lesson',
    to: true,
    giua: true,
    body: `
<ul>
<li>The <b>three injection styles</b>: constructor, setter, and field</li>
<li>The real <b>NullPointerException</b> hidden by field injection</li>
<li>Multiple beans: ${c('@Primary')}, ${c('@Qualifier')}, ${c('List')} (${c('@Order')}), ${c('Map')}</li>
<li>Startup errors: <b>two matching beans</b> &amp; <b>cycles</b> (Boot 2.6+)</li>
<li>Optional beans (${c('ObjectProvider')}), Node.js wiring &amp; interviews</li>
</ul>
${box('Every output ran for real', `Verified on <b>Spring Boot 4.1.2</b> (${c('DiApp')}, ${c('DupApp')}, ${c('ByNameApp')}, ${c('CycleApp')}) and <b>Node.js 22.22.2</b> (${c('wiring.mjs')}).`, 'lam')}`,
  },

  /* 3 · Everyday example first */
  {
    t: 'Everyday example first: a laptop in a box',
    body: `
${laptopAnalogy()}
<p style="font-size:22px;margin:0">In Spring, <b>“the shop” is the Spring container</b>. All three injection styles compile and run inside the app — only constructor injection still works the day you build the class yourself in a test.</p>
${two(
  box('At work', `Code review in most Spring teams rejects new ${c('@Autowired')} fields.`, 'xanh'),
  box('Refactoring legacy code', 'Converting field injection to constructor injection is step 1 before writing unit tests (Chapter 11).', 'lam'),
)}`,
  },

  /* 4 · Three injection styles */
  {
    t: 'Three ways Spring injects dependencies',
    body: `
${threeStylesSvg()}
${bang(
  ['Style', 'Example', 'Key properties', 'Use when'],
  [
    ['Constructor', c('BookingNotifier(NotificationSender urgent, …)'), `Fields can be ${c('final')}; complete at birth; single constructor needs no ${c('@Autowired')} (since Spring 4.3)`, '<span class="xanh">Default (recommended)</span>'],
    ['Setter', c('@Autowired void setPhoneBook(PhoneBook p)'), 'Object exists briefly without it; can be re-configured later', 'Genuinely optional or re-configurable'],
    ['Field', c('@Autowired private NotificationSender s;'), `Shortest to write; Spring sets a ${c('private')} field via reflection — tests cannot`, '<span class="do">Avoid in new code</span>'],
  ],
  { co: 18, crit: true },
)}`,
  },

  /* 5 · One program, three implementations */
  {
    t: 'One program, three implementations (DiApp)',
    body: `
${java(`interface NotificationSender { String send(String to, String text); }
@Component @Primary @Order(2)
class EmailSender implements NotificationSender {
    public String send(String to, String text) { return "email to " + to + ": " + text; }
}
@Component("sms") @Order(1)
class SmsSender implements NotificationSender {
    public String send(String to, String text) { return "sms to " + to + ": " + text; }
}
@Component @Order(3)
class ZaloSender implements NotificationSender {
    public String send(String to, String text) { return "zalo to " + to + ": " + text; }
}`, { sm: true, hl: [2, 6, 10] })}
${implTreeSvg()}`,
  },

  /* 6 · Constructor injection in BookingNotifier & Reminder + real output */
  {
    t: 'Constructor injection in action (DiApp)',
    body: `
${runJava(`@Service class BookingNotifier {
    private final NotificationSender urgent;          // @Qualifier decides
    private final List<NotificationSender> all;       // every bean, sorted by @Order
    private final Map<String, NotificationSender> byName;
    BookingNotifier(@Qualifier("sms") NotificationSender urgent,
                    List<NotificationSender> all, Map<String, NotificationSender> byName) {
        this.urgent = urgent; this.all = all; this.byName = byName;
    }
}
@Component class Reminder { Reminder(NotificationSender sender) { /* prints sender */ } }`,
`$ java … DiApp
Reminder got EmailSender (the @Primary one)
sms to an: booking #42 confirmed
all senders (by @Order): [SmsSender, EmailSender, ZaloSender]
map keys = bean names:   [emailSender, sms, zaloSender]`,
{ hl: [5, 6, 10], hlOut: [2, 4, 5] })}
${box('Notice', `Neither ${c('BookingNotifier')} nor ${c('Reminder')} writes ${c('@Autowired')} — a single constructor is wired automatically since Spring 4.3.`, 'xanh')}`,
  },

  /* 7 · How Spring wires @Primary, @Qualifier, List, Map */
  {
    t: 'How Spring resolves multiple beans',
    body: `
${wiringSvg()}
${two(
  box(`Why ${c('List<T>')} + ${c('@Order')}?`, `Clean way to “send through every channel” or run a chain of rules — add a new bean, zero ${c('if')} branches to edit.`, 'lam'),
  box(`Why ${c('Map<String, T>')}?`, `Keyed by bean name — ideal for dynamic lookup like ${c('byName.get(user.channel())')}.`, 'xanh'),
)}`,
  },

  /* 8 · Field injection breaks plain unit tests */
  {
    t: 'Field injection hides a NullPointerException',
    body: `
${runJava(`@Service class LegacyNotifier {
    @Autowired private NotificationSender sender;     // no constructor, no final
    void confirm(String student, long id) {
        System.out.println(sender.send(student, "booking #" + id + " confirmed"));
    }
}
// "unit test" calls without Spring:
new LegacyNotifier().confirm("binh", 43);
new BookingNotifier(new SmsSender(), List.of(new SmsSender()), Map.of()).confirm("chi", 44);`,
`--- a 'unit test' that builds the field-injected class with new:
NullPointerException: Cannot invoke "com.cuongthai.c3.di.ok.
  NotificationSender.send(String, String)" because "this.sender" is null
--- the constructor-injected class needs no Spring in a test:
sms to chi: booking #44 confirmed
all senders (by @Order): [SmsSender]
map keys = bean names:   []`,
{ hl: [2, 8, 9], hlOut: [2, 3, 5] })}
${box('Helpful NPE (lesson 2.2)', `Java names ${c('this.sender')} — ${c('new LegacyNotifier()')} compiled, yet ${c('sender')} stayed ${c('null')} outside Spring.`, 'do2')}`,
  },

  /* 9 · Lifecycle comparison: Constructor vs Field */
  {
    t: 'Why field injection fails outside Spring',
    body: `
${lifecycleSvg()}
${vsd(
  `<p style="font-size:19px;margin:0"><b>Field injection</b> (${c('@Autowired private')})</p>
<ul style="font-size:18px;margin-top:6px">
<li>Compiles with ${c('new LegacyNotifier()')} — missing dep is invisible</li>
<li>Cannot mark field ${c('final')}</li>
<li>Testing forces you to boot Spring or use reflection tricks</li>
</ul>`,
  `<p style="font-size:19px;margin:0"><b>Constructor injection</b> (${c('private final')})</p>
<ul style="font-size:18px;margin-top:6px">
<li>Compiler refuses to build the object without its dependencies</li>
<li>Pass any fake or lambda directly in plain JUnit — zero framework</li>
<li>Object is complete and valid the moment ${c('new')} returns</li>
</ul>`,
)}`,
  },

  /* 10 · Why teams require constructor injection + Lombok */
  {
    t: 'Why teams require constructor injection',
    giua: true,
    body: `
${icards([
  [icoLock, '1 · Immutability', `Fields can be ${c('final')} — once wired, references never change, making beans safe to share across request threads (lesson 2.4).`],
  [icoShield, '2 · No half-built objects', 'A field-injected bean exists in an invalid state until Spring finishes reflection. A constructor-injected bean is born valid.'],
  [icoEye, '3 · Honest class size', `An 8-parameter constructor screams “this class does too much”. Eight ${c('@Autowired')} fields quietly hide the same design smell.`],
  [icoZap, '4 · Cycles fail fast', 'Circular constructor dependencies fail immediately at startup instead of being patched silently at runtime.'],
], 2, { fs: 19 })}
${box('Lombok in Vietnamese teams', `You will often see ${c('@RequiredArgsConstructor')} on ${c('@Service')} classes: Lombok generates this exact constructor for all ${c('final')} fields so the class body stays short. <b>It is still constructor injection.</b>`, 'lam')}`,
  },

  /* 11 · Two candidates, no hint: DupApp */
  {
    t: 'Two candidates, no hint: startup refuses',
    body: `
${term(`$ java … DupApp
***************************
APPLICATION FAILED TO START
***************************
Parameter 0 of constructor in ...dup.BookingNotifier required a single bean, but 2 were found:
  - emailSender: defined in file [/w/target/classes/.../dup/EmailSender.class]
  - smsSender:   defined in file [/w/target/classes/.../dup/SmsSender.class]
This may be due to missing parameter name information
Action:
Consider marking one of the beans as @Primary, updating the consumer to accept
multiple beans, or using @Qualifier to identify the bean that should be consumed
Ensure that your compiler is configured to use the '-parameters' flag.`, { sm: true, hl: [3, 5, 10, 11] })}
${cards([
  [`1 · ${c('@Primary')}`, 'Mark one bean as the default for every plain injection of that type.'],
  [`2 · ${c('@Qualifier')}`, `Choose one specific bean at the injection point — overrides ${c('@Primary')}.`],
  [`3 · ${c('List')} / ${c('Map')}`, 'Accept all matching beans when the consumer genuinely needs more than one.'],
], 3)}`,
  },

  /* 12 · Trap: matching by parameter name (ByNameApp) */
  {
    t: 'Trap: matching a bean by parameter name',
    body: `
${term(`$ java … ByNameApp      # same two beans, constructor parameter renamed to smsSender
got sms -- matched by parameter name`, { sm: true, hl: [2] })}
${vsd(
  `${java(`BookingNotifier(NotificationSender smsSender)`, { sm: true })}
<p style="font-size:19px;margin:8px 0 0">Works only because Spring Boot’s Maven parent compiles with ${c('-parameters')}. An IDE rename (${c('smsSender')} → ${c('sender')}) silently changes the bean or breaks startup — with <b>no compile error</b>.</p>`,
  `${java(`BookingNotifier(@Qualifier("sms")
                NotificationSender urgent)`, { sm: true })}
<p style="font-size:19px;margin:8px 0 0">Explicit, refactor-safe, and self-documenting. Renaming ${c('urgent')} never changes which bean Spring injects.</p>`,
  '✗ Fragile: parameter name',
  '✓ Explicit: @Qualifier',
)}
${box('Hidden 4th rule (Spring Framework 6.1+)', `If no ${c('@Primary')} or ${c('@Qualifier')} is present, Spring tries matching the parameter name to a bean name — which requires ${c('javac -parameters')} in both build tool and IDE.`, 'lam')}`,
  },

  /* 13 · Circular dependencies: CycleApp */
  {
    t: 'Circular dependencies: fail fast at startup',
    giua: true,
    body: two(
      cot(
        java(`@Service
class BookingService {
  // booking needs invoices…
  BookingService(InvoiceService invoices) {}
}

@Service
class InvoiceService {
  // …and invoices need bookings
  InvoiceService(BookingService bookings) {}
}`, { sm: true, hl: [4, 10] }),
        box('Prohibited since Spring Boot 2.6', 'With constructors there is no valid creation order — neither bean can be constructed first.', 'do2'),
      ),
      term(`$ java … CycleApp
***************************
APPLICATION FAILED TO START
***************************
The dependencies of some of the beans in the
application context form a cycle:
┌─────┐
|  bookingService [.../cycle/BookingService.class]
↑     ↓
|  invoiceService [.../cycle/InvoiceService.class]
└─────┘
Action: Relying upon circular references is discouraged
and they are prohibited by default. Update your
application to remove the dependency cycle between beans.
As a last resort… spring.main.allow-circular-references`, { sm: true, hl: [3, 8, 10] }),
      'r46',
    ),
  },

  /* 14 · Breaking a circular dependency */
  {
    t: 'How to break a circular dependency',
    body: `
${breakCycleSvg()}
${box('Remember MiniContainer (lesson 3.1)', `Topological sort cannot order a cycle. Always prefer <b>redesign</b> or <b>events</b>; even Spring’s own error message calls ${c('allow-circular-references=true')} a last resort.`, 'do2')}`,
  },

  /* 15 · Optional dependencies: ObjectProvider */
  {
    t: 'Optional dependencies: ObjectProvider',
    giua: true,
    body: `
${vsd(
  `${java(`@Autowired(required = false)
private SlackClient slack; // stays null!`, { sm: true })}
<p style="font-size:19px;margin:8px 0 0">Silently stays ${c('null')} when absent, cannot be ${c('final')}, and forces null-checks or NPEs everywhere.</p>`,
  `${java(`private final ObjectProvider<SlackClient> slack;
// call slack.getIfAvailable() when needed`, { sm: true })}
<p style="font-size:19px;margin:8px 0 0">Field stays ${c('final')} and non-null. Caller explicitly handles absence via ${c('getIfAvailable()')}.</p>`,
  '✗ Avoid: required = false field',
  '✓ Prefer: ObjectProvider&lt;T&gt;',
)}
${bang(
  ['Option', 'How it works', 'Best for'],
  [
    [c('ObjectProvider<T>'), `${c('getIfAvailable()')} / ${c('getObject()')} — lazy, optional access`, 'Prod-only bean (e.g. Slack notifier absent in local dev)'],
    [`Empty ${c('List<T>')}`, 'Spring injects an empty list when 0 beans match', 'Zero null checks — loop simply runs 0 times'],
    ['Setter injection', `${c('@Autowired void setPhoneBook(PhoneBook p)')}`, 'Genuinely optional or re-configurable dependency'],
  ],
  { co: 19, crit: true },
)}`,
  },

  /* 16 · Decision guide */
  {
    t: 'Choosing the right wiring tool',
    body: `
${decisionTreeSvg()}
${box('Rule of thumb', `Default to <b>constructor injection with ${c('final')} fields</b>. Reach for ${c('@Primary')}, ${c('@Qualifier')}, ${c('ObjectProvider')}, or ${c('@Lazy')} only when you can name the exact case above.`, 'xanh')}`,
  },

  /* 17 · Compared with Node.js & at work */
  {
    t: 'Compared with Node.js — and at work',
    giua: true,
    body: `
${two(
  cot(
    term(`$ node wiring.mjs
sms to an: booking #101 for Lab Mạng
FAKE binh: booking #1 for Lab IoT`, { sm: true, title: 'terminal · Node.js 22.22.2', hl: [2, 3] }),
    `<ul style="font-size:21px">
<li>In Express, <b>you</b> wire constructors manually — passing a fake in tests works identically.</li>
<li>At work, Spring teams reject new ${c('@Autowired')} fields in review; refactor legacy classes to constructors first before writing tests (Ch 11).</li>
</ul>`,
  ),
  nodeVsSpringSvg(),
)}
${box('Interview phrasing', '“Constructor injection is good design in any language; Spring automates the wiring.”', 'lam')}`,
  },

  /* 18 · Practice exercise */
  {
    t: 'Practice (25 minutes)',
    to: true,
    body: `
${steps([
  `Add ${c('PushSender')} with ${c('@Order(0)')}. Without touching ${c('BookingNotifier')}, make the list print it first.`,
  `Write ${c('NotificationRouter')} taking ${c('Map<String, NotificationSender>')} to send by channel name, throwing ${c('IllegalArgumentException')} for an unknown channel.`,
  `Convert ${c('LegacyNotifier')} to constructor injection and write a ${c('main')}-based “test” passing a lambda as the sender.`,
])}
${two(
  box('Done when', `List starts with ${c('PushSender')} · ${c('route("zaloSender", …)')} uses Zalo · ${c('route("fax", …)')} throws · converted class runs without Spring.`, 'xanh'),
  box('Watch the Map keys', `Keys are bean names (${c('emailSender')}, ${c('sms')}, ${c('zaloSender')}, ${c('pushSender')}). Give explicit names like ${c('@Component("zalo")')} if keys are part of your API.`, ''),
)}`,
  },

  /* 19 · Practice solution */
  {
    t: 'Practice: one solution',
    body: `
${two(
  java(`@Component @Order(0)
class PushSender implements NotificationSender {
  public String send(String to, String text) {
    return "push to " + to + ": " + text;
  }
}

@Service class LegacyNotifier {
  private final NotificationSender sender;
  LegacyNotifier(NotificationSender sender) {
    this.sender = sender; // @Primary EmailSender
  }
}`, { sm: true, hl: [1, 10] }),
  java(`@Service class NotificationRouter {
  private final Map<String, NotificationSender> map;
  NotificationRouter(
      Map<String, NotificationSender> map) {
    this.map = map;
  }
  String route(String ch, String to, String txt) {
    var s = map.get(ch);
    if (s == null) throw new IllegalArgumentException(
        "unknown channel " + ch);
    return s.send(to, txt);
  }
}`, { sm: true, hl: [3, 8, 9] }),
)}
${java(`// "test" without Spring — pass a lambda for NotificationSender:
new LegacyNotifier((to, text) -> "fake to " + to + ": " + text).confirm("an", 1);`, { sm: true, hl: [2] })}
${box('API stability tip', `If callers pass channel names over HTTP, name every bean explicitly (${c('@Component("zalo")')}) so a class rename never breaks the key.`, 'xanh')}`,
  },

  /* 20 · Check yourself & interview prep */
  {
    t: 'Check yourself — interview questions',
    giua: true,
    body: `
${steps([
  '<b>Constructor or field injection, and why?</b>',
  '<b>Two beans implement the same interface — what happens and how do you fix it?</b>',
  `<b>How does ${c('@Primary')} differ from ${c('@Qualifier')}?</b>`,
  '<b>How does Spring handle circular dependencies?</b>',
])}
${box('Model answers', `<ol style="font-size:20px;margin:4px 0 0;gap:6px">
<li><b>Constructor:</b> ${c('final')} fields, complete objects, testable with plain ${c('new')}, cycles fail fast, and bloated classes stay visible.</li>
<li>Startup fails (“required a single bean, but 2 were found”). Fix with ${c('@Primary')}, ${c('@Qualifier')}, or inject a ${c('List')}/${c('Map')} of all.</li>
<li>${c('@Primary')} sets the default for every plain injection; ${c('@Qualifier')} chooses at one injection point and <b>wins over ${c('@Primary')}</b>.</li>
<li>Error by default since Spring Boot 2.6; constructor cycles cannot be resolved. Break by redesign or events; ${c('@Lazy')} is a last resort.</li>
</ol>`, 'xanh')}`,
  },

  /* 21 · Summary & key terms */
  {
    t: 'Summary & key terms',
    giua: true,
    body: `
<ul style="font-size:23px">
<li>Use <b>constructor injection</b> with ${c('final')} fields; a single constructor needs no ${c('@Autowired')}</li>
<li><b>Field injection</b> hides dependencies and breaks plain unit tests (real ${c('NullPointerException')})</li>
<li>Multiple candidates ⇒ ${c('@Primary')}, ${c('@Qualifier')}, or ${c('List')}/${c('Map')}; avoid relying on parameter names</li>
<li><b>Circular dependencies</b> fail at startup: fix the design, not the flag</li>
</ul>
<div style="display:flex;flex-wrap:wrap;gap:9px;margin-top:2px">
${kw('Dependency injection', 'supply collaborators from outside')}
${kw('@Primary', 'default bean for a type')}
${kw('@Qualifier', 'pick by name at one point')}
${kw('@Order', 'sort beans inside a List')}
${kw('Circular dependency', 'error since Boot 2.6')}
${kw('ObjectProvider', 'lazy, optional bean access')}
</div>
${box('Practice & Go deeper', 'Code Lab — <b>cuongthai.com/code-lab</b> · Spring Framework docs: <i>Dependency Injection</i> &amp; <i>Qualifiers</i> · Next: <b>Lesson 3.3</b> in Chapter 3 — Spring core.', 'lam')}`,
  },
]);
