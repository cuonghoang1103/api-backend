/**
 * sb-02-6 — Spring Boot · Chapter 2 · Lesson 2.6 "JVM memory and garbage collection" (slide EN).
 * Nguồn: ngu-canh/bai-web.html (Temurin 21.0.12.1 / 21.0.13, real outputs).
 */
import { lamDeck, java, term, runJava, bang, two, cot, box, steps, icards, iconSvg, vsd, c } from './_sb-chung.mjs';

export const deck = {
  key: 'sb-02-6',
  code: 'SB 2.6',
  title: 'JVM memory and garbage collection',
  sub: 'Heap · stack · metaspace · GC · containers · JFR',
};

/* SVG #1 — Slide 3: Shared office & cleaner analogy. */
const officeSvg = () => `<svg viewBox="0 0 1110 296" width="1110" height="296" font-family="Arial">
  <defs><marker id="sbArr1" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#b85a2b"/></marker></defs>
  <rect x="6" y="4" width="1098" height="288" rx="14" fill="#fafcff" stroke="#336791" stroke-width="2.5" stroke-dasharray="8 6"/>
  <text x="555" y="30" text-anchor="middle" font-size="20" font-weight="800" fill="#336791">Shared Office = JVM Heap</text>

  <rect x="22" y="44" width="305" height="186" rx="12" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="174" y="72" text-anchor="middle" font-size="19" font-weight="800" fill="#1f6b40">Near door (Young Gen)</text>
  <rect x="44" y="92" width="74" height="54" rx="7" fill="#fff" stroke="#2f7d4f" stroke-width="2"/>
  <text x="81" y="125" text-anchor="middle" font-size="16" fill="#2f7d4f" font-weight="700">desk</text>
  <rect x="136" y="92" width="74" height="54" rx="7" fill="#fff" stroke="#9ab8a6" stroke-width="2" stroke-dasharray="4 3"/>
  <text x="173" y="125" text-anchor="middle" font-size="16" fill="#888">empty</text>
  <rect x="228" y="92" width="74" height="54" rx="7" fill="#fff" stroke="#9ab8a6" stroke-width="2" stroke-dasharray="4 3"/>
  <text x="265" y="125" text-anchor="middle" font-size="16" fill="#888">empty</text>
  <text x="174" y="178" text-anchor="middle" font-size="16" fill="#404040">Cleared every evening</text>
  <text x="174" y="204" text-anchor="middle" font-size="16" font-weight="700" fill="#1f6b40">most visitors leave same day</text>

  <line x1="330" y1="136" x2="398" y2="136" stroke="#b85a2b" stroke-width="3.5" marker-end="url(#sbArr1)"/>
  <text x="364" y="122" text-anchor="middle" font-size="16" font-weight="700" fill="#b85a2b">survive</text>

  <rect x="405" y="44" width="305" height="186" rx="12" fill="#fff7ef" stroke="#e08a1e" stroke-width="2.5"/>
  <text x="557" y="72" text-anchor="middle" font-size="19" font-weight="800" fill="#b85a2b">Archive room (Old Gen)</text>
  <rect x="434" y="92" width="110" height="54" rx="7" fill="#fff" stroke="#e08a1e" stroke-width="2"/>
  <text x="489" y="125" text-anchor="middle" font-size="16" fill="#b85a2b" font-weight="700">beans</text>
  <rect x="570" y="92" width="110" height="54" rx="7" fill="#fff" stroke="#e08a1e" stroke-width="2"/>
  <text x="625" y="125" text-anchor="middle" font-size="16" fill="#b85a2b" font-weight="700">caches</text>
  <text x="557" y="178" text-anchor="middle" font-size="16" fill="#404040">Cleaned once a month</text>
  <text x="557" y="204" text-anchor="middle" font-size="16" font-weight="700" fill="#b85a2b">files kept for a long time</text>

  <rect x="782" y="44" width="306" height="186" rx="12" fill="#fdf0ee" stroke="#c0392b" stroke-width="2.5"/>
  <text x="935" y="72" text-anchor="middle" font-size="19" font-weight="800" fill="#a52a1d">Stamped desk (Leak)</text>
  <rect x="822" y="92" width="226" height="54" rx="7" fill="#fff" stroke="#c0392b" stroke-width="2.5"/>
  <rect x="836" y="102" width="198" height="34" rx="5" fill="#c0392b"/>
  <text x="935" y="125" text-anchor="middle" font-size="16" font-weight="800" fill="#fff">NAME STAMPED ON IT</text>
  <text x="935" y="178" text-anchor="middle" font-size="16" fill="#404040">Cleaner may not touch it</text>
  <text x="935" y="204" text-anchor="middle" font-size="16" font-weight="700" fill="#a52a1d">soon no free desk remains</text>

  <rect x="22" y="244" width="516" height="36" rx="8" fill="#fdf0ee" stroke="#e3a59c" stroke-width="1.5"/>
  <text x="280" y="268" text-anchor="middle" font-size="16" font-weight="700" fill="#a52a1d">Stop-the-world: everyone stands up while cleaner mops</text>
  <rect x="556" y="244" width="532" height="36" rx="8" fill="#eef4fa" stroke="#b9d0e5" stroke-width="1.5"/>
  <text x="822" y="268" text-anchor="middle" font-size="16" font-weight="700" fill="#245077">ZGC: cleaner mops around people while they keep working</text>
</svg>`;

