/**
 * mgo-07-4 — MongoDB · Chapter 7 · Lesson 7.4 "Sharding: mongos, config servers, chunks and the balancer" (slide EN, kiểu FU).
 * Nguồn: ngu-canh/bai-web.html (MongoDB 8.0, chạy thật trên cụm Docker Compose sharded cluster).
 */
import {
  lamDeck, yml, term, runMongo, bang, two, cot, box, steps,
  icards, iconSvg, vsd, c, cap,
} from './_mgo-chung.mjs';

export const deck = {
  key: 'mgo-07-4',
  code: 'MGO 7.4',
  title: 'Sharding: mongos, config servers, chunks and the balancer',
  sub: 'Horizontal scaling · query routing · live balancing · bulk-insert trap',
};

/* SVG 1: Everyday analogy — city library with branches. */
const librarySvg = () => `<svg viewBox="0 0 1110 282" width="1110" height="282" font-family="Arial">
  <defs>
    <marker id="arG" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#2f7d4f"/></marker>
    <marker id="arR" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#c0392b"/></marker>
    <marker id="arO" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#e08a1e"/></marker>
    <marker id="arB" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#336791"/></marker>
  </defs>
  <!-- Left: two reader questions -->
  <rect x="6" y="18" width="224" height="92" rx="11" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="118" y="52" text-anchor="middle" font-size="18" font-weight="800" fill="#1f6b40">Title: “Dế Mèn”</text>
  <text x="118" y="78" text-anchor="middle" font-size="16" fill="#555">has first letter (D)</text>
  <text x="118" y="99" text-anchor="middle" font-size="16" font-weight="700" fill="#1f6b40">→ 1 branch</text>

  <rect x="6" y="156" width="224" height="96" rx="11" fill="#fdf0ee" stroke="#c0392b" stroke-width="2.5"/>
  <text x="118" y="190" text-anchor="middle" font-size="18" font-weight="800" fill="#a52a1d">Published in 2020</text>
  <text x="118" y="216" text-anchor="middle" font-size="16" fill="#555">no title letter</text>
  <text x="118" y="238" text-anchor="middle" font-size="16" font-weight="700" fill="#a52a1d">→ phone all branches</text>

  <!-- Arrows: questions -> help desk -->
  <line x1="232" y1="64" x2="296" y2="64" stroke="#2f7d4f" stroke-width="3" marker-end="url(#arG)"/>
  <line x1="232" y1="196" x2="296" y2="108" stroke="#c0392b" stroke-width="3" stroke-dasharray="6 4" marker-end="url(#arR)"/>

  <!-- Center: Help desk (mongos) + Catalogue card (config servers) -->
  <rect x="302" y="18" width="276" height="110" rx="12" fill="#fff7ef" stroke="#e08a1e" stroke-width="3"/>
  <text x="440" y="52" text-anchor="middle" font-size="21" font-weight="800" fill="#b85a2b">Help desk (mongos)</text>
  <text x="440" y="82" text-anchor="middle" font-size="16" fill="#555">routes each request</text>
  <text x="440" y="106" text-anchor="middle" font-size="16" fill="#555">merges branch answers</text>

  <line x1="440" y1="128" x2="440" y2="164" stroke="#336791" stroke-width="2.5" stroke-dasharray="5 4" marker-end="url(#arB)"/>

  <rect x="302" y="170" width="276" height="98" rx="12" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <text x="440" y="202" text-anchor="middle" font-size="19" font-weight="800" fill="#245077">Catalogue (config svrs)</text>
  <text x="440" y="230" text-anchor="middle" font-size="16" font-family="Menlo,monospace" fill="#262626">A–H→B1 · I–P→B2 · Q–Z→B3</text>
  <text x="440" y="254" text-anchor="middle" font-size="16" fill="#555">which letters live where</text>

  <!-- Routing arrows: help desk -> branches -->
  <line x1="578" y1="46" x2="668" y2="46" stroke="#2f7d4f" stroke-width="3.5" marker-end="url(#arG)"/>
  <text x="623" y="36" text-anchor="middle" font-size="16" font-weight="700" fill="#1f6b40">1 hit</text>
  <line x1="578" y1="84" x2="668" y2="62" stroke="#c0392b" stroke-width="2.5" stroke-dasharray="6 4" marker-end="url(#arR)"/>
  <line x1="578" y1="96" x2="668" y2="138" stroke="#c0392b" stroke-width="2.5" stroke-dasharray="6 4" marker-end="url(#arR)"/>
  <line x1="578" y1="108" x2="668" y2="224" stroke="#c0392b" stroke-width="2.5" stroke-dasharray="6 4" marker-end="url(#arR)"/>
  <text x="600" y="196" text-anchor="middle" font-size="16" font-weight="700" fill="#a52a1d">all 3</text>

  <!-- Branches (shards) -->
  <rect x="674" y="16" width="214" height="68" rx="10" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <text x="781" y="46" text-anchor="middle" font-size="19" font-weight="800" fill="#245077">Branch 1 (sh1)</text>
  <text x="781" y="70" text-anchor="middle" font-size="16" fill="#555">Titles A – H</text>

  <rect x="674" y="104" width="214" height="68" rx="10" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <text x="781" y="134" text-anchor="middle" font-size="19" font-weight="800" fill="#245077">Branch 2 (sh2)</text>
  <text x="781" y="158" text-anchor="middle" font-size="16" fill="#555">Titles I – P</text>

  <rect x="674" y="192" width="214" height="68" rx="10" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <text x="781" y="222" text-anchor="middle" font-size="19" font-weight="800" fill="#245077">Branch 3 (sh3)</text>
  <text x="781" y="246" text-anchor="middle" font-size="16" fill="#555">Titles Q – Z</text>

  <!-- Balancer trolley -> Branch 4 -->
  <line x1="888" y1="50" x2="946" y2="50" stroke="#e08a1e" stroke-width="3.5" marker-end="url(#arO)"/>
  <rect x="952" y="16" width="152" height="108" rx="10" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5" stroke-dasharray="7 4"/>
  <text x="1028" y="48" text-anchor="middle" font-size="19" font-weight="800" fill="#1f6b40">Branch 4</text>
  <text x="1028" y="74" text-anchor="middle" font-size="16" fill="#555">new shard</text>
  <text x="1028" y="100" text-anchor="middle" font-size="16" font-weight="700" fill="#1f6b40">still open!</text>

  <rect x="932" y="146" width="172" height="114" rx="10" fill="#fff7ef" stroke="#e08a1e" stroke-width="2"/>
  <text x="1018" y="176" text-anchor="middle" font-size="17" font-weight="800" fill="#b85a2b">Balancer</text>
  <text x="1018" y="202" text-anchor="middle" font-size="16" fill="#555">wheels a shelf</text>
  <text x="1018" y="224" text-anchor="middle" font-size="16" fill="#555">to Branch 4 &amp;</text>
  <text x="1018" y="246" text-anchor="middle" font-size="16" fill="#555">updates card</text>
</svg>`;

