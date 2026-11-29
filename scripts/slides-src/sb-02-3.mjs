/**
 * sb-02-3 — Spring Boot · Chapter 2 · Lesson 2.3 "Threads, ExecutorService and CompletableFuture" (slide EN).
 * Nguồn: ngu-canh/bai-web.html (Spring Boot 4.1.2 / Tomcat 11 / Temurin 21.0.13, Java demos Temurin 21.0.12.1).
 */
import {
  lamDeck, java, term, runJava, bang, two, cot, box, cards, icards, iconSvg, steps, vsd, flow, c, cap,
} from './_sb-chung.mjs';

export const deck = {
  key: 'sb-02-3',
  code: 'SB 2.3',
  title: 'Threads, ExecutorService and CompletableFuture',
  sub: 'Platform threads · thread pools · parallel I/O · Tomcat’s 200-thread ceiling',
};

/* SVG 1 — Everyday picture: 200 waiters in a slow kitchen vs 1 waiter at 3 counters. */
const waitersSvg = () => `<svg viewBox="0 0 1110 286" width="1110" height="286" font-family="Arial">
  <defs>
    <marker id="mw1" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#b85a2b"/></marker>
    <marker id="mw2" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#2f7d4f"/></marker>
  </defs>
  <rect x="8" y="8" width="538" height="270" rx="14" fill="#fff7ef" stroke="#e08a1e" stroke-width="3"/>
  <text x="277" y="42" text-anchor="middle" font-size="22" font-weight="800" fill="#b85a2b">Thread pool = 200 waiters</text>
  <rect x="24" y="66" width="136" height="114" rx="10" fill="#fff" stroke="#336791" stroke-width="2"/>
  <text x="92" y="110" text-anchor="middle" font-size="34">👥</text>
  <text x="92" y="142" text-anchor="middle" font-size="17" font-weight="700" fill="#245077">Customers</text>
  <text x="92" y="164" text-anchor="middle" font-size="16" fill="#555">wait at door</text>
  <line x1="162" y1="123" x2="190" y2="123" stroke="#b85a2b" stroke-width="3" marker-end="url(#mw1)"/>
  <rect x="194" y="66" width="166" height="114" rx="10" fill="#fdf0ee" stroke="#c0392b" stroke-width="2.5"/>
  <text x="277" y="110" text-anchor="middle" font-size="28" font-weight="800" fill="#a52a1d">🤵 × 200</text>
  <text x="277" y="142" text-anchor="middle" font-size="17" font-weight="700" fill="#a52a1d">200 waiters</text>
  <text x="277" y="164" text-anchor="middle" font-size="16" fill="#555">standing idle</text>
  <line x1="362" y1="123" x2="390" y2="123" stroke="#b85a2b" stroke-width="3" marker-end="url(#mw1)"/>
  <rect x="394" y="66" width="136" height="114" rx="10" fill="#fff" stroke="#e08a1e" stroke-width="2"/>
  <text x="462" y="110" text-anchor="middle" font-size="34">🍳</text>
  <text x="462" y="142" text-anchor="middle" font-size="17" font-weight="700" fill="#b85a2b">Slow kitchen</text>
  <text x="462" y="164" text-anchor="middle" font-size="16" fill="#555">= slow DB/API</text>
  <text x="277" y="218" text-anchor="middle" font-size="17" fill="#404040">Each waiter takes one table and stands waiting.</text>
  <text x="277" y="246" text-anchor="middle" font-size="17" font-weight="700" fill="#c0392b">Slow kitchen → all 200 stuck, door backs up</text>

  <rect x="564" y="8" width="538" height="270" rx="14" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="3"/>
  <text x="833" y="42" text-anchor="middle" font-size="22" font-weight="800" fill="#1f6b40">CompletableFuture = 3 counters at once</text>
  <rect x="584" y="102" width="128" height="94" rx="10" fill="#fff" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="648" y="144" text-anchor="middle" font-size="34">🤵</text>
  <text x="648" y="176" text-anchor="middle" font-size="18" font-weight="700" fill="#1f6b40">1 waiter</text>
  <line x1="714" y1="138" x2="808" y2="88" stroke="#2f7d4f" stroke-width="3" marker-end="url(#mw2)"/>
  <line x1="714" y1="149" x2="808" y2="149" stroke="#2f7d4f" stroke-width="3" marker-end="url(#mw2)"/>
  <line x1="714" y1="160" x2="808" y2="210" stroke="#2f7d4f" stroke-width="3" marker-end="url(#mw2)"/>
  <rect x="814" y="64" width="266" height="48" rx="10" fill="#fff" stroke="#336791" stroke-width="2"/>
  <text x="947" y="94" text-anchor="middle" font-size="18" font-weight="700" fill="#245077">🍲 Soup counter (300 ms)</text>
  <rect x="814" y="125" width="266" height="48" rx="10" fill="#fff" stroke="#e08a1e" stroke-width="2"/>
  <text x="947" y="155" text-anchor="middle" font-size="18" font-weight="700" fill="#b85a2b">🍽️ Main counter (400 ms)</text>
  <rect x="814" y="186" width="266" height="48" rx="10" fill="#fff" stroke="#2f7d4f" stroke-width="2"/>
  <text x="947" y="216" text-anchor="middle" font-size="18" font-weight="700" fill="#1f6b40">🥤 Drink counter (200 ms)</text>
  <text x="833" y="262" text-anchor="middle" font-size="17" font-weight="700" fill="#1f6b40">Wait = slowest (400 ms), not sum (900 ms)</text>
</svg>`;

