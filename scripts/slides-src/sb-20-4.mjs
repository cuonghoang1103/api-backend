/**
 * sb-20-4 — Spring Boot · Chapter 20 · Lesson 20.4 "MongoDB next to PostgreSQL in one app" (slide EN, kiểu FU).
 * Nguồn: ngu-canh/bai-web.html (Chapter 20 · Spring Data MongoDB · 20.4).
 * Toàn bộ mã Java và output terminal lấy từ bài web (chạy thật với Spring Boot, PostgreSQL, MongoDB 7, Testcontainers).
 */
import { lamDeck, java, term, bang, two, box, steps, cards, icards, iconSvg, flow, vsd, c } from './_sb-chung.mjs';

export const deck = {
  key: 'sb-20-4',
  code: 'SB 20.4',
  title: 'MongoDB next to PostgreSQL in one app',
  sub: 'Post-commit async audit · failure isolation · health probes · pinned Testcontainers',
};

/* SVG 1 (Slide 3): Ẩn dụ đời thường — thủ quỹ (sổ chính) và thư ký (nhật ký hoạt động). */
const svgLedgerDiary = () => `<svg viewBox="0 0 1110 295" width="1110" height="295" font-family="Arial">
  <defs>
    <marker id="mAmb" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto">
      <path d="M0,0 L10,5 L0,10 z" fill="#e08a1e"/>
    </marker>
  </defs>
  <!-- Left: Treasurer + Official Ledger -->
  <rect x="10" y="12" width="340" height="206" rx="14" fill="#eef4fa" stroke="#336791" stroke-width="3"/>
  <g transform="translate(154,24)" fill="none" stroke="#336791" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round">
    <path d="M4,6 h16 a4,4 0 0 1 4,4 v34 a3,3 0 0 0 -3,-3 h-17 z"/>
    <path d="M44,6 h-16 a4,4 0 0 0 -4,4 v34 a3,3 0 0 1 3,-3 h17 z"/>
    <line x1="9" y1="16" x2="18" y2="16"/><line x1="9" y1="24" x2="18" y2="24"/>
    <line x1="30" y1="16" x2="39" y2="16"/><line x1="30" y1="24" x2="39" y2="24"/>
  </g>
  <text x="180" y="108" text-anchor="middle" font-size="24" font-weight="800" fill="#245077">Club Treasurer</text>
  <text x="180" y="138" text-anchor="middle" font-size="19" font-weight="700" fill="#336791">Official Ledger = PostgreSQL</text>
  <text x="180" y="168" text-anchor="middle" font-size="17" fill="#555">rules, constraints, signed entry</text>
  <rect x="76" y="182" width="208" height="26" rx="13" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="1.5"/>
  <text x="180" y="200" text-anchor="middle" font-size="16" font-weight="700" fill="#1f6b40">Signed = SQL COMMIT</text>

  <!-- Middle: Message passed after signing -->
  <line x1="354" y1="86" x2="404" y2="86" stroke="#e08a1e" stroke-width="3.5"/>
  <rect x="408" y="34" width="294" height="100" rx="12" fill="#fff7ef" stroke="#e08a1e" stroke-width="2.5"/>
  <text x="555" y="70" text-anchor="middle" font-size="18" font-weight="800" fill="#b85a2b">Note sent AFTER signing</text>
  <text x="555" y="98" text-anchor="middle" font-size="16" fill="#555">two desks, no shared signature</text>
  <text x="555" y="122" text-anchor="middle" font-size="16" fill="#777">cannot lock both books at once</text>
  <line x1="704" y1="86" x2="752" y2="86" stroke="#e08a1e" stroke-width="3.5" marker-end="url(#mAmb)"/>

  <text x="555" y="168" text-anchor="middle" font-size="16" font-weight="700" fill="#a52a1d">✗ Cancelled early → no note sent</text>
  <text x="555" y="196" text-anchor="middle" font-size="16" font-weight="700" fill="#b85a2b">⚠ Secretary sick → diary has a gap</text>

  <!-- Right: Secretary + Activity Diary -->
  <rect x="760" y="12" width="340" height="206" rx="14" fill="#fffaf5" stroke="#e08a1e" stroke-width="3"/>
  <g transform="translate(906,24)" fill="none" stroke="#b85a2b" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round">
    <rect x="8" y="6" width="32" height="38" rx="4"/>
    <line x1="4" y1="14" x2="12" y2="14"/><line x1="4" y1="24" x2="12" y2="24"/><line x1="4" y1="34" x2="12" y2="34"/>
    <line x1="17" y1="16" x2="33" y2="16"/><line x1="17" y1="24" x2="33" y2="24"/><line x1="17" y1="32" x2="28" y2="32"/>
  </g>
  <text x="930" y="108" text-anchor="middle" font-size="24" font-weight="800" fill="#b85a2b">Club Secretary</text>
  <text x="930" y="138" text-anchor="middle" font-size="19" font-weight="700" fill="#e08a1e">Activity Diary = MongoDB</text>
  <text x="930" y="168" text-anchor="middle" font-size="17" fill="#555">flexible notes, append-only log</text>
  <rect x="820" y="182" width="220" height="26" rx="13" fill="#fff7ef" stroke="#e08a1e" stroke-width="1.5"/>
  <text x="930" y="200" text-anchor="middle" font-size="16" font-weight="700" fill="#b85a2b">Can fail independently</text>

  <!-- Bottom takeaway bar -->
  <rect x="10" y="236" width="1090" height="48" rx="10" fill="#f7f4ef" stroke="#d8cfc2" stroke-width="2"/>
  <text x="555" y="266" text-anchor="middle" font-size="17" font-weight="700" fill="#404040">Official ledger = strict truth (PostgreSQL) · Activity diary = flexible trail (MongoDB) · No shared lock</text>
</svg>`;

