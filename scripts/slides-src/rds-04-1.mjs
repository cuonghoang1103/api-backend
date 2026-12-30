/**
 * rds-04-1 — Redis · Chapter 4 · Lesson 4.1 "Lists: queues and capped feeds" (slide EN, kiểu FU).
 * Nguồn: ngu-canh/bai-web.html (Chapter 4 · Lesson 4.1). Mọi lệnh và output đều lấy từ bản chạy thật trong bài web.
 */
import { lamDeck, redisCli, term, bang, two, cot, box, steps, icards, iconSvg, flow, vsd, c } from './_rds-chung.mjs';

export const deck = {
  key: 'rds-04-1',
  code: 'RDS 4.1',
  title: 'Lists: queues and capped feeds',
  sub: 'LPUSH/RPUSH · BLPOP · LMOVE · LTRIM · quicklist',
};

/* Icon nét mảnh dùng cho icards. */
const icoArrows = iconSvg('<path d="M5 12h14M13 6l6 6-6 6M11 6l-6 6 6 6"/>', '#336791');
const icoClock = iconSvg('<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>', '#e08a1e');
const icoShield = iconSvg('<path d="M12 3l7 3v6c0 5-3.5 8-7 9-3.5-1-7-4-7-9V6l7-3z"/><path d="M9 12l2 2 4-4"/>', '#2f7d4f');
const icoScissors = iconSvg('<circle cx="6" cy="7" r="2.5"/><circle cx="6" cy="17" r="2.5"/><path d="M8.2 8.4L19 17M8.2 15.6L19 7"/>', '#b85a2b');
const icoMemory = iconSvg('<rect x="4" y="6" width="16" height="12" rx="2"/><path d="M8 6V3M12 6V3M16 6V3M8 21v-3M12 21v-3M16 21v-3"/>', '#2f7d4f');
const icoBolt = iconSvg('<path d="M13 2L4 14h7l-1 8 9-12h-7l1-8z"/>', '#336791');
const icoLayers = iconSvg('<path d="M12 3l9 4.5-9 4.5-9-4.5L12 3z"/><path d="M3 12l9 4.5 9-4.5M3 16.5L12 21l9-4.5"/>', '#e08a1e');
const icoWarn = iconSvg('<path d="M12 3L2 20h20L12 3z"/><path d="M12 10v4M12 17h.01"/>', '#c0392b');

/* Sơ đồ 1: Cấu trúc liên kết hai đầu — hai đầu O(1), khúc giữa O(N). */
const svgEnds = () => `<svg viewBox="0 0 1110 285" width="1110" height="285" font-family="Arial">
  <defs>
    <marker id="arG" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#2f7d4f"/></marker>
    <marker id="arB" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#336791"/></marker>
    <marker id="arR" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#c0392b"/></marker>
  </defs>
  <rect x="320" y="4" width="470" height="44" rx="10" fill="#fdf0ee" stroke="#c0392b" stroke-width="2.5"/>
  <text x="555" y="33" text-anchor="middle" font-size="18" font-weight="800" fill="#a52a1d">Middle access (LINDEX / LREM) = O(N) walk</text>
  <path d="M247,86 L247,62 L555,62 L555,108" fill="none" stroke="#c0392b" stroke-width="3" stroke-dasharray="7 5" marker-end="url(#arR)"/>
  <rect x="10" y="96" width="144" height="114" rx="12" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="3"/>
  <text x="82" y="126" text-anchor="middle" font-size="18" font-weight="800" fill="#1f6b40">LEFT (head)</text>
  <text x="82" y="156" text-anchor="middle" font-size="16" font-weight="700" fill="#333" font-family="Menlo,monospace">LPUSH / LPOP</text>
  <text x="82" y="186" text-anchor="middle" font-size="17" font-weight="800" fill="#1f6b40">O(1) instant</text>
  <line x1="156" y1="153" x2="188" y2="153" stroke="#2f7d4f" stroke-width="3" marker-end="url(#arG)"/>
  <text x="247" y="109" text-anchor="middle" font-size="16" font-weight="700" fill="#1f6b40">index 0</text>
  <rect x="192" y="118" width="110" height="70" rx="10" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <text x="247" y="160" text-anchor="middle" font-size="18" font-weight="700" fill="#245077" font-family="Menlo,monospace">item:0</text>
  <text x="324" y="161" text-anchor="middle" font-size="22" font-weight="700" fill="#888">⇄</text>
  <rect x="346" y="118" width="110" height="70" rx="10" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <text x="401" y="160" text-anchor="middle" font-size="18" font-weight="700" fill="#245077" font-family="Menlo,monospace">item:1</text>
  <text x="478" y="161" text-anchor="middle" font-size="22" font-weight="700" fill="#888">⇄</text>
  <rect x="500" y="118" width="110" height="70" rx="10" fill="#fff7ef" stroke="#c0392b" stroke-width="2.5" stroke-dasharray="6 4"/>
  <text x="555" y="162" text-anchor="middle" font-size="24" font-weight="800" fill="#a52a1d">…</text>
  <text x="632" y="161" text-anchor="middle" font-size="22" font-weight="700" fill="#888">⇄</text>
  <rect x="654" y="118" width="110" height="70" rx="10" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <text x="709" y="160" text-anchor="middle" font-size="17" font-weight="700" fill="#245077" font-family="Menlo,monospace">item:N-2</text>
  <text x="786" y="161" text-anchor="middle" font-size="22" font-weight="700" fill="#888">⇄</text>
  <text x="863" y="109" text-anchor="middle" font-size="16" font-weight="700" fill="#245077">index -1</text>
  <rect x="808" y="118" width="110" height="70" rx="10" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <text x="863" y="160" text-anchor="middle" font-size="17" font-weight="700" fill="#245077" font-family="Menlo,monospace">item:N-1</text>
  <line x1="954" y1="153" x2="922" y2="153" stroke="#336791" stroke-width="3" marker-end="url(#arB)"/>
  <rect x="956" y="96" width="144" height="114" rx="12" fill="#eef4fa" stroke="#336791" stroke-width="3"/>
  <text x="1028" y="126" text-anchor="middle" font-size="18" font-weight="800" fill="#245077">RIGHT (tail)</text>
  <text x="1028" y="156" text-anchor="middle" font-size="16" font-weight="700" fill="#333" font-family="Menlo,monospace">RPUSH / RPOP</text>
  <text x="1028" y="186" text-anchor="middle" font-size="17" font-weight="800" fill="#245077">O(1) instant</text>
  <rect x="190" y="228" width="730" height="44" rx="10" fill="#fffaf5" stroke="#e3c9ae" stroke-width="2"/>
  <text x="555" y="256" text-anchor="middle" font-size="18" fill="#404040"><tspan font-weight="800" fill="#b85a2b">LLEN</tspan> is also O(1) — popping from 10 million items is as fast as popping from 10.</text>
</svg>`;

