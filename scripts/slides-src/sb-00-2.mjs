/**
 * sb-00-2 — Spring Boot · Section 0 · Lesson 0.2 "Anatomy of a Spring Boot project" (slide EN, kiểu FU).
 * Nguồn: ngu-canh/bai-web.html (Spring Boot 4.1.2 · Java 21 · PostgreSQL). Mọi mã và output giữ đúng kết quả chạy thật.
 */
import {
  lamDeck, java, yml, xml, term, runJava,
  bang, two, cot, box, card, icards, iconSvg, layers, vsd,
} from './_sb-chung.mjs';

export const deck = {
  key: 'sb-00-2',
  code: 'SB 0.2',
  title: 'Anatomy of a Spring Boot project',
  sub: 'Entry point · three layers · 190 beans · config order · pom.xml · --debug',
};

const zm = (h, z = 0.95) => `<div style="zoom:${z}">${h}</div>`;

/* Slide 3: Ẩn dụ toà nhà lab — lễ tân, quản lý lab, thủ kho. */
const labBuildingSvg = () => `<svg viewBox="0 0 1110 296" width="1110" height="296" font-family="Arial">
  <defs>
    <marker id="m3a" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#b85a2b"/></marker>
    <marker id="m3b" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#336791"/></marker>
  </defs>
  <rect x="8" y="66" width="174" height="164" rx="14" fill="#f7f7f7" stroke="#777" stroke-width="2.5"/>
  <text x="95" y="116" text-anchor="middle" font-size="42">🧑‍🎓</text>
  <text x="95" y="160" text-anchor="middle" font-size="22" font-weight="800" fill="#333">Student</text>
  <text x="95" y="188" text-anchor="middle" font-size="17" fill="#555">HTTP client</text>

  <line x1="186" y1="126" x2="242" y2="126" stroke="#b85a2b" stroke-width="3" marker-end="url(#m3a)"/>
  <text x="214" y="114" text-anchor="middle" font-size="16" font-weight="700" fill="#b85a2b">asks</text>
  <line x1="242" y1="176" x2="188" y2="176" stroke="#336791" stroke-width="3" marker-end="url(#m3b)"/>
  <text x="214" y="200" text-anchor="middle" font-size="16" font-weight="700" fill="#336791">reply</text>

  <rect x="248" y="34" width="234" height="224" rx="14" fill="#eef4fa" stroke="#336791" stroke-width="3"/>
  <text x="365" y="80" text-anchor="middle" font-size="38">👩‍💼</text>
  <text x="365" y="118" text-anchor="middle" font-size="22" font-weight="800" fill="#336791">Receptionist</text>
  <text x="365" y="146" text-anchor="middle" font-size="18" font-weight="700" fill="#245077">= Controller</text>
  <text x="365" y="180" text-anchor="middle" font-size="16" fill="#555">Takes request &amp;</text>
  <text x="365" y="202" text-anchor="middle" font-size="16" fill="#555">returns the answer</text>
  <text x="365" y="236" text-anchor="middle" font-size="16" font-weight="700" fill="#b0281a">Does not decide rules</text>

  <line x1="486" y1="146" x2="538" y2="146" stroke="#b85a2b" stroke-width="3" marker-end="url(#m3a)"/>
  <text x="512" y="134" text-anchor="middle" font-size="16" font-weight="700" fill="#b85a2b">calls</text>

  <rect x="544" y="34" width="248" height="224" rx="14" fill="#fff7ef" stroke="#e08a1e" stroke-width="3"/>
  <text x="668" y="80" text-anchor="middle" font-size="38">🧑‍🔬</text>
  <text x="668" y="118" text-anchor="middle" font-size="22" font-weight="800" fill="#b85a2b">Lab Manager</text>
  <text x="668" y="146" text-anchor="middle" font-size="18" font-weight="700" fill="#b85a2b">= Service</text>
  <text x="668" y="180" text-anchor="middle" font-size="16" fill="#555">Checks rules: 7h–21h,</text>
  <text x="668" y="202" text-anchor="middle" font-size="16" fill="#555">max 2 bookings/student</text>
  <text x="668" y="236" text-anchor="middle" font-size="16" font-weight="700" fill="#b85a2b">The decision maker</text>

  <line x1="796" y1="146" x2="848" y2="146" stroke="#b85a2b" stroke-width="3" marker-end="url(#m3a)"/>
  <text x="822" y="134" text-anchor="middle" font-size="16" font-weight="700" fill="#b85a2b">reads</text>

  <rect x="854" y="34" width="248" height="224" rx="14" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="3"/>
  <text x="978" y="80" text-anchor="middle" font-size="38">📋</text>
  <text x="978" y="118" text-anchor="middle" font-size="22" font-weight="800" fill="#1f6b40">Storeroom Clerk</text>
  <text x="978" y="146" text-anchor="middle" font-size="18" font-weight="700" fill="#1f6b40">= Repository</text>
  <text x="978" y="180" text-anchor="middle" font-size="16" fill="#555">Fetches &amp; updates the</text>
  <text x="978" y="202" text-anchor="middle" font-size="16" fill="#555">register (PostgreSQL)</text>
  <text x="978" y="236" text-anchor="middle" font-size="16" font-weight="700" fill="#1f6b40">SQL / JPA only</text>

  <text x="555" y="288" text-anchor="middle" font-size="19" font-weight="700" fill="#404040">Each station has one job — and only talks to the station right next to it.</text>
</svg>`;

