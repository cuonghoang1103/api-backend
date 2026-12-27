/**
 * sb-19-1 — Spring Boot · Chapter 19 · Lesson 19.1 "Spring MVC returning views: @Controller, Model and the view resolver"
 * Nguồn: ngu-canh/bai-web.html. Mọi mã Java và output curl/log đều lấy nguyên từ bài nguồn.
 */
import { lamDeck, java, runJava, bang, two, box, steps, icards, iconSvg, vsd, c } from './_sb-chung.mjs';

export const deck = {
  key: 'sb-19-1',
  code: 'SB 19.1',
  title: 'Spring MVC returning views',
  sub: '@Controller, Model and the ViewResolver',
};

/* SVG 1 — Ví dụ đời thường: cùng một bếp (GearService), hai cách phục vụ (meal-kit JSON vs món bày sẵn HTML). */
const mealVsKit = () => `<svg viewBox="0 0 1110 296" width="1110" height="296" font-family="Arial">
  <defs>
    <marker id="mvA" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#b85a2b"/></marker>
    <marker id="mvB" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#336791"/></marker>
    <marker id="mvG" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#2f7d4f"/></marker>
  </defs>
  <rect x="12" y="70" width="236" height="156" rx="14" fill="#eef4fa" stroke="#336791" stroke-width="3"/>
  <text x="130" y="118" text-anchor="middle" font-size="38">🍳</text>
  <text x="130" y="160" text-anchor="middle" font-size="22" font-weight="800" fill="#245077">Same Kitchen</text>
  <text x="130" y="188" text-anchor="middle" font-size="17" fill="#555">GearService &amp; DB</text>
  <text x="130" y="212" text-anchor="middle" font-size="16" fill="#666">business rules live here</text>

  <path d="M250,118 L348,74" stroke="#336791" stroke-width="3" fill="none" marker-end="url(#mvB)"/>
  <text x="296" y="78" text-anchor="middle" font-size="16" font-weight="700" fill="#336791">data</text>
  <path d="M250,178 L348,222" stroke="#2f7d4f" stroke-width="3" fill="none" marker-end="url(#mvG)"/>
  <text x="296" y="226" text-anchor="middle" font-size="16" font-weight="700" fill="#2f7d4f">page</text>

  <rect x="356" y="12" width="336" height="122" rx="12" fill="#fff7ef" stroke="#e08a1e" stroke-width="2.5"/>
  <text x="524" y="48" text-anchor="middle" font-size="21" font-weight="800" fill="#b85a2b">📦 Meal-Kit Box (JSON)</text>
  <text x="524" y="78" text-anchor="middle" font-size="17" font-weight="700" fill="#336791" font-family="Menlo,monospace">@RestController → JSON</text>
  <text x="524" y="108" text-anchor="middle" font-size="16" fill="#555">raw ingredients sent over HTTP</text>

  <line x1="696" y1="73" x2="754" y2="73" stroke="#b85a2b" stroke-width="3" marker-end="url(#mvA)"/>

  <rect x="762" y="12" width="336" height="122" rx="12" fill="#fffaf5" stroke="#b85a2b" stroke-width="2.5"/>
  <text x="930" y="48" text-anchor="middle" font-size="21" font-weight="800" fill="#b85a2b">Client Plates the Dish</text>
  <text x="930" y="78" text-anchor="middle" font-size="17" fill="#404040">React SPA or mobile app</text>
  <text x="930" y="108" text-anchor="middle" font-size="16" fill="#555">builds the HTML on the device</text>

  <rect x="356" y="162" width="336" height="122" rx="12" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="524" y="198" text-anchor="middle" font-size="21" font-weight="800" fill="#1f6b40">🍝 Plated Meal (HTML)</text>
  <text x="524" y="228" text-anchor="middle" font-size="17" font-weight="700" fill="#1f6b40" font-family="Menlo,monospace">@Controller → HTML</text>
  <text x="524" y="258" text-anchor="middle" font-size="16" fill="#555">Model + template merged on server</text>

  <line x1="696" y1="223" x2="754" y2="223" stroke="#2f7d4f" stroke-width="3" marker-end="url(#mvG)"/>

  <rect x="762" y="162" width="336" height="122" rx="12" fill="#f1f9f4" stroke="#1f6b40" stroke-width="2.5"/>
  <text x="930" y="198" text-anchor="middle" font-size="21" font-weight="800" fill="#1f6b40">Browser Displays Now</text>
  <text x="930" y="228" text-anchor="middle" font-size="17" fill="#404040">No separate JS frontend project</text>
  <text x="930" y="258" text-anchor="middle" font-size="16" fill="#555">finished HTML arrives ready to show</text>
</svg>`;

