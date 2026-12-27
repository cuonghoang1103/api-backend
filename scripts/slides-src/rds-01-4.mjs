/**
 * rds-01-4 — Redis · Chapter 1 · Lesson 1.4 "Pipelining: 100 round trips become one" (slide EN, kiểu FU).
 * Nguồn: ngu-canh/bai-web.html. Mọi lệnh & output là số đo thật từ bài web.
 */
import { lamDeck, redisCli, js, term, runRedis, bang, two, cot, box, steps, icards, iconSvg, flow, vsd, c } from './_rds-chung.mjs';

const zm = (h, z = 1.0) => `<div style="zoom:${z}">${h}</div>`;

export const deck = {
  key: 'rds-01-4',
  code: 'RDS 1.4',
  title: 'Pipelining: 100 round trips become one',
  sub: 'RTT · pipelining · variadic commands · batch size · bulk loading',
};

/* SVG 0: Ví dụ đời thường — đi 100 chuyến mỗi chuyến 1 lá thư vs 1 chuyến cả túi 100 lá. */
const errandSvg = () => `<svg viewBox="0 0 1110 284" width="1110" height="284" font-family="Arial">
  <defs>
    <marker id="erR" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6.5" markerHeight="6.5" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#c0392b"/></marker>
    <marker id="erG" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6.5" markerHeight="6.5" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#2f7d4f"/></marker>
    <marker id="erO" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6.5" markerHeight="6.5" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#e08a1e"/></marker>
  </defs>
  <!-- Left: 100 trips -->
  <rect x="8" y="6" width="538" height="272" rx="12" fill="#fdf0ee" stroke="#c0392b" stroke-width="2.5"/>
  <text x="277" y="36" text-anchor="middle" font-size="20" font-weight="800" fill="#a52a1d">100 trips × 1 letter (without pipelining)</text>
  <!-- Desk -->
  <rect x="30" y="64" width="118" height="114" rx="10" fill="#fff" stroke="#336791" stroke-width="2"/>
  <rect x="61" y="84" width="56" height="36" rx="4" fill="#eef4fa" stroke="#336791" stroke-width="2"/>
  <path d="M61,86 L89,105 L117,86" fill="none" stroke="#336791" stroke-width="2"/>
  <rect x="65" y="90" width="56" height="36" rx="4" fill="#fff" stroke="#336791" stroke-width="2"/>
  <path d="M65,92 L93,111 L121,92" fill="none" stroke="#336791" stroke-width="2"/>
  <text x="89" y="164" text-anchor="middle" font-size="16" font-weight="700" fill="#245077">Your desk</text>
  <!-- Post office -->
  <rect x="406" y="64" width="118" height="114" rx="10" fill="#fff" stroke="#2f7d4f" stroke-width="2"/>
  <path d="M443,128 L443,96 A22,22 0 0 1 487,96 L487,128 Z" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <line x1="452" y1="102" x2="478" y2="102" stroke="#2f7d4f" stroke-width="3" stroke-linecap="round"/>
  <text x="465" y="164" text-anchor="middle" font-size="16" font-weight="700" fill="#1f6b40">Post office</text>
  <!-- Back & forth arrows -->
  <line x1="158" y1="84" x2="396" y2="84" stroke="#c0392b" stroke-width="2.5" stroke-dasharray="6 4" marker-end="url(#erR)"/>
  <line x1="396" y1="106" x2="158" y2="106" stroke="#c0392b" stroke-width="2.5" stroke-dasharray="6 4" marker-end="url(#erR)"/>
  <line x1="158" y1="128" x2="396" y2="128" stroke="#c0392b" stroke-width="2.5" stroke-dasharray="6 4" marker-end="url(#erR)"/>
  <line x1="396" y1="150" x2="158" y2="150" stroke="#c0392b" stroke-width="2.5" stroke-dasharray="6 4" marker-end="url(#erR)"/>
  <text x="277" y="176" text-anchor="middle" font-size="16" font-weight="700" fill="#a52a1d">1 letter each trip × 100</text>
  <text x="277" y="224" text-anchor="middle" font-size="18" font-weight="800" fill="#a52a1d">99% of your day is spent walking</text>
  <text x="277" y="252" text-anchor="middle" font-size="16" fill="#555">= 100 network round trips (RTT)</text>

  <!-- Right: 1 trip -->
  <rect x="564" y="6" width="538" height="272" rx="12" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="833" y="36" text-anchor="middle" font-size="20" font-weight="800" fill="#1f6b40">1 trip × 100 letters (with pipelining)</text>
  <!-- Desk -->
  <rect x="586" y="64" width="118" height="114" rx="10" fill="#fff" stroke="#336791" stroke-width="2"/>
  <rect x="621" y="90" width="48" height="36" rx="4" fill="#eef4fa" stroke="#336791" stroke-width="2" stroke-dasharray="4 3"/>
  <text x="645" y="164" text-anchor="middle" font-size="16" font-weight="700" fill="#245077">Your desk</text>
  <!-- Post office -->
  <rect x="962" y="64" width="118" height="114" rx="10" fill="#fff" stroke="#2f7d4f" stroke-width="2"/>
  <path d="M999,128 L999,96 A22,22 0 0 1 1043,96 L1043,128 Z" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <line x1="1008" y1="102" x2="1034" y2="102" stroke="#2f7d4f" stroke-width="3" stroke-linecap="round"/>
  <text x="1021" y="164" text-anchor="middle" font-size="16" font-weight="700" fill="#1f6b40">Post office</text>
  <!-- One bag arrow -->
  <line x1="714" y1="108" x2="952" y2="108" stroke="#e08a1e" stroke-width="4" marker-end="url(#erO)"/>
  <rect x="774" y="88" width="118" height="40" rx="8" fill="#fff7ef" stroke="#e08a1e" stroke-width="2.5"/>
  <text x="833" y="114" text-anchor="middle" font-size="17" font-weight="800" fill="#9a4a12">100 letters</text>
  <line x1="952" y1="148" x2="714" y2="148" stroke="#2f7d4f" stroke-width="3" marker-end="url(#erG)"/>
  <text x="833" y="176" text-anchor="middle" font-size="16" font-weight="700" fill="#1f6b40">100 receipts back</text>
  <text x="833" y="224" text-anchor="middle" font-size="18" font-weight="800" fill="#1f6b40">1 walk — same post office, same letters</text>
  <text x="833" y="252" text-anchor="middle" font-size="16" fill="#555">= 1 network round trip + execution</text>
</svg>`;

