/**
 * sb-03-3 — Spring Boot · Chapter 3 · Lesson 3.3 "Stereotypes, @Configuration and @Bean" (slide EN).
 * Nguồn: ngu-canh/bai-web.html (Spring Boot 4.1.2 / Spring Framework 7.0.10, Temurin 21.0.12.1).
 * 18 slides · 7 custom inline SVG diagrams · 2 comparison tables · icon cards · wrong/right traps · real output.
 */
import { lamDeck, java, term, runJava, bang, two, cot, box, steps, icards, iconSvg, kw, vsd, c } from './_sb-chung.mjs';

export const deck = {
  key: 'sb-03-3',
  code: 'SB 3.3',
  title: 'Stereotypes, @Configuration and @Bean',
  sub: '@Component · @Service · @Repository · @Bean · proxyBeanMethods',
};

/* SVG 1 — Ẩn dụ đời thường: nhân viên công ty (@Component) và nhân sự thời vụ (@Bean). */
const companyMetaphor = () => `<svg viewBox="0 0 1110 256" width="1110" height="256" font-family="Arial">
  <defs>
    <marker id="mC1" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#336791"/></marker>
    <marker id="mC2" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#2f7d4f"/></marker>
  </defs>
  <rect x="10" y="6" width="340" height="244" rx="14" fill="#eef4fa" stroke="#336791" stroke-width="3"/>
  <text x="180" y="36" text-anchor="middle" font-size="21" font-weight="800" fill="#245077">Permanent staff</text>
  <text x="180" y="59" text-anchor="middle" font-size="16" fill="#555">= @Component family (your classes)</text>
  <rect x="28" y="74" width="304" height="46" rx="9" fill="#fff" stroke="#9eb8d1" stroke-width="2"/>
  <circle cx="56" cy="97" r="14" fill="#336791" opacity=".18"/><circle cx="56" cy="93" r="5" fill="#336791"/><path d="M46,107 Q56,99 66,107" fill="none" stroke="#336791" stroke-width="2.2"/>
  <text x="82" y="103" font-size="17" font-weight="700" fill="#245077">Accountant · @Service</text>
  <rect x="28" y="130" width="304" height="46" rx="9" fill="#fff" stroke="#9eb8d1" stroke-width="2"/>
  <circle cx="56" cy="153" r="14" fill="#2f7d4f" opacity=".18"/><path d="M56,143 L64,147 V155 C64,160 56,163 56,163 C56,163 48,160 48,155 V147 Z" fill="none" stroke="#2f7d4f" stroke-width="2"/>
  <text x="82" y="159" font-size="17" font-weight="700" fill="#1f6b40">Security · @Repository</text>
  <rect x="28" y="186" width="304" height="46" rx="9" fill="#fff" stroke="#9eb8d1" stroke-width="2"/>
  <circle cx="56" cy="209" r="14" fill="#e08a1e" opacity=".2"/><rect x="48" y="201" width="16" height="14" rx="2" fill="none" stroke="#b85a2b" stroke-width="2"/><line x1="52" y1="208" x2="60" y2="208" stroke="#b85a2b" stroke-width="2"/>
  <text x="82" y="215" font-size="17" font-weight="700" fill="#b85a2b">Front desk · @Controller</text>

  <rect x="415" y="34" width="280" height="188" rx="16" fill="#fff7ef" stroke="#e08a1e" stroke-width="3.5"/>
  <rect x="527" y="54" width="56" height="52" rx="5" fill="#fff" stroke="#b85a2b" stroke-width="2.5"/>
  <rect x="537" y="64" width="12" height="10" fill="#e08a1e"/><rect x="561" y="64" width="12" height="10" fill="#e08a1e"/>
  <rect x="537" y="81" width="12" height="10" fill="#e08a1e"/><rect x="561" y="81" width="12" height="10" fill="#e08a1e"/>
  <rect x="548" y="94" width="14" height="12" fill="#b85a2b"/>
  <text x="555" y="142" text-anchor="middle" font-size="22" font-weight="800" fill="#b85a2b">Company building</text>
  <text x="555" y="170" text-anchor="middle" font-size="18" font-weight="700" fill="#404040">= Spring Container</text>
  <text x="555" y="198" text-anchor="middle" font-size="16" fill="#666">issues badges &amp; lets them in</text>

  <rect x="760" y="6" width="340" height="244" rx="14" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="3"/>
  <text x="930" y="36" text-anchor="middle" font-size="21" font-weight="800" fill="#1f6b40">Agency temp worker</text>
  <text x="930" y="59" text-anchor="middle" font-size="16" fill="#555">= @Bean factory method</text>
  <rect x="780" y="76" width="300" height="156" rx="10" fill="#fff" stroke="#9fd0b2" stroke-width="2"/>
  <text x="930" y="108" text-anchor="middle" font-size="18" font-weight="700" fill="#262626">Not on your payroll</text>
  <text x="930" y="134" text-anchor="middle" font-size="16" fill="#555">(a class you cannot edit)</text>
  <line x1="810" y1="152" x2="1050" y2="152" stroke="#d5e9dc" stroke-width="2"/>
  <text x="930" y="180" text-anchor="middle" font-size="17" font-weight="700" fill="#1f6b40">HR registers a visitor pass</text>
  <text x="930" y="210" text-anchor="middle" font-size="16" font-family="Menlo,monospace" fill="#336791">java.time.Clock · RestClient</text>

  <line x1="354" y1="128" x2="408" y2="128" stroke="#336791" stroke-width="3.5" marker-end="url(#mC1)"/>
  <text x="381" y="114" text-anchor="middle" font-size="16" font-weight="700" fill="#336791">scan</text>
  <line x1="756" y1="128" x2="702" y2="128" stroke="#2f7d4f" stroke-width="3.5" marker-end="url(#mC2)"/>
  <text x="729" y="114" text-anchor="middle" font-size="16" font-weight="700" fill="#2f7d4f">@Bean</text>
</svg>`;

