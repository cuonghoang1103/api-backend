/**
 * sb-02-4 — Spring Boot · Chapter 2 · Lesson 2.4 "Race conditions, locks and atomic types" (slide EN, kiểu FU).
 * Nguồn: ngu-canh/bai-web.html (Temurin 21.0.12.1 trong container 4 CPU; Spring Boot 4.1.2 — chạy 18/11/2026).
 */
import { lamDeck, java, js, term, runJava, bang, two, cot, box, steps, icards, iconSvg, vsd, kw, c } from './_sb-chung.mjs';

export const deck = {
  key: 'sb-02-4',
  code: 'SB 2.4',
  title: 'Race conditions, locks and atomic types',
  sub: 'Lost updates · ConcurrentHashMap · volatile · deadlock · stateless Spring beans',
};

/* 0. Lesson roadmap strip: Spring concurrency bridge from Lesson 2.3 to Lesson 2.4. */
const lessonMapSvg = () => `<svg viewBox="0 0 1110 92" width="1110" height="92" style="flex:0 0 auto;display:block" font-family="Arial">
  <defs>
    <marker id="lmO" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#b85a2b"/></marker>
    <marker id="lmR" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#c0392b"/></marker>
  </defs>
  <rect x="4" y="6" width="236" height="80" rx="10" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <text x="122" y="38" text-anchor="middle" font-size="18" font-weight="800" fill="#245077">200+ HTTP threads</text>
  <text x="122" y="64" text-anchor="middle" font-size="16" fill="#555">Lesson 2.3 (concurrent)</text>

  <line x1="242" y1="46" x2="280" y2="46" stroke="#b85a2b" stroke-width="3" marker-end="url(#lmO)"/>

  <rect x="286" y="6" width="246" height="80" rx="10" fill="#fff7ef" stroke="#e08a1e" stroke-width="2.5"/>
  <text x="409" y="38" text-anchor="middle" font-size="18" font-weight="800" fill="#b85a2b">Shared JVM heap</text>
  <text x="409" y="64" text-anchor="middle" font-size="16" fill="#555">fields · maps · beans</text>

  <line x1="534" y1="46" x2="572" y2="46" stroke="#c0392b" stroke-width="3" marker-end="url(#lmR)"/>

  <rect x="578" y="6" width="528" height="80" rx="10" fill="#fdf0ee" stroke="#c0392b" stroke-width="2.5"/>
  <text x="842" y="36" text-anchor="middle" font-size="18" font-weight="800" fill="#a52a1d">4 concurrency failures reproduced &amp; fixed</text>
  <text x="842" y="64" text-anchor="middle" font-size="16" font-weight="700" fill="#404040">Lost updates · Check-then-act · Visibility · Deadlock</text>
</svg>`;

/* 1. Everyday picture: two ATMs (race condition) & one-lane bridge (deadlock). */
const everydaySvg = () => `<svg viewBox="0 0 1110 295" width="1110" height="295" font-family="Arial">
  <defs>
    <marker id="arR" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#c0392b"/></marker>
    <marker id="arB" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#336791"/></marker>
    <marker id="arO" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#e08a1e"/></marker>
  </defs>
  <rect x="8" y="6" width="536" height="282" rx="14" fill="#fdf0ee" stroke="#c0392b" stroke-width="2.5"/>
  <text x="276" y="38" text-anchor="middle" font-size="20" font-weight="800" fill="#a52a1d">Race condition: two ATMs, same second</text>
  <rect x="128" y="54" width="296" height="48" rx="10" fill="#fff" stroke="#b85a2b" stroke-width="2.5"/>
  <text x="276" y="85" text-anchor="middle" font-size="18" font-weight="800" fill="#262626">Shared balance: 1,000,000 đ</text>
  <line x1="210" y1="104" x2="145" y2="142" stroke="#c0392b" stroke-width="3" marker-end="url(#arR)"/>
  <line x1="342" y1="104" x2="407" y2="142" stroke="#c0392b" stroke-width="3" marker-end="url(#arR)"/>
  <rect x="30" y="146" width="226" height="86" rx="10" fill="#fff" stroke="#c0392b" stroke-width="2"/>
  <text x="143" y="172" text-anchor="middle" font-size="18" font-weight="800" fill="#336791">ATM 1</text>
  <text x="143" y="196" text-anchor="middle" font-size="16" fill="#404040">reads 1,000,000 đ</text>
  <text x="143" y="218" text-anchor="middle" font-size="16" fill="#555">pays out &amp; writes back</text>
  <rect x="296" y="146" width="226" height="86" rx="10" fill="#fff" stroke="#c0392b" stroke-width="2"/>
  <text x="409" y="172" text-anchor="middle" font-size="18" font-weight="800" fill="#b85a2b">ATM 2</text>
  <text x="409" y="196" text-anchor="middle" font-size="16" fill="#404040">reads 1,000,000 đ</text>
  <text x="409" y="218" text-anchor="middle" font-size="16" fill="#555">pays out &amp; writes back</text>
  <text x="276" y="268" text-anchor="middle" font-size="17" font-weight="700" fill="#a52a1d">Both dispense — one withdrawal vanishes from the books</text>

  <rect x="566" y="6" width="536" height="282" rx="14" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <text x="834" y="38" text-anchor="middle" font-size="20" font-weight="800" fill="#245077">Deadlock: two cars on a one-lane bridge</text>
  <text x="834" y="68" text-anchor="middle" font-size="17" font-weight="800" fill="#c0392b">neither reverses — stuck forever</text>
  <path d="M598,218 Q640,204 682,218 T766,218 T850,218 T934,218 T1018,218 T1072,218" fill="none" stroke="#6aa0cc" stroke-width="3"/>
  <path d="M620,234 Q662,220 704,234 T788,234 T872,234 T956,234 T1040,234" fill="none" stroke="#9ac0df" stroke-width="2.5"/>
  <path d="M602,190 L602,208 M1066,190 L1066,208 M690,190 Q834,218 978,190" fill="none" stroke="#6c8094" stroke-width="4"/>
  <rect x="596" y="172" width="476" height="18" rx="4" fill="#c9d5e2" stroke="#336791" stroke-width="2"/>
  <!-- Car A (left, facing right) -->
  <rect x="668" y="138" width="136" height="30" rx="8" fill="#336791"/>
  <path d="M694,138 L712,118 L768,118 L784,138 z" fill="#4f85b2"/>
  <circle cx="698" cy="170" r="10" fill="#262626" stroke="#fff" stroke-width="2"/>
  <circle cx="776" cy="170" r="10" fill="#262626" stroke="#fff" stroke-width="2"/>
  <line x1="690" y1="106" x2="778" y2="106" stroke="#336791" stroke-width="3" marker-end="url(#arB)"/>
  <text x="734" y="92" text-anchor="middle" font-size="16" font-weight="700" fill="#245077">Car A</text>
  <!-- Car B (right, facing left) -->
  <rect x="864" y="138" width="136" height="30" rx="8" fill="#e08a1e"/>
  <path d="M884,138 L900,118 L956,118 L974,138 z" fill="#f0a84b"/>
  <circle cx="892" cy="170" r="10" fill="#262626" stroke="#fff" stroke-width="2"/>
  <circle cx="970" cy="170" r="10" fill="#262626" stroke="#fff" stroke-width="2"/>
  <line x1="978" y1="106" x2="890" y2="106" stroke="#e08a1e" stroke-width="3" marker-end="url(#arO)"/>
  <text x="934" y="92" text-anchor="middle" font-size="16" font-weight="700" fill="#b85a2b">Car B</text>
  <!-- Stalemate mark -->
  <circle cx="834" cy="150" r="16" fill="#fdf0ee" stroke="#c0392b" stroke-width="2.5"/>
  <text x="834" y="156" text-anchor="middle" font-size="18" font-weight="800" fill="#c0392b">✗</text>
  <text x="834" y="268" text-anchor="middle" font-size="17" font-weight="700" fill="#245077">Lock order = "northbound always waits" — no stalemate</text>
</svg>`;