/* Slide 4: @SpringBootApplication mở ra 3 annotation. */
const bootAnnSvg = () => `<svg viewBox="0 0 1110 168" width="1110" height="168" font-family="Arial">
  <defs><marker id="m4" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#b85a2b"/></marker></defs>
  <rect x="6" y="42" width="292" height="84" rx="12" fill="#fff7ef" stroke="#e08a1e" stroke-width="3"/>
  <text x="152" y="78" text-anchor="middle" font-size="20" font-weight="800" fill="#b85a2b">@SpringBootApplication</text>
  <text x="152" y="106" text-anchor="middle" font-size="16" fill="#555">1 shortcut = 3 annotations</text>

  <path d="M300,66 L362,30" stroke="#b85a2b" stroke-width="2.5" marker-end="url(#m4)"/>
  <path d="M300,84 L362,84" stroke="#b85a2b" stroke-width="2.5" marker-end="url(#m4)"/>
  <path d="M300,102 L362,138" stroke="#b85a2b" stroke-width="2.5" marker-end="url(#m4)"/>

  <rect x="368" y="6" width="736" height="46" rx="10" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <text x="386" y="36" font-size="18" font-weight="800" fill="#245077">@SpringBootConfiguration</text>
  <text x="660" y="36" font-size="17" fill="#404040">marks a config source (can declare @Bean)</text>

  <rect x="368" y="61" width="736" height="46" rx="10" fill="#fff7ef" stroke="#e08a1e" stroke-width="2.5"/>
  <text x="386" y="91" font-size="18" font-weight="800" fill="#b85a2b">@EnableAutoConfiguration</text>
  <text x="660" y="91" font-size="17" fill="#404040">wires beans from classpath + properties</text>

  <rect x="368" y="116" width="736" height="46" rx="10" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="386" y="146" font-size="18" font-weight="800" fill="#1f6b40">@ComponentScan</text>
  <text x="660" y="146" font-size="17" fill="#404040">scans current package &amp; ALL sub-packages</text>
</svg>`;

/* Slide 8: Dependency Injection — Spring container nối các bean qua constructor. */
const diWiringSvg = () => `<svg viewBox="0 0 1110 184" width="1110" height="184" font-family="Arial">
  <defs><marker id="m8" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#b85a2b"/></marker></defs>
  <rect x="4" y="4" width="1102" height="176" rx="14" fill="#eef4fa" stroke="#336791" stroke-width="2.5" stroke-dasharray="8 5"/>
  <text x="24" y="34" font-size="18" font-weight="800" fill="#245077">Spring ApplicationContext — creates every bean and injects it through constructors</text>

  <rect x="24" y="52" width="212" height="82" rx="10" fill="#fff7ef" stroke="#b85a2b" stroke-width="2.5"/>
  <text x="130" y="88" text-anchor="middle" font-size="20" font-weight="800" fill="#b85a2b">JdbcClient</text>
  <text x="130" y="116" text-anchor="middle" font-size="16" fill="#555">Boot auto-config</text>

  <line x1="238" y1="93" x2="300" y2="93" stroke="#b85a2b" stroke-width="3" marker-end="url(#m8)"/>
  <text x="269" y="81" text-anchor="middle" font-size="16" font-weight="700" fill="#b85a2b">into</text>

  <rect x="306" y="52" width="218" height="82" rx="10" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="415" y="88" text-anchor="middle" font-size="20" font-weight="800" fill="#1f6b40">LabRepository</text>
  <text x="415" y="116" text-anchor="middle" font-size="16" fill="#555">@Repository</text>

  <line x1="526" y1="93" x2="588" y2="93" stroke="#b85a2b" stroke-width="3" marker-end="url(#m8)"/>
  <text x="557" y="81" text-anchor="middle" font-size="16" font-weight="700" fill="#b85a2b">into</text>

  <rect x="594" y="52" width="218" height="82" rx="10" fill="#fff7ef" stroke="#e08a1e" stroke-width="2.5"/>
  <text x="703" y="88" text-anchor="middle" font-size="20" font-weight="800" fill="#b85a2b">LabService</text>
  <text x="703" y="116" text-anchor="middle" font-size="16" fill="#555">@Service + @Value</text>

  <line x1="814" y1="93" x2="876" y2="93" stroke="#b85a2b" stroke-width="3" marker-end="url(#m8)"/>
  <text x="845" y="81" text-anchor="middle" font-size="16" font-weight="700" fill="#b85a2b">into</text>

  <rect x="882" y="52" width="204" height="82" rx="10" fill="#fff" stroke="#336791" stroke-width="2.5"/>
  <text x="984" y="88" text-anchor="middle" font-size="20" font-weight="800" fill="#245077">LabController</text>
  <text x="984" y="116" text-anchor="middle" font-size="16" fill="#555">@RestController</text>

  <text x="555" y="164" text-anchor="middle" font-size="17" font-weight="700" fill="#404040">Zero new LabService(...) or new LabRepository(...) anywhere — that is Dependency Injection.</text>
</svg>`;

/* Slide 11: 190 beans (5 của ta vs 185 của Boot) + CGLIB proxy bọc LabRepository. */
const beansAndProxySvg = () => `<svg viewBox="0 0 1110 364" width="1110" height="364" font-family="Arial">
  <defs><marker id="m11" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#b85a2b"/></marker></defs>
  <text x="10" y="24" font-size="20" font-weight="800" fill="#262626">Finding 1 — 190 beans exist; you wrote only 5</text>
  <rect x="10" y="38" width="94" height="50" rx="8" fill="#2f7d4f"/>
  <text x="57" y="70" text-anchor="middle" font-size="18" font-weight="800" fill="#fff">5 ours</text>
  <rect x="110" y="38" width="990" height="50" rx="8" fill="#336791"/>
  <text x="605" y="70" text-anchor="middle" font-size="19" font-weight="700" fill="#fff">185 auto-configured — Tomcat, Jackson, DataSource, JdbcClient, converters…</text>
  <text x="10" y="114" font-size="17" fill="#555">Ours: BeanCount · LabController · LabService · LabRepository · LabflowApplication</text>

  <line x1="10" y1="134" x2="1100" y2="134" stroke="#ddd" stroke-width="2"/>

  <text x="10" y="164" font-size="20" font-weight="800" fill="#b85a2b">Finding 2 — Spring injected a generated proxy, not your raw class</text>
  <rect x="10" y="220" width="204" height="92" rx="12" fill="#fff7ef" stroke="#e08a1e" stroke-width="2.5"/>
  <text x="112" y="260" text-anchor="middle" font-size="21" font-weight="800" fill="#b85a2b">LabService</text>
  <text x="112" y="288" text-anchor="middle" font-size="16" fill="#555">calls repo.findAll()</text>

  <line x1="216" y1="266" x2="292" y2="266" stroke="#b85a2b" stroke-width="3" marker-end="url(#m11)"/>
  <text x="254" y="254" text-anchor="middle" font-size="16" font-weight="700" fill="#b85a2b">calls</text>

  <rect x="298" y="184" width="524" height="164" rx="14" fill="#fff7ef" stroke="#b85a2b" stroke-width="3" stroke-dasharray="8 5"/>
  <text x="560" y="216" text-anchor="middle" font-size="19" font-weight="800" fill="#b85a2b" font-family="Menlo,monospace">LabRepository$$SpringCGLIB$$0</text>
  <text x="560" y="242" text-anchor="middle" font-size="16" fill="#555">generated proxy subclass — translates DB exceptions</text>
  <rect x="342" y="258" width="436" height="72" rx="10" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="560" y="290" text-anchor="middle" font-size="20" font-weight="800" fill="#1f6b40">Your real LabRepository</text>
  <text x="560" y="316" text-anchor="middle" font-size="16" fill="#555">runs SQL via JdbcClient</text>

  <line x1="824" y1="266" x2="896" y2="266" stroke="#b85a2b" stroke-width="3" marker-end="url(#m11)"/>
  <text x="860" y="254" text-anchor="middle" font-size="16" font-weight="700" fill="#b85a2b">SQL</text>

  <rect x="902" y="220" width="198" height="92" rx="12" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <text x="1001" y="260" text-anchor="middle" font-size="21" font-weight="800" fill="#245077">PostgreSQL</text>
  <text x="1001" y="288" text-anchor="middle" font-size="16" fill="#555">rows or SQLException</text>
</svg>`;

