/**
 * nst-06-2 — NestJS · Chapter 6 · Lesson 6.2 "Transactions across services: $transaction, interactive transactions and CLS".
 * Nguồn: ngu-canh/bai-web.html. Mọi mã và output terminal là chạy thật trên Node 22 + Nest 12 + Prisma + PostgreSQL.
 */
import { lamDeck, ts, term, runTs, bang, two, box, cards, icards, iconSvg, flow, kw, vsd, c } from './_nst-chung.mjs';

export const deck = {
  key: 'nst-06-2',
  code: 'NEST 6.2',
  title: 'Transactions across services: $transaction & CLS',
  sub: 'Interactive $transaction · nestjs-cls · Propagation · Pool & timeout traps',
};

/* SVG 1 (Slide 3): Tờ phiếu chuyển khoản — 1 tờ chung vs 2 tờ rời. */
const bankSlip = () => `<svg viewBox="0 0 1110 276" width="1110" height="276" font-family="Arial">
  <g>
    <rect x="10" y="6" width="545" height="264" rx="14" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
    <text x="282" y="38" text-anchor="middle" font-size="21" font-weight="800" fill="#1f6b40">Same transfer slip → stamped ONCE</text>
    <rect x="40" y="54" width="485" height="142" rx="12" fill="#fffaf0" stroke="#e08a1e" stroke-width="2.5"/>
    <rect x="60" y="72" width="198" height="106" rx="10" fill="#eef4fa" stroke="#336791" stroke-width="2"/>
    <text x="159" y="101" text-anchor="middle" font-size="18" font-weight="800" fill="#245077">Clerk 1</text>
    <text x="159" y="129" text-anchor="middle" font-size="17" fill="#333">Debit Account A</text>
    <text x="159" y="158" text-anchor="middle" font-size="16" fill="#555">(BookingsService)</text>
    <text x="282" y="135" text-anchor="middle" font-size="28" font-weight="800" fill="#e08a1e">+</text>
    <rect x="307" y="72" width="198" height="106" rx="10" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2"/>
    <text x="406" y="101" text-anchor="middle" font-size="18" font-weight="800" fill="#1f6b40">Clerk 2</text>
    <text x="406" y="129" text-anchor="middle" font-size="17" fill="#333">Credit Account B</text>
    <text x="406" y="158" text-anchor="middle" font-size="16" fill="#555">(AuditService)</text>
    <rect x="82" y="212" width="400" height="44" rx="22" fill="#2f7d4f"/>
    <text x="282" y="240" text-anchor="middle" font-size="17" font-weight="800" fill="#fff">ONE bank stamp = COMMIT or ROLLBACK</text>
  </g>
  <g>
    <rect x="575" y="6" width="525" height="264" rx="14" fill="#fdf0ee" stroke="#c0392b" stroke-width="2.5"/>
    <text x="837" y="38" text-anchor="middle" font-size="21" font-weight="800" fill="#a52a1d">Different slips → half-done disaster</text>
    <rect x="598" y="54" width="224" height="142" rx="12" fill="#fff" stroke="#336791" stroke-width="2"/>
    <text x="710" y="84" text-anchor="middle" font-size="18" font-weight="800" fill="#245077">Slip #1 (Clerk 1)</text>
    <text x="710" y="114" text-anchor="middle" font-size="17" fill="#333">Debit Account A</text>
    <text x="710" y="148" text-anchor="middle" font-size="17" font-weight="700" fill="#1f6b40">✓ Stamped alone</text>
    <text x="710" y="178" text-anchor="middle" font-size="16" fill="#555">money leaves A</text>
    <rect x="853" y="54" width="224" height="142" rx="12" fill="#fff" stroke="#c0392b" stroke-width="2" stroke-dasharray="6 4"/>
    <text x="965" y="84" text-anchor="middle" font-size="18" font-weight="800" fill="#a52a1d">Slip #2 (Clerk 2)</text>
    <text x="965" y="114" text-anchor="middle" font-size="17" fill="#333">Credit Account B</text>
    <text x="965" y="148" text-anchor="middle" font-size="17" font-weight="700" fill="#c0392b">✗ Rejected / Fails</text>
    <text x="965" y="178" text-anchor="middle" font-size="16" fill="#c0392b">never reaches B!</text>
    <rect x="632" y="212" width="410" height="44" rx="22" fill="#c0392b"/>
    <text x="837" y="240" text-anchor="middle" font-size="17" font-weight="800" fill="#fff">Money vanishes — orphan state in DB!</text>
  </g>
</svg>`;

