/**
 * sb-13-1 — Spring Boot · Chapter 13 · Lesson 13.1 "Spring Cache abstraction" (slide EN, kiểu FU).
 * Nguồn: ngu-canh/bai-web.html (LabFlow · Spring Boot 4.1.2 · Spring Data Redis 4.1.2 · Redis 7 · PostgreSQL 16).
 */
import {
  lamDeck, java, xml, js, term, bang, two, cot, box, steps, icards, iconSvg, layers, flow, kw, vsd, c,
} from './_sb-chung.mjs';

export const deck = {
  key: 'sb-13-1',
  code: 'SB 13.1',
  title: 'Spring Cache abstraction',
  sub: '@Cacheable · proxy traps · keys · Redis',
};

const M_ARR = (id, mau = '#b85a2b') =>
  `<marker id="${id}" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="${mau}"/></marker>`;

/* Slide 3 — Ẩn dụ đời thường: tờ giấy nhớ ở bàn thủ thư (thay ảnh AI vì quota 429). */
const stickyNoteSvg = () => `<svg viewBox="0 0 1110 290" width="1110" height="290" font-family="Arial">
  <defs>${M_ARR('sn1', '#c0392b')}${M_ARR('sn2', '#2f7d4f')}${M_ARR('sn3', '#404040')}</defs>
  <rect x="8" y="8" width="516" height="274" rx="14" fill="#fff7ef" stroke="#e08a1e" stroke-width="3"/>
  <text x="266" y="42" text-anchor="middle" font-size="22" font-weight="800" fill="#b85a2b">Request #1 — Cache MISS (10 min)</text>
  <rect x="26" y="76" width="116" height="88" rx="10" fill="#fff" stroke="#336791" stroke-width="2.5"/>
  <text x="84" y="118" text-anchor="middle" font-size="34">🧑‍🎓</text>
  <text x="84" y="150" text-anchor="middle" font-size="16" font-weight="700" fill="#336791">Student</text>
  <line x1="145" y1="120" x2="188" y2="120" stroke="#c0392b" stroke-width="3" marker-end="url(#sn1)"/>
  <rect x="192" y="76" width="132" height="88" rx="10" fill="#fff" stroke="#e08a1e" stroke-width="2.5"/>
  <text x="258" y="118" text-anchor="middle" font-size="34">👩‍💼</text>
  <text x="258" y="150" text-anchor="middle" font-size="16" font-weight="700" fill="#b85a2b">Librarian</text>
  <line x1="327" y1="120" x2="380" y2="120" stroke="#c0392b" stroke-width="3" marker-end="url(#sn1)"/>
  <text x="353" y="108" text-anchor="middle" font-size="16" font-weight="800" fill="#c0392b">10 min</text>
  <rect x="384" y="76" width="122" height="88" rx="10" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <text x="445" y="118" text-anchor="middle" font-size="34">🗄️</text>
  <text x="445" y="150" text-anchor="middle" font-size="16" font-weight="700" fill="#336791">Archive</text>
  <rect x="34" y="196" width="464" height="64" rx="10" fill="#fff3c4" stroke="#e08a1e" stroke-width="2.5"/>
  <text x="266" y="235" text-anchor="middle" font-size="18" font-weight="700" fill="#7a3d12">Writes the answer on a sticky note on her desk</text>

  <line x1="534" y1="145" x2="574" y2="145" stroke="#404040" stroke-width="4" marker-end="url(#sn3)"/>

  <rect x="586" y="8" width="516" height="274" rx="14" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="3"/>
  <text x="844" y="42" text-anchor="middle" font-size="22" font-weight="800" fill="#1f6b40">Requests #2–#20 — Cache HIT (2 sec)</text>
  <rect x="604" y="76" width="136" height="88" rx="10" fill="#fff" stroke="#336791" stroke-width="2.5"/>
  <text x="672" y="118" text-anchor="middle" font-size="34">👥</text>
  <text x="672" y="150" text-anchor="middle" font-size="16" font-weight="700" fill="#336791">19 students</text>
  <line x1="744" y1="120" x2="798" y2="120" stroke="#2f7d4f" stroke-width="3.5" marker-end="url(#sn2)"/>
  <text x="771" y="108" text-anchor="middle" font-size="16" font-weight="800" fill="#1f6b40">2 sec</text>
  <path d="M804,70 L950,70 L972,92 L972,170 L804,170 Z" fill="#fff3c4" stroke="#e08a1e" stroke-width="3"/>
  <path d="M950,70 L950,92 L972,92" fill="#f6d887" stroke="#e08a1e" stroke-width="2"/>
  <text x="886" y="114" text-anchor="middle" font-size="20" font-weight="800" fill="#b85a2b">Sticky note</text>
  <text x="886" y="144" text-anchor="middle" font-size="17" font-weight="700" fill="#555">= the Cache</text>
  <g opacity=".38">
    <rect x="990" y="76" width="96" height="88" rx="10" fill="#eef4fa" stroke="#336791" stroke-width="2" stroke-dasharray="5 4"/>
    <text x="1038" y="116" text-anchor="middle" font-size="30">🗄️</text>
    <text x="1038" y="148" text-anchor="middle" font-size="16" fill="#555">skipped</text>
  </g>
  <rect x="612" y="196" width="464" height="64" rx="10" fill="#fff" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="844" y="235" text-anchor="middle" font-size="18" font-weight="700" fill="#1f6b40">Instant reply — never walks back to the archive</text>
</svg>`;

