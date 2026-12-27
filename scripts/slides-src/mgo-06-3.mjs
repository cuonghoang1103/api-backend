/**
 * mgo-06-3 — MongoDB · Chapter 6 · Lesson 6.3 "Write concern: what 'saved' really means" (slide EN, kiểu FU).
 * Nguồn: ngu-canh/bai-web.html (Chapter 6 · Lesson 6.3). Mọi lệnh và output đều lấy nguyên từ bài web (chạy thật trên rs3 / MongoDB 8.0).
 */
import { lamDeck, term, runMongo, bang, two, box, steps, icards, iconSvg, layers, flow, kw, vsd, c, cap } from './_mgo-chung.mjs';

export const deck = {
  key: 'mgo-06-3',
  code: 'MGO 6.3',
  title: 'Write concern: what “saved” really means',
  sub: 'w: 0 · w: 1 · j: true · w: "majority" · wtimeout · rollback',
};

/* SVG 1 — Ẩn dụ bưu điện: tay nhân viên → sổ nhận → bản sao ở 2/3 chi nhánh. */
const postOffice = () => `<svg viewBox="0 0 1110 286" width="1110" height="286" font-family="Arial">
  <defs><marker id="m-po" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#b85a2b"/></marker></defs>
  <g>
    <rect x="10" y="10" width="330" height="218" rx="14" fill="#fff7ef" stroke="#e08a1e" stroke-width="3"/>
    <text x="175" y="44" text-anchor="middle" font-size="22" font-weight="800" fill="#b85a2b">1. Clerk’s hand</text>
    <rect x="115" y="56" width="120" height="30" rx="6" fill="#fff" stroke="#e08a1e" stroke-width="1.5"/>
    <text x="175" y="77" text-anchor="middle" font-size="18" font-weight="700" fill="#333" font-family="Menlo,monospace">w: 1</text>
    <rect x="143" y="100" width="64" height="44" rx="6" fill="#e08a1e" fill-opacity=".18" stroke="#e08a1e" stroke-width="2.5"/>
    <path d="M145,104 L175,126 L205,104" fill="none" stroke="#b85a2b" stroke-width="2.5"/>
    <text x="175" y="176" text-anchor="middle" font-size="18" fill="#333">In memory of 1 server</text>
    <text x="175" y="204" text-anchor="middle" font-size="17" font-weight="700" fill="#c0392b">Office burns tonight → gone</text>
  </g>
  <line x1="344" y1="119" x2="384" y2="119" stroke="#b85a2b" stroke-width="3.5" marker-end="url(#m-po)"/>
  <g>
    <rect x="390" y="10" width="330" height="218" rx="14" fill="#eef4fa" stroke="#336791" stroke-width="3"/>
    <text x="555" y="44" text-anchor="middle" font-size="22" font-weight="800" fill="#245077">2. Register book</text>
    <rect x="465" y="56" width="180" height="30" rx="6" fill="#fff" stroke="#336791" stroke-width="1.5"/>
    <text x="555" y="77" text-anchor="middle" font-size="18" font-weight="700" fill="#333" font-family="Menlo,monospace">w: 1, j: true</text>
    <rect x="521" y="98" width="68" height="48" rx="5" fill="#336791" fill-opacity=".15" stroke="#336791" stroke-width="2.5"/>
    <line x1="555" y1="98" x2="555" y2="146" stroke="#336791" stroke-width="2"/>
    <line x1="530" y1="112" x2="548" y2="112" stroke="#336791" stroke-width="2"/>
    <line x1="530" y1="124" x2="548" y2="124" stroke="#336791" stroke-width="2"/>
    <line x1="562" y1="112" x2="580" y2="112" stroke="#336791" stroke-width="2"/>
    <line x1="562" y1="124" x2="580" y2="124" stroke="#336791" stroke-width="2"/>
    <text x="555" y="176" text-anchor="middle" font-size="18" fill="#333">Written to disk journal</text>
    <text x="555" y="204" text-anchor="middle" font-size="17" font-weight="700" fill="#245077">Survives power cut, not failover</text>
  </g>
  <line x1="724" y1="119" x2="764" y2="119" stroke="#b85a2b" stroke-width="3.5" marker-end="url(#m-po)"/>
  <g>
    <rect x="770" y="10" width="330" height="218" rx="14" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="3"/>
    <text x="935" y="44" text-anchor="middle" font-size="21" font-weight="800" fill="#1f6b40">3. Copies in 2/3 branches</text>
    <rect x="845" y="56" width="180" height="30" rx="6" fill="#fff" stroke="#2f7d4f" stroke-width="1.5"/>
    <text x="935" y="77" text-anchor="middle" font-size="18" font-weight="700" fill="#333" font-family="Menlo,monospace">w: "majority"</text>
    <rect x="862" y="102" width="38" height="42" rx="5" fill="#2f7d4f" fill-opacity=".2" stroke="#2f7d4f" stroke-width="2.5"/>
    <path d="M873,124 L879,130 L891,115" fill="none" stroke="#1f6b40" stroke-width="2.5"/>
    <rect x="916" y="102" width="38" height="42" rx="5" fill="#2f7d4f" fill-opacity=".2" stroke="#2f7d4f" stroke-width="2.5"/>
    <path d="M927,124 L933,130 L945,115" fill="none" stroke="#1f6b40" stroke-width="2.5"/>
    <rect x="970" y="102" width="38" height="42" rx="5" fill="#fff" stroke="#999" stroke-width="2" stroke-dasharray="4 3"/>
    <text x="935" y="176" text-anchor="middle" font-size="18" fill="#333">Durable on most servers</text>
    <text x="935" y="204" text-anchor="middle" font-size="17" font-weight="700" fill="#1f6b40">Survives losing a whole office</text>
  </g>
  <line x1="20" y1="256" x2="1084" y2="256" stroke="#b85a2b" stroke-width="3.5" marker-end="url(#m-po)"/>
  <text x="20" y="280" font-size="17" font-weight="700" fill="#b85a2b">Faster · weaker guarantee</text>
  <text x="1090" y="280" text-anchor="end" font-size="17" font-weight="700" fill="#1f6b40">Longer wait · survives worse disasters</text>
</svg>`;

