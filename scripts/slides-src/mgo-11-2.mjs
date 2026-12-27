/**
 * mgo-11-2 — MongoDB · Chapter 11 · Lesson 11.2 "Timed practical exam (PE style): CT Cinema in 180 minutes"
 * Nguồn: ngu-canh/bai-web.html. Mọi mã & output thật giữ nguyên từ bài web.
 */
import { lamDeck, mongosh, term, bang, two, three, cot, box, steps, icards, iconSvg, flow, vsd, c } from './_mgo-chung.mjs';

export const deck = {
  key: 'mgo-11-2',
  code: 'MGO 11.2',
  title: 'Timed practical exam (PE style)',
  sub: 'CT Cinema in 180 minutes · 6 questions · deterministic data · auto-graded',
};

/* SVG 1: Bài thi sa hình lái xe vs Máy chấm PE. */
const drivingTestSvg = () => `<svg style="flex-shrink:0" viewBox="0 0 1110 250" width="1110" height="250" font-family="Arial">
  <defs><marker id="mArr1" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#b85a2b"/></marker></defs>
  <rect x="10" y="10" width="510" height="230" rx="14" fill="#fff7ef" stroke="#e08a1e" stroke-width="3"/>
  <text x="265" y="44" text-anchor="middle" font-size="22" font-weight="800" fill="#b85a2b">Driving test on a closed course</text>
  <rect x="30" y="66" width="186" height="90" rx="10" fill="#fff" stroke="#e08a1e" stroke-width="2"/>
  <text x="123" y="104" text-anchor="middle" font-size="20" font-weight="700" fill="#262626">Driver + car</text>
  <text x="123" y="132" text-anchor="middle" font-size="16" fill="#555">fixed cones &amp; lines</text>
  <line x1="220" y1="111" x2="276" y2="111" stroke="#b85a2b" stroke-width="3" marker-end="url(#mArr1)"/>
  <rect x="284" y="66" width="216" height="90" rx="10" fill="#fff" stroke="#b85a2b" stroke-width="2"/>
  <text x="392" y="104" text-anchor="middle" font-size="19" font-weight="700" fill="#b85a2b">Examiner checklist</text>
  <text x="392" y="132" text-anchor="middle" font-size="16" fill="#555">crossed line? Y / N</text>
  <text x="265" y="200" text-anchor="middle" font-size="18" font-weight="700" fill="#404040">Confidence does not score — the checklist does.</text>
  <text x="265" y="226" text-anchor="middle" font-size="16" fill="#666">“Almost inside the lane” still fails that cone.</text>

  <line x1="532" y1="125" x2="578" y2="125" stroke="#b85a2b" stroke-width="4" marker-end="url(#mArr1)"/>

  <rect x="590" y="10" width="510" height="230" rx="14" fill="#eef4fa" stroke="#336791" stroke-width="3"/>
  <text x="845" y="44" text-anchor="middle" font-size="22" font-weight="800" fill="#245077">Auto-graded PE (cham.sh)</text>
  <rect x="610" y="66" width="186" height="90" rx="10" fill="#fff" stroke="#336791" stroke-width="2"/>
  <text x="703" y="104" text-anchor="middle" font-size="20" font-weight="700" fill="#262626">q1.js … q6.js</text>
  <text x="703" y="132" text-anchor="middle" font-size="16" fill="#555">exact names &amp; return</text>
  <line x1="800" y1="111" x2="856" y2="111" stroke="#b85a2b" stroke-width="3" marker-end="url(#mArr1)"/>
  <rect x="864" y="66" width="216" height="90" rx="10" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2"/>
  <text x="972" y="104" text-anchor="middle" font-size="19" font-weight="700" fill="#1f6b40">Grader script</text>
  <text x="972" y="132" text-anchor="middle" font-size="16" fill="#555">fresh load + MD5 hash</text>
  <text x="845" y="200" text-anchor="middle" font-size="18" font-weight="700" fill="#245077">Reloads data per Q — compares return value.</text>
  <text x="845" y="226" text-anchor="middle" font-size="16" fill="#666">6 questions · 10 points · pass at 5.0 · 180 minutes.</text>
</svg>`;