/* 2. Interleaving timeline for count++ (getfield -> iadd -> putfield). */
const countRaceSvg = () => `<svg viewBox="0 0 1110 196" width="1110" height="196" font-family="Arial">
  <defs><marker id="tm" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#888"/></marker></defs>
  <text x="8" y="50" font-size="19" font-weight="800" fill="#336791">Thread 1</text>
  <text x="8" y="132" font-size="19" font-weight="800" fill="#b85a2b">Thread 2</text>
  <line x1="112" y1="43" x2="848" y2="43" stroke="#c9dbec" stroke-width="3"/>
  <line x1="112" y1="125" x2="848" y2="125" stroke="#f0d2b8" stroke-width="3"/>
  <!-- Thread 1 boxes -->
  <rect x="118" y="18" width="186" height="48" rx="9" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <text x="211" y="48" text-anchor="middle" font-size="17" font-weight="700" fill="#245077" font-family="Menlo,monospace">getfield → 41</text>
  <rect x="336" y="18" width="176" height="48" rx="9" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <text x="424" y="48" text-anchor="middle" font-size="17" font-weight="700" fill="#245077" font-family="Menlo,monospace">iadd → 42</text>
  <rect x="544" y="18" width="194" height="48" rx="9" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <text x="641" y="48" text-anchor="middle" font-size="17" font-weight="700" fill="#245077" font-family="Menlo,monospace">putfield (42)</text>
  <!-- Thread 2 boxes (interleaved) -->
  <rect x="218" y="100" width="186" height="48" rx="9" fill="#fff7ef" stroke="#e08a1e" stroke-width="2.5"/>
  <text x="311" y="130" text-anchor="middle" font-size="17" font-weight="700" fill="#b85a2b" font-family="Menlo,monospace">getfield → 41</text>
  <rect x="436" y="100" width="176" height="48" rx="9" fill="#fff7ef" stroke="#e08a1e" stroke-width="2.5"/>
  <text x="524" y="130" text-anchor="middle" font-size="17" font-weight="700" fill="#b85a2b" font-family="Menlo,monospace">iadd → 42</text>
  <rect x="644" y="100" width="194" height="48" rx="9" fill="#fdf0ee" stroke="#c0392b" stroke-width="3"/>
  <text x="741" y="130" text-anchor="middle" font-size="17" font-weight="700" fill="#c0392b" font-family="Menlo,monospace">putfield (42)</text>
  <!-- Result box -->
  <rect x="872" y="14" width="230" height="140" rx="12" fill="#fdf0ee" stroke="#c0392b" stroke-width="2.5"/>
  <text x="987" y="48" text-anchor="middle" font-size="19" font-weight="700" fill="#1f6b40">Expected: 43</text>
  <text x="987" y="82" text-anchor="middle" font-size="22" font-weight="800" fill="#c0392b">Actual: 42</text>
  <text x="987" y="114" text-anchor="middle" font-size="17" font-weight="700" fill="#a52a1d">1 increment LOST!</text>
  <text x="987" y="140" text-anchor="middle" font-size="16" fill="#666">overwrites Thread 1</text>
  <!-- Time axis -->
  <line x1="118" y1="184" x2="830" y2="184" stroke="#888" stroke-width="2.5" marker-end="url(#tm)"/>
  <text x="475" y="172" text-anchor="middle" font-size="16" fill="#666">time →  (both threads read 41 before either writes 42)</text>
</svg>`;

/* 3. Proportional benchmark bars for Counter.java (4 threads x 1,000,000). */
const counterBarsSvg = () => `<svg viewBox="0 0 1110 132" width="1110" height="132" font-family="Arial">
  <g font-size="18" font-weight="700">
    <text x="0" y="24" fill="#c0392b" font-family="Menlo,monospace">plain++</text>
    <rect x="172" y="6" width="37" height="24" rx="5" fill="#c0392b"/>
    <text x="221" y="24" font-size="17" fill="#c0392b">10 ms — 1,325,539 (WRONG: speed of a wrong answer)</text>

    <text x="0" y="57" fill="#1f6b40" font-family="Menlo,monospace">LongAdder</text>
    <rect x="172" y="39" width="55" height="24" rx="5" fill="#2f7d4f"/>
    <text x="239" y="57" font-size="17" fill="#1f6b40">15 ms — 4,000,000 ✓ fastest under heavy contention</text>

    <text x="0" y="90" fill="#245077" font-family="Menlo,monospace">AtomicInteger</text>
    <rect x="172" y="72" width="238" height="24" rx="5" fill="#336791"/>
    <text x="422" y="90" font-size="17" fill="#245077">65 ms — 4,000,000 ✓ lock-free CPU CAS</text>

    <text x="0" y="123" fill="#b85a2b" font-family="Menlo,monospace">synchronized</text>
    <rect x="172" y="105" width="520" height="24" rx="5" fill="#e08a1e"/>
    <text x="704" y="123" font-size="17" fill="#b85a2b">142 ms — 4,000,000 ✓ threads queue</text>
  </g>
</svg>`;