/* SVG 2 (Slide 4): Hai service, một kết nối DB, bẫy VARCHAR(20). */
const nestSetup = () => `<svg viewBox="0 0 1110 278" width="1110" height="278" font-family="Arial">
  <defs>
    <marker id="arB" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#b85a2b"/></marker>
    <marker id="arG" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#2f7d4f"/></marker>
    <marker id="arR" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#c0392b"/></marker>
  </defs>
  <rect x="10" y="12" width="320" height="98" rx="12" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <text x="170" y="44" text-anchor="middle" font-size="21" font-weight="800" fill="#245077">BookingsService</text>
  <text x="170" y="72" text-anchor="middle" font-size="17" fill="#333">1. INSERT into Booking</text>
  <text x="170" y="96" text-anchor="middle" font-size="16" fill="#555">belongs to BookingsModule</text>

  <line x1="170" y1="112" x2="170" y2="158" stroke="#b85a2b" stroke-width="3" marker-end="url(#arB)"/>
  <text x="184" y="142" font-size="16" font-weight="700" fill="#b85a2b">DI call</text>

  <rect x="10" y="164" width="320" height="100" rx="12" fill="#fff7ef" stroke="#e08a1e" stroke-width="2.5"/>
  <text x="170" y="196" text-anchor="middle" font-size="21" font-weight="800" fill="#b85a2b">AuditService</text>
  <text x="170" y="224" text-anchor="middle" font-size="17" fill="#333">2. INSERT into AuditLog</text>
  <text x="170" y="248" text-anchor="middle" font-size="16" fill="#555">belongs to AuditModule</text>

  <rect x="392" y="40" width="320" height="196" rx="14" fill="#fffaf5" stroke="#b85a2b" stroke-width="2.5" stroke-dasharray="8 5"/>
  <text x="552" y="76" text-anchor="middle" font-size="21" font-weight="800" fill="#b85a2b">1 DB Connection = 1 TX</text>
  <text x="552" y="106" text-anchor="middle" font-size="17" fill="#555" font-family="Menlo,monospace">BEGIN … COMMIT / ROLLBACK</text>
  <rect x="414" y="128" width="276" height="84" rx="10" fill="#eef4fa" stroke="#336791" stroke-width="2"/>
  <text x="552" y="162" text-anchor="middle" font-size="18" font-weight="800" fill="#245077">How does AuditService</text>
  <text x="552" y="190" text-anchor="middle" font-size="18" font-weight="800" fill="#245077">find the SAME connection?</text>

  <line x1="332" y1="62" x2="388" y2="96" stroke="#b85a2b" stroke-width="3" marker-end="url(#arB)"/>
  <line x1="332" y1="214" x2="388" y2="178" stroke="#c0392b" stroke-width="3" stroke-dasharray="6 4" marker-end="url(#arR)"/>
  <text x="358" y="218" text-anchor="middle" font-size="22" font-weight="800" fill="#c0392b">?</text>

  <line x1="714" y1="100" x2="770" y2="66" stroke="#2f7d4f" stroke-width="3" marker-end="url(#arG)"/>
  <line x1="714" y1="176" x2="770" y2="206" stroke="#c0392b" stroke-width="3" marker-end="url(#arR)"/>

  <rect x="776" y="14" width="324" height="100" rx="12" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="938" y="46" text-anchor="middle" font-size="20" font-weight="800" fill="#1f6b40">Booking table</text>
  <text x="938" y="75" text-anchor="middle" font-size="17" fill="#333">Row #1 inserted first ✓</text>
  <text x="938" y="99" text-anchor="middle" font-size="16" fill="#555">must roll back if step 2 fails</text>

  <rect x="776" y="156" width="324" height="108" rx="12" fill="#fdf0ee" stroke="#c0392b" stroke-width="2.5"/>
  <text x="938" y="188" text-anchor="middle" font-size="20" font-weight="800" fill="#a52a1d">AuditLog table</text>
  <text x="938" y="216" text-anchor="middle" font-size="17" fill="#333" font-family="Menlo,monospace">action VARCHAR(20)</text>
  <text x="938" y="244" text-anchor="middle" font-size="16" font-weight="800" fill="#c0392b">26-char string → P2000 fail!</text>
</svg>`;

/* SVG 3 (Slide 7): AsyncLocalStorage / CLS mang transaction theo chuỗi Promise. */
const clsFlow = () => `<svg viewBox="0 0 1110 268" width="1110" height="268" font-family="Arial">
  <defs>
    <marker id="arO" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#b85a2b"/></marker>
    <marker id="arGr" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#2f7d4f"/></marker>
  </defs>
  <rect x="16" y="10" width="1078" height="88" rx="14" fill="#fff7ef" stroke="#e08a1e" stroke-width="2.5" stroke-dasharray="8 5"/>
  <text x="40" y="45" font-size="21" font-weight="800" fill="#b85a2b">AsyncLocalStorage (CLS Context)</text>
  <text x="40" y="75" font-size="17" fill="#555">Follows the async Promise chain automatically — invisible to method signatures</text>
  <rect x="748" y="24" width="326" height="60" rx="10" fill="#fff" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="911" y="51" text-anchor="middle" font-size="19" font-weight="800" fill="#1f6b40">active tx = Conn #1</text>
  <text x="911" y="74" text-anchor="middle" font-size="16" fill="#555">stored by @Transactional()</text>

  <line x1="168" y1="148" x2="168" y2="104" stroke="#b85a2b" stroke-width="3" marker-end="url(#arO)"/>
  <text x="180" y="132" font-size="16" font-weight="700" fill="#b85a2b">stores tx</text>

  <line x1="555" y1="100" x2="555" y2="144" stroke="#2f7d4f" stroke-width="3" marker-end="url(#arGr)"/>
  <text x="568" y="132" font-size="16" font-weight="700" fill="#2f7d4f">reads txHost.tx</text>

  <rect x="16" y="150" width="308" height="104" rx="12" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <text x="170" y="180" text-anchor="middle" font-size="17" font-weight="800" fill="#b85a2b" font-family="Menlo,monospace">@Transactional()</text>
  <text x="170" y="208" text-anchor="middle" font-size="19" font-weight="800" fill="#245077">BookingsCls.create()</text>
  <text x="170" y="236" text-anchor="middle" font-size="16" fill="#555" font-family="Menlo,monospace">txHost.tx.booking.create()</text>

  <line x1="326" y1="202" x2="390" y2="202" stroke="#b85a2b" stroke-width="3" marker-end="url(#arO)"/>
  <text x="358" y="191" text-anchor="middle" font-size="16" font-weight="700" fill="#b85a2b">await</text>

  <rect x="396" y="150" width="322" height="104" rx="12" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="557" y="180" text-anchor="middle" font-size="17" font-weight="800" fill="#1f6b40">NO tx parameter!</text>
  <text x="557" y="208" text-anchor="middle" font-size="19" font-weight="800" fill="#1f6b40">AuditCls.log(action, detail)</text>
  <text x="557" y="236" text-anchor="middle" font-size="16" fill="#555" font-family="Menlo,monospace">txHost.tx.auditLog.create()</text>

  <line x1="752" y1="142" x2="752" y2="260" stroke="#bfbfbf" stroke-width="2.5" stroke-dasharray="6 5"/>

  <rect x="782" y="150" width="312" height="104" rx="12" fill="#f6f6f6" stroke="#888" stroke-width="2"/>
  <text x="938" y="180" text-anchor="middle" font-size="17" font-weight="700" fill="#666">Outside @Transactional()</text>
  <text x="938" y="208" text-anchor="middle" font-size="19" font-weight="800" fill="#333">Normal service call</text>
  <text x="938" y="236" text-anchor="middle" font-size="16" fill="#555" font-family="Menlo,monospace">txHost.tx → PrismaService</text>
</svg>`;