/* SVG 2: Sơ đồ 5 collection của CT Cinema (pe11). */
const schemaSvg = () => `<svg style="flex-shrink:0" viewBox="0 0 1110 265" width="1110" height="265" font-family="Arial">
  <defs><marker id="mArr2" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#b85a2b"/></marker></defs>
  <rect x="8" y="8" width="196" height="120" rx="10" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <rect x="8" y="8" width="196" height="36" rx="10" fill="#336791"/>
  <text x="106" y="32" text-anchor="middle" font-size="19" font-weight="800" fill="#fff">rap (6)</text>
  <text x="20" y="68" font-size="16" font-family="Menlo,monospace" fill="#262626">_id: R1..R6</text>
  <text x="20" y="92" font-size="16" font-family="Menlo,monospace" fill="#262626">ten, thanhPho</text>
  <text x="20" y="116" font-size="16" fill="#555">3 HN · 2 HCM · 1 DN</text>

  <rect x="8" y="140" width="196" height="118" rx="10" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <rect x="8" y="140" width="196" height="36" rx="10" fill="#336791"/>
  <text x="106" y="164" text-anchor="middle" font-size="19" font-weight="800" fill="#fff">phim (40)</text>
  <text x="20" y="200" font-size="16" font-family="Menlo,monospace" fill="#262626">_id: P001..P040</text>
  <text x="20" y="222" font-size="16" font-family="Menlo,monospace" fill="#262626">theLoai [ ]</text>
  <text x="20" y="244" font-size="16" font-family="Menlo,monospace" fill="#262626">diemImdb, ten</text>

  <rect x="264" y="24" width="320" height="220" rx="12" fill="#fff7ef" stroke="#e08a1e" stroke-width="3"/>
  <rect x="264" y="24" width="320" height="38" rx="12" fill="#e08a1e"/>
  <text x="424" y="49" text-anchor="middle" font-size="20" font-weight="800" fill="#fff">suat (600 showtimes)</text>
  <text x="280" y="88" font-size="16" font-family="Menlo,monospace" fill="#262626">_id, phimId, rapId</text>
  <text x="280" y="112" font-size="16" font-family="Menlo,monospace" fill="#c0392b">batDau: Date (UTC)</text>
  <text x="280" y="136" font-size="16" font-family="Menlo,monospace" fill="#1f6b40">giaVe: Decimal128</text>
  <rect x="280" y="150" width="288" height="80" rx="8" fill="#fff" stroke="#b85a2b" stroke-width="2" stroke-dasharray="5 4"/>
  <text x="424" y="175" text-anchor="middle" font-size="17" font-weight="800" fill="#b85a2b">ghe [80] — EMBEDDED</text>
  <text x="424" y="199" text-anchor="middle" font-size="16" fill="#404040">A–F: THUONG · G–H: VIP (+20k)</text>
  <text x="424" y="221" text-anchor="middle" font-size="16" fill="#555">~12% late-night after midnight</text>

  <rect x="648" y="24" width="284" height="220" rx="12" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="3"/>
  <rect x="648" y="24" width="284" height="38" rx="12" fill="#2f7d4f"/>
  <text x="790" y="49" text-anchor="middle" font-size="20" font-weight="800" fill="#fff">ve (2,734 · 270 HUY)</text>
  <text x="664" y="88" font-size="16" font-family="Menlo,monospace" fill="#262626">khachId, suatId</text>
  <text x="664" y="112" font-size="16" font-family="Menlo,monospace" fill="#245077">rapId, phimId (copied)</text>
  <text x="664" y="136" font-size="16" font-family="Menlo,monospace" fill="#262626">ghe [ ], trangThai</text>
  <text x="664" y="160" font-size="16" font-family="Menlo,monospace" fill="#1f6b40">tong: Decimal128</text>
  <text x="664" y="184" font-size="16" font-family="Menlo,monospace" fill="#c0392b">taoLuc: Date (hour)</text>
  <text x="664" y="222" font-size="16" font-weight="700" fill="#1f6b40">Extended reference pattern</text>

  <rect x="970" y="74" width="134" height="122" rx="10" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <rect x="970" y="74" width="134" height="36" rx="10" fill="#336791"/>
  <text x="1037" y="98" text-anchor="middle" font-size="18" font-weight="800" fill="#fff">khach</text>
  <text x="1037" y="136" text-anchor="middle" font-size="18" font-weight="800" fill="#245077">300</text>
  <text x="1037" y="160" text-anchor="middle" font-size="16" fill="#555">K0001..300</text>
  <text x="1037" y="182" text-anchor="middle" font-size="16" fill="#555">email, city</text>

  <line x1="204" y1="68" x2="260" y2="95" stroke="#b85a2b" stroke-width="2.5" marker-end="url(#mArr2)"/>
  <line x1="204" y1="196" x2="260" y2="165" stroke="#b85a2b" stroke-width="2.5" marker-end="url(#mArr2)"/>
  <line x1="584" y1="134" x2="644" y2="134" stroke="#b85a2b" stroke-width="2.5" marker-end="url(#mArr2)"/>
  <line x1="970" y1="134" x2="936" y2="134" stroke="#b85a2b" stroke-width="2.5" marker-end="url(#mArr2)"/>
</svg>`;

/* SVG 3: Thanh tỉ lệ chia 180 phút làm bài. */
const budgetSvg = () => {
  const segs = [
    ['0–15', 'Data', 15, '#336791'],
    ['15–40', 'Q1 + Q6', 25, '#2f7d4f'],
    ['40–90', 'Q2 + Q3', 50, '#e08a1e'],
    ['90–135', 'Q4 Reports', 45, '#b85a2b'],
    ['135–170', 'Q5 + Race', 35, '#c0392b'],
    ['170–180', 'Grade', 10, '#555555'],
  ];
  const W = 1110;
  let x = 0, out = `<svg viewBox="0 0 ${W} 118" width="${W}" height="118" font-family="Arial">`;
  for (const [t, lbl, mins, col] of segs) {
    const bw = (mins / 180) * W;
    out += `<rect x="${x + 2}" y="10" width="${bw - 4}" height="62" rx="8" fill="${col}"/>`;
    out += `<text x="${x + bw / 2}" y="37" text-anchor="middle" font-size="${mins < 15 ? 16 : 19}" font-weight="800" fill="#fff">${lbl}</text>`;
    out += `<text x="${x + bw / 2}" y="60" text-anchor="middle" font-size="16" fill="#f5f5f5">${mins}m</text>`;
    out += `<text x="${x + bw / 2}" y="96" text-anchor="middle" font-size="16" font-weight="700" fill="#555">${t}</text>`;
    x += bw;
  }
  return out + '</svg>';
};

/* SVG 4: Trục thời gian UTC vs Giờ Việt Nam (UTC+7) — Q2b. */
const tzSvg = () => `<svg style="flex-shrink:0" viewBox="0 0 1110 134" width="1110" height="134" font-family="Arial">
  <line x1="30" y1="66" x2="1080" y2="66" stroke="#404040" stroke-width="3"/>
  <line x1="150" y1="55" x2="150" y2="77" stroke="#404040" stroke-width="2.5"/>
  <line x1="410" y1="55" x2="410" y2="77" stroke="#404040" stroke-width="2.5"/>
  <line x1="760" y1="55" x2="760" y2="77" stroke="#404040" stroke-width="2.5"/>
  <line x1="1010" y1="55" x2="1010" y2="77" stroke="#404040" stroke-width="2.5"/>

  <rect x="150" y="4" width="610" height="36" rx="8" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="455" y="28" text-anchor="middle" font-size="18" font-weight="800" fill="#1f6b40">✓ Dec 5 in Vietnam (+07:00): 12-04 17:00Z → 12-05 17:00Z</text>

  <rect x="410" y="88" width="600" height="36" rx="8" fill="#fdf0ee" stroke="#c0392b" stroke-width="2.5" stroke-dasharray="6 4"/>
  <text x="710" y="112" text-anchor="middle" font-size="18" font-weight="800" fill="#b0281a">✗ Naive UTC range: 12-05 00:00Z → 12-06 00:00Z</text>

  <circle cx="215" cy="66" r="9" fill="#2f7d4f" stroke="#fff" stroke-width="2.5"/>
  <text x="215" y="102" text-anchor="middle" font-size="17" font-weight="800" fill="#1f6b40">S0002 (17:15Z)</text>
  <text x="215" y="124" text-anchor="middle" font-size="16" fill="#555">00:15 Dec 5 VN — LOST!</text>

  <circle cx="915" cy="66" r="9" fill="#c0392b" stroke="#fff" stroke-width="2.5"/>
  <text x="915" y="22" text-anchor="middle" font-size="17" font-weight="800" fill="#b0281a">S0003 (17:45Z)</text>
  <text x="915" y="44" text-anchor="middle" font-size="16" fill="#555">00:45 Dec 6 VN — WRONG!</text>
</svg>`;

