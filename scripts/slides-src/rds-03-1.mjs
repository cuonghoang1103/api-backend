/**
 * rds-03-1 — Redis · Chapter 3 · Lesson 3.1 "Strings, and their three encodings" (slide EN, kiểu FU).
 * Nguồn: ngu-canh/bai-web.html (Chapter 3 · Lesson 3.1). Mọi lệnh và output đều lấy nguyên từ bài web.
 */
import { lamDeck, redisCli, runRedis, bang, two, box, steps, cards, icards, iconSvg, vsd, c } from './_rds-chung.mjs';

export const deck = {
  key: 'rds-03-1',
  code: 'RDS 3.1',
  title: 'Strings, and their three encodings',
  sub: 'int · embstr · raw · SET options · GETRANGE/SETRANGE · APPEND slack · 4MB latency',
};

/* SVG 1 — Ẩn dụ đời thường: một lệnh SET, ba cách đóng gói. */
const packAnalogy = () => `<svg viewBox="0 0 1110 288" width="1110" height="288" font-family="Arial">
  <defs>
    <marker id="mP1" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#336791"/></marker>
    <marker id="mP2" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#2f7d4f"/></marker>
  </defs>
  <rect x="10" y="8" width="340" height="272" rx="14" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <text x="180" y="42" text-anchor="middle" font-size="21" font-weight="800" fill="#245077">Shared number token</text>
  <rect x="46" y="60" width="92" height="30" rx="6" fill="#fff" stroke="#336791" stroke-width="2"/>
  <text x="92" y="81" text-anchor="middle" font-size="16" font-weight="700" fill="#245077" font-family="Menlo,monospace">key a</text>
  <rect x="222" y="60" width="92" height="30" rx="6" fill="#fff" stroke="#336791" stroke-width="2"/>
  <text x="268" y="81" text-anchor="middle" font-size="16" font-weight="700" fill="#245077" font-family="Menlo,monospace">key x</text>
  <line x1="110" y1="90" x2="152" y2="128" stroke="#336791" stroke-width="2.5" marker-end="url(#mP1)"/>
  <line x1="250" y1="90" x2="208" y2="128" stroke="#336791" stroke-width="2.5" marker-end="url(#mP1)"/>
  <ellipse cx="180" cy="176" rx="52" ry="15" fill="#336791" opacity=".25" stroke="#336791" stroke-width="2"/>
  <ellipse cx="180" cy="160" rx="52" ry="15" fill="#336791" opacity=".45" stroke="#336791" stroke-width="2"/>
  <ellipse cx="180" cy="144" rx="52" ry="16" fill="#336791" stroke="#245077" stroke-width="2.5"/>
  <text x="180" y="150" text-anchor="middle" font-size="19" font-weight="800" fill="#fff" font-family="Menlo,monospace">42</text>
  <text x="180" y="226" text-anchor="middle" font-size="21" font-weight="800" fill="#245077">int (0–9999)</text>
  <text x="180" y="256" text-anchor="middle" font-size="17" fill="#555">many keys point to one object</text>

  <rect x="385" y="8" width="340" height="272" rx="14" fill="#fff7ef" stroke="#e08a1e" stroke-width="2.5"/>
  <text x="555" y="42" text-anchor="middle" font-size="21" font-weight="800" fill="#b85a2b">One compact envelope</text>
  <rect x="435" y="76" width="240" height="110" rx="10" fill="#fff" stroke="#e08a1e" stroke-width="3"/>
  <path d="M438,82 L555,140 L672,82" fill="none" stroke="#e08a1e" stroke-width="2.5"/>
  <circle cx="555" cy="140" r="15" fill="#e08a1e"/>
  <text x="555" y="146" text-anchor="middle" font-size="16" font-weight="800" fill="#fff">1</text>
  <text x="555" y="226" text-anchor="middle" font-size="21" font-weight="800" fill="#b85a2b">embstr (≤ 44 bytes)</text>
  <text x="555" y="256" text-anchor="middle" font-size="17" fill="#555">header + text in one 64B block</text>

  <rect x="760" y="8" width="340" height="272" rx="14" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="930" y="42" text-anchor="middle" font-size="21" font-weight="800" fill="#1f6b40">Tag + separate crate</text>
  <rect x="784" y="102" width="84" height="58" rx="8" fill="#fff" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="826" y="137" text-anchor="middle" font-size="17" font-weight="800" fill="#1f6b40" font-family="Menlo,monospace">robj</text>
  <line x1="868" y1="131" x2="922" y2="131" stroke="#2f7d4f" stroke-width="3" marker-end="url(#mP2)"/>
  <rect x="928" y="76" width="146" height="110" rx="8" fill="#fff" stroke="#2f7d4f" stroke-width="3"/>
  <line x1="928" y1="106" x2="1074" y2="106" stroke="#2f7d4f" stroke-width="1.5" opacity=".4"/>
  <line x1="928" y1="156" x2="1074" y2="156" stroke="#2f7d4f" stroke-width="1.5" opacity=".4"/>
  <text x="1001" y="138" text-anchor="middle" font-size="20" font-weight="800" fill="#1f6b40" font-family="Menlo,monospace">SDS</text>
  <text x="930" y="226" text-anchor="middle" font-size="21" font-weight="800" fill="#1f6b40">raw (&gt; 44 bytes)</text>
  <text x="930" y="256" text-anchor="middle" font-size="17" fill="#555">2 allocations · editable in place</text>
</svg>`;

