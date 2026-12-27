/**
 * mgo-10-4 — MongoDB · Chapter 10 · Lesson 10.4 "Load testing MongoDB: measure p50, p95, p99" (slide EN, kiểu FU).
 * Nguồn: ngu-canh/bai-web.html (MongoDB 8.0.38, ch4.don 1,000,000 docs, index { khach: 1, ngay: -1 }).
 * Mọi lệnh và kết quả đo tải đều chép từ bài web chạy thật; sơ đồ SVG nội tuyến minh hoạ quán phở, phân vị, kiến trúc container,
 * đường cong điểm gãy, nút cổ chai CPU/vé đọc, mô hình mở vs đóng, và dòng thời gian coordinated omission 2 giây.
 */
import { lamDeck, js, term, runMongo, bang, two, cot, box, steps, cards, icards, iconSvg, flow, kw, vsd, cap } from './_mgo-chung.mjs';

export const deck = {
  key: 'mgo-10-4',
  code: 'MGO 10.4',
  title: 'Load testing MongoDB: measure p50, p95, p99',
  sub: 'open vs closed · finding the knee · coordinated omission · noisy neighbors',
};

/* SVG 1 (Slide 3): Ẩn dụ đời thường — quán phở 4 bạn ngồi xoay vòng vs 30 khách giờ trưa. */
const noodleShop = () => `<svg viewBox="0 0 1110 272" width="1110" height="272" font-family="Arial">
  <defs>
    <marker id="mArrR" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#b85a2b"/></marker>
    <marker id="mArrG" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#2f7d4f"/></marker>
  </defs>
  <rect x="10" y="8" width="525" height="256" rx="14" fill="#fdf0ee" stroke="#c0392b" stroke-width="2.5"/>
  <text x="272" y="42" text-anchor="middle" font-size="21" font-weight="800" fill="#a52a1d">4 friends taking turns (closed loop)</text>
  <rect x="28" y="66" width="144" height="100" rx="10" fill="#fff" stroke="#b85a2b" stroke-width="2"/>
  <text x="100" y="114" text-anchor="middle" font-size="36">🍜</text>
  <text x="100" y="150" text-anchor="middle" font-size="16" font-weight="700" fill="#b85a2b">1 bowl / min</text>
  <line x1="178" y1="100" x2="286" y2="100" stroke="#b85a2b" stroke-width="3" marker-end="url(#mArrR)"/>
  <text x="233" y="90" text-anchor="middle" font-size="16" font-weight="700" fill="#b85a2b">serve</text>
  <line x1="286" y1="138" x2="178" y2="138" stroke="#b85a2b" stroke-width="3" marker-end="url(#mArrR)"/>
  <text x="233" y="160" text-anchor="middle" font-size="16" fill="#555">reorder after</text>
  <rect x="294" y="66" width="220" height="100" rx="10" fill="#fff" stroke="#c0392b" stroke-width="2"/>
  <text x="404" y="114" text-anchor="middle" font-size="30">🧑 🧑 🧑 🧑</text>
  <text x="404" y="150" text-anchor="middle" font-size="16" fill="#555">finish bowl, then order</text>
  <text x="272" y="206" text-anchor="middle" font-size="18" font-weight="800" fill="#a52a1d">No queue ever forms outside</text>
  <text x="272" y="236" text-anchor="middle" font-size="16" fill="#555">tells you almost nothing about the noon rush</text>

  <rect x="575" y="8" width="525" height="256" rx="14" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="837" y="42" text-anchor="middle" font-size="21" font-weight="800" fill="#1f6b40">30 lunchtime customers (open arrivals)</text>
  <rect x="596" y="66" width="146" height="100" rx="10" fill="#fff" stroke="#2f7d4f" stroke-width="2"/>
  <text x="669" y="114" text-anchor="middle" font-size="36">🍜</text>
  <text x="669" y="150" text-anchor="middle" font-size="16" font-weight="700" fill="#1f6b40">1 bowl / min</text>
  <line x1="830" y1="116" x2="750" y2="116" stroke="#2f7d4f" stroke-width="3" marker-end="url(#mArrG)"/>
  <text x="792" y="102" text-anchor="middle" font-size="16" font-weight="700" fill="#1f6b40">arrive</text>
  <rect x="838" y="66" width="242" height="100" rx="10" fill="#fff7ef" stroke="#e08a1e" stroke-width="2.5"/>
  <text x="959" y="112" text-anchor="middle" font-size="24">🧑🧑🧑🧑🧑🧑🧑</text>
  <text x="959" y="150" text-anchor="middle" font-size="16" font-weight="700" fill="#b85a2b">queue grows at noon!</text>
  <text x="837" y="206" text-anchor="middle" font-size="18" font-weight="800" fill="#1f6b40">When does the queue start growing?</text>
  <text x="837" y="236" text-anchor="middle" font-size="16" fill="#555">…and what does the LAST customer experience?</text>
</svg>`;

/* SVG 2 (Slide 4): Phân bố độ trễ lệch phải — p50, average, p95, p99 và phần đuôi chậm. */
const percentilesSvg = () => `<svg viewBox="0 0 1110 236" width="1110" height="236" font-family="Arial">
  <line x1="80" y1="192" x2="1055" y2="192" stroke="#404040" stroke-width="2.5"/>
  <line x1="80" y1="192" x2="80" y2="24" stroke="#404040" stroke-width="2.5"/>
  <text x="568" y="226" text-anchor="middle" font-size="18" fill="#555">response time (latency) →</text>
  <text x="34" y="112" text-anchor="middle" font-size="18" fill="#555" transform="rotate(-90 34 112)">requests</text>

  <path d="M84,192 C125,187 168,48 224,46 C282,44 326,144 430,170 C560,185 740,188 1042,190 L1042,192 Z" fill="#eef4fa" stroke="#336791" stroke-width="3.5"/>
  <rect x="840" y="164" width="202" height="28" fill="#c0392b" opacity=".16"/>

  <line x1="238" y1="38" x2="238" y2="192" stroke="#2f7d4f" stroke-width="3"/>
  <text x="238" y="24" text-anchor="middle" font-size="18" font-weight="800" fill="#1f6b40">p50 (median)</text>

  <line x1="392" y1="62" x2="392" y2="192" stroke="#e08a1e" stroke-width="3" stroke-dasharray="7 5"/>
  <text x="406" y="74" font-size="18" font-weight="800" fill="#b85a2b">average (hides slow tail)</text>

  <line x1="705" y1="100" x2="705" y2="192" stroke="#b85a2b" stroke-width="3" stroke-dasharray="7 5"/>
  <text x="705" y="90" text-anchor="middle" font-size="18" font-weight="800" fill="#b85a2b">p95 (1 in 20)</text>

  <line x1="920" y1="100" x2="920" y2="192" stroke="#c0392b" stroke-width="3.5"/>
  <text x="920" y="90" text-anchor="middle" font-size="18" font-weight="800" fill="#c0392b">p99 (1 in 100)</text>
  <text x="982" y="154" text-anchor="middle" font-size="16" font-weight="700" fill="#c0392b">slow tail</text>
</svg>`;

