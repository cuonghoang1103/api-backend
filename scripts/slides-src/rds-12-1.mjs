/**
 * rds-12-1 — Redis · Chapter 12 · Lesson 12.1 "The first five minutes of a Redis incident" (slide EN, kiểu FU).
 * Nguồn: ngu-canh/bai-web.html (Chapter 12 · Lesson 12.1).
 * Mọi lệnh và output thực tế giữ nguyên từ bài web (chỉ ngắt dòng lệnh dài bằng \ và đổi tab slowlog sang khoảng trắng).
 */
import { lamDeck, redisCli, term, bang, two, cot, box, steps, icards, iconSvg, hub, vsd, c, cap } from './_rds-chung.mjs';

export const deck = {
  key: 'rds-12-1',
  code: 'RDS 12.1',
  title: 'The first five minutes of a Redis incident',
  sub: 'Triage block · Four questions in order · Symptom to cause · Safe vs dangerous moves',
};

/* SVG 1 (Slide 3): Ẩn dụ cấp cứu — phân loại trước khi xử lý. */
const erTriage = () => `<svg viewBox="0 0 1110 290" width="1110" height="290" font-family="Arial">
  <defs>
    <marker id="erR" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#c0392b"/></marker>
    <marker id="erG" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#2f7d4f"/></marker>
  </defs>
  <rect x="8" y="54" width="256" height="182" rx="14" fill="#fff7ef" stroke="#e08a1e" stroke-width="3"/>
  <text x="136" y="98" text-anchor="middle" font-size="20" font-weight="800" fill="#b85a2b">The opening alert</text>
  <rect x="26" y="114" width="220" height="48" rx="10" fill="#fdf0ee" stroke="#c0392b" stroke-width="2"/>
  <text x="136" y="146" text-anchor="middle" font-size="23" font-weight="800" fill="#c0392b">“Redis is slow”</text>
  <text x="136" y="190" text-anchor="middle" font-size="17" fill="#555">Like “I feel awful”</text>
  <text x="136" y="214" text-anchor="middle" font-size="17" fill="#555">in an emergency room</text>

  <path d="M266,118 L348,72" stroke="#c0392b" stroke-width="3.5" marker-end="url(#erR)"/>
  <path d="M266,172 L348,214" stroke="#2f7d4f" stroke-width="3.5" marker-end="url(#erG)"/>

  <rect x="358" y="10" width="744" height="118" rx="12" fill="#fdf0ee" stroke="#c0392b" stroke-width="2.5"/>
  <text x="382" y="44" font-size="21" font-weight="800" fill="#a52a1d">✗ Guess or restart first (the 2-hour incident)</text>
  <text x="382" y="76" font-size="18" fill="#333">Treat the wrong organ, erase every monitor graph, and wait through a reload.</text>
  <text x="382" y="104" font-size="17" fill="#666">Alert clears for now — root cause is lost and comes back next week.</text>

  <rect x="358" y="152" width="744" height="128" rx="12" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="3"/>
  <text x="382" y="186" font-size="21" font-weight="800" fill="#1f6b40">✓ Check all 4 vitals in 20 s (the 5-minute incident)</text>
  <rect x="382" y="204" width="166" height="58" rx="9" fill="#fff" stroke="#2f7d4f" stroke-width="2"/>
  <text x="465" y="229" text-anchor="middle" font-size="17" font-weight="800" fill="#1f6b40">1. Pulse</text>
  <text x="465" y="252" text-anchor="middle" font-size="16" fill="#555">Is it alive?</text>
  <rect x="560" y="204" width="166" height="58" rx="9" fill="#fff" stroke="#e08a1e" stroke-width="2"/>
  <text x="643" y="229" text-anchor="middle" font-size="17" font-weight="800" fill="#b85a2b">2. Load</text>
  <text x="643" y="252" text-anchor="middle" font-size="16" fill="#555">Is it busy?</text>
  <rect x="738" y="204" width="166" height="58" rx="9" fill="#fff" stroke="#c0392b" stroke-width="2"/>
  <text x="821" y="229" text-anchor="middle" font-size="17" font-weight="800" fill="#a52a1d">3. Capacity</text>
  <text x="821" y="252" text-anchor="middle" font-size="16" fill="#555">Is it full?</text>
  <rect x="916" y="204" width="166" height="58" rx="9" fill="#fff" stroke="#336791" stroke-width="2"/>
  <text x="999" y="229" text-anchor="middle" font-size="17" font-weight="800" fill="#245077">4. Airway</text>
  <text x="999" y="252" text-anchor="middle" font-size="16" fill="#555">Connectable?</text>
</svg>`;

