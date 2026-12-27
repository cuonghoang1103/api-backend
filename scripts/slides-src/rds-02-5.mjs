/**
 * rds-02-5 — Redis · Chapter 2 · Lesson 2.5 "Databases, and the rest of the key commands"
 * Nguồn: ngu-canh/bai-web.html (Chapter 2 · Lesson 2.5). Mọi lệnh và output đều lấy nguyên từ bài web.
 */
import {
  lamDeck, runRedis,
  bang, two, box, steps, cards, icards, iconSvg, flow, vsd, c,
} from './_rds-chung.mjs';

export const deck = {
  key: 'rds-02-5',
  code: 'RDS 2.5',
  title: 'Databases, and the rest of the key commands',
  sub: '16 numbered databases · COPY/RENAME/MOVE · DUMP/RESTORE/MIGRATE · OBJECT & --bigkeys',
};

/* SVG 1 — Ví dụ đời thường: 16 cửa đánh số mở vào CÙNG một căn phòng (1 process, 1 thread, 1 RAM, 1 AOF). */
const svgRooms = () => `<svg viewBox="0 0 1110 295" width="1110" height="295" font-family="Arial">
  <defs>
    <marker id="ar1" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto">
      <path d="M0,0 L10,5 L0,10 z" fill="#c0392b"/>
    </marker>
  </defs>
  <!-- Outer container: One Redis Instance -->
  <rect x="10" y="10" width="1090" height="275" rx="14" fill="#fafafa" stroke="#336791" stroke-width="3"/>
  <text x="555" y="40" text-anchor="middle" font-size="22" font-weight="800" fill="#245077">One Redis Process (one server, one thread, one memory limit)</text>

  <!-- Top row: numbered doors db0 .. db15 -->
  <rect x="40" y="56" width="150" height="58" rx="10" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <text x="115" y="82" text-anchor="middle" font-size="20" font-weight="800" fill="#245077">db0</text>
  <text x="115" y="104" text-anchor="middle" font-size="16" fill="#555">default</text>

  <rect x="215" y="56" width="150" height="58" rx="10" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <text x="290" y="82" text-anchor="middle" font-size="20" font-weight="800" fill="#245077">db1</text>
  <text x="290" y="104" text-anchor="middle" font-size="16" fill="#555">keyspace 1</text>

  <rect x="390" y="56" width="150" height="58" rx="10" fill="#fdf0ee" stroke="#c0392b" stroke-width="3"/>
  <text x="465" y="82" text-anchor="middle" font-size="20" font-weight="800" fill="#b0281a">db3</text>
  <text x="465" y="104" text-anchor="middle" font-size="16" fill="#a52a1d">runaway app!</text>

  <rect x="565" y="56" width="175" height="58" rx="10" fill="#f5f5f5" stroke="#999" stroke-width="2" stroke-dasharray="6 4"/>
  <text x="652" y="92" text-anchor="middle" font-size="19" font-weight="700" fill="#666">db4 … db15</text>

  <!-- Callout arrow from db3 down to shared floor -->
  <line x1="465" y1="116" x2="465" y2="152" stroke="#c0392b" stroke-width="3.5" marker-end="url(#ar1)"/>
  <text x="775" y="80" font-size="18" font-weight="800" fill="#c0392b">Slow cmd in db3 blocks db0</text>
  <text x="775" y="104" font-size="17" fill="#555">Bloat in db3 evicts keys in db0</text>

  <!-- Shared resources floor -->
  <rect x="40" y="158" width="1030" height="106" rx="12" fill="#fff7ef" stroke="#e08a1e" stroke-width="2.5"/>
  <text x="555" y="186" text-anchor="middle" font-size="19" font-weight="800" fill="#9a4a12">SHARED BY ALL 16 DATABASES — ZERO ISOLATION</text>

  <rect x="65" y="200" width="225" height="48" rx="8" fill="#fff" stroke="#e08a1e" stroke-width="2"/>
  <text x="177" y="230" text-anchor="middle" font-size="18" font-weight="700" fill="#333">1 Main Thread</text>

  <rect x="315" y="200" width="235" height="48" rx="8" fill="#fff" stroke="#e08a1e" stroke-width="2"/>
  <text x="432" y="230" text-anchor="middle" font-size="18" font-weight="700" fill="#333">1 maxmemory Limit</text>

  <rect x="575" y="200" width="225" height="48" rx="8" fill="#fff" stroke="#e08a1e" stroke-width="2"/>
  <text x="687" y="230" text-anchor="middle" font-size="18" font-weight="700" fill="#333">1 AOF Log</text>

  <rect x="825" y="200" width="225" height="48" rx="8" fill="#fff" stroke="#e08a1e" stroke-width="2"/>
  <text x="937" y="230" text-anchor="middle" font-size="18" font-weight="700" fill="#333">1 Replication Stream</text>
</svg>`;