/* SVG 3 (Slide 5): Hai container tách riêng — máy đo tải và máy chủ MongoDB. */
const testbedSvg = () => `<svg viewBox="0 0 1110 188" width="1110" height="188" font-family="Arial">
  <defs>
    <marker id="tb1" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#b85a2b"/></marker>
    <marker id="tb2" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#2f7d4f"/></marker>
  </defs>
  <rect x="10" y="12" width="340" height="164" rx="12" fill="#eef4fa" stroke="#336791" stroke-width="3"/>
  <text x="180" y="46" text-anchor="middle" font-size="22" font-weight="800" fill="#245077">mgo-tai-node</text>
  <text x="180" y="72" text-anchor="middle" font-size="17" fill="#555">Load generator · 2 CPUs</text>
  <rect x="38" y="90" width="284" height="66" rx="8" fill="#fff" stroke="#336791" stroke-width="1.8"/>
  <text x="180" y="118" text-anchor="middle" font-size="17" font-weight="700" fill="#336791" font-family="Menlo,monospace">node tai.mjs</text>
  <text x="180" y="143" text-anchor="middle" font-size="16" fill="#555">open or closed model</text>

  <line x1="358" y1="68" x2="572" y2="68" stroke="#b85a2b" stroke-width="3.5" marker-end="url(#tb1)"/>
  <text x="465" y="54" text-anchor="middle" font-size="17" font-weight="700" fill="#b85a2b">10 latest orders</text>
  <text x="465" y="92" text-anchor="middle" font-size="16" fill="#555">index lookup (10 docs)</text>
  <line x1="572" y1="132" x2="358" y2="132" stroke="#2f7d4f" stroke-width="2.5" stroke-dasharray="7 5" marker-end="url(#tb2)"/>
  <text x="465" y="158" text-anchor="middle" font-size="16" font-weight="700" fill="#1f6b40">record p50 / p95 / p99</text>

  <rect x="582" y="12" width="518" height="164" rx="12" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="3"/>
  <text x="841" y="46" text-anchor="middle" font-size="22" font-weight="800" fill="#1f6b40">mgo-tai · MongoDB 8.0.38</text>
  <text x="841" y="72" text-anchor="middle" font-size="17" fill="#555">Separate container · 2 CPUs · 2 GB RAM</text>
  <rect x="610" y="90" width="462" height="66" rx="8" fill="#fff" stroke="#2f7d4f" stroke-width="1.8"/>
  <text x="841" y="118" text-anchor="middle" font-size="16" font-weight="700" fill="#262626" font-family="Menlo,monospace">ch4.don · 1,000,000 orders</text>
  <text x="841" y="143" text-anchor="middle" font-size="16" fill="#1f6b40" font-family="Menlo,monospace">index { khach: 1, ngay: -1 }</text>
</svg>`;

/* SVG 4 (Slide 8): Biểu đồ đôi vẽ đúng số đo thật của bài ramp 500..4000/s. */
const kneeChartSvg = () => `<svg viewBox="0 0 1110 344" width="1110" height="344" font-family="Arial">
  <text x="280" y="26" text-anchor="middle" font-size="21" font-weight="800" fill="#245077">Throughput vs offered rate</text>
  <rect x="408" y="48" width="107" height="234" fill="#fdf0ee"/>
  <line x1="85" y1="282" x2="520" y2="282" stroke="#404040" stroke-width="2.5"/>
  <line x1="85" y1="282" x2="85" y2="46" stroke="#404040" stroke-width="2.5"/>
  <line x1="85" y1="282" x2="515" y2="51" stroke="#999" stroke-width="2" stroke-dasharray="6 5"/>
  <text x="488" y="64" text-anchor="end" font-size="16" fill="#777">ideal (y = x)</text>
  <polyline points="139,253 193,224 300,167 408,109" fill="none" stroke="#2f7d4f" stroke-width="4.5"/>
  <line x1="408" y1="109" x2="515" y2="136" stroke="#c0392b" stroke-width="4.5"/>
  <circle cx="139" cy="253" r="6" fill="#2f7d4f"/><circle cx="193" cy="224" r="6" fill="#2f7d4f"/>
  <circle cx="300" cy="167" r="6" fill="#2f7d4f"/><circle cx="408" cy="109" r="7" fill="#e08a1e"/>
  <circle cx="515" cy="136" r="7" fill="#c0392b"/>
  <text x="394" y="96" text-anchor="end" font-size="16" font-weight="800" fill="#1f6b40">2,999/s</text>
  <text x="506" y="164" text-anchor="end" font-size="16" font-weight="800" fill="#c0392b">2,539/s</text>
  <text x="462" y="268" text-anchor="middle" font-size="16" font-weight="800" fill="#c0392b">knee</text>
  <g font-size="16" fill="#555" text-anchor="end">
    <text x="74" y="287">0</text><text x="74" y="171">2k</text><text x="74" y="56">4k</text>
  </g>
  <g font-size="16" fill="#555" text-anchor="middle">
    <text x="139" y="306">500</text><text x="193" y="306">1k</text><text x="300" y="306">2k</text><text x="408" y="306">3k</text><text x="515" y="306">4k</text>
  </g>
  <text x="300" y="334" text-anchor="middle" font-size="17" font-weight="700" fill="#404040">offered rate (req/s)</text>

  <text x="850" y="26" text-anchor="middle" font-size="21" font-weight="800" fill="#c0392b">p99 latency vs offered rate</text>
  <rect x="973" y="48" width="107" height="234" fill="#fdf0ee"/>
  <line x1="650" y1="282" x2="1085" y2="282" stroke="#404040" stroke-width="2.5"/>
  <line x1="650" y1="282" x2="650" y2="46" stroke="#404040" stroke-width="2.5"/>
  <polyline points="704,280 758,280 865,279 973,277" fill="none" stroke="#2f7d4f" stroke-width="4.5"/>
  <line x1="973" y1="277" x2="1080" y2="72" stroke="#c0392b" stroke-width="4.5"/>
  <circle cx="704" cy="280" r="6" fill="#2f7d4f"/><circle cx="758" cy="280" r="6" fill="#2f7d4f"/>
  <circle cx="865" cy="279" r="6" fill="#2f7d4f"/><circle cx="973" cy="277" r="7" fill="#e08a1e"/>
  <circle cx="1080" cy="72" r="7" fill="#c0392b"/>
  <text x="820" y="256" text-anchor="middle" font-size="17" font-weight="800" fill="#1f6b40">4.1 → 11.8 ms (flat)</text>
  <text x="1056" y="76" text-anchor="end" font-size="18" font-weight="800" fill="#c0392b">4,560 ms!</text>
  <text x="1038" y="104" text-anchor="end" font-size="16" font-weight="700" fill="#b85a2b">p50: 2,243 ms</text>
  <text x="1026" y="242" text-anchor="middle" font-size="16" font-weight="800" fill="#c0392b">knee</text>
  <g font-size="16" fill="#555" text-anchor="end">
    <text x="640" y="287">0</text><text x="640" y="171">2.5s</text><text x="640" y="56">5s</text>
  </g>
  <g font-size="16" fill="#555" text-anchor="middle">
    <text x="704" y="306">500</text><text x="758" y="306">1k</text><text x="865" y="306">2k</text><text x="973" y="306">3k</text><text x="1080" y="306">4k</text>
  </g>
  <text x="865" y="334" text-anchor="middle" font-size="17" font-weight="700" fill="#404040">offered rate (req/s)</text>
</svg>`;

