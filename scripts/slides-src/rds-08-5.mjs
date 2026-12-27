/**
 * rds-08-5 — Redis · Chapter 8 · Lesson 8.5 "Choosing: Pub/Sub, Streams, lists or a real broker" (slide EN, kiểu FU).
 * Nguồn: ngu-canh/bai-web.html (Chapter 8 · Lesson 8.5). Mọi lệnh và output đều lấy nguyên từ bài web.
 */
import { lamDeck, redisCli, runRedis, bang, two, box, steps, cards, icards, iconSvg, flow, vsd, c } from './_rds-chung.mjs';

export const deck = {
  key: 'rds-08-5',
  code: 'RDS 8.5',
  title: 'Choosing: Pub/Sub, Streams, lists or a real broker',
  sub: 'Pub/Sub · List · Stream · Sorted Set · Kafka · RabbitMQ · BullMQ',
};

/* SVG 1: Bốn ẩn dụ đời thường cho 4 kiểu trong Redis. */
const analogy = () => {
  const items = [
    {
      x: 5, m: '#e08a1e', bg: '#fff7ef',
      t: 'PA Announcement', sub: 'Pub/Sub',
      lines: ['Heard by everyone live;', 'step outside and you', 'miss it forever.'],
      ico: `<path d="M-14,-6 L2,-14 L2,14 L-14,6 Z" fill="#e08a1e22" stroke="#e08a1e" stroke-width="2.5" stroke-linejoin="round"/>
            <path d="M8,-9 Q16,0 8,9 M14,-14 Q24,0 14,14" fill="none" stroke="#e08a1e" stroke-width="2.5" stroke-linecap="round"/>
            <line x1="-18" y1="-6" x2="-18" y2="6" stroke="#e08a1e" stroke-width="2.5" stroke-linecap="round"/>`,
    },
    {
      x: 285, m: '#b85a2b', bg: '#fffaf5',
      t: 'Ticket Counter', sub: 'List (LPUSH / BRPOP)',
      lines: ['One worker pops a slip;', 'drop it mid-task and', 'the job is lost.'],
      ico: `<rect x="-18" y="-14" width="36" height="10" rx="3" fill="#b85a2b22" stroke="#b85a2b" stroke-width="2.3"/>
            <rect x="-18" y="-1" width="36" height="10" rx="3" fill="#b85a2b22" stroke="#b85a2b" stroke-width="2.3"/>
            <rect x="-18" y="12" width="36" height="8" rx="3" fill="#b85a2b22" stroke="#b85a2b" stroke-width="2.3"/>`,
    },
    {
      x: 565, m: '#336791', bg: '#eef4fa',
      t: 'Numbered Logbook', sub: 'Redis Stream',
      lines: ['Written in ink with IDs;', 'many teams read, replay', 'and check items off.'],
      ico: `<rect x="-16" y="-17" width="32" height="34" rx="4" fill="#33679122" stroke="#336791" stroke-width="2.5"/>
            <line x1="-9" y1="-7" x2="4" y2="-7" stroke="#336791" stroke-width="2.3" stroke-linecap="round"/>
            <line x1="-9" y1="2" x2="4" y2="2" stroke="#336791" stroke-width="2.3" stroke-linecap="round"/>
            <line x1="-9" y1="11" x2="2" y2="11" stroke="#336791" stroke-width="2.3" stroke-linecap="round"/>
            <path d="M6,-9 L9,-6 L13,-11 M6,0 L9,3 L13,-2" fill="none" stroke="#2f7d4f" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round"/>`,
    },
    {
      x: 845, m: '#2f7d4f', bg: '#f1f9f4',
      t: 'Alarm Clock', sub: 'Sorted Set',
      lines: ['Says WHEN to wake up,', 'then hands the work to', 'a Stream or List.'],
      ico: `<circle cx="0" cy="2" r="15" fill="#2f7d4f22" stroke="#2f7d4f" stroke-width="2.5"/>
            <path d="M0,-6 L0,2 L7,6" fill="none" stroke="#2f7d4f" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"/>
            <path d="M-13,-13 L-7,-17 M13,-13 L7,-17" stroke="#2f7d4f" stroke-width="2.5" stroke-linecap="round"/>`,
    },
  ];
  let s = `<svg viewBox="0 0 1110 295" width="1110" height="295" font-family="Arial">`;
  for (const it of items) {
    const cx = it.x + 130;
    s += `<rect x="${it.x}" y="5" width="260" height="285" rx="14" fill="${it.bg}" stroke="${it.m}" stroke-width="2.5"/>`;
    s += `<circle cx="${cx}" cy="56" r="32" fill="#fff" stroke="${it.m}" stroke-width="2"/>`;
    s += `<g transform="translate(${cx},56)">${it.ico}</g>`;
    s += `<text x="${cx}" y="118" text-anchor="middle" font-size="21" font-weight="800" fill="${it.m}">${it.t}</text>`;
    s += `<text x="${cx}" y="144" text-anchor="middle" font-size="16" font-weight="700" fill="#404040">${it.sub}</text>`;
    s += `<line x1="${it.x + 28}" y1="160" x2="${it.x + 232}" y2="160" stroke="${it.m}" stroke-width="1.5" opacity=".35"/>`;
    it.lines.forEach((l, k) => {
      s += `<text x="${cx}" y="${192 + k * 27}" text-anchor="middle" font-size="16" fill="#444">${l}</text>`;
    });
  }
  return s + '</svg>';
};