/* SVG 2 (Slide 4): Quy trình 4 câu hỏi theo đúng thứ tự. */
const triageOrder = () => {
  const cols = [
    { n: '1', t: 'Is it alive?', c1: 'PING', c2: 'INFO persistence', l1: 'PONG = answering', l2: '-LOADING = waiting', l3: 'Silence = OS / net', tag: 'Check first', m: '#2f7d4f', bg: '#f1f9f4' },
    { n: '2', t: 'Is it busy?', c1: '--latency -i 3', c2: 'SLOWLOG GET 5', l1: 'High lat + low ops:', l2: '1 slow command', l3: 'Low lat = not Redis', tag: 'Single thread', m: '#e08a1e', bg: '#fff7ef' },
    { n: '3', t: 'Is it full?', c1: 'INFO memory', c2: 'evicted_keys', l1: 'noeviction = writes', l2: 'fail, reads work', l3: 'allkeys-* = evicting', tag: 'Memory cap', m: '#c0392b', bg: '#fdf0ee' },
    { n: '4', t: 'Connectable?', c1: 'INFO clients', c2: 'rejected_connections', l1: 'rejected &gt; 0:', l2: 'connection leak', l3: 'blocked 20 → 0:', tag: 'Workers died', m: '#336791', bg: '#eef4fa' },
  ];
  const bw = 246, gap = 42;
  let s = `<svg viewBox="0 0 1110 295" width="1110" height="295" font-family="Arial">` +
    `<defs><marker id="toA" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#b85a2b"/></marker></defs>`;
  cols.forEach((it, i) => {
    const x = i * (bw + gap), cx = x + bw / 2;
    s += `<rect x="${x + 2}" y="26" width="${bw - 4}" height="260" rx="14" fill="${it.bg}" stroke="${it.m}" stroke-width="2.5"/>`;
    s += `<circle cx="${cx}" cy="26" r="22" fill="${it.m}" stroke="#fff" stroke-width="3"/>`;
    s += `<text x="${cx}" y="34" text-anchor="middle" font-size="22" font-weight="800" fill="#fff">${it.n}</text>`;
    s += `<text x="${cx}" y="76" text-anchor="middle" font-size="22" font-weight="800" fill="${it.m}">${it.t}</text>`;
    s += `<rect x="${x + 14}" y="90" width="${bw - 28}" height="52" rx="8" fill="#fff" stroke="${it.m}" stroke-width="1.5"/>`;
    s += `<text x="${cx}" y="112" text-anchor="middle" font-size="16" font-weight="700" fill="#262626" font-family="Menlo,monospace">${it.c1}</text>`;
    s += `<text x="${cx}" y="134" text-anchor="middle" font-size="16" fill="#555" font-family="Menlo,monospace">${it.c2}</text>`;
    s += `<text x="${cx}" y="174" text-anchor="middle" font-size="17" fill="#333">${it.l1}</text>`;
    s += `<text x="${cx}" y="200" text-anchor="middle" font-size="17" fill="#333">${it.l2}</text>`;
    s += `<text x="${cx}" y="226" text-anchor="middle" font-size="17" fill="#555">${it.l3}</text>`;
    s += `<text x="${cx}" y="264" text-anchor="middle" font-size="17" font-weight="800" fill="${it.m}">${it.tag}</text>`;
    if (i < 3) s += `<line x1="${x + bw + 2}" y1="154" x2="${x + bw + gap - 5}" y2="154" stroke="#b85a2b" stroke-width="3.5" marker-end="url(#toA)"/>`;
  });
  return s + '</svg>';
};

/* SVG 3 (Slide 7): Cây quyết định cho câu hỏi 1 — PING & -LOADING. */
const aliveTree = () => `<svg viewBox="0 0 1110 296" width="1110" height="296" font-family="Arial">
  <defs><marker id="alA" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#b85a2b"/></marker></defs>
  <rect x="8" y="98" width="234" height="100" rx="14" fill="#eef4fa" stroke="#336791" stroke-width="3"/>
  <text x="125" y="138" text-anchor="middle" font-size="20" font-weight="800" fill="#245077" font-family="Menlo,monospace">redis-cli PING</text>
  <text x="125" y="172" text-anchor="middle" font-size="18" fill="#555">Q1: Is it alive?</text>

  <path d="M244,126 L324,48" stroke="#b85a2b" stroke-width="3" marker-end="url(#alA)"/>
  <path d="M244,148 L324,148" stroke="#b85a2b" stroke-width="3" marker-end="url(#alA)"/>
  <path d="M244,170 L324,248" stroke="#b85a2b" stroke-width="3" marker-end="url(#alA)"/>

  <rect x="332" y="6" width="336" height="84" rx="12" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="3"/>
  <text x="500" y="38" text-anchor="middle" font-size="22" font-weight="800" fill="#1f6b40" font-family="Menlo,monospace">PONG</text>
  <text x="500" y="68" text-anchor="middle" font-size="17" fill="#555">Process is up and answering</text>
  <text x="694" y="38" font-size="20" font-weight="800" fill="#1f6b40">Healthy reply</text>
  <text x="694" y="66" font-size="18" fill="#555">Move straight to Q2 (--latency)</text>

  <rect x="332" y="106" width="336" height="84" rx="12" fill="#fff7ef" stroke="#e08a1e" stroke-width="3"/>
  <text x="500" y="138" text-anchor="middle" font-size="22" font-weight="800" fill="#b85a2b" font-family="Menlo,monospace">-LOADING</text>
  <text x="500" y="168" text-anchor="middle" font-size="17" fill="#555">Reading AOF / RDB after restart</text>
  <text x="694" y="138" font-size="20" font-weight="800" fill="#b85a2b">A wait — NOT an outage</text>
  <text x="694" y="166" font-size="18" fill="#555">Check INFO persistence (Lesson 9.4)</text>

  <rect x="332" y="206" width="336" height="84" rx="12" fill="#fdf0ee" stroke="#c0392b" stroke-width="3"/>
  <text x="500" y="238" text-anchor="middle" font-size="21" font-weight="800" fill="#a52a1d">No answer / timeout</text>
  <text x="500" y="268" text-anchor="middle" font-size="17" fill="#555">Server did not reply at all</text>
  <text x="694" y="238" font-size="20" font-weight="800" fill="#a52a1d">Different investigation</text>
  <text x="694" y="266" font-size="18" fill="#555">Check process, port, and firewall</text>
</svg>`;

