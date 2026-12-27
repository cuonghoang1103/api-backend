/**
 * mgo-06-4 — MongoDB · Chapter 6 · Lesson 6.4 "Read concern, read preference and causal consistency" (slide EN).
 * Nguồn: ngu-canh/bai-web.html (MongoDB 8.0, 3-member replica set rs3.sh & _demo/node/nhan-qua.mjs).
 */
import { lamDeck, js, term, runMongo, bang, two, cot, box, cards, icards, iconSvg, steps, layers, vsd, c, cap } from './_mgo-chung.mjs';

export const deck = {
  key: 'mgo-06-4',
  code: 'MGO 6.4',
  title: 'Read concern, read preference & causal consistency',
  sub: 'local · majority · snapshot · linearizable · readPreference · causal sessions',
};

/* 1. Ẩn dụ đời thường: tỉ giá ở ngân hàng (1110 × 345). */
const bankSvg = () => `<svg viewBox="0 0 1110 345" width="1110" height="345" font-family="Arial">
  <defs><marker id="mb1" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#b85a2b"/></marker></defs>
  <rect x="8" y="6" width="684" height="332" rx="14" fill="#f8fafc" stroke="#336791" stroke-width="2.5" stroke-dasharray="8 5"/>
  <text x="350" y="36" text-anchor="middle" font-size="20" font-weight="800" fill="#245077">Bank Head Office (Primary)</text>
  <g>
    <rect x="28" y="52" width="310" height="122" rx="11" fill="#fff7ef" stroke="#e08a1e" stroke-width="2.5"/>
    <text x="183" y="82" text-anchor="middle" font-size="19" font-weight="800" fill="#b85a2b">Lobby board (local)</text>
    <text x="183" y="114" text-anchor="middle" font-size="17" fill="#404040">Updates as dealer types</text>
    <text x="183" y="140" text-anchor="middle" font-size="16" fill="#666">figure might still be corrected</text>
  </g>
  <g>
    <rect x="362" y="52" width="310" height="122" rx="11" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
    <text x="517" y="82" text-anchor="middle" font-size="19" font-weight="800" fill="#1f6b40">Official sheet (majority)</text>
    <text x="517" y="114" text-anchor="middle" font-size="17" fill="#404040">Printed only once confirmed</text>
    <text x="517" y="140" text-anchor="middle" font-size="16" fill="#666">confirmed rate will not vanish</text>
  </g>
  <g>
    <rect x="28" y="194" width="310" height="122" rx="11" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
    <text x="183" y="224" text-anchor="middle" font-size="19" font-weight="800" fill="#245077">9:00 AM photo (snapshot)</text>
    <text x="183" y="256" text-anchor="middle" font-size="17" fill="#404040">All currencies at one instant</text>
    <text x="183" y="282" text-anchor="middle" font-size="16" fill="#666">consistent across every query</text>
  </g>
  <g>
    <rect x="362" y="194" width="310" height="122" rx="11" fill="#fdf0ee" stroke="#c0392b" stroke-width="2.5"/>
    <text x="517" y="224" text-anchor="middle" font-size="19" font-weight="800" fill="#a52a1d">Phone check (linearizable)</text>
    <text x="517" y="256" text-anchor="middle" font-size="17" fill="#404040">Supervisor confirms right now</text>
    <text x="517" y="282" text-anchor="middle" font-size="16" fill="#666">slow; fails if phone line is down</text>
  </g>
  <line x1="696" y1="172" x2="778" y2="172" stroke="#b85a2b" stroke-width="3" stroke-dasharray="7 5" marker-end="url(#mb1)"/>
  <text x="738" y="156" text-anchor="middle" font-size="16" font-weight="700" fill="#b85a2b">email</text>
  <text x="738" y="198" text-anchor="middle" font-size="16" fill="#666">(lag)</text>
  <g>
    <rect x="786" y="60" width="316" height="224" rx="14" fill="#fffaf5" stroke="#b85a2b" stroke-width="3"/>
    <text x="944" y="102" text-anchor="middle" font-size="21" font-weight="800" fill="#b85a2b">Small branch across town</text>
    <rect x="806" y="118" width="276" height="34" rx="7" fill="#f3f0ea" stroke="#e3dccf" stroke-width="1.5"/>
    <text x="944" y="141" text-anchor="middle" font-size="16" font-weight="700" fill="#7a3d12" font-family="Menlo,monospace">readPreference: secondary</text>
    <text x="944" y="188" text-anchor="middle" font-size="18" fill="#404040">Shows rate received by email</text>
    <text x="944" y="216" text-anchor="middle" font-size="18" fill="#404040">this morning — maybe 1 hr old</text>
    <text x="944" y="256" text-anchor="middle" font-size="16" fill="#666">closer, but reads the past</text>
  </g>
</svg>`;