/* SVG 5: Phân trang keyset gặp nhóm trùng 6 vé (Q2c). */
const tieSvg = () => `<svg viewBox="0 0 1110 172" width="1110" height="172" font-family="Arial">
  <defs>
    <marker id="mRed" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#c0392b"/></marker>
    <marker id="mGrn" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#2f7d4f"/></marker>
  </defs>
  <text x="14" y="24" font-size="17" font-weight="800" fill="#245077">K0042 (35 tickets · 6 tied at 05:00Z):</text>
  <text x="410" y="24" font-size="17" font-weight="800" fill="#1f6b40">✓ (taoLuc, _id) steps into id5 → all 35/35 returned</text>

  <rect x="14" y="52" width="120" height="58" rx="8" fill="#eef4fa" stroke="#336791" stroke-width="2"/>
  <text x="74" y="78" text-anchor="middle" font-size="17" font-weight="700" fill="#245077">06:00Z</text>
  <text x="74" y="100" text-anchor="middle" font-size="16" fill="#555">Page 1 #4</text>

  <rect x="148" y="52" width="140" height="58" rx="8" fill="#fff3c4" stroke="#e08a1e" stroke-width="3"/>
  <text x="218" y="78" text-anchor="middle" font-size="17" font-weight="800" fill="#b85a2b">05:00Z · id6</text>
  <text x="218" y="100" text-anchor="middle" font-size="16" font-weight="700" fill="#b85a2b">Page 1 LAST</text>

  <rect x="304" y="44" width="588" height="74" rx="10" fill="#fdf0ee" stroke="#c0392b" stroke-width="2" stroke-dasharray="6 4"/>
  <text x="598" y="72" text-anchor="middle" font-size="18" font-weight="800" fill="#b0281a">5 more tickets at 05:00Z (id5, id4, id3, id2, id1)</text>
  <text x="598" y="99" text-anchor="middle" font-size="16" fill="#555">Same taoLuc, smaller _id — skipped if cursor only checks taoLuc &lt; last!</text>

  <rect x="908" y="52" width="188" height="58" rx="8" fill="#eef4fa" stroke="#336791" stroke-width="2"/>
  <text x="1002" y="78" text-anchor="middle" font-size="17" font-weight="700" fill="#245077">04:00Z · id0</text>
  <text x="1002" y="100" text-anchor="middle" font-size="16" fill="#555">Next distinct hour</text>

  <path d="M218,114 Q598,162 908,114" fill="none" stroke="#c0392b" stroke-width="3" marker-end="url(#mRed)"/>
  <text x="598" y="164" text-anchor="middle" font-size="17" font-weight="800" fill="#c0392b">✗ taoLuc &lt; last jumps here → only 30/35 tickets returned</text>

  <path d="M258,50 Q288,30 322,46" fill="none" stroke="#2f7d4f" stroke-width="3" marker-end="url(#mGrn)"/>
</svg>`;

/* SVG 6: Quy tắc ESR cho Q3 — Naive vs ESR. */
const esrSvg = () => `<svg viewBox="0 0 1110 166" width="1110" height="166" font-family="Arial">
  <defs><marker id="mArr6" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#b85a2b"/></marker></defs>
  <rect x="8" y="8" width="530" height="150" rx="12" fill="#fdf0ee" stroke="#c0392b" stroke-width="2.5"/>
  <text x="273" y="38" text-anchor="middle" font-size="20" font-weight="800" fill="#b0281a">✗ Naive index: { phimId: 1, batDau: 1 }</text>
  <rect x="28" y="54" width="152" height="52" rx="8" fill="#fff" stroke="#c0392b" stroke-width="2"/>
  <text x="104" y="78" text-anchor="middle" font-size="17" font-weight="700" fill="#262626">IXSCAN: 9 keys</text>
  <text x="104" y="98" text-anchor="middle" font-size="16" fill="#555">P007, all 6 raps</text>
  <line x1="184" y1="80" x2="218" y2="80" stroke="#b85a2b" stroke-width="2.5" marker-end="url(#mArr6)"/>
  <rect x="224" y="54" width="152" height="52" rx="8" fill="#fff" stroke="#c0392b" stroke-width="2"/>
  <text x="300" y="78" text-anchor="middle" font-size="17" font-weight="700" fill="#262626">FETCH: 9 docs</text>
  <text x="300" y="98" text-anchor="middle" font-size="16" fill="#c0392b">filter rapId=R2</text>
  <line x1="380" y1="80" x2="414" y2="80" stroke="#b85a2b" stroke-width="2.5" marker-end="url(#mArr6)"/>
  <rect x="420" y="54" width="102" height="52" rx="8" fill="#fff" stroke="#c0392b" stroke-width="2"/>
  <text x="471" y="86" text-anchor="middle" font-size="18" font-weight="800" fill="#b0281a">4 out</text>
  <text x="273" y="138" text-anchor="middle" font-size="17" font-weight="700" fill="#b0281a">5 wasted key+doc reads → fails keys = docs = returned</text>

  <rect x="572" y="8" width="530" height="150" rx="12" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="837" y="38" text-anchor="middle" font-size="20" font-weight="800" fill="#1f6b40">✓ ESR index: { phimId: 1, rapId: 1, batDau: 1 }</text>
  <rect x="592" y="54" width="140" height="52" rx="8" fill="#eef4fa" stroke="#336791" stroke-width="2"/>
  <text x="662" y="78" text-anchor="middle" font-size="17" font-weight="800" fill="#245077">E: phimId</text>
  <text x="662" y="98" text-anchor="middle" font-size="16" fill="#555">equality</text>
  <rect x="744" y="54" width="140" height="52" rx="8" fill="#eef4fa" stroke="#336791" stroke-width="2"/>
  <text x="814" y="78" text-anchor="middle" font-size="17" font-weight="800" fill="#245077">E: rapId</text>
  <text x="814" y="98" text-anchor="middle" font-size="16" fill="#555">equality</text>
  <rect x="896" y="54" width="190" height="52" rx="8" fill="#fff7ef" stroke="#e08a1e" stroke-width="2"/>
  <text x="991" y="78" text-anchor="middle" font-size="17" font-weight="800" fill="#b85a2b">S / R: batDau</text>
  <text x="991" y="98" text-anchor="middle" font-size="16" fill="#555">sort + $gte range</text>
  <text x="837" y="138" text-anchor="middle" font-size="17" font-weight="700" fill="#1f6b40">No SORT · 4 keys · 4 docs · 4 returned → 1.50/1.50</text>
</svg>`;

