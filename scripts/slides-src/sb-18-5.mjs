/**
 * sb-18-5 — Spring Boot · Chapter 18 · Lesson 18.5 "Timed practical exam: the equipment-loan module"
 * Source: ngu-canh/bai-web.html (Spring Boot 4.1.2, PostgreSQL 16.16, Testcontainers 2.0.5).
 */
import {
  lamDeck, sql, java, term, bang, two, three, box, cards, icards, iconSvg, steps, flow, vsd, c,
} from './_sb-chung.mjs';

export const deck = {
  key: 'sb-18-5',
  code: 'SB 18.5',
  title: 'Timed practical exam: equipment-loan module',
  sub: 'Module boundaries · partial unique index · advisory lock · automated grader',
};

/* SVG icons (24x24 thin stroke, single accent color) */
const icClock = (m = '#e08a1e') => iconSvg('<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>', m);
const icCheck = (m = '#2f7d4f') => iconSvg('<path d="M12 3l8 4v5c0 5-3.5 8.5-8 9-4.5-.5-8-4-8-9V7l8-4z"/><path d="M9 12l2 2 4-4"/>', m);
const icLayers = (m = '#336791') => iconSvg('<path d="M12 3l9 4.5-9 4.5-9-4.5L12 3z"/><path d="M3 12l9 4.5 9-4.5"/><path d="M3 16.5l9 4.5 9-4.5"/>', m);
const icAlert = (m = '#c0392b') => iconSvg('<path d="M12 3l9 16H3L12 3z"/><path d="M12 9v4"/><path d="M12 16h.01"/>', m);
const icFolder = (m = '#e08a1e') => iconSvg('<path d="M3 7a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V7z"/>', m);
const icLock = (m = '#336791') => iconSvg('<rect x="5" y="11" width="14" height="9" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/>', m);
const icKey = (m = '#2f7d4f') => iconSvg('<circle cx="8" cy="14" r="4"/><path d="M11 11l9-9"/><path d="M17 5l3 3"/><path d="M14 8l2 2"/>', m);
const icList = (m = '#336791') => iconSvg('<path d="M9 6h11"/><path d="M9 12h11"/><path d="M9 18h11"/><path d="M4 6h.01"/><path d="M4 12h.01"/><path d="M4 18h.01"/>', m);
const icBolt = (m = '#c0392b') => iconSvg('<path d="M13 2L4 14h7l-1 8 9-12h-7l1-8z"/>', m);

/* Slide 3 SVG: Paper notebook vs LabFlow loan module */
const notebookVsLoan = () => `<svg viewBox="0 0 1110 285" width="1110" height="285" font-family="Arial">
  <defs><marker id="mArr" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#b85a2b"/></marker></defs>
  <rect x="8" y="8" width="510" height="268" rx="14" fill="#fdf0ee" stroke="#c0392b" stroke-width="2.5"/>
  <text x="263" y="42" text-anchor="middle" font-size="22" font-weight="800" fill="#a52a1d">Today: paper notebook</text>
  <rect x="34" y="62" width="140" height="94" rx="10" fill="#fff" stroke="#c0392b" stroke-width="2"/>
  <rect x="48" y="76" width="84" height="44" rx="4" fill="#eef4fa" stroke="#336791" stroke-width="1.8"/>
  <path d="M54 98 Q66 78 78 98 T102 98 T126 98" fill="none" stroke="#2f7d4f" stroke-width="2.5"/>
  <circle cx="152" cy="86" r="6" fill="#e08a1e"/><circle cx="152" cy="108" r="6" fill="#336791"/>
  <text x="104" y="146" text-anchor="middle" font-size="16" font-weight="700" fill="#404040">OSC-01</text>
  <rect x="192" y="62" width="140" height="94" rx="10" fill="#fff" stroke="#c0392b" stroke-width="2" stroke-dasharray="7 5"/>
  <text x="262" y="106" text-anchor="middle" font-size="26" font-weight="800" fill="#c0392b">?</text>
  <text x="262" y="138" text-anchor="middle" font-size="16" font-weight="700" fill="#a52a1d">Missing (Oct)</text>
  <rect x="350" y="62" width="144" height="94" rx="10" fill="#fff7ef" stroke="#b85a2b" stroke-width="2"/>
  <line x1="370" y1="86" x2="474" y2="86" stroke="#c9b29a" stroke-width="2.5"/>
  <line x1="370" y1="106" x2="462" y2="106" stroke="#c9b29a" stroke-width="2.5"/>
  <line x1="370" y1="126" x2="448" y2="126" stroke="#c0392b" stroke-width="2.5"/>
  <text x="422" y="148" text-anchor="middle" font-size="16" font-weight="700" fill="#b85a2b">Paper log</text>
  <text x="34" y="192" font-size="17" fill="#404040">• Nobody knows who holds the missing device</text>
  <text x="34" y="222" font-size="17" fill="#404040">• No limit per student · no overdue list</text>
  <text x="34" y="252" font-size="17" fill="#a52a1d" font-weight="700">• Two people can claim the same kit at once</text>
  <line x1="528" y1="142" x2="578" y2="142" stroke="#b85a2b" stroke-width="4" marker-end="url(#mArr)"/>
  <rect x="592" y="8" width="510" height="268" rx="14" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="847" y="42" text-anchor="middle" font-size="22" font-weight="800" fill="#1f6b40">Exam goal: LabFlow loan module</text>
  <rect x="618" y="66" width="136" height="44" rx="8" fill="#fff" stroke="#2f7d4f" stroke-width="2.2"/>
  <text x="686" y="94" text-anchor="middle" font-size="17" font-weight="800" fill="#1f6b40">AVAILABLE</text>
  <line x1="756" y1="88" x2="788" y2="88" stroke="#b85a2b" stroke-width="2.8" marker-end="url(#mArr)"/>
  <rect x="794" y="66" width="116" height="44" rx="8" fill="#fff7ef" stroke="#e08a1e" stroke-width="2.2"/>
  <text x="852" y="94" text-anchor="middle" font-size="17" font-weight="800" fill="#b85a2b">ON_LOAN</text>
  <line x1="912" y1="88" x2="944" y2="88" stroke="#b85a2b" stroke-width="2.8" marker-end="url(#mArr)"/>
  <rect x="950" y="66" width="126" height="44" rx="8" fill="#eef4fa" stroke="#336791" stroke-width="2.2"/>
  <text x="1013" y="94" text-anchor="middle" font-size="17" font-weight="800" fill="#245077">RETURNED</text>
  <text x="616" y="148" font-size="17" fill="#262626"><tspan font-weight="700" fill="#1f6b40">BR-11:</tspan> only AVAILABLE hardware can be lent</text>
  <text x="616" y="180" font-size="17" fill="#262626"><tspan font-weight="700" fill="#1f6b40">BR-12:</tspan> due = now + 1–7 days (default 3)</text>
  <text x="616" y="212" font-size="17" fill="#262626">• Max 2 open loans/person · overdue via Clock</text>
  <text x="616" y="244" font-size="17" fill="#1f6b40" font-weight="700">• DB rule survives 20 simultaneous requests</text>
</svg>`;