/* SVG 2 — Cấu trúc replica set 3 thành viên trong 1 container (rs3). */
const rs3Topo = () => `<svg viewBox="0 0 1110 154" width="1110" height="154" font-family="Arial">
  <defs>
    <marker id="m-rs3" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#336791"/></marker>
    <marker id="m-rs3-o" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#e08a1e"/></marker>
  </defs>
  <rect x="10" y="22" width="195" height="50" rx="10" fill="#fff7ef" stroke="#e08a1e" stroke-width="2.5"/>
  <text x="107" y="44" text-anchor="middle" font-size="18" font-weight="800" fill="#b85a2b" font-family="Menlo,monospace">rs&gt;</text>
  <text x="107" y="64" text-anchor="middle" font-size="16" fill="#555">finds primary</text>
  <rect x="10" y="88" width="195" height="50" rx="10" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <text x="107" y="110" text-anchor="middle" font-size="18" font-weight="800" fill="#245077" font-family="Menlo,monospace">m2&gt;</text>
  <text x="107" y="130" text-anchor="middle" font-size="16" fill="#555">direct to 27019</text>
  <rect x="260" y="2" width="840" height="150" rx="14" fill="#fafafa" stroke="#bfbfbf" stroke-width="2" stroke-dasharray="7 5"/>
  <text x="282" y="22" font-size="16" font-weight="700" fill="#777">Container: rs3 (3 mongod processes · no network · _demo/rs3.sh)</text>
  <rect x="290" y="50" width="220" height="72" rx="12" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="3"/>
  <text x="400" y="80" text-anchor="middle" font-size="20" font-weight="800" fill="#1f6b40">27018 PRIMARY</text>
  <text x="400" y="104" text-anchor="middle" font-size="16" fill="#555">higher priority</text>
  <rect x="590" y="50" width="220" height="72" rx="12" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <text x="700" y="80" text-anchor="middle" font-size="20" font-weight="800" fill="#245077">27019 SECONDARY</text>
  <text x="700" y="104" text-anchor="middle" font-size="16" fill="#555">copies oplog</text>
  <rect x="860" y="50" width="220" height="72" rx="12" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <text x="970" y="80" text-anchor="middle" font-size="20" font-weight="800" fill="#245077">27020 SECONDARY</text>
  <text x="970" y="104" text-anchor="middle" font-size="16" fill="#555">copies oplog</text>
  <line x1="205" y1="47" x2="284" y2="78" stroke="#e08a1e" stroke-width="2.5" marker-end="url(#m-rs3-o)"/>
  <path d="M205,122 Q445,158 665,126" fill="none" stroke="#336791" stroke-width="2.5" stroke-dasharray="5 4" marker-end="url(#m-rs3)"/>
  <line x1="510" y1="86" x2="584" y2="86" stroke="#336791" stroke-width="3" marker-end="url(#m-rs3)"/>
  <text x="548" y="76" text-anchor="middle" font-size="16" font-weight="700" fill="#336791">oplog</text>
  <path d="M465,50 Q685,18 905,48" fill="none" stroke="#336791" stroke-width="2.5" marker-end="url(#m-rs3)"/>
</svg>`;

/* SVG 3 — Biểu đồ thanh tỉ lệ đúng số đo thật 300 lần insert. */
const benchBars = () => `<svg viewBox="0 0 1110 264" width="1110" height="264" font-family="Arial">
  <text x="295" y="24" font-size="17" font-weight="700" fill="#666">300 sequential inserts (lower = faster · real run on rs3)</text>
  <g font-family="Menlo,monospace" font-size="17" font-weight="700" text-anchor="end">
    <text x="280" y="68" fill="#b85a2b">{ w: 1 }</text>
    <text x="280" y="124" fill="#245077">{ w: 3 }</text>
    <text x="280" y="180" fill="#1f6b40">{ w: "majority" }</text>
    <text x="280" y="236" fill="#1f6b40">{ w: "majority", j: false }</text>
  </g>
  <line x1="295" y1="38" x2="295" y2="254" stroke="#bfbfbf" stroke-width="2"/>
  <rect x="295" y="46" width="34" height="32" rx="6" fill="#e08a1e"/>
  <text x="342" y="68" font-size="18" font-weight="700" fill="#b85a2b">224 ms — 1 member, RAM</text>
  <rect x="295" y="102" width="60" height="32" rx="6" fill="#336791"/>
  <text x="368" y="124" font-size="18" font-weight="700" fill="#245077">397 ms — all 3 members, RAM only</text>
  <rect x="295" y="158" width="461" height="32" rx="6" fill="#2f7d4f"/>
  <text x="770" y="180" font-size="18" font-weight="700" fill="#1f6b40">3,104 ms — 2+ members, journal</text>
  <rect x="295" y="214" width="465" height="32" rx="6" fill="#2f7d4f" fill-opacity=".65" stroke="#1f6b40" stroke-width="2" stroke-dasharray="6 4"/>
  <text x="774" y="236" font-size="18" font-weight="700" fill="#1f6b40">3,131 ms — still journaled!</text>
</svg>`;