/* SVG 2: Tổ hợp thực tế — Sorted Set → Stream → Pub/Sub. */
const combo = () => `<svg viewBox="0 0 1110 265" width="1110" height="265" font-family="Arial">
  <defs><marker id="arC" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#b85a2b"/></marker></defs>
  <rect x="10" y="34" width="310" height="190" rx="14" fill="#fff7ef" stroke="#e08a1e" stroke-width="3"/>
  <rect x="60" y="16" width="210" height="32" rx="16" fill="#e08a1e"/>
  <text x="165" y="38" text-anchor="middle" font-size="16" font-weight="800" fill="#fff">1 · WHEN (schedule)</text>
  <text x="165" y="88" text-anchor="middle" font-size="24" font-weight="800" fill="#b85a2b">Sorted Set</text>
  <text x="165" y="122" text-anchor="middle" font-size="17" fill="#444">score = run-at timestamp</text>
  <text x="165" y="152" text-anchor="middle" font-size="16" font-family="Menlo,monospace" fill="#7a3d12">ZREM → 1 (free claim)</text>
  <text x="165" y="186" text-anchor="middle" font-size="16" fill="#666">Holds delayed &amp; retry jobs</text>

  <line x1="322" y1="129" x2="394" y2="129" stroke="#b85a2b" stroke-width="3.5" marker-end="url(#arC)"/>
  <text x="358" y="115" text-anchor="middle" font-size="16" font-weight="700" fill="#b85a2b">due</text>
  <text x="358" y="153" text-anchor="middle" font-size="16" font-family="Menlo,monospace" fill="#555">XADD</text>

  <rect x="400" y="34" width="310" height="190" rx="14" fill="#eef4fa" stroke="#336791" stroke-width="3"/>
  <rect x="450" y="16" width="210" height="32" rx="16" fill="#336791"/>
  <text x="555" y="38" text-anchor="middle" font-size="16" font-weight="800" fill="#fff">2 · WHO (execute)</text>
  <text x="555" y="88" text-anchor="middle" font-size="24" font-weight="800" fill="#245077">Redis Stream</text>
  <text x="555" y="122" text-anchor="middle" font-size="16" font-family="Menlo,monospace" fill="#245077">XREADGROUP + XACK</text>
  <text x="555" y="152" text-anchor="middle" font-size="17" fill="#444">PEL tracks in-flight work</text>
  <text x="555" y="186" text-anchor="middle" font-size="16" fill="#666">At-least-once · replayable</text>

  <line x1="712" y1="129" x2="784" y2="129" stroke="#b85a2b" stroke-width="3.5" marker-end="url(#arC)"/>
  <text x="748" y="115" text-anchor="middle" font-size="16" font-weight="700" fill="#b85a2b">done</text>
  <text x="748" y="153" text-anchor="middle" font-size="16" font-family="Menlo,monospace" fill="#555">PUB</text>

  <rect x="790" y="34" width="310" height="190" rx="14" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="3"/>
  <rect x="840" y="16" width="210" height="32" rx="16" fill="#2f7d4f"/>
  <text x="945" y="38" text-anchor="middle" font-size="16" font-weight="800" fill="#fff">3 · NOTIFY (live)</text>
  <text x="945" y="88" text-anchor="middle" font-size="24" font-weight="800" fill="#1f6b40">Pub/Sub</text>
  <text x="945" y="122" text-anchor="middle" font-size="16" font-family="Menlo,monospace" fill="#1f6b40">PUBLISH / SUBSCRIBE</text>
  <text x="945" y="152" text-anchor="middle" font-size="17" fill="#444">WebSocket &amp; live UI push</text>
  <text x="945" y="186" text-anchor="middle" font-size="16" fill="#666">Zero memory · instant fan-out</text>

  <text x="555" y="255" text-anchor="middle" font-size="18" font-weight="700" fill="#404040">These are not competitors — they are three parts of one cohesive design.</text>
</svg>`;

