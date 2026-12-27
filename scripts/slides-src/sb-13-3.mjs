/**
 * sb-13-3 — Spring Boot · Chapter 13 · Lesson 13.3 "Invalidation, stampede and consistency" (slide EN, kiểu FU).
 * Nguồn: ngu-canh/bai-web.html (LabFlow c13 + Redis 7 + PostgreSQL 16, two instances, 24/11/2026).
 */
import { lamDeck, java, term, bang, two, cot, box, steps, icards, iconSvg, kw, vsd, c } from './_sb-chung.mjs';

export const deck = {
  key: 'sb-13-3',
  code: 'SB 13.3',
  title: 'Invalidation, stampede and consistency',
  sub: 'Cache-aside · transaction-aware evict · slow-reader race · stampede & jitter · hit ratio',
};

/* 1. Everyday picture: library whiteboard race (8:59 -> 9:00 -> 9:01). */
const whiteboardRace = () => `<svg viewBox="0 0 1110 285" width="1110" height="285" style="flex:0 0 auto" font-family="Arial">
  <defs><marker id="wbA" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#b85a2b"/></marker></defs>
  <rect x="10" y="10" width="338" height="218" rx="14" fill="#eef4fa" stroke="#336791" stroke-width="3"/>
  <rect x="10" y="10" width="338" height="46" rx="12" fill="#336791"/>
  <text x="179" y="40" text-anchor="middle" font-size="20" font-weight="800" fill="#fff">8:59 · Librarian A</text>
  <text x="179" y="96" text-anchor="middle" font-size="19" font-weight="700" fill="#245077">Walks to the archive</text>
  <text x="179" y="134" text-anchor="middle" font-size="19" fill="#333">Reads: “Lab IoT: OPEN”</text>
  <text x="179" y="170" text-anchor="middle" font-size="17" fill="#666">(old answer, before repair)</text>
  <text x="179" y="206" text-anchor="middle" font-size="17" font-weight="700" fill="#336791">Walks back slowly…</text>

  <line x1="352" y1="119" x2="380" y2="119" stroke="#b85a2b" stroke-width="3.5" marker-end="url(#wbA)"/>

  <rect x="386" y="10" width="338" height="218" rx="14" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="3"/>
  <rect x="386" y="10" width="338" height="46" rx="12" fill="#2f7d4f"/>
  <text x="555" y="40" text-anchor="middle" font-size="20" font-weight="800" fill="#fff">9:00 · Technician + Head</text>
  <text x="555" y="96" text-anchor="middle" font-size="19" font-weight="700" fill="#1f6b40">Closes Lab IoT for repair</text>
  <text x="555" y="134" text-anchor="middle" font-size="19" fill="#333">Head librarian erases</text>
  <text x="555" y="164" text-anchor="middle" font-size="19" fill="#333">the line on the whiteboard</text>
  <text x="555" y="206" text-anchor="middle" font-size="17" font-weight="700" fill="#2f7d4f">Eviction done cleanly ✓</text>

  <line x1="728" y1="119" x2="756" y2="119" stroke="#b85a2b" stroke-width="3.5" marker-end="url(#wbA)"/>

  <rect x="762" y="10" width="338" height="218" rx="14" fill="#fdf0ee" stroke="#c0392b" stroke-width="3"/>
  <rect x="762" y="10" width="338" height="46" rx="12" fill="#c0392b"/>
  <text x="931" y="40" text-anchor="middle" font-size="20" font-weight="800" fill="#fff">9:01 · Librarian A returns</text>
  <text x="931" y="96" text-anchor="middle" font-size="19" font-weight="700" fill="#a52a1d">Writes “Lab IoT: OPEN”</text>
  <text x="931" y="134" text-anchor="middle" font-size="19" fill="#333">onto the freshly erased board</text>
  <text x="931" y="170" text-anchor="middle" font-size="17" fill="#666">Everyone now reads “OPEN”</text>
  <text x="931" y="206" text-anchor="middle" font-size="17" font-weight="700" fill="#c0392b">Stale until it expires! ✗</text>

  <rect x="85" y="242" width="940" height="36" rx="8" fill="#fff7ef" stroke="#e08a1e" stroke-width="2"/>
  <text x="555" y="266" text-anchor="middle" font-size="18" font-weight="700" fill="#9a4a12">Nobody broke a rule in isolation — the order of events poisoned the whiteboard.</text>
</svg>`;

/* 1b. Cache-aside horizontal flow (full 1110 width, all labels >= 16px). */
const cacheAsideFlowSvg = () => `<svg viewBox="0 0 1110 88" width="1110" height="88" style="flex:0 0 auto" font-family="Arial">
  <defs><marker id="caA" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#b85a2b"/></marker></defs>
  <rect x="2" y="4" width="242" height="80" rx="12" fill="#33679114" stroke="#336791" stroke-width="2.5"/>
  <text x="123" y="37" text-anchor="middle" font-size="19" font-weight="800" fill="#336791">Read path</text>
  <text x="123" y="64" text-anchor="middle" font-size="16" fill="#444">Cache hit? else DB → put</text>
  <line x1="246" y1="44" x2="284" y2="44" stroke="#b85a2b" stroke-width="3" marker-end="url(#caA)"/>

  <rect x="290" y="4" width="242" height="80" rx="12" fill="#2f7d4f14" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="411" y="37" text-anchor="middle" font-size="19" font-weight="800" fill="#2f7d4f">Write path</text>
  <text x="411" y="64" text-anchor="middle" font-size="16" fill="#444">Update DB first</text>
  <line x1="534" y1="44" x2="572" y2="44" stroke="#b85a2b" stroke-width="3" marker-end="url(#caA)"/>

  <rect x="578" y="4" width="242" height="80" rx="12" fill="#e08a1e14" stroke="#e08a1e" stroke-width="2.5"/>
  <text x="699" y="37" text-anchor="middle" font-size="19" font-weight="800" fill="#c26f0a">Invalidate</text>
  <text x="699" y="64" text-anchor="middle" font-size="16" fill="#444">DEL key after commit</text>
  <line x1="822" y1="44" x2="860" y2="44" stroke="#b85a2b" stroke-width="3" marker-end="url(#caA)"/>

  <rect x="866" y="4" width="242" height="80" rx="12" fill="#b85a2b14" stroke="#b85a2b" stroke-width="2.5"/>
  <text x="987" y="37" text-anchor="middle" font-size="19" font-weight="800" fill="#b85a2b">Next read</text>
  <text x="987" y="64" text-anchor="middle" font-size="16" fill="#444">Miss → reloads fresh row</text>
</svg>`;

