/**
 * rds-02-2 — Redis · Chapter 2 · Lesson 2.2 "How expiration really works" (slide EN, kiểu FU, 29/11/2026).
 * Nguồn: ngu-canh/bai-web.html (Chapter 2 · Lesson 2.2). Mọi lệnh và output đều chép nguyên từ bài web.
 */
import { lamDeck, runRedis, bang, two, cot, box, cards, icards, iconSvg, vsd, c } from './_rds-chung.mjs';

export const deck = {
  key: 'rds-02-2',
  code: 'RDS 2.2',
  title: 'How expiration really works',
  sub: 'TTL · lazy & active expiry · replicas · HEXPIRE',
};

/* SVG 1: Ẩn dụ đời thường — hộp sữa trên kệ siêu thị (hết hạn lô-gíc vs lười vs chủ động). */
const milkAnalogy = () => `<svg viewBox="0 0 1110 280" width="1110" height="280" font-family="Arial">
  <defs><marker id="ar1" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#b85a2b"/></marker></defs>
  <g>
    <rect x="8" y="10" width="336" height="260" rx="14" fill="#fff7ef" stroke="#e08a1e" stroke-width="3"/>
    <text x="176" y="44" text-anchor="middle" font-size="21" font-weight="800" fill="#b85a2b">1. Printed expiry date</text>
    <rect x="136" y="68" width="80" height="92" rx="8" fill="#fff" stroke="#b85a2b" stroke-width="3"/>
    <path d="M136,86 L152,62 L200,62 L216,86" fill="#fbe9dc" stroke="#b85a2b" stroke-width="3"/>
    <rect x="148" y="102" width="56" height="26" rx="4" fill="#c0392b"/>
    <text x="176" y="120" text-anchor="middle" font-size="16" font-weight="800" fill="#fff">10:00</text>
    <text x="176" y="198" text-anchor="middle" font-size="19" font-weight="800" fill="#262626">Logical expiry</text>
    <text x="176" y="226" text-anchor="middle" font-size="16" fill="#555">Past 10:00 it is already invalid,</text>
    <text x="176" y="248" text-anchor="middle" font-size="16" fill="#555">yet still sits on the shelf</text>
  </g>
  <line x1="348" y1="140" x2="379" y2="140" stroke="#b85a2b" stroke-width="3.5" marker-end="url(#ar1)"/>
  <g>
    <rect x="387" y="10" width="336" height="260" rx="14" fill="#eef4fa" stroke="#336791" stroke-width="3"/>
    <text x="555" y="44" text-anchor="middle" font-size="21" font-weight="800" fill="#245077">2. Checkout scan</text>
    <circle cx="555" cy="114" r="44" fill="#fff" stroke="#336791" stroke-width="3"/>
    <line x1="534" y1="94" x2="576" y2="134" stroke="#c0392b" stroke-width="5" stroke-linecap="round"/>
    <line x1="576" y1="94" x2="534" y2="134" stroke="#c0392b" stroke-width="5" stroke-linecap="round"/>
    <text x="555" y="198" text-anchor="middle" font-size="19" font-weight="800" fill="#262626">Lazy expiry (on access)</text>
    <text x="555" y="226" text-anchor="middle" font-size="16" fill="#555">Cashier checks date at checkout,</text>
    <text x="555" y="248" text-anchor="middle" font-size="16" fill="#555">refuses sale and bins it</text>
  </g>
  <line x1="727" y1="140" x2="758" y2="140" stroke="#b85a2b" stroke-width="3.5" marker-end="url(#ar1)"/>
  <g>
    <rect x="766" y="10" width="336" height="260" rx="14" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="3"/>
    <text x="934" y="44" text-anchor="middle" font-size="21" font-weight="800" fill="#1f6b40">3. Clerk spot-check</text>
    <rect x="886" y="72" width="96" height="84" rx="10" fill="#fff" stroke="#2f7d4f" stroke-width="3"/>
    <circle cx="912" cy="98" r="7" fill="#2f7d4f"/><circle cx="934" cy="98" r="7" fill="#c0392b"/><circle cx="956" cy="98" r="7" fill="#2f7d4f"/>
    <circle cx="912" cy="128" r="7" fill="#c0392b"/><circle cx="934" cy="128" r="7" fill="#2f7d4f"/><circle cx="956" cy="128" r="7" fill="#2f7d4f"/>
    <text x="934" y="198" text-anchor="middle" font-size="19" font-weight="800" fill="#262626">Active expiry (10×/sec)</text>
    <text x="934" y="226" text-anchor="middle" font-size="16" fill="#555">Samples 20 random cartons,</text>
    <text x="934" y="248" text-anchor="middle" font-size="16" fill="#555">removes expired ones in batches</text>
  </g>
</svg>`;

