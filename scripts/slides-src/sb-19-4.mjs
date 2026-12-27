/**
 * sb-19-4 — Spring Boot · Chapter 19 · Lesson 19.4 "Layouts, fragments and static resources" (slide EN, kiểu FU).
 * Nguồn: ngu-canh/bai-web.html (Chapter 19 · Server-rendered pages · 19.4).
 * Mã & output curl lấy nguyên từ bài web (chạy thật trên localhost:8090/admin/gear).
 */
import { lamDeck, xml, term, bang, two, box, cards, icards, iconSvg, steps, kw, vsd, c } from './_sb-chung.mjs';

export const deck = {
  key: 'sb-19-4',
  code: 'SB 19.4',
  title: 'Layouts, fragments and static resources',
  sub: 'th:fragment · th:replace vs th:insert · CSRF in fragments · static/',
};

/* SVG 1 — Copy-paste trên nhiều trang vs 1 file fragment dùng chung. */
const copyVsFrag = () => `<svg viewBox="0 0 1110 250" width="1110" height="250" font-family="Arial">
  <defs><marker id="sbArr1" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#2f7d4f"/></marker></defs>
  <rect x="6" y="6" width="510" height="238" rx="14" fill="#fdf0ee" stroke="#c0392b" stroke-width="2.5"/>
  <text x="261" y="36" text-anchor="middle" font-size="21" font-weight="800" fill="#a52a1d">Without fragments: copy-pasted everywhere</text>
  <g>
    <rect x="28" y="54" width="142" height="136" rx="8" fill="#fff" stroke="#c0392b" stroke-width="2"/>
    <rect x="34" y="60" width="130" height="40" rx="5" fill="#ffe4cc" stroke="#e08a1e" stroke-width="1.5"/>
    <text x="99" y="86" text-anchor="middle" font-size="16" font-weight="700" fill="#b85a2b">header + nav</text>
    <text x="99" y="138" text-anchor="middle" font-size="16" font-weight="700" fill="#404040">gear-list</text>
    <text x="99" y="164" text-anchor="middle" font-size="16" fill="#777">page 1</text>
  </g>
  <g>
    <rect x="190" y="54" width="142" height="136" rx="8" fill="#fff" stroke="#c0392b" stroke-width="2"/>
    <rect x="196" y="60" width="130" height="40" rx="5" fill="#ffe4cc" stroke="#e08a1e" stroke-width="1.5"/>
    <text x="261" y="86" text-anchor="middle" font-size="16" font-weight="700" fill="#b85a2b">header + nav</text>
    <text x="261" y="138" text-anchor="middle" font-size="16" font-weight="700" fill="#404040">loan-list</text>
    <text x="261" y="164" text-anchor="middle" font-size="16" fill="#777">page 2</text>
  </g>
  <g>
    <rect x="352" y="54" width="142" height="136" rx="8" fill="#fff" stroke="#c0392b" stroke-width="2"/>
    <rect x="358" y="60" width="130" height="40" rx="5" fill="#fadbd8" stroke="#c0392b" stroke-width="1.5"/>
    <text x="423" y="86" text-anchor="middle" font-size="16" font-weight="800" fill="#a52a1d">old link!</text>
    <text x="423" y="138" text-anchor="middle" font-size="16" font-weight="700" fill="#404040">members</text>
    <text x="423" y="164" text-anchor="middle" font-size="16" fill="#777">page 3</text>
  </g>
  <text x="261" y="224" text-anchor="middle" font-size="17" font-weight="700" fill="#a52a1d">Edit 1 menu link = edit every file (easy to miss one)</text>

  <path d="M528,125 L566,125" stroke="#404040" stroke-width="4"/><path d="M562,115 L580,125 L562,135 z" fill="#404040"/>

  <rect x="588" y="6" width="516" height="238" rx="14" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="846" y="36" text-anchor="middle" font-size="21" font-weight="800" fill="#1f6b40">With fragments: one file owns the header</text>
  <rect x="610" y="68" width="194" height="114" rx="10" fill="#fff7ef" stroke="#e08a1e" stroke-width="2.5"/>
  <text x="707" y="99" text-anchor="middle" font-size="18" font-weight="800" fill="#b85a2b">layout.html</text>
  <text x="707" y="128" text-anchor="middle" font-size="16" font-family="Menlo,monospace" fill="#245077">header(title)</text>
  <text x="707" y="158" text-anchor="middle" font-size="16" fill="#555">nav · h1 · logout</text>

  <line x1="806" y1="108" x2="872" y2="78" stroke="#2f7d4f" stroke-width="2.5" marker-end="url(#sbArr1)"/>
  <line x1="806" y1="125" x2="872" y2="125" stroke="#2f7d4f" stroke-width="2.5" marker-end="url(#sbArr1)"/>
  <line x1="806" y1="142" x2="872" y2="172" stroke="#2f7d4f" stroke-width="2.5" marker-end="url(#sbArr1)"/>

  <rect x="878" y="56" width="204" height="40" rx="8" fill="#fff" stroke="#2f7d4f" stroke-width="2"/>
  <text x="980" y="82" text-anchor="middle" font-size="16" font-family="Menlo,monospace" font-weight="700" fill="#262626">gear-list.html</text>
  <rect x="878" y="105" width="204" height="40" rx="8" fill="#fff" stroke="#2f7d4f" stroke-width="2"/>
  <text x="980" y="131" text-anchor="middle" font-size="16" font-family="Menlo,monospace" font-weight="700" fill="#262626">loan-list.html</text>
  <rect x="878" y="154" width="204" height="40" rx="8" fill="#fff" stroke="#2f7d4f" stroke-width="2"/>
  <text x="980" y="180" text-anchor="middle" font-size="16" font-family="Menlo,monospace" font-weight="700" fill="#262626">member-list.html</text>
  <text x="846" y="224" text-anchor="middle" font-size="17" font-weight="700" fill="#1f6b40">Change the menu once → every page updates</text>
</svg>`;