/* 2. Evicting inside a transaction: same method (safe) vs helper bean (broken). */
const txEvictSvg = () => `<svg viewBox="0 0 1110 340" width="1110" height="340" style="flex:0 0 auto" font-family="Arial">
  <defs><marker id="txA" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#2f7d4f"/></marker>
  <marker id="txR" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#c0392b"/></marker></defs>

  <rect x="8" y="4" width="1094" height="104" rx="12" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="26" y="32" font-size="18" font-weight="800" fill="#1f6b40">SAFE · @Transactional and @CacheEvict on the SAME method (real log 12:31)</text>
  <rect x="26" y="44" width="225" height="50" rx="8" fill="#fff" stroke="#2f7d4f" stroke-width="2"/>
  <text x="138" y="75" text-anchor="middle" font-size="17" font-weight="700" fill="#333">55.350 · UPDATE DB</text>
  <line x1="253" y1="69" x2="294" y2="69" stroke="#2f7d4f" stroke-width="3" marker-end="url(#txA)"/>
  <rect x="298" y="44" width="215" height="50" rx="8" fill="#fff" stroke="#2f7d4f" stroke-width="2" stroke-dasharray="6 4"/>
  <text x="405" y="75" text-anchor="middle" font-size="17" fill="#555">wait 1500 ms</text>
  <line x1="515" y1="69" x2="556" y2="69" stroke="#2f7d4f" stroke-width="3" marker-end="url(#txA)"/>
  <rect x="560" y="44" width="225" height="50" rx="8" fill="#fff" stroke="#2f7d4f" stroke-width="2"/>
  <text x="672" y="75" text-anchor="middle" font-size="17" font-weight="700" fill="#1f6b40">56.857 · COMMIT</text>
  <line x1="787" y1="69" x2="828" y2="69" stroke="#2f7d4f" stroke-width="3" marker-end="url(#txA)"/>
  <rect x="832" y="44" width="252" height="50" rx="8" fill="#2f7d4f"/>
  <text x="958" y="75" text-anchor="middle" font-size="17" font-weight="800" fill="#fff">56.860 · Evict key ✓</text>

  <rect x="8" y="122" width="1094" height="212" rx="12" fill="#fdf0ee" stroke="#c0392b" stroke-width="2.5"/>
  <text x="26" y="150" font-size="18" font-weight="800" fill="#a52a1d">BROKEN · @Transactional calls helper bean XoaCacheLab (transactionAware = false · real log 12:33)</text>

  <text x="26" y="200" font-size="17" font-weight="800" fill="#245077">Writer Tx</text>
  <rect x="135" y="166" width="215" height="54" rx="8" fill="#fff" stroke="#336791" stroke-width="2"/>
  <text x="242" y="190" text-anchor="middle" font-size="16" font-weight="700" fill="#333">54.395 · UPDATE</text>
  <text x="242" y="211" text-anchor="middle" font-size="16" fill="#666">MAINTENANCE (open)</text>
  <line x1="352" y1="193" x2="384" y2="193" stroke="#c0392b" stroke-width="3" marker-end="url(#txR)"/>

  <rect x="388" y="166" width="205" height="54" rx="8" fill="#c0392b"/>
  <text x="490" y="190" text-anchor="middle" font-size="16" font-weight="800" fill="#fff">54.396 · DEL key</text>
  <text x="490" y="211" text-anchor="middle" font-size="16" fill="#fde2e0">before commit!</text>

  <line x1="595" y1="193" x2="838" y2="193" stroke="#a52a1d" stroke-width="3" stroke-dasharray="7 5" marker-end="url(#txR)"/>
  <text x="716" y="182" text-anchor="middle" font-size="16" font-weight="700" fill="#a52a1d">1500 ms before commit</text>

  <rect x="842" y="166" width="242" height="54" rx="8" fill="#fff" stroke="#336791" stroke-width="2"/>
  <text x="963" y="190" text-anchor="middle" font-size="16" font-weight="700" fill="#333">55.910 · COMMIT</text>
  <text x="963" y="211" text-anchor="middle" font-size="16" fill="#1f6b40">DB = MAINTENANCE</text>

  <text x="26" y="286" font-size="17" font-weight="800" fill="#b85a2b">Reader</text>
  <path d="M490,220 L490,282 L526,282" fill="none" stroke="#c0392b" stroke-width="3" marker-end="url(#txR)"/>
  <rect x="530" y="246" width="554" height="72" rx="10" fill="#fff7ef" stroke="#e08a1e" stroke-width="2.5"/>
  <text x="807" y="276" text-anchor="middle" font-size="17" font-weight="800" fill="#a52a1d">54.894 · Cache MISS → reads committed DB (ACTIVE)</text>
  <text x="807" y="304" text-anchor="middle" font-size="17" fill="#404040">Refills Redis with ACTIVE → cache stays stale for 598 s!</text>
</svg>`;

