/**
 * mgo-03-5 — MongoDB · Chapter 3 · Lesson 3.5 "Anti-patterns that take production down" (slide EN, kiểu FU).
 * Nguồn: ngu-canh/bai-web.html (MongoDB 8.0, output chạy thật trên container dùng xong bỏ).
 */
import {
  lamDeck, mongosh, term, runMongo, bang, two, box, steps,
  icards, iconSvg, hub, flow, kw, vsd, c, cap,
} from './_mgo-chung.mjs';

export const deck = {
  key: 'mgo-03-5',
  code: 'MGO 3.5',
  title: 'Anti-patterns that take production down',
  sub: 'Unbounded arrays · bloated docs · too many collections · unused indexes · $lookup',
};

/* Slide 3: Bốn hình ảnh đời thường (sổ chung, balo, tủ ngăn kéo, hộp thẻ thư viện). */
const everydaySvg = () => `<svg viewBox="0 0 1110 295" width="1110" height="295" font-family="Arial">
  <!-- 1. Shared notebook -->
  <rect x="6" y="8" width="262" height="278" rx="14" fill="#fdf0ee" stroke="#c0392b" stroke-width="2.5"/>
  <rect x="78" y="34" width="96" height="114" rx="8" fill="#fff" stroke="#c0392b" stroke-width="3"/>
  <rect x="92" y="24" width="96" height="114" rx="8" fill="#fffaf5" stroke="#c0392b" stroke-width="2.5"/>
  <line x1="108" y1="54" x2="172" y2="54" stroke="#e3a59c" stroke-width="4" stroke-linecap="round"/>
  <line x1="108" y1="74" x2="172" y2="74" stroke="#e3a59c" stroke-width="4" stroke-linecap="round"/>
  <line x1="108" y1="94" x2="172" y2="94" stroke="#e3a59c" stroke-width="4" stroke-linecap="round"/>
  <line x1="108" y1="114" x2="156" y2="114" stroke="#c0392b" stroke-width="4" stroke-linecap="round"/>
  <path d="M188,68 L216,46 M188,84 L222,78 M188,100 L214,114" stroke="#c0392b" stroke-width="3" stroke-linecap="round"/>
  <text x="137" y="182" text-anchor="middle" font-size="20" font-weight="800" fill="#a52a1d">Shared notebook</text>
  <text x="137" y="210" text-anchor="middle" font-size="16" fill="#555">Add 1 line → photocopy</text>
  <text x="137" y="232" text-anchor="middle" font-size="16" fill="#555">the whole book again</text>
  <text x="137" y="268" text-anchor="middle" font-size="17" font-weight="800" fill="#c0392b">→ Unbounded array</text>

  <!-- 2. Bloated backpack -->
  <rect x="284" y="8" width="262" height="278" rx="14" fill="#fff7ef" stroke="#e08a1e" stroke-width="2.5"/>
  <path d="M388,42 C388,24 442,24 442,42" fill="none" stroke="#b85a2b" stroke-width="4"/>
  <rect x="356" y="42" width="118" height="106" rx="22" fill="#fde3c4" stroke="#e08a1e" stroke-width="3"/>
  <rect x="372" y="56" width="86" height="22" rx="4" fill="#fff" stroke="#b85a2b" stroke-width="2"/>
  <rect x="372" y="84" width="86" height="22" rx="4" fill="#fff" stroke="#336791" stroke-width="2"/>
  <rect x="372" y="112" width="86" height="22" rx="4" fill="#fff" stroke="#2f7d4f" stroke-width="2"/>
  <text x="415" y="182" text-anchor="middle" font-size="20" font-weight="800" fill="#b85a2b">Bloated backpack</text>
  <text x="415" y="210" text-anchor="middle" font-size="16" fill="#555">Haul every textbook</text>
  <text x="415" y="232" text-anchor="middle" font-size="16" fill="#555">just to read one page</text>
  <text x="415" y="268" text-anchor="middle" font-size="17" font-weight="800" fill="#b85a2b">→ Bloated document</text>

  <!-- 3. Drawer cabinet -->
  <rect x="562" y="8" width="262" height="278" rx="14" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <rect x="640" y="28" width="106" height="120" rx="6" fill="#fff" stroke="#336791" stroke-width="3"/>
  <line x1="640" y1="58" x2="746" y2="58" stroke="#336791" stroke-width="2.5"/>
  <line x1="640" y1="88" x2="746" y2="88" stroke="#336791" stroke-width="2.5"/>
  <line x1="640" y1="118" x2="746" y2="118" stroke="#336791" stroke-width="2.5"/>
  <line x1="680" y1="43" x2="706" y2="43" stroke="#336791" stroke-width="4" stroke-linecap="round"/>
  <line x1="680" y1="73" x2="706" y2="73" stroke="#336791" stroke-width="4" stroke-linecap="round"/>
  <line x1="680" y1="103" x2="706" y2="103" stroke="#336791" stroke-width="4" stroke-linecap="round"/>
  <line x1="680" y1="133" x2="706" y2="133" stroke="#336791" stroke-width="4" stroke-linecap="round"/>
  <circle cx="776" cy="54" r="10" fill="none" stroke="#e08a1e" stroke-width="3"/>
  <path d="M776,64 L776,92 M776,78 L786,78 M776,88 L784,88" stroke="#e08a1e" stroke-width="3" stroke-linecap="round"/>
  <text x="693" y="182" text-anchor="middle" font-size="20" font-weight="800" fill="#245077">Drawer per client</text>
  <text x="693" y="210" text-anchor="middle" font-size="16" fill="#555">Run out of drawers &amp;</text>
  <text x="693" y="232" text-anchor="middle" font-size="16" fill="#555">keys before clients</text>
  <text x="693" y="268" text-anchor="middle" font-size="17" font-weight="800" fill="#245077">→ Too many collections</text>

  <!-- 4. Library card box -->
  <rect x="840" y="8" width="264" height="278" rx="14" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <rect x="916" y="42" width="112" height="58" rx="6" fill="#fff" stroke="#2f7d4f" stroke-width="2.5"/>
  <rect x="924" y="34" width="96" height="46" rx="4" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2"/>
  <rect x="932" y="26" width="80" height="36" rx="4" fill="#fff" stroke="#2f7d4f" stroke-width="2"/>
  <rect x="904" y="82" width="136" height="64" rx="8" fill="#d9efe2" stroke="#2f7d4f" stroke-width="3"/>
  <line x1="956" y1="114" x2="988" y2="114" stroke="#1f6b40" stroke-width="4" stroke-linecap="round"/>
  <text x="972" y="182" text-anchor="middle" font-size="20" font-weight="800" fill="#1f6b40">Index-card pile</text>
  <text x="972" y="210" text-anchor="middle" font-size="16" fill="#555">Card for every search →</text>
  <text x="972" y="232" text-anchor="middle" font-size="16" fill="#555">new books shelve slowly</text>
  <text x="972" y="268" text-anchor="middle" font-size="17" font-weight="800" fill="#1f6b40">→ Unnecessary indexes</text>
</svg>`;