/* Sơ đồ 2: Mã hoá bên trong listpack → quicklist. */
const svgQuicklist = () => `<svg viewBox="0 0 1110 185" width="1110" height="185" font-family="Arial">
  <defs><marker id="arQ" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#b85a2b"/></marker></defs>
  <rect x="10" y="10" width="320" height="165" rx="12" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <text x="170" y="40" text-anchor="middle" font-size="20" font-weight="800" fill="#245077">Small list → listpack</text>
  <rect x="34" y="58" width="272" height="50" rx="8" fill="#fff" stroke="#336791" stroke-width="2"/>
  <line x1="102" y1="58" x2="102" y2="108" stroke="#c9dbec" stroke-width="2"/><line x1="170" y1="58" x2="170" y2="108" stroke="#c9dbec" stroke-width="2"/><line x1="238" y1="58" x2="238" y2="108" stroke="#c9dbec" stroke-width="2"/>
  <g font-family="Menlo,monospace" font-size="18" font-weight="700" fill="#245077" text-anchor="middle">
    <text x="68" y="90">a</text><text x="136" y="90">b</text><text x="204" y="90">c</text><text x="272" y="90">d</text>
  </g>
  <text x="170" y="138" text-anchor="middle" font-size="17" fill="#555">one flat memory allocation</text>
  <text x="170" y="162" text-anchor="middle" font-size="16" font-weight="700" fill="#245077">O(1) at both ends</text>
  <text x="390" y="72" text-anchor="middle" font-size="17" font-weight="800" fill="#b85a2b">&gt; 8 KB / node</text>
  <line x1="336" y1="92" x2="442" y2="92" stroke="#b85a2b" stroke-width="3.5" marker-end="url(#arQ)"/>
  <text x="390" y="118" text-anchor="middle" font-size="16" fill="#666">max-listpack</text>
  <rect x="450" y="10" width="650" height="165" rx="12" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="775" y="40" text-anchor="middle" font-size="20" font-weight="800" fill="#1f6b40">Large list → quicklist (linked list of listpacks)</text>
  <rect x="474" y="58" width="156" height="50" rx="8" fill="#fff" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="552" y="90" text-anchor="middle" font-size="17" font-weight="700" fill="#1f6b40" font-family="Menlo,monospace">listpack 1</text>
  <text x="652" y="91" text-anchor="middle" font-size="22" font-weight="700" fill="#2f7d4f">⇄</text>
  <rect x="674" y="58" width="156" height="50" rx="8" fill="#fff" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="752" y="90" text-anchor="middle" font-size="17" font-weight="700" fill="#1f6b40" font-family="Menlo,monospace">listpack 2</text>
  <text x="875" y="91" text-anchor="middle" font-size="20" font-weight="700" fill="#2f7d4f">⇄ … ⇄</text>
  <rect x="920" y="58" width="156" height="50" rx="8" fill="#fff" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="998" y="90" text-anchor="middle" font-size="17" font-weight="700" fill="#1f6b40" font-family="Menlo,monospace">listpack k</text>
  <text x="775" y="140" text-anchor="middle" font-size="17" fill="#555">head &amp; tail stay O(1) — middle index must walk nodes one by one</text>
  <text x="775" y="164" text-anchor="middle" font-size="16" font-weight="700" fill="#a52a1d">1M items: LINDEX 500000 = 9 µs, but LRANGE 0 -1 = 164 ms</text>
</svg>`;