/* Slide 12: Cây package — vùng quét xanh vs vùng mù đỏ. */
const scanTreeSvg = () => `<svg viewBox="0 0 1110 196" width="1110" height="196" font-family="Arial">
  <rect x="415" y="2" width="280" height="40" rx="10" fill="#336791"/>
  <text x="555" y="29" text-anchor="middle" font-size="20" font-weight="800" fill="#fff" font-family="Menlo,monospace">com.cuongthai</text>

  <path d="M480,42 L290,64" stroke="#2f7d4f" stroke-width="3"/>
  <path d="M630,42 L845,64" stroke="#c0392b" stroke-width="3" stroke-dasharray="6 4"/>

  <rect x="12" y="64" width="562" height="128" rx="12" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="3"/>
  <text x="30" y="92" font-size="19" font-weight="800" fill="#1f6b40">✓ com.cuongthai.labflow   (SCANNED)</text>
  <rect x="26" y="106" width="256" height="72" rx="8" fill="#fff" stroke="#2f7d4f" stroke-width="2"/>
  <text x="154" y="135" text-anchor="middle" font-size="17" font-weight="800" fill="#262626">LabflowApplication</text>
  <text x="154" y="162" text-anchor="middle" font-size="16" fill="#1f6b40">@SpringBootApplication</text>
  <rect x="296" y="106" width="264" height="72" rx="8" fill="#fff" stroke="#2f7d4f" stroke-width="2"/>
  <text x="428" y="135" text-anchor="middle" font-size="17" font-weight="800" fill="#262626">lab.* sub-package</text>
  <text x="428" y="162" text-anchor="middle" font-size="16" fill="#555">Controller, Service, Repo</text>

  <rect x="596" y="64" width="502" height="128" rx="12" fill="#fdf0ee" stroke="#c0392b" stroke-width="3" stroke-dasharray="8 5"/>
  <text x="618" y="92" font-size="19" font-weight="800" fill="#b0281a">✗ com.cuongthai.khac   (NOT SCANNED)</text>
  <rect x="618" y="106" width="458" height="72" rx="8" fill="#fff" stroke="#e3a59c" stroke-width="2"/>
  <text x="847" y="135" text-anchor="middle" font-size="18" font-weight="800" fill="#b0281a">PingController  (@GetMapping("/ping"))</text>
  <text x="847" y="162" text-anchor="middle" font-size="16" fill="#555">Compiles cleanly — but Spring NEVER registers it</text>
</svg>`;

/* Slide 13: Thang ưu tiên cấu hình (426 × 416). */
const prioritySvg = () => `<svg viewBox="0 0 426 416" width="426" height="416" font-family="Arial">
  <defs><marker id="m13" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#2f7d4f"/></marker></defs>
  <line x1="34" y1="388" x2="34" y2="34" stroke="#2f7d4f" stroke-width="4" marker-end="url(#m13)"/>
  <text x="34" y="22" text-anchor="middle" font-size="16" font-weight="800" fill="#1f6b40">WINS</text>

  <rect x="68" y="18" width="350" height="110" rx="12" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="3"/>
  <text x="243" y="50" text-anchor="middle" font-size="20" font-weight="800" fill="#1f6b40">1 · Command-line args</text>
  <text x="243" y="80" text-anchor="middle" font-size="17" font-family="Menlo,monospace" fill="#262626">--server.port=8091</text>
  <text x="243" y="108" text-anchor="middle" font-size="16" fill="#555">Highest of these three</text>

  <rect x="68" y="152" width="350" height="110" rx="12" fill="#fff7ef" stroke="#e08a1e" stroke-width="3"/>
  <text x="243" y="184" text-anchor="middle" font-size="20" font-weight="800" fill="#b85a2b">2 · Environment vars</text>
  <text x="243" y="214" text-anchor="middle" font-size="17" font-family="Menlo,monospace" fill="#262626">LABFLOW_CLOSE_HOUR=22</text>
  <text x="243" y="242" text-anchor="middle" font-size="16" fill="#555">Docker &amp; production servers</text>

  <rect x="68" y="286" width="350" height="110" rx="12" fill="#eef4fa" stroke="#336791" stroke-width="3"/>
  <text x="243" y="318" text-anchor="middle" font-size="20" font-weight="800" fill="#245077">3 · application.yml</text>
  <text x="243" y="348" text-anchor="middle" font-size="17" font-family="Menlo,monospace" fill="#262626">inside the .jar</text>
  <text x="243" y="376" text-anchor="middle" font-size="16" fill="#555">Lowest — local dev defaults</text>
</svg>`;