/* SVG 2 (Slide 4): Kiến trúc hai CSDL và ranh giới không có giao dịch chung. */
const svgDualStore = () => `<svg viewBox="0 0 1110 245" width="1110" height="245" font-family="Arial">
  <defs>
    <marker id="mBlu" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto">
      <path d="M0,0 L10,5 L0,10 z" fill="#336791"/>
    </marker>
    <marker id="mGrn" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto">
      <path d="M0,0 L10,5 L0,10 z" fill="#2f7d4f"/>
    </marker>
  </defs>
  <rect x="10" y="54" width="260" height="136" rx="14" fill="#fff7ef" stroke="#e08a1e" stroke-width="3"/>
  <text x="140" y="96" text-anchor="middle" font-size="22" font-weight="800" fill="#b85a2b">GearLoan App</text>
  <text x="140" y="130" text-anchor="middle" font-size="17" font-family="Menlo,monospace" fill="#333">LoanService</text>
  <text x="140" y="160" text-anchor="middle" font-size="17" font-family="Menlo,monospace" fill="#333">LoanAuditListener</text>

  <!-- Arrow 1: PG -->
  <line x1="274" y1="98" x2="444" y2="62" stroke="#336791" stroke-width="3.5" marker-end="url(#mBlu)"/>
  <text x="355" y="64" text-anchor="middle" font-size="16" font-weight="800" fill="#245077">1. SQL TX</text>

  <!-- Arrow 2: Mongo -->
  <line x1="274" y1="148" x2="444" y2="184" stroke="#2f7d4f" stroke-width="3.5" stroke-dasharray="7 5" marker-end="url(#mGrn)"/>
  <text x="355" y="198" text-anchor="middle" font-size="16" font-weight="800" fill="#1f6b40">2. @Async</text>

  <!-- PG box -->
  <rect x="452" y="10" width="648" height="94" rx="12" fill="#eef4fa" stroke="#336791" stroke-width="3"/>
  <text x="476" y="46" font-size="21" font-weight="800" fill="#245077">PostgreSQL — Primary Store (JPA)</text>
  <text x="476" y="80" font-size="17" fill="#555">loans, gear, members · foreign keys · strict ACID transactions</text>

  <!-- Red boundary -->
  <line x1="452" y1="122" x2="1100" y2="122" stroke="#c0392b" stroke-width="2.5" stroke-dasharray="8 6"/>
  <rect x="630" y="107" width="290" height="30" rx="15" fill="#fdf0ee" stroke="#c0392b" stroke-width="2"/>
  <text x="775" y="128" text-anchor="middle" font-size="16" font-weight="800" fill="#c0392b">NO SHARED TRANSACTION</text>

  <!-- Mongo box -->
  <rect x="452" y="140" width="648" height="94" rx="12" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="3"/>
  <text x="476" y="176" font-size="21" font-weight="800" fill="#1f6b40">MongoDB — Secondary Store (Audit Trail)</text>
  <text x="476" y="210" font-size="17" fill="#555">loan_events · flexible payload per event · append-only</text>
</svg>`;

/* SVG 3 (Slide 6): Dòng thời gian luồng HTTP vs luồng async (commit vs rollback). */
const svgThreadTimeline = () => `<svg viewBox="0 0 1110 270" width="1110" height="270" font-family="Arial">
  <defs>
    <marker id="mBrn" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto">
      <path d="M0,0 L10,5 L0,10 z" fill="#b85a2b"/>
    </marker>
    <marker id="mG2" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto">
      <path d="M0,0 L10,5 L0,10 z" fill="#2f7d4f"/>
    </marker>
  </defs>
  <!-- Lane 1: HTTP thread -->
  <rect x="10" y="54" width="146" height="52" rx="10" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <text x="83" y="86" text-anchor="middle" font-size="18" font-weight="800" font-family="Menlo,monospace" fill="#245077">http-nio</text>

  <rect x="180" y="54" width="136" height="52" rx="10" fill="#fff" stroke="#336791" stroke-width="2.5"/>
  <text x="248" y="86" text-anchor="middle" font-size="17" font-weight="700" fill="#245077">BEGIN TX</text>

  <line x1="316" y1="80" x2="342" y2="80" stroke="#b85a2b" stroke-width="3" marker-end="url(#mBrn)"/>

  <rect x="346" y="54" width="184" height="52" rx="10" fill="#fff" stroke="#336791" stroke-width="2.5"/>
  <text x="438" y="86" text-anchor="middle" font-size="17" font-weight="700" fill="#245077">INSERT loan (PG)</text>

  <line x1="530" y1="80" x2="556" y2="80" stroke="#b85a2b" stroke-width="3" marker-end="url(#mBrn)"/>

  <rect x="560" y="54" width="168" height="52" rx="10" fill="#fff7ef" stroke="#e08a1e" stroke-width="2.5"/>
  <text x="644" y="86" text-anchor="middle" font-size="17" font-weight="800" font-family="Menlo,monospace" fill="#b85a2b">publishEvent</text>
  <text x="644" y="38" text-anchor="middle" font-size="16" fill="#777">held until commit</text>

  <line x1="728" y1="80" x2="754" y2="80" stroke="#b85a2b" stroke-width="3" marker-end="url(#mBrn)"/>

  <rect x="758" y="54" width="146" height="52" rx="10" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="3"/>
  <text x="831" y="86" text-anchor="middle" font-size="18" font-weight="800" fill="#1f6b40">COMMIT ✓</text>

  <line x1="904" y1="80" x2="930" y2="80" stroke="#2f7d4f" stroke-width="3" marker-end="url(#mG2)"/>

  <rect x="934" y="54" width="166" height="52" rx="10" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="1017" y="86" text-anchor="middle" font-size="18" font-weight="800" fill="#1f6b40">HTTP 201 ✓</text>

  <!-- Vertical trigger from COMMIT to task-1 -->
  <line x1="831" y1="108" x2="831" y2="178" stroke="#2f7d4f" stroke-width="3" stroke-dasharray="6 5" marker-end="url(#mG2)"/>
  <text x="845" y="150" font-size="16" font-weight="800" fill="#b85a2b">AFTER_COMMIT → @Async</text>

  <!-- Lane 2: Async thread -->
  <rect x="10" y="184" width="146" height="52" rx="10" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="83" y="216" text-anchor="middle" font-size="18" font-weight="800" font-family="Menlo,monospace" fill="#1f6b40">task-1</text>

  <rect x="180" y="184" width="490" height="52" rx="10" fill="#fdf0ee" stroke="#c0392b" stroke-width="2" stroke-dasharray="7 5"/>
  <text x="425" y="216" text-anchor="middle" font-size="17" font-weight="700" fill="#a52a1d">If SQL rolls back (409) → listener never runs</text>

  <rect x="700" y="184" width="400" height="52" rx="10" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="3"/>
  <text x="900" y="216" text-anchor="middle" font-size="17" font-weight="800" fill="#1f6b40">LoanAuditListener.on() → MongoDB</text>
</svg>`;