/* SVG 2 — Bố cục bộ nhớ của int, embstr, raw + mũi tên nâng cấp một chiều. */
const memLayout = () => `<svg viewBox="0 0 1110 355" width="1110" height="355" font-family="Arial">
  <defs>
    <marker id="mM1" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#336791"/></marker>
    <marker id="mM2" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#2f7d4f"/></marker>
    <marker id="mM3" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#c0392b"/></marker>
  </defs>
  <!-- Lane 1: int -->
  <rect x="8" y="12" width="148" height="78" rx="10" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <text x="82" y="46" text-anchor="middle" font-size="23" font-weight="800" fill="#245077">int</text>
  <text x="82" y="72" text-anchor="middle" font-size="16" fill="#555">64-bit integer</text>
  <rect x="184" y="14" width="76" height="32" rx="6" fill="#fff" stroke="#336791" stroke-width="2"/>
  <text x="222" y="36" text-anchor="middle" font-size="16" font-weight="700" fill="#245077" font-family="Menlo,monospace">key a</text>
  <rect x="184" y="56" width="76" height="32" rx="6" fill="#fff" stroke="#336791" stroke-width="2"/>
  <text x="222" y="78" text-anchor="middle" font-size="16" font-weight="700" fill="#245077" font-family="Menlo,monospace">key x</text>
  <line x1="260" y1="30" x2="314" y2="46" stroke="#336791" stroke-width="2.5" marker-end="url(#mM1)"/>
  <line x1="260" y1="72" x2="314" y2="56" stroke="#336791" stroke-width="2.5" marker-end="url(#mM1)"/>
  <rect x="318" y="18" width="282" height="66" rx="10" fill="#eef4fa" stroke="#336791" stroke-width="3"/>
  <text x="459" y="58" text-anchor="middle" font-size="18" font-weight="800" fill="#245077" font-family="Menlo,monospace">shared robj · ptr = 42</text>
  <text x="628" y="44" font-size="19" font-weight="800" fill="#245077">0–9999 are shared objects</text>
  <text x="628" y="72" font-size="16" fill="#555" font-family="Menlo,monospace">OBJECT REFCOUNT → 2147483647</text>

  <!-- Lane 2: embstr -->
  <rect x="8" y="114" width="148" height="78" rx="10" fill="#fff7ef" stroke="#e08a1e" stroke-width="2.5"/>
  <text x="82" y="148" text-anchor="middle" font-size="23" font-weight="800" fill="#b85a2b">embstr</text>
  <text x="82" y="174" text-anchor="middle" font-size="16" fill="#555">≤ 44 bytes</text>
  <rect x="184" y="120" width="416" height="66" rx="10" fill="#fff7ef" stroke="#e08a1e" stroke-width="3"/>
  <rect x="187" y="123" width="106" height="60" rx="7" fill="#eef4fa"/>
  <rect x="295" y="123" width="76" height="60" fill="#fff3c4"/>
  <rect x="373" y="123" width="174" height="60" fill="#f1f9f4"/>
  <rect x="549" y="123" width="48" height="60" rx="7" fill="#efefef"/>
  <text x="240" y="159" text-anchor="middle" font-size="16" font-weight="800" fill="#245077" font-family="Menlo,monospace">robj 16B</text>
  <text x="333" y="159" text-anchor="middle" font-size="16" font-weight="800" fill="#b85a2b" font-family="Menlo,monospace">sds 3B</text>
  <text x="460" y="159" text-anchor="middle" font-size="16" font-weight="800" fill="#1f6b40" font-family="Menlo,monospace">data ≤ 44B</text>
  <text x="573" y="159" text-anchor="middle" font-size="16" font-weight="800" fill="#404040" font-family="Menlo,monospace">\\0</text>
  <text x="628" y="146" font-size="19" font-weight="800" fill="#b85a2b">1 allocation · 1 CPU cache line (64 B)</text>
  <text x="628" y="174" font-size="17" fill="#555">read-only: cannot be modified in place</text>

  <!-- One-way promotion arrow -->
  <line x1="82" y1="194" x2="82" y2="254" stroke="#c0392b" stroke-width="4" marker-end="url(#mM3)"/>
  <text x="184" y="232" font-size="17" font-weight="800" fill="#c0392b">▼ any modification (e.g. APPEND) promotes embstr → raw — one-way, never downgrades</text>

  <!-- Lane 3: raw -->
  <rect x="8" y="258" width="148" height="78" rx="10" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="82" y="292" text-anchor="middle" font-size="23" font-weight="800" fill="#1f6b40">raw</text>
  <text x="82" y="318" text-anchor="middle" font-size="16" fill="#555">&gt; 44 bytes</text>
  <rect x="184" y="264" width="114" height="66" rx="10" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <text x="241" y="303" text-anchor="middle" font-size="17" font-weight="800" fill="#245077" font-family="Menlo,monospace">robj 16B</text>
  <line x1="298" y1="297" x2="344" y2="297" stroke="#2f7d4f" stroke-width="3" marker-end="url(#mM2)"/>
  <rect x="348" y="264" width="252" height="66" rx="10" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="3"/>
  <text x="474" y="303" text-anchor="middle" font-size="16" font-weight="800" fill="#1f6b40" font-family="Menlo,monospace">SDS: hdr | data | free</text>
  <text x="628" y="290" font-size="19" font-weight="800" fill="#1f6b40">2 allocations · modifiable in place</text>
  <text x="628" y="318" font-size="17" fill="#555">makes APPEND &amp; SETRANGE cheap on big strings</text>
</svg>`;

