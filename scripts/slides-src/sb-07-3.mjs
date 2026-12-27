/**
 * sb-07-3 — Spring Boot · Chapter 7 · Lesson 7.3 "Transaction propagation" (slide EN, kiểu FU).
 * Nguồn: ngu-canh/bai-web.html (Spring Boot 4.1.2, Spring Framework 7.0.10, Hibernate 7.4.13.Final,
 * HikariCP 7.0.2 pool=2 timeout=2000ms, PostgreSQL 16.15 log_statement=all).
 */
import { lamDeck, java, term, runJava, bang, two, box, icards, iconSvg, vsd, c } from './_sb-chung.mjs';

export const deck = {
  key: 'sb-07-3',
  code: 'SB 7.3',
  title: 'Transaction propagation',
  sub: 'REQUIRED · REQUIRES_NEW · NESTED · MANDATORY · rollback-only',
};

/* SVG 1 — Everyday analogy: transfer slip vs security logbook vs INVALID stamp. */
const bankAnalogy = () => `<svg viewBox="0 0 1110 295" width="1110" height="295" font-family="Arial">
  <defs><marker id="sb73m1" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#2f7d4f"/></marker></defs>
  <!-- Card 1: REQUIRED -->
  <rect x="5" y="10" width="350" height="275" rx="14" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <text x="180" y="42" text-anchor="middle" font-size="21" font-weight="800" fill="#245077">1. Note on the slip</text>
  <rect x="108" y="52" width="144" height="28" rx="6" fill="#336791"/>
  <text x="180" y="72" text-anchor="middle" font-size="16" font-weight="800" fill="#fff" font-family="Menlo,monospace">REQUIRED</text>
  <rect x="45" y="96" width="270" height="106" rx="8" fill="#fff" stroke="#336791" stroke-width="2"/>
  <text x="180" y="132" text-anchor="middle" font-size="16" fill="#333" font-family="Menlo,monospace">Transfer: 5,000,000</text>
  <text x="180" y="166" text-anchor="middle" font-size="16" fill="#555" font-family="Menlo,monospace">Note: customer asked</text>
  <line x1="58" y1="106" x2="302" y2="192" stroke="#c0392b" stroke-width="4.5" opacity=".55"/>
  <line x1="302" y1="106" x2="58" y2="192" stroke="#c0392b" stroke-width="4.5" opacity=".55"/>
  <text x="180" y="238" text-anchor="middle" font-size="18" font-weight="700" fill="#a52a1d">Slip torn up → note gone too</text>
  <text x="180" y="266" text-anchor="middle" font-size="16" fill="#555">Same transaction (1 rollback)</text>

  <!-- Card 2: REQUIRES_NEW -->
  <rect x="380" y="10" width="350" height="275" rx="14" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="555" y="42" text-anchor="middle" font-size="21" font-weight="800" fill="#1f6b40">2. Separate logbook</text>
  <rect x="467" y="52" width="176" height="28" rx="6" fill="#2f7d4f"/>
  <text x="555" y="72" text-anchor="middle" font-size="16" font-weight="800" fill="#fff" font-family="Menlo,monospace">REQUIRES_NEW</text>
  <rect x="402" y="102" width="126" height="94" rx="8" fill="#fff" stroke="#c0392b" stroke-width="2"/>
  <text x="465" y="142" text-anchor="middle" font-size="16" font-weight="700" fill="#333">Transfer</text>
  <text x="465" y="166" text-anchor="middle" font-size="16" fill="#555">slip</text>
  <line x1="412" y1="110" x2="518" y2="188" stroke="#c0392b" stroke-width="4" opacity=".5"/>
  <line x1="518" y1="110" x2="412" y2="188" stroke="#c0392b" stroke-width="4" opacity=".5"/>
  <line x1="534" y1="149" x2="564" y2="149" stroke="#2f7d4f" stroke-width="3" marker-end="url(#sb73m1)"/>
  <rect x="572" y="96" width="138" height="106" rx="8" fill="#fff" stroke="#2f7d4f" stroke-width="2.5"/>
  <rect x="572" y="96" width="16" height="106" rx="4" fill="#2f7d4f"/>
  <text x="649" y="134" text-anchor="middle" font-size="16" font-weight="800" fill="#1f6b40">Security</text>
  <text x="649" y="158" text-anchor="middle" font-size="16" font-weight="800" fill="#1f6b40">logbook</text>
  <text x="649" y="186" text-anchor="middle" font-size="16" font-weight="800" fill="#2f7d4f">✓ KEPT</text>
  <text x="555" y="238" text-anchor="middle" font-size="18" font-weight="700" fill="#1f6b40">Slip torn up → logbook stays</text>
  <text x="555" y="266" text-anchor="middle" font-size="16" fill="#555">2nd transaction &amp; connection</text>

  <!-- Card 3: rollback-only -->
  <rect x="755" y="10" width="350" height="275" rx="14" fill="#fdf0ee" stroke="#c0392b" stroke-width="2.5"/>
  <text x="930" y="42" text-anchor="middle" font-size="21" font-weight="800" fill="#a52a1d">3. Colleague's stamp</text>
  <rect x="845" y="52" width="170" height="28" rx="6" fill="#c0392b"/>
  <text x="930" y="72" text-anchor="middle" font-size="16" font-weight="800" fill="#fff" font-family="Menlo,monospace">rollback-only</text>
  <rect x="795" y="96" width="270" height="106" rx="8" fill="#fff" stroke="#c0392b" stroke-width="2"/>
  <text x="930" y="128" text-anchor="middle" font-size="16" fill="#333" font-family="Menlo,monospace">Transfer: 5,000,000</text>
  <g transform="rotate(-7 930 164)">
    <rect x="844" y="144" width="172" height="38" rx="6" fill="#fdf0ee" stroke="#c0392b" stroke-width="3"/>
    <text x="930" y="171" text-anchor="middle" font-size="21" font-weight="800" fill="#c0392b">INVALID</text>
  </g>
  <text x="930" y="238" text-anchor="middle" font-size="18" font-weight="700" fill="#a52a1d">Ignore stamp → post REFUSED</text>
  <text x="930" y="266" text-anchor="middle" font-size="16" fill="#555">UnexpectedRollbackException</text>
</svg>`;

