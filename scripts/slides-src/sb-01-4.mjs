/**
 * sb-01-4 — Spring Boot · Chapter 1 · Lesson 1.4 "Exceptions: checked vs unchecked".
 * Source: ngu-canh/bai-web.html (EN + VI). Every code output is taken directly from real runs in the lesson.
 */
import { lamDeck, java, term, runJava, bang, two, cot, box, steps, cards, icards, iconSvg, flow, vsd, c } from './_sb-chung.mjs';

export const deck = {
  key: 'sb-01-4',
  code: 'SB 1.4',
  title: 'Exceptions: checked vs unchecked',
  sub: 'Throwable · try-with-resources · chaining · ProblemDetail',
};

/* SVG 1: Everyday picture — restaurant complaint chain (Caused by). */
const restaurantChain = () => `<svg viewBox="0 0 1110 292" width="1110" height="292" font-family="Arial">
  <defs>
    <marker id="ar1" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#b85a2b"/></marker>
    <marker id="ar2" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#c0392b"/></marker>
  </defs>
  <g>
    <rect x="2" y="14" width="226" height="142" rx="12" fill="#eef4fa" stroke="#336791" stroke-width="3"/>
    <text x="115" y="54" text-anchor="middle" font-size="32">🧑</text>
    <text x="115" y="88" text-anchor="middle" font-size="22" font-weight="800" fill="#245077">Customer</text>
    <text x="115" y="114" text-anchor="middle" font-size="17" fill="#555">= Client app</text>
    <text x="115" y="140" text-anchor="middle" font-size="16" fill="#666">“where is my dish?”</text>
  </g>
  <g>
    <rect x="296" y="14" width="226" height="142" rx="12" fill="#fff7ef" stroke="#e08a1e" stroke-width="3"/>
    <text x="409" y="54" text-anchor="middle" font-size="32">🤵</text>
    <text x="409" y="88" text-anchor="middle" font-size="22" font-weight="800" fill="#b85a2b">Waiter</text>
    <text x="409" y="114" text-anchor="middle" font-size="17" fill="#555">= Controller</text>
    <text x="409" y="140" text-anchor="middle" font-size="16" fill="#666">passes request in</text>
  </g>
  <g>
    <rect x="590" y="14" width="226" height="142" rx="12" fill="#fff7ef" stroke="#b85a2b" stroke-width="3"/>
    <text x="703" y="54" text-anchor="middle" font-size="32">👩‍🍳</text>
    <text x="703" y="88" text-anchor="middle" font-size="22" font-weight="800" fill="#9a4a12">Head Chef</text>
    <text x="703" y="114" text-anchor="middle" font-size="17" fill="#555">= Service</text>
    <text x="703" y="140" text-anchor="middle" font-size="16" fill="#666">cannot cook dish</text>
  </g>
  <g>
    <rect x="884" y="14" width="224" height="142" rx="12" fill="#fdf0ee" stroke="#c0392b" stroke-width="3"/>
    <text x="996" y="54" text-anchor="middle" font-size="32">🚚</text>
    <text x="996" y="88" text-anchor="middle" font-size="22" font-weight="800" fill="#a52a1d">Supplier</text>
    <text x="996" y="114" text-anchor="middle" font-size="17" fill="#555">= Repository</text>
    <text x="996" y="140" text-anchor="middle" font-size="16" font-weight="700" fill="#c0392b">“fish never arrived”</text>
  </g>
  <line x1="230" y1="84" x2="292" y2="84" stroke="#b85a2b" stroke-width="3" marker-end="url(#ar1)"/>
  <text x="261" y="72" text-anchor="middle" font-size="16" font-weight="700" fill="#b85a2b">asks</text>
  <line x1="524" y1="84" x2="586" y2="84" stroke="#b85a2b" stroke-width="3" marker-end="url(#ar1)"/>
  <text x="555" y="72" text-anchor="middle" font-size="16" font-weight="700" fill="#b85a2b">asks</text>
  <line x1="818" y1="84" x2="880" y2="84" stroke="#b85a2b" stroke-width="3" marker-end="url(#ar1)"/>
  <text x="849" y="72" text-anchor="middle" font-size="16" font-weight="700" fill="#b85a2b">blames</text>
  <rect x="2" y="182" width="1106" height="100" rx="12" fill="#fafafa" stroke="#d0d0d0" stroke-width="2"/>
  <text x="22" y="210" font-size="17" font-weight="800" fill="#404040">Stack trace paper trail (newest on left → root cause on right):</text>
  <rect x="22" y="224" width="276" height="44" rx="8" fill="#fff7ef" stroke="#e08a1e" stroke-width="2"/>
  <text x="160" y="252" text-anchor="middle" font-size="17" font-weight="700" fill="#9a4a12">Waiter: order failed</text>
  <line x1="302" y1="246" x2="414" y2="246" stroke="#c0392b" stroke-width="2.5" marker-end="url(#ar2)"/>
  <text x="358" y="236" text-anchor="middle" font-size="16" font-weight="700" fill="#c0392b">Caused by</text>
  <rect x="418" y="224" width="276" height="44" rx="8" fill="#fff7ef" stroke="#b85a2b" stroke-width="2"/>
  <text x="556" y="252" text-anchor="middle" font-size="17" font-weight="700" fill="#9a4a12">Chef: no fish to cook</text>
  <line x1="698" y1="246" x2="810" y2="246" stroke="#c0392b" stroke-width="2.5" marker-end="url(#ar2)"/>
  <text x="754" y="236" text-anchor="middle" font-size="16" font-weight="700" fill="#c0392b">Caused by</text>
  <rect x="814" y="224" width="274" height="44" rx="8" fill="#fdf0ee" stroke="#c0392b" stroke-width="2.5"/>
  <text x="951" y="252" text-anchor="middle" font-size="17" font-weight="800" fill="#a52a1d">Supplier: fish never arrived</text>
</svg>`;