/* 2. Hai nút độc lập: Read concern vs Read preference (1110 × 310). */
const dialsSvg = () => `<svg viewBox="0 0 1110 310" width="1110" height="310" font-family="Arial">
  <defs><marker id="md1" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#336791"/></marker>
  <marker id="md2" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#b85a2b"/></marker></defs>
  <rect x="8" y="8" width="520" height="294" rx="14" fill="#eef4fa" stroke="#336791" stroke-width="3"/>
  <text x="268" y="42" text-anchor="middle" font-size="22" font-weight="800" fill="#245077">DIAL 1 · READ CONCERN</text>
  <text x="268" y="70" text-anchor="middle" font-size="18" fill="#404040">“Which version of the data may I see?”</text>
  <line x1="36" y1="162" x2="496" y2="162" stroke="#336791" stroke-width="3" marker-end="url(#md1)"/>
  <rect x="38" y="100" width="142" height="48" rx="8" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2"/>
  <text x="109" y="130" text-anchor="middle" font-size="16" font-weight="800" fill="#1f6b40">snapshot (t1)</text>
  <rect x="196" y="100" width="132" height="48" rx="8" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2"/>
  <text x="262" y="130" text-anchor="middle" font-size="17" font-weight="800" fill="#1f6b40">majority</text>
  <rect x="344" y="100" width="146" height="48" rx="8" fill="#fff7ef" stroke="#e08a1e" stroke-width="2"/>
  <text x="417" y="130" text-anchor="middle" font-size="16" font-weight="800" fill="#b85a2b">local (newest)</text>
  <text x="109" y="192" text-anchor="middle" font-size="16" fill="#555">pinned past</text>
  <text x="262" y="192" text-anchor="middle" font-size="16" fill="#1f6b40">safe, durable</text>
  <text x="417" y="192" text-anchor="middle" font-size="16" fill="#c0392b">may roll back</text>
  <rect x="44" y="218" width="448" height="42" rx="8" fill="#fdf0ee" stroke="#c0392b" stroke-width="2"/>
  <text x="268" y="245" text-anchor="middle" font-size="17" font-weight="700" fill="#a52a1d">linearizable = newest + majority-verified</text>
  <text x="268" y="286" text-anchor="middle" font-size="16" fill="#555">Controls durability &amp; consistency of returned data</text>

  <circle cx="555" cy="155" r="22" fill="#e08a1e"/>
  <text x="555" y="164" text-anchor="middle" font-size="28" font-weight="800" fill="#fff">+</text>

  <rect x="582" y="8" width="520" height="294" rx="14" fill="#fff7ef" stroke="#e08a1e" stroke-width="3"/>
  <text x="842" y="42" text-anchor="middle" font-size="22" font-weight="800" fill="#b85a2b">DIAL 2 · READ PREFERENCE</text>
  <text x="842" y="70" text-anchor="middle" font-size="18" fill="#404040">“Which replica-set member answers?”</text>
  <rect x="752" y="96" width="180" height="52" rx="10" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="842" y="129" text-anchor="middle" font-size="19" font-weight="800" fill="#1f6b40">Primary</text>
  <line x1="802" y1="148" x2="722" y2="196" stroke="#b85a2b" stroke-width="2.5" stroke-dasharray="5 4" marker-end="url(#md2)"/>
  <line x1="882" y1="148" x2="962" y2="196" stroke="#b85a2b" stroke-width="2.5" stroke-dasharray="5 4" marker-end="url(#md2)"/>
  <text x="842" y="182" text-anchor="middle" font-size="16" fill="#666">async oplog</text>
  <rect x="614" y="200" width="204" height="52" rx="10" fill="#fff" stroke="#336791" stroke-width="2.5"/>
  <text x="716" y="233" text-anchor="middle" font-size="18" font-weight="700" fill="#245077">Secondary 1</text>
  <rect x="866" y="200" width="204" height="52" rx="10" fill="#fff" stroke="#336791" stroke-width="2.5"/>
  <text x="968" y="233" text-anchor="middle" font-size="18" font-weight="700" fill="#245077">Secondary 2</text>
  <text x="842" y="286" text-anchor="middle" font-size="16" fill="#555">Controls member routing, locality &amp; read latency</text>
</svg>`;

/* 3. Bộ ba thành viên rs3 tạm dừng nhân bản (1110 × 270). */
const rsDemoSvg = () => `<svg viewBox="0 0 1110 270" width="1110" height="270" font-family="Arial">
  <rect x="10" y="10" width="380" height="150" rx="12" fill="#fff7ef" stroke="#e08a1e" stroke-width="3"/>
  <text x="200" y="40" text-anchor="middle" font-size="20" font-weight="800" fill="#b85a2b">Primary (localhost:27018)</text>
  <rect x="32" y="54" width="336" height="44" rx="8" fill="#fdf0ee" stroke="#c0392b" stroke-width="2"/>
  <text x="200" y="82" text-anchor="middle" font-size="18" font-weight="800" fill="#a52a1d" font-family="Menlo,monospace">SP001.gia = 200  (w: 1)</text>
  <text x="200" y="122" text-anchor="middle" font-size="17" font-weight="700" fill="#1f6b40">Majority point (t1): gia = 100</text>
  <text x="200" y="146" text-anchor="middle" font-size="16" fill="#666">200 lives ONLY on this node</text>

  <line x1="394" y1="62" x2="604" y2="44" stroke="#c0392b" stroke-width="3" stroke-dasharray="8 6"/>
  <line x1="394" y1="108" x2="604" y2="124" stroke="#c0392b" stroke-width="3" stroke-dasharray="8 6"/>
  <rect x="430" y="64" width="142" height="40" rx="8" fill="#fdf0ee" stroke="#c0392b" stroke-width="2"/>
  <text x="501" y="90" text-anchor="middle" font-size="17" font-weight="800" fill="#c0392b">✗ repl paused</text>

  <rect x="610" y="10" width="490" height="68" rx="10" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <text x="634" y="51" font-size="19" font-weight="800" fill="#245077">Secondary (27019)</text>
  <text x="1078" y="51" text-anchor="end" font-size="18" font-weight="700" fill="#1f6b40" font-family="Menlo,monospace">SP001.gia = 100</text>

  <rect x="610" y="92" width="490" height="68" rx="10" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <text x="634" y="133" font-size="19" font-weight="800" fill="#245077">Secondary (27020)</text>
  <text x="1078" y="133" text-anchor="end" font-size="18" font-weight="700" fill="#1f6b40" font-family="Menlo,monospace">SP001.gia = 100</text>

  <g>
    <rect x="10" y="182" width="260" height="78" rx="10" fill="#fff7ef" stroke="#e08a1e" stroke-width="2.5"/>
    <text x="140" y="214" text-anchor="middle" font-size="20" font-weight="800" fill="#c0392b">local → 200</text>
    <text x="140" y="242" text-anchor="middle" font-size="16" fill="#555">uncommitted; rollback risk</text>
  </g>
  <g>
    <rect x="286" y="182" width="260" height="78" rx="10" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
    <text x="416" y="214" text-anchor="middle" font-size="20" font-weight="800" fill="#1f6b40">majority → 100</text>
    <text x="416" y="242" text-anchor="middle" font-size="16" fill="#555">safe on 2/3 members</text>
  </g>
  <g>
    <rect x="562" y="182" width="260" height="78" rx="10" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
    <text x="692" y="214" text-anchor="middle" font-size="20" font-weight="800" fill="#245077">secondary → 100</text>
    <text x="692" y="242" text-anchor="middle" font-size="16" fill="#555">has not received 200</text>
  </g>
  <g>
    <rect x="838" y="182" width="262" height="78" rx="10" fill="#eef4fa" stroke="#245077" stroke-width="2.5"/>
    <text x="969" y="214" text-anchor="middle" font-size="20" font-weight="800" fill="#245077">snapshot @ t1 → 100</text>
    <text x="969" y="242" text-anchor="middle" font-size="16" fill="#555">world frozen at time t1</text>
  </g>
</svg>`;

