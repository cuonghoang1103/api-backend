/**
 * rds-05-2 — Redis · Chapter 5 · Lesson 5.2 "Encoding and memory: the trick that saves gigabytes" (slide EN, kiểu FU).
 * Nguồn: ngu-canh/bai-web.html (Redis · Chapter 5 · Lesson 5.2).
 * Mọi lệnh và output đều lấy trực tiếp từ bản chạy thật trong bài web.
 */
import { lamDeck, redisCli, js, runRedis, bang, two, box, steps, icards, iconSvg, flow, vsd, c } from './_rds-chung.mjs';

export const deck = {
  key: 'rds-05-2',
  code: 'RDS 5.2',
  title: 'Encoding and memory: the trick that saves gigabytes',
  sub: 'listpack · hashtable · bucketing · MEMORY USAGE · --memkeys',
};

/* SVG 1: Ẩn dụ đời thường — 1 triệu hộp ship riêng lẻ vs 10.000 khay chia ô gọn. */
const shippingBox = () => `<svg viewBox="0 0 1110 275" width="1110" height="275" font-family="Arial">
  <defs><marker id="ar1" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#b85a2b"/></marker></defs>
  <rect x="10" y="10" width="515" height="255" rx="14" fill="#fdf0ee" stroke="#c0392b" stroke-width="2.5"/>
  <text x="267" y="42" text-anchor="middle" font-size="21" font-weight="800" fill="#a52a1d">1,000,000 separate shipping boxes</text>
  <g stroke="#c0392b" stroke-width="2">
    <rect x="42" y="62" width="98" height="82" rx="8" fill="#fff"/>
    <line x1="42" y1="84" x2="140" y2="84" stroke="#e3a59c"/>
    <rect x="54" y="68" width="44" height="10" rx="2" fill="#f7c8c2" stroke="none"/>
    <text x="91" y="122" text-anchor="middle" font-size="16" font-weight="700" fill="#a52a1d" stroke="none">1 item</text>
    <rect x="158" y="62" width="98" height="82" rx="8" fill="#fff"/>
    <line x1="158" y1="84" x2="256" y2="84" stroke="#e3a59c"/>
    <rect x="170" y="68" width="44" height="10" rx="2" fill="#f7c8c2" stroke="none"/>
    <text x="207" y="122" text-anchor="middle" font-size="16" font-weight="700" fill="#a52a1d" stroke="none">1 item</text>
    <rect x="274" y="62" width="98" height="82" rx="8" fill="#fff"/>
    <line x1="274" y1="84" x2="372" y2="84" stroke="#e3a59c"/>
    <rect x="286" y="68" width="44" height="10" rx="2" fill="#f7c8c2" stroke="none"/>
    <text x="323" y="122" text-anchor="middle" font-size="16" font-weight="700" fill="#a52a1d" stroke="none">1 item</text>
    <rect x="390" y="62" width="98" height="82" rx="8" fill="#fff"/>
    <line x1="390" y1="84" x2="488" y2="84" stroke="#e3a59c"/>
    <rect x="402" y="68" width="44" height="10" rx="2" fill="#f7c8c2" stroke="none"/>
    <text x="439" y="122" text-anchor="middle" font-size="16" font-weight="700" fill="#a52a1d" stroke="none">1 item</text>
  </g>
  <text x="267" y="176" text-anchor="middle" font-size="18" fill="#555">… × 1,000,000 boxes, each with its own label &amp; padding</text>
  <rect x="34" y="196" width="467" height="50" rx="9" fill="#fff" stroke="#e3a59c" stroke-width="2"/>
  <text x="267" y="227" text-anchor="middle" font-size="18" font-weight="800" fill="#a52a1d">Mostly cardboard &amp; labels — tiny items inside</text>

  <line x1="533" y1="138" x2="575" y2="138" stroke="#b85a2b" stroke-width="4" marker-end="url(#ar1)"/>

  <rect x="585" y="10" width="515" height="255" rx="14" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="842" y="42" text-anchor="middle" font-size="21" font-weight="800" fill="#1f6b40">10,000 compact divider trays</text>
  <rect x="630" y="62" width="424" height="82" rx="10" fill="#fff" stroke="#2f7d4f" stroke-width="3"/>
  <g stroke="#9fd0b2" stroke-width="2">
    <line x1="683" y1="62" x2="683" y2="144"/><line x1="736" y1="62" x2="736" y2="144"/>
    <line x1="789" y1="62" x2="789" y2="144"/><line x1="842" y1="62" x2="842" y2="144"/>
    <line x1="895" y1="62" x2="895" y2="144"/><line x1="948" y1="62" x2="948" y2="144"/>
    <line x1="1001" y1="62" x2="1001" y2="144"/>
  </g>
  <g font-family="Menlo,monospace" font-size="17" font-weight="700" fill="#1f6b40" text-anchor="middle">
    <text x="656" y="110">0</text><text x="709" y="110">1</text><text x="762" y="110">2</text><text x="815" y="110">3</text>
    <text x="868" y="110">4</text><text x="921" y="110">…</text><text x="974" y="110">98</text><text x="1027" y="110">99</text>
  </g>
  <text x="842" y="176" text-anchor="middle" font-size="18" fill="#555">100 items packed tight in one tray (1 label per tray)</text>
  <rect x="609" y="196" width="467" height="50" rx="9" fill="#fff" stroke="#9fd0b2" stroke-width="2"/>
  <text x="842" y="227" text-anchor="middle" font-size="18" font-weight="800" fill="#1f6b40">100× fewer labels → 3.4× less memory</text>
</svg>`;

