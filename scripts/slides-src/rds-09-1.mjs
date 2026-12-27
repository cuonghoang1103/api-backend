/**
 * rds-09-1 — Redis · Chapter 9 · Lesson 9.1 "Where the memory actually goes" (slide EN, kiểu FU).
 * Nguồn: ngu-canh/bai-web.html (Chapter 9 · Lesson 9.1). Mọi lệnh và output redis-cli chép nguyên từ bài web.
 */
import { lamDeck, redisCli, term, runRedis, bang, two, cot, box, steps, cards, icards, iconSvg, flow, vsd, c } from './_rds-chung.mjs';

export const deck = {
  key: 'rds-09-1',
  code: 'RDS 9.1',
  title: 'Where the memory actually goes',
  sub: 'used_memory · RSS · overhead · fragmentation · --memkeys',
};

/* SVG 1 — Ẩn dụ kho hàng: dataset, overhead, used_memory, fragmentation, RSS. */
const warehouseSvg = () => `<svg viewBox="0 0 1110 315" width="1110" height="315" font-family="Arial">
  <rect x="20" y="54" width="1070" height="184" rx="14" fill="#fafafa" stroke="#404040" stroke-width="3"/>
  <text x="555" y="36" text-anchor="middle" font-size="20" font-weight="800" fill="#404040">Total building footprint = used_memory_rss (what the OS sees)</text>
  <rect x="36" y="70" width="450" height="152" rx="10" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <g fill="#2f7d4f" opacity=".25" stroke="#2f7d4f" stroke-width="2">
    <rect x="136" y="84" width="52" height="44" rx="5"/><rect x="196" y="84" width="52" height="44" rx="5"/>
    <rect x="256" y="84" width="52" height="44" rx="5"/><rect x="316" y="84" width="52" height="44" rx="5"/>
  </g>
  <text x="261" y="168" text-anchor="middle" font-size="21" font-weight="800" fill="#1f6b40">Your goods (keys &amp; values)</text>
  <text x="261" y="198" text-anchor="middle" font-size="18" font-family="Menlo,monospace" fill="#1f6b40">used_memory_dataset</text>
  <rect x="498" y="70" width="250" height="152" rx="10" fill="#fff7ef" stroke="#e08a1e" stroke-width="2.5"/>
  <g stroke="#e08a1e" stroke-width="3" opacity=".7">
    <line x1="560" y1="92" x2="686" y2="92"/><line x1="560" y1="110" x2="686" y2="110"/><line x1="560" y1="128" x2="686" y2="128"/>
  </g>
  <text x="623" y="168" text-anchor="middle" font-size="20" font-weight="800" fill="#b85a2b">Shelves &amp; logbook</text>
  <text x="623" y="198" text-anchor="middle" font-size="18" font-family="Menlo,monospace" fill="#b85a2b">overhead.total</text>
  <rect x="760" y="70" width="314" height="152" rx="10" fill="#fdf0ee" stroke="#c0392b" stroke-width="2.5" stroke-dasharray="8 6"/>
  <g fill="none" stroke="#c0392b" stroke-width="2" stroke-dasharray="5 4" opacity=".6">
    <rect x="822" y="86" width="54" height="40" rx="5"/><rect x="890" y="86" width="54" height="40" rx="5"/><rect x="958" y="86" width="54" height="40" rx="5"/>
  </g>
  <text x="917" y="168" text-anchor="middle" font-size="20" font-weight="800" fill="#b0281a">Empty bays still held</text>
  <text x="917" y="198" text-anchor="middle" font-size="17" fill="#555">allocator gaps (fragmentation)</text>
  <path d="M36,246 L36,258 L748,258 L748,246" fill="none" stroke="#336791" stroke-width="3"/>
  <text x="392" y="286" text-anchor="middle" font-size="19" font-weight="800" fill="#336791">used_memory = dataset + overhead (checked by maxmemory)</text>
  <path d="M760,246 L760,258 L1074,258 L1074,246" fill="none" stroke="#c0392b" stroke-width="3"/>
  <text x="917" y="284" text-anchor="middle" font-size="18" font-weight="800" fill="#b0281a">RSS − used_memory</text>
  <text x="917" y="307" text-anchor="middle" font-size="17" fill="#555">= fragmentation bytes</text>
</svg>`;

