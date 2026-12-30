/**
 * rds-11-4 — Redis · Chapter 11 · Lesson 11.4 "Cluster: 16384 slots and what they cost you".
 * Source: ngu-canh/bai-web.html (Chapter 11 · Lesson 11.4). All commands and outputs are verbatim from the lesson.
 */
import { lamDeck, runRedis, bang, two, box, cards, icards, iconSvg, steps, vsd, c } from './_rds-chung.mjs';

export const deck = {
  key: 'rds-11-4',
  code: 'RDS 11.4',
  title: 'Cluster: 16384 slots and what they cost you',
  sub: 'hash slots · MOVED & ASK · CROSSSLOT · hash tags · resharding',
};

/* SVG 1 — Everyday analogy: 16,384 post-office boxes divided across 3 clerks. */
const postBoxes = () => `<svg viewBox="0 0 1110 270" width="1110" height="270" font-family="Arial">
  <defs><marker id="pbA" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#b85a2b"/></marker></defs>
  <rect x="10" y="54" width="196" height="114" rx="12" fill="#eef4fa" stroke="#336791" stroke-width="3"/>
  <text x="108" y="92" text-anchor="middle" font-size="18" font-weight="700" fill="#245077">Any key</text>
  <text x="108" y="132" text-anchor="middle" font-size="22" font-weight="800" fill="#262626" font-family="Menlo,monospace">user:1042</text>
  <line x1="208" y1="111" x2="256" y2="111" stroke="#b85a2b" stroke-width="3.5" marker-end="url(#pbA)"/>

  <rect x="262" y="46" width="238" height="130" rx="12" fill="#fff7ef" stroke="#e08a1e" stroke-width="3"/>
  <text x="381" y="84" text-anchor="middle" font-size="19" font-weight="800" fill="#b85a2b" font-family="Menlo,monospace">CRC16(key)</text>
  <text x="381" y="116" text-anchor="middle" font-size="19" font-weight="800" fill="#b85a2b" font-family="Menlo,monospace">mod 16384</text>
  <text x="381" y="156" text-anchor="middle" font-size="19" font-weight="800" fill="#1f6b40">= slot 10999</text>
  <line x1="502" y1="111" x2="550" y2="111" stroke="#b85a2b" stroke-width="3.5" marker-end="url(#pbA)"/>

  <rect x="556" y="10" width="544" height="204" rx="14" fill="#fafafa" stroke="#bfbfbf" stroke-width="2.5"/>
  <text x="828" y="38" text-anchor="middle" font-size="19" font-weight="800" fill="#404040">16,384 numbered slots (0 … 16383)</text>

  <rect x="572" y="54" width="162" height="146" rx="10" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <text x="653" y="84" text-anchor="middle" font-size="19" font-weight="800" fill="#245077">Node A</text>
  <text x="653" y="114" text-anchor="middle" font-size="16" fill="#333" font-family="Menlo,monospace">0 – 5460</text>
  <text x="653" y="152" text-anchor="middle" font-size="16" fill="#555">~5,461 slots</text>

  <rect x="747" y="54" width="162" height="146" rx="10" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <text x="828" y="84" text-anchor="middle" font-size="19" font-weight="800" fill="#245077">Node B</text>
  <text x="828" y="114" text-anchor="middle" font-size="16" fill="#333" font-family="Menlo,monospace">5461 – 10922</text>
  <text x="828" y="152" text-anchor="middle" font-size="16" fill="#555">~5,461 slots</text>

  <rect x="922" y="54" width="162" height="146" rx="10" fill="#fff7ef" stroke="#e08a1e" stroke-width="3"/>
  <text x="1003" y="84" text-anchor="middle" font-size="19" font-weight="800" fill="#b85a2b">Node C</text>
  <text x="1003" y="112" text-anchor="middle" font-size="16" fill="#333" font-family="Menlo,monospace">10923 – 16383</text>
  <rect x="934" y="126" width="138" height="62" rx="8" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="1003" y="152" text-anchor="middle" font-size="17" font-weight="800" fill="#1f6b40" font-family="Menlo,monospace">slot 10999</text>
  <text x="1003" y="177" text-anchor="middle" font-size="16" fill="#333" font-family="Menlo,monospace">user:1042</text>

  <text x="555" y="252" text-anchor="middle" font-size="19" font-weight="700" fill="#404040">Move a block of slots to a new clerk anytime — the address formula never changes.</text>
</svg>`;

