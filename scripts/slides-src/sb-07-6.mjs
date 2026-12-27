/**
 * sb-07-6 — Spring Boot · Chapter 7 · Lesson 7.6 "Chapter 7 lab + interview questions" (slide EN, kiểu FU).
 * Nguồn: ngu-canh/bai-web.html. Output & code = chạy thật Lab7App (Spring Boot 4.1.2, Hibernate 7.4.13.Final, PostgreSQL 16.15).
 */
import { lamDeck, java, sql, term, bang, two, cot, box, steps, icards, iconSvg, hub, flow, vsd, c } from './_sb-chung.mjs';

export const deck = {
  key: 'sb-07-6',
  code: 'SB 7.6',
  title: 'Chapter 7 lab + interview questions',
  sub: 'Concurrency on two instances · locking & @Version · 6 JPA interview questions',
};

/* SVG 1: Everyday analogy — two hotel front desks vs one shared ledger. */
const frontDesks = () => `<svg viewBox="0 0 1110 284" width="1110" height="284" font-family="Arial">
  <defs>
    <marker id="m-s3-g" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#2f7d4f"/></marker>
    <marker id="m-s3-d" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#404040"/></marker>
  </defs>
  <rect x="8" y="6" width="496" height="270" rx="14" fill="#fdf0ee" stroke="#c0392b" stroke-width="2.5"/>
  <text x="256" y="36" text-anchor="middle" font-size="20" font-weight="800" fill="#a52a1d">Local lock at one desk (synchronized)</text>
  <rect x="26" y="54" width="212" height="122" rx="10" fill="#fff" stroke="#c0392b" stroke-width="2"/>
  <text x="132" y="88" text-anchor="middle" font-size="18" font-weight="800" fill="#333">Desk A (JVM 1)</text>
  <text x="132" y="120" text-anchor="middle" font-size="16" fill="#a52a1d" font-weight="700">Local queue rope</text>
  <text x="132" y="148" text-anchor="middle" font-size="16" fill="#555">blocks Desk A only</text>
  <rect x="274" y="54" width="212" height="122" rx="10" fill="#fff" stroke="#c0392b" stroke-width="2"/>
  <text x="380" y="88" text-anchor="middle" font-size="18" font-weight="800" fill="#333">Desk B (JVM 2)</text>
  <text x="380" y="120" text-anchor="middle" font-size="16" fill="#a52a1d" font-weight="700">Cannot see Desk A</text>
  <text x="380" y="148" text-anchor="middle" font-size="16" fill="#555">books same room!</text>
  <line x1="242" y1="115" x2="270" y2="115" stroke="#c0392b" stroke-width="3" stroke-dasharray="5 4"/>
  <text x="256" y="216" text-anchor="middle" font-size="18" font-weight="800" fill="#a52a1d">Both clerks sell Room AI-03 twice!</text>
  <text x="256" y="246" text-anchor="middle" font-size="16" fill="#666">Even 1 desk fails if pen returns before writing</text>

  <line x1="514" y1="142" x2="558" y2="142" stroke="#404040" stroke-width="4" marker-end="url(#m-s3-d)"/>

  <rect x="572" y="6" width="530" height="270" rx="14" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="837" y="36" text-anchor="middle" font-size="20" font-weight="800" fill="#1f6b40">Shared ledger lock (PostgreSQL row lock)</text>
  <rect x="592" y="62" width="152" height="64" rx="10" fill="#fff" stroke="#336791" stroke-width="2"/>
  <text x="668" y="90" text-anchor="middle" font-size="18" font-weight="800" fill="#245077">Desk A</text>
  <text x="668" y="114" text-anchor="middle" font-size="16" fill="#555">JVM 1</text>
  <rect x="592" y="150" width="152" height="64" rx="10" fill="#fff" stroke="#336791" stroke-width="2"/>
  <text x="668" y="178" text-anchor="middle" font-size="18" font-weight="800" fill="#245077">Desk B</text>
  <text x="668" y="202" text-anchor="middle" font-size="16" fill="#555">JVM 2</text>
  <line x1="744" y1="94" x2="812" y2="132" stroke="#2f7d4f" stroke-width="3" marker-end="url(#m-s3-g)"/>
  <line x1="744" y1="182" x2="812" y2="144" stroke="#2f7d4f" stroke-width="3" marker-end="url(#m-s3-g)"/>
  <rect x="818" y="56" width="266" height="164" rx="10" fill="#fff" stroke="#2f7d4f" stroke-width="2.5"/>
  <rect x="818" y="56" width="266" height="38" rx="10" fill="#2f7d4f"/>
  <text x="951" y="81" text-anchor="middle" font-size="18" font-weight="800" fill="#fff">Shared Ledger (DB)</text>
  <rect x="834" y="108" width="234" height="44" rx="8" fill="#fff3c4" stroke="#e08a1e" stroke-width="2"/>
  <text x="951" y="136" text-anchor="middle" font-size="16" font-weight="800" fill="#b85a2b">Room AI-03 · LOCKED</text>
  <rect x="834" y="164" width="234" height="42" rx="8" fill="#eef4fa" stroke="#336791" stroke-width="2"/>
  <text x="951" y="191" text-anchor="middle" font-size="16" font-weight="700" fill="#245077">Room IOT-01 · OPEN</text>
  <text x="837" y="252" text-anchor="middle" font-size="17" font-weight="800" fill="#1f6b40">1 clerk writes Room AI-03; other rooms stay open</text>
</svg>`;

