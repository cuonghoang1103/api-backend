/**
 * rds-08-1 — Redis · Chapter 8 · Lesson 8.1 "Pub/Sub: fire and forget, and what that costs" (slide EN, kiểu FU).
 * Nguồn: ngu-canh/bai-web.html (Redis 8 · Chapter 8 · Lesson 8.1).
 * Mọi lệnh và output đều lấy nguyên từ bài web nguồn.
 */
import { lamDeck, redisCli, ts, term, runRedis, bang, two, cot, box, steps, cards, icards, iconSvg, vsd, c } from './_rds-chung.mjs';

export const deck = {
  key: 'rds-08-1',
  code: 'RDS 8.1',
  title: 'Pub/Sub: fire and forget, and what that costs',
  sub: 'PUBLISH · SUBSCRIBE · at-most-once · subscriber mode · sharded Pub/Sub',
};

/* SVG 1: Ẩn dụ đài phát thanh trực tiếp (Slide 3). 1110 × 278 */
const radioSvg = () => `<svg viewBox="0 0 1110 278" width="1110" height="278" font-family="Arial">
  <defs>
    <marker id="arO" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#2f7d4f"/></marker>
    <marker id="arR" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#c0392b"/></marker>
  </defs>
  <!-- Publisher / Radio Tower -->
  <rect x="10" y="54" width="290" height="170" rx="14" fill="#fff7ef" stroke="#e08a1e" stroke-width="3"/>
  <path d="M155,82 L134,132 L176,132 Z" fill="none" stroke="#b85a2b" stroke-width="3"/>
  <line x1="155" y1="82" x2="155" y2="132" stroke="#b85a2b" stroke-width="2.5"/>
  <circle cx="155" cy="76" r="6" fill="#e08a1e"/>
  <path d="M138,66 Q128,76 138,86 M172,66 Q182,76 172,86" fill="none" stroke="#e08a1e" stroke-width="2.5" stroke-linecap="round"/>
  <path d="M126,58 Q112,76 126,94 M184,58 Q198,76 184,94" fill="none" stroke="#e08a1e" stroke-width="2" stroke-linecap="round" opacity=".65"/>
  <text x="155" y="164" text-anchor="middle" font-size="22" font-weight="800" fill="#b85a2b">Publisher (Radio)</text>
  <text x="155" y="192" text-anchor="middle" font-size="16" font-family="Menlo,monospace" fill="#404040">PUBLISH news:tech</text>
  <text x="155" y="213" text-anchor="middle" font-size="16" fill="#666">"Redis 8 released"</text>

  <!-- Channel hub -->
  <rect x="360" y="94" width="230" height="90" rx="12" fill="#eef4fa" stroke="#336791" stroke-width="3"/>
  <text x="475" y="132" text-anchor="middle" font-size="20" font-weight="800" fill="#245077">news:tech</text>
  <text x="475" y="160" text-anchor="middle" font-size="16" fill="#555">no storage · live only</text>
  <line x1="302" y1="139" x2="354" y2="139" stroke="#2f7d4f" stroke-width="3.5" marker-end="url(#arO)"/>

  <!-- Three listeners -->
  <line x1="592" y1="115" x2="682" y2="48" stroke="#2f7d4f" stroke-width="3" marker-end="url(#arO)"/>
  <line x1="592" y1="139" x2="682" y2="139" stroke="#2f7d4f" stroke-width="3" marker-end="url(#arO)"/>
  <line x1="592" y1="163" x2="682" y2="230" stroke="#c0392b" stroke-width="2.5" stroke-dasharray="7 5" marker-end="url(#arR)"/>

  <rect x="690" y="10" width="410" height="74" rx="12" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="712" y="42" font-size="20" font-weight="800" fill="#1f6b40">Listener A (tuned in NOW)</text>
  <text x="712" y="68" font-size="17" fill="#404040">Gets "Redis 8 released" immediately</text>

  <rect x="690" y="102" width="410" height="74" rx="12" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="712" y="134" font-size="20" font-weight="800" fill="#1f6b40">Listener B (tuned in NOW)</text>
  <text x="712" y="160" font-size="17" fill="#404040">Gets the exact same copy (fan-out)</text>

  <rect x="690" y="194" width="410" height="74" rx="12" fill="#fdf0ee" stroke="#c0392b" stroke-width="2.5" stroke-dasharray="8 5"/>
  <text x="712" y="226" font-size="20" font-weight="800" fill="#b0281a">Listener C (joins 1 ms later)</text>
  <text x="712" y="252" font-size="17" fill="#7a261e">Hears silence — gone forever, no replay</text>
</svg>`;