/* Slide 4 SVG: Spring Modulith module boundaries */
const moduleMap = () => `<svg viewBox="0 0 1110 335" width="1110" height="335" font-family="Arial">
  <defs>
    <marker id="mB" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#336791"/></marker>
    <marker id="mO" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#e08a1e"/></marker>
  </defs>
  <!-- catalog module -->
  <rect x="8" y="14" width="278" height="306" rx="14" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <text x="147" y="48" text-anchor="middle" font-size="22" font-weight="800" fill="#245077">catalog</text>
  <rect x="24" y="68" width="246" height="58" rx="9" fill="#fff" stroke="#336791" stroke-width="2"/>
  <text x="147" y="94" text-anchor="middle" font-size="18" font-weight="800" fill="#245077" font-family="Menlo,monospace">LabCatalog</text>
  <text x="147" y="116" text-anchor="middle" font-size="16" fill="#555">public API (lookup lab)</text>
  <rect x="24" y="150" width="246" height="62" rx="9" fill="#fdf0ee" stroke="#c0392b" stroke-width="2" stroke-dasharray="6 4"/>
  <text x="147" y="177" text-anchor="middle" font-size="17" font-weight="800" fill="#a52a1d">No cross-module FK</text>
  <text x="147" y="200" text-anchor="middle" font-size="16" fill="#555">store lab_id (plain bigint)</text>
  <rect x="24" y="238" width="246" height="62" rx="9" fill="#fff" stroke="#336791" stroke-width="1.8"/>
  <text x="147" y="264" text-anchor="middle" font-size="16" font-weight="700" fill="#245077" font-family="Menlo,monospace">db/migration/catalog</text>
  <text x="147" y="287" text-anchor="middle" font-size="16" fill="#555">owns labs table</text>

  <!-- loan module (new) -->
  <rect x="350" y="14" width="374" height="306" rx="14" fill="#fff7ef" stroke="#e08a1e" stroke-width="3"/>
  <text x="537" y="48" text-anchor="middle" font-size="22" font-weight="800" fill="#b85a2b">loan (new · vn.labflow.loan)</text>
  <rect x="368" y="66" width="338" height="56" rx="9" fill="#fff" stroke="#e08a1e" stroke-width="2"/>
  <text x="537" y="90" text-anchor="middle" font-size="17" font-weight="800" fill="#b85a2b">Top package (public API)</text>
  <text x="537" y="112" text-anchor="middle" font-size="16" fill="#404040" font-family="Menlo,monospace">record LoanCreated(...)</text>
  <rect x="368" y="136" width="338" height="86" rx="9" fill="#fffaf5" stroke="#b85a2b" stroke-width="2" stroke-dasharray="6 4"/>
  <text x="537" y="162" text-anchor="middle" font-size="17" font-weight="800" fill="#404040" font-family="Menlo,monospace">loan.internal</text>
  <text x="537" y="186" text-anchor="middle" font-size="16" fill="#555">Controllers · Services · JPA repos</text>
  <text x="537" y="209" text-anchor="middle" font-size="16" fill="#555">hidden from every other module</text>
  <rect x="368" y="238" width="338" height="62" rx="9" fill="#fff" stroke="#e08a1e" stroke-width="1.8"/>
  <text x="537" y="264" text-anchor="middle" font-size="16" font-weight="700" fill="#b85a2b" font-family="Menlo,monospace">db/migration/loan</text>
  <text x="537" y="287" text-anchor="middle" font-size="16" fill="#555">equipment, loans + unique index</text>

  <!-- notification module -->
  <rect x="788" y="14" width="314" height="306" rx="14" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="945" y="48" text-anchor="middle" font-size="22" font-weight="800" fill="#1f6b40">notification</text>
  <rect x="804" y="68" width="282" height="66" rx="9" fill="#fff" stroke="#2f7d4f" stroke-width="2"/>
  <text x="945" y="95" text-anchor="middle" font-size="16" font-weight="800" fill="#1f6b40" font-family="Menlo,monospace">@ApplicationModuleListener</text>
  <text x="945" y="119" text-anchor="middle" font-size="16" font-weight="700" fill="#404040" font-family="Menlo,monospace">void khiMuon(LoanCreated)</text>
  <rect x="804" y="152" width="282" height="66" rx="9" fill="#fff" stroke="#2f7d4f" stroke-width="1.8"/>
  <text x="945" y="179" text-anchor="middle" font-size="17" font-weight="700" fill="#262626">Stores LOAN_CREATED</text>
  <text x="945" y="203" text-anchor="middle" font-size="16" fill="#555">GET /notifications/mine</text>
  <rect x="804" y="238" width="282" height="62" rx="9" fill="#fff" stroke="#2f7d4f" stroke-width="1.8"/>
  <text x="945" y="264" text-anchor="middle" font-size="16" font-weight="700" fill="#1f6b40" font-family="Menlo,monospace">db/migration/notification</text>
  <text x="945" y="287" text-anchor="middle" font-size="16" fill="#555">alters notifications itself</text>

  <!-- Arrows -->
  <line x1="348" y1="98" x2="292" y2="98" stroke="#336791" stroke-width="3" marker-end="url(#mB)"/>
  <text x="320" y="86" text-anchor="middle" font-size="16" font-weight="700" fill="#336791">calls</text>
  <line x1="726" y1="98" x2="782" y2="98" stroke="#e08a1e" stroke-width="3" marker-end="url(#mO)"/>
  <text x="754" y="86" text-anchor="middle" font-size="16" font-weight="700" fill="#b85a2b">event</text>
</svg>`;

