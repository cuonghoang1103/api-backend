/**
 * sb-06-5 — Spring Boot · Chapter 6 · Lesson 6.5 "Transactions with @Transactional" (slide EN).
 * Nguồn: ngu-canh/bai-web.html (E65App & E65YtApp trên Spring Boot 4.1.2, Hibernate ORM 7.4.13.Final,
 * HikariCP 7.0.2, PostgreSQL 16.15 với log_statement=all; Prisma 7.10.1 trên Node 22).
 */
import { lamDeck, java, js, term, bang, two, cot, box, steps, icards, iconSvg, kw, vsd, c } from './_sb-chung.mjs';

export const deck = {
  key: 'sb-06-5',
  code: 'SB 6.5',
  title: 'Transactions with @Transactional',
  sub: 'CGLIB proxy · rollback rules · readOnly · pool starvation · race conditions',
};

/* ── SVG #1: Bank transfer draft slip (everyday analogy) ── */
const bankSlip = () => `<svg viewBox="0 0 1110 270" width="1110" height="270" font-family="Arial">
  <defs>
    <marker id="arB" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#b85a2b"/></marker>
    <marker id="arG" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#2f7d4f"/></marker>
    <marker id="arR" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#c0392b"/></marker>
  </defs>
  <rect x="12" y="16" width="230" height="98" rx="12" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <text x="127" y="56" text-anchor="middle" font-size="22" font-weight="800" fill="#245077">Account A</text>
  <text x="127" y="90" text-anchor="middle" font-size="21" font-weight="700" fill="#c0392b">debit −100</text>
  <rect x="12" y="154" width="230" height="98" rx="12" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="127" y="194" text-anchor="middle" font-size="22" font-weight="800" fill="#1f6b40">Account B</text>
  <text x="127" y="228" text-anchor="middle" font-size="21" font-weight="700" fill="#1f6b40">credit +100</text>
  <path d="M244,65 L322,108" stroke="#b85a2b" stroke-width="3" marker-end="url(#arB)"/>
  <path d="M244,203 L322,162" stroke="#b85a2b" stroke-width="3" marker-end="url(#arB)"/>
  <rect x="328" y="28" width="314" height="212" rx="14" fill="#fffaf5" stroke="#e08a1e" stroke-width="3"/>
  <text x="485" y="66" text-anchor="middle" font-size="22" font-weight="800" fill="#b85a2b">Teller’s Draft Slip</text>
  <line x1="354" y1="80" x2="616" y2="80" stroke="#e3c9ae" stroke-width="2"/>
  <text x="485" y="114" text-anchor="middle" font-size="18" font-family="Menlo,monospace" fill="#333">1. A: balance - 100</text>
  <text x="485" y="144" text-anchor="middle" font-size="18" font-family="Menlo,monospace" fill="#333">2. B: balance + 100</text>
  <text x="485" y="184" text-anchor="middle" font-size="17" fill="#555">both written before posting</text>
  <rect x="392" y="198" width="186" height="30" rx="6" fill="#fff3c4" stroke="#e08a1e" stroke-width="1.5"/>
  <text x="485" y="219" text-anchor="middle" font-size="16" font-weight="700" fill="#9a4a12">one unit of work</text>
  <path d="M644,104 L728,68" stroke="#2f7d4f" stroke-width="3" marker-end="url(#arG)"/>
  <path d="M644,166 L728,202" stroke="#c0392b" stroke-width="3" marker-end="url(#arR)"/>
  <rect x="734" y="16" width="364" height="98" rx="12" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="916" y="56" text-anchor="middle" font-size="21" font-weight="800" fill="#1f6b40">✓ Both ok → COMMIT</text>
  <text x="916" y="88" text-anchor="middle" font-size="17" fill="#555">Stamp “posted” — both entries permanent</text>
  <rect x="734" y="154" width="364" height="98" rx="12" fill="#fdf0ee" stroke="#c0392b" stroke-width="2.5"/>
  <text x="916" y="194" text-anchor="middle" font-size="21" font-weight="800" fill="#a52a1d">✗ Crash / error → ROLLBACK</text>
  <text x="916" y="226" text-anchor="middle" font-size="17" fill="#555">Tear up slip — neither entry lands</text>
</svg>`;

/* ── SVG #2: CGLIB proxy & PlatformTransactionManager architecture ── */
const proxyArch = () => `<svg viewBox="0 0 1110 272" width="1110" height="272" font-family="Arial">
  <defs>
    <marker id="arP" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#b85a2b"/></marker>
    <marker id="arBl" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#336791"/></marker>
  </defs>
  <rect x="10" y="84" width="170" height="106" rx="12" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <text x="95" y="128" text-anchor="middle" font-size="22" font-weight="800" fill="#245077">Caller</text>
  <text x="95" y="158" text-anchor="middle" font-size="16" fill="#555">Controller / Test</text>
  <line x1="180" y1="137" x2="286" y2="137" stroke="#b85a2b" stroke-width="3" marker-end="url(#arP)"/>
  <text x="234" y="123" text-anchor="middle" font-size="16" font-family="Menlo,monospace" fill="#b85a2b" font-weight="700">datCap()</text>
  <rect x="292" y="12" width="460" height="248" rx="14" fill="#fff7ef" stroke="#e08a1e" stroke-width="3" stroke-dasharray="8 5"/>
  <text x="522" y="42" text-anchor="middle" font-size="18" font-weight="800" font-family="Menlo,monospace" fill="#b85a2b">BookingService$$SpringCGLIB$$0</text>
  <text x="522" y="64" text-anchor="middle" font-size="16" fill="#777">generated proxy subclass injected by Spring</text>
  <rect x="308" y="84" width="154" height="52" rx="9" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2"/>
  <text x="385" y="116" text-anchor="middle" font-size="18" font-weight="800" fill="#1f6b40">1. BEGIN</text>
  <rect x="308" y="186" width="154" height="56" rx="9" fill="#fff3c4" stroke="#b85a2b" stroke-width="2"/>
  <text x="385" y="210" text-anchor="middle" font-size="17" font-weight="800" fill="#9a4a12">3. COMMIT</text>
  <text x="385" y="232" text-anchor="middle" font-size="16" font-weight="700" fill="#c0392b">or ROLLBACK</text>
  <rect x="506" y="90" width="228" height="144" rx="12" fill="#fff" stroke="#336791" stroke-width="2.5"/>
  <text x="620" y="128" text-anchor="middle" font-size="19" font-weight="800" fill="#245077">2. Real Target</text>
  <text x="620" y="160" text-anchor="middle" font-size="18" font-family="Menlo,monospace" fill="#333">BookingService</text>
  <text x="620" y="192" text-anchor="middle" font-size="16" fill="#666">runs your Java code</text>
  <text x="620" y="216" text-anchor="middle" font-size="16" fill="#666">&amp; repository calls</text>
  <path d="M462,110 L502,134" stroke="#b85a2b" stroke-width="2.5" marker-end="url(#arP)"/>
  <path d="M502,190 L464,212" stroke="#b85a2b" stroke-width="2.5" marker-end="url(#arP)"/>
  <line x1="752" y1="68" x2="812" y2="68" stroke="#336791" stroke-width="3" marker-end="url(#arBl)"/>
  <rect x="818" y="16" width="282" height="106" rx="12" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <text x="959" y="50" text-anchor="middle" font-size="19" font-weight="800" fill="#245077">JpaTransactionManager</text>
  <text x="959" y="76" text-anchor="middle" font-size="16" fill="#555">PlatformTransactionManager</text>
  <text x="959" y="102" text-anchor="middle" font-size="16" fill="#333">binds 1 connection to thread</text>
  <line x1="959" y1="122" x2="959" y2="162" stroke="#336791" stroke-width="3" marker-end="url(#arBl)"/>
  <text x="974" y="148" font-size="16" font-weight="700" fill="#245077">JDBC</text>
  <rect x="818" y="168" width="282" height="92" rx="12" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="959" y="206" text-anchor="middle" font-size="21" font-weight="800" fill="#1f6b40">PostgreSQL 16.15</text>
  <text x="959" y="238" text-anchor="middle" font-size="16" font-family="Menlo,monospace" fill="#555">BEGIN · SQL · ROLLBACK</text>
</svg>`;