/* SVG 2 — PostgreSQL wire-level view: Case 1 ([126]+[127]) vs Case 2 ([126]). */
const pgWire12 = () => `<svg viewBox="0 0 1110 240" width="1110" height="240" font-family="Arial">
  <defs>
    <marker id="sb73m2a" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#336791"/></marker>
    <marker id="sb73m2b" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#2f7d4f"/></marker>
    <marker id="sb73m2c" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#e08a1e"/></marker>
  </defs>
  <!-- Left: Case 1 -->
  <rect x="4" y="4" width="656" height="232" rx="12" fill="#fff" stroke="#336791" stroke-width="2.5"/>
  <text x="332" y="32" text-anchor="middle" font-size="20" font-weight="800" fill="#245077">Case 1: REQUIRES_NEW — 2 PostgreSQL connections</text>
  <!-- Track [126] -->
  <text x="20" y="84" font-size="17" font-weight="800" fill="#336791" font-family="Menlo,monospace">[126]</text>
  <rect x="82" y="56" width="84" height="40" rx="8" fill="#eef4fa" stroke="#336791" stroke-width="2"/>
  <text x="124" y="82" text-anchor="middle" font-size="16" font-weight="700" fill="#245077" font-family="Menlo,monospace">BEGIN</text>
  <line x1="166" y1="76" x2="184" y2="76" stroke="#336791" stroke-width="2.5" marker-end="url(#sb73m2a)"/>
  <rect x="188" y="56" width="136" height="40" rx="8" fill="#eef4fa" stroke="#336791" stroke-width="2"/>
  <text x="256" y="82" text-anchor="middle" font-size="16" font-weight="700" fill="#245077">INSERT book</text>
  <line x1="324" y1="76" x2="342" y2="76" stroke="#336791" stroke-width="2.5" marker-end="url(#sb73m2a)"/>
  <rect x="346" y="56" width="144" height="40" rx="8" fill="#fff7ef" stroke="#e08a1e" stroke-width="2.5" stroke-dasharray="6 4"/>
  <text x="418" y="82" text-anchor="middle" font-size="16" font-weight="800" fill="#b85a2b">SUSPENDED</text>
  <line x1="490" y1="76" x2="508" y2="76" stroke="#336791" stroke-width="2.5" marker-end="url(#sb73m2a)"/>
  <rect x="512" y="56" width="132" height="40" rx="8" fill="#fdf0ee" stroke="#c0392b" stroke-width="2.5"/>
  <text x="578" y="82" text-anchor="middle" font-size="16" font-weight="800" fill="#c0392b" font-family="Menlo,monospace">ROLLBACK</text>
  <!-- Suspend / resume links -->
  <path d="M366,96 L366,118 L244,118 L244,136" fill="none" stroke="#e08a1e" stroke-width="2.5" stroke-dasharray="5 4" marker-end="url(#sb73m2c)"/>
  <path d="M532,140 L532,118 L470,118 L470,100" fill="none" stroke="#e08a1e" stroke-width="2.5" stroke-dasharray="5 4" marker-end="url(#sb73m2c)"/>
  <!-- Track [127] -->
  <text x="20" y="168" font-size="17" font-weight="800" fill="#2f7d4f" font-family="Menlo,monospace">[127]</text>
  <rect x="202" y="140" width="84" height="40" rx="8" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2"/>
  <text x="244" y="166" text-anchor="middle" font-size="16" font-weight="700" fill="#1f6b40" font-family="Menlo,monospace">BEGIN</text>
  <line x1="286" y1="160" x2="306" y2="160" stroke="#2f7d4f" stroke-width="2.5" marker-end="url(#sb73m2b)"/>
  <rect x="310" y="140" width="144" height="40" rx="8" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2"/>
  <text x="382" y="166" text-anchor="middle" font-size="16" font-weight="700" fill="#1f6b40">INSERT audit</text>
  <line x1="454" y1="160" x2="474" y2="160" stroke="#2f7d4f" stroke-width="2.5" marker-end="url(#sb73m2b)"/>
  <rect x="478" y="140" width="122" height="40" rx="8" fill="#2f7d4f"/>
  <text x="539" y="166" text-anchor="middle" font-size="16" font-weight="800" fill="#fff" font-family="Menlo,monospace">COMMIT ✓</text>
  <text x="332" y="216" text-anchor="middle" font-size="17" font-weight="700" fill="#1f6b40">audit_log committed on [127]; booking rolled back on [126]</text>

  <!-- Right: Case 2 -->
  <rect x="680" y="4" width="426" height="232" rx="12" fill="#fff" stroke="#c0392b" stroke-width="2.5"/>
  <text x="893" y="32" text-anchor="middle" font-size="20" font-weight="800" fill="#a52a1d">Case 2: REQUIRED — 1 connection</text>
  <text x="696" y="84" font-size="17" font-weight="800" fill="#336791" font-family="Menlo,monospace">[126]</text>
  <rect x="760" y="56" width="84" height="40" rx="8" fill="#eef4fa" stroke="#336791" stroke-width="2"/>
  <text x="802" y="82" text-anchor="middle" font-size="16" font-weight="700" fill="#245077" font-family="Menlo,monospace">BEGIN</text>
  <line x1="844" y1="76" x2="872" y2="76" stroke="#336791" stroke-width="2.5" marker-end="url(#sb73m2a)"/>
  <rect x="876" y="56" width="144" height="40" rx="8" fill="#eef4fa" stroke="#336791" stroke-width="2"/>
  <text x="948" y="82" text-anchor="middle" font-size="16" font-weight="700" fill="#245077">INSERT book</text>
  <path d="M948,96 L948,118 L832,118 L832,136" fill="none" stroke="#336791" stroke-width="2.5" marker-end="url(#sb73m2a)"/>
  <rect x="760" y="140" width="144" height="40" rx="8" fill="#eef4fa" stroke="#336791" stroke-width="2"/>
  <text x="832" y="166" text-anchor="middle" font-size="16" font-weight="700" fill="#245077">INSERT audit</text>
  <line x1="904" y1="160" x2="932" y2="160" stroke="#336791" stroke-width="2.5" marker-end="url(#sb73m2a)"/>
  <rect x="936" y="140" width="148" height="40" rx="8" fill="#c0392b"/>
  <text x="1010" y="166" text-anchor="middle" font-size="16" font-weight="800" fill="#fff" font-family="Menlo,monospace">ROLLBACK ✗</text>
  <text x="893" y="216" text-anchor="middle" font-size="17" font-weight="700" fill="#a52a1d">1 connection, 1 ROLLBACK → both gone</text>
</svg>`;