/* SVG 4 (Slide 8): Ma trận 2×2 độ trễ × ops/giây. */
const latencyMatrix = () => `<svg viewBox="0 0 1110 348" width="1110" height="348" font-family="Arial">
  <defs><marker id="lmA" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#404040"/></marker></defs>
  <line x1="126" y1="296" x2="126" y2="16" stroke="#404040" stroke-width="3" marker-end="url(#lmA)"/>
  <line x1="126" y1="296" x2="1094" y2="296" stroke="#404040" stroke-width="3" marker-end="url(#lmA)"/>
  <text x="30" y="158" text-anchor="middle" font-size="19" font-weight="800" fill="#404040" transform="rotate(-90 30 158)">Latency (--latency)</text>
  <text x="112" y="88" text-anchor="end" font-size="18" font-weight="700" fill="#c0392b">High</text>
  <text x="112" y="232" text-anchor="end" font-size="18" font-weight="700" fill="#2f7d4f">Low</text>
  <text x="372" y="320" text-anchor="middle" font-size="17" font-weight="700" fill="#555">Low ops/s</text>
  <text x="854" y="320" text-anchor="middle" font-size="17" font-weight="700" fill="#555">High ops/s</text>
  <text x="614" y="344" text-anchor="middle" font-size="18" font-weight="800" fill="#404040">Throughput (instantaneous_ops_per_sec) →</text>

  <rect x="142" y="16" width="460" height="128" rx="12" fill="#fdf0ee" stroke="#c0392b" stroke-width="3"/>
  <text x="372" y="48" text-anchor="middle" font-size="21" font-weight="800" fill="#a52a1d">ONE BLOCKING COMMAND</text>
  <text x="372" y="80" text-anchor="middle" font-size="18" fill="#333">One O(N) command blocks the single thread</text>
  <text x="372" y="114" text-anchor="middle" font-size="17" font-weight="700" fill="#c0392b" font-family="Menlo,monospace">Next: SLOWLOG GET 5 (cmd + client IP)</text>

  <rect x="624" y="16" width="460" height="128" rx="12" fill="#fff7ef" stroke="#e08a1e" stroke-width="3"/>
  <text x="854" y="48" text-anchor="middle" font-size="21" font-weight="800" fill="#b85a2b">GENUINE LOAD OR HOT KEY</text>
  <text x="854" y="80" text-anchor="middle" font-size="18" fill="#333">Redis is saturated by real traffic or one key</text>
  <text x="854" y="114" text-anchor="middle" font-size="17" font-weight="700" fill="#b85a2b" font-family="Menlo,monospace">Next: INFO commandstats &amp; --hotkeys</text>

  <rect x="142" y="160" width="942" height="122" rx="12" fill="#eef4fa" stroke="#336791" stroke-width="3"/>
  <text x="613" y="198" text-anchor="middle" font-size="22" font-weight="800" fill="#245077">LOW LATENCY → THE PROBLEM IS NOT REDIS</text>
  <text x="613" y="232" text-anchor="middle" font-size="19" fill="#333">If the app is slow while Redis answers fast, stop blaming Redis.</text>
  <text x="613" y="262" text-anchor="middle" font-size="18" font-weight="700" fill="#245077">Inspect your service, connection pool, network, or Sentinel failover.</text>
</svg>`;

