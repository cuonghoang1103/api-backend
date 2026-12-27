/**
 * rds-00-1 — Redis · Section 0 · Lesson 0.1 "What Redis solves" (slide EN, kiểu FU).
 * Nguồn: ngu-canh/bai-web.html (Section 0 · Lesson 0.1). Output redis-cli / redis-benchmark giữ nguyên từ bài web.
 */
import { lamDeck, runRedis, bang, two, cot, box, steps, icards, iconSvg, hub, kw, vsd, c } from './_rds-chung.mjs';

export const deck = {
  key: 'rds-00-1',
  code: 'RDS 0.1',
  title: 'What Redis solves',
  sub: 'RAM vs disk · data structures · real benchmarks · when to use Redis',
};

/* 1. Ẩn dụ đời thường: bàn làm việc (RAM) vs phòng lưu trữ (đĩa). */
const deskVsArchive = () => `<svg viewBox="0 0 1110 278" width="1110" height="278" font-family="Arial">
  <rect x="8" y="8" width="508" height="262" rx="14" fill="#fff7ef" stroke="#e08a1e" stroke-width="3"/>
  <text x="262" y="44" text-anchor="middle" font-size="24" font-weight="800" fill="#b85a2b">Your desk = RAM (Redis)</text>
  <!-- Bàn + giấy ghi chú + sổ mở -->
  <rect x="84" y="160" width="356" height="16" rx="5" fill="#d99b52"/>
  <rect x="108" y="176" width="14" height="26" fill="#b87c3a"/>
  <rect x="402" y="176" width="14" height="26" fill="#b87c3a"/>
  <!-- Sticky notes -->
  <rect x="112" y="88" width="76" height="64" rx="6" fill="#fff3c4" stroke="#e08a1e" stroke-width="2.5"/>
  <line x1="126" y1="108" x2="174" y2="108" stroke="#c9892b" stroke-width="3" stroke-linecap="round"/>
  <line x1="126" y1="122" x2="166" y2="122" stroke="#c9892b" stroke-width="3" stroke-linecap="round"/>
  <line x1="126" y1="136" x2="156" y2="136" stroke="#c9892b" stroke-width="3" stroke-linecap="round"/>
  <!-- Open quick notebook -->
  <rect x="208" y="80" width="128" height="76" rx="7" fill="#fff" stroke="#336791" stroke-width="2.5"/>
  <line x1="272" y1="80" x2="272" y2="156" stroke="#336791" stroke-width="2"/>
  <line x1="222" y1="102" x2="260" y2="102" stroke="#8aa8c2" stroke-width="3" stroke-linecap="round"/>
  <line x1="222" y1="118" x2="256" y2="118" stroke="#8aa8c2" stroke-width="3" stroke-linecap="round"/>
  <line x1="222" y1="134" x2="250" y2="134" stroke="#8aa8c2" stroke-width="3" stroke-linecap="round"/>
  <line x1="284" y1="102" x2="322" y2="102" stroke="#8aa8c2" stroke-width="3" stroke-linecap="round"/>
  <line x1="284" y1="118" x2="318" y2="118" stroke="#8aa8c2" stroke-width="3" stroke-linecap="round"/>
  <!-- Lightning icon -->
  <circle cx="382" cy="116" r="28" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <path d="M386,98 L372,118 L382,118 L378,134 L394,113 L384,113 Z" fill="#2f7d4f"/>
  <text x="262" y="226" text-anchor="middle" font-size="20" font-weight="800" fill="#b85a2b">Reach out in a split second</text>
  <text x="262" y="253" text-anchor="middle" font-size="18" fill="#555">Limited space · clears when the desk is wiped</text>

  <circle cx="555" cy="139" r="26" fill="#336791"/>
  <text x="555" y="146" text-anchor="middle" font-size="19" font-weight="800" fill="#fff">VS</text>

  <rect x="594" y="8" width="508" height="262" rx="14" fill="#eef4fa" stroke="#336791" stroke-width="3"/>
  <text x="848" y="44" text-anchor="middle" font-size="24" font-weight="800" fill="#245077">Archive room = Disk (PostgreSQL)</text>
  <!-- Ba tủ hồ sơ cao -->
  <g fill="#fff" stroke="#336791" stroke-width="2.5">
    <rect x="698" y="74" width="84" height="122" rx="6"/>
    <rect x="796" y="74" width="84" height="122" rx="6"/>
    <rect x="894" y="74" width="84" height="122" rx="6"/>
  </g>
  <g stroke="#7fa1bf" stroke-width="2">
    <line x1="698" y1="115" x2="782" y2="115"/><line x1="698" y1="156" x2="782" y2="156"/>
    <line x1="796" y1="115" x2="880" y2="115"/><line x1="796" y1="156" x2="880" y2="156"/>
    <line x1="894" y1="115" x2="978" y2="115"/><line x1="894" y1="156" x2="978" y2="156"/>
  </g>
  <g stroke="#336791" stroke-width="3" stroke-linecap="round">
    <line x1="730" y1="95" x2="750" y2="95"/><line x1="730" y1="136" x2="750" y2="136"/><line x1="730" y1="176" x2="750" y2="176"/>
    <line x1="828" y1="95" x2="848" y2="95"/><line x1="828" y1="136" x2="848" y2="136"/><line x1="828" y1="176" x2="848" y2="176"/>
    <line x1="926" y1="95" x2="946" y2="95"/><line x1="926" y1="136" x2="946" y2="136"/><line x1="926" y1="176" x2="946" y2="176"/>
  </g>
  <!-- Shield / durability badge -->
  <circle cx="998" cy="176" r="22" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <path d="M998,163 L1009,168 L1009,177 C1009,184 998,190 998,190 C998,190 987,184 987,177 L987,168 Z" fill="#2f7d4f"/>
  <text x="848" y="226" text-anchor="middle" font-size="20" font-weight="800" fill="#245077">Walk down the hall to fetch a folder</text>
  <text x="848" y="253" text-anchor="middle" font-size="18" fill="#555">Huge, cheap, durable · holds the source of truth</text>
</svg>`;