/* SVG 2: Lab 7 architecture — grader -> 2 JVM instances -> 1 PostgreSQL 16. */
const twoInstances = () => `<svg viewBox="0 0 1110 310" width="1110" height="310" font-family="Arial">
  <defs>
    <marker id="m-s4-o" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#b85a2b"/></marker>
    <marker id="m-s4-g" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#2f7d4f"/></marker>
  </defs>
  <rect x="10" y="72" width="236" height="166" rx="14" fill="#fff7ef" stroke="#e08a1e" stroke-width="3"/>
  <text x="128" y="110" text-anchor="middle" font-size="22" font-weight="800" fill="#b85a2b">cham.sh</text>
  <text x="128" y="138" text-anchor="middle" font-size="17" fill="#555">Lab 7 grader</text>
  <text x="128" y="176" text-anchor="middle" font-size="17" font-weight="700" fill="#262626">20 parallel requests</text>
  <text x="128" y="204" text-anchor="middle" font-size="16" fill="#555">split across H1 &amp; H2</text>

  <line x1="246" y1="120" x2="358" y2="76" stroke="#b85a2b" stroke-width="3" marker-end="url(#m-s4-o)"/>
  <text x="286" y="78" text-anchor="middle" font-size="16" font-weight="700" fill="#b85a2b">odd reqs</text>
  <line x1="246" y1="190" x2="358" y2="234" stroke="#b85a2b" stroke-width="3" marker-end="url(#m-s4-o)"/>
  <text x="286" y="244" text-anchor="middle" font-size="16" font-weight="700" fill="#b85a2b">even reqs</text>

  <rect x="364" y="16" width="290" height="122" rx="12" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <text x="509" y="50" text-anchor="middle" font-size="20" font-weight="800" fill="#245077">Lab7App · Instance 1</text>
  <text x="509" y="80" text-anchor="middle" font-size="16" font-family="Menlo,monospace" fill="#333">port 8080 / 41890</text>
  <text x="509" y="112" text-anchor="middle" font-size="16" fill="#555">Spring Boot 4.1.2 · Hibernate 7.4</text>

  <rect x="364" y="172" width="290" height="122" rx="12" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <text x="509" y="206" text-anchor="middle" font-size="20" font-weight="800" fill="#245077">Lab7App · Instance 2</text>
  <text x="509" y="236" text-anchor="middle" font-size="16" font-family="Menlo,monospace" fill="#333">port 8081 / 41891</text>
  <text x="509" y="268" text-anchor="middle" font-size="16" font-weight="700" fill="#a52a1d">Separate JVM heap &amp; locks</text>

  <line x1="654" y1="76" x2="764" y2="120" stroke="#2f7d4f" stroke-width="3" marker-end="url(#m-s4-g)"/>
  <text x="722" y="78" text-anchor="middle" font-size="16" font-weight="700" fill="#1f6b40">SQL / TX</text>
  <line x1="654" y1="234" x2="764" y2="190" stroke="#2f7d4f" stroke-width="3" marker-end="url(#m-s4-g)"/>
  <text x="722" y="244" text-anchor="middle" font-size="16" font-weight="700" fill="#1f6b40">SQL / TX</text>

  <rect x="770" y="28" width="328" height="254" rx="14" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="3"/>
  <rect x="770" y="28" width="328" height="46" rx="14" fill="#2f7d4f"/>
  <text x="934" y="59" text-anchor="middle" font-size="21" font-weight="800" fill="#fff">PostgreSQL 16.15</text>
  <rect x="790" y="92" width="134" height="46" rx="8" fill="#fff" stroke="#2f7d4f" stroke-width="2"/>
  <text x="857" y="121" text-anchor="middle" font-size="18" font-family="Menlo,monospace" font-weight="700" fill="#262626">labs</text>
  <rect x="944" y="92" width="134" height="46" rx="8" fill="#fff" stroke="#2f7d4f" stroke-width="2"/>
  <text x="1011" y="121" text-anchor="middle" font-size="18" font-family="Menlo,monospace" font-weight="700" fill="#262626">students</text>
  <rect x="790" y="156" width="288" height="56" rx="8" fill="#fff3c4" stroke="#e08a1e" stroke-width="2"/>
  <text x="934" y="191" text-anchor="middle" font-size="18" font-family="Menlo,monospace" font-weight="800" fill="#b85a2b">bookings (+ version)</text>
  <text x="934" y="252" text-anchor="middle" font-size="17" font-weight="800" fill="#1f6b40">Shared rows &amp; row locks</text>
</svg>`;

/* SVG 3: 10-point grading rubric bar. */
const rubricBar = () => `<svg viewBox="0 0 1110 112" width="1110" height="112" font-family="Arial">
  <rect x="5" y="12" width="878" height="54" rx="8" fill="#336791"/>
  <text x="444" y="47" text-anchor="middle" font-size="21" font-weight="800" fill="#fff">8 pts · Automated checks (8 × 1 pt, 3 runs in a row)</text>
  <rect x="888" y="12" width="106" height="54" rx="8" fill="#e08a1e"/>
  <text x="941" y="47" text-anchor="middle" font-size="20" font-weight="800" fill="#fff">1 pt</text>
  <rect x="999" y="12" width="106" height="54" rx="8" fill="#2f7d4f"/>
  <text x="1052" y="47" text-anchor="middle" font-size="20" font-weight="800" fill="#fff">1 pt</text>
  <text x="444" y="96" text-anchor="middle" font-size="17" font-weight="700" fill="#245077">80% — Verified by cham.sh (fresh chay.sh each run)</text>
  <text x="941" y="96" text-anchor="middle" font-size="17" font-weight="700" fill="#b85a2b">Lock order</text>
  <text x="1052" y="96" text-anchor="middle" font-size="17" font-weight="700" fill="#1f6b40">Clean TX</text>
</svg>`;

/* SVG 4: Trap 1 — synchronized inside @Transactional proxy timeline. */
const syncTimeline = () => `<svg viewBox="0 0 1110 248" width="1110" height="248" font-family="Arial">
  <text x="1048" y="22" text-anchor="middle" font-size="16" font-weight="700" fill="#777">time →</text>
  <text x="10" y="72" font-size="18" font-weight="800" fill="#245077">Thread 1</text>
  <text x="10" y="96" font-size="16" fill="#666">(JVM 1)</text>
  <rect x="115" y="44" width="160" height="60" rx="8" fill="#eef4fa" stroke="#336791" stroke-width="2"/>
  <text x="195" y="70" text-anchor="middle" font-size="17" font-weight="800" fill="#245077">BEGIN TX1</text>
  <text x="195" y="93" text-anchor="middle" font-size="16" fill="#555">Spring proxy</text>
  <rect x="281" y="44" width="322" height="60" rx="8" fill="#fff7ef" stroke="#e08a1e" stroke-width="2.5"/>
  <text x="442" y="70" text-anchor="middle" font-size="18" font-weight="800" fill="#b85a2b">synchronized dat()</text>
  <text x="442" y="93" text-anchor="middle" font-size="16" fill="#555">check 0 rows · INSERT</text>
  <rect x="612" y="44" width="150" height="60" rx="8" fill="#fdf0ee" stroke="#c0392b" stroke-width="2" stroke-dasharray="6 4"/>
  <text x="687" y="70" text-anchor="middle" font-size="17" font-weight="800" fill="#c0392b">UNLOCKED!</text>
  <text x="687" y="93" text-anchor="middle" font-size="16" fill="#a52a1d">not committed</text>
  <rect x="768" y="44" width="200" height="60" rx="8" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2"/>
  <text x="868" y="70" text-anchor="middle" font-size="18" font-weight="800" fill="#1f6b40">COMMIT TX1</text>
  <text x="868" y="93" text-anchor="middle" font-size="16" fill="#555">proxy finishes</text>

  <line x1="607" y1="30" x2="607" y2="206" stroke="#c0392b" stroke-width="3" stroke-dasharray="6 4"/>

  <text x="10" y="162" font-size="18" font-weight="800" fill="#a52a1d">Thread 2</text>
  <text x="10" y="186" font-size="16" fill="#666">(JVM 1)</text>
  <rect x="438" y="134" width="165" height="60" rx="8" fill="#f5f5f5" stroke="#888" stroke-width="2"/>
  <text x="520" y="160" text-anchor="middle" font-size="17" font-weight="700" fill="#444">BEGIN TX2</text>
  <text x="520" y="183" text-anchor="middle" font-size="16" fill="#666">waits on sync</text>
  <rect x="612" y="134" width="356" height="60" rx="8" fill="#fdf0ee" stroke="#c0392b" stroke-width="3"/>
  <text x="790" y="160" text-anchor="middle" font-size="18" font-weight="800" fill="#c0392b">enters synchronized dat()</text>
  <text x="790" y="183" text-anchor="middle" font-size="16" font-weight="700" fill="#a52a1d">sees 0 committed rows → INSERT #2!</text>
  <rect x="974" y="134" width="128" height="60" rx="8" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2"/>
  <text x="1038" y="170" text-anchor="middle" font-size="17" font-weight="800" fill="#1f6b40">COMMIT</text>

  <text x="555" y="234" text-anchor="middle" font-size="17" font-weight="800" fill="#c0392b">Monitor released BEFORE commit ⇒ READ COMMITTED hides TX1 ⇒ 7 rows on 1 JVM</text>
</svg>`;