/* SVG 2: Keyspace vs Pub/Sub — hai thế giới trên một kết nối (Slide 6). 1110 × 192 */
const twoWorldsSvg = () => `<svg viewBox="0 0 1110 192" width="1110" height="192" font-family="Arial">
  <defs>
    <marker id="arB" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#336791"/></marker>
    <marker id="arE" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#b85a2b"/></marker>
  </defs>
  <!-- Client -->
  <rect x="8" y="54" width="190" height="84" rx="12" fill="#f5f5f5" stroke="#555" stroke-width="2.5"/>
  <text x="103" y="90" text-anchor="middle" font-size="20" font-weight="800" fill="#333">Redis Client</text>
  <text x="103" y="118" text-anchor="middle" font-size="16" fill="#666">TCP port 6379</text>

  <!-- Server outer box -->
  <rect x="275" y="6" width="827" height="180" rx="14" fill="#fafafa" stroke="#8a8a8a" stroke-width="2" stroke-dasharray="6 4"/>
  <text x="295" y="30" font-size="16" font-weight="800" fill="#666">REDIS SERVER — ONE PROCESS, TWO SEPARATE MECHANISMS</text>

  <!-- Keyspace -->
  <rect x="295" y="44" width="380" height="110" rx="12" fill="#eef4fa" stroke="#336791" stroke-width="3"/>
  <text x="485" y="75" text-anchor="middle" font-size="22" font-weight="800" fill="#245077">Keyspace (DB 0 … 15)</text>
  <text x="485" y="104" text-anchor="middle" font-size="17" fill="#333">Strings, Hashes, Sets, Streams</text>
  <text x="485" y="132" text-anchor="middle" font-size="16" fill="#555">DBSIZE · RDB · FLUSHDB · maxmemory</text>

  <!-- Divider -->
  <line x1="695" y1="50" x2="695" y2="148" stroke="#bfbfbf" stroke-width="2.5" stroke-dasharray="5 5"/>

  <!-- Pub/Sub -->
  <rect x="715" y="44" width="370" height="110" rx="12" fill="#fff7ef" stroke="#e08a1e" stroke-width="3"/>
  <text x="900" y="75" text-anchor="middle" font-size="22" font-weight="800" fill="#b85a2b">Pub/Sub Engine</text>
  <text x="900" y="104" text-anchor="middle" font-size="17" fill="#333">Live channel &amp; pattern tables</text>
  <text x="900" y="132" text-anchor="middle" font-size="16" fill="#555">Not keys · zero persistence · no TTL</text>

  <!-- Arrows -->
  <line x1="200" y1="84" x2="290" y2="84" stroke="#336791" stroke-width="3" marker-end="url(#arB)"/>
  <path d="M200,110 L240,110 L240,174 L900,174 L900,158" fill="none" stroke="#b85a2b" stroke-width="3" marker-end="url(#arE)"/>
</svg>`;

/* SVG 3: Dòng thời gian mất tin khi restart 4 giây (Slide 7). 1110 × 250 */
const lostTimelineSvg = () => `<svg viewBox="0 0 1110 250" width="1110" height="250" font-family="Arial">
  <defs>
    <marker id="arG" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#2f7d4f"/></marker>
    <marker id="arX" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#c0392b"/></marker>
  </defs>
  <!-- Labels left -->
  <text x="10" y="54" font-size="20" font-weight="800" fill="#245077">Publisher</text>
  <text x="10" y="186" font-size="20" font-weight="800" fill="#1f6b40">Subscriber</text>

  <!-- Publisher timeline -->
  <line x1="150" y1="48" x2="1080" y2="48" stroke="#336791" stroke-width="4"/>
  <!-- Subscriber timeline: connected -> gap -> connected -->
  <line x1="150" y1="180" x2="395" y2="180" stroke="#2f7d4f" stroke-width="5"/>
  <rect x="395" y="142" width="370" height="76" rx="10" fill="#fdf0ee" stroke="#c0392b" stroke-width="2.5" stroke-dasharray="7 5"/>
  <text x="580" y="176" text-anchor="middle" font-size="19" font-weight="800" fill="#b0281a">4s deploy / restart / failover</text>
  <text x="580" y="202" text-anchor="middle" font-size="16" fill="#7a261e">disconnected — no ACK, no backlog</text>
  <line x1="765" y1="180" x2="1080" y2="180" stroke="#2f7d4f" stroke-width="5"/>

  <!-- Messages m1..m5 -->
  <!-- m1: x=260 OK -->
  <circle cx="260" cy="48" r="14" fill="#336791"/><text x="260" y="54" text-anchor="middle" font-size="16" font-weight="800" fill="#fff">1</text>
  <line x1="260" y1="64" x2="260" y2="162" stroke="#2f7d4f" stroke-width="3" marker-end="url(#arG)"/>
  <text x="260" y="216" text-anchor="middle" font-size="18" font-weight="800" fill="#1f6b40">✓ received</text>

  <!-- m2: x=495 LOST -->
  <circle cx="495" cy="48" r="14" fill="#c0392b"/><text x="495" y="54" text-anchor="middle" font-size="16" font-weight="800" fill="#fff">2</text>
  <line x1="495" y1="64" x2="495" y2="104" stroke="#c0392b" stroke-width="3" stroke-dasharray="5 4" marker-end="url(#arX)"/>
  <text x="495" y="130" text-anchor="middle" font-size="17" font-weight="800" fill="#c0392b">✗ gone</text>

  <!-- m3: x=665 LOST -->
  <circle cx="665" cy="48" r="14" fill="#c0392b"/><text x="665" y="54" text-anchor="middle" font-size="16" font-weight="800" fill="#fff">3</text>
  <line x1="665" y1="64" x2="665" y2="104" stroke="#c0392b" stroke-width="3" stroke-dasharray="5 4" marker-end="url(#arX)"/>
  <text x="665" y="130" text-anchor="middle" font-size="17" font-weight="800" fill="#c0392b">✗ gone</text>

  <!-- m4: x=855 OK -->
  <circle cx="855" cy="48" r="14" fill="#336791"/><text x="855" y="54" text-anchor="middle" font-size="16" font-weight="800" fill="#fff">4</text>
  <line x1="855" y1="64" x2="855" y2="162" stroke="#2f7d4f" stroke-width="3" marker-end="url(#arG)"/>
  <text x="855" y="216" text-anchor="middle" font-size="18" font-weight="800" fill="#1f6b40">✓ received</text>

  <!-- m5: x=1005 OK -->
  <circle cx="1005" cy="48" r="14" fill="#336791"/><text x="1005" y="54" text-anchor="middle" font-size="16" font-weight="800" fill="#fff">5</text>
  <line x1="1005" y1="64" x2="1005" y2="162" stroke="#2f7d4f" stroke-width="3" marker-end="url(#arG)"/>
  <text x="1005" y="216" text-anchor="middle" font-size="18" font-weight="800" fill="#1f6b40">✓ received</text>

  <text x="580" y="244" text-anchor="middle" font-size="17" fill="#666">Messages 2 and 3 vanished silently — neither publisher nor subscriber is ever notified.</text>
</svg>`;

