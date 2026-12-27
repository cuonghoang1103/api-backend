/**
 * mgo-04-2 — MongoDB · Chapter 4 · Lesson 4.2 "Reading explain(\"executionStats\")" (slide EN, kiểu FU).
 * Nguồn: ngu-canh/bai-web.html (ch4.don, 1M orders, indexes: khach_1, trangThai_1, tinh_1_ngay_-1).
 * Mọi mã và output đều lấy từ bài web chạy thật trên MongoDB 8.0.
 */
import { lamDeck, js, java, runMongo, bang, two, cot, box, steps, icards, iconSvg, vsd, c } from './_mgo-chung.mjs';

export const deck = {
  key: 'mgo-04-2',
  code: 'MGO 4.2',
  title: 'Reading explain("executionStats")',
  sub: 'queryPlanner · executionStats · allPlansExecution · plan cache · hint()',
};

/* SVG 1: Ẩn dụ ứng dụng bản đồ chọn đường (Slide 3). */
const routeMapSvg = () => `<svg viewBox="0 0 1110 255" width="1110" height="255" font-family="Arial">
  <rect x="8" y="6" width="1094" height="243" rx="16" fill="#f8fafc" stroke="#cbd5e1" stroke-width="2"/>
  <g stroke="#e2e8f0" stroke-width="2">
    <line x1="160" y1="8" x2="160" y2="247"/><line x1="350" y1="8" x2="350" y2="247"/>
    <line x1="555" y1="8" x2="555" y2="247"/><line x1="760" y1="8" x2="760" y2="247"/>
    <line x1="940" y1="8" x2="940" y2="247"/><line x1="10" y1="74" x2="1100" y2="74"/>
    <line x1="10" y1="138" x2="1100" y2="138"/><line x1="10" y1="204" x2="1100" y2="204"/>
  </g>
  <!-- Rejected route (greyed out) -->
  <path d="M104,144 C210,214 320,218 555,218 C790,218 900,214 1006,144" fill="none" stroke="#94a3b8" stroke-width="4" stroke-dasharray="10 7"/>
  <rect x="360" y="198" width="390" height="34" rx="17" fill="#f1f5f9" stroke="#94a3b8" stroke-width="2"/>
  <text x="555" y="221" text-anchor="middle" font-size="16" font-weight="700" fill="#475569">rejectedPlans (greyed-out routes)</text>
  <!-- Winning route (green) -->
  <path d="M104,132 C185,74 235,74 310,74 L800,74 C875,74 925,74 1006,132" fill="none" stroke="#2f7d4f" stroke-width="6" stroke-linecap="round"/>
  <rect x="378" y="14" width="354" height="32" rx="16" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2"/>
  <text x="555" y="36" text-anchor="middle" font-size="16" font-weight="800" fill="#1f6b40">winningPlan (chosen route)</text>
  <!-- Start & destination -->
  <circle cx="88" cy="138" r="18" fill="#336791" stroke="#fff" stroke-width="3"/>
  <text x="88" y="178" text-anchor="middle" font-size="16" font-weight="800" fill="#245077">Query</text>
  <circle cx="1022" cy="138" r="18" fill="#2f7d4f" stroke="#fff" stroke-width="3"/>
  <text x="1022" y="178" text-anchor="middle" font-size="16" font-weight="800" fill="#1f6b40">Results</text>
  <!-- 4 houses along chosen route (stopped at = docsExamined; green pkg = nReturned) -->
  <g transform="translate(245,54)">
    <polygon points="18,0 36,14 36,34 0,34 0,14" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
    <line x1="12" y1="16" x2="24" y2="28" stroke="#94a3b8" stroke-width="2.5"/><line x1="24" y1="16" x2="12" y2="28" stroke="#94a3b8" stroke-width="2.5"/>
  </g>
  <g transform="translate(435,54)">
    <polygon points="18,0 36,14 36,34 0,34 0,14" fill="#dcfce7" stroke="#2f7d4f" stroke-width="2.5"/>
    <rect x="11" y="15" width="14" height="13" rx="2" fill="#e08a1e"/>
  </g>
  <g transform="translate(630,54)">
    <polygon points="18,0 36,14 36,34 0,34 0,14" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
    <line x1="12" y1="16" x2="24" y2="28" stroke="#94a3b8" stroke-width="2.5"/><line x1="24" y1="16" x2="12" y2="28" stroke="#94a3b8" stroke-width="2.5"/>
  </g>
  <g transform="translate(815,54)">
    <polygon points="18,0 36,14 36,34 0,34 0,14" fill="#dcfce7" stroke="#2f7d4f" stroke-width="2.5"/>
    <rect x="11" y="15" width="14" height="13" rx="2" fill="#e08a1e"/>
  </g>
  <!-- Bottom trip-counter callout pills -->
  <rect x="150" y="114" width="215" height="32" rx="8" fill="#eef4fa" stroke="#336791" stroke-width="1.8"/>
  <text x="257" y="136" text-anchor="middle" font-size="16" font-weight="700" fill="#245077">streets = keysExamined</text>
  <rect x="395" y="114" width="290" height="32" rx="8" fill="#fff7ef" stroke="#e08a1e" stroke-width="1.8"/>
  <text x="540" y="136" text-anchor="middle" font-size="16" font-weight="700" fill="#b85a2b">4 houses = docsExamined</text>
  <rect x="715" y="114" width="245" height="32" rx="8" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="1.8"/>
  <text x="837" y="136" text-anchor="middle" font-size="16" font-weight="700" fill="#1f6b40">2 packages = nReturned</text>
</svg>`;