/* SVG 5: Trap 2 — SERIALIZABLE SSI whole-table false conflicts. */
const ssiConflict = () => `<svg viewBox="0 0 1110 238" width="1110" height="238" font-family="Arial">
  <defs>
    <marker id="m-s11-b" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#336791"/></marker>
    <marker id="m-s11-g" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#2f7d4f"/></marker>
    <marker id="m-s11-r" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#c0392b"/></marker>
  </defs>
  <rect x="10" y="14" width="252" height="56" rx="10" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <text x="136" y="48" text-anchor="middle" font-size="18" font-weight="800" fill="#245077">Req 1 · Lab IOT-01</text>
  <rect x="10" y="90" width="252" height="56" rx="10" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <text x="136" y="124" text-anchor="middle" font-size="18" font-weight="800" fill="#245077">Req 2 · Lab AI-03</text>
  <rect x="10" y="166" width="252" height="56" rx="10" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <text x="136" y="200" text-anchor="middle" font-size="18" font-weight="800" fill="#245077">Req 3 · Lab NET-02</text>

  <line x1="262" y1="42" x2="340" y2="80" stroke="#336791" stroke-width="3" marker-end="url(#m-s11-b)"/>
  <line x1="262" y1="118" x2="340" y2="118" stroke="#336791" stroke-width="3" marker-end="url(#m-s11-b)"/>
  <line x1="262" y1="194" x2="340" y2="156" stroke="#336791" stroke-width="3" marker-end="url(#m-s11-b)"/>

  <rect x="346" y="14" width="380" height="208" rx="14" fill="#fff7ef" stroke="#e08a1e" stroke-width="3"/>
  <text x="536" y="44" text-anchor="middle" font-size="19" font-weight="800" fill="#b85a2b">PostgreSQL · SERIALIZABLE (SSI)</text>
  <rect x="368" y="60" width="336" height="110" rx="10" fill="#fff" stroke="#c0392b" stroke-width="2.5" stroke-dasharray="7 4"/>
  <text x="536" y="90" text-anchor="middle" font-size="18" font-weight="800" fill="#333">bookings table (small)</text>
  <text x="536" y="120" text-anchor="middle" font-size="16" fill="#555">Overlap query → Sequential Scan</text>
  <text x="536" y="150" text-anchor="middle" font-size="16" font-weight="800" fill="#c0392b">SSI predicate lock = WHOLE TABLE</text>
  <text x="536" y="204" text-anchor="middle" font-size="16" font-weight="700" fill="#555">Unrelated labs collide without retry</text>

  <line x1="726" y1="80" x2="798" y2="42" stroke="#2f7d4f" stroke-width="3" marker-end="url(#m-s11-g)"/>
  <line x1="726" y1="118" x2="798" y2="118" stroke="#c0392b" stroke-width="3" marker-end="url(#m-s11-r)"/>
  <line x1="726" y1="156" x2="798" y2="194" stroke="#c0392b" stroke-width="3" marker-end="url(#m-s11-r)"/>

  <rect x="804" y="14" width="296" height="56" rx="10" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="952" y="48" text-anchor="middle" font-size="18" font-weight="800" fill="#1f6b40">201 Created (1st wins)</text>
  <rect x="804" y="90" width="296" height="56" rx="10" fill="#fdf0ee" stroke="#c0392b" stroke-width="2.5"/>
  <text x="952" y="124" text-anchor="middle" font-size="17" font-weight="800" fill="#c0392b">40001 → 409 (false conflict)</text>
  <rect x="804" y="166" width="296" height="56" rx="10" fill="#fdf0ee" stroke="#c0392b" stroke-width="2.5"/>
  <text x="952" y="200" text-anchor="middle" font-size="17" font-weight="800" fill="#c0392b">40001 → 409 (false conflict)</text>
</svg>`;