/* SVG 2: Throwable hierarchy tree. */
const familyTree = () => `<svg viewBox="0 0 1110 348" width="1110" height="348" font-family="Arial">
  <rect x="395" y="6" width="320" height="66" rx="12" fill="#eef4fa" stroke="#336791" stroke-width="3"/>
  <text x="555" y="36" text-anchor="middle" font-size="23" font-weight="800" fill="#245077">Throwable</text>
  <text x="555" y="60" text-anchor="middle" font-size="16" fill="#555">root — anything you can throw</text>
  <path d="M555,72 L555,94 L190,94 L190,114" fill="none" stroke="#c0392b" stroke-width="3"/>
  <path d="M555,94 L745,94 L745,114" fill="none" stroke="#336791" stroke-width="3"/>
  <rect x="30" y="114" width="320" height="68" rx="12" fill="#fdf0ee" stroke="#c0392b" stroke-width="3"/>
  <text x="190" y="144" text-anchor="middle" font-size="22" font-weight="800" fill="#a52a1d">Error</text>
  <text x="190" y="168" text-anchor="middle" font-size="16" fill="#555">the JVM itself is in trouble</text>
  <rect x="585" y="114" width="320" height="68" rx="12" fill="#eef4fa" stroke="#336791" stroke-width="3"/>
  <text x="745" y="144" text-anchor="middle" font-size="22" font-weight="800" fill="#245077">Exception</text>
  <text x="745" y="168" text-anchor="middle" font-size="16" fill="#555">application-level failures</text>
  <line x1="190" y1="182" x2="190" y2="222" stroke="#c0392b" stroke-width="2.5" stroke-dasharray="6 4"/>
  <path d="M745,182 L745,202 L560,202 L560,222" fill="none" stroke="#e08a1e" stroke-width="3"/>
  <path d="M745,202 L925,202 L925,222" fill="none" stroke="#2f7d4f" stroke-width="3"/>
  <rect x="16" y="222" width="348" height="118" rx="12" fill="#fff" stroke="#c0392b" stroke-width="2.5"/>
  <text x="190" y="252" text-anchor="middle" font-size="18" font-weight="800" fill="#a52a1d">JVM Errors (unchecked)</text>
  <text x="190" y="280" text-anchor="middle" font-size="16" font-family="Menlo,monospace" fill="#333">OutOfMemoryError</text>
  <text x="190" y="302" text-anchor="middle" font-size="16" font-family="Menlo,monospace" fill="#333">StackOverflowError</text>
  <text x="190" y="328" text-anchor="middle" font-size="16" font-weight="700" fill="#c0392b">Do not catch to recover</text>
  <rect x="392" y="222" width="336" height="118" rx="12" fill="#fff7ef" stroke="#e08a1e" stroke-width="2.5"/>
  <text x="560" y="252" text-anchor="middle" font-size="18" font-weight="800" fill="#9a4a12">Checked Exceptions</text>
  <text x="560" y="280" text-anchor="middle" font-size="16" font-family="Menlo,monospace" fill="#333">IOException</text>
  <text x="560" y="302" text-anchor="middle" font-size="16" font-family="Menlo,monospace" fill="#333">SQLException</text>
  <text x="560" y="328" text-anchor="middle" font-size="16" font-weight="700" fill="#b85a2b">Compiler forces catch / throws</text>
  <rect x="756" y="222" width="338" height="118" rx="12" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="3"/>
  <text x="925" y="252" text-anchor="middle" font-size="18" font-weight="800" fill="#1f6b40">RuntimeException (unchecked)</text>
  <text x="925" y="280" text-anchor="middle" font-size="16" font-family="Menlo,monospace" fill="#333">IllegalArgument · NPE</text>
  <text x="925" y="302" text-anchor="middle" font-size="16" font-family="Menlo,monospace" fill="#333">Spring DataAccessException</text>
  <text x="925" y="328" text-anchor="middle" font-size="16" font-weight="700" fill="#1f6b40">No throws declaration needed</text>
</svg>`;

