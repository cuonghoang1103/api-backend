/**
 * sb-02-5 — Spring Boot · Chapter 2 · Lesson 2.5 "Virtual threads (Java 21)" (slide EN, kiểu FU).
 * Nguồn sự thật: ngu-canh/bai-web.html. Mọi mã & output chạy thật trên Temurin 21 / Spring Boot 4.1.2 (4 CPUs, 2 GB).
 */
import { lamDeck, java, yml, term, runJava, bang, two, box, steps, icards, iconSvg, kw, vsd, c } from './_sb-chung.mjs';

export const deck = {
  key: 'sb-02-5',
  code: 'SB 2.5',
  title: 'Virtual threads (Java 21)',
  sub: 'JEP 444 · carrier threads · Spring Boot · pinning · real limits',
};

/* Keep hyphenated CLI flags (e.g. -Djdk.tracePinnedThreads=short) from breaking after '-'. */
const cnw = (t) => `<span style="white-space:nowrap">${c(t)}</span>`;

/* SVG 1: Everyday analogy — 200 idle waiters vs order tickets clipped to a kitchen rail. */
const svgWaiters = () => {
  const tickets = Array.from({ length: 7 }, (_, i) => {
    const x = 617 + i * 66;
    return `<rect x="${x}" y="82" width="48" height="54" rx="5" fill="#fff3c4" stroke="#e08a1e" stroke-width="2"/>` +
      `<line x1="${x + 10}" y1="100" x2="${x + 38}" y2="100" stroke="#b85a2b" stroke-width="2.5"/>` +
      `<line x1="${x + 10}" y1="112" x2="${x + 32}" y2="112" stroke="#b85a2b" stroke-width="2"/>` +
      `<text x="${x + 24}" y="130" text-anchor="middle" font-size="16" font-weight="700" fill="#8a4414">#${i + 1}</text>`;
  }).join('');
  return `<svg viewBox="0 0 1110 272" width="1110" height="272" font-family="Arial">
  <rect x="4" y="4" width="534" height="264" rx="14" fill="#fdf0ee" stroke="#c0392b" stroke-width="2.5"/>
  <text x="271" y="40" text-anchor="middle" font-size="22" font-weight="800" fill="#a52a1d">Platform threads = 200 idle waiters</text>
  <rect x="28" y="60" width="486" height="122" rx="10" fill="#fff" stroke="#e3a59c" stroke-width="2"/>
  <text x="120" y="114" text-anchor="middle" font-size="34">🤵 🤵 🤵</text>
  <text x="282" y="112" text-anchor="middle" font-size="20" font-weight="700" fill="#c0392b">⏳ waiting…</text>
  <text x="432" y="114" text-anchor="middle" font-size="34">🍳 🍲</text>
  <text x="271" y="162" text-anchor="middle" font-size="17" fill="#666">standing in the kitchen while every dish cooks</text>
  <text x="271" y="216" text-anchor="middle" font-size="18" fill="#404040">1 waiter per dish → cannot serve other tables</text>
  <text x="271" y="246" text-anchor="middle" font-size="18" font-weight="700" fill="#c0392b">1,000 dishes at once → out of waiters!</text>

  <rect x="572" y="4" width="534" height="264" rx="14" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="839" y="40" text-anchor="middle" font-size="22" font-weight="800" fill="#1f6b40">Virtual threads = order tickets on a rail</text>
  <rect x="596" y="60" width="486" height="122" rx="10" fill="#fff" stroke="#9fd0b2" stroke-width="2"/>
  <rect x="610" y="72" width="458" height="10" rx="5" fill="#b85a2b"/>
  ${tickets}
  <text x="720" y="166" text-anchor="middle" font-size="18" font-weight="700" fill="#1f6b40">4 waiters (carriers)</text>
  <text x="945" y="168" text-anchor="middle" font-size="28">🤵 🤵 🤵 🤵</text>
  <text x="839" y="216" text-anchor="middle" font-size="18" fill="#404040">Waiter clips ticket &amp; walks away to serve another table</text>
  <text x="839" y="246" text-anchor="middle" font-size="18" font-weight="700" fill="#1f6b40">Dish ready → any free waiter picks up the ticket</text>
</svg>`;
};