/* SVG 2: Ba mức độ chi tiết explain() (Slide 4). */
const verbositySvg = () => `<svg viewBox="0 0 1110 182" width="1110" height="182" font-family="Arial">
  <defs><marker id="vArr" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#b85a2b"/></marker></defs>
  <g>
    <rect x="2" y="8" width="336" height="166" rx="12" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
    <rect x="18" y="22" width="216" height="28" rx="6" fill="#2f7d4f"/>
    <text x="126" y="42" text-anchor="middle" font-size="16" font-weight="800" fill="#fff">LEVEL 1 · PROD SAFE</text>
    <text x="18" y="86" font-size="23" font-weight="800" fill="#1f6b40" font-family="Menlo,monospace">queryPlanner</text>
    <text x="18" y="118" font-size="17" fill="#333">Plans only — does NOT run</text>
    <text x="18" y="146" font-size="16" fill="#555">winningPlan + rejectedPlans</text>
  </g>
  <line x1="342" y1="91" x2="380" y2="91" stroke="#b85a2b" stroke-width="3.5" marker-end="url(#vArr)"/>
  <g>
    <rect x="387" y="8" width="336" height="166" rx="12" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
    <rect x="403" y="22" width="244" height="28" rx="6" fill="#336791"/>
    <text x="525" y="42" text-anchor="middle" font-size="16" font-weight="800" fill="#fff">LEVEL 2 · RUNS WINNER</text>
    <text x="403" y="86" font-size="23" font-weight="800" fill="#245077" font-family="Menlo,monospace">executionStats</text>
    <text x="403" y="118" font-size="17" fill="#333">Executes winning plan</text>
    <text x="403" y="146" font-size="16" fill="#555">+ keys, docs, works, time ms</text>
  </g>
  <line x1="727" y1="91" x2="765" y2="91" stroke="#b85a2b" stroke-width="3.5" marker-end="url(#vArr)"/>
  <g>
    <rect x="772" y="8" width="336" height="166" rx="12" fill="#fff7ef" stroke="#e08a1e" stroke-width="2.5"/>
    <rect x="788" y="22" width="222" height="28" rx="6" fill="#b85a2b"/>
    <text x="899" y="42" text-anchor="middle" font-size="16" font-weight="800" fill="#fff">LEVEL 3 · ALL TRIALS</text>
    <text x="788" y="86" font-size="22" font-weight="800" fill="#b85a2b" font-family="Menlo,monospace">allPlansExecution</text>
    <text x="788" y="118" font-size="17" fill="#333">Runs winner + trial stats</text>
    <text x="788" y="146" font-size="16" fill="#555">+ every candidate’s race</text>
  </g>
</svg>`;

/* SVG 3: Cây kế hoạch đọc từ dưới lên (Slide 6). */
const bottomUpSvg = () => `<svg viewBox="0 0 430 468" width="430" height="468" font-family="Arial">
  <defs>
    <marker id="upArr" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#b85a2b"/></marker>
  </defs>
  <line x1="42" y1="436" x2="42" y2="32" stroke="#b85a2b" stroke-width="4" marker-end="url(#upArr)"/>
  <text x="20" y="238" text-anchor="middle" font-size="16" font-weight="800" fill="#b85a2b" transform="rotate(-90 20 238)">DATA FLOWS UPWARD</text>
  <!-- Stage 3: SORT (top) -->
  <rect x="68" y="10" width="356" height="116" rx="12" fill="#fdf0ee" stroke="#c0392b" stroke-width="2.5"/>
  <text x="246" y="42" text-anchor="middle" font-size="22" font-weight="800" fill="#a52a1d">3 · SORT</text>
  <text x="246" y="74" text-anchor="middle" font-size="17" font-weight="700" fill="#333" font-family="Menlo,monospace">sort by { ngay: -1 }</text>
  <text x="246" y="106" text-anchor="middle" font-size="16" fill="#666">in memory (blocking stage)</text>
  <!-- Up arrow 2 -> 3 -->
  <line x1="246" y1="172" x2="246" y2="132" stroke="#b85a2b" stroke-width="3.5" marker-end="url(#upArr)"/>
  <!-- Stage 2: FETCH (middle) -->
  <rect x="68" y="176" width="356" height="116" rx="12" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <text x="246" y="208" text-anchor="middle" font-size="22" font-weight="800" fill="#245077">2 · FETCH</text>
  <text x="246" y="240" text-anchor="middle" font-size="17" font-weight="700" fill="#333" font-family="Menlo,monospace">filter: { tinh: 'Huế' }</text>
  <text x="246" y="272" text-anchor="middle" font-size="16" fill="#666">loads docs &amp; drops non-Huế</text>
  <!-- Up arrow 1 -> 2 -->
  <line x1="246" y1="338" x2="246" y2="298" stroke="#b85a2b" stroke-width="3.5" marker-end="url(#upArr)"/>
  <!-- Stage 1: IXSCAN (bottom) -->
  <rect x="68" y="342" width="356" height="116" rx="12" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="246" y="374" text-anchor="middle" font-size="22" font-weight="800" fill="#1f6b40">1 · IXSCAN</text>
  <text x="246" y="406" text-anchor="middle" font-size="17" font-weight="700" fill="#333" font-family="Menlo,monospace">trangThai_1 ["NEW","NEW"]</text>
  <text x="246" y="438" text-anchor="middle" font-size="16" fill="#666">walks only the NEW keys</text>
</svg>`;

