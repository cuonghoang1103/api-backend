/**
 * rds-11-3 — Redis · Chapter 11 · Lesson 11.3 "Sentinel: automatic failover" (slide EN, kiểu FU).
 * Nguồn: ngu-canh/bai-web.html (Chapter 11 · Lesson 11.3). Mọi lệnh và output lấy đúng từ bài web.
 */
import { lamDeck, redisCli, js, runRedis, bang, two, box, cards, icards, iconSvg, steps, flow, vsd, kw, c } from './_rds-chung.mjs';

export const deck = {
  key: 'rds-11-3',
  code: 'RDS 11.3',
  title: 'Sentinel: automatic failover',
  sub: 'monitoring · quorum vs majority · client discovery · rehearsal',
};

/* SVG 1: Ẩn dụ đời thường — bàn lễ tân / tổng đài chuyển hướng khách sang phòng mới. */
const switchboardSvg = () => `<svg viewBox="0 0 1110 285" width="1110" height="285" font-family="Arial">
  <defs>
    <marker id="arB" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#b85a2b"/></marker>
    <marker id="arG" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#2f7d4f"/></marker>
    <marker id="arR" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#c0392b"/></marker>
  </defs>
  <rect x="10" y="55" width="275" height="175" rx="14" fill="#fff7ef" stroke="#e08a1e" stroke-width="3"/>
  <text x="147" y="102" text-anchor="middle" font-size="22" font-weight="800" fill="#b85a2b">3 Receptionists</text>
  <text x="147" y="132" text-anchor="middle" font-size="18" fill="#555">= Redis Sentinels</text>
  <text x="147" y="168" text-anchor="middle" font-size="16" fill="#555">check rooms every second,</text>
  <text x="147" y="192" text-anchor="middle" font-size="16" fill="#555">promote backup &amp; direct guests</text>

  <rect x="385" y="18" width="320" height="105" rx="12" fill="#fdf0ee" stroke="#c0392b" stroke-width="3" stroke-dasharray="8 5"/>
  <text x="545" y="56" text-anchor="middle" font-size="21" font-weight="800" fill="#a52a1d">Room 101 · Old Primary</text>
  <text x="545" y="88" text-anchor="middle" font-size="17" font-weight="700" fill="#c0392b">✗ Unreachable (crashed)</text>

  <rect x="385" y="162" width="320" height="105" rx="12" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="3"/>
  <text x="545" y="200" text-anchor="middle" font-size="21" font-weight="800" fill="#1f6b40">Room 102 · New Primary</text>
  <text x="545" y="232" text-anchor="middle" font-size="17" font-weight="700" fill="#1f6b40">✓ Promoted backup desk</text>

  <rect x="815" y="55" width="285" height="175" rx="14" fill="#eef4fa" stroke="#336791" stroke-width="3"/>
  <text x="957" y="102" text-anchor="middle" font-size="22" font-weight="800" fill="#245077">Visitors (Clients)</text>
  <text x="957" y="132" text-anchor="middle" font-size="18" fill="#555">ask Reception first:</text>
  <text x="957" y="166" text-anchor="middle" font-size="17" font-weight="700" fill="#245077">“Where is the manager?”</text>
  <text x="957" y="196" text-anchor="middle" font-size="17" font-weight="700" fill="#1f6b40">→ sent to Room 102</text>

  <line x1="285" y1="100" x2="378" y2="75" stroke="#c0392b" stroke-width="3" marker-end="url(#arR)"/>
  <text x="322" y="65" text-anchor="middle" font-size="16" font-weight="700" fill="#c0392b">no reply</text>
  <line x1="285" y1="180" x2="378" y2="210" stroke="#2f7d4f" stroke-width="3" marker-end="url(#arG)"/>
  <text x="330" y="224" text-anchor="middle" font-size="16" font-weight="700" fill="#1f6b40">promote</text>

  <line x1="815" y1="142" x2="292" y2="142" stroke="#b85a2b" stroke-width="3" stroke-dasharray="6 4" marker-end="url(#arB)"/>
  <rect x="455" y="128" width="180" height="28" rx="6" fill="#fff" stroke="#e3c9ae" stroke-width="1.5"/>
  <text x="545" y="148" text-anchor="middle" font-size="16" font-weight="700" fill="#b85a2b">1 · ask Reception</text>

  <line x1="815" y1="205" x2="712" y2="215" stroke="#2f7d4f" stroke-width="3.5" marker-end="url(#arG)"/>
  <text x="764" y="238" text-anchor="middle" font-size="16" font-weight="700" fill="#1f6b40">2 · connect</text>
</svg>`;

