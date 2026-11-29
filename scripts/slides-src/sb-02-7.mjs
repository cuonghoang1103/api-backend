/**
 * sb-02-7 — Spring Boot · Chapter 2 · Lesson 2.7 "Chapter 2 lab + interview questions" (slide EN, kiểu FU).
 * Nguồn: ngu-canh/bai-web.html (LabStats.java 200 000 bookings, output chạy thật Java 21, thang điểm 10, 5 câu phỏng vấn).
 */
import { lamDeck, java, term, bang, two, box, cards, icards, iconSvg, flow, vsd, c } from './_sb-chung.mjs';

export const deck = {
  key: 'sb-02-7',
  code: 'SB 2.7',
  title: 'Chapter 2 lab + interview questions',
  sub: '200,000 bookings in one Java 21 file — streams, Optional, concurrency, timeouts & interview prep',
};

/* SVG 1 (Slide 3): 4 ẩn dụ đời thường cho 4 phần của lab. */
const officeSvg = () => `<svg viewBox="0 0 1110 295" width="1110" height="295" font-family="Arial">
  <rect x="8" y="10" width="256" height="272" rx="14" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <text x="136" y="48" text-anchor="middle" font-size="20" font-weight="800" fill="#245077">1 · Sorting desk</text>
  <rect x="24" y="70" width="224" height="44" rx="8" fill="#fff" stroke="#336791" stroke-width="2"/>
  <text x="136" y="98" text-anchor="middle" font-size="17" fill="#333">200,000 paper slips</text>
  <path d="M136,116 L136,144" stroke="#336791" stroke-width="3"/><path d="M128,136 L136,149 L144,136 z" fill="#336791"/>
  <rect x="24" y="152" width="224" height="44" rx="8" fill="#336791"/>
  <text x="136" y="180" text-anchor="middle" font-size="17" font-weight="700" fill="#fff">filter → group → sum</text>
  <text x="136" y="232" text-anchor="middle" font-size="18" font-weight="800" fill="#245077">Streams</text>
  <text x="136" y="258" text-anchor="middle" font-size="16" fill="#555">Items 1, 2, 3</text>

  <rect x="288" y="10" width="256" height="272" rx="14" fill="#fff7ef" stroke="#e08a1e" stroke-width="2.5"/>
  <text x="416" y="48" text-anchor="middle" font-size="20" font-weight="800" fill="#b85a2b">2 · Sealed folder</text>
  <rect x="314" y="76" width="92" height="106" rx="8" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2"/>
  <text x="360" y="122" text-anchor="middle" font-size="17" font-weight="700" fill="#1f6b40">Dec 12</text>
  <text x="360" y="154" text-anchor="middle" font-size="16" fill="#555">Lab AI</text>
  <rect x="426" y="76" width="92" height="106" rx="8" fill="#fff" stroke="#e08a1e" stroke-width="2" stroke-dasharray="5 4"/>
  <text x="472" y="122" text-anchor="middle" font-size="17" font-weight="700" fill="#b85a2b">empty</text>
  <text x="472" y="154" text-anchor="middle" font-size="16" fill="#555">Lab Bio</text>
  <text x="416" y="232" text-anchor="middle" font-size="18" font-weight="800" fill="#b85a2b">Optional</text>
  <text x="416" y="258" text-anchor="middle" font-size="16" fill="#555">Item 4 — no null crash</text>

  <rect x="568" y="10" width="256" height="272" rx="14" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="696" y="48" text-anchor="middle" font-size="20" font-weight="800" fill="#1f6b40">3 · 8 tally clerks</text>
  <rect x="584" y="72" width="224" height="38" rx="8" fill="#fff" stroke="#2f7d4f" stroke-width="2"/>
  <text x="696" y="97" text-anchor="middle" font-size="17" fill="#333">8 threads at once</text>
  <path d="M696,112 L696,140" stroke="#2f7d4f" stroke-width="3"/><path d="M688,132 L696,145 L704,132 z" fill="#2f7d4f"/>
  <rect x="584" y="148" width="224" height="44" rx="8" fill="#2f7d4f"/>
  <text x="696" y="176" text-anchor="middle" font-size="17" font-weight="700" fill="#fff">4 status tally boards</text>
  <text x="696" y="232" text-anchor="middle" font-size="18" font-weight="800" fill="#1f6b40">LongAdder</text>
  <text x="696" y="258" text-anchor="middle" font-size="16" fill="#555">Item 5 — zero lost updates</text>

  <rect x="848" y="10" width="254" height="272" rx="14" fill="#fdf0ee" stroke="#c0392b" stroke-width="2.5"/>
  <text x="975" y="48" text-anchor="middle" font-size="20" font-weight="800" fill="#a52a1d">4 · 6 phone calls</text>
  <rect x="862" y="76" width="226" height="46" rx="8" fill="#fff" stroke="#c0392b" stroke-width="2"/>
  <text x="975" y="105" text-anchor="middle" font-size="17" fill="#333">5 answer in 300 ms</text>
  <rect x="862" y="144" width="226" height="46" rx="8" fill="#fff3c4" stroke="#b85a2b" stroke-width="2"/>
  <text x="975" y="173" text-anchor="middle" font-size="17" font-weight="700" fill="#a52a1d">1 hangs 5 s → 500 ms</text>
  <text x="975" y="232" text-anchor="middle" font-size="18" font-weight="800" fill="#a52a1d">Virtual threads</text>
  <text x="975" y="258" text-anchor="middle" font-size="16" fill="#555">Item 6 — timeout + stop</text>
</svg>`;

/* SVG 2 (Slide 4): Phân bố 200 000 lượt đặt (60/20/10/10). */
const distSvg = () => `<svg viewBox="0 0 1110 120" width="1110" height="120" font-family="Arial">
  <text x="0" y="24" font-size="18" font-weight="800" fill="#404040">Deterministic distribution of 200,000 generated bookings (Random seed = 2026):</text>
  <rect x="0" y="38" width="666" height="44" rx="6" fill="#2f7d4f"/>
  <text x="333" y="66" text-anchor="middle" font-size="19" font-weight="800" fill="#fff">APPROVED · 60% (119,744)</text>
  <rect x="670" y="38" width="220" height="44" rx="6" fill="#336791"/>
  <text x="780" y="66" text-anchor="middle" font-size="18" font-weight="800" fill="#fff">PENDING · 20%</text>
  <rect x="894" y="38" width="106" height="44" rx="6" fill="#e08a1e"/>
  <text x="947" y="66" text-anchor="middle" font-size="16" font-weight="800" fill="#fff">REJ 10%</text>
  <rect x="1004" y="38" width="106" height="44" rx="6" fill="#c0392b"/>
  <text x="1057" y="66" text-anchor="middle" font-size="16" font-weight="800" fill="#fff">CAN 10%</text>
  <text x="0" y="108" font-size="16" fill="#666">6 labs · 500 students (sv1..sv500) · 1–4 hours · 61 days starting 2026-11-01 · wrapped in List.copyOf(out)</text>
</svg>`;