/* SVG 2: Mount / Unmount architecture — JVM Heap ↔ ForkJoinPool Carriers ↔ OS Cores. */
const svgMountUnmount = () => `<svg viewBox="0 0 1110 330" width="1110" height="330" font-family="Arial">
  <defs>
    <marker id="arG" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#2f7d4f"/></marker>
    <marker id="arO" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#b85a2b"/></marker>
    <marker id="arB" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#336791"/></marker>
  </defs>
  <rect x="6" y="6" width="330" height="318" rx="14" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <text x="171" y="38" text-anchor="middle" font-size="20" font-weight="800" fill="#245077">JVM Heap (Virtual Threads)</text>
  <rect x="22" y="56" width="298" height="52" rx="9" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2"/>
  <text x="171" y="88" text-anchor="middle" font-size="18" font-weight="700" fill="#1f6b40">VT #1 · running</text>
  <rect x="22" y="120" width="298" height="52" rx="9" fill="#fff7ef" stroke="#e08a1e" stroke-width="2"/>
  <text x="171" y="152" text-anchor="middle" font-size="18" font-weight="700" fill="#b85a2b">VT #2 · blocked on I/O</text>
  <rect x="22" y="184" width="298" height="52" rx="9" fill="#fff" stroke="#336791" stroke-width="2"/>
  <text x="171" y="216" text-anchor="middle" font-size="18" font-weight="700" fill="#245077">VT #3 · ready to run</text>
  <rect x="22" y="248" width="298" height="52" rx="9" fill="#f7f7f7" stroke="#999" stroke-width="2"/>
  <text x="171" y="280" text-anchor="middle" font-size="18" fill="#555">VT #4 · sleeping (heap)</text>

  <rect x="448" y="6" width="332" height="318" rx="14" fill="#fff7ef" stroke="#e08a1e" stroke-width="2.5"/>
  <text x="614" y="38" text-anchor="middle" font-size="20" font-weight="800" fill="#b85a2b">Carrier Pool (ForkJoinPool)</text>
  <rect x="464" y="56" width="300" height="52" rx="9" fill="#fff" stroke="#e08a1e" stroke-width="2"/>
  <text x="482" y="88" font-size="18" font-weight="700" fill="#404040">worker-1</text>
  <rect x="614" y="66" width="134" height="32" rx="6" fill="#2f7d4f"/><text x="681" y="88" text-anchor="middle" font-size="17" font-weight="700" fill="#fff">VT #1</text>

  <rect x="464" y="120" width="300" height="52" rx="9" fill="#fff" stroke="#e08a1e" stroke-width="2"/>
  <text x="482" y="152" font-size="18" font-weight="700" fill="#404040">worker-2</text>
  <rect x="614" y="130" width="134" height="32" rx="6" fill="#336791"/><text x="681" y="152" text-anchor="middle" font-size="17" font-weight="700" fill="#fff">VT #3</text>

  <rect x="464" y="184" width="300" height="52" rx="9" fill="#fff" stroke="#e08a1e" stroke-width="2"/>
  <text x="482" y="216" font-size="18" font-weight="700" fill="#404040">worker-3</text>
  <rect x="614" y="194" width="134" height="32" rx="6" fill="#777"/><text x="681" y="216" text-anchor="middle" font-size="17" font-weight="700" fill="#fff">VT #9</text>

  <rect x="464" y="248" width="300" height="52" rx="9" fill="#fff" stroke="#e08a1e" stroke-width="2"/>
  <text x="482" y="280" font-size="18" font-weight="700" fill="#404040">worker-4</text>
  <rect x="614" y="258" width="134" height="32" rx="6" fill="#777"/><text x="681" y="280" text-anchor="middle" font-size="17" font-weight="700" fill="#fff">VT #14</text>

  <rect x="866" y="6" width="238" height="318" rx="14" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="985" y="38" text-anchor="middle" font-size="20" font-weight="800" fill="#1f6b40">OS · 4 CPU Cores</text>
  ${[0, 1, 2, 3].map((i) => {
    const y = 56 + i * 64;
    return `<rect x="890" y="${y}" width="190" height="52" rx="9" fill="#fff" stroke="#2f7d4f" stroke-width="2"/>` +
      `<text x="985" y="${y + 32}" text-anchor="middle" font-size="19" font-weight="700" fill="#1f6b40">Core ${i + 1}</text>` +
      `<line x1="766" y1="${y + 26}" x2="886" y2="${y + 26}" stroke="#2f7d4f" stroke-width="2.5"/>`;
  }).join('')}
  <text x="824" y="72" text-anchor="middle" font-size="16" font-weight="700" fill="#1f6b40">1:1 OS</text>

  <line x1="324" y1="82" x2="458" y2="82" stroke="#2f7d4f" stroke-width="3" marker-end="url(#arG)"/>
  <text x="392" y="72" text-anchor="middle" font-size="17" font-weight="700" fill="#2f7d4f">mount</text>

  <line x1="460" y1="146" x2="326" y2="146" stroke="#b85a2b" stroke-width="3" stroke-dasharray="6 4" marker-end="url(#arO)"/>
  <text x="392" y="136" text-anchor="middle" font-size="17" font-weight="700" fill="#b85a2b">unmount</text>

  <path d="M324,210 C382,210 392,160 458,160" fill="none" stroke="#336791" stroke-width="3" marker-end="url(#arB)"/>
  <text x="392" y="232" text-anchor="middle" font-size="16" font-weight="700" fill="#336791">mount next</text>
</svg>`;

/* SVG 3: Vt.java proportional comparison bars (OS threads vs VmRSS & time). */
const svgVtBars = () => `<svg viewBox="0 0 1110 140" width="1110" height="140" font-family="Arial">
  <text x="0" y="20" font-size="18" font-weight="800" fill="#245077">OS Threads (while all sleeping)</text>
  <text x="0" y="55" font-size="17" fill="#404040">platform 10k</text>
  <rect x="122" y="37" width="286" height="24" rx="5" fill="#c0392b"/>
  <text x="418" y="55" font-size="17" font-weight="800" fill="#c0392b">10,023</text>

  <text x="0" y="91" font-size="17" fill="#404040">virtual 10k</text>
  <rect x="122" y="73" width="10" height="24" rx="4" fill="#2f7d4f"/>
  <text x="142" y="91" font-size="17" font-weight="700" fill="#1f6b40">27 OS threads</text>

  <text x="0" y="127" font-size="17" fill="#404040">virtual 100k</text>
  <rect x="122" y="109" width="10" height="24" rx="4" fill="#336791"/>
  <text x="142" y="127" font-size="17" font-weight="700" fill="#245077">27 OS threads (still 27!)</text>

  <line x1="540" y1="6" x2="540" y2="136" stroke="#d8d8d8" stroke-width="2"/>

  <text x="568" y="20" font-size="18" font-weight="800" fill="#b85a2b">VmRSS Memory &amp; Finish Time (1 s sleep)</text>
  <text x="568" y="55" font-size="17" fill="#404040">platform 10k</text>
  <rect x="692" y="37" width="204" height="24" rx="5" fill="#c0392b"/>
  <text x="906" y="55" font-size="17" font-weight="700" fill="#c0392b">374 MB · 1,788 ms</text>

  <text x="568" y="91" font-size="17" fill="#404040">virtual 10k</text>
  <rect x="692" y="73" width="126" height="24" rx="5" fill="#2f7d4f"/>
  <text x="828" y="91" font-size="17" font-weight="700" fill="#1f6b40">232 MB · 1,042 ms</text>

  <text x="568" y="127" font-size="17" fill="#404040">virtual 100k</text>
  <rect x="692" y="109" width="167" height="24" rx="5" fill="#336791"/>
  <text x="869" y="127" font-size="17" font-weight="700" fill="#245077">307 MB · 1,342 ms</text>
</svg>`;