/* SVG 2 — Giải phẫu biểu thức fragment ~{fragments/layout :: header('Club gear')}. */
const fragExpr = () => `<svg viewBox="0 0 1110 218" width="1110" height="218" font-family="Arial">
  <defs><marker id="sbArr2" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#b85a2b"/></marker></defs>
  <rect x="10" y="10" width="165" height="56" rx="10" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <text x="92" y="46" text-anchor="middle" font-size="22" font-weight="800" font-family="Menlo,monospace" fill="#245077">~{ … }</text>

  <rect x="195" y="10" width="310" height="56" rx="10" fill="#fff7ef" stroke="#e08a1e" stroke-width="2.5"/>
  <text x="350" y="46" text-anchor="middle" font-size="21" font-weight="800" font-family="Menlo,monospace" fill="#b85a2b">fragments/layout</text>

  <rect x="525" y="10" width="120" height="56" rx="10" fill="#f3f0ea" stroke="#8a8a8a" stroke-width="2.5"/>
  <text x="585" y="47" text-anchor="middle" font-size="24" font-weight="800" font-family="Menlo,monospace" fill="#404040">::</text>

  <rect x="665" y="10" width="435" height="56" rx="10" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="882" y="46" text-anchor="middle" font-size="21" font-weight="800" font-family="Menlo,monospace" fill="#1f6b40">header('Club gear')</text>

  <line x1="92" y1="68" x2="92" y2="104" stroke="#b85a2b" stroke-width="2.5" marker-end="url(#sbArr2)"/>
  <line x1="350" y1="68" x2="350" y2="104" stroke="#b85a2b" stroke-width="2.5" marker-end="url(#sbArr2)"/>
  <line x1="585" y1="68" x2="585" y2="104" stroke="#b85a2b" stroke-width="2.5" marker-end="url(#sbArr2)"/>
  <line x1="882" y1="68" x2="882" y2="104" stroke="#b85a2b" stroke-width="2.5" marker-end="url(#sbArr2)"/>

  <rect x="10" y="108" width="175" height="100" rx="10" fill="#eef4fa" stroke="#336791" stroke-width="2"/>
  <text x="97" y="136" text-anchor="middle" font-size="17" font-weight="800" fill="#245077">Fragment expr</text>
  <text x="97" y="164" text-anchor="middle" font-size="16" fill="#555">wraps a template</text>
  <text x="97" y="188" text-anchor="middle" font-size="16" fill="#555">fragment lookup</text>

  <rect x="200" y="108" width="300" height="100" rx="10" fill="#fff7ef" stroke="#e08a1e" stroke-width="2"/>
  <text x="350" y="136" text-anchor="middle" font-size="17" font-weight="800" fill="#b85a2b">Template file path</text>
  <text x="350" y="164" text-anchor="middle" font-size="16" fill="#555">relative to templates/</text>
  <text x="350" y="188" text-anchor="middle" font-size="16" fill="#555">.html suffix is implied</text>

  <rect x="515" y="108" width="140" height="100" rx="10" fill="#f9f7f4" stroke="#8a8a8a" stroke-width="2"/>
  <text x="585" y="136" text-anchor="middle" font-size="17" font-weight="800" fill="#404040">Separator</text>
  <text x="585" y="166" text-anchor="middle" font-size="16" fill="#555">file :: name</text>
  <text x="585" y="190" text-anchor="middle" font-size="16" fill="#555">pick 1 piece</text>

  <rect x="670" y="108" width="430" height="100" rx="10" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2"/>
  <text x="885" y="136" text-anchor="middle" font-size="17" font-weight="800" fill="#1f6b40">Fragment name + argument</text>
  <text x="885" y="164" text-anchor="middle" font-size="16" fill="#555">matches th:fragment="header(title)"</text>
  <text x="885" y="188" text-anchor="middle" font-size="16" fill="#555">binds title = 'Club gear'</text>
</svg>`;