/* SVG 2: Sharded cluster architecture — mongos consults config servers on the side & routes directly to shards. */
const clusterArchSvg = () => `<svg viewBox="0 0 1110 340" width="1110" height="340" font-family="Arial">
  <defs>
    <marker id="arD" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#404040"/></marker>
    <marker id="arB2" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#336791"/></marker>
    <marker id="arB2s" viewBox="0 0 10 10" refX="1" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M10,0 L0,5 L10,10 z" fill="#336791"/></marker>
    <marker id="arG5" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#2f7d4f"/></marker>
  </defs>
  <!-- Application -->
  <rect x="145" y="8" width="400" height="62" rx="11" fill="#f5f5f5" stroke="#404040" stroke-width="2.5"/>
  <text x="345" y="34" text-anchor="middle" font-size="20" font-weight="800" fill="#262626">Application (driver / mongosh)</text>
  <text x="345" y="57" text-anchor="middle" font-size="16" fill="#555">connects to mongos only — never a shard</text>

  <!-- App -> mongos -->
  <line x1="345" y1="70" x2="345" y2="112" stroke="#404040" stroke-width="3" marker-end="url(#arD)"/>
  <text x="362" y="97" font-size="16" font-weight="700" fill="#404040">queries &amp; writes</text>

  <!-- mongos -->
  <rect x="130" y="118" width="430" height="78" rx="12" fill="#fff7ef" stroke="#e08a1e" stroke-width="3"/>
  <text x="345" y="149" text-anchor="middle" font-size="22" font-weight="800" fill="#b85a2b">mongos (router)</text>
  <text x="345" y="177" text-anchor="middle" font-size="16" fill="#555">stateless · caches routing map · merges results</text>

  <!-- mongos <-> Config servers (side control plane) -->
  <line x1="566" y1="157" x2="718" y2="157" stroke="#336791" stroke-width="2.5" stroke-dasharray="6 4" marker-start="url(#arB2s)" marker-end="url(#arB2)"/>
  <text x="642" y="143" text-anchor="middle" font-size="16" font-weight="700" fill="#245077">fetches map</text>
  <text x="642" y="179" text-anchor="middle" font-size="16" fill="#555">(metadata)</text>

  <!-- Config servers -->
  <rect x="724" y="110" width="374" height="94" rx="12" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <text x="911" y="140" text-anchor="middle" font-size="20" font-weight="800" fill="#245077">Config servers (replica set)</text>
  <text x="911" y="166" text-anchor="middle" font-size="16" fill="#404040">maps shard-key ranges → owning shards</text>
  <text x="911" y="190" text-anchor="middle" font-size="16" fill="#555">metadata only — not in the data path</text>

  <!-- mongos -> Shards direct data path -->
  <line x1="345" y1="196" x2="345" y2="224" stroke="#2f7d4f" stroke-width="3"/>
  <text x="362" y="216" font-size="16" font-weight="700" fill="#1f6b40">routes ops directly (1 shard or all)</text>
  <line x1="182" y1="224" x2="928" y2="224" stroke="#2f7d4f" stroke-width="3"/>
  <line x1="182" y1="224" x2="182" y2="248" stroke="#2f7d4f" stroke-width="3" marker-end="url(#arG5)"/>
  <line x1="555" y1="224" x2="555" y2="248" stroke="#2f7d4f" stroke-width="3" marker-end="url(#arG5)"/>
  <line x1="928" y1="224" x2="928" y2="248" stroke="#2f7d4f" stroke-width="3" marker-end="url(#arG5)"/>

  <!-- Shards -->
  <rect x="12" y="254" width="340" height="78" rx="11" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="182" y="286" text-anchor="middle" font-size="20" font-weight="800" fill="#1f6b40">Shard sh1 (replica set)</text>
  <text x="182" y="314" text-anchor="middle" font-size="16" fill="#555">stores &amp; writes part of data</text>

  <rect x="385" y="254" width="340" height="78" rx="11" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="555" y="286" text-anchor="middle" font-size="20" font-weight="800" fill="#1f6b40">Shard sh2 (replica set)</text>
  <text x="555" y="314" text-anchor="middle" font-size="16" fill="#555">stores &amp; writes part of data</text>

  <rect x="758" y="254" width="340" height="78" rx="11" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="928" y="286" text-anchor="middle" font-size="20" font-weight="800" fill="#1f6b40">Shard sh3 … (replica set)</text>
  <text x="928" y="314" text-anchor="middle" font-size="16" fill="#555">added live as data or writes grow</text>
</svg>`;

/* SVG 3: Proportional timing bars for 10,000-order insertMany benchmark. */
const insertBarsSvg = () => `<svg viewBox="0 0 1110 114" width="1110" height="114" font-family="Arial">
  <text x="0" y="26" font-size="17" font-weight="700" fill="#a52a1d">ordered: true (sharded)</text>
  <rect x="255" y="8" width="680" height="24" rx="5" fill="#c0392b"/>
  <text x="948" y="26" font-size="18" font-weight="800" fill="#a52a1d">15,330 ms</text>

  <text x="0" y="63" font-size="17" font-weight="700" fill="#1f6b40">ordered: false (sharded)</text>
  <rect x="255" y="45" width="8" height="24" rx="3" fill="#2f7d4f"/>
  <text x="276" y="63" font-size="18" font-weight="800" fill="#1f6b40">106 ms  (≈ 145× faster)</text>

  <text x="0" y="100" font-size="17" font-weight="700" fill="#245077">ordered: true (unsharded)</text>
  <rect x="255" y="82" width="8" height="24" rx="3" fill="#336791"/>
  <text x="276" y="100" font-size="18" font-weight="700" fill="#245077">105 ms  (baseline)</text>
</svg>`;

