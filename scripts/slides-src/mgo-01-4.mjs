/**
 * mgo-01-4 — MongoDB · Chapter 1 · Lesson 1.4 "Inside the server: WiredTiger, cache, journal and compression" (slide EN, kiểu FU).
 * Nguồn: ngu-canh/bai-web.html (MongoDB 8.0 lab measurements).
 */
import { lamDeck, mongosh, term, runMongo, bang, two, box, steps, icards, iconSvg, layers, kw, vsd, c } from './_mgo-chung.mjs';

export const deck = {
  key: 'mgo-01-4',
  code: 'MGO 1.4',
  title: 'Inside the server: WiredTiger, cache, journal & compression',
  sub: 'WiredTiger cache · working set · compression · journal & checkpoints · concurrency',
};

/* Icon SVG nét mảnh 24×24 cho icards. */
const icoRam = iconSvg('<rect x="3" y="6" width="18" height="12" rx="2"/><path d="M7 6V3M12 6V3M17 6V3M7 21v-3M12 21v-3M17 21v-3M8 12h8"/>', '#336791');
const icoShield = iconSvg('<path d="M12 3l7 3v6c0 5-3.5 8-7 9-3.5-1-7-4-7-9V6l7-3z"/><path d="M9 12l2 2 4-4"/>', '#2f7d4f');
const icoZip = iconSvg('<rect x="4" y="3" width="16" height="18" rx="2"/><path d="M12 7v10M9 10h6M9 14h6"/>', '#e08a1e');
const icoLock = iconSvg('<rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/><circle cx="12" cy="16" r="1.3"/>', '#b85a2b');
const icoClock = iconSvg('<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>', '#336791');
const icoHash = iconSvg('<path d="M4 9h16M4 15h16M10 4L8 20M16 4l-2 16"/>', '#e08a1e');
const icoSave = iconSvg('<path d="M5 4h11l3 3v13H5z"/><path d="M8 4v5h7V4M8 20v-6h8v6"/>', '#2f7d4f');

/* Slide 3: Ẩn dụ gian bếp nhà hàng (counter = cache, ticket rail = journal, cold store = checkpoint). */
const kitchenSvg = () => `<svg viewBox="0 0 1110 318" width="1110" height="318" font-family="Arial">
  <defs><marker id="mk" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#b85a2b"/></marker></defs>
  <g>
    <rect x="14" y="10" width="314" height="220" rx="14" fill="#eef4fa" stroke="#336791" stroke-width="3"/>
    <rect x="76" y="48" width="190" height="14" rx="4" fill="#336791"/>
    <rect x="92" y="62" width="158" height="30" rx="3" fill="#c9dbec"/>
    <circle cx="115" cy="40" r="11" fill="#e08a1e"/><circle cx="171" cy="40" r="11" fill="#2f7d4f"/><circle cx="227" cy="40" r="11" fill="#b85a2b"/>
    <text x="171" y="128" text-anchor="middle" font-size="22" font-weight="800" fill="#245077">Prep counter</text>
    <text x="171" y="156" text-anchor="middle" font-size="18" font-weight="700" fill="#336791">= WiredTiger cache (RAM)</text>
    <text x="171" y="186" text-anchor="middle" font-size="16" fill="#555">Hot ingredients within reach</text>
    <text x="171" y="210" text-anchor="middle" font-size="16" fill="#555">fast reads &amp; writes in memory</text>
  </g>
  <g>
    <rect x="398" y="10" width="314" height="220" rx="14" fill="#fff7ef" stroke="#e08a1e" stroke-width="3"/>
    <line x1="455" y1="36" x2="655" y2="36" stroke="#b85a2b" stroke-width="5" stroke-linecap="round"/>
    <rect x="470" y="39" width="34" height="46" rx="3" fill="#fff" stroke="#e08a1e" stroke-width="2"/>
    <rect x="515" y="39" width="34" height="46" rx="3" fill="#fff" stroke="#e08a1e" stroke-width="2"/>
    <rect x="560" y="39" width="34" height="46" rx="3" fill="#fff" stroke="#e08a1e" stroke-width="2"/>
    <rect x="605" y="39" width="34" height="46" rx="3" fill="#fff" stroke="#e08a1e" stroke-width="2"/>
    <text x="555" y="128" text-anchor="middle" font-size="22" font-weight="800" fill="#b85a2b">Order ticket rail</text>
    <text x="555" y="156" text-anchor="middle" font-size="18" font-weight="700" fill="#b85a2b">= Journal (write-ahead log)</text>
    <text x="555" y="186" text-anchor="middle" font-size="16" fill="#555">Every order clipped in order</text>
    <text x="555" y="210" text-anchor="middle" font-size="16" fill="#555">quick append, never rewritten</text>
  </g>
  <g>
    <rect x="782" y="10" width="314" height="220" rx="14" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="3"/>
    <rect x="888" y="26" width="102" height="66" rx="6" fill="#d9efe2" stroke="#2f7d4f" stroke-width="2.5"/>
    <line x1="888" y1="59" x2="990" y2="59" stroke="#2f7d4f" stroke-width="2"/>
    <rect x="900" y="34" width="30" height="19" rx="2" fill="#2f7d4f" opacity=".75"/>
    <rect x="938" y="34" width="40" height="19" rx="2" fill="#336791" opacity=".7"/>
    <rect x="900" y="66" width="46" height="19" rx="2" fill="#e08a1e" opacity=".75"/>
    <rect x="954" y="66" width="24" height="19" rx="2" fill="#2f7d4f" opacity=".75"/>
    <text x="939" y="128" text-anchor="middle" font-size="22" font-weight="800" fill="#1f6b40">Cold store</text>
    <text x="939" y="156" text-anchor="middle" font-size="18" font-weight="700" fill="#1f6b40">= Data files (.wt)</text>
    <text x="939" y="186" text-anchor="middle" font-size="16" fill="#555">Restocked &amp; tidied in one go</text>
    <text x="939" y="210" text-anchor="middle" font-size="16" fill="#555">a checkpoint every 60 s</text>
  </g>
  <line x1="330" y1="120" x2="392" y2="120" stroke="#b85a2b" stroke-width="3.5" marker-end="url(#mk)"/>
  <text x="357" y="98" text-anchor="middle" font-size="16" font-weight="700" fill="#b85a2b">log</text>
  <line x1="714" y1="120" x2="776" y2="120" stroke="#b85a2b" stroke-width="3.5" marker-end="url(#mk)"/>
  <text x="741" y="98" text-anchor="middle" font-size="16" font-weight="700" fill="#b85a2b">60 s</text>
  <rect x="14" y="246" width="1082" height="64" rx="10" fill="#fdf0ee" stroke="#c0392b" stroke-width="2.5"/>
  <text x="555" y="273" text-anchor="middle" font-size="17" font-weight="800" fill="#a52a1d">⚡ Power cut mid-evening: reopen last tidy cold store (checkpoint) + replay tickets written since then</text>
  <text x="555" y="298" text-anchor="middle" font-size="17" fill="#404040">Nothing already confirmed to a customer is lost — the exact durability model of WiredTiger.</text>
</svg>`;

