/**
 * sb-03-5 — Spring Boot · Chapter 3 · Lesson 3.5 "Proxies and AOP: how @Transactional really works" (slide EN, kiểu FU).
 * Nguồn: ngu-canh/bai-web.html. Output chạy thật: HandProxy (Temurin 21.0.12.1); AopApp, FixApp, JdkApp, AspectApp, TxNames
 * (Spring Boot 4.1.2 + PostgreSQL 16).
 */
import { lamDeck, java, ts, term, runJava, bang, two, box, steps, cards, icards, iconSvg, hub, vsd, c } from './_sb-chung.mjs';

export const deck = {
  key: 'sb-03-5',
  code: 'SB 3.5',
  title: 'Proxies and AOP: how @Transactional really works',
  sub: 'JDK proxy · CGLIB · self-invocation · checked exceptions · AOP · CVE-2025-41248',
};

/* SVG 1: Thư ký của giám đốc = proxy; đi thẳng sang phòng bên = self-invocation. */
const secretarySvg = () => `<svg viewBox="0 0 1110 285" width="1110" height="285" font-family="Arial">
  <defs>
    <marker id="arB" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#b85a2b"/></marker>
    <marker id="arR" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#c0392b"/></marker>
  </defs>
  <rect x="10" y="14" width="235" height="142" rx="14" fill="#eef4fa" stroke="#336791" stroke-width="3"/>
  <text x="127" y="58" text-anchor="middle" font-size="34">📞</text>
  <text x="127" y="96" text-anchor="middle" font-size="21" font-weight="800" fill="#245077">Outside caller</text>
  <text x="127" y="124" text-anchor="middle" font-size="16" fill="#555">Controller / other bean</text>

  <rect x="340" y="14" width="340" height="142" rx="14" fill="#fff7ef" stroke="#e08a1e" stroke-width="3.5"/>
  <text x="510" y="48" text-anchor="middle" font-size="22" font-weight="800" fill="#b85a2b">Secretary = Proxy</text>
  <text x="510" y="80" text-anchor="middle" font-size="17" fill="#404040">• logs every outside call</text>
  <text x="510" y="106" text-anchor="middle" font-size="17" fill="#404040">• checks caller permission</text>
  <text x="510" y="132" text-anchor="middle" font-size="17" fill="#404040">• keeps calendar / tx consistent</text>

  <rect x="785" y="14" width="315" height="142" rx="14" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="3"/>
  <text x="942" y="48" text-anchor="middle" font-size="22" font-weight="800" fill="#1f6b40">Director = Real bean</text>
  <text x="942" y="84" text-anchor="middle" font-size="18" font-weight="700" fill="#333" font-family="Menlo,monospace">BookingService</text>
  <text x="942" y="114" text-anchor="middle" font-size="17" fill="#555">just runs business logic</text>
  <text x="942" y="140" text-anchor="middle" font-size="16" fill="#666">(never knows about proxy)</text>

  <line x1="247" y1="85" x2="334" y2="85" stroke="#b85a2b" stroke-width="3.5" marker-end="url(#arB)"/>
  <text x="290" y="73" text-anchor="middle" font-size="16" font-weight="700" fill="#b85a2b">calls</text>
  <line x1="682" y1="85" x2="779" y2="85" stroke="#b85a2b" stroke-width="3.5" marker-end="url(#arB)"/>
  <text x="730" y="73" text-anchor="middle" font-size="16" font-weight="700" fill="#b85a2b">forwards</text>

  <rect x="95" y="186" width="735" height="86" rx="12" fill="#fdf0ee" stroke="#c0392b" stroke-width="2.5" stroke-dasharray="7 5"/>
  <text x="462" y="220" text-anchor="middle" font-size="19" font-weight="800" fill="#c0392b">Director walks next door directly  →  this.book(...)</text>
  <text x="462" y="250" text-anchor="middle" font-size="17" fill="#555">Secretary (proxy) never hears about it — tx &amp; security skipped</text>

  <path d="M905,158 L905,229 L995,229 L995,163" fill="none" stroke="#c0392b" stroke-width="3.5" stroke-dasharray="7 5" marker-end="url(#arR)"/>
  <line x1="832" y1="229" x2="896" y2="229" stroke="#c0392b" stroke-width="2.5" stroke-dasharray="5 4"/>
  <text x="950" y="258" text-anchor="middle" font-size="17" font-weight="800" fill="#c0392b">self-call</text>
</svg>`;