/* 4. Three counter mechanisms compared visually. */
const mechanicsSvg = () => `<svg viewBox="0 0 1110 202" width="1110" height="202" style="flex:0 0 auto;display:block" font-family="Arial">
  <defs>
    <marker id="mcO" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#b85a2b"/></marker>
    <marker id="mcB" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#336791"/></marker>
    <marker id="mcG" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#2f7d4f"/></marker>
  </defs>
  <!-- Panel 1: synchronized -->
  <rect x="4" y="4" width="352" height="194" rx="12" fill="#fff7ef" stroke="#e08a1e" stroke-width="2.5"/>
  <text x="180" y="34" text-anchor="middle" font-size="19" font-weight="800" fill="#b85a2b">synchronized (monitor)</text>
  <rect x="20" y="76" width="46" height="36" rx="6" fill="#fff" stroke="#e08a1e" stroke-width="2"/>
  <text x="43" y="100" text-anchor="middle" font-size="16" font-weight="700" fill="#555">T3</text>
  <rect x="76" y="76" width="46" height="36" rx="6" fill="#fff" stroke="#e08a1e" stroke-width="2"/>
  <text x="99" y="100" text-anchor="middle" font-size="16" font-weight="700" fill="#555">T2</text>
  <line x1="126" y1="94" x2="158" y2="94" stroke="#b85a2b" stroke-width="2.5" marker-end="url(#mcO)"/>
  <rect x="164" y="58" width="174" height="72" rx="10" fill="#e08a1e" fill-opacity=".16" stroke="#b85a2b" stroke-width="2.5"/>
  <text x="251" y="88" text-anchor="middle" font-size="17" font-weight="800" fill="#b85a2b">T1 holds LOCK</text>
  <text x="251" y="114" text-anchor="middle" font-size="16" fill="#333" font-family="Menlo,monospace">locked++</text>
  <text x="180" y="176" text-anchor="middle" font-size="16" fill="#555">One holder; other threads wait</text>

  <!-- Panel 2: AtomicInteger CAS -->
  <rect x="379" y="4" width="352" height="194" rx="12" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <text x="555" y="34" text-anchor="middle" font-size="19" font-weight="800" fill="#245077">AtomicInteger (CPU CAS)</text>
  <rect x="405" y="54" width="300" height="44" rx="8" fill="#fff" stroke="#336791" stroke-width="2"/>
  <text x="555" y="82" text-anchor="middle" font-size="16" font-weight="700" fill="#245077" font-family="Menlo,monospace">CAS(expect=41, new=42)</text>
  <line x1="485" y1="98" x2="460" y2="128" stroke="#2f7d4f" stroke-width="2.5" marker-end="url(#mcG)"/>
  <text x="462" y="150" text-anchor="middle" font-size="16" font-weight="700" fill="#1f6b40">still 41 → 42 ✓</text>
  <line x1="625" y1="98" x2="650" y2="128" stroke="#b85a2b" stroke-width="2.5" marker-end="url(#mcO)"/>
  <text x="646" y="150" text-anchor="middle" font-size="16" font-weight="700" fill="#b85a2b">changed → retry</text>
  <text x="555" y="178" text-anchor="middle" font-size="16" fill="#555">No lock; retries on conflict</text>

  <!-- Panel 3: LongAdder -->
  <rect x="754" y="4" width="352" height="194" rx="12" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="930" y="34" text-anchor="middle" font-size="19" font-weight="800" fill="#1f6b40">LongAdder (striped cells)</text>
  <rect x="780" y="54" width="84" height="40" rx="8" fill="#fff" stroke="#2f7d4f" stroke-width="2"/>
  <text x="822" y="80" text-anchor="middle" font-size="16" font-weight="700" fill="#1f6b40">T1→c0</text>
  <rect x="888" y="54" width="84" height="40" rx="8" fill="#fff" stroke="#2f7d4f" stroke-width="2"/>
  <text x="930" y="80" text-anchor="middle" font-size="16" font-weight="700" fill="#1f6b40">T2→c1</text>
  <rect x="996" y="54" width="84" height="40" rx="8" fill="#fff" stroke="#2f7d4f" stroke-width="2"/>
  <text x="1038" y="80" text-anchor="middle" font-size="16" font-weight="700" fill="#1f6b40">T3→c2</text>
  <line x1="822" y1="94" x2="890" y2="122" stroke="#2f7d4f" stroke-width="2.5" marker-end="url(#mcG)"/>
  <line x1="930" y1="94" x2="930" y2="120" stroke="#2f7d4f" stroke-width="2.5" marker-end="url(#mcG)"/>
  <line x1="1038" y1="94" x2="970" y2="122" stroke="#2f7d4f" stroke-width="2.5" marker-end="url(#mcG)"/>
  <rect x="854" y="122" width="152" height="34" rx="8" fill="#2f7d4f"/>
  <text x="930" y="145" text-anchor="middle" font-size="17" font-weight="800" fill="#fff" font-family="Menlo,monospace">sum() = total</text>
  <text x="930" y="178" text-anchor="middle" font-size="16" fill="#555">Used by Micrometer (Ch 15)</text>
</svg>`;

/* 5. Visibility: without volatile vs with volatile (happens-before). */
const visibilitySvg = () => `<svg viewBox="0 0 1110 232" width="1110" height="232" font-family="Arial">
  <defs><marker id="vG" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#2f7d4f"/></marker></defs>
  <!-- Left: no volatile -->
  <rect x="8" y="6" width="536" height="220" rx="14" fill="#fdf0ee" stroke="#c0392b" stroke-width="2.5"/>
  <text x="276" y="36" text-anchor="middle" font-size="20" font-weight="800" fill="#a52a1d">Without volatile (no happens-before)</text>
  <rect x="28" y="56" width="194" height="72" rx="10" fill="#fff" stroke="#336791" stroke-width="2"/>
  <text x="125" y="84" text-anchor="middle" font-size="18" font-weight="800" fill="#245077">main thread</text>
  <text x="125" y="110" text-anchor="middle" font-size="17" font-family="Menlo,monospace" fill="#333">stop = true</text>
  <line x1="276" y1="52" x2="276" y2="140" stroke="#c0392b" stroke-width="3" stroke-dasharray="7 5"/>
  <circle cx="276" cy="92" r="16" fill="#c0392b"/>
  <text x="276" y="98" text-anchor="middle" font-size="18" font-weight="800" fill="#fff">✗</text>
  <rect x="330" y="56" width="194" height="72" rx="10" fill="#fff" stroke="#c0392b" stroke-width="2"/>
  <text x="427" y="84" text-anchor="middle" font-size="18" font-weight="800" fill="#a52a1d">worker thread</text>
  <text x="427" y="110" text-anchor="middle" font-size="17" font-family="Menlo,monospace" fill="#c0392b">while (true)</text>
  <text x="276" y="172" text-anchor="middle" font-size="17" font-weight="700" fill="#c0392b">JIT reads stop once (false) and hoists it out</text>
  <text x="276" y="202" text-anchor="middle" font-size="16" fill="#555">worker never sees the write — still running after 2 s</text>

  <!-- Right: with volatile -->
  <rect x="566" y="6" width="536" height="220" rx="14" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="834" y="36" text-anchor="middle" font-size="20" font-weight="800" fill="#1f6b40">With volatile (happens-before edge)</text>
  <rect x="586" y="56" width="184" height="72" rx="10" fill="#fff" stroke="#336791" stroke-width="2"/>
  <text x="678" y="84" text-anchor="middle" font-size="18" font-weight="800" fill="#245077">main thread</text>
  <text x="678" y="110" text-anchor="middle" font-size="17" font-family="Menlo,monospace" fill="#1f6b40">stop = true</text>
  <line x1="774" y1="92" x2="888" y2="92" stroke="#2f7d4f" stroke-width="3.5" marker-end="url(#vG)"/>
  <text x="832" y="78" text-anchor="middle" font-size="16" font-weight="800" fill="#1f6b40">happens-</text>
  <text x="832" y="116" text-anchor="middle" font-size="16" font-weight="800" fill="#1f6b40">before</text>
  <rect x="896" y="56" width="186" height="72" rx="10" fill="#fff" stroke="#2f7d4f" stroke-width="2"/>
  <text x="989" y="84" text-anchor="middle" font-size="18" font-weight="800" fill="#1f6b40">worker thread</text>
  <text x="989" y="110" text-anchor="middle" font-size="17" font-family="Menlo,monospace" fill="#1f6b40">sees true ✓</text>
  <text x="834" y="172" text-anchor="middle" font-size="17" font-weight="700" fill="#1f6b40">Write to volatile field is visible to later reads</text>
  <text x="834" y="202" text-anchor="middle" font-size="16" fill="#555">worker exits after 1,594,962,122 spins</text>
</svg>`;