/* SVG 2 — Biểu đồ thanh tỉ lệ 4 con số đo thật so với maxmemory 4.00G. */
const fourBarsSvg = () => `<svg viewBox="0 0 1110 255" width="1110" height="255" font-family="Arial">
  <g stroke="#e6e6e6" stroke-width="1.5">
    <line x1="270" y1="30" x2="270" y2="222"/><line x1="465" y1="30" x2="465" y2="222"/>
    <line x1="660" y1="30" x2="660" y2="222"/><line x1="855" y1="30" x2="855" y2="222"/>
  </g>
  <line x1="1050" y1="30" x2="1050" y2="222" stroke="#c0392b" stroke-width="3" stroke-dasharray="7 5"/>
  <text x="1050" y="22" text-anchor="end" font-size="17" font-weight="800" fill="#c0392b">maxmemory: 4.00G</text>
  <text x="256" y="61" text-anchor="end" font-size="18" font-weight="700" font-family="Menlo,monospace" fill="#1f6b40">used_memory_dataset</text>
  <rect x="270" y="38" width="207" height="34" rx="6" fill="#2f7d4f"/>
  <text x="491" y="61" font-size="18" font-weight="700" fill="#1f6b40">1.06G — your keys &amp; values (82.4%)</text>
  <text x="256" y="109" text-anchor="end" font-size="18" font-weight="700" font-family="Menlo,monospace" fill="#245077">used_memory</text>
  <rect x="270" y="86" width="207" height="34" rx="6" fill="#336791"/>
  <rect x="473" y="86" width="31" height="34" rx="4" fill="#e08a1e"/>
  <text x="518" y="109" font-size="18" font-weight="700" fill="#245077">1.20G — dataset + 18% overhead (eviction)</text>
  <text x="256" y="157" text-anchor="end" font-size="18" font-weight="700" font-family="Menlo,monospace" fill="#b85a2b">used_memory_rss</text>
  <rect x="270" y="134" width="314" height="34" rx="6" fill="#e08a1e"/>
  <text x="598" y="157" font-size="18" font-weight="700" fill="#b85a2b">1.61G — OS resident pages (ratio 1.29)</text>
  <text x="256" y="205" text-anchor="end" font-size="18" font-weight="700" font-family="Menlo,monospace" fill="#b0281a">used_memory_peak</text>
  <rect x="270" y="182" width="554" height="34" rx="6" fill="#c0392b"/>
  <text x="810" y="205" text-anchor="end" font-size="18" font-weight="800" fill="#fff">2.84G</text>
  <text x="838" y="205" font-size="18" font-weight="700" fill="#b0281a">size from this!</text>
  <g font-size="16" fill="#666" text-anchor="middle">
    <text x="270" y="244">0 GB</text><text x="465" y="244">1 GB</text><text x="660" y="244">2 GB</text><text x="855" y="244">3 GB</text><text x="1050" y="244">4 GB</text>
  </g>
</svg>`;

/* SVG 3 — Giải phẫu used_memory (1.20G = 1.06G dataset + 226 MB overhead). */
const overheadSvg = () => `<svg viewBox="0 0 1110 175" width="1110" height="175" font-family="Arial">
  <rect x="20" y="14" width="882" height="52" rx="8" fill="#2f7d4f"/>
  <text x="461" y="47" text-anchor="middle" font-size="20" font-weight="800" fill="#fff">used_memory_dataset: 1.06 GB (82.39%)</text>
  <rect x="906" y="14" width="184" height="52" rx="8" fill="#e08a1e"/>
  <text x="998" y="47" text-anchor="middle" font-size="18" font-weight="800" fill="#fff">Overhead 226 MB</text>
  <polygon points="906,66 1090,66 1090,102 20,102" fill="#fff7ef"/>
  <line x1="906" y1="66" x2="20" y2="102" stroke="#e08a1e" stroke-width="2" stroke-dasharray="6 4"/>
  <line x1="1090" y1="66" x2="1090" y2="102" stroke="#e08a1e" stroke-width="2" stroke-dasharray="6 4"/>
  <rect x="20" y="102" width="570" height="66" rx="8" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <text x="305" y="130" text-anchor="middle" font-size="18" font-weight="800" fill="#245077">Keyspace dict + expires dict + object headers</text>
  <text x="305" y="155" text-anchor="middle" font-size="16" fill="#555">scales with key count (1,842,033 keys)</text>
  <rect x="598" y="102" width="276" height="66" rx="8" fill="#fff7ef" stroke="#b85a2b" stroke-width="2.5"/>
  <text x="736" y="130" text-anchor="middle" font-size="18" font-weight="800" font-family="Menlo,monospace" fill="#b85a2b">replication.backlog</text>
  <text x="736" y="155" text-anchor="middle" font-size="16" fill="#555">64 MB fixed ring buffer</text>
  <rect x="882" y="102" width="208" height="66" rx="8" fill="#f3f4f6" stroke="#666" stroke-width="2.5"/>
  <text x="986" y="130" text-anchor="middle" font-size="18" font-weight="800" fill="#333">clients + aof</text>
  <text x="986" y="155" text-anchor="middle" font-size="16" fill="#555">1.6 MB normal · 0 aof</text>
</svg>`;

/* SVG 4 — Thước tỉ lệ phân mảnh (mem_fragmentation_ratio). */
const fragGaugeSvg = () => `<svg viewBox="0 0 1110 212" width="1110" height="212" font-family="Arial">
  <text x="555" y="28" text-anchor="middle" font-size="21" font-weight="800" fill="#404040">mem_fragmentation_ratio  =  used_memory_rss  ÷  used_memory</text>
  <rect x="20" y="48" width="262" height="88" rx="10" fill="#fdf0ee" stroke="#c0392b" stroke-width="3"/>
  <text x="151" y="84" text-anchor="middle" font-size="26" font-weight="800" fill="#c0392b">&lt; 1.0</text>
  <text x="151" y="116" text-anchor="middle" font-size="18" font-weight="700" fill="#b0281a">SWAPPING (Emergency)</text>
  <rect x="292" y="48" width="210" height="88" rx="10" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="3"/>
  <text x="397" y="84" text-anchor="middle" font-size="26" font-weight="800" fill="#1f6b40">1.0 – 1.1</text>
  <text x="397" y="116" text-anchor="middle" font-size="18" font-weight="700" fill="#1f6b40">Healthy</text>
  <rect x="512" y="48" width="268" height="88" rx="10" fill="#fff7ef" stroke="#e08a1e" stroke-width="3"/>
  <text x="646" y="84" text-anchor="middle" font-size="26" font-weight="800" fill="#b85a2b">1.1 – 1.5</text>
  <text x="646" y="116" text-anchor="middle" font-size="18" font-weight="700" fill="#9a4a12">Mild gap (watch)</text>
  <rect x="790" y="48" width="300" height="88" rx="10" fill="#fbe9dc" stroke="#b85a2b" stroke-width="3"/>
  <text x="940" y="84" text-anchor="middle" font-size="26" font-weight="800" fill="#9a4a12">&gt; 1.5</text>
  <text x="940" y="116" text-anchor="middle" font-size="18" font-weight="700" fill="#9a4a12">Real fragmentation</text>
  <g font-size="16" fill="#666" text-anchor="middle" font-weight="700">
    <text x="287" y="160">1.0</text><text x="507" y="160">1.1</text><text x="785" y="160">1.5</text>
  </g>
  <path d="M646,174 L646,142" stroke="#b85a2b" stroke-width="4"/>
  <polygon points="636,152 646,138 656,152" fill="#b85a2b"/>
  <text x="646" y="198" text-anchor="middle" font-size="18" font-weight="800" fill="#b85a2b">Our reading: 1.29 (329 MB gap)</text>
</svg>`;