/* SVG 5 (Slide 9): Thước đo bộ nhớ theo đúng số liệu từ khối phân loại thật. */
const memGauge = () => `<svg viewBox="0 0 1110 186" width="1110" height="186" font-family="Arial">
  <text x="182" y="60" text-anchor="end" font-size="19" font-weight="800" fill="#262626">Redis RAM</text>
  <rect x="196" y="30" width="680" height="44" rx="8" fill="#f3f3f3" stroke="#404040" stroke-width="2"/>
  <rect x="198" y="32" width="664" height="40" rx="6" fill="#c0392b" opacity=".82"/>
  <text x="530" y="59" text-anchor="middle" font-size="19" font-weight="800" fill="#fff" font-family="Menlo,monospace">used_memory_human: 3.91G (97.8%)</text>
  <text x="894" y="48" font-size="18" font-weight="800" fill="#c0392b">maxmemory: 4.00G</text>
  <text x="894" y="71" font-size="17" fill="#555" font-family="Menlo,monospace">evicted_keys: 0</text>

  <text x="182" y="124" text-anchor="end" font-size="19" font-weight="800" fill="#245077">OS RSS</text>
  <rect x="196" y="96" width="700" height="40" rx="7" fill="#336791" opacity=".8"/>
  <text x="546" y="123" text-anchor="middle" font-size="18" font-weight="700" fill="#fff" font-family="Menlo,monospace">used_memory_rss_human: 4.12G</text>
  <text x="912" y="123" font-size="18" font-weight="800" fill="#1f6b40">ratio: 1.05 (healthy)</text>

  <line x1="876" y1="18" x2="876" y2="146" stroke="#c0392b" stroke-width="3" stroke-dasharray="6 4"/>
  <text x="876" y="14" text-anchor="middle" font-size="16" font-weight="800" fill="#c0392b">4.00G cap</text>
  <text x="555" y="176" text-anchor="middle" font-size="17" fill="#555">Real paste: 3.91G / 4.00G with evicted_keys:0 → at cap on noeviction, so writes are failing.</text>
</svg>`;

/* SVG 6 (Slide 10): Đồng hồ kết nối & nhịp tim worker. */
const clientMeter = () => `<svg viewBox="0 0 1110 248" width="1110" height="248" font-family="Arial">
  <defs><marker id="cmA" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#c0392b"/></marker></defs>
  <rect x="8" y="8" width="632" height="232" rx="14" fill="#fdf0ee" stroke="#c0392b" stroke-width="2.5"/>
  <text x="324" y="44" text-anchor="middle" font-size="21" font-weight="800" fill="#a52a1d">Socket ceiling: connected_clients vs maxclients</text>
  <rect x="38" y="68" width="572" height="46" rx="8" fill="#fff" stroke="#c0392b" stroke-width="2"/>
  <rect x="40" y="70" width="566" height="42" rx="6" fill="#c0392b" opacity=".82"/>
  <text x="324" y="98" text-anchor="middle" font-size="20" font-weight="800" fill="#fff" font-family="Menlo,monospace">9982 / 10000 (99.8% full)</text>
  <rect x="114" y="138" width="420" height="46" rx="9" fill="#c0392b"/>
  <text x="324" y="168" text-anchor="middle" font-size="20" font-weight="800" fill="#fff" font-family="Menlo,monospace">rejected_connections: 8842</text>
  <text x="324" y="218" text-anchor="middle" font-size="18" fill="#555">Unambiguous: usually a connection leak, not growth</text>

  <rect x="668" y="8" width="434" height="232" rx="14" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <text x="885" y="44" text-anchor="middle" font-size="21" font-weight="800" fill="#245077">Worker signal: blocked_clients</text>
  <rect x="700" y="68" width="152" height="68" rx="10" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="776" y="102" text-anchor="middle" font-size="26" font-weight="800" fill="#1f6b40">20</text>
  <text x="776" y="126" text-anchor="middle" font-size="16" fill="#555">normal</text>
  <line x1="858" y1="102" x2="910" y2="102" stroke="#c0392b" stroke-width="3.5" marker-end="url(#cmA)"/>
  <rect x="918" y="68" width="152" height="68" rx="10" fill="#fdf0ee" stroke="#c0392b" stroke-width="2.5"/>
  <text x="994" y="102" text-anchor="middle" font-size="26" font-weight="800" fill="#c0392b">0</text>
  <text x="994" y="126" text-anchor="middle" font-size="16" fill="#a52a1d">now!</text>
  <text x="885" y="176" text-anchor="middle" font-size="19" font-weight="800" fill="#245077">Dropping to 0 ≠ “all clear”</text>
  <text x="885" y="204" text-anchor="middle" font-size="17" fill="#555">Your queue workers died</text>
  <text x="885" y="226" text-anchor="middle" font-size="16" fill="#666">(Lesson 4.1)</text>
</svg>`;

