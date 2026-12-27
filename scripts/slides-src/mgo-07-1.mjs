/**
 * mgo-07-1 — MongoDB · Chapter 7 · Lesson 7.1 "Replica sets: oplog, elections and a three-node cluster" (slide EN).
 * Nguồn: ngu-canh/bai-web.html (MongoDB 8.0 · Docker Compose 3-node rs1: r1, r2, r3 + initial sync r4).
 */
import {
  lamDeck, mongosh, yml, term, runMongo, bang, two, cot, box, steps, icards, iconSvg, flow, vsd, c,
} from './_mgo-chung.mjs';

export const deck = {
  key: 'mgo-07-1',
  code: 'MGO 7.1',
  title: 'Replica sets: oplog, elections and a three-node cluster',
  sub: 'Primary · secondaries · local.oplog.rs · lag · initial sync · majority',
};

/* SVG 0 — Slide 3: Everyday analogy — one official ledger and two clerks. */
const ledgerClerksSvg = () => `<svg viewBox="0 0 1110 292" width="1110" height="292" font-family="Arial">
  <defs>
    <marker id="arL" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto">
      <path d="M0,0 L10,5 L0,10 z" fill="#e08a1e"/>
    </marker>
  </defs>
  <g>
    <rect x="14" y="14" width="372" height="264" rx="14" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="3"/>
    <text x="200" y="46" text-anchor="middle" font-size="22" font-weight="800" fill="#1f6b40">Head cashier (= primary)</text>
    <rect x="44" y="64" width="156" height="152" rx="6" fill="#fff" stroke="#2f7d4f" stroke-width="2"/>
    <rect x="200" y="64" width="156" height="152" rx="6" fill="#fff" stroke="#2f7d4f" stroke-width="2"/>
    <line x1="200" y1="64" x2="200" y2="216" stroke="#2f7d4f" stroke-width="3"/>
    <text x="122" y="90" text-anchor="middle" font-size="16" font-weight="800" fill="#1f6b40">Official ledger</text>
    <text x="58" y="122" font-size="16" font-family="Menlo,monospace" fill="#333">#1  SP1: 10</text>
    <text x="58" y="152" font-size="16" font-family="Menlo,monospace" fill="#333">#2  SP1: 9</text>
    <text x="58" y="182" font-size="16" font-family="Menlo,monospace" fill="#333">#3  SP2: 5</text>
    <text x="278" y="106" text-anchor="middle" font-size="17" font-weight="800" fill="#b85a2b">Official pen</text>
    <text x="278" y="138" text-anchor="middle" font-size="16" fill="#444">ONLY writer</text>
    <text x="278" y="164" text-anchor="middle" font-size="16" fill="#444">appends lines</text>
    <text x="278" y="190" text-anchor="middle" font-size="16" fill="#444">in exact order</text>
    <text x="200" y="252" text-anchor="middle" font-size="17" font-weight="700" fill="#1f6b40">Every write lands here first</text>
  </g>

  <line x1="390" y1="126" x2="552" y2="76" stroke="#e08a1e" stroke-width="3.5" marker-end="url(#arL)"/>
  <line x1="390" y1="166" x2="552" y2="216" stroke="#e08a1e" stroke-width="3.5" marker-end="url(#arL)"/>
  <rect x="398" y="130" width="150" height="32" rx="8" fill="#fff7ef" stroke="#e08a1e" stroke-width="2"/>
  <text x="473" y="152" text-anchor="middle" font-size="16" font-weight="800" fill="#b85a2b">copy in order</text>

  <g>
    <rect x="558" y="14" width="322" height="122" rx="13" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
    <text x="719" y="46" text-anchor="middle" font-size="20" font-weight="800" fill="#245077">Clerk 1 (= secondary)</text>
    <rect x="582" y="60" width="274" height="34" rx="6" fill="#fff" stroke="#336791" stroke-width="1.8"/>
    <text x="719" y="83" text-anchor="middle" font-size="16" font-family="Menlo,monospace" fill="#333">#1 · #2 · #3 (own book)</text>
    <text x="719" y="120" text-anchor="middle" font-size="16" fill="#555">nearly identical copy, always ready</text>
  </g>

  <g>
    <rect x="558" y="156" width="322" height="122" rx="13" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
    <text x="719" y="188" text-anchor="middle" font-size="20" font-weight="800" fill="#245077">Clerk 2 (= secondary)</text>
    <rect x="582" y="202" width="274" height="34" rx="6" fill="#fff" stroke="#336791" stroke-width="1.8"/>
    <text x="719" y="225" text-anchor="middle" font-size="16" font-family="Menlo,monospace" fill="#333">#1 · #2 · #3 (own book)</text>
    <text x="719" y="262" text-anchor="middle" font-size="16" fill="#555">nearly identical copy, always ready</text>
  </g>

  <g>
    <rect x="900" y="14" width="196" height="264" rx="14" fill="#fff7ef" stroke="#e08a1e" stroke-width="2.5"/>
    <text x="998" y="50" text-anchor="middle" font-size="18" font-weight="800" fill="#b85a2b">If head cashier</text>
    <text x="998" y="74" text-anchor="middle" font-size="18" font-weight="800" fill="#b85a2b">falls ill:</text>
    <circle cx="998" cy="134" r="36" fill="#2f7d4f"/>
    <text x="998" y="143" text-anchor="middle" font-size="26" font-weight="800" fill="#fff">2 / 3</text>
    <text x="998" y="198" text-anchor="middle" font-size="17" font-weight="700" fill="#333">majority picks</text>
    <text x="998" y="222" text-anchor="middle" font-size="17" font-weight="700" fill="#333">the new writer</text>
    <text x="998" y="256" text-anchor="middle" font-size="16" font-weight="800" fill="#a52a1d">never two pens</text>
  </g>
</svg>`;