/* 6. Deadlock circular wait graph. */
const deadlockCycleSvg = () => `<svg viewBox="0 0 530 290" width="530" height="290" font-family="Arial">
  <defs>
    <marker id="dlG" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#1f7a45"/></marker>
    <marker id="dlR" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#c0392b"/></marker>
  </defs>
  <rect x="16" y="18" width="194" height="68" rx="12" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <text x="113" y="48" text-anchor="middle" font-size="19" font-weight="800" fill="#245077">booking-an</text>
  <text x="113" y="72" text-anchor="middle" font-size="16" fill="#555">Thread 1</text>

  <rect x="320" y="18" width="194" height="68" rx="12" fill="#fff7ef" stroke="#e08a1e" stroke-width="2.5"/>
  <text x="417" y="48" text-anchor="middle" font-size="20" font-weight="800" fill="#b85a2b" font-family="Menlo,monospace">labA</text>
  <text x="417" y="72" text-anchor="middle" font-size="16" fill="#555">monitor lock</text>

  <rect x="16" y="204" width="194" height="68" rx="12" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="113" y="234" text-anchor="middle" font-size="20" font-weight="800" fill="#1f6b40" font-family="Menlo,monospace">labB</text>
  <text x="113" y="258" text-anchor="middle" font-size="16" fill="#555">monitor lock</text>

  <rect x="320" y="204" width="194" height="68" rx="12" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <text x="417" y="234" text-anchor="middle" font-size="19" font-weight="800" fill="#245077">booking-binh</text>
  <text x="417" y="258" text-anchor="middle" font-size="16" fill="#555">Thread 2</text>

  <!-- holds edges (green solid) -->
  <line x1="214" y1="52" x2="314" y2="52" stroke="#1f7a45" stroke-width="3.5" marker-end="url(#dlG)"/>
  <text x="265" y="40" text-anchor="middle" font-size="16" font-weight="800" fill="#1f7a45">holds</text>
  <line x1="316" y1="238" x2="216" y2="238" stroke="#1f7a45" stroke-width="3.5" marker-end="url(#dlG)"/>
  <text x="265" y="226" text-anchor="middle" font-size="16" font-weight="800" fill="#1f7a45">holds</text>

  <!-- waits edges (red dashed) -->
  <line x1="113" y1="90" x2="113" y2="198" stroke="#c0392b" stroke-width="3.5" stroke-dasharray="7 5" marker-end="url(#dlR)"/>
  <text x="64" y="150" text-anchor="middle" font-size="16" font-weight="800" fill="#c0392b">waits</text>
  <line x1="417" y1="200" x2="417" y2="92" stroke="#c0392b" stroke-width="3.5" stroke-dasharray="7 5" marker-end="url(#dlR)"/>
  <text x="468" y="150" text-anchor="middle" font-size="16" font-weight="800" fill="#c0392b">waits</text>

  <!-- Center cycle badge -->
  <rect x="178" y="114" width="174" height="62" rx="10" fill="#fdf0ee" stroke="#c0392b" stroke-width="2.5"/>
  <text x="265" y="140" text-anchor="middle" font-size="17" font-weight="800" fill="#c0392b">CIRCULAR WAIT</text>
  <text x="265" y="164" text-anchor="middle" font-size="16" fill="#a52a1d">= DEADLOCK</text>
</svg>`;

/* 7. Spring singleton bean shared by concurrent HTTP request threads. */
const springBeanSvg = () => `<svg viewBox="0 0 1110 164" width="1110" height="164" font-family="Arial">
  <defs><marker id="spA" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#b85a2b"/></marker></defs>
  <rect x="6" y="10" width="210" height="38" rx="8" fill="#eef4fa" stroke="#336791" stroke-width="2"/>
  <text x="111" y="35" text-anchor="middle" font-size="17" font-weight="700" fill="#245077">HTTP Thread 1</text>
  <rect x="6" y="63" width="210" height="38" rx="8" fill="#eef4fa" stroke="#336791" stroke-width="2"/>
  <text x="111" y="88" text-anchor="middle" font-size="17" font-weight="700" fill="#245077">HTTP Thread 2</text>
  <rect x="6" y="116" width="210" height="38" rx="8" fill="#eef4fa" stroke="#336791" stroke-width="2"/>
  <text x="111" y="141" text-anchor="middle" font-size="17" font-weight="700" fill="#245077">HTTP Thread N</text>

  <line x1="218" y1="29" x2="298" y2="68" stroke="#b85a2b" stroke-width="2.5" marker-end="url(#spA)"/>
  <line x1="218" y1="82" x2="298" y2="82" stroke="#b85a2b" stroke-width="2.5" marker-end="url(#spA)"/>
  <line x1="218" y1="135" x2="298" y2="96" stroke="#b85a2b" stroke-width="2.5" marker-end="url(#spA)"/>

  <rect x="304" y="8" width="466" height="148" rx="12" fill="#fff7ef" stroke="#e08a1e" stroke-width="3"/>
  <text x="537" y="36" text-anchor="middle" font-size="19" font-weight="800" fill="#b85a2b">ONE ThreadController (singleton bean)</text>
  <rect x="324" y="52" width="204" height="44" rx="8" fill="#fdf0ee" stroke="#c0392b" stroke-width="2"/>
  <text x="426" y="80" text-anchor="middle" font-size="17" font-weight="700" fill="#c0392b" font-family="Menlo,monospace">int visits</text>
  <text x="426" y="122" text-anchor="middle" font-size="16" font-weight="700" fill="#c0392b">shared mutable ✗</text>
  <text x="426" y="144" text-anchor="middle" font-size="16" fill="#666">loses ~250 / 5,000</text>
  <rect x="546" y="52" width="204" height="44" rx="8" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2"/>
  <text x="648" y="80" text-anchor="middle" font-size="17" font-weight="700" fill="#1f6b40" font-family="Menlo,monospace">AtomicInteger</text>
  <text x="648" y="122" text-anchor="middle" font-size="16" font-weight="700" fill="#1f6b40">thread-safe ✓</text>
  <text x="648" y="144" text-anchor="middle" font-size="16" fill="#666">exact 5,000 / 5,000</text>

  <rect x="802" y="8" width="302" height="148" rx="12" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <text x="953" y="38" text-anchor="middle" font-size="19" font-weight="800" fill="#245077">Per-thread stack (safe)</text>
  <text x="953" y="72" text-anchor="middle" font-size="17" fill="#333">local variables</text>
  <text x="953" y="100" text-anchor="middle" font-size="17" fill="#333">method parameters</text>
  <text x="953" y="136" text-anchor="middle" font-size="17" font-weight="800" fill="#1f6b40">Never shared across requests ✓</text>
</svg>`;

/* 8. SimpleDateFormat 10,000-parse outcome breakdown bar. */
const sdfBarsSvg = () => `<svg viewBox="0 0 1110 66" width="1110" height="66" font-family="Arial">
  <rect x="6" y="6" width="664" height="32" rx="4" fill="#c0392b"/>
  <text x="338" y="28" text-anchor="middle" font-size="17" font-weight="800" fill="#fff">WRONG DATE: 6,042 (60.4%)</text>
  <rect x="672" y="6" width="204" height="32" rx="4" fill="#e08a1e"/>
  <text x="774" y="28" text-anchor="middle" font-size="16" font-weight="800" fill="#fff">Errors: 1,864</text>
  <rect x="878" y="6" width="226" height="32" rx="4" fill="#2f7d4f"/>
  <text x="991" y="28" text-anchor="middle" font-size="17" font-weight="800" fill="#fff">Correct: 2,094</text>
  <text x="555" y="60" text-anchor="middle" font-size="16" font-weight="700" fill="#a52a1d">Worst kind of bug: 60.4% silently produced a DIFFERENT valid date without throwing any error</text>
</svg>`;