/* Slide 6: Biểu đồ thời gian 500 lượt $push tăng dần + tường 16 MiB + WiredTiger rewrite. */
const unboundedSvg = () => {
  const pts = [
    ['500', '1.9 MB', 2523, '#336791'],
    ['1000', '3.8 MB', 4245, '#336791'],
    ['1500', '5.8 MB', 6051, '#e08a1e'],
    ['2500', '9.6 MB', 9545, '#e08a1e'],
    ['3500', '13.4 MB', 10618, '#c0392b'],
    ['4000', '15.4 MB', 8419, '#c0392b'],
  ];
  const baseY = 205, maxH = 148, maxV = 11000;
  let bars = '';
  pts.forEach(([n, mb, ms, col], idx) => {
    const x = 36 + idx * 84, bh = Math.round((ms / maxV) * maxH), y = baseY - bh;
    bars += `<rect x="${x}" y="${y}" width="56" height="${bh}" rx="6" fill="${col}" opacity=".85"/>`;
    bars += `<text x="${x + 28}" y="${y - 8}" text-anchor="middle" font-size="16" font-weight="700" fill="${col}">${(ms / 1000).toFixed(1)}s</text>`;
    bars += `<text x="${x + 28}" y="${baseY + 22}" text-anchor="middle" font-size="16" font-weight="700" fill="#333">${n}</text>`;
    bars += `<text x="${x + 28}" y="${baseY + 42}" text-anchor="middle" font-size="16" fill="#666">${mb}</text>`;
  });
  return `<svg viewBox="0 0 1110 265" width="1110" height="265" font-family="Arial">
    <rect x="4" y="4" width="644" height="256" rx="12" fill="#fffaf5" stroke="#e3c9ae" stroke-width="2"/>
    <text x="326" y="32" text-anchor="middle" font-size="19" font-weight="800" fill="#262626">Time per 500 $push ops as document grows (real run)</text>
    <line x1="24" y1="${baseY}" x2="626" y2="${baseY}" stroke="#999" stroke-width="2"/>
    ${bars}
    <line x1="548" y1="48" x2="548" y2="${baseY}" stroke="#c0392b" stroke-width="4" stroke-dasharray="7 5"/>
    <rect x="556" y="56" width="84" height="122" rx="8" fill="#fdf0ee" stroke="#c0392b" stroke-width="2.5"/>
    <text x="598" y="84" text-anchor="middle" font-size="17" font-weight="800" fill="#c0392b">16 MiB</text>
    <text x="598" y="108" text-anchor="middle" font-size="16" font-weight="700" fill="#a52a1d">WALL</text>
    <text x="598" y="138" text-anchor="middle" font-size="16" fill="#333">#4,166</text>
    <text x="598" y="162" text-anchor="middle" font-size="16" font-weight="700" fill="#c0392b">10334</text>

    <rect x="666" y="4" width="440" height="256" rx="12" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
    <text x="886" y="34" text-anchor="middle" font-size="20" font-weight="800" fill="#245077">Why WiredTiger slows down</text>
    <text x="886" y="62" text-anchor="middle" font-size="17" fill="#404040">No in-place edit → rewrites WHOLE doc</text>
    <rect x="692" y="84" width="80" height="36" rx="6" fill="#2f7d4f" opacity=".2" stroke="#2f7d4f" stroke-width="2"/>
    <text x="732" y="108" text-anchor="middle" font-size="16" font-weight="700" fill="#1f6b40">Push #10</text>
    <text x="790" y="108" font-size="17" fill="#333">→ writes a few KB</text>
    <rect x="692" y="138" width="206" height="38" rx="6" fill="#c0392b" opacity=".2" stroke="#c0392b" stroke-width="2"/>
    <text x="795" y="163" text-anchor="middle" font-size="16" font-weight="700" fill="#a52a1d">Push #4,000 (~15 MB)</text>
    <text x="910" y="163" font-size="17" font-weight="700" fill="#a52a1d">→ rewrites 15 MB!</text>
    <text x="886" y="210" text-anchor="middle" font-size="17" fill="#404040">At #4,166, size &gt; 16,777,216 B</text>
    <text x="886" y="236" text-anchor="middle" font-size="17" font-weight="800" fill="#c0392b">Nobody can comment anymore.</text>
  </svg>`;
};