/* SVG 3 — How rollback-only poisons a shared transaction. */
const rollbackOnlySvg = () => `<svg viewBox="0 0 1110 248" width="1110" height="248" font-family="Arial">
  <defs><marker id="sb73m3" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#b85a2b"/></marker></defs>
  <!-- Step 1 -->
  <rect x="6" y="18" width="246" height="214" rx="12" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <circle cx="36" cy="48" r="16" fill="#336791"/><text x="36" y="54" text-anchor="middle" font-size="17" font-weight="800" fill="#fff">1</text>
  <text x="142" y="54" text-anchor="middle" font-size="20" font-weight="800" fill="#245077">Outer Proxy</text>
  <text x="129" y="102" text-anchor="middle" font-size="17" fill="#333" font-family="Menlo,monospace">BEGIN [126]</text>
  <text x="129" y="138" text-anchor="middle" font-size="17" fill="#333" font-family="Menlo,monospace">luu("E73-BAT")</text>
  <text x="129" y="176" text-anchor="middle" font-size="17" fill="#555">calls kiemPhong()</text>
  <text x="129" y="210" text-anchor="middle" font-size="16" font-weight="700" fill="#336791">TX status: active</text>
  <line x1="254" y1="125" x2="284" y2="125" stroke="#b85a2b" stroke-width="3.5" marker-end="url(#sb73m3)"/>

  <!-- Step 2 -->
  <rect x="290" y="18" width="246" height="214" rx="12" fill="#fdf0ee" stroke="#c0392b" stroke-width="2.5"/>
  <circle cx="320" cy="48" r="16" fill="#c0392b"/><text x="320" y="54" text-anchor="middle" font-size="17" font-weight="800" fill="#fff">2</text>
  <text x="426" y="54" text-anchor="middle" font-size="20" font-weight="800" fill="#a52a1d">Inner Proxy</text>
  <text x="413" y="98" text-anchor="middle" font-size="17" fill="#333">REQUIRED joins TX</text>
  <text x="413" y="130" text-anchor="middle" font-size="17" fill="#a52a1d" font-weight="700">throws IllegalState</text>
  <rect x="302" y="152" width="222" height="58" rx="8" fill="#c0392b"/>
  <text x="413" y="177" text-anchor="middle" font-size="16" font-weight="800" fill="#fff">marks shared TX</text>
  <text x="413" y="200" text-anchor="middle" font-size="16" font-weight="800" fill="#fff" font-family="Menlo,monospace">rollback-only</text>
  <line x1="538" y1="125" x2="568" y2="125" stroke="#b85a2b" stroke-width="3.5" marker-end="url(#sb73m3)"/>

  <!-- Step 3 -->
  <rect x="574" y="18" width="246" height="214" rx="12" fill="#fff7ef" stroke="#e08a1e" stroke-width="2.5"/>
  <circle cx="604" cy="48" r="16" fill="#e08a1e"/><text x="604" y="54" text-anchor="middle" font-size="17" font-weight="800" fill="#fff">3</text>
  <text x="710" y="54" text-anchor="middle" font-size="20" font-weight="800" fill="#b85a2b">Outer catch</text>
  <text x="697" y="102" text-anchor="middle" font-size="17" fill="#333">catches exception</text>
  <text x="697" y="138" text-anchor="middle" font-size="17" fill="#555">prints "đã bắt…"</text>
  <text x="697" y="176" text-anchor="middle" font-size="17" fill="#333">returns normally</text>
  <text x="697" y="210" text-anchor="middle" font-size="16" font-weight="700" fill="#c0392b">flag is STILL set!</text>
  <line x1="822" y1="125" x2="852" y2="125" stroke="#b85a2b" stroke-width="3.5" marker-end="url(#sb73m3)"/>

  <!-- Step 4 -->
  <rect x="858" y="18" width="246" height="214" rx="12" fill="#fdf0ee" stroke="#c0392b" stroke-width="3"/>
  <circle cx="888" cy="48" r="16" fill="#c0392b"/><text x="888" y="54" text-anchor="middle" font-size="17" font-weight="800" fill="#fff">4</text>
  <text x="994" y="54" text-anchor="middle" font-size="20" font-weight="800" fill="#a52a1d">Outer Commit</text>
  <text x="981" y="98" text-anchor="middle" font-size="17" fill="#333">sees rollback-only</text>
  <text x="981" y="132" text-anchor="middle" font-size="17" font-weight="800" fill="#c0392b" font-family="Menlo,monospace">sends ROLLBACK</text>
  <rect x="874" y="152" width="214" height="58" rx="8" fill="#fff" stroke="#c0392b" stroke-width="2"/>
  <text x="981" y="177" text-anchor="middle" font-size="16" font-weight="800" fill="#a52a1d">UnexpectedRollback</text>
  <text x="981" y="200" text-anchor="middle" font-size="16" font-weight="800" fill="#a52a1d">Exception</text>
</svg>`;

/* SVG 4 — REQUIRED vs REQUIRES_NEW vs NESTED side-by-side architecture. */
const threeModes = () => `<svg viewBox="0 0 1110 215" width="1110" height="215" font-family="Arial">
  <defs><marker id="sb73m4" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#404040"/></marker></defs>
  <!-- REQUIRED -->
  <rect x="2" y="4" width="352" height="207" rx="12" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <text x="178" y="34" text-anchor="middle" font-size="20" font-weight="800" fill="#245077">REQUIRED (1 conn)</text>
  <rect x="22" y="48" width="312" height="114" rx="10" fill="#fff" stroke="#336791" stroke-width="2"/>
  <text x="178" y="74" text-anchor="middle" font-size="16" font-weight="700" fill="#336791" font-family="Menlo,monospace">TX #1 · Connection 1</text>
  <rect x="40" y="92" width="116" height="50" rx="8" fill="#eef4fa" stroke="#336791" stroke-width="2"/>
  <text x="98" y="123" text-anchor="middle" font-size="18" font-weight="700" fill="#245077">Outer</text>
  <line x1="158" y1="117" x2="196" y2="117" stroke="#404040" stroke-width="2.5" marker-end="url(#sb73m4)"/>
  <rect x="200" y="92" width="116" height="50" rx="8" fill="#eef4fa" stroke="#336791" stroke-width="2"/>
  <text x="258" y="123" text-anchor="middle" font-size="18" font-weight="700" fill="#245077">Inner</text>
  <text x="178" y="192" text-anchor="middle" font-size="17" font-weight="700" fill="#245077">Shared fate: 1 commit or 1 rollback</text>

  <!-- REQUIRES_NEW -->
  <rect x="379" y="4" width="352" height="207" rx="12" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="555" y="34" text-anchor="middle" font-size="20" font-weight="800" fill="#1f6b40">REQUIRES_NEW (2 conns)</text>
  <rect x="396" y="48" width="148" height="114" rx="10" fill="#fff7ef" stroke="#e08a1e" stroke-width="2.5" stroke-dasharray="6 4"/>
  <text x="470" y="76" text-anchor="middle" font-size="16" font-weight="700" fill="#b85a2b" font-family="Menlo,monospace">TX #1 · C1</text>
  <text x="470" y="112" text-anchor="middle" font-size="18" font-weight="700" fill="#333">Outer</text>
  <text x="470" y="142" text-anchor="middle" font-size="16" font-weight="800" fill="#b85a2b">SUSPENDED</text>
  <rect x="564" y="48" width="150" height="114" rx="10" fill="#fff" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="639" y="76" text-anchor="middle" font-size="16" font-weight="700" fill="#1f6b40" font-family="Menlo,monospace">TX #2 · C2</text>
  <text x="639" y="112" text-anchor="middle" font-size="18" font-weight="700" fill="#1f6b40">Inner</text>
  <text x="639" y="142" text-anchor="middle" font-size="16" font-weight="800" fill="#2f7d4f">COMMITS ✓</text>
  <text x="555" y="192" text-anchor="middle" font-size="17" font-weight="700" fill="#1f6b40">Independent: inner survives outer</text>

  <!-- NESTED -->
  <rect x="756" y="4" width="352" height="207" rx="12" fill="#fff7ef" stroke="#e08a1e" stroke-width="2.5"/>
  <text x="932" y="34" text-anchor="middle" font-size="20" font-weight="800" fill="#b85a2b">NESTED (1 conn + pin)</text>
  <rect x="776" y="48" width="312" height="114" rx="10" fill="#fff" stroke="#e08a1e" stroke-width="2"/>
  <text x="932" y="74" text-anchor="middle" font-size="16" font-weight="700" fill="#b85a2b" font-family="Menlo,monospace">TX #1 · Connection 1</text>
  <rect x="792" y="92" width="102" height="50" rx="8" fill="#eef4fa" stroke="#336791" stroke-width="2"/>
  <text x="843" y="123" text-anchor="middle" font-size="18" font-weight="700" fill="#245077">Outer</text>
  <line x1="928" y1="86" x2="928" y2="152" stroke="#e08a1e" stroke-width="4"/>
  <rect x="900" y="102" width="56" height="28" rx="6" fill="#e08a1e"/>
  <text x="928" y="122" text-anchor="middle" font-size="16" font-weight="800" fill="#fff">SP1</text>
  <rect x="970" y="92" width="102" height="50" rx="8" fill="#fff3c4" stroke="#e08a1e" stroke-width="2"/>
  <text x="1021" y="123" text-anchor="middle" font-size="18" font-weight="700" fill="#b85a2b">Inner</text>
  <text x="932" y="192" text-anchor="middle" font-size="17" font-weight="700" fill="#b85a2b">Rollback to SP1; JDBC only</text>
</svg>`;