/* SVG 4 — Cô lập primary bằng stopReplProducer: w:1 trả về acknowledged dù secondary không nhận được. */
const partitionSvg = () => `<svg viewBox="0 0 1110 176" width="1110" height="176" font-family="Arial">
  <rect x="10" y="10" width="510" height="156" rx="14" fill="#fff7ef" stroke="#e08a1e" stroke-width="3"/>
  <text x="32" y="42" font-size="21" font-weight="800" fill="#b85a2b">27018 PRIMARY (isolated)</text>
  <rect x="330" y="20" width="174" height="30" rx="6" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="1.5"/>
  <text x="417" y="41" text-anchor="middle" font-size="16" font-weight="700" fill="#1f6b40">w: 1 → ack: true</text>
  <g font-family="Menlo,monospace" font-size="16" font-weight="700" text-anchor="middle">
    <rect x="32" y="68" width="76" height="42" rx="7" fill="#eef4fa" stroke="#336791" stroke-width="2"/><text x="70" y="95" fill="#245077">D0</text>
    <rect x="122" y="68" width="116" height="42" rx="7" fill="#fff3c4" stroke="#e08a1e" stroke-width="2"/><text x="180" y="95" fill="#7a3d12">D-W1-1</text>
    <rect x="252" y="68" width="116" height="42" rx="7" fill="#fff3c4" stroke="#e08a1e" stroke-width="2"/><text x="310" y="95" fill="#7a3d12">D-W1-2</text>
    <rect x="382" y="68" width="116" height="42" rx="7" fill="#fff3c4" stroke="#e08a1e" stroke-width="2"/><text x="440" y="95" fill="#7a3d12">D-W1-3</text>
  </g>
  <text x="32" y="144" font-size="17" fill="#555">3 new orders live ONLY on this primary</text>
  <line x1="595" y1="8" x2="595" y2="168" stroke="#c0392b" stroke-width="4" stroke-dasharray="8 6"/>
  <rect x="526" y="64" width="138" height="48" rx="8" fill="#fdf0ee" stroke="#c0392b" stroke-width="2.5"/>
  <text x="595" y="85" text-anchor="middle" font-size="16" font-weight="800" fill="#c0392b">✗ blocked</text>
  <text x="595" y="104" text-anchor="middle" font-size="16" fill="#a52a1d">failpoint</text>
  <rect x="678" y="10" width="422" height="156" rx="14" fill="#eef4fa" stroke="#336791" stroke-width="3"/>
  <text x="700" y="42" font-size="20" font-weight="800" fill="#245077">27019 &amp; 27020 SECONDARIES</text>
  <rect x="700" y="68" width="82" height="42" rx="7" fill="#fff" stroke="#336791" stroke-width="2"/>
  <text x="741" y="95" text-anchor="middle" font-family="Menlo,monospace" font-size="16" font-weight="700" fill="#245077">D0</text>
  <text x="802" y="95" font-size="17" fill="#666">(no new writes copied)</text>
  <text x="700" y="144" font-size="17" fill="#245077">stopReplProducer alwaysOn</text>
</svg>`;

/* SVG 5 — Chuỗi 4 bước rollback (trái) + giao nhau quorum giải thích vì sao majority không bao giờ rollback (phải). */
const rollbackAndQuorum = () => `<svg viewBox="0 0 1110 382" width="1110" height="382" font-family="Arial">
  <defs><marker id="m-rb" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#b85a2b"/></marker></defs>
  <rect x="8" y="6" width="554" height="370" rx="14" fill="#fffaf5" stroke="#e08a1e" stroke-width="2.5"/>
  <text x="285" y="38" text-anchor="middle" font-size="21" font-weight="800" fill="#b85a2b">How the 4-step rollback happened</text>
  <g>
    <rect x="26" y="54" width="518" height="62" rx="10" fill="#fff" stroke="#e08a1e" stroke-width="2"/>
    <text x="42" y="80" font-size="18" font-weight="800" fill="#b85a2b">1 · Partition</text>
    <text x="42" y="104" font-size="16" fill="#444">27018 accepts w:1 writes; secondaries cut off</text>
    <line x1="285" y1="116" x2="285" y2="132" stroke="#b85a2b" stroke-width="2.5" marker-end="url(#m-rb)"/>
    <rect x="26" y="135" width="518" height="62" rx="10" fill="#fff" stroke="#336791" stroke-width="2"/>
    <text x="42" y="161" font-size="18" font-weight="800" fill="#245077">2 · Election</text>
    <text x="42" y="185" font-size="16" fill="#444">27019 + 27020 elect 27019 (missing the 4 writes)</text>
    <line x1="285" y1="197" x2="285" y2="213" stroke="#b85a2b" stroke-width="2.5" marker-end="url(#m-rb)"/>
    <rect x="26" y="216" width="518" height="62" rx="10" fill="#fff" stroke="#2f7d4f" stroke-width="2"/>
    <text x="42" y="242" font-size="18" font-weight="800" fill="#1f6b40">3 · New write</text>
    <text x="42" y="266" font-size="16" fill="#444">D-MOI committed by majority → history has diverged</text>
    <line x1="285" y1="278" x2="285" y2="294" stroke="#b85a2b" stroke-width="2.5" marker-end="url(#m-rb)"/>
    <rect x="26" y="297" width="518" height="62" rx="10" fill="#fdf0ee" stroke="#c0392b" stroke-width="2"/>
    <text x="42" y="323" font-size="18" font-weight="800" fill="#c0392b">4 · Rollback</text>
    <text x="42" y="347" font-size="16" fill="#444">27018 undoes the 4 writes → saved to removed.*.bson</text>
  </g>
  <rect x="582" y="6" width="520" height="370" rx="14" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="842" y="38" text-anchor="middle" font-size="21" font-weight="800" fill="#1f6b40">Why w: “majority” prevents it</text>
  <rect x="610" y="88" width="292" height="122" rx="61" fill="#336791" fill-opacity=".1" stroke="#336791" stroke-width="2.5" stroke-dasharray="7 5"/>
  <text x="756" y="76" text-anchor="middle" font-size="17" font-weight="800" fill="#245077">Write majority (2 of 3)</text>
  <rect x="782" y="102" width="292" height="122" rx="61" fill="#e08a1e" fill-opacity=".1" stroke="#e08a1e" stroke-width="2.5" stroke-dasharray="7 5"/>
  <text x="928" y="248" text-anchor="middle" font-size="17" font-weight="800" fill="#b85a2b">Election majority (2 of 3)</text>
  <circle cx="676" cy="154" r="38" fill="#fff" stroke="#336791" stroke-width="3"/>
  <text x="676" y="160" text-anchor="middle" font-size="18" font-weight="800" fill="#245077">27018</text>
  <circle cx="842" cy="154" r="42" fill="#2f7d4f" stroke="#1f6b40" stroke-width="3.5"/>
  <text x="842" y="151" text-anchor="middle" font-size="18" font-weight="800" fill="#fff">27019</text>
  <text x="842" y="172" text-anchor="middle" font-size="16" font-weight="700" fill="#dff5e6">overlap</text>
  <circle cx="1008" cy="154" r="38" fill="#fff" stroke="#e08a1e" stroke-width="3"/>
  <text x="1008" y="160" text-anchor="middle" font-size="18" font-weight="800" fill="#b85a2b">27020</text>
  <text x="842" y="294" text-anchor="middle" font-size="19" font-weight="800" fill="#1f6b40">Two majorities MUST overlap</text>
  <text x="842" y="324" text-anchor="middle" font-size="17" fill="#333">Any new primary elected by a majority</text>
  <text x="842" y="348" text-anchor="middle" font-size="17" font-weight="700" fill="#1f6b40">already has every majority-acked write.</text>
</svg>`;