/* Slide 8: WiredTiger cache 256 MB bị đẩy ra (eviction) với phinh vs gon. */
const bloatedSvg = () => `<svg viewBox="0 0 1110 232" width="1110" height="232" font-family="Arial">
  <defs>
    <marker id="m-bl-r" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#c0392b"/></marker>
    <marker id="m-bl-g" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#2f7d4f"/></marker>
  </defs>
  <!-- Left: Bloated -->
  <rect x="4" y="4" width="540" height="224" rx="12" fill="#fdf0ee" stroke="#c0392b" stroke-width="2.5"/>
  <text x="274" y="34" text-anchor="middle" font-size="20" font-weight="800" fill="#a52a1d">Bloated (phinh · 586.4 MB)</text>
  <rect x="20" y="54" width="144" height="104" rx="8" fill="#fff" stroke="#c0392b" stroke-width="2"/>
  <text x="92" y="84" text-anchor="middle" font-size="17" font-weight="700" fill="#333">Disk doc</text>
  <text x="92" y="108" text-anchor="middle" font-size="16" fill="#2f7d4f">name, price</text>
  <text x="92" y="134" text-anchor="middle" font-size="16" font-weight="700" fill="#c0392b">+ 100 KB desc</text>
  <line x1="166" y1="106" x2="206" y2="106" stroke="#c0392b" stroke-width="3" marker-end="url(#m-bl-r)"/>
  <rect x="212" y="54" width="168" height="104" rx="8" fill="#c0392b" fill-opacity=".14" stroke="#c0392b" stroke-width="2.5"/>
  <text x="296" y="82" text-anchor="middle" font-size="17" font-weight="800" fill="#a52a1d">256 MB Cache</text>
  <text x="296" y="108" text-anchor="middle" font-size="16" fill="#333">516.1 MB pulled</text>
  <text x="296" y="134" text-anchor="middle" font-size="16" font-weight="700" fill="#c0392b">EVICTED each pass</text>
  <line x1="380" y1="106" x2="414" y2="106" stroke="#c0392b" stroke-width="3" marker-end="url(#m-bl-r)"/>
  <rect x="420" y="64" width="110" height="84" rx="8" fill="#fff" stroke="#777" stroke-width="2"/>
  <text x="475" y="96" text-anchor="middle" font-size="16" font-weight="700" fill="#333">Project</text>
  <text x="475" y="122" text-anchor="middle" font-size="16" fill="#555">name, price</text>
  <text x="274" y="192" text-anchor="middle" font-size="17" font-weight="700" fill="#a52a1d">Pass 2 still re-reads 449 MB from disk!</text>
  <text x="274" y="214" text-anchor="middle" font-size="16" fill="#666">Projection runs AFTER whole docs fill RAM</text>

  <!-- Right: Split -->
  <rect x="566" y="4" width="540" height="224" rx="12" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="836" y="34" text-anchor="middle" font-size="20" font-weight="800" fill="#1f6b40">Split (products 0.4 MB + productDetails)</text>
  <rect x="582" y="54" width="150" height="72" rx="8" fill="#fff" stroke="#2f7d4f" stroke-width="2"/>
  <text x="657" y="82" text-anchor="middle" font-size="17" font-weight="700" fill="#1f6b40">products</text>
  <text x="657" y="106" text-anchor="middle" font-size="16" fill="#555">name, price, cat</text>
  <rect x="582" y="136" width="150" height="48" rx="8" fill="#eef4fa" stroke="#336791" stroke-width="2" stroke-dasharray="5 3"/>
  <text x="657" y="166" text-anchor="middle" font-size="16" fill="#245077">productDetails</text>
  <line x1="734" y1="90" x2="778" y2="90" stroke="#2f7d4f" stroke-width="3" marker-end="url(#m-bl-g)"/>
  <rect x="784" y="54" width="168" height="104" rx="8" fill="#2f7d4f" fill-opacity=".14" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="868" y="82" text-anchor="middle" font-size="17" font-weight="800" fill="#1f6b40">256 MB Cache</text>
  <text x="868" y="108" text-anchor="middle" font-size="16" fill="#333">0.4 MB loaded</text>
  <text x="868" y="134" text-anchor="middle" font-size="16" font-weight="700" fill="#1f6b40">Stays warm in RAM</text>
  <line x1="954" y1="90" x2="988" y2="90" stroke="#2f7d4f" stroke-width="3" marker-end="url(#m-bl-g)"/>
  <rect x="994" y="64" width="98" height="60" rx="8" fill="#fff" stroke="#2f7d4f" stroke-width="2"/>
  <text x="1043" y="90" text-anchor="middle" font-size="16" font-weight="700" fill="#1f6b40">List UI</text>
  <text x="1043" y="114" text-anchor="middle" font-size="16" fill="#555">50 ms</text>
  <text x="836" y="210" text-anchor="middle" font-size="16" font-weight="700" fill="#1f6b40">Pass 2 reads 0.1 MB · detail page fetches _id on click</text>
</svg>`;

/* Slide 10: 3,000 collection = 6,011 tệp .wt vs 1 collection + tenantId. */
const multiTenantSvg = () => `<svg viewBox="0 0 1110 212" width="1110" height="212" font-family="Arial">
  <defs>
    <marker id="m-mc" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#b85a2b"/></marker>
  </defs>
  <rect x="4" y="6" width="510" height="200" rx="12" fill="#fdf0ee" stroke="#c0392b" stroke-width="2.5"/>
  <text x="259" y="36" text-anchor="middle" font-size="20" font-weight="800" fill="#a52a1d">✗ 1 collection per customer (3,000)</text>
  <rect x="24" y="54" width="142" height="44" rx="7" fill="#fff" stroke="#c0392b" stroke-width="2"/>
  <text x="95" y="82" text-anchor="middle" font-size="16" font-family="Menlo,monospace" fill="#333">khach_0</text>
  <rect x="180" y="54" width="142" height="44" rx="7" fill="#fff" stroke="#c0392b" stroke-width="2"/>
  <text x="251" y="82" text-anchor="middle" font-size="16" font-family="Menlo,monospace" fill="#333">khach_1</text>
  <rect x="336" y="54" width="158" height="44" rx="7" fill="#fff" stroke="#c0392b" stroke-width="2"/>
  <text x="415" y="82" text-anchor="middle" font-size="16" font-family="Menlo,monospace" fill="#333">… khach_2999</text>
  <text x="259" y="132" text-anchor="middle" font-size="17" font-weight="800" fill="#c0392b">6,011 .wt files · 6,028 open FDs · 12,020 handles</text>
  <text x="259" y="160" text-anchor="middle" font-size="17" fill="#404040">55–72 s just to create empty collections</text>
  <text x="259" y="186" text-anchor="middle" font-size="16" fill="#666">Slow checkpoints, heavy RAM, slow start-up &amp; backups</text>

  <line x1="524" y1="106" x2="578" y2="106" stroke="#b85a2b" stroke-width="4" marker-end="url(#m-mc)"/>

  <rect x="590" y="6" width="516" height="200" rx="12" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="848" y="36" text-anchor="middle" font-size="20" font-weight="800" fill="#1f6b40">✓ 1 shared collection + tenantId</text>
  <rect x="618" y="54" width="460" height="52" rx="8" fill="#fff" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="848" y="86" text-anchor="middle" font-size="18" font-family="Menlo,monospace" font-weight="700" fill="#1f6b40">{ tenantId: "khach_42", ... }</text>
  <text x="848" y="134" text-anchor="middle" font-size="18" font-weight="800" fill="#1f6b40">Lead every index with tenantId</text>
  <text x="848" y="162" text-anchor="middle" font-size="17" font-family="Menlo,monospace" fill="#245077">{ tenantId: 1, createdAt: -1 }</text>
  <text x="848" y="188" text-anchor="middle" font-size="16" fill="#555">Just a few .wt files — scales to thousands of tenants</text>
</svg>`;