/* SVG 4 (Slide 9): Lệch dữ liệu giữa PostgreSQL và MongoDB sau khi mất sự kiện loan 2. */
const svgDrift = () => `<svg viewBox="0 0 1110 210" width="1110" height="210" font-family="Arial">
  <defs>
    <marker id="mG3" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto">
      <path d="M0,0 L10,5 L0,10 z" fill="#2f7d4f"/>
    </marker>
    <marker id="mRed" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto">
      <path d="M0,0 L10,5 L0,10 z" fill="#c0392b"/>
    </marker>
  </defs>
  <!-- PostgreSQL table -->
  <rect x="10" y="8" width="445" height="194" rx="12" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <text x="232" y="40" text-anchor="middle" font-size="20" font-weight="800" fill="#245077">PostgreSQL · loan</text>
  <rect x="30" y="56" width="405" height="54" rx="8" fill="#fff" stroke="#336791" stroke-width="2"/>
  <text x="232" y="89" text-anchor="middle" font-size="18" font-family="Menlo,monospace" fill="#333">id=1 | gear=2 | member=1</text>
  <rect x="30" y="126" width="405" height="54" rx="8" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="232" y="159" text-anchor="middle" font-size="18" font-weight="700" font-family="Menlo,monospace" fill="#1f6b40">id=2 | gear=4 | member=1</text>

  <!-- Middle arrows -->
  <line x1="460" y1="83" x2="646" y2="83" stroke="#2f7d4f" stroke-width="3" marker-end="url(#mG3)"/>
  <text x="553" y="72" text-anchor="middle" font-size="16" font-weight="800" fill="#1f6b40">saved on task-1 ✓</text>

  <line x1="460" y1="153" x2="646" y2="153" stroke="#c0392b" stroke-width="3" stroke-dasharray="7 5" marker-end="url(#mRed)"/>
  <text x="553" y="142" text-anchor="middle" font-size="16" font-weight="800" fill="#c0392b">30s timeout ✗</text>
  <text x="553" y="176" text-anchor="middle" font-size="16" fill="#a52a1d">no retry · dropped</text>

  <!-- MongoDB collection -->
  <rect x="655" y="8" width="445" height="194" rx="12" fill="#fffaf5" stroke="#e08a1e" stroke-width="2.5"/>
  <text x="877" y="40" text-anchor="middle" font-size="20" font-weight="800" fill="#b85a2b">MongoDB · loan_events</text>
  <rect x="675" y="56" width="405" height="54" rx="8" fill="#fff" stroke="#2f7d4f" stroke-width="2"/>
  <text x="877" y="89" text-anchor="middle" font-size="17" font-family="Menlo,monospace" fill="#333">{ type: 'LOAN_CREATED', loanId: 1 }</text>
  <rect x="675" y="126" width="405" height="54" rx="8" fill="#fdf0ee" stroke="#c0392b" stroke-width="2.5" stroke-dasharray="7 5"/>
  <text x="877" y="159" text-anchor="middle" font-size="18" font-weight="800" fill="#c0392b">loanId: 2 — GONE FOR GOOD</text>
</svg>`;

/* SVG 5 (Slide 10): Probe routing — bẫy 503 của /actuator/health vs /readiness. */
const svgProbes = () => `<svg viewBox="0 0 1110 240" width="1110" height="240" font-family="Arial">
  <defs>
    <marker id="mR2" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto">
      <path d="M0,0 L10,5 L0,10 z" fill="#c0392b"/>
    </marker>
    <marker id="mG4" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto">
      <path d="M0,0 L10,5 L0,10 z" fill="#2f7d4f"/>
    </marker>
  </defs>
  <rect x="10" y="68" width="218" height="104" rx="12" fill="#eef4fa" stroke="#336791" stroke-width="3"/>
  <text x="119" y="110" text-anchor="middle" font-size="20" font-weight="800" fill="#245077">Load Balancer</text>
  <text x="119" y="142" text-anchor="middle" font-size="17" fill="#555">K8s / Docker probe</text>

  <!-- Bad path -->
  <line x1="232" y1="98" x2="314" y2="60" stroke="#c0392b" stroke-width="3" marker-end="url(#mR2)"/>
  <rect x="320" y="12" width="430" height="92" rx="12" fill="#fdf0ee" stroke="#c0392b" stroke-width="2.5"/>
  <text x="535" y="48" text-anchor="middle" font-size="18" font-weight="800" font-family="Menlo,monospace" fill="#a52a1d">✗ GET /actuator/health</text>
  <text x="535" y="80" text-anchor="middle" font-size="16" fill="#555">db UP + mongo DOWN → overall 503 DOWN</text>
  <line x1="752" y1="58" x2="808" y2="58" stroke="#c0392b" stroke-width="3" marker-end="url(#mR2)"/>
  <rect x="814" y="12" width="286" height="92" rx="12" fill="#fdf0ee" stroke="#c0392b" stroke-width="2.5"/>
  <text x="957" y="48" text-anchor="middle" font-size="19" font-weight="800" fill="#c0392b">API pulled offline!</text>
  <text x="957" y="80" text-anchor="middle" font-size="16" fill="#555">even though loans still work</text>

  <!-- Good path -->
  <line x1="232" y1="142" x2="314" y2="180" stroke="#2f7d4f" stroke-width="3" marker-end="url(#mG4)"/>
  <rect x="320" y="136" width="430" height="92" rx="12" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="535" y="172" text-anchor="middle" font-size="17" font-weight="800" font-family="Menlo,monospace" fill="#1f6b40">✓ GET /actuator/health/readiness</text>
  <text x="535" y="204" text-anchor="middle" font-size="16" fill="#555">checks readinessState + db only → 200 UP</text>
  <line x1="752" y1="182" x2="808" y2="182" stroke="#2f7d4f" stroke-width="3" marker-end="url(#mG4)"/>
  <rect x="814" y="136" width="286" height="92" rx="12" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="957" y="172" text-anchor="middle" font-size="19" font-weight="800" fill="#1f6b40">Traffic keeps flowing</text>
  <text x="957" y="204" text-anchor="middle" font-size="16" fill="#555">MongoDB outage stays isolated</text>
</svg>`;