/* SVG 2 — Minimum 6-node cluster topology: 3 primaries + 3 replicas + gossip/voting. */
const topology6 = () => `<svg viewBox="0 0 1110 272" width="1110" height="272" font-family="Arial">
  <defs><marker id="t6A" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#2f7d4f"/></marker></defs>
  <line x1="185" y1="26" x2="925" y2="26" stroke="#336791" stroke-width="3" stroke-dasharray="8 6"/>
  <line x1="185" y1="26" x2="185" y2="62" stroke="#336791" stroke-width="2.5" stroke-dasharray="6 4"/>
  <line x1="555" y1="26" x2="555" y2="62" stroke="#336791" stroke-width="2.5" stroke-dasharray="6 4"/>
  <line x1="925" y1="26" x2="925" y2="62" stroke="#336791" stroke-width="2.5" stroke-dasharray="6 4"/>
  <rect x="315" y="6" width="480" height="38" rx="19" fill="#eef4fa" stroke="#336791" stroke-width="2"/>
  <text x="555" y="31" text-anchor="middle" font-size="17" font-weight="800" fill="#245077">Gossip bus · failure voting (majority = 2 of 3)</text>

  <rect x="30" y="64" width="310" height="76" rx="12" fill="#eef4fa" stroke="#336791" stroke-width="3"/>
  <text x="185" y="95" text-anchor="middle" font-size="20" font-weight="800" fill="#245077">Primary 1 · 10.0.1.5</text>
  <text x="185" y="123" text-anchor="middle" font-size="17" fill="#333" font-family="Menlo,monospace">slots 0 – 5460</text>

  <rect x="400" y="64" width="310" height="76" rx="12" fill="#fff7ef" stroke="#e08a1e" stroke-width="3"/>
  <text x="555" y="95" text-anchor="middle" font-size="20" font-weight="800" fill="#b85a2b">Primary 2 · 10.0.1.6</text>
  <text x="555" y="123" text-anchor="middle" font-size="17" fill="#333" font-family="Menlo,monospace">slots 5461 – 10922</text>

  <rect x="770" y="64" width="310" height="76" rx="12" fill="#eef4fa" stroke="#336791" stroke-width="3"/>
  <text x="925" y="95" text-anchor="middle" font-size="20" font-weight="800" fill="#245077">Primary 3 · 10.0.1.7</text>
  <text x="925" y="123" text-anchor="middle" font-size="17" fill="#333" font-family="Menlo,monospace">slots 10923 – 16383</text>

  <line x1="185" y1="142" x2="185" y2="188" stroke="#2f7d4f" stroke-width="3" marker-end="url(#t6A)"/>
  <text x="199" y="172" font-size="16" font-weight="700" fill="#1f6b40">replicates</text>
  <line x1="555" y1="142" x2="555" y2="188" stroke="#2f7d4f" stroke-width="3" marker-end="url(#t6A)"/>
  <text x="569" y="172" font-size="16" font-weight="700" fill="#1f6b40">auto-failover</text>
  <line x1="925" y1="142" x2="925" y2="188" stroke="#2f7d4f" stroke-width="3" marker-end="url(#t6A)"/>
  <text x="939" y="172" font-size="16" font-weight="700" fill="#1f6b40">replicates</text>

  <rect x="30" y="194" width="310" height="68" rx="12" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="185" y="223" text-anchor="middle" font-size="19" font-weight="800" fill="#1f6b40">Replica 1 · 10.0.1.8</text>
  <text x="185" y="248" text-anchor="middle" font-size="16" fill="#555">per-shard standby (0–5460)</text>

  <rect x="400" y="194" width="310" height="68" rx="12" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="555" y="223" text-anchor="middle" font-size="19" font-weight="800" fill="#1f6b40">Replica 2 · 10.0.1.9</text>
  <text x="555" y="248" text-anchor="middle" font-size="16" fill="#555">promotes if Primary 2 dies</text>

  <rect x="770" y="194" width="310" height="68" rx="12" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="925" y="223" text-anchor="middle" font-size="19" font-weight="800" fill="#1f6b40">Replica 3 · 10.0.1.10</text>
  <text x="925" y="248" text-anchor="middle" font-size="16" fill="#555">per-shard standby (10923–16383)</text>
</svg>`;

/* SVG 3 — Deterministic CRC16 pipeline strip. */
const crcFlow = () => `<svg viewBox="0 0 1110 114" width="1110" height="114" font-family="Arial">
  <defs><marker id="cfA" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#b85a2b"/></marker></defs>
  <rect x="8" y="12" width="218" height="90" rx="12" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <text x="117" y="45" text-anchor="middle" font-size="17" font-weight="700" fill="#245077">Key</text>
  <text x="117" y="80" text-anchor="middle" font-size="21" font-weight="800" fill="#262626" font-family="Menlo,monospace">user:1042</text>
  <line x1="228" y1="57" x2="270" y2="57" stroke="#b85a2b" stroke-width="3" marker-end="url(#cfA)"/>

  <rect x="276" y="12" width="244" height="90" rx="12" fill="#fff7ef" stroke="#e08a1e" stroke-width="2.5"/>
  <text x="398" y="49" text-anchor="middle" font-size="20" font-weight="800" fill="#b85a2b" font-family="Menlo,monospace">CRC16(key)</text>
  <text x="398" y="80" text-anchor="middle" font-size="16" fill="#555">computed locally by client</text>
  <line x1="522" y1="57" x2="564" y2="57" stroke="#b85a2b" stroke-width="3" marker-end="url(#cfA)"/>

  <rect x="570" y="12" width="206" height="90" rx="12" fill="#fff7ef" stroke="#e08a1e" stroke-width="2.5"/>
  <text x="673" y="49" text-anchor="middle" font-size="20" font-weight="800" fill="#b85a2b" font-family="Menlo,monospace">mod 16384</text>
  <text x="673" y="80" text-anchor="middle" font-size="19" font-weight="800" fill="#1f6b40" font-family="Menlo,monospace">= 10999</text>
  <line x1="778" y1="57" x2="820" y2="57" stroke="#b85a2b" stroke-width="3" marker-end="url(#cfA)"/>

  <rect x="826" y="12" width="276" height="90" rx="12" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="964" y="49" text-anchor="middle" font-size="20" font-weight="800" fill="#1f6b40" font-family="Menlo,monospace">10.0.1.7:6379</text>
  <text x="964" y="80" text-anchor="middle" font-size="16" fill="#555">owns slots 10923 – 16383</text>
</svg>`;

