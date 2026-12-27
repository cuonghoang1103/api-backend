/**
 * rds-00-9 — Redis · Section 0 · "Start here (2/2) — What you need to know first, and how to study this course".
 * Nguồn sự thật: ngu-canh/bai-web.html (phần ml-en & ml-vi).
 */
import { lamDeck, bang, two, cot, box, steps, icards, iconSvg, hub, flow, kw, vsd, c } from './_rds-chung.mjs';

export const deck = {
  key: 'rds-00-9',
  code: 'RDS 0.0',
  title: 'What you need to know first & how to study',
  sub: 'Prerequisites, the 3-part mental model, 13 chapters & hands-on study',
};

/* Icon nét mảnh 24×24 cho icards & tiêu đề chặng */
const icoTerm = iconSvg('<rect x="3" y="4" width="18" height="16" rx="2"/><path d="M7 9l3 3-3 3M13 15h4"/>', '#336791');
const icoCode = iconSvg('<path d="M8 8l-4 4 4 4M16 8l4 4-4 4M13 5l-2 14"/>', '#e08a1e');
const icoDock = iconSvg('<path d="M3 13h18v3a4 4 0 0 1-4 4H8a5 5 0 0 1-5-5v-2z"/><path d="M6 10h3v3H6zM10 10h3v3h-3zM14 10h3v3h-3zM10 7h3v3h-3z"/>', '#2f7d4f');
const icoZero = iconSvg('<path d="M2 5h7a3 3 0 0 1 3 3v12a2 2 0 0 0-2-2H2z"/><path d="M22 5h-7a3 3 0 0 0-3 3v12a2 2 0 0 1 2-2h8z"/>', '#b85a2b');

/* SVG #1 — Ví dụ đời thường cho mô hình tư duy 3 phần */
const analogySvg = () => `<svg viewBox="0 0 1110 296" width="1110" height="296" font-family="Arial">
  <defs><marker id="mAn" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#336791"/></marker>
  <marker id="mAnG" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#2f7d4f"/></marker></defs>
  <!-- Panel 1: 1 barista, 1 line -->
  <rect x="2" y="4" width="348" height="288" rx="14" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <circle cx="94" cy="64" r="22" fill="#336791"/>
  <text x="94" y="71" text-anchor="middle" font-size="18" font-weight="800" fill="#fff">1</text>
  <rect x="130" y="34" width="16" height="62" rx="4" fill="#b85a2b"/>
  <circle cx="192" cy="64" r="15" fill="#fff" stroke="#336791" stroke-width="2.5"/>
  <circle cx="238" cy="64" r="15" fill="#fff" stroke="#336791" stroke-width="2.5"/>
  <circle cx="284" cy="64" r="15" fill="#fff" stroke="#336791" stroke-width="2.5"/>
  <line x1="296" y1="96" x2="156" y2="96" stroke="#336791" stroke-width="2.5" marker-end="url(#mAn)"/>
  <text x="176" y="142" text-anchor="middle" font-size="22" font-weight="800" fill="#245077">1 Counter, 1 Line</text>
  <text x="176" y="176" text-anchor="middle" font-size="17" fill="#444">One order served at a time.</text>
  <text x="176" y="201" text-anchor="middle" font-size="17" fill="#444">No mix-ups between cups —</text>
  <text x="176" y="226" text-anchor="middle" font-size="17" fill="#444">but 1 huge order stalls all.</text>
  <rect x="56" y="246" width="240" height="32" rx="8" fill="#336791"/>
  <text x="176" y="268" text-anchor="middle" font-size="16" font-weight="700" fill="#fff">→ Single-threaded</text>

  <!-- Panel 2: 1 flat sticky-note wall -->
  <rect x="381" y="4" width="348" height="288" rx="14" fill="#fff7ef" stroke="#e08a1e" stroke-width="2.5"/>
  <rect x="427" y="22" width="256" height="86" rx="8" fill="#fff" stroke="#e08a1e" stroke-width="2"/>
  <rect x="441" y="34" width="106" height="26" rx="4" fill="#fbe9dc" stroke="#e08a1e" stroke-width="1.5"/>
  <line x1="452" y1="44" x2="534" y2="44" stroke="#b85a2b" stroke-width="2" opacity=".6"/>
  <line x1="452" y1="52" x2="508" y2="52" stroke="#b85a2b" stroke-width="1.6" opacity=".35"/>
  <rect x="563" y="34" width="106" height="26" rx="4" fill="#fbe9dc" stroke="#e08a1e" stroke-width="1.5"/>
  <line x1="574" y1="44" x2="656" y2="44" stroke="#b85a2b" stroke-width="2" opacity=".6"/>
  <line x1="574" y1="52" x2="626" y2="52" stroke="#b85a2b" stroke-width="1.6" opacity=".35"/>
  <rect x="441" y="70" width="106" height="26" rx="4" fill="#fbe9dc" stroke="#e08a1e" stroke-width="1.5"/>
  <line x1="452" y1="80" x2="526" y2="80" stroke="#b85a2b" stroke-width="2" opacity=".6"/>
  <line x1="452" y1="88" x2="500" y2="88" stroke="#b85a2b" stroke-width="1.6" opacity=".35"/>
  <rect x="563" y="70" width="106" height="26" rx="4" fill="#fbe9dc" stroke="#e08a1e" stroke-width="1.5"/>
  <line x1="574" y1="80" x2="648" y2="80" stroke="#b85a2b" stroke-width="2" opacity=".6"/>
  <line x1="574" y1="88" x2="634" y2="88" stroke="#b85a2b" stroke-width="1.6" opacity=".35"/>
  <text x="555" y="142" text-anchor="middle" font-size="22" font-weight="800" fill="#b85a2b">1 Flat Sticky Board</text>
  <text x="555" y="176" text-anchor="middle" font-size="17" fill="#444">Labels sit on one flat wall,</text>
  <text x="555" y="201" text-anchor="middle" font-size="17" fill="#444">not inside nested folders.</text>
  <text x="555" y="226" text-anchor="middle" font-size="17" fill="#444">Prefixes help humans scan.</text>
  <rect x="435" y="246" width="240" height="32" rx="8" fill="#e08a1e"/>
  <text x="555" y="268" text-anchor="middle" font-size="16" font-weight="700" fill="#fff">→ Flat keyspace</text>

  <!-- Panel 3: Auto-clearing tickets -->
  <rect x="760" y="4" width="348" height="288" rx="14" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <circle cx="876" cy="64" r="34" fill="#fff" stroke="#2f7d4f" stroke-width="3"/>
  <path d="M876,64 L876,40 M876,64 L896,72" stroke="#2f7d4f" stroke-width="3.5" stroke-linecap="round"/>
  <line x1="918" y1="64" x2="954" y2="64" stroke="#2f7d4f" stroke-width="2.5" marker-end="url(#mAnG)"/>
  <rect x="962" y="42" width="100" height="44" rx="8" fill="#fff" stroke="#2f7d4f" stroke-width="2" stroke-dasharray="6 4"/>
  <text x="1012" y="70" text-anchor="middle" font-size="17" font-weight="700" fill="#1f6b40">expire</text>
  <text x="934" y="142" text-anchor="middle" font-size="22" font-weight="800" fill="#1f6b40">Timed Tickets</text>
  <text x="934" y="176" text-anchor="middle" font-size="17" fill="#444">Every ticket carries a timer.</text>
  <text x="934" y="201" text-anchor="middle" font-size="17" fill="#444">Old items clear automatically,</text>
  <text x="934" y="226" text-anchor="middle" font-size="17" fill="#444">so the counter never overflows.</text>
  <rect x="814" y="246" width="240" height="32" rx="8" fill="#2f7d4f"/>
  <text x="934" y="268" text-anchor="middle" font-size="16" font-weight="700" fill="#fff">→ TTL (expiry)</text>
</svg>`;