/* SVG 2 — Bẫy SELECT là trạng thái theo kết nối trong connection pool. */
const svgPoolLeak = () => `<svg viewBox="0 0 1110 270" width="1110" height="270" font-family="Arial">
  <defs>
    <marker id="arO" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto">
      <path d="M0,0 L10,5 L0,10 z" fill="#b85a2b"/>
    </marker>
    <marker id="arR" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto">
      <path d="M0,0 L10,5 L0,10 z" fill="#c0392b"/>
    </marker>
  </defs>

  <!-- Step 1: Request A -->
  <rect x="10" y="18" width="315" height="232" rx="12" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <text x="167" y="50" text-anchor="middle" font-size="19" font-weight="800" fill="#245077">1. Req A borrows Conn #1</text>
  <rect x="34" y="68" width="267" height="42" rx="8" fill="#fff" stroke="#336791" stroke-width="2"/>
  <text x="167" y="95" text-anchor="middle" font-size="18" font-weight="700" fill="#245077" font-family="Menlo,monospace">SELECT 3</text>
  <rect x="34" y="122" width="267" height="42" rx="8" fill="#fff" stroke="#336791" stroke-width="2"/>
  <text x="167" y="149" text-anchor="middle" font-size="18" fill="#333" font-family="Menlo,monospace">SET job:9 "done"</text>
  <text x="167" y="198" text-anchor="middle" font-size="17" fill="#555">Returns Conn #1 to pool</text>
  <text x="167" y="224" text-anchor="middle" font-size="17" font-weight="700" fill="#c0392b">without SELECT 0!</text>

  <line x1="327" y1="134" x2="386" y2="134" stroke="#b85a2b" stroke-width="3.5" marker-end="url(#arO)"/>

  <!-- Step 2: Pool -->
  <rect x="394" y="18" width="310" height="232" rx="12" fill="#fff7ef" stroke="#e08a1e" stroke-width="2.5"/>
  <text x="549" y="50" text-anchor="middle" font-size="19" font-weight="800" fill="#9a4a12">2. Shared Connection Pool</text>
  <rect x="418" y="74" width="262" height="58" rx="9" fill="#fdf0ee" stroke="#c0392b" stroke-width="2.5"/>
  <text x="549" y="100" text-anchor="middle" font-size="19" font-weight="800" fill="#b0281a">Conn #1 → db3</text>
  <text x="549" y="122" text-anchor="middle" font-size="16" fill="#a52a1d">state stuck on db3!</text>
  <rect x="418" y="150" width="262" height="58" rx="9" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2"/>
  <text x="549" y="176" text-anchor="middle" font-size="19" font-weight="700" fill="#1f6b40">Conn #2 → db0</text>
  <text x="549" y="198" text-anchor="middle" font-size="16" fill="#555">still on default db0</text>

  <line x1="706" y1="103" x2="765" y2="103" stroke="#c0392b" stroke-width="3.5" marker-end="url(#arR)"/>

  <!-- Step 3: Request B -->
  <rect x="773" y="18" width="327" height="232" rx="12" fill="#fdf0ee" stroke="#c0392b" stroke-width="2.5"/>
  <text x="936" y="50" text-anchor="middle" font-size="19" font-weight="800" fill="#b0281a">3. Req B borrows Conn #1</text>
  <rect x="795" y="72" width="283" height="44" rx="8" fill="#fff" stroke="#c0392b" stroke-width="2"/>
  <text x="936" y="100" text-anchor="middle" font-size="17" fill="#333" font-family="Menlo,monospace">SET user:42 "active"</text>
  <text x="936" y="148" text-anchor="middle" font-size="19" font-weight="800" fill="#b0281a">Silently writes to db3!</text>
  <text x="936" y="182" text-anchor="middle" font-size="17" fill="#555">Next read on Conn #2 checks db0</text>
  <text x="936" y="210" text-anchor="middle" font-size="17" font-weight="700" fill="#a52a1d">→ intermittent “missing data”</text>
</svg>`;

/* SVG 3 — Vì sao COPY/RENAME/MOVE giữ TTL còn SET xoá TTL. */
const svgTtlKeep = () => `<svg viewBox="0 0 1110 156" width="1110" height="156" font-family="Arial">
  <!-- Left: SET -->
  <rect x="10" y="8" width="525" height="140" rx="12" fill="#fdf0ee" stroke="#c0392b" stroke-width="2.5"/>
  <text x="272" y="42" text-anchor="middle" font-size="20" font-weight="800" fill="#b0281a">SET (replaces the value — Lesson 2.2)</text>
  <rect x="34" y="62" width="185" height="64" rx="8" fill="#fff" stroke="#c0392b" stroke-width="2"/>
  <text x="126" y="89" text-anchor="middle" font-size="17" font-weight="700" fill="#333">key + old TTL</text>
  <text x="126" y="113" text-anchor="middle" font-size="16" fill="#666">TTL = 300s</text>
  <text x="255" y="101" text-anchor="middle" font-size="24" font-weight="800" fill="#c0392b">→</text>
  <rect x="288" y="62" width="228" height="64" rx="8" fill="#fff" stroke="#c0392b" stroke-width="2"/>
  <text x="402" y="89" text-anchor="middle" font-size="17" font-weight="700" fill="#333">new value</text>
  <text x="402" y="113" text-anchor="middle" font-size="16" font-weight="800" fill="#c0392b">TTL cleared (no expiry)</text>

  <!-- Right: COPY / RENAME / MOVE -->
  <rect x="575" y="8" width="525" height="140" rx="12" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="837" y="42" text-anchor="middle" font-size="20" font-weight="800" fill="#1f6b40">COPY · RENAME · MOVE (move the object)</text>
  <rect x="599" y="62" width="185" height="64" rx="8" fill="#fff" stroke="#2f7d4f" stroke-width="2"/>
  <text x="691" y="89" text-anchor="middle" font-size="17" font-weight="700" fill="#333">object + TTL</text>
  <text x="691" y="113" text-anchor="middle" font-size="16" fill="#1f6b40">TTL = 300s</text>
  <text x="820" y="101" text-anchor="middle" font-size="24" font-weight="800" fill="#2f7d4f">→</text>
  <rect x="853" y="62" width="228" height="64" rx="8" fill="#fff" stroke="#2f7d4f" stroke-width="2"/>
  <text x="967" y="89" text-anchor="middle" font-size="17" font-weight="700" fill="#333">same object</text>
  <text x="967" y="113" text-anchor="middle" font-size="16" font-weight="800" fill="#1f6b40">TTL preserved (300s)</text>
</svg>`;

