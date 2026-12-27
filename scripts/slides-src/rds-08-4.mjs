/**
 * rds-08-4 — Redis · Chapter 8 · Lesson 8.4 "When a worker dies: claiming, retries and dead letters" (slide EN, kiểu FU).
 * Nguồn: ngu-canh/bai-web.html (Chapter 8 · Lesson 8.4). Mọi lệnh và output redis-cli chép nguyên từ bài web.
 */
import { lamDeck, redisCli, js, term, runRedis, bang, two, cot, box, cards, icards, iconSvg, steps, flow, vsd, c } from './_rds-chung.mjs';

export const deck = {
  key: 'rds-08-4',
  code: 'RDS 8.4',
  title: 'When a worker dies: claiming, retries and dead letters',
  sub: 'XPENDING · XCLAIM · XAUTOCLAIM · sweeper · DLQ · JUSTID heartbeat',
};

/* SVG 1 (Slide 3): Ẩn dụ đời thường — thanh kẹp phiếu bếp khi nhân viên phục vụ bỏ ca. */
const waiterRailSvg = () => `<svg viewBox="0 0 1110 290" width="1110" height="290" font-family="Arial">
  <defs>
    <marker id="ar-r" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#c0392b"/></marker>
    <marker id="ar-g" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#2f7d4f"/></marker>
  </defs>
  <rect x="10" y="32" width="235" height="205" rx="14" fill="#fdf0ee" stroke="#c0392b" stroke-width="3" stroke-dasharray="8 5"/>
  <circle cx="127" cy="84" r="24" fill="#fff" stroke="#c0392b" stroke-width="3"/>
  <path d="M117,74 L137,94 M137,74 L117,94" stroke="#c0392b" stroke-width="4" stroke-linecap="round"/>
  <text x="127" y="138" text-anchor="middle" font-size="21" font-weight="800" fill="#a52a1d">Waiter #3 leaves</text>
  <text x="127" y="168" text-anchor="middle" font-size="17" fill="#555">mid-shift (pod killed)</text>
  <text x="127" y="198" text-anchor="middle" font-size="16" fill="#777">never marks orders done</text>

  <line x1="250" y1="136" x2="338" y2="136" stroke="#c0392b" stroke-width="3.5" stroke-dasharray="6 4" marker-end="url(#ar-r)"/>
  <text x="294" y="122" text-anchor="middle" font-size="16" font-weight="700" fill="#c0392b">abandoned</text>

  <rect x="345" y="14" width="420" height="236" rx="14" fill="#fff7ef" stroke="#e08a1e" stroke-width="3"/>
  <text x="555" y="45" text-anchor="middle" font-size="21" font-weight="800" fill="#b85a2b">Kitchen ticket rail (= PEL)</text>
  <line x1="365" y1="66" x2="745" y2="66" stroke="#404040" stroke-width="5" stroke-linecap="round"/>
  <g>
    <rect x="370" y="70" width="114" height="118" rx="8" fill="#fff" stroke="#e08a1e" stroke-width="2.5"/>
    <rect x="415" y="61" width="24" height="14" rx="3" fill="#404040"/>
    <text x="427" y="102" text-anchor="middle" font-size="18" font-weight="800" fill="#262626">#101</text>
    <text x="427" y="132" text-anchor="middle" font-size="16" font-family="Menlo,monospace" fill="#555">worker-3</text>
    <text x="427" y="164" text-anchor="middle" font-size="16" font-weight="700" fill="#c0392b">idle 2m</text>
  </g>
  <g>
    <rect x="498" y="70" width="114" height="118" rx="8" fill="#fff" stroke="#e08a1e" stroke-width="2.5"/>
    <rect x="543" y="61" width="24" height="14" rx="3" fill="#404040"/>
    <text x="555" y="102" text-anchor="middle" font-size="18" font-weight="800" fill="#262626">#102</text>
    <text x="555" y="132" text-anchor="middle" font-size="16" font-family="Menlo,monospace" fill="#555">worker-3</text>
    <text x="555" y="164" text-anchor="middle" font-size="16" font-weight="700" fill="#c0392b">idle 2m</text>
  </g>
  <g>
    <rect x="626" y="70" width="114" height="118" rx="8" fill="#fff" stroke="#e08a1e" stroke-width="2.5"/>
    <rect x="671" y="61" width="24" height="14" rx="3" fill="#404040"/>
    <text x="683" y="102" text-anchor="middle" font-size="18" font-weight="800" fill="#262626">#103</text>
    <text x="683" y="132" text-anchor="middle" font-size="16" font-family="Menlo,monospace" fill="#555">worker-3</text>
    <text x="683" y="164" text-anchor="middle" font-size="16" font-weight="700" fill="#c0392b">idle 2m</text>
  </g>
  <text x="555" y="224" text-anchor="middle" font-size="17" font-weight="700" fill="#404040">Records owner — never reassigns</text>

  <line x1="860" y1="136" x2="773" y2="136" stroke="#2f7d4f" stroke-width="3.5" marker-end="url(#ar-g)"/>
  <text x="817" y="122" text-anchor="middle" font-size="16" font-weight="700" fill="#2f7d4f">reclaims</text>

  <rect x="865" y="32" width="235" height="205" rx="14" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="3"/>
  <circle cx="982" cy="84" r="24" fill="#fff" stroke="#2f7d4f" stroke-width="3"/>
  <path d="M971,85 L979,93 L994,76" fill="none" stroke="#2f7d4f" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>
  <text x="982" y="138" text-anchor="middle" font-size="21" font-weight="800" fill="#1f6b40">Waiter #1 steps in</text>
  <text x="982" y="168" text-anchor="middle" font-size="17" fill="#555">(= your sweeper)</text>
  <text x="982" y="198" text-anchor="middle" font-size="16" fill="#404040">spots &amp; claims old slips</text>

  <text x="555" y="278" text-anchor="middle" font-size="18" font-weight="700" fill="#404040">The rail only tracks who took each slip. Rescuing abandoned work is your policy to run.</text>
</svg>`;