/* SVG 2: Cấu trúc bộ nhớ thật — listpack phẳng liền mạch vs hashtable nhiều con trỏ. */
const memLayout = () => `<svg viewBox="0 0 1110 305" width="1110" height="305" font-family="Arial">
  <defs><marker id="ar2" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#c0392b"/></marker></defs>
  <rect x="10" y="6" width="1090" height="126" rx="12" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="28" y="36" font-size="21" font-weight="800" fill="#1f6b40">listpack — one flat, contiguous byte block</text>
  <text x="1080" y="36" text-anchor="end" font-size="17" font-weight="700" fill="#1f6b40">h1 (3 fields): 96 bytes</text>
  <g font-family="Menlo,monospace" text-anchor="middle">
    <rect x="28" y="52" width="58" height="44" fill="#d8efe0" stroke="#2f7d4f" stroke-width="2"/><text x="57" y="80" font-size="16" fill="#1f6b40">len</text>
    <rect x="86" y="52" width="104" height="44" fill="#fff" stroke="#2f7d4f" stroke-width="2"/><text x="138" y="80" font-size="18" font-weight="700" fill="#262626">a</text>
    <rect x="190" y="52" width="58" height="44" fill="#d8efe0" stroke="#2f7d4f" stroke-width="2"/><text x="219" y="80" font-size="16" fill="#1f6b40">len</text>
    <rect x="248" y="52" width="104" height="44" fill="#fff" stroke="#2f7d4f" stroke-width="2"/><text x="300" y="80" font-size="18" font-weight="700" fill="#262626">1</text>
    <rect x="352" y="52" width="58" height="44" fill="#d8efe0" stroke="#2f7d4f" stroke-width="2"/><text x="381" y="80" font-size="16" fill="#1f6b40">len</text>
    <rect x="410" y="52" width="104" height="44" fill="#fff" stroke="#2f7d4f" stroke-width="2"/><text x="462" y="80" font-size="18" font-weight="700" fill="#262626">b</text>
    <rect x="514" y="52" width="58" height="44" fill="#d8efe0" stroke="#2f7d4f" stroke-width="2"/><text x="543" y="80" font-size="16" fill="#1f6b40">len</text>
    <rect x="572" y="52" width="104" height="44" fill="#fff" stroke="#2f7d4f" stroke-width="2"/><text x="624" y="80" font-size="18" font-weight="700" fill="#262626">2</text>
    <rect x="676" y="52" width="58" height="44" fill="#d8efe0" stroke="#2f7d4f" stroke-width="2"/><text x="705" y="80" font-size="16" fill="#1f6b40">len</text>
    <rect x="734" y="52" width="104" height="44" fill="#fff" stroke="#2f7d4f" stroke-width="2"/><text x="786" y="80" font-size="18" font-weight="700" fill="#262626">c</text>
    <rect x="838" y="52" width="58" height="44" fill="#d8efe0" stroke="#2f7d4f" stroke-width="2"/><text x="867" y="80" font-size="16" fill="#1f6b40">len</text>
    <rect x="896" y="52" width="104" height="44" fill="#fff" stroke="#2f7d4f" stroke-width="2"/><text x="948" y="80" font-size="18" font-weight="700" fill="#262626">3</text>
    <rect x="1000" y="52" width="82" height="44" fill="#2f7d4f" stroke="#2f7d4f" stroke-width="2"/><text x="1041" y="80" font-size="16" font-weight="700" fill="#fff">EOF</text>
  </g>
  <text x="28" y="120" font-size="17" fill="#404040">No pointers · no hash buckets · no per-field allocation · data size + a few bytes per entry</text>

  <rect x="10" y="148" width="1090" height="150" rx="12" fill="#fdf0ee" stroke="#c0392b" stroke-width="2.5"/>
  <text x="28" y="178" font-size="21" font-weight="800" fill="#a52a1d">hashtable — real dict with pointers &amp; allocations</text>
  <text x="1080" y="178" text-anchor="end" font-size="17" font-weight="700" fill="#a52a1d">h3 (100 B value): 200 bytes</text>
  <g text-anchor="middle">
    <rect x="28" y="196" width="150" height="60" rx="8" fill="#fff" stroke="#c0392b" stroke-width="2"/>
    <text x="103" y="222" font-size="17" font-weight="700" font-family="Menlo,monospace" fill="#a52a1d">buckets[]</text>
    <text x="103" y="246" font-size="16" fill="#555">hash array</text>
    <line x1="178" y1="226" x2="216" y2="226" stroke="#c0392b" stroke-width="2.5" marker-end="url(#ar2)"/>

    <rect x="220" y="196" width="174" height="60" rx="8" fill="#fff" stroke="#c0392b" stroke-width="2"/>
    <text x="307" y="222" font-size="17" font-weight="700" font-family="Menlo,monospace" fill="#a52a1d">dictEntry</text>
    <text x="307" y="246" font-size="16" fill="#555">1 per field</text>
    <line x1="394" y1="226" x2="432" y2="226" stroke="#c0392b" stroke-width="2.5" marker-end="url(#ar2)"/>

    <rect x="436" y="196" width="180" height="60" rx="8" fill="#fff" stroke="#c0392b" stroke-width="2"/>
    <text x="526" y="222" font-size="17" font-weight="700" font-family="Menlo,monospace" fill="#a52a1d">SDS header</text>
    <text x="526" y="246" font-size="16" fill="#555">field string</text>
    <line x1="616" y1="226" x2="654" y2="226" stroke="#c0392b" stroke-width="2.5" marker-end="url(#ar2)"/>

    <rect x="658" y="196" width="174" height="60" rx="8" fill="#fff" stroke="#c0392b" stroke-width="2"/>
    <text x="745" y="222" font-size="17" font-weight="700" font-family="Menlo,monospace" fill="#a52a1d">robj</text>
    <text x="745" y="246" font-size="16" fill="#555">1 per value</text>
    <line x1="832" y1="226" x2="870" y2="226" stroke="#c0392b" stroke-width="2.5" marker-end="url(#ar2)"/>

    <rect x="874" y="196" width="204" height="60" rx="8" fill="#fff7ef" stroke="#e08a1e" stroke-width="2.5"/>
    <text x="976" y="222" font-size="17" font-weight="700" font-family="Menlo,monospace" fill="#b85a2b">SDS value</text>
    <text x="976" y="246" font-size="16" fill="#555">actual payload</text>
  </g>
  <text x="28" y="284" font-size="17" font-weight="700" fill="#a52a1d">True O(1) lookup — at the cost of ~60–100 bytes overhead per field BEFORE your data</text>
</svg>`;