/* SVG 7: Cuộc đua check-then-act giữa 2 tiến trình (Q5). */
const raceSvg = () => `<svg style="flex-shrink:0" viewBox="0 0 1110 194" width="1110" height="194" font-family="Arial">
  <defs><marker id="mRace" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#b85a2b"/></marker></defs>
  <text x="16" y="48" font-size="18" font-weight="800" fill="#336791">Process 1</text>
  <text x="16" y="70" font-size="16" fill="#555">books A1 + A2</text>
  <line x1="150" y1="54" x2="1080" y2="54" stroke="#336791" stroke-width="3"/>

  <text x="16" y="126" font-size="18" font-weight="800" fill="#e08a1e">Process 2</text>
  <text x="16" y="148" font-size="16" fill="#555">books A2 + A3</text>
  <line x1="150" y1="132" x2="1080" y2="132" stroke="#e08a1e" stroke-width="3"/>

  <rect x="175" y="22" width="215" height="58" rx="8" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <text x="282" y="47" text-anchor="middle" font-size="17" font-weight="800" fill="#245077">1. findOne(S0401)</text>
  <text x="282" y="69" text-anchor="middle" font-size="16" fill="#1f6b40">sees A1, A2 = TRONG</text>

  <rect x="330" y="102" width="215" height="58" rx="8" fill="#fff7ef" stroke="#e08a1e" stroke-width="2.5"/>
  <text x="437" y="127" text-anchor="middle" font-size="17" font-weight="800" fill="#b85a2b">2. findOne(S0401)</text>
  <text x="437" y="149" text-anchor="middle" font-size="16" fill="#1f6b40">also sees A2 = TRONG!</text>

  <rect x="575" y="22" width="215" height="58" rx="8" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <text x="682" y="47" text-anchor="middle" font-size="17" font-weight="800" fill="#245077">3. update + insert</text>
  <text x="682" y="69" text-anchor="middle" font-size="16" fill="#555">Ticket #1 (A1, A2)</text>

  <rect x="740" y="102" width="215" height="58" rx="8" fill="#fdf0ee" stroke="#c0392b" stroke-width="2.5"/>
  <text x="847" y="127" text-anchor="middle" font-size="17" font-weight="800" fill="#b0281a">4. update + insert</text>
  <text x="847" y="149" text-anchor="middle" font-size="16" fill="#b0281a">Ticket #2 (A2, A3)</text>

  <rect x="974" y="42" width="124" height="98" rx="10" fill="#c0392b"/>
  <text x="1036" y="82" text-anchor="middle" font-size="19" font-weight="800" fill="#fff">OVERSELL</text>
  <text x="1036" y="108" text-anchor="middle" font-size="17" fill="#fff">A2 sold</text>
  <text x="1036" y="130" text-anchor="middle" font-size="17" fill="#fff">TWICE!</text>

  <text x="560" y="186" text-anchor="middle" font-size="17" font-weight="800" fill="#b0281a">Check and write are TWO separate steps → both pass the check before either writes.</text>
</svg>`;

const icoShield = iconSvg('<path d="M12 3l7 3v5c0 5-3.5 8.5-7 10-3.5-1.5-7-5-7-10V6l7-3z"/><path d="M9 12l2 2 4-4"/>', '#2f7d4f');
const icoSearch = iconSvg('<circle cx="11" cy="11" r="7"/><path d="M20 20l-4-4"/>', '#336791');
const icoZap    = iconSvg('<path d="M13 2L4 14h7l-1 8 9-12h-7l1-8z"/>', '#e08a1e');
const icoChart  = iconSvg('<path d="M4 20V10"/><path d="M10 20V4"/><path d="M16 20v-7"/><path d="M22 20H2"/>', '#b85a2b');
const icoLock   = iconSvg('<rect x="4" y="11" width="16" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/>', '#c0392b');
const icoCalc   = iconSvg('<rect x="4" y="3" width="16" height="18" rx="2"/><path d="M8 7h8"/><path d="M8 12h2"/><path d="M14 12h2"/><path d="M8 16h2"/><path d="M14 16h2"/>', '#336791');
const icoCheck  = iconSvg('<circle cx="12" cy="12" r="9"/><path d="M8 12l3 3 5-6"/>', '#2f7d4f');
const icoHash   = iconSvg('<path d="M5 9h14"/><path d="M5 15h14"/><path d="M10 4L8 20"/><path d="M16 4l-2 16"/>', '#336791');
const icoGauge  = iconSvg('<path d="M4 17a8 8 0 1 1 16 0"/><path d="M12 17l4-5"/>', '#e08a1e');
const icoUsers  = iconSvg('<circle cx="9" cy="8" r="3"/><circle cx="17" cy="9" r="2.5"/><path d="M3 19a6 6 0 0 1 12 0"/><path d="M15 19a4.5 4.5 0 0 1 6 0"/>', '#c0392b');