/* SVG 2 (Slide 4): Luồng Stream -> PEL -> worker-3 chết, 20 mục kẹt vĩnh viễn. */
const deadWorkerSvg = () => `<svg viewBox="0 0 1110 280" width="1110" height="280" font-family="Arial">
  <defs>
    <marker id="dw-o" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#b85a2b"/></marker>
    <marker id="dw-r" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#c0392b"/></marker>
  </defs>
  <rect x="8" y="38" width="218" height="190" rx="12" fill="#eef4fa" stroke="#336791" stroke-width="3"/>
  <text x="117" y="72" text-anchor="middle" font-size="21" font-weight="800" fill="#245077">Stream: orders</text>
  <rect x="22" y="90" width="190" height="34" rx="6" fill="#fff" stroke="#336791" stroke-width="1.8"/>
  <text x="117" y="113" text-anchor="middle" font-size="16" font-family="Menlo,monospace" fill="#262626">order 9 · amt 500</text>
  <rect x="22" y="132" width="190" height="34" rx="6" fill="#fff" stroke="#336791" stroke-width="1.8"/>
  <text x="117" y="155" text-anchor="middle" font-size="16" font-family="Menlo,monospace" fill="#262626">order 10 · amt 120</text>
  <rect x="22" y="174" width="190" height="34" rx="6" fill="#fff" stroke="#336791" stroke-width="1.8"/>
  <text x="117" y="197" text-anchor="middle" font-size="16" fill="#555">… 20 entries total</text>

  <line x1="230" y1="133" x2="378" y2="133" stroke="#b85a2b" stroke-width="3.5" marker-end="url(#dw-o)"/>
  <text x="306" y="116" text-anchor="middle" font-size="16" font-weight="800" fill="#b85a2b">XREADGROUP</text>
  <text x="306" y="158" text-anchor="middle" font-size="16" font-weight="700" font-family="Menlo,monospace" fill="#b85a2b">'&gt;'</text>

  <rect x="386" y="18" width="334" height="225" rx="12" fill="#fff7ef" stroke="#e08a1e" stroke-width="3"/>
  <text x="553" y="52" text-anchor="middle" font-size="21" font-weight="800" fill="#b85a2b">PEL (group: billing)</text>
  <text x="553" y="76" text-anchor="middle" font-size="16" fill="#555">tracks unacknowledged owners</text>
  <rect x="404" y="92" width="298" height="36" rx="6" fill="#fff" stroke="#e08a1e" stroke-width="1.8"/>
  <text x="553" y="116" text-anchor="middle" font-size="16" font-family="Menlo,monospace" fill="#262626">1755…003-0  →  worker-3</text>
  <rect x="404" y="136" width="298" height="36" rx="6" fill="#fff" stroke="#e08a1e" stroke-width="1.8"/>
  <text x="553" y="160" text-anchor="middle" font-size="16" font-family="Menlo,monospace" fill="#262626">1755…004-0  →  worker-3</text>
  <rect x="404" y="180" width="298" height="36" rx="6" fill="#fff" stroke="#e08a1e" stroke-width="1.8"/>
  <text x="553" y="204" text-anchor="middle" font-size="16" font-family="Menlo,monospace" fill="#555">… 18 more   →  worker-3</text>
  <text x="555" y="270" text-anchor="middle" font-size="18" font-weight="800" fill="#c0392b">Visible, unacknowledged, nobody's job — FOREVER</text>

  <line x1="724" y1="133" x2="838" y2="133" stroke="#c0392b" stroke-width="3.5" stroke-dasharray="7 5" marker-end="url(#dw-r)"/>
  <text x="783" y="116" text-anchor="middle" font-size="16" font-weight="700" fill="#c0392b">delivered</text>

  <rect x="846" y="38" width="256" height="190" rx="12" fill="#fdf0ee" stroke="#c0392b" stroke-width="3" stroke-dasharray="8 5"/>
  <text x="974" y="76" text-anchor="middle" font-size="22" font-weight="800" fill="#a52a1d">worker-3</text>
  <circle cx="974" cy="126" r="26" fill="#fff" stroke="#c0392b" stroke-width="3.5"/>
  <path d="M962,114 L986,138 M986,114 L962,138" stroke="#c0392b" stroke-width="4.5" stroke-linecap="round"/>
  <text x="974" y="182" text-anchor="middle" font-size="18" font-weight="700" fill="#a52a1d">Pod killed mid-batch</text>
  <text x="974" y="208" text-anchor="middle" font-size="16" fill="#555">never sends XACK</text>
</svg>`;