/* SVG 3 — So sánh DOM của th:replace vs th:insert. */
const replaceVsInsert = () => `<svg viewBox="0 0 1110 295" width="1110" height="295" font-family="Arial">
  <defs><marker id="sbArr3" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#404040"/></marker></defs>
  <rect x="10" y="6" width="1090" height="50" rx="10" fill="#fff7ef" stroke="#e08a1e" stroke-width="2.5"/>
  <text x="555" y="38" text-anchor="middle" font-size="18" font-weight="700" font-family="Menlo,monospace" fill="#b85a2b">Fragment:  &lt;header th:fragment="header"&gt;&lt;nav&gt;…&lt;/nav&gt;&lt;/header&gt;</text>

  <rect x="10" y="70" width="535" height="218" rx="12" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="277" y="100" text-anchor="middle" font-size="21" font-weight="800" fill="#1f6b40">th:replace — removes host tag</text>
  <rect x="28" y="114" width="499" height="44" rx="8" fill="#fff" stroke="#9fd0b2" stroke-width="2"/>
  <text x="277" y="142" text-anchor="middle" font-size="16" font-family="Menlo,monospace" fill="#262626">&lt;header th:replace="~{layout :: header}"&gt;</text>
  <line x1="277" y1="160" x2="277" y2="190" stroke="#404040" stroke-width="2.5" marker-end="url(#sbArr3)"/>
  <text x="292" y="182" font-size="16" font-weight="700" fill="#1f6b40">host tag swapped out</text>
  <rect x="28" y="194" width="499" height="80" rx="8" fill="#1e1e1e"/>
  <text x="46" y="218" font-size="16" font-family="Menlo,monospace" fill="#7ee787">&lt;header&gt;</text>
  <text x="66" y="241" font-size="16" font-family="Menlo,monospace" fill="#d4d4d4">&lt;nav&gt;…&lt;/nav&gt; &lt;!-- single clean block --&gt;</text>
  <text x="46" y="264" font-size="16" font-family="Menlo,monospace" fill="#7ee787">&lt;/header&gt;</text>

  <rect x="565" y="70" width="535" height="218" rx="12" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <text x="832" y="100" text-anchor="middle" font-size="21" font-weight="800" fill="#245077">th:insert — keeps host tag</text>
  <rect x="583" y="114" width="499" height="44" rx="8" fill="#fff" stroke="#a9c4dc" stroke-width="2"/>
  <text x="832" y="142" text-anchor="middle" font-size="16" font-family="Menlo,monospace" fill="#262626">&lt;div class="top" th:insert="~{layout :: header}"&gt;</text>
  <line x1="832" y1="160" x2="832" y2="190" stroke="#404040" stroke-width="2.5" marker-end="url(#sbArr3)"/>
  <text x="847" y="182" font-size="16" font-weight="700" fill="#245077">fragment placed inside</text>
  <rect x="583" y="194" width="499" height="80" rx="8" fill="#1e1e1e"/>
  <text x="601" y="218" font-size="16" font-family="Menlo,monospace" fill="#9cdcfe">&lt;div class="top"&gt;</text>
  <text x="621" y="241" font-size="16" font-family="Menlo,monospace" fill="#7ee787">&lt;header&gt;&lt;nav&gt;…&lt;/nav&gt;&lt;/header&gt;</text>
  <text x="601" y="264" font-size="16" font-family="Menlo,monospace" fill="#9cdcfe">&lt;/div&gt;</text>
</svg>`;

/* SVG 4 — Ánh xạ thư mục static/ và templates/ sang URL. */
const folderMap = () => `<svg viewBox="0 0 1110 260" width="1110" height="260" font-family="Arial">
  <defs>
    <marker id="sbArrO" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#e08a1e"/></marker>
    <marker id="sbArrB" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#336791"/></marker>
  </defs>
  <rect x="10" y="8" width="465" height="244" rx="12" fill="#fafafa" stroke="#bfbfbf" stroke-width="2.5"/>
  <text x="28" y="40" font-size="19" font-weight="800" font-family="Menlo,monospace" fill="#404040">src/main/resources/</text>

  <rect x="28" y="58" width="429" height="72" rx="8" fill="#fff7ef" stroke="#e08a1e" stroke-width="2"/>
  <text x="46" y="88" font-size="17" font-weight="800" font-family="Menlo,monospace" fill="#b85a2b">static/css/admin.css</text>
  <text x="46" y="114" font-size="16" fill="#555">CSS, JS, images — raw static files</text>

  <rect x="28" y="144" width="429" height="94" rx="8" fill="#eef4fa" stroke="#336791" stroke-width="2"/>
  <text x="46" y="172" font-size="17" font-weight="800" font-family="Menlo,monospace" fill="#245077">templates/fragments/layout.html</text>
  <text x="46" y="198" font-size="17" font-weight="800" font-family="Menlo,monospace" fill="#245077">templates/admin/gear-list.html</text>
  <text x="46" y="224" font-size="16" fill="#555">Thymeleaf views — rendered on server</text>

  <line x1="478" y1="94" x2="572" y2="94" stroke="#e08a1e" stroke-width="3" marker-end="url(#sbArrO)"/>
  <text x="525" y="82" text-anchor="middle" font-size="16" font-weight="700" fill="#b85a2b">as is</text>

  <line x1="478" y1="192" x2="572" y2="192" stroke="#336791" stroke-width="3" marker-end="url(#sbArrB)"/>
  <text x="525" y="180" text-anchor="middle" font-size="16" font-weight="700" fill="#245077">rendered</text>

  <rect x="578" y="48" width="522" height="92" rx="12" fill="#fff7ef" stroke="#e08a1e" stroke-width="2.5"/>
  <text x="600" y="84" font-size="20" font-weight="800" font-family="Menlo,monospace" fill="#b85a2b">GET /css/admin.css</text>
  <text x="600" y="116" font-size="17" fill="#404040">Served directly at / — no /static in the URL</text>

  <rect x="578" y="152" width="522" height="92" rx="12" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <text x="600" y="188" font-size="20" font-weight="800" font-family="Menlo,monospace" fill="#245077">GET /admin/gear → @Controller</text>
  <text x="600" y="220" font-size="17" fill="#404040">Thymeleaf evaluates th:*, sec:* and fragments</text>
</svg>`;