/* SVG 3 (Slide 8): Pipeline cho Item 3 cancellationRate. */
const cancelPipeSvg = () => `<svg viewBox="0 0 1110 175" width="1110" height="175" font-family="Arial">
  <defs><marker id="ar3" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#b85a2b"/></marker></defs>
  <rect x="6" y="28" width="206" height="114" rx="12" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <text x="109" y="66" text-anchor="middle" font-size="20" font-weight="800" fill="#245077">all.stream()</text>
  <text x="109" y="96" text-anchor="middle" font-size="17" fill="#555">200,000 bookings</text>
  <text x="109" y="120" text-anchor="middle" font-size="16" fill="#666">(all 4 statuses)</text>

  <line x1="214" y1="85" x2="254" y2="85" stroke="#b85a2b" stroke-width="3" marker-end="url(#ar3)"/>

  <rect x="258" y="28" width="268" height="114" rx="12" fill="#fff7ef" stroke="#e08a1e" stroke-width="2.5"/>
  <text x="392" y="62" text-anchor="middle" font-size="18" font-weight="800" fill="#b85a2b">groupingBy(Booking::lab,</text>
  <text x="392" y="88" text-anchor="middle" font-size="18" font-weight="800" fill="#b85a2b">TreeMap::new, …)</text>
  <text x="392" y="120" text-anchor="middle" font-size="16" fill="#555">6 buckets, sorted by lab name</text>

  <line x1="528" y1="85" x2="568" y2="85" stroke="#b85a2b" stroke-width="3" marker-end="url(#ar3)"/>

  <rect x="572" y="28" width="280" height="114" rx="12" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="712" y="62" text-anchor="middle" font-size="19" font-weight="800" fill="#1f6b40">collectingAndThen</text>
  <text x="712" y="90" text-anchor="middle" font-size="17" fill="#333">count(CANCELLED) / size</text>
  <text x="712" y="118" text-anchor="middle" font-size="16" fill="#555">Math.round(1000.0 * r) / 10.0</text>

  <line x1="854" y1="85" x2="894" y2="85" stroke="#b85a2b" stroke-width="3" marker-end="url(#ar3)"/>

  <rect x="898" y="28" width="206" height="114" rx="12" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <text x="1001" y="62" text-anchor="middle" font-size="19" font-weight="800" fill="#245077">TreeMap output</text>
  <text x="1001" y="92" text-anchor="middle" font-size="17" font-family="Menlo,monospace" fill="#333">Lab AI=10.0</text>
  <text x="1001" y="118" text-anchor="middle" font-size="17" font-family="Menlo,monospace" fill="#333">Lab Mạng=10.4</text>
</svg>`;

/* SVG 4 (Slide 10): HashMap lost updates vs ConcurrentHashMap<Status, LongAdder>. */
const raceSvg = () => `<svg viewBox="0 0 1110 325" width="1110" height="325" font-family="Arial">
  <defs><marker id="arR" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#c0392b"/></marker>
  <marker id="arG" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#2f7d4f"/></marker></defs>

  <rect x="6" y="8" width="536" height="308" rx="14" fill="#fdf0ee" stroke="#c0392b" stroke-width="2.5"/>
  <text x="274" y="42" text-anchor="middle" font-size="22" font-weight="800" fill="#a52a1d">✗ Starter: HashMap.merge (8 threads)</text>
  <rect x="24" y="64" width="126" height="44" rx="8" fill="#fff" stroke="#c0392b" stroke-width="2"/>
  <text x="87" y="92" text-anchor="middle" font-size="17" font-weight="700" fill="#333">Thread 1</text>
  <rect x="24" y="132" width="126" height="44" rx="8" fill="#fff" stroke="#c0392b" stroke-width="2"/>
  <text x="87" y="160" text-anchor="middle" font-size="17" font-weight="700" fill="#333">Thread 2</text>
  <line x1="152" y1="86" x2="306" y2="112" stroke="#c0392b" stroke-width="2.5" marker-end="url(#arR)"/>
  <line x1="152" y1="154" x2="306" y2="128" stroke="#c0392b" stroke-width="2.5" marker-end="url(#arR)"/>
  <text x="230" y="82" text-anchor="middle" font-size="16" fill="#a52a1d">reads 42 → 43</text>
  <text x="230" y="170" text-anchor="middle" font-size="16" fill="#a52a1d">reads 42 → 43</text>
  <rect x="312" y="82" width="212" height="78" rx="10" fill="#fff" stroke="#c0392b" stroke-width="2.5"/>
  <text x="418" y="114" text-anchor="middle" font-size="18" font-weight="800" fill="#a52a1d">HashMap bucket</text>
  <text x="418" y="142" text-anchor="middle" font-size="17" font-family="Menlo,monospace" fill="#333">APPROVED = 43 (!)</text>
  <rect x="24" y="204" width="500" height="90" rx="10" fill="#fff" stroke="#e3a59c" stroke-width="2"/>
  <text x="274" y="234" text-anchor="middle" font-size="18" font-weight="700" fill="#a52a1d">Lost updates + broken internal structure</text>
  <text x="274" y="262" text-anchor="middle" font-size="17" fill="#555">5 runs → 5 wrong APPROVED counts: 41,763 … 63,198</text>
  <text x="274" y="284" text-anchor="middle" font-size="16" fill="#666">Expected: 119,744 — over half the bookings vanished!</text>

  <rect x="568" y="8" width="536" height="308" rx="14" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="836" y="42" text-anchor="middle" font-size="22" font-weight="800" fill="#1f6b40">✓ Fix: ConcurrentHashMap + LongAdder</text>
  <rect x="586" y="64" width="132" height="44" rx="8" fill="#fff" stroke="#2f7d4f" stroke-width="2"/>
  <text x="652" y="92" text-anchor="middle" font-size="17" font-weight="700" fill="#333">Threads 1–4</text>
  <rect x="586" y="132" width="132" height="44" rx="8" fill="#fff" stroke="#2f7d4f" stroke-width="2"/>
  <text x="652" y="160" text-anchor="middle" font-size="17" font-weight="700" fill="#333">Threads 5–8</text>
  <line x1="720" y1="86" x2="774" y2="86" stroke="#2f7d4f" stroke-width="2.5" marker-end="url(#arG)"/>
  <line x1="720" y1="154" x2="774" y2="154" stroke="#2f7d4f" stroke-width="2.5" marker-end="url(#arG)"/>
  <rect x="780" y="64" width="136" height="44" rx="8" fill="#fff3c4" stroke="#e08a1e" stroke-width="2"/>
  <text x="848" y="92" text-anchor="middle" font-size="17" font-weight="700" fill="#b85a2b">Cell[0] += 1</text>
  <rect x="780" y="132" width="136" height="44" rx="8" fill="#fff3c4" stroke="#e08a1e" stroke-width="2"/>
  <text x="848" y="160" text-anchor="middle" font-size="17" font-weight="700" fill="#b85a2b">Cell[1] += 1</text>
  <line x1="918" y1="86" x2="960" y2="114" stroke="#2f7d4f" stroke-width="2.5" marker-end="url(#arG)"/>
  <line x1="918" y1="154" x2="960" y2="128" stroke="#2f7d4f" stroke-width="2.5" marker-end="url(#arG)"/>
  <rect x="966" y="82" width="120" height="78" rx="10" fill="#2f7d4f"/>
  <text x="1026" y="114" text-anchor="middle" font-size="17" font-weight="800" fill="#fff">v.sum()</text>
  <text x="1026" y="142" text-anchor="middle" font-size="17" font-family="Menlo,monospace" fill="#fff">119,744</text>
  <rect x="586" y="204" width="500" height="90" rx="10" fill="#fff" stroke="#9fd0b2" stroke-width="2"/>
  <text x="836" y="234" text-anchor="middle" font-size="18" font-weight="700" fill="#1f6b40">Striped cells avoid single-variable contention</text>
  <text x="836" y="262" text-anchor="middle" font-size="17" fill="#555">Threads update separate cells; sum() totals them</text>
  <text x="836" y="284" text-anchor="middle" font-size="16" fill="#666">All 5 runs exact: 39,907 + 119,744 + 20,260 + 20,089</text>
</svg>`;