/* 2. Thang độ trễ (log scale) theo đúng số liệu bài web. */
const latencyLadder = () => `<svg viewBox="0 0 1110 350" width="1110" height="350" font-family="Arial">
  <text x="1100" y="22" text-anchor="end" font-size="16" fill="#777">Bar widths drawn on a log scale</text>

  <!-- Row 1: L1 -->
  <text x="10" y="54" font-size="19" font-weight="700" fill="#555">CPU L1 cache</text>
  <text x="10" y="75" font-size="16" fill="#777">processor only</text>
  <rect x="265" y="40" width="22" height="32" rx="5" fill="#8a8a8a"/>
  <text x="300" y="63" font-size="18" font-weight="800" fill="#555">≈ 1 ns</text>
  <text x="372" y="63" font-size="17" fill="#666">app code never touches this directly</text>

  <!-- Row 2: RAM (highlighted) -->
  <rect x="2" y="92" width="1106" height="62" rx="10" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="14" y="119" font-size="19" font-weight="800" fill="#1f6b40">Main memory (RAM)</text>
  <text x="14" y="141" font-size="16" font-weight="700" fill="#1f6b40">Redis lives here</text>
  <rect x="265" y="107" width="90" height="32" rx="5" fill="#2f7d4f"/>
  <text x="368" y="130" font-size="19" font-weight="800" fill="#1f6b40">≈ 100 ns</text>
  <text x="466" y="130" font-size="18" font-weight="700" fill="#1f6b40">← 1,000× faster than SSD</text>

  <!-- Row 3: SSD -->
  <text x="10" y="186" font-size="19" font-weight="700" fill="#245077">SSD random read</text>
  <text x="10" y="207" font-size="16" fill="#666">Postgres past page cache</text>
  <rect x="265" y="172" width="260" height="32" rx="5" fill="#336791"/>
  <text x="538" y="195" font-size="18" font-weight="800" fill="#245077">≈ 100 µs</text>
  <text x="630" y="195" font-size="17" fill="#555">(1,000× slower than RAM)</text>

  <!-- Row 4: Network RTT -->
  <text x="10" y="252" font-size="19" font-weight="700" fill="#b85a2b">Network RTT (same DC)</text>
  <text x="10" y="273" font-size="16" fill="#666">TCP round trip</text>
  <rect x="265" y="238" width="365" height="32" rx="5" fill="#e08a1e"/>
  <text x="643" y="261" font-size="18" font-weight="800" fill="#b85a2b">≈ 500 µs</text>
  <text x="735" y="261" font-size="17" font-weight="700" fill="#b85a2b">slower than Redis itself!</text>

  <!-- Row 5: Spinning disk -->
  <text x="10" y="318" font-size="19" font-weight="700" fill="#a52a1d">Spinning disk seek</text>
  <text x="10" y="339" font-size="16" fill="#666">cheap VPS storage</text>
  <rect x="265" y="304" width="500" height="32" rx="5" fill="#c0392b"/>
  <text x="778" y="327" font-size="18" font-weight="800" fill="#a52a1d">≈ 10 ms</text>
  <text x="862" y="327" font-size="17" fill="#555">(100,000× slower)</text>
</svg>`;

/* 3. Phân rã độ trễ p50 = 0.311 ms: Redis vài µs vs mạng TCP. */
const p50Split = () => `<svg viewBox="0 0 1110 130" width="1110" height="130" font-family="Arial">
  <text x="12" y="24" font-size="19" font-weight="800" fill="#404040">Where p50 = 0.311 ms goes on one command:</text>
  <rect x="12" y="40" width="96" height="44" rx="7" fill="#2f7d4f"/>
  <text x="60" y="68" text-anchor="middle" font-size="16" font-weight="800" fill="#fff">few µs</text>
  <rect x="114" y="40" width="984" height="44" rx="7" fill="#fff7ef" stroke="#e08a1e" stroke-width="2.5"/>
  <text x="606" y="69" text-anchor="middle" font-size="20" font-weight="800" fill="#b85a2b">Waiting for TCP network round trip (~10× longer than Redis work)</text>
  <line x1="60" y1="86" x2="60" y2="104" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="12" y="123" font-size="17" font-weight="700" fill="#1f6b40">Redis work</text>
  <text x="606" y="123" text-anchor="middle" font-size="17" fill="#555">Single-threaded process · ordinary hardware · &gt;70,000 ops/sec</text>
</svg>`;