/* SVG 2 — Process, Shared Heap & 1:1 Platform-to-OS Thread mapping. */
const processSvg = () => `<svg viewBox="0 0 1110 270" width="1110" height="270" font-family="Arial">
  <defs>
    <marker id="mos" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#336791"/></marker>
  </defs>
  <rect x="10" y="6" width="1090" height="170" rx="14" fill="#f7fafd" stroke="#336791" stroke-width="3"/>
  <text x="30" y="34" font-size="19" font-weight="800" fill="#245077">JVM Process (one java command)</text>
  <rect x="30" y="46" width="1050" height="44" rx="9" fill="#fff7ef" stroke="#e08a1e" stroke-width="2.5"/>
  <text x="555" y="74" text-anchor="middle" font-size="19" font-weight="700" fill="#b85a2b">Shared Heap — objects, caches, collections (visible to all threads)</text>

  <rect x="30" y="102" width="320" height="60" rx="10" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <text x="190" y="128" text-anchor="middle" font-size="18" font-weight="800" fill="#245077">Thread 1 (main)</text>
  <text x="190" y="152" text-anchor="middle" font-size="16" fill="#555">own Call Stack (~1 MB -Xss)</text>

  <rect x="395" y="102" width="320" height="60" rx="10" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <text x="555" y="128" text-anchor="middle" font-size="18" font-weight="800" fill="#245077">Thread 2 (worker-B)</text>
  <text x="555" y="152" text-anchor="middle" font-size="16" fill="#555">own Call Stack (~1 MB -Xss)</text>

  <rect x="760" y="102" width="320" height="60" rx="10" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <text x="920" y="128" text-anchor="middle" font-size="18" font-weight="800" fill="#245077">Thread 3 (http-exec-2)</text>
  <text x="920" y="152" text-anchor="middle" font-size="16" fill="#555">own Call Stack (~1 MB -Xss)</text>

  <line x1="190" y1="164" x2="190" y2="210" stroke="#336791" stroke-width="3" marker-end="url(#mos)"/>
  <text x="204" y="198" font-size="16" font-weight="700" fill="#336791">1 : 1</text>
  <line x1="555" y1="164" x2="555" y2="210" stroke="#336791" stroke-width="3" marker-end="url(#mos)"/>
  <text x="569" y="198" font-size="16" font-weight="700" fill="#336791">1 : 1</text>
  <line x1="920" y1="164" x2="920" y2="210" stroke="#336791" stroke-width="3" marker-end="url(#mos)"/>
  <text x="934" y="198" font-size="16" font-weight="700" fill="#336791">1 : 1</text>

  <rect x="10" y="212" width="1090" height="52" rx="12" fill="#f3f0ea" stroke="#777" stroke-width="2" stroke-dasharray="7 5"/>
  <text x="22" y="244" font-size="16" font-weight="800" fill="#404040">OS Kernel</text>
  <rect x="124" y="221" width="132" height="34" rx="8" fill="#fff" stroke="#336791" stroke-width="2"/>
  <text x="190" y="244" text-anchor="middle" font-size="16" font-weight="700" fill="#245077">OS Thread 1</text>
  <rect x="489" y="221" width="132" height="34" rx="8" fill="#fff" stroke="#336791" stroke-width="2"/>
  <text x="555" y="244" text-anchor="middle" font-size="16" font-weight="700" fill="#245077">OS Thread 2</text>
  <rect x="854" y="221" width="132" height="34" rx="8" fill="#fff" stroke="#336791" stroke-width="2"/>
  <text x="920" y="244" text-anchor="middle" font-size="16" font-weight="700" fill="#245077">OS Thread 3</text>
</svg>`;

/* SVG 3 — ExecutorService: Work Queue + 4 Reusable Threads. */
const poolSvg = () => `<svg viewBox="0 0 1110 218" width="1110" height="218" font-family="Arial">
  <defs>
    <marker id="mp1" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#b85a2b"/></marker>
    <marker id="mp2" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#2f7d4f"/></marker>
  </defs>
  <rect x="8" y="34" width="206" height="148" rx="12" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <text x="111" y="70" text-anchor="middle" font-size="19" font-weight="800" fill="#245077">12 Callable tasks</text>
  <text x="111" y="102" text-anchor="middle" font-size="16" font-family="Menlo,monospace" fill="#404040">pool.submit(…)</text>
  <text x="111" y="136" text-anchor="middle" font-size="17" font-weight="700" fill="#1f6b40">→ Future receipt</text>
  <text x="111" y="160" text-anchor="middle" font-size="16" fill="#666">(returns at once)</text>

  <line x1="216" y1="108" x2="254" y2="108" stroke="#b85a2b" stroke-width="3" marker-end="url(#mp1)"/>

  <rect x="260" y="34" width="224" height="148" rx="12" fill="#fff7ef" stroke="#e08a1e" stroke-width="2.5"/>
  <text x="372" y="68" text-anchor="middle" font-size="19" font-weight="800" fill="#b85a2b">Work Queue</text>
  <rect x="276" y="84" width="44" height="34" rx="6" fill="#fff" stroke="#e08a1e" stroke-width="2"/>
  <text x="298" y="107" text-anchor="middle" font-size="16" font-weight="700" fill="#b85a2b">#5</text>
  <rect x="328" y="84" width="44" height="34" rx="6" fill="#fff" stroke="#e08a1e" stroke-width="2"/>
  <text x="350" y="107" text-anchor="middle" font-size="16" font-weight="700" fill="#b85a2b">#6</text>
  <rect x="380" y="84" width="44" height="34" rx="6" fill="#fff" stroke="#e08a1e" stroke-width="2"/>
  <text x="402" y="107" text-anchor="middle" font-size="16" font-weight="700" fill="#b85a2b">#7</text>
  <text x="452" y="107" text-anchor="middle" font-size="17" font-weight="700" fill="#b85a2b">…#12</text>
  <text x="372" y="152" text-anchor="middle" font-size="16" fill="#555">waiting for a free thread</text>

  <line x1="486" y1="108" x2="526" y2="108" stroke="#b85a2b" stroke-width="3" marker-end="url(#mp1)"/>

  <rect x="532" y="10" width="302" height="198" rx="12" fill="#eef4fa" stroke="#336791" stroke-width="3"/>
  <text x="683" y="38" text-anchor="middle" font-size="19" font-weight="800" fill="#245077">Fixed Pool (4 threads)</text>
  <rect x="550" y="50" width="266" height="30" rx="6" fill="#fff" stroke="#336791" stroke-width="1.8"/>
  <text x="683" y="71" text-anchor="middle" font-size="16" font-family="Menlo,monospace" fill="#245077">thread-1: lab 1, 7, 11</text>
  <rect x="550" y="88" width="266" height="30" rx="6" fill="#fff" stroke="#336791" stroke-width="1.8"/>
  <text x="683" y="109" text-anchor="middle" font-size="16" font-family="Menlo,monospace" fill="#245077">thread-2: lab 2, 6, 9</text>
  <rect x="550" y="126" width="266" height="30" rx="6" fill="#fff" stroke="#336791" stroke-width="1.8"/>
  <text x="683" y="147" text-anchor="middle" font-size="16" font-family="Menlo,monospace" fill="#245077">thread-3: lab 3, 5, 10</text>
  <rect x="550" y="164" width="266" height="30" rx="6" fill="#fff" stroke="#336791" stroke-width="1.8"/>
  <text x="683" y="185" text-anchor="middle" font-size="16" font-family="Menlo,monospace" fill="#245077">thread-4: lab 4, 8, 12</text>

  <line x1="836" y1="108" x2="874" y2="108" stroke="#2f7d4f" stroke-width="3" marker-end="url(#mp2)"/>

  <rect x="880" y="34" width="222" height="148" rx="12" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="991" y="76" text-anchor="middle" font-size="19" font-weight="800" fill="#1f6b40">3 waves × 200 ms</text>
  <text x="991" y="114" text-anchor="middle" font-size="24" font-weight="800" fill="#1f6b40">= 606 ms</text>
  <text x="991" y="150" text-anchor="middle" font-size="16" fill="#555">vs 2,400 ms sequential</text>
</svg>`;

