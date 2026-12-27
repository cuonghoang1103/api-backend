/**
 * sb-20-2 — Spring Boot · Chapter 20 · Lesson 20.2 "@Document, MongoRepository & MongoTemplate" (slide EN, kiểu FU).
 * Nguồn: ngu-canh/bai-web.html (Ch 20.2). Mọi mã, lệnh và output đều lấy trực tiếp từ bài web nguồn.
 */
import { lamDeck, java, yml, xml, term, bang, two, cot, box, card, icards, iconSvg, steps, kw, vsd, c } from './_sb-chung.mjs';

export const deck = {
  key: 'sb-20-2',
  code: 'SB 20.2',
  title: '@Document, MongoRepository & MongoTemplate',
  sub: 'Boot 4 spring.mongodb.* · Java records · atomic $inc/$push · NoSQL injection',
};

/* SVG #1 (Slide 3): Liên tưởng đời thường — dán đè bản chép (save) vs gạch vạch trực tiếp ($inc). */
const svgNotebookVsStroke = () => `<svg viewBox="0 0 1110 278" width="1110" height="278" font-family="Arial">
  <defs>
    <marker id="mRaceR" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto">
      <path d="M0,0 L10,5 L0,10 z" fill="#c0392b"/>
    </marker>
    <marker id="mRaceG" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto">
      <path d="M0,0 L10,5 L0,10 z" fill="#2f7d4f"/>
    </marker>
  </defs>
  <!-- Left: save() -->
  <rect x="6" y="6" width="530" height="266" rx="14" fill="#fdf0ee" stroke="#c0392b" stroke-width="2.5"/>
  <text x="271" y="36" text-anchor="middle" font-size="20" font-weight="800" fill="#a52a1d">save() = copy page, add 1, glue it back</text>
  <rect x="176" y="50" width="190" height="40" rx="8" fill="#fff" stroke="#e08a1e" stroke-width="2"/>
  <text x="271" y="76" text-anchor="middle" font-size="18" font-weight="700" fill="#404040">Shared page: 10</text>
  <line x1="220" y1="90" x2="145" y2="118" stroke="#c0392b" stroke-width="2.5" marker-end="url(#mRaceR)"/>
  <line x1="322" y1="90" x2="397" y2="118" stroke="#c0392b" stroke-width="2.5" marker-end="url(#mRaceR)"/>
  <rect x="26" y="122" width="224" height="58" rx="8" fill="#fff" stroke="#c0392b" stroke-width="2"/>
  <text x="138" y="147" text-anchor="middle" font-size="17" font-weight="700" fill="#404040">Member A's copy</text>
  <text x="138" y="170" text-anchor="middle" font-size="17" fill="#c0392b" font-family="Menlo,monospace">10 + 1 = 11</text>
  <rect x="292" y="122" width="224" height="58" rx="8" fill="#fff" stroke="#c0392b" stroke-width="2"/>
  <text x="404" y="147" text-anchor="middle" font-size="17" font-weight="700" fill="#404040">Member B's copy</text>
  <text x="404" y="170" text-anchor="middle" font-size="17" fill="#c0392b" font-family="Menlo,monospace">10 + 1 = 11</text>
  <line x1="145" y1="180" x2="220" y2="208" stroke="#c0392b" stroke-width="2.5" marker-end="url(#mRaceR)"/>
  <line x1="397" y1="180" x2="322" y2="208" stroke="#c0392b" stroke-width="2.5" marker-end="url(#mRaceR)"/>
  <rect x="66" y="212" width="410" height="44" rx="8" fill="#c0392b"/>
  <text x="271" y="240" text-anchor="middle" font-size="18" font-weight="800" fill="#fff">Last glue wins → 11 (1 vote vanished)</text>

  <!-- Right: $inc -->
  <rect x="574" y="6" width="530" height="266" rx="14" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="839" y="36" text-anchor="middle" font-size="20" font-weight="800" fill="#1f6b40">$inc = add a stroke right on the page</text>
  <rect x="614" y="54" width="450" height="136" rx="10" fill="#fff" stroke="#2f7d4f" stroke-width="2"/>
  <text x="839" y="80" text-anchor="middle" font-size="17" font-weight="700" fill="#245077">Shared page on the MongoDB server</text>
  <rect x="636" y="102" width="84" height="50" rx="8" fill="#eef4fa" stroke="#336791" stroke-width="2"/>
  <text x="678" y="134" text-anchor="middle" font-size="22" font-weight="800" fill="#245077">10</text>
  <line x1="722" y1="127" x2="790" y2="127" stroke="#2f7d4f" stroke-width="3" marker-end="url(#mRaceG)"/>
  <text x="756" y="114" text-anchor="middle" font-size="16" font-weight="700" fill="#1f6b40">+1 (A)</text>
  <rect x="796" y="102" width="84" height="50" rx="8" fill="#fff7ef" stroke="#e08a1e" stroke-width="2"/>
  <text x="838" y="134" text-anchor="middle" font-size="22" font-weight="800" fill="#b85a2b">11</text>
  <line x1="882" y1="127" x2="950" y2="127" stroke="#2f7d4f" stroke-width="3" marker-end="url(#mRaceG)"/>
  <text x="916" y="114" text-anchor="middle" font-size="16" font-weight="700" fill="#1f6b40">+1 (B)</text>
  <rect x="956" y="102" width="84" height="50" rx="8" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="998" y="134" text-anchor="middle" font-size="22" font-weight="800" fill="#1f6b40">12</text>
  <text x="839" y="177" text-anchor="middle" font-size="16" fill="#555">Applied atomically in order — no copy replaced</text>
  <rect x="634" y="212" width="410" height="44" rx="8" fill="#2f7d4f"/>
  <text x="839" y="240" text-anchor="middle" font-size="18" font-weight="800" fill="#fff">Every stroke kept → 12 (0 lost)</text>
</svg>`;