/* Slide 4 — Cơ chế @Cacheable qua Spring Proxy (cache-aside). */
const cacheAsideSvg = () => `<svg viewBox="0 0 1110 264" width="1110" height="264" font-family="Arial">
  <defs>${M_ARR('ca1', '#b85a2b')}${M_ARR('ca2', '#1f6b40')}${M_ARR('ca3', '#c0392b')}${M_ARR('ca4', '#336791')}</defs>
  <rect x="6" y="70" width="156" height="90" rx="12" fill="#eef4fa" stroke="#336791" stroke-width="3"/>
  <text x="84" y="107" text-anchor="middle" font-size="20" font-weight="800" fill="#336791">Caller</text>
  <text x="84" y="136" text-anchor="middle" font-size="16" fill="#555">another bean</text>
  <line x1="164" y1="115" x2="226" y2="115" stroke="#b85a2b" stroke-width="3" marker-end="url(#ca1)"/>

  <rect x="230" y="10" width="444" height="178" rx="14" fill="#fffaf5" stroke="#e08a1e" stroke-width="3" stroke-dasharray="8 5"/>
  <text x="452" y="38" text-anchor="middle" font-size="20" font-weight="800" fill="#b85a2b">Spring Proxy (@Cacheable)</text>
  <rect x="248" y="58" width="174" height="114" rx="10" fill="#fff" stroke="#e08a1e" stroke-width="2.5"/>
  <text x="335" y="92" text-anchor="middle" font-size="18" font-weight="800" fill="#b85a2b">1. Build key</text>
  <text x="335" y="120" text-anchor="middle" font-size="16" fill="#555">args / SimpleKey</text>
  <text x="335" y="144" text-anchor="middle" font-size="16" fill="#555">or SpEL key</text>
  <line x1="424" y1="115" x2="462" y2="115" stroke="#b85a2b" stroke-width="3" marker-end="url(#ca1)"/>
  <rect x="466" y="58" width="190" height="114" rx="10" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <text x="561" y="92" text-anchor="middle" font-size="18" font-weight="800" fill="#336791">2. Look up</text>
  <text x="561" y="120" text-anchor="middle" font-size="16" font-family="Menlo,monospace" fill="#245077">cacheNames</text>
  <text x="561" y="144" text-anchor="middle" font-size="16" fill="#555">via CacheManager</text>

  <path d="M561,174 L561,218 L84,218 L84,164" fill="none" stroke="#1f6b40" stroke-width="3.5" marker-end="url(#ca2)"/>
  <text x="322" y="246" text-anchor="middle" font-size="17" font-weight="800" fill="#1f6b40">3a. HIT → return stored value (method NOT called!)</text>

  <line x1="658" y1="115" x2="736" y2="115" stroke="#c0392b" stroke-width="3.5" marker-end="url(#ca3)"/>
  <text x="706" y="102" text-anchor="middle" font-size="16" font-weight="800" fill="#c0392b">MISS</text>

  <rect x="740" y="58" width="176" height="114" rx="10" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="3"/>
  <text x="828" y="92" text-anchor="middle" font-size="18" font-weight="800" fill="#1f6b40">3b. Target</text>
  <text x="828" y="120" text-anchor="middle" font-size="16" fill="#555">runs your</text>
  <text x="828" y="144" text-anchor="middle" font-size="16" fill="#555">real method</text>
  <line x1="918" y1="115" x2="960" y2="115" stroke="#336791" stroke-width="3" marker-end="url(#ca4)"/>
  <rect x="964" y="66" width="138" height="98" rx="10" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <text x="1033" y="106" text-anchor="middle" font-size="18" font-weight="800" fill="#336791">Database</text>
  <text x="1033" y="136" text-anchor="middle" font-size="16" fill="#555">2M rows</text>

  <path d="M828,174 L828,218 L602,218 L602,176" fill="none" stroke="#336791" stroke-width="3" stroke-dasharray="6 4" marker-end="url(#ca4)"/>
  <text x="854" y="246" text-anchor="middle" font-size="16" font-weight="700" fill="#245077">4. store result (unless says no) &amp; return</text>
</svg>`;

/* Slide 8 — Biểu đồ thanh tỉ lệ độ trễ thực đo (lần 2–5). */
const benchBarsSvg = () => `<svg viewBox="0 0 1110 198" width="1110" height="198" font-family="Arial">
  <text x="234" y="22" font-size="17" font-weight="700" fill="#666">Steady-state latency (requests 2–5 · measured on LabFlow)</text>
  <text x="8" y="68" font-size="20" font-weight="800" fill="#c0392b">none (no cache)</text>
  <rect x="234" y="40" width="530" height="40" rx="6" fill="#c0392b"/>
  <text x="250" y="67" font-size="18" font-weight="700" fill="#fff">68.4 – 76.8 ms</text>
  <text x="778" y="67" font-size="18" font-weight="700" fill="#c0392b">5 real DB scans (2M rows each)</text>

  <text x="8" y="122" font-size="20" font-weight="800" fill="#1f6b40">simple (JVM map)</text>
  <rect x="234" y="94" width="84" height="40" rx="6" fill="#2f7d4f"/>
  <text x="332" y="121" font-size="18" font-weight="700" fill="#1f6b40">6.3 – 12.0 ms · 1 DB scan (mostly HTTP + JSON)</text>

  <text x="8" y="176" font-size="20" font-weight="800" fill="#336791">redis (shared)</text>
  <rect x="234" y="148" width="154" height="40" rx="6" fill="#336791"/>
  <text x="402" y="175" font-size="18" font-weight="700" fill="#336791">7.2 – 27.8 ms · 1 DB scan (1 network hop + JSON)</text>
</svg>`;

/* Slide 9 — Bẫy 1: Tự gọi (this) vs gọi qua bean khác. */
const selfCallSvg = () => `<svg viewBox="0 0 1110 192" width="1110" height="192" font-family="Arial">
  <defs>${M_ARR('sc1', '#c0392b')}${M_ARR('sc2', '#1f6b40')}</defs>
  <rect x="6" y="6" width="538" height="180" rx="14" fill="#fdf0ee" stroke="#c0392b" stroke-width="3"/>
  <text x="275" y="34" text-anchor="middle" font-size="20" font-weight="800" fill="#b0281a">✗ Self-invocation: proxy is bypassed</text>
  <rect x="34" y="46" width="482" height="126" rx="12" fill="#fff" stroke="#e08a1e" stroke-width="2.5" stroke-dasharray="7 5"/>
  <text x="50" y="68" font-size="16" font-weight="700" fill="#b85a2b">Spring Proxy (skipped on internal call!)</text>
  <rect x="54" y="80" width="442" height="80" rx="10" fill="#fff7ef" stroke="#c0392b" stroke-width="2"/>
  <rect x="70" y="95" width="140" height="50" rx="8" fill="#fff" stroke="#c0392b" stroke-width="2"/>
  <text x="140" y="127" text-anchor="middle" font-size="17" font-family="Menlo,monospace" font-weight="700" fill="#333">baoCao()</text>
  <line x1="214" y1="120" x2="314" y2="120" stroke="#c0392b" stroke-width="3.5" marker-end="url(#sc1)"/>
  <text x="264" y="110" text-anchor="middle" font-size="16" font-family="Menlo,monospace" font-weight="800" fill="#c0392b">this::</text>
  <rect x="320" y="95" width="160" height="50" rx="8" fill="#fff" stroke="#c0392b" stroke-width="2"/>
  <text x="400" y="127" text-anchor="middle" font-size="17" font-family="Menlo,monospace" font-weight="700" fill="#333">theoPhong()</text>

  <rect x="566" y="6" width="538" height="180" rx="14" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="3"/>
  <text x="835" y="34" text-anchor="middle" font-size="20" font-weight="800" fill="#1f6b40">✓ External bean: goes through proxy</text>
  <rect x="584" y="74" width="160" height="78" rx="10" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <text x="664" y="106" text-anchor="middle" font-size="17" font-weight="800" fill="#336791">BaoCaoService</text>
  <text x="664" y="134" text-anchor="middle" font-size="16" font-family="Menlo,monospace" fill="#555">baoCao()</text>
  <line x1="746" y1="113" x2="798" y2="113" stroke="#1f6b40" stroke-width="3.5" marker-end="url(#sc2)"/>
  <rect x="802" y="60" width="124" height="106" rx="10" fill="#fff3c4" stroke="#e08a1e" stroke-width="3"/>
  <text x="864" y="104" text-anchor="middle" font-size="19" font-weight="800" fill="#b85a2b">Proxy</text>
  <text x="864" y="134" text-anchor="middle" font-size="16" font-weight="700" fill="#1f6b40">cache ✓</text>
  <line x1="928" y1="113" x2="962" y2="113" stroke="#1f6b40" stroke-width="3.5" marker-end="url(#sc2)"/>
  <rect x="966" y="74" width="124" height="78" rx="10" fill="#fff" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="1028" y="106" text-anchor="middle" font-size="17" font-weight="800" fill="#1f6b40">Target</text>
  <text x="1028" y="134" text-anchor="middle" font-size="16" font-family="Menlo,monospace" fill="#555">theoPhong</text>
</svg>`;

