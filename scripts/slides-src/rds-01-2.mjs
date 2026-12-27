/**
 * rds-01-2 — Redis · Chapter 1 · Lesson 1.2 "The life of a command" (slide EN, kiểu FU).
 * Nguồn: ngu-canh/bai-web.html (Chapter 1 · Lesson 1.2). Toàn bộ lệnh và output đều lấy từ bài web.
 */
import { lamDeck, runRedis, term, bang, two, box, cards, icards, iconSvg, flow, vsd, c } from './_rds-chung.mjs';

export const deck = {
  key: 'rds-01-2',
  code: 'RDS 1.2',
  title: 'The life of a command',
  sub: 'Socket to reply · buffers · AOF · replication · TTL',
};

/* SVG 1 — Everyday analogy: single-barista coffee counter. */
const baristaSvg = () => `<svg viewBox="0 0 1110 255" width="1110" height="255" font-family="Arial">
  <defs>
    <marker id="m-shop-b" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#336791"/></marker>
    <marker id="m-shop-g" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#2f7d4f"/></marker>
    <marker id="m-shop-o" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#e08a1e"/></marker>
  </defs>
  <rect x="8" y="50" width="256" height="154" rx="14" fill="#eef4fa" stroke="#336791" stroke-width="3"/>
  <text x="136" y="88" text-anchor="middle" font-size="22" font-weight="800" fill="#245077">Order tray</text>
  <text x="136" y="116" text-anchor="middle" font-size="18" font-weight="700" fill="#336791">= query buffer (qbuf)</text>
  <text x="136" y="150" text-anchor="middle" font-size="16" fill="#555">Slips arrive over the counter.</text>
  <text x="136" y="174" text-anchor="middle" font-size="16" fill="#555">Half-written slip waits aside.</text>

  <line x1="266" y1="127" x2="332" y2="127" stroke="#336791" stroke-width="3.5" marker-end="url(#m-shop-b)"/>
  <text x="299" y="114" text-anchor="middle" font-size="16" font-weight="700" fill="#336791">read</text>

  <rect x="338" y="30" width="322" height="194" rx="14" fill="#fff7ef" stroke="#e08a1e" stroke-width="3.5"/>
  <text x="499" y="70" text-anchor="middle" font-size="23" font-weight="800" fill="#b85a2b">One barista</text>
  <text x="499" y="98" text-anchor="middle" font-size="18" font-weight="700" fill="#e08a1e">= single-threaded loop</text>
  <text x="499" y="136" text-anchor="middle" font-size="17" fill="#404040">Makes one drink at a time</text>
  <text x="499" y="164" text-anchor="middle" font-size="17" fill="#404040">in seconds — unless someone</text>
  <text x="499" y="192" text-anchor="middle" font-size="17" font-weight="700" fill="#c0392b">orders 100 drinks at once</text>

  <line x1="662" y1="95" x2="740" y2="68" stroke="#2f7d4f" stroke-width="3.5" marker-end="url(#m-shop-g)"/>
  <line x1="662" y1="160" x2="740" y2="188" stroke="#e08a1e" stroke-width="3" stroke-dasharray="7 5" marker-end="url(#m-shop-o)"/>

  <rect x="746" y="12" width="356" height="106" rx="14" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="3"/>
  <text x="924" y="46" text-anchor="middle" font-size="20" font-weight="800" fill="#1f6b40">Pickup counter (= omem)</text>
  <text x="924" y="74" text-anchor="middle" font-size="16" fill="#404040">Finished cups wait for the customer.</text>
  <text x="924" y="98" text-anchor="middle" font-size="16" font-weight="700" fill="#c0392b">Slow pickup → counter overflows!</text>

  <rect x="746" y="136" width="356" height="106" rx="14" fill="#fffaf5" stroke="#b85a2b" stroke-width="3"/>
  <text x="924" y="170" text-anchor="middle" font-size="20" font-weight="800" fill="#b85a2b">Sticky note (= AOF &amp; replicas)</text>
  <text x="924" y="198" text-anchor="middle" font-size="16" fill="#404040">Receipt handed out BEFORE filing.</text>
  <text x="924" y="222" text-anchor="middle" font-size="16" fill="#555">Back office logs &amp; phones it later.</text>
</svg>`;

