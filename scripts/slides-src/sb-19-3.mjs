/**
 * sb-19-3 — Spring Boot · Chapter 19 · Lesson 19.3 "Forms: th:object, th:field, BindingResult and Post/Redirect/Get"
 * Source: content/courses/spring-boot › Lesson 19.3 (Spring Boot 4 · Java 21 · Thymeleaf).
 */
import {
  lamDeck, java, xml, term, bang, two, box, steps, cards, icards, iconSvg, flow, vsd, c,
} from './_sb-chung.mjs';

export const deck = {
  key: 'sb-19-3',
  code: 'SB 19.3',
  title: 'Forms: th:object, th:field, BindingResult & PRG',
  sub: 'th:object · th:field · BindingResult · Post/Redirect/Get · Flash attributes',
};

/* SVG 0 — Everyday analogy: paper form at a service desk. */
const paperDesk = () => `<svg viewBox="0 0 1110 292" width="1110" height="292" font-family="Arial">
  <defs>
    <marker id="dA" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#b85a2b"/></marker>
  </defs>
  <rect x="10" y="10" width="340" height="272" rx="14" fill="#fdf0ee" stroke="#c0392b" stroke-width="2.5"/>
  <text x="180" y="42" text-anchor="middle" font-size="20" font-weight="800" fill="#a52a1d">1. Missing a line?</text>
  <rect x="70" y="56" width="220" height="148" rx="8" fill="#fff" stroke="#d4a5a0" stroke-width="2"/>
  <text x="86" y="92" font-size="16" fill="#555">Name:</text>
  <rect x="146" y="72" width="128" height="28" rx="14" fill="#fdf0ee" stroke="#c0392b" stroke-width="2.5"/>
  <text x="210" y="92" text-anchor="middle" font-size="17" font-weight="800" fill="#c0392b">blank!</text>
  <text x="86" y="136" font-size="16" fill="#555">Cat:</text>
  <rect x="146" y="116" width="128" height="28" rx="5" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="1.8"/>
  <text x="210" y="136" text-anchor="middle" font-size="16" font-family="Menlo,monospace" fill="#1f6b40">audio ✓</text>
  <text x="180" y="182" text-anchor="middle" font-size="16" font-weight="700" fill="#a52a1d">Circled — kept intact</text>
  <text x="180" y="236" text-anchor="middle" font-size="17" fill="#404040">Clerk hands back your</text>
  <text x="180" y="260" text-anchor="middle" font-size="17" font-weight="700" fill="#a52a1d">exact sheet with a mark</text>

  <line x1="354" y1="146" x2="380" y2="146" stroke="#b85a2b" stroke-width="3.5" marker-end="url(#dA)"/>

  <rect x="385" y="10" width="340" height="272" rx="14" fill="#fff7ef" stroke="#e08a1e" stroke-width="2.5"/>
  <text x="555" y="42" text-anchor="middle" font-size="20" font-weight="800" fill="#b85a2b">2. All lines valid</text>
  <rect x="445" y="56" width="220" height="148" rx="8" fill="#fff" stroke="#e3c9ae" stroke-width="2"/>
  <text x="462" y="90" font-size="16" font-family="Menlo,monospace" fill="#1f6b40">Name: Shure SM58</text>
  <text x="462" y="120" font-size="16" font-family="Menlo,monospace" fill="#1f6b40">Cat:  audio</text>
  <rect x="465" y="144" width="180" height="40" rx="8" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="555" y="170" text-anchor="middle" font-size="17" font-weight="800" fill="#1f6b40">FILED · RECEIPT</text>
  <text x="555" y="236" text-anchor="middle" font-size="17" fill="#404040">Clerk files it once &amp; gives</text>
  <text x="555" y="260" text-anchor="middle" font-size="17" font-weight="700" fill="#b85a2b">a one-time receipt slip</text>

  <line x1="729" y1="146" x2="755" y2="146" stroke="#b85a2b" stroke-width="3.5" marker-end="url(#dA)"/>

  <rect x="760" y="10" width="340" height="272" rx="14" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="930" y="42" text-anchor="middle" font-size="20" font-weight="800" fill="#1f6b40">3. Glance at the board</text>
  <rect x="820" y="56" width="220" height="148" rx="8" fill="#fff" stroke="#9fd0b2" stroke-width="2"/>
  <rect x="834" y="70" width="192" height="32" rx="6" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="1.5"/>
  <text x="930" y="92" text-anchor="middle" font-size="16" font-weight="700" fill="#1f6b40">Added Shure SM58</text>
  <text x="840" y="130" font-size="16" fill="#404040">• Shure SM58 (audio)</text>
  <text x="840" y="158" font-size="16" fill="#777">• Look again (F5)?</text>
  <text x="930" y="186" text-anchor="middle" font-size="16" font-weight="700" fill="#1f6b40">Read-only — 1 copy</text>
  <text x="930" y="236" text-anchor="middle" font-size="17" fill="#404040">Checking the board again</text>
  <text x="930" y="260" text-anchor="middle" font-size="17" font-weight="700" fill="#1f6b40">never submits twice</text>
</svg>`;