/* SVG 4 — Resharding from 3 primaries (~5,461 slots each) to 4 primaries (~4,096 slots each). */
const reshardSvg = () => `<svg viewBox="0 0 1110 312" width="1110" height="312" font-family="Arial">
  <defs><marker id="rsA" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#b85a2b"/></marker></defs>
  <text x="12" y="24" font-size="20" font-weight="800" fill="#404040">Before — 3 primaries (~5,461 slots each)</text>
  <rect x="10" y="36" width="363" height="72" rx="8" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <text x="191" y="66" text-anchor="middle" font-size="19" font-weight="800" fill="#245077">Node 1 · 10.0.1.5</text>
  <text x="191" y="93" text-anchor="middle" font-size="16" fill="#444" font-family="Menlo,monospace">0 – 5460 (5,461)</text>

  <rect x="375" y="36" width="363" height="72" rx="8" fill="#fff7ef" stroke="#e08a1e" stroke-width="2.5"/>
  <text x="556" y="66" text-anchor="middle" font-size="19" font-weight="800" fill="#b85a2b">Node 2 · 10.0.1.6</text>
  <text x="556" y="93" text-anchor="middle" font-size="16" fill="#444" font-family="Menlo,monospace">5461 – 10922 (5,462)</text>

  <rect x="740" y="36" width="360" height="72" rx="8" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="920" y="66" text-anchor="middle" font-size="19" font-weight="800" fill="#1f6b40">Node 3 · 10.0.1.7</text>
  <text x="920" y="93" text-anchor="middle" font-size="16" fill="#444" font-family="Menlo,monospace">10923 – 16383 (5,461)</text>

  <line x1="191" y1="110" x2="191" y2="132" stroke="#b85a2b" stroke-width="3" stroke-dasharray="6 4"/>
  <line x1="556" y1="110" x2="556" y2="132" stroke="#b85a2b" stroke-width="3" stroke-dasharray="6 4"/>
  <line x1="920" y1="110" x2="920" y2="132" stroke="#b85a2b" stroke-width="3" stroke-dasharray="6 4"/>
  <line x1="191" y1="132" x2="964" y2="132" stroke="#b85a2b" stroke-width="3" stroke-dasharray="7 5"/>
  <line x1="964" y1="132" x2="964" y2="224" stroke="#b85a2b" stroke-width="3.5" stroke-dasharray="7 5" marker-end="url(#rsA)"/>
  <text x="978" y="178" font-size="16" font-weight="700" fill="#b85a2b">~4,096 slots</text>

  <rect x="120" y="148" width="660" height="40" rx="20" fill="#fff3c4" stroke="#e08a1e" stroke-width="2"/>
  <text x="450" y="174" text-anchor="middle" font-size="18" font-weight="800" fill="#9a4a12">Add 4th primary → migrate ~4,096 slots (keys move along)</text>

  <text x="12" y="218" font-size="20" font-weight="800" fill="#404040">After — 4 primaries (~4,096 slots each)</text>
  <rect x="10" y="230" width="271" height="74" rx="8" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <text x="145" y="261" text-anchor="middle" font-size="19" font-weight="800" fill="#245077">Node 1 · 10.0.1.5</text>
  <text x="145" y="288" text-anchor="middle" font-size="16" fill="#444">~4,096 slots</text>

  <rect x="283" y="230" width="271" height="74" rx="8" fill="#fff7ef" stroke="#e08a1e" stroke-width="2.5"/>
  <text x="418" y="261" text-anchor="middle" font-size="19" font-weight="800" fill="#b85a2b">Node 2 · 10.0.1.6</text>
  <text x="418" y="288" text-anchor="middle" font-size="16" fill="#444">~4,096 slots</text>

  <rect x="556" y="230" width="271" height="74" rx="8" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="691" y="261" text-anchor="middle" font-size="19" font-weight="800" fill="#1f6b40">Node 3 · 10.0.1.7</text>
  <text x="691" y="288" text-anchor="middle" font-size="16" fill="#444">~4,096 slots</text>

  <rect x="829" y="230" width="271" height="74" rx="8" fill="#f7eef9" stroke="#7a3d9a" stroke-width="3"/>
  <text x="964" y="261" text-anchor="middle" font-size="19" font-weight="800" fill="#632d80">Node 4 · 10.0.1.11</text>
  <text x="964" y="288" text-anchor="middle" font-size="16" font-weight="700" fill="#632d80">~4,096 migrated slots</text>
</svg>`;

/* SVG 5 — MOVED vs ASK sequence diagram. */
const movedVsAsk = () => `<svg viewBox="0 0 1110 222" width="1110" height="222" font-family="Arial">
  <defs>
    <marker id="maB" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#336791"/></marker>
    <marker id="maR" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#c0392b"/></marker>
    <marker id="maG" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#2f7d4f"/></marker>
    <marker id="maO" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#b85a2b"/></marker>
  </defs>

  <rect x="4" y="4" width="544" height="214" rx="12" fill="#f7fafd" stroke="#336791" stroke-width="2.5"/>
  <text x="276" y="32" text-anchor="middle" font-size="20" font-weight="800" fill="#245077">MOVED — permanent slot owner</text>
  <rect x="22" y="46" width="110" height="36" rx="8" fill="#fff" stroke="#336791" stroke-width="2"/>
  <text x="77" y="70" text-anchor="middle" font-size="17" font-weight="700" fill="#245077">Client</text>
  <rect x="218" y="46" width="116" height="36" rx="8" fill="#fff" stroke="#336791" stroke-width="2"/>
  <text x="276" y="70" text-anchor="middle" font-size="17" font-weight="700" fill="#245077">Node A</text>
  <rect x="418" y="46" width="112" height="36" rx="8" fill="#fff" stroke="#2f7d4f" stroke-width="2"/>
  <text x="474" y="70" text-anchor="middle" font-size="17" font-weight="700" fill="#1f6b40">Node B</text>
  <line x1="77" y1="84" x2="77" y2="206" stroke="#c9dbec" stroke-width="2"/>
  <line x1="276" y1="84" x2="276" y2="206" stroke="#c9dbec" stroke-width="2"/>
  <line x1="474" y1="84" x2="474" y2="206" stroke="#c9dbec" stroke-width="2"/>

  <line x1="79" y1="114" x2="270" y2="114" stroke="#336791" stroke-width="2.5" marker-end="url(#maB)"/>
  <text x="176" y="106" text-anchor="middle" font-size="16" fill="#333">1. GET user:1042</text>
  <line x1="274" y1="150" x2="83" y2="150" stroke="#c0392b" stroke-width="2.5" marker-end="url(#maR)"/>
  <text x="176" y="142" text-anchor="middle" font-size="16" font-weight="700" fill="#c0392b">2. MOVED 10999 B</text>
  <line x1="79" y1="190" x2="468" y2="190" stroke="#2f7d4f" stroke-width="3" marker-end="url(#maG)"/>
  <text x="276" y="182" text-anchor="middle" font-size="16" font-weight="700" fill="#1f6b40" paint-order="stroke" stroke="#f7fafd" stroke-width="6" stroke-linejoin="round">3. Refresh map, then GET</text>

  <rect x="562" y="4" width="544" height="214" rx="12" fill="#fffaf4" stroke="#e08a1e" stroke-width="2.5"/>
  <text x="834" y="32" text-anchor="middle" font-size="20" font-weight="800" fill="#b85a2b">ASK — one-time during migration</text>
  <rect x="580" y="46" width="110" height="36" rx="8" fill="#fff" stroke="#e08a1e" stroke-width="2"/>
  <text x="635" y="70" text-anchor="middle" font-size="17" font-weight="700" fill="#b85a2b">Client</text>
  <rect x="776" y="46" width="116" height="36" rx="8" fill="#fff" stroke="#e08a1e" stroke-width="2"/>
  <text x="834" y="70" text-anchor="middle" font-size="17" font-weight="700" fill="#b85a2b">Node A</text>
  <rect x="976" y="46" width="112" height="36" rx="8" fill="#fff" stroke="#2f7d4f" stroke-width="2"/>
  <text x="1032" y="70" text-anchor="middle" font-size="17" font-weight="700" fill="#1f6b40">Node B</text>
  <line x1="635" y1="84" x2="635" y2="206" stroke="#ecd6be" stroke-width="2"/>
  <line x1="834" y1="84" x2="834" y2="206" stroke="#ecd6be" stroke-width="2"/>
  <line x1="1032" y1="84" x2="1032" y2="206" stroke="#ecd6be" stroke-width="2"/>

  <line x1="637" y1="114" x2="828" y2="114" stroke="#b85a2b" stroke-width="2.5" marker-end="url(#maO)"/>
  <text x="734" y="106" text-anchor="middle" font-size="16" fill="#333">1. GET user:1042</text>
  <line x1="832" y1="150" x2="641" y2="150" stroke="#c0392b" stroke-width="2.5" marker-end="url(#maR)"/>
  <text x="734" y="142" text-anchor="middle" font-size="16" font-weight="700" fill="#c0392b">2. ASK 10999 B</text>
  <line x1="637" y1="190" x2="1026" y2="190" stroke="#2f7d4f" stroke-width="3" marker-end="url(#maG)"/>
  <text x="834" y="182" text-anchor="middle" font-size="16" font-weight="700" fill="#1f6b40" paint-order="stroke" stroke="#fffaf4" stroke-width="6" stroke-linejoin="round">3. ASKING + GET (keep map)</text>
</svg>`;

