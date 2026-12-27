/**
 * sb-07-5 — Spring Boot · Chapter 7 · Lesson 7.5 "Optimistic and pessimistic locking".
 * Source: ngu-canh/bai-web.html (Spring Boot 4.1.2, Spring Data JPA 4.1.2, Hibernate ORM 7.4.13.Final,
 * HikariCP 7.0.2, PostgreSQL 16.15 with btree_gist, Prisma 7.10.1 on Node 22).
 */
import { lamDeck, java, js, term, bang, two, cot, box, steps, icards, iconSvg, vsd, c } from './_sb-chung.mjs';

export const deck = {
  key: 'sb-07-5',
  code: 'SB 7.5',
  title: 'Optimistic and pessimistic locking',
  sub: 'Conditional UPDATE · @Lock · @Version · Deadlocks · NOWAIT · SKIP LOCKED · EXCLUDE',
};

/* SVG 1 — Shared meeting room analogy (3 strategies). */
const roomAnalogy = () => `<svg viewBox="0 0 1110 296" width="1110" height="296" font-family="Arial">
  <defs>
    <marker id="rmA" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto">
      <path d="M0,0 L10,5 L0,10 z" fill="#1f6b40"/>
    </marker>
  </defs>
  <!-- Pessimistic -->
  <rect x="8" y="4" width="344" height="288" rx="14" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <text x="180" y="36" text-anchor="middle" font-size="23" font-weight="800" fill="#245077">Pessimistic</text>
  <rect x="48" y="54" width="120" height="72" rx="10" fill="#fff" stroke="#336791" stroke-width="2"/>
  <circle cx="88" cy="90" r="14" fill="none" stroke="#e08a1e" stroke-width="4"/>
  <line x1="102" y1="90" x2="146" y2="90" stroke="#e08a1e" stroke-width="4"/>
  <line x1="132" y1="90" x2="132" y2="102" stroke="#e08a1e" stroke-width="4"/>
  <line x1="143" y1="90" x2="143" y2="100" stroke="#e08a1e" stroke-width="4"/>
  <text x="108" y="146" text-anchor="middle" font-size="16" font-weight="700" fill="#245077">key taken</text>
  <circle cx="222" cy="76" r="10" fill="#336791"/><rect x="210" y="90" width="24" height="28" rx="6" fill="#336791"/>
  <circle cx="266" cy="76" r="10" fill="#7a9bb8"/><rect x="254" y="90" width="24" height="28" rx="6" fill="#7a9bb8"/>
  <circle cx="310" cy="76" r="10" fill="#a8bfd4"/><rect x="298" y="90" width="24" height="28" rx="6" fill="#a8bfd4"/>
  <text x="266" y="146" text-anchor="middle" font-size="16" font-weight="700" fill="#555">queue at desk</text>
  <text x="180" y="180" text-anchor="middle" font-size="17" fill="#333">Take the key at reception before</text>
  <text x="180" y="203" text-anchor="middle" font-size="17" fill="#333">looking inside. Next person waits.</text>
  <rect x="34" y="236" width="292" height="38" rx="8" fill="#336791"/>
  <text x="180" y="261" text-anchor="middle" font-size="16" font-weight="700" fill="#fff">Lock on read → others wait</text>

  <!-- Optimistic -->
  <rect x="383" y="4" width="344" height="288" rx="14" fill="#fff7ef" stroke="#e08a1e" stroke-width="2.5"/>
  <text x="555" y="36" text-anchor="middle" font-size="23" font-weight="800" fill="#b85a2b">Optimistic</text>
  <rect x="475" y="52" width="160" height="84" rx="10" fill="#fff" stroke="#e08a1e" stroke-width="2"/>
  <text x="555" y="76" text-anchor="middle" font-size="16" font-weight="700" fill="#666">Door sheet</text>
  <text x="518" y="114" text-anchor="middle" font-size="20" font-weight="800" fill="#999" text-decoration="line-through">v = 1</text>
  <text x="594" y="114" text-anchor="middle" font-size="20" font-weight="800" fill="#c0392b">v = 2!</text>
  <text x="555" y="154" text-anchor="middle" font-size="16" font-weight="700" fill="#c0392b">changed → start again</text>
  <text x="555" y="182" text-anchor="middle" font-size="17" fill="#333">Walk in freely; check the version</text>
  <text x="555" y="205" text-anchor="middle" font-size="17" fill="#333">number on the door before writing.</text>
  <rect x="409" y="236" width="292" height="38" rx="8" fill="#e08a1e"/>
  <text x="555" y="261" text-anchor="middle" font-size="16" font-weight="700" fill="#fff">No lock → check on write</text>

  <!-- Conditional update -->
  <rect x="758" y="4" width="344" height="288" rx="14" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="930" y="36" text-anchor="middle" font-size="23" font-weight="800" fill="#1f6b40">Conditional update</text>
  <rect x="780" y="56" width="152" height="68" rx="10" fill="#fff" stroke="#2f7d4f" stroke-width="2"/>
  <text x="856" y="84" text-anchor="middle" font-size="16" font-weight="700" fill="#1f6b40">“Give me room</text>
  <text x="856" y="108" text-anchor="middle" font-size="16" font-weight="700" fill="#1f6b40">IF it is free”</text>
  <line x1="936" y1="90" x2="974" y2="90" stroke="#1f6b40" stroke-width="3" marker-end="url(#rmA)"/>
  <rect x="982" y="56" width="98" height="30" rx="7" fill="#2f7d4f"/>
  <text x="1031" y="77" text-anchor="middle" font-size="16" font-weight="800" fill="#fff">1 row ✓</text>
  <rect x="982" y="94" width="98" height="30" rx="7" fill="#c0392b"/>
  <text x="1031" y="115" text-anchor="middle" font-size="16" font-weight="800" fill="#fff">0 rows ✗</text>
  <text x="930" y="150" text-anchor="middle" font-size="16" font-weight="700" fill="#1f6b40">yes or no in one atomic step</text>
  <text x="930" y="182" text-anchor="middle" font-size="17" fill="#333">Never look and then write.</text>
  <text x="930" y="205" text-anchor="middle" font-size="17" fill="#333">Database checks &amp; updates together.</text>
  <rect x="784" y="236" width="292" height="38" rx="8" fill="#2f7d4f"/>
  <text x="930" y="261" text-anchor="middle" font-size="16" font-weight="700" fill="#fff">1 atomic SQL statement</text>
</svg>`;