/* Slide 12: Biểu đồ so sánh thời gian insert & dung lượng index x1 vs x9. */
const indexBarsSvg = () => `<svg viewBox="0 0 1110 205" width="1110" height="205" font-family="Arial">
  <!-- Left: Insert time -->
  <rect x="4" y="4" width="540" height="196" rx="12" fill="#fffaf5" stroke="#e3c9ae" stroke-width="2"/>
  <text x="274" y="34" text-anchor="middle" font-size="20" font-weight="800" fill="#262626">Insert 20,000 docs (ms)</text>
  <text x="24" y="86" font-size="18" font-weight="700" fill="#336791">x1 (1 index)</text>
  <rect x="162" y="64" width="201" height="32" rx="6" fill="#336791"/>
  <text x="374" y="87" font-size="18" font-weight="700" fill="#336791">1,673 ms</text>
  <text x="24" y="142" font-size="18" font-weight="700" fill="#b85a2b">x9 (9 indexes)</text>
  <rect x="162" y="120" width="275" height="32" rx="6" fill="#e08a1e"/>
  <text x="447" y="143" font-size="18" font-weight="800" fill="#b85a2b">2,286 ms</text>
  <text x="274" y="182" text-anchor="middle" font-size="17" fill="#555">Every insert &amp; indexed-field update maintains all 9 B-trees</text>

  <!-- Right: Index storage -->
  <rect x="566" y="4" width="540" height="196" rx="12" fill="#fdf0ee" stroke="#e3a59c" stroke-width="2"/>
  <text x="836" y="34" text-anchor="middle" font-size="20" font-weight="800" fill="#262626">Total index size (MB · wants RAM)</text>
  <text x="586" y="86" font-size="18" font-weight="700" fill="#336791">x1 (1 index)</text>
  <rect x="724" y="64" width="32" height="32" rx="6" fill="#336791"/>
  <text x="768" y="87" font-size="18" font-weight="700" fill="#336791">0.52 MB</text>
  <text x="586" y="142" font-size="18" font-weight="700" fill="#c0392b">x9 (9 indexes)</text>
  <rect x="724" y="120" width="275" height="32" rx="6" fill="#c0392b"/>
  <text x="1009" y="143" font-size="18" font-weight="800" fill="#c0392b">4.47 MB</text>
  <text x="836" y="182" text-anchor="middle" font-size="17" font-weight="700" fill="#a52a1d">8.6× larger — all 8 extra indexes had 0 ops!</text>
</svg>`;

/* Slide 13: $lookup ở khắp nơi vs tài liệu nhúng theo truy vấn nóng. */
const lookupSvg = () => `<svg viewBox="0 0 1110 240" width="1110" height="240" font-family="Arial">
  <defs>
    <marker id="m-lk-r" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#c0392b"/></marker>
    <marker id="m-lk-g" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#2f7d4f"/></marker>
  </defs>
  <!-- Top row: $lookup chain -->
  <rect x="4" y="6" width="1102" height="106" rx="12" fill="#fdf0ee" stroke="#c0392b" stroke-width="2"/>
  <text x="24" y="34" font-size="18" font-weight="800" fill="#a52a1d">✗ Table-by-table SQL translation: $lookup on every page view</text>
  <rect x="24" y="48" width="175" height="48" rx="8" fill="#fff" stroke="#336791" stroke-width="2"/>
  <text x="111" y="78" text-anchor="middle" font-size="18" font-weight="700" fill="#245077">Order page</text>
  <line x1="201" y1="72" x2="256" y2="72" stroke="#c0392b" stroke-width="3" marker-end="url(#m-lk-r)"/>
  <rect x="262" y="48" width="144" height="48" rx="8" fill="#fff" stroke="#c0392b" stroke-width="2"/>
  <text x="334" y="78" text-anchor="middle" font-size="17" font-family="Menlo,monospace" fill="#333">orders</text>
  <line x1="408" y1="72" x2="508" y2="72" stroke="#c0392b" stroke-width="3" marker-end="url(#m-lk-r)"/>
  <text x="448" y="58" text-anchor="middle" font-size="16" font-weight="700" fill="#c0392b">$lookup</text>
  <rect x="514" y="48" width="182" height="48" rx="8" fill="#fff" stroke="#c0392b" stroke-width="2"/>
  <text x="605" y="78" text-anchor="middle" font-size="17" font-family="Menlo,monospace" fill="#333">order_items</text>
  <line x1="698" y1="72" x2="798" y2="72" stroke="#c0392b" stroke-width="3" marker-end="url(#m-lk-r)"/>
  <text x="738" y="58" text-anchor="middle" font-size="16" font-weight="700" fill="#c0392b">$lookup</text>
  <rect x="804" y="48" width="160" height="48" rx="8" fill="#fff" stroke="#c0392b" stroke-width="2"/>
  <text x="884" y="78" text-anchor="middle" font-size="17" font-family="Menlo,monospace" fill="#333">products</text>
  <text x="1034" y="78" text-anchor="middle" font-size="17" font-weight="800" fill="#c0392b">Slow!</text>

  <!-- Bottom row: Embedded hot read -->
  <rect x="4" y="128" width="1102" height="106" rx="12" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2"/>
  <text x="24" y="156" font-size="18" font-weight="800" fill="#1f6b40">✓ Workload-first document: data read together is stored together</text>
  <rect x="24" y="170" width="175" height="48" rx="8" fill="#fff" stroke="#336791" stroke-width="2"/>
  <text x="111" y="200" text-anchor="middle" font-size="18" font-weight="700" fill="#245077">Order page</text>
  <line x1="201" y1="194" x2="274" y2="194" stroke="#2f7d4f" stroke-width="3.5" marker-end="url(#m-lk-g)"/>
  <rect x="280" y="170" width="580" height="48" rx="8" fill="#fff" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="570" y="200" text-anchor="middle" font-size="17" font-family="Menlo,monospace" font-weight="700" fill="#1f6b40">orders { _id, items: [{ name, price, qty }], total }</text>
  <text x="982" y="200" text-anchor="middle" font-size="18" font-weight="800" fill="#1f6b40">1 read · 0 joins</text>
</svg>`;