/* Slide 7 SVG: 20 parallel curl requests hitting POST /api/v1/loans */
const race20 = () => `<svg viewBox="0 0 1110 210" width="1110" height="210" font-family="Arial">
  <defs>
    <marker id="rO" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#b85a2b"/></marker>
    <marker id="rG" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#2f7d4f"/></marker>
    <marker id="rB" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#336791"/></marker>
  </defs>
  <rect x="8" y="34" width="268" height="142" rx="14" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <text x="142" y="76" text-anchor="middle" font-size="22" font-weight="800" fill="#245077">20 parallel curl</text>
  <text x="142" y="106" text-anchor="middle" font-size="18" fill="#404040" font-family="Menlo,monospace">xargs -P 20</text>
  <text x="142" y="138" text-anchor="middle" font-size="17" fill="#555">20 student JWTs</text>
  <text x="142" y="162" text-anchor="middle" font-size="17" fill="#555">all ask for OSC-02</text>

  <line x1="278" y1="68" x2="366" y2="92" stroke="#b85a2b" stroke-width="2.5" marker-end="url(#rO)"/>
  <line x1="278" y1="105" x2="366" y2="105" stroke="#b85a2b" stroke-width="3" marker-end="url(#rO)"/>
  <line x1="278" y1="142" x2="366" y2="118" stroke="#b85a2b" stroke-width="2.5" marker-end="url(#rO)"/>

  <rect x="372" y="34" width="278" height="142" rx="14" fill="#fff7ef" stroke="#e08a1e" stroke-width="3"/>
  <text x="511" y="74" text-anchor="middle" font-size="20" font-weight="800" fill="#b85a2b" font-family="Menlo,monospace">POST /api/v1/loans</text>
  <text x="511" y="108" text-anchor="middle" font-size="18" font-weight="700" fill="#404040">PostgreSQL partial</text>
  <text x="511" y="134" text-anchor="middle" font-size="18" font-weight="700" fill="#404040">unique index guard</text>
  <text x="511" y="162" text-anchor="middle" font-size="16" fill="#666">1 open row max per OSC-02</text>

  <line x1="652" y1="68" x2="732" y2="38" stroke="#2f7d4f" stroke-width="3" marker-end="url(#rG)"/>
  <line x1="652" y1="105" x2="732" y2="105" stroke="#b85a2b" stroke-width="3" marker-end="url(#rO)"/>
  <line x1="652" y1="142" x2="732" y2="172" stroke="#336791" stroke-width="3" marker-end="url(#rB)"/>

  <rect x="738" y="8" width="364" height="58" rx="10" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="920" y="34" text-anchor="middle" font-size="19" font-weight="800" fill="#1f6b40">1 winner → 201 Created</text>
  <text x="920" y="56" text-anchor="middle" font-size="16" fill="#555">exactly 1 open loan row in DB</text>

  <rect x="738" y="76" width="364" height="58" rx="10" fill="#fff7ef" stroke="#e08a1e" stroke-width="2.2"/>
  <text x="920" y="102" text-anchor="middle" font-size="19" font-weight="800" fill="#b85a2b">3 losers → 409 Conflict</text>
  <text x="920" y="124" text-anchor="middle" font-size="16" fill="#555">hit partial unique index on INSERT</text>

  <rect x="738" y="144" width="364" height="58" rx="10" fill="#eef4fa" stroke="#336791" stroke-width="2.2"/>
  <text x="920" y="170" text-anchor="middle" font-size="19" font-weight="800" fill="#245077">16 losers → 422 Unavailable</text>
  <text x="920" y="192" text-anchor="middle" font-size="16" fill="#555">arrived after commit, saw ON_LOAN</text>
</svg>`;

/* Slide 9 SVG: Read Committed check-then-insert race timeline */
const raceTimeline = () => `<svg viewBox="0 0 1110 196" width="1110" height="196" font-family="Arial">
  <defs><marker id="tA" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#666"/></marker></defs>
  <line x1="120" y1="182" x2="1080" y2="182" stroke="#888" stroke-width="2.5" marker-end="url(#tA)"/>
  <text x="1086" y="187" font-size="16" font-weight="700" fill="#666">t</text>

  <text x="12" y="48" font-size="19" font-weight="800" fill="#245077">Tx A (User 1)</text>
  <text x="12" y="130" font-size="19" font-weight="800" fill="#b85a2b">Tx B (User 2)</text>

  <rect x="150" y="12" width="220" height="60" rx="9" fill="#eef4fa" stroke="#336791" stroke-width="2.2"/>
  <text x="260" y="38" text-anchor="middle" font-size="17" font-weight="700" fill="#245077">SELECT status</text>
  <text x="260" y="60" text-anchor="middle" font-size="16" fill="#1f6b40" font-weight="700">sees AVAILABLE ✓</text>

  <rect x="210" y="94" width="220" height="60" rx="9" fill="#fff7ef" stroke="#e08a1e" stroke-width="2.2"/>
  <text x="320" y="120" text-anchor="middle" font-size="17" font-weight="700" fill="#b85a2b">SELECT status</text>
  <text x="320" y="142" text-anchor="middle" font-size="16" fill="#1f6b40" font-weight="700">also AVAILABLE ✓</text>

  <rect x="440" y="12" width="230" height="60" rx="9" fill="#eef4fa" stroke="#336791" stroke-width="2.2"/>
  <text x="555" y="38" text-anchor="middle" font-size="17" font-weight="700" fill="#245077">INSERT loans + COMMIT</text>
  <text x="555" y="60" text-anchor="middle" font-size="16" fill="#555">row #1 created (201)</text>

  <rect x="500" y="94" width="230" height="60" rx="9" fill="#fdf0ee" stroke="#c0392b" stroke-width="2.5"/>
  <text x="615" y="120" text-anchor="middle" font-size="17" font-weight="700" fill="#a52a1d">INSERT loans + COMMIT</text>
  <text x="615" y="142" text-anchor="middle" font-size="16" fill="#a52a1d" font-weight="700">row #2 created (201!)</text>

  <rect x="768" y="18" width="332" height="132" rx="12" fill="#fdf0ee" stroke="#c0392b" stroke-width="3"/>
  <text x="934" y="54" text-anchor="middle" font-size="21" font-weight="800" fill="#a52a1d">Read Committed race</text>
  <text x="934" y="84" text-anchor="middle" font-size="17" fill="#404040">Neither Tx sees uncommitted</text>
  <text x="934" y="108" text-anchor="middle" font-size="17" fill="#404040">rows of the other → in the</text>
  <text x="934" y="134" text-anchor="middle" font-size="18" font-weight="800" fill="#a52a1d">exam run, 6 users got OSC-02!</text>
</svg>`;