/* SVG 5 (Slide 12): Gantt timeline cho fetchAll (6.5s vs 5.0s stuck vs ~500ms). */
const ganttSvg = () => `<svg viewBox="0 0 1110 340" width="1110" height="340" font-family="Arial">
  <line x1="210" y1="34" x2="1090" y2="34" stroke="#bfbfbf" stroke-width="2"/>
  <text x="210" y="22" font-size="16" fill="#666">0 ms</text>
  <text x="310" y="22" text-anchor="middle" font-size="16" fill="#2f7d4f" font-weight="700">300 ms</text>
  <text x="385" y="22" text-anchor="middle" font-size="16" fill="#b85a2b" font-weight="700">500 ms</text>
  <text x="455" y="22" text-anchor="middle" font-size="16" fill="#336791" font-weight="700">700 ms</text>
  <text x="535" y="22" text-anchor="middle" font-size="16" fill="#336791" font-weight="700">1.5 s</text>
  <text x="925" y="22" text-anchor="middle" font-size="16" fill="#c0392b" font-weight="700">5.0 s</text>
  <text x="1090" y="22" text-anchor="end" font-size="16" fill="#c0392b" font-weight="700">6.5 s</text>
  <line x1="385" y1="34" x2="385" y2="325" stroke="#e08a1e" stroke-width="2" stroke-dasharray="6 5"/>
  <line x1="455" y1="34" x2="455" y2="325" stroke="#336791" stroke-width="2" stroke-dasharray="4 4"/>

  <text x="10" y="78" font-size="18" font-weight="800" fill="#a52a1d">1 · Sequential</text>
  <text x="10" y="102" font-size="16" fill="#666">1 lab after another</text>
  <rect x="210" y="56" width="325" height="44" rx="6" fill="#336791"/>
  <text x="372" y="84" text-anchor="middle" font-size="16" font-weight="700" fill="#fff">5 × 300 ms = 1.5 s</text>
  <rect x="539" y="56" width="551" height="44" rx="6" fill="#c0392b"/>
  <text x="814" y="84" text-anchor="middle" font-size="17" font-weight="700" fill="#fff">Lab Cloud hangs 5,000 ms → total 6.5 s (FAIL)</text>

  <text x="10" y="176" font-size="18" font-weight="800" fill="#b85a2b">2 · Parallel, NO</text>
  <text x="10" y="200" font-size="18" font-weight="800" fill="#b85a2b">shutdownNow()</text>
  <rect x="210" y="148" width="100" height="26" rx="4" fill="#2f7d4f"/>
  <text x="260" y="167" text-anchor="middle" font-size="16" fill="#fff">5 labs</text>
  <rect x="210" y="180" width="175" height="28" rx="4" fill="#e08a1e"/>
  <text x="297" y="200" text-anchor="middle" font-size="16" font-weight="700" fill="#fff">timeout 500 ms</text>
  <rect x="388" y="180" width="537" height="28" rx="4" fill="#fdf0ee" stroke="#c0392b" stroke-width="2" stroke-dasharray="6 4"/>
  <text x="656" y="200" text-anchor="middle" font-size="16" font-weight="700" fill="#a52a1d">try-with-resources ex.close() STILL waits 4.5 s! (FAIL)</text>

  <text x="10" y="274" font-size="18" font-weight="800" fill="#1f6b40">3 · Virtual threads</text>
  <text x="10" y="298" font-size="16" fill="#1f6b40">+ timeout + stop</text>
  <rect x="210" y="248" width="100" height="26" rx="4" fill="#2f7d4f"/>
  <text x="260" y="267" text-anchor="middle" font-size="16" fill="#fff">5 labs</text>
  <rect x="210" y="280" width="175" height="28" rx="5" fill="#2f7d4f"/>
  <text x="297" y="300" text-anchor="middle" font-size="16" font-weight="700" fill="#fff">unknown @ 500 ms</text>
  <rect x="392" y="256" width="510" height="48" rx="8" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="647" y="286" text-anchor="middle" font-size="18" font-weight="800" fill="#1f6b40">shutdownNow() interrupts sleep → ~500 ms PASS</text>
</svg>`;