/* SVG 2 — Full end-to-end path: 3 stages, 6 steps. */
const fullPathSvg = () => `<svg viewBox="0 0 1110 348" width="1110" height="348" font-family="Arial">
  <defs>
    <marker id="m-p-b" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#336791"/></marker>
    <marker id="m-p-o" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#e08a1e"/></marker>
    <marker id="m-p-g" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#2f7d4f"/></marker>
    <marker id="m-p-br" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#b85a2b"/></marker>
  </defs>

  <!-- Stage 1 -->
  <rect x="2" y="4" width="342" height="340" rx="14" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <rect x="2" y="4" width="342" height="44" rx="12" fill="#336791"/>
  <text x="173" y="33" text-anchor="middle" font-size="19" font-weight="800" fill="#fff">1 · ARRIVAL</text>
  <rect x="16" y="64" width="314" height="114" rx="10" fill="#fff" stroke="#336791" stroke-width="2"/>
  <text x="173" y="94" text-anchor="middle" font-size="18" font-weight="800" fill="#245077">1. epoll wakes socket 47</text>
  <text x="173" y="122" text-anchor="middle" font-size="16" fill="#555">Main loop reads up to 16KB</text>
  <text x="173" y="146" text-anchor="middle" font-size="16" fill="#555">into that client's query buffer</text>
  <line x1="173" y1="180" x2="173" y2="210" stroke="#336791" stroke-width="3" marker-end="url(#m-p-b)"/>
  <rect x="16" y="216" width="314" height="114" rx="10" fill="#fff" stroke="#336791" stroke-width="2"/>
  <text x="173" y="246" text-anchor="middle" font-size="18" font-weight="800" fill="#245077">2. Parse the RESP frame</text>
  <text x="173" y="274" text-anchor="middle" font-size="16" fill="#555">Incomplete? Keep partial bytes</text>
  <text x="173" y="298" text-anchor="middle" font-size="16" fill="#555">and return — never blocks</text>

  <line x1="346" y1="185" x2="378" y2="185" stroke="#b85a2b" stroke-width="3.5" marker-end="url(#m-p-br)"/>

  <!-- Stage 2 -->
  <rect x="384" y="4" width="342" height="340" rx="14" fill="#fff7ef" stroke="#e08a1e" stroke-width="2.5"/>
  <rect x="384" y="4" width="342" height="44" rx="12" fill="#e08a1e"/>
  <text x="555" y="33" text-anchor="middle" font-size="19" font-weight="800" fill="#fff">2 · EXECUTION</text>
  <rect x="398" y="64" width="314" height="114" rx="10" fill="#fff" stroke="#e08a1e" stroke-width="2"/>
  <text x="555" y="94" text-anchor="middle" font-size="18" font-weight="800" fill="#b85a2b">3. Look up the command</text>
  <text x="555" y="122" text-anchor="middle" font-size="16" fill="#555">Hash table → function pointer,</text>
  <text x="555" y="146" text-anchor="middle" font-size="16" fill="#555">plus arity, flags &amp; ACL check</text>
  <line x1="555" y1="180" x2="555" y2="210" stroke="#e08a1e" stroke-width="3" marker-end="url(#m-p-o)"/>
  <rect x="398" y="216" width="314" height="114" rx="10" fill="#fff" stroke="#e08a1e" stroke-width="2"/>
  <text x="555" y="246" text-anchor="middle" font-size="18" font-weight="800" fill="#b85a2b">4. Run it in memory</text>
  <text x="555" y="274" text-anchor="middle" font-size="16" fill="#555">Nothing else runs during this.</text>
  <text x="555" y="298" text-anchor="middle" font-size="16" fill="#555">Microseconds — unless O(N)</text>

  <line x1="728" y1="185" x2="760" y2="185" stroke="#b85a2b" stroke-width="3.5" marker-end="url(#m-p-br)"/>

  <!-- Stage 3 -->
  <rect x="766" y="4" width="342" height="340" rx="14" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <rect x="766" y="4" width="342" height="44" rx="12" fill="#2f7d4f"/>
  <text x="937" y="33" text-anchor="middle" font-size="19" font-weight="800" fill="#fff">3 · PROPAGATION &amp; REPLY</text>
  <rect x="780" y="64" width="314" height="114" rx="10" fill="#fff" stroke="#2f7d4f" stroke-width="2"/>
  <text x="937" y="94" text-anchor="middle" font-size="18" font-weight="800" fill="#1f6b40">5. Write → AOF &amp; replicas</text>
  <text x="937" y="122" text-anchor="middle" font-size="16" fill="#555">Appended to buffers, not flushed</text>
  <text x="937" y="146" text-anchor="middle" font-size="16" fill="#555">(async replication · everysec)</text>
  <line x1="937" y1="180" x2="937" y2="210" stroke="#2f7d4f" stroke-width="3" marker-end="url(#m-p-g)"/>
  <rect x="780" y="216" width="314" height="114" rx="10" fill="#fff" stroke="#2f7d4f" stroke-width="2"/>
  <text x="937" y="246" text-anchor="middle" font-size="18" font-weight="800" fill="#1f6b40">6. Reply into output buffer</text>
  <text x="937" y="274" text-anchor="middle" font-size="16" fill="#555">write() runs when socket writable.</text>
  <text x="937" y="298" text-anchor="middle" font-size="16" fill="#555">Never waits on a slow reader</text>
</svg>`;

/* SVG 3 — Stage 1: Arrival & non-blocking partial RESP frame parsing. */
const arrivalSvg = () => `<svg viewBox="0 0 1110 236" width="1110" height="236" font-family="Arial">
  <defs>
    <marker id="m-arr-b" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#336791"/></marker>
    <marker id="m-arr-o" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#e08a1e"/></marker>
    <marker id="m-arr-g" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#2f7d4f"/></marker>
  </defs>
  <rect x="8" y="68" width="206" height="104" rx="12" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <text x="111" y="102" text-anchor="middle" font-size="19" font-weight="800" fill="#245077">Socket fd=47</text>
  <text x="111" y="128" text-anchor="middle" font-size="16" fill="#555">epoll: readable</text>
  <text x="111" y="152" text-anchor="middle" font-size="16" font-weight="700" fill="#336791">read() ≤ 16 KB</text>

  <line x1="216" y1="120" x2="262" y2="120" stroke="#336791" stroke-width="3" marker-end="url(#m-arr-b)"/>

  <rect x="268" y="68" width="234" height="104" rx="12" fill="#fffaf5" stroke="#b85a2b" stroke-width="2.5"/>
  <text x="385" y="100" text-anchor="middle" font-size="19" font-weight="800" fill="#b85a2b">Query buffer (qbuf)</text>
  <text x="385" y="128" text-anchor="middle" font-size="16" font-family="Menlo,monospace" fill="#333">*3\\r\\n$3\\r\\nSE…</text>
  <text x="385" y="154" text-anchor="middle" font-size="16" fill="#555">unexecuted bytes</text>

  <line x1="504" y1="120" x2="550" y2="120" stroke="#336791" stroke-width="3" marker-end="url(#m-arr-b)"/>

  <rect x="556" y="68" width="186" height="104" rx="12" fill="#fff7ef" stroke="#e08a1e" stroke-width="3"/>
  <text x="649" y="110" text-anchor="middle" font-size="19" font-weight="800" fill="#b85a2b">RESP Parser</text>
  <text x="649" y="140" text-anchor="middle" font-size="16" fill="#555">Full frame yet?</text>

  <line x1="744" y1="98" x2="818" y2="62" stroke="#e08a1e" stroke-width="3" marker-end="url(#m-arr-o)"/>
  <text x="774" y="68" text-anchor="middle" font-size="16" font-weight="800" fill="#b85a2b">No</text>

  <rect x="824" y="10" width="278" height="96" rx="12" fill="#fff7ef" stroke="#e08a1e" stroke-width="2.5"/>
  <text x="963" y="42" text-anchor="middle" font-size="18" font-weight="800" fill="#b85a2b">Partial frame</text>
  <text x="963" y="68" text-anchor="middle" font-size="16" fill="#555">Keep bytes in qbuf</text>
  <text x="963" y="92" text-anchor="middle" font-size="16" font-weight="700" fill="#404040">Return to epoll — no block!</text>

  <line x1="744" y1="142" x2="818" y2="176" stroke="#2f7d4f" stroke-width="3" marker-end="url(#m-arr-g)"/>
  <text x="774" y="182" text-anchor="middle" font-size="16" font-weight="800" fill="#1f6b40">Yes</text>

  <rect x="824" y="128" width="278" height="96" rx="12" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="963" y="160" text-anchor="middle" font-size="18" font-weight="800" fill="#1f6b40">Complete command</text>
  <text x="963" y="186" text-anchor="middle" font-size="16" font-family="Menlo,monospace" fill="#333">SET k v</text>
  <text x="963" y="210" text-anchor="middle" font-size="16" font-weight="700" fill="#1f6b40">→ Stage 2: Execute</text>
</svg>`;

