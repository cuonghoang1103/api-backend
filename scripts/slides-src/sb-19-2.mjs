/**
 * sb-19-2 — Spring Boot · Chapter 19 · Lesson 19.2 "Thymeleaf basics: expressions, loops, conditions and safe output"
 * Nguồn: ngu-canh/bai-web.html (Chapter 19 · 19.2). Mã và output curl lấy nguyên từ bài web.
 */
import { lamDeck, xml, term, bang, two, box, steps, icards, iconSvg, hub, flow, kw, vsd, c } from './_sb-chung.mjs';

export const deck = {
  key: 'sb-19-2',
  code: 'SB 19.2',
  title: 'Thymeleaf basics: expressions, loops & safe output',
  sub: '${…} · *{…} · @{…} · #{…} · ~{…} · th:each · th:if · th:text vs th:utext',
};

/* SVG 1 — Everyday metaphor: printed draft form with pencil placeholders → filled at render time. */
const formMetaphor = () => `<svg viewBox="0 0 1110 280" width="1110" height="280" font-family="Arial">
  <defs><marker id="sb19a" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#b85a2b"/></marker></defs>
  <rect x="16" y="8" width="420" height="264" rx="12" fill="#fffaf5" stroke="#e08a1e" stroke-width="3"/>
  <rect x="16" y="8" width="420" height="46" rx="12" fill="#e08a1e"/>
  <text x="226" y="39" text-anchor="middle" font-size="20" font-weight="800" fill="#fff">Draft form (on disk)</text>
  <text x="38" y="98" font-size="18" font-weight="700" fill="#555">Name:</text>
  <rect x="136" y="70" width="278" height="40" rx="7" fill="#fff" stroke="#d4a373" stroke-width="2" stroke-dasharray="6 4"/>
  <text x="152" y="96" font-size="17" fill="#666" font-style="italic">name  (placeholder)</text>
  <text x="38" y="150" font-size="18" font-weight="700" fill="#555">Category:</text>
  <rect x="136" y="122" width="278" height="40" rx="7" fill="#fff" stroke="#d4a373" stroke-width="2" stroke-dasharray="6 4"/>
  <text x="152" y="148" font-size="17" fill="#666" font-style="italic">cat  (placeholder)</text>
  <text x="38" y="202" font-size="18" font-weight="700" fill="#555">Status:</text>
  <rect x="136" y="174" width="278" height="40" rx="7" fill="#fff" stroke="#d4a373" stroke-width="2" stroke-dasharray="6 4"/>
  <text x="152" y="200" font-size="17" fill="#666" font-style="italic">AVAILABLE  (draft)</text>
  <text x="226" y="250" text-anchor="middle" font-size="17" fill="#9a4a12" font-weight="700">Designer opens it — layout already works</text>

  <line x1="454" y1="140" x2="648" y2="140" stroke="#b85a2b" stroke-width="4" marker-end="url(#sb19a)"/>
  <text x="555" y="108" text-anchor="middle" font-size="19" font-weight="800" fill="#336791">Spring + Model</text>
  <text x="555" y="174" text-anchor="middle" font-size="17" fill="#555">fills real values</text>

  <rect x="674" y="8" width="420" height="264" rx="12" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="3"/>
  <rect x="674" y="8" width="420" height="46" rx="12" fill="#2f7d4f"/>
  <text x="884" y="39" text-anchor="middle" font-size="20" font-weight="800" fill="#fff">Rendered HTML (to browser)</text>
  <text x="696" y="98" font-size="18" font-weight="700" fill="#555">Name:</text>
  <rect x="794" y="70" width="278" height="40" rx="7" fill="#fff" stroke="#2f7d4f" stroke-width="2"/>
  <text x="810" y="96" font-size="18" fill="#1f6b40" font-weight="700">Camera Kit</text>
  <text x="696" y="150" font-size="18" font-weight="700" fill="#555">Category:</text>
  <rect x="794" y="122" width="278" height="40" rx="7" fill="#fff" stroke="#2f7d4f" stroke-width="2"/>
  <text x="810" y="148" font-size="18" fill="#1f6b40" font-weight="700">photo</text>
  <text x="696" y="202" font-size="18" font-weight="700" fill="#555">Status:</text>
  <rect x="794" y="174" width="278" height="40" rx="7" fill="#fff" stroke="#2f7d4f" stroke-width="2"/>
  <text x="810" y="200" font-size="18" fill="#1f6b40" font-weight="700">AVAILABLE</text>
  <text x="884" y="250" text-anchor="middle" font-size="17" fill="#1f6b40" font-weight="700">Same file — live data from Java Model</text>
</svg>`;