/* SVG 4: Thước đo client-output-buffer-limit pubsub (Slide 8). 1110 × 150 */
const bufferSvg = () => `<svg viewBox="0 0 1110 150" width="1110" height="150" font-family="Arial">
  <text x="10" y="26" font-size="19" font-weight="800" fill="#245077">Per-subscriber output buffer</text>
  <text x="1100" y="26" text-anchor="end" font-size="17" font-family="Menlo,monospace" fill="#b85a2b">pubsub 32mb 8mb 60</text>
  <!-- Bar zones: 0..8MB green, 8..32MB orange, >32MB red -->
  <rect x="10" y="42" width="240" height="46" rx="6" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="130" y="72" text-anchor="middle" font-size="19" font-weight="800" fill="#1f6b40">0 – 8 MB: safe</text>

  <rect x="256" y="42" width="444" height="46" rx="6" fill="#fff7ef" stroke="#e08a1e" stroke-width="2.5"/>
  <text x="478" y="72" text-anchor="middle" font-size="19" font-weight="800" fill="#b85a2b">8 – 32 MB: soft limit (60 s timer)</text>

  <rect x="706" y="42" width="394" height="46" rx="6" fill="#fdf0ee" stroke="#c0392b" stroke-width="2.5"/>
  <text x="903" y="72" text-anchor="middle" font-size="19" font-weight="800" fill="#b0281a">&gt; 32 MB: HARD KILL</text>

  <!-- Markers -->
  <text x="253" y="116" text-anchor="middle" font-size="16" font-weight="700" fill="#b85a2b">8 MB (8,388,608 B)</text>
  <text x="253" y="138" text-anchor="middle" font-size="16" fill="#555">above for 60 s → closed</text>
  <text x="703" y="116" text-anchor="middle" font-size="16" font-weight="700" fill="#c0392b">32 MB (33,554,432 B)</text>
  <text x="703" y="138" text-anchor="middle" font-size="16" fill="#555">exceeded → closed instantly</text>
</svg>`;

/* SVG 5: Tách 2 socket khi dùng subscriber mode (Slide 10). 1110 × 162 */
const dualSocketSvg = () => `<svg viewBox="0 0 1110 162" width="1110" height="162" font-family="Arial">
  <defs>
    <marker id="arS1" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#2f7d4f"/></marker>
    <marker id="arS2" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#e08a1e"/></marker>
  </defs>
  <rect x="10" y="20" width="230" height="122" rx="14" fill="#eef4fa" stroke="#336791" stroke-width="3"/>
  <text x="125" y="72" text-anchor="middle" font-size="22" font-weight="800" fill="#245077">Your App</text>
  <text x="125" y="104" text-anchor="middle" font-size="17" fill="#555">Node / Java / Go</text>

  <rect x="870" y="20" width="230" height="122" rx="14" fill="#fff7ef" stroke="#b85a2b" stroke-width="3"/>
  <text x="985" y="72" text-anchor="middle" font-size="22" font-weight="800" fill="#b85a2b">Redis Server</text>
  <text x="985" y="104" text-anchor="middle" font-size="17" fill="#555">RESP2 (default)</text>

  <!-- Socket 1 -->
  <line x1="242" y1="50" x2="862" y2="50" stroke="#2f7d4f" stroke-width="3.5" marker-end="url(#arS1)"/>
  <rect x="310" y="22" width="490" height="52" rx="9" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2"/>
  <text x="555" y="46" text-anchor="middle" font-size="18" font-weight="800" fill="#1f6b40">Socket 1 · redis (normal commands)</text>
  <text x="555" y="66" text-anchor="middle" font-size="16" font-family="Menlo,monospace" fill="#404040">GET · SET · HGET · PUBLISH</text>

  <!-- Socket 2 -->
  <line x1="868" y1="116" x2="248" y2="116" stroke="#e08a1e" stroke-width="3.5" marker-end="url(#arS2)"/>
  <rect x="310" y="88" width="490" height="52" rx="9" fill="#fff7ef" stroke="#e08a1e" stroke-width="2"/>
  <text x="555" y="112" text-anchor="middle" font-size="18" font-weight="800" fill="#b85a2b">Socket 2 · redis.duplicate() (subscriber)</text>
  <text x="555" y="132" text-anchor="middle" font-size="16" font-family="Menlo,monospace" fill="#404040">(P|S)SUBSCRIBE · UNSUBSCRIBE · PING</text>
</svg>`;

