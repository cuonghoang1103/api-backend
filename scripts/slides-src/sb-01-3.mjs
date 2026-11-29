/**
 * sb-01-3 — Spring Boot · Chapter 1 · Lesson 1.3 "Generics, functional interfaces and lambdas" (slide EN, kiểu FU).
 * Nguồn: ngu-canh/bai-web.html. Mã và output chạy thật giữ nguyên từ bài web.
 */
import { lamDeck, java, term, runJava, bang, two, cot, box, steps, cards, icards, iconSvg, vsd, c } from './_sb-chung.mjs';

export const deck = {
  key: 'sb-01-3',
  code: 'SB 1.3',
  title: 'Generics, functional interfaces and lambdas',
  sub: 'Type erasure · PECS wildcards · java.util.function · invokedynamic · Spring templates',
};

/* SVG 1 — Ẩn dụ đời thường: thùng dán nhãn + tờ ghi chú giao hàng. */
const everydaySvg = () => `<svg viewBox="0 0 1110 305" width="1110" height="305" font-family="Arial">
  <defs>
    <marker id="sbArr1" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto">
      <path d="M0,0 L10,5 L0,10 z" fill="#b85a2b"/>
    </marker>
    <marker id="sbArrRed" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto">
      <path d="M0,0 L10,5 L0,10 z" fill="#c0392b"/>
    </marker>
  </defs>
  <!-- Left: Labelled box & erasure -->
  <rect x="8" y="6" width="536" height="292" rx="14" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <text x="276" y="42" text-anchor="middle" font-size="21" font-weight="800" fill="#245077">Generics &amp; erasure = labelled box</text>
  <rect x="30" y="64" width="210" height="96" rx="10" fill="#fff" stroke="#336791" stroke-width="2.5"/>
  <text x="135" y="102" text-anchor="middle" font-size="18" font-weight="800" fill="#245077">Warehouse door</text>
  <text x="135" y="128" text-anchor="middle" font-size="16" fill="#555">javac checks label</text>
  <text x="135" y="149" text-anchor="middle" font-size="16" fill="#1f6b40" font-weight="700">✓ screws only</text>
  <line x1="242" y1="112" x2="294" y2="112" stroke="#b85a2b" stroke-width="3" marker-end="url(#sbArr1)"/>
  <rect x="300" y="64" width="222" height="96" rx="10" fill="#fff7ef" stroke="#e08a1e" stroke-width="2.5"/>
  <text x="411" y="104" text-anchor="middle" font-size="20" font-weight="800" fill="#b85a2b" font-family="Menlo,monospace">Box&lt;Screw&gt;</text>
  <text x="411" y="132" text-anchor="middle" font-size="16" fill="#555">no check needed</text>
  <text x="411" y="151" text-anchor="middle" font-size="16" fill="#555">when pulling one out</text>
  <rect x="30" y="182" width="492" height="96" rx="10" fill="#fdf0ee" stroke="#c0392b" stroke-width="2" stroke-dasharray="7 5"/>
  <text x="276" y="212" text-anchor="middle" font-size="17" font-weight="800" fill="#a52a1d">Back door (raw type): sneak a bolt in</text>
  <text x="276" y="238" text-anchor="middle" font-size="16" fill="#404040">Label is erased inside the warehouse —</text>
  <text x="276" y="262" text-anchor="middle" font-size="16" font-weight="700" fill="#a52a1d">you only find out when you try to use it as a screw!</text>
  <!-- Right: Delivery slip -->
  <rect x="566" y="6" width="536" height="292" rx="14" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="834" y="42" text-anchor="middle" font-size="21" font-weight="800" fill="#1f6b40">Template + lambda = delivery slip</text>
  <rect x="588" y="64" width="222" height="114" rx="10" fill="#fff" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="699" y="98" text-anchor="middle" font-size="18" font-weight="800" fill="#1f6b40">Delivery service</text>
  <text x="699" y="124" text-anchor="middle" font-size="16" fill="#555">handles the route,</text>
  <text x="699" y="145" text-anchor="middle" font-size="16" fill="#555">truck &amp; schedule</text>
  <text x="699" y="168" text-anchor="middle" font-size="16" font-weight="700" fill="#245077">= Spring template</text>
  <text x="834" y="128" text-anchor="middle" font-size="30" font-weight="800" fill="#b85a2b">+</text>
  <rect x="858" y="64" width="222" height="114" rx="10" fill="#fff7ef" stroke="#e08a1e" stroke-width="2.5" stroke-dasharray="7 5"/>
  <text x="969" y="98" text-anchor="middle" font-size="18" font-weight="800" fill="#b85a2b">Instruction slip</text>
  <text x="969" y="124" text-anchor="middle" font-size="16" fill="#555">“ring twice, leave</text>
  <text x="969" y="145" text-anchor="middle" font-size="16" fill="#555">at guard house”</text>
  <text x="969" y="168" text-anchor="middle" font-size="16" font-weight="700" fill="#b85a2b">= your lambda</text>
  <rect x="588" y="198" width="492" height="80" rx="10" fill="#fff" stroke="#2f7d4f" stroke-width="2"/>
  <text x="834" y="230" text-anchor="middle" font-size="18" font-weight="700" fill="#262626">Fixed framework handles the plumbing</text>
  <text x="834" y="258" text-anchor="middle" font-size="17" fill="#555">Your short slip handles the part only you know</text>
</svg>`;