/* SVG 5 (Slide 9): Nút cổ chai 4,000 req/s → 7 vé đọc WiredTiger → 2 CPU trong 12 lõi host. */
const bottleneckSvg = () => {
  const tickets = Array.from({ length: 7 }, (_, i) =>
    `<rect x="${316 + i * 36}" y="62" width="28" height="38" rx="6" fill="#e08a1e"/>` +
    `<text x="${330 + i * 36}" y="87" text-anchor="middle" font-size="16" font-weight="800" fill="#fff">${i + 1}</text>`
  ).join('');
  const cores = Array.from({ length: 12 }, (_, i) => {
    const col = i % 6, row = Math.floor(i / 6), ok = i < 2;
    const x = 674 + col * 66, y = 56 + row * 36;
    return `<rect x="${x}" y="${y}" width="54" height="28" rx="6" fill="${ok ? '#2f7d4f' : '#eef1f4'}" stroke="${ok ? '#1f6b40' : '#b8c2cc'}" stroke-width="1.8"${ok ? '' : ' stroke-dasharray="4 3"'}/>` +
      `<text x="${x + 27}" y="${y + 20}" text-anchor="middle" font-size="16" font-weight="700" fill="${ok ? '#fff' : '#888'}">C${i + 1}</text>`;
  }).join('');
  return `<svg viewBox="0 0 1110 182" width="1110" height="182" font-family="Arial">
    <defs><marker id="bnA" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#b85a2b"/></marker></defs>
    <rect x="10" y="20" width="224" height="142" rx="12" fill="#fdf0ee" stroke="#c0392b" stroke-width="2.5"/>
    <text x="122" y="62" text-anchor="middle" font-size="24" font-weight="800" fill="#c0392b">4,000 req/s</text>
    <text x="122" y="96" text-anchor="middle" font-size="17" fill="#555">arrivals &gt; service</text>
    <text x="122" y="132" text-anchor="middle" font-size="17" font-weight="700" fill="#a52a1d">wait queue grows</text>

    <line x1="238" y1="91" x2="290" y2="91" stroke="#b85a2b" stroke-width="3.5" marker-end="url(#bnA)"/>

    <rect x="298" y="8" width="284" height="166" rx="12" fill="#fff7ef" stroke="#e08a1e" stroke-width="2.5"/>
    <text x="440" y="40" text-anchor="middle" font-size="20" font-weight="800" fill="#b85a2b">WiredTiger read tickets</text>
    ${tickets}
    <text x="440" y="130" text-anchor="middle" font-size="17" font-weight="700" fill="#404040">totalTickets = 7</text>
    <text x="440" y="156" text-anchor="middle" font-size="16" fill="#666">storage engine concurrency gate</text>

    <line x1="586" y1="91" x2="638" y2="91" stroke="#b85a2b" stroke-width="3.5" marker-end="url(#bnA)"/>

    <rect x="646" y="8" width="454" height="166" rx="12" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
    <text x="873" y="40" text-anchor="middle" font-size="20" font-weight="800" fill="#245077">Host sees 12 cores · container gets 2 CPUs</text>
    ${cores}
    <text x="873" y="156" text-anchor="middle" font-size="16" fill="#555">green = 2 allowed CPUs · dashed = 10 capped out</text>
  </svg>`;
};

