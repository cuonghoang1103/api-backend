/**
 * mgo-07-5 — MongoDB · Chapter 7 · Lesson 7.5 "Choosing a shard key: cardinality, frequency, monotonic keys"
 * Nguồn: ngu-canh/bai-web.html (MongoDB 8.0, output mongosh chạy thật).
 */
import {
  lamDeck, runMongo, bang, two, box, steps, cards, icards, iconSvg, hub, flow, vsd, c,
} from './_mgo-chung.mjs';

export const deck = {
  key: 'mgo-07-5',
  code: 'MGO 7.5',
  title: 'Choosing a shard key: cardinality, frequency, monotonic keys',
  sub: 'analyzeShardKey · hot shards · jumbo chunks · reshardCollection · zones',
};

/* SVG 1: Bưu cục chia thư vào ngăn — 3 cách chia sai / đánh đổi. */
const pigeonholesSvg = () => `<svg viewBox="0 0 1110 296" width="1110" height="296" font-family="Arial">
  <defs>
    <marker id="arO" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto">
      <path d="M0,0 L10,5 L0,10 z" fill="#b85a2b"/>
    </marker>
    <marker id="arB" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto">
      <path d="M0,0 L10,5 L0,10 z" fill="#336791"/>
    </marker>
  </defs>

  <!-- Panel 1: By province -->
  <rect x="2" y="4" width="346" height="288" rx="12" fill="#fdf0ee" stroke="#c0392b" stroke-width="2.5"/>
  <text x="175" y="36" text-anchor="middle" font-size="21" font-weight="800" fill="#a52a1d">1. By province</text>
  <text x="175" y="60" text-anchor="middle" font-size="16" fill="#666">only 63 holes — low cardinality</text>
  <rect x="22" y="122" width="94" height="78" rx="6" fill="#fff" stroke="#c0392b" stroke-width="2"/>
  <rect x="28" y="168" width="82" height="26" rx="3" fill="#e3a59c"/>
  <text x="69" y="114" text-anchor="middle" font-size="16" font-weight="700" fill="#555">HN</text>
  <rect x="128" y="122" width="94" height="78" rx="6" fill="#fff" stroke="#c0392b" stroke-width="3"/>
  <rect x="134" y="88" width="82" height="106" rx="4" fill="#c0392b" opacity=".82"/>
  <text x="175" y="148" text-anchor="middle" font-size="16" font-weight="800" fill="#fff">HCM</text>
  <text x="175" y="172" text-anchor="middle" font-size="16" font-weight="700" fill="#fff">FULL!</text>
  <rect x="234" y="122" width="94" height="78" rx="6" fill="#fff" stroke="#c0392b" stroke-width="2"/>
  <rect x="240" y="178" width="82" height="16" rx="3" fill="#e3a59c"/>
  <text x="281" y="114" text-anchor="middle" font-size="16" font-weight="700" fill="#555">DN</text>
  <text x="175" y="238" text-anchor="middle" font-size="17" font-weight="800" fill="#a52a1d">HCM overflows — cannot split</text>
  <text x="175" y="266" text-anchor="middle" font-size="16" fill="#555">extra clerks have no hole to take</text>

  <!-- Panel 2: By date received -->
  <rect x="382" y="4" width="346" height="288" rx="12" fill="#fff7ef" stroke="#e08a1e" stroke-width="2.5"/>
  <text x="555" y="36" text-anchor="middle" font-size="21" font-weight="800" fill="#b85a2b">2. By date received</text>
  <text x="555" y="60" text-anchor="middle" font-size="16" fill="#666">monotonic — always grows</text>
  <rect x="402" y="122" width="94" height="78" rx="6" fill="#fff" stroke="#bfbfbf" stroke-width="2"/>
  <text x="449" y="168" text-anchor="middle" font-size="16" fill="#888">Mon (idle)</text>
  <rect x="508" y="122" width="94" height="78" rx="6" fill="#fff" stroke="#bfbfbf" stroke-width="2"/>
  <text x="555" y="168" text-anchor="middle" font-size="16" fill="#888">Tue (idle)</text>
  <rect x="614" y="122" width="94" height="78" rx="6" fill="#e08a1e" fill-opacity=".22" stroke="#b85a2b" stroke-width="3"/>
  <text x="661" y="168" text-anchor="middle" font-size="17" font-weight="800" fill="#b85a2b">Today</text>
  <line x1="661" y1="74" x2="661" y2="115" stroke="#b85a2b" stroke-width="4" marker-end="url(#arO)"/>
  <text x="560" y="96" text-anchor="middle" font-size="16" font-weight="700" fill="#b85a2b">all new mail →</text>
  <text x="555" y="238" text-anchor="middle" font-size="17" font-weight="800" fill="#b85a2b">All new mail hits "Today"</text>
  <text x="555" y="266" text-anchor="middle" font-size="16" fill="#555">1 clerk works, the others watch</text>

  <!-- Panel 3: By hash of address -->
  <rect x="762" y="4" width="346" height="288" rx="12" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <text x="935" y="36" text-anchor="middle" font-size="21" font-weight="800" fill="#245077">3. By address hash</text>
  <text x="935" y="60" text-anchor="middle" font-size="16" fill="#666">even spread — no locality</text>
  <rect x="782" y="122" width="94" height="78" rx="6" fill="#fff" stroke="#336791" stroke-width="2"/>
  <rect x="788" y="152" width="82" height="42" rx="3" fill="#336791" opacity=".45"/>
  <text x="829" y="144" text-anchor="middle" font-size="16" font-weight="700" fill="#245077">Hole 1</text>
  <rect x="888" y="122" width="94" height="78" rx="6" fill="#fff" stroke="#336791" stroke-width="2"/>
  <rect x="894" y="152" width="82" height="42" rx="3" fill="#336791" opacity=".45"/>
  <text x="935" y="144" text-anchor="middle" font-size="16" font-weight="700" fill="#245077">Hole 2</text>
  <rect x="994" y="122" width="94" height="78" rx="6" fill="#fff" stroke="#336791" stroke-width="2"/>
  <rect x="1000" y="152" width="82" height="42" rx="3" fill="#336791" opacity=".45"/>
  <text x="1041" y="144" text-anchor="middle" font-size="16" font-weight="700" fill="#245077">Hole 3</text>
  <line x1="935" y1="78" x2="835" y2="116" stroke="#336791" stroke-width="2.5" stroke-dasharray="5 4" marker-end="url(#arB)"/>
  <line x1="935" y1="78" x2="935" y2="116" stroke="#336791" stroke-width="2.5" stroke-dasharray="5 4" marker-end="url(#arB)"/>
  <line x1="935" y1="78" x2="1035" y2="116" stroke="#336791" stroke-width="2.5" stroke-dasharray="5 4" marker-end="url(#arB)"/>
  <text x="935" y="238" text-anchor="middle" font-size="17" font-weight="800" fill="#245077">Even spread across all holes</text>
  <text x="935" y="266" text-anchor="middle" font-size="16" fill="#555">"my street?" → check every hole</text>
</svg>`;