/* SVG 1 — One @Valid record, two front doors (API + HTML form). */
const twoDoors = () => `<svg viewBox="0 0 1110 260" width="1110" height="260" font-family="Arial">
  <defs>
    <marker id="arrB" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#336791"/></marker>
    <marker id="arrG" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#2f7d4f"/></marker>
    <marker id="arrO" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#b85a2b"/></marker>
  </defs>
  <rect x="10" y="16" width="290" height="96" rx="12" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <text x="155" y="48" text-anchor="middle" font-size="20" font-weight="800" fill="#245077">POST /api/gear</text>
  <text x="155" y="75" text-anchor="middle" font-size="16" fill="#555">@RequestBody · JSON</text>
  <text x="155" y="99" text-anchor="middle" font-size="16" font-weight="700" fill="#336791">→ 400 JSON / 201</text>

  <rect x="10" y="148" width="290" height="96" rx="12" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="155" y="180" text-anchor="middle" font-size="20" font-weight="800" fill="#1f6b40">POST /admin/gear</text>
  <text x="155" y="207" text-anchor="middle" font-size="16" fill="#555">@ModelAttribute · HTML</text>
  <text x="155" y="231" text-anchor="middle" font-size="16" font-weight="700" fill="#2f7d4f">→ Form errors / 302</text>

  <path d="M302,64 C362,64 362,112 414,112" fill="none" stroke="#336791" stroke-width="3" marker-end="url(#arrB)"/>
  <path d="M302,196 C362,196 362,148 414,148" fill="none" stroke="#2f7d4f" stroke-width="3" marker-end="url(#arrG)"/>

  <rect x="420" y="34" width="330" height="192" rx="14" fill="#fff7ef" stroke="#e08a1e" stroke-width="3"/>
  <text x="585" y="70" text-anchor="middle" font-size="22" font-weight="800" fill="#b85a2b">@Valid CreateGear</text>
  <text x="585" y="98" text-anchor="middle" font-size="16" fill="#666">One Java record · one rulebook</text>
  <rect x="444" y="116" width="282" height="90" rx="8" fill="#fff" stroke="#e3c9ae" stroke-width="2"/>
  <text x="462" y="150" font-size="16" font-family="Menlo,monospace" fill="#333">@NotBlank String name</text>
  <text x="462" y="184" font-size="16" font-family="Menlo,monospace" fill="#333">@Size     String category</text>

  <line x1="752" y1="130" x2="830" y2="130" stroke="#b85a2b" stroke-width="3.5" marker-end="url(#arrO)"/>
  <text x="791" y="114" text-anchor="middle" font-size="16" font-weight="700" fill="#b85a2b">valid</text>

  <rect x="838" y="62" width="262" height="136" rx="14" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <text x="969" y="106" text-anchor="middle" font-size="21" font-weight="800" fill="#245077">gears.create(form)</text>
  <text x="969" y="138" text-anchor="middle" font-size="17" fill="#555">Shared service logic</text>
  <text x="969" y="168" text-anchor="middle" font-size="17" font-weight="700" fill="#1f6b40">→ Saved once in DB</text>
</svg>`;