/* SVG 4 — Stage 3: Fan-out to three in-memory buffers. */
const fanoutSvg = () => `<svg viewBox="0 0 1110 296" width="1110" height="296" font-family="Arial">
  <defs>
    <marker id="m-f-o" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#e08a1e"/></marker>
    <marker id="m-f-b" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#336791"/></marker>
    <marker id="m-f-g" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#2f7d4f"/></marker>
  </defs>

  <rect x="8" y="94" width="244" height="108" rx="14" fill="#fff7ef" stroke="#e08a1e" stroke-width="3"/>
  <text x="130" y="130" text-anchor="middle" font-size="20" font-weight="800" fill="#b85a2b">SET ran in RAM</text>
  <text x="130" y="158" text-anchor="middle" font-size="16" fill="#555">Data structure updated</text>
  <text x="130" y="182" text-anchor="middle" font-size="16" font-weight="700" fill="#404040">Now append to 3 buffers:</text>

  <!-- Fan-out solid arrows (in memory) -->
  <path d="M254,132 L346,54" stroke="#e08a1e" stroke-width="3" fill="none" marker-end="url(#m-f-o)"/>
  <line x1="254" y1="148" x2="346" y2="148" stroke="#336791" stroke-width="3" marker-end="url(#m-f-b)"/>
  <path d="M254,164 L346,242" stroke="#2f7d4f" stroke-width="3" fill="none" marker-end="url(#m-f-g)"/>

  <!-- 3 in-memory buffers -->
  <rect x="354" y="14" width="326" height="78" rx="12" fill="#fff7ef" stroke="#e08a1e" stroke-width="2.5"/>
  <text x="517" y="46" text-anchor="middle" font-size="19" font-weight="800" fill="#b85a2b">AOF buffer (in RAM)</text>
  <text x="517" y="72" text-anchor="middle" font-size="16" fill="#555">Appended only — not fsynced yet</text>

  <rect x="354" y="109" width="326" height="78" rx="12" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <text x="517" y="141" text-anchor="middle" font-size="19" font-weight="800" fill="#245077">Replication buffer</text>
  <text x="517" y="167" text-anchor="middle" font-size="16" fill="#555">Queued for connected replicas</text>

  <rect x="354" y="204" width="326" height="78" rx="12" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="517" y="236" text-anchor="middle" font-size="19" font-weight="800" fill="#1f6b40">Client output buffer (omem)</text>
  <text x="517" y="262" text-anchor="middle" font-size="16" fill="#555">+OK reply queued for socket 47</text>

  <!-- Async dashed arrows -->
  <line x1="682" y1="53" x2="770" y2="53" stroke="#e08a1e" stroke-width="3" stroke-dasharray="7 5" marker-end="url(#m-f-o)"/>
  <text x="726" y="42" text-anchor="middle" font-size="16" font-weight="700" fill="#b85a2b">≤ 1s</text>

  <line x1="682" y1="148" x2="770" y2="148" stroke="#336791" stroke-width="3" stroke-dasharray="7 5" marker-end="url(#m-f-b)"/>
  <text x="726" y="137" text-anchor="middle" font-size="16" font-weight="700" fill="#245077">async</text>

  <line x1="682" y1="243" x2="770" y2="243" stroke="#2f7d4f" stroke-width="3" stroke-dasharray="7 5" marker-end="url(#m-f-g)"/>
  <text x="726" y="232" text-anchor="middle" font-size="16" font-weight="700" fill="#1f6b40">write()</text>

  <!-- Destinations -->
  <rect x="778" y="14" width="324" height="78" rx="12" fill="#fdf0ee" stroke="#c0392b" stroke-width="2.5"/>
  <text x="940" y="46" text-anchor="middle" font-size="19" font-weight="800" fill="#a52a1d">Disk (AOF file)</text>
  <text x="940" y="72" text-anchor="middle" font-size="16" fill="#555">Background thread flushes later</text>

  <rect x="778" y="109" width="324" height="78" rx="12" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <text x="940" y="141" text-anchor="middle" font-size="19" font-weight="800" fill="#245077">Replica servers</text>
  <text x="940" y="167" text-anchor="middle" font-size="16" fill="#555">Receive write after reply is sent</text>

  <rect x="778" y="204" width="324" height="78" rx="12" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="940" y="236" text-anchor="middle" font-size="19" font-weight="800" fill="#1f6b40">Client receives OK</text>
  <text x="940" y="262" text-anchor="middle" font-size="16" font-weight="700" fill="#1f6b40">Arrives BEFORE disk &amp; replicas!</text>
</svg>`;

