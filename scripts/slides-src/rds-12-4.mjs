/**
 * rds-12-4 — Redis · Chapter 12 · Lesson 12.4 "Monitoring: the dashboard and the eight alerts" (slide EN).
 * Nguồn: ngu-canh/bai-web.html (Chapter 12 · Lesson 12.4). Mọi luật Prometheus và lệnh redis-cli lấy nguyên từ bài web.
 */
import {
  lamDeck, yml, redisCli, bang, two, box, cards, icards, iconSvg, steps, kw, vsd, flow, c, cap,
} from './_rds-chung.mjs';

export const deck = {
  key: 'rds-12-4',
  code: 'RDS 12.4',
  title: 'Monitoring: the dashboard and the eight alerts',
  sub: 'Twelve metrics · eight alerts · noisy rules to delete · runbooks & app blind spots',
};

/* SVG #1: Bảng đồng hồ xe hơi (12 khung, 8 cảnh báo) vs buồng lái 40 khung rối mắt. */
const carDash = () => {
  const gauge = (cx, cy, label, val, angleDeg, col) => {
    const rad = (angleDeg * Math.PI) / 180;
    const nx = cx + 30 * Math.cos(rad);
    const ny = cy + 30 * Math.sin(rad);
    return `<circle cx="${cx}" cy="${cy}" r="42" fill="#fff" stroke="${col}" stroke-width="3"/>` +
      `<path d="M${cx - 30},${cy + 14} A33,33 0 1,1 ${cx + 30},${cy + 14}" fill="none" stroke="${col}" stroke-width="5" opacity=".25" stroke-linecap="round"/>` +
      `<line x1="${cx}" y1="${cy}" x2="${nx.toFixed(1)}" y2="${ny.toFixed(1)}" stroke="${col}" stroke-width="3.5" stroke-linecap="round"/>` +
      `<circle cx="${cx}" cy="${cy}" r="4.5" fill="${col}"/>` +
      `<text x="${cx}" y="${cy + 27}" text-anchor="middle" font-size="16" font-weight="800" fill="${col}">${val}</text>` +
      `<text x="${cx}" y="${cy + 60}" text-anchor="middle" font-size="16" font-weight="700" fill="#404040">${label}</text>`;
  };
  let clutter = '';
  const colors = ['#c0392b', '#e08a1e', '#336791', '#888'];
  for (let r = 0; r < 4; r++) {
    for (let k = 0; k < 5; k++) {
      const gx = 602 + k * 96;
      const gy = 62 + r * 34;
      const col = colors[(r * 5 + k) % 4];
      clutter += `<rect x="${gx}" y="${gy}" width="86" height="26" rx="4" fill="#fff" stroke="#d9b4ae" stroke-width="1.5"/>` +
        `<polyline points="${gx + 6},${gy + 19} ${gx + 22},${gy + 10} ${gx + 38},${gy + 20} ${gx + 54},${gy + 8} ${gx + 70},${gy + 17} ${gx + 80},${gy + 11}" fill="none" stroke="${col}" stroke-width="2"/>`;
    }
  }
  return `<svg viewBox="0 0 1110 266" width="1110" height="266" font-family="Arial">
  <rect x="8" y="8" width="516" height="250" rx="14" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="3"/>
  <text x="266" y="38" text-anchor="middle" font-size="20" font-weight="800" fill="#1f6b40">Car dashboard — readable at 100 km/h</text>
  ${gauge(106, 104, 'SPEED', '100', -45, '#2f7d4f')}
  ${gauge(266, 104, 'FUEL', '75%', -55, '#336791')}
  ${gauge(426, 104, 'TEMP', '90°', -85, '#e08a1e')}
  <rect x="44" y="196" width="126" height="36" rx="8" fill="#fdf0ee" stroke="#c0392b" stroke-width="2"/>
  <text x="107" y="220" text-anchor="middle" font-size="16" font-weight="800" fill="#c0392b">OIL</text>
  <rect x="203" y="196" width="126" height="36" rx="8" fill="#fff7ef" stroke="#e08a1e" stroke-width="2"/>
  <text x="266" y="220" text-anchor="middle" font-size="16" font-weight="800" fill="#b85a2b">ENGINE</text>
  <rect x="362" y="196" width="126" height="36" rx="8" fill="#fdf0ee" stroke="#c0392b" stroke-width="2"/>
  <text x="425" y="220" text-anchor="middle" font-size="16" font-weight="800" fill="#c0392b">BRAKE</text>
  <circle cx="555" cy="133" r="21" fill="#e08a1e"/>
  <text x="555" y="140" text-anchor="middle" font-size="18" font-weight="800" fill="#fff">vs</text>
  <rect x="586" y="8" width="516" height="250" rx="14" fill="#fdf0ee" stroke="#c0392b" stroke-width="3"/>
  <text x="844" y="38" text-anchor="middle" font-size="20" font-weight="800" fill="#a52a1d">40-panel dashboard — unread in a crisis</text>
  ${clutter}
  <rect x="602" y="204" width="484" height="38" rx="8" fill="#c0392b"/>
  <text x="844" y="229" text-anchor="middle" font-size="17" font-weight="700" fill="#fff">40 panels + constant alarms = nobody looks at all</text>
</svg>`;
};

