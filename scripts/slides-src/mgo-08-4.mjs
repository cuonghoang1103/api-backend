/**
 * mgo-08-4 — MongoDB · Chapter 8 · Lesson 8.4 "Spring Data MongoDB beyond the basics: transactions, Decimal128, bulk and auditing"
 * Source: ngu-canh/bai-web.html (_demo/spring/: Spring Boot 4.1.2, Spring Data MongoDB 5.1.2, Java driver 5.8.1, MongoDB 8.0 lab).
 */
import { lamDeck, java, mongosh, term, bang, two, box, steps, icards, iconSvg, kw, vsd, c, cap } from './_mgo-chung.mjs';

export const deck = {
  key: 'mgo-08-4',
  code: 'MGO 8.4',
  title: 'Spring Data MongoDB beyond the basics',
  sub: 'Transactions, Decimal128, bulk writes & auditing',
};

/* ── SVG 1: Everyday metaphor — bank teller's stamp without a supervisor ── */
const bankStamp = () => `<svg viewBox="0 0 1110 285" width="1110" height="285" font-family="Arial">
  <defs>
    <marker id="arO" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#b85a2b"/></marker>
    <marker id="arR" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#c0392b"/></marker>
  </defs>
  <!-- Left: Rule on the wall -->
  <rect x="10" y="14" width="296" height="256" rx="14" fill="#fff7ef" stroke="#e08a1e" stroke-width="3"/>
  <text x="158" y="48" text-anchor="middle" font-size="22" font-weight="800" fill="#b85a2b">Rule on the wall</text>
  <rect x="110" y="64" width="96" height="62" rx="8" fill="#fff" stroke="#e08a1e" stroke-width="2"/>
  <path d="M146,80 C146,72 170,72 170,80 L166,96 L180,96 L180,108 L136,108 L136,96 L150,96 Z" fill="#c0392b" opacity=".85"/>
  <rect x="133" y="110" width="50" height="6" rx="2" fill="#c0392b"/>
  <text x="158" y="156" text-anchor="middle" font-size="17" fill="#404040">“Every transfer must be</text>
  <text x="158" y="180" text-anchor="middle" font-size="17" fill="#404040">stamped by the supervisor”</text>
  <rect x="28" y="206" width="260" height="44" rx="8" fill="#fde9d4" stroke="#e08a1e" stroke-width="1.5"/>
  <text x="158" y="234" text-anchor="middle" font-size="19" font-weight="700" fill="#7a3d12" font-family="Menlo,monospace">@Transactional</text>

  <!-- Arrow 1 -->
  <line x1="312" y1="142" x2="401" y2="142" stroke="#b85a2b" stroke-width="3" stroke-dasharray="6 4" marker-end="url(#arO)"/>
  <text x="356" y="126" text-anchor="middle" font-size="16" font-weight="700" fill="#b85a2b">ignored</text>

  <!-- Center: Bank teller -->
  <rect x="407" y="14" width="296" height="256" rx="14" fill="#eef4fa" stroke="#336791" stroke-width="3"/>
  <text x="555" y="48" text-anchor="middle" font-size="22" font-weight="800" fill="#245077">Bank teller</text>
  <rect x="505" y="64" width="100" height="62" rx="8" fill="#fff" stroke="#336791" stroke-width="2"/>
  <line x1="521" y1="84" x2="589" y2="84" stroke="#336791" stroke-width="3"/>
  <line x1="521" y1="98" x2="575" y2="98" stroke="#99b6d0" stroke-width="3"/>
  <line x1="521" y1="112" x2="562" y2="112" stroke="#99b6d0" stroke-width="3"/>
  <text x="555" y="156" text-anchor="middle" font-size="17" fill="#404040">Keeps processing transfers</text>
  <text x="555" y="180" text-anchor="middle" font-size="17" fill="#404040">unstamped — zero warnings</text>
  <rect x="425" y="206" width="260" height="44" rx="8" fill="#dbe9f6" stroke="#336791" stroke-width="1.5"/>
  <text x="555" y="234" text-anchor="middle" font-size="18" font-weight="700" fill="#245077" font-family="Menlo,monospace">MongoTemplate calls</text>

  <!-- Arrow 2 -->
  <line x1="709" y1="142" x2="798" y2="142" stroke="#c0392b" stroke-width="3" stroke-dasharray="6 4" marker-end="url(#arR)"/>
  <text x="753" y="126" text-anchor="middle" font-size="16" font-weight="700" fill="#c0392b">missing</text>

  <!-- Right: Missing supervisor -->
  <rect x="804" y="14" width="296" height="256" rx="14" fill="#fdf0ee" stroke="#c0392b" stroke-width="3" stroke-dasharray="9 6"/>
  <text x="952" y="48" text-anchor="middle" font-size="22" font-weight="800" fill="#a52a1d">No supervisor hired</text>
  <circle cx="952" cy="95" r="28" fill="#fff" stroke="#c0392b" stroke-width="3"/>
  <path d="M939,82 L965,108 M965,82 L939,108" stroke="#c0392b" stroke-width="4" stroke-linecap="round"/>
  <text x="952" y="156" text-anchor="middle" font-size="17" fill="#404040">Nobody notices until an</text>
  <text x="952" y="180" text-anchor="middle" font-size="17" fill="#404040">audit — or a failed step 2</text>
  <rect x="814" y="206" width="276" height="44" rx="8" fill="#fadbd8" stroke="#c0392b" stroke-width="1.5"/>
  <text x="952" y="234" text-anchor="middle" font-size="16" font-weight="700" fill="#a52a1d" font-family="Menlo,monospace">no MongoTransactionManager</text>
</svg>`;