/* SVG 2: Hình trạng 3 máy chủ — 3 Sentinel giám sát Primary + 2 Replica, Client hỏi Sentinel. */
const topologySvg = () => `<svg viewBox="0 0 1110 330" width="1110" height="330" font-family="Arial">
  <defs>
    <marker id="tB" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#b85a2b"/></marker>
    <marker id="tG" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#2f7d4f"/></marker>
    <marker id="tL" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#336791"/></marker>
  </defs>
  <!-- 3 host frames -->
  <rect x="300" y="6" width="245" height="296" rx="14" fill="#fafafa" stroke="#d5d5d5" stroke-width="2"/>
  <text x="422" y="30" text-anchor="middle" font-size="16" font-weight="700" fill="#666">Host 1 · 10.0.1.5</text>
  <rect x="575" y="6" width="245" height="296" rx="14" fill="#fafafa" stroke="#d5d5d5" stroke-width="2"/>
  <text x="697" y="30" text-anchor="middle" font-size="16" font-weight="700" fill="#666">Host 2 · 10.0.1.6</text>
  <rect x="850" y="6" width="245" height="296" rx="14" fill="#fafafa" stroke="#d5d5d5" stroke-width="2"/>
  <text x="972" y="30" text-anchor="middle" font-size="16" font-weight="700" fill="#666">Host 3 · 10.0.1.7</text>

  <!-- 3 Sentinels -->
  <rect x="320" y="46" width="205" height="72" rx="10" fill="#fff7ef" stroke="#e08a1e" stroke-width="2.5"/>
  <text x="422" y="76" text-anchor="middle" font-size="20" font-weight="800" fill="#b85a2b">Sentinel 1</text>
  <text x="422" y="102" text-anchor="middle" font-size="16" font-family="Menlo,monospace" fill="#555">port 26379</text>

  <rect x="595" y="46" width="205" height="72" rx="10" fill="#fff7ef" stroke="#e08a1e" stroke-width="2.5"/>
  <text x="697" y="76" text-anchor="middle" font-size="20" font-weight="800" fill="#b85a2b">Sentinel 2</text>
  <text x="697" y="102" text-anchor="middle" font-size="16" font-family="Menlo,monospace" fill="#555">port 26379</text>

  <rect x="870" y="46" width="205" height="72" rx="10" fill="#fff7ef" stroke="#e08a1e" stroke-width="2.5"/>
  <text x="972" y="76" text-anchor="middle" font-size="20" font-weight="800" fill="#b85a2b">Sentinel 3</text>
  <text x="972" y="102" text-anchor="middle" font-size="16" font-family="Menlo,monospace" fill="#555">port 26379</text>

  <!-- Sentinel gossip -->
  <line x1="525" y1="82" x2="595" y2="82" stroke="#e08a1e" stroke-width="2.5" stroke-dasharray="6 4"/>
  <line x1="800" y1="82" x2="870" y2="82" stroke="#e08a1e" stroke-width="2.5" stroke-dasharray="6 4"/>

  <!-- 3 Redis nodes -->
  <rect x="320" y="200" width="205" height="92" rx="10" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="3"/>
  <text x="422" y="232" text-anchor="middle" font-size="20" font-weight="800" fill="#1f6b40">Primary</text>
  <text x="422" y="258" text-anchor="middle" font-size="16" font-family="Menlo,monospace" fill="#333">10.0.1.5:6379</text>
  <text x="422" y="280" text-anchor="middle" font-size="16" fill="#555">reads + writes</text>

  <rect x="595" y="200" width="205" height="92" rx="10" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <text x="697" y="232" text-anchor="middle" font-size="20" font-weight="800" fill="#245077">Replica 1</text>
  <text x="697" y="258" text-anchor="middle" font-size="16" font-family="Menlo,monospace" fill="#333">10.0.1.6:6380</text>
  <text x="697" y="280" text-anchor="middle" font-size="16" fill="#555">auto-discovered</text>

  <rect x="870" y="200" width="205" height="92" rx="10" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <text x="972" y="232" text-anchor="middle" font-size="20" font-weight="800" fill="#245077">Replica 2</text>
  <text x="972" y="258" text-anchor="middle" font-size="16" font-family="Menlo,monospace" fill="#333">10.0.1.7:6381</text>
  <text x="972" y="280" text-anchor="middle" font-size="16" fill="#555">auto-discovered</text>

  <!-- Vertical PING lines + pill -->
  <line x1="422" y1="118" x2="422" y2="195" stroke="#b85a2b" stroke-width="2" stroke-dasharray="5 4" marker-end="url(#tB)"/>
  <line x1="697" y1="118" x2="697" y2="195" stroke="#b85a2b" stroke-width="2" stroke-dasharray="5 4" marker-end="url(#tB)"/>
  <line x1="972" y1="118" x2="972" y2="195" stroke="#b85a2b" stroke-width="2" stroke-dasharray="5 4" marker-end="url(#tB)"/>
  <rect x="520" y="143" width="355" height="32" rx="8" fill="#fff" stroke="#e3c9ae" stroke-width="1.5"/>
  <text x="697" y="165" text-anchor="middle" font-size="16" font-weight="700" fill="#b85a2b">PING every 1s · Pub/Sub discovery</text>

  <!-- Replication arrows -->
  <line x1="525" y1="246" x2="588" y2="246" stroke="#336791" stroke-width="3" marker-end="url(#tL)"/>
  <path d="M525,274 L558,274 L558,316 L835,316 L835,246 L863,246" fill="none" stroke="#336791" stroke-width="2.5" marker-end="url(#tL)"/>

  <!-- App Client on the left -->
  <rect x="10" y="95" width="205" height="145" rx="14" fill="#eef4fa" stroke="#336791" stroke-width="3"/>
  <text x="112" y="138" text-anchor="middle" font-size="22" font-weight="800" fill="#245077">App Client</text>
  <text x="112" y="168" text-anchor="middle" font-size="17" fill="#555">Sentinel-aware</text>
  <text x="112" y="198" text-anchor="middle" font-size="16" fill="#555">asks Sentinel,</text>
  <text x="112" y="220" text-anchor="middle" font-size="16" fill="#555">follows switch</text>

  <path d="M215,135 L258,135 L258,82 L313,82" fill="none" stroke="#b85a2b" stroke-width="3" marker-end="url(#tB)"/>
  <text x="260" y="68" text-anchor="middle" font-size="16" font-weight="700" fill="#b85a2b">1 · ask</text>
  <path d="M215,195 L258,195 L258,246 L313,246" fill="none" stroke="#2f7d4f" stroke-width="3.5" marker-end="url(#tG)"/>
  <text x="260" y="272" text-anchor="middle" font-size="16" font-weight="700" fill="#1f6b40">2 · R/W</text>
</svg>`;