/* SVG 2 — How Thymeleaf expands th:action, th:field, and th:errors into HTML. */
const fieldExpand = () => `<svg viewBox="0 0 1110 315" width="1110" height="315" font-family="Arial">
  <defs>
    <marker id="arrE" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#b85a2b"/></marker>
  </defs>
  <text x="242" y="24" text-anchor="middle" font-size="18" font-weight="800" fill="#b85a2b">Thymeleaf template</text>
  <text x="830" y="24" text-anchor="middle" font-size="18" font-weight="800" fill="#1f6b40">Rendered HTML sent to browser</text>

  <rect x="10" y="38" width="465" height="78" rx="10" fill="#fff7ef" stroke="#e08a1e" stroke-width="2"/>
  <text x="26" y="70" font-size="16" font-family="Menlo,monospace" fill="#333">&lt;form th:action="@{/admin/gear}"</text>
  <text x="26" y="97" font-size="16" font-family="Menlo,monospace" font-weight="700" fill="#b85a2b">      th:object="\${form}" method="post"&gt;</text>
  <line x1="478" y1="77" x2="552" y2="77" stroke="#b85a2b" stroke-width="3" marker-end="url(#arrE)"/>
  <text x="515" y="65" text-anchor="middle" font-size="16" font-weight="700" fill="#b85a2b">adds</text>
  <rect x="560" y="38" width="540" height="78" rx="10" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2"/>
  <text x="576" y="70" font-size="16" font-family="Menlo,monospace" fill="#333">&lt;form action="/admin/gear" method="post"&gt;</text>
  <text x="576" y="97" font-size="16" font-family="Menlo,monospace" font-weight="700" fill="#1f6b40">  &lt;input type="hidden" name="_csrf" ...&gt;</text>

  <rect x="10" y="132" width="465" height="78" rx="10" fill="#fff7ef" stroke="#e08a1e" stroke-width="2"/>
  <text x="26" y="164" font-size="16" font-family="Menlo,monospace" font-weight="700" fill="#b85a2b">&lt;input th:field="*{category}"</text>
  <text x="26" y="191" font-size="16" font-family="Menlo,monospace" fill="#555">       placeholder="Category"&gt;</text>
  <line x1="478" y1="171" x2="552" y2="171" stroke="#b85a2b" stroke-width="3" marker-end="url(#arrE)"/>
  <text x="515" y="159" text-anchor="middle" font-size="16" font-weight="700" fill="#b85a2b">writes 3</text>
  <rect x="560" y="132" width="540" height="78" rx="10" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2"/>
  <text x="576" y="164" font-size="16" font-family="Menlo,monospace" fill="#333">&lt;input placeholder="Category"</text>
  <text x="576" y="191" font-size="16" font-family="Menlo,monospace" font-weight="700" fill="#1f6b40">  id="category" name="category" value="audio"&gt;</text>

  <rect x="10" y="226" width="465" height="78" rx="10" fill="#fff7ef" stroke="#e08a1e" stroke-width="2"/>
  <text x="26" y="258" font-size="16" font-family="Menlo,monospace" fill="#333">&lt;span th:if="\${#fields.hasErrors('name')}"</text>
  <text x="26" y="285" font-size="16" font-family="Menlo,monospace" font-weight="700" fill="#b85a2b">      th:errors="*{name}"&gt;error&lt;/span&gt;</text>
  <line x1="478" y1="265" x2="552" y2="265" stroke="#b85a2b" stroke-width="3" marker-end="url(#arrE)"/>
  <text x="515" y="253" text-anchor="middle" font-size="16" font-weight="700" fill="#b85a2b">reads</text>
  <rect x="560" y="226" width="540" height="78" rx="10" fill="#fdf0ee" stroke="#c0392b" stroke-width="2"/>
  <text x="576" y="260" font-size="16" font-family="Menlo,monospace" font-weight="700" fill="#c0392b">&lt;span class="error"&gt;must not be blank&lt;/span&gt;</text>
  <text x="576" y="288" font-size="16" fill="#666">Shown only when BindingResult has an error</text>
</svg>`;

/* SVG 3 — Without PRG: POST renders 200 OK directly -> F5 duplicates the row. */
const noPrg = () => `<svg viewBox="0 0 1110 310" width="1110" height="310" font-family="Arial">
  <defs>
    <marker id="mB" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#336791"/></marker>
    <marker id="mG" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#2f7d4f"/></marker>
    <marker id="mO" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#b85a2b"/></marker>
    <marker id="mR" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#c0392b"/></marker>
  </defs>
  <rect x="55" y="6" width="210" height="44" rx="8" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <text x="160" y="35" text-anchor="middle" font-size="20" font-weight="800" fill="#245077">Browser</text>
  <rect x="445" y="6" width="220" height="44" rx="8" fill="#fff7ef" stroke="#e08a1e" stroke-width="2.5"/>
  <text x="555" y="35" text-anchor="middle" font-size="20" font-weight="800" fill="#b85a2b">Spring Controller</text>
  <rect x="845" y="6" width="210" height="44" rx="8" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="950" y="35" text-anchor="middle" font-size="20" font-weight="800" fill="#1f6b40">Database</text>

  <line x1="160" y1="50" x2="160" y2="304" stroke="#c9d5e2" stroke-width="2.5" stroke-dasharray="6 5"/>
  <line x1="555" y1="50" x2="555" y2="304" stroke="#e3c9ae" stroke-width="2.5" stroke-dasharray="6 5"/>
  <line x1="950" y1="50" x2="950" y2="304" stroke="#9fd0b2" stroke-width="2.5" stroke-dasharray="6 5"/>

  <line x1="168" y1="88" x2="546" y2="88" stroke="#336791" stroke-width="3" marker-end="url(#mB)"/>
  <text x="357" y="78" text-anchor="middle" font-size="17" font-weight="700" fill="#245077">1. POST /admin/gear (Shure SM58)</text>

  <line x1="564" y1="104" x2="940" y2="104" stroke="#2f7d4f" stroke-width="3" marker-end="url(#mG)"/>
  <text x="752" y="94" text-anchor="middle" font-size="17" font-weight="700" fill="#1f6b40">INSERT Row #1</text>

  <line x1="546" y1="146" x2="168" y2="146" stroke="#b85a2b" stroke-width="3" marker-end="url(#mO)"/>
  <text x="357" y="136" text-anchor="middle" font-size="17" font-weight="700" fill="#b85a2b">2. 200 OK — renders HTML directly</text>

  <rect x="20" y="168" width="280" height="42" rx="8" fill="#fdf0ee" stroke="#c0392b" stroke-width="2.5"/>
  <text x="160" y="195" text-anchor="middle" font-size="18" font-weight="800" fill="#c0392b">User presses F5 (Refresh)</text>

  <line x1="168" y1="242" x2="546" y2="242" stroke="#c0392b" stroke-width="3.5" marker-end="url(#mR)"/>
  <text x="357" y="232" text-anchor="middle" font-size="17" font-weight="800" fill="#c0392b">3. Replays POST /admin/gear!</text>

  <line x1="564" y1="256" x2="940" y2="256" stroke="#c0392b" stroke-width="3.5" marker-end="url(#mR)"/>
  <text x="752" y="246" text-anchor="middle" font-size="17" font-weight="800" fill="#c0392b">INSERT Row #2 — DUPLICATE!</text>

  <rect x="820" y="272" width="260" height="34" rx="7" fill="#c0392b"/>
  <text x="950" y="295" text-anchor="middle" font-size="17" font-weight="800" fill="#fff">2 rows for Shure SM58!</text>
</svg>`;