/* SVG 5 — Output buffer soft vs hard limit behavior over time. */
const limitsSvg = () => `<svg viewBox="0 0 1110 218" width="1110" height="218" font-family="Arial">
  <!-- Axes -->
  <line x1="130" y1="184" x2="692" y2="184" stroke="#404040" stroke-width="2.5"/>
  <line x1="130" y1="184" x2="130" y2="16" stroke="#404040" stroke-width="2.5"/>
  <text x="411" y="210" text-anchor="middle" font-size="16" fill="#555">time →</text>
  <text x="120" y="188" text-anchor="end" font-size="16" fill="#666">0</text>

  <!-- Hard limit line -->
  <line x1="130" y1="38" x2="688" y2="38" stroke="#c0392b" stroke-width="2.5"/>
  <text x="120" y="44" text-anchor="end" font-size="16" font-weight="800" fill="#c0392b">Hard 32MB</text>

  <!-- Soft limit line -->
  <line x1="130" y1="106" x2="688" y2="106" stroke="#e08a1e" stroke-width="2.5" stroke-dasharray="8 6"/>
  <text x="120" y="112" text-anchor="end" font-size="16" font-weight="800" fill="#b85a2b">Soft 8MB</text>

  <!-- Curve 1: brief spike tolerated -->
  <path d="M148,174 Q195,172 225,80 Q255,172 302,174" fill="none" stroke="#2f7d4f" stroke-width="4"/>
  <circle cx="225" cy="80" r="6" fill="#2f7d4f"/>
  <text x="225" y="66" text-anchor="middle" font-size="16" font-weight="800" fill="#1f6b40">✓ spike OK</text>

  <!-- Curve 2: over soft limit for N seconds -> drop -->
  <path d="M326,174 L360,78 L508,78" fill="none" stroke="#e08a1e" stroke-width="4"/>
  <rect x="360" y="78" width="148" height="28" fill="#e08a1e" opacity=".18"/>
  <text x="434" y="98" text-anchor="middle" font-size="16" font-weight="700" fill="#b85a2b">60s over soft</text>
  <circle cx="508" cy="78" r="7" fill="#c0392b"/>
  <text x="508" y="64" text-anchor="middle" font-size="16" font-weight="800" fill="#c0392b">✗ Drop</text>

  <!-- Curve 3: hits hard limit -> immediate drop -->
  <path d="M550,174 L616,38" fill="none" stroke="#c0392b" stroke-width="4"/>
  <circle cx="616" cy="38" r="7" fill="#c0392b"/>
  <text x="654" y="64" text-anchor="middle" font-size="16" font-weight="800" fill="#c0392b">✗ Instant</text>

  <!-- Right legend card -->
  <rect x="716" y="12" width="388" height="194" rx="12" fill="#fffaf5" stroke="#e3c9ae" stroke-width="2"/>
  <circle cx="742" cy="44" r="8" fill="#2f7d4f"/>
  <text x="762" y="49" font-size="17" font-weight="800" fill="#1f6b40">Brief spike — tolerated</text>
  <text x="762" y="71" font-size="16" fill="#555">Drops back under soft limit in time</text>

  <circle cx="742" cy="104" r="8" fill="#e08a1e"/>
  <text x="762" y="109" font-size="17" font-weight="800" fill="#b85a2b">Soft limit for N sec — drop</text>
  <text x="762" y="131" font-size="16" fill="#555">Sustained pressure is not tolerated</text>

  <circle cx="742" cy="164" r="8" fill="#c0392b"/>
  <text x="762" y="169" font-size="17" font-weight="800" fill="#a52a1d">Hard limit — instant drop</text>
  <text x="762" y="191" font-size="16" fill="#555">Disconnected immediately, no grace</text>
</svg>`;

/* SVG 6 — AOF everysec timeline: OK returns before fsync. */
const aofSvg = () => `<svg viewBox="0 0 1110 140" width="1110" height="140" font-family="Arial">
  <line x1="60" y1="68" x2="1050" y2="68" stroke="#bfbfbf" stroke-width="5" stroke-linecap="round"/>

  <!-- Danger window between OK and fsync -->
  <rect x="370" y="42" width="490" height="52" rx="10" fill="#fdf0ee" stroke="#c0392b" stroke-width="2.5" stroke-dasharray="7 5"/>
  <text x="615" y="64" text-anchor="middle" font-size="17" font-weight="800" fill="#a52a1d">Power-loss window (up to 1 second)</text>
  <text x="615" y="85" text-anchor="middle" font-size="16" fill="#a52a1d">Write vanishes if power fails here</text>

  <!-- Node 1 -->
  <circle cx="120" cy="68" r="13" fill="#336791" stroke="#fff" stroke-width="3"/>
  <text x="120" y="30" text-anchor="middle" font-size="17" font-weight="800" fill="#245077">1. RAM + AOF buf</text>
  <text x="120" y="120" text-anchor="middle" font-size="16" fill="#555">SET applied in memory</text>

  <!-- Node 2 -->
  <circle cx="370" cy="68" r="13" fill="#2f7d4f" stroke="#fff" stroke-width="3"/>
  <text x="370" y="30" text-anchor="middle" font-size="17" font-weight="800" fill="#1f6b40">2. Client gets OK</text>
  <text x="370" y="120" text-anchor="middle" font-size="16" font-weight="700" fill="#1f6b40">BEFORE data hits disk</text>

  <!-- Node 3 -->
  <circle cx="860" cy="68" r="13" fill="#e08a1e" stroke="#fff" stroke-width="3"/>
  <text x="860" y="30" text-anchor="middle" font-size="17" font-weight="800" fill="#b85a2b">3. Background fsync()</text>
  <text x="860" y="120" text-anchor="middle" font-size="16" fill="#555">Now durable on disk (≤ 1s)</text>
</svg>`;