/* 4. linearizable: primary bị cô lập phải xác nhận đa số (1110 × 132). */
const linSvg = () => `<svg viewBox="0 0 1110 132" width="1110" height="132" font-family="Arial">
  <defs><marker id="ml1" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#b85a2b"/></marker></defs>
  <rect x="8" y="12" width="220" height="108" rx="12" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <text x="118" y="54" text-anchor="middle" font-size="20" font-weight="800" fill="#245077">Client</text>
  <text x="118" y="84" text-anchor="middle" font-size="16" fill="#555">linearizable read</text>
  <text x="118" y="106" text-anchor="middle" font-size="16" fill="#555">maxTimeMS(3000)</text>

  <line x1="230" y1="66" x2="314" y2="66" stroke="#b85a2b" stroke-width="3" marker-end="url(#ml1)"/>
  <text x="272" y="54" text-anchor="middle" font-size="16" font-weight="700" fill="#b85a2b">find</text>

  <rect x="320" y="12" width="330" height="108" rx="12" fill="#fdf0ee" stroke="#c0392b" stroke-width="3"/>
  <text x="485" y="46" text-anchor="middle" font-size="20" font-weight="800" fill="#a52a1d">Isolated Primary</text>
  <text x="485" y="76" text-anchor="middle" font-size="17" fill="#404040">Must prove “still primary”</text>
  <text x="485" y="102" text-anchor="middle" font-size="16" fill="#666">with a majority-acked write first</text>

  <line x1="652" y1="66" x2="758" y2="66" stroke="#c0392b" stroke-width="3" stroke-dasharray="8 6"/>
  <text x="705" y="52" text-anchor="middle" font-size="18" font-weight="800" fill="#c0392b">✗ cut off</text>

  <rect x="764" y="12" width="338" height="108" rx="12" fill="#f8fafc" stroke="#8a8a8a" stroke-width="2.5" stroke-dasharray="6 4"/>
  <text x="933" y="46" text-anchor="middle" font-size="19" font-weight="800" fill="#555">Secondaries (27019, 27020)</text>
  <text x="933" y="76" text-anchor="middle" font-size="17" fill="#555">No majority confirmation</text>
  <text x="933" y="102" text-anchor="middle" font-size="16" font-weight="700" fill="#c0392b">→ refuses to lie → MaxTimeMSExpired</text>
</svg>`;

/* 5. Luồng session nhất quán nhân quả (1110 × 242). */
const causalSvg = () => `<svg viewBox="0 0 1110 242" width="1110" height="242" font-family="Arial">
  <defs>
    <marker id="mc1" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#b85a2b"/></marker>
    <marker id="mc2" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#2f7d4f"/></marker>
    <marker id="mc3" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#336791"/></marker>
  </defs>
  <rect x="10" y="34" width="268" height="174" rx="14" fill="#eef4fa" stroke="#336791" stroke-width="3"/>
  <text x="144" y="74" text-anchor="middle" font-size="21" font-weight="800" fill="#245077">App Client</text>
  <text x="144" y="102" text-anchor="middle" font-size="17" fill="#404040">causalConsistency: true</text>
  <rect x="34" y="122" width="220" height="64" rx="9" fill="#fff" stroke="#336791" stroke-width="2"/>
  <text x="144" y="150" text-anchor="middle" font-size="17" font-weight="800" fill="#b85a2b">Session remembers</text>
  <text x="144" y="174" text-anchor="middle" font-size="16" font-weight="700" fill="#336791" font-family="Menlo,monospace">operationTime = T</text>

  <rect x="756" y="10" width="344" height="90" rx="12" fill="#fff7ef" stroke="#e08a1e" stroke-width="3"/>
  <text x="928" y="44" text-anchor="middle" font-size="20" font-weight="800" fill="#b85a2b">Primary</text>
  <text x="928" y="74" text-anchor="middle" font-size="17" fill="#404040">Applies write at cluster time T</text>

  <rect x="756" y="142" width="344" height="90" rx="12" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="3"/>
  <text x="928" y="174" text-anchor="middle" font-size="20" font-weight="800" fill="#1f6b40">Secondary</text>
  <text x="928" y="202" text-anchor="middle" font-size="16" fill="#404040">Waits until oplog ≥ T, then answers</text>

  <line x1="282" y1="42" x2="748" y2="42" stroke="#b85a2b" stroke-width="3" marker-end="url(#mc1)"/>
  <text x="515" y="32" text-anchor="middle" font-size="17" font-weight="700" fill="#b85a2b">1. updateOne({ gia: 301 })</text>

  <line x1="748" y1="78" x2="286" y2="78" stroke="#336791" stroke-width="3" marker-end="url(#mc3)"/>
  <text x="515" y="100" text-anchor="middle" font-size="17" font-weight="700" fill="#245077">2. ok + operationTime: T</text>

  <line x1="282" y1="168" x2="748" y2="168" stroke="#b85a2b" stroke-width="3" marker-end="url(#mc1)"/>
  <text x="515" y="156" text-anchor="middle" font-size="17" font-weight="700" fill="#b85a2b">3. findOne (afterClusterTime: T)</text>

  <line x1="748" y1="206" x2="286" y2="206" stroke="#2f7d4f" stroke-width="3" marker-end="url(#mc2)"/>
  <text x="515" y="228" text-anchor="middle" font-size="17" font-weight="700" fill="#1f6b40">4. returns 301 (never older than T)</text>

  <line x1="928" y1="102" x2="928" y2="136" stroke="#2f7d4f" stroke-width="3" stroke-dasharray="5 4" marker-end="url(#mc2)"/>
  <text x="1016" y="126" text-anchor="middle" font-size="16" font-weight="700" fill="#1f6b40">oplog sync</text>
</svg>`;