/* SVG 6 (Slide 15): Lazy evaluation pull vs stateful sorted barrier. */
const lazySvg = () => `<svg viewBox="0 0 1110 190" width="1110" height="190" font-family="Arial">
  <defs><marker id="arL" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#2f7d4f"/></marker></defs>
  <rect x="6" y="8" width="676" height="174" rx="12" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="24" y="38" font-size="19" font-weight="800" fill="#1f6b40">Lazy pull: filter(...).findFirst() stops at the first match</text>
  <rect x="26" y="58" width="146" height="62" rx="8" fill="#fff" stroke="#336791" stroke-width="2"/>
  <text x="99" y="85" text-anchor="middle" font-size="17" font-weight="700" fill="#245077">Source list</text>
  <text x="99" y="108" text-anchor="middle" font-size="16" font-family="Menlo,monospace" fill="#555">b1, b2, b3…</text>
  <line x1="174" y1="89" x2="226" y2="89" stroke="#2f7d4f" stroke-width="3" marker-end="url(#arL)"/>
  <text x="200" y="78" text-anchor="middle" font-size="16" font-weight="700" fill="#1f6b40">1 by 1</text>
  <rect x="230" y="58" width="194" height="62" rx="8" fill="#fff" stroke="#e08a1e" stroke-width="2"/>
  <text x="327" y="85" text-anchor="middle" font-size="17" font-weight="700" fill="#b85a2b">filter(APPROVED)</text>
  <text x="327" y="108" text-anchor="middle" font-size="16" fill="#555">intermediate (lazy)</text>
  <line x1="426" y1="89" x2="478" y2="89" stroke="#2f7d4f" stroke-width="3" marker-end="url(#arL)"/>
  <rect x="482" y="58" width="180" height="62" rx="8" fill="#2f7d4f"/>
  <text x="572" y="85" text-anchor="middle" font-size="17" font-weight="800" fill="#fff">findFirst()</text>
  <text x="572" y="108" text-anchor="middle" font-size="16" fill="#e6f5ec">terminal (pulls)</text>
  <text x="24" y="158" font-size="17" fill="#333">No terminal op ⇒ <tspan font-weight="800">zero work</tspan>. With findFirst() ⇒ b3… never touched.</text>

  <rect x="702" y="8" width="402" height="174" rx="12" fill="#fff7ef" stroke="#e08a1e" stroke-width="2.5"/>
  <text x="903" y="40" text-anchor="middle" font-size="19" font-weight="800" fill="#b85a2b">Exception: stateful steps</text>
  <rect x="720" y="60" width="366" height="58" rx="8" fill="#fff" stroke="#c0392b" stroke-width="2"/>
  <text x="903" y="86" text-anchor="middle" font-size="18" font-weight="800" fill="#a52a1d">sorted() · distinct()</text>
  <text x="903" y="109" text-anchor="middle" font-size="16" fill="#555">Must see ALL items before emitting #1</text>
  <text x="903" y="156" text-anchor="middle" font-size="17" fill="#404040">Cannot short-circuit upstream!</text>
</svg>`;

/* SVG 7 (Slide 16): Hai instance Spring cùng đặt slot cuối → race ở DB. */
const bookingRaceSvg = () => `<svg viewBox="0 0 1110 245" width="1110" height="245" font-family="Arial">
  <defs>
    <marker id="arB" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#c0392b"/></marker>
    <marker id="arBlue" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#336791"/></marker>
  </defs>
  <rect x="6" y="18" width="154" height="84" rx="12" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <text x="83" y="54" text-anchor="middle" font-size="20" font-weight="800" fill="#245077">User A</text>
  <text x="83" y="82" text-anchor="middle" font-size="16" fill="#555">POST /bookings</text>

  <rect x="6" y="138" width="154" height="84" rx="12" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <text x="83" y="174" text-anchor="middle" font-size="20" font-weight="800" fill="#245077">User B</text>
  <text x="83" y="202" text-anchor="middle" font-size="16" fill="#555">POST /bookings</text>

  <line x1="162" y1="60" x2="198" y2="60" stroke="#336791" stroke-width="3" marker-end="url(#arBlue)"/>
  <line x1="162" y1="180" x2="198" y2="180" stroke="#336791" stroke-width="3" marker-end="url(#arBlue)"/>

  <rect x="202" y="18" width="276" height="84" rx="12" fill="#fff7ef" stroke="#e08a1e" stroke-width="2.5"/>
  <text x="340" y="52" text-anchor="middle" font-size="18" font-weight="800" fill="#b85a2b">Spring Instance 1 (JVM 1)</text>
  <text x="340" y="80" text-anchor="middle" font-size="16" fill="#555">checks slot → free! → INSERT</text>

  <rect x="202" y="138" width="276" height="84" rx="12" fill="#fff7ef" stroke="#e08a1e" stroke-width="2.5"/>
  <text x="340" y="172" text-anchor="middle" font-size="18" font-weight="800" fill="#b85a2b">Spring Instance 2 (JVM 2)</text>
  <text x="340" y="200" text-anchor="middle" font-size="16" fill="#555">checks slot → free! → INSERT</text>

  <line x1="480" y1="56" x2="684" y2="70" stroke="#c0392b" stroke-width="3" marker-end="url(#arB)"/>
  <line x1="480" y1="184" x2="684" y2="170" stroke="#c0392b" stroke-width="3" marker-end="url(#arB)"/>

  <rect x="492" y="86" width="184" height="68" rx="8" fill="#fff" stroke="#e3a59c" stroke-width="2"/>
  <text x="584" y="114" text-anchor="middle" font-size="16" font-weight="800" fill="#a52a1d">Separate JVMs:</text>
  <text x="584" y="139" text-anchor="middle" font-size="16" fill="#a52a1d">no shared Java lock</text>

  <rect x="690" y="34" width="414" height="172" rx="14" fill="#fdf0ee" stroke="#c0392b" stroke-width="3"/>
  <text x="897" y="74" text-anchor="middle" font-size="22" font-weight="800" fill="#a52a1d">Shared Database (PostgreSQL)</text>
  <text x="897" y="112" text-anchor="middle" font-size="18" fill="#333">Both INSERTs succeed ⇒ <tspan font-weight="800" fill="#a52a1d">DOUBLE BOOKING</tspan></text>
  <rect x="708" y="136" width="378" height="48" rx="8" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2"/>
  <text x="897" y="166" text-anchor="middle" font-size="18" font-weight="800" fill="#1f6b40">The database must be the referee!</text>
</svg>`;