/* Sơ đồ 3: BLPOP — kết nối chờ, máy chủ không bị chặn. */
const svgBlpop = () => `<svg viewBox="0 0 1110 212" width="1110" height="212" font-family="Arial">
  <defs>
    <marker id="bpO" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#b85a2b"/></marker>
    <marker id="bpG" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#2f7d4f"/></marker>
    <marker id="bpB" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#336791"/></marker>
  </defs>
  <rect x="10" y="14" width="300" height="184" rx="12" fill="#fff7ef" stroke="#e08a1e" stroke-width="3"/>
  <text x="160" y="46" text-anchor="middle" font-size="20" font-weight="800" fill="#b85a2b">Worker (Terminal 1)</text>
  <text x="160" y="78" text-anchor="middle" font-size="16" font-weight="700" fill="#333" font-family="Menlo,monospace">BLPOP queue:emails 30</text>
  <text x="160" y="114" text-anchor="middle" font-size="18" font-weight="800" fill="#b85a2b">Socket is PARKED</text>
  <text x="160" y="144" text-anchor="middle" font-size="17" fill="#555">no polling · no timer</text>
  <text x="160" y="172" text-anchor="middle" font-size="17" fill="#555">0% CPU while waiting</text>
  <line x1="312" y1="74" x2="390" y2="74" stroke="#b85a2b" stroke-width="3" marker-end="url(#bpO)"/>
  <text x="351" y="62" text-anchor="middle" font-size="16" font-weight="700" fill="#b85a2b">1. wait</text>
  <line x1="392" y1="142" x2="314" y2="142" stroke="#2f7d4f" stroke-width="3.5" marker-end="url(#bpG)"/>
  <text x="353" y="166" text-anchor="middle" font-size="16" font-weight="800" fill="#1f6b40">3. wake!</text>
  <rect x="395" y="14" width="320" height="184" rx="12" fill="#eef4fa" stroke="#336791" stroke-width="3"/>
  <text x="555" y="46" text-anchor="middle" font-size="21" font-weight="800" fill="#245077">Redis Event Loop</text>
  <rect x="418" y="62" width="274" height="44" rx="8" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2"/>
  <text x="555" y="90" text-anchor="middle" font-size="17" font-weight="700" fill="#1f6b40">Other clients: full speed!</text>
  <text x="555" y="136" text-anchor="middle" font-size="17" fill="#555">Tracks key → waiting socket</text>
  <text x="555" y="168" text-anchor="middle" font-size="16" font-weight="700" fill="#245077" font-family="Menlo,monospace">queue:emails → Worker 1</text>
  <line x1="798" y1="74" x2="720" y2="74" stroke="#336791" stroke-width="3" marker-end="url(#bpB)"/>
  <text x="759" y="62" text-anchor="middle" font-size="16" font-weight="700" fill="#245077">2. RPUSH</text>
  <line x1="718" y1="142" x2="796" y2="142" stroke="#336791" stroke-width="3" marker-end="url(#bpB)"/>
  <text x="757" y="166" text-anchor="middle" font-size="16" font-weight="700" fill="#245077">4. reply</text>
  <rect x="800" y="14" width="300" height="184" rx="12" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="3"/>
  <text x="950" y="46" text-anchor="middle" font-size="20" font-weight="800" fill="#1f6b40">Producer (Terminal 2)</text>
  <text x="950" y="78" text-anchor="middle" font-size="16" font-weight="700" fill="#333" font-family="Menlo,monospace">RPUSH queue:emails</text>
  <text x="950" y="102" text-anchor="middle" font-size="16" font-weight="700" fill="#333" font-family="Menlo,monospace">"welcome:1042"</text>
  <text x="950" y="142" text-anchor="middle" font-size="17" font-weight="700" fill="#245077">Gets (integer) 1</text>
  <text x="950" y="170" text-anchor="middle" font-size="17" fill="#1f6b40">after worker is served</text>
</svg>`;

/* Sơ đồ 4: LPOP mất việc vs LMOVE chuyển nguyên tử sang list xử lý. */
const svgLmoveCompare = () => `<svg viewBox="0 0 1110 316" width="1110" height="316" font-family="Arial">
  <defs>
    <marker id="lmR" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#c0392b"/></marker>
    <marker id="lmG" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#2f7d4f"/></marker>
  </defs>
  <rect x="10" y="6" width="1090" height="140" rx="12" fill="#fdf0ee" stroke="#c0392b" stroke-width="2.5"/>
  <text x="30" y="36" font-size="20" font-weight="800" fill="#a52a1d">✗ Bare LPOP — a worker crash loses the job forever</text>
  <rect x="30" y="54" width="224" height="72" rx="10" fill="#fff" stroke="#c0392b" stroke-width="2"/>
  <text x="142" y="82" text-anchor="middle" font-size="17" font-weight="700" fill="#333" font-family="Menlo,monospace">queue:jobs</text>
  <text x="142" y="108" text-anchor="middle" font-size="16" fill="#666" font-family="Menlo,monospace">[job:1, job:2]</text>
  <line x1="256" y1="90" x2="368" y2="90" stroke="#c0392b" stroke-width="3" marker-end="url(#lmR)"/>
  <text x="312" y="78" text-anchor="middle" font-size="17" font-weight="800" fill="#a52a1d" font-family="Menlo,monospace">LPOP</text>
  <rect x="374" y="54" width="246" height="72" rx="10" fill="#fff" stroke="#c0392b" stroke-width="2"/>
  <text x="497" y="82" text-anchor="middle" font-size="18" font-weight="800" fill="#333">Worker w1</text>
  <text x="497" y="108" text-anchor="middle" font-size="17" fill="#555">holds job:1 in RAM</text>
  <line x1="622" y1="90" x2="734" y2="90" stroke="#c0392b" stroke-width="3" marker-end="url(#lmR)"/>
  <text x="678" y="78" text-anchor="middle" font-size="17" font-weight="800" fill="#a52a1d">crash!</text>
  <rect x="740" y="54" width="338" height="72" rx="10" fill="#fde2e0" stroke="#c0392b" stroke-width="2.5"/>
  <text x="909" y="82" text-anchor="middle" font-size="18" font-weight="800" fill="#a52a1d">job:1 is GONE</text>
  <text x="909" y="108" text-anchor="middle" font-size="17" fill="#a52a1d">deleted from Redis, never finished</text>

  <rect x="10" y="162" width="1090" height="148" rx="12" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="30" y="192" font-size="20" font-weight="800" fill="#1f6b40">✓ LMOVE — atomic handoff to a per-worker processing list</text>
  <rect x="30" y="210" width="224" height="76" rx="10" fill="#fff" stroke="#2f7d4f" stroke-width="2"/>
  <text x="142" y="240" text-anchor="middle" font-size="17" font-weight="700" fill="#333" font-family="Menlo,monospace">queue:jobs</text>
  <text x="142" y="266" text-anchor="middle" font-size="16" fill="#666" font-family="Menlo,monospace">[job:2, job:3]</text>
  <line x1="256" y1="248" x2="368" y2="248" stroke="#2f7d4f" stroke-width="3" marker-end="url(#lmG)"/>
  <text x="312" y="236" text-anchor="middle" font-size="17" font-weight="800" fill="#1f6b40" font-family="Menlo,monospace">LMOVE</text>
  <text x="312" y="270" text-anchor="middle" font-size="16" fill="#1f6b40">atomic</text>
  <rect x="374" y="210" width="246" height="76" rx="10" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <text x="497" y="240" text-anchor="middle" font-size="17" font-weight="800" fill="#245077" font-family="Menlo,monospace">processing:w1</text>
  <text x="497" y="266" text-anchor="middle" font-size="16" font-weight="700" fill="#245077" font-family="Menlo,monospace">[job:1] (visible)</text>
  <line x1="622" y1="248" x2="734" y2="248" stroke="#2f7d4f" stroke-width="3" marker-end="url(#lmG)"/>
  <text x="678" y="236" text-anchor="middle" font-size="16" font-weight="800" fill="#1f6b40">on done</text>
  <text x="678" y="270" text-anchor="middle" font-size="16" font-weight="700" fill="#1f6b40" font-family="Menlo,monospace">LREM</text>
  <rect x="740" y="210" width="338" height="76" rx="10" fill="#fff" stroke="#2f7d4f" stroke-width="2"/>
  <text x="909" y="240" text-anchor="middle" font-size="18" font-weight="800" fill="#1f6b40">Safe on success or crash</text>
  <text x="909" y="266" text-anchor="middle" font-size="17" fill="#555">if w1 dies → sweeper requeues it</text>
</svg>`;