/* SVG 3: So sánh trực quan +20,000 đơn mới — ranged ngay (hot shard) vs hashed (rải đều), số thật từ bài web. */
const monotonicSvg = () => `<svg viewBox="0 0 1110 250" width="1110" height="250" font-family="Arial">
  <!-- Left: Ranged ngay -->
  <rect x="2" y="2" width="538" height="246" rx="12" fill="#fdf0ee" stroke="#c0392b" stroke-width="2.5"/>
  <text x="271" y="34" text-anchor="middle" font-size="20" font-weight="800" fill="#a52a1d">Ranged { ngay: 1 } — +20,000 new orders</text>
  <text x="24" y="88" font-size="18" font-weight="800" fill="#262626">sh1</text>
  <rect x="72" y="64" width="209" height="32" rx="4" fill="#336791"/>
  <rect x="281" y="64" width="60" height="32" rx="4" fill="#c0392b"/>
  <text x="352" y="86" font-size="17" font-weight="800" fill="#a52a1d">89,682 (+20k HOT)</text>
  <text x="24" y="140" font-size="18" font-weight="800" fill="#262626">sh2</text>
  <rect x="72" y="116" width="221" height="32" rx="4" fill="#336791" opacity=".75"/>
  <text x="304" y="138" font-size="17" fill="#555">73,658 (+0)</text>
  <text x="24" y="192" font-size="18" font-weight="800" fill="#262626">sh3</text>
  <rect x="72" y="168" width="170" height="32" rx="4" fill="#336791" opacity=".75"/>
  <text x="253" y="190" font-size="17" fill="#555">56,660 (+0)</text>
  <text x="271" y="232" text-anchor="middle" font-size="17" font-weight="700" fill="#a52a1d">All 20,000 hit sh1 (range up to MaxKey)</text>

  <!-- Right: Hashed -->
  <rect x="570" y="2" width="538" height="246" rx="12" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="839" y="34" text-anchor="middle" font-size="20" font-weight="800" fill="#1f6b40">Hashed — same +20,000 new orders</text>
  <text x="592" y="88" font-size="18" font-weight="800" fill="#262626">sh1</text>
  <rect x="640" y="64" width="216" height="32" rx="4" fill="#336791"/>
  <rect x="856" y="64" width="22" height="32" rx="4" fill="#2f7d4f"/>
  <text x="888" y="86" font-size="17" font-weight="700" fill="#1f6b40">79,267 (+7,314)</text>
  <text x="592" y="140" font-size="18" font-weight="800" fill="#262626">sh2</text>
  <rect x="640" y="116" width="216" height="32" rx="4" fill="#336791"/>
  <rect x="856" y="116" width="21" height="32" rx="4" fill="#2f7d4f"/>
  <text x="888" y="138" font-size="17" font-weight="700" fill="#1f6b40">79,235 (+7,123)</text>
  <text x="592" y="192" font-size="18" font-weight="800" fill="#262626">sh3</text>
  <rect x="640" y="168" width="168" height="32" rx="4" fill="#336791"/>
  <rect x="808" y="168" width="17" height="32" rx="4" fill="#2f7d4f"/>
  <text x="836" y="190" font-size="17" font-weight="700" fill="#1f6b40">61,498 (+5,563)</text>
  <text x="839" y="232" text-anchor="middle" font-size="17" font-weight="700" fill="#1f6b40">Writes split cleanly across all 3 shards</text>
</svg>`;

/* SVG 4: 3 chunk JUMBO kẹt trên sh1, sh2/sh3 trống rỗng. */
const jumboSvg = () => `<svg viewBox="0 0 1110 200" width="1110" height="200" font-family="Arial">
  <rect x="2" y="4" width="676" height="192" rx="12" fill="#fdf0ee" stroke="#c0392b" stroke-width="2.5"/>
  <text x="340" y="34" text-anchor="middle" font-size="20" font-weight="800" fill="#a52a1d">sh1 — 120,000 orders (all 3 ranges stuck here)</text>

  <rect x="22" y="50" width="168" height="104" rx="8" fill="#fff" stroke="#c0392b" stroke-width="2"/>
  <text x="106" y="76" text-anchor="middle" font-size="16" font-weight="700" fill="#333">MinKey.."HCM"</text>
  <text x="106" y="106" text-anchor="middle" font-size="18" font-weight="800" fill="#262626">DN: 20,023</text>
  <rect x="56" y="118" width="100" height="26" rx="5" fill="#c0392b"/>
  <text x="106" y="137" text-anchor="middle" font-size="16" font-weight="800" fill="#fff">JUMBO</text>

  <rect x="206" y="50" width="268" height="104" rx="8" fill="#fff" stroke="#c0392b" stroke-width="3"/>
  <text x="340" y="76" text-anchor="middle" font-size="16" font-weight="700" fill="#333">"HCM".."HN"</text>
  <text x="340" y="106" text-anchor="middle" font-size="18" font-weight="800" fill="#a52a1d">HCM: 60,135 (50%)</text>
  <rect x="234" y="118" width="212" height="26" rx="5" fill="#c0392b"/>
  <text x="340" y="137" text-anchor="middle" font-size="16" font-weight="800" fill="#fff">✗ JUMBO · indivisible</text>

  <rect x="490" y="50" width="168" height="104" rx="8" fill="#fff" stroke="#c0392b" stroke-width="2"/>
  <text x="574" y="76" text-anchor="middle" font-size="16" font-weight="700" fill="#333">"HN"..MaxKey</text>
  <text x="574" y="106" text-anchor="middle" font-size="18" font-weight="800" fill="#262626">HN: 39,842</text>
  <rect x="524" y="118" width="100" height="26" rx="5" fill="#c0392b"/>
  <text x="574" y="137" text-anchor="middle" font-size="16" font-weight="800" fill="#fff">JUMBO</text>

  <text x="340" y="182" text-anchor="middle" font-size="16" font-weight="700" fill="#a52a1d">Identical key on every doc → cannot split → balancer cannot move</text>

  <rect x="708" y="4" width="186" height="192" rx="12" fill="#f7f7f7" stroke="#999" stroke-width="2.5" stroke-dasharray="8 6"/>
  <text x="801" y="68" text-anchor="middle" font-size="22" font-weight="800" fill="#666">sh2</text>
  <text x="801" y="110" text-anchor="middle" font-size="22" font-weight="800" fill="#999">0 docs</text>
  <text x="801" y="152" text-anchor="middle" font-size="16" fill="#777">idle — nothing</text>
  <text x="801" y="174" text-anchor="middle" font-size="16" fill="#777">to migrate</text>

  <rect x="922" y="4" width="186" height="192" rx="12" fill="#f7f7f7" stroke="#999" stroke-width="2.5" stroke-dasharray="8 6"/>
  <text x="1015" y="68" text-anchor="middle" font-size="22" font-weight="800" fill="#666">sh3</text>
  <text x="1015" y="110" text-anchor="middle" font-size="22" font-weight="800" fill="#999">0 docs</text>
  <text x="1015" y="152" text-anchor="middle" font-size="16" fill="#777">idle — nothing</text>
  <text x="1015" y="174" text-anchor="middle" font-size="16" fill="#777">to migrate</text>
</svg>`;