/* SVG 4: Starve2.java timeline — 4 waves (803 ms) vs 16 virtual threads at once (225 ms). */
const svgStarve = () => `<svg viewBox="0 0 1110 126" width="1110" height="126" font-family="Arial">
  <text x="0" y="32" font-size="18" font-weight="800" fill="#a52a1d">parallel stream</text>
  <text x="0" y="53" font-size="16" fill="#666">4 pool workers</text>
  ${[0, 1, 2, 3].map((i) => {
    const x = 166 + i * 174;
    return `<rect x="${x}" y="12" width="166" height="44" rx="7" fill="#fdf0ee" stroke="#c0392b" stroke-width="2"/>` +
      `<text x="${x + 83}" y="40" text-anchor="middle" font-size="17" font-weight="700" fill="#a52a1d">Wave ${i + 1} (4 calls)</text>`;
  }).join('')}
  <text x="876" y="40" font-size="18" font-weight="800" fill="#c0392b">803 ms (4 × 200 ms)</text>

  <text x="0" y="94" font-size="18" font-weight="800" fill="#1f6b40">16 virtual threads</text>
  <text x="0" y="115" font-size="16" fill="#666">1 per API call</text>
  <rect x="166" y="74" width="188" height="44" rx="7" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="260" y="102" text-anchor="middle" font-size="17" font-weight="800" fill="#1f6b40">All 16 at once</text>
  <text x="372" y="102" font-size="18" font-weight="800" fill="#1f6b40">225 ms — all 16 sleep concurrently</text>
</svg>`;

/* SVG 5: What spring.threads.virtual.enabled=true switches in Spring Boot. */
const svgBootSwitch = () => {
  const rows = [
    ['Tomcat HTTP requests', 'every request runs on a new virtual thread', '#336791'],
    ['@Async methods', 'async tasks automatically run on virtual threads', '#2f7d4f'],
    ['@Scheduled jobs', 'scheduled tasks execute on virtual threads', '#b85a2b'],
    ['Client executors', 'several Boot client executors switch too', '#6b4c9a'],
  ];
  return `<svg viewBox="0 0 1110 212" width="1110" height="212" font-family="Arial">
  <defs><marker id="arSw" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#b85a2b"/></marker></defs>
  <rect x="6" y="54" width="356" height="104" rx="14" fill="#fff7ef" stroke="#e08a1e" stroke-width="3"/>
  <text x="184" y="96" text-anchor="middle" font-size="20" font-weight="800" fill="#b85a2b" font-family="Menlo,monospace">spring.threads.virtual</text>
  <text x="184" y="130" text-anchor="middle" font-size="21" font-weight="800" fill="#1f6b40" font-family="Menlo,monospace">.enabled: true</text>
  ${rows.map(([t, s, m], i) => {
    const y = 8 + i * 52, cy = y + 21;
    return `<path d="M362,106 C418,106 418,${cy} 466,${cy}" fill="none" stroke="#b85a2b" stroke-width="2.5" marker-end="url(#arSw)"/>` +
      `<rect x="474" y="${y}" width="630" height="42" rx="9" fill="${m}14" stroke="${m}" stroke-width="2"/>` +
      `<text x="494" y="${y + 27}" font-size="19" font-weight="800" fill="${m}">${t}</text>` +
      `<text x="1086" y="${y + 27}" text-anchor="end" font-size="17" fill="#404040">${s}</text>`;
  }).join('')}
</svg>`;
};

/* SVG 6: Spring Boot Load.java before/after bar chart. */
const svgLoadTest = () => `<svg viewBox="0 0 1110 172" width="1110" height="172" font-family="Arial">
  <text x="0" y="22" font-size="19" font-weight="800" fill="#245077">Total time (1,000 requests × 1 s wait)</text>
  <text x="0" y="62" font-size="18" fill="#404040">Platform (200 threads)</text>
  <rect x="206" y="42" width="240" height="28" rx="6" fill="#c0392b"/>
  <text x="458" y="63" font-size="18" font-weight="800" fill="#c0392b">~5.2 s</text>

  <text x="0" y="106" font-size="18" fill="#404040">Virtual (1,000 threads)</text>
  <rect x="206" y="86" width="70" height="28" rx="6" fill="#2f7d4f"/>
  <text x="288" y="107" font-size="18" font-weight="800" fill="#1f6b40">1.3–1.7 s (3.5× faster)</text>
  <text x="0" y="152" font-size="17" fill="#666">Default Tomcat caps at 200 threads → 5 waves of 1 s</text>

  <line x1="546" y1="8" x2="546" y2="164" stroke="#d8d8d8" stroke-width="2"/>

  <text x="574" y="22" font-size="19" font-weight="800" fill="#b85a2b">Median latency (p50)</text>
  <text x="574" y="62" font-size="18" fill="#404040">Platform p50</text>
  <rect x="706" y="42" width="240" height="28" rx="6" fill="#e08a1e"/>
  <text x="958" y="63" font-size="18" font-weight="800" fill="#b85a2b">~3.0 s</text>

  <text x="574" y="106" font-size="18" fill="#404040">Virtual p50</text>
  <rect x="706" y="86" width="96" height="28" rx="6" fill="#2f7d4f"/>
  <text x="814" y="107" font-size="18" font-weight="800" fill="#1f6b40">1.1–1.4 s</text>
  <text x="574" y="152" font-size="17" font-weight="700" fill="#1f6b40">Nobody queues for a free thread any more</text>
</svg>`;