/* ── SVG #2b: No @Transactional mini-tx timeline ── */
const noTxTimeline = () => `<svg viewBox="0 0 1110 100" width="1110" height="100" font-family="Arial">
  <defs>
    <marker id="arN1" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#b85a2b"/></marker>
    <marker id="arN2" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#c0392b"/></marker>
  </defs>
  <rect x="10" y="10" width="326" height="80" rx="10" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <text x="173" y="42" text-anchor="middle" font-size="17" font-weight="800" font-family="Menlo,monospace" fill="#245077">save("NET-02", email)</text>
  <text x="173" y="72" text-anchor="middle" font-size="16" fill="#555">mini-tx: BEGIN → INSERT</text>
  <line x1="336" y1="50" x2="378" y2="50" stroke="#b85a2b" stroke-width="3" marker-end="url(#arN1)"/>
  <rect x="384" y="10" width="232" height="80" rx="10" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="500" y="42" text-anchor="middle" font-size="19" font-weight="800" fill="#1f6b40">Mini-tx COMMIT</text>
  <text x="500" y="72" text-anchor="middle" font-size="16" fill="#555">persisted right away</text>
  <line x1="616" y1="50" x2="658" y2="50" stroke="#c0392b" stroke-width="3" marker-end="url(#arN2)"/>
  <rect x="664" y="10" width="214" height="80" rx="10" fill="#fdf0ee" stroke="#c0392b" stroke-width="2.5"/>
  <text x="771" y="42" text-anchor="middle" font-size="18" font-weight="800" fill="#a52a1d">throw Exception</text>
  <text x="771" y="72" text-anchor="middle" font-size="16" fill="#555">arrives after commit</text>
  <line x1="878" y1="50" x2="918" y2="50" stroke="#c0392b" stroke-width="3" marker-end="url(#arN2)"/>
  <rect x="924" y="10" width="176" height="80" rx="10" fill="#c0392b"/>
  <text x="1012" y="42" text-anchor="middle" font-size="18" font-weight="800" fill="#fff">Half-done DB</text>
  <text x="1012" y="72" text-anchor="middle" font-size="16" fill="#ffe5e2">NET-02 stays!</text>
</svg>`;

/* ── SVG #3: Exception rollback decision tree ── */
const rollbackTree = () => `<svg viewBox="0 0 1110 174" width="1110" height="174" font-family="Arial">
  <defs>
    <marker id="arT" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#404040"/></marker>
    <marker id="arTG" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#2f7d4f"/></marker>
    <marker id="arTR" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#c0392b"/></marker>
  </defs>
  <rect x="10" y="48" width="212" height="78" rx="12" fill="#fffaf5" stroke="#b85a2b" stroke-width="2.5"/>
  <text x="116" y="82" text-anchor="middle" font-size="20" font-weight="800" fill="#b85a2b">Exception thrown</text>
  <text x="116" y="108" text-anchor="middle" font-size="16" fill="#555">exits @Transactional</text>
  <path d="M222,76 L282,44" stroke="#2f7d4f" stroke-width="3" marker-end="url(#arTG)"/>
  <path d="M222,98 L282,130" stroke="#c0392b" stroke-width="3" marker-end="url(#arTR)"/>
  <rect x="288" y="8" width="444" height="70" rx="10" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="510" y="38" text-anchor="middle" font-size="20" font-weight="800" fill="#1f6b40">RuntimeException / Error</text>
  <text x="510" y="64" text-anchor="middle" font-size="17" fill="#555">unchecked — e.g. IllegalStateException</text>
  <line x1="732" y1="43" x2="804" y2="43" stroke="#2f7d4f" stroke-width="3" marker-end="url(#arTG)"/>
  <rect x="810" y="10" width="290" height="66" rx="10" fill="#2f7d4f"/>
  <text x="955" y="42" text-anchor="middle" font-size="21" font-weight="800" fill="#fff">✓ ROLLBACK</text>
  <text x="955" y="64" text-anchor="middle" font-size="16" fill="#dff3e7">Spring default</text>
  <rect x="288" y="96" width="444" height="70" rx="10" fill="#fdf0ee" stroke="#c0392b" stroke-width="2.5"/>
  <text x="510" y="126" text-anchor="middle" font-size="20" font-weight="800" fill="#a52a1d">Checked Exception</text>
  <text x="510" y="152" text-anchor="middle" font-size="17" fill="#555">extends Exception — e.g. HetPhongException</text>
  <line x1="732" y1="131" x2="804" y2="131" stroke="#c0392b" stroke-width="3" marker-end="url(#arTR)"/>
  <rect x="810" y="96" width="290" height="70" rx="10" fill="#c0392b"/>
  <text x="955" y="127" text-anchor="middle" font-size="20" font-weight="800" fill="#fff">⚠ COMMIT (default!)</text>
  <text x="955" y="153" text-anchor="middle" font-size="16" fill="#ffe5e2">rollbackFor → ROLLBACK</text>
</svg>`;