/* SVG 5 — HikariPool-1 2-connection pool deadlock with REQUIRES_NEW. */
const poolDeadlock = () => `<svg viewBox="0 0 1110 290" width="1110" height="290" font-family="Arial">
  <defs>
    <marker id="sb73m5b" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#336791"/></marker>
    <marker id="sb73m5r" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#c0392b"/></marker>
  </defs>
  <!-- Threads -->
  <rect x="8" y="28" width="244" height="92" rx="12" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <text x="130" y="64" text-anchor="middle" font-size="20" font-weight="800" fill="#245077">Thread 1 (luồng-1)</text>
  <text x="130" y="96" text-anchor="middle" font-size="17" fill="#555">Outer TX → calls audit</text>

  <rect x="8" y="168" width="244" height="92" rx="12" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <text x="130" y="204" text-anchor="middle" font-size="20" font-weight="800" fill="#245077">Thread 2 (luồng-2)</text>
  <text x="130" y="236" text-anchor="middle" font-size="17" fill="#555">Outer TX → calls audit</text>

  <!-- Pool -->
  <rect x="386" y="10" width="336" height="270" rx="14" fill="#fff7ef" stroke="#e08a1e" stroke-width="3"/>
  <text x="554" y="42" text-anchor="middle" font-size="21" font-weight="800" fill="#b85a2b">HikariPool-1 (max = 2)</text>
  <rect x="410" y="58" width="288" height="64" rx="10" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <text x="554" y="86" text-anchor="middle" font-size="18" font-weight="800" fill="#245077" font-family="Menlo,monospace">Conn #1 [126]</text>
  <text x="554" y="110" text-anchor="middle" font-size="16" fill="#336791">ACTIVE · held by Thread 1</text>

  <rect x="410" y="140" width="288" height="64" rx="10" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <text x="554" y="168" text-anchor="middle" font-size="18" font-weight="800" fill="#245077" font-family="Menlo,monospace">Conn #2 [127]</text>
  <text x="554" y="192" text-anchor="middle" font-size="16" fill="#336791">ACTIVE · held by Thread 2</text>

  <rect x="410" y="220" width="288" height="44" rx="8" fill="#c0392b"/>
  <text x="554" y="248" text-anchor="middle" font-size="16" font-weight="800" fill="#fff" font-family="Menlo,monospace">total=2 · active=2 · idle=0</text>

  <!-- Arrows -->
  <line x1="254" y1="60" x2="404" y2="82" stroke="#336791" stroke-width="3" marker-end="url(#sb73m5b)"/>
  <text x="320" y="54" text-anchor="middle" font-size="16" font-weight="700" fill="#336791">holds</text>
  <line x1="254" y1="98" x2="380" y2="128" stroke="#c0392b" stroke-width="3" stroke-dasharray="6 4" marker-end="url(#sb73m5r)"/>
  <text x="310" y="150" text-anchor="middle" font-size="16" font-weight="800" fill="#c0392b">needs 2nd!</text>

  <line x1="254" y1="190" x2="380" y2="160" stroke="#c0392b" stroke-width="3" stroke-dasharray="6 4" marker-end="url(#sb73m5r)"/>
  <line x1="254" y1="228" x2="404" y2="188" stroke="#336791" stroke-width="3" marker-end="url(#sb73m5b)"/>
  <text x="320" y="244" text-anchor="middle" font-size="16" font-weight="700" fill="#336791">holds</text>

  <!-- Result -->
  <line x1="724" y1="145" x2="788" y2="145" stroke="#c0392b" stroke-width="3.5" marker-end="url(#sb73m5r)"/>
  <text x="756" y="130" text-anchor="middle" font-size="16" font-weight="800" fill="#c0392b">2000ms</text>

  <rect x="794" y="28" width="308" height="232" rx="14" fill="#fdf0ee" stroke="#c0392b" stroke-width="3"/>
  <text x="948" y="66" text-anchor="middle" font-size="21" font-weight="800" fill="#a52a1d">POOL DEADLOCK</text>
  <text x="948" y="102" text-anchor="middle" font-size="17" fill="#404040">Neither thread can free its</text>
  <text x="948" y="126" text-anchor="middle" font-size="17" fill="#404040">first connection before</text>
  <text x="948" y="150" text-anchor="middle" font-size="17" fill="#404040">getting a second one</text>
  <text x="948" y="188" text-anchor="middle" font-size="16" font-weight="700" fill="#c0392b" font-family="Menlo,monospace">T1: fails at 2343 ms</text>
  <text x="948" y="214" text-anchor="middle" font-size="16" font-weight="700" fill="#c0392b" font-family="Menlo,monospace">T2: fails at 2344 ms</text>
  <text x="948" y="244" text-anchor="middle" font-size="17" font-weight="800" fill="#a52a1d">Both roll back completely</text>
</svg>`;