const icStream = iconSvg('<path d="M4 6h16M4 12h10M4 18h6"/><path d="M18 11l3 3-3 3"/>', '#336791');
const icOpt = iconSvg('<rect x="3" y="5" width="18" height="14" rx="2"/><path d="M3 7l9 6 9-6"/>', '#e08a1e');
const icLock = iconSvg('<path d="M12 3v18M5 8l7-5 7 5M5 16l7 5 7-5"/>', '#2f7d4f');
const icClock = iconSvg('<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>', '#c0392b');
const icPin = iconSvg('<path d="M12 17v5"/><path d="M9 11V4h6v7l2 3H7l2-3z"/>', '#c0392b');
const icDb = iconSvg('<ellipse cx="12" cy="5" rx="8" ry="3"/><path d="M4 5v14c0 1.7 3.6 3 8 3s8-1.3 8-3V5"/><path d="M4 12c0 1.7 3.6 3 8 3s8-1.3 8-3"/>', '#336791');
const icMem = iconSvg('<rect x="4" y="4" width="16" height="16" rx="2"/><path d="M9 9h6v6H9z"/>', '#e08a1e');
const icGauge = iconSvg('<path d="M4 17a8 8 0 1 1 16 0"/><path d="M12 17l4-5"/>', '#2f7d4f');