/* SVG 4 (Slide 10): Rò rỉ PrismaService vs Gọi nội bộ (Spring vs nestjs-cls). */
const clsSurprises = () => `<svg viewBox="0 0 1110 278" width="1110" height="278" font-family="Arial">
  <defs>
    <marker id="arS1" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#336791"/></marker>
    <marker id="arS2" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#c0392b"/></marker>
  </defs>
  <g>
    <rect x="10" y="8" width="535" height="262" rx="14" fill="#fdf0ee" stroke="#c0392b" stroke-width="2.5"/>
    <text x="277" y="40" text-anchor="middle" font-size="20" font-weight="800" fill="#a52a1d">Run 4 (cls-ro-ri): Direct PrismaService Leaks</text>
    <rect x="28" y="60" width="218" height="76" rx="10" fill="#fff" stroke="#336791" stroke-width="2"/>
    <text x="137" y="90" text-anchor="middle" font-size="18" font-weight="800" fill="#245077">BookingsCls</text>
    <text x="137" y="118" text-anchor="middle" font-size="16" fill="#555" font-family="Menlo,monospace">txHost.tx → Conn #1</text>

    <line x1="248" y1="98" x2="296" y2="98" stroke="#c0392b" stroke-width="3" marker-end="url(#arS2)"/>

    <rect x="302" y="60" width="225" height="76" rx="10" fill="#fff" stroke="#c0392b" stroke-width="2"/>
    <text x="414" y="90" text-anchor="middle" font-size="18" font-weight="800" fill="#a52a1d">ThongBaoRoRi</text>
    <text x="414" y="118" text-anchor="middle" font-size="16" fill="#c0392b" font-family="Menlo,monospace">this.db → Conn #2!</text>

    <line x1="137" y1="138" x2="137" y2="168" stroke="#336791" stroke-width="3" marker-end="url(#arS1)"/>
    <line x1="414" y1="138" x2="414" y2="168" stroke="#c0392b" stroke-width="3" marker-end="url(#arS2)"/>

    <rect x="28" y="174" width="218" height="78" rx="10" fill="#eef4fa" stroke="#336791" stroke-width="2"/>
    <text x="137" y="206" text-anchor="middle" font-size="18" font-weight="800" fill="#245077">Conn #1: ROLLBACK</text>
    <text x="137" y="234" text-anchor="middle" font-size="16" fill="#555">Booking: 0 rows</text>

    <rect x="302" y="174" width="225" height="78" rx="10" fill="#fde2e0" stroke="#c0392b" stroke-width="2"/>
    <text x="414" y="206" text-anchor="middle" font-size="18" font-weight="800" fill="#a52a1d">Conn #2: COMMIT!</text>
    <text x="414" y="234" text-anchor="middle" font-size="16" font-weight="700" fill="#c0392b">NOTIFY #1 stays!</text>
  </g>
  <g>
    <rect x="570" y="8" width="530" height="262" rx="14" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
    <text x="835" y="40" text-anchor="middle" font-size="20" font-weight="800" fill="#1f6b40">Run 5 (goi-noi-bo): Self-Invocation</text>

    <rect x="592" y="60" width="486" height="86" rx="10" fill="#fff7ef" stroke="#e08a1e" stroke-width="2"/>
    <text x="612" y="92" font-size="18" font-weight="800" fill="#b85a2b">Spring Boot — Proxy around the bean</text>
    <text x="612" y="124" font-size="17" fill="#c0392b" font-weight="700">this.create() skips proxy → tx ignored</text>

    <rect x="592" y="164" width="486" height="88" rx="10" fill="#fff" stroke="#2f7d4f" stroke-width="2.5"/>
    <text x="612" y="196" font-size="18" font-weight="800" fill="#1f6b40">nestjs-cls — Wraps the method itself</text>
    <text x="612" y="228" font-size="16" fill="#1f6b40" font-weight="700">goiNoiBo() → this.create() → still rolls back ✓</text>
  </g>
</svg>`;