/* 6. Bẫy Load Balancer: 1 session mỗi request != 1 session mỗi user (1110 × 270). */
const lbTrapSvg = () => `<svg viewBox="0 0 1110 270" width="1110" height="270" font-family="Arial">
  <defs>
    <marker id="mlb1" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#2f7d4f"/></marker>
    <marker id="mlb2" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#c0392b"/></marker>
    <marker id="mlb3" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#404040"/></marker>
  </defs>
  <rect x="8" y="80" width="160" height="106" rx="12" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <text x="88" y="126" text-anchor="middle" font-size="20" font-weight="800" fill="#245077">User</text>
  <text x="88" y="156" text-anchor="middle" font-size="16" fill="#555">Save → Reload</text>

  <line x1="170" y1="133" x2="226" y2="133" stroke="#404040" stroke-width="3" marker-end="url(#mlb3)"/>

  <rect x="232" y="80" width="166" height="106" rx="12" fill="#fff7ef" stroke="#e08a1e" stroke-width="2.5"/>
  <text x="315" y="124" text-anchor="middle" font-size="20" font-weight="800" fill="#b85a2b">Load</text>
  <text x="315" y="152" text-anchor="middle" font-size="20" font-weight="800" fill="#b85a2b">Balancer</text>

  <line x1="400" y1="108" x2="486" y2="62" stroke="#2f7d4f" stroke-width="3" marker-end="url(#mlb1)"/>
  <text x="434" y="64" text-anchor="middle" font-size="16" font-weight="700" fill="#1f6b40">1. Save</text>

  <line x1="400" y1="158" x2="486" y2="206" stroke="#c0392b" stroke-width="3" marker-end="url(#mlb2)"/>
  <text x="432" y="218" text-anchor="middle" font-size="16" font-weight="700" fill="#c0392b">2. Reload</text>

  <rect x="492" y="14" width="268" height="102" rx="12" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="626" y="48" text-anchor="middle" font-size="19" font-weight="800" fill="#1f6b40">API Instance A</text>
  <text x="626" y="76" text-anchor="middle" font-size="17" fill="#404040">Session 1 (local memory)</text>
  <text x="626" y="102" text-anchor="middle" font-size="16" font-weight="700" fill="#1f6b40">knows clusterTime = T</text>

  <rect x="492" y="152" width="268" height="102" rx="12" fill="#fdf0ee" stroke="#c0392b" stroke-width="2.5"/>
  <text x="626" y="186" text-anchor="middle" font-size="19" font-weight="800" fill="#a52a1d">API Instance B</text>
  <text x="626" y="214" text-anchor="middle" font-size="17" fill="#404040">Session 2 (brand new!)</text>
  <text x="626" y="240" text-anchor="middle" font-size="16" font-weight="700" fill="#c0392b">knows NOTHING about T</text>

  <line x1="762" y1="64" x2="836" y2="64" stroke="#2f7d4f" stroke-width="3" marker-end="url(#mlb1)"/>
  <line x1="762" y1="204" x2="836" y2="204" stroke="#c0392b" stroke-width="3" marker-end="url(#mlb2)"/>

  <rect x="842" y="14" width="260" height="102" rx="12" fill="#fff7ef" stroke="#e08a1e" stroke-width="2.5"/>
  <text x="972" y="50" text-anchor="middle" font-size="20" font-weight="800" fill="#b85a2b">Primary</text>
  <text x="972" y="80" text-anchor="middle" font-size="17" fill="#1f6b40">Writes new name (T)</text>

  <rect x="842" y="152" width="260" height="102" rx="12" fill="#fdf0ee" stroke="#c0392b" stroke-width="2.5"/>
  <text x="972" y="188" text-anchor="middle" font-size="20" font-weight="800" fill="#a52a1d">Secondary</text>
  <text x="972" y="218" text-anchor="middle" font-size="17" font-weight="700" fill="#c0392b">Returns OLD name!</text>
</svg>`;