/* Slide 5: Thanh đo RAM host 31,915 MB vs 15,445 MB cache ceiling vs 63 MB đang dùng. */
const cacheGaugeSvg = () => `<svg viewBox="0 0 1110 124" width="1110" height="124" font-family="Arial">
  <text x="14" y="22" font-size="17" font-weight="700" fill="#404040">Host RAM seen by mongod: 31,915 MB (no container limit)</text>
  <text x="1096" y="22" text-anchor="end" font-size="17" font-weight="800" fill="#245077">Formula: max( 50% × (RAM − 1 GB), 256 MB )</text>
  <rect x="14" y="34" width="524" height="50" rx="8" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <rect x="16" y="36" width="18" height="46" rx="5" fill="#2f7d4f"/>
  <text x="284" y="65" text-anchor="middle" font-size="18" font-weight="800" fill="#245077">WiredTiger ceiling: 15,445 MB</text>
  <rect x="544" y="34" width="552" height="50" rx="8" fill="#f5f5f5" stroke="#bfbfbf" stroke-width="2"/>
  <text x="820" y="65" text-anchor="middle" font-size="18" fill="#555">Remaining 16,470 MB (OS cache, conns, other apps)</text>
  <text x="18" y="110" font-size="17" font-weight="800" fill="#1f6b40">▲ 63 MB actually used right now (CT Shop)</text>
  <text x="1096" y="110" text-anchor="end" font-size="16" fill="#666">allowed to grow up to 15 GB under load</text>
</svg>`;

/* Slide 6: So sánh 2 lần chạy container 2 GB — đặt tay 256 MB vs tự tính 512 MB. */
const containerCapSvg = () => `<svg viewBox="0 0 1110 108" width="1110" height="108" font-family="Arial">
  <text x="10" y="20" font-size="16" font-weight="800" fill="#245077">Run 1: --wiredTigerCacheSizeGB 0.25 (2 GB container)</text>
  <rect x="10" y="30" width="67" height="44" rx="7" fill="#336791"/>
  <rect x="81" y="30" width="465" height="44" rx="7" fill="#f5f5f5" stroke="#bfbfbf" stroke-width="2"/>
  <text x="313" y="58" text-anchor="middle" font-size="16" fill="#555">1,792 MB remaining (OS cache, conns)</text>
  <text x="14" y="98" font-size="16" font-weight="800" fill="#245077">▲ 256 MB manual cache (exact override)</text>

  <text x="564" y="20" font-size="16" font-weight="800" fill="#1f6b40">Run 2: --memory 2g, no flag (auto formula)</text>
  <rect x="564" y="30" width="134" height="44" rx="7" fill="#2f7d4f"/>
  <text x="631" y="58" text-anchor="middle" font-size="17" font-weight="800" fill="#fff">512 MB</text>
  <rect x="702" y="30" width="398" height="44" rx="7" fill="#f5f5f5" stroke="#bfbfbf" stroke-width="2"/>
  <text x="901" y="58" text-anchor="middle" font-size="16" fill="#555">1,536 MB remaining (OS cache, conns)</text>
  <text x="568" y="98" font-size="16" font-weight="800" fill="#1f6b40">▲ 512 MB = 50% × (2,048 − 1,024 MB) auto</text>
</svg>`;

/* Slide 7: Phân bổ RAM của máy chủ MongoDB + cảnh báo 90%. */
const ramSplitSvg = () => `<svg viewBox="0 0 1110 212" width="1110" height="212" font-family="Arial">
  <text x="14" y="24" font-size="19" font-weight="800" fill="#404040">How total machine / container RAM is shared</text>
  <rect x="14" y="38" width="540" height="104" rx="10" fill="#eef4fa" stroke="#336791" stroke-width="3"/>
  <text x="284" y="70" text-anchor="middle" font-size="21" font-weight="800" fill="#245077">WiredTiger cache (~50%)</text>
  <text x="284" y="99" text-anchor="middle" font-size="17" fill="#333">Uncompressed documents + index pages</text>
  <text x="284" y="124" text-anchor="middle" font-size="16" fill="#555">stores your active working set</text>

  <rect x="562" y="38" width="204" height="104" rx="10" fill="#fff7ef" stroke="#e08a1e" stroke-width="3"/>
  <text x="664" y="70" text-anchor="middle" font-size="19" font-weight="800" fill="#b85a2b">Conns &amp; ops</text>
  <text x="664" y="99" text-anchor="middle" font-size="17" fill="#333">~1 MB / conn</text>
  <text x="664" y="124" text-anchor="middle" font-size="16" fill="#555">aggregation stages</text>

  <rect x="774" y="38" width="322" height="104" rx="10" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="3"/>
  <text x="935" y="70" text-anchor="middle" font-size="20" font-weight="800" fill="#1f6b40">OS file-system cache</text>
  <text x="935" y="99" text-anchor="middle" font-size="17" fill="#333">Compressed .wt blocks</text>
  <text x="935" y="124" text-anchor="middle" font-size="16" fill="#555">softens WiredTiger cache misses</text>

  <rect x="14" y="156" width="1082" height="48" rx="9" fill="#fdf0ee" stroke="#c0392b" stroke-width="2"/>
  <text x="555" y="186" text-anchor="middle" font-size="17" font-weight="800" fill="#a52a1d">⚠ Do not give 90% of RAM to cache — starving connections &amp; OS file cache often makes queries SLOWER.</text>
</svg>`;