/* SVG 7 — Async replication vs WAIT 1 100. */
const replSvg = () => `<svg viewBox="0 0 1110 142" width="1110" height="142" font-family="Arial">
  <defs>
    <marker id="m-r-g" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#2f7d4f"/></marker>
    <marker id="m-r-r" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#c0392b"/></marker>
    <marker id="m-r-b" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#336791"/></marker>
  </defs>

  <!-- Left panel: Default async -->
  <rect x="4" y="4" width="540" height="134" rx="12" fill="#fdf0ee" stroke="#e3a59c" stroke-width="2"/>
  <text x="274" y="28" text-anchor="middle" font-size="18" font-weight="800" fill="#a52a1d">Default: async (reply first, replicate after)</text>
  <rect x="20" y="44" width="106" height="42" rx="8" fill="#fff" stroke="#336791" stroke-width="2"/>
  <text x="73" y="71" text-anchor="middle" font-size="17" font-weight="700" fill="#245077">Client</text>
  <rect x="214" y="44" width="118" height="42" rx="8" fill="#fff" stroke="#e08a1e" stroke-width="2"/>
  <text x="273" y="71" text-anchor="middle" font-size="17" font-weight="700" fill="#b85a2b">Primary</text>
  <rect x="420" y="44" width="108" height="42" rx="8" fill="#fff" stroke="#336791" stroke-width="2"/>
  <text x="474" y="71" text-anchor="middle" font-size="17" font-weight="700" fill="#245077">Replica</text>
  <line x1="128" y1="56" x2="208" y2="56" stroke="#336791" stroke-width="2.5" marker-end="url(#m-r-b)"/>
  <text x="168" y="50" text-anchor="middle" font-size="16" fill="#245077">SET</text>
  <line x1="212" y1="78" x2="132" y2="78" stroke="#2f7d4f" stroke-width="2.5" marker-end="url(#m-r-g)"/>
  <text x="172" y="98" text-anchor="middle" font-size="16" font-weight="800" fill="#1f6b40">1. OK</text>
  <line x1="334" y1="65" x2="414" y2="65" stroke="#c0392b" stroke-width="2.5" stroke-dasharray="6 4" marker-end="url(#m-r-r)"/>
  <text x="374" y="56" text-anchor="middle" font-size="16" font-weight="700" fill="#a52a1d">2. later</text>
  <text x="274" y="126" text-anchor="middle" font-size="16" fill="#a52a1d">Primary dies in the gap → acknowledged write lost</text>

  <!-- Right panel: With WAIT -->
  <rect x="566" y="4" width="540" height="134" rx="12" fill="#f1f9f4" stroke="#9fd0b2" stroke-width="2"/>
  <text x="836" y="28" text-anchor="middle" font-size="18" font-weight="800" fill="#1f6b40">With WAIT 1 100 (wait for replica ACK)</text>
  <rect x="582" y="44" width="106" height="42" rx="8" fill="#fff" stroke="#336791" stroke-width="2"/>
  <text x="635" y="71" text-anchor="middle" font-size="17" font-weight="700" fill="#245077">Client</text>
  <rect x="776" y="44" width="118" height="42" rx="8" fill="#fff" stroke="#e08a1e" stroke-width="2"/>
  <text x="835" y="71" text-anchor="middle" font-size="17" font-weight="700" fill="#b85a2b">Primary</text>
  <rect x="982" y="44" width="108" height="42" rx="8" fill="#fff" stroke="#2f7d4f" stroke-width="2"/>
  <text x="1036" y="71" text-anchor="middle" font-size="17" font-weight="700" fill="#1f6b40">Replica</text>
  <line x1="690" y1="56" x2="770" y2="56" stroke="#336791" stroke-width="2.5" marker-end="url(#m-r-b)"/>
  <text x="730" y="50" text-anchor="middle" font-size="16" fill="#245077">WAIT</text>
  <line x1="896" y1="56" x2="976" y2="56" stroke="#336791" stroke-width="2.5" marker-end="url(#m-r-b)"/>
  <text x="936" y="50" text-anchor="middle" font-size="16" fill="#245077">1. sync</text>
  <line x1="980" y1="78" x2="900" y2="78" stroke="#2f7d4f" stroke-width="2.5" marker-end="url(#m-r-g)"/>
  <text x="940" y="98" text-anchor="middle" font-size="16" font-weight="700" fill="#1f6b40">2. ACK</text>
  <line x1="774" y1="78" x2="694" y2="78" stroke="#2f7d4f" stroke-width="2.5" marker-end="url(#m-r-g)"/>
  <text x="734" y="98" text-anchor="middle" font-size="16" font-weight="800" fill="#1f6b40">3. int 1</text>
  <text x="836" y="126" text-anchor="middle" font-size="16" fill="#1f6b40">Closer to synchronous — trades latency for safety (Ch 11)</text>
</svg>`;

/* SVG 8 — How TTL expiration triggers and propagates as explicit DEL. */
const ttlSvg = () => `<svg viewBox="0 0 1110 150" width="1110" height="150" font-family="Arial">
  <defs>
    <marker id="m-t-b" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#336791"/></marker>
    <marker id="m-t-o" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#e08a1e"/></marker>
    <marker id="m-t-g" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#2f7d4f"/></marker>
  </defs>

  <rect x="6" y="6" width="268" height="62" rx="10" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <text x="140" y="33" text-anchor="middle" font-size="18" font-weight="800" fill="#245077">Lazy expiration</text>
  <text x="140" y="56" text-anchor="middle" font-size="16" fill="#555">Someone touches the key</text>

  <rect x="6" y="82" width="268" height="62" rx="10" fill="#fff7ef" stroke="#e08a1e" stroke-width="2.5"/>
  <text x="140" y="109" text-anchor="middle" font-size="18" font-weight="800" fill="#b85a2b">Active expiration</text>
  <text x="140" y="132" text-anchor="middle" font-size="16" fill="#555">Periodic sampling picks it</text>

  <path d="M276,38 L332,64" stroke="#336791" stroke-width="3" fill="none" marker-end="url(#m-t-b)"/>
  <path d="M276,112 L332,88" stroke="#e08a1e" stroke-width="3" fill="none" marker-end="url(#m-t-o)"/>

  <rect x="338" y="28" width="234" height="94" rx="12" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="3"/>
  <text x="455" y="62" text-anchor="middle" font-size="19" font-weight="800" fill="#1f6b40">Primary removes</text>
  <text x="455" y="88" text-anchor="middle" font-size="16" fill="#404040">Propagates explicit</text>
  <text x="455" y="110" text-anchor="middle" font-size="17" font-weight="800" font-family="Menlo,monospace" fill="#1f6b40">DEL temp</text>

  <path d="M574,64 L630,38" stroke="#e08a1e" stroke-width="3" fill="none" marker-end="url(#m-t-o)"/>
  <path d="M574,88 L630,112" stroke="#2f7d4f" stroke-width="3" fill="none" marker-end="url(#m-t-g)"/>

  <rect x="636" y="6" width="194" height="62" rx="10" fill="#fff7ef" stroke="#e08a1e" stroke-width="2.5"/>
  <text x="733" y="33" text-anchor="middle" font-size="18" font-weight="800" fill="#b85a2b">AOF buffer</text>
  <text x="733" y="56" text-anchor="middle" font-size="16" fill="#555">Logs DEL temp</text>

  <rect x="636" y="82" width="194" height="62" rx="10" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <text x="733" y="109" text-anchor="middle" font-size="18" font-weight="800" fill="#245077">Replicas</text>
  <text x="733" y="132" text-anchor="middle" font-size="16" fill="#555">Apply DEL temp</text>

  <rect x="850" y="6" width="254" height="138" rx="12" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2"/>
  <text x="977" y="34" text-anchor="middle" font-size="18" font-weight="800" fill="#1f6b40">Why replicas wait</text>
  <text x="977" y="62" text-anchor="middle" font-size="16" fill="#404040">Replicas NEVER expire</text>
  <text x="977" y="84" text-anchor="middle" font-size="16" fill="#404040">keys on their own — so</text>
  <text x="977" y="106" text-anchor="middle" font-size="16" fill="#404040">primary &amp; replica reads</text>
  <text x="977" y="128" text-anchor="middle" font-size="16" font-weight="700" fill="#1f6b40">never disagree.</text>
</svg>`;