/* SVG 2: JDK dynamic proxy vs CGLIB. */
const jdkVsCglibSvg = () => `<svg viewBox="0 0 1110 212" width="1110" height="212" font-family="Arial">
  <defs>
    <marker id="arBl" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#336791"/></marker>
    <marker id="arGr" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#2f7d4f"/></marker>
    <marker id="arOr" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#b85a2b"/></marker>
  </defs>
  <rect x="5" y="4" width="535" height="204" rx="12" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <text x="272" y="32" text-anchor="middle" font-size="20" font-weight="800" fill="#245077">JDK Dynamic Proxy (interface-based)</text>
  <rect x="137" y="44" width="270" height="42" rx="8" fill="#fff" stroke="#336791" stroke-width="2.5" stroke-dasharray="6 4"/>
  <text x="272" y="71" text-anchor="middle" font-size="17" font-weight="700" fill="#245077">«interface» LabService</text>
  <line x1="150" y1="126" x2="215" y2="90" stroke="#336791" stroke-width="2.5" stroke-dasharray="5 4" marker-end="url(#arBl)"/>
  <line x1="395" y1="126" x2="330" y2="90" stroke="#336791" stroke-width="2.5" stroke-dasharray="5 4" marker-end="url(#arBl)"/>
  <text x="272" y="112" text-anchor="middle" font-size="16" fill="#245077">implements</text>
  <rect x="22" y="128" width="224" height="66" rx="8" fill="#fff7ef" stroke="#e08a1e" stroke-width="2.5"/>
  <text x="134" y="155" text-anchor="middle" font-size="18" font-weight="800" fill="#b85a2b" font-family="Menlo,monospace">$Proxy53</text>
  <text x="134" y="180" text-anchor="middle" font-size="16" font-weight="700" fill="#c0392b">not a JdbcLabService</text>
  <rect x="298" y="128" width="224" height="66" rx="8" fill="#fff" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="410" y="155" text-anchor="middle" font-size="17" font-weight="800" fill="#1f6b40" font-family="Menlo,monospace">JdbcLabService</text>
  <text x="410" y="180" text-anchor="middle" font-size="16" fill="#555">real target bean</text>
  <line x1="248" y1="161" x2="293" y2="161" stroke="#b85a2b" stroke-width="3" marker-end="url(#arOr)"/>

  <rect x="570" y="4" width="535" height="204" rx="12" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="837" y="32" text-anchor="middle" font-size="20" font-weight="800" fill="#1f6b40">CGLIB Proxy (subclass — Boot default)</text>
  <rect x="702" y="44" width="270" height="44" rx="8" fill="#fff" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="837" y="72" text-anchor="middle" font-size="18" font-weight="800" fill="#1f6b40" font-family="Menlo,monospace">JdbcLabService</text>
  <line x1="837" y1="126" x2="837" y2="92" stroke="#2f7d4f" stroke-width="3" marker-end="url(#arGr)"/>
  <text x="852" y="115" font-size="16" font-weight="700" fill="#1f6b40">extends (subclass)</text>
  <rect x="600" y="128" width="475" height="66" rx="8" fill="#fff7ef" stroke="#e08a1e" stroke-width="2.5"/>
  <text x="837" y="155" text-anchor="middle" font-size="17" font-weight="800" fill="#b85a2b" font-family="Menlo,monospace">JdbcLabService$$SpringCGLIB$$0</text>
  <text x="837" y="181" text-anchor="middle" font-size="16" fill="#555">overrides methods · skips final / private / static</text>
</svg>`;

/* SVG 3: External call (qua proxy) vs self-invocation (this.book() bỏ qua proxy). */
const selfInvSvg = () => `<svg viewBox="0 0 1110 315" width="1110" height="315" font-family="Arial">
  <defs>
    <marker id="siG" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#2f7d4f"/></marker>
    <marker id="siR" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#c0392b"/></marker>
    <marker id="siO" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#b85a2b"/></marker>
  </defs>
  <rect x="5" y="6" width="1100" height="134" rx="12" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="24" y="34" font-size="18" font-weight="800" fill="#1f6b40">A) External call: proxy.book(...)  →  transaction active? true  →  rows: 0</text>
  <rect x="24" y="48" width="185" height="76" rx="10" fill="#fff" stroke="#336791" stroke-width="2.5"/>
  <text x="116" y="80" text-anchor="middle" font-size="19" font-weight="800" fill="#245077">Caller</text>
  <text x="116" y="106" text-anchor="middle" font-size="16" fill="#555">AopApp / Controller</text>
  <rect x="285" y="48" width="350" height="76" rx="10" fill="#fff7ef" stroke="#e08a1e" stroke-width="3"/>
  <text x="460" y="78" text-anchor="middle" font-size="16" font-weight="800" fill="#b85a2b" font-family="Menlo,monospace">BookingService$$SpringCGLIB$$0</text>
  <text x="460" y="106" text-anchor="middle" font-size="16" font-weight="700" fill="#1f6b40">BEGIN → invoke → ROLLBACK</text>
  <rect x="715" y="48" width="365" height="76" rx="10" fill="#fff" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="897" y="78" text-anchor="middle" font-size="19" font-weight="800" fill="#1f6b40">Real BookingService</text>
  <text x="897" y="106" text-anchor="middle" font-size="16" fill="#555">book() runs inside transaction ✓</text>
  <line x1="211" y1="86" x2="279" y2="86" stroke="#2f7d4f" stroke-width="3.5" marker-end="url(#siG)"/>
  <text x="245" y="74" text-anchor="middle" font-size="16" font-weight="700" fill="#1f6b40">book()</text>
  <line x1="637" y1="86" x2="709" y2="86" stroke="#2f7d4f" stroke-width="3.5" marker-end="url(#siG)"/>
  <text x="673" y="74" text-anchor="middle" font-size="16" font-weight="700" fill="#1f6b40">calls</text>

  <rect x="5" y="156" width="1100" height="152" rx="12" fill="#fdf0ee" stroke="#c0392b" stroke-width="2.5"/>
  <text x="24" y="184" font-size="18" font-weight="800" fill="#a52a1d">B) Self-invocation: bookTwice() calls this.book(...)  →  transaction active? false  →  rows: 2</text>
  <rect x="24" y="198" width="170" height="84" rx="10" fill="#fff" stroke="#336791" stroke-width="2.5"/>
  <text x="109" y="232" text-anchor="middle" font-size="19" font-weight="800" fill="#245077">Caller</text>
  <text x="109" y="260" text-anchor="middle" font-size="16" fill="#555">bookTwice()</text>
  <rect x="275" y="198" width="235" height="84" rx="10" fill="#fff7ef" stroke="#e08a1e" stroke-width="2.5" stroke-dasharray="6 4"/>
  <text x="392" y="232" text-anchor="middle" font-size="18" font-weight="800" fill="#b85a2b">CGLIB Proxy</text>
  <text x="392" y="260" text-anchor="middle" font-size="16" fill="#555">no @Tx → forwards</text>
  <rect x="595" y="198" width="485" height="84" rx="10" fill="#fff" stroke="#c0392b" stroke-width="2.5"/>
  <rect x="612" y="210" width="188" height="60" rx="8" fill="#eef4fa" stroke="#336791" stroke-width="2"/>
  <text x="706" y="236" text-anchor="middle" font-size="17" font-weight="800" fill="#245077" font-family="Menlo,monospace">bookTwice()</text>
  <text x="706" y="260" text-anchor="middle" font-size="16" fill="#555">on real target</text>
  <rect x="874" y="210" width="190" height="60" rx="8" fill="#fdf0ee" stroke="#c0392b" stroke-width="2.5"/>
  <text x="969" y="236" text-anchor="middle" font-size="17" font-weight="800" fill="#c0392b" font-family="Menlo,monospace">@Tx book()</text>
  <text x="969" y="260" text-anchor="middle" font-size="16" font-weight="700" fill="#a52a1d">NO transaction!</text>
  <line x1="802" y1="240" x2="868" y2="240" stroke="#c0392b" stroke-width="3.5" marker-end="url(#siR)"/>
  <text x="835" y="229" text-anchor="middle" font-size="16" font-weight="800" fill="#c0392b" font-family="Menlo,monospace">this.</text>
  <line x1="196" y1="240" x2="269" y2="240" stroke="#b85a2b" stroke-width="3" marker-end="url(#siO)"/>
  <line x1="512" y1="240" x2="589" y2="240" stroke="#b85a2b" stroke-width="3" marker-end="url(#siO)"/>
  <text x="838" y="300" text-anchor="middle" font-size="16" font-weight="700" fill="#c0392b">proxy never touched — first insert auto-committed</text>
</svg>`;