/* SVG 4 — Sequential (905 ms) vs Parallel CompletableFuture (404 ms). */
const cfTimelineSvg = () => `<svg viewBox="0 0 1110 246" width="1110" height="246" font-family="Arial">
  <text x="8" y="42" font-size="20" font-weight="800" fill="#c0392b">Sequential</text>
  <text x="8" y="66" font-size="16" fill="#666">one after another</text>
  <rect x="184" y="20" width="264" height="44" rx="8" fill="#336791"/>
  <text x="316" y="48" text-anchor="middle" font-size="17" font-weight="700" fill="#fff">lab(1) · 300 ms</text>
  <rect x="450" y="20" width="352" height="44" rx="8" fill="#e08a1e"/>
  <text x="626" y="48" text-anchor="middle" font-size="17" font-weight="700" fill="#fff">bookings(1) · 400 ms</text>
  <rect x="804" y="20" width="176" height="44" rx="8" fill="#2f7d4f"/>
  <text x="892" y="48" text-anchor="middle" font-size="16" font-weight="700" fill="#fff">weather · 200 ms</text>
  <text x="996" y="48" font-size="22" font-weight="800" fill="#c0392b">905 ms</text>

  <line x1="8" y1="82" x2="1102" y2="82" stroke="#d9d9d9" stroke-width="2" stroke-dasharray="6 5"/>

  <text x="8" y="148" font-size="20" font-weight="800" fill="#1f6b40">Parallel</text>
  <text x="8" y="174" font-size="16" font-family="Menlo,monospace" fill="#555">supplyAsync()</text>
  <rect x="184" y="96" width="264" height="34" rx="7" fill="#336791"/>
  <text x="316" y="119" text-anchor="middle" font-size="17" font-weight="700" fill="#fff">lab(1) · 300 ms</text>
  <rect x="184" y="138" width="352" height="34" rx="7" fill="#e08a1e"/>
  <text x="360" y="161" text-anchor="middle" font-size="17" font-weight="700" fill="#fff">bookings(1) · 400 ms</text>
  <rect x="184" y="180" width="176" height="34" rx="7" fill="#2f7d4f"/>
  <text x="272" y="203" text-anchor="middle" font-size="16" font-weight="700" fill="#fff">weather · 200 ms</text>

  <line x1="538" y1="92" x2="538" y2="220" stroke="#1f6b40" stroke-width="3" stroke-dasharray="6 4"/>
  <rect x="556" y="122" width="424" height="72" rx="10" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="768" y="152" text-anchor="middle" font-size="22" font-weight="800" fill="#1f6b40">404 ms (time of the slowest)</text>
  <text x="768" y="180" text-anchor="middle" font-size="17" fill="#404040">thenCombine() merges all three results</text>

  <line x1="184" y1="224" x2="982" y2="224" stroke="#999" stroke-width="2"/>
  <text x="184" y="243" font-size="16" fill="#666">0 ms</text>
  <text x="448" y="243" text-anchor="middle" font-size="16" fill="#666">300 ms</text>
  <text x="538" y="243" text-anchor="middle" font-size="16" font-weight="700" fill="#1f6b40">400 ms</text>
  <text x="980" y="243" text-anchor="end" font-size="16" font-weight="700" fill="#c0392b">900 ms</text>
</svg>`;