/* SVG 6: Classic Cluster broadcast vs Sharded Pub/Sub (Slide 11). 1110 × 312 */
const clusterSvg = () => `<svg viewBox="0 0 1110 312" width="1110" height="312" font-family="Arial">
  <defs>
    <marker id="clR" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#c0392b"/></marker>
    <marker id="clG" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#2f7d4f"/></marker>
  </defs>
  <!-- Left: Classic -->
  <rect x="6" y="6" width="538" height="300" rx="14" fill="#fdf0ee" stroke="#e3a59c" stroke-width="2.5"/>
  <text x="275" y="38" text-anchor="middle" font-size="22" font-weight="800" fill="#b0281a">Classic PUBLISH in Cluster</text>
  <text x="275" y="64" text-anchor="middle" font-size="17" fill="#666">broadcasts to EVERY node over the cluster bus</text>

  <!-- Publisher left -->
  <rect x="28" y="128" width="128" height="56" rx="9" fill="#fff" stroke="#b0281a" stroke-width="2"/>
  <text x="92" y="153" text-anchor="middle" font-size="17" font-weight="800" fill="#b0281a">PUBLISH</text>
  <text x="92" y="174" text-anchor="middle" font-size="16" font-family="Menlo,monospace" fill="#555">global</text>

  <!-- 3 Nodes left -->
  <rect x="210" y="126" width="116" height="60" rx="10" fill="#fff" stroke="#c0392b" stroke-width="2.5"/>
  <text x="268" y="162" text-anchor="middle" font-size="19" font-weight="800" fill="#b0281a">Node 1</text>

  <rect x="396" y="84" width="126" height="60" rx="10" fill="#fff" stroke="#c0392b" stroke-width="2.5"/>
  <text x="459" y="120" text-anchor="middle" font-size="19" font-weight="800" fill="#b0281a">Node 2</text>

  <rect x="396" y="172" width="126" height="60" rx="10" fill="#fff" stroke="#c0392b" stroke-width="2.5"/>
  <text x="459" y="208" text-anchor="middle" font-size="19" font-weight="800" fill="#b0281a">Node 3</text>

  <line x1="158" y1="156" x2="204" y2="156" stroke="#c0392b" stroke-width="3" marker-end="url(#clR)"/>
  <line x1="328" y1="142" x2="390" y2="118" stroke="#c0392b" stroke-width="3" marker-end="url(#clR)"/>
  <line x1="328" y1="170" x2="390" y2="196" stroke="#c0392b" stroke-width="3" marker-end="url(#clR)"/>
  <text x="275" y="284" text-anchor="middle" font-size="17" font-weight="700" fill="#b0281a">Traffic grows WITH node count — worse as you scale</text>

  <!-- Right: Sharded 7.0+ -->
  <rect x="566" y="6" width="538" height="300" rx="14" fill="#f1f9f4" stroke="#9fd0b2" stroke-width="2.5"/>
  <text x="835" y="38" text-anchor="middle" font-size="22" font-weight="800" fill="#1f6b40">Sharded SPUBLISH (Redis 7.0+)</text>
  <text x="835" y="64" text-anchor="middle" font-size="17" fill="#666">channel name hashed to one slot like a key</text>

  <!-- Publisher right -->
  <rect x="588" y="137" width="154" height="64" rx="9" fill="#fff" stroke="#2f7d4f" stroke-width="2"/>
  <text x="665" y="163" text-anchor="middle" font-size="17" font-weight="800" fill="#1f6b40">SPUBLISH</text>
  <text x="665" y="187" text-anchor="middle" font-size="16" font-family="Menlo,monospace" fill="#555">orders:shard1</text>

  <!-- 3 Nodes right -->
  <rect x="816" y="84" width="262" height="48" rx="10" fill="#fff" stroke="#bfbfbf" stroke-width="2" stroke-dasharray="5 4"/>
  <text x="947" y="114" text-anchor="middle" font-size="17" fill="#888">Node 1 (untouched)</text>

  <rect x="816" y="142" width="262" height="54" rx="10" fill="#e1f5e8" stroke="#2f7d4f" stroke-width="3"/>
  <text x="947" y="175" text-anchor="middle" font-size="19" font-weight="800" fill="#1f6b40">Node 2 · slot owner ✓</text>

  <rect x="816" y="206" width="262" height="48" rx="10" fill="#fff" stroke="#bfbfbf" stroke-width="2" stroke-dasharray="5 4"/>
  <text x="947" y="236" text-anchor="middle" font-size="17" fill="#888">Node 3 (untouched)</text>

  <line x1="744" y1="169" x2="810" y2="169" stroke="#2f7d4f" stroke-width="3.5" marker-end="url(#clG)"/>
  <text x="835" y="284" text-anchor="middle" font-size="17" font-weight="700" fill="#1f6b40">No broadcast — throughput scales WITH the cluster</text>
</svg>`;