/* Slide 11 — Vòng đời condition / lookup / method / unless. */
const lifecycleSvg = () => `<svg viewBox="0 0 1110 170" width="1110" height="170" font-family="Arial">
  <defs>${M_ARR('lc1', '#b85a2b')}</defs>
  <rect x="6" y="14" width="242" height="110" rx="12" fill="#fff7ef" stroke="#e08a1e" stroke-width="3"/>
  <text x="127" y="48" text-anchor="middle" font-size="19" font-weight="800" fill="#b85a2b">1. condition</text>
  <text x="127" y="78" text-anchor="middle" font-size="16" fill="#404040">BEFORE call (args only)</text>
  <text x="127" y="104" text-anchor="middle" font-size="16" font-weight="700" fill="#c0392b">false ⇒ no read, no write</text>
  <line x1="250" y1="69" x2="284" y2="69" stroke="#b85a2b" stroke-width="3" marker-end="url(#lc1)"/>

  <rect x="288" y="14" width="256" height="110" rx="12" fill="#eef4fa" stroke="#336791" stroke-width="3"/>
  <text x="416" y="48" text-anchor="middle" font-size="19" font-weight="800" fill="#336791">2. Cache lookup</text>
  <text x="416" y="78" text-anchor="middle" font-size="16" fill="#404040">@Cacheable: hit → return</text>
  <text x="416" y="104" text-anchor="middle" font-size="16" fill="#555">@CachePut: skips lookup</text>
  <line x1="546" y1="69" x2="580" y2="69" stroke="#b85a2b" stroke-width="3" marker-end="url(#lc1)"/>

  <rect x="584" y="14" width="228" height="110" rx="12" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="3"/>
  <text x="698" y="48" text-anchor="middle" font-size="19" font-weight="800" fill="#1f6b40">3. Run method</text>
  <text x="698" y="78" text-anchor="middle" font-size="16" fill="#404040">produces #result</text>
  <text x="698" y="104" text-anchor="middle" font-size="16" fill="#555">@CacheEvict: deletes key</text>
  <line x1="814" y1="69" x2="848" y2="69" stroke="#b85a2b" stroke-width="3" marker-end="url(#lc1)"/>

  <rect x="852" y="14" width="252" height="110" rx="12" fill="#fff7ef" stroke="#b85a2b" stroke-width="3"/>
  <text x="978" y="48" text-anchor="middle" font-size="19" font-weight="800" fill="#b85a2b">4. unless &amp; store</text>
  <text x="978" y="78" text-anchor="middle" font-size="16" fill="#404040">AFTER call (sees #result)</text>
  <text x="978" y="104" text-anchor="middle" font-size="16" font-weight="700" fill="#c0392b">true ⇒ do NOT store</text>

  <text x="555" y="158" text-anchor="middle" font-size="17" font-weight="700" fill="#404040">condition runs before lookup (skips read &amp; write) · unless runs after method (still reads cache on hit)</text>
</svg>`;

/* Slide 13 — Bẫy 2: Hai phương thức dùng chung tên cache "lab". */
const collisionSvg = () => `<svg viewBox="0 0 1110 200" width="1110" height="200" font-family="Arial">
  <defs>${M_ARR('co1', '#336791')}${M_ARR('co2', '#c0392b')}</defs>
  <rect x="8" y="10" width="326" height="78" rx="10" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <text x="171" y="42" text-anchor="middle" font-size="18" font-weight="800" fill="#336791">LabCatalogImpl.timTheoMa</text>
  <text x="171" y="70" text-anchor="middle" font-size="16" fill="#404040">returns LabInfo · cache = "lab"</text>

  <rect x="8" y="112" width="326" height="78" rx="10" fill="#fdf0ee" stroke="#c0392b" stroke-width="2.5"/>
  <text x="171" y="144" text-anchor="middle" font-size="18" font-weight="800" fill="#b0281a">TrungTenCache.soCho</text>
  <text x="171" y="172" text-anchor="middle" font-size="16" fill="#404040">returns Integer · cache = "lab"</text>

  <path d="M336,49 L404,84" fill="none" stroke="#336791" stroke-width="3" marker-end="url(#co1)"/>
  <path d="M336,151 L404,116" fill="none" stroke="#c0392b" stroke-width="3" marker-end="url(#co2)"/>

  <rect x="410" y="34" width="296" height="132" rx="12" fill="#fff7ef" stroke="#e08a1e" stroke-width="3"/>
  <text x="558" y="66" text-anchor="middle" font-size="19" font-weight="800" fill="#b85a2b">Same Redis key!</text>
  <text x="558" y="98" text-anchor="middle" font-size="17" font-family="Menlo,monospace" font-weight="700" fill="#262626">labflow::lab::HW-04</text>
  <text x="558" y="126" text-anchor="middle" font-size="16" fill="#555">stores Object: LabInfo OR 20</text>
  <text x="558" y="152" text-anchor="middle" font-size="16" font-weight="700" fill="#c0392b">no compile-time check!</text>

  <line x1="708" y1="100" x2="758" y2="100" stroke="#c0392b" stroke-width="3.5" marker-end="url(#co2)"/>

  <rect x="764" y="18" width="338" height="164" rx="12" fill="#fdf0ee" stroke="#c0392b" stroke-width="3"/>
  <text x="933" y="52" text-anchor="middle" font-size="20" font-weight="800" fill="#b0281a">ClassCastException (500)</text>
  <text x="933" y="86" text-anchor="middle" font-size="16" fill="#333">LabInfo first → soCho() crashes</text>
  <text x="933" y="114" text-anchor="middle" font-size="16" fill="#333">20 first → public /api/v1/labs/HW-04</text>
  <text x="933" y="142" text-anchor="middle" font-size="16" font-weight="800" fill="#c0392b">returns 500 to ALL users for 10 min</text>
</svg>`;