/* SVG 2 — Generics: điền tham số kiểu vào JpaRepository<T, ID>. */
const genericSlotsSvg = () => `<svg viewBox="0 0 1110 205" width="1110" height="205" font-family="Arial">
  <defs>
    <marker id="sbArr2" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto">
      <path d="M0,0 L10,5 L0,10 z" fill="#b85a2b"/>
    </marker>
  </defs>
  <rect x="8" y="12" width="334" height="180" rx="12" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <text x="175" y="44" text-anchor="middle" font-size="19" font-weight="800" fill="#245077">Generic blueprint</text>
  <text x="175" y="82" text-anchor="middle" font-size="20" font-weight="800" fill="#262626" font-family="Menlo,monospace">JpaRepository&lt;T, ID&gt;</text>
  <rect x="44" y="102" width="116" height="40" rx="8" fill="#336791"/>
  <text x="102" y="129" text-anchor="middle" font-size="19" font-weight="800" fill="#fff" font-family="Menlo,monospace">T</text>
  <rect x="190" y="102" width="116" height="40" rx="8" fill="#e08a1e"/>
  <text x="248" y="129" text-anchor="middle" font-size="19" font-weight="800" fill="#fff" font-family="Menlo,monospace">ID</text>
  <text x="175" y="174" text-anchor="middle" font-size="16" fill="#555">two open type parameters</text>

  <line x1="346" y1="102" x2="410" y2="102" stroke="#b85a2b" stroke-width="3.5" marker-end="url(#sbArr2)"/>
  <text x="378" y="88" text-anchor="middle" font-size="16" font-weight="700" fill="#b85a2b">plug in</text>

  <rect x="418" y="12" width="274" height="180" rx="12" fill="#fff7ef" stroke="#e08a1e" stroke-width="2.5"/>
  <text x="555" y="44" text-anchor="middle" font-size="19" font-weight="800" fill="#b85a2b">Your repository</text>
  <text x="555" y="76" text-anchor="middle" font-size="18" font-weight="700" fill="#262626" font-family="Menlo,monospace">BookingRepository</text>
  <rect x="448" y="96" width="214" height="36" rx="8" fill="#eef4fa" stroke="#336791" stroke-width="2"/>
  <text x="555" y="120" text-anchor="middle" font-size="18" font-weight="700" fill="#245077" font-family="Menlo,monospace">T = Booking</text>
  <rect x="448" y="142" width="214" height="36" rx="8" fill="#fff" stroke="#e08a1e" stroke-width="2"/>
  <text x="555" y="166" text-anchor="middle" font-size="18" font-weight="700" fill="#b85a2b" font-family="Menlo,monospace">ID = Long</text>

  <line x1="696" y1="102" x2="760" y2="102" stroke="#b85a2b" stroke-width="3.5" marker-end="url(#sbArr2)"/>
  <text x="728" y="88" text-anchor="middle" font-size="16" font-weight="700" fill="#1f6b40">typed!</text>

  <rect x="768" y="12" width="334" height="180" rx="12" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="935" y="44" text-anchor="middle" font-size="19" font-weight="800" fill="#1f6b40">Every method typed</text>
  <text x="935" y="86" text-anchor="middle" font-size="18" font-weight="700" fill="#262626" font-family="Menlo,monospace">findById(Long)</text>
  <text x="935" y="114" text-anchor="middle" font-size="18" font-weight="700" fill="#1f6b40" font-family="Menlo,monospace">→ Optional&lt;Booking&gt;</text>
  <text x="935" y="150" text-anchor="middle" font-size="17" fill="#404040" font-family="Menlo,monospace">save(Booking) → Booking</text>
  <text x="935" y="178" text-anchor="middle" font-size="16" fill="#555">zero manual casts</text>
</svg>`;

/* SVG 3 — Type erasure: compile time vs bytecode/JVM. */
const erasureSvg = () => `<svg viewBox="0 0 1110 235" width="1110" height="235" font-family="Arial">
  <defs>
    <marker id="sbArr3" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto">
      <path d="M0,0 L10,5 L0,10 z" fill="#b85a2b"/>
    </marker>
  </defs>
  <!-- Source -->
  <rect x="8" y="12" width="310" height="210" rx="12" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <text x="163" y="46" text-anchor="middle" font-size="20" font-weight="800" fill="#245077">Source (.java)</text>
  <rect x="30" y="68" width="266" height="44" rx="8" fill="#fff" stroke="#336791" stroke-width="2"/>
  <text x="163" y="97" text-anchor="middle" font-size="18" font-weight="700" fill="#245077" font-family="Menlo,monospace">List&lt;String&gt; names</text>
  <rect x="30" y="124" width="266" height="44" rx="8" fill="#fff" stroke="#e08a1e" stroke-width="2"/>
  <text x="163" y="153" text-anchor="middle" font-size="18" font-weight="700" fill="#b85a2b" font-family="Menlo,monospace">List&lt;Integer&gt; nums</text>
  <text x="163" y="202" text-anchor="middle" font-size="16" fill="#555">two distinct types in code</text>

  <line x1="322" y1="117" x2="386" y2="117" stroke="#b85a2b" stroke-width="3.5" marker-end="url(#sbArr3)"/>

  <!-- javac -->
  <rect x="394" y="12" width="322" height="210" rx="12" fill="#fff7ef" stroke="#e08a1e" stroke-width="3"/>
  <text x="555" y="46" text-anchor="middle" font-size="20" font-weight="800" fill="#b85a2b">javac (compile time)</text>
  <text x="555" y="88" text-anchor="middle" font-size="18" font-weight="700" fill="#1f6b40">1. Checks every add()</text>
  <text x="555" y="122" text-anchor="middle" font-size="18" font-weight="700" fill="#245077">2. Inserts casts on get()</text>
  <rect x="414" y="142" width="282" height="44" rx="8" fill="#fdf0ee" stroke="#c0392b" stroke-width="2"/>
  <text x="555" y="170" text-anchor="middle" font-size="17" font-weight="800" fill="#a52a1d">3. ERASES &lt;String&gt; / &lt;Integer&gt;</text>
  <text x="555" y="208" text-anchor="middle" font-size="16" fill="#666">Java 5 (2004): JVM unchanged</text>

  <line x1="720" y1="117" x2="784" y2="117" stroke="#b85a2b" stroke-width="3.5" marker-end="url(#sbArr3)"/>

  <!-- JVM -->
  <rect x="792" y="12" width="310" height="210" rx="12" fill="#fdf0ee" stroke="#c0392b" stroke-width="2.5"/>
  <text x="947" y="46" text-anchor="middle" font-size="20" font-weight="800" fill="#a52a1d">JVM (run time)</text>
  <rect x="822" y="74" width="250" height="58" rx="10" fill="#fff" stroke="#c0392b" stroke-width="2.5"/>
  <text x="947" y="110" text-anchor="middle" font-size="22" font-weight="800" fill="#262626" font-family="Menlo,monospace">ArrayList</text>
  <text x="947" y="164" text-anchor="middle" font-size="18" font-weight="700" fill="#a52a1d">the exact same class!</text>
  <text x="947" y="196" text-anchor="middle" font-size="16" fill="#555">no type arguments left at runtime</text>
</svg>`;