/* SVG 1 — Slide 5: 3-node Docker Compose topology inside mgo-rs-net. */
const composeTopo = () => `<svg viewBox="0 0 1110 186" width="1110" height="186" font-family="Arial">
  <defs>
    <marker id="arO" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto">
      <path d="M0,0 L10,5 L0,10 z" fill="#e08a1e"/>
    </marker>
  </defs>
  <rect x="6" y="6" width="1098" height="174" rx="14" fill="#fafafa" stroke="#336791" stroke-width="2.5" stroke-dasharray="8 6"/>
  <rect x="24" y="14" width="290" height="28" rx="6" fill="#336791"/>
  <text x="169" y="33" text-anchor="middle" font-size="16" font-weight="800" fill="#fff">Docker network: mgo-rs-net (rs1)</text>
  <text x="1084" y="33" text-anchor="end" font-size="16" fill="#666">each container: 0.25 GB WiredTiger cache · 1 GB RAM · nofile 64000</text>
  <g>
    <rect x="26" y="52" width="305" height="114" rx="11" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
    <text x="178" y="81" text-anchor="middle" font-size="21" font-weight="800" fill="#245077">r2:27017 · SECONDARY</text>
    <text x="178" y="108" text-anchor="middle" font-size="17" font-weight="700" fill="#333">priority: 1 · votes: 1</text>
    <text x="178" y="133" text-anchor="middle" font-size="16" fill="#555">vol: r2 · host 127.0.0.1:47102</text>
    <text x="178" y="155" text-anchor="middle" font-size="16" fill="#245077">pulls oplog from r1:27017</text>
  </g>
  <g>
    <rect x="403" y="52" width="305" height="114" rx="11" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="3"/>
    <text x="555" y="81" text-anchor="middle" font-size="21" font-weight="800" fill="#1f6b40">r1:27017 · PRIMARY</text>
    <text x="555" y="108" text-anchor="middle" font-size="17" font-weight="700" fill="#333">priority: 2 · runs rs.initiate</text>
    <text x="555" y="133" text-anchor="middle" font-size="16" fill="#555">vol: r1 · host 127.0.0.1:47101</text>
    <text x="555" y="155" text-anchor="middle" font-size="16" fill="#1f6b40">takes all writes → local.oplog.rs</text>
  </g>
  <g>
    <rect x="780" y="52" width="305" height="114" rx="11" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
    <text x="932" y="81" text-anchor="middle" font-size="21" font-weight="800" fill="#245077">r3:27017 · SECONDARY</text>
    <text x="932" y="108" text-anchor="middle" font-size="17" font-weight="700" fill="#333">priority: 1 · votes: 1</text>
    <text x="932" y="133" text-anchor="middle" font-size="16" fill="#555">vol: r3 · host 127.0.0.1:47103</text>
    <text x="932" y="155" text-anchor="middle" font-size="16" fill="#245077">pulls oplog from r1:27017</text>
  </g>
  <line x1="401" y1="108" x2="335" y2="108" stroke="#e08a1e" stroke-width="3.5" marker-end="url(#arO)"/>
  <text x="368" y="96" text-anchor="middle" font-size="16" font-weight="700" fill="#b85a2b">oplog</text>
  <line x1="710" y1="108" x2="776" y2="108" stroke="#e08a1e" stroke-width="3.5" marker-end="url(#arO)"/>
  <text x="743" y="96" text-anchor="middle" font-size="16" font-weight="700" fill="#b85a2b">oplog</text>
</svg>`;

/* SVG 2 — Slide 7: Why connecting via 127.0.0.1:47101?replicaSet=rs1 fails with ENOTFOUND r1. */
const hostTrapSvg = () => `<svg viewBox="0 0 1110 156" width="1110" height="156" font-family="Arial">
  <defs>
    <marker id="arB" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto">
      <path d="M0,0 L10,5 L0,10 z" fill="#b85a2b"/>
    </marker>
  </defs>
  <rect x="8" y="14" width="320" height="128" rx="12" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <text x="168" y="46" text-anchor="middle" font-size="20" font-weight="800" fill="#245077">1 · Connect to seed</text>
  <text x="168" y="78" text-anchor="middle" font-size="17" font-family="Menlo,monospace" fill="#333">127.0.0.1:47101</text>
  <text x="168" y="106" text-anchor="middle" font-size="16" fill="#555">port is open — TCP succeeds</text>
  <text x="168" y="128" text-anchor="middle" font-size="16" fill="#245077">driver sends hello()</text>

  <line x1="330" y1="78" x2="388" y2="78" stroke="#b85a2b" stroke-width="3.5" marker-end="url(#arB)"/>

  <rect x="394" y="14" width="322" height="128" rx="12" fill="#fff7ef" stroke="#e08a1e" stroke-width="2.5"/>
  <text x="555" y="46" text-anchor="middle" font-size="20" font-weight="800" fill="#b85a2b">2 · Server replies rs.conf()</text>
  <text x="555" y="78" text-anchor="middle" font-size="16" font-family="Menlo,monospace" fill="#333">hosts: [r1, r2, r3]:27017</text>
  <text x="555" y="106" text-anchor="middle" font-size="16" fill="#555">driver discards seed IP and</text>
  <text x="555" y="128" text-anchor="middle" font-size="16" fill="#b85a2b">uses configured member names</text>

  <line x1="718" y1="78" x2="776" y2="78" stroke="#b85a2b" stroke-width="3.5" marker-end="url(#arB)"/>

  <rect x="782" y="14" width="320" height="128" rx="12" fill="#fdf0ee" stroke="#c0392b" stroke-width="3"/>
  <text x="942" y="46" text-anchor="middle" font-size="20" font-weight="800" fill="#a52a1d">3 · Laptop DNS fails</text>
  <text x="942" y="78" text-anchor="middle" font-size="17" font-family="Menlo,monospace" font-weight="700" fill="#c0392b">ENOTFOUND r1</text>
  <text x="942" y="106" text-anchor="middle" font-size="16" fill="#555">r1 exists only inside Docker</text>
  <text x="942" y="128" text-anchor="middle" font-size="16" fill="#a52a1d">server selection times out</text>
</svg>`;