/* SVG 4: Trong bộ nhớ của proxy CGLIB — vì sao hàm final gây NullPointerException trên this.db. */
const cglibFinalSvg = () => `<svg viewBox="0 0 1110 292" width="1110" height="292" font-family="Arial">
  <defs>
    <marker id="cfG" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#2f7d4f"/></marker>
  </defs>
  <rect x="10" y="10" width="490" height="272" rx="12" fill="#fff7ef" stroke="#e08a1e" stroke-width="3"/>
  <rect x="10" y="10" width="490" height="44" rx="10" fill="#e08a1e"/>
  <text x="255" y="39" text-anchor="middle" font-size="18" font-weight="800" fill="#fff" font-family="Menlo,monospace">Proxy: BookingService$$SpringCGLIB$$0</text>
  <rect x="28" y="68" width="454" height="42" rx="8" fill="#fdf0ee" stroke="#c0392b" stroke-width="2"/>
  <text x="44" y="95" font-size="17" font-weight="800" fill="#c0392b" font-family="Menlo,monospace">this.db = null</text>
  <text x="215" y="95" font-size="16" fill="#555">← constructor NOT called</text>
  <rect x="28" y="124" width="454" height="62" rx="8" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2"/>
  <text x="44" y="150" font-size="17" font-weight="800" fill="#1f6b40">book(...)  [overridden by CGLIB]</text>
  <text x="44" y="175" font-size="16" fill="#555">TransactionInterceptor → delegates to target</text>
  <rect x="28" y="200" width="454" height="68" rx="8" fill="#fdf0ee" stroke="#c0392b" stroke-width="2.5"/>
  <text x="44" y="228" font-size="17" font-weight="800" fill="#c0392b">final countFinal()  [CANNOT override]</text>
  <text x="44" y="254" font-size="16" font-weight="700" fill="#a52a1d">runs on proxy → this.db.sql(...) → NPE!</text>

  <rect x="625" y="10" width="475" height="272" rx="12" fill="#eef4fa" stroke="#336791" stroke-width="3"/>
  <rect x="625" y="10" width="475" height="44" rx="10" fill="#336791"/>
  <text x="862" y="39" text-anchor="middle" font-size="19" font-weight="800" fill="#fff">Target: real BookingService</text>
  <rect x="643" y="68" width="439" height="42" rx="8" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2"/>
  <text x="659" y="95" font-size="17" font-weight="800" fill="#1f6b40" font-family="Menlo,monospace">this.db = JdbcClient</text>
  <text x="890" y="95" font-size="16" fill="#555">← injected OK</text>
  <rect x="643" y="124" width="439" height="62" rx="8" fill="#fff" stroke="#336791" stroke-width="2"/>
  <text x="659" y="150" font-size="17" font-weight="800" fill="#245077">book(...)</text>
  <text x="659" y="175" font-size="16" fill="#555">uses target’s real JdbcClient ✓</text>
  <rect x="643" y="200" width="439" height="68" rx="8" fill="#fff" stroke="#999" stroke-width="2" stroke-dasharray="6 4"/>
  <text x="659" y="228" font-size="17" font-weight="700" fill="#777">final countFinal()</text>
  <text x="659" y="254" font-size="16" fill="#777">never reached through the proxy</text>

  <line x1="484" y1="155" x2="637" y2="155" stroke="#2f7d4f" stroke-width="3.5" marker-end="url(#cfG)"/>
  <text x="562" y="143" text-anchor="middle" font-size="16" font-weight="800" fill="#1f6b40">target</text>
  <text x="562" y="236" text-anchor="middle" font-size="28" font-weight="800" fill="#c0392b">✗</text>
  <text x="562" y="260" text-anchor="middle" font-size="16" font-weight="700" fill="#c0392b">skipped</text>
</svg>`;

/* SVG 5: Giải phẫu 4 thuật ngữ AOP trên chính đoạn mã @Aspect. */
const aopVocabSvg = () => `<svg viewBox="0 0 1110 188" width="1110" height="188" font-family="Arial">
  <rect x="35" y="64" width="1040" height="58" rx="10" fill="#1e1e1e"/>
  <text x="62" y="100" font-size="19" font-weight="700" fill="#f2cc60" font-family="Menlo,monospace">@Aspect</text>
  <text x="172" y="100" font-size="19" font-weight="700" fill="#7ee787" font-family="Menlo,monospace">@Around</text>
  <text x="253" y="100" font-size="19" font-weight="700" fill="#9cdcfe" font-family="Menlo,monospace">("@annotation(…Timed)")</text>
  <text x="552" y="100" font-size="19" font-weight="700" fill="#dcdcaa" font-family="Menlo,monospace">Object time(ProceedingJoinPoint jp)</text>

  <line x1="106" y1="62" x2="106" y2="44" stroke="#e08a1e" stroke-width="3"/>
  <rect x="20" y="6" width="185" height="38" rx="8" fill="#fff7ef" stroke="#e08a1e" stroke-width="2.5"/>
  <text x="112" y="31" text-anchor="middle" font-size="17" font-weight="800" fill="#b85a2b">1. Aspect (class)</text>

  <line x1="385" y1="62" x2="385" y2="44" stroke="#336791" stroke-width="3"/>
  <rect x="260" y="6" width="250" height="38" rx="8" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <text x="385" y="31" text-anchor="middle" font-size="17" font-weight="800" fill="#245077">3. Pointcut (where)</text>

  <line x1="215" y1="124" x2="215" y2="144" stroke="#2f7d4f" stroke-width="3"/>
  <rect x="85" y="144" width="275" height="38" rx="8" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="222" y="169" text-anchor="middle" font-size="17" font-weight="800" fill="#1f6b40">2. Advice (what &amp; when)</text>

  <line x1="815" y1="124" x2="815" y2="144" stroke="#b85a2b" stroke-width="3"/>
  <rect x="630" y="144" width="370" height="38" rx="8" fill="#fff7ef" stroke="#b85a2b" stroke-width="2.5"/>
  <text x="815" y="169" text-anchor="middle" font-size="17" font-weight="800" fill="#b85a2b">4. Join point (one actual call)</text>
</svg>`;