/* SVG 4 — Invariance + PECS (Producer Extends, Consumer Super). */
const pecsSvg = () => `<svg viewBox="0 0 1110 270" width="1110" height="270" font-family="Arial">
  <!-- Left: why invariant -->
  <rect x="8" y="6" width="352" height="258" rx="12" fill="#fdf0ee" stroke="#c0392b" stroke-width="2.5"/>
  <text x="184" y="38" text-anchor="middle" font-size="19" font-weight="800" fill="#a52a1d">Generics are invariant</text>
  <rect x="64" y="54" width="240" height="44" rx="8" fill="#fff" stroke="#336791" stroke-width="2"/>
  <text x="184" y="83" text-anchor="middle" font-size="19" font-weight="700" fill="#245077" font-family="Menlo,monospace">List&lt;Integer&gt;</text>
  <text x="184" y="128" text-anchor="middle" font-size="18" font-weight="800" fill="#c0392b">✗ NOT a subtype of</text>
  <rect x="64" y="142" width="240" height="44" rx="8" fill="#fff" stroke="#336791" stroke-width="2"/>
  <text x="184" y="171" text-anchor="middle" font-size="19" font-weight="700" fill="#245077" font-family="Menlo,monospace">List&lt;Number&gt;</text>
  <text x="184" y="218" text-anchor="middle" font-size="16" fill="#555">If it were, you could add a</text>
  <text x="184" y="242" text-anchor="middle" font-size="16" font-weight="700" fill="#a52a1d">Double into an Integer list!</text>

  <!-- Right top: Producer Extends -->
  <rect x="382" y="6" width="720" height="120" rx="12" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="404" y="34" font-size="17" font-weight="800" fill="#1f6b40">PRODUCER EXTENDS — READ OUT</text>
  <rect x="404" y="46" width="290" height="64" rx="9" fill="#fff" stroke="#2f7d4f" stroke-width="2"/>
  <text x="549" y="75" text-anchor="middle" font-size="18" font-weight="800" fill="#1f6b40" font-family="Menlo,monospace">List&lt;? extends Number&gt;</text>
  <text x="549" y="99" text-anchor="middle" font-size="16" fill="#555">Integer · Double · Number</text>
  <text x="724" y="72" font-size="18" font-weight="800" fill="#1f6b40">✓ Read elements as Number</text>
  <text x="724" y="102" font-size="17" font-weight="700" fill="#c0392b">✗ Cannot add(1) — type unknown</text>

  <!-- Right bottom: Consumer Super -->
  <rect x="382" y="144" width="720" height="120" rx="12" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <text x="404" y="172" font-size="17" font-weight="800" fill="#245077">CONSUMER SUPER — WRITE IN</text>
  <rect x="404" y="184" width="290" height="64" rx="9" fill="#fff" stroke="#336791" stroke-width="2"/>
  <text x="549" y="213" text-anchor="middle" font-size="18" font-weight="800" fill="#245077" font-family="Menlo,monospace">List&lt;? super Integer&gt;</text>
  <text x="549" y="237" text-anchor="middle" font-size="16" fill="#555">Integer · Number · Object</text>
  <text x="724" y="210" font-size="18" font-weight="800" fill="#245077">✓ Write Integer values safely</text>
  <text x="724" y="240" font-size="17" fill="#555">Read comes back only as Object</text>
</svg>`;