/* SVG #2 (Slide 6): Dòng thời gian bẫy đổi tên thuộc tính Boot 4. */
const svgBoot4Trap = () => `<svg viewBox="0 0 1110 132" width="1110" height="132" font-family="Arial">
  <defs>
    <marker id="mBoot" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto">
      <path d="M0,0 L10,5 L0,10 z" fill="#b85a2b"/>
    </marker>
  </defs>
  <rect x="4" y="10" width="268" height="112" rx="12" fill="#fff7ef" stroke="#e08a1e" stroke-width="2.5"/>
  <text x="138" y="40" text-anchor="middle" font-size="16" font-weight="800" fill="#b85a2b" font-family="Menlo,monospace">spring.data.mongodb.uri</text>
  <text x="138" y="70" text-anchor="middle" font-size="17" fill="#555">Boot 3 name — ignored</text>
  <text x="138" y="98" text-anchor="middle" font-size="16" font-weight="700" fill="#a52a1d">fallback: localhost:27017</text>

  <line x1="274" y1="66" x2="308" y2="66" stroke="#b85a2b" stroke-width="3" marker-end="url(#mBoot)"/>

  <rect x="314" y="10" width="224" height="112" rx="12" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="426" y="42" text-anchor="middle" font-size="18" font-weight="800" fill="#1f6b40">App starts GREEN</text>
  <text x="426" y="70" text-anchor="middle" font-size="17" fill="#555">Started in 1.657 s</text>
  <text x="426" y="98" text-anchor="middle" font-size="16" fill="#555">lazy connect (no ping)</text>

  <line x1="540" y1="66" x2="574" y2="66" stroke="#b85a2b" stroke-width="3" marker-end="url(#mBoot)"/>

  <rect x="580" y="10" width="236" height="112" rx="12" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <text x="698" y="42" text-anchor="middle" font-size="18" font-weight="800" fill="#245077">First POST hits</text>
  <text x="698" y="70" text-anchor="middle" font-size="17" fill="#555">waits on :27017</text>
  <text x="698" y="98" text-anchor="middle" font-size="16" font-weight="700" fill="#b85a2b">30 s server-selection wait</text>

  <line x1="818" y1="66" x2="852" y2="66" stroke="#b85a2b" stroke-width="3" marker-end="url(#mBoot)"/>

  <rect x="858" y="10" width="246" height="112" rx="12" fill="#fdf0ee" stroke="#c0392b" stroke-width="2.5"/>
  <text x="981" y="42" text-anchor="middle" font-size="19" font-weight="800" fill="#c0392b">HTTP 500</text>
  <text x="981" y="70" text-anchor="middle" font-size="17" fill="#555">after 30.139 s</text>
  <text x="981" y="98" text-anchor="middle" font-size="16" font-weight="700" fill="#a52a1d">/actuator/health: DOWN</text>
</svg>`;

/* SVG #3 (Slide 9): Cấu trúc 12 byte của ObjectId thật từ bài học. */
const svgObjectId = () => `<svg viewBox="0 0 1110 124" width="1110" height="124" font-family="Arial">
  <text x="555" y="22" text-anchor="middle" font-size="18" font-weight="800" fill="#404040">Anatomy of ObjectId('6b0301f10500ec2125f19c7a') — 12 bytes (24 hex chars)</text>
  <rect x="20" y="34" width="356" height="50" rx="8" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <text x="198" y="67" text-anchor="middle" font-size="22" font-weight="800" fill="#245077" font-family="Menlo,monospace">6b0301f1</text>
  <text x="198" y="110" text-anchor="middle" font-size="16" font-weight="700" fill="#245077">4 bytes · creation second (time-ordered)</text>

  <rect x="382" y="34" width="444" height="50" rx="8" fill="#fff7ef" stroke="#e08a1e" stroke-width="2.5"/>
  <text x="604" y="67" text-anchor="middle" font-size="22" font-weight="800" fill="#b85a2b" font-family="Menlo,monospace">0500ec2125</text>
  <text x="604" y="110" text-anchor="middle" font-size="16" font-weight="700" fill="#b85a2b">5 bytes · random value (per process)</text>

  <rect x="832" y="34" width="258" height="50" rx="8" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="961" y="67" text-anchor="middle" font-size="22" font-weight="800" fill="#1f6b40" font-family="Menlo,monospace">f19c7a</text>
  <text x="961" y="110" text-anchor="middle" font-size="16" font-weight="700" fill="#1f6b40">3 bytes · counter</text>
</svg>`;

/* SVG #4 (Slide 10): Tên hàm derived query → bộ lọc BSON + sort. */
const svgDerivedQuery = () => `<svg viewBox="0 0 1110 168" width="1110" height="168" font-family="Arial">
  <defs>
    <marker id="mDerB" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#336791"/></marker>
    <marker id="mDerO" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#e08a1e"/></marker>
    <marker id="mDerG" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#2f7d4f"/></marker>
  </defs>
  <rect x="8" y="8" width="110" height="46" rx="8" fill="#f3f0ea" stroke="#bfbfbf" stroke-width="2"/>
  <text x="63" y="38" text-anchor="middle" font-size="18" font-weight="700" fill="#666" font-family="Menlo,monospace">findBy</text>

  <rect x="126" y="8" width="144" height="46" rx="8" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <text x="198" y="38" text-anchor="middle" font-size="18" font-weight="800" fill="#245077" font-family="Menlo,monospace">GearId</text>

  <rect x="278" y="8" width="76" height="46" rx="8" fill="#f3f0ea" stroke="#bfbfbf" stroke-width="2"/>
  <text x="316" y="38" text-anchor="middle" font-size="18" font-weight="700" fill="#666" font-family="Menlo,monospace">And</text>

  <rect x="362" y="8" width="368" height="46" rx="8" fill="#fff7ef" stroke="#e08a1e" stroke-width="2.5"/>
  <text x="546" y="38" text-anchor="middle" font-size="18" font-weight="800" fill="#b85a2b" font-family="Menlo,monospace">RatingGreaterThanEqual</text>

  <rect x="738" y="8" width="364" height="46" rx="8" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="920" y="38" text-anchor="middle" font-size="18" font-weight="800" fill="#1f6b40" font-family="Menlo,monospace">OrderByCreatedAtDesc</text>

  <line x1="198" y1="56" x2="198" y2="96" stroke="#336791" stroke-width="3" marker-end="url(#mDerB)"/>
  <line x1="546" y1="56" x2="546" y2="96" stroke="#e08a1e" stroke-width="3" marker-end="url(#mDerO)"/>
  <line x1="920" y1="56" x2="920" y2="96" stroke="#2f7d4f" stroke-width="3" marker-end="url(#mDerG)"/>

  <rect x="38" y="102" width="668" height="58" rx="10" fill="#fffaf5" stroke="#bfbfbf" stroke-width="2" stroke-dasharray="6 4"/>
  <rect x="64" y="111" width="268" height="40" rx="7" fill="#eef4fa" stroke="#336791" stroke-width="2"/>
  <text x="198" y="138" text-anchor="middle" font-size="19" font-weight="700" fill="#245077" font-family="Menlo,monospace">{ gearId: 7,</text>

  <rect x="368" y="111" width="318" height="40" rx="7" fill="#fff7ef" stroke="#e08a1e" stroke-width="2"/>
  <text x="527" y="138" text-anchor="middle" font-size="19" font-weight="700" fill="#b85a2b" font-family="Menlo,monospace">rating: { $gte: 4 } }</text>

  <rect x="738" y="106" width="364" height="50" rx="8" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="920" y="138" text-anchor="middle" font-size="19" font-weight="700" fill="#1f6b40" font-family="Menlo,monospace">.sort({ createdAt: -1 })</text>
</svg>`;