/* SVG 2 — Natural template: one HTML file, two ways to view it. */
const naturalTemplate = () => `<svg viewBox="0 0 1110 296" width="1110" height="296" font-family="Arial">
  <defs>
    <marker id="sb19bo" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#e08a1e"/></marker>
    <marker id="sb19bg" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#2f7d4f"/></marker>
  </defs>
  <text x="14" y="48" font-size="19" font-weight="800" fill="#336791">One valid HTML file (templates/gear.html)</text>
  <rect x="10" y="68" width="446" height="162" rx="12" fill="#1e1e1e" stroke="#336791" stroke-width="3"/>
  <text x="28" y="114" font-size="18" font-family="Menlo,monospace" fill="#9cdcfe">&lt;td <tspan fill="#c586c0">th:text</tspan>=<tspan fill="#ce9178">"\${g.name}"</tspan>&gt;</text>
  <text x="52" y="152" font-size="18" font-family="Menlo,monospace" fill="#ffd54f" font-weight="700">name<tspan fill="#6a9955" font-weight="400">  &lt;!-- placeholder --&gt;</tspan></text>
  <text x="28" y="190" font-size="18" font-family="Menlo,monospace" fill="#9cdcfe">&lt;/td&gt;</text>

  <path d="M460,124 L574,74" stroke="#e08a1e" stroke-width="3.5" fill="none" marker-end="url(#sb19bo)"/>
  <path d="M460,174 L574,224" stroke="#2f7d4f" stroke-width="3.5" fill="none" marker-end="url(#sb19bg)"/>

  <rect x="584" y="12" width="516" height="124" rx="12" fill="#fff7ef" stroke="#e08a1e" stroke-width="2.5"/>
  <text x="606" y="44" font-size="20" font-weight="800" fill="#b85a2b">1. Opened straight from disk</text>
  <text x="606" y="73" font-size="17" fill="#555">Browser ignores unknown th:* attributes:</text>
  <rect x="606" y="88" width="472" height="34" rx="6" fill="#fff" stroke="#e3c9ae" stroke-width="1.5"/>
  <text x="620" y="111" font-size="17" font-family="Menlo,monospace" fill="#7a3d12">&lt;td&gt;name&lt;/td&gt;   (placeholder text)</text>

  <rect x="584" y="160" width="516" height="124" rx="12" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="606" y="192" font-size="20" font-weight="800" fill="#1f6b40">2. Rendered through Spring + Thymeleaf</text>
  <text x="606" y="221" font-size="17" fill="#555">Evaluates \${g.name} and replaces inner text:</text>
  <rect x="606" y="236" width="472" height="34" rx="6" fill="#fff" stroke="#9fd0b2" stroke-width="1.5"/>
  <text x="620" y="259" font-size="17" font-family="Menlo,monospace" fill="#1f6b40">&lt;td&gt;Tripod&lt;/td&gt;  (no th:* left in HTML)</text>
</svg>`;