/* SVG 2 — Đường ống Spring MVC: giống hệt bài 4.4, chỉ rẽ nhánh ở bước cuối. */
const pipelineFork = () => `<svg viewBox="0 0 1110 308" width="1110" height="308" font-family="Arial">
  <defs>
    <marker id="pfB" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#336791"/></marker>
    <marker id="pfG" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#2f7d4f"/></marker>
    <marker id="pfO" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#b85a2b"/></marker>
  </defs>
  <rect x="8" y="106" width="144" height="94" rx="11" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <text x="80" y="146" text-anchor="middle" font-size="19" font-weight="800" fill="#245077">Filters</text>
  <text x="80" y="176" text-anchor="middle" font-size="16" fill="#555">security, auth</text>

  <line x1="154" y1="153" x2="184" y2="153" stroke="#b85a2b" stroke-width="3" marker-end="url(#pfO)"/>

  <rect x="190" y="106" width="192" height="94" rx="11" fill="#fff7ef" stroke="#e08a1e" stroke-width="2.5"/>
  <text x="286" y="146" text-anchor="middle" font-size="18" font-weight="800" fill="#b85a2b">DispatcherServlet</text>
  <text x="286" y="176" text-anchor="middle" font-size="16" fill="#555">front controller</text>

  <line x1="384" y1="153" x2="414" y2="153" stroke="#b85a2b" stroke-width="3" marker-end="url(#pfO)"/>

  <rect x="420" y="106" width="174" height="94" rx="11" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <text x="507" y="146" text-anchor="middle" font-size="18" font-weight="800" fill="#245077">HandlerMapping</text>
  <text x="507" y="176" text-anchor="middle" font-size="16" fill="#555">calls your method</text>

  <path d="M16,220 L16,234 L586,234 L586,220" fill="none" stroke="#999" stroke-width="2"/>
  <text x="301" y="260" text-anchor="middle" font-size="17" font-weight="700" fill="#555">Same pipeline as Lesson 4.4 — unchanged</text>

  <path d="M594,138 L614,138 Q622,138 622,130 L622,77 Q622,69 630,69 L648,69" fill="none" stroke="#336791" stroke-width="3" marker-end="url(#pfB)"/>
  <path d="M594,168 L614,168 Q622,168 622,176 L622,229 Q622,237 630,237 L648,237" fill="none" stroke="#2f7d4f" stroke-width="3" marker-end="url(#pfG)"/>

  <rect x="654" y="14" width="238" height="110" rx="12" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <text x="773" y="46" text-anchor="middle" font-size="18" font-weight="800" fill="#245077" font-family="Menlo,monospace">@RestController</text>
  <text x="773" y="76" text-anchor="middle" font-size="17" font-weight="700" fill="#333">HttpMessageConverter</text>
  <text x="773" y="104" text-anchor="middle" font-size="16" fill="#555">Jackson writes body</text>

  <line x1="894" y1="69" x2="928" y2="69" stroke="#336791" stroke-width="3" marker-end="url(#pfB)"/>

  <rect x="934" y="22" width="166" height="94" rx="12" fill="#336791"/>
  <text x="1017" y="65" text-anchor="middle" font-size="24" font-weight="800" fill="#fff">JSON</text>
  <text x="1017" y="94" text-anchor="middle" font-size="16" fill="#dbe7f3">data response</text>

  <text x="878" y="159" text-anchor="middle" font-size="16" font-weight="800" fill="#b85a2b">ONLY THIS LAST STEP DIFFERS</text>

  <rect x="654" y="182" width="238" height="110" rx="12" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="773" y="214" text-anchor="middle" font-size="18" font-weight="800" fill="#1f6b40" font-family="Menlo,monospace">@Controller</text>
  <text x="773" y="244" text-anchor="middle" font-size="18" font-weight="700" fill="#333">ViewResolver</text>
  <text x="773" y="272" text-anchor="middle" font-size="16" fill="#555">Thymeleaf renders view</text>

  <line x1="894" y1="237" x2="928" y2="237" stroke="#2f7d4f" stroke-width="3" marker-end="url(#pfG)"/>

  <rect x="934" y="190" width="166" height="94" rx="12" fill="#2f7d4f"/>
  <text x="1017" y="233" text-anchor="middle" font-size="24" font-weight="800" fill="#fff">HTML</text>
  <text x="1017" y="262" text-anchor="middle" font-size="16" fill="#d9f2e3">rendered page</text>
</svg>`;