/* SVG 2 — Pessimistic vs Optimistic timelines. */
const pessVsOpt = () => `<svg viewBox="0 0 1110 330" width="1110" height="330" font-family="Arial">
  <!-- Left: Pessimistic -->
  <rect x="4" y="4" width="544" height="322" rx="14" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <text x="276" y="38" text-anchor="middle" font-size="21" font-weight="800" fill="#245077">Pessimistic · @Lock(PESSIMISTIC_WRITE)</text>
  <text x="26" y="108" font-size="19" font-weight="800" fill="#245077">T1</text>
  <rect x="64" y="78" width="136" height="44" rx="8" fill="#336791"/>
  <text x="132" y="106" text-anchor="middle" font-size="16" font-weight="700" fill="#fff">SELECT lock</text>
  <rect x="208" y="78" width="96" height="44" rx="8" fill="#fff" stroke="#336791" stroke-width="2"/>
  <text x="256" y="106" text-anchor="middle" font-size="16" font-weight="700" fill="#333">50 ms</text>
  <rect x="312" y="78" width="124" height="44" rx="8" fill="#2f7d4f"/>
  <text x="374" y="106" text-anchor="middle" font-size="16" font-weight="700" fill="#fff">SET 400 ✓</text>

  <line x1="436" y1="66" x2="436" y2="236" stroke="#2f7d4f" stroke-width="2.5" stroke-dasharray="6 5"/>
  <text x="436" y="258" text-anchor="middle" font-size="16" font-weight="700" fill="#1f6b40">COMMIT / unlock</text>

  <text x="26" y="196" font-size="19" font-weight="800" fill="#245077">T2</text>
  <rect x="88" y="166" width="136" height="44" rx="8" fill="#336791"/>
  <text x="156" y="194" text-anchor="middle" font-size="16" font-weight="700" fill="#fff">SELECT lock</text>
  <rect x="232" y="166" width="196" height="44" rx="8" fill="#fff3c4" stroke="#e08a1e" stroke-width="2" stroke-dasharray="6 4"/>
  <text x="330" y="194" text-anchor="middle" font-size="16" font-weight="700" fill="#b85a2b">WAITS for T1 lock</text>
  <rect x="444" y="166" width="92" height="44" rx="8" fill="#2f7d4f"/>
  <text x="490" y="194" text-anchor="middle" font-size="16" font-weight="700" fill="#fff">pts=400</text>
  <text x="276" y="304" text-anchor="middle" font-size="17" font-weight="700" fill="#245077">Callers queue cleanly → 5 succeed, 0 errors</text>

  <!-- Right: Optimistic -->
  <rect x="562" y="4" width="544" height="322" rx="14" fill="#fff7ef" stroke="#e08a1e" stroke-width="2.5"/>
  <text x="834" y="38" text-anchor="middle" font-size="21" font-weight="800" fill="#b85a2b">Optimistic · @Version</text>
  <text x="584" y="108" font-size="19" font-weight="800" fill="#b85a2b">T1</text>
  <rect x="622" y="78" width="144" height="44" rx="8" fill="#fff" stroke="#e08a1e" stroke-width="2"/>
  <text x="694" y="106" text-anchor="middle" font-size="16" font-weight="700" fill="#333">READ 500, v=0</text>
  <rect x="774" y="78" width="84" height="44" rx="8" fill="#fff" stroke="#e08a1e" stroke-width="2"/>
  <text x="816" y="106" text-anchor="middle" font-size="16" font-weight="700" fill="#333">50 ms</text>
  <rect x="866" y="78" width="224" height="44" rx="8" fill="#2f7d4f"/>
  <text x="978" y="106" text-anchor="middle" font-size="16" font-weight="700" fill="#fff">WHERE v=0 → 1 row ✓</text>

  <text x="584" y="196" font-size="19" font-weight="800" fill="#b85a2b">T2</text>
  <rect x="622" y="166" width="144" height="44" rx="8" fill="#fff" stroke="#e08a1e" stroke-width="2"/>
  <text x="694" y="194" text-anchor="middle" font-size="16" font-weight="700" fill="#333">READ 500, v=0</text>
  <rect x="774" y="166" width="84" height="44" rx="8" fill="#fff" stroke="#e08a1e" stroke-width="2"/>
  <text x="816" y="194" text-anchor="middle" font-size="16" font-weight="700" fill="#333">50 ms</text>
  <rect x="866" y="166" width="224" height="44" rx="8" fill="#c0392b"/>
  <text x="978" y="194" text-anchor="middle" font-size="16" font-weight="700" fill="#fff">WHERE v=0 → 0 rows ✗</text>

  <text x="834" y="256" text-anchor="middle" font-size="16" font-weight="700" fill="#c0392b">v is now 1 → ObjectOptimisticLockingFailureException</text>
  <text x="834" y="304" text-anchor="middle" font-size="17" font-weight="700" fill="#b85a2b">No lock wait → 1 wins, 9 fail (HTTP 409) or retry</text>
</svg>`;

/* SVG 3 — Deadlock cycle vs fixed global order. */
const deadlockSvg = () => `<svg viewBox="0 0 1110 202" width="1110" height="202" font-family="Arial">
  <defs>
    <marker id="dlG" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#2f7d4f"/></marker>
    <marker id="dlR" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#c0392b"/></marker>
    <marker id="dlB" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#336791"/></marker>
  </defs>
  <!-- Left: Deadlock -->
  <rect x="4" y="4" width="544" height="194" rx="14" fill="#fdf0ee" stroke="#c0392b" stroke-width="2.5"/>
  <text x="276" y="30" text-anchor="middle" font-size="20" font-weight="800" fill="#a52a1d">Source-first locking ⇒ DEADLOCK (40P01)</text>
  <rect x="24" y="44" width="144" height="42" rx="9" fill="#fff" stroke="#336791" stroke-width="2.5"/>
  <text x="96" y="71" text-anchor="middle" font-size="17" font-weight="800" fill="#245077">T1 (1 → 2)</text>
  <rect x="24" y="118" width="144" height="42" rx="9" fill="#fff" stroke="#336791" stroke-width="2.5"/>
  <text x="96" y="145" text-anchor="middle" font-size="17" font-weight="800" fill="#245077">T2 (2 → 1)</text>
  <rect x="380" y="44" width="144" height="42" rx="9" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <text x="452" y="71" text-anchor="middle" font-size="17" font-weight="800" fill="#245077">Wallet 1</text>
  <rect x="380" y="118" width="144" height="42" rx="9" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <text x="452" y="145" text-anchor="middle" font-size="17" font-weight="800" fill="#245077">Wallet 2</text>
  <line x1="170" y1="60" x2="374" y2="60" stroke="#2f7d4f" stroke-width="3" marker-end="url(#dlG)"/>
  <text x="274" y="54" text-anchor="middle" font-size="16" font-weight="700" fill="#1f6b40">holds</text>
  <line x1="170" y1="146" x2="374" y2="146" stroke="#2f7d4f" stroke-width="3" marker-end="url(#dlG)"/>
  <text x="274" y="166" text-anchor="middle" font-size="16" font-weight="700" fill="#1f6b40">holds</text>
  <line x1="170" y1="74" x2="374" y2="130" stroke="#c0392b" stroke-width="3" stroke-dasharray="6 4" marker-end="url(#dlR)"/>
  <line x1="170" y1="130" x2="374" y2="74" stroke="#c0392b" stroke-width="3" stroke-dasharray="6 4" marker-end="url(#dlR)"/>
  <rect x="210" y="88" width="128" height="28" rx="6" fill="#fff" stroke="#c0392b" stroke-width="2"/>
  <text x="274" y="108" text-anchor="middle" font-size="16" font-weight="800" fill="#c0392b">waits (cycle)</text>
  <text x="276" y="188" text-anchor="middle" font-size="16" font-weight="700" fill="#a52a1d">PostgreSQL waits 1 s (deadlock_timeout) and aborts T1</text>

  <!-- Right: Ordered locking -->
  <rect x="562" y="4" width="544" height="194" rx="14" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="834" y="30" text-anchor="middle" font-size="20" font-weight="800" fill="#1f6b40">Lock smaller ID first ⇒ NO CYCLE</text>
  <rect x="578" y="46" width="56" height="40" rx="8" fill="#336791"/>
  <text x="606" y="72" text-anchor="middle" font-size="17" font-weight="800" fill="#fff">T1</text>
  <line x1="636" y1="66" x2="660" y2="66" stroke="#336791" stroke-width="2.5" marker-end="url(#dlB)"/>
  <rect x="666" y="46" width="110" height="40" rx="8" fill="#fff" stroke="#2f7d4f" stroke-width="2"/>
  <text x="721" y="72" text-anchor="middle" font-size="16" font-weight="700" fill="#1f6b40">lock W1</text>
  <line x1="778" y1="66" x2="802" y2="66" stroke="#2f7d4f" stroke-width="2.5" marker-end="url(#dlG)"/>
  <rect x="808" y="46" width="128" height="40" rx="8" fill="#fff" stroke="#2f7d4f" stroke-width="2"/>
  <text x="872" y="72" text-anchor="middle" font-size="16" font-weight="700" fill="#1f6b40">lock W2</text>
  <line x1="938" y1="66" x2="966" y2="66" stroke="#2f7d4f" stroke-width="2.5" marker-end="url(#dlG)"/>
  <rect x="972" y="46" width="116" height="40" rx="8" fill="#2f7d4f"/>
  <text x="1030" y="72" text-anchor="middle" font-size="16" font-weight="800" fill="#fff">commit ✓</text>

  <rect x="578" y="114" width="56" height="40" rx="8" fill="#336791"/>
  <text x="606" y="140" text-anchor="middle" font-size="17" font-weight="800" fill="#fff">T2</text>
  <line x1="636" y1="134" x2="660" y2="134" stroke="#336791" stroke-width="2.5" marker-end="url(#dlB)"/>
  <rect x="666" y="114" width="110" height="40" rx="8" fill="#fff3c4" stroke="#e08a1e" stroke-width="2" stroke-dasharray="5 4"/>
  <text x="721" y="140" text-anchor="middle" font-size="16" font-weight="700" fill="#b85a2b">waits W1</text>
  <line x1="778" y1="134" x2="802" y2="134" stroke="#2f7d4f" stroke-width="2.5" marker-end="url(#dlG)"/>
  <rect x="808" y="114" width="128" height="40" rx="8" fill="#fff" stroke="#2f7d4f" stroke-width="2"/>
  <text x="872" y="140" text-anchor="middle" font-size="16" font-weight="700" fill="#1f6b40">lock W1, W2</text>
  <line x1="938" y1="134" x2="966" y2="134" stroke="#2f7d4f" stroke-width="2.5" marker-end="url(#dlG)"/>
  <rect x="972" y="114" width="116" height="40" rx="8" fill="#2f7d4f"/>
  <text x="1030" y="140" text-anchor="middle" font-size="16" font-weight="800" fill="#fff">commit ✓</text>
  <text x="834" y="188" text-anchor="middle" font-size="16" font-weight="700" fill="#1f6b40">Both lock min(id) first → 480 + 520 = 1000</text>
</svg>`;