export const slides = lamDeck({ chuong: 'Chapter 11 — Final project and…', bai: '11.2' }, [
  {
    cover: true,
    t: 'Timed practical exam (PE style):<br>CT Cinema in 180 minutes',
    sub: 'Six questions · 10 points · deterministic data · auto-graded by script.<br>Test whether your MongoDB skills transfer to a brand-new domain.',
  },

  {
    t: 'Six questions, 10 points, one new domain',
    body: `
${icards([
  [icoShield, 'Q1 · Validator (1.5 pts)', 'Add a <b>$jsonSchema</b> validator to ' + c('ve') + ' — required fields, 1–8 seats, Decimal128 money, enum status.'],
  [icoSearch, 'Q2 · Queries (2 pts)', '<b>q2a</b> array ' + c('$all') + ' · <b>q2b</b> Vietnam-time day range · <b>q2c</b> keyset pagination with ties.'],
  [icoZap, 'Q3 · ESR Index (1.5 pts)', 'One compound index for showtime search — graded by <b>explain()</b>: IXSCAN, no SORT, exact scan.'],
  [icoChart, 'Q4 · Reports (2 pts)', '<b>q4a</b> monthly revenue per cinema (VN time) · <b>q4b</b> top 5 films by seats sold.'],
  [icoLock, 'Q5 · Atomic booking (2 pts)', 'Book multiple seats all-or-none — zero double-booking under a <b>4-process race</b>.'],
  [icoCalc, 'Q6 · Computed field (1 pt)', 'Set ' + c('soGheTrong') + ' on all 600 showtimes with <b>one server-side update</b> (no shell loop).'],
], 3, { fs: 19 })}
${box('Why CT Cinema instead of CT Shop?', 'A fresh cinema domain proves that the core MongoDB patterns transfer — not that you memorised earlier labs. Pass mark: <b>5.0 / 10</b>. Attempt it timed once before opening the solution.', 'lam')}`,
  },

  {
    t: 'Everyday example: a driving test on a closed course',
    body: `
${drivingTestSvg()}
${two(
  box('Exam rules', `<ul style="font-size:19px;margin:4px 0 0">
    <li><b>180 minutes</b> · MongoDB docs allowed</li>
    <li>No AI assistant · no copying earlier lab solutions</li>
    <li>You may re-read course lessons</li>
  </ul>`, ''),
  box('Submission contract', `<ul style="font-size:19px;margin:4px 0 0">
    <li>One folder ${c('pe11/bai-lam/')} with ${c('q1.js')} … ${c('q6.js')}</li>
    <li>Functions must <b>return</b> — printed output is not graded</li>
    <li>Fresh data reload per Q · file load failure = <b>0 pts</b></li>
  </ul>`, 'lam')
)}`,
  },

  {
    t: 'Setup & the CT Cinema data model',
    body: `
${term(`$ docker exec mgo-lab mongosh --quiet /demo/pe11/nap.js
pe11: 6 rạp · 40 phim · 300 khách · 600 suất · 2734 vé (270 huỷ)`, { sm: true })}
${schemaSvg()}
${box('Deterministic dataset on mgo-lab replica set', 'Fixed seed ' + c('20261125') + ' generates identical data on every machine — so ' + c('cham.js') + ' stores only <b>12-char MD5 fingerprints</b> (no answers inside). Replica set is required so Q5 can use a transaction.', 'lam')}`,
  },

  {
    t: 'Read the documents before writing a single line',
    body: `
${two(
  term(`{
  _id: 'S0002', phimId: 'P012', rapId: 'R2',
  batDau: ISODate('2026-12-04T17:15:00.000Z'),
  giaVe: Decimal128('110000'),
  ghe: [
    { ma: 'A1', loai: 'THUONG', trangThai: 'TRONG' },
    { ma: 'A2', loai: 'THUONG', trangThai: 'TRONG' },
    { ma: 'A3', loai: 'THUONG', trangThai: 'TRONG' }
  ]
}`, { sm: true, title: 'db.suat.findOne({ _id: "S0002" }, { ghe: { $slice: 3 } })', hl: [3, 4] }),
  term(`{
  _id: ObjectId('6b164b600000000000000001'),
  khachId: 'K0136', suatId: 'S0564',
  rapId: 'R4', phimId: 'P004',
  ghe: [ 'E2', 'E3' ],
  tong: Decimal128('180000'),
  trangThai: 'DA_THANH_TOAN',
  taoLuc: ISODate('2026-12-07T06:00:00.000Z')
}`, { sm: true, title: 'db.ve.findOne({ trangThai: "DA_THANH_TOAN" })', hl: [6, 8] })
)}
${three(
  box('1 · UTC timestamps', 'S0002 at ' + c('17:15Z') + ' is <b>00:15 on Dec 5</b> in Hà Nội (~12% late-night shows).', 'do2'),
  box('2 · Decimal128 money', c('giaVe') + ' and ' + c('tong') + ' are exact decimals — never allow ' + c('double') + '.', 'xanh'),
  box('3 · Arrays & ties', 'Seats are sub-docs in ' + c('ghe') + '; ' + c('taoLuc') + ' is rounded to the hour (ties!).', 'lam')
)}`,
  },

  {
    t: 'Suggested 180-minute time budget',
    body: `
${budgetSvg()}
${bang(['Minutes', 'Focus', 'Goal & check'], [
  ['0–15', 'Setup & inspect', 'Load ' + c('pe11') + ', read 3 docs of every collection, note dates, types & arrays'],
  ['15–40', 'Q1 & Q6 (2.5 pts)', 'Short, certain points — lock them in early before hard queries'],
  ['40–90', 'Q2 & Q3 (3.5 pts)', 'Verify every function against a hand-computed number before moving on'],
  ['90–135', 'Q4 (2.0 pts)', 'Aggregation reports — check row count and late-night month boundaries'],
  ['135–170', 'Q5 (2.0 pts)', 'Atomic booking, then fire 4 concurrent ' + c('docker exec … &') + ' processes yourself'],
  ['170–180', 'Final grading', 'Run ' + c('./pe11/cham.sh pe11/bai-lam') + ', fix file names and return shapes'],
], { co: 19, crit: true })}`,
  },

  {
    t: 'How the grader (cham.sh + cham.js) checks your work',
    body: `
${flow([
  { t: '1 · nap.js', s: 'reload pe11 fresh', mau: '#336791' },
  { t: '2 · load(qN.js)', s: 'run your file', mau: '#e08a1e' },
  { t: '3 · normalise', s: 'MD5 or explain()', mau: '#2f7d4f' },
  { t: '4 · 4× dong.js', s: 'Q5 40-show race', mau: '#c0392b' },
], { h: 136, fs: 21 })}
${icards([
  [icoCheck, 'Q1 & Q6 probes', 'Q1 inserts <b>1 valid + 5 invalid</b> tickets (missing ' + c('taoLuc') + ', empty/9 seats, double ' + c('tong') + ', ' + c("'PAID'") + '). Q6 checks all 600 showtimes.'],
  [icoHash, 'Q2 & Q4 MD5 hashes', 'Normalises fields (e.g. ' + c('Decimal128') + ' → string) and compares the 12-char MD5 against ' + c('DAP') + ' — deterministic data keeps hashes fixed.'],
  [icoGauge, 'Q3 explain("executionStats")', 'Verifies ' + c('IXSCAN') + ', no ' + c('SORT') + ', ' + c('keys === docs === nReturned') + ', and <b>at most 2 new indexes</b>.'],
  [icoUsers, 'Q5 four-process race', '2 sequential checks, then 4 mongosh processes wait for shared ' + c('T0') + ', race ' + c('A1+A2') + ' vs ' + c('A2+A3') + ' over ' + c('S0401–S0440') + '.'],
], 2, { fs: 19 })}`,
  },

  {
    t: 'A failing naive submission: 4.65 / 10 (zero crashes!)',
    body: `
${term(`$ ./pe11/cham.sh pe11/bai-lam-ngay-tho   # failing lines shown
  ✘ thiếu taoLuc bị từ chối                        0.00/0.20
  ✘ 9 ghế một vé bị từ chối                        0.00/0.20
  ✘ tong kiểu double bị từ chối                    0.00/0.20
  ✘ q2b suất ở Hà Nội ngày 05/12 (giờ VN)          0.00/0.75  — sai kết quả (1 dòng)
  ✘ q2c phân trang keyset vé K0042                 0.00/0.50  — sai kết quả (30 dòng)
  kế hoạch: FETCH ← IXSCAN · nReturned 4 · keys 9 · docs 9 · index mới 1
  ✘ quét đúng số cần: keys = docs = nReturned      0.00/0.50
  ✘ q4a doanh thu theo rạp × tháng (giờ VN)        0.00/1.00  — sai kết quả (13 dòng)
  4 tiến trình × 40 suất: 70 vé · 33 ghế bán cho hơn một vé · 0 ghế lệch giữa suat và ve
  ✘ bắn đồng thời: không ghế nào bán hai lần       0.00/1.00
  ✘ mọi suất có soGheTrong đúng                    0.00/1.00  — 594/600 suất sai
TỔNG: 4.65/10 — CHƯA ĐẠT`, { sm: true, hl: [13] })}
${box('Trap — “it ran without errors”', 'Every naive function returned a <b>plausible wrong answer</b>: 1 showtime, 30 tickets, 13 report rows, 70 tickets sold. Before leaving a question, cross-check one number independently (count K0042’s tickets; count one day’s shows by hand).', 'do2')}`,
  },

  {
    t: 'Q1 (1.5 pts) — $jsonSchema validator for ve',
    body: `
${vsd(
  mongosh(`db.runCommand({ collMod: 've',
  validator: { $jsonSchema: {
    bsonType: 'object',
    required: ['khachId','suatId','ghe',
      'tong','trangThai'], // no taoLuc!
    properties: {
      khachId: { bsonType: 'string' },
      ghe: { bsonType: 'array', minItems: 1 },
      tong: { bsonType: ['double','decimal',
        'int'], minimum: 0 }, // double ok!
      trangThai: { enum: ['DA_THANH_TOAN','HUY'] }
} } } });`, { sm: true, hl: [5, 8, 9, 10] }),
  mongosh(`db.runCommand({ collMod: 've',
  validator: { $jsonSchema: { bsonType: 'object',
    required: ['khachId', 'suatId', 'ghe',
               'tong', 'trangThai', 'taoLuc'],
    properties: {
      khachId: { bsonType: 'string' },
      suatId:  { bsonType: 'string' },
      ghe: { bsonType: 'array', minItems: 1,
             maxItems: 8, uniqueItems: true },
      tong: { bsonType: 'decimal',
              minimum: NumberDecimal('0') },
      trangThai: { enum: ['DA_THANH_TOAN','HUY'] },
      taoLuc: { bsonType: 'date' },
} } }, validationLevel: 'strict' });`, { sm: true, hl: [4, 9, 10, 13] }),
  '✗ Naive — 0.90/1.50 (3 probes slipped through)',
  '✓ Solution — 1.50/1.50 (every rule enforced)'
)}
${box('Checklist rule', 'A validator is only as strong as the rules you write: map every requirement 1-to-1. Existing tickets already match, so ' + c('collMod') + ' with ' + c("validationLevel: 'strict'") + ' and ' + c("validationAction: 'error'") + ' is safe.', 'xanh')}`,
  },

  {
    t: 'Q2a & Q2b — $all filter & Vietnam timezone trap',
    body: `
${tzSvg()}
${two(
  cot(
    mongosh(`function q2b(db) {
  const hn = db.rap.distinct('_id',
    { thanhPho: 'Hà Nội' });
  return db.suat.find({ rapId: { $in: hn }, batDau: {
    $gte: ISODate('2026-12-05T00:00:00+07:00'),
    $lt:  ISODate('2026-12-06T00:00:00+07:00'),
  } }, { _id: 1 }).sort({ _id: 1 })
    .toArray().map((s) => s._id);
}`, { sm: true, hl: [5, 6] }),
    box('Q2a — array $all + tie-break', c('theLoai: { $all: [...] }') + ', ' + c('diemImdb >= 7') + ' · sort ' + c('{ diemImdb: -1, _id: 1 }'), 'lam')
  ),
  cot(
    term(`pe11> load("/demo/pe11/bai-lam-ngay-tho/q2.js");
pe11> q2b(db)
[ 'S0003' ]
pe11> load("/demo/pe11/loi-giai/q2.js");
pe11> q2b(db)
[ 'S0002', 'S0081' ]`, { sm: true, hl: [3, 6] }),
    box('Write explicit +07:00 offsets', c('ISODate("2026-12-05")') + ' is midnight <b>UTC</b> (= 07:00 in Hà Nội). Passing ' + c('+07:00') + ' makes the range exact and self-documenting.', 'xanh')
  )
)}`,
  },

  {
    t: 'Q2c — Keyset pagination & the tie-group trap',
    body: `
${tieSvg()}
${two(
  mongosh(`function q2c(db, sau) {
  const loc = { khachId: 'K0042' };
  if (sau) {
    loc.$or = [
      { taoLuc: { $lt: sau.taoLuc } },
      { taoLuc: sau.taoLuc,
        _id: { $lt: sau._id } }
    ];
  }
  return db.ve.find(loc, { taoLuc: 1, suatId: 1 })
    .sort({ taoLuc: -1, _id: -1 })
    .limit(5).toArray();
}`, { sm: true, hl: [4, 5, 6, 7] }),
  cot(
    term(`pe11> [q2c(db, null).length,
...    db.ve.countDocuments({ khachId: "K0042" })]
[ 5, 35 ]
pe11> db.ve.aggregate([ /* group K0042 taoLuc */ ])
[ { _id: ISODate('2026-11-03T05:00:00.000Z'), n: 6 } ]
// Naive taoLuc < last walk returned: 30 (5 lost!)`, { sm: true, hl: [3, 5, 6] }),
    box('Cursor = full sort key', 'Always include the unique tie-breaker ' + c('_id') + '. Index ' + c('{ khachId: 1, taoLuc: -1, _id: -1 }') + ' turns every page into an index range scan.', 'lam')
  )
)}`,
  },

  {
    t: 'Q3 (1.5 pts) — Compound index & the ESR rule',
    body: `