/* ── SVG #4: Self-invocation bypasses the proxy ── */
const selfInvokeSvg = () => `<svg viewBox="0 0 1110 206" width="1110" height="206" font-family="Arial">
  <defs>
    <marker id="arS" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#b85a2b"/></marker>
    <marker id="arSR" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#c0392b"/></marker>
  </defs>
  <rect x="10" y="64" width="136" height="78" rx="12" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <text x="78" y="98" text-anchor="middle" font-size="21" font-weight="800" fill="#245077">Caller</text>
  <text x="78" y="124" text-anchor="middle" font-size="16" fill="#555">external bean</text>
  <line x1="146" y1="103" x2="268" y2="103" stroke="#b85a2b" stroke-width="3" marker-end="url(#arS)"/>
  <text x="208" y="90" text-anchor="middle" font-size="16" font-family="Menlo,monospace" font-weight="700" fill="#b85a2b">goiNoiBo()</text>
  <rect x="274" y="8" width="826" height="190" rx="14" fill="#fff7ef" stroke="#e08a1e" stroke-width="3" stroke-dasharray="8 5"/>
  <text x="292" y="34" font-size="17" font-weight="800" font-family="Menlo,monospace" fill="#b85a2b">BookingService$$SpringCGLIB$$0  (Proxy)</text>
  <rect x="290" y="66" width="180" height="74" rx="10" fill="#fff" stroke="#e08a1e" stroke-width="2"/>
  <text x="380" y="98" text-anchor="middle" font-size="16" font-weight="800" fill="#b85a2b">No @Transactional</text>
  <text x="380" y="124" text-anchor="middle" font-size="16" fill="#555">forwards directly</text>
  <line x1="470" y1="103" x2="520" y2="103" stroke="#b85a2b" stroke-width="3" marker-end="url(#arS)"/>
  <rect x="526" y="44" width="556" height="138" rx="12" fill="#fff" stroke="#336791" stroke-width="2.5"/>
  <text x="804" y="70" text-anchor="middle" font-size="18" font-weight="800" fill="#245077">Real BookingService instance (this)</text>
  <rect x="544" y="84" width="182" height="84" rx="10" fill="#eef4fa" stroke="#336791" stroke-width="2"/>
  <text x="635" y="118" text-anchor="middle" font-size="17" font-weight="800" font-family="Menlo,monospace" fill="#245077">goiNoiBo()</text>
  <text x="635" y="148" text-anchor="middle" font-size="16" fill="#c0392b" font-weight="700">tx active: false</text>
  <line x1="726" y1="126" x2="862" y2="126" stroke="#c0392b" stroke-width="3.5" marker-end="url(#arSR)"/>
  <text x="794" y="113" text-anchor="middle" font-size="16" font-weight="800" font-family="Menlo,monospace" fill="#c0392b">this.</text>
  <text x="794" y="152" text-anchor="middle" font-size="16" font-weight="800" fill="#c0392b">skips proxy!</text>
  <rect x="868" y="84" width="196" height="84" rx="10" fill="#fdf0ee" stroke="#c0392b" stroke-width="2"/>
  <text x="966" y="108" text-anchor="middle" font-size="16" font-weight="800" fill="#a52a1d">@Transactional</text>
  <text x="966" y="132" text-anchor="middle" font-size="17" font-weight="800" font-family="Menlo,monospace" fill="#333">datCapCoLog()</text>
  <text x="966" y="156" text-anchor="middle" font-size="16" font-weight="700" fill="#c0392b">tx active: false!</text>
</svg>`;

/* ── SVG #5: readOnly = true two-layer effect ── */
const readOnlySvg = () => `<svg viewBox="0 0 1110 170" width="1110" height="170" font-family="Arial">
  <defs>
    <marker id="arO1" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#336791"/></marker>
    <marker id="arO2" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#e08a1e"/></marker>
  </defs>
  <rect x="10" y="38" width="260" height="94" rx="12" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="140" y="76" text-anchor="middle" font-size="19" font-weight="800" font-family="Menlo,monospace" fill="#1f6b40">@Transactional</text>
  <text x="140" y="106" text-anchor="middle" font-size="19" font-weight="800" font-family="Menlo,monospace" fill="#1f6b40">(readOnly = true)</text>
  <path d="M270,70 L334,42" stroke="#336791" stroke-width="3" marker-end="url(#arO1)"/>
  <path d="M270,100 L334,128" stroke="#e08a1e" stroke-width="3" marker-end="url(#arO2)"/>
  <rect x="340" y="6" width="760" height="72" rx="10" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <text x="362" y="34" font-size="19" font-weight="800" fill="#245077">Layer 1 · Hibernate Session</text>
  <text x="362" y="62" font-size="17" fill="#404040">Dirty checking OFF · no entity snapshot · in-memory edits never flushed</text>
  <rect x="340" y="92" width="760" height="72" rx="10" fill="#fff7ef" stroke="#e08a1e" stroke-width="2.5"/>
  <text x="362" y="120" font-size="19" font-weight="800" fill="#b85a2b">Layer 2 · JDBC + PostgreSQL</text>
  <text x="362" y="148" font-size="17" fill="#404040">Sends BEGIN READ ONLY · DB refuses INSERT (25006) · read-replica signal</text>
</svg>`;

/* ── SVG #6: HikariCP connection pool starvation timeline ── */
const poolStarvation = () => `<svg viewBox="0 0 1110 296" width="1110" height="296" font-family="Arial">
  <text x="555" y="24" text-anchor="middle" font-size="18" font-weight="800" fill="#404040">30 simultaneous requests · HikariCP pool = 10 connections · 2 s sleep inside @Transactional</text>
  <line x1="200" y1="42" x2="200" y2="246" stroke="#d0d0d0" stroke-width="1.5"/>
  <line x1="360" y1="42" x2="360" y2="246" stroke="#ececec" stroke-width="1.5"/>
  <line x1="520" y1="42" x2="520" y2="246" stroke="#d0d0d0" stroke-width="1.5"/>
  <line x1="680" y1="42" x2="680" y2="262" stroke="#c0392b" stroke-width="3" stroke-dasharray="7 5"/>
  <line x1="840" y1="42" x2="840" y2="246" stroke="#d0d0d0" stroke-width="1.5"/>
  <line x1="200" y1="246" x2="852" y2="246" stroke="#666" stroke-width="2"/>
  <text x="200" y="268" text-anchor="middle" font-size="17" fill="#555">0s</text>
  <text x="360" y="268" text-anchor="middle" font-size="17" fill="#555">1s</text>
  <text x="520" y="268" text-anchor="middle" font-size="17" fill="#555">2s</text>
  <text x="680" y="288" text-anchor="middle" font-size="17" font-weight="800" fill="#c0392b">3s timeout</text>
  <text x="840" y="268" text-anchor="middle" font-size="17" fill="#555">4s</text>
  <text x="186" y="84" text-anchor="end" font-size="18" font-weight="800" fill="#1f6b40">Requests 1–10</text>
  <rect x="200" y="54" width="320" height="48" rx="8" fill="#2f7d4f"/>
  <text x="360" y="84" text-anchor="middle" font-size="17" font-weight="700" fill="#fff">hold all 10 conns (2s sleep)</text>
  <rect x="866" y="58" width="232" height="40" rx="8" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2"/>
  <text x="982" y="84" text-anchor="middle" font-size="18" font-weight="800" fill="#1f6b40">10 × HTTP 200</text>
  <text x="186" y="148" text-anchor="end" font-size="18" font-weight="800" fill="#245077">Requests 11–20</text>
  <rect x="200" y="118" width="320" height="48" rx="8" fill="#eef4fa" stroke="#336791" stroke-width="2" stroke-dasharray="6 4"/>
  <text x="360" y="148" text-anchor="middle" font-size="17" fill="#245077">waiting in queue (2s)</text>
  <rect x="520" y="118" width="320" height="48" rx="8" fill="#336791"/>
  <text x="680" y="148" text-anchor="middle" font-size="17" font-weight="700" fill="#fff">hold 10 conns (2s sleep)</text>
  <rect x="866" y="122" width="232" height="40" rx="8" fill="#eef4fa" stroke="#336791" stroke-width="2"/>
  <text x="982" y="148" text-anchor="middle" font-size="18" font-weight="800" fill="#245077">10 × HTTP 200</text>
  <text x="186" y="212" text-anchor="end" font-size="18" font-weight="800" fill="#a52a1d">Requests 21–30</text>
  <rect x="200" y="182" width="480" height="48" rx="8" fill="#fdf0ee" stroke="#c0392b" stroke-width="2.5"/>
  <text x="440" y="212" text-anchor="middle" font-size="17" font-weight="700" fill="#a52a1d">waiting &gt; 3000ms → HikariPool timeout!</text>
  <rect x="866" y="186" width="232" height="40" rx="8" fill="#fdf0ee" stroke="#c0392b" stroke-width="2.5"/>
  <text x="982" y="212" text-anchor="middle" font-size="18" font-weight="800" fill="#a52a1d">10 × HTTP 500</text>
</svg>`;