/* SVG 4: Why ordered:true slices a hashed batch into thousands of round trips. */
const orderedWhySvg = () => `<svg viewBox="0 0 1110 268" width="1110" height="268" font-family="Arial">
  <defs>
    <marker id="arR2" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#c0392b"/></marker>
    <marker id="arG2" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#2f7d4f"/></marker>
  </defs>
  <!-- Left: ordered: true -->
  <rect x="4" y="6" width="534" height="256" rx="12" fill="#fdf0ee" stroke="#c0392b" stroke-width="2.5"/>
  <text x="271" y="34" text-anchor="middle" font-size="20" font-weight="800" fill="#a52a1d">ordered: true — sequential tiny runs</text>
  <rect x="26" y="48" width="86" height="38" rx="7" fill="#fff" stroke="#336791" stroke-width="2"/>
  <text x="69" y="73" text-anchor="middle" font-size="16" font-weight="700" fill="#245077">#1→sh1</text>
  <rect x="124" y="48" width="86" height="38" rx="7" fill="#fff" stroke="#e08a1e" stroke-width="2"/>
  <text x="167" y="73" text-anchor="middle" font-size="16" font-weight="700" fill="#b85a2b">#2→sh2</text>
  <rect x="222" y="48" width="86" height="38" rx="7" fill="#fff" stroke="#336791" stroke-width="2"/>
  <text x="265" y="73" text-anchor="middle" font-size="16" font-weight="700" fill="#245077">#3→sh1</text>
  <rect x="320" y="48" width="86" height="38" rx="7" fill="#fff" stroke="#e08a1e" stroke-width="2"/>
  <text x="363" y="73" text-anchor="middle" font-size="16" font-weight="700" fill="#b85a2b">#4→sh2</text>
  <rect x="418" y="48" width="96" height="38" rx="7" fill="#fff" stroke="#999" stroke-width="2" stroke-dasharray="4 3"/>
  <text x="466" y="73" text-anchor="middle" font-size="16" fill="#555">… 10,000</text>

  <line x1="69" y1="86" x2="110" y2="164" stroke="#c0392b" stroke-width="2.5" marker-end="url(#arR2)"/>
  <line x1="167" y1="86" x2="352" y2="164" stroke="#c0392b" stroke-width="2.5" marker-end="url(#arR2)"/>
  <line x1="265" y1="86" x2="168" y2="164" stroke="#c0392b" stroke-width="2.5" stroke-dasharray="5 4" marker-end="url(#arR2)"/>
  <line x1="363" y1="86" x2="410" y2="164" stroke="#c0392b" stroke-width="2.5" stroke-dasharray="5 4" marker-end="url(#arR2)"/>
  <rect x="128" y="111" width="286" height="28" rx="14" fill="#fff" stroke="#e3a59c" stroke-width="1.5"/>
  <text x="271" y="131" text-anchor="middle" font-size="16" font-weight="800" fill="#a52a1d">send → wait → send → wait …</text>

  <rect x="60" y="170" width="160" height="44" rx="8" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <text x="140" y="198" text-anchor="middle" font-size="18" font-weight="800" fill="#245077">Shard sh1</text>
  <rect x="310" y="170" width="160" height="44" rx="8" fill="#fff7ef" stroke="#e08a1e" stroke-width="2.5"/>
  <text x="390" y="198" text-anchor="middle" font-size="18" font-weight="800" fill="#b85a2b">Shard sh2</text>

  <text x="271" y="246" text-anchor="middle" font-size="16" font-weight="700" fill="#a52a1d">Thousands of round trips + majority writes (15.3 s)</text>

  <!-- Right: ordered: false -->
  <rect x="572" y="6" width="534" height="256" rx="12" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="839" y="34" text-anchor="middle" font-size="20" font-weight="800" fill="#1f6b40">ordered: false — grouped per shard</text>

  <rect x="602" y="48" width="210" height="44" rx="8" fill="#fff" stroke="#336791" stroke-width="2"/>
  <text x="707" y="76" text-anchor="middle" font-size="17" font-weight="700" fill="#245077">[#1, #3, #5, …]</text>
  <rect x="866" y="48" width="210" height="44" rx="8" fill="#fff" stroke="#e08a1e" stroke-width="2"/>
  <text x="971" y="76" text-anchor="middle" font-size="17" font-weight="700" fill="#b85a2b">[#2, #4, #6, …]</text>

  <line x1="707" y1="92" x2="707" y2="164" stroke="#2f7d4f" stroke-width="4" marker-end="url(#arG2)"/>
  <line x1="971" y1="92" x2="971" y2="164" stroke="#2f7d4f" stroke-width="4" marker-end="url(#arG2)"/>
  <text x="839" y="135" text-anchor="middle" font-size="16" font-weight="800" fill="#1f6b40">in parallel</text>

  <rect x="627" y="170" width="160" height="44" rx="8" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <text x="707" y="198" text-anchor="middle" font-size="18" font-weight="800" fill="#245077">Shard sh1</text>
  <rect x="891" y="170" width="160" height="44" rx="8" fill="#fff7ef" stroke="#e08a1e" stroke-width="2.5"/>
  <text x="971" y="198" text-anchor="middle" font-size="18" font-weight="800" fill="#b85a2b">Shard sh2</text>

  <text x="839" y="246" text-anchor="middle" font-size="17" font-weight="700" fill="#1f6b40">Few large batches, one trip per shard → 106 ms</text>
</svg>`;

/* SVG 5: Targeted query (SINGLE_SHARD) vs scatter-gather (SHARD_MERGE). */
const routingSvg = () => `<svg viewBox="0 0 1110 294" width="1110" height="294" font-family="Arial">
  <defs>
    <marker id="arG3" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#2f7d4f"/></marker>
    <marker id="arR3" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#c0392b"/></marker>
  </defs>
  <!-- Left: Targeted -->
  <rect x="4" y="6" width="534" height="282" rx="12" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="271" y="36" text-anchor="middle" font-size="21" font-weight="800" fill="#1f6b40">Targeted — SINGLE_SHARD</text>

  <rect x="86" y="50" width="370" height="38" rx="8" fill="#1e1e1e"/>
  <text x="271" y="75" text-anchor="middle" font-size="17" font-family="Menlo,monospace" fill="#dcdcaa">find({ khachId: 42 })</text>

  <line x1="271" y1="88" x2="271" y2="112" stroke="#2f7d4f" stroke-width="3" marker-end="url(#arG3)"/>

  <rect x="121" y="118" width="300" height="46" rx="9" fill="#fff7ef" stroke="#e08a1e" stroke-width="2.5"/>
  <text x="271" y="147" text-anchor="middle" font-size="18" font-weight="800" fill="#b85a2b">mongos · hash(42) → sh2</text>

  <line x1="315" y1="164" x2="375" y2="206" stroke="#2f7d4f" stroke-width="4" marker-end="url(#arG3)"/>

  <rect x="46" y="212" width="190" height="60" rx="9" fill="#fff" stroke="#999" stroke-width="2" stroke-dasharray="5 4" opacity=".5"/>
  <text x="141" y="239" text-anchor="middle" font-size="18" font-weight="700" fill="#666">sh1</text>
  <text x="141" y="261" text-anchor="middle" font-size="16" fill="#777">untouched</text>

  <rect x="296" y="212" width="190" height="60" rx="9" fill="#fff" stroke="#2f7d4f" stroke-width="3"/>
  <text x="391" y="239" text-anchor="middle" font-size="18" font-weight="800" fill="#1f6b40">sh2</text>
  <text x="391" y="261" text-anchor="middle" font-size="16" font-weight="700" fill="#1f6b40">1 shard hit</text>

  <!-- Right: Scatter-gather -->
  <rect x="572" y="6" width="534" height="282" rx="12" fill="#fdf0ee" stroke="#c0392b" stroke-width="2.5"/>
  <text x="839" y="36" text-anchor="middle" font-size="21" font-weight="800" fill="#a52a1d">Scatter-gather — SHARD_MERGE</text>

  <rect x="654" y="50" width="370" height="38" rx="8" fill="#1e1e1e"/>
  <text x="839" y="75" text-anchor="middle" font-size="17" font-family="Menlo,monospace" fill="#ce9178">find({ vung: 'HN' })</text>

  <line x1="839" y1="88" x2="839" y2="112" stroke="#c0392b" stroke-width="3" marker-end="url(#arR3)"/>

  <rect x="684" y="118" width="310" height="46" rx="9" fill="#fff7ef" stroke="#e08a1e" stroke-width="2.5"/>
  <text x="839" y="147" text-anchor="middle" font-size="18" font-weight="800" fill="#b85a2b">mongos · broadcast + merge</text>

  <line x1="765" y1="164" x2="676" y2="206" stroke="#c0392b" stroke-width="3" marker-end="url(#arR3)"/>
  <line x1="839" y1="164" x2="839" y2="206" stroke="#c0392b" stroke-width="3" marker-end="url(#arR3)"/>
  <line x1="913" y1="164" x2="1002" y2="206" stroke="#c0392b" stroke-width="3" stroke-dasharray="6 4" marker-end="url(#arR3)"/>

  <rect x="596" y="212" width="150" height="60" rx="9" fill="#fff" stroke="#c0392b" stroke-width="2.5"/>
  <text x="671" y="239" text-anchor="middle" font-size="18" font-weight="800" fill="#a52a1d">sh1</text>
  <text x="671" y="261" text-anchor="middle" font-size="16" fill="#555">105,307 docs</text>

  <rect x="764" y="212" width="150" height="60" rx="9" fill="#fff" stroke="#c0392b" stroke-width="2.5"/>
  <text x="839" y="239" text-anchor="middle" font-size="18" font-weight="800" fill="#a52a1d">sh2</text>
  <text x="839" y="261" text-anchor="middle" font-size="16" fill="#555">94,693 docs</text>

  <rect x="932" y="212" width="150" height="60" rx="9" fill="#fff" stroke="#c0392b" stroke-width="2.5" stroke-dasharray="6 4"/>
  <text x="1007" y="239" text-anchor="middle" font-size="18" font-weight="800" fill="#a52a1d">… sh50</text>
  <text x="1007" y="261" text-anchor="middle" font-size="16" fill="#a52a1d">slowest wins</text>
</svg>`;