/* Slide 8: Biểu đồ thanh tỉ lệ kích thước 50,000 log trên đĩa. */
const compBarsSvg = () => `<svg viewBox="0 0 1110 202" width="1110" height="202" font-family="Arial">
  <line x1="648" y1="26" x2="648" y2="192" stroke="#336791" stroke-width="2.5" stroke-dasharray="6 5"/>
  <text x="648" y="18" text-anchor="middle" font-size="16" font-weight="800" fill="#336791">Raw BSON: 7.90 MB</text>

  <text x="14" y="58" font-size="20" font-weight="800" fill="#c0392b">none</text>
  <rect x="125" y="34" width="550" height="36" rx="6" fill="#c0392b" opacity=".88"/>
  <text x="690" y="58" font-size="18" font-weight="700" fill="#404040">8.30 MB · 0.95× (block overhead)</text>

  <text x="14" y="114" font-size="20" font-weight="800" fill="#b85a2b">snappy</text>
  <rect x="125" y="90" width="114" height="36" rx="6" fill="#e08a1e"/>
  <text x="254" y="114" font-size="18" font-weight="700" fill="#404040">1.72 MB · 4.59× — default, fast</text>

  <text x="14" y="170" font-size="20" font-weight="800" fill="#1f6b40">zstd</text>
  <rect x="125" y="146" width="58" height="36" rx="6" fill="#2f7d4f"/>
  <text x="198" y="170" font-size="18" font-weight="700" fill="#404040">0.87 MB · 9.07× — smallest, slightly more CPU</text>
</svg>`;

/* Slide 9: Luồng giải nén từ đĩa (.wt) qua OS cache vào WiredTiger cache (RAM). */
const diskVsRamSvg = () => `<svg viewBox="0 0 1110 92" width="1110" height="92" font-family="Arial">
  <defs><marker id="mdr" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#336791"/></marker></defs>
  <rect x="10" y="6" width="302" height="80" rx="11" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="161" y="39" text-anchor="middle" font-size="18" font-weight="800" fill="#1f6b40">Disk (.wt files)</text>
  <text x="161" y="66" text-anchor="middle" font-size="16" fill="#404040">Compressed (snappy / zstd)</text>

  <line x1="316" y1="48" x2="398" y2="48" stroke="#336791" stroke-width="3" marker-end="url(#mdr)"/>
  <text x="355" y="35" text-anchor="middle" font-size="16" font-weight="700" fill="#245077">read</text>

  <rect x="404" y="6" width="302" height="80" rx="11" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <text x="555" y="39" text-anchor="middle" font-size="18" font-weight="800" fill="#245077">OS file-system cache</text>
  <text x="555" y="66" text-anchor="middle" font-size="16" fill="#404040">Still compressed blocks</text>

  <line x1="710" y1="48" x2="792" y2="48" stroke="#336791" stroke-width="3" marker-end="url(#mdr)"/>
  <text x="749" y="35" text-anchor="middle" font-size="16" font-weight="700" fill="#245077">unpack</text>

  <rect x="798" y="6" width="302" height="80" rx="11" fill="#fff7ef" stroke="#e08a1e" stroke-width="2.5"/>
  <text x="949" y="39" text-anchor="middle" font-size="18" font-weight="800" fill="#b85a2b">WiredTiger cache (RAM)</text>
  <text x="949" y="66" text-anchor="middle" font-size="16" font-weight="700" fill="#a52a1d">Uncompressed pages</text>
</svg>`;

/* Slide 10: Cây thư mục /data/db trên đĩa (đặt nửa phải trong two). */
const diskTreeSvg = () => `<svg viewBox="0 0 530 220" width="530" height="220" font-family="Arial">
  <rect x="8" y="8" width="154" height="42" rx="8" fill="#336791"/>
  <text x="85" y="36" text-anchor="middle" font-size="19" font-weight="800" fill="#fff" font-family="Menlo,monospace">/data/db/</text>
  <path d="M38,50 L38,194 M38,84 L74,84 M38,139 L74,139 M38,194 L74,194" stroke="#888" stroke-width="3" fill="none"/>

  <rect x="74" y="62" width="448" height="44" rx="8" fill="#eef4fa" stroke="#336791" stroke-width="2.2"/>
  <text x="90" y="90" font-size="17" font-weight="800" fill="#245077" font-family="Menlo,monospace">collection-*.wt</text>
  <text x="506" y="90" text-anchor="end" font-size="16" fill="#555">1 file / collection</text>

  <rect x="74" y="117" width="448" height="44" rx="8" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.2"/>
  <text x="90" y="145" font-size="17" font-weight="800" fill="#1f6b40" font-family="Menlo,monospace">index-*.wt</text>
  <text x="506" y="145" text-anchor="end" font-size="16" fill="#555">1 file / index (prefix)</text>

  <rect x="74" y="172" width="448" height="44" rx="8" fill="#fff7ef" stroke="#e08a1e" stroke-width="2.2"/>
  <text x="90" y="200" font-size="17" font-weight="800" fill="#b85a2b" font-family="Menlo,monospace">journal/</text>
  <text x="506" y="200" text-anchor="end" font-size="16" fill="#555">WiredTigerLog &amp; Preplog</text>
</svg>`;