/* 3. Slow reader race (DocCham vs PATCH /status). */
const slowReaderSvg = () => `<svg viewBox="0 0 1110 248" width="1110" height="248" style="flex:0 0 auto" font-family="Arial">
  <defs><marker id="srO" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#e08a1e"/></marker></defs>
  <line x1="175" y1="36" x2="1090" y2="36" stroke="#bfbfbf" stroke-width="3"/>
  <circle cx="290" cy="36" r="7" fill="#336791"/><text x="290" y="22" text-anchor="middle" font-size="16" font-weight="800" fill="#336791">12:34:12.502</text>
  <circle cx="590" cy="36" r="7" fill="#2f7d4f"/><text x="590" y="22" text-anchor="middle" font-size="16" font-weight="800" fill="#2f7d4f">12:34:12.877</text>
  <circle cx="928" cy="36" r="7" fill="#c0392b"/><text x="928" y="22" text-anchor="middle" font-size="16" font-weight="800" fill="#c0392b">~12:34:14.0</text>

  <line x1="290" y1="44" x2="290" y2="62" stroke="#336791" stroke-width="2" stroke-dasharray="4 4" opacity=".6"/>
  <line x1="590" y1="44" x2="590" y2="166" stroke="#2f7d4f" stroke-width="2" stroke-dasharray="5 5" opacity=".55"/>
  <line x1="928" y1="44" x2="928" y2="62" stroke="#c0392b" stroke-width="2" stroke-dasharray="4 4" opacity=".6"/>

  <text x="12" y="94" font-size="18" font-weight="800" fill="#245077">Slow reader</text>
  <text x="12" y="116" font-size="16" fill="#666">(DocCham)</text>

  <rect x="175" y="64" width="230" height="66" rx="10" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <text x="290" y="92" text-anchor="middle" font-size="17" font-weight="800" fill="#245077">Reads DB = ACTIVE</text>
  <text x="290" y="116" text-anchor="middle" font-size="16" fill="#555">cache was empty</text>

  <line x1="407" y1="97" x2="760" y2="97" stroke="#e08a1e" stroke-width="3.5" stroke-dasharray="8 5" marker-end="url(#srO)"/>
  <rect x="444" y="68" width="286" height="24" rx="6" fill="#fff7ef" stroke="#f0d2b0" stroke-width="1"/>
  <text x="587" y="86" text-anchor="middle" font-size="16" font-weight="700" fill="#b85a2b">1500 ms pause (GC / CPU / net)</text>

  <rect x="766" y="64" width="324" height="66" rx="10" fill="#fdf0ee" stroke="#c0392b" stroke-width="3"/>
  <text x="928" y="92" text-anchor="middle" font-size="17" font-weight="800" fill="#a52a1d">Writes old ACTIVE to Redis</text>
  <text x="928" y="116" text-anchor="middle" font-size="16" font-weight="700" fill="#c0392b">Stale for 599 seconds!</text>

  <text x="12" y="198" font-size="18" font-weight="800" fill="#1f6b40">Manager</text>
  <text x="12" y="220" font-size="16" fill="#666">(PATCH API)</text>

  <rect x="420" y="168" width="340" height="70" rx="10" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="590" y="198" text-anchor="middle" font-size="17" font-weight="800" fill="#1f6b40">Updates DB = MAINTENANCE</text>
  <text x="590" y="224" text-anchor="middle" font-size="16" fill="#555">Commits &amp; evicts (key empty!)</text>
</svg>`;

/* 4. Stampede measured bar chart (50 concurrent requests on AI-03). */
const stampedeBarSvg = () => `<svg viewBox="0 0 1110 198" width="1110" height="198" style="flex:0 0 auto" font-family="Arial">
  <text x="355" y="18" font-size="16" font-weight="700" fill="#666">Real DB queries triggered by 50 simultaneous requests to expired key AI-03</text>

  <text x="342" y="53" text-anchor="end" font-size="17" font-weight="700" fill="#404040">No sync (1 instance)</text>
  <rect x="355" y="32" width="460" height="30" rx="6" fill="#c0392b"/>
  <text x="828" y="53" font-size="17" font-weight="800" fill="#a52a1d">50 queries · 4,284 ms</text>

  <text x="342" y="95" text-anchor="end" font-size="17" font-weight="700" fill="#404040">sync=true, default (1 inst)</text>
  <rect x="355" y="74" width="460" height="30" rx="6" fill="#c0392b"/>
  <text x="585" y="95" text-anchor="middle" font-size="16" font-weight="800" fill="#fff">STILL 50 QUERIES!</text>
  <text x="828" y="95" font-size="17" font-weight="800" fill="#a52a1d">50 queries · 3,838 ms</text>

  <text x="342" y="137" text-anchor="end" font-size="17" font-weight="700" fill="#404040">sync=true, default (2 inst)</text>
  <rect x="355" y="116" width="228" height="30" rx="6" fill="#e08a1e"/>
  <rect x="587" y="116" width="228" height="30" rx="6" fill="#b85a2b"/>
  <text x="469" y="137" text-anchor="middle" font-size="16" font-weight="700" fill="#fff">A: 25</text>
  <text x="701" y="137" text-anchor="middle" font-size="16" font-weight="700" fill="#fff">B: 25</text>
  <text x="828" y="137" font-size="17" font-weight="800" fill="#b85a2b">50 queries · 4,238 ms</text>

  <text x="342" y="179" text-anchor="end" font-size="17" font-weight="800" fill="#1f6b40">sync + lockingWriter (2 inst)</text>
  <rect x="355" y="158" width="16" height="30" rx="5" fill="#2f7d4f"/>
  <text x="384" y="179" font-size="18" font-weight="800" fill="#1f6b40">1 query (A: 0, B: 1) · 1,384 ms  ✓ 3× faster</text>
</svg>`;

/* 5. TTL Jitter bar chart (4 keys written in the same second, lech=60s). */
const jitterSvg = () => `<svg viewBox="0 0 535 280" width="535" height="280" font-family="Arial">
  <rect x="2" y="2" width="531" height="276" rx="12" fill="#fffaf5" stroke="#e3c9ae" stroke-width="2"/>
  <text x="20" y="30" font-size="18" font-weight="800" fill="#b85a2b">TTL jitter (labflow.cache.lech = 60s)</text>
  <text x="20" y="52" font-size="16" fill="#666">4 keys written in the same second expire staggered</text>

  <rect x="305" y="66" width="150" height="168" fill="#fff3c4" opacity=".65"/>
  <line x1="305" y1="66" x2="305" y2="238" stroke="#336791" stroke-width="2" stroke-dasharray="5 4"/>

  <text x="84" y="98" text-anchor="end" font-size="17" font-weight="700" fill="#333" font-family="Menlo,monospace">IOT-01</text>
  <rect x="95" y="78" width="210" height="26" rx="4" fill="#336791" opacity=".75"/>
  <rect x="305" y="78" width="117" height="26" rx="4" fill="#e08a1e"/>
  <text x="466" y="98" font-size="17" font-weight="800" fill="#b85a2b">647 s</text>

  <text x="84" y="138" text-anchor="end" font-size="17" font-weight="700" fill="#333" font-family="Menlo,monospace">NET-02</text>
  <rect x="95" y="118" width="210" height="26" rx="4" fill="#336791" opacity=".75"/>
  <rect x="305" y="118" width="142" height="26" rx="4" fill="#e08a1e"/>
  <text x="466" y="138" font-size="17" font-weight="800" fill="#b85a2b">657 s</text>

  <text x="84" y="178" text-anchor="end" font-size="17" font-weight="700" fill="#333" font-family="Menlo,monospace">AI-03</text>
  <rect x="95" y="158" width="210" height="26" rx="4" fill="#336791" opacity=".75"/>
  <rect x="305" y="158" width="72" height="26" rx="4" fill="#e08a1e"/>
  <text x="466" y="178" font-size="17" font-weight="800" fill="#b85a2b">629 s</text>

  <text x="84" y="218" text-anchor="end" font-size="17" font-weight="700" fill="#333" font-family="Menlo,monospace">HW-04</text>
  <rect x="95" y="198" width="210" height="26" rx="4" fill="#336791" opacity=".75"/>
  <rect x="305" y="198" width="28" height="26" rx="4" fill="#e08a1e"/>
  <text x="466" y="218" font-size="17" font-weight="800" fill="#b85a2b">611 s</text>

  <text x="200" y="262" text-anchor="middle" font-size="16" font-weight="700" fill="#336791">base 600 s</text>
  <text x="380" y="262" text-anchor="middle" font-size="16" font-weight="700" fill="#b85a2b">+0..60 s random jitter</text>
</svg>`;