/* SVG 4: Phễu dữ liệu + tường chặn SORT (Slide 8). */
const funnelSvg = () => `<svg viewBox="0 0 1110 274" width="1110" height="274" font-family="Arial">
  <defs>
    <marker id="fArr" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#b85a2b"/></marker>
    <marker id="dArr" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#c0392b"/></marker>
  </defs>
  <!-- Stage 1: IXSCAN -->
  <rect x="6" y="22" width="248" height="156" rx="12" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="130" y="54" text-anchor="middle" font-size="22" font-weight="800" fill="#1f6b40">IXSCAN</text>
  <text x="130" y="84" text-anchor="middle" font-size="17" fill="#333" font-family="Menlo,monospace">trangThai_1</text>
  <text x="130" y="124" text-anchor="middle" font-size="23" font-weight="800" fill="#1f6b40">9,909 keys</text>
  <text x="130" y="158" text-anchor="middle" font-size="16" fill="#555">works: 9,910</text>
  <!-- Arrow 1 -> 2 -->
  <line x1="258" y1="100" x2="322" y2="100" stroke="#b85a2b" stroke-width="3.5" marker-end="url(#fArr)"/>
  <text x="290" y="86" text-anchor="middle" font-size="16" font-weight="800" fill="#b85a2b">9,909</text>
  <!-- Stage 2: FETCH -->
  <rect x="328" y="22" width="276" height="156" rx="12" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <text x="466" y="54" text-anchor="middle" font-size="22" font-weight="800" fill="#245077">FETCH</text>
  <text x="466" y="84" text-anchor="middle" font-size="17" fill="#333" font-family="Menlo,monospace">filter: tinh = 'Huế'</text>
  <text x="466" y="124" text-anchor="middle" font-size="22" font-weight="800" fill="#245077">9,909 docs read</text>
  <text x="466" y="158" text-anchor="middle" font-size="16" fill="#555">works: 9,910</text>
  <!-- Dropped docs downward -->
  <line x1="466" y1="180" x2="466" y2="218" stroke="#c0392b" stroke-width="3.5" marker-end="url(#dArr)"/>
  <rect x="328" y="226" width="276" height="38" rx="9" fill="#fdf0ee" stroke="#c0392b" stroke-width="2"/>
  <text x="466" y="251" text-anchor="middle" font-size="17" font-weight="800" fill="#a52a1d">−8,240 non-Huế dropped</text>
  <!-- Arrow 2 -> 3 -->
  <line x1="608" y1="100" x2="672" y2="100" stroke="#b85a2b" stroke-width="3.5" marker-end="url(#fArr)"/>
  <text x="640" y="86" text-anchor="middle" font-size="16" font-weight="800" fill="#b85a2b">1,669</text>
  <!-- Stage 3: SORT (blocking wall) -->
  <rect x="678" y="22" width="264" height="156" rx="12" fill="#fdf0ee" stroke="#c0392b" stroke-width="2.5"/>
  <rect x="678" y="22" width="14" height="156" rx="4" fill="#c0392b"/>
  <text x="816" y="54" text-anchor="middle" font-size="21" font-weight="800" fill="#a52a1d">SORT (blocking)</text>
  <text x="816" y="84" text-anchor="middle" font-size="17" fill="#333" font-family="Menlo,monospace">by { ngay: -1 }</text>
  <text x="816" y="124" text-anchor="middle" font-size="22" font-weight="800" fill="#c0392b">works: 11,580</text>
  <text x="816" y="158" text-anchor="middle" font-size="16" fill="#555">waits for all 1,669 first</text>
  <rect x="678" y="226" width="264" height="38" rx="9" fill="#fff7ef" stroke="#e08a1e" stroke-width="2"/>
  <text x="810" y="251" text-anchor="middle" font-size="16" font-weight="800" fill="#b85a2b">in memory · 100 MB cap</text>
  <!-- Arrow 3 -> Output -->
  <line x1="946" y1="100" x2="982" y2="100" stroke="#b85a2b" stroke-width="3.5" marker-end="url(#fArr)"/>
  <rect x="988" y="46" width="116" height="108" rx="12" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="1046" y="88" text-anchor="middle" font-size="24" font-weight="800" fill="#1f6b40">1,669</text>
  <text x="1046" y="114" text-anchor="middle" font-size="16" fill="#555">returned</text>
  <text x="1046" y="140" text-anchor="middle" font-size="16" font-weight="800" fill="#333">30 ms</text>
</svg>`;

/* SVG 5: Cuộc đua giữa 2 kế hoạch ứng viên ở works = 10,011 (Slide 9). */
const raceSvg = () => `<svg viewBox="0 0 1110 166" width="1110" height="166" font-family="Arial">
  <text x="6" y="24" font-size="18" font-weight="800" fill="#404040">Trial race at works = 10,011 (interleaved)</text>
  <line x1="740" y1="34" x2="740" y2="158" stroke="#2f7d4f" stroke-width="2.5" stroke-dasharray="6 5"/>
  <text x="740" y="24" text-anchor="middle" font-size="16" font-weight="800" fill="#1f6b40">101 = first batch</text>
  <!-- Lane 1: winner -->
  <text x="6" y="76" font-size="18" font-weight="800" fill="#1f6b40" font-family="Menlo,monospace">trangThai_1</text>
  <rect x="215" y="46" width="525" height="44" rx="8" fill="#2f7d4f"/>
  <text x="234" y="74" font-size="17" font-weight="800" fill="#fff">101 returned · 9,909 keys + sorted</text>
  <rect x="758" y="50" width="114" height="36" rx="8" fill="#2f7d4f"/>
  <text x="815" y="74" text-anchor="middle" font-size="16" font-weight="800" fill="#fff">WINNER</text>
  <text x="886" y="74" font-size="17" fill="#1f6b40" font-weight="700">full batch first</text>
  <!-- Lane 2: rejected -->
  <text x="6" y="136" font-size="18" font-weight="800" fill="#64748b" font-family="Menlo,monospace">tinh_1_ngay_-1</text>
  <rect x="215" y="106" width="457" height="44" rx="8" fill="#94a3b8"/>
  <text x="234" y="134" font-size="17" font-weight="800" fill="#fff">88 returned · 10,011 keys</text>
  <rect x="758" y="110" width="114" height="36" rx="8" fill="#f1f5f9" stroke="#94a3b8" stroke-width="2"/>
  <text x="815" y="134" text-anchor="middle" font-size="16" font-weight="800" fill="#64748b">REJECTED</text>
  <text x="886" y="134" font-size="17" fill="#666">fewer results / work</text>
</svg>`;