/* SVG 3 — Thước tỷ lệ 64 byte của jemalloc: 16 + 3 + 44 + 1 = 64. */
const jemallocRuler = () => `<svg viewBox="0 0 1110 172" width="1110" height="172" font-family="Arial">
  <!-- Callouts above thin segments -->
  <line x1="323" y1="34" x2="323" y2="52" stroke="#b85a2b" stroke-width="2.5"/>
  <text x="323" y="26" text-anchor="middle" font-size="17" font-weight="800" fill="#b85a2b">SDS hdr · 3 B</text>
  <line x1="1059" y1="34" x2="1059" y2="52" stroke="#404040" stroke-width="2.5"/>
  <text x="1059" y="26" text-anchor="middle" font-size="17" font-weight="800" fill="#404040">\\0 · 1 B</text>

  <!-- 64-byte proportional bar: 16 px / byte, x=43..1067 (1024 px, centered in 1110) -->
  <rect x="43" y="52" width="256" height="56" rx="6" fill="#336791"/>
  <text x="171" y="87" text-anchor="middle" font-size="18" font-weight="800" fill="#fff">robj header · 16 B</text>

  <rect x="299" y="52" width="48" height="56" fill="#e08a1e"/>
  <text x="323" y="87" text-anchor="middle" font-size="17" font-weight="800" fill="#fff">3</text>

  <rect x="347" y="52" width="704" height="56" fill="#2f7d4f"/>
  <text x="699" y="87" text-anchor="middle" font-size="21" font-weight="800" fill="#fff">string data · up to 44 bytes</text>

  <rect x="1051" y="52" width="16" height="56" rx="3" fill="#404040"/>

  <!-- Bottom bracket -->
  <path d="M43,118 L43,132 L1067,132 L1067,118" fill="none" stroke="#404040" stroke-width="2.5"/>
  <text x="555" y="160" text-anchor="middle" font-size="19" font-weight="800" fill="#262626">16 + 3 + 44 + 1 = 64 bytes — one jemalloc size class</text>
</svg>`;

/* SVG 4 — Thước chỉ số byte cho GETRANGE & SETRANGE. */
const sliceRuler = () => `<svg viewBox="0 0 1110 146" width="1110" height="146" font-family="Arial">
  <g font-family="Menlo,monospace" font-size="16" font-weight="700" fill="#555">
    <text x="30" y="26">0</text>
    <text x="290" y="26" fill="#b85a2b">10</text>
    <text x="415" y="26">13</text>
    <text x="820" y="26" fill="#1f6b40">-8</text>
    <text x="1080" y="26" text-anchor="end" fill="#1f6b40">-1 (len 42)</text>
  </g>
  <rect x="30" y="36" width="260" height="54" rx="6" fill="#eef4fa" stroke="#336791" stroke-width="2"/>
  <text x="160" y="70" text-anchor="middle" font-size="18" font-weight="700" fill="#245077" font-family="Menlo,monospace">"GET /home "</text>

  <rect x="290" y="36" width="125" height="54" fill="#fff3c4" stroke="#e08a1e" stroke-width="3"/>
  <text x="352" y="70" text-anchor="middle" font-size="18" font-weight="800" fill="#c0392b" font-family="Menlo,monospace">200→404</text>

  <rect x="415" y="36" width="405" height="54" fill="#f7f7f7" stroke="#bfbfbf" stroke-width="2"/>
  <text x="617" y="70" text-anchor="middle" font-size="17" fill="#555" font-family="Menlo,monospace">" GET /api 401 POST /"</text>

  <rect x="820" y="36" width="260" height="54" rx="6" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="950" y="70" text-anchor="middle" font-size="18" font-weight="700" fill="#1f6b40" font-family="Menlo,monospace">"login 200"</text>

  <text x="352" y="124" text-anchor="middle" font-size="17" font-weight="800" fill="#b85a2b">SETRANGE 10 "404" overwrites in place</text>
  <text x="1080" y="124" text-anchor="end" font-size="17" font-weight="800" fill="#1f6b40">negative indices count from the end</text>
</svg>`;

/* SVG 5 — Đệm byte 0 khi SETRANGE vượt cuối chuỗi. */
const zeroPad = () => {
  let cells = '';
  const ch = ['h', 'e', 'l', 'l', 'o'];
  for (let i = 0; i < 15; i++) {
    const x = 30 + i * 70;
    const isPad = i < 10;
    cells += `<rect x="${x}" y="8" width="70" height="42" fill="${isPad ? '#f6f3ee' : '#f1f9f4'}" stroke="${isPad ? '#bfbfbf' : '#2f7d4f'}" stroke-width="${isPad ? 1.5 : 2.5}"/>`;
    cells += `<text x="${x + 35}" y="35" text-anchor="middle" font-size="${isPad ? 16 : 20}" font-weight="${isPad ? 400 : 800}" fill="${isPad ? '#777' : '#1f6b40'}" font-family="Menlo,monospace">${isPad ? '\\x00' : ch[i - 10]}</text>`;
  }
  return `<svg viewBox="0 0 1110 84" width="1110" height="84" font-family="Arial">${cells}
  <text x="380" y="75" text-anchor="middle" font-size="17" fill="#666">bytes 0..9 — auto zero-padded (0x00)</text>
  <text x="905" y="75" text-anchor="middle" font-size="17" font-weight="800" fill="#1f6b40">bytes 10..14 — "hello" (len 15)</text>
</svg>`;
};