/* SVG 6: Deadlock cycle vs Fixed lock order (Lab -> Student). */
const lockOrder = () => `<svg viewBox="0 0 1110 266" width="1110" height="266" font-family="Arial">
  <defs>
    <marker id="m-s12-r" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#c0392b"/></marker>
    <marker id="m-s12-g" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#2f7d4f"/></marker>
  </defs>
  <rect x="8" y="6" width="474" height="254" rx="14" fill="#fdf0ee" stroke="#c0392b" stroke-width="2.5"/>
  <text x="245" y="36" text-anchor="middle" font-size="20" font-weight="800" fill="#a52a1d">Mixed order ⇒ Deadlock</text>
  <rect x="32" y="60" width="118" height="48" rx="8" fill="#fff" stroke="#c0392b" stroke-width="2"/>
  <text x="91" y="90" text-anchor="middle" font-size="18" font-weight="800" fill="#333">TX 1</text>
  <rect x="322" y="60" width="136" height="48" rx="8" fill="#fff3c4" stroke="#e08a1e" stroke-width="2"/>
  <text x="390" y="90" text-anchor="middle" font-size="18" font-weight="800" fill="#b85a2b">Lab 1</text>
  <rect x="32" y="182" width="136" height="48" rx="8" fill="#eef4fa" stroke="#336791" stroke-width="2"/>
  <text x="100" y="212" text-anchor="middle" font-size="18" font-weight="800" fill="#245077">Student A</text>
  <rect x="340" y="182" width="118" height="48" rx="8" fill="#fff" stroke="#c0392b" stroke-width="2"/>
  <text x="399" y="212" text-anchor="middle" font-size="18" font-weight="800" fill="#333">TX 2</text>

  <line x1="150" y1="84" x2="316" y2="84" stroke="#c0392b" stroke-width="2.5" marker-end="url(#m-s12-r)"/>
  <text x="234" y="75" text-anchor="middle" font-size="16" font-weight="700" fill="#a52a1d">holds</text>
  <line x1="91" y1="108" x2="91" y2="176" stroke="#c0392b" stroke-width="2.5" stroke-dasharray="6 4" marker-end="url(#m-s12-r)"/>
  <text x="132" y="150" text-anchor="middle" font-size="16" font-weight="700" fill="#a52a1d">waits</text>
  <line x1="340" y1="206" x2="174" y2="206" stroke="#c0392b" stroke-width="2.5" marker-end="url(#m-s12-r)"/>
  <text x="256" y="197" text-anchor="middle" font-size="16" font-weight="700" fill="#a52a1d">holds</text>
  <line x1="399" y1="182" x2="399" y2="114" stroke="#c0392b" stroke-width="2.5" stroke-dasharray="6 4" marker-end="url(#m-s12-r)"/>
  <text x="358" y="150" text-anchor="middle" font-size="16" font-weight="700" fill="#a52a1d">waits</text>
  <rect x="192" y="126" width="108" height="34" rx="17" fill="#c0392b"/>
  <text x="246" y="149" text-anchor="middle" font-size="16" font-weight="800" fill="#fff">CYCLE!</text>

  <rect x="504" y="6" width="598" height="254" rx="14" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="803" y="36" text-anchor="middle" font-size="20" font-weight="800" fill="#1f6b40">Fixed order: ALWAYS Lab → Student</text>
  <rect x="528" y="60" width="236" height="114" rx="10" fill="#fff" stroke="#336791" stroke-width="2.5"/>
  <text x="646" y="92" text-anchor="middle" font-size="19" font-weight="800" fill="#245077">1. Lock Lab row</text>
  <text x="646" y="122" text-anchor="middle" font-size="16" font-family="Menlo,monospace" fill="#555">FOR NO KEY UPDATE</text>
  <text x="646" y="154" text-anchor="middle" font-size="16" font-weight="700" fill="#1f6b40">serializes same lab</text>

  <line x1="764" y1="117" x2="836" y2="117" stroke="#2f7d4f" stroke-width="3.5" marker-end="url(#m-s12-g)"/>
  <text x="792" y="100" text-anchor="middle" font-size="16" font-weight="800" fill="#1f6b40">then</text>

  <rect x="842" y="60" width="236" height="114" rx="10" fill="#fff" stroke="#e08a1e" stroke-width="2.5"/>
  <text x="960" y="92" text-anchor="middle" font-size="19" font-weight="800" fill="#b85a2b">2. Lock Student row</text>
  <text x="960" y="122" text-anchor="middle" font-size="16" font-family="Menlo,monospace" fill="#555">FOR NO KEY UPDATE</text>
  <text x="960" y="154" text-anchor="middle" font-size="16" font-weight="700" fill="#1f6b40">serializes daily quota</text>

  <rect x="528" y="192" width="550" height="48" rx="10" fill="#e6f4ea" stroke="#2f7d4f" stroke-width="2"/>
  <text x="803" y="222" text-anchor="middle" font-size="18" font-weight="800" fill="#1f6b40">No wait-for cycle ⇒ deadlock is impossible</text>
</svg>`;

/* SVG 7: Parallel optimistic approval race with @Version. */
const optimisticRace = () => `<svg viewBox="0 0 1110 226" width="1110" height="226" font-family="Arial">
  <defs>
    <marker id="m-s14-g" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#2f7d4f"/></marker>
    <marker id="m-s14-r" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#c0392b"/></marker>
    <marker id="m-s14-b" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#336791"/></marker>
  </defs>
  <rect x="10" y="58" width="210" height="110" rx="12" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <text x="115" y="92" text-anchor="middle" font-size="20" font-weight="800" fill="#245077">Booking #1</text>
  <text x="115" y="122" text-anchor="middle" font-size="16" font-family="Menlo,monospace" fill="#444">status = PENDING</text>
  <text x="115" y="148" text-anchor="middle" font-size="17" font-family="Menlo,monospace" font-weight="800" fill="#b85a2b">version = 0</text>

  <line x1="220" y1="92" x2="296" y2="56" stroke="#336791" stroke-width="3" marker-end="url(#m-s14-b)"/>
  <line x1="220" y1="134" x2="296" y2="170" stroke="#336791" stroke-width="3" marker-end="url(#m-s14-b)"/>

  <rect x="302" y="12" width="464" height="88" rx="10" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="534" y="44" text-anchor="middle" font-size="17" font-weight="800" fill="#1f6b40">Admin A: PATCH /approve {"version": 0}</text>
  <text x="534" y="76" text-anchor="middle" font-size="16" font-family="Menlo,monospace" fill="#333">UPDATE ... version=1 WHERE version=0</text>

  <rect x="302" y="126" width="464" height="88" rx="10" fill="#fdf0ee" stroke="#c0392b" stroke-width="2.5"/>
  <text x="534" y="158" text-anchor="middle" font-size="17" font-weight="800" fill="#a52a1d">Admin B: PATCH /approve {"version": 0}</text>
  <text x="534" y="190" text-anchor="middle" font-size="16" font-family="Menlo,monospace" fill="#a52a1d">flush() → WHERE version=0: 0 rows!</text>

  <line x1="766" y1="56" x2="816" y2="56" stroke="#2f7d4f" stroke-width="3" marker-end="url(#m-s14-g)"/>
  <line x1="766" y1="170" x2="816" y2="170" stroke="#c0392b" stroke-width="3" marker-end="url(#m-s14-r)"/>

  <rect x="822" y="12" width="278" height="88" rx="10" fill="#2f7d4f"/>
  <text x="961" y="48" text-anchor="middle" font-size="18" font-weight="800" fill="#fff">1 row updated → 200 OK</text>
  <text x="961" y="78" text-anchor="middle" font-size="16" fill="#e6f4ea">APPROVED · version = 1</text>

  <rect x="822" y="126" width="278" height="88" rx="10" fill="#c0392b"/>
  <text x="961" y="162" text-anchor="middle" font-size="18" font-weight="800" fill="#fff">OptimisticLockFailure</text>
  <text x="961" y="192" text-anchor="middle" font-size="17" fill="#fde2e0">→ 409 ProblemDetail</text>
</svg>`;

/* Clean outline icons for icards. */
const icServer = iconSvg('<rect x="3" y="4" width="18" height="6" rx="2"/><rect x="3" y="14" width="18" height="6" rx="2"/><circle cx="7" cy="7" r="1"/><circle cx="7" cy="17" r="1"/>', '#336791');
const icLock = iconSvg('<rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/>', '#2f7d4f');
const icShield = iconSvg('<path d="M12 3l7 3v6c0 4.5-3 7.5-7 9-4-1.5-7-4.5-7-9V6l7-3z"/><path d="M9 12l2 2 4-4"/>', '#b85a2b');
const icMic = iconSvg('<rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5 10a7 7 0 0 0 14 0"/><path d="M12 17v4"/><path d="M8 21h8"/>', '#336791');
const icCheck = iconSvg('<circle cx="12" cy="12" r="9"/><path d="M8.5 12.5l2.5 2.5 4.5-5"/>', '#336791');
const icOrder = iconSvg('<path d="M4 7h11"/><path d="M12 4l3 3-3 3"/><path d="M4 17h16"/><path d="M17 14l3 3-3 3"/>', '#e08a1e');
const icLayers = iconSvg('<path d="M12 3l9 5-9 5-9-5 9-5z"/><path d="M3 13l9 5 9-5"/><path d="M3 18l9 5 9-5"/>', '#2f7d4f');
const icRetry = iconSvg('<path d="M21 12a9 9 0 1 1-2.6-6.4"/><path d="M21 3v6h-6"/>', '#336791');
const icBolt = iconSvg('<path d="M13 2L4 14h7l-1 8 9-12h-7l1-8z"/>', '#e08a1e');
const icTag = iconSvg('<path d="M4 7V4h3l11 11-5 5L4 9z"/><circle cx="7.5" cy="7.5" r="1"/>', '#2f7d4f');