/* SVG 3: Máy trạng thái SDOWN -> ODOWN -> Majority -> Failover. */
const sdownOdownSvg = () => `<svg viewBox="0 0 1110 250" width="1110" height="250" font-family="Arial">
  <defs><marker id="sdA" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#b85a2b"/></marker></defs>
  <rect x="12" y="22" width="236" height="128" rx="12" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="3"/>
  <text x="130" y="58" text-anchor="middle" font-size="21" font-weight="800" fill="#1f6b40">1 · Healthy</text>
  <text x="130" y="92" text-anchor="middle" font-size="17" fill="#444">PING every 1s</text>
  <text x="130" y="118" text-anchor="middle" font-size="17" fill="#555">primary replies PONG</text>

  <rect x="294" y="22" width="236" height="128" rx="12" fill="#fff7ef" stroke="#e08a1e" stroke-width="3"/>
  <text x="412" y="58" text-anchor="middle" font-size="21" font-weight="800" fill="#b85a2b">2 · SDOWN</text>
  <text x="412" y="92" text-anchor="middle" font-size="17" fill="#444">1 Sentinel gets no</text>
  <text x="412" y="118" text-anchor="middle" font-size="17" fill="#555">reply &gt; 5000 ms</text>

  <rect x="576" y="22" width="236" height="128" rx="12" fill="#fdf0ee" stroke="#c0392b" stroke-width="3"/>
  <text x="694" y="58" text-anchor="middle" font-size="21" font-weight="800" fill="#a52a1d">3 · ODOWN</text>
  <text x="694" y="92" text-anchor="middle" font-size="17" fill="#444">≥ quorum Sentinels</text>
  <text x="694" y="118" text-anchor="middle" font-size="17" fill="#555">agree primary is down</text>

  <rect x="858" y="22" width="240" height="128" rx="12" fill="#eef4fa" stroke="#336791" stroke-width="3"/>
  <text x="978" y="58" text-anchor="middle" font-size="21" font-weight="800" fill="#245077">4 · Failover</text>
  <text x="978" y="92" text-anchor="middle" font-size="17" fill="#444">majority authorizes</text>
  <text x="978" y="118" text-anchor="middle" font-size="17" fill="#555">leader → promotes</text>

  <line x1="250" y1="86" x2="288" y2="86" stroke="#b85a2b" stroke-width="3.5" marker-end="url(#sdA)"/>
  <line x1="532" y1="86" x2="570" y2="86" stroke="#b85a2b" stroke-width="3.5" marker-end="url(#sdA)"/>
  <line x1="814" y1="86" x2="852" y2="86" stroke="#b85a2b" stroke-width="3.5" marker-end="url(#sdA)"/>

  <rect x="12" y="178" width="518" height="52" rx="10" fill="#f7f7f7" stroke="#cccccc" stroke-width="2"/>
  <text x="271" y="210" text-anchor="middle" font-size="18" font-weight="700" fill="#555">Private opinion — triggers no failover on its own</text>

  <rect x="576" y="178" width="236" height="52" rx="10" fill="#fdf0ee" stroke="#c0392b" stroke-width="2"/>
  <text x="694" y="210" text-anchor="middle" font-size="18" font-weight="800" fill="#a52a1d">QUORUM = detect</text>

  <rect x="858" y="178" width="240" height="52" rx="10" fill="#eef4fa" stroke="#336791" stroke-width="2"/>
  <text x="978" y="210" text-anchor="middle" font-size="18" font-weight="800" fill="#245077">MAJORITY = act</text>
</svg>`;

/* SVG 4: Chia cắt mạng (1 vs 2) — luật đa số chặn hai bản chính (split-brain). */
const partitionSvg = () => `<svg viewBox="0 0 1110 315" width="1110" height="315" font-family="Arial">
  <!-- Minority side -->
  <rect x="10" y="10" width="420" height="295" rx="14" fill="#fdf0ee" stroke="#c0392b" stroke-width="3"/>
  <text x="220" y="45" text-anchor="middle" font-size="22" font-weight="800" fill="#a52a1d">Minority side (1 of 3)</text>

  <rect x="40" y="68" width="360" height="142" rx="10" fill="#fff" stroke="#e3a59c" stroke-width="2"/>
  <text x="220" y="96" text-anchor="middle" font-size="17" font-weight="700" fill="#666">Host 1 · 10.0.1.5</text>
  <rect x="65" y="110" width="145" height="78" rx="8" fill="#fff7ef" stroke="#e08a1e" stroke-width="2"/>
  <text x="137" y="145" text-anchor="middle" font-size="18" font-weight="800" fill="#b85a2b">Sentinel 1</text>
  <text x="137" y="170" text-anchor="middle" font-size="16" fill="#555">isolated</text>
  <rect x="230" y="110" width="145" height="78" rx="8" fill="#fdf0ee" stroke="#c0392b" stroke-width="2"/>
  <text x="302" y="145" text-anchor="middle" font-size="18" font-weight="800" fill="#a52a1d">Old Primary</text>
  <text x="302" y="170" text-anchor="middle" font-size="16" fill="#555">cut off</text>

  <rect x="40" y="230" width="360" height="54" rx="10" fill="#c0392b"/>
  <text x="220" y="264" text-anchor="middle" font-size="18" font-weight="800" fill="#fff">✗ 1 &lt; majority (2) — cannot act</text>

  <!-- Network split divider -->
  <line x1="495" y1="14" x2="495" y2="300" stroke="#c0392b" stroke-width="4" stroke-dasharray="10 8"/>
  <rect x="442" y="122" width="106" height="68" rx="10" fill="#fff" stroke="#c0392b" stroke-width="2.5"/>
  <text x="495" y="150" text-anchor="middle" font-size="16" font-weight="800" fill="#c0392b">NETWORK</text>
  <text x="495" y="174" text-anchor="middle" font-size="16" font-weight="800" fill="#c0392b">SPLIT</text>

  <!-- Majority side -->
  <rect x="560" y="10" width="540" height="295" rx="14" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="3"/>
  <text x="830" y="45" text-anchor="middle" font-size="22" font-weight="800" fill="#1f6b40">Majority side (2 of 3)</text>

  <rect x="585" y="68" width="235" height="142" rx="10" fill="#fff" stroke="#9fd0b2" stroke-width="2"/>
  <text x="702" y="96" text-anchor="middle" font-size="17" font-weight="700" fill="#666">Host 2 · 10.0.1.6</text>
  <text x="702" y="132" text-anchor="middle" font-size="18" font-weight="800" fill="#b85a2b">Sentinel 2 (vote 1)</text>
  <rect x="605" y="148" width="195" height="46" rx="8" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="702" y="177" text-anchor="middle" font-size="17" font-weight="800" fill="#1f6b40">New Primary ✓</text>

  <rect x="840" y="68" width="235" height="142" rx="10" fill="#fff" stroke="#9fd0b2" stroke-width="2"/>
  <text x="957" y="96" text-anchor="middle" font-size="17" font-weight="700" fill="#666">Host 3 · 10.0.1.7</text>
  <text x="957" y="132" text-anchor="middle" font-size="18" font-weight="800" fill="#b85a2b">Sentinel 3 (vote 2)</text>
  <rect x="860" y="148" width="195" height="46" rx="8" fill="#eef4fa" stroke="#336791" stroke-width="2"/>
  <text x="957" y="177" text-anchor="middle" font-size="17" font-weight="700" fill="#245077">Replica → Host 2</text>

  <rect x="585" y="230" width="490" height="54" rx="10" fill="#2f7d4f"/>
  <text x="830" y="264" text-anchor="middle" font-size="18" font-weight="800" fill="#fff">✓ 2 ≥ majority (2) — elects leader &amp; promotes</text>
</svg>`;