/* SVG 6: Real 3-shard live balancer progression (shop.don_hash, 200,000 docs). */
const balancer3ShardsSvg = () => {
  const rows = [
    ['08:58:41', 105307, 94693, 0],
    ['08:58:51', 88376, 83410, 28214],
    ['08:59:01', 77614, 77759, 44627],
    ['08:59:11', 71953, 72112, 55935],
  ];
  const x0 = 112, W = 880, total = 200000;
  let body = '';
  rows.forEach(([ts, a, b, d], i) => {
    const y = 44 + i * 44;
    const wa = Math.round((a / total) * W);
    const wb = Math.round((b / total) * W);
    const wd = W - wa - wb;
    body += `<text x="0" y="${y + 23}" font-size="17" font-family="Menlo,monospace" font-weight="700" fill="#404040">${ts}</text>`;
    body += `<rect x="${x0}" y="${y}" width="${wa}" height="32" rx="4" fill="#336791"/>`;
    body += `<text x="${x0 + wa / 2}" y="${y + 22}" text-anchor="middle" font-size="16" font-weight="700" fill="#fff">${a.toLocaleString('en-US')}</text>`;
    body += `<rect x="${x0 + wa}" y="${y}" width="${wb}" height="32" rx="4" fill="#e08a1e"/>`;
    body += `<text x="${x0 + wa + wb / 2}" y="${y + 22}" text-anchor="middle" font-size="16" font-weight="700" fill="#fff">${b.toLocaleString('en-US')}</text>`;
    if (d > 0) {
      body += `<rect x="${x0 + wa + wb}" y="${y}" width="${wd}" height="32" rx="4" fill="#2f7d4f"/>`;
      body += `<text x="${x0 + wa + wb + wd / 2}" y="${y + 22}" text-anchor="middle" font-size="16" font-weight="700" fill="#fff">${d.toLocaleString('en-US')}</text>`;
    }
    body += `<text x="${x0 + W + 14}" y="${y + 22}" font-size="17" font-weight="800" fill="#1f6b40">200,000</text>`;
  });
  return `<svg viewBox="0 0 1110 242" width="1110" height="242" font-family="Arial">
    <rect x="112" y="8" width="18" height="18" rx="3" fill="#336791"/><text x="138" y="23" font-size="17" font-weight="700" fill="#245077">sh1</text>
    <rect x="202" y="8" width="18" height="18" rx="3" fill="#e08a1e"/><text x="228" y="23" font-size="17" font-weight="700" fill="#b85a2b">sh2</text>
    <rect x="292" y="8" width="18" height="18" rx="3" fill="#2f7d4f"/><text x="318" y="23" font-size="17" font-weight="700" fill="#1f6b40">sh3 (added live)</text>
    <text x="1104" y="23" text-anchor="end" font-size="17" font-weight="700" fill="#1f6b40">countDocuments() via mongos</text>
    ${body}
    <text x="112" y="234" font-size="16" fill="#555">Range-sharded don_ngay balanced in ~30 s too: sh1=69,682 · sh2=73,658 · sh3=56,660 (stable from 08:59:11).</text>
  </svg>`;
};

/* SVG 7: Bypassing mongos directly to a shard vs routing through mongos. */
const directShardSvg = () => `<svg viewBox="0 0 1110 226" width="1110" height="226" font-family="Arial">
  <defs>
    <marker id="arR4" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#c0392b"/></marker>
    <marker id="arG4" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#2f7d4f"/></marker>
  </defs>
  <!-- Left: Wrong direct connection -->
  <rect x="4" y="6" width="534" height="214" rx="12" fill="#fdf0ee" stroke="#c0392b" stroke-width="2.5"/>
  <text x="271" y="34" text-anchor="middle" font-size="19" font-weight="800" fill="#a52a1d">✗ App connects directly to sh1</text>

  <rect x="26" y="88" width="108" height="54" rx="9" fill="#fff" stroke="#404040" stroke-width="2"/>
  <text x="80" y="121" text-anchor="middle" font-size="18" font-weight="800" fill="#262626">App</text>

  <line x1="134" y1="115" x2="210" y2="115" stroke="#c0392b" stroke-width="3.5" marker-end="url(#arR4)"/>
  <text x="172" y="102" text-anchor="middle" font-size="16" font-weight="700" fill="#a52a1d">bypass</text>

  <rect x="216" y="48" width="302" height="154" rx="10" fill="#fff" stroke="#c0392b" stroke-width="2.5"/>
  <text x="367" y="76" text-anchor="middle" font-size="18" font-weight="800" fill="#245077">Shard sh1 (partial data)</text>
  <rect x="234" y="90" width="266" height="32" rx="6" fill="#fff3c4" stroke="#e08a1e" stroke-width="1.5"/>
  <text x="367" y="112" text-anchor="middle" font-size="16" font-weight="700" fill="#9a4a12">+ orphan copies in flight</text>
  <text x="367" y="150" text-anchor="middle" font-size="16" fill="#a52a1d">Reads → wrong counts (partial)</text>
  <text x="367" y="176" text-anchor="middle" font-size="16" fill="#a52a1d">Writes → skip routing table</text>

  <!-- Right: Correct via mongos -->
  <rect x="572" y="6" width="534" height="214" rx="12" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="839" y="34" text-anchor="middle" font-size="19" font-weight="800" fill="#1f6b40">✓ App connects ONLY to mongos</text>

  <rect x="594" y="88" width="102" height="54" rx="9" fill="#fff" stroke="#404040" stroke-width="2"/>
  <text x="645" y="121" text-anchor="middle" font-size="18" font-weight="800" fill="#262626">App</text>

  <line x1="696" y1="115" x2="748" y2="115" stroke="#2f7d4f" stroke-width="3.5" marker-end="url(#arG4)"/>

  <rect x="754" y="78" width="144" height="74" rx="10" fill="#fff7ef" stroke="#e08a1e" stroke-width="3"/>
  <text x="826" y="110" text-anchor="middle" font-size="19" font-weight="800" fill="#b85a2b">mongos</text>
  <text x="826" y="136" text-anchor="middle" font-size="16" fill="#555">routing map</text>

  <line x1="898" y1="98" x2="962" y2="72" stroke="#2f7d4f" stroke-width="2.5" marker-end="url(#arG4)"/>
  <line x1="898" y1="115" x2="962" y2="115" stroke="#2f7d4f" stroke-width="2.5" marker-end="url(#arG4)"/>
  <line x1="898" y1="132" x2="962" y2="158" stroke="#2f7d4f" stroke-width="2.5" marker-end="url(#arG4)"/>

  <rect x="968" y="50" width="118" height="38" rx="7" fill="#eef4fa" stroke="#336791" stroke-width="2"/>
  <text x="1027" y="75" text-anchor="middle" font-size="17" font-weight="700" fill="#245077">sh1</text>
  <rect x="968" y="96" width="118" height="38" rx="7" fill="#eef4fa" stroke="#336791" stroke-width="2"/>
  <text x="1027" y="121" text-anchor="middle" font-size="17" font-weight="700" fill="#245077">sh2</text>
  <rect x="968" y="142" width="118" height="38" rx="7" fill="#eef4fa" stroke="#336791" stroke-width="2"/>
  <text x="1027" y="167" text-anchor="middle" font-size="17" font-weight="700" fill="#245077">sh3</text>

  <text x="839" y="206" text-anchor="middle" font-size="16" font-weight="700" fill="#1f6b40">Orphans filtered · exact 200,000 · safe writes</text>
</svg>`;