/* SVG 6 — Hacker corner: OWASP A09:2021 erased audit trail & Equifax 2017. */
const hackerAudit = () => `<svg viewBox="0 0 1110 230" width="1110" height="230" font-family="Arial">
  <defs><marker id="sb73m6" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#c0392b"/></marker></defs>
  <!-- Left: OWASP A09 -->
  <rect x="4" y="6" width="588" height="218" rx="14" fill="#fdf0ee" stroke="#c0392b" stroke-width="2.5"/>
  <text x="298" y="38" text-anchor="middle" font-size="20" font-weight="800" fill="#a52a1d">OWASP A09:2021 — The trace that erases itself</text>
  <rect x="20" y="60" width="160" height="82" rx="10" fill="#fff" stroke="#c0392b" stroke-width="2"/>
  <text x="100" y="96" text-anchor="middle" font-size="17" font-weight="700" fill="#333">Failed login</text>
  <text x="100" y="122" text-anchor="middle" font-size="17" fill="#555">or transfer</text>
  <line x1="182" y1="101" x2="206" y2="101" stroke="#c0392b" stroke-width="3" marker-end="url(#sb73m6)"/>
  <rect x="210" y="60" width="176" height="82" rx="10" fill="#fff" stroke="#c0392b" stroke-width="2"/>
  <text x="298" y="96" text-anchor="middle" font-size="17" font-weight="700" fill="#333">Audit written in</text>
  <text x="298" y="122" text-anchor="middle" font-size="17" font-weight="700" fill="#245077" font-family="Menlo,monospace">REQUIRED TX</text>
  <line x1="388" y1="101" x2="412" y2="101" stroke="#c0392b" stroke-width="3" marker-end="url(#sb73m6)"/>
  <rect x="416" y="60" width="160" height="82" rx="10" fill="#c0392b"/>
  <text x="496" y="96" text-anchor="middle" font-size="17" font-weight="800" fill="#fff">TX rolls back</text>
  <text x="496" y="122" text-anchor="middle" font-size="17" font-weight="800" fill="#fff">Log = EMPTY</text>
  <text x="298" y="186" text-anchor="middle" font-size="18" font-weight="700" fill="#a52a1d">Attacker tries forever — security logs stay clean</text>

  <!-- Right: Equifax 2017 -->
  <rect x="612" y="6" width="494" height="218" rx="14" fill="#fff7ef" stroke="#e08a1e" stroke-width="2.5"/>
  <text x="859" y="38" text-anchor="middle" font-size="20" font-weight="800" fill="#b85a2b">Real incident — Equifax (2017)</text>
  <rect x="634" y="54" width="212" height="78" rx="10" fill="#fff" stroke="#e08a1e" stroke-width="2"/>
  <text x="740" y="92" text-anchor="middle" font-size="28" font-weight="800" fill="#c0392b">76 days</text>
  <text x="740" y="119" text-anchor="middle" font-size="16" fill="#555">13 May – 29 Jul 2017</text>
  <rect x="866" y="54" width="218" height="78" rx="10" fill="#fff" stroke="#e08a1e" stroke-width="2"/>
  <text x="975" y="92" text-anchor="middle" font-size="28" font-weight="800" fill="#c0392b">~147M</text>
  <text x="975" y="119" text-anchor="middle" font-size="16" fill="#555">people affected</text>
  <text x="859" y="166" text-anchor="middle" font-size="17" fill="#333">Traffic inspector had an expired certificate.</text>
  <text x="859" y="196" text-anchor="middle" font-size="17" font-weight="700" fill="#b85a2b">Silent blind spot = an audit row that rolls back.</text>
</svg>`;

/* Crisp thin-stroke SVG icons for icards. */
const icoShieldX = iconSvg('<path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/><path d="M9.5 9.5l5 5"/><path d="M14.5 9.5l-5 5"/>', '#c0392b');
const icoLock = iconSvg('<rect x="3" y="11" width="18" height="11" rx="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/>', '#336791');
const icoLayers = iconSvg('<polygon points="12 2 2 7 12 12 22 7 12 2"/><polyline points="2 17 12 22 22 17"/><polyline points="2 12 12 17 22 12"/>', '#336791');
const icoAlert = iconSvg('<path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"/><line x1="12" y1="9" x2="12" y2="13"/><line x1="12" y1="17" x2="12.01" y2="17"/>', '#c0392b');
const icoDb = iconSvg('<ellipse cx="12" cy="5" rx="9" ry="3"/><path d="M21 12c0 1.66-4 3-9 3s-9-1.34-9-3"/><path d="M3 5v14c0 1.66 4 3 9 3s9-1.34 9-3V5"/>', '#2f7d4f');
const icoBranch = iconSvg('<line x1="6" y1="3" x2="6" y2="15"/><circle cx="18" cy="6" r="3"/><circle cx="6" cy="18" r="3"/><path d="M18 9a9 9 0 0 1-9 9"/>', '#336791');
const icoBookmark = iconSvg('<path d="M19 21l-7-5-7 5V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2z"/>', '#e08a1e');