/* SVG 5: 5 bước trong 10-30 giây chuyển đổi tự động. */
const failoverStepsSvg = () => {
  const st = [
    ['1 · ODOWN', '+sdown → +odown', 'quorum agrees', '#c0392b'],
    ['2 · Elect', 'majority votes', '1 leader chosen', '#b85a2b'],
    ['3 · Promote', '10.0.1.6:6380', 'REPLICAOF NO ONE', '#2f7d4f'],
    ['4 · Reconfig', '10.0.1.7 follows', 'parallel-syncs 1', '#336791'],
    ['5 · Broadcast', '+switch-master', 'clients reconnect', '#336791'],
  ];
  const bw = 196, gap = 28;
  let s = `<svg viewBox="0 0 1110 205" width="1110" height="205" font-family="Arial">` +
    `<defs><marker id="fsA" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#b85a2b"/></marker></defs>`;
  st.forEach(([h, l1, l2, m], i) => {
    const x = 10 + i * (bw + gap);
    s += `<rect x="${x}" y="14" width="${bw}" height="122" rx="11" fill="${m}14" stroke="${m}" stroke-width="2.5"/>`;
    s += `<text x="${x + bw / 2}" y="48" text-anchor="middle" font-size="19" font-weight="800" fill="${m}">${h}</text>`;
    s += `<text x="${x + bw / 2}" y="84" text-anchor="middle" font-size="16" font-weight="700" fill="#333">${l1}</text>`;
    s += `<text x="${x + bw / 2}" y="114" text-anchor="middle" font-size="16" fill="#555">${l2}</text>`;
    if (i < st.length - 1) {
      s += `<line x1="${x + bw + 2}" y1="75" x2="${x + bw + gap - 4}" y2="75" stroke="#b85a2b" stroke-width="3" marker-end="url(#fsA)"/>`;
    }
  });
  s += `<line x1="20" y1="164" x2="1090" y2="164" stroke="#bfbfbf" stroke-width="3"/>`;
  s += `<rect x="330" y="148" width="450" height="34" rx="8" fill="#fff7ef" stroke="#e08a1e" stroke-width="2"/>`;
  s += `<text x="555" y="171" text-anchor="middle" font-size="17" font-weight="800" fill="#b85a2b">Typically 10 to 30 seconds end to end</text>`;
  return s + '</svg>';
};

/* SVG 6: Cạm bẫy ghim cứng IP bản chính vs thư viện khách hiểu Sentinel. */
const pitfallSvg = () => `<svg viewBox="0 0 1110 232" width="1110" height="232" font-family="Arial">
  <defs>
    <marker id="pfR" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#c0392b"/></marker>
    <marker id="pfG" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#2f7d4f"/></marker>
    <marker id="pfB" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#b85a2b"/></marker>
  </defs>
  <!-- Left: hard-coded IP -->
  <rect x="8" y="8" width="536" height="216" rx="14" fill="#fdf0ee" stroke="#c0392b" stroke-width="3"/>
  <text x="276" y="40" text-anchor="middle" font-size="20" font-weight="800" fill="#a52a1d">✗ Hard-coded primary IP</text>

  <rect x="28" y="72" width="118" height="72" rx="10" fill="#fff" stroke="#336791" stroke-width="2.5"/>
  <text x="87" y="114" text-anchor="middle" font-size="19" font-weight="800" fill="#245077">App</text>

  <rect x="228" y="56" width="290" height="50" rx="9" fill="#fff" stroke="#c0392b" stroke-width="2.5" stroke-dasharray="6 4"/>
  <text x="373" y="87" text-anchor="middle" font-size="17" font-weight="800" fill="#c0392b">10.0.1.5:6379 · DEAD</text>

  <rect x="228" y="124" width="290" height="50" rx="9" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="373" y="155" text-anchor="middle" font-size="17" font-weight="700" fill="#1f6b40">10.0.1.6:6380 · NEW (idle!)</text>

  <line x1="148" y1="95" x2="220" y2="83" stroke="#c0392b" stroke-width="3.5" marker-end="url(#pfR)"/>
  <text x="184" y="75" text-anchor="middle" font-size="16" font-weight="800" fill="#c0392b">✗ fail</text>
  <text x="276" y="206" text-anchor="middle" font-size="17" font-weight="700" fill="#a52a1d">Failover succeeded · App has total outage</text>

  <!-- Right: Sentinel-aware -->
  <rect x="566" y="8" width="536" height="216" rx="14" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="3"/>
  <text x="834" y="40" text-anchor="middle" font-size="20" font-weight="800" fill="#1f6b40">✓ Sentinel-aware client</text>

  <rect x="586" y="72" width="118" height="72" rx="10" fill="#fff" stroke="#336791" stroke-width="2.5"/>
  <text x="645" y="114" text-anchor="middle" font-size="19" font-weight="800" fill="#245077">App</text>

  <rect x="795" y="56" width="286" height="50" rx="9" fill="#fff7ef" stroke="#e08a1e" stroke-width="2.5"/>
  <text x="938" y="87" text-anchor="middle" font-size="17" font-weight="800" fill="#b85a2b">Sentinels (+switch-master)</text>

  <rect x="795" y="124" width="286" height="50" rx="9" fill="#fff" stroke="#2f7d4f" stroke-width="3"/>
  <text x="938" y="155" text-anchor="middle" font-size="17" font-weight="800" fill="#1f6b40">10.0.1.6:6380 · NEW ✓</text>

  <line x1="792" y1="81" x2="710" y2="95" stroke="#b85a2b" stroke-width="3" stroke-dasharray="5 4" marker-end="url(#pfB)"/>
  <line x1="706" y1="126" x2="788" y2="148" stroke="#2f7d4f" stroke-width="3.5" marker-end="url(#pfG)"/>
  <text x="834" y="206" text-anchor="middle" font-size="17" font-weight="700" fill="#1f6b40">Client reconnects automatically in seconds</text>
</svg>`;