/* Slide 10 SVG: How partial unique index filters rows */
const partialIndexSvg = () => `<svg viewBox="0 0 1110 185" width="1110" height="185" font-family="Arial">
  <rect x="8" y="6" width="560" height="36" rx="6" fill="#336791"/>
  <text x="72" y="30" text-anchor="middle" font-size="17" font-weight="700" fill="#fff">loan.id</text>
  <text x="214" y="30" text-anchor="middle" font-size="17" font-weight="700" fill="#fff">equipment_id</text>
  <text x="430" y="30" text-anchor="middle" font-size="17" font-weight="700" fill="#fff">returned_at</text>

  <rect x="8" y="44" width="560" height="32" fill="#f7f7f7" stroke="#ccc"/>
  <text x="72" y="66" text-anchor="middle" font-size="17" fill="#666" font-family="Menlo,monospace">11</text>
  <text x="214" y="66" text-anchor="middle" font-size="17" fill="#666" font-family="Menlo,monospace">2 (OSC-02)</text>
  <text x="430" y="66" text-anchor="middle" font-size="17" fill="#666" font-family="Menlo,monospace">2026-10-12 09:00</text>
  <text x="594" y="66" font-size="18" fill="#666">not indexed → history allowed</text>

  <rect x="8" y="78" width="560" height="32" fill="#f7f7f7" stroke="#ccc"/>
  <text x="72" y="100" text-anchor="middle" font-size="17" fill="#666" font-family="Menlo,monospace">19</text>
  <text x="214" y="100" text-anchor="middle" font-size="17" fill="#666" font-family="Menlo,monospace">2 (OSC-02)</text>
  <text x="430" y="100" text-anchor="middle" font-size="17" fill="#666" font-family="Menlo,monospace">2026-11-03 14:30</text>
  <text x="594" y="100" font-size="18" fill="#666">not indexed → history allowed</text>

  <rect x="8" y="112" width="560" height="34" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2"/>
  <text x="72" y="135" text-anchor="middle" font-size="17" font-weight="700" fill="#1f6b40" font-family="Menlo,monospace">42</text>
  <text x="214" y="135" text-anchor="middle" font-size="17" font-weight="700" fill="#1f6b40" font-family="Menlo,monospace">2 (OSC-02)</text>
  <text x="430" y="135" text-anchor="middle" font-size="17" font-weight="700" fill="#1f6b40" font-family="Menlo,monospace">NULL (open)</text>
  <text x="594" y="135" font-size="18" font-weight="700" fill="#1f6b40">✓ in partial index (key = 2)</text>

  <rect x="8" y="148" width="560" height="34" fill="#fdf0ee" stroke="#c0392b" stroke-width="2"/>
  <text x="72" y="171" text-anchor="middle" font-size="17" font-weight="700" fill="#a52a1d" font-family="Menlo,monospace">43</text>
  <text x="214" y="171" text-anchor="middle" font-size="17" font-weight="700" fill="#a52a1d" font-family="Menlo,monospace">2 (OSC-02)</text>
  <text x="430" y="171" text-anchor="middle" font-size="17" font-weight="700" fill="#a52a1d" font-family="Menlo,monospace">NULL (open)</text>
  <text x="594" y="171" font-size="18" font-weight="800" fill="#a52a1d">✗ REJECTED: duplicate key (409)</text>
</svg>`;

/* Slide 12 SVG: Advisory lock vs Partial unique index */
const twoGuards = () => `<svg viewBox="0 0 1110 340" width="1110" height="340" font-family="Arial">
  <defs>
    <marker id="gB" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#336791"/></marker>
    <marker id="gG" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#2f7d4f"/></marker>
  </defs>
  <!-- Left: Advisory lock -->
  <rect x="8" y="8" width="530" height="324" rx="14" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <text x="273" y="42" text-anchor="middle" font-size="21" font-weight="800" fill="#245077">1. pg_advisory_xact_lock(userId)</text>
  <text x="273" y="68" text-anchor="middle" font-size="17" fill="#555">Enforces: max 2 open loans per person</text>

  <rect x="28" y="90" width="142" height="44" rx="8" fill="#fff" stroke="#336791" stroke-width="2"/>
  <text x="99" y="118" text-anchor="middle" font-size="16" font-weight="700" fill="#245077">An → OSC-01</text>
  <rect x="28" y="144" width="142" height="44" rx="8" fill="#fff" stroke="#336791" stroke-width="2"/>
  <text x="99" y="172" text-anchor="middle" font-size="16" font-weight="700" fill="#245077">An → KIT-01</text>
  <rect x="28" y="198" width="142" height="44" rx="8" fill="#fdf0ee" stroke="#c0392b" stroke-width="2"/>
  <text x="99" y="226" text-anchor="middle" font-size="16" font-weight="700" fill="#a52a1d">An → KIT-02</text>

  <line x1="172" y1="112" x2="218" y2="152" stroke="#336791" stroke-width="2.5" marker-end="url(#gB)"/>
  <line x1="172" y1="166" x2="218" y2="166" stroke="#336791" stroke-width="2.5" marker-end="url(#gB)"/>
  <line x1="172" y1="220" x2="218" y2="180" stroke="#336791" stroke-width="2.5" marker-end="url(#gB)"/>

  <rect x="224" y="106" width="294" height="122" rx="10" fill="#fff" stroke="#336791" stroke-width="2.5"/>
  <text x="371" y="136" text-anchor="middle" font-size="18" font-weight="800" fill="#245077">Queued 1-by-1 for An</text>
  <text x="371" y="164" text-anchor="middle" font-size="16" fill="#1f6b40">Req 1: count = 0 → 201</text>
  <text x="371" y="188" text-anchor="middle" font-size="16" fill="#1f6b40">Req 2: count = 1 → 201</text>
  <text x="371" y="212" text-anchor="middle" font-size="16" font-weight="700" fill="#a52a1d">Req 3: count = 2 → 422 LIMIT</text>

  <rect x="28" y="262" width="490" height="50" rx="8" fill="#fff" stroke="#c9dbec" stroke-width="1.8"/>
  <text x="273" y="293" text-anchor="middle" font-size="17" font-weight="700" fill="#245077">Invariant spans MULTIPLE rows of 1 user</text>

  <!-- Right: Partial unique index -->
  <rect x="572" y="8" width="530" height="324" rx="14" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="837" y="42" text-anchor="middle" font-size="21" font-weight="800" fill="#1f6b40">2. Partial unique index</text>
  <text x="837" y="68" text-anchor="middle" font-size="17" fill="#555">Enforces: max 1 open loan per equipment</text>

  <rect x="592" y="90" width="154" height="44" rx="8" fill="#fff" stroke="#2f7d4f" stroke-width="2"/>
  <text x="669" y="118" text-anchor="middle" font-size="16" font-weight="700" fill="#1f6b40">u1 → OSC-02</text>
  <rect x="592" y="144" width="154" height="44" rx="8" fill="#fff" stroke="#2f7d4f" stroke-width="2"/>
  <text x="669" y="172" text-anchor="middle" font-size="16" font-weight="700" fill="#1f6b40">u2 → OSC-02</text>
  <rect x="592" y="198" width="154" height="44" rx="8" fill="#fff" stroke="#2f7d4f" stroke-width="2"/>
  <text x="669" y="226" text-anchor="middle" font-size="16" font-weight="700" fill="#1f6b40">u20 → OSC-02</text>

  <line x1="748" y1="112" x2="788" y2="152" stroke="#2f7d4f" stroke-width="2.5" marker-end="url(#gG)"/>
  <line x1="748" y1="166" x2="788" y2="166" stroke="#2f7d4f" stroke-width="2.5" marker-end="url(#gG)"/>
  <line x1="748" y1="220" x2="788" y2="180" stroke="#2f7d4f" stroke-width="2.5" marker-end="url(#gG)"/>

  <rect x="794" y="106" width="288" height="122" rx="10" fill="#fff" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="938" y="136" text-anchor="middle" font-size="18" font-weight="800" fill="#1f6b40">20 distinct user locks!</text>
  <text x="938" y="164" text-anchor="middle" font-size="16" fill="#555">all run in parallel; DB index:</text>
  <text x="938" y="188" text-anchor="middle" font-size="16" font-weight="700" fill="#1f6b40">1 INSERT commits (201)</text>
  <text x="938" y="212" text-anchor="middle" font-size="16" font-weight="700" fill="#a52a1d">19 fail (409 or 422)</text>

  <rect x="592" y="262" width="490" height="50" rx="8" fill="#fff" stroke="#9fd0b2" stroke-width="1.8"/>
  <text x="837" y="293" text-anchor="middle" font-size="17" font-weight="700" fill="#1f6b40">Invariant protects 1 equipment across ALL users</text>
</svg>`;