/* 4. Minh hoạ cấu trúc Sorted Set (ZSET) cho bảng xếp hạng lb. */
const zsetViz = () => `<svg viewBox="0 0 430 436" width="430" height="436" font-family="Arial">
  <rect x="4" y="4" width="422" height="428" rx="12" fill="#fffaf5" stroke="#e3c9ae" stroke-width="2"/>
  <text x="215" y="34" text-anchor="middle" font-size="20" font-weight="800" fill="#245077">Key: lb (Sorted Set · ZSET)</text>
  <text x="215" y="58" text-anchor="middle" font-size="16" fill="#666">Always kept ordered by score</text>

  <!-- Row 0: dave -->
  <rect x="18" y="76" width="286" height="58" rx="9" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <rect x="28" y="88" width="42" height="34" rx="6" fill="#2f7d4f"/>
  <text x="49" y="111" text-anchor="middle" font-size="17" font-weight="800" fill="#fff">#0</text>
  <text x="86" y="112" font-size="20" font-weight="800" fill="#262626" font-family="Menlo,monospace">dave</text>
  <text x="290" y="112" text-anchor="end" font-size="20" font-weight="800" fill="#1f6b40" font-family="Menlo,monospace">2310</text>

  <!-- Row 1: bob -->
  <rect x="18" y="148" width="286" height="58" rx="9" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2"/>
  <rect x="28" y="160" width="42" height="34" rx="6" fill="#336791"/>
  <text x="49" y="183" text-anchor="middle" font-size="17" font-weight="800" fill="#fff">#1</text>
  <text x="86" y="184" font-size="20" font-weight="800" fill="#262626" font-family="Menlo,monospace">bob</text>
  <text x="290" y="184" text-anchor="end" font-size="20" font-weight="800" fill="#245077" font-family="Menlo,monospace">1980</text>

  <!-- Row 2: carol (ZREVRANK target) -->
  <rect x="18" y="220" width="286" height="58" rx="9" fill="#fff3c4" stroke="#e08a1e" stroke-width="3"/>
  <rect x="28" y="232" width="42" height="34" rx="6" fill="#e08a1e"/>
  <text x="49" y="255" text-anchor="middle" font-size="17" font-weight="800" fill="#fff">#2</text>
  <text x="86" y="256" font-size="20" font-weight="800" fill="#262626" font-family="Menlo,monospace">carol</text>
  <text x="290" y="256" text-anchor="end" font-size="20" font-weight="800" fill="#b85a2b" font-family="Menlo,monospace">1740</text>

  <!-- Row 3: alice -->
  <rect x="18" y="292" width="286" height="58" rx="9" fill="#fff" stroke="#bfbfbf" stroke-width="2"/>
  <rect x="28" y="304" width="42" height="34" rx="6" fill="#8a8a8a"/>
  <text x="49" y="327" text-anchor="middle" font-size="17" font-weight="800" fill="#fff">#3</text>
  <text x="86" y="328" font-size="20" font-weight="700" fill="#666" font-family="Menlo,monospace">alice</text>
  <text x="290" y="328" text-anchor="end" font-size="20" font-weight="700" fill="#666" font-family="Menlo,monospace">1520</text>

  <!-- Bracket for Top 3 (0..2) -->
  <path d="M312,82 L326,82 L326,272 L312,272" fill="none" stroke="#2f7d4f" stroke-width="3"/>
  <text x="374" y="172" text-anchor="middle" font-size="18" font-weight="800" fill="#1f6b40">Top 3</text>
  <text x="374" y="196" text-anchor="middle" font-size="16" font-weight="700" fill="#1f6b40" font-family="Menlo,monospace">0 .. 2</text>

  <!-- Bottom callout -->
  <rect x="18" y="368" width="394" height="46" rx="8" fill="#fff7ef" stroke="#e08a1e" stroke-width="2"/>
  <text x="215" y="397" text-anchor="middle" font-size="17" font-weight="800" fill="#b85a2b">ZREVRANK lb carol → 2 (0-based)</text>
</svg>`;

/* 5. Thực thi một luồng: hàng đợi lệnh → 1 luồng chạy trọn vẹn → RAM. */
const singleThread = () => `<svg viewBox="0 0 1110 264" width="1110" height="264" font-family="Arial">
  <defs><marker id="stA" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#b85a2b"/></marker></defs>
  <!-- 3 concurrent clients -->
  <rect x="8" y="18" width="248" height="54" rx="9" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <text x="132" y="51" text-anchor="middle" font-size="17" font-weight="700" fill="#245077">Client A · INCR api:u7</text>
  <rect x="8" y="92" width="248" height="54" rx="9" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <text x="132" y="125" text-anchor="middle" font-size="17" font-weight="700" fill="#245077">Client B · ZADD lb …</text>
  <rect x="8" y="166" width="248" height="54" rx="9" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <text x="132" y="199" text-anchor="middle" font-size="17" font-weight="700" fill="#245077">Client C · SET lock NX</text>

  <!-- Arrows into queue -->
  <line x1="258" y1="45" x2="306" y2="96" stroke="#b85a2b" stroke-width="3" marker-end="url(#stA)"/>
  <line x1="258" y1="119" x2="306" y2="119" stroke="#b85a2b" stroke-width="3" marker-end="url(#stA)"/>
  <line x1="258" y1="193" x2="306" y2="142" stroke="#b85a2b" stroke-width="3" marker-end="url(#stA)"/>

  <!-- Queue -->
  <rect x="312" y="58" width="224" height="122" rx="12" fill="#fffaf5" stroke="#e08a1e" stroke-width="2.5"/>
  <text x="424" y="92" text-anchor="middle" font-size="19" font-weight="800" fill="#b85a2b">Command queue</text>
  <rect x="330" y="106" width="52" height="34" rx="6" fill="#336791"/><text x="356" y="129" text-anchor="middle" font-size="18" font-weight="800" fill="#fff">C</text>
  <rect x="398" y="106" width="52" height="34" rx="6" fill="#336791"/><text x="424" y="129" text-anchor="middle" font-size="18" font-weight="800" fill="#fff">B</text>
  <rect x="466" y="106" width="52" height="34" rx="6" fill="#e08a1e"/><text x="492" y="129" text-anchor="middle" font-size="18" font-weight="800" fill="#fff">A</text>
  <text x="424" y="166" text-anchor="middle" font-size="16" fill="#666">one after another</text>

  <!-- Arrow to single thread -->
  <line x1="538" y1="119" x2="588" y2="119" stroke="#b85a2b" stroke-width="3.5" marker-end="url(#stA)"/>

  <!-- Single Thread -->
  <rect x="594" y="48" width="218" height="142" rx="14" fill="#fff7ef" stroke="#e08a1e" stroke-width="3.5"/>
  <text x="703" y="92" text-anchor="middle" font-size="21" font-weight="800" fill="#b85a2b">1 Main Thread</text>
  <text x="703" y="124" text-anchor="middle" font-size="18" font-weight="700" fill="#404040">runs 1 command</text>
  <text x="703" y="150" text-anchor="middle" font-size="18" font-weight="700" fill="#404040">to completion</text>
  <text x="703" y="176" text-anchor="middle" font-size="16" fill="#666">no locks · no races</text>

  <!-- Arrow to RAM -->
  <line x1="814" y1="119" x2="862" y2="119" stroke="#b85a2b" stroke-width="3.5" marker-end="url(#stA)"/>

  <!-- RAM -->
  <rect x="868" y="48" width="234" height="142" rx="14" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="3"/>
  <text x="985" y="92" text-anchor="middle" font-size="21" font-weight="800" fill="#1f6b40">RAM Structures</text>
  <text x="985" y="126" text-anchor="middle" font-size="18" fill="#404040">in-place atomic</text>
  <text x="985" y="152" text-anchor="middle" font-size="18" fill="#404040">updates in µs</text>
  <text x="985" y="178" text-anchor="middle" font-size="16" fill="#1f6b40">zero disk I/O</text>

  <text x="555" y="248" text-anchor="middle" font-size="18" font-weight="700" fill="#404040">A command either happened completely or not at all — no transaction machinery needed.</text>
</svg>`;