/* SVG 7: Kiến trúc production — hai bản API dùng chung Redis có Sentinel (bài liên kết API Design 12.4). */
const prodArchSvg = () => `<svg viewBox="0 0 1110 245" width="1110" height="245" font-family="Arial">
  <defs>
    <marker id="prA" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#336791"/></marker>
    <marker id="prG" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#2f7d4f"/></marker>
    <marker id="prO" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#b85a2b"/></marker>
  </defs>
  <rect x="10" y="72" width="155" height="100" rx="12" fill="#f7f7f7" stroke="#666" stroke-width="2.5"/>
  <text x="87" y="114" text-anchor="middle" font-size="19" font-weight="800" fill="#333">Traffic</text>
  <text x="87" y="142" text-anchor="middle" font-size="16" fill="#555">load balancer</text>

  <rect x="212" y="16" width="250" height="90" rx="12" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <text x="337" y="52" text-anchor="middle" font-size="19" font-weight="800" fill="#245077">API Instance 1</text>
  <text x="337" y="82" text-anchor="middle" font-size="16" fill="#555">rate limits · idempotency</text>

  <rect x="212" y="138" width="250" height="90" rx="12" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <text x="337" y="174" text-anchor="middle" font-size="19" font-weight="800" fill="#245077">API Instance 2</text>
  <text x="337" y="204" text-anchor="middle" font-size="16" fill="#555">ETags · tickets</text>

  <rect x="545" y="16" width="235" height="84" rx="12" fill="#fff7ef" stroke="#e08a1e" stroke-width="3"/>
  <text x="662" y="52" text-anchor="middle" font-size="19" font-weight="800" fill="#b85a2b">3 Sentinels</text>
  <text x="662" y="78" text-anchor="middle" font-size="16" fill="#555">watch &amp; guide clients</text>

  <rect x="545" y="138" width="235" height="90" rx="12" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="3"/>
  <text x="662" y="174" text-anchor="middle" font-size="19" font-weight="800" fill="#1f6b40">Redis Primary</text>
  <text x="662" y="204" text-anchor="middle" font-size="16" fill="#555">one shared truth</text>

  <rect x="855" y="16" width="245" height="90" rx="12" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <text x="977" y="52" text-anchor="middle" font-size="19" font-weight="800" fill="#245077">Replica 1</text>
  <text x="977" y="82" text-anchor="middle" font-size="16" fill="#555">standby for failover</text>

  <rect x="855" y="138" width="245" height="90" rx="12" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <text x="977" y="174" text-anchor="middle" font-size="19" font-weight="800" fill="#245077">Replica 2</text>
  <text x="977" y="204" text-anchor="middle" font-size="16" fill="#555">standby for failover</text>

  <line x1="167" y1="102" x2="206" y2="68" stroke="#336791" stroke-width="3" marker-end="url(#prA)"/>
  <line x1="167" y1="142" x2="206" y2="176" stroke="#336791" stroke-width="3" marker-end="url(#prA)"/>

  <line x1="464" y1="54" x2="538" y2="54" stroke="#b85a2b" stroke-width="2.5" stroke-dasharray="6 4" marker-end="url(#prO)"/>
  <line x1="464" y1="165" x2="538" y2="75" stroke="#b85a2b" stroke-width="2.5" stroke-dasharray="6 4" marker-end="url(#prO)"/>
  <line x1="464" y1="84" x2="538" y2="168" stroke="#2f7d4f" stroke-width="3" marker-end="url(#prG)"/>
  <line x1="464" y1="190" x2="538" y2="190" stroke="#2f7d4f" stroke-width="3" marker-end="url(#prG)"/>

  <line x1="662" y1="100" x2="662" y2="132" stroke="#b85a2b" stroke-width="2.5" stroke-dasharray="5 4" marker-end="url(#prO)"/>
  <line x1="782" y1="166" x2="848" y2="75" stroke="#336791" stroke-width="2.5" marker-end="url(#prA)"/>
  <line x1="782" y1="190" x2="848" y2="190" stroke="#336791" stroke-width="2.5" marker-end="url(#prA)"/>
</svg>`;

/* Icon SVG nét mảnh cho slide 4 (bốn nhiệm vụ của Sentinel). */
const icoEye = iconSvg('<path d="M2 12s3.5-6 10-6 10 6 10 6-3.5 6-10 6-10-6-10-6z"/><circle cx="12" cy="12" r="3"/>', '#336791', 42);
const icoBell = iconSvg('<path d="M18 8a6 6 0 0 0-12 0c0 7-3 9-3 9h18s-3-2-3-9"/><path d="M13.73 21a2 2 0 0 1-3.46 0"/>', '#e08a1e', 42);
const icoSwap = iconSvg('<path d="M7 16V4m0 0L3 8m4-4l4 4"/><path d="M17 8v12m0 0l4-4m-4 4l-4-4"/>', '#2f7d4f', 42);
const icoCompass = iconSvg('<circle cx="12" cy="12" r="9"/><polygon points="16.24 7.76 14.12 14.12 7.76 16.24 9.88 9.88 16.24 7.76"/>', '#b85a2b', 42);