/* Sơ đồ 5: Cửa sổ trượt LTRIM giữ đúng 100 mục mới nhất. */
const svgLtrim = () => `<svg viewBox="0 0 1110 192" width="1110" height="192" font-family="Arial">
  <defs><marker id="ltB" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#336791"/></marker></defs>
  <rect x="10" y="38" width="154" height="106" rx="12" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <text x="87" y="68" text-anchor="middle" font-size="18" font-weight="800" fill="#245077" font-family="Menlo,monospace">LPUSH</text>
  <text x="87" y="98" text-anchor="middle" font-size="16" font-weight="700" fill="#333" font-family="Menlo,monospace">"post:9001"</text>
  <text x="87" y="126" text-anchor="middle" font-size="16" fill="#555">to head (0)</text>
  <line x1="166" y1="91" x2="208" y2="91" stroke="#336791" stroke-width="3.5" marker-end="url(#ltB)"/>
  <rect x="214" y="16" width="618" height="160" rx="12" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="3"/>
  <text x="523" y="44" text-anchor="middle" font-size="18" font-weight="800" fill="#1f6b40">LTRIM feed:1042 0 99 — kept (bounded at 100 items)</text>
  <rect x="234" y="60" width="136" height="66" rx="8" fill="#fff" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="302" y="88" text-anchor="middle" font-size="16" font-weight="700" fill="#245077" font-family="Menlo,monospace">post:9001</text>
  <text x="302" y="114" text-anchor="middle" font-size="16" fill="#1f6b40">index 0</text>
  <rect x="386" y="60" width="136" height="66" rx="8" fill="#fff" stroke="#2f7d4f" stroke-width="2"/>
  <text x="454" y="88" text-anchor="middle" font-size="16" font-weight="700" fill="#333" font-family="Menlo,monospace">post:8998</text>
  <text x="454" y="114" text-anchor="middle" font-size="16" fill="#666">index 1</text>
  <text x="598" y="102" text-anchor="middle" font-size="26" font-weight="800" fill="#2f7d4f">…</text>
  <rect x="676" y="60" width="136" height="66" rx="8" fill="#fff" stroke="#2f7d4f" stroke-width="2"/>
  <text x="744" y="88" text-anchor="middle" font-size="16" font-weight="700" fill="#333">oldest kept</text>
  <text x="744" y="114" text-anchor="middle" font-size="16" fill="#666">index 99</text>
  <text x="523" y="158" text-anchor="middle" font-size="16" font-weight="700" fill="#1f6b40">Page 1: LRANGE feed:1042 0 19 → O(20), independent of history</text>
  <line x1="850" y1="16" x2="850" y2="176" stroke="#c0392b" stroke-width="3.5" stroke-dasharray="7 5"/>
  <rect x="868" y="38" width="232" height="106" rx="12" fill="#fdf0ee" stroke="#c0392b" stroke-width="2.5"/>
  <text x="984" y="68" text-anchor="middle" font-size="18" font-weight="800" fill="#a52a1d">Index 100 evicted</text>
  <text x="984" y="98" text-anchor="middle" font-size="17" fill="#a52a1d">at most 1 removed</text>
  <text x="984" y="126" text-anchor="middle" font-size="16" fill="#666">≈ O(1) on every push</text>
</svg>`;

/* Sơ đồ 6: Bẫy phân trang LRANGE trang 1 vs trang 500. */
const svgPagination = () => `<svg viewBox="0 0 1110 206" width="1110" height="206" font-family="Arial">
  <rect x="10" y="10" width="290" height="84" rx="10" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="155" y="42" text-anchor="middle" font-size="19" font-weight="800" fill="#1f6b40">Page 1 (dev test)</text>
  <text x="155" y="72" text-anchor="middle" font-size="16" font-weight="700" fill="#333" font-family="Menlo,monospace">LRANGE key 0 19</text>
  <rect x="320" y="28" width="780" height="48" rx="8" fill="#f3f0ea" stroke="#bfbfbf" stroke-width="2"/>
  <rect x="320" y="28" width="104" height="48" rx="8" fill="#2f7d4f"/>
  <text x="372" y="58" text-anchor="middle" font-size="17" font-weight="800" fill="#fff">0..19</text>
  <text x="760" y="58" text-anchor="middle" font-size="18" font-weight="700" fill="#1f6b40">starts at head (S = 0) → O(20), instant!</text>

  <rect x="10" y="112" width="290" height="84" rx="10" fill="#fdf0ee" stroke="#c0392b" stroke-width="2.5"/>
  <text x="155" y="144" text-anchor="middle" font-size="19" font-weight="800" fill="#a52a1d">Page 500 (prod)</text>
  <text x="155" y="174" text-anchor="middle" font-size="16" font-weight="700" fill="#333" font-family="Menlo,monospace">LRANGE key 10000 10019</text>
  <rect x="320" y="130" width="780" height="48" rx="8" fill="#f3f0ea" stroke="#bfbfbf" stroke-width="2"/>
  <rect x="320" y="130" width="590" height="48" rx="8" fill="#fde2e0" stroke="#c0392b" stroke-width="2"/>
  <text x="615" y="160" text-anchor="middle" font-size="18" font-weight="800" fill="#a52a1d">walks 10,000 nodes while every other client waits!</text>
  <rect x="910" y="130" width="104" height="48" rx="6" fill="#c0392b"/>
  <text x="962" y="160" text-anchor="middle" font-size="16" font-weight="800" fill="#fff">20 items</text>
  <text x="1057" y="160" text-anchor="middle" font-size="22" font-weight="700" fill="#888">…</text>
</svg>`;