/* SVG 5 (Slide 14): Cạn pool (DB_POOL=2) và Tự kẹt (DB_POOL=1 + rò rỉ). */
const poolTraps = () => `<svg viewBox="0 0 1110 296" width="1110" height="296" font-family="Arial">
  <defs>
    <marker id="arP" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#c0392b"/></marker>
  </defs>
  <g>
    <rect x="10" y="6" width="545" height="284" rx="14" fill="#fffaf5" stroke="#e08a1e" stroke-width="2.5"/>
    <text x="282" y="38" text-anchor="middle" font-size="20" font-weight="800" fill="#b85a2b">Pool Starvation (DB_POOL = 2)</text>

    <text x="26" y="92" font-size="17" font-weight="700" fill="#245077">Conn 1</text>
    <rect x="108" y="64" width="396" height="42" rx="8" fill="#336791"/>
    <text x="306" y="91" text-anchor="middle" font-size="17" font-weight="700" fill="#fff">tx A (holds connection 3.0 s)</text>

    <text x="26" y="148" font-size="17" font-weight="700" fill="#245077">Conn 2</text>
    <rect x="108" y="120" width="396" height="42" rx="8" fill="#336791"/>
    <text x="306" y="147" text-anchor="middle" font-size="17" font-weight="700" fill="#fff">tx B (holds connection 3.0 s)</text>

    <text x="26" y="204" font-size="17" font-weight="700" fill="#c0392b">count()</text>
    <rect x="122" y="176" width="382" height="42" rx="8" fill="#fde2e0" stroke="#c0392b" stroke-width="2" stroke-dasharray="6 4"/>
    <text x="313" y="203" text-anchor="middle" font-size="17" font-weight="700" fill="#a52a1d">blocked waiting for a connection…</text>
    <rect x="506" y="176" width="26" height="42" rx="6" fill="#2f7d4f"/>

    <line x1="108" y1="244" x2="532" y2="244" stroke="#888" stroke-width="2"/>
    <text x="108" y="270" text-anchor="middle" font-size="16" fill="#555">0 s</text>
    <text x="240" y="270" text-anchor="middle" font-size="16" fill="#555">1 s</text>
    <text x="372" y="270" text-anchor="middle" font-size="16" fill="#555">2 s</text>
    <text x="504" y="270" text-anchor="middle" font-size="16" font-weight="700" fill="#1f6b40">3.0 s ✓</text>
  </g>
  <g>
    <rect x="575" y="6" width="525" height="284" rx="14" fill="#fdf0ee" stroke="#c0392b" stroke-width="2.5"/>
    <text x="837" y="38" text-anchor="middle" font-size="20" font-weight="800" fill="#a52a1d">Self-Deadlock (DB_POOL = 1 + Leak)</text>

    <rect x="598" y="60" width="346" height="58" rx="10" fill="#fff" stroke="#336791" stroke-width="2.5"/>
    <text x="771" y="96" text-anchor="middle" font-size="18" font-weight="800" fill="#245077">1. TX holds the only Conn #1</text>

    <line x1="771" y1="120" x2="771" y2="144" stroke="#c0392b" stroke-width="3" marker-end="url(#arP)"/>
    <text x="784" y="139" font-size="16" font-weight="700" fill="#a52a1d">awaits</text>

    <rect x="598" y="150" width="346" height="58" rx="10" fill="#fff" stroke="#c0392b" stroke-width="2.5"/>
    <text x="771" y="186" text-anchor="middle" font-size="18" font-weight="800" fill="#a52a1d">2. Legacy service waits for pool</text>

    <path d="M946,179 L986,179 L986,89 L950,89" fill="none" stroke="#c0392b" stroke-width="3" marker-end="url(#arP)"/>
    <text x="996" y="128" font-size="16" font-weight="800" fill="#c0392b">needs</text>
    <text x="996" y="150" font-size="16" font-weight="800" fill="#c0392b">Conn #1!</text>

    <rect x="598" y="226" width="480" height="46" rx="23" fill="#c0392b"/>
    <text x="838" y="255" text-anchor="middle" font-size="16" font-weight="800" fill="#fff">5 s timeout (P2028) → rollback → NOTIFY writes!</text>
  </g>
</svg>`;

/* SVG 6 (Slide 17): Cây quyết định chọn cách tổ chức transaction trong NestJS. */
const decisionTree = () => `<svg viewBox="0 0 1110 292" width="1110" height="292" font-family="Arial">
  <defs><marker id="arD" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#b85a2b"/></marker></defs>
  <rect x="10" y="96" width="236" height="96" rx="12" fill="#fffaf5" stroke="#b85a2b" stroke-width="3"/>
  <text x="128" y="137" text-anchor="middle" font-size="20" font-weight="800" fill="#b85a2b">What does your</text>
  <text x="128" y="167" text-anchor="middle" font-size="20" font-weight="800" fill="#b85a2b">write flow need?</text>

  <path d="M248,124 L314,48" stroke="#b85a2b" stroke-width="3" marker-end="url(#arD)"/>
  <path d="M248,144 L314,144" stroke="#b85a2b" stroke-width="3" marker-end="url(#arD)"/>
  <path d="M248,164 L314,242" stroke="#b85a2b" stroke-width="3" marker-end="url(#arD)"/>

  <rect x="320" y="10" width="380" height="76" rx="12" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <text x="510" y="42" text-anchor="middle" font-size="20" font-weight="800" fill="#245077">Interactive $transaction(tx)</text>
  <text x="510" y="70" text-anchor="middle" font-size="16" fill="#555">pass tx as Prisma.TransactionClient</text>

  <rect x="320" y="106" width="380" height="76" rx="12" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="510" y="138" text-anchor="middle" font-size="20" font-weight="800" fill="#1f6b40">CLS @Transactional() + txHost</text>
  <text x="510" y="166" text-anchor="middle" font-size="16" fill="#555">nestjs-cls carries tx via CLS context</text>

  <rect x="320" y="204" width="380" height="76" rx="12" fill="#fff7ef" stroke="#e08a1e" stroke-width="2.5"/>
  <text x="510" y="236" text-anchor="middle" font-size="20" font-weight="800" fill="#b85a2b">Short TX + After-Commit</text>
  <text x="510" y="264" text-anchor="middle" font-size="16" fill="#555">commit DB first, then call API / queue</text>

  <text x="724" y="40" font-size="19" font-weight="800" fill="#245077">1 service or 1–2 helpers</text>
  <text x="724" y="68" font-size="17" fill="#555">zero extra deps, explicit &amp; clear</text>

  <text x="724" y="136" font-size="19" font-weight="800" fill="#1f6b40">Multi-module / deep call tree</text>
  <text x="724" y="164" font-size="17" fill="#555">no param drilling; grep PrismaService</text>

  <text x="724" y="234" font-size="19" font-weight="800" fill="#b85a2b">Email, webhook, payment API</text>
  <text x="724" y="262" font-size="17" fill="#555">or outbox + queue (Chapter 9)</text>
</svg>`;

/* Icon SVG nét mảnh cho Slide 19 (Interviewers will ask). */
const icLink = iconSvg('<path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71"/><path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71"/>', '#336791');
const icLayers = iconSvg('<polygon points="12 2 2 7 12 12 22 7 12 2"/><polyline points="2 17 12 22 22 17"/><polyline points="2 12 12 17 22 12"/>', '#2f7d4f');
const icClock = iconSvg('<circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/>', '#c0392b');
const icRepeat = iconSvg('<polyline points="17 1 21 5 17 9"/><path d="M3 11V9a4 4 0 0 1 4-4h14"/><polyline points="7 23 3 19 7 15"/><path d="M21 13v2a4 4 0 0 1-4 4H3"/>', '#b85a2b');