/* SVG 3 (Slide 5): Giải phẫu 4 trường của một dòng XPENDING. */
const xpendingAnatomySvg = () => `<svg viewBox="0 0 1110 140" width="1110" height="140" font-family="Arial">
  <rect x="4" y="6" width="296" height="48" rx="8" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <text x="152" y="37" text-anchor="middle" font-size="18" font-weight="800" font-family="Menlo,monospace" fill="#245077">"1755949301003-0"</text>
  <line x1="152" y1="54" x2="152" y2="78" stroke="#336791" stroke-width="2.5"/>
  <text x="152" y="102" text-anchor="middle" font-size="18" font-weight="800" fill="#245077">1. Entry ID</text>
  <text x="152" y="128" text-anchor="middle" font-size="16" fill="#555">exact stream item</text>

  <rect x="314" y="6" width="218" height="48" rx="8" fill="#eef4fa" stroke="#245077" stroke-width="2.5"/>
  <text x="423" y="37" text-anchor="middle" font-size="18" font-weight="800" font-family="Menlo,monospace" fill="#245077">"worker-3"</text>
  <line x1="423" y1="54" x2="423" y2="78" stroke="#245077" stroke-width="2.5"/>
  <text x="423" y="102" text-anchor="middle" font-size="18" font-weight="800" fill="#245077">2. Consumer</text>
  <text x="423" y="128" text-anchor="middle" font-size="16" fill="#555">current owner in PEL</text>

  <rect x="546" y="6" width="278" height="48" rx="8" fill="#fff7ef" stroke="#e08a1e" stroke-width="2.5"/>
  <text x="685" y="37" text-anchor="middle" font-size="18" font-weight="800" font-family="Menlo,monospace" fill="#b85a2b">(integer) 2014</text>
  <line x1="685" y1="54" x2="685" y2="78" stroke="#e08a1e" stroke-width="2.5"/>
  <text x="685" y="102" text-anchor="middle" font-size="18" font-weight="800" fill="#b85a2b">3. Idle ms since delivery</text>
  <text x="685" y="128" text-anchor="middle" font-size="16" fill="#555">finds abandoned work</text>

  <rect x="838" y="6" width="268" height="48" rx="8" fill="#fdf0ee" stroke="#c0392b" stroke-width="2.5"/>
  <text x="972" y="37" text-anchor="middle" font-size="18" font-weight="800" font-family="Menlo,monospace" fill="#a52a1d">(integer) 1</text>
  <line x1="972" y1="54" x2="972" y2="78" stroke="#c0392b" stroke-width="2.5"/>
  <text x="972" y="102" text-anchor="middle" font-size="18" font-weight="800" fill="#a52a1d">4. Delivery count</text>
  <text x="972" y="128" text-anchor="middle" font-size="16" fill="#555">finds poison messages</text>
</svg>`;

/* SVG 4 (Slide 8): 3 phần tử trả về của XAUTOCLAIM. */
const xautoclaimReplySvg = () => `<svg viewBox="0 0 1110 205" width="1110" height="205" font-family="Arial">
  <text x="555" y="24" text-anchor="middle" font-size="19" font-weight="800" fill="#404040">XAUTOCLAIM reply = 3-element array (scan + claim in one round trip)</text>

  <rect x="10" y="42" width="340" height="154" rx="12" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <rect x="24" y="54" width="36" height="30" rx="6" fill="#336791"/>
  <text x="42" y="75" text-anchor="middle" font-size="17" font-weight="800" fill="#fff">1)</text>
  <text x="72" y="76" font-size="20" font-weight="800" fill="#245077">Next cursor</text>
  <text x="180" y="116" text-anchor="middle" font-size="21" font-weight="800" font-family="Menlo,monospace" fill="#262626">"0-0"</text>
  <text x="180" y="148" text-anchor="middle" font-size="17" fill="#555">Pass back on next call;</text>
  <text x="180" y="174" text-anchor="middle" font-size="17" fill="#555">loop until it returns "0-0"</text>

  <rect x="385" y="42" width="340" height="154" rx="12" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <rect x="399" y="54" width="36" height="30" rx="6" fill="#2f7d4f"/>
  <text x="417" y="75" text-anchor="middle" font-size="17" font-weight="800" fill="#fff">2)</text>
  <text x="447" y="76" font-size="20" font-weight="800" fill="#1f6b40">Claimed entries</text>
  <text x="555" y="116" text-anchor="middle" font-size="16" font-weight="800" font-family="Menlo,monospace" fill="#262626">["1755…", order 9, amt 500]</text>
  <text x="555" y="148" text-anchor="middle" font-size="17" fill="#555">IDs + full payloads directly;</text>
  <text x="555" y="174" text-anchor="middle" font-size="17" fill="#555">ready to process right away</text>

  <rect x="760" y="42" width="340" height="154" rx="12" fill="#fff7ef" stroke="#e08a1e" stroke-width="2.5"/>
  <rect x="774" y="54" width="36" height="30" rx="6" fill="#e08a1e"/>
  <text x="792" y="75" text-anchor="middle" font-size="17" font-weight="800" fill="#fff">3)</text>
  <text x="822" y="76" font-size="20" font-weight="800" fill="#b85a2b">Deleted IDs (7.0+)</text>
  <text x="930" y="116" text-anchor="middle" font-size="18" font-weight="800" font-family="Menlo,monospace" fill="#262626">(empty array)</text>
  <text x="930" y="148" text-anchor="middle" font-size="17" fill="#555">In PEL but gone from stream;</text>
  <text x="930" y="174" text-anchor="middle" font-size="17" fill="#555">Redis auto-cleans them</text>
</svg>`;