/* SVG 6 (Slide 12): Mẫu Transactional Outbox bảo đảm không mất sự kiện. */
const svgOutbox = () => `<svg viewBox="0 0 1110 295" width="1110" height="295" font-family="Arial">
  <defs>
    <marker id="mB2" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto">
      <path d="M0,0 L10,5 L0,10 z" fill="#336791"/>
    </marker>
    <marker id="mA2" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto">
      <path d="M0,0 L10,5 L0,10 z" fill="#b85a2b"/>
    </marker>
  </defs>
  <!-- LoanService -->
  <rect x="10" y="68" width="190" height="120" rx="12" fill="#fff7ef" stroke="#e08a1e" stroke-width="3"/>
  <text x="105" y="108" text-anchor="middle" font-size="20" font-weight="800" fill="#b85a2b">LoanService</text>
  <text x="105" y="138" text-anchor="middle" font-size="17" fill="#555">POST /api/loans</text>
  <text x="105" y="166" text-anchor="middle" font-size="17" font-weight="700" fill="#1f6b40">returns 201</text>

  <line x1="202" y1="128" x2="254" y2="128" stroke="#336791" stroke-width="3.5" marker-end="url(#mB2)"/>
  <text x="228" y="116" text-anchor="middle" font-size="16" font-weight="800" fill="#245077">TX</text>

  <!-- Single PostgreSQL TX container -->
  <rect x="260" y="14" width="320" height="218" rx="14" fill="#eef4fa" stroke="#336791" stroke-width="3"/>
  <text x="420" y="46" text-anchor="middle" font-size="18" font-weight="800" fill="#245077">ONE PostgreSQL Transaction</text>
  <rect x="284" y="64" width="272" height="66" rx="10" fill="#fff" stroke="#336791" stroke-width="2"/>
  <text x="420" y="92" text-anchor="middle" font-size="19" font-weight="800" fill="#245077">loan table</text>
  <text x="420" y="116" text-anchor="middle" font-size="16" font-family="Menlo,monospace" fill="#555">INSERT loan row</text>
  <rect x="284" y="146" width="272" height="66" rx="10" fill="#fff3c4" stroke="#e08a1e" stroke-width="2.5"/>
  <text x="420" y="174" text-anchor="middle" font-size="19" font-weight="800" fill="#b85a2b">outbox table</text>
  <text x="420" y="198" text-anchor="middle" font-size="16" font-family="Menlo,monospace" fill="#555">INSERT LoanCreated row</text>

  <!-- Relay job -->
  <line x1="560" y1="179" x2="634" y2="179" stroke="#b85a2b" stroke-width="3.5" marker-end="url(#mA2)"/>
  <text x="597" y="167" text-anchor="middle" font-size="16" font-weight="700" fill="#b85a2b">poll</text>

  <rect x="640" y="114" width="198" height="114" rx="12" fill="#fffaf5" stroke="#b85a2b" stroke-width="3"/>
  <text x="739" y="152" text-anchor="middle" font-size="20" font-weight="800" fill="#b85a2b">Relay Job</text>
  <text x="739" y="182" text-anchor="middle" font-size="17" fill="#555">reads unsent rows</text>
  <text x="739" y="208" text-anchor="middle" font-size="17" font-weight="700" fill="#1f6b40">retries on failure</text>

  <!-- Retry loop -->
  <path d="M708,112 C708,68 770,68 770,112" fill="none" stroke="#b85a2b" stroke-width="2.5" stroke-dasharray="5 4" marker-end="url(#mA2)"/>
  <text x="739" y="60" text-anchor="middle" font-size="16" font-weight="800" fill="#b85a2b">retry until UP</text>

  <!-- MongoDB -->
  <line x1="840" y1="171" x2="894" y2="171" stroke="#b85a2b" stroke-width="3.5" marker-end="url(#mA2)"/>
  <rect x="900" y="114" width="200" height="114" rx="12" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="3"/>
  <text x="1000" y="152" text-anchor="middle" font-size="20" font-weight="800" fill="#1f6b40">MongoDB</text>
  <text x="1000" y="182" text-anchor="middle" font-size="17" font-family="Menlo,monospace" fill="#333">loan_events</text>
  <text x="1000" y="208" text-anchor="middle" font-size="16" fill="#555">idempotent write</text>

  <!-- Bottom note -->
  <rect x="10" y="246" width="1090" height="40" rx="10" fill="#f1f9f4" stroke="#9fd0b2" stroke-width="2"/>
  <text x="555" y="272" text-anchor="middle" font-size="17" font-weight="700" fill="#1f6b40">Both rows commit or roll back atomically — MongoDB can stay down for hours without losing loan 2.</text>
</svg>`;