export const slides = lamDeck({ chuong: 'Chapter 11 — Scaling', bai: '11.3' }, [
  /* 1. Bìa */
  {
    cover: true,
    t: 'Sentinel:<br>automatic failover',
    sub: 'Monitoring, quorum vs majority,<br>client discovery &amp; live rehearsal.',
  },

  /* 2. Mục tiêu bài */
  {
    t: 'What you will get from this lesson',
    to: true,
    giua: true,
    body: `
<ul>
<li>The <b>four jobs</b> of Redis Sentinel — and why the <b>fourth</b> makes failover work</li>
<li>How to set up ${c('sentinel.conf')} and verify readiness with ${c('SENTINEL ckquorum')}</li>
<li><b>SDOWN vs ODOWN</b>, and why <b>quorum ≠ majority</b> (3 hosts minimum)</li>
<li>Rehearsing a real failover on demand with ${c('SENTINEL failover')}</li>
<li>Connecting apps safely: Sentinel-aware clients, proxies, and why <b>DNS fails</b></li>
</ul>
<div style="display:flex;flex-wrap:wrap;gap:10px;font-size:20px">${kw('SDOWN', '1 Sentinel')}${kw('ODOWN', 'quorum agrees')}${kw('Majority', 'leader vote')}${kw('+switch-master', 'client event')}</div>
${box('Key idea', 'Sentinel watches your primary, promotes a replica, and <b>tells everyone about it</b>. Promoting a replica that nobody is talking to is a <b>successful failover and a total outage</b>.', 'lam')}`,
  },

  /* 3. Ví dụ đời thường trước, định nghĩa sau */
  {
    t: 'Everyday example first: the building switchboard',
    body: `
${switchboardSvg()}
<p style="font-size:23px;margin:0">When the manager’s office closes unexpectedly, promoting a deputy into Room 102 is only half the job. Someone must also sit at reception and tell every visitor <b>which room is active right now</b>.</p>
${two(
  box('Without reception', 'The backup manager takes over cleanly, while every visitor keeps knocking on locked Room 101.', 'do2'),
  box('With reception', 'Visitors ask the front desk first and are routed straight to Room 102 with no guesswork.', 'xanh'),
)}`,
  },

  /* 4. Định nghĩa + 4 nhiệm vụ */
  {
    t: 'Four jobs, and the fourth is the important one',
    body: `
<p style="font-size:22px;margin:0"><b>Sentinel</b> is a separate Redis process — the <b>same binary</b>, a different mode — watching your primary and guiding clients.</p>
${icards([
  [icoEye, '1 · Monitoring', 'Pings the primary, replicas and peer Sentinels every second. You configure <b>only the primary</b>; the rest of the topology is discovered.'],
  [icoBell, '2 · Notification', 'Publishes events to Pub/Sub channels (' + c('+sdown') + ', ' + c('+odown') + ', ' + c('+switch-master') + ') and can run an alert script on each.'],
  [icoSwap, '3 · Automatic failover', 'Elects a leader, picks the best replica, promotes it with ' + c('REPLICAOF NO ONE') + ', and reconfigures other replicas (~10–30 s).'],
  [icoCompass, '4 · Configuration provider', '<b>The part that matters.</b> Clients ask a Sentinel “where is ' + c('mymaster') + ' right now?” instead of using a fixed IP.'],
], 2, { fs: 19 })}
${box('Why job #4 is non-negotiable', 'Without a configuration provider, Sentinel promotes a healthy replica that zero clients connect to — a clean failover log and a total outage.', 'do2')}`,
  },

  /* 5. Sơ đồ hình trạng 3 máy */
  {
    t: 'Inside a three-Sentinel topology',
    body: `
${topologySvg()}
${two(
  box('Auto-discovered topology', 'Sentinels find replicas by asking the primary, and find each other over a Pub/Sub channel on monitored instances. Adding a replica requires <b>no Sentinel config</b>.', 'lam'),
  box('Three separate hosts', 'Run three Sentinels on <b>three separate hosts</b> so a single machine crash never wipes out your failover majority.', 'xanh'),
)}`,
  },

  /* 6. Cấu hình sentinel.conf + khởi động */
  {
    t: 'Setting up sentinel.conf',
    body: `
${redisCli(`# sentinel.conf — one per Sentinel, three Sentinels on three hosts
port 26379
sentinel monitor mymaster 10.0.1.5 6379 2
sentinel down-after-milliseconds mymaster 5000
sentinel failover-timeout mymaster 60000
sentinel parallel-syncs mymaster 1
sentinel auth-pass mymaster <the primary’s password>

# start it
redis-sentinel /etc/redis/sentinel.conf
# or: redis-server /etc/redis/sentinel.conf --sentinel`, { sm: true, hl: [3, 4, 6] })}
${bang(['Directive', 'Role in production'], [
  [c('monitor mymaster 10.0.1.5 6379 2'), 'Watch this primary; trailing <b>2</b> is the <b>quorum</b> needed for ODOWN'],
  [c('down-after-milliseconds 5000'), 'Patience before marking unreachable — 5 seconds is a common start'],
  [c('parallel-syncs 1'), 'Resync one replica at a time so others keep serving stale reads'],
  [c('auth-pass mymaster …'), 'Password Sentinel uses to talk to the primary and replicas'],
], { co: 18, crit: true })}`,
  },

  /* 7. Kiểm tra trạng thái & ckquorum (output thật) */
  {
    t: 'Verifying Sentinel status & ckquorum',
    body: `
${runRedis(`redis-cli -p 26379 SENTINEL master mymaster | paste - - | head -8
redis-cli -p 26379 SENTINEL get-master-addr-by-name mymaster
redis-cli -p 26379 SENTINEL ckquorum mymaster`, `name\tmymaster
ip\t10.0.1.5
port\t6379
runid\tc8f9d2e1a4b7063f5e8d9c2a1b4e7f60d3c8a9b2
flags\tmaster
num-slaves\t2
num-other-sentinels\t2
quorum\t2
1) "10.0.1.5"
2) "6379"
OK 3 usable Sentinels. Quorum and failover authorization can be reached`, { sm: true, hlOut: [6, 7, 11] })}
${box('Run SENTINEL ckquorum before you trust it', 'Run it after any topology change. <b>“OK 3 usable Sentinels”</b> is the sentence you want to have seen before the night you actually need failover.', 'xanh')}`,
  },

  /* 8. Những chi tiết vận hành dễ dính bẫy */
  {
    t: 'Four operational rules for Sentinel config',
    body: `
${bang(['Rule', 'How Sentinel behaves', 'What breaks if you ignore it'], [
  ['Config rewrites itself', 'Sentinel writes discovered peers and the <b>current primary</b> back into ' + c('sentinel.conf'), 'Overwriting the file on deploy points Sentinel at a primary demoted last week'],
  [c('down-after-ms'), 'Time with no reply before one Sentinel marks ' + c('SDOWN') + ' (default start: 5000 ms)', 'Too low → GC pause / blip triggers failover; too high → real outages last longer'],
  ['<span style="white-space:nowrap">' + c('parallel-syncs 1') + '</span>', 'Limits how many replicas resync from the new primary simultaneously', 'Too high → every replica enters ' + c('-LOADING') + ' together (Lesson 11.1)'],
  ['Primary-only seed', 'Replicas &amp; peers are learned automatically from the primary and Pub/Sub', 'No need to hand-edit Sentinel configs whenever you add a replica'],
], { co: 19, crit: true, hl: [0] })}
${box('Watch out for config management', 'Make sure ' + c('sentinel.conf') + ' is <b>writable</b> by the Sentinel process, and never let Ansible/Docker/Kubernetes template over it on every deploy.', 'do2')}`,
  },

  /* 9. SDOWN -> ODOWN -> Failover (sơ đồ trạng thái) */
  {
    t: 'Failure detection: SDOWN vs ODOWN',
    body: `
${sdownOdownSvg()}
${two(
  box('SDOWN — subjectively down', '<b>One Sentinel’s private opinion</b> — no reply for <span style="white-space:nowrap">' + c('down-after-milliseconds') + '</span>. Means nothing alone: the link between that one Sentinel and the primary may simply be broken.', ''),
  box('ODOWN — objectively down', 'At least <b>quorum</b> Sentinels report SDOWN. Sentinels ask each other, agree the primary is objectively down, and start a failover attempt.', 'lam'),
)}`,
  },

  /* 10. Quorum vs Majority — hai con số khác nhau */
  {
    t: 'Quorum and majority: two different numbers',
    body: `
${redisCli(`# The trailing 2 is the QUORUM: how many Sentinels must agree it is down
sentinel monitor mymaster 10.0.1.5 6379 2`, { sm: true, hl: [2] })}
${bang(['Property', 'Quorum', 'Majority'], [
  ['Job', 'Declare the primary <b>ODOWN</b> (start attempt)', '<b>Authorize a leader</b> to actually perform failover'],
  ['How it is set', 'Trailing number in ' + c('sentinel monitor'), 'Fixed by total Sentinel count: <b>more than half</b>'],
  ['3 Sentinels', 'Usually set to <b>2</b> (you control it)', 'Always <b>2 of 3</b>'],
  ['5 Sentinels', 'Usually set to <b>3</b> (you control it)', 'Always <b>3 of 5</b>'],
], { co: 19, crit: true })}
${box('The classic mistake', 'Setting ' + c('quorum 1') + ' on a 3-Sentinel set does <b>not</b> let one Sentinel fail over alone — it still needs a <b>majority (2 of 3)</b> to authorize a leader.', 'do2')}`,
  },

  /* 11. Chia cắt mạng & tại sao tối thiểu 3 máy */
  {
    t: 'Why majority protects you during a network split',
    body: `
${partitionSvg()}
${two(
  box('No split-brain promotion', 'A minority partition cannot authorize a leader, so two primaries cannot be promoted at the same time during a network split.', 'xanh'),
  box('Minimum real deployment', '<b>3 Sentinels on 3 separate hosts.</b> With 2 Sentinels, majority is 2 — losing a single host disables failover completely.', 'lam'),
)}`,
  },

  /* 12. Diễn tập failover với SENTINEL failover */
  {
    t: 'Rehearsing failover on demand',
    body: `
${runRedis(`# Force one, to rehearse — no failure required
redis-cli -p 26379 SENTINEL failover mymaster
sleep 12
redis-cli -p 26379 SENTINEL get-master-addr-by-name mymaster
redis-cli -p 26379 --timeout 3 PSUBSCRIBE '+switch-master' 2>/dev/null | tail -4`, `OK
1) "10.0.1.6"
2) "6380"
pmessage
+switch-master
mymaster 10.0.1.5 6379 10.0.1.6 6380`, { sm: true, hl: [2], hlOut: [2, 3, 6] })}
${two(
  box('Run it on purpose', c('SENTINEL failover') + ' runs a real failover immediately — no quorum vote needed because <b>you</b> are the authority. Practice in staging, then once in a quiet production window.', 'xanh'),
  box('Inside +switch-master', c('mymaster 10.0.1.5 6379 10.0.1.6 6380') + '<br>Pub/Sub payload clients watch: <b>old address</b> followed by <b>new address</b>.', 'lam'),
)}`,
  },

  /* 13. Chuyện gì xảy ra trong 10-30 giây + lệnh kiểm peers/replicas */
  {
    t: 'What happens during those 10–30 seconds',
    body: `
${failoverStepsSvg()}
${runRedis(`redis-cli -p 26379 SENTINEL sentinels mymaster | grep -c name
redis-cli -p 26379 SENTINEL replicas mymaster | paste - - | grep -E "^name|flags"`, `2
name\t10.0.1.6:6380
flags\tslave
name\t10.0.1.7:6381
flags\tslave`, { sm: true, hlOut: [2, 4] })}`,
  },

  /* 14. Phía thư viện khách (JavaScript thật + luồng 3 bước) */
  {
    t: 'The client half — which is not optional',
    body: `
${js(`// A Sentinel-aware client: give it the SENTINELS, not the primary
const client = createSentinel({
  name: 'mymaster',
  sentinelRootNodes: [
    { host: '10.0.1.5', port: 26379 },
    { host: '10.0.1.6', port: 26379 },
    { host: '10.0.1.7', port: 26379 },
  ],
  // the library asks Sentinel for the current primary, subscribes to
  // +switch-master, and reconnects itself when the address changes
});
await client.connect();`, { sm: true, hl: [2, 3, 4] })}
${flow([
  { t: '1 · Query Sentinel', s: 'get-master-addr-by-name', mau: '#336791' },
  { t: '2 · Subscribe', s: 'PSUBSCRIBE +switch-master', mau: '#e08a1e' },
  { t: '3 · Reconnect', s: 'follows new primary', mau: '#2f7d4f' },
], { h: 128, fs: 21 })}`,
  },

  /* 15. Cạm bẫy kinh điển: ghim cứng IP bản chính */
  {
    t: 'Pitfall: hard-coded primary IP defeats failover',
    body: `
${pitfallSvg()}
${vsd(
  `<p style="font-size:19px;margin:0">Point the app at <b>${c('10.0.1.5:6379')}</b> directly.</p>
<p style="font-size:18px;margin:6px 0 0">Sentinel promotes ${c('10.0.1.6:6380')}, reconfigures replicas, publishes ${c('+switch-master')} and logs success — while every client keeps hitting the dead machine.</p>`,
  `<p style="font-size:19px;margin:0">Give the app the <b>3 Sentinel addresses</b> (${c(':26379')}).</p>
<p style="font-size:18px;margin:6px 0 0">The client library queries Sentinel at startup, listens to <span style="white-space:nowrap">${c('+switch-master')}</span>, and reconnects to ${c('10.0.1.6:6380')} on its own.</p>`,
  '✗ Monitoring green, app DOWN',
  '✓ App follows the switch',
)}`,
  },

  /* 16. 3 cách kết nối client — và vì sao DNS thất bại */
  {
    t: 'Client discovery: two that work, one that fails',
    giua: true,
    body: `
<p style="font-size:22px;margin:0">There are <b>two supported ways</b> to route clients after a failover — and a popular third option that fails in production:</p>
${bang(['Approach', 'How it works', 'During failover', 'Verdict'], [
  ['Sentinel-aware client', 'Queries Sentinels for ' + c('mymaster') + ' and subscribes to ' + c('+switch-master'), 'Reconnects in seconds', '<span class="xanh">✓ Intended</span>'],
  ['Proxy following Sentinel', 'HAProxy check finds primary, or a virtual IP moved by a notification script', 'Clients keep one address; proxy/VIP moves', '<span class="xanh">✓ Supported</span>'],
  ['DNS (CNAME update)', 'Notification script rewrites a DNS record on switch', 'Resolver caches &amp; JVMs hold the old IP for <b>minutes</b>', '<span class="do">✗ Does not work</span>'],
], { co: 20, crit: true, hl: [2] })}
${box('Only one test proves it', 'Whichever supported option you choose, run ' + c('SENTINEL failover mymaster') + ' and watch your application — that is the only test that verifies client discovery.', 'lam')}`,
  },

  /* 17. Trong thực tế production (liên kết bài API Design 12.4) */
  {
    t: 'In production: removing a single point of failure',
    body: `
${prodArchSvg()}
${cards([
  ['🔗 Shared API state', 'Two API instances share one Redis for <b>rate limits, idempotency, ETags and tickets</b> (API Design 12.4) — Sentinel keeps that truth online.'],
  ['📝 Protect sentinel.conf', 'Keep ' + c('sentinel.conf') + ' writable and excluded from deploy templates so restarts never revert to an old primary.'],
  ['🧪 Rehearse before 3 a.m.', 'Run <span style="white-space:nowrap">' + c('SENTINEL ckquorum') + '</span> after changes and test <span style="white-space:nowrap">' + c('SENTINEL failover') + '</span> in a quiet window so the first real failover is familiar.'],
], 3)}`,
  },

  /* 18. Bài tập nhỏ + lời giải */
  {
    t: 'Exercise: majority math & a network partition',
    body: `
<p style="font-size:21px;margin:0"><b>1.</b> Compute the <b>majority</b> and <b>max Sentinel host failures tolerated</b> for four counts:</p>
${bang(['Total Sentinels (N)', 'Majority needed', 'Max Sentinel host failures tolerated', 'Note'], [
  ['2', '?', '?', 'Can it survive 1 host crash?'],
  ['3', '?', '?', 'Minimum real deployment'],
  ['4', '?', '?', 'Compare with N = 3'],
  ['5', '?', '?', 'Higher resilience'],
], { co: 18, crit: true })}
<p style="font-size:20px;margin:0"><b>2.</b> A 3-Sentinel set uses ${c('quorum 1')}. Host 1 (S1 + Primary) splits from Hosts 2 &amp; 3 — which side can promote?</p>
${box('Answers', '1) <b>N=2</b>: majority 2, tolerates <b>0</b> failures · <b>N=3</b>: majority 2, tolerates <b>1</b> · <b>N=4</b>: majority 3, tolerates <b>1</b> (no better than 3!) · <b>N=5</b>: majority 3, tolerates <b>2</b>.<br>2) Sentinel 1 is alone (1 &lt; majority 2) so it <b>cannot act</b> even with ' + c('quorum 1') + '. Hosts 2 &amp; 3 hold 2 of 3 → they elect a leader and promote.', 'xanh')}`,
  },

  /* 19. Tự kiểm 3 câu */
  {
    t: 'Check yourself',
    to: true,
    giua: true,
    body: `
${steps([
  'Why can a Sentinel failover succeed cleanly in logs while the application still suffers a <b>total outage</b>?',
  'What is the difference between <b>quorum</b> and <b>majority</b>, and why does ' + c('quorum 1') + ' on 3 Sentinels not let one Sentinel promote alone?',
  'Why is updating a <b>DNS CNAME</b> on failover not a reliable substitute for a Sentinel-aware client or proxy?',
])}
${box('Answers', '1) Clients were pointed at a fixed primary IP instead of asking Sentinel (or a Sentinel-aware proxy). 2) Quorum declares ODOWN; a strict majority of all Sentinels must authorize the failover leader (2 of 3). 3) Resolver caches and JVMs cache DNS for minutes (or forever) after a 12-second failover.', 'xanh')}`,
  },

  /* 20. Tóm tắt & bài sau */
  {
    t: 'Summary',
    to: true,
    giua: true,
    body: `
<ul>
<li>Sentinel’s <b>fourth job</b> (<b>configuration provider</b>) is what makes failover work</li>
<li><b>SDOWN</b> = 1 Sentinel; <b>ODOWN</b> = quorum; <b>leader</b> = majority of all Sentinels</li>
<li>Deploy <b>≥ 3 Sentinels on 3 hosts</b>; keep ${c('sentinel.conf')} writable, not templated</li>
<li>Clients must be <b>Sentinel-aware</b> or sit behind a Sentinel-following proxy — <b>never fixed IP or DNS</b></li>
<li>Rehearse with ${c('SENTINEL failover')} and verify health with ${c('SENTINEL ckquorum')}</li>
</ul>
${box('Practice', 'Survive a primary failure on Code Lab — build a 3-Sentinel set, rehearse ' + c('SENTINEL failover') + ', and test client recovery at <b>cuongthai.com/code-lab</b>', 'lam')}`,
  },
]);