${esrSvg()}
${vsd(
  mongosh(`db.suat.createIndex({ phimId: 1, batDau: 1 });`, { sm: true }) +
  term(`kế hoạch: FETCH ← IXSCAN
nReturned 4 · keys 9 · docs 9 · index mới 1`, { sm: true, hl: [2], title: 'explain("executionStats")' }),
  mongosh(`db.suat.createIndex(
  { phimId: 1, rapId: 1, batDau: 1 },
  { name: 'lich_chieu' });`, { sm: true, hl: [2] }) +
  term(`kế hoạch: FETCH ← IXSCAN
nReturned 4 · keys 4 · docs 4 · index mới 1`, { sm: true, hl: [2], title: 'explain("executionStats")' }),
  '✗ Naive — 1.00/1.50 (missing rapId in prefix)',
  '✓ ESR solution — 1.50/1.50 (exact 4 = 4 = 4)'
)}
${box('Self-check rule for indexes', 'Query: ' + c('find({ phimId, rapId, batDau: { $gte: T } }).sort({ batDau: 1 })') + '. Put <b>both Equality fields</b> first, then the Sort/Range field. At most <b>2 new indexes</b> — spraying indexes scores 0.', 'xanh')}`,
  },

  {
    t: 'Q4a (1.0 pt) — Monthly revenue per cinema (VN time)',
    body: `