/* SVG #2 — Slide 4: Memory areas of one JVM. */
const memAreasSvg = () => `<svg viewBox="0 0 1110 342" width="1110" height="342" font-family="Arial">
  <rect x="6" y="6" width="1098" height="330" rx="14" fill="#fafafa" stroke="#404040" stroke-width="2.5" stroke-dasharray="9 6"/>
  <text x="555" y="34" text-anchor="middle" font-size="19" font-weight="800" fill="#262626">One JVM OS Process — total memory is ALWAYS larger than -Xmx</text>

  <rect x="24" y="48" width="460" height="272" rx="12" fill="#eef4fa" stroke="#336791" stroke-width="3"/>
  <text x="254" y="80" text-anchor="middle" font-size="23" font-weight="800" fill="#245077">HEAP (-Xmx)</text>
  <text x="254" y="106" text-anchor="middle" font-size="16" fill="#404040">Shared by all threads · managed by GC</text>
  <rect x="44" y="124" width="200" height="122" rx="10" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="144" y="156" text-anchor="middle" font-size="18" font-weight="800" fill="#1f6b40">Young Gen</text>
  <text x="144" y="186" text-anchor="middle" font-size="16" fill="#404040">new objects, DTOs</text>
  <text x="144" y="212" text-anchor="middle" font-size="16" fill="#555">collected often</text>
  <rect x="264" y="124" width="200" height="122" rx="10" fill="#fff7ef" stroke="#e08a1e" stroke-width="2.5"/>
  <text x="364" y="156" text-anchor="middle" font-size="18" font-weight="800" fill="#b85a2b">Old Gen</text>
  <text x="364" y="186" text-anchor="middle" font-size="16" fill="#404040">caches, Spring beans</text>
  <text x="364" y="212" text-anchor="middle" font-size="16" fill="#555">collected rarely</text>
  <text x="254" y="276" text-anchor="middle" font-size="16" font-weight="700" fill="#245077">Every new object, array, record, Spring bean</text>
  <text x="254" y="302" text-anchor="middle" font-size="16" fill="#555">Also stores virtual-thread stacks (lesson 2.5)</text>

  <rect x="506" y="48" width="580" height="84" rx="10" fill="#fff7ef" stroke="#e08a1e" stroke-width="2.5"/>
  <text x="524" y="75" font-size="19" font-weight="800" fill="#b85a2b">Thread Stacks (-Xss)</text>
  <text x="524" y="100" font-size="16" fill="#404040">One per platform thread: frames, local primitives &amp; object refs</text>
  <text x="524" y="122" font-size="16" fill="#666">Default ≈ 1 MB/thread (objects themselves live on the heap)</text>

  <rect x="506" y="142" width="580" height="84" rx="10" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="524" y="169" font-size="19" font-weight="800" fill="#1f6b40">Metaspace (-XX:MaxMetaspaceSize)</text>
  <text x="524" y="194" font-size="16" fill="#404040">Class metadata: Spring, Hibernate, your code + runtime proxies</text>
  <text x="524" y="216" font-size="16" fill="#666">Native memory outside heap; grows on demand</text>

  <rect x="506" y="236" width="580" height="84" rx="10" fill="#fdf0ee" stroke="#c0392b" stroke-width="2.5"/>
  <text x="524" y="263" font-size="19" font-weight="800" fill="#a52a1d">Code Cache · GC Structures · Direct Buffers</text>
  <text x="524" y="288" font-size="16" fill="#404040">JIT-compiled machine code &amp; collector bookkeeping</text>
  <text x="524" y="310" font-size="16" fill="#666">Off-heap NIO direct buffers used by Tomcat / Netty</text>
</svg>`;

/* SVG #3 — Slide 6: GC roots, reachability & generational promotion. */
const gcRootsSvg = () => `<svg viewBox="0 0 1110 325" width="1110" height="325" font-family="Arial">
  <defs>
    <marker id="sbArrG" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#2f7d4f"/></marker>
    <marker id="sbArrO" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#b85a2b"/></marker>
  </defs>

  <rect x="10" y="12" width="236" height="300" rx="12" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <text x="128" y="44" text-anchor="middle" font-size="20" font-weight="800" fill="#245077">GC ROOTS</text>
  <rect x="28" y="64" width="200" height="54" rx="9" fill="#fff" stroke="#336791" stroke-width="2"/>
  <text x="128" y="97" text-anchor="middle" font-size="17" font-weight="700" fill="#245077">Thread stacks</text>
  <rect x="28" y="134" width="200" height="54" rx="9" fill="#fff" stroke="#336791" stroke-width="2"/>
  <text x="128" y="167" text-anchor="middle" font-size="17" font-weight="700" fill="#245077">Static fields</text>
  <rect x="28" y="204" width="200" height="54" rx="9" fill="#fff" stroke="#336791" stroke-width="2"/>
  <text x="128" y="237" text-anchor="middle" font-size="17" font-weight="700" fill="#245077">JNI handles</text>
  <text x="128" y="290" text-anchor="middle" font-size="16" fill="#555">start of reachability</text>

  <rect x="294" y="12" width="416" height="300" rx="12" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="502" y="44" text-anchor="middle" font-size="20" font-weight="800" fill="#1f6b40">Young Gen (collected often)</text>

  <line x1="248" y1="108" x2="342" y2="108" stroke="#2f7d4f" stroke-width="3.5" marker-end="url(#sbArrG)"/>
  <circle cx="386" cy="108" r="36" fill="#fff" stroke="#2f7d4f" stroke-width="3"/>
  <text x="386" y="114" text-anchor="middle" font-size="17" font-weight="800" fill="#1f6b40">DTO</text>
  <line x1="424" y1="108" x2="484" y2="108" stroke="#2f7d4f" stroke-width="3" marker-end="url(#sbArrG)"/>
  <circle cx="528" cy="108" r="36" fill="#fff" stroke="#2f7d4f" stroke-width="3"/>
  <text x="528" y="114" text-anchor="middle" font-size="17" font-weight="800" fill="#1f6b40">List</text>
  <text x="634" y="102" text-anchor="middle" font-size="16" font-weight="700" fill="#1f6b40">reachable</text>
  <text x="634" y="124" text-anchor="middle" font-size="16" fill="#1f6b40">= ALIVE</text>

  <line x1="318" y1="168" x2="686" y2="168" stroke="#b5d6c2" stroke-width="2" stroke-dasharray="6 4"/>

  <circle cx="386" cy="222" r="32" fill="#f5f5f5" stroke="#c0392b" stroke-width="2.5" stroke-dasharray="5 4"/>
  <text x="386" y="228" text-anchor="middle" font-size="16" fill="#a52a1d" font-weight="700">tmp1</text>
  <circle cx="502" cy="222" r="32" fill="#f5f5f5" stroke="#c0392b" stroke-width="2.5" stroke-dasharray="5 4"/>
  <text x="502" y="228" text-anchor="middle" font-size="16" fill="#a52a1d" font-weight="700">tmp2</text>
  <circle cx="618" cy="222" r="32" fill="#f5f5f5" stroke="#c0392b" stroke-width="2.5" stroke-dasharray="5 4"/>
  <text x="618" y="228" text-anchor="middle" font-size="16" fill="#a52a1d" font-weight="700">oldBuf</text>
  <text x="502" y="288" text-anchor="middle" font-size="17" font-weight="800" fill="#a52a1d">unreachable = GARBAGE → memory reused</text>

  <line x1="712" y1="108" x2="778" y2="108" stroke="#b85a2b" stroke-width="3.5" marker-end="url(#sbArrO)"/>
  <text x="745" y="92" text-anchor="middle" font-size="16" font-weight="700" fill="#b85a2b">promote</text>

  <rect x="786" y="12" width="314" height="300" rx="12" fill="#fff7ef" stroke="#e08a1e" stroke-width="2.5"/>
  <text x="943" y="44" text-anchor="middle" font-size="20" font-weight="800" fill="#b85a2b">Old Gen (collected rarely)</text>
  <rect x="816" y="76" width="254" height="64" rx="10" fill="#fff" stroke="#e08a1e" stroke-width="2.5"/>
  <text x="943" y="114" text-anchor="middle" font-size="18" font-weight="700" fill="#b85a2b">Spring Singleton Beans</text>
  <rect x="816" y="164" width="254" height="64" rx="10" fill="#fff" stroke="#e08a1e" stroke-width="2.5"/>
  <text x="943" y="202" text-anchor="middle" font-size="18" font-weight="700" fill="#b85a2b">Long-lived Caches</text>
  <text x="943" y="288" text-anchor="middle" font-size="16" fill="#555">survivors stay here for hours</text>
</svg>`;