/* SVG 6: Cấu tạo query shape của plan cache (Slide 10). */
const shapeSvg = () => `<svg viewBox="0 0 1110 144" width="1110" height="144" font-family="Arial">
  <defs><marker id="sArr" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#b85a2b"/></marker></defs>
  <rect x="4" y="8" width="372" height="56" rx="10" fill="#eef4fa" stroke="#336791" stroke-width="2"/>
  <text x="190" y="42" text-anchor="middle" font-size="16" font-weight="700" fill="#245077" font-family="Menlo,monospace">{ trangThai: 'NEW', tinh: 'Huế' }</text>
  <rect x="4" y="80" width="372" height="56" rx="10" fill="#eef4fa" stroke="#336791" stroke-width="2"/>
  <text x="190" y="114" text-anchor="middle" font-size="16" font-weight="700" fill="#245077" font-family="Menlo,monospace">{ trangThai: 'PAID', tinh: 'Huế' }</text>
  <line x1="378" y1="36" x2="418" y2="58" stroke="#b85a2b" stroke-width="3" marker-end="url(#sArr)"/>
  <line x1="378" y1="108" x2="418" y2="86" stroke="#b85a2b" stroke-width="3" marker-end="url(#sArr)"/>
  <rect x="424" y="10" width="346" height="124" rx="12" fill="#fff7ef" stroke="#e08a1e" stroke-width="2.5"/>
  <text x="597" y="42" text-anchor="middle" font-size="18" font-weight="800" fill="#b85a2b">SAME QUERY SHAPE</text>
  <text x="597" y="76" text-anchor="middle" font-size="16" fill="#404040">filter fields &amp; ops + sort + projection</text>
  <text x="597" y="108" text-anchor="middle" font-size="16" font-weight="700" fill="#c0392b">values ('NEW' / 'PAID') ignored</text>
  <line x1="772" y1="72" x2="812" y2="72" stroke="#b85a2b" stroke-width="3" marker-end="url(#sArr)"/>
  <rect x="818" y="16" width="288" height="112" rx="12" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="962" y="48" text-anchor="middle" font-size="18" font-weight="800" fill="#1f6b40">One plan cache entry</text>
  <text x="962" y="80" text-anchor="middle" font-size="16" fill="#333" font-family="Menlo,monospace">planCacheKey: 154759DC</text>
  <text x="962" y="108" text-anchor="middle" font-size="16" fill="#333" font-family="Menlo,monospace">cachedPlan: trangThai_1</text>
</svg>`;

/* SVG 7: Vòng đời trạng thái plan cache (Slide 11). */
const cacheStateSvg = () => `<svg viewBox="0 0 1110 274" width="1110" height="274" font-family="Arial">
  <defs>
    <marker id="cBlue" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#336791"/></marker>
    <marker id="cGrn" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#2f7d4f"/></marker>
    <marker id="cRed" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#c0392b"/></marker>
    <marker id="cOrg" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#b85a2b"/></marker>
  </defs>
  <!-- Missing -->
  <rect x="12" y="64" width="196" height="86" rx="12" fill="#f1f5f9" stroke="#64748b" stroke-width="2.5"/>
  <text x="110" y="100" text-anchor="middle" font-size="22" font-weight="800" fill="#475569">Missing</text>
  <text x="110" y="128" text-anchor="middle" font-size="16" fill="#64748b">no cached plan</text>
  <!-- Missing -> Inactive -->
  <line x1="212" y1="107" x2="352" y2="107" stroke="#336791" stroke-width="3.5" marker-end="url(#cBlue)"/>
  <text x="282" y="88" text-anchor="middle" font-size="16" font-weight="800" fill="#245077">1st run plans</text>
  <text x="282" y="130" text-anchor="middle" font-size="16" fill="#555">saves works</text>
  <!-- Inactive -->
  <rect x="358" y="64" width="248" height="86" rx="12" fill="#fff7ef" stroke="#e08a1e" stroke-width="2.5"/>
  <text x="482" y="100" text-anchor="middle" font-size="22" font-weight="800" fill="#b85a2b">Inactive</text>
  <text x="482" y="128" text-anchor="middle" font-size="16" fill="#555" font-family="Menlo,monospace">isActive: false</text>
  <!-- Inactive self-loop -->
  <path d="M440,152 C440,196 524,196 524,156" fill="none" stroke="#b85a2b" stroke-width="3" marker-end="url(#cOrg)"/>
  <text x="482" y="212" text-anchor="middle" font-size="16" font-weight="700" fill="#b85a2b">&gt; works (PAID): raise works</text>
  <!-- Inactive -> Active -->
  <path d="M610,84 Q730,22 848,84" fill="none" stroke="#2f7d4f" stroke-width="3.5" marker-end="url(#cGrn)"/>
  <text x="730" y="36" text-anchor="middle" font-size="16" font-weight="800" fill="#1f6b40">later run needs ≤ works</text>
  <!-- Active -> Inactive -->
  <path d="M848,132 Q730,190 610,132" fill="none" stroke="#c0392b" stroke-width="3.5" marker-end="url(#cRed)"/>
  <text x="730" y="196" text-anchor="middle" font-size="16" font-weight="800" fill="#a52a1d">exceeds works → replan</text>
  <!-- Active -->
  <rect x="854" y="64" width="244" height="86" rx="12" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="976" y="100" text-anchor="middle" font-size="22" font-weight="800" fill="#1f6b40">Active</text>
  <text x="976" y="128" text-anchor="middle" font-size="16" fill="#555">reused — no replanning</text>
  <!-- Flush banner -->
  <rect x="12" y="228" width="1086" height="40" rx="9" fill="#fdf0ee" stroke="#c0392b" stroke-width="2"/>
  <text x="555" y="254" text-anchor="middle" font-size="17" font-weight="800" fill="#a52a1d">Cleared back to Missing on:  server restart  ·  createIndex  ·  dropIndex  ·  hideIndex</text>
</svg>`;