/* SVG 5 (Slide 10): Hai vòng lặp tách biệt — Worker loop vs Sweeper loop. */
const twoLoopsSvg = () => `<svg viewBox="0 0 1110 308" width="1110" height="308" font-family="Arial">
  <defs>
    <marker id="tl-g" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#2f7d4f"/></marker>
    <marker id="tl-o" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#b85a2b"/></marker>
    <marker id="tl-r" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#c0392b"/></marker>
  </defs>
  <rect x="4" y="6" width="1102" height="114" rx="14" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="24" y="54" font-size="21" font-weight="800" fill="#1f6b40">Worker loop</text>
  <text x="24" y="82" font-size="16" fill="#555">fast · continuous</text>

  <rect x="200" y="26" width="265" height="74" rx="10" fill="#fff" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="332" y="56" text-anchor="middle" font-size="19" font-weight="800" fill="#1f6b40">XREADGROUP '&gt;'</text>
  <text x="332" y="82" text-anchor="middle" font-size="16" fill="#555">drain new entries fast</text>
  <line x1="468" y1="63" x2="512" y2="63" stroke="#2f7d4f" stroke-width="3" marker-end="url(#tl-g)"/>

  <rect x="518" y="26" width="255" height="74" rx="10" fill="#fff" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="645" y="56" text-anchor="middle" font-size="19" font-weight="800" fill="#1f6b40">handle(message)</text>
  <text x="645" y="82" text-anchor="middle" font-size="16" fill="#555">run business logic</text>
  <line x1="776" y1="63" x2="820" y2="63" stroke="#2f7d4f" stroke-width="3" marker-end="url(#tl-g)"/>

  <rect x="826" y="26" width="256" height="74" rx="10" fill="#fff" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="954" y="56" text-anchor="middle" font-size="19" font-weight="800" fill="#1f6b40">XACK</text>
  <text x="954" y="82" text-anchor="middle" font-size="16" fill="#555">remove from PEL</text>

  <rect x="4" y="138" width="1102" height="162" rx="14" fill="#fff7ef" stroke="#e08a1e" stroke-width="2.5"/>
  <text x="24" y="206" font-size="21" font-weight="800" fill="#b85a2b">Sweeper loop</text>
  <text x="24" y="234" font-size="16" fill="#555">slow · every 30s</text>

  <rect x="200" y="180" width="235" height="78" rx="10" fill="#fff" stroke="#e08a1e" stroke-width="2.5"/>
  <text x="317" y="212" text-anchor="middle" font-size="19" font-weight="800" fill="#b85a2b">XAUTOCLAIM</text>
  <text x="317" y="238" text-anchor="middle" font-size="16" fill="#555">idle &gt;= MIN_IDLE</text>
  <line x1="438" y1="219" x2="480" y2="219" stroke="#b85a2b" stroke-width="3" marker-end="url(#tl-o)"/>

  <rect x="486" y="180" width="235" height="78" rx="10" fill="#fff" stroke="#336791" stroke-width="2.5"/>
  <text x="603" y="212" text-anchor="middle" font-size="19" font-weight="800" fill="#245077">XPENDING count</text>
  <text x="603" y="238" text-anchor="middle" font-size="16" fill="#555">deliveries &gt; MAX?</text>

  <path d="M724,205 L780,180" stroke="#2f7d4f" stroke-width="3" marker-end="url(#tl-g)"/>
  <path d="M724,233 L780,256" stroke="#c0392b" stroke-width="3" marker-end="url(#tl-r)"/>

  <rect x="786" y="152" width="296" height="58" rx="10" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="934" y="188" text-anchor="middle" font-size="18" font-weight="800" fill="#1f6b40">No → handle() + XACK</text>

  <rect x="786" y="226" width="296" height="58" rx="10" fill="#fdf0ee" stroke="#c0392b" stroke-width="2.5"/>
  <text x="934" y="262" text-anchor="middle" font-size="18" font-weight="800" fill="#a52a1d">Yes → orders:dead + XACK</text>
</svg>`;

/* SVG 6 (Slide 16): Bẫy min-idle-time quá ngắn -> chạy trùng & bão thử lại tự khuếch đại. */
const retryStormSvg = () => `<svg viewBox="0 0 1110 250" width="1110" height="250" font-family="Arial">
  <rect x="520" y="38" width="180" height="120" rx="6" fill="#c0392b" opacity="0.12" stroke="#c0392b" stroke-width="2" stroke-dasharray="5 4"/>

  <line x1="520" y1="28" x2="520" y2="210" stroke="#e08a1e" stroke-width="3" stroke-dasharray="7 5"/>
  <text x="520" y="20" text-anchor="middle" font-size="17" font-weight="800" fill="#b85a2b">min-idle-time (30s) expires</text>

  <line x1="880" y1="28" x2="880" y2="210" stroke="#c0392b" stroke-width="3" stroke-dasharray="7 5"/>
  <text x="880" y="20" text-anchor="middle" font-size="17" font-weight="800" fill="#c0392b">claimed AGAIN (storm!)</text>

  <line x1="160" y1="212" x2="1072" y2="212" stroke="#404040" stroke-width="2.5"/>
  <g font-size="16" fill="#555" text-anchor="middle">
    <line x1="160" y1="206" x2="160" y2="218" stroke="#404040" stroke-width="2"/><text x="160" y="240">t = 0s</text>
    <line x1="520" y1="206" x2="520" y2="218" stroke="#b85a2b" stroke-width="2.5"/><text x="520" y="240" font-weight="700" fill="#b85a2b">30s</text>
    <line x1="700" y1="206" x2="700" y2="218" stroke="#404040" stroke-width="2"/><text x="700" y="240">45s</text>
    <line x1="880" y1="206" x2="880" y2="218" stroke="#c0392b" stroke-width="2.5"/><text x="880" y="240" font-weight="700" fill="#c0392b">60s</text>
    <line x1="1060" y1="206" x2="1060" y2="218" stroke="#404040" stroke-width="2"/><text x="1060" y="240">75s</text>
  </g>

  <text x="20" y="67" font-size="19" font-weight="800" fill="#245077">worker-1</text>
  <rect x="160" y="42" width="540" height="36" rx="8" fill="#336791"/>
  <text x="430" y="66" text-anchor="middle" font-size="17" font-weight="700" fill="#fff">Legitimate 45s job (still actively running)</text>

  <rect x="530" y="85" width="160" height="24" rx="5" fill="#fff" stroke="#c0392b" stroke-width="1.8"/>
  <text x="610" y="102" text-anchor="middle" font-size="16" font-weight="800" fill="#c0392b">2× DUPLICATE</text>

  <text x="20" y="141" font-size="19" font-weight="800" fill="#a52a1d">worker-2</text>
  <rect x="520" y="116" width="540" height="36" rx="8" fill="#c0392b"/>
  <text x="790" y="140" text-anchor="middle" font-size="17" font-weight="700" fill="#fff">Sweeper claims → SAME job runs twice!</text>

  <text x="20" y="190" font-size="19" font-weight="800" fill="#a52a1d">worker-3</text>
  <rect x="880" y="166" width="180" height="34" rx="7" fill="#a52a1d"/>
  <text x="970" y="189" text-anchor="middle" font-size="16" font-weight="700" fill="#fff">3rd copy starts…</text>
</svg>`;