/* SVG 7: WebSocket fan-out qua nhiều app server (Slide 14). 1110 × 306 */
const wsFanoutSvg = () => `<svg viewBox="0 0 1110 306" width="1110" height="306" font-family="Arial">
  <defs>
    <marker id="wsO" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#b85a2b"/></marker>
    <marker id="wsG" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#2f7d4f"/></marker>
  </defs>
  <!-- Sender -->
  <rect x="10" y="28" width="180" height="72" rx="12" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <text x="100" y="60" text-anchor="middle" font-size="19" font-weight="800" fill="#245077">User A</text>
  <text x="100" y="84" text-anchor="middle" font-size="16" fill="#555">sends chat msg</text>

  <!-- App Server 1 -->
  <rect x="245" y="22" width="215" height="84" rx="12" fill="#fff7ef" stroke="#e08a1e" stroke-width="2.5"/>
  <text x="352" y="54" text-anchor="middle" font-size="20" font-weight="800" fill="#b85a2b">App Server 1</text>
  <text x="352" y="82" text-anchor="middle" font-size="16" font-family="Menlo,monospace" fill="#555">PUBLISH room:42</text>
  <line x1="192" y1="64" x2="239" y2="64" stroke="#b85a2b" stroke-width="3" marker-end="url(#wsO)"/>

  <!-- Redis Pub/Sub -->
  <rect x="520" y="96" width="215" height="106" rx="14" fill="#336791"/>
  <text x="627" y="138" text-anchor="middle" font-size="22" font-weight="800" fill="#fff">Redis Pub/Sub</text>
  <text x="627" y="168" text-anchor="middle" font-size="17" font-family="Menlo,monospace" fill="#dbe7f3">channel room:42</text>
  <line x1="462" y1="78" x2="516" y2="124" stroke="#b85a2b" stroke-width="3" marker-end="url(#wsO)"/>

  <!-- Subscribed App Servers on right -->
  <rect x="795" y="14" width="305" height="74" rx="12" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="947" y="45" text-anchor="middle" font-size="19" font-weight="800" fill="#1f6b40">App Server 1 (local WS)</text>
  <text x="947" y="71" text-anchor="middle" font-size="16" fill="#404040">pushes to User A &amp; local peers</text>

  <rect x="795" y="112" width="305" height="74" rx="12" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="947" y="143" text-anchor="middle" font-size="19" font-weight="800" fill="#1f6b40">App Server 2 (local WS)</text>
  <text x="947" y="169" text-anchor="middle" font-size="16" fill="#404040">pushes to User B in room:42</text>

  <rect x="795" y="210" width="305" height="74" rx="12" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="947" y="241" text-anchor="middle" font-size="19" font-weight="800" fill="#1f6b40">App Server 3 (local WS)</text>
  <text x="947" y="267" text-anchor="middle" font-size="16" fill="#404040">pushes to User C in room:42</text>

  <line x1="737" y1="126" x2="789" y2="56" stroke="#2f7d4f" stroke-width="3" marker-end="url(#wsG)"/>
  <line x1="737" y1="149" x2="789" y2="149" stroke="#2f7d4f" stroke-width="3" marker-end="url(#wsG)"/>
  <line x1="737" y1="172" x2="789" y2="244" stroke="#2f7d4f" stroke-width="3" marker-end="url(#wsG)"/>

  <!-- Offline user note bottom-left -->
  <rect x="10" y="198" width="450" height="86" rx="12" fill="#fafafa" stroke="#bfbfbf" stroke-width="2" stroke-dasharray="6 4"/>
  <text x="26" y="232" font-size="18" font-weight="800" fill="#555">User D (offline right now)</text>
  <text x="26" y="262" font-size="16" fill="#666">Misses live push — loads history from DB later</text>
</svg>`;

/* Icon nét mảnh dùng với icards */
const icHash = iconSvg('<line x1="4" y1="9" x2="20" y2="9"/><line x1="4" y1="15" x2="20" y2="15"/><line x1="10" y1="3" x2="8" y2="21"/><line x1="16" y1="3" x2="14" y2="21"/>', '#336791');
const icWind = iconSvg('<path d="M9.59 4.59A2 2 0 1 1 11 8H2m10.59 11.41A2 2 0 1 0 14 16H2m15.73-8.27A2.5 2.5 0 1 1 19.5 12H2"/>', '#2f7d4f');
const icStar = iconSvg('<polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/>', '#e08a1e');
const icEye = iconSvg('<path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/>', '#b85a2b');

const icDup = iconSvg('<rect x="8" y="8" width="12" height="12" rx="2"/><path d="M4 16V6a2 2 0 0 1 2-2h10"/>', '#c0392b');
const icPower = iconSvg('<path d="M18.36 6.64a9 9 0 1 1-12.73 0"/><line x1="12" y1="2" x2="12" y2="12"/>', '#c0392b');
const icAlert = iconSvg('<circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/>', '#c0392b');
const icDrop = iconSvg('<path d="M12 2.69l5.66 5.66a8 8 0 1 1-11.31 0z"/><line x1="4" y1="20" x2="20" y2="4"/>', '#c0392b');

export const slides = lamDeck({ chuong: 'Chapter 8 — Pub/Sub and Streams', bai: '8.1' }, [
  /* 1 · Cover */
  {
    cover: true,
    t: 'Pub/Sub: fire and forget,<br>and what that costs',
    sub: 'The 6-command API · at-most-once delivery · subscriber mode ·<br>sharded Pub/Sub (7.0+) · hints vs real work',
  },

  /* 2 · Learning goals (with visual numbered steps) */
  {
    t: 'What you will get from this lesson',
    giua: true,
    body: `
<p style="margin:0">Redis Pub/Sub is the simplest messaging system you will ever use — and the easiest to misuse if you treat it like a durable queue. By the end of this lesson you will:</p>
${steps([
  `Use the <b>6-command Pub/Sub API</b> (${c('SUBSCRIBE')}, ${c('UNSUBSCRIBE')}, ${c('PSUBSCRIBE')}, ${c('PUNSUBSCRIBE')}, ${c('PUBLISH')}, ${c('PUBSUB')}) and know why channels are not keys`,
  `Explain <b>at-most-once</b> delivery — and why disconnects, restarts, and slow consumers lose messages silently`,
  `Avoid the <b>#1 Pub/Sub bug</b>: subscriber mode locking your RESP2 connection (fix: ${c('redis.duplicate()')})`,
  `Compare classic Cluster broadcast with <b>Sharded Pub/Sub</b> (${c('SPUBLISH')} / ${c('SSUBSCRIBE')}, Redis 7.0+)`,
  `Decide in 5 seconds when Pub/Sub is right (<b>hints</b>) vs when you must use <b>Streams</b> (<b>work</b>)`,
])}
${box('Design, not a bug', 'Publish to a channel → everyone listening right now gets it, and nobody else ever will. Fire-and-forget is the design; forgetting that is how messages vanish.', 'lam')}`,
  },

  /* 3 · Everyday example first (SVG #1) */
  {
    t: 'Everyday example first: a live radio broadcast',
    body: `
${radioSvg()}
<p style="font-size:23px;margin:0">Redis Pub/Sub works like an <b>FM radio station</b>: turn your radio on while the anchor is speaking and you hear every word. Turn it on one second late and the broadcast is already gone into thin air.</p>
${two(
  box('Why it is fast', 'Zero disk writes, zero queues to manage — Redis simply writes bytes straight to connected sockets.', 'xanh'),
  box('What it costs', '<b>No DVR, no replay, no receipt.</b> If nobody is listening, the words disappear without an error.', 'do2'),
)}`,
  },

  /* 4 · The whole API in six commands (real code + real output) */
  {
    t: 'The whole API in six commands',
    body: `