/* SVG 1: Không pipeline vs có pipeline (sequence diagram). */
const rttTimeline = () => `<svg viewBox="0 0 1110 330" width="1110" height="330" font-family="Arial">
  <defs>
    <marker id="arB" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6.5" markerHeight="6.5" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#336791"/></marker>
    <marker id="arG" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6.5" markerHeight="6.5" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#2f7d4f"/></marker>
    <marker id="arR" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6.5" markerHeight="6.5" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#c0392b"/></marker>
  </defs>
  <!-- Left panel: Without pipelining -->
  <rect x="8" y="6" width="538" height="318" rx="12" fill="#fdf0ee" stroke="#c0392b" stroke-width="2.5"/>
  <text x="277" y="34" text-anchor="middle" font-size="20" font-weight="800" fill="#a52a1d">Without pipelining (1,000 round trips)</text>
  <rect x="36" y="48" width="116" height="32" rx="7" fill="#fff" stroke="#336791" stroke-width="2"/>
  <text x="94" y="70" text-anchor="middle" font-size="17" font-weight="700" fill="#336791">Client</text>
  <rect x="398" y="48" width="116" height="32" rx="7" fill="#fff" stroke="#2f7d4f" stroke-width="2"/>
  <text x="456" y="70" text-anchor="middle" font-size="17" font-weight="700" fill="#2f7d4f">Redis</text>
  <line x1="94" y1="80" x2="94" y2="274" stroke="#c0392b" stroke-width="3" stroke-dasharray="5 4"/>
  <line x1="456" y1="80" x2="456" y2="274" stroke="#888" stroke-width="2.5"/>
  <!-- Round 1 -->
  <line x1="100" y1="104" x2="448" y2="104" stroke="#c0392b" stroke-width="2.5" marker-end="url(#arR)"/>
  <text x="274" y="98" text-anchor="middle" font-size="16" font-family="Menlo,monospace" fill="#333">SET k:1 v</text>
  <rect x="450" y="104" width="12" height="14" rx="2" fill="#2f7d4f"/>
  <line x1="448" y1="126" x2="100" y2="126" stroke="#c0392b" stroke-width="2.5" marker-end="url(#arR)"/>
  <text x="274" y="121" text-anchor="middle" font-size="16" font-family="Menlo,monospace" fill="#555">OK</text>
  <rect x="88" y="104" width="12" height="22" rx="2" fill="#c0392b" opacity=".7"/>
  <!-- Round 2 -->
  <line x1="100" y1="158" x2="448" y2="158" stroke="#c0392b" stroke-width="2.5" marker-end="url(#arR)"/>
  <text x="274" y="152" text-anchor="middle" font-size="16" font-family="Menlo,monospace" fill="#333">SET k:2 v</text>
  <rect x="450" y="158" width="12" height="14" rx="2" fill="#2f7d4f"/>
  <line x1="448" y1="180" x2="100" y2="180" stroke="#c0392b" stroke-width="2.5" marker-end="url(#arR)"/>
  <text x="274" y="175" text-anchor="middle" font-size="16" font-family="Menlo,monospace" fill="#555">OK</text>
  <rect x="88" y="158" width="12" height="22" rx="2" fill="#c0392b" opacity=".7"/>
  <!-- Repeat -->
  <text x="274" y="212" text-anchor="middle" font-size="17" font-weight="700" fill="#a52a1d">… send · wait · receive (× 1,000) …</text>
  <line x1="100" y1="240" x2="448" y2="240" stroke="#c0392b" stroke-width="2.5" marker-end="url(#arR)"/>
  <text x="274" y="234" text-anchor="middle" font-size="16" font-family="Menlo,monospace" fill="#333">SET k:1000 v</text>
  <rect x="450" y="240" width="12" height="14" rx="2" fill="#2f7d4f"/>
  <line x1="448" y1="262" x2="100" y2="262" stroke="#c0392b" stroke-width="2.5" marker-end="url(#arR)"/>
  <text x="274" y="257" text-anchor="middle" font-size="16" font-family="Menlo,monospace" fill="#555">OK</text>
  <text x="277" y="306" text-anchor="middle" font-size="17" font-weight="800" fill="#a52a1d">1,000 × 0.3ms ≈ 300ms waiting · 2ms work</text>

  <!-- Right panel: With pipelining -->
  <rect x="564" y="6" width="538" height="318" rx="12" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="833" y="34" text-anchor="middle" font-size="20" font-weight="800" fill="#1f6b40">With pipelining (1 round trip)</text>
  <rect x="592" y="48" width="116" height="32" rx="7" fill="#fff" stroke="#336791" stroke-width="2"/>
  <text x="650" y="70" text-anchor="middle" font-size="17" font-weight="700" fill="#336791">Client</text>
  <rect x="954" y="48" width="116" height="32" rx="7" fill="#fff" stroke="#2f7d4f" stroke-width="2"/>
  <text x="1012" y="70" text-anchor="middle" font-size="17" font-weight="700" fill="#2f7d4f">Redis</text>
  <line x1="650" y1="80" x2="650" y2="274" stroke="#336791" stroke-width="2.5"/>
  <line x1="1012" y1="80" x2="1012" y2="274" stroke="#2f7d4f" stroke-width="2.5"/>
  <!-- Batch send -->
  <line x1="656" y1="104" x2="1004" y2="104" stroke="#336791" stroke-width="2.5" marker-end="url(#arB)"/>
  <text x="830" y="98" text-anchor="middle" font-size="16" font-family="Menlo,monospace" fill="#245077">SET k:1 v</text>
  <line x1="656" y1="130" x2="1004" y2="130" stroke="#336791" stroke-width="2.5" marker-end="url(#arB)"/>
  <text x="830" y="124" text-anchor="middle" font-size="16" font-family="Menlo,monospace" fill="#245077">SET k:2 v</text>
  <line x1="656" y1="156" x2="1004" y2="156" stroke="#336791" stroke-width="2.5" marker-end="url(#arB)"/>
  <text x="830" y="150" text-anchor="middle" font-size="16" font-family="Menlo,monospace" fill="#245077">… SET k:1000 v</text>
  <!-- Continuous Redis execution -->
  <rect x="1005" y="158" width="14" height="48" rx="3" fill="#2f7d4f"/>
  <text x="992" y="188" text-anchor="end" font-size="16" font-weight="700" fill="#1f6b40">runs all 1,000 in order (2ms)</text>
  <!-- Batch receive -->
  <line x1="1004" y1="214" x2="656" y2="214" stroke="#2f7d4f" stroke-width="2.5" marker-end="url(#arG)"/>
  <text x="830" y="209" text-anchor="middle" font-size="16" font-family="Menlo,monospace" fill="#1f6b40">OK</text>
  <line x1="1004" y1="238" x2="656" y2="238" stroke="#2f7d4f" stroke-width="2.5" marker-end="url(#arG)"/>
  <text x="830" y="233" text-anchor="middle" font-size="16" font-family="Menlo,monospace" fill="#1f6b40">OK</text>
  <line x1="1004" y1="262" x2="656" y2="262" stroke="#2f7d4f" stroke-width="2.5" marker-end="url(#arG)"/>
  <text x="830" y="257" text-anchor="middle" font-size="16" font-family="Menlo,monospace" fill="#1f6b40">… OK (× 1,000)</text>
  <text x="833" y="306" text-anchor="middle" font-size="17" font-weight="800" fill="#1f6b40">≈ 0.3ms RTT + transfer + 2ms work</text>
</svg>`;