/* 6. Per-cache Actuator hit ratio vs Redis global INFO stats. */
const hitRatioSvg = () => `<svg viewBox="0 0 1110 162" width="1110" height="162" style="flex:0 0 auto" font-family="Arial">
  <text x="250" y="42" text-anchor="end" font-size="18" font-weight="800" fill="#1f6b40">Actuator · cache "lab"</text>
  <text x="250" y="64" text-anchor="end" font-size="16" fill="#666">(10 requests to AI-03)</text>
  <rect x="265" y="22" width="520" height="44" rx="8" fill="#2f7d4f"/>
  <rect x="789" y="22" width="58" height="44" rx="8" fill="#c0392b"/>
  <text x="525" y="51" text-anchor="middle" font-size="18" font-weight="800" fill="#fff">9 hits · 90% hit ratio</text>
  <text x="818" y="51" text-anchor="middle" font-size="17" font-weight="800" fill="#fff">1</text>
  <text x="866" y="50" font-size="18" font-weight="800" fill="#1f6b40">✓ Per-cache signal</text>

  <text x="250" y="118" text-anchor="end" font-size="18" font-weight="800" fill="#245077">Redis INFO stats</text>
  <text x="250" y="140" text-anchor="end" font-size="16" fill="#666">(all clients + rate limit)</text>
  <rect x="265" y="98" width="184" height="44" rx="8" fill="#336791"/>
  <rect x="453" y="98" width="394" height="44" rx="8" fill="#d46b5e"/>
  <text x="357" y="127" text-anchor="middle" font-size="17" font-weight="800" fill="#fff">488 hits (32%)</text>
  <text x="650" y="127" text-anchor="middle" font-size="17" font-weight="700" fill="#fff">1,056 misses (mixed traffic)</text>
  <text x="866" y="126" font-size="18" font-weight="800" fill="#a52a1d">✗ Mixed global sum</text>
</svg>`;

/* 7. Real incident: Facebook 23 September 2010 feedback loop. */
const fbOutageLoop = () => `<svg viewBox="0 0 1110 296" width="1110" height="296" style="flex:0 0 auto" font-family="Arial">
  <defs><marker id="fbR" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#c0392b"/></marker>
  <marker id="fbO" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#e08a1e"/></marker></defs>

  <rect x="10" y="16" width="265" height="114" rx="12" fill="#fff7ef" stroke="#e08a1e" stroke-width="3"/>
  <text x="142" y="48" text-anchor="middle" font-size="18" font-weight="800" fill="#b85a2b">TRIGGER</text>
  <text x="142" y="80" text-anchor="middle" font-size="18" font-weight="700" fill="#333">Invalid config value</text>
  <text x="142" y="108" text-anchor="middle" font-size="17" fill="#555">in the database itself</text>

  <rect x="10" y="166" width="265" height="114" rx="12" fill="#a52a1d"/>
  <text x="142" y="200" text-anchor="middle" font-size="22" font-weight="800" fill="#fff">~2.5 h OUTAGE</text>
  <text x="142" y="232" text-anchor="middle" font-size="17" fill="#fde2e0">23 Sep 2010 · worst in 4 yrs</text>
  <text x="142" y="260" text-anchor="middle" font-size="16" font-weight="700" fill="#fff3c4">Had to stop ALL DB traffic</text>

  <line x1="278" y1="62" x2="328" y2="62" stroke="#e08a1e" stroke-width="4" marker-end="url(#fbO)"/>

  <rect x="334" y="16" width="346" height="92" rx="12" fill="#fdf0ee" stroke="#c0392b" stroke-width="3"/>
  <text x="507" y="52" text-anchor="middle" font-size="19" font-weight="800" fill="#a52a1d">1 · Cache value invalid</text>
  <text x="507" y="82" text-anchor="middle" font-size="17" fill="#333">Clients delete key &amp; query DB</text>

  <line x1="683" y1="62" x2="740" y2="62" stroke="#c0392b" stroke-width="3.5" marker-end="url(#fbR)"/>

  <rect x="746" y="16" width="352" height="92" rx="12" fill="#fdf0ee" stroke="#c0392b" stroke-width="3"/>
  <text x="922" y="52" text-anchor="middle" font-size="19" font-weight="800" fill="#a52a1d">2 · DB cluster overloads</text>
  <text x="922" y="82" text-anchor="middle" font-size="17" fill="#333">Stampede hits DB → returns errors</text>

  <path d="M972,108 L972,234 L912,234" fill="none" stroke="#c0392b" stroke-width="3.5" marker-end="url(#fbR)"/>

  <rect x="526" y="188" width="380" height="92" rx="12" fill="#fdf0ee" stroke="#c0392b" stroke-width="3"/>
  <text x="716" y="224" text-anchor="middle" font-size="19" font-weight="800" fill="#a52a1d">3 · Error treated as invalid</text>
  <text x="716" y="254" text-anchor="middle" font-size="17" fill="#333">Clients delete the cache key AGAIN!</text>

  <path d="M524,234 L460,234 L460,114" fill="none" stroke="#c0392b" stroke-width="3.5" marker-end="url(#fbR)"/>

  <text x="716" y="155" text-anchor="middle" font-size="19" font-weight="800" fill="#c0392b">↺ invalidation + stampede death spiral</text>
</svg>`;