/* SVG #3 — Một luồng: hàng đợi lệnh + 1 lệnh chậm làm đông cứng cả hệ thống */
const singleThreadSvg = () => `<svg viewBox="0 0 1110 302" width="1110" height="302" font-family="Arial">
  <defs><marker id="mSt" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#b85a2b"/></marker></defs>
  <!-- Clients -->
  <rect x="8" y="8" width="160" height="38" rx="8" fill="#eef4fa" stroke="#336791" stroke-width="2"/>
  <text x="88" y="33" text-anchor="middle" font-size="18" font-weight="700" fill="#245077">Client A</text>
  <rect x="8" y="56" width="160" height="38" rx="8" fill="#fff7ef" stroke="#e08a1e" stroke-width="2"/>
  <text x="88" y="81" text-anchor="middle" font-size="18" font-weight="700" fill="#b85a2b">Client B</text>
  <rect x="8" y="104" width="160" height="38" rx="8" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2"/>
  <text x="88" y="129" text-anchor="middle" font-size="18" font-weight="700" fill="#1f6b40">Client C</text>
  <!-- Converging arrows (clean horizontal merge bus) -->
  <path d="M170,27 L208,27 L208,123 L170,123" stroke="#b85a2b" stroke-width="2.5" fill="none"/>
  <line x1="170" y1="75" x2="250" y2="75" stroke="#b85a2b" stroke-width="2.5" marker-end="url(#mSt)"/>
  <!-- Queue -->
  <rect x="256" y="30" width="290" height="90" rx="12" fill="#fafafa" stroke="#999" stroke-width="2"/>
  <text x="401" y="54" text-anchor="middle" font-size="16" font-weight="700" fill="#555">Single Command Queue</text>
  <rect x="270" y="68" width="80" height="38" rx="6" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2"/>
  <text x="310" y="93" text-anchor="middle" font-size="16" font-weight="700" fill="#1f6b40">cmd C</text>
  <rect x="361" y="68" width="80" height="38" rx="6" fill="#fff7ef" stroke="#e08a1e" stroke-width="2"/>
  <text x="401" y="93" text-anchor="middle" font-size="16" font-weight="700" fill="#b85a2b">cmd B</text>
  <rect x="452" y="68" width="80" height="38" rx="6" fill="#eef4fa" stroke="#336791" stroke-width="2"/>
  <text x="492" y="93" text-anchor="middle" font-size="16" font-weight="700" fill="#245077">cmd A</text>
  <!-- Arrow to Thread -->
  <line x1="548" y1="75" x2="608" y2="75" stroke="#b85a2b" stroke-width="3" marker-end="url(#mSt)"/>
  <!-- Single Thread -->
  <rect x="616" y="24" width="234" height="102" rx="14" fill="#eef4fa" stroke="#336791" stroke-width="3"/>
  <text x="733" y="66" text-anchor="middle" font-size="21" font-weight="800" fill="#245077">1 Redis Thread</text>
  <text x="733" y="98" text-anchor="middle" font-size="16" fill="#555">runs 1 command at a time</text>
  <!-- Arrow to RAM -->
  <line x1="852" y1="75" x2="906" y2="75" stroke="#b85a2b" stroke-width="3" marker-end="url(#mSt)"/>
  <!-- RAM -->
  <rect x="914" y="30" width="188" height="90" rx="14" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="1008" y="68" text-anchor="middle" font-size="22" font-weight="800" fill="#1f6b40">Keyspace</text>
  <text x="1008" y="98" text-anchor="middle" font-size="16" fill="#555">atomic updates</text>

  <!-- Divider -->
  <line x1="8" y1="160" x2="1102" y2="160" stroke="#d5d5d5" stroke-width="2" stroke-dasharray="6 5"/>

  <!-- Timeline 1: Fast commands -->
  <text x="8" y="209" font-size="18" font-weight="800" fill="#1f6b40">Fast cmds</text>
  <rect x="132" y="180" width="66" height="44" rx="6" fill="#336791"/><text x="165" y="208" text-anchor="middle" font-size="17" font-weight="700" fill="#fff">A</text>
  <rect x="204" y="180" width="66" height="44" rx="6" fill="#e08a1e"/><text x="237" y="208" text-anchor="middle" font-size="17" font-weight="700" fill="#fff">B</text>
  <rect x="276" y="180" width="66" height="44" rx="6" fill="#2f7d4f"/><text x="309" y="208" text-anchor="middle" font-size="17" font-weight="700" fill="#fff">C</text>
  <rect x="348" y="180" width="66" height="44" rx="6" fill="#336791"/><text x="381" y="208" text-anchor="middle" font-size="17" font-weight="700" fill="#fff">A</text>
  <rect x="420" y="180" width="66" height="44" rx="6" fill="#e08a1e"/><text x="453" y="208" text-anchor="middle" font-size="17" font-weight="700" fill="#fff">B</text>
  <rect x="492" y="180" width="66" height="44" rx="6" fill="#2f7d4f"/><text x="525" y="208" text-anchor="middle" font-size="17" font-weight="700" fill="#fff">C</text>
  <text x="582" y="208" font-size="18" font-weight="700" fill="#1f6b40">→ Every client gets served without waiting</text>

  <!-- Timeline 2: One slow command -->
  <text x="8" y="273" font-size="18" font-weight="800" fill="#c0392b">1 slow cmd</text>
  <rect x="132" y="244" width="560" height="44" rx="6" fill="#c0392b"/>
  <text x="412" y="272" text-anchor="middle" font-size="18" font-weight="700" fill="#fff">Client A: one slow command holds the thread</text>
  <rect x="702" y="244" width="192" height="44" rx="6" fill="#fdf0ee" stroke="#c0392b" stroke-width="2" stroke-dasharray="6 4"/>
  <text x="798" y="272" text-anchor="middle" font-size="17" font-weight="700" fill="#a52a1d">Client B frozen</text>
  <rect x="904" y="244" width="192" height="44" rx="6" fill="#fdf0ee" stroke="#c0392b" stroke-width="2" stroke-dasharray="6 4"/>
  <text x="1000" y="272" text-anchor="middle" font-size="17" font-weight="700" fill="#a52a1d">Client C frozen</text>
</svg>`;