/* SVG 4 — Giải phẫu gói byte DUMP: RDB value + version + CRC64 checksum. */
const svgDumpFormat = () => `<svg viewBox="0 0 1110 155" width="1110" height="155" font-family="Arial">
  <text x="555" y="24" text-anchor="middle" font-size="19" font-weight="800" fill="#404040">Anatomy of a DUMP payload — verified by RESTORE before writing</text>

  <!-- Segment 1: RDB value -->
  <rect x="15" y="40" width="455" height="62" rx="10" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <text x="242" y="68" text-anchor="middle" font-size="19" font-weight="800" fill="#245077">1. RDB-encoded value</text>
  <text x="242" y="92" text-anchor="middle" font-size="16" fill="#555" font-family="Menlo,monospace">\\x00\\x11{"name":"Cường"}</text>
  <text x="242" y="132" text-anchor="middle" font-size="17" fill="#245077">type tag + serialized data</text>

  <!-- Segment 2: RDB version -->
  <rect x="485" y="40" width="240" height="62" rx="10" fill="#fff7ef" stroke="#e08a1e" stroke-width="2.5"/>
  <text x="605" y="68" text-anchor="middle" font-size="19" font-weight="800" fill="#9a4a12">2. RDB version</text>
  <text x="605" y="92" text-anchor="middle" font-size="16" fill="#555" font-family="Menlo,monospace">\\x0b\\x00</text>
  <text x="605" y="132" text-anchor="middle" font-size="17" fill="#9a4a12">Redis 7 → 6 refused!</text>

  <!-- Segment 3: CRC64 -->
  <rect x="740" y="40" width="355" height="62" rx="10" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="917" y="68" text-anchor="middle" font-size="19" font-weight="800" fill="#1f6b40">3. CRC64 checksum</text>
  <text x="917" y="92" text-anchor="middle" font-size="16" fill="#555" font-family="Menlo,monospace">\\x8e\\x1a\\x99\\x42\\x7f\\x2c\\x1d\\x4a</text>
  <text x="917" y="132" text-anchor="middle" font-size="17" fill="#1f6b40">catches bit corruption</text>
</svg>`;

/* SVG 6 — Shared integers (REFCOUNT 2147483647) + OBJECT ENCODING chuyển đổi bộ nhớ. */
const svgObjectInternals = () => `<svg viewBox="0 0 1110 240" width="1110" height="240" font-family="Arial">
  <defs>
    <marker id="arB" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto">
      <path d="M0,0 L10,5 L0,10 z" fill="#336791"/>
    </marker>
    <marker id="arE" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto">
      <path d="M0,0 L10,5 L0,10 z" fill="#e08a1e"/>
    </marker>
  </defs>

  <!-- Left panel: Shared integers 0..9999 -->
  <rect x="10" y="8" width="530" height="224" rx="12" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <text x="275" y="40" text-anchor="middle" font-size="20" font-weight="800" fill="#245077">Shared Integers (0 – 9999)</text>

  <rect x="30" y="60" width="165" height="46" rx="8" fill="#fff" stroke="#336791" stroke-width="2"/>
  <text x="112" y="89" text-anchor="middle" font-size="17" font-weight="700" fill="#333" font-family="Menlo,monospace">counter:42</text>

  <rect x="30" y="130" width="165" height="46" rx="8" fill="#fff" stroke="#336791" stroke-width="2"/>
  <text x="112" y="159" text-anchor="middle" font-size="17" font-weight="700" fill="#333" font-family="Menlo,monospace">score:42</text>

  <line x1="197" y1="83" x2="262" y2="110" stroke="#336791" stroke-width="2.5" marker-end="url(#arB)"/>
  <line x1="197" y1="153" x2="262" y2="128" stroke="#336791" stroke-width="2.5" marker-end="url(#arB)"/>

  <rect x="270" y="58" width="248" height="120" rx="10" fill="#fff" stroke="#245077" stroke-width="3"/>
  <text x="394" y="90" text-anchor="middle" font-size="20" font-weight="800" fill="#245077">Preallocated “42”</text>
  <text x="394" y="124" text-anchor="middle" font-size="17" font-weight="700" fill="#b85a2b" font-family="Menlo,monospace">refcount = 2147483647</text>
  <text x="394" y="156" text-anchor="middle" font-size="16" fill="#555">“shared, never freed”</text>

  <text x="275" y="212" text-anchor="middle" font-size="16" fill="#245077">SET counter 42 stores a pointer — zero extra allocation</text>

  <!-- Right panel: OBJECT ENCODING -->
  <rect x="570" y="8" width="530" height="224" rx="12" fill="#fff7ef" stroke="#e08a1e" stroke-width="2.5"/>
  <text x="835" y="40" text-anchor="middle" font-size="20" font-weight="800" fill="#9a4a12">OBJECT ENCODING (Memory Surprises)</text>

  <rect x="594" y="58" width="195" height="120" rx="10" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="691" y="86" text-anchor="middle" font-size="18" font-weight="800" fill="#1f6b40">Compact</text>
  <text x="691" y="114" text-anchor="middle" font-size="17" fill="#333" font-family="Menlo,monospace">listpack</text>
  <text x="691" y="139" text-anchor="middle" font-size="17" fill="#333" font-family="Menlo,monospace">intset</text>
  <text x="691" y="164" text-anchor="middle" font-size="17" fill="#333" font-family="Menlo,monospace">embstr</text>

  <line x1="794" y1="118" x2="870" y2="118" stroke="#e08a1e" stroke-width="3.5" marker-end="url(#arE)"/>
  <text x="832" y="103" text-anchor="middle" font-size="16" font-weight="700" fill="#9a4a12">grows</text>

  <rect x="878" y="58" width="198" height="120" rx="10" fill="#fdf0ee" stroke="#c0392b" stroke-width="2.5"/>
  <text x="977" y="86" text-anchor="middle" font-size="18" font-weight="800" fill="#b0281a">Larger RAM</text>
  <text x="977" y="114" text-anchor="middle" font-size="17" fill="#333" font-family="Menlo,monospace">hashtable</text>
  <text x="977" y="139" text-anchor="middle" font-size="17" fill="#333" font-family="Menlo,monospace">hashtable</text>
  <text x="977" y="164" text-anchor="middle" font-size="17" fill="#333" font-family="Menlo,monospace">raw</text>

  <text x="835" y="212" text-anchor="middle" font-size="16" fill="#9a4a12">Each pair is a large memory jump (Chapters 3 &amp; 5)</text>
</svg>`;