/* SVG 3: Biểu đồ trực quan kết quả benchmark 100k messages (số liệu thật từ bài web). */
const benchChart = () => {
  const rows = [
    { name: 'stream (pipelined)', rate: '71,428/s', w: 290, m: '#2f7d4f', loss: '0 lost', lc: '#1f6b40', lbg: '#e6f4ec', mem: '+38 MB' },
    { name: 'pubsub (PUBLISH)', rate: '47,619/s', w: 193, m: '#e08a1e', loss: '2,841 lost', lc: '#b0281a', lbg: '#fde2e0', mem: '+0 MB' },
    { name: 'list (LPUSH/BRPOP)', rate: '20,408/s', w: 83, m: '#b85a2b', loss: '4 lost', lc: '#9a4a12', lbg: '#fff0db', mem: '+11 MB' },
    { name: 'stream (single)', rate: '15,873/s', w: 64, m: '#336791', loss: '0 lost', lc: '#1f6b40', lbg: '#e6f4ec', mem: '+38 MB' },
  ];
  let s = `<svg viewBox="0 0 1110 305" width="1110" height="305" font-family="Arial">`;
  s += `<text x="0" y="28" font-size="19" font-weight="800" fill="#245077">Throughput (msgs/sec)</text>`;
  s += `<text x="790" y="28" text-anchor="middle" font-size="19" font-weight="800" fill="#b0281a">Losses on kill</text>`;
  s += `<text x="1010" y="28" text-anchor="middle" font-size="19" font-weight="800" fill="#404040">Memory</text>`;
  s += `<line x1="0" y1="42" x2="1110" y2="42" stroke="#d9d9d9" stroke-width="2"/>`;
  rows.forEach((r, i) => {
    const y = 62 + i * 56;
    s += `<text x="0" y="${y + 24}" font-size="18" font-weight="700" fill="#333">${r.name}</text>`;
    s += `<rect x="215" y="${y}" width="${r.w}" height="36" rx="6" fill="${r.m}"/>`;
    s += `<text x="${225 + r.w}" y="${y + 24}" font-size="17" font-weight="700" fill="${r.m}">${r.rate}</text>`;
    s += `<rect x="685" y="${y}" width="210" height="36" rx="8" fill="${r.lbg}" stroke="${r.lc}" stroke-width="1.8"/>`;
    s += `<text x="790" y="${y + 24}" text-anchor="middle" font-size="18" font-weight="800" fill="${r.lc}">${r.loss}</text>`;
    s += `<rect x="925" y="${y}" width="170" height="36" rx="8" fill="#eef4fa" stroke="#c9dbec" stroke-width="1.8"/>`;
    s += `<text x="1010" y="${y + 24}" text-anchor="middle" font-size="18" font-weight="700" fill="#245077">${r.mem}</text>`;
  });
  s += `<text x="0" y="298" font-size="16" fill="#666">Measured locally: 100,000 messages, 1 producer, 4 consumers (bench-messaging.js).</text>`;
  return s + '</svg>';
};

/* SVG 4: Ranh giới RAM vs Disk giữa Redis Streams và Kafka. */
const ramVsDisk = () => `<svg viewBox="0 0 1110 265" width="1110" height="265" font-family="Arial">
  <rect x="8" y="16" width="470" height="232" rx="14" fill="#eef4fa" stroke="#336791" stroke-width="3"/>
  <text x="243" y="54" text-anchor="middle" font-size="24" font-weight="800" fill="#245077">Redis Streams (RAM)</text>
  <rect x="68" y="68" width="350" height="34" rx="8" fill="#336791"/>
  <text x="243" y="91" text-anchor="middle" font-size="17" font-weight="700" fill="#fff">e.g. 1 hour of 10 KB events</text>
  <text x="34" y="136" font-size="17" fill="#333">• Retention: minutes to hours in memory</text>
  <text x="34" y="168" font-size="17" fill="#333">• Latency: sub-millisecond end-to-end</text>
  <text x="34" y="200" font-size="17" fill="#333">• Already in stack; no KRaft or rebalance</text>
  <text x="34" y="232" font-size="17" fill="#245077" font-weight="700">• Tens of thousands events/s, few groups</text>

  <line x1="555" y1="8" x2="555" y2="258" stroke="#e08a1e" stroke-width="4" stroke-dasharray="8 6"/>
  <rect x="492" y="96" width="126" height="68" rx="12" fill="#fff7ef" stroke="#e08a1e" stroke-width="3"/>
  <text x="555" y="125" text-anchor="middle" font-size="17" font-weight="800" fill="#b85a2b">RAM</text>
  <text x="555" y="149" text-anchor="middle" font-size="17" font-weight="800" fill="#b85a2b">BUDGET</text>

  <rect x="632" y="16" width="470" height="232" rx="14" fill="#fff7ef" stroke="#b85a2b" stroke-width="3"/>
  <text x="867" y="54" text-anchor="middle" font-size="24" font-weight="800" fill="#b85a2b">Apache Kafka (Disk)</text>
  <rect x="692" y="68" width="350" height="34" rx="8" fill="#b85a2b"/>
  <text x="867" y="91" text-anchor="middle" font-size="17" font-weight="700" fill="#fff">e.g. 1 week of 10 KB events</text>
  <text x="658" y="136" font-size="17" fill="#333">• Retention: days, weeks, terabytes</text>
  <text x="658" y="168" font-size="17" fill="#333">• Partitions: ordered per-key parallelism</text>
  <text x="658" y="200" font-size="17" fill="#333">• Compaction, exactly-once, connectors</text>
  <text x="658" y="232" font-size="17" fill="#b85a2b" font-weight="700">• Outgrown RAM? No tuning changes that</text>
</svg>`;