/* SVG 2: Dòng thời gian hết hạn lô-gíc so với gỡ bỏ vật lý. */
const timelineExpiry = () => `<svg viewBox="0 0 1110 270" width="1110" height="270" font-family="Arial">
  <rect x="460" y="92" width="380" height="78" rx="10" fill="#fff3c4" stroke="#e08a1e" stroke-width="2" stroke-dasharray="7 5"/>
  <text x="650" y="115" text-anchor="middle" font-size="17" font-weight="800" fill="#9a4a12">Expired-but-present window</text>
  <line x1="60" y1="144" x2="460" y2="144" stroke="#2f7d4f" stroke-width="6"/>
  <line x1="460" y1="144" x2="840" y2="144" stroke="#e08a1e" stroke-width="6" stroke-dasharray="10 6"/>
  <line x1="840" y1="144" x2="1055" y2="144" stroke="#bfbfbf" stroke-width="6"/>
  <path d="M1050,134 L1070,144 L1050,154 z" fill="#bfbfbf"/>

  <circle cx="110" cy="144" r="14" fill="#fff" stroke="#2f7d4f" stroke-width="5"/>
  <text x="110" y="38" text-anchor="middle" font-size="19" font-weight="800" fill="#1f6b40" font-family="Menlo,monospace">SET k v EX 60</text>
  <text x="110" y="65" text-anchor="middle" font-size="18" font-weight="700" fill="#555">t = 0 s</text>
  <text x="110" y="204" text-anchor="middle" font-size="18" font-weight="700" fill="#262626">Alive in RAM</text>
  <text x="110" y="232" text-anchor="middle" font-size="17" fill="#1f6b40" font-family="Menlo,monospace">GET k → "v"</text>

  <circle cx="460" cy="144" r="14" fill="#fff" stroke="#c0392b" stroke-width="5"/>
  <text x="460" y="38" text-anchor="middle" font-size="21" font-weight="800" fill="#c0392b">Logical expiry</text>
  <text x="460" y="65" text-anchor="middle" font-size="18" font-weight="700" fill="#555">t = 60 s</text>
  <text x="460" y="204" text-anchor="middle" font-size="17" font-weight="700" fill="#1f6b40" font-family="Menlo,monospace">GET k → (nil)</text>
  <text x="460" y="232" text-anchor="middle" font-size="18" font-weight="700" fill="#c0392b">Still in RAM &amp; DBSIZE</text>

  <circle cx="840" cy="144" r="14" fill="#fff" stroke="#336791" stroke-width="5"/>
  <text x="840" y="38" text-anchor="middle" font-size="21" font-weight="800" fill="#336791">Physical removal</text>
  <text x="840" y="65" text-anchor="middle" font-size="18" font-weight="700" fill="#555">t = 60 s + Δ (unpredictable)</text>
  <text x="840" y="204" text-anchor="middle" font-size="18" font-weight="700" fill="#262626">Lazy read or active sweep</text>
  <text x="840" y="232" text-anchor="middle" font-size="18" font-weight="700" fill="#336791">RAM &amp; DBSIZE finally drop</text>
</svg>`;

/* SVG 3: Vòng lặp lấy mẫu hết hạn chủ động (10 lần/giây, 20 khoá, > 25% lặp lại). */
const activeLoop = () => `<svg viewBox="0 0 1110 335" width="1110" height="335" font-family="Arial">
  <defs>
    <marker id="arO" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#b85a2b"/></marker>
    <marker id="arG" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#2f7d4f"/></marker>
  </defs>
  <rect x="8" y="20" width="202" height="94" rx="12" fill="#eef4fa" stroke="#336791" stroke-width="3"/>
  <text x="109" y="58" text-anchor="middle" font-size="20" font-weight="800" fill="#245077">10× per second</text>
  <text x="109" y="88" text-anchor="middle" font-size="16" fill="#555">every 100 ms tick</text>

  <line x1="210" y1="67" x2="246" y2="67" stroke="#b85a2b" stroke-width="3.5" marker-end="url(#arO)"/>

  <rect x="252" y="20" width="248" height="94" rx="12" fill="#fff7ef" stroke="#e08a1e" stroke-width="3"/>
  <text x="376" y="58" text-anchor="middle" font-size="20" font-weight="800" fill="#b85a2b">Sample 20 keys</text>
  <text x="376" y="88" text-anchor="middle" font-size="16" fill="#555">random from expires dict</text>

  <line x1="500" y1="67" x2="536" y2="67" stroke="#b85a2b" stroke-width="3.5" marker-end="url(#arO)"/>

  <rect x="542" y="20" width="244" height="94" rx="12" fill="#fdf0ee" stroke="#c0392b" stroke-width="3"/>
  <text x="664" y="58" text-anchor="middle" font-size="20" font-weight="800" fill="#a52a1d">Delete expired</text>
  <text x="664" y="88" text-anchor="middle" font-size="16" fill="#555">among those 20 keys</text>

  <line x1="786" y1="67" x2="822" y2="67" stroke="#b85a2b" stroke-width="3.5" marker-end="url(#arO)"/>

  <rect x="828" y="20" width="274" height="94" rx="12" fill="#fff3c4" stroke="#b85a2b" stroke-width="3"/>
  <text x="965" y="58" text-anchor="middle" font-size="20" font-weight="800" fill="#9a4a12">&gt; 25% expired?</text>
  <text x="965" y="88" text-anchor="middle" font-size="16" fill="#555">(more than 5 of 20)</text>

  <path d="M895,114 L895,186 L376,186 L376,120" fill="none" stroke="#b85a2b" stroke-width="3.5" marker-end="url(#arO)"/>
  <rect x="444" y="162" width="388" height="46" rx="23" fill="#fff7ef" stroke="#e08a1e" stroke-width="2.5"/>
  <text x="638" y="191" text-anchor="middle" font-size="17" font-weight="800" fill="#b85a2b">YES (under CPU cap) → repeat now</text>

  <line x1="1015" y1="114" x2="1015" y2="238" stroke="#2f7d4f" stroke-width="3.5" marker-end="url(#arG)"/>
  <rect x="820" y="246" width="282" height="76" rx="12" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="3"/>
  <text x="961" y="278" text-anchor="middle" font-size="18" font-weight="800" fill="#1f6b40">NO or CPU cap hit</text>
  <text x="961" y="305" text-anchor="middle" font-size="16" fill="#555">Yield to client commands</text>

  <rect x="8" y="246" width="778" height="76" rx="12" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <text x="397" y="278" text-anchor="middle" font-size="18" font-weight="800" fill="#245077">Result: statistically ≤ ~25% of keys in expires are expired-but-present</text>
  <text x="397" y="305" text-anchor="middle" font-size="16" fill="#555">Not a hard bound or deadline — CPU cap keeps the single thread responsive</text>
</svg>`;