${mongosh(`function q4a(db) { return db.ve.aggregate([
  { $match: { trangThai: 'DA_THANH_TOAN' } },
  { $lookup: { from: 'suat', localField: 'suatId', foreignField: '_id', as: 's',
               pipeline: [{ $project: { batDau: 1 } }] } },
  { $set: { s: { $first: '$s' } } },
  { $group: { _id: { rap: '$rapId', thang: { $dateToString: {
        date: '$s.batDau', format: '%Y-%m', timezone: 'Asia/Ho_Chi_Minh' } } },
      doanhThu: { $sum: '$tong' }, soVe: { $sum: 1 } } },
  { $project: { _id: 0, rap: '$_id.rap', thang: '$_id.thang', doanhThu: 1, soVe: 1 } },
  { $sort: { rap: 1, thang: 1 } },
]).toArray(); }`, { sm: true, hl: [4, 7] })}
${two(
  term(`{
  ngayTho: [ 'R1 2026-11: 40540000 (173 vé)',
             'R1 2026-12: 46415000 (217 vé)' ],
  dung:    [ 'R1 2026-11: 39690000 (169 vé)',
             'R1 2026-12: 47265000 (221 vé)' ],
  soDong:  [ 13, 12 ]
}`, { sm: true, title: 'naive (UTC) vs solution (Asia/Ho_Chi_Minh)', hl: [2, 4, 6] }),
  box('Late-night month boundary', 'Without ' + c('timezone') + ', the 00:30 Dec 1 show falls into Nov 30 UTC — shifting <b>4 tickets (850,000 đ)</b> to the wrong month and creating a phantom ' + c('2026-10') + ' row (13 vs 12). ' + c('$sum') + ' on Decimal128 stays exact.', 'do2'),
  'r64'
)}`,
  },

  {
    t: 'Q4b (1.0 pt) — Top 5 films by seats sold',
    body: `
${flow([
  { t: '$match', s: 'DA_THANH_TOAN', mau: '#336791' },
  { t: '$group', s: 'sum $size: "$ghe"', mau: '#e08a1e' },
  { t: '$sort + $limit 5', s: 'shrink to 5 first', mau: '#2f7d4f' },
  { t: '$lookup phim', s: 'join only 5 rows', mau: '#b85a2b' },
], { h: 120, fs: 21 })}
${mongosh(`function q4b(db) {
  return db.ve.aggregate([
    { $match: { trangThai: 'DA_THANH_TOAN' } },
    { $group: { _id: '$phimId', soGhe: { $sum: { $size: '$ghe' } } } },
    { $sort: { soGhe: -1, _id: 1 } },
    { $limit: 5 },
    { $lookup: { from: 'phim', localField: '_id', foreignField: '_id', as: 'p' } },
    { $project: { _id: 0, phimId: '$_id', ten: { $first: '$p.ten' }, soGhe: 1 } },
  ]).toArray();
}`, { sm: true, hl: [4, 5, 6] })}
${two(
  box('Extended reference pays off', c('phimId') + ' is already on ' + c('ve') + '. Grouping and taking ' + c('$limit: 5') + ' <b>before</b> ' + c('$lookup') + ' means only 5 joins instead of thousands.', 'xanh'),
  box('Deterministic tie-break', 'Always sort by ' + c('{ soGhe: -1, _id: 1 }') + ' so films with equal seat counts return in the exact order expected by the MD5 grader.', 'lam')
)}`,
  },

  {
    t: 'Q5 (2.0 pts) — Why check-then-act oversells',
    body: `
${raceSvg()}
${two(
  mongosh(`// Naive: check and write are TWO steps
function datGhe(db, suatId, dsGhe, khachId) {
  const s = db.suat.findOne({ _id: suatId });
  const gs = s.ghe.filter((g) => dsGhe.includes(g.ma));
  if (gs.length !== dsGhe.length ||
      gs.some((g) => g.trangThai !== 'TRONG'))
    return { ok: false, lyDo: 'GHE_DA_DAT' };
  db.suat.updateOne({ _id: suatId }, { $set: … });
  db.ve.insertOne({ … });
}`, { sm: true, hl: [3, 8] }),
  cot(
    term(`  ✔ đặt G1+G2 (VIP): ghế DAT…           0.50/0.50
  ✔ G3+G2 (G2 đã bán): từ chối…         0.50/0.50
  tiến trình 1,4,2,3: đặt được 17, 17, 17, 19
  4 tiến trình × 40 suất: 70 vé ·
    33 ghế bán cho hơn một vé · 0 ghế lệch
  ✘ bắn đồng thời: không ghế nào…       0.00/1.00`, { sm: true, title: 'naive Q5 under 4-process race', hl: [4, 5, 6] }),
    box('Sequential tests hide races', 'Both single-user tests pass (1.0/2.0). Under 4 concurrent buyers, <b>33 seats</b> are sold to two tickets.', 'do2')
  )
)}`,
  },

  {
    t: 'Q5 solution — Atomic findOneAndUpdate + transaction',
    body: `
${mongosh(`function datGhe(db, suatId, dsGhe, khachId) {
  const s = db.getMongo().startSession(); let kq;
  try { s.withTransaction(() => {
    const sd = s.getDatabase(db.getName());
    const doc = sd.suat.findOneAndUpdate(
      { _id: suatId, ghe: { $all: dsGhe.map((m) => ({ $elemMatch: { ma: m, trangThai: 'TRONG' } })) } },
      { $set: { 'ghe.$[g].trangThai': 'DAT', 'ghe.$[g].datBoi': khachId } },
      { arrayFilters: [{ 'g.ma': { $in: dsGhe } }], projection: { rapId:1, phimId:1, giaVe:1, ghe:1 } });
    if (!doc) { kq = { ok: false, lyDo: 'GHE_DA_DAT' }; return; }
    // … sum Decimal128 tong (giaVe + 20,000 per VIP seat)
    const r = sd.ve.insertOne({ khachId, suatId, rapId: doc.rapId, ghe: dsGhe, tong, /* … */ });
    kq = { ok: true, veId: r.insertedId };
  }); return kq; } finally { s.endSession(); }
}`, { sm: true, hl: [3, 6, 7] })}
${two(
  box('1 · Check + mark in ONE command', c('$all') + ' of ' + c('$elemMatch') + ' checks ' + c('trangThai: "TRONG"') + ' on <b>every</b> seat and locks them atomically — two buyers can never both win.', 'xanh'),
  box('2 · Transaction keeps seat & ticket in sync', c('s.withTransaction()') + ' rolls back seat updates if ticket insert fails, and <b>auto-retries</b> transient write conflicts caused by concurrent buyers.', 'lam')
)}`,
  },

  {
    t: 'Q6 (1.0 pt) — Computed pattern & the 10/10 grader run',
    body: `