/* SVG #4 — Không gian khoá phẳng vs cây thư mục lồng nhau */
const keyspaceSvg = () => `<svg viewBox="0 0 1110 292" width="1110" height="292" font-family="Arial">
  <!-- Left: NOT folders -->
  <rect x="6" y="6" width="454" height="280" rx="14" fill="#fdf0ee" stroke="#c0392b" stroke-width="2.5"/>
  <text x="233" y="40" text-anchor="middle" font-size="21" font-weight="800" fill="#b0281a">✗ NOT nested folders</text>
  <rect x="54" y="64" width="142" height="42" rx="8" fill="#fff" stroke="#c0392b" stroke-width="2"/>
  <text x="125" y="91" text-anchor="middle" font-size="18" font-weight="700" fill="#404040" font-family="Menlo,monospace">user/</text>
  <path d="M92,106 L92,147 L138,147" fill="none" stroke="#c0392b" stroke-width="2.5"/>
  <rect x="138" y="126" width="142" height="42" rx="8" fill="#fff" stroke="#c0392b" stroke-width="2"/>
  <text x="209" y="153" text-anchor="middle" font-size="18" font-weight="700" fill="#404040" font-family="Menlo,monospace">1042/</text>
  <path d="M176,168 L176,209 L222,209" fill="none" stroke="#c0392b" stroke-width="2.5"/>
  <rect x="222" y="188" width="142" height="42" rx="8" fill="#fff" stroke="#c0392b" stroke-width="2"/>
  <text x="293" y="215" text-anchor="middle" font-size="18" font-weight="700" fill="#404040" font-family="Menlo,monospace">name</text>
  <text x="233" y="268" text-anchor="middle" font-size="17" font-weight="700" fill="#a52a1d">Redis has no directory tree</text>

  <!-- Center VS badge -->
  <circle cx="500" cy="146" r="24" fill="#404040"/>
  <text x="500" y="153" text-anchor="middle" font-size="18" font-weight="800" fill="#fff">vs</text>

  <!-- Right: Flat dictionary -->
  <rect x="540" y="6" width="564" height="280" rx="14" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <text x="822" y="40" text-anchor="middle" font-size="21" font-weight="800" fill="#245077">✓ One flat dictionary (keyspace)</text>
  <rect x="564" y="58" width="516" height="36" fill="#336791"/>
  <text x="580" y="82" font-size="17" font-weight="700" fill="#fff">Key (plain string)</text>
  <text x="886" y="82" font-size="17" font-weight="700" fill="#fff">Value</text>
  <rect x="564" y="94" width="516" height="36" fill="#fff" stroke="#c9d5e2" stroke-width="1.5"/>
  <text x="580" y="118" font-size="17" fill="#7a3d12" font-weight="700" font-family="Menlo,monospace">user:1042:name</text>
  <text x="886" y="118" font-size="17" fill="#333" font-family="Menlo,monospace">"An"</text>
  <rect x="564" y="130" width="516" height="36" fill="#f7fafd" stroke="#c9d5e2" stroke-width="1.5"/>
  <text x="580" y="154" font-size="17" fill="#7a3d12" font-weight="700" font-family="Menlo,monospace">user:1042:role</text>
  <text x="886" y="154" font-size="17" fill="#333" font-family="Menlo,monospace">"student"</text>
  <rect x="564" y="166" width="516" height="36" fill="#fff" stroke="#c9d5e2" stroke-width="1.5"/>
  <text x="580" y="190" font-size="17" fill="#7a3d12" font-weight="700" font-family="Menlo,monospace">session:9f3a</text>
  <text x="886" y="190" font-size="17" fill="#333" font-family="Menlo,monospace">"user:1042"</text>
  <rect x="564" y="202" width="516" height="36" fill="#f7fafd" stroke="#c9d5e2" stroke-width="1.5"/>
  <text x="580" y="226" font-size="17" fill="#7a3d12" font-weight="700" font-family="Menlo,monospace">cart:1042:items</text>
  <text x="886" y="226" font-size="17" fill="#333" font-family="Menlo,monospace">"[items]"</text>
  <line x1="870" y1="58" x2="870" y2="238" stroke="#c9d5e2" stroke-width="1.5"/>
  <text x="822" y="268" text-anchor="middle" font-size="17" font-weight="700" fill="#245077">Colons are a human convention — keys are strings</text>
</svg>`;