/* SVG 5: Tần suất lệch (1 khách sỉ 1,780 đơn) vs cắt nhỏ nhờ thêm trường đuôi ngay. */
const freqSvg = () => `<svg viewBox="0 0 1110 245" width="1110" height="245" font-family="Arial">
  <defs>
    <marker id="arF" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto">
      <path d="M0,0 L10,5 L0,10 z" fill="#b85a2b"/>
    </marker>
  </defs>

  <rect x="2" y="4" width="516" height="237" rx="12" fill="#fdf0ee" stroke="#c0392b" stroke-width="2.5"/>
  <text x="260" y="34" text-anchor="middle" font-size="20" font-weight="800" fill="#a52a1d">Single key { khachId: 1 } — skewed frequency</text>
  <line x1="28" y1="194" x2="492" y2="194" stroke="#888" stroke-width="2"/>
  <rect x="40" y="168" width="24" height="26" rx="3" fill="#336791" opacity=".7"/>
  <rect x="74" y="162" width="24" height="32" rx="3" fill="#336791" opacity=".7"/>
  <rect x="108" y="174" width="24" height="20" rx="3" fill="#336791" opacity=".7"/>
  <rect x="142" y="158" width="24" height="36" rx="3" fill="#336791" opacity=".7"/>
  <rect x="176" y="170" width="24" height="24" rx="3" fill="#336791" opacity=".7"/>
  <rect x="216" y="56" width="68" height="138" rx="5" fill="#c0392b"/>
  <text x="250" y="132" text-anchor="middle" font-size="16" font-weight="800" fill="#fff">HOT</text>
  <text x="300" y="88" font-size="17" font-weight="800" fill="#a52a1d">1 wholesale buyer</text>
  <text x="300" y="114" font-size="17" fill="#404040">1,780 orders</text>
  <text x="300" y="140" font-size="16" fill="#a52a1d">1 indivisible range</text>
  <text x="260" y="226" text-anchor="middle" font-size="16" fill="#555">5,000 values look fine — until one value dominates</text>

  <line x1="528" y1="122" x2="582" y2="122" stroke="#b85a2b" stroke-width="4" marker-end="url(#arF)"/>

  <rect x="592" y="4" width="516" height="237" rx="12" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="850" y="34" text-anchor="middle" font-size="20" font-weight="800" fill="#1f6b40">Compound { khachId: 1, ngay: 1 } — splittable</text>
  <text x="850" y="64" text-anchor="middle" font-size="16" fill="#555">Same wholesale buyer split across shards by date:</text>

  <rect x="618" y="84" width="144" height="96" rx="9" fill="#fff" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="690" y="116" text-anchor="middle" font-size="18" font-weight="800" fill="#1f6b40">sh1</text>
  <text x="690" y="144" text-anchor="middle" font-size="16" fill="#333">buyer · Jan–Apr</text>
  <text x="690" y="168" text-anchor="middle" font-size="16" fill="#666">splittable</text>

  <rect x="778" y="84" width="144" height="96" rx="9" fill="#fff" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="850" y="116" text-anchor="middle" font-size="18" font-weight="800" fill="#1f6b40">sh2</text>
  <text x="850" y="144" text-anchor="middle" font-size="16" fill="#333">buyer · May–Aug</text>
  <text x="850" y="168" text-anchor="middle" font-size="16" fill="#666">splittable</text>

  <rect x="938" y="84" width="144" height="96" rx="9" fill="#fff" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="1010" y="116" text-anchor="middle" font-size="18" font-weight="800" fill="#1f6b40">sh3</text>
  <text x="1010" y="144" text-anchor="middle" font-size="16" fill="#333">buyer · Sep–Dec</text>
  <text x="1010" y="168" text-anchor="middle" font-size="16" fill="#666">splittable</text>

  <text x="850" y="226" text-anchor="middle" font-size="16" font-weight="700" fill="#1f6b40">Max frequency drops 1,780 → 2 · spreads load cleanly</text>
</svg>`;