/* SVG #4 — Slide 10: Stop-the-World vs Concurrent ZGC timeline. */
const stwVsZgcSvg = () => `<svg viewBox="0 0 1110 184" width="1110" height="184" font-family="Arial">
  <text x="8" y="42" font-size="18" font-weight="800" fill="#a52a1d">STW GC</text>
  <text x="8" y="64" font-size="16" fill="#666">Serial/Parallel</text>
  <rect x="135" y="16" width="225" height="60" rx="8" fill="#eef4fa" stroke="#336791" stroke-width="2"/>
  <text x="247" y="52" text-anchor="middle" font-size="17" font-weight="700" fill="#245077">App threads run</text>
  <rect x="364" y="16" width="276" height="60" rx="8" fill="#c0392b"/>
  <text x="502" y="43" text-anchor="middle" font-size="17" font-weight="800" fill="#fff">STOP-THE-WORLD</text>
  <text x="502" y="65" text-anchor="middle" font-size="16" fill="#fde2e0">all requests freeze (44–104 ms)</text>
  <rect x="644" y="16" width="220" height="60" rx="8" fill="#eef4fa" stroke="#336791" stroke-width="2"/>
  <text x="754" y="52" text-anchor="middle" font-size="17" font-weight="700" fill="#245077">App threads run</text>
  <rect x="868" y="16" width="120" height="60" rx="8" fill="#c0392b"/>
  <text x="928" y="52" text-anchor="middle" font-size="17" font-weight="800" fill="#fff">PAUSE</text>
  <rect x="992" y="16" width="110" height="60" rx="8" fill="#eef4fa" stroke="#336791" stroke-width="2"/>
  <text x="1047" y="52" text-anchor="middle" font-size="17" font-weight="700" fill="#245077">Run</text>

  <text x="8" y="128" font-size="18" font-weight="800" fill="#1f6b40">Concurrent</text>
  <text x="8" y="150" font-size="16" fill="#666">ZGC (Gen)</text>
  <rect x="135" y="100" width="967" height="36" rx="8" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <rect x="364" y="100" width="6" height="36" fill="#c0392b"/>
  <rect x="640" y="100" width="6" height="36" fill="#c0392b"/>
  <rect x="870" y="100" width="6" height="36" fill="#c0392b"/>
  <text x="249" y="124" text-anchor="middle" font-size="16" font-weight="700" fill="#1f6b40">App threads run</text>
  <text x="505" y="124" text-anchor="middle" font-size="16" font-weight="700" fill="#1f6b40">keep serving requests</text>
  <text x="758" y="124" text-anchor="middle" font-size="16" font-weight="700" fill="#1f6b40">sub-ms pauses</text>
  <text x="989" y="124" text-anchor="middle" font-size="16" font-weight="700" fill="#1f6b40">keep running</text>
  <rect x="135" y="144" width="668" height="32" rx="7" fill="#fff7ef" stroke="#e08a1e" stroke-width="2"/>
  <text x="469" y="166" text-anchor="middle" font-size="16" font-weight="700" fill="#b85a2b">GC threads mark &amp; relocate objects concurrently in parallel</text>
  <rect x="815" y="144" width="287" height="32" rx="7" fill="#fdf0ee" stroke="#c0392b" stroke-width="1.8"/>
  <text x="958" y="166" text-anchor="middle" font-size="16" font-weight="700" fill="#a52a1d">Red slits = sub-ms pauses</text>
</svg>`;

/* SVG #5 — Slide 11: Real benchmark chart (worst extra delay vs throughput). */
const benchSvg = () => `<svg viewBox="0 0 1110 272" width="1110" height="272" font-family="Arial">
  <text x="270" y="24" text-anchor="middle" font-size="19" font-weight="800" fill="#262626">Worst extra delay (1 ms probe) — lower is better</text>
  <text x="838" y="24" text-anchor="middle" font-size="19" font-weight="800" fill="#262626">Allocated in 10 s (throughput) — higher is better</text>
  <line x1="555" y1="10" x2="555" y2="236" stroke="#d9d9d9" stroke-width="2"/>

  <g font-size="17" font-weight="700">
    <text x="112" y="72" text-anchor="end" fill="#a52a1d">Serial</text>
    <rect x="122" y="50" width="240" height="32" rx="6" fill="#c0392b"/>
    <text x="372" y="72" fill="#a52a1d">92.5–104.4 ms</text>

    <text x="112" y="120" text-anchor="end" fill="#b85a2b">Parallel</text>
    <rect x="122" y="98" width="132" height="32" rx="6" fill="#e08a1e"/>
    <text x="264" y="120" fill="#b85a2b">43.8–57.3 ms</text>

    <text x="112" y="168" text-anchor="end" fill="#1f6b40">G1 (default)</text>
    <rect x="122" y="146" width="22" height="32" rx="6" fill="#2f7d4f"/>
    <text x="154" y="168" fill="#1f6b40">6.8–8.9 ms</text>

    <text x="112" y="216" text-anchor="end" fill="#245077">ZGC (Gen)</text>
    <rect x="122" y="194" width="19" height="32" rx="6" fill="#336791"/>
    <text x="151" y="216" fill="#245077">6.9–7.7 ms</text>

    <text x="678" y="72" text-anchor="end" fill="#a52a1d">Serial</text>
    <rect x="688" y="50" width="108" height="32" rx="6" fill="#c0392b"/>
    <text x="806" y="72" fill="#a52a1d">96–107 GB</text>

    <text x="678" y="120" text-anchor="end" fill="#b85a2b">Parallel</text>
    <rect x="688" y="98" width="202" height="32" rx="6" fill="#e08a1e"/>
    <text x="900" y="120" fill="#b85a2b">197–199 GB</text>

    <text x="678" y="168" text-anchor="end" fill="#1f6b40">G1 (default)</text>
    <rect x="688" y="146" width="260" height="32" rx="6" fill="#2f7d4f"/>
    <text x="958" y="168" fill="#1f6b40">215–255 GB</text>

    <text x="678" y="216" text-anchor="end" fill="#245077">ZGC (Gen)</text>
    <rect x="688" y="194" width="186" height="32" rx="6" fill="#336791"/>
    <text x="884" y="216" fill="#245077">182 GB</text>
  </g>
  <text x="555" y="262" text-anchor="middle" font-size="16" fill="#666">Real runs: Temurin 21.0.12.1 · -Xmx1g · 4 CPUs / 2 GB container · 2 runs per collector</text>
</svg>`;