/* SVG 6 — SDS over-allocation sau APPEND + quy tắc tăng trưởng. */
const sdsGrowth = () => `<svg viewBox="0 0 1110 268" width="1110" height="268" font-family="Arial">
  <text x="0" y="28" font-size="20" font-weight="800" fill="#262626">Measured RAM vs actual string length (buf)</text>

  <text x="0" y="84" font-size="18" font-weight="700" fill="#404040">5 appends</text>
  <rect x="128" y="54" width="72" height="46" rx="5" fill="#2f7d4f"/>
  <text x="164" y="83" text-anchor="middle" font-size="16" font-weight="800" fill="#fff">50 B</text>
  <rect x="200" y="54" width="96" height="46" rx="5" fill="#fff3c4" stroke="#e08a1e" stroke-width="2"/>
  <text x="248" y="83" text-anchor="middle" font-size="16" font-weight="800" fill="#b85a2b">+70 B</text>
  <text x="310" y="84" font-size="18" font-weight="700" fill="#b85a2b">120 B total</text>

  <text x="0" y="164" font-size="18" font-weight="700" fill="#404040">105 appends</text>
  <rect x="128" y="134" width="252" height="46" rx="5" fill="#2f7d4f"/>
  <text x="254" y="163" text-anchor="middle" font-size="18" font-weight="800" fill="#fff">1,050 B data</text>
  <rect x="380" y="134" width="256" height="46" rx="5" fill="#fff3c4" stroke="#e08a1e" stroke-width="2"/>
  <text x="508" y="163" text-anchor="middle" font-size="17" font-weight="800" fill="#b85a2b">~1,054 B slack + hdr</text>

  <text x="128" y="218" font-size="18" font-weight="800" fill="#c0392b">MEMORY USAGE = 2,104 B — up to 2× the payload</text>
  <text x="128" y="246" font-size="17" fill="#555">Green = your bytes · Yellow = SDS free slack + object headers</text>

  <rect x="678" y="8" width="424" height="252" rx="14" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <text x="890" y="44" text-anchor="middle" font-size="21" font-weight="800" fill="#245077">SDS growth strategy</text>
  <rect x="704" y="64" width="372" height="64" rx="10" fill="#fff" stroke="#336791" stroke-width="2"/>
  <text x="890" y="90" text-anchor="middle" font-size="18" font-weight="800" fill="#245077">Length &lt; 1 MB</text>
  <text x="890" y="116" text-anchor="middle" font-size="17" fill="#555">double capacity on growth (up to 2×)</text>
  <rect x="704" y="142" width="372" height="64" rx="10" fill="#fff" stroke="#2f7d4f" stroke-width="2"/>
  <text x="890" y="168" text-anchor="middle" font-size="18" font-weight="800" fill="#1f6b40">Length ≥ 1 MB</text>
  <text x="890" y="194" text-anchor="middle" font-size="17" fill="#555">add +1 MB each time it grows</text>
  <text x="890" y="240" text-anchor="middle" font-size="17" font-weight="800" fill="#245077">Payoff: amortised O(1) appends</text>
</svg>`;

/* SVG 7 — Độ trễ client khác khi đọc chuỗi 4MB (số đo thật từ bài web). */
const latencyBars = () => `<svg viewBox="0 0 1110 142" width="1110" height="142" font-family="Arial">
  <text x="0" y="22" font-size="19" font-weight="800" fill="#262626">Impact on EVERY OTHER client during 200 × GET big (4 MB):</text>

  <text x="0" y="58" font-size="18" font-weight="700" fill="#1f6b40">Normal avg latency</text>
  <rect x="242" y="38" width="10" height="26" rx="4" fill="#2f7d4f"/>
  <text x="264" y="58" font-size="18" font-weight="800" fill="#1f6b40">0.09 ms</text>

  <text x="0" y="94" font-size="18" font-weight="700" fill="#b85a2b">Avg during 4MB GETs</text>
  <rect x="242" y="74" width="96" height="26" rx="4" fill="#e08a1e"/>
  <text x="350" y="94" font-size="18" font-weight="800" fill="#b85a2b">4.18 ms  (46× slower)</text>

  <text x="0" y="130" font-size="18" font-weight="700" fill="#c0392b">Worst-case spike</text>
  <rect x="242" y="110" width="710" height="26" rx="4" fill="#c0392b"/>
  <text x="966" y="130" font-size="19" font-weight="800" fill="#c0392b">31 ms</text>
</svg>`;

/* SVG 8 — Cuộc đua mất cập nhật (lost-update race) khi sửa 1 trường JSON trong string. */
const lostUpdate = () => `<svg viewBox="0 0 1110 214" width="1110" height="214" font-family="Arial">
  <defs>
    <marker id="mL1" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#b85a2b"/></marker>
    <marker id="mL2" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#c0392b"/></marker>
  </defs>
  <rect x="8" y="54" width="206" height="104" rx="10" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <text x="111" y="84" text-anchor="middle" font-size="17" font-weight="800" fill="#245077">user:1042 (4 KB)</text>
  <text x="111" y="114" text-anchor="middle" font-size="16" fill="#333" font-family="Menlo,monospace">lastSeen: 10:00</text>
  <text x="111" y="140" text-anchor="middle" font-size="16" fill="#333" font-family="Menlo,monospace">theme: "light"</text>

  <line x1="214" y1="84" x2="246" y2="54" stroke="#b85a2b" stroke-width="2.5" marker-end="url(#mL1)"/>
  <line x1="214" y1="128" x2="246" y2="158" stroke="#c0392b" stroke-width="2.5" marker-end="url(#mL2)"/>

  <rect x="250" y="14" width="200" height="72" rx="10" fill="#fff7ef" stroke="#e08a1e" stroke-width="2.5"/>
  <text x="350" y="43" text-anchor="middle" font-size="17" font-weight="800" fill="#b85a2b">Req A: GET (4 KB)</text>
  <text x="350" y="69" text-anchor="middle" font-size="16" fill="#555">reads 10:00, light</text>
  <line x1="450" y1="50" x2="484" y2="50" stroke="#b85a2b" stroke-width="2.5" marker-end="url(#mL1)"/>
  <rect x="488" y="14" width="256" height="72" rx="10" fill="#fff7ef" stroke="#e08a1e" stroke-width="2.5"/>
  <text x="616" y="43" text-anchor="middle" font-size="17" font-weight="800" fill="#b85a2b">Req A: SET (4 KB) #1</text>
  <text x="616" y="69" text-anchor="middle" font-size="16" fill="#555">writes 10:05, light</text>

  <rect x="250" y="126" width="200" height="72" rx="10" fill="#fdf0ee" stroke="#c0392b" stroke-width="2.5"/>
  <text x="350" y="155" text-anchor="middle" font-size="17" font-weight="800" fill="#a52a1d">Req B: GET (4 KB)</text>
  <text x="350" y="181" text-anchor="middle" font-size="16" fill="#555">reads 10:00, light</text>
  <line x1="450" y1="162" x2="514" y2="162" stroke="#c0392b" stroke-width="2.5" marker-end="url(#mL2)"/>
  <rect x="518" y="126" width="256" height="72" rx="10" fill="#fdf0ee" stroke="#c0392b" stroke-width="2.5"/>
  <text x="646" y="155" text-anchor="middle" font-size="17" font-weight="800" fill="#a52a1d">Req B: SET (4 KB) #2</text>
  <text x="646" y="181" text-anchor="middle" font-size="16" fill="#555">writes 10:00, dark</text>

  <line x1="744" y1="54" x2="816" y2="86" stroke="#b85a2b" stroke-width="2.5" stroke-dasharray="6 4" marker-end="url(#mL1)"/>
  <line x1="774" y1="158" x2="816" y2="128" stroke="#c0392b" stroke-width="3" marker-end="url(#mL2)"/>

  <rect x="820" y="50" width="282" height="112" rx="10" fill="#fdf0ee" stroke="#c0392b" stroke-width="3"/>
  <text x="961" y="82" text-anchor="middle" font-size="18" font-weight="800" fill="#a52a1d">Final user:1042</text>
  <text x="961" y="114" text-anchor="middle" font-size="16" font-weight="800" fill="#c0392b" font-family="Menlo,monospace">lastSeen: 10:00 ← LOST</text>
  <text x="961" y="142" text-anchor="middle" font-size="16" font-weight="700" fill="#1f6b40" font-family="Menlo,monospace">theme: "dark"</text>
</svg>`;