/* SVG #5 (Slide 11): Cuộc đua đọc-sửa-ghi làm mất phiếu khi dùng save(). */
const svgLostUpdateRace = () => `<svg viewBox="0 0 1110 248" width="1110" height="248" font-family="Arial">
  <defs>
    <marker id="mLuB" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#336791"/></marker>
    <marker id="mLuG" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#2f7d4f"/></marker>
    <marker id="mLuR" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#c0392b"/></marker>
  </defs>
  <!-- Lane headers -->
  <rect x="16" y="4" width="196" height="38" rx="9" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <text x="114" y="29" text-anchor="middle" font-size="18" font-weight="800" fill="#245077">Request A</text>

  <rect x="425" y="4" width="260" height="38" rx="9" fill="#fff7ef" stroke="#e08a1e" stroke-width="2.5"/>
  <text x="555" y="29" text-anchor="middle" font-size="18" font-weight="800" fill="#b85a2b">MongoDB (reviews)</text>

  <rect x="898" y="4" width="196" height="38" rx="9" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <text x="996" y="29" text-anchor="middle" font-size="18" font-weight="800" fill="#245077">Request B</text>

  <!-- Lifelines -->
  <line x1="114" y1="44" x2="114" y2="242" stroke="#c9d5e2" stroke-width="3" stroke-dasharray="6 5"/>
  <line x1="555" y1="44" x2="555" y2="242" stroke="#e3c9ae" stroke-width="3" stroke-dasharray="6 5"/>
  <line x1="996" y1="44" x2="996" y2="242" stroke="#c9d5e2" stroke-width="3" stroke-dasharray="6 5"/>

  <!-- t1 -->
  <line x1="546" y1="80" x2="122" y2="80" stroke="#336791" stroke-width="2.5" marker-end="url(#mLuB)"/>
  <text x="334" y="70" text-anchor="middle" font-size="16" font-weight="700" fill="#245077">1. findById() returns full doc (helpful = 10)</text>

  <!-- t2 -->
  <line x1="564" y1="118" x2="988" y2="118" stroke="#336791" stroke-width="2.5" marker-end="url(#mLuB)"/>
  <text x="776" y="108" text-anchor="middle" font-size="16" font-weight="700" fill="#245077">2. findById() returns SAME doc (helpful = 10)</text>

  <!-- t3 -->
  <line x1="122" y1="162" x2="480" y2="162" stroke="#2f7d4f" stroke-width="3" marker-end="url(#mLuG)"/>
  <text x="298" y="152" text-anchor="middle" font-size="16" font-weight="700" fill="#1f6b40">3. save(fullDoc, helpful = 11)</text>
  <rect x="488" y="145" width="134" height="32" rx="7" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2"/>
  <text x="555" y="167" text-anchor="middle" font-size="17" font-weight="800" fill="#1f6b40">helpful: 11</text>

  <!-- t4 -->
  <line x1="988" y1="212" x2="662" y2="212" stroke="#c0392b" stroke-width="3" marker-end="url(#mLuR)"/>
  <text x="828" y="202" text-anchor="middle" font-size="16" font-weight="800" fill="#c0392b">4. save(fullDoc, helpful = 11)</text>
  <text x="828" y="233" text-anchor="middle" font-size="16" font-weight="800" fill="#c0392b">OVERWRITES Request A’s vote!</text>
  <rect x="454" y="195" width="202" height="34" rx="7" fill="#c0392b"/>
  <text x="555" y="218" text-anchor="middle" font-size="17" font-weight="800" fill="#fff">helpful: 11 (1 LOST!)</text>
</svg>`;

/* SVG #6 (Slide 13): Biểu đồ cột đo thật 50 phiếu song song. */
const svgVoteBenchmark = () => `<svg viewBox="0 0 1110 174" width="1110" height="174" font-family="Arial">
  <text x="8" y="22" font-size="19" font-weight="800" fill="#404040">Measured votes saved out of 50 parallel clicks (10 at a time)</text>
  <line x1="740" y1="34" x2="740" y2="168" stroke="#2f7d4f" stroke-width="2.5" stroke-dasharray="6 5"/>
  <text x="740" y="22" text-anchor="middle" font-size="16" font-weight="800" fill="#1f6b40">expected = 50</text>

  <text x="226" y="68" text-anchor="end" font-size="18" font-weight="700" fill="#a52a1d">save() — run 1</text>
  <rect x="240" y="45" width="290" height="32" rx="6" fill="#c0392b"/>
  <text x="544" y="68" font-size="19" font-weight="800" fill="#c0392b">29</text>
  <text x="760" y="68" font-size="18" fill="#a52a1d">21 votes vanished</text>

  <text x="226" y="112" text-anchor="end" font-size="18" font-weight="700" fill="#a52a1d">save() — run 2</text>
  <rect x="240" y="89" width="270" height="32" rx="6" fill="#e06d10"/>
  <text x="524" y="112" font-size="19" font-weight="800" fill="#c0392b">27</text>
  <text x="760" y="112" font-size="18" fill="#a52a1d">23 votes vanished (different every run)</text>

  <text x="226" y="156" text-anchor="end" font-size="18" font-weight="800" fill="#1f6b40">$inc (atomic)</text>
  <rect x="240" y="133" width="500" height="32" rx="6" fill="#2f7d4f"/>
  <text x="726" y="156" text-anchor="end" font-size="19" font-weight="800" fill="#fff">50</text>
  <text x="760" y="156" font-size="18" font-weight="800" fill="#1f6b40">0 lost — exact every time</text>
</svg>`;