/* SVG 2: Phân bổ thời gian 2ms công việc thật vs 300ms ngồi đợi mạng. */
const timeBreakdown = () => `<svg viewBox="0 0 1110 248" width="1110" height="248" font-family="Arial">
  <!-- Row 1: No pipeline -->
  <text x="8" y="26" font-size="20" font-weight="800" fill="#a52a1d">Without pipelining — 1,000 commands (~302 ms total)</text>
  <rect x="8" y="38" width="16" height="44" rx="4" fill="#2f7d4f"/>
  <rect x="26" y="38" width="1076" height="44" rx="6" fill="#c0392b"/>
  <text x="564" y="67" text-anchor="middle" font-size="20" font-weight="700" fill="#fff">~300 ms pure network waiting — client sits idle 99.3% of the time</text>
  <line x1="16" y1="84" x2="16" y2="100" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="26" y="104" font-size="16" font-weight="700" fill="#1f6b40">← 2 ms actual Redis CPU work (1,000 × 2µs)</text>

  <!-- Row 2: Pipelined -->
  <text x="8" y="146" font-size="20" font-weight="800" fill="#1f6b40">With pipelining — same 1,000 commands (≈ 0.3 ms RTT + transfer + 2 ms work)</text>
  <rect x="8" y="158" width="14" height="44" rx="4" fill="#e08a1e"/>
  <rect x="24" y="158" width="54" height="44" rx="4" fill="#2f7d4f"/>
  <rect x="84" y="158" width="1018" height="44" rx="6" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2" stroke-dasharray="7 5"/>
  <text x="593" y="187" text-anchor="middle" font-size="19" font-weight="700" fill="#1f6b40">~300 ms of idle waiting gone — Redis work is now the dominant cost</text>
  <text x="8" y="228" font-size="16" fill="#555"><tspan font-weight="700" fill="#9a4a12">Orange</tspan> = 1 RTT (0.3ms) · <tspan font-weight="700" fill="#1f6b40">Green</tspan> = 2ms Redis work + wire bytes · Real CLI run: <tspan font-weight="700" fill="#245077">8.412s → 0.164s (50×)</tspan></text>
</svg>`;

/* SVG 3: Đường cong lợi ích giảm dần + 2 rủi ro khi lô quá lớn. */
const batchTradeoff = () => `<svg viewBox="0 0 1110 348" width="1110" height="348" font-family="Arial">
  <!-- Left chart: Diminishing returns -->
  <rect x="6" y="4" width="544" height="338" rx="12" fill="#fff" stroke="#c9dbec" stroke-width="2"/>
  <text x="278" y="34" text-anchor="middle" font-size="20" font-weight="800" fill="#245077">RTTs eliminated vs. batch size</text>
  <!-- Shaded regions -->
  <rect x="285" y="54" width="112" height="220" fill="#2f7d4f" opacity=".13"/>
  <rect x="397" y="54" width="128" height="220" fill="#c0392b" opacity=".09"/>
  <text x="341" y="148" text-anchor="middle" font-size="16" font-weight="800" fill="#1f6b40">Sweet spot</text>
  <text x="341" y="170" text-anchor="middle" font-size="16" font-weight="700" fill="#1f6b40">100–1,000</text>
  <text x="461" y="148" text-anchor="middle" font-size="16" font-weight="800" fill="#a52a1d">+0.99% only</text>
  <text x="461" y="170" text-anchor="middle" font-size="16" fill="#a52a1d">OOM &amp; stalls</text>
  <!-- Axes -->
  <line x1="78" y1="52" x2="78" y2="274" stroke="#404040" stroke-width="2.5"/>
  <line x1="78" y1="274" x2="526" y2="274" stroke="#404040" stroke-width="2.5"/>
  <!-- Y ticks -->
  <text x="68" y="64" text-anchor="end" font-size="16" fill="#555">100%</text>
  <text x="68" y="168" text-anchor="end" font-size="16" fill="#555">50%</text>
  <text x="68" y="278" text-anchor="end" font-size="16" fill="#555">0%</text>
  <!-- X ticks -->
  <text x="90" y="298" text-anchor="middle" font-size="16" fill="#555">1</text>
  <text x="188" y="298" text-anchor="middle" font-size="16" fill="#555">10</text>
  <text x="285" y="298" text-anchor="middle" font-size="16" font-weight="700" fill="#1f6b40">100</text>
  <text x="397" y="298" text-anchor="middle" font-size="16" font-weight="700" fill="#1f6b40">1,000</text>
  <text x="506" y="298" text-anchor="middle" font-size="16" font-weight="700" fill="#a52a1d">10k</text>
  <text x="302" y="328" text-anchor="middle" font-size="16" fill="#555">Commands per batch (log scale)</text>
  <!-- Curve -->
  <path d="M90,274 C118,160 150,94 188,82 C226,70 256,64 285,62 L397,58 L506,56" fill="none" stroke="#336791" stroke-width="4"/>
  <circle cx="90" cy="274" r="5" fill="#336791"/>
  <circle cx="188" cy="82" r="5" fill="#336791"/>
  <circle cx="285" cy="62" r="6" fill="#2f7d4f"/>
  <circle cx="397" cy="58" r="6" fill="#2f7d4f"/>
  <circle cx="506" cy="56" r="6" fill="#c0392b"/>
  <text x="274" y="118" text-anchor="end" font-size="16" font-weight="800" fill="#1f6b40">1 → 100</text>
  <text x="274" y="140" text-anchor="end" font-size="16" font-weight="700" fill="#1f6b40">cuts 99% RTT</text>

  <!-- Right panel: Two server hazards -->
  <rect x="570" y="4" width="534" height="160" rx="12" fill="#fdf0ee" stroke="#c0392b" stroke-width="2.5"/>
  <text x="592" y="36" font-size="20" font-weight="800" fill="#a52a1d">1. Server output buffer RAM → OOM</text>
  <text x="592" y="64" font-size="17" fill="#333">Every queued reply sits in Redis RAM before</text>
  <text x="592" y="88" font-size="17" fill="#333">the client reads even a single byte back.</text>
  <rect x="592" y="106" width="490" height="40" rx="8" fill="#c0392b"/>
  <text x="837" y="132" text-anchor="middle" font-size="17" font-weight="700" fill="#fff">100,000 × HGETALL replies piled in RAM!</text>

  <rect x="570" y="182" width="534" height="160" rx="12" fill="#fff7ef" stroke="#e08a1e" stroke-width="2.5"/>
  <text x="592" y="214" font-size="20" font-weight="800" fill="#9a4a12">2. Latency spike for every other client</text>
  <text x="592" y="242" font-size="17" fill="#333">Redis runs the read batch as one uninterrupted</text>
  <text x="592" y="266" font-size="17" fill="#333">block — the single-threaded rule still applies.</text>
  <rect x="592" y="284" width="292" height="40" rx="8" fill="#e08a1e"/>
  <text x="738" y="310" text-anchor="middle" font-size="17" font-weight="700" fill="#fff">50,000 cmds running</text>
  <rect x="892" y="284" width="190" height="40" rx="8" fill="#fdf0ee" stroke="#c0392b" stroke-width="2"/>
  <text x="987" y="310" text-anchor="middle" font-size="16" font-weight="700" fill="#a52a1d">Other clients wait</text>
</svg>`;