/* SVG 3: Chuyển mã hoá một chiều khi chạm 1 trong 2 ngưỡng. */
const oneWayCliff = () => `<svg viewBox="0 0 1110 218" width="1110" height="218" font-family="Arial">
  <defs>
    <marker id="ar3" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#c0392b"/></marker>
    <marker id="ar3g" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#8a8a8a"/></marker>
  </defs>
  <rect x="16" y="18" width="320" height="124" rx="12" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="3"/>
  <text x="176" y="56" text-anchor="middle" font-size="25" font-weight="800" fill="#1f6b40">listpack</text>
  <text x="176" y="88" text-anchor="middle" font-size="17" fill="#404040">≤ 128 fields</text>
  <text x="176" y="116" text-anchor="middle" font-size="17" fill="#404040">every field &amp; value ≤ 64 B</text>

  <rect x="372" y="12" width="366" height="58" rx="9" fill="#fff7ef" stroke="#e08a1e" stroke-width="2"/>
  <text x="555" y="36" text-anchor="middle" font-size="17" font-weight="800" fill="#b85a2b">Either threshold exceeded:</text>
  <text x="555" y="60" text-anchor="middle" font-size="16" font-weight="700" font-family="Menlo,monospace" fill="#c0392b">&gt; 128 entries  OR  &gt; 64 bytes</text>
  <line x1="344" y1="90" x2="756" y2="90" stroke="#c0392b" stroke-width="4" marker-end="url(#ar3)"/>
  <text x="555" y="118" text-anchor="middle" font-size="17" font-weight="700" fill="#c0392b">converts immediately (one-way)</text>

  <rect x="768" y="18" width="326" height="124" rx="12" fill="#fdf0ee" stroke="#c0392b" stroke-width="3"/>
  <text x="931" y="56" text-anchor="middle" font-size="25" font-weight="800" fill="#a52a1d">hashtable</text>
  <text x="931" y="88" text-anchor="middle" font-size="17" fill="#404040">60–100 B overhead / field</text>
  <text x="931" y="116" text-anchor="middle" font-size="17" fill="#404040">O(1) dict forever</text>

  <path d="M931,142 L931,184 L176,184 L176,148" fill="none" stroke="#8a8a8a" stroke-width="2.5" stroke-dasharray="8 6" marker-end="url(#ar3g)"/>
  <rect x="342" y="162" width="426" height="42" rx="9" fill="#fdf0ee" stroke="#c0392b" stroke-width="2"/>
  <text x="555" y="189" text-anchor="middle" font-size="17" font-weight="800" fill="#a52a1d">✗ Deleting fields back down NEVER reverses it</text>
</svg>`;

/* SVG 4: Biểu đồ thanh tỉ lệ thật — 89.31M vs 26.44M (Instagram 2011). */
const memoryBars = () => `<svg viewBox="0 0 1110 232" width="1110" height="232" font-family="Arial">
  <text x="10" y="46" font-size="20" font-weight="800" fill="#a52a1d">1,000,000 keys</text>
  <text x="10" y="72" font-size="16" font-family="Menlo,monospace" fill="#666">SET obj:i value:i</text>
  <rect x="245" y="18" width="714" height="64" rx="8" fill="#c0392b" opacity=".88"/>
  <text x="268" y="57" font-size="18" font-weight="700" fill="#fff">~90 B top-level key overhead × 1,000,000 keys</text>
  <text x="974" y="58" font-size="24" font-weight="800" fill="#a52a1d">89.31M</text>

  <text x="10" y="136" font-size="20" font-weight="800" fill="#1f6b40">10,000 hashes</text>
  <text x="10" y="162" font-size="16" font-family="Menlo,monospace" fill="#666">100 / listpack</text>
  <rect x="245" y="108" width="212" height="64" rx="8" fill="#2f7d4f"/>
  <text x="472" y="148" font-size="24" font-weight="800" fill="#1f6b40">26.44M</text>

  <rect x="595" y="114" width="490" height="52" rx="10" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="840" y="147" text-anchor="middle" font-size="20" font-weight="800" fill="#1f6b40">3.4× less RAM for the exact same data</text>

  <line x1="245" y1="196" x2="965" y2="196" stroke="#bfbfbf" stroke-width="2"/>
  <g font-size="16" fill="#666" text-anchor="middle">
    <text x="245" y="220">0 MB</text><text x="485" y="220">30 MB</text>
    <text x="725" y="220">60 MB</text><text x="965" y="220">90 MB</text>
  </g>
</svg>`;