/* Slide 16: Giải phẫu fat jar. */
const fatJarSvg = () => `<svg viewBox="0 0 1110 212" width="1110" height="212" font-family="Arial">
  <rect x="6" y="6" width="1098" height="200" rx="14" fill="#fffaf5" stroke="#b85a2b" stroke-width="3"/>
  <text x="555" y="38" text-anchor="middle" font-size="21" font-weight="800" fill="#b85a2b">target/labflow-0.0.1-SNAPSHOT.jar  —  1 executable fat jar</text>

  <rect x="28" y="56" width="320" height="132" rx="10" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <text x="188" y="88" text-anchor="middle" font-size="19" font-weight="800" fill="#245077" font-family="Menlo,monospace">BOOT-INF/classes/</text>
  <text x="188" y="122" text-anchor="middle" font-size="17" fill="#333">Your compiled .class files</text>
  <text x="188" y="150" text-anchor="middle" font-size="17" fill="#555">+ application.yml</text>

  <rect x="374" y="56" width="362" height="132" rx="10" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="555" y="88" text-anchor="middle" font-size="19" font-weight="800" fill="#1f6b40" font-family="Menlo,monospace">BOOT-INF/lib/ (44 jars)</text>
  <text x="555" y="122" text-anchor="middle" font-size="17" fill="#333">Tomcat 11 · Spring WebMVC 7</text>
  <text x="555" y="150" text-anchor="middle" font-size="17" fill="#555">Jackson 3 · HikariCP 7 · Postgres</text>

  <rect x="762" y="56" width="320" height="132" rx="10" fill="#fff7ef" stroke="#e08a1e" stroke-width="2.5"/>
  <text x="922" y="88" text-anchor="middle" font-size="19" font-weight="800" fill="#b85a2b">Boot JarLauncher</text>
  <text x="922" y="122" text-anchor="middle" font-size="17" fill="#333">Loads nested jars &amp; calls main()</text>
  <text x="922" y="150" text-anchor="middle" font-size="17" font-family="Menlo,monospace" fill="#555">java -jar …jar</text>
</svg>`;

/* Slide 17: Luồng quyết định của Auto-Configuration (--debug). */
const condFlowSvg = () => `<svg viewBox="0 0 1110 198" width="1110" height="198" font-family="Arial">
  <defs>
    <marker id="m17" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#b85a2b"/></marker>
    <marker id="m17g" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#2f7d4f"/></marker>
    <marker id="m17r" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#c0392b"/></marker>
  </defs>
  <rect x="6" y="48" width="234" height="102" rx="12" fill="#eef4fa" stroke="#336791" stroke-width="3"/>
  <text x="123" y="92" text-anchor="middle" font-size="20" font-weight="800" fill="#245077">Auto-config</text>
  <text x="123" y="122" text-anchor="middle" font-size="17" fill="#555">checks conditions</text>

  <path d="M242,78 L302,34" stroke="#b85a2b" stroke-width="2.5" marker-end="url(#m17)"/>
  <path d="M242,99 L302,99" stroke="#b85a2b" stroke-width="2.5" marker-end="url(#m17)"/>
  <path d="M242,120 L302,164" stroke="#b85a2b" stroke-width="2.5" marker-end="url(#m17)"/>

  <rect x="308" y="6" width="396" height="56" rx="10" fill="#fff7ef" stroke="#e08a1e" stroke-width="2.5"/>
  <text x="506" y="30" text-anchor="middle" font-size="17" font-weight="800" fill="#b85a2b">@ConditionalOnClass</text>
  <text x="506" y="52" text-anchor="middle" font-size="16" fill="#555">Is the library on the classpath?</text>

  <rect x="308" y="71" width="396" height="56" rx="10" fill="#fff7ef" stroke="#e08a1e" stroke-width="2.5"/>
  <text x="506" y="95" text-anchor="middle" font-size="17" font-weight="800" fill="#b85a2b">@ConditionalOnMissingBean</text>
  <text x="506" y="117" text-anchor="middle" font-size="16" fill="#555">Did the developer define their own?</text>

  <rect x="308" y="136" width="396" height="56" rx="10" fill="#fff7ef" stroke="#e08a1e" stroke-width="2.5"/>
  <text x="506" y="160" text-anchor="middle" font-size="17" font-weight="800" fill="#b85a2b">@ConditionalOnProperty</text>
  <text x="506" y="182" text-anchor="middle" font-size="16" fill="#555">Is the config property enabled?</text>

  <path d="M708,76 L768,52" stroke="#2f7d4f" stroke-width="3" marker-end="url(#m17g)"/>
  <path d="M708,122 L768,146" stroke="#c0392b" stroke-width="3" marker-end="url(#m17r)"/>

  <rect x="774" y="14" width="330" height="76" rx="12" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="3"/>
  <text x="939" y="46" text-anchor="middle" font-size="20" font-weight="800" fill="#1f6b40">✓ 74 Positive matches</text>
  <text x="939" y="74" text-anchor="middle" font-size="16" fill="#555">applied (e.g. DataSource)</text>

  <rect x="774" y="108" width="330" height="76" rx="12" fill="#fdf0ee" stroke="#c0392b" stroke-width="3"/>
  <text x="939" y="140" text-anchor="middle" font-size="20" font-weight="800" fill="#b0281a">✗ 58 Negative matches</text>
  <text x="939" y="168" text-anchor="middle" font-size="16" fill="#555">skipped (Jackson XML, JMX)</text>
</svg>`;