/* SVG 6 (Slide 11): Mô hình đóng (vòng lặp chờ) vs Mô hình mở (đến theo lịch độc lập). */
const openVsClosedSvg = () => `<svg viewBox="0 0 1110 232" width="1110" height="232" font-family="Arial">
  <defs>
    <marker id="ocR" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#c0392b"/></marker>
    <marker id="ocG" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#2f7d4f"/></marker>
  </defs>
  <rect x="10" y="8" width="530" height="216" rx="14" fill="#fdf0ee" stroke="#c0392b" stroke-width="2.5"/>
  <text x="275" y="40" text-anchor="middle" font-size="21" font-weight="800" fill="#a52a1d">Closed model (fixed N workers)</text>
  <rect x="34" y="64" width="176" height="80" rx="10" fill="#fff" stroke="#c0392b" stroke-width="2"/>
  <text x="122" y="98" text-anchor="middle" font-size="19" font-weight="800" fill="#a52a1d">N workers</text>
  <text x="122" y="126" text-anchor="middle" font-size="16" fill="#555">wait before next</text>
  <line x1="214" y1="88" x2="332" y2="88" stroke="#c0392b" stroke-width="3" marker-end="url(#ocR)"/>
  <text x="273" y="78" text-anchor="middle" font-size="16" font-weight="700" fill="#a52a1d">send</text>
  <line x1="332" y1="122" x2="214" y2="122" stroke="#c0392b" stroke-width="3" marker-end="url(#ocR)"/>
  <text x="273" y="144" text-anchor="middle" font-size="16" fill="#555">reply first</text>
  <rect x="340" y="64" width="176" height="80" rx="10" fill="#fff" stroke="#336791" stroke-width="2"/>
  <text x="428" y="98" text-anchor="middle" font-size="19" font-weight="800" fill="#245077">MongoDB</text>
  <text x="428" y="126" text-anchor="middle" font-size="16" fill="#555">slows down</text>
  <text x="275" y="182" text-anchor="middle" font-size="17" font-weight="800" fill="#a52a1d">Server slows → clients slow → no queue builds</text>
  <text x="275" y="208" text-anchor="middle" font-size="16" fill="#555">fits fixed-seat batch jobs, NOT public web APIs</text>

  <rect x="570" y="8" width="530" height="216" rx="14" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="835" y="40" text-anchor="middle" font-size="21" font-weight="800" fill="#1f6b40">Open model (fixed arrival rate)</text>
  <rect x="594" y="64" width="170" height="80" rx="10" fill="#fff" stroke="#2f7d4f" stroke-width="2"/>
  <text x="679" y="96" text-anchor="middle" font-size="19" font-weight="800" fill="#1f6b40">Schedule</text>
  <text x="679" y="124" text-anchor="middle" font-size="16" font-family="Menlo,monospace" fill="#555">t0 + i / rate</text>
  <line x1="766" y1="104" x2="796" y2="104" stroke="#2f7d4f" stroke-width="3" marker-end="url(#ocG)"/>
  <text x="844" y="60" text-anchor="middle" font-size="16" font-weight="700" fill="#b85a2b">queue</text>
  <rect x="804" y="70" width="14" height="68" rx="3" fill="#e08a1e"/>
  <rect x="824" y="70" width="14" height="68" rx="3" fill="#e08a1e"/>
  <rect x="844" y="70" width="14" height="68" rx="3" fill="#e08a1e"/>
  <rect x="864" y="70" width="14" height="68" rx="3" fill="#c0392b"/>
  <line x1="882" y1="104" x2="910" y2="104" stroke="#2f7d4f" stroke-width="3" marker-end="url(#ocG)"/>
  <rect x="916" y="64" width="160" height="80" rx="10" fill="#fff" stroke="#336791" stroke-width="2"/>
  <text x="996" y="98" text-anchor="middle" font-size="19" font-weight="800" fill="#245077">MongoDB</text>
  <text x="996" y="126" text-anchor="middle" font-size="16" fill="#555">2 CPUs</text>
  <text x="835" y="182" text-anchor="middle" font-size="17" font-weight="800" fill="#1f6b40">Arrivals keep coming regardless of server speed</text>
  <text x="835" y="208" text-anchor="middle" font-size="16" fill="#555">matches real web &amp; mobile users</text>
</svg>`;

/* SVG 7 (Slide 12): Dòng thời gian 10 giây có đóng băng 2 giây ở giây 6–8 (Coordinated omission). */
const coordOmissionSvg = () => {
  const dots = (y, color) => {
    const xs = [180, 210, 240, 270, 300, 330, 360, 390, 420, 450, 480, 510, 540, 730, 760, 790, 820];
    return xs.map((x) => `<circle cx="${x}" cy="${y}" r="5" fill="${color}"/>`).join('');
  };
  return `<svg viewBox="0 0 1110 194" width="1110" height="194" font-family="Arial">
    <rect x="573" y="26" width="136" height="142" fill="#fdf0ee" stroke="#c0392b" stroke-width="2" stroke-dasharray="6 4"/>
    <text x="641" y="20" text-anchor="middle" font-size="16" font-weight="800" fill="#c0392b">2 s freeze (6–8 s)</text>

    <text x="150" y="70" text-anchor="end" font-size="18" font-weight="800" fill="#a52a1d">Closed (4)</text>
    <line x1="165" y1="64" x2="845" y2="64" stroke="#d5dce3" stroke-width="3"/>
    ${dots(64, '#336791')}
    <line x1="582" y1="64" x2="704" y2="64" stroke="#c0392b" stroke-width="4"/>
    <circle cx="582" cy="64" r="5" fill="#c0392b"/><circle cx="592" cy="64" r="5" fill="#c0392b"/>
    <text x="641" y="88" text-anchor="middle" font-size="16" font-weight="700" fill="#a52a1d">only 4 stuck</text>
    <rect x="865" y="34" width="235" height="58" rx="10" fill="#fdf0ee" stroke="#c0392b" stroke-width="2"/>
    <text x="982" y="60" text-anchor="middle" font-size="18" font-weight="800" fill="#a52a1d">p99 = 4.61 ms (!)</text>
    <text x="982" y="83" text-anchor="middle" font-size="16" fill="#555">hidden in the 1% tail</text>

    <text x="150" y="138" text-anchor="end" font-size="18" font-weight="800" fill="#1f6b40">Open 1,000/s</text>
    <line x1="165" y1="132" x2="845" y2="132" stroke="#d5dce3" stroke-width="3"/>
    ${dots(132, '#2f7d4f')}
    <rect x="577" y="114" width="128" height="36" rx="6" fill="#c0392b"/>
    <text x="641" y="138" text-anchor="middle" font-size="16" font-weight="800" fill="#fff">2,000 late!</text>
    <rect x="865" y="102" width="235" height="58" rx="10" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2"/>
    <text x="982" y="128" text-anchor="middle" font-size="18" font-weight="800" fill="#1f6b40">p95 1.8 s · p99 2.0 s</text>
    <text x="982" y="151" text-anchor="middle" font-size="16" fill="#555">1 in 20 waited ~2 s</text>

    <line x1="165" y1="168" x2="845" y2="168" stroke="#404040" stroke-width="2"/>
    <g font-size="16" fill="#555" text-anchor="middle">
      <text x="165" y="188">0s</text><text x="301" y="188">2s</text><text x="437" y="188">4s</text>
      <text x="573" y="188">6s</text><text x="709" y="188">8s</text><text x="845" y="188">10s</text>
    </g>
  </svg>`;
};