/* SVG #2: Bản đồ 12 chỉ số cốt lõi (4 nhóm × 3 khung). */
const dash12 = () => {
  const cols = [
    {
      h: 'SATURATION & SPEED', mau: '#336791', bg: '#eef4fa', items: [
        ['1 · Memory', 'used_memory / maxmemory', '% — moves hours early'],
        ['2 · Clients', 'connected / maxclients', '% + shape (leak vs growth)'],
        ['3 · Latency', '--latency p99', '< 1 ms on a healthy box'],
      ],
    },
    {
      h: 'LOAD, ERRORS & CACHE', mau: '#c0392b', bg: '#fdf0ee', items: [
        ['4 · Throughput', 'instantaneous_ops_per_sec', 'pair with latency p99'],
        ['5 · Errors', 'rejected_conn · evicted', 'flat at 0; move = fact'],
        ['6 · Cache health', 'keyspace_hits / misses', 'rate, instance-wide only'],
      ],
    },
    {
      h: 'PERSISTENCE & REPL', mau: '#b85a2b', bg: '#fff7ef', items: [
        ['7 · Persistence', 'rdb / aof_last_status', 'ok vs err (MISCONF next)'],
        ['8 · Forks', 'latest_fork_usec · cow', '~1 ms/GB; high = THP'],
        ['9 · Replication', 'master_link · offset', 'byte delta = replica lag'],
      ],
    },
    {
      h: 'WORKERS & HEALTH', mau: '#2f7d4f', bg: '#f1f9f4', items: [
        ['10 · Workers', 'blocked_clients', '0 of 20 = dead workers'],
        ['11 · Queues', 'XINFO GROUPS', 'stream lag & pending'],
        ['12 · Fragmentation', 'mem_fragmentation_ratio', '>1.5 watch · <1.0 swap'],
      ],
    },
  ];
  const cw = 268, gap = 12;
  let s = `<svg viewBox="0 0 1110 398" width="1110" height="398" font-family="Arial">`;
  cols.forEach((col, ci) => {
    const x = ci * (cw + gap);
    s += `<rect x="${x}" y="2" width="${cw}" height="36" rx="8" fill="${col.mau}"/>`;
    s += `<text x="${x + cw / 2}" y="26" text-anchor="middle" font-size="16" font-weight="800" fill="#fff">${col.h}</text>`;
    col.items.forEach(([title, metric, note], ri) => {
      const y = 48 + ri * 116;
      s += `<rect x="${x}" y="${y}" width="${cw}" height="104" rx="10" fill="${col.bg}" stroke="${col.mau}" stroke-width="2"/>`;
      s += `<text x="${x + 10}" y="${y + 26}" font-size="17" font-weight="800" fill="${col.mau}">${title}</text>`;
      s += `<text x="${x + 10}" y="${y + 56}" font-size="16" font-weight="700" fill="#222" font-family="Menlo,monospace">${metric}</text>`;
      s += `<text x="${x + 10}" y="${y + 86}" font-size="16" fill="#555">${note}</text>`;
    });
  });
  return s + '</svg>';
};

/* SVG #3: Ba cặp chỉ số chẩn đoán (độ trễ+thông lượng, kết nối rò vs tăng trưởng, stream lag+pending). */
const metricPairs = () => `<svg viewBox="0 0 1110 340" width="1110" height="340" font-family="Arial">
  <!-- Panel 1: Latency + Throughput -->
  <rect x="4" y="4" width="352" height="332" rx="12" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <text x="180" y="34" text-anchor="middle" font-size="20" font-weight="800" fill="#245077">1 · Latency + Ops/sec</text>
  <rect x="20" y="48" width="320" height="128" rx="8" fill="#fff" stroke="#c9dbec" stroke-width="1.5"/>
  <line x1="36" y1="138" x2="324" y2="138" stroke="#ccc" stroke-width="1.5"/>
  <polyline points="36,126 110,124 155,122 190,82 265,80 320,78" fill="none" stroke="#c0392b" stroke-width="3.5"/>
  <polyline points="36,84 110,84 155,86 190,126 265,128 320,128" fill="none" stroke="#336791" stroke-width="3.5" stroke-dasharray="7 4"/>
  <text x="242" y="70" font-size="16" font-weight="700" fill="#c0392b">p99 ↑</text>
  <text x="242" y="118" font-size="16" font-weight="700" fill="#336791">ops ↓</text>
  <text x="180" y="166" text-anchor="middle" font-size="17" font-weight="800" fill="#c0392b">Blocking command</text>
  <rect x="20" y="190" width="320" height="132" rx="8" fill="#fff" stroke="#c9dbec" stroke-width="1.5"/>
  <line x1="36" y1="282" x2="324" y2="282" stroke="#ccc" stroke-width="1.5"/>
  <polyline points="36,272 110,264 175,244 245,222 320,206" fill="none" stroke="#c0392b" stroke-width="3.5"/>
  <polyline points="36,274 110,256 175,232 245,214 320,202" fill="none" stroke="#336791" stroke-width="3.5" stroke-dasharray="7 4"/>
  <text x="42" y="220" font-size="16" font-weight="700" fill="#2f7d4f">p99 ↑ &amp; ops ↑</text>
  <text x="180" y="310" text-anchor="middle" font-size="17" font-weight="800" fill="#1f6b40">Real traffic load</text>

  <!-- Panel 2: Connections shape -->
  <rect x="379" y="4" width="352" height="332" rx="12" fill="#fff7ef" stroke="#e08a1e" stroke-width="2.5"/>
  <text x="555" y="34" text-anchor="middle" font-size="20" font-weight="800" fill="#b85a2b">2 · Client count shape</text>
  <rect x="395" y="48" width="320" height="128" rx="8" fill="#fff" stroke="#e3c9ae" stroke-width="1.5"/>
  <line x1="411" y1="138" x2="699" y2="138" stroke="#ccc" stroke-width="1.5"/>
  <polyline points="411,132 455,120 498,108 545,96 595,84 645,72 695,60" fill="none" stroke="#c0392b" stroke-width="3.5"/>
  <text x="420" y="76" font-size="16" font-weight="700" fill="#c0392b">only rises</text>
  <text x="555" y="166" text-anchor="middle" font-size="17" font-weight="800" fill="#c0392b">Connection leak (10.5)</text>
  <rect x="395" y="190" width="320" height="132" rx="8" fill="#fff" stroke="#e3c9ae" stroke-width="1.5"/>
  <line x1="411" y1="282" x2="699" y2="282" stroke="#ccc" stroke-width="1.5"/>
  <path d="M411,268 Q455,210 500,255 T590,252 T695,222" fill="none" stroke="#2f7d4f" stroke-width="3.5"/>
  <text x="420" y="216" font-size="16" font-weight="700" fill="#1f6b40">rises &amp; falls</text>
  <text x="555" y="310" text-anchor="middle" font-size="17" font-weight="800" fill="#1f6b40">Genuine growth</text>

  <!-- Panel 3: Stream lag + pending -->
  <rect x="754" y="4" width="352" height="332" rx="12" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="930" y="34" text-anchor="middle" font-size="20" font-weight="800" fill="#1f6b40">3 · Stream lag + pending</text>
  <rect x="770" y="48" width="320" height="128" rx="8" fill="#fff" stroke="#9fd0b2" stroke-width="1.5"/>
  <line x1="786" y1="138" x2="1074" y2="138" stroke="#ccc" stroke-width="1.5"/>
  <polyline points="786,128 850,118 920,100 995,80 1070,62" fill="none" stroke="#e08a1e" stroke-width="3.5"/>
  <polyline points="786,132 1070,132" fill="none" stroke="#336791" stroke-width="3" stroke-dasharray="6 4"/>
  <text x="794" y="76" font-size="16" font-weight="700" fill="#b85a2b">lag ↑</text>
  <text x="1074" y="124" text-anchor="end" font-size="16" font-weight="700" fill="#336791">pending flat</text>
  <text x="930" y="166" text-anchor="middle" font-size="17" font-weight="800" fill="#b85a2b">Consumers falling behind</text>
  <rect x="770" y="190" width="320" height="132" rx="8" fill="#fff" stroke="#9fd0b2" stroke-width="1.5"/>
  <line x1="786" y1="282" x2="1074" y2="282" stroke="#ccc" stroke-width="1.5"/>
  <polyline points="786,272 850,256 920,236 995,218 1070,204" fill="none" stroke="#c0392b" stroke-width="3.5"/>
  <polyline points="786,276 1070,276" fill="none" stroke="#e08a1e" stroke-width="3" stroke-dasharray="6 4"/>
  <text x="794" y="218" font-size="16" font-weight="700" fill="#c0392b">pending ↑</text>
  <text x="1074" y="268" text-anchor="end" font-size="16" font-weight="700" fill="#b85a2b">lag flat</text>
  <text x="930" y="310" text-anchor="middle" font-size="17" font-weight="800" fill="#c0392b">Handlers failing (8.3)</text>
</svg>`;