/* SVG 5: Công thức chia gáo — map object id sang (key, field). */
const bucketMap = () => `<svg viewBox="0 0 1110 202" width="1110" height="202" font-family="Arial">
  <defs><marker id="ar5" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#b85a2b"/></marker></defs>
  <rect x="12" y="56" width="176" height="86" rx="12" fill="#eef4fa" stroke="#336791" stroke-width="3"/>
  <text x="100" y="90" text-anchor="middle" font-size="19" font-weight="700" fill="#245077">Object ID</text>
  <text x="100" y="122" text-anchor="middle" font-size="24" font-weight="800" font-family="Menlo,monospace" fill="#336791">4821</text>

  <path d="M190,84 L248,50" stroke="#b85a2b" stroke-width="3" marker-end="url(#ar5)"/>
  <path d="M190,114 L248,148" stroke="#b85a2b" stroke-width="3" marker-end="url(#ar5)"/>

  <rect x="256" y="12" width="322" height="74" rx="10" fill="#fff7ef" stroke="#e08a1e" stroke-width="2.5"/>
  <text x="417" y="43" text-anchor="middle" font-size="17" font-weight="700" font-family="Menlo,monospace" fill="#b85a2b">Math.floor(4821 / 100)</text>
  <text x="417" y="71" text-anchor="middle" font-size="18" font-weight="800" fill="#262626">→ key: obj:48</text>

  <rect x="256" y="112" width="322" height="74" rx="10" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="417" y="143" text-anchor="middle" font-size="17" font-weight="700" font-family="Menlo,monospace" fill="#1f6b40">String(4821 % 100)</text>
  <text x="417" y="171" text-anchor="middle" font-size="18" font-weight="800" fill="#262626">→ field: "21"</text>

  <line x1="580" y1="48" x2="642" y2="40" stroke="#b85a2b" stroke-width="3" marker-end="url(#ar5)"/>
  <line x1="580" y1="148" x2="642" y2="118" stroke="#b85a2b" stroke-width="3" marker-end="url(#ar5)"/>

  <rect x="650" y="12" width="448" height="176" rx="12" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <rect x="650" y="12" width="448" height="42" rx="10" fill="#2f7d4f"/>
  <text x="874" y="40" text-anchor="middle" font-size="18" font-weight="800" font-family="Menlo,monospace" fill="#fff">obj:48  (listpack · 100 fields)</text>

  <g font-family="Menlo,monospace" text-anchor="middle">
    <rect x="668" y="72" width="76" height="66" rx="6" fill="#fff" stroke="#9fd0b2" stroke-width="2"/>
    <text x="706" y="100" font-size="17" font-weight="700" fill="#262626">0</text><text x="706" y="124" font-size="16" fill="#666">val</text>
    <rect x="752" y="72" width="76" height="66" rx="6" fill="#fff" stroke="#9fd0b2" stroke-width="2"/>
    <text x="790" y="100" font-size="17" font-weight="700" fill="#262626">1</text><text x="790" y="124" font-size="16" fill="#666">val</text>
    <rect x="836" y="72" width="76" height="66" rx="6" fill="#fff" stroke="#9fd0b2" stroke-width="2"/>
    <text x="874" y="112" font-size="20" fill="#666">…</text>
    <rect x="920" y="72" width="76" height="66" rx="6" fill="#fff3c4" stroke="#e08a1e" stroke-width="3"/>
    <text x="958" y="100" font-size="18" font-weight="800" fill="#b85a2b">21</text><text x="958" y="124" font-size="16" font-weight="700" fill="#b85a2b">val</text>
    <rect x="1004" y="72" width="76" height="66" rx="6" fill="#fff" stroke="#9fd0b2" stroke-width="2"/>
    <text x="1042" y="100" font-size="17" font-weight="700" fill="#262626">99</text><text x="1042" y="124" font-size="16" fill="#666">val</text>
  </g>
  <text x="874" y="172" text-anchor="middle" font-size="16" font-weight="700" fill="#1f6b40">BUCKET = 100 leaves safe headroom under 128</text>
</svg>`;

/* SVG 6: RSS vs used_memory — hình dung độ phân mảnh (ratio 1.53). */
const fragDiagram = () => `<svg viewBox="0 0 1110 100" width="1110" height="100" style="flex-shrink:0" font-family="Arial">
  <text x="10" y="42" font-size="19" font-weight="800" fill="#404040">OS RSS (39.77M)</text>
  <rect x="210" y="8" width="510" height="50" rx="8" fill="#336791"/>
  <text x="465" y="40" text-anchor="middle" font-size="18" font-weight="700" fill="#fff">used_memory: 26.44M</text>
  <rect x="724" y="8" width="256" height="50" rx="8" fill="#fde2e0" stroke="#c0392b" stroke-width="2.5" stroke-dasharray="6 4"/>
  <text x="852" y="40" text-anchor="middle" font-size="17" font-weight="700" fill="#a52a1d">allocator gap</text>
  <text x="1045" y="30" text-anchor="middle" font-size="16" font-weight="700" fill="#c0392b">ratio</text>
  <text x="1045" y="56" text-anchor="middle" font-size="22" font-weight="800" fill="#c0392b">1.53</text>
  <text x="595" y="88" text-anchor="middle" font-size="17" fill="#555">mem_fragmentation_ratio = used_memory_rss ÷ used_memory (39.77M vs 26.44M)</text>
</svg>`;