/* SVG 4 — NOWAIT vs SKIP LOCKED. */
const nowaitSkipSvg = () => `<svg viewBox="0 0 1110 196" width="1110" height="196" font-family="Arial">
  <defs>
    <marker id="nwR" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#c0392b"/></marker>
    <marker id="nwG" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#2f7d4f"/></marker>
  </defs>
  <!-- Left: NOWAIT -->
  <rect x="4" y="4" width="544" height="188" rx="14" fill="#fff7ef" stroke="#e08a1e" stroke-width="2.5"/>
  <text x="276" y="30" text-anchor="middle" font-size="20" font-weight="800" fill="#b85a2b">NOWAIT (lock.timeout = 0)</text>
  <rect x="24" y="48" width="208" height="40" rx="8" fill="#2f7d4f"/>
  <text x="128" y="74" text-anchor="middle" font-size="16" font-weight="700" fill="#fff">T1 holds lock (1.5 s)</text>
  <line x1="234" y1="68" x2="268" y2="68" stroke="#2f7d4f" stroke-width="3" marker-end="url(#nwG)"/>
  <rect x="274" y="48" width="116" height="40" rx="8" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <text x="332" y="74" text-anchor="middle" font-size="17" font-weight="800" fill="#245077">Wallet 1</text>

  <rect x="24" y="108" width="150" height="40" rx="8" fill="#336791"/>
  <text x="99" y="134" text-anchor="middle" font-size="16" font-weight="700" fill="#fff">T2: NOWAIT</text>
  <path d="M176,128 L306,128 L306,92" fill="none" stroke="#c0392b" stroke-width="2.5" stroke-dasharray="5 4" marker-end="url(#nwR)"/>
  <path d="M350,90 L350,128 L382,128" fill="none" stroke="#c0392b" stroke-width="3" marker-end="url(#nwR)"/>
  <rect x="388" y="108" width="140" height="40" rx="8" fill="#c0392b"/>
  <text x="458" y="134" text-anchor="middle" font-size="16" font-weight="800" fill="#fff">7 ms · 55P03</text>
  <text x="276" y="178" text-anchor="middle" font-size="16" font-weight="700" fill="#b85a2b">Fails immediately instead of queuing</text>

  <!-- Right: SKIP LOCKED -->
  <rect x="562" y="4" width="544" height="188" rx="14" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="834" y="30" text-anchor="middle" font-size="20" font-weight="800" fill="#1f6b40">SKIP LOCKED (PostgreSQL job queue)</text>
  <g font-size="18" font-weight="800">
    <rect x="586" y="56" width="74" height="42" rx="8" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/><text x="623" y="83" text-anchor="middle" fill="#245077">#1</text>
    <rect x="668" y="56" width="74" height="42" rx="8" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/><text x="705" y="83" text-anchor="middle" fill="#245077">#5</text>
    <rect x="750" y="56" width="74" height="42" rx="8" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/><text x="787" y="83" text-anchor="middle" fill="#245077">#9</text>
    <rect x="842" y="56" width="74" height="42" rx="8" fill="#e1f5e9" stroke="#2f7d4f" stroke-width="2.5"/><text x="879" y="83" text-anchor="middle" fill="#1f6b40">#13</text>
    <rect x="924" y="56" width="74" height="42" rx="8" fill="#e1f5e9" stroke="#2f7d4f" stroke-width="2.5"/><text x="961" y="83" text-anchor="middle" fill="#1f6b40">#17</text>
    <rect x="1006" y="56" width="74" height="42" rx="8" fill="#e1f5e9" stroke="#2f7d4f" stroke-width="2.5"/><text x="1043" y="83" text-anchor="middle" fill="#1f6b40">#21</text>
  </g>
  <rect x="586" y="112" width="238" height="36" rx="8" fill="#336791"/>
  <text x="705" y="136" text-anchor="middle" font-size="16" font-weight="700" fill="#fff">Worker A: [1, 5, 9]</text>
  <rect x="842" y="112" width="238" height="36" rx="8" fill="#2f7d4f"/>
  <text x="961" y="136" text-anchor="middle" font-size="16" font-weight="700" fill="#fff">Worker B: [13, 17, 21]</text>
  <text x="834" y="178" text-anchor="middle" font-size="16" font-weight="700" fill="#1f6b40">Skips locked rows → disjoint batches, zero duplicates</text>
</svg>`;