/* SVG 6: CVE-2025-41248 — @PreAuthorize trên BaseService<T> bị bỏ sót. */
const cveSvg = () => `<svg viewBox="0 0 1110 186" width="1110" height="186" font-family="Arial">
  <defs>
    <marker id="cvB" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#336791"/></marker>
    <marker id="cvR" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#c0392b"/></marker>
  </defs>
  <rect x="8" y="18" width="295" height="148" rx="12" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <text x="155" y="48" text-anchor="middle" font-size="18" font-weight="800" fill="#245077" font-family="Menlo,monospace">BaseService&lt;T&gt;</text>
  <text x="155" y="80" text-anchor="middle" font-size="16" font-weight="700" fill="#1f6b40" font-family="Menlo,monospace">@PreAuthorize(…)</text>
  <text x="155" y="110" text-anchor="middle" font-size="17" font-weight="700" fill="#333" font-family="Menlo,monospace">delete(T entity)</text>
  <text x="155" y="144" text-anchor="middle" font-size="16" fill="#555">generic superclass / interface</text>

  <line x1="305" y1="92" x2="362" y2="92" stroke="#336791" stroke-width="3" marker-end="url(#cvB)"/>
  <text x="333" y="80" text-anchor="middle" font-size="16" font-weight="700" fill="#245077">proxy</text>

  <rect x="368" y="18" width="318" height="148" rx="12" fill="#fdf0ee" stroke="#c0392b" stroke-width="3"/>
  <text x="527" y="48" text-anchor="middle" font-size="19" font-weight="800" fill="#c0392b">Annotation detector bug</text>
  <text x="527" y="82" text-anchor="middle" font-size="16" fill="#404040">fails to find @PreAuthorize</text>
  <text x="527" y="108" text-anchor="middle" font-size="16" fill="#404040">on parameterized type</text>
  <text x="527" y="144" text-anchor="middle" font-size="17" font-weight="800" fill="#a52a1d">→ runs for ANY caller!</text>

  <line x1="688" y1="92" x2="742" y2="92" stroke="#c0392b" stroke-width="3.5" marker-end="url(#cvR)"/>
  <text x="715" y="80" text-anchor="middle" font-size="16" font-weight="800" fill="#c0392b">silent</text>

  <rect x="748" y="10" width="354" height="164" rx="12" fill="#fff7ef" stroke="#b85a2b" stroke-width="2.5"/>
  <text x="925" y="42" text-anchor="middle" font-size="20" font-weight="800" fill="#c0392b">CVE-2025-41248 · HIGH</text>
  <text x="925" y="72" text-anchor="middle" font-size="16" fill="#404040">Spring Security · 15 Sep 2025</text>
  <text x="925" y="102" text-anchor="middle" font-size="16" fill="#404040">Affected: 6.4.0–6.4.10 &amp; 6.5.0–6.5.4</text>
  <text x="925" y="132" text-anchor="middle" font-size="16" font-weight="700" fill="#1f6b40">Fixed: 6.4.11 &amp; 6.5.5</text>
  <text x="925" y="158" text-anchor="middle" font-size="16" fill="#555">(+ Spring Framework CVE-2025-41249)</text>
</svg>`;