/* SVG 7: Vùng ngưỡng listpack — vì sao 10.000 biến RAM thành độ trễ. */
const latencyZones = () => `<svg viewBox="0 0 1110 174" width="1110" height="174" font-family="Arial">
  <defs><marker id="ar7" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#b85a2b"/></marker></defs>
  <rect x="14" y="16" width="340" height="114" rx="12" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="3"/>
  <text x="184" y="52" text-anchor="middle" font-size="21" font-weight="800" fill="#1f6b40">≤ 128 (Default)</text>
  <text x="184" y="82" text-anchor="middle" font-size="17" fill="#404040">Cache-friendly linear scan</text>
  <text x="184" y="110" text-anchor="middle" font-size="17" font-weight="700" fill="#1f6b40">Fast + compact RAM ✓</text>

  <line x1="356" y1="73" x2="380" y2="73" stroke="#b85a2b" stroke-width="3" marker-end="url(#ar7)"/>

  <rect x="385" y="16" width="340" height="114" rx="12" fill="#fff7ef" stroke="#e08a1e" stroke-width="3"/>
  <text x="555" y="52" text-anchor="middle" font-size="21" font-weight="800" fill="#b85a2b">256 – 512</text>
  <text x="555" y="82" text-anchor="middle" font-size="17" fill="#404040">Defensible with short values</text>
  <text x="555" y="110" text-anchor="middle" font-size="17" font-weight="700" fill="#b85a2b">Benchmark latency first</text>

  <line x1="727" y1="73" x2="751" y2="73" stroke="#b85a2b" stroke-width="3" marker-end="url(#ar7)"/>

  <rect x="756" y="16" width="340" height="114" rx="12" fill="#fdf0ee" stroke="#c0392b" stroke-width="3"/>
  <text x="926" y="52" text-anchor="middle" font-size="21" font-weight="800" fill="#a52a1d">10,000 (The Trap)</text>
  <text x="926" y="82" text-anchor="middle" font-size="17" fill="#404040">O(10,000) scan on every HGET</text>
  <text x="926" y="110" text-anchor="middle" font-size="17" font-weight="700" fill="#a52a1d">Blocks single thread ✗</text>

  <text x="555" y="160" text-anchor="middle" font-size="18" font-weight="700" fill="#404040">Raising thresholds into the thousands trades a visible memory problem for an invisible latency one.</text>
</svg>`;