/* SVG 4: Biểu đồ số liệu thật từ thí nghiệm 200.000 khoá hết hạn ở giây thứ 5. */
const massExpiryChart = () => {
  const pts = [
    [0, 200000, 0],
    [1, 183441, 16559],
    [2, 141208, 58792],
    [3, 96117, 103883],
    [5, 21440, 178560],
    [8, 0, 200000],
  ];
  const xOf = (t) => 150 + t * 108;
  const yOf = (v) => 250 - v * 0.00095;
  const expLine = pts.map(([t, , e]) => `${xOf(t)},${yOf(e).toFixed(1)}`).join(' ');
  const bars = pts.map(([t, k]) => {
    const x = xOf(t), y = yOf(k), h = 250 - y;
    const lbl = k.toLocaleString('en-US');
    const inside = h >= 60;
    const ly = inside ? y + 42 : y - 10;
    const lfill = inside ? '#4a2000' : '#9a4a12';
    return `<rect x="${x - 38}" y="${y.toFixed(1)}" width="76" height="${Math.max(h, 2).toFixed(1)}" rx="5" fill="#e08a1e" opacity=".76"/>` +
      `<text x="${x}" y="${ly.toFixed(1)}" text-anchor="middle" font-size="16" font-weight="800" fill="${lfill}">${lbl}</text>` +
      `<text x="${x}" y="276" text-anchor="middle" font-size="17" font-weight="700" fill="#404040">${t}s</text>`;
  }).join('');
  const dots = pts.map(([t, , e]) => `<circle cx="${xOf(t)}" cy="${yOf(e).toFixed(1)}" r="6" fill="#2f7d4f" stroke="#fff" stroke-width="2"/>`).join('');
  return `<svg viewBox="0 0 1110 305" width="1110" height="305" font-family="Arial">
    <line x1="95" y1="60" x2="1065" y2="60" stroke="#e5e5e5" stroke-width="1.5"/>
    <line x1="95" y1="155" x2="1065" y2="155" stroke="#e5e5e5" stroke-width="1.5"/>
    <line x1="95" y1="250" x2="1065" y2="250" stroke="#404040" stroke-width="2.5"/>
    <line x1="95" y1="50" x2="95" y2="250" stroke="#404040" stroke-width="2.5"/>
    <text x="84" y="66" text-anchor="end" font-size="16" fill="#555">200k</text>
    <text x="84" y="161" text-anchor="end" font-size="16" fill="#555">100k</text>
    <text x="84" y="255" text-anchor="end" font-size="16" fill="#555">0</text>
    <rect x="440" y="12" width="22" height="16" rx="3" fill="#e08a1e" opacity=".85"/>
    <text x="470" y="26" font-size="17" font-weight="700" fill="#9a4a12">DBSIZE (remaining keys)</text>
    <line x1="720" y1="20" x2="752" y2="20" stroke="#2f7d4f" stroke-width="4"/>
    <circle cx="736" cy="20" r="5" fill="#2f7d4f"/>
    <text x="762" y="26" font-size="17" font-weight="700" fill="#1f6b40">expired_keys (cumulative)</text>
    ${bars}
    <polyline points="${expLine}" fill="none" stroke="#2f7d4f" stroke-width="4"/>
    ${dots}
    <text x="580" y="300" text-anchor="middle" font-size="16" fill="#666">Seconds elapsed after all 200,000 keys reached EX 5</text>
  </svg>`;
};