/* ── SVG 2: With vs without MongoTransactionManager ── */
const txWiring = () => `<svg viewBox="0 0 1110 210" width="1110" height="210" font-family="Arial">
  <defs>
    <marker id="txR" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#c0392b"/></marker>
    <marker id="txG" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#2f7d4f"/></marker>
  </defs>
  <!-- Lane 1: WITHOUT bean -->
  <rect x="6" y="8" width="150" height="84" rx="10" fill="#c0392b"/>
  <text x="81" y="45" text-anchor="middle" font-size="18" font-weight="800" fill="#fff">WITHOUT</text>
  <text x="81" y="70" text-anchor="middle" font-size="17" fill="#fde2e0">bean</text>
  <line x1="158" y1="50" x2="188" y2="50" stroke="#c0392b" stroke-width="3" marker-end="url(#txR)"/>

  <rect x="192" y="8" width="215" height="84" rx="10" fill="#fdf0ee" stroke="#c0392b" stroke-width="2.5"/>
  <text x="299" y="42" text-anchor="middle" font-size="18" font-weight="800" fill="#a52a1d">No ClientSession</text>
  <text x="299" y="68" text-anchor="middle" font-size="16" fill="#555">@Transactional ignored</text>
  <line x1="409" y1="50" x2="439" y2="50" stroke="#c0392b" stroke-width="3" marker-end="url(#txR)"/>

  <rect x="443" y="8" width="185" height="84" rx="10" fill="#fdf0ee" stroke="#c0392b" stroke-width="2.5"/>
  <text x="535" y="42" text-anchor="middle" font-size="18" font-weight="800" fill="#a52a1d">insert(D2)</text>
  <text x="535" y="68" text-anchor="middle" font-size="16" fill="#555">auto-commits now</text>
  <line x1="630" y1="50" x2="660" y2="50" stroke="#c0392b" stroke-width="3" marker-end="url(#txR)"/>

  <rect x="664" y="8" width="185" height="84" rx="10" fill="#fdf0ee" stroke="#c0392b" stroke-width="2.5"/>
  <text x="756" y="42" text-anchor="middle" font-size="18" font-weight="800" fill="#a52a1d">updateFirst()</text>
  <text x="756" y="68" text-anchor="middle" font-size="16" fill="#555">0 matched → throw</text>
  <line x1="851" y1="50" x2="881" y2="50" stroke="#c0392b" stroke-width="3" marker-end="url(#txR)"/>

  <rect x="885" y="8" width="219" height="84" rx="10" fill="#fadbd8" stroke="#c0392b" stroke-width="2.5"/>
  <text x="994" y="42" text-anchor="middle" font-size="18" font-weight="800" fill="#a52a1d">D2 stays in DB!</text>
  <text x="994" y="68" text-anchor="middle" font-size="16" fill="#a52a1d">no warning anywhere</text>

  <!-- Lane 2: WITH bean -->
  <rect x="6" y="116" width="150" height="84" rx="10" fill="#2f7d4f"/>
  <text x="81" y="153" text-anchor="middle" font-size="18" font-weight="800" fill="#fff">WITH</text>
  <text x="81" y="178" text-anchor="middle" font-size="17" fill="#d9f2e3">bean</text>
  <line x1="158" y1="158" x2="188" y2="158" stroke="#2f7d4f" stroke-width="3" marker-end="url(#txG)"/>

  <rect x="192" y="116" width="215" height="84" rx="10" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="299" y="150" text-anchor="middle" font-size="18" font-weight="800" fill="#1f6b40">ClientSession bound</text>
  <text x="299" y="176" text-anchor="middle" font-size="16" fill="#555">to current thread</text>
  <line x1="409" y1="158" x2="439" y2="158" stroke="#2f7d4f" stroke-width="3" marker-end="url(#txG)"/>

  <rect x="443" y="116" width="185" height="84" rx="10" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="535" y="150" text-anchor="middle" font-size="18" font-weight="800" fill="#1f6b40">insert(D2)</text>
  <text x="535" y="176" text-anchor="middle" font-size="16" fill="#555">uncommitted in tx</text>
  <line x1="630" y1="158" x2="660" y2="158" stroke="#2f7d4f" stroke-width="3" marker-end="url(#txG)"/>

  <rect x="664" y="116" width="185" height="84" rx="10" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="756" y="150" text-anchor="middle" font-size="18" font-weight="800" fill="#1f6b40">updateFirst()</text>
  <text x="756" y="176" text-anchor="middle" font-size="16" fill="#555">0 matched → throw</text>
  <line x1="851" y1="158" x2="881" y2="158" stroke="#2f7d4f" stroke-width="3" marker-end="url(#txG)"/>

  <rect x="885" y="116" width="219" height="84" rx="10" fill="#d9f2e3" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="994" y="150" text-anchor="middle" font-size="18" font-weight="800" fill="#1f6b40">abortTransaction()</text>
  <text x="994" y="176" text-anchor="middle" font-size="16" fill="#1f6b40">D2 rolled back cleanly</text>
</svg>`;

/* ── SVG 3: WriteConflict & TransientTransactionError — driver retries vs Spring throws ── */
const txRetry = () => `<svg viewBox="0 0 1110 215" width="1110" height="215" font-family="Arial">
  <defs>
    <marker id="rtG" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#2f7d4f"/></marker>
    <marker id="rtR" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#c0392b"/></marker>
  </defs>
  <rect x="10" y="46" width="295" height="122" rx="12" fill="#eef4fa" stroke="#336791" stroke-width="3"/>
  <text x="157" y="84" text-anchor="middle" font-size="20" font-weight="800" fill="#245077">WriteConflict</text>
  <text x="157" y="114" text-anchor="middle" font-size="16" fill="#555">Server aborts tx with label:</text>
  <text x="157" y="144" text-anchor="middle" font-size="16" font-weight="700" fill="#b85a2b" font-family="Menlo,monospace">TransientTransactionError</text>

  <path d="M307,88 L372,54" stroke="#2f7d4f" stroke-width="3.5" marker-end="url(#rtG)"/>
  <path d="M307,126 L372,160" stroke="#c0392b" stroke-width="3.5" marker-end="url(#rtR)"/>

  <rect x="378" y="10" width="722" height="86" rx="12" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="402" y="44" font-size="20" font-weight="800" fill="#1f6b40">Driver withTransaction() / Mongoose (Lesson 8.3)</text>
  <text x="402" y="74" font-size="16" fill="#404040">Automatically retries the entire callback until it commits or times out.</text>

  <rect x="378" y="118" width="722" height="86" rx="12" fill="#fdf0ee" stroke="#c0392b" stroke-width="2.5"/>
  <text x="402" y="152" font-size="20" font-weight="800" fill="#a52a1d">Spring @Transactional — NO automatic retry</text>
  <text x="402" y="182" font-size="16" fill="#404040">Throws immediately — catch TransientTransactionError &amp; retry (bounded).</text>
</svg>`;