/* SVG #6 — Slide 13: 512 MB container memory split (default 25% vs MaxRAMPercentage=75). */
const containerSvg = () => `<svg viewBox="0 0 1110 194" width="1110" height="194" font-family="Arial">
  <text x="640" y="22" text-anchor="middle" font-size="18" font-weight="800" fill="#404040">Inside a 512 MB Docker container (--memory 512m)</text>

  <text x="176" y="64" text-anchor="end" font-size="18" font-weight="800" fill="#336791">Default (1/4)</text>
  <rect x="190" y="34" width="225" height="48" rx="8" fill="#336791"/>
  <text x="302" y="64" text-anchor="middle" font-size="18" font-weight="800" fill="#fff">128 MB Heap</text>
  <rect x="419" y="34" width="675" height="48" rx="8" fill="#f3f3f3" stroke="#b5b5b5" stroke-width="2" stroke-dasharray="6 4"/>
  <text x="756" y="64" text-anchor="middle" font-size="17" fill="#555">384 MB outside heap — wastes RAM when container runs 1 JVM</text>

  <text x="176" y="140" text-anchor="end" font-size="18" font-weight="800" fill="#1f6b40">MaxRAM 75%</text>
  <rect x="190" y="110" width="675" height="48" rx="8" fill="#2f7d4f"/>
  <text x="527" y="140" text-anchor="middle" font-size="19" font-weight="800" fill="#fff">384 MB Heap (-XX:MaxRAMPercentage=75)</text>
  <rect x="869" y="110" width="225" height="48" rx="8" fill="#e08a1e"/>
  <text x="981" y="140" text-anchor="middle" font-size="17" font-weight="800" fill="#fff">128 MB Non-heap</text>
  <text x="1094" y="182" text-anchor="end" font-size="16" font-weight="700" fill="#b85a2b">25% headroom: metaspace · stacks · code cache · buffers</text>
</svg>`;

/* SVG #7 — Slide 16: Discord Read States 2-minute GC spike waveform. */
const discordSvg = () => `<svg viewBox="0 0 1110 214" width="1110" height="214" font-family="Arial">
  <text x="390" y="22" text-anchor="middle" font-size="18" font-weight="800" fill="#a52a1d">Latency &amp; CPU spiked every 2 minutes (GC scanning huge LRU cache)</text>
  <line x1="70" y1="172" x2="730" y2="172" stroke="#404040" stroke-width="2.5"/>
  <line x1="70" y1="172" x2="70" y2="34" stroke="#404040" stroke-width="2.5"/>
  <text x="24" y="106" text-anchor="middle" font-size="16" fill="#555" transform="rotate(-90 24 106)">Latency / CPU</text>
  <path d="M74,154 L208,154 L224,42 L240,154 L416,154 L432,42 L448,154 L624,154 L640,42 L656,154 L724,154" fill="none" stroke="#c0392b" stroke-width="4" stroke-linejoin="round"/>
  <g font-size="16" fill="#555" text-anchor="middle">
    <text x="74" y="198">0 min</text>
    <text x="224" y="198" fill="#a52a1d" font-weight="700">2 min</text>
    <text x="432" y="198" fill="#a52a1d" font-weight="700">4 min</text>
    <text x="640" y="198" fill="#a52a1d" font-weight="700">6 min</text>
  </g>
  <text x="224" y="68" text-anchor="middle" font-size="16" font-weight="700" fill="#a52a1d" dx="48">GC scan</text>
  <text x="432" y="68" text-anchor="middle" font-size="16" font-weight="700" fill="#a52a1d" dx="48">GC scan</text>
  <text x="640" y="68" text-anchor="middle" font-size="16" font-weight="700" fill="#a52a1d" dx="48">GC scan</text>

  <rect x="762" y="14" width="340" height="186" rx="12" fill="#fdf0ee" stroke="#c0392b" stroke-width="2.5"/>
  <text x="932" y="46" text-anchor="middle" font-size="20" font-weight="800" fill="#a52a1d">Discord “Read States”</text>
  <text x="932" y="72" text-anchor="middle" font-size="16" font-weight="700" fill="#b85a2b">Engineering blog · Feb 2020</text>
  <text x="782" y="108" font-size="16" fill="#333">• Go forced GC at least every 2 min</text>
  <text x="782" y="136" font-size="16" fill="#333">• Scanned huge live LRU cache</text>
  <text x="782" y="164" font-size="16" fill="#333">• Almost nothing inside was garbage</text>
  <text x="782" y="190" font-size="16" font-weight="700" fill="#a52a1d">→ Rewrote service in Rust (no GC)</text>
</svg>`;