export const slides = lamDeck({ chuong: 'Chapter 3 — Spring core', bai: '3.5' }, [
  /* 1 · Cover */
  {
    cover: true,
    t: 'Proxies and AOP:<br>how @Transactional<br>really works',
    sub: 'JDK dynamic proxy · CGLIB · self-invocation · checked exceptions · custom aspects',
  },

  /* 2 · Learning goals */
  {
    t: 'What you will get from this lesson',
    giua: true,
    body: `
${icards([
  [iconSvg('<rect x="3" y="4" width="7" height="16" rx="1.5"/><rect x="14" y="4" width="7" height="16" rx="1.5"/><path d="M10 12h4"/>', '#336791'), 'Build a proxy by hand', 'Write a JDK dynamic proxy that prints BEGIN / COMMIT / ROLLBACK, then inspect Spring’s <code class="i">TransactionInterceptor</code>.'],
  [iconSvg('<path d="M12 3v18"/><path d="M5 8h14"/><path d="M7 16h10"/>', '#e08a1e'), 'JDK proxy vs CGLIB', 'Why Spring Boot defaults to CGLIB — and what breaks when you turn <code class="i">proxy-target-class</code> off.'],
  [iconSvg('<circle cx="12" cy="12" r="9"/><path d="M12 8v5"/><circle cx="12" cy="16.5" r=".7" fill="#c0392b"/>', '#c0392b'), 'Four real proxy bugs', 'Self-invocation, checked exceptions, <code class="i">final</code> NPE, and bypassed security — live on PostgreSQL 16.'],
  [iconSvg('<path d="M12 2l7 4v6c0 5-3.5 8.5-7 10-3.5-1.5-7-5-7-10V6l7-4z"/><path d="M9 12l2 2 4-4"/>', '#2f7d4f'), 'Custom aspects & security', 'Write <code class="i">@Timed</code> and <code class="i">@AdminOnly</code>, dissect <b style="white-space:nowrap">CVE-2025-41248</b>, and fix every proxy trap.'],
], 2, { fs: 20 })}
${box('Real output, zero guesswork', 'Every trace in this lesson ran on <b>Temurin 21.0.12.1</b> and <b>Spring Boot 4.1.2</b> with <b>PostgreSQL 16</b>. Once you see the proxy, four famous bugs explain themselves.', 'lam')}`,
  },

  /* 3 · Everyday example first */
  {
    t: 'Everyday example: the director’s secretary',
    body: `
${secretarySvg()}
<p style="font-size:22px;margin:0">Every outside call goes through the <b>secretary</b> (the proxy) — she logs it, checks permission, and keeps the calendar consistent. When the director walks next door directly, the secretary never hears about it.</p>
${two(
  box('Through the proxy', 'External callers hold the <b>proxy</b>. Before/after logic runs automatically on every annotated call.', 'xanh'),
  box('Self-invocation', 'An internal <code class="i">this.method()</code> call stays inside the real object — the proxy is <b>silently skipped</b>.', 'do2')
)}`,
  },

  /* 4 · What proxies power (Hub SVG) */
  {
    t: 'How Spring proxies power annotations',
    body: `
${hub(['Spring', 'Proxy'], [
  { t: '@Transactional', s: 'BEGIN / COMMIT / ROLLBACK', mau: '#2f7d4f' },
  { t: '@Async', s: 'runs on another thread', mau: '#336791' },
  { t: '@Cacheable', s: 'returns cached result', mau: '#e08a1e' },
  { t: '@PreAuthorize', s: 'checks caller role', mau: '#c0392b' },
  { t: '@Secured', s: 'method-level security', mau: '#b85a2b' },
  { t: '@Timed (custom)', s: 'measures execution time', mau: '#336791' },
], { w: 1110, h: 382, bw: 295, bh: 74, fs: 20 })}
${box('The core idea of AOP (Aspect-Oriented Programming)', 'Cross-cutting concerns — transactions, security, caching, timing — are written <b>once</b> in an aspect/interceptor and applied to many methods by placing a <b>proxy</b> in front of the bean.', 'lam')}`,
  },

  /* 5 · HandProxy 1/2 */
  {
    t: 'A transaction proxy by hand (1/2)',
    body: `
${java(`InvocationHandler tx = (proxy, method, a) -> {       // target = new RealBookingService()
    if (!method.getName().equals("book")) return method.invoke(target, a); // not transactional
    System.out.println("  BEGIN");
    try {
        Object result = method.invoke(target, a);
        System.out.println("  COMMIT");
        return result;
    } catch (InvocationTargetException e) {
        System.out.println("  ROLLBACK (" + e.getCause().getMessage() + ")");
        throw e.getCause();
    }
};
BookingService svc = (BookingService) Proxy.newProxyInstance(
        BookingService.class.getClassLoader(), new Class<?>[] {BookingService.class}, tx);`, { sm: true, hl: [2, 3, 6, 9, 13] })}
${two(
  box('What the JDK does at runtime', '<code class="i">Proxy.newProxyInstance</code> generates a class on the fly implementing <code class="i">BookingService</code> and routes every call to <code class="i">tx</code>.', 'lam'),
  box('Why RealBookingService stays clean', 'The real object just inserts rows and throws on blank input — zero <code class="i">BEGIN</code>/<code class="i">COMMIT</code> boilerplate inside.', 'xanh')
)}`,
  },

  /* 6 · HandProxy 2/2: real run */
  {
    t: 'A transaction proxy by hand (2/2): real run',
    body: `
${runJava(`// svc.getClass().getName() -> "$Proxy0"; (svc instanceof RealBookingService) -> false
svc.book("an");
try { svc.book(" "); }
catch (IllegalArgumentException e) { System.out.println("caller sees: " + e.getMessage()); }
System.out.println("ping -> " + svc.ping());`, `$ java HandProxy.java
class of svc: $Proxy0, is a RealBookingService? false
  BEGIN
    INSERT booking for an
  COMMIT
  BEGIN
    INSERT booking for  
  ROLLBACK (student is blank)
caller sees: student is blank
ping -> pong`, { sm: true, title: 'terminal · Temurin 21.0.12.1', hlOut: [2, 8, 10] })}
<ul style="font-size:21px">
<li>Caller holds ${c('$Proxy0')} — implements ${c('BookingService')}, but is <b>not</b> a ${c('RealBookingService')}</li>
<li>${c('book()')} is wrapped with <b>BEGIN / COMMIT / ROLLBACK</b>; ${c('ping()')} is forwarded untouched — just like a non-${c('@Transactional')} method</li>
</ul>`,
  },

  /* 7 · JDK proxy vs CGLIB */
  {
    t: 'JDK dynamic proxy vs CGLIB',
    body: `
${jdkVsCglibSvg()}
${bang(['Criterion', 'JDK dynamic proxy', 'CGLIB proxy (Boot default)'], [
  ['How it wraps', 'Implements the bean’s <b>interfaces</b>', 'Generates a <b>subclass</b> and overrides methods'],
  ['Interface needed?', '<b>Yes</b> — requires at least one interface', '<b>No</b> — works on plain classes'],
  ['Inject by class?', '<span class="do">Fails</span> — proxy is not the concrete class', '<span class="xanh">Works</span> — subclass <i>is-a</i> concrete class'],
  ['Limitation', 'Cannot cast proxy to concrete class', 'Cannot override <code class="i">final</code>, <code class="i">private</code>, or <code class="i">static</code>'],
], { crit: true, co: 19 })}`,
  },

  /* 8 · Spring Boot default + TxNames */
  {
    t: 'Spring Boot defaults to CGLIB',
    body: `
${term(`$ java … JdkApp
by interface: com.cuongthai.c3.jdk.JdbcLabService$$SpringCGLIB$$0
by class:     com.cuongthai.c3.jdk.JdbcLabService$$SpringCGLIB$$0
$ java … JdkApp --spring.aop.proxy-target-class=false
by interface: com.cuongthai.c3.jdk.$Proxy53
by class:     NoSuchBeanDefinitionException: No qualifying bean of type
              'com.cuongthai.c3.jdk.JdbcLabService' available`, { sm: true, title: 'JdkApp · spring.aop.proxy-target-class', hl: [2, 3, 5, 6] })}
${term(`transactionExecutionListeners
spring.transaction-org.springframework.boot.transaction.autoconfigure.TransactionProperties
transactionManager
transactionInterceptor
transactionAttributeSource
transactionTemplate`, { sm: true, title: 'TxNames · beans containing "transaction"', hl: [4] })}
${two(
  box('Why CGLIB by default?', '<code class="i">spring.aop.proxy-target-class=true</code> ensures injecting by concrete class always works.', 'xanh'),
  box('What sits in front of your bean', '<code class="i">TransactionInterceptor</code> is the real advice that our hand-written <code class="i">InvocationHandler</code> imitated.', 'lam')
)}`,
  },

  /* 9 · BookingService: 4 cases */
  {
    t: '@Transactional on PostgreSQL: four cases',
    body: `
${java(`@Service public class BookingService {
    private final JdbcClient db; // constructor-injected
    @Transactional public void book(String student, String lab, boolean fail) {
        db.sql("INSERT INTO booking(student, lab) VALUES (?, ?)").params(student, lab).update();
        if (fail) throw new IllegalStateException("lab is full"); // logs isActualTransactionActive()
    }
    public void bookTwice(String s, String lab) { book(s, lab, false); book(s, lab, true); }
    @Transactional public void importCsv(String student) throws IOException {
        db.sql("INSERT INTO booking(student, lab) VALUES (?, 'Lab CSV')").param(student).update();
        throw new IOException("bad line 7");
    }
    public final long countFinal() {
        return db.sql("SELECT count(*) FROM booking").query(Long.class).single(); }
}`, { sm: true, hl: [3, 7, 8, 12] })}
${cards([
  ['A · book()', 'External call throws unchecked <code class="i">IllegalStateException</code>.'],
  ['B · bookTwice()', 'No <code class="i">@Transactional</code>; calls <code class="i">this.book()</code> twice.'],
  ['C · importCsv()', '<code class="i">@Transactional</code> throws checked <code class="i">IOException</code>.'],
  ['D · countFinal()', '<code class="i">final</code> method on a CGLIB-proxied bean.'],
], 4)}`,
  },

  /* 10 · Case A vs Case B real output */
  {
    t: 'Case A (works) vs Case B (self-invocation)',
    body: `
${term(`$ java … AopApp --logging.level.org.springframework.jdbc.support.JdbcTransactionManager=debug
bean class: BookingService$$SpringCGLIB$$0 | AOP proxy? true | CGLIB? true | target: BookingService
A) external call to @Transactional book() that throws
  [tx] Creating new transaction […BookingService.book]: PROPAGATION_REQUIRED,ISOLATION_DEFAULT
  [tx] Switching JDBC Connection [HikariProxyConnection … PgConnection] to manual commit
   inserted an; transaction active? true
  [tx] Initiating transaction rollback
   -> IllegalStateException: lab is full
   rows in booking: 0
B) bookTwice() calls this.book() twice (self-invocation)
   inserted binh; transaction active? false
   inserted binh; transaction active? false
   -> IllegalStateException: lab is full
   rows in booking: 2`, { sm: true, title: 'AopApp · Spring Boot 4.1.2 + PostgreSQL 16', hl: [6, 9, 11, 12, 14] })}
${two(
  box('A · external call works', 'Proxy opened a JDBC transaction (manual commit), ran <code class="i">book()</code>, and rolled back on <code class="i">IllegalStateException</code> → <b>0 rows</b>.', 'xanh'),
  box('B · self-invocation silently fails', 'Zero <code class="i">[tx]</code> logs! <code class="i">transaction active? false</code> both times — the inserts auto-committed → <b>2 rows of half-done work</b>.', 'do2')
)}`,
  },

  /* 11 · SVG explaining self-invocation */
  {
    t: 'Why self-invocation bypasses the proxy',
    body: `
${selfInvSvg()}
${box('At work — the classic production symptom', '<i>“An exception was thrown, yet half the data is still saved in the database.”</i> The very first question a senior asks: <b>“Which method has @Transactional, and was it called from outside the bean?”</b>', '')}`,
  },

  /* 12 · Case C & Case D real output */
  {
    t: 'Case C (checked) & Case D (final NPE)',
    body: `
${term(`C) @Transactional method throws a CHECKED exception
  [tx] Creating new transaction […BookingService.importCsv]: PROPAGATION_REQUIRED,ISOLATION_DEFAULT
  [tx] Acquired Connection [HikariProxyConnection … PgConnection] for JDBC transaction
  [tx] Switching JDBC Connection [HikariProxyConnection … PgConnection] to manual commit
  [tx] Initiating transaction commit
  [tx] Committing JDBC transaction on Connection [HikariProxyConnection … PgConnection]
   -> IOException: bad line 7
   rows in booking: 3