/* SVG 5 — 1,000 concurrent requests hitting 200 Tomcat threads = 5 waves. */
const tomcatWavesSvg = () => `<svg viewBox="0 0 1110 218" width="1110" height="218" font-family="Arial">
  <defs>
    <marker id="mtc" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#b85a2b"/></marker>
  </defs>
  <rect x="8" y="16" width="214" height="162" rx="12" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <text x="115" y="54" text-anchor="middle" font-size="20" font-weight="800" fill="#245077">1,000 requests</text>
  <text x="115" y="84" text-anchor="middle" font-size="17" fill="#404040">arrive together</text>
  <text x="115" y="112" text-anchor="middle" font-size="17" fill="#404040">each sleeps 1 s</text>
  <text x="115" y="150" text-anchor="middle" font-size="16" font-family="Menlo,monospace" fill="#555">accept-count=2000</text>

  <line x1="224" y1="97" x2="256" y2="97" stroke="#b85a2b" stroke-width="3" marker-end="url(#mtc)"/>

  <rect x="262" y="16" width="840" height="162" rx="12" fill="#fffaf5" stroke="#e08a1e" stroke-width="2.5"/>
  <text x="682" y="44" text-anchor="middle" font-size="18" font-weight="800" fill="#b85a2b">Tomcat pool: server.tomcat.threads.max = 200 → 5 waves of 1 s</text>

  <rect x="278" y="58" width="150" height="78" rx="9" fill="#eef4fa" stroke="#336791" stroke-width="2"/>
  <text x="353" y="84" text-anchor="middle" font-size="18" font-weight="800" fill="#245077">Wave 1</text>
  <text x="353" y="106" text-anchor="middle" font-size="16" fill="#555">200 reqs</text>
  <text x="353" y="126" text-anchor="middle" font-size="16" fill="#245077">0 – 1 s</text>

  <rect x="442" y="58" width="150" height="78" rx="9" fill="#eef4fa" stroke="#336791" stroke-width="2"/>
  <text x="517" y="84" text-anchor="middle" font-size="18" font-weight="800" fill="#245077">Wave 2</text>
  <text x="517" y="106" text-anchor="middle" font-size="16" fill="#555">200 reqs</text>
  <text x="517" y="126" text-anchor="middle" font-size="16" fill="#245077">1 – 2 s</text>

  <rect x="606" y="58" width="150" height="78" rx="9" fill="#fff3c4" stroke="#e08a1e" stroke-width="3"/>
  <text x="681" y="84" text-anchor="middle" font-size="18" font-weight="800" fill="#b85a2b">Wave 3</text>
  <text x="681" y="106" text-anchor="middle" font-size="16" font-weight="700" fill="#b85a2b">p50 ≈ 3.0 s</text>
  <text x="681" y="126" text-anchor="middle" font-size="16" fill="#555">2 – 3 s</text>

  <rect x="770" y="58" width="150" height="78" rx="9" fill="#eef4fa" stroke="#336791" stroke-width="2"/>
  <text x="845" y="84" text-anchor="middle" font-size="18" font-weight="800" fill="#245077">Wave 4</text>
  <text x="845" y="106" text-anchor="middle" font-size="16" fill="#555">200 reqs</text>
  <text x="845" y="126" text-anchor="middle" font-size="16" fill="#245077">3 – 4 s</text>

  <rect x="934" y="58" width="150" height="78" rx="9" fill="#fdf0ee" stroke="#c0392b" stroke-width="2.5"/>
  <text x="1009" y="84" text-anchor="middle" font-size="18" font-weight="800" fill="#a52a1d">Wave 5</text>
  <text x="1009" y="106" text-anchor="middle" font-size="16" font-weight="700" fill="#a52a1d">≈ 5.2 s</text>
  <text x="1009" y="126" text-anchor="middle" font-size="16" fill="#555">4 – 5 s</text>

  <text x="682" y="164" text-anchor="middle" font-size="17" font-weight="700" fill="#a52a1d">800 requests queue while 200 threads sleep on I/O — median client waits 3 s for 1 s of work</text>
  <text x="555" y="206" text-anchor="middle" font-size="16" fill="#555">Defaults: server.tomcat.threads.max = 200 · max-connections = 8,192 · accept-count = 100</text>
</svg>`;

/* SVG 6 — Cascade failure: one slow external API freezes all 200 Tomcat threads. */
const cascadeSvg = () => {
  let pills = '';
  for (let r = 0; r < 3; r++) {
    for (let col = 0; col < 10; col++) {
      pills += `<rect x="${342 + col * 34}" y="${62 + r * 24}" width="26" height="16" rx="4" fill="#c0392b" opacity=".78"/>`;
    }
  }
  return `<svg viewBox="0 0 1110 256" width="1110" height="256" font-family="Arial">
  <defs>
    <marker id="mc1" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#c0392b"/></marker>
  </defs>
  <rect x="8" y="14" width="212" height="58" rx="10" fill="#fdf0ee" stroke="#c0392b" stroke-width="2.5"/>
  <text x="114" y="49" text-anchor="middle" font-size="18" font-weight="800" fill="#a52a1d" font-family="Menlo,monospace">POST /checkout</text>

  <rect x="8" y="92" width="212" height="58" rx="10" fill="#eef4fa" stroke="#336791" stroke-width="2"/>
  <text x="114" y="127" text-anchor="middle" font-size="18" font-weight="700" fill="#245077" font-family="Menlo,monospace">POST /login</text>

  <rect x="8" y="170" width="212" height="58" rx="10" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2"/>
  <text x="114" y="205" text-anchor="middle" font-size="18" font-weight="700" fill="#1f6b40" font-family="Menlo,monospace">GET /health</text>

  <line x1="222" y1="43" x2="312" y2="43" stroke="#c0392b" stroke-width="3.5" marker-end="url(#mc1)"/>
  <line x1="222" y1="121" x2="306" y2="121" stroke="#c0392b" stroke-width="2.5" stroke-dasharray="6 5"/>
  <text x="266" y="112" text-anchor="middle" font-size="16" font-weight="800" fill="#c0392b">✗ stuck</text>
  <line x1="222" y1="199" x2="306" y2="199" stroke="#c0392b" stroke-width="2.5" stroke-dasharray="6 5"/>
  <text x="266" y="190" text-anchor="middle" font-size="16" font-weight="800" fill="#c0392b">✗ 504</text>

  <rect x="318" y="12" width="388" height="220" rx="14" fill="#fdf0ee" stroke="#c0392b" stroke-width="3"/>
  <text x="512" y="44" text-anchor="middle" font-size="21" font-weight="800" fill="#a52a1d">Tomcat Pool: 200 / 200 STUCK</text>
  ${pills}
  <rect x="352" y="140" width="320" height="32" rx="7" fill="#fff" stroke="#c0392b" stroke-width="2"/>
  <text x="512" y="162" text-anchor="middle" font-size="17" font-weight="800" fill="#c0392b">All 200 threads held for 30 s</text>
  <text x="512" y="196" text-anchor="middle" font-size="17" font-weight="700" fill="#404040">CPU is idle — yet /login &amp; /health</text>
  <text x="512" y="220" text-anchor="middle" font-size="17" font-weight="700" fill="#a52a1d">time out (app looks completely down)</text>

  <line x1="708" y1="122" x2="796" y2="122" stroke="#c0392b" stroke-width="4" marker-end="url(#mc1)"/>
  <text x="752" y="108" text-anchor="middle" font-size="17" font-weight="800" fill="#c0392b">30 s!</text>

  <rect x="802" y="34" width="300" height="176" rx="14" fill="#fff7ef" stroke="#c0392b" stroke-width="3" stroke-dasharray="8 5"/>
  <text x="952" y="76" text-anchor="middle" font-size="20" font-weight="800" fill="#a52a1d">Payment / SMS API</text>
  <text x="952" y="114" text-anchor="middle" font-size="18" font-weight="700" fill="#1f6b40">normal: 300 ms</text>
  <text x="952" y="148" text-anchor="middle" font-size="21" font-weight="800" fill="#c0392b">incident: 30,000 ms</text>
  <text x="952" y="182" text-anchor="middle" font-size="17" fill="#666">(100× slower — no timeout)</text>
</svg>`;
};