/* 6. Kiến trúc đồng hành: App → Redis + PostgreSQL. */
const companionArch = () => `<svg viewBox="0 0 1110 198" width="1110" height="198" font-family="Arial">
  <defs><marker id="caA" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#404040"/></marker></defs>
  <rect x="10" y="38" width="242" height="122" rx="14" fill="#336791"/>
  <text x="131" y="84" text-anchor="middle" font-size="23" font-weight="800" fill="#fff">Your Backend</text>
  <text x="131" y="114" text-anchor="middle" font-size="17" fill="#dbe7f3">Node.js · Spring Boot</text>
  <text x="131" y="138" text-anchor="middle" font-size="17" fill="#dbe7f3">API servers &amp; workers</text>

  <path d="M254,82 L416,50" stroke="#b85a2b" stroke-width="3.5" fill="none" marker-end="url(#caA)"/>
  <text x="330" y="50" text-anchor="middle" font-size="16" font-weight="700" fill="#b85a2b">µs · by key</text>
  <path d="M254,116 L416,148" stroke="#336791" stroke-width="3.5" fill="none" marker-end="url(#caA)"/>
  <text x="330" y="160" text-anchor="middle" font-size="16" font-weight="700" fill="#245077">SQL · ACID</text>

  <rect x="424" y="10" width="676" height="80" rx="12" fill="#fff7ef" stroke="#e08a1e" stroke-width="3"/>
  <text x="446" y="42" font-size="21" font-weight="800" fill="#b85a2b">Redis (RAM)</text>
  <text x="1080" y="42" text-anchor="end" font-size="17" font-weight="700" fill="#b85a2b">speed &amp; coordination</text>
  <text x="446" y="72" font-size="18" fill="#404040">Sessions · rate limits · leaderboards · locks · hot cache</text>

  <rect x="424" y="108" width="676" height="80" rx="12" fill="#eef4fa" stroke="#336791" stroke-width="3"/>
  <text x="446" y="140" font-size="21" font-weight="800" fill="#245077">PostgreSQL (Disk)</text>
  <text x="1080" y="140" text-anchor="end" font-size="17" font-weight="700" fill="#245077">source of truth</text>
  <text x="446" y="170" font-size="18" fill="#404040">Users · orders · payments · constraints · ad-hoc JOIN queries</text>
</svg>`;

/* 7. Map trong tiến trình vs Redis dùng chung giữa nhiều instance + worker. */
const mapVsRedis = () => `<svg viewBox="0 0 1110 318" width="1110" height="318" font-family="Arial">
  <!-- Left: In-process Map -->
  <rect x="8" y="8" width="526" height="302" rx="14" fill="#fdf0ee" stroke="#c0392b" stroke-width="2.5"/>
  <text x="271" y="40" text-anchor="middle" font-size="22" font-weight="800" fill="#a52a1d">✗ In-process Map (local memory)</text>

  <rect x="26" y="60" width="150" height="94" rx="9" fill="#fff" stroke="#c0392b" stroke-width="2"/>
  <text x="101" y="90" text-anchor="middle" font-size="18" font-weight="800" fill="#333">App #1</text>
  <text x="101" y="118" text-anchor="middle" font-size="16" fill="#a52a1d" font-family="Menlo,monospace">Map{u1:5}</text>
  <text x="101" y="142" text-anchor="middle" font-size="16" fill="#666">isolated</text>

  <rect x="196" y="60" width="150" height="94" rx="9" fill="#fff" stroke="#c0392b" stroke-width="2"/>
  <text x="271" y="90" text-anchor="middle" font-size="18" font-weight="800" fill="#333">App #2</text>
  <text x="271" y="118" text-anchor="middle" font-size="16" fill="#a52a1d" font-family="Menlo,monospace">Map{u1:1}</text>
  <text x="271" y="142" text-anchor="middle" font-size="16" fill="#666">out of sync</text>

  <rect x="366" y="60" width="150" height="94" rx="9" fill="#fff" stroke="#c0392b" stroke-width="2" stroke-dasharray="6 4"/>
  <text x="441" y="90" text-anchor="middle" font-size="18" font-weight="800" fill="#333">App #3</text>
  <text x="441" y="118" text-anchor="middle" font-size="16" fill="#a52a1d" font-family="Menlo,monospace">Map{ }</text>
  <text x="441" y="142" text-anchor="middle" font-size="16" fill="#a52a1d">restarted!</text>

  <rect x="136" y="182" width="270" height="58" rx="9" fill="#fff" stroke="#8a8a8a" stroke-width="2" stroke-dasharray="5 4"/>
  <text x="271" y="208" text-anchor="middle" font-size="18" font-weight="700" fill="#555">Background Worker</text>
  <text x="271" y="230" text-anchor="middle" font-size="16" fill="#a52a1d">cannot see any app’s Map</text>

  <text x="271" y="290" text-anchor="middle" font-size="18" font-weight="700" fill="#a52a1d">Dies with the process · invisible to other nodes</text>

  <!-- Right: Shared Redis -->
  <rect x="576" y="8" width="526" height="302" rx="14" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="839" y="40" text-anchor="middle" font-size="22" font-weight="800" fill="#1f6b40">✓ Shared Redis server</text>

  <rect x="594" y="60" width="112" height="54" rx="8" fill="#fff" stroke="#2f7d4f" stroke-width="2"/>
  <text x="650" y="93" text-anchor="middle" font-size="18" font-weight="800" fill="#333">App #1</text>
  <rect x="720" y="60" width="112" height="54" rx="8" fill="#fff" stroke="#2f7d4f" stroke-width="2"/>
  <text x="776" y="93" text-anchor="middle" font-size="18" font-weight="800" fill="#333">App #2</text>
  <rect x="846" y="60" width="112" height="54" rx="8" fill="#fff" stroke="#2f7d4f" stroke-width="2"/>
  <text x="902" y="93" text-anchor="middle" font-size="18" font-weight="800" fill="#333">App #3</text>
  <rect x="972" y="60" width="112" height="54" rx="8" fill="#fff" stroke="#2f7d4f" stroke-width="2"/>
  <text x="1028" y="93" text-anchor="middle" font-size="18" font-weight="800" fill="#333">Worker</text>

  <line x1="650" y1="114" x2="780" y2="164" stroke="#2f7d4f" stroke-width="3"/>
  <line x1="776" y1="114" x2="820" y2="164" stroke="#2f7d4f" stroke-width="3"/>
  <line x1="902" y1="114" x2="858" y2="164" stroke="#2f7d4f" stroke-width="3"/>
  <line x1="1028" y1="114" x2="898" y2="164" stroke="#2f7d4f" stroke-width="3"/>

  <rect x="654" y="164" width="370" height="84" rx="12" fill="#fff" stroke="#2f7d4f" stroke-width="3"/>
  <text x="839" y="198" text-anchor="middle" font-size="21" font-weight="800" fill="#1f6b40">Redis (shared RAM)</text>
  <text x="839" y="230" text-anchor="middle" font-size="17" fill="#333" font-family="Menlo,monospace">rate:u1 = 6 · survives restarts</text>

  <text x="839" y="290" text-anchor="middle" font-size="18" font-weight="700" fill="#1f6b40">One shared view for every instance &amp; worker</text>
</svg>`;