/* SVG 5: Primary gửi DEL tường minh sang Replica; Replica không tự xoá khoá. */
const replicaFlow = () => `<svg viewBox="0 0 1110 198" width="1110" height="198" font-family="Arial">
  <defs><marker id="arR" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#b85a2b"/></marker></defs>
  <rect x="8" y="10" width="388" height="178" rx="14" fill="#eef4fa" stroke="#336791" stroke-width="3"/>
  <text x="202" y="46" text-anchor="middle" font-size="22" font-weight="800" fill="#245077">Primary (:6379)</text>
  <text x="202" y="84" text-anchor="middle" font-size="18" fill="#333">Runs lazy &amp; active expiration</text>
  <text x="202" y="118" text-anchor="middle" font-size="18" fill="#333">Physically deletes expired key</text>
  <text x="202" y="156" text-anchor="middle" font-size="18" font-weight="800" fill="#1f6b40">Streams explicit DEL to replica</text>

  <line x1="402" y1="99" x2="588" y2="99" stroke="#b85a2b" stroke-width="4" marker-end="url(#arR)"/>
  <rect x="434" y="54" width="122" height="34" rx="8" fill="#fff7ef" stroke="#e08a1e" stroke-width="2"/>
  <text x="495" y="77" text-anchor="middle" font-size="17" font-weight="800" fill="#b85a2b" font-family="Menlo,monospace">DEL t:5</text>
  <text x="495" y="128" text-anchor="middle" font-size="16" fill="#555">only way replica</text>
  <text x="495" y="150" text-anchor="middle" font-size="16" fill="#555">deletes an expired key</text>

  <rect x="596" y="10" width="506" height="178" rx="14" fill="#fff7ef" stroke="#e08a1e" stroke-width="3"/>
  <text x="849" y="46" text-anchor="middle" font-size="22" font-weight="800" fill="#b85a2b">Replica (:6380)</text>
  <text x="849" y="84" text-anchor="middle" font-size="18" fill="#333">Never expires keys on its own (expired_keys:0)</text>
  <text x="849" y="118" text-anchor="middle" font-size="18" fill="#1f6b40" font-weight="700">GET t:5 checks TTL → returns (nil) correctly</text>
  <text x="849" y="156" text-anchor="middle" font-size="18" font-weight="800" fill="#c0392b">Key stays counted in DBSIZE until DEL arrives</text>
</svg>`;

/* SVG 6: Trước 7.4 (mỗi món một khoá) so với Redis 7.4+ (HEXPIRE theo trường trên 1 hash). */
const hashFieldTtl = () => `<svg viewBox="0 0 1110 264" width="1110" height="264" font-family="Arial">
  <defs><marker id="arH" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#2f7d4f"/></marker></defs>
  <rect x="8" y="8" width="512" height="248" rx="14" fill="#fdf0ee" stroke="#c0392b" stroke-width="3"/>
  <text x="264" y="42" text-anchor="middle" font-size="21" font-weight="800" fill="#a52a1d">Before 7.4: one key per item</text>
  <rect x="30" y="60" width="468" height="44" rx="8" fill="#fff" stroke="#e3a59c" stroke-width="2"/>
  <text x="46" y="88" font-size="17" fill="#333" font-family="Menlo,monospace">cart:1042:item:1 → "2"</text>
  <rect x="382" y="68" width="104" height="28" rx="6" fill="#fff3c4" stroke="#e08a1e" stroke-width="1.5"/>
  <text x="434" y="88" text-anchor="middle" font-size="16" font-weight="700" fill="#9a4a12">TTL 30s</text>

  <rect x="30" y="114" width="468" height="44" rx="8" fill="#fff" stroke="#e3a59c" stroke-width="2"/>
  <text x="46" y="142" font-size="17" fill="#333" font-family="Menlo,monospace">cart:1042:item:2 → "1"</text>
  <rect x="382" y="122" width="104" height="28" rx="6" fill="#f3f0ea" stroke="#bfbfbf" stroke-width="1.5"/>
  <text x="434" y="142" text-anchor="middle" font-size="16" fill="#555">no TTL</text>

  <rect x="30" y="168" width="468" height="44" rx="8" fill="#fff" stroke="#e3a59c" stroke-width="2"/>
  <text x="46" y="196" font-size="17" fill="#333" font-family="Menlo,monospace">cart:1042:item:3 → "5"</text>
  <rect x="382" y="176" width="104" height="28" rx="6" fill="#f3f0ea" stroke="#bfbfbf" stroke-width="1.5"/>
  <text x="434" y="196" text-anchor="middle" font-size="16" fill="#555">no TTL</text>

  <text x="264" y="242" text-anchor="middle" font-size="16" font-weight="700" fill="#a52a1d">Per-key overhead (Lesson 2.1) multiplied by every item</text>

  <line x1="528" y1="132" x2="578" y2="132" stroke="#2f7d4f" stroke-width="4" marker-end="url(#arH)"/>

  <rect x="590" y="8" width="512" height="248" rx="14" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="3"/>
  <text x="846" y="42" text-anchor="middle" font-size="21" font-weight="800" fill="#1f6b40">Redis 7.4+: one hash, per-field TTL</text>
  <rect x="612" y="58" width="468" height="156" rx="10" fill="#fff" stroke="#2f7d4f" stroke-width="2.5"/>
  <rect x="612" y="58" width="468" height="38" rx="8" fill="#2f7d4f"/>
  <text x="846" y="83" text-anchor="middle" font-size="17" font-weight="800" fill="#fff" font-family="Menlo,monospace">cart:1042  (encoding: listpackex)</text>

  <text x="632" y="124" font-size="17" fill="#333" font-family="Menlo,monospace">item:1 → 2</text>
  <rect x="944" y="104" width="118" height="28" rx="6" fill="#fff3c4" stroke="#e08a1e" stroke-width="1.5"/>
  <text x="1003" y="124" text-anchor="middle" font-size="16" font-weight="700" fill="#9a4a12">HTTL 29s</text>

  <text x="632" y="160" font-size="17" fill="#333" font-family="Menlo,monospace">item:2 → 1</text>
  <rect x="944" y="140" width="118" height="28" rx="6" fill="#f3f0ea" stroke="#bfbfbf" stroke-width="1.5"/>
  <text x="1003" y="160" text-anchor="middle" font-size="16" fill="#555">HTTL −1</text>

  <text x="632" y="196" font-size="17" fill="#333" font-family="Menlo,monospace">item:3 → 5</text>
  <rect x="944" y="176" width="118" height="28" rx="6" fill="#f3f0ea" stroke="#bfbfbf" stroke-width="1.5"/>
  <text x="1003" y="196" text-anchor="middle" font-size="16" fill="#555">HTTL −1</text>

  <text x="846" y="242" text-anchor="middle" font-size="16" font-weight="700" fill="#1f6b40">1 key header · hash deleted automatically when empty</text>
</svg>`;