/* SVG 3: Checked SQLException leakage vs Spring unchecked DataAccessException. */
const springUnchecked = () => `<svg viewBox="0 0 1110 292" width="1110" height="292" font-family="Arial">
  <defs>
    <marker id="upR" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#c0392b"/></marker>
    <marker id="upG" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#2f7d4f"/></marker>
  </defs>
  <rect x="4" y="4" width="538" height="284" rx="14" fill="#fdf0ee" stroke="#c0392b" stroke-width="2.5"/>
  <text x="273" y="36" text-anchor="middle" font-size="20" font-weight="800" fill="#a52a1d">✗ Checked SQLException leaks upward</text>
  <rect x="26" y="54" width="210" height="54" rx="10" fill="#fff" stroke="#c0392b" stroke-width="2"/>
  <text x="131" y="88" text-anchor="middle" font-size="19" font-weight="700" fill="#333">Controller</text>
  <text x="252" y="87" font-size="16" font-family="Menlo,monospace" font-weight="700" fill="#a52a1d">throws SQLException</text>
  <line x1="131" y1="134" x2="131" y2="112" stroke="#c0392b" stroke-width="3" marker-end="url(#upR)"/>
  <rect x="26" y="138" width="210" height="54" rx="10" fill="#fff" stroke="#c0392b" stroke-width="2"/>
  <text x="131" y="172" text-anchor="middle" font-size="19" font-weight="700" fill="#333">Service</text>
  <text x="252" y="171" font-size="16" font-family="Menlo,monospace" font-weight="700" fill="#a52a1d">throws SQLException</text>
  <line x1="131" y1="218" x2="131" y2="196" stroke="#c0392b" stroke-width="3" marker-end="url(#upR)"/>
  <rect x="26" y="222" width="210" height="54" rx="10" fill="#fff" stroke="#c0392b" stroke-width="2"/>
  <text x="131" y="256" text-anchor="middle" font-size="19" font-weight="700" fill="#333">Repository</text>
  <text x="252" y="255" font-size="16" font-family="Menlo,monospace" fill="#555">JDBC throws SQLException</text>

  <rect x="568" y="4" width="538" height="284" rx="14" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="837" y="36" text-anchor="middle" font-size="20" font-weight="800" fill="#1f6b40">✓ Spring (2003+): unchecked translation</text>
  <rect x="590" y="54" width="234" height="54" rx="10" fill="#fff" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="707" y="87" text-anchor="middle" font-size="17" font-weight="800" fill="#1f6b40">@RestControllerAdvice</text>
  <text x="838" y="87" font-size="16" fill="#1f6b40" font-weight="700">one central HTTP handler</text>
  <line x1="707" y1="134" x2="707" y2="112" stroke="#2f7d4f" stroke-width="3" marker-end="url(#upG)"/>
  <rect x="590" y="138" width="234" height="54" rx="10" fill="#fff" stroke="#2f7d4f" stroke-width="2"/>
  <text x="707" y="172" text-anchor="middle" font-size="19" font-weight="700" fill="#333">Service</text>
  <text x="838" y="171" font-size="16" fill="#404040">catches only what it handles</text>
  <line x1="707" y1="218" x2="707" y2="196" stroke="#2f7d4f" stroke-width="3" marker-end="url(#upG)"/>
  <rect x="590" y="222" width="234" height="54" rx="10" fill="#fff" stroke="#2f7d4f" stroke-width="2"/>
  <text x="707" y="256" text-anchor="middle" font-size="19" font-weight="700" fill="#333">Repository / Spring</text>
  <text x="838" y="246" font-size="16" font-weight="700" fill="#1f6b40">DataAccessException</text>
  <text x="838" y="268" font-size="16" fill="#555">DuplicateKey, Integrity…</text>
</svg>`;

/* SVG 4: try-with-resources reverse close & suppressed attachment. */
const twrDiagram = () => `<svg viewBox="0 0 1110 284" width="1110" height="284" font-family="Arial">
  <defs>
    <marker id="twA" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#b85a2b"/></marker>
    <marker id="twR" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#c0392b"/></marker>
    <marker id="twO" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#e08a1e"/></marker>
  </defs>
  <rect x="6" y="24" width="186" height="84" rx="10" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <text x="99" y="58" text-anchor="middle" font-size="18" font-weight="800" fill="#245077">1 · open</text>
  <text x="99" y="86" text-anchor="middle" font-size="16" font-family="Menlo,monospace" fill="#333">connection</text>
  <line x1="194" y1="66" x2="230" y2="66" stroke="#b85a2b" stroke-width="3" marker-end="url(#twA)"/>

  <rect x="234" y="24" width="186" height="84" rx="10" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <text x="327" y="58" text-anchor="middle" font-size="18" font-weight="800" fill="#245077">2 · open</text>
  <text x="327" y="86" text-anchor="middle" font-size="16" font-family="Menlo,monospace" fill="#333">statement</text>
  <line x1="422" y1="66" x2="458" y2="66" stroke="#b85a2b" stroke-width="3" marker-end="url(#twA)"/>

  <rect x="462" y="24" width="186" height="84" rx="10" fill="#fdf0ee" stroke="#c0392b" stroke-width="3"/>
  <text x="555" y="58" text-anchor="middle" font-size="18" font-weight="800" fill="#a52a1d">3 · query…</text>
  <text x="555" y="86" text-anchor="middle" font-size="16" font-weight="700" fill="#c0392b">throws primary</text>
  <line x1="650" y1="66" x2="686" y2="66" stroke="#b85a2b" stroke-width="3" marker-end="url(#twA)"/>

  <rect x="690" y="24" width="186" height="84" rx="10" fill="#fff7ef" stroke="#e08a1e" stroke-width="3"/>
  <text x="783" y="58" text-anchor="middle" font-size="18" font-weight="800" fill="#9a4a12">4 · close (LIFO)</text>
  <text x="783" y="86" text-anchor="middle" font-size="16" font-family="Menlo,monospace" fill="#b85a2b">stmt fails!</text>
  <line x1="878" y1="66" x2="914" y2="66" stroke="#b85a2b" stroke-width="3" marker-end="url(#twA)"/>

  <rect x="918" y="24" width="186" height="84" rx="10" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="1011" y="58" text-anchor="middle" font-size="18" font-weight="800" fill="#1f6b40">5 · close</text>
  <text x="1011" y="86" text-anchor="middle" font-size="16" font-family="Menlo,monospace" fill="#1f6b40">connection ✓</text>

  <line x1="555" y1="110" x2="555" y2="156" stroke="#c0392b" stroke-width="3" marker-end="url(#twR)"/>
  <path d="M783,110 L783,134 L938,134 L938,156" fill="none" stroke="#e08a1e" stroke-width="3" marker-end="url(#twO)"/>

  <rect x="6" y="160" width="336" height="114" rx="12" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <text x="174" y="192" text-anchor="middle" font-size="19" font-weight="800" fill="#245077">Reverse order (LIFO)</text>
  <text x="174" y="224" text-anchor="middle" font-size="17" fill="#404040">Opened: connection → statement</text>
  <text x="174" y="252" text-anchor="middle" font-size="17" font-weight="700" fill="#245077">Closed: statement → connection</text>

  <rect x="387" y="160" width="336" height="114" rx="12" fill="#fdf0ee" stroke="#c0392b" stroke-width="3"/>
  <text x="555" y="192" text-anchor="middle" font-size="19" font-weight="800" fill="#a52a1d">Caught: Primary exception</text>
  <text x="555" y="224" text-anchor="middle" font-size="16" font-family="Menlo,monospace" fill="#333">RuntimeException: query failed</text>
  <text x="555" y="252" text-anchor="middle" font-size="16" fill="#555">original failure is never hidden</text>

  <line x1="768" y1="217" x2="727" y2="217" stroke="#e08a1e" stroke-width="3" stroke-dasharray="6 4" marker-end="url(#twO)"/>
  <rect x="772" y="160" width="332" height="114" rx="12" fill="#fff7ef" stroke="#e08a1e" stroke-width="2.5"/>
  <text x="938" y="192" text-anchor="middle" font-size="19" font-weight="800" fill="#9a4a12">Attached: Suppressed</text>
  <text x="938" y="224" text-anchor="middle" font-size="16" font-family="Menlo,monospace" fill="#333">close statement failed</text>
  <text x="938" y="252" text-anchor="middle" font-size="16" font-family="Menlo,monospace" fill="#9a4a12">read via e.getSuppressed()</text>
</svg>`;