/* SVG 7 (Slide 15): Ba thiệt hại khi khởi động lại Redis trước tiên. */
const restartCascade = () => `<svg viewBox="0 0 1110 330" width="1110" height="330" font-family="Arial">
  <defs><marker id="rcA" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#c0392b"/></marker></defs>
  <rect x="8" y="94" width="252" height="142" rx="14" fill="#fdf0ee" stroke="#c0392b" stroke-width="3.5"/>
  <text x="134" y="138" text-anchor="middle" font-size="20" font-weight="800" fill="#a52a1d">Reflex move:</text>
  <text x="134" y="172" text-anchor="middle" font-size="25" font-weight="800" fill="#c0392b">Restart Redis</text>
  <text x="134" y="208" text-anchor="middle" font-size="17" fill="#555">“usually appears to work”</text>

  <path d="M262,134 L334,54" stroke="#c0392b" stroke-width="3.5" marker-end="url(#rcA)"/>
  <path d="M262,165 L334,165" stroke="#c0392b" stroke-width="3.5" marker-end="url(#rcA)"/>
  <path d="M262,196 L334,276" stroke="#c0392b" stroke-width="3.5" marker-end="url(#rcA)"/>

  <rect x="344" y="6" width="758" height="94" rx="12" fill="#fff" stroke="#c0392b" stroke-width="2.5"/>
  <rect x="344" y="6" width="12" height="94" rx="4" fill="#c0392b"/>
  <text x="374" y="36" font-size="21" font-weight="800" fill="#a52a1d">1. You lose the evidence</text>
  <text x="374" y="63" font-size="17" fill="#333">SLOWLOG, LATENCY, CLIENT LIST &amp; all INFO counters reset to zero.</text>
  <text x="374" y="86" font-size="17" fill="#666">The cause is now unknowable — and the incident returns next week.</text>

  <rect x="344" y="118" width="758" height="94" rx="12" fill="#fff" stroke="#e08a1e" stroke-width="2.5"/>
  <rect x="344" y="118" width="12" height="94" rx="4" fill="#e08a1e"/>
  <text x="374" y="148" font-size="21" font-weight="800" fill="#b85a2b">2. You may lose data (or config)</text>
  <text x="374" y="175" font-size="17" fill="#333">Writes since last RDB, or up to 1 s on AOF everysec, are lost.</text>
  <text x="374" y="198" font-size="17" fill="#666">CONFIG SET appendonly without CONFIG REWRITE vanishes (Lesson 10.1).</text>

  <rect x="344" y="230" width="758" height="94" rx="12" fill="#fff" stroke="#c0392b" stroke-width="2.5"/>
  <rect x="344" y="230" width="12" height="94" rx="4" fill="#c0392b"/>
  <text x="374" y="260" font-size="21" font-weight="800" fill="#a52a1d">3. Partial outage → full outage</text>
  <text x="374" y="287" font-size="17" fill="#333">Loading a large AOF took 9 s (L9.4) — answering -LOADING to all.</text>
  <text x="374" y="310" font-size="17" fill="#666">A reconnect stampede pushes full recovery well past those 9 seconds.</text>
</svg>`;

/* Đầu ra thật từ bài web (cắt gọn các dòng trạng thái ok bằng … để giữ ≤ 16 dòng; đổi tab slowlog thành 2 khoảng trắng). */
const REAL_OUT = `PONG
min: 0, max: 214, avg: 12.41 (2913 samples)
connected_clients:9982
blocked_clients:0
maxclients:10000
used_memory_human:3.91G
used_memory_rss_human:4.12G
maxmemory_human:4.00G
mem_fragmentation_ratio:1.05
instantaneous_ops_per_sec:1841
rejected_connections:8842
evicted_keys:0
…
1  1755949214  214882  KEYS session:*  10.1.4.22:53114
…`;