/* SVG 3 — How th:each expands one <tr> template into N table rows. */
const loopExpand = () => `<svg viewBox="0 0 1110 335" width="1110" height="335" font-family="Arial">
  <defs><marker id="sb19c" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#b85a2b"/></marker></defs>
  <rect x="8" y="14" width="244" height="306" rx="12" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <text x="130" y="46" text-anchor="middle" font-size="20" font-weight="800" fill="#245077">Model: items</text>
  <rect x="24" y="64" width="212" height="68" rx="8" fill="#fff" stroke="#336791" stroke-width="2"/>
  <text x="130" y="92" text-anchor="middle" font-size="18" font-weight="700" fill="#245077">items[0]</text>
  <text x="130" y="118" text-anchor="middle" font-size="16" fill="#555">id · name · cat · status</text>
  <rect x="24" y="148" width="212" height="68" rx="8" fill="#fff" stroke="#336791" stroke-width="2"/>
  <text x="130" y="176" text-anchor="middle" font-size="18" font-weight="700" fill="#245077">items[1]</text>
  <text x="130" y="202" text-anchor="middle" font-size="16" fill="#555">id · name · cat · status</text>
  <rect x="24" y="232" width="212" height="68" rx="8" fill="#fff" stroke="#336791" stroke-width="2"/>
  <text x="130" y="260" text-anchor="middle" font-size="18" font-weight="700" fill="#245077">items[2]</text>
  <text x="130" y="286" text-anchor="middle" font-size="16" fill="#555">id · name · cat · status</text>

  <line x1="256" y1="167" x2="310" y2="167" stroke="#b85a2b" stroke-width="3.5" marker-end="url(#sb19c)"/>

  <rect x="318" y="86" width="322" height="162" rx="12" fill="#fff7ef" stroke="#e08a1e" stroke-width="3"/>
  <text x="479" y="118" text-anchor="middle" font-size="19" font-weight="800" fill="#b85a2b">Template (single &lt;tr&gt;)</text>
  <text x="336" y="156" font-size="16" font-family="Menlo,monospace" fill="#262626">&lt;tr th:each="g : \${items}"&gt;</text>
  <text x="348" y="186" font-size="16" font-family="Menlo,monospace" fill="#555">&lt;td th:text="\${g.id}"&gt;1&lt;/td&gt;</text>
  <text x="348" y="214" font-size="16" font-family="Menlo,monospace" fill="#777">… 3 more &lt;td&gt; cells …</text>
  <text x="336" y="238" font-size="16" font-family="Menlo,monospace" fill="#262626">&lt;/tr&gt;</text>

  <path d="M644,152 L712,136" stroke="#b85a2b" stroke-width="3" fill="none" marker-end="url(#sb19c)"/>
  <path d="M644,167 L712,199" stroke="#b85a2b" stroke-width="3" fill="none" marker-end="url(#sb19c)"/>
  <path d="M644,182 L712,262" stroke="#b85a2b" stroke-width="3" fill="none" marker-end="url(#sb19c)"/>

  <rect x="720" y="14" width="382" height="306" rx="12" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="911" y="46" text-anchor="middle" font-size="20" font-weight="800" fill="#1f6b40">Rendered HTML &lt;table&gt;</text>
  <rect x="738" y="62" width="346" height="36" rx="6" fill="#336791"/>
  <text x="911" y="86" text-anchor="middle" font-size="16" font-weight="700" fill="#fff">#   |   Name   |   Category   |   Status</text>
  <rect x="738" y="108" width="346" height="56" rx="6" fill="#fff" stroke="#2f7d4f" stroke-width="2"/>
  <text x="752" y="132" font-size="16" font-family="Menlo,monospace" font-weight="700" fill="#1f6b40">&lt;tr&gt;<tspan font-family="Arial" fill="#333" font-weight="700">  g = items[0]</tspan></text>
  <text x="752" y="155" font-size="16" fill="#555">4 &lt;td&gt; cells filled from items[0]</text>
  <rect x="738" y="172" width="346" height="56" rx="6" fill="#fff" stroke="#2f7d4f" stroke-width="2"/>
  <text x="752" y="196" font-size="16" font-family="Menlo,monospace" font-weight="700" fill="#1f6b40">&lt;tr&gt;<tspan font-family="Arial" fill="#333" font-weight="700">  g = items[1]</tspan></text>
  <text x="752" y="219" font-size="16" fill="#555">4 &lt;td&gt; cells filled from items[1]</text>
  <rect x="738" y="236" width="346" height="56" rx="6" fill="#fff" stroke="#2f7d4f" stroke-width="2"/>
  <text x="752" y="260" font-size="16" font-family="Menlo,monospace" font-weight="700" fill="#1f6b40">&lt;tr&gt;<tspan font-family="Arial" fill="#333" font-weight="700">  g = items[2]</tspan></text>
  <text x="752" y="283" font-size="16" fill="#555">4 &lt;td&gt; cells filled from items[2]</text>
</svg>`;