/* SVG #8 — Slide 18: G1 Humongous Allocation (1 MB array + 16 B header = 2 regions). */
const humongousSvg = () => `<svg viewBox="0 0 1110 192" width="1110" height="192" font-family="Arial">
  <text x="555" y="24" text-anchor="middle" font-size="19" font-weight="800" fill="#245077">Exercise 2 — G1 Humongous Allocation (1 MB regions)</text>

  <rect x="16" y="42" width="224" height="62" rx="8" fill="#336791"/>
  <text x="128" y="70" text-anchor="middle" font-size="17" font-weight="800" fill="#fff">Region 1 (1 MB)</text>
  <text x="128" y="92" text-anchor="middle" font-size="16" fill="#dbe7f3">byte[1024 * 1024]</text>

  <rect x="250" y="42" width="230" height="62" rx="8" fill="#fdf0ee" stroke="#c0392b" stroke-width="2" stroke-dasharray="6 4"/>
  <rect x="250" y="42" width="14" height="62" rx="3" fill="#c0392b"/>
  <text x="372" y="70" text-anchor="middle" font-size="17" font-weight="800" fill="#a52a1d">Region 2 (+16 B hdr)</text>
  <text x="372" y="92" text-anchor="middle" font-size="16" fill="#a52a1d">~1 MB unused</text>

  <rect x="500" y="42" width="224" height="62" rx="8" fill="#336791"/>
  <text x="612" y="70" text-anchor="middle" font-size="17" font-weight="800" fill="#fff">Region 3 (1 MB)</text>
  <text x="612" y="92" text-anchor="middle" font-size="16" fill="#dbe7f3">next byte[1 MB]</text>

  <rect x="734" y="42" width="230" height="62" rx="8" fill="#fdf0ee" stroke="#c0392b" stroke-width="2" stroke-dasharray="6 4"/>
  <rect x="734" y="42" width="14" height="62" rx="3" fill="#c0392b"/>
  <text x="856" y="70" text-anchor="middle" font-size="17" font-weight="800" fill="#a52a1d">Region 4 (+16 B hdr)</text>
  <text x="856" y="92" text-anchor="middle" font-size="16" fill="#a52a1d">~1 MB unused</text>

  <text x="1034" y="82" text-anchor="middle" font-size="24" font-weight="800" fill="#b85a2b">× 300</text>

  <rect x="16" y="126" width="1078" height="54" rx="10" fill="#fff7ef" stroke="#e08a1e" stroke-width="2"/>
  <text x="555" y="150" text-anchor="middle" font-size="17" font-weight="800" fill="#b85a2b">Each 1 MB array + 16 B object header takes 2 regions → 300 × 2 ≈ 600 MB (+ headroom)</text>
  <text x="555" y="172" text-anchor="middle" font-size="16" fill="#404040">-Xmx350m &amp; -Xmx600m die with OOM · -Xmx700m runs (6.8 ms max delay) · log tag: gc+humongous</text>
</svg>`;

/* Crisp single-accent thin SVG icons for icards. */
const icoLayers = iconSvg('<polygon points="12 2 2 7 12 12 22 7 12 2"/><polyline points="2 17 12 22 22 17"/><polyline points="2 12 12 17 22 12"/>', '#336791');
const icoRecycle = iconSvg('<path d="M7 19H4.815a1.83 1.83 0 0 1-1.57-.881 1.785 1.785 0 0 1-.004-1.784L7.196 9.5"/><path d="M11 19h8.2a1.8 1.8 0 0 0 1.55-.89 1.78 1.78 0 0 0 0-1.78l-1.22-2.11"/><path d="m14 16-3 3 3 3"/><path d="M8.293 13.596 7.196 9.5 3.1 10.598"/><path d="m9.344 5.811 1.093-1.892A1.83 1.83 0 0 1 11.985 3a1.784 1.784 0 0 1 1.546.888l3.943 6.843"/><path d="m13.378 9.633 4.096 1.098 1.097-4.096"/>', '#2f7d4f');
const icoGauge = iconSvg('<path d="M12 14l4-4"/><path d="M3.34 19a10 10 0 1 1 17.32 0"/>', '#e08a1e');
const icoBox = iconSvg('<path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z"/><polyline points="3.27 6.96 12 12.01 20.73 6.96"/><line x1="12" y1="22.08" x2="12" y2="12"/>', '#c0392b');
const icoTerm = iconSvg('<polyline points="4 17 10 11 4 5"/><line x1="12" y1="19" x2="20" y2="19"/>', '#336791');
const icoPulse = iconSvg('<polyline points="22 12 18 12 15 21 9 3 6 12 2 12"/>', '#2f7d4f');