/* SVG 5 — Trước/sau activedefrag: gom đối tượng sống để trả trang về OS. */
const defragSvg = () => `<svg viewBox="0 0 1110 190" width="1110" height="190" font-family="Arial">
  <defs><marker id="dfArr" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#b85a2b"/></marker></defs>
  <rect x="16" y="10" width="456" height="170" rx="12" fill="#fdf0ee" stroke="#c0392b" stroke-width="2.5"/>
  <text x="244" y="38" text-anchor="middle" font-size="19" font-weight="800" fill="#b0281a">Before activedefrag: 4 OS pages held</text>
  <g stroke="#336791" stroke-width="2" fill="#fff">
    <rect x="36" y="54" width="92" height="82" rx="6"/><rect x="144" y="54" width="92" height="82" rx="6"/>
    <rect x="252" y="54" width="92" height="82" rx="6"/><rect x="360" y="54" width="92" height="82" rx="6"/>
  </g>
  <g fill="#336791">
    <rect x="44" y="62" width="34" height="28" rx="4"/><rect x="86" y="100" width="34" height="28" rx="4"/>
    <rect x="152" y="100" width="34" height="28" rx="4"/>
    <rect x="260" y="62" width="34" height="28" rx="4"/><rect x="302" y="62" width="34" height="28" rx="4"/>
    <rect x="368" y="100" width="34" height="28" rx="4"/>
  </g>
  <text x="244" y="164" text-anchor="middle" font-size="16" fill="#555">Half-empty pages stay pinned in RSS</text>
  <line x1="496" y1="95" x2="612" y2="95" stroke="#b85a2b" stroke-width="4" marker-end="url(#dfArr)"/>
  <text x="555" y="76" text-anchor="middle" font-size="18" font-weight="800" fill="#b85a2b">activedefrag</text>
  <text x="555" y="122" text-anchor="middle" font-size="16" fill="#666">background CPU</text>
  <rect x="638" y="10" width="456" height="170" rx="12" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="866" y="38" text-anchor="middle" font-size="19" font-weight="800" fill="#1f6b40">After activedefrag: 2 pages returned</text>
  <g stroke="#336791" stroke-width="2" fill="#fff">
    <rect x="658" y="54" width="92" height="82" rx="6"/><rect x="766" y="54" width="92" height="82" rx="6"/>
  </g>
  <g fill="#336791">
    <rect x="666" y="62" width="34" height="28" rx="4"/><rect x="708" y="62" width="34" height="28" rx="4"/>
    <rect x="666" y="100" width="34" height="28" rx="4"/><rect x="708" y="100" width="34" height="28" rx="4"/>
    <rect x="774" y="62" width="34" height="28" rx="4"/><rect x="816" y="62" width="34" height="28" rx="4"/>
  </g>
  <g stroke="#2f7d4f" stroke-width="2" stroke-dasharray="6 4" fill="#fff">
    <rect x="874" y="54" width="92" height="82" rx="6"/><rect x="982" y="54" width="92" height="82" rx="6"/>
  </g>
  <text x="920" y="102" text-anchor="middle" font-size="17" font-weight="800" fill="#1f6b40">freed</text>
  <text x="1028" y="102" text-anchor="middle" font-size="17" font-weight="800" fill="#1f6b40">freed</text>
  <text x="866" y="164" text-anchor="middle" font-size="16" fill="#1f6b40">Live objects relocated → OS reclaims RAM</text>
</svg>`;