/* SVG 6 — Số liệu thật báo cáo Jepsen (05/2013): 6.000 ghi, 5.700 ack, mất 2.381 (42%). */
const jepsenChart = () => `<svg viewBox="0 0 1110 336" width="1110" height="336" font-family="Arial">
  <text x="12" y="28" font-size="20" font-weight="800" fill="#262626">Jepsen test (Kyle Kingsbury, May 2013) — 5-node MongoDB 2.4 under partition</text>
  <rect x="10" y="48" width="668" height="278" rx="14" fill="#fafafa" stroke="#bfbfbf" stroke-width="2"/>
  <text x="28" y="82" font-size="18" font-weight="700" fill="#333">Client sent: 6,000 documents</text>
  <rect x="28" y="94" width="610" height="34" rx="6" fill="#336791" fill-opacity=".22" stroke="#336791" stroke-width="2"/>
  <text x="333" y="117" text-anchor="middle" font-size="17" font-weight="800" fill="#245077">6,000 writes attempted</text>
  <text x="28" y="162" font-size="18" font-weight="700" fill="#c0392b">Old defaults (5,700 acknowledged):</text>
  <rect x="28" y="174" width="337" height="38" rx="6" fill="#2f7d4f"/>
  <text x="196" y="199" text-anchor="middle" font-size="17" font-weight="800" fill="#fff">3,319 survived</text>
  <rect x="367" y="174" width="242" height="38" rx="6" fill="#c0392b"/>
  <text x="488" y="199" text-anchor="middle" font-size="17" font-weight="800" fill="#fff">2,381 LOST (42%)</text>
  <text x="28" y="250" font-size="18" font-weight="700" fill="#1f6b40">With WriteConcern.MAJORITY:</text>
  <rect x="28" y="262" width="388" height="36" rx="6" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="222" y="286" text-anchor="middle" font-size="17" font-weight="700" fill="#1f6b40">Paused writes during partition</text>
  <text x="430" y="286" font-size="17" font-weight="700" fill="#333">only 2 lost (bug fixed)</text>
  <rect x="698" y="48" width="402" height="278" rx="14" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <text x="899" y="84" text-anchor="middle" font-size="20" font-weight="800" fill="#245077">What changed after Jepsen</text>
  <line x1="740" y1="112" x2="740" y2="294" stroke="#336791" stroke-width="3"/>
  <circle cx="740" cy="128" r="9" fill="#c0392b"/>
  <text x="762" y="124" font-size="18" font-weight="800" fill="#c0392b">May 2013</text>
  <text x="762" y="148" font-size="17" fill="#333">42% acked writes lost on v2.4</text>
  <circle cx="740" cy="204" r="9" fill="#e08a1e"/>
  <text x="762" y="200" font-size="18" font-weight="800" fill="#b85a2b">After 2013</text>
  <text x="762" y="224" font-size="17" fill="#333">Ecosystem moved to acked writes</text>
  <circle cx="740" cy="280" r="9" fill="#2f7d4f"/>
  <text x="762" y="276" font-size="18" font-weight="800" fill="#1f6b40">2021 · MongoDB 5.0</text>
  <text x="762" y="300" font-size="17" fill="#333">w: "majority" became the default</text>
</svg>`;