/* SVG #7 (Slide 15): Giải phẫu tấn công ghép chuỗi JSON — khoá trùng, cái sau thắng. */
const svgStringInjection = () => `<svg viewBox="0 0 1110 156" width="1110" height="156" font-family="Arial">
  <defs>
    <marker id="mInj" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto">
      <path d="M0,0 L10,5 L0,10 z" fill="#c0392b"/>
    </marker>
  </defs>
  <rect x="8" y="6" width="1094" height="44" rx="9" fill="#fdf0ee" stroke="#c0392b" stroke-width="2"/>
  <text x="26" y="34" font-size="17" font-weight="800" fill="#404040">Attacker sends:</text>
  <text x="172" y="34" font-size="18" font-weight="700" fill="#c0392b" font-family="Menlo,monospace">author = x', author: {$ne: 'x'}, $comment: '</text>

  <line x1="450" y1="52" x2="450" y2="74" stroke="#c0392b" stroke-width="3" marker-end="url(#mInj)"/>
  <text x="466" y="68" font-size="16" font-weight="700" fill="#c0392b">concatenated into BasicQuery</text>

  <rect x="8" y="78" width="1094" height="70" rx="10" fill="#fffaf5" stroke="#bfbfbf" stroke-width="2"/>
  <rect x="24" y="91" width="218" height="44" rx="7" fill="#f3f0ea" stroke="#bfbfbf" stroke-width="1.5"/>
  <text x="133" y="119" text-anchor="middle" font-size="17" fill="#888" font-family="Menlo,monospace">{ author: 'x',</text>
  <line x1="40" y1="113" x2="226" y2="113" stroke="#c0392b" stroke-width="2.5"/>

  <rect x="256" y="91" width="356" height="44" rx="7" fill="#fdf0ee" stroke="#c0392b" stroke-width="2.5"/>
  <text x="434" y="119" text-anchor="middle" font-size="18" font-weight="800" fill="#c0392b" font-family="Menlo,monospace">author: { $ne: 'x' },</text>

  <rect x="626" y="91" width="224" height="44" rx="7" fill="#f3f0ea" stroke="#bfbfbf" stroke-width="1.5"/>
  <text x="738" y="119" text-anchor="middle" font-size="17" fill="#777" font-family="Menlo,monospace">$comment: '' }</text>

  <text x="870" y="109" font-size="17" font-weight="800" fill="#c0392b">Duplicate key:</text>
  <text x="870" y="133" font-size="16" font-weight="700" fill="#404040">LAST wins → ALL docs</text>
</svg>`;

/* SVG #8 (Slide 17): Khi nào đi qua MongoRepository, khi nào đi qua MongoTemplate. */
const svgRepoVsTemplate = () => `<svg viewBox="0 0 1110 184" width="1110" height="184" font-family="Arial">
  <defs>
    <marker id="mArB" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#336791"/></marker>
    <marker id="mArG" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#2f7d4f"/></marker>
  </defs>
  <rect x="8" y="42" width="196" height="100" rx="12" fill="#fffaf5" stroke="#b85a2b" stroke-width="2.5"/>
  <text x="106" y="84" text-anchor="middle" font-size="19" font-weight="800" fill="#b85a2b">Your Service</text>
  <text x="106" y="114" text-anchor="middle" font-size="16" fill="#555">ReviewController</text>

  <path d="M206,76 L278,48" fill="none" stroke="#336791" stroke-width="3" marker-end="url(#mArB)"/>
  <path d="M206,108 L278,136" fill="none" stroke="#2f7d4f" stroke-width="3" marker-end="url(#mArG)"/>

  <rect x="286" y="8" width="526" height="76" rx="12" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <text x="549" y="38" text-anchor="middle" font-size="20" font-weight="800" fill="#245077">MongoRepository&lt;Review, String&gt;</text>
  <text x="549" y="66" text-anchor="middle" font-size="17" fill="#555">CRUD · derived queries · Pageable · @Query</text>

  <rect x="286" y="100" width="526" height="76" rx="12" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="549" y="130" text-anchor="middle" font-size="20" font-weight="800" fill="#1f6b40">MongoTemplate</text>
  <text x="549" y="158" text-anchor="middle" font-size="17" fill="#555">updateFirst · findAndModify ($inc/$push) · aggregate</text>

  <path d="M814,48 L884,76" fill="none" stroke="#336791" stroke-width="3" marker-end="url(#mArB)"/>
  <path d="M814,136 L884,108" fill="none" stroke="#2f7d4f" stroke-width="3" marker-end="url(#mArG)"/>

  <rect x="892" y="38" width="210" height="108" rx="12" fill="#fff7ef" stroke="#e08a1e" stroke-width="2.5"/>
  <text x="997" y="76" text-anchor="middle" font-size="20" font-weight="800" fill="#b85a2b">MongoDB</text>
  <text x="997" y="104" text-anchor="middle" font-size="16" fill="#555">reviews collection</text>
  <text x="997" y="128" text-anchor="middle" font-size="16" fill="#555">(BSON documents)</text>
</svg>`;

/* 4 icons mảnh cho Slide 2. */
const icPlug = iconSvg('<path d="M12 22v-5"/><path d="M9 8V2"/><path d="M15 8V2"/><path d="M18 8v5a6 6 0 0 1-12 0V8z"/>', '#e08a1e');
const icDoc = iconSvg('<path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/><line x1="8" y1="13" x2="16" y2="13"/><line x1="8" y1="17" x2="13" y2="17"/>', '#336791');
const icBolt = iconSvg('<polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"/>', '#2f7d4f');
const icShield = iconSvg('<path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/>', '#c0392b');