/* SVG 2 — Hai con đường đưa đối tượng vào Spring container. */
const twoPaths = () => `<svg viewBox="0 0 1110 290" width="1110" height="290" font-family="Arial">
  <defs>
    <marker id="mP1" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#b85a2b"/></marker>
  </defs>
  <rect x="10" y="12" width="385" height="266" rx="14" fill="#eef4fa" stroke="#336791" stroke-width="3"/>
  <text x="202" y="44" text-anchor="middle" font-size="21" font-weight="800" fill="#245077">1 · Annotate your own class</text>
  <rect x="28" y="64" width="349" height="114" rx="9" fill="#1e1e1e"/>
  <text x="44" y="96" font-size="16" font-family="Menlo,monospace" fill="#4ec9b0">@Service</text>
  <text x="44" y="124" font-size="16" font-family="Menlo,monospace" fill="#d4d4d4"><tspan fill="#569cd6">class</tspan> <tspan fill="#4ec9b0">BookingService</tspan> {</text>
  <text x="44" y="152" font-size="16" font-family="Menlo,monospace" fill="#6a9955">  // your business logic</text>
  <text x="202" y="212" text-anchor="middle" font-size="17" font-weight="700" fill="#262626">You own the source file</text>
  <text x="202" y="242" text-anchor="middle" font-size="16" font-family="Menlo,monospace" fill="#245077">@Component @Service @Repository</text>

  <rect x="452" y="58" width="206" height="174" rx="16" fill="#fff7ef" stroke="#e08a1e" stroke-width="3.5"/>
  <text x="555" y="114" text-anchor="middle" font-size="23" font-weight="800" fill="#b85a2b">Spring</text>
  <text x="555" y="144" text-anchor="middle" font-size="23" font-weight="800" fill="#b85a2b">Container</text>
  <text x="555" y="178" text-anchor="middle" font-size="16" font-family="Menlo,monospace" fill="#555">ApplicationContext</text>
  <text x="555" y="206" text-anchor="middle" font-size="16" fill="#666">stores &amp; wires beans</text>

  <rect x="715" y="12" width="385" height="266" rx="14" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="3"/>
  <text x="907" y="44" text-anchor="middle" font-size="21" font-weight="800" fill="#1f6b40">2 · Write a @Bean method</text>
  <rect x="733" y="64" width="349" height="114" rx="9" fill="#1e1e1e"/>
  <text x="749" y="96" font-size="16" font-family="Menlo,monospace" fill="#4ec9b0">@Configuration</text>
  <text x="749" y="124" font-size="16" font-family="Menlo,monospace" fill="#d4d4d4"><tspan fill="#4ec9b0">@Bean Clock</tspan> <tspan fill="#dcdcaa">clock</tspan>() {</text>
  <text x="749" y="152" font-size="16" font-family="Menlo,monospace" fill="#d4d4d4">  <tspan fill="#569cd6">return</tspan> Clock.<tspan fill="#dcdcaa">fixed</tspan>(...); }</text>
  <text x="907" y="212" text-anchor="middle" font-size="17" font-weight="700" fill="#262626">External or configured object</text>
  <text x="907" y="242" text-anchor="middle" font-size="16" font-family="Menlo,monospace" fill="#1f6b40">Clock · RestClient · Encoder</text>

  <line x1="398" y1="145" x2="446" y2="145" stroke="#b85a2b" stroke-width="3.5" marker-end="url(#mP1)"/>
  <line x1="712" y1="145" x2="664" y2="145" stroke="#b85a2b" stroke-width="3.5" marker-end="url(#mP1)"/>
</svg>`;

/* SVG 3 — Cây meta-annotation: mọi stereotype đều mang @Component. */
const metaTree = () => `<svg viewBox="0 0 1110 140" width="1110" height="140" font-family="Arial">
  <defs>
    <marker id="mT1" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#b85a2b"/></marker>
  </defs>
  <rect x="415" y="4" width="280" height="46" rx="11" fill="#fff7ef" stroke="#e08a1e" stroke-width="3"/>
  <text x="555" y="34" text-anchor="middle" font-size="22" font-weight="800" fill="#b85a2b">@Component</text>
  <line x1="555" y1="50" x2="555" y2="68" stroke="#b85a2b" stroke-width="2.5"/>
  <line x1="135" y1="68" x2="975" y2="68" stroke="#b85a2b" stroke-width="2.5"/>
  <line x1="135" y1="68" x2="135" y2="86" stroke="#b85a2b" stroke-width="2.5" marker-end="url(#mT1)"/>
  <line x1="415" y1="68" x2="415" y2="86" stroke="#b85a2b" stroke-width="2.5" marker-end="url(#mT1)"/>
  <line x1="695" y1="68" x2="695" y2="86" stroke="#b85a2b" stroke-width="2.5" marker-end="url(#mT1)"/>
  <line x1="975" y1="68" x2="975" y2="86" stroke="#b85a2b" stroke-width="2.5" marker-end="url(#mT1)"/>

  <rect x="15" y="90" width="240" height="46" rx="10" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <text x="135" y="120" text-anchor="middle" font-size="20" font-weight="800" fill="#245077">@Service</text>
  <rect x="295" y="90" width="240" height="46" rx="10" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="415" y="120" text-anchor="middle" font-size="20" font-weight="800" fill="#1f6b40">@Repository</text>
  <rect x="575" y="90" width="240" height="46" rx="10" fill="#fff7ef" stroke="#b85a2b" stroke-width="2.5"/>
  <text x="695" y="120" text-anchor="middle" font-size="20" font-weight="800" fill="#b85a2b">@Controller</text>
  <rect x="855" y="90" width="240" height="46" rx="10" fill="#f5eef8" stroke="#6c3483" stroke-width="2.5"/>
  <text x="975" y="120" text-anchor="middle" font-size="20" font-weight="800" fill="#6c3483">@Configuration</text>
</svg>`;