/* SVG 3 — Cách Model + view name gặp nhau qua ViewResolver & Thymeleaf. */
const modelAndResolver = () => `<svg viewBox="0 0 1110 340" width="1110" height="340" font-family="Arial">
  <defs>
    <marker id="mrB" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#336791"/></marker>
    <marker id="mrO" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#b85a2b"/></marker>
    <marker id="mrG" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#2f7d4f"/></marker>
  </defs>
  <rect x="10" y="14" width="286" height="148" rx="12" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <text x="153" y="44" text-anchor="middle" font-size="19" font-weight="800" fill="#245077">Model (attribute map)</text>
  <rect x="26" y="60" width="254" height="38" rx="7" fill="#fff" stroke="#b9d0e6" stroke-width="1.5"/>
  <text x="153" y="85" text-anchor="middle" font-size="16" fill="#245077" font-family="Menlo,monospace">"items" → List&lt;Gear&gt;</text>
  <rect x="26" y="108" width="254" height="38" rx="7" fill="#fff" stroke="#b9d0e6" stroke-width="1.5"/>
  <text x="153" y="133" text-anchor="middle" font-size="16" fill="#245077" font-family="Menlo,monospace">"form"  → CreateGear</text>

  <rect x="10" y="194" width="286" height="124" rx="12" fill="#fff7ef" stroke="#e08a1e" stroke-width="2.5"/>
  <text x="153" y="228" text-anchor="middle" font-size="19" font-weight="800" fill="#b85a2b">Returned view name</text>
  <rect x="26" y="246" width="254" height="48" rx="7" fill="#fff3c4" stroke="#e08a1e" stroke-width="2"/>
  <text x="153" y="277" text-anchor="middle" font-size="18" font-weight="700" fill="#7a3d12" font-family="Menlo,monospace">"admin/gear-list"</text>

  <path d="M298,88 C510,88 640,88 784,126" fill="none" stroke="#336791" stroke-width="3" marker-end="url(#mrB)"/>
  <rect x="372" y="44" width="326" height="34" rx="8" fill="#eef4fa" stroke="#c9dbec" stroke-width="1.5"/>
  <text x="535" y="67" text-anchor="middle" font-size="16" font-weight="700" fill="#245077">read in template as \${items}, \${form}</text>

  <line x1="298" y1="256" x2="334" y2="256" stroke="#b85a2b" stroke-width="3" marker-end="url(#mrO)"/>

  <rect x="340" y="170" width="404" height="154" rx="12" fill="#fffaf5" stroke="#b85a2b" stroke-width="2.5"/>
  <text x="542" y="202" text-anchor="middle" font-size="20" font-weight="800" fill="#b85a2b">ViewResolver (Thymeleaf)</text>
  <rect x="352" y="218" width="122" height="44" rx="6" fill="#eef4fa" stroke="#336791" stroke-width="1.8"/>
  <text x="413" y="246" text-anchor="middle" font-size="16" fill="#245077" font-family="Menlo,monospace">templates/</text>
  <rect x="480" y="218" width="178" height="44" rx="6" fill="#fff3c4" stroke="#e08a1e" stroke-width="2"/>
  <text x="569" y="246" text-anchor="middle" font-size="16" font-weight="700" fill="#7a3d12" font-family="Menlo,monospace">admin/gear-list</text>
  <rect x="664" y="218" width="68" height="44" rx="6" fill="#eef4fa" stroke="#336791" stroke-width="1.8"/>
  <text x="698" y="246" text-anchor="middle" font-size="16" fill="#245077" font-family="Menlo,monospace">.html</text>
  <text x="413" y="286" text-anchor="middle" font-size="16" fill="#555">prefix</text>
  <text x="569" y="286" text-anchor="middle" font-size="16" font-weight="700" fill="#b85a2b">view name</text>
  <text x="698" y="286" text-anchor="middle" font-size="16" fill="#555">suffix</text>
  <text x="542" y="312" text-anchor="middle" font-size="16" fill="#555">resolves to file in src/main/resources/</text>

  <line x1="746" y1="236" x2="786" y2="236" stroke="#2f7d4f" stroke-width="3" marker-end="url(#mrG)"/>

  <rect x="792" y="54" width="308" height="232" rx="14" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="3"/>
  <text x="946" y="92" text-anchor="middle" font-size="22" font-weight="800" fill="#1f6b40">Thymeleaf Engine</text>
  <text x="946" y="122" text-anchor="middle" font-size="17" fill="#555">merges template + Model</text>
  <rect x="812" y="144" width="268" height="122" rx="9" fill="#1e1e1e"/>
  <text x="828" y="174" font-size="16" fill="#7ee787" font-family="Menlo,monospace">HTTP 200 OK · text/html</text>
  <text x="828" y="204" font-size="16" fill="#9cdcfe" font-family="Menlo,monospace">&lt;html&gt;</text>
  <text x="848" y="230" font-size="16" fill="#d4d4d4" font-family="Menlo,monospace">&lt;li&gt;Tripod...&lt;/li&gt;</text>
  <text x="828" y="254" font-size="16" fill="#9cdcfe" font-family="Menlo,monospace">&lt;/html&gt;</text>
</svg>`;

/* SVG 4 — Auto-configuration khi thêm spring-boot-starter-thymeleaf. */
const autoConfigTree = () => `<svg viewBox="0 0 1110 272" width="1110" height="272" font-family="Arial">
  <defs>
    <marker id="acO" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#b85a2b"/></marker>
  </defs>
  <rect x="10" y="14" width="340" height="244" rx="12" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <text x="180" y="48" text-anchor="middle" font-size="20" font-weight="800" fill="#245077">1. Add one starter</text>
  <rect x="24" y="68" width="312" height="46" rx="8" fill="#1e1e1e"/>
  <text x="180" y="97" text-anchor="middle" font-size="16" fill="#ffd54f" font-family="Menlo,monospace">spring-boot-starter-thymeleaf</text>
  <text x="180" y="152" text-anchor="middle" font-size="17" fill="#333">Boot detects Thymeleaf</text>
  <text x="180" y="182" text-anchor="middle" font-size="17" fill="#333">on the classpath</text>
  <text x="180" y="224" text-anchor="middle" font-size="16" font-weight="700" fill="#245077">Zero XML or manual bean setup</text>

  <line x1="354" y1="136" x2="386" y2="136" stroke="#b85a2b" stroke-width="3" marker-end="url(#acO)"/>

  <rect x="392" y="14" width="326" height="244" rx="12" fill="#fff7ef" stroke="#e08a1e" stroke-width="2.5"/>
  <text x="555" y="48" text-anchor="middle" font-size="20" font-weight="800" fill="#b85a2b">2. Boot auto-configures</text>
  <rect x="412" y="68" width="286" height="72" rx="8" fill="#fff" stroke="#e3c9ae" stroke-width="2"/>
  <text x="555" y="95" text-anchor="middle" font-size="16" font-weight="800" fill="#b85a2b">DEFAULT PREFIX</text>
  <text x="555" y="124" text-anchor="middle" font-size="17" fill="#245077" font-family="Menlo,monospace">classpath:/templates/</text>
  <rect x="412" y="156" width="286" height="72" rx="8" fill="#fff" stroke="#e3c9ae" stroke-width="2"/>
  <text x="555" y="183" text-anchor="middle" font-size="16" font-weight="800" fill="#b85a2b">DEFAULT SUFFIX</text>
  <text x="555" y="212" text-anchor="middle" font-size="18" font-weight="700" fill="#245077" font-family="Menlo,monospace">.html</text>

  <line x1="722" y1="136" x2="754" y2="136" stroke="#b85a2b" stroke-width="3" marker-end="url(#acO)"/>

  <rect x="760" y="14" width="340" height="244" rx="12" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="930" y="48" text-anchor="middle" font-size="20" font-weight="800" fill="#1f6b40">3. Where templates live</text>
  <rect x="778" y="68" width="304" height="172" rx="8" fill="#1e1e1e"/>
  <text x="794" y="100" font-size="16" fill="#d4d4d4" font-family="Menlo,monospace">src/main/resources/</text>
  <text x="814" y="128" font-size="16" fill="#9cdcfe" font-family="Menlo,monospace">templates/</text>
  <text x="834" y="156" font-size="16" fill="#7ee787" font-family="Menlo,monospace">hello.html</text>
  <text x="834" y="184" font-size="16" fill="#9cdcfe" font-family="Menlo,monospace">admin/</text>
  <text x="854" y="212" font-size="16" fill="#ffd54f" font-family="Menlo,monospace">gear-list.html</text>
</svg>`;