/* SVG 7: Zones BAC / NAM / TRUNG gắn lên 3 shard. */
const zonesSvg = () => `<svg viewBox="0 0 1110 250" width="1110" height="250" font-family="Arial">
  <defs>
    <marker id="arZ" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto">
      <path d="M0,0 L10,5 L0,10 z" fill="#b85a2b"/>
    </marker>
  </defs>
  <rect x="235" y="4" width="640" height="46" rx="10" fill="#336791"/>
  <text x="555" y="34" text-anchor="middle" font-size="20" font-weight="800" fill="#fff">mongos + Balancer · keeps each range inside its Zone</text>
  <line x1="380" y1="50" x2="180" y2="90" stroke="#b85a2b" stroke-width="3" marker-end="url(#arZ)"/>
  <line x1="555" y1="50" x2="555" y2="90" stroke="#b85a2b" stroke-width="3" marker-end="url(#arZ)"/>
  <line x1="730" y1="50" x2="930" y2="90" stroke="#b85a2b" stroke-width="3" marker-end="url(#arZ)"/>

  <!-- BAC -->
  <rect x="2" y="96" width="338" height="148" rx="12" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <rect x="106" y="106" width="130" height="28" rx="6" fill="#336791"/>
  <text x="171" y="126" text-anchor="middle" font-size="16" font-weight="800" fill="#fff">ZONE: BAC</text>
  <text x="171" y="162" text-anchor="middle" font-size="21" font-weight="800" fill="#245077">sh1 · Hà Nội</text>
  <text x="171" y="190" text-anchor="middle" font-size="16" font-family="Menlo,monospace" fill="#404040">vung:"HN", Min..Max</text>
  <text x="171" y="226" text-anchor="middle" font-size="20" font-weight="800" fill="#245077">39,842 orders</text>

  <!-- NAM -->
  <rect x="386" y="96" width="338" height="148" rx="12" fill="#fff7ef" stroke="#e08a1e" stroke-width="2.5"/>
  <rect x="490" y="106" width="130" height="28" rx="6" fill="#e08a1e"/>
  <text x="555" y="126" text-anchor="middle" font-size="16" font-weight="800" fill="#fff">ZONE: NAM</text>
  <text x="555" y="162" text-anchor="middle" font-size="21" font-weight="800" fill="#b85a2b">sh2 · TP.HCM</text>
  <text x="555" y="190" text-anchor="middle" font-size="16" font-family="Menlo,monospace" fill="#404040">vung:"HCM", Min..Max</text>
  <text x="555" y="226" text-anchor="middle" font-size="20" font-weight="800" fill="#b85a2b">60,135 orders</text>

  <!-- TRUNG -->
  <rect x="770" y="96" width="338" height="148" rx="12" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <rect x="866" y="106" width="146" height="28" rx="6" fill="#2f7d4f"/>
  <text x="939" y="126" text-anchor="middle" font-size="16" font-weight="800" fill="#fff">ZONE: TRUNG</text>
  <text x="939" y="162" text-anchor="middle" font-size="21" font-weight="800" fill="#1f6b40">sh3 · Đà Nẵng</text>
  <text x="939" y="190" text-anchor="middle" font-size="16" font-family="Menlo,monospace" fill="#404040">vung:"DN", Min..Max</text>
  <text x="939" y="226" text-anchor="middle" font-size="20" font-weight="800" fill="#1f6b40">20,023 orders</text>
</svg>`;

/* SVG 8: Vì sao find({ vung: 'HN' }) chạm cả sh1 và sh3 — điểm biên ("HN", MaxKey). */
const rangeBoundSvg = () => `<svg viewBox="0 0 1110 146" width="1110" height="146" font-family="Arial">
  <rect x="10" y="42" width="230" height="54" rx="6" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2"/>
  <text x="125" y="66" text-anchor="middle" font-size="16" font-weight="700" fill="#1f6b40">DN · Min..Max</text>
  <text x="125" y="88" text-anchor="middle" font-size="16" fill="#555">sh3 (TRUNG)</text>

  <rect x="244" y="42" width="238" height="54" rx="6" fill="#fff7ef" stroke="#e08a1e" stroke-width="2"/>
  <text x="363" y="66" text-anchor="middle" font-size="16" font-weight="700" fill="#b85a2b">HCM · Min..Max</text>
  <text x="363" y="88" text-anchor="middle" font-size="16" fill="#555">sh2 (NAM)</text>

  <rect x="486" y="42" width="320" height="54" rx="6" fill="#eef4fa" stroke="#336791" stroke-width="3"/>
  <text x="646" y="66" text-anchor="middle" font-size="17" font-weight="800" fill="#245077">HN · MinKey .. MaxKey</text>
  <text x="646" y="88" text-anchor="middle" font-size="16" fill="#245077">sh1 (BAC) → 39,842 docs</text>

  <rect x="810" y="42" width="290" height="54" rx="6" fill="#fdf0ee" stroke="#c0392b" stroke-width="2.5" stroke-dasharray="7 5"/>
  <text x="955" y="66" text-anchor="middle" font-size="16" font-weight="700" fill="#a52a1d">Empty gap after HN (no zone)</text>
  <text x="955" y="88" text-anchor="middle" font-size="16" fill="#a52a1d">sits on sh3 → 0 docs</text>

  <circle cx="808" cy="69" r="9" fill="#c0392b" stroke="#fff" stroke-width="2.5"/>
  <text x="808" y="26" text-anchor="middle" font-size="16" font-weight="800" fill="#c0392b">boundary ("HN", MaxKey)</text>

  <path d="M488,104 L488,116 L822,116 L822,104" fill="none" stroke="#c0392b" stroke-width="2.5"/>
  <text x="555" y="139" text-anchor="middle" font-size="16" font-weight="700" fill="#262626">find({ vung: "HN" }) bounds include that boundary point → mongos asks sh1 AND sh3</text>
</svg>`;

/* SVG 9: Sự cố đi làm — flash sale nửa đêm và khoá sellerId. */
const flashSaleSvg = () => `<svg viewBox="0 0 1110 182" width="1110" height="182" font-family="Arial">
  <defs>
    <marker id="arS" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto">
      <path d="M0,0 L10,5 L0,10 z" fill="#b85a2b"/>
    </marker>
  </defs>
  <rect x="2" y="6" width="336" height="170" rx="12" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <text x="170" y="38" text-anchor="middle" font-size="19" font-weight="800" fill="#245077">Year 1: { sellerId: 1 }</text>
  <text x="170" y="76" text-anchor="middle" font-size="17" fill="#333">20,000 sellers spread out</text>
  <text x="170" y="106" text-anchor="middle" font-size="17" fill="#333">every dashboard is targeted</text>
  <text x="170" y="152" text-anchor="middle" font-size="18" font-weight="800" fill="#1f6b40">Works smoothly ✓</text>

  <line x1="342" y1="91" x2="381" y2="91" stroke="#b85a2b" stroke-width="3.5" marker-end="url(#arS)"/>

  <rect x="387" y="6" width="336" height="170" rx="12" fill="#fdf0ee" stroke="#c0392b" stroke-width="2.5"/>
  <text x="555" y="38" text-anchor="middle" font-size="19" font-weight="800" fill="#a52a1d">Midnight flash sale!</text>
  <text x="555" y="76" text-anchor="middle" font-size="17" fill="#333">1 seller = 80% load for 2 hrs</text>
  <text x="555" y="106" text-anchor="middle" font-size="17" font-weight="700" fill="#a52a1d">1 shard burns → JUMBO</text>
  <text x="555" y="152" text-anchor="middle" font-size="18" font-weight="800" fill="#a52a1d">Other shards sit idle ✗</text>

  <line x1="727" y1="91" x2="766" y2="91" stroke="#b85a2b" stroke-width="3.5" marker-end="url(#arS)"/>

  <rect x="772" y="6" width="336" height="170" rx="12" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="940" y="38" text-anchor="middle" font-size="19" font-weight="800" fill="#1f6b40">Post-incident fix</text>
  <text x="940" y="76" text-anchor="middle" font-size="16" font-family="Menlo,monospace" fill="#262626">refine → { sellerId:1, _id:1 }</text>
  <text x="940" y="106" text-anchor="middle" font-size="17" fill="#333">pre-split + zone big sellers</text>
  <text x="940" y="152" text-anchor="middle" font-size="18" font-weight="800" fill="#1f6b40">Big seller splits cleanly ✓</text>
</svg>`;