/* SVG 4 — Anatomy of @{/admin/gear/{id}(id=${g.id}, ref='list')} → real rendered href. */
const urlAnatomy = () => `<svg viewBox="0 0 1110 296" width="1110" height="296" font-family="Arial">
  <defs>
    <marker id="sb19db" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#336791"/></marker>
    <marker id="sb19dg" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#2f7d4f"/></marker>
    <marker id="sb19do" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#e08a1e"/></marker>
  </defs>
  <rect x="75" y="10" width="960" height="64" rx="12" fill="#1e1e1e"/>
  <text x="555" y="50" text-anchor="middle" font-size="23" font-family="Menlo,monospace" font-weight="700" fill="#d4d4d4">@{<tspan fill="#6ec1ff">/admin/gear/</tspan><tspan fill="#7ee787">{id}</tspan>(<tspan fill="#7ee787">id=\${g.id}</tspan>, <tspan fill="#ffbd59">ref='list'</tspan>)}</text>

  <path d="M368,76 L190,108" stroke="#336791" stroke-width="2.5" fill="none" marker-end="url(#sb19db)"/>
  <path d="M555,76 L555,108" stroke="#2f7d4f" stroke-width="2.5" fill="none" marker-end="url(#sb19dg)"/>
  <path d="M756,76 L922,108" stroke="#e08a1e" stroke-width="2.5" fill="none" marker-end="url(#sb19do)"/>

  <rect x="20" y="114" width="335" height="82" rx="10" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <text x="187" y="146" text-anchor="middle" font-size="19" font-weight="800" fill="#245077">Base path</text>
  <text x="187" y="176" text-anchor="middle" font-size="17" fill="#555">Adds context path automatically</text>

  <rect x="385" y="114" width="340" height="82" rx="10" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="555" y="146" text-anchor="middle" font-size="19" font-weight="800" fill="#1f6b40">Path variable {id}</text>
  <text x="555" y="176" text-anchor="middle" font-size="17" fill="#555">id=\${g.id} fills {id} → 10</text>

  <rect x="755" y="114" width="335" height="82" rx="10" fill="#fff7ef" stroke="#e08a1e" stroke-width="2.5"/>
  <text x="922" y="146" text-anchor="middle" font-size="19" font-weight="800" fill="#b85a2b">Remaining argument</text>
  <text x="922" y="176" text-anchor="middle" font-size="17" fill="#555">ref='list' → ?ref=list</text>

  <path d="M187,198 L446,224" stroke="#336791" stroke-width="2.5" fill="none" marker-end="url(#sb19db)"/>
  <path d="M555,198 L536,224" stroke="#2f7d4f" stroke-width="2.5" fill="none" marker-end="url(#sb19dg)"/>
  <path d="M922,198 L606,224" stroke="#e08a1e" stroke-width="2.5" fill="none" marker-end="url(#sb19do)"/>

  <rect x="130" y="230" width="850" height="56" rx="10" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="555" y="266" text-anchor="middle" font-size="21" font-family="Menlo,monospace" font-weight="700" fill="#333">&lt;a href="<tspan fill="#245077">/admin/gear/</tspan><tspan fill="#1f6b40">10</tspan><tspan fill="#b85a2b">?ref=list</tspan>"&gt;permalink&lt;/a&gt;</text>
</svg>`;

/* SVG 5 — Stored XSS attack flow (th:utext) vs safe escaping (th:text). */
const xssFlow = () => `<svg viewBox="0 0 1110 336" width="1110" height="336" font-family="Arial">
  <defs>
    <marker id="sb19r" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#c0392b"/></marker>
    <marker id="sb19g" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#2f7d4f"/></marker>
  </defs>
  <rect x="12" y="16" width="248" height="122" rx="12" fill="#fff7ef" stroke="#e08a1e" stroke-width="2.5"/>
  <text x="136" y="48" text-anchor="middle" font-size="19" font-weight="800" fill="#b85a2b">1. Attacker submits</text>
  <text x="136" y="78" text-anchor="middle" font-size="16" fill="#555">POST /api/gear</text>
  <text x="136" y="110" text-anchor="middle" font-size="16" font-family="Menlo,monospace" fill="#c0392b">"&lt;script&gt;…&lt;/script&gt;"</text>

  <line x1="262" y1="77" x2="286" y2="77" stroke="#c0392b" stroke-width="3" marker-end="url(#sb19r)"/>

  <rect x="292" y="16" width="248" height="122" rx="12" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <text x="416" y="48" text-anchor="middle" font-size="19" font-weight="800" fill="#245077">2. API &amp; Database</text>
  <text x="416" y="78" text-anchor="middle" font-size="16" fill="#555">Stores text as data</text>
  <text x="416" y="110" text-anchor="middle" font-size="16" font-family="Menlo,monospace" fill="#245077">id: 10 (normal row)</text>

  <line x1="542" y1="77" x2="566" y2="77" stroke="#c0392b" stroke-width="3" marker-end="url(#sb19r)"/>

  <rect x="572" y="16" width="248" height="122" rx="12" fill="#fdf0ee" stroke="#c0392b" stroke-width="3"/>
  <text x="696" y="48" text-anchor="middle" font-size="19" font-weight="800" fill="#a52a1d">3. th:utext (UNSAFE)</text>
  <text x="696" y="78" text-anchor="middle" font-size="16" fill="#555">Inserts raw HTML tag</text>
  <text x="696" y="110" text-anchor="middle" font-size="16" font-family="Menlo,monospace" fill="#c0392b">&lt;b&gt;&lt;script&gt;…&lt;/b&gt;</text>

  <line x1="822" y1="77" x2="846" y2="77" stroke="#c0392b" stroke-width="3" marker-end="url(#sb19r)"/>

  <rect x="852" y="16" width="246" height="122" rx="12" fill="#fde2e0" stroke="#a52a1d" stroke-width="3"/>
  <text x="975" y="48" text-anchor="middle" font-size="19" font-weight="800" fill="#8e1b11">4. Staff browser</text>
  <text x="975" y="78" text-anchor="middle" font-size="16" font-weight="700" fill="#a52a1d">Runs live JS script!</text>
  <text x="975" y="110" text-anchor="middle" font-size="16" fill="#555">With staff session cookie</text>

  <path d="M416,140 L416,256 L566,256" stroke="#2f7d4f" stroke-width="3.5" fill="none" marker-end="url(#sb19g)"/>

  <rect x="572" y="196" width="248" height="122" rx="12" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="3"/>
  <text x="696" y="228" text-anchor="middle" font-size="19" font-weight="800" fill="#1f6b40">3b. th:text (SAFE)</text>
  <text x="696" y="258" text-anchor="middle" font-size="16" fill="#555">Escapes &lt; and &gt;</text>
  <text x="696" y="290" text-anchor="middle" font-size="16" font-family="Menlo,monospace" fill="#1f6b40">&amp;lt;script&amp;gt;…</text>

  <line x1="822" y1="256" x2="846" y2="256" stroke="#2f7d4f" stroke-width="3.5" marker-end="url(#sb19g)"/>

  <rect x="852" y="196" width="246" height="122" rx="12" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="975" y="228" text-anchor="middle" font-size="19" font-weight="800" fill="#1f6b40">4b. Staff browser</text>
  <text x="975" y="258" text-anchor="middle" font-size="16" font-weight="700" fill="#1f6b40">Shows plain text only</text>
  <text x="975" y="290" text-anchor="middle" font-size="16" fill="#555">No script executes</text>

  <rect x="12" y="206" width="376" height="96" rx="10" fill="#eef4fa" stroke="#c9dbec" stroke-width="2"/>
  <text x="200" y="244" text-anchor="middle" font-size="18" font-weight="800" fill="#245077">Same DB record (id = 10)</text>
  <text x="200" y="276" text-anchor="middle" font-size="17" fill="#555">Only the template attribute changed</text>
</svg>`;