/* SVG 5 — Ranh giới bảo mật: /admin/** cần đăng nhập, static/ vẫn công khai. */
const secBoundary = () => `<svg viewBox="0 0 1110 245" width="1110" height="245" font-family="Arial">
  <defs>
    <marker id="sbArrG" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#2f7d4f"/></marker>
    <marker id="sbArrR" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#c0392b"/></marker>
  </defs>
  <rect x="10" y="54" width="184" height="136" rx="12" fill="#fdf0ee" stroke="#c0392b" stroke-width="2.5"/>
  <text x="102" y="96" text-anchor="middle" font-size="19" font-weight="800" fill="#a52a1d">Unauthenticated</text>
  <text x="102" y="124" text-anchor="middle" font-size="19" font-weight="800" fill="#a52a1d">visitor</text>
  <text x="102" y="158" text-anchor="middle" font-size="16" font-family="Menlo,monospace" fill="#666">no login cookie</text>

  <line x1="197" y1="97" x2="407" y2="97" stroke="#2f7d4f" stroke-width="3" marker-end="url(#sbArrG)"/>
  <text x="302" y="83" text-anchor="middle" font-size="16" font-weight="700" font-family="Menlo,monospace" fill="#1f6b40">GET /admin/gear</text>

  <line x1="197" y1="179" x2="407" y2="179" stroke="#c0392b" stroke-width="3" marker-end="url(#sbArrR)"/>
  <text x="302" y="165" text-anchor="middle" font-size="16" font-weight="700" font-family="Menlo,monospace" fill="#c0392b">GET /css/admin.css</text>

  <rect x="413" y="14" width="280" height="218" rx="14" fill="#eef4fa" stroke="#336791" stroke-width="3"/>
  <text x="553" y="46" text-anchor="middle" font-size="20" font-weight="800" fill="#245077">SecurityFilterChain</text>

  <rect x="430" y="64" width="246" height="66" rx="8" fill="#fff" stroke="#2f7d4f" stroke-width="2"/>
  <text x="553" y="92" text-anchor="middle" font-size="17" font-weight="800" font-family="Menlo,monospace" fill="#1f6b40">/admin/**</text>
  <text x="553" y="116" text-anchor="middle" font-size="16" fill="#555">requires login</text>

  <rect x="430" y="146" width="246" height="66" rx="8" fill="#fff" stroke="#e08a1e" stroke-width="2"/>
  <text x="553" y="174" text-anchor="middle" font-size="17" font-weight="800" font-family="Menlo,monospace" fill="#b85a2b">static/ paths</text>
  <text x="553" y="198" text-anchor="middle" font-size="16" fill="#555">not matched → public</text>

  <line x1="696" y1="97" x2="774" y2="97" stroke="#2f7d4f" stroke-width="3" marker-end="url(#sbArrG)"/>
  <line x1="696" y1="179" x2="774" y2="179" stroke="#c0392b" stroke-width="3" marker-end="url(#sbArrR)"/>

  <rect x="780" y="59" width="320" height="76" rx="10" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="940" y="91" text-anchor="middle" font-size="20" font-weight="800" fill="#1f6b40">302 → /login</text>
  <text x="940" y="117" text-anchor="middle" font-size="16" fill="#555">Admin HTML stays protected</text>

  <rect x="780" y="141" width="320" height="76" rx="10" fill="#fdf0ee" stroke="#c0392b" stroke-width="2.5"/>
  <text x="940" y="173" text-anchor="middle" font-size="20" font-weight="800" fill="#c0392b">200 OK — Public!</text>
  <text x="940" y="199" text-anchor="middle" font-size="16" fill="#555">Never put secrets in static/</text>
</svg>`;