/* SVG 7 — Quy trình điều tra sự cố "Tại sao Redis ăn 12GB?" trên production. */
const svgTriage = () => `<svg viewBox="0 0 1110 210" width="1110" height="210" font-family="Arial">
  <defs>
    <marker id="arT" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto">
      <path d="M0,0 L10,5 L0,10 z" fill="#b85a2b"/>
    </marker>
  </defs>

  <!-- Step 1 -->
  <rect x="8" y="24" width="242" height="162" rx="12" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <circle cx="38" cy="54" r="16" fill="#336791"/><text x="38" y="60" text-anchor="middle" font-size="18" font-weight="800" fill="#fff">1</text>
  <text x="64" y="60" font-size="19" font-weight="800" fill="#245077">Orient (O(1))</text>
  <text x="129" y="100" text-anchor="middle" font-size="17" font-weight="700" fill="#333" font-family="Menlo,monospace">DBSIZE</text>
  <text x="129" y="126" text-anchor="middle" font-size="17" font-weight="700" fill="#333" font-family="Menlo,monospace">RANDOMKEY ×20</text>
  <text x="129" y="164" text-anchor="middle" font-size="16" fill="#555">Learn key count &amp; shape</text>

  <line x1="252" y1="105" x2="286" y2="105" stroke="#b85a2b" stroke-width="3" marker-end="url(#arT)"/>

  <!-- Step 2 -->
  <rect x="292" y="24" width="242" height="162" rx="12" fill="#fff7ef" stroke="#e08a1e" stroke-width="2.5"/>
  <circle cx="322" cy="54" r="16" fill="#e08a1e"/><text x="322" y="60" text-anchor="middle" font-size="18" font-weight="800" fill="#fff">2</text>
  <text x="348" y="60" font-size="19" font-weight="800" fill="#9a4a12">Sample Safely</text>
  <text x="413" y="100" text-anchor="middle" font-size="17" font-weight="700" fill="#333" font-family="Menlo,monospace">--memkeys</text>
  <text x="413" y="126" text-anchor="middle" font-size="17" font-weight="700" fill="#333" font-family="Menlo,monospace">--bigkeys</text>
  <text x="413" y="164" text-anchor="middle" font-size="16" fill="#555">SCAN-based top hogs</text>

  <line x1="536" y1="105" x2="570" y2="105" stroke="#b85a2b" stroke-width="3" marker-end="url(#arT)"/>

  <!-- Step 3 -->
  <rect x="576" y="24" width="242" height="162" rx="12" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <circle cx="606" cy="54" r="16" fill="#2f7d4f"/><text x="606" y="60" text-anchor="middle" font-size="18" font-weight="800" fill="#fff">3</text>
  <text x="632" y="60" font-size="19" font-weight="800" fill="#1f6b40">Inspect Suspect</text>
  <text x="697" y="100" text-anchor="middle" font-size="16" font-weight="700" fill="#333" font-family="Menlo,monospace">OBJECT ENCODING</text>
  <text x="697" y="126" text-anchor="middle" font-size="16" font-weight="700" fill="#333" font-family="Menlo,monospace">MEMORY USAGE</text>
  <text x="697" y="164" text-anchor="middle" font-size="16" fill="#555">Check encoding &amp; bytes</text>

  <line x1="820" y1="105" x2="854" y2="105" stroke="#b85a2b" stroke-width="3" marker-end="url(#arT)"/>

  <!-- Step 4 -->
  <rect x="860" y="24" width="242" height="162" rx="12" fill="#fdf0ee" stroke="#c0392b" stroke-width="2.5"/>
  <circle cx="890" cy="54" r="16" fill="#c0392b"/><text x="890" y="60" text-anchor="middle" font-size="18" font-weight="800" fill="#fff">4</text>
  <text x="916" y="60" font-size="19" font-weight="800" fill="#b0281a">Check Access</text>
  <text x="981" y="100" text-anchor="middle" font-size="16" font-weight="700" fill="#333" font-family="Menlo,monospace">--hotkeys (LFU)</text>
  <text x="981" y="126" text-anchor="middle" font-size="16" font-weight="700" fill="#333" font-family="Menlo,monospace">IDLETIME (LRU)</text>
  <text x="981" y="164" text-anchor="middle" font-size="16" fill="#555">Hot vs stale → fix TTL</text>
</svg>`;