/* Reusable monochrome stroke icons (24x24 viewBox) for icards. */
const icoDb = () => iconSvg('<ellipse cx="12" cy="5" rx="8" ry="3"/><path d="M4 5v14c0 1.7 3.6 3 8 3s8-1.3 8-3V5"/><path d="M4 12c0 1.7 3.6 3 8 3s8-1.3 8-3"/>', '#336791');
const icoClock = () => iconSvg('<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>', '#e08a1e');
const icoTerminal = () => iconSvg('<rect x="3" y="4" width="18" height="16" rx="2"/><path d="M7 10l3 2-3 2"/><path d="M13 14h4"/>', '#2f7d4f');
const icoRepeat = () => iconSvg('<path d="M17 2l4 4-4 4"/><path d="M3 11V9a4 4 0 0 1 4-4h14"/><path d="M7 22l-4-4 4-4"/><path d="M21 13v2a4 4 0 0 1-4 4H3"/>', '#b85a2b');
const icoKey = () => iconSvg('<circle cx="8" cy="15" r="4"/><path d="M11 12l9-9"/><path d="M17 6l3 3"/><path d="M14 9l2 2"/>', '#336791');
const icoShield = () => iconSvg('<path d="M12 3l7 3v6c0 4.5-3 7.5-7 9-4-1.5-7-4.5-7-9V6l7-3z"/><path d="M12 8v4"/><circle cx="12" cy="15.5" r=".6" fill="#c0392b"/>', '#c0392b');
const icoUser = () => iconSvg('<circle cx="12" cy="8" r="4"/><path d="M4 20c1.5-4 5-6 8-6s6.5 2 8 6"/>', '#e08a1e');
const icoZap = () => iconSvg('<path d="M13 2L4 14h7l-1 8 9-12h-7l1-8z"/>', '#2f7d4f');
const icoSearch = () => iconSvg('<circle cx="11" cy="11" r="7"/><path d="M20 20l-4.2-4.2"/>', '#336791');
const icoNum = (n, mau = '#336791') => iconSvg(`<circle cx="12" cy="12" r="9"/><text x="12" y="16" text-anchor="middle" font-size="11" font-weight="800" fill="${mau}" stroke="none" font-family="Arial">${n}</text>`, mau);