/* SVG 7: Pinning (synchronized) vs Unmounting (ReentrantLock) on 4 cores. */
const svgPinning = () => `<svg viewBox="0 0 1110 272" width="1110" height="272" font-family="Arial">
  <rect x="4" y="4" width="534" height="264" rx="14" fill="#fdf0ee" stroke="#c0392b" stroke-width="2.5"/>
  <text x="271" y="38" text-anchor="middle" font-size="21" font-weight="800" fill="#a52a1d">✗ Pinned: synchronized (Java 21–23)</text>
  <rect x="26" y="56" width="296" height="90" rx="10" fill="#fff" stroke="#c0392b" stroke-width="2"/>
  <text x="174" y="83" text-anchor="middle" font-size="18" font-weight="700" fill="#404040">Carrier worker-1</text>
  <rect x="42" y="96" width="264" height="36" rx="7" fill="#c0392b"/>
  <text x="174" y="120" text-anchor="middle" font-size="16" font-weight="700" fill="#fff">🔒 VT #1 pinned (100 ms I/O)</text>

  <rect x="342" y="56" width="174" height="90" rx="10" fill="#fff" stroke="#e3a59c" stroke-width="2" stroke-dasharray="6 4"/>
  <text x="429" y="94" text-anchor="middle" font-size="18" font-weight="700" fill="#a52a1d">VT #5, #6…</text>
  <text x="429" y="122" text-anchor="middle" font-size="17" fill="#666">stalled waiting</text>

  <rect x="26" y="164" width="490" height="84" rx="10" fill="#fff"/>
  <text x="271" y="196" text-anchor="middle" font-size="18" font-weight="700" fill="#a52a1d">Carrier sits IDLE — cannot unmount VT #1</text>
  <text x="271" y="228" text-anchor="middle" font-size="18" fill="#404040">4 carriers × 25 rounds × 100 ms = 2,510 ms</text>

  <rect x="572" y="4" width="534" height="264" rx="14" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="839" y="38" text-anchor="middle" font-size="21" font-weight="800" fill="#1f6b40">✓ Unmounted: ReentrantLock</text>
  <rect x="594" y="56" width="286" height="90" rx="10" fill="#fff" stroke="#2f7d4f" stroke-width="2"/>
  <text x="737" y="83" text-anchor="middle" font-size="18" font-weight="700" fill="#404040">Carrier worker-1</text>
  <rect x="610" y="96" width="254" height="36" rx="7" fill="#2f7d4f"/>
  <text x="737" y="120" text-anchor="middle" font-size="17" font-weight="700" fill="#fff">VT #2 running immediately</text>

  <rect x="900" y="56" width="184" height="90" rx="10" fill="#eef4fa" stroke="#336791" stroke-width="2"/>
  <text x="992" y="94" text-anchor="middle" font-size="18" font-weight="700" fill="#245077">Heap (parked)</text>
  <text x="992" y="122" text-anchor="middle" font-size="16" fill="#555">VT #1 unmounted</text>

  <rect x="594" y="164" width="490" height="84" rx="10" fill="#fff"/>
  <text x="839" y="196" text-anchor="middle" font-size="18" font-weight="700" fill="#1f6b40">Carrier stays FREE to serve other virtual threads</text>
  <text x="839" y="228" text-anchor="middle" font-size="18" fill="#404040">All 100 tasks finish together in 101 ms</text>
</svg>`;

/* SVG 8: Netflix July 2024 pinning deadlock diagram. */
const svgNetflix = () => `<svg viewBox="0 0 1110 232" width="1110" height="232" font-family="Arial">
  <defs><marker id="arR" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#c0392b"/></marker></defs>
  <rect x="4" y="14" width="246" height="204" rx="12" fill="#fdf0ee" stroke="#c0392b" stroke-width="2.5"/>
  <text x="127" y="48" text-anchor="middle" font-size="20" font-weight="800" fill="#a52a1d">Incoming Traffic</text>
  <text x="127" y="84" text-anchor="middle" font-size="17" fill="#404040">Sockets pile up in</text>
  <rect x="42" y="98" width="170" height="38" rx="8" fill="#c0392b"/>
  <text x="127" y="124" text-anchor="middle" font-size="18" font-weight="800" fill="#fff" font-family="Menlo,monospace">CLOSE_WAIT</text>
  <text x="127" y="170" text-anchor="middle" font-size="17" fill="#555">JVM stays alive,</text>
  <text x="127" y="196" text-anchor="middle" font-size="17" font-weight="700" fill="#a52a1d">0 requests served</text>

  <line x1="252" y1="116" x2="300" y2="116" stroke="#c0392b" stroke-width="3" marker-end="url(#arR)"/>

  <rect x="308" y="6" width="430" height="220" rx="12" fill="#fff7ef" stroke="#e08a1e" stroke-width="2.5"/>
  <text x="523" y="38" text-anchor="middle" font-size="19" font-weight="800" fill="#b85a2b">4-vCPU Instance: All 4 Carriers Pinned</text>
  ${[0, 1, 2, 3].map((i) => {
    const x = 328 + (i % 2) * 202, y = 56 + Math.floor(i / 2) * 62;
    return `<rect x="${x}" y="${y}" width="188" height="48" rx="8" fill="#fdf0ee" stroke="#c0392b" stroke-width="2"/>` +
      `<text x="${x + 94}" y="${y + 30}" text-anchor="middle" font-size="16" font-weight="700" fill="#a52a1d">C${i + 1}: 🔒 synchronized</text>`;
  }).join('')}
  <text x="523" y="206" text-anchor="middle" font-size="17" fill="#555">Blocked in tracing library, waiting for lock</text>

  <line x1="816" y1="116" x2="746" y2="116" stroke="#c0392b" stroke-width="3" stroke-dasharray="6 4"/>
  <text x="780" y="98" text-anchor="middle" font-size="22" font-weight="800" fill="#c0392b">✗</text>
  <text x="780" y="144" text-anchor="middle" font-size="16" font-weight="700" fill="#c0392b">no carrier</text>

  <rect x="822" y="14" width="284" height="204" rx="12" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <text x="964" y="48" text-anchor="middle" font-size="20" font-weight="800" fill="#245077">Runnable VT Queue</text>
  <rect x="844" y="68" width="240" height="68" rx="9" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2"/>
  <text x="964" y="96" text-anchor="middle" font-size="17" font-weight="700" fill="#1f6b40">VT holding the lock</text>
  <text x="964" y="122" text-anchor="middle" font-size="16" fill="#555">ready to release it!</text>
  <text x="964" y="170" text-anchor="middle" font-size="18" font-weight="800" fill="#a52a1d">Deadlock!</text>
  <text x="964" y="196" text-anchor="middle" font-size="16" fill="#555">Found via heap dump</text>
</svg>`;