/* SVG 5 — Kiến trúc dùng chung tầng GearService cho cả REST API và trang MVC. */
const sharedService = () => `<svg viewBox="0 0 1110 338" width="1110" height="338" font-family="Arial">
  <defs>
    <marker id="ssB" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="5.5" markerHeight="5.5" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#336791"/></marker>
    <marker id="ssBs" viewBox="0 0 10 10" refX="1" refY="5" markerWidth="5.5" markerHeight="5.5" orient="auto"><path d="M10,0 L0,5 L10,10 z" fill="#336791"/></marker>
    <marker id="ssG" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="5.5" markerHeight="5.5" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#2f7d4f"/></marker>
    <marker id="ssGs" viewBox="0 0 10 10" refX="1" refY="5" markerWidth="5.5" markerHeight="5.5" orient="auto"><path d="M10,0 L0,5 L10,10 z" fill="#2f7d4f"/></marker>
    <marker id="ssO" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#b85a2b"/></marker>
  </defs>
  <rect x="60" y="10" width="390" height="58" rx="10" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <text x="255" y="46" text-anchor="middle" font-size="20" font-weight="800" fill="#245077">React Web / Mobile Client</text>

  <rect x="660" y="10" width="390" height="58" rx="10" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="855" y="46" text-anchor="middle" font-size="20" font-weight="800" fill="#1f6b40">Staff Browser (Back Office)</text>

  <line x1="255" y1="73" x2="255" y2="113" stroke="#336791" stroke-width="2.5" marker-start="url(#ssBs)" marker-end="url(#ssB)"/>
  <text x="272" y="99" font-size="16" font-weight="700" fill="#336791">HTTP ↔ JSON</text>

  <line x1="855" y1="73" x2="855" y2="113" stroke="#2f7d4f" stroke-width="2.5" marker-start="url(#ssGs)" marker-end="url(#ssG)"/>
  <text x="872" y="99" font-size="16" font-weight="700" fill="#2f7d4f">HTTP ↔ HTML</text>

  <rect x="60" y="118" width="390" height="80" rx="12" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <text x="255" y="151" text-anchor="middle" font-size="20" font-weight="800" fill="#245077" font-family="Menlo,monospace">GearRestController</text>
  <text x="255" y="180" text-anchor="middle" font-size="17" fill="#555">@RestController · Milestone 5 API</text>

  <rect x="660" y="118" width="390" height="80" rx="12" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="855" y="151" text-anchor="middle" font-size="20" font-weight="800" fill="#1f6b40" font-family="Menlo,monospace">AdminGearController</text>
  <text x="855" y="180" text-anchor="middle" font-size="17" fill="#555">@Controller · returns "admin/gear-list"</text>

  <path d="M255,198 L255,218 L460,218 L460,238" fill="none" stroke="#b85a2b" stroke-width="3" marker-end="url(#ssO)"/>
  <path d="M855,198 L855,218 L650,218 L650,238" fill="none" stroke="#b85a2b" stroke-width="3" marker-end="url(#ssO)"/>

  <rect x="130" y="244" width="850" height="86" rx="14" fill="#fff7ef" stroke="#e08a1e" stroke-width="3.5"/>
  <text x="555" y="279" text-anchor="middle" font-size="23" font-weight="800" fill="#b85a2b">GearService — ONE shared service layer</text>
  <text x="555" y="311" text-anchor="middle" font-size="17" fill="#404040">gears.list(null, 0) · same business rules, validation &amp; database access</text>
</svg>`;

/* SVG 6 — Phương trình annotation: @RestController = @Controller + @ResponseBody. */
const annotationEq = () => `<svg viewBox="0 0 1110 108" width="1110" height="108" font-family="Arial">
  <rect x="20" y="12" width="295" height="84" rx="12" fill="#eef4fa" stroke="#336791" stroke-width="3"/>
  <text x="167" y="48" text-anchor="middle" font-size="22" font-weight="800" fill="#245077" font-family="Menlo,monospace">@RestController</text>
  <text x="167" y="78" text-anchor="middle" font-size="16" fill="#555">returns data directly in body</text>

  <text x="358" y="66" text-anchor="middle" font-size="38" font-weight="800" fill="#404040">=</text>

  <rect x="402" y="12" width="286" height="84" rx="12" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="3"/>
  <text x="545" y="48" text-anchor="middle" font-size="22" font-weight="800" fill="#1f6b40" font-family="Menlo,monospace">@Controller</text>
  <text x="545" y="78" text-anchor="middle" font-size="16" fill="#555">resolves logical view names</text>

  <text x="730" y="66" text-anchor="middle" font-size="38" font-weight="800" fill="#e08a1e">+</text>

  <rect x="772" y="12" width="318" height="84" rx="12" fill="#fff7ef" stroke="#e08a1e" stroke-width="3"/>
  <text x="931" y="48" text-anchor="middle" font-size="22" font-weight="800" fill="#b85a2b" font-family="Menlo,monospace">@ResponseBody</text>
  <text x="931" y="78" text-anchor="middle" font-size="16" fill="#555">bypasses ViewResolver (writes body)</text>
</svg>`;