/* SVG 7 (Slide 17): Đồ thị răng cưa nhịp tim XCLAIM ... JUSTID cho việc dài. */
const heartbeatSvg = () => `<svg viewBox="0 0 1110 250" width="1110" height="250" font-family="Arial">
  <line x1="95" y1="20" x2="95" y2="202" stroke="#404040" stroke-width="2.5"/>
  <line x1="95" y1="202" x2="1060" y2="202" stroke="#404040" stroke-width="2.5"/>
  <text x="82" y="66" text-anchor="end" font-size="16" font-weight="700" fill="#c0392b">60s</text>
  <text x="82" y="159" text-anchor="end" font-size="16" fill="#555">20s</text>
  <text x="82" y="206" text-anchor="end" font-size="16" fill="#555">0s</text>
  <text x="26" y="114" text-anchor="middle" font-size="16" fill="#555" transform="rotate(-90 26 114)">idle time</text>

  <line x1="95" y1="60" x2="1060" y2="60" stroke="#c0392b" stroke-width="2.5" stroke-dasharray="8 5"/>
  <text x="110" y="46" text-anchor="start" font-size="17" font-weight="800" fill="#c0392b">MIN_IDLE = 60s (sweeper threshold)</text>

  <polyline points="95,202 220,155 220,202 345,155 345,202 470,155 470,202 535,177" fill="none" stroke="#2f7d4f" stroke-width="4" stroke-linejoin="round"/>
  <circle cx="220" cy="155" r="6" fill="#336791"/>
  <circle cx="345" cy="155" r="6" fill="#336791"/>
  <circle cx="470" cy="155" r="6" fill="#336791"/>
  <text x="220" y="138" text-anchor="middle" font-size="16" font-weight="700" fill="#245077">XCLAIM … JUSTID</text>
  <text x="345" y="138" text-anchor="middle" font-size="16" font-weight="700" fill="#245077">heartbeat</text>
  <text x="470" y="138" text-anchor="middle" font-size="16" font-weight="700" fill="#245077">heartbeat</text>
  <text x="110" y="94" text-anchor="start" font-size="17" font-weight="800" fill="#1f6b40">Worker alive: idle resets to 0 · deliveries stays 1</text>

  <line x1="535" y1="74" x2="535" y2="202" stroke="#c0392b" stroke-width="2.5" stroke-dasharray="5 5"/>
  <text x="535" y="230" text-anchor="middle" font-size="17" font-weight="800" fill="#c0392b">worker crashes</text>

  <line x1="535" y1="177" x2="845" y2="60" stroke="#c0392b" stroke-width="4"/>
  <circle cx="535" cy="177" r="5" fill="#c0392b"/>
  <circle cx="845" cy="60" r="8" fill="#c0392b" stroke="#fff" stroke-width="2.5"/>
  <text x="866" y="96" font-size="17" font-weight="800" fill="#c0392b">Crosses 60s →</text>
  <text x="866" y="120" font-size="17" font-weight="800" fill="#c0392b">sweeper reclaims!</text>
  <text x="1054" y="230" text-anchor="end" font-size="16" fill="#555">elapsed time →</text>
</svg>`;

export const slides = lamDeck({ chuong: 'Chapter 8 — Pub/Sub and Streams', bai: '8.4' }, [
  { cover: true, t: 'When a worker dies:<br>claiming, retries &amp; dead letters', sub: 'Recovering stuck entries in Redis Streams —<br>XPENDING, XAUTOCLAIM, sweepers and DLQs.' },

  { t: 'What you will get from this lesson', to: true, body: `
<ul>
<li>How to spot stuck entries and ghost consumers with ${c('XPENDING')} &amp; ${c('XINFO CONSUMERS')}</li>
<li>Manual ${c('XCLAIM')} (and its ${c('JUSTID')} trap) vs modern one-trip ${c('XAUTOCLAIM')}</li>
<li>How to structure a <b>separate sweeper loop</b> that recovers abandoned work</li>
<li>How to stop poison messages with a <b>retry cap</b> and an atomic <b>dead-letter stream</b></li>
<li>How to size ${c('min-idle-time')} from p99 and heartbeat long jobs without duplicate runs</li>
</ul>
${box('The core truth of Redis Streams', 'A consumer group records who took each entry in the <b>PEL</b> (Pending Entries List) — and then does <b>nothing</b> about it. Redis gives you the tools; <b>the recovery policy is yours to write</b>.', 'lam')}` },

  { t: 'Everyday example first: the waiter who walked out', body: `
${waiterRailSvg()}
${two(
  box('What Redis does for you', 'Pins every delivered entry to the worker’s name in the <b>PEL</b> until that worker calls ' + c('XACK') + '.', 'lam'),
  box('What YOU must build', 'A coworker (<b>sweeper</b>) who periodically scans for old slips, reclaims them, or escalates broken ones.', 'xanh'),
)}` },

  { t: 'The silent leak: when a worker dies mid-batch', body: `
${deadWorkerSvg()}
<p style="font-size:22px;margin:0">If ${c('worker-3')} takes 20 entries and its pod is killed, those 20 entries sit in the pending list forever — other live workers reading ${c('>')} never see them.</p>
${two(
  box('Consumer group ≠ job runner', 'There is no built-in visibility timeout or auto-requeue. Unacknowledged entries wait indefinitely.', 'do2'),
  box('Your recovery toolkit', c('XPENDING') + ' to inspect · ' + c('XCLAIM') + ' / ' + c('XAUTOCLAIM') + ' to reassign · ' + c('orders:dead') + ' for poison.', 'xanh'),
)}` },

  { t: 'Finding what is stuck: XPENDING &amp; XINFO CONSUMERS', body: `
${runRedis(`redis-cli XADD orders '*' order 9 amount 500 >/dev/null
redis-cli XREADGROUP GROUP billing worker-3 COUNT 5 STREAMS orders '>' >/dev/null
sleep 2
redis-cli XPENDING orders billing IDLE 1000 - + 10   # 6.2+: filter by idle
redis-cli XINFO CONSUMERS orders billing | grep -A1 -E "worker-3|idle"`,
`1) 1) "1755949301003-0"
   2) "worker-3"
   3) (integer) 2014
   4) (integer) 1