/* SVG 5 — Anonymous class vs Lambda (invokedynamic). */
const anonVsLambdaSvg = () => `<svg viewBox="0 0 1110 286" width="1110" height="286" font-family="Arial">
  <defs>
    <marker id="sbArr5" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto">
      <path d="M0,0 L10,5 L0,10 z" fill="#b85a2b"/>
    </marker>
    <marker id="sbArr5g" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto">
      <path d="M0,0 L10,5 L0,10 z" fill="#2f7d4f"/>
    </marker>
  </defs>
  <!-- Left: Anonymous class -->
  <rect x="8" y="6" width="536" height="274" rx="14" fill="#fff7ef" stroke="#e08a1e" stroke-width="2.5"/>
  <text x="276" y="40" text-anchor="middle" font-size="21" font-weight="800" fill="#b85a2b">Anonymous class: new Runnable() { … }</text>
  <rect x="34" y="58" width="484" height="52" rx="9" fill="#fff" stroke="#e08a1e" stroke-width="2"/>
  <text x="276" y="90" text-anchor="middle" font-size="18" font-weight="700" fill="#262626">javac writes a real file: AnVsLambda$1.class</text>
  <line x1="276" y1="112" x2="276" y2="140" stroke="#b85a2b" stroke-width="3" marker-end="url(#sbArr5)"/>
  <rect x="34" y="146" width="484" height="52" rx="9" fill="#fdf0ee" stroke="#c0392b" stroke-width="2"/>
  <text x="276" y="178" text-anchor="middle" font-size="17" font-weight="700" fill="#a52a1d" font-family="Menlo,monospace">new #7  // class AnVsLambda$1</text>
  <text x="276" y="232" text-anchor="middle" font-size="17" fill="#555">Extra class file loaded by the JVM</text>
  <text x="276" y="260" text-anchor="middle" font-size="17" font-weight="700" fill="#b85a2b">this = the anonymous inner object</text>

  <!-- Right: Lambda -->
  <rect x="566" y="6" width="536" height="274" rx="14" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="834" y="40" text-anchor="middle" font-size="21" font-weight="800" fill="#1f6b40">Lambda: () -&gt; …</text>
  <rect x="592" y="58" width="484" height="52" rx="9" fill="#fff" stroke="#2f7d4f" stroke-width="2"/>
  <text x="834" y="90" text-anchor="middle" font-size="18" font-weight="700" fill="#1f6b40">NO extra .class · private lambda$main$0()</text>
  <line x1="834" y1="112" x2="834" y2="140" stroke="#2f7d4f" stroke-width="3" marker-end="url(#sbArr5g)"/>
  <rect x="592" y="146" width="484" height="52" rx="9" fill="#eef4fa" stroke="#336791" stroke-width="2"/>
  <text x="834" y="178" text-anchor="middle" font-size="17" font-weight="700" fill="#245077" font-family="Menlo,monospace">invokedynamic #10  // built on first use</text>
  <text x="834" y="232" text-anchor="middle" font-size="17" fill="#555">JVM can reuse one object when stateless</text>
  <text x="834" y="260" text-anchor="middle" font-size="17" font-weight="700" fill="#1f6b40">this = the enclosing class object</text>
</svg>`;

/* SVG 6 — Mẫu Template của Spring: phần cố định bọc lấy lambda của bạn. */
const templateSvg = () => `<svg viewBox="0 0 1110 148" width="1110" height="148" font-family="Arial">
  <defs>
    <marker id="sbArr6" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto">
      <path d="M0,0 L10,5 L0,10 z" fill="#b85a2b"/>
    </marker>
  </defs>
  <rect x="8" y="20" width="316" height="108" rx="12" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <text x="166" y="58" text-anchor="middle" font-size="20" font-weight="800" fill="#245077">1. Fixed setup (Spring)</text>
  <text x="166" y="88" text-anchor="middle" font-size="17" fill="#555">BEGIN tx · get connection</text>
  <text x="166" y="112" text-anchor="middle" font-size="17" fill="#555">or build filter chain</text>

  <line x1="328" y1="74" x2="380" y2="74" stroke="#b85a2b" stroke-width="3.5" marker-end="url(#sbArr6)"/>

  <rect x="386" y="10" width="338" height="128" rx="12" fill="#fff7ef" stroke="#e08a1e" stroke-width="3" stroke-dasharray="8 5"/>
  <text x="555" y="48" text-anchor="middle" font-size="21" font-weight="800" fill="#b85a2b">2. Your lambda (variable)</text>
  <text x="555" y="82" text-anchor="middle" font-size="17" fill="#404040">security rules · map SQL row</text>
  <text x="555" y="110" text-anchor="middle" font-size="17" font-weight="700" fill="#b85a2b">or save booking in DB</text>

  <line x1="728" y1="74" x2="780" y2="74" stroke="#b85a2b" stroke-width="3.5" marker-end="url(#sbArr6)"/>

  <rect x="786" y="20" width="316" height="108" rx="12" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="944" y="58" text-anchor="middle" font-size="20" font-weight="800" fill="#1f6b40">3. Fixed finish (Spring)</text>
  <text x="944" y="88" text-anchor="middle" font-size="17" fill="#555">COMMIT or ROLLBACK</text>
  <text x="944" y="112" text-anchor="middle" font-size="17" fill="#555">close connection safely</text>
</svg>`;

const icoWarn = iconSvg('<path d="M12 3L2 20h20L12 3z"/><line x1="12" y1="9" x2="12" y2="14"/><circle cx="12" cy="17.5" r=".7" fill="#c0392b"/>', '#c0392b');
const icoCube = iconSvg('<path d="M12 3l8 4.5v9L12 21l-8-4.5v-9L12 3z"/><path d="M12 12l8-4.5M12 12v9M12 12L4 7.5"/>', '#336791');
const icoClash = iconSvg('<circle cx="9" cy="12" r="5"/><circle cx="15" cy="12" r="5"/>', '#b85a2b');