/* SVG 8: Real incident — Foursquare, October 2010 (66 GB RAM ceiling & 4 KB page fragmentation). */
const foursquareSvg = () => `<svg viewBox="0 0 1110 246" width="1110" height="246" font-family="Arial">
  <defs>
    <marker id="arO2" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#b85a2b"/></marker>
  </defs>
  <!-- Left: 2 EC2 shards vs 66 GB RAM ceiling -->
  <rect x="4" y="6" width="436" height="234" rx="12" fill="#fffaf5" stroke="#e3c9ae" stroke-width="2"/>
  <line x1="28" y1="204" x2="416" y2="204" stroke="#404040" stroke-width="2.5"/>
  <!-- 66 GB RAM limit line at y=58 (scale: 146px = 66GB => 2.21px/GB) -->
  <line x1="28" y1="58" x2="416" y2="58" stroke="#c0392b" stroke-width="2.5" stroke-dasharray="7 5"/>
  <text x="414" y="48" text-anchor="end" font-size="16" font-weight="800" fill="#c0392b">66 GB EC2 RAM limit</text>

  <!-- Shard 1: 67 GB (148px tall -> y=56, crosses ceiling!) -->
  <rect x="74" y="50" width="112" height="154" rx="5" fill="#c0392b"/>
  <text x="130" y="42" text-anchor="middle" font-size="18" font-weight="800" fill="#a52a1d">67 GB</text>
  <text x="130" y="138" text-anchor="middle" font-size="16" font-weight="700" fill="#fff">hits disk!</text>
  <text x="130" y="228" text-anchor="middle" font-size="17" font-weight="700" fill="#404040">Shard 1</text>

  <!-- Shard 2: 50 GB (111px tall -> y=93) -->
  <rect x="248" y="93" width="112" height="111" rx="5" fill="#2f7d4f"/>
  <text x="304" y="84" text-anchor="middle" font-size="18" font-weight="800" fill="#1f6b40">50 GB</text>
  <text x="304" y="156" text-anchor="middle" font-size="16" font-weight="700" fill="#fff">in RAM</text>
  <text x="304" y="228" text-anchor="middle" font-size="17" font-weight="700" fill="#404040">Shard 2</text>

  <!-- Right: 4-step failure chain -->
  <rect x="468" y="10" width="296" height="96" rx="10" fill="#fdf0ee" stroke="#c0392b" stroke-width="2.5"/>
  <text x="616" y="38" text-anchor="middle" font-size="18" font-weight="800" fill="#a52a1d">1. Monday morning</text>
  <text x="616" y="64" text-anchor="middle" font-size="16" fill="#404040">Shard 1 passes 66 GB RAM</text>
  <text x="616" y="88" text-anchor="middle" font-size="16" fill="#a52a1d">disk I/O backlog → outage</text>

  <line x1="764" y1="58" x2="804" y2="58" stroke="#b85a2b" stroke-width="3" marker-end="url(#arO2)"/>

  <rect x="810" y="10" width="296" height="96" rx="10" fill="#fff7ef" stroke="#e08a1e" stroke-width="2.5"/>
  <text x="958" y="38" text-anchor="middle" font-size="18" font-weight="800" fill="#b85a2b">2. Add 3rd shard</text>
  <text x="958" y="64" text-anchor="middle" font-size="16" fill="#404040">Start migrating 5% of docs</text>
  <text x="958" y="88" text-anchor="middle" font-size="16" fill="#555">hoping to drop below RAM</text>

  <path d="M958,106 L958,122 L616,122 L616,134" fill="none" stroke="#b85a2b" stroke-width="2.5" marker-end="url(#arO2)"/>

  <rect x="468" y="140" width="296" height="96" rx="10" fill="#fff7ef" stroke="#e08a1e" stroke-width="2.5"/>
  <text x="616" y="168" text-anchor="middle" font-size="18" font-weight="800" fill="#b85a2b">3. Memory not freed</text>
  <text x="616" y="194" text-anchor="middle" font-size="16" fill="#404040">~300 B check-ins in 4 KB pages</text>
  <text x="616" y="218" text-anchor="middle" font-size="16" fill="#555">pages only grew sparser</text>

  <line x1="764" y1="188" x2="804" y2="188" stroke="#b85a2b" stroke-width="3" marker-end="url(#arO2)"/>

  <rect x="810" y="140" width="296" height="96" rx="10" fill="#fdf0ee" stroke="#c0392b" stroke-width="2.5"/>
  <text x="958" y="168" text-anchor="middle" font-size="18" font-weight="800" fill="#a52a1d">4. Tuesday outage</text>
  <text x="958" y="194" text-anchor="middle" font-size="16" fill="#404040">Offline repairDatabase()</text>
  <text x="958" y="218" text-anchor="middle" font-size="16" font-weight="700" fill="#a52a1d">~4 hours of downtime</text>
</svg>`;

/* Minimal line icons for icards. */
const icoIndex = iconSvg('<circle cx="11" cy="11" r="7"/><path d="M21 21l-4.35-4.35"/>', '#2f7d4f', 36);
const icoSchema = iconSvg('<rect x="3" y="4" width="18" height="6" rx="2"/><rect x="3" y="14" width="18" height="6" rx="2"/>', '#2f7d4f', 36);
const icoArchive = iconSvg('<path d="M3 6h18v4H3zM5 10v10h14V10M10 14h4"/>', '#2f7d4f', 36);
const icoScaleUp = iconSvg('<path d="M12 19V5M5 12l7-7 7 7"/>', '#2f7d4f', 36);
const icoRam = iconSvg('<rect x="4" y="6" width="16" height="12" rx="2"/><path d="M8 6V3M12 6V3M16 6V3M8 18v3M12 18v3M16 18v3"/>', '#b85a2b', 36);
const icoWrite = iconSvg('<path d="M13 2L3 14h9l-1 8 10-12h-9l1-8z"/>', '#b85a2b', 36);
const icoDisk = iconSvg('<ellipse cx="12" cy="5" rx="8" ry="3"/><path d="M4 5v14c0 1.66 3.58 3 8 3s8-1.34 8-3V5M4 12c0 1.66 3.58 3 8 3s8-1.34 8-3"/>', '#b85a2b', 36);
const icoGlobe = iconSvg('<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3a14 14 0 0 1 0 18M12 3a14 14 0 0 0 0 18"/>', '#b85a2b', 36);
const icoSlow = iconSvg('<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>', '#c0392b', 36);
const icoBill = iconSvg('<path d="M12 2v20M17 6H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6"/>', '#c0392b', 36);
const icoBrain = iconSvg('<circle cx="12" cy="12" r="9"/><path d="M9 10h.01M15 10h.01M9 15c1.5-1 4.5-1 6 0"/>', '#c0392b', 36);