/* SVG 6 — Khi ratio < 1.0: Redis đơn luồng chạm trang bị swap ra đĩa và chặn mọi client. */
const swapStallSvg = () => `<svg viewBox="0 0 1110 232" width="1110" height="232" font-family="Arial">
  <defs>
    <marker id="swG" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#2f7d4f"/></marker>
    <marker id="swR" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#c0392b"/></marker>
    <marker id="swB" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#336791"/></marker>
  </defs>
  <text x="135" y="26" text-anchor="middle" font-size="18" font-weight="800" fill="#336791">Queued clients</text>
  <rect x="20" y="38" width="230" height="156" rx="12" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <g font-family="Menlo,monospace" font-size="16" fill="#245077">
    <rect x="36" y="50" width="198" height="28" rx="6" fill="#fff" stroke="#c9dbec"/><text x="135" y="70" text-anchor="middle">GET user:42</text>
    <rect x="36" y="84" width="198" height="28" rx="6" fill="#fff" stroke="#c9dbec"/><text x="135" y="104" text-anchor="middle">INCR views</text>
    <rect x="36" y="118" width="198" height="28" rx="6" fill="#fff" stroke="#c9dbec"/><text x="135" y="138" text-anchor="middle">SET cart:9</text>
    <rect x="36" y="152" width="198" height="28" rx="6" fill="#fff" stroke="#c9dbec"/><text x="135" y="172" text-anchor="middle">HGET sess:7</text>
  </g>
  <line x1="254" y1="116" x2="332" y2="116" stroke="#336791" stroke-width="3.5" marker-end="url(#swB)"/>
  <rect x="340" y="38" width="270" height="156" rx="12" fill="#fff7ef" stroke="#e08a1e" stroke-width="3"/>
  <text x="475" y="76" text-anchor="middle" font-size="22" font-weight="800" fill="#b85a2b">Redis Server</text>
  <text x="475" y="104" text-anchor="middle" font-size="17" fill="#555">Single-threaded loop</text>
  <rect x="366" y="124" width="218" height="46" rx="8" fill="#c0392b"/>
  <text x="475" y="154" text-anchor="middle" font-size="19" font-weight="800" fill="#fff">STALLED (ms!)</text>
  <line x1="614" y1="74" x2="722" y2="56" stroke="#2f7d4f" stroke-width="3" marker-end="url(#swG)"/>
  <text x="666" y="50" text-anchor="middle" font-size="16" font-weight="700" fill="#1f6b40">RAM hit</text>
  <rect x="730" y="18" width="360" height="78" rx="10" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="910" y="50" text-anchor="middle" font-size="19" font-weight="800" fill="#1f6b40">RAM (resident pages)</text>
  <text x="910" y="78" text-anchor="middle" font-size="17" fill="#555">normal fast path</text>
  <line x1="614" y1="150" x2="722" y2="164" stroke="#c0392b" stroke-width="3.5" stroke-dasharray="7 5" marker-end="url(#swR)"/>
  <text x="668" y="184" text-anchor="middle" font-size="16" font-weight="800" fill="#c0392b">page fault</text>
  <rect x="730" y="120" width="360" height="86" rx="10" fill="#fdf0ee" stroke="#c0392b" stroke-width="3"/>
  <text x="910" y="154" text-anchor="middle" font-size="19" font-weight="800" fill="#b0281a">Swap on disk (RSS &lt; used)</text>
  <text x="910" y="184" text-anchor="middle" font-size="17" fill="#555">stalls for ms → blocks everyone</text>
  <text x="320" y="222" text-anchor="middle" font-size="17" font-weight="800" fill="#c0392b">← Every client waits until disk returns (Lesson 1.1)</text>
</svg>`;

/* SVG 7 — Chọn cỡ RAM sai (95% maxmemory → OOM) vs đúng (60–70% RAM + headroom cho fork). */
const sizingRamSvg = () => `<svg viewBox="0 0 1110 218" width="1110" height="218" font-family="Arial">
  <text x="30" y="24" font-size="18" font-weight="800" fill="#b0281a">✗ Wrong: sized from current used_memory (maxmemory = 95% RAM)</text>
  <rect x="30" y="34" width="440" height="52" rx="6" fill="#336791"/>
  <text x="250" y="67" text-anchor="middle" font-size="17" font-weight="800" fill="#fff">Data + 20–30% overhead</text>
  <rect x="472" y="34" width="256" height="52" rx="6" fill="#e08a1e"/>
  <text x="600" y="67" text-anchor="middle" font-size="17" font-weight="800" fill="#fff">Peak spike</text>
  <rect x="730" y="34" width="236" height="52" rx="6" fill="#c0392b"/>
  <text x="848" y="67" text-anchor="middle" font-size="17" font-weight="800" fill="#fff">Fork CoW (+30–50%)</text>
  <text x="978" y="55" font-size="17" font-weight="800" fill="#c0392b">OOM killer</text>
  <text x="978" y="79" font-size="17" font-weight="800" fill="#c0392b">kills Redis!</text>
  <line x1="830" y1="88" x2="830" y2="98" stroke="#c0392b" stroke-width="3.5"/>
  <text x="830" y="116" text-anchor="middle" font-size="16" font-weight="800" fill="#c0392b">100% Machine RAM</text>
  <line x1="830" y1="124" x2="830" y2="206" stroke="#c0392b" stroke-width="3.5" stroke-dasharray="7 5"/>
  <line x1="830" y1="34" x2="830" y2="47" stroke="#fff" stroke-width="3" stroke-dasharray="4 3"/>
  <line x1="830" y1="75" x2="830" y2="86" stroke="#fff" stroke-width="3" stroke-dasharray="4 3"/>
  <text x="30" y="132" font-size="18" font-weight="800" fill="#1f6b40">✓ Right: sized from used_memory_peak (maxmemory = 60–70% RAM)</text>
  <rect x="30" y="142" width="520" height="52" rx="6" fill="#2f7d4f"/>
  <text x="290" y="175" text-anchor="middle" font-size="17" font-weight="800" fill="#fff">used_memory_peak (data + overhead) ≤ 60–70%</text>
  <rect x="554" y="142" width="274" height="52" rx="6" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5" stroke-dasharray="7 4"/>
  <text x="691" y="175" text-anchor="middle" font-size="17" font-weight="800" fill="#1f6b40">Fork CoW headroom</text>
  <text x="846" y="163" font-size="18" font-weight="800" fill="#1f6b40">Survives BGSAVE</text>
  <text x="846" y="187" font-size="18" font-weight="800" fill="#1f6b40">&amp; traffic spikes ✓</text>
</svg>`;