/* SVG 4 — With PRG: POST -> 302 Redirect -> GET -> F5 safe! */
const withPrg = () => `<svg viewBox="0 0 1110 340" width="1110" height="340" font-family="Arial">
  <defs>
    <marker id="pB" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#336791"/></marker>
    <marker id="pG" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#2f7d4f"/></marker>
    <marker id="pO" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#b85a2b"/></marker>
  </defs>
  <rect x="55" y="6" width="210" height="44" rx="8" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <text x="160" y="35" text-anchor="middle" font-size="20" font-weight="800" fill="#245077">Browser</text>
  <rect x="445" y="6" width="220" height="44" rx="8" fill="#fff7ef" stroke="#e08a1e" stroke-width="2.5"/>
  <text x="555" y="35" text-anchor="middle" font-size="20" font-weight="800" fill="#b85a2b">Spring Controller</text>
  <rect x="845" y="6" width="210" height="44" rx="8" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="950" y="35" text-anchor="middle" font-size="20" font-weight="800" fill="#1f6b40">Database</text>

  <line x1="160" y1="50" x2="160" y2="334" stroke="#c9d5e2" stroke-width="2.5" stroke-dasharray="6 5"/>
  <line x1="555" y1="50" x2="555" y2="334" stroke="#e3c9ae" stroke-width="2.5" stroke-dasharray="6 5"/>
  <line x1="950" y1="50" x2="950" y2="334" stroke="#9fd0b2" stroke-width="2.5" stroke-dasharray="6 5"/>

  <line x1="168" y1="84" x2="546" y2="84" stroke="#336791" stroke-width="3" marker-end="url(#pB)"/>
  <text x="357" y="74" text-anchor="middle" font-size="17" font-weight="700" fill="#245077">1. POST /admin/gear (Shure SM58)</text>

  <line x1="564" y1="98" x2="940" y2="98" stroke="#2f7d4f" stroke-width="3" marker-end="url(#pG)"/>
  <text x="752" y="88" text-anchor="middle" font-size="17" font-weight="700" fill="#1f6b40">INSERT Row #1 (once)</text>

  <line x1="546" y1="136" x2="168" y2="136" stroke="#b85a2b" stroke-width="3" marker-end="url(#pO)"/>
  <text x="357" y="126" text-anchor="middle" font-size="17" font-weight="800" fill="#b85a2b">2. 302 Found · Location: /admin/gear</text>

  <line x1="168" y1="176" x2="546" y2="176" stroke="#2f7d4f" stroke-width="3" marker-end="url(#pG)"/>
  <text x="357" y="166" text-anchor="middle" font-size="17" font-weight="800" fill="#1f6b40">3. GET /admin/gear (automatic)</text>

  <line x1="546" y1="214" x2="168" y2="214" stroke="#2f7d4f" stroke-width="3" marker-end="url(#pG)"/>
  <text x="357" y="204" text-anchor="middle" font-size="17" fill="#1f6b40">4. 200 OK — list page + flash message</text>

  <rect x="20" y="234" width="280" height="38" rx="8" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="160" y="259" text-anchor="middle" font-size="18" font-weight="800" fill="#1f6b40">User presses F5 (Refresh)</text>

  <line x1="168" y1="310" x2="546" y2="310" stroke="#2f7d4f" stroke-width="3.5" marker-end="url(#pG)"/>
  <text x="357" y="300" text-anchor="middle" font-size="17" font-weight="800" fill="#1f6b40">5. Repeats harmless GET /admin/gear</text>

  <rect x="820" y="292" width="260" height="36" rx="7" fill="#2f7d4f"/>
  <text x="950" y="316" text-anchor="middle" font-size="17" font-weight="800" fill="#fff">Still 1 row — safe!</text>
</svg>`;