/* SVG 9 — Cây quyết định: String vs Hash vs Object Storage. */
const pickType = () => `<svg viewBox="0 0 1110 298" width="1110" height="298" font-family="Arial">
  <defs><marker id="mD1" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#b85a2b"/></marker></defs>
  <rect x="44" y="102" width="240" height="92" rx="12" fill="#fffaf5" stroke="#b85a2b" stroke-width="3"/>
  <text x="164" y="140" text-anchor="middle" font-size="21" font-weight="800" fill="#b85a2b">What are you</text>
  <text x="164" y="168" text-anchor="middle" font-size="21" font-weight="800" fill="#b85a2b">storing?</text>
  <path d="M284,126 L358,48" stroke="#b85a2b" stroke-width="3" marker-end="url(#mD1)"/>
  <path d="M284,148 L358,148" stroke="#b85a2b" stroke-width="3" marker-end="url(#mD1)"/>
  <path d="M284,170 L358,250" stroke="#b85a2b" stroke-width="3" marker-end="url(#mD1)"/>

  <rect x="364" y="10" width="342" height="76" rx="10" fill="#eef4fa" stroke="#336791" stroke-width="3"/>
  <text x="535" y="42" text-anchor="middle" font-size="22" font-weight="800" fill="#245077">Redis String</text>
  <text x="535" y="68" text-anchor="middle" font-size="17" fill="#555">int · embstr · raw</text>

  <rect x="364" y="110" width="342" height="76" rx="10" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="3"/>
  <text x="535" y="142" text-anchor="middle" font-size="22" font-weight="800" fill="#1f6b40">Redis Hash (Ch 5)</text>
  <text x="535" y="168" text-anchor="middle" font-size="17" fill="#555">HSET / HGET per field</text>

  <rect x="364" y="212" width="342" height="76" rx="10" fill="#fff7ef" stroke="#e08a1e" stroke-width="3"/>
  <text x="535" y="244" text-anchor="middle" font-size="22" font-weight="800" fill="#b85a2b">Object Storage + URL</text>
  <text x="535" y="270" text-anchor="middle" font-size="17" fill="#555">S3 / R2 + short String key</text>

  <g font-size="19" fill="#333">
    <text x="734" y="40" font-weight="800" fill="#245077">HTML, JSON cache, tokens, INCR</text>
    <text x="734" y="66" font-size="17" fill="#555">read whole, write whole, compact</text>
    <text x="734" y="140" font-weight="800" fill="#1f6b40">User profile, session, cart</text>
    <text x="734" y="166" font-size="17" fill="#555">atomic single-field edits, zero race</text>
    <text x="734" y="242" font-weight="800" fill="#b85a2b">Images, PDFs, 4MB+ exports</text>
    <text x="734" y="268" font-size="17" fill="#555">keeps the single thread unblocked</text>
  </g>
</svg>`;

/* Icon nét mảnh dùng cho slide 13 (icards). */
const icoDoc = iconSvg('<path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/><path d="M9 15l2 2 4-4"/>', '#2f7d4f');
const icoHash = iconSvg('<line x1="4" y1="9" x2="20" y2="9"/><line x1="4" y1="15" x2="20" y2="15"/><line x1="10" y1="3" x2="8" y2="21"/><line x1="16" y1="3" x2="14" y2="21"/>', '#2f7d4f');
const icoWarn = iconSvg('<path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"/><line x1="12" y1="9" x2="12" y2="13"/><line x1="12" y1="17" x2="12.01" y2="17"/>', '#e08a1e');
const icoStop = iconSvg('<circle cx="12" cy="12" r="10"/><line x1="4.93" y1="4.93" x2="19.07" y2="19.07"/>', '#c0392b');