/* Icon SVG nét mảnh 1 màu nhấn cho thẻ icards. */
const icoDb = iconSvg('<ellipse cx="12" cy="5" rx="9" ry="3"/><path d="M3 5v14c0 1.66 4.03 3 9 3s9-1.34 9-3V5"/><path d="M3 12c0 1.66 4.03 3 9 3s9-1.34 9-3"/>', '#336791');
const icoClock = iconSvg('<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>', '#e08a1e');
const icoLayers = iconSvg('<path d="M12 2L2 7l10 5 10-5-10-5z"/><path d="M2 17l10 5 10-5"/><path d="M2 12l10 5 10-5"/>', '#2f7d4f');
const icoShield = iconSvg('<path d="M12 3l8 4v5c0 5-3.5 8.5-8 9.5-4.5-1-8-4.5-8-9.5V7l8-4z"/>', '#c0392b', 34);
const icoGauge = iconSvg('<path d="M12 14l4-4"/><path d="M4.6 17A9 9 0 1 1 19.4 17"/>', '#b85a2b', 34);
const icoFlame = iconSvg('<path d="M12 2c1 4 5 5 5 10a5 5 0 1 1-10 0c0-3 2-5 3-7 0 2 1 3 2 3 0-2-1-4 0-6z"/>', '#336791', 34);