/* 8. Thanh thời gian bẫy 800 ms (DB chỉ 40 ms). */
const measureBar = () => `<svg viewBox="0 0 1110 154" width="1110" height="154" font-family="Arial">
  <text x="10" y="24" font-size="19" font-weight="800" fill="#404040">Example: a slow 800 ms page — where did the time actually go?</text>
  <rect x="10" y="42" width="76" height="50" rx="7" fill="#c0392b"/>
  <text x="48" y="73" text-anchor="middle" font-size="17" font-weight="800" fill="#fff">40 ms</text>
  <rect x="92" y="42" width="1008" height="50" rx="7" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <text x="596" y="74" text-anchor="middle" font-size="20" font-weight="800" fill="#245077">Everything else: 760 ms (95% — app code, external APIs, rendering)</text>
  <path d="M48,96 L48,128 L66,128" fill="none" stroke="#c0392b" stroke-width="3"/>
  <text x="76" y="135" font-size="19" font-weight="800" fill="#c0392b">DB is only 5% → putting Redis in front saves AT MOST 40 ms and costs correctness!</text>
</svg>`;

/* 9. Cây quyết định 5 giây: khi nào dùng Redis. */
const decisionTree = () => `<svg viewBox="0 0 1110 308" width="1110" height="308" font-family="Arial">
  <defs><marker id="dtA" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#b85a2b"/></marker></defs>
  <rect x="10" y="106" width="232" height="94" rx="12" fill="#fffaf5" stroke="#b85a2b" stroke-width="3"/>
  <text x="126" y="146" text-anchor="middle" font-size="21" font-weight="800" fill="#b85a2b">What is your</text>
  <text x="126" y="174" text-anchor="middle" font-size="21" font-weight="800" fill="#b85a2b">real problem?</text>

  <path d="M244,132 L316,52" stroke="#b85a2b" stroke-width="3" fill="none" marker-end="url(#dtA)"/>
  <path d="M244,153 L316,153" stroke="#b85a2b" stroke-width="3" fill="none" marker-end="url(#dtA)"/>
  <path d="M244,174 L316,254" stroke="#b85a2b" stroke-width="3" fill="none" marker-end="url(#dtA)"/>

  <rect x="322" y="10" width="382" height="82" rx="10" fill="#eef4fa" stroke="#336791" stroke-width="3"/>
  <text x="513" y="42" text-anchor="middle" font-size="21" font-weight="800" fill="#245077">Fix SQL / add an index</text>
  <text x="513" y="70" text-anchor="middle" font-size="17" fill="#555">slow ad-hoc query, JOIN, or filter</text>

  <rect x="322" y="112" width="382" height="82" rx="10" fill="#fff7ef" stroke="#e08a1e" stroke-width="3"/>
  <text x="513" y="144" text-anchor="middle" font-size="21" font-weight="800" fill="#b85a2b">Redis cache (with TTL)</text>
  <text x="513" y="172" text-anchor="middle" font-size="17" fill="#555">same costly answer computed 1,000s ×</text>

  <rect x="322" y="214" width="382" height="82" rx="10" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="3"/>
  <text x="513" y="246" text-anchor="middle" font-size="21" font-weight="800" fill="#1f6b40">Redis data structure</text>
  <text x="513" y="274" text-anchor="middle" font-size="17" fill="#555">high-write state awkward in SQL</text>

  <text x="726" y="40" font-size="19" font-weight="800" fill="#245077">Order filters, admin reports</text>
  <text x="726" y="68" font-size="17" fill="#555">keep one source of truth in Postgres</text>

  <text x="726" y="142" font-size="19" font-weight="800" fill="#b85a2b">Hot catalog, rendered profile</text>
  <text x="726" y="170" font-size="17" fill="#555">plan invalidation &amp; stampedes (Ch 6)</text>

  <text x="726" y="244" font-size="19" font-weight="800" fill="#1f6b40">Leaderboard, rate limit, session</text>
  <text x="726" y="272" font-size="17" fill="#555">atomic O(1) / O(log N) across instances</text>
</svg>`;

/* Thẻ chương cho lộ trình 13 chương (0–12). */
const chap = (n, t, d, mau = '#336791') =>
  `<div style="display:flex;gap:10px;align-items:flex-start;padding:3px 6px">` +
  `<span style="flex:0 0 30px;height:30px;border-radius:7px;background:${mau};color:#fff;font-weight:800;font-size:16px;display:flex;align-items:center;justify-content:center">${n}</span>` +
  `<span style="font-size:17px;line-height:1.25"><b>${t}</b> — <span style="color:#555">${d}</span></span></div>`;