/* SVG 5: RabbitMQ Exchange routing so với Redis Stream. */
const rabbitRouting = () => `<svg viewBox="0 0 1110 245" width="1110" height="245" font-family="Arial">
  <defs>
    <marker id="arG" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#2f7d4f"/></marker>
    <marker id="arB" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#336791"/></marker>
    <marker id="arR" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#c0392b"/></marker>
  </defs>
  <rect x="10" y="72" width="195" height="96" rx="12" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <text x="107" y="112" text-anchor="middle" font-size="21" font-weight="800" fill="#245077">Producer</text>
  <text x="107" y="140" text-anchor="middle" font-size="16" fill="#555">msg + headers</text>

  <line x1="205" y1="120" x2="270" y2="120" stroke="#336791" stroke-width="3" marker-end="url(#arB)"/>

  <rect x="276" y="42" width="256" height="156" rx="14" fill="#fff7ef" stroke="#e08a1e" stroke-width="3"/>
  <text x="404" y="84" text-anchor="middle" font-size="22" font-weight="800" fill="#b85a2b">RabbitMQ Exchange</text>
  <text x="404" y="116" text-anchor="middle" font-size="17" fill="#444">Bindings &amp; topic routing</text>
  <text x="404" y="144" text-anchor="middle" font-size="16" fill="#666">header match · per-msg TTL</text>
  <text x="404" y="172" text-anchor="middle" font-size="16" fill="#666">priority queues built in</text>

  <path d="M532,84 L644,32" stroke="#2f7d4f" stroke-width="3" marker-end="url(#arG)"/>
  <path d="M532,122 L644,142" stroke="#2f7d4f" stroke-width="3" marker-end="url(#arG)"/>
  <path d="M532,162 L644,198" stroke="#c0392b" stroke-width="2.5" stroke-dasharray="6 5" marker-end="url(#arR)"/>
  <text x="584" y="218" text-anchor="middle" font-size="16" font-weight="700" fill="#c0392b">TTL / fail</text>

  <rect x="650" y="10" width="450" height="44" rx="9" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="670" y="38" font-size="18" font-weight="700" fill="#1f6b40">Queue 1 · billing.eu</text>
  <text x="1080" y="38" text-anchor="end" font-size="16" font-weight="700" fill="#1f6b40">✓ routed</text>

  <rect x="650" y="66" width="450" height="44" rx="9" fill="#f5f5f5" stroke="#bfbfbf" stroke-width="2"/>
  <text x="670" y="94" font-size="17" fill="#888">Queue 2 · warehouse.us (+8 more)</text>
  <text x="1080" y="94" text-anchor="end" font-size="16" fill="#888">skipped</text>

  <rect x="650" y="122" width="450" height="44" rx="9" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="670" y="150" font-size="18" font-weight="700" fill="#1f6b40">Queue 3 · audit.high</text>
  <text x="1080" y="150" text-anchor="end" font-size="16" font-weight="700" fill="#1f6b40">✓ routed</text>

  <rect x="650" y="180" width="450" height="44" rx="9" fill="#fdf0ee" stroke="#c0392b" stroke-width="2.5"/>
  <text x="670" y="208" font-size="18" font-weight="700" fill="#a52a1d">Dead-Letter Exchange (DLX)</text>
  <text x="1080" y="208" text-anchor="end" font-size="16" font-weight="700" fill="#a52a1d">built in</text>
</svg>`;

/* SVG 6: Cây quyết định 3 câu hỏi (giống cây quyết định của pg-02-1). */
const decisionTree = () => `<svg viewBox="0 0 1110 355" width="1110" height="355" font-family="Arial">
  <defs>
    <marker id="arD" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#b85a2b"/></marker>
    <marker id="arDG" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#2f7d4f"/></marker>
    <marker id="arDR" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#c0392b"/></marker>
    <marker id="arDB" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#336791"/></marker>
  </defs>
  <!-- Q1 -->
  <rect x="10" y="12" width="560" height="84" rx="12" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <text x="30" y="46" font-size="18" font-weight="800" fill="#245077">1. Can receiver recover a lost message alone?</text>
  <text x="30" y="76" font-size="16" fill="#555">Cache invalidation, WebSocket push, live metrics</text>
  <line x1="570" y1="54" x2="668" y2="54" stroke="#2f7d4f" stroke-width="3" marker-end="url(#arDG)"/>
  <text x="620" y="44" text-anchor="middle" font-size="16" font-weight="800" fill="#1f6b40">YES</text>
  <rect x="674" y="12" width="426" height="84" rx="12" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="3"/>
  <text x="887" y="48" text-anchor="middle" font-size="22" font-weight="800" fill="#1f6b40">Pub/Sub</text>
  <text x="887" y="76" text-anchor="middle" font-size="16" fill="#444">At-most-once · zero RAM overhead</text>

  <!-- Q1 -> Q2 -->
  <line x1="290" y1="96" x2="290" y2="128" stroke="#b85a2b" stroke-width="3" marker-end="url(#arD)"/>
  <text x="306" y="119" font-size="16" font-weight="800" fill="#b85a2b">NO</text>

  <!-- Q2 -->
  <rect x="10" y="134" width="560" height="84" rx="12" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <text x="30" y="168" font-size="18" font-weight="800" fill="#245077">2. Need &gt; 1 independent consumer per message?</text>
  <text x="30" y="198" font-size="16" fill="#555">e.g. Billing, Warehouse and Analytics all read orders</text>
  <line x1="570" y1="176" x2="668" y2="176" stroke="#b85a2b" stroke-width="3" marker-end="url(#arD)"/>
  <text x="620" y="166" text-anchor="middle" font-size="16" font-weight="800" fill="#b85a2b">NO</text>
  <rect x="674" y="134" width="426" height="84" rx="12" fill="#fff7ef" stroke="#e08a1e" stroke-width="3"/>
  <text x="887" y="170" text-anchor="middle" font-size="22" font-weight="800" fill="#b85a2b">List (or BullMQ)</text>
  <text x="887" y="198" text-anchor="middle" font-size="16" fill="#444">Single queue · BullMQ adds retries &amp; UI</text>

  <!-- Q2 -> Q3 -->
  <line x1="290" y1="218" x2="290" y2="250" stroke="#336791" stroke-width="3" marker-end="url(#arDB)"/>
  <text x="306" y="241" font-size="16" font-weight="800" fill="#245077">YES</text>

  <!-- Q3 -->
  <rect x="10" y="256" width="560" height="86" rx="12" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <text x="30" y="290" font-size="18" font-weight="800" fill="#245077">3. Is needed retention larger than RAM budget?</text>
  <text x="30" y="320" font-size="16" fill="#555">Compute: events/s × seconds × bytes per entry</text>

  <!-- Q3 -> Kafka / Streams -->
  <path d="M570,278 L668,263" stroke="#c0392b" stroke-width="3" marker-end="url(#arDR)"/>
  <text x="618" y="258" text-anchor="middle" font-size="16" font-weight="800" fill="#c0392b">YES</text>
  <rect x="674" y="236" width="426" height="50" rx="10" fill="#fdf0ee" stroke="#c0392b" stroke-width="3"/>
  <text x="887" y="268" text-anchor="middle" font-size="18" font-weight="800" fill="#a52a1d">Kafka — disk retention (days / TB)</text>

  <path d="M570,316 L668,324" stroke="#336791" stroke-width="3" marker-end="url(#arDB)"/>
  <text x="618" y="341" text-anchor="middle" font-size="16" font-weight="800" fill="#245077">NO</text>
  <rect x="674" y="298" width="426" height="50" rx="10" fill="#eef4fa" stroke="#336791" stroke-width="3"/>
  <text x="887" y="330" text-anchor="middle" font-size="18" font-weight="800" fill="#245077">Redis Streams — fits RAM (replay)</text>
</svg>`;