/* Sơ đồ 7: Cây quyết định chọn cấu trúc dữ liệu. */
const svgPick = () => `<svg viewBox="0 0 1110 326" width="1110" height="326" font-family="Arial">
  <defs><marker id="pkA" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#b85a2b"/></marker></defs>
  <rect x="10" y="112" width="224" height="102" rx="12" fill="#fffaf5" stroke="#b85a2b" stroke-width="3"/>
  <text x="122" y="154" text-anchor="middle" font-size="21" font-weight="800" fill="#b85a2b">What do you</text>
  <text x="122" y="184" text-anchor="middle" font-size="21" font-weight="800" fill="#b85a2b">need to build?</text>
  <path d="M234,136 L312,42" stroke="#b85a2b" stroke-width="3" marker-end="url(#pkA)"/>
  <path d="M234,154 L312,122" stroke="#b85a2b" stroke-width="3" marker-end="url(#pkA)"/>
  <path d="M234,172 L312,204" stroke="#b85a2b" stroke-width="3" marker-end="url(#pkA)"/>
  <path d="M234,190 L312,286" stroke="#b85a2b" stroke-width="3" marker-end="url(#pkA)"/>

  <rect x="318" y="8" width="342" height="68" rx="10" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="3"/>
  <text x="489" y="36" text-anchor="middle" font-size="20" font-weight="800" fill="#1f6b40">✓ Redis List</text>
  <text x="489" y="62" text-anchor="middle" font-size="16" fill="#555" font-family="Menlo,monospace">LPUSH · RPOP · LTRIM</text>
  <text x="684" y="36" font-size="19" font-weight="800" fill="#1f6b40">Queues, stacks, capped feeds</text>
  <text x="684" y="62" font-size="17" fill="#555">O(1) at both ends, bounded memory</text>

  <rect x="318" y="88" width="342" height="68" rx="10" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <text x="489" y="116" text-anchor="middle" font-size="20" font-weight="800" fill="#245077">Redis Set (Lesson 4.2)</text>
  <text x="489" y="142" text-anchor="middle" font-size="16" fill="#555" font-family="Menlo,monospace">SISMEMBER · SREM</text>
  <text x="684" y="116" font-size="19" font-weight="800" fill="#245077">Check membership / remove item</text>
  <text x="684" y="142" font-size="17" fill="#555">no LCONTAINS; LREM walks O(N)</text>

  <rect x="318" y="170" width="342" height="68" rx="10" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <text x="489" y="198" text-anchor="middle" font-size="20" font-weight="800" fill="#245077">Sorted Set (Lesson 4.3)</text>
  <text x="489" y="224" text-anchor="middle" font-size="16" fill="#555" font-family="Menlo,monospace">ZRANGEBYSCORE … LIMIT</text>
  <text x="684" y="198" font-size="19" font-weight="800" fill="#245077">Order by score or deep pages</text>
  <text x="684" y="224" font-size="17" fill="#555">O(log N) lookup &amp; pagination</text>

  <rect x="318" y="252" width="342" height="68" rx="10" fill="#fff7ef" stroke="#e08a1e" stroke-width="2.5"/>
  <text x="489" y="280" text-anchor="middle" font-size="20" font-weight="800" fill="#b85a2b">Streams (Ch 8) / BullMQ</text>
  <text x="489" y="306" text-anchor="middle" font-size="16" fill="#555" font-family="Menlo,monospace">XAUTOCLAIM · consumer groups</text>
  <text x="684" y="280" font-size="19" font-weight="800" fill="#b85a2b">Real production job queue</text>
  <text x="684" y="306" font-size="17" fill="#555">acks, retries, visibility, dead-letter</text>
</svg>`;