/* SVG 5 — Lock the shared parent lab row. */
const parentLockSvg = () => `<svg viewBox="0 0 1110 168" width="1110" height="168" font-family="Arial">
  <defs>
    <marker id="plO" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#b85a2b"/></marker>
    <marker id="plG" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#2f7d4f"/></marker>
    <marker id="plR" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#c0392b"/></marker>
  </defs>
  <rect x="6" y="14" width="228" height="78" rx="10" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <text x="120" y="48" text-anchor="middle" font-size="19" font-weight="800" fill="#245077">10 requests</text>
  <text x="120" y="75" text-anchor="middle" font-size="17" fill="#555">for LAB-05 slot</text>
  <line x1="236" y1="53" x2="286" y2="53" stroke="#b85a2b" stroke-width="3" marker-end="url(#plO)"/>

  <rect x="292" y="10" width="296" height="86" rx="12" fill="#fff7ef" stroke="#e08a1e" stroke-width="3"/>
  <text x="440" y="44" text-anchor="middle" font-size="20" font-weight="800" fill="#b85a2b">labs.khoa(5L)</text>
  <text x="440" y="72" text-anchor="middle" font-size="16" font-weight="700" fill="#666">FOR NO KEY UPDATE (queue)</text>

  <line x1="590" y1="34" x2="646" y2="28" stroke="#2f7d4f" stroke-width="3" marker-end="url(#plG)"/>
  <rect x="652" y="6" width="450" height="42" rx="9" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="877" y="33" text-anchor="middle" font-size="17" font-weight="800" fill="#1f6b40">1st caller: overlap = 0 → INSERT → 201</text>

  <line x1="590" y1="72" x2="646" y2="78" stroke="#c0392b" stroke-width="3" marker-end="url(#plR)"/>
  <rect x="652" y="56" width="450" height="42" rx="9" fill="#fdf0ee" stroke="#c0392b" stroke-width="2.5"/>
  <text x="877" y="83" text-anchor="middle" font-size="17" font-weight="800" fill="#a52a1d">Next 9 callers: overlap = 1 → 409 Conflict</text>

  <!-- Parallel lane for another lab -->
  <rect x="6" y="114" width="228" height="44" rx="9" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2"/>
  <text x="120" y="142" text-anchor="middle" font-size="17" font-weight="700" fill="#1f6b40">Requests for LAB-06</text>
  <line x1="236" y1="136" x2="286" y2="136" stroke="#2f7d4f" stroke-width="3" marker-end="url(#plG)"/>
  <rect x="292" y="114" width="296" height="44" rx="9" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2"/>
  <text x="440" y="142" text-anchor="middle" font-size="17" font-weight="700" fill="#1f6b40">labs.khoa(6L) — other row</text>
  <line x1="590" y1="136" x2="646" y2="136" stroke="#2f7d4f" stroke-width="3" marker-end="url(#plG)"/>
  <rect x="652" y="114" width="450" height="44" rx="9" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2"/>
  <text x="877" y="142" text-anchor="middle" font-size="17" font-weight="700" fill="#1f6b40">Runs in parallel — zero cross-lab blocking</text>
</svg>`;

/* SVG 6 — Exclusion constraint overlap diagram. */
const excludeSvg = () => `<svg viewBox="0 0 1110 66" width="1110" height="66" font-family="Arial">
  <defs>
    <marker id="exR" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#c0392b"/></marker>
  </defs>
  <text x="8" y="38" font-size="18" font-weight="800" fill="#245077">LAB-05</text>
  <rect x="266" y="2" width="162" height="62" rx="4" fill="#fde2e0"/>
  <rect x="104" y="4" width="324" height="26" rx="6" fill="#2f7d4f"/>
  <text x="266" y="23" text-anchor="middle" font-size="16" font-weight="700" fill="#fff">Booking 1: 08:00–10:00 (201)</text>
  <rect x="266" y="34" width="324" height="26" rx="6" fill="#c0392b"/>
  <text x="428" y="53" text-anchor="middle" font-size="16" font-weight="700" fill="#fff">Booking 2: 09:00–11:00 (&amp;&amp;)</text>
  <line x1="598" y1="33" x2="642" y2="33" stroke="#c0392b" stroke-width="3" marker-end="url(#exR)"/>
  <rect x="650" y="4" width="454" height="58" rx="10" fill="#fdf0ee" stroke="#c0392b" stroke-width="2.5"/>
  <text x="877" y="27" text-anchor="middle" font-size="17" font-weight="800" fill="#a52a1d">lab_id = AND tsrange &amp;&amp;</text>
  <text x="877" y="51" text-anchor="middle" font-size="16" font-weight="700" fill="#555">GiST rejects (23P01 / 40P01) · CANCELLED ignored</text>
</svg>`;

/* SVG 7 — Decision tree for choosing a concurrency mechanism. */
const decisionTree = () => `<svg viewBox="0 0 1110 348" width="1110" height="348" font-family="Arial">
  <defs>
    <marker id="dtA" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#b85a2b"/></marker>
  </defs>
  <rect x="6" y="124" width="224" height="98" rx="12" fill="#fffaf5" stroke="#b85a2b" stroke-width="3"/>
  <text x="118" y="164" text-anchor="middle" font-size="21" font-weight="800" fill="#b85a2b">Which race are</text>
  <text x="118" y="194" text-anchor="middle" font-size="21" font-weight="800" fill="#b85a2b">you stopping?</text>

  <path d="M232,148 L294,44" fill="none" stroke="#b85a2b" stroke-width="3" marker-end="url(#dtA)"/>
  <path d="M232,164 L294,132" fill="none" stroke="#b85a2b" stroke-width="3" marker-end="url(#dtA)"/>
  <path d="M232,182 L294,220" fill="none" stroke="#b85a2b" stroke-width="3" marker-end="url(#dtA)"/>
  <path d="M232,198 L294,306" fill="none" stroke="#b85a2b" stroke-width="3" marker-end="url(#dtA)"/>

  <rect x="302" y="8" width="328" height="72" rx="10" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="466" y="38" text-anchor="middle" font-size="21" font-weight="800" fill="#1f6b40">Conditional UPDATE</text>
  <text x="466" y="64" text-anchor="middle" font-size="16" fill="#555" font-family="Menlo,monospace">where points &gt;= 100</text>
  <text x="652" y="36" font-size="19" font-weight="800" fill="#1f6b40">Balance, stock, counters</text>
  <text x="652" y="62" font-size="17" fill="#555">Rule fits in 1 SQL statement — cheapest</text>

  <rect x="302" y="94" width="328" height="72" rx="10" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <text x="466" y="124" text-anchor="middle" font-size="21" font-weight="800" fill="#245077">Pessimistic @Lock</text>
  <text x="466" y="150" text-anchor="middle" font-size="16" fill="#555" font-family="Menlo,monospace">FOR NO KEY UPDATE</text>
  <text x="652" y="122" font-size="19" font-weight="800" fill="#245077">Hot row or shared parent</text>
  <text x="652" y="148" font-size="17" fill="#555">Multi-step check; lock in fixed ID order</text>

  <rect x="302" y="180" width="328" height="72" rx="10" fill="#fff7ef" stroke="#e08a1e" stroke-width="2.5"/>
  <text x="466" y="210" text-anchor="middle" font-size="21" font-weight="800" fill="#b85a2b">Optimistic @Version</text>
  <text x="466" y="236" text-anchor="middle" font-size="16" fill="#555" font-family="Menlo,monospace">where id=? and version=?</text>
  <text x="652" y="208" font-size="19" font-weight="800" fill="#b85a2b">Edit forms &amp; approvals</text>
  <text x="652" y="234" font-size="17" fill="#555">Rare conflicts; return 409 + version / ETag</text>

  <rect x="302" y="266" width="328" height="72" rx="10" fill="#fdf0ee" stroke="#c0392b" stroke-width="2.5"/>
  <text x="466" y="296" text-anchor="middle" font-size="21" font-weight="800" fill="#a52a1d">DB Constraint</text>
  <text x="466" y="322" text-anchor="middle" font-size="16" fill="#555" font-family="Menlo,monospace">UNIQUE · EXCLUDE · CHECK</text>
  <text x="652" y="294" font-size="19" font-weight="800" fill="#a52a1d">Invariants for ALL writers</text>
  <text x="652" y="320" font-size="17" fill="#555">Holds even for batch scripts or other services</text>
</svg>`;