/* Icon nét mảnh dùng cho icards */
const icoPlay = iconSvg('<circle cx="12" cy="12" r="9"/><polygon points="10 8 16 12 10 16 10 8"/>', '#336791', 38);
const icoLayers = iconSvg('<polygon points="12 2 2 7 12 12 22 7 12 2"/><polyline points="2 12 12 17 22 12"/><polyline points="2 17 12 22 22 17"/>', '#e08a1e', 38);
const icoCube = iconSvg('<path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z"/><polyline points="3.27 6.96 12 12.01 20.73 6.96"/><line x1="12" y1="22.08" x2="12" y2="12"/>', '#2f7d4f', 38);
const icoSearch = iconSvg('<circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/><line x1="8" y1="11" x2="14" y2="11"/>', '#c0392b', 38);
const icoSliders = iconSvg('<line x1="4" y1="21" x2="4" y2="14"/><line x1="4" y1="10" x2="4" y2="3"/><line x1="12" y1="21" x2="12" y2="12"/><line x1="12" y1="8" x2="12" y2="3"/><line x1="20" y1="21" x2="20" y2="16"/><line x1="20" y1="12" x2="20" y2="3"/><line x1="1" y1="14" x2="7" y2="14"/><line x1="9" y1="8" x2="15" y2="8"/><line x1="17" y1="16" x2="23" y2="16"/>', '#336791', 38);
const icoBox = iconSvg('<path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/><line x1="8" y1="13" x2="16" y2="13"/><line x1="8" y1="17" x2="14" y2="17"/>', '#b85a2b', 38);