/* SVG 6 — Broad hot-shard tag (left) vs narrow per-user tag (right), aligned with vsd below. */
const hashTagSvg = () => `<svg viewBox="0 0 1110 218" width="1110" height="218" font-family="Arial">
  <rect x="4" y="4" width="544" height="210" rx="12" fill="#fdf0ee" stroke="#c0392b" stroke-width="2.5"/>
  <text x="276" y="34" text-anchor="middle" font-size="20" font-weight="800" fill="#a52a1d">✗ Broad tag: {global} breaks sharding</text>
  <text x="276" y="68" text-anchor="middle" font-size="18" fill="#262626" font-family="Menlo,monospace"><tspan font-weight="800" fill="#c0392b">{global}</tspan>:orders <tspan fill="#888">·</tspan> <tspan font-weight="800" fill="#c0392b">{global}</tspan>:users</text>
  <text x="276" y="98" text-anchor="middle" font-size="16" fill="#555" font-family="Menlo,monospace">CRC16("global") → 1 slot on 1 node</text>

  <rect x="26" y="122" width="154" height="72" rx="8" fill="#c0392b" fill-opacity=".22" stroke="#c0392b" stroke-width="3"/>
  <text x="103" y="152" text-anchor="middle" font-size="16" font-weight="800" fill="#a52a1d">Shard 1 · FULL</text>
  <text x="103" y="180" text-anchor="middle" font-size="16" font-weight="700" fill="#a52a1d">100% of dataset</text>

  <rect x="199" y="122" width="154" height="72" rx="8" fill="#fff" stroke="#bfbfbf" stroke-width="2" stroke-dasharray="6 4"/>
  <text x="276" y="152" text-anchor="middle" font-size="16" font-weight="700" fill="#777">Shard 2</text>
  <text x="276" y="180" text-anchor="middle" font-size="16" fill="#888">idle</text>

  <rect x="372" y="122" width="154" height="72" rx="8" fill="#fff" stroke="#bfbfbf" stroke-width="2" stroke-dasharray="6 4"/>
  <text x="449" y="152" text-anchor="middle" font-size="16" font-weight="700" fill="#777">Shard 3</text>
  <text x="449" y="180" text-anchor="middle" font-size="16" fill="#888">idle</text>

  <rect x="562" y="4" width="544" height="210" rx="12" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="834" y="34" text-anchor="middle" font-size="20" font-weight="800" fill="#1f6b40">✓ Narrow tag: one user / tenant</text>
  <text x="834" y="68" text-anchor="middle" font-size="18" fill="#262626" font-family="Menlo,monospace"><tspan font-weight="800" fill="#1f6b40">{u1042}</tspan>:profile <tspan fill="#888">·</tspan> <tspan font-weight="800" fill="#1f6b40">{u1042}</tspan>:sessions</text>
  <text x="834" y="98" text-anchor="middle" font-size="16" fill="#555" font-family="Menlo,monospace">CRC16("u1042") mod 16384 = slot 15977</text>

  <rect x="584" y="122" width="154" height="72" rx="8" fill="#fff" stroke="#2f7d4f" stroke-width="2"/>
  <rect x="586" y="156" width="150" height="36" rx="6" fill="#2f7d4f" opacity=".3"/>
  <text x="661" y="148" text-anchor="middle" font-size="16" font-weight="700" fill="#1f6b40">Shard 1</text>
  <text x="661" y="180" text-anchor="middle" font-size="16" fill="#333">u5012 · u6004</text>

  <rect x="757" y="122" width="154" height="72" rx="8" fill="#fff" stroke="#2f7d4f" stroke-width="2"/>
  <rect x="759" y="156" width="150" height="36" rx="6" fill="#2f7d4f" opacity=".3"/>
  <text x="834" y="148" text-anchor="middle" font-size="16" font-weight="700" fill="#1f6b40">Shard 2</text>
  <text x="834" y="180" text-anchor="middle" font-size="16" fill="#333">u2009 · u4088</text>

  <rect x="930" y="122" width="154" height="72" rx="8" fill="#fff" stroke="#2f7d4f" stroke-width="2"/>
  <rect x="932" y="156" width="150" height="36" rx="6" fill="#2f7d4f" opacity=".3"/>
  <text x="1007" y="148" text-anchor="middle" font-size="16" font-weight="700" fill="#1f6b40">Shard 3</text>
  <text x="1007" y="180" text-anchor="middle" font-size="16" fill="#333">u1042 · u3001</text>
</svg>`;