/* ── SVG 4: Spring AOP proxy vs self-invocation bypass ── */
const selfInvoke = () => `<svg viewBox="0 0 1110 218" width="1110" height="218" font-family="Arial">
  <defs>
    <marker id="siG" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#2f7d4f"/></marker>
    <marker id="siR" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#c0392b"/></marker>
  </defs>
  <!-- External caller -->
  <rect x="10" y="18" width="215" height="76" rx="10" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <text x="117" y="51" text-anchor="middle" font-size="19" font-weight="800" fill="#245077">External caller</text>
  <text x="117" y="76" text-anchor="middle" font-size="16" fill="#555">Controller / test</text>
  <line x1="227" y1="56" x2="282" y2="56" stroke="#2f7d4f" stroke-width="3" marker-end="url(#siG)"/>

  <!-- Spring Proxy -->
  <rect x="286" y="12" width="250" height="88" rx="10" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="3"/>
  <text x="411" y="48" text-anchor="middle" font-size="20" font-weight="800" fill="#1f6b40">Spring Proxy</text>
  <text x="411" y="76" text-anchor="middle" font-size="16" fill="#555">opens ClientSession</text>
  <line x1="538" y1="56" x2="606" y2="56" stroke="#2f7d4f" stroke-width="3" marker-end="url(#siG)"/>

  <!-- DatHangService class box -->
  <rect x="610" y="8" width="490" height="202" rx="14" fill="#fffaf5" stroke="#e08a1e" stroke-width="3"/>
  <text x="855" y="34" text-anchor="middle" font-size="18" font-weight="800" fill="#b85a2b">DatHangService (same class)</text>

  <rect x="632" y="46" width="232" height="54" rx="8" fill="#d9f2e3" stroke="#2f7d4f" stroke-width="2"/>
  <text x="748" y="69" text-anchor="middle" font-size="17" font-weight="800" fill="#1f6b40">@Transactional</text>
  <text x="748" y="91" text-anchor="middle" font-size="16" fill="#333" font-family="Menlo,monospace">datHang(…)</text>

  <rect x="632" y="138" width="232" height="54" rx="8" fill="#fdf0ee" stroke="#c0392b" stroke-width="2"/>
  <text x="748" y="161" text-anchor="middle" font-size="17" font-weight="800" fill="#a52a1d">otherMethod()</text>
  <text x="748" y="183" text-anchor="middle" font-size="16" fill="#333" font-family="Menlo,monospace">this.datHang(…)</text>

  <!-- Self-invocation bypass arrow -->
  <path d="M866,165 C935,165 935,73 870,73" fill="none" stroke="#c0392b" stroke-width="3.5" stroke-dasharray="7 5" marker-end="url(#siR)"/>
  <text x="1008" y="114" text-anchor="middle" font-size="17" font-weight="800" fill="#c0392b">bypasses</text>
  <text x="1008" y="136" text-anchor="middle" font-size="17" font-weight="800" fill="#c0392b">proxy!</text>

  <!-- Left bottom callout -->
  <rect x="10" y="118" width="526" height="92" rx="10" fill="#fdf0ee" stroke="#c0392b" stroke-width="2"/>
  <text x="28" y="146" font-size="17" font-weight="800" fill="#a52a1d">Three silent ways a transaction disappears:</text>
  <text x="28" y="172" font-size="16" fill="#404040">1) missing bean   ·   2) missing @Transactional</text>
  <text x="28" y="196" font-size="16" fill="#404040">3) self-invocation (this.datHang() in same class)</text>
</svg>`;

/* ── SVG 5: Why string prices break sorting & range filters ── */
const stringTrap = () => `<svg viewBox="0 0 1110 185" width="1110" height="185" font-family="Arial">
  <!-- Left card: lexicographic sort -->
  <rect x="10" y="8" width="530" height="168" rx="12" fill="#fff7ef" stroke="#e08a1e" stroke-width="2.5"/>
  <text x="275" y="38" text-anchor="middle" font-size="20" font-weight="800" fill="#b85a2b">1. Character-by-character sort</text>
  <rect x="66" y="54" width="150" height="44" rx="8" fill="#fff" stroke="#e08a1e" stroke-width="2"/>
  <rect x="100" y="61" width="16" height="30" rx="4" fill="#ffe58f"/>
  <text x="141" y="84" text-anchor="middle" font-size="22" font-weight="800" fill="#333" font-family="Menlo,monospace">"<tspan fill="#c0392b">4</tspan>50000"</text>
  <text x="260" y="84" text-anchor="middle" font-size="28" font-weight="800" fill="#c0392b">&lt;</text>
  <rect x="304" y="54" width="140" height="44" rx="8" fill="#fff" stroke="#e08a1e" stroke-width="2"/>
  <rect x="340" y="61" width="16" height="30" rx="4" fill="#ffe58f"/>
  <text x="374" y="84" text-anchor="middle" font-size="22" font-weight="800" fill="#333" font-family="Menlo,monospace">"<tspan fill="#c0392b">9</tspan>9000"</text>
  <text x="275" y="130" text-anchor="middle" font-size="17" font-weight="700" fill="#c0392b">'4' comes before '9' ⇒ 450,000 sorts below 99,000</text>
  <text x="275" y="158" text-anchor="middle" font-size="16" fill="#666">No exception — just scrambled price lists</text>

  <!-- Right card: BSON type order -->
  <rect x="570" y="8" width="530" height="168" rx="12" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <text x="835" y="38" text-anchor="middle" font-size="20" font-weight="800" fill="#245077">2. BSON type order (Lesson 1.2)</text>
  <rect x="592" y="54" width="214" height="44" rx="8" fill="#d9f2e3" stroke="#2f7d4f" stroke-width="2"/>
  <text x="699" y="82" text-anchor="middle" font-size="17" font-weight="800" fill="#1f6b40">Number (100000)</text>
  <text x="834" y="84" text-anchor="middle" font-size="28" font-weight="800" fill="#c0392b">&lt;</text>
  <rect x="862" y="54" width="218" height="44" rx="8" fill="#fadbd8" stroke="#c0392b" stroke-width="2"/>
  <text x="971" y="82" text-anchor="middle" font-size="17" font-weight="800" fill="#a52a1d">String ("25000.50")</text>
  <text x="835" y="130" text-anchor="middle" font-size="17" font-weight="700" fill="#c0392b">Every string &gt; 100000 ⇒ count returns all 3</text>
  <text x="835" y="158" text-anchor="middle" font-size="16" fill="#666">Mixed collections silently match only one type</text>
</svg>`;