export const slides = lamDeck({ chuong: 'Chapter 1 — The execution model', bai: '1.2' }, [
  {
    cover: true,
    t: 'The life of a command',
    sub: 'From socket to reply: query &amp; output buffers,<br>AOF flush, async replication &amp; key expiration.',
  },

  {
    t: 'What you will get from this lesson',
    giua: true,
    body: `
<p style="font-size:23px;margin:0">Tracing one ${c('SET')} from TCP socket to reply unlocks how Redis handles buffers, durability, and expiry:</p>
${icards([
  [iconSvg('<path d="M5 12h14"/><path d="m13 5 7 7-7 7"/>', '#336791'), 'The end-to-end path', `Every step a single <b>SET</b> takes — from ${c('epoll')} reading bytes to queuing the reply.`],
  [iconSvg('<rect x="3" y="4" width="18" height="16" rx="2"/><path d="M3 10h18"/><path d="M9 10v10"/>', '#e08a1e'), 'Query &amp; output buffers', 'Why a huge argument is rejected, and why a slow client gets silently disconnected.'],
  [iconSvg('<ellipse cx="12" cy="5" rx="9" ry="3"/><path d="M3 5v14c0 1.66 4.03 3 9 3s9-1.34 9-3V5"/><path d="M3 12c0 1.66 4.03 3 9 3s9-1.34 9-3"/>', '#c0392b'), 'Disk &amp; replicas after OK', 'Why <b>OK</b> comes back before AOF hits disk and before any replica acknowledges.'],
  [iconSvg('<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>', '#2f7d4f'), 'CLIENT LIST &amp; TTL order', `Reading ${c('omem')}, ${c('qbuf')}, ${c('cmd')} to find trouble — and why replicas never expire keys alone.`],
], 2, { fs: 21 })}
${box('Why follow one SET?', 'Following a single command from socket to reply explains four real production mysteries at once: oversized-argument rejections, silent Pub/Sub drops, async replication lag, and AOF data-loss windows.', 'lam')}`,
  },

  {
    t: 'Everyday example first: a single-barista counter',
    body: `
${baristaSvg()}
<p style="font-size:23px;margin:0">Redis works like a fast <b>one-barista coffee counter</b>: orders land in a tray, one barista serves one ticket at a time, finished cups wait on the pickup counter, and bookkeeping happens on a sticky note filed later.</p>
${two(
  box('Why it stays fast', 'The barista never freezes waiting for a customer to finish writing an order or pick up a cup.', 'xanh'),
  box('Where trouble hides', 'A customer who stops picking up cups overflows the counter — and a sticky note lost before filing is gone.', 'do2')
)}`,
  },

  {
    t: 'The path of a command, end to end',
    body: `
${fullPathSvg()}
${box('One mental model', `All six steps run inside the <b>main event loop in RAM</b>: no blocking on slow networks, no blocking on disk ${c('fsync()')}, and no waiting for replicas.`, 'lam')}`,
  },

  {
    t: 'Stage 1: Arrival &amp; non-blocking parsing',
    body: `
${arrivalSvg()}
<p style="font-size:22px;margin:0">When ${c('epoll')} signals that socket 47 is readable, Redis reads up to <b>16 KB</b> into that client's query buffer (${c('qbuf')}) and attempts to parse a RESP frame.</p>
${two(
  box('Query buffer (qbuf)', 'Holds bytes received and not yet executed. Grows if a client sends a huge argument or a long pipeline.', 'lam'),
  box('Why huge arguments fail', `Capped by ${c('proto-max-bulk-len')} (<b>512 MB default</b>). Oversized bulk arguments are rejected before eating memory.`, 'do2')
)}`,
  },

  {
    t: 'Stage 2: Lookup, checks &amp; execution',
    body: `
${flow([
  { t: 'Command name', s: 'parsed from RESP', mau: '#336791' },
  { t: 'Hash table', s: 'name → fn pointer', mau: '#b85a2b' },
  { t: 'Guard checks', s: 'arity · flags · ACL', mau: '#e08a1e' },
  { t: 'Run in RAM', s: 'exclusive · µs', mau: '#2f7d4f' },
], { h: 156, fs: 21 })}
${two(
  box('Why it takes microseconds', 'O(1) dispatch on in-memory structures. <b>Nothing else runs</b> during execution — zero lock contention.', 'xanh'),
  box('When the loop stalls', `If the command is <b>O(N)</b> on a huge key, every other client sits waiting in its own ${c('qbuf')} until it finishes.`, 'do2')
)}
${box('Guards run before touching data', 'Wrong argument count (arity), disallowed flags (e.g. write on a read-only replica), or missing ACL permissions fail immediately.', 'lam')}`,
  },

  {
    t: 'Stage 3: Propagation &amp; reply (all buffered)',
    body: `
${fanoutSvg()}
${box('One picture explains three behaviors', `Because all three outputs go to <b>in-memory buffers</b> first: (1) AOF ${c('everysec')} can lose up to 1s, (2) replication is async by default, and (3) a slow reader turns into growing server memory in ${c('omem')}.`, '')}`,
  },

  {
    t: 'Watching a client live: CLIENT LIST',
    body: `
${runRedis(`# Watch a single client's buffers while it works
redis-cli CLIENT LIST | head -2`, `id=8412 addr=172.19.0.5:51234 laddr=172.19.0.2:6379 fd=47 name=api age=1841 idle=0
 flags=N db=0 sub=0 psub=0 multi=-1 watch=0 qbuf=26 qbuf-free=20448 argv-mem=10
 multi-mem=0 tot-net-in=184219 tot-net-out=9128441 rbs=1024 rbp=0 obl=0 oll=0
 omem=0 tot-mem=22298 events=r cmd=get user=default resp=2`, { hlOut: [2, 4] })}
${cards([
  ['Identity &amp; socket', `${c('id=8412')} · ${c('fd=47')} · ${c('name=api')} — ties a live TCP connection directly back to your app service.`],
  ['Buffer health', `${c('qbuf=26')} bytes waiting in; ${c('obl=0')} ${c('oll=0')} ${c('omem=0')} — replies are draining cleanly, zero backlog.`],
  ['Activity &amp; protocol', `${c('age=1841')}s open, ${c('idle=0')}s idle, last ran ${c('cmd=get')} using ${c('resp=2')}.`],
], 3)}
${box('Production toolkit', `Pair ${c('CLIENT LIST')} with ${c('CLIENT KILL')} and ${c('CLIENT NO-EVICT')} to inspect and contain a misbehaving connection.`, 'lam')}`,
  },

  {
    t: 'Decoding the five CLIENT LIST fields that matter',
    body: `
${bang(['Field', 'What it shows', 'Why it matters in production'], [
  [`${c('qbuf')}<br>${c('qbuf-free')}`, 'Query buffer: bytes received, not yet executed', `Grows on huge arguments or long pipelines; capped by <span style="white-space:nowrap">${c('proto-max-bulk-len')}</span> (512MB)`],
  [`${c('obl')} / ${c('oll')}<br>${c('omem')}`, 'Output buffer: fixed part, reply list, total bytes', '<b>The one that matters</b> — grows when Redis produces faster than the client reads'],
  [c('cmd'), 'Last command this client executed', `Combined with ${c('CLIENT LIST')}, pinpoints who runs expensive commands (Ch 12)`],
  [`${c('age')} / ${c('idle')}`, 'Seconds since connect / since last command', `Hundreds of connections at ${c('idle=3600')} = a pool far larger than needed`],
  [c('resp'), 'Protocol version: 2 or 3', 'RESP3 (Lesson 1.3) adds typed replies &amp; client-side caching; most libs default to 2'],
], { crit: true, co: 19, hl: [1] })}
${box('First place to look', `When Redis memory climbs unexpectedly or subscribers stall, sort ${c('CLIENT LIST')} by ${c('omem')} first.`, 'xanh')}`,
  },

  {
    t: 'Output buffer limits: soft vs hard caps',
    body: `
${runRedis(`redis-cli CONFIG GET client-output-buffer-limit`, `1) "client-output-buffer-limit"
2) "normal 0 0 0 slave 268435456 67108864 60 pubsub 33554432 8388608 60"`, { hlOut: [2] })}
${limitsSvg()}
${box('Syntax: class hard soft seconds', 'Each class sets three numbers: <b>hard limit</b> (instant disconnect), <b>soft limit</b>, and <b>soft seconds</b> (sustained grace window).', 'lam')}`,
  },

  {
    t: 'Three client classes — and who gets dropped first',
    body: `
<p style="font-size:22px;margin:0">Every connection belongs to one of three output-buffer classes — each with a very different failure mode:</p>
${bang(['Class', 'Default limit', 'What happens when a client falls behind'], [
  [c('normal'), `<span style="white-space:nowrap">${c('0 0 0')}</span><br><span class="nho">unlimited</span>`, `Grows without bound — one stalled client after ${c('LRANGE huge 0 -1')} can consume your whole <b>maxmemory</b>`],
  [c('slave'), `<span style="white-space:nowrap">${c('256mb 64mb 60')}</span><br><span class="nho" style="white-space:nowrap">hard · soft · sec</span>`, 'Replica falling 256MB behind is disconnected and forced into an expensive <b>full resync</b> (Ch 11)'],
  [c('pubsub'), `<span style="white-space:nowrap">${c('32mb 8mb 60')}</span><br><span class="nho">hit first!</span>`, 'Slow subscriber is <b>dropped silently</b> and stops receiving messages — #1 cause of “Pub/Sub lost my message” (Ch 8)'],
], { crit: true, co: 21, hl: [2] })}
${two(
  box('Protect normal clients', `Consider setting a non-zero limit on ${c('normal')} so a single frozen reader cannot OOM the server.`, 'do2'),
  box('Before a big write burst', `Raise the ${c('slave')} buffer limit ahead of bulk writes so replicas do not disconnect and resync from scratch.`, 'xanh')
)}`,
  },

  {
    t: 'In production: catching a runaway output buffer',
    body: `
${runRedis(`# Find a client whose output buffer is growing — the one about to be dropped
redis-cli CLIENT LIST | awk '{for(i=1;i<=NF;i++) if($i ~ /^omem=/){split($i,a,"=");
  if(a[2]+0 > 1048576) print $1, $2, $i}}'