/* SVG #5 — Bộ nhớ hữu hạn: không TTL vs có TTL */
const ttlSvg = () => `<svg viewBox="0 0 1110 292" width="1110" height="292" font-family="Arial">
  <!-- Left: No TTL -->
  <rect x="6" y="6" width="534" height="280" rx="14" fill="#fdf0ee" stroke="#c0392b" stroke-width="2.5"/>
  <text x="273" y="40" text-anchor="middle" font-size="21" font-weight="800" fill="#b0281a">✗ No TTL (keys live forever)</text>
  <!-- Tank -->
  <path d="M40,68 L40,234 L244,234 L244,68" fill="#fff" stroke="#c0392b" stroke-width="3"/>
  <line x1="30" y1="68" x2="254" y2="68" stroke="#c0392b" stroke-width="2.5" stroke-dasharray="6 4"/>
  <rect x="46" y="74" width="192" height="34" rx="5" fill="#c0392b"/>
  <text x="142" y="97" text-anchor="middle" font-size="16" font-weight="700" fill="#fff">new writes blocked</text>
  <rect x="46" y="114" width="192" height="34" rx="5" fill="#e67e73"/>
  <text x="142" y="137" text-anchor="middle" font-size="16" font-weight="700" fill="#fff">stale cache keys</text>
  <rect x="46" y="154" width="192" height="34" rx="5" fill="#e67e73"/>
  <text x="142" y="177" text-anchor="middle" font-size="16" font-weight="700" fill="#fff">old user sessions</text>
  <rect x="46" y="194" width="192" height="34" rx="5" fill="#e67e73"/>
  <text x="142" y="217" text-anchor="middle" font-size="16" font-weight="700" fill="#fff">forgotten temp keys</text>
  <!-- Right notes -->
  <text x="268" y="100" font-size="19" font-weight="800" fill="#a52a1d">RAM is finite</text>
  <text x="268" y="134" font-size="17" fill="#444">Old keys never leave</text>
  <text x="268" y="162" font-size="17" fill="#444">Memory hits the ceiling</text>
  <text x="268" y="202" font-size="18" font-weight="700" fill="#c0392b">→ usually a bug</text>
  <text x="273" y="268" text-anchor="middle" font-size="17" font-weight="700" fill="#a52a1d">Data living forever slowly fills RAM</text>

  <!-- Right: With TTL -->
  <rect x="570" y="6" width="534" height="280" rx="14" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="837" y="40" text-anchor="middle" font-size="21" font-weight="800" fill="#1f6b40">✓ With TTL (auto-expiry)</text>
  <!-- Tank -->
  <path d="M604,68 L604,234 L808,234 L808,68" fill="#fff" stroke="#2f7d4f" stroke-width="3"/>
  <line x1="594" y1="68" x2="818" y2="68" stroke="#2f7d4f" stroke-width="2" stroke-dasharray="6 4"/>
  <text x="706" y="116" text-anchor="middle" font-size="17" font-weight="700" fill="#2f7d4f">free RAM headroom</text>
  <rect x="610" y="154" width="192" height="34" rx="5" fill="#2f7d4f"/>
  <text x="706" y="177" text-anchor="middle" font-size="16" font-weight="700" fill="#fff">session · TTL active</text>
  <rect x="610" y="194" width="192" height="34" rx="5" fill="#4b9c6d"/>
  <text x="706" y="217" text-anchor="middle" font-size="16" font-weight="700" fill="#fff">cache · TTL active</text>
  <!-- Right notes -->
  <text x="832" y="100" font-size="19" font-weight="800" fill="#1f6b40">Automatic reclaim</text>
  <text x="832" y="134" font-size="17" fill="#444">Most keys carry a TTL</text>
  <text x="832" y="162" font-size="17" fill="#444">TTL hits 0 → key gone</text>
  <text x="832" y="202" font-size="18" font-weight="700" fill="#1f6b40">→ RAM stays healthy</text>
  <text x="837" y="268" text-anchor="middle" font-size="17" font-weight="700" fill="#1f6b40">Memory is reclaimed automatically</text>
</svg>`;