${vsd(
  mongosh(`db.suat.updateMany({}, [
  { $set: { soGheTrong: { $size: '$ghe' } } }
]);`, { sm: true }) + `<p style="font-size:18px;margin:6px 0 0">Counts <b>all 80 seats</b> → <b>594/600 wrong</b> (6 empty shows matched by luck).</p>`,
  mongosh(`db.suat.updateMany({}, [{ $set: { soGheTrong: {
  $size: { $filter: { input: '$ghe',
    cond: { $eq: ['$$this.trangThai', 'TRONG'] }
  } } } } }]);`, { sm: true, hl: [2, 3] }),
  '✗ Naive — 0.00/1.00',
  '✓ Server-side pipeline update — 1.00/1.00'
)}
${two(
  term(`$ ./pe11/cham.sh pe11/loi-giai
  kế hoạch: FETCH ← IXSCAN · nReturned 4 · keys 4 · docs 4
  tiến trình 4: đặt được 19 · tiến trình 3: đặt được 21
  4 tiến trình × 40 suất: 40 vé · 0 ghế bán cho hơn một vé · 0 ghế lệch
  ✔ bắn đồng thời: không ghế nào bán hai lần       1.00/1.00
  ✔ mọi suất có soGheTrong đúng                    1.00/1.00
TỔNG: 10.00/10 — ĐẠT`, { sm: true, hl: [4, 7] }),
  box('Why computed pattern?', 'Storing ' + c('soGheTrong') + ' avoids scanning an 80-seat array on every showtime listing read. Pipeline updates (' + c('[...]') + ') run completely on the server — no shell loop.', 'xanh'),
  'r64'
)}`,
  },

  {
    t: 'On the job & key terms',
    body: `
${box('On the job — client QA acceptance suites', 'In outsourcing projects, QA writes acceptance scripts just like ' + c('cham.sh') + ': fixed seed data, exact return contracts, and a concurrency race on the money path. Teams that pass reliably do two things: <b>read the data first</b> (types, timezones, arrays) and <b>run a quick independent check</b> before handing in.', 'lam')}
${bang(['Term', 'Meaning in this exam & in production'], [
  ['PE (practical exam)', 'Timed exam graded automatically on what your code returns, not what it prints'],
  ['Deterministic data', 'Generated from a fixed seed — identical everywhere so graders store only MD5 fingerprints'],
  ['Late-night show', 'Showtime after midnight Vietnam time — stored on the previous calendar day in UTC'],
  ['Tie group', 'Documents sharing the same sort key — a single-field cursor skips part of the group'],
  ['Check-then-act', 'Reading a condition and writing in a separate step — causes overselling under concurrency'],
  ['Computed pattern', 'Storing a derived value (free seat count) on the document so reads skip recomputing it'],
], { co: 18, crit: true })}`,
  },

  {
    t: 'Defence questions (oral review)',
    body: `
${steps([
  '<b>Q5 transaction:</b> Does ' + c('findOneAndUpdate') + ' alone stop double-booking? What does the transaction add?',
  '<b>10-min seat hold:</b> Which fields and index do you add, and how do held seats expire?',
  '<b>Q4a at 10M tickets:</b> Keep ' + c('$lookup') + ', copy ' + c('batDau') + ' into ' + c('ve') + ', or ' + c('$merge') + ' monthly totals?',
  '<b>Fresh reload per Q:</b> Why does ' + c('cham.sh') + ' reload before each Q, and what does that teach?',
])}
${box('Short answers', `<ol style="font-size:18px;margin:4px 0 0;gap:4px">
  <li><b>Yes</b> for seats alone (single-doc update is atomic). The transaction binds seat state + ticket insert so a crash never leaves seats ${c('DAT')} with no ticket.</li>
  <li>Seat state ${c('GIU')} + ${c('giuDen')} + ${c('giuBoi')}; accept ${c('TRONG')} or expired ${c('giuDen')} lazily in the booking filter (a TTL index cannot remove an array element).</li>
  <li>Copy immutable ${c('batDau')} into ${c('ve')} (extended reference) + index ${c('{ trangThai, rapId, batDau }')}; use ${c('$merge')} incrementally for dashboards.</li>
  <li>Order-dependent tests hide bugs and cause false failures — every test must set up its own clean state.</li>
</ol>`, 'xanh')}`,
  },

  {
    t: 'Summary & next steps',
    giua: true,
    body: `
${steps([
  '<b>Read the data first:</b> dates are UTC, money is ' + c('Decimal128') + ', seats are embedded array elements.',
  '<b>Map schema rules 1-to-1:</b> ' + c('required') + ', ' + c('minItems/maxItems') + ', ' + c("bsonType: 'decimal'") + ', and ' + c('enum') + '.',
  '<b>Vietnam time boundaries:</b> always write ' + c('+07:00') + ' or ' + c('timezone: "Asia/Ho_Chi_Minh"') + '.',
  '<b>Keyset cursors:</b> include the full sort key and unique tie-breaker ' + c('(taoLuc, _id)') + '.',
  '<b>ESR &amp; server updates:</b> Equality → Sort → Range (' + c('keys = docs = nReturned') + '); use pipeline updates for computed fields.',
  '<b>Atomic check + write:</b> prove concurrency safety with racing processes, never just one happy path.',
])}
${two(
  box('Lessons & docs to review', '<b>2.5</b> Atomic updates & oversell (4-process race) · <b>4.3</b> Compound indexes & ESR · <b>6.1</b> Multi-doc transactions · MongoDB Docs: ' + c('$dateToString') + ', ' + c('$elemMatch') + '.', 'lam'),
  box('Your turn — timed PE practice', 'Run a real 180-minute timed attempt in ' + c('pe11/bai-lam/') + ' and grade it with ' + c('./pe11/cham.sh') + ' (pass mark <b>5.0 / 10</b>) — then continue to <b>Lesson 11.3</b>.', 'xanh')
)}`,
  },
]);