/* SVG 3 — Slide 9: Capped oplog sliding window & stale secondary. */
const oplogWindowSvg = () => `<svg viewBox="0 0 1110 186" width="1110" height="186" font-family="Arial">
  <defs>
    <marker id="arG" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto">
      <path d="M0,0 L10,5 L0,10 z" fill="#2f7d4f"/>
    </marker>
    <marker id="arR" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto">
      <path d="M0,0 L10,5 L0,10 z" fill="#c0392b"/>
    </marker>
  </defs>
  <text x="150" y="26" text-anchor="middle" font-size="17" font-weight="700" fill="#c0392b">overwritten (fixed cap)</text>
  <text x="615" y="26" text-anchor="middle" font-size="18" font-weight="800" fill="#245077">local.oplog.rs — capped collection (default 5% free disk: 990 MB – 50 GB)</text>

  <rect x="20" y="38" width="250" height="58" rx="8" fill="#fdf0ee" stroke="#e3a59c" stroke-width="2" stroke-dasharray="6 4"/>
  <text x="145" y="73" text-anchor="middle" font-size="17" fill="#a52a1d">old entries gone</text>

  <rect x="280" y="38" width="130" height="58" rx="6" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <text x="345" y="73" text-anchor="middle" font-size="17" font-family="Menlo,monospace" fill="#245077">op #401</text>

  <rect x="416" y="38" width="130" height="58" rx="6" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <text x="481" y="73" text-anchor="middle" font-size="17" font-family="Menlo,monospace" fill="#245077">op #402</text>

  <rect x="552" y="38" width="110" height="58" rx="6" fill="#fff7ef" stroke="#e08a1e" stroke-width="2"/>
  <text x="607" y="73" text-anchor="middle" font-size="19" font-weight="800" fill="#b85a2b">…</text>

  <rect x="668" y="38" width="130" height="58" rx="6" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="733" y="73" text-anchor="middle" font-size="17" font-family="Menlo,monospace" fill="#1f6b40">op #998</text>

  <rect x="804" y="38" width="130" height="58" rx="6" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="3"/>
  <text x="869" y="73" text-anchor="middle" font-size="17" font-family="Menlo,monospace" font-weight="700" fill="#1f6b40">op #999</text>

  <line x1="944" y1="67" x2="1084" y2="67" stroke="#2f7d4f" stroke-width="3.5" marker-end="url(#arG)"/>
  <text x="1014" y="55" text-anchor="middle" font-size="16" font-weight="700" fill="#1f6b40">new writes</text>

  <path d="M282,106 L282,120 L932,120 L932,106" fill="none" stroke="#336791" stroke-width="2.5"/>
  <text x="607" y="146" text-anchor="middle" font-size="18" font-weight="800" fill="#245077">oplog window (time covered at your write rate)</text>
  <text x="607" y="170" text-anchor="middle" font-size="16" fill="#555">a secondary offline within this window catches up automatically</text>

  <line x1="145" y1="138" x2="145" y2="102" stroke="#c0392b" stroke-width="3" marker-end="url(#arR)"/>
  <text x="145" y="158" text-anchor="middle" font-size="16" font-weight="800" fill="#c0392b">stopped longer than window?</text>
  <text x="145" y="178" text-anchor="middle" font-size="16" fill="#a52a1d">too stale → full resync!</text>
</svg>`;

/* SVG 4 — Slide 10: Freezing a leaf secondary and catching up. */
const lagFreezeSvg = () => `<svg viewBox="0 0 1110 186" width="1110" height="186" font-family="Arial">
  <defs>
    <marker id="arG2" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto">
      <path d="M0,0 L10,5 L0,10 z" fill="#2f7d4f"/>
    </marker>
    <marker id="arR2" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto">
      <path d="M0,0 L10,5 L0,10 z" fill="#c0392b"/>
    </marker>
  </defs>
  <rect x="10" y="34" width="286" height="118" rx="12" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="3"/>
  <text x="153" y="65" text-anchor="middle" font-size="21" font-weight="800" fill="#1f6b40">r1 · PRIMARY</text>
  <text x="153" y="94" text-anchor="middle" font-size="17" font-weight="700" fill="#333">28,000 docs written in 6 s</text>
  <text x="153" y="119" text-anchor="middle" font-size="16" fill="#1f6b40">w: "majority" = 2 of 3 ✓</text>
  <text x="153" y="141" text-anchor="middle" font-size="16" fill="#555">writes do not slow down</text>

  <line x1="298" y1="68" x2="412" y2="48" stroke="#2f7d4f" stroke-width="3.5" marker-end="url(#arG2)"/>
  <text x="355" y="45" text-anchor="middle" font-size="16" font-weight="700" fill="#1f6b40">live</text>

  <rect x="418" y="6" width="335" height="82" rx="11" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <text x="585" y="38" text-anchor="middle" font-size="20" font-weight="800" fill="#245077">r3 · SECONDARY (running)</text>
  <text x="585" y="67" text-anchor="middle" font-size="17" fill="#1f6b40" font-weight="700">lag: 0 s · forms majority with r1</text>

  <line x1="298" y1="118" x2="412" y2="138" stroke="#c0392b" stroke-width="3" stroke-dasharray="7 5" marker-end="url(#arR2)"/>
  <text x="355" y="155" text-anchor="middle" font-size="16" font-weight="700" fill="#c0392b">paused</text>

  <rect x="418" y="102" width="335" height="78" rx="11" fill="#fdf0ee" stroke="#c0392b" stroke-width="3"/>
  <text x="585" y="133" text-anchor="middle" font-size="20" font-weight="800" fill="#a52a1d">r2 · leaf SECONDARY (paused)</text>
  <text x="585" y="161" text-anchor="middle" font-size="17" font-weight="700" fill="#c0392b">docker pause → lag: 20 s</text>

  <rect x="815" y="6" width="285" height="82" rx="11" fill="#fff7ef" stroke="#e08a1e" stroke-width="2.5"/>
  <text x="957" y="31" text-anchor="middle" font-size="18" font-weight="800" fill="#b85a2b">Why pick a “leaf”?</text>
  <text x="957" y="55" text-anchor="middle" font-size="16" fill="#555">chaining: pausing a sync</text>
  <text x="957" y="76" text-anchor="middle" font-size="16" fill="#555">source stalls its followers</text>

  <line x1="755" y1="141" x2="809" y2="141" stroke="#2f7d4f" stroke-width="3.5" marker-end="url(#arG2)"/>

  <rect x="815" y="102" width="285" height="78" rx="11" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="957" y="133" text-anchor="middle" font-size="19" font-weight="800" fill="#1f6b40">docker unpause r2</text>
  <text x="957" y="161" text-anchor="middle" font-size="17" fill="#333">+3 s → lag 0 s · 28,000 docs</text>
</svg>`;