/* ── SVG #7: Lost update race under READ COMMITTED ── */
const raceLostUpdate = () => `<svg viewBox="0 0 540 272" width="540" height="272" font-family="Arial">
  <rect x="180" y="4" width="180" height="34" rx="8" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2"/>
  <text x="270" y="27" text-anchor="middle" font-size="17" font-weight="800" fill="#1f6b40">DB wallet: 500 pts</text>
  <text x="131" y="58" text-anchor="middle" font-size="17" font-weight="800" fill="#245077">Thread 1 (Tx 1)</text>
  <text x="409" y="58" text-anchor="middle" font-size="17" font-weight="800" fill="#b85a2b">Thread 2 (Tx 2)</text>
  <rect x="8" y="68" width="246" height="44" rx="8" fill="#eef4fa" stroke="#336791" stroke-width="2"/>
  <text x="131" y="96" text-anchor="middle" font-size="16" font-family="Menlo,monospace" font-weight="700" fill="#245077">BEGIN · SELECT → 500</text>
  <rect x="286" y="68" width="246" height="44" rx="8" fill="#fff7ef" stroke="#e08a1e" stroke-width="2"/>
  <text x="409" y="96" text-anchor="middle" font-size="16" font-family="Menlo,monospace" font-weight="700" fill="#b85a2b">BEGIN · SELECT → 500</text>
  <rect x="8" y="122" width="246" height="44" rx="8" fill="#eef4fa" stroke="#336791" stroke-width="2"/>
  <text x="131" y="150" text-anchor="middle" font-size="16" font-weight="700" fill="#333">500 ≥ 100 ✓ → set 400</text>
  <rect x="286" y="122" width="246" height="44" rx="8" fill="#fff7ef" stroke="#e08a1e" stroke-width="2"/>
  <text x="409" y="150" text-anchor="middle" font-size="16" font-weight="700" fill="#333">500 ≥ 100 ✓ → set 400</text>
  <rect x="8" y="176" width="246" height="44" rx="8" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2"/>
  <text x="131" y="204" text-anchor="middle" font-size="16" font-family="Menlo,monospace" font-weight="700" fill="#1f6b40">UPDATE 400 · COMMIT</text>
  <rect x="286" y="176" width="246" height="44" rx="8" fill="#fdf0ee" stroke="#c0392b" stroke-width="2"/>
  <text x="409" y="204" text-anchor="middle" font-size="16" font-family="Menlo,monospace" font-weight="700" fill="#a52a1d">UPDATE 400 · COMMIT</text>
  <rect x="8" y="230" width="524" height="38" rx="8" fill="#c0392b"/>
  <text x="270" y="255" text-anchor="middle" font-size="17" font-weight="800" fill="#fff">Lost update: 2 bookings, wallet = 400 (not 300!)</text>
</svg>`;

/* ── Thin-stroke SVG icons for icards ── */
const icProxy = iconSvg('<rect x="3" y="3" width="18" height="18" rx="3" stroke-dasharray="3 2"/><rect x="7" y="7" width="10" height="10" rx="2"/>', '#336791');
const icUndo  = iconSvg('<path d="M3 10h11a5 5 0 1 1 0 10h-3"/><path d="M7 6L3 10l4 4"/>', '#2f7d4f');
const icSelf  = iconSvg('<path d="M17 12a5 5 0 1 1-2.5-4.3"/><path d="M15 4v4h4"/>', '#c0392b');
const icEye   = iconSvg('<path d="M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>', '#336791');
const icClock = iconSvg('<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>', '#e08a1e');
const icBolt  = iconSvg('<path d="M13 2L4 14h7l-1 8 9-12h-7l1-8z"/>', '#c0392b');
const icLock  = iconSvg('<rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/>', '#2f7d4f');
const icTag   = iconSvg('<path d="M4 12V4h8l8 8-8 8-8-8z"/><circle cx="9" cy="9" r="1.5"/>', '#336791');
const icShield= iconSvg('<path d="M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6l8-3z"/><path d="M9 12l2 2 4-4"/>', '#2f7d4f');
const icWarn  = iconSvg('<path d="M12 3L2 20h20L12 3z"/><path d="M12 10v4"/><circle cx="12" cy="17" r=".8"/>', '#c0392b');
const icCode  = iconSvg('<path d="M8 7l-5 5 5 5"/><path d="M16 7l5 5-5 5"/><path d="M14 4l-4 16"/>', '#336791');
const icPulse = iconSvg('<path d="M3 12h4l3-7 4 14 3-7h4"/>', '#e08a1e');