/* Slide 14 — Bẫy 3: 300 mã ngẫu nhiên vs unless = "#result == null". */
const junkKeysSvg = () => `<svg viewBox="0 0 1110 192" width="1110" height="192" font-family="Arial">
  <defs>${M_ARR('jk1', '#c0392b')}${M_ARR('jk2', '#1f6b40')}</defs>
  <rect x="8" y="48" width="212" height="96" rx="12" fill="#fff7ef" stroke="#e08a1e" stroke-width="3"/>
  <text x="114" y="88" text-anchor="middle" font-size="19" font-weight="800" fill="#b85a2b">300 random URLs</text>
  <text x="114" y="118" text-anchor="middle" font-size="17" font-family="Menlo,monospace" fill="#404040">X$RANDOM$i</text>

  <path d="M222,78 L286,48" fill="none" stroke="#c0392b" stroke-width="3.5" marker-end="url(#jk1)"/>
  <path d="M222,114 L286,144" fill="none" stroke="#1f6b40" stroke-width="3.5" marker-end="url(#jk2)"/>

  <rect x="292" y="8" width="810" height="80" rx="12" fill="#fdf0ee" stroke="#c0392b" stroke-width="3"/>
  <text x="312" y="40" font-size="19" font-weight="800" fill="#b0281a">✗ /thong-ke/{code} (no unless)  →  300 full DB scans + ~300 junk keys</text>
  <text x="312" y="70" font-size="17" fill="#404040">Redis dbsize: 11 → 307 (1.45M) · under maxmemory 64mb + allkeys-lru, junk evicts hot keys!</text>

  <rect x="292" y="104" width="810" height="80" rx="12" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="3"/>
  <text x="312" y="136" font-size="19" font-weight="800" fill="#1f6b40">✓ /labs/{code} (unless = "#result == null")  →  404 NOT_FOUND</text>
  <text x="312" y="166" font-size="17" fill="#404040">Redis dbsize stays 307 · 0 junk keys added · Spring unwraps Optional&lt;LabInfo&gt;</text>
</svg>`;

/* Slide 15 — Góc hacker: Steam 2015 / An & Bình trong LabFlow. */
const steamLeakSvg = () => `<svg viewBox="0 0 1110 222" width="1110" height="222" font-family="Arial">
  <defs>${M_ARR('st1', '#c0392b')}${M_ARR('st2', '#1f6b40')}${M_ARR('st3', '#336791')}</defs>
  <rect x="6" y="6" width="538" height="210" rx="14" fill="#fdf0ee" stroke="#c0392b" stroke-width="3"/>
  <text x="275" y="34" text-anchor="middle" font-size="19" font-weight="800" fill="#b0281a">✗ key = "#size" (user missing from key)</text>
  <rect x="24" y="52" width="142" height="50" rx="8" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <text x="95" y="83" text-anchor="middle" font-size="17" font-weight="700" fill="#336791">An (uid=3)</text>
  <line x1="168" y1="77" x2="246" y2="88" stroke="#c0392b" stroke-width="3" marker-end="url(#st1)"/>
  <rect x="24" y="118" width="142" height="50" rx="8" fill="#fff7ef" stroke="#e08a1e" stroke-width="2.5"/>
  <text x="95" y="149" text-anchor="middle" font-size="17" font-weight="700" fill="#b85a2b">Bình (uid=2)</text>
  <line x1="168" y1="143" x2="246" y2="128" stroke="#c0392b" stroke-width="3" marker-end="url(#st1)"/>
  <text x="206" y="115" text-anchor="middle" font-size="16" font-weight="700" fill="#555">size=3</text>
  <rect x="252" y="54" width="274" height="114" rx="10" fill="#fff" stroke="#c0392b" stroke-width="2.5"/>
  <text x="389" y="84" text-anchor="middle" font-size="17" font-family="Menlo,monospace" font-weight="800" fill="#b0281a">labflow::lichSai::3</text>
  <text x="389" y="116" text-anchor="middle" font-size="16" fill="#333">"Do an IoT nhom 3"</text>
  <text x="389" y="146" text-anchor="middle" font-size="16" font-weight="700" fill="#c0392b">(An's private booking)</text>
  <text x="275" y="200" text-anchor="middle" font-size="17" font-weight="800" fill="#b0281a">Bình hits An's key → sees An's booking!</text>

  <rect x="566" y="6" width="538" height="210" rx="14" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="3"/>
  <text x="835" y="34" text-anchor="middle" font-size="19" font-weight="800" fill="#1f6b40">✓ uid as method parameter → SimpleKey [uid, size]</text>
  <rect x="584" y="52" width="136" height="52" rx="8" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <text x="652" y="84" text-anchor="middle" font-size="17" font-weight="700" fill="#336791">An (uid=3)</text>
  <line x1="722" y1="78" x2="770" y2="78" stroke="#1f6b40" stroke-width="3" marker-end="url(#st2)"/>
  <rect x="774" y="48" width="314" height="58" rx="8" fill="#fff" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="931" y="72" text-anchor="middle" font-size="16" font-family="Menlo,monospace" font-weight="800" fill="#1f6b40">SimpleKey [3, 3]</text>
  <text x="931" y="96" text-anchor="middle" font-size="16" fill="#333">"Do an IoT nhom 3"</text>

  <rect x="584" y="120" width="136" height="52" rx="8" fill="#fff7ef" stroke="#e08a1e" stroke-width="2.5"/>
  <text x="652" y="152" text-anchor="middle" font-size="17" font-weight="700" fill="#b85a2b">Bình (uid=2)</text>
  <line x1="722" y1="146" x2="770" y2="146" stroke="#336791" stroke-width="3" marker-end="url(#st3)"/>
  <rect x="774" y="116" width="314" height="58" rx="8" fill="#fff" stroke="#336791" stroke-width="2.5"/>
  <text x="931" y="140" text-anchor="middle" font-size="16" font-family="Menlo,monospace" font-weight="800" fill="#336791">SimpleKey [2, 3]</text>
  <text x="931" y="164" text-anchor="middle" font-size="16" fill="#333">"Phong van thuc tap"</text>

  <text x="835" y="202" text-anchor="middle" font-size="17" font-weight="800" fill="#1f6b40">Each user gets their own isolated cache entry ✓</text>
</svg>`;