/* Icon nét mảnh dùng trong icards */
const icDb = iconSvg('<ellipse cx="12" cy="5" rx="9" ry="3"/><path d="M3 5v14c0 1.66 4.03 3 9 3s9-1.34 9-3V5"/><path d="M3 12c0 1.66 4.03 3 9 3s9-1.34 9-3"/>', '#c0392b');
const icMove = iconSvg('<path d="M5 12h14"/><path d="M13 5l7 7-7 7"/><path d="M5 5v14"/>', '#e08a1e');
const icServer = iconSvg('<rect x="2" y="3" width="8" height="7" rx="1"/><rect x="14" y="14" width="8" height="7" rx="1"/><path d="M10 6h5a2 2 0 0 1 2 2v6"/><path d="M14 11l3 3 3-3"/>', '#336791');
const icSearch = iconSvg('<circle cx="11" cy="11" r="7"/><path d="M21 21l-4.35-4.35"/><path d="M11 8v6"/><path d="M8 11h6"/>', '#2f7d4f');
const icScale = iconSvg('<path d="M3 17h18"/><path d="M6 17V9h4v8"/><path d="M14 17V5h4v12"/>', '#336791');
const icRam = iconSvg('<rect x="4" y="6" width="16" height="12" rx="2"/><path d="M8 6V3"/><path d="M12 6V3"/><path d="M16 6V3"/><path d="M8 21v-3"/><path d="M12 21v-3"/><path d="M16 21v-3"/>', '#e08a1e');
const icFlame = iconSvg('<path d="M12 2c1 4-2 6-2 10a4 4 0 0 0 8 0c0-3-2-5-2-8 2 2 4 5 4 9a8 8 0 1 1-16 0c0-4 3-7 8-11z"/>', '#c0392b');