/* SVG 4: Xen lệnh giữa các client trong Pipeline vs MULTI/EXEC. */
const interleaveSvg = () => `<svg viewBox="0 0 1110 310" width="1110" height="310" font-family="Arial">
  <defs>
    <marker id="aiO" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#888"/></marker>
  </defs>
  <!-- Lane 1: Pipeline -->
  <rect x="6" y="4" width="1098" height="142" rx="12" fill="#fffaf5" stroke="#e08a1e" stroke-width="2.5"/>
  <text x="26" y="32" font-size="19" font-weight="800" fill="#9a4a12">Pipeline (batching only) — Client B can interleave between Client A’s commands</text>
  <rect x="26" y="48" width="176" height="56" rx="8" fill="#eef4fa" stroke="#336791" stroke-width="2"/>
  <text x="114" y="82" text-anchor="middle" font-size="18" font-weight="700" fill="#245077">A: cmd 1</text>
  <line x1="204" y1="76" x2="230" y2="76" stroke="#888" stroke-width="2.5" marker-end="url(#aiO)"/>
  <rect x="234" y="48" width="176" height="56" rx="8" fill="#eef4fa" stroke="#336791" stroke-width="2"/>
  <text x="322" y="82" text-anchor="middle" font-size="18" font-weight="700" fill="#245077">A: cmd 2</text>
  <line x1="412" y1="76" x2="438" y2="76" stroke="#888" stroke-width="2.5" marker-end="url(#aiO)"/>
  <rect x="442" y="44" width="214" height="64" rx="8" fill="#fdf0ee" stroke="#c0392b" stroke-width="3"/>
  <text x="549" y="72" text-anchor="middle" font-size="18" font-weight="800" fill="#a52a1d">B: SET x 99</text>
  <text x="549" y="96" text-anchor="middle" font-size="16" fill="#c0392b">interleaves here!</text>
  <line x1="658" y1="76" x2="684" y2="76" stroke="#888" stroke-width="2.5" marker-end="url(#aiO)"/>
  <rect x="688" y="48" width="182" height="56" rx="8" fill="#fdf0ee" stroke="#e08a1e" stroke-width="2"/>
  <text x="779" y="73" text-anchor="middle" font-size="17" font-weight="700" fill="#a52a1d">A: cmd 3</text>
  <text x="779" y="95" text-anchor="middle" font-size="16" fill="#a52a1d">returns error</text>
  <line x1="872" y1="76" x2="898" y2="76" stroke="#888" stroke-width="2.5" marker-end="url(#aiO)"/>
  <rect x="902" y="48" width="182" height="56" rx="8" fill="#eef4fa" stroke="#336791" stroke-width="2"/>
  <text x="993" y="73" text-anchor="middle" font-size="17" font-weight="700" fill="#245077">A: cmd 4</text>
  <text x="993" y="95" text-anchor="middle" font-size="16" fill="#1f6b40">still runs!</text>
  <text x="26" y="132" font-size="16" fill="#555">Each reply is independent: one failing command does not stop the remaining commands in the batch.</text>

  <!-- Lane 2: MULTI/EXEC -->
  <rect x="6" y="162" width="1098" height="142" rx="12" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="26" y="190" font-size="19" font-weight="800" fill="#1f6b40">MULTI / EXEC (transaction) — executed as one uninterrupted unit (Chapter 7)</text>
  <rect x="24" y="202" width="826" height="64" rx="10" fill="#2f7d4f" fill-opacity=".12" stroke="#2f7d4f" stroke-width="2.5" stroke-dasharray="6 4"/>
  <rect x="36" y="210" width="108" height="48" rx="7" fill="#2f7d4f"/>
  <text x="90" y="240" text-anchor="middle" font-size="18" font-weight="800" fill="#fff">MULTI</text>
  <rect x="160" y="210" width="164" height="48" rx="7" fill="#fff" stroke="#336791" stroke-width="2"/>
  <text x="242" y="240" text-anchor="middle" font-size="18" font-weight="700" fill="#245077">A: cmd 1</text>
  <rect x="340" y="210" width="164" height="48" rx="7" fill="#fff" stroke="#336791" stroke-width="2"/>
  <text x="422" y="240" text-anchor="middle" font-size="18" font-weight="700" fill="#245077">A: cmd 2</text>
  <rect x="520" y="210" width="164" height="48" rx="7" fill="#fff" stroke="#336791" stroke-width="2"/>
  <text x="602" y="240" text-anchor="middle" font-size="18" font-weight="700" fill="#245077">A: cmd 3</text>
  <rect x="700" y="210" width="136" height="48" rx="7" fill="#2f7d4f"/>
  <text x="768" y="240" text-anchor="middle" font-size="18" font-weight="800" fill="#fff">EXEC</text>
  <line x1="854" y1="234" x2="884" y2="234" stroke="#888" stroke-width="2.5" marker-end="url(#aiO)"/>
  <rect x="888" y="206" width="196" height="56" rx="8" fill="#fff" stroke="#c0392b" stroke-width="2"/>
  <text x="986" y="231" text-anchor="middle" font-size="17" font-weight="700" fill="#a52a1d">B: SET x 99</text>
  <text x="986" y="253" text-anchor="middle" font-size="16" fill="#555">waits for EXEC</text>
  <text x="26" y="290" font-size="16" fill="#555">Nothing runs between A’s commands. Also pipelined as a side effect, but its real purpose is isolation.</text>
</svg>`;