export const slides = lamDeck({ chuong: 'Chapter 5 — Hashes', bai: '5.2' }, [
  {
    cover: true,
    t: 'Encoding and memory:<br>the trick that saves gigabytes',
    sub: 'listpack vs hashtable, hash bucketing (the Instagram trick),<br>and measuring what your RAM is actually doing.',
  },

  {
    t: 'What you will get from this lesson',
    body: `${icards([
      [iconSvg('<rect x="3" y="4" width="18" height="6" rx="2"/><rect x="3" y="14" width="18" height="6" rx="2"/>', '#2f7d4f'),
        'Two hash encodings',
        'How Redis stores small hashes as a flat <b>listpack</b> and large ones as a <b>hashtable</b> — and the two thresholds that flip them.'],
      [iconSvg('<path d="M4 20h16M6 16V8m6 8V4m6 12v-6"/>', '#336791'),
        'The 3.4× memory trick',
        'Why bucketing 1,000,000 objects into 10,000 hashes cuts RAM from <b>89.31M to 26.44M</b> (the Instagram 2011 trick).'],
      [iconSvg('<circle cx="11" cy="11" r="7"/><path d="M20 20l-4-4"/>', '#e08a1e'),
        'Measure real memory',
        `Inspect production RAM safely with <span style="white-space:nowrap">${c('--bigkeys')}</span>, <span style="white-space:nowrap">${c('--memkeys')}</span>, <span style="white-space:nowrap">${c('MEMORY USAGE')}</span>, and <span style="white-space:nowrap">${c('MEMORY DOCTOR')}</span>.`],
      [iconSvg('<path d="M12 3L2 20h20L12 3z"/><path d="M12 10v4m0 3h.01"/>', '#c0392b'),
        'Avoid the latency trap',
        `Why blindly raising ${c('hash-max-listpack-entries')} to 10,000 stalls a single-threaded Redis server.`],
    ], 2, { fs: 20 })}
    ${box('Why this matters', 'The gap between a small hash and a large one is the <b>single largest memory optimisation</b> in Redis — and the one teams usually discover three months in, right when the instance runs out of RAM.', 'lam')}`,
  },

  {
    t: 'Everyday example: 1,000,000 boxes vs 10,000 trays',
    body: `${shippingBox()}
    <p style="font-size:23px;margin:0">A top-level Redis key carries heavy packaging (~90 bytes of metadata) <b>before</b> your value. Packing 100 tiny items into one compact container pays that packaging cost once per 100 items.</p>
    ${two(
      box('1,000,000 top-level keys', 'Every single object pays for a global dict slot, object header, SDS header, expires slot, and allocator rounding.', 'do2'),
      box('10,000 small listpack hashes', 'Only 10,000 top-level keys exist; each field inside a <b>listpack</b> pays just a tiny length prefix.', 'xanh')
    )}`,
  },

  {
    t: 'Two encodings, two thresholds (live run)',
    body: `${runRedis(`redis-cli HSET h1 a 1 b 2 c 3 >/dev/null
python3 -c "for i in range(200): print(f'HSET h2 f{i} {i}')" | redis-cli --pipe >/dev/null
redis-cli HSET h3 big "$(python3 -c 'print("x"*100)')" >/dev/null
for k in h1 h2 h3; do
  printf "%-4s %-10s %s\\n" "$k" "$(redis-cli OBJECT ENCODING $k)" "$(redis-cli MEMORY USAGE $k)"
done
redis-cli CONFIG GET hash-max-listpack-entries
redis-cli CONFIG GET hash-max-listpack-value`, `h1   listpack   96
h2   hashtable  15408
h3   hashtable  200
1) "hash-max-listpack-entries"
2) "128"
1) "hash-max-listpack-value"
2) "64"`, { hlOut: [1, 2, 3, 5, 7] })}
    ${box('Spot the surprise in h3', `${c('h1')} (3 small fields) stays <b>listpack</b> (96 B). ${c('h2')} (200 &gt; 128) flips to <b>hashtable</b> (15,408 B). ${c('h3')} has <b>1 field</b>, yet still flips because its 100-byte value &gt; <b>64</b>.`, 'lam')}`,
  },

  {
    t: 'Inside RAM: listpack vs hashtable',
    body: `${memLayout()}
    ${two(
      box('listpack — the small case', 'Flat contiguous bytes: field, value, field, value with length prefixes. Linear scan over ≤ 128 entries inside one CPU-cache-friendly block is very fast.', 'xanh'),
      box('hashtable — the general case', `A full dict: bucket array, ${c('dictEntry')} per field, ${c('robj')} per value, SDS header per string. Fast O(1) lookup, but <b>60–100 bytes</b> overhead per field.`, 'do2')
    )}`,
  },

  {
    t: 'Either threshold flips it — and it is one-way',
    body: `${oneWayCliff()}
    ${bang(['Property', 'listpack', 'hashtable'], [
      ['When used', '≤ 128 fields AND every field/value ≤ 64 B', 'More than 128 fields OR any name/value &gt; 64 B'],
      ['Lookup cost', 'O(N) linear scan (fast in 1 cache block)', 'True O(1) hash probe'],
      ['Per-field overhead', 'A few bytes (length prefix only)', '<b>~60–100 bytes</b> before your data'],
      ['Can it convert back?', 'N/A (starts as listpack)', '<span class="do">No — one-way</span> (like sets &amp; sorted sets)'],
    ], { crit: true, co: 19 })}`,
  },

  {
    t: 'The measurement that changes how you model data',
    body: `${runRedis(`# 1) One million objects as one million top-level keys
python3 -c "for i in range(1_000_000):
  print(f'SET obj:{i} value:{i}')" | redis-cli --pipe >/dev/null
redis-cli INFO memory | grep used_memory_human
# 2) Same million objects, bucketed 100 per hash (after FLUSHDB)
python3 -c "for i in range(1_000_000):
  print(f'HSET obj:{i//100} {i%100} value:{i}')" | redis-cli --pipe >/dev/null
redis-cli INFO memory | grep used_memory_human
redis-cli DBSIZE
redis-cli OBJECT ENCODING obj:0`, `used_memory_human:89.31M
used_memory_human:26.44M
(integer) 10000
"listpack"`, { hlOut: [1, 2, 4] })}
    ${box('Exact same 1,000,000 items', '1,000,000 string keys = <span class="do">89.31M</span>. 10,000 hashes of 100 fields each = <span class="xanh">26.44M</span> — every bucket stays a <b>listpack</b>.', 'xanh')}`,
  },

  {
    t: 'Why 89.31M drops to 26.44M (Instagram, 2011)',
    body: `${memoryBars()}
    ${two(
      box('Where the ~90 bytes per key go', `Each top-level key pays a ${c('dictEntry')} in the global keyspace dict, an ${c('robj')}, an SDS header, an expires-dict slot, and allocator rounding — <b>~90 B before the value</b>.`, 'do2'),
      box('When the win is biggest', 'Instagram published this trick in <b>2011</b>. The tinier your values, the more RAM is pure bookkeeping and the larger the win. For huge values, the relative win shrinks.', 'lam')
    )}`,
  },

  {
    t: 'Bucketing in code: two lines of math',
    body: `${bucketMap()}
    ${two(
      js(`// The bucketing is two lines, and it is the whole implementation
const BUCKET = 100;
const keyFor   = (id) => \`obj:\${Math.floor(id / BUCKET)}\`;
const fieldFor = (id) => String(id % BUCKET);

await redis.hSet(keyFor(id), fieldFor(id), value);
const v = await redis.hGet(keyFor(id), fieldFor(id));`, { sm: true, hl: [2, 3, 4] }),
      box('Pick 100, never 128', `Stay safely under ${c('hash-max-listpack-entries')} (128). <b>100 leaves headroom</b>; choosing 128 exactly is one bad assumption away from a silent hashtable conversion and a massive memory jump.`, ''),
      'r64'
    )}`,
  },

  {
    t: 'Five trade-offs of hash bucketing',
    body: `${bang(['Constraint', 'What happens', 'Rule to follow'], [
      ['Bucket size ≤ 128', '1 field over 128 flips silently to hashtable (~5× RAM jump)', 'Pick <b>100</b>, never derive bucket size from dynamic data'],
      ['Values ≤ 64 bytes', 'One 200-char URL converts the <b>entire</b> bucket', 'Do not use bucketing when values can be long'],
      ['Lookup speed', 'O(bucket) linear scan instead of O(1) hash probe', 'Still microseconds for 100 entries — usually worth it'],
      ['Per-object TTL', 'Whole bucket expired together before Redis 7.4', `Use ${c('HEXPIRE')} in Redis 7.4+ (Lesson 5.4)`],
      ['Per-object tools', `No per-item ${c('OBJECT ENCODING')}, ${c('MEMORY USAGE')}, or <span style="white-space:nowrap">${c('SCAN MATCH')}</span>`, 'Accept harder debugging in exchange for RAM'],
    ], { crit: true, co: 19 })}
    ${box('Honest engineering', 'Bucketing is not free magic — it trades per-object visibility and a tiny bit of CPU for a <b>3×+ reduction in RAM</b>.', 'lam')}`,
  },

  {
    t: 'Inspecting memory (1/2): scanning & sizing keys',
    body: `${runRedis(`redis-cli --bigkeys                    # biggest key per type, one pass, safe
redis-cli --memkeys                    # by MEMORY USAGE instead of element count
redis-cli MEMORY USAGE obj:0
redis-cli MEMORY USAGE obj:0 SAMPLES 0 # exact, not sampled`, `[00.00%] Biggest hash found so far '"obj:4821"' with 100 fields
-------- summary -------
Sampled 10000 keys in the keyspace!
Total key length in bytes is 78894 (avg len 7.89)
Biggest   hash found '"obj:4821"' has 100 fields
10000 hashes with 1000000 fields (100.00% of keys, avg size 100.00)
1264
1264`, { hlOut: [5, 7, 8] })}
    ${two(
      box('--bigkeys vs --memkeys', `${c('--bigkeys')} uses ${c('SCAN')} (safe on prod) and ranks by <b>element count</b>. ${c('--memkeys')} ranks by <b>bytes</b> — a 50-field hash of 1 MB values beats 500k tiny ints!`, 'xanh'),
      box('MEMORY USAGE is sampled', `Default samples <b>5 nested values</b> and extrapolates. ${c('SAMPLES 0')} is exact but <b>O(N)</b> — never run it on a giant key in production.`, 'do2')
    )}`,
  },

  {
    t: 'Inspecting memory (2/2): fragmentation & overhead',
    body: `${runRedis(`redis-cli MEMORY DOCTOR
redis-cli INFO memory | grep -E "used_memory_human|used_memory_rss_human|mem_fragmentation_ratio"`, `Sam, I detected a few issues in this Redis instance memory implants:

 * High allocator fragmentation: This instance has an allocator external fragmentation greater than 1.1.
used_memory_human:26.44M
used_memory_rss_human:39.77M
mem_fragmentation_ratio:1.53`, { hlOut: [3, 6] })}
    ${fragDiagram()}
    ${two(
      box('Ratio above 1.5', `OS RSS well above ${c('used_memory')} means unused allocator space. Normal after big deletes; persistent highs need ${c('activedefrag')} (Ch. 9).`, ''),
      box('Hidden overhead', `${c('INFO memory')} also tracks ${c('used_memory_overhead')} (replication/client buffers + global keyspace dict) — often the biggest line with millions of tiny keys.`, 'lam')
    )}`,
  },

  {
    t: 'Memory inspection cheat sheet',
    body: `${icards([
      [iconSvg('<path d="M4 6h16M4 12h10M4 18h6"/>', '#336791'),
        'redis-cli --bigkeys',
        `Safe in production (uses ${c('SCAN')}, not ${c('KEYS')}, Lesson 2.3). Reports the biggest key <b>per type</b> by element count.`],
      [iconSvg('<rect x="3" y="5" width="18" height="14" rx="2"/><path d="M7 15V9m5 6v-4m5 4V7"/>', '#2f7d4f'),
        'redis-cli --memkeys',
        `Ranks keys by real <span style="white-space:nowrap">${c('MEMORY USAGE')}</span> bytes so giant values never hide behind small field counts.`],
      [iconSvg('<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>', '#e08a1e'),
        'MEMORY USAGE [SAMPLES 0]',
        `Samples 5 nested values by default. Use ${c('SAMPLES 0')} only on bounded keys — on huge keys it is O(N) and blocks Redis.`],
      [iconSvg('<path d="M12 2v20M5 9l7-7 7 7M5 15l7 7 7-7"/>', '#b85a2b'),
        'MEMORY DOCTOR & INFO',
        `Diagnoses allocator fragmentation (${c('mem_fragmentation_ratio')}) and reveals non-key ${c('used_memory_overhead')}.`],
    ], 2, { fs: 19 })}
    ${box('Golden rule before optimising', '<b>Measure first.</b> Never guess which keys eat RAM or whether fragmentation or keyspace overhead is the real culprit.', 'xanh')}`,
  },

  {
    t: 'Pitfall: raising hash-max-listpack-entries to 10,000',
    body: `${vsd(
      `<p style="font-size:20px;margin:0"><b>"Fix" RAM by cranking the limit:</b></p>
      ${redisCli(`CONFIG SET hash-max-listpack-entries 10000`, { sm: true })}
      <p style="font-size:19px;margin:8px 0 0">Every ${c('HGET')} becomes an <b>O(10,000) linear scan</b> on a single-threaded server — stalling every client (Lesson 1.1).</p>`,
      `<p style="font-size:20px;margin:0"><b>Fix the shape of your keys instead:</b></p>
      <ul style="font-size:19px;margin:6px 0 0;gap:5px">
        <li>Keep <b>128</b> (or 256–512 only with short values)</li>
        <li><b>Bucket</b> tiny objects (100 per hash)</li>
        <li>Use <b>shorter field names</b> &amp; <b>integers</b> (Redis shares <span style="white-space:nowrap">0–9999</span>, Lesson 3.1)</li>
      </ul>`,
      '✗ Wrong — trades RAM for latency',
      '✓ Right — fewer, better-shaped keys'
    )}
    ${latencyZones()}`,
  },

  {
    t: 'In production: Instagram (2011) & Node.js sessions',
    body: `${flow([
      { t: '1. Measure', s: '--memkeys & INFO memory', mau: '#336791' },
      { t: '2. Check encoding', s: 'OBJECT ENCODING key', mau: '#e08a1e' },
      { t: '3. Reshape keys', s: 'bucket ≤ 100, val ≤ 64 B', mau: '#2f7d4f' },
      { t: '4. Re-measure', s: 'verify RAM & latency', mau: '#b85a2b' },
    ], { h: 118, fs: 21 })}
    ${bang(['Real dataset', 'Before (many keys)', 'After (fewer / packed)', 'Why it worked'], [
      ['This lesson (1,000,000 objects)', '<span class="do">89.31M</span> (1M keys)', '<span class="xanh">26.44M</span> (10k hashes)', '3.4× less RAM; 100× fewer top-level keys'],
      ['Instagram (2011)', 'Millions of top-level keys', 'Small fixed-size hashes', 'Eliminated ~90 B/key global dict overhead'],
      ['Node.js Lesson 12.3 (100k sessions)', '<span class="do">11.91 MB</span> / 11.67 MB', '<span class="xanh">5.92 MB</span>', 'Biggest win came from <b>fewer keys</b>'],
    ], { crit: true, co: 19 })}
    ${box('Takeaway', 'Before buying a bigger Redis node, check whether millions of tiny top-level keys are spending most of your RAM on bookkeeping.', 'lam')}`,
  },

  {
    t: 'Exercise: spot the silent conversion',
    body: `<p style="font-size:22px;margin:0">You store 1,000,000 short region codes (${c('"us-east"')}) bucketed with ${c('BUCKET = 100')}.</p>
    ${steps([
      `Which hash key and field store ${c('id = 54321')}?`,
      `A bug writes a 120-byte error message into ${c('obj:543')} field ${c('21')}. What happens to ${c('obj:543')} — and does ${c('HDEL obj:543 21')} revert it?`,
      `In production you want the keys consuming the most <b>bytes</b> (not the most elements). Which CLI flag should you run?`,
    ])}
    ${box('Solution', `1) Key ${c('obj:543')} (${c('Math.floor(54321 / 100)')}), field ${c('"21"')} (${c('54321 % 100')}).<br>2) 120 B &gt; ${c('hash-max-listpack-value')} (64 B), so the <b>entire</b> ${c('obj:543')} bucket flips to <b>hashtable</b> — and ${c('HDEL')} will <b>never</b> convert it back.<br>3) ${c('redis-cli --memkeys')} — ranks by ${c('MEMORY USAGE')} rather than element count.`, 'xanh')}`,
  },

  {
    t: 'Check yourself',
    to: true,
    giua: true,
    body: `${steps([
      `What are the two default thresholds that flip a hash from ${c('listpack')} to ${c('hashtable')}, and is the flip reversible?`,
      `Why did bucketing 1,000,000 objects (100 per hash) drop memory from <b>89.31M</b> to <b>26.44M</b>?`,
      `Why is setting ${c('hash-max-listpack-entries 10000')} a dangerous way to save RAM?`,
    ])}
    ${box('Answers', `1) <b>128 fields</b> (${c('hash-max-listpack-entries')}) or any field/value over <b>64 bytes</b> (${c('hash-max-listpack-value')}); one-way — deleting fields never converts it back. 2) You pay ~90 B top-level key overhead 10,000 times instead of 1,000,000 times. 3) Every ${c('HGET')} becomes an O(10,000) linear scan that blocks Redis's single thread.`, 'xanh')}`,
  },

  {
    t: 'Key terms',
    body: `${bang(['Term', 'Meaning'], [
      [c('listpack'), 'Compact small-hash encoding: one flat byte block (~data size + a few bytes/entry).'],
      [c('hashtable'), 'General dict encoding: true O(1) lookup, 60–100 B overhead/field; one-way conversion.'],
      [c('hash-max-listpack-entries'), 'Field-count threshold (<b>128</b>) above which a hash flips from listpack to hashtable.'],
      [c('hash-max-listpack-value'), 'Byte-length threshold (<b>64 bytes</b>); one long field name or value flips the entire hash.'],
      ['<b>Bucketing</b>', 'Grouping many small objects into fewer hashes so top-level key overhead is paid once per bucket (Instagram trick).'],
      [c('MEMORY USAGE'), `Reports a key’s byte cost; samples 5 nested values by default — exact only with ${c('SAMPLES 0')}.`],
    ], { crit: true, co: 19 })}
    ${box('Mental model', 'Keep both thresholds in mind whenever you design a hash key: stay in <b>listpack</b> for tiny objects, and always verify with <b>MEMORY USAGE</b> + <b>--memkeys</b>.', 'lam')}`,
  },

  {
    t: 'Summary',
    to: true,
    giua: true,
    body: `<ul>
      <li>A hash is a <b>listpack</b> until &gt; <b>128</b> fields <i>or</i> any field/value &gt; <b>64 bytes</b> — then it becomes a <b>hashtable</b> (60–100 B/field) <b>forever</b></li>
      <li><b>Bucketing</b> 1,000,000 objects into 10,000 hashes cut RAM from <b>89.31M → 26.44M</b> (3.4× less) by cutting top-level keys 100×</li>
      <li>Keep buckets under <b>128</b> (use <b>100</b>) and values under <b>64 B</b>, or they silently convert and jump ~5× in RAM</li>
      <li><b>Measure first</b>: ${c('--memkeys')} ranks by bytes, ${c('MEMORY USAGE')} is sampled without ${c('SAMPLES 0')}, and cranking thresholds trades RAM for latency</li>
    </ul>
    ${box('Practice & next', `Practice shrinking an instance on Code Lab — <b>cuongthai.com/code-lab/redis</b> · Coming up in Chapter 5: per-field expiration with ${c('HEXPIRE')} (Lesson 5.4).`, 'lam')}`,
  },
]);