const icCheck = iconSvg('<circle cx="12" cy="12" r="9"/><path d="M8.5 12.5l2.5 2.5 4.5-5"/>', '#2f7d4f', 40);
const icUnless = iconSvg('<circle cx="12" cy="12" r="9"/><path d="M8.5 8.5l7 7"/>', '#b85a2b', 40);
const icPipes = iconSvg('<path d="M5 5v14M19 5v14M9 9h6M9 15h4"/>', '#336791', 40);

export const slides = lamDeck({ chuong: 'Chapter 19 — Server-rendered pages', bai: '19.2' }, [
  {
    cover: true,
    t: 'Thymeleaf basics:<br>expressions, loops,<br>conditions & safe output',
    sub: 'Natural HTML templates, the five expressions,<br>and why th:utext on user data is stored XSS.',
  },

  {
    t: 'What you will get from this lesson',
    to: true,
    giua: true,
    body: `
<ul>
<li><b>Natural templates</b>: valid HTML on disk and live through Spring</li>
<li>The <b>five expressions</b>: ${c('${…}')}, ${c('*{…}')}, ${c('@{…}')}, ${c('#{…}')}, ${c('~{…}')}</li>
<li>Loops (${c('th:each')}) and conditions (${c('th:if')} / ${c('th:unless')})</li>
<li>Context-aware URLs (${c('@{…}')}) and literal substitution (${c('|…|')})</li>
<li>Why ${c('th:text')} is safe and ${c('th:utext')} on user data is <b>stored XSS</b></li>
</ul>
${two(
  box('Where this fits in Chapter 19', 'Lesson <b>19.2</b> covers core syntax; <b>19.3</b> uses <code class="i">*{…}</code> for forms; <b>19.4</b> uses <code class="i">~{…}</code> for shared layouts.', 'lam'),
  box('Measured on a real server', 'Every template, <code class="i">curl</code> request, and HTML response in this deck comes from a live Spring Boot run.', 'xanh'),
)}`,
  },

  {
    t: 'Everyday example first: a draft form with placeholders',
    body: `
${formMetaphor()}
<p style="font-size:22px;margin:0">Think of a template like a printed form with light pencil drafts in the blanks. A designer can check spacing immediately, and Spring replaces every pencil mark with real data when a user visits the page.</p>
${two(
  box('Opened raw from disk', 'You see placeholder text (<b>name</b>, <b>cat</b>, <b>AVAILABLE</b>) — still valid HTML.', ''),
  box('Rendered through Spring', 'Every <code class="i">th:*</code> attribute replaces the placeholder beside it with real Model data.', 'xanh'),
)}`,
  },

  {
    t: 'What is a “natural template”?',
    body: `
${naturalTemplate()}
<p style="font-size:22px;margin:0">${kw('Natural template', 'valid HTML file + extra th:* attributes')} — designers and back-end developers can open, style, and version-control the <b>exact same file</b>.</p>
${two(
  box('Why browsers do not complain', 'HTML browsers silently ignore attributes they do not know, so <code class="i">th:text</code> never breaks a raw preview.', 'lam'),
  box('What leaves the server', 'Thymeleaf strips every <code class="i">th:*</code> attribute at render time — browsers receive clean standard HTML.', 'xanh'),
)}`,
  },

  {
    t: 'Five expressions cover almost everything',
    body: `
${hub(['Thymeleaf', 'expressions'], [
  { t: '${…}', s: 'Model variable (SpEL)', mau: '#336791' },
  { t: '*{…}', s: 'Field of th:object (19.3)', mau: '#e08a1e' },
  { t: '@{…}', s: 'URL + path & query params', mau: '#2f7d4f' },
  { t: '#{…}', s: 'messages.properties (i18n)', mau: '#7b4fa0' },
  { t: '~{…}', s: 'Fragment / layout (19.4)', mau: '#b85a2b' },
], { h: 390, bw: 295, bh: 76, fs: 20 })}
${box('One rule to remember', 'Every dynamic value in Thymeleaf starts with <b>one of these five symbols</b> — learn them once and you can read any template.', 'lam')}`,
  },

  {
    t: 'The five expressions in detail',
    body: `
${bang(
  ['Expression', 'What it reads', 'Example', 'Used for'],
  [
    [c('${…}'), 'Variable from the Model (Spring EL)', `${c('${g.name}')}, ${c('${items.size()}')}`, 'Displaying values, loops, conditions'],
    [c('*{…}'), `Field of the selected ${c('th:object')}`, `${c('*{name}')}, ${c('*{category}')}`, 'Form fields (Lesson 19.3)'],
    [c('@{…}'), 'URL with context path & parameters', c('@{/admin/gear/{id}(id=${g.id})}'), 'Links, form actions, CSS/JS'],
    [c('#{…}'), `Message from ${c('messages.properties')}`, c('#{gear.title}'), 'Vietnamese / English labels'],
    [c('~{…}'), 'Template fragment reference', c('~{layout :: main}'), 'Shared layouts (Lesson 19.4)'],
  ],
  { crit: true, co: 19 },
)}
${box('Quick memory hook', '<b>$</b> = data value · <b>*</b> = field inside selected object · <b>@</b> = web address (URL) · <b>#</b> = message key · <b>~</b> = reusable fragment.', 'xanh')}`,
  },

  {
    t: 'Looping over the Model with th:each',
    body: `
<p style="font-size:22px;margin:0">Put ${c('th:each')} on the tag you want repeated once per element in a Model list:</p>
${xml(`<table>
  <tr><th>#</th><th>Name</th><th>Category</th><th>Status</th></tr>
  <tr th:each="g : \${items}">
    <td th:text="\${g.id}">1</td><td th:text="\${g.name}">name</td>
    <td th:text="\${g.category}">cat</td><td th:text="\${g.status}">AVAILABLE</td>
  </tr>
</table>`, { hl: [3] })}
${two(
  box('How the loop reads', '<code class="i">g : ${items}</code> binds each element of the Model attribute <code class="i">items</code> to local variable <code class="i">g</code> for one copy of <code class="i">&lt;tr&gt;</code>.', 'xanh'),
  box('Why 1, name, cat are there', 'Those inner values are <b>only placeholders</b> for anyone opening the raw HTML file from disk — Spring overwrites them.', 'lam'),
)}`,
  },

  {
    t: 'How th:each expands one &lt;tr&gt; into many',
    body: `
${loopExpand()}
${box('Common mistake: putting th:each on the wrong tag', 'Put <code class="i">th:each</code> on the element that repeats (<code class="i">&lt;tr&gt;</code> or <code class="i">&lt;li&gt;</code>), <b>not</b> on <code class="i">&lt;table&gt;</code> or <code class="i">&lt;ul&gt;</code> — otherwise Thymeleaf duplicates the entire table for every item.', 'do2')}`,
  },

  {
    t: 'Conditions and literal substitution',
    body: `
${xml(`<p th:if="\${g.status.name() == 'AVAILABLE'}">
  Ready to lend
</p>
<p th:unless="\${g.status.name() == 'AVAILABLE'}"
   th:text="|Not available: \${g.status}|">
  status
</p>`, { hl: [1, 4, 5] })}
${icards([
  [icCheck, 'th:if', 'Keeps the element only when true; <strong>removes the tag</strong> from HTML when false.'],
  [icUnless, 'th:unless', 'Exact opposite of <code class="i">th:if</code> — renders the tag only when the condition is false.'],
  [icPipes, '|… ${…}|', '<strong>Literal substitution</strong>: mixes text and expressions without messy <code class="i">+</code> concatenation.'],
], 3, { fs: 18 })}
${box('Enum comparison tip', 'Comparing an enum with <code class="i">g.status.name() == \'AVAILABLE\'</code> stays explicit and avoids SpEL type mismatches.', 'lam')}`,
  },

  {
    t: 'Building URLs with @{…}',
    body: `
${urlAnatomy()}
${two(
  box('Path vs query parameters', 'Arguments matching a <code class="i">{placeholder}</code> fill the path (<code class="i">/admin/gear/10</code>). Any leftover arguments automatically become a query string (<code class="i">?ref=list</code>).', 'xanh'),
  box('Why not plain href="..."?', 'Hardcoded strings break if the app is deployed under a context path and skip automatic URL parameter encoding.', ''),
)}`,
  },

  {
    t: 'th:text vs th:utext — measured on a real server (1/2)',
    body: `
<p style="font-size:21px;margin:0">Template rendering the same ${c('${g.name}')} twice, plus ${c('th:if')}, ${c('th:unless')}, and ${c('th:href')}:</p>
${xml(`<p>th:text  → <b th:text="\${g.name}">name</b></p>
<p>th:utext → <b th:utext="\${g.name}">name</b></p>
<p th:if="\${g.status.name() == 'AVAILABLE'}">Ready to lend</p>
<p th:unless="\${g.status.name() == 'AVAILABLE'}"
   th:text="|Not available: \${g.status}|">status</p>
<a th:href="@{/admin/gear/{id}(id=\${g.id}, ref='list')}">permalink</a>`, { sm: true, hl: [1, 2] })}
${term(`$ curl -s -X POST localhost:8090/api/gear \\
  -H "Authorization: Bearer $STAFF" -H "Content-Type: application/json" \\
  -d '{"name":"<script>alert(1)</script>","category":"test"}'
{"id":10,"name":"<script>alert(1)</script>","category":"test","status":"AVAILABLE"}`, { sm: true, hl: [4] })}
${box('The API accepted it — and that is fine', 'To the JSON API, <code class="i">"&lt;script&gt;alert(1)&lt;/script&gt;"</code> is just a string. Safe output is the <b>HTML template’s</b> responsibility.', 'lam')}`,
  },

  {
    t: 'th:text vs th:utext — the real HTML output (2/2)',
    body: `
${term(`$ curl -s -b cookies localhost:8090/admin/gear/10 | grep -E '<p|<a '
<p>th:text  → <b>&lt;script&gt;alert(1)&lt;/script&gt;</b></p>
<p>th:utext → <b><script>alert(1)</script></b></p>
<p>Ready to lend</p>
<a href="/admin/gear/10?ref=list">permalink</a>`, { hl: [2, 3] })}
${two(
  box('th:text — SAFE (escaped)', 'Turned <code class="i">&lt;</code> and <code class="i">&gt;</code> into HTML entities (<code class="i">&amp;lt;script&amp;gt;</code>). The browser prints literal characters, never runs code.', 'xanh'),
  box('th:utext — DANGEROUS (raw)', 'Emitted a <b>live <code class="i">&lt;script&gt;</code> tag</b> straight into the page. Every staff member opening item 10 executes it in their authenticated session.', 'do2'),
)}
${box('Notice lines 4 & 5 too', 'Line 4: <code class="i">th:if</code> printed <b>Ready to lend</b> while <code class="i">th:unless</code> removed its <code class="i">&lt;p&gt;</code> completely.<br>Line 5: <code class="i">@{…}</code> filled <code class="i">{id}</code> and appended <code class="i">ref</code> as a query parameter → <code class="i">/admin/gear/10?ref=list</code>.', 'lam')}`,
  },

  {
    t: 'Hacker’s view: how th:utext causes Stored XSS',
    body: `
${xssFlow()}
${box('Why admin pages are high-value targets', 'Staff browsers carry privileged <b>session cookies</b>. One <code class="i">th:utext</code> on user-controlled text lets an attacker run JavaScript inside every staff member’s session the moment they inspect the record.', 'do2')}`,
  },

  {
    t: 'Trap: th:utext on user data — Wrong vs Right',
    body: `
${vsd(
  `${xml(`<b th:utext="\${g.name}">name</b>`, { sm: true })}
<p style="font-size:18px;margin:8px 0 0">Renders: ${c('<b><script>alert(1)</script></b>')}<br><b>Stored XSS</b> whenever data comes from users or APIs.</p>`,
  `${xml(`<b th:text="\${g.name}">name</b>`, { sm: true })}
<p style="font-size:18px;margin:8px 0 0">Renders: ${c('<b>&lt;script&gt;…&lt;/script&gt;</b>')}<br>Use ${c('th:utext')} <b>only</b> for HTML you produced &amp; sanitised.</p>`,
  '✗ Wrong — Stored XSS',
  '✓ Right — Safe by default',
)}
${bang(
  ['Raw character', c('<'), c('>'), c('&'), c('"')],
  [['th:text outputs', c('&lt;'), c('&gt;'), c('&amp;'), c('&quot;')]],
  { crit: true, co: 20 },
)}
${box('Team audit rule', 'Run <code class="i">grep -rn "th:utext" src/main/resources/templates/</code> before shipping — any match you cannot justify in writing is a bug.', 'lam')}`,
  },

  {
    t: 'Practice (15 minutes)',
    body: `
${steps([
  `Render the list of your main resource with ${c('th:each')}, and a detail page with ${c('th:if')} for one state.`,
  `Create a record whose name is an HTML ${c('<script>')} tag through your API; open it with ${c('th:text')}, then with ${c('th:utext')}; view the page source both times.`,
  `Change ${c('th:utext')} back to ${c('th:text')} and add a line to ${c('SECURITY.md')} (milestone 11).`,
])}
${bang(
  ['Template attribute', 'View Page Source shows', 'Browser behaviour'],
  [
    [c('th:text="${g.name}"'), c('&lt;script&gt;alert(1)&lt;/script&gt;'), 'Prints literal text — safe'],
    [c('th:utext="${g.name}"'), c('<script>alert(1)</script>'), 'Runs JS — stored XSS (revert!)'],
  ],
  { crit: true, co: 19 },
)}
${two(
  box('Done when', 'Page source shows <code class="i">&amp;lt;script&amp;gt;</code> for user data everywhere, and <code class="i">grep templates/</code> for <code class="i">th:utext</code> returns nothing you cannot justify.', 'xanh'),
  box('Tip: inspect raw source', 'Use <code class="i">curl</code> or <b>View Page Source</b> (Ctrl+U / Cmd+Option+U), not DevTools Elements, to see literal <code class="i">&amp;lt;script&amp;gt;</code> entities.', 'lam'),
)}`,
  },

  {
    t: 'Check yourself',
    to: true,
    giua: true,
    body: `
<ol>
<li>Why is a Thymeleaf file a <b>natural template</b>, and what happens to placeholder ${c('name')} in ${c('<td th:text="${g.name}">name</td>')}?</li>
<li>In ${c("@{/admin/gear/{id}(id=${g.id}, ref='list')}")}, where does ${c('id')} go and where does ${c('ref')} go?</li>
<li>Why is ${c('th:utext="${g.name}"')} <b>stored XSS</b> even though the API accepted ${c('<script>')} as valid JSON?</li>
</ol>
${box('Answers', '1) Valid HTML previews from disk with placeholders; Spring replaces inner text with <code class="i">g.name</code>. 2) <code class="i">id</code> fills the path (<code class="i">/admin/gear/10</code>); <code class="i">ref</code> becomes <code class="i">?ref=list</code>. 3) The API stores raw text, so the template must escape it; <code class="i">th:utext</code> emits a live <code class="i">&lt;script&gt;</code> that runs with the staff session cookie.', 'xanh')}`,
  },

  {
    t: 'Summary & next up',
    body: `
<ul>
<li>${c('${}')} Model · ${c('*{}')} form object · ${c('@{}')} URLs · ${c('#{}')} messages · ${c('~{}')} fragments</li>
<li>${c('th:each')} repeats tags · ${c('th:if')} / ${c('th:unless')} toggle tags · ${c('|…|')} substitutes literals</li>
<li><b>${c('th:text')} escapes HTML; ${c('th:utext')} does not</b> — never use ${c('th:utext')} on user data</li>
<li>Templates stay valid HTML, so placeholders show when opened raw from disk</li>
</ul>
${flow([
  { t: '19.2 Basics', s: 'expressions · loops · XSS', mau: '#2f7d4f' },
  { t: '19.3 Forms', s: 'th:object & *{…}', mau: '#336791' },
  { t: '19.4 Layouts', s: 'fragments & ~{…}', mau: '#e08a1e' },
], { h: 140, fs: 21 })}
${box('Official reference', '<b>Tutorial: Using Thymeleaf (3.1)</b> — Standard expressions, iteration, conditionals<br><code class="i">thymeleaf.org/doc/tutorials/3.1/usingthymeleaf.html</code>', 'lam')}`,
  },
]);