/* SVG 9: DB Pool funnel bottleneck (1,000 VTs -> Semaphore(10) / HikariCP -> PostgreSQL). */
const svgDbFunnel = () => `<svg viewBox="0 0 1110 144" width="1110" height="144" font-family="Arial">
  <defs><marker id="arD" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#b85a2b"/></marker></defs>
  <rect x="6" y="8" width="292" height="94" rx="12" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="152" y="46" text-anchor="middle" font-size="21" font-weight="800" fill="#1f6b40">1,000 Virtual Threads</text>
  <text x="152" y="78" text-anchor="middle" font-size="17" fill="#555">cheap — no thread queue</text>

  <line x1="300" y1="30" x2="380" y2="48" stroke="#b85a2b" stroke-width="2.5" marker-end="url(#arD)"/>
  <line x1="300" y1="55" x2="380" y2="55" stroke="#b85a2b" stroke-width="2.5" marker-end="url(#arD)"/>
  <line x1="300" y1="80" x2="380" y2="62" stroke="#b85a2b" stroke-width="2.5" marker-end="url(#arD)"/>

  <rect x="390" y="8" width="330" height="94" rx="12" fill="#fff7ef" stroke="#e08a1e" stroke-width="3"/>
  <text x="555" y="46" text-anchor="middle" font-size="20" font-weight="800" fill="#b85a2b">HikariCP / Semaphore(10)</text>
  <text x="555" y="78" text-anchor="middle" font-size="17" fill="#555">only 10 connections at once</text>

  <line x1="722" y1="55" x2="796" y2="55" stroke="#b85a2b" stroke-width="3" marker-end="url(#arD)"/>

  <rect x="806" y="8" width="298" height="94" rx="12" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <text x="955" y="46" text-anchor="middle" font-size="21" font-weight="800" fill="#245077">PostgreSQL (100 ms)</text>
  <text x="955" y="78" text-anchor="middle" font-size="18" font-weight="800" fill="#c0392b">100 rounds → 10,033 ms</text>

  <text x="555" y="134" text-anchor="middle" font-size="18" font-weight="700" fill="#404040">Virtual threads remove the thread limit — NOT the database limit (size the pool for PostgreSQL, Ch. 16).</text>
</svg>`;

/* Crisp 1-color line icons for icards. */
const icoLayers = iconSvg('<polygon points="12 2 2 7 12 12 22 7 12 2"/><polyline points="2 17 12 22 22 17"/><polyline points="2 12 12 17 22 12"/>', '#336791');
const icoBolt = iconSvg('<polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"/>', '#2f7d4f');
const icoLock = iconSvg('<rect x="3" y="11" width="18" height="11" rx="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/>', '#c0392b');
const icoDb = iconSvg('<ellipse cx="12" cy="5" rx="9" ry="3"/><path d="M21 12c0 1.66-4 3-9 3s-9-1.34-9-3"/><path d="M3 5v14c0 1.66 4 3 9 3s9-1.34 9-3V5"/>', '#e08a1e');
const icoCpu = iconSvg('<rect x="4" y="4" width="16" height="16" rx="2"/><rect x="9" y="9" width="6" height="6"/><line x1="9" y1="1" x2="9" y2="4"/><line x1="15" y1="1" x2="15" y2="4"/><line x1="9" y1="20" x2="9" y2="23"/><line x1="15" y1="20" x2="15" y2="23"/><line x1="20" y1="9" x2="23" y2="9"/><line x1="20" y1="14" x2="23" y2="14"/><line x1="1" y1="9" x2="4" y2="9"/><line x1="1" y1="14" x2="4" y2="14"/>', '#c0392b');
const icoBan = iconSvg('<circle cx="12" cy="12" r="10"/><line x1="4.93" y1="4.93" x2="19.07" y2="19.07"/>', '#e08a1e');
const icoBox = iconSvg('<path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z"/><polyline points="3.27 6.96 12 12.01 20.73 6.96"/><line x1="12" y1="22.08" x2="12" y2="12"/>', '#336791');