/* Slide 14: Discord 2015 — Working set vượt RAM ở mốc 100 triệu tin nhắn. */
const discordSvg = () => `<svg viewBox="0 0 1110 226" width="1110" height="226" font-family="Arial">
  <defs>
    <marker id="m-dc" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#c0392b"/></marker>
  </defs>
  <!-- RAM box -->
  <rect x="10" y="12" width="330" height="202" rx="12" fill="#eef4fa" stroke="#336791" stroke-width="3"/>
  <text x="175" y="42" text-anchor="middle" font-size="20" font-weight="800" fill="#245077">Server RAM (fixed)</text>
  <rect x="30" y="58" width="290" height="66" rx="8" fill="#336791" fill-opacity=".18" stroke="#336791" stroke-width="2"/>
  <text x="175" y="88" text-anchor="middle" font-size="17" font-weight="700" fill="#245077">Compound index</text>
  <text x="175" y="112" text-anchor="middle" font-size="16" font-family="Menlo,monospace" fill="#333">(channel_id, created_at)</text>
  <rect x="30" y="134" width="290" height="64" rx="8" fill="#2f7d4f" fill-opacity=".18" stroke="#2f7d4f" stroke-width="2"/>
  <text x="175" y="164" text-anchor="middle" font-size="17" font-weight="700" fill="#1f6b40">Part of messages</text>
  <text x="175" y="186" text-anchor="middle" font-size="16" fill="#555">fits early 2015…</text>

  <!-- Overflow arrow -->
  <line x1="348" y1="112" x2="432" y2="112" stroke="#c0392b" stroke-width="4" marker-end="url(#m-dc)"/>
  <text x="390" y="92" text-anchor="middle" font-size="16" font-weight="800" fill="#c0392b">Nov 2015</text>
  <text x="390" y="138" text-anchor="middle" font-size="16" font-weight="700" fill="#a52a1d">100M docs</text>

  <!-- Working set > RAM -->
  <rect x="440" y="12" width="320" height="202" rx="12" fill="#fdf0ee" stroke="#c0392b" stroke-width="3"/>
  <text x="600" y="42" text-anchor="middle" font-size="20" font-weight="800" fill="#a52a1d">Working set &gt; RAM</text>
  <text x="600" y="78" text-anchor="middle" font-size="17" fill="#333">100M messages + index</text>
  <text x="600" y="104" text-anchor="middle" font-size="17" font-weight="700" fill="#c0392b">spills out to DISK</text>
  <rect x="466" y="124" width="268" height="72" rx="8" fill="#fff" stroke="#c0392b" stroke-width="2"/>
  <text x="600" y="154" text-anchor="middle" font-size="17" font-weight="700" fill="#333">50/50 read/write</text>
  <text x="600" y="180" text-anchor="middle" font-size="16" fill="#555">random reads across channels</text>

  <!-- Result arrow -->
  <line x1="768" y1="112" x2="818" y2="112" stroke="#c0392b" stroke-width="4" marker-end="url(#m-dc)"/>

  <!-- Outcome -->
  <rect x="826" y="12" width="274" height="202" rx="12" fill="#fff7ef" stroke="#e08a1e" stroke-width="3"/>
  <text x="963" y="42" text-anchor="middle" font-size="20" font-weight="800" fill="#b85a2b">Outcome</text>
  <text x="963" y="84" text-anchor="middle" font-size="17" font-weight="700" fill="#a52a1d">Unpredictable</text>
  <text x="963" y="108" text-anchor="middle" font-size="17" font-weight="700" fill="#a52a1d">latency spikes</text>
  <line x1="856" y1="128" x2="1070" y2="128" stroke="#e3c9ae" stroke-width="2"/>
  <text x="963" y="156" text-anchor="middle" font-size="17" fill="#333">No sharding planned →</text>
  <text x="963" y="184" text-anchor="middle" font-size="18" font-weight="800" fill="#1f6b40">Moved to Cassandra</text>
</svg>`;

/* Slide 16: Dòng thời gian post-mortem 03:12 → 03:40 → repro → checklist. */
const postMortemSvg = () => {
  const ev = [
    ['03:12', 'Outage hits', 'writes to posts fail (10334)', '#c0392b'],
    ['03:40', 'Hot-fix', 'comments → new collection', '#e08a1e'],
    ['Post-mortem', 'Junior repro', 'script in throw-away container', '#336791'],
    ['Prevention', 'Design check', 'bounds, tenantId, ulimit', '#2f7d4f'],
  ];
  const W = 1110, x0 = 140, step = (W - 280) / (ev.length - 1);
  let s = `<svg viewBox="0 0 ${W} 182" width="${W}" height="182" font-family="Arial">`;
  s += `<line x1="60" y1="74" x2="${W - 44}" y2="74" stroke="#b85a2b" stroke-width="5" stroke-linecap="round"/>`;
  s += `<path d="M${W - 44},63 L${W - 22},74 L${W - 44},85 z" fill="#b85a2b"/>`;
  ev.forEach(([tm, title, desc, col], i) => {
    const x = x0 + i * step;
    s += `<circle cx="${x}" cy="74" r="14" fill="#fff" stroke="${col}" stroke-width="5"/>`;
    s += `<text x="${x}" y="42" text-anchor="middle" font-size="22" font-weight="800" fill="${col}">${tm}</text>`;
    s += `<text x="${x}" y="122" text-anchor="middle" font-size="20" font-weight="800" fill="#262626">${title}</text>`;
    s += `<text x="${x}" y="150" text-anchor="middle" font-size="17" fill="#555">${desc}</text>`;
  });
  return s + '</svg>';
};