${two(
  cot(
    redisCli(`# Terminal 1 — subscriber
redis-cli SUBSCRIBE news:tech`, { sm: true }),
    term(`Reading messages... (press Ctrl-C to quit)
1) "subscribe"
2) "news:tech"
3) (integer) 1
1) "message"
2) "news:tech"
3) "Redis 8 released"`, { sm: true, hl: [5, 7], title: 'Terminal 1 · subscriber' }),
  ),
  cot(
    redisCli(`# Terminal 2 — publisher
redis-cli PUBLISH news:tech "Redis 8 released"
redis-cli PUBLISH news:sport "nobody is listening"
redis-cli PUBSUB CHANNELS
redis-cli PUBSUB NUMSUB news:tech news:sport`, { sm: true }),
    term(`(integer) 1
(integer) 0
1) "news:tech"
1) "news:tech"
2) (integer) 1
3) "news:sport"
4) (integer) 0`, { sm: true, hl: [1, 2], title: 'Terminal 2 · publisher' }),
  ),
)}
${box('Read those two integers', `${c('PUBLISH')} returned <b>1</b> on ${c('news:tech')} (one socket written to) and <b>0</b> on ${c('news:sport')} (nobody listening — the message vanished with no error).`, 'lam')}`,
  },

  /* 5 · Five facts about channels and PUBLISH (icards + box) */
  {
    t: 'Five facts about channels and PUBLISH',
    body: `
${icards([
  [icHash, `${c('PUBLISH')} returns a count`, `Not a delivery confirmation — only how many sockets were <b>written to</b>. Returning <b>0</b> means the message is gone.`],
  [icWind, 'Channels are never created', `There is no registry. Publishing to an empty channel is a free no-op; subscribing to a quiet channel costs nothing.`],
  [icStar, `${c('PSUBSCRIBE')} glob patterns`, `${c('PSUBSCRIBE news:*')} matches everything under ${c('news:')}. Every publish checks <b>every pattern</b> — 1,000 patterns = real CPU.`],
  [icEye, `${c('PUBSUB')} introspects live`, `${c('CHANNELS')}, ${c('NUMSUB')}, ${c('NUMPAT')}, and ${c('SHARDCHANNELS')} / ${c('SHARDNUMSUB')} answer one incident question: "is anything listening?"`],
], 2, { fs: 19 })}
${box('Fact 5 — Not part of the keyspace', `Channels are <b>not keys</b>: absent from ${c('DBSIZE')}, never saved to RDB, untouched by ${c('SELECT')} or ${c('FLUSHDB')}, and never evicted by ${c('maxmemory')}.`, 'lam')}`,
  },

  /* 6 · Keyspace vs Pub/Sub (SVG #2 + bang table) */
  {
    t: 'Keyspace vs Pub/Sub: two worlds on one socket',
    body: `
${twoWorldsSvg()}
${bang(
  ['Aspect', 'Keys (SET, HSET, XADD)', 'Pub/Sub channels'],
  [
    ['Stored &amp; persisted', 'Yes — lives in RAM, saved to RDB / AOF', 'No — exists only for the instant of fan-out'],
    ['Counted / wiped by', `${c('DBSIZE')}, ${c('KEYS')}, ${c('FLUSHDB')}`, 'Completely invisible to key commands'],
    ['Database isolation', `Scoped to ${c('SELECT 0..15')}`, 'Global across DBs on the server'],
    ['Memory pressure', `Subject to ${c('maxmemory')} eviction`, `Protected by ${c('client-output-buffer-limit')}`],
  ],
  { crit: true, co: 19 },
)}`,
  },

  /* 7 · At-most-once at 3am (SVG #3 + cards) */
  {
    t: 'At-most-once: what happens at 3am',
    body: `
${lostTimelineSvg()}
${cards([
  ['Nothing stored, ever', 'No buffer, no backlog, no replay. Connect <b>1 ms late</b> and no Redis command can recover what you missed.'],
  ['Restarts lose in-flight', 'Your consumer redeploys for 4 seconds — or Redis fails over. Every message published in that window is gone.'],
  ['At-most-once ceiling', 'Not "usually delivered". Every failure mode lands under at-most-once. If losing a message matters → use <b>Streams</b>.'],
], 3)}`,
  },

  /* 8 · Slow subscribers & output buffer limit (SVG #4 + runRedis real output) */
  {
    t: 'Slow subscribers are disconnected',
    body: `
${bufferSvg()}
${runRedis(
  `redis-cli CONFIG GET client-output-buffer-limit
redis-cli INFO clients | grep -E "connected_clients|pubsub"
redis-cli INFO stats | grep -E "pubsub_channels|pubsub_patterns"`,
  `1) "client-output-buffer-limit"
2) "normal 0 0 0 slave 268435456 67108864 60 pubsub 33554432 8388608 60"
connected_clients:52
pubsub_clients:11
total_net_output_bytes:88410233
pubsub_channels:7
pubsub_patterns:2`,
  { sm: true, hlOut: [2, 4, 6, 7] },
)}`,
  },

  /* 9 · Subscriber mode (real code + real output) */
  {
    t: 'Subscriber mode: the connection changes personality',
    body: `