export const slides = lamDeck({ chuong: 'Chapter 7 — JPA in depth', bai: '7.3' }, [
  /* 1. Cover */
  {
    cover: true,
    t: 'Transaction<br>propagation',
    sub: 'When @Transactional calls @Transactional:<br>one transaction, two connections, or a savepoint?',
  },

  /* 2. Learning goals */
  {
    t: 'What you will get from this lesson',
    to: true,
    body: `
<ul>
  <li>What <b>propagation</b> decides when one ${c('@Transactional')} method calls another</li>
  <li>${c('REQUIRED')} vs ${c('REQUIRES_NEW')} — verified with real PostgreSQL connection logs</li>
  <li>Why catching an inner exception still throws <b>UnexpectedRollbackException</b></li>
  <li>Why ${c('NESTED')} fails in JPA, how it runs on JDBC ${c('SAVEPOINT')}, and when ${c('MANDATORY')} fits</li>
  <li>Two production traps: <b>connection-pool deadlock</b> and <b>erased audit logs</b> (OWASP&nbsp;A09)</li>
</ul>
${box('Real runs, real logs', 'Every output in this lesson ran on <b>Spring Boot 4.1.2</b>, <b>Hibernate 7.4.13</b>, <b>HikariCP 7.0.2</b> (pool 2, timeout 2000 ms), and <b>PostgreSQL 16.15</b> with <code class="i">log_statement=all</code>.', 'lam')}`,
  },

  /* 3. Everyday example */
  {
    t: 'Everyday example first: slip vs security logbook',
    body: `${bankAnalogy()}
<p style="font-size:21px;margin:0">A bank teller fills a transfer slip (outer transaction) and logs the request. Putting the note in a <b>separate logbook</b> survives a cancelled slip; stamping the shared slip <b>INVALID</b> blocks posting it.</p>
${two(
      box('Propagation = the boundary rule', 'Decides whether the inner call writes on the <b>same slip</b> or opens a <b>separate book</b>.', 'lam'),
      box('Get it wrong', 'Audit rows vanish with failures, caught errors still fail at commit, or pools deadlock.', 'do2'),
    )}`,
  },

  /* 4. Propagation types table */
  {
    t: 'The propagation types you will meet',
    body: `${bang(
      ['Propagation', 'If a TX exists', 'If no TX', 'Typical use'],
      [
        [c('REQUIRED') + ' (default)', 'Join the current TX', 'Start new TX', 'Default for service methods'],
        [c('REQUIRES_NEW'), 'Suspend outer TX; new TX on a <b>2nd connection</b>', 'Start new TX', 'Audit logs that survive rollback'],
        [c('NESTED'), 'Create a <b>savepoint</b> inside the current TX', 'Start new TX', 'Partial rollback (JDBC savepoints)'],
        [c('MANDATORY'), 'Join the current TX', '<span class="do">Throw error</span>', 'Helpers that require a caller TX'],
        [c('SUPPORTS / NOT_SUPPORTED / NEVER'), 'Join / Suspend / Throw', 'No TX', 'Rare in application code'],
      ],
      { crit: true, co: 19, hl: [0, 1] },
    )}
${box('Focus on the first four', 'In daily Spring code, <b>REQUIRED</b> is the default, <b>REQUIRES_NEW</b> isolates independent writes (at a pool cost), <b>NESTED</b> uses savepoints, and <b>MANDATORY</b> guards helper contracts.', 'xanh')}`,
  },

  /* 5. Services under test */
  {
    t: 'The services under test (profile e73)',
    body: `${two(
      java(`@Service @Profile("e73")
public class AuditService {
  @Transactional(propagation =
    Propagation.REQUIRES_NEW)
  public void ghiRieng(String msg) {
    audit.save(new AuditLog(msg));
  }
  @Transactional // default: REQUIRED
  public void ghiChung(String msg) {
    audit.save(new AuditLog(msg));
  }
  @Transactional(propagation = Propagation.MANDATORY)
  public void ghiBatBuoc(String msg) { … }
}`, { sm: true, hl: [3, 4, 8, 12] }),
      java(`// KiemService — inner bean called by outer
@Transactional // REQUIRED
public void kiemPhong(String code) {
  throw new IllegalStateException(
    "phòng " + code + " đang bảo trì");
}

@Transactional(propagation = Propagation.NESTED)
public void themLuotPhu(LocalDateTime t) {
  bookings.save(new Booking(…, "E73-PHU"));
  bookings.flush();
  throw new IllegalStateException(
    "lượt phụ trùng giờ");
}`, { sm: true, hl: [2, 8] }),
    )}
${box('Separate beans on purpose', 'Each inner method lives in its own Spring bean (<code class="i">AuditService</code>, <code class="i">KiemService</code>) so calls pass through the <b>Spring proxy</b> — calling via <code class="i">this</code> would silently stay <code class="i">REQUIRED</code> (Lesson 6.5).', 'lam')}`,
  },

  /* 6. Cases 1 & 2 */
  {
    t: 'Cases 1 & 2: REQUIRES_NEW vs REQUIRED',
    body: `${runJava(
      `@Transactional
public void datRoiHong(boolean nhatKyRieng) {
    luu("E73-DAT");
    if (nhatKyRieng) audit.ghiRieng("sv1 thử đặt LAB-01");
    else             audit.ghiChung("sv1 thử đặt LAB-01");
    throw new IllegalStateException("hết chỗ");
}`,
      `=== 1. REQUIRED + nhật ký REQUIRES_NEW, rồi lỗi
  IllegalStateException: hết chỗ
  CSDL: bookings E73-* = (không có) · audit_log = sv1 thử đặt LAB-01

=== 2. REQUIRED + nhật ký REQUIRED, rồi lỗi
  IllegalStateException: hết chỗ
  CSDL: bookings E73-* = (không có) · audit_log = (không có)`,
      { sm: true, hl: [4, 5], hlOut: [3, 7] },
    )}
${two(
      box('Case 1 — REQUIRES_NEW', 'Booking rolled back, <b>audit row stayed</b> — it committed in its own transaction.', 'xanh'),
      box('Case 2 — REQUIRED', 'Same code with default propagation: <b>both rows rolled back</b> together.', 'do2'),
    )}`,
  },

  /* 7. PostgreSQL wire-level log */
  {
    t: 'What PostgreSQL actually received: [126] vs [127]',
    body: `${pgWire12()}
${term(`00:21:05.261 [126] LOG:  statement: BEGIN
00:21:05.261 [126] LOG:  execute <unnamed>: insert into bookings (…) values ($1,…)
00:21:05.285 [127] LOG:  statement: BEGIN
00:21:05.286 [127] LOG:  execute <unnamed>: insert into audit_log (msg) values ($1)
00:21:05.289 [127] LOG:  execute S_1: COMMIT
00:21:05.319 [126] LOG:  execute S_1: ROLLBACK`, { sm: true, title: 'PostgreSQL 16.15 — log_statement=all (Case 1)', hl: [3, 5, 6] })}
<p style="font-size:19px;margin:0">Numbers in brackets (${c('[126]')}, ${c('[127]')}) are PostgreSQL backend PIDs — <b>two separate connections</b>. In Case 2, both inserts ran on ${c('[126]')} before a single ${c('ROLLBACK')}.</p>`,
  },

  /* 8. Case 3 */
  {
    t: 'Case 3: The UnexpectedRollbackException trap',
    body: `${runJava(
      `@Transactional
public void batLoiRoiDiTiep() {
    luu("E73-BAT");
    try { kiem.kiemPhong("LAB-01"); }
    catch (RuntimeException e) {
        System.out.println("  đã bắt: " + e.getMessage()
            + " — đi tiếp, chuẩn bị commit");
    }
}`,
      `=== 3. bắt lỗi của phương thức REQUIRED bên trong
  đã bắt: phòng LAB-01 đang bảo trì — đi tiếp, chuẩn bị commit
  UnexpectedRollbackException: Transaction silently rolled back
    because it has been marked as rollback-only
  CSDL: bookings E73-* = (không có) · audit_log = (không có)`,
      { sm: true, hl: [4, 5], hlOut: [3, 4] },
    )}
${box('Why it surprises developers', 'The outer method <b>caught</b> the exception and returned normally. Yet PostgreSQL received <code class="i">[126] BEGIN → insert into bookings → ROLLBACK</code> — nothing was saved.', 'do2')}`,
  },

  /* 9. How rollback-only works + vsd */
  {
    t: 'Why catching does not save the transaction',
    body: `${rollbackOnlySvg()}
${vsd(
      `<p style="font-size:20px;margin:0"><b>Catch and keep going</b></p><p style="font-size:19px;margin:6px 0 0">Swallowing a ${c('RuntimeException')} from an inner ${c('REQUIRED')} bean does <b>not</b> clear ${c('rollback-only')}. At outer exit, Spring rolls back and throws ${c('UnexpectedRollbackException')}.</p>`,
      `<p style="font-size:20px;margin:0"><b>Fix the boundary</b></p><p style="font-size:19px;margin:6px 0 0">1) Validate <b>before</b> mutating · 2) Remove ${c('@Transactional')} if the check reads nothing · 3) Use ${c('noRollbackFor')} deliberately (or ${c('REQUIRES_NEW')} if truly independent).</p>`,
      '✗ Trap',
      '✓ Real fixes',
    )}`,
  },

  /* 10. Cases 4 & 5 */
  {
    t: 'Cases 4 & 5: NESTED in JPA and MANDATORY',
    body: `${term(`=== 4. NESTED: lượt phụ hỏng
  đã bắt: Transaction manager does not allow nested transactions by default
    - specify 'nestedTransactionAllowed' property with value 'true'
  CSDL: bookings E73-* = E73-CHINH · audit_log = (không có)
…
  đã bắt NestedTransactionNotSupportedException:
    JpaDialect does not support savepoints - check your JPA provider's capabilities

=== 5. MANDATORY gọi khi không có giao dịch
  IllegalTransactionStateException: No existing transaction found for
    transaction marked with propagation 'mandatory'`, { sm: true, hl: [2, 6, 7, 10] })}
${icards([
      [icoShieldX, 'NESTED fails twice in JPA', 'Disabled by default; after <code class="i">setNestedTransactionAllowed(true)</code>, Hibernate’s <code class="i">JpaDialect</code> still refuses because it does not expose savepoints to Spring. <code class="i">E73-CHINH</code> committed only because we caught it.'],
      [icoLock, 'MANDATORY guards caller TX', 'Throws <code class="i">IllegalTransactionStateException</code> when called with no active transaction — ideal for repository-style helpers that must never run alone.'],
    ], 2, { fs: 18 })}`,
  },

  /* 11. Case 7: NESTED with JDBC */
  {
    t: 'Where NESTED really works: JDBC SAVEPOINT',
    body: `${java(`var tm = new JdbcTransactionManager(ds);
var ngoai = new TransactionTemplate(tm); var trong = new TransactionTemplate(tm);
trong.setPropagationBehavior(TransactionDefinition.PROPAGATION_NESTED);
ngoai.executeWithoutResult(s -> {
    db.sql(chen).param("E73-CHINH").update();
    try { trong.executeWithoutResult(t -> {
        db.sql(chen).param("E73-PHU").update();
        throw new IllegalStateException("lượt phụ trùng giờ");
    }); } catch (RuntimeException e) { … }
});`, { sm: true, hl: [3, 6] })}
${term(`… BEGIN
00:24:30.032 [116] LOG:  execute <unnamed>: insert into bookings (…) values (…, $1)
00:24:30.034 [116] LOG:  execute <unnamed>: SAVEPOINT "SAVEPOINT_1"
00:24:30.034 [116] LOG:  execute <unnamed>: insert into bookings (…) values (…, $1)
00:24:30.035 [116] LOG:  execute <unnamed>: ROLLBACK TO SAVEPOINT "SAVEPOINT_1"
00:24:30.038 [116] LOG:  execute <unnamed>: RELEASE SAVEPOINT "SAVEPOINT_1"
00:24:30.039 [116] LOG:  execute S_1: COMMIT`, { sm: true, title: 'PostgreSQL 16.15 — Case 7 on one connection [116]', hl: [3, 5, 7] })}
<p style="font-size:18px;margin:0">One connection (${c('[116]')}): ${c('E73-PHU')} rolled back to ${c('SAVEPOINT_1')}; ${c('E73-CHINH')} committed. In JPA, use a non-throwing check or ${c('REQUIRES_NEW')}.</p>`,
  },

  /* 12. REQUIRED vs REQUIRES_NEW vs NESTED */
  {
    t: 'REQUIRED vs REQUIRES_NEW vs NESTED',
    body: `${threeModes()}
${bang(
      ['Criterion', 'REQUIRED', 'REQUIRES_NEW', 'NESTED'],
      [
        ['Connections used', '1', '<b>2</b> (outer suspended)', '1'],
        ['Outer rolls back', 'Inner rolls back', '<span class="xanh">Inner stays committed</span>', 'Inner rolls back too'],
        ['Inner rolls back', 'Outer marked rollback-only', 'Outer can catch &amp; commit', 'Rolls back to savepoint; outer continues'],
        ['JpaTransactionManager', 'Supported', 'Supported', '<span class="do">Not supported</span> (JDBC only)'],
      ],
      { crit: true, co: 19 },
    )}`,
  },

  /* 13. Case 6: Pool deadlock code & output */
  {
    t: 'Case 6: REQUIRES_NEW needs a second connection',
    body: `${runJava(
      `@Transactional
public void giuRoiXinThem(String ai) throws InterruptedException {
    bookings.count();                    // outer TX holds connection #1
    Thread.sleep(300);
    audit.ghiRieng(ai + " ghi nhật ký"); // REQUIRES_NEW asks for connection #2
}`,
      `=== 6. pool 2 kết nối, 2 luồng cùng giuRoiXinThem (REQUIRES_NEW bên trong)
  (log) HikariPool-1 - Connection is not available, request timed out
    after 2000ms (total=2, active=2, idle=0, waiting=0)
  luồng-1: CannotCreateTransactionException sau 2343 ms — Could not open JPA EntityManager for transaction
  luồng-2: CannotCreateTransactionException sau 2344 ms — Could not open JPA EntityManager for transaction
  CSDL: bookings E73-* = (không có) · audit_log = (không có)`,
      { sm: true, hl: [3, 5], hlOut: [2, 3, 4, 5] },
    )}
${box('What PostgreSQL saw in Case 6', '<code class="i">00:21:05.488 [126] BEGIN</code> and <code class="i">00:21:05.488 [127] BEGIN</code> → 2.3 s stall → <code class="i">00:21:07.796 [127] ROLLBACK</code> and <code class="i">00:21:07.797 [126] ROLLBACK</code>.', 'do2')}`,
  },

  /* 14. Pool deadlock diagram */
  {
    t: 'Inside the 2-connection pool deadlock',
    body: `${poolDeadlock()}
${box('Same trap at production scale — and how to prevent it', 'With a 10-connection pool, the exact same deadlock needs only <b>10 concurrent requests</b> — a normal afternoon. Rule: a <code class="i">REQUIRES_NEW</code> path needs up to <b>2 connections per request</b> — size the pool for it, keep the inner TX tiny, or move audit writes after commit with an event (Chapter 14).', 'xanh')}`,
  },

  /* 15. Hacker corner */
  {
    t: 'Hacker corner: the evidence that rolls back',
    body: `${hackerAudit()}
${vsd(
      `<p style="font-size:19px;margin:0">Logging a “failed login” counter or “suspicious transfer” inside the <b>same</b> ${c('REQUIRED')} transaction (Case 2) means every failure erases its own trace.</p>`,
      `<p style="font-size:19px;margin:0">Write security events in ${c('REQUIRES_NEW')} (Case 1) or an after-rollback event listener, alert on them, and <b>write a test</b> asserting the row exists after a failure.</p>`,
      '✗ Vulnerable (OWASP A09)',
      '✓ Defended',
    )}`,
  },

  /* 16. Prisma comparison & production rules */
  {
    t: 'Compared with Node.js (Prisma) & production rules',
    body: `${bang(
      ['Aspect', 'Spring (@Transactional)', 'Node.js (Prisma)'],
      [
        ['Join current TX', 'Declarative: ' + c('REQUIRED') + ' (default)', 'Explicit: pass ' + c('tx') + ' inside ' + c('prisma.$transaction(tx => …)')],
        ['Independent write', c('Propagation.REQUIRES_NEW'), 'Use global ' + c('prisma') + ' instead of ' + c('tx') + ' (easy by accident)'],
        ['Pool deadlock', 'Yes — 2 connections per request', '<b>Same deadlock</b> when mixing ' + c('tx') + ' and global ' + c('prisma')],
        ['Savepoints', c('NESTED') + ' (JDBC manager only)', 'No interactive API — must run raw SQL ' + c('SAVEPOINT')],
      ],
      { crit: true, co: 19 },
    )}
${icards([
      [icoLayers, 'Separate audit bean', 'Put <code class="i">REQUIRES_NEW</code> in a small separate bean — calling via <code class="i">this</code> silently gives <code class="i">REQUIRED</code> (Lesson 6.5).'],
      [icoAlert, 'Prod log signal', '<code class="i">UnexpectedRollbackException</code> means code caught a TX error and kept going — fix the design.'],
      [icoDb, 'Pool sizing', 'Count the worst-case connections one request can hold at once (Chapter 16).'],
    ], 3, { fs: 18 })}`,
  },

  /* 17. Interview questions */
  {
    t: 'What the interviewer will ask',
    body: `${icards([
      [icoBranch, '1. "REQUIRED vs REQUIRES_NEW?"', '<code class="i">REQUIRED</code> joins the caller’s TX; <code class="i">REQUIRES_NEW</code> suspends it and commits independently on a <b>second connection</b> (log: two PIDs).'],
      [icoAlert, '2. "What is UnexpectedRollbackException?"', 'An inner <code class="i">REQUIRED</code> method threw, marking the shared TX <b>rollback-only</b>; the caller caught it and tried to commit, so Spring rolled back and threw.'],
      [icoBookmark, '3. "REQUIRES_NEW vs NESTED?"', '<code class="i">NESTED</code> is a savepoint in the same TX &amp; connection (outer rollback undoes it too). Not supported by JPA by default; supported by JDBC.'],
      [icoDb, '4. "Any risk with REQUIRES_NEW?"', '<b>Two connections per request</b>: on a small pool, concurrent requests deadlock until timeout (both failed after ~2.3 s in Case 6).'],
    ], 2, { fs: 19 })}
${box('Interview tip', 'Citing the <b>two PostgreSQL PIDs</b> and the <b>HikariCP pool-deadlock math</b> shows hands-on production understanding, not textbook memorization.', 'lam')}`,
  },

  /* 18. Practice & solution */
  {
    t: 'Practice (20 min): fix UnexpectedRollbackException',
    body: `${box('Task', 'Case 3 catches <code class="i">kiemPhong("LAB-01")</code> and wants to keep the booking, but gets <code class="i">UnexpectedRollbackException</code>. Change <b>only</b> <code class="i">KiemService.kiemPhong</code> so <code class="i">E73-BAT</code> commits.', '')}
${java(`@Transactional(noRollbackFor = IllegalStateException.class)
public void kiemPhong(String code) {
    throw new IllegalStateException("phòng " + code + " đang bảo trì");
}`, { sm: true, hl: [1] })}
${term(`=== 3. bắt lỗi của phương thức REQUIRED bên trong
  đã bắt: phòng LAB-01 đang bảo trì — đi tiếp, chuẩn bị commit
  CSDL: bookings E73-* = E73-BAT · audit_log = (không có)`, { sm: true, hl: [3] })}
${box('Other valid options', 'Removing <code class="i">@Transactional</code> completely also works (a check that reads nothing needs no transaction). Switching to <code class="i">REQUIRES_NEW</code> works too, but costs a second connection (Case 6).', 'xanh')}`,
  },

  /* 19. Check yourself */
  {
    t: 'Check yourself',
    to: true,
    giua: true,
    body: `
<ol>
  <li>A booking fails after calling ${c('audit.ghiRieng()')} (${c('REQUIRES_NEW')}) — how many PostgreSQL connections were used, and which row survives?</li>
  <li>Why does catching an exception from an inner ${c('REQUIRED')} method still fail with ${c('UnexpectedRollbackException')}?</li>
  <li>Why did ${c('NESTED')} fail with ${c('JpaTransactionManager')}, and what SQL does ${c('JdbcTransactionManager')} send to PostgreSQL?</li>
</ol>
${box('Answers', '1) <b>Two connections</b> (<code class="i">[126]</code> and <code class="i">[127]</code>); the audit row survives while the booking rolls back. 2) The inner proxy already marked the shared TX <b>rollback-only</b>; catching does not clear that flag. 3) Hibernate’s <code class="i">JpaDialect</code> does not expose savepoints to Spring; JDBC runs <code class="i">SAVEPOINT</code> / <code class="i">ROLLBACK TO SAVEPOINT</code> on one connection.', 'xanh')}`,
  },

  /* 20. Key terms */
  {
    t: 'Key terms to remember',
    body: `${bang(
      ['Term', 'Plain-English meaning'],
      [
        ['Propagation', 'How a ' + c('@Transactional') + ' method relates to a transaction already in progress.'],
        ['Rollback-only', 'A mark on a transaction meaning it can <b>only</b> end in rollback.'],
        ['UnexpectedRollbackException', 'Thrown when code tries to commit a transaction marked rollback-only.'],
        ['Savepoint', 'A named point inside a transaction to roll back to (' + c('SAVEPOINT') + ' / ' + c('ROLLBACK TO SAVEPOINT') + ').'],
        ['Transaction suspension', c('REQUIRES_NEW') + ' parks the outer transaction (and its connection) until the new one ends.'],
      ],
      { crit: true, co: 21 },
    )}
${box('Go deeper', 'Spring Framework Reference (<i>Transaction propagation</i>) · PostgreSQL 16 Docs (<i>SAVEPOINT</i>) · OWASP Top 10 (<i>A09:2021 Security Logging and Monitoring Failures</i>).', 'lam')}`,
  },

  /* 21. Summary */
  {
    t: 'Summary',
    to: true,
    giua: true,
    body: `
<ul>
  <li>${c('REQUIRES_NEW')}: audit row committed on connection ${c('[127]')} while booking on ${c('[126]')} rolled back</li>
  <li>${c('REQUIRED')}: one transaction, one connection, one rollback — nothing left</li>
  <li>Catching an inner ${c('REQUIRED')} exception ⇒ <b>UnexpectedRollbackException</b> at commit</li>
  <li>${c('NESTED')} + JPA: disabled, then <code class="i">JpaDialect does not support savepoints</code>; JDBC uses ${c('SAVEPOINT')}</li>
  <li>${c('REQUIRES_NEW')} on a 2-connection pool, 2 concurrent requests ⇒ both failed after&nbsp;<b>~2.3&nbsp;s</b></li>
</ul>
${box('Next lesson', '<b>Lesson 7.4 — Transaction isolation</b>: dirty reads, non-repeatable reads, phantom reads, and how PostgreSQL MVCC handles concurrent transactions.', 'xanh')}`,
  },
]);