export const slides = lamDeck({ chuong: 'Chapter 20 — Spring Data MongoDB', bai: '20.2' }, [
  /* 1. Cover */
  {
    cover: true,
    t: '@Document, MongoRepository<br>&amp; MongoTemplate',
    sub: 'Spring Boot 4 setup, record documents, atomic updates —<br>and stopping NoSQL injection.',
  },

  /* 2. Learning goals */
  {
    t: 'What you will get from this lesson',
    giua: true,
    body: `
${icards([
  [icPlug, '1. Boot 4 setup &amp; property trap', 'Configure ' + c('spring.mongodb.uri') + ' and spot why the old Boot 3 spelling fails silently 30 seconds after startup.'],
  [icDoc, '2. Records &amp; MongoRepository', 'Map a Java ' + c('record') + ' with ' + c('@Document') + ', write derived queries, and inspect the exact BSON Spring writes.'],
  [icBolt, '3. Atomic updates vs save()', 'Measure lost votes when concurrent requests call ' + c('save()') + ', and fix them with ' + c('$inc') + ' and ' + c('$push') + '.'],
  [icShield, '4. Defend against NoSQL injection', 'Break two unsafe endpoints with ' + c('{"$ne":""}') + ' and JSON concatenation — then lock them down with typed DTOs.'],
], 2, { fs: 20 })}
${box('Same look as JPA — different engine underneath', 'Spring Data MongoDB deliberately mirrors Spring Data JPA (lesson 6.2), but there is <b>no persistence context, no dirty checking, no lazy loading, and no default transaction</b>.', 'lam')}`,
  },

  /* 3. Everyday picture first */
  {
    t: 'Everyday picture: gluing pages vs tally strokes',
    body: `
${svgNotebookVsStroke()}
<p style="font-size:23px;margin:0">Ten club members tally “helpful” votes on one shared notebook page. Copying the page to add one loses votes when everyone glues back; adding a stroke directly on the page loses none.</p>
${two(
  box('save() = glue back a whole copy', 'Reads the whole document, changes one number in Java, writes the whole document back — <b>last write wins</b>.', 'do2'),
  box('$inc = stroke on the shared page', 'MongoDB increments the field <b>atomically on the server</b> against the latest value — zero lost votes.', 'xanh'),
)}`,
  },

  /* 4. JPA habit vs MongoDB reality */
  {
    t: 'Looks like JPA — five things that differ',
    body: `
${bang(['Feature', 'Spring Data JPA (6.2)', 'Spring Data MongoDB (20.2)'], [
  ['Persistence context', 'First-level cache tracks loaded entities', '<b>None</b> — every call goes straight to MongoDB'],
  ['Dirty checking', 'Mutate a field; flush writes SQL on commit', '<b>None</b> — you must call ' + c('save()') + ' or ' + c('MongoTemplate')],
  ['Lazy loading', 'Proxies load ' + c('@OneToMany') + ' on access', '<b>None</b> — embedded lists load in one document read'],
  ['Transactions', c('@Transactional') + ' wraps SQL methods', '<b>No default tx</b> — single-document ops are atomic'],
  ['Partial updates', 'Column updates or ' + c('@Version') + ' locking', c('save()') + ' replaces the <b>entire document</b>'],
], { crit: true, co: 20 })}
${box('Lesson goal: build the club’s gear-reviews service', 'We measure the two exact spots where JPA habits break: the <b>Boot 4 renamed property</b> and <b>whole-document save()</b> under concurrent traffic.', '')}`,
  },

  /* 5. Setup: starter + Boot 4 property */
  {
    t: 'Set-up: one starter, one property — the right one',
    body: `
${xml(`<dependency>
  <groupId>org.springframework.boot</groupId>
  <artifactId>spring-boot-starter-data-mongodb</artifactId>
</dependency>
<!-- test (20.4): ...-data-mongodb-test + spring-boot-testcontainers + testcontainers-mongodb -->`, { sm: true })}
${yml(`spring:
  mongodb.uri: \${MONGO_URI:mongodb://localhost:57017/gearreview}   # Boot 4: spring.mongodb.*
management.endpoint.health.show-components: always`, { sm: true, hl: [2] })}
${vsd(
  `<p style="margin:0;font-size:20px">${c('spring.data.mongodb.uri')}<br><span style="color:#666">Old Boot 3 spelling still on most tutorials — <b>ignored silently</b> in Boot 4.</span></p>`,
  `<p style="margin:0;font-size:20px">${c('spring.mongodb.uri')}<br><span style="color:#555">Boot 4 connection prefix. Only repository options stay under ${c('spring.data.mongodb.*')}.</span></p>`,
  '✗ Boot 3 tutorial (trap in Boot 4)',
  '✓ Spring Boot 4',
)}`,
  },

  /* 6. The Boot 4 trap measured */
  {
    t: 'The Boot 4 trap: starts green, fails 30 s later',
    body: `
${svgBoot4Trap()}
${term(`# same app, configured with the Boot 3 name: spring.data.mongodb.uri
Started GearreviewApplication in 1.657 seconds
$ curl -s -o /dev/null -w "%{http_code} after %{time_total}s" -X POST localhost:8095/api/reviews -d '{…}'
500 after 30.139053s
$ grep -o "localhost:[0-9]*" app.log | sort | uniq -c
   8 localhost:27017
MongoTimeoutException: Timed out while waiting for a server that matches ReadPreferenceServerSelector…
$ curl -s localhost:8095/actuator/health
{"components":{…,"mongo":{"status":"DOWN"},…},"status":"DOWN"}`, { sm: true, hl: [4, 6, 9] })}
${box('Two habits that catch it in seconds', '1) <b>Grep the log</b> for the actual host:port the driver opened. 2) Check ' + c('/actuator/health') + ' — the ' + c('mongo') + ' component reported <b>DOWN</b> from the very first second.', 'xanh')}`,
  },

  /* 7. Record as @Document + MongoRepository */
  {
    t: 'A Java record as @Document + MongoRepository',
    body: `
${java(`// One gear review: replies are EMBEDDED inside (read together, owned by the review)
@Document("reviews")
public record Review(@Id String id, long gearId, String author, int rating, String text,
    List<String> tags, List<Reply> replies, int helpful, String editCode, Instant createdAt) {
  public record Reply(String author, String text, Instant at) {}
}

public interface ReviewRepository extends MongoRepository<Review, String> {
  List<Review> findByGearIdAndRatingGreaterThanEqualOrderByCreatedAtDesc(long gearId, int minRating);
  Page<Review> findByGearId(long gearId, Pageable page);
  List<Review> findByTagsContaining(String tag);
  long countByGearId(long gearId);
}`, { sm: true, hl: [2, 3, 5, 8] })}
${two(
  box('Why Java records fit cleanly', 'No JPA proxies or no-arg constructor required. Immutable records map straight to BSON, with nested ' + c('Reply') + ' records embedded inside.', 'xanh'),
  box('When derived names get too long', 'Simple filters read like JPA. Once a method name grows past one line, switch to ' + c('@Query') + ' or ' + c('MongoTemplate') + '.', 'lam'),
)}`,
  },

  /* 8. Controller + Bean Validation + real curl */
  {
    t: 'Controller & Bean Validation (same as REST chapters)',
    body: `
${java(`record CreateReview(@Positive long gearId, @NotBlank @Size(max = 40) String author,
  @Min(1) @Max(5) int rating, @Size(max=2000) String text, @Size(max=5) List<@Size(max=20) String> tags) {}
@PostMapping("/reviews") @ResponseStatus(HttpStatus.CREATED)
Created create(@Valid @RequestBody CreateReview in) {
  var code = UUID.randomUUID().toString().substring(0, 8);  // guest code to edit own review
  var r = reviews.save(new Review(null, in.gearId(), in.author(), in.rating(), in.text(),
      in.tags() == null ? List.of() : in.tags(), List.of(), 0, code, Instant.now()));
  return new Created(r.id(), code);
}
@GetMapping("/gear/{gearId}/reviews")
List<ReviewView> byGear(@PathVariable long gearId, @RequestParam(defaultValue = "1") int min) {
  return reviews.findByGearIdAndRatingGreaterThanEqualOrderByCreatedAtDesc(gearId, min)
      .stream().map(ReviewView::of).toList();
}`, { sm: true, hl: [1, 4, 6] })}
${term(`$ curl -s -X POST localhost:8095/api/reviews -H "Content-Type: application/json" \\
  -d '{"gearId":7,"author":"An","rating":5,"text":"Clear sound for vlogs","tags":["audio","vlog"]}'
{"id":"6b0301f10500ec2125f19c7a","editCode":"681ce639"}
$ curl -s -X POST localhost:8095/api/reviews -d '{"gearId":7,"author":"","rating":9}'
{"timestamp":"2026-11-22T14:53:37.206Z","status":400,"error":"Bad Request","path":"/api/reviews"}`, { sm: true, hl: [3, 5] })}`,
  },

  /* 9. What Spring actually wrote in BSON */
  {
    t: 'What Spring actually wrote in MongoDB',
    body: `
${two(
  term(`$ docker exec ch20-mongo mongosh gearreview …
{
  _id: ObjectId('6b0301f10500ec2125f19c7a'),
  gearId: Long('7'),
  author: 'An', rating: 5,
  text: 'Clear sound for vlogs',
  tags: [ 'audio', 'vlog' ], replies: [],
  helpful: 0, editCode: '681ce639',
  createdAt: ISODate('2026-11-22T14:53:37.102Z'),
  _class: 'com.example.gearreview.review.Review'
}`, { sm: true, hl: [3, 4, 10], title: 'mongosh · gearreview' }),
  cot(
    card('@Id String → ObjectId', '12 bytes, roughly time-ordered. Passing ' + c('null') + ' on insert lets MongoDB generate it.'),
    card('long gearId → BSON Long', 'In ' + c('mongosh') + ', filter with ' + c("Long('7')") + ', not ' + c('7') + ' — otherwise you compare different BSON types.'),
    card('_class & validation', c('_class') + ' supports polymorphism (dozens of bytes/doc; disable if no subtypes). MongoDB checked nothing — Bean Validation did.'),
  ),
)}
${svgObjectId()}`,
  },

  /* 10. Derived queries translated */
  {
    t: 'How derived queries translate to BSON',
    body: `
${svgDerivedQuery()}
${bang(['Repository method', 'MongoDB operation', 'Notes'], [
  [c('findByGearIdAndRatingGreaterThanEqual…'), c('{gearId: 7, rating: {$gte: 4}}') + ' + sort', 'Reads like JPA; translates straight to BSON'],
  [c('findByGearId(long id, Pageable p)'), 'Filter + ' + c('skip/limit/sort') + ' + count', 'Same ' + c('Page<T>') + ' contract as Spring Data JPA'],
  [c('findByTagsContaining(String tag)'), 'Matches inside the ' + c('tags') + ' array', 'Works out of the box on embedded arrays'],
  [c('countByGearId(long gearId)'), c('countDocuments({gearId: Long(7)})'), 'Returns ' + c('long') + ' without loading documents'],
], { crit: true, co: 18 })}
<div class="nho">Rule of thumb: when a derived method name stops fitting on one line, switch to ${c('@Query')} or ${c('MongoTemplate')}.</div>`,
  },

  /* 11. save() replaces the whole document */
  {
    t: 'Why save() loses votes under concurrent requests',
    body: `
${svgLostUpdateRace()}
${java(`// WRONG: read – modify – write the WHOLE document. Two concurrent requests ⇒ lost votes.
@PostMapping("/reviews/{id}/helpful-unsafe")
int helpfulUnsafe(@PathVariable String id) {
  var r = reviews.findById(id).orElseThrow();
  var updated = new Review(r.id(), r.gearId(), r.author(), r.rating(), r.text(), r.tags(), r.replies(),
      r.helpful() + 1, r.editCode(), r.createdAt());
  return reviews.save(updated).helpful();
}`, { sm: true, hl: [4, 7] })}
<div class="nho">Same race condition as lesson 2.4 — now across parallel HTTP requests. Whoever calls ${c('save()')} last erases the earlier increment.</div>`,
  },

  /* 12. Fix: atomic $inc and $push with MongoTemplate */
  {
    t: 'Fix: atomic server-side $inc and $push',
    body: `
${java(`@PostMapping("/reviews/{id}/helpful")
int helpful(@PathVariable String id) {
  var r = mongo.findAndModify(query(where("_id").is(id)), new Update().inc("helpful", 1),
      FindAndModifyOptions.options().returnNew(true), Review.class);
  if (r == null) throw new NoSuchElementException("review " + id);
  return r.helpful();
}

@PostMapping("/reviews/{id}/replies") @ResponseStatus(HttpStatus.CREATED)
void reply(@PathVariable String id, @Valid @RequestBody NewReply in) {
  var res = mongo.updateFirst(query(where("_id").is(id)),
      new Update().push("replies", new Review.Reply(in.author(), in.text(), Instant.now())), Review.class);
  if (res.getMatchedCount() == 0) throw new NoSuchElementException("review " + id);
}`, { sm: true, hl: [3, 4, 11, 12] })}
${two(
  box('Atomic on the server', c('$inc') + ', ' + c('$set') + ', and ' + c('$push') + ' mutate the live document directly in MongoDB — concurrent calls never erase each other.', 'xanh'),
  box('Compare with @Version (lesson 7.4)', 'Spring Data MongoDB supports ' + c('@Version') + ' too, but for counters and appends a targeted update is simpler and faster than retrying.', 'lam'),
)}`,
  },

  /* 13. Measured: 50 parallel votes */
  {
    t: 'Measured: 50 parallel votes — save() vs $inc',
    body: `
${term(`# 50 "helpful" clicks, 10 at a time:
$ seq 50 | xargs -P10 -I{} curl -s -o /dev/null -X POST localhost:8095/api/reviews/$ID/helpful-unsafe
helpful = 29          # second run: 27
$ seq 50 | xargs -P10 -I{} curl -s -o /dev/null -X POST localhost:8095/api/reviews/$ID/helpful
helpful = 50
$ curl -s -w "%{http_code}" -X POST …/reviews/$ID/replies -d '{"author":"Binh","text":"Same here"}'
201
$ curl … /api/reviews/6b0301f10500ec2125f19c00/replies      # non-existent id
404`, { sm: true, hl: [3, 5, 9] })}
${svgVoteBenchmark()}
<div class="nho">Always check ${c('r == null')} or ${c('res.getMatchedCount() == 0')} so a missing id returns <b>404</b> instead of silently succeeding.</div>`,
  },

  /* 14. Hacker's view (1): Operator injection */
  {
    t: 'Hacker’s view (1): operator injection via Map body',
    body: `
${java(`// WRONG: Map<String, Object> accepts an OBJECT like {"$ne": ""} ⇒ MongoDB reads it as an OPERATOR.
@PostMapping("/reviews/{id}/edit-unsafe")
Map<String, Object> editUnsafe(@PathVariable String id, @RequestBody Map<String, Object> body) {
  var res = mongo.updateFirst(query(where("_id").is(id).and("editCode").is(body.get("editCode"))),
      new Update().set("text", body.get("text")), Review.class);
  return Map.of("matched", res.getMatchedCount(), "modified", res.getModifiedCount());
}`, { sm: true, hl: [3, 4] })}
${term(`$ curl -s -X POST …/reviews/$ID/edit-unsafe -d '{"editCode":"wrong","text":"hacked"}'
{"modified":0,"matched":0}
$ curl -s -X POST …/reviews/$ID/edit-unsafe -d '{"editCode":{"$ne":""},"text":"Worst mic ever…"}'
{"modified":1,"matched":1}
$ mongosh --eval "db.reviews.findOne({_id:ObjectId('$ID')}).text"
Worst mic ever, do not borrow`, { sm: true, hl: [3, 4, 6] })}
${box('No SQL anywhere — still an injection', 'The attacker never guessed the 8-character code. They sent a JSON <b>object</b> ' + c('{"$ne":""}') + '; Spring passed it straight through, and MongoDB evaluated “editCode not equal to empty” — <b>true for every review</b>.', 'do2')}`,
  },

  /* 15. Hacker's view (2): JSON string concatenation */
  {
    t: 'Hacker’s view (2): JSON string concatenation',
    body: `
${java(`// WRONG: concatenating user input into a JSON query string.
@GetMapping("/reviews/by-author-unsafe")
List<ReviewView> byAuthorUnsafe(@RequestParam String author) {
  return mongo.find(new BasicQuery("{ author: '" + author + "' }"), Review.class)
      .stream().map(ReviewView::of).toList();
}`, { sm: true, hl: [4] })}
${svgStringInjection()}
${term(`$ curl -s -G …/reviews/by-author-unsafe --data-urlencode "author=x', author: {$ne: 'x'}, $comment: '"
[{…"author":"An"…},{…"author":"Chi"…}]  [200]        # every review from every author`, { sm: true, hl: [2] })}
<div class="nho">Closing the quote injects a second ${c('author')} key; the JSON parser keeps the <b>last duplicate key</b>, turning the filter into “author ≠ x”.</div>`,
  },

  /* 16. Fix: typed DTO records + bound parameters */
  {
    t: 'Fix: typed DTO records & bound parameters',
    body: `
${java(`record Edit(@NotBlank String editCode, @NotBlank @Size(max = 2000) String text) {}  // String, not Object!

@PostMapping("/reviews/{id}/edit")
Map<String, Object> edit(@PathVariable String id, @Valid @RequestBody Edit in) { /* same updateFirst */ }

// in ReviewRepository — ?0 is BOUND as a value, never concatenated
@Query("{ 'author': ?0 }")
List<Review> byAuthor(String author);`, { sm: true, hl: [1, 4, 7] })}
${term(`$ curl -s -w " [%{http_code}]" -X POST …/reviews/$ID/edit -d '{"editCode":{"$ne":""},"text":"x"}'
{"timestamp":"…","status":400,"error":"Bad Request","path":"/api/reviews/6b0301…/edit"} [400]
# log: Cannot deserialize value of type \`java.lang.String\` from Object value (JsonToken.START_OBJECT)
$ curl -s -G …/reviews/by-author --data-urlencode "author=x', author: {$ne: 'x'}, $comment: '"
[] [200]`, { sm: true, hl: [2, 3, 5] })}
${box('Same rule as SQL parameters & lesson 10.1 (mass assignment)', 'The typed DTO record is your allow-list: Jackson refuses an object where a ' + c('String') + ' is declared. Bind values with <span style="white-space:nowrap">' + c('?0') + '</span> or ' + c('Criteria.is()') + ' — a ' + c('Map<String, Object>') + ' body is an invitation.', 'xanh')}`,
  },

  /* 17. Repository vs MongoTemplate */
  {
    t: 'MongoRepository or MongoTemplate?',
    body: `
${svgRepoVsTemplate()}
${bang(['Need', 'Use'], [
  ['CRUD, simple filters, paging', c('MongoRepository') + ' + derived query'],
  ['A query too long for a method name', c('@Query("{ … ?0 … }")') + ' on the repository'],
  ['Partial or atomic updates (' + c('$inc') + ', ' + c('$set') + ', ' + c('$push') + ', ' + c('$pull') + ')', c('MongoTemplate.updateFirst') + ' / ' + c('findAndModify')],
  ['Reports: group, count, average', c('MongoTemplate.aggregate') + ' (lesson 20.3)'],
], { crit: true, co: 20 })}`,
  },

  /* 18. Practice (30 min) */
  {
    t: 'Practice (30 minutes)',
    giua: true,
    body: `
${steps([
  'Add ' + c('spring-boot-starter-data-mongodb') + ', set ' + c('spring.mongodb.uri') + ', and confirm ' + c('mongo: UP') + ' in ' + c('/actuator/health') + '. Rename it once to Boot 3’s spelling and read the log.',
  'Model one document-shaped feature of your topic as a Java ' + c('record') + ' with one embedded list; write two derived queries.',
  'Implement a counter both ways (' + c('save()') + ' vs ' + c('$inc') + '), fire 50 parallel requests with ' + c('xargs -P10') + ', and record both totals.',
  'Send ' + c('{"$ne": ""}') + ' to every endpoint of yours that filters by a value from the request body.',
])}
${term(`$ curl -s localhost:8095/actuator/health                               # expect mongo: UP
$ seq 50 | xargs -P10 -I{} curl -s -o /dev/null -X POST …/helpful      # expect 50
$ curl -s -X POST …/edit -d '{"editCode":{"$ne":""},"text":"x"}'       # expect 400`, { sm: true, title: 'quick verification commands' })}
${box('Done when', 'The atomic counter shows <b>exactly 50</b>, every operator payload returns <b>400</b> (typed record) or matches nothing — and your ' + c('SECURITY.md') + ' has one row for NoSQL injection.', 'xanh')}`,
  },

  /* 19. Check yourself (interview questions) */
  {
    t: 'Check yourself — interview questions',
    giua: true,
    body: `
${steps([
  '<b>“MongoRepository vs MongoTemplate?”</b><br><span style="color:#666;font-size:19px">When do you reach for each?</span>',
  '<b>“Can there be injection in MongoDB?”</b><br><span style="color:#666;font-size:19px">Name two attack shapes and the defense.</span>',
  '<b>“How do you increment a counter safely?”</b><br><span style="color:#666;font-size:19px">Why is ' + c('findById → save') + ' broken under concurrent traffic?</span>',
])}
<div style="font-size:16px;font-weight:800;letter-spacing:.5px;color:#1f6b40;text-transform:uppercase;margin-top:4px">Answers (pause before reading)</div>
<div style="display:grid;grid-template-columns:1fr 1fr 1fr;gap:14px;align-items:stretch">
  <div class="o ok" style="font-size:19px;padding:12px 14px"><div class="h">1. Repo vs Template</div>Repository gives generated CRUD &amp; derived queries fast. Template gives full control: partial atomic updates, upserts, aggregation, bulk ops.</div>
  <div class="o ok" style="font-size:19px;padding:12px 14px"><div class="h">2. NoSQL injection</div>Yes: operator injection (${c('{"$ne": …}')}, ${c('$where')}) via untyped input, and string-built JSON queries. Defend with typed DTOs &amp; bound parameters.</div>
  <div class="o ok" style="font-size:19px;padding:12px 14px"><div class="h">3. Safe counter</div>Server-side ${c('$inc')} (atomic per document), or optimistic locking with ${c('@Version')} + retry when the whole document must change.</div>
</div>`,
  },

  /* 20. Key terms & summary */
  {
    t: 'Key terms & summary',
    body: `
<div style="display:flex;flex-wrap:wrap;gap:9px;font-size:19px">
  ${kw('@Document', 'maps record/class to collection')}
  ${kw('ObjectId', '12-byte id · starts with timestamp')}
  ${kw('_class', 'Spring polymorphism type hint')}
  ${kw('$inc / $push', 'atomic server-side update ops')}
  ${kw('Operator injection', '{"$ne": …} sent as plain value')}
</div>
<ul>
  <li><b>Boot 4 property:</b> use ${c('spring.mongodb.uri')}. The old ${c('spring.data.mongodb.uri')} is ignored and fails 30 s later on ${c('localhost:27017')}.</li>
  <li><b>Records &amp; repos:</b> Java records work as documents; derived queries read like JPA; Bean Validation still guards input.</li>
  <li><b>Atomic updates:</b> ${c('save()')} writes the whole document (lost 21 of 50 votes); ${c('$inc')} lost none.</li>
  <li><b>NoSQL injection:</b> typed DTO records and bound parameters stop it; ${c('Map')} bodies and concatenated JSON do not.</li>
</ul>
${box('Next — Lesson 20.3: Queries, indexes &amp; aggregation', 'Why unindexed filters scan every document, compound &amp; multikey indexes, and running reports with ' + c('MongoTemplate.aggregate') + '.', 'lam')}`,
  },
]);