/* SVG #4: Đường tăng bộ nhớ — vì sao cảnh báo ở 75% + for: 10m thay vì 100%. */
const alertCurve = () => `<svg viewBox="0 0 1110 212" width="1110" height="212" font-family="Arial">
  <rect x="64" y="14" width="1026" height="162" rx="8" fill="#fafafa" stroke="#d8d8d8" stroke-width="1.5"/>
  <!-- Shaded action window between alert fire and OOM -->
  <rect x="660" y="32" width="320" height="144" fill="#2f7d4f" opacity=".12"/>
  <!-- 100% OOM line -->
  <line x1="64" y1="32" x2="1090" y2="32" stroke="#c0392b" stroke-width="2.5" stroke-dasharray="8 6"/>
  <text x="56" y="38" text-anchor="end" font-size="16" font-weight="800" fill="#c0392b">100%</text>
  <text x="1020" y="60" text-anchor="middle" font-size="16" font-weight="800" fill="#c0392b">OOM (too late)</text>
  <!-- 75% threshold line -->
  <line x1="64" y1="84" x2="1090" y2="84" stroke="#e08a1e" stroke-width="2.5" stroke-dasharray="8 6"/>
  <text x="56" y="90" text-anchor="end" font-size="16" font-weight="800" fill="#b85a2b">75%</text>
  <!-- 0% baseline -->
  <text x="56" y="176" text-anchor="end" font-size="16" fill="#666">0%</text>
  <!-- Memory usage curve: brief 2m spike then steady growth -->
  <path d="M74,148 L220,144 L250,64 L278,140 L480,126 L590,84 L660,72 L840,50 L980,32" fill="none" stroke="#336791" stroke-width="4" stroke-linejoin="round"/>
  <circle cx="980" cy="32" r="6" fill="#c0392b" stroke="#fff" stroke-width="2"/>
  <!-- Brief spike callout -->
  <circle cx="250" cy="64" r="6" fill="#2f7d4f"/>
  <rect x="270" y="38" width="256" height="32" rx="6" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="1.8"/>
  <text x="398" y="60" text-anchor="middle" font-size="16" font-weight="700" fill="#1f6b40">2m spike: ignored by for: 10m</text>
  <!-- for: 10m window bracket -->
  <line x1="590" y1="84" x2="590" y2="176" stroke="#b85a2b" stroke-width="2" stroke-dasharray="4 4"/>
  <line x1="660" y1="72" x2="660" y2="176" stroke="#b85a2b" stroke-width="2.5"/>
  <circle cx="660" cy="72" r="7" fill="#e08a1e" stroke="#fff" stroke-width="2"/>
  <text x="625" y="164" text-anchor="middle" font-size="16" font-weight="800" fill="#b85a2b">10m</text>
  <!-- Action window label -->
  <text x="820" y="114" text-anchor="middle" font-size="18" font-weight="800" fill="#1f6b40">Alert fires at 75% + 10m</text>
  <text x="820" y="140" text-anchor="middle" font-size="17" fill="#1f6b40">~1 hour window to act calmly</text>
  <text x="577" y="202" text-anchor="middle" font-size="16" fill="#666">time →</text>
</svg>`;