redis-cli INFO clients | grep -E 'client_recent_max_output|client_recent_max_input'`, `id=9117 addr=172.19.0.9:44120 omem=41893120
client_recent_max_input_buffer:20512
client_recent_max_output_buffer:41893120`, { hlOut: [1, 3] })}
${two(
  box('Reading the alert', `Client ${c('id=9117')} at ${c('172.19.0.9:44120')} has <b>41,893,120 bytes (~40 MB)</b> queued in ${c('omem')} — Redis is replying far faster than it reads.`, 'do2'),
  box('Two-step diagnosis', `1) Check ${c('INFO clients')} for the recent buffer peak.<br>2) Filter ${c('CLIENT LIST')} by ${c('omem > 1MB')} to pinpoint the offending IP, port &amp; ${c('cmd')}.`, 'xanh')
)}
<p style="font-size:21px;margin:0">Notice <b>40 MB</b> already exceeds the default ${c('pubsub')} hard limit (32 MB) — a subscriber hitting this level gets dropped silently on the spot.</p>`,
  },

  {
    t: 'Where the write to disk actually happens',
    body: `
${runRedis(`redis-cli CONFIG GET appendfsync
redis-cli SET order:8842 '{"total":19.99}'
redis-cli INFO persistence | grep -E 'aof_enabled|aof_last_write_status|rdb_changes'`, `1) "appendfsync"
2) "everysec"
OK
aof_enabled:1
aof_last_write_status:ok
rdb_changes_since_last_save:1`, { hlOut: [2, 3] })}
${aofSvg()}
<p style="font-size:21px;margin:0">With default ${c('appendfsync everysec')}, <b>OK arrives before the write is on disk</b>. Not a bug — it is the right speed trade-off for a cache; Chapter 9 compares ${c('appendfsync always')} (~10× slower).</p>`,
  },

  {
    t: 'Replication happens after the reply too',
    body: `
${runRedis(`# On the primary
redis-cli SET k v
redis-cli WAIT 1 100                     # wait for 1 replica, max 100ms
redis-cli INFO replication | grep -E 'role|connected_slaves|master_repl_offset'`, `OK
(integer) 1
role:master
connected_slaves:1
master_repl_offset:8841029`, { hl: [3], hlOut: [1, 2] })}
${replSvg()}
<p style="font-size:21px;margin:0">${c('WAIT 1 100')} returned <b>1</b>: one replica acknowledged the write within 100 ms. Without ${c('WAIT')}, a primary crash right after ${c('OK')} drops acknowledged writes.</p>`,
  },

  {
    t: 'Pitfall: treating OK as a durability guarantee',
    body: `
${vsd(
  `<p style="font-size:20px;margin:0"><b>“Redis returned OK, so it is safely saved.”</b></p>
<p style="font-size:19px;margin:8px 0 0">Storing irreplaceable data with <b>no other copy</b> under defaults: a payment reference, a one-time token, or the only record that an email was sent.</p>`,
  `<p style="font-size:20px;margin:0"><b>“OK means applied in RAM.”</b></p>
<p style="font-size:19px;margin:8px 0 0">If losing it would be a bug: store the source of truth in <b>PostgreSQL</b>, or deliberately enable ${c('appendfsync always')} and accept the latency cost (Ch 9).</p>`
)}
${two(
  box('Loss window 1 · AOF everysec', 'Up to <b>1 second</b> of buffered writes can vanish on power loss before the background thread flushes.', 'do2'),
  box('Loss window 2 · Async replication', 'The entire <b>replication lag</b> window can disappear if the primary fails before replicas receive the stream.', 'do2')
)}
${box('Rule of thumb', 'Neither window is a defect — for a <b>cache</b>, both are completely fine. Separate data that can be rebuilt from data that cannot.', 'lam')}`,
  },

  {
    t: 'Order of effects: how TTL expiration works',
    body: `
${runRedis(`# A key expires. What happens, and in what order?
redis-cli SET temp v EX 1
sleep 2
redis-cli DBSIZE
redis-cli INFO stats | grep -E 'expired_keys|keyspace_misses'`, `OK
(integer) 7
expired_keys:1
keyspace_misses:1`, { hlOut: [3, 4] })}
${ttlSvg()}
<p style="font-size:20px;margin:0">Expiration is <b>not</b> a timer firing on the millisecond — keys vanish via <b>lazy</b> or <b>active</b> checks, then propagate as explicit ${c('DEL')} (Ch 2).</p>`,
  },

  {
    t: 'Exercise: follow a command in production',
    body: `
${term(`id=9117 addr=172.19.0.9:44120 omem=41893120
client_recent_max_input_buffer:20512
client_recent_max_output_buffer:41893120`, { sm: true, hl: [1] })}
<ol style="font-size:22px">
<li>Earlier we saw ${c('id=8412')} with ${c('qbuf=26')}, ${c('omem=0')}, ${c('idle=0')}, ${c('cmd=get')}. Is that client healthy or lagging?</li>
<li>Look at ${c('id=9117')} above (${c('omem ≈ 40 MB')}). What happens under defaults if it is a ${c('pubsub')} subscriber vs a ${c('normal')} client?</li>
<li>You ran ${c('SET order:8842 ...')} and got ${c('OK')} under ${c('appendfsync everysec')}. What exactly does ${c('OK')} guarantee?</li>
</ol>
${box('Answers', `1) <b>Healthy</b> — ${c('omem=0')} and actively serving ${c('GET')}. 2) <b>pubsub</b> (32MB hard limit): disconnected immediately &amp; silently; <b>normal</b> (${c('0 0 0')}): keeps growing until server memory runs out. 3) Only that the write was <b>applied in RAM</b> and buffered — it can still be lost on power failure until the background flush (≤ 1s).`, 'xanh')}`,
  },

  {
    t: 'Check yourself',
    to: true,
    giua: true,
    body: `
<ol>
<li>Why can ${c('OK')} reach your client <b>before</b> the write is on disk or on a replica?</li>
<li>What is the difference between the <b>soft</b> and <b>hard</b> caps in <span style="white-space:nowrap">${c('client-output-buffer-limit')}</span>?</li>
<li>Why does a replica <b>never</b> expire keys on its own when their TTL runs out?</li>
</ol>
${box('Answers', `1) Redis appends to the AOF and replica buffers in RAM, then queues ${c('OK')} immediately — disk flush and replication happen afterwards. 2) Soft disconnects after staying over the cap for N seconds; hard disconnects immediately, no grace. 3) The primary propagates an explicit ${c('DEL')} so primary and replica reads never disagree.`, 'xanh')}`,
  },

  {
    t: 'Summary',
    to: true,
    giua: true,
    body: `
<ul>
<li><b>Path</b>: parse → run in RAM → AOF &amp; replica buffers → output buffer</li>
<li>${c('OK')} precedes disk &amp; replicas — defaults leave <b>two loss windows</b></li>
<li>Slow readers grow ${c('omem')}; limits silently drop lagging ${c('pubsub')} / ${c('slave')}</li>
<li>${c('CLIENT LIST')} (${c('omem')}, ${c('qbuf')}, ${c('cmd')}) pinpoints the misbehaving client</li>
<li>Expiry runs lazy/active on primary and propagates as explicit ${c('DEL')}</li>
<li>Next: <b>1.3 — RESP2 &amp; RESP3</b>: wire format, typed replies &amp; client caching</li>
</ul>
${box('Practice', `Read a real ${c('CLIENT LIST')} line and test buffer/durability rules on Code Lab — <b>cuongthai.com/code-lab</b>`, 'lam')}`,
  },
]);