export const slides = lamDeck({ chuong: 'Chapter 8 — Pub/Sub and Streams', bai: '8.5' }, [
  {
    cover: true,
    t: 'Choosing: Pub/Sub,<br>Streams, lists or a<br>real broker',
    sub: 'Failure modes, RAM capacity &amp; operational cost —<br>picking the right messaging tool in Redis and beyond.',
  },

  {
    t: 'What you will get from this lesson',
    to: true,
    giua: true,
    body: `
<ul>
<li>The <b>four Redis options</b> (Pub/Sub, List, Stream, Sorted Set)</li>
<li>A real <b>100k-message benchmark</b>: speed, RAM, and crash losses</li>
<li><b>Streams vs Kafka</b> — and where RAM draws the honest line</li>
<li>Why <b>RabbitMQ</b> owns routing and <b>BullMQ</b> beats DIY queues</li>
<li><b>Three deciding questions</b>, capacity math &amp; the durability trap</li>
</ul>
${box('Core mindset', 'The choice is <b>not</b> about which tool is most powerful — Streams win that easily. It is about <b>which failure modes you can live with</b> and <b>how much machinery you want to operate</b>.', 'lam')}`,
  },

  {
    t: 'Everyday analogy: four ways to pass a message',
    body: `
${analogy()}
<p style="font-size:23px;margin:0">Redis gives you three ways to move a message plus a fourth for scheduling. Each one makes a different promise about <b>who hears it</b> and <b>what survives a crash</b>.</p>
${box('Key idea', 'Do not reach for the heaviest tool by habit — match the promise to what breaks if one message vanishes.', 'xanh')}`,
  },

  {
    t: 'The four options inside Redis',
    giua: true,
    body: `
${bang(['Option', 'Delivery & memory', 'Key commands', 'Right for'], [
  ['Pub/Sub', 'At-most-once · zero memory; offline listener loses all', `${c('PUBLISH')} / ${c('SUBSCRIBE')}`, 'Cache invalidation, WebSocket fan-out, live metrics (8.1)'],
  ['List', 'Competing queue · no ACK · cheapest RAM, O(1)', `${c('LPUSH')} + ${c('BRPOP')}`, 'Simple work queue where occasional loss is OK (4.1)'],
  ['Stream', 'At-least-once · groups, PEL, ACK, replay & history', `${c('XADD')} / ${c('XREADGROUP')}`, 'Default answer when a lost message matters (8.2–8.4)'],
  ['Sorted Set', 'Scheduler, not a queue · score = run-at time', `${c('ZADD')} + ${c('ZREM')}`, 'Decides "when"; hands off to Stream or List for "who" (4.4)'],
], { crit: true, co: 19 })}
${box('List crash warning', `A worker killed after ${c('BRPOP')} loses the job unless you build the ${c('LMOVE')} pattern and its sweeper yourself.`, 'do2')}`,
  },

  {
    t: 'The combination people actually run',
    body: `
${combo()}
${two(
  box('Three roles, one Redis', 'A <b>Sorted Set</b> schedules delayed jobs, feeds them into a <b>Stream</b> for reliable execution, and <b>Pub/Sub</b> broadcasts the resulting notifications.', 'lam'),
  box('Why this works well', 'Each data structure stays simple: no polling a Stream for future timestamps, and no storing ephemeral UI pings in RAM.', 'xanh'),
)}`,
  },

  {
    t: 'Benchmark: 100k messages under consumer kill',
    body: `
${runRedis(`# Same 100k messages through each, one producer, four consumers, local
node bench-messaging.js --messages 100000 | tail -5`,
`list    (LPUSH/BRPOP)     100000 msgs  4.9s   20408/s   mem +11MB   losses on kill: 4
stream  (XADD/XREADGROUP)  100000 msgs  6.3s   15873/s   mem +38MB   losses on kill: 0
pubsub  (PUBLISH)          100000 msgs  2.1s   47619/s   mem  +0MB   losses on kill: 2841
stream  pipelined XADD     100000 msgs  1.4s   71428/s   mem +38MB   losses on kill: 0`,
{ sm: true, hlOut: [2, 3, 4] })}
${two(
  box('Read the last column, not the middle one', '<b>Pub/Sub</b> is fast yet drops <b>2,841</b> messages on restart. <b>List</b> drops the <b>4</b> jobs held by the killed worker. <b>Stream</b> loses <b>0</b>.', 'do2'),
  box('Pipelining flips the speed ranking', 'Pipelined <b>XADD</b> (Lesson 1.4) hits <b>71,428/s</b> — fastest of all — because round trips dominate, not server work.', 'xanh'),
)}
<p style="font-size:21px;margin:0">The <b>3.5× memory</b> (+38 MB vs +11 MB) is the price of keeping entries after they are read — which is the entire feature.</p>`,
  },

  {
    t: 'Speed vs safety vs memory at a glance',
    giua: true,
    body: `
${benchChart()}
${box('Takeaway', 'Never reject Streams for throughput before trying pipelining. The real trade-off between List, Pub/Sub and Streams is <b>zero-loss delivery and replay</b> against <b>RAM footprint</b>.', 'lam')}`,
  },

  {
    t: 'Redis Streams next to Apache Kafka',
    giua: true,
    body: `
<p style="font-size:22px;margin:0"><b>Where they genuinely overlap:</b> both are append-only logs with consumer groups, offsets, replay and at-least-once delivery.</p>
${bang(['Dimension', 'Redis Streams', 'Apache Kafka'], [
  ['Storage & retention', 'Lives in <b>RAM</b> — minutes to hours', '<b>Disk-based</b> — weeks, months, terabytes'],
  ['Parallelism & order', 'One ordered log; competing consumers do not preserve per-key order', '<b>Partitions</b> give ordered parallelism per key'],
  ['Latency', '<b>Sub-millisecond</b> end-to-end', 'Low millisecond (batched for throughput)'],
  ['Operations', 'Already in your stack; no ZooKeeper/KRaft, no rebalance storms, no fixed partition count', 'Separate cluster to run; irreversible partition choices; rebalance pauses'],
  ['Ecosystem', 'Short client code, compact API', 'Log compaction, exactly-once txns, schema registry, connectors'],
], { crit: true, co: 19 })}`,
  },

  {
    t: 'The honest dividing line: RAM vs Disk',
    body: `
${ramVsDisk()}
${two(
  box('Stay on Redis Streams when…', 'You produce tens of thousands of events/sec with a handful of consumer groups and short retention — one dependency you already run, and shorter code.', 'xanh'),
  box('Move to Kafka when…', 'Your retention is measured in <b>days</b> and volume in <b>gigabytes</b>. Streams live in RAM, so you have outgrown them and no tuning changes that.', 'do2'),
)}`,
  },

  {
    t: 'Next to RabbitMQ: routing is the feature',
    body: `
${rabbitRouting()}
${two(
  box('What RabbitMQ gives you natively', 'Exchanges, bindings, topic &amp; header routing, per-message TTL, priority queues, and a built-in <b>dead-letter exchange</b>.', 'lam'),
  box('When Streams hurt here', 'If your problem is <i>"send this message to 3 of 11 queues depending on its headers"</i>, using a Redis Stream means writing and maintaining the router yourself.', 'do2'),
)}`,
  },

  {
    t: 'BullMQ (Sidekiq, Celery): a job queue ON Redis',
    body: `
<p style="font-size:21px;margin:0">Same Redis, <b>no new infrastructure</b> — all the worker machinery from Lessons 8.3 and 8.4 already written and tested:</p>
${icards([
  [iconSvg('<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 3"/>', '#336791'), 'Delayed & repeatable', 'Run jobs at a future time or on a cron schedule (see Node.js 13.4).'],
  [iconSvg('<path d="M3 12a9 9 0 1 0 3-6.7L3 8"/><path d="M3 3v5h5"/>', '#e08a1e'), 'Exponential backoff', 'Automatic retries with growing delays — no custom timer loops.'],
  [iconSvg('<path d="M12 3l3 6 6 1-4.5 4.2 1 6.3L12 17.5 6.5 20.5l1-6.3L3 10l6-1z"/>', '#2f7d4f'), 'Priorities & rate limits', 'Let urgent tasks jump ahead and throttle calls to external APIs.'],
  [iconSvg('<rect x="3" y="4" width="6" height="5" rx="1"/><rect x="15" y="4" width="6" height="5" rx="1"/><rect x="9" y="15" width="6" height="5" rx="1"/><path d="M6 9v3h12V9M12 12v3"/>', '#336791'), 'Flows & dependencies', 'Chain parent and child jobs cleanly across multi-step pipelines.'],
  [iconSvg('<path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/>', '#b85a2b'), 'Sweeper & dead-letter', 'Stalled jobs reclaimed and poison pills isolated out of the box.'],
  [iconSvg('<rect x="3" y="4" width="18" height="14" rx="2"/><path d="M8 21h8M12 18v3M7 13l3-3 3 2 4-4"/>', '#2f7d4f'), 'Web dashboard UI', 'Inspect payloads, see failed jobs, and trigger retries in one click.'],
], 3, { fs: 18 })}
${box('Use the library unless you have a reason', '"We built our own queue" is rarely a happy story: sweeper, retry policy, dead-letter path, metrics, and UI mean weeks of work plus permanent maintenance.', 'xanh')}`,
  },

  {
    t: 'Raw Streams shine as an event log, not a job queue',
    giua: true,
    body: `
${vsd(
  `<p style="font-size:21px;margin:0 0 8px"><b>Rolling a job queue on raw Streams</b></p>
<ul style="font-size:21px">
<li>You rebuild the sweeper, backoff retries, dead-letter path, metrics, and admin UI yourself</li>
<li>Weeks of plumbing followed by permanent maintenance</li>
<li>Only justified if the library cannot do what you need or you cannot add a dependency</li>
</ul>`,
  `<p style="font-size:21px;margin:0 0 8px"><b>Using each tool for its real strength</b></p>
<ul style="font-size:21px">
<li><b>Job queue → BullMQ / Sidekiq / Celery</b>: one task processed once with delays, retries and UI</li>
<li><b>Event log → Raw Redis Streams</b>: fan-out to independent consumer groups, replay, time-range queries</li>
<li><i>"Every service that cares about orders reads this log at its own pace."</i></li>
</ul>`,
  '✗ Defaulting to raw Streams for jobs',
  '✓ Event log vs job queue',
)}
${box('Distinction to remember', 'Raw Streams beat a job library whenever multiple independent services need <b>fan-out</b>, <b>history replay</b>, and <b>time-range queries</b>.', 'lam')}`,
  },

  {
    t: 'Three questions that decide it',
    body: `
${decisionTree()}
${box('Two quick add-ons', 'Complex header/topic routing across many queues → <b>RabbitMQ</b>. Need delayed "when" scheduling → front your queue with a <b>Sorted Set</b> (or BullMQ).', 'lam')}`,
  },

  {
    t: 'Capacity planning: measure bytes per entry first',
    body: `
${runRedis(`redis-cli MEMORY USAGE orders
redis-cli XLEN orders
redis-cli EVAL "return redis.call('MEMORY','USAGE',KEYS[1]) / redis.call('XLEN',KEYS[1])" 1 orders`,
`17441216
200000
(integer) 87`, { sm: true, hlOut: [3] })}
${bang(['Retention @ 5,000 events/s', 'Calculation (87 B/entry)', 'RAM needed', 'Verdict'], [
  ['1 hour', '5,000 × 3,600 × 87', '<b>≈ 1.5 GB</b>', '<span class="xanh">Nothing for Redis Streams</span>'],
  ['1 day', '5,000 × 86,400 × 87', '<b>≈ 37 GB</b>', '<span class="do">Expensive Redis · trivial Kafka topic</span>'],
], { crit: true, co: 19 })}
${box('Run this with your own payload first', '<b>87 bytes per entry</b> is the entire capacity plan — multiply rate × window × entry size before picking a broker. It is the one step people skip.', 'xanh')}`,
  },

  {
    t: 'The middle option: hot in Redis, cold in S3',
    body: `
<p style="font-size:22px;margin:0">Need Redis Streams' speed and simplicity <b>plus</b> long-term archive without paying for 37 GB of RAM?</p>
${flow([
  { t: 'Producers', s: 'XADD orders * …', mau: '#e08a1e' },
  { t: 'Redis Stream', s: 'short RAM window (1h)', mau: '#336791' },
  { t: 'Archiver worker', s: '~30 lines · batch read', mau: '#b85a2b' },
  { t: 'S3 / Warehouse', s: 'cheap long-term log', mau: '#2f7d4f' },
], { h: 155, fs: 21 })}
${two(
  box('How it removes the RAM ceiling', 'Keep a short retention window in Redis for live sub-millisecond consumption (~1.5 GB), while one dedicated consumer group batches older entries out to S3 or a data warehouse.', 'xanh'),
  box('When Kafka is still better', 'When many downstream services need to replay <b>days of live events directly</b> from the broker, or need partitioned per-key ordering at high scale.', 'lam'),
)}`,
  },

  {
    t: 'Pitfall: "durable" depends entirely on config',
    giua: true,
    body: `
<p style="font-size:22px;margin:0">A stream lives in <b>RAM</b> — survival depends purely on your persistence (Ch 9) and eviction settings:</p>
${bang(['Redis setting', 'What happens on crash or full RAM', 'Impact on your stream'], [
  ['RDB snapshots only (default)', 'Loses everything since the last snapshot', '<span class="do">Minutes of orders lost</span>'],
  [`AOF ${c('everysec')}`, 'Fsyncs once per second', 'Lose up to ~1 second'],
  [`AOF ${c('appendfsync always')}`, 'Fsyncs every single write', 'Zero loss · slower writes'],
  ['Managed Redis (persistence off)', 'Persistence disabled for speed', '<span class="do">Restart wipes everything</span>'],
  [`${c('maxmemory')} + ${c('allkeys-lru')}`, 'Evicts keys to free memory', '<span class="do">Can DELETE your stream key!</span>'],
], { crit: true, co: 19 })}
${two(
  box('A stream is just a normal key', `${c('allkeys-lru')} does <b>not</b> know a key is a queue — under ${c('maxmemory')} pressure it can silently evict the entire stream.`, 'do2'),
  box('Defaults are not what you assume', 'RDB snapshots are the default, and managed Redis may turn persistence off for speed — verify before writing the consumer.', 'lam'),
)}`,
  },

  {
    t: 'Pre-flight check before trusting a Stream',
    body: `
${vsd(
  `<ul style="font-size:20px">
<li>Assume "Streams are durable" and ship straight to production</li>
<li>${c('appendonly')} is still ${c('no')} (RDB default)</li>
<li>${c('maxmemory-policy')} is ${c('allkeys-lru')}</li>
<li>Fix it <b>after</b> an incident drops live orders</li>
</ul>`,
  `<ul style="font-size:20px">
<li>Check persistence and eviction <b>before</b> writing the consumer</li>
<li>Turn on <b>AOF</b> matching your loss tolerance (Chapter 9)</li>
<li>Set ${c('maxmemory-policy noeviction')} on queue instances</li>
<li>Cap stream length (${c('MAXLEN ~')}) so memory stays bounded</li>
</ul>`,
  '✗ Hope it is durable',
  '✓ Verify config first',
)}
${redisCli(`redis-cli CONFIG GET appendonly
redis-cli CONFIG GET maxmemory-policy`, { sm: false })}
${box('Operational rule', `If the answers are ${c('no')} and ${c('allkeys-lru')}, fix them — or separate your cache instance from your stream instance — before sending real traffic.`, 'lam')}`,
  },

  {
    t: 'Exercise: pick and size the transport',
    giua: true,
    body: `
<p style="font-size:22px;margin:0">Apply the three questions and the capacity formula (using <b>87 bytes/entry</b>) to each requirement:</p>
${steps([
  '<b>Live dashboard banner:</b> pushes price ticks to browsers; a disconnected browser fetches current prices on reconnect.',
  '<b>Order event log (short):</b> Billing, Warehouse &amp; Analytics read independently at <b>5,000 events/s</b>, needing <b>2 hours</b> of replay.',
  '<b>Order event log (long):</b> same traffic and consumers, but compliance needs <b>7 days</b> of direct replay from the broker.',
])}
${box('Answers', `<b>1) Pub/Sub</b> — receiver recovers on its own after disconnect.<br><b>2) Redis Streams</b> — 3 independent groups; 2h = ${c('5,000 × 7,200 × 87 ≈ 3.1 GB')}, fits RAM comfortably.<br><b>3) Kafka</b> — 7 days = ${c('37 GB × 7 ≈ 259 GB')}, far beyond practical RAM (or Redis + S3 archiver if old replay is offline).`, 'xanh')}`,
  },

  {
    t: 'Check yourself',
    to: true,
    giua: true,
    body: `
<ol style="gap:12px">
<li>Name the <b>three questions</b> in order — and which tool falls out at each step.</li>
<li>Why is a raw Stream a great <b>event log</b> but a mediocre <b>job queue</b>?</li>
<li>Which <b>two Redis settings</b> must you check before trusting a stream with critical data?</li>
</ol>
${box('Answers', `<div style="font-size:22px;display:flex;flex-direction:column;gap:6px">
<div><b>1)</b> Self-recover on loss → <b>Pub/Sub</b> · &gt;1 independent consumer → <b>Stream</b> (else List/BullMQ) · retention &gt; RAM → <b>Kafka</b>.</div>
<div><b>2)</b> Streams excel at multi-group fan-out &amp; replay, but lack sweeper, backoff, DLQ &amp; UI — use <b>BullMQ</b> for job queues.</div>
<div><b>3)</b> ${c('appendonly')} (RDB loses minutes on crash) and ${c('maxmemory-policy')} (${c('allkeys-lru')} can evict the stream key; use ${c('noeviction')}).</div>
</div>`, 'xanh')}`,
  },

  {
    t: 'Summary: three things to remember',
    to: true,
    giua: true,
    body: `
${cards([
  ['1 · Three questions', 'Self-recovery → <b>Pub/Sub</b>. Multiple consumers → <b>Stream</b> (else List). Retention &gt; RAM → <b>Kafka</b>. Measure bytes/entry first!'],
  ['2 · Log ≠ job queue', '<b>Raw Streams</b> shine for multi-service event logs with replay. Use <b>BullMQ</b> for job queues and <b>RabbitMQ</b> for header/topic routing.'],
  ['3 · Durable = config', `A stream lives in RAM. Always check ${c('appendonly')} and ${c('maxmemory-policy')} before trusting it with data you cannot lose.`],
], 3)}
${two(
  box('Practice on Code Lab', '<span style="font-size:20px">Classify 8 requirements, run a real capacity calculation, and migrate a List queue to a Stream — <b>cuongthai.com/code-lab</b>.</span>', 'lam'),
  box('Up next &amp; connected', '<span style="font-size:20px"><b>Chapter 9 — Persistence &amp; Durability:</b> RDB, AOF &amp; crash recovery. Related: <b>Node.js 13.4</b> (delays, priority, cron).</span>', 'xanh'),
)}`,
  },
]);