const icAlert = iconSvg('<path d="M10.3 3.9L1.8 18a2 2 0 0 0 1.7 3h17a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0z"/><line x1="12" y1="9" x2="12" y2="13"/><line x1="12" y1="17" x2="12.01" y2="17"/>', '#c0392b', 40);
const icClock = iconSvg('<circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/>', '#e08a1e', 40);
const icUsers = iconSvg('<path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/>', '#336791', 40);

export const slides = lamDeck({ chuong: 'Chapter 13 — Caching with Redis', bai: '13.1' }, [
  /* 1 — Cover */
  {
    cover: true,
    t: 'Spring Cache<br>abstraction',
    sub: '@Cacheable, proxies, keys &amp; Redis —<br>and five traps that really happened.',
  },

  /* 2 — Learning goals */
  {
    t: 'What you will get from this lesson',
    to: true,
    giua: true,
    body: `
<ul>
  <li>How ${c('@Cacheable')} actually works: a <b>Spring proxy</b>, a <b>key</b>, a <b>cache name</b>, and a pluggable ${c('CacheManager')}</li>
  <li><b>Real measurements</b> on a 2-million-row scan: no cache vs in-memory (${c('simple')}) vs <b>Redis</b></li>
  <li>Controlling the cache with ${c('@CacheEvict')}, ${c('@CachePut')}, ${c('condition')} and ${c('unless')}</li>
  <li><b>Five real traps</b>: self-invocation, CGLIB ${c('null')} field, shared cache name, junk keys, and per-user data leaks</li>
  <li>What to cache in <b>LabFlow</b>, how Node.js compares, and classic interview questions</li>
</ul>
${box('Measured for real', 'Every command and output in this deck ran on <b>LabFlow</b> (Spring Boot 4.1.2, Spring Data Redis 4.1.2) + Redis 7 + PostgreSQL 16.', 'lam')}`,
  },

  /* 3 — Everyday picture first */
  {
    t: 'Everyday picture first: a sticky note on the desk',
    body: `
${stickyNoteSvg()}
<p style="font-size:22px;margin:0">A campus librarian is asked <i>“how many times was Lab IoT used this year?”</i> twenty times a day. First time: <b>10 minutes</b> in the archive, then she sticks the answer on her desk. Next nineteen times: <b>2 seconds</b>.</p>
${box('Every cache bug is already in this picture', 'The note can go <b>stale</b> · she can overwrite the <b>wrong note</b> · one “this year” note can mix <b>two different years</b> · sticking a note for every silly question buries her desk in <b>junk</b>.', '')}`,
  },

  /* 4 — How @Cacheable works */
  {
    t: 'How @Cacheable works: proxy & cache-aside',
    body: `
${cacheAsideSvg()}
${two(
  box('Cache-aside, written for you', `Spring does not rewrite your method. It wraps the bean in a <b>proxy</b> (Chapter 3) that intercepts calls from <i>other beans</i>, checks the cache first, and only runs your method on a miss.`, 'lam'),
  box('Default cache key rules', `<b>0 args</b> → ${c('SimpleKey.EMPTY')}<br><b>1 arg</b> → the argument itself<br><b>2+ args</b> → ${c('SimpleKey [a, b]')}<br>Or write SpEL: ${c('key = "#code"')}`, 'xanh'),
)}`,
  },

  /* 5 — CacheManager abstraction & dependencies */
  {
    t: 'One abstraction, pluggable storage (CacheManager)',
    body: `
${layers([
  { t: 'Your @Service', s: '@Cacheable("thongKe")', mau: '#2f7d4f', ben: 'never imports Redis or Caffeine' },
  { t: 'CacheManager', s: 'finds caches by name', mau: '#e08a1e', ben: 'swap backend in 1 config line' },
  { t: 'Storage Engine', s: 'ConcurrentMap · Redis · Caffeine', mau: '#336791', ben: 'spring.cache.type = none | simple | redis' },
], { bh: 54, gap: 20, fs: 22, mui: ['delegates to', 'reads / writes'] })}
${xml(`<!-- pom.xml: two starters bring Spring Cache + Redis -->
<dependency>
  <groupId>org.springframework.boot</groupId> <artifactId>spring-boot-starter-cache</artifactId>
</dependency>
<dependency>
  <groupId>org.springframework.boot</groupId> <artifactId>spring-boot-starter-data-redis</artifactId>
</dependency>`, { sm: true })}
${box('Why the abstraction matters', `Start with ${c('ConcurrentMapCacheManager')} (an in-JVM map) or switch to ${c('RedisCacheManager')} or Caffeine without touching a single line of service code.`, 'lam')}`,
  },

  /* 6 — Benchmark target: ThongKeService */
  {
    t: 'The experiment: a 2-million-row table scan',
    body: `
${java(`@Service @Profile("c13") public class ThongKeService {
    private final AtomicInteger dem = new AtomicInteger(); // real DB queries
    public int soLan() { return dem.get(); }               // read via method!
    ThongKe tinh(String code) {
        int lan = dem.incrementAndGet();
        log.info("TÍNH thống kê {} — truy vấn thật lần {}", code, lan);
        return db.queryForObject("select count(*), coalesce(sum(phut),0), "
            + "coalesce(avg(phut),0) from su_dung where lab_code = ?", …, code);
    }
    @Cacheable(cacheNames = "thongKe", key = "#code")
    public ThongKe theoPhong(String code) { return tinh(code); }
    @Cacheable(cacheNames = "thongKeSync", key = "#code", sync = true)
    public ThongKe theoPhongSync(String code) { return tinh(code); }
}`, { sm: true, hl: [2, 3, 10, 11] })}
${box('Controlled setup', `Table ${c('su_dung')} has <b>2,000,000 rows</b> and intentionally <b>no index</b>. ${c('dem')} counts real DB hits so we can prove when the method body actually executed.`, 'lam')}`,
  },

  /* 7 — Real benchmark outputs: none vs simple vs Redis */
  {
    t: 'Measure first: same code, three cache configs',
    body: `
${two(
  term(`# A. spring.cache.type=none (no cache)
$ lan 5 $API/api/v1/demo13/thong-ke/IOT-01
thời gian (ms): 244.1 74.6 68.4 76.7 76.8
$ dem
{"truyVanThongKe":5,"cauSqlHibernate":1}

# B. spring.cache.type=simple (JVM map)
$ lan 5 $API/api/v1/demo13/thong-ke/IOT-01
thời gian (ms): 219.4 12.0 11.5 6.3 6.8
$ dem
{"truyVanThongKe":1,"cauSqlHibernate":1}`, { sm: true, hl: [3, 5, 9, 11], title: 'none vs simple (JVM memory)' }),
  term(`# C. Redis (LabFlow default) — same code
$ lan 5 $API/api/v1/demo13/thong-ke/IOT-01
thời gian (ms): 595.3 27.8 8.0 12.2 7.2
$ dem
{"truyVanThongKe":1,"cauSqlHibernate":1}
$ redis-cli keys '*'
labflow::thongKe::IOT-01
$ redis-cli ttl labflow::thongKe::IOT-01
30
$ docker logs labflow | grep -o 'TÍNH.*'
TÍNH thống kê IOT-01 — truy vấn thật lần 1`, { sm: true, hl: [3, 7, 11], title: 'Redis + keys + log' }),
)}
${box('On a cache hit, your method body NEVER runs', 'Only <b>one</b> "TÍNH" log line appeared for 5 requests. Anything placed inside the method — logging, auditing, or a permission check — is <b>skipped on hits</b>.', 'do2')}`,
  },

  /* 8 — Reading the numbers */
  {
    t: 'Reading the numbers: none vs memory vs Redis',
    body: `
${benchBarsSvg()}
${bang(['Config', 'Real DB scans', 'Shared by instances?', 'Survives restart?', 'Trade-off'], [
  [c('none'), '<span class="do">5</span> (every call)', '—', '—', 'Baseline — every hit scans 2M rows'],
  [c('simple'), '<span class="xanh">1</span>', 'No (1 JVM)', 'No', 'Fastest (6–12 ms), local only'],
  [c('redis'), '<span class="xanh">1</span>', '<span class="xanh">Yes</span>', '<span class="xanh">Yes</span>', '1 network hop + JSON decode (Ch 13.2)'],
], { crit: true, co: 19 })}
${box('Never benchmark one request', 'Request #1 of a fresh JVM was 219–595 ms (class loading, JIT, connection warm-up). Measure steady-state requests and read the <b>shape</b>, not decimals.', 'lam')}`,
  },

  /* 9 — Trap 1: Self-invocation */
  {
    t: 'Trap 1: calling yourself bypasses the proxy',
    body: `
${selfCallSvg()}
${vsd(
  java(`// Inside ThongKeService (SAME bean)
public List<ThongKe> baoCao(List<String> cs) {
  return cs.stream().map(this::theoPhong)
           .toList();
}`, { sm: true, hl: [3] }),
  java(`@Service class BaoCaoService {
  private final ThongKeService thongKe;
  List<ThongKe> baoCao(List<String> cs) {
    return cs.stream().map(thongKe::theoPhong).toList();
  }
}`, { sm: true, hl: [4] }),
  '✗ Wrong — this::theoPhong skips proxy',
  '✓ Right — call through another bean',
)}
<p style="font-size:20px;margin:0">Same rule as ${c('@Transactional')} (Ch 7): proxy annotations only run on <b>external calls</b>. Alternatives: ${c('@Lazy')} self-injection or ${c('@EnableCaching(mode = ASPECTJ)')}.</p>`,
  },

  /* 10 — Trap 1 proven + CGLIB null field trap */
  {
    t: 'Trap 1 proven — plus the CGLIB null field trap',
    body: `
${term(`# Self-call (this::theoPhong): 3 real queries, then 6 — ZERO keys in Redis!
$ curl -s "$API/api/v1/demo13/bao-cao-tu-goi?codes=IOT-01,NET-02,AI-03" | jq -c '[.[].code]'; dem
["IOT-01","NET-02","AI-03"]   →   {"truyVanThat":3}   (2nd call: {"truyVanThat":6})
$ redis-cli keys 'labflow::thongKe::*'
(empty)

# Fixed via BaoCaoService: 3 real queries, 2nd call stays 3 — 3 keys in Redis!
$ curl -s "$API/api/v1/demo13/bao-cao?codes=IOT-01,NET-02,AI-03" | jq -c '[.[].code]'; dem
["IOT-01","NET-02","AI-03"]   →   {"truyVanThat":3}   (2nd call: {"truyVanThat":3})
$ redis-cli keys 'labflow::thongKe::*'  →  labflow::thongKe::{NET-02, IOT-01, AI-03}`, { sm: true, hl: [3, 5, 9, 10], title: 'self-invocation vs external bean (real run)' })}
${two(
  term(`$ curl -s $API/api/v1/demo13/dem   # reading field thongKe.dem
{"status":500,"code":"INTERNAL", …}
$ docker logs labflow | grep NullPointer
java.lang.NullPointerException: Cannot invoke
  "…AtomicInteger.get()" because "this.thongKe.dem" is null`, { sm: true, hl: [4, 5], title: 'CGLIB subclass proxy field = null' }),
  box('Proxy trap #2: CGLIB fields are null', `No interface ⇒ Spring creates a <b>CGLIB subclass proxy</b> whose own fields are never initialized. Never read another bean's field directly — call a method (${c('thongKe.soLan()')}).`, 'do2'),
  'r64',
)}`,
  },

  /* 11 — @CacheEvict, @CachePut, condition, unless */
  {
    t: '@CacheEvict, @CachePut, condition and unless',
    body: `
${lifecycleSvg()}
${bang(['Tool', 'When it runs', 'What it does', 'Watch out'], [
  [c('@CacheEvict'), 'After call (default)', 'Deletes 1 key (or whole cache with ' + c('allEntries=true') + ')', c('allEntries=true') + ' scans & deletes in Redis — expensive'],
  [c('@CachePut'), 'Always runs method', 'Executes method & overwrites key with result', 'Never combine with ' + c('@Cacheable') + ' on same method'],
  [c('condition'), '<b>Before</b> call', 'Evaluates arguments only; false = bypass cache', 'Skips <b>both</b> reading and writing the cache'],
  [c('unless'), '<b>After</b> call', 'Can inspect ' + c('#result') + '; true = skip storing', 'Still <b>reads</b> cache on hit (unlike ' + c('condition') + ')'],
], { crit: true, co: 19 })}`,
  },

  /* 12 — @CacheEvict & @CachePut in action */
  {
    t: '@CacheEvict and @CachePut in action',
    body: `
${two(
  term(`$ curl …/thong-ke/HW-04 | jq -r .tinhLuc
2026-11-24T12:24:06.166194100Z
$ curl …/thong-ke/HW-04 | jq -r .tinhLuc
2026-11-24T12:24:06.166194100Z
$ curl -X DELETE …/thong-ke/HW-04
200
$ curl …/thong-ke/HW-04 | jq -r .tinhLuc
2026-11-24T12:24:06.297361277Z
$ curl -X PUT …/thong-ke/HW-04 | jq -r .tinhLuc
2026-11-24T12:24:06.378751783Z
$ curl …/thong-ke/HW-04 | jq -r .tinhLuc
2026-11-24T12:24:06.378751783Z
$ dem
{"truyVanThat":6}`, { sm: true, hl: [2, 4, 8, 10, 12], title: 'timestamps prove hit, evict & put' }),
  cot(
    java(`@CacheEvict(cacheNames="thongKe", key="#code")
public void quen(String code) { }

@CachePut(cacheNames="thongKe", key="#code")
public ThongKe tinhLai(String code) {
    return tinh(code);
}`, { sm: true, hl: [1, 4] }),
    steps([
      '<b>GET × 2</b>: same timestamp (<code class="i" style="white-space:nowrap">.166…Z</code>) — cache hit',
      '<b>DELETE</b> (<code class="i">@CacheEvict</code>): removes key → next GET recomputes (<code class="i" style="white-space:nowrap">.297…Z</code>)',
      '<b>PUT</b> (<code class="i">@CachePut</code>): runs &amp; overwrites (<code class="i" style="white-space:nowrap">.378…Z</code>) → next GET returns PUT’s exact value',
      'Counter rose 3 → <b>6</b>: 3 real queries for 6 calls',
    ]),
  ),
)}`,
  },

  /* 13 — Trap 2: Shared cache name */
  {
    t: 'Trap 2: two methods sharing one cache name',
    body: `
${collisionSvg()}
${two(
  cot(
    java(`@Service @Profile("c13")
class TrungTenCache {
  @Cacheable(cacheNames="lab", key="#code")
  public Integer soCho(String code) {
    return db.queryForObject(…, Integer.class, code);
  }
}`, { sm: true, hl: [3, 4] }),
    box('Rule: 1 cache name = 1 value type', `Name caches after what they hold (${c('lab')}, ${c('labCapacity')}). One module owns each cache name.`, 'xanh'),
  ),
  term(`$ curl -s $API/api/v1/demo13/so-cho/HW-04
20
$ redis-cli get labflow::lab::HW-04
20
$ curl -s …/api/v1/labs/HW-04 | jq -c '{status,code}'
{"status":500,"code":"INTERNAL"}
$ docker logs labflow | grep ClassCastException
java.lang.ClassCastException: class java.lang.Integer
  cannot be cast to class vn.labflow.catalog.LabInfo`, { sm: true, hl: [6, 8, 9], title: 'public endpoint broken for 10 min' }),
)}`,
  },

  /* 14 — Trap 3: Caching "not found" */
  {
    t: 'Trap 3: caching "not found" fills Redis with junk',
    body: `
${junkKeysSvg()}
${two(
  term(`# 300 random codes → /thong-ke (no unless)
$ redis-cli dbsize
11
$ for i in $(seq 300); do curl …/X$RANDOM$i; done
{"truyVanThat":300}
$ redis-cli dbsize
307
$ redis-cli info memory | grep used_memory_human
used_memory_human:1.45M
# Same 300 random codes → /labs/{code} (unless)
{"status":404,"code":"NOT_FOUND"}  # dbsize: 307`, { sm: true, hl: [5, 7, 11], title: '300 random codes: with vs without unless' }),
  cot(
    java(`// Spring unwraps Optional: #result = LabInfo | null
@Cacheable(cacheNames = "lab", key = "#code",
           unless = "#result == null")
public Optional<LabInfo> timTheoMa(String code) {
  return labs.findByCode(code).map(Lab::info);
}`, { sm: true, hl: [3] }),
    box('About negative caching', `Caching “not found” needs a short TTL + validated input — else 3M fake URLs evict real keys under ${c('allkeys-lru')}.`, 'lam'),
  ),
)}`,
  },

  /* 15 — Hacker corner: Steam Christmas 2015 */
  {
    t: 'Hacker corner — Steam, Christmas Day 2015',
    body: `
${icards([
  [icAlert, '25 Dec 2015', 'A DDoS attack spiked Steam Store traffic by <b>~2,000%</b>; Valve changed caching config under load.'],
  [icClock, '~90 minutes', 'Pages containing personal data were served from cache to the <b>wrong users</b>.'],
  [icUsers, '~34,000 users', 'Saw other users’ account pages, libraries &amp; purchase details; Valve took the store offline.'],
], 3, { fs: 18 })}
${steamLeakSvg()}
${box('Core mistake in one line', 'Caching a per-user response <b>without the user identity in the cache key</b> — easy to reproduce in a single Spring annotation.', 'do2')}`,
  },

  /* 16 — Reproducing & fixing Steam in Spring */
  {
    t: 'Reproducing & fixing the Steam bug in Spring',
    body: `
${vsd(
  java(`// WRONG: user read from SecurityContext inside!
@Cacheable(cacheNames="lichSai", key="#size")
public List<String> sai(int size) {
    Jwt jwt = (Jwt) SecurityContextHolder…;
    return doc(jwt.getClaim("uid"), size);
}`, { sm: true, hl: [2, 4] }),
  java(`// RIGHT: uid is a parameter → SimpleKey [uid, size]
@Cacheable(cacheNames = "lichDung")
public List<String> dung(long uid, int size) {
    return doc(uid, size);
}`, { sm: true, hl: [2, 3] }),
  '✗ Wrong — key only has #size',
  '✓ Right — uid is a parameter & part of key',
)}
${two(
  term(`# lich-sai: An asks first, Bình gets An's booking!
$ curl -H "Authorization: Bearer $AN" …/lich-sai?size=3
["1 2026-11-26 09:00:00 Do an IoT nhom 3"]
$ curl -H "Authorization: Bearer $BINH" …/lich-sai?size=3
["1 2026-11-26 09:00:00 Do an IoT nhom 3"]  # lichSai::3

# lich-dung: SimpleKey [3, 3] and SimpleKey [2, 3]
An   → ["1 2026-11-26 09:00:00 Do an IoT nhom 3"]
Bình → ["2 2026-11-27 13:00:00 Phong van thuc tap"]`, { sm: true, hl: [5, 8, 9], title: 'An & Bình on LabFlow (real run)' }),
  box('3-step prevention', `<ol style="font-size:19px;gap:6px;margin:4px 0 0;padding-left:24px">
    <li>Don’t cache per-user data unless measured</li>
    <li>Pass ${c('uid')} as a <b>parameter</b> — never read ${c('SecurityContext')} inside</li>
    <li>Add a 2-user IDOR test (Ch 11)</li>
  </ol>`, 'xanh'),
  'r64',
)}`,
  },

  /* 17 — Compared with Node.js */
  {
    t: 'Compared with Node.js: Express & NestJS',
    body: `
${bang(['Aspect', 'Spring Boot (@Cacheable)', 'Express (manual)', 'NestJS (CacheInterceptor)'], [
  ['How it works', 'Declarative annotation via proxy', 'Explicit code in each handler', 'Interceptor caches ' + c('GET') + ' by URL'],
  ['Self-call trap?', '<span class="do">Yes</span> — ' + c('this.m()') + ' skips proxy', '<span class="xanh">No</span> — no proxy involved', 'No (runs at HTTP boundary)'],
  ['Per-user leak?', 'Omitting ' + c('uid') + ' from key', 'Same — forgetting ' + c('uid') + ' in key', '<span class="do">Yes</span> on ' + c('/bookings/mine') + ' unless overriding ' + c('trackBy')],
], { crit: true, co: 19 })}
${js(`// Express: explicit cache-aside (same key discipline required!)
const hit = await redis.get(key);
if (hit) return JSON.parse(hit);
const v = await db.query(…);
await redis.set(key, JSON.stringify(v), { EX: 600 });`, { sm: true })}
${box('Interview tip', '<i>“Spring’s version is declarative and proxy-based; Node’s is explicit code. Both need the exact same key discipline.”</i>', 'lam')}`,
  },

  /* 18 — At work: what to cache & what NOT to cache */
  {
    t: 'At work: what to cache — and what NEVER to cache',
    body: `
${vsd(
  `<ul style="font-size:20px;margin:4px 0 0">
    <li><b>Free / busy booking slots</b> — stale “free” causes a <b>409</b> at best</li>
    <li><b>Permissions &amp; roles</b> — security risk if revoked</li>
    <li><b>Anything booking rules decide on</b> — read PostgreSQL directly (exclusion constraint)</li>
  </ul>`,
  `<ul style="font-size:20px;margin:4px 0 0">
    <li><b>Read often, changes rarely, same for everyone</b></li>
    <li>Lab catalog &amp; building lists</li>
    <li>Expensive statistics / reports with a <b>short TTL</b></li>
  </ul>`,
  '✗ Do NOT cache in LabFlow',
  '✓ Good cache candidates',
)}
${flow([
  { t: '1. Measure before', s: 'p95 latency + SQL count (Ch 16)', mau: '#336791' },
  { t: '2. Add cache', s: 'right key · TTL · unless', mau: '#e08a1e' },
  { t: '3. Measure after', s: 'hit ratio (Lesson 13.3)', mau: '#2f7d4f' },
], { h: 132, fs: 21 })}
${box('Engineering habit', 'Never add a cache “just in case”. Have a <b>before</b> number (p95, query count) and an <b>after</b> number (hit ratio).', 'lam')}`,
  },

  /* 19 — Practice exercise */
  {
    t: 'Practice (25 minutes)',
    body: `
${steps([
  `Add ${c('@Cacheable("thongKe") ThongKe theoPhongVaNam(String code, int nam)')}. Call with <code class="i" style="white-space:nowrap">("IOT-01", 2025)</code> then <code class="i" style="white-space:nowrap">("IOT-01", 2026)</code>. What are the two Redis keys?`,
  `Put ${c('@Cacheable(cacheNames="thongKe", key="#code", condition="#code.length() == 6")')} on ${c('theoPhong')} and call with ${c('"X1"')} twice. How many real queries, how many keys?`,
  `Why does ${c('@Cacheable')} on a ${c('private')} method of a controller not work, even when the controller calls it?`,
])}
${box('Answers',
  `<b>1)</b> ${c('labflow::thongKe::SimpleKey [IOT-01, 2025]')} and ${c('labflow::thongKe::SimpleKey [IOT-01, 2026]')} — two parameters ⇒ a ${c('SimpleKey')} of both.<br>` +
  `<b>2)</b> <b>2 real queries, 0 keys</b> — ${c('condition')} is false before the call, so the cache is neither read nor written (unlike ${c('unless')}, which still reads).<br>` +
  `<b>3)</b> Proxies only intercept external ${c('public')} calls; calling a private method is self-invocation, and CGLIB cannot override private methods.`,
  'xanh')}`,
  },

  /* 20 — Check yourself / Interview questions */
  {
    t: 'Check yourself — what the interviewer will ask',
    body: `
<ol style="font-size:21px;gap:5px">
  <li><b>“How does ${c('@Cacheable')} work?”</b></li>
  <li><b>“My ${c('@Cacheable')} does nothing. Why?”</b> Name four causes.</li>
  <li><b>“What is the default key?”</b> What two mistakes does it hide?</li>
  <li><b>“Difference between ${c('@CachePut')} and ${c('@CacheEvict')}?”</b> Which is safer by default?</li>
</ol>
${box('Answers',
  `<b>1)</b> A proxy around the bean computes a key from the args; on a hit it returns the stored value without calling the method, on a miss it calls and stores via a pluggable ${c('CacheManager')}.<br>` +
  `<b>2)</b> Self-invocation (${c('this')}), non-public method, bean not managed by Spring, or missing ${c('@EnableCaching')} (same as ${c('@Transactional')}).<br>` +
  `<b>3)</b> ${c('SimpleKey.EMPTY')}, single arg, or ${c('SimpleKey')} of all args — irrelevant args split the cache, while hidden state (current user) is missing.<br>` +
  `<b>4)</b> ${c('Put')} always runs and overwrites; ${c('Evict')} removes the key so the next read reloads — simpler and safer when you do not hold the exact read value.`,
  'xanh')}`,
  },

  /* 21 — Key terms, summary & next */
  {
    t: 'Key terms, summary & next',
    body: `
<div style="display:flex;flex-wrap:wrap;gap:8px">
  ${kw('Cache-aside', 'app reads cache → miss → DB → store')}
  ${kw('Hit / miss', 'key found / not found')}
  ${kw('CacheManager', 'pluggable cache store')}
  ${kw('SimpleKey', 'default 0 or N-arg key')}
  ${kw('Self-invocation', 'this call skips proxy')}
  ${kw('Negative caching', 'caching “not found”')}
</div>
<ul style="font-size:21px;gap:5px">
  <li><b>Measured</b>: 70–80 ms uncached → 1 real query for 5 calls with cache; on a hit, the method body never runs</li>
  <li><b>Proxy rules</b>: self-calls bypass cache; reading a CGLIB proxy field returns ${c('null')} — use methods</li>
  <li><b>One name, one type</b>: sharing ${c('"lab"')} threw ${c('ClassCastException')} and broke a public endpoint</li>
  <li><b>Guard misses</b>: ${c('unless = "#result == null"')} stopped 300 junk URLs from filling Redis</li>
  <li><b>Per-user data</b>: user id must be a method parameter in the key — or you rebuild Steam 2015</li>
</ul>
${box('Next — Lesson 13.2', 'Redis as a shared cache: serialization, TTLs, eviction, and sharing cache across multiple app instances.', 'lam')}`,
  },
]);