${runRedis(
  `redis-cli <<'EOF'
SUBSCRIBE ch
GET somekey
PING
EOF`,
  `1) "subscribe"
2) "ch"
3) (integer) 1
(error) ERR Can't execute 'get': only (P|S)SUBSCRIBE / (P|S)UNSUBSCRIBE /
        PING / QUIT / RESET are allowed in this context
1) "pong"
2) ""`,
  { sm: true, hl: [3], hlOut: [4, 5] },
)}
<p style="font-size:22px;margin:0">Under <b>RESP2</b> (still the default for most clients), subscribing switches the socket into listener-only mode. Calling ${c('subscribe()')} on your shared app client makes unrelated ${c('GET')} handlers throw errors across the app.</p>
${box('What about RESP3?', 'RESP3 lifts this rule (push messages are a separate protocol type), but do not rely on it unless you explicitly enabled RESP3 and verified client support (Lesson 1.3).', 'lam')}`,
  },

  /* 10 · Fixing subscriber mode: redis.duplicate() (vsd + SVG #5) */
  {
    t: 'The #1 Pub/Sub bug — and the one-line fix',
    body: `
${vsd(
  ts(`// Shared client for everything
await redis.subscribe('ch', onMsg);

// Unrelated HTTP handler elsewhere:
const v = await redis.get('somekey');
// -> ERR Can't execute 'get'...`, { sm: true, hl: [2, 5] }),
  ts(`// Dedicated socket for Pub/Sub
const sub = redis.duplicate();
await sub.connect();
await sub.subscribe('ch', onMsg);
const v = await redis.get('somekey'); // OK`, { sm: true, hl: [2] }),
  '✗ Wrong — subscribe on the main client',
  '✓ Right — duplicate() a second connection',
)}
${dualSocketSvg()}
${box('Why every library example opens two connections', `Under RESP2, a subscribed connection belongs exclusively to Pub/Sub — keep ${c('redis')} for normal commands and ${c('redis.duplicate()')} for listening.`, 'lam')}`,
  },

  /* 11 · Pub/Sub in Cluster (SVG #6 + two boxes) */
  {
    t: 'Pub/Sub in Cluster, and the Redis 7.0 fix',
    body: `
${clusterSvg()}
${two(
  box('Cluster-aware routing', 'With Sharded Pub/Sub, a subscriber must connect to the node owning the channel’s hash slot — cluster-aware clients handle this automatically.', 'lam'),
  box('Replicas receive publishes too', 'A client subscribed to a replica gets messages published to the primary — handy for read fan-out, surprising if you assumed replicas were read-only.', ''),
)}`,
  },

  /* 12 · Sharded Pub/Sub in action (runRedis + bang) */
  {
    t: 'Sharded Pub/Sub in action (Redis 7.0+)',
    body: `
${runRedis(
  `# Classic pub/sub in Cluster: a PUBLISH is broadcast to EVERY node
redis-cli -c -p 7000 PUBLISH global "hello"
# Sharded pub/sub (7.0+): the channel is hashed to a slot like a key
redis-cli -c -p 7000 SSUBSCRIBE orders:shard1 &
redis-cli -c -p 7001 SPUBLISH orders:shard1 "job:88"
redis-cli -p 7000 PUBSUB SHARDCHANNELS`,
  `(integer) 3
1) "ssubscribe"
2) "orders:shard1"
3) (integer) 1
(integer) 1
1) "orders:shard1"`,
  { sm: true, hl: [4, 5], hlOut: [1, 5, 6] },
)}
${bang(
  ['Mode', 'Commands', 'Cluster routing', 'Introspection'],
  [
    ['Classic', `${c('PUBLISH')} / ${c('SUBSCRIBE')}`, 'Broadcast to every node', `${c('PUBSUB CHANNELS')}`],
    ['Sharded (7.0+)', `${c('SPUBLISH')} / ${c('SSUBSCRIBE')}`, 'Hashed to 1 slot owner', `${c('PUBSUB SHARDCHANNELS')}`],
  ],
  { crit: true, co: 18 },
)}`,
  },

  /* 13 · What Pub/Sub is genuinely good at (real TypeScript code + box) */
  {
    t: 'What Pub/Sub is genuinely good at',
    body: `
${ts(`// 1 · Cache invalidation across app instances (Lesson 6.2)
await redis.publish('cache:invalidate', 'product:4201');

// 2 · Config reload without a deploy (Lesson 5.5)
await sub.pSubscribe('__keyspace@0__:config:app', () => loadConfig());

// 3 · WebSocket fan-out: one Redis channel per room, N app servers
await sub.subscribe(\`room:\${roomId}\`, (msg) => broadcastToLocalSockets(roomId, msg));

// 4 · Live dashboards and presence — where a dropped tick is invisible
await redis.publish('metrics:tick', JSON.stringify({ rps, p99 }));`, { sm: false })}
${box('The common thread: every message is a HINT, not an instruction', 'A lost invalidation serves a stale value until its <b>TTL</b> (TTL is the real guarantee). A lost metric tick misses one chart dot. A user offline misses live chat pushes — exactly what they expect.', 'xanh')}`,
  },

  /* 14 · Architecture spotlight: WebSocket fan-out (SVG #7 + two boxes) */
  {
    t: 'How WebSocket fan-out uses Pub/Sub',
    body: `
${wsFanoutSvg()}
${two(
  box('Why Pub/Sub fits', 'Each app instance only knows its own local sockets. One channel per room links <b>N app servers</b> with sub-millisecond fan-out.', 'xanh'),
  box('Why loss is acceptable', 'Live delivery is only for users connected right now. Anyone offline fetches history from the database when they reconnect.', 'lam'),
)}`,
  },

  /* 15 · Pitfall: using Pub/Sub as a job queue (icards + box) */
  {
    t: 'Pitfall: using Pub/Sub as a job queue',
    body: `