/* SVG 7 — Practice Step 3: 4 tasks scheduled on a 2-thread pool = 650 ms. */
const twoThreadsSvg = () => `<svg viewBox="0 0 1110 120" width="1110" height="120" font-family="Arial">
  <text x="8" y="32" font-size="18" font-weight="800" fill="#245077">Thread 1</text>
  <rect x="132" y="6" width="345" height="34" rx="7" fill="#336791"/>
  <text x="304" y="29" text-anchor="middle" font-size="17" font-weight="700" fill="#fff">lab(1) · 300 ms</text>
  <rect x="479" y="6" width="230" height="34" rx="7" fill="#2f7d4f"/>
  <text x="594" y="29" text-anchor="middle" font-size="17" font-weight="700" fill="#fff">weather · 200 ms</text>
  <text x="722" y="29" font-size="17" font-weight="700" fill="#1f6b40">500 ms</text>

  <text x="8" y="76" font-size="18" font-weight="800" fill="#b85a2b">Thread 2</text>
  <rect x="132" y="50" width="460" height="34" rx="7" fill="#e08a1e"/>
  <text x="362" y="73" text-anchor="middle" font-size="17" font-weight="700" fill="#fff">bookings(1) · 400 ms</text>
  <rect x="594" y="50" width="288" height="34" rx="7" fill="#b85a2b"/>
  <text x="738" y="73" text-anchor="middle" font-size="17" font-weight="700" fill="#fff">equipment · 250 ms</text>
  <text x="896" y="73" font-size="19" font-weight="800" fill="#c0392b">≈ 650 ms total</text>

  <line x1="132" y1="94" x2="884" y2="94" stroke="#999" stroke-width="2"/>
  <text x="132" y="114" font-size="16" fill="#666">0 ms</text>
  <text x="477" y="114" text-anchor="middle" font-size="16" fill="#666">300</text>
  <text x="592" y="114" text-anchor="middle" font-size="16" fill="#666">400</text>
  <text x="709" y="114" text-anchor="middle" font-size="16" fill="#1f6b40">500</text>
  <text x="882" y="114" text-anchor="middle" font-size="16" font-weight="700" fill="#c0392b">650 ms</text>
</svg>`;

/* Line icons (single accent colour) for defence cards. */
const icoClock = iconSvg('<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>', '#336791', 42);
const icoWall = iconSvg('<rect x="3" y="4" width="7" height="16" rx="1.5"/><rect x="14" y="4" width="7" height="16" rx="1.5"/><path d="M10 12h4"/>', '#e08a1e', 42);
const icoBreaker = iconSvg('<path d="M13 2L4 14h7l-1 8 9-12h-7l1-8z"/>', '#c0392b', 42);