/* SVG 7: Biểu đồ phân kỳ keys vs expires trong INFO keyspace khi rò rỉ phiên đăng nhập. */
const leakDivergence = () => `<svg viewBox="0 0 1110 222" width="1110" height="222" font-family="Arial">
  <polygon points="100,158 940,30 940,154 100,158" fill="#fdf0ee"/>
  <line x1="100" y1="186" x2="1040" y2="186" stroke="#404040" stroke-width="2.5"/>
  <line x1="100" y1="18" x2="100" y2="186" stroke="#404040" stroke-width="2.5"/>
  <text x="118" y="36" font-size="18" font-weight="800" fill="#245077">INFO keyspace — diagnostic signal over weeks</text>
  <line x1="100" y1="158" x2="940" y2="30" stroke="#c0392b" stroke-width="4.5"/>
  <line x1="100" y1="158" x2="940" y2="154" stroke="#2f7d4f" stroke-width="4.5"/>
  <circle cx="940" cy="30" r="6" fill="#c0392b"/>
  <circle cx="940" cy="154" r="6" fill="#2f7d4f"/>
  <text x="954" y="36" font-size="19" font-weight="800" fill="#c0392b">keys</text>
  <text x="954" y="160" font-size="19" font-weight="800" fill="#1f6b40">expires</text>
  <text x="735" y="114" text-anchor="middle" font-size="18" font-weight="800" fill="#a52a1d">Growing gap = leaked sessions</text>
  <text x="735" y="138" text-anchor="middle" font-size="16" fill="#555">graph keys vs expires to spot it early</text>
  <text x="570" y="212" text-anchor="middle" font-size="16" fill="#666">time (days → weeks) →</text>
  <text x="48" y="104" text-anchor="middle" font-size="16" fill="#666" transform="rotate(-90 48 104)">count</text>
</svg>`;

/* Icon nét mảnh dùng cho thẻ icards. */
const icoEye = iconSvg('<path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7-10-7-10-7z"/><circle cx="12" cy="12" r="3"/>', '#336791');
const icoClock = iconSvg('<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>', '#e08a1e');
const icoPie = iconSvg('<path d="M20 12a8 8 0 1 1-8-8v8z"/><path d="M14.5 9.5V2.5a7 7 0 0 1 7 7z"/>', '#2f7d4f');
const icoGauge = iconSvg('<path d="M4 17a8 8 0 1 1 16 0"/><path d="M12 13l4-4"/><circle cx="12" cy="13" r="1.5"/>', '#c0392b');