/* Icon nét mảnh 1 màu cho icards. */
const icoMeasure = iconSvg('<path d="M3 3v18h18"/><path d="M7 15l4-4 3 3 6-7"/>', '#336791');
const icoTrap = iconSvg('<path d="M12 3L2 20h20L12 3z"/><path d="M12 9v5"/><circle cx="12" cy="17" r=".8"/>', '#c0392b');
const icoFix = iconSvg('<path d="M21 12a9 9 0 0 0-9-9 9 9 0 0 0-7 3.3L3 8"/><path d="M3 3v5h5"/><path d="M3 12a9 9 0 0 0 9 9 9 9 0 0 0 7-3.3L21 16"/><path d="M16 16h5v5"/>', '#2f7d4f');
const icoZone = iconSvg('<circle cx="12" cy="12" r="9"/><path d="M3 12h18"/><path d="M12 3a14 14 0 0 1 0 18"/><path d="M12 3a14 14 0 0 0 0 18"/>', '#b85a2b');
const icoLaw = iconSvg('<path d="M12 3v18"/><path d="M5 7h14"/><path d="M5 7l-2 6h4l-2-6z"/><path d="M19 7l-2 6h4l-2-6z"/><path d="M8 21h8"/>', '#336791', 40);
const icoBolt = iconSvg('<path d="M13 2L4 14h7l-1 8 9-12h-7l1-8z"/>', '#b85a2b', 40);
const icoTier = iconSvg('<rect x="3" y="4" width="18" height="5" rx="1"/><rect x="3" y="10" width="18" height="5" rx="1"/><rect x="3" y="16" width="18" height="5" rx="1"/>', '#2f7d4f', 40);