/* SVG 5 — Slide 11: Healthy burst lag vs runaway lag approaching the oplog window. */
const lagAlertSvg = () => `<svg viewBox="0 0 1110 206" width="1110" height="206" font-family="Arial">
  <g>
    <rect x="6" y="6" width="536" height="194" rx="12" fill="#f1f9f4" stroke="#9fd0b2" stroke-width="2.5"/>
    <text x="274" y="34" text-anchor="middle" font-size="19" font-weight="800" fill="#1f6b40">Normal burst lag — rises and recovers</text>
    <line x1="60" y1="168" x2="516" y2="168" stroke="#666" stroke-width="2"/>
    <line x1="60" y1="168" x2="60" y2="52" stroke="#666" stroke-width="2"/>
    <line x1="60" y1="68" x2="516" y2="68" stroke="#c0392b" stroke-width="2" stroke-dasharray="7 5"/>
    <text x="512" y="61" text-anchor="end" font-size="16" font-weight="700" fill="#c0392b">oplog window</text>
    <path d="M64,165 L140,165 C180,165 205,112 240,112 C275,112 300,165 345,165 L510,165" fill="none" stroke="#2f7d4f" stroke-width="4.5"/>
    <text x="240" y="102" text-anchor="middle" font-size="16" font-weight="700" fill="#1f6b40">write burst / brief pause</text>
    <text x="430" y="156" text-anchor="middle" font-size="16" fill="#1f6b40">back to 0 s</text>
    <text x="288" y="191" text-anchor="middle" font-size="16" fill="#555">time →</text>
  </g>
  <g>
    <rect x="568" y="6" width="536" height="194" rx="12" fill="#fdf0ee" stroke="#e3a59c" stroke-width="2.5"/>
    <text x="836" y="34" text-anchor="middle" font-size="19" font-weight="800" fill="#a52a1d">Alert! Growing lag nears oplog window</text>
    <line x1="622" y1="168" x2="1078" y2="168" stroke="#666" stroke-width="2"/>
    <line x1="622" y1="168" x2="622" y2="52" stroke="#666" stroke-width="2"/>
    <line x1="622" y1="78" x2="1078" y2="78" stroke="#c0392b" stroke-width="2" stroke-dasharray="7 5"/>
    <text x="632" y="70" font-size="16" font-weight="700" fill="#c0392b">oplog window</text>
    <path d="M626,164 C720,158 800,132 885,96 C940,74 990,62 1066,54" fill="none" stroke="#c0392b" stroke-width="4.5"/>
    <circle cx="944" cy="78" r="8" fill="#c0392b"/>
    <text x="954" y="108" text-anchor="middle" font-size="16" font-weight="800" fill="#a52a1d">falls off oplog →</text>
    <text x="954" y="128" text-anchor="middle" font-size="16" font-weight="800" fill="#a52a1d">full resync needed</text>
    <text x="850" y="191" text-anchor="middle" font-size="16" fill="#555">time →</text>
  </g>
</svg>`;

/* SVG 6 — Slide 14: Raft-family election timeline (0 s → 10 s → <12 s). */
const electionSvg = () => `<svg viewBox="0 0 1110 296" width="1110" height="296" font-family="Arial">
  <defs>
    <marker id="arE" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto">
      <path d="M0,0 L10,5 L0,10 z" fill="#b85a2b"/>
    </marker>
    <marker id="arV" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto">
      <path d="M0,0 L10,5 L0,10 z" fill="#336791"/>
    </marker>
    <marker id="arEG" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto">
      <path d="M0,0 L10,5 L0,10 z" fill="#2f7d4f"/>
    </marker>
  </defs>

  <g>
    <rect x="6" y="8" width="336" height="280" rx="14" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
    <text x="174" y="38" text-anchor="middle" font-size="20" font-weight="800" fill="#1f6b40">1 · Heartbeats (every 2 s)</text>
    <line x1="174" y1="106" x2="96" y2="200" stroke="#2f7d4f" stroke-width="2.5" stroke-dasharray="6 4"/>
    <line x1="174" y1="106" x2="252" y2="200" stroke="#2f7d4f" stroke-width="2.5" stroke-dasharray="6 4"/>
    <line x1="126" y1="216" x2="222" y2="216" stroke="#336791" stroke-width="2.5" stroke-dasharray="6 4"/>
    <circle cx="174" cy="96" r="36" fill="#2f7d4f"/>
    <text x="174" y="91" text-anchor="middle" font-size="18" font-weight="800" fill="#fff">r1</text>
    <text x="174" y="111" text-anchor="middle" font-size="16" fill="#dcfce7">PRI</text>
    <circle cx="90" cy="216" r="32" fill="#fff" stroke="#336791" stroke-width="3"/>
    <text x="90" y="213" text-anchor="middle" font-size="18" font-weight="800" fill="#245077">r2</text>
    <text x="90" y="233" text-anchor="middle" font-size="16" fill="#555">SEC</text>
    <circle cx="258" cy="216" r="32" fill="#fff" stroke="#336791" stroke-width="3"/>
    <text x="258" y="213" text-anchor="middle" font-size="18" font-weight="800" fill="#245077">r3</text>
    <text x="258" y="233" text-anchor="middle" font-size="16" fill="#555">SEC</text>
    <text x="174" y="274" text-anchor="middle" font-size="16" fill="#444">all members ping every 2 s</text>
  </g>

  <line x1="346" y1="148" x2="380" y2="148" stroke="#b85a2b" stroke-width="3.5" marker-end="url(#arE)"/>

  <g>
    <rect x="387" y="8" width="336" height="280" rx="14" fill="#fdf0ee" stroke="#c0392b" stroke-width="2.5"/>
    <text x="555" y="38" text-anchor="middle" font-size="20" font-weight="800" fill="#a52a1d">2 · Primary silent (10 s)</text>
    <circle cx="555" cy="96" r="36" fill="#f5c6c2" stroke="#c0392b" stroke-width="3" stroke-dasharray="5 4"/>
    <text x="555" y="91" text-anchor="middle" font-size="18" font-weight="800" fill="#a52a1d">r1</text>
    <text x="555" y="111" text-anchor="middle" font-size="16" font-weight="800" fill="#a52a1d">DOWN</text>
    <rect x="424" y="142" width="262" height="32" rx="6" fill="#fff" stroke="#c0392b" stroke-width="2"/>
    <text x="555" y="164" text-anchor="middle" font-size="16" font-weight="700" fill="#a52a1d">electionTimeoutMillis = 10 s</text>
    <circle cx="471" cy="220" r="32" fill="#fff7ef" stroke="#e08a1e" stroke-width="3"/>
    <text x="471" y="217" text-anchor="middle" font-size="18" font-weight="800" fill="#b85a2b">r2</text>
    <text x="471" y="237" text-anchor="middle" font-size="16" fill="#b85a2b">asks</text>
    <circle cx="639" cy="220" r="32" fill="#fff" stroke="#336791" stroke-width="3"/>
    <text x="639" y="217" text-anchor="middle" font-size="18" font-weight="800" fill="#245077">r3</text>
    <text x="639" y="237" text-anchor="middle" font-size="16" fill="#555">voter</text>
    <line x1="506" y1="220" x2="601" y2="220" stroke="#336791" stroke-width="3" marker-end="url(#arV)"/>
    <text x="555" y="274" text-anchor="middle" font-size="16" fill="#444">r2 becomes candidate, asks votes</text>
  </g>

  <line x1="727" y1="148" x2="761" y2="148" stroke="#b85a2b" stroke-width="3.5" marker-end="url(#arE)"/>

  <g>
    <rect x="768" y="8" width="336" height="280" rx="14" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
    <text x="936" y="38" text-anchor="middle" font-size="20" font-weight="800" fill="#245077">3 · Majority elected (&lt;12 s)</text>
    <circle cx="936" cy="96" r="36" fill="#e5e7eb" stroke="#999" stroke-width="2"/>
    <text x="936" y="91" text-anchor="middle" font-size="18" font-weight="700" fill="#666">r1</text>
    <text x="936" y="111" text-anchor="middle" font-size="16" fill="#666">offline</text>
    <rect x="802" y="142" width="268" height="32" rx="6" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2"/>
    <text x="936" y="164" text-anchor="middle" font-size="16" font-weight="800" fill="#1f6b40">2 / 3 votes + latest oplog ✓</text>
    <circle cx="852" cy="220" r="36" fill="#2f7d4f"/>
    <text x="852" y="215" text-anchor="middle" font-size="18" font-weight="800" fill="#fff">r2</text>
    <text x="852" y="235" text-anchor="middle" font-size="16" fill="#dcfce7">NEW P</text>
    <circle cx="1020" cy="220" r="32" fill="#fff" stroke="#336791" stroke-width="3"/>
    <text x="1020" y="217" text-anchor="middle" font-size="18" font-weight="800" fill="#245077">r3</text>
    <text x="1020" y="237" text-anchor="middle" font-size="16" fill="#555">SEC</text>
    <line x1="890" y1="220" x2="983" y2="220" stroke="#2f7d4f" stroke-width="3" marker-end="url(#arEG)"/>
    <text x="936" y="210" text-anchor="middle" font-size="16" font-weight="700" fill="#1f6b40">oplog</text>
    <text x="936" y="274" text-anchor="middle" font-size="16" fill="#444">r2 takes writes; r3 syncs from r2</text>
  </g>
</svg>`;