/* ── SVG 6: 20,000 round trips vs 1 bulk command ── */
const bulkVsLoop = () => `<svg viewBox="0 0 1110 212" width="1110" height="212" font-family="Arial">
  <defs>
    <marker id="bkR" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#c0392b"/></marker>
    <marker id="bkG" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="3.5" markerHeight="3.5" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#2f7d4f"/></marker>
  </defs>
  <!-- Row 1: saveAll(20,000 existing) -->
  <rect x="8" y="8" width="1094" height="90" rx="12" fill="#fdf0ee" stroke="#c0392b" stroke-width="2.5"/>
  <rect x="24" y="24" width="275" height="58" rx="8" fill="#fff" stroke="#c0392b" stroke-width="2"/>
  <text x="161" y="50" text-anchor="middle" font-size="17" font-weight="800" fill="#a52a1d" font-family="Menlo,monospace">repo.saveAll(existing)</text>
  <text x="161" y="72" text-anchor="middle" font-size="16" fill="#666">20,000 separate commands</text>

  <line x1="312" y1="36" x2="778" y2="36" stroke="#c0392b" stroke-width="2.5" marker-end="url(#bkR)"/>
  <line x1="312" y1="54" x2="778" y2="54" stroke="#c0392b" stroke-width="2.5" stroke-dasharray="6 4" marker-end="url(#bkR)"/>
  <line x1="312" y1="72" x2="778" y2="72" stroke="#c0392b" stroke-width="2.5" marker-end="url(#bkR)"/>
  <rect x="420" y="26" width="250" height="54" rx="8" fill="#fdf0ee" stroke="#c0392b" stroke-width="1.5"/>
  <text x="545" y="50" text-anchor="middle" font-size="17" font-weight="800" fill="#a52a1d">× 20,000 round trips</text>
  <text x="545" y="72" text-anchor="middle" font-size="16" fill="#555">20,000 × journal wait</text>

  <rect x="790" y="20" width="296" height="66" rx="10" fill="#c0392b"/>
  <text x="938" y="51" text-anchor="middle" font-size="24" font-weight="800" fill="#fff">144,316 ms</text>
  <text x="938" y="75" text-anchor="middle" font-size="16" fill="#fde2e0">~2.4 minutes · 20,000 updates</text>

  <!-- Row 2: bulkOps execute() -->
  <rect x="8" y="114" width="1094" height="90" rx="12" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <rect x="24" y="130" width="275" height="58" rx="8" fill="#fff" stroke="#2f7d4f" stroke-width="2"/>
  <text x="161" y="156" text-anchor="middle" font-size="17" font-weight="800" fill="#1f6b40" font-family="Menlo,monospace">bulkOps … execute()</text>
  <text x="161" y="178" text-anchor="middle" font-size="16" fill="#666">1 bulk write command</text>

  <line x1="312" y1="159" x2="778" y2="159" stroke="#2f7d4f" stroke-width="6" marker-end="url(#bkG)"/>
  <rect x="392" y="132" width="306" height="54" rx="8" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2"/>
  <text x="545" y="156" text-anchor="middle" font-size="17" font-weight="800" fill="#1f6b40">1 command (20,000 ops)</text>
  <text x="545" y="178" text-anchor="middle" font-size="16" fill="#555">1 × w: majority wait</text>

  <rect x="790" y="126" width="296" height="66" rx="10" fill="#2f7d4f"/>
  <text x="938" y="157" text-anchor="middle" font-size="24" font-weight="800" fill="#fff">1,060 ms</text>
  <text x="938" y="181" text-anchor="middle" font-size="16" fill="#d9f2e3">~136× faster · 1 update</text>
</svg>`;

/* ── SVG 7: Write-concern wait per command (to scale) ── */
const wcBars = () => `<svg viewBox="0 0 1110 132" width="1110" height="132" font-family="Arial">
  <text x="0" y="30" font-size="18" font-weight="700" fill="#b85a2b" font-family="Menlo,monospace">{"w":"majority"}</text>
  <rect x="200" y="10" width="450" height="28" rx="6" fill="#e08a1e"/>
  <text x="664" y="31" font-size="17" font-weight="700" fill="#404040">6.95 ms / cmd — default (journal wait)</text>

  <text x="0" y="72" font-size="18" font-weight="700" fill="#2f7d4f" font-family="Menlo,monospace">{"w":1}</text>
  <rect x="200" y="52" width="25" height="28" rx="6" fill="#2f7d4f"/>
  <text x="239" y="73" font-size="17" font-weight="700" fill="#404040">0.38 ms / cmd — RAM only (no journal wait)</text>

  <text x="0" y="114" font-size="18" font-weight="700" fill="#336791" font-family="Menlo,monospace">{"w":1,"j":true}</text>
  <rect x="200" y="94" width="510" height="28" rx="6" fill="#336791"/>
  <text x="724" y="115" font-size="17" font-weight="700" fill="#404040">7.87 ms / cmd — explicit journal wait</text>
</svg>`;

/* ── SVG 8: bulkOps lifecycle skip → DuplicateKeyException ── */
const lifecycleFlow = () => `<svg viewBox="0 0 1110 128" width="1110" height="128" font-family="Arial">
  <defs><marker id="lfA" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#b85a2b"/></marker></defs>
  <rect x="4" y="16" width="246" height="96" rx="12" fill="#fff7ef" stroke="#e08a1e" stroke-width="2.5"/>
  <text x="127" y="56" text-anchor="middle" font-size="19" font-weight="800" fill="#b85a2b">bulkOps.insert(SP0)</text>
  <text x="127" y="86" text-anchor="middle" font-size="16" fill="#555">skips @Version init</text>
  <line x1="252" y1="64" x2="288" y2="64" stroke="#b85a2b" stroke-width="3" marker-end="url(#lfA)"/>

  <rect x="292" y="16" width="246" height="96" rx="12" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <text x="415" y="56" text-anchor="middle" font-size="19" font-weight="800" fill="#245077">Doc in MongoDB</text>
  <text x="415" y="86" text-anchor="middle" font-size="16" fill="#555" font-family="Menlo,monospace">version == null</text>
  <line x1="540" y1="64" x2="576" y2="64" stroke="#b85a2b" stroke-width="3" marker-end="url(#lfA)"/>

  <rect x="580" y="16" width="242" height="96" rx="12" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <text x="701" y="56" text-anchor="middle" font-size="19" font-weight="800" fill="#245077">repo.save(SP0)</text>
  <text x="701" y="86" text-anchor="middle" font-size="16" fill="#555">null ⇒ treated as NEW</text>
  <line x1="824" y1="64" x2="860" y2="64" stroke="#b85a2b" stroke-width="3" marker-end="url(#lfA)"/>

  <rect x="864" y="16" width="242" height="96" rx="12" fill="#fdf0ee" stroke="#c0392b" stroke-width="2.5"/>
  <text x="985" y="56" text-anchor="middle" font-size="19" font-weight="800" fill="#a52a1d">Sends INSERT</text>
  <text x="985" y="86" text-anchor="middle" font-size="16" font-weight="700" fill="#c0392b">DuplicateKeyException</text>
</svg>`;