/* 7. Báo cáo nhất quán: local (lệch) vs snapshot atClusterTime (khớp) (1110 × 280). */
const snapSvg = () => `<svg viewBox="0 0 1110 280" width="1110" height="280" font-family="Arial">
  <defs>
    <marker id="ms1" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#b0281a"/></marker>
    <marker id="ms2" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#1f6b40"/></marker>
  </defs>
  <rect x="8" y="6" width="1094" height="126" rx="12" fill="#fdf0ee" stroke="#e3a59c" stroke-width="2.5"/>
  <text x="26" y="36" font-size="19" font-weight="800" fill="#b0281a">✗ readConcern: "local" — each query sees a different instant</text>
  <rect x="26" y="52" width="196" height="62" rx="9" fill="#fff" stroke="#c0392b" stroke-width="2"/>
  <text x="124" y="78" text-anchor="middle" font-size="17" font-weight="700" fill="#262626">Q1: Total revenue</text>
  <text x="124" y="102" text-anchor="middle" font-size="16" fill="#666">at t1</text>
  <line x1="224" y1="83" x2="318" y2="83" stroke="#b0281a" stroke-width="2.5" marker-end="url(#ms1)"/>
  <text x="271" y="72" text-anchor="middle" font-size="16" font-weight="700" fill="#c0392b">+orders</text>

  <rect x="324" y="52" width="196" height="62" rx="9" fill="#fff" stroke="#c0392b" stroke-width="2"/>
  <text x="422" y="78" text-anchor="middle" font-size="17" font-weight="700" fill="#262626">Q2: By city</text>
  <text x="422" y="102" text-anchor="middle" font-size="16" fill="#666">at t2</text>
  <line x1="522" y1="83" x2="616" y2="83" stroke="#b0281a" stroke-width="2.5" marker-end="url(#ms1)"/>
  <text x="569" y="72" text-anchor="middle" font-size="16" font-weight="700" fill="#c0392b">+orders</text>

  <rect x="622" y="52" width="196" height="62" rx="9" fill="#fff" stroke="#c0392b" stroke-width="2"/>
  <text x="720" y="78" text-anchor="middle" font-size="17" font-weight="700" fill="#262626">Q3: Order count</text>
  <text x="720" y="102" text-anchor="middle" font-size="16" fill="#666">at t3</text>

  <rect x="852" y="52" width="232" height="62" rx="9" fill="#c0392b"/>
  <text x="968" y="80" text-anchor="middle" font-size="18" font-weight="800" fill="#fff">Numbers do NOT</text>
  <text x="968" y="102" text-anchor="middle" font-size="18" font-weight="800" fill="#fff">add up!</text>

  <rect x="8" y="148" width="1094" height="126" rx="12" fill="#f1f9f4" stroke="#9fd0b2" stroke-width="2.5"/>
  <text x="26" y="178" font-size="19" font-weight="800" fill="#1f6b40">✓ readConcern: { level: "snapshot", atClusterTime: t } — same frozen instant</text>
  <rect x="26" y="194" width="168" height="62" rx="9" fill="#2f7d4f"/>
  <text x="110" y="220" text-anchor="middle" font-size="18" font-weight="800" fill="#fff">Pinned at t</text>
  <text x="110" y="244" text-anchor="middle" font-size="16" fill="#e6f6ec">one cluster time</text>
  <line x1="196" y1="225" x2="238" y2="225" stroke="#1f6b40" stroke-width="2.5" marker-end="url(#ms2)"/>

  <rect x="244" y="194" width="184" height="62" rx="9" fill="#fff" stroke="#2f7d4f" stroke-width="2"/>
  <text x="336" y="220" text-anchor="middle" font-size="17" font-weight="700" fill="#262626">Q1: Total</text>
  <text x="336" y="244" text-anchor="middle" font-size="16" fill="#1f6b40">as of t</text>

  <rect x="444" y="194" width="184" height="62" rx="9" fill="#fff" stroke="#2f7d4f" stroke-width="2"/>
  <text x="536" y="220" text-anchor="middle" font-size="17" font-weight="700" fill="#262626">Q2: By city</text>
  <text x="536" y="244" text-anchor="middle" font-size="16" fill="#1f6b40">as of t</text>

  <rect x="644" y="194" width="184" height="62" rx="9" fill="#fff" stroke="#2f7d4f" stroke-width="2"/>
  <text x="736" y="220" text-anchor="middle" font-size="17" font-weight="700" fill="#262626">Q3: Count</text>
  <text x="736" y="244" text-anchor="middle" font-size="16" fill="#1f6b40">as of t</text>

  <rect x="852" y="194" width="232" height="62" rx="9" fill="#2f7d4f"/>
  <text x="968" y="222" text-anchor="middle" font-size="18" font-weight="800" fill="#fff">All 3 queries</text>
  <text x="968" y="244" text-anchor="middle" font-size="18" font-weight="800" fill="#fff">agree 100%!</text>
</svg>`;

const icSliders = iconSvg('<line x1="4" y1="21" x2="4" y2="14"/><line x1="4" y1="10" x2="4" y2="3"/><line x1="12" y1="21" x2="12" y2="12"/><line x1="12" y1="8" x2="12" y2="3"/><line x1="20" y1="21" x2="20" y2="16"/><line x1="20" y1="12" x2="20" y2="3"/><line x1="1" y1="14" x2="7" y2="14"/><line x1="9" y1="8" x2="15" y2="8"/><line x1="17" y1="16" x2="23" y2="16"/>', '#336791');
const icShield = iconSvg('<path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/><path d="M9 12l2 2 4-4"/>', '#2f7d4f');
const icClock = iconSvg('<circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/>', '#e08a1e');
const icLink = iconSvg('<path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71"/><path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71"/>', '#b85a2b');
const icCpu = iconSvg('<rect x="4" y="4" width="16" height="16" rx="2"/><rect x="9" y="9" width="6" height="6"/><line x1="9" y1="1" x2="9" y2="4"/><line x1="15" y1="1" x2="15" y2="4"/><line x1="9" y1="20" x2="9" y2="23"/><line x1="15" y1="20" x2="15" y2="23"/>', '#c0392b');
const icHistory = iconSvg('<polyline points="1 4 1 10 7 10"/><path d="M3.51 15a9 9 0 1 0 2.13-9.36L1 10"/>', '#c0392b');
const icAlert = iconSvg('<path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"/><line x1="12" y1="9" x2="12" y2="13"/><line x1="12" y1="17" x2="12.01" y2="17"/>', '#c0392b');