/* SVG 4 — Proxy chuyển đổi exception trên @Repository. */
const repoProxy = () => `<svg viewBox="0 0 1110 264" width="1110" height="264" font-family="Arial">
  <defs>
    <marker id="mR1" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#336791"/></marker>
    <marker id="mR2" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#c0392b"/></marker>
    <marker id="mR3" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#2f7d4f"/></marker>
  </defs>
  <rect x="10" y="48" width="235" height="168" rx="13" fill="#eef4fa" stroke="#336791" stroke-width="3"/>
  <text x="127" y="82" text-anchor="middle" font-size="17" font-weight="800" fill="#336791">@Service</text>
  <text x="127" y="112" text-anchor="middle" font-size="21" font-weight="800" fill="#262626">BookingService</text>
  <text x="127" y="150" text-anchor="middle" font-size="16" fill="#555">depends only on</text>
  <text x="127" y="178" text-anchor="middle" font-size="16" font-family="Menlo,monospace" font-weight="700" fill="#1f6b40">DataAccessException</text>

  <rect x="355" y="12" width="390" height="240" rx="15" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="3" stroke-dasharray="8 5"/>
  <text x="550" y="44" text-anchor="middle" font-size="20" font-weight="800" fill="#1f6b40">Spring Proxy around @Repository</text>
  <rect x="375" y="62" width="350" height="72" rx="10" fill="#fff7ef" stroke="#e08a1e" stroke-width="2.5"/>
  <text x="550" y="92" text-anchor="middle" font-size="16" font-family="Menlo,monospace" font-weight="700" fill="#9a4a12">PersistenceExceptionTranslator</text>
  <text x="550" y="120" text-anchor="middle" font-size="16" fill="#555">translates vendor → Spring error</text>
  <rect x="415" y="154" width="270" height="78" rx="10" fill="#fff" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="550" y="186" text-anchor="middle" font-size="17" font-weight="800" fill="#1f6b40">@Repository</text>
  <text x="550" y="214" text-anchor="middle" font-size="19" font-weight="700" fill="#262626">BookingRepository</text>

  <rect x="865" y="48" width="235" height="168" rx="13" fill="#fdf0ee" stroke="#c0392b" stroke-width="3"/>
  <text x="982" y="82" text-anchor="middle" font-size="17" font-weight="800" fill="#a52a1d">JPA / Database</text>
  <text x="982" y="112" text-anchor="middle" font-size="19" font-weight="800" fill="#262626">Hibernate / Postgres</text>
  <text x="982" y="150" text-anchor="middle" font-size="16" fill="#555">throws native</text>
  <text x="982" y="178" text-anchor="middle" font-size="16" font-family="Menlo,monospace" font-weight="700" fill="#c0392b">vendor exception</text>

  <line x1="248" y1="104" x2="349" y2="104" stroke="#336791" stroke-width="3" marker-end="url(#mR1)"/>
  <text x="299" y="94" text-anchor="middle" font-size="16" font-weight="700" fill="#336791">calls</text>
  <line x1="349" y1="170" x2="251" y2="170" stroke="#2f7d4f" stroke-width="3" marker-end="url(#mR3)"/>
  <text x="299" y="196" text-anchor="middle" font-size="16" font-weight="700" fill="#1f6b40">Spring err</text>

  <line x1="748" y1="104" x2="859" y2="104" stroke="#336791" stroke-width="3" marker-end="url(#mR1)"/>
  <text x="804" y="94" text-anchor="middle" font-size="16" font-weight="700" fill="#336791">SQL / JPA</text>
  <line x1="859" y1="170" x2="751" y2="170" stroke="#c0392b" stroke-width="3" marker-end="url(#mR2)"/>
  <text x="804" y="196" text-anchor="middle" font-size="16" font-weight="700" fill="#c0392b">vendor err</text>
</svg>`;

/* SVG 5 — Phạm vi quét component scan theo cây package. */
const scanTree = () => `<svg viewBox="0 0 1110 278" width="1110" height="278" font-family="Arial">
  <rect x="10" y="8" width="665" height="262" rx="14" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="3" stroke-dasharray="8 5"/>
  <rect x="30" y="24" width="625" height="50" rx="9" fill="#2f7d4f"/>
  <text x="342" y="56" text-anchor="middle" font-size="19" font-weight="800" fill="#fff">com.cuongthai.labflow  ←  @SpringBootApplication</text>
  <text x="342" y="102" text-anchor="middle" font-size="17" font-weight="700" fill="#1f6b40">▼ scanned automatically (this package + all sub-packages)</text>

  <rect x="30" y="120" width="192" height="130" rx="10" fill="#fff" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="126" y="150" text-anchor="middle" font-size="18" font-weight="800" fill="#245077">.booking</text>
  <text x="126" y="180" text-anchor="middle" font-size="16" font-family="Menlo,monospace" fill="#404040">@RestController</text>
  <text x="126" y="206" text-anchor="middle" font-size="16" font-family="Menlo,monospace" fill="#404040">@Service</text>
  <text x="126" y="236" text-anchor="middle" font-size="16" font-weight="700" fill="#1f6b40">✓ bean created</text>

  <rect x="246" y="120" width="192" height="130" rx="10" fill="#fff" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="342" y="150" text-anchor="middle" font-size="18" font-weight="800" fill="#245077">.room</text>
  <text x="342" y="180" text-anchor="middle" font-size="16" font-family="Menlo,monospace" fill="#404040">@Repository</text>
  <text x="342" y="206" text-anchor="middle" font-size="16" font-family="Menlo,monospace" fill="#404040">@Service</text>
  <text x="342" y="236" text-anchor="middle" font-size="16" font-weight="700" fill="#1f6b40">✓ bean created</text>

  <rect x="462" y="120" width="192" height="130" rx="10" fill="#fff" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="558" y="150" text-anchor="middle" font-size="18" font-weight="800" fill="#245077">.config</text>
  <text x="558" y="180" text-anchor="middle" font-size="16" font-family="Menlo,monospace" fill="#404040">@Configuration</text>
  <text x="558" y="206" text-anchor="middle" font-size="16" font-family="Menlo,monospace" fill="#404040">@Bean Clock</text>
  <text x="558" y="236" text-anchor="middle" font-size="16" font-weight="700" fill="#1f6b40">✓ bean created</text>

  <rect x="700" y="8" width="400" height="262" rx="14" fill="#fdf0ee" stroke="#c0392b" stroke-width="3" stroke-dasharray="8 5"/>
  <rect x="722" y="24" width="356" height="50" rx="9" fill="#c0392b"/>
  <text x="900" y="56" text-anchor="middle" font-size="19" font-weight="800" fill="#fff">com.cuongthai.other</text>
  <text x="900" y="102" text-anchor="middle" font-size="17" font-weight="700" fill="#a52a1d">✗ sibling package — NOT scanned!</text>
  <rect x="735" y="120" width="330" height="130" rx="10" fill="#fff" stroke="#e3a59c" stroke-width="2.5"/>
  <text x="900" y="156" text-anchor="middle" font-size="17" font-family="Menlo,monospace" fill="#555">@RestController</text>
  <text x="900" y="186" text-anchor="middle" font-size="17" font-family="Menlo,monospace" fill="#262626">class OutsideController</text>
  <text x="900" y="226" text-anchor="middle" font-size="17" font-weight="800" fill="#c0392b">Never seen → 404 (Lesson 0.2)</text>
</svg>`;