/* SVG #5: Sổ tay xử lý RedisMemoryHigh (4 bước + 4 nhánh quyết định). */
const runbookTree = () => `<svg viewBox="0 0 1110 318" width="1110" height="318" font-family="Arial">
  <defs><marker id="rbA" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#b85a2b"/></marker></defs>
  <!-- Step 1 -->
  <rect x="4" y="72" width="182" height="174" rx="12" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <text x="95" y="106" text-anchor="middle" font-size="19" font-weight="800" fill="#245077">1. Triage</text>
  <text x="95" y="142" text-anchor="middle" font-size="16" fill="#333">Run Lesson 12.1</text>
  <text x="95" y="168" text-anchor="middle" font-size="16" fill="#333">triage block;</text>
  <text x="95" y="196" text-anchor="middle" font-size="16" font-weight="700" fill="#245077">paste full output</text>
  <line x1="188" y1="159" x2="216" y2="159" stroke="#b85a2b" stroke-width="3" marker-end="url(#rbA)"/>

  <!-- Step 2 -->
  <rect x="220" y="72" width="216" height="174" rx="12" fill="#fff7ef" stroke="#e08a1e" stroke-width="2.5"/>
  <text x="328" y="106" text-anchor="middle" font-size="19" font-weight="800" fill="#b85a2b">2. Find it</text>
  <text x="328" y="140" text-anchor="middle" font-size="16" font-weight="700" fill="#222" font-family="Menlo,monospace">--memkeys</text>
  <text x="328" y="162" text-anchor="middle" font-size="16" fill="#555">biggest key by bytes</text>
  <text x="328" y="198" text-anchor="middle" font-size="16" font-weight="700" fill="#222" font-family="Menlo,monospace">INFO keyspace</text>
  <text x="328" y="220" text-anchor="middle" font-size="16" fill="#555">keys vs expires (TTL)</text>

  <!-- Step 3 group container -->
  <rect x="476" y="4" width="414" height="310" rx="12" fill="#fafafa" stroke="#d5cfc6" stroke-width="1.8" stroke-dasharray="6 4"/>
  <text x="683" y="28" text-anchor="middle" font-size="19" font-weight="800" fill="#555">3. Decide</text>

  <!-- Step 2 → Step 3 branches -->
  <path d="M438,124 L484,67" stroke="#b85a2b" stroke-width="2.5" marker-end="url(#rbA)"/>
  <path d="M438,148 L484,135" stroke="#b85a2b" stroke-width="2.5" marker-end="url(#rbA)"/>
  <path d="M438,170 L484,203" stroke="#b85a2b" stroke-width="2.5" marker-end="url(#rbA)"/>
  <path d="M438,194 L484,271" stroke="#b85a2b" stroke-width="2.5" marker-end="url(#rbA)"/>

  <!-- Step 3: 4 Decide branches -->
  <rect x="488" y="38" width="390" height="58" rx="10" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.2"/>
  <text x="502" y="61" font-size="16" font-weight="800" fill="#1f6b40">One huge unused key</text>
  <text x="502" y="85" font-size="16" fill="#333">→ <tspan font-weight="800" font-family="Menlo,monospace">UNLINK</tspan> it (non-blocking delete)</text>

  <rect x="488" y="106" width="390" height="58" rx="10" fill="#eef4fa" stroke="#336791" stroke-width="2.2"/>
  <text x="502" y="129" font-size="16" font-weight="800" fill="#245077">Prefix with no TTLs</text>
  <text x="502" y="153" font-size="16" fill="#333">→ <tspan font-weight="800" font-family="Menlo,monospace">EXPIRE</tspan> them, then fix the writer</text>

  <rect x="488" y="174" width="390" height="58" rx="10" fill="#fff7ef" stroke="#e08a1e" stroke-width="2.2"/>
  <text x="502" y="197" font-size="16" font-weight="800" fill="#b85a2b">Genuine growth</text>
  <text x="502" y="221" font-size="16" fill="#333">→ Raise maxmemory (if RAM + fork room)</text>

  <rect x="488" y="242" width="390" height="58" rx="10" fill="#fdf0ee" stroke="#c0392b" stroke-width="2.5"/>
  <text x="502" y="265" font-size="16" font-weight="800" fill="#c0392b">Cause unclear</text>
  <text x="502" y="289" font-size="16" font-weight="700" fill="#a52a1d">→ Escalate — do NOT run FLUSHALL</text>

  <!-- Step 3 → Step 4 -->
  <line x1="892" y1="159" x2="922" y2="159" stroke="#b85a2b" stroke-width="3" marker-end="url(#rbA)"/>

  <!-- Step 4 -->
  <rect x="926" y="72" width="180" height="174" rx="12" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="1016" y="106" text-anchor="middle" font-size="19" font-weight="800" fill="#1f6b40">4. After</text>
  <text x="1016" y="142" text-anchor="middle" font-size="16" fill="#333">Why no TTL?</text>
  <text x="1016" y="170" text-anchor="middle" font-size="16" fill="#333">Add missing alert;</text>
  <text x="1016" y="198" text-anchor="middle" font-size="16" font-weight="700" fill="#1f6b40">write finding down</text>
</svg>`;

/* SVG #6: Điểm mù — 3 sự cố mà toàn bộ chỉ số phía Redis đều màu xanh. */
const greenBlindSpot = () => `<svg viewBox="0 0 1110 342" width="1110" height="342" font-family="Arial">
  <!-- Left: Redis INFO all green -->
  <rect x="6" y="8" width="314" height="326" rx="14" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="3"/>
  <text x="163" y="42" text-anchor="middle" font-size="21" font-weight="800" fill="#1f6b40">Redis server INFO</text>
  <rect x="22" y="60" width="282" height="38" rx="8" fill="#fff" stroke="#9fd0b2" stroke-width="1.8"/>
  <text x="36" y="85" font-size="17" font-weight="700" fill="#1f6b40">✓  used_memory / max: OK</text>
  <rect x="22" y="108" width="282" height="38" rx="8" fill="#fff" stroke="#9fd0b2" stroke-width="1.8"/>
  <text x="36" y="133" font-size="17" font-weight="700" fill="#1f6b40">✓  latency p99: sub-ms</text>
  <rect x="22" y="156" width="282" height="38" rx="8" fill="#fff" stroke="#9fd0b2" stroke-width="1.8"/>
  <text x="36" y="181" font-size="17" font-weight="700" fill="#1f6b40">✓  errors &amp; evictions: 0</text>
  <rect x="22" y="204" width="282" height="38" rx="8" fill="#fff" stroke="#9fd0b2" stroke-width="1.8"/>
  <text x="36" y="229" font-size="17" font-weight="700" fill="#1f6b40">✓  persistence &amp; repl: ok</text>
  <rect x="38" y="264" width="250" height="48" rx="10" fill="#2f7d4f"/>
  <text x="163" y="295" text-anchor="middle" font-size="21" font-weight="800" fill="#fff">ALL GREEN</text>

  <!-- Blind-spot barrier -->
  <line x1="368" y1="20" x2="368" y2="322" stroke="#c0392b" stroke-width="3" stroke-dasharray="8 6"/>
  <rect x="332" y="144" width="72" height="44" rx="8" fill="#c0392b"/>
  <text x="368" y="173" text-anchor="middle" font-size="18" font-weight="800" fill="#fff">BLIND</text>

  <!-- Right: 3 real failures -->
  <rect x="418" y="8" width="686" height="96" rx="12" fill="#fdf0ee" stroke="#c0392b" stroke-width="2.5"/>
  <text x="440" y="42" font-size="20" font-weight="800" fill="#a52a1d">1. Cache stampede</text>
  <text x="440" y="74" font-size="17" fill="#333">Redis sits idle while misses flood the database — DB is on fire</text>

  <rect x="418" y="123" width="686" height="96" rx="12" fill="#fdf0ee" stroke="#c0392b" stroke-width="2.5"/>
  <text x="440" y="157" font-size="20" font-weight="800" fill="#a52a1d">2. Silently stale cache</text>
  <text x="440" y="189" font-size="17" fill="#333">Nothing failed anywhere — Redis serves valid keys with old data</text>

  <rect x="418" y="238" width="686" height="96" rx="12" fill="#fdf0ee" stroke="#c0392b" stroke-width="2.5"/>
  <text x="440" y="272" font-size="20" font-weight="800" fill="#a52a1d">3. Dead worker pool</text>
  <text x="440" y="304" font-size="17" fill="#333">Redis stays healthy — jobs pile up while nobody processes them</text>
</svg>`;