export const slides = lamDeck({ chuong: 'Chapter 4 — Lists', bai: '4.1' }, [
  {
    cover: true,
    t: 'Lists: queues<br>and capped feeds',
    sub: 'O(1) at both ends, O(N) in the middle —<br>blocking pops, reliable queues, and bounded feeds.',
  },

  {
    t: 'What you will get from this lesson',
    giua: true,
    body: `
${icards([
  [icoArrows, 'Ends vs. the middle', `Why ${c('LPUSH')}/${c('RPUSH')}/${c('LPOP')}/${c('RPOP')} are O(1), while ${c('LINDEX')}, ${c('LREM')} and deep ${c('LRANGE')} can stall Redis.`],
  [icoClock, 'Blocking pops', `How ${c('BLPOP')} and ${c('BLMPOP')} park one <b>connection</b> at 0% CPU while Redis serves everyone else.`],
  [icoShield, 'Reliable queues', `Atomic handoff with ${c('LMOVE')}/${c('BLMOVE')} to per-worker lists — and where Lists end and Streams/BullMQ begin.`],
  [icoScissors, 'Capped feeds & pitfalls', `Bounded memory with ${c('LPUSH')} + ${c('LTRIM')}, and why offset pagination on long lists breaks in production.`],
], 2, { fs: 20 })}
${box('One fact explains the entire lesson', 'A Redis list is a <b>doubly-linked structure</b>: O(1) at both ends and O(N) everywhere else. That tells you both what it excels at and what you must never use it for.', 'lam')}`,
  },

  {
    t: 'Everyday example first: a double-ended line',
    body: `
${svgEnds()}
<p style="font-size:22px;margin:0">Think of a train where you can couple or uncouple cars at the <b>front</b> or <b>back</b> in one step — but reaching car #500,000 means walking through half a million cars first.</p>
${two(
  box('What a List is great for', '<b>Queues</b> (push right, pop left), <b>stacks</b> (push/pop same end), and <b>recent-items feeds</b>.', 'xanh'),
  box('What a List is NOT for', 'Looking up by position, checking membership, or removing an arbitrary item from the middle.', 'do2'),
)}`,
  },

  {
    t: 'Core commands: push, pop, and inspect',
    body: `
${two(
  redisCli(`redis-cli RPUSH q a b c
redis-cli LPUSH q z
redis-cli LRANGE q 0 -1
redis-cli LPOP q; redis-cli RPOP q
redis-cli LLEN q
redis-cli LINDEX q 0
redis-cli LPOP q 2          # 6.2+: pop several`, { sm: true, hl: [1, 2, 4, 7] }),
  term(`(integer) 3
(integer) 4
1) "z"
2) "a"
3) "b"
4) "c"
"z"
"c"
(integer) 2
"a"
1) "a"
2) "b"`, { sm: true, hl: [3, 4, 5, 6] }),
  'r64',
)}
${flow([
  { t: 'RPUSH a b c', s: '[a, b, c]', mau: '#336791' },
  { t: 'LPUSH z', s: '[z, a, b, c]', mau: '#e08a1e' },
  { t: 'LPOP & RPOP', s: '[a, b]  (len 2)', mau: '#2f7d4f' },
  { t: 'LPOP q 2', s: '[]  (Redis 6.2+)', mau: '#b85a2b' },
], { h: 132, fs: 21 })}
<p class="nho" style="margin:0">Every output above is from a real Redis session: ${c('LPUSH')} adds to the left (index 0), ${c('RPUSH')} adds to the right (index -1).</p>`,
  },

  {
    t: 'Command complexity: O(1) vs O(N)',
    giua: true,
    body: `
${bang(
  ['Complexity', 'Commands', 'What happens under load'],
  [
    ['O(1)', `${c('LPUSH')} ${c('RPUSH')} ${c('LPOP')} ${c('RPOP')} ${c('LLEN')}`, 'Only operations you should build on. 10M items pops as fast as 10.'],
    ['O(S + N)', `${c('LRANGE')}`, `Offset S + count N. ${c('LRANGE q 0 9')} is cheap; ${c('LRANGE q 0 -1')} on a big list stalls Redis (Lesson 1.1).`],
    ['O(N)', `${c('LINDEX')} ${c('LSET')} ${c('LINSERT')} ${c('LREM')}`, `Walks from the nearest end. ${c('LINDEX q 0')} is instant; ${c('LINDEX q 500000')} blocks every other client.`],
    ['O(log N)', 'Sorted Set (not a List)', 'Need random access ("element #40,000")? Lists have no index — use a Sorted Set.'],
  ],
  { crit: true, co: 20, hl: [0] },
)}
${two(
  box('Build on O(1)', 'If your design only touches the head or tail, latency stays flat no matter how large the list grows.', 'xanh'),
  box('No random access, ever', 'Redis is single-threaded: one slow middle walk holds up every other client on the server.', 'do2'),
)}`,
  },

  {
    t: 'Under the hood: listpack → quicklist',
    body: `
${svgQuicklist()}
${two(
  redisCli(`redis-cli DEL big >/dev/null
python3 -c "
for i in range(1_000_000): print(f'RPUSH big item:{i}')
" | redis-cli --pipe >/dev/null
redis-cli OBJECT ENCODING big
redis-cli CONFIG GET list-max-listpack-size
redis-cli CONFIG SET slowlog-log-slower-than 0
redis-cli LINDEX big 500000     # then LREM, LRANGE 0 -1
redis-cli SLOWLOG GET 3         # time inside the server`, { sm: true, hl: [5, 6, 8, 9] }),
  term(`"quicklist"
1) "list-max-listpack-size"
2) "-2"             # -2 = 8 KB per node
LINDEX big 500000      9 µs
LREM   big ...    18,000 µs
LRANGE big 0 -1  164,000 µs`, { sm: true, hl: [1, 3, 6] }),
  'r64',
)}
${box('Real measurement on 1,000,000 items', `Past ${c('list-max-listpack-size')} (default <b>-2</b> = 8 KB per node), one flat ${c('listpack')} becomes a ${c('quicklist')}. Both keep ends O(1). A middle ${c('LINDEX')} skips whole nodes; ${c('LRANGE 0 -1')} holds the server for <b>164 ms</b>.`, 'lam')}`,
  },

  {
    t: 'Blocking pops: the connection waits, not the server',
    body: `
${two(
  redisCli(`# Terminal 1 — blocks up to 30s until an item arrives
redis-cli BLPOP queue:emails 30

# Terminal 2 — pushes a new job
redis-cli RPUSH queue:emails "welcome:1042"`, { sm: true, hl: [2, 5] }),
  term(`1) "queue:emails"
2) "welcome:1042"
(integer) 1`, { sm: true, hl: [1, 2] }),
  'r64',
)}
${svgBlpop()}
${box('Why each consumer needs its own connection (Lesson 1.5)', `${c('BLPOP')} is <b>not</b> a busy wait — Redis parks the socket and moves on. Because that socket cannot run other commands until pop returns, never share it with normal requests.`, 'xanh')}`,
  },

  {
    t: 'Multi-key BLPOP, BLMPOP & five blocking rules',
    giua: true,
    body: `
${two(
  redisCli(`redis-cli BLPOP q1 q2 q3 5            # first non-empty wins
redis-cli BLPOP q 0                   # 0 = wait forever
redis-cli BLMPOP 5 2 q1 q2 LEFT COUNT 10   # 7.0+: batch
redis-cli INFO clients | grep blocked`, { sm: true, hl: [1, 3, 4] }),
  term(`(nil)
blocked_clients:3`, { sm: true, hl: [2] }),
  'r73',
)}
${bang(
  ['Rule', 'What to know in production'],
  [
    [`Timeout ${c('0')}`, 'Waits forever — trap behind proxies or load balancers that kill idle sockets. Prefer a finite timeout + loop.'],
    ['Priority keys', `${c('BLPOP high normal low 5')} drains ${c('high')} completely first — 2-line priority queue, with starvation risk.`],
    ['FIFO wake order', 'The client that blocked first is served first — fair when 20 workers share one queue.'],
    [c('blocked_clients'), 'Live worker count in INFO. Drops to 0 when you expect 20? Your consumers are dead — alert on it (Ch 12).'],
    ['Inside MULTI', 'Blocking variants never block in a transaction; they act like non-blocking LPOP and return nil (Ch 7).'],
  ],
  { crit: true, co: 19 },
)}
${box('Production rule of thumb', `Always wrap ${c('BLPOP')}/${c('BLMPOP')} in a <b>finite-timeout loop</b> so proxies never sever silent sockets, and alert whenever ${c('blocked_clients')} unexpectedly drops to 0.`, 'lam')}`,
  },

  {
    t: 'Why bare LPOP loses jobs when a worker crashes',
    giua: true,
    body: `
${svgLmoveCompare()}
${box('The reliable-queue idea', `${c('LMOVE')} (which replaces the deprecated ${c('RPOPLPUSH')}) pops from the queue and pushes into ${c('processing:w1')} in <b>one atomic step</b>. The job never disappears into thin air — if the worker crashes, it remains visible in Redis.`, 'lam')}`,
  },

  {
    t: 'LMOVE: the reliable-queue pattern in action',
    giua: true,
    body: `
${two(
  redisCli(`# Move atomically to a per-worker processing list
redis-cli RPUSH queue:jobs job:1 job:2 job:3
redis-cli LMOVE queue:jobs processing:w1 LEFT RIGHT
redis-cli LRANGE queue:jobs 0 -1
redis-cli LRANGE processing:w1 0 -1
# …after the job succeeds, remove it
redis-cli LREM processing:w1 1 job:1`, { sm: true, hl: [3, 7] }),
  term(`(integer) 3
"job:1"
1) "job:2"
2) "job:3"
1) "job:1"
(integer) 1`, { sm: true, hl: [2, 5, 6] }),
  'r64',
)}
${steps([
  `<b>One processing list per worker (${c('processing:${workerId}')})</b> — lets a sweeper know <i>which</i> worker is stuck (a shared list loses attribution).`,
  `<b>Use ${c('BLMOVE queue:jobs processing:w1 LEFT RIGHT 5')}</b> — same atomicity plus a blocking wait: the shape of every list-based worker loop worth writing.`,
  `<b>Remove only after success (${c('LREM')})</b> — if the worker dies mid-job, the item stays in ${c('processing:w1')} for recovery.`,
])}`,
  },

  {
    t: 'When you are rebuilding a real job queue',
    giua: true,
    body: `
${flow([
  { t: 'BLMOVE', s: 'atomic pop + move', mau: '#336791' },
  { t: '+ Sweeper', s: 'requeue stuck jobs', mau: '#e08a1e' },
  { t: '+ Heartbeat & retry', s: 'retry count + DLQ', mau: '#c0392b' },
  { t: '= Streams / BullMQ', s: 'built-in (Ch 8 / 13.2)', mau: '#2f7d4f' },
], { h: 146, fs: 21 })}
${bang(
  ['Feature', 'List + BLMOVE', 'Redis Streams (Ch 8)', 'BullMQ (Node.js 13.2)'],
  [
    ['Acknowledgements', `Manual (${c('LREM')})`, `Native (${c('XACK')})`, 'Built-in worker ack'],
    ['Crash recovery', 'Write your own sweeper + heartbeat', `Native consumer groups + ${c('XAUTOCLAIM')}`, 'Automatic stall detection'],
    ['Retries & dead-letter', 'Build it yourself', 'Manual or consumer logic', 'Built-in backoff, retries, DLQ'],
    ['Best for', 'Simple, lightweight handoff', 'Event logs & multi-consumer queues', 'Production Node.js job queues'],
  ],
  { crit: true, co: 19, hl: [1, 2] },
)}`,
  },

  {
    t: 'LTRIM: a feed that cannot grow',
    body: `
${svgLtrim()}
${two(
  redisCli(`# Keep only the 100 most recent items, on every write
redis-cli LPUSH feed:1042 "post:9001"
redis-cli LTRIM feed:1042 0 99
redis-cli LLEN feed:1042
redis-cli LRANGE feed:1042 0 4`, { sm: true, hl: [2, 3] }),
  term(`(integer) 101
OK
(integer) 100
1) "post:9001"
2) "post:8998"
3) "post:8997"
4) "post:8994"
5) "post:8990"`, { sm: true, hl: [1, 3] }),
  'r64',
)}
<p class="nho" style="margin:0">${c('LPUSH')} briefly brought the feed to <b>101</b> items; ${c('LTRIM feed:1042 0 99')} trimmed it right back to <b>100</b>, newest first.</p>`,
  },

  {
    t: 'Why LPUSH + LTRIM is cheap — and when it blocks',
    giua: true,
    body: `
${vsd(
  `<p style="font-size:20px;margin:0">Let a feed grow to <b>10,000,000</b> items, then run ${c('LTRIM feed 0 99')} once.</p>
   <p style="font-size:19px;margin:8px 0 0">${c('LTRIM')} is <b>O(N) in the number of removed elements</b> — evicting 9,999,900 items <b>blocks Redis</b> for every client.</p>`,
  `<p style="font-size:20px;margin:0">Send ${c('LPUSH')} + ${c('LTRIM feed 0 99')} together in a <b>pipeline</b> on every write.</p>
   <p style="font-size:19px;margin:8px 0 0">Removes at most <b>1 element</b> per push — costs almost nothing and enforces the cap continuously.</p>`,
  '✗ Trim once after it grows huge',
  '✓ Canonical capped feed (trim every push)',
)}
${icards([
  [icoMemory, 'Bounded memory', 'Never exceeds 100 entries per user, no matter how active they get.'],
  [icoBolt, 'O(20) page-one reads', `${c('LRANGE key 0 19')} stays constant-time, independent of full history.`],
  [icoLayers, 'One network trip', `Pipeline ${c('LPUSH')} + ${c('LTRIM')} together — fast and clean.`],
], 3, { fs: 19 })}
${box('Rule of thumb', 'Never let a capped list grow unboundedly and clean it up in a batch job — trim on every write so each trim removes at most one item.', 'lam')}`,
  },

  {
    t: 'Pitfall: paginating a long list with LRANGE',
    giua: true,
    body: `
${svgPagination()}
${vsd(
  `<p style="font-size:19px;margin:0"><b>Why it hurts in production:</b> invisible in dev (nobody scrolls past page 3), then shows up as mysterious latency spikes.</p>
   <p style="font-size:19px;margin:8px 0 0">Same rule for large ${c('LINDEX')} and ${c('LREM')} on long lists: any command not touching an end walks the list.</p>`,
  `<p style="font-size:19px;margin:0"><b>Fix 1 — Cap with ${c('LTRIM')}:</b> deep pages cannot exist (honest: nobody reads page 500 of a feed).</p>
   <p style="font-size:19px;margin:8px 0 0"><b>Fix 2 — Sorted Set:</b> score by timestamp + ${c('ZRANGEBYSCORE … LIMIT')} → <b>O(log N + count)</b> at any depth.</p>`,
  '✗ Offset pagination: LRANGE key offset offset+19',
  '✓ Two safe alternatives',
)}`,
  },

  {
    t: 'What lists are — and are not — for',
    giua: true,
    body: `
${svgPick()}
${box('Remember what Lists lack', `There is no ${c('LCONTAINS')}, ${c('LREM')} walks O(N), and lists only sort by <b>insertion order</b> (never by score). Push one end, pop the other, trim to a bound — inside that shape, a List is unbeatable.`, 'do2')}`,
  },

  {
    t: 'Exercise: classify commands & fix two patterns',
    giua: true,
    body: two(
      cot(
        box('Your tasks', steps([
          `Classify as <b>O(1)</b> or <b>O(N)/O(S+N)</b>: ${c('RPUSH')}, ${c('LLEN')}, <span style="white-space:nowrap">${c('LINDEX q 50000')}</span>, ${c('LREM')}, <span style="white-space:nowrap">${c('LRANGE q 0 19')}</span>, <span style="white-space:nowrap">${c('LRANGE q 5000 5019')}</span>.`,
          `Write the pipelined commands to store only the <b>50 most recent</b> alerts in ${c('alerts:42')}.`,
          `Your worker uses <span style="white-space:nowrap">${c('BLPOP queue:jobs 5')}</span> and drops jobs on crashes. Rewrite the pop command.`,
        ]), 'lam'),
      ),
      cot(
        box('1) Complexity answers', `<ul style="font-size:19px;gap:4px">
          <li><b>O(1):</b> ${c('RPUSH')}, ${c('LLEN')}</li>
          <li><b>O(S+N):</b> <span style="white-space:nowrap">${c('LRANGE q 0 19')}</span> (cheap, S=0) · <span style="white-space:nowrap">${c('LRANGE q 5000 5019')}</span> (slow, walks 5,000)</li>
          <li><b>O(N):</b> <span style="white-space:nowrap">${c('LINDEX q 50000')}</span>, ${c('LREM')}</li>
        </ul>`, 'xanh'),
        box('2) Capped feed & 3) Crash-safe pop', redisCli(`# 2) Pipelined on every write
LPUSH alerts:42 "msg:701"
LTRIM alerts:42 0 49

# 3) Atomic move + ack after success
BLMOVE queue:jobs processing:w1 LEFT RIGHT 5
# …process job… then LREM processing:w1 1 <job>`, { sm: true }), 'xanh'),
      ),
    ),
  },

  {
    t: 'Check yourself',
    to: true,
    giua: true,
    body: `
<ol>
  <li>Why is ${c('BLPOP')} not a “busy wait”, and why must every blocking consumer have its <b>own connection</b>?</li>
  <li>Why is ${c('LTRIM feed 0 99')} nearly free after every ${c('LPUSH')}, yet dangerous when run once on a 10M-item list?</li>
  <li>Why does ${c('LRANGE key 10000 10019')} pass in dev and spike latency in production — and what are the two fixes?</li>
</ol>
${box('Answers', `1) Redis registers the client against the key and moves on (0% CPU); that socket stays parked until pop returns, so it cannot serve other commands. 2) ${c('LTRIM')} is O(removed): 1 item per push ≈ O(1), 9.99M items at once blocks Redis. 3) ${c('LRANGE')} is O(S+N) and walks 10,000 nodes; fix by capping with ${c('LTRIM')} or switching to a Sorted Set (${c('ZRANGEBYSCORE … LIMIT')}).`, 'xanh')}`,
  },

  {
    t: 'Summary & what comes next',
    giua: true,
    body: `
${icards([
  [icoArrows, '1. O(1) ends, O(N) middle', `Build on ${c('LPUSH')}/${c('RPUSH')}/${c('LPOP')}/${c('RPOP')}; treat ${c('LINDEX')}, ${c('LREM')} and deep ${c('LRANGE')} as latency risks.`],
  [icoClock, '2. Connection waits, not server', `${c('BLPOP')}/${c('BLMOVE')} park the socket cleanly in FIFO order — give each blocking consumer its own connection.`],
  [icoWarn, '3. Feeds ≠ full job queues', `${c('LPUSH')} + ${c('LTRIM')} bounds feeds cleanly; real job queues need acks, retries and sweepers (Streams / BullMQ).`],
], 3, { fs: 19 })}
${two(
  box('Next lessons', `<p style="margin:0;font-size:20px"><b>Lesson 4.2 — Sets:</b> O(1) membership, deduplication, and why there is no ${c('LCONTAINS')}.</p>
   <p style="margin:6px 0 0;font-size:19px"><b>Related:</b> Node.js 13.2 — <b>BullMQ</b> (real job queues on Redis) · Chapter 8 — <b>Streams</b>.</p>`, 'lam'),
  box('Practice on Code Lab', `<p style="margin:0;font-size:20px">Graded lab: write a ${c('BLMOVE')} worker loop + sweeper, build a capped feed with ${c('LPUSH')} + ${c('LTRIM')}, and classify 8 list commands.</p>
   <p style="margin:6px 0 0;font-size:19px"><b>cuongthai.com/code-lab</b></p>`, 'xanh'),
)}`,
  },
]);