export const slides = lamDeck({ chuong: 'Chapter 1 — Modern Java (1)', bai: '1.3' }, [
  { cover: true, t: 'Generics, functional<br>interfaces &amp; lambdas', sub: 'Types with parameters, functions as values —<br>and what javac &amp; the JVM actually do.' },

  { t: 'What you will get from this lesson', body: `
${steps([
  `<b>Generics &amp; type erasure</b>: why ${c('List<String>')} loses its parameter at run time — and why Spring asks for ${c('Class<T>')}`,
  `<b>Wildcards &amp; PECS</b>: ${c('? extends')} to read, ${c('? super')} to write, plus bounded type parameters`,
  `<b>Functional interfaces &amp; lambdas</b>: ${c('Function')}, ${c('Predicate')}, ${c('Supplier')}, ${c('Consumer')} and 4 kinds of method reference`,
  `<b>Under the hood</b>: why captured locals must be <b>effectively final</b> and how ${c('invokedynamic')} beats anonymous classes`,
  `<b>The Spring template pattern</b>: why lambdas show up in security config, ${c('JdbcClient')}, and ${c('TransactionTemplate')}`,
])}
${box('Why learn this right now?', `Open any Spring Boot class and you immediately see ${c('JpaRepository<Booking, Long>')}, ${c('ResponseEntity<List<LabDto>>')}, and lambdas in every config method. Understanding what the compiler and JVM do turns cryptic Spring errors into plain English.`, 'lam')}` },

  { t: 'Everyday picture first: boxes & delivery slips', body: `
${everydaySvg()}
${two(
  box('Generics & erasure', 'A labelled storage box accepts only screws, so you never check what you pull out — unless someone sneaks a bolt through the back door.', 'lam'),
  box('Templates & lambdas', 'The delivery company owns the fixed route; your short instruction slip supplies the one part that varies.', 'xanh'),
)}` },

  { t: 'Generics: a type with a parameter', body: `
${genericSlotsSvg()}
${java(`List<String> names = new ArrayList<>();                       // compiler checks every add()
interface BookingRepository extends JpaRepository<Booking, Long> {}
ResponseEntity<List<LabDto>> response;                        // nested generics in Spring MVC`, { sm: true })}
${two(
  box('Checked at compile time', `Every ${c('add')} is verified before the code ever runs — wrong types are caught in your editor.`, 'xanh'),
  box('No casts on read', `Every ${c('get')} or ${c('findById(Long)')} already returns the exact type (${c('Optional<Booking>')}).`, 'lam'),
)}` },

  { t: 'Type erasure: the parameter disappears at runtime', body: `
${erasureSvg()}
<p style="font-size:23px;margin:0">Java added generics in <b>Java 5 (2004)</b> without changing the JVM: the compiler checks type arguments and then <b>erases</b> them from bytecode.</p>
${two(
  box('Backward compatibility', 'Pre-2004 libraries kept working without a JVM rewrite — raw types still exist only for legacy code.', 'lam'),
  box('The hidden catch', `At run time, ${c('List<String>')} and ${c('List<Integer>')} are the exact same class — bypassing checks with a raw type delays the crash.`, 'do2'),
)}` },

  { t: 'Raw types: the crash happens far from the bug', body: `
${runJava(`List<String> names = new ArrayList<>();
List<Integer> numbers = new ArrayList<>();
System.out.println("cùng một class lúc chạy? " + (names.getClass() == numbers.getClass()));
List raw = names;                 // raw type: the compiler only warns
raw.add(42);                      // an Integer goes into a List<String>
System.out.println("size = " + names.size() + " — chưa ai phát hiện");
String first = names.get(0);      // it blows up HERE, far from the real mistake`, `$ java Erasure.java
Erasure.java:10: warning: [unchecked] unchecked call to add(E) as a member of the raw type List
        raw.add(42);
               ^
cùng một class lúc chạy? true
size = 1 — chưa ai phát hiện
Exception in thread "main" java.lang.ClassCastException: class java.lang.Integer cannot be cast …
    at Erasure.main(Erasure.java:12)`, { hl: [4, 5, 7], hlOut: [2, 5, 7] })}
${box('Treat every unchecked warning as a bug report', `The bad ${c('add')} was on line 10; the crash struck on line 12 — in a real project, possibly another class, another day.`, 'do2')}` },

  { t: 'Three consequences of erasure in Spring', body: `
${icards([
  [icoWarn, '1. Crash far from cause', `Raw types hide a bad ${c('add')} until somebody reads the element later. Never ignore ${c('[unchecked]')} warnings.`],
  [icoCube, '2. No new T() or T.class', `Because ${c('T')} is gone at run time, you cannot write ${c('new T()')}, ${c('T.class')}, or ${c('instanceof List<String>')}.`],
  [icoClash, '3. Overloads clash', `${c('void f(List<String>)')} and ${c('void f(List<Integer>)')} erase to ${c('void f(List)')} and do not compile together.`],
], 3, { fs: 19 })}
${vsd(
  `<p style="font-size:19px;margin:0">Cannot ask the JVM for erased types:</p><p style="font-size:18px;margin:6px 0 0">${c('new T()')} · ${c('T.class')} · ${c('x instanceof List<String>')}</p>`,
  `<p style="font-size:19px;margin:0">Pass a runtime type token to Spring:</p><p style="font-size:18px;margin:6px 0 0">${c('query(Lab.class)')} · ${c('ParameterizedTypeReference<List<LabDto>>')}</p>`,
  '✗ Blocked by erasure', '✓ How Spring solves it',
)}
${box('Why you see Class&lt;T&gt; everywhere', 'Whenever Spring needs to instantiate a bean, map JSON, or decode a generic HTTP response, it asks you for a runtime type token.', 'lam')}` },

  { t: 'Wildcards: ? extends and ? super (PECS)', body: `
${pecsSvg()}
${box('Read it in the JDK — Joshua Bloch, Effective Java (Item 31)', `${c('Collections.copy(List<? super T> dest, List<? extends T> src)')} is <b>PECS</b> in one signature: the source <b>produces</b> (${c('extends')}), the destination <b>consumes</b> (${c('super')}).`, 'xanh')}
<p style="font-size:21px;margin:0">Need a method that works on any comparable type? Use a <b>bounded type parameter</b>: ${c('<T extends Comparable<T>> T max(List<T> xs)')} — ${c('T')} is inferred from the argument.</p>` },

  { t: 'PECS and bounded type parameters in action', body: `
${two(
  java(`static double sum(List<? extends Number> xs) { // Producer
  double s = 0;
  for (Number x : xs) s += x.doubleValue();
  return s;
}
static void fillSlots(List<? super Integer> out, int n) {
  for (int i = 0; i < n; i++) out.add(8 + 2 * i);
}
static <T extends Comparable<T>> T max(List<T> xs) {
  T best = xs.get(0);
  for (T x : xs) if (x.compareTo(best) > 0) best = x;
  return best;
}`, { sm: true, hl: [1, 6, 9] }),
  cot(
    java(`sum(List.of(30, 24, 36));
sum(List.of(1.5, 2.5));
List<Number> slots = new ArrayList<>();
List<Object> any = new ArrayList<>();
fillSlots(slots, 3); fillSlots(any, 2);
max(List.of("Lab AI", "Lab IoT",
            "Lab Mạng"));
max(List.of(30, 24, 36));`, { sm: true }),
    term(`$ java Pecs.java
90.0 4.0
[8, 10, 12] [8, 10]
Lab Mạng 36`, { sm: true, hl: [2, 3, 4] }),
  ),
  'r64',
)}
${box('Notice', `${c('max')} works for strings and integers alike — ${c('"Lab Mạng"')} wins because ${c('M')} sorts after ${c('I')} and ${c('A')}.`, 'lam')}` },

  { t: 'Trap: what the compiler stops on wildcards', body: `
${term(`$ javac PecsSai.java
PecsSai.java:3: error: incompatible types: int cannot be converted to CAP#1
    static void f(List<? extends Number> xs) { xs.add(1); }
                                                      ^
  where CAP#1 is a fresh type-variable:
    CAP#1 extends Number from capture of ? extends Number
PecsSai.java:5: error: incompatible types: ArrayList<String> cannot be converted to List<Object>
    public static void main(String[] a) { g(new ArrayList<String>()); }
                                            ^
2 errors`, { sm: true, hl: [2, 7] })}
${vsd(
  `<p style="font-size:19px;margin:0">Adding to ${c('List<? extends Number>')} — might be a ${c('List<Double>')}!</p><p style="font-size:19px;margin:6px 0 0">Passing ${c('ArrayList<String>')} to ${c('List<Object>')} — generics are invariant.</p>`,
  `<p style="font-size:19px;margin:0">Accept ${c('List<? super Integer>')} when the method <b>writes</b> integers.</p><p style="font-size:19px;margin:6px 0 0">Accept ${c('List<?>')} (or ${c('List<? extends T>')}) when the method only <b>reads</b>.</p>`,
)}` },

  { t: 'Functional interfaces: java.util.function', body: `
<p style="font-size:22px;margin:0">A <b>functional interface</b> has <b>exactly one abstract method</b>. A <b>lambda</b> is a short way to write an object that implements it.</p>
${bang(
  ['Interface', 'Input → Output', 'Abstract method', 'Common Spring / Java use'],
  [
    [c('Function<T, R>'), `${c('T')} → ${c('R')}`, c('apply'), 'Map an entity to a DTO'],
    [c('Predicate<T>'), `${c('T')} → ${c('boolean')}`, c('test'), `Filter; combine with ${c('and')}, ${c('or')}, ${c('negate')}`],
    [c('Supplier<T>'), `() → ${c('T')}`, c('get'), `Lazy values, ${c('orElseGet')}, ${c('orElseThrow')}`],
    [c('Consumer<T>'), `${c('T')} → void`, c('accept'), `Side effects, ${c('forEach')}`],
    [`${c('BiFunction')}, ${c('UnaryOperator')},<br>${c('BinaryOperator')}`, '2 in / same type', c('apply'), `Two inputs; same in &amp; out; ${c('reduce')}`],
  ],
  { crit: true, co: 20 },
)}
${box('Target typing', 'Every lambda in Java is typed by the functional interface expected at that call site — reuse these JDK shapes before inventing your own.', 'xanh')}` },

  { t: 'Four kinds of method reference', body: `
${bang(
  ['Kind', 'Method reference', 'Equivalent lambda'],
  [
    ['Static method', c('Integer::sum'), c('(a, b) -> Integer.sum(a, b)')],
    ['Instance method (arbitrary object)', `${c('Lab::name')}, ${c('String::toUpperCase')}`, c('lab -> lab.name()')],
    ['Instance method (one specific object)', c('System.out::println'), c('s -> System.out.println(s)')],
    ['Constructor reference', c('ArrayList::new'), c('() -> new ArrayList<>()')],
  ],
  { crit: true, co: 20 },
)}
${java(`Predicate<Lab> inAlpha = lab -> lab.building().equals("Alpha");
Predicate<Lab> big     = lab -> lab.capacity() >= 32;
Function<Lab, String>    label = Lab::name;              // instance of arbitrary object
Function<String, String> shout = String::toUpperCase;
Supplier<List<String>>   fresh = ArrayList::new;         // constructor reference
Consumer<String>         print = System.out::println;    // bound to one particular object
BinaryOperator<Integer>  plus  = Integer::sum;           // static method`, { sm: true, hl: [3, 5, 6, 7] })}
<p style="font-size:19px;color:#555;margin:0">Method references are just shorter lambdas when all your lambda does is call one existing method or constructor.</p>` },

  { t: 'Composing lambdas & sorting (Lambda.java)', body: `
${two(
  cot(
    java(`record Lab(String name, String building, int capacity) {}
var labs = List.of(new Lab("Lab AI", "Alpha", 30),
  new Lab("Lab IoT", "Beta", 24),
  new Lab("Lab Mạng", "Alpha", 36));
List<String> out = fresh.get();
for (Lab l : labs)
  if (inAlpha.and(big.negate()).test(l))
    out.add(label.andThen(shout).apply(l));
out.forEach(print);
System.out.println("tổng chỗ = " +
  labs.stream().map(Lab::capacity).reduce(0, plus));
var sorted = new ArrayList<>(labs);
sorted.sort(Comparator.comparing(Lab::building)
  .thenComparing(Lab::capacity, Comparator.reverseOrder()));`, { sm: true, hl: [7, 8, 13, 14] }),
    box('Variables used above', `${c('inAlpha')}, ${c('big')}, ${c('label')}, ${c('shout')}, ${c('fresh')}, ${c('print')}, and ${c('plus')} are the functional variables declared on the previous slide.`, ''),
  ),
  cot(
    term(`$ java Lambda.java
LAB AI
tổng chỗ = 90
Alpha 36 Lab Mạng
Alpha 30 Lab AI
Beta 24 Lab IoT`, { sm: true, hl: [2, 3] }),
    box('Composition', `${c('and')}, ${c('negate')}, and ${c('andThen')} snap small predicates and functions together cleanly.`, 'xanh'),
    box('Spring Data shape', `Chaining ${c('Comparator.comparing(…)')} with ${c('thenComparing(…)')} mirrors Spring Data’s ${c('Sort')}.`, 'lam'),
  ),
  'r64',
)}` },

  { t: 'Trap: capturing variables ("effectively final")', body: `
${term(`$ javac Capture.java        # int count = 0;  Runnable r = () -> count++;
Capture.java:5: error: local variables referenced from a lambda expression must be final or effectively final
        Runnable r = () -> count++;
                           ^
1 error`, { sm: true, hl: [2] })}
${vsd(
  java(`int count = 0;
Runnable r = () -> count++; // ✗ compile error`, { sm: true }) +
  `<p style="font-size:19px;margin:8px 0 0">A lambda may run <b>later</b>, on <b>another thread</b> (Chapter 2 hands lambdas to an executor) — mutating a local variable would cause a data race.</p>`,
  java(`var count = new AtomicInteger(0);
Runnable r = () -> count.incrementAndGet(); // ✓
// Or better: return a count from a stream`, { sm: true }) +
  `<p style="font-size:19px;margin:8px 0 0">Read-only locals that are never reassigned after initialisation are <b>effectively final</b> and safe to capture.</p>`,
)}
${box('Not compiler pedantry', 'Java captures a copy of the variable’s value. Forbidding reassignment guarantees the lambda and the outer method never race on it.', 'lam')}` },

  { t: 'Under the hood: lambda ≠ anonymous class', body: `
${anonVsLambdaSvg()}
${two(
  box('Why invokedynamic wins', `No extra ${c('$1.class')} files cluttering your JAR, faster class loading, and the JVM can reuse one instance when the lambda captures nothing.`, 'xanh'),
  box('Watch out for this', `In an anonymous class, ${c('this')} refers to the inner class. Inside a lambda, ${c('this')} means the <b>enclosing object</b>.`, ''),
)}` },

  { t: 'Proof on the JVM: AnVsLambda.java & javap', body: `
${java(`Runnable a = new Runnable() {
  public void run() { System.out.println("anonymous class"); }
};
Runnable b = () -> System.out.println("lambda");
a.run(); b.run();
System.out.println(a.getClass().getName() + " | " + b.getClass().getName());`, { sm: true, hl: [1, 4] })}
${term(`$ javac -d out AnVsLambda.java && ls out
AnVsLambda$1.class
AnVsLambda.class
$ java -cp out AnVsLambda
anonymous class
lambda
AnVsLambda$1 | AnVsLambda$$Lambda/0x00007f7290000c30
$ javap -c -p -cp out AnVsLambda | grep -E "invokedynamic|new  |lambda\\$"
       0: new           #7          // class AnVsLambda$1
       8: invokedynamic #10,  0     // InvokeDynamic #0:run:()Ljava/lang/Runnable;
  private static void lambda$main$0();`, { sm: true, hl: [2, 7, 9, 10, 11] })}
<p style="font-size:20px;margin:0">Notice: ${c('ls out')} shows only <b>one</b> inner file (${c('AnVsLambda$1.class')}), while the lambda lives inside ${c('lambda$main$0()')} and is linked lazily by ${c('invokedynamic')}.</p>` },

  { t: 'Why Spring uses lambdas: the template pattern', body: `
${two(
  cot(
    java(`static <T> T inTransaction(Supplier<T> work) {
  System.out.println("BEGIN");
  try {
    T result = work.get();
    System.out.println("COMMIT");
    return result;
  } catch (RuntimeException e) {
    System.out.println("ROLLBACK because " + e.getMessage());
    throw e;
  }
}
long id = inTransaction(() -> {
  System.out.println("  INSERT booking"); return 101L;
});`, { sm: true, hl: [1, 4, 8, 12] }),
    box('Failure path', `When the second lambda throws ${c('IllegalStateException("lab đã kín lịch")')}, ${c('inTransaction')} logs <b>ROLLBACK</b> and rethrows it.`, 'do2'),
  ),
  cot(
    term(`$ java TxTemplate.java
BEGIN
  INSERT booking
COMMIT
id = 101
BEGIN
  INSERT booking
ROLLBACK because lab đã kín lịch
caller sees: lab đã kín lịch`, { sm: true, hl: [2, 4, 8] }),
    box('One fixed shell', `The caller never writes ${c('BEGIN')}, ${c('COMMIT')}, or ${c('ROLLBACK')} — it only passes the variable work as a ${c('Supplier<T>')}.`, 'xanh'),
  ),
  'r64',
)}` },

  { t: 'Real Spring APIs: same lambda shapes', body: `
${templateSvg()}
${java(`// Preview — these run for real in Chapters 6 and 9
http.authorizeHttpRequests(auth -> auth
    .requestMatchers("/labs/**").permitAll()
    .anyRequest().authenticated());
List<Lab> labs = jdbc.sql("SELECT id, name FROM lab")
    .query((rs, rowNum) -> new Lab(rs.getLong("id"), rs.getString("name"))).list();
Long id = txTemplate.execute(status -> bookingRepository.save(booking).getId());`, { sm: true, hl: [2, 6, 7] })}
${cards([
  ['Security · Customizer', `${c('auth -> auth…')} configures HTTP routes inside Spring Security’s filter chain.`],
  ['JdbcClient · RowMapper&lt;Lab&gt;', `${c('(rs, rowNum) -> new Lab(…)')} maps each database row to a Java object.`],
  ['Tx · TransactionCallback', `${c('status -> …getId()')} runs your save inside a managed transaction.`],
], 3)}` },

  { t: 'Coming from Node.js / TypeScript?', giua: true, body: `
${bang(
  ['Topic', 'Node.js / TypeScript', 'Java 21 / Spring Boot'],
  [
    ['Functions as values', 'First-class functions from day one', `Lambdas always target a <b>functional interface</b>`],
    ['Closure capture', 'Can capture &amp; <b>mutate</b> outer variables (single thread)', `Must be <b>effectively final</b> (JVM is multi-threaded)`],
    ['Generics at runtime', `TypeScript erases generics completely to JS`, `Java also erases generics — ${c('List<String>')} → ${c('List')}`],
    ['Far-away crash', `Bypassing checks with ${c('as any')} fails later at runtime`, `Bypassing with a <b>raw type</b> fails later with ${c('ClassCastException')}`],
    ['Call-site checking', 'Only when TS compiles; JS runtime ignores types', `Checked on every call by ${c('javac')} + casts inserted on read`],
  ],
  { crit: true, co: 19 },
)}
${box('Good news for TS devs', 'Your intuition about erased generics and callbacks transfers directly — just remember Java’s multi-threaded capture rule and nominal functional interfaces.', 'lam')}` },

  { t: 'Exercise: Page&lt;T&gt;.map and retry(times, work)', body: `
<p style="font-size:20px;margin:0"><b>Task (25 min):</b> (1) Write ${c('record Page<T>(List<T> items, int page, int size, long total)')} with ${c('<R> Page<R> map(Function<T, R> f)')} and turn ${c('Page<Lab>')} into ${c('Page<String>')} via ${c('Lab::name')}. (2) Write ${c('retry(int times, Supplier<T> work)')} and test a supplier that fails twice.</p>
${two(
  java(`record Page<T>(List<T> items, int page,
               int size, long total) {
  <R> Page<R> map(Function<T, R> f) {
    return new Page<>(items.stream().map(f).toList(),
                      page, size, total);
  }}
static <T> T retry(int times, Supplier<T> work) {
  RuntimeException last = null;
  for (int i = 1; i <= times; i++) {
    try { return work.get(); }
    catch (RuntimeException e) { last = e; /* log */ }
  }
  throw last;
}`, { sm: true, hl: [3, 7] }),
  cot(
    term(`$ java Practice13.java
Page[items=[Lab AI, Lab IoT], page=0, size=2, total=3]
attempt 1 failed: timeout
attempt 2 failed: timeout
ok on attempt 3
attempt 1 failed: timeout
attempt 2 failed: timeout
retry(2) threw: timeout`, { sm: true, hl: [2, 5, 8] }),
    box('Production warning', `Spring Retry &amp; Resilience4j add back-off &amp; jitter to this pattern. <b>Never</b> retry non-idempotent writes (creating a booking!) without an idempotency key — lesson 4.5.`, 'do2'),
  ),
)}` },

  { t: 'Check yourself — 4 interview questions', giua: true, body: `
<ol>
<li><b>“What is type erasure, and what does it prevent you from doing?”</b></li>
<li><b>“Explain ${c('? extends')} vs ${c('? super')}.”</b></li>
<li><b>“What is a functional interface? Name four from ${c('java.util.function')}.”</b></li>
<li><b>“Why must captured local variables be effectively final?”</b></li>
</ol>
${box('Answers', `<b>1)</b> Generic type arguments are checked at compile time and removed from bytecode — no ${c('new T()')}, ${c('T.class')}, ${c('instanceof List<String>')}, or type-argument overloads; frameworks take ${c('Class<T>')}.<br><b>2)</b> PECS: read from ${c('? extends T')} (producer), write to ${c('? super T')} (consumer); ${c('List<Integer>')} is not a subtype of ${c('List<Number>')}.<br><b>3)</b> Exactly one abstract method: ${c('Function')}, ${c('Predicate')}, ${c('Supplier')}, ${c('Consumer')}.<br><b>4)</b> A lambda may run later on another thread; capturing an unchanging value copy prevents data races.`, 'xanh')}` },

  { t: 'Summary', to: true, giua: true, body: `
<ul>
<li><b>Generics</b> are checked at compile time and <b>erased</b> at run time; raw types push the crash far from the bug</li>
<li><b>PECS</b>: ${c('? extends')} to read (producer), ${c('? super')} to write (consumer)</li>
<li><b>Lambda</b> = functional interface; <b>4 kinds of method reference</b> shorten it</li>
<li>Captured locals must be <b>effectively final</b>; lambdas compile to ${c('invokedynamic')}, not anonymous classes</li>
<li>Spring <b>templates</b> take lambdas for security, row mappers &amp; transactions</li>
</ul>
${box('Go deeper', 'Java Language Specification 21 (§4.6 Type Erasure, §15.27 Lambdas) · Joshua Bloch, <i>Effective Java</i> Item 31 (PECS) · Brian Goetz, <i>Translation of Lambda Expressions</i>.', 'lam')}` },
]);