export const slides = lamDeck({ chuong: 'Chapter 2 — Keys, TTL and expiration', bai: '2.2' }, [
  {
    cover: true,
    t: 'How expiration<br>really works',
    sub: 'Logical vs physical expiry · lazy &amp; active cleanup ·<br>replicas · per-field hash TTL',
  },

  {
    t: 'What you will get from this lesson',
    to: true,
    giua: true,
    body: `
<ul>
<li>The <b>six ways to set a TTL</b> — relative, absolute, and ${c('PERSIST')}</li>
<li><b>Conditional ${c('EXPIRE')}</b> flags in Redis 7.0+ (${c('NX')}, ${c('XX')}, ${c('GT')}, ${c('LT')})</li>
<li><b>Writes that silently wipe TTL</b> — and the #1 Redis memory leak</li>
<li><b>Lazy &amp; active expiration</b> — why ${c('DBSIZE')} lags a mass expiry</li>
<li><b>Replica rules</b> &amp; Redis 7.4 <b>per-field hash TTL</b> (${c('HEXPIRE')})</li>
</ul>
${box('Core mental model', `A key with ${c('EX 60')} does <b>not</b> vanish at second 60. It becomes <b>logically expired</b> at 60 s and is <b>physically removed</b> at a later, unpredictable moment.`, 'lam')}`,
  },

  {
    t: 'Everyday example first: milk on a store shelf',
    body: `
${milkAnalogy()}
<p style="font-size:23px;margin:0">An expiry date does not make a carton evaporate at 10:00. Either a <b>customer</b> brings it to checkout (lazy) or a <b>clerk</b> spot-checks the shelf periodically (active).</p>
${two(
  box('What your app sees', 'Never a stale read — any read past the TTL gets <b>absent</b> immediately.', 'xanh'),
  box('What monitoring sees', 'Keys and memory stay visible briefly until lazy or active removal runs.', ''),
)}`,
  },

  {
    t: 'Logical expiry vs physical removal',
    body: `
${timelineExpiry()}
<p style="font-size:23px;margin:0">Redis separates <b>when a key stops being valid</b> from <b>when its memory is freed</b>. The gap is invisible in tiny tests — and crucial in production.</p>
${two(
  box('Why it stays invisible at first', `Running ${c('GET k')} right after expiry triggers lazy deletion on the spot, hiding the delay.`, 'lam'),
  box('When it suddenly matters', `Counting ${c('DBSIZE')}, graphing ${c('used_memory')}, or comparing a primary against its replica.`, 'do2'),
)}`,
  },

  {
    t: 'The six ways to set and inspect a TTL',
    body: `
${runRedis(`redis-cli SET s:1 v EX 60                # seconds
redis-cli SET s:2 v PX 60000             # milliseconds
redis-cli SET s:3 v EXAT 1787000000      # absolute unix time, seconds
redis-cli EXPIRE s:4 60                  # on an existing key
redis-cli PEXPIREAT s:5 1787000000000    # absolute, milliseconds
redis-cli SET s:6 v KEEPTTL              # overwrite value, keep the existing TTL
redis-cli TTL s:1; redis-cli PTTL s:1; redis-cli EXPIRETIME s:1`, `(integer) 58
(integer) 57841
(integer) 1786998412`, { hl: [6, 7] })}
${two(
  box('Inspecting a TTL', `${c('TTL')} (s), ${c('PTTL')} (ms), ${c('EXPIRETIME')} (Unix time). Returns ${c('-1')} if no TTL, ${c('-2')} if missing.`, 'lam'),
  box('Removing a TTL explicitly', `${c('PERSIST key')} removes the TTL and makes a key immortal. Returns <b>1</b> if removed, <b>0</b> if there was none.`, 'xanh'),
)}`,
  },

  {
    t: 'Absolute vs relative & conditional EXPIRE (7.0+)',
    body: `
${bang(['Option / Command', 'Behaviour', 'When to use it'], [
  [`${c('EX')} / ${c('PX')}`, 'Relative countdown from now', 'Sliding window — restarts on every rewrite'],
  [`${c('EXAT')} / ${c('PEXPIREAT')}`, 'Pins an exact Unix timestamp', '"Expires at midnight" — no drift if rewritten'],
  [`${c('EXPIRE k s NX')}`, 'Set TTL only if key has <b>no</b> TTL', 'Add a default expiry without touching existing ones'],
  [`${c('EXPIRE k s XX')}`, 'Set TTL only if key <b>already has</b> one', 'Refresh only expiring keys; leave permanent keys alone'],
  [`${c('EXPIRE k s GT')}`, 'Set only if new TTL <b>&gt;</b> current TTL', `${c('EXPIRE k 3600 GT')} extends a session, never shortens`],
  [`${c('EXPIRE k s LT')}`, 'Set only if new TTL <b>&lt;</b> current TTL', 'Shorten an expiry without ever extending it'],
], { crit: true, co: 19 })}
${box('Why conditional flags matter (Redis 7.0+)', `Without ${c('GT')}/${c('NX')}/${c('XX')}/${c('LT')}, you had to run ${c('TTL')} then ${c('EXPIRE')} in two round trips (a race condition). Now Redis checks and updates atomically.`, 'xanh')}`,
  },

  {
    t: 'The commands that silently clear a TTL',
    body: `
${runRedis(`redis-cli SET k v EX 100; redis-cli TTL k
redis-cli SET k other;    redis-cli TTL k
redis-cli SET k v EX 100 >/dev/null; redis-cli GETSET k new; redis-cli TTL k
redis-cli SET k v EX 100 >/dev/null; redis-cli INCR counter >/dev/null
redis-cli SET k v EX 100 >/dev/null; redis-cli APPEND k "!" >/dev/null; redis-cli TTL k`, `(integer) 100
(integer) -1
"v"
(integer) -1
(integer) 100`, { hl: [2, 3, 5], hlOut: [2, 4] })}
${two(
  box('SET and GETSET wipe the TTL', `Plain ${c('SET')} (without ${c('KEEPTTL')}) and ${c('GETSET')} turn a 100&nbsp;s key into ${c('-1')} (immortal) with zero warning.`, 'do2'),
  box('APPEND keeps the TTL', `In-place edits like ${c('APPEND')} leave the 100&nbsp;s TTL untouched — only whole-key replacements clear it.`, 'xanh'),
)}`,
  },

  {
    t: 'Which writes clear TTL — and which keep it?',
    body: `
${bang(['Command', 'What Redis does', 'TTL result', 'Recommended habit'], [
  [c('SET k val'), 'Replaces key with new value', '<span class="do">Cleared (−1)</span>', `Pass ${c('KEEPTTL')} or re-specify ${c('EX')}`],
  [c('GETSET k val'), 'Replaces key, returns old', '<span class="do">Cleared (−1)</span>', `Use ${c('SET k val GET KEEPTTL')} / ${c('EX')}`],
  [c('RENAME a b'), 'Overwrites target key b', '<span class="do">b’s TTL replaced</span>', `Target inherits ${c('a')}’s TTL (or none)`],
  [`${c('INCR')} / ${c('APPEND')}`, 'Modifies string in place', '<span class="xanh">Preserved</span>', 'Safe on expiring counters &amp; strings'],
  [`${c('HSET')} / ${c('LPUSH')} / ${c('SADD')}`, 'Modifies collection in place', '<span class="xanh">Preserved</span>', 'Safe on expiring hashes, lists, sets'],
  [c('PERSIST k'), 'Explicitly drops TTL', '<span class="lam">Cleared (−1)</span>', 'Only intentional way to make immortal'],
], { crit: true, co: 19 })}
${box('Mental rule', 'Commands that conceptually <b>replace the whole key</b> clear the TTL. Commands that <b>modify the existing value in place</b> preserve it.', 'lam')}`,
  },

  {
    t: 'How Redis removes expired keys: four mechanisms',
    body: `
${icards([
  [icoEye, 'Lazy: on access', 'Every read checks the TTL first. Touch an expired key and Redis deletes it and replies as absent. Costs nothing when untouched — so unread keys can sit in RAM past TTL.'],
  [icoClock, 'Active: sampled 10×/sec', `Picks <b>20 random keys</b> from the ${c('expires')} dict and deletes expired ones. If <b>&gt; 25%</b> were expired, repeats immediately. Deliberately CPU-capped.`],
  [icoPie, 'Probabilistic bound (~25%)', 'Statistically, at most ~25% of keys with TTL are expired-but-present. Not a hard bound and not a deadline — a million keys clear over seconds.'],
  [icoGauge, 'Under memory pressure', `With ${c('maxmemory')} set and a ${c('volatile-*')} policy, TTL keys become eviction candidates — removed well <b>before</b> their TTL (Chapter 9).`],
], 2, { fs: 19 })}
${box('Why combine lazy + active?', 'Lazy alone leaks memory for never-read keys; active alone would either miss reads or stall the single thread scanning everything.', 'xanh')}`,
  },

  {
    t: 'Active expiration: the 10 Hz sampling loop',
    body: `
${activeLoop()}
${box('Single-thread protection by design', 'If Redis fired a timer per key or scanned the whole keyspace at once, a mass expiry would freeze every client. Probabilistic sampling with a CPU cap trades instant deletion for steady latency.', 'lam')}`,
  },

  {
    t: 'Watching 200,000 keys expire in real life',
    body: `
${runRedis(`# Write 200,000 keys that all expire at the same moment, then watch them go
for i in $(seq 1 200000); do echo "SET t:$i v EX 5"; done | redis-cli --pipe >/dev/null
sleep 5
for i in 0 1 2 3 5 8; do
  printf '%2ds  keys=%-8s expired=%s\\n' "$i" \\
    "$(redis-cli DBSIZE)" "$(redis-cli INFO stats | grep -oP 'expired_keys:\\K\\d+')"
  sleep 1
done`, ` 0s  keys=200000   expired=0
 1s  keys=183441   expired=16559
 2s  keys=141208   expired=58792
 3s  keys=96117    expired=103883
 5s  keys=21440    expired=178560
 8s  keys=0        expired=200000`, { hlOut: [1, 6] })}
${box('Eight seconds to clear 200,000 keys that all expired at second 5', 'Nothing is broken — active expiration is deliberately spreading the cleanup across ticks so the single thread stays responsive.', 'xanh')}`,
  },

  {
    t: 'Mass expiry visualized: why memory graphs lag',
    body: `
${massExpiryChart()}
${two(
  box('Normal operational behaviour', `${c('DBSIZE')} and ${c('used_memory')} lag reality after a mass expiry. A flat memory graph for a few seconds after a TTL wave is expected.`, 'xanh'),
  box('What this means for ops', 'Do not panic or page on-call when memory does not drop vertically at the exact second a batch TTL elapses.', 'lam'),
)}`,
  },

  {
    t: 'Replicas do not expire keys themselves',
    body: `
${replicaFlow()}
${two(
  cot(runRedis(`# On the replica, reading a logically expired key
redis-cli -p 6380 DBSIZE
redis-cli -p 6380 GET t:5
redis-cli -p 6380 DBSIZE
redis-cli -p 6380 INFO stats | grep expired_keys`, `(integer) 1284
(nil)
(integer) 1284
expired_keys:0`, { hlOut: [2, 3, 4] })),
  cot(
    box('Consistent reads by design', `The replica returns ${c('(nil)')} — right answer — but waits for the primary’s ${c('DEL')} so primary and replica never disagree.`, 'lam'),
    box('Not replication lag!', `A replica’s ${c('DBSIZE')} can legitimately exceed the primary’s for a while. Do <b>not</b> treat that gap as replication lag.`, 'do2'),
  ),
  'r64',
)}`,
  },

  {
    t: 'Per-field TTL on hashes (new in Redis 7.4)',
    body: `
${hashFieldTtl()}
${two(
  box('Return codes — same convention as TTL', `${c('-2')} = no such field · ${c('-1')} = field exists with no TTL · <b>positive integer</b> = seconds remaining.`, 'lam'),
  box('Empty hash disappears', 'If every field expires, the hash key itself is deleted like any other empty collection — usually what you want, occasionally a surprise.', ''),
)}`,
  },

  {
    t: 'Using HEXPIRE, HTTL and HPERSIST in practice',
    body: `
${runRedis(`redis-cli HSET cart:1042 item:1 2 item:2 1 item:3 5
redis-cli HEXPIRE cart:1042 30 FIELDS 1 item:1
redis-cli HTTL   cart:1042 FIELDS 3 item:1 item:2 item:3
redis-cli HPERSIST cart:1042 FIELDS 1 item:1`, `1) (integer) 1
1) (integer) 29
2) (integer) -1
3) (integer) -1
1) (integer) 1`, { hl: [2, 3], hlOut: [2, 3, 4] })}
${cards([
  ['7.4 command family', `${c('HEXPIRE')}, ${c('HPEXPIRE')}, ${c('HEXPIREAT')}, ${c('HTTL')}, ${c('HPERSIST')}, ${c('HGETEX')} — full TTL control per hash field.`],
  ['Encoding: listpackex', `${c('OBJECT ENCODING')} reports ${c('listpackex')} instead of ${c('listpack')}. Slightly more bytes per field, far less than one key each.`],
  ['On Redis 7.0–7.2', 'No per-field TTL: use separate keys per item, or a sorted set scored by expiry timestamp that your app sweeps itself.'],
], 3)}`,
  },

  {
    t: 'Production pitfall: the silent session leak',
    body: `
${vsd(
  `<p style="font-size:19px;margin:0">Load session → update ${c('lastSeen')} → write back:</p>
<p style="font-size:19px;margin:6px 0 0">${c("SET session:42 '{...}'")}</p>
<p style="font-size:18px;margin:6px 0 0">Wipes the TTL on <b>every active user</b>! Same trap with ${c('GETSET')} and ${c('RENAME')} onto an existing key.</p>`,
  `<p style="font-size:19px;margin:0">Pick one of three deliberate forms:</p>
<ul style="font-size:18px;margin:6px 0 0;gap:4px">
<li>${c('SET k v KEEPTTL')} — keep remaining time</li>
<li>${c('SET k v EX 1800')} — restart sliding window</li>
<li>${c('EXPIRE k 1800 GT')} — extend, never shorten</li>
</ul>`,
  '✗ Wrong — makes active sessions immortal',
  '✓ Right — explicit TTL strategy',
)}
${leakDivergence()}`,
  },

  {
    t: 'Mini-exercise: predict the TTL & read the metrics',
    body: `
<p style="margin:0;font-size:21px"><b>Part 1:</b> Starting fresh from ${c('SET k 10 EX 100')} each time, predict whether the TTL survives, clears to ${c('-1')}, or changes:</p>
${bang(['Command', 'Your prediction?', 'Command', 'Your prediction?'], [
  [`(a) ${c('INCR k')}`, 'Keeps TTL or −1?', `(d) ${c('SET k 20 KEEPTTL')}`, 'Keeps TTL or −1?'],
  [`(b) ${c('APPEND k "0"')}`, 'Keeps TTL or −1?', `(e) ${c('GETSET k 30')}`, 'Keeps TTL or −1?'],
  [`(c) ${c('SET k 20')}`, 'Keeps TTL or −1?', `(f) ${c('EXPIRE k 50 GT')}`, '50 s or unchanged?'],
], { co: 19 })}
<p style="margin:0;font-size:21px"><b>Part 2:</b> Primary ${c('DBSIZE')} = 100,000; replica ${c('DBSIZE')} = 104,200 with ${c('expired_keys:0')}. Is replication broken?</p>
${box('Solution', `<b>Part 1:</b> (a) keeps · (b) keeps · (c) <span class="do">−1 (cleared)</span> · (d) keeps · (e) <span class="do">−1 (cleared)</span> · (f) <b>unchanged</b> (50 is not &gt; ~100, so ${c('GT')} skips).<br><b>Part 2:</b> <b>No.</b> Replicas never expire keys locally — they return ${c('(nil)')} on read and wait for the primary’s ${c('DEL')}.`, 'xanh')}`,
  },

  {
    t: 'Check yourself',
    to: true,
    giua: true,
    body: `
<ol>
<li>Why do ${c('DBSIZE')} and memory lag seconds behind a 200,000-key mass expiry?</li>
<li>In ${c('INFO keyspace')}, ${c('keys')} climbs while ${c('expires')} stays flat. What bug is this, and how do you fix it?</li>
<li>On a replica, ${c('GET')} returns ${c('(nil)')} yet ${c('DBSIZE')} does not drop and ${c('expired_keys')} is ${c('0')}. Why?</li>
</ol>
${box('Answers', `1) Keys expire logically on time, then are freed lazily or by 10 Hz active sampling (20 keys, CPU-capped). 2) Refreshing sessions with plain ${c('SET')}/${c('GETSET')}; fix with ${c('KEEPTTL')}, ${c('EX')}, or ${c('EXPIRE … GT')}. 3) Replicas never expire keys locally — they wait for primary’s ${c('DEL')}.`, 'xanh')}`,
  },

  {
    t: 'Summary & what’s next',
    to: true,
    giua: true,
    body: `
<ul>
<li><b>Lazy + 10 Hz active cleanup</b> — keys vanish <i>after</i> TTL, not on time</li>
<li>${c('DBSIZE')} &amp; memory lag a mass expiry by seconds — totally normal</li>
<li>${c('SET')} / ${c('GETSET')} wipe TTL; ${c('INCR')} / ${c('APPEND')} / ${c('HSET')} keep it</li>
<li><b>Replicas never expire locally</b> — they wait for primary’s ${c('DEL')}</li>
<li><b>Redis 7.4 ${c('HEXPIRE')}</b> adds per-field hash TTL (${c('listpackex')})</li>
</ul>
${box('Practice & connected lessons', `🧪 Code Lab: <b>cuongthai.com/code-lab/redis</b> · 🔗 Connected: <b>Node.js 12.2 — Cache-aside</b> · 📖 Docs: ${c('redis.io/docs/latest/commands/expire/')} &amp; ${c('hexpire/')}`, 'lam')}`,
  },
]);