export const slides = lamDeck({ chuong: 'Chapter 6 — Spring Data JPA +…', bai: '6.5' }, [
  /* 1. Cover */
  { cover: true, t: 'Transactions with<br>@Transactional', sub: 'All-or-nothing atomicity, CGLIB proxy rules, readOnly,<br>pool starvation — and why a transaction is not a lock.' },

  /* 2. Learning goals */
  { t: 'What you will get from this lesson', body: `
${icards([
  [icProxy, 'CGLIB proxy', 'How the generated proxy &amp; <b>JpaTransactionManager</b> run BEGIN / COMMIT / ROLLBACK.'],
  [icUndo, 'Rollback rules', 'Why <b>RuntimeException</b> rolls back while a checked <b>Exception</b> commits by default.'],
  [icSelf, 'Self-invocation', 'Why calling <b>this.method()</b>, <b>private</b>, or <b>new</b> silently skips the proxy.'],
  [icEye, 'readOnly = true', 'Hibernate skips dirty checking <b>and</b> PostgreSQL enforces <b>BEGIN READ ONLY</b>.'],
  [icClock, 'Pool starvation', 'Why a 2 s external call inside a transaction exhausts HikariCP’s 10 connections.'],
  [icBolt, 'Not a lock', 'Why 10 concurrent <b>@Transactional</b> calls still double-spend (Flexcoin, 2014).'],
], 3, { fs: 18 })}
${box('Verified on a real stack', 'Every output and SQL log in this deck was captured from <b>Spring Boot 4.1.2 · Hibernate 7.4.13 · HikariCP 7.0.2 · PostgreSQL 16.15</b> (' + c('log_statement=all') + ') and <b>Prisma 7.10.1</b>.', 'lam')}` },

  /* 3. Everyday example first */
  { t: 'Everyday example first: the bank teller’s draft slip', body: `
${bankSlip()}
<p style="font-size:22px;margin:0">A bank transfer is two entries: take 100 from A, add 100 to B. The teller writes both on a draft slip and only stamps <b>“posted” (COMMIT)</b> when both succeed; if anything fails, the slip is torn up <b>(ROLLBACK)</b>.</p>
${two(
  box('ACID — the database’s promise', '<b>A</b>tomicity · <b>C</b>onsistency · <b>I</b>solation · <b>D</b>urability. A transaction is the all-or-nothing unit of work.', 'lam'),
  box('What the stamp does NOT stop', 'If <b>two tellers</b> both read “balance 500” at the same moment and both pay out, the ledger is wrong — that is <b>concurrency</b>.', 'do2')
)}` },

  /* 4. How @Transactional works */
  { t: 'How @Transactional works: the CGLIB proxy', body: `
${proxyArch()}
${two(
  box('Bean class at runtime', 'Spring does not inject plain ' + c('BookingService') + '. The demo printed ' + c('BookingService$$SpringCGLIB$$0') + ' — a generated subclass that wraps every annotated public method.', 'lam'),
  box('Who runs the transaction?', 'The annotation only marks the method. The proxy asks ' + c('PlatformTransactionManager') + ' (' + c('JpaTransactionManager') + ') to begin, commit, or roll back.', 'xanh')
)}` },

  /* 5. Case 1: @Transactional + RuntimeException */
  { t: 'Case 1: @Transactional + RuntimeException ⇒ ROLLBACK', body: `
${java(`@Transactional
public void datCap(String email) {
    bookings.save(new Booking("IOT-01", email));
    bookings.save(new Booking("IOT-01", null)); // giả lập lỗi giữa chừng
    throw new IllegalStateException("buổi 2 trùng lịch");
}`, { sm: true, hl: [1, 5] })}
${two(
  term(`=== 1. @Transactional + RuntimeException
   bắt được: buổi 2 trùng lịch
   bảng bookings: (trống)`, { sm: true, title: 'E65App console', hl: [3] }),
  term(`02:09:06.825 [120] LOG:  statement: BEGIN
02:09:06.826 [120] LOG:  execute …: insert into bookings …
02:09:06.834 [120] LOG:  execute …: insert into bookings …
02:09:06.837 [120] LOG:  execute S_2: ROLLBACK`, { sm: true, title: 'PostgreSQL 16.15 · log_statement=all', hl: [4] }),
  'r46')}
${box('Atomicity — the “A” in ACID', 'PostgreSQL ran ' + c('BEGIN') + ', two ' + c('INSERT') + ' statements, then ' + c('ROLLBACK') + ' when ' + c('IllegalStateException') + ' escaped. The table stayed empty.', 'xanh')}` },

  /* 6. Case 2: No @Transactional */
  { t: 'Case 2: No @Transactional ⇒ half-done work', body: `
${two(
  java(`/** Cùng việc nhưng KHÔNG có @Transactional. */
public void datCapKhongTx(String email) {
  bookings.save(new Booking("NET-02", email));
  throw new IllegalStateException("buổi 2 trùng lịch");
}`, { sm: true, hl: [3] }),
  term(`02:09:06.850 LOG:  statement: BEGIN
02:09:06.851 LOG:  execute …: insert into bookings …
02:09:06.852 LOG:  execute S_1: COMMIT
=== 2. KHÔNG @Transactional
   bắt được: buổi 2 trùng lịch
   bảng bookings: NET-02:binh@…`, { sm: true, title: 'PostgreSQL log + console', hl: [3, 6] })
)}
${noTxTimeline()}
${vsd(
  `<p style="font-size:20px;margin:0">Spring Data’s ${c('save()')} has its <b>own tiny transaction</b> (${c('BEGIN')} → ${c('INSERT')} → ${c('COMMIT')}).</p><p style="font-size:19px;margin:6px 0 0">The crash arrives <b>after</b> commit, leaving ${c('NET-02:binh')} stranded — a debit with no credit.</p>`,
  `<p style="font-size:20px;margin:0">Put ${c('@Transactional')} on the <b>service method</b> that represents <b>one business operation</b>.</p><p style="font-size:19px;margin:6px 0 0">Not on each repository call, and not on the HTTP controller.</p>`,
  '✗ Without @Transactional on service', '✓ Where @Transactional belongs'
)}` },

  /* 7. Trap 1: Checked exception */
  { t: 'Trap #1: Checked exception ⇒ COMMIT (!)', body: `
${rollbackTree()}
${two(
  java(`@Transactional
public void datCapChecked(String email)
    throws HetPhongException {
  bookings.save(new Booking("AI-03", email));
  throw new HetPhongException("phòng AI-03 hết chỗ");
}`, { sm: true, hl: [1, 5] }),
  java(`@Transactional(rollbackFor = Exception.class)
public void datCapCheckedSua(String email)
    throws HetPhongException {
  bookings.save(new Booking("AI-03", email + ".sua"));
  throw new HetPhongException("phòng AI-03 hết chỗ");
}`, { sm: true, hl: [1] })
)}
${box('Surprising default', 'Because ' + c('HetPhongException extends Exception') + ' is <b>checked</b>, Spring commits the insert unless you declare ' + c('rollbackFor') + '.', 'do2')}` },

  /* 8. Proof in PostgreSQL log: Case 3 vs 3b */
  { t: 'Proof in PostgreSQL log: checked exception vs rollbackFor', body: `
${two(
  term(`=== 3. @Transactional + checked exception
   bắt được: phòng AI-03 hết chỗ
   bảng bookings: NET-02:binh@…, AI-03:chi@…

--- PostgreSQL log
02:09:06.857 LOG:  statement: BEGIN
02:09:06.857 LOG:  execute …: insert into bookings …
02:09:06.859 LOG:  execute S_1: COMMIT`, { sm: true, title: 'Case 3 · default @Transactional', hl: [3, 8] }),
  term(`=== 3b. rollbackFor = Exception.class
   bắt được: phòng AI-03 hết chỗ
   bảng bookings: NET-02:binh@…, AI-03:chi@…

--- PostgreSQL log
02:09:06.864 LOG:  statement: BEGIN
02:09:06.864 LOG:  execute S_3: insert into bookings …
02:09:06.865 LOG:  execute S_2: ROLLBACK`, { sm: true, title: 'Case 3b · rollbackFor = Exception.class', hl: [8] })
)}
${two(
  box('Why did Spring pick this rule?', 'Inherited from EJB: checked exceptions were treated as expected business outcomes, while ' + c('RuntimeException') + ' / ' + c('Error') + ' signalled unexpected failure.', 'lam'),
  box('How teams prevent the bug', 'Add ' + c('rollbackFor = Exception.class') + ' — or make business exceptions <b>unchecked</b> (' + c('extends RuntimeException') + ', Lesson 1.4).', 'xanh')
)}` },

  /* 9. Trap 2: Self-invocation */
  { t: 'Trap #2: Self-invocation (this.method()) skips the proxy', body: `
${selfInvokeSvg()}
${two(
  java(`public void goiNoiBo(String email) {
  System.out.println("goiNoiBo: có giao dịch? "
      + isActualTransactionActive());
  datCapCoLog(email); // calls on this!
}
@Transactional
public void datCapCoLog(String email) {
  bookings.save(new Booking("LAB-NB", email));
  throw new IllegalStateException("buổi 2 trùng lịch");
}`, { sm: true, hl: [4, 6] }),
  cot(
    term(`=== 4. Gọi nội bộ this.datCapCoLog()
goiNoiBo: có giao dịch? false
datCapCoLog: có giao dịch? false
   bắt được: buổi 2 trùng lịch
   bảng bookings: …, LAB-NB:em@…`, { sm: true, title: 'E65App console', hl: [2, 3, 5] }),
    box('Why LAB-NB:em survived', c('this') + ' is the plain target object. The call never entered the CGLIB proxy, so only ' + c('save()') + '’s own mini-tx committed.', 'do2')
  )
)}` },

  /* 10. Experiment 7: One method, three callers */
  { t: 'One method, three callers: this, self (proxy), and new', body: `
${two(
  java(`@Service
public class DatService {
  @Autowired @Lazy private DatService self;
  public void quaThis(String e) { datCap(e); }
  public void quaSelf(String e) { self.datCap(e); }

  @Transactional
  public void datCap(String email) {
    bookings.save(new Booking("LAB-YT", email));
    throw new IllegalStateException("buổi 2 trùng lịch");
  }
}`, { sm: true, hl: [3, 4, 5] }),
  term(`this.getClass() = DatService
self.getClass() = DatService$$SpringCGLIB$$0
=== A. gọi datCap() qua this
datCap: có giao dịch? false
=== B. gọi datCap() qua self (proxy)
datCap: có giao dịch? true
=== C. tự new DatService(repo) rồi gọi datCap()
datCap: có giao dịch? false`, { sm: true, title: 'E65YtApp (Laur Spilca & Marco Behler demo)', hl: [1, 2, 6] })
)}
${bang(['Caller', 'Runtime class', 'Tx active?', 'PostgreSQL log', 'Row after throw'], [
  ['A · via ' + c('this'), c('DatService'), '<span class="do">false</span>', 'BEGIN · insert · <b>COMMIT</b>', c('a@…') + ' stays'],
  ['B · via ' + c('self') + ' (@Lazy)', c('DatService$$SpringCGLIB$$0'), '<span class="xanh">true</span>', 'BEGIN · insert · <b>ROLLBACK</b>', 'no ' + c('b@…') + ' row'],
  ['C · ' + c('new DatService(repo)'), c('DatService') + ' (unmanaged)', '<span class="do">false</span>', 'BEGIN · insert · <b>COMMIT</b>', c('c@…') + ' stays'],
], { co: 18, crit: true, hl: [1] })}` },

  /* 11. Four reasons @Transactional is ignored + clean fixes */
  { t: 'Why @Transactional is ignored — and clean fixes', body: `
${icards([
  [icSelf, '1 · Self-invocation via this', 'Calling an annotated method inside the same bean bypasses the CGLIB proxy completely.'],
  [icLock, '2 · private or final methods', 'CGLIB works by generating a <b>subclass</b> — it cannot override ' + c('private') + ' or ' + c('final') + ' methods.'],
  [icWarn, '3 · Created with new', 'An object instantiated via ' + c('new DatService(repo)') + ' is never managed or proxied by Spring.'],
  [icUndo, '4 · Swallowed exception', 'Catching the exception inside the method without rethrowing hides the failure from the proxy.'],
], 2, { fs: 20 })}
${two(
  box('Clean fixes (3 ways)', `<ul style="font-size:19px;gap:5px;margin-top:4px">
<li>Put ${c('@Transactional')} on the <b>public entry method</b> (Lab 6.6: ${c('datLo')} calls ${c('dat')}).</li>
<li>Move the transactional method to <b>another Spring bean</b>.</li>
<li>Use ${c('TransactionTemplate')} explicitly for fine-grained boundaries.</li>
</ul>`, 'xanh'),
  box('Why avoid @Lazy self-injection?', 'Injecting ' + c('@Autowired @Lazy self') + ' proves how CGLIB proxies work, but it hides a <b>design smell</b> (two responsibilities in one bean) and complicates unit tests.', 'lam'),
  'r64'
)}` },

  /* 12. readOnly = true */
  { t: '@Transactional(readOnly = true): two real protections', body: `
${readOnlySvg()}
${two(
  java(`@Transactional(readOnly = true)
public void chiDoc() {
  Wallet w = wallets.findById(1L).orElseThrow();
  w.setPoints(999_999); // no dirty checking
}
@Transactional(readOnly = true)
public void chiDocMaGhi() {
  bookings.save(new Booking("RO-01", "x@…"));
  bookings.flush();
}`, { sm: true, hl: [1, 4, 6] }),
  term(`=== 5. readOnly = true rồi sửa entity
chiDoc: đã set 999999 trong bộ nhớ
   điểm trong CSDL: 500
=== 5b. readOnly = true rồi INSERT
… LOG:  statement: BEGIN READ ONLY
… ERROR:  cannot execute INSERT in a read-only transaction
WARN  error : HHH000247: ErrorCode: 0, SQLState: 25006`, { sm: true, title: 'E65App + PostgreSQL log', hl: [3, 5, 6] })
)}
${box('Best practice', 'Mark query service methods ' + c('@Transactional(readOnly = true)') + ': saves Hibernate snapshot RAM, blocks accidental writes at the DB level, and enables primary/replica routing.', 'xanh')}` },

  /* 13. Trap 3: Long transactions starve the pool */
  { t: 'Trap #3: Long transactions starve the connection pool', body: `
${poolStarvation()}
${two(
  box('Why did 10 requests get HTTP 500?', 'A transaction holds <b>one DB connection from BEGIN to COMMIT</b>. While all 10 HikariCP connections slept 2&nbsp;s, the database CPU sat idle and requests 21–30 timed out at 3000&nbsp;ms.', 'do2'),
  box('Rule: keep transactions short', '<b>Never</b> put HTTP calls, emails, file/S3 uploads, or ' + c('Thread.sleep') + ' inside ' + c('@Transactional') + '. Read → call outside → open a short tx to write.', 'xanh')
)}` },

  /* 14. Pool starvation benchmark */
  { t: 'Benchmark: 2 s external call inside vs outside @Transactional', body: `
${two(
  java(`/** 2 s gateway INSIDE tx ⇒ holds 1 DB conn 2 s */
@Transactional
public void thanhToanCham()
    throws InterruptedException {
  wallets.findById(1L);
  Thread.sleep(2000);
}`, { sm: true, hl: [2, 6] }),
  java(`/** Slow call OUTSIDE tx ⇒ brief DB borrow only */
public void thanhToanNhanh()
    throws InterruptedException {
  Thread.sleep(2000);
  wallets.findById(1L);
}`, { sm: true, hl: [4] })
)}
${vsd(
  term(`$ seq 30 | xargs -P 30 … POST localhost:41880/pay/cham
     20 200
     10 500
tổng thời gian: 4.16 s
HikariPool-1 - Connection is not available,
request timed out after 3000ms
(total=10, active=10, idle=0, waiting=8)`, { sm: true, title: 'pool=10 · timeout=3000ms · virtual threads', hl: [3, 5] }),
  term(`$ seq 30 | xargs -P 30 … POST localhost:41880/pay/nhanh
     30 200
tổng thời gian: 2.09 s`, { sm: true, title: 'same 30 requests · slow call moved outside', hl: [2, 3] }) +
  `<p style="font-size:19px;margin:10px 0 0;color:#1f6b40"><b>30/30 succeeded in 2.09 s</b> — half the wall time, zero 500s, without enlarging the pool.</p>`,
  '✗ /pay/cham — slow call inside @Transactional', '✓ /pay/nhanh — slow call outside @Transactional'
)}` },

  /* 15. Hacker corner: @Transactional does not stop a race */
  { t: '🕵️ Hacker corner: @Transactional is NOT a lock', body: `
${two(
  java(`@Transactional
public boolean truDiem(long walletId) {
  Wallet w = wallets.findById(walletId)
      .orElseThrow();
  if (w.getPoints() < 100) return false;
  try { Thread.sleep(50); }
  catch (InterruptedException e) { … }
  w.setPoints(w.getPoints() - 100);
  bookings.save(new Booking("IOT-01",
      "vi-" + walletId));
  return true;
}`, { sm: true, hl: [1, 5, 8] }),
  raceLostUpdate()
)}
${term(`=== 6. 10 luồng cùng trừ 100 điểm từ ví 500 — @Transactional có chặn được không?
   lần 1: 10 lượt báo thành công, 10 lượt đặt đã ghi, ví còn 400 điểm (đúng ra: tối đa 5 lượt)
   lần 2: 10 lượt báo thành công, 10 lượt đặt đã ghi, ví còn 400 điểm (đúng ra: tối đa 5 lượt)
   lần 3: 10 lượt báo thành công, 10 lượt đặt đã ghi, ví còn 400 điểm (đúng ra: tối đa 5 lượt)`, { sm: true, title: 'PostgreSQL default isolation: READ COMMITTED', hl: [2, 3, 4] })}` },

  /* 16. Real incident: Flexcoin & 4 defences */
  { t: 'Real incident: Flexcoin (2014) — and four defences', body: `
${box('🚨 Real incident — Flexcoin (March 2014) & Poloniex', 'Bitcoin bank <b>Flexcoin</b> lost <b>896 BTC</b> when an attacker fired many simultaneous transfer requests between accounts. Balance check and update had no concurrency protection, so the same coins moved repeatedly before any balance updated. Flexcoin shut down; <b>Poloniex</b> hit a similar withdrawal race the same week.', 'do2')}
<p style="font-size:21px;margin:0"><b>Atomicity is not isolation.</b> Every transaction in Case 6 was atomic, yet 9 of 10 updates were lost. Four defences (measured in Chapter 7):</p>
${icards([
  [icBolt, '1 · Atomic conditional UPDATE', c('UPDATE wallets SET points = points - 100 WHERE id = ? AND points >= 100') + ' — check affected row count.'],
  [icLock, '2 · Pessimistic lock', c('SELECT … FOR UPDATE') + ' locks the wallet row until the transaction commits.'],
  [icTag, '3 · Optimistic lock (@Version)', 'Version column detects a concurrent write at commit time so callers fail or retry.'],
  [icShield, '4 · Stricter isolation + retry', 'Use ' + c('REPEATABLE READ') + ' or ' + c('SERIALIZABLE') + ' with automatic retry on serialization errors.'],
], 2, { fs: 18 })}` },

  /* 17. Compared with Node.js (Prisma) */
  { t: 'Compared with Node.js (Prisma $transaction)', body: `
${two(
  js(`class HetPhong extends Error {}
try {
  await prisma.$transaction(async (tx) => {
    await tx.lab.create({ data: {
      code: 'AI-03', name: 'Phòng AI', capacity: 16 } });
    throw new HetPhong('phòng AI-03 hết chỗ');
  });
} catch (e) { console.log('bắt được:', e.message); }
console.log('số lab trong CSDL:', await prisma.lab.count());`, { sm: true, hl: [3, 6] }),
  cot(
    term(`bắt được: phòng AI-03 hết chỗ
số lab trong CSDL: 0`, { sm: true, title: 'Prisma 7.10.1 · Node 22', hl: [2] }),
    box('Same concurrency truth', 'Prisma has no checked exceptions and no proxy — but the <b>race condition happens identically</b>: a transaction is never a lock.', 'lam')
  ),
  'r64')}
${bang(['Aspect', 'Spring @Transactional', 'Prisma $transaction'], [
  ['Error rollback', 'Unchecked only by default (' + c('rollbackFor') + ' for checked)', 'Rolls back on <b>any</b> thrown Error'],
  ['Self-invocation', 'Trap: ' + c('this.m()') + ' bypasses CGLIB proxy', 'No proxy — no self-invocation trap'],
  ['Context passing', 'Implicit via ' + c('ThreadLocal') + ' connection', 'Explicit ' + c('tx') + ' client passed to every call'],
  ['Race condition', '<span class="do">Not a lock</span> — lost updates possible', '<span class="do">Not a lock</span> — lost updates possible'],
], { co: 18, crit: true })}` },

  /* 18. In real life, at work & interviews */
  { t: 'In real life, at work & in interviews', body: `
${icards([
  [icCode, 'Code review flags', c('private') + '/' + c('this') + ' calls, checked exceptions without ' + c('rollbackFor') + ', ' + c('RestClient') + '/email/S3 inside tx.'],
  [icPulse, 'Low DB CPU + timeouts', 'Requests time out while DB CPU is low ⇒ inspect HikariCP ' + c('active') + '/' + c('waiting') + ' (long txs).'],
  [icWarn, 'Double-charge ticket', 'Don’t ask “is it @Transactional?” — ask <b>“what stops two requests at once?”</b>'],
], 3, { fs: 17 })}
${bang(['Interview question', 'Crisp, accurate answer'], [
  ['How does @Transactional work?', 'CGLIB proxy + ' + c('JpaTransactionManager') + ' binds 1 connection to thread (BEGIN/COMMIT/ROLLBACK).'],
  ['Rolls back on every exception?', 'Only ' + c('RuntimeException') + '/' + c('Error') + ' by default; checked exceptions commit unless ' + c('rollbackFor') + '.'],
  ['Why is my annotation ignored?', 'Self-invocation (' + c('this') + '), ' + c('private') + '/' + c('final') + ', unmanaged (' + c('new') + '), or swallowed exception.'],
  ['What does readOnly = true do?', 'Disables Hibernate dirty checking + sends ' + c('BEGIN READ ONLY') + ' + replica routing hint.'],
  ['Does it stop race conditions?', '<b>No.</b> Under ' + c('READ COMMITTED') + ', concurrent read-modify-write loses updates; use locks/' + c('@Version') + '.'],
], { co: 17, crit: true, cap: '🎤 Five classic Spring interview questions' })}` },

  /* 19. Practice + Solution */
  { t: '🧪 Practice: safe point transfer (chuyenDiem)', body: `
${two(
  cot(
    steps([
      'Write ' + c('chuyenDiem(fromId, toId, n)') + ': subtract ' + c('n') + ' from ' + c('from') + ', add ' + c('n') + ' to ' + c('to') + '.',
      'Throw checked ' + c('DiemKhongDuException') + ' if ' + c('from.getPoints() < 0') + ' (after updating in memory).',
      'Make a failed transfer roll back completely.',
    ]),
    box('Watch out', 'Without ' + c('rollbackFor') + ', the checked exception <b>commits a negative balance</b>! (Concurrency locking comes in Ch 7.)', 'do2')
  ),
  cot(
    java(`public class DiemKhongDuException extends Exception {
  public DiemKhongDuException(String m) { super(m); }
}
@Transactional(rollbackFor = DiemKhongDuException.class)
public void chuyenDiem(long fromId, long toId, int n)
    throws DiemKhongDuException {
  Wallet from = wallets.findById(fromId).orElseThrow();
  Wallet to   = wallets.findById(toId).orElseThrow();
  from.setPoints(from.getPoints() - n);
  to.setPoints(to.getPoints() + n);
  if (from.getPoints() < 0)
    throw new DiemKhongDuException(
        "ví " + fromId + " không đủ " + n + " điểm");
}`, { sm: true, hl: [4, 12] }),
    box('Done when', 'Transferring <b>900</b> from a <b>500</b>-pt wallet throws, both DB balances stay unchanged, and PostgreSQL logs ' + c('ROLLBACK') + '.', 'xanh')
  ),
  'r46')}` },

  /* 20. Check yourself */
  { t: 'Check yourself', to: true, giua: true, body: `
<ol>
<li>A ${c('@Transactional')} method inserts a row and throws a custom checked ${c('HetPhongException')}. Is the row rolled back or committed — and how do you fix it?</li>
<li>Why did ${c('goiNoiBo()')} calling ${c('this.datCapCoLog()')} print ${c('có giao dịch? false')} and leave the row in PostgreSQL?</li>
<li>Ten threads call a ${c('@Transactional')} ${c('truDiem()')} method on a 500-point wallet and all 10 succeed. Why — and what actually stops it?</li>
</ol>
${box('Answers', '<b>1)</b> Committed by default (Spring rolls back only on ' + c('RuntimeException') + '/' + c('Error') + '); fix with ' + c('rollbackFor = Exception.class') + ' or make it unchecked. <b>2)</b> ' + c('this') + ' is the real object, bypassing the CGLIB proxy so no transaction opened. <b>3)</b> Atomicity ≠ isolation: under ' + c('READ COMMITTED') + ' all 10 read 500 and wrote 400 (lost updates); fix with atomic conditional UPDATE, ' + c('FOR UPDATE') + ', or ' + c('@Version') + '.', 'xanh')}` },

  /* 21. Key terms & Summary */
  { t: 'Key terms & Summary', body: `
${two(
  cot(
    `<p style="margin:0;font-weight:800;color:#245077;font-size:19px">Key takeaways</p>
<ul style="font-size:18px;gap:5px;line-height:1.35">
<li>Bean = ${c('BookingService$$SpringCGLIB$$0')}; PG log shows every tx</li>
<li>${c('RuntimeException')} ⇒ ROLLBACK; checked ⇒ <b>COMMIT</b> (use ${c('rollbackFor')})</li>
<li>${c('this')}, ${c('private')}/${c('final')}, or ${c('new')} skips the CGLIB proxy</li>
<li>${c('readOnly = true')} skips dirty checking + sends ${c('BEGIN READ ONLY')}</li>
<li>Slow calls inside tx starve HikariCP (20/30 vs 30/30 in 2.09&nbsp;s)</li>
<li><b>Transaction ≠ lock</b> — Flexcoin (2014) lost 896 BTC to a race</li>
</ul>`
  ),
  bang(['Term', 'Meaning'], [
    [kw('Transaction'), 'Unit of work: commits or rolls back as a whole'],
    [kw('ACID'), 'Atomicity, Consistency, Isolation, Durability'],
    [kw('rollbackFor'), 'Extra exception types that trigger rollback'],
    [kw('Self-invocation'), 'Calling ' + c('this.m()') + ', bypassing the proxy'],
    [kw('Pool starvation'), 'Slow txs hold all connections; callers time out'],
    [kw('Lost update'), 'Later write silently overwrites an earlier one'],
  ], { co: 17, crit: false })
)}
${box('Next up', '<span style="font-size:19px"><b>Lesson 6.6 — Chapter 6 Lab</b> (' + c('datLo') + ' opens the tx; ' + c('dat') + ' joins it) · <b>Chapter 7 — Concurrency &amp; Locking</b> (atomic UPDATE, ' + c('FOR UPDATE') + ', ' + c('@Version') + ').</span>', 'lam')}` },
]);