/* SVG 8: Ba kiểu IXSCAN khác hẳn nhau (Slide 16). */
const ixscanBarsSvg = () => `<svg viewBox="0 0 1110 206" width="1110" height="206" font-family="Arial">
  <!-- Row 1: full index scan -->
  <text x="4" y="42" font-size="17" font-weight="800" fill="#a52a1d" font-family="Menlo,monospace">IXSCAN [MinKey, MaxKey]</text>
  <rect x="292" y="14" width="390" height="42" rx="8" fill="#c0392b"/>
  <text x="487" y="41" text-anchor="middle" font-size="17" font-weight="800" fill="#fff">100% of index keys walked</text>
  <text x="702" y="42" font-size="18" font-weight="800" fill="#c0392b">can be SLOWER than COLLSCAN</text>
  <!-- Row 2: partial index + fetch filter + sort -->
  <text x="4" y="108" font-size="17" font-weight="800" fill="#b85a2b" font-family="Menlo,monospace">trangThai_1 ["NEW","NEW"]</text>
  <rect x="292" y="80" width="390" height="42" rx="8" fill="#f1f5f9" stroke="#cbd5e1" stroke-width="2"/>
  <rect x="292" y="80" width="90" height="42" rx="8" fill="#e08a1e"/>
  <text x="398" y="107" font-size="16" font-weight="700" fill="#b85a2b">9,909 keys (6× docs)</text>
  <text x="702" y="108" font-size="18" font-weight="800" fill="#b85a2b">still wastes 6× reads + SORT</text>
  <!-- Row 3: compound index (Lesson 4.3) -->
  <text x="4" y="174" font-size="17" font-weight="800" fill="#1f6b40">Compound index (Lesson 4.3)</text>
  <rect x="292" y="146" width="390" height="42" rx="8" fill="#f1f5f9" stroke="#cbd5e1" stroke-width="2"/>
  <rect x="292" y="146" width="24" height="42" rx="6" fill="#2f7d4f"/>
  <text x="332" y="173" font-size="16" font-weight="700" fill="#1f6b40">1,669 keys (≈ 1 : 1 : 1)</text>
  <text x="702" y="174" font-size="18" font-weight="800" fill="#1f6b40">healthy — exact slice, no SORT</text>
</svg>`;

/* Icon nét mảnh dùng cho icards */
const icLayers = iconSvg('<polygon points="12 2 2 7 12 12 22 7 12 2"/><polyline points="2 17 12 22 22 17"/><polyline points="2 12 12 17 22 12"/>', '#336791');
const icArrowUp = iconSvg('<line x1="12" y1="19" x2="12" y2="5"/><polyline points="5 12 12 5 19 12"/>', '#2f7d4f');
const icGauge = iconSvg('<path d="M12 14l4-4"/><path d="M3.34 19a10 10 0 1 1 17.32 0"/>', '#e08a1e');
const icFlag = iconSvg('<path d="M4 15s1-1 4-1 5 2 8 2 4-1 4-1V3s-1 1-4 1-5-2-8-2-4 1-4 1z"/><line x1="4" y1="22" x2="4" y2="15"/>', '#b85a2b');
const icDb = iconSvg('<ellipse cx="12" cy="5" rx="9" ry="3"/><path d="M21 12c0 1.66-4 3-9 3s-9-1.34-9-3"/><path d="M3 5v14c0 1.66 4 3 9 3s9-1.34 9-3V5"/>', '#336791');
const icCheck = iconSvg('<path d="M9 11l3 3L22 4"/><path d="M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11"/>', '#2f7d4f');
const icPipe = iconSvg('<polyline points="16 3 21 3 21 8"/><line x1="4" y1="20" x2="21" y2="3"/><polyline points="21 16 21 21 16 21"/><line x1="15" y1="15" x2="21" y2="21"/>', '#336791');
const icHash = iconSvg('<line x1="4" y1="9" x2="20" y2="9"/><line x1="4" y1="15" x2="20" y2="15"/><line x1="10" y1="3" x2="8" y2="21"/><line x1="16" y1="3" x2="14" y2="21"/>', '#2f7d4f');
const icLock = iconSvg('<rect x="3" y="11" width="18" height="11" rx="2" ry="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/>', '#c0392b');