/* SVG 7 (Slide 14): 10 luồng bắn 50 lệnh $inc nguyên tử vào cùng 1 document MongoDB. */
const svgAtomicInc = () => `<svg viewBox="0 0 1110 210" width="1110" height="210" font-family="Arial">
  <defs>
    <marker id="mB3" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto">
      <path d="M0,0 L10,5 L0,10 z" fill="#336791"/>
    </marker>
    <marker id="mG5" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto">
      <path d="M0,0 L10,5 L0,10 z" fill="#2f7d4f"/>
    </marker>
  </defs>
  <!-- Thread pool -->
  <rect x="10" y="16" width="190" height="42" rx="8" fill="#eef4fa" stroke="#336791" stroke-width="2"/>
  <text x="105" y="43" text-anchor="middle" font-size="17" font-weight="700" font-family="Menlo,monospace" fill="#245077">pool-thread-1</text>
  <rect x="10" y="70" width="190" height="42" rx="8" fill="#eef4fa" stroke="#336791" stroke-width="2"/>
  <text x="105" y="97" text-anchor="middle" font-size="17" font-weight="700" font-family="Menlo,monospace" fill="#245077">pool-thread-2</text>
  <rect x="10" y="124" width="190" height="42" rx="8" fill="#eef4fa" stroke="#336791" stroke-width="2" stroke-dasharray="5 4"/>
  <text x="105" y="151" text-anchor="middle" font-size="17" font-weight="700" font-family="Menlo,monospace" fill="#245077">… thread-10</text>
  <text x="105" y="196" text-anchor="middle" font-size="17" font-weight="800" fill="#245077">50 concurrent tasks</text>

  <!-- Converging arrows -->
  <line x1="204" y1="37" x2="294" y2="86" stroke="#336791" stroke-width="2.5" marker-end="url(#mB3)"/>
  <line x1="204" y1="91" x2="294" y2="100" stroke="#336791" stroke-width="2.5" marker-end="url(#mB3)"/>
  <line x1="204" y1="145" x2="294" y2="114" stroke="#336791" stroke-width="2.5" marker-end="url(#mB3)"/>

  <!-- MongoDB server atomic op -->
  <rect x="300" y="28" width="350" height="146" rx="14" fill="#fff7ef" stroke="#e08a1e" stroke-width="3"/>
  <text x="475" y="64" text-anchor="middle" font-size="19" font-weight="800" fill="#b85a2b">Real MongoDB (Testcontainers)</text>
  <text x="475" y="98" text-anchor="middle" font-size="16" font-family="Menlo,monospace" fill="#333">updateFirst({ _id: id },</text>
  <text x="475" y="124" text-anchor="middle" font-size="17" font-weight="800" font-family="Menlo,monospace" fill="#1f6b40">{ $inc: { helpful: 1 } })</text>
  <text x="475" y="156" text-anchor="middle" font-size="16" fill="#666">single-document update is atomic</text>

  <!-- Result -->
  <line x1="654" y1="101" x2="716" y2="101" stroke="#2f7d4f" stroke-width="3.5" marker-end="url(#mG5)"/>
  <rect x="722" y="28" width="378" height="146" rx="14" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="3"/>
  <text x="911" y="76" text-anchor="middle" font-size="28" font-weight="800" font-family="Menlo,monospace" fill="#1f6b40">helpful == 50 ✓</text>
  <text x="911" y="116" text-anchor="middle" font-size="18" fill="#404040">zero lost increments under race</text>
  <text x="911" y="148" text-anchor="middle" font-size="16" fill="#666">try-with-resources joins all 50 tasks</text>
</svg>`;

/* Icon nét mảnh dùng cho icards */
const icDb = iconSvg('<ellipse cx="12" cy="5" rx="9" ry="3"/><path d="M3 5v14c0 1.66 4 3 9 3s9-1.34 9-3V5"/><path d="M3 12c0 1.66 4 3 9 3s9-1.34 9-3"/>', '#336791');
const icBolt = iconSvg('<polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"/>', '#e08a1e');
const icHeart = iconSvg('<path d="M22 12h-4l-3 9L9 3l-3 9H2"/>', '#2f7d4f');
const icBox = iconSvg('<path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z"/><polyline points="3.27 6.96 12 12.01 20.73 6.96"/><line x1="12" y1="22.08" x2="12" y2="12"/>', '#b85a2b');
const icCheck = iconSvg('<circle cx="12" cy="12" r="10"/><path d="M9 12l2 2 4-4"/>', '#2f7d4f');
const icAlert = iconSvg('<path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"/><line x1="12" y1="9" x2="12" y2="13"/><line x1="12" y1="17" x2="12.01" y2="17"/>', '#c0392b');