export const slides = lamDeck({ chuong: 'Chapter 13 — Caching with Redis', bai: '13.3' }, [
  /* 1. Cover */
  { cover: true, t: 'Invalidation, stampede<br>and consistency', sub: 'Why cache invalidation is hard — proved with real timestamps,<br>two instances, Redis 7, and PostgreSQL 16.' },

  /* 2. Learning goals */
  { t: 'What you will get from this lesson', to: true, giua: true, body: `
<ul>
<li><b>Cache-aside</b> and its one rule — and what breaks when a write bypasses the API</li>
<li><b>Evicting before commit</b> across beans, and the one-line fix (${c('transactionAware()')})</li>
<li>The <b>slow-reader race</b> — and bounding it with TTL, delayed double delete, or leases</li>
<li><b>Cache stampede</b>: why ${c('sync = true')} did nothing alone, locking cache writers &amp; TTL jitter</li>
<li><b>Measuring hit ratio</b> per cache, real Facebook outage (2010), and <b>when NOT to cache</b></li>
</ul>
${box('Real timestamps, not jokes', '“There are only two hard things in computer science: cache invalidation and naming things.” Every race and fix in this deck was run on <b>LabFlow c13 + Redis 7 + PostgreSQL 16</b>.', 'lam')}` },

  /* 3. Everyday picture first */
  { t: 'Everyday picture: the library whiteboard race', body: `
${whiteboardRace()}
<p style="font-size:22px;margin:0">The whiteboard says “Lab IoT: open”. A slow check started at <b>8:59</b> overwrites a clean erasure made at <b>9:00</b>.</p>
${two(
  box('What makes it sneaky', 'Every single step — checking the archive, erasing on close, writing back the answer — looks <b>completely valid</b> on its own.', 'do2'),
  box('The whole lesson in one line', 'Caching bugs live in the <b>order of concurrent events</b>. We fix them by controlling order, locks, and TTL bounds.', 'lam')
)}` },

  /* 4. Four caching patterns + cache-aside rule */
  { t: 'Cache-aside — and three other patterns', body: `
${bang(['Pattern', 'How reads & writes work', 'Trade-off / Spring note'], [
  ['Cache-aside', 'App reads cache → on miss reads DB & fills cache; writes update DB then <b>delete</b> key', 'Spring ' + c('@Cacheable') + ' + ' + c('@CacheEvict') + ' (this course)'],
  ['Read-through', 'App asks cache only; the cache itself loads missing entries from DB', 'Simpler app code; cache library owns DB reads'],
  ['Write-through', 'Every write goes to cache and DB together before returning', 'Fewer misses, higher write latency'],
  ['Write-behind', 'Write to cache immediately; flush to DB asynchronously later', 'Very fast writes, <b>dangerous</b> (data loss on crash)'],
], { crit: true, hl: [0], co: 18 })}
${cacheAsideFlowSvg()}
${box('The one rule of cache-aside', '<b>Every path that changes the data must evict the key.</b> Miss one writer and Redis serves stale data until TTL expires.', 'do2')}` },

  /* 5. Bypassing the API breaks business rules */
  { t: 'Breaking the rule: a direct DB write', body: `
${term(`$ psql -c "update labs set status = 'MAINTENANCE' where code = 'IOT-01'"
UPDATE 1
$ curl -s $API/api/v1/labs/IOT-01 | jq -c '{code,status}'; redis-cli ttl labflow::lab::IOT-01
{"code":"IOT-01","status":"ACTIVE"}
600
$ curl -s … -d '{"labCode":"IOT-01",…}' $API/api/v1/bookings | jq -c '{id,status}'
{"id":7,"status":"CONFIRMED"}`, { sm: true, title: '1 · direct SQL edit (script, pgAdmin, other service) — cache stays blind', hl: [4, 5, 7] })}
${term(`$ curl -s -X PATCH … -d '{"status":"MAINTENANCE"}' $API/api/v1/labs/IOT-01/status | jq -c '{code,status}'
{"code":"IOT-01","status":"MAINTENANCE"}
$ redis-cli exists labflow::lab::IOT-01
0
$ curl -s … -d '{"labCode":"IOT-01",…}' $API/api/v1/bookings | jq -c '{status,code,detail}'
{"status":422,"code":"LAB_UNAVAILABLE","detail":"phòng IOT-01 đang MAINTENANCE"}`, { sm: true, title: '2 · change through the API (@CacheEvict) — key deleted, booking refused', hl: [4, 6] })}
${box('Real business impact', 'Because the booking rule read the cached ' + c('LabCatalog') + ', a student got <b>CONFIRMED</b> (booking 7) on a lab under maintenance for <b>600 s</b>.', 'do2')}` },

  /* 6. Safe API write + 3 lessons */
  { t: 'The API write path — and three safety lessons', body: `
${java(`@PatchMapping("/{code}/status")
@PreAuthorize("hasRole('MANAGER')")
@Transactional
@CacheEvict(cacheNames = "lab", key = "#code")   // status changed => drop cached entry
LabInfo doiTrangThai(@PathVariable String code, @Valid @RequestBody DoiTrangThai r) {
    Lab l = labs.findByCode(code)
            .orElseThrow(() -> LoiNghiepVu.khongThay("phòng " + code));
    l.doiTrangThai(r.status());
    return l.info();
}`, { sm: true, hl: [3, 4] })}
${icards([
  [icoDb(), '1 · Protect decisions', 'Data a business rule depends on should be read from the DB at decision time — or cached with a tiny TTL you can tolerate.'],
  [icoClock(), '2 · TTL = safety net', 'If another service, admin tool, or script can write to the DB, TTL is your <b>only</b> bound on staleness. Pick it on purpose.'],
  [icoTerminal(), '3 · Discipline scripts', 'Route maintenance scripts through the API — or end every direct SQL script with a Redis <b>DEL</b> of the keys it touched.'],
], 3, { fs: 18 })}` },

  /* 7. Evicting before commit (SVG timeline) */
  { t: 'Evicting inside a transaction: safe vs. broken', body: `
${txEvictSvg()}
${box('Why PostgreSQL isolation exposes the race', 'PostgreSQL never shows uncommitted rows to other sessions. Deleting the key <b>1.5 s before commit</b> opens a window where any cache miss reads the old committed value (<b>ACTIVE</b>) and writes it straight back into Redis.', 'do2')}` },

  /* 8. Helper bean code & real logs */
  { t: 'The helper-bean trap: code and real logs', body: `
${two(
  java(`@Service class DoiCham {
  @Transactional
  public void doi(String code, String st, long ms) {
    db.update("update labs set status=? where code=?",
              st, code);
    xoaCache.xoa(code); // @CacheEvict runs NOW!
    // … beforeCommit sleeps chamMs (1500 ms) …
  }
}`, { sm: true, hl: [2, 6] }),
  cot(
    java(`@Component class XoaCacheLab {
  @CacheEvict(cacheNames = "lab", key = "#code")
  public void xoa(String code) { }
}`, { sm: true, hl: [2] }),
    box('Very common shape', 'A ' + c('@Transactional') + ' service calls a ' + c('CacheHelper') + ' bean, then writes audit logs or events before commit.', 'lam')
  )
)}
${term(`12:33:54.395 DoiCham: đã UPDATE NET-02 = MAINTENANCE (chưa commit)
12:33:54.396 CacheInterceptor: Invalidating cache key [NET-02]
12:33:54.894 CacheInterceptor: No cache entry for key 'NET-02' in cache(s) [lab]
12:33:55.910 DoiCham: ĐÃ COMMIT NET-02 = MAINTENANCE
12:33:56.957 CacheInterceptor: Cache entry for key 'NET-02' found in cache(s) [lab]
# read at 2.5 s -> {"code":"NET-02","status":"ACTIVE"}  (DB = MAINTENANCE · Redis TTL = 598)`, { sm: true, title: 'Real logs · labflow.cache.sau-commit=false (24/11 12:33)', hl: [2, 3, 5, 6] })}` },

  /* 9. One-line fix: transactionAware() */
  { t: 'One-line fix: transactionAware()', body: `
${vsd(
  `<p style="font-size:19px;margin:0"><b>Default RedisCacheManager</b></p><ul style="font-size:18px;margin-top:6px"><li>${c('DEL')} runs immediately at <b>54.396</b> while Tx is open</li><li>Reader at 0.5 s misses &amp; caches old <b>ACTIVE</b></li><li>Read at 2.5 s (post-commit) still returns <b>ACTIVE</b> (598 s)</li></ul>`,
  `<p style="font-size:19px;margin:0"><b>RedisCacheManagerBuilder.transactionAware()</b></p><ul style="font-size:18px;margin-top:6px"><li>Wraps every cache: ${c('put')}/${c('evict')} run <b>after commit</b></li><li>Reader at 0.5 s hits cache (<b>ACTIVE</b> — valid, uncommitted)</li><li>Read at 2.5 s misses &amp; loads fresh <b>MAINTENANCE</b></li></ul>`,
  '✗ Without transactionAware()',
  '✓ With transactionAware()'
)}
${term(`12:34:09.450 DoiCham: đã UPDATE NET-02 = MAINTENANCE (chưa commit)
12:34:09.453 CacheInterceptor: Invalidating cache key [NET-02]          # real DEL postponed
12:34:09.968 CacheInterceptor: Cache entry for key 'NET-02' found in cache(s) [lab]
12:34:10.972 DoiCham: ĐÃ COMMIT NET-02 = MAINTENANCE                    # real DEL executes now
12:34:11.996 CacheInterceptor: No cache entry for key 'NET-02' in cache(s) [lab]
# read at 0.5 s -> ACTIVE · read at 2.5 s (after commit) -> MAINTENANCE`, { sm: true, title: 'Same code + transactionAware() — real logs (24/11 12:34)', hl: [3, 4, 5, 6] })}
${box('Notice the log line at 09.453', 'Spring’s interceptor still logs ' + c('Invalidating') + ' during the method, but the transaction-aware decorator holds the actual Redis ' + c('DEL') + ' until ' + c('afterCommit') + '.', 'xanh')}` },

  /* 10. Slow-reader race */
  { t: 'The race transactionAware() cannot fix', body: `
${slowReaderSvg()}
${two(
  java(`@Cacheable(cacheNames = "lab", key = "#code")
public LabInfo doc(String code, long chamMs)
    throws InterruptedException {
  LabInfo l = db.queryForObject(…, code);
  Thread.sleep(chamMs); // GC pause / slow Redis
  return l;             // writes OLD value later!
}`, { sm: true, hl: [4, 5, 6] }),
  box('Facebook Memcache (NSDI 2013)', 'Even with ' + c('transactionAware()') + ', a reader stalled between reading PostgreSQL and writing Redis can overwrite a clean eviction with stale data for <b>599 s</b>. Facebook documented this exact race and solved it with <b>leases</b>.', 'lam')
)}` },

  /* 11. Defending against slow readers: delayed double delete */
  { t: 'Fixing the slow reader: delayed double delete', body: `
${icards([
  [icoClock(), '1 · Bounded TTL', 'Cheapest safety net: puts a hard ceiling on how long any race can survive.'],
  [icoRepeat(), '2 · Delayed double delete', 'Evict after commit, then evict <b>again</b> after a delay longer than a slow read.'],
  [icoKey(), '3 · Versions / Leases', 'Store a version token; refuse to overwrite a newer version when strict correctness matters.'],
], 3, { fs: 18 })}
${java(`@PostMapping("/api/v1/demo13/doi-xoa-hai-lan/{code}")
void doiXoaHaiLan(@PathVariable String code, @RequestParam String status,
                  @RequestParam(defaultValue = "3000") long tre) {
  doiCham.doi(code, status, 0);
  CompletableFuture.runAsync(() -> xoaCache.xoa(code),
      CompletableFuture.delayedExecutor(tre, TimeUnit.MILLISECONDS));
}`, { sm: true, hl: [5, 6] })}
${term(`$ # slow reader (1500 ms) at 0s; doi-xoa-hai-lan (tre=3000 ms) at 0.3s
$ sleep 2;   curl -s $API/api/v1/labs/NET-02 | jq -c '{code,status}'  # 2.3s: still stale
{"code":"NET-02","status":"ACTIVE"}
$ sleep 1.5; curl -s $API/api/v1/labs/NET-02 | jq -c '{code,status}'  # 3.8s: after 2nd delete!
{"code":"NET-02","status":"MAINTENANCE"}`, { sm: true, title: 'Real run · stale window cut from 10 minutes to 3 seconds', hl: [3, 5] })}` },

  /* 12. Cache stampede & sync = true surprise */
  { t: 'Cache stampede — and the sync = true surprise', body: `
${stampedeBarSvg()}
${two(
  cot(
    java(`@Cacheable(cacheNames = "thongKeSync",
           key = "#code", sync = true)
public ThongKe theoPhongSync(String code) {
  return tinh(code);
}`, { sm: true, hl: [2] }),
    term(`# Default writer (2 instances, 50 reqs)
A: {"truyVanThat":25} · B: {"truyVanThat":25}
# lockingRedisCacheWriter (labflow.cache.khoa-ghi=true)
A: {"truyVanThat":0}  · B: {"truyVanThat":1}`, { sm: true, title: 'Two-instance measurement (dem2)', hl: [2, 4] })
  ),
  cot(
    box('Why sync = true did nothing alone', '<div style="font-size:18.5px;line-height:1.36">In <b>Spring Data Redis 4.1.2</b> (' + c('javap -c') + '), ' + c('RedisCache.get') + ' delegates locking to the writer — Boot’s default writer is <b>non-locking</b>.</div>', 'do2'),
    box('The cluster-wide fix', '<div style="font-size:18.5px;line-height:1.36">' + c('RedisCacheWriter.lockingRedisCacheWriter(…)') + '<br>Across two instances, 50 misses dropped to <b>1 DB query</b> and latency fell <b>4,238 ms → 1,384 ms</b>.</div>', 'xanh')
  )
)}` },

  /* 13. Inside lockingRedisCacheWriter + TTL jitter */
  { t: 'Inside the lock — and TTL jitter', body: two(
    cot(
      term(`1 "EXISTS" "thongKeSync~lock"
1 "GET"    "labflow::thongKeSync::NET-02"
1 "EXISTS" "thongKeSync~lock"
1 "SET"    "thongKeSync~lock" ""
1 "GET"    "labflow::thongKeSync::NET-02"
1 "SET"    "labflow::thongKeSync::NET-02" "{\\"…
1 "DEL"    "thongKeSync~lock"`, { sm: true, title: 'redis-cli monitor (lockingRedisCacheWriter)', hl: [4, 7] }),
      box('Cost: ONE lock for the WHOLE cache', c('thongKeSync~lock') + ' is cache-wide (not per key, no ' + c('labflow::') + ' prefix). While <b>AI-03</b> is computing, a write for <b>NET-02</b> also waits. Use it only for expensive, rarely written caches.', 'do2'),
      box('Early refresh (Ch 14)', 'For hot keys, run a scheduled job to refresh them <b>before</b> they expire.', 'lam')
    ),
    cot(
      jitterSvg(),
      box('Why jitter matters', 'After a deploy or cache flush, many keys are populated in the same second. Adding random spread (' + c('+0..60 s') + ') ensures they never expire in one synchronized wave.', 'xanh')
    )
  ) },

  /* 14. Measure the cache, not just the endpoint */
  { t: 'Measure the cache, not just the endpoint', body: `
${term(`$ for i in $(seq 10); do curl -s -o /dev/null $API/api/v1/labs/AI-03; done
$ # GET /actuator/metrics/cache.gets?tag=name:lab&tag=result:{hit,miss}
hit: 9.0
miss: 1.0
{"name":"cache.puts","value":1.0}
$ redis-cli info stats | grep -E 'keyspace_(hits|misses)'
keyspace_hits:488   ·   keyspace_misses:1056`, { sm: true, title: 'spring.cache.redis.enable-statistics=true + Actuator vs. Redis INFO', hl: [3, 4, 7] })}
${hitRatioSvg()}
${box('A cache you cannot measure is a rumour', 'Declare cache names and enable Micrometer stats (exported to Prometheus in <b>Chapter 15</b>). If a cache’s hit ratio stays low, it pays a Redis round trip on every request and saves nothing.', 'lam')}` },

  /* 15. When NOT to cache */
  { t: 'When NOT to cache', body: `
${icards([
  [icoShield(), 'Decision data', 'Free slots, booking status, permissions — read it inside the DB transaction where the decision is made.'],
  [icoRepeat(), 'Write-heavy data', 'If it changes nearly as often as it is read, hit ratio stays low and invalidation bugs pile up.'],
  [icoUser(), 'Personal data', 'Skip unless measured and strictly keyed per user (Lesson 13.1) — leaking another user’s row is critical.'],
], 3, { fs: 18 })}
${icards([
  [icoZap(), 'Already fast lookups', 'A PostgreSQL primary-key lookup on the same network is often <b>&lt; 1 ms</b>; a Redis round trip is not free.'],
  [icoSearch(), 'Unfixed slow queries', 'Check N+1 and missing indexes first (Ch 7). A 70 ms scan on 2M rows may just need an index on ' + c('lab_code') + '.'],
], 2, { fs: 19 })}
${box('The senior question', 'Every cache adds consistency bugs, memory cost, and operational work. Before adding ' + c('@Cacheable') + ', ask: <b>should this be cached at all?</b>', 'xanh')}` },

  /* 16. Real incident: Facebook 23 Sep 2010 */
  { t: 'Real incident — Facebook, 23 September 2010', body: `
${fbOutageLoop()}
${box('Prevention in our vocabulary', '<b>1)</b> Never let errors trigger cache evictions · <b>2)</b> Protect the database with a lock or single loader (section 4) · <b>3)</b> Keep serving the last good value when the source fails · <b>4)</b> Roll out configuration changes gradually.', 'xanh')}` },

  /* 17. At work & compared with Node.js */
  { t: 'At work & compared with Node.js', body: two(
    cot(
      `<div style="font-weight:800;color:#245077;font-size:21px">One-paragraph cache contract (next to ${c('CacheCauHinh')})</div>`,
      steps([
        '<b>What &amp; key</b>: cached object &amp; key format',
        '<b>TTL &amp; why</b>: chosen staleness bound',
        '<b>Evict paths</b>: every writer clears key',
        '<b>Redis down</b>: fallback when cache fails',
        '<b>Hit ratio</b>: verified after one week',
      ]),
      box('In LabFlow', 'Only ' + c('lab') + ' (10 min, evicted on status change, after commit) — nothing else on the booking path.', 'xanh')
    ),
    cot(
      `<div style="font-weight:800;color:#b85a2b;font-size:21px">Compared with Node.js</div>`,
      bang(['Concern', 'Spring Boot', 'Node.js'], [
        ['Races', 'Order of events', 'Identical — not a language issue'],
        ['After commit', c('transactionAware()'), 'Delete after ' + c('await tx.commit()') + ' / Prisma ' + c('$transaction')],
        ['1-process stampede', 'Local sync / writer', c('Map') + ' of in-flight promises (50 promises still miss!)'],
        ['Multi-instance', c('lockingRedisCacheWriter'), 'Redis distributed lock across processes'],
      ], { crit: true, co: 16 }),
      box('Key insight', 'Node’s single thread does <b>not</b> stop stampedes — 50 concurrent requests are 50 pending promises that all miss.', 'lam')
    )
  ) },

  /* 18. Practice exercise */
  { t: 'Practice: 30-minute reasoning drill', body: `
${icards([
  [icoNum('1', '#336791'), 'Max stale window', 'In Section 1 (direct SQL), how long at most can the wrong status be served? Which single property caps ' + c('lab') + ' at <b>30 s</b>?'],
  [icoNum('2', '#b85a2b'), '@CachePut vs. slow reader', 'Replace double delete with ' + c('@CachePut') + ' on status change. Does it fix Section 3’s slow-reader race? Explain with the timeline.'],
  [icoNum('3', '#2f7d4f'), 'Stampede math', 'Stats cache: <b>1,000 reads/min</b>, <b>70 ms</b> recompute, <b>30 s</b> TTL, no lock. Roughly how many duplicate queries per expiry?'],
], 3, { fs: 18 })}
${box('Answers', '<b>1)</b> Up to remaining TTL: <b>600 s</b> (+ up to 60 s jitter in default config). Fix: ' + c('labflow.cache.ttl-rieng.lab=30s') + '.<br><b>2)</b> <b>No.</b> The slow reader still writes its old value <i>after</i> your ' + c('@CachePut') + ', overwriting the new one. Only a later delete, TTL, or version check prevents it.<br><b>3)</b> 1,000 / 60 ≈ 17 req/s → 17 × 0.07 s ≈ <b>1 duplicate</b> per expiry (harmless). Stampede matters for hot keys &amp; slow loaders — measure before adding locks.', 'xanh')}` },

  /* 19. Check yourself (Interview round) */
  { t: 'Check yourself — interview round', giua: true, body: `
<ol style="font-size:21px;gap:6px">
<li><b>“Update the database first or delete the cache first?”</b></li>
<li><b>“What is a cache stampede, and how do you prevent it in Spring Data Redis?”</b></li>
<li><b>“Why is ${c('@CacheEvict')} inside a ${c('@Transactional')} flow dangerous?”</b></li>
<li><b>“When would you refuse to add a cache?”</b></li>
</ol>
${box('Answers', '<b>1)</b> Update, commit, then delete. Deleting first lets a reader refill old data before commit; bound the remaining slow-reader race with TTL, delayed double delete, or versions.<br><b>2)</b> Many simultaneous misses on one expired key all hit the DB. Prevent with single-flight lock, early refresh, and TTL jitter — note that ' + c('sync = true') + ' in Spring Data Redis 4.1.2 requires a <b>locking cache writer</b>.<br><b>3)</b> Calling an evicting helper bean inside an open transaction deletes before commit, letting concurrent reads refill old committed values. Use ' + c('transactionAware()') + '.<br><b>4)</b> Decision data, write-heavy data, personal data, or already-fast lookups — fix the query/index first.', 'xanh')}` },

  /* 20. Summary & key terms */
  { t: 'Summary & key terms', body: `
${bang(['Failure mode', 'What we measured', 'Fix'], [
  ['Bypassed write', 'Direct SQL left IOT-01 stale for 600 s → booked under maintenance', 'Route via API + ' + c('@CacheEvict') + ' (or DEL) · deliberate TTL'],
  ['Before-commit evict', 'Helper bean evicted 1.5 s early → reader refilled old ACTIVE', c('RedisCacheManagerBuilder.transactionAware()')],
  ['Slow reader', '1.5 s pause wrote old ACTIVE after clean evict (599 s stale)', 'Bounded TTL · delayed double delete (→ 3 s) · leases'],
  ['Stampede', '50 concurrent misses → 50 queries even with ' + c('sync = true') + ' alone', c('lockingRedisCacheWriter') + ' (→ 1 query) · jitter · early refresh'],
], { crit: true, co: 18 })}
<div style="display:flex;flex-wrap:wrap;gap:8px;font-size:17px">${kw('Invalidation', 'delete stale key')} ${kw('Transaction-aware', 'evict after commit')} ${kw('Double delete', '2nd DEL after delay')} ${kw('Lease / version', 'block stale write')} ${kw('Stampede', 'thundering herd')} ${kw('Jitter', 'random TTL spread')} ${kw('Hit ratio', 'hits ÷ total')}</div>
${box('Next & practice', 'Measure hit ratio per cache; never cache decisions, personal data, or already-fast lookups. <b>Next: Chapter 14 — Scheduled jobs &amp; async</b> · Practice at <b>cuongthai.com/code-lab</b>.', 'lam')}` },
]);