/* SVG 7 — PSS (3 bản giữ dữ liệu) vs PSA (bẫy Arbiter hạ mặc định xuống w:1). */
const psaVsPss = () => `<svg viewBox="0 0 1110 248" width="1110" height="248" font-family="Arial">
  <rect x="10" y="8" width="530" height="232" rx="14" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="3"/>
  <text x="275" y="42" text-anchor="middle" font-size="22" font-weight="800" fill="#1f6b40">P – S – S (3 data-bearing members)</text>
  <circle cx="115" cy="108" r="38" fill="#2f7d4f"/><text x="115" y="116" text-anchor="middle" font-size="22" font-weight="800" fill="#fff">P</text>
  <circle cx="275" cy="108" r="38" fill="#336791"/><text x="275" y="116" text-anchor="middle" font-size="22" font-weight="800" fill="#fff">S</text>
  <circle cx="435" cy="108" r="38" fill="#336791"/><text x="435" y="116" text-anchor="middle" font-size="22" font-weight="800" fill="#fff">S</text>
  <text x="275" y="178" text-anchor="middle" font-size="19" font-weight="800" fill="#1f6b40">Implicit default: w: "majority"</text>
  <text x="275" y="208" text-anchor="middle" font-size="17" fill="#333">1 secondary down → 2 of 3 still commit majority</text>
  <rect x="570" y="8" width="530" height="232" rx="14" fill="#fdf0ee" stroke="#c0392b" stroke-width="3"/>
  <text x="835" y="42" text-anchor="middle" font-size="22" font-weight="800" fill="#c0392b">P – S – A (The Arbiter Trap · 7.3)</text>
  <circle cx="675" cy="108" r="38" fill="#2f7d4f"/><text x="675" y="116" text-anchor="middle" font-size="22" font-weight="800" fill="#fff">P</text>
  <circle cx="835" cy="108" r="38" fill="#336791"/><text x="835" y="116" text-anchor="middle" font-size="22" font-weight="800" fill="#fff">S</text>
  <circle cx="995" cy="108" r="38" fill="#fff" stroke="#888" stroke-width="3" stroke-dasharray="6 4"/>
  <text x="995" y="102" text-anchor="middle" font-size="20" font-weight="800" fill="#666">A</text>
  <text x="995" y="123" text-anchor="middle" font-size="16" fill="#666">no data</text>
  <text x="835" y="178" text-anchor="middle" font-size="19" font-weight="800" fill="#c0392b">Implicit default drops to w: 1!</text>
  <text x="835" y="208" text-anchor="middle" font-size="17" fill="#333">If S goes down → w: "majority" BLOCKS</text>
</svg>`;