export const slides = lamDeck({ chuong: 'Chapter 7 — JPA in depth', bai: '7.6' }, [
  {
    cover: true,
    t: 'Chapter 7 lab &amp;<br>interview questions',
    sub: 'Make LabFlow concurrency-safe across two instances —<br>then master the 6 classic Spring Data JPA interview questions.',
  },

  {
    t: 'What you will build &amp; prove in Lesson 7.6',
    body: `
<p style="margin:0;font-size:23px">Start from the <b>Lab 6 reference solution</b> (passes sequential tests, booked one slot 10× in lesson 7.5) and harden it for real concurrent load.</p>
${icards([
  [icServer, 'Two running instances', 'Grader fires up to <b>20 requests at the same instant</b>, half to a second JVM, then checks PostgreSQL rows.'],
  [icLock, 'Row locks + @Version', 'Fixed-order pessimistic locks for booking &amp; daily quota; optimistic <code class="i">@Version</code> for manager approvals.'],
  [icShield, 'Clean ProblemDetail 409s', 'Every conflict returns <code class="i">application/problem+json</code> and never reveals SQL, constraint names, or exceptions.'],
  [icMic, '6 JPA interview questions', 'Concrete, number-backed answers covering N+1, open-in-view, <code class="i">REQUIRES_NEW</code>, isolation, and locking.'],
], 2, { fs: 19 })}
${box('Real grader scores you will see today', 'Starter: <b class="do">2/8</b> &nbsp;·&nbsp; <code class="i">synchronized</code> trap: <b class="do">3/8</b> &nbsp;·&nbsp; <code class="i">SERIALIZABLE</code> trap: <b>6/8</b> &nbsp;·&nbsp; Reference solution: <b class="xanh">8/8</b> (3 runs in a row).', 'lam')}`,
  },

  {
    t: 'Everyday analogy: two front desks, one hotel',
    body: `
${frontDesks()}
<p style="margin:0;font-size:22px">Putting a queue rope in front of <b>one desk</b> (<code class="i">synchronized</code>) stops working the moment a hotel opens a second desk — and even at one desk, handing back the pen before writing in the book lets the next clerk double-book.</p>
${two(
  box('JVM lock = local desk', 'Only coordinates threads inside <b>one</b> JVM process — completely blind to a second instance.', 'do2'),
  box('DB row lock = shared ledger', 'Locking the room row in PostgreSQL queues requests for that room across <b>every</b> instance.', 'xanh'),
)}`,
  },

  {
    t: 'Lab architecture: two JVMs, one PostgreSQL',
    body: `
${twoInstances()}
${two(
  box('Starting point', 'Lab 6 reference solution: passes every sequential check, yet booked one slot <b>10 times</b> under concurrency in lesson 7.5.', 'lam'),
  box('Rules of the game', 'The schema is <b>fixed</b> (<code class="i">ddl-auto=validate</code>, no custom migration). You may change only <b>Java code</b> and <code class="i">application.properties</code>.', ''),
)}`,
  },

  {
    t: 'The contract: new rules on top of Lab 6',
    body: `
${bang(['Endpoint / Area', 'New or hardened requirement'], [
  [c('POST /bookings') + ' (same lab)', 'Any number of simultaneous overlapping requests ⇒ <b>exactly one 201</b>, all others <b>409</b> — across both instances.'],
  ['Different labs', 'Simultaneous requests for <b>different labs</b> must <b>not</b> block or reject each other.'],
  ['Daily quota', 'A student holds at most <b>2 non-cancelled</b> bookings per calendar day (by ' + c('startAt') + '); the 3rd ⇒ <b>409</b> even simultaneously.'],
  [c('GET /bookings/{id}'), '<b>New.</b> Returns ' + c('{id, labCode, studentCode, startAt, endAt, status, version}') + '.'],
  [c('PATCH .../approve'), '<b>New.</b> Body ' + c('{"version": n}') + ': match ⇒ <b>200</b> ' + c('APPROVED') + ' (n+1); stale ⇒ <b>409</b>; two parallel ⇒ <b>200 + 409</b>.'],
  ['409 Errors', 'Every 409 is ' + c('application/problem+json') + ' — reveals <b>no SQL, constraint name, or exception class</b>.'],
], { crit: true, co: 19 })}
${box('Carried over from Lab 6', 'Same existing endpoints, same 201 / 404 / 409 sequential behaviour, same schema plus one <code class="i">version</code> column.', 'lam')}`,
  },

  {
    t: 'Fixed schema &amp; running the two-instance grader',
    body: `
${two(
  sql(`create table bookings (
  id bigint generated by default
     as identity primary key,
  lab_id bigint not null references labs,
  student_id bigint not null
     references students,
  start_at timestamp not null,
  end_at timestamp not null,
  status varchar(20) not null
     default 'PENDING',
  version int not null default 0
);`, { sm: true, hl: [11] }),
  cot(
    term(`# PostgreSQL sb-c7-pg, ports 41890 + 41891
$ bash lab/c7/run.sh net
# Load schema, build & run TWO Lab7App copies
$ bash lab/c7/lab7/chay.sh \\
    $PWD/lab/c7/lab7/starter
# Run all 8 checks
$ bash lab/c7/lab7/cham.sh`, { sm: true, title: 'terminal · course scripts' }),
    box('Without course scripts', 'Run PostgreSQL 16, load <code class="i">schema.sql</code>, start two copies (<code class="i">--server.port=8080</code> &amp; <code class="i">8081</code>), and point <code class="i">H1</code>/<code class="i">H2</code> in <code class="i">cham.sh</code> to them.', 'lam'),
  ),
)}
${sql(`# Check 3 inside cham.sh: 20 requests at once split across TWO app instances
for i in $(seq 1 20); do h=$H1; [ $((i % 2)) = 0 ] && h=$H2
  goi b-$i $h POST /bookings "$(B AI-03 SE1802$(printf %02d $i) 2030-02-03T08:00:00 ...)" &
done; wait
n=$(q "select count(*) from bookings where lab_id = 3 and start_at = '2030-02-03 08:00'")`, { lang: 'bash', sm: true })}`,
  },

  {
    t: 'Starter output: 2/8 — and why race tests can lie',
    body: `
${term(`PASS 1 tuần tự: 201 / 404 / 409
FAIL 2 20 request song song, 1 bản ⇒ 1×201 19×409, 1 dòng — nhận 3×201 17×409 · 3 dòng
PASS 3 20 request chia HAI bản ⇒ 1×201 19×409, 1 dòng
FAIL 4 ba phòng cùng giờ ⇒ 3×201, mỗi phòng 1 dòng — nhận 5×201 1×409 · phòng/dòng = 3/5
FAIL 5 hạn mức 2 lượt/ngày dưới tải ⇒ 2×201 3×409 — nhận 5×201 · 5 dòng
FAIL 6 huỷ ⇒ khung giờ mở lại, 10 song song ⇒ 1×201 — huỷ 200, nhận 10×409 · 2 dòng còn hiệu lực
FAIL 7 duyệt có version: 200, bản cũ 409, hai người cùng lúc — nhận 404 404 [] 404 | 2×404
FAIL 8 48 phản hồi 409 đều là ProblemDetail — 48/48 sai · mẫu: Content-Type: application/json
{"timestamp":"2026-11-20T00:32:30.434Z","status":409,"error":"Conflict","path":"/bookings"}
ĐIỂM: 2/8`, { sm: true, title: 'cham.sh · starter (real run)', hl: [2, 3, 10] })}
${two(
  box('Check 3 passed by luck!', 'In this exact run, Check 3 happened to pass — yet on an earlier run of the <b>same starter</b>, Check 3 failed with <b>8 duplicate rows</b>. Race conditions depend on microsecond timing.', 'do2'),
  box('Never trust one green run', 'Always rerun <code class="i">chay.sh</code> + <code class="i">cham.sh</code> <b>three times in a row</b>. A real fix passes deterministically, not by coincidence.', 'xanh'),
)}`,
  },

  {
    t: 'The 8 grader checks &amp; which lesson each tests',
    body: `
${bang(['# · Check', 'What must happen', 'Lesson'], [
  ['1 · sequential', 'Basic 201 / 404 / 409 flows work as before', 'Lab 6'],
  ['2 · 20 at once, 1 JVM', '1 × 201, 19 × 409, exactly 1 DB row', '7.4 · 7.5 fix 1'],
  ['3 · 20 at once, 2 JVMs', 'Same, split across 2 instances (JVM lock cannot see other JVM)', '7.5'],
  ['4 · 3 labs, same time', '3 × 201, 1 row per lab (lock must be per lab, not global)', '7.5'],
  ['5 · quota under load', '1 student, 5 parallel reqs on same day ⇒ 2 × 201, 3 × 409', '7.5'],
  ['6 · cancel then race', 'Cancel check 2 winner; 10 parallel reqs ⇒ 1 new booking', '7.5'],
  ['7 · optimistic approve', 'Valid version ⇒ 200 (v+1); stale ⇒ 409; 2 parallel ⇒ 200 + 409', '7.5 ' + c('@Version')],
  ['8 · error format', 'All 409s from checks 1–7 are clean ProblemDetail (no internals)', 'Ch 5 · 7.5'],
], { crit: true, co: 18 })}
<p style="margin:0;font-size:19px;color:#555">Notice how every single check targets one specific concurrency or API-contract failure mode from Chapters 5–7.</p>`,
  },

  {
    t: 'Done when &amp; 10-point grading rubric',
    body: `
${rubricBar()}
${icards([
  [icCheck, '8 pts · Automated checks', '1 point per grader check — awarded <b>only if it passes 3 runs in a row</b> (rerun <code class="i">chay.sh</code> before each).'],
  [icOrder, '1 pt · Fixed lock order', 'Written down in code comment or README: <b>which rows</b>, <b>in which order</b>, and <b>why it cannot deadlock</b>.'],
  [icLayers, '1 pt · Clean TX rules', 'Transactions live in the service; <b>no entity</b> in API bodies; <b>no network call or <code class="i">Thread.sleep</code></b> inside a transaction.'],
], 3, { fs: 19 })}
${box('Done when', '<code class="i">cham.sh</code> prints <b>8/8 three times in a row</b>, and for every check you can explain in <b>one sentence</b> what stops two requests at the same time.', 'xanh')}`,
  },

  {
    t: 'Trap 1: synchronized on dat() — scores 3/8',
    body: `
${syncTimeline()}
${two(
  term(`--- bẫy dongbo (synchronized on dat())
PASS 1 tuần tự: 201 / 404 / 409
FAIL 2 20 song song, 1 bản — nhận 7×201 13×409 · 7 dòng
FAIL 3 20 chia HAI bản — nhận 5×201 15×409 · 5 dòng
FAIL 4 ba phòng cùng giờ — nhận 6×201 · phòng/dòng = 3/6
FAIL 5 hạn mức 2/ngày — nhận 5×201 · 5 dòng
PASS 7, 8  |  ĐIỂM: 3/8`, { sm: true, title: 'cham.sh · Trap 1 (real run)', hl: [3, 4, 7] }),
  box('Why it fails even on 1 JVM', '<ul style="margin:4px 0 0;font-size:19px;gap:5px"><li>Proxy opens TX <b>before</b> <code class="i">synchronized</code> and commits <b>after</b>.</li><li>Next thread enters while insert is still uncommitted ⇒ <b>7 rows</b> on 1 instance!</li><li>A JVM lock is never a database lock.</li></ul>', 'do2'),
  'r64',
)}`,
  },

  {
    t: 'Trap 2: Isolation.SERIALIZABLE alone — scores 6/8',
    body: `
${ssiConflict()}
${two(
  term(`--- bẫy serial (SERIALIZABLE, no row locks)
PASS 1, 2, 3 (20 song song 1 bản & 2 bản ⇒ 1 dòng)
FAIL 4 ba phòng cùng giờ — nhận 1×201 5×409 · phòng/dòng = 1/1
FAIL 5 hạn mức 2/ngày — nhận 1×201 4×409 · 1 dòng
PASS 6 huỷ rồi đua 10 song song ⇒ 1×201
PASS 7, 8 (duyệt có version + ProblemDetail 409)
ĐIỂM: 6/8`, { sm: true, title: 'cham.sh · Trap 2 (real run)', hl: [3, 4, 7] }),
  box('Why checks 4 &amp; 5 fail', '<ul style="margin:4px 0 0;font-size:19px;gap:5px"><li>Small <code class="i">bookings</code> table ⇒ Seq Scan ⇒ PostgreSQL SSI tracks the <b>whole table</b>.</li><li>Unrelated bookings raise <b>40001</b> → mapped to 409.</li><li>Needs an <b>index</b> + <b>retry loop</b> outside TX to be fair.</li></ul>', ''),
  'r64',
)}`,
  },

  {
    t: 'Reference fix 1: lock order Lab → Student',
    body: `
${lockOrder()}
${vsd(
  '<p style="font-size:19px;margin:0"><b>Global lock or random lock order</b></p><p style="font-size:18px;margin:6px 0 0">Locking the whole table rejects other labs (fails Check 4). Locking Student before Lab in one endpoint and Lab before Student in another invites deadlocks.</p>',
  '<p style="font-size:19px;margin:0"><b>Per-row locks in strict Lab → Student order</b></p><p style="font-size:18px;margin:6px 0 0">Locking the <code class="i">Lab</code> row serializes overlap checks per lab; locking <code class="i">Student</code> serializes daily quota per student. Other labs and students run in parallel.</p>',
)}`,
  },

  {
    t: 'Reference fix 1 (code): dat() &amp; repository locks',
    body: `
${java(`@Transactional public BookingView dat(BookingRequest r) {
  Lab lab = labs.khoaTheoMa(r.labCode())
      .orElseThrow(() -> LoiNghiepVu.khongThay("lab " + r.labCode()));
  Student st = students.khoaTheoMa(r.studentCode())
      .orElseThrow(() -> LoiNghiepVu.khongThay("sinh viên " + r.studentCode()));
  bookings.trung(lab, r.startAt(), r.endAt(), Limit.of(1)).stream()
      .findFirst().ifPresent(id -> { throw LoiNghiepVu.trung(id); });
  LocalDate ngay = r.startAt().toLocalDate();
  if (bookings.trongNgay(st, ngay.atStartOfDay(), ngay.plusDays(1).atStartOfDay()) >= 2)
    throw LoiNghiepVu.hanMuc(r.studentCode());
  Booking b = bookings.save(new Booking(lab, st, r.startAt(), r.endAt()));
  bookings.flush(); return bookings.view(b.getId());
}`, { sm: true, hl: [2, 4] })}
${two(
  java(`// FOR NO KEY UPDATE (same on Student)
@Lock(LockModeType.PESSIMISTIC_WRITE)
@Query("select l from Lab l "
  + "where l.code = :code")
Optional<Lab> khoaTheoMa(String code);`, { sm: true, hl: [2] }),
  java(`@Query("""
  select count(b) from Booking b
  where b.student = :st and b.status <> 'CANCELLED'
    and b.startAt >= :from and b.startAt < :to""")
long trongNgay(@Param("st") Student st,
  @Param("from") LocalDateTime from,
  @Param("to") LocalDateTime to);`, { sm: true }),
  'r46',
)}`,
  },

  {
    t: 'Reference fix 2: optimistic approval with @Version',
    body: `
${optimisticRace()}
${java(`// On Booking entity:  @Version private int version;  (+ add version to BookingView)
@Transactional
public BookingView duyet(Long id, int version) {
  Booking b = bookings.findById(id)
      .orElseThrow(() -> LoiNghiepVu.khongThay("lượt đặt " + id));
  if (b.getVersion() != version) throw LoiNghiepVu.cu(version, b.getVersion());
  b.approve();
  bookings.flush();   // second concurrent approver fails here with OptimisticLockFailure
  return bookings.view(id);
}`, { sm: true, hl: [6, 8] })}`,
  },

  {
    t: 'Reference fix 3: safe ProblemDetail 409 errors',
    body: `
${java(`// application.properties:  spring.mvc.problemdetails.enabled=true
@RestControllerAdvice
class XuLyLoi {
  // covers ObjectOptimisticLockingFailureException, CannotAcquireLockException
  @ExceptionHandler(ConcurrencyFailureException.class)
  ProblemDetail xungDot(ConcurrencyFailureException e) {
    ProblemDetail p = ProblemDetail.forStatusAndDetail(
        HttpStatus.CONFLICT,
        "lượt đặt vừa bị người khác thay đổi, hãy tải lại rồi thử lại");
    p.setTitle("Xung đột");
    return p;
  }
}`, { sm: true, hl: [1, 5] })}
${two(
  term(`$ curl -si -X POST localhost:41891/bookings ...
HTTP/1.1 409
Content-Type: application/problem+json

{"detail":"trùng giờ với lượt đặt 1","instance":"/bookings",
 "status":409,"title":"Conflict"}`, { sm: true, title: 'curl · real 409 response', hl: [3] }),
  box('Security / Hacker corner', 'One handler on <code class="i">ConcurrencyFailureException</code> catches both optimistic and lock failures — <b>zero</b> SQL, constraint names, or Java class names leaked.', 'xanh'),
  'r64',
)}`,
  },

  {
    t: 'Proof: 8/8 three runs in a row — &amp; stretch goals',
    body: `
${term(`--- lời giải, lượt 1  (runs 2 & 3 identical)
PASS 1 tuần tự: 201 / 404 / 409
PASS 2 20 request song song, 1 bản ⇒ 1×201 19×409, 1 dòng
PASS 3 20 request chia HAI bản ⇒ 1×201 19×409, 1 dòng
PASS 4 ba phòng cùng giờ ⇒ 3×201, mỗi phòng 1 dòng
PASS 5 hạn mức 2 lượt/ngày dưới tải ⇒ 2×201 3×409
PASS 6 huỷ ⇒ khung giờ mở lại, 10 song song ⇒ 1×201
PASS 7 duyệt có version: 200, bản cũ 409, hai người cùng lúc 200+409
PASS 8 56 phản hồi 409 đều là ProblemDetail, không lộ chi tiết nội bộ
ĐIỂM: 8/8`, { sm: true, title: 'cham.sh · reference solution (real run)', hl: [10] })}
${icards([
  [icRetry, 'SERIALIZABLE + retry', 'Max-5 retry loop outside TX + index <code class="i">bookings(lab_id, start_at)</code>. Does Check 4 pass? Count retries.'],
  [icBolt, '200-request stress test', 'Scale <code class="i">cham.sh</code> from 20 to 200 concurrent requests; compare row-lock latency vs <code class="i">SERIALIZABLE</code>.'],
  [icTag, 'ETag / If-Match', 'Replace body <code class="i">version</code> with HTTP <code class="i">ETag</code> &amp; <code class="i">If-Match</code>; return <b>412</b> on mismatch.'],
], 3, { fs: 17 })}
<p style="margin:0;font-size:18px;color:#555"><b>Belt &amp; braces:</b> a PostgreSQL exclusion constraint (lesson 7.5 fix 2) enforces no-overlap in the schema itself — it needs a migration, coming in <b>Chapter 8</b>.</p>`,
  },

  {
    t: '🎤 Chapter 7 — what the interviewer will ask',
    body: `
${hub(['Chapter 7', 'JPA Interview'], [
  { t: 'Q1 · Slow page, low CPU', s: 'N+1 queries (Lesson 7.1)', mau: '#336791' },
  { t: 'Q2 · Open-in-view off?', s: 'Connection pool exhaustion (7.2)', mau: '#e08a1e' },
  { t: 'Q3 · REQUIRES_NEW', s: 'Audit logs & pool deadlock (7.3)', mau: '#c0392b' },
  { t: 'Q4 · Double booking?', s: 'Write skew & isolation (7.4)', mau: '#2f7d4f' },
  { t: 'Q5 · Opt vs Pessimistic', s: '@Version vs FOR UPDATE (7.5)', mau: '#336791' },
  { t: 'Q6 · Why synchronized?', s: 'Per-JVM & pre-commit (7.6)', mau: '#b85a2b' },
], { w: 1110, h: 424, bw: 310, bh: 76, fs: 20 })}
<p style="margin:0;font-size:21px;text-align:center">Every question below maps directly to a <b>real failure and measurement</b> you reproduced in Chapter 7.</p>`,
  },

  {
    t: '🎤 Interview Q1–Q3: queries, pool &amp; propagation',
    body: `
${bang(['Interviewer asks', 'Strong concise answer', 'Chapter 7 proof'], [
  ['<b>1.</b> "Page is slow, DB CPU is low. What do you check first?"', 'Suspect <b>N+1 queries</b>. Inspect SQL log or Hibernate Statistics. Fix with a <b>fetch join</b>, <b>entity graph</b>, or <b>DTO projection</b>.', '<b>116 SQL statements</b> for 100 rows (Lesson 7.1)'],
  ['<b>2.</b> "Why disable open-in-view?"', 'It holds a DB connection for the <b>entire HTTP request</b> and <b>hides lazy loading</b> inside controllers/JSON serialization.', '<b>20 slow requests</b> broke a 5-connection pool: <b>10 × 500</b> (Lesson 7.2)'],
  ['<b>3.</b> "When REQUIRES_NEW, and what can go wrong?"', 'Use for <b>audit / security logs</b> that must survive an outer rollback. It needs a <b>second connection</b> — concurrent load can deadlock a small pool.', 'Outer TXs hold all pool slots while waiting for inner TX (Lesson 7.3)'],
], { crit: true, co: 19 })}
${box('Interview formula', 'Name the <b>root cause</b> → state the <b>concrete fix</b> → cite a <b>real failure pattern</b> (connection pool size, query count). Keep it under 30 seconds.', 'xanh')}`,
  },

  {
    t: '🎤 Interview Q4–Q6: isolation &amp; locking',
    body: `
${bang(['Interviewer asks', 'Strong concise answer', 'Chapter 7 proof'], [
  ['<b>4.</b> "Which isolation level prevents double booking?"', 'In PostgreSQL, only <b>SERIALIZABLE</b> detects that write skew (<code class="i">REPEATABLE READ</code> lets 2 through). In practice, a <b>row lock</b> or <b>exclusion constraint</b> is simpler — plus a parallel test.', 'RR let <b>2 bookings</b> through (7.4); SERIALIZABLE alone scored 6/8 (7.6)'],
  ['<b>5.</b> "Optimistic or pessimistic locking?"', '<b>Optimistic</b> (<code class="i">@Version</code>, 409) when conflicts are rare &amp; users retry. <b>Pessimistic</b> (<code class="i">FOR UPDATE</code>) or conditional update for hot rows. Always use a <b>fixed lock order</b>.', '<code class="i">@Version</code> on approve; <code class="i">Lab → Student</code> lock on booking (7.5–7.6)'],
  ['<b>6.</b> "Why is synchronized not enough?"', 'It is <b>per JVM</b> (blind to other instances), and with <code class="i">@Transactional</code> the monitor is released <b>before commit</b>.', '<b>7 duplicate rows</b> on 1 instance, <b>5 rows</b> on 2 instances (7.6)'],
], { crit: true, co: 19 })}
${box('Golden rule for concurrency answers', 'Enforce invariants in the <b>database</b> (row locks, <code class="i">@Version</code>, constraints) — never rely on JVM memory alone.', 'lam')}`,
  },

  {
    t: 'Check yourself',
    giua: true,
    body: `
<p style="margin:0;font-size:22px;color:#555">Pause and answer in your own words before reading the green box — each question maps to a real Lab 7 run.</p>
${steps([
  'Why did putting <code class="i">synchronized</code> on <code class="i">@Transactional dat()</code> still produce <b>7 duplicate rows</b> on a single JVM?',
  'Why did <code class="i">Isolation.SERIALIZABLE</code> without row locks fail Check 4 (<b>three different labs at the same time</b>)?',
  'How does locking <code class="i">Lab</code> first and <code class="i">Student</code> second guarantee correctness without risking deadlocks?',
])}
${box('Answers', `<div style="display:flex;flex-direction:column;gap:8px;margin-top:4px">
  <div><b>1.</b> Spring’s TX proxy commits <i>after</i> the synchronized method exits, so the next thread enters before commit and cannot see the new row at READ COMMITTED.</div>
  <div><b>2.</b> A sequential scan on the small <code class="i">bookings</code> table makes PostgreSQL SSI track the whole table, raising false <code class="i">40001</code> conflicts without an index and retry loop.</div>
  <div><b>3.</b> Requests for the same lab or student queue in PostgreSQL across all JVMs, while a strict global order (<code class="i">Lab → Student</code>) prevents wait-for cycles.</div>
</div>`, 'xanh')}`,
  },

  {
    t: 'Summary &amp; what comes next',
    body: `
${flow([
  { t: '2 JVMs · 1 DB', s: 'no JVM locks', mau: '#c0392b' },
  { t: 'Lab → Student', s: 'PESSIMISTIC_WRITE', mau: '#336791' },
  { t: '@Version', s: 'optimistic approve', mau: '#e08a1e' },
  { t: 'ProblemDetail 409', s: 'no internals leaked', mau: '#2f7d4f' },
], { h: 126, fs: 21 })}
<ul style="font-size:22px">
  <li><b>Real scores:</b> starter <b>2/8</b> → <code class="i">synchronized</code> <b>3/8</b> → <code class="i">SERIALIZABLE</code> <b>6/8</b> → row locks + <code class="i">@Version</code> <b>8/8</b> (3 runs in a row)</li>
  <li><b>Fixed lock order</b> (<code class="i">Lab → Student</code>) blocks double booking &amp; quota races across instances without blocking other labs</li>
  <li><b>Clean errors:</b> <code class="i">spring.mvc.problemdetails.enabled=true</code> + <code class="i">@RestControllerAdvice</code> on <code class="i">ConcurrencyFailureException</code></li>
  <li><b>Interview ready:</b> 6 Chapter 7 JPA questions backed by real experiments and numbers</li>
</ul>
${box('Next: Chapter 8 — Database migrations (Flyway)', 'In Lab 7 the schema was fixed (<code class="i">ddl-auto=validate</code>). Chapter 8 adds versioned migrations — letting you add PostgreSQL <b>exclusion constraints</b> (lesson 7.5 fix 2) safely in production.', 'lam')}`,
  },
]);