/* SVG #7: Kiến trúc giám sát hoàn chỉnh — 2 nguồn song song đổ vào Prometheus & Grafana. */
const monitoringStack = () => `<svg viewBox="0 0 1110 278" width="1110" height="278" font-family="Arial">
  <defs>
    <marker id="msG" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#2f7d4f"/></marker>
    <marker id="msB" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#336791"/></marker>
  </defs>
  <!-- Source 1: App counters -->
  <rect x="6" y="10" width="470" height="118" rx="14" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.8"/>
  <text x="26" y="44" font-size="21" font-weight="800" fill="#1f6b40">Application counters</text>
  <text x="26" y="74" font-size="17" fill="#333">A few dozen lines in your app (Lesson 6.5)</text>
  <text x="26" y="104" font-size="16" font-weight="700" fill="#1f6b40">Catches the 3 green-metric failures</text>

  <!-- Source 2: redis_exporter + Latency Monitor -->
  <rect x="6" y="150" width="470" height="118" rx="14" fill="#eef4fa" stroke="#336791" stroke-width="2.8"/>
  <text x="26" y="184" font-size="21" font-weight="800" fill="#245077">redis_exporter + Latency Monitor</text>
  <text x="26" y="214" font-size="17" fill="#333">oliver006/redis_exporter · INFO &amp; p99</text>
  <text x="26" y="244" font-size="16" font-weight="700" fill="#245077">Covers the 12 server-side metrics</text>

  <!-- Parallel scrape arrows -->
  <line x1="478" y1="69" x2="638" y2="69" stroke="#2f7d4f" stroke-width="3.2" marker-end="url(#msG)"/>
  <text x="558" y="56" text-anchor="middle" font-size="16" font-weight="800" fill="#1f6b40">app /metrics</text>
  <text x="558" y="92" text-anchor="middle" font-size="16" fill="#555">scraped</text>

  <line x1="478" y1="209" x2="638" y2="209" stroke="#336791" stroke-width="3.2" marker-end="url(#msB)"/>
  <text x="558" y="196" text-anchor="middle" font-size="16" font-weight="800" fill="#245077">INFO + p99</text>
  <text x="558" y="232" text-anchor="middle" font-size="16" fill="#555">scraped</text>

  <!-- Target: Prometheus & Grafana -->
  <rect x="646" y="10" width="458" height="258" rx="14" fill="#fff7ef" stroke="#e08a1e" stroke-width="2.8"/>
  <text x="875" y="48" text-anchor="middle" font-size="22" font-weight="800" fill="#b85a2b">Prometheus &amp; Grafana</text>
  <rect x="668" y="68" width="414" height="52" rx="9" fill="#fff" stroke="#e3c9ae" stroke-width="1.8"/>
  <text x="875" y="100" text-anchor="middle" font-size="17" font-weight="700" fill="#333">12-panel dashboard (server + app)</text>
  <rect x="668" y="132" width="414" height="52" rx="9" fill="#fff" stroke="#e3c9ae" stroke-width="1.8"/>
  <text x="875" y="164" text-anchor="middle" font-size="17" font-weight="700" fill="#333">8 alerts (75% · for: · increase())</text>
  <rect x="668" y="196" width="414" height="52" rx="9" fill="#fff" stroke="#e3c9ae" stroke-width="1.8"/>
  <text x="875" y="228" text-anchor="middle" font-size="17" font-weight="700" fill="#1f6b40">Runbooks → 2-min incident, not 2h</text>
</svg>`;

/* Icon SVG nét mảnh 24×24 dùng cho icards. */
const icoClock = iconSvg('<circle cx="12" cy="12" r="9"/><polyline points="12 7 12 12 15.5 14"/>', '#336791', 38);
const icoTrend = iconSvg('<polyline points="22 7 13.5 15.5 8.5 10.5 2 17"/><polyline points="16 7 22 7 22 13"/>', '#e08a1e', 38);
const icoPulse = iconSvg('<polyline points="22 12 18 12 15 21 9 3 6 12 2 12"/>', '#c0392b', 38);
const icoBook = iconSvg('<path d="M2 5h6a4 4 0 0 1 4 4v11a3 3 0 0 0-3-3H2z"/><path d="M22 5h-6a4 4 0 0 0-4 4v11a3 3 0 0 1 3-3h7z"/>', '#2f7d4f', 38);