/* SVG 5: Annotated stack trace — read in 10 seconds. */
const traceGuide = () => `<svg viewBox="0 0 1110 340" width="1110" height="340" font-family="Arial">
  <defs>
    <marker id="tr1" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#c0392b"/></marker>
    <marker id="tr2" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#2f7d4f"/></marker>
    <marker id="tr3" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#e08a1e"/></marker>
    <marker id="tr4" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#336791"/></marker>
  </defs>
  <rect x="4" y="6" width="636" height="328" rx="12" fill="#0f1720"/>
  <rect x="4" y="6" width="636" height="30" rx="12" fill="#24303d"/>
  <circle cx="24" cy="21" r="5" fill="#ff5f56"/><circle cx="42" cy="21" r="5" fill="#ffbd2e"/><circle cx="60" cy="21" r="5" fill="#27c93f"/>
  <text x="78" y="26" font-size="16" fill="#a9b7c6" font-family="Menlo,monospace">stack trace (Chain)</text>

  <rect x="12" y="48" width="620" height="30" rx="5" fill="#c0392b" fill-opacity=".28"/>
  <text x="20" y="69" font-size="16" font-family="Menlo,monospace" font-weight="700" fill="#ff7b72">Chain$BookingConflictException: Lab 7 is already booked…</text>

  <rect x="12" y="92" width="620" height="30" rx="5" fill="#2f7d4f" fill-opacity=".30"/>
  <text x="40" y="113" font-size="16" font-family="Menlo,monospace" font-weight="700" fill="#7ee787">at Chain$BookingService.book(Chain.java:21)</text>
  <text x="40" y="148" font-size="16" font-family="Menlo,monospace" fill="#7d8b99">at Chain.main(Chain.java:32)</text>

  <rect x="12" y="176" width="620" height="30" rx="5" fill="#e08a1e" fill-opacity=".28"/>
  <text x="20" y="197" font-size="16" font-family="Menlo,monospace" font-weight="700" fill="#f2cc60">Caused by: java.sql.SQLException: duplicate key value…</text>
  <text x="40" y="232" font-size="16" font-family="Menlo,monospace" fill="#d6dde6">at Chain$BookingRepository.insert(Chain.java:6)</text>
  <text x="40" y="264" font-size="16" font-family="Menlo,monospace" fill="#7d8b99">at Chain$BookingService.book(Chain.java:19)</text>

  <rect x="12" y="286" width="620" height="30" rx="5" fill="#336791" fill-opacity=".35"/>
  <text x="40" y="307" font-size="16" font-family="Menlo,monospace" font-weight="700" fill="#9cdcfe">... 1 more</text>

  <line x1="696" y1="62" x2="646" y2="62" stroke="#c0392b" stroke-width="3" marker-end="url(#tr1)"/>
  <rect x="698" y="12" width="408" height="72" rx="10" fill="#fdf0ee" stroke="#c0392b" stroke-width="2.5"/>
  <text x="716" y="42" font-size="18" font-weight="800" fill="#a52a1d">1 · First line — what happened</text>
  <text x="716" y="68" font-size="16" fill="#404040">Exception class and domain message.</text>

  <line x1="696" y1="108" x2="646" y2="108" stroke="#2f7d4f" stroke-width="3" marker-end="url(#tr2)"/>
  <rect x="698" y="94" width="408" height="72" rx="10" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="716" y="124" font-size="18" font-weight="800" fill="#1f6b40">2 · First “at” in your package</text>
  <text x="716" y="150" font-size="16" fill="#404040">Skip framework frames; find com.cuongthai…</text>

  <line x1="696" y1="192" x2="646" y2="192" stroke="#e08a1e" stroke-width="3" marker-end="url(#tr3)"/>
  <rect x="698" y="176" width="408" height="76" rx="10" fill="#fff7ef" stroke="#e08a1e" stroke-width="2.5"/>
  <text x="716" y="206" font-size="18" font-weight="800" fill="#9a4a12">3 · Last “Caused by:” = root cause</text>
  <text x="716" y="232" font-size="16" fill="#404040">Read the bottom one first when stacked.</text>

  <line x1="696" y1="300" x2="646" y2="300" stroke="#336791" stroke-width="3" marker-end="url(#tr4)"/>
  <rect x="698" y="262" width="408" height="72" rx="10" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <text x="716" y="292" font-size="18" font-weight="800" fill="#245077">4 · “… N more” = omitted tail</text>
  <text x="716" y="318" font-size="16" fill="#404040">Frames identical to the trace above.</text>
</svg>`;