export const slides = lamDeck({ chuong: 'Chapter 7 — Replica sets and sharding', bai: '7.5' }, [
  {
    cover: true,
    t: 'Choosing a shard key:<br>cardinality, frequency,<br>monotonic keys',
    sub: 'Measure with analyzeShardKey, avoid hot shards &amp; jumbo chunks,<br>fix bad keys live, and keep data in its region with zones.',
  },

  {
    t: 'What you will get from this lesson',
    body: `
<p style="margin:0;font-size:23px">Every property of a sharded cluster — even fill, cheap queries, whether adding a shard helps — follows from <b>one decision</b>: the <b>shard key</b>.</p>
${icards([
  [icoMeasure, 'Measure before choosing', `Run ${c('analyzeShardKey')} (7.0+) on real data to inspect cardinality, frequency and monotonicity.`],
  [icoTrap, 'Three classic mistakes', 'See a monotonic key, a low-cardinality key, and a skewed hot value fail on a live cluster.'],
  [icoFix, 'Fix a bad key live', `Compare ${c('refineCollectionShardKey')} (4.4+) vs ${c('reshardCollection')} (5.0+) and their real costs.`],
  [icoZone, 'Zones & routing bounds', `Pin regions to specific shards — and learn why ${c('explain()')} can still show an extra empty shard.`],
], 2, { fs: 20 })}
${box('Link to Lesson 7.4', 'Lesson 7.4 sharded collections with two keys without asking whether they were good. Today we learn how to choose — and recover when a choice goes wrong.', 'lam')}`,
  },

  {
    t: 'Everyday picture: sorting post into pigeonholes',
    body: `
${pigeonholesSvg()}
<p style="margin:0;font-size:22px">A post office sorts letters into pigeonholes — one clerk per hole. The sorting rule decides whether clerks share work or one clerk drowns.</p>
${box('What a good sorting key needs', '<b>Many possible values</b>, <b>no single value too common</b>, <b>does not pile new items in one slot</b> — and <b>matches the question people ask most</b>.', 'xanh')}`,
  },

  {
    t: 'Four properties of a good shard key',
    body: `
${hub(['Good', 'Shard Key'], [
  { t: 'High cardinality', s: 'many values → many ranges', mau: '#336791' },
  { t: 'Low frequency', s: 'no single dominant value', mau: '#2f7d4f' },
  { t: 'Non-monotonic', s: 'new writes do not hit 1 shard', mau: '#b85a2b' },
  { t: 'Query targeting', s: 'present in your top queries', mau: '#7b3fa0' },
], { w: 1110, h: 382, bw: 340, bh: 78, fs: 20 })}
${box('Server vs you', `${c('analyzeShardKey')} measures the first three on real data. The fourth — <b>do your most frequent queries contain the key?</b> — is a question only your team can answer.`, 'lam')}`,
  },

  {
    t: 'Measure before you choose: analyzeShardKey',
    body: `
${runMongo(`['vung', 'ngay', 'khachId'].forEach((k) => db.don_hash.createIndex({ [k]: 1 }));
db.don_hash.createIndex({ khachId: 1, ngay: 1 });
for (const k of [{ vung: 1 }, { ngay: 1 }, { khachId: 1 }, { khachId: 1, ngay: 1 }]) {
  const c = db.adminCommand({ analyzeShardKey: 'shop.don_hash', key: k,
    keyCharacteristics: true, readWriteDistribution: false }).keyCharacteristics;
  const top = c.mostCommonValues[0];
  print(JSON.stringify(k).padEnd(22), 'số giá trị:', String(Number(c.numDistinctValues)).padStart(6),
    '| giá trị phổ biến nhất chiếm', String(Number(top.frequency)).padStart(6),
    'đơn | tăng dần:', c.monotonicity.type);
}`, `{"vung":1}             số giá trị:      3 | giá trị phổ biến nhất chiếm 128297 đơn | tăng dần: not monotonic
{"ngay":1}             số giá trị: 200000 | giá trị phổ biến nhất chiếm      2 đơn | tăng dần: monotonic
{"khachId":1}          số giá trị:   5000 | giá trị phổ biến nhất chiếm   1780 đơn | tăng dần: not monotonic
{"khachId":1,"ngay":1} số giá trị: 200000 | giá trị phổ biến nhất chiếm      2 đơn | tăng dần: not monotonic`, { hl: [4, 5], hlOut: [4] })}
${box('New in MongoDB 7.0', `Requires an index starting with the candidate key. Set ${c('readWriteDistribution: true')} with ${c('configureQueryAnalyzer')} to also sample live queries and report targeting %.`, 'lam')}`,
  },

  {
    t: 'Comparing the four candidates',
    body: `
${bang(
  ['Candidate', 'Cardinality', 'Max frequency', 'Monotonic?', 'Verdict'],
  [
    [c('vung'), '3', '128,297 (most orders)', 'no', '<span class="do">Never &gt; 3 ranges — jumbo</span>'],
    [c('ngay'), '200,000 (every order)', '2 (tiny)', '<span class="do">yes</span>', '<span class="do">All new writes on 1 shard</span>'],
    [c('khachId'), '5,000', '1,780 (wholesale)', 'no', 'Usable; hot customers limit it'],
    [c('khachId, ngay'), '200,000 (every order)', '2 (tiny)', 'no', '<span class="xanh">Targets customer queries &amp; splits big buyers</span>'],
  ],
  { crit: true, hl: [3], co: 20 },
)}
${two(
  box('Why { khachId: 1, ngay: 1 } wins', `Leading with ${c('khachId')} targets per-customer queries and breaks monotonicity. Trailing ${c('ngay')} lets a big customer's orders split across many ranges.`, 'xanh'),
  box('Numbers are estimates', 'The server computes statistics by sampling existing data — fast enough to test several candidates before committing to a key.', 'lam'),
)}`,
  },

  {
    t: 'Mistake 1: a monotonic key creates a hot shard',
    body: `
${monotonicSvg()}
${vsd(
  `<p style="margin:0;font-size:19px"><b>Ranged monotonic keys:</b> ${c('ngay')}, ${c('ObjectId')} ${c('_id')}, auto-increment counters, timestamps.</p><p style="margin:6px 0 0;font-size:19px">Every new value is larger than every old one → all inserts hammer the last range (${c('MaxKey')}). The balancer moves ranges later at extra I/O cost.</p>`,
  `<p style="margin:0;font-size:19px"><b>Break the hot spot:</b></p><ul style="margin:4px 0 0;font-size:19px"><li><b>Hash it:</b> ${c("{ _id: 'hashed' }")} spreads inserts evenly</li><li><b>Or lead with a non-monotonic field:</b> ${c('{ khachId: 1, ngay: 1 }')}</li></ul>`,
  '✗ Hot-shard trap',
  '✓ Two ways to avoid it',
)}`,
  },

  {
    t: 'Lab proof: 20,000 new orders (ranged ngay vs hashed)',
    body: `
${runMongo(`load('/demo/shard/don-shard.js');
const t1 = phanBo('don_ngay'); napDon('don_ngay', 20000, false, 400000);
print('shard theo ngay  — trước:', t1, '\\n                   sau  :', phanBo('don_ngay'));
const t2 = phanBo('don_hash'); napDon('don_hash', 20000, false, 400000);
print('shard theo hashed — trước:', t2, '\\n                   sau  :', phanBo('don_hash'));`, `shard theo ngay  — trước: sh1=69682 sh2=73658 sh3=56660 
                   sau  : sh1=89682 sh2=73658 sh3=56660
shard theo hashed — trước: sh1=71953 sh2=72112 sh3=55935 
                   sau  : sh1=79267 sh2=79235 sh3=61498`, { hlOut: [2, 4] })}
<ul style="font-size:21px">
<li><b>Ranged ${c('ngay')}:</b> ${c('sh1')} jumped by <b>+20,000</b>; ${c('sh2')} and ${c('sh3')} received <b>0</b></li>
<li><b>Hashed:</b> the same 20,000 orders split roughly evenly across all three shards</li>
</ul>
${box('Watch out for _id', `A default ${c('ObjectId')} begins with a 4-byte timestamp. Using ${c('{ _id: 1 }')} as a ranged shard key produces the exact same hot-shard pattern as ${c('{ ngay: 1 }')}.`, '')}`,
  },

  {
    t: 'Mistake 2: a key with too few values (low cardinality)',
    body: `
${runMongo(`load('/demo/shard/don-shard.js');
sh.shardCollection('shop.don_vung', { vung: 1 });
napDon('don_vung', 120000); sleep(40000);
print(phanBo('don_vung'));
// Inspect chunks in config.chunks + counts per vung:`, `sh1=120000
{}.."HCM" @ sh1  JUMBO
"HCM".."HN" @ sh1  JUMBO
"HN"..{} @ sh1  JUMBO
DN=20023 HCM=60135 HN=39842`, { hl: [2, 3], hlOut: [1, 3, 5] })}
${two(
  box('All 120,000 orders stuck on sh1', `Only 3 distinct values (${c('DN')}, ${c('HCM')}, ${c('HN')}) → at most 3 ranges. After <b>40 seconds</b> of balancing, every range was flagged <b>JUMBO</b> and stayed on ${c('sh1')}.`, 'do2'),
  box('Adding shards does not help', 'The HCM range holds <b>60,135 orders</b> — half the collection — and will grow on one shard forever. New shards get nothing to hold.', ''),
)}`,
  },

  {
    t: 'Why a jumbo chunk cannot be split or moved',
    body: `
${jumboSvg()}
${runMongo(`db.adminCommand({ split: 'shop.don_vung', middle: { vung: 'HCM' } });
db.adminCommand({ split: 'shop.don_vung', find: { vung: 'HCM' } });`, `cắt: new split key { vung: "HCM" } is a boundary key of existing chunk [{ vung: "HCM" },{ vung: "HN" })
cắt đôi range chứa HCM: CannotSplit | Unable to find median in chunk because chunk is indivisible.`, { hlOut: [2] })}
${box('Trap — "status" or "type" as a shard key', 'Fields with a handful of values (status, country, category, booleans) cap useful ranges at the number of values. Need them for targeting? Put them first and add a <b>high-cardinality suffix</b>.', 'do2')}`,
  },

  {
    t: 'Mistake 3: high frequency (one value dominates)',
    body: `
${freqSvg()}
${vsd(
  `<p style="margin:0;font-size:19px">Even with thousands of distinct values, one <b>very common value</b> (a wholesale buyer, a default string, or ${c('null')}) packs a huge share of documents into a single indivisible range.</p><p style="margin:6px 0 0;font-size:19px">Result: hot shard + jumbo chunk — just like low cardinality.</p>`,
  `<p style="margin:0;font-size:19px">Check ${c('mostCommonValues')} in ${c('analyzeShardKey')} before sharding.</p><p style="margin:6px 0 0;font-size:19px">Add a suffix like ${c('{ khachId: 1, ngay: 1 }')} so even your biggest customer splits cleanly across multiple shards.</p>`,
  '✗ Ignoring skew / hot values',
  '✓ Suffix breaks up hot values',
)}`,
  },

  {
    t: 'Fix while running: reshardCollection (5.0+)',
    body: `
${flow([
  { t: '1. Clone data', s: 'copy by new key', mau: '#336791' },
  { t: '2. Apply oplog', s: 'replay live writes', mau: '#e08a1e' },
  { t: '3. Critical pause', s: 'write pause ≤ 2 s', mau: '#c0392b' },
  { t: '4. Switch over', s: 'new key goes live', mau: '#2f7d4f' },
], { w: 1110, h: 128, fs: 21 })}
${runMongo(`// Lab lowers reshardingMinimumOperationDurationMillis: 300000 ms (5 min) → 5000 ms
db.adminCommand({ reshardCollection: 'shop.don_vung', key: { vung: 1, khachId: 1 } });
phanBo('don_vung');`, `mặc định: 300000 ms ⇒ lab: 5000 ms
1 — reshard 120.000 đơn: 36 s
sh1=40422 sh2=39226 sh3=40352 | shard key mới: {"vung":1,"khachId":1}`, { hl: [2], hlOut: [2, 3] })}
${box('Production cost', '<b>36 s</b> for 120,000 orders in the lab ⇒ <b>hours</b> for hundreds of GB. Needs free disk for a full second copy on each recipient shard, and blocks writes for up to <b>2 seconds</b> at switchover.', '')}`,
  },

  {
    t: 'Three tools for changing a shard key live',
    body: `
${bang(
  ['Command', 'Since', 'What it changes', 'Operational cost'],
  [
    [c('refineCollectionShardKey'), '4.4+', `Appends <b>suffix fields</b> (e.g. ${c('{ vung: 1 }')} → ${c('{ vung: 1, khachId: 1 }')})`, '<span class="xanh">Very cheap</span> — metadata only; existing ranges stay valid'],
    [c('reshardCollection'), '5.0+', 'Rewrites collection under <b>any new key</b>', '<span class="do">Heavy</span> — copies all docs, needs 2× disk, ≤ 2 s write pause'],
    [c('unshardCollection'), '8.0+', 'Moves collection back to a <b>single shard</b>', 'Full copy onto one shard; reverses premature sharding'],
  ],
  { crit: true, hl: [0], co: 20 },
)}
${two(
  box('Prefer refine when you can', 'If the leading field is still right and you only need to break jumbo chunks, adding a suffix avoids copying terabytes of data.', 'xanh'),
  box('Why the 5-minute default?', `${c('reshardingMinimumOperationDurationMillis')} defaults to <b>300,000 ms</b> so resharding does not start and switch over abruptly while the cluster is busy.`, 'lam'),
)}`,
  },

  {
    t: 'Zones: keep data in its region',
    body: `
${zonesSvg()}
${icards([
  [icoLaw, 'Data residency', 'Keep customer data inside the country required by law — enforced automatically by the balancer.'],
  [icoBolt, 'Lower latency', 'Serve Northern customers from servers in Hà Nội and Southern customers from TP.HCM.'],
  [icoTier, 'Hardware tiering', 'Place recent hot orders on fast NVMe shards and older archive ranges on cheaper nodes.'],
], 3, { fs: 19 })}`,
  },

  {
    t: 'Lab: tagging zones & watching the balancer converge',
    body: `
${runMongo(`sh.addShardToZone('sh1', 'BAC'); sh.addShardToZone('sh2', 'NAM'); sh.addShardToZone('sh3', 'TRUNG');
for (const [v, z] of [['HN', 'BAC'], ['HCM', 'NAM'], ['DN', 'TRUNG']])
  sh.updateZoneKeyRange('shop.don_vung',
    { vung: v, khachId: MinKey }, { vung: v, khachId: MaxKey }, z);
// Poll phanBo('don_vung') every 10 s as balancer migrates ranges:`, `HN → BAC, HCM → NAM, DN → TRUNG
09:01:46 sh1=40422 sh2=39226 sh3=40352
09:02:26 sh1=46750 sh2=28404 sh3=44846
09:02:56 sh1=33551 sh2=54459 sh3=31990
09:03:06 sh1=39842 sh2=60135 sh3=20023
09:03:16 sh1=39842 sh2=60135 sh3=20023`, { hl: [1, 3], hlOut: [1, 5] })}
${box('Exact match in ~80 seconds', `Every region moved to its tagged shard: ${c('sh1')} = <b>39,842</b> HN · ${c('sh2')} = <b>60,135</b> HCM · ${c('sh3')} = <b>20,023</b> DN. Requires ${c('vung')} to be the <b>first field</b> of the shard key.`, 'xanh')}`,
  },

  {
    t: 'Zone routing surprise: always read explain()',
    body: `
${runMongo(`// Check winningPlan shards for HN, HCM, DN — plus executionStats for HN:
db.don_vung.find({ vung: 'HN' }).explain('executionStats');`, `HN: SHARD_MERGE → sh1, sh3
HCM: SHARD_MERGE → sh2, sh3
DN: SINGLE_SHARD → sh3
sh3: trả 0 · sh1: trả 39842 — tổng 39842`, { hlOut: [1, 4] })}
${rangeBoundSvg()}
${box('Key takeaway', `Routing follows <b>ranges in the routing table</b>, not where documents happen to sit. Here it costs one empty round trip to ${c('sh3')} — always verify with ${c('explain()')} instead of assuming.`, 'lam')}`,
  },

  {
    t: 'A five-step checklist for choosing a shard key',
    giua: true,
    body: `
<p style="margin:0;font-size:22px">Walk through these five checks before running ${c('sh.shardCollection()')} — catching a bad key on paper takes minutes, fixing it in production takes hours.</p>
${steps([
  '<b>Queries first</b> — list your 5 most frequent queries and writes; the key should appear in most of them',
  '<b>Cardinality</b> — far more distinct values than shards you will ever have (add a 2nd field if low)',
  '<b>Frequency</b> — no single value holding a large share (watch hot customers, defaults, null)',
  `<b>Monotonicity</b> — increasing values (${c('ObjectId')}, timestamps, counters) ⇒ hash them, or never put them first`,
  `<b>Measure</b> — run ${c('analyzeShardKey')} on real data, then ${c('explain()')} your top queries on staging`,
])}
${two(
  box('Golden rule', 'Test on a realistic data copy and ask <b>"what happens on our biggest traffic day?"</b> — not just an average hour.', 'xanh'),
  box('Go deeper', 'See <b>Distributed Systems 4.2 — Consistent hashing and virtual nodes</b> to compare how other stores spread keys.', 'lam'),
)}`,
  },

  {
    t: 'At work: the flash sale and the seller key',
    giua: true,
    body: `
${flashSaleSvg()}
${two(
  box('Why it failed after a full year', `A marketplace sharded orders on ${c('sellerId')} because every seller dashboard filtered by seller. During a midnight flash sale, one seller took <b>80% of orders for 2 hours</b> — one shard burned, its range turned <b>jumbo</b>, and the balancer could not move it.`, 'do2'),
  box('The OJT habit to build', `Fix: ${c('refineCollectionShardKey')} to ${c('{ sellerId: 1, _id: 1 }')}, plus pre-split and a zone for known big sellers. Whenever someone proposes a shard key, ask <b>"what happens on our biggest day?"</b> — not only "is it in our queries?"`, 'xanh'),
)}`,
  },

  {
    t: 'Hashed vs ranged — and interview rapid-fire',
    body: `
${bang(
  ['Dimension', 'Ranged sharding', 'Hashed sharding'],
  [
    ['Write distribution', 'Risks <b>hot shard</b> on monotonic keys', '<span class="xanh">Even spread</span> across all shards'],
    ['Range queries', '<span class="xanh">Targeted</span> to matching shards', '<span class="do">Scatter-gather</span> across all shards'],
    ['Zones / locality', '<span class="xanh">Supported</span> (lead with region/tier)', 'Not meaningful (hashes destroy order)'],
    ['Typical keys', `${c('{ khachId: 1, ngay: 1 }')}, ${c('{ vung: 1, khachId: 1 }')}`, `${c("{ _id: 'hashed' }")} or monotonic IDs`],
  ],
  { crit: true, co: 19 },
)}
${cards([
  ['🎤 Good shard key?', 'High cardinality, low max frequency, non-monotonic (or hashed), and present in top queries.'],
  ['🎤 Why not ObjectId _id?', 'Starts with a timestamp → every insert hits the last range on 1 shard. Hash it or lead with another field.'],
  ['🎤 What is a jumbo chunk?', 'A range over the range size that cannot split (single key value) and therefore cannot be migrated.'],
], 3)}
${box('Interview shortcut', 'Every answer balances two goals: <b>spread writes</b> across shards AND keep your <b>busiest reads targeted</b>.', 'lam')}`,
  },

  {
    t: 'Exercise: marketplace & data residency',
    giua: true,
    body: `
${two(
  `<div class="card"><div class="h">1 · Flash-sale marketplace</div><p style="font-size:19px">20,000 sellers; top queries are <b>"orders of seller X, newest first"</b> and <b>"order by id"</b>; one seller drives 80% of traffic during flash sales.<br>Evaluate ${c('{ sellerId: 1 }')}, ${c('{ createdAt: 1 }')}, ${c("{ _id: 'hashed' }")}, and propose a key.</p></div>`,
  `<div class="card"><div class="h">2 · Data residency (VN / SG)</div><p style="font-size:19px">Law requires Vietnamese customers' data to stay on servers in Vietnam, and Singapore customers' data in Singapore.<br>Design the <b>shard key</b> and <b>zones</b> — and note what happens when a customer moves country.</p></div>`,
)}
${box('Suggested answers', `<p style="margin:0;font-size:19px"><b>1)</b> ${c('{ sellerId: 1 }')} → jumbo during flash sale; ${c('{ createdAt: 1 }')} → monotonic hot shard; ${c("{ _id: 'hashed' }")} → seller queries scatter-gather. Better: ${c('{ sellerId: 1, _id: 1 }')} — targets seller queries and splits big sellers; verify with ${c('analyzeShardKey')}.</p><p style="margin:6px 0 0;font-size:19px"><b>2)</b> Key ${c('{ vung: 1, khachId: 1 }')} (or ${c('{ country: 1, customerId: 1 }')}), shard zones per country, ${c('updateZoneKeyRange')} per region. Moving country updates the shard key value (allowed since 4.2 inside a transaction or retryable write).</p>`, 'xanh')}`,
  },

  {
    t: 'Check yourself',
    giua: true,
    body: `
<ol>
<li>Why did ${c('don_vung')} sharded on ${c('{ vung: 1 }')} keep all 120,000 orders on ${c('sh1')} — and what are two ways to fix it?</li>
<li>Why is a ranged ${c('ObjectId')} ${c('_id')} a bad shard key, and how do you fix it?</li>
<li>After configuring zones, why did ${c("find({ vung: 'HN' })")} still contact ${c('sh3')} even though ${c('sh3')} returned 0 docs?</li>
</ol>
${box('Answers', `<p style="margin:0"><b>1)</b> Only 3 values ⇒ 3 ranges, all jumbo &amp; indivisible; fix cheaply with ${c('refineCollectionShardKey')} (add suffix) or rewrite with ${c('reshardCollection')}.</p><p style="margin:8px 0 0"><b>2)</b> Starts with a timestamp ⇒ monotonic hot shard on the last range; fix by hashing (${c("{ _id: 'hashed' }")}) or leading with another field.</p><p style="margin:8px 0 0"><b>3)</b> Query bounds touch the ${c('("HN", MaxKey)')} boundary point of the empty unzoned gap on ${c('sh3')} — routing follows ranges, not doc locations.</p>`, 'xanh')}`,
  },

  {
    t: 'Summary',
    to: true,
    giua: true,
    body: `
<ul>
<li>Start from <b>top queries</b> → check <b>cardinality, frequency, monotonicity</b></li>
<li><b>Monotonic range keys</b> ⇒ hot shard — hash or lead with another field</li>
<li><b>Few values</b> ⇒ jumbo chunks — add a high-cardinality suffix</li>
<li>Fix live (${c('refine')} / ${c('reshard')}), but measure first with ${c('analyzeShardKey')}</li>
<li><b>Zones</b> pin ranges to regions; always verify routing with ${c('explain()')}</li>
<li>Next: <b>7.6 — Chapter 7 Lab</b> (replica sets, sharding &amp; shard keys)</li>
</ul>
${box('Done when…', 'You can predict where 20,000 new orders land for any shard key — and change a shard key on a live collection.', 'lam')}`,
  },
]);