export const slides = lamDeck({ chuong: 'Chapter 10 — Operations', bai: '10.4' }, [
  {
    cover: true,
    t: 'Load testing MongoDB:<br>measure p50, p95, p99',
    sub: 'Finding the saturation knee, open vs closed models,<br>coordinated omission, and noisy neighbors.',
  },

  {
    t: 'What you will get from this lesson',
    to: true,
    giua: true,
    body: `
<ul>
  <li>Why <b>p50, p95, and p99</b> beat the average before go-live</li>
  <li>Isolated load testing on <b>1M orders</b> with an open-model tool</li>
  <li>Ramping traffic to find the <b>saturation knee</b> &amp; real capacity</li>
  <li><b>Three lies</b>: closed loop, coordinated omission, noisy reports</li>
  <li>Writing a short <b>go-live report</b> &amp; defending against DoS</li>
</ul>
${box('Connected to the Performance course', 'Lessons <b>1.1</b> (p50/p95/p99), <b>1.5</b> (coordinated omission), <b>2.2</b> (open vs closed), and <b>8.4</b> (pool sizing) cover the theory — here we run them live on <b>MongoDB 8.0.38</b>.', 'lam')}`,
  },

  {
    t: 'Everyday example first: the lunchtime noodle shop',
    body: `
${noodleShop()}
<p style="font-size:22px;margin:0">A noodle shop serves one bowl a minute effortlessly. Testing it with four friends who only order again after finishing never builds a queue — real lunchtime customers arrive whenever they like.</p>
${two(
  box('Wrong question', '"How fast is one bowl?" — tells you single-request latency when the shop is empty.', 'do2'),
  box('Right question', '"At how many customers per minute does the queue grow, and how long does the <b>last</b> person wait?"', 'xanh')
)}`,
  },

  {
    t: 'Why p50, p95, p99 beat the average',
    body: `
${percentilesSvg()}
${cards([
  ['p50 — Median', 'Half of all requests finish at or below this time. Shows the <b>typical</b> experience.'],
  ['p95 — 1 in 20', '95% are faster, 5% are slower. Catches regular stalls that hurt real users.'],
  ['p99 — 1 in 100', 'At 1,000 req/s, 1% is <b>10 slow requests every second</b> — many angry users every minute.'],
], 3)}
${box('Why averages lie', 'A few multi-second stalls barely move the mean, yet p95 and p99 expose the slow tail immediately.', 'lam')}`,
  },

  {
    t: 'Testbed architecture: isolate the load generator',
    body: `
${testbedSvg()}
${term(`$ docker exec mgo-tai mongosh --quiet /demo/don-trieu.js
$ docker exec mgo-tai mongosh --quiet ch4 --eval 'db.don.createIndex({ khach: 1, ngay: -1 })'
ch4.don: 1000000 đơn, 30 s
khach_1_ngay_-1`, { sm: true, title: 'terminal · setup 1M orders + index' })}
${box('Never share CPUs with the database', 'Running the load generator on the same CPUs as <code class="i">mongod</code> means the tool starves the server and ends up measuring itself. Here both containers get <b>2 dedicated CPUs</b>.', 'do2')}`,
  },

  {
    t: 'Inside the load tool: open model (tai.mjs)',
    body: `
${js(`async function moHinhMo(toc, giay) {
  const tre = [], treNgay = [], dangBay = new Set(); let loi = 0;
  const t0 = performance.now(), tong = Math.round(toc * giay);
  for (let i = 0; i < tong;) {
    const bayGio = performance.now();
    while (i < tong && t0 + (i * 1000) / toc <= bayGio) {
      const dinh = t0 + (i * 1000) / toc, gui = performance.now();
      const p = lam().then(() => {
        const x = performance.now(); tre.push(x - dinh); treNgay.push(x - gui);
      }, () => { loi++; }).finally(() => dangBay.delete(p));
      dangBay.add(p); i++;
    }
    await new Promise((r) => setTimeout(r, 1));
  } /* … await Promise.all(dangBay); return { tre, treNgay, loi, giayThat }; */`, { sm: true, hl: [6, 7, 9] })}
${two(
  box('Scheduled latency (tre = x − dinh)', 'Request <i>i</i> is scheduled at <code class="i">t0 + i / rate</code> whether earlier calls finished or not. Measuring from <b>dinh</b> counts generator lag too.', 'xanh'),
  box('Naive latency (treNgay = x − gui)', 'Measures only from when the request actually left (<code class="i">trễ-ngây-thơ</code>) — the way many load tools accidentally under-report delays.', '')
)}`,
  },

  {
    t: 'Ramping load to find the knee (real output)',
    body: `
${flow([
  { t: 'Below the knee', s: '500–3,000/s · p99 4–12 ms', mau: '#2f7d4f' },
  { t: 'At the knee', s: 'CPUs & tickets saturated', mau: '#e08a1e' },
  { t: 'Above the knee', s: '4,000/s · stuck ~2.5k/s, 4.5 s', mau: '#c0392b' },
], { h: 112, fs: 21 })}
${term(`$ docker exec mgo-tai-node node tai.mjs --viec khach --toc 500 --giay 10
mở  500/s xong  5000 lỗi 0 | thông lượng  500/s | p50 1.58 p95 3.03 p99 4.14 max 5.81 ms | trễ-ngây-thơ 2.82
$ docker exec mgo-tai-node node tai.mjs --viec khach --bac 500,1000,2000,3000,4000 --giay 8
mở  500/s xong  4000 lỗi 0 | thông lượng  500/s | p50 1.59 p95 3.06 p99 4.08 max 7.25 ms | trễ-ngây-thơ 2.90
mở 1000/s xong  8000 lỗi 0 | thông lượng 1000/s | p50 1.71 p95 3.40 p99 4.67 max 10.5 ms | trễ-ngây-thơ 3.09
mở 2000/s xong 16000 lỗi 0 | thông lượng 2000/s | p50 1.82 p95 4.10 p99 5.91 max 17.2 ms | trễ-ngây-thơ 4.47
mở 3000/s xong 24000 lỗi 0 | thông lượng 2999/s | p50 2.22 p95 6.71 p99 11.8 max 23.6 ms | trễ-ngây-thơ 9.04
mở 4000/s xong 32000 lỗi 0 | thông lượng 2539/s | p50 2243 p95 4392 p99 4560 max 4609 ms | trễ-ngây-thơ 4550`, { sm: true, hl: [7, 8], title: 'terminal · open-model ramp (8 s per step)' })}
${cap('Real MongoDB 8.0.38 run · mở = open · thông lượng = throughput · trễ-ngây-thơ = naive p99 (ms)')}
${box('What happened at 4,000/s?', 'Throughput stalled at <b>2,539/s</b> while requests kept arriving at 4,000/s, so the queue grew all 8 seconds — p50 jumped to <b>2.24 s</b> and p99 to <b>4.56 s</b>.', 'do2')}`,
  },

  {
    t: 'Visualizing the knee: flat, then vertical',
    body: `
${kneeChartSvg()}
${box('Capacity is a rate at a latency target', 'On this hardware, capacity is <b>NOT "4,000/s"</b> — it is <b>~3,000/s at p99 &lt; 12 ms</b>. Above the knee, arrivals exceed service rate, so latency is limited only by how long you run the test.', 'xanh')}`,
  },

  {
    t: 'Why MongoDB saturated: CPUs & execution tickets',
    body: `
${runMongo(`const q = db.serverStatus().queues.execution.read;
"vé đọc: " + q.totalTickets + " — máy có "
  + db.hostInfo().system.numCores
  + " lõi nhìn thấy, container bị giới hạn 2 CPU"`, `vé đọc: 7 — máy có 12 lõi nhìn thấy, container bị giới hạn 2 CPU`, { sm: true })}
${bottleneckSvg()}
${box('CPU is the real bottleneck', 'Each index lookup costs microseconds of CPU, and <b>2 CPUs</b> can only finish ~3,000/s. WiredTiger caps concurrent reads with <b>7 read tickets</b> (Lesson 10.2).', 'lam')}`,
  },

  {
    t: 'Lie #1: closed model & "more threads = slower"',
    body: `
${term(`$ docker exec mgo-tai-node node tai.mjs --viec khach --dong 4 --giay 10
đóng  4 luồng  xong 34929 lỗi 0 | thông lượng 3493/s | p50 0.87 p95 2.84 p99 4.50 max 18.8 ms
$ docker exec mgo-tai-node node tai.mjs --viec khach --dong 64 --giay 10
đóng 64 luồng  xong 23641 lỗi 0 | thông lượng 2360/s | p50 26.1 p95 37.4 p99 45.9 max  117 ms`, { sm: true, hl: [2, 4], title: 'terminal · closed model (4 vs 64 workers)' })}
${bang(
  ['Run', 'Throughput', 'p50', 'p99', 'Takeaway'],
  [
    ['Closed · 4 workers', '3,493/s', '0.87 ms', '4.50 ms', 'Faster than open limit — never builds a queue'],
    ['Closed · 64 workers', '<span class="do">2,360/s</span>', '<span class="do">26.1 ms</span>', '<span class="do">45.9 ms</span>', '16× workers ⇒ <b>less</b> throughput, 30× median wait'],
    ['Open · 3,000/s', '2,999/s', '2.22 ms', '11.8 ms', 'True sustainable limit with real arrivals'],
  ],
  { crit: true, co: 19, hl: [1] }
)}
${box("Little's law explains the slowdown", '<code class="i">64 workers ÷ 2,360 req/s ≈ 27 ms</code> ≈ measured p50 (26.1 ms). Extra concurrency only queues in the pool, on tickets, and on 2 CPUs — the <i>"we doubled the pool and it got slower"</i> ticket.', 'do2')}`,
  },

  {
    t: 'Open vs closed workload models',
    body: `
${openVsClosedSvg()}
${vsd(
  `<p style="font-size:20px;margin:0"><b>Closed loop for a public API</b></p>
   <p style="font-size:19px;margin:6px 0 0">A fixed set of threads sends a request, waits for the reply, then sends the next. When MongoDB slows down, the tool politely slows down too — hiding queues and over-stating capacity (<b>3,493/s</b> at p99 4.5 ms).</p>`,
  `<p style="font-size:20px;margin:0"><b>Open model for real traffic</b></p>
   <p style="font-size:19px;margin:6px 0 0">Requests fire on an independent schedule (<code class="i">t0 + i/rate</code>) whether previous replies returned or not. Real users do not coordinate with your database — overload builds a queue immediately.</p>`
)}`,
  },

  {
    t: 'Lie #2: coordinated omission, measured live',
    body: `
${coordOmissionSvg()}
${term(`$ (sleep 6; docker pause mgo-tai >/dev/null; sleep 2; docker unpause mgo-tai >/dev/null) &
$ docker exec mgo-tai-node node tai.mjs --viec khach --dong 4 --giay 10; wait
đóng 4 luồng xong 26432 lỗi 0 | thông lượng 2643/s | p50 0.93 p95 2.96 p99 4.61 max 2049 ms
$ docker exec mgo-tai-node node tai.mjs --viec khach --toc 1000 --giay 10; wait  # +2 s pause
mở 1000/s xong 10000 lỗi 0 | thông lượng 1000/s | p50 2.33 p95 1757 p99 2007 max 2069 ms | trễ-ngây-thơ 2006`, { sm: true, hl: [3, 5], title: 'terminal · 2 s server freeze at t = 6 s' })}
${box('Coordinated omission', 'During a 2 s stall (GC, disk, VM migration), closed mode stuck only <b>4 requests</b> (p99 <b>4.61 ms</b>!). Open schedule exposes all 2,000 late calls: <b>p95 = 1.76 s, p99 = 2.01 s</b>.', 'do2')}`,
  },

  {
    t: 'Lie #3: the noisy neighbor ($group report next door)',
    body: `
${term(`$ docker exec mgo-tai-node node tai.mjs --viec tong --dong 1 --giay 6 --nhan 'báo cáo $group'
báo cáo $group     xong   18 lỗi 0 | thông lượng    3/s | p50  349 p95  373 p99  373 max  373 ms
$ (docker exec mgo-tai-node node tai.mjs --viec tong --dong 2 --giay 12 --nhan 'báo cáo chen' &)
$ sleep 2; docker exec mgo-tai-node node tai.mjs --viec khach --toc 1000 \\
    --giay 8 --nhan 'API khi có báo cáo'; sleep 4
API khi có báo cáo xong 8000 lỗi 0 | thông lượng 1000/s | p50 1.74 p95 4.22 p99 7.60 max 21.9 ms …
báo cáo chen       xong   59 lỗi 0 | thông lượng    5/s | p50  408 p95  569 p99  597 max  597 ms`, { sm: true, hl: [2, 6, 7], title: 'terminal · $group solo vs concurrent with 1,000/s API' })}
<p style="font-size:20px;margin:0">With two <code class="i">$group</code> reports running, API p99 at 1,000/s rises <b>4.67 → 7.60 ms (~1.6×)</b> and report p99 jumps <b>373 → 597 ms</b> — the classic <i>"every morning at 9 AM the app is slow"</i> incident. Three real fixes:</p>
${icards([
  [icoDb, 'Read from a secondary', 'Route reports via <code class="i">readPreference: \'secondary\'</code> when slight staleness is OK (Ch 7.1).'],
  [icoClock, 'Schedule off-peak', 'Move heavy full-collection aggregations out of business hours so they never fight live API traffic.'],
  [icoLayers, 'Pre-aggregate ($merge)', 'Compute rollups ahead of time with <code class="i">$merge</code> (Ch 5.5) instead of scanning 1M orders live.'],
], 3, { fs: 18 })}`,
  },

  {
    t: 'Trap: empty test DBs & the three lies recap',
    body: `
${vsd(
  `<p style="font-size:20px;margin:0"><b>Tiny or empty test DB (2,000 orders)</b></p>
   <p style="font-size:19px;margin:6px 0 0">Everything sits in WiredTiger cache, indexes are tiny, and zero pages come from disk — every query looks artificially fast (Lesson 10.3).</p>`,
  `<p style="font-size:20px;margin:0"><b>Production-sized data (1M–50M orders)</b></p>
   <p style="font-size:19px;margin:6px 0 0">Working set, index size, and disk reads change everything. Generate data deterministically (<code class="i">don-trieu.js</code>) so two runs stay comparable.</p>`
)}
${bang(
  ['How a load test lies', 'What goes wrong', 'How to prevent it'],
  [
    ['Closed loop', 'Workers wait for slow replies; hides queues &amp; over-states capacity', 'Use an <b>open model</b>; size pools by measuring'],
    ['Coordinated omission', 'Stops sending during stalls (4.61 ms vs 2,007 ms p99)', 'Schedule at <code class="i">t0 + i/rate</code>; measure from schedule'],
    ['Forgotten background jobs', 'Tests API in isolation; misses the 9 AM <code class="i">$group</code> spike', 'Include real background jobs; isolate to secondaries'],
  ],
  { crit: true, co: 19 }
)}`,
  },

  {
    t: 'Writing a go-live load test report',
    giua: true,
    body: two(
      cot(
        term(`Load Test — "10 latest customer orders" (ch4.don, 1M docs)
Env    : mongod 8.0.38, 2 CPU, 2 GB; separate 2-CPU loader
         same physical host (no real network latency)
Target : p99 < 20 ms at 1,500 req/s (peak hour × 3)
Result : 500–3,000/s: p99 4–12 ms ✔
         4,000/s: stuck ~2,500/s, p99 ~4.5 s ✘
Verdict: knee 3,000–4,000/s; ~2× headroom ⇒ PASS
Risks  : $group report raises p99 ~1.6×;
         2 s server freeze ⇒ p95 ~1.8 s
Next   : move reports to secondary / off-peak;
         re-run on production hardware`, { sm: true, hl: [4, 7], title: 'load-test-report.txt' }),
        box('Two mandatory rules', 'Without <b>conditions</b>, numbers are meaningless. Without a <b>target SLO</b>, nobody can say whether the result passed.', 'lam')
      ),
      cot(
        `<p style="font-size:21px;font-weight:800;color:#245077;margin:0">Keep it short — state 4 things:</p>`,
        steps([
          '<b>Conditions</b> — MongoDB version, CPUs, RAM, dataset size, network path',
          '<b>Target SLO</b> — e.g. <code class="i">p99 &lt; 20 ms at 1,500 req/s</code>',
          '<b>Knee &amp; margin</b> — where throughput stalls + safety headroom (~2×)',
          '<b>Observed risks &amp; next steps</b> — noisy neighbors, stalls, prod re-test',
        ])
      ),
      'r64'
    ),
  },

  {
    t: "Attacker's view & on the job",
    body: two(
      cot(
        box("🕵️ Attacker's view — the knee is your DoS threshold", 'No botnet needed: a few dozen req/s to a <b>350 ms</b> search, <code class="i">$group</code>, or unbounded regex endpoint (Ch 9.3) can saturate a 3,000 req/s database.', 'do2'),
        icards([
          [icoShield, 'Rate-limit heavy endpoints', 'Cap request rate per user and per IP.'],
          [icoGauge, 'Set maxTimeMS on queries', 'Abort slow queries before tickets fill up.'],
          [icoFlame, 'Load-test expensive paths', 'Include slow endpoints, not only cheap ones.'],
        ], 1, { fs: 18 })
      ),
      cot(
        box('💼 On the job — go-live deliverable', 'Japanese &amp; European clients often require a performance test report before launch, e.g. <i>"1,000 concurrent users, response &lt; 2 s"</i>.', 'lam'),
        box('Convert users → req/s first', '<p style="margin:0"><code class="i">rate = users × req/user/s</code></p><p style="margin:6px 0 0">Pick the <b>open model</b>, test the busiest endpoints on realistic data, and report percentiles with hardware conditions.</p>', 'xanh'),
        box('Tools at scale: k6 · Gatling · JMeter', 'They automate the exact same math. Knowing <b>open vs closed</b> and <b>scheduled vs send time</b> lets you read any tool’s report accurately.', '')
      )
    ),
  },

  {
    t: "Exercise: capacity, Little's law & user rate",
    body: `
<div style="font-size:20px">${steps([
  'Ramp gave <code class="i">2,000/s → 5.91 ms</code>, <code class="i">3,000/s → 11.8 ms</code>. What capacity do you promise for <b>p99 &lt; 10 ms</b>, and why not the highest passing step?',
  'Closed 64-worker run gave <code class="i">2,360 req/s</code> and <code class="i">p50 = 26.1 ms</code>. Check consistency with <b>Little\'s law</b> (<code class="i">concurrency = rate × latency</code>).',
  'Client target: <b>1,000 concurrent users</b>, 1 page every 10 s, 3 DB queries/page. What open-model rate do you test?',
  'Why does naive latency look just as bad at <b>4,000/s open</b>, yet hide the <b>2 s pause</b> in the 4-worker closed run?',
])}</div>
${box('Suggested answers', '<b>1)</b> ~2,000/s passes, so promise less (e.g. <b>1,500/s</b>) — the knee is close and real traffic is burstier than one 8 s run. <b>2)</b> <code class="i">64 ÷ 2,360/s ≈ 27 ms</code> ≈ measured p50 (26.1 ms); extra workers only added waiting. <b>3)</b> <code class="i">1,000 × (1/10) × 3 = 300/s</code> avg → ramp 3× peak (<b>900–1,200/s</b>, open). <b>4)</b> Open keeps sending so queues pile up inside driver/server; closed stops sending during the stall.', 'xanh')}`,
  },

  {
    t: 'Check yourself (interview questions)',
    to: true,
    giua: true,
    body: `
${steps([
  'Why report <b>p99</b> instead of the average — and how do you find the <b>knee</b>?',
  'What is <b>coordinated omission</b>, and how does measuring from the scheduled time fix it?',
  '"We doubled the connection pool and it got slower" — why? And how do you keep <code class="i">$group</code> reports from hurting the API?',
])}
${box('Answers', `<div style="font-size:21px;line-height:1.42">
  <p style="margin:0"><b>1)</b> Average hides the slow tail; p99 hits 1 in 100 requests (many users/min). Ramp an open-model load until throughput stops following the offered rate.</p>
  <p style="margin:6px 0 0"><b>2)</b> Waiting on slow replies makes the tool stop sending during stalls and under-report latency; schedule at <code class="i">t0 + i/rate</code> and measure from schedule.</p>
  <p style="margin:6px 0 0"><b>3)</b> Concurrency past CPU/ticket limits adds queueing (4 vs 64 workers: 3,493/s → 2,360/s). Move reports to a secondary, off-peak, or pre-aggregate with <code class="i">$merge</code>.</p>
</div>`, 'xanh')}`,
  },

  {
    t: 'Key terms & Summary',
    body: `
${bang(
  ['Term', 'Meaning'],
  [
    [`${kw('p50 / p95 / p99')}`, 'Latency that 50% / 95% / 99% of requests are at or below'],
    [`${kw('Open / closed model')}`, 'Arrivals follow a schedule regardless of replies / fixed clients wait for each reply'],
    [`${kw('Knee (saturation)')}`, 'Load above which throughput stops growing and latency climbs with queue length'],
    [`${kw('Coordinated omission')}`, 'Under-reporting latency because the load tool stops sending during stalls'],
    [`${kw("Little's law")}`, 'Concurrency = throughput × time in system'],
    [`${kw('SLO')}`, 'Service-level objective, e.g. "p99 &lt; 20 ms at 1,500 req/s"'],
  ],
  { crit: true, co: 18 }
)}
${box('Summary — four rules to take to production', `<ul style="margin:4px 0 0;font-size:19px;gap:4px">
  <li>Load-test with an <b>open model</b> measured from <b>scheduled time</b>; report p50/p95/p99 with hardware conditions.</li>
  <li>Ramp the rate to find the <b>knee</b>; capacity is a rate at a latency target, with safety margin.</li>
  <li>More concurrency than the bottleneck (CPUs, tickets) allows only adds queueing.</li>
  <li>Test with <b>production-sized data</b> and the <b>background jobs</b> that really run.</li>
</ul>`, 'xanh')}`,
  },
]);