/* 9. Real incident: 2003 Northeast Blackout cascade. */
const blackoutSvg = () => `<svg viewBox="0 0 1110 192" width="1110" height="192" font-family="Arial">
  <defs><marker id="bkA" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#c0392b"/></marker></defs>
  <rect x="8" y="10" width="332" height="172" rx="12" fill="#fff7ef" stroke="#e08a1e" stroke-width="2.5"/>
  <text x="174" y="40" text-anchor="middle" font-size="18" font-weight="800" fill="#b85a2b">14:14 · FirstEnergy (Ohio)</text>
  <text x="174" y="72" text-anchor="middle" font-size="18" font-weight="700" fill="#262626">GE XA/21 alarm subsystem</text>
  <text x="174" y="102" text-anchor="middle" font-size="16" fill="#555">2 processes write shared data</text>
  <text x="174" y="128" text-anchor="middle" font-size="17" font-weight="800" fill="#c0392b">→ race condition → infinite loop</text>
  <text x="174" y="158" text-anchor="middle" font-size="16" fill="#777">no error raised or logged</text>

  <line x1="344" y1="96" x2="384" y2="96" stroke="#c0392b" stroke-width="3.5" marker-end="url(#bkA)"/>

  <rect x="389" y="10" width="332" height="172" rx="12" fill="#fdf0ee" stroke="#c0392b" stroke-width="2.5"/>
  <text x="555" y="40" text-anchor="middle" font-size="18" font-weight="800" fill="#c0392b">Over 1 hour in the dark</text>
  <text x="555" y="72" text-anchor="middle" font-size="18" font-weight="700" fill="#262626">Lines trip one after another</text>
  <text x="555" y="104" text-anchor="middle" font-size="17" font-weight="700" fill="#a52a1d">Operators see ZERO alarms</text>
  <text x="555" y="134" text-anchor="middle" font-size="16" fill="#555">They do not know their grid</text>
  <text x="555" y="158" text-anchor="middle" font-size="16" fill="#555">is cascading toward collapse</text>

  <line x1="725" y1="96" x2="765" y2="96" stroke="#c0392b" stroke-width="3.5" marker-end="url(#bkA)"/>

  <rect x="770" y="10" width="332" height="172" rx="12" fill="#262626" stroke="#c0392b" stroke-width="2.5"/>
  <text x="936" y="40" text-anchor="middle" font-size="18" font-weight="800" fill="#ffd54f">14 August 2003</text>
  <text x="936" y="82" text-anchor="middle" font-size="26" font-weight="800" fill="#fff">~50 million people</text>
  <text x="936" y="114" text-anchor="middle" font-size="17" fill="#e0e0e0">cut off in 8 US states &amp; Ontario</text>
  <text x="936" y="140" text-anchor="middle" font-size="16" fill="#ccc">(some for days)</text>
  <text x="936" y="166" text-anchor="middle" font-size="16" font-weight="700" fill="#ffd54f">GE found the bug weeks later</text>
</svg>`;

/* 10. Multi-instance architecture: JVM locks do not cross instances; DB is shared truth. */
const multiJvmSvg = () => `<svg viewBox="0 0 1110 174" width="1110" height="174" font-family="Arial">
  <defs><marker id="mjA" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#b85a2b"/></marker></defs>
  <rect x="8" y="42" width="206" height="90" rx="12" fill="#fff7ef" stroke="#e08a1e" stroke-width="2.5"/>
  <text x="111" y="80" text-anchor="middle" font-size="20" font-weight="800" fill="#b85a2b">Load Balancer</text>
  <text x="111" y="108" text-anchor="middle" font-size="16" fill="#555">splits HTTP traffic</text>

  <line x1="216" y1="72" x2="286" y2="46" stroke="#b85a2b" stroke-width="3" marker-end="url(#mjA)"/>
  <line x1="216" y1="102" x2="286" y2="128" stroke="#b85a2b" stroke-width="3" marker-end="url(#mjA)"/>

  <rect x="292" y="10" width="320" height="68" rx="10" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <text x="452" y="39" text-anchor="middle" font-size="18" font-weight="800" fill="#245077">App Instance 1 (JVM)</text>
  <text x="452" y="64" text-anchor="middle" font-size="16" fill="#555">own AtomicInteger / ReentrantLock</text>

  <rect x="292" y="96" width="320" height="68" rx="10" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <text x="452" y="125" text-anchor="middle" font-size="18" font-weight="800" fill="#245077">App Instance 2 (JVM)</text>
  <text x="452" y="150" text-anchor="middle" font-size="16" fill="#555">own AtomicInteger / ReentrantLock</text>

  <line x1="614" y1="44" x2="704" y2="72" stroke="#b85a2b" stroke-width="3" marker-end="url(#mjA)"/>
  <line x1="614" y1="130" x2="704" y2="102" stroke="#b85a2b" stroke-width="3" marker-end="url(#mjA)"/>

  <rect x="710" y="10" width="392" height="154" rx="12" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="3"/>
  <text x="906" y="42" text-anchor="middle" font-size="20" font-weight="800" fill="#1f6b40">PostgreSQL (shared truth)</text>
  <text x="906" y="74" text-anchor="middle" font-size="16" font-weight="700" fill="#262626" font-family="Menlo,monospace">UPDATE … SET n = n + 1</text>
  <text x="906" y="104" text-anchor="middle" font-size="16" font-weight="700" fill="#262626" font-family="Menlo,monospace">SELECT … FOR UPDATE</text>
  <text x="906" y="138" text-anchor="middle" font-size="17" font-weight="700" fill="#1f6b40">UNIQUE constraint / version check (Ch 7)</text>
</svg>`;

const icoClock = iconSvg('<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>', '#b85a2b', 40);
const icoShield = iconSvg('<path d="M12 3l7 3v6c0 5-3.5 8-7 9-3.5-1-7-4-7-9V6l7-3z"/><path d="M9 12l2 2 4-4"/>', '#2f7d4f', 40);
const icoEye = iconSvg('<path d="M2 12s4-6 10-6 10 6 10 6-4 6-10 6S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>', '#336791', 40);