/* SVG 8 — Hacker corner: racing the balance (Starbucks May 2015 / Burp Suite 2023). */
const hackerRaceSvg = () => `<svg viewBox="0 0 1110 228" width="1110" height="228" font-family="Arial">
  <defs>
    <marker id="hkR" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#c0392b"/></marker>
  </defs>
  <rect x="8" y="34" width="228" height="160" rx="14" fill="#fdf0ee" stroke="#c0392b" stroke-width="2.5"/>
  <text x="122" y="72" text-anchor="middle" font-size="21" font-weight="800" fill="#a52a1d">Attacker</text>
  <text x="122" y="102" text-anchor="middle" font-size="17" font-weight="700" fill="#333">Burp Suite (2023)</text>
  <text x="122" y="130" text-anchor="middle" font-size="16" fill="#555">Single-packet attack</text>
  <rect x="25" y="148" width="194" height="32" rx="7" fill="#c0392b"/>
  <text x="122" y="170" text-anchor="middle" font-size="16" font-weight="700" fill="#fff">2 transfers at t = 0 ms</text>

  <line x1="238" y1="84" x2="320" y2="84" stroke="#c0392b" stroke-width="3" marker-end="url(#hkR)"/>
  <line x1="238" y1="150" x2="320" y2="150" stroke="#c0392b" stroke-width="3" marker-end="url(#hkR)"/>
  <text x="270" y="72" text-anchor="middle" font-size="16" font-weight="700" fill="#c0392b">Req 1</text>
  <text x="270" y="138" text-anchor="middle" font-size="16" font-weight="700" fill="#c0392b">Req 2</text>

  <rect x="326" y="12" width="406" height="204" rx="14" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <text x="529" y="42" text-anchor="middle" font-size="19" font-weight="800" fill="#245077">Server (check-then-write, no lock)</text>
  <rect x="346" y="60" width="366" height="48" rx="9" fill="#fff" stroke="#336791" stroke-width="2"/>
  <text x="529" y="90" text-anchor="middle" font-size="16" font-weight="700" fill="#333">Read Card A = $50 ✓ → credit Card B +$50</text>
  <rect x="346" y="124" width="366" height="48" rx="9" fill="#fff" stroke="#336791" stroke-width="2"/>
  <text x="529" y="154" text-anchor="middle" font-size="16" font-weight="700" fill="#333">Read Card A = $50 ✓ → credit Card B +$50</text>
  <text x="529" y="202" text-anchor="middle" font-size="16" font-weight="700" fill="#c0392b">Both pass the check before either deducts</text>

  <line x1="734" y1="114" x2="788" y2="114" stroke="#c0392b" stroke-width="3" marker-end="url(#hkR)"/>
  <rect x="796" y="34" width="306" height="160" rx="14" fill="#fdf0ee" stroke="#c0392b" stroke-width="2.5"/>
  <text x="949" y="68" text-anchor="middle" font-size="21" font-weight="800" fill="#a52a1d">Credited TWICE</text>
  <text x="949" y="102" text-anchor="middle" font-size="18" font-weight="700" fill="#1f6b40">Card B: +$100</text>
  <text x="949" y="132" text-anchor="middle" font-size="18" font-weight="700" fill="#333">Card A: −$50 (once)</text>
  <text x="949" y="172" text-anchor="middle" font-size="16" font-weight="700" fill="#c0392b">Free balance created from thin air</text>
</svg>`;

/* Crisp 1-color line icons for icards. */
const icoLock = iconSvg('<rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/>', '#336791');
const icoCycle = iconSvg('<path d="M21 12a9 9 0 0 1-9 9m9-9a9 9 0 0 0-9-9m9 9H3m0 0l3-3m-3 3l3 3"/>', '#c0392b');
const icoFast = iconSvg('<polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"/>', '#e08a1e');
const icoShield = iconSvg('<path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/><path d="M9 12l2 2 4-4"/>', '#2f7d4f');
const icoDoc = iconSvg('<path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/><line x1="8" y1="13" x2="16" y2="13"/><line x1="8" y1="17" x2="13" y2="17"/>', '#336791');
const icoTag = iconSvg('<path d="M20.59 13.41l-7.17 7.17a2 2 0 0 1-2.83 0L2 12V2h10l8.59 8.59a2 2 0 0 1 0 2.82z"/><line x1="7" y1="7" x2="7.01" y2="7"/>', '#e08a1e');
const icoPulse = iconSvg('<polyline points="22 12 18 12 15 21 9 3 6 12 2 12"/>', '#2f7d4f');