export const slides = lamDeck({ chuong: 'Chapter 3 — Schema design', bai: '3.5' }, [
  /* 1 — Cover */
  {
    cover: true,
    t: 'Anti-patterns that take<br>production down',
    sub: 'Unbounded arrays · bloated documents · too many collections ·<br>unnecessary indexes · $lookup everywhere.',
  },

  /* 2 — Learning goals */
  {
    t: 'What you will get from this lesson',
    body: `${flow([
      { t: 'Day 1 · Demo', s: '50 docs, tests pass', mau: '#2f7d4f' },
      { t: 'Month 3 · Growth', s: 'cache thrashes, slow', mau: '#e08a1e' },
      { t: 'Month 6 · Limit', s: '16 MiB or 1,024 fds', mau: '#c0392b' },
      { t: '03:12 · Outage', s: 'writes fail / crash', mau: '#8e2424' },
    ], { h: 118, fs: 21 })}
<ul>
  <li>Trigger all <b>5 MongoDB schema anti-patterns</b> in throw-away containers and watch how each breaks</li>
  <li>Read real failure metrics: <b>error 10334</b>, <b>256 MB cache eviction</b>, <b>errno 24 crash</b>, <b>8.6× index bloat</b></li>
  <li>Dissect a real production story: <b>Discord (2015)</b> and why the <b>working set</b> decides latency</li>
  <li>Apply the exact <b>redesign fix</b> for each anti-pattern and verify schemas at realistic volume</li>
</ul>
${box('Why this lesson matters', 'A bad schema rarely fails on day one. It passes the demo and ships — then degrades as data grows until a write fails or the server falls over.', 'lam')}`,
  },

  /* 3 — Everyday picture first */
  {
    t: 'Everyday picture: notebook, backpack, cabinet & cards',
    body: `${everydaySvg()}
<p style="font-size:22px;margin:0">Every anti-pattern has an everyday twin: <b>photocopying a whole notebook</b> for one line, <b>hauling every textbook</b> to read one page, <b>opening a drawer per customer</b>, or <b>filing index cards nobody uses</b>.</p>
${box('Official MongoDB Docs', 'MongoDB catalogs these recurring traps as <b>Schema Design Anti-Patterns</b> — plus a fifth: translating SQL tables 1-to-1 and running <code class="i">$lookup</code> everywhere.', 'lam')}`,
  },

  /* 4 — Map of the 5 anti-patterns */
  {
    t: 'The five schema design anti-patterns',
    body: `${hub(['5 Anti-', 'Patterns'], [
      { t: '1 · Unbounded arrays', s: 'slowdown → error 10334 at 16 MiB', mau: '#c0392b' },
      { t: '2 · Bloated documents', s: 'cold fields evict RAM cache', mau: '#e08a1e' },
      { t: '3 · Too many collections', s: 'open files exhausted → crash', mau: '#7d3c98' },
      { t: '4 · Unnecessary indexes', s: 'slow writes & 8.6× index RAM', mau: '#336791' },
      { t: '5 · $lookup everywhere', s: 'every hot read pays a join', mau: '#2f7d4f' },
    ], { h: 425, bw: 310, bh: 82, fs: 20 })}
<p style="font-size:21px;margin:0;text-align:center;color:#555">Each one looks harmless at 50 documents — every single one was triggered on a real MongoDB 8.0 server in this lesson.</p>`,
  },

  /* 5 — Anti-pattern 1: Unbounded arrays (real run) */
  {
    t: '1 · Unbounded arrays: slowdown & the 16 MiB wall',
    body: `${runMongo(`db.post.insertOne({ _id: 1, tieuDe: 'Bài viral', binhLuan: [] });
const bl = 'x'.repeat(4000); let i = 0; // 4 KB comment
try { while (true) { const t = Date.now();
  for (let k = 0; k < 500; k++, i++)
    db.post.updateOne({ _id: 1 }, { $push: { binhLuan: { i, bl } } });
  // measure $bsonSize('$$ROOT') in MB & batch duration (ms) …
} } catch (e) { print(\`lượt \${i}: lỗi \${e.code} — \${e.message.slice(0, 90)}\`); }`, `sau  500 bình luận:  1.9 MB, 500 lượt $push mất 2523 ms
sau 1500 bình luận:  5.8 MB, 500 lượt $push mất 6051 ms
sau 2500 bình luận:  9.6 MB, 500 lượt $push mất 9545 ms
sau 3500 bình luận: 13.4 MB, 500 lượt $push mất 10618 ms
sau 4000 bình luận: 15.4 MB, 500 lượt $push mất 8419 ms
lượt 4166: lỗi 10334 — Resulting document after update is larger than 16777216
{ _id: 1, tieuDe: 'Bài viral', n: 4166 }`, { sm: true, hl: [5], hlOut: [1, 4, 6] })}
${box('Two failures in one run', 'First, pushes get <b>4× slower</b> as the document grows toward 15 MB. Then at comment <b>4,166</b>, error <b>10334</b> hits the <b>16 MiB</b> BSON ceiling — from that moment, nobody can comment on the post.', 'do2')}`,
  },

  /* 6 — Unbounded arrays: why & fix */
  {
    t: 'Why unbounded arrays die — and the redesign',
    body: `${unboundedSvg()}
${vsd(
  `<p style="font-size:20px;margin:0">Embed <b>one-to-squillions</b> comments inside ${c('post.binhLuan')}</p>
   <p style="font-size:18px;margin:6px 0 0">Every update rewrites a bigger document until <b>16 MiB</b> stops all writes (Lesson 1.1 &amp; 3.2).</p>`,
  `<p style="font-size:20px;margin:0">Separate <b>comments</b> collection with ${c('postId')} index</p>
   <p style="font-size:18px;margin:6px 0 0">Keep a <b>subset</b> of the newest few comments inside the post (Lesson 3.3) + a counter.</p>`,
)}`,
  },

  /* 7 — Anti-pattern 2: Bloated documents (real run) */
  {
    t: '2 · Bloated documents: 256 MB cache benchmark',
    body: `${runMongo(`const c = () => db.serverStatus().wiredTiger.cache;
// Product list asks ONLY { name: 1, price: 1 }; phinh adds 100 KB description/doc
for (let k = 0; k < 10; k++)
  db[ten].find({ cat: 'c' + k }, { name: 1, price: 1 }).toArray();
[do1('gon'), do1('phinh'), do1('gon'), do1('phinh')]`, `ch3a> db.serverStatus().wiredTiger.cache['maximum bytes configured'] / 1048576
256
[
  { ten: 'gon',   MB_dulieu:   0.4, ms_10_trang:  86, MB_doc_vao_cache:   0.4 },
  { ten: 'phinh', MB_dulieu: 586.4, ms_10_trang: 206, MB_doc_vao_cache: 516.1 },
  { ten: 'gon',   MB_dulieu:   0.4, ms_10_trang:  50, MB_doc_vao_cache:   0.1 },
  { ten: 'phinh', MB_dulieu: 586.4, ms_10_trang: 143, MB_doc_vao_cache: 449   }
]`, { sm: true, hl: [4], hlOut: [2, 5, 7, 8] })}
${two(
  box('Lean (gon) — 0.4 MB', 'Pass 1 reads <b>0.4 MB</b> into cache; Pass 2 reads <b>0.1 MB</b> (50 ms) — stays hot in RAM.', 'xanh'),
  box('Bloated (phinh) — 586.4 MB', 'Pass 1 drags <b>516.1 MB</b> into a 256 MB cache; Pass 2 must re-read <b>449 MB</b> (already evicted).', 'do2'),
)}`,
  },

  /* 8 — Bloated documents: why & fix */
  {
    t: 'Projection shrinks network traffic — not cache reads',
    body: `${bloatedSvg()}
${box('Core insight', 'WiredTiger caches <b>whole documents</b>. Asking for two small fields still pulls every 100 KB description and base64 blob into RAM, evicting hot data.', 'do2')}
${vsd(
  `<p style="font-size:19px;margin:0">Keep 100 KB descriptions and base64 images inside the hot ${c('products')} document read by every list page.</p>`,
  `<p style="font-size:19px;margin:0">Split rarely read large fields <b>1-to-1</b> into ${c('productDetails')} (by ${c('_id')}); store files in <b>object storage</b>, keep only the URL.</p>`,
)}`,
  },

  /* 9 — Anti-pattern 3: Too many collections (crash) */
  {
    t: '3 · Too many collections: crashing mongod',
    body: `${runMongo(`// Multi-tenant "1 collection per customer" on a container with 1,024 open files
for (let k = 0; k < 3000; k++) {
  db.getSiblingDB('saas').createCollection('khach_' + k);
  if (k % 50 === 0) print(k, 'collection');
}`, `0 collection
…
450 collection
$ docker inspect -f 'mgo-nhieu: {{.State.Status}}, mã thoát {{.State.ExitCode}}' mgo-nhieu
mgo-nhieu: exited, mã thoát 139
WiredTiger errno 24: 2 dòng log — Too many open files
"msg":"Fatal assertion"
Got signal: 11 (Segmentation fault)
Got signal: 6 (Aborted)
Soft rlimits for open file descriptors too low`, { sm: true, hl: [3], hlOut: [5, 6, 7, 10] })}
${box('Not an error — a full server crash', 'Each collection and each index is a WiredTiger file. At <b>errno 24</b> (Too many open files), MongoDB triggers a fatal assertion (<code class="i">fassert</code>) and aborts (exit 139) — taking down <b>every app</b> connected to it.', 'do2')}`,
  },

  /* 10 — Too many collections: hidden cost even at 64k + fix */
  {
    t: 'Even at ulimit 64,000, 3,000 collections hurt',
    body: `${term(`ch3a> // With ulimit nofile = 64,000, create 3,000 empty collections:
{ taoMs: 55183, dataHandleTruoc: 21, dataHandleSau: 12020 }
$ docker exec mgo-nhieu2 bash -c 'ls /data/db/*.wt | wc -l; ls /proc/1/fd | wc -l'
6011
6028`, { sm: true, hl: [2, 4, 5] })}
${multiTenantSvg()}
${box('Multi-tenant rule', 'Use <b>one collection + <code class="i">tenantId</code></b> leading every index (<code class="i">{ tenantId: 1, … }</code>), and set <code class="i">ulimit nofile ≥ 64,000</code> in production. Separate DB per tenant only when isolation is mandatory and tenant count is small.', 'xanh')}`,
  },

  /* 11 — Anti-pattern 4: Unnecessary indexes (real run) */
  {
    t: '4 · Unnecessary indexes: write cost & 8.6× RAM',
    body: `${runMongo(`db.createCollection('x1'); // 1 index (_id only)
'abcdefgh'.split('').forEach((f) => db.x9.createIndex({ [f]: 1 })); // 9 indexes
// Insert the same 20,000 docs (batches of 100), fsync, compare ms & totalIndexSize
db.x9.aggregate([{ $indexStats: {} },
  { $project: { _id: 0, name: 1, ops: '$accesses.ops' } }])`, `[
  { c: 'x1', soIndex: 1, ms: 1673, MB_index: 0.52 },
  { c: 'x9', soIndex: 9, ms: 2286, MB_index: 4.47 }
]
// $indexStats — accesses.ops since server start-up:
c_1:0  a_1:0  _id_:0  d_1:0  e_1:0  f_1:0  g_1:0  h_1:0  b_1:0`, { sm: true, hl: [2, 4], hlOut: [2, 3, 6] })}
${two(
  box('Slower writes', 'Every insert and every update to an indexed field must update every matching index: <b>1,673 ms → 2,286 ms</b>.', 'do2'),
  box('8.6× index storage', '<b>0.52 MB → 4.47 MB</b> — indexes want to stay in RAM, competing directly with your hot documents.', 'lam'),
)}`,
  },

  /* 12 — Unnecessary indexes: chart + safe cleanup flow */
  {
    t: 'Finding and safely removing unused indexes',
    body: `${indexBarsSvg()}
${flow([
  { t: '1 · $indexStats', s: 'check accesses.ops', mau: '#336791' },
  { t: '2 · Wait weeks', s: 'cover monthly jobs', mau: '#e08a1e' },
  { t: '3 · hideIndex()', s: 'reversible test', mau: '#b85a2b' },
  { t: '4 · dropIndex()', s: 'free RAM & writes', mau: '#2f7d4f' },
], { h: 122, fs: 21 })}
${box('Never drop blind', '<code class="i">$indexStats</code> counts uses since the last restart. On a server running for weeks, an index with <b>0 ops</b> is a removal candidate — <b>hide it first</b> with <code class="i">hideIndex</code> (Chapter 4) so you can unhide instantly if anything slows down.', 'xanh')}`,
  },

  /* 13 — Anti-pattern 5: $lookup everywhere */
  {
    t: '5 · $lookup everywhere',
    body: `${lookupSvg()}
${vsd(
  `<p style="font-size:20px;margin:0">Translate SQL tables <b>1-to-1</b> into MongoDB collections</p>
   <p style="font-size:18px;margin:6px 0 0">Every API endpoint stitches documents back together with ${c('$lookup')} — paying join cost on every hot page view (measured slower in Lesson 3.1).</p>`,
  `<p style="font-size:20px;margin:0"><b>Data read together is stored together</b></p>
   <p style="font-size:18px;margin:6px 0 0">Embed around hot reads; keep ${c('$lookup')} for occasional, admin, or analytical queries.</p>`,
)}`,
  },

  /* 14 — Real story: Discord, 2015 */
  {
    t: '🔥 Real story: Discord, 2015 (100M messages)',
    body: `${discordSvg()}
${two(
  box('What happened (working set > RAM)', 'Built in &lt;2 months (early 2015) on one MongoDB replica set with index <code class="i">(channel_id, created_at)</code>. By Nov 2015 (<b>100M messages</b>), data + index outgrew RAM — random reads hit disk and latency turned unpredictable.', 'do2'),
  box('The real lesson', 'Not "MongoDB cannot store messages" — it is the bloated-document lesson at collection scale. Discord skipped sharding (Ch 7), <b>planned for easy migration</b> from day one, and chose Cassandra to fit their 50/50 random workload.', 'xanh'),
)}
${cap('Source: Discord Engineering Blog (Jan 2017) — "How Discord Stores Billions of Messages"')}`,
  },

  /* 15 — All 5 anti-patterns at a glance */
  {
    t: 'All five anti-patterns at a glance',
    giua: true,
    body: `${bang(
      ['Anti-pattern', 'Production symptom', 'Redesign fix'],
      [
        ['Unbounded array', 'Slower each push, then error 10334 at 16 MiB', 'Child collection + subset + counter'],
        ['Bloated documents', 'Cache filled by cold fields nobody reads', 'Split cold large fields 1-to-1; files in object storage'],
        ['Too many collections', 'File handles exhausted ⇒ mongod crash (errno 24)', 'One collection + tenantId; ulimit ≥ 64,000'],
        ['Unnecessary indexes', 'Slower writes; RAM wasted on 0-op indexes', '$indexStats → hideIndex → dropIndex'],
        ['$lookup everywhere', 'Every hot read pays for a join', 'Reshape documents around hot reads'],
      ],
      { crit: true, co: 20 },
    )}
${box('One rule behind all five', 'Every anti-pattern exhausts a finite physical limit: the <b>16 MiB BSON wall</b>, <b>WiredTiger RAM cache</b>, <b>OS open files</b>, or <b>per-read I/O</b>.', 'lam')}`,
  },

  /* 16 — Trap & At work: Demo data & Post-mortem */
  {
    t: 'Trap & at work: demo data & the 03:12 post-mortem',
    body: `${postMortemSvg()}
${two(
  box('⚠ Trap — testing with demo-sized data', 'With <b>50 documents</b>, every anti-pattern is invisible: arrays are tiny, cache holds all, 20 collections are fine, unused indexes look free.<br><b>Fix:</b> seed <b>1-year projected volume</b> before design review and check doc sizes, cache reads, and file counts.', 'do2'),
  box('💼 How a junior shines after an outage', '<ul style="margin:4px 0 0;font-size:19px"><li>Bring a <b>reproduction script</b> in a throw-away container so the team can verify the fix</li><li>Add guards to the <b>design-doc template</b>: upper bound on every array, no collection-per-tenant</li><li>Verify <b>production limits</b> early: <code class="i">ulimit nofile ≥ 64,000</code> and working-set fit in RAM</li></ul>', 'xanh'),
)}`,
  },

  /* 17 — What an interviewer will ask */
  {
    t: 'What an interviewer will ask',
    body: `${icards([
      [iconSvg('<path d="M12 9v4m0 4h.01M10.3 3.9L1.8 18a2 2 0 0 0 1.7 3h17a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0z"/>', '#c0392b'),
        'What happens at 16 MB?',
        'The write fails with <b>error 10334</b>; before that, every push slows down because WiredTiger rewrites the whole document.'],
      [iconSvg('<path d="M22 19a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h5l2 3h9a2 2 0 0 1 2 2z"/>', '#7d3c98'),
        'Why not 1 collection per customer?',
        'Each collection &amp; index is a <code class="i">.wt</code> file; thousands exhaust open file handles (crashing <code class="i">mongod</code>), RAM, and checkpoints. Use <code class="i">tenantId</code>.'],
      [iconSvg('<circle cx="11" cy="11" r="8"/><path d="M21 21l-4.35-4.35"/>', '#336791'),
        'How do you find unused indexes?',
        'Run <code class="i">$indexStats</code> (<code class="i">accesses.ops</code> since start-up), wait through full workload cycles, then <code class="i">hideIndex</code> before dropping.'],
      [iconSvg('<rect x="4" y="4" width="16" height="16" rx="2"/><rect x="9" y="9" width="6" height="6"/><path d="M9 1v3m6-3v3M9 20v3m6-3v3M20 9h3m-3 6h3M1 9h3m-3 6h3"/>', '#2f7d4f'),
        'What is the working set?',
        'The hot data + indexes touched regularly. When it exceeds RAM, reads hit disk and latency spikes unpredictably (<b>Discord, 2015</b>).'],
    ], 2, { fs: 19 })}
${box('Interview tip', 'Name the <b>storage mechanism</b> (WiredTiger rewrite, 256 MB cache eviction, errno 24 file descriptors) — never just "it gets slow".', 'lam')}`,
  },

  /* 18 — Hands-on practice & viral post solution */
  {
    t: 'Practice (30 min) & viral-post redesign',
    body: `${steps([
      `<b>Viral post:</b> move comments to ${c('cmt')}, keep 3 newest + counter in ${c('post')}; insert 5,000 comments &amp; prove ${c('$bsonSize < 2 KB')}.`,
      `<b>Split ${c('phinh')}:</b> into ${c('sp')} (${c('name, price, cat')}) + ${c('spChiTiet')} (${c('_id')}, desc); re-run cache test with <code class="i" style="white-space:nowrap">--wiredTigerCacheSizeGB 0.25</code>.`,
      `<b>Check ulimit:</b> run ${c('grep "open files" /proc/1/limits')} in container; if &lt; 64,000, set <code class="i" style="white-space:nowrap">ulimits.nofile: 64000</code> in ${c('compose.yaml')}.`,
    ])}
${mongosh(`// Task 1 solution: child collection + bounded 3-item subset + counter
db.cmt.createIndex({ postId: 1, at: -1 });
db.cmt.insertOne({ postId: 1, at: new Date(), text });
db.post.updateOne({ _id: 1 }, {
  $push: { moi: { $each: [{ text: text.slice(0, 200), at }], $position: 0, $slice: 3 } },
  $inc: { soBinhLuan: 1 }
}); // post stays constant (< 2 KB) no matter how many comments arrive`, { sm: true, hl: [5, 6] })}
${cap('Done when: for all five anti-patterns you can name the production symptom and the redesign.')}`,
  },

  /* 19 — Check yourself */
  {
    t: 'Check yourself',
    to: true,
    giua: true,
    body: `${steps([
      `<b>Bloated docs:</b> Why did projecting ${c('{ name: 1, price: 1 }')} still pull <b>516 MB</b> into a <b>256 MB</b> cache?`,
      `<b>Too many collections:</b> Why did collection #451 crash ${c('mongod')} (exit <b>139</b>), and what are the two fixes?`,
      `<b>Unused indexes:</b> ${c('$indexStats')} shows ${c('ops: 0')} one day after restart — should you drop the index now?`,
    ])}
${box('Answers — check after thinking', `<ol style="gap:5px;font-size:20px;line-height:1.38">
  <li style="margin-bottom:0"><b>Whole-doc cache:</b> WiredTiger caches whole documents; projection only trims network bytes — split cold fields into ${c('productDetails')}.</li>
  <li style="margin-bottom:0"><b>Open-file limit:</b> Hit 1,024 open files (<b>errno 24</b>) → fatal ${c('fassert')}. Fix: 1 collection + ${c('tenantId')}, and ${c('ulimit ≥ 64,000')}.</li>
  <li style="margin-bottom:0"><b>Wait &amp; hide first:</b> No — ${c('$indexStats')} resets on restart. Wait weeks for monthly jobs, then ${c('hideIndex')} before dropping.</li>
</ol>`, 'xanh')}`,
  },

  /* 20 — Summary & key terms */
  {
    t: 'Summary & key terms',
    giua: true,
    body: `<ul>
  <li><b>Unbounded array:</b> pushes slow down as doc grows; comment 4,166 hits <b>16 MiB</b> (error 10334)</li>
  <li><b>Bloated docs:</b> 2 fields asked, <b>516 MB</b> dragged through a <b>256 MB</b> cache</li>
  <li><b>Too many collections:</b> 1,024 open files → <b>mongod crash</b> (errno 24); 3,000 empty = <b>6,011 files</b></li>
  <li><b>Unnecessary indexes:</b> <b>8.6×</b> index size, slower inserts, 0 ops in ${c('$indexStats')}</li>
  <li><b>Discord (2015):</b> 100M messages + index outgrew RAM — the <b>working set</b> decides performance</li>
  <li><b>Test at 1-year data volume</b> before design review — never trust 50 demo docs</li>
</ul>
<div style="display:flex;flex-wrap:wrap;gap:8px;margin-top:2px">
  ${kw('Anti-pattern', 'fails at scale')}
  ${kw('Unbounded array', '16 MiB limit')}
  ${kw('Bloated doc', 'cache thrash')}
  ${kw('Working set', 'hot data + indexes')}
  ${kw('ulimit / nofile', '≥ 64,000')}
  ${kw('$indexStats', 'accesses.ops')}
  ${kw('Multi-tenant', '1 col + tenantId')}
</div>
${box('Next up', 'End of <b>Chapter 3 — Schema design</b>. Next: <b>Chapter 4 — Indexes</b> (compound indexes, ESR rule, and <code class="i">hideIndex</code>).', 'lam')}`,
  },
]);