export const slides = lamDeck({ chuong: 'Chapter 2 — Modern Java (2)', bai: '2.7' }, [
  {
    cover: true,
    t: 'Chapter 2 lab:<br>booking statistics,<br>safely in parallel',
    sub: '200,000 LabFlow bookings in one Java 21 file —<br>Streams · Optional · LongAdder · Virtual threads · 5 interview Qs',
  },

  {
    t: 'What you will build & prove in this lesson',
    giua: true,
    body: icards([
      [icStream, 'Part 1 · Streams (Items 1–3)', 'Approved hours per lab, top 3 students with tie-breaking, and cancellation rates across 200,000 bookings.'],
      [icOpt, 'Part 2 · Optional (Item 4)', 'Find the busiest day for one lab — returning <b>Optional.empty()</b> for missing labs, never <b>null</b>.'],
      [icLock, 'Part 3 · Concurrency (Item 5)', 'Fix a live race bug where 8 threads lose over half of all updates — using <b>LongAdder</b>, not coarse locks.'],
      [icClock, 'Part 4 · Timeouts (Item 6)', 'Fetch 6 slow lab APIs in parallel on virtual threads, cut off a 5 s hang at 500 ms, and stop zombie threads.'],
    ], 2, { fs: 19 }) +
    box('One Java 21 file — zero Maven, zero Spring', `Save ${c('LabStats.java')} and run ${c('java LabStats.java')}. A built-in checker grades all 6 items with a deterministic seed (${c('new Random(2026)')}) — then we dissect the <b>5 Chapter 2 interview questions</b>.`, 'lam'),
  },

  {
    t: 'Everyday example first: four desks in an admin office',
    body: `${officeSvg()}
<p style="font-size:23px;margin:0">The LabFlow admin dashboard combines four distinct Java skills on the same 200,000 bookings.</p>
${two(
  box('Why one capstone lab?', 'Seeing Streams, Optional, concurrency and timeouts in <b>one real program</b> cements when each tool fits.', 'xanh'),
  box('Why deterministic data?', `With ${c('new Random(2026)')}, every machine generates the exact same 200,000 records — so expected answers are fixed.`, 'lam'),
)}`,
  },

  {
    t: 'Setup: LabStats.java & the 200,000-booking dataset',
    body: java(`public class LabStats {
    enum Status { PENDING, APPROVED, REJECTED, CANCELLED }
    record Booking(long id, String lab, String student,
                   Status status, int hours, LocalDate date) {}
    static final List<String> LABS = List.of(
        "Lab AI", "Lab IoT", "Lab Mạng", "Lab Robot", "Lab Game", "Lab Cloud");
    static List<Booking> generate(int n) {
        Random r = new Random(2026);                  // same seed => same data everywhere
        // 60% APPROVED, 20% PENDING, 10% REJECTED, 10% CANCELLED; hours 1..4; 61 days
        return List.copyOf(out);
    }
}`, { sm: true, hl: [2, 3, 8] }) +
    distSvg() +
    box('How to run', `Requires <b>Java 21 only</b> — launch directly via single-file source execution: ${c('java LabStats.java')}. Item 1 is already solved as a style template; Items 2–6 are your TODOs.`, 'xanh'),
  },

  {
    t: 'Running the starter: 1/6 PASS + a live race bug',
    body: term(`$ java LabStats.java        # starter, unchanged
200000 bookings, first = Booking[id=1, lab=Lab Game, student=sv198, status=CANCELLED, hours=1, …]
PASS 1 approvedHoursPerLab
FAIL 2 top3Students — TODO 2
FAIL 3 cancellationRate — TODO 3
FAIL 4 busiestDay — TODO 4
FAIL 5 countConcurrently x5
     got  [{PENDING=23448, APPROVED=41763, REJECTED=15524, CANCELLED=15486},
           {PENDING=23801, APPROVED=45036, …}, …, {PENDING=31464, APPROVED=63198, …}]
     want [{PENDING=39907, APPROVED=119744, REJECTED=20260, CANCELLED=20089}]
FAIL 6 fetchAll under 700 ms — TODO 6
1/6 PASS`, { sm: true, hl: [7, 8, 9, 10] }) +
    two(
      box('5 runs, 5 different wrong totals', 'Starter <code class="i">StatusCounter</code> uses <code class="i">HashMap.merge</code>. Fine on 1 thread; on 8 threads it loses more than half of the 200,000 updates (lesson 2.4).', 'do2'),
      box('Silent exceptions inside executors', 'Notice <b>no exception reached main</b>: errors thrown inside <code class="i">ExecutorService.submit()</code> vanish unless someone calls <code class="i">get()</code> (lesson 2.3).', ''),
    ),
  },

  {
    t: 'The six lab items — Chapter 2 skill map',
    body: bang(['Item', 'What it computes', 'Exact expected output', 'Lesson'], [
      ['1 · approvedHoursPerLab', 'Total APPROVED hours per lab, sorted keys (sample)', `${c('{Lab AI=49966, …, Lab Robot=49987}')}`, '2.1'],
      ['2 · top3Students', 'Top 3 students by APPROVED hours; tie → name asc', `${c('[sv467=725, sv355=721, sv321=713]')}`, '2.1'],
      ['3 · cancellationRate', 'CANCELLED ÷ total per lab (%), rounded to 0.1', `${c('{Lab AI=10.0, …, Lab Mạng=10.4, …}')}`, '2.1'],
      ['4 · busiestDay', 'Date with max APPROVED hours; tie → earliest; empty if none', `${c('Optional[2026-12-12] Optional.empty')}`, '2.2'],
      ['5 · StatusCounter', 'Thread-safe counter for 8 writers across 5 identical runs', `${c('{PENDING=39907, APPROVED=119744, …}')}`, '2.4'],
      ['6 · fetchAll', '6 labs in parallel (300 ms; Lab Cloud 5 s), 500 ms timeout', `${c('[Lab AI: open, …, Lab Cloud: unknown] fast')}`, '2.3 · 2.5'],
    ], { co: 18, crit: true }) +
    box('Goal', `All six lines print <b>PASS</b> (${c('6/6 PASS')}) — with clean streams, zero ${c('null')}, zero coarse ${c('synchronized')}, and no 5-second background threads left behind.`, 'xanh'),
  },

  {
    t: 'Part 1 — Streams: Items 1 & 2 (top3Students)',
    body: java(`static Map<String, Integer> approvedHoursPerLab(List<Booking> all) { // Item 1 (sample)
    return all.stream().filter(b -> b.status() == Status.APPROVED)
        .collect(Collectors.groupingBy(Booking::lab, TreeMap::new, Collectors.summingInt(Booking::hours)));
}
static List<String> top3Students(List<Booking> all) { // Item 2: hours desc, tie -> name asc
    return all.stream().filter(b -> b.status() == Status.APPROVED)
        .collect(Collectors.groupingBy(Booking::student, Collectors.summingInt(Booking::hours)))
        .entrySet().stream()
        .sorted(Map.Entry.<String, Integer>comparingByValue().reversed()
            .thenComparing(Map.Entry.comparingByKey()))
        .limit(3).map(e -> e.getKey() + "=" + e.getValue()).toList();
}`, { sm: true, hl: [9, 10] }) +
    vsd(
      `<p style="font-size:18px;margin:0">${c('comparingByValue().thenComparing(comparingByKey()).reversed()')}</p><p style="font-size:18px;margin:5px 0 0">Calling ${c('.reversed()')} last flips <b>both</b> hours and name — breaking tie order and failing inference.</p>`,
      `<p style="font-size:18px;margin:0">${c('Map.Entry.<String, Integer>comparingByValue().reversed()')}</p><p style="font-size:18px;margin:5px 0 0">Reverses <b>only</b> hours; ${c('thenComparing(comparingByKey())')} keeps names asc → ${c('[sv467=725, sv355=721, sv321=713]')}</p>`,
      '✗ Trap: reversing the whole comparator', '✓ Fix: type witness + scoped reversed()',
    ),
  },

  {
    t: 'Part 1 — Streams: Item 3 (cancellationRate)',
    body: cancelPipeSvg() +
    java(`static Map<String, Double> cancellationRate(List<Booking> all) {
    return all.stream().collect(Collectors.groupingBy(
        Booking::lab, TreeMap::new,
        Collectors.collectingAndThen(Collectors.toList(), l ->
            Math.round(1000.0 * l.stream()
                .filter(b -> b.status() == Status.CANCELLED).count() / l.size()) / 10.0)
    ));
}`, { sm: true, hl: [3, 4, 5, 6] }) +
    box('Why 1000.0 / 10.0 instead of filtering first?', `We need <b>total bookings per lab</b> as the denominator, so do NOT filter before ${c('groupingBy')}. Multiply ratio by ${c('1000.0')}, round to nearest integer, then divide by ${c('10.0')} → ${c('{Lab AI=10.0, Lab Cloud=9.9, Lab Game=9.9, Lab IoT=10.1, Lab Mạng=10.4, Lab Robot=10.0}')}.`, 'lam'),
  },

  {
    t: 'Part 2 — Optional: Item 4 (busiestDay)',
    body: java(`static Optional<LocalDate> busiestDay(List<Booking> all, String lab) {
    return all.stream()
        .filter(b -> b.lab().equals(lab) && b.status() == Status.APPROVED)
        .collect(Collectors.groupingBy(Booking::date, TreeMap::new,
            Collectors.summingInt(Booking::hours)))
        .entrySet().stream()
        .max(Map.Entry.<LocalDate, Integer>comparingByValue()
            .thenComparing(Map.Entry.comparingByKey(Comparator.reverseOrder())))
        .map(Map.Entry::getKey);
}`, { sm: true, hl: [7, 8, 9] }) +
    vsd(
      `<p style="font-size:19px;margin:0">Returning ${c('null')} when a lab has no rows, or calling ${c('opt.get()')} without checking.</p><p style="font-size:18px;margin:6px 0 0">Crashes on ${c('"Lab Bio"')} with <b class="do">NoSuchElementException</b> or <b class="do">NullPointerException</b>.</p>`,
      `<p style="font-size:19px;margin:0">${c('max(…).map(Map.Entry::getKey)')} returns ${c('Optional<LocalDate>')} directly.</p><p style="font-size:18px;margin:6px 0 0">Tie-break trick: inside ${c('max()')}, ${c('Comparator.reverseOrder()')} on date picks the <b>earliest</b> date. Output: ${c('Optional[2026-12-12] Optional.empty')}.</p>`,
      '✗ Wrong: null or Optional.get()', '✓ Right: terminal Optional + earliest tie-break',
    ),
  },

  {
    t: 'Part 3 — Concurrency: why HashMap loses updates',
    body: `${raceSvg()}
${two(
  box('What went wrong in the starter?', '8 threads called <code class="i">HashMap.merge()</code> on just 4 status keys at the same time. Two threads read the same count, add 1, and overwrite each other — classic lost update.', 'do2'),
  box('Why LongAdder beats a single counter', 'Under heavy write contention on 4 hot keys, <code class="i">LongAdder</code> spreads increments across separate internal cells and only sums them when <code class="i">snapshot()</code> reads.', 'xanh'),
)}`,
  },

  {
    t: 'Part 3 — Concurrency: Item 5 (StatusCounter) solution',
    body: java(`static class StatusCounter {
    // LongAdder stripes writes across cells — beats synchronized & AtomicInteger on 4 hot keys
    private final ConcurrentHashMap<Status, LongAdder> counts = new ConcurrentHashMap<>();
    void record(Booking b) { counts.computeIfAbsent(b.status(), k -> new LongAdder()).increment(); }
    Map<Status, Long> snapshot() {
        Map<Status, Long> m = new EnumMap<>(Status.class);
        counts.forEach((k, v) -> m.put(k, v.sum()));
        return m;
    }
}`, { sm: true, hl: [3, 4, 7] }) +
    bang(['Structure', 'Thread-safe?', 'Contention on 4 hot keys (8 writers)', 'Verdict'], [
      [c('HashMap.merge'), '<span class="do">No</span>', 'Lost updates — 5 different wrong totals in 5 runs', '<span class="do">Broken</span>'],
      [c('synchronized'), '<span class="xanh">Yes</span>', 'Serializes all 8 threads behind one lock', 'Slowest correct'],
      [c('ConcurrentHashMap + AtomicInteger'), '<span class="xanh">Yes</span>', 'Lock-free, but 8 threads CAS-retry the same 4 cache lines', 'Better, still contends'],
      [c('ConcurrentHashMap + LongAdder'), '<span class="xanh">Yes</span>', 'Striped cells per thread; exact sum on snapshot()', '<span class="xanh">Best for hot counters</span>'],
    ], { co: 18, crit: true, hl: [3] }),
  },

  {
    t: 'Part 4 — Timeout: why fetchAll must time out & stop',
    body: `${ganttSvg()}
${box('Two requirements in Item 6 (rubric: Timeouts — 1 pt)', `<b>1) Bound latency:</b> 5 labs take 300 ms each while <code class="i">Lab Cloud</code> hangs 5 s — all 6 must return in <code class="i">LABS</code> order under 700 ms, with <code class="i">"Lab Cloud: unknown"</code> at 500 ms.<br><b>2) Stop zombie work:</b> <code class="i">try (ExecutorService ex = …)</code> calls <code class="i">ex.close()</code>, which waits for unfinished tasks — unless you call <code class="i">ex.shutdownNow()</code> first!`, 'lam')}`,
  },

  {
    t: 'Part 4 — Timeout: Item 6 (fetchAll) code & traps',
    body: java(`static List<String> fetchAll() {
    try (ExecutorService ex = Executors.newVirtualThreadPerTaskExecutor()) {
        List<CompletableFuture<String>> fs = LABS.stream()
            .map(lab -> CompletableFuture.supplyAsync(() -> {
                    try { return fetchLabInfo(lab); }
                    catch (InterruptedException e) { throw new CompletionException(e); }
                }, ex)
                .completeOnTimeout(lab + ": unknown", 500, TimeUnit.MILLISECONDS))
            .toList();
        List<String> out = fs.stream().map(CompletableFuture::join).toList();
        ex.shutdownNow();           // do not wait 5 s for Lab Cloud to finish sleeping
        return out;
    }
}`, { sm: true, hl: [2, 8, 10, 11] }) +
    vsd(
      `<p style="font-size:18px;margin:0">Using ${c('orTimeout')} (throws exception instead of fallback) or omitting ${c('ex.shutdownNow()')} — ${c('try-with-resources')} hangs 5 s waiting for Lab Cloud.</p>`,
      `<p style="font-size:18px;margin:0">${c('completeOnTimeout')} yields ${c('"Lab Cloud: unknown"')} at 500 ms, streaming ${c('fs')} keeps ${c('LABS')} order, and ${c('shutdownNow()')} interrupts the stuck sleep immediately.</p>`,
      '✗ Traps: orTimeout / missing shutdownNow()', '✓ Fix: fallback value + interrupt on exit',
    ),
  },

  {
    t: 'Done when: 6/6 PASS, rubric & stretch challenges',
    body: two(
      term(`$ java LabStats.java   # after all TODOs
200000 bookings, first = Booking[id=1, …]
PASS 1 approvedHoursPerLab
PASS 2 top3Students
PASS 3 cancellationRate
PASS 4 busiestDay
PASS 5 countConcurrently x5
PASS 6 fetchAll under 700 ms
6/6 PASS`, { sm: true, hl: [9] }),
      bang(['Rubric criterion', 'Pts', 'What is checked'], [
        ['Correctness', '6', '1 pt per PASS; Item 5 passes 3 separate runs'],
        ['Streams read well', '1', 'Pipeline ≤ ~6 steps; no side effects in map/filter'],
        ['Null-safety', '1', 'Item 4 returns Optional; zero null in your code'],
        ['Concurrency choice', '1', '1-line comment: why not synchronized / AtomicInteger'],
        ['Timeouts', '1', '≤ ~500 ms cap + no threads left running for 5 s'],
      ], { co: 17, crit: true }),
      'r46',
    ) +
    box('No cheating & stretch challenges (optional)', `<b>Forbidden:</b> no ${c('Thread.sleep')} to wait for threads, no coarse ${c('synchronized')}, no ${c('Optional.get()')}.<br><b>Stretch 1 (JFR + GC):</b> run with ${c('-Xmx64m -XX:StartFlightRecording=filename=r.jfr')} + ${c('jfr view gc-pauses r.jfr')} — reference solution: <b>11 GC pauses, median 1.35 ms, max 7.98 ms</b>, and still passes at ${c('-Xmx32m')}.<br><b>Stretch 2:</b> replace 8-thread ingest with parallel stream + ${c('Collectors.groupingByConcurrent')} — measure 3×: is it faster?`, 'xanh'),
  },

  {
    t: 'Interview Q1 & Q2: Lazy streams & Optional rules',
    body: lazySvg() +
    two(
      box('Q1 · “Explain lazy evaluation with an example”', `<ul style="margin:4px 0 0;font-size:19px"><li>Intermediate ops (${c('filter')}, ${c('map')}) only <b>describe</b> the pipeline</li><li>Elements flow 1-by-1 only when a <b>terminal op</b> pulls them</li><li>${c('filter(…).findFirst()')} stops at the first match; no terminal op = no work</li><li>Stateful ops (${c('sorted')}) must see everything first</li></ul>`, 'lam'),
      box('Q2 · “Where should / shouldn’t you use Optional?”', `<ul style="margin:4px 0 0;font-size:19px"><li><b class="xanh">USE:</b> return types that may find nothing (${c('findById')}, ${c('busiestDay')})</li><li><b class="do">AVOID:</b> class fields, method parameters, or collections</li><li>Unwrap with ${c('map')} / ${c('orElseGet')} / ${c('orElseThrow')}</li><li>Never call raw ${c('get()')} without presence check</li></ul>`, ''),
    ),
  },

  {
    t: 'Interview Q3: Two users book the last slot at once',
    body: bookingRaceSvg() +
    cards([
      ['1 · Unique / exclusion constraint', 'Let PostgreSQL enforce the invariant at the schema level — the second conflicting <b>INSERT</b> fails cleanly with a constraint violation.'],
      ['2 · SELECT … FOR UPDATE', 'Lock the target slot row inside a transaction until commit so the second request waits and sees the updated state.'],
      ['3 · Optimistic locking (Ch 7)', 'Add a version column: both read version 1, first updates to version 2, second update matches 0 rows and retries or returns conflict.'],
    ], 3),
  },

  {
    t: 'Interview Q4: Virtual threads — 4 things to check',
    body: box('Short answer: YES — if the API is I/O-bound on Java 21+', `Turn it on in Spring Boot with ${c('spring.threads.virtual.enabled=true')}. Before shipping to production, check these four things:`, 'xanh') +
    icards([
      [icPin, '1 · synchronized pinning (Java 21)', 'Blocking I/O inside a <b>synchronized</b> block pins the carrier OS thread on Java 21 — audit critical paths and replace with <b>ReentrantLock</b>.'],
      [icDb, '2 · DB connection pool limit', 'Virtual threads lift the Tomcat thread cap, so your <b>DB pool size</b> (e.g., HikariCP) immediately becomes the real concurrency ceiling.'],
      [icMem, '3 · ThreadLocal usage', 'With thousands of virtual threads instead of 200 pooled threads, heavy <b>ThreadLocal</b> buffers or caches can blow up heap memory.'],
      [icGauge, '4 · Load-test before & after', 'Measure real throughput, tail latency and memory under realistic I/O load — never assume virtual threads speed up CPU-bound code.'],
    ], 2, { fs: 19 }),
  },

  {
    t: 'Interview Q5: Service slows down → exit code 137',
    giua: true,
    body: flow([
      { t: '1 · Memory trend', s: 'compare jvm.memory.used', mau: '#336791' },
      { t: '2 · Find retainers', s: 'histogram / heap dump', mau: '#e08a1e' },
      { t: '3 · Check limits', s: '-Xmx / MaxRAMPercentage', mau: '#c0392b' },
      { t: '4 · Profile JFR', s: 'GC pauses & alloc sites', mau: '#2f7d4f' },
    ], { h: 150, fs: 21 }) +
    two(
      box('What exit code 137 means', '<b>128 + 9 (SIGKILL)</b> — the container OOM killer terminated the JVM. Slowing down over hours before crashing points to growing <b>heap or non-heap memory</b> forcing ever-longer GC pauses.', 'do2'),
      box('How to structure your interview answer', `<ul style="margin:4px 0 0;font-size:19px"><li>Plot ${c('jvm.memory.used')} (heap + non-heap) over hours</li><li>Take a class histogram or heap dump to see what stays reachable</li><li>Verify ${c('-Xmx')} / ${c('MaxRAMPercentage')} against the container limit</li><li>Record JFR to inspect GC pauses &amp; hot allocation sites</li></ul>`, 'lam'),
    ),
  },

  {
    t: 'Check yourself',
    giua: true,
    body: `<ol style="font-size:25px;gap:10px">
<li>Why did starter ${c('StatusCounter')} produce 5 different wrong totals — and why did no exception reach ${c('main')}?</li>
<li>In ${c('fetchAll()')}, why isn’t ${c('completeOnTimeout')} alone enough inside ${c('try-with-resources')}?</li>
<li>Two users book the last slot across two Spring instances. Why does ${c('synchronized')} or ${c('AtomicInteger')} fail?</li>
</ol>
${box('Answers', `1) Unsynchronized ${c('HashMap.merge')} suffers lost updates under 8 threads; exceptions in ${c('ExecutorService.submit()')} stay inside the Future unless ${c('get()')} is called.<br>2) ${c('ex.close()')} still waits 5 s for the sleeping ${c('Lab Cloud')} thread unless you call ${c('ex.shutdownNow()')} first.<br>3) Java locks/atomics protect only one JVM — across multiple instances, the database (unique/exclusion constraint, ${c('SELECT … FOR UPDATE')}, or optimistic locking) must decide.`, 'xanh')}`,
  },

  {
    t: 'Summary — Chapter 2 complete',
    giua: true,
    body: `<ul style="font-size:25px;gap:9px">
<li><b>Streams:</b> declarative pipelines (${c('groupingBy')}, ${c('collectingAndThen')}); watch comparator ${c('.reversed()')} scope and lazy vs stateful ops</li>
<li><b>Optional:</b> return type for absent results (${c('busiestDay')}) — never fields/params, never raw ${c('get()')}</li>
<li><b>Concurrency:</b> ${c('ConcurrentHashMap')} + ${c('LongAdder')} beats coarse locks and ${c('AtomicInteger')} on hot counters</li>
<li><b>Timeouts:</b> virtual threads + ${c('completeOnTimeout')} + ${c('shutdownNow()')} bound latency and stop hanging work</li>
<li><b>Interviews:</b> DB enforces cross-instance races; audit pinning/pool/ThreadLocal for virtual threads; trace exit 137 with metrics, heap dumps &amp; JFR</li>
</ul>
${box('Next up — Chapter 3: Spring Core', 'Now that Modern Java is solid, we step into Spring Boot itself: IoC container, beans, dependency injection and auto-configuration.', 'lam')}`,
  },
]);