/* SVG #7 — Vòng lặp học chủ động với redis-cli */
const studyLoopSvg = () => `<svg viewBox="0 0 1110 198" width="1110" height="198" font-family="Arial">
  <defs><marker id="mLp" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#b85a2b"/></marker></defs>
  <rect x="6" y="12" width="234" height="92" rx="12" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <text x="123" y="50" text-anchor="middle" font-size="19" font-weight="800" fill="#245077">1. Read the idea</text>
  <text x="123" y="80" text-anchor="middle" font-size="16" fill="#555">understand the goal</text>
  <line x1="242" y1="58" x2="288" y2="58" stroke="#b85a2b" stroke-width="3" marker-end="url(#mLp)"/>

  <rect x="294" y="12" width="234" height="92" rx="12" fill="#fff7ef" stroke="#e08a1e" stroke-width="2.5"/>
  <text x="411" y="50" text-anchor="middle" font-size="19" font-weight="800" fill="#b85a2b">2. Run in redis-cli</text>
  <text x="411" y="80" text-anchor="middle" font-size="16" fill="#555">type every command</text>
  <line x1="530" y1="58" x2="576" y2="58" stroke="#b85a2b" stroke-width="3" marker-end="url(#mLp)"/>

  <rect x="582" y="12" width="234" height="92" rx="12" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="699" y="50" text-anchor="middle" font-size="19" font-weight="800" fill="#1f6b40">3. Inspect output</text>
  <text x="699" y="80" text-anchor="middle" font-size="16" fill="#555">return values &amp; errors</text>
  <line x1="818" y1="58" x2="864" y2="58" stroke="#b85a2b" stroke-width="3" marker-end="url(#mLp)"/>

  <rect x="870" y="12" width="234" height="92" rx="12" fill="#fdf5ef" stroke="#b85a2b" stroke-width="2.5"/>
  <text x="987" y="50" text-anchor="middle" font-size="19" font-weight="800" fill="#9a4a12">4. Grow the data</text>
  <text x="987" y="80" text-anchor="middle" font-size="16" fill="#555">watch output change</text>

  <!-- Feedback loop arrow -->
  <path d="M987,106 L987,162 L123,162 L123,110" fill="none" stroke="#b85a2b" stroke-width="3" marker-end="url(#mLp)"/>
  <rect x="255" y="142" width="600" height="38" rx="19" fill="#fff7ef" stroke="#e08a1e" stroke-width="2"/>
  <text x="555" y="167" text-anchor="middle" font-size="18" font-weight="800" fill="#b85a2b">Reproduce every real output — reading is not running</text>
</svg>`;

/* Thẻ chương dùng cho Slide 11 & 12 (giống mẫu pg-00-1) */
const chap = (n, t, d, mau = '#336791') =>
  `<div style="display:flex;gap:12px;align-items:flex-start;padding:7px 9px;border-radius:8px;background:#fff;border:1px solid #ece6dd">` +
  `<span style="flex:0 0 40px;height:36px;border-radius:8px;background:${mau};color:#fff;font-weight:800;font-size:17px;display:flex;align-items:center;justify-content:center">${n}</span>` +
  `<span style="font-size:19px;line-height:1.32"><b>${t}</b><br><span style="color:#555;font-size:17px">${d}</span></span></div>`;

const stage = (h, mau, ico, items) =>
  `<div class="card" style="border:2px solid ${mau};background:#fffaf5;padding:12px 14px;display:flex;flex-direction:column;gap:8px">` +
  `<div style="display:flex;align-items:center;gap:10px;font-weight:800;color:${mau};font-size:19px;letter-spacing:.3px;text-transform:uppercase">${ico}<span>${h}</span></div>` +
  `${items.join('')}</div>`;