export const slides = lamDeck({ chuong: 'Chapter 6 — Databases in Nest', bai: '6.2' }, [
  {
    cover: true,
    t: 'Transactions across services:<br>$transaction & CLS',
    sub: 'One business action, two services, one connection —<br>parameter passing, AsyncLocalStorage, and timeout traps.',
  },

  {
    t: 'What you will get from this lesson',
    to: true,
    giua: true,
    body: `
<ul>
<li>How <b>two Nest services</b> share <b>one database connection</b></li>
<li><b>Way 1 &amp; 2</b>: orphan rows vs passing ${c('Prisma.TransactionClient')}</li>
<li><b>Way 3 (CLS)</b>: ${c('nestjs-cls')}, ${c('@Transactional()')}, ${c('txHost.tx')}</li>
<li>CLS surprises: <b>leaking ${c('PrismaService')}</b> &amp; <b>self-invocation</b></li>
<li><b>Propagation</b> &amp; 3 <b>long-tx traps</b>: timeout, pool, deadlock</li>
</ul>
${box('Background lessons (linked on the web page)', `Prisma ${c('$transaction')} &amp; isolation: <b>Prisma ORM 7.1–7.2</b> · SQL: <b>PostgreSQL 11.1</b> · Spring proxy: <b>Spring Boot 6.5</b>. Here we wire transactions through Nest DI.`, 'lam')}`,
  },

  {
    t: 'Everyday analogy first: a bank transfer slip',
    body: `
${bankSlip()}
<p style="font-size:23px;margin:0">A transfer debits account A and credits account B. Two clerks may do the two halves, but they write on the <b>same slip</b>, and the bank stamps it once.</p>
${two(
  box('The slip = the transaction', 'One database connection, one atomic unit — both writes succeed together or neither happens.', 'xanh'),
  box('The NestJS question', 'How do we hand the <b>same slip</b> to every clerk across separate Nest modules and services?', 'lam'),
)}`,
  },

  {
    t: 'The NestJS problem & our failing setup',
    body: `
${nestSetup()}
${two(
  box('The database rule', 'PostgreSQL only knows transactions on <b>one connection</b>. Two services belong to two modules — so they need a shared handle to that connection.', 'lam'),
  box('Our realistic failure trigger', `${c('AuditLog.action')} is ${c('VARCHAR(20)')}, while the code writes ${c('BOOKING_CREATED_BY_STUDENT')} (<b>26 chars</b>) → always fails with ${c('P2000')} <i>after</i> booking inserts.`, 'do2'),
)}`,
  },

  {
    t: 'Way 1 & Way 2: no transaction vs passing tx',
    body: `
${ts(`@Injectable() class AuditService {
  constructor(private readonly db: PrismaService) {}
  log(action: string, detail: string, db: Db = this.db) {
    return db.auditLog.create({ data: { action, detail } }); }
}
@Injectable() class BookingsService {
  constructor(private readonly db: PrismaService, private readonly audit: AuditService) {}
  async createKhongTx() {                                  // Way 1: no transaction
    const b = await this.db.booking.create({ data: DON });
    await this.audit.log(HANH_DONG, \`booking #\${b.id}\`); }
  createThamSo() { return this.db.$transaction(async (tx) => { // Way 2: interactive tx
    const b = await tx.booking.create({ data: DON });
    await this.audit.log(HANH_DONG, \`booking #\${b.id}\`, tx); // must pass tx everywhere
  }); } }`, { sm: true, hl: [3, 11, 13] })}
${two(
  box('Way 1 — No transaction', 'Each Prisma call commits on its own connection. If step 2 throws, step 1 stays behind.', 'do2'),
  box('Way 2 — Pass tx explicitly', `Interactive ${c('$transaction(async (tx) => …)')} gives a ${c('Prisma.TransactionClient')} you pass down.`, 'lam'),
)}`,
  },

  {
    t: 'Running Way 1 & Way 2: orphan row vs rollback',
    giua: true,
    body: `
${term(`$ KICH=khong-tx node dist/b62/tx.js
lỗi: P2000 — The provided value for the column is too long for the column's type. …
sau đó trong DB: Booking 1 hàng · AuditLog []
$ KICH=tham-so node dist/b62/tx.js
lỗi: P2000 — The provided value for the column is too long for the column's type. …
sau đó trong DB: Booking 0 hàng · AuditLog []`, { sm: true, hl: [3, 6] })}
${vsd(
  `<p style="font-size:21px;margin:0"><b>Way 1 (${c('khong-tx')}): orphan row!</b></p>
   <p style="font-size:20px;margin:8px 0 0">Audit failed with ${c('P2000')}, yet <b>Booking has 1 row</b> and ${c('AuditLog')} is ${c('[]')}.</p>
   <p style="font-size:20px;margin:8px 0 0">Every Prisma call is its own auto-committed transaction.</p>`,
  `<p style="font-size:21px;margin:0"><b>Way 2 (${c('tham-so')}): rolled back — with a cost</b></p>
   <p style="font-size:20px;margin:8px 0 0"><b>Booking: 0 rows</b>, ${c('AuditLog: []')} — data stays consistent.</p>
   <p style="font-size:20px;margin:8px 0 0"><b>Price:</b> every method in the chain gains ${c('db: Prisma.TransactionClient')} — forget it once and it silently escapes!</p>`,
  '✗ No transaction',
  '✓ Pass tx explicitly (but parameter drilling)',
)}`,
  },

  {
    t: 'Way 3: how CLS (AsyncLocalStorage) carries tx',
    body: `
${clsFlow()}
<p style="margin:2px 0;font-size:22px">${kw('CLS', 'Continuation-Local Storage')} &nbsp; ${kw('AsyncLocalStorage', 'Node built-in — like ThreadLocal for Promises')}</p>
${box('How nestjs-cls + @nestjs-cls/transactional work', `${c('nestjs-cls')} wraps Node's ${c('AsyncLocalStorage')} for Nest, and its transactional plugin stores the open transaction there. Services ask ${c('TransactionHost.tx')}: inside ${c('@Transactional()')} it is the transaction client; outside it is the normal ${c('PrismaService')}.`, 'xanh')}`,
  },

  {
    t: 'Services with TransactionHost & @Transactional()',
    body: `
${ts(`@Injectable() class AuditCls {
  constructor(private readonly txHost: TransactionHost<TransactionalAdapterPrisma<PrismaService>>) {}
  log(action: string, detail: string) {
    return this.txHost.tx.auditLog.create({ data: { action, detail } }); } }
@Injectable() class BookingsCls {
  constructor(private readonly txHost: TransactionHost<TransactionalAdapterPrisma<PrismaService>>,
              private readonly audit: AuditCls, private readonly tb: ThongBaoRoRi) {}
  @Transactional() async create(roRi = false) {
    const b = await this.txHost.tx.booking.create({ data: DON });
    if (roRi) await this.tb.ghi(\`đã gửi email cho booking #\${b.id}\`);
    await this.audit.log(HANH_DONG, \`booking #\${b.id}\`); }
  async goiNoiBo() { return this.create(); }   // self-invocation inside the same class
}`, { sm: true, hl: [2, 8, 12] })}
${two(
  box('Zero tx parameters', `${c('AuditCls.log(action, detail)')} has a clean signature — both services simply call ${c('this.txHost.tx')}.`, 'xanh'),
  ts(`@Injectable() class ThongBaoRoRi { // legacy
  constructor(private readonly db: PrismaService) {}
  ghi(detail: string) { return this.db.auditLog
    .create({ data: { action: 'NOTIFY', detail } }); }
}`, { sm: true, hl: [2] }),
)}`,
  },

  {
    t: 'Five runs, five database states',
    body: `
${term(`$ KICH=cls node dist/b62/tx.js
lỗi: P2000 — The provided value for the column is too long for the column's type. …
sau đó trong DB: Booking 0 hàng · AuditLog []
$ KICH=cls-ro-ri node dist/b62/tx.js
lỗi: P2000 — The provided value for the column is too long for the column's type. …
sau đó trong DB: Booking 0 hàng · AuditLog [{"action":"NOTIFY","detail":"đã gửi email cho booking #1"}]
$ KICH=goi-noi-bo node dist/b62/tx.js
lỗi: P2000 — The provided value for the column is too long for the column's type. …
sau đó trong DB: Booking 0 hàng · AuditLog []`, { sm: true, hl: [6] })}
${bang(
  ['Run', 'Booking', 'AuditLog', 'What happened'],
  [
    [c('khong-tx'), '<span class="do">1 row</span>', c('[]'), 'Orphan booking — each Prisma call ran its own tx'],
    [c('tham-so'), '<span class="xanh">0 rows</span>', c('[]'), 'Rolled back — requires passing tx at every layer'],
    [c('cls'), '<span class="xanh">0 rows</span>', c('[]'), 'Rolled back — zero tx parameters in signatures'],
    [c('cls-ro-ri'), '<span class="xanh">0 rows</span>', '<span class="do">1 NOTIFY!</span>', 'Legacy service injected PrismaService → committed on conn #2'],
    [c('goi-noi-bo'), '<span class="xanh">0 rows</span>', c('[]'), 'Self-call this.create() still rolled back'],
  ],
  { crit: true, co: 17, hl: [3] },
)}`,
  },

  {
    t: 'CLS surprises: PrismaService leak & self-call',
    body: `
${clsSurprises()}
${two(
  box('Adoption rule: grep for PrismaService', `Booking #1 does not exist, yet ${c('NOTIFY')} says email was sent for booking #1! With CLS, <b>every service/repo must use ${c('txHost.tx')}</b> — grep for direct ${c('PrismaService')} injections.`, 'do2'),
  box('Coming from Spring Boot?', `In Spring, ${c('@Transactional')} uses a bean proxy, so calling ${c('this.create()')} skips it. ${c('nestjs-cls')} wraps the method itself, so self-invocation still rolls back.`, 'lam'),
)}`,
  },

  {
    t: 'In a real HTTP app: middleware: { mount: true }',
    body: `
${flow([
  { t: 'POST /dat', s: 'HTTP request', mau: '#336791' },
  { t: 'ClsMiddleware', s: 'mount: true', mau: '#e08a1e' },
  { t: 'Services', s: '@Transactional()', mau: '#b85a2b' },
  { t: 'PostgreSQL', s: '1 txid per request', mau: '#2f7d4f' },
], { h: 104, fs: 21 })}
${runTs(`@Module({
  imports: [PrismaModule, ClsModule.forRoot({ global: true, middleware: { mount: true },
    plugins: [new ClsPluginTransactional({ imports: [PrismaModule],
      adapter: new TransactionalAdapterPrisma({ prismaInjectionToken: PrismaService }) })]
  })], controllers: [C], providers: [S],
})`, `$ node dist/b62/http.js
POST /dat → {"txid":"1864","cungTx":true}
POST /dat → {"txid":"1865","cungTx":true}`, { hl: [2], hlOut: [2, 3] })}
${box('One isolated CLS context per request', `Scripts call ${c('cls.run()')} manually. In HTTP apps, ${c('middleware: { mount: true }')} opens a fresh context per request — two calls get distinct txids (${c('1864')}, ${c('1865')}) and ${c('cungTx: true')}.`, 'xanh')}`,
  },

  {
    t: 'Transaction propagation — same words as Spring',
    body: `
${bang(
  ['Propagation', 'When a transaction is already open', 'When none is open'],
  [
    [`${c('Required')} <i>(default)</i>`, 'Joins the existing transaction', 'Starts a new one'],
    [c('RequiresNew'), 'Starts a <b>separate</b> transaction, commits independently', 'Starts a new one'],
    [c('Nested'), `Creates a <b>SAVEPOINT</b> inside it (needs ${c('sqlFlavor')})`, 'Starts a new one'],
    [c('Mandatory'), 'Joins the existing transaction', '<span class="do">Throws an error</span>'],
    [c('Supports'), 'Joins the existing transaction', 'Runs without a transaction'],
    [c('NotSupported'), 'Runs <b>outside</b> the transaction', 'Runs without a transaction'],
    [c('Never'), '<span class="do">Throws an error</span>', 'Runs without a transaction'],
  ],
  { crit: true, co: 20, hl: [0, 1] },
)}
${box('Do not forget sqlFlavor for Nested', `Pass ${c("sqlFlavor: 'postgresql'")} into ${c('TransactionalAdapterPrisma')} so ${c('Propagation.Nested')} emits valid PostgreSQL ${c('SAVEPOINT')} SQL.`, 'lam')}`,
  },

  {
    t: 'Holding a transaction too long: network calls & P2028',
    body: `
${runTs(`try {
  await db.$transaction(async (tx) => {
    await tx.auditLog.create({ data: { action: 'BOOKING', detail: 'giữ chỗ' } });
    await ngu(6000);                          // "send email" over network — INSIDE tx!
    await tx.auditLog.create({ data: { action: 'EMAIL', detail: 'đã gửi' } });
  });                                         // defaults: timeout 5000 ms, maxWait 2000 ms
} catch (e: any) {
  console.log(\`[\${t()}] lỗi \${e.code}: \${e.message.split('\\n').filter(Boolean).at(-1)}\`); }`, `$ KICH=goi-ngoai node dist/b62/tx-dai.js
[6.0 s] lỗi P2028: Transaction API error: A query cannot be executed on an expired transaction.
  The timeout for this transaction was 5000 ms, however 6033 ms passed since the start ...
$ psql -c 'SELECT action, detail FROM "AuditLog"'
 action | detail
--------+--------
(0 rows)`, { hl: [4, 6], hlOut: [2, 3, 7] })}
${box('External side effects do NOT roll back', `At 6.0 s Prisma throws ${c('P2028')} (5000 ms timeout) and rolls back the DB (${c('0 rows')}), yet <b>the email was already sent</b>. Run side effects <b>after commit</b> — or via outbox + queue (Ch 9).`, 'do2')}`,
  },

  {
    t: 'Pool starvation & self-deadlock on small pools',
    body: `
${poolTraps()}
${two(
  box('Pool starvation (DB_POOL=2)', `Two transactions hold both connections for 3 s → a trivial ${c('room.count()')} started at 0.1 s cannot finish until <b>3.0 s</b>. Every request queues behind slow transactions.`, ''),
  box('Self-deadlock (DB_POOL=1 + leak)', `TX holds the only connection, leaking service waits for a free one, TX awaits the service → killed by 5 s timeout (${c('P2028')}), then ${c('NOTIFY')} writes. With pool=10 this hides until 10 requests hit together!`, 'do2'),
)}`,
  },

  {
    t: 'Real terminal proof: pool starvation & self-deadlock',
    body: `
${runTs(`const dai = (ten: string) => db.$transaction(async (tx) => {
  await tx.room.count(); await ngu(3000); console.log(\`[\${t()}] \${ten} xong\`);
}, { timeout: 10000 });
const thuong = async () => {
  await db.room.count(); console.log(\`[\${t()}] truy vấn thường (đếm phòng) xong\`);
};
await Promise.all([dai('tx A'), dai('tx B'), ngu(100).then(thuong)]);`, `$ KICH=can-pool DB_POOL=2 node dist/b62/tx-dai.js
[3.0 s] tx A xong
[3.0 s] truy vấn thường (đếm phòng) xong
[3.0 s] tx B xong
$ KICH=cls-ro-ri DB_POOL=1 node dist/b62/tx.js   # legacy service needs a 2nd connection
lỗi: P2028 — Transaction API error: ... timeout was 5000 ms, however 5011 ms passed ...
sau đó trong DB: Booking 0 hàng · AuditLog [{"action":"NOTIFY","detail":"đã gửi email cho booking #1"}]
(mất 5.8 s)`, { hl: [2, 7], hlOut: [3, 6, 7] })}
${box('Takeaway', `Holding connections blocks unrelated reads, and a single leaked ${c('PrismaService')} call inside a CLS transaction can deadlock the pool under load.`, 'lam')}`,
  },

  {
    t: 'Common traps & the OJT code review rule',
    giua: true,
    body: `
${vsd(
  `<ul style="font-size:19px;margin:0;padding-left:22px;gap:8px">
    <li>Calling ${c('await mailer.send()')} or external HTTP APIs inside ${c('@Transactional()')}</li>
    <li>Mixing direct ${c('PrismaService')} injection alongside ${c('txHost.tx')}</li>
    <li>Aliasing ${c('type Host = TransactionHost<…>')} in a constructor — erases class metadata, so Nest throws ${c("can't resolve dependencies … undefined at runtime")}</li>
  </ul>`,
  `<ul style="font-size:19px;margin:0;padding-left:22px;gap:8px">
    <li>Keep transactions to a few short SQL statements; run side effects <b>after commit</b> (or outbox + queue)</li>
    <li>Route <b>every</b> data access through ${c('txHost.tx')} — grep for ${c('PrismaService')}</li>
    <li>Write the full class ${c('TransactionHost<…>')} directly in the constructor</li>
  </ul>`,
  '✗ Traps that break production',
  '✓ Production-safe habits',
)}
${box('💼 On the job — the OJT pull request rule', `A classic review comment on an intern's PR: <i>“this ${c('await mailer.send()')} is inside the transaction.”</i> Measure it in code review terms: <b>a transaction that touches the network is a bug until proven otherwise.</b>`, 'lam')}`,
  },

  {
    t: 'Choosing how to share transactions across services',
    body: `
${decisionTree()}
${cards([
  ['Explicit tx', `Best when only 1–2 methods participate. Zero magic, easy to trace via ${c('Prisma.TransactionClient')}.`],
  ['CLS (@Transactional)', `Best across multiple Nest modules. Clean signatures + Spring-like propagation (${c('RequiresNew')}, ${c('Nested')}).`],
  ['Never in a transaction', 'Emails, SMS, payment webhooks, third-party APIs — run after commit or via outbox + queue.'],
], 3)}`,
  },

  {
    t: 'Exercise & solution: keep the failure audit log',
    body: `
<p style="font-size:20px;margin:0"><b>🧪 Requirement:</b> if booking fails, keep a ${c('BOOKING_FAILED')} row in ${c('AuditLog')} — <b>without</b> injecting ${c('PrismaService')}.</p>
${runTs(`@Injectable() class AuditCls {
  constructor(private readonly txHost: TransactionHost<TransactionalAdapterPrisma<PrismaService>>) {}
  @Transactional(Propagation.RequiresNew)                 // separate tx — commits independently
  logThatBai(detail: string) {
    return this.txHost.tx.auditLog.create({ data: { action: 'BOOKING_FAILED', detail } }); } }
@Injectable() class BookingsCls {
  constructor(private readonly txHost: TransactionHost<TransactionalAdapterPrisma<PrismaService>>,
              private readonly audit: AuditCls) {}
  @Transactional() async create() {
    const b = await this.txHost.tx.booking.create({ data: DON });
    try { await this.audit.log('BOOKING_CREATED_BY_STUDENT', \`booking #\${b.id}\`); }
    catch (e) { await this.audit.logThatBai(\`booking #\${b.id}: \${(e as any).code}\`); throw e; }
  } }`, `$ node dist/b62/bt.js
lỗi: P2000
Booking 0 hàng · AuditLog [{"action":"BOOKING_FAILED","detail":"booking #1: P2000"}]`, { hl: [3, 12], hlOut: [3] })}`,
  },

  {
    t: 'Interviewers will ask',
    body: `
${icards([
  [icLink, 'Two services in one tx?', `Pass ${c('Prisma.TransactionClient')} down explicitly, or store it in CLS (${c('@nestjs-cls/transactional')}) so services read ${c('txHost.tx')}. CLS avoids param drilling but requires every repo to use the host.`],
  [icLayers, 'What is CLS / AsyncLocalStorage?', 'Storage bound to an async call chain — like Java ThreadLocal, except it follows Promises instead of OS threads.'],
  [icClock, 'Why no external API in a tx?', 'It holds a pooled DB connection and row locks for the entire network call, hits the transaction timeout (P2028), and its side effect cannot roll back.'],
  [icRepeat, 'Does self-invocation break @Transactional?', `Not with ${c('nestjs-cls')} — it wraps the method itself rather than a Spring-style proxy around the bean (verified: ${c('goi-noi-bo')} still rolled back).`],
], 2, { fs: 19 })}
${box('Interview tip', `Always mention both halves of the answer: <b>how</b> you share the connection (explicit ${c('tx')} vs CLS) and <b>what</b> you keep out of the transaction (network calls and long waits).`, 'xanh')}`,
  },

  {
    t: 'Check yourself',
    to: true,
    giua: true,
    body: `
<ol>
<li>In run 4 (${c('cls-ro-ri')}), why did ${c('AuditLog')} keep a ${c('NOTIFY')} row even though the booking rolled back?</li>
<li>What happens when that leaking service runs inside a transaction with ${c('DB_POOL=1')}?</li>
<li>Why did ${c('type Host = TransactionHost<…>')} break NestJS dependency injection?</li>
</ol>
${box('Answers', `1) ${c('ThongBaoRoRi')} injected ${c('PrismaService')} directly, committing on a 2nd connection outside CLS. 2) <b>Self-deadlock</b>: tx holds the only conn while awaiting the leaking write, until the 5 s ${c('P2028')} timeout kills it. 3) A TS type alias erases the runtime class from decorator metadata — write ${c('TransactionHost<…>')} directly.`, 'xanh')}`,
  },

  {
    t: 'Key terms & summary',
    giua: true,
    body: `
<div style="display:flex;flex-wrap:wrap;gap:8px;font-size:19px">
${kw('Interactive tx', 'timeout 5000 ms · maxWait 2000 ms')}
${kw('Prisma.TransactionClient', 'tx parameter type')}
${kw('CLS / AsyncLocalStorage', 'async call-chain storage')}
${kw('TransactionHost.tx', 'tx inside @Transactional, plain outside')}
${kw('Propagation.RequiresNew', 'independent commit')}
${kw('P2028', 'transaction expired (timeout)')}
</div>
<ul style="font-size:22px">
<li>Without a transaction, a failure in the second service leaves an <b>orphan booking</b> behind</li>
<li>Passing ${c('tx')} works but drills through every layer; <b>CLS</b> (${c('@Transactional')} + ${c('txHost.tx')}) carries it implicitly</li>
<li>Any direct ${c('PrismaService')} injection escapes the CLS transaction — and on small pools can <b>self-deadlock</b></li>
<li><b>Keep transactions short</b>: no network calls, external side effects after commit (or outbox + queue, Ch 9)</li>
<li><b>Next:</b> Lesson <b>6.3 — TypeORM</b> in NestJS</li>
</ul>
${box('Go deeper', `Prisma ORM 7.1 &amp; 7.2 (${c('$transaction')} &amp; isolation) · PostgreSQL 11.1 (SQL transactions) · Spring Boot 6.5 (${c('@Transactional')} proxy) · <b>nestjs-cls</b> transactional plugin docs.`, 'lam')}`,
  },
]);