/* SVG 6: Cây quyết định chọn kỹ thuật gom lệnh. */
const decisionTree = () => `<svg viewBox="0 0 1110 356" width="1110" height="356" font-family="Arial">
  <defs><marker id="dtA" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#b85a2b"/></marker></defs>
  <rect x="8" y="126" width="234" height="104" rx="12" fill="#fffaf5" stroke="#b85a2b" stroke-width="3"/>
  <text x="125" y="168" text-anchor="middle" font-size="21" font-weight="800" fill="#b85a2b">Many Redis</text>
  <text x="125" y="196" text-anchor="middle" font-size="21" font-weight="800" fill="#b85a2b">operations?</text>
  <path d="M242,150 L322,46" stroke="#b85a2b" stroke-width="2.8" marker-end="url(#dtA)"/>
  <path d="M242,168 L322,134" stroke="#b85a2b" stroke-width="2.8" marker-end="url(#dtA)"/>
  <path d="M242,188 L322,222" stroke="#b85a2b" stroke-width="2.8" marker-end="url(#dtA)"/>
  <path d="M242,206 L322,310" stroke="#b85a2b" stroke-width="2.8" marker-end="url(#dtA)"/>

  <rect x="328" y="8" width="366" height="74" rx="10" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.8"/>
  <text x="511" y="38" text-anchor="middle" font-size="21" font-weight="800" fill="#1f6b40">Variadic command</text>
  <text x="511" y="64" text-anchor="middle" font-size="16" fill="#555">MGET · MSET · HMGET · SADD · ZADD</text>

  <rect x="328" y="96" width="366" height="74" rx="10" fill="#eef4fa" stroke="#336791" stroke-width="2.8"/>
  <text x="511" y="126" text-anchor="middle" font-size="21" font-weight="800" fill="#245077">Pipeline (100–1,000)</text>
  <text x="511" y="152" text-anchor="middle" font-size="16" fill="#555">redis.pipeline() chunked in app code</text>

  <rect x="328" y="184" width="366" height="74" rx="10" fill="#fff7ef" stroke="#e08a1e" stroke-width="2.8"/>
  <text x="511" y="214" text-anchor="middle" font-size="21" font-weight="800" fill="#9a4a12">MULTI / EXEC + pipeline</text>
  <text x="511" y="240" text-anchor="middle" font-size="16" fill="#555">atomic unit + one round trip</text>

  <rect x="328" y="272" width="366" height="74" rx="10" fill="#fdf0ee" stroke="#b85a2b" stroke-width="2.8"/>
  <text x="511" y="302" text-anchor="middle" font-size="21" font-weight="800" fill="#b85a2b">Raw RESP + --pipe</text>
  <text x="511" y="328" text-anchor="middle" font-size="16" fill="#555">redis-cli --pipe &lt; load.resp</text>

  <text x="720" y="38" font-size="19" font-weight="800" fill="#1f6b40">Same command, many args</text>
  <text x="720" y="64" font-size="17" fill="#555">1 cmd, 1 reply, works in Cluster</text>

  <text x="720" y="126" font-size="19" font-weight="800" fill="#245077">Commands genuinely differ</text>
  <text x="720" y="152" font-size="17" fill="#555">99% RTT cut, safe RAM &amp; latency</text>

  <text x="720" y="214" font-size="19" font-weight="800" fill="#9a4a12">No interleaving allowed</text>
  <text x="720" y="240" font-size="17" fill="#555">atomic multi-step writes (Ch. 7)</text>

  <text x="720" y="302" font-size="19" font-weight="800" fill="#b85a2b">100k–1M+ one-time import</text>
  <text x="720" y="328" font-size="17" fill="#555">migrations, warm-up, cache restore</text>
</svg>`;