/* SVG 5 — Flash attribute 3-request lifecycle via HTTP Session. */
const flashLife = () => `<svg viewBox="0 0 1110 245" width="1110" height="245" font-family="Arial">
  <defs>
    <marker id="fA" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#b85a2b"/></marker>
  </defs>
  <rect x="10" y="10" width="334" height="225" rx="12" fill="#fff7ef" stroke="#e08a1e" stroke-width="2.5"/>
  <text x="177" y="40" text-anchor="middle" font-size="19" font-weight="800" fill="#b85a2b">1. POST /admin/gear</text>
  <text x="177" y="66" text-anchor="middle" font-size="16" fill="#555">flash.addFlashAttribute(...)</text>
  <rect x="26" y="84" width="302" height="74" rx="8" fill="#fff" stroke="#e08a1e" stroke-width="2" stroke-dasharray="5 4"/>
  <text x="177" y="112" text-anchor="middle" font-size="16" font-weight="700" fill="#b85a2b">HTTP Session (FlashMap)</text>
  <text x="177" y="140" text-anchor="middle" font-size="16" font-family="Menlo,monospace" fill="#333">msg = "Added Shure SM58"</text>
  <text x="177" y="198" text-anchor="middle" font-size="16" font-weight="700" fill="#336791">Returns 302 redirect</text>

  <line x1="348" y1="122" x2="383" y2="122" stroke="#b85a2b" stroke-width="3.5" marker-end="url(#fA)"/>

  <rect x="388" y="10" width="334" height="225" rx="12" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="555" y="40" text-anchor="middle" font-size="19" font-weight="800" fill="#1f6b40">2. GET /admin/gear</text>
  <text x="555" y="66" text-anchor="middle" font-size="16" fill="#555">Spring moves msg → Model</text>
  <rect x="404" y="84" width="302" height="74" rx="8" fill="#fff" stroke="#2f7d4f" stroke-width="2"/>
  <text x="555" y="112" text-anchor="middle" font-size="16" font-weight="700" fill="#1f6b40">Rendered once on page:</text>
  <text x="555" y="140" text-anchor="middle" font-size="16" font-family="Menlo,monospace" fill="#1f6b40">&lt;p class="flash"&gt;Added …&lt;/p&gt;</text>
  <text x="555" y="198" text-anchor="middle" font-size="16" font-weight="700" fill="#c0392b">Deleted from Session</text>

  <line x1="726" y1="122" x2="761" y2="122" stroke="#b85a2b" stroke-width="3.5" marker-end="url(#fA)"/>

  <rect x="766" y="10" width="334" height="225" rx="12" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <text x="933" y="40" text-anchor="middle" font-size="19" font-weight="800" fill="#245077">3. User presses F5</text>
  <text x="933" y="66" text-anchor="middle" font-size="16" fill="#555">Another GET /admin/gear</text>
  <rect x="782" y="84" width="302" height="74" rx="8" fill="#fff" stroke="#bfbfbf" stroke-width="2" stroke-dasharray="5 4"/>
  <text x="933" y="112" text-anchor="middle" font-size="16" fill="#777">FlashMap is empty</text>
  <text x="933" y="140" text-anchor="middle" font-size="16" font-family="Menlo,monospace" fill="#777">th:if="\${msg}" → false</text>
  <text x="933" y="198" text-anchor="middle" font-size="16" font-weight="700" fill="#245077">Banner cleanly disappears</text>
</svg>`;

/* Icons for Learning Goals (slide 2). */
const icoShield = iconSvg('<path d="M12 3l7 3v5c0 5-3.5 8.5-7 10-3.5-1.5-7-5-7-10V6l7-3z"/><path d="M9 12l2 2 4-4"/>', '#336791');
const icoForm = iconSvg('<rect x="4" y="3" width="16" height="18" rx="2"/><line x1="8" y1="8" x2="16" y2="8"/><line x1="8" y1="12" x2="16" y2="12"/><line x1="8" y1="16" x2="12" y2="16"/>', '#2f7d4f');
const icoLoop = iconSvg('<path d="M17 2l4 4-4 4"/><path d="M3 11V9a4 4 0 0 1 4-4h14"/><path d="M7 22l-4-4 4-4"/><path d="M21 13v2a4 4 0 0 1-4 4H3"/>', '#e08a1e');
const icoWarn = iconSvg('<path d="M10.3 3.9L1.8 18a2 2 0 0 0 1.7 3h17a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0z"/><line x1="12" y1="9" x2="12" y2="13"/><circle cx="12" cy="17" r="0.6" fill="#c0392b"/>', '#c0392b');