/* ── SVG 9: Optimistic locking with @Version (Tab 1 vs Tab 2) ── */
const optLock = () => `<svg viewBox="0 0 1110 174" width="1110" height="174" font-family="Arial">
  <defs>
    <marker id="olG" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#2f7d4f"/></marker>
    <marker id="olR" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#c0392b"/></marker>
  </defs>
  <!-- Initial doc -->
  <rect x="8" y="34" width="215" height="106" rx="12" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <text x="115" y="64" text-anchor="middle" font-size="19" font-weight="800" fill="#245077">Doc A in DB</text>
  <text x="115" y="92" text-anchor="middle" font-size="17" fill="#333" font-family="Menlo,monospace">gia: 99000</text>
  <text x="115" y="118" text-anchor="middle" font-size="17" font-weight="700" fill="#b85a2b" font-family="Menlo,monospace">version: 0</text>

  <path d="M225,70 L282,42" stroke="#2f7d4f" stroke-width="3" marker-end="url(#olG)"/>
  <path d="M225,104 L282,132" stroke="#c0392b" stroke-width="3" marker-end="url(#olR)"/>

  <!-- Tab 1 -->
  <rect x="286" y="6" width="400" height="72" rx="10" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="306" y="34" font-size="18" font-weight="800" fill="#1f6b40">Tab 1 loads v=0 → saves 89,000</text>
  <text x="306" y="62" font-size="16" fill="#555" font-family="Menlo,monospace">{_id:"A", version:0} → set v=1</text>
  <line x1="688" y1="42" x2="736" y2="42" stroke="#2f7d4f" stroke-width="3" marker-end="url(#olG)"/>
  <rect x="740" y="6" width="362" height="72" rx="10" fill="#d9f2e3" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="921" y="36" text-anchor="middle" font-size="19" font-weight="800" fill="#1f6b40">✓ Saved: version 0 → 1</text>
  <text x="921" y="62" text-anchor="middle" font-size="16" fill="#1f6b40">taoLuc kept · suaLuc updated</text>

  <!-- Tab 2 -->
  <rect x="286" y="96" width="400" height="72" rx="10" fill="#fdf0ee" stroke="#c0392b" stroke-width="2.5"/>
  <text x="306" y="124" font-size="18" font-weight="800" fill="#a52a1d">Tab 2 (stale v=0) → tries to save</text>
  <text x="306" y="152" font-size="16" fill="#555" font-family="Menlo,monospace">{_id:"A", version:0} → 0 matched</text>
  <line x1="688" y1="132" x2="736" y2="132" stroke="#c0392b" stroke-width="3" marker-end="url(#olR)"/>
  <rect x="740" y="96" width="362" height="72" rx="10" fill="#fadbd8" stroke="#c0392b" stroke-width="2.5"/>
  <text x="921" y="126" text-anchor="middle" font-size="18" font-weight="800" fill="#a52a1d">✗ OptimisticLockingFailure</text>
  <text x="921" y="152" text-anchor="middle" font-size="16" fill="#a52a1d">No silent overwrite → map to HTTP 409</text>
</svg>`;

/* ── Thin-stroke SVG icons for Slide 2 ── */
const icTx = iconSvg('<path d="M7 16V4m0 0L3 8m4-4l4 4M17 8v12m0 0l4-4m-4 4l-4-4"/>', '#336791');
const icMoney = iconSvg('<circle cx="12" cy="12" r="9"/><path d="M14.5 9a2.5 2.5 0 0 0-5 0c0 2 5 1.5 5 4a2.5 2.5 0 0 1-5 0M12 6v12"/>', '#2f7d4f');
const icBulk = iconSvg('<path d="M12 2L2 7l10 5 10-5-10-5zM2 17l10 5 10-5M2 12l10 5 10-5"/>', '#e08a1e');
const icAudit = iconSvg('<path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/><path d="M9 12l2 2 4-4"/>', '#b85a2b');