export const slides = lamDeck({ chuong: 'Section 0 — What Redis solves', bai: '0.0' }, [
  {
    cover: true,
    t: 'What you need to know<br>first — and how to<br>study this course',
    sub: 'Start here (2/2): prerequisites, the 3-part mental model,<br>the 13-chapter map &amp; learning by doing.',
  },

  {
    t: 'What you will get from this lesson',
    to: true,
    giua: true,
    body: `${flow([
      { t: '1 · What Redis is', s: 'Previous lesson', mau: '#336791' },
      { t: '2 · This lesson', s: 'Mindset & 13-ch map', mau: '#e08a1e' },
      { t: '3 · Start Redis', s: 'Docker in 20 sec', mau: '#2f7d4f' },
      { t: '4 · Chapters 1–12', s: 'Core to production', mau: '#b85a2b' },
    ], { w: 1110, h: 112, fs: 21 })}
${steps([
      'The tiny <b>prerequisite checklist</b> before Chapter 1 — no prior Redis needed',
      'The <b>three-part mental model</b> that makes every later chapter click',
      'The full <b>map of all 13 parts</b>, from Section 0 through Chapter 12',
      'The <b>hands-on study habit</b> that turns reading commands into real skill',
    ])}
${box('Where we are', 'The previous lesson explained <b>what Redis is</b>. This lesson gets your tools, mindset, and study plan ready before you start a real Redis server in the next lesson.', 'lam')}`,
  },

  {
    t: 'What you need before Chapter 1',
    body: `<p style="margin:0;font-size:23px">The bar to start is deliberately low — here is the complete checklist:</p>
${icards([
  [icoTerm, 'A terminal', 'Be comfortable opening a shell and running a command. That is the <b>whole prerequisite</b> for the tooling.'],
  [icoCode, 'One language, reading level', 'Examples lean on <b>JavaScript and Node</b>, only enough that you can read them — you do not need to be fluent.'],
  [icoDock, 'Docker, ideally', 'Runs a real Redis server in <b>twenty seconds</b> (covered in the next lesson). A direct install works too.'],
  [icoZero, 'No prior Redis knowledge', 'Section 0 builds the model <b>from zero</b>; nothing in this course assumes you have used Redis before.'],
], 2, { fs: 20 })}
${box('Ready to go?', 'If you can open a terminal and read basic code, you already have everything required for Chapter 1.', 'xanh')}`,
  },

  {
    t: 'Everyday example first: counter, board, timer',
    body: `${analogySvg()}
<p style="font-size:22px;margin:0">Before the technical words, picture a busy coffee shop counter: <b>one fast line</b>, <b>one flat sticky-note wall</b>, and <b>tickets that expire</b> when done.</p>
${box('Why this analogy works', 'Those three everyday rules map 1-to-1 to the <b>three-part mental model</b> behind every feature and pitfall in Redis.', 'lam')}`,
  },

  {
    t: 'The mental model to carry through',
    body: `${hub(['Mental', 'Model'], [
      { t: '1. Single-threaded', s: 'one command runs at a time', mau: '#336791' },
      { t: 'Built-in atomicity', s: 'commands never interleave', mau: '#2f7d4f' },
      { t: 'Slow-command danger', s: 'one slow op freezes everyone', mau: '#c0392b' },
      { t: '2. Flat keyspace', s: 'one dictionary of string keys', mau: '#e08a1e' },
      { t: 'Colons ≠ folders', s: 'user:1042:name is a convention', mau: '#b85a2b' },
      { t: '3. TTL on most keys', s: 'expiry reclaims finite memory', mau: '#2f7d4f' },
    ], { w: 1110, h: 425, bw: 300, bh: 80, fs: 20 })}
<p style="font-size:21px;margin:0;text-align:center">Three ideas underpin everything that follows — carry them into <b>every chapter</b>.</p>`,
  },

  {
    t: 'Model 1/3: Single-threaded execution',
    body: `${singleThreadSvg()}
${two(
  box('Good side: atomicity', 'Because Redis executes <b>one command at a time</b>, individual commands are naturally <b>atomic</b> — two clients cannot corrupt the same step mid-way.', 'xanh'),
  box('Danger side: head-of-line freeze', 'The exact same design means <b>one slow command freezes every other client</b> waiting in line behind it until that slow operation finishes.', 'do2')
)}`,
  },

  {
    t: 'Model 2/3: One flat dictionary (the keyspace)',
    body: `${keyspaceSvg()}
<p style="font-size:22px;margin:0">In Redis, the ${kw('keyspace', 'one flat dictionary of all keys')} maps each plain string key directly to its value.</p>
${box('Why use colons in key names?', `The colons in ${c('user:1042:name')} are a <b>human naming convention</b> — not folders or nested trees. They help teams stay organized and avoid key name collisions.`, 'lam')}`,
  },

  {
    t: 'Model 3/3: TTL — because memory is finite',
    body: `${ttlSvg()}
${two(
  box('What TTL is', `${kw('TTL', 'Time-to-Live')} — an expiry attached to a key so Redis reclaims memory automatically. Data that lives forever is usually a <b>bug</b>.`, 'do2'),
  box('Where it shows up', 'Most keys (caches, sessions, temporary state) should carry a TTL. <b>Chapter 2</b> covers expiry; <b>Chapter 9</b> covers memory and eviction.', 'xanh')
)}`,
  },

  {
    t: 'Three beginner traps to avoid from day one',
    giua: true,
    body: `<p style="margin:0;font-size:23px">Before typing your first command, drop these three common assumptions:</p>
${vsd(
      `<ul style="font-size:21px;gap:14px">
        <li><b>“More clients run in parallel”</b> — missing that one slow command stalls every other user.</li>
        <li><b>“${c('user:1042:name')} is a folder”</b> — expecting directory actions on colon-separated keys.</li>
        <li><b>“Skip TTL, clean up later”</b> — letting forgotten keys silently fill finite RAM.</li>
      </ul>`,
      `<ul style="font-size:21px;gap:14px">
        <li><b>One command at a time</b> — enjoy built-in atomicity and keep every command fast.</li>
        <li><b>One flat dictionary</b> — treat colons as readable human labels, never nested paths.</li>
        <li><b>Set a TTL on most keys</b> — let Redis reclaim finite memory automatically.</li>
      </ul>`,
      '✗ Common misconceptions',
      '✓ The Redis mental model'
    )}
${two(
      box('When surprised later', 'Check which of these <b>three ideas</b> explains the behavior before guessing.', 'lam'),
      box('Habit to build now', 'For every command and key, ask: <b>Is it fast? What is the key name? What is the TTL?</b>', 'xanh')
    )}`,
  },

  {
    t: 'The thirteen chapters ahead: four stages',
    body: `${flow([
      { t: '1 · Core Model', s: 'Sec 0 · Ch 1–2', mau: '#336791' },
      { t: '2 · Structures', s: 'Ch 3–5', mau: '#e08a1e' },
      { t: '3 · Patterns', s: 'Ch 6–8', mau: '#2f7d4f' },
      { t: '4 · Production', s: 'Ch 9–12', mau: '#b85a2b' },
    ], { w: 1110, h: 112, fs: 21 })}
${bang(['Stage', 'Chapters', 'What you master'], [
  ['1 · Core Model', 'Sec 0 · Ch 1–2', 'Running Redis, single thread, RESP, keys, TTL &amp; expiry'],
  ['2 · Structures', 'Chapters 3–5', 'Strings &amp; bitmaps · lists, sets &amp; sorted sets · hashes'],
  ['3 · Patterns', 'Chapters 6–8', `Caching · atomicity (${c('MULTI')}, ${c('WATCH')}, Lua) · Pub/Sub &amp; Streams`],
  ['4 · Production', 'Chapters 9–12', 'Memory, eviction &amp; persistence · safety · scaling · diagnosis'],
], { co: 18, crit: true })}
${box('Section 0 + Chapters 1 to 12 = 13 parts', 'Each stage builds directly on the previous one — do not rush past Chapters 1 and 2.', 'xanh')}`,
  },

  {
    t: 'Course map (1/2): setup, core & structures',
    body: `${two(
      stage('Stage 1 · Core &amp; Keyspace', '#336791', iconSvg('<circle cx="12" cy="12" r="9"/><path d="M12 8v8M8 12h8"/>', '#336791', 26), [
        chap('S0', 'Start here &amp; setup', 'What Redis solves, mental model &amp; getting Redis running', '#336791'),
        chap('01', 'Execution model', `Single-threaded command loop &amp; the ${c('RESP')} wire protocol`, '#336791'),
        chap('02', 'Keys, TTL &amp; expiry', 'Keyspace conventions, timeouts &amp; automatic expiry', '#336791'),
      ]),
      stage('Stage 2 · Data Structures', '#e08a1e', iconSvg('<rect x="3" y="4" width="18" height="5" rx="1"/><rect x="3" y="10" width="18" height="5" rx="1"/><rect x="3" y="16" width="18" height="5" rx="1"/>', '#e08a1e', 26), [
        chap('03', 'Strings &amp; bitmaps', 'Counters, values, binary-safe strings &amp; bit flags', '#e08a1e'),
        chap('04', 'Lists, sets &amp; sorted sets', 'Queues, unique collections, rankings &amp; scores', '#e08a1e'),
        chap('05', 'Hashes', 'Structured field-value records inside a single key', '#e08a1e'),
      ])
    )}
${box('First half milestone', 'After Chapter 5, you understand how Redis executes commands, manages expiry, and stores real application data.', 'lam')}`,
  },

  {
    t: 'Course map (2/2): patterns, safety & scaling',
    body: `${two(
      cot(
        stage('Stage 3 · App Patterns', '#2f7d4f', iconSvg('<path d="M4 12h16M12 4l8 8-8 8"/>', '#2f7d4f', 26), [
          chap('06', 'Caching done properly', 'Cache strategies, invalidation &amp; common bugs', '#2f7d4f'),
          chap('07', 'Atomicity', `${c('MULTI')}, ${c('WATCH')} &amp; Lua scripts for atomic work`, '#2f7d4f'),
          chap('08', 'Pub/Sub &amp; Streams', 'Real-time messaging and durable event logs', '#2f7d4f'),
        ]),
        box('Stage 3 milestone', 'Move from raw data types to <b>caching, atomic flows &amp; messaging</b>.', 'xanh')
      ),
      stage('Stage 4 · Production &amp; Scale', '#b85a2b', iconSvg('<path d="M12 3l8 4v6c0 5-3.5 7.5-8 9-4.5-1.5-8-4-8-9V7l8-4z"/>', '#b85a2b', 26), [
        chap('09', 'Memory, eviction &amp; persistence', 'RAM limits, eviction &amp; surviving restarts', '#b85a2b'),
        chap('10', 'Running Redis safely', 'Auth, network hygiene &amp; safe operations', '#b85a2b'),
        chap('11', 'Scaling', 'Replication, Sentinel &amp; Redis Cluster', '#b85a2b'),
        chap('12', 'Diagnosis &amp; next steps', 'Debugging slowdowns &amp; where to go next', '#b85a2b'),
      ])
    )}
${box('Motivation tip', 'Mark the <b>two chapters</b> you most want to reach — having a clear target keeps the early chapters engaging.', 'xanh')}`,
  },

  {
    t: 'How to study this course: run every command',
    body: `${studyLoopSvg()}
${vsd(
  `<p style="font-size:20px;margin:0">Skimming commands like a textbook hides return values, exact error messages, and how behavior shifts as keys grow.</p>`,
  `<p style="font-size:20px;margin:0">Keep ${c('redis-cli')} open beside every lesson and type each command yourself to reproduce the real output blocks.</p>`,
  '✗ Just reading commands',
  '✓ Keeping redis-cli open'
)}
<p style="font-size:19px;margin:0;color:#555;text-align:center">Every number and every output block in this course came from a <b>real Redis server</b> — reproducing them is the fastest way to learn.</p>`,
  },

  {
    t: 'Key terms from this lesson',
    body: `${bang(['Term', 'Meaning in this course'], [
      ['Single-threaded', 'Redis runs one command at a time — the source of its atomicity and of the “one slow command” danger.'],
      ['Keyspace', 'The one flat dictionary of all keys; the colon convention is for humans, not folders.'],
      ['TTL', 'Time-to-live — an expiry on a key so memory is reclaimed automatically.'],
      ['redis-cli', 'The command-line client you keep open to run and observe commands.'],
      ['RESP', 'The simple wire protocol Redis speaks, covered in Chapter 1.'],
      ['Prerequisite', 'A terminal, one readable programming language, and ideally Docker — no prior Redis.'],
    ], { co: 19, crit: true })}
${box('Study tip', 'Make sure you can explain the first three terms in your own words before moving to Chapter 1.', 'lam')}`,
  },

  {
    t: 'Practice (15–20 min): prepare before Chapter 1',
    giua: true,
    body: `<p style="margin:0;font-size:23px">Take 15–20 minutes to lock in your setup and study plan right now:</p>
${steps([
  '<b>Confirm your prerequisites:</b> open a terminal, check that you can run a command, and decide now between <b>Docker</b> (recommended) or a <b>direct install</b> (the next lesson covers both).',
  '<b>Write the three-part mental model in your own words:</b> one thread, one flat keyspace, and a TTL on most keys — plus <b>one consequence</b> of each.',
  '<b>Pick two target chapters:</b> skim the 13-chapter map and mark the two chapters you most want to reach to keep early lessons motivated.',
])}
${box('Done when', 'Your terminal is ready, you can restate the three-part mental model, and you know which two chapters you are aiming for.', 'xanh')}`,
  },

  {
    t: 'Check yourself',
    to: true,
    giua: true,
    body: `<ol>
  <li>Redis is <b>single-threaded</b>. Name one <b>benefit</b> and one <b>danger</b> of running one command at a time.</li>
  <li>Does the key ${c('user:1042:name')} create nested folders inside Redis? What are the colons actually for?</li>
  <li>Why is a key without a <b>TTL</b> often a bug — and how should you study every command in this course?</li>
</ol>
${box('Answers', `<b>1)</b> Benefit: commands are <b>atomic</b>; danger: <b>one slow command freezes everyone</b>. <b>2)</b> No — the keyspace is <b>one flat dictionary</b>; colons are a human naming convention. <b>3)</b> Memory is <b>finite</b>, so eternal keys accumulate; keep ${c('redis-cli')} open and <b>run every command</b> yourself.`, 'xanh')}`,
  },

  {
    t: 'Summary & what comes next',
    giua: true,
    body: `<ul style="font-size:25px;gap:10px">
  <li><b>Prerequisites:</b> a terminal, one programming language at reading level, ideally Docker — <b>no prior Redis</b>.</li>
  <li><b>Three-part mental model:</b> <b>single-threaded</b> execution, <b>one flat keyspace</b>, and a <b>TTL</b> on most keys.</li>
  <li><b>Thirteen chapters:</b> execution model → data structures → caching &amp; atomicity → persistence, scaling &amp; diagnosis.</li>
  <li><b>Study habit:</b> keep ${c('redis-cli')} open and <b>run every command</b> yourself — reading is not running.</li>
</ul>
${two(
  box('Next lesson', `Start a real Redis server in twenty seconds with <b>Docker</b> (or a direct install) and open your first <span style="white-space:nowrap">${c('redis-cli')}</span> session.`, 'xanh'),
  box('Connected lessons', 'Later stops: <b>Node.js 12.1</b> (Redis inside a Node app) · <b>PRJ301 CS.5</b> (caching in Spring &amp; when you actually need Redis).', 'lam')
)}`,
  },
]);