export const slides = lamDeck({ chuong: 'Chapter 19 — Server-rendered pages', bai: '19.3' }, [
  {
    cover: true,
    t: 'Forms: th:object, th:field,<br>BindingResult &amp; PRG',
    sub: 'Show errors beside inputs, keep what the user typed,<br>and stop F5 from saving twice.',
  },

  {
    t: 'What you will get from this lesson',
    giua: true,
    body: `
${icards([
  [icoShield, 'One validated record', `Bind your HTML form to the <b>same</b> ${c('@Valid')} record (${c('CreateGear')}) used by ${c('POST /api/gear')}.`],
  [icoForm, 'Thymeleaf form binding', `Wire ${c('th:object')}, ${c('th:field')}, and ${c('th:errors')} so inputs keep typed values and show inline errors.`],
  [icoLoop, 'Post/Redirect/Get + flash', `Return ${c('redirect:/…')} so pressing F5 never duplicates rows, while flash messages survive one redirect.`],
  [icoWarn, 'The parameter-order trap', `See what one misplaced ${c('BindingResult')} does in real traffic — and both fixes to prevent JSON leaks.`],
], 2, { fs: 20 })}
${box('Why server forms feel different from REST APIs', 'A REST API just sends back HTTP 400 JSON. A server-rendered form must re-render HTML with errors beside the right box, typed input preserved, and a refresh-safe flow.', 'lam')}`,
  },

  {
    t: 'Everyday example first: a paper form at a desk',
    body: `
${paperDesk()}
<p style="font-size:22px;margin:0">Every good web form works like a helpful desk clerk: <b>mark what is missing</b>, <b>keep what is already filled</b>, and <b>never file the same sheet twice</b>.</p>
${box('In Spring MVC + Thymeleaf', `Circle the missing line → ${c('BindingResult')} + ${c('th:errors')} · Keep your filled lines → ${c('th:field')} · Receipt + Done board → <b>PRG</b> + flash attribute.`, 'xanh')}`,
  },

  {
    t: 'Three jobs a server form has that an API never had',
    giua: true,
    body: `
${cards([
  ['1. Errors beside input', 'Show each message next to the field that failed.'],
  ['2. Keep typed values', 'Preserve valid inputs when another field fails.'],
  ['3. Stop F5 duplicates', 'Make refreshing after save never submit twice.'],
], 3)}
${bang(
  ['Concern', 'REST API (POST /api/gear)', 'Server Form (POST /admin/gear)'],
  [
    ['Input binding', `${c('@RequestBody')} parses JSON`, `${c('@ModelAttribute("form")')} binds form fields`],
    ['Validation rules', `${c('@Valid CreateGear')} (${c('@NotBlank')}, ${c('@Size')})`, `<b>Same</b> ${c('@Valid CreateGear')} record`],
    ['Invalid submit', `Throws exception → 400 JSON body`, `${c('BindingResult')} catches errors → re-render HTML`],
    ['Keep typed values', `Client JS still holds the inputs`, `Server sends ${c('form')} back; ${c('th:field')} fills ${c('value=')}`],
    ['Success &amp; F5', `Returns 201 Created JSON`, `Returns <b>302 Redirect</b> (PRG) + flash message`],
  ],
  { crit: true, co: 20, hl: [1, 4] },
)}
${box('One standard way', 'Spring MVC and Thymeleaf solve all three jobs together — without duplicating a single validation annotation.', 'xanh')}`,
  },

  {
    t: 'One @Valid record, two front doors',
    body: `
${twoDoors()}
${two(
  box('API front door', `Invalid JSON throws ${c('MethodArgumentNotValidException')}. Your REST error handler turns it into ${c('400 application/problem+json')}.`, 'lam'),
  box('Form front door', `${c('BindingResult')} absorbs validation errors instead of throwing — so your controller stays in control and renders the form again.`, 'xanh'),
)}`,
  },

  {
    t: 'The controller: handling invalid and valid submits',
    body: `
${java(`@PostMapping("/admin/gear")
String create(@Valid @ModelAttribute("form") CreateGear form,
              BindingResult errors, Model model,
              RedirectAttributes flash) {
    if (errors.hasErrors()) {                     // stay on page
        model.addAttribute("items", gears.list(null, 0).items());
        return "admin/gear-list";
    }
    var g = gears.create(form);                   // same record as API
    flash.addFlashAttribute("msg", "Added " + g.name());
    return "redirect:/admin/gear";                // PRG: F5 won't re-POST
}`, { hl: [2, 3, 5, 10, 11] })}
${two(
  box('When errors.hasErrors() is true', `Reloads ${c('items')} for the page table and returns ${c('"admin/gear-list"')}. Spring keeps ${c('"form"')} in the model automatically.`, ''),
  box('When input is valid', `Saves via ${c('gears.create(form)')}, puts ${c('"msg"')} in flash attributes, and redirects (${c('302')}) back to ${c('/admin/gear')}.`, 'xanh'),
)}`,
  },

  {
    t: 'The Thymeleaf template',
    body: `
${xml(`<p th:if="\${msg}" class="flash" th:text="\${msg}">flash</p>
<form th:action="@{/admin/gear}" th:object="\${form}" method="post">
  <input th:field="*{name}" placeholder="Name">
  <span class="error" th:if="\${#fields.hasErrors('name')}"
        th:errors="*{name}">error</span>
  <input th:field="*{category}" placeholder="Category">
  <span class="error" th:if="\${#fields.hasErrors('category')}"
        th:errors="*{category}">error</span>
  <button>Add</button>
</form>`, { hl: [1, 2, 3, 5] })}
${cards([
  [c('th:object="${form}"'), 'Selects the form backing object from the Spring model.'],
  [c('th:field="*{name}"'), `Generates ${c('id')}, ${c('name')}, and current ${c('value')} attributes for you.`],
  [c('th:errors="*{name}"'), 'Prints the validation message for that exact field.'],
  [c('th:action="@{/admin/gear}"'), `Builds the URL <b>and</b> injects the hidden ${c('_csrf')} input (lesson 19.5).`],
], 2)}`,
  },

  {
    t: 'What th:field, th:errors and th:action expand to',
    body: `
${fieldExpand()}
${box('Why *{…} instead of ${…}?', `The asterisk expression ${c('*{category}')} is a <b>selection expression</b>: it evaluates relative to the enclosing ${c('th:object="${form}"')} — shorter to write and guaranteed to match ${c('BindingResult')} field names.`, 'lam')}`,
  },

  {
    t: 'Live run: invalid submit vs valid submit',
    body: `
${term(`# submit with blank name -> stays on page, error beside input, category kept
$ curl -s -b cookies -X POST localhost:8090/admin/gear \\
  --data-urlencode "name=" --data-urlencode "category=audio" \\
  --data-urlencode "_csrf=$CSRF" | grep -E 'class="error"|name="category"'
  <span class="error">must not be blank</span>
  <input placeholder="Category" id="category" name="category" value="audio">`, { sm: true, hl: [5, 6] })}
${term(`# submit valid form -> 302 redirect back to list (Post/Redirect/Get)
$ curl -s -o /dev/null -w "%{http_code} %{redirect_url}" -b cookies \\
  -X POST localhost:8090/admin/gear --data-urlencode "name=Shure SM58" \\
  --data-urlencode "category=audio" --data-urlencode "_csrf=$CSRF"
302 http://localhost:8090/admin/gear`, { sm: true, hl: [5] })}
${two(
  box('Invalid submit (top)', `Error sits right under ${c('name')}, and ${c('category')} keeps ${c('value="audio"')} — nothing typed was lost.`, ''),
  box('Valid submit (bottom)', `Server replies ${c('302')} with ${c('http://localhost:8090/admin/gear')} instead of rendering HTML directly.`, 'xanh'),
)}`,
  },

  {
    t: 'Why rendering directly after POST breaks on F5',
    body: `
${noPrg()}
${two(
  box('The duplicate-row bug', `Pressing F5 tells the browser to repeat its <b>last HTTP request</b>. If a successful POST returned ${c('200 OK')} HTML directly, F5 re-posts the form and inserts a duplicate.`, 'do2'),
  box('Browser pop-ups are not a fix', `“Confirm Form Resubmission” confuses non-technical staff — and clicking OK still saves a second copy.`, ''),
)}`,
  },

  {
    t: 'The fix: Post/Redirect/Get (PRG)',
    body: `
${withPrg()}
${box('One line in the controller', `Returning ${c('"redirect:/admin/gear"')} instructs Spring MVC to send HTTP <b>302</b>. The browser immediately performs a ${c('GET')}, so pressing F5 only repeats a harmless ${c('GET')} — never the ${c('POST')}.`, 'xanh')}`,
  },

  {
    t: 'Flash attributes: surviving exactly one redirect',
    body: `
${flashLife()}
${bang(
  ['Method', 'Where it lives', 'Survives redirect?', 'On F5 refresh'],
  [
    [c('model.addAttribute("msg", …)'), 'Current request only', '<span class="do">No — lost on 302</span>', 'Already gone'],
    [c('flash.addFlashAttribute("msg", …)'), 'HTTP Session (FlashMap)', '<span class="xanh">Yes — 1 request</span>', 'Deleted after GET'],
    [c('flash.addAttribute("msg", …)'), 'URL query (?msg=…)', 'Yes (in URL)', 'Stays in URL bar'],
  ],
  { crit: true, co: 19, hl: [1] },
)}`,
  },

  {
    t: 'Measured trap: one misplaced parameter',
    body: `
${java(`String create(@Valid @ModelAttribute("form") CreateGear form,
              Model model, BindingResult errors,    // Model in between!
              RedirectAttributes flash)`, { sm: true, hl: [2] })}
${term(`# swapped parameter order: (… CreateGear form, Model model, BindingResult errors, …)
$ curl -s -w " [%{http_code}] %{content_type}" -b cookies -X POST localhost:8090/admin/gear \\
  --data-urlencode "name=" --data-urlencode "category=audio" --data-urlencode "_csrf=$CSRF"
{"detail":"Request body is invalid","instance":"/admin/gear","status":400,
 "title":"Bad Request","errors":{"name":"must not be blank"}} [400] application/problem+json`, { sm: true, hl: [4, 5] })}
${flow([
  { t: '1. Misplaced arg', s: 'Model before errors', mau: '#e08a1e' },
  { t: '2. Spring throws', s: 'NotValidException', mau: '#c0392b' },
  { t: '3. Advice catches', s: 'whole-package scope', mau: '#b85a2b' },
  { t: '4. Raw JSON page', s: '400 problem+json', mau: '#c0392b' },
], { h: 110, fs: 21 })}
${box('Real blast radius in mixed MVC + API apps', 'Because the API error advice was registered for the whole package, staff using the HTML admin form saw raw JSON instead of the form!', 'do2')}`,
  },

  {
    t: 'Two fixes, both applied',
    body: `
${vsd(
  `${java(`String create(
  @Valid @ModelAttribute("form") CreateGear form,
  Model model,            // breaks adjacency!
  BindingResult errors,
  RedirectAttributes flash)`, { sm: true, hl: [3] })}<p style="font-size:18px;margin:8px 0 0">Spring does <b>not</b> pass errors to your method — it throws ${c('MethodArgumentNotValidException')}.</p>`,
  `${java(`String create(
  @Valid @ModelAttribute("form") CreateGear form,
  BindingResult errors,   // right after form
  Model model,
  RedirectAttributes flash)`, { sm: true, hl: [3] })}<p style="font-size:18px;margin:8px 0 0">${c('BindingResult')} sits <b>immediately after</b> the object it validates — errors stay in your handler.</p>`,
  '✗ Wrong — Model in between',
  '✓ Right — BindingResult right after form',
)}
${java(`@RestControllerAdvice(annotations = RestController.class)  // API only; no JSON for HTML
class ApiErrors { … }`, { hl: [1] })}
${box('Apply both fixes together', 'Rule 1 puts validation errors back inside your controller. Rule 2 scopes REST advice so HTML pages can never accidentally receive raw JSON.', 'xanh')}`,
  },

  {
    t: 'Practice lab (20 minutes)',
    giua: true,
    body: `
${steps([
  `Build a create form for your main resource that <b>reuses the request record</b> of your REST API (${c('@Valid @ModelAttribute')}).`,
  `Submit the form <b>empty</b>, then with <b>one valid field</b>: verify the error appears beside the blank input and the valid field keeps its typed value.`,
  `Submit a <b>valid</b> form, press <b>F5</b> in the browser, and count the rows in the database.`,
])}
${flow([
  { t: '1. Empty submit', s: 'Errors appear beside blank inputs', mau: '#c0392b' },
  { t: '2. One valid field', s: 'Blank shows error · valid kept', mau: '#e08a1e' },
  { t: '3. Valid + press F5', s: '302 redirect · still 1 DB row', mau: '#2f7d4f' },
], { h: 110, fs: 21 })}
${two(
  box('Quick curl check', `Confirm ${c('302')} + ${c('Location')} on a valid POST, and check that the invalid HTML response contains both ${c('class="error"')} and your typed ${c('value="…"')}.`, 'lam'),
  box('Done when', 'Errors appear beside inputs, valid typed values are preserved across errors, and pressing F5 after saving creates <b>zero duplicate rows</b>.', 'xanh'),
)}`,
  },

  {
    t: 'Check yourself & interview questions',
    to: true,
    giua: true,
    body: `
<ol>
  <li><b>“What is the PRG pattern and why?”</b></li>
  <li><b>“Where must ${c('BindingResult')} be declared?”</b></li>
  <li>Why does a flash message survive a redirect without reappearing when the user presses F5?</li>
</ol>
${box('Answers', `1) <b>Post/Redirect/Get</b>: answer a successful POST with a 302 redirect so refreshing repeats a harmless GET, never the POST. 2) <b>Immediately after</b> the ${c('@ModelAttribute')} (or ${c('@RequestBody')}) parameter it describes — nothing in between. 3) ${c('addFlashAttribute')} stores it in the HTTP session for <b>one request</b>, copies it into the redirected GET model, and deletes it.`, 'xanh')}`,
  },

  {
    t: 'Summary',
    to: true,
    giua: true,
    body: `
<ul>
  <li>${c('th:object')} + ${c('th:field')} + ${c('th:errors')}: inline errors, values kept</li>
  <li><b>One ${c('@Valid')} record</b> serves both HTML forms and the API</li>
  <li><b>PRG + flash</b>: no F5 duplicates; message lasts one redirect</li>
  <li>${c('BindingResult')} right after form + scoped ${c('@RestControllerAdvice')}</li>
  <li>Next in Ch 19: ${c('th:action')} &amp; hidden ${c('_csrf')} token (<b>19.5</b>)</li>
</ul>
${box('Official reference', 'Tutorial: Thymeleaf + Spring — Forms, th:field &amp; validation · <b>thymeleaf.org/doc/tutorials/3.1/thymeleafspring.html</b>', 'lam')}`,
  },
]);