export const slides = lamDeck({ chuong: 'Chapter 12 — Diagnosing Redis', bai: '12.1' }, [
  {
    cover: true,
    t: 'The first five minutes<br>of a Redis incident',
    sub: 'One triage paste · Four questions in order ·<br>Symptom to cause · What never to run.',
  },

  {
    t: 'What you will get from this lesson',
    body: icards([
      [iconSvg('<rect x="8" y="2" width="8" height="4" rx="1"/><path d="M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2"/><path d="M9 12h6M9 16h6"/>', '#336791'),
        'One triage paste', 'Four read-only command groups run together in 20 seconds before chasing any single symptom.'],
      [iconSvg('<path d="M9 6h11M9 12h11M9 18h11"/><path d="M4 6l1 1 2-2M4 12l1 1 2-2M4 18l1 1 2-2"/>', '#2f7d4f'),
        'Four questions in order', 'Alive → busy → full → connectable: a fixed order so you never debug the wrong layer.'],
      [iconSvg('<polyline points="22 12 18 12 15 21 9 3 6 12 2 12"/>', '#e08a1e'),
        'Symptom-to-cause map', 'Distinguish O(N) blockers, hot keys, write errors (OOM, MISCONF, NOREPLICAS), forks and client bugs.'],
      [iconSvg('<path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/><path d="M12 8v4M12 16h.01"/>', '#c0392b'),
        'Safe vs dangerous moves', 'Commands never to run on a struggling instance — and why restarting first costs you three ways.'],
    ], 2, { fs: 20 }) +
    box('The core difference', 'Every Redis incident starts with the same sentence: <b>“Redis is slow.”</b> That sentence fits a dozen unrelated causes — having an order to check them turns a <b>two-hour</b> incident into a <b>five-minute</b> one.', 'lam'),
  },

  {
    t: 'Everyday example first: ER triage before treatment',
    body: `${erTriage()}
<p style="font-size:22px;margin:0">In an emergency room, doctors check <b>all four vitals first</b> before prescribing anything. Redis triage works the same way.</p>
${two(
  box('Why triage works', 'One 20-second sweep routinely uncovers <b>two or three</b> independent problems happening at once.', 'xanh'),
  box('Why guessing fails', 'Chasing the first clue — or restarting blind — hides the real cause until it fires again next week.', 'do2')
)}`,
  },

  {
    t: 'The four questions, in order',
    body: `${triageOrder()}
${box('Order matters', 'There is no point profiling slow commands if Redis is still <b>loading</b> its AOF after a restart, or blaming RAM when clients cannot open a socket. Walk <b>1 → 2 → 3 → 4</b> every time.', 'lam')}
<p class="nho" style="margin:0">Each question maps directly to one section of the triage paste on the next slide.</p>`,
  },

  {
    t: 'The triage block: four commands, one paste',
    body: `${redisCli(`redis-cli PING
redis-cli --latency -i 3
redis-cli INFO clients | grep -E "connected_clients|blocked_clients|maxclients"
redis-cli INFO memory  | grep -E \\
  "used_memory_human|used_memory_rss_human|maxmemory_human|mem_fragmentation_ratio"
redis-cli INFO stats   | grep -E \\
  "instantaneous_ops_per_sec|rejected_connections|evicted_keys|keyspace_misses"
redis-cli INFO persistence | grep -E \\
  "rdb_last_bgsave_status|aof_last_write_status|loading:"
redis-cli SLOWLOG GET 5 | paste - - - - - -
redis-cli INFO replication | head -4`)}
${two(
  box('20 seconds, completely safe', 'Every line above is read-only. Run the <b>whole block</b> and paste all output before touching anything.', 'xanh'),
  box('Why one paste?', 'Stopping at the first anomaly hides independent failures happening on the same server.', '')
)}`,
  },

  {
    t: 'Real triage output: one paste, three findings',
    body: two(
      cot(
        term(REAL_OUT, { sm: true, hl: [2, 3, 5, 6, 8, 11, 12, 14] }),
        cap('Omitted healthy lines (…): persistence ok (loading:0) &amp; replication online (1 replica, lag=0).')
      ),
      cot(
        box('1 · Connections exhausted', `${c('9982')} / ${c('10000')} clients with ${c('rejected_connections:8842')} (Lesson 10.5).`, 'do2'),
        box('2 · Memory at cap', `${c('3.91G')} / ${c('4.00G')} with ${c('evicted_keys:0')} → ${c('noeviction')}, writes are erroring (Lesson 9.2).`, ''),
        box('3 · Blocking command', `${c('KEYS session:*')} from ${c('10.1.4.22')} blocked Redis for <b>215 ms</b> (Lesson 2.3).`, 'lam'),
        `<p class="nho" style="margin:0"><b>Three independent findings</b> in one paste — why you run the whole block first.</p>`
      ),
      'r64'
    ),
  },

  {
    t: 'Q1 — Is it alive? PING and -LOADING',
    body: `${aliveTree()}
${two(
  box('-LOADING is a wait, not an outage', `After a restart Redis reads its AOF or RDB into RAM. Use ${c('INFO persistence | grep loading')} to check how far along it is (Lesson 9.4).`, ''),
  box('No reply at all?', 'Stop running Redis commands and switch to OS &amp; network triage: verify the process, listening port, and firewall rules.', 'do2')
)}`,
  },

  {
    t: 'Q2 — Is it busy? Latency vs ops/sec',
    body: `${latencyMatrix()}
${box('The single-thread signature', `Redis runs commands on one main thread (Lesson 1.1). One slow command stalls every client behind it — latency spikes while ${c('instantaneous_ops_per_sec')} drops. <b>Low latency</b> means look at your own service.`, 'lam')}`,
  },

  {
    t: 'Q3 — Is it full? Memory, eviction & fragmentation',
    body: `${memGauge()}
${bang(
  ['Policy / metric', 'What you see in INFO', 'Impact in production'],
  [
    [c('noeviction'), `${c('used_memory ≈ maxmemory')}, ${c('evicted_keys:0')}`, 'Writes fail (<b>OOM</b>), reads still work — the confusing half-outage'],
    [c('allkeys-*'), `${c('evicted_keys')} climbing steadily`, 'Keys deleted to make room — may silently wipe non-cache data (L9.2)'],
    [c('mem_fragmentation_ratio'), `${c('used_memory_rss / used_memory')} (${c('1.05')} here)`, 'Near 1.05 is healthy; high wastes RAM, &lt; 1.0 signals OS swapping'],
  ],
  { crit: true, co: 19 }
)}`,
  },

  {
    t: 'Q4 — Can anything connect? Clients & workers',
    body: `${clientMeter()}
${two(
  box('rejected_connections &gt; 0', `Unambiguous: something is opening more sockets than ${c('maxclients')} allows — almost always a <b>connection leak</b> rather than organic growth (Lesson 10.5).`, 'do2'),
  box('blocked_clients drops to 0', `When 20 workers normally wait on blocking queue reads and ${c('blocked_clients')} falls to 0, your <b>workers died</b> (Lesson 4.1).`, 'lam')
)}`,
  },

  {
    t: 'Writes failing, reads fine: read the error text',
    body: icards([
      [iconSvg('<rect x="4" y="4" width="16" height="16" rx="2"/><rect x="9" y="9" width="6" height="6"/><path d="M9 1v3M15 1v3M9 20v3M15 20v3M1 9h3M1 15h3M20 9h3M20 15h3"/>', '#c0392b'),
        'OOM', `Hit ${c('maxmemory')} with ${c('noeviction')}. Writes rejected to protect RAM (Lesson 9.2).`],
      [iconSvg('<ellipse cx="12" cy="5" rx="9" ry="3"/><path d="M3 5v14c0 1.66 4 3 9 3s9-1.34 9-3V5"/><path d="M3 12c0 1.66 4 3 9 3s9-1.34 9-3"/>', '#e08a1e'),
        'MISCONF', `Background RDB/AOF save is failing. Check disk space &amp; permissions (Lesson 9.3).`],
      [iconSvg('<rect x="2" y="3" width="20" height="7" rx="2"/><rect x="2" y="14" width="20" height="7" rx="2"/><circle cx="6" cy="6.5" r="1"/><circle cx="6" cy="17.5" r="1"/>', '#336791'),
        'NOREPLICAS', `${c('min-replicas-to-write')} is unsatisfied. Primary halts writes (Lesson 11.2).`],
    ], 3, { fs: 18 }) +
    bang(
      ['Error prefix', 'Check in triage output', 'What failed'],
      [
        [`<b class="do">OOM</b>`, `${c('used_memory_human')} vs ${c('maxmemory_human')}, ${c('evicted_keys')}`, 'Memory limit reached under noeviction'],
        [`<b style="color:#b85a2b">MISCONF</b>`, `${c('rdb_last_bgsave_status')}, ${c('aof_last_write_status')}`, 'Persistence write to disk failing'],
        [`<b class="lam">NOREPLICAS</b>`, `${c('connected_slaves')}, ${c('slave0:...lag=')}`, 'Not enough healthy replicas connected'],
      ],
      { crit: true, co: 19 }
    ) +
    box('Rule', 'All three produce “writes fail, reads work” — <b>the error text itself is the diagnosis</b>.', 'xanh'),
  },

  {
    t: 'Symptom to cause (1/2): CPU, hot keys & forks',
    body: bang(
      ['Symptom', 'Likely cause', 'Next command & fix'],
      [
        ['Latency high, <b>ops/s low</b>, slowlog full', `One <b>O(N)</b> command: ${c('KEYS')}, ${c('SMEMBERS')}, ${c('HGETALL')}, ${c('LRANGE 0 -1')}, exact ${c('XTRIM')}, or a Lua loop`, `${c('SLOWLOG')} names command + client IP → fix that caller (Lessons 6.5, 7.3)`],
        ['Latency high, <b>ops/s also high</b>', 'Genuine load, or a single <b>hot key</b>', `${c('INFO commandstats')} (${c('usec_per_call')}) &amp; ${c('--hotkeys')} (LFU); cache upstream or split the key`],
        ['Intermittent <b>multi-second stalls</b>', 'A background <b>fork</b> (BGSAVE / AOF rewrite)', `Correlate ${c('rdb_last_bgsave_time_sec')}, ${c('latest_fork_usec')}, ${c('LATENCY LATEST')}; tens of ms/GB → THP is on (L9.3)`],
      ],
      { crit: true, co: 19 }
    ) +
    box('Why sharding will not fix a hot key', 'One key always hashes to one shard (Lesson 11.4). Adding more nodes still sends 100% of that key’s requests to a single thread — cache upstream or split the key instead.', 'lam'),
  },

  {
    t: 'Symptom to cause (2/2): when Redis looks healthy',
    body: hub(['Redis looks', 'healthy'], [
      { t: 'Connection leak', s: 'sockets opened, never closed', mau: '#c0392b' },
      { t: 'Pool exhausted upstream', s: 'app pool full before Redis', mau: '#e08a1e' },
      { t: 'Stale Sentinel target', s: 'clients missed failover (L11.3)', mau: '#336791' },
      { t: 'Blocking command', s: 'holds the only connection (L1.5)', mau: '#2f7d4f' },
    ], { h: 375, bw: 330, bh: 70, fs: 20 }) +
    redisCli(`redis-cli CLIENT LIST | awk '{print $2, $4}' | sort | uniq -c | sort -rn | head`, { sm: true }) +
    cap('Next step when Redis metrics are green but the app is broken: group CLIENT LIST by addr and name.'),
  },

  {
    t: 'What NOT to run vs what IS safe on production',
    body: `<p style="font-size:21px;margin:0">When an instance is already struggling, the wrong diagnostic command can push it over the edge.</p>` +
    vsd(
      redisCli(`redis-cli KEYS '*'        # blocks everything
redis-cli MONITOR         # kills throughput
redis-cli DEBUG SEGFAULT  # yes, it exists. no
redis-cli FLUSHALL        # "clear & see" — no!
redis-cli CONFIG SET maxmemory 0
# ↑ removes cap → invites the OS OOM killer`, { sm: true }),
      redisCli(`redis-cli --scan --pattern 'session:*' \\
  --count 100 | head
redis-cli --bigkeys
redis-cli --memkeys
redis-cli SLOWLOG GET 10
redis-cli LATENCY LATEST
redis-cli CLIENT LIST | awk '{print $2,$4}' \\
  | sort | uniq -c | sort -rn | head`, { sm: true }),
      '✗ Never on a struggling instance',
      '✓ Safe on production, all of them'
    ) +
    box('Watch out for MONITOR &amp; FLUSHALL', `${c('MONITOR')} streams every command and costs real throughput. ${c('FLUSHALL')} wipes non-cache data and triggers a database stampede.`, 'do2'),
  },

  {
    t: 'Pitfall: restarting Redis as the first move',
    body: `${restartCascade()}
${box('Do this instead', 'Run the triage block first — it takes <b>twenty seconds</b>, is entirely safe, and usually contains the answer. Restart only when you know what you are restarting <i>for</i>.', 'xanh')}`,
  },

  {
    t: 'Exercise: triage three real-shaped incidents',
    body: steps([
      `<b>Writes fail with ${c('MISCONF')}, reads still succeed.</b> Is ${c('maxmemory')} full, or what should you check first?`,
      `<b>Latency is high and ${c('instantaneous_ops_per_sec')} is low.</b> A teammate wants to run ${c('MONITOR')} and then restart Redis. Stop them — why not, and which <b>two safe commands</b> do you run instead?`,
      `<b>Right after a restart, every client gets ${c('-LOADING')}.</b> Is Redis down, and which ${c('INFO')} section shows progress?`,
    ]) +
    box('Solution', `<div style="display:flex;flex-direction:column;gap:6px">` +
      `<div><b>1)</b> Not memory — background save to disk is failing (L9.3); check disk space, permissions &amp; ${c('INFO persistence')}.</div>` +
      `<div><b>2)</b> ${c('MONITOR')} cuts throughput &amp; restart wipes ${c('SLOWLOG')}/counters; run ${c('SLOWLOG GET 10')} &amp; ${c('LATENCY LATEST')}.</div>` +
      `<div><b>3)</b> No — reading RDB/AOF into RAM; check ${c('INFO persistence | grep loading')} (L9.4).</div>` +
      `</div>`, 'xanh') +
    box('Key habit', 'Every answer comes from read-only output — diagnose first, restart only when you know why.', 'lam'),
  },

  {
    t: 'Check yourself',
    to: true,
    giua: true,
    body: `<ol>
<li>Why run the <b>whole triage block</b> first instead of chasing the first red flag?</li>
<li>How do ${c('--latency')} and ${c('instantaneous_ops_per_sec')} separate a blocker from real load?</li>
<li>Name the <b>three costs</b> of restarting Redis as your first move.</li>
</ol>
${box('Answers', `<div style="display:flex;flex-direction:column;gap:8px">` +
  `<div><b>1)</b> One paste routinely uncovers 2–3 independent findings you would miss by chasing the first red flag.</div>` +
  `<div><b>2)</b> High latency + <b>low</b> ops/s = one O(N) command; high + high = real load or a hot key.</div>` +
  `<div><b>3)</b> Loses evidence (${c('SLOWLOG')}/${c('INFO')}), risks data or unsaved config, and forces a full ${c('-LOADING')} reload.</div>` +
  `</div>`, 'xanh')}`,
  },

  {
    t: 'Summary',
    to: true,
    giua: true,
    body: `<ul>
<li>Run the <b>whole triage block</b> first — one paste holds 2–3 findings</li>
<li>Four questions in order: <b>alive → busy → full → connectable</b></li>
<li>High latency + <b>low</b> ops/s = 1 blocker; read ${c('OOM')}/${c('MISCONF')}/${c('NOREPLICAS')}</li>
<li><b>Never restart first</b> — loses evidence, risks data, forces reload</li>
<li>Docs: <b>Latency troubleshooting</b> &amp; <b>INFO</b> · Linked: <b>Node.js 12.6</b></li>
</ul>
${box('Practice', `Triage four real-shaped ${c('INFO')} incidents and spot evidence-destroying “fixes” on Code Lab — <b>cuongthai.com/code-lab</b>`, 'lam')}`,
  },
]);