/* Slide 15 SVG: Flexcoin 2014 race attack */
const flexcoinSvg = () => `<svg viewBox="0 0 1110 216" width="1110" height="216" font-family="Arial">
  <defs><marker id="fR" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#c0392b"/></marker></defs>
  <rect x="8" y="18" width="290" height="180" rx="14" fill="#fdf0ee" stroke="#c0392b" stroke-width="2.5"/>
  <text x="153" y="60" text-anchor="middle" font-size="21" font-weight="800" fill="#a52a1d">Attacker (3 Mar 2014)</text>
  <text x="153" y="98" text-anchor="middle" font-size="18" fill="#404040">Created multiple accounts</text>
  <text x="153" y="130" text-anchor="middle" font-size="18" fill="#404040">Sent thousands of parallel</text>
  <text x="153" y="160" text-anchor="middle" font-size="18" font-weight="700" fill="#a52a1d">transfer requests at once</text>

  <line x1="300" y1="74" x2="372" y2="94" stroke="#c0392b" stroke-width="2.8" marker-end="url(#fR)"/>
  <line x1="300" y1="108" x2="372" y2="108" stroke="#c0392b" stroke-width="3" marker-end="url(#fR)"/>
  <line x1="300" y1="142" x2="372" y2="122" stroke="#c0392b" stroke-width="2.8" marker-end="url(#fR)"/>

  <rect x="378" y="18" width="354" height="180" rx="14" fill="#fff7ef" stroke="#e08a1e" stroke-width="3"/>
  <text x="555" y="58" text-anchor="middle" font-size="21" font-weight="800" fill="#b85a2b">Flexcoin transfer code</text>
  <text x="555" y="98" text-anchor="middle" font-size="18" fill="#262626" font-family="Menlo,monospace">1. if (balance &gt;= amt)</text>
  <text x="555" y="130" text-anchor="middle" font-size="18" fill="#262626" font-family="Menlo,monospace">2.   update balance</text>
  <text x="555" y="168" text-anchor="middle" font-size="17" font-weight="700" fill="#a52a1d">Many passed step 1 before step 2</text>

  <line x1="734" y1="108" x2="806" y2="108" stroke="#c0392b" stroke-width="3.5" marker-end="url(#fR)"/>

  <rect x="812" y="18" width="290" height="180" rx="14" fill="#fdf0ee" stroke="#c0392b" stroke-width="3"/>
  <text x="957" y="68" text-anchor="middle" font-size="28" font-weight="800" fill="#a52a1d">896 BTC</text>
  <text x="957" y="104" text-anchor="middle" font-size="19" font-weight="700" fill="#a52a1d">stolen &amp; bank closed</text>
  <text x="957" y="140" text-anchor="middle" font-size="17" fill="#555">Canadian "bitcoin bank"</text>
  <text x="957" y="166" text-anchor="middle" font-size="17" fill="#555">announced shutdown same day</text>
</svg>`;