1) "name"
2) "worker-3"
5) "idle"
6) (integer) 2014`, { hl: [4], hlOut: [3, 4] })}
${xpendingAnatomySvg()}` },

  { t: 'Reading XPENDING safely — and ghost consumers', body: `
${bang(['Form', 'Command', 'What it returns', 'When to use'], [
  ['Summary', c('XPENDING key group'), 'Total count, min/max ID, per-consumer count', 'Cheap, safe to poll for dashboards'],
  ['Detail', c('XPENDING key group - + N'), 'Up to N rows (4 fields each)', 'Always bound with N; avoid huge pulls'],
  ['IDLE filter', c('XPENDING key group IDLE ms - + N'), 'Only entries idle ≥ ms (Redis 6.2+)', 'Server-side filter — vital at 100k+ PEL'],
], { crit: true, co: 19 })}
${two(
  box('Idle = since delivery, NOT since alive', 'A consumer happily processing a slow job looks <b>identical</b> to one that died. Your threshold must exceed your slowest legitimate handler.', 'do2'),
  box('Dead consumers keep their name forever', 'Consumers are never garbage-collected. Random pod names leave thousands of ghosts in ' + c('XINFO CONSUMERS') + ' — use stable names (8.3) + ' + c('XGROUP DELCONSUMER') + ' once pending is empty.', 'lam'),
)}` },

  { t: 'Manual recovery: XCLAIM and the JUSTID flag', body: `
${runRedis(`# Manual: take specific entries idle for more than 60s
redis-cli XCLAIM orders billing worker-1 60000 1755949301003-0
# JUSTID skips returning the payload and does not bump the delivery counter
redis-cli XCLAIM orders billing worker-1 60000 1755949301003-0 JUSTID`,
`1) 1) "1755949301003-0"
   2) 1) "order"
      2) "9"
      3) "amount"
      4) "500"
1) "1755949301003-0"`, { hl: [2, 4], hlOut: [1, 6] })}
${two(
  box('min-idle-time is the safety check', 'Claim succeeds <b>only</b> if pending ≥ 60,000 ms. Safe to run concurrently: the first claimer resets idle time to <b>0</b>, so a second claimer finds nothing to take.', 'xanh'),
  box('JUSTID side effect: counter stays frozen', 'Skips the payload and <b>does not bump the delivery count</b>. Great for reassigning ownership or heartbeats — dangerous for retries, because poison entries never trip a max-retries check.', 'do2'),
)}` },

  { t: 'Modern recovery: XAUTOCLAIM (Redis 6.2+)', body: `
${runRedis(`# Automatic: scan and claim in one command (6.2+)
redis-cli XAUTOCLAIM orders billing worker-1 60000 0 COUNT 10`,
`1) "0-0"
2) 1) 1) "1755949301003-0"
      2) 1) "order"
         2) "9"
         3) "amount"
         4) "500"