export const slides = lamDeck({ chuong: 'Chapter 2 — Modern Java (2)', bai: '2.5' }, [
  {
    cover: true,
    t: 'Virtual threads<br>(Java 21)',
    sub: 'JEP 444 · cheap blocking code, one Spring Boot property,<br>pinning on Java 21, and what virtual threads do not fix.',
  },

  {
    t: 'What you will get from this lesson',
    body: `
${icards([
  [icoLayers, 'Platform vs virtual threads', 'How the JVM mounts and unmounts heap-backed virtual threads onto a small carrier pool.'],
  [icoBolt, 'Real measurements', '100,000 sleeping threads on 27 OS threads — and 1,000 Spring Boot requests cut from 5.2 s to 1.3 s.'],
  [icoLock, 'Java 21 pinning & Netflix 2024', `Why blocking inside ${c('synchronized')} stalls carriers, how ${c('ReentrantLock')} fixes it, and a real outage.`],
  [icoDb, 'Limits & Node.js comparison', `What virtual threads do <i>not</i> fix (DB pool, CPU work, ${c('ThreadLocal')}) and how Java compares to Node.js.`],
], 2, { fs: 20 })}
${box('Where we left off (Lesson 2.3)', `Thread-per-request hit a ceiling: <b>200 Tomcat threads</b> serving <b>1,000 requests</b> (1 s wait each) took <b>5 seconds</b>. Node.js avoids that ceiling with callbacks and ${c('async/await')}; Java 21 avoids it while letting you keep writing ordinary blocking code.`, 'lam')}`,
  },

  {
    t: 'Everyday example first: waiters and order tickets',
    body: `
${svgWaiters()}
${two(
  box('Why it scales', 'Only <b>4 waiters (carriers)</b> handle thousands of clipped order tickets, and nobody stands idle staring at the stove.', 'xanh'),
  box('What pinning means', `A waiter who <b>handcuffs himself</b> to the kitchen counter (${c('synchronized')}) cannot leave until the dish finishes.`, 'do2')
)}`,
  },

  {
    t: 'Platform thread vs virtual thread',
    body: `
${bang(['Criterion', 'Platform thread', 'Virtual thread (JEP 444)'], [
  ['What it is', '1 Java thread = 1 OS thread', 'A Java object managed by the JVM'],
  ['Stack memory', 'Reserved by the OS (~1 MB fixed)', 'Lives on the <b>heap</b>; grows as needed (a few hundred bytes blocked)'],
  ['Scheduled by', 'Operating system kernel', 'JVM <b>ForkJoinPool</b> of carrier threads (1 carrier per CPU core)'],
  ['When blocked', 'OS thread sits idle holding its stack', 'JVM <b>unmounts</b> it; carrier immediately runs another virtual thread'],
  ['Scale', 'Thousands are expensive', 'One per request — or <b>100,000+</b> cheaply'],
], { crit: true, co: 20 })}
${box('Your code stays identical', `You keep writing ordinary blocking calls — ${c('Thread.sleep')}, JDBC queries, ${c('InputStream.read')} — but a blocked virtual thread costs a few hundred bytes of heap instead of an OS thread.`, 'xanh')}`,
  },

  {
    t: 'How mount and unmount work',
    body: `
${svgMountUnmount()}
${box('Reading a virtual thread name (real output)', `${c('VirtualThread[#22,vt-demo]/runnable@ForkJoinPool-1-worker-1')}<br>Virtual thread <b>#22</b> (named ${c('vt-demo')}) is currently <b>mounted</b> on carrier ${c('ForkJoinPool-1-worker-1')}.`, 'lam')}`,
  },

  {
    t: 'Measured: 10,000 sleeping threads (code)',
    body: `
${java(`// Vt.java — runs in a 4-CPU, 2 GB container (Temurin 21.0.12.1)
Thread v = Thread.ofVirtual().name("vt-demo")
    .start(() -> System.out.println("inside: " + Thread.currentThread()));
v.join();

static void run(String name, ExecutorService ex, int n) throws Exception {
    CountDownLatch allStarted = new CountDownLatch(n);
    try (ex) {
        for (int i = 0; i < n; i++) ex.submit(() -> {
            allStarted.countDown(); Thread.sleep(Duration.ofSeconds(1)); return null;
        });
        allStarted.await(); // reads /proc/self/status: Threads: & VmRSS:
    }                       // waits for all n tasks, then prints elapsed ms
}`, { sm: true, hl: [2, 10, 12] })}
${two(
  box('Platform executor (n = 10,000)', `${c('Executors.newThreadPerTaskExecutor(')}<br>&nbsp;&nbsp;${c('Thread.ofPlatform().factory())')}<br>1 OS thread per task (OS-reserved stack).`, ''),
  box('Virtual executor (n = 10,000 & 100,000)', `${c('Executors.newVirtualThreadPerTaskExecutor()')}<br>Measured OS thread count (${c('Threads:')}) and RSS memory.`, 'xanh')
)}`,
  },

  {
    t: 'Measured: 10,000 vs 100,000 threads (results)',
    body: `
${term(`$ java Vt.java        # container: 4 CPUs, 2 GB
inside: VirtualThread[#22,vt-demo]/runnable@ForkJoinPool-1-worker-1
idle JVM: Threads: 24, VmRSS: 117004 kB
platform  n=   10,000  all sleeping: Threads: 10023, VmRSS: 374528 kB
platform  n=   10,000  finished in 1,788 ms
virtual   n=   10,000  all sleeping: Threads: 27, VmRSS: 231884 kB
virtual   n=   10,000  finished in 1,042 ms
virtual   n=  100,000  all sleeping: Threads: 27, VmRSS: 306668 kB
virtual   n=  100,000  finished in 1,342 ms`, { sm: true, hl: [4, 6, 8] })}
${svgVtBars()}
${box('The limit did not disappear — it moved to the heap', `Pushing ${c('Vt.java')} to <b>1,000,000</b> virtual threads (2 GB container, default ¼ RAM heap) hit ${c('OutOfMemoryError')}: each sleeping thread keeps its stack and ${c('Future')} on the heap.`, 'do2')}`,
  },

  {
    t: 'Promise from 2.1: 16 slow calls',
    body: `
${runJava(`static void callSlowApi(int i) {
    try { Thread.sleep(200); } catch (InterruptedException e) { throw new RuntimeException(e); }
}
// 1) parallel stream (shared ForkJoinPool = 4 workers)
IntStream.range(0, 16).parallel().forEach(Starve2::callSlowApi);

// 2) one virtual thread per slow call
try (var ex = Executors.newVirtualThreadPerTaskExecutor()) {
    IntStream.range(0, 16).forEach(i -> ex.submit(() -> callSlowApi(i)));
}`, `$ java Starve2.java
16 slow calls via parallel stream:          803 ms
16 slow calls, one virtual thread per call: 225 ms`, { sm: true, hl: [5, 8, 9], hlOut: [3] })}
${svgStarve()}`,
  },

  {
    t: 'In Spring Boot: one property',
    body: `
${two(
  yml(`# application.yml — requires Java 21+
spring:
  threads:
    virtual:
      enabled: true`, { hl: [5] }),
  box('Zero code change', 'Keep the exact same Spring MVC controllers and blocking calls. One property switches Tomcat and Boot task executors to virtual threads.', 'xanh'),
  'r46'
)}
${term(`$ curl -s localhost:8080/who        # spring.threads.virtual.enabled=true
VirtualThread[#3030,tomcat-handler-3000]/runnable@ForkJoinPool-1-worker-3`, { sm: true, hl: [2] })}
${svgBootSwitch()}`,
  },

  {
    t: 'Spring Boot load test: 1,000 slow requests',
    body: `
${term(`$ java Load.java /slow?ms=1000 1000     # accept-count=2000
# platform threads: server.tomcat.threads.max=200 (default)
1000 requests in 5284 ms | p50 3159 ms, max 5272 ms | distinct server threads: 200
1000 requests in 5122 ms | p50 2989 ms, max 4986 ms | distinct server threads: 200
1000 requests in 5206 ms | p50 3061 ms, max 5025 ms | distinct server threads: 200
# spring.threads.virtual.enabled=true
1000 requests in 1662 ms | p50 1400 ms, max 1629 ms | distinct server threads: 1000
1000 requests in 1306 ms | p50 1162 ms, max 1278 ms | distinct server threads: 1000
1000 requests in 1350 ms | p50 1078 ms, max 1340 ms | distinct server threads: 1000`, { sm: true, hl: [3, 8] })}
${svgLoadTest()}
<p style="font-size:21px;margin:0">Same Spring Boot 4.1.2 app, zero code change: <b>1,000 threads</b> instead of 200, total time cut from <b>~5.2 s → 1.3–1.7 s</b>.</p>`,
  },

  {
    t: 'The Java 21 trap: pinning',
    body: `
${svgPinning()}
${two(
  box('What causes pinning?', `On Java 21–23, a virtual thread that blocks inside a ${c('synchronized')} block/method (or a native frame) <b>cannot unmount</b> — it holds its carrier until done.`, 'do2'),
  box('Java 21 LTS vs Java 24', `<b>JEP 491 (Java 24)</b> removed pinning for ${c('synchronized')}, but Spring Boot 4 apps on <b>Java 21 LTS</b> still face it — audit your code and libraries.`, 'lam')
)}`,
  },

  {
    t: 'Pinning measured: synchronized vs ReentrantLock',
    body: `
${runJava(`static void ioCall() { try { Thread.sleep(100); } catch (InterruptedException e) {} }
static class SyncCache {              // 1 object per task => ZERO lock contention
    synchronized void refresh() { ioCall(); }
}
static class LockCache {
    private final ReentrantLock lock = new ReentrantLock();
    void refresh() { lock.lock(); try { ioCall(); } finally { lock.unlock(); } }
}`, `$ java -Djdk.tracePinnedThreads=short Pinning.java
carrier threads (cores) = 4
VirtualThread[#26]/runnable@ForkJoinPool-1-worker-4 reason:MONITOR
    Pinning$SyncCache.refresh(Pinning.java:8) <== monitors:1
100 virtual threads, sleep inside synchronized : 2,510 ms
100 virtual threads, sleep inside ReentrantLock: 101 ms`, { sm: true, hl: [3, 7], hlOut: [3, 5, 6] })}
${box('Pinpointing the culprit', `100 independent tasks took <b>2,510 ms</b> (4 carriers × 25 rounds × 100 ms) vs <b>101 ms</b> with ${c('ReentrantLock')}. ${cnw('-Djdk.tracePinnedThreads=short')} prints the exact line (${c('reason:MONITOR')}).`, 'xanh')}`,
  },

  {
    t: 'Avoiding pinning on Java 21',
    body: `
${vsd(
  java(`synchronized void refresh() {
    // pins carrier thread on Java 21
    callDatabaseOrHttp();
}`, { sm: true, hl: [1] }),
  java(`final ReentrantLock lock = new ReentrantLock();
void refresh() {
    lock.lock();
    try { callDatabaseOrHttp(); }
    finally { lock.unlock(); }
}`, { sm: true, hl: [3, 5] }),
  '✗ synchronized around blocking I/O',
  '✓ ReentrantLock around blocking I/O'
)}
${steps([
  `Replace ${c('synchronized')} around I/O or ${c('sleep')} with ${c('ReentrantLock')} (virtual threads waiting inside ${c('java.util.concurrent')} locks unmount cleanly).`,
  `Keep <b>JDBC drivers and HTTP clients</b> up to date — most modern versions already migrated off ${c('synchronized')}.`,
  `Run staging and load tests with ${cnw('-Djdk.tracePinnedThreads=short')} to catch pinning inside third-party dependencies early.`,
])}`,
  },

  {
    t: 'Real incident: Netflix (July 2024)',
    body: `
${svgNetflix()}
${two(
  box('What happened (July 2024)', `Netflix blogged <i>“Dude, Where’s My Lock?”</i>: Spring Boot + Java 21 instances <b>stopped serving traffic</b> while the JVM stayed alive (${c('CLOSE_WAIT')}). A <b>heap dump</b> showed all 4 carriers pinned in a tracing library’s ${c('synchronized')} code.`, 'do2'),
  box('Production lessons', `Audit ${c('synchronized')} + I/O in <b>your code and libraries</b> · run ${cnw('-Djdk.tracePinnedThreads')} in staging · load-test before switching (Ch. 16) · carriers = container CPUs (Java 24 JEP 491 fixes ${c('synchronized')}).`, 'xanh')
)}`,
  },

  {
    t: 'What virtual threads do NOT fix (1): DB pool',
    body: `
${runJava(`static final Semaphore connections = new Semaphore(10); // like HikariCP default: 10
static void query() throws InterruptedException {
    connections.acquire();                              // wait for a free connection
    try { Thread.sleep(100); } finally { connections.release(); }
}
// 1,000 virtual threads each run one 100 ms query:
try (var ex = Executors.newVirtualThreadPerTaskExecutor()) {
    for (int i = 0; i < 1_000; i++) ex.submit(() -> { query(); return null; });
}`, `$ java DbPool.java
1 000 virtual threads, each a 100 ms query, pool of 10 connections: 10,033 ms`, { sm: true, hl: [1, 3], hlOut: [2] })}
${svgDbFunnel()}`,
  },

  {
    t: 'What virtual threads do NOT fix (2): 3 more traps',
    body: `
${icards([
  [icoCpu, 'CPU-bound work', 'Carriers still equal CPU cores. Password hashing, image resizing, and heavy math get <b>no speedup</b>.'],
  [icoBan, 'Do NOT pool them', `Virtual threads are cheap: create <b>one per task</b>. To protect a fragile service, limit concurrency with a ${c('Semaphore')}.`],
  [icoBox, 'ThreadLocal caches', `Caching heavy objects in ${c('ThreadLocal')} assumed 200 long-lived threads; per-request virtual threads rebuild it every time (Java 25 adds <b>scoped values</b>).`],
], 3, { fs: 19 })}
${vsd(
  `<p style="font-size:20px;margin:0"><b>Limiting concurrency with a small thread pool</b></p><p style="font-size:18px;margin:6px 0 0">Pooling virtual threads defeats the one-per-task model and adds unnecessary complexity.</p>`,
  `<p style="font-size:20px;margin:0">${c('newVirtualThreadPerTaskExecutor()')} + ${c('Semaphore(N)')}</p><p style="font-size:18px;margin:6px 0 0">Create one virtual thread per task; gate the fragile downstream resource with permits.</p>`,
  '✗ Never pool virtual threads',
  '✓ Limit concurrency with a Semaphore'
)}`,
  },

  {
    t: 'Virtual threads vs Node.js',
    body: `
${bang(['Dimension', 'Node.js', 'Java 21 virtual threads'], [
  ['Concurrency model', '1 event loop + non-blocking callbacks', 'Many cheap virtual threads on a carrier pool'],
  ['Code style', `Must write ${c('async/await')} on every I/O call`, 'Ordinary straight-line blocking code'],
  ['Stack traces', 'Async hops complicate stack traces', 'Real, readable stack traces'],
  ['CPU cores', '1 core by default (needs cluster / workers)', 'Uses <b>all CPU cores</b> automatically'],
  ['Accidental CPU call', '<span class="do">Blocks ALL waiting requests</span>', 'Occupies 1 carrier; other cores keep serving'],
], { crit: true, co: 20 })}
${box('🎤 Interview one-liner', '“Node uses one event loop and async functions; Java 21 uses many cheap virtual threads and normal blocking code — both make waiting cheap; Java also runs on every core, Node needs cluster/workers for that.”', 'lam')}`,
  },

  {
    t: 'What the interviewer will ask',
    body: `
<div style="font-size:20px">${steps([
  '<b>Virtual vs platform thread?</b> JVM-managed thread with heap stack (mounted on a carrier when running, unmounted when blocked) vs 1:1 OS thread.',
  '<b>Do virtual threads make code faster?</b> Higher throughput for <b>I/O-bound</b> work by removing the thread limit — no speedup for CPU work; DB pool &amp; downstream limits stay.',
  `<b>What is pinning?</b> On Java 21, blocking inside ${c('synchronized')} (or native frame) keeps the carrier stuck. Use ${c('ReentrantLock')}; Java 24 fixed ${c('synchronized')}.`,
  `<b>How to enable in Spring Boot?</b> ${c('spring.threads.virtual.enabled=true')} on Java 21+ (switches Tomcat, ${c('@Async')}, and scheduling).`,
  `<b>Should you pool virtual threads?</b> No — create one per task and limit concurrency with a ${c('Semaphore')}.`,
])}</div>
<div style="display:flex;flex-wrap:wrap;gap:8px;margin-top:4px">${kw('Virtual thread', 'JEP 444')}${kw('Carrier', '1/core ForkJoinPool')}${kw('Mount / unmount')}${kw('Pinning', 'synchronized on J21')}${kw('spring.threads.virtual.enabled', 'Boot flag')}${kw('Semaphore', 'permit cap')}</div>`,
  },

  {
    t: 'Practice exercises (20 minutes)',
    body: `
${steps([
  `Run ${c('Pinning.java')} with ${cnw('-Djdk.virtualThreadScheduler.parallelism=8')}. Predict the ${c('synchronized')} time first.`,
  `In ${c('DbPool.java')}, change the semaphore to <b>50 permits</b>. Predict, run, and explain why a real PostgreSQL may be slower.`,
  `Rewrite ${c('Cf.java')} (Lesson 2.3) so its three calls run on ${c('Executors.newVirtualThreadPerTaskExecutor()')} and confirm ≈ <b>400 ms</b>.`,
])}
${two(
  java(`try (ExecutorService io = Executors
    .newVirtualThreadPerTaskExecutor()) {
  var fLab = CompletableFuture
    .supplyAsync(() -> lab(1), io);
  // … rest of Cf.java unchanged
}`, { sm: true, hl: [1, 2] }),
  box('Targets & reasoning', `<b>1)</b> ⌈100/8⌉ = 13 rounds × 100 ms ≈ <b>1.3 s</b> (${c('ReentrantLock')} ≈ 0.1 s).<br><b>2)</b> 1,000 ÷ 50 = 20 rounds ≈ <b>2 s</b>; real Postgres slows as 50 queries fight for CPU, disk &amp; locks.<br><b>3)</b> Same page in ≈ <b>400 ms</b>.`, 'xanh'),
  'r46'
)}`,
  },

  {
    t: 'Check yourself',
    to: true,
    giua: true,
    body: `
<ol>
  <li>How many OS threads did <b>100,000</b> sleeping virtual threads use in ${c('Vt.java')} — and where did the limit move?</li>
  <li>Why did 100 independent tasks inside ${c('synchronized')} take <b>2,510 ms</b> on 4 cores while ${c('ReentrantLock')} took <b>101 ms</b>?</li>
  <li>If HikariCP has 10 connections and 1,000 virtual threads each run a 100 ms query, how long will it take — and why?</li>
</ol>
${box('Answers', `1) <b>27 OS threads</b>; the limit moved to the <b>heap</b> (1M hit ${c('OutOfMemoryError')} in 2 GB RAM). 2) Blocking inside ${c('synchronized')} pins the 4 carriers on Java 21 (25 rounds × 100 ms); ${c('ReentrantLock')} unmounts. 3) <b>~10 s</b> (10,033 ms) — virtual threads remove the thread limit, not the DB pool limit.`, 'xanh')}`,
  },

  {
    t: 'Summary & go deeper',
    giua: true,
    body: `
<ul>
  <li><b>Cheap blocking:</b> 100,000 sleeping virtual threads ran on just <b>27 OS threads</b> — stack lives on the heap (JEP 444).</li>
  <li><b>One Spring Boot property:</b> ${c('spring.threads.virtual.enabled: true')} cut 1,000 slow requests from <b>5.2 s to ~1.3 s</b>, same code.</li>
  <li><b>Java 21 pinning:</b> avoid blocking I/O inside ${c('synchronized')} — use ${c('ReentrantLock')} and ${cnw('-Djdk.tracePinnedThreads=short')} (fixed in Java 24, JEP 491).</li>
  <li><b>Real limits remain:</b> DB pool, CPU cores, and downstream services still apply; never pool virtual threads — cap with a ${c('Semaphore')}.</li>
</ul>
${two(
  box('📚 Go deeper', '<b>JEP 444</b> (Virtual Threads, Java 21) · <b>JEP 491</b> (Java 24) · <b>Netflix Tech Blog</b> (July 2024: <i>“Dude, Where’s My Lock?”</i>).', 'lam'),
  box('🧪 Verified environment', 'Outputs measured on Temurin 21.0.12.1 / 21.0.13 (JRE) &amp; Spring Boot 4.1.2 (4-CPU, 2 GB containers) — run 18/11/2026.', 'xanh')
)}`,
  },
]);