/* Thin-stroke 24x24 icons for icards. */
const icoShield = iconSvg('<path d="M12 2l7 4v6c0 5-3.5 8.5-7 10-3.5-1.5-7-5-7-10V6l7-4z"/><path d="M9 12l2 2 4-4"/>', '#2f7d4f', 40);
const icoFile = iconSvg('<path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><path d="M14 2v6h6"/><path d="M8 13h8M8 17h5"/>', '#336791', 40);
const icoTerm = iconSvg('<rect x="3" y="4" width="18" height="16" rx="2"/><path d="M7 9l3 3-3 3M13 15h4"/>', '#b85a2b', 40);
const icoLock = iconSvg('<rect x="4" y="11" width="16" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/>', '#c0392b', 40);
const icoScale = iconSvg('<path d="M12 3v18M5 7h14M6 7l-3 7h6zM18 7l-3 7h6z"/>', '#336791', 38);
const icoDb = iconSvg('<ellipse cx="12" cy="5" rx="8" ry="3"/><path d="M4 5v14c0 1.7 3.6 3 8 3s8-1.3 8-3V5"/><path d="M4 12c0 1.7 3.6 3 8 3s8-1.3 8-3"/>', '#e08a1e', 38);
const icoBox = iconSvg('<path d="M4 7l8-4 8 4v10l-8 4-8-4z"/><path d="M4 7l8 4 8-4M12 11v10"/>', '#2f7d4f', 38);
const icoBolt = iconSvg('<path d="M13 2L4 14h7l-1 8 9-12h-7z"/>', '#c0392b', 38);