export const slides = lamDeck({ chuong: 'Section 0 — Why Spring Boot', bai: '0.2' }, [
  {
    cover: true,
    t: 'Anatomy of a<br>Spring Boot project',
    sub: 'Entry point · three layers · 190 beans · config order · pom.xml · --debug',
  },

  {
    t: 'What you will get from this lesson',
    giua: true,
    body: `
<p style="margin:0;font-size:23px">You can run the project; after this lesson you can <b>explain every file</b> and prove what Boot does:</p>
${icards([
  [icoPlay, '@SpringBootApplication', 'One annotation doing <b>three jobs</b>: config, auto-config, and component scan.'],
  [icoLayers, 'Three layers &amp; DI', 'Split LabFlow into <b>Controller → Service → Repository</b> with zero <code class="i">new</code>.'],
  [icoCube, '190 beans &amp; proxy', 'Print every bean in the container and spot a live <b>CGLIB proxy</b>.'],
  [icoSearch, 'The 404 package trap', 'Prove why a valid controller outside the root package silently vanishes.'],
  [icoSliders, 'Config priority', 'Override settings 3 ways: <b>YAML &lt; env vars &lt; CLI args</b> — safely.'],
  [icoBox, 'pom.xml &amp; --debug', 'Read the <b>BOM</b>, fat jar (44 libs), and Boot’s conditions report.'],
], 3, { fs: 18 })}
${box('Real runtime', 'Every snippet and output in this deck comes from a real <b>Spring Boot 4.1.2 · Java 21 · PostgreSQL</b> run.', 'lam')}`,
  },

  {
    t: 'Everyday example first: running a lab building',
    body: `
${labBuildingSvg()}
<p style="font-size:22px;margin:0">Real Spring Boot projects split every feature into these <b>three layers</b> — so a database change never breaks HTTP code, and business rules stay in one place.</p>
${two(
  box('Why split?', 'Test business rules without a database, or change SQL without touching HTTP endpoints.', 'xanh'),
  box('Strict rule', 'Never skip a layer: a Controller never runs SQL, and a Repository never handles HTTP.', 'do2'),
)}`,
  },

  {
    t: 'The entry point: one annotation, three jobs',
    body: `
${java(`package com.cuongthai.labflow;
import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;

@SpringBootApplication
public class LabflowApplication {
    public static void main(String[] args) {
        SpringApplication.run(LabflowApplication.class, args);
    }
}`, { sm: true, hl: [5, 8] })}
${bootAnnSvg()}
${box('What SpringApplication.run() does', 'Creates the <b>application context</b> (container holding all beans) → applies auto-configuration → starts embedded <b>Tomcat</b> → returns.', 'lam')}`,
  },

  {
    t: 'Project folder layout',
    giua: true,
    body: two(
      cot(
        term(`labflow/
├── pom.xml
├── mvnw, mvnw.cmd, .mvn/
├── src/main/java/com/cuongthai/labflow/
│   ├── LabflowApplication.java
│   ├── BeanCount.java
│   └── lab/
│       ├── Lab.java
│       ├── LabController.java
│       ├── LabService.java
│       └── LabRepository.java
├── src/main/resources/
│   └── application.yml
└── src/test/java/…/LabflowApplicationTests.java`, { sm: true, title: 'labflow/ — project layout' }),
        box('Root package rule', 'Keep <code class="i">LabflowApplication</code> at the root (<code class="i">com.cuongthai.labflow</code>) so <code class="i">@ComponentScan</code> finds every feature below it.', 'xanh'),
      ),
      cot(
        card('pom.xml &amp; mvnw', 'Maven build config (parent BOM, starters, fat-jar plugin) plus the <b>Maven Wrapper</b> so every teammate builds with the same Maven version.'),
        card('lab/ feature package', 'Groups one domain together: data record <code class="i">Lab</code> plus the three layers — <code class="i">@RestController</code>, <code class="i">@Service</code>, <code class="i">@Repository</code>.'),
        card('resources/ &amp; test/', '<code class="i">application.yml</code> stores local defaults; <code class="i">LabflowApplicationTests</code> checks that the Spring context starts cleanly.'),
      ),
    ),
  },

  {
    t: 'Three-layer architecture in LabFlow',
    body: `
${layers([
  { t: 'LabController', s: '@RestController · HTTP in / out', mau: '#336791', ben: 'Reads URL & params — no SQL, no rules' },
  { t: 'LabService', s: '@Service · business rules', mau: '#e08a1e', ben: '7h–21h rule, max 2 bookings, transactions' },
  { t: 'LabRepository', s: '@Repository · database access', mau: '#2f7d4f', ben: 'SQL (JdbcClient) or JPA — nothing else' },
  { t: 'PostgreSQL', s: 'lab table · Docker port 5432', mau: '#b85a2b', ben: 'Durable storage on disk' },
], { bh: 66, gap: 28, fs: 21, mui: ['calls', 'calls', 'parameterised SQL'] })}
${box('One-way rule', 'Each layer only talks to the layer <b>directly below it</b>. HTTP, business rules, and persistence change for different reasons — separating them keeps code testable and clean.', 'xanh')}`,
  },

  {
    t: 'Layers 1 & 2 in code: Controller & Service',
    body: `
${zm(java(`@RestController
public class LabController {
    private final LabService service;
    LabController(LabService service) { this.service = service; }   // Spring injects LabService
    @GetMapping("/labs")
    List<Lab> list(@RequestParam(required = false) String building) { return service.list(building); }
    @GetMapping("/hours")
    Map<String, String> hours() { return Map.of("open", service.hours()); }
}`, { sm: true, hl: [4] }), 0.94)}
${zm(java(`@Service
public class LabService {
    private final LabRepository repo;
    private final int openHour, closeHour;
    LabService(LabRepository repo, @Value("\${labflow.open-hour}") int openHour,
               @Value("\${labflow.close-hour}") int closeHour) {    // reads application.yml
        this.repo = repo; this.openHour = openHour; this.closeHour = closeHour;
    }
    List<Lab> list(String b) { return b == null ? repo.findAll() : repo.findByBuilding(b); }
    String hours() { return openHour + "h-" + closeHour + "h"; }
}`, { sm: true, hl: [5, 6] }), 0.94)}
<p style="font-size:20px;margin:0">Highlighted constructors: neither class calls <code class="i">new</code> — each simply <b>declares</b> what it needs, and Spring passes it in.</p>`,
  },

  {
    t: 'Layer 3 & Dependency Injection: never call new',
    body: `
${java(`@Repository
public class LabRepository {
    private final JdbcClient db;
    LabRepository(JdbcClient db) { this.db = db; }                  // auto-created by Boot
    List<Lab> findByBuilding(String building) {
        return db.sql("SELECT id, name, building, capacity FROM lab WHERE building = ?")
                 .param(building).query(Lab.class).list();
    }
    List<Lab> findAll() {
        return db.sql("SELECT id, name, building, capacity FROM lab").query(Lab.class).list();
    }
}`, { sm: true, hl: [4, 6, 7] })}
${diWiringSvg()}`,
  },

  {
    t: 'Configuration: application.yml',
    giua: true,
    body: two(
      cot(
        yml(`spring:
  application:
    name: labflow
  datasource:
    url: jdbc:postgresql://localhost:5432/labflow
    username: postgres
    password: sb
server:
  port: 8080
labflow:
  open-hour: 7
  close-hour: 21`, { sm: true, hl: [5, 9, 11, 12] }),
        box('YAML vs .properties', 'Initializr ships <code class="i">application.properties</code>. YAML uses the <b>exact same keys</b> with cleaner nesting — pick one format per project.', 'lam'),
      ),
      cot(
        card('Built-in keys (spring.* / server.*)', 'Boot reads <code class="i">spring.datasource.*</code> to create the PostgreSQL DataSource &amp; HikariCP pool, and <code class="i">server.port</code> for Tomcat.'),
        card('Custom keys (labflow.*)', '<code class="i">labflow.open-hour</code> and <code class="i">close-hour</code> are our own keys, read in <code class="i">LabService</code> via <code class="i" style="white-space:nowrap">@Value("\${labflow.open-hour}")</code>.'),
        box('Upgrade in Chapter 3', 'We will replace scattered <code class="i">@Value</code> strings with type-safe <code class="i">@ConfigurationProperties</code>.', 'xanh'),
      ),
    ),
  },

  {
    t: 'Make the invisible visible ① — print the beans',
    giua: true,
    body: zm(runJava(`@Component
class BeanCount implements CommandLineRunner {        // runs once right after startup
    private final ApplicationContext ctx;
    BeanCount(ApplicationContext ctx) { this.ctx = ctx; }
    @Override public void run(String... args) {
        String[] names = ctx.getBeanDefinitionNames();
        System.out.println("Tong so bean: " + names.length);
        Arrays.stream(names).filter(n -> n.startsWith("lab") || n.equals("beanCount")).sorted()
              .forEach(n -> System.out.println("  " + n + " -> "
                  + ctx.getBean(n).getClass().getSimpleName()));
    }
}`, `… Tomcat started on port 8083 (http) with context path '/'
… Started LabflowApplication in 1.797 seconds (process running for 2.151)
Tong so bean: 190
  beanCount -> BeanCount
  labController -> LabController
  labRepository -> LabRepository$$SpringCGLIB$$0
  labService -> LabService
  labflowApplication -> LabflowApplication`, { sm: true, hl: [2, 6, 7], hlOut: [3, 6] }), 0.96),
  },

  {
    t: 'What those 190 beans reveal: auto-config & proxy',
    body: `
${beansAndProxySvg()}
${box('Same mechanism later', 'The <b>CGLIB proxy</b> that wraps <code class="i">@Repository</code> for exception translation is the exact same wrapper behind <code class="i">@Transactional</code> and <code class="i">@Cacheable</code> — and explains their famous traps (Chapter 3.5).', 'lam')}`,
  },

  {
    t: 'Make the invisible visible ② — the unscanned package',
    body: `
${scanTreeSvg()}
${term(`# PingController placed in com.cuongthai.khac — OUTSIDE com.cuongthai.labflow
$ curl -s -i localhost:8092/ping
HTTP/1.1 404
{"timestamp":"2026-11-17T15:36:57.441Z","status":404,"error":"Not Found","path":"/ping"}
# Bean count is still 190: Spring never saw that class
Tong so bean: 190`, { sm: true, hl: [3, 6] })}
${box('Silent failure — no error, no warning', 'The class compiled fine, yet every request returns <b>404</b>. Rule: keep the main class in the <b>root package</b> and put everything else underneath it.', 'do2')}`,
  },

  {
    t: 'Make the invisible visible ③ — which config wins?',
    giua: true,
    body: two(
      cot(
        term(`# 1) application.yml only (close-hour: 21)
$ curl -s localhost:8080/hours
{"open":"7h-21h"}

# 2) env vars: SERVER_PORT=8090 LABFLOW_CLOSE_HOUR=22
$ curl -s localhost:8090/hours
{"open":"7h-22h"}
… Tomcat started on port 8090 (http) with context path '/'

# 3) CLI beats env: --server.port=8091 --labflow.open-hour=6
$ curl -s localhost:8091/hours
{"open":"6h-21h"}
… Tomcat started on port 8091 (http) with context path '/'`, { sm: true, title: '3 runs — same jar, different overrides', hl: [3, 7, 12] }),
        box('Relaxed binding (env vars)', '<code class="i">labflow.close-hour</code> → <code class="i">LABFLOW_CLOSE_HOUR</code><br>UPPERCASE · dots and dashes become underscores.', 'lam'),
      ),
      prioritySvg(),
      'r64',
    ),
  },

  {
    t: 'Trap: committing production secrets in application.yml',
    giua: true,
    body: `
${vsd(
  `${yml(`# src/main/resources/application.yml
spring:
  datasource:
    url: jdbc:postgresql://prod-db:5432/app
    username: prod_admin
    password: SuperSecretProdPassword!`, { sm: true, hl: [6] })}
<p style="font-size:19px;margin:8px 0 0">Checked into <b>Git</b> and packaged inside every <b>.jar</b> — anyone with repo or jar access gets the database password.</p>`,
  `${yml(`# application.yml (local dev defaults only)
spring:
  datasource:
    url: jdbc:postgresql://localhost:5432/labflow
    username: postgres
    password: sb`, { sm: true, hl: [4, 6] })}
<p style="font-size:19px;margin:8px 0 0">In Docker or production, pass <code class="i">SPRING_DATASOURCE_PASSWORD</code> via env vars or a secret manager.</p>`,
  '✗ Wrong — production secret in YAML',
  '✓ Right — local default + env var in prod',
)}
${box('Real-world security reality', 'GitHub’s secret-scanning reports uncover <b>millions of leaked credentials</b> in public repositories every year — a Spring <code class="i">datasource.password</code> committed in <code class="i">application.yml</code> is a classic.', 'do2')}`,
  },

  {
    t: 'pom.xml: parent BOM, starters & Maven plugin',
    body: `
${zm(xml(`<parent>
  <groupId>org.springframework.boot</groupId>
  <artifactId>spring-boot-starter-parent</artifactId>
  <version>4.1.2</version>               <!-- 1 version pins ~100+ libraries -->
</parent>
<properties><java.version>21</java.version></properties>
<dependencies>  <!-- groupIds omitted; no <version> needed — parent BOM manages all -->
  <dependency><artifactId>spring-boot-starter-webmvc</artifactId></dependency>
  <dependency><artifactId>spring-boot-starter-jdbc</artifactId></dependency>
  <dependency><artifactId>postgresql</artifactId><scope>runtime</scope></dependency>
  <dependency><artifactId>spring-boot-starter-webmvc-test</artifactId><scope>test</scope></dependency>
</dependencies>
<plugin><artifactId>spring-boot-maven-plugin</artifactId></plugin> <!-- builds fat jar -->`, { sm: true, hl: [4, 8, 13] }), 0.94)}
${bang(['Part', 'What it does', 'Spring Boot 4 detail'], [
  ['Parent (BOM)', 'Curated list of tested, compatible versions for Spring, Tomcat, Jackson, HikariCP…', 'Pin <b>one</b> version (<code class="i">4.1.2</code>); dependencies omit <code class="i">&lt;version&gt;</code>.'],
  ['Starters', 'One dependency pulls a full bundle (<code class="i">webmvc</code> = Spring MVC + Tomcat + Jackson).', 'Boot 4 is more modular: <code class="i">webmvc</code> (was <code class="i">web</code>) + matching <code class="i">…-test</code>.'],
  ['Scopes &amp; plugin', '<code class="i">runtime</code> = JDBC driver needed at run time; <code class="i">test</code> = tests only; plugin packs fat jar.', 'Produces a standalone jar run via <code class="i">java -jar</code>.'],
], { crit: true, co: 17 })}`,
  },

  {
    t: 'Inside the executable fat jar',
    body: `
${term(`$ unzip -l target/labflow-0.0.1-SNAPSHOT.jar | grep -c 'BOOT-INF/lib/'
44
$ unzip -l target/labflow-0.0.1-SNAPSHOT.jar | grep 'BOOT-INF/lib/'   # sample jars:
spring-boot-autoconfigure-4.1.2.jar   tomcat-embed-core-11.0.27.jar   spring-webmvc-7.0.10.jar
jackson-databind-3.1.7.jar            HikariCP-7.0.2.jar              postgresql-42.7.14.jar
spring-context-7.0.10.jar             spring-jdbc-7.0.10.jar          logback-classic-1.5.38.jar …`, { sm: true, hl: [2] })}
${fatJarSvg()}
${box('One file to deploy', 'No external Tomcat install, no WAR deployment — copy <b>one jar</b> to any machine with Java 21 and run <code class="i">java -jar</code>.', 'xanh')}`,
  },

  {
    t: 'Make the invisible visible ④ — Boot’s --debug report',
    body: `
${term(`$ java -jar target/labflow-0.0.1-SNAPSHOT.jar --debug
============================  CONDITIONS EVALUATION REPORT  ============================
Positive matches:   (74)
   DataSourceAutoConfiguration matched:
      - @ConditionalOnClass found 'javax.sql.DataSource', '…EmbeddedDatabaseType'
      - @ConditionalOnMissingBean (io.r2dbc.spi.ConnectionFactory) did not find any beans
Negative matches:   (58)
   JacksonAutoConfiguration.XmlConfiguration:  Did not match:
      - @ConditionalOnClass did not find 'tools.jackson.dataformat.xml.XmlMapper'
   DataSourceJmxConfiguration:  Did not match:
      - @ConditionalOnBooleanProperty (spring.jmx.enabled=true) did not find property`, { sm: true, hl: [3, 4, 7, 8] })}
${condFlowSvg()}`,
  },

  {
    t: 'Lab — Section 0: LabFlow three-layer skeleton',
    body: two(
      cot(
        `<p style="margin:0;font-size:19px"><b>Goal:</b> Build the 3-layer skeleton your team copies:</p>`,
        `<div class="steps" style="gap:7px">${[
          'Spring Boot <b>4.1.x</b>, Java 21, <code class="i">com.cuongthai.labflow</code>, Maven Wrapper.',
          'PostgreSQL (Docker): table <code class="i">lab</code> with ≥ 3 rows.',
          'Package <code class="i">lab</code>: Controller, Service, Repository, record <code class="i">Lab</code> — constructor DI only.',
          '<code class="i">GET /labs</code>, <code class="i">/labs?building=</code> (parameterised), <code class="i">/labs/count</code>, <code class="i">/hours</code> + env override.',
          '<code class="i">README.md</code>: exact commands, env override proof, bean count.',
        ].map((t, i) => `<div style="font-size:17px;line-height:1.32"><span class="n" style="flex:0 0 26px;height:26px;font-size:16px">${i + 1}</span><span>${t}</span></div>`).join('')}</div>`,
        box('Extra challenge', 'Move <code class="i">LabflowApplication</code> to <code class="i">.labflow.app</code> and fix the 404s without moving it back (<code class="i">scanBasePackages</code>).', 'lam'),
      ),
      cot(
        java(`// Reference solution — /labs/count
// LabRepository
int count() {
    return db.sql("SELECT count(*) FROM lab")
             .query(Integer.class).single();
}
// LabService
int count() { return repo.count(); }
// LabController
@GetMapping("/labs/count")
Map<String, Integer> count() {
    return Map.of("count", service.count());
}`, { sm: true, hl: [4, 5, 11] }),
        term(`$ curl -s localhost:8080/labs/count
{"count":3}
$ LABFLOW_CLOSE_HOUR=22 java -jar target/labflow-0.0.1-SNAPSHOT.jar
# GET /hours -> {"open":"7h-22h"}
$ curl -s -G localhost:8080/labs \\
  --data-urlencode "building=' OR '1'='1"
[]`, { sm: true, title: 'verification · real curl output', hl: [2, 7] }),
      ),
      'r46',
    ),
  },

  {
    t: 'What interviewers ask about this lesson',
    giua: true,
    body: `
${icards([
  [icoPlay, '“What does @SpringBootApplication do?”', 'Combines <code class="i">@SpringBootConfiguration</code>, <code class="i">@EnableAutoConfiguration</code>, and <code class="i">@ComponentScan</code> (scans current package and all sub-packages).'],
  [icoBox, '“How does auto-configuration decide?”', 'Evaluates conditions: <code class="i">@ConditionalOnClass</code>, <code class="i">@ConditionalOnMissingBean</code>, <code class="i">@ConditionalOnProperty</code>. Inspect with <code class="i">--debug</code>.'],
  [icoLayers, '“Why Controller, Service, Repository?”', 'Separation of concerns: HTTP, business rules, and persistence change for different reasons; each tests alone; transactions live in Service.'],
  [icoSliders, '“How do you configure environments?”', 'Defaults in <code class="i">application.yml</code>, overridden by profile files, env vars, and CLI args (increasing order). Secrets never enter Git.'],
], 2, { fs: 19 })}
${box('Extra challenge answer', '<code class="i">@SpringBootApplication(scanBasePackages = "com.cuongthai.labflow")</code> fixes a nested main class — but keeping it in the root package is still cleaner.', 'xanh')}`,
  },

  {
    t: 'Check yourself',
    to: true,
    giua: true,
    body: `
<ol>
<li>A teammate puts <code class="i">PingController</code> in <code class="i">com.cuongthai.khac</code> while <code class="i">LabflowApplication</code> is in <code class="i">com.cuongthai.labflow</code>. What happens at startup and on <code class="i">GET /ping</code>?</li>
<li>Why did <code class="i">BeanCount</code> print <code class="i">LabRepository$$SpringCGLIB$$0</code> instead of <code class="i">LabRepository</code>?</li>
<li><code class="i">application.yml</code> sets <code class="i">server.port: 8080</code>, <code class="i">SERVER_PORT=8090</code>, and you run with <code class="i" style="white-space:nowrap">--server.port=8091</code>. Which port wins?</li>
</ol>
${box('Answers', '1) Starts with <b>no error or warning</b>, but <code class="i">/ping</code> returns <b>404</b> (outside scanned package). 2) Spring wrapped <code class="i">@Repository</code> in a <b>CGLIB proxy</b> to translate DB exceptions. 3) <b>8091</b> — CLI args beat env vars, which beat <code class="i">application.yml</code>.', 'xanh')}`,
  },

  {
    t: 'Summary & key terms',
    body: `
${two(
  `<ul style="font-size:19px;gap:6px">
<li><code class="i">@SpringBootApplication</code> = config + auto-config + root-down scan</li>
<li><b>Controller → Service → Repository</b>; constructor DI, never <code class="i">new</code></li>
<li><b>190 beans</b> in a 5-class app; <code class="i">@Repository</code> is already a CGLIB proxy</li>
<li>Class outside scanned package = silent <b>404</b>, no error</li>
<li>Config order: <b>file &lt; env var &lt; CLI arg</b>; never commit prod secrets</li>
<li>Parent BOM pins versions; starters bundle libs; fat jar + <code class="i">--debug</code> report</li>
</ul>`,
  bang(['Term', 'Meaning'], [
    ['Bean', 'Object created &amp; managed by the Spring container'],
    ['Application context', 'Container holding all beans (<code class="i">SpringApplication.run</code>)'],
    ['Component scan', 'Finds <code class="i">@Component</code> / <code class="i">@Service</code> / <code class="i">@Repository</code> / <code class="i">@RestController</code>'],
    ['Dependency injection', 'Class declares needs in constructor; Spring supplies them'],
    ['Proxy', 'Generated wrapper adding behaviour (exceptions, transactions)'],
    ['BOM', 'Curated compatible library versions via Boot parent'],
    ['Conditions report', '<code class="i">--debug</code> log of matched &amp; skipped auto-configs'],
  ], { crit: true, co: 16 }),
  'r46',
)}
${box('Next &amp; docs', 'Docs: <b>Externalized Configuration</b> · <b>Structuring Your Code</b> · Practice: <b>cuongthai.com/code-lab</b>', 'lam')}`,
  },
]);