export const slides = lamDeck({ chuong: 'Chapter 1 — The execution model', bai: '1.4' }, [
  {
    cover: true,
    t: 'Pipelining:<br>100 round trips become one',
    sub: 'Stop paying network latency once per command —<br>batching, variadic commands, chunking &amp; bulk loading.',
  },

  {
    t: 'What you will get from this lesson',
    to: true,
    body: `
<ul>
<li>Why <b>network RTT</b> — not Redis CPU — dominates sequential commands (measured live)</li>
<li>How <b>pipelining</b> turns N round trips into one with <b>zero changes</b> to Redis</li>
<li>When a <b>variadic command</b> (${c('MGET')}, ${c('MSET')}, ${c('HMGET')}, ${c('SADD')}) beats a pipeline</li>
<li>Why batches belong at <b>100–1,000</b> commands — and how 100,000 causes OOM and stalls</li>
<li>Why a <b>pipeline is not a transaction</b>, plus loading 1M keys in 4.8s with ${c('--pipe')}</li>
</ul>
${box('From Lesson 0.1', 'We measured a p50 of <b>0.31ms</b> while Redis itself spent only <b>a few microseconds</b>. That gap is the network — and pipelining is the single largest performance win available to most applications.', 'lam')}`,
  },

  {
    t: 'Everyday example first: one trip instead of 100',
    body: `
${errandSvg()}
<p style="font-size:23px;margin:0">Carrying <b>100 letters</b> to the post office one at a time wastes almost your whole day walking back and forth. Putting all 100 in <b>one bag</b> takes a single walk — the post office still processes every letter in order.</p>
${two(
  box('The walk = RTT', 'Each back-and-forth trip is one <b>network round-trip time (RTT)</b> — typically ~0.3ms locally, far more across zones.', ''),
  box('Dropping a letter = Redis CPU', 'Redis executes one command in <b>~2 microseconds</b> — 150× faster than a single local round trip.', 'xanh'),
)}`,
  },

  {
    t: 'The problem, measured on a real server',
    body: `
${zm(runRedis(`# 1,000 commands, one at a time (after a quick baseline)
time redis-cli --eval /dev/stdin 0 <<'EOF' >/dev/null
return 1
EOF
time for i in $(seq 1 1000); do redis-cli SET "k:$i" v >/dev/null; done`,
`real\t0m0.019s
real\t0m8.412s`, { sm: true, hl: [5], hlOut: [2] }), 0.96)}
${zm(runRedis(`# The same 1,000 commands, pipelined
time (for i in $(seq 1 1000); do echo "SET k:$i v"; done | redis-cli --pipe)`,
`All data transferred. Waiting for the last reply...
Last reply received from server.
errors: 0, replies: 1000
real\t0m0.164s`, { sm: true, hlOut: [4] }), 0.96)}
${box('50× faster — same commands, same server', '<b>8.412s became 0.164s.</b> Nothing about Redis changed; the client simply stopped waiting for each reply before sending the next request. The 8.4s was almost entirely sitting idle waiting on the network.', 'xanh')}`,
  },

  {
    t: 'Why it works: send N, then receive N',
    body: `
${rttTimeline()}
${two(
  box('Nothing changed on the server', 'Redis reads multiple commands out of one socket buffer read and executes them in order, exactly as before.', 'lam'),
  box('Everything changed on the client', 'Do not block on each reply. Every mainstream client library exposes pipelining — most people just never use it.', 'xanh'),
)}`,
  },

  {
    t: 'Where the time goes: 2ms work vs 300ms waiting',
    body: `
${timeBreakdown()}
${icards([
  [iconSvg('<path d="M4 9h16l-4-4"/><path d="M20 15H4l4 4"/>', '#c0392b'), 'Network RTT dominates', '1,000 × 0.3ms = <b>300ms</b> of pure waiting while Redis does only 1,000 × 2µs = <b>2ms</b> of real work.'],
  [iconSvg('<rect x="3" y="4" width="18" height="7" rx="2"/><rect x="3" y="13" width="18" height="7" rx="2"/><circle cx="7" cy="7.5" r="1"/><circle cx="7" cy="16.5" r="1"/>', '#336791'), 'Zero server tuning', 'No config flag, no module, no protocol change — pipelining works on every Redis deployment today.'],
  [iconSvg('<path d="M13 2L4 14h7l-1 8 9-12h-7l1-8z"/>', '#2f7d4f'), 'CPU becomes the limit', 'Once 99% of round trips vanish, Redis’s actual execution time becomes the main cost — as it should be.'],
], 3, { fs: 18 })}`,
  },

  {
    t: 'In your application: node-redis vs ioredis',
    giua: true,
    body: `
<p style="margin:0;font-size:23px">Queue commands locally on a pipeline object, then send the entire batch with one <b>${c('exec()')}</b> call:</p>
${two(
  js(`// node-redis
const pipeline = client.multi();
// or client.multi({ isolated: false })
for (const id of ids) {
  pipeline.hGetAll(\`user:\${id}\`);
}
const users = await pipeline.exec();`, { sm: false, hl: [2, 3, 7] }),
  js(`// ioredis — explicit pipeline, no tx
const p = redis.pipeline();
for (const id of ids) {
  p.hgetall(\`user:\${id}\`);
}
const results = await p.exec();
// returns [[err, value], ...]`, { sm: false, hl: [2, 6] }),
)}
${two(
  box('Watch the naming across libraries', 'In <b>node-redis v4</b>, ' + c('client.multi()') + ' is a <b>transaction</b> by default. <b>ioredis</b> separates ' + c('pipeline()') + ' from ' + c('multi()') + '. Always check which one you are getting.', 'do2'),
  box('Auto-pipelining in Node.js', 'Libraries like <b>ioredis</b> also support ' + c('enableAutoPipelining') + ' to batch concurrent commands issued in the same tick (measured in Node.js lesson 12.1).', 'lam'),
)}`,
  },

  {
    t: 'Even better: variadic commands beat a pipeline',
    body: `
<p style="margin:0;font-size:22px">A <b>variadic command</b> takes many arguments in a single call — it beats a pipeline whenever one exists:</p>
${two(
  redisCli(`# Skip the pipeline when a variadic cmd exists
redis-cli MGET user:1:name user:2:name user:3:name
redis-cli MSET a 1 b 2 c 3
redis-cli HMGET user:1042 name plan logins
redis-cli SADD tags:77 a b c d e`, { sm: true }),
  term(`1) "alice"
2) "bob"
3) "carol"
OK
1) "C\\xc6\\xb0\\xe1\\xbb\\x9dng"
2) "pro"
3) "42"
(integer) 5`, { sm: true }),
  'r64',
)}
${icards([
  [iconSvg('<path d="M8 6h13M8 12h13M8 18h13"/><circle cx="4" cy="6" r="1"/><circle cx="4" cy="12" r="1"/><circle cx="4" cy="18" r="1"/>', '#2f7d4f', 38), 'One command, one reply', 'Fewer bytes on the wire and a single RESP parse instead of N separate replies.'],
  [iconSvg('<path d="M12 3L3 8l9 5 9-5-9-5z"/><path d="M3 13l9 5 9-5"/>', '#336791', 38), 'Cluster-friendly', 'Works cleanly in Redis Cluster where a multi-key pipeline can span hash slots.'],
  [iconSvg('<path d="M13 2L4 14h7l-1 8 9-12h-7l1-8z"/>', '#e08a1e', 38), 'When to pipeline', 'Use ' + c('MGET') + ', ' + c('MSET') + ', ' + c('HMGET') + ', ' + c('SADD') + ', or ' + c('ZADD') + ' for same ops; pipeline when commands differ.'],
], 3, { fs: 19 })}`,
  },

  {
    t: 'How large a batch? Why 100,000 backfires',
    body: `
${batchTradeoff()}
${box('The practical range: 100–1,000 commands per batch', 'Going from <b>1 → 100</b> removes <b>99%</b> of round trips. Going from <b>100 → 10,000</b> removes only <b>0.99%</b> more — and pays for it with output-buffer OOM risk and blocking every other client.', 'xanh')}`,
  },

  {
    t: 'Chunking a large job in practice',
    body: `
${two(
  js(`// Chunking for a large job
const CHUNK = 500;
for (let i = 0; i < ids.length; i += CHUNK) {
  const p = redis.pipeline();
  for (const id of ids.slice(i, i + CHUNK)) {
    p.del(\`cache:user:\${id}\`);
  }
  await p.exec();
}`, { sm: false, hl: [2, 4, 8] }),
  cot(
    `<p style="margin:0;font-size:21px;font-weight:700;color:#245077">What happens on each chunk of 500:</p>`,
    steps([
      '<b>Slice 500 ids</b> from the full list (e.g. 100k → 200 chunks)',
      'Queue 500 ' + c('DEL') + ' commands and flush in <b>1 round trip</b>',
      'Client reads all 500 replies → server <b>frees output buffer</b> RAM',
      'Between chunks, Redis serves <b>other clients</b> with zero long stall',
    ]),
  ),
)}
${box('How redis-cli --pipe stays safe', c('redis-cli --pipe') + ' uses this exact streaming/chunking idea internally — which is why it can load a <b>million-line file</b> without blowing up server RAM.', 'lam')}`,
  },

  {
    t: 'Pipeline is NOT a transaction',
    body: `
${interleaveSvg()}
${two(
  box('Combining both together', 'Sending ' + c('MULTI … EXEC') + ' through a pipeline is normal and useful: you get <b>atomicity</b> from ' + c('MULTI') + ' and <b>one round trip</b> from the pipeline.', 'xanh'),
  box('Errors behave differently', 'In a pipeline, command 3 failing leaves 4–10 running. In ' + c('MULTI') + ', a queueing error aborts all — but a <b>runtime</b> error does <b>not</b> roll back (Ch. 7).', 'do2'),
)}`,
  },

  {
    t: 'Variadic vs Pipeline vs MULTI/EXEC',
    giua: true,
    body: `
<p style="margin:0;font-size:22px">All three cut round trips — pick by whether commands match and whether other clients may interleave:</p>
${bang(
  ['Criterion', 'Variadic (MGET/MSET)', 'Pipeline', 'MULTI / EXEC'],
  [
    ['Round trips', '1 RTT', '1 RTT per batch', '1 RTT (when pipelined)'],
    ['Command mix', 'Same command, many args', 'Any mix of commands', 'Any mix of commands'],
    ['Interleaving?', 'No (single command)', '<span class="do">Yes — other clients mix in</span>', '<span class="xanh">No — uninterrupted unit</span>'],
    ['On error', 'Whole command fails', 'Independent; rest still run', 'Queue err aborts; runtime err continues'],
    ['Best for', 'Same op on many keys/fields', 'Batching 100–1,000 mixed calls', 'Atomic multi-step updates (Ch. 7)'],
  ],
  { crit: true, co: 21 },
)}
${box('Double-check your client library', '<b>node-redis v4</b> calls transactions ' + c('client.multi()') + ' (use ' + c('{ isolated: false }') + ' when you only want batching). <b>ioredis</b> separates ' + c('pipeline()') + ' from ' + c('multi()') + '. Names do not agree across libraries.', 'lam')}`,
  },

  {
    t: 'Bulk loading: 1 million keys in under 5 seconds',
    body: `
${flow([
  { t: 'Raw RESP file', s: 'no client library', mau: '#336791' },
  { t: 'redis-cli --pipe', s: 'streams over socket', mau: '#e08a1e' },
  { t: 'Redis executes', s: 'chunks internally', mau: '#b85a2b' },
  { t: '1M replies', s: 'real 0m4.812s', mau: '#2f7d4f' },
], { h: 108, fs: 21 })}
${zm(runRedis(`# Generate RESP directly and feed it to --pipe: fastest possible load
python3 - <<'PY' > /tmp/load.resp
for i in range(1_000_000):
    k, v = f"user:{i}:seen", str(i)
    print(f"*3\\r\\n$3\\r\\nSET\\r\\n\${len(k)}\\r\\n{k}\\r\\n\${len(v)}\\r\\n{v}\\r", end="\\n")
PY
time redis-cli --pipe < /tmp/load.resp`,
`All data transferred. Waiting for the last reply...
Last reply received from server.
errors: 0, replies: 1000000

real\t0m4.812s`, { sm: true, hl: [5, 7], hlOut: [3, 5] }), 0.88)}
<p style="margin:0;font-size:20px"><b>When to reach for ${c('--pipe')}:</b> data migrations, cache warm-ups, or restoring a cache after a flush — remember it before writing a script that loops.</p>`,
  },

  {
    t: 'Pitfall: await inside a loop (the Redis N+1)',
    body: `
${vsd(
  js(`// Looks ordinary — passes code review!
const users = [];
for (const id of ids) {
  users.push(await redis.get(\`user:\${id}\`));
}
// 50 keys = 50 RTTs (~15ms for 2ms work)`, { sm: true, hl: [4] }),
  js(`// 1) Variadic command (best when same op)
const keys = ids.map(id => \`user:\${id}\`);
const users = await redis.mget(keys);

// 2) Pipeline (when commands differ)
const p = redis.pipeline();
for (const id of ids) p.hgetall(\`user:\${id}\`);
const res = await p.exec();`, { sm: true, hl: [3, 6, 8] }),
  '✗ Wrong — N round trips inside a handler',
  '✓ Right — 1 round trip (variadic or pipeline)',
)}
${two(
  box('The tell in code review', 'Any ' + c('for') + ' or ' + c('map') + ' loop containing an ' + c('await') + ' on a Redis call is the <b>N+1 problem</b> — harder to spot than SQL N+1 because each individual call looks fast.', 'do2'),
  box('Real Node.js benchmark (Lesson 12.1)', 'A <b>200-GET loop</b> took <b>84.0 ms</b> — making Redis slower than one PostgreSQL query (<b>1.3 ms</b>). Pipelining 10,000 SETs ran <b>165×</b> faster.', 'lam'),
)}`,
  },

  {
    t: 'Choosing the right batching tool',
    body: `
${decisionTree()}
${box('Third fix for N+1: restructure the key', 'Fix order: <b>1)</b> variadic command → <b>2)</b> pipeline → <b>3)</b> restructure so you read <b>one key instead of fifty</b> (a <b>Hash</b>, a <b>JSON blob</b>, or a <b>Sorted Set range</b>).', 'xanh')}`,
  },

  {
    t: 'Key terms at a glance',
    giua: true,
    body: `
${icards([
  [iconSvg('<path d="M4 9h16l-4-4"/><path d="M20 15H4l4 4"/>', '#c0392b'), 'Round-trip time (RTT)', 'Network latency paid once per command without pipelining — usually where nearly all the time goes.'],
  [iconSvg('<path d="M12 3L3 8l9 5 9-5-9-5z"/><path d="M3 13l9 5 9-5"/><path d="M3 17.5l9 5 9-5"/>', '#336791'), 'Pipelining', 'Sending many commands before reading replies so one batch costs <b>1 RTT</b> instead of N.'],
  [iconSvg('<path d="M8 6h13M8 12h13M8 18h13"/><circle cx="4" cy="6" r="1"/><circle cx="4" cy="12" r="1"/><circle cx="4" cy="18" r="1"/>', '#2f7d4f'), 'Variadic command', 'A single command taking many arguments (' + c('MGET') + ', ' + c('MSET') + ', ' + c('HMGET') + ') — beats a pipeline when it exists.'],
  [iconSvg('<path d="M4 21v-7M4 10V3M12 21v-9M12 8V3M20 21v-5M20 12V3M2 14h4M10 8h4M18 16h4"/>', '#e08a1e'), 'Batch size (100–1,000)', 'Captures >99% of RTT savings; larger piles replies in the server output buffer and blocks other clients.'],
  [iconSvg('<path d="M12 3v12m0 0l-4-4m4 4l4-4"/><path d="M4 17v2a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-2"/>', '#b85a2b'), '--pipe (bulk loading)', c('redis-cli') + ' streams raw RESP directly over the socket — loading 1M keys in ~4.8 seconds.'],
  [iconSvg('<path d="M12 3l8 4v5c0 5-3.5 8.5-8 9-4.5-.5-8-4-8-9V7l8-4z"/><path d="M12 8v4m0 4h.01"/>', '#a52a1d'), 'Not a transaction', 'Other clients can interleave between pipelined commands, and one failing reply does not stop the rest.'],
], 3, { fs: 19 })}
${box('Three things to remember', 'Pay <b>1 RTT per batch</b>, not per command · size batches to <b>100–1,000</b> · remember a pipeline is <b>not a transaction</b>.', 'lam')}`,
  },

  {
    t: 'Exercise: fix the loops & size the batch',
    body: `
${two(
  js(`// Loop A — fetch cached users
for (const id of ids)
  await redis.get(\`user:\${id}\`);

// Loop B — add many tags
for (const id of ids)
  await redis.sadd('tags:77', id);

// Loop C — count + set TTL
for (const id of ids) {
  await redis.incr(\`views:\${id}\`);
  await redis.expire(\`views:\${id}\`, 3600);
}`, { sm: true }),
  cot(
    `<p style="margin:0;font-size:23px"><b>Tasks (from Code Lab)</b></p>`,
    `<ol style="font-size:21px">
<li>Rewrite <b>Loop A</b>, <b>Loop B</b>, and <b>Loop C</b> to eliminate N round trips. Pick a <b>variadic command</b> where one exists, or a <b>pipeline</b> when commands differ.</li>
<li>Explain why <b>1 batch of 100,000</b> commands is worse than <b>200 batches of 500</b>.</li>
</ol>`,
  ),
)}
${box('Solution', '<b>1)</b> <b>A:</b> ' + c('redis.mget(ids.map(id => `user:${id}`))') + ' (variadic) · <b>B:</b> ' + c("redis.sadd('tags:77', ...ids)") + ' (variadic) · <b>C:</b> chunked ' + c('redis.pipeline()') + ' of 500 (mixed ' + c('INCR') + ' + ' + c('EXPIRE') + ').<br><b>2)</b> 100,000 queued replies bloat Redis’s output buffer (OOM risk) and monopolise the single thread, blocking every other client — for negligible extra RTT savings past 500.', 'xanh')}`,
  },

  {
    t: 'Check yourself',
    to: true,
    giua: true,
    body: `
<ol>
<li>1,000 sequential ${c('SET')}s took <b>8.4s</b> while pipelining took <b>0.16s</b>. What changed on the Redis server?</li>
<li>Why is ${c('MGET')} better than pipelining 50 separate ${c('GET')} commands?</li>
<li>In a 5-command pipeline, command 3 fails. Do commands 4–5 still run — and can another client’s command run between 2 and 3?</li>
</ol>
${box('Answers', '1) <b>Nothing on the server</b> — the client stopped waiting for each reply before sending the next command, eliminating 999 round trips. 2) Single command, single reply, fewer bytes, one parse, and Cluster-friendly. 3) <b>Yes and yes</b> — a pipeline is batching, not an atomic transaction.', 'xanh')}`,
  },

  {
    t: 'Summary',
    giua: true,
    body: `
<ul>
<li>Without pipelining you pay <b>1 RTT per command</b>: 1,000 sequential ${c('SET')}s took <b>8.4s</b> vs <b>0.16s</b> pipelined (50×)</li>
<li>Prefer a <b>variadic command</b> (${c('MGET')}, ${c('MSET')}, ${c('HMGET')}, ${c('SADD')}) when one exists; pipeline when commands differ</li>
<li>Batch <b>100–1,000</b> at a time, never 100,000 — protect the server output buffer and other clients’ latency</li>
<li>A pipeline is <b>not a transaction</b> — other clients interleave, and one error does not stop the rest</li>
<li>For 100k–1M+ one-time loads, stream raw RESP with ${c('redis-cli --pipe')} (1M writes in <b>4.8s</b>)</li>
</ul>
${box('Practice & next', '<b>Code Lab:</b> make it 50× faster — <b>cuongthai.com/code-lab/redis</b> · <b>Node.js 12.1:</b> ioredis benchmarks &amp; ' + c('enableAutoPipelining') + ' · <b>Official docs:</b> redis.io/docs/latest/develop/use/pipelining/', 'lam')}`,
  },
]);