/* SVG 7 — Cây chẩn đoán lỗi khi mở trang trong trình duyệt. */
const debugTree = () => `<svg viewBox="0 0 1110 318" width="1110" height="318" font-family="Arial">
  <defs>
    <marker id="dtO" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#b85a2b"/></marker>
    <marker id="dtR" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#c0392b"/></marker>
    <marker id="dtG" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#2f7d4f"/></marker>
  </defs>
  <rect x="10" y="108" width="234" height="100" rx="12" fill="#fffaf5" stroke="#b85a2b" stroke-width="3"/>
  <text x="127" y="150" text-anchor="middle" font-size="20" font-weight="800" fill="#b85a2b">GET /admin/gear</text>
  <text x="127" y="182" text-anchor="middle" font-size="18" fill="#555">What came back?</text>

  <path d="M246,136 L312,56" stroke="#c0392b" stroke-width="3" fill="none" marker-end="url(#dtR)"/>
  <path d="M246,158 L312,158" stroke="#b85a2b" stroke-width="3" fill="none" marker-end="url(#dtO)"/>
  <path d="M246,180 L312,262" stroke="#2f7d4f" stroke-width="3" fill="none" marker-end="url(#dtG)"/>

  <rect x="318" y="10" width="400" height="88" rx="10" fill="#fdf0ee" stroke="#c0392b" stroke-width="2.5"/>
  <text x="518" y="44" text-anchor="middle" font-size="17" font-weight="800" fill="#a52a1d">200 OK · plain text "admin/gear-list"</text>
  <text x="518" y="74" text-anchor="middle" font-size="16" fill="#555">page literally shows its own view name</text>

  <line x1="720" y1="54" x2="756" y2="54" stroke="#c0392b" stroke-width="3" marker-end="url(#dtR)"/>

  <rect x="762" y="10" width="338" height="88" rx="10" fill="#fdf0ee" stroke="#c0392b" stroke-width="2.5"/>
  <text x="931" y="44" text-anchor="middle" font-size="18" font-weight="800" fill="#a52a1d">Cause: @RestController</text>
  <text x="931" y="74" text-anchor="middle" font-size="17" fill="#333">Fix: change to @Controller</text>

  <rect x="318" y="114" width="400" height="88" rx="10" fill="#fff7ef" stroke="#e08a1e" stroke-width="2.5"/>
  <text x="518" y="148" text-anchor="middle" font-size="17" font-weight="800" fill="#b85a2b">500 Error · TemplateInputException</text>
  <text x="518" y="178" text-anchor="middle" font-size="16" fill="#555">Error resolving template [admin/gear-lst]</text>

  <line x1="720" y1="158" x2="756" y2="158" stroke="#b85a2b" stroke-width="3" marker-end="url(#dtO)"/>

  <rect x="762" y="114" width="338" height="88" rx="10" fill="#fff7ef" stroke="#e08a1e" stroke-width="2.5"/>
  <text x="931" y="148" text-anchor="middle" font-size="18" font-weight="800" fill="#b85a2b">Cause: typo or missing file</text>
  <text x="931" y="178" text-anchor="middle" font-size="17" fill="#333">Fix: check templates/&lt;name&gt;.html</text>

  <rect x="318" y="218" width="400" height="88" rx="10" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="518" y="252" text-anchor="middle" font-size="17" font-weight="800" fill="#1f6b40">200 OK · rendered HTML page</text>
  <text x="518" y="282" text-anchor="middle" font-size="16" fill="#555">heading, table &amp; Model values appear</text>

  <line x1="720" y1="262" x2="756" y2="262" stroke="#2f7d4f" stroke-width="3" marker-end="url(#dtG)"/>

  <rect x="762" y="218" width="338" height="88" rx="10" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="931" y="252" text-anchor="middle" font-size="18" font-weight="800" fill="#1f6b40">Pipeline succeeded!</text>
  <text x="931" y="282" text-anchor="middle" font-size="17" fill="#333">ViewResolver + Thymeleaf worked</text>
</svg>`;

/* SVG 8 — Kiến trúc lai trong dự án khoá học: REST API (mốc 13, 22) + Thymeleaf (mốc 20) trong 1 app. */
const hybridProject = () => `<svg viewBox="0 0 1110 312" width="1110" height="312" font-family="Arial">
  <defs>
    <marker id="hpB" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="5.5" markerHeight="5.5" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#336791"/></marker>
    <marker id="hpBs" viewBox="0 0 10 10" refX="1" refY="5" markerWidth="5.5" markerHeight="5.5" orient="auto"><path d="M10,0 L0,5 L10,10 z" fill="#336791"/></marker>
    <marker id="hpG" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="5.5" markerHeight="5.5" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#2f7d4f"/></marker>
    <marker id="hpGs" viewBox="0 0 10 10" refX="1" refY="5" markerWidth="5.5" markerHeight="5.5" orient="auto"><path d="M10,0 L0,5 L10,10 z" fill="#2f7d4f"/></marker>
    <marker id="hpO" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#b85a2b"/></marker>
  </defs>
  <rect x="20" y="12" width="400" height="118" rx="12" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <text x="220" y="46" text-anchor="middle" font-size="21" font-weight="800" fill="#245077">Public &amp; Member UI</text>
  <text x="220" y="76" text-anchor="middle" font-size="18" fill="#404040">React SPA · Mobile App</text>
  <text x="220" y="106" text-anchor="middle" font-size="16" fill="#555">Tokens, refresh &amp; CORS (Chapter 21)</text>

  <rect x="690" y="12" width="400" height="118" rx="12" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="890" y="46" text-anchor="middle" font-size="21" font-weight="800" fill="#1f6b40">Staff Back Office</text>
  <text x="890" y="76" text-anchor="middle" font-size="18" fill="#404040">Admin browser screens &amp; forms</text>
  <text x="890" y="106" text-anchor="middle" font-size="16" fill="#555">Session cookie + form login + CSRF</text>

  <line x1="220" y1="135" x2="220" y2="179" stroke="#336791" stroke-width="2.5" marker-start="url(#hpBs)" marker-end="url(#hpB)"/>
  <text x="236" y="162" font-size="16" font-weight="700" fill="#336791">JSON API · Milestones 13 &amp; 22</text>

  <line x1="890" y1="135" x2="890" y2="179" stroke="#2f7d4f" stroke-width="2.5" marker-start="url(#hpGs)" marker-end="url(#hpG)"/>
  <text x="906" y="162" font-size="16" font-weight="700" fill="#2f7d4f">HTML · Milestone 20</text>

  <rect x="20" y="184" width="1070" height="116" rx="14" fill="#fff7ef" stroke="#e08a1e" stroke-width="3"/>
  <text x="555" y="218" text-anchor="middle" font-size="22" font-weight="800" fill="#b85a2b">ONE Spring Boot Application</text>

  <rect x="42" y="234" width="316" height="50" rx="9" fill="#eef4fa" stroke="#336791" stroke-width="2"/>
  <text x="200" y="265" text-anchor="middle" font-size="17" font-weight="800" fill="#245077">@RestController (REST API)</text>

  <line x1="362" y1="259" x2="392" y2="259" stroke="#b85a2b" stroke-width="3" marker-end="url(#hpO)"/>

  <rect x="398" y="234" width="314" height="50" rx="9" fill="#fff" stroke="#b85a2b" stroke-width="2.5"/>
  <text x="555" y="265" text-anchor="middle" font-size="17" font-weight="800" fill="#b85a2b">Shared Services + Database</text>

  <line x1="748" y1="259" x2="718" y2="259" stroke="#b85a2b" stroke-width="3" marker-end="url(#hpO)"/>

  <rect x="752" y="234" width="316" height="50" rx="9" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2"/>
  <text x="910" y="265" text-anchor="middle" font-size="17" font-weight="800" fill="#1f6b40">@Controller (Thymeleaf)</text>
</svg>`;