/* SVG 6 — Chế độ Full (CGLIB proxy) so với chế độ Lite (gọi hàm Java thường). */
const fullVsLite = () => `<svg viewBox="0 0 1110 364" width="1110" height="364" font-family="Arial">
  <defs>
    <marker id="mF1" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#2f7d4f"/></marker>
    <marker id="mF2" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#c0392b"/></marker>
  </defs>
  <rect x="10" y="6" width="535" height="352" rx="14" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="3"/>
  <text x="277" y="38" text-anchor="middle" font-size="20" font-weight="800" fill="#1f6b40">Full mode · proxyBeanMethods = true</text>
  <text x="277" y="64" text-anchor="middle" font-size="16" font-family="Menlo,monospace" fill="#333">FullConfig$$SpringCGLIB$$0</text>

  <rect x="26" y="88" width="136" height="44" rx="8" fill="#fff" stroke="#336791" stroke-width="2"/>
  <text x="94" y="116" text-anchor="middle" font-size="17" font-weight="700" fill="#245077">Container</text>
  <rect x="26" y="152" width="136" height="44" rx="8" fill="#fff" stroke="#336791" stroke-width="2"/>
  <text x="94" y="180" text-anchor="middle" font-size="17" font-family="Menlo,monospace" fill="#245077">policy()</text>
  <rect x="26" y="216" width="136" height="44" rx="8" fill="#fff" stroke="#336791" stroke-width="2"/>
  <text x="94" y="244" text-anchor="middle" font-size="17" font-family="Menlo,monospace" fill="#245077">audit()</text>

  <rect x="206" y="88" width="144" height="172" rx="11" fill="#fff7ef" stroke="#e08a1e" stroke-width="2.5"/>
  <text x="278" y="136" text-anchor="middle" font-size="19" font-weight="800" fill="#b85a2b">CGLIB</text>
  <text x="278" y="164" text-anchor="middle" font-size="16" fill="#555">intercepts</text>
  <text x="278" y="192" text-anchor="middle" font-size="17" font-family="Menlo,monospace" font-weight="700" fill="#b85a2b">clock()</text>
  <text x="278" y="226" text-anchor="middle" font-size="16" font-weight="700" fill="#1f6b40">returns bean</text>

  <rect x="394" y="128" width="132" height="92" rx="11" fill="#fff" stroke="#2f7d4f" stroke-width="3"/>
  <text x="460" y="168" text-anchor="middle" font-size="20" font-weight="800" fill="#1f6b40">1 Clock</text>
  <text x="460" y="196" text-anchor="middle" font-size="16" fill="#555">shared bean</text>

  <line x1="164" y1="110" x2="201" y2="128" stroke="#2f7d4f" stroke-width="2.5" marker-end="url(#mF1)"/>
  <line x1="164" y1="174" x2="201" y2="174" stroke="#2f7d4f" stroke-width="2.5" marker-end="url(#mF1)"/>
  <line x1="164" y1="238" x2="201" y2="220" stroke="#2f7d4f" stroke-width="2.5" marker-end="url(#mF1)"/>
  <line x1="352" y1="174" x2="389" y2="174" stroke="#2f7d4f" stroke-width="3" marker-end="url(#mF1)"/>

  <text x="277" y="302" text-anchor="middle" font-size="16" font-weight="800" fill="#1f6b40">body runs 1×  ·  policy.clock() == audit.clock()</text>
  <text x="277" y="330" text-anchor="middle" font-size="16" fill="#555">first call builds it; later calls reuse the singleton</text>

  <rect x="565" y="6" width="535" height="352" rx="14" fill="#fdf0ee" stroke="#c0392b" stroke-width="3"/>
  <text x="832" y="38" text-anchor="middle" font-size="20" font-weight="800" fill="#a52a1d">Lite mode · proxyBeanMethods = false</text>
  <text x="832" y="64" text-anchor="middle" font-size="16" font-family="Menlo,monospace" fill="#333">LiteConfig (plain class, no proxy)</text>

  <rect x="583" y="88" width="150" height="44" rx="8" fill="#fff" stroke="#336791" stroke-width="2"/>
  <text x="658" y="116" text-anchor="middle" font-size="17" font-weight="700" fill="#245077">Container</text>
  <rect x="583" y="152" width="150" height="44" rx="8" fill="#fff" stroke="#336791" stroke-width="2"/>
  <text x="658" y="180" text-anchor="middle" font-size="16" font-family="Menlo,monospace" fill="#245077">litePolicy()</text>
  <rect x="583" y="216" width="150" height="44" rx="8" fill="#fff" stroke="#336791" stroke-width="2"/>
  <text x="658" y="244" text-anchor="middle" font-size="16" font-family="Menlo,monospace" fill="#245077">liteAudit()</text>

  <rect x="854" y="88" width="228" height="44" rx="8" fill="#fff" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="968" y="116" text-anchor="middle" font-size="16" font-weight="700" fill="#1f6b40">Clock #1 (managed bean)</text>
  <rect x="854" y="152" width="228" height="44" rx="8" fill="#fff" stroke="#c0392b" stroke-width="2.5"/>
  <text x="968" y="180" text-anchor="middle" font-size="16" font-weight="700" fill="#c0392b">Clock #2 (unmanaged!)</text>
  <rect x="854" y="216" width="228" height="44" rx="8" fill="#fff" stroke="#c0392b" stroke-width="2.5"/>
  <text x="968" y="244" text-anchor="middle" font-size="16" font-weight="700" fill="#c0392b">Clock #3 (unmanaged!)</text>

  <line x1="735" y1="110" x2="849" y2="110" stroke="#2f7d4f" stroke-width="2.5" marker-end="url(#mF1)"/>
  <text x="792" y="100" text-anchor="middle" font-size="16" fill="#1f6b40">call #1</text>
  <line x1="735" y1="174" x2="849" y2="174" stroke="#c0392b" stroke-width="2.5" marker-end="url(#mF2)"/>
  <text x="792" y="164" text-anchor="middle" font-size="16" fill="#c0392b">new obj</text>
  <line x1="735" y1="238" x2="849" y2="238" stroke="#c0392b" stroke-width="2.5" marker-end="url(#mF2)"/>
  <text x="792" y="228" text-anchor="middle" font-size="16" fill="#c0392b">new obj</text>

  <text x="832" y="302" text-anchor="middle" font-size="16" font-weight="800" fill="#a52a1d">body runs 3×  ·  litePolicy.clock() != liteAudit.clock()</text>
  <text x="832" y="330" text-anchor="middle" font-size="16" fill="#555">two hidden objects that are NOT the liteClock bean</text>
</svg>`;