export const slides = lamDeck({ chuong: 'Chapter 2 — Modern Java (2)', bai: '2.3' }, [
  /* 1 — Cover */
  {
    cover: true,
    t: 'Threads, ExecutorService<br>&amp; CompletableFuture',
    sub: 'How Spring Boot handles concurrent requests —<br>pools, timeouts, parallel calls &amp; Tomcat’s 200-thread ceiling.',
  },

  /* 2 — Learning goals */
  {
    t: 'What you will get from this lesson',
    to: true,
    giua: true,
    body: `
<ul>
<li><b>Platform threads</b>: ${c('start()')} vs ${c('run()')}, and 10,000-thread cost</li>
<li><b>ExecutorService &amp; Future</b>: pools, timeouts &amp; ${c('shutdown()')}</li>
<li><b>CompletableFuture</b>: parallel I/O, fallbacks &amp; deadlines</li>
<li><b>Spring Boot + Tomcat</b>: 1,000 requests vs 200 threads</li>
<li><b>Production incident</b>: one slow API &amp; the 3 defences</li>
</ul>
${box('🔁 Coming from Node.js?', 'Node runs JS on <b>one thread</b> behind an event loop. Spring Boot (Tomcat) gives each HTTP request its <b>own thread</b> (up to 200 by default) and blocks while waiting for I/O.', 'lam')}`,
  },

  /* 3 — Everyday picture BEFORE definitions */
  {
    t: 'Everyday picture first: 200 waiters in a restaurant',
    body: `
${waitersSvg()}
${two(
  box('Thread pool = bounded waiters', 'Each waiter serves one table and <b>stands in the kitchen</b> waiting for the dish. When the kitchen slows down, all 200 stand idle while guests wait at the door.', ''),
  box('CompletableFuture = parallel orders', 'One waiter fires the soup, main course, and drink orders at <b>three counters at once</b> — total wait is the slowest dish, not the sum of all three.', 'xanh'),
)}`,
  },

  /* 4 — What is a Thread? */
  {
    t: 'A thread is a separate path of execution',
    body: `
${processSvg()}
${two(
  box('Shared vs private', `One ${c('java')} process owns a <b>shared heap</b>. Each thread runs independently with its own <b>call stack</b> — local variables are private, heap objects are shared.`, 'lam'),
  box('Platform thread = 1 OS thread', `In Java 21, a classic ${c('Thread')} wraps one OS thread: a syscall, kernel bookkeeping, and a reserved stack (<b>1 MB</b> default on 64-bit Linux, ${c('-Xss')}).`, 'do2'),
)}`,
  },

  /* 5 — Threads.java: start() vs run() + 10,000 threads */
  {
    t: 'start() vs run() — and the cost of 10,000 threads',
    body: `
${runJava(`Runnable task = () -> System.out.println("  running on " + Thread.currentThread().getName());
new Thread(task, "worker-A").run();                  // just a method call on main
Thread t = new Thread(task, "worker-B"); t.start(); t.join();  // new OS thread, waits
System.out.println("threads alive in an idle JVM: " + Thread.getAllStackTraces().size());
Thread[] ts = new Thread[10_000];                    // 10,000 platform threads, sleep 10 ms
for (int i = 0; i < ts.length; i++) {
    ts[i] = new Thread(() -> { try { Thread.sleep(10); } catch (InterruptedException e) {} });
    ts[i].start(); }
for (Thread x : ts) x.join();                        // print elapsed ms`,
`$ java Threads.java
run() — just a method call:
  running on main
start() — a new OS thread:
  running on worker-B
threads alive in an idle JVM: 6
10 000 platform threads started and joined in 3554 ms`,
{ sm: true, hl: [2, 3, 8], hlOut: [3, 5, 7] })}
${box('', `${c('run()')} ran on ${c('main')}; only ${c('start()')} asks the OS for a new thread. An idle JVM already has <b>6 Java threads</b> (+ GC/JIT). Creating 10,000 platform threads took <b>3,554 ms</b> — so servers reuse them in pools.`, 'xanh')}`,
  },

  /* 6 — ExecutorService concept + Runnable vs Callable */
  {
    t: 'ExecutorService: a thread pool and a work queue',
    body: `
${poolSvg()}
${bang(
  ['Aspect', 'Runnable', 'Callable&lt;V&gt;'],
  [
    ['Method &amp; return', `${c('void run()')} — returns nothing`, `${c('V call()')} — returns a result`],
    ['Checked exceptions', 'Cannot throw checked exceptions', 'May throw checked exceptions'],
    ['With ExecutorService', `${c('execute(r)')} or ${c('submit(r)')}`, `${c('submit(c)')} → ${c('Future<V>')} receipt`],
  ],
  { crit: true, co: 20, cap: 'Runnable vs Callable — a classic Java core interview question' },
)}`,
  },

  /* 7 — Pool.java (part 1): fixed thread pool & reuse */
  {
    t: 'Reusing 4 threads for 12 tasks (Pool.java)',
    body: `
${runJava(`static String checkLab(int id) throws InterruptedException {
    Thread.sleep(200);                               // simulate 200 ms DB call
    return "lab " + id + " ok on " + Thread.currentThread().getName();
}
ExecutorService pool = Executors.newFixedThreadPool(4);
List<Future<String>> futures = new ArrayList<>();
for (int i = 1; i <= 12; i++) { int id = i; futures.add(pool.submit(() -> checkLab(id))); }
for (Future<String> f : futures) System.out.println("  " + f.get());  // blocks until ready`,
`$ java Pool.java
  lab 1 ok on pool-1-thread-1
  lab 2 ok on pool-1-thread-2
  lab 3 ok on pool-1-thread-3
  lab 4 ok on pool-1-thread-4
  …
  lab 11 ok on pool-1-thread-1
12 tasks x 200 ms on 4 threads: 606 ms`,
{ sm: true, hl: [5, 7, 8], hlOut: [2, 7, 8] })}
${box('Thread reuse in action', `12 tasks × 200 ms finished in <b>3 waves = 606 ms</b>. Notice ${c('pool-1-thread-1')} handled labs 1, 7 and 11 — no new OS threads were created after the first 4.`, 'lam')}`,
  },

  /* 8 — Pool.java (part 2): timeout, ExecutionException, shutdown */
  {
    t: 'Timeouts, wrapped exceptions & shutting down',
    body: `
${runJava(`Future<String> slow = pool.submit(() -> { Thread.sleep(5_000); return "late"; });
try { slow.get(300, TimeUnit.MILLISECONDS); }
catch (TimeoutException e) {
    System.out.println("get(300 ms) -> TimeoutException, cancel: " + slow.cancel(true));
}
Future<Integer> bad = pool.submit(() -> Integer.parseInt("abc"));
try { bad.get(); } catch (ExecutionException e) { System.out.println("get() -> " + e.getCause()); }
pool.shutdown();                                     // stop new tasks, finish queued ones
System.out.println("terminated: " + pool.awaitTermination(5, TimeUnit.SECONDS));`,
`$ java Pool.java  (continued)
get(300 ms) -> TimeoutException, cancel: true
get() -> java.lang.NumberFormatException: For input string: "abc"
terminated: true`,
{ sm: true, hl: [2, 4, 7, 8], hlOut: [2, 3, 4] })}
${cards([
  ['⏱ Bound every get()', `Never wait forever. ${c('get(300, ms)')} throws ${c('TimeoutException')}; ${c('cancel(true)')} interrupts the task.`],
  ['📦 ExecutionException', `Task errors stay wrapped until ${c('get()')}. Never call ${c('get()')} and the error vanishes silently.`],
  ['🛑 Graceful shutdown', `${c('shutdown()')} refuses new tasks, drains the queue, and lets pool threads exit.`],
], 3)}`,
  },

  /* 9 — Traps: NoShutdown & dangerous Executors defaults */
  {
    t: 'Traps: forgotten shutdown() & dangerous pool defaults',
    giua: true,
    body: `
${two(
  java(`ExecutorService pool =
    Executors.newFixedThreadPool(2);
pool.submit(() ->
    System.out.println("report sent"));
System.out.println("main() finished");
// forgot pool.shutdown()!
// non-daemon threads keep JVM alive`, { sm: true, hl: [6, 7] }),
  cot(
    term(`$ timeout 5 java NoShutdown.java; echo "exit=$?"
main() finished
report sent
exit=124`, { sm: true, hl: [4] }),
    `<p class="nho" style="margin:0">Pool threads are <b>non-daemon</b> — the JVM hangs after ${c('main()')} until ${c('timeout')} kills it (${c('exit=124')}).</p>`,
  ),
)}
${vsd(
  `<p style="font-size:19px;margin:0"><b>${c('Executors.newFixedThreadPool')}</b>: unbounded queue → grows until <b>OutOfMemoryError</b> (lesson 2.6).</p>
   <p style="font-size:19px;margin:8px 0 0"><b>${c('Executors.newCachedThreadPool')}</b>: no thread cap → a traffic spike spawns thousands of threads.</p>`,
  `<p style="font-size:19px;margin:0">In Spring Boot, avoid raw ${c('Executors')} factories for server workloads.</p>
   <p style="font-size:19px;margin:8px 0 0">Use Boot’s <b>${c('ThreadPoolTaskExecutor')}</b> for ${c('@Async')} (Ch 14) with ${c('spring.task.execution.pool.*')} and a <b>bounded queue</b>.</p>`,
  '✗ Dangerous in production',
  '✓ Safe in Spring Boot',
)}`,
  },

  /* 10 — CompletableFuture concept + timeline SVG */
  {
    t: 'CompletableFuture: 3 calls, time of the slowest',
    body: `
${cfTimelineSvg()}
${bang(
  ['Method', 'What it does'],
  [
    [c('supplyAsync(fn, executor)'), 'Starts work on another thread and returns a future immediately'],
    [c('thenApply(fn)'), 'Transforms one result when it arrives (like Stream.map)'],
    [c('thenCompose(fn)'), 'Chains a second call that itself returns a CompletableFuture (flatMap)'],
    [`${c('thenCombine')} / ${c('allOf')}`, 'Merges two independent futures / waits for many futures together'],
  ],
  { crit: true, co: 19 },
)}`,
  },

  /* 11 — Cf.java (part 1): parallel aggregation */
  {
    t: 'Parallel calls with supplyAsync & thenCombine',
    body: `
${runJava(`// lab(1) = 300 ms (DB), bookings(1) = 400 ms (DB), weather() = 200 ms (external API)
String s1 = lab(1) + ", " + bookings(1) + " bookings, " + weather();    // sequential
ExecutorService io = Executors.newFixedThreadPool(8);
CompletableFuture<String>  fLab     = CompletableFuture.supplyAsync(() -> lab(1), io);
CompletableFuture<Integer> fCount   = CompletableFuture.supplyAsync(() -> bookings(1), io);
CompletableFuture<String>  fWeather = CompletableFuture.supplyAsync(Cf::weather, io);
String s2 = fLab.thenCombine(fCount, (l, c) -> l + ", " + c + " bookings")
                .thenCombine(fWeather, (x, w) -> x + ", " + w)
                .join();`,
`$ java Cf.java
sequential: Lab AI, 3 bookings, rain — 905 ms
parallel:   Lab AI, 3 bookings, rain — 404 ms`,
{ sm: true, hl: [4, 5, 6, 7, 8, 9], hlOut: [2, 3] })}
${two(
  box('Non-blocking start', `All three ${c('supplyAsync(..., io)')} calls return immediately — all three waits overlap on the ${c('io')} pool.`, 'xanh'),
  box('Join once at the end', `${c('thenCombine')} wires the merge; ${c('.join()')} blocks only at the very end and throws unchecked ${c('CompletionException')}.`, 'lam'),
)}`,
  },

  /* 12 — Cf.java (part 2): fallbacks, timeouts, commonPool trap */
  {
    t: 'Fallbacks, timeouts & the common pool trap',
    body: `
${runJava(`String s3 = CompletableFuture.supplyAsync(Cf::weatherBroken, io)
    .exceptionally(ex -> "weather unavailable (" + ex.getCause().getMessage() + ")")
    .join();                                                     // fallback instead of 500
try {
    CompletableFuture.supplyAsync(() -> { sleep(2_000); return "slow"; }, io)
        .orTimeout(500, TimeUnit.MILLISECONDS).join();           // deadline (Java 9+)
} catch (CompletionException e) { System.out.println("orTimeout:  " + e.getCause()); }
CompletableFuture.supplyAsync(() -> Thread.currentThread().getName())  // no executor!
    .thenAccept(n -> System.out.println("default executor: " + n)).join();`,
`$ java Cf.java  (continued)
fallback:   weather unavailable (weather API 503)
orTimeout:  java.util.concurrent.TimeoutException
default executor: ForkJoinPool.commonPool-worker-1`,
{ sm: true, hl: [2, 6, 8], hlOut: [2, 3, 4] })}
${box('Trap — never block the common pool with I/O', `Omitting the executor runs stages on ${c('ForkJoinPool.commonPool')} — the same small CPU pool used by parallel streams (lesson 2.1). For I/O, always pass your own executor (or virtual threads, lesson 2.5).`, 'do2')}`,
  },

  /* 13 — Node.js Promise vs CompletableFuture */
  {
    t: 'Coming from Node.js: Promise vs CompletableFuture',
    giua: true,
    body: `
${bang(
  ['Operation', 'JavaScript Promise (Node.js)', 'Java CompletableFuture'],
  [
    ['Start async work', c('async () => …'), c('supplyAsync(fn, executor)')],
    ['Transform value', c('.then(x => …)'), c('.thenApply(x -> …)')],
    ['Chain async call', c('.then(x => anotherPromise)'), c('.thenCompose(x -> anotherCf)')],
    ['Wait for many', c('Promise.all([p1, p2])'), c('CompletableFuture.allOf(f1, f2)')],
    ['Recover / fallback', c('.catch(err => fallback)'), c('.exceptionally(ex -> fallback)')],
    ['Where callbacks run', 'Single event-loop thread', '<b>Executor threads — truly in parallel</b>'],
  ],
  { crit: true, co: 20, hl: [5] },
)}
${box('The crucial difference', 'JavaScript callbacks never run at the exact same instant. Java CompletableFuture stages execute <b>truly in parallel</b> across threads — so shared mutable data can race (lesson 2.4).', 'do2')}`,
  },

  /* 14 — Inside Spring Boot: ThreadController */
  {
    t: 'Inside Spring Boot: one request = one Tomcat thread',
    body: `
${runJava(`@RestController
public class ThreadController {
    @GetMapping("/who")                                   // Which thread serves this?
    String who() { return Thread.currentThread().toString() + "\\n"; }

    @GetMapping("/slow")                                  // Simulate slow DB / API I/O
    String slow(@RequestParam(defaultValue = "100") long ms) throws InterruptedException {
        Thread.sleep(ms);
        return Thread.currentThread().getName() + "\\n";
    }
}`,
`$ curl -s localhost:8080/who; curl -s localhost:8080/who
Thread[#23,http-nio-8080-exec-2,5,main]
Thread[#24,http-nio-8080-exec-3,5,main]`,
{ sm: true, hl: [4, 8], hlOut: [2, 3] })}
${box('Thread-per-request (Servlet / Spring MVC)', `Two requests hit two worker threads from Tomcat’s pool: ${c('http-nio-8080-exec-2')} and ${c('exec-3')}. Your code stays simple and synchronous — while it waits on I/O, that thread cannot serve anyone else.`, 'lam')}`,
  },

  /* 15 — 1,000 concurrent requests vs 200 Tomcat threads */
  {
    t: '1,000 concurrent requests vs 200 Tomcat threads',
    body: `
${term(`$ java Load.java /slow?ms=1000 1000        # 1000 concurrent requests, each waits 1 s on the server
# platform threads: server.tomcat.threads.max=200 (default), accept-count=2000
1000 requests in 5284 ms | p50 3159 ms, max 5272 ms | distinct server threads: 200
1000 requests in 5122 ms | p50 2989 ms, max 4986 ms | distinct server threads: 200
1000 requests in 5206 ms | p50 3061 ms, max 5025 ms | distinct server threads: 200`, { sm: true, hl: [3, 4, 5] })}
${tomcatWavesSvg()}
${box('Two ways out', 'Adding platform threads burns memory (~1 MB stack each). In <b>lesson 2.5 (Virtual threads)</b>, the exact same 1,000-request benchmark finishes in <b>≈ 1.3 s</b>.', 'xanh')}`,
  },

  /* 16 — On the job: slow dependency incident & 3 defences */
  {
    t: 'On the job: one slow API takes down the whole app',
    body: `
${cascadeSvg()}
${icards([
  [icoClock, '1. Timeout every call', `Set a strict deadline on every outbound DB/HTTP call (like ${c('get(300 ms)')} and ${c('orTimeout')}).`],
  [icoWall, '2. Bulkhead pool', 'Isolate risky calls in a separate bounded pool so they cannot exhaust Tomcat’s 200 threads.'],
  [icoBreaker, '3. Circuit breaker', 'Detect repeated slowness/errors and fail fast while the dependency is sick — save your threads.'],
], 3, { fs: 18 })}`,
  },

  /* 17 — Interview questions */
  {
    t: 'What the interviewer will ask',
    body: `
${bang(
  ['Interview question', 'Strong, concise answer'],
  [
    [c('start() vs run()?'), `${c('start()')} asks the OS for a new thread that calls ${c('run()')}; calling ${c('run()')} runs on the current thread.`],
    [c('Runnable vs Callable?'), `${c('Runnable')} returns ${c('void')} (no checked exceptions); ${c('Callable')} returns a value, may throw, gives a ${c('Future')}.`],
    ['Why a pool over new Thread()?', 'Platform threads cost syscalls + ~1 MB stack; pools reuse bounded threads and queue excess work.'],
    ['Spring Boot concurrency limit?', `Default Tomcat: <b>200</b> threads (${c('threads.max')}), <b>8,192</b> ${c('max-connections')}, <b>100</b> ${c('accept-count')}. Virtual threads shift the limit to memory &amp; DB pool.`],
    ['CompletableFuture vs JS Promise?', 'Same then/all/catch style, but Java stages run in parallel on executor threads — guard shared state &amp; pass an I/O executor.'],
  ],
  { crit: true, co: 19 },
)}
${box('Interview tip', `Cite concrete Spring Boot defaults (<b>200</b> threads, <b>8,192</b> connections, <b>100</b> accept-count) and warn against blocking ${c('ForkJoinPool.commonPool')} with I/O.`, 'xanh')}`,
  },

  /* 18 — Practice + Solution + 2-thread schedule SVG */
  {
    t: 'Practice (25 min): 4 parallel calls & a 2-thread pool',
    body: `
${steps([
  `Copy ${c('Cf.java')}, add ${c('equipment()')} (250 ms), combine 4 calls via ${c('allOf')} (≈ <b>400 ms</b>).`,
  `Make ${c('bookings()')} throw; recover with ${c('"bookings: unknown"')} while keeping the other 3.`,
  `Restore ${c('bookings()')}, switch to ${c('newFixedThreadPool(2)')}, predict &amp; explain the time.`,
])}
${java(`CompletableFuture<String> fLab = CompletableFuture.supplyAsync(() -> lab(1), io);
CompletableFuture<String> fCount = CompletableFuture.supplyAsync(() -> "bookings: " + bookings(1), io)
        .exceptionally(ex -> "bookings: unknown");
CompletableFuture<String> fWeather = CompletableFuture.supplyAsync(Cf::weather, io);
CompletableFuture<String> fEquip = CompletableFuture.supplyAsync(Cf::equipment, io);
CompletableFuture.allOf(fLab, fCount, fWeather, fEquip).join();   // waits for all four
String page = String.join(", ", fLab.join(), fCount.join(), fWeather.join(), fEquip.join());`, { sm: true, hl: [3, 6] })}
${twoThreadsSvg()}
${cap('Why ≈ 650 ms? A pool smaller than the number of independent waits turns parallel work partly sequential again.')}`,
  },

  /* 19 — Check yourself */
  {
    t: 'Check yourself',
    to: true,
    giua: true,
    body: `
<ol>
<li>Why did ${c('new Thread(task, "worker-A").run()')} print ${c('running on main')}?</li>
<li>What happens if you forget ${c('pool.shutdown()')} — or skip ${c('future.get()')} on a failing task?</li>
<li>Why did 1,000 requests (1 s each) take ≈ 5.2 s, and what stops one slow API from freezing ${c('/health')}?</li>
</ol>
${box('Answers', `1) ${c('run()')} is a plain method call on the current thread; only ${c('start()')} creates an OS thread. 2) Non-daemon pool threads keep the JVM alive; uncaught task exceptions stay wrapped in the ${c('Future')} and vanish silently. 3) 1,000 ÷ 200 Tomcat threads = 5 waves × 1 s; defend with <b>timeouts</b>, a <b>bulkhead</b> pool, and a <b>circuit breaker</b>.`, 'xanh')}`,
  },

  /* 20 — Summary */
  {
    t: 'Summary & next lesson',
    body: `
${flow([
  { t: 'Platform Thread', s: 'start() · ~1 MB stack', mau: '#336791' },
  { t: 'ExecutorService', s: 'pool + work queue', mau: '#e08a1e' },
  { t: 'CompletableFuture', s: 'parallel I/O + timeout', mau: '#2f7d4f' },
  { t: 'Tomcat Pool (200)', s: '1 req = 1 thread', mau: '#b85a2b' },
], { h: 114, fs: 21 })}
<ul>
<li>${c('start()')} creates an OS thread; platform threads are expensive → servers reuse them in pools</li>
<li>${c('ExecutorService')} + ${c('Future')}: submit, ${c('get(timeout)')}, always ${c('shutdown()')}; errors arrive wrapped in ${c('ExecutionException')}</li>
<li>${c('CompletableFuture')}: run independent waits in parallel; pass a dedicated I/O executor; add ${c('exceptionally')} &amp; ${c('orTimeout')}</li>
<li>Spring MVC on Tomcat: 1 thread per request (<b>200</b> default); slow I/O fills the pool — <b>every outbound call needs a timeout</b></li>
</ul>
${box('Next up & practice', 'Next: <b>2.4 — Race conditions &amp; synchronization</b> (and <b>2.5 — Virtual threads</b> cuts the 1,000-request test from 5.2&nbsp;s to ≈ 1.3&nbsp;s). Practice on <b>cuongthai.com/code-lab</b>.', 'lam')}`,
  },
]);