/* SVG 7 — Classic PUBLISH broadcast vs Sharded SPUBLISH (Redis 7.0+). */
const pubsubSvg = () => `<svg viewBox="0 0 1110 248" width="1110" height="248" font-family="Arial">
  <defs>
    <marker id="psR" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#c0392b"/></marker>
    <marker id="psG" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#2f7d4f"/></marker>
  </defs>

  <rect x="4" y="4" width="544" height="240" rx="12" fill="#fdf0ee" stroke="#c0392b" stroke-width="2.5"/>
  <text x="276" y="34" text-anchor="middle" font-size="20" font-weight="800" fill="#a52a1d">Classic PUBLISH — broadcasts to every node</text>
  <rect x="20" y="100" width="96" height="52" rx="10" fill="#fff" stroke="#404040" stroke-width="2"/>
  <text x="68" y="132" text-anchor="middle" font-size="17" font-weight="700" fill="#333">Client</text>
  <line x1="118" y1="126" x2="188" y2="126" stroke="#c0392b" stroke-width="3" marker-end="url(#psR)"/>
  <text x="153" y="114" text-anchor="middle" font-size="16" font-weight="700" fill="#a52a1d">PUB</text>

  <rect x="194" y="100" width="112" height="52" rx="10" fill="#fff" stroke="#c0392b" stroke-width="2.5"/>
  <text x="250" y="132" text-anchor="middle" font-size="18" font-weight="800" fill="#a52a1d">Node 1</text>

  <line x1="308" y1="116" x2="394" y2="82" stroke="#c0392b" stroke-width="3" marker-end="url(#psR)"/>
  <line x1="308" y1="136" x2="394" y2="170" stroke="#c0392b" stroke-width="3" marker-end="url(#psR)"/>
  <text x="350" y="134" text-anchor="middle" font-size="16" font-weight="700" fill="#a52a1d">bus</text>

  <rect x="400" y="54" width="128" height="48" rx="10" fill="#fff" stroke="#c0392b" stroke-width="2.5"/>
  <text x="464" y="84" text-anchor="middle" font-size="18" font-weight="800" fill="#a52a1d">Node 2</text>
  <rect x="400" y="148" width="128" height="48" rx="10" fill="#fff" stroke="#c0392b" stroke-width="2.5"/>
  <text x="464" y="178" text-anchor="middle" font-size="18" font-weight="800" fill="#a52a1d">Node 3</text>
  <text x="276" y="228" text-anchor="middle" font-size="17" font-weight="700" fill="#a52a1d">Traffic grows with the cluster instead of dividing</text>

  <rect x="562" y="4" width="544" height="240" rx="12" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="834" y="34" text-anchor="middle" font-size="20" font-weight="800" fill="#1f6b40">Sharded SPUBLISH (7.0+) — 1 shard only</text>
  <rect x="578" y="100" width="96" height="52" rx="10" fill="#fff" stroke="#404040" stroke-width="2"/>
  <text x="626" y="132" text-anchor="middle" font-size="17" font-weight="700" fill="#333">Client</text>
  <line x1="676" y1="126" x2="722" y2="126" stroke="#2f7d4f" stroke-width="3" marker-end="url(#psG)"/>

  <rect x="728" y="100" width="146" height="52" rx="10" fill="#fff7ef" stroke="#e08a1e" stroke-width="2.5"/>
  <text x="801" y="132" text-anchor="middle" font-size="17" font-weight="800" fill="#b85a2b" font-family="Menlo,monospace">CRC16(ch)</text>
  <line x1="876" y1="126" x2="948" y2="126" stroke="#2f7d4f" stroke-width="3" marker-end="url(#psG)"/>

  <rect x="954" y="48" width="134" height="44" rx="8" fill="#fff" stroke="#bfbfbf" stroke-width="2" stroke-dasharray="5 4"/>
  <text x="1021" y="76" text-anchor="middle" font-size="17" fill="#888">Node 1</text>
  <rect x="954" y="104" width="134" height="46" rx="8" fill="#fff" stroke="#2f7d4f" stroke-width="3"/>
  <text x="1021" y="133" text-anchor="middle" font-size="18" font-weight="800" fill="#1f6b40">Node 2 ✓</text>
  <rect x="954" y="162" width="134" height="44" rx="8" fill="#fff" stroke="#bfbfbf" stroke-width="2" stroke-dasharray="5 4"/>
  <text x="1021" y="190" text-anchor="middle" font-size="17" fill="#888">Node 3</text>
  <text x="834" y="228" text-anchor="middle" font-size="17" font-weight="700" fill="#1f6b40">Channel hashes like a key (clients must use it)</text>
</svg>`;

/* Line icons for icards (Slide 13). */
const icDb = iconSvg('<ellipse cx="12" cy="5" rx="9" ry="3"/><path d="M3 5v14c0 1.7 4 3 9 3s9-1.3 9-3V5"/><path d="M3 12c0 1.7 4 3 9 3s9-1.3 9-3"/>', '#336791');
const icPub = iconSvg('<path d="M4.9 19.1C1 15.2 1 8.8 4.9 4.9"/><path d="M7.8 16.2c-2.3-2.3-2.3-6.1 0-8.5"/><circle cx="12" cy="12" r="2"/><path d="M16.2 7.8c2.3 2.3 2.3 6.1 0 8.5"/><path d="M19.1 4.9C23 8.8 23 15.2 19.1 19.1"/>', '#b85a2b');
const icScan = iconSvg('<circle cx="11" cy="11" r="7"/><path d="M21 21l-4.3-4.3"/><path d="M8 11h6"/>', '#2f7d4f');
const icOps = iconSvg('<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 1 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 1 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 1 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9c.26.6.85 1 1.51 1H21a2 2 0 1 1 0 4h-.09c-.66 0-1.25.4-1.51 1z"/>', '#c0392b');