export const slides = lamDeck({ chuong: 'Chapter 2 — Modern Java (2)', bai: '2.4' }, [
  /* 1 — Cover */
  {
    cover: true,
    t: 'Race conditions, locks<br>and atomic types',
    sub: 'Why shared state breaks under concurrent threads —<br>and the exact tool to fix every failure.',
  },

  /* 2 — Learning goals */
  {
    t: 'What you will get from this lesson',
    giua: true,
    body: `${steps([
      '<b>Lost updates:</b> why <code class="i">count++</code> is 3 bytecode steps — and how <code class="i">synchronized</code>, <code class="i">AtomicInteger</code> and <code class="i">LongAdder</code> compare',
      '<b>Compound atomicity:</b> why <code class="i">ConcurrentHashMap</code> <code class="i">get</code> + <code class="i">put</code> still races, and how <code class="i">merge</code>/<code class="i">compute</code> fix it',
      '<b>Visibility:</b> why a loop can spin forever without <code class="i">volatile</code> and <b>happens-before</b>',
      '<b>Deadlocks:</b> how to spot a cycle with <code class="i">jcmd Thread.print</code> and prevent it with lock ordering &amp; <code class="i">tryLock</code>',
      '<b>Spring beans:</b> why singleton controllers must be stateless and why shared <code class="i">SimpleDateFormat</code> breaks',
    ])}
    ${lessonMapSvg()}
    ${box('From Lesson 2.3', 'A Spring server runs hundreds of requests on hundreds of threads at once. Once two threads share a variable, single-threaded intuition fails — every bug in this deck was <b>run for real</b> on Java 21 &amp; Spring Boot 4.', 'lam')}`,
  },

  /* 3 — Everyday picture first */
  {
    t: 'Everyday picture first: two ATMs &amp; a one-lane bridge',
    body: `${everydaySvg()}
    ${two(
      box('Race condition', 'Two people withdraw from one shared account at two ATMs in the same second. Both read <b>1,000,000 đ</b>, both pay out, both write back — one withdrawal vanishes.', 'do2'),
      box('Deadlock &amp; lock ordering', 'Two cars meet on a one-lane bridge and neither reverses. Traffic rule: <b>"whoever comes from the north always waits"</b> — a global order stops any stalemate.', 'lam')
    )}`,
  },

  /* 4 — Lost updates: count++ is three steps */
  {
    t: 'Lost updates: count++ is three bytecode steps',
    body: `${two(
      java(`public class Inc {
    int count;
    void inc() { count++; }
}`, { sm: true, hl: [3] }),
      term(`$ javac Inc.java && javap -c Inc
  void inc();
    Code:
       0: aload_0
       1: dup
       2: getfield      #7                  // Field count:I
       5: iconst_1
       6: iadd
       7: putfield      #7                  // Field count:I
      10: return`, { sm: true, hl: [6, 8, 9], title: 'bytecode · javap -c' }),
      'r37'
    )}
    ${countRaceSvg()}
    <p style="font-size:20px;margin:0">${kw('Race condition', 'result depends on thread timing')} — invisible on a laptop, appears under load.</p>`,
  },

  /* 5 — Counter benchmark: real output on Java 21 */
  {
    t: 'Benchmark: 4 threads × 1,000,000 increments',
    body: `${runJava(`static int plain = 0, locked = 0;
static final Object LOCK = new Object();
static final AtomicInteger atomic = new AtomicInteger();
static final LongAdder adder = new LongAdder();
// 4 threads x 1,000,000 increments each:
run(() -> plain++);   run(() -> { synchronized (LOCK) { locked++; } });
run(atomic::incrementAndGet);   run(adder::increment);`,
`$ java Counter.java
4 threads x 1 000 000 increments, expected 4000000
  plain++       = 1,325,539  (10 ms)
  synchronized  = 4,000,000  (142 ms)
  AtomicInteger = 4,000,000  (65 ms)
  LongAdder     = 4,000,000  (15 ms)`, { hlOut: [3, 6] })}
    ${counterBarsSvg()}`,
  },

  /* 6 — synchronized vs AtomicInteger vs LongAdder */
  {
    t: 'Three ways to make a counter thread-safe',
    body: `${bang(
      ['Tool', 'Mechanism', '4M inc', 'Best for'],
      [
        [c('synchronized'), 'Monitor lock — one thread enters, others queue', '<span style="white-space:nowrap">142 ms</span>', 'Multi-step / multi-field invariants'],
        [c('AtomicInteger'), 'CPU <b>compare-and-swap (CAS)</b> — lock-free retry', '<span style="white-space:nowrap">65 ms</span>', 'Single shared counter or CAS check'],
        [c('LongAdder'), 'Per-thread cells, summed on <code class="i">sum()</code>', '<span class="xanh" style="white-space:nowrap">15 ms</span>', 'High-contention metrics (Ch 15)'],
      ],
      { crit: true, co: 18 }
    )}
    ${mechanicsSvg()}
    ${box('Remember', 'The 10 ms of <code class="i">plain++</code> is not a speed win — it is the speed of a <b>wrong answer</b> (2.67M lost updates).', 'do2')}`,
  },

  /* 7 — HashMap vs ConcurrentHashMap: real output */
  {
    t: 'Whole operations must be atomic: MapRace',
    body: `${runJava(`// 4 threads x 100,000 bookings each over 4 labs (expected total: 400,000)
Map<String, Integer> hm = new HashMap<>();
hammer(() -> hm.merge(labs[ThreadLocalRandom.current().nextInt(4)], 1, Integer::sum));
Map<String, Integer> chm1 = new ConcurrentHashMap<>();      // check-then-act (RACY)
hammer(() -> { String k = labs[ThreadLocalRandom.current().nextInt(4)];
    Integer old = chm1.get(k); chm1.put(k, old == null ? 1 : old + 1); });
Map<String, Integer> chm2 = new ConcurrentHashMap<>();      // atomic per key (SAFE)
hammer(() -> chm2.merge(labs[ThreadLocalRandom.current().nextInt(4)], 1, Integer::sum));`,
`$ java MapRace.java
4 threads x 100 000 bookings each over 4 labs, expected total 400000
  HashMap.merge                 total = 248477
  ConcurrentHashMap get+put     total = 259052
  ConcurrentHashMap.merge       total = 400000`, { hl: [6, 8], hlOut: [3, 4, 5] })}
    ${two(
      box('HashMap lost 38%', 'Not designed for threads — concurrent writes lose bookings and can corrupt internal buckets.', 'do2'),
      box('CHM get + put lost 35%', 'Each call is thread-safe, yet <b>two safe calls in a row ≠ one atomic op</b> — another thread slips in between.', 'do2')
    )}`,
  },

  /* 8 — Check-then-act trap & Map comparison */
  {
    t: 'Fix check-then-act — and compare the three Maps',
    body: `${vsd(
      java(`Integer old = chm.get(k);
// another thread writes k HERE!
chm.put(k, old == null ? 1 : old + 1);`, { sm: true }),
      java(`chm.merge(k, 1, Integer::sum);
// also atomic per key:
// compute · computeIfAbsent · putIfAbsent`, { sm: true }),
      '✗ Check-then-act (racy)',
      '✓ Single atomic call'
    )}
    ${bang(
      ['Map', 'Thread-safe?', 'Locking strategy', 'Verdict'],
      [
        [c('HashMap'), '<span class="do">No</span>', 'None — fast for single-threaded / local use', 'Never share across threads with writes'],
        [c('Hashtable'), 'Yes (legacy)', 'Locks the <b>entire table</b> on every call', 'Obsolete — severe bottleneck'],
        [c('ConcurrentHashMap'), '<span class="xanh">Yes</span>', 'Concurrent reads + fine-grained bucket locking', 'Default choice; use <code class="i">merge</code>/<code class="i">compute</code>'],
      ],
      { crit: true, co: 19 }
    )}
    ${box('Most common concurrency bug', '<b>Check-then-act</b> (decide from a read, then write) appears everywhere in real backends — always collapse the read-modify-write into one atomic operation.', 'lam')}`,
  },

  /* 9 — Visibility demo: real output */
  {
    t: 'Visibility: a thread may never see your write',
    body: `${java(`static boolean stop = false;                  // retry with: static volatile boolean stop
public static void main(String[] args) throws InterruptedException {
    Thread worker = new Thread(() -> {
        long spins = 0;
        while (!stop) spins++;                // JIT may read stop once and loop forever
        System.out.println("worker saw stop=true after " + spins + " spins");
    });
    worker.start(); Thread.sleep(500);
    stop = true; System.out.println("main set stop=true");
    worker.join(2_000); // isAlive() -> "STILL running after 2 s" vs "worker finished"
}`, { sm: true, hl: [1, 5, 9] })}
    ${two(
      term(`$ java Visibility.java
main set stop=true
worker is STILL running after 2 s`, { sm: true, hl: [3], title: 'without volatile' }),
      term(`$ java VisibilityVolatile.java
main set stop=true
worker saw stop=true after 1594962122 spins
worker finished`, { sm: true, hl: [3, 4], title: 'with volatile' })
    )}
    ${box('What happened?', 'Without <code class="i">volatile</code>, the JIT compiler is allowed to read <code class="i">stop</code> once and turn the loop into <code class="i">while (true)</code> — the worker ran forever even after <code class="i">main</code> set <code class="i">stop = true</code>.', 'do2')}`,
  },

  /* 10 — Java Memory Model: volatile & happens-before */
  {
    t: 'Java Memory Model: volatile &amp; happens-before',
    body: `${visibilitySvg()}
    ${two(
      box('Happens-before guarantees visibility', `<ul style="font-size:19px;margin:4px 0 0;gap:4px">
        <li><code class="i">volatile</code> write → subsequent reads</li>
        <li>Unlocking a monitor → next thread locking it</li>
        <li><code class="i">Thread.start()</code> and <code class="i">Thread.join()</code></li>
        <li>Concurrent collections (<code class="i">ConcurrentHashMap</code>…)</li>
      </ul>`, 'lam'),
      box('Trap: volatile ≠ atomicity', `<p style="font-size:20px;margin:4px 0 0"><code class="i">volatile</code> guarantees <b>visibility and ordering</b>, <b>NOT</b> atomicity of compound actions.</p>
        <p style="font-size:20px;margin:10px 0 0"><code class="i">volatile int count; count++;</code> is still read-add-write and <b>still loses updates</b>.</p>`, 'do2')
    )}`,
  },

  /* 11 — Deadlock: code + cycle diagram */
  {
    t: 'Deadlock: each thread holds what the other needs',
    giua: true,
    body: `${two(
      java(`static final Object labA = new Object();
static final Object labB = new Object();

static void book(String who, Object first,
                 Object second) {
  synchronized (first) {
    sleep(100);
    synchronized (second) {
      System.out.println(who + " booked both labs");
    }
  }
}
// booking-an:   book("an",   labA, labB);
// booking-binh: book("binh", labB, labA);`, { sm: true, hl: [6, 8, 13, 14] }),
      cot(
        deadlockCycleSvg(),
        box('Silent hang', 'Neither thread can continue and <b>nothing is logged</b> — requests freeze while CPU sits idle.', 'do2')
      )
    )}`,
  },

  /* 12 — Finding a deadlock: real thread dump */
  {
    t: 'Finding a deadlock: read the thread dump',
    body: `${term(`$ jcmd <pid> Thread.print        # same as jstack <pid>
Found one Java-level deadlock:
=============================
"booking-an":
  waiting to lock monitor 0x00007fd0dc0019d0 (object 0x00000000e1843a28, a java.lang.Object),
  which is held by "booking-binh"
"booking-binh":
  waiting to lock monitor 0x00007fd0e0001010 (object 0x00000000e1843a18, a java.lang.Object),
  which is held by "booking-an"
"booking-an":
    at Deadlock.book(Deadlock.java:7)
    - waiting to lock <0x00000000e1843a28> (a java.lang.Object)
    - locked <0x00000000e1843a18> (a java.lang.Object)
Found 1 deadlock.`, { sm: true, hl: [2, 11, 12, 13], title: 'jcmd <pid> Thread.print · JVM deadlock detector' })}
    ${two(
      box('First thing to run when "stuck, CPU idle"', '<code class="i">jcmd &lt;pid&gt; Thread.print</code> · <code class="i">jstack &lt;pid&gt;</code> · IntelliJ <i>Get Thread Dump</i> · Spring Boot <code class="i">/actuator/threaddump</code> (Ch 15).', 'lam'),
      box('Read it from the top', 'The JVM detects the cycle itself: look for <b>Found one Java-level deadlock</b>, match <b>locked</b> vs <b>waiting to lock</b>, and jump to the exact line (<code class="i">Deadlock.java:7</code>).', 'xanh')
    )}`,
  },

  /* 13 — Fixing deadlocks: lock ordering & tryLock */
  {
    t: 'Preventing deadlocks: lock ordering &amp; tryLock',
    body: `${two(
      java(`// Fix 1: always lock lower id first
Lab first  = x.id() < y.id() ? x : y;
Lab second = first == x ? y : x;
first.lock().lock();
try { sleep(100);
    second.lock().lock();
    try { /* booked both (ordered) */ }
    finally { second.lock().unlock(); }
} finally { first.lock().unlock(); }`, { sm: true, hl: [2, 3] }),
      java(`// Fix 2: tryLock with timeout (300 ms)
x.lock().lock();
try { sleep(100);
    if (y.lock().tryLock(300, MILLISECONDS)) {
        try { /* booked both (tryLock) */ }
        finally { y.lock().unlock(); }
    } else { /* gave up -> retry / 409 */ }
} finally { x.lock().unlock(); }`, { sm: true, hl: [4] })
    )}
    ${term(`$ java LockOrder.java
an booked both labs (ordered)
binh booked both labs (ordered)
an gave up after 300 ms -> retry later / return 409
binh gave up after 300 ms -> retry later / return 409`, { sm: true, hl: [2, 3, 4, 5] })}
    ${box('Notice the difference', '<b>Lock ordering</b> breaks the cycle so both succeed. <code class="i">tryLock(timeout)</code> avoids eternal hangs (retry with random back-off or return HTTP 409) — it does <b>not</b> replace consistent ordering.', 'xanh')}`,
  },

  /* 14 — Inside Spring: singleton beans */
  {
    t: 'Inside Spring: singleton beans are shared state',
    body: `${springBeanSvg()}
    ${two(
      java(`@RestController
public class ThreadController {
    private int visits = 0;           // WRONG
    private final AtomicInteger safeVisits =
        new AtomicInteger();          // RIGHT

    @PostMapping("/visit")
    String visit() {
        visits++;
        safeVisits.incrementAndGet();
        return "ok\\n";
    }
}`, { sm: true, hl: [3, 4, 5] }),
      cot(
        term(`# 3 rounds of 5000 concurrent POST /visit
round 1: visits=4778 safeVisits=5000
round 2: visits=4738 safeVisits=5000
round 3: visits=4771 safeVisits=5000`, { sm: true, hl: [2, 3, 4], title: 'Spring Boot 4.1.2 · real run' }),
        box('Spring bean rule', 'Keep controllers &amp; services <b>stateless</b> — only <code class="i">final</code> refs to beans &amp; config. Per-request data → local variables; shared counters → atomics; persistent data → PostgreSQL (Ch 7).', 'xanh')
      )
    )}`,
  },

  /* 15 — Classic hidden trap: shared SimpleDateFormat */
  {
    t: 'Classic hidden trap: shared SimpleDateFormat',
    body: `${runJava(`static final SimpleDateFormat FMT = new SimpleDateFormat("yyyy-MM-dd"); // SHARED = BUG
// 4 threads x 10,000 parses of {"2026-11-20", ..., "2026-11-23"}:
try {
    String back = FMT.format(FMT.parse(in));
    result = back.equals(in) ? "correct" : "WRONG DATE";
} catch (Exception e) { result = e.getClass().getSimpleName(); }`,
`$ java Sdf.java
10 000 parses on 4 threads:
  {ArrayIndexOutOfBoundsException=157, NumberFormatException=1707,
   WRONG DATE=6042, correct=2094}`, { hl: [1], hlOut: [4] })}
    ${sdfBarsSvg()}
    ${vsd(
      `<p style="font-size:19px;margin:0"><code class="i">SimpleDateFormat</code> stores intermediate parse state in mutable internal fields — sharing one instance corrupts dates silently.</p>`,
      `<p style="font-size:19px;margin:0">Use <code class="i">java.time.format.DateTimeFormatter</code> + <code class="i">LocalDate.parse</code> — <b>immutable and thread-safe</b> (Jackson in Spring Boot already uses it).</p>`,
      '✗ Shared SimpleDateFormat',
      '✓ Immutable DateTimeFormatter'
    )}`,
  },

  /* 16 — Real incident: Northeast Blackout 2003 */
  {
    t: 'Real incident: the Northeast Blackout (14 Aug 2003)',
    body: `${blackoutSvg()}
    ${icards([
      [icoClock, 'Races hide for years', 'The XA/21 bug sat in production for years and passed every test — it only needed a specific timing to trigger.'],
      [icoShield, 'Protect state by design', 'Use immutability, atomics or single ownership. Never rely on hoping thread timings stay friendly under load.'],
      [icoEye, 'Watch the watcher', 'A monitoring component that hangs silently is worse than one that crashes — Ch 15 adds health checks and "no data" alerts.'],
    ], 3, { fs: 18 })}
    <p class="nho" style="margin:0">Source: U.S.–Canada Power System Outage Task Force Final Report (April 2004, Ch. 5) &amp; SecurityFocus (April 2004).</p>`,
  },

  /* 17 — Compared with Node.js & multi-instance servers */
  {
    t: 'Compared with Node.js — and multiple JVM instances',
    body: `${two(
      cot(
        box('Node.js (single JS thread)', '<code class="i">count++</code> inside one handler is never torn apart — <b>but races still happen across <code class="i">await</code> points</b>:', 'lam'),
        js(`const n = await getCount();
await setCount(n + 1); // check-then-act!`, { sm: true })
      ),
      cot(
        box('Java / Spring (multi-threaded)', 'Threads interleave inside one line (<code class="i">count++</code>) <b>and</b> across I/O or map calls:', ''),
        java(`Integer n = chm.get(k);
chm.put(k, n == null ? 1 : n + 1);`, { sm: true })
      )
    )}
    ${multiJvmSvg()}
    <p style="font-size:20px;margin:0">In both platforms, in-memory locks and atomics only guard <b>one process</b> — shared business data belongs in the database (Ch 7).</p>`,
  },

  /* 18 — Choosing the right concurrency tool */
  {
    t: 'Decision guide: which tool for which job?',
    body: `${bang(
      ['What you need', 'Use this', 'Watch out'],
      [
        ['Single shared counter / CAS check', `${c('AtomicInteger')} / ${c('AtomicLong')}`, 'One JVM only; CAS retries under high load'],
        ['High-contention metrics / stats', c('LongAdder'), 'Sum is an estimate while updates are in flight'],
        ['Shared key-value map', `${c('ConcurrentHashMap')} + ${c('merge')}/${c('compute')}`, 'Never split into <code class="i">get</code> then <code class="i">put</code>'],
        ['Stop flag / single-writer status', c('volatile'), 'Visibility &amp; ordering ONLY — not atomic'],
        ['Multi-field invariant / multi-lock', `${c('synchronized')} or ${c('ReentrantLock')}`, 'Always enforce a global lock order / <code class="i">tryLock</code>'],
        ['Business state across app instances', 'PostgreSQL atomic SQL / locks (Ch 7)', 'In-memory locks do not cross load-balanced JVMs'],
      ],
      { crit: true, co: 18 }
    )}
    ${box('First question before reaching for any lock', 'Can you <b>avoid sharing mutable state altogether</b>? Local variables, immutable helpers (<code class="i">DateTimeFormatter</code>) and stateless Spring beans eliminate races by design.', 'xanh')}`,
  },

  /* 19 — Practice exercise & solution */
  {
    t: 'Practice: atomic BookingCounter without synchronized',
    body: `${two(
      cot(
        box('Challenge (Exercise 4)', 'Write <code class="i">BookingCounter.tryBook(lab)</code> allowing <b>at most 3 bookings per lab</b> across <b>8 threads × 1,000 calls</b> — <b>without</b> <code class="i">synchronized</code>.', ''),
        `<div style="font-size:18px;font-weight:800;color:#245077;margin-top:2px">Also in the 25-min lab:</div>
        <ul style="font-size:20px;margin:0;gap:6px">
          <li>Fix <code class="i">MapRace</code> with <code class="i">chm.merge(k, 1, Integer::sum)</code></li>
          <li>Count per lab with <code class="i">ConcurrentHashMap&lt;String, LongAdder&gt;</code></li>
          <li>Fix <code class="i">Sdf</code> using <code class="i">DateTimeFormatter.ISO_LOCAL_DATE</code></li>
        </ul>`
      ),
      java(`class BookingCounter {
    private final ConcurrentHashMap<String, AtomicInteger>
        counts = new ConcurrentHashMap<>();

    boolean tryBook(String lab) {
        AtomicInteger c = counts.computeIfAbsent(
            lab, k -> new AtomicInteger());
        while (true) {
            int n = c.get();
            if (n >= 3) return false;
            if (c.compareAndSet(n, n + 1)) return true;
        }
    }
}`, { sm: true, hl: [6, 9, 10, 11] }),
      'r46'
    )}
    ${box('How it works &amp; its limit', 'Check-then-act made atomic by a <b>CAS loop</b>: if another thread changed <code class="i">n</code>, loop and re-check. Works inside <b>one JVM</b>; multi-instance apps move the rule into PostgreSQL (Ch 7).', 'lam')}`,
  },

  /* 20 — Check yourself */
  {
    t: 'Check yourself',
    to: true,
    giua: true,
    body: `<ol>
      <li>Why is <code class="i">count++</code> not thread-safe — and does adding <code class="i">volatile</code> fix it?</li>
      <li>Why does <code class="i">ConcurrentHashMap</code> still lose updates when you call <code class="i">get</code> then <code class="i">put</code>?</li>
      <li>Are Spring singleton beans thread-safe by default, and how do you investigate a hung app whose CPU is idle?</li>
    </ol>
    ${box('Answers', `<div style="font-size:21px;line-height:1.38;display:flex;flex-direction:column;gap:5px">
      <div><b>1)</b> <code class="i">count++</code> is 3 steps (<code class="i">getfield</code>, <code class="i">iadd</code>, <code class="i">putfield</code>); <code class="i">volatile</code> gives visibility &amp; ordering, <b>not</b> atomicity — use <code class="i">AtomicInteger</code>, <code class="i">LongAdder</code> or a lock.</div>
      <div><b>2)</b> Two thread-safe calls ≠ one atomic op (check-then-act); use <code class="i">merge</code> / <code class="i">compute</code>.</div>
      <div><b>3)</b> No — Spring shares one instance across all request threads, so keep beans stateless; capture a thread dump (<code class="i">jcmd &lt;pid&gt; Thread.print</code>) and check for <code class="i">Found one Java-level deadlock</code>.</div>
    </div>`, 'xanh')}`,
  },

  /* 21 — Summary */
  {
    t: 'Summary',
    to: true,
    giua: true,
    body: `<ul>
      <li><code class="i">count++</code> loses updates under threads — use <b>atomics</b>, <code class="i">LongAdder</code> or a lock</li>
      <li>Two thread-safe calls are <b>not</b> one atomic operation — use <code class="i">merge</code> / <code class="i">compute</code></li>
      <li><code class="i">volatile</code> = <b>visibility</b> (happens-before), <b>not</b> atomicity</li>
      <li>Deadlocks: enforce a <b>consistent lock order</b>, use <code class="i">tryLock</code> with timeout, inspect the <b>thread dump</b></li>
      <li>Keep Spring singleton beans <b>stateless</b> and prefer immutable helpers (<code class="i">DateTimeFormatter</code>)</li>
    </ul>
    ${box('Next &amp; further reading', 'Next: <b>Lesson 2.5 — virtual threads</b>, then Chapter 3 — Spring core (how Spring creates and wires singleton beans). Go deeper: <b>JLS §17</b> (Threads &amp; Locks) and <b>ConcurrentHashMap</b> Java 21 Javadoc.', 'lam')}`,
  },
]);