/* Icon nét mảnh dùng cho thẻ icards. */
const icoDoc = iconSvg('<path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/><line x1="8" y1="13" x2="16" y2="13"/><line x1="8" y1="17" x2="13" y2="17"/>', '#336791');
const icoMap = iconSvg('<rect x="3" y="4" width="18" height="16" rx="2"/><line x1="3" y1="10" x2="21" y2="10"/><line x1="10" y1="10" x2="10" y2="20"/>', '#2f7d4f');
const icoWarn = iconSvg('<path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"/><line x1="12" y1="9" x2="12" y2="13"/><line x1="12" y1="17" x2="12.01" y2="17"/>', '#c0392b');
const icoScale = iconSvg('<path d="M12 3v18"/><path d="M5 7h14"/><path d="M3 14l2-7 2 7a2 2 0 0 1-4 0z"/><path d="M17 14l2-7 2 7a2 2 0 0 1-4 0z"/>', '#b85a2b');
const icoTag = iconSvg('<path d="M20.59 13.41l-7.17 7.17a2 2 0 0 1-2.83 0L2 12V2h10l8.59 8.59a2 2 0 0 1 0 2.82z"/><line x1="7" y1="7" x2="7.01" y2="7"/>', '#e08a1e');
const icoSearch = iconSvg('<circle cx="11" cy="11" r="7"/><line x1="21" y1="21" x2="16.65" y2="16.65"/>', '#2f7d4f');
const icoSend = iconSvg('<line x1="22" y1="2" x2="11" y2="13"/><polygon points="22 2 15 22 11 13 2 9 22 2"/>', '#b85a2b');