/* SVG 7 — Cây quyết định chọn cách đăng ký bean. */
const decisionTree = () => `<svg viewBox="0 0 1110 192" width="1110" height="192" font-family="Arial">
  <defs>
    <marker id="mD1" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#b85a2b"/></marker>
  </defs>
  <rect x="10" y="54" width="215" height="84" rx="12" fill="#fffaf5" stroke="#b85a2b" stroke-width="3"/>
  <text x="117" y="90" text-anchor="middle" font-size="20" font-weight="800" fill="#b85a2b">Register a</text>
  <text x="117" y="118" text-anchor="middle" font-size="20" font-weight="800" fill="#b85a2b">Spring bean?</text>

  <path d="M227,80 L292,46" stroke="#b85a2b" stroke-width="3" marker-end="url(#mD1)"/>
  <path d="M227,112 L292,146" stroke="#b85a2b" stroke-width="3" marker-end="url(#mD1)"/>

  <rect x="298" y="8" width="248" height="76" rx="10" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <text x="422" y="38" text-anchor="middle" font-size="19" font-weight="800" fill="#245077">Your own class</text>
  <text x="422" y="66" text-anchor="middle" font-size="16" fill="#555">you control the source</text>
  <line x1="548" y1="46" x2="600" y2="46" stroke="#b85a2b" stroke-width="3" marker-end="url(#mD1)"/>
  <rect x="606" y="8" width="494" height="76" rx="10" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <text x="853" y="38" text-anchor="middle" font-size="19" font-weight="800" fill="#245077">Use a stereotype annotation</text>
  <text x="853" y="66" text-anchor="middle" font-size="16" fill="#333">@Component · @Service · @Repository · @RestController</text>

  <rect x="298" y="108" width="248" height="76" rx="10" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="422" y="138" text-anchor="middle" font-size="19" font-weight="800" fill="#1f6b40">External / multi-bean</text>
  <text x="422" y="166" text-anchor="middle" font-size="16" fill="#555">Clock, RestClient, if-logic</text>
  <line x1="548" y1="146" x2="600" y2="146" stroke="#b85a2b" stroke-width="3" marker-end="url(#mD1)"/>
  <rect x="606" y="108" width="494" height="76" rx="10" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="853" y="138" text-anchor="middle" font-size="19" font-weight="800" fill="#1f6b40">@Configuration + @Bean method</text>
  <text x="853" y="166" text-anchor="middle" font-size="16" fill="#333">Inject deps as params → proxyBeanMethods = false</text>
</svg>`;

const icLock = iconSvg('<rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/>', '#336791', 40);
const icLayers = iconSvg('<polygon points="12 2 2 7 12 12 22 7 12 2"/><polyline points="2 12 12 17 22 12"/><polyline points="2 17 12 22 22 17"/>', '#e08a1e', 40);
const icShield = iconSvg('<path d="M12 2l8 4v6c0 5-3.5 9-8 10-4.5-1-8-5-8-10V6l8-4z"/><polyline points="9 12 11 14 15 10"/>', '#2f7d4f', 40);
const icBranch = iconSvg('<circle cx="6" cy="6" r="2.5"/><circle cx="18" cy="6" r="2.5"/><circle cx="12" cy="18" r="2.5"/><path d="M6 8.5v2.5c0 2 6 2 6 4.5M18 8.5v2.5c0 2-6 2-6 4.5"/>', '#b85a2b', 40);