export const slides = lamDeck({ chuong: 'Chapter 6 — Transactions and…', bai: '6.4' }, [
  { cover: true,
    t: 'Read concern, read preference<br>&amp; causal consistency',
    sub: 'How fresh, and how safe, is what you read?<br>local · majority · snapshot · linearizable · secondary · causal sessions' },

  { t: 'What you will get from this lesson', body: `
<p style="margin:0;font-size:23px">Every read in a replica set answers two questions: <b>which version</b> of the data and <b>which member</b> serves it.</p>
${icards([
  [icSliders, 'Two independent dials', '<b>Read concern</b> picks the data version; <b>read preference</b> picks the replica-set member.'],
  [icShield, 'Five read concern levels', `${c('local')}, ${c('available')}, ${c('majority')}, ${c('snapshot')}, and ${c('linearizable')} — shown on a real cluster.`],
  [icClock, 'Secondaries &amp; lag', `Read preference modes, ${c('maxStalenessSeconds')} (≥ 90 s), and why reading secondaries will not scale reads.`],
  [icLink, 'Causal &amp; snapshot reads', `Read-your-writes across members with causal sessions, and consistent reports via ${c('atClusterTime')}.`],
], 2, { fs: 19 })}
${box('Mirror of Lesson 6.3', 'Lesson 6.3 asked <i>“when is a write safe?”</i>. This lesson asks <i>“how fresh, and how safe, is what I read?”</i> Combine them wrongly and a user saves their profile, reloads the page, and sees the old name.', 'lam')}` },

  { t: 'Everyday example first: exchange rates at the bank', body: `
${bankSvg()}
${box('The core trade-off', 'Every read trades off <b>freshness</b>, <b>safety from rollback</b>, and <b>latency</b> — just like choosing between a lobby board, an official sheet, a branch across town, a 9:00 AM photo, or a supervisor phone call.', 'xanh')}` },

  { t: 'Two independent dials: concern vs preference', body: `
${dialsSvg()}
${two(
  box('Independent settings', `You can ask the <b>primary</b> for ${c('majority')}, or a <b>secondary</b> for ${c('snapshot')} — each setting solves a different problem.`, 'lam'),
  box('One key restriction', `Not every pair is allowed: ${c('linearizable')} works on the <b>primary only</b> because it must confirm leadership.`, 'do2')
)}` },

  { t: 'The five read concern levels', body: `
${layers([
  { t: 'available', s: 'like local on replica sets', mau: '#b85a2b', ben: 'on sharded clusters: may return orphan docs' },
  { t: 'local  (default)', s: 'newest on asked member', mau: '#e08a1e', ben: 'may include writes rolled back on failover' },
  { t: 'majority', s: 'majority-acked data only', mau: '#2f7d4f', ben: 'never rolled back; may be slightly older' },
  { t: 'snapshot', s: 'majority view at one time', mau: '#336791', ben: 'in transactions, or outside w/ atClusterTime' },
  { t: 'linearizable', s: 'confirms still primary', mau: '#c0392b', ben: 'newest &amp; safe, slowest, primary only' },
], { bh: 54, gap: 26, fs: 20, mui: ['no orphans', 'no rollback', 'single instant', 'confirms primary'] })}
${box('Rule of thumb', `${c('local')} is the default for speed; ${c('available')} is rarely what you want; ${c('majority')} is the baseline whenever a rollback would cause a bug.`, 'lam')}` },

  { t: 'One document, four answers (1/2): lab setup', body: `
${term(`$ bash rs3.sh ngung-chep 27019 27020
stopReplProducer alwaysOn: 27019 27020`, { sm: true, title: 'terminal · 3-member replica set (rs3)' })}
${rsDemoSvg()}
${box('Experiment state', `Product ${c('SP001')} starts at ${c('gia: 100')} on all 3 members (cluster time ${c('t1')}). Secondaries pause replication; primary updates ${c('gia')} to <b>200</b> with ${c('w: 1')}.`, 'lam')}` },

  { t: 'One document, four answers (2/2): real output', body: `
${runMongo(`const t1 = db.adminCommand({ ping: 1 }).operationTime;
db.sp.updateOne({ _id: 'SP001' }, { $set: { gia: 200 } }, { writeConcern: { w: 1 } });
print('readConcern local    :', db.sp.find({ _id: 'SP001' }).readConcern('local').next().gia);
print('readConcern majority :', db.sp.find({ _id: 'SP001' }).readConcern('majority').next().gia);
print('readPref secondary   :', db.sp.find({ _id: 'SP001' }).readPref('secondary').next().gia);
print('snapshot tại t1      :', db.runCommand({ find: 'sp', filter: { _id: 'SP001' },
  readConcern: { level: 'snapshot', atClusterTime: t1 } }).cursor.firstBatch[0].gia);`, `readConcern local    : 200
readConcern majority : 100
readPref secondary   : 100
snapshot tại t1      : 100`, { hl: [2], hlOut: [1, 2] })}
${two(
  box('local → 200 (rollback risk)', `Only the primary has 200. If failover hits now, 200 is rolled back — a ${c('local')} read can show a value that never existed.`, 'do2'),
  box('majority / secondary / snapshot → 100', `${c('majority')} returns what stays durable (even on primary); ${c('secondary')} reads the past; ${c('snapshot')} pins instant ${c('t1')}.`, 'xanh')
)}` },

  { t: 'linearizable: newest, or no answer', body: `
${runMongo(`const t0 = Date.now();
try { db.sp.find({ _id: 'SP001' }).readConcern('linearizable').maxTimeMS(3000).next(); }
catch (e) { print('linearizable:', e.codeName, 'sau', Date.now() - t0, 'ms'); }`, `linearizable: MaxTimeMSExpired sau 3009 ms`, { hl: [2], hlOut: [1] })}
${linSvg()}
${box('When to use linearizable', `Rare <b>single-document reads by a unique field</b> where acting on a stale value from an isolated old primary is costly (leader lock, final check before a large payment). <b>Primary only</b>, and always set ${c('maxTimeMS')}.`, 'xanh')}` },

  { t: 'Read preference: which member answers?', body: `
${bang(['Mode', 'Where reads go', 'Behavior &amp; trade-off'], [
  [`${c('primary')} <span class="nho">(default)</span>`, 'Primary only', 'Freshest data; fails if no primary exists'],
  [c('primaryPreferred'), 'Primary; secondary if down', 'Survives election, but fallback may be stale'],
  [c('secondary'), 'Secondaries only', 'Never hits primary; always reads the past'],
  [c('secondaryPreferred'), 'Secondary; primary if none', 'Handy for reports / analytics tolerating lag'],
  [c('nearest'), 'Lowest network latency', 'Fast across regions; ignores data freshness'],
], { crit: true, co: 20 })}
${two(
  box('Staleness guard (min 90 s)', `${c('maxStalenessSeconds')} lets the driver skip lagging secondaries — minimum <b>90 seconds</b>, so it guards against a broken node, <b>not</b> “a few seconds old”.`, 'do2'),
  box('Extra routing options', 'Drivers also support <b>tag sets</b> (route analytics to a dedicated or regional secondary) and <b>hedged reads</b>.', 'lam')
)}` },

  { t: 'Measuring replication lag', body: `
${runMongo(`rs.printSecondaryReplicationInfo()`, `source: localhost:27019
{
  syncedTo: 'Tue Nov 24 2026 00:23:42 GMT+0000 (Coordinated Universal Time)',
  replLag: '3 secs (0 hrs) behind the primary '
}
---
source: localhost:27020
{
  syncedTo: 'Tue Nov 24 2026 00:23:42 GMT+0000 (Coordinated Universal Time)',
  replLag: '3 secs (0 hrs) behind the primary '
}`, { hlOut: [4, 10] })}
${two(
  box('Healthy vs overloaded', 'On a healthy replica set, lag is usually <b>under 1 second</b>. A heavy batch job or an under-sized secondary can push lag to <b>minutes</b>.', 'lam'),
  box('Reading the past', 'Secondaries apply the primary’s oplog asynchronously — reading from a secondary always means reading a snapshot from the past.', '')
)}` },

  { t: 'Trap: “read from secondaries to scale reads”', body: `
${icards([
  [icCpu, 'Not idle', 'Every secondary still applies <b>every write</b> from the primary — it is not free spare CPU.'],
  [icHistory, 'Stale reads', 'User-facing queries return outdated data right after a save.'],
  [icAlert, 'Failover cascade', 'If one member dies, survivors must carry its reads <b>plus</b> their own.'],
], 3, { fs: 19 })}
${vsd(
  `<p style="font-size:20px;margin:0">Adding ${c('readPreference=secondaryPreferred')} across the whole app “for free read capacity”.</p>
   <p style="font-size:19px;margin:8px 0 0">Users edit their profile, reload, and see the old name — plus one outage can overload the whole set.</p>`,
  `<p style="font-size:20px;margin:0">Keep user-facing “I just changed this” reads on the <b>primary</b>.</p>
   <p style="font-size:19px;margin:8px 0 0">Scale reads with <b>indexes (Ch. 4)</b> and a <b>cache (Redis)</b>; scale writes with <b>sharding (Ch. 7)</b>.</p>`
)}
${box('When secondary reads ARE the right tool', 'Use secondaries <b>on purpose</b>: analytics or reports that tolerate minutes of lag (dedicated secondary via tag sets), or a regional secondary near the user for non-critical reads.', 'lam')}` },

  { t: 'Causal consistency: read your own writes', body: `
${causalSvg()}
${cards([
  ['Read your writes', 'Immediately see what your session just wrote, even when reading from a secondary.'],
  ['Monotonic reads', 'Successive reads in the session never jump backward to an older version.'],
  ['Writes follow reads', 'Writes are ordered after the reads they depended on across members.'],
], 3)}
${box('Full guarantee through failovers', `Combine a causally consistent session with ${c('readConcern: "majority"')} and ${c('writeConcern: "majority"')}.`, 'xanh')}` },

  { t: 'Causal session in action (1/2): stalled replication', body: `
${runMongo(`const s = db.getMongo().startSession({ causalConsistency: true });
const S = s.getDatabase('rc');
S.sp.updateOne({ _id: 'SP001' }, { $set: { gia: 300 } }, { writeConcern: { w: 1 } });
print('không session, đọc secondary:', db.sp.find({ _id: 'SP001' }).readPref('secondary').next().gia);
const t2 = Date.now();
try { print(S.sp.find({ _id: 'SP001' }).readPref('secondary').maxTimeMS(3000).next().gia); }
catch (e) {
  print('cùng session nhân quả, đọc secondary:', e.codeName, 'sau', Date.now() - t2, 'ms'); }`, `không session, đọc secondary: 100
cùng session nhân quả, đọc secondary: MaxTimeMSExpired sau 3002 ms`, { hl: [1, 6], hlOut: [1, 2] })}
${vsd(
  `<p style="font-size:20px;margin:0"><b>Without session → 100 immediately</b></p>
   <p style="font-size:19px;margin:6px 0 0">The secondary silently serves the old value with no error — the user thinks their save failed.</p>`,
  `<p style="font-size:20px;margin:0"><b>With causal session → waits, then times out</b></p>
   <p style="font-size:19px;margin:6px 0 0">Secondary knows it has not reached ${c('300')} yet, so it <b>waits instead of lying</b> (${c('MaxTimeMSExpired')}).</p>`,
  '✗ Without causal session', '✓ Inside causal session'
)}` },

  { t: 'Causal session in action (2/2): resume &amp; Node.js', body: `
${runMongo(`const s = db.getMongo().startSession({ causalConsistency: true });
const S = s.getDatabase('rc');
S.sp.updateOne({ _id: 'SP001' }, { $inc: { gia: 1 } }, { writeConcern: { w: 'majority' } });
print('cùng session, đọc secondary:', S.sp.find({ _id: 'SP001' }).readPref('secondary').next().gia);
print('majority:', db.sp.find({ _id: 'SP001' }).readConcern('majority').next().gia,
  '| secondary:', db.sp.find({ _id: 'SP001' }).readPref('secondary').next().gia);`, `cùng session, đọc secondary: 301
majority: 301 | secondary: 301`, { hl: [3, 4], hlOut: [1], title: 'terminal · after bash rs3.sh chep-tiep 27019 27020' })}
${js(`// _demo/node/nhan-qua.mjs — read your own writes, even from a secondary
const session = client.startSession({ causalConsistency: true });
const ho = client.db('shop').collection('hoSo', {
  readConcern: { level: 'majority' }, writeConcern: { w: 'majority' },
  readPreference: 'secondaryPreferred' });
await ho.updateOne({ _id: userId }, { $set: { ten: 'Cường' } }, { session });
const moi = await ho.findOne({ _id: userId }, { session });  // waits for write above
await session.endSession();`, { sm: true, hl: [2, 4, 6, 7] })}
${cap(`Pass ${c('{ session }')} to both write and read; always close with ${c('session.endSession()')} (and clean up lab with ${c('bash rs3.sh down')}).`)}` },

  { t: 'Trap: a session per request ≠ a session per user', body: `
${lbTrapSvg()}
${two(
  box('What most teams do', 'Keep user-facing reads on the <b>primary</b>. No cross-instance session tracking, no stale profile bugs.', 'xanh'),
  box('If secondary reads are required', `Carry cluster time in the response and call ${c('session.advanceClusterTime()')} / ${c('advanceOperationTime()')} on the next request.`, 'lam')
)}` },

  { t: 'Consistent reports with snapshot reads', body: `
${snapSvg()}
${two(
  box('History window (300 s default)', `MongoDB keeps old versions for ${c('minSnapshotHistoryWindowInSeconds')} (<b>300</b> by default) — your whole report must finish inside that window.`, 'lam'),
  box('Inside a transaction', `A multi-document transaction with ${c('readConcern: "snapshot"')} gives the exact same frozen point-in-time consistency automatically.`, 'xanh')
)}` },

  { t: 'Decision guide: choosing concern &amp; preference', giua: true, body: `
${bang(['Workload', 'Read preference', 'Read concern', 'Why'], [
  ['User sees own change', `${c('primary')} <span class="nho">(or causal)</span>`, `default <span class="nho">(or majority)</span>`, 'Avoids “saved, reloaded, saw old data”'],
  ['Money, stock, decisions', c('primary'), `${c('majority')} <span class="nho">(or in tx)</span>`, 'Never act on data a failover can roll back'],
  ['Reports &amp; exports', c('secondaryPreferred'), `${c('snapshot')} + ${c('atClusterTime')}`, 'Multi-query totals match; seconds of lag OK'],
  ['Leader lock, final check', `${c('primary')} <span class="nho">(only)</span>`, `${c('linearizable')} + ${c('maxTimeMS')}`, 'Slow &amp; rare; isolated primary cannot lie'],
], { crit: true, co: 20 })}
${box('One question picks both settings', 'For any screen or job, ask: <b>“what is the worst thing a stale or rolled-back value would cause here?”</b> Answer that, and both dials follow naturally.', 'xanh')}` },

  { t: 'At work &amp; in interviews', body: two(
    cot(
      box('💼 Production bug: “Saved, still old data”', 'Only happens in production (1–2 s after profile edit); never happens locally because dev has 1 member.', 'do2'),
      steps([
        `Spot ${c('readPreference=secondaryPreferred')} in the connection string — added “to offload the primary”.`,
        `Use ${c('rs3.sh ngung-chep')} to reproduce lag on demand and prove the root cause.`,
        'Remove it on the user-facing service; keep it explicitly for reporting jobs.',
      ])
    ),
    box('🎤 Five questions interviewers ask', `<ul style="font-size:19px;gap:6px;margin-top:6px">
      <li><b>Concern vs preference?</b> Which version vs which member.</li>
      <li><b>Can read data vanish?</b> Yes with ${c('local')} on failover; ${c('majority')} prevents it.</li>
      <li><b>Read-your-writes on secondary?</b> Causal session (+ majority/majority), or read primary.</li>
      <li><b>When ${c('linearizable')}?</b> Rare single-doc reads where an isolated old primary must not answer (+ ${c('maxTimeMS')}).</li>
      <li><b>Why not scale reads via secondaries?</b> Stale reads, write replay, failover overload → indexes, Redis, sharding.</li>
    </ul>`, 'lam')
  ) },

  { t: 'Exercise: pick settings &amp; trace a snapshot', body: `
${steps([
  'Pick read concern + preference for: <b>(a)</b> balance before withdrawal · <b>(b)</b> nightly sales export · <b>(c)</b> “my orders” after checkout · <b>(d)</b> single-server leader lock.',
  `On the isolated set, primary holds ${c('200')} yet ${c("readConcern: 'majority'")} returns ${c('100')}. Is that a bug?`,
  `On ${c('mgo-lab')}, grab ${c('t = db.adminCommand({ ping: 1 }).operationTime')}, move 500 đ from A to B in ${c('ch6.tk')}, then compare ${c('snapshot')} at ${c('t')} vs a normal read.`,
])}
${box('Suggested answers', `<b>1)</b> (a) primary + majority (or in withdrawal tx) · (b) ${c('secondaryPreferred')} + snapshot at one ${c('t')} · (c) primary defaults (or causal session) · (d) primary + ${c('linearizable')} + ${c('maxTimeMS')} (plus majority write).<br>
<b>2)</b> Not a bug — 200 is only on 1 member and could roll back; acting on it risks acting on phantom data.<br>
<b>3)</b> Snapshot at ${c('t')} sees pre-transfer balances (<b>A 1,000,000 / B 1,000,000</b>); normal read sees <b>A 999,500 / B 1,000,500</b>.`, 'xanh')}` },

  { t: 'Check yourself', giua: true, body: `
${steps([
  'What is the difference between <b>read concern</b> and <b>read preference</b>?',
  `Why does ${c('maxStalenessSeconds')} not stop a user from seeing data that is 3 seconds old?`,
  'Why can a causal session break behind a load balancer — and how do most teams solve it?',
])}
${box('Answers', `<div style="display:flex;flex-direction:column;gap:6px;margin-top:4px">
  <div><b>1)</b> Read concern chooses <i>which version</i> of data (${c('local')}, ${c('majority')}, ${c('snapshot')}, ${c('linearizable')}); read preference chooses <i>which member</i> answers (${c('primary')}, ${c('secondary')}, ${c('nearest')}).</div>
  <div><b>2)</b> Its minimum value is <b>90 seconds</b> — it only avoids a badly lagging secondary, not a few seconds of normal lag.</div>
  <div><b>3)</b> Each API instance holds its own session, so request 2 on another instance loses cluster time. Most teams keep user-facing reads on the <b>primary</b> (or pass cluster time via ${c('advanceClusterTime')} / ${c('advanceOperationTime')}).</div>