export const slides = lamDeck({ chuong: 'Chapter 18 — Capstone', bai: '18.5' }, [
  {
    cover: true,
    t: 'Timed practical exam:<br>the equipment-loan module',
    sub: '3 hours · LabFlow BR-11 &amp; BR-12 · module boundaries,<br>concurrency invariants &amp; automated grading',
  },

  {
    t: 'Exam rules & how the grader works',
    body: `
${flow([
  { t: 'Copy project', s: 'working tree untouched', mau: '#336791' },
  { t: 'mvn verify', s: 'Docker + Testcontainers', mau: '#e08a1e' },
  { t: 'Empty PostgreSQL', s: 'boot without dev profile', mau: '#2f7d4f' },
  { t: 'API rubric (10 pts)', s: 'live calls & DB checks', mau: '#b85a2b' },
], { h: 138, fs: 21 })}
${icards([
  [icClock('#e08a1e'), '3 hours · open docs', 'Official Spring, PostgreSQL, Flyway docs &amp; this course allowed. No copying a finished solution.'],
  [icCheck('#2f7d4f'), 'Start from Lesson 18.4', 'Build on your LabFlow project (or chapter reference). Keep all existing tests green.'],
  [icLayers('#336791'), 'Three real graded runs', 'We compare the untouched starter (0/10), full solution (10/10), and a realistic bug (7/10).'],
], 3, { fs: 18 })}
${box('University PE format', `Hand in the project folder. The grader runs ${c('mvn verify')}, boots your app on a clean PostgreSQL without the ${c('dev')} profile, and calls the live API against 10 rubric checks.`, 'lam')}`,
  },

  {
    t: 'Everyday example: the missing oscilloscope',
    body: `
${notebookVsLoan()}
<p style="font-size:21px;margin:0">Lab staff lend oscilloscopes and IoT kits to students. Today it is a paper notebook — nobody knows who has the oscilloscope that went missing in October.</p>
${two(
  box('What you add', `A complete ${c('loan')} module implementing rules <b>BR-11</b> and <b>BR-12</b> with its own migrations, event, and test.`, 'xanh'),
  box('Why it is a true capstone', 'It tests module borders, Flyway, role security, injected time, cross-module events, and <b>database concurrency</b> together.', 'lam'),
)}`,
  },

  {
    t: 'Module architecture & boundaries',
    body: `
${moduleMap()}
${two(
  box('Architecture guard', `${c('KienTrucTest')} (Spring Modulith ${c('verify()')}) must stay green: public API in ${c('vn.labflow.loan')}, everything else inside ${c('loan.internal')}.`, 'lam'),
  box('No cross-module coupling', `Validate the lab through ${c('LabCatalog')} — <b>no foreign key</b> to ${c('catalog')}. Each module owns its own migration folder and tables.`, 'xanh'),
)}`,
  },

  {
    t: 'API contract & business rules (BR-11, BR-12)',
    giua: true,
    body: `
${bang(
  ['Endpoint', 'Role', 'OK', 'Rules & status codes'],
  [
    [`<span style="white-space:nowrap">${c('POST /api/v1/equipment')}</span>`, 'MANAGER', '201', `${c('{code, name, labCode}')} · student ⇒ <b>403</b> · unknown lab ⇒ <b>404</b>`],
    [`<span style="white-space:nowrap">${c('GET /api/v1/equipment?status=')}</span>`, 'Logged-in', '200', `Statuses: ${c('AVAILABLE')}, ${c('ON_LOAN')}, ${c('MAINTENANCE')}, ${c('RETIRED')}`],
    [`<span style="white-space:nowrap">${c('POST /api/v1/loans')}</span>`, 'Logged-in', '201', `${c('{equipmentCode, days?}')} · <b>BR-12</b> due = now + 1–7d (def. 3)<br><b>BR-11</b> unavailable ⇒ <b>422</b> · &gt;2 open ⇒ <b>422</b>`],
    [`<span style="white-space:nowrap">${c('POST /api/v1/loans/{id}/return')}</span>`, '<span style="white-space:nowrap">Owner / MGR</span>', '200', `Sets ${c('AVAILABLE')} · other student ⇒ <b>404</b> · repeat return ⇒ <b>409</b>`],
    [`<span style="white-space:nowrap">${c('GET /api/v1/loans/overdue')}</span>`, 'MANAGER', '200', `Open loans past ${c('due_at')} by app ${c('Clock')} · student ⇒ <b>403</b>`],
  ],
  { co: 18, crit: true },
)}
${two(
  box('Event &amp; test requirements', `Borrowing emits ${c('LoanCreated')} → ${c('LOAN_CREATED')} in ${c('GET /api/v1/notifications/mine')}. Write ≥ 1 test calling ${c('/api/v1/loans')}.`, 'lam'),
  box('Concurrency invariant (#5)', `<b>At most 1 open loan per equipment</b>, even under concurrency — enforced by a <b>database rule</b>, not an ${c('if')}.`, 'do2'),
)}`,
  },

  {
    t: 'The 10-point grading rubric',
    body: `
${two(
  bang(
    ['#', 'Grader checks (1–5)'],
    [
      ['1', `${c('mvn verify')} green (${c('KienTrucTest')}) + your test calls ${c('/api/v1/loans')}`],
      ['2', `Boots on empty DB; Flyway creates ${c('equipment')} &amp; ${c('loans')}`],
      ['3', 'Add equipment: manager <b>201</b> · student <b>403</b> · unknown lab <b>404</b>'],
      ['4', `Borrow: <b>201</b>, ${c('dueAt')} = now + 3d, listed as ${c('ON_LOAN')}`],
      ['5', `Borrow already on-loan ⇒ <b>422</b> ${c('EQUIPMENT_UNAVAILABLE')}`],
    ],
    { co: 17, crit: true },
  ),
  bang(
    ['#', 'Grader checks (6–10)'],
    [
      ['6', '<b>20 parallel borrows</b> of same item ⇒<br><b>1×201</b> &amp; <b>1 open loan</b> in DB'],
      ['7', `Third open item for one person ⇒ <b>422</b> ${c('LOAN_LIMIT')}`],
      ['8', `Return: other <b>404</b> · owner <b>200</b> · again <b>409</b> · ${c('AVAILABLE')}`],
      ['9', 'Restarted <b>5 days later</b>: manager sees overdue · student <b>403</b>'],
      ['10', `Two loans by same person ⇒<br>two ${c('LOAN_CREATED')} notifications`],
    ],
    { co: 17, crit: true, hl: [0, 3, 4] },
  ),
)}
${box('Why happy-path testing is not enough', 'Items <b>6</b> (20-way race), <b>9</b> (restart 5 days in the future), and <b>10</b> (cross-module schema &amp; reader change) are where real exam submissions lose points.', '')}`,
  },

  {
    t: 'Stress-testing item 6: 20 parallel requests',
    body: `
${sql(`# Item 6: 20 students borrow OSC-02 at the same time => exactly 1 open loan
tb "$QL" OSC-02 'Máy hiện sóng 2' IOT-01 >/dev/null
# ... log in 20 student accounts and write JWT tokens into "$W/tk.txt" ...
xargs -P 20 -I{} curl -s -o /dev/null -w '%{http_code}\\n' \\
  -H "Authorization: Bearer {}" -H "$J" -d '{"equipmentCode":"OSC-02"}' \\
  $API/api/v1/loans < "$W/tk.txt" | sort | uniq -c | tr -s ' ' > "$W/dua.txt"
mo=$(psql "select count(*) from loans l join equipment e on e.id=l.equipment_id
           where e.code='OSC-02' and l.returned_at is null")`, { lang: 'bash', sm: true, hl: [4, 7] })}
${race20()}
<p style="font-size:19px;margin:0;color:#404040">Both <b>409</b> and <b>422</b> are valid rejections — the grader checks <b>n201 == 1</b> <i>and</i> <b>open loans in DB == 1</b>.</p>`,
  },

  {
    t: 'Real grader output: starter (0/10) vs solution (10/10)',
    body: `
${term(`$ bash cham.sh <project-dir>      # solution (2 min 29 sec)
Mục 1: ĐẠT   — mvn verify: 17 test, 0 hỏng, 0 lỗi; test gọi /api/v1/loans: 1 tệp
Mục 2: ĐẠT   — ứng dụng lên; bảng equipment + loans: 2/2; lịch sử Flyway 6 dòng
Mục 3: ĐẠT   — quản lý 201 · sinh viên 403 · phòng không có 404 (cần 201 · 403 · 404)
Mục 4: ĐẠT   — HTTP 201 · dueAt 2026-12-04T08:00:00 · đang mượn: OSC-01
Mục 5: ĐẠT   — nhận: 422 EQUIPMENT_UNAVAILABLE (cần 422 EQUIPMENT_UNAVAILABLE)
Mục 6: ĐẠT   — mã trả về: 1 201, 3 409, 16 422 · phiếu đang mở của OSC-02 trong CSDL: 1
Mục 7: ĐẠT   — thiết bị thứ 2: 201 · thứ 3: 422 LOAN_LIMIT (cần 201 · 422 LOAN_LIMIT)
Mục 8: ĐẠT   — người khác 404 · chủ 200 · lần hai 409 · OSC-01 AVAILABLE
Mục 9: ĐẠT   — quá hạn: KIT-01,OSC-02 · sinh viên gọi: 403 (cần KIT-01,OSC-02 · 403)
Mục 10: ĐẠT  — thông báo LOAN_CREATED của an: 2 (cần 2: OSC-01, KIT-01)
Điểm: 10/10`, { sm: true, hl: [7, 12], title: 'cham.sh · Spring Boot 4.1.2 · PostgreSQL 16.16 · Testcontainers 2.0.5' })}
${bang(
  ['Version', 'mvn verify', 'Flyway tables', 'Item 6 (20 parallel)', 'Score'],
  [
    ['Starter (after 18.4)', '16 tests · 0 loan tests', '0/2 · 4 Flyway rows', '20×404 · open: ?', '<span class="do">0 / 10</span>'],
    ['Solution (2m 29s)', '17 tests · 1 loan test', '2/2 · 6 Flyway rows', '1×201, 3×409, 16×422 · open: 1', '<span class="xanh">10 / 10</span>'],
  ],
  { co: 18, crit: true, hl: [1] },
)}`,
  },

  {
    t: 'The 7/10 trap: check-then-insert without unique index',
    body: `
${term(`$ bash cham.sh <project-dir>      # solution WITHOUT partial unique index
Mục 1: TRƯỢT — mvn verify: 17 test, 1 hỏng, 0 lỗi; test gọi /api/v1/loans: 1 tệp
... (Mục 2, 3, 4, 5, 7, 8, 10: ĐẠT) ...
Mục 6: TRƯỢT — mã trả về: 6 201, 14 422 · phiếu đang mở của OSC-02 trong CSDL: 6
Mục 9: TRƯỢT — quá hạn: KIT-01,OSC-02,OSC-02,OSC-02,OSC-02,OSC-02,OSC-02 · sinh viên: 403
Điểm: 7/10`, { sm: true, hl: [2, 4, 5, 6], title: 'cham.sh · trap version (status check only)' })}
${raceTimeline()}
${box('One missing index broke 3 rubric items', `Item <b>6</b> created <b>6 open loans</b> for one oscilloscope; item <b>9</b> listed ${c('OSC-02')} six times; item <b>1</b> failed because the solution’s own concurrency test caught the race first.`, 'do2')}`,
  },

  {
    t: 'Solution (1/3): loan tables & partial unique index',
    body: `
${sql(`create table equipment (
  id bigint generated by default as identity primary key,
  code varchar(20) not null unique, name varchar(100) not null, lab_id bigint not null,
  status varchar(20) not null default 'AVAILABLE'
    check (status in ('AVAILABLE','ON_LOAN','MAINTENANCE','RETIRED')) );
create table loans (
  id bigint generated by default as identity primary key,
  equipment_id bigint not null references equipment, borrower_id bigint not null,
  borrowed_at timestamp not null, due_at timestamp not null, returned_at timestamp,
  version int not null default 0 );
create unique index loans_mot_phieu_mo on loans (equipment_id) where returned_at is null;
create index loans_borrower_mo on loans (borrower_id) where returned_at is null;`, { sm: true, hl: [11] })}
${partialIndexSvg()}`,
  },

  {
    t: 'Solution (2/3): borrowing with two concurrency guards',
    body: `
${java(`@Transactional
Phieu muon(NguoiDung u, String code, Integer days) {
  int d = days == null ? NGAY_MAC_DINH : days;
  if (d < 1 || d > NGAY_TOI_DA) throw LoiNghiepVu.quyTac("BAD_DAYS", "…");
  db.sql("select pg_advisory_xact_lock(?)").param(u.id()).query().listOfRows();
  Equipment e = eq.findByCode(code).orElseThrow(() -> LoiNghiepVu.khongThay("…"));
  if (!e.getStatus().equals("AVAILABLE")) throw LoiNghiepVu.quyTac("EQUIPMENT_UNAVAILABLE", "…");
  if (loans.countByBorrowerIdAndReturnedAtIsNull(u.id()) >= TOI_DA_DANG_MUON)
    throw LoiNghiepVu.quyTac("LOAN_LIMIT", "…");
  Loan l = loans.saveAndFlush(new Loan(e.getId(), u.id(), LocalDateTime.now(clock), d));
  e.setStatus("ON_LOAN");
  events.publishEvent(new LoanCreated(l.getId(), u.id(), e.getCode(), l.getDueAt()));
  return phieu(l, e);
}`, { sm: true, hl: [5, 10, 12] })}
${three(
  box('Line 5 · Advisory lock', `Serialises requests from the <b>same user</b> (${c('u.id()')}) until transaction commit.`, 'lam'),
  box('Line 10 · saveAndFlush', `Forces ${c('INSERT')} now so the partial unique index blocks 19 of 20 rivals.`, 'xanh'),
  box('Lines 10 &amp; 12 · Clock &amp; Event', `Uses injected ${c('clock')} for due date; emits ${c('LoanCreated')} to ${c('notification')}.`, ''),
)}`,
  },

  {
    t: 'Why two guards? Advisory lock vs partial unique index',
    body: `
${twoGuards()}
${box('Different invariants need different guards', `Locking on ${c('userId')} cannot stop 20 <i>different</i> students from racing for one oscilloscope; a unique index on ${c('equipment_id')} cannot count how many <i>different</i> items one student holds. You need <b>both</b>.`, 'xanh')}`,
  },

  {
    t: 'Solution (3/3): notification schema & event listener',
    body: `
${sql(`alter table notifications alter column booking_id drop not null;
alter table notifications add column loan_id bigint;
alter table notifications add constraint notifications_loan_mot_lan unique (loan_id, kind);
alter table notifications add constraint notifications_co_nguon
  check (booking_id is not null or loan_id is not null);`, { sm: true, hl: [1, 3] })}
${java(`@ApplicationModuleListener
void khiMuon(LoanCreated e) {
  int n = db.sql("insert into notifications (account_id, loan_id, kind, message) "
      + "values (?, ?, 'LOAN_CREATED', ?) on conflict do nothing")
    .params(e.borrowerId(), e.loanId(), "…").update();
  if (n == 1) log.info("[email giả] …", e.borrowerId(), e.equipmentCode(), e.dueAt());
}`, { sm: true, hl: [1, 4] })}
${two(
  box('Module schema ownership', `${c('notification')} migrates <b>its own table</b> in <b>its own folder</b> — ${c('loan')} never touches ${c('notifications')}.`, 'lam'),
  box('Idempotent listener', `${c('unique (loan_id, kind)')} +<br>${c('on conflict do nothing')} makes duplicate event delivery harmless.`, 'xanh'),
)}`,
  },

  {
    t: 'Traps that cost points (9/10 → 10/10)',
    body: `
${vsd(
  `<p style="margin:0;font-size:19px"><b>Run #1 scored 9/10</b> — item 10 got <b>500</b> on ${c('/notifications/mine')}:</p>
<p style="margin:8px 0 0;font-size:18px">${c('booking_id')} became nullable for loans, but the existing controller mapped it into primitive ${c('long bookingId')}.</p>`,
  `<p style="margin:0;font-size:19px"><b>Fix</b> — search every reader whenever you alter a column:</p>
<div style="font-family:Menlo,Consolas,monospace;font-size:16px;background:#fff;border:1px solid #b7dcc4;border-radius:6px;padding:6px 10px;margin-top:8px;color:#1f4e33;line-height:1.4">record Dong(<b>Long</b> bookingId, <b>Long</b> loanId,<br>&nbsp;&nbsp;String kind, String message,<br>&nbsp;&nbsp;OffsetDateTime createdAt) {}</div>`,
  '✗ Trap on run #1: primitive long',
  '✓ Boxed Long + grep all readers',
)}
${icards([
  [icAlert('#c0392b'), 'Catch-all + explicit 403', `Log full stack server-side and return ${c('500 INTERNAL')} as ProblemDetail. Add an explicit <b>403</b> handler so ${c('@PreAuthorize')} is not swallowed.`],
  [icFolder('#e08a1e'), 'Both Flyway properties', `Add ${c('db/migration/loan')} to <b>both</b> ${c('application.properties')} and ${c('application-dev.properties')} — dev overrides the list.`],
  [icLock('#336791'), 'Return ownership ⇒ 404', `Protect add-equipment &amp; overdue with ${c("hasRole('MANAGER')")}. For students, query by <span style="white-space:nowrap">${c('(id, borrower)')}</span> so others get <b>404</b>.`],
], 3, { fs: 18 })}`,
  },

  {
    t: 'Hacker corner: Flexcoin (2014) — 896 BTC race',
    body: `
${flexcoinSvg()}
${two(
  box('Same bug as the 7/10 exam trap', 'Flexcoin checked the balance, then updated it. Thousands of simultaneous transfers passed the check before any write committed — identical to 6 students holding one oscilloscope, with <b>real money</b>.', 'do2'),
  steps([
    'Put the invariant where concurrency cannot break it (<b>unique / exclusion constraint</b>)',
    `Or use atomic SQL<br>${c('UPDATE … WHERE balance >= amount')} or a row lock`,
    '<b>Attack your own API</b> with parallel requests before anyone else does',
  ]),
)}`,
  },

  {
    t: 'Mini exam drill: spot the bug before the grader does',
    giua: true,
    body: `
<p style="margin:0;font-size:22px">Pause and diagnose these three classic exam failures before reading the answers:</p>
${cards([
  ['A · Empty DB failure', `Your local ${c('dev')} run works, but the grader fails item 2 (${c('0/2')} tables created). What did you forget?`],
  ['B · Testing overdue', `How can your test and the grader verify ${c('GET /api/v1/loans/overdue')} in 1 second without waiting 5 real days?`],
  ['C · Postman lied', `Clicking Borrow twice in Postman returns <b>201</b> then <b>422</b>. Why can item 6 still fail with <b>6×201</b>?`],
], 3)}
${box('Answers', `<ul style="margin:4px 0 0;font-size:20px;gap:6px">
<li><b>A)</b> You added ${c('classpath:db/migration/loan')} only to ${c('application-dev.properties')} — the grader boots <b>without</b> the ${c('dev')} profile, so ${c('application.properties')} must list it too.</li>
<li><b>B)</b> Inject a ${c('Clock')} bean (set via ${c('LABFLOW_NOW')} in tests/grader) instead of calling system ${c('LocalDateTime.now()')}.</li>
<li><b>C)</b> Sequential clicks see committed state; 20 parallel requests all read ${c('AVAILABLE')} under Read Committed unless blocked by the <b>partial unique index</b>.</li>
</ul>`, 'xanh')}`,
  },

  {
    t: 'What the examiner will ask after the exam',
    giua: true,
    body: `
${icards([
  [icKey('#2f7d4f'), '1. Partial unique index vs Java if?', 'Two transactions cannot see each other’s uncommitted rows; only the DB sees all at commit. Partial index allows many returned loans, <b>one open loan</b>.'],
  [icLock('#336791'), '2. Why both advisory lock &amp; index?', 'Different invariants: advisory lock serialises <b>one user’s</b> requests (2-loan limit spans rows); unique index protects <b>one equipment</b> across all users.'],
  [icClock('#e08a1e'), '3. Test “overdue” in 1 second?', `Inject a ${c('Clock')} bean; tests and the grader shift it via ${c('LABFLOW_NOW')} instead of waiting three days.`],
  [icFolder('#b85a2b'), '4. Why notification owns its table?', `<b>Module ownership:</b> each module alters only its own schema (${c('notifications')}), in its own Flyway folder, reviewed by its owner.`],
], 2, { fs: 19 })}
${box('Post-exam defense tip', `Passing ${c('cham.sh')} is half the grade — practice answering each question in two crisp sentences: name <b>what breaks under concurrency or coupling</b>, then <b>which DB rule or module border stops it</b>.`, 'xanh')}`,
  },

  {
    t: 'Key terms & summary',
    body: `
${icards([
  [icKey('#2f7d4f'), 'Partial unique index', `Unique index restricted to rows matching a predicate (${c('where returned_at is null')}).`],
  [icList('#336791'), 'Rubric', 'Scoring grid stating each requirement, how the grader verifies it, and its point value.'],
  [icBolt('#c0392b'), 'Race condition', 'Outcome depends on the timing of concurrent operations (e.g. check-then-insert).'],
  [icAlert('#e08a1e'), 'Catch-all handler', `Logs full unexpected error server-side; returns one safe ${c('500 INTERNAL')} ProblemDetail.`],
], 2, { fs: 18 })}
<ul style="font-size:19px;gap:4px">
  <li><b>Full module:</b> own package, own Flyway folder, public event, rules, DB invariant, and concurrency test.</li>
  <li><b>Three graded runs:</b> starter <b>0/10</b> · solution <b>10/10</b> (2m 29s) · missing index <b>7/10</b> (6 loans on 1 oscilloscope).</li>
  <li><b>Column change rule:</b> making ${c('booking_id')} nullable broke a primitive ${c('long')} reader — always grep readers.</li>
  <li><b>Time is a dependency:</b> inject ${c('Clock')} (${c('LABFLOW_NOW')}) so overdue logic is testable without waiting.</li>
</ul>
${box('Go deeper', 'PostgreSQL 16 Partial Indexes &amp; Transaction Isolation · Spring Modulith Verification<br><b>cuongthai.com/courses/spring-boot</b>', 'lam')}`,
  },
]);