export const slides = lamDeck({ chuong: 'Chapter 3 — Spring core', bai: '3.3' }, [
  /* 1. Cover */
  {
    cover: true,
    t: 'Stereotypes,<br>@Configuration and @Bean',
    sub: 'Two ways to put an object into the Spring container —<br>and how CGLIB proxies make @Configuration tick.',
  },

  /* 2. Learning goals */
  {
    t: 'What you will get from this lesson',
    to: true,
    giua: true,
    body: `
<ul>
<li>The <b>stereotype family</b> (${c('@Component')}…${c('@Configuration')}) and what each adds</li>
<li><b>Component scanning</b>: why package layout prevents mystery 404s</li>
<li><b>${c('@Bean')} methods</b>: registering external classes like ${c('java.time.Clock')}</li>
<li><b>Full vs lite ${c('@Configuration')}</b>: CGLIB proxy vs plain Java calls</li>
<li><b>Practical rules</b>: parameter injection, ${c('static')} post-processors, bean names</li>
</ul>
${box('Interview favourite', 'We run a real Spring Boot 4.1.2 program (' + c('CfgApp') + ') and inspect the exact output for full CGLIB mode vs lite mode.', 'lam')}`,
  },

  /* 3. Everyday example first */
  {
    t: 'Everyday example first: staff & agency temps',
    body: `
${companyMetaphor()}
<p style="font-size:21px;margin:0">Everyone in a company is an <b>employee</b> (${c('@Component')}) with a job title for other departments. An <b>agency temp</b> (${c('@Bean')}) is not on your payroll, yet HR registers them so the building lets them in.</p>
${two(
  box('Your own code → stereotypes', 'Annotate the class directly so Spring’s scanner adds it to the container.', 'lam'),
  box('External classes → @Bean', 'You cannot edit a JDK or library class — a factory method registers it instead.', 'xanh')
)}`,
  },

  /* 4. Two ways to register a bean */
  {
    t: 'Two ways to put an object in the container',
    body: `
${twoPaths()}
${two(
  box('Stereotype annotations', `${kw('Stereotype', '@Component and its specialisations')} marks <b>your own class</b> for classpath scanning. Spring calls its constructor and manages the instance.`, 'lam'),
  box('@Bean factory method', `${kw('@Bean', 'a factory method')} returns an object you construct in Java — the <b>only</b> way for classes you cannot edit, or for several configured instances of one class.`, 'xanh')
)}`,
  },

  /* 5. Proof: every stereotype is @Component */
  {
    t: 'All stereotypes are meta-annotated with @Component',
    body: `
${runJava(
`for (var a : List.of(Service.class, Repository.class,
        Controller.class, Configuration.class))
    System.out.println("@" + a.getSimpleName()
        + " is meta-annotated with @Component? "
        + a.isAnnotationPresent(Component.class));`,
`@Service is meta-annotated with @Component? true
@Repository is meta-annotated with @Component? true
@Controller is meta-annotated with @Component? true
@Configuration is meta-annotated with @Component? true`,
{ sm: true, hlOut: [1, 2, 3, 4], title: 'CfgApp · Spring Boot 4.1.2 · Java 21' }
)}
${metaTree()}
<p style="font-size:21px;margin:0">To the scanner all five mean <b>“make a bean”</b> — what differs is what other Spring modules do with them.</p>`,
  },

  /* 6. What each stereotype really adds */
  {
    t: 'What each stereotype actually adds',
    body: `
${bang(
  ['Annotation', 'Intended role', 'What other Spring modules add'],
  [
    [c('@Component'), 'Generic bean (mapper, clock wrapper)', 'Component scan creates a bean — no extra module behaviour'],
    [c('@Service'), 'Business logic layer', 'No extra behaviour — documents intent; target for AOP pointcuts &amp; architecture tests'],
    [c('@Repository'), 'Data access layer', 'Wrapped in a <b>proxy</b> (with JPA) that translates vendor errors into Spring’s ' + c('DataAccessException')],
    [c('@Controller') + '<br>' + c('@RestController'), 'Web / HTTP layer', 'Spring MVC registers ' + c('@GetMapping') + '… handlers; ' + c('@RestController') + ' = ' + c('@Controller') + ' + ' + c('@ResponseBody')],
    [c('@Configuration'), 'Declares ' + c('@Bean') + ' methods', 'Subclassed with <b>CGLIB</b> by default (' + c('proxyBeanMethods = true') + ')'],
  ],
  { crit: true, co: 18, hl: [2, 4] }
)}
${box('Pick the right badge', 'Even when two annotations behave identically at scan time, choosing the exact layer stereotype tells both Spring and teammates what the class owns.', 'xanh')}`,
  },

  /* 7. @Repository exception translation */
  {
    t: 'What @Repository adds: exception translation',
    giua: true,
    body: `
${repoProxy()}
${two(
  box('Without translation', 'A service layer catching Hibernate or PostgreSQL exception classes becomes <b>coupled to the database vendor</b>.', 'do2'),
  box('With @Repository (Chapter 6)', 'When a ' + c('PersistenceExceptionTranslator') + ' is present, Spring wraps ' + c('@Repository') + ' beans in a proxy that converts vendor errors into ' + c('DataAccessException') + '.', 'xanh')
)}`,
  },

  /* 8. Component scanning & package layout */
  {
    t: 'Where component scanning looks',
    body: `
${scanTree()}
<p style="font-size:22px;margin:0">Scanning starts at the package of the ${c('@SpringBootApplication')} class and walks <b>down into sub-packages</b>. A class in a sibling package is never seen.</p>
${box('Rule for every project', 'Keep your main class at the root package (' + c('com.cuongthai.labflow') + ') and put controllers, services, repositories, and configs in sub-packages below it.', 'xanh')}`,
  },

  /* 9. @Bean: objects you cannot annotate */
  {
    t: '@Bean: objects you cannot annotate',
    body: `
${java(
`@Configuration
class FullConfig {
    @Bean Clock clock() {    // a library class: we cannot put @Component on java.time.Clock
        return Clock.fixed(Instant.parse("2026-11-19T01:00:00Z"), ZoneId.of("Asia/Ho_Chi_Minh"));
    }
}`,
{ sm: true, hl: [3] }
)}
${icards([
  [icLock, 'Classes you do not own', `JDK &amp; library types like ${c('java.time.Clock')} or an HTTP client — you cannot edit their source.`],
  [icLayers, 'Multiple configured instances', `One configured ${c('RestClient')} per external API (different base URL and timeouts — two beans of one class).`],
  [icShield, 'Security &amp; infra beans', `A ${c('PasswordEncoder')} (Chapter 9) or custom framework component needing setup code.`],
  [icBranch, 'Code-driven choice', `Choose an implementation in Java (e.g. an ${c('if')} on a configuration property).`],
], 2, { fs: 18 })}`,
  },

  /* 10. Why a Clock bean? (LabFlow & real work) */
  {
    t: 'Why a Clock bean at all? (At work)',
    body: `
<p style="font-size:22px;margin:0">Booking rules in LabFlow (<i>“no booking in the past”</i>, <i>“cancel at least 2 hours before”</i>) depend on <b>now</b>.</p>
${vsd(
  `<p style="font-size:20px;margin:0">Services call ${c('LocalDateTime.now()')} directly</p>
<ul style="font-size:19px;margin:8px 0 0">
<li>Tests cannot control what “now” means</li>
<li>Classic work bug: tests fail <b>“only after midnight”</b> or <b>“only on the 31st”</b></li>
</ul>`,
  `<p style="font-size:20px;margin:0">Services inject a ${c('java.time.Clock')} bean</p>
<ul style="font-size:19px;margin:8px 0 0">
<li>Production injects the system clock</li>
<li>Tests inject ${c('Clock.fixed(...)')} — deterministic every second of the year</li>
</ul>`,
  '✗ Scattered now() calls',
  '✓ Injectable Clock bean'
)}
${term(`$ java … CfgApp
…
clock bean says: 2026-11-19T01:00:00Z`, { sm: true, hl: [3], title: 'CfgApp · real output' })}
${box('At work', 'When a test fails only at month-end or past midnight, the cure is almost always replacing ' + c('now()') + ' with an injected ' + c('Clock') + ' bean.', 'lam')}`,
  },

  /* 11. Full vs lite @Configuration — the experiment */
  {
    t: 'Full vs lite @Configuration: the experiment',
    body: `
<p style="font-size:20px;margin:0">Four records (${c('Policy')}, ${c('Audit')}, ${c('LitePolicy')}, ${c('LiteAudit')}) each hold a ${c('Clock')}:</p>
${two(
  java(
`@Configuration // proxyBeanMethods = true
class FullConfig {
  @Bean Clock clock() {
    System.out.println(
      "  FullConfig.clock() body runs");
    return Clock.fixed(
      Instant.parse("2026-11-19T01:00:00Z"),
      ZoneId.of("Asia/Ho_Chi_Minh"));
  }
  @Bean Policy policy() {
    return new Policy(clock()); } // proxied
  @Bean Audit audit() {
    return new Audit(clock()); }
}`,
  { sm: true, hl: [1, 11, 13] }
  ),
  java(
`@Configuration(proxyBeanMethods = false)
class LiteConfig {
  @Bean Clock liteClock() {
    System.out.println(
      "  LiteConfig.liteClock() body runs");
    return Clock.fixed(
      Instant.parse("2026-11-19T01:00:00Z"),
      ZoneId.of("UTC"));
  }
  @Bean LitePolicy litePolicy() {
    return new LitePolicy(liteClock()); }
  @Bean LiteAudit liteAudit() {
    return new LiteAudit(liteClock()); }
}`,
  { sm: true, hl: [1, 11, 13] }
  )
)}
${box('Predict before running', 'In ' + c('FullConfig') + ' and ' + c('LiteConfig') + ', how many times does each clock method body run — and do Policy and Audit share the same ' + c('Clock') + '?', 'lam')}`,
  },

  /* 12. Real output from CfgApp */
  {
    t: 'Real output: FullConfig vs LiteConfig',
    body: `
${term(
`$ java … CfgApp
  FullConfig.clock() body runs
  LiteConfig.liteClock() body runs
  LiteConfig.liteClock() body runs
  LiteConfig.liteClock() body runs
@Service is meta-annotated with @Component? true
@Repository is meta-annotated with @Component? true
@Controller is meta-annotated with @Component? true
@Configuration is meta-annotated with @Component? true
full config class: FullConfig$$SpringCGLIB$$0
lite config class: LiteConfig
full: policy and audit share one Clock? true
lite: policy and audit share one Clock? false
clock bean says: 2026-11-19T01:00:00Z`,
{ sm: true, hl: [2, 3, 4, 5, 10, 11, 12, 13], title: 'Spring Boot 4.1.2 · Spring Framework 7.0.10 · Temurin 21.0.12.1' }
)}
${two(
  box('Full mode (default)', c('FullConfig$$SpringCGLIB$$0') + ' · body ran <b>1×</b><br>' + c('Policy') + ' and ' + c('Audit') + ' share <b>one</b> Clock (' + c('true') + ').', 'xanh'),
  box('Lite mode (proxyBeanMethods = false)', 'Plain ' + c('LiteConfig') + ' · body ran <b>3×</b><br>' + c('LitePolicy') + ' and ' + c('LiteAudit') + ' got <b>separate</b> Clocks (' + c('false') + ').', 'do2')
)}`,
  },

  /* 13. Under the hood: CGLIB proxy vs plain calls */
  {
    t: 'Under the hood: CGLIB interception vs plain calls',
    body: `
${fullVsLite()}
${box('Watch out for @Bean inside @Component', 'Putting ' + c('@Bean') + ' methods inside a plain ' + c('@Component') + ' (not ' + c('@Configuration') + ') also runs in <b>lite mode</b> — no CGLIB subclass is generated, so direct method calls create unmanaged duplicates.', 'lam')}`,
  },

  /* 14. The trap & the right way in lite mode */
  {
    t: 'Lite mode: the trap and the right style',
    body: `
${vsd(
  java(
`@Configuration(proxyBeanMethods = false)
class LiteConfig {
  @Bean LitePolicy litePolicy() {
    return new LitePolicy(liteClock()); // new!
  }
}`,
  { sm: true, hl: [4] }
  ),
  java(
`@Configuration(proxyBeanMethods = false)
class LiteConfig {
  @Bean LitePolicy litePolicy(Clock liteClock) {
    return new LitePolicy(liteClock); // bean!
  }
}`,
  { sm: true, hl: [3, 4] }
  ),
  '✗ Direct call — creates unmanaged copy',
  '✓ Parameter injection — reuses the bean'
)}
${box('A real trap we hit preparing this lesson', 'Our first ' + c('liteClock()') + ' returned ' + c('Clock.systemUTC()') + ' — a cached constant — so lite mode still printed <b>true</b>! With a real object (connection pool, HTTP client), lite mode silently creates duplicates. Always test with objects you control.', 'do2')}
${box('Why Spring Boot itself uses lite mode', 'Spring Boot’s own auto-configurations all use ' + c('proxyBeanMethods = false') + ' + parameter injection: <b>no CGLIB subclass</b>, <b>faster startup</b>, and works in <b>GraalVM native images</b>.', 'xanh')}`,
  },

  /* 15. Two small rules */
  {
    t: 'Two small rules to remember',
    giua: true,
    body: two(
      cot(
        box('Rule 1 · static @Bean for post-processors', `Declare ${c('BeanPostProcessor')} and ${c('BeanFactoryPostProcessor')} beans as <b>${c('static')} ${c('@Bean')}</b> methods.`, 'lam'),
        `<svg viewBox="0 0 536 92" width="536" height="92" font-family="Arial">
  <defs><marker id="mS1" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#b85a2b"/></marker></defs>
  <rect x="2" y="10" width="156" height="72" rx="9" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="80" y="42" text-anchor="middle" font-size="16" font-weight="800" fill="#1f6b40">1. static @Bean</text>
  <text x="80" y="66" text-anchor="middle" font-size="16" fill="#555">post-processor</text>
  <line x1="160" y1="46" x2="186" y2="46" stroke="#b85a2b" stroke-width="2.5" marker-end="url(#mS1)"/>
  <rect x="190" y="10" width="156" height="72" rx="9" fill="#fff7ef" stroke="#e08a1e" stroke-width="2.5"/>
  <text x="268" y="42" text-anchor="middle" font-size="16" font-weight="800" fill="#b85a2b">2. @Config</text>
  <text x="268" y="66" text-anchor="middle" font-size="16" fill="#555">class processed</text>
  <line x1="348" y1="46" x2="374" y2="46" stroke="#b85a2b" stroke-width="2.5" marker-end="url(#mS1)"/>
  <rect x="378" y="10" width="156" height="72" rx="9" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <text x="456" y="42" text-anchor="middle" font-size="16" font-weight="800" fill="#245077">3. Normal beans</text>
  <text x="456" y="66" text-anchor="middle" font-size="16" fill="#555">created &amp; wired</text>
</svg>`,
        steps([
          `Post-processors must exist <b>before</b> the ${c('@Configuration')} class itself is processed`,
          `You will see a real ${c('BeanPostProcessor')} in <b>Lesson 3.4</b>`,
        ])
      ),
      cot(
        bang(
          ['Declared with', 'Default bean name', 'Explicit name'],
          [
            [c('@Component') + '<br>(and stereotypes)', 'Class name, lower-case first letter', c('@Component("sms")')],
            [c('@Bean') + ' method', 'Method name (' + c('clock()') + ' → ' + c('"clock"') + ')', c('@Bean("utcClock")')],
          ],
          { crit: true, co: 18, cap: 'Rule 2 · How Spring names your beans' }
        ),
        box('Why names matter', 'When multiple beans share a type (like ' + c('clock') + ' and ' + c('liteClock') + '), Spring can match a parameter name to the bean name (Lesson 3.2).', 'xanh')
      )
    ),
  },

  /* 16. Practice (15 min) & solution */
  {
    t: 'Practice (15 minutes) & solution',
    body: two(
      cot(
        steps([
          `Rewrite ${c('LiteConfig')} so ${c('litePolicy')} and ${c('liteAudit')} receive the ${c('Clock')} as a <b>parameter</b>. Run: body runs once and prints ${c('true')}.`,
          `Add ${c('@Bean Clock utcClock()')} to ${c('FullConfig')}. What happens to a bean asking for ${c('Clock')} by type? Fix it <b>two different ways</b>.`,
        ]),
        box('Done when', 'Both configs print "share one Clock? true" with a single body line each.', 'xanh')
      ),
      cot(
        java(
`@Configuration(proxyBeanMethods = false)
class LiteConfig {
  @Bean Clock liteClock() {
    return Clock.fixed(
      Instant.parse("2026-11-19T01:00:00Z"),
      ZoneId.of("UTC"));
  }
  @Bean LitePolicy litePolicy(Clock liteClock) {
    return new LitePolicy(liteClock); } // param
  @Bean LiteAudit liteAudit(Clock liteClock) {
    return new LiteAudit(liteClock); }
}`,
        { sm: true, hl: [8, 10] }
        ),
        `<p class="nho" style="margin:0">Parameter name ${c('liteClock')} matches the bean name (Lesson 3.2 rule) while two ${c('Clock')} beans exist.</p>`,
        box('Task 2 answer', 'A 3rd Clock makes by-type injection ambiguous. Mark the production clock ' + c('@Primary') + ', or add ' + c('@Qualifier("utcClock")') + ' where you want UTC.', 'lam')
      ),
      'r46'
    ),
  },

  /* 17. Interview & check yourself */
  {
    t: 'What the interviewer will ask',
    to: true,
    giua: true,
    body: `
${steps([
  `<b>“${c('@Component')} vs ${c('@Service')} vs ${c('@Repository')}?”</b>`,
  `<b>“When do you use ${c('@Bean')} instead of ${c('@Component')}?”</b>`,
  `<b>“What does ${c('proxyBeanMethods')} do?”</b>`,
])}
${box('Answers', `<ol style="margin:4px 0 0;font-size:21px;gap:8px">
<li>All are ${c('@Component')} for scanning; ${c('@Repository')} adds <b>persistence exception translation</b>; ${c('@Service')} is semantic; controllers are registered by Spring MVC.</li>
<li>For <b>classes you do not own</b> (${c('Clock')}), <b>several configured instances</b> (${c('RestClient')}), or creation logic needing Java code.</li>
<li>With ${c('true')}, a <b>CGLIB subclass</b> makes inter-${c('@Bean')} calls return the container’s singleton; with ${c('false')}, they are plain calls creating new objects — inject beans as parameters instead.</li>
</ol>`, 'xanh')}`,
  },

  /* 18. Summary & key terms */
  {
    t: 'Summary & decision guide',
    body: `
${decisionTree()}
<ul style="font-size:20px">
<li>All stereotypes are ${c('@Component')}; their difference is what other Spring modules add (${c('@Repository')} translation, MVC handlers, CGLIB).</li>
<li>Use ${c('@Bean')} for external classes or multiple configured instances; a ${c('Clock')} bean makes time testable.</li>
<li>Full ${c('@Configuration')} intercepts ${c('@Bean')} calls (one object); lite mode does not — <b>inject dependencies as parameters</b>.</li>
</ul>
${box('Go deeper & Next', 'Docs: <b>Spring Framework — @Bean and @Configuration</b> (full vs lite mode) · Next: <b>Lesson 3.4</b> — where ' + c('BeanPostProcessor') + ' enters the bean lifecycle.', 'lam')}`,
  },
]);