/* Icon nét mảnh dùng trong icards. */
const icoMeter = iconSvg('<path d="M12 14l4-4"/><path d="M3.34 19a10 10 0 1 1 17.32 0"/>', '#336791');
const icoChip = iconSvg('<rect x="5" y="5" width="14" height="14" rx="2"/><path d="M9 1v4M15 1v4M9 19v4M15 19v4M1 9h4M1 15h4M19 9h4M19 15h4"/>', '#e08a1e');
const icoBox = iconSvg('<path d="M21 8l-9-5-9 5 9 5 9-5z"/><path d="M3 8v8l9 5 9-5V8"/><path d="M12 13v8"/>', '#2f7d4f');
const icoPeak = iconSvg('<polyline points="3 17 9 11 13 15 21 7"/><polyline points="15 7 21 7 21 13"/>', '#c0392b');
const icoFork = iconSvg('<circle cx="6" cy="6" r="3"/><circle cx="18" cy="6" r="3"/><circle cx="12" cy="18" r="3"/><path d="M6 9v2a4 4 0 0 0 4 4h4a4 4 0 0 0 4-4V9"/><line x1="12" y1="15" x2="12" y2="15"/>', '#c0392b');
const icoLayers = iconSvg('<polygon points="12 2 2 7 12 12 22 7 12 2"/><polyline points="2 12 12 17 22 12"/><polyline points="2 17 12 22 22 17"/>', '#336791');