export const slides = lamDeck({ chuong: 'Chapter 3 — Strings', bai: '3.1' }, [
  {
    cover: true,
    t: 'Strings, and their<br>three encodings',
    sub: 'int · embstr · raw — allocator math, atomic SET,<br>range ops, APPEND slack, and the 4MB latency trap.',
  },

  {
    t: 'What you will get from this lesson',
    to: true,
    giua: true,
    body: `
<ul>
<li>Why one ${c('SET')} command stores values in <b>three encodings</b> (${c('int')}, ${c('embstr')}, ${c('raw')})</li>
<li>The <b>44-byte</b> jemalloc math — and why promotion to ${c('raw')} is <b>one-way</b></li>
<li>Modern ${c('SET')} options (${c('EX')}, ${c('NX')}, ${c('XX')}, ${c('KEEPTTL')}, ${c('GET')}) that compose atomically</li>
<li>Partial access (${c('GETRANGE')}, ${c('SETRANGE')}), zero-padding DoS, and ${c('APPEND')} <b>2× slack</b></li>
<li>What belongs in a string — and why a <b>4MB value</b> stalls every other client</li>
</ul>
${box('What a Redis string really is', 'A binary-safe <b>byte sequence up to 512MB</b> — text, JSON, a JPEG, a serialised protobuf, or a counter. Reached for first, understood least.', 'lam')}`,
  },

  {
    t: 'Everyday example: one SET, three ways to pack',
    body: `
${packAnalogy()}
<p style="font-size:22px;margin:0">You send the exact same command — ${c('SET key value')} — yet Redis packs the value in three completely different ways depending on what it looks like.</p>
${two(
  box('Why Redis bothers', 'Shared integers save massive RAM; short strings fit inside a single CPU cache line.', 'xanh'),
  box('Why you should care', 'Crossing a hidden threshold can double memory or change how mutations behave.', ''),
)}`,
  },

  {
    t: 'Seeing the three encodings on a real server',
    body: `
${runRedis(
  `redis-cli SET a 42;              redis-cli OBJECT ENCODING a
redis-cli SET b "short text";    redis-cli OBJECT ENCODING b
redis-cli SET c "$(head -c 50 /dev/zero | tr '\\0' 'x')"; redis-cli OBJECT ENCODING c
redis-cli APPEND b "!";          redis-cli OBJECT ENCODING b
redis-cli MEMORY USAGE a; redis-cli MEMORY USAGE b`,
  `"int"
"embstr"
"raw"
(integer) 11
"raw"
(integer) 56
(integer) 64`,
  { sm: true, hl: [4], hlOut: [1, 2, 3, 5] },
)}
${two(
  box('Three values, three encodings', `${c('42')} → <b>int</b> (56&nbsp;B) · ${c('"short text"')} → <b>embstr</b><br>50&nbsp;×&nbsp;${c('x')} → <b>raw</b>.`, 'lam'),
  box('One-way surprise', `After ${c('APPEND b "!"')}, ${c('b')} is only <b>11 bytes</b> — yet it became <b>raw</b> (64&nbsp;B) and never reverts.`, 'do2'),
)}`,
  },

  {
    t: 'How Redis lays out int, embstr, and raw in RAM',
    body: `
${memLayout()}
${box('Why Redis never downgrades', `Checking whether a mutated string could shrink back into <b>embstr</b> would waste CPU on every write. Once promoted to <b>raw</b>, a key stays <b>raw</b> until replaced by a fresh ${c('SET')}.`, 'lam')}`,
  },

  {
    t: 'Why 44 bytes? Allocator arithmetic',
    body: `
${jemallocRuler()}
${bang(
  ['Encoding', 'When Redis picks it', 'Allocations', 'Modifiable in place?'],
  [
    [c('int'), 'Parses as 64-bit integer (0–9999 shared)', '0 extra (shared) / 1', 'No — re-encoded on string edit'],
    [c('embstr'), 'String ≤ 44 bytes', '1 contiguous 64 B block', 'No — any edit promotes to raw'],
    [c('raw'), 'String &gt; 44 bytes (or mutated embstr)', '2 (robj + SDS buffer)', 'Yes — cheap APPEND / SETRANGE'],
  ],
  { crit: true, co: 18 },
)}
${box('Allocator math explains memory cliffs', 'Add byte #45 and Redis crosses a 64-byte jemalloc bin — the same reason “just add one more field” sometimes doubles a key’s cost (Chapter 5).', '')}`,
  },

  {
    t: 'Modern SET: every option on one command',
    body: `
${runRedis(
  `redis-cli SET k v EX 60          # with a TTL
redis-cli SET k v NX             # only if absent — this is a lock (Chapter 7)
redis-cli SET k v XX             # only if present
redis-cli SET k v KEEPTTL        # keep the existing TTL (Lesson 2.2)
redis-cli SET k newv GET         # 6.2+: set, and return the OLD value
redis-cli SET k v IDLE 0 2>&1 | tail -1`,
  `OK
(nil)
OK
OK
"v"
(error) ERR syntax error`,
  { sm: true, hl: [2, 5, 6], hlOut: [2, 5, 6] },
)}
${two(
  box('NX returns (nil), not an error', `${c('SET lock:x token NX EX 30')} returning ${c('(nil)')} means someone else holds it. One line is a distributed lock — releasing it safely is harder (Chapter 7).`, 'lam'),
  box('Unknown options fail loudly', `${c('IDLE 0')} returns ${c('ERR syntax error')}. Redis rejects unrecognised options instead of silently doing the wrong thing.`, 'xanh'),
)}`,
  },

  {
    t: 'Why modern SET replaced four legacy commands',
    body: `
${bang(
  ['Goal', 'Legacy / related', 'Modern atomic form', 'What to know'],
  [
    ['Set with TTL', c('SETEX k 60 v'), c('SET k v EX 60'), 'Composes with NX / XX / GET'],
    ['Set if absent', c('SETNX k v'), c('SET k v NX EX 30'), 'Lock + expiry in one command'],
    ['Atomic swap', c('GETSET k newv'), c('SET k newv GET'), 'Redis 6.2+; composes with EX & KEEPTTL'],
    ['Multi-key set', c('MSETNX k1 v1 …'), c('MSET k1 v1 k2 v2'), 'MSET is atomic; MSETNX is all-or-nothing'],
  ],
  { crit: true, co: 19 },
)}
${vsd(
  `${redisCli(`SETNX lock:x token
# ← app crashes right here!
EXPIRE lock:x 30`, { sm: true })}<p style="font-size:18px;margin:8px 0 0">Two commands = a <b>race condition</b>. A crash between them leaves a lock with no TTL forever.</p>`,
  `${redisCli(`SET lock:x token NX EX 30
# OK    → lock acquired
# (nil) → already held`, { sm: true })}<p style="font-size:18px;margin:8px 0 0">One <b>atomic</b> command: condition and TTL succeed or fail together.</p>`,
  '✗ Wrong — legacy two-step race',
  '✓ Right — atomic SET',
)}`,
  },

  {
    t: 'Reading and editing slices: GETRANGE & SETRANGE',
    body: `
${runRedis(
  `redis-cli SET log:2026-08-22 "GET /home 200 GET /api 401 POST /login 200"
redis-cli GETRANGE log:2026-08-22 0 12
redis-cli GETRANGE log:2026-08-22 -8 -1
redis-cli SETRANGE log:2026-08-22 10 "404"
redis-cli GETRANGE log:2026-08-22 0 20
redis-cli STRLEN log:2026-08-22`,
  `"GET /home 20"
"login 200"
(integer) 42
"GET /home 404 GET /ap"
(integer) 42`,
  { sm: true, hl: [4], hlOut: [3, 4] },
)}
${sliceRuler()}`,
  },

  {
    t: 'Zero-padding with SETRANGE — and a security trap',
    body: `
${runRedis(
  `# SETRANGE past the end zero-pads — a fixed-width record store in one key
redis-cli DEL rec >/dev/null
redis-cli SETRANGE rec 10 "hello"
redis-cli STRLEN rec
redis-cli --no-raw GETRANGE rec 0 14`,
  `(integer) 15
(integer) 15
"\\x00\\x00\\x00\\x00\\x00\\x00\\x00\\x00\\x00\\x00hello"`,
  { sm: true, hl: [3], hlOut: [3] },
)}
${zeroPad()}
${two(
  box('Attacker vector: memory exhaustion', `${c('SETRANGE k 100000000 "x"')} creates a <b>100MB</b> key of zero bytes in <b>one blocking allocation</b>. An untrusted user offset is a DoS bug.`, 'do2'),
  box('Defense & legitimate use', `Always <b>bound the offset</b> before calling ${c('SETRANGE')}. Legitimate use: preallocating a fixed-width record store or a bitmap.`, 'xanh'),
)}`,
  },

  {
    t: 'APPEND, and the growth it hides',
    body: `
${runRedis(
  `redis-cli DEL buf >/dev/null
for i in $(seq 1 5); do redis-cli APPEND buf "0123456789" >/dev/null; done
redis-cli STRLEN buf
redis-cli MEMORY USAGE buf
for i in $(seq 1 100); do redis-cli APPEND buf "0123456789" >/dev/null; done
redis-cli STRLEN buf
redis-cli MEMORY USAGE buf`,
  `(integer) 50
(integer) 120
(integer) 1050
(integer) 2104`,
  { sm: true, hl: [4, 7], hlOut: [2, 4] },
)}
${two(
  box('1,050 bytes occupying 2,104', 'After 5 appends: <b>50 B → 120 B</b>.<br>After 105 appends: <b>1,050 B → 2,104 B</b> — roughly <b>2×</b> the string’s length.', 'do2'),
  box('Not a bug — SDS pre-allocation', '<b>Simple Dynamic Strings (SDS)</b> over-allocates free slack on every growth so repeated appends do not copy the whole buffer each time.', 'lam'),
)}`,
  },

  {
    t: 'Inside SDS: APPEND over-allocation & two fixes',
    giua: true,
    body: `
${sdsGrowth()}
${two(
  box('Fix 1: final size known upfront', `Preallocate once with ${c('SETRANGE')} at the final offset — avoids repeated doubling allocations.`, 'xanh'),
  box('Fix 2: string finished growing', `Built a buffer with ${c('APPEND')} and now it is stable? Rewrite it once with ${c('SET')} to reclaim the slack.`, 'lam'),
)}`,
  },

  {
    t: 'What belongs in a string — and what does not',
    body: `
${icards(
  [
    [icoDoc, 'Cached rendered fragment (ideal)', 'HTML, a JSON response, or a signed token. Read whole, written whole, never partially updated — the string’s <b>ideal case</b>.'],
    [icoHash, 'Counter or flag (ideal)', `<b>INCR</b> with the ${c('int')} encoding. Free memory for 0–9999 via shared objects, atomic with zero coordination (Lesson 3.2).`],
    [icoWarn, 'Serialised object you update (avoid)', 'Read 4KB, parse, edit 1 field, write 4KB. Wastes bandwidth &amp; CPU and causes a <b>lost-update race</b>. Use a <b>Hash</b> (Ch 5).'],
    [icoStop, 'Multi-megabyte blob (never)', 'Images, large exports, whole tables. A 4MB value read 1,000×/s = <b>4GB/s</b> of memcpy on one thread. Use object storage + cache URL.'],
  ],
  2,
  { fs: 19 },
)}
${box('Quick litmus test', 'Two questions decide it: <b>(1)</b> Do you always read &amp; write the value whole? <b>(2)</b> Is it small enough not to stall Redis’s single thread?', 'lam')}`,
  },

  {
    t: 'Real latency test: reading one 4MB string',
    body: `
${runRedis(
  `redis-cli SET big "$(head -c 4194304 /dev/urandom | base64 | head -c 4194304)"
redis-cli STRLEN big
redis-cli --latency -i 2 &
for i in $(seq 1 200); do redis-cli GET big >/dev/null; done
wait`,
  `(integer) 4194304
min: 0, max: 31, avg: 4.18 (412 samples)`,
  { sm: true, hl: [4], hlOut: [2] },
)}
${latencyBars()}
${box('A latency problem, not just a memory problem', 'Every read copies 4MB into an output buffer while the <b>single thread</b> (Lesson 1.1) is held. Two hundred reads slowed down <b>every unrelated client</b>.', 'do2')}`,
  },

  {
    t: 'Pitfall: updating one field inside a JSON string',
    body: `
${lostUpdate()}
${vsd(
  `<p style="font-size:19px;margin:0">${c('GET user:1042')} → ${c('JSON.parse')} → edit ${c('lastSeen')} → ${c('SET')}</p>
<ul style="font-size:18px;margin:8px 0 0;gap:5px">
<li>Moves <b>4KB twice</b> for an 8-byte edit: at 1,000/s = <b>8MB/s</b> traffic for <b>8KB</b> of change.</li>
<li>Silent <b>lost-update race</b> between two concurrent writers — no error anywhere.</li>
</ul>`,
  `<p style="font-size:19px;margin:0">${c('HSET user:1042 lastSeen 1787…')}</p>
<ul style="font-size:18px;margin:8px 0 0;gap:5px">
<li>Touches <b>one field atomically</b> — sends ~<b>20 bytes</b> over the network.</li>
<li>Concurrent updates to ${c('lastSeen')} and ${c('theme')} never overwrite each other (Chapter 5).</li>
</ul>`,
  '✗ Wrong — read-modify-write JSON string',
  '✓ Right — update one field in a Hash',
)}`,
  },

  {
    t: 'Decision guide: String vs Hash vs Object Storage',
    giua: true,
    body: `
${pickType()}
${box('Rule of thumb', 'Keep strings for values you read and write <b>whole</b>. The moment you parse a string to change one field, the type is wrong. (See <b>Node.js 12.3</b> for measured <b>95× RAM</b> differences across structures.)', 'xanh')}`,
  },

  {
    t: 'Exercise: predict the encoding & spot the trap',
    giua: true,
    body: `
${steps([
  `Predict ${c('OBJECT ENCODING')} for: (a) ${c('SET k1 42')} · (b) ${c('SET k2 "short text"')} · (c) ${c('SET k3 "<50 x\'s>"')} · (d) ${c('APPEND k2 "!"')}.`,
  `A buffer built with 105 ${c('APPEND')} calls holds <b>1,050 bytes</b> of data but takes <b>2,104 bytes</b> of RAM. It will not grow again — how do you reclaim the slack?`,
  `An endpoint passes user input straight into ${c('SETRANGE key offset "1"')}. What happens if an attacker sends ${c('offset = 100000000')} — and how do you defend?`,
])}
${box('Answers', `<b>1)</b> (a) ${c('int')} · (b) ${c('embstr')} · (c) ${c('raw')} · (d) ${c('raw')} (one-way promotion even at 11 bytes).<br><b>2)</b> Rewrite the key once with ${c('SET')} (or preallocate upfront with ${c('SETRANGE')} when the final size is known).<br><b>3)</b> One blocking <b>100MB</b> zero-filled allocation (memory-exhaustion DoS). Validate and bound ${c('offset')} before calling ${c('SETRANGE')}.`, 'xanh')}`,
  },

  {
    t: 'Check yourself',
    to: true,
    giua: true,
    body: `
<ol>
<li>Why is the ${c('embstr')} cutoff <b>44 bytes</b> — and what happens if you ${c('APPEND')} one byte to a 10-byte ${c('embstr')}?</li>
<li>Why does ${c('SET lock:x token NX EX 30')} beat running ${c('SETNX')} followed by ${c('EXPIRE')}?</li>
<li>Why does reading a <b>4MB</b> string slow down unrelated Redis clients?</li>
</ol>
${box('Answers', `<b>1)</b> 64B jemalloc bin − 16B ${c('robj')} − 3B SDS hdr − 1B null = 44B; any mutation promotes to ${c('raw')} permanently.<br><b>2)</b> Atomic: avoids a crash between commands leaving a lock with no TTL.<br><b>3)</b> Copying 4MB into an output buffer holds the single thread (200 reads took avg latency from 0.09ms to 4.18ms, max 31ms).`, 'xanh')}`,
  },

  {
    t: 'Summary',
    body: `
${cards(
  [
    ['1 · Three encodings', `${c('int')} (0–9999 shared), ${c('embstr')} (≤ 44&nbsp;B, 1 alloc), ${c('raw')} (&gt; 44&nbsp;B, 2 allocs). Any edit promotes to <b>raw</b> permanently.`],
    ['2 · Atomic SET options', `${c('NX')}, ${c('XX')}, ${c('EX')}, ${c('KEEPTTL')}, ${c('GET')} replace legacy commands and compose cleanly without races.`],
    ['3 · 4MB = latency trap', '200 reads of a 4MB string pushed every other client from <b>0.09ms → 4.18ms</b> (31ms max).'],
  ],
  3,
)}
<ul style="font-size:21px;margin:2px 0">
<li><b>Allocator math &amp; SDS:</b> 44 B = 64 − 16 − 3 − 1; ${c('APPEND')} over-allocates up to 2× (rewrite with ${c('SET')} to reclaim); bound ${c('SETRANGE')} offsets.</li>
<li><b>Pick the right structure:</b> read/write whole → <b>String</b>; partial field update → <b>Hash</b> (Ch 5); multi-MB blob → <b>object storage + URL</b>.</li>
</ul>
${two(
  box('Practice — Code Lab', 'Predict 6 encodings, measure the 44-byte jump, and test APPEND 2× slack at <b>cuongthai.com/code-lab</b>.', 'lam'),
  box('Next &amp; connected', `<b>Lesson 3.2</b> — Atomic counters &amp; ${c('INCR')} · Also see <b>Node.js 12.3</b> (95× RAM across structures).`, 'xanh'),
)}`,
  },
]);