export const slides = lamDeck({ chuong: 'Chapter 19 — Server-rendered pages', bai: '19.1' }, [
  {
    cover: true,
    t: 'Spring MVC returning views:<br>@Controller, Model<br>&amp; the ViewResolver',
    sub: 'Same DispatcherServlet, different last step —<br>rendering HTML on the server with Thymeleaf.',
  },

  {
    t: 'What you will get from this lesson',
    giua: true,
    body: `
${icards([
  [icoDoc, 'Server-rendered HTML', 'How a <b>@Controller</b> fills a <b>Model</b> and returns a logical view name for Thymeleaf to render.'],
  [icoMap, 'Same MVC pipeline', 'Why request handling is identical to REST controllers until the final step (ViewResolver vs Jackson).'],
  [icoWarn, 'Two classic bugs', 'Spot <code class="i">@RestController</code> printing plain text and typos throwing <code class="i">TemplateInputException</code>.'],
  [icoScale, 'When to pick SSR', 'Decide cleanly between Thymeleaf pages, React SPA + API, or combining both in one Spring Boot app.'],
], 2, { fs: 20 })}
${box('Context', 'Until now every controller returned JSON for React or mobile apps. Server-rendered pages power classic Java web courses (HSF302, PRJ301 with JSP) and internal back offices that need <b>no separate frontend project</b>.', 'lam')}`,
  },

  {
    t: 'Everyday example first: meal-kit box vs plated dish',
    body: `
${mealVsKit()}
<p style="font-size:23px;margin:0">Both orders are cooked in the <b>exact same kitchen</b> (${c('GearService')}). The only difference is whether the kitchen ships raw ingredients (JSON) or plates the finished dish itself (HTML).</p>
${two(
  box('REST API (@RestController)', 'Sends structured data so a React or mobile client can build the UI.', 'lam'),
  box('Server-rendered (@Controller)', 'Merges data with an HTML template on the server — one project to deploy.', 'xanh'),
)}`,
  },

  {
    t: 'Same DispatcherServlet, different last step',
    body: `
${pipelineFork()}
${two(
  box('@RestController → data', 'Return value goes to an <b>HTTP message converter</b> (Jackson ⇒ JSON) and is written directly to the HTTP body.', 'lam'),
  box('@Controller → view', 'A returned <code class="i">String</code> is handed to the <b>ViewResolver</b>, which finds <code class="i">templates/&lt;name&gt;.html</code> for Thymeleaf.', 'xanh'),
)}`,
  },

  {
    t: 'A page controller: AdminGearController',
    body: `
${java(`@Controller
class AdminGearController {
    private final GearService gears; // same service the REST API uses
    AdminGearController(GearService gears) { this.gears = gears; }

    @GetMapping("/admin/gear")
    String list(Model model) {
        model.addAttribute("items", gears.list(null, 0).items());
        if (!model.containsAttribute("form"))
            model.addAttribute("form", new CreateGear("", ""));
        return "admin/gear-list";    // -> templates/admin/gear-list.html
    }
}`, { sm: true, hl: [1, 7, 8, 11] })}
${two(
  box('1 · Shared service', 'Calls the <b>same</b> <code class="i">GearService</code> as the REST API (Milestone 5) — business rules are never copied into the web layer.', 'xanh'),
  box('2 · Model = attribute map', 'Whatever you add under <code class="i">"items"</code> becomes <code class="i">\${items}</code> in the Thymeleaf template (Lesson 19.2).', 'lam'),
)}`,
  },

  {
    t: 'How Model, view name & ViewResolver meet',
    body: `
${modelAndResolver()}
${box('Key mental model', 'The controller never concatenates HTML strings. It puts Java objects into <b>Model</b> and returns a short logical name (<code class="i">"admin/gear-list"</code>); <b>ViewResolver + Thymeleaf</b> turn both into the HTML response.', 'lam')}`,
  },

  {
    t: 'Auto-configuration: one starter is enough',
    body: `
${autoConfigTree()}
${two(
  box('Return String + Model parameter', 'Standard style: Spring injects a <code class="i">Model</code> map, you call <code class="i">addAttribute</code>, and return the logical view name.', 'lam'),
  box('Or return ModelAndView', 'A <code class="i">@Controller</code> method can also return a <code class="i">ModelAndView</code> object that bundles both the view name and attributes.', 'xanh'),
)}`,
  },

  {
    t: 'One service layer, two front doors',
    body: `
${sharedService()}
${box('No duplicated business rules', 'Whether a request enters through <code class="i">@RestController</code> (JSON) or <code class="i">@Controller</code> (Thymeleaf HTML), both call the exact same <code class="i">GearService</code>. Change a rule once, and both web layers obey it.', 'xanh')}`,
  },

  {
    t: '@Controller vs @RestController vs @ResponseBody',
    body: `
${annotationEq()}
${bang(
  ['Aspect', '@Controller', '@RestController'],
  [
    ['Composition', 'Web controller bean only', '<code class="i">@Controller</code> + <code class="i">@ResponseBody</code>'],
    ['Returned String', 'Logical <b>view name</b> → ViewResolver', 'Raw <b>HTTP body</b> → MessageConverter'],
    ['Typical response', 'Rendered HTML (<code class="i">text/html</code>)', 'JSON or plain text'],
    ['Per-method override', 'Add <code class="i">@ResponseBody</code> on one method to return JSON', 'Every method writes to the body'],
  ],
  { crit: true, co: 19 },
)}
${box('Remember @ResponseBody', '<code class="i">@ResponseBody</code> tells Spring MVC: <b>write the return value straight into the HTTP response body instead of resolving a view</b>.', 'lam')}`,
  },

  {
    t: 'Mistake 1: @RestController on a page controller',
    body: `
${runJava(`@RestController
class MistakeRest {
    @GetMapping("/admin/mistake/rest")
    String page() { return "admin/gear-list"; } // BODY, not a view name!
}`, `$ curl -s -b cookies localhost:8090/admin/mistake/rest
admin/gear-list`, { sm: true, hl: [1, 4], hlOut: [2] })}
${vsd(
  `<p style="font-size:19px;margin:0"><b>Silent failure (HTTP 200 OK)</b></p><p style="font-size:19px;margin:6px 0 0">Because <code class="i">@RestController</code> adds <code class="i">@ResponseBody</code>, Spring sends <code class="i">"admin/gear-list"</code> as plain text. No error in logs — the page simply prints its own name.</p>`,
  `<p style="font-size:19px;margin:0"><b>One-line fix</b></p><p style="font-size:19px;margin:6px 0 0">Change <code class="i">@RestController</code> to <code class="i">@Controller</code>. Now the returned string goes to the <b>ViewResolver</b> and renders <code class="i">templates/admin/gear-list.html</code>.</p>`,
  '✗ What happens with @RestController',
  '✓ Fix with @Controller',
)}`,
  },

  {
    t: 'Mistake 2: a typo in the view name',
    body: `
${runJava(`@Controller
class MistakeView {
    @GetMapping("/admin/mistake/missing")
    String page() { return "admin/gear-lst"; } // typo: missing 'i'
}`, `$ curl -s -o /dev/null -w "%{http_code}" -b cookies localhost:8090/admin/mistake/missing
500
# in log:
TemplateInputException: Error resolving template [admin/gear-lst]`, { sm: true, hl: [4], hlOut: [2, 4] })}
${two(
  box('Fails only at runtime', 'A misspelled view name is a valid Java <code class="i">String</code>: the project compiles, boots up cleanly, and crashes with <b>HTTP 500</b> on the first request.', 'do2'),
  box('How to catch both mistakes', 'The Java compiler catches <b>neither</b> Mistake 1 nor Mistake 2. Write an automated <b>page test</b> (Lesson 19.6 lab) to verify rendered views before deploy.', 'xanh'),
)}`,
  },

  {
    t: 'Debugging guide: read the response first',
    body: `
${debugTree()}
${box('Fast diagnosis habit', 'Before digging into templates or CSS, check the HTTP status and raw body with <code class="i">curl</code> or browser DevTools — <b>200 + view name</b> means <code class="i">@RestController</code>; <b>500 + TemplateInputException</b> means a missing or misspelled template.', 'lam')}`,
  },

  {
    t: 'When server-rendered pages are the better choice',
    giua: true,
    body: `
${bang(
  ['Criterion', 'Thymeleaf (server)', 'React SPA + API'],
  [
    ['Projects to build &amp; deploy', '<b>One</b>', 'Two (or one with a build step)'],
    ['Authentication', 'Session cookie + form login + CSRF, <b>built into Spring Security</b>', 'Tokens, refresh, CORS (Chapter 21)'],
    ['Good for', 'Admin &amp; staff screens, forms, reports, SEO-friendly public pages', 'Rich interactive apps, mobile + web sharing one API'],
    ['Weak at', 'Very interactive screens (drag &amp; drop, live updates)', 'Simple CRUD screens that now need a whole second project'],
  ],
  { crit: true, co: 20 },
)}
${box('Practical rule', 'If you only need internal admin CRUD screens, forms, or reports, <b>Thymeleaf saves you from building and deploying a second frontend repo</b>.', 'xanh')}`,
  },

  {
    t: 'Using both in your course project',
    body: `
${hybridProject()}
${two(
  box('Public & member experience', 'Served through the <b>REST API</b> (Milestones 13 &amp; 22) so web and mobile clients share one JSON contract.', 'lam'),
  box('Staff back office', 'Built with <b>Thymeleaf</b> inside the same Spring Boot app (Milestone 20) — reusing the exact same services and security.', 'xanh'),
)}`,
  },

  {
    t: 'Practice (10 minutes): see both mistakes yourself',
    giua: true,
    body: `
<p style="margin:0">Run all three cases locally so you recognise each response shape in seconds:</p>
${steps([
  `Add ${c('spring-boot-starter-thymeleaf')} to your project and create ${c('src/main/resources/templates/hello.html')} containing one heading.`,
  `Write a ${c('@Controller')} method that returns ${c('"hello"')}; open the URL in your browser and confirm the HTML heading renders.`,
  `Change the annotation to ${c('@RestController')} and reload. Then change it back to ${c('@Controller')} and misspell the view name. Note what each error looks like.`,
])}
${two(
  box('What you should observe', '1) <code class="i">@Controller</code> + <code class="i">"hello"</code> → rendered heading · 2) <code class="i">@RestController</code> → plain text <code class="i">hello</code> · 3) typo → HTTP 500 + <code class="i">TemplateInputException</code>.', 'lam'),
  box('Done when', 'You can tell, <b>from the response alone</b>, whether a controller returned data or a view, and you have seen <code class="i">TemplateInputException</code> once.', 'xanh'),
)}`,
  },

  {
    t: 'What interviewers ask & key terms',
    body: `
${two(
  box('🎤 Q1: @Controller vs @RestController?', '<code class="i">@RestController</code> adds <code class="i">@ResponseBody</code> to every method so return values go through a message converter to the HTTP body. <code class="i">@Controller</code> returns view names (or <code class="i">ModelAndView</code>) resolved by a <b>ViewResolver</b>.', 'lam'),
  box('🎤 Q2: What is a ViewResolver?', 'The component that maps a logical view name to a template. With Thymeleaf on the classpath, Spring Boot configures prefix <code class="i">classpath:/templates/</code> and suffix <code class="i">.html</code>.', ''),
)}
${icards([
  [icoTag, 'View name', 'The logical name a <code class="i">@Controller</code> returns; ViewResolver turns it into a template path.'],
  [icoMap, 'Model', 'A map of attributes the controller fills and the template reads (<code class="i">\${items}</code>).'],
  [icoSearch, 'ViewResolver', 'Maps logical view names to templates (Thymeleaf: <code class="i">templates/&lt;name&gt;.html</code>).'],
  [icoSend, '@ResponseBody', 'Writes the return value to the HTTP body instead of resolving a view.'],
], 2, { fs: 18 })}`,
  },

  {
    t: 'Check yourself',
    to: true,
    giua: true,
    body: `
<ol>
<li>Which step of the MVC pipeline differs between ${c('@RestController')} and ${c('@Controller')}?</li>
<li>Browser prints ${c('admin/gear-list')} with HTTP 200 — what mistake caused it?</li>
<li>Why does a misspelled view name compile and boot cleanly, and how do you catch it?</li>
</ol>
${box('Answers', '<b>1)</b> Only the <b>last step</b>: <code class="i">@RestController</code> uses <code class="i">HttpMessageConverter</code> (Jackson → JSON); <code class="i">@Controller</code> uses <code class="i">ViewResolver</code> + Thymeleaf.<br><b>2)</b> The class used <code class="i">@RestController</code> (which adds <code class="i">@ResponseBody</code>) instead of <code class="i">@Controller</code>.<br><b>3)</b> View names are plain Java strings checked only at runtime; write a <b>page test</b> (Lab 19.6) to catch typos automatically.', 'xanh')}`,
  },

  {
    t: 'Summary',
    to: true,
    giua: true,
    body: `
<ul>
<li><b>${c('@Controller')}</b> fills <b>Model</b> and returns a view name → ${c('templates/<name>.html')}</li>
<li><b>${c('@RestController')}</b> = ${c('@Controller')} + ${c('@ResponseBody')} (sends string as body)</li>
<li>Page controllers call the <b>same service layer</b> as your REST API</li>
<li>Thymeleaf fits admin screens &amp; forms — or pairs with a REST API in one app</li>
<li>Next: <b>19.2 — Thymeleaf templates</b>: reading ${c('${items}')} in HTML</li>
</ul>
${box('Official reference', 'Spring Framework docs — Annotated controllers<br><b>docs.spring.io/spring-framework/reference/web/webmvc/mvc-controller.html</b>', 'lam')}`,
  },
]);