export const slides = lamDeck({ chuong: 'Chapter 1 — Modern Java (1)', bai: '1.4' }, [
  {
    cover: true,
    t: 'Exceptions:<br>checked vs unchecked',
    sub: 'Throwable · try-with-resources · exception chaining<br>and how Spring Boot turns failures into HTTP answers.',
  },

  {
    t: 'What you will get from this lesson',
    giua: true,
    body: flow([
      { t: '1 · Hierarchy', s: 'Error · Checked · Runtime', mau: '#336791' },
      { t: '2 · Spring & TWR', s: 'Unchecked · AutoCloseable', mau: '#e08a1e' },
      { t: '3 · Stack Traces', s: 'Caused by · 4 bad habits', mau: '#b85a2b' },
      { t: '4 · API & Security', s: 'ProblemDetail · Node.js', mau: '#2f7d4f' },
    ], { h: 112, fs: 21 }) +
    steps([
      `The <b>Throwable family tree</b> — why ${c('Error')}, checked ${c('Exception')}, and unchecked ${c('RuntimeException')} behave differently`,
      `Why <b>Spring chose unchecked</b> exceptions — and the ${c('@Transactional')} rollback trap`,
      `<b>try-with-resources</b>: auto-closing ${c('AutoCloseable')} in reverse order without hiding the real error`,
      `Custom business exceptions, keeping ${c('Caused by')}, and <b>reading any stack trace in 10 seconds</b>`,
      `Four costly habits, Spring’s ${c('ProblemDetail')} (RFC 9457), Node.js comparison, and <b>error-page security</b>`,
    ]) + box('Every backend bug report starts with a stack trace', 'Every error and stack trace in this lesson was reproduced for real on Java 21 and Node.js 22.', 'lam'),
  },

  {
    t: 'Everyday picture: a chain of passed-on complaints',
    body: restaurantChain() + two(
      box('✓ Good restaurant — keeps Caused by', 'Records the whole chain on paper so the manager calls the <b>supplier</b>, not the waiter.', 'xanh'),
      box('✗ Bad restaurant — drops the chain', 'Writes only “customer unhappy” and throws away the rest — nobody knows the fish never arrived.', 'do2'),
    ),
  },

  {
    t: 'The Java Throwable family tree',
    body: familyTree() + box('Three distinct branches', `<b>Error</b> = JVM trouble (do not catch to recover). <b>Checked</b> = compiler forces ${c('catch')} or ${c('throws')}. <b>RuntimeException</b> = unchecked, no declaration required.`, 'lam'),
  },

  {
    t: 'Checked by the compiler vs Error from the JVM',
    body: term(`$ javac Checked.java        # static String readConfig() { return Files.readString(Path.of("labflow.yml")); }
Checked.java:3: error: unreported exception IOException; must be caught or declared to be thrown
    static String readConfig() { return Files.readString(Path.of("labflow.yml")); }
                                                        ^
1 error`, { sm: true, hl: [2], title: 'javac — checked exception stops the build' }) +
    runJava(`static int depth = 0;
static void down() { depth++; down(); }
public static void main(String[] args) {
    try { down(); }
    catch (StackOverflowError e) {
        System.out.println("StackOverflowError sau " + depth + " lần gọi — là Error, không phải Exception");
    }
}`, `$ java -cp out Deep
StackOverflowError sau 21971 lần gọi — là Error, không phải Exception
$ java -Xss256k -cp out Deep          # smaller thread stack
StackOverflowError sau 1796 lần gọi — là Error, không phải Exception`, { sm: true, hl: [5], hlOut: [2, 4], title: 'java — Error branch depends on thread stack (-Xss)' }),
  },

  {
    t: 'Why Spring chose unchecked exceptions',
    body: springUnchecked() + two(
      box('Why checked hurts layered backends', `A service usually cannot recover from ${c('SQLException')} — adding ${c('throws SQLException')} leaks database details into every layer.`, 'do2'),
      box('Modern consensus (Spring, Kotlin, C#)', `Spring translates vendor SQL codes into ${c('DataAccessException')} subclasses (${c('DuplicateKeyException')}, ${c('DataIntegrityViolationException')}).`, 'xanh'),
    ),
  },

  {
    t: 'The @Transactional rollback trap (Chapter 6 preview)',
    body: bang(
      ['Thrown exception', 'Category', '@Transactional default', 'If you must use checked'],
      [
        [`${c('BookingConflictException')}`, 'Unchecked (RuntimeException)', '<span class="xanh">Rolls back ✓</span>', 'Works out of the box'],
        [`${c('OutOfMemoryError')}`, 'JVM Error', '<span class="xanh">Rolls back ✓</span>', 'Works out of the box'],
        [`${c('IOException')} / ${c('SQLException')}`, 'Checked Exception', '<span class="do">Commits INSERT! ✗</span>', `Add ${c('rollbackFor')}`],
      ],
      { crit: true, co: 21, hl: [2] },
    ) + vsd(
      `<p style="margin:0;font-size:20px">Method runs ${c('INSERT')}, then throws a <b>checked</b> exception → Spring <b>commits</b> the insert anyway!</p>`,
      `<p style="margin:0;font-size:20px">Model business failures as <b>unchecked</b> (${c('RuntimeException')}) → Spring rolls back automatically.</p>`,
      '✗ Trap: checked exception after INSERT',
      '✓ Safe default: unchecked business exception',
    ) + box('Verified in Chapter 6.5', `Lesson 6.5 proves this behavior live against PostgreSQL — use unchecked domain exceptions or set ${c('@Transactional(rollbackFor = ...)')} explicitly.`, 'lam'),
  },

  {
    t: 'try-with-resources: closing without leaks',
    body: twrDiagram() + two(
      box('Before Java 7 (try / finally)', `Closing required nested ${c('try')} blocks inside ${c('finally')} — and an exception in ${c('close()')} silently <b>replaced</b> the real error.`, 'do2'),
      box('Where you use it in Spring', `${c('JdbcClient')} and JPA close DB connections for you, but you still use ${c('try (...)')} for <b>files, HTTP clients, and streams</b>.`, 'lam'),
    ),
  },

  {
    t: 'try-with-resources in action (Twr.java)',
    body: two(
      cot(
        java(`static class Res implements AutoCloseable {
  final String name; final boolean failOnClose;
  Res(String name, boolean failOnClose) {
    this.name = name;
    this.failOnClose = failOnClose;
    System.out.println("open " + name);
  }
  @Override public void close() {
    System.out.println("close " + name);
    if (failOnClose)
      throw new IllegalStateException(
          "close " + name + " failed");
  }
}`, { sm: true, hl: [1, 8] }),
        box('AutoCloseable contract', `In <span style="white-space:nowrap">${c('try (var a = …; var b = …)')}</span>, Java closes ${c('b')} then ${c('a')}, even when the body throws.`, 'xanh'),
      ),
      cot(
        java(`try (var conn = new Res("connection", false);
     var stmt = new Res("statement", true)) {
  System.out.println("query…");
  throw new RuntimeException("query failed");
} catch (RuntimeException e) {
  System.out.println("caught: " + e.getMessage());
  for (Throwable s : e.getSuppressed())
    System.out.println(
        "  suppressed: " + s.getMessage());
}`, { sm: true, hl: [4, 7] }),
        term(`$ java Twr.java
open connection
open statement
query…
close statement
close connection
caught: query failed
  suppressed: close statement failed`, { sm: true, hl: [5, 7, 8], title: 'java Twr.java — real output' }),
      ),
    ),
  },

  {
    t: 'Custom business exceptions: keep the cause',
    body: java(`static class BookingConflictException extends RuntimeException {
    final long labId;
    BookingConflictException(long labId, Throwable cause) {
        super("Lab " + labId + " is already booked for that slot", cause);
        this.labId = labId;
    }
}`, { sm: true, hl: [1, 3, 4] }) +
    vsd(
      java(`// bookBad(long labId) — drops cause
try { repo.insert(labId); }
catch (SQLException e) {
  throw new RuntimeException(
    e.getMessage()); // cause lost!
}`, { sm: true, hl: [4, 5] }),
      java(`// book(long labId) — SQLState 23505
try { repo.insert(labId); }
catch (SQLException e) {
  if ("23505".equals(e.getSQLState()))
    throw new BookingConflictException(labId, e);
  throw new RuntimeException(e);
}`, { sm: true, hl: [4, 5] }),
      '✗ Lossy wrap (passes only message)',
      '✓ Domain exception + original cause',
    ) +
    `<p style="font-size:20px;margin:0">A good domain exception is <b>unchecked</b>, carries handler data (${c('labId')}), and always keeps the original ${c('cause')}.</p>`,
  },

  {
    t: 'Keeping vs losing the cause: real stack traces',
    body: term(`$ java -cp out Chain
Exception in thread "main" Chain$BookingConflictException: Lab 7 is already booked for that slot
	at Chain$BookingService.book(Chain.java:21)
	at Chain.main(Chain.java:32)
Caused by: java.sql.SQLException: duplicate key value violates unique constraint "booking_no_overlap"
	at Chain$BookingRepository.insert(Chain.java:6)
	at Chain$BookingService.book(Chain.java:19)
	... 1 more`, { sm: true, hl: [2, 5, 6], title: 'Chain — good wrap keeps Caused by' }) +
    term(`$ java -cp out Chain bad        # same call through bookBad()
Exception in thread "main" java.lang.RuntimeException: duplicate key value violates unique constraint …
	at Chain$BookingService.bookBad(Chain.java:27)
	at Chain.main(Chain.java:32)`, { sm: true, hl: [2], title: 'Chain bad — Caused by is gone' }) +
    two(
      box('✓ With Caused by', `Shows the domain message, ${c('SQLException')}, SQLState, and exact repository line (${c('Chain.java:6')}).`, 'xanh'),
      box('✗ Without Caused by', 'No SQLState, no original class, no repository line — just “something somewhere said duplicate”.', 'do2'),
    ),
  },

  {
    t: 'Reading a stack trace in ten seconds',
    body: traceGuide() + box('Spring Boot startup tip (Lesson 0.1)', `A startup failure often chains four or five ${c('Caused by:')} blocks. Jump straight to the <b>bottom Caused by</b> first — that is where the real DataSource or config error lives.`, 'lam'),
  },

  {
    t: 'Four costly exception habits — reproduced',
    body: two(
      cot(
        java(`static int f() {
    try { throw new IllegalStateException("lỗi thật"); }
    finally { return 0; }      // swallows the exception
}
static void swallow() {
    try { Integer.parseInt("30a"); }
    catch (Exception e) { }    // "let it continue"
}
public static void main(String[] args) {
    System.out.println("f() = " + f());
    swallow();
    System.out.println("swallow(): không một dòng log nào");
}`, { sm: true, hl: [3, 7] }),
        term(`$ java Finally.java
f() = 0
swallow(): không một dòng log nào`, { sm: true, hl: [2, 3], title: 'java Finally.java — zero errors shown' }),
      ),
      cot(
        box('1 · return in finally', `${c('f()')} throws ${c('IllegalStateException')}, yet “succeeds” with <b>0</b>! Returning or throwing inside ${c('finally')} erases the active exception.`, 'do2'),
        box('2 · Empty catch block', `${c('"30a"')} is not an integer, yet nothing in the program or log reports it. If you truly expect and ignore it, comment why and log at <b>debug</b>.`, 'do2'),
        box('What both have in common', 'Both look like a normal run — zero stack trace, zero log line — while silently hiding real failures.', 'lam'),
      ),
      'r64',
    ),
  },

  {
    t: 'Fixing all four costly exception habits',
    body: bang(
      ['Bad habit', 'What breaks in production', 'Do this instead'],
      [
        [`${c('return')} in ${c('finally')}`, `Swallows the thrown exception; ${c('f()')} returns 0`, `Never ${c('return')} or ${c('throw')} inside ${c('finally')}`],
        [`Empty ${c('catch (Exception e) { }')}`, 'Bug disappears with zero trace in logs', 'Handle, rethrow, or comment why + log at debug'],
        [`<span style="white-space:nowrap">${c('new RuntimeException(e.getMessage())')}</span>`, `Drops class, stack frames, and <span style="white-space:nowrap">${c('Caused by')}</span>`, `Always pass ${c('e')} itself as the cause`],
        [`${c('e.printStackTrace()')}`, 'Prints to console outside logger, then continues', `Use ${c('log.error("…", e)')} and rethrow or handle`],
      ],
      { crit: true, co: 19 },
    ) + box('Why these four matter', 'Every one of them turns a five-minute fix into a lost afternoon because the real evidence is destroyed before anyone reads the logs.', 'xanh'),
  },

  {
    t: 'Exceptions in a Spring Boot API (ProblemDetail)',
    body: flow([
      { t: 'Service', s: 'throws domain error', mau: '#336791' },
      { t: 'ControllerAdvice', s: 'maps → ProblemDetail', mau: '#e08a1e' },
      { t: 'HTTP 409', s: 'problem+json (RFC 9457)', mau: '#2f7d4f' },
      { t: 'Client', s: 'clear msg, no trace', mau: '#b85a2b' },
    ], { h: 122, fs: 21 }) +
    java(`// Preview of Chapter 5: one place turns a business exception into an HTTP answer
@RestControllerAdvice
class ApiErrors {
    @ExceptionHandler(BookingConflictException.class)
    ProblemDetail conflict(BookingConflictException e) {
        var pd = ProblemDetail.forStatusAndDetail(HttpStatus.CONFLICT, e.getMessage());
        pd.setProperty("labId", e.labId);
        return pd;                       // 409 + application/problem+json, no stack trace
    }
}`, { sm: true, hl: [2, 4, 6, 8] }) +
    box('RFC 9457 standard', `One central ${c('@RestControllerAdvice')} keeps controllers clean and returns a consistent JSON error body across the whole API.`, 'lam'),
  },

  {
    t: 'Hacker’s corner: error output is reconnaissance',
    body: box(
      '🚨 Real breach — Patreon (September 2015)',
      'A publicly reachable dev server ran the <b>Werkzeug debugger</b> — an interactive error page that lets anyone execute Python code on the server. Roughly <b>15 GB</b> of source code and user records were published. Not Java, same mistake: a developer-only error tool exposed to the internet.',
      'do2',
    ) + icards([
      [icoShield, 'Keep stack traces off', `Leave ${c('server.error.include-stacktrace=never')} (default) and keep ${c('include-message')} off for unexpected errors.`],
      [icoFile, 'Return ProblemDetail', 'Expose only your own status code and safe message — never framework versions, class names, SQL, or file paths.'],
      [icoTerm, 'Log full trace server-side', 'Record the full stack trace in server logs tagged with a <b>request id</b> so support can match user reports (Ch 15).'],
      [icoLock, 'No debug tools in prod', 'Never deploy Spring DevTools or debug profiles to production environments (Ch 10, Ch 15).'],
    ], 2, { fs: 18 }),
  },

  {
    t: 'Compared with Node.js',
    body: term(`$ node -e "Promise.reject(new Error('lab đã kín lịch'))"; echo "node exit=$?"      # Node.js 22.22.2
[eval]:1
Promise.reject(new Error('lab đã kín lịch'))
               ^

Error: lab đã kín lịch
    at [eval]:1:16
    …
Node.js v22.22.2
node exit=1`, { sm: true, hl: [6, 10], title: 'terminal · Node.js v22.22.2' }) +
    bang(
      ['Topic', 'Node.js / Express', 'Java / Spring Boot'],
      [
        ['Checked exceptions', 'None — no compiler enforcement', 'Split checked/unchecked; Spring prefers unchecked'],
        ['Unhandled failure', `Since Node.js 15, unhandled promise rejection <b>kills the process</b> (${c('exit=1')})`, `Reaches ${c('@RestControllerAdvice')} on the request thread; <b>server stays up</b>`],
        ['Async error wiring', `Express 4 needs manual ${c('next(err)')}; Express 5 catches rejected promises`, 'Automatic across the entire call stack'],
      ],
      { crit: true, co: 18 },
    ),
  },

  {
    t: 'What the interviewer will ask',
    body: icards([
      [icoScale, '1 · Checked vs unchecked for business errors?', `<b>Unchecked</b>: callers that cannot handle them are not forced to declare ${c('throws')}, one central handler maps them to HTTP, and ${c('@Transactional')} rolls back by default.`],
      [icoDb, '2 · Does @Transactional roll back on every exception?', `<b>No</b>: only ${c('RuntimeException')} and ${c('Error')} by default. Checked exceptions commit unless you configure ${c('rollbackFor')}.`],
      [icoBox, '3 · Why try-with-resources over try/finally?', `Closes ${c('AutoCloseable')} resources automatically in <b>reverse order</b> and keeps any ${c('close()')} failure as <b>suppressed</b> instead of hiding the original.`],
      [icoBolt, '4 · Error vs Exception?', `<b>Errors</b> (${c('OutOfMemoryError')}, ${c('StackOverflowError')}) mean the JVM itself is in trouble — normal application code should not catch them to recover.`],
    ], 2, { fs: 19 }) + box('Interview tip', `Mention concrete Spring details — ${c('DataAccessException')}, ${c('@Transactional')}, and ${c('ProblemDetail')} — to show production experience, not textbook definitions.`, 'lam'),
  },

  {
    t: 'Practice (20 minutes): domain exceptions & CSV import',
    body: steps([
      `Write unchecked ${c('LabNotFoundException')} and ${c('LabClosedException')}, each carrying the data an HTTP handler needs (<b>lab id</b>; <b>opening hours</b>).`,
      `Write ${c('Lab findOpenLab(long id, LocalTime at)')} over a ${c('Map')} that throws the right business exception.`,
      `Read ${c('labs.csv')} using ${c('Files.newBufferedReader')} inside <b>try-with-resources</b>, and wrap ${c('IOException')} into unchecked ${c('LabImportException')} <b>with the cause</b>.`,
    ]) + cards([
      ['Run on a missing file', `Pass a non-existent ${c('labs.csv')} and inspect the full stack trace in your terminal.`],
      ['What to verify', `Look for two distinct blocks: your ${c('LabImportException')} on top and ${c('java.nio.file.NoSuchFileException')} underneath.`],
    ], 2) + box('Done when', `The missing-file trace has two parts — your exception on top and ${c('NoSuchFileException')} under <span style="white-space:nowrap">${c('Caused by:')}</span>.`, 'xanh'),
  },

  {
    t: 'Solution: LabImportException & real output',
    body: runJava(`static class LabImportException extends RuntimeException {
    LabImportException(Path file, Throwable cause) { super("cannot import " + file, cause); }
}
static List<String> importLabs(Path file) {
    try (var reader = Files.newBufferedReader(file)) {
        return reader.lines().skip(1).toList();
    } catch (IOException e) {
        throw new LabImportException(file, e);
    }
}`, `$ javac -d out Practice14.java && java -cp out Practice14
Exception in thread "main" Practice14$LabImportException: cannot import labs.csv
	at Practice14.importLabs(Practice14.java:13)
	at Practice14.main(Practice14.java:16)
Caused by: java.nio.file.NoSuchFileException: labs.csv
	at java.base/sun.nio.fs.UnixException.translateToIOException(UnixException.java:92)
	… (9 more JDK frames: Files.newByteChannel, Files.newBufferedReader …)
	at Practice14.importLabs(Practice14.java:10)
	... 1 more`, { sm: true, hl: [2, 5, 8], hlOut: [2, 5], title: 'Practice14 — domain wrap + root cause preserved' }) +
    `<p style="font-size:20px;margin:0">Top line tells the <b>operator</b> what the app was doing; ${c('Caused by')} tells the <b>developer</b> which file and system call failed.</p>`,
  },

  {
    t: 'Check yourself',
    to: true,
    giua: true,
    body: `<ol>
<li>A ${c('@Transactional')} method runs an ${c('INSERT')} and then throws ${c('IOException')}. Does Spring roll back or commit by default?</li>
<li>In ${c('try (var conn = ...; var stmt = ...)')}, if the body throws and ${c('stmt.close()')} also throws, which exception is caught and where does the other go?</li>
<li>When a Spring Boot startup trace has five ${c('Caused by:')} sections, which one do you read first?</li>
</ol>` +
    box(
      'Answers',
      `<div style="font-size:21px;line-height:1.45;display:flex;flex-direction:column;gap:4px">` +
      `<div><b>1) Commits</b> — default rollback covers only ${c('RuntimeException')} and ${c('Error')}; use unchecked or ${c('rollbackFor')}.</div>` +
      `<div><b>2) Body’s exception</b> is caught; ${c('stmt.close()')}’s failure is attached as <b>suppressed</b> (${c('getSuppressed()')}).</div>` +
      `<div><b>3) Last (bottom) Caused by:</b> — that is the root cause.</div>` +
      `</div>`,
      'xanh',
    ),
  },

  {
    t: 'Summary',
    giua: true,
    body: `<ul>
<li>${c('Error')} ≠ ${c('Exception')}; <b>checked</b> is enforced by the compiler, <b>unchecked</b> (${c('RuntimeException')}) is not</li>
<li>Spring uses <b>unchecked</b> exceptions (${c('DataAccessException')}, domain errors) — and ${c('@Transactional')} rolls back on them by default</li>
<li>Use <b>try-with-resources</b>: reverse-order close + ${c('close()')} failures preserved as <b>suppressed</b></li>
<li>Always keep the <b>cause</b>; read the bottom ${c('Caused by:')} first</li>
<li>Never return from ${c('finally')}, never leave an empty ${c('catch')}, never leak stack traces — return ${c('ProblemDetail')}</li>
<li>Next: <b>Lesson 1.5 — Collections</b></li>
</ul>` +
    box('Key terms', `Checked · Unchecked · Error · Stack trace · Cause / chaining · try-with-resources · Suppressed · ${c('DataAccessException')} · ${c('ProblemDetail')}`, 'lam'),
  },
]);