export const slides = lamDeck({ chuong: 'Chapter 11 — Scaling', bai: '11.4' }, [
  {
    cover: true,
    t: 'Cluster: 16384 slots<br>and what they cost you',
    sub: 'Automatic sharding, MOVED & ASK, CROSSSLOT,<br>hash tags — and when not to use Cluster.',
  },

  {
    t: 'What you will get from this lesson',
    to: true,
    giua: true,
    body: `${steps([
      `<b>The slot map:</b> how ${c('CRC16(key) mod 16384')} shards keys across 6+ nodes`,
      `<b>Client routing:</b> cached slot maps, ${c('MOVED')} and ${c('ASK')} redirects`,
      `<b>Multi-key breakage:</b> why ${c('CROSSSLOT')} happens and how ${c('{hash tags}')} fix — or ruin — it`,
      `<b>Hidden costs:</b> DB 0 only, broadcast Pub/Sub, per-node ${c('SCAN')}/${c('DBSIZE')}, and ops risk`,
      `<b>The big pitfall:</b> why Cluster only solves “bigger than one machine’s RAM”`,
    ])}
${two(
  box('Core trade-off', 'Redis Cluster changes what Redis <b>is</b> in ways that break working code — what you give up matters as much as sharding.', 'lam'),
  box('When you actually need it', 'Cluster solves one problem well: a working set bigger than one host’s RAM. Check TTLs, encodings, and stream limits first.', 'xanh'),
)}`,
  },

  {
    t: 'Everyday example first: 16,384 post-office boxes',
    body: `${postBoxes()}
<p style="font-size:22px;margin:0">Instead of assigning keys directly to servers, Redis places every key into one of <b>16,384 fixed slots</b>. Each server simply owns a range of slots.</p>
${two(
  box('Why slots instead of nodes?', 'When you add a machine, you only move <b>slot ownership</b> — keys keep the same slot number forever.', 'xanh'),
  box('Why 16,384?', 'Large enough to spread evenly across hundreds of nodes, yet small enough that its bitmap fits inside a cluster heartbeat.', 'lam'),
)}`,
  },

  {
    t: 'The slot map: 6 nodes is the practical minimum',
    body: `${topology6()}
${two(
  box('Per-shard replicas & failover', 'No Sentinel here: nodes themselves detect failures and vote. If Primary 2 dies, Replica 2 promotes itself while Shards 1 and 3 keep serving their slots.', 'xanh'),
  box('Why 3 primaries (6 nodes) minimum?', 'Failure detection needs a <b>majority vote</b> among primaries. Two primaries cannot form a majority when one is the suspect — so 3 primaries + 3 replicas is the smallest fault-tolerant cluster.', 'do2'),
)}`,
  },

  {
    t: 'Creating a cluster and inspecting shards',
    body: `${runRedis(`redis-cli --cluster create 10.0.1.5:6379 10.0.1.6:6379 10.0.1.7:6379 \\
  10.0.1.8:6379 10.0.1.9:6379 10.0.1.10:6379 --cluster-replicas 1
redis-cli -c -p 6379 CLUSTER INFO | head -4
redis-cli -c -p 6379 CLUSTER SHARDS | paste - - | grep -E "slots|^id|role"`, `[OK] All 16384 slots covered.
cluster_enabled:1
cluster_state:ok
cluster_slots_assigned:16384
cluster_known_nodes:6
slots\t0 5460
role\tmaster
slots\t5461 10922
role\tmaster
slots\t10923 16383
role\tmaster`, { hl: [2], hlOut: [1, 4, 5] })}
${box('Three equal ranges', `With ${c('--cluster-replicas 1')}, Redis pairs 3 masters and 3 replicas (6 nodes) and splits slots 0–16383 into ~5,461 slots per master.`, 'lam')}`,
  },

  {
    t: 'Mapping keys to slots with CRC16',
    body: `${crcFlow()}
${runRedis(`redis-cli -c -p 6379 CLUSTER KEYSLOT user:1042
redis-cli -c -p 6379 CLUSTER KEYSLOT session:a1
redis-cli -c -p 6379 CLUSTER COUNTKEYSINSLOT 10999`, `(integer) 10999
(integer) 2407
(integer) 1841`, { hlOut: [1, 3] })}
${two(
  box('Deterministic & client-side', `Anyone computes ${c('CRC16(key) mod 16384')} locally without asking a server — ${c('user:1042')} is <b>always</b> slot 10999.`, 'xanh'),
  box('Many keys share each slot', `Slots are buckets, not single keys: here slot 10999 alone holds <b>1,841 keys</b> on ${c('10.0.1.7')}, moving together if resharded.`, 'lam'),
)}`,
  },

  {
    t: 'Resharding: moving slots, not individual keys',
    body: `${reshardSvg()}
${box('How a cluster grows', 'Conceptually you migrate <b>slots</b>, and every key inside those slots moves with them. Adding a 4th primary takes about <b>4,096 slots</b> from the existing three (~5,461 → ~4,096 each), while the key-to-slot formula never changes.', 'lam')}`,
  },

  {
    t: 'MOVED in action: why the client does the work',
    body: `${runRedis(`# Without -c: redis-cli does not follow redirects, so you see the mechanism
redis-cli -p 6379 GET user:1042
redis-cli -p 6379 GET session:a1
# With -c: it follows the redirect and reports it
redis-cli -c -p 6379 GET user:1042`, `(error) MOVED 10999 10.0.1.7:6379
"cached-value"
-> Redirected to slot [10999] located at 10.0.1.7:6379
"cached-value"`, { hl: [2, 5], hlOut: [1, 3] })}
${two(
  box('Nodes never proxy requests', `Node ${c('10.0.1.5')} does <b>not</b> forward your ${c('GET')}. It replies ${c('MOVED 10999 10.0.1.7:6379')} and expects the client to reconnect directly.`, 'lam'),
  box('Steady state = zero redirects', `A cluster-aware client caches ${c('CLUSTER SHARDS')}, computes CRC16 locally, and connects straight to the owner. Redirects only repair stale maps.`, 'xanh'),
)}`,
  },

  {
    t: 'MOVED vs ASK: permanent vs mid-migration',
    body: `${movedVsAsk()}
${bang(['Aspect', 'MOVED', 'ASK'], [
  ['Meaning', '“Permanently, go there” — slot lives on another node', '“Just this once, go there” — slot is mid-migration'],
  ['Extra step', 'None — resend the command to the target node', `Send ${c('ASKING')} first, then the command`],
  ['Slot map cache', '<b>Refresh the whole map</b> (usually several slots moved)', '<b>Do NOT update</b> — migration has not finished'],
], { crit: true, co: 18 })}`,
  },

  {
    t: 'Client requirements: cluster-aware & multiple seeds',
    body: `${vsd(
      `<ul style="font-size:20px;margin:0">
<li><b>Non-cluster client:</b> hits ${c('MOVED')} on most keys</li>
<li>Either throws an error or follows a redirect on <b>every command</b> — doubling every round trip</li>
<li>“It seems to work” is the <b>worst failure mode</b></li>
<li><b>One seed node:</b> if that machine is down, new clients cannot bootstrap</li>
</ul>`,
      `<ul style="font-size:20px;margin:0">
<li><b>Cluster-aware client:</b> calls ${c('CLUSTER SHARDS')} once and caches the full slot map</li>
<li>Computes ${c('CRC16')} locally → connects directly to the right shard (0 redirects)</li>
<li>Refreshes map only when ${c('MOVED')} arrives</li>
<li><b>Several seed nodes:</b> bootstraps from any survivor and discovers the rest</li>
</ul>`,
      '✗ Fragile client setup',
      '✓ Production client setup',
    )}
${box('Hidden deploy-time outage', 'A single seed address looks healthy for months while running instances stay connected — then fails completely during a deploy if that one seed machine is down.', 'do2')}`,
  },

  {
    t: 'What breaks your code: multi-key commands',
    body: `${runRedis(`redis-cli -c -p 6379 MSET user:1 a user:2 b
redis-cli -c -p 6379 SINTER tag:redis tag:docker
# Hash tags force keys into the same slot
redis-cli -c -p 6379 CLUSTER KEYSLOT '{u1042}:profile'
redis-cli -c -p 6379 CLUSTER KEYSLOT '{u1042}:sessions'
redis-cli -c -p 6379 MSET '{u1042}:profile' a '{u1042}:sessions' b
redis-cli -c -p 6379 MGET '{u1042}:profile' '{u1042}:sessions'`, `(error) CROSSSLOT Keys in request don't hash to the same slot
(error) CROSSSLOT Keys in request don't hash to the same slot
(integer) 15977
(integer) 15977
OK
1) "a"
2) "b"`, { hl: [1, 2, 6, 7], hlOut: [1, 2, 3, 4] })}
${box('Design constraint, not a config flag', `${c('MGET')}, ${c('MSET')}, ${c('SINTER')}, ${c('ZUNIONSTORE')}, ${c('SMOVE')}, ${c('LMOVE')}, ${c('RENAME')}, ${c('MULTI')}, and multi-key Lua all return ${c('CROSSSLOT')} across slots.`, 'do2')}`,
  },

  {
    t: 'Hash tags {…}: escape hatch and hot-shard trap',
    body: `${hashTagSvg()}
${vsd(
  `<p style="font-size:20px;margin:0">Tagging too broadly — like ${c('{global}')} — forces every matching key onto <b>one slot on one node</b>, re-creating the single-machine limit Cluster exists to solve.</p>`,
  `<p style="font-size:20px;margin:0">Only the text inside the <b>first ${c('{…}')}</b> is hashed. Tag by something genuinely small and self-contained: <b>one user</b>, <b>one tenant</b>, or <b>one document</b>.</p>`,
  '✗ Avoid broad tags',
  '✓ Tag small scopes',
)}`,
  },

  {
    t: 'Four more things Cluster makes you give up',
    body: `${icards([
      [icDb, 'Multiple databases', `${c('SELECT')} only accepts <b>0</b>. Code using DBs 1–15 as namespaces (Lesson 2.5) must be rewritten with key prefixes first.`],
      [icPub, 'Cheap Pub/Sub', `Classic ${c('PUBLISH')} broadcasts to every node over the cluster bus. ${c('SPUBLISH')}/${c('SSUBSCRIBE')} (7.0) fix it — if clients adopt them (8.1).`],
      [icScan, 'Whole-keyspace commands', `${c('KEYS')}, ${c('SCAN')}, ${c('DBSIZE')}, ${c('FLUSHALL')} and ${c('--bigkeys')} answer for <b>one node</b>. Run across all primaries and combine.`],
      [icOps, 'Operational simplicity', `6+ processes, routine resharding, plus new failures: split brain, stuck migration, and partial slot coverage.`],
    ], 2, { fs: 19 })}
${box('Permanent lifestyle change', 'Moving to Cluster means trading a simple single-instance store for a distributed system with new rules across app code and operations.', 'lam')}`,
  },

  {
    t: 'Pub/Sub broadcast & full-coverage trade-off',
    body: `${pubsubSvg()}
${bang(['cluster-require-full-coverage', 'If any slot is uncovered', 'What you trade'], [
  [c('yes') + ' (default)', 'The entire cluster stops serving all queries', 'Protects correctness — prevents partial views'],
  [c('no'), 'Healthy shards keep serving their owned slots', 'Trades correctness for higher availability'],
], { crit: true, co: 18 })}`,
  },

  {
    t: 'Operating a cluster: check, rebalance, call',
    body: `${runRedis(`redis-cli --cluster check 10.0.1.5:6379 | tail -4
redis-cli --cluster rebalance 10.0.1.5:6379 --cluster-use-empty-masters
redis-cli --cluster call 10.0.1.5:6379 DBSIZE
redis-cli -c -p 6379 CLUSTER COUNTKEYSINSLOT 10999`, `[OK] All nodes agree about slots configuration.
>>> Check for open slots...
>>> Check slots coverage...
[OK] All 16384 slots covered.
>>> Rebalancing across 4 nodes. Total weight = 4.00
Moving 4096 slots from 10.0.1.5:6379 to 10.0.1.11:6379
10.0.1.5:6379: 614203
10.0.1.6:6379: 609841
10.0.1.7:6379: 617992
(integer) 1841`, { hl: [2, 3], hlOut: [4, 6, 7, 8, 9] })}
${box('Your daily cluster toolkit', `<span style="white-space:nowrap">${c('--cluster check')}</span> checks slot agreement &amp; coverage · <span style="white-space:nowrap">${c('--cluster rebalance')}</span> shifts slots to new masters · <span style="white-space:nowrap">${c('--cluster call')}</span> runs one command across every primary.`, 'lam')}`,
  },

  {
    t: 'Pitfall: Cluster only solves one problem',
    body: `${bang(['Symptom', 'Cluster fixes it?', 'What actually fixes it'], [
  ['Slow instance / stalls', '<span class="do">No</span> — 6 nodes each still stall on O(N)', `Fix blocking O(N) commands like ${c('KEYS')} (Lesson 6.5)`],
  ['One hot key', '<span class="do">No</span> — 1 key = 1 slot = 1 node; 5 idle', 'Local cache, read replicas, or split the key design'],
  ['Heavy read load', '<span class="do">Overkill</span> — adds 6 nodes + CROSSSLOT', 'Plain read replicas (far simpler, same relief)'],
  ['RAM looks full', '<span class="do">Check first</span> — may just be wasted RAM', 'TTLs (2.2), hash bucketing (5.2), stream retention (8.2)'],
  ['Working set &gt; 1 host RAM', '<span class="xanh">Yes</span> — the exact problem Cluster solves', 'Measure first, then adopt Cluster with eyes open'],
], { crit: true, co: 20 })}
${two(
  box('Try cheap RAM fixes first', 'Missing TTLs (2.2), hash bucketing (5.2), and tighter stream retention (8.2) routinely reclaim <b>over half an instance</b> at zero operational cost.', 'xanh'),
  box('Enter Cluster with eyes open', `Adopt Cluster only after proving one host cannot hold the working set — accepting ${c('CROSSSLOT')}, hash tags, per-node ${c('SCAN')}, and resharding permanently.`, 'do2'),
)}`,
  },

  {
    t: 'Exercise: hash tags, ASK, and the hot key',
    body: `${steps([
      `On a 3-primary cluster, ${c('MSET user:1 a user:2 b')} fails with ${c('CROSSSLOT')}. How should you name a user’s profile and sessions keys so ${c('MGET')} succeeds without creating a hot shard?`,
      `Your client receives ${c('ASK 10999 10.0.1.11:6379')}. What exact steps must it take, and should it update its cached slot map?`,
      `One hot key maxes out CPU on a single Redis server. Why will migrating to a 6-node Cluster fail to solve it?`,
    ])}
${box('Solutions', `<b>1)</b> Add a narrow per-user hash tag: ${c('{u1042}:profile')} and ${c('{u1042}:sessions')} (both hash ${c('u1042')} → slot 15977). Never use a broad tag like ${c('{global}')}.<br><b>2)</b> Send ${c('ASKING')} first, then resend the command to ${c('10.0.1.11:6379')} — and do <b>not</b> update the slot map (the slot is still migrating).<br><b>3)</b> That hot key lives in <b>one slot on one node</b>; that node stays the bottleneck while the other five idle.`, 'xanh')}`,
  },

  {
    t: 'Key terms at a glance',
    body: `${cards([
      ['Hash slot', 'One of <b>16,384 buckets</b> each key maps to; each primary owns a range of slots.'],
      ['CRC16', `${c('CRC16(key) mod 16384')} computes a key’s slot deterministically on the client.`],
      ['MOVED', 'Permanent redirect: the slot lives on another node — <b>refresh the whole slot map</b>.'],
      ['ASK', `One-time redirect mid-migration: send ${c('ASKING')} first and <b>do not</b> update the map.`],
      ['Hash tag', `Braces ${c('{…}')} in a key force keys into one slot so multi-key commands stay legal.`],
      ['CROSSSLOT', 'The error when a multi-key command touches keys that hash to different slots.'],
    ], 3)}
${box('Three things to remember', `<b>1)</b> Clients compute ${c('CRC16 mod 16384')} locally — ${c('MOVED')}/${c('ASK')} only repair stale maps. <b>2)</b> Multi-key commands need one slot; narrow ${c('{hash tags}')} rescue them, broad tags ruin sharding. <b>3)</b> Cluster only solves “dataset bigger than one machine” — check TTLs, encodings, and stream retention first.`, 'lam')}`,
  },

  {
    t: 'Check yourself',
    to: true,
    giua: true,
    body: `<ol>
<li>Why is <b>3 primaries + 3 replicas (6 nodes)</b> the smallest practical Redis Cluster?</li>
<li>How must a client react differently to ${c('MOVED')} versus ${c('ASK')}?</li>
<li>Why is Cluster usually the wrong fix for a slow instance or a single hot key?</li>
</ol>
${box('Answers', `<b>1)</b> Failure detection needs a majority vote among primaries (2 primaries cannot form a majority if one is suspect), and each shard needs a replica for failover. <b>2)</b> ${c('MOVED')} is permanent → refresh the entire slot map; ${c('ASK')} is temporary mid-migration → send ${c('ASKING')} then the command, without updating the map. <b>3)</b> Blocking O(N) commands still stall whichever shard they hit, and a hot key lives in exactly one slot on one node.`, 'xanh')}`,
  },

  {
    t: 'Summary',
    to: true,
    giua: true,
    body: `<ul>
<li>Every key hashes via ${c('CRC16(key) mod 16384')}; cluster-aware clients connect directly</li>
<li>${c('MOVED')} and ${c('ASK')} repair stale maps — non-cluster clients “work, badly”</li>
<li>Multi-key commands need 1 slot; broad ${c('{hash tags}')} break sharding</li>
<li>Cluster costs DB 1–15, broadcast Pub/Sub, global ${c('SCAN')}, and 6+ nodes</li>
<li>Solves only <b>“bigger than one machine”</b> — try TTLs, encodings &amp; stream limits first</li>
</ul>
${box('Practice', 'Build a 6-node cluster, trigger <b>MOVED</b> &amp; <b>CROSSSLOT</b>, fix with hash tags, rebalance, and fail over a primary on Code Lab — <b>cuongthai.com/code-lab/redis</b>', 'lam')}`,
  },
]);