/* SVG 6 — Luồng lắp ghép trang phía server: Controller → Thymeleaf → Spring Security → Plain HTML. */
const renderPipeline = () => `<svg viewBox="0 0 1110 216" width="1110" height="216" font-family="Arial">
  <defs><marker id="sbArrP" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#b85a2b"/></marker></defs>

  <rect x="5" y="6" width="242" height="204" rx="12" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <text x="126" y="38" text-anchor="middle" font-size="20" font-weight="800" fill="#245077">1. Controller</text>
  <text x="126" y="64" text-anchor="middle" font-size="16" fill="#555">handles GET request</text>
  <rect x="17" y="80" width="218" height="114" rx="8" fill="#fff" stroke="#a9c4dc" stroke-width="1.5"/>
  <text x="126" y="110" text-anchor="middle" font-size="16" font-family="Menlo,monospace" font-weight="700" fill="#245077">GET /admin/gear</text>
  <text x="126" y="140" text-anchor="middle" font-size="16" fill="#555">returns view name:</text>
  <text x="126" y="170" text-anchor="middle" font-size="16" font-family="Menlo,monospace" fill="#404040">"admin/gear-list"</text>

  <line x1="250" y1="108" x2="287" y2="108" stroke="#b85a2b" stroke-width="3" marker-end="url(#sbArrP)"/>

  <rect x="291" y="6" width="242" height="204" rx="12" fill="#fff7ef" stroke="#e08a1e" stroke-width="2.5"/>
  <text x="412" y="38" text-anchor="middle" font-size="20" font-weight="800" fill="#b85a2b">2. Thymeleaf</text>
  <text x="412" y="64" text-anchor="middle" font-size="16" fill="#555">resolves fragments</text>
  <rect x="303" y="80" width="218" height="114" rx="8" fill="#fff" stroke="#ebd0b3" stroke-width="1.5"/>
  <text x="412" y="110" text-anchor="middle" font-size="16" font-family="Menlo,monospace" font-weight="700" fill="#b85a2b">gear-list.html</text>
  <text x="412" y="140" text-anchor="middle" font-size="16" font-family="Menlo,monospace" fill="#404040">+ layout :: header</text>
  <text x="412" y="170" text-anchor="middle" font-size="16" font-family="Menlo,monospace" fill="#555">title='Club gear'</text>

  <line x1="536" y1="108" x2="573" y2="108" stroke="#b85a2b" stroke-width="3" marker-end="url(#sbArrP)"/>

  <rect x="577" y="6" width="242" height="204" rx="12" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="698" y="38" text-anchor="middle" font-size="20" font-weight="800" fill="#1f6b40">3. Security</text>
  <text x="698" y="64" text-anchor="middle" font-size="16" fill="#555">same request context</text>
  <rect x="589" y="80" width="218" height="114" rx="8" fill="#fff" stroke="#9fd0b2" stroke-width="1.5"/>
  <text x="698" y="110" text-anchor="middle" font-size="16" font-family="Menlo,monospace" font-weight="700" fill="#1f6b40">th:action → _csrf</text>
  <text x="698" y="140" text-anchor="middle" font-size="16" font-family="Menlo,monospace" fill="#404040">sec:authentication</text>
  <text x="698" y="170" text-anchor="middle" font-size="16" font-family="Menlo,monospace" fill="#555">→ chi@club.test</text>

  <line x1="822" y1="108" x2="859" y2="108" stroke="#b85a2b" stroke-width="3" marker-end="url(#sbArrP)"/>

  <rect x="863" y="6" width="242" height="204" rx="12" fill="#fdf6f0" stroke="#b85a2b" stroke-width="2.5"/>
  <text x="984" y="38" text-anchor="middle" font-size="20" font-weight="800" fill="#9a4a12">4. Plain HTML</text>
  <text x="984" y="64" text-anchor="middle" font-size="16" fill="#555">sent to the browser</text>
  <rect x="875" y="80" width="218" height="114" rx="8" fill="#fff" stroke="#e3c9ae" stroke-width="1.5"/>
  <text x="984" y="110" text-anchor="middle" font-size="16" font-family="Menlo,monospace" font-weight="700" fill="#9a4a12">&lt;header&gt;…&lt;/header&gt;</text>
  <text x="984" y="140" text-anchor="middle" font-size="16" fill="#555">all th:* stripped</text>
  <text x="984" y="170" text-anchor="middle" font-size="16" fill="#555">all sec:* stripped</text>
</svg>`;

/* Các icon nét mảnh cho icards. */
const icLayout = iconSvg('<rect x="3" y="3" width="18" height="18" rx="2"/><line x1="3" y1="9" x2="21" y2="9"/><line x1="9" y1="21" x2="9" y2="9"/>', '#336791');
const icSliders = iconSvg('<line x1="4" y1="21" x2="4" y2="14"/><line x1="4" y1="10" x2="4" y2="3"/><line x1="12" y1="21" x2="12" y2="12"/><line x1="12" y1="8" x2="12" y2="3"/><line x1="20" y1="21" x2="20" y2="16"/><line x1="20" y1="12" x2="20" y2="3"/><line x1="1" y1="14" x2="7" y2="14"/><line x1="9" y1="8" x2="15" y2="8"/><line x1="17" y1="16" x2="23" y2="16"/>', '#e08a1e');
const icSwap = iconSvg('<polyline points="17 1 21 5 17 9"/><path d="M3 11V9a4 4 0 0 1 4-4h14"/><polyline points="7 23 3 19 7 15"/><path d="M21 13v2a4 4 0 0 1-4 4H3"/>', '#2f7d4f');
const icShield = iconSvg('<path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/>', '#b85a2b');
const icMenu = iconSvg('<line x1="3" y1="6" x2="21" y2="6"/><line x1="3" y1="12" x2="21" y2="12"/><line x1="3" y1="18" x2="21" y2="18"/>', '#336791');
const icLogout = iconSvg('<path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><polyline points="16 17 21 12 16 7"/><line x1="21" y1="12" x2="9" y2="12"/>', '#c0392b');
const icPalette = iconSvg('<path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/><line x1="8" y1="13" x2="16" y2="13"/><line x1="8" y1="17" x2="13" y2="17"/>', '#2f7d4f');
const icLink = iconSvg('<path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71"/><path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71"/>', '#336791');
const icLock = iconSvg('<rect x="3" y="11" width="18" height="11" rx="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/>', '#2f7d4f');
const icUser = iconSvg('<path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/>', '#e08a1e');