export const slides = lamDeck({ chuong: 'Chapter 4 — Indexes and explain', bai: '4.2' }, [
  {
    cover: true,
    t: 'Reading<br>explain("executionStats")',
    sub: 'Read any plan tree from the bottom up —<br>and see how MongoDB picks the winning index.',
  },

  {
    t: 'What you will get from this lesson',
    body: `
<p style="margin:0;font-size:21px">A real ${c('explain()')} output is ~100 lines of nested JSON. Performance engineers simply know how to read it fast:</p>
${icards([
  [icLayers, '3 verbosity levels', `${c('queryPlanner')}, ${c('executionStats')}, and ${c('allPlansExecution')} — what each runs.`],
  [icArrowUp, 'Bottom-up reading', 'Follow data upward through <b>IXSCAN → FETCH → SORT</b> like a production line.'],
  [icGauge, 'Real stage counters', 'Diagnose plans with <b>works</b>, <b>docs/nReturned</b> ratios, and blocking stages.'],
  [icFlag, 'Multi-planner race', 'See how MongoDB races candidate indexes instead of using SQL table stats.'],
  [icDb, 'Plan cache & shapes', '<b>Missing → Inactive → Active</b>, skewed values, and what flushes the cache.'],
  [icCheck, 'hint() & PR habits', 'When to force a plan, non-find explains, and a 5-step reading checklist.'],
], 3, { fs: 18 })}
${box('Setup for this lesson', `1,000,000 orders in ${c('ch4.don')} with three indexes: ${c('khach_1')}, ${c('trangThai_1')}, and ${c('tinh_1_ngay_-1')}. Support screen query: <b>“new orders from Huế, newest first”</b>.`, 'lam')}`,
  },

  {
    t: 'Everyday picture: a map app choosing a route',
    body: `
${routeMapSvg()}
${bang(['Map app', 'explain() field', 'What it measures'], [
  ['Chosen route', c('winningPlan'), 'The execution plan MongoDB picked for the query'],
  ['Greyed-out routes', c('rejectedPlans'), 'Candidate plans considered and discarded'],
  ['Streets driven through', c('totalKeysExamined'), 'Index keys walked during the scan'],
  ['Houses stopped at', c('totalDocsExamined'), 'Full documents fetched from the collection'],
  ['Deliveries made', c('nReturned'), 'Documents actually returned to your app'],
], { crit: true, co: 18 })}`,
  },

  {
    t: 'Three levels of explain() verbosity',
    body: `
${verbositySvg()}
${bang(['Verbosity', 'Runs query?', 'Safe on prod?', 'What it reveals'], [
  [c('queryPlanner'), 'No', '<span class="xanh">Yes (cheap)</span>', 'Normalised query, winning plan tree, rejected plans'],
  [c('executionStats'), 'Winner only', '<span style="color:#b85a2b;font-weight:700">With care</span>', 'Real per-stage counters: keys, docs, works, time (ms)'],
  [c('allPlansExecution'), 'Winner + trials', '<span class="do">Staging / debug</span>', 'Trial work &amp; results of every candidate plan in the race'],
], { crit: true, co: 19 })}
${box('Default mode', `Calling ${c('.explain()')} with no argument uses ${c('queryPlanner')} — it never touches data and is safe to run on production.`, 'xanh')}`,
  },

  {
    t: 'Level 1 — queryPlanner: plan without running',
    body: `
${runMongo(
`db.don.find({ trangThai: 'NEW', tinh: 'Huế' }).sort({ ngay: -1 }).explain();
// projecting namespace, parsedQuery, winningPlan, rejectedPlans.length`,
`{
  namespace: 'ch4.don',
  parsedQuery: { '$and': [ { tinh: { '$eq': 'Huế' } }, { trangThai: { '$eq': 'NEW' } } ] },
  winningPlan: {
    stage: 'SORT',
    inputStage: {
      stage: 'FETCH',  filter: { tinh: { '$eq': 'Huế' } },
      inputStage: { stage: 'IXSCAN',  indexName: 'trangThai_1',
                    indexBounds: { trangThai: [ '["NEW", "NEW"]' ] } }
    }
  },
  soKeHoachBiLoai: 1    // rejectedPlans.length
}`, { hlOut: [5, 7, 8, 9, 12] })}
${box('What to notice', `${c('parsedQuery')} shows your filter normalised to an implicit ${c('$and')} of two ${c('$eq')}. One other candidate plan was rejected (${c('soKeHoachBiLoai: 1')}).`, 'lam')}`,
  },

  {
    t: 'Read the plan tree bottom-up',
    body: two(
      bottomUpSvg(),
      cot(
        steps([
          `<b>IXSCAN</b> on ${c('trangThai_1')} with bounds ${c('["NEW", "NEW"]')}: walk only the NEW keys.`,
          `<b>FETCH</b> with ${c("filter: { tinh: { $eq: 'Huế' } }")}: load each matching doc and drop those not in Huế.`,
          `<b>SORT</b>: sort survivors by ${c('ngay')} in memory — ${c('trangThai_1')} gives no date order.`,
        ]),
        box('Filter on FETCH = not covered by index', `A ${c('filter')} inside ${c('FETCH')} means MongoDB had to fetch every document from disk/cache and test that condition one by one.`, 'do2'),
        box('Why bottom-up?', `Nested ${c('inputStage')} wraps child inside parent, so data always starts at the innermost stage and flows upward.`, 'lam'),
      ),
      'r46',
    ),
  },

  {
    t: 'Level 2 — executionStats: real counters per stage',
    body: `
${runMongo(
`db.don.find({ trangThai: 'NEW', tinh: 'Huế' }).sort({ ngay: -1 })
  .explain('executionStats').executionStats;  // totals + per-stage walk`,
`{
  nReturned: 1669,  totalKeysExamined: 9909,
  totalDocsExamined: 9909,  executionTimeMillis: 30,
  tang: [
    { stage: 'SORT',   nReturned: 1669, works: 11580 },
    { stage: 'FETCH',  nReturned: 1669, works: 9910, docsExamined: 9909 },
    { stage: 'IXSCAN', nReturned: 9909, works: 9910, keysExamined: 9909 }
  ]
}`, { hlOut: [2, 3, 5, 6, 7] })}
${two(
  box('What is works?', `The number of small work units each stage performed — lets you compare effort across stages and candidate plans.`, 'lam'),
  box('Why SORT did 11,580 works', `${c('SORT')} is a <b>blocking stage</b>: it must consume every input document before returning even one result.`, 'do2'),
)}`,
  },

  {
    t: 'Tracing the funnel & diagnosing the plan',
    body: `
${funnelSvg()}
${two(
  box('Two red flags in this plan', `<b>1)</b> ${c('totalDocsExamined / nReturned')} = 9,909 / 1,669 ≈ <b class="do">6</b>: reads 6 docs per 1 returned (status indexed, province not).<br><b>2)</b> An in-memory <b>SORT</b> stage.`, 'do2'),
  box('Healthy target (Lesson 4.3)', `For a selective query, aim for <b>keys ≈ docs ≈ nReturned (≈ 1 : 1 : 1)</b> and <b>no SORT stage</b> — one compound index on status, province, and date.`, 'xanh'),
)}`,
  },

  {
    t: 'Level 3 — allPlansExecution: the candidate race',
    body: `
${runMongo(
`db.don.find({ trangThai: 'NEW', tinh: 'Huế' }).sort({ ngay: -1 })
  .explain('allPlansExecution');  // executionStats.allPlansExecution`,
`[
  { index: 'trangThai_1',    nReturned: 101, keys: 9909,  docs: 9909,  works: 10011 },
  { index: 'tinh_1_ngay_-1', nReturned: 88,  keys: 10011, docs: 10011, works: 10011 }
]`, { hlOut: [2] })}
${raceSvg()}
${box('Trial cost warning', `MongoDB has no SQL-style table stats — the classic <b>multi-planner</b> races every candidate interleaved. In the worst case each overlapping index does real trial work before one wins.`, 'do2')}`,
  },

  {
    t: 'Plan cache: remembered by query shape',
    body: `
${shapeSvg()}
${runMongo(
`// Run query 3 times normally (2× NEW, 1× PAID), then inspect cache:
db.don.aggregate([{ $planCacheStats: {} }, { $project: { … } }]).toArray();`,
`[{
  queryHash: 'F4F9ACC9',     planCacheKey: '154759DC',
  isActive: false,           works: Long('904'),
  cachedPlan: 'trangThai_1', soKeHoach: 2
}]`, { hlOut: [2, 3, 4] })}
${box('Experiment gotcha: explain() ignores the plan cache', `${c('explain()')} never reads from or writes to the plan cache — that is why the demo ran real queries first before calling ${c('$planCacheStats')}.`, 'lam')}`,
  },

  {
    t: 'Plan cache states & when it flushes',
    body: `
${cacheStateSvg()}
${two(
  box('Why our entry stayed isActive: false', `The <b>PAID</b> run returned far more orders than <b>NEW</b> — it needed more work than the placeholder recorded, so it left the entry <b>Inactive</b> and raised its work value.`, ''),
  box('When the cache resets', `Lost on <b>restart</b> and cleared for the collection on any index DDL — ${c('createIndex')}, ${c('dropIndex')}, or even ${c('hideIndex')}.`, 'lam'),
)}`,
  },

  {
    t: 'Same shape, different values, different best plan',
    body: `
${runMongo(
`// Same query shape: find({ trangThai: <val>, tinh: 'Huế' }).sort({ ngay: -1 })
[ f(NEW_query), f(DELIVERED_query) ]`,
`[ { keHoach: 'SORT ← FETCH ← IXSCAN', index: 'trangThai_1',
    n: 1669,  keys: 9909,   docs: 9909,   ms: 31 },
  { keHoach: 'FETCH ← IXSCAN',        index: 'tinh_1_ngay_-1',
    n: 92095, keys: 167223, docs: 167223, ms: 308 } ]`, { hlOut: [1, 3] })}
${bang(['Value (share)', 'Winning index', 'Keys / time', 'Why the planner switched'], [
  [`${c("'NEW'")} (1%)`, c('trangThai_1'), '9,909 · 31 ms', 'Status is highly selective — only 1% of orders are NEW'],
  [`${c("'DELIVERED'")} (55%)`, c('tinh_1_ngay_-1'), '167,223 · 308 ms', `${c('trangThai_1')} would scan ~550,000 keys!`],
], { crit: true, co: 18 })}
${box('Plan cache skew — and the real fix', `A plan cached for a rare value can hurt a common one (or vice versa). MongoDB demotes slow active entries back to <b>Inactive</b>, but the real fix is a <b>compound index</b> good for every value (Lesson 4.3).`, 'xanh')}`,
  },

  {
    t: 'hint(): compare plans, never a permanent fix',
    body: `
${runMongo(
`db.don.find({ trangThai: 'NEW', tinh: 'Huế' }).sort({ ngay: -1 })
  .hint('tinh_1_ngay_-1').explain('executionStats');`,
`{
  keHoach: 'FETCH ← IXSCAN',  index: 'tinh_1_ngay_-1',
  n: 1669,  keys: 167223,  docs: 167223,  ms: 292
}`, { hlOut: [3] })}
<p style="margin:0;font-size:21px">Forcing the losing index on <b>NEW</b> cost <span class="do">167,223 keys (292 ms)</span> instead of <span class="xanh">9,909 keys (31 ms)</span> — the planner was right.</p>
${vsd(
  `<ul style="font-size:19px;margin:0"><li>Hardcoding ${c('hint()')} in application code</li><li>Rename or drop that index ⇒ <b>every request fails with an error</b></li><li>Keeps forcing yesterday’s plan after data changes</li></ul>`,
  `<ul style="font-size:19px;margin:0"><li>Measuring tool while tuning: “what would index B do?”</li><li>Short-term <b>emergency brake</b> during an incident</li><li>Follow up by creating the right index, then remove the hint</li></ul>`,
  '✗ Wrong — permanent fix in app code',
  '✓ Right — measure & emergency brake',
)}`,
  },

  {
    t: 'Beyond find(): aggregate, count, update & delete',
    body: `
${runMongo(
`db.don.explain('executionStats').aggregate([
  { $match: { khach: 'KH01234' } },
  { $group: { _id: '$trangThai', n: { $sum: 1 } } }
]);  // winningPlan indexName`,
`{ planSummary: 'khach_1' }`, { hlOut: [1] })}
${icards([
  [icPipe, 'aggregate() pushdown', `${c('$match')} and ${c('$sort')} at the <b>start</b> of a pipeline use indexes just like ${c('find()')} (Chapter 5).`],
  [icHash, 'count & distinct', `Check ${c('count')} and ${c('distinct')} plans too — verify they hit an index instead of scanning.`],
  [icLock, 'update & delete', `${c('updateOne')}, ${c('updateMany')}, and ${c('deleteMany')} all support ${c("explain('executionStats')")}.`],
], 3, { fs: 18 })}
${box('Why unindexed writes hurt more than reads', `An ${c('update')} or ${c('delete')} without an index is a <b>COLLSCAN</b> that also takes <b>write locks</b> on every match — far worse than a slow read.`, 'do2')}`,
  },

  {
    t: 'The 5-step explain reading checklist',
    body: `
<p style="margin:0;font-size:21px">Run through these five checks from the innermost stage outward before approving any query:</p>
${bang(['Step', 'What to inspect', 'Red flag → Action'], [
  ['1 · Bottom stage', `${c('COLLSCAN')} or ${c('IXSCAN')}? Index &amp; bounds?`, `${c('[MinKey, MaxKey]')} = full index scan`],
  ['2 · FETCH filter', `Any ${c('filter')} on a ${c('FETCH')} stage?`, 'Not covered by index → compound index'],
  ['3 · SORT stage', `In-memory ${c('SORT')} (blocking, 100 MB)?`, 'Add an index matching the sort order'],
  ['4 · Ratios', `${c('keys : docs : nReturned')} ratios`, 'Aim for <b>≈ 1 : 1 : 1</b> on selective queries'],
  ['5 · rejectedPlans', 'Which candidate indexes competed?', 'Overlapping indexes cost trial work'],
], { crit: true, co: 19 })}
${two(
  box('Common plan stages', `${c('COLLSCAN')} · ${c('IXSCAN')} · ${c('FETCH')} · ${c('SORT')} · ${c('LIMIT')} · ${c('PROJECTION_*')} · ${c('SORT_MERGE')} · ${c('COUNT_SCAN')}<br><span style="font-size:18px;color:#555">Each stage wraps its child via ${c('inputStage')} — read bottom-up.</span>`, 'xanh'),
  box('🔁 Coming from PostgreSQL?', `Read ${c('EXPLAIN ANALYZE')} the same way (<b>bottom-up</b>, actual rows per node). The difference: PostgreSQL <b>estimates</b> with table stats; MongoDB <b>races</b> candidate plans.`, 'lam'),
)}`,
  },

  {
    t: 'Trap: “It says IXSCAN, so it is fine”',
    body: `
${ixscanBarsSvg()}
${vsd(
  `<ul style="font-size:19px;margin:0"><li>Seeing ${c('IXSCAN')} and stopping there</li><li>Our first explain used ${c('IXSCAN')} yet read <b>6 docs per 1 returned</b> and did an in-memory <b>SORT</b></li><li>An ${c('IXSCAN')} with bounds ${c('[MinKey, MaxKey]')} walks the whole index — can be <b>slower than COLLSCAN</b></li></ul>`,
  `<ul style="font-size:19px;margin:0"><li>Always check ${c('indexBounds')}, ${c('FETCH')} filters, and any ${c('SORT')} stage</li><li>Compare ${c('totalKeysExamined')}, ${c('totalDocsExamined')}, and ${c('nReturned')}</li><li>Test with both rare and common parameter values</li></ul>`,
  '✗ Wrong — trust the stage name alone',
  '✓ Right — inspect bounds, stages & ratios',
)}`,
  },

  {
    t: 'At work & in interviews',
    body: two(
      cot(
        box('💼 Explain in a pull request', `Include the query, index, and 3 counters on realistic data in the PR description — catch <b>COLLSCAN</b> before production (cheaper than Lesson 4.6 slow logs).`, 'lam'),
        js(`// Node.js driver
collection.find(filter)
  .explain('executionStats');`, { sm: true }),
        java(`// Spring Data MongoDB
mongoTemplate.getCollection("don")
  .find(filter).explain();`, { sm: true }),
        box('Done when…', `You can take any explain output and say in <b>one sentence</b> what is wrong — or that nothing is.`, 'xanh'),
      ),
      cot(
        `<div class="tcap" style="font-size:20px;margin:0">🎤 What an interviewer will ask</div>`,
        bang(['Question', 'Strong concise answer'], [
          ['Read a plan?', 'Bottom-up: access stage &amp; bounds, FETCH filters, SORT, keys/docs vs nReturned.'],
          ['Pick between 2 indexes?', 'Multi-planner races candidates in a short trial; most results per work wins; cached by shape.'],
          ['What is a query shape?', 'Filter fields/ops + sort + projection (no values); same shape ⇒ same cache entry.'],
          ['When use hint()?', 'To compare plans while tuning or as a temporary emergency brake — never permanent.'],
        ], { crit: true, co: 18 }),
      ),
    ),
  },

  {
    t: 'Practice: diagnose three plans',
    body: `
${steps([
  `Run ${c("db.don.find({ khach: 'KH00077', trangThai: 'PAID' })")} with our 3 indexes: which index wins, is there a ${c('FETCH')} filter, and what are the 3 counters?`,
  `Run ${c("db.don.find({ tinh: 'Huế' }).sort({ ngay: -1 }).limit(5).explain('executionStats')")}. Is there a ${c('SORT')} stage? Why not?`,
  `Run NEW/Huế twice normally, check ${c('$planCacheStats')}, then run ${c("db.don.hideIndex('trangThai_1')")} and check again. What happened and why? (Unhide afterwards.)`,
])}
${box('Suggested answers', `<p style="margin:0;font-size:19px;line-height:1.42"><b>1)</b> ${c('khach_1')} wins: <b>17 keys</b>, <b>17 docs</b> (${c('FETCH')} filters ${c("trangThai: 'PAID'")}), <b>4 returned</b> — customer id is far more selective, so checking 17 docs is fine.<br><b>2)</b> No ${c('SORT')}: ${c('tinh_1_ngay_-1')} is already sorted by date inside each province → ${c('LIMIT ← FETCH ← IXSCAN')} stops after 5 keys.<br><b>3)</b> The entry disappears: ${c('hideIndex')} is a DDL event and flushes the collection’s plan cache; after ${c('unhideIndex')}, queries replan.</p>`, 'xanh')}`,
  },

  {
    t: 'Check yourself',
    to: true,
    giua: true,
    body: `
<ol>
<li>Why is ${c('explain()')} (default) safe on production, while ${c("explain('executionStats')")} needs care?</li>
<li>What does a ${c('filter')} on a ${c('FETCH')} stage tell you, and why is ${c('SORT')} called a <b>blocking stage</b>?</li>
<li>Why did ${c('NEW/Huế')} and ${c('DELIVERED/Huế')} share one query shape yet prefer two different indexes?</li>
</ol>
${box('Answers', `<p style="margin:0;font-size:21px;line-height:1.38"><b>1)</b> ${c('queryPlanner')} only plans without running; ${c('executionStats')} actually executes the query. <b>2)</b> The filter wasn’t covered by the index (checked doc by doc); ${c('SORT')} must consume all input before emitting results (100 MB cap). <b>3)</b> Shape strips values — ${c('NEW')} is 1% (status index wins) while ${c('DELIVERED')} is 55% (province index wins).</p>`, 'xanh')}`,
  },

  {
    t: 'Summary',
    to: true,
    giua: true,
    body: `
<ul>
<li>Read <b>bottom-up</b>: ${c('IXSCAN')} (9,909) → ${c('FETCH')} filter → 1,669 → ${c('SORT')}</li>
<li>Diagnose with <b>ratios</b> (${c('docs/nReturned ≈ 6')}), ${c('FETCH')} filters, and ${c('SORT')}</li>
<li><b>Multi-planner</b> races candidates; winner cached per <b>query shape</b></li>
<li>${c('explain()')} <b>ignores</b> cache; restarts &amp; index DDL flush it</li>
<li>Use ${c('hint()')} to <b>compare</b> or as an emergency brake, never permanently</li>
</ul>
${box('Next: Lesson 4.3 — Compound indexes & ESR', `Build one compound index that works for both ${c('NEW')} and ${c('DELIVERED')}, reaches ≈ <b>1 : 1 : 1</b>, and removes the in-memory ${c('SORT')}.`, 'lam')}`,
  },
]);