export const slides = lamDeck({ chuong: 'Chapter 7 — Replica sets and sharding', bai: '7.4' }, [
  /* 1. Cover */
  {
    cover: true,
    t: 'Sharding: mongos, config<br>servers, chunks &amp; balancer',
    sub: 'Splitting a collection across replica sets —<br>query routing, live balancing, and the bulk-insert trap.',
  },

  /* 2. Learning goals + Replica set vs Sharding */
  {
    t: 'What you will get from this lesson',
    giua: true,
    body: `
<ul style="font-size:22px">
<li>How <b>mongos</b>, <b>config servers</b>, <b>shards</b>, <b>ranges (chunks)</b> and the <b>balancer</b> work together</li>
<li>When sharding is actually justified — and the cheaper fixes to try first</li>
<li>Why default <b>ordered <code class="i">insertMany</code></b> is <b>100× slower</b> on a sharded collection</li>
<li><b>Targeted</b> (<code class="i">SINGLE_SHARD</code>) vs <b>scatter-gather</b> (<code class="i">SHARD_MERGE</code>) via real <code class="i">explain()</code></li>
<li>Watching the balancer move 200,000 orders live — plus the <b>Foursquare 2010</b> outage</li>
</ul>
${bang(
  ['Architecture', 'What each node holds', 'Writes go to', 'Main problem solved'],
  [
    ['Replica set (7.1–7.3)', 'Full copy of all data', '1 primary only', 'High availability &amp; failover'],
    ['Sharded cluster (7.4)', 'Only part of the collection', 'N shard primaries', 'Horizontal storage &amp; write scale'],
  ],
  { co: 19, crit: true },
)}
${box('Hands-on numbers', 'Every benchmark, <code class="i">explain()</code> plan and balancer log in this deck comes from a real 200,000-order MongoDB 8.0 cluster.', 'lam')}`,
  },

  /* 3. Everyday analogy FIRST */
  {
    t: 'Everyday picture: a library with branches',
    body: `
${librarySvg()}
<p style="font-size:20px;margin:0">One building cannot hold every book, so the city splits books by title letter across branches. You ask the entrance desk, which checks its catalogue card — never walking branches yourself.</p>
${two(
  box('Five roles mapped', '<b>Desk</b> = mongos · <b>Card</b> = config servers · <b>Branches</b> = shards · <b>Letter</b> = shard key · <b>Trolley</b> = balancer.', 'lam'),
  box('Targeted vs broadcast', 'Ask for <i>“Dế Mèn”</i> → 1 branch. Ask for <i>“2020 books”</i> → desk phones every branch and waits for the slowest.', ''),
)}`,
  },

  /* 4. Architecture: cluster components SVG */
  {
    t: 'Inside a sharded cluster: four components',
    body: `
${clusterArchSvg()}
${two(
  box('Stateless routers', 'Add more <code class="i">mongos</code> processes freely — they hold no data, only a cached routing table.', 'lam'),
  box('Every shard is a replica set', 'Sharding stacks <b>on top of</b> replication (Lessons 7.1–7.3) so losing a node never loses a slice.', 'xanh'),
)}`,
  },

  /* 5. Do you actually need sharding? */
  {
    t: 'Do you actually need sharding?',
    body: `
<div style="zoom:0.92">${two(
  cot(
    `<div style="font-weight:800;font-size:20px;color:#1f6b40">Try these cheaper fixes FIRST</div>`,
    icards([
      [icoIndex, 'Right indexes (Ch 4)', 'Fix full scans before adding machines.'],
      [icoSchema, 'Clean schema (Ch 3)', 'Remove unbounded arrays &amp; bloat.'],
      [icoArchive, 'Archive old data', 'Keep cold history out of hot RAM.'],
      [icoScaleUp, 'Scale up hardware', 'A bigger machine is far simpler.'],
    ], 1, { fs: 18 }),
  ),
  cot(
    `<div style="font-weight:800;font-size:20px;color:#b85a2b">Reasons that justify sharding</div>`,
    icards([
      [icoRam, 'Working set &gt; RAM', 'Daily data + indexes exceed largest box.'],
      [icoWrite, 'Write rate &gt; 1 primary', 'One primary cannot absorb the writes.'],
      [icoDisk, 'Multi-TB dataset', 'Resync or restore would take days.'],
      [icoGlobe, 'Data residency laws', 'Keep customer regions on local shards.'],
    ], 1, { fs: 18 }),
  ),
)}</div>
${box('Most expensive tool in this course', 'Each shard is a replica set, plus 3 config servers, plus mongos — every query must respect the shard key, and changing it later is hard (Lesson 7.5).', 'do2')}`,
  },

  /* 6. Build a sharded cluster with Docker Compose */
  {
    t: 'Building a sharded cluster with Docker Compose',
    body: `
${yml(`services:
  cfg:    # config server (RS; 3 members in prod, 1 here for a laptop)
    command: ["mongod","--configsvr","--replSet","cfg","--port","27019","--bind_ip_all"]
  s1:     # shard 1 (RS; 3 members in prod, 1 here for a laptop)
    command: ["mongod","--shardsvr","--replSet","sh1","--port","27018","--bind_ip_all"]
  s2:
    command: ["mongod","--shardsvr","--replSet","sh2","--port","27018","--bind_ip_all"]
  s3:     # profile "them": started later to watch the balancer
    profiles: [them]
    command: ["mongod","--shardsvr","--replSet","sh3","--port","27018","--bind_ip_all"]
  mongos: # router — applications connect ONLY here
    command: ["mongos","--configdb","cfg/cfg:27019","--bind_ip_all"]`, { sm: true, hl: [2, 4, 9, 11] })}
${term(`$ cd shard && docker compose -p mgo-shard up -d --wait 2>&1 | grep -v Waiting
…
 Container mgo-cfg Healthy
 Container mgo-s1 Healthy
 Container mgo-s2 Healthy
 Container mgo-mongos Healthy`, { sm: true, title: 'terminal · docker compose' })}
${cap('Each member initiates its own replica set in its healthcheck (full file: _demo/shard/compose.yaml).')}`,
  },

  /* 7. Registering shards & range (chunk) size */
  {
    t: 'Registering shards &amp; configuring range (chunk) size',
    body: `
${runMongo(`// Connect to mongos, register shards by RS name + member host
sh.addShard('sh1/s1:27018').shardAdded + ' ' + sh.addShard('sh2/s2:27018').shardAdded
db.adminCommand({ listShards: 1 }).shards.map((s) => s._id + ' → ' + s.host).join('\\n')
// Lab only: lower range size from 128 MB to 1 MB to see balancer early
db.getSiblingDB('config').settings.updateOne(
  { _id: 'chunksize' }, { $set: { value: 1 } }, { upsert: true }
).acknowledged`, `sh1 sh2
sh1 → sh1/s1:27018
sh2 → sh2/s2:27018
true (lab: range 1 MB thay vì 128 MB mặc định, để thấy balancer với dữ liệu nhỏ)`, { hl: [2, 6], hlOut: [2, 3, 4] })}
${two(
  box('Range (historically “chunk”)', 'A contiguous interval of shard-key values owned by one shard. Default size in MongoDB: <b>128 MB</b>.', 'lam'),
  box('Never use 1 MB in production', 'Tiny ranges cause constant migrations and a huge routing table on config servers and mongos.', 'do2'),
)}`,
  },

  /* 8. Shard a collection by a hashed key */
  {
    t: 'Sharding a collection by a hashed key',
    body: `
${runMongo(`load('/demo/shard/don-shard.js');
sh.shardCollection('shop.don_hash', { khachId: 'hashed' }).collectionsharded
phanBo('don_hash') + ' | số range: ' + db.getSiblingDB('config').chunks.countDocuments({ ... })
'nạp thêm 180.000 đơn: ' + napDon('don_hash', 180000, false, 20000) + ' ms | ' + phanBo('don_hash')`, `shop.don_hash
sh1=0 sh2=0 | số range: 2
nạp thêm 180.000 đơn: 2268 ms | sh1=105307 sh2=94693`, { hl: [2], hlOut: [2, 3] })}
${two(
  bang(
    ['Shard', 'Docs', 'Data', 'Share', 'Chunks'],
    [
      ['sh1', '105,307', '18.62 MiB', '52.65 %', '1'],
      ['sh2', '94,693', '16.75 MiB', '47.34 %', '1'],
      ['Totals', '200,000', '35.38 MiB', '185 B avg', '2'],
    ],
    { co: 18, cap: 'db.don_hash.getShardDistribution()', crit: true, hl: [2] },
  ),
  cot(
    box('Pre-split from doc #1', 'An empty hashed collection starts with <b>1 range per shard</b>, so writes spread immediately.', 'xanh'),
    box('Keys spread ≠ load spread', '50 wholesale buyers placing 20% of orders still land on one shard each (measured in Lesson 7.5).', ''),
  ),
  'r64',
)}`,
  },

  /* 9. Trap: insertMany is 100x slower */
  {
    t: 'Trap: insertMany is 100× slower when ordered',
    body: `
${runMongo(`const a = loDon(10000, 0), b = loDon(10000, 10000);
let t = Date.now(); db.don_hash.insertMany(a);                   // ordered: true (default)
t = Date.now();     db.don_hash.insertMany(b, { ordered: false }); // unordered
t = Date.now();     db.chua_shard.insertMany(loDon(10000, 20000)); // unsharded baseline`, `10.000 đơn, ordered:true : 15330 ms
10.000 đơn, ordered:false: 106 ms
10.000 đơn vào collection CHƯA shard, ordered:true: 105 ms`, { hl: [2, 3], hlOut: [1, 2] })}
${insertBarsSvg()}
${box('Same 10,000 orders — 15 seconds vs 0.1 seconds', 'With <code class="i">{ ordered: false }</code>, bulk inserts on a sharded collection match unsharded speed (106 ms vs 105 ms).', 'do2')}`,
  },

  /* 10. Why ordered:true kills bulk-insert speed */
  {
    t: 'Why ordered: true destroys bulk-insert speed',
    body: `
${orderedWhySvg()}
${vsd(
  `<p style="font-size:19px;margin:0">${c('db.don_hash.insertMany(batch)')}</p>
<p style="font-size:18px;margin:6px 0 0">Default <code class="i">ordered: true</code> promises “stop at first error; never apply a later doc first”. Hashed keys bounce randomly between shards → thousands of tiny runs, each a majority-write round trip.</p>`,
  `<p style="font-size:19px;margin:0">${c('db.don_hash.insertMany(batch, { ordered: false })')}</p>
<p style="font-size:18px;margin:6px 0 0">Groups documents per shard in parallel. Always include a <b>unique key</b> on every document (e.g. order number) so retrying a failed batch never creates duplicates.</p>`,
  '✗ Default ordered bulk load',
  '✓ Unordered + unique key',
)}`,
  },

  /* 11. Targeted queries vs scatter-gather */
  {
    t: 'Targeted queries vs scatter-gather',
    body: `
${routingSvg()}
${two(
  box('At 2 shards (lab)', 'Scatter-gather looks harmless — easy to miss during local testing.', ''),
  box('At 50 shards (production)', 'One slow shard (long GC, busy disk) makes <b>every</b> broadcast query slow, and total work is <b>50× larger</b>.', 'do2'),
)}`,
  },

  /* 12. Measuring routing with explain() */
  {
    t: 'Measuring routing with explain() on don_hash',
    body: `
${runMongo(`// Helper p(q) reads explain().queryPlanner.winningPlan.stage + shard names
p({ khachId: 42 })                       // equality on hashed shard key
p({ khachId: { $in: [1, 2, 3] } })       // $in of 3 values
p({ khachId: { $gte: 40, $lte: 45 } })   // range on hashed key
p({ vung: 'HN' })                        // no shard key (+ executionStats below)`, `khachId = 42: SINGLE_SHARD → sh2
khachId in [1,2,3]: SHARD_MERGE → sh2, sh1
khachId 40..45: SHARD_MERGE → sh1, sh2
vung = HN: SHARD_MERGE → sh1, sh2
sh2: xét 94693, trả 31662
sh1: xét 105307, trả 34950
mongos gộp: 66612`, { hl: [2, 4, 5], hlOut: [1, 5, 6, 7] })}
${box('Choose the shard key from your queries, not the data', 'Equality on <code class="i">khachId</code> hits <b>1 shard</b>. Ranges (<code class="i">$gte..$lte</code>) lose order when hashed and broadcast. Without an index on <code class="i">vung</code>, both shards scanned all 200,000 docs to merge 66,612.', 'xanh')}`,
  },

  /* 13. Range shard key & the balancer at work */
  {
    t: 'A range shard key — and the balancer at work',
    body: `
${runMongo(`sh.shardCollection('shop.don_ngay', { ngay: 1 });
'nạp 200.000 đơn: ' + napDon('don_ngay', 200000) + ' ms | ' + phanBo('don_ngay')
// poll config.changelog ({ what: 'moveChunk.commit', ns: 'shop.don_ngay' })`, `nạp 200.000 đơn: 2007 ms | sh1=194334 sh2=5666
08:57:54 sh1=194334 sh2=5666 | đã dời 1 range
08:58:04 sh1=143340 sh2=56660 | đã dời 10 range
08:58:14 sh1=103678 sh2=96322 | đã dời 17 range
sh1 → sh2: {"ngay":{}} .. {"ngay":"2026-01-04T15:26:00.000Z"}
sh1 → sh2: {"ngay":"2026-01-04T15:26:00.000Z"} .. {"ngay":"2026-01-08T13:52:00.000Z"}`, { hl: [1], hlOut: [1, 4, 5] })}
${two(
  box('Starts as 1 range on 1 shard', 'Increasing dates all piled onto <code class="i">sh1</code>. In ~30 s the balancer split &amp; moved 17 ranges to <code class="i">sh2</code>, oldest first (starting at <code class="i">MinKey</code>).', ''),
  box('MongoDB 7.0+ balancing threshold', 'Compares <b>data size</b> per shard (not chunk count). Stops when shard diff &lt; <b>3× range size</b> (128 MB default ⇒ 384 MB).', 'lam'),
)}`,
  },

  /* 14. Adding a third shard live */
  {
    t: 'Adding a third shard live — zero lost documents',
    body: `
${term(`$ cd shard && docker compose -p mgo-shard --profile them up -d --wait s3   # Container mgo-s3 Healthy
admin> sh.addShard('sh3/s3:27018').shardAdded                              # → sh3`, { sm: true, title: 'terminal · scale out live' })}
${balancer3ShardsSvg()}
${two(
  box('Orphan documents stay invisible', 'A doc copied to <code class="i">sh3</code> before deletion from <code class="i">sh1</code> is an <b>orphan</b>. Shards filter orphans out — <code class="i">countDocuments()</code> stays <b>200,000</b> throughout.', 'xanh'),
  box('Grow while you still have headroom', 'Live scaling is routine <i>only before</i> shards hit their limit: migrations consume CPU, disk &amp; RAM on the busiest shard.', 'do2'),
)}`,
  },

  /* 15. Trap: connecting directly to a shard */
  {
    t: 'Trap: “connect the app to a shard, it’s faster”',
    body: `
${directShardSvg()}
${vsd(
  `<p style="font-size:20px;margin:0"><b>App → shard directly</b></p>
<ul style="font-size:18px;margin-top:6px">
<li>Sees only part of the collection + uncleaned <b>orphan</b> copies</li>
<li>Counts and queries return silently wrong results</li>
<li>Direct writes bypass the cluster routing table</li>
</ul>`,
  `<p style="font-size:20px;margin:0"><b>App → mongos only</b></p>
<ul style="font-size:18px;margin-top:6px">
<li>Routes every read/write using up-to-date chunk metadata</li>
<li>Orphan documents are filtered out transparently</li>
<li>Only specialized ops tools (backup, repair) touch shards</li>
</ul>`,
  '✗ Direct shard connection',
  '✓ Always via mongos',
)}`,
  },

  /* 16. Real incident: Foursquare, Oct 2010 */
  {
    t: 'Real incident: Foursquare outage, October 2010',
    body: `
${foursquareSvg()}
${two(
  box('What went wrong', 'Check-ins split by <code class="i">user_id</code> over two 66 GB EC2 shards grew unevenly (heavy users). At 67 GB, Shard 1 spilled out of RAM; moving 5% did not compact 4 KB pages.', 'do2'),
  box('Lesson (10gen postmortem, Oct 2010)', '<b>Add capacity before the limit</b> &amp; <b>alert per shard</b> (not cluster total). An alert 12 hours earlier would have allowed a live add. Still holds with WiredTiger today.', 'xanh'),
)}`,
  },

  /* 17. At work: "we sharded on day one" */
  {
    t: 'At work: “we sharded every collection on day one”',
    giua: true,
    body: `
${two(
  cot(
    `<div style="font-weight:800;font-size:20px;color:#a52a1d">Sharded at 20 GB “to be ready” — symptoms</div>`,
    icards([
      [icoSlow, 'Slow admin screens', 'Filters on date &amp; status lack shard key → every query is scatter-gather.'],
      [icoBill, '3× cloud bill', 'Paying for multiple replica sets + config servers + mongos at 20 GB.'],
      [icoBrain, 'Constant dev overhead', 'Every engineer must verify targeted routing on every new feature.'],
    ], 1, { fs: 18 }),
  ),
  cot(
    `<div style="font-weight:800;font-size:20px;color:#245077">Honest engineering assessment</div>`,
    steps([
      'Measure with <code class="i">explain()</code> which screens broadcast',
      'List the top production queries &amp; working-set size',
      'Compare cost &amp; latency vs 1 replica set on a bigger box',
    ]),
    box('MongoDB 8.0 escape hatch', '<code class="i">unshardCollection</code> turns a sharded collection back into unsharded; <code class="i">moveCollection</code> moves an unsharded one. No full dump/restore — still needs a plan &amp; rehearsal.', 'xanh'),
  ),
)}`,
  },

  /* 18. What an interviewer will ask */
  {
    t: 'What an interviewer will ask',
    giua: true,
    body: `
${bang(
  ['Interview question', 'Crisp, accurate answer'],
  [
    ['Components of a sharded cluster?', '<b>Shards</b> (each a replica set), <b>config servers</b> (RS holding routing metadata), and stateless <b>mongos</b> routers apps connect to.'],
    ['What is scatter-gather &amp; why care?', 'A query without the shard key hits <b>every shard</b>; latency follows the slowest shard and total work scales by N shards.'],
    ['What does the balancer do?', 'Moves shard-key ranges live until shard data-size difference is under <b>3× range size</b> (default 384 MB).'],
    ['When would you NOT shard?', 'When the working set fits one machine’s RAM and writes fit one primary — fix indexes, schema and hardware first.'],
    ['Why is bulk insert slow on sharded?', 'Default <code class="i">ordered: true</code> forces tiny consecutive same-shard runs; use <code class="i">ordered: false</code> + unique key per doc.'],
  ],
  { co: 19, crit: true },
)}
${cap('Source: Lesson 7.4 interview checklist — practice answering each in 20–30 seconds.')}`,
  },

  /* 19. Practice: 3 scenarios + suggested answers */
  {
    t: 'Practice: three real scenarios',
    giua: true,
    body: `
${steps([
  'On <code class="i">don_hash</code> (hashed on <code class="i">khachId</code>), how many shards do <code class="i">{ khachId: 42, ngay: … }</code>, <code class="i">{ khachId: { $in: [7, 8] } }</code>, <code class="i">{ vung: \'DN\' }</code> and <code class="i">{ khachId: { $gt: 4990 } }</code> reach?',
  'An import of <b>2M products</b> with <code class="i">insertMany(batch)</code> takes 6 hours. What do you change, and what prevents duplicates on retry?',
  'A replica set holds <b>50 GB</b> of orders on a <b>64 GB</b> machine, growing 2 GB/month. “Shard now or later?”',
])}
${box(
  'Suggested answers',
  '<b>1)</b> <code class="i">khachId: 42</code> → 1 shard · <code class="i">$in: [7, 8]</code> → at most 2 · <code class="i">vung: \'DN\'</code> &amp; <code class="i">khachId &gt; 4990</code> → <b>all shards</b> (hash loses order).<br>' +
  '<b>2)</b> Pass <code class="i">{ ordered: false }</code> and add a <b>unique key</b> per document so retried batches stay duplicate-free.<br>' +
  '<b>3)</b> Near RAM limit (Foursquare 2010 territory): check archiving, index trimming &amp; vertical upgrade first; if sharding, do it <b>now while headroom exists</b>, and alert per shard.',
  'xanh',
)}`,
  },

  /* 20. Check yourself */
  {
    t: 'Check yourself',
    giua: true,
    body: `
${steps([
  'Why does <code class="i">{ khachId: { $gte: 40, $lte: 45 } }</code> broadcast to every shard when <code class="i">khachId</code> is hashed?',
  'Why did <code class="i">countDocuments()</code> stay at 200,000 while chunks were migrating to <code class="i">sh3</code>?',
  'Why did adding a 3rd shard and moving 5% fail to stop Foursquare’s Oct 2010 outage?',
])}
${box(
  'Answers',
  '<b>1)</b> Hashing destroys sort order, so consecutive ids scatter across shards.<br>' +
  '<b>2)</b> Old-shard copies are <b>orphan documents</b>, filtered out by shards automatically.<br>' +
  '<b>3)</b> ~300 B check-ins shared 4 KB pages — deleting 5% left pages sparser without freeing RAM.',
  'xanh',
)}
${box(
  'Done when',
  'You have seen one query hit a single shard and another hit all shards, watched the balancer move ranges live, and can explain why ordered <code class="i">insertMany</code> is slow on a sharded collection.',
  'lam',
)}`,
  },

  /* 21. Summary & Key terms */
  {
    t: 'Summary &amp; key terms',
    giua: true,
    body: `
${two(
  cot(
    `<ul style="font-size:21px">
<li>Shard only when <b>working set</b> or <b>write rate</b> outgrows one replica set — never prematurely</li>
<li>Apps talk to <b>mongos</b>; <b>config servers</b> hold the map; each <b>shard</b> is a replica set</li>
<li>Include the shard key → <b>1 shard</b>; omit it → <b>scatter-gather</b></li>
<li>Bulk inserts on sharded collections: <code class="i">ordered: false</code> + unique key</li>
<li>Balancer moves ranges live, but needs headroom — <b>grow before the limit</b> (Foursquare 2010)</li>
</ul>`,
    box('Next: Lesson 7.5 — Choosing a shard key', 'How to avoid hotspots, handle skewed wholesale customers, build compound keys, and reshard safely.', 'lam'),
  ),
  bang(
    ['Term', 'Meaning'],
    [
      ['Sharding', 'Split a collection across replica sets'],
      ['Shard', 'One replica set holding part of the data'],
      ['mongos', 'Stateless query router &amp; merger'],
      ['Config svrs', 'RS storing cluster routing metadata'],
      ['Range/chunk', 'Shard-key interval (128 MB default)'],
      ['Balancer', 'Moves ranges; diff &lt; 3× range size'],
      ['Targeted / SG', 'Hits shard(s) owning key / every shard'],
      ['Orphan doc', 'Old-shard copy filtered during move'],
    ],
    { co: 16, crit: true },
  ),
  'r64',
)}`,
  },
]);