export const slides = lamDeck({ chuong: 'Chapter 9 — Memory', bai: '9.1' }, [
  /* 1. Bìa */
  {
    cover: true,
    t: 'Where the memory<br>actually goes',
    sub: 'Four memory meters, hidden overhead,<br>fragmentation &amp; finding the real culprit.',
  },

  /* 2. Mục tiêu bài */
  {
    t: 'What you will get from this lesson',
    giua: true,
    body: `
<p style="margin:0;font-size:23px"><b>“Redis is using 8 GB”</b> is four different numbers that rarely agree — before tuning anything, learn to read the meter.</p>
${steps([
  `Read the <b>four core metrics</b> in ${c('INFO memory')} — and know which one triggers eviction vs sizing`,
  `Uncover the <b>hidden overhead</b> nobody owns via ${c('MEMORY STATS')} (dicts, backlog, client buffers)`,
  `Interpret ${c('mem_fragmentation_ratio')}: healthy (~1.1), reclaimable (&gt;1.5), and <b>swapping (&lt;1.0)</b>`,
  `Track down the exact memory-hogging key safely in production with ${c('--memkeys')}`,
  `Avoid the <b>3am OOM pitfall</b> by sizing from ${c('used_memory_peak')} plus fork headroom`,
])}
${box('Why this matters first', 'Picking the wrong memory number is how teams either buy a machine they did not need — or get OOM-killed at 3am on the one they have.', 'lam')}`,
  },

  /* 3. Ví dụ đời thường trước, định nghĩa sau */
  {
    t: 'Everyday example: a rented warehouse',
    body: `
${warehouseSvg()}
${two(
  box('Not all floor space holds goods', `Your boxes are ${c('used_memory_dataset')}. Shelves, aisles and the logbook are <b>overhead</b> — still paid for inside ${c('used_memory')}.`, 'lam'),
  box('Renting vs peak rush', `Empty bays held by the landlord inflate <b>RSS</b>. And you size the warehouse for <b>peak season</b> (${c('used_memory_peak')}), not a quiet Tuesday.`),
)}`,
  },

  /* 4. Lệnh thật: INFO memory */
  {
    t: 'Reading the meter: INFO memory',
    body: `
${runRedis(
  `redis-cli INFO memory | grep -E "^used_memory:|^used_memory_human|\\
^used_memory_rss_human|^used_memory_peak_human|^used_memory_dataset:|\\
^used_memory_lua|^maxmemory_human|^mem_fragmentation_ratio|^mem_allocator"`,
  `used_memory:1284419016
used_memory_human:1.20G
used_memory_rss_human:1.61G
used_memory_peak_human:2.84G
used_memory_dataset:1058291720
used_memory_lua:31744
maxmemory_human:4.00G
mem_fragmentation_ratio:1.29
mem_allocator:jemalloc-5.3.0`,
  { sm: true, hlOut: [2, 3, 4, 5, 8] },
)}
${two(
  box('Same server, four different answers', 'At the same instant: <b>1.06G</b> dataset, <b>1.20G</b> used_memory, <b>1.61G</b> RSS, and <b>2.84G</b> peak — inside a <b>4.00G</b> cap.', 'lam'),
  box('Allocator in the middle', `${c('jemalloc-5.3.0')} requests OS pages in chunks and hands slices to Redis — which is why OS RSS can exceed ${c('used_memory')}.`),
)}`,
  },

  /* 5. So sánh 4 con số theo tỉ lệ */
  {
    t: 'Four numbers, four different meanings',
    body: `
${fourBarsSvg()}
${bang(
  ['Metric', 'This reading', 'What it measures'],
  [
    [c('used_memory_dataset'), '1.06 GB', 'Just your keys and values — overhead removed (<b>18%</b> of 1.20G is not data)'],
    [c('used_memory'), '1.20 GB', 'What Redis asked the allocator for — compared against <b>maxmemory</b>'],
    [c('used_memory_rss'), '1.61 GB', 'Resident set size from the OS kernel — includes allocator-held pages'],
    [c('used_memory_peak'), '2.84 GB', 'High-water mark since start — the number to <b>size the machine</b> from'],
  ],
  { co: 19, crit: true },
)}`,
  },

  /* 6. Chi tiết vai trò từng con số */
  {
    t: 'What each of the four numbers governs',
    body: `
${icards([
  [icoMeter, 'used_memory → eviction', `Compared against ${c('maxmemory')} to decide eviction. Counts your data plus all Redis structures — <b>not</b> freed pages the allocator keeps.`],
  [icoChip, 'used_memory_rss → OS view', `Resident set size straight from the kernel. Above ${c('used_memory')} when pages stay held; <b>below</b> it when swapped to disk (worst case).`],
  [icoBox, 'used_memory_dataset → real data', `${c('used_memory')} minus overhead. Here 1.06 GB inside 1.20 GB means <b>18%</b> of Redis’s allocation is not your keys or values.`],
  [icoPeak, 'used_memory_peak → sizing', `High-water mark since boot. Far above current? Look for a bulk import, a large ${c('ZUNIONSTORE')}, or a ballooning client output buffer.`],
], 2, { fs: 19 })}
${box('One-line rule', `<b>Eviction</b> watches ${c('used_memory')} · <b>OOM &amp; swap</b> watch ${c('used_memory_rss')} · <b>Machine sizing</b> watches ${c('used_memory_peak')}.`, 'xanh')}`,
  },

  /* 7. Lệnh thật: MEMORY STATS */
  {
    t: 'The overhead nobody owns: MEMORY STATS',
    body: `
${runRedis(
  `redis-cli MEMORY STATS | paste - - | grep -E "overhead.total|keys.count|\\
dataset.bytes|dataset.percentage|peak.allocated|replication.backlog|\\
clients.normal|clients.slaves|aof.buffer|keys.bytes-per-key|fragmentation"`,
  `overhead.total      226127296
keys.count          1842033
dataset.bytes       1058291720
dataset.percentage  82.39
peak.allocated      3049283584
replication.backlog 67108864
clients.slaves      20512
clients.normal      1662480
aof.buffer          0
keys.bytes-per-key  697
fragmentation       1.29`,
  { sm: true, hlOut: [1, 4, 6, 8, 10] },
)}
${box('Hidden bill', `<b>226 MB</b> (${c('overhead.total')}) sits inside ${c('used_memory')} and <b>counts toward maxmemory</b>. Nobody owns it, yet your RAM budget still pays for it.`, '')}`,
  },

  /* 8. Giải phẫu 226 MB overhead */
  {
    t: 'Inside used_memory: where 226 MB went',
    body: `
${overheadSvg()}
${bang(
  ['Field', 'Reading', 'Why it matters & when to act'],
  [
    [c('overhead.total'), '226 MB', 'Keyspace &amp; expires dicts, headers, buffers — grows with <b>key count</b>, not value size (Lesson 5.2)'],
    [c('replication.backlog'), '64 MB', `Fixed ring buffer (${c('repl-backlog-size')}), kept once a replica connects (Chapter 11)`],
    [c('clients.normal'), '1.6 MB', `Healthy here. Hundreds of MB = huge ${c('HGETALL')} or slow subscriber (Lesson 8.1) — counts in ${c('maxmemory')}`],
    [c('keys.bytes-per-key'), '697 B', 'Total memory ÷ keys. Watch the trend: doubling overnight flags a data-shape change early'],
    [c('dataset.percentage'), '82.39%', 'Share of actual data. Below <b>~70%</b> on a large box = overhead dominates (too many tiny keys)'],
  ],
  { co: 17, crit: true },
)}`,
  },

  /* 9. Tỉ lệ phân mảnh — tín hiệu ba chiều */
  {
    t: 'Fragmentation: the three-way signal',
    body: `
${fragGaugeSvg()}
${cards([
  ['1.0 to 1.1 — healthy', 'Allocator is doing its job. A small gap is normal — turning on defrag here wastes CPU for no benefit.'],
  ['Above ~1.5 — real fragmentation', `Freed memory the OS has not reclaimed after big deletes or wildly varying sizes. ${c('activedefrag yes')} compacts live objects.`],
  ['Below 1.0 — the emergency', 'RSS &lt; used_memory means the kernel swapped Redis to disk. Fix by reducing memory or adding RAM — never “tune swappiness”.'],
  ['Restart / FLUSHDB — noise', `Needs a warm, steady instance to mean anything. Do not page anyone at 3am for a 90-second spike after ${c('FLUSHDB')}.`],
], 2)}`,
  },

  /* 10. Chẩn đoán phân mảnh: MEMORY DOCTOR */
  {
    t: 'Diagnosing fragmentation: MEMORY DOCTOR',
    giua: true,
    body: `
${runRedis(
  `redis-cli INFO memory | grep -E "fragmentation_ratio|fragmentation_bytes"
redis-cli MEMORY DOCTOR`,
  `mem_fragmentation_ratio:1.29
mem_fragmentation_bytes:329421928
Sam, I detected a few issues in this Redis instance memory implants:

 * High allocator fragmentation: This instance has an allocator
   external fragmentation greater than 1.1.`,
  { sm: true, hlOut: [1, 2, 5, 6] },
)}
${two(
  box('329 MB held by jemalloc', `${c('mem_fragmentation_bytes')} reports ~329 MB allocated from the OS that Redis is not currently using — the gap between RSS (1.61G) and ${c('used_memory')} (1.20G).`, 'lam'),
  box('Read the Doctor with context', `${c('MEMORY DOCTOR')} warns above <b>1.1</b>, but small gaps are normal. Spend background CPU on defrag only when fragmentation climbs toward <b>~1.5+</b>.`, ''),
)}`,
  },

  /* 11. Cách activedefrag đòi lại RAM */
  {
    t: 'How activedefrag reclaims RAM',
    body: `
${defragSvg()}
${two(
  cot(
    redisCli(`# Reclaim pages in background while serving
redis-cli CONFIG SET activedefrag yes
redis-cli CONFIG GET active-defrag-ignore-bytes \\
  active-defrag-threshold-lower
redis-cli INFO stats | grep active_defrag`, { sm: true, hl: [2] }),
    box('Thresholds & trade-off', `Starts only above <b>100 MB</b> waste (${c('104857600')}) and <b>10%</b> fragmentation — trades background CPU to return RAM.`, 'xanh'),
  ),
  term(`OK
1) "active-defrag-ignore-bytes"
2) "104857600"
3) "active-defrag-threshold-lower"
4) "10"
active_defrag_hits:18244
active_defrag_misses:2011
active_defrag_key_hits:9012
active_defrag_key_misses:118`, { sm: true, hl: [1, 6, 8] }),
)}`,
  },

  /* 12. Vì sao ratio < 1.0 là thảm hoạ độ trễ */
  {
    t: 'Why ratio &lt; 1.0 is a latency catastrophe',
    body: `
${swapStallSvg()}
${vsd(
  `<p style="margin:0;font-size:20px"><b>“Just tune vm.swappiness and hope”</b></p>
<p style="margin:6px 0 0;font-size:19px">Tweaking swappiness does not create RAM. The moment Redis touches a swapped page, a memory issue becomes a full-server latency outage.</p>`,
  `<p style="margin:0;font-size:20px"><b>Treat &lt; 1.0 as a live incident</b></p>
<p style="margin:6px 0 0;font-size:19px"><b>Reduce memory</b> (evict/trim oversized keys, cut overhead) or <b>add RAM</b> immediately so the entire working set stays resident.</p>`,
  '✗ Wrong response',
  '✓ Right response',
)}`,
  },

  /* 13. Tìm đúng thủ phạm: --memkeys */
  {
    t: 'Finding the actual culprit: --memkeys',
    body: `
${runRedis(
  `redis-cli --memkeys --memkeys-samples 0 2>/dev/null | tail -8
redis-cli --bigkeys 2>/dev/null | grep -A6 "summary"
redis-cli INFO keyspace`,
  `[100.00%] Biggest   hash found so far 'sess:archive' with 412880 bytes

-------- summary -------
Sampled 1842033 keys in the keyspace!
Total key length in bytes is 33156594 (avg len 18.00)

Biggest   hash found 'sess:archive' has 412880 bytes
Biggest string found 'cache:report:2026-08' has 8912304 bytes
Biggest   list found 'queue:dead' has 1204118 bytes

1842033 keys with 3 types (100.00% of keys)
db0:keys=1842033,expires=1799210,avg_ttl=241833`,
  { sm: true, hlOut: [7, 8, 9, 12] },
)}
${box('Culprits named in seconds', `${c('cache:report:2026-08')} is <b>8.9 MB</b>, ${c('queue:dead')} is <b>1.2 MB</b>, ${c('sess:archive')} is <b>413 KB</b> — and 1.80M of 1.84M keys have an expiry (${c('avg_ttl=241833')} ms).`, 'xanh')}`,
  },

  /* 14. Ba lệnh theo thứ tự + --memkeys vs --bigkeys */
  {
    t: 'Triage order &amp; --memkeys vs --bigkeys',
    body: `
${flow([
  { t: '1. INFO memory', s: 'data, overhead or frag?', mau: '#336791' },
  { t: '2. MEMORY STATS', s: 'which kind of overhead?', mau: '#e08a1e' },
  { t: '3. --memkeys', s: 'names the exact key', mau: '#2f7d4f' },
], { h: 132, fs: 21 })}
${bang(
  ['Tool', 'Ranks by', 'Production safety', 'What it catches'],
  [
    [c('--memkeys'), '<b>Bytes</b>', 'Uses SCAN — safe', '50-field hash holding <b>megabyte</b> values'],
    [c('--bigkeys'), 'Element count', 'Uses SCAN — safe', '500,000-field hash of tiny integers'],
    [c('KEYS *'), 'Lists all keys', '<span class="do">Blocks single thread</span>', 'Freezes all traffic — never run in prod'],
  ],
  { co: 19, crit: true, hl: [0] },
)}
${box('Why bytes beat element count', `A 50-field hash with megabyte values eats far more RAM than a 500,000-field hash of small integers — only ${c('--memkeys')} tells you (Lesson 5.2).`, 'lam')}`,
  },

  /* 15. Cái bẫy lúc 3 giờ sáng: chọn cỡ máy từ used_memory */
  {
    t: 'The 3am pitfall: sizing from used_memory',
    body: `
${sizingRamSvg()}
${icards([
  [icoFork, '1. The fork (+30–50% RSS)', `Background saves copy page tables + copy-on-write on writes. If RAM runs out, the OOM killer takes <b>Redis</b>, not the fork (Lesson 9.3).`],
  [icoPeak, '2. Peak, not average', `A nightly import or large ${c('ZUNIONSTORE')} sets ${c('used_memory_peak')}. ${c('maxmemory')} checks the <b>instantaneous</b> value, not a rolling average.`],
  [icoLayers, '3. Non-data overhead', `Replication backlog, client output buffers, AOF buffer and keyspace dict all count toward ${c('maxmemory')} — often <b>20–30%</b> on tiny keys.`],
], 3, { fs: 18 })}`,
  },

  /* 16. Bẫy hay gặp: sai vs đúng */
  {
    t: 'Common traps: wrong vs right',
    body: `
${vsd(
  `<ul style="font-size:20px;gap:10px">
<li><b>Size from current ${c('used_memory')}</b> and set ${c('maxmemory')} to <b>95%</b> of machine RAM</li>
<li><b>Tune swappiness</b> when ratio &lt; 1.0, or page on-call for a 90s spike right after ${c('FLUSHDB')}</li>
<li><b>Run ${c('KEYS *')}</b> or rely only on ${c('--bigkeys')} to find what filled memory</li>
<li><b>Assume 100%</b> of ${c('used_memory')} is your keys and values</li>
</ul>`,
  `<ul style="font-size:20px;gap:10px">
<li><b>Size from ${c('used_memory_peak')}</b> + fork headroom; set ${c('maxmemory')} to <b>60–70%</b> of machine RAM</li>
<li><b>Add RAM / cut memory</b> on &lt; 1.0; read fragmentation only on a <b>warm, steady</b> instance</li>
<li><b>Follow the order</b>: ${c('INFO memory')} → ${c('MEMORY STATS')} → ${c('--memkeys')} (SCAN-safe, by bytes)</li>
<li><b>Watch ${c('dataset.percentage')}</b> (&lt; 70% = overhead dominates) and ${c('keys.bytes-per-key')}</li>
</ul>`,
  '✗ Wrong habits',
  '✓ Production habits',
)}
${box('The 30–40% RAM gap is not waste', 'Treat the gap between <b>maxmemory</b> (60–70%) and machine RAM as the price of being able to run background saves without an OOM kill.', 'xanh')}`,
  },

  /* 17. Bài tập nhỏ + lời giải */
  {
    t: 'Exercise: read four meters & size a box',
    body: `
<p style="margin:0;font-size:21px">Diagnose each sample reading below, then pick a safe machine RAM &amp; ${c('maxmemory')} for Case D:</p>
${bang(
  ['Case', 'used_memory', 'rss', 'peak', 'maxmemory', 'ratio', 'Question'],
  [
    ['A', '2.00G', '2.12G', '2.20G', '4.00G', '1.06', 'Healthy, fragmented, or swapping?'],
    ['B', '2.00G', '3.40G', '2.30G', '4.00G', '1.70', 'What happened &amp; which config helps?'],
    ['C', '2.00G', '1.68G', '2.10G', '4.00G', '0.84', 'Urgency level &amp; right fix?'],
    ['D', '1.50G', '1.65G', '3.60G', '4.00G', '1.10', 'What RAM size is safe for BGSAVE?'],
  ],
  { co: 19, crit: true },
)}
${box('Answers', `<b>A)</b> Healthy (~1.1) — leave defrag off. <b>B)</b> Real fragmentation (&gt;1.5) — enable ${c('activedefrag yes')}. <b>C)</b> <span class="do">Emergency: swapping (&lt;1.0)</span> — cut memory or add RAM now; do not just tune swappiness. <b>D)</b> Size from <b>peak 3.60G</b> (not 1.50G): keeping ${c('maxmemory')} at 60–70% of RAM for 30–50% fork CoW needs an <b>8 GB</b> machine (e.g. ${c('maxmemory 4.8G–5.6G')}).`, 'xanh')}`,
  },

  /* 18. Tự kiểm 3 câu + đáp án */
  {
    t: 'Check yourself',
    giua: true,
    to: true,
    body: `
${steps([
  `Which metric does Redis compare against ${c('maxmemory')} for eviction — and which sizes the machine?`,
  `Why can ${c('overhead.total')} consume 20–30% of memory even when every stored value is tiny?`,
  `What does ${c('mem_fragmentation_ratio')} of <b>1.7</b> vs <b>0.85</b> mean, and how should you react?`,
])}
${box('Answers', `<b>1)</b> Eviction checks ${c('used_memory')}; size from ${c('used_memory_peak')} + fork headroom.<br><b>2)</b> Keyspace/expires dicts &amp; headers scale with <b>key count</b>, plus ${c('replication.backlog')} (64 MB) and ${c('clients.normal')}.<br><b>3)</b> <b>1.7</b> = allocator fragmentation → ${c('activedefrag yes')}. <b>0.85</b> = swapping (emergency) → cut memory or add RAM.`, 'xanh')}`,
  },

  /* 19. Tóm tắt + bài sau */
  {
    t: 'Summary & next steps',
    giua: true,
    body: `
${bang(
  ['Takeaway', 'Rule to remember'],
  [
    ['Four meters', `${c('used_memory')} (eviction) · ${c('_rss')} (OS view) · ${c('_dataset')} (real data) · ${c('_peak')} (sizing)`],
    ['Overhead', `Keyspace dict, ${c('replication.backlog')} (64 MB), client buffers — scales with <b>key count</b>, counts toward ${c('maxmemory')}`],
    ['Fragmentation', `~1.1 healthy · &gt;1.5 ${c('activedefrag')} helps · <b>&lt;1.0 swapping emergency</b> (incident, not tuning)`],
    ['Triage &amp; sizing', `${c('INFO memory')} → ${c('MEMORY STATS')} → ${c('--memkeys')} · size from peak, cap ${c('maxmemory')} at <b>60–70% RAM</b>`],
  ],
  { co: 19, crit: true },
)}
${two(
  box('Practice on Code Lab', `<b>cuongthai.com/code-lab</b> — “Read the meter”: diagnose 4 ${c('INFO memory')} readings, find culprits with ${c('--memkeys')}, and size for fork headroom.`, 'lam'),
  box('Connected & next', `<b>Connected:</b> Node.js 12.3 — picking the right structure saves 95× RAM.<br><b>Docs:</b> Redis Memory optimization &amp; ${c('MEMORY STATS')}.`, 'xanh'),
)}`,
  },
]);