/* Thin-stroke icons for icards. */
const icoCluster = iconSvg('<rect x="3" y="4" width="7" height="6" rx="1.5"/><rect x="14" y="4" width="7" height="6" rx="1.5"/><rect x="8.5" y="14" width="7" height="6" rx="1.5"/><path d="M10 7h4M8 10l2.5 4M16 10l-2.5 4"/>', '#2f7d4f');
const icoLog = iconSvg('<path d="M5 4h11a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2H5z"/><path d="M9 8h6M9 12h6M9 16h4"/>', '#336791');
const icoClock = iconSvg('<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3.5 2"/>', '#e08a1e');
const icoVote = iconSvg('<path d="M4 12l5 5 11-11"/><rect x="3" y="3" width="18" height="18" rx="3" opacity=".35"/>', '#b85a2b');
const icoShield = iconSvg('<path d="M12 3l7 3v5c0 4.5-3 8.2-7 10-4-1.8-7-5.5-7-10V6z"/><path d="M9 12l2 2 4-4"/>', '#2f7d4f');
const icoBolt = iconSvg('<path d="M13 2L4 14h7l-1 8 9-12h-7z"/>', '#e08a1e');
const icoRead = iconSvg('<path d="M2 12s4-6 10-6 10 6 10 6-4 6-10 6S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>', '#336791');