const stage = (h, mau, items) =>
  `<div style="border:2px solid ${mau};border-radius:12px;padding:8px 10px;display:flex;flex-direction:column;gap:3px">` +
  `<div style="font-weight:800;color:${mau};font-size:17px;letter-spacing:.4px;text-transform:uppercase;margin-bottom:2px">${h}</div>${items.join('')}</div>`;

export const slides = lamDeck({ chuong: 'Section 0 — What Redis solves', bai: '0.1' }, [
  {
    cover: true,
    t: 'What Redis solves',
    sub: 'Why keeping data in RAM changes what you can build —<br>data structures, real benchmarks, and when not to use it.',
  },

  {
    t: 'What you will get from this lesson',
    to: true,
    body: `${steps([
      'Why <b>RAM (≈ 100 ns)</b> vs <b>SSD (≈ 100 µs)</b> changes what is worth building',
      'Real <b>benchmark numbers</b> — and why the network is usually the real cost',
      'Three sweet spots: <b>structured cache</b>, <b>SQL-awkward ops</b>, <b>atomic coordination</b>',
      'Three things Redis <b>should not be</b> — plus Postgres, Memcached, Map and Valkey',
      'The <b>measure-first</b> rule and the <b>13-chapter roadmap</b> ahead',
    ])}
${two(
  box('What this course is not', 'Not a tour of 240+ commands — the docs do that better. You learn the <b>mental model underneath</b>: how commands run, which structure fits, and what breaks in production.', 'lam'),
  box('How to study alongside it', 'Keep the official <b>command reference</b> open (always read the <i>Time complexity</i> line) and reinforce every chapter with graded tasks on the <b>Code Lab Redis track</b>.', 'xanh'),
)}`,
  },

  {
    t: 'Everyday example first: your desk vs the archive room',
    body: `${deskVsArchive()}
<p style="font-size:22px;margin:0">Every database eventually hits the same wall: <b>the disk</b>. Redis skips that wall by keeping everything in <b>memory (RAM)</b> — and that single decision changes what is worth building.</p>
${two(
  box('Desk = Redis', 'Holds hot counters, sessions, rate limits and rankings you read and update constantly.', 'xanh'),
  box('Archive = PostgreSQL', 'Holds orders, users and balances durably on disk for years.', 'lam'),
)}`,
  },

  {
    t: 'The number that justifies Redis: the latency ladder',
    body: `${latencyLadder()}
${box('The biggest surprise on the ladder', 'A same-datacentre network round trip (<b>≈ 500 µs</b>) is <i>slower</i> than a Redis operation — so for most workloads, <b>the network is the cost</b> and Redis itself is nearly free.', 'lam')}`,
  },

  {
    t: 'Real numbers from real hardware',
    body: `${runRedis(
      `# Measure it yourself, on real hardware
redis-cli --latency -i 3
redis-benchmark -q -t set,get,incr -n 100000 -P 1`,
      `min: 0, max: 1, avg: 0.09 (2841 samples)
SET: 71428.57 requests per second, p50=0.311 msec
GET: 74626.86 requests per second, p50=0.303 msec
INCR: 73529.41 requests per second, p50=0.311 msec`,
      { hlOut: [1, 2, 3, 4] },
    )}
${p50Split()}
${box('Look closely at p50 = 0.31 ms', '<b>0.09 ms</b> average latency and <b>71k–74k ops/sec</b> from one single-threaded process. Redis finished in a few microseconds and spent ten times longer waiting for TCP.', 'xanh')}`,
  },

  {
    t: 'What Redis really is: a data structure server',
    body: `${hub(['Redis', 'in RAM'], [
      { t: 'Strings & Counters', s: 'atomic INCR · sessions', mau: '#336791' },
      { t: 'Lists', s: 'push / pop · job queues', mau: '#e08a1e' },
      { t: 'Sets', s: 'O(1) membership tests', mau: '#2f7d4f' },
      { t: 'Sorted Sets (ZSET)', s: 'leaderboards · O(log N)', mau: '#b85a2b' },
      { t: 'Hashes', s: 'fields of an object', mau: '#336791' },
      { t: 'Pub/Sub & Streams', s: 'real-time messaging', mau: '#2f7d4f' },
    ], { h: 390, bw: 300, bh: 76, fs: 20 })}
<p style="font-size:22px;margin:0">${kw('Data structure server', 'not just a string cache')} — Redis’s real value is not raw speed alone, but <b>in-memory data structures</b> with atomic commands and known complexity.</p>`,
  },

  {
    t: 'Three things Redis does better than anything else',
    body: `${icards([
      [
        iconSvg('<path d="M12 2L2 7l10 5 10-5-10-5z"/><path d="M2 17l10 5 10-5"/><path d="M2 12l10 5 10-5"/>', '#336791'),
        'Caching with real structure',
        'Not just “store a blob for 60s”. Push to a cached list, increment a counter atomically, test set membership — <b>without deserialising</b> anything.',
      ],
      [
        iconSvg('<path d="M3 20h18"/><path d="M6 20V10"/><path d="M12 20V4"/><path d="M18 20v-7"/>', '#e08a1e'),
        'Ops hard in SQL',
        '“Top 100 players by score right now, plus each rank” is <b>one command and O(log N)</b> — vs an indexed SQL window function.',
      ],
      [
        iconSvg('<rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/>', '#2f7d4f'),
        'Atomic coordination',
        'Rate limits, locks, one-time tokens, job queues. One thread means a command runs completely or not at all — <b>no lock contention</b>.',
      ],
    ], 3, { fs: 20 })}
${box('What becomes ordinary in Redis', '<ul style="margin:4px 0 0;font-size:21px"><li>A live <b>leaderboard</b> over ten million players</li><li>A <b>rate limiter</b> that survives a sudden traffic spike</li><li>A <b>session store</b> answering in a tenth of a millisecond (<b>0.1 ms</b>) — awkward everywhere else</li></ul>', 'xanh')}`,
  },

  {
    t: 'In action: a live leaderboard in two commands',
    body: two(
      cot(
        runRedis(
          `# The leaderboard, complete. Two commands.
redis-cli ZADD lb 1520 alice 1980 bob 1740 carol 2310 dave
redis-cli ZREVRANGE lb 0 2 WITHSCORES
redis-cli ZREVRANK lb carol`,
          `(integer) 4
1) "dave"
2) "2310"
3) "bob"
4) "1980"
5) "carol"
6) "1740"
(integer) 2`,
          { hl: [2, 3, 4], hlOut: [2, 3, 8] },
        ),
        box('Why ZSET wins', `Score updates and rank lookups are both <b>O(log N)</b>. Note ${c('ZREVRANK')} is <b>0-based</b>: carol is rank 2 (3rd place behind dave and bob).`, 'lam'),
      ),
      zsetViz(),
      'r64',
    ),
  },

  {
    t: 'Why atomic commands work without locks',
    body: `${singleThread()}
${two(
  box('The upside: effortless atomicity', 'Rate limits, locks, counters and one-time tokens run one command at a time — no lost updates and no transaction overhead.', 'xanh'),
  box('The catch: read the Big-O line!', 'Because <b>one thread</b> serves everyone, an <b>O(N)</b> command on a huge key freezes the server. That complexity line in the docs is the most useful line on the page.', 'do2'),
)}`,
  },

  {
    t: 'Three things Redis should NOT be',
    body: `${icards([
      [
        iconSvg('<ellipse cx="12" cy="5" rx="8" ry="3"/><path d="M4 5v6c0 1.66 3.58 3 8 3s8-1.34 8-3V5"/><path d="M4 11v6c0 1.66 3.58 3 8 3s8-1.34 8-3v-6"/><line x1="3" y1="3" x2="21" y2="21"/>', '#c0392b'),
        'Your only database',
        '<span class="do">RAM is costly &amp; finite</span><br>A <b>64 GB</b> dataset costs a fortune in RAM and a rounding error on disk. Redis holds hot memory data; <b>PostgreSQL holds the truth.</b>',
      ],
      [
        iconSvg('<path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/><line x1="9" y1="9" x2="15" y2="15"/><line x1="15" y1="9" x2="9" y2="15"/>', '#c0392b'),
        'Data you cannot lose',
        '<span class="do">Persistence is not free</span><br>Redis <i>can</i> persist (Ch 9) when configured, but <b>default settings trade durability for speed</b> — and most teams run defaults.',
      ],
      [
        iconSvg('<rect x="3" y="4" width="7" height="7" rx="1"/><rect x="14" y="13" width="7" height="7" rx="1"/><path d="M10 7.5h4v5.5"/><line x1="4" y1="20" x2="20" y2="4"/>', '#c0392b'),
        'A relational store',
        `<span class="do">No JOINs, FKs, or planner</span><br>You pick the access path by key — querying <span style="white-space:nowrap">${c('status = shipped')}</span> and <span style="white-space:nowrap">${c('total > 100')}</span> is the wrong question.`,
      ],
    ], 3, { fs: 20 })}
${box('The design boundary — keep these in PostgreSQL', '<ul style="margin:6px 0 0;font-size:21px;gap:9px"><li><b>Large, growing datasets</b> (e.g. 64 GB of orders) — cheap on disk, wasteful in RAM</li><li><b>Guaranteed default durability</b> (payments, balances, audit logs) — ACID storage by default</li><li><b>Ad-hoc filters, JOINs &amp; constraints</b> — use Redis only for what genuinely benefits from RAM</li></ul>', 'do2')}
<p style="font-size:21px;margin:2px 0 0"><b>Rule of thumb:</b> default to PostgreSQL — use Redis only where RAM speed or a data structure genuinely pays off.</p>`,
  },

  {
    t: 'Redis vs PostgreSQL: companions, not competitors',
    body: `${companionArch()}
${bang(['Dimension', 'PostgreSQL', 'Redis'], [
  ['Lives in', 'SSD / disk (with page cache)', 'Main memory (RAM, ≈ 100 ns)'],
  ['Core strength', 'Durability, JOINs, constraints, query planner', 'Microseconds & atomic data structures'],
  ['Queries', 'Flexible ad-hoc SQL & indexes', 'Direct access by key designed upfront'],
  ['Role in prod', '<b>Source of truth</b> — never lose a row', '<b>Speed & coordination</b> alongside Postgres'],
], { crit: true, co: 19 })}`,
  },

  {
    t: 'Redis vs Memcached vs an in-process Map vs Valkey',
    body: `${bang(['Option', 'What it is', 'When it fits'], [
  ['In-process Map', 'Local map inside one app process (e.g. JS Map, Java Caffeine)', 'Single process only — dies on restart, invisible to other instances'],
  ['Memcached', 'Pure key-value string cache, multi-threaded, ultra-simple', 'Fine & smaller answer if you <b>only</b> need a plain string cache'],
  ['Redis', 'Data structure server + persistence, replication, Lua, Pub/Sub', 'Need structures, atomic ops, shared state, queues or streams'],
  ['Valkey (2024)', 'Linux Foundation fork after Redis’s 2024 licence change', 'Largely command-compatible — <b>this course applies to both</b>'],
], { crit: true, co: 19 })}
${box('About Valkey', 'Where Redis and Valkey diverge is in newer add-on modules, not in the fundamentals. Master the core model once and it transfers directly to both.', 'lam')}`,
  },

  {
    t: 'Why “just use a Map in my app” breaks at scale',
    body: `${mapVsRedis()}
${box('One sentence to remember', `Redis is <b>the Map that survives a restart and that everyone sees</b>. In Spring ${c('@Cacheable')}, this is the same choice between local Caffeine and shared Redis.`, 'xanh')}`,
  },

  {
    t: 'Pitfall: reaching for Redis without measuring',
    body: `${measureBar()}
${vsd(
  `<ul style="margin:0;font-size:20px">
<li>Guess the DB is slow and add a Redis cache blindly</li>
<li>Page drops from 800 ms to 760 ms — barely visible</li>
<li>You gain <b>two sources of truth</b> and a <b>cache invalidation</b> problem you did not have before</li>
</ul>`,
  `<ul style="margin:0;font-size:20px">
<li><b>Measure first</b>: find where the 800 ms really goes</li>
<li>If a single SQL query is slow, the fix is probably an <b>index</b></li>
<li>Add Redis when the <b>same</b> costly answer runs 1,000s of times or SQL fits poorly</li>
</ul>`,
  '✗ Wrong: Guess and cache',
  '✓ Right: Measure first',
)}`,
  },

  {
    t: 'When to reach for Redis: a 5-second decision rule',
    body: `${decisionTree()}
${box('Three things to remember', '<b>1)</b> RAM is ~1,000× faster than SSD (the network is usually the cost). <b>2)</b> Data structures are the real value. <b>3)</b> Companion to Postgres — design which data belongs where.', 'xanh')}`,
  },

  {
    t: 'The thirteen chapters ahead',
    body: two(
      cot(
        stage('Chapters 0–6 · Core model & structures', '#336791', [
          chap(0, 'What Redis solves', 'install · your first five minutes', '#336791'),
          chap(1, 'Execution model', 'one thread, RESP, why that is fast', '#336791'),
          chap(2, 'Keys, TTL & expiration', 'the parts everyone gets wrong', '#336791'),
          chap(3, 'Strings & counters', 'bitmaps and HyperLogLog', '#e08a1e'),
          chap(4, 'Lists, Sets & Sorted Sets', 'the structures worth learning', '#e08a1e'),
          chap(5, 'Hashes', 'how to model an object', '#e08a1e'),
          chap(6, 'Caching properly', 'invalidation, stampedes, stale data', '#b85a2b'),
        ]),
        box('Before Chapter 1', 'Try the interactive browser shell at <b>redis.io/docs/latest/develop/get-started</b> — 20 minutes, nothing to install.', 'lam'),
      ),
      cot(
        stage('Chapters 7–12 · Atomicity & production', '#2f7d4f', [
          chap(7, 'Atomicity', 'MULTI, WATCH, Lua and Functions', '#2f7d4f'),
          chap(8, 'Pub/Sub & Streams', 'the message that vanished', '#2f7d4f'),
          chap(9, 'Memory, eviction & persistence', 'limits, RDB, AOF', '#b85a2b'),
          chap(10, 'Running Redis', 'configuration, security and ACLs', '#b85a2b'),
          chap(11, 'Scaling', 'replication, Sentinel and Cluster', '#336791'),
          chap(12, 'Diagnosing Redis', 'and where to go next', '#336791'),
        ]),
        box('Why this order?', 'Once the model underneath is clear, the 240+ command reference reads as a <b>menu</b> rather than a wall.', 'xanh'),
      ),
    ),
  },

  {
    t: 'Exercise: where does each piece of data belong?',
    body: `<p style="font-size:21px;margin:0">Your app runs <b>4 backend instances</b> behind a load balancer. Pick <b>PostgreSQL</b>, <b>Redis</b>, or <b>Fix another bottleneck</b> for each case:</p>
${bang(['Feature', 'Best choice', 'Why'], [
  ['64 GB of payment receipts & orders', '<span class="lam">PostgreSQL</span>', 'Must never be lost; 64 GB in RAM is costly vs cheap on disk'],
  ['Live Top-100 weekly leaderboard', '<span class="xanh">Redis (ZSET)</span>', 'Read & updated constantly; one O(log N) command'],
  ['Rate limit: 60 req/min per user', '<span class="xanh">Redis (INCR + TTL)</span>', 'Must be atomic and shared across all 4 app instances'],
  ['800 ms page (40 ms DB, 760 ms PDF)', '<span class="do">Fix PDF export</span>', 'DB is only 5%; caching it saves ≤ 40 ms & adds stale data risk'],
], { crit: true, co: 18 })}
${box('Check your reasoning', 'Nearly every production system runs <b>both PostgreSQL and Redis</b>. Good architecture is deciding which data belongs where — and measuring before adding a cache.', 'lam')}`,
  },

  {
    t: 'Check yourself',
    to: true,
    giua: true,
    body: `<p style="font-size:22px;color:#666;margin:0">Pause and answer all three in your own words before reading the green box:</p>
${steps([
  'Why is Redis’s p50 (<b>~0.31 ms</b>) mostly <b>network</b> time, not Redis work?',
  `Why does an in-process ${c('Map')} fail with multiple app instances and workers?`,
  'A page takes <b>800 ms</b> (DB = <b>40 ms</b>). Why is caching that query a trap?',
])}
${box('Answers', '<ol style="margin:6px 0 0;font-size:21px;line-height:1.38;gap:6px"><li><b>Network dominates:</b> RAM takes ~100 ns and commands take a few µs; a TCP round trip takes ~500 µs (~10× longer than Redis work).</li><li><b>Isolated &amp; volatile:</b> A local Map dies on restart and is invisible to other instances and workers; Redis is shared across every node.</li><li><b>Not the bottleneck:</b> Caching a 40 ms query saves at most 40 ms (5%) while adding two sources of truth and cache invalidation bugs.</li></ol>', 'xanh')}`,
  },

  {
    t: 'Summary & next lesson',
    to: true,
    giua: true,
    body: `<ul>
<li><b>RAM (~100 ns)</b> ≈ 1,000× faster than SSD — usually the <b>network</b> is the cost</li>
<li>Real value = <b>data structures</b>: leaderboards &amp; rate limits in 1 command</li>
<li>Three sweet spots: <b>structured cache</b>, <b>SQL-awkward ops</b>, <b>atomicity</b></li>
<li><b>Companion</b> to a durable database (<b>Postgres holds the truth</b>)</li>
<li><b>Measure first</b> — caching a non-bottleneck buys nothing &amp; risks bugs</li>
</ul>
${box('Next & Practice', 'Next: <b>0.2 — Install &amp; your first five minutes</b> · Practice: <b>cuongthai.com/code-lab/redis</b><br>Command complexity: <b>redis.io/docs/latest/commands</b>', 'lam')}`,
  },
]);