export const slides = lamDeck({ chuong: 'Chapter 2 — Keys, TTL and expiration', bai: '2.5' }, [
  /* 1 — Cover */
  {
    cover: true,
    t: 'Databases, and the rest<br>of the key commands',
    sub: 'Why 16 numbered databases are a trap, moving keys safely,<br>and finding what is eating your memory.',
  },

  /* 2 — Learning goals (icards) */
  {
    t: 'What you will get from this lesson',
    giua: true,
    body: `
${icards([
  [icDb, '16 numbered databases', 'Why Redis ships with db0–db15, why they are <b>not</b> namespaces, and why Redis Cluster supports only db0.'],
  [icMove, 'Moving keys safely', `${c('COPY')}, ${c('RENAME')}, ${c('RENAMENX')} and ${c('MOVE')} — and why they preserve TTL unlike ${c('SET')}.`],
  [icServer, 'Cross-server transfer', `${c('DUMP')}, ${c('RESTORE')} and atomic ${c('MIGRATE')} with RDB version and CRC64 integrity checks.`],
  [icSearch, 'Keyspace & memory tools', `${c('OBJECT')}, ${c('MEMORY USAGE')}, ${c('RANDOMKEY')}, plus production-safe ${c('--bigkeys')}, ${c('--memkeys')} and ${c('--hotkeys')}.`],
], 2, { fs: 22 })}
${box('The two big questions of this lesson', 'First: how do we separate and move keys without creating silent production bugs? Second: when a Redis instance suddenly eats <b>12 GB</b>, how do we safely find out <b>what is actually in here</b>?', 'lam')}`,
  },

  /* 3 — Everyday example first (SVG #1) */
  {
    t: 'Everyday example: 16 doors into one room',
    body: `
${svgRooms()}
<p style="font-size:22px;margin:0">Redis ships with <b>16 numbered databases</b> (${c('db0')} to ${c('db15')}). They look like separate apartments, but they are really <b>16 doors opening into the exact same room</b>.</p>
${two(
  box('What IS separated', `Only the <b>key names</b> (separate keyspace dictionaries) — ${c('shared:key')} in db0 and db3 do not collide.`, 'lam'),
  box('What is NOT separated', 'One process, one thread, one memory limit, one AOF, one replication stream. <b>Nothing is isolated.</b>', 'do2'),
)}`,
  },

  /* 4 — Sixteen databases in action (Code + real output) */
  {
    t: 'Sixteen databases in action',
    body: `
${runRedis(`redis-cli CONFIG GET databases
redis-cli -n 0 SET shared:key "in db 0"
redis-cli -n 3 GET shared:key
redis-cli -n 3 SET shared:key "in db 3"
redis-cli INFO keyspace`, `1) "databases"
2) "16"
OK
(nil)
OK
db0:keys=142,expires=8,avg_ttl=0
db3:keys=1,expires=0,avg_ttl=0`, { hlOut: [2, 4, 6, 7] })}
${two(
  box('What just happened', `Redis defaults to <b>16 databases</b> (${c('0..15')}). Writing ${c('shared:key')} in ${c('db0')} leaves ${c('db3')} empty (${c('(nil)')}) until you write there too.`, 'lam'),
  box('The only legitimate uses (dev only)', '1) Tests needing a <b>scratch database</b> to flush cleanly.<br>2) Two tiny unrelated apps sharing one instance in local development.', ''),
)}`,
  },

  /* 5 — Why numbered databases fail in production (SVG #2 + cards) */
  {
    t: 'Why SELECT breaks in production',
    body: `
${svgPoolLeak()}
${cards([
  ['🔒 Zero real isolation', 'One thread, one memory limit, one <code class="i">maxmemory-policy</code> — a runaway in db3 blocks and evicts db0.'],
  ['🧩 Cluster = db0 only', 'Redis Cluster supports <b>only database 0</b>. Every <code class="i">SELECT</code> becomes a painful codebase migration later.'],
  ['⚠️ Stateful SELECT', '<code class="i">SELECT</code> is <b>per-connection state</b>. One missed reset poisons a pooled connection for future requests.'],
], 3)}`,
  },

  /* 6 — Pitfall: numbered databases vs key prefixes (bang + vsd) */
  {
    t: 'Pitfall: numbered databases vs key prefixes',
    body: `
${bang(['Criterion', 'Numbered DBs (SELECT n)', 'Key prefixes (Lesson 2.1)'], [
  ['Redis Cluster', '<span class="do">Fails — db0 only</span>', '<span class="xanh">Works everywhere</span>'],
  ['Connection pool', '<span class="do">Stateful leak risk</span>', '<span class="xanh">Stateless — survives reuse</span>'],
  ['Logs &amp; debugging', 'DB number easy to miss', '<span class="xanh">Visible in every log line</span>'],
  ['Pattern scan', 'Must switch DB first', `${c('SCAN --pattern "app:*"')}`],
  ['Real isolation', 'None (shared thread/RAM)', 'Use <b>separate instances</b> when needed'],
], { crit: true, co: 20 })}
${vsd(
  `<p style="font-size:20px;margin:0">${c('SELECT 3')} then ${c('SET user:42 "..."')}</p><p style="font-size:19px;margin:8px 0 0">Looks clean in dev; leaks across pooled clients, breaks on Cluster, and a runaway in db3 evicts db0.</p>`,
  `<p style="font-size:20px;margin:0">Stay on ${c('db0')}: ${c('SET billing:user:42 "..."')}</p><p style="font-size:19px;margin:8px 0 0">Works in Cluster, visible in every log line, safe across connection reuse, and ${c('SCAN --pattern')} handles it.</p>`,
)}`,
  },

  /* 7 — Moving keys within one instance (Code + real output) */
  {
    t: 'Moving a key inside one instance',
    body: `
${runRedis(`redis-cli SET a "value"
redis-cli COPY a b
redis-cli COPY a c REPLACE
redis-cli RENAME a a2
redis-cli RENAMENX b a2
redis-cli MOVE c 3
redis-cli EXISTS a a2 b c`, `(integer) 1
(integer) 1
OK
(integer) 0
(integer) 1
(integer) 2`, { hl: [4, 5, 6, 7], hlOut: [4, 6] })}
${box('Trace what survived in db0 (why EXISTS returned 2)', `• ${c('COPY a b')} and ${c('COPY a c REPLACE')} created ${c('b')} and ${c('c')} (each returned <b>1</b>).<br>• ${c('RENAME a a2')} renamed ${c('a')} → ${c('a2')} (<b>a</b> is gone). ${c('RENAMENX b a2')} refused (<b>0</b>) because ${c('a2')} exists.<br>• ${c('MOVE c 3')} moved ${c('c')} to db3 → only <b>a2</b> and <b>b</b> remain in db0, so ${c('EXISTS')} returns <b>2</b>.`, 'lam')}`,
  },

  /* 8 — COPY, RENAME, RENAMENX, MOVE comparison (bang + SVG #3 + tip box) */
  {
    t: 'COPY, RENAME, RENAMENX and MOVE',
    body: `
${bang(['Command', 'What it does', 'Watch out / best use'], [
  [`${c('COPY')} (6.2+)`, `Duplicate key; optional ${c('DB 3 REPLACE')}`, 'Safe way to snapshot a key before an experiment'],
  [`${c('RENAME')}`, 'Rename key; <b>overwrites dest silently</b>', `Huge dest causes blocking delete → ${c('lazyfree-lazy-server-del')} (2.3)`],
  [`${c('RENAMENX')}`, 'Rename only if dest does <b>not</b> exist', 'Returns <code class="i">0</code> instead of silently overwriting'],
  [`${c('MOVE')}`, 'Atomically move key to another db', 'Fails if key exists in target db; mostly a curiosity'],
], { crit: true, co: 19 })}
${svgTtlKeep()}
${box('Safe habit in practice', `Use ${c('COPY src dst DB 3 REPLACE')} to snapshot a key before experimenting, and prefer ${c('RENAMENX')} over ${c('RENAME')} whenever overwriting an existing key could drop data or trigger a blocking delete.`, 'lam')}`,
  },

  /* 9 — DUMP and RESTORE (Code + real output + SVG #4) */
  {
    t: 'DUMP and RESTORE: moving a key between servers',
    body: `
${runRedis(`redis-cli SET user:1042 '{"name":"Cường"}' EX 3600
redis-cli --no-raw DUMP user:1042
redis-cli -p 6380 RESTORE user:1042 3600000 \\
  "\\x00\\x11{\\"name\\":\\"C\\xc6\\xb0\\xe1\\xbb\\x9dng\\"}\\x0b\\x00\\x8e\\x1a\\x99\\x42\\x7f\\x2c\\x1d\\x4a"
redis-cli -p 6380 TTL user:1042`, `"\\x00\\x11{\\"name\\":\\"C\\xc6\\xb0\\xe1\\xbb\\x9dng\\"}\\x0b\\x00\\x8e\\x1a\\x99\\x42\\x7f\\x2c\\x1d\\x4a"
OK
(integer) 3599`, { hl: [2, 3, 4], hlOut: [3] })}
${svgDumpFormat()}
<p style="font-size:20px;margin:0">Note: ${c('RESTORE')} takes TTL in <b>milliseconds</b> (${c('3600000')} ms = 3600 s). Move a single key to a different ${c('maxmemory-policy')} or cluster without dumping the whole dataset.</p>`,
  },

  /* 10 — Atomic cross-server move: MIGRATE (flow SVG #5 + Code + boxes) */
  {
    t: 'Atomic cross-server move: MIGRATE',
    body: `
${flow([
  { t: 'Source :6379', s: 'DUMP key', mau: '#336791' },
  { t: 'Over Network', s: 'RDB + ver + CRC64', mau: '#e08a1e' },
  { t: 'Target :6380', s: 'RESTORE + verify', mau: '#2f7d4f' },
  { t: 'Source Cleanup', s: 'DEL (unless COPY)', mau: '#b85a2b' },
], { h: 122, fs: 21 })}
${runRedis(`# MIGRATE does DUMP + RESTORE + DEL, atomically, in one command
redis-cli MIGRATE 127.0.0.1 6380 user:1042 0 5000 COPY REPLACE
redis-cli MIGRATE 127.0.0.1 6380 "" 0 5000 KEYS k1 k2 k3`, `OK
OK`, { hl: [2, 3] })}
${two(
  box('Arguments & flags', `${c('0')} = dest db · ${c('5000')} = timeout (ms). ${c('COPY')} keeps the source key; ${c('REPLACE')} overwrites destination. Pass ${c('""')} + ${c('KEYS k1 k2 k3')} for multi-key moves.`, 'lam'),
  box('How Redis uses it internally', 'This exact <b>DUMP + RESTORE</b> mechanism is how <b>Redis Cluster resharding</b> moves hash slots between nodes without dropping data.', 'xanh'),
)}`,
  },

  /* 11 — What is actually in here? (Code + real output) */
  {
    t: 'What is actually in here?',
    body: `
${runRedis(`redis-cli DBSIZE
redis-cli RANDOMKEY
redis-cli TYPE user:1042
redis-cli OBJECT ENCODING user:1042
redis-cli OBJECT REFCOUNT counter:42
redis-cli OBJECT IDLETIME user:1042
redis-cli MEMORY USAGE user:1042 SAMPLES 0`, `(integer) 142
"cache:v2:feed:home:p1"
hash
listpack
(integer) 2147483647
(integer) 41
(integer) 312`, { hl: [4, 5, 7], hlOut: [4, 5, 7] })}
${box('Reading the output line by line', `<b>142</b> keys total · O(1) random sample → ${c('cache:v2:feed:home:p1')} · ${c('user:1042')} is a <b>hash</b> encoded as <b>listpack</b> · ${c('counter:42')} has refcount <b>2147483647</b> · idle for <b>41 s</b> · exact size <b>312 bytes</b>.`, 'lam')}`,
  },

  /* 12 — Inside OBJECT, RANDOMKEY and MEMORY USAGE (SVG #6 + 2 boxes) */
  {
    t: 'Inside OBJECT, RANDOMKEY and MEMORY USAGE',
    body: `
${svgObjectInternals()}
${two(
  box('IDLETIME vs FREQ', `${c('OBJECT IDLETIME')} = seconds since last access — meaningful under <b>LRU</b>.<br>Under <b>LFU</b>, use ${c('OBJECT FREQ')} instead (a logarithmic access counter, Ch 9).`, 'lam'),
  box('Sampling vs exact measurement', `${c('RANDOMKEY')} is <b>O(1)</b> — run it 20× to learn an unknown keyspace without ${c('SCAN')}.<br>${c('MEMORY USAGE key SAMPLES 0')} walks every element: <b>exact</b>, but slow on 1M items.`, ''),
)}`,
  },

  /* 13 — Finding the keys eating your memory: --bigkeys (Code + real output) */
  {
    t: 'Finding the keys eating your memory',
    body: `
${runRedis(`redis-cli --bigkeys 2>/dev/null | tail -12`, `-------- summary -------
Sampled 1284419 keys in the keyspace!
Total key length in bytes is 28257218 (avg len 22.00)

Biggest   string found 'cache:v2:feed:home:p1' has 4194304 bytes
Biggest     list found 'queue:emails' has 184219 items
Biggest      set found 'online:users' has 2841192 members
Biggest     hash found 'user:1042' has 41 fields
Biggest     zset found 'leaderboard:global' has 1284419 members

0 lists with 184219 items (00.00% of keys, avg size 184219.00)
841 hashs with 34412 fields (00.07% of keys, avg size 40.92)
1 zsets with 1284419 members (00.00% of keys, avg size 1284419.00)`, { hlOut: [5, 7, 9] })}
${box('Safe on production — built on SCAN', `${c('--bigkeys')} samples instead of measuring every byte: the right trade-off when you need to spot that ${c('online:users')} has <b>2.8M members</b> or ${c('cache:v2:feed:home:p1')} is <b>4 MB</b>.`, 'xanh')}`,
  },

  /* 14 — The three CLI profilers: --bigkeys, --memkeys, --hotkeys (icards + bang) */
  {
    t: 'Three CLI profilers: bigkeys, memkeys, hotkeys',
    body: `
${icards([
  [icScale, '--bigkeys', 'Finds largest key per type by <b>element count</b> (or bytes for strings).'],
  [icRam, '--memkeys', 'Ranks by <b>memory usage (bytes)</b> — usually what you actually want.'],
  [icFlame, '--hotkeys', 'Shows which keys are <b>actually being read</b> the most (needs LFU).'],
], 3, { fs: 19 })}
${bang(['Flag', 'Ranks by', 'Requirement', 'Best question it answers'], [
  [c('--bigkeys'), 'Element count (bytes for string)', 'None (SCAN-based)', 'Which collection has millions of items?'],
  [c('--memkeys'), 'Actual memory footprint', 'None (SCAN-based)', 'Why is this instance using 12 GB?'],
  [c('--hotkeys'), 'Access frequency', '<b>LFU</b> eviction policy', 'Which keys are hammering CPU / bandwidth?'],
], { crit: true, co: 20 })}
<p style="font-size:21px;margin:0">Between these three ${c('SCAN')}-based tools, you can safely answer nearly every <b>“why is Redis using 12 GB?”</b> incident on production.</p>`,
  },

  /* 15 — Production triage workflow (SVG #7 + vsd) */
  {
    t: 'Production triage: “Why is Redis using 12 GB?”',
    body: `
${svgTriage()}
${vsd(
  `<p style="font-size:19px;margin:0"><b>Blocking commands on production</b></p><ul style="font-size:18px;margin-top:6px"><li>${c('KEYS *')} freezes the single thread</li><li>${c('MEMORY USAGE big SAMPLES 0')} walks millions of items</li><li>${c('DEL')} on a 2.8M-member set stalls all clients</li></ul>`,
  `<p style="font-size:19px;margin:0"><b>Safe, incremental inspection</b></p><ul style="font-size:18px;margin-top:6px"><li>${c('DBSIZE')} + ${c('RANDOMKEY')} ×20 in O(1)</li><li>${c('redis-cli --memkeys')} / ${c('--bigkeys')} (uses ${c('SCAN')})</li><li>Check ${c('OBJECT ENCODING')} + fix TTL / ${c('UNLINK')}</li></ul>`,
  '✗ On-call panic',
  '✓ Production-safe triage',
)}`,
  },

  /* 16 — Practice exercise (steps + Answer box) */
  {
    t: 'Exercise: explore an unfamiliar keyspace',
    to: true,
    giua: true,
    body: `
${steps([
  `You inherit a Redis server using 12 GB. How do you find the <b>three largest keys</b> safely on production?`,
  `You run ${c('OBJECT REFCOUNT counter:42')} and get <b>2147483647</b>. Why is it so huge?`,
  `Move ${c('user:1042')} to another Redis instance on port ${c('6380')} with its <b>TTL intact</b> — without deleting the copy on ${c('6379')}.`,
])}
${box('Solution', `1) Run ${c('redis-cli --memkeys')} (or ${c('--bigkeys')}) — both use ${c('SCAN')} so they do not block.<br>2) Redis preallocates shared integers <b>0–9999</b>; refcount ${c('2147483647')} means “shared, never freed”.<br>3) ${c('redis-cli MIGRATE 127.0.0.1 6380 user:1042 0 5000 COPY REPLACE')} (or ${c('DUMP')} + ${c('RESTORE')} with ms TTL).`, 'xanh')}`,
  },

  /* 17 — Check yourself (3 questions + answers) */
  {
    t: 'Check yourself',
    to: true,
    giua: true,
    body: `
<ol>
<li>Give <b>three reasons</b> why numbered databases (${c('SELECT')}) should not be used as namespaces in production.</li>
<li>Why do ${c('COPY')}, ${c('RENAME')} and ${c('MOVE')} preserve TTL while ${c('SET')} clears it — and what hidden risk does ${c('RENAME')} carry?</li>
<li>What does ${c('RESTORE')} verify in a ${c('DUMP')} payload, and what does <span style="white-space:nowrap">${c('--hotkeys')}</span> require before it works?</li>
</ol>
${box('Answers', `<div style="font-size:21px;line-height:1.42"><b>1)</b> Zero isolation (1 thread/RAM/AOF), Redis Cluster supports only ${c('db0')}, and stateful ${c('SELECT')} leaks across pooled clients.<br><b>2)</b> They move/clone the object rather than replacing the value; ${c('RENAME')} overwrites silently and deleting a huge dest blocks unless ${c('lazyfree-lazy-server-del')} is enabled (or use ${c('RENAMENX')}).<br><b>3)</b> RDB version + CRC64 checksum; <span style="white-space:nowrap">${c('--hotkeys')}</span> requires an <b>LFU</b> eviction policy.</div>`, 'xanh')}`,
  },

  /* 18 — Summary + Practice & Connected lesson */
  {
    t: 'Summary',
    giua: true,
    body: `
<ul style="font-size:25px;gap:10px">
<li><b>Numbered databases ≠ namespaces</b> — 1 thread, 1 memory limit, ${c('db0')}-only in Cluster, ${c('SELECT')} leaks through pooled clients → use <b>key prefixes</b></li>
<li>${c('COPY')}, ${c('RENAME')} and ${c('MOVE')} <b>preserve TTL</b> (moving the object); prefer ${c('RENAMENX')} to avoid silent overwrites</li>
<li>${c('DUMP')} / ${c('RESTORE')} / ${c('MIGRATE')} move keys across servers with <b>RDB version + CRC64</b> checks</li>
<li>Memory spike? Run ${c('RANDOMKEY')}, ${c('OBJECT ENCODING')}, ${c('--bigkeys')}, ${c('--memkeys')} &amp; <span style="white-space:nowrap">${c('--hotkeys')}</span></li>
</ul>
${two(
  box('🧪 Practice on Code Lab', 'Explore a keyspace, inspect encodings, and move keys with TTL intact:<br><b>cuongthai.com/code-lab/redis</b>', 'lam'),
  box('🔗 Connected lesson', '<b>Node.js 12.6 — Running Redis: the commands that freeze everything</b> (KEYS, big DELs &amp; safe alternatives).', 'xanh'),
)}`,
  },
]);