export const slides = lamDeck({ chuong: 'Chapter 6 — Transactions and…', bai: '6.3' }, [
  { cover: true, t: 'Write concern:<br>what “saved” really means', sub: 'w: 0 · w: 1 · j: true · w: "majority" · wtimeout · rollback' },

  { t: 'What you will get from this lesson', body: `
<p style="margin:0;font-size:23px">Every write returns ${c('acknowledged: true')} — <b>write concern</b> is the question you ask before the database answers “saved”: <i>acknowledged by whom, and kept where?</i></p>
${icards([
  [iconSvg('<path d="M12 2L2 7l10 5 10-5-10-5z"/><path d="M2 17l10 5 10-5"/><path d="M2 12l10 5 10-5"/>', '#336791', 42),
    'Five durability levels', `From ${c('w: 0')} to ${c('w: "majority"')} and ${c('w: 3')} — plus a real 300-insert benchmark on replica set ${c('rs3')}.`],
  [iconSvg('<path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"/><line x1="12" y1="9" x2="12" y2="13"/><line x1="12" y1="17" x2="12.01" y2="17"/>', '#c0392b', 42),
    'Partition & rollback live', `Cut a primary off, watch ${c('wtimeout')} return <i>unknown</i>, and see 4 “saved” orders vanish into a BSON rollback file.`],
  [iconSvg('<line x1="18" y1="20" x2="18" y2="10"/><line x1="12" y1="20" x2="12" y2="4"/><line x1="6" y1="20" x2="6" y2="14"/>', '#b85a2b', 42),
    'Real evidence & incidents', 'Jepsen’s 2013 report (42% acked writes lost) and a real-shaped midnight failover outage.'],
  [iconSvg('<path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/><path d="M9 12l2 2 4-4"/>', '#2f7d4f', 42),
    'Production safety rules', `The arbiter (PSA) trap, ${c('retryWrites=true')}, idempotent retries, and 5 interview questions.`],
], 2, { fs: 19 })}
${box('Hands-on goal', 'By the end, for every write concern you can name <b>which failure loses the write</b> — and how to prevent it.', 'lam')}` },

  { t: 'Everyday example first: the post office', body: `
${postOffice()}
<p style="font-size:22px;margin:0">You hand an important document to a counter clerk. “Received” can mean three very different promises — each takes longer and protects against a worse disaster.</p>
${two(
  box('Durability vs latency', 'Waiting for the register book or branch copies costs time, but protects you when a machine or office fails.', ''),
  box('Per-write control', 'MongoDB lets you choose the level <b>per write</b> (or per connection) depending on how valuable the data is.', 'xanh')
)}` },

  { t: 'Write concern: the five levels', body: `
<p style="margin:0;font-size:21px">${kw('Write concern', 'how many members (w) and how durably (j) before acknowledging')}</p>
${layers([
  { t: 'w: 0', s: 'no reply — client misses errors', mau: '#666666', ben: 'Duplicate keys silently lost (2.1)' },
  { t: 'w: 1', s: 'primary applied in memory', mau: '#e08a1e', ben: 'Lost on primary crash or partition' },
  { t: 'w: 1, j: true', s: 'primary wrote to disk journal', mau: '#336791', ben: 'Survives crash (1.4), not failover' },
  { t: 'w: "majority"', s: 'majority of voting members (durable)', mau: '#2f7d4f', ben: 'Survives failover; NEVER rolled back' },
  { t: 'w: 3 / w: &lt;n&gt;', s: 'exactly n members applied it', mau: '#c0392b', ben: 'Blocks if ANY single member is down' },
], { bh: 64, gap: 15, fs: 21 })}
${cap('Add wtimeout (ms) to bound how long the client waits before receiving WriteConcernFailed (code 64).')}` },

  { t: 'Lab setup: three-member replica set (rs3)', body: `
${rs3Topo()}
${term(`$ bash rs3.sh up
rs3 sẵn sàng: 27018 PRIMARY, 27019 SECONDARY, 27020 SECONDARY
rs> rs.status().members.map((m) => m.name + ' ' + m.stateStr +
      (m.optimeDate ? ' oplog tới ' + m.optimeDate.toISOString() : ''))
[ 'localhost:27018 PRIMARY oplog tới 2026-11-24T00:22:31.000Z',
  'localhost:27019 SECONDARY oplog tới 2026-11-24T00:22:21.000Z',
  'localhost:27020 SECONDARY oplog tới 2026-11-24T00:22:21.000Z' ]
rs> db.adminCommand({ getDefaultRWConcern: 1 }).defaultWriteConcern
{ w: 'majority', wtimeout: 0 }`, { sm: true, hl: [9] })}
${box('Default since MongoDB 5.0', `The implicit default write concern is <b>w: "majority"</b>. Before 5.0 it was <b>w: 1</b> — many old blog posts and Stack Overflow answers still assume ${c('w: 1')}. (A real 3-container Docker Compose cluster is in Ch. 7.)`, 'lam')}` },

  { t: 'Measuring the cost: 300 inserts × 4 concerns', body: `
${runMongo(`db.don.drop(); db.don.insertOne({ _id: 'D0' });
for (const wc of [{ w: 1 }, { w: 'majority' },
                  { w: 'majority', j: false }, { w: 3 }]) {
  const t = Date.now();
  for (let i = 0; i < 300; i++) db.thu.insertOne({ i }, { writeConcern: wc });
  print(JSON.stringify(wc).padEnd(26), '300 lệnh:', Date.now() - t, 'ms');
}
db.thu.drop();`, `{"w":1}                    300 lệnh: 224 ms
{"w":"majority"}           300 lệnh: 3104 ms
{"w":"majority","j":false} 300 lệnh: 3131 ms
{"w":3}                    300 lệnh: 397 ms
true`, { sm: true, hlOut: [1, 2, 4] })}
${two(
  box('Spot the surprise', `<b>w: 3</b> (397 ms) was nearly <b>8× faster</b> than <span style="white-space:nowrap"><b>w: "majority"</b></span> (3,104 ms) — and adding ${c('j: false')} to majority did not speed it up!`, ''),
  box('Stable order', 'Exact milliseconds vary by hardware, but the ranking stays the same across runs. Why? Count of copies and disk durability are two separate axes.', 'lam')
)}` },

  { t: 'Two axes, not one line: copies vs durability', body: `
${benchBars()}
${two(
  box('Axis 1 (copies) vs Axis 2 (journal)', '<b>w: 3</b> waits for all three servers in <b>memory</b>. <span style="white-space:nowrap"><b>w: "majority"</b></span> waits until a majority (2+ nodes) have flushed the write to their <b>on-disk journals</b>.', 'lam'),
  box('Why { w: "majority", j: false } stayed slow', `The replica set’s majority commit point still tracks journaled data because ${c('writeConcernMajorityJournalDefault')} is <b>true</b> by default.`, '')
)}` },

  { t: 'Trap: “w: 1 is faster, let’s use it everywhere”', body: `
${vsd(
  `<p style="font-size:20px;margin:0">Drop to ${c('{ w: 1 }')} for orders or payments because 300 single inserts took 224 ms instead of 3,104 ms.</p><p style="font-size:19px;margin:8px 0 0">That latency gap is the <b>price of not losing data</b> on primary failover.</p>`,
  `<p style="font-size:20px;margin:0">Keep ${c('w: "majority"')} and batch with ${c('insertMany')}, ${c('bulkWrite')}, or transactions (Lesson 6.2).</p><p style="font-size:19px;margin:8px 0 0">You pay the journal + replication wait <b>once per batch</b>, not per document.</p>`,
  '✗ Weakening durability for speed', '✓ Batching to stay fast AND safe'
)}
${bang(['Workload', 'Write concern', 'Reasoning'], [
  ['Orders, payments, accounts', '<span class="xanh">w: "majority"</span>', 'Silent loss after failover is unacceptable'],
  ['Bulk imports &amp; multi-doc ops', '<span class="xanh">w: "majority"</span> + batch', 'Amortizes the journal &amp; network wait once per batch'],
  ['Metrics samples, click logs, caches', '<b>w: 1</b>', 'High volume; data you can afford to lose'],
], { co: 20, crit: true })}
${box('Rule of thumb', `Keep ${c('w: "majority"')} as the default for business data — get speed from <b>batching</b>, not by lowering durability. Reserve ${c('w: 1')} strictly for telemetry or caches you can afford to lose.`, 'lam')}` },

  { t: 'Cutting the primary off: w: 1 says “saved”', body: `
${partitionSvg()}
${term(`$ bash rs3.sh ngung-chep 27019 27020
stopReplProducer alwaysOn: 27019 27020
rs> db.don.insertMany([{ _id: 'D-W1-1' }, { _id: 'D-W1-2' }, { _id: 'D-W1-3' }],
      { writeConcern: { w: 1 } })
{ acknowledged: true,
  insertedIds: { '0': 'D-W1-1', '1': 'D-W1-2', '2': 'D-W1-3' } }`, { sm: true, hl: [5] })}
${box('Lab note: why a failpoint, not SIGSTOP?', `Pausing secondaries with ${c('SIGSTOP')} lets the primary push oplog entries into their OS socket buffers, so nothing is lost on resume. ${c('stopReplProducer')} truly blocks fetching — lab-only (<b>never</b> run ${c('enableTestCommands=1')} in production; Ch. 7 cuts a real Docker network).`, 'lam')}` },

  { t: 'Same partition: w: “majority” times out', body: `
${runMongo(`try { db.don.insertOne({ _id: 'D-MAJ' },
  { writeConcern: { w: 'majority', wtimeout: 2000 } }) }
catch (e) { print(e.name, '|', e.message); printjson(e.writeConcernError ?? e.errInfo) }`, `MongoWriteConcernError | waiting for replication timed out
{ code: 64, codeName: 'WriteConcernFailed',
  errmsg: 'waiting for replication timed out',
  errInfo: { wtimeout: true,
    writeConcern: { w: 'majority', wtimeout: 2000, provenance: 'clientSupplied' } } }`, { sm: true, hlOut: [1, 2] })}
${two(
  term(`rs> db.don.find().toArray().map(d => d._id).join(' ')
D0 D-W1-1 D-W1-2 D-W1-3 D-MAJ`, { sm: true, title: 'primary (27018)', hl: [2] }),
  term(`m2> db.getMongo().setReadPref('secondary')
m2> db.don.find().toArray().map(d => d._id).join(' ')
D0`, { sm: true, title: 'secondary (27019)', hl: [3] })
)}
${box('Look closely', `${c('D-MAJ')} returned <b>code 64 (WriteConcernFailed)</b> — yet the primary holds <b>all five</b> documents, while secondary ${c('m2')} holds only ${c('D0')}.`, 'do2')}` },

  { t: 'Trap: wtimeout does NOT mean “not written”', body: `
${flow([
  { t: 'Write sent', s: 'w: "majority", 2s', mau: '#336791' },
  { t: 'Applied locally', s: 'already on primary', mau: '#e08a1e' },
  { t: '2s expires', s: 'code 64 · wtimeout', mau: '#c0392b' },
  { t: 'Outcome: UNKNOWN', s: 'survive or roll back', mau: '#b85a2b' },
], { h: 120, fs: 21 })}
${vsd(
  `<ul style="font-size:20px"><li>Treat as <b>failed</b> &amp; let the user try again → <b>duplicate orders</b></li><li>Treat as <b>saved</b> &amp; confirm → <b>lost data</b> if rolled back</li></ul>`,
  `<ul style="font-size:20px"><li>Retry with the <b>same</b> client-generated ${c('_id')} or unique order number</li><li>Either inserts once, or hits <b>E11000</b> — proving it is already there (Lesson 6.5)</li></ul>`,
  '✗ Guessing “failed” or “saved”', '✓ Idempotent retry with same key'
)}
${box('Honest meaning of wtimeout', `${c('wtimeout')} means “I did not get enough confirmations in time”, <b>never</b> “nothing was written”. Its honest meaning is <b>unknown</b>.`, 'lam')}` },

  { t: 'Failover: a new primary without the four writes', body: `
${term(`$ bash rs3.sh treo 27018
$ bash rs3.sh chep-tiep 27019 27020
$ bash rs3.sh cho-primary 27019 27020
STOP: 27018
stopReplProducer off: 27019 27020
primary mới: 27019 (sau 12 s)`, { sm: true, title: 'terminal · pause old primary & elect new one', hl: [6] })}
${runMongo(`db.don.insertOne({ _id: 'D-MOI' }); db.don.find().toArray().map((d) => d._id).join(' ')`, `D0 D-MOI`, { sm: true, hlOut: [1] })}
${two(
  box('Election (~10 s timeout)', `With 27018 paused, <b>27019 + 27020</b> form a majority (2 of 3) and elect <b>27019</b>. Its oplog holds only ${c('D0')} — none of the 4 writes from 27018.`, 'lam'),
  box('History has diverged', `The app keeps serving traffic and commits <span style="white-space:nowrap">${c('D-MOI')}</span> with majority. The cluster’s authoritative history is now <b>D0 → D-MOI</b>.`, '')
)}` },

  { t: 'The old primary returns — and rolls back 4 orders', body: `
${term(`$ bash rs3.sh chay 27018 && sleep 25
$ docker exec mgo-rs3 bash -c 'cd /data/27018 && ls rollback/*/ && bsondump …/removed.*.bson'
CONT: 27018
27018 PRIMARY, 27019 SECONDARY, 27020 SECONDARY
removed.2026-11-24T00-23-16.0.bson
{"_id":"D-W1-2"}
{"_id":"D-W1-1"}
{"_id":"D-MAJ"}
{"_id":"D-W1-3"}`, { sm: true, title: 'terminal · resume 27018 & dump rollback BSON', hl: [5, 6, 7, 8, 9] })}
${term(`rs> db.don.find().toArray().map((d) => d._id).join(' ')
D0 D-MOI`, { sm: true, hl: [2] })}
${box('Four orders gone from the database', `27018 saw its history had diverged, undid all 4 writes into ${c('rollback/<uuid>/removed.<time>.bson')}, caught up, and reclaimed PRIMARY (higher priority). Three had returned <b>acknowledged: true</b> — now sitting unnoticed on one server’s disk.`, 'do2')}` },

  { t: 'Why w: “majority” is never rolled back', body: `
${rollbackAndQuorum()}
${box('The Golden Rule', 'A write acknowledged with <b>w: "majority"</b> is <b>never rolled back</b> — a majority already holds it, so any new primary elected by a majority must hold it too.', 'xanh')}` },

  { t: 'Real report: “Call me maybe: MongoDB” (Jepsen, 2013)', body: `
${jepsenChart()}
${box('Same mechanism, in slow motion', 'Our single-container lab reproduced on purpose the exact partition-and-rollback mechanism Kyle Kingsbury demonstrated on MongoDB 2.4 in May 2013.', 'lam')}` },

  { t: 'Two essentials: the arbiter trap & retryable writes', body: `
${psaVsPss()}
${two(
  box('Retryable writes (retryWrites=true)', 'Driver default: if a single write hits a network error or primary step-down, the driver retries it <b>once</b> on the new primary and the server deduplicates it.', 'lam'),
  box('What retryWrites does NOT cover', 'Covers the brief failover blip — does <b>not</b> cover a <b>wtimeout</b>, and does <b>not</b> make <b>w: 1</b> safe against rollback.', 'do2')
)}` },

  { t: 'At work: orders vanished after a “small incident”', body: `
${box('A real-shaped outsourcing post-mortem', `The hosting provider restarts a network switch at night → MongoDB fails over in a few seconds → morning reconciliation finds <b>dozens of orders</b> with customer confirmation emails that do not exist in the database. The connection string had ${c('w=1')} “for performance”, set years ago.`, 'do2')}
<p style="margin:0;font-size:21px;font-weight:700;color:#262626">Your 4-step response playbook:</p>
${steps([
  `<b>Recover lost orders:</b> find ${c('rollback/')} files on the old primary; inspect each order and restore with ${c('bsondump')} / ${c('mongorestore')}.`,
  `<b>Fix durability:</b> change write concern back to ${c('w: "majority"')} (or remove the ${c('w=1')} override so the 5.0+ default applies).`,
  `<b>Make order creation idempotent:</b> assign a unique order number so any timeout can be retried safely.`,
  `<b>Alert &amp; answer “too slow”:</b> add an alert on ${c('"rollback"')} logs — and show the team the batch numbers from Lesson 6.2.`,
])}` },

  { t: 'What an interviewer will ask', body: `
${bang(['Interview question', 'Strong, concise answer'], [
  ['What does w: "majority" guarantee?', 'A majority of voting members hold the write durably (journaled by default); never rolled back after failover.'],
  ['What is a rollback in MongoDB?', `A former primary undoing writes the new majority never received; saved to ${c('rollback/*.bson')} for manual recovery.`],
  ['Write concern timed out — was it written?', '<b>Unknown:</b> applied on primary, maybe not replicated, may survive or roll back. Retry idempotently with same key.'],
  ['What is the default write concern?', `<b>w: "majority"</b> since MongoDB 5.0 (was ${c('w: 1')} before) — except PSA sets with an arbiter, which drop to ${c('w: 1')}.`],
  ['Why not w: 3 instead of majority?', 'Blocks as soon as 1 member is down, and RAM ack ≠ journaled durability; majority tolerates a minority failure.'],
], { co: 19, crit: true })}
${cap('Cross-link: Distributed Systems 5.4 — Isolation levels vs consistency models (where write concern & replication fit).')}` },

  { t: 'Exercise: test your durability instincts', body: `
${steps([
  `<b>5-member replica set:</b> 5 data-bearing voting members. How many must ack ${c('w: "majority"')}? How many can be down while majority writes still succeed?`,
  `<b>Cut 1 secondary only:</b> run ${c('bash rs3.sh up')} then ${c('bash rs3.sh ngung-chep 27020')}. Predict &amp; test with ${c('wtimeout: 2000')}: does ${c('w: "majority"')} succeed? Does ${c('w: 3')}? Clean up with ${c('bash rs3.sh down')}.`,
  `<b>Safe order creation:</b> your service uses ${c('insertOne')} + default write concern. Handle ${c('WriteConcernFailed')} so the customer is never charged twice and no order is lost.`,
])}
${box('Suggested answers', `<p style="margin:0;font-size:19px"><b>1)</b> Majority of 5 = <b>3</b>; up to <b>2</b> can be down (3 down → majority waits or times out).</p>
<p style="margin:4px 0 0;font-size:19px"><b>2)</b> ${c('w: "majority"')} <b>succeeds</b> (primary + 27019 = 2/3). ${c('w: 3')} <b>fails</b> with ${c('WriteConcernFailed')} after 2 s (27020 never confirms).</p>
<p style="margin:4px 0 0;font-size:19px"><b>3)</b> Give each order a client-generated unique ${c('_id')}/order number with a unique index. On timeout, retry the same insert (succeeds or hits <b>E11000</b> → read back). Charge the card only after confirmation, using the same key for gateway deduplication.</p>`, 'xanh')}` },

  { t: 'Check yourself', to: true, giua: true, body: `
<ol>
<li>Why was ${c('w: 3')} faster than ${c('w: "majority"')} in our 300-insert benchmark?</li>
<li>Your app receives ${c('WriteConcernFailed')} (code 64, ${c('wtimeout')}). Why is telling the user “failed, try again” with a new order ID dangerous?</li>
<li>Why is a ${c('w: "majority"')} write never rolled back — and which replica-set setup silently drops the default back to ${c('w: 1')}?</li>
</ol>
${box('Answers', '1) <b>w: 3</b> only waits for RAM on 3 members; <b>w: "majority"</b> waits for on-disk journal flushes on a majority. 2) <b>wtimeout</b> means <i>unknown</i> — the write is already on the primary, so a new ID creates duplicates; retry with the <b>same</b> unique key. 3) Any majority-elected new primary overlaps with the write majority. A <b>PSA</b> set (with an arbiter) lowers the implicit default to <b>w: 1</b>.', 'xanh')}` },

  { t: 'Summary', giua: true, body: `
<ul>
<li><b>“acknowledged”</b> means “stored as far as the write concern asked” — nothing more</li>
<li>${c('w: 1')} is fast and can be <b>rolled back</b>; ${c('w: "majority"')} is slower and <b>never rolled back</b></li>
<li>A ${c('wtimeout')} means <b>unknown</b>: the write may be on the primary — retry with the <b>same unique key</b></li>
<li>Rollback files (${c('rollback/*.bson')}) sit on the old primary until someone knows to look for them</li>
<li>Default is <b>majority</b> since 5.0 — except <b>PSA (arbiter)</b> sets and legacy ${c('w=1')} overrides</li>
<li>Go faster with <b>batches and transactions</b> (Lesson 6.2), not by weakening durability</li>
</ul>
${two(
  box('Done when…', 'For every write concern, you can name which failure makes the write disappear — and you have seen a rollback BSON file.', 'xanh'),
  box('Next lesson', '<b>6.4 — Read concern</b>: once writes land across replicas, what does a reader actually see? (<b>6.5 — Lab</b> builds idempotent retries.)', 'lam')
)}` },
]);