D) final method on the proxy
   -> NullPointerException: Cannot invoke "org.springframework.jdbc.core.simple.JdbcClient.sql(String)"
      because "this.db" is null`, { sm: true, title: 'AopApp · Cases C and D (PostgreSQL 16)', hl: [5, 8, 10, 11] })}
${two(
  box('C · Checked exceptions COMMIT by default', 'Spring rolls back only on <code class="i">RuntimeException</code> and <code class="i">Error</code> (lesson 1.4). <code class="i">IOException</code> is checked ⇒ <b>commit</b>! Fix: <code class="i">@Transactional(rollbackFor = Exception.class)</code>.', 'do2'),
  box('D · final method hits null fields', 'CGLIB cannot override <code class="i">final</code>, so <code class="i">countFinal()</code> runs on the <b>proxy itself</b> — created without running your constructor, so <code class="i">this.db</code> is <b>null</b>.', 'do2')
)}`,
  },

  /* 13 · Inside CGLIB proxy SVG */
  {
    t: 'Why CGLIB final methods throw NPE',
    body: `
${cglibFinalSvg()}
${two(
  box('Coming from Kotlin?', 'Kotlin classes and methods are <code class="i">final</code> by default — that is why the <code class="i">kotlin-spring</code> compiler plugin automatically opens them for CGLIB proxies.', 'lam'),
  box('Three more proxy boundaries', '<code class="i">private</code> / <code class="i">static</code> methods are never intercepted · objects created with <code class="i">new</code> have no proxy · calls inside <code class="i">@PostConstruct</code> run before step 8 (no proxy yet).', '')
)}`,
  },

  /* 14 · Fixing self-invocation */
  {
    t: 'Four ways to fix self-invocation',
    body: `
${vsd(
  `<p style="font-size:19px;margin:0"><b>Same bean calls <code class="i">this.book()</code></b></p><p style="font-size:18px;margin:6px 0 0"><code class="i">bookTwice()</code> has no <code class="i">@Transactional</code> and calls <code class="i">book()</code> directly on <code class="i">this</code> → proxy bypassed, partial rows committed.</p>`,
  `<p style="font-size:19px;margin:0"><b>Cross a proxy boundary (or wrap outer)</b></p><p style="font-size:18px;margin:6px 0 0">Put <code class="i">@Transactional</code> on the outer method, or call <code class="i">bookings.book()</code> from a separate <code class="i">BatchService</code> bean.</p>`
)}
${steps([
  '<b>Annotate the outer method</b> — usually what you meant: the whole batch is one atomic unit.',
  '<b>Move the inner method to another bean</b> — so the call crosses the proxy (shown in the exercise).',
  '<b>Programmatic:</b> <code class="i">TransactionTemplate.executeWithoutResult(status -&gt; …)</code> when only a few lines need a transaction.',
  '<b>Last resort:</b> <code class="i">@Lazy</code> self-injection or AspectJ compile-time weaving — works, but rarely worth the confusion.',
])}
${box('Rule of thumb in production', 'Start with <b>#1</b> (outer <code class="i">@Transactional</code>) or <b>#2</b> (extract another bean) — both keep the proxy boundary obvious. Reach for <code class="i">TransactionTemplate</code> (#3) only when a few lines need a transaction inside a longer method.', 'lam')}`,
  },

  /* 15 · AOP vocabulary */
  {
    t: 'AOP vocabulary in five lines',
    body: `
${aopVocabSvg()}
${bang(['Term', 'Meaning', 'Example in this lesson'], [
  ['Aspect', 'A class packaging cross-cutting logic', '<code class="i">TimingAspect</code>, <code class="i">AdminOnlyAspect</code>'],
  ['Advice', 'One method inside an aspect — says <b>what</b> &amp; <b>when</b>', '<code class="i">@Before</code>, <code class="i">@AfterReturning</code>, <code class="i">@AfterThrowing</code>, <code class="i">@After</code>, <code class="i">@Around</code>'],
  ['Pointcut', 'Expression selecting <b>where</b> advice applies', '<code class="i">@annotation(…Timed)</code> or <code class="i">@annotation(…AdminOnly)</code>'],
  ['Join point', 'One concrete method execution at runtime', 'One call to <code class="i">LabAdminService.report()</code>'],
  ['Weaving', 'Applying aspects to beans', 'Spring weaves via <b>runtime proxies</b> (not bytecode rewrite)'],
], { crit: true, co: 18 })}`,
  },

  /* 16 · Writing custom aspects */
  {
    t: 'Custom aspects: @Timed and @AdminOnly',
    body: `
${java(`@Aspect @Component class TimingAspect {
    @Around("@annotation(com.cuongthai.c3.aspect.Timed)")
    Object time(ProceedingJoinPoint jp) throws Throwable {
        long t0 = System.nanoTime();
        try { return jp.proceed(); }
        finally { System.out.printf("   [timed] %s took %d ms%n",
            jp.getSignature().toShortString(), (System.nanoTime() - t0) / 1_000_000); }
    }
}`, { sm: true, hl: [2, 5] })}
${java(`@Aspect @Component class AdminOnlyAspect {
    @Before("@annotation(com.cuongthai.c3.aspect.AdminOnly)") void check() {
        if (!CurrentUser.get().contains("ADMIN"))
            throw new SecurityException(CurrentUser.get() + " is not ADMIN");
    }
}`, { sm: true, hl: [2, 3] })}
${box('Setup behind the scenes', '<code class="i">@Timed</code> and <code class="i">@AdminOnly</code> are <code class="i">@Retention(RUNTIME)</code> method annotations. <code class="i">CurrentUser</code> holds the caller in a <code class="i">ThreadLocal&lt;String&gt;</code> — standing in for Spring Security’s <code class="i">SecurityContext</code> (Chapter 9).', 'lam')}`,
  },

  /* 17 · AspectApp security bypass */
  {
    t: 'When self-invocation bypasses security',
    body: `
${runJava(`@Service class LabAdminService {
    @Timed     public String report() { /* sleeps 120 ms */ return "report: 3 labs, 41 bookings"; }
    @AdminOnly public void deleteLab(long id) {
      System.out.println("   !!! DELETE FROM lab WHERE id = " + id + "  (ran as " + CurrentUser.get() + ")");
    }
    public void cleanup() { deleteLab(7); } // self-invocation: @AdminOnly never sees this!
}`, `$ java … AspectApp
1) student calls report():
   [timed] LabAdminService.report() took 121 ms
   report: 3 labs, 41 bookings