/* Slide 11: Trục thời gian Checkpoint (60s) + Journal + Crash Recovery. */
const timelineSvg = () => `<svg viewBox="0 0 1110 295" width="1110" height="295" font-family="Arial">
  <defs><marker id="mt2" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#245077"/></marker></defs>
  <line x1="40" y1="126" x2="1050" y2="126" stroke="#bfbfbf" stroke-width="5" stroke-linecap="round"/>

  <circle cx="100" cy="126" r="13" fill="#2f7d4f" stroke="#fff" stroke-width="3"/>
  <text x="100" y="92" text-anchor="middle" font-size="18" font-weight="800" fill="#1f6b40">Checkpoint 1</text>
  <text x="100" y="156" text-anchor="middle" font-size="16" fill="#555">t = 0 s</text>

  <path d="M210,72 L210,58 L490,58 L490,72" fill="none" stroke="#e08a1e" stroke-width="2.5"/>
  <text x="350" y="45" text-anchor="middle" font-size="17" font-weight="800" fill="#b85a2b">Writes → cache + journal (flushed ≤100 ms)</text>
  <circle cx="240" cy="126" r="7" fill="#e08a1e"/><circle cx="350" cy="126" r="7" fill="#e08a1e"/><circle cx="460" cy="126" r="7" fill="#e08a1e"/>

  <circle cx="600" cy="126" r="13" fill="#2f7d4f" stroke="#fff" stroke-width="3"/>
  <text x="600" y="92" text-anchor="middle" font-size="18" font-weight="800" fill="#1f6b40">Checkpoint 2</text>
  <text x="600" y="156" text-anchor="middle" font-size="16" fill="#555">t = 60 s (syncdelay)</text>

  <circle cx="735" cy="126" r="9" fill="#e08a1e" stroke="#fff" stroke-width="2"/>
  <circle cx="825" cy="126" r="9" fill="#e08a1e" stroke="#fff" stroke-width="2"/>
  <text x="780" y="72" text-anchor="middle" font-size="17" font-weight="800" fill="#b85a2b">Order #1 &amp; #2 (j: true)</text>
  <text x="780" y="96" text-anchor="middle" font-size="16" fill="#555">flushed to journal now</text>

  <circle cx="1005" cy="126" r="15" fill="#c0392b" stroke="#fff" stroke-width="3"/>
  <text x="1005" y="74" text-anchor="middle" font-size="20" font-weight="800" fill="#c0392b">⚡ CRASH</text>
  <text x="1005" y="98" text-anchor="middle" font-size="16" fill="#a52a1d">SIGKILL / power cut</text>
  <text x="1005" y="156" text-anchor="middle" font-size="16" fill="#a52a1d">t = 95 s</text>

  <rect x="40" y="182" width="1030" height="102" rx="12" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <text x="64" y="210" font-size="17" font-weight="800" fill="#245077">On restart after crash (unclean shutdown):</text>
  <rect x="64" y="222" width="290" height="46" rx="8" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.2"/>
  <text x="209" y="251" text-anchor="middle" font-size="17" font-weight="800" fill="#1f6b40">1. Load Checkpoint 2 (60 s)</text>
  <line x1="358" y1="245" x2="396" y2="245" stroke="#245077" stroke-width="3" marker-end="url(#mt2)"/>
  <rect x="402" y="222" width="316" height="46" rx="8" fill="#fff7ef" stroke="#e08a1e" stroke-width="2.2"/>
  <text x="560" y="251" text-anchor="middle" font-size="17" font-weight="800" fill="#b85a2b">2. Replay journal (#1, #2)</text>
  <line x1="722" y1="245" x2="760" y2="245" stroke="#245077" stroke-width="3" marker-end="url(#mt2)"/>
  <rect x="766" y="222" width="280" height="46" rx="8" fill="#fff" stroke="#336791" stroke-width="2.2"/>
  <text x="906" y="251" text-anchor="middle" font-size="17" font-weight="800" fill="#245077">3. Both orders intact ✓</text>
</svg>`;

/* Slide 15: Đồng thời mức tài liệu — khác tài liệu chạy song song vs cùng tài liệu sinh WriteConflict. */
const concurrencySvg = () => `<svg viewBox="0 0 1110 296" width="1110" height="296" font-family="Arial">
  <defs>
    <marker id="mg" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#2f7d4f"/></marker>
    <marker id="mr" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#c0392b"/></marker>
  </defs>
  <rect x="10" y="8" width="530" height="280" rx="14" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="3"/>
  <text x="275" y="42" text-anchor="middle" font-size="21" font-weight="800" fill="#1f6b40">Different documents → parallel ✓</text>

  <rect x="34" y="72" width="124" height="46" rx="8" fill="#fff" stroke="#336791" stroke-width="2.2"/>
  <text x="96" y="101" text-anchor="middle" font-size="18" font-weight="700" fill="#245077">Client A</text>
  <line x1="162" y1="95" x2="368" y2="95" stroke="#2f7d4f" stroke-width="3" marker-end="url(#mg)"/>
  <text x="265" y="85" text-anchor="middle" font-size="16" font-weight="700" fill="#1f6b40" font-family="Menlo,monospace">update(_id: 1)</text>
  <rect x="374" y="72" width="142" height="46" rx="8" fill="#d9efe2" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="445" y="101" text-anchor="middle" font-size="18" font-weight="800" fill="#1f6b40">Doc #1 ✓</text>

  <rect x="34" y="146" width="124" height="46" rx="8" fill="#fff" stroke="#336791" stroke-width="2.2"/>
  <text x="96" y="175" text-anchor="middle" font-size="18" font-weight="700" fill="#245077">Client B</text>
  <line x1="162" y1="169" x2="368" y2="169" stroke="#2f7d4f" stroke-width="3" marker-end="url(#mg)"/>
  <text x="265" y="159" text-anchor="middle" font-size="16" font-weight="700" fill="#1f6b40" font-family="Menlo,monospace">update(_id: 2)</text>
  <rect x="374" y="146" width="142" height="46" rx="8" fill="#d9efe2" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="445" y="175" text-anchor="middle" font-size="18" font-weight="800" fill="#1f6b40">Doc #2 ✓</text>

  <text x="275" y="236" text-anchor="middle" font-size="18" font-weight="700" fill="#1f6b40">No collection-wide lock</text>
  <text x="275" y="264" text-anchor="middle" font-size="16" fill="#555">Old MMAPv1 locked whole collections (removed in 4.2)</text>

  <rect x="570" y="8" width="530" height="280" rx="14" fill="#fdf0ee" stroke="#c0392b" stroke-width="3"/>
  <text x="835" y="42" text-anchor="middle" font-size="21" font-weight="800" fill="#a52a1d">Same document → WriteConflict ⚡</text>

  <rect x="594" y="68" width="124" height="44" rx="8" fill="#fff" stroke="#336791" stroke-width="2.2"/>
  <text x="656" y="96" text-anchor="middle" font-size="18" font-weight="700" fill="#245077">Client A</text>
  <rect x="594" y="138" width="124" height="44" rx="8" fill="#fff" stroke="#336791" stroke-width="2.2"/>
  <text x="656" y="166" text-anchor="middle" font-size="18" font-weight="700" fill="#245077">Client B</text>

  <line x1="722" y1="90" x2="808" y2="116" stroke="#c0392b" stroke-width="3" marker-end="url(#mr)"/>
  <line x1="722" y1="160" x2="808" y2="136" stroke="#c0392b" stroke-width="3" marker-end="url(#mr)"/>

  <rect x="814" y="92" width="136" height="66" rx="9" fill="#fff" stroke="#c0392b" stroke-width="3"/>
  <text x="882" y="121" text-anchor="middle" font-size="19" font-weight="800" fill="#a52a1d">Doc #1</text>
  <text x="882" y="144" text-anchor="middle" font-size="16" fill="#666">hot doc</text>
  <text x="1020" y="122" text-anchor="middle" font-size="17" font-weight="800" fill="#c0392b">⚡ Write</text>
  <text x="1020" y="144" text-anchor="middle" font-size="17" font-weight="800" fill="#c0392b">Conflict</text>

  <rect x="594" y="200" width="482" height="34" rx="7" fill="#eef4fa" stroke="#336791" stroke-width="1.8"/>
  <text x="835" y="223" text-anchor="middle" font-size="16" font-weight="700" fill="#245077">Single-doc write: MongoDB auto-retries the loser</text>
  <rect x="594" y="242" width="482" height="34" rx="7" fill="#fff7ef" stroke="#e08a1e" stroke-width="1.8"/>
  <text x="835" y="265" text-anchor="middle" font-size="16" font-weight="700" fill="#b85a2b">Multi-doc tx: transient error → app retries (Ch 6)</text>
</svg>`;