export const slides = lamDeck({ chuong: 'Chapter 20 — Spring Data MongoDB', bai: '20.4' }, [
  /* 1 — Cover */
  {
    cover: true,
    t: 'MongoDB next to PostgreSQL<br>in one app',
    sub: 'Write after commit, survive secondary outages,<br>configure readiness probes, and test with pinned Testcontainers.',
  },

  /* 2 — Learning goals */
  {
    t: 'What you will get from this lesson',
    body: `${icards([
      [icDb, 'Polyglot split', 'Keep loans in <b>PostgreSQL</b> (constraints + ACID) and flexible audit events in <b>MongoDB</b>.'],
      [icBolt, 'Post-commit async write', 'Use <b>@Async @TransactionalEventListener</b> so rollback writes nothing and HTTP never waits.'],
      [icHeart, 'Failure isolation & probes', 'Measure what happens when MongoDB stops: <b>201</b> loan, <b>503</b> health, <b>200</b> readiness, lost event.'],
      [icBox, 'Real MongoDB tests', 'Test with <b>@DataMongoTest</b> + <b>@ServiceConnection</b> — and debug why <code class="i">mongo:latest</code> broke.'],
    ], 2, { fs: 20 })}
    ${box('The core reality', 'Two databases mean <b>two things that can fail independently</b>, and <b>no transaction spans both</b>. This lesson measures every trade-off on a live app.', 'lam')}`,
  },

  /* 3 — Everyday example FIRST */
  {
    t: 'Everyday example first: the ledger and the diary',
    body: `${svgLedgerDiary()}
    ${two(
      box('Cancelled before signing', 'The loan is rejected before the treasurer signs the ledger — the secretary must <b>not</b> write anything in the diary.', 'xanh'),
      box('Secretary is out sick', 'The official ledger is still right, but the diary will have a <b>gap</b> unless someone keeps a queue of notes to deliver later.', 'do2')
    )}`,
  },

  /* 4 — Dual-store architecture */
  {
    t: 'Two databases, two jobs — no shared transaction',
    body: `${svgDualStore()}
    ${bang(['Dimension', 'PostgreSQL (loans)', 'MongoDB (loan_events)'], [
      ['Role', 'Source of truth — business state & rules', 'Append-only audit trail of loan events'],
      ['Schema', 'Fixed columns + foreign keys', 'Each event type carries its own payload'],
      ['Failure rule', 'Must succeed or return an HTTP error', 'Off critical path — must not break loans'],
    ], { crit: true, co: 19 })}`,
  },

  /* 5 — Code: LoanService + LoanEvent + LoanAuditListener */
  {
    t: 'Write after commit, off the request thread',
    body: `${java(`// LoanService (JPA, PostgreSQL) — inside @Transactional, after saving loan:
events.publishEvent(new LoanCreated(loan.getId(), gear.getId(), memberId, loan.getDueAt()));
// audit/LoanEvent.java — MongoDB document
@Document("loan_events")
public record LoanEvent(@Id String id, String type, long loanId, Instant at, Map<String, Object> data) {}`, { sm: true, hl: [2, 4] })}
    ${java(`@Component
class LoanAuditListener {
    private final LoanEventRepository events;
    LoanAuditListener(LoanEventRepository events) { this.events = events; }
    @Async
    @TransactionalEventListener       // default AFTER_COMMIT: rollback writes nothing
    void on(LoanCreated e) {
        events.save(new LoanEvent(null, "LOAN_CREATED", e.loanId(), Instant.now(),
            Map.of("gearId", e.gearId(), "memberId", e.memberId(), "dueAt", e.dueAt().toString())));
        log.info("audit saved for loan {} on thread {}", e.loanId(), Thread.currentThread().getName());
    }
}`, { sm: true, hl: [5, 6] })}
    ${box('', 'Publish inside JPA <code class="i">@Transactional</code> → listener runs on an async thread <b>after commit</b> → saves a schemaless <code class="i">LoanEvent</code>.', 'lam')}`,
  },

  /* 6 — Three design choices diagram */
  {
    t: 'Three design choices in motion',
    body: `${svgThreadTimeline()}
    ${cards([
      ['1 · @TransactionalEventListener', 'Defaults to <strong>AFTER_COMMIT</strong>: waits for SQL to commit. A rolled-back 409 produces zero events.'],
      ['2 · @Async', 'Moves the MongoDB write to <strong>task-1</strong>, so the HTTP 201 response never waits for a second database.'],
      ['3 · Plain numeric IDs', 'Stores <strong>loanId, gearId, memberId</strong> as plain numbers — no cross-DB foreign key check, fine for an append-only log.'],
    ], 3)}`,
  },

  /* 7 — Real output: commit vs rollback */
  {
    t: 'Measured: commit writes 1, rollback writes 0',
    body: `${term(`events before: 0
$ curl -s -X POST localhost:8090/api/loans -H "Authorization: Bearer $AN" -d '{"gearId":2,"days":2}'
{"id":1,"gearId":2,"gearName":"Rode VideoMic","memberId":1,"memberName":"An",…,"status":"ACTIVE"} [201]
events: 1
c.e.gearloan.audit.LoanAuditListener     : audit saved for loan 1 on thread task-1
# same gear again: business rule fails, SQL transaction rolls back
{"detail":"Gear 2 is LOANED","instance":"/api/loans","status":409,"title":"Conflict"} [409]
events: 1`, { sm: true, hl: [4, 5, 8] })}
    ${vsd(
      `<p style="margin:0;font-size:20px">Plain ${c('@EventListener')}</p>
       <p style="margin:6px 0 0;font-size:19px">Fires <b>before</b> PostgreSQL commits. When the second request rolls back with <b>409</b>, MongoDB already wrote an event for a loan that never existed (lesson 14.3).</p>`,
      `<p style="margin:0;font-size:20px">${c('@TransactionalEventListener')}</p>
       <p style="margin:6px 0 0;font-size:19px">Waits for <b>AFTER_COMMIT</b>. Loan 1 commits → <code class="i">events: 1</code> on <code class="i">task-1</code>. The 409 rolls back → <code class="i">events</code> stays <b>1</b>.</p>`,
      '✗ Without AFTER_COMMIT',
      '✓ With AFTER_COMMIT'
    )}`,
  },

  /* 8 — Stop MongoDB (1/2) */
  {
    t: 'Stop MongoDB (1/2): main action survives, health flips',
    body: `${term(`$ docker stop ch20-mongo
$ curl -s -X POST localhost:8090/api/loans -H "Authorization: Bearer $AN" -d '{"gearId":4,"days":2}'
{"id":2,"gearId":4,"gearName":"Zoom H1n",…,"status":"ACTIVE"} [201]   # main action still works
$ curl -s localhost:8090/actuator/health
{"components":{"db":{"status":"UP"},…,"mongo":{"status":"DOWN"},
  "redis":{"status":"UP"},…},"status":"DOWN"} [503]
$ curl -s localhost:8090/actuator/health/readiness
{"status":"UP"} [200]`, { sm: true, hl: [3, 5, 6, 8] })}
    ${icards([
      [icCheck, 'Main action: 201 OK', 'Loan 2 is safely in PostgreSQL — keeping the secondary store off the critical path paid off.'],
      [icAlert, '/actuator/health: 503', 'Aggregate health flips <b>DOWN</b> because <code class="i">mongo</code> is down. Any LB probing it drops this healthy instance.'],
      [icHeart, '/readiness: 200 UP', 'Readiness checks only the app’s readiness state by default — it stayed <b>UP</b> while MongoDB was stopped.'],
    ], 3, { fs: 18 })}`,
  },

  /* 9 — Stop MongoDB (2/2) */
  {
    t: 'Stop MongoDB (2/2): 30s timeout and silent event loss',
    body: `${term(`# 30 seconds later, on the async thread:
[task-2] .a.i.SimpleAsyncUncaughtExceptionHandler : Unexpected exception invoking LoanAuditListener.on(…)
MongoTimeoutException: Timed out while waiting for a server that matches WritableServerSelector
$ docker start ch20-mongo
$ mongosh gearloan --eval 'db.loan_events.find({},{_id:0,loanId:1,type:1})'
[ { type: 'LOAN_CREATED', loanId: Long('1') } ]       # loan 2 has NO event — lost for good
$ psql -c "select id, gear_id, member_id from loan"
  1 |       2 |         1
  2 |       4 |         1`, { sm: true, hl: [3, 6] })}
    ${svgDrift()}`,
  },

  /* 10 — Health probes */
  {
    t: 'Liveness vs readiness: fixing the 503 probe trap',
    body: `${svgProbes()}
    ${box('Configure readiness to include only main-path dependencies', c('management.endpoint.health.group.readiness.include=readinessState,db'), 'lam')}
    ${two(
      box('Liveness probe', 'Answers: <b>“Am I stuck — should you restart me?”</b> Never fail liveness because a database or secondary store is down.', ''),
      box('Readiness probe', 'Answers: <b>“Can I serve traffic?”</b> Point Docker / Kubernetes / LB probes at <code class="i">/actuator/health/readiness</code> with only critical deps.', 'xanh')
    )}`,
  },

  /* 11 — Trap: eventual consistency without retries + 30s timeout */
  {
    t: 'Trap: “eventual consistency” without retries',
    body: `${vsd(
      `<ul style="margin:0;font-size:19px">
         <li>Async exception only hits a log line — <b>nothing retries</b>, so loan 2 never arrives.</li>
         <li>Default <b>30s</b> driver timeout blocks <code class="i">task-2</code> — under load, a dead MongoDB fills the async pool.</li>
       </ul>`,
      `<ul style="margin:0;font-size:19px">
         <li>“Eventual consistency” is only true if something <b>eventually delivers</b>.</li>
         <li>Either guarantee delivery (<b>outbox</b>) or explicitly accept gaps + lower <code class="i">serverSelectionTimeoutMS</code>.</li>
       </ul>`,
      '✗ Silent loss & pool starvation',
      '✓ Explicit delivery contract'
    )}
    ${bang(['Use case', 'Pattern to choose', 'Operational requirement'], [
      ['Audit log (must be complete)', 'Outbox table in same PG TX + relay job', 'Retries + idempotent consumer (lesson 14.4)'],
      ['Views / analytics (gaps OK)', '@Async @TransactionalEventListener', 'Document in README + lower serverSelectionTimeoutMS'],
    ], { crit: true, co: 19 })}
    ${box('Rule of thumb', 'Never leave delivery undefined: use a <b>PostgreSQL outbox table</b> in the same transaction, or document acceptable gaps in <b>README</b> and lower <code class="i">serverSelectionTimeoutMS</code>.', 'lam')}`,
  },

  /* 12 — Transactional Outbox */
  {
    t: 'Guaranteeing delivery: the Transactional Outbox',
    body: `${svgOutbox()}
    ${two(
      box('Why it closes the gap', 'The loan and the event commit or roll back in <b>one PostgreSQL transaction</b>. Even if MongoDB is down, the event waits safely in Postgres.', 'xanh'),
      box('What the relay still needs', 'A background job that copies rows with <b>retries</b>, paired with an <b>idempotent consumer</b> so a retried write never duplicates events (lesson 14.4).', 'lam')
    )}`,
  },

  /* 13 — Testing with @DataMongoTest + @ServiceConnection */
  {
    t: 'Testing with a real MongoDB: @DataMongoTest',
    body: `${java(`@DataMongoTest                    // MongoDB slice only: repository + MongoTemplate, no web
@Testcontainers
class ReviewRepositoryTest {
    @Container @ServiceConnection // Boot reads container URI automatically
    static MongoDBContainer mongo =
        new MongoDBContainer(System.getProperty("mongo.image", "mongo:7"));
    @Autowired ReviewRepository reviews;
    @Autowired MongoTemplate template;
    @Test
    void derivedQueryFiltersAndSorts() {
        reviews.saveAll(List.of(review(7, "An", 5), review(7, "Chi", 2), review(8, "Binh", 5)));
        assertThat(reviews.findByGearIdAndRatingGreaterThanEqualOrderByCreatedAtDesc(7, 4))
            .extracting(Review::author).containsExactly("An");
    }`, { sm: true, hl: [1, 4, 6] })}
    ${two(
      box('@DataMongoTest', 'MongoDB counterpart of <code class="i">@DataJpaTest</code> (11.4): loads only repositories + <code class="i">MongoTemplate</code> — context starts in <b>under 1 second</b>.', 'lam'),
      box('@ServiceConnection', 'Spring Boot reads the container URI automatically — no manual <code class="i">spring.mongodb.uri</code> in test config. Image defaults to pinned <code class="i">mongo:7</code>.', 'xanh')
    )}`,
  },

  /* 14 — Atomic increment concurrency test */
  {
    t: 'Proving atomic increments under concurrency',
    body: `${java(`@Test
void incrementIsAtomicUnderConcurrency() throws Exception {
    var id = reviews.save(review(9, "Dung", 4)).id();
    try (var pool = Executors.newFixedThreadPool(10)) {
        IntStream.range(0, 50).forEach(i -> pool.submit(() ->
            template.updateFirst(query(where("_id").is(id)),
                new Update().inc("helpful", 1), Review.class)));
    }
    assertThat(reviews.findById(id).orElseThrow().helpful()).isEqualTo(50);
}`, { sm: true, hl: [6, 7] })}
    ${svgAtomicInc()}`,
  },

  /* 15 — Real debugging story: pinning the MongoDB image */
  {
    t: 'Debugging Testcontainers: why mongo:latest broke',
    body: `${term(`$ mvn test -Dmongo.image=mongo:latest
22:02:52.555 [main] INFO tc.mongo:latest -- Container mongo:latest started in PT0.669986S
Caused by: java.lang.IllegalStateException: MongoDBContainer should be started first
[ERROR] Tests run: 2, Failures: 0, Errors: 2, Skipped: 0
$ docker run -d --name ch20-m8 mongo:latest && docker logs ch20-m8
"msg":"MongoDB cannot start: Linux kernel versions 6.19.0 through 7.0.13 have a known
 incompatibility with this version of MongoDB. See https://jira.mongodb.org/browse/SERVER-121912"
$ docker info --format '{{.KernelVersion}}'
7.0.12-linuxkit
$ mvn test                                                   # pinned to mongo:7
22:04:05.865 [main] INFO tc.mongo:7 -- Container mongo:7 started in PT0.932606S
[INFO] Tests run: 2, Failures: 0, Errors: 0, Time elapsed: 3.261 s -- BUILD SUCCESS`, { sm: true, hl: [3, 6, 7, 12] })}
    ${flow([
      { t: 'mongo:latest', s: 'v8 from starter', mau: '#c0392b' },
      { t: 'Misleading error', s: 'exits right away', mau: '#e08a1e' },
      { t: 'docker logs', s: 'kernel 7.0.12 bug', mau: '#336791' },
      { t: 'Pin mongo:7', s: 'matches prod ✓', mau: '#2f7d4f' },
    ], { h: 110, fs: 21 })}
    ${box('', 'Pin the <b>same major version</b> as production (tests &amp; Compose). When a container “starts” yet tests fail, read <b>docker logs</b>.', 'xanh')}`,
  },

  /* 16 — Hacker's view */
  {
    t: 'Hacker’s view: the audit log nobody protects',
    body: `${vsd(
      `<ul style="margin:0;font-size:19px">
         <li>App user has full <code class="i">readWrite</code> on <code class="i">loan_events</code> — an attacker who compromises the app can rewrite or delete the trail.</li>
         <li>Event payloads include emails or phone numbers — logs are copied, exported, and kept longer than source tables.</li>
       </ul>`,
      `<ul style="margin:0;font-size:19px">
         <li>Create a <b>custom MongoDB role</b> granting only <code class="i">insert</code> and <code class="i">find</code> on <code class="i">loan_events</code>.</li>
         <li>Keep <b>PII out of payloads</b>: store numeric IDs (<code class="i">loanId</code>, <code class="i">gearId</code>, <code class="i">memberId</code>), never emails or phones.</li>
       </ul>`,
      '✗ Exposed & mutable audit trail',
      '✓ Append-only role & ID-only events'
    )}
    ${bang(['MongoDB privilege on loan_events', 'Audit app user', 'Why'], [
      [c('insert'), '<span class="xanh">✓ Allowed</span>', 'Append new audit events'],
      [c('find'), '<span class="xanh">✓ Allowed</span>', 'Read audit history for support / reports'],
      [`${c('update')} · ${c('remove')} · ${c('dropCollection')}`, '<span class="do">✗ Denied</span>', 'Attacker inside the app cannot erase tracks'],
    ], { crit: true, co: 19 })}`,
  },

  /* 17 — Hands-on practice */
  {
    t: 'Practice (30 minutes): prove every case yourself',
    giua: true,
    body: `${steps([
      `Publish an event from your main action and write it to MongoDB with ${c('@Async')} ${c('@TransactionalEventListener')}.`,
      `Prove all <b>three cases</b>: success ⇒ 1 document; rule failure ⇒ 0; MongoDB stopped ⇒ main action still returns <b>201</b>.`,
      `Check ${c('/actuator/health')} and ${c('/actuator/health/readiness')} while MongoDB is stopped; decide what your probes should call.`,
      `Add a ${c('@DataMongoTest')} with a pinned ${c('mongo:7')} container via ${c('@Testcontainers')} and ${c('@ServiceConnection')}.`,
    ])}
    ${box('Done when', 'All three cases are pasted in your <b>README</b> with real output, and <code class="i">mvn test</code> runs the MongoDB test (counted in the summary line — Chapter 11 milestone).', 'xanh')}`,
  },

  /* 18 — Check yourself / Interview questions */
  {
    t: 'Check yourself — what interviewers ask',
    to: true,
    giua: true,
    body: `${steps([
      '<b>“How do you keep two databases consistent?”</b>',
      '<b>“What is eventual consistency?”</b>',
      '<b>“Liveness vs readiness?”</b>',
    ])}
    ${box('Answers', `<p style="margin:0 0 10px"><b>1)</b> No distributed transaction; write to one, then propagate <b>after commit</b>. If loss is unacceptable, use the <b>transactional outbox</b> with retries and an idempotent consumer.</p>
      <p style="margin:0 0 10px"><b>2)</b> Replicas or derived stores may lag but converge — <b>provided delivery is guaranteed</b>. Without retries it is just inconsistency.</p>
      <p style="margin:0"><b>3)</b> <b>Liveness:</b> restart me if I am stuck. <b>Readiness:</b> send me traffic only when main-path dependencies are ready. A secondary store going down should not fail either.</p>`, 'xanh')}`,
  },

  /* 19 — Key terms */
  {
    t: 'Key terms to remember',
    giua: true,
    body: `${bang(['Term', 'Meaning', 'In this lesson'], [
      [c('AFTER_COMMIT'), 'Listener phase: runs only if the SQL transaction committed.', 'LoanAuditListener skips rolled-back 409 loans'],
      ['<b>Eventual consistency</b>', 'Derived data catches up later — only if delivery is guaranteed.', 'False claim without retries after 30s timeout'],
      ['<b>Outbox</b>', 'Events stored in the main DB transaction, delivered later by a job.', 'Holds LoanCreated in PG until MongoDB recovers'],
      [c('@DataMongoTest'), 'Test slice with only MongoDB components (repos + MongoTemplate).', 'Boots ReviewRepositoryTest in under 1 second'],
      [c('@ServiceConnection'), 'Lets Boot read connection details from a Testcontainers container.', 'Wires pinned mongo:7 URI automatically'],
    ], { crit: true, co: 19 })}
    ${box('Mental model', 'Every term above serves one principle: <b>never pretend two databases share one transaction</b>.', 'lam')}`,
  },

  /* 20 — Summary */
  {
    t: 'Summary',
    to: true,
    giua: true,
    body: `<ul>
      <li>Write the secondary store <b>after commit</b> and <b>off the request thread</b>; rollback ⇒ no document</li>
      <li><b>MongoDB down</b> (measured): main action <b>201</b>, <code class="i">/actuator/health</code> <b>503</b>, readiness <b>UP</b>, event <b>lost</b></li>
      <li>Need completeness ⇒ <b>outbox + retries</b>; accept gaps ⇒ <b>document it</b> and shorten the timeout</li>
      <li><b>Pin the MongoDB image</b> (<code class="i">mongo:7</code>); when a container “starts” yet tests fail, read its own log</li>
    </ul>
    ${box('Official docs', 'Spring Boot Reference: <b>Testcontainers</b> (<code class="i">@ServiceConnection</code> &amp; container lifecycle) · <b>Kubernetes probes</b> (liveness &amp; readiness groups)', 'lam')}`,
  },
]);