2) student calls deleteLab(7) directly:
   blocked: an (STUDENT) is not ADMIN
3) student calls cleanup(), which calls this.deleteLab(7) inside:
   !!! DELETE FROM lab WHERE id = 7  (ran as an (STUDENT))`, { sm: true, title: 'AspectApp · CurrentUser = "an (STUDENT)"', hl: [3, 6], hlOut: [6, 8] })}
${box('A student deleted a lab — with zero errors', 'Spring Security’s <code class="i">@PreAuthorize</code> and <code class="i">@Secured</code> use the exact same proxies. Case 2 blocked the student; case 3 bypassed the check via <code class="i">this.deleteLab(7)</code>.', 'do2')}`,
  },

  /* 18 · Real incident: CVE-2025-41248 */
  {
    t: 'Real incident: CVE-2025-41248 (Sep 2025)',
    body: `
${cveSvg()}
${icards([
  [iconSvg('<path d="M12 2l7 4v6c0 5-3.5 8.5-7 10-3.5-1.5-7-5-7-10V6l7-4z"/><path d="M8 10h8"/><path d="M8 14h5"/>', '#336791'), 'Defense in depth', 'Never rely on one layer — protect URLs in the security filter chain <b>and</b> protect methods.'],
  [iconSvg('<circle cx="12" cy="12" r="9"/><path d="M9 9l6 6"/><path d="M15 9l-6 6"/>', '#c0392b'), 'Test wrong roles', 'Write tests calling every protected method as the wrong role and assert <b>403</b> (Chapter 11).'],
  [iconSvg('<path d="M4 12h16"/><path d="M14 6l6 6-6 6"/>', '#e08a1e'), 'No internal bypass', 'Never let a public method reach a security-annotated method by self-invocation.'],
  [iconSvg('<path d="M12 3v12"/><path d="M7 10l5 5 5-5"/><path d="M5 20h14"/>', '#2f7d4f'), 'Keep patches current', 'The fix was a patch release (<code class="i">6.4.11</code> / <code class="i">6.5.5</code>) — keep Spring Boot patches updated.'],
], 2, { fs: 19 })}`,
  },

  /* 19 · Compared with Node.js */
  {
    t: 'Compared with Node.js — the proxy trade-off',
    body: `
${two(
  ts(`// Node.js / Express — explicit at call site
app.use(timing);
router.delete('/labs/:id', requireAdmin, handler);
await withTransaction(async (tx) => {
  await book(tx, student, lab);
});`, { sm: true }),
  java(`// Spring Boot — invisible & declarative
@Timed
@PreAuthorize("hasRole('ADMIN')")
@Transactional
public void deleteLab(long id) { … }`, { sm: true })
)}
${bang(['Dimension', 'Node.js / Express', 'Spring Boot (AOP proxies)'], [
  ['Where AOP lives', 'Middleware wraps <b>HTTP routes</b>', 'Proxies wrap <b>any bean method</b>'],
  ['Inside services', 'Manual wrappers (<code class="i">withTransaction</code>)', 'Declarative annotations (<code class="i">@Transactional</code>)'],
  ['Self-invocation trap', '<span class="xanh">Avoided</span> — wrapping is visible at call site', '<span class="do">Watch out</span> — must cross the proxy'],
], { crit: true, co: 19 })}
${box('Interview trade-off', 'Spring’s proxies are <b>invisible and declarative</b> — much less boilerplate, as long as you respect the proxy rules.', 'lam')}`,
  },

  /* 20 · Exercise & solution */
  {
    t: 'Practice: fix both bugs in PostgreSQL',
    body: `
<p style="font-size:19px;margin:0"><b>Task:</b> (1) Move batch booking into ${c('BatchService')} · (2) Make ${c('importCsv')} roll back on ${c('IOException')} · <b>Done when:</b> both leave ${c('rows in booking: 0')}.</p>
${runJava(`@Transactional(rollbackFor = Exception.class) // BookingService: checked rolls back too
public void importCsv(String student) throws IOException {
    db.sql("INSERT INTO booking(student, lab) VALUES (?, 'Lab CSV')").param(student).update();
    throw new IOException("bad line 7");
}
@Service class BatchService { // injects BookingService bookings (another bean)
    @Transactional public void bookAll(List<String> students, String lab) {
        for (String s : students) bookings.book(s, lab); // REQUIRED: joins outer tx
    }
}`, `$ java … FixApp
B') bookAll failed: student is blank
   rows in booking: 0
C') importCsv failed: bad line 7
   rows in booking: 0`, { sm: true, title: 'FixApp · Spring Boot 4.1.2 + PostgreSQL 16', hl: [1, 6, 7, 8], hlOut: [3, 5] })}
<p style="font-size:19px;margin:0">${c('BatchService.bookAll')} opens one transaction; each ${c('bookings.book()')} crosses the proxy and joins via default ${c('REQUIRED')} propagation (Ch 7). One failure marks rollback-only → <b>0 rows</b>.</p>`,
  },

  /* 21 · Check yourself */
  {
    t: 'Check yourself — interview rapid-fire',
    to: true,
    giua: true,
    body: `
<ol>
<li>How does ${c('@Transactional')} work — and why is it skipped when called from the same class?</li>
<li>JDK dynamic proxy vs CGLIB: what is the difference, and why does a ${c('final')} method throw ${c('NullPointerException')}?</li>
<li>Does a checked exception like ${c('IOException')} trigger rollback by default?</li>
</ol>
${box('Answers', '<b>1)</b> A proxy (<code class="i">TransactionInterceptor</code>) wraps the bean; internal calls use <code class="i">this</code> and bypass it — annotate the outer method, move to another bean, or use <code class="i">TransactionTemplate</code>. <b>2)</b> Interface vs subclass; CGLIB cannot override <code class="i">final</code>, so it runs on the proxy whose fields are <code class="i">null</code>. <b>3)</b> No — only <code class="i">RuntimeException</code> &amp; <code class="i">Error</code>; add <code class="i">rollbackFor = Exception.class</code>.', 'xanh')}`,
  },

  /* 22 · Summary */
  {
    t: 'Summary',
    giua: true,
    body: `
<ul>
<li>Annotations like ${c('@Transactional')}, ${c('@Async')}, ${c('@Cacheable')}, ${c('@PreAuthorize')} only run on calls that <b>pass through the proxy</b></li>
<li>Spring Boot defaults to <b>CGLIB</b> (subclass proxies) so injecting by concrete class always works</li>
<li>Four classic traps: <b>self-invocation</b>, <b>checked exceptions</b>, ${c('final')} methods (NPE), and ${c('private')}/${c('static')}/${c('new')}/${c('@PostConstruct')}</li>
<li>AOP = <b>aspect</b>, <b>advice</b>, <b>pointcut</b>, <b>join point</b> — bypassed security proxies are a real bug class (<b>CVE-2025-41248</b>)</li>
<li>Next: <b>3.6 — Auto-configuration</b></li>
</ul>
${box('Go deeper', 'Spring Framework Reference: <b>Proxying Mechanisms</b> &amp; <b>Using @Transactional</b> · Practice on <b>cuongthai.com/courses/spring-boot</b>', 'lam')}`,
  },
]);