export const slides = lamDeck({ chuong: 'Chapter 8 — From applications', bai: '8.4' }, [
  /* 1. Cover */
  {
    cover: true,
    t: 'Spring Data MongoDB<br>beyond the basics',
    sub: 'Transactions, Decimal128, bulk writes &amp; auditing —<br>four production guarantees measured on MongoDB 8.0.',
  },

  /* 2. Learning goals */
  {
    t: 'What you will get from this lesson',
    body: `
<p style="margin:0;font-size:22px">Four topics that decide whether a <b>Spring + MongoDB</b> backend stays correct and fast under real load:</p>
${icards([
  [icTx, '1. Transactions', `Why ${c('@Transactional')} silently does nothing without a ${c('MongoTransactionManager')} bean — plus retry rules.`],
  [icMoney, '2. Money (Decimal128)', `Storing ${c('BigDecimal')} as BSON ${c('Decimal128')} vs legacy strings that silently break sorting and filters.`],
  [icBulk, '3. Bulk writes', `Cutting 20,000 updates from <b>144 s to ~1 s</b> with ${c('BulkOperations')}, and avoiding the lifecycle skip trap.`],
  [icAudit, '4. Auditing & @Version', `Automatic timestamps via ${c('@EnableMongoAuditing')} and stopping lost updates with <b>HTTP 409</b>.`],
], 2, { fs: 19 })}
${box('Prerequisites & real testbench', `Read <b>Spring Boot 20.2–20.3</b> first (starter, ${c('@Document')}, repository, ${c('MongoTemplate')}, indexes, aggregation). Every output below came from ${c('_demo/spring/')} (<b>Spring Boot 4.1.2 · Spring Data MongoDB 5.1.2 · Java driver 5.8.1</b>) against the lab.`, 'lam')}`,
  },

  /* 3. Everyday example first */
  {
    t: 'Everyday example first: a bank teller’s stamp',
    body: `
${bankStamp()}
<p style="margin:0;font-size:22px">A bank posts a rule on the wall: every transfer needs a supervisor’s stamp. If the branch <b>never hired a supervisor</b>, tellers keep processing transfers unstamped — and nobody notices until an audit.</p>
${two(
  box('JPA vs MongoDB', `Spring Boot auto-configures a transaction manager for <b>JPA</b> — <b>not</b> for MongoDB. Without the bean, ${c('@Transactional')} applies to nothing.`, 'do2'),
  box('The supervisor bean', `Declaring ${c('MongoTransactionManager')} is hiring the supervisor: it binds a MongoDB ${c('ClientSession')} to the thread.`, 'xanh'),
)}`,
  },

  /* 4. Demo application entity */
  {
    t: 'The demo entity: SanPham.java',
    body: `
${java(`// _demo/spring/src/main/java/com/cuongthai/mgo/SanPham.java
@Document("spSpring")
public class SanPham {
  @Id public String id;
  public String ten;
  public BigDecimal gia;           // BigDecimal in Java → Decimal128 in MongoDB
  @Version public Long version;    // optimistic lock; null ⇒ Spring treats as NEW doc
  @CreatedDate public Instant taoLuc;        // needs @EnableMongoAuditing
  @LastModifiedDate public Instant suaLuc;
}`, { sm: true, hl: [6, 7, 8, 9] })}
${bang(['Field / Annotation', 'Role in MongoDB', 'Required configuration'], [
  [c('@Document("spSpring")'), `Maps entity to collection ${c('spSpring')} (adds ${c('_class')})`, `Starter + ${c('spring.mongodb.uri')}`],
  [c('BigDecimal gia'), `BSON ${c('Decimal128')} (5.1 default) or ${c('String')} (legacy)`, `Set representation explicitly`],
  [c('@Version Long version'), `Optimistic lock on ${c('save()')}; ${c('null')} ⇒ insert`, `Init ${c('0L')} / inc in bulk writes`],
  [c('@CreatedDate / @LastModifiedDate'), `Auto-fills ${c('taoLuc')} on insert, ${c('suaLuc')} on save`, c('@EnableMongoAuditing')],
], { co: 18, crit: true })}
${cap(`Run any experiment in ${c('_demo/spring/')} with ${c('spring/chay.sh <decimal|tx|bulk|audit>')}.`)}`,
  },

  /* 5. Transactions: code + wiring SVG */
  {
    t: '1. @Transactional needs MongoTransactionManager',
    body: `
${java(`// DatHangService.java — insert order then deduct stock; throw if out of stock
@Transactional
public void datHang(String maDon, String sp, int sl) {
  mongo.insert(new DonHang(maDon, sp, sl));
  var r = mongo.updateFirst(Query.query(Criteria.where("_id").is(sp).and("ton").gte(sl)),
                            new Update().inc("ton", -sl), "khoSpring");
  if (r.getModifiedCount() == 0) throw new IllegalStateException("hết hàng " + sp);
}
// CauHinh.java — only with this bean does @Transactional wrap MongoDB
@Bean MongoTransactionManager transactionManager(MongoDatabaseFactory f) {
  return new MongoTransactionManager(f);
}`, { sm: true, hl: [2, 10, 11] })}
${txWiring()}`,
  },

  /* 6. Transactions: real output comparison */
  {
    t: 'Real run: silent auto-commit vs real rollback',
    body: `
<p style="margin:0;font-size:22px">Three orders on a stock of 3 (same scenario as Lesson 8.3, now in Java):</p>
${term(`$ spring/chay.sh tx
D1: đã đặt | D2: lỗi (hết hàng SP017) | D3: đã đặt |
tồn kho 0 | đơn trong DB: D1, D2, D3`, { sm: true, title: 'without MongoTransactionManager', hl: [3] })}
${term(`$ spring/chay.sh tx --mgo.tx=true
D1: đã đặt | D2: lỗi (hết hàng SP017) | D3: đã đặt |
tồn kho 0 | đơn trong DB: D1, D3`, { sm: true, title: 'with MongoTransactionManager (--mgo.tx=true)', hl: [3] })}
${vsd(
  `<p style="margin:0;font-size:20px"><b>D2 threw</b>, Spring reported the exception — yet <b>D2 stayed in DB</b> (<code class="i">D1, D2, D3</code>).</p><p style="margin:6px 0 0;font-size:19px">No transaction started; each <code class="i">MongoTemplate</code> call auto-committed. <b>No startup warning, no runtime error.</b></p>`,
  `<p style="margin:0;font-size:20px">Same code with the bean (<code class="i">--mgo.tx=true</code>) <b>rolled D2 back</b> (<code class="i">D1, D3</code>).</p><p style="margin:6px 0 0;font-size:19px"><code class="i">MongoTransactionManager</code> bound a <code class="i">ClientSession</code> to the thread and aborted on exception.</p>`,
  '✗ Without the bean', '✓ With MongoTransactionManager',
)}`,
  },

  /* 7. Extra conditions & missing retry */
  {
    t: 'Server prerequisites & the missing retry',
    body: `
${txRetry()}
${bang(['Requirement', 'If you miss it', 'What to do in production'], [
  ['Replica set / sharded cluster', 'Standalone MongoDB rejects multi-doc transactions', 'Use a replica set or sharded cluster (Lesson 6.2 — the lab is an RS)'],
  ['Pre-created collections', 'Older MongoDB servers fail creating collections mid-tx', 'Create collections explicitly at application startup'],
  ['WriteConflict retry', `${c('@Transactional')} throws on contention — no auto-retry`, `Catch ${c('TransientTransactionError')} &amp; retry the whole method (bounded; Lab 8.5 tests 40 concurrent orders)`],
], { co: 18, crit: true })}`,
  },

  /* 8. Trap: happy-path test & self-invocation */
  {
    t: 'Trap: the transaction that is not there',
    body: `
${selfInvoke()}
${vsd(
  `<p style="margin:0;font-size:20px"><b>Happy-path test only</b> (stock 3, order 1)</p><p style="margin:6px 0 0;font-size:19px">Order inserted, stock goes down → test is <b>GREEN</b> even when no transaction exists at all.</p>`,
  `<p style="margin:0;font-size:20px"><b>Explicit failure test</b> (stock 1, order 2)</p><p style="margin:6px 0 0;font-size:19px">Force step 2 to fail and assert step 1’s doc does <b>not</b> exist. One test catches missing bean, missing ${c('@Transactional')}, and self-invocation.</p>`,
  '✗ Test that hides the bug', '✓ Test that proves rollback',
)}`,
  },

  /* 9. BigDecimal: Decimal128 vs string (real run) */
  {
    t: '2. BigDecimal: Decimal128 or a string?',
    body: `
${term(`$ spring/chay.sh decimal
gia trong MongoDB có kiểu: decimal | B: {"_id":"B","ten":"Quần jean","gia":{"$numberDecimal":"450000"},…}
findAllByOrderByGiaAsc(): Tất 25000.50 < Áo thun 99000 < Quần jean 450000
count(gia > 100000) = 1`, { sm: true, title: 'Spring Data MongoDB 5.1 default (Decimal128)', hl: [2, 4] })}
${term(`$ spring/chay.sh decimal --spring.data.mongodb.representation.big-decimal=string
gia trong MongoDB có kiểu: string  | B: {"_id":"B","ten":"Quần jean","gia":"450000",…}
findAllByOrderByGiaAsc(): Tất 25000.50 < Quần jean 450000 < Áo thun 99000
count(gia > 100000) = 3`, { sm: true, title: 'Legacy property: representation.big-decimal=string', hl: [2, 3, 4] })}
${two(
  box('Decimal128 (5.1 default)', `Stores BSON ${c('decimal')} (${c('$numberDecimal')}). Sorts numerically (<b>25,000.50 &lt; 99,000 &lt; 450,000</b>) and <span style="white-space:nowrap">${c('gia > 100000')}</span> finds <b>1</b> product.`, 'xanh'),
  box('String (legacy & mapping docs)', `<b>No exception anywhere!</b> Sorts by character (<span style="white-space:nowrap">${c('"450000" < "99000"')}</span>), and <span style="white-space:nowrap">${c('gia > 100000')}</span> returns <b>all 3</b> products — silent wrong reports &amp; filters.`, 'do2'),
)}`,
  },

  /* 10. Why strings break & 4-step defense */
  {
    t: 'Trap: two representations in one collection',
    body: `
${stringTrap()}
<p style="margin:0;font-size:21px">Upgraded apps or older services can leave both strings and Decimal128 in one collection. Lock it down in 4 steps:</p>
${steps([
  `<b>Audit types</b>: ${c("db.products.aggregate([{ $group: { _id: { $type: '$gia' }, n: { $sum: 1 } } }])")}`,
  `<b>Configure explicitly</b>: ${c('spring.data.mongodb.representation.big-decimal=decimal128')} or ${c('@Field(targetType = FieldType.DECIMAL128)')}`,
  `<b>Migrate legacy strings</b>: update pipeline using ${c('$toDecimal')} to convert string prices in place`,
  `<b>Enforce schema</b>: add a ${c('$jsonSchema')} rule ${c("bsonType: 'decimal'")} so nothing can write a string again`,
])}`,
  },

  /* 11. Bulk writes: concept + 3 patterns */
  {
    t: '3. Bulk writes: 1 command instead of 20,000',
    body: `
${bulkVsLoop()}
${bang(['API / Pattern', 'Commands sent', 'How it works & when to pick it'], [
  [c('repo.saveAll(20k existing)'), '20,000 updates', `Each doc: conditional replace on ${c('_id + version')} → wait for ${c('w: majority')} → reply`],
  [c('bulkOps … execute()'), '1 bulk write', `20,000 ${c('updateOne')} in one command → one write-concern wait (splits only &gt;100k ops or 48 MB)`],
  [c('updateMulti(query, update)'), '1 cmd, 1 op', `Best when the <b>same update</b> applies to every matching doc (e.g. ${c('+1')} to all prices)`],
], { co: 18, crit: true })}`,
  },

  /* 12. Bulk writes: Java code + real output */
  {
    t: 'Bulk writes in Java & real benchmark',
    body: `
${java(`// App.java — updating 20,000 product prices two ways
var tatCa = repo.findAll();
tatCa.forEach(s -> s.gia = s.gia.add(BigDecimal.ONE));
repo.saveAll(tatCa);                                  // ✗ 1 update command per doc

var ops = mongo.bulkOps(BulkOperations.BulkMode.UNORDERED, SanPham.class);
for (int i = 0; i < 20000; i++)
  ops.updateOne(Query.query(Criteria.where("_id").is("SP" + i)),
                new Update().inc("gia", BigDecimal.ONE).inc("version", 1));
ops.execute();                                        // ✓ 1 command carrying 20,000 ops`, { sm: true, hl: [4, 10] })}
${term(`$ spring/chay.sh bulk
repo.saveAll(20.000 mới)                291 ms,  20000 tài liệu, lệnh gửi: 1 aggregate + 1 insert
mongo.insertAll(20.000)                 286 ms,  20000 tài liệu, lệnh gửi: 1 aggregate + 1 insert
bulkOps UNORDERED insert(20.000)        232 ms,  20000 tài liệu, lệnh gửi: 1 aggregate + 1 insert
repo.saveAll(20.000 đã có) — sửa giá 144316 ms, lệnh gửi: 20000 update
bulkOps 20.000 updateOne — sửa giá     1060 ms, sửa 20000 tài liệu, lệnh gửi: 1 update
SP0 sau hai lần sửa: {"_id":"SP0","ten":"Hàng 0","gia":{"$numberDecimal":"1002"},"version":2}`, { sm: true, title: 'terminal · spring/chay.sh bulk (real output)', hl: [5, 6] })}
${cap(`Inserting 20,000 <b>new</b> docs was fast all three ways (batched into 1 insert). Updating <b>existing</b> docs differed by <b>136×</b>.`)}`,
  },

  /* 13. Why each command is slow: write-concern wait */
  {
    t: 'Why each command costs ~7 ms: write-concern wait',
    body: `
${term(`ch8> for (const wc of [{ w: 'majority' }, { w: 1 }, { w: 1, j: true }]) {
...   const t = Date.now()
...   for (let i = 0; i < 2000; i++) db.tWc.updateOne({ _id: i }, { $inc: { v: 1 } }, { writeConcern: wc })
...   print(JSON.stringify(wc).padEnd(20), ((Date.now() - t) / 2000).toFixed(2), 'ms mỗi lệnh') }
{"w":"majority"}     6.95 ms mỗi lệnh
{"w":1}              0.38 ms mỗi lệnh
{"w":1,"j":true}     7.87 ms mỗi lệnh`, { sm: true, hl: [5, 6, 7] })}
${wcBars()}
${two(
  box('Batching amortises the wait', `Default ${c('w: majority')} waits until the write hits the <b>journal on disk</b> (1-node RS: this node, journaled). A bulk write pays that wait <b>once</b>.`, 'xanh'),
  box('Do not lower write concern', `Switching to ${c('w: 1')} looks fast (0.38 ms) but trades durability for the <b>rollback risk of Lesson 6.3</b>. Keep ${c('majority')} and batch.`, 'do2'),
)}`,
  },

  /* 14. Trap: bulkOps skips entity lifecycle */
  {
    t: 'Trap: bulkOps skips the entity lifecycle',
    body: `
${term(`SP0 do bulkOps ghi: version = null | {"_id": "SP0", "ten": "Hàng 0", "gia": {"$numberDecimal": "1000"}}
repo.save(SP0 sửa giá) ⇒ DuplicateKeyException (Spring gửi insert vì version null)`, { sm: true, title: 'from spring/chay.sh bulk', hl: [2] })}
${lifecycleFlow()}
${vsd(
  `<p style="margin:0;font-size:20px"><b>Bulk insert without lifecycle fields</b></p><p style="margin:6px 0 0;font-size:19px">Auditing filled dates, but <code class="i">version</code> stayed <code class="i">null</code>. Later <code class="i">repo.save()</code> thinks the doc is new, sends an <code class="i">insert</code>, and crashes with <code class="i">DuplicateKeyException</code>.</p>`,
  `<p style="margin:0;font-size:20px"><b>Set lifecycle fields explicitly</b></p><p style="margin:6px 0 0;font-size:19px">When using <code class="i">bulkOps</code> or raw <code class="i">MongoTemplate</code>, initialize <code class="i">version = 0L</code> (and defaults) on insert, and <code class="i">.inc("version", 1)</code> on bulk updates.</p>`,
  '✗ Leaving version null', '✓ Explicit version & defaults',
)}`,
  },

  /* 15. Auditing and @Version */
  {
    t: '4. Auditing & @Version: stopping lost updates',
    body: `
${term(`$ spring/chay.sh audit
sau save lần 1:    {"_id":"A","gia":{"$numberDecimal":"99000"},"version":0,"taoLuc":…056Z,"suaLuc":…056Z}
tab 1 lưu giá mới: {"_id":"A","gia":{"$numberDecimal":"89000"},"version":1,"taoLuc":…056Z,"suaLuc":…162Z}
tab 2 bị chặn: OptimisticLockingFailureException — Cannot save entity A with version 1 …
tạo mới trùng _id: DuplicateKeyException`, { sm: true, title: 'terminal · spring/chay.sh audit', hl: [4] })}
${optLock()}
${two(
  box('@EnableMongoAuditing', `Auto-fills ${c('@CreatedDate')} once and updates ${c('@LastModifiedDate')} on save — no manual timestamps in services. Add ${c('@CreatedBy')} + ${c('AuditorAware')} for who.`, 'lam'),
  box('@Version → HTTP 409', `Blocks silent overwrites (SB 20.2) with ${c('OptimisticLockingFailureException')} (409). Existing ${c('_id')} + null version ⇒ ${c('DuplicateKeyException')}.`, 'xanh'),
)}`,
  },

  /* 16. At work: nightly price job */
  {
    t: 'At work: “the nightly price job takes four hours”',
    body: `
${box('Production scenario', `A retail service recalculates <b>2 million products</b> nightly on a <b>two-zone replica set</b> via ${c('findAll()')} → loop → ${c('saveAll()')}. Cross-zone ${c('majority')} per doc takes 4 hours and overlaps morning traffic.`, 'lam')}
${vsd(
  `<p style="margin:0;font-size:19px">${c('findAll()')} loads 2M docs into heap; ${c('saveAll()')} sends 2M cross-zone updates — hours of wait.</p>`,
  `<p style="margin:0;font-size:19px">Cursor stream + batched ${c('bulkOps')} (1,000–5,000) + idempotent marker — runs in minutes and resumes safely.</p>`,
  '✗ Before (4 hours)', '✓ After (minutes)',
)}
${steps([
  `<b>Stream with a cursor</b>: ${c('mongo.stream(query, SanPham.class)')} instead of ${c('findAll()')}`,
  `<b>Batch updates</b>: group <b>1,000–5,000</b> ${c('updateOne')} ops in ${c('bulkOps')} and call ${c('execute()')}`,
  `<b>Make it idempotent</b>: stamp a <b>marker field</b> (Lesson 6.1) so crashes resume cleanly`,
  `<b>Prove with numbers</b>: measure before &amp; after on staging and attach both to the ticket`,
])}`,
  },

  /* 17. Exercise */
  {
    t: 'Exercise: four hands-on tasks (45 minutes)',
    body: `
${steps([
  `Add a <b>failure test</b> for ${c('DatHangService')}: stock 1, order 2, assert ${c('donSpring')} is empty (with &amp; without bean).`,
  `Migrate string ${c('gia')} in ${c('spSpring')} to ${c('Decimal128')} in ${c('mongosh')} after running ${c('big-decimal=string')}; verify via ${c('$type')}.`,
  `Execute the 20,000 updates in batches of <b>2,000</b>. How many commands are sent, and how does time compare?`,
  `Explain why ${c('saveAll()')} of 20,000 <i>new</i> docs sent 1 insert, while 20,000 <i>existing</i> docs sent 20,000 updates.`,
])}
${mongosh(`// Task 2 solution — convert legacy string prices to Decimal128, then audit
db.spSpring.updateMany({ gia: { $type: 'string' } }, [{ $set: { gia: { $toDecimal: '$gia' } } }])
db.spSpring.aggregate([{ $group: { _id: { $type: '$gia' }, n: { $sum: 1 } } }])`, { sm: true })}
${box('Answers (tasks 1, 3, 4)', `<b>1)</b> Red without bean, green with it — keep forever. <b>3)</b> 10 commands of 2,000 ops (driver splits only &gt;100k ops or 48 MB); same order of magnitude as 1 batch. <b>4)</b> Existing ${c('@Version')} docs need per-doc conditional replace; new docs need no condition and batch into 1 insert.`, 'xanh')}`,
  },

  /* 18. Check yourself (3 interview questions) */
  {
    t: 'Check yourself',
    to: true,
    giua: true,
    body: `
<ol>
  <li>Does ${c('@Transactional')} work with MongoDB by default — and does it retry ${c('WriteConflict')}?</li>
  <li>How should Java store money in MongoDB, and why are legacy strings dangerous?</li>
  <li>How do you update 100,000 docs fast, and what does ${c('@Version')} do when stale vs ${c('null')}?</li>
</ol>
${box('Answers', `<b>1)</b> No — add a ${c('MongoTransactionManager')} bean (on a replica set/cluster) and catch/retry ${c('TransientTransactionError')} yourself. <b>2)</b> ${c('BigDecimal')} → ${c('Decimal128')} explicitly (never ${c('double')}); strings sort by character and break range filters via BSON type order silently. <b>3)</b> ${c('updateMulti')} or batched ${c('BulkOperations')}. ${c('@Version')}: stale ⇒ ${c('OptimisticLockingFailureException')} (409); ${c('null')} ⇒ new insert.`, 'xanh')}`,
  },

  /* 19. Summary & key terms */
  {
    t: 'Summary & key terms',
    body: `
<ul style="font-size:21px;gap:5px">
  <li>Declare ${c('MongoTransactionManager')}, keep an explicit <b>failure test</b>, and retry ${c('TransientTransactionError')} yourself.</li>
  <li><b>Money</b>: ${c('BigDecimal ⇄ Decimal128')} explicitly — string prices sort &amp; compare wrongly with zero errors.</li>
  <li><b>Many updates</b>: ${c('bulkOps')} or ${c('updateMulti')} — ${c('saveAll()')} on existing docs pays the write-concern wait per document.</li>
  <li>Bulk and raw writes <b>skip the entity lifecycle</b> — set ${c('version')} and defaults yourself.</li>
  <li>${c('@EnableMongoAuditing')} fills timestamps; ${c('@Version')} turns silent overwrites into ${c('OptimisticLockingFailureException')} (409).</li>
</ul>
<div style="display:flex;flex-wrap:wrap;gap:8px;font-size:17px">
  ${kw('MongoTransactionManager', 'binds ClientSession to thread')}
  ${kw('TransientTransactionError', 'retry whole tx yourself')}
  ${kw('BigDecimal representation', 'Decimal128 vs String')}
  ${kw('BulkOperations', 'many ops in 1 command')}
  ${kw('Write-concern wait', 'paid per command')}
  ${kw('Auditing', '@CreatedDate / @LastModifiedDate')}
  ${kw('@Version', 'stale ⇒ 409 · null ⇒ insert')}
</div>
${box('Next — Lesson 8.5 · Chapter 8 Lab', `Measure what missing retries really cost under <b>40 concurrent orders</b>, and compare Spring Data MongoDB with Node.js / Mongoose on the lab replica set.`, 'lam')}`,
  },
]);