export const slides = lamDeck({ chuong: 'Chapter 2 — Modern Java (2)', bai: '2.6' }, [
  {
    cover: true,
    t: 'JVM memory and<br>garbage collection',
    sub: 'Where objects live, how GC frees them,<br>why containers exit 137, and how to measure it.',
  },

  {
    t: 'What you will get from this lesson',
    giua: true,
    body: `${icards([
      [icoLayers, 'JVM memory map', 'Heap, thread stacks, metaspace, code cache &amp; NIO buffers — why total RAM always exceeds ' + c('-Xmx') + '.'],
      [icoRecycle, 'GC &amp; memory leaks', 'GC roots, generational collection, and why a garbage-collected language still leaks memory.'],
      [icoGauge, 'Collectors measured', 'Serial, Parallel, G1 (default) and Generational ZGC benchmarked on a real Java 21 workload.'],
      [icoBox, 'Containers &amp; tools', 'Cgroup sizing with ' + c('MaxRAMPercentage') + ', exit code 137, ' + c('jcmd') + ', and JDK Flight Recorder (JFR).'],
    ], 2, { fs: 20 })}
    ${box('Why this matters (interviews &amp; 2 a.m. incidents)', '“Explain heap vs stack”, “how can Java leak memory?”, “why did our pod restart with exit code 137?” — you do not need to tune GC flags for a living, but you need the <b>right mental model</b>. Every number in this deck is from a real run.', 'lam')}`,
  },

  {
    t: 'Everyday picture first: a shared office &amp; the cleaner',
    body: `${officeSvg()}
    ${two(
      box('GC = the office cleaner', 'A desk (<b>object</b>) is cleared only when <b>nobody’s name</b> is on it (unreachable). Young desks near the door are cleared daily; the archive room rarely.', 'xanh'),
      box('Memory leak = name on every desk', 'Someone stamps their name on every desk “just in case”: the cleaner cannot touch them, and one day <b>no free desk remains</b>.', 'do2'),
    )}`,
  },

  {
    t: 'The memory areas of one JVM',
    body: `${memAreasSvg()}
    ${box('Rule #1 for production sizing', 'A JVM process always uses <b>more memory than ' + c('-Xmx') + '</b>. Leave headroom outside the heap for thread stacks, metaspace, JIT code cache, GC structures, and Tomcat/Netty direct buffers.', 'do2')}`,
  },

  {
    t: 'Stack: deep recursion overflows it',
    body: `${runJava(
      `public class Deep {
  static int depth = 0;
  static void down() { depth++; down(); } // unbounded recursion
  public static void main(String[] args) {
    try { down(); }
    catch (StackOverflowError e) { System.out.println("StackOverflowError at depth " + depth); }
  }
}`,
      `$ java Deep.java
StackOverflowError at depth 21988
$ java -Xss256k Deep.java
StackOverflowError at depth 2242
$ java -Xss4m Deep.java
StackOverflowError at depth 100873`,
      { sm: true, hl: [3], hlOut: [2, 4, 6] },
    )}
    ${two(
      box('3 stack sizes, 3 depths', '256 KB → ≈ 2,000 frames · default 1 MB → ≈ 22,000 · 4 MB → ≈ 100,000 frames.', 'lam'),
      box('In a Spring Boot app', 'Almost never “stack too small” — it is accidental infinite recursion, e.g. JPA entities calling each other in ' + c('toString') + '/JSON (' + c('Lab → bookings → lab') + ', Ch. 6).', 'do2'),
    )}`,
  },

  {
    t: 'Heap: GC roots &amp; generational collection',
    body: `${gcRootsSvg()}
    ${two(
      box('Reachability rule', 'An object is <b>alive</b> if reachable from a <b>GC root</b> (thread stacks, static fields, JNI). Everything else is garbage and reused.', 'lam'),
      box('Weak generational hypothesis', 'Most objects <b>die young</b> (a DTO lasts one request), collected cheaply in Young Gen; survivors get promoted to Old Gen.', 'xanh'),
    )}`,
  },

  {
    t: 'Memory leak in Java: still reachable, never used',
    body: `${runJava(
      `public class Leak {
  static final Map<Long, byte[]> REPORT_CACHE = new HashMap<>(); // unbounded "cache"
  public static void main(String[] args) {
    for (long req = 1; ; req++) {
      REPORT_CACHE.put(req, new byte[100 * 1024]); // +100 KB per request
      if (req % 100 == 0) System.out.println("requests served: " + req);
    }
  }
}`,
      `$ java -Xmx64m -XX:+HeapDumpOnOutOfMemoryError -XX:HeapDumpPath=dumps/ Leak 10
max heap = 64 MB
...
requests served: 600
java.lang.OutOfMemoryError: Java heap space
Heap dump file created [67551300 bytes in 0.022 secs]`,
      { sm: true, hl: [2, 5], hlOut: [5, 6] },
    )}
    ${box('After OOM, the JVM is in an unknown state', 'In production, add <span style="white-space:nowrap">' + c('-XX:+ExitOnOutOfMemoryError') + '</span> so Kubernetes/Docker restarts cleanly. <span style="white-space:nowrap">' + c('-XX:+HeapDumpOnOutOfMemoryError') + '</span> saved a 65 MB ' + c('.hprof') + ' snapshot.', 'do2')}`,
  },

  {
    t: 'Catching a leak live with jcmd',
    body: `${term(
      `$ jcmd <pid> GC.heap_info | head -3
 garbage-first heap   total 51200K, used 34324K [0x00000000fc000000, 0x0000000100000000)
  region size 1024K, 3 young (3072K), 1 survivors (1024K)
$ jcmd <pid> GC.class_histogram | head -6
 num     #instances         #bytes  class name (module)
-------------------------------------------------------
   1:          8409       34355088  [B (java.base@21.0.12.1)
   2:           560         686992  [Ljdk.internal.vm.FillerElement; (java.base@21.0.12.1)
   3:          7996         191904  java.lang.String (java.base@21.0.12.1)`,
      { sm: true, hl: [2, 7] },
    )}
    ${steps([
      '<b>Check live heap (' + c('GC.heap_info') + '):</b> G1 heap is at 34 MB of 64 MB max and climbing — no debugger needed.',
      '<b>Rank classes by bytes (' + c('GC.class_histogram') + '):</b> ' + c('[B') + ' (byte arrays) = 8,409 instances, <b>34 MB</b> at #1.',
      '<b>Find the owner (heap dump):</b> Open ' + c('java_pid32.hprof') + ' in <b>Eclipse MAT</b> or <b>IntelliJ Profiler</b> — the <i>dominator tree</i> points straight to ' + c('REPORT_CACHE') + '.',
    ])}`,
  },

  {
    t: 'Fixing the leak &amp; the heap-dump security trap',
    body: `${vsd(
      `${java(`// Unbounded map in static field / singleton bean
static final Map<Long, byte[]> REPORT_CACHE
    = new HashMap<>(); // grows forever -> OOM`, { sm: true, hl: [3] })}
      <p style="font-size:18px;margin:8px 0 0">Other common leaks: static collections, listeners never removed, ${c('ThreadLocal')} left in pooled threads.</p>`,
      `${java(`new LinkedHashMap<>(16, 0.75f, true) { // LRU
  @Override protected boolean removeEldestEntry(
      Map.Entry<Long, byte[]> eldest) {
    return size() > 100; // cap at 10 MB
  }
};`, { sm: true, hl: [4] })}
      <p style="font-size:18px;margin:6px 0 0">Or use <b>Caffeine</b> (in-JVM) or <b>Redis</b> outside the JVM (Ch. 13).</p>`,
      '✗ Unbounded cache → OOM',
      '✓ Bounded cache with eviction',
    )}
    ${box('🔒 Security trap — heap dumps contain secrets', 'A ' + c('.hprof') + ' snapshot holds <b>every String in memory</b>: database passwords, JWT signing keys, user tokens, and personal data. Lesson 0.9 downloaded one via an exposed ' + c('/actuator/heapdump') + ' endpoint and read the DB password straight out of it. <b>Treat dumps like credentials — never store in a public bucket and never expose that endpoint.</b>', 'do2')}`,
  },

  {
    t: 'Stop-the-world pauses &amp; benchmarking GC',
    body: `${stwVsZgcSvg()}
    ${two(
      java(`// Hiccup.java — 1 ms probe measures wakeup delay
long t = System.nanoTime();
Thread.sleep(1);
long late = (System.nanoTime() - t) / 1000 - 1000;
if (late > maxHiccupUs) maxHiccupUs = late;
// Main thread: 300 MB live cache + 16 KB garbage
List<byte[]> live = new ArrayList<>(); // 300 x 1 MB
while (System.currentTimeMillis() < end) {
  byte[] tmp = new byte[16 * 1024]; // short-lived
  if (r.nextInt(200) == 0)
    live.set(r.nextInt(live.size()), new byte[1024*1024]);
}`, { sm: true, hl: [4, 7, 9] }),
      cot(
        box('What Hiccup measures', '<ul style="margin:4px 0 0;font-size:19px"><li><b>300 MB</b> long-lived cache (slowly churned)</li><li>Heavy <b>16 KB</b> temporary garbage for <b>10 s</b></li><li>A <b>1 ms probe thread</b> catches every STW latency spike</li></ul>', 'lam'),
        box('Why it hurts APIs', 'A 100 ms STW pause adds <b>+100 ms latency</b> to every HTTP request currently in flight.', 'do2'),
      ),
      'r64',
    )}`,
  },

  {
    t: 'Collectors measured on a real 1 GB heap',
    body: `${benchSvg()}
    ${term(
      `# one line of -Xlog:gc from each collector:
  Serial  : GC(0) Pause Young (Allocation Failure) 8M->8M(30M) 5.304ms
  Parallel: GC(0) Pause Young (Allocation Failure) 8M->8M(31M) 1.838ms
  G1      : GC(0) Pause Young (Concurrent Start) (G1 Humongous Allocation) 14M->13M(34M) 0.526ms
  ZGC     : GC(3) Minor Collection (Allocation Rate)`,
      { sm: true, hl: [4, 5] },
    )}`,
  },

  {
    t: 'Choosing a collector: Serial · Parallel · G1 · ZGC',
    body: `${bang(
      ['Collector', 'How it works', 'Measured (1 GB)', 'Best for'],
      [
        ['Serial', '1 GC thread, stop-the-world', '92–104 ms · ~100 GB', 'Tiny containers with 1 CPU'],
        ['Parallel', 'Multi-thread, still STW', '44–57 ms · ~198 GB', 'Batch jobs (only total time matters)'],
        ['G1 (default)', 'Regions, concurrent mark, 200 ms goal', '7–9 ms · 215–255 GB', 'Default for Spring Boot services'],
        ['ZGC (Gen)', 'Almost fully concurrent, sub-ms pauses', '7–8 ms · ~182 GB', 'Large heaps (tens of GB), strict latency'],
      ],
      { crit: true, co: 19, hl: [2] },
    )}
    ${two(
      box('Why ZGC tied G1 at 1 GB', 'On a 1 GB heap with 4 busy CPUs, the remaining ≈ 7 ms delay is <b>OS scheduling</b>, not GC. ZGC pays off on multi-GB heaps (Java 21 JEP 439; generational ZGC became default in Java 23 (JEP 474) and the only mode in Java 24 (JEP 490)).', 'lam'),
      box('Measure before switching', 'Keep <b>G1</b> unless latency measurements on <i>your</i> service prove GC pauses are the bottleneck; then test ZGC and measure again. Switching GC without data is cargo cult.', 'xanh'),
    )}`,
  },

  {
    t: 'Inside a container: cgroups &amp; MaxRAMPercentage',
    body: `${containerSvg()}
    ${term(
      `$ docker run --memory 512m --cpus 2 eclipse-temurin:21-jre java -XX:+PrintFlagsFinal ...
  MaxHeapSize = 134217728   |   Effective CPU Count: 2   |   Memory Limit: 512.00M
$ docker run --memory 2g --cpus 2 eclipse-temurin:21-jre java ...
  MaxHeapSize = 536870912   |   Effective CPU Count: 2   |   Memory Limit: 2.00G
$ docker run --memory 512m eclipse-temurin:21-jre java -XX:MaxRAMPercentage=75 ...
  MaxHeapSize = 402653184`,
      { sm: true, hl: [2, 4, 6] },
    )}
    <p style="font-size:20px;margin:0">Since Java 10 the JVM reads container cgroup limits and defaults to <b>¼ RAM</b> (128 MB of 512 MB; 512 MB of 2 GB). Use <b style="white-space:nowrap">${c('-XX:MaxRAMPercentage=75')}</b> (384 MB) so 25% stays free for non-heap memory (Ch. 17).</p>`,
  },

  {
    t: 'Container OOM: Exit 137 vs OutOfMemoryError',
    body: `${java(`public class Fill {
    public static void main(String[] args) {
        List<byte[]> keep = new ArrayList<>();
        for (int mb = 1; mb <= 400; mb++) {
            keep.add(new byte[1024 * 1024]);
            Arrays.fill(keep.get(mb - 1), (byte) 1); // touch real memory pages
            if (mb % 100 == 0) System.out.println("holding " + mb + " MB");
        }
    }
}`, { sm: true, hl: [5, 6] })}
    ${vsd(
      `${term(`holding 100 MB
holding 200 MB
exit=137
OOMKilled=true`, { sm: true, hl: [3, 4], title: 'docker --memory 256m · java -Xmx1g Fill' })}
      <p style="font-size:18px;margin:6px 0 0">Kernel sends <b>SIGKILL</b> (128 + 9). No exception, no stack trace, no heap dump — only Kubernetes <b class="do">OOMKilled</b>.</p>`,
      `${term(`holding 100 MB
Exception in thread "main"
  java.lang.OutOfMemoryError: Java heap space
exit=1`, { sm: true, hl: [3], title: 'docker --memory 256m · MaxRAMPercentage=75' })}
      <p style="font-size:18px;margin:6px 0 0">Heap stays below container limit: JVM throws a clean <b>OutOfMemoryError</b> with stack trace (and can write a dump).</p>`,
      '✗ Hard-coded -Xmx &gt; container',
      '✓ Sized with MaxRAMPercentage=75',
    )}`,
  },

  {
    t: 'Production tools: jcmd &amp; JDK Flight Recorder (JFR)',
    body: `${two(
      term(`$ jfr view gc-pauses rec.jfr
Total Pause Time: 1.32 s
Number of Pauses: 2,977
Minimum Pause Time: 0.0291 ms
Median Pause Time: 0.322 ms
P90 Pause Time: 0.756 ms
P99 Pause Time: 3.55 ms
Maximum Pause Time: 6.80 ms`, { sm: true, hl: [3, 5, 8], title: 'jfr view gc-pauses (JDK 21)' }),
      term(`$ java -XX:StartFlightRecording=filename=rec.jfr, \\
    settings=profile -Xmx1g -cp cls Hiccup
$ jfr view allocation-by-site rec.jfr | head -8
Method                             Alloc. Pressure
---------------------------------- ---------------
Hiccup.main(String[])                       99.97%
Arrays.copyOf(Object[],int,Class)            0.03%
ConcurrentHashMap.initTable()                0.00%`, { sm: true, hl: [6], title: 'jfr view allocation-by-site' }),
    )}
    <p style="font-size:20px;margin:0"><b>2,977 pauses in 10 s</b> (median 0.32 ms, max 6.80 ms — matching the probe’s 9.7 ms) and <b>99.97%</b> of allocation pinpointed to one method.</p>
    ${icards([
      [icoTerm, 'jcmd &lt;pid&gt;', c('GC.heap_info') + ', ' + c('GC.class_histogram') + ', ' + c('Thread.print') + ', ' + c('GC.heap_dump') + ', ' + c('VM.flags') + '.'],
      [icoPulse, 'JFR (~1% overhead)', 'Safe to leave on in production; records GC, allocations, locks, I/O and CPU.'],
      [icoGauge, 'Spring Boot Actuator', 'Exports the same live data as metrics (Ch. 15): ' + c('jvm.gc.pause') + ' and ' + c('jvm.memory.used') + '.'],
    ], 3, { fs: 18 })}`,
  },

  {
    t: 'Real incident: Discord Read States (Feb 2020)',
    body: `${discordSvg()}
    ${steps([
      '<b>Measure GC before blaming the DB:</b> A large long-lived cache inside the heap makes every old-gen scan expensive — check JFR and ' + c('jvm.gc.pause') + ' first.',
      '<b>Bound or move large caches out of the heap:</b> Put strict size limits on in-JVM caches, or store big caches in <b>Redis</b> (Chapter 13).',
      '<b>Change the collector, not the language:</b> On huge heaps, Java’s concurrent <b>ZGC</b> was built for this exact workload.',
    ])}`,
  },

  {
    t: 'Compared with Node.js (V8)',
    body: `${bang(
      ['Aspect', 'JVM (Java 21)', 'Node.js (V8)'],
      [
        ['Generational GC', 'Young &amp; Old (Serial, Parallel, G1, ZGC)', 'Young (Scavenger) &amp; Old (Mark-Compact)'],
        ['Heap limit flag', c('-Xmx') + ' or ' + c('-XX:MaxRAMPercentage=75'), c('--max-old-space-size')],
        ['Heap OOM error', c('OutOfMemoryError: Java heap space'), c('JavaScript heap out of memory')],
        ['Heap dump tools', c('jcmd GC.heap_dump') + ' + Eclipse MAT / IntelliJ', c('--heapsnapshot-signal') + ' + Chrome DevTools'],
        ['Built-in profiler', 'JDK Flight Recorder (JFR, ~1% overhead)', 'External / V8 inspector profiling'],
        ['Execution model', 'Multi-threaded (platform &amp; virtual threads)', 'Single-threaded JS event loop'],
      ],
      { crit: true, co: 20 },
    )}
    ${two(
      box('🎤 Why interviewers contrast them', 'The JVM lets you <b>choose among collectors</b> with different throughput/latency trade-offs and ships with <b>JFR</b> built in.', 'lam'),
      box('Event-loop impact in Node.js', 'Node gives <b>one collector</b> and runs JavaScript on a <b>single thread</b> — so a long stop-the-world GC pause freezes the entire event loop.', 'do2'),
    )}`,
  },

  {
    t: 'Practice &amp; the G1 humongous allocation trap',
    body: `${two(
      cot(
        `<ol style="font-size:20px;gap:8px">
          <li>Fix ${c('Leak.java')} with a 100-entry LRU ${c('LinkedHashMap')} → runs 3,000 reqs on <span style="white-space:nowrap">${c('-Xmx64m')}</span>.</li>
          <li>Run ${c('Hiccup')} (300 MB live) with <span style="white-space:nowrap">${c('-Xmx350m')}</span>, ${c('600m')}, ${c('700m')} — why do the first two OOM?</li>
          <li>In ${c('docker run --memory 1g')}, check ${c('maxMemory()')}: default ≈ <b>256 MB</b> vs ${c('MaxRAMPercentage=75')} ≈ <b>768 MB</b>.</li>
        </ol>`,
      ),
      java(`// Ex 1: bounded LRU cache (<= 100 x 100 KB = 10 MB)
static final Map<Long, byte[]> REPORT_CACHE =
  new LinkedHashMap<>(16, 0.75f, true) {
    @Override protected boolean removeEldestEntry(
        Map.Entry<Long, byte[]> eldest) {
      return size() > 100;
    }
  };`, { sm: true, hl: [3, 6] }),
      'r46',
    )}
    ${humongousSvg()}`,
  },

  {
    t: 'Check yourself',
    to: true,
    giua: true,
    body: `<ol>
      <li><b>Heap vs stack:</b> Where do objects and local variables live, and what error overflows each?</li>
      <li><b>Leaks &amp; spikes:</b> How can Java leak with a GC — and what tool do you check first on latency spikes?</li>
      <li><b>2 a.m. incident:</b> A Spring Boot pod restarts with <b>exit code 137</b>. What killed it, and how do you fix it?</li>
    </ol>
    ${box('Answers', '<b>1)</b> Shared heap holds objects (' + c('OutOfMemoryError') + '); per-thread stacks hold frames/locals/refs (' + c('StackOverflowError') + '). <b>2)</b> Still-reachable unused objects (unbounded caches, static collections, unremoved listeners, ' + c('ThreadLocal') + ') leak; use JFR (' + c('jvm.gc.pause') + ', allocation sites) + thread dumps before tuning GC. <b>3)</b> Kernel OOM killer sent ' + c('SIGKILL') + '; set ' + c('-XX:MaxRAMPercentage=75') + ' to leave 25% for non-heap memory.', 'xanh')}`,
  },

  {
    t: 'Summary',
    to: true,
    giua: true,
    body: `<ul>
      <li>Objects on the <b>heap</b>, frames on <b>stacks</b>, classes in <b>metaspace</b> — a JVM always uses <b>more than ${c('-Xmx')}</b></li>
      <li>GC frees what is <b>unreachable</b>; a leak stays <b>reachable</b> — histogram first, heap dump second (and <b>protect dumps</b>)</li>
      <li><b>G1</b> is the right default; <b>ZGC</b> for huge heaps &amp; strict latency — <b>decide by measuring</b></li>
      <li>In containers use <b>${c('MaxRAMPercentage=75')}</b>; <b>exit 137</b> = kernel ${c('OOMKilled')}, not a Java exception</li>
      <li><b>${c('jcmd')}</b> and <b>JFR (${c('jfr view')})</b> show real GC pauses and allocation sites in production</li>
    </ul>
    ${box('Next &amp; go deeper', 'Next: <b>2.7 — Lab 2</b> (Modern Java practice) · Docs: <b>HotSpot GC Tuning Guide (Java 21)</b> &amp; <b>JDK Flight Recorder API guide</b>.', 'lam')}`,
  },
]);