export const slides = lamDeck({ chuong: 'Chapter 7 — JPA in depth', bai: '7.5' }, [
  /* 1. Cover */
  {
    cover: true,
    t: 'Optimistic and<br>pessimistic locking',
    sub: 'Closing the wallet race and double booking —<br>four mechanisms, deadlocks, NOWAIT, SKIP LOCKED &amp; EXCLUDE.',
  },

  /* 2. Learning goals */
  {
    t: 'What you will get from this lesson',
    body: icards([
      [icoLock, 'Four ways to guard a wallet', 'Conditional UPDATE, pessimistic lock, <code class="i">@Version</code>, and retry — measured live.'],
      [icoCycle, 'Deadlocks &amp; one-line fix', 'Why opposite lock order hits <code class="i">40P01</code>, and how ID ordering stops cycles.'],
      [icoFast, 'NOWAIT &amp; SKIP LOCKED', 'Fail in 7 ms on locked rows, or claim disjoint job-queue rows.'],
      [icoShield, 'Zero double booking', 'Lock a shared parent row (<code class="i">labs</code>) or enforce <code class="i">EXCLUDE USING gist</code>.'],
    ], 2, { fs: 19 }) +
    box('Two open races we close today', '<b>Lesson 6.5:</b> 10 concurrent withdrawals from a 500-pt wallet booked 10 times (wallet = 400).<br><b>Lab 6 stretch:</b> 10 students booking IOT-01 08:00–10:00 at once created 10, 5, 5 rows.', 'lam') +
    box('Also in this lesson', 'Starbucks gift-card race (May 2015), Node.js / Prisma 7 comparison, and a 20-thread deadlock drill.', ''),
  },

  /* 3. Everyday analogy first */
  {
    t: 'Everyday example first: a shared meeting room',
    body: roomAnalogy() +
      `<p style="font-size:22px;margin:0">Every race bug hides in the <b>gap between reading and writing</b>. Each strategy closes that gap differently:</p>` +
      two(
        box('Hot row / high contention', '<b>Conditional UPDATE</b> or <b>pessimistic lock</b> — avoids wasted retries when many threads collide.', 'xanh'),
        box('Rare conflicts', '<b>Optimistic @Version</b> — readers never block each other; the rare loser simply retries.', 'lam'),
      ),
  },

  /* 4. Four ways — Repository & Entity */
  {
    t: 'Four ways to subtract 100 points: repo & entity',
    body: java(`public interface WalletRepo extends JpaRepository<Wallet, Long> {
    @Modifying
    @Query("update Wallet w set w.points = w.points - 100 "
         + "where w.id = :id and w.points >= 100")
    int truNeuDu(Long id);                     // 1. Atomic conditional UPDATE
    @Lock(LockModeType.PESSIMISTIC_WRITE)
    @Query("select w from Wallet w where w.id = :id")
    Wallet khoa(Long id);                      // 2. Pessimistic: FOR NO KEY UPDATE
    @Lock(LockModeType.PESSIMISTIC_WRITE)
    @QueryHints(@QueryHint(name = "jakarta.persistence.lock.timeout", value = "0"))
    @Query("select w from Wallet w where w.id = :id")
    Wallet khoaKhongCho(Long id);              // NOWAIT (lock.timeout = 0)
}`, { sm: true, hl: [3, 4, 6, 10] }) +
      two(
        java(`@Entity @Table(name = "wallets")
public class WalletV {
    @Id private Long id;
    private int points;
    @Version private int version; // 3 & 4
}`, { sm: true, hl: [5] }),
        box('What each annotation tells JPA', '<b>@Modifying + WHERE</b> checks and updates in one statement.<br><b>@Lock(PESSIMISTIC_WRITE)</b> locks the row at SELECT.<br><b>@Version</b> appends <code class="i">and version = ?</code> on flush.', 'lam'),
      ),
  },

  /* 5. Four ways — Service methods */
  {
    t: 'Service code: atomic, pessimistic & optimistic',
    body: two(
      cot(
        java(`@Transactional // 1. Conditional UPDATE (atomic)
public boolean nguyenTu() {
    if (wallets.truNeuDu(1L) == 0) return false;
    cho50(); ghiLuot();
    return true;
}`, { sm: true, hl: [3] }),
        java(`@Transactional // 2. Pessimistic (others wait)
public boolean biQuan() {
    Wallet w = wallets.khoa(1L);
    if (w.getPoints() < 100) return false;
    cho50();
    w.setPoints(w.getPoints() - 100);
    ghiLuot(); return true;
}`, { sm: true, hl: [3] }),
      ),
      cot(
        java(`@Transactional // 3. Optimistic @Version
public boolean lacQuan() {
    WalletV w = walletsV.findById(1L).orElseThrow();
    if (w.getPoints() < 100) return false;
    cho50();
    w.setPoints(w.getPoints() - 100);
    ghiLuot(); return true;
}`, { sm: true, hl: [3] }),
        box('Benchmark setup', 'Baseline <code class="i">khongKhoa()</code> (6.5) reads, checks, sleeps <b>50 ms</b>, writes. Each runs <b>10 parallel threads × 3 rounds</b> (wallet reset to <b>500</b>).', 'lam'),
      ),
    ) +
    box('Way 4 — @Version + retry (up to 10 attempts)', 'Wrap <code class="i">lacQuan()</code> in a retry loop <b>outside</b> <code class="i">@Transactional</code> so each retry opens a fresh transaction and reads the new version.', 'xanh'),
  },

  /* 6. Real benchmark results + Hibernate SQL */
  {
    t: 'Measured: 10 parallel threads on a 500-point wallet',
    body: bang(
      ['Strategy', 'Booked', 'Final wallet', 'Errors / retries', 'Time (3 rounds)'],
      [
        ['0. No lock (6.5)', '<span class="do">10</span>', '<span class="do">400</span>', 'none (silent race bug)', '276–1037 ms'],
        ['1. Conditional UPDATE', '<span class="xanh">5</span>', '<span class="xanh">0</span>', '5 × insufficient (0 rows)', '354–1169 ms'],
        ['2. Pessimistic @Lock', '<span class="xanh">5</span>', '<span class="xanh">0</span>', '5 × insufficient (queued)', '400–755 ms'],
        ['3. @Version (no retry)', '1', '400', '<span class="do">9 × OptimisticLockingFailure</span>', '79–355 ms'],
        ['4. @Version + retry (≤10)', '<span class="xanh">5</span>', '<span class="xanh">0</span>', '<b>35 retries / round</b>', '488–609 ms'],
      ],
      { crit: true, co: 18, hl: [1, 2] },
    ) +
    term(`  30 DEBUG SQL: select l1_0.id,l1_0.capacity,l1_0.code,l1_0.name from labs l1_0 where l1_0.id=? for no key update of l1_0
  39 DEBUG SQL: select w1_0.id,w1_0.points from wallets w1_0 where w1_0.id=? for no key update of w1_0
   1 DEBUG SQL: select w1_0.id,w1_0.points from wallets w1_0 where w1_0.id=? for no key update of w1_0 nowait`, { sm: true, hl: [2, 3], title: 'Hibernate 7.4 · PostgreSQL 16.15 · generated SQL' }) +
    box('Why FOR NO KEY UPDATE?', 'Hibernate 7 on PostgreSQL emits <code class="i">for no key update</code> — it locks the row against competing updates while still letting other transactions insert rows referencing this key.', 'lam'),
  },

  /* 7. Under the hood: Pessimistic vs Optimistic SVG */
  {
    t: 'Under the hood: pessimistic queue vs optimistic flush',
    body: pessVsOpt() +
      two(
        box('Why @Version needed 35 retries', 'On a <b>hot row</b> (10 threads hitting 1 wallet), 9 fail per wave. Each retry re-runs the 50 ms work — pessimistic or conditional update wins here.', 'do2'),
        box('When @Version shines', '<b>Rare conflicts</b> (two admins editing the same booking) — zero lock wait for 99.9% of requests; return <b>409</b> with the current version.', 'xanh'),
      ),
  },

  /* 8. Deadlock SVG + real PostgreSQL output */
  {
    t: 'Deadlock: when two locks form a cycle',
    body: deadlockSvg() +
      term(`=== 5. Deadlock: luồng 1 chuyển ví 1 → 2, luồng 2 chuyển ví 2 → 1, mỗi luồng khoá ví NGUỒN trước
  luồng 1 CannotAcquireLockException sau 1220 ms ← PSQLException SQLState 40P01: ERROR: deadlock detected
  luồng 2 OK sau 1257 ms  ·  ví 1 = 530 · ví 2 = 470
Detail: Process 129 waits for ShareLock on transaction 1060; blocked by process 128.
Process 128 waits for ShareLock on transaction 1059; blocked by process 129.
=== 5b. Sửa: mọi luồng khoá ví có id NHỎ trước
  luồng 1 OK sau 547 ms  ·  luồng 2 OK sau 334 ms  ·  ví 1 = 480 · ví 2 = 520`, { sm: true, hl: [2, 7] }) +
      box('Rule', 'When one transaction locks multiple rows, <b>always lock them in a fixed global order</b> (e.g. ascending ID).', 'xanh'),
  },

  /* 9. The one-line deadlock fix in Java */
  {
    t: 'Deadlock: the one-line fix in Java',
    body: java(`@Transactional
public void chuyen(long tu, long den, int n, boolean theoThuTuId)
        throws InterruptedException {
    long dau = theoThuTuId ? Math.min(tu, den) : tu;
    long sau = theoThuTuId ? Math.max(tu, den) : den;
    Wallet x = wallets.khoa(dau);
    Thread.sleep(200);                    // let the other thread lock its first wallet
    Wallet y = wallets.khoa(sau);
    Wallet a = x.getId() == tu ? x : y, b = x.getId() == tu ? y : x;
    a.setPoints(a.getPoints() - n); b.setPoints(b.getPoints() + n);
}`, { sm: true, hl: [4, 5] }) +
      vsd(
        `<p style="font-size:20px;margin:0"><b>theoThuTuId = false</b> (source wallet first)</p>
         <p style="font-size:19px;margin:6px 0 0">Thread 1 locks wallet 1 → waits for 2; Thread 2 locks 2 → waits for 1.</p>
         <p style="font-size:19px;margin:6px 0 0">Thread 1 aborted (<code class="i">40P01</code>) after <b>1220 ms</b>; only 1 transfer finishes (<b>530 / 470</b>).</p>`,
        `<p style="font-size:20px;margin:0"><b>theoThuTuId = true</b> (smaller ID first)</p>
         <p style="font-size:19px;margin:6px 0 0">Every thread locks <code class="i">Math.min(tu, den)</code> first, then <code class="i">Math.max</code>.</p>
         <p style="font-size:19px;margin:6px 0 0">Zero deadlocks: T1 OK (<b>547 ms</b>), T2 OK (<b>334 ms</b>), final <b>480 / 520</b> (sum 1000).</p>`,
      ),
  },

  /* 10. NOWAIT and SKIP LOCKED */
  {
    t: 'Not waiting: NOWAIT and SKIP LOCKED',
    body: nowaitSkipSvg() +
      term(`=== 6. NOWAIT: một luồng giữ khoá ví 1 trong 1,5 s; luồng khác hỏi khoá với lock.timeout = 0
  CannotAcquireLockException sau 7 ms
  ← PSQLException SQLState 55P03: ERROR: could not obtain lock on row in relation "wallets"
=== 7. SKIP LOCKED: hai "worker" cùng lấy 3 lượt PENDING để xử lý
  worker nhận [1, 5, 9]
  worker nhận [13, 17, 21]`, { sm: true, hl: [2, 3, 5, 6] }) +
      two(
        box('NOWAIT use case', 'Fail in <b>7 ms</b> (<code class="i">55P03</code>) for “someone else is editing this, try later” screens.', ''),
        box('SKIP LOCKED use case', 'PostgreSQL job queues (Chapter 14): workers claim disjoint <code class="i">PENDING</code> rows without blocking.', 'xanh'),
      ),
  },

  /* 11. Closing Lab 6 stretch: 10 students, 1 slot */
  {
    t: 'Lab 6 stretch: 10 students, one lab slot',
    body: two(
      cot(
        term(`$ bash ban10.sh 41880   # vòng 1: IOT-01 08:00–10:00
     10 201
  số dòng trong CSDL: 10
$ bash ban10.sh 41880   # vòng 2
      5 201
      5 409
  số dòng trong CSDL: 5
$ bash ban10.sh 41880   # vòng 3: 5×201, 5×409 → 5 rows`, { sm: true, hl: [2, 3, 5, 7], title: 'HTTP · Lab 6 reference solution' }),
        box('Write skew (from 7.4)', 'Overlap check (<code class="i">SELECT</code>) and <code class="i">INSERT</code> are two statements at <code class="i">READ COMMITTED</code> — every caller checks before anyone commits.', 'do2'),
        box('Why locking bookings fails', 'The new bookings <b>do not exist yet</b> — there is no booking row to lock!', 'lam'),
      ),
      cot(
        java(`// Naive check-then-insert (Lab 6)
@Transactional
public void kiemRoiChen(long sv) {
    if (bookings.trung(5L, BD, KT) > 0)
        throw new TrungGio();
    ViService.cho50();
    bookings.save(new Booking(
        labs.getReferenceById(5L),
        students.getReferenceById(sv),
        BD, KT, "E75-DAT"));
    bookings.flush();
}`, { sm: true, hl: [4, 7] }),
        term(`=== 8. Lab 6 — 10 sinh viên đặt LAB-05
  vòng 1: {201=10} · số dòng trong CSDL = 10
  vòng 2: {201=10} · số dòng trong CSDL = 10
  vòng 3: {201=10} · số dòng trong CSDL = 10`, { sm: true, hl: [2, 3, 4], title: 'in-process race' }),
      ),
    ),
  },

  /* 12. Fix 1: lock the shared parent row (labs) */
  {
    t: 'Double-booking fix 1: lock the shared lab row',
    body: parentLockSvg() +
      two(
        java(`// Fix 1: lock the existing Lab row first
@Transactional
public void khoaPhongRoiChen(long sv) {
    Lab lab = labs.khoa(5L);   // FOR NO KEY UPDATE
    if (bookings.trung(lab.getId(), BD, KT) > 0)
        throw new TrungGio();
    ViService.cho50();
    bookings.save(new Booking(lab,
        students.getReferenceById(sv),
        BD, KT, "E75-DAT"));
    bookings.flush();
}`, { sm: true, hl: [4] }),
        cot(
          term(`=== 9. Sửa 1: labs.khoa(5L) (in-process)
  vòng 1..3: {201=1, 409=9} · CSDL = 1 · 88–121 ms
$ bash ban10.sh 41890 41891  # Lab 7 · 2 instances
      1 201
      9 409
  số dòng trong CSDL: 1  (all 3 rounds identical)`, { sm: true, hl: [2, 4, 5, 6], title: 'in-process & 2 app instances' }),
          box('Works across app instances', 'The lock lives in <b>PostgreSQL</b>, not JVM memory — two running instances (ports 41890 &amp; 41891) still enforce <b>1 × 201, 9 × 409</b>.', 'xanh'),
        ),
      ),
  },

  /* 13. Fix 2: PostgreSQL Exclusion Constraint */
  {
    t: 'Double-booking fix 2: PostgreSQL EXCLUDE constraint',
    body: java(`db.sql("create extension if not exists btree_gist").update();
db.sql("""
    alter table bookings add constraint bookings_khong_chong_gio
    exclude using gist (lab_id with =, tsrange(start_at, end_at) with &&)
    where (status <> 'CANCELLED')""").update();`, { sm: true, hl: [4] }) +
      excludeSvg() +
      term(`=== 10. Sửa 2: ràng buộc EXCLUDE của PostgreSQL — giữ nguyên mã kiểm-rồi-chèn
  vòng 1 & 3: {201=1, DataIntegrityViolationException=9} · số dòng trong CSDL = 1
  vòng 2:     {201=1, CannotAcquireLockException=9}      · số dòng trong CSDL = 1
  lỗi gốc: SQLState 23P01: conflicting key value violates exclusion constraint "bookings_khong_chong_gio"
  Where: while checking exclusion constraint on tuple (26,21) in relation "bookings"`, { sm: true, hl: [3, 4] }) +
      two(
        box('Last line of defence', 'Even naive code, batch imports, or a second service cannot insert overlapping rows.', 'xanh'),
        box('Map BOTH exceptions to 409', 'Losers hit <code class="i">23P01</code> OR deadlock (<code class="i">CannotAcquireLockException</code>, round 2) during GiST check.', 'do2'),
      ),
  },

  /* 14. Decision guide */
  {
    t: 'Choosing the right concurrency strategy',
    body: decisionTree() +
      box('Best practice', 'Put a <b>DB constraint</b> (<code class="i">UNIQUE</code> / <code class="i">EXCLUDE</code>) as the hard guarantee, and combine it with a <b>conditional update or lock</b> so callers get clean, predictable 409 errors.', 'xanh'),
  },

  /* 15. Hacker corner — Starbucks May 2015 */
  {
    t: 'Hacker corner: racing the balance (Starbucks, 2015)',
    body: hackerRaceSvg() +
      two(
        box('Real incident — Starbucks gift cards, May 2015', '<b>Egor Homakov</b> sent two parallel balance transfers between his own gift cards at the same instant — crediting money twice via a check-then-write race, then reported it. <b>Burp Suite (2023)</b> made single-packet parallel bursts one click.', 'do2'),
        box('How to defend', '<ul style="margin:4px 0 0;font-size:19px"><li>Apply one of the 4 techniques to <b>every</b> balance, quota, voucher, or seat</li><li>Back invariants with a DB constraint (<code class="i">UNIQUE</code> / <code class="i">EXCLUDE</code>)</li><li>Add an automated test that fires parallel requests (<b>Lab 7 fires 20</b>)</li></ul>', 'xanh'),
      ),
  },

  /* 16. Compared with Node.js (Prisma 7) */
  {
    t: 'Compared with Node.js (Prisma 7)',
    body: two(
      js(`// P2. Conditional updateMany (atomic)
const r = await prisma.wallet.updateMany({
  where: { id: 1n, points: { gte: 100 } },
  data:  { points: { decrement: 100 } },
});
// P3. Hand-written optimistic version check
const r2 = await prisma.wallet.updateMany({
  where: { id: 1n, version: w.version },
  data:  { points: w.points - 100, version: { increment: 1 } },
});`, { sm: true, hl: [3, 4, 8] }),
      term(`=== P1. $transaction (no lock)
  {"đặt được":10} · ví = 400
=== P2. updateMany points >= 100
  {"không đủ điểm":5,"đặt được":5} · ví = 0
=== P3. updateMany where version = v
  {"đặt được":1,"xung đột (count = 0)":9}
  · ví = 400`, { sm: true, hl: [2, 4, 6], title: 'Prisma 7.10.1 · Node 22 · p75.ts' }),
      'r64',
    ) +
    bang(
      ['Mechanism', 'Spring Data JPA (Hibernate 7)', 'Node.js (Prisma 7)'],
      [
        ['Conditional UPDATE', `${c('@Modifying @Query')} with ${c('WHERE')}`, `${c('updateMany')} with ${c('where')} + ${c('decrement')}`],
        ['Optimistic lock', `${c('@Version')} (auto check + exception)`, `Manual ${c('version')} in ${c('updateMany')} (${c('count === 0')})`],
        ['Pessimistic lock', `${c('@Lock(PESSIMISTIC_WRITE)')}`, `Raw SQL ${c('SELECT ... FOR UPDATE')} via ${c('$queryRaw')}`],
        ['EXCLUDE constraint', `Raw SQL migration (${c('btree_gist')})`, `Raw SQL migration (${c('btree_gist')})`],
      ],
      { crit: true, co: 18 },
    ),
  },

  /* 17. Common pitfalls & production checklist */
  {
    t: 'Common pitfalls & production habits',
    giua: true,
    body: vsd(
      `<ul style="font-size:20px;margin:0;padding-left:22px;gap:8px">
        <li>Retrying <code class="i">@Version</code> <b>inside</b> <code class="i">@Transactional</code> (keeps stale snapshot)</li>
        <li>Raising <code class="i">deadlock_timeout</code> when <code class="i">40P01</code> appears in logs</li>
        <li>Mapping only <code class="i">23P01</code> on <code class="i">EXCLUDE</code> and returning 500 on <code class="i">40P01</code></li>
      </ul>`,
      `<ul style="font-size:20px;margin:0;padding-left:22px;gap:8px">
        <li>Retry <code class="i">@Version</code> <b>outside</b> <code class="i">@Transactional</code> (fresh transaction)</li>
        <li>Read both statements in PostgreSQL’s <code class="i">deadlock detected</code> log and <b>fix lock order</b></li>
        <li>Map <b>both</b> <code class="i">23P01</code> and <code class="i">40P01</code> to HTTP <code class="i">409 Conflict</code></li>
      </ul>`,
      '✗ Common pitfalls',
      '✓ Production practice',
    ) +
    icards([
      [icoDoc, 'Design documents', 'Every “only N of X” rule (seats, stock, slots) must state what stops two simultaneous requests.'],
      [icoTag, 'REST edit APIs', 'Return <code class="i">version</code> or <code class="i">ETag</code>, accept <code class="i">If-Match</code>, and answer <b>409 / 412</b> when stale.'],
      [icoPulse, 'Parallel tests', 'Single-threaded tests never trigger races — fire parallel requests in CI.'],
    ], 3, { fs: 19 }),
  },

  /* 18. Practice exercise + real measurement */
  {
    t: 'Practice: 20 concurrent opposing transfers',
    body: steps([
      `Using ${c('ChuyenService')}, start <b>20 threads at once</b>: 10 transfer 10 pts ${c('wallet 1 → 2')}, 10 transfer 10 pts ${c('wallet 2 → 1')}.`,
      `Run with ${c('theoThuTuId = false')} (source first), then switch to ${c('theoThuTuId = true')} (smaller ID first).`,
      `<b>Done when:</b> 20 successful transfers, 0 deadlocks, both wallets = <b>500</b> (sum <b>1000</b>).`,
    ]) +
    term(`=== Thực hành 7.5 — 10 luồng 1→2 và 10 luồng 2→1, mỗi lệnh 10 điểm, theoThuTuId = false
  {CannotAcquireLockException=19, thành công=1} · ví 1 = 510 · ví 2 = 490 · tổng = 1000 · 5519 ms

=== Thực hành 7.5 — 10 luồng 1→2 và 10 luồng 2→1, mỗi lệnh 10 điểm, theoThuTuId = true
  {thành công=20} · ví 1 = 500 · ví 2 = 500 · tổng = 1000 · 4251 ms`, { sm: true, hl: [2, 5], title: 'Real measurement · ChuyenService (20 threads)' }) +
    box('What the numbers prove', 'Arbitrary lock order killed <b>19 of 20</b> transfers under real opposing load. Locking the smaller ID first gives <b>20 / 20 successes</b> — and finishes faster (4.25 s vs 5.52 s).', 'xanh'),
  },

  /* 19. Check yourself */
  {
    t: 'Check yourself (interview questions)',
    giua: true,
    body: `<ol style="font-size:24px;gap:9px">
      <li><b>Optimistic vs pessimistic locking:</b> how does each work, and when do you pick each?</li>
      <li>How does <code class="i">@Version</code> detect a conflict, and what HTTP status should a REST API return?</li>
      <li>How do you prevent <b>double booking</b> when the conflicting booking rows do not exist yet?</li>
      <li>How do you avoid <b>deadlocks</b> (<code class="i">40P01</code>), and what is <code class="i">SKIP LOCKED</code> used for?</li>
    </ol>` +
    box('Answers', '1) <b>Optimistic</b> checks version on write (no read lock; best for rare conflicts). <b>Pessimistic</b> runs <code class="i">FOR NO KEY UPDATE</code> so others queue (best for hot rows). 2) Hibernate adds <code class="i">and version = ?</code> to UPDATE; 0 rows ⇒ <code class="i">ObjectOptimisticLockingFailureException</code> ⇒ <b>409</b>. 3) Lock a shared parent row (<code class="i">labs</code>) or add a PostgreSQL <code class="i">EXCLUDE USING gist</code> constraint (or SERIALIZABLE + retry) and test in parallel. 4) Lock rows in a fixed global order (smaller ID first); <code class="i">SKIP LOCKED</code> builds job queues where workers grab disjoint rows.', 'xanh'),
  },

  /* 20. Summary */
  {
    t: 'Summary',
    giua: true,
    body: `<ul style="font-size:22px;gap:8px">
      <li><b>Wallet race (500 pts, 10 threads):</b> no lock <span class="do">10/400</span> · conditional UPDATE <span class="xanh">5/0</span> · pessimistic <span class="xanh">5/0</span> · <code class="i">@Version</code> 1 + 9 errors · <code class="i">@Version</code> + retry <span class="xanh">5/0</span> (35 retries)</li>
      <li><b>Deadlock (<code class="i">40P01</code>):</b> opposite lock order fails after ~1.2 s; locking <b>smaller ID first</b> eliminates every cycle</li>
      <li><b>Not waiting:</b> <code class="i">NOWAIT</code> fails in <b>7 ms</b> (<code class="i">55P03</code>); <code class="i">SKIP LOCKED</code> gives workers disjoint queue rows</li>
      <li><b>Zero double booking:</b> lock the shared <b>lab row</b> (1×201, 9×409 across 2 instances) or add PostgreSQL <code class="i">EXCLUDE USING gist</code> (map <code class="i">23P01</code> &amp; <code class="i">40P01</code> to 409)</li>
      <li><b>Next:</b> <b>Lab 7</b> — close double booking under 20 parallel requests and verify with two running instances</li>
    </ul>` +
    box('Key terms', 'Optimistic locking · Pessimistic locking · <code class="i">@Version</code> · Deadlock (<code class="i">40P01</code>) · <code class="i">NOWAIT</code> (<code class="i">55P03</code>) · <code class="i">SKIP LOCKED</code> · Exclusion constraint (<code class="i">23P01</code>)', 'lam'),
  },
]);