export const slides = lamDeck({ chuong: 'Chapter 7 — Replica sets and sharding', bai: '7.1' }, [
  /* 1 · Cover */
  {
    cover: true,
    t: 'Replica sets: oplog,<br>elections &amp; a 3-node cluster',
    sub: 'Build three real mongod nodes, read local.oplog.rs,<br>watch lag &amp; initial sync, and understand majority votes.',
  },

  /* 2 · Learning goals */
  {
    t: 'What you will build &amp; learn in Lesson 7.1',
    body: `${icards([
      [icoCluster, '3-node Docker Compose cluster', 'Start <b>r1, r2, r3</b> on <code class="i">mgo-rs-net</code>, inspect <code class="i">rs.status()</code> &amp; <code class="i">db.hello()</code>, and dodge the <code class="i">ENOTFOUND</code> host trap.'],
      [icoLog, 'Inside local.oplog.rs', 'See real insert/update/delete entries, why entries are <b>idempotent</b>, <code class="i">applyOps</code> batching, and the <b>oplog window</b>.'],
      [icoClock, 'Lag &amp; initial sync', 'Freeze a leaf secondary, measure <b>20 s lag</b> &amp; recovery, and add a 4th node (<code class="i">r4</code>) safely from scratch.'],
      [icoVote, 'Majority &amp; Raft elections', 'Why voting members are <b>odd</b> (3, 5, 7), how failover completes in <b>&lt; 12 s</b>, plus security &amp; production pitfalls.'],
    ], 2, { fs: 20 })}
    ${box('Why now?', 'Production is never one server: disks die, cloud zones go dark, kernels reboot. Replica sets also unlock <b>transactions</b> and <b>change streams</b> — why our lab ran a 1-node set since Lesson 0.2.', 'lam')}`,
  },

  /* 3 · Everyday example first */
  {
    t: 'Everyday picture: one ledger and two clerks',
    body: `${ledgerClerksSvg()}
    <p style="font-size:22px;margin:0">Only the <b>head cashier</b> (<code class="i">primary</code>) writes in the official ledger. Two <b>clerks</b> (<code class="i">secondaries</code>) copy every new line in order. If the head cashier falls ill, the shop never stops — the clerks pick who holds the pen next.</p>
    ${two(
      box('Rule 1 · Copy in order', 'Because every line is copied in sequence, each clerk’s book is already almost identical to the official ledger.', 'lam'),
      box('Rule 2 · Majority decides', 'A decision needs <b>most</b> people at the table — so two groups can never both believe they hold the pen.', 'xanh'),
    )}`,
  },

  /* 4 · How replication works & what it buys you */
  {
    t: 'How a replica set works — and what it buys you',
    body: `${flow([
      { t: '1 · Write', s: 'client → primary', mau: '#2f7d4f' },
      { t: '2 · Oplog', s: 'append local.oplog.rs', mau: '#336791' },
      { t: '3 · Pull', s: 'fetch & apply in order', mau: '#e08a1e' },
      { t: '4 · Heartbeat', s: 'ping 2 s · 10 s → elect', mau: '#b85a2b' },
    ], { h: 132, fs: 21 })}
    ${icards([
      [icoBolt, '1 · Availability', 'A new primary is elected in seconds when one server dies — no manual intervention.'],
      [icoShield, '2 · Durability', 'A <code class="i">w: "majority"</code> write sits on multiple machines and survives losing one (Lesson 6.3).'],
      [icoRead, '3 · Read capacity', 'Secondaries can answer reads, with the staleness trade-offs from Lesson 6.4.'],
    ], 3, { fs: 19 })}
    ${box('Also unlocks features', 'Multi-document <b>transactions</b> and <b>change streams</b> depend on the oplog, so they only run on replica sets. (Theory: Distributed Systems 3.1 — Single-leader replication.)', 'lam')}`,
  },

  /* 5 · Three real machines with Docker Compose */
  {
    t: 'Three real machines with Docker Compose',
    body: `${yml(`x-mongod: &mongod
  image: mongo:8.0
  command: ["mongod", "--replSet", "rs1", "--bind_ip_all", "--wiredTigerCacheSizeGB", "0.25"]
  ulimits: { nofile: { soft: 64000, hard: 64000 } }  # Docker Linux default 1024 is too low
  mem_limit: 1g
  networks: [rs]     # private network: mgo-rs-net
services:
  r1:
    <<: *mongod
    hostname: r1     # ports 127.0.0.1:47101:27017 · volumes [r1:/data/db]
    healthcheck:     # first run: rs.initiate with r1 (priority:2), r2, r3 — not localhost
  r2: { <<: *mongod, hostname: r2, ports: ["127.0.0.1:47102:27017"], volumes: [r2:/data/db] }
  r3: { <<: *mongod, hostname: r3, ports: ["127.0.0.1:47103:27017"], volumes: [r3:/data/db] }`, { sm: true, hl: [3, 4, 11] })}
    ${composeTopo()}`,
  },

  /* 6 · Inspecting the running set: rs.status() vs db.hello() */
  {
    t: 'Inside the running cluster: rs.status() vs db.hello()',
    body: two(
      cot(
        runMongo(
          `rs.status().members.map((m) =>
  \`\${m.name} \${m.stateStr.padEnd(9)} \` +
  \`chép từ: \${m.syncSourceHost || '-'} \` +
  \`ưu tiên: \${rs.conf().members[m._id].priority}\`
).join('\\n')`,
          `09:10:02 primary: r1 (chờ 11 s)
09:10:05 cụm ổn định: r1 là primary
r1:27017  PRIMARY    chép từ: -  ưu tiên: 2
r2:27017  SECONDARY  chép từ: r1:27017  ưu tiên: 1
r3:27017  SECONDARY  chép từ: r1:27017  ưu tiên: 1`,
          { hlOut: [3] },
        ),
        box('rs.status() — member view', 'Shows state, sync source, and priority. First election took <b>~11 s</b> after containers became healthy.', 'lam'),
      ),
      cot(
        runMongo(
          `const h = db.hello();
({
  setName: h.setName, hosts: h.hosts,
  primary: h.primary, me: h.me,
  isWritablePrimary: h.isWritablePrimary
})`,
          `{
  setName: 'rs1',
  hosts: [ 'r1:27017', 'r2:27017', 'r3:27017' ],
  primary: 'r1:27017',
  me: 'r1:27017',
  isWritablePrimary: true
}`,
          { hlOut: [3] },
        ),
        box('db.hello() — driver view', 'Drivers call <code class="i">hello()</code> on connect and switch to the <b>configured hostnames</b> — the #1 laptop trap.', ''),
      ),
    ),
  },

  /* 7 · Trap: names inside the replica set */
  {
    t: 'Trap: the port is open, yet ENOTFOUND r1',
    body: `${hostTrapSvg()}
    ${term(`$ docker ps --filter name=mgo-r --format '{{.Names}}  {{.Ports}}'
mgo-r1  127.0.0.1:47101->27017/tcp  |  mgo-r2  :47102  |  mgo-r3  :47103
$ mongosh 'mongodb://127.0.0.1:47101,127.0.0.1:47102/?replicaSet=rs1&serverSelectionTimeoutMS=5000'
MongoServerSelectionError: getaddrinfo ENOTFOUND r1
$ mongosh 'mongodb://127.0.0.1:47102/?directConnection=true' --eval 'db.hello().me + …'
r2:27017 | isWritablePrimary: false`, { sm: true, hl: [4, 6] })}
    ${vsd(
      `<p style="font-size:19px;margin:0"><b>Using <code class="i">directConnection=true</code> in app code</b> — talks to one node only (here <code class="i">r2</code>, not writable) and <b>never follows a failover</b>. Fine only for peeking in Compass.</p>`,
      `<p style="font-size:19px;margin:0"><b>Run the app inside <code class="i">mgo-rs-net</code></b> (a Compose service), or configure <code class="i">rs.conf()</code> with <b>DNS names</b> every client can resolve in production.</p>`,
    )}`,
  },

  /* 8 · The oplog: real entries */
  {
    t: 'The oplog: what secondaries actually copy',
    body: `${mongosh(`db.kho.drop();
db.kho.insertOne({ _id: 'SP1', ten: 'Áo thun', ton: 10 });
db.kho.updateOne({ _id: 'SP1' }, { $inc: { ton: -1 } });
db.kho.insertMany([{ _id: 'SP2', ton: 5 }, { _id: 'SP3', ton: 5 }]);
db.kho.updateMany({}, { $set: { daKiem: true } });
db.kho.deleteOne({ _id: 'SP3' });`, { sm: true, hl: [3, 4, 5] })}
    ${term(`i  {"_id":"SP1","ten":"Áo thun","ton":10}  o2={"_id":"SP1"}
u  {"$v":2,"diff":{"u":{"ton":9}}}  o2={"_id":"SP1"}
i  {"_id":"SP2","ton":5}  o2={"_id":"SP2"} applyOps
i  {"_id":"SP3","ton":5}  o2={"_id":"SP3"} applyOps
u  {"$v":2,"diff":{"i":{"daKiem":true}}}  o2={"_id":"SP1"}
u  {"$v":2,"diff":{"i":{"daKiem":true}}}  o2={"_id":"SP2"}
u  {"$v":2,"diff":{"i":{"daKiem":true}}}  o2={"_id":"SP3"}
d  {"_id":"SP3"}`, { sm: true, title: 'local.oplog.rs — real entries (ct7.kho)', hl: [2, 3, 4, 5, 6, 7] })}
    ${box('Reading the columns', '<code class="i">i</code> = insert · <code class="i">u</code> = update · <code class="i">d</code> = delete · <code class="i">o2</code> = target document. Every write on the primary appends to the capped collection <code class="i">local.oplog.rs</code>.', 'lam')}`,
  },

  /* 9 · Three oplog rules & the oplog window */
  {
    t: 'Three oplog rules — and the oplog window',
    body: `${oplogWindowSvg()}
    ${two(
      `<div style="font-size:20px">${steps([
        '<b>Idempotent results:</b> <code class="i">$inc: -1</code> stores <code class="i">ton: 9</code> — safe to replay after a crash.',
        '<b>1 doc = 1 entry:</b> <code class="i">updateMany</code> on 1M docs writes <b>1M entries</b> → lag spike.',
        '<b>Batched <code class="i">applyOps</code>:</b> <code class="i">insertMany</code> groups docs — cheaper to replicate.',
      ])}</div>`,
      cot(
        runMongo(
          `const r = db.getReplicationInfo();
({ oplogMB: Math.round(r.logSizeMB),
   daDungMB: r.usedMB,
   cuaSoGiay: r.timeDiff })`,
          `{ oplogMB: 1366, daDungMB: 0.01, cuaSoGiay: 24 }`,
          { hlOut: [1] },
        ),
        box('Size for maintenance', 'Default cap: <b>5%</b> of free disk (990 MB – 50 GB). In production, size the window for hours or days.', 'xanh'),
      ),
    )}`,
  },

  /* 10 · Replication lag: freezing a leaf secondary */
  {
    t: 'Replication lag: freezing a leaf secondary',
    body: `${lagFreezeSvg()}
    ${two(
      term(`09:10:15 r2 tạm dừng
6 giây: ghi 28000 tài liệu (w:majority …)
r2:27017: chậm hơn primary 20 s
r3:27017: chậm hơn primary 0 s`, { sm: true, title: 'during 6 s freeze of r2', hl: [3] }),
      term(`09:10:22 r2 chạy lại
r2:27017: chậm hơn primary 0 s
r3:27017: chậm hơn primary 0 s
28000 tài liệu`, { sm: true, title: '3 s after docker unpause r2', hl: [2, 4] }),
    )}
    ${box('Why 20 s of lag for a 6 s freeze?', 'Lag compares <b>oplog timestamps</b> (<code class="i">p.optimeDate - m.optimeDate</code>): it tells you how old r2’s newest write is (including idle time before the freeze), not how long r2 was stuck.', 'lam')}`,
  },

  /* 11 · Trap: reading from secondaries & alerting on lag */
  {
    t: 'Trap: “read from secondaries to offload the primary”',
    body: `${vsd(
      `<ul style="font-size:19px;margin:0;gap:5px">
        <li>While <code class="i">r2</code> was frozen, a read sent to it returned <b>stale data with zero error</b>.</li>
        <li>Wrong for <i>“show the user the order they just placed”</i> (needs causal sessions / read concern, Lesson 6.4).</li>
        <li>Not “free” capacity: secondaries still apply <b>every write</b> the primary takes — write overload hits all nodes.</li>
      </ul>`,
      `<ul style="font-size:19px;margin:0;gap:5px">
        <li>Use secondary reads for <b>reports &amp; dashboards</b> where slight staleness is acceptable.</li>
        <li>Keep user read-your-writes on the <b>primary</b> (the default).</li>
        <li>Alert when lag <b>keeps growing</b> or approaches the <b>oplog window</b> — normal bursts rise and fall back.</li>
      </ul>`,
    )}
    ${lagAlertSvg()}`,
  },

  /* 12 · Adding a 4th member: initial sync */
  {
    t: 'Adding a fourth member: initial sync (r4)',
    body: `${flow([
      { t: '1 · Empty node', s: 'docker up r4', mau: '#336791' },
      { t: '2 · rs.add(0, 0)', s: 'priority: 0, votes: 0', mau: '#e08a1e' },
      { t: '3 · STARTUP2', s: 'copy data + oplog', mau: '#b85a2b' },
      { t: '4 · SECONDARY', s: 'synced · grant vote', mau: '#2f7d4f' },
    ], { h: 126, fs: 21 })}
    ${two(
      cot(
        runMongo(
          `rs.add({ host: 'r4:27017',
         priority: 0, votes: 0 }).ok
// poll rs.status() every 500 ms`,
          `1
0 s: r4 STARTUP2
1 s: r4 STARTUP2
2 s: r4 SECONDARY`,
          { hlOut: [4] },
        ),
        term(`28000 tài liệu trên primary
28000 tài liệu trên r4 (vừa sinh ra, đã chép xong)`, { sm: true, title: 'count verification on r1 & r4' }),
      ),
      cot(
        box('Why priority: 0, votes: 0 first?', 'So a half-synced machine <b>cannot vote or be elected</b>. Grant a vote only after it reaches <code class="i">SECONDARY</code>.', 'xanh'),
        box('At 500 GB scale', 'Two seconds for a few MB becomes <b>hours</b> of network copy and heavy load on the sync source. Run off-peak or seed from a <b>file-system snapshot</b>.', ''),
      ),
    )}`,
  },

  /* 13 · Majority & why voters are odd */
  {
    t: 'Majority — and why voting members are odd',
    body: `${bang(
      ['Voting members', 'Majority', 'Can lose', 'Comment'],
      [
        ['1', '1', '0', 'Lab of Chapters 0–6: no failover at all'],
        ['2', '2', '<span class="do">0</span>', '<b>Worse than 1</b>: losing either member stops writes'],
        ['3', '2', '<span class="xanh">1</span>', '<b>Usual production minimum</b>'],
        ['4', '3', '1', 'Same tolerance as 3, more cost'],
        ['5', '3', '<span class="xanh">2</span>', 'Two zones down, or one down during maintenance'],
        ['7', '4', '<span class="xanh">3</span>', 'Max voters; up to <b>50</b> members total (rest <code class="i">votes: 0</code>)'],
      ],
      { crit: true, co: 19, hl: [2, 4] },
    )}
    ${two(
      cot(
        runMongo(
          `const c = rs.conf(); // 4 members, 3 voting
rs.remove('r4:27017').ok`,
          `thành viên: 4 · có phiếu: 3 · đa số cần: 2
1
đã gỡ r4 (cả volume dữ liệu)`,
          { hlOut: [1] },
        ),
      ),
      box('Odd voters rule', 'An even voter raises the majority threshold without adding fault tolerance. Give extra read/analytics nodes <code class="i">votes: 0, priority: 0</code>.', 'xanh'),
    )}`,
  },

  /* 14 · How elections work (Raft-family protocol) */
  {
    t: 'How elections work (Raft-family protocol)',
    body: `${electionSvg()}
    ${two(
      box('Safety: oplog freshness', 'A candidate wins only with a <b>majority</b> AND an oplog <b>at least as recent</b> as the voters’ — stale nodes cannot take over.', 'xanh'),
      box('Median failover &lt; 12 s', 'Default 10 s detection + election. No split-brain because two halves cannot both hold a majority. Lesson 7.2 tests live app impact.', 'lam'),
    )}`,
  },

  /* 15 · Security & real work story */
  {
    t: 'Security &amp; at work: three doors and the pinned host',
    body: `${box('🔒 Security: members trust each other (three doors, not one)', 'Client auth alone does <b>not</b> stop a rogue <code class="i">mongod</code> on <code class="i">mgo-rs-net</code> from joining and replicating your data. Production requires member-to-member auth via a shared <b>keyFile</b> or <b>x.509 certificates</b> (Chapter 9).', 'do2')}
    <p style="font-size:22px;margin:2px 0 0"><b>💼 At work:</b> the connection string that pinned one server</p>
    ${vsd(
      `<p style="font-size:16.5px;margin:0">${c('mongodb://10.0.1.5:27017/shop')}</p>
       <ul style="font-size:19px;margin:8px 0 0;gap:5px">
         <li>Works for months — until <code class="i">10.0.1.5</code> reboots for OS patching.</li>
         <li>MongoDB elects <code class="i">10.0.1.6</code> in 10 s, but the app stays pinned to <code class="i">10.0.1.5</code> (now secondary).</li>
         <li>Every write fails with <code class="i">NotWritablePrimary</code> until someone restarts the service.</li>
       </ul>`,
      `<p style="font-size:16.5px;margin:0">${c('mongodb://10.0.1.5,10.0.1.6,10.0.1.7/shop?replicaSet=rs1')}</p>
       <ul style="font-size:19px;margin:8px 0 0;gap:5px">
         <li>List multiple seeds + <code class="i">replicaSet=rs1</code>, or use a <code class="i">mongodb+srv://</code> DNS record.</li>
         <li>Driver discovers all members via <code class="i">hello()</code> and follows elections automatically.</li>
         <li>Verify in staging by stepping down the primary (Lesson 7.2).</li>
       </ul>`,
      '✗ Pinned to one server (no replicaSet=)',
      '✓ Replica-set URI or SRV + failover test',
    )}`,
  },

  /* 16 · Interview questions */
  {
    t: 'What an interviewer will ask',
    giua: true,
    body: `${bang(
      ['Interview question', 'Sharp, accurate answer'],
      [
        ['What is the oplog &amp; why idempotent?', 'Capped, ordered log (<code class="i">local.oplog.rs</code>) of primary changes; stores <b>results</b> (<code class="i">$inc</code> → new value) so re-applying after a crash is safe.'],
        ['Why 3 members and not 2?', '2 voters need both for a majority — losing either stops writes. 3 voters tolerate <b>1 failure</b>.'],
        ['Secondary down past oplog window?', 'Too stale (<code class="i">RECOVERING</code>) to catch up; needs full <b>initial sync</b>. Size the oplog and alert on lag.'],
        ['How does a driver find the primary?', 'Connects to seed list, reads <code class="i">hello().hosts</code>, monitors all members, routes writes to the primary with the newest term.'],
        ['How long does failover take?', '~10 s detection (<code class="i">electionTimeoutMillis</code>) + election; MongoDB cites a <b>median &lt; 12 s</b> (app view in Lesson 7.2).'],
      ],
      { crit: true, co: 19 },
    )}
    ${box('Interview tip', 'Name the concrete pieces: <code class="i">local.oplog.rs</code>, majority vote, <code class="i">RECOVERING</code>, <code class="i">hello().hosts</code>, and <code class="i">electionTimeoutMillis</code> (10 s).', 'lam')}`,
  },

  /* 17 · Practice (30 min) */
  {
    t: 'Practice (30 min): three real scenarios',
    body: `${steps([
      'A set has <b>5 voting members</b>. How many can fail while <code class="i">w: "majority"</code> still succeeds? What changes with a <b>6th voter</b>?',
      'From your host, <code class="i">mongosh "mongodb://127.0.0.1:47101/?replicaSet=rs1"</code> fails. Explain <b>why</b> and give <b>3 ways</b> to connect (which is app-safe?).',
      '<code class="i">docker stop mgo-r3</code> for a whole weekend on a busy system. What happens Monday, and what do you <b>monitor</b>?',
    ])}
    ${box(
      'Suggested answers',
      '<b>1)</b> 5 voters → majority 3, tolerates <b>2</b> failures; 6 voters → majority 4, still <b>2</b> (extra cost only; use <code class="i">votes: 0, priority: 0</code> for extra copies).<br>' +
      '<b>2)</b> Seed returns <code class="i">hello().hosts</code> (<code class="i">r1..r3</code>), unresolvable on laptop → <code class="i">ENOTFOUND</code>. Fixes: same Docker network (app OK), DNS names (prod OK), <code class="i">directConnection=true</code> (Compass only — no failover).<br>' +
      '<b>3)</b> Past oplog window → <code class="i">RECOVERING</code> (“too stale”), needs full resync. Alert as lag nears <code class="i">rs.printReplicationInfo()</code> window.',
      'xanh',
    )}`,
  },

  /* 18 · Check yourself */
  {
    t: 'Check yourself',
    giua: true,
    body: `${steps([
      'Why is <code class="i">$inc: { ton: -1 }</code> stored in the oplog as <code class="i">ton: 9</code>?',
      'Why did pausing <code class="i">r2</code> for 6 s show <b>20 s</b> lag without slowing writes?',
      'Why add a new 4th node (<code class="i">r4</code>) with <code class="i">priority: 0, votes: 0</code>?',
    ])}
    ${box(
      'Answers',
      '<b>1)</b> Entries must be <b>idempotent</b> — replaying “set to 9” after a crash stays 9.<br>' +
      '<b>2)</b> Lag compares primary vs secondary <b>oplog timestamps</b> (including prior idle time); primary + r3 already met majority (2 of 3).<br>' +
      '<b>3)</b> A half-synced <code class="i">STARTUP2</code> node must never vote or become primary; grant a vote only after <code class="i">SECONDARY</code>.',
      'xanh',
    )}
    ${box(
      'Done when',
      'You have read your own <code class="i">local.oplog.rs</code> entries, watched a secondary fall behind and catch up, and can explain why a host gets <code class="i">ENOTFOUND r1</code> with <code class="i">replicaSet=rs1</code>.',
      'lam',
    )}`,
  },

  /* 19 · Summary */
  {
    t: 'Summary',
    to: true,
    giua: true,
    body: `<ul>
      <li>One <b>primary</b> writes; <b>secondaries</b> copy the oplog; failover takes <b>&lt; 12 s</b></li>
      <li>Clients must resolve <code class="i">rs.conf()</code> names (avoid the <code class="i">ENOTFOUND</code> trap)</li>
      <li>Oplog entries are <b>idempotent</b>, one per doc (<code class="i">updateMany</code> 1M = 1M ops)</li>
      <li>Alert when lag <b>keeps growing</b> or nears the <b>oplog window</b></li>
      <li>Add new nodes non-voting until <code class="i">SECONDARY</code>; keep <b>odd</b> voters (max 7)</li>
    </ul>
    ${box('Next lesson', '<b>Lesson 7.2 — Failover &amp; elections in practice:</b> step down or kill the primary while a real Node.js app is writing, and measure what users feel.', 'lam')}`,
  },
]);