${icards([
  [icDup, '1 · Every worker runs it', 'Pub/Sub fans out to <b>all</b> subscribers. Three workers means the job runs <b>three times</b> — no competing consumers.'],
  [icPower, '2 · Deploy drops jobs', 'A worker restarting or briefly disconnected misses every job published in that window, permanently and silently.'],
  [icAlert, '3 · No acknowledgement', 'If a worker receives a job and crashes mid-way, nothing detects it and nothing redelivers the job.'],
  [icDrop, '4 · No backlog on spikes', 'When publishing outpaces workers, jobs do not queue — the output buffer fills and Redis disconnects the worker.'],
], 2, { fs: 19 })}
${box('Do not patch around Pub/Sub', 'Adding worker hashing, a "seen" dedup set, and heartbeats produces a fragile copy of <b>Redis Streams (Lesson 8.2)</b> — which gives competing consumers, ACK, pending list, replay, and redelivery natively.', 'do2')}`,
  },

  /* 16 · Pub/Sub vs Redis Streams (bang + box) */
  {
    t: 'Pub/Sub vs Redis Streams: choosing the right tool',
    body: `
${bang(
  ['Dimension', 'Redis Pub/Sub (Lesson 8.1)', 'Redis Streams (Lesson 8.2)'],
  [
    ['Delivery model', 'At-most-once (fire and forget)', 'At-least-once with consumer groups'],
    ['Storage &amp; replay', 'None — vanishes immediately', 'Append-only log — replay from any ID'],
    ['Multiple workers', 'Fan-out (every worker gets every copy)', 'Competing consumers (each job once)'],
    ['Crash recovery', 'No ACK, no pending list', `${c('XACK')}, pending entries list, redelivery`],
    ['Right for', '<b>Hints</b>: cache invalidation, WS fan-out, ticks', '<b>Work</b>: job queues, orders, audit events'],
  ],
  { crit: true, co: 20, hl: [4] },
)}
${box('Five-second decision rule', 'Ask: <i>"If a consumer misses this message during a 4-second deploy, does anything break?"</i><br><b>No</b> (receiver can recover on its own) → <b>Pub/Sub</b>. &nbsp;<b>Yes</b> (the message <i>is</i> the work) → <b>Streams</b>.', 'xanh')}`,
  },

  /* 17 · Exercise: classify 6 use cases (bang + answer box) */
  {
    t: 'Exercise: Pub/Sub or Streams? Classify six cases',
    body: `
${bang(
  ['#', 'Use case', 'Think: hint or work?'],
  [
    ['1', 'Invalidate a product cache across 8 app servers (keys have a 5-min TTL)', 'TTL still guarantees freshness'],
    ['2', 'Charge a customer’s card after checkout completes', 'Cannot drop or run 3 times'],
    ['3', 'Broadcast "User is typing…" in a live chat room', 'Ephemeral live presence'],
    ['4', 'Send a welcome email after user registration', 'Must retry if worker restarts'],
    ['5', 'Push live RPS / p99 metrics to an ops dashboard every second', 'One missed dot is invisible'],
    ['6', 'Notify all web nodes to reload config from Redis', 'Node can also re-read on boot'],
  ],
  { crit: true, co: 18 },
)}
${box('Answer', '<b>Pub/Sub (hints):</b> <b>1, 3, 5, 6</b> — every receiver can recover or ignore a dropped message.<br><b>Streams (work):</b> <b>2, 4</b> — losing or duplicating a payment or email is a real bug.', 'xanh')}`,
  },

  /* 18 · Check yourself (3 questions + answers) */
  {
    t: 'Check yourself',
    to: true,
    giua: true,
    body: `
<ol>
<li>${c('PUBLISH news:sport "goal"')} returns ${c('(integer) 0')}. What happened to the message, and can it be recovered 1 s later?</li>
<li>Why does calling ${c('subscribe()')} on your main RESP2 client break unrelated ${c('GET')} calls — and what is the fix?</li>
<li>Why does classic ${c('PUBLISH')} scale poorly in Redis Cluster, and how does Redis 7.0 fix it?</li>
</ol>
${box('Answers', `1) Nobody was listening, so it vanished with no error — nothing is stored. 2) A subscribed RESP2 socket rejects normal commands — fix with ${c('const sub = redis.duplicate()')}. 3) Classic PUBLISH broadcasts to every node; ${c('SPUBLISH')} / ${c('SSUBSCRIBE')} hash the channel to one slot owner.`, 'xanh')}`,
  },

  /* 19 · Summary & next */
  {
    t: 'Summary',
    giua: true,
    body: `
<ul>
<li><b>At-most-once by construction</b>: nothing is stored; restarts, failovers, and slow-consumer disconnects drop messages silently</li>
<li>${c('PUBLISH')} returning <b>0</b> means nobody was listening and the message is simply gone</li>
<li><b>Dedicated socket</b>: under RESP2, always subscribe on ${c('redis.duplicate()')} so normal commands keep working</li>
<li>In Cluster, prefer <b>Sharded Pub/Sub</b> (${c('SPUBLISH')} / ${c('SSUBSCRIBE')}, 7.0+) to avoid cluster-wide broadcasts</li>
<li>Use Pub/Sub for <b>recoverable hints</b>; the moment the message <i>is</i> the work, move to <b>Streams (Lesson 8.2)</b></li>
</ul>
${two(
  box('Practice on Code Lab', 'WebSocket fan-out, subscriber-mode fix, reconnect loss proof, 6-case classifier.<br>→ <b>cuongthai.com/code-lab</b>', 'lam'),
  box('Next &amp; connected', 'Next: <b>8.2 — Redis Streams</b> (groups, ACK, replay).<br>Connected: <b>Node.js 12.5</b> — the message that vanished.', 'xanh'),
)}`,
  },
]);