/* Slide 16: Sự cố đi làm — VM 16 GB trước và sau khi giới hạn bộ nhớ. */
const oomSvg = () => `<svg viewBox="0 0 1110 236" width="1110" height="236" font-family="Arial">
  <defs><marker id="mo" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#404040"/></marker></defs>

  <rect x="10" y="6" width="522" height="222" rx="14" fill="#fdf0ee" stroke="#c0392b" stroke-width="2.8"/>
  <text x="271" y="36" text-anchor="middle" font-size="20" font-weight="800" fill="#a52a1d">Before: 16 GB VM, no limit → OOM 💥</text>
  <rect x="28" y="54" width="218" height="54" rx="6" fill="#336791"/>
  <text x="137" y="78" text-anchor="middle" font-size="17" font-weight="800" fill="#fff">mongo ≈ 9 GB</text>
  <text x="137" y="99" text-anchor="middle" font-size="16" fill="#dbe7f3">7.5 GB cache + conns</text>
  <rect x="248" y="54" width="152" height="54" rx="6" fill="#e08a1e"/>
  <text x="324" y="87" text-anchor="middle" font-size="17" font-weight="800" fill="#fff">Java JVM</text>
  <line x1="405" y1="46" x2="405" y2="122" stroke="#7a1c12" stroke-width="3" stroke-dasharray="5 4"/>
  <rect x="410" y="54" width="104" height="54" rx="6" fill="#c0392b"/>
  <text x="462" y="87" text-anchor="middle" font-size="17" font-weight="800" fill="#fff">OOM!</text>
  <text x="405" y="140" text-anchor="middle" font-size="16" font-weight="800" fill="#c0392b">16 GB host RAM</text>
  <text x="28" y="176" font-size="17" font-weight="700" fill="#333">50% × (16 − 1) = 7.5 GB cache configured</text>
  <text x="28" y="204" font-size="17" font-weight="800" fill="#a52a1d">By design — NOT a memory leak!</text>

  <line x1="538" y1="117" x2="568" y2="117" stroke="#404040" stroke-width="4" marker-end="url(#mo)"/>

  <rect x="578" y="6" width="522" height="222" rx="14" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.8"/>
  <text x="839" y="36" text-anchor="middle" font-size="20" font-weight="800" fill="#1f6b40">After: bounded container → stable ✓</text>
  <rect x="598" y="54" width="144" height="54" rx="6" fill="#336791"/>
  <text x="670" y="87" text-anchor="middle" font-size="17" font-weight="800" fill="#fff">mongo cap</text>
  <rect x="744" y="54" width="146" height="54" rx="6" fill="#e08a1e"/>
  <text x="817" y="87" text-anchor="middle" font-size="17" font-weight="800" fill="#fff">Java JVM</text>
  <rect x="892" y="54" width="106" height="54" rx="6" fill="#2f7d4f"/>
  <text x="945" y="87" text-anchor="middle" font-size="17" font-weight="800" fill="#fff">OS cache</text>
  <line x1="1004" y1="46" x2="1004" y2="122" stroke="#1f6b40" stroke-width="3" stroke-dasharray="5 4"/>
  <text x="1004" y="140" text-anchor="middle" font-size="16" font-weight="800" fill="#1f6b40">16 GB host RAM</text>
  <text x="598" y="176" font-size="17" font-weight="700" fill="#333">Set --memory or --wiredTigerCacheSizeGB</text>
  <text x="598" y="204" font-size="17" fill="#555">Monitor cache usage &amp; page faults after</text>
</svg>`;