const icoPct = iconSvg('<line x1="19" y1="5" x2="5" y2="19"/><circle cx="6.5" cy="6.5" r="2.5"/><circle cx="17.5" cy="17.5" r="2.5"/>', '#c0392b', 34);
const icoGrid = iconSvg('<rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/>', '#b85a2b', 34);
const icoZap = iconSvg('<polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"/>', '#336791', 34);
const icoTtl = iconSvg('<path d="M5 22h14"/><path d="M5 2h14"/><path d="M17 22v-4a5 5 0 0 0-5-5 5 5 0 0 0-5 5v4"/><path d="M17 2v4a5 5 0 0 1-5 5 5 5 0 0 1-5-5V2"/>', '#2f7d4f', 34);

export const slides = lamDeck({ chuong: 'Chapter 12 — Diagnosing Redis', bai: '12.4' }, [
  {
    cover: true,
    t: 'Monitoring: the dashboard<br>and the eight alerts',
    sub: 'Twelve metrics to watch, eight alerts worth paging for,<br>and the blind spots only your app can see.',
  },

  {
    t: 'What you will get from this lesson',
    to: true,
    giua: true,
    body: `
<ul>
<li>The <b>twelve Redis metrics</b> that cover every failure shape — and why they work in pairs</li>
<li>The <b>eight Prometheus alerts</b> actually worth waking a human for</li>
<li><b>Four rules</b> for writing alerts: 75% thresholds, ${c('for:')} windows, ${c('increase()')}, and derivatives</li>
<li><b>Four noisy alerts to delete</b> before alert fatigue blinds your team</li>
<li>The <b>runbook</b> every alert links to — and the <b>three green-metric failures</b> only app metrics catch</li>
</ul>
${box('Guiding idea', 'A 40-panel dashboard is a dashboard nobody reads during an incident. Keep <b>12 graphs</b>, page on <b>8 alerts</b>, and put everything else on a chart you open deliberately.', 'lam')}`,
  },

  {
    t: 'Everyday example first: a car dashboard',
    body: `
${carDash()}
<p style="font-size:22px;margin:0">When you drive at 100 km/h, you glance at a few dials and trust a handful of red lights. Put forty flashing gauges on the windshield and you stop reading all of them.</p>
${two(
  box('Dashboard graphs (12 metrics)', 'Context you open <b>deliberately</b> when investigating — never interrupts anyone.', 'lam'),
  box('Pager alerts (8 rules)', 'Interrupts a human <b>only</b> when action is required right now.', 'do2'),
)}`,
  },

  {
    t: 'The twelve metrics at a glance',
    body: `
${dash12()}
${box('Full coverage', 'These twelve panels cover every failure shape from Lesson 12.2 — saturation, blocking commands, persistence, forks, replication, workers, queues, and memory health.', 'lam')}`,
  },

  {
    t: 'Saturation & speed: metrics 1–4',
    body: `
${bang(['Metric', 'What it measures', 'What to watch for'], [
  [`${c('used_memory')} / ${c('maxmemory')}`, 'Memory saturation (%)', 'Most predictive metric Redis publishes — moves <b>hours</b> before Chapter 9 incidents break'],
  [`${c('connected_clients')} / ${c('maxclients')}`, 'Client saturation (%)', 'Watch its <b>shape</b>: a line that only rises is a leak, not organic growth (Lesson 10.5)'],
  [`${c('--latency')} p99 / ${c('latency_percentiles')}`, 'Tail response time', 'Sub-millisecond when healthy; catches a blocking command before tickets arrive (6.5)'],
  [c('instantaneous_ops_per_sec'), 'Live command rate', 'Place <b>beside latency</b> — the combination separates blocking commands from real load (12.2)'],
], { crit: true, co: 19 })}
${two(
  box('Why saturation comes first', 'Memory and connection ceilings are hard walls. Watching percentages gives you <b>hours</b> of lead time.', 'xanh'),
  box('Never read one number alone', 'High latency by itself is ambiguous — pair it with throughput and client shape to diagnose immediately.', 'lam'),
)}`,
  },

  {
    t: 'Diagnostic pairs: the combination is the answer',
    body: `
${metricPairs()}
${box('Why metrics come in pairs', 'Latency <b>with</b> throughput, memory <b>against</b> maxmemory, client count <b>over time</b>, and stream lag <b>with</b> pending — the combination is the diagnosis; either number alone is not.', 'lam')}`,
  },

  {
    t: 'Errors, cache, persistence & forks: metrics 5–8',
    body: `
${bang(['Metric', 'Healthy baseline', 'What movement tells you'], [
  [`${c('rejected_connections')}<br>${c('evicted_keys')}`, 'Flat at <b>0</b> on a data instance', 'Any movement is a <b>fact</b>, not a warning — sockets refused or keys deleted for room'],
  [`${c('keyspace_hits')}<br>${c('keyspace_misses')}`, 'Graphed as a <b>rate</b> (not lifetime total)', 'Instance-wide only — per-cache ratios exist only if your app counts them (Lesson 6.5)'],
  [`${c('rdb_last_bgsave_status')}<br>${c('aof_last_write_status')}`, `Both read ${c('ok')}`, `An ${c('err')} means writes are about to start failing with ${c('MISCONF')} (Lesson 9.3)`],
  [`${c('latest_fork_usec')}<br>${c('rdb_last_cow_size')}`, 'Roughly <b>1 ms per GB</b>', 'Tens of ms/GB means <b>Transparent Huge Pages (THP)</b> — this graph catches it (9.3)'],
], { crit: true, co: 19 })}
${two(
  box('Flat zero counters', 'On a data Redis instance, even one evicted key or rejected client means a hard limit was already hit.', 'do2'),
  box('Catching THP early', `Transparent Huge Pages quietly sabotage every BGSAVE fork until you plot ${c('latest_fork_usec')}.`, 'lam'),
)}`,
  },

  {
    t: 'Replication, workers, queues & frag: 9–12',
    body: `
${bang(['Metric', 'Healthy baseline', 'What movement tells you'], [
  [`${c('master_link_status')}<br>offset delta`, `${c('up')}, small byte delta`, `Byte delta = direct lag; ${c('down')} for 30s = replica serving increasingly stale data (11.1)`],
  [c('blocked_clients'), 'Matches worker count (e.g. 20)', '<b>0</b> when expecting 20 = <b>workers are dead</b> — nothing else in server monitoring notices (4.1)'],
  [`Stream ${c('lag')} &amp; ${c('pending')}<br>(from ${c('XINFO GROUPS')})`, 'Low and steady', `${c('lag')} rising = falling behind · ${c('pending')} rising with flat lag = handlers failing (8.3)`],
  [c('mem_fragmentation_ratio'), 'Around 1.0 – 1.5', 'Interesting <b>&gt; 1.5</b>; emergency <b>&lt; 1.0</b> (swapping, 9.1). Graph it — do not alert on it'],
], { crit: true, co: 19 })}
${two(
  box('Workers made visible', `Blocking queue consumers (such as BullMQ workers in Node.js 13.2) show up directly in ${c('blocked_clients')}.`, 'xanh'),
  box('Not every graph is an alert', `${c('mem_fragmentation_ratio')} is essential context on a dashboard, but too spiky for a pager rule.`, ''),
)}`,
  },

  {
    t: 'The eight alerts (1/2): memory & connections',
    body: `
${yml(`- alert: RedisMemoryHigh
  expr: redis_memory_used_bytes / redis_memory_max_bytes > 0.75
  for: 10m
  annotations: { summary: "75% of maxmemory — act before OOM, not at it" }
- alert: RedisEvictingKeys
  expr: increase(redis_evicted_keys_total[10m]) > 0
  annotations: { summary: "Keys are being deleted to make room" }`, { sm: true, hl: [2, 3, 6] })}
${yml(`- alert: RedisConnectionsHigh
  expr: redis_connected_clients / redis_config_maxclients > 0.5
  for: 15m
  annotations: { summary: "Half of maxclients — leak or genuine growth" }
- alert: RedisRejectingConnections
  expr: increase(redis_rejected_connections_total[5m]) > 0
  annotations: { summary: "maxclients reached; clients cannot connect" }`, { sm: true, hl: [2, 3, 6] })}
${two(
  box('Saturation alerts (ratio + for:)', '<b>75%</b> memory (10m) and <b>50%</b> clients (15m) give you runway before users feel anything.', 'lam'),
  box('Error alerts (increase > 0)', 'Evictions and rejected connections have <b>no wait window</b> — any movement in 5–10m pages immediately.', 'do2'),
)}`,
  },

  {
    t: 'Alerts (2/2): saves, replica, latency & workers',
    body: `
${yml(`- alert: RedisPersistenceFailing
  expr: redis_rdb_last_bgsave_status == 0 or redis_aof_last_write_status == 0
  annotations: { summary: "Saves failing — MISCONF and write errors next" }
- alert: RedisReplicationBroken
  expr: redis_master_link_up == 0
  for: 1m
  annotations: { summary: "Replica disconnected; failover material is stale" }`, { sm: true, hl: [2, 5, 6] })}
${yml(`- alert: RedisLatencyHigh
  expr: redis_latency_percentiles_usec{quantile="0.99"} > 10000
  for: 5m
  annotations: { summary: "p99 above 10ms — check SLOWLOG for a blocking command" }
- alert: RedisWorkersGone
  expr: redis_blocked_clients == 0
  for: 5m
  annotations: { summary: "No blocking consumers — the queue workers are dead" }`, { sm: true, hl: [2, 6] })}
${box('Every alert points to a concrete action', `Save failing → prevent ${c('MISCONF')} · link down → check failover freshness · p99 &gt; 10ms → inspect ${c('SLOWLOG')} · 0 blocked clients → restart dead queue workers.`, 'xanh')}`,
  },

  {
    t: 'Four rules for writing alerts that actually help',
    body: `
${alertCurve()}
${icards([
  [icoClock, 'Alert at 75%, not 100%', `Pair with ${c('for:')} (e.g. 10m): gives ~1h on typical growth curves and ignores brief spikes.`],
  [icoTrend, 'Alert on counters moving', `Use ${c('increase(x[10m]) > 0')}. Raw cumulative totals fire forever after one bad afternoon.`],
  [icoPulse, 'Alert on the derivative', '40% miss rate can be fine — a <b>rising</b> miss rate on flat traffic means TTLs, growth, or penetration.'],
  [icoBook, 'Name the runbook', 'Include summary, cause, first command, and escalation — cuts 10 min of rediscovery to 2 min.'],
], 2, { fs: 18 })}`,
  },

  {
    t: 'Alerts to delete — and why alert fatigue kills',
    body: `
${yml(`# ❌ These page people and teach them to ignore pages
- alert: RedisHitRateLow              # a ratio with no units (Lesson 6.5)
  expr: redis_keyspace_hits / (hits + misses) < 0.9
- alert: RedisMemoryFragmentation     # spikes after every big delete
  expr: redis_mem_fragmentation_ratio > 1.5
- alert: RedisHighOps                 # success is not an incident
  expr: redis_instantaneous_ops_per_sec > 50000
- alert: RedisKeyCountChanged         # keys expiring is the system working
  expr: delta(redis_db_keys[5m]) < -1000`, { sm: true, hl: [2, 4, 6, 8] })}
${icards([
  [icoPct, 'Hit ratio < 0.9', 'No units and trivially gameable — useless as a page.'],
  [icoGrid, 'Fragmentation > 1.5', 'Spikes for ~90 seconds after every large deletion.'],
  [icoZap, 'High ops/sec', 'High traffic means your service is succeeding, not failing.'],
  [icoTtl, 'Key count drop', 'Thousands of keys expiring is TTL doing its job.'],
], 2, { fs: 17 })}
${box('Deleting noisy alerts makes Redis safer', 'The cost is not the noise — it is the <b>habit</b>. Put these four on a dashboard graph where they add context and interrupt nobody.', 'do2')}`,
  },

  {
    t: 'Trap: paging on noise vs graphing context',
    body: `
${vsd(
  `<ul style="font-size:19px;gap:6px">
<li>Page on hit rate &lt; 0.9, frag &gt; 1.5, high ops, key drops</li>
<li>Alert at <b>100%</b> maxmemory with no ${c('for:')} clause</li>
<li>Threshold on raw ${c('evicted_keys_total > 0')} (pages forever)</li>
<li>Vague alert text: <i>"Redis memory high"</i> (10 min lost)</li>
</ul>`,
  `<ul style="font-size:19px;gap:6px">
<li>Keep only the <b>8 alerts</b> tied to real human action</li>
<li>Alert at <b>75% + for: 10m</b>; graph the 4 noisy metrics instead</li>
<li>Use ${c('increase(x[10m]) > 0')} on cumulative counters</li>
<li>Link directly to triage block + runbook (<b>2-min</b> response)</li>
</ul>`,
  '✗ Trains the team to ignore pages',
  '✓ Every page demands real action',
)}
${flow([
  { t: 'Noisy page', s: 'fires on healthy box', mau: '#e08a1e' },
  { t: 'Bad habit', s: 'team dismisses unread', mau: '#b85a2b' },
  { t: 'Real alert', s: 'OOM or MISCONF fires', mau: '#c0392b' },
  { t: '1-hour outage', s: 'ignored with the noise', mau: '#c0392b' },
], { h: 146, fs: 21 })}
${cap('If an alert has never corresponded to something a human needed to do, deleting it makes the system safer — not less monitored.')}`,
  },

  {
    t: 'The runbook every alert points at',
    body: `
${runbookTree()}
${two(
  redisCli(`# RedisMemoryHigh — used_memory > 75% for 10m
redis-cli --memkeys      # biggest key by bytes
redis-cli INFO keyspace  # keys vs expires (TTL coverage)`, { sm: true }),
  box('Hard rule: never FLUSHALL', 'Wiping Redis destroys healthy caches, sessions, and queues at once. When the cause is unclear, <b>escalate</b> instead.', 'do2'),
  'r64',
)}`,
  },

  {
    t: 'The blind spot: three green-metric failures',
    body: `
${greenBlindSpot()}
${box('The rule underneath', `<b>Redis metrics tell you whether Redis is healthy; only your application metrics tell you whether your use of it is.</b> None of these three shows up in ${c('INFO')}.`, 'do2')}`,
  },

  {
    t: 'Closing the blind spot: app metrics & tooling',
    body: `
${monitoringStack()}
${two(
  box('Four app counters to instrument', '<b>1)</b> Per-cache hit/miss tagged by cache name · <b>2)</b> latency of a cache miss · <b>3)</b> queue depth &amp; consumer heartbeat · <b>4)</b> age of oldest unacknowledged entry.', 'xanh'),
  box('Connected: BullMQ (Node.js 13.2)', `BullMQ Queue &amp; Worker are the exact blocking consumers counted by ${c('blocked_clients')} — pair that with your app heartbeat.`, 'lam'),
)}`,
  },

  {
    t: 'Exercise: audit a noisy Redis setup',
    body: `
<p style="margin:0;font-size:22px">Your team inherited a 40-panel dashboard and noisy alerts. Fix these four issues:</p>
${steps([
  `Latency p99 jumped to 25 ms while ${c('instantaneous_ops_per_sec')} dropped by half — heavy load or a blocking command?`,
  `This rule has paged nonstop since Tuesday: ${c('expr: redis_evicted_keys_total > 0')}. Fix it.`,
  `Should you keep or delete ${c('RedisKeyCountChanged')} (${c('delta(redis_db_keys[5m]) < -1000')})? Why?`,
  `${c('RedisMemoryHigh')} fires; ${c('INFO keyspace')} shows a prefix with zero TTLs. Pick the runbook action.`,
])}
${box('Solution', `1) <b>Blocking command</b> (latency ↑ + ops ↓) → inspect ${c('SLOWLOG')}. 2) Use ${c('increase(redis_evicted_keys_total[10m]) > 0')} — cumulative counters never drop back to 0. 3) <b>Delete it</b> (put on a graph) — mass expiration is TTL working. 4) Run ${c('EXPIRE')} on that prefix, fix the writer, and <b>never</b> run ${c('FLUSHALL')}.`, 'xanh')}`,
  },

  {
    t: 'Check yourself',
    to: true,
    giua: true,
    body: `
<ol>
<li>Why do useful Redis metrics come in <b>pairs</b>? Give two pairs and what each combination diagnoses.</li>
<li>Why alert at <b>75% with ${c('for: 10m')}</b> and with ${c('increase(x[10m]) > 0')} instead of 100% and raw counter values?</li>
<li>Name the <b>three failure shapes</b> that stay all-green on server-side Redis metrics — and how you catch them.</li>
</ol>
${box('Answers', `1) <b>Latency + ops/sec</b> separates blocking commands from real load; <b>stream lag + pending</b> separates slow consumers from failing handlers. 2) 75% + ${c('for: 10m')} gives ~1h to act and ignores spikes; ${c('increase()')} fires only while a cumulative counter is moving. 3) <b>Cache stampede</b>, <b>silently stale cache</b>, and <b>dead worker pool</b> — catch them with application-side metrics.`, 'xanh')}`,
  },

  {
    t: 'Summary & key terms',
    body: `
${cards([
  ['📊 12 metrics, read in pairs', 'Cover every failure shape from Lesson 12.2 — latency + ops, memory / maxmemory, lag + pending.'],
  ['🚨 8 actionable alerts', `Alert at 75% with ${c('for:')}, use ${c('increase()')} on counters, and attach a runbook to every page.`],
  ['🗑️ Delete noisy alerts', 'Drop hit-rate, fragmentation, high-ops, and key-drop pages; graph them so teams never mute real alerts.'],
  ['🔎 Instrument your app', `Server ${c('INFO')} misses stampedes, stale caches, and dead workers — add per-cache &amp; queue counters.`],
], 2)}
<div style="display:flex;flex-wrap:wrap;gap:8px;font-size:19px">
${kw('Saturation ratio')} ${kw('blocked_clients')} ${kw('for: clause')} ${kw('increase()')} ${kw('Runbook')} ${kw('Application metrics')}
</div>
${box('Practice', 'Build the 12-panel dashboard, write 4 alert rules, delete 3 noisy alerts, and write a runbook in <b>cuongthai.com/code-lab/redis</b>.', 'lam')}`,
  },
]);