</div>`, 'xanh')}
${box('Done when', 'Given any screen or background job, you can pick its <b>read concern</b> and <b>read preference</b> — and state the worst stale or rolled-back value it could ever show.', 'lam')}` },

  { t: 'Summary', giua: true, body: `
<ul style="font-size:23px;gap:8px">
<li><b>Read concern</b> = which version · <b>read preference</b> = which member (independent dials)</li>
<li>${c('local')} can return writes a failover will roll back; ${c('majority')} shows only what will stay</li>
<li>Secondaries serve the past; ${c('maxStalenessSeconds')} only guards lag of <b>90 s</b> or more</li>
<li>${c('linearizable')} refuses an isolated primary — use rarely, single-doc, with ${c('maxTimeMS')}</li>
<li>Causal sessions make a secondary wait for your last write instead of answering stale</li>
<li>Multi-query reports should read one ${c('snapshot')} at one ${c('atClusterTime')} (within 300 s)</li>
</ul>
${box('Next lesson &amp; practice', 'Next: <b>6.5 — Chapter 6 Lab</b>: apply transactions, write concern, read concern &amp; causal consistency together.<br>Practice on Code Lab — <b>cuongthai.com/code-lab</b> · Cross-reference: <b>Distributed Systems 5.4</b> (isolation vs consistency).', 'lam')}` },
]);