export const slides = lamDeck({ chuong: 'Chapter 1 — The document model and…', bai: '1.4' }, [
  /* 1 */ {
    cover: true,
    t: 'Inside the server:<br>WiredTiger, cache,<br>journal &amp; compression',
    sub: 'What happens between insertOne returning<br>and your bytes sitting safely on disk.',
  },

  /* 2 */ {
    t: 'What you will get from this lesson',
    body: `
<p style="margin:0;font-size:23px">Four real-world mysteries explained from the storage engine up — all measured on our lab:</p>
${icards([
  [icoRam, 'RAM &amp; WiredTiger cache', 'Why a MongoDB container can reserve half your host RAM — and how to size the <b>working set</b>.'],
  [icoShield, 'Journal &amp; checkpoints', 'Why an abrupt crash (<code class="i">SIGKILL</code>) does not lose acknowledged <code class="i">j: true</code> writes.'],
  [icoZip, 'Disk compression', 'Why <b>7.90 MB</b> of logs shrinks under <b>1 MB</b> on disk — while RAM stays uncompressed.'],
  [icoLock, 'Document concurrency', 'Why edits to different documents run in parallel while one hot document turns into a queue.'],
], 2, { fs: 20 })}
${box('Goal', 'By the end, you can draw the <b>six storage layers</b> from memory and trace where every write goes first.', 'lam')}`,
  },

  /* 3 */ {
    t: 'Everyday picture: a busy restaurant kitchen',
    body: `
${kitchenSvg()}
${two(
  box('Why a counter?', 'Walking to the cold store for every plate is too slow — the <b>cache</b> keeps hot documents at memory speed.', 'lam'),
  box('Why a ticket rail?', 'Tidying the whole cold store on every order is too heavy — appending to the <b>journal</b> is fast and safe.', 'xanh'),
)}`,
  },

  /* 4 */ {
    t: 'Inside mongod: the six storage layers',
    body: `
${layers([
  { t: '1. App / mongosh', s: 'BSON over TCP', mau: '#336791', ben: 'sends commands, receives replies' },
  { t: '2. Query layer', s: 'mongod', mau: '#336791', ben: 'parses, plans indexes (Ch 4), validates' },
  { t: '3. WiredTiger cache', s: 'RAM · uncompressed', mau: '#e08a1e', ben: '50% of (RAM − 1 GB), min 256 MB' },
  { t: '4. Journal (WAL)', s: 'append-only log', mau: '#b85a2b', ben: 'flushed ≤100 ms, or instant for j:true' },
  { t: '5. Data files', s: 'collection/index-*.wt', mau: '#2f7d4f', ben: 'compressed blocks; checkpoint every 60 s' },
  { t: '6. OS file-system cache', s: 'rest of RAM', mau: '#2f7d4f', ben: 'holds compressed blocks on cache misses' },
], { bh: 56, gap: 20, fs: 20 })}
<p class="nho" style="margin:0">WiredTiger has been MongoDB’s default storage engine since version <b>3.2</b> (the old MMAPv1 engine was removed in 4.2).</p>`,
  },

  /* 5 */ {
    t: 'WiredTiger cache: why your lab reserved 15 GB',
    body: `
${runMongo(`const c = db.serverStatus().wiredTiger.cache;
({ ramMayMB: db.hostInfo().system.memSizeMB,
   cacheToiDaMB: Math.round(c['maximum bytes configured'] / 1048576),
   dangDungMB: Math.round(c['bytes currently in the cache'] / 1048576) })
(31915 - 1024) / 2`, `{ ramMayMB: Long('31915'), cacheToiDaMB: 15445, dangDungMB: 63 }
15445.5`, { hlOut: [1] })}
${cacheGaugeSvg()}
${box('Ceiling ≠ current usage', 'With no container memory limit, <code class="i">mongod</code> sees all <b>31,915 MB</b> and sets a <b>15,445 MB</b> ceiling. Right now CT Shop uses only <b>63 MB</b>.', 'lam')}`,
  },

  /* 6 */ {
    t: 'Container limits and --wiredTigerCacheSizeGB',
    body: `
${term(`$ docker run -d --name mgo-wt --network none --memory 2g -v "$PWD":/demo:ro \\
    mongo:8.0 --wiredTigerCacheSizeGB 0.25
256 MB cache (đặt tay 0,25 GB)

$ docker run -d --name mgo-wt --network none --memory 2g -v "$PWD":/demo:ro \\
    mongo:8.0
2048 MB giới hạn container ⇒ 512 MB cache`, { sm: true, hl: [3, 7] })}
${containerCapSvg()}
${two(
  box('Rule 1 — Multiple mongod on one host', 'Without limits, three <code class="i">mongod</code> instances on a 31 GB host each assume <b>15 GB</b> → Linux <b>OOM killer</b>. Always set <code class="i">--memory</code> or <code class="i">--wiredTigerCacheSizeGB</code>.', 'do2'),
  box('Rule 2 — Container-aware formula', 'With <code class="i">--memory 2g</code> and no flag, MongoDB reads the <b>2,048 MB</b> container limit and picks <b>50% × (2,048 − 1,024) = 512 MB</b> automatically.', 'xanh'),
)}`,
  },

  /* 7 */ {
    t: 'How RAM is split — and the working set',
    giua: true,
    body: `
<p style="margin:0;font-size:23px">${kw('Working set', 'the documents and index pages your queries touch frequently')}</p>
${ramSplitSvg()}
${two(
  box('Fits in cache', 'Hot documents and indexes stay in RAM → reads run at <b>memory speed</b>.', 'xanh'),
  box('Exceeds cache', 'Pages are constantly evicted → queries wait for <b>disk I/O</b>. #1 capacity question for any deployment (Ch 10).', 'do2'),
)}`,
  },

  /* 8 */ {
    t: 'Compression: 50,000 logs, three sizes on disk',
    body: `
${term(`$ docker exec mgo-wt mongosh --quiet /demo/nen-thu.js
none    dữ liệu 7.90 MB | trên đĩa 8.30 MB | nén 0.95×
snappy  dữ liệu 7.90 MB | trên đĩa 1.72 MB | nén 4.59×
zstd    dữ liệu 7.90 MB | trên đĩa 0.87 MB | nén 9.07×`, { sm: true, hl: [3, 4] })}
${compBarsSvg()}
${box('Why logs shrink 9× here', 'The script <code class="i">_demo/nen-thu.js</code> writes 50,000 repetitive log docs (same user agent 50,000 times). Real orders vary more, so CT Shop orders compress ~<b>2.05×</b> with snappy.', 'lam')}`,
  },

  /* 9 */ {
    t: 'Compression rules: disk only, and index prefixes',
    body: `
${bang(['Compressor', 'CPU cost', 'Disk ratio', 'Best fit'], [
  [c('none'), 'Lowest', '0.95× (overhead)', 'Pre-compressed binaries (images, video)'],
  [c('snappy') + ' (default)', 'Low (fast)', '4.59× on logs · 2.05× orders', 'General OLTP workloads — balanced default'],
  [c('zstd'), 'Slightly higher', '9.07× on logs · ~3.2× smaller', 'Logs, archives, disk-constrained workloads'],
  [c('zlib'), 'Higher', 'Between snappy &amp; zstd', 'Legacy option — zstd is usually preferred'],
], { crit: true, co: 20, hl: [1] })}
${diskVsRamSvg()}
${two(
  box('Disk only — NOT in WiredTiger cache', 'Compression shrinks <code class="i">.wt</code> files on disk (and in OS file cache). WiredTiger cache in RAM always holds <b>uncompressed</b> pages.', 'do2'),
  box('Config &amp; index prefix compression', 'Set per collection at creation, or server-wide:<br><code class="i">--wiredTigerCollectionBlockCompressor zstd</code><br>Indexes use <b>prefix compression</b> separately.', 'xanh'),
)}`,
  },

  /* 10 */ {
    t: 'On disk: .wt files and the journal directory',
    body: `
<p style="margin:0;font-size:22px">Every collection and every index is stored as its <b>own</b> ${c('.wt')} file, alongside a separate ${c('journal/')} folder:</p>
${two(
  term(`$ docker exec mgo-wt sh -c 'ls /data/db \\
  | grep -E "^(collection|index)-" | wc -l; \\
  ls /data/db/journal'
13
WiredTigerLog.0000000001
WiredTigerPreplog.0000000001`, { sm: true, hl: [4, 5, 6] }),
  diskTreeSvg(),
)}
${vsd(
  `<p style="margin:0;font-size:20px">Running ${c('cp -r /data/db')} while ${c('mongod')} is live copies files mid-write → <b>invalid, corrupt backup</b>.</p>`,
  `<p style="margin:0;font-size:20px">Use proper backup methods (${c('mongodump')}, consistent storage snapshots, or replica-set backups — <b>Chapter 10</b>).</p>`,
  '✗ Never copy live /data/db',
  '✓ Take consistent backups',
)}`,
  },

  /* 11 */ {
    t: 'Journal and checkpoints: how writes survive',
    body: `
${timelineSvg()}
${two(
  box('Checkpoint (every 60 s)', 'Consistent snapshot of all <code class="i">.wt</code> files (<code class="i">syncdelay</code>). Limits how much journal must be replayed on restart.', 'lam'),
  box('Journal (write-ahead log)', 'Cheap sequential append between checkpoints. Flushed ≤100 ms, or <b>immediately</b> when <code class="i">j: true</code> is requested.', 'xanh'),
)}`,
  },

  /* 12 */ {
    t: 'Proof: SIGKILL the server, keep the orders',
    body: `
${mongosh(`db.don.insertOne({ _id: 1, tien: Decimal128('500000') }, { writeConcern: { w: 1, j: true } })
db.don.insertOne({ _id: 2, tien: Decimal128('750000') }, { writeConcern: { w: 1, j: true } })`, { sm: true, hl: [1, 2] })}
${term(`$ docker kill --signal KILL mgo-wt && docker start mgo-wt
$ docker logs mgo-wt 2>&1 | grep -o '"Startup from clean shutdown?":[a-z]*'
"Startup from clean shutdown?":true
"Startup from clean shutdown?":false
shop> db.don.find().toArray()
[
  { _id: 1, tien: Decimal128('500000') },
  { _id: 2, tien: Decimal128('750000') }
]`, { sm: true, hl: [4, 7, 8] })}
${box('Unclean restart, zero data lost', 'First start: <code class="i">true</code> (fresh container). After <code class="i">SIGKILL</code>: <code class="i">false</code> — WiredTiger saw the crash, opened the last checkpoint, replayed the journal, and kept both orders.', 'xanh')}`,
  },

  /* 13 */ {
    t: 'Inspecting checkpoints on a live server',
    body: `
${runMongo(`const s = db.serverStatus();
({ chayDuocGiay: s.uptime, soCheckpoint: s.wiredTiger.checkpoint.generation,
   checkpointGanNhatMs: s.wiredTiger.checkpoint['most recent time (msecs)'],
   syncdelay: db.adminCommand({ getParameter: 1, syncdelay: 1 }).syncdelay })`, `{
  chayDuocGiay: 77,
  soCheckpoint: 6,
  checkpointGanNhatMs: 141,
  syncdelay: 60
}`, { hlOut: [3, 5] })}
${icards([
  [icoClock, 'syncdelay: 60', 'Default interval between automatic checkpoints is <b>60 seconds</b>.'],
  [icoHash, 'generation: 6', 'Monotonic counter — grows every 60 s as long as <code class="i">mongod</code> runs.'],
  [icoSave, 'fsync &amp; timing', 'Extra checkpoints occur on <code class="i">fsync</code>; latest took <b>141 ms</b> here.'],
], 3, { fs: 18 })}`,
  },

  /* 14 */ {
    t: 'Trap: "acknowledged means it is on disk"',
    giua: true,
    body: `
${vsd(
  `<ul style="font-size:21px;margin:0">
    <li>Standalone server with ${c('j: false')}</li>
    <li>Server acknowledges as soon as data hits <b>RAM</b></li>
    <li>May wait up to <b>100 ms</b> for the journal flush</li>
    <li>Crash in that window → <b>acknowledged write lost</b></li>
  </ul>`,
  `<ul style="font-size:21px;margin:0">
    <li>Standalone: ${c('{ w: 1, j: true }')} waits for disk journal</li>
    <li>Replica set default: ${c("w: 'majority'")}</li>
    <li>Waits for <b>journal on a majority of members</b></li>
    <li>Money writes always use <b>majority</b> (Ch 6)</li>
  </ul>`,
  '✗ Standalone with j: false',
  '✓ Durable write concern',
)}
${box('🔬 Real-world test — Jepsen: MongoDB 4.2.6 (2020)', 'Independent fault-injection testing by <b>Jepsen (2020)</b> showed that weaker read/write concern settings can <b>lose acknowledged writes or return inconsistent reads</b> during failovers. Chapter 6 tests read and write concerns properly.', 'do2')}`,
  },

  /* 15 */ {
    t: 'Concurrency: document-level and optimistic',
    body: `
${concurrencySvg()}
${box('Design consequence — avoid hot documents', 'One "hot" document updated by every request — a <b>global counter</b> or a <b>single shared cart</b> — turns concurrent traffic into a queue of <code class="i">WriteConflict</code> retries. Spread hot writes across many documents (Chapter 3 patterns).', '')}`,
  },

  /* 16 */ {
    t: 'At work: "MongoDB is eating all the RAM"',
    body: `
${oomSvg()}
${steps([
  `<b>Diagnose:</b> Check ${c("db.serverStatus().wiredTiger.cache['maximum bytes configured']")} — 7.5 GB on a 16 GB VM is by design, not a leak.`,
  `<b>Bound:</b> Set a container ${c('--memory')} limit or ${c('--wiredTigerCacheSizeGB')} so MongoDB, JVM heap and OS cache all fit.`,
  `<b>Verify:</b> Monitor ${c('bytes currently in the cache')} and page-fault metrics before and after.`,
])}`,
  },

  /* 17 */ {
    t: 'What an interviewer will ask',
    giua: true,
    body: `
${icards([
  [icoRam, '"How much RAM does MongoDB use?"', 'WiredTiger cache defaults to <b>50% of (RAM − 1 GB)</b>, min 256 MB; rest goes to connections &amp; OS file cache. Respects container limits.'],
  [icoShield, '"How does it survive a crash?"', '<b>Checkpoints every 60 s</b> plus a write-ahead <b>journal</b>. On restart it loads the last checkpoint and replays the journal (<code class="i">j: true</code> / <code class="i">w: \'majority\'</code> survive).'],
  [icoLock, '"What locking does MongoDB use?"', '<b>Document-level optimistic concurrency</b> in WiredTiger; conflicts on the same document raise <code class="i">WriteConflict</code> and retry.'],
  [icoZip, '"snappy or zstd?"', '<b>snappy</b> (default) is faster; <b>zstd</b> compresses more for slight extra CPU — great for logs &amp; archives. Compression is <b>on disk only</b>.'],
], 2, { fs: 19 })}
${box('Interview tip', 'Always pair the <b>mechanism</b> with the <b>operational trade-off</b> (e.g., zstd shrinks disk, not RAM cache; hot docs create retry queues).', 'lam')}`,
  },

  /* 18 */ {
    t: 'Practice: cache math and zstd on CT Shop orders',
    body: `
${two(
  steps([
    `Compute default cache for: <b>16 GB</b> laptop, <b>4 GB</b> container, <b>1 GB</b> container.`,
    `Run ${c('db.orders.stats()')} after ${c('fsync: 1')}. Compute ${c('size / storageSize')}. Why lower than logs?`,
    `Recreate ${c('orders')} with <b>zstd</b> using ${c('$out')} and compare ${c('storageSize')}.`,
  ]),
  mongosh(`db.createCollection('orders_zstd', {
  storageEngine: {
    wiredTiger: {
      configString: 'block_compressor=zstd'
    }
  }
})
db.orders.aggregate([
  { $match: {} },
  { $out: 'orders_zstd' }
])`, { sm: true, hl: [4, 10] }),
)}
${box('Suggested answers (CT Shop lab)', '<b>1)</b> 7.5 GB · 1.5 GB · <b>256 MB</b> (50% × 0 GB hits floor). &nbsp;<b>2)</b> Orders vary more than logs → <b>780,302 / 380,928 ≈ 2.05×</b> (vs 4.59× logs). &nbsp;<b>3)</b> <b>118,784 B</b> (zstd) vs <b>380,928 B</b> (snappy) ≈ <b>3.2× smaller</b>; <code class="i">$out</code> keeps target options.', 'xanh')}
<p class="nho" style="margin:0"><b>Done when:</b> you can draw the 6-layer diagram from memory and say where a write goes first.</p>`,
  },

  /* 19 */ {
    t: 'Key terms at a glance',
    giua: true,
    body: `
${bang(['Term', 'Definition'], [
  ['Storage engine', 'Component that stores data on disk and in memory. Default since MongoDB 3.2: <b>WiredTiger</b>.'],
  ['WiredTiger cache', 'RAM area holding uncompressed data &amp; index pages; default <b>50% of (RAM − 1 GB)</b>, min 256 MB.'],
  ['Working set', 'Data and index pages your workload touches often — should fit in the cache.'],
  ['Journal', 'Write-ahead log replayed after a crash. ' + c('j: true') + ' waits until the entry is on disk.'],
  ['Checkpoint', 'Consistent snapshot of data files written every <b>60 s</b> (' + c('syncdelay') + ').'],
  ['Block compressor', c('snappy') + ' (default), ' + c('zstd') + ', ' + c('zlib') + ' or ' + c('none') + ' — per collection, <b>on disk only</b>.'],
  ['WriteConflict', 'Two operations changing the same document at once; auto-retried outside transactions.'],
], { crit: true, co: 20 })}
${box('How the 7 terms connect', '<b>WiredTiger</b> keeps your <b>working set</b> uncompressed in the <b>cache</b>, logs writes to the <b>journal</b>, writes compressed blocks via a <b>block compressor</b> at each <b>checkpoint</b>, and resolves same-doc races with <b>WriteConflict</b> retries.', 'lam')}`,
  },

  /* 20 */ {
    t: 'Check yourself',
    to: true,
    giua: true,
    body: `
<ol>
<li>Trace a write: what two places does it hit <b>before</b> a checkpoint updates the <code class="i">.wt</code> data files?</li>
<li>A container has <code class="i">--memory 2g</code> and no WiredTiger flag. What cache ceiling does MongoDB pick — and why?</li>
<li>Why does a single global counter document become a bottleneck even with document-level locking?</li>
</ol>
${box('Answers', '1) <b>WiredTiger cache</b> (RAM) and the <b>journal</b> (WAL) after passing the query layer. 2) <b>512 MB</b> = 50% × (2,048 − 1,024 MB), because MongoDB reads container memory limits. 3) Concurrent writes to the <b>same</b> document trigger <code class="i">WriteConflict</code> and retries, serializing traffic into a queue.', 'xanh')}`,
  },

  /* 21 */ {
    t: 'Summary',
    to: true,
    giua: true,
    body: `
<ul>
<li>Write path: <b>query layer → cache → journal → checkpoints</b> (<code class="i">.wt</code> files every 60 s)</li>
<li>Cache = <b>50% of (RAM − 1 GB)</b>: 15,445 MB on 31 GB host, 512 MB in 2 GB container — cap it on shared hosts</li>
<li>Disk compression: <b>7.90 MB → 1.72 MB</b> (snappy) → <b>0.87 MB</b> (zstd) on logs; RAM stays uncompressed</li>
<li><code class="i">kill -9</code> after <code class="i">j: true</code> writes: unclean restart, <b>all confirmed orders intact</b></li>
<li>Locking is <b>per document</b>; a single hot document is a bottleneck by design</li>
</ul>
${box('Next — Lesson 1.5 (Chapter 1 Lab)', 'Apply the full Chapter 1 toolkit on <b>CT Shop</b>: document modeling, BSON types, schema validation, and live WiredTiger inspection.', 'lam')}`,
  },
]);