3) (empty array)`, { hl: [2], hlOut: [1, 2, 7] })}
${xautoclaimReplySvg()}` },

  { t: 'XCLAIM vs XAUTOCLAIM: claiming is not delivering', body: `
${bang(['Criterion', 'XPENDING + XCLAIM', 'XCLAIM … JUSTID', 'XAUTOCLAIM (6.2+)'], [
  ['Round trips', '2+ (find IDs, then claim)', '2+ (manual IDs)', '<span class="xanh">1 (scan + claim together)</span>'],
  ['Returns payload?', 'Yes', 'No (IDs only)', '<span class="xanh">Yes (ready to process)</span>'],
  ['Bumps delivery count?', 'Yes', '<span class="do">No (stays unchanged)</span>', 'Yes'],
  ['Cleans deleted PEL IDs?', 'No (manual cleanup)', 'No', '<span class="xanh">Yes (Redis 7.0+ 3rd array)</span>'],
  ['Best for', 'Legacy Redis (&lt; 6.2)', 'Supervisor move / heartbeat', '<span class="xanh">Modern production sweepers</span>'],
], { crit: true, co: 18 })}
${box('Claiming changes the owner in the PEL — it does not push', 'After a plain ' + c('XCLAIM') + ', the entry simply belongs to the new consumer, who will see it on its next ' + c('XREADGROUP … STREAMS s 0') + '. ' + c('XAUTOCLAIM') + ' hands you the payload directly, which is why it composes cleanly with a sweeper that also processes.', 'lam')}` },

  { t: 'Architecture: worker loop vs sweeper loop', body: `
${twoLoopsSvg()}
${two(
  box('Safe on every worker — or just one', 'Every <b>30 seconds</b> is plenty. Running a sweeper on every worker is safe because ' + c('min-idle-time') + ' ensures only one wins each entry; running it in one dedicated process is fine too.', 'xanh'),
  box('No sweeper = silent business loss', 'Without a sweeper, the PEL is a leak with real consequences: orders held by a crashed pod are simply <b>never processed</b>.', 'do2'),
)}` },

  { t: 'The sweeper loop (1/2): scanning with a cursor', body: `
${two(
  js(`const MIN_IDLE = 60_000; // > slowest handler
const MAX_DELIVERIES = 5;

async function sweep() {
  let cursor = '0-0';
  do {
    const res = await redis.xAutoClaim(
      STREAM, GROUP, CONSUMER, MIN_IDLE, cursor, { COUNT: 50 },
    );
    cursor = res.nextId;
    // … check delivery count & handle (next slide)
  } while (cursor !== '0-0');
}
setInterval(() => sweep().catch(log.error), 30_000);`, { sm: true, hl: [1, 7, 8, 12, 14] }),
  steps([
    'Set ' + c('MIN_IDLE') + ' above your slowest legitimate handler and cap retries with ' + c('MAX_DELIVERIES') + '.',
    'Start at cursor ' + c("'0-0'") + ' and claim a bounded batch (' + c('COUNT: 50') + ').',
    'Advance ' + c('cursor = res.nextId') + ' until Redis returns ' + c("'0-0'") + ' (scan complete).',
    'Run on a separate ' + c('setInterval') + ' (30s) — never bolted onto the hot worker loop.',
  ]),
  'r64'
)}
${box('Why a bounded COUNT?', 'Claiming 50 entries per round trip keeps Redis responsive and prevents one worker from hoarding thousands of reclaimed jobs at once.', 'lam')}` },

  { t: 'The sweeper loop (2/2): retry cap &amp; handling', body: `
${js(`for (const { id, message } of res.messages) {
  // How many times has this been handed out? XPENDING knows.
  const [row] = await redis.xPendingRange(STREAM, GROUP, id, id, 1);
  if (row && row.deliveriesCounter > MAX_DELIVERIES) {
    await deadLetter(id, message, row.deliveriesCounter);
    continue;
  }
  try {
    await handle(message);
    await redis.xAck(STREAM, GROUP, id);
  } catch (err) {
    log.warn({ id, err }, 'reclaimed entry failed again');
  }
}`, { sm: true, hl: [3, 4, 5, 9, 10] })}
${two(
  box('Why call xPendingRange for each id?', c('XAUTOCLAIM') + ' returns the payload, not the delivery count. ' + c('XPENDING') + ' holds ' + c('deliveriesCounter') + ' — the only signal separating poison from transient glitches.', 'lam'),
  box('Notice the catch block: NO XACK', 'On failure we log and leave the entry in the PEL. The next sweep retries it — until ' + c('deliveriesCounter > 5') + ' routes it to ' + c('deadLetter()') + '.', 'do2'),
)}` },

  { t: 'Poison messages &amp; atomic dead-lettering', body: `
${js(`async function deadLetter(id, message, deliveries) {
  await redis.multi()
    .xAdd('orders:dead', '*', {
      ...message,
      _origId:      id,
      _deliveries:  String(deliveries),
      _failedAt:    String(Date.now()),
    })
    .xAck(STREAM, GROUP, id)        // ← stop the redelivery loop
    .exec();
  metrics.increment('stream.deadletter', { stream: STREAM });
}`, { sm: true, hl: [2, 3, 9, 10] })}
${two(
  box('A poison entry never stops on its own', 'Malformed JSON, a deleted user, or a handler bug throws on <b>every</b> sweep forever, burning a worker slot each time until the retry cap cuts it off.', 'do2'),
  box('Copy first, XACK second — in one MULTI', c('XACK') + ' breaks the redelivery loop. Wrapping ' + c('XADD') + ' + ' + c('XACK') + ' in one ' + c('MULTI') + ' (Lesson 7.1) ensures you never lose the message between the two.', 'xanh'),
)}` },

  { t: 'Operating a dead-letter stream (DLQ)', body: `
${flow([
  { t: '1. Poison entry', s: 'deliveries &gt; 5', mau: '#c0392b' },
  { t: '2. Atomic DLQ', s: 'MULTI: XADD + XACK', mau: '#336791' },
  { t: '3. Alert human', s: 'deadletter metric &gt; 0', mau: '#e08a1e' },
  { t: '4. Fix &amp; replay', s: 're-add to orders', mau: '#2f7d4f' },
], { h: 136, fs: 21 })}
${icards([
  [iconSvg('<path d="M9 5H7a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V7a2 2 0 0 0-2-2h-2"/><rect x="9" y="3" width="6" height="4" rx="1"/><path d="M9 12h6M9 16h4"/>', '#336791'),
    'Keep _origId &amp; count', 'The DLQ assigns a brand-new stream ID. Storing ' + c('_origId') + ', ' + c('_deliveries') + ' and ' + c('_failedAt') + ' lets you correlate back to logs.'],
  [iconSvg('<path d="M18 8a6 6 0 0 0-12 0c0 7-3 9-3 9h18s-3-2-3-9"/><path d="M13.73 21a2 2 0 0 1-3.46 0"/>', '#c0392b'),
    'Alert on the counter', 'A DLQ nobody reads is a <b>deleted message</b> — worse than none, because it creates the illusion of a safety net.'],
  [iconSvg('<polyline points="23 4 23 10 17 10"/><path d="M20.49 15a9 9 0 1 1-2.12-9.36L23 10"/>', '#2f7d4f'),
    'Replay deliberately', 'Once the bug is fixed, a small script reads ' + c('orders:dead') + ' and re-adds entries to ' + c('orders') + ' — the payoff for keeping payloads.'],
  [iconSvg('<path d="M3 6h18M7 12h10M10 18h4"/>', '#e08a1e'),
    'Bound with MAXLEN ~', 'Cap ' + c('orders:dead') + ' with ' + c('MAXLEN ~') + ' just like any other stream (Lesson 8.2) so a bad deploy cannot exhaust RAM.'],
], 2, { fs: 18 })}` },

  { t: 'What healthy numbers look like', body: two(
    cot(
      redisCli('redis-cli XINFO GROUPS orders', { sm: true }),
      term(`1)  1) "name"
    2) "billing"
    3) "consumers"
    4) (integer) 4
    5) "pending"
    6) (integer) 7
    7) "last-delivered-id"
    8) "1755949399120-0"
    9) "entries-read"
   10) (integer) 184203
   11) "lag"
   12) (integer) 12`, { sm: true, hl: [6, 12] }),
      box('Healthy group', '<b>lag: 12</b> out of <b>184,203</b> read — workers keep pace with traffic.', 'xanh'),
    ),
    cot(
      redisCli(`redis-cli XPENDING orders billing
redis-cli XLEN orders:dead`, { sm: true }),
      term(`1) (integer) 7
2) "1755949399101-0"
3) "1755949399120-0"
4) 1) 1) "worker-1"
      2) "2"
   2) 1) "worker-2"
      2) "3"
   3) 1) "worker-3"
      2) "2"
(integer) 0`, { sm: true, hl: [1, 10] }),
      box('Healthy PEL &amp; DLQ', '<b>7</b> in-flight entries spread across 3 active workers · ' + c('orders:dead') + ' = <b>0</b>.', 'lam'),
    ),
  ) },

  { t: 'Pitfall: min-idle-time shorter than a slow job', body: `
${retryStormSvg()}
${vsd(
  `<p style="font-size:19px;margin:0"><b>Set min-idle-time = 1.5× average</b> (e.g. 30s for a 45s job)</p>
   <p style="font-size:18px;margin:6px 0 0">Steals work from a live worker → runs twice concurrently. Non-idempotent handlers cause <b>duplicate charges</b> (e.g. 300k instead of 100k VND in Node.js 13.3), duplicate emails, double stock decrements — and the extra load triggers a <b>self-amplifying retry storm</b>.</p>`,
  `<p style="font-size:19px;margin:0"><b>Set min-idle-time = 5×–10× measured p99</b></p>
   <p style="font-size:18px;margin:6px 0 0">Gives slow jobs wide safety margin so healthy workers finish unmolested. Pair with <b>idempotent handlers</b> (Lesson 8.3: unique key / idempotency key) so even a rare redelivery never charges twice.</p>`,
)}` },

  { t: 'Long jobs: the JUSTID heartbeat', body: `
${heartbeatSvg()}
${two(
  box('Why XCLAIM … JUSTID works as a heartbeat', 'For jobs legitimately taking minutes, the worker calls ' + c('XCLAIM orders billing worker-1 0 <id> JUSTID') + ' every few seconds. It resets the idle clock to <b>0</b> and proves liveness <b>without</b> bumping the delivery count.', 'xanh'),
  box('Same pattern as a lock watchdog (Lesson 7.5)', 'While the worker is alive, heartbeats keep the timeout at bay. The instant the worker crashes, silence lets idle time cross ' + c('MIN_IDLE') + ' so the sweeper takes over cleanly.', 'lam'),
)}` },

  { t: 'Exercise: recover a dead worker &amp; spot the bug', body: `
<p style="margin:0;font-size:22px">Your <b>billing</b> group reads ${c('orders')}. Handler <b>p99 = 8s</b> (max normal runtime = 12s). ${c('worker-3')} crashes mid-batch with 5 pending entries.</p>
${steps([
  'Which single Redis 6.2+ command should ' + c('worker-1') + ' use to reclaim stuck entries, and what ' + c('min-idle-time') + ' would you choose?',
  'One entry has malformed JSON and always throws. Why does ' + c('XCLAIM … JUSTID') + ' break your ' + c('MAX_DELIVERIES = 5') + ' check?',
  'You copy that poison entry to ' + c('orders:dead') + '. What second command must run in the same ' + c('MULTI') + ', and why?',
])}
${box('Solution', '1) ' + c('XAUTOCLAIM orders billing worker-1 60000 0 COUNT 50') + ' — 60,000 ms (~7.5× p99, inside 5×–10×).<br>2) ' + c('JUSTID') + ' does <b>not</b> increment the delivery counter, so the poison entry never crosses 5.<br>3) ' + c('XACK orders billing <id>') + ' in the same ' + c('MULTI') + ' — breaks the redelivery loop without risking message loss.', 'xanh')}` },

  { t: 'Check yourself', to: true, giua: true, body: `
<ol>
<li>What happens to a crashed worker’s pending entries if you do <b>not</b> run a sweeper?</li>
<li>What are the <b>three elements</b> returned by ${c('XAUTOCLAIM')} in Redis 7.0+?</li>
<li>What goes wrong when ${c('min-idle-time')} is shorter than your slowest job — and what are the <b>two defenses</b>?</li>
</ol>
${box('Answers', '1) They stay in the PEL forever — visible, unacknowledged, and never processed.<br>2) Next cursor (loop until ' + c('0-0') + '), claimed entries with payloads, and deleted IDs cleaned from the PEL.<br>3) The sweeper steals live work &amp; runs it concurrently (self-amplifying duplicates); defend with <b>5×–10× p99</b> (plus ' + c('JUSTID') + ' heartbeats for multi-minute jobs) and <b>idempotent handlers</b>.', 'xanh')}` },

  { t: 'Summary &amp; key terms', body: `
${cards([
  ['XPENDING', 'Inspects the PEL: who owns what, how long idle, and delivery count.'],
  ['XCLAIM', 'Transfers specific pending IDs if idle ≥ min-idle-time.'],
  ['XAUTOCLAIM', 'Modern sweeper (6.2+): cursor, one round trip, auto-cleans deleted PEL IDs (7.0+).'],
  ['min-idle-time', 'Safety interlock: too long = slow recovery; too short = duplicate runs.'],
  ['Sweeper', 'Separate periodic loop you must run — Redis records PEL but never acts on it.'],
  ['JUSTID heartbeat', c('XCLAIM … JUSTID') + ' resets idle time on long jobs without bumping deliveries.'],
], 3)}
<ul style="font-size:20px;gap:4px">
<li><b>No sweeper = dropped work</b>: run a periodic ${c('XAUTOCLAIM')} loop and cap poison retries into ${c('orders:dead')} via ${c('MULTI')} (${c('XADD')} + ${c('XACK')}).</li>
<li><b>Size ${c('min-idle-time')} at 5×–10× p99</b>, alert on DLQ growth, and make handlers idempotent.</li>
</ul>
${box('Practice &amp; Applied Next', 'Graded lab on Code Lab: <b>cuongthai.com/code-lab/redis</b> (kill a consumer, build the sweeper + DLQ, reproduce double-processing) · See also <b>Node.js Lesson 13.3</b>: idempotent handlers so retries never charge twice.', 'lam')}` },
]);