export const slides = lamDeck({ chuong: 'Chapter 19 — Server-rendered pages', bai: '19.4' }, [
  /* 1 — Cover */
  {
    cover: true,
    t: 'Layouts, fragments<br>&amp; static resources',
    sub: 'One shared layout, parameterized fragments,<br>and how Spring Boot serves CSS, JS and images.',
  },

  /* 2 — Learning goals */
  {
    t: 'What you will get from this lesson',
    giua: true,
    body: icards([
      [icLayout, 'Shared fragments', 'Move repeated headers, menus and sign-out forms into one template file with <b>th:fragment</b>.'],
      [icSliders, 'Parameterized reuse', 'Pass page-specific values like a <b>title</b> into a fragment so every page stays DRY.'],
      [icSwap, 'th:replace vs th:insert', 'Choose whether to swap the host tag completely or insert the fragment inside it.'],
      [icShield, 'Static files &amp; security', 'Serve CSS under <b>static/</b> via <b>th:href</b> — and keep secrets out of public paths.'],
    ], 2, { fs: 21 }) +
    box('The core goal', 'Change the navigation menu in <b>one file</b> and watch every admin page update together — with CSRF protection and user info still intact.', 'xanh'),
  },

  /* 3 — Everyday example first */
  {
    t: 'Everyday example first: one letterhead, many pages',
    body: `${copyVsFrag()}
<p style="font-size:23px;margin:0">Think of a <b>company letterhead</b>: you design the logo and header once, then print every letter on it. Copying the same menu onto every HTML page works for two pages — by page three, one link drifts out of date.</p>
${two(
  box('Without fragments', 'Adding one new admin section means opening and editing <b>every single template</b>.', 'do2'),
  box('With fragments', '<b>One file</b> owns each shared piece; every page simply includes it at render time.', 'xanh')
)}`,
  },

  /* 4 — The copy-paste trigger in our admin app */
  {
    t: 'Where copy-paste starts in an admin app',
    giua: true,
    body: `<p style="margin:0">By the <b>third admin page</b>, three blocks are duplicated across every template:</p>
${icards([
  [icMenu, 'Navigation menu', `Links like ${c('/admin/gear')} and ${c('/admin/loans')} repeated at the top of every page.`],
  [icLogout, 'Sign-out form', `The same ${c('POST /logout')} form, logged-in username, and CSRF token on every screen.`],
  [icPalette, 'CSS stylesheet link', `The same ${c('/css/admin.css')} link tag copied into every page’s ${c('<head>')}.`],
], 3, { fs: 20 })}
<div style="display:grid;grid-template-columns:1fr 1fr;gap:10px;margin-top:2px">
  ${kw('th:fragment', 'declares a reusable piece')}
  ${kw('th:replace', 'swaps the host tag')}
  ${kw('th:insert', 'keeps the host tag')}
  ${kw('static/', 'raw public files')}
</div>
${box('One source of truth', `Move shared pieces into ${c('templates/fragments/layout.html')}. Each page only writes its own unique content.`, 'lam')}`,
  },

  /* 5 — Declaring a fragment with a parameter */
  {
    t: 'Declaring a parameterized fragment',
    giua: true,
    body: xml(`<!-- templates/fragments/layout.html -->
<header th:fragment="header(title)">
  <nav><a th:href="@{/admin/gear}">Gear</a> · <a th:href="@{/admin/loans}">Loans</a></nav>
  <h1 th:text="\${title}">Page title</h1>
  <form th:action="@{/logout}" method="post" sec:authorize="isAuthenticated()">
    <span sec:authentication="name">user</span> <button>Sign out</button>
  </form>
</header>`, { hl: [2, 4, 5] }) +
    cards([
      ['1 · Fragment signature', `${c('th:fragment="header(title)"')} names the piece and accepts a ${c('title')} parameter.`],
      ['2 · Parameter binding', `${c('th:text="${title}"')} inserts the argument safely. "Page title" is only a preview fallback.`],
      ['3 · Security dialect', `${c('sec:authorize')} &amp; ${c('sec:authentication')} (from ${c('thymeleaf-extras-springsecurity6')}) show the form only when signed in.`],
    ], 3),
  },

  /* 6 — Including the fragment on a page + SVG expression anatomy */
  {
    t: 'Including the fragment in a page',
    giua: true,
    body: xml(`<!-- templates/admin/gear-list.html -->
<header th:replace="~{fragments/layout :: header('Club gear')}">header</header>`, { hl: [2] }) +
    fragExpr() +
    two(
      box('Host tag is replaced', `Thymeleaf swaps this placeholder ${c('<header>')} with the ${c('header')} fragment rendered for <b>Club gear</b>.`, 'xanh'),
      box('Natural template preview', `The inner word ${c('header')} only appears if you open the raw file directly; the server replaces it.`, 'lam')
    ),
  },

  /* 7 — Real server output (curl) */
  {
    t: 'Real output: what the server sends back',
    giua: true,
    body: term(`$ curl -s -b cookies localhost:8090/admin/gear | sed -n '/<header>/,/<\\/header>/p'
<header>
  <nav><a href="/admin/gear">Gear</a> · <a href="/admin/loans">Loans</a></nav>
  <h1>Club gear</h1>
  <form action="/logout" method="post"><input type="hidden" name="_csrf" value="neIRjPYq…"/>
    <span>chi@club.test</span> <button>Sign out</button>
  </form>
</header>`, { sm: true, hl: [3, 5, 6] }) +
    icards([
      [icLink, 'Real URL paths', `${c('@{/admin/gear}')} and ${c('@{/admin/loans}')} resolved into plain ${c('href')} paths.`],
      [icLock, 'Automatic CSRF token', `${c('th:action="@{/logout}"')} injected the hidden ${c('_csrf')} input automatically.`],
      [icUser, 'Logged-in user', `${c('sec:authentication="name"')} printed ${c('chi@club.test')} from the session.`],
    ], 3, { fs: 19 }) +
    box('What the browser sees', 'Pure HTML — every URL, CSRF token and username was already resolved on the server.', 'lam'),
  },

  /* 8 — How server-side rendering assembles fragments + security */
  {
    t: 'How Thymeleaf &amp; Spring Security assemble the page',
    giua: true,
    body: `${renderPipeline()}
${two(
  box('Why CSRF works inside fragments', `Thymeleaf evaluates the included fragment inside the <b>same HTTP request context</b> as the page, so ${c('th:action')} always injects the live CSRF token.`, 'xanh'),
  box('Nothing Thymeleaf-specific leaks', `All ${c('th:*')} and ${c('sec:*')} attributes are processed on the server and stripped before HTML leaves Spring Boot — the browser receives plain HTML.`, 'lam')
)}
${box('Required dependency', `Using ${c('sec:authorize')} and ${c('sec:authentication')} inside fragments requires ${c('thymeleaf-extras-springsecurity6')} on the classpath.`)}`,
  },

  /* 9 — th:replace vs th:insert visual DOM comparison */
  {
    t: 'th:replace vs th:insert: what changes in the HTML',
    giua: true,
    body: `${replaceVsInsert()}
${box('When to choose which', `Use ${c('th:replace')} for <b>whole semantic blocks</b> (${c('<header>')}, ${c('<footer>')}, ${c('<nav>')}) so you never double-wrap them. Use ${c('th:insert')} when the host tag carries its own layout classes or wrapper attributes.`, 'xanh')}`,
  },

  /* 10 — Comparison table: th:replace vs th:insert */
  {
    t: 'Comparing th:replace and th:insert',
    giua: true,
    body: bang(['Criterion', 'th:replace', 'th:insert'], [
      ['Host element', 'Removed completely', 'Kept in the rendered HTML'],
      ['Fragment placement', 'Takes the host element’s exact spot', 'Placed inside the host element'],
      ['Host CSS classes', 'Dropped (fragment’s root tag wins)', 'Preserved on the outer host tag'],
      ['Best suited for', `Whole blocks: ${c('<header>')}, ${c('<footer>')}, ${c('<nav>')}`, 'A styled wrapper holding reusable content'],
      ['Common mistake', 'Dropping a wrapper class you needed', `Nesting ${c('<header><header>…</header></header>')}`],
    ], { crit: true, co: 21 }) +
    box('Memory rule', `<b>replace</b> = swap the outer box · <b>insert</b> = drop the fragment inside the box.`, 'lam'),
  },

  /* 11 — Static files under src/main/resources/static/ */
  {
    t: 'Static resources: src/main/resources/static/',
    giua: true,
    body: `${folderMap()}
${two(
  box('Linking CSS in Thymeleaf', `Reference ${c('static/css/admin.css')} with ${c('th:href="@{/css/admin.css}"')}. Using ${c('@{…}')} keeps the link working even under a custom context path.`, 'xanh'),
  box('Never write /static in the URL', `Spring Boot maps ${c('static/')} directly to root ${c('/')}. Requesting ${c('/static/css/admin.css')} returns <b>404 Not Found</b>.`, 'do2')
)}`,
  },

  /* 12 — templates/ vs static/ side-by-side table */
  {
    t: 'templates/ vs static/: two different pipelines',
    giua: true,
    body: bang(['Criterion', 'src/main/resources/templates/', 'src/main/resources/static/'], [
      ['How it is reached', `Via a ${c('@Controller')} view name`, `Directly by URL path from ${c('/')}`],
      ['Thymeleaf engine', `Yes — evaluates ${c('th:*')}, ${c('sec:*')}, ${c('_csrf')}`, 'No — raw bytes served as is'],
      ['Typical files', 'HTML pages and shared layout fragments', 'CSS stylesheets, JS files, images, icons'],
      ['Shared reuse', `Included with ${c('th:replace')} / ${c('th:insert')}`, `Linked with ${c('th:href="@{/…}"')} or ${c('th:src')}`],
      ['Default access', `Protected with its controller (${c('/admin/**')})`, '<span class="do">Public</span> unless security rules cover it'],
    ], { crit: true, co: 21 }) +
    box('Clean pattern', `Put ${c('<link rel="stylesheet" th:href="@{/css/admin.css}">')} in a shared head fragment so every admin page loads the same styles.`, 'lam'),
  },

  /* 13 — Security boundary: static files stay public */
  {
    t: 'Security trap: static/ stays public by default',
    giua: true,
    body: `${secBoundary()}
${two(
  box('Attacker angle: leaking files via static/', `If your admin security chain only protects ${c('/admin/**')}, every file in ${c('static/')} is served to <b>unauthenticated visitors</b>. Dropping internal exports, admin notes, or keys there exposes them publicly.`, 'do2'),
  box('How to stay safe', `1) Put <b>only public UI assets</b> (CSS, JS, public images) inside ${c('static/')}.<br>2) Keep secrets and private files out of ${c('static/')}.<br>3) Serve private downloads through a secured ${c('@Controller')}.`, 'xanh')
)}`,
  },

  /* 14 — Common traps (Wrong vs Right) */
  {
    t: 'Common traps: wrong vs right',
    giua: true,
    body: vsd(
      `<ul style="font-size:20px;gap:10px">
        <li><b>Prefixing /static in URLs:</b><br>${c('th:href="@{/static/css/admin.css}"')} → <b>404</b></li>
        <li><b>Plain HTML action in a fragment:</b><br>${c('<form action="/logout" method="post">')} → no ${c('_csrf')} token → <b>403</b></li>
        <li><b>Inserting a header inside a header:</b><br>${c('<header th:insert="~{… :: header}">')} → duplicate nested ${c('<header>')}</li>
      </ul>`,
      `<ul style="font-size:20px;gap:10px">
        <li><b>Start from web root /:</b><br>${c('th:href="@{/css/admin.css}"')} → <b>200 OK</b></li>
        <li><b>Use Thymeleaf th:action:</b><br>${c('<form th:action="@{/logout}" method="post">')} → auto-injects ${c('_csrf')}</li>
        <li><b>Replace whole semantic blocks:</b><br>${c('<header th:replace="~{… :: header}">')} → one clean ${c('<header>')}</li>
      </ul>`,
      '✗ Common traps',
      '✓ Clean &amp; safe'
    ) +
    box('Fast check', `Verify rendered HTML with ${c('curl -s -b cookies localhost:8090/admin/gear')} — confirm real paths, clean tags, and the hidden ${c('_csrf')} input.`, 'lam'),
  },

  /* 15 — Practice (15 minutes) */
  {
    t: 'Practice (15 minutes): unify your admin layout',
    to: true,
    giua: true,
    body: steps([
      `Move the shared <b>header and menu</b> of your admin pages into ${c('templates/fragments/layout.html')} with ${c('th:fragment')}.`,
      `Give the fragment a <b>title parameter</b> (${c('header(title)')}) and include it with ${c('th:replace')} on <b>two admin pages</b>.`,
      `Add a stylesheet under ${c('src/main/resources/static/css/')} (e.g. ${c('admin.css')}), link it with ${c('th:href="@{/css/admin.css}"')}, and verify it loads <b>without logging in</b>.`,
    ]) +
    two(
      box('Done when', `Changing one menu link inside ${c('fragments/layout.html')} updates the header on <b>every admin page</b> automatically.`, 'xanh'),
      box('Quick verification', `Inspect the rendered ${c('<header>')} via ${c('curl')} (with cookie), and request ${c('/css/admin.css')} without cookies to confirm HTTP 200.`, 'lam')
    ),
  },

  /* 16 — Check yourself */
  {
    t: 'Check yourself',
    to: true,
    giua: true,
    body: `<ol>
  <li>How do ${c('th:replace')} and ${c('th:insert')} differ, and which fits a shared ${c('<header>')}?</li>
  <li>Why does a sign-out form inside a fragment still receive its hidden ${c('_csrf')} input?</li>
  <li>If security only protects ${c('/admin/**')}, is a file in ${c('static/css/admin.css')} protected or public?</li>
</ol>
${box('Answers', `1) ${c('th:replace')} removes the host element and puts the fragment in its place (best for whole blocks like ${c('<header>')}); ${c('th:insert')} keeps the host tag and places the fragment inside it. 2) Because ${c('th:action')} is evaluated by Thymeleaf in the active request context, which automatically injects the hidden ${c('_csrf')} token. 3) <b>Public</b> — ${c('static/')} is served as is from ${c('/')}, so never put secrets there.`, 'xanh')}`,
  },

  /* 17 — Summary */
  {
    t: 'Summary',
    to: true,
    giua: true,
    body: `<ul>
  <li>${c('th:fragment')} declares a reusable block; ${c('th:replace')} and ${c('th:insert')} include it, with optional parameters like ${c('header(title)')}</li>
  <li>Forms inside fragments still receive their hidden ${c('_csrf')} token automatically from ${c('th:action')}</li>
  <li>${c('sec:authorize')} and ${c('sec:authentication')} (via ${c('thymeleaf-extras-springsecurity6')}) render user-aware UI inside fragments</li>
  <li>Files in ${c('src/main/resources/static/')} are served as is at ${c('/')} and stay <b>public</b> unless protected — keep secrets out</li>
</ul>
${box('Key takeaway', 'One fragment file owns each shared layout block; static files serve raw assets publicly.', 'lam')}`,
  },
]);
