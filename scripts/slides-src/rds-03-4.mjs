/**
 * rds-03-4 — Redis · Chapter 3 · Lesson 3.4 "HyperLogLog: a billion uniques in 12KB" (slide EN, kiểu FU).
 * Nguồn: ngu-canh/bai-web.html (Chapter 3 · Lesson 3.4). Mọi lệnh và output redis-cli/Node đều lấy nguyên từ bài web.
 */
import { lamDeck, js, term, runRedis, bang, two, box, steps, icards, iconSvg, flow, kw, vsd, c } from './_rds-chung.mjs';

export const deck = {
  key: 'rds-03-4',
  code: 'RDS 3.4',
  title: 'HyperLogLog: a billion uniques in 12KB',
  sub: 'PFADD · PFCOUNT · PFMERGE · sparse/dense · 0.81% error',
};

/* SVG 1 — Ẩn dụ đời thường: sổ ghi khách (Set) vs chuỗi tung đồng xu (HyperLogLog). */
const coinAnalogy = () => `<svg viewBox="0 0 1110 286" width="1110" height="286" font-family="Arial">
  <defs><marker id="ar1" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#2f7d4f"/></marker></defs>
  <rect x="8" y="8" width="446" height="270" rx="14" fill="#fdf0ee" stroke="#c0392b" stroke-width="2.5"/>
  <text x="231" y="42" text-anchor="middle" font-size="22" font-weight="800" fill="#a52a1d">Guestbook approach (Set)</text>
  <rect x="44" y="60" width="374" height="32" rx="6" fill="#fff" stroke="#e3a59c" stroke-width="1.8"/>
  <text x="64" y="82" font-size="17" font-family="Menlo,monospace" fill="#404040">user:1042</text>
  <text x="398" y="82" text-anchor="end" font-size="16" fill="#888">stored</text>
  <rect x="44" y="98" width="374" height="32" rx="6" fill="#fff" stroke="#e3a59c" stroke-width="1.8"/>
  <text x="64" y="120" font-size="17" font-family="Menlo,monospace" fill="#404040">user:2091</text>
  <text x="398" y="120" text-anchor="end" font-size="16" fill="#888">stored</text>
  <rect x="44" y="136" width="374" height="32" rx="6" fill="#fff" stroke="#e3a59c" stroke-width="1.8"/>
  <text x="64" y="158" font-size="17" font-family="Menlo,monospace" fill="#404040">user:7788</text>
  <text x="398" y="158" text-anchor="end" font-size="16" fill="#888">stored</text>
  <rect x="44" y="174" width="374" height="32" rx="6" fill="#fbe9e7" stroke="#c0392b" stroke-width="1.8" stroke-dasharray="5 4"/>
  <text x="231" y="196" text-anchor="middle" font-size="17" font-weight="700" fill="#a52a1d">… 1,000,000 IDs kept in RAM …</text>
  <text x="231" y="236" text-anchor="middle" font-size="19" font-weight="800" fill="#a52a1d">Cost grows with every ID → 42MB</text>
  <text x="231" y="262" text-anchor="middle" font-size="16" fill="#666">exact count, but huge at scale</text>

  <circle cx="494" cy="143" r="24" fill="#fff7ef" stroke="#e08a1e" stroke-width="3"/>
  <text x="494" y="150" text-anchor="middle" font-size="19" font-weight="800" fill="#b85a2b">vs</text>

  <rect x="534" y="8" width="568" height="270" rx="14" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="818" y="42" text-anchor="middle" font-size="22" font-weight="800" fill="#1f6b40">Coin-streak trick (HyperLogLog)</text>

  <circle cx="576" cy="84" r="15" fill="#fff3c4" stroke="#e08a1e" stroke-width="2.5"/><text x="576" y="90" text-anchor="middle" font-size="16" font-weight="800" fill="#b85a2b">H</text>
  <line x1="782" y1="84" x2="824" y2="84" stroke="#2f7d4f" stroke-width="2.5" marker-end="url(#ar1)"/>
  <text x="838" y="90" font-size="18" fill="#404040">1 in 2 → ~2 tries</text>

  <circle cx="576" cy="132" r="15" fill="#fff3c4" stroke="#e08a1e" stroke-width="2.5"/><text x="576" y="138" text-anchor="middle" font-size="16" font-weight="800" fill="#b85a2b">H</text>
  <circle cx="612" cy="132" r="15" fill="#fff3c4" stroke="#e08a1e" stroke-width="2.5"/><text x="612" y="138" text-anchor="middle" font-size="16" font-weight="800" fill="#b85a2b">H</text>
  <circle cx="648" cy="132" r="15" fill="#fff3c4" stroke="#e08a1e" stroke-width="2.5"/><text x="648" y="138" text-anchor="middle" font-size="16" font-weight="800" fill="#b85a2b">H</text>
  <circle cx="684" cy="132" r="15" fill="#fff3c4" stroke="#e08a1e" stroke-width="2.5"/><text x="684" y="138" text-anchor="middle" font-size="16" font-weight="800" fill="#b85a2b">H</text>
  <line x1="782" y1="132" x2="824" y2="132" stroke="#2f7d4f" stroke-width="2.5" marker-end="url(#ar1)"/>
  <text x="838" y="138" font-size="18" fill="#404040">1 in 16 → ~16 tries</text>

  <circle cx="576" cy="180" r="15" fill="#fff3c4" stroke="#e08a1e" stroke-width="2.5"/><text x="576" y="186" text-anchor="middle" font-size="16" font-weight="800" fill="#b85a2b">H</text>
  <circle cx="612" cy="180" r="15" fill="#fff3c4" stroke="#e08a1e" stroke-width="2.5"/><text x="612" y="186" text-anchor="middle" font-size="16" font-weight="800" fill="#b85a2b">H</text>
  <circle cx="648" cy="180" r="15" fill="#fff3c4" stroke="#e08a1e" stroke-width="2.5"/><text x="648" y="186" text-anchor="middle" font-size="16" font-weight="800" fill="#b85a2b">H</text>
  <text x="682" y="186" text-anchor="middle" font-size="20" font-weight="800" fill="#b85a2b">…</text>
  <circle cx="716" cy="180" r="15" fill="#fff3c4" stroke="#e08a1e" stroke-width="2.5"/><text x="716" y="186" text-anchor="middle" font-size="16" font-weight="800" fill="#b85a2b">H</text>
  <text x="756" y="186" text-anchor="middle" font-size="16" font-weight="800" fill="#1f6b40">×10</text>
  <line x1="782" y1="180" x2="824" y2="180" stroke="#2f7d4f" stroke-width="2.5" marker-end="url(#ar1)"/>
  <text x="838" y="186" font-size="18" font-weight="800" fill="#1f6b40">1 in 1,024 → ~1,024!</text>

  <text x="818" y="236" text-anchor="middle" font-size="19" font-weight="800" fill="#1f6b40">Keep ONLY the longest streak → 12KB</text>
  <text x="818" y="262" text-anchor="middle" font-size="16" fill="#666">constant size — never stores individual items</text>
</svg>`;

/* SVG 2 — Bên trong 12KB: tách mã băm 64 bit thành 14 bit chọn ô + 50 bit đếm số 0 ở đầu. */
const hashBuckets = () => `<svg viewBox="0 0 1110 302" width="1110" height="302" font-family="Arial">
  <defs>
    <marker id="ab" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#336791"/></marker>
    <marker id="ao" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#b85a2b"/></marker>
    <marker id="ag" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#2f7d4f"/></marker>
  </defs>
  <rect x="10" y="14" width="194" height="48" rx="10" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <text x="107" y="45" text-anchor="middle" font-size="19" font-weight="800" font-family="Menlo,monospace" fill="#245077">user:1042</text>
  <line x1="206" y1="38" x2="286" y2="38" stroke="#b85a2b" stroke-width="3" marker-end="url(#ao)"/>
  <text x="246" y="28" text-anchor="middle" font-size="16" font-weight="700" fill="#b85a2b">hash()</text>

  <rect x="294" y="14" width="256" height="48" rx="8" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <text x="422" y="45" text-anchor="middle" font-size="18" font-weight="800" font-family="Menlo,monospace" fill="#245077">10110010100110</text>
  <rect x="550" y="14" width="548" height="48" rx="8" fill="#fff7ef" stroke="#e08a1e" stroke-width="2.5"/>
  <text x="824" y="45" text-anchor="middle" font-size="18" font-weight="800" font-family="Menlo,monospace" fill="#b85a2b">00001011010011… (50 bits)</text>

  <text x="422" y="84" text-anchor="middle" font-size="17" font-weight="700" fill="#245077">14 bits → bucket #11,430</text>
  <text x="824" y="84" text-anchor="middle" font-size="17" font-weight="700" fill="#b85a2b">50 bits → 4 leading zeros → run = 5</text>

  <line x1="422" y1="94" x2="422" y2="144" stroke="#336791" stroke-width="3" marker-end="url(#ab)"/>
  <path d="M824,94 L824,116 L496,116 L496,144" fill="none" stroke="#b85a2b" stroke-width="3" marker-end="url(#ao)"/>
  <text x="665" y="136" text-anchor="middle" font-size="16" font-weight="800" fill="#b85a2b">keep max(old, 5)</text>

  <rect x="10" y="152" width="112" height="70" rx="8" fill="#fff" stroke="#336791" stroke-width="2"/>
  <text x="66" y="176" text-anchor="middle" font-size="16" font-family="Menlo,monospace" fill="#555">b[0]</text>
  <text x="66" y="208" text-anchor="middle" font-size="22" font-weight="800" fill="#245077">3</text>

  <rect x="132" y="152" width="112" height="70" rx="8" fill="#fff" stroke="#336791" stroke-width="2"/>
  <text x="188" y="176" text-anchor="middle" font-size="16" font-family="Menlo,monospace" fill="#555">b[1]</text>
  <text x="188" y="208" text-anchor="middle" font-size="22" font-weight="800" fill="#245077">1</text>

  <text x="288" y="196" text-anchor="middle" font-size="26" font-weight="800" fill="#888">…</text>

  <rect x="330" y="152" width="194" height="70" rx="8" fill="#fff3c4" stroke="#e08a1e" stroke-width="3.5"/>
  <text x="427" y="176" text-anchor="middle" font-size="16" font-weight="700" font-family="Menlo,monospace" fill="#9a4a12">b[11430]</text>
  <text x="427" y="208" text-anchor="middle" font-size="22" font-weight="800" fill="#c0392b">2 → 5</text>

  <text x="564" y="196" text-anchor="middle" font-size="26" font-weight="800" fill="#888">…</text>

  <rect x="602" y="152" width="118" height="70" rx="8" fill="#fff" stroke="#336791" stroke-width="2"/>
  <text x="661" y="176" text-anchor="middle" font-size="16" font-family="Menlo,monospace" fill="#555">b[16382]</text>
  <text x="661" y="208" text-anchor="middle" font-size="22" font-weight="800" fill="#245077">4</text>

  <rect x="730" y="152" width="118" height="70" rx="8" fill="#fff" stroke="#336791" stroke-width="2"/>
  <text x="789" y="176" text-anchor="middle" font-size="16" font-family="Menlo,monospace" fill="#555">b[16383]</text>
  <text x="789" y="208" text-anchor="middle" font-size="22" font-weight="800" fill="#245077">2</text>

  <line x1="852" y1="187" x2="880" y2="187" stroke="#2f7d4f" stroke-width="3" marker-end="url(#ag)"/>
  <rect x="886" y="152" width="212" height="70" rx="10" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="992" y="181" text-anchor="middle" font-size="17" font-weight="800" fill="#1f6b40">Harmonic mean</text>
  <text x="992" y="208" text-anchor="middle" font-size="17" fill="#333">→ ±0.81% error</text>

  <rect x="10" y="242" width="1088" height="48" rx="10" fill="#eef4fa" stroke="#336791" stroke-width="2"/>
  <text x="554" y="273" text-anchor="middle" font-size="19" font-weight="800" fill="#245077">16,384 buckets × 6 bits = 12,288 bytes  +  16-byte header  =  12,304 bytes (≈ 12KB)</text>
</svg>`;

/* SVG 3 — Hợp hai ngày và khử trùng lặp user:1042. */
const unionDiagram = () => `<svg viewBox="0 0 1110 198" width="1110" height="198" font-family="Arial">
  <defs><marker id="au" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#b85a2b"/></marker></defs>
  <rect x="10" y="10" width="340" height="78" rx="10" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <text x="180" y="39" text-anchor="middle" font-size="18" font-weight="800" font-family="Menlo,monospace" fill="#245077">visitors:2026-08-22</text>
  <text x="180" y="70" text-anchor="middle" font-size="17" font-family="Menlo,monospace" fill="#333">user:1042 · user:2091</text>

  <rect x="10" y="108" width="340" height="78" rx="10" fill="#fff7ef" stroke="#e08a1e" stroke-width="2.5"/>
  <text x="180" y="137" text-anchor="middle" font-size="18" font-weight="800" font-family="Menlo,monospace" fill="#b85a2b">visitors:2026-08-21</text>
  <text x="180" y="168" text-anchor="middle" font-size="17" font-family="Menlo,monospace" fill="#333">user:1042 · user:7788</text>

  <line x1="352" y1="49" x2="416" y2="82" stroke="#b85a2b" stroke-width="3" marker-end="url(#au)"/>
  <line x1="352" y1="147" x2="416" y2="114" stroke="#b85a2b" stroke-width="3" marker-end="url(#au)"/>

  <rect x="422" y="48" width="260" height="100" rx="12" fill="#fffaf5" stroke="#b85a2b" stroke-width="3"/>
  <text x="552" y="81" text-anchor="middle" font-size="18" font-weight="800" font-family="Menlo,monospace" fill="#b85a2b">PFCOUNT k1 k2</text>
  <text x="552" y="108" text-anchor="middle" font-size="16" font-family="Menlo,monospace" fill="#555">or PFMERGE dst k1 k2</text>
  <text x="552" y="135" text-anchor="middle" font-size="16" font-weight="700" fill="#1f6b40">max() per bucket</text>

  <line x1="684" y1="98" x2="738" y2="98" stroke="#b85a2b" stroke-width="3" marker-end="url(#au)"/>

  <rect x="744" y="22" width="356" height="152" rx="12" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="3"/>
  <text x="922" y="57" text-anchor="middle" font-size="21" font-weight="800" fill="#1f6b40">Union result: 3 uniques</text>
  <text x="922" y="92" text-anchor="middle" font-size="18" font-weight="700" fill="#245077">user:1042 counted ONCE</text>
  <text x="922" y="122" text-anchor="middle" font-size="17" font-family="Menlo,monospace" fill="#555">user:2091 · user:7788</text>
  <text x="922" y="154" text-anchor="middle" font-size="16" fill="#c0392b">Adding two plain counters gives 4 (wrong)</text>
</svg>`;

/* SVG 4 — Đồ thị tăng trưởng RAM (Set vs HLL) + thanh tỉ lệ 3.400× + thanh sai số 0.41% trong ±0.81%. */
const memoryScale = () => `<svg viewBox="0 0 1110 264" width="1110" height="264" font-family="Arial">
  <rect x="8" y="8" width="532" height="248" rx="12" fill="#fff" stroke="#d9d9d9" stroke-width="2"/>
  <text x="274" y="36" text-anchor="middle" font-size="19" font-weight="800" fill="#404040">Memory as distinct items grow</text>
  <line x1="86" y1="214" x2="510" y2="214" stroke="#404040" stroke-width="2.5"/>
  <line x1="86" y1="214" x2="86" y2="54" stroke="#404040" stroke-width="2.5"/>
  <text x="78" y="72" text-anchor="end" font-size="16" fill="#555">42MB</text>
  <text x="78" y="204" text-anchor="end" font-size="16" fill="#1f6b40" font-weight="700">12KB</text>
  <text x="124" y="238" text-anchor="middle" font-size="16" fill="#555">1K</text>
  <text x="242" y="238" text-anchor="middle" font-size="16" fill="#555">100K</text>
  <text x="366" y="238" text-anchor="middle" font-size="16" fill="#555">1M</text>
  <text x="486" y="238" text-anchor="middle" font-size="16" fill="#555">1B</text>

  <line x1="88" y1="212" x2="366" y2="66" stroke="#c0392b" stroke-width="4"/>
  <line x1="366" y1="66" x2="404" y2="46" stroke="#c0392b" stroke-width="3.5" stroke-dasharray="6 4"/>
  <circle cx="366" cy="66" r="6" fill="#c0392b"/>
  <text x="102" y="78" font-size="18" font-weight="800" fill="#c0392b">Redis Set</text>
  <text x="102" y="100" font-size="16" fill="#a52a1d">42MB at 1M</text>
  <text x="102" y="120" font-size="16" fill="#a52a1d">(linear growth)</text>

  <line x1="88" y1="198" x2="500" y2="198" stroke="#2f7d4f" stroke-width="4.5"/>
  <circle cx="366" cy="198" r="6" fill="#2f7d4f"/>
  <text x="366" y="182" text-anchor="middle" font-size="17" font-weight="800" fill="#1f6b40">HyperLogLog: flat 12KB forever</text>

  <rect x="562" y="8" width="540" height="248" rx="12" fill="#fffaf5" stroke="#e3c9ae" stroke-width="2"/>
  <text x="832" y="38" text-anchor="middle" font-size="19" font-weight="800" fill="#b85a2b">Measured at 1,000,000 items</text>

  <text x="586" y="82" font-size="17" font-weight="800" fill="#c0392b">Set</text>
  <rect x="642" y="62" width="434" height="28" rx="5" fill="#c0392b"/>
  <text x="859" y="82" text-anchor="middle" font-size="16" font-weight="700" fill="#fff">41,943,160 bytes (42MB)</text>

  <text x="586" y="126" font-size="17" font-weight="800" fill="#1f6b40">HLL</text>
  <rect x="642" y="106" width="5" height="28" rx="2" fill="#2f7d4f"/>
  <text x="658" y="126" font-size="17" font-weight="800" fill="#1f6b40">12,352 bytes (12KB) — 3,400× smaller</text>

  <line x1="586" y1="152" x2="1076" y2="152" stroke="#e3c9ae" stroke-width="1.5"/>
  <text x="832" y="179" text-anchor="middle" font-size="17" font-weight="800" fill="#245077">Count: 1,004,128 vs 1,000,000 (+0.41%)</text>
  <rect x="650" y="196" width="364" height="16" rx="8" fill="#2f7d4f" fill-opacity=".18" stroke="#2f7d4f" stroke-width="2"/>
  <line x1="832" y1="191" x2="832" y2="217" stroke="#404040" stroke-width="2"/>
  <circle cx="924" cy="204" r="8" fill="#e08a1e" stroke="#fff" stroke-width="2"/>
  <text x="650" y="238" text-anchor="middle" font-size="16" fill="#555">-0.81%</text>
  <text x="832" y="238" text-anchor="middle" font-size="16" fill="#555">0%</text>
  <text x="924" y="238" text-anchor="middle" font-size="16" font-weight="800" fill="#b85a2b">+0.41%</text>
  <text x="1014" y="238" text-anchor="middle" font-size="16" fill="#555">+0.81%</text>
</svg>`;

/* SVG 5 — Chuyển đổi mã hoá thưa (26B → 202B) qua ngưỡng 3000B sang mã hoá dày (12,304B). */
const sparseToDense = () => `<svg viewBox="0 0 1110 266" width="1110" height="266" font-family="Arial">
  <defs><marker id="as" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#b85a2b"/></marker></defs>
  <text x="285" y="24" text-anchor="middle" font-size="17" font-weight="800" fill="#245077">SPARSE ENCODING (run-length)</text>
  <text x="638" y="24" text-anchor="middle" font-size="17" font-weight="800" fill="#c0392b">hll-sparse-max-bytes = 3000</text>
  <text x="908" y="24" text-anchor="middle" font-size="17" font-weight="800" fill="#1f6b40">DENSE (fixed forever)</text>

  <rect x="10" y="44" width="246" height="142" rx="12" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <text x="133" y="78" text-anchor="middle" font-size="22" font-weight="800" fill="#245077">3 items</text>
  <text x="133" y="110" text-anchor="middle" font-size="19" font-weight="700" font-family="Menlo,monospace" fill="#333">STRLEN: 26 B</text>
  <text x="133" y="138" text-anchor="middle" font-size="17" font-family="Menlo,monospace" fill="#555">MEMORY: 72 B</text>
  <text x="133" y="168" text-anchor="middle" font-size="16" font-weight="700" fill="#1f6b40">tiny &amp; nearly exact</text>

  <line x1="258" y1="115" x2="306" y2="115" stroke="#b85a2b" stroke-width="3" marker-end="url(#as)"/>

  <rect x="312" y="44" width="246" height="142" rx="12" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <text x="435" y="78" text-anchor="middle" font-size="22" font-weight="800" fill="#245077">200 items</text>
  <text x="435" y="110" text-anchor="middle" font-size="19" font-weight="700" font-family="Menlo,monospace" fill="#333">STRLEN: 202 B</text>
  <text x="435" y="138" text-anchor="middle" font-size="17" fill="#555">still run-length</text>
  <text x="435" y="168" text-anchor="middle" font-size="16" font-weight="700" fill="#1f6b40">well below 3,000 B</text>

  <line x1="638" y1="34" x2="638" y2="202" stroke="#c0392b" stroke-width="3.5" stroke-dasharray="8 5"/>
  <line x1="560" y1="115" x2="710" y2="115" stroke="#b85a2b" stroke-width="3.5" marker-end="url(#as)"/>

  <rect x="716" y="44" width="384" height="142" rx="12" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="3"/>
  <text x="908" y="78" text-anchor="middle" font-size="21" font-weight="800" fill="#1f6b40">5,000 → 1,000,000,000 items</text>
  <text x="908" y="110" text-anchor="middle" font-size="19" font-weight="700" font-family="Menlo,monospace" fill="#333">STRLEN: 12,304 B (12KB)</text>
  <text x="908" y="138" text-anchor="middle" font-size="17" font-family="Menlo,monospace" fill="#555">5,000 items → PFCOUNT 5,019</text>
  <text x="908" y="168" text-anchor="middle" font-size="16" font-weight="700" fill="#1f6b40">one-way upgrade — never grows again</text>

  <rect x="10" y="212" width="1090" height="44" rx="9" fill="#fff7ef" stroke="#e08a1e" stroke-width="2"/>
  <text x="555" y="240" text-anchor="middle" font-size="18" font-weight="700" fill="#9a4a12">1,000,000 separate per-page HLLs (mostly nearly empty) ≠ 12GB — per-article counters stay practical</text>
</svg>`;

/* SVG 6 — Lưới khoá uv:<page>:<day> và hai lát cắt PFCOUNT (theo tháng và toàn site). */
const rollupGrid = () => `<svg viewBox="0 0 1110 296" width="1110" height="296" font-family="Arial">
  <defs>
    <marker id="ao2" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#e08a1e"/></marker>
    <marker id="ab2" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#336791"/></marker>
  </defs>
  <text x="220" y="30" text-anchor="middle" font-size="17" font-weight="800" fill="#555">Day 1</text>
  <text x="346" y="30" text-anchor="middle" font-size="17" font-weight="800" fill="#555">Day 2</text>
  <text x="452" y="30" text-anchor="middle" font-size="18" font-weight="800" fill="#888">…</text>
  <text x="572" y="30" text-anchor="middle" font-size="18" font-weight="800" fill="#245077">Today</text>

  <rect x="502" y="42" width="140" height="178" rx="10" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <rect x="148" y="48" width="500" height="52" rx="10" fill="#fff7ef" stroke="#e08a1e" stroke-width="2.5"/>

  <text x="136" y="81" text-anchor="end" font-size="18" font-weight="800" font-family="Menlo,monospace" fill="#b85a2b">/blog</text>
  <text x="136" y="137" text-anchor="end" font-size="18" font-weight="700" font-family="Menlo,monospace" fill="#404040">/pricing</text>
  <text x="136" y="191" text-anchor="end" font-size="17" fill="#666">1,284 pages</text>

  <rect x="160" y="56" width="118" height="36" rx="6" fill="#fff" stroke="#e08a1e" stroke-width="1.8"/><text x="219" y="80" text-anchor="middle" font-size="16" font-family="Menlo,monospace" fill="#333">≤12KB</text>
  <rect x="288" y="56" width="118" height="36" rx="6" fill="#fff" stroke="#e08a1e" stroke-width="1.8"/><text x="347" y="80" text-anchor="middle" font-size="16" font-family="Menlo,monospace" fill="#333">≤12KB</text>
  <text x="452" y="81" text-anchor="middle" font-size="20" font-weight="800" fill="#b85a2b">…</text>
  <rect x="514" y="56" width="116" height="36" rx="6" fill="#fff3c4" stroke="#b85a2b" stroke-width="2"/><text x="572" y="80" text-anchor="middle" font-size="16" font-weight="700" font-family="Menlo,monospace" fill="#333">≤12KB</text>

  <rect x="160" y="112" width="118" height="36" rx="6" fill="#fff" stroke="#ccc" stroke-width="1.5"/><text x="219" y="136" text-anchor="middle" font-size="16" font-family="Menlo,monospace" fill="#666">≤12KB</text>
  <rect x="288" y="112" width="118" height="36" rx="6" fill="#fff" stroke="#ccc" stroke-width="1.5"/><text x="347" y="136" text-anchor="middle" font-size="16" font-family="Menlo,monospace" fill="#666">≤12KB</text>
  <text x="452" y="137" text-anchor="middle" font-size="20" fill="#888">…</text>
  <rect x="514" y="112" width="116" height="36" rx="6" fill="#fff" stroke="#336791" stroke-width="1.8"/><text x="572" y="136" text-anchor="middle" font-size="16" font-family="Menlo,monospace" fill="#245077">≤12KB</text>

  <rect x="160" y="168" width="118" height="36" rx="6" fill="#fafafa" stroke="#ddd" stroke-width="1.5"/><text x="219" y="192" text-anchor="middle" font-size="16" fill="#888">…</text>
  <rect x="288" y="168" width="118" height="36" rx="6" fill="#fafafa" stroke="#ddd" stroke-width="1.5"/><text x="347" y="192" text-anchor="middle" font-size="16" fill="#888">…</text>
  <text x="452" y="193" text-anchor="middle" font-size="20" fill="#888">…</text>
  <rect x="514" y="168" width="116" height="36" rx="6" fill="#fff" stroke="#336791" stroke-width="1.8"/><text x="572" y="192" text-anchor="middle" font-size="16" font-family="Menlo,monospace" fill="#245077">≤12KB</text>

  <line x1="652" y1="74" x2="716" y2="74" stroke="#e08a1e" stroke-width="3.5" marker-end="url(#ao2)"/>
  <rect x="724" y="28" width="376" height="96" rx="12" fill="#fff7ef" stroke="#e08a1e" stroke-width="2.5"/>
  <text x="912" y="58" text-anchor="middle" font-size="19" font-weight="800" fill="#b85a2b">Monthly uniques for /blog</text>
  <text x="912" y="85" text-anchor="middle" font-size="17" font-weight="700" font-family="Menlo,monospace" fill="#333">PFCOUNT 30 keys → 184,219</text>
  <text x="912" y="110" text-anchor="middle" font-size="16" fill="#555">12KB × 30 keys = 360KB total</text>

  <path d="M572,222 L572,248 L716,248" fill="none" stroke="#336791" stroke-width="3.5" marker-end="url(#ab2)"/>
  <rect x="724" y="154" width="376" height="114" rx="12" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <text x="912" y="186" text-anchor="middle" font-size="19" font-weight="800" fill="#245077">Sitewide uniques today</text>
  <text x="912" y="216" text-anchor="middle" font-size="17" font-weight="700" font-family="Menlo,monospace" fill="#333">PFCOUNT 1,284 keys → 412,884</text>
  <text x="912" y="246" text-anchor="middle" font-size="16" fill="#555">union of 1,284 page HLLs in 41ms</text>

  <text x="20" y="250" font-size="17" font-weight="700" fill="#1f6b40">✓ Put TTL on daily keys — old days expire</text>
  <text x="20" y="276" font-size="17" font-weight="700" fill="#1f6b40">✓ Zero pre-aggregation or extra counters</text>
</svg>`;

/* SVG 7 — Bẫy hiển thị số HLL cạnh danh sách bung ra được (46 vs 47). */
const pitfallMockup = () => `<svg viewBox="0 0 1110 184" width="1110" height="184" font-family="Arial">
  <defs><marker id="ar2" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#c0392b"/></marker></defs>
  <rect x="8" y="8" width="532" height="168" rx="12" fill="#fdf0ee" stroke="#c0392b" stroke-width="2.5"/>
  <text x="274" y="37" text-anchor="middle" font-size="19" font-weight="800" fill="#a52a1d">✗ Count next to an expandable list</text>

  <rect x="28" y="56" width="198" height="54" rx="9" fill="#fff" stroke="#e3a59c" stroke-width="2"/>
  <text x="127" y="90" text-anchor="middle" font-size="20" font-weight="800" fill="#c0392b">46 reacted</text>
  <line x1="230" y1="83" x2="282" y2="83" stroke="#c0392b" stroke-width="2.5" marker-end="url(#ar2)"/>
  <text x="256" y="73" text-anchor="middle" font-size="16" font-weight="700" fill="#a52a1d">open</text>

  <rect x="290" y="50" width="232" height="110" rx="9" fill="#fff" stroke="#c0392b" stroke-width="2"/>
  <text x="308" y="78" font-size="16" fill="#404040">Alice, Bob, Minh,</text>
  <text x="308" y="102" font-size="16" fill="#404040">Linh, Tuan, …</text>
  <text x="308" y="138" font-size="18" font-weight="800" fill="#c0392b">47 names listed!</text>
  <text x="127" y="146" text-anchor="middle" font-size="16" font-weight="700" fill="#a52a1d">46 ≠ 47 → trust lost</text>

  <rect x="570" y="8" width="532" height="168" rx="12" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="836" y="37" text-anchor="middle" font-size="19" font-weight="800" fill="#1f6b40">✓ Number is the ONLY artefact</text>
  <rect x="616" y="54" width="440" height="72" rx="10" fill="#fff" stroke="#9fd0b2" stroke-width="2"/>
  <text x="836" y="80" text-anchor="middle" font-size="17" fill="#555">Sitewide unique visitors today</text>
  <text x="836" y="113" text-anchor="middle" font-size="26" font-weight="800" fill="#1f6b40">412,884</text>
  <text x="836" y="156" text-anchor="middle" font-size="17" font-weight="700" fill="#1f6b40">No list to recount against → ±0.81% is invisible</text>
</svg>`;

/* Các icon SVG nét mảnh 1 màu cho icards. */
const icHash = iconSvg('<path d="M4 9h16M4 15h16M10 3L8 21M16 3l-2 18"/>', '#336791');
const icZero = iconSvg('<circle cx="8" cy="12" r="4"/><circle cx="17" cy="12" r="4"/>', '#e08a1e');
const icMax  = iconSvg('<path d="M12 19V5M5 12l7-7 7 7M5 5h14"/>', '#b85a2b');
const icGrid = iconSvg('<rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/>', '#2f7d4f');

const icTarget = iconSvg('<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1.5"/>', '#2f7d4f');
const icFlat   = iconSvg('<path d="M3 12h18M17 7l4 5-4 5"/>', '#336791');
const icSpark  = iconSvg('<path d="M12 3v18M3 12h18M6.5 6.5l11 11M17.5 6.5l-11 11"/>', '#e08a1e');
const icLock   = iconSvg('<rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/>', '#b85a2b');

const icBill   = iconSvg('<path d="M12 2v20M17 6H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6"/>', '#c0392b');
const icList   = iconSvg('<path d="M8 6h13M8 12h13M8 18h13M3 6h.01M3 12h.01M3 18h.01"/>', '#c0392b');
const icUserX  = iconSvg('<circle cx="9" cy="7" r="4"/><path d="M2 21v-2a4 4 0 0 1 4-4h6a4 4 0 0 1 4 4v2M17 8l5 5M22 8l-5 5"/>', '#c0392b');
const icTrash  = iconSvg('<path d="M3 6h18M8 6V4h8v2M6 6l1 14h10l1-14M10 11v6M14 11v6"/>', '#c0392b');

export const slides = lamDeck({ chuong: 'Chapter 3 — Strings', bai: '3.4' }, [
  /* 1 — Cover */
  {
    cover: true,
    t: 'HyperLogLog:<br>a billion uniques in 12KB',
    sub: 'Count distinct items with 0.81% error —<br>3,400× smaller than a Set, with free unions.',
  },

  /* 2 — Learning goals */
  {
    t: 'What you will get from this lesson',
    to: true,
    giua: true,
    body: `
<ul>
<li><b>Intuition without math</b>: leading zeros estimate distinct counts</li>
<li><b>Three commands</b>: ${c('PFADD')}, ${c('PFCOUNT')}, ${c('PFMERGE')} — and free unions</li>
<li><b>1M-item measurement</b>: 12KB vs 42MB, 0.41% inside 0.81% error</li>
<li><b>Sparse vs dense</b>: why 3 items take 26 bytes, not 12KB</li>
<li><b>When NOT to use HLL</b> — and Set vs Bitmap vs HyperLogLog</li>
</ul>
${box('Why is HyperLogLog in Chapter 3 — Strings?', `Under the hood, a Redis HyperLogLog <b>is a String</b>. You can inspect it with ${c('STRLEN')}, ${c('GET')} it, ship it elsewhere, and ${c('SET')} it back.`, 'lam')}`,
  },

  /* 3 — Everyday example first */
  {
    t: 'Everyday example first: coin streaks, not a guestbook',
    body: `
${coinAnalogy()}
<p style="font-size:22px;margin:0">Normally, counting distinct visitors means storing <b>every ID</b>. HyperLogLog flips the question: if someone flips a fair coin and sees <b>10 heads in a row</b> (a 1-in-1,024 event), they probably flipped around <b>1,024 times</b>.</p>
${two(
  box('Why it stays tiny', 'You never keep the list of visitors — you keep only <b>the rarest pattern</b> you observed.', 'xanh'),
  box('The honest trade-off', 'You get an <b>estimate</b> (±0.81% error) instead of an exact count, and you cannot list members.', '')
)}`,
  },

  /* 4 — 4-step intuition */
  {
    t: 'The intuition, without the math',
    body: `
${flow([
  { t: '1 · Hash item', s: 'same item → same bits', mau: '#336791' },
  { t: '2 · Leading 0s', s: 'k zeros ≈ 1 in 2ᵏ', mau: '#e08a1e' },
  { t: '3 · Keep max', s: '1 number, not items', mau: '#b85a2b' },
  { t: '4 · 16,384 bins', s: 'harmonic mean → 0.81%', mau: '#2f7d4f' },
], { h: 132, fs: 21 })}
${icards([
  [icHash, '1 · Hash each item', 'The same user always hashes to the exact same bits — so duplicates cost nothing and change nothing. No membership list is kept.'],
  [icZero, '2 · Count leading zeros', 'A random hash starts with <b>k</b> zeros with probability <b>1/2ᵏ</b>. Seeing 10 leading zeros (1 in 1,024) implies ~1,024 distinct items.'],
  [icMax, '3 · Keep only the maximum', 'The entire “memory” of a billion items is the longest run of leading zeros observed. That is why memory size is constant.'],
  [icGrid, '4 · Average 16,384 buckets', 'One estimate is noisy; 16,384 are not. Harmonic averaging gives <b>0.81%</b> standard error — and <b>16,384 × 6 bits = 12KB</b>.'],
], 2, { fs: 19 })}`,
  },

  /* 5 — Inside 12KB */
  {
    t: 'Inside 12KB: hash bits & 16,384 buckets',
    body: `
${hashBuckets()}
${two(
  box('Why duplicates cost nothing', `Adding ${c('user:1042')} ten times hits the <b>same bucket</b> with the <b>same run</b> — ${c('max(5, 5) = 5')}, so nothing changes.`, 'xanh'),
  box('Why harmonic mean?', 'One lucky hash with 20 leading zeros cannot skew the total; averaging across 16,384 independent buckets cancels out noise.', 'lam')
)}`,
  },

  /* 6 — Three commands (code + real output) */
  {
    t: 'Three commands, and that is all of it',
    body: `
${runRedis(`redis-cli PFADD visitors:2026-08-22 user:1042 user:2091 user:1042
redis-cli PFCOUNT visitors:2026-08-22
redis-cli PFADD visitors:2026-08-21 user:1042 user:7788
redis-cli PFMERGE visitors:2days visitors:2026-08-22 visitors:2026-08-21
redis-cli PFCOUNT visitors:2days
redis-cli PFCOUNT visitors:2026-08-22 visitors:2026-08-21  # merge on the fly`, `(integer) 1
(integer) 2
(integer) 1
OK
(integer) 3
(integer) 3`, { sm: true, hl: [1, 4, 6], hlOut: [2, 5, 6] })}
${box('Deduplicated unions across any number of keys', `${c('user:1042')} was added on both days and counted <b>once</b> in the union (3, not 4). Passing several keys to ${c('PFCOUNT')} computes the union on the fly without storing it.`, 'xanh')}`,
  },

  /* 7 — Command reference + union SVG */
  {
    t: 'PFADD, PFCOUNT, PFMERGE — and free unions',
    body: `
${bang(['Command', 'What it does', 'Returns', 'Stores key?'], [
  [c('PFADD key item…'), 'Hash items and update bucket maxima', '1 if changed, else 0', 'Updates key'],
  [c('PFCOUNT k1 [k2…]'), 'Estimate cardinality (single key or union)', 'Approx unique count', 'No (on the fly)'],
  [c('PFMERGE dst k1 k2…'), 'Merge multiple HLLs into destination key', c('OK'), 'Yes (dst)'],
], { crit: true, co: 19 })}
${unionDiagram()}`,
  },

  /* 8 — Real 1M measurement (code + real output) */
  {
    t: 'The measurement: 1,000,000 items (HLL vs Set)',
    body: `
<div style="display:flex;flex-direction:column;gap:8px;zoom:0.92">${runRedis(`redis-cli DEL hll s >/dev/null
python3 -c "
for i in range(1_000_000):
    print(f'PFADD hll u:{i}')
    print(f'SADD  s   u:{i}')
" | redis-cli --pipe >/dev/null

redis-cli PFCOUNT hll; redis-cli SCARD s
redis-cli MEMORY USAGE hll; redis-cli MEMORY USAGE s
redis-cli STRLEN hll`, `(integer) 1004128
(integer) 1000000
(integer) 12352
(integer) 41943160
(integer) 12304`, { sm: true, hl: [8, 9, 10], hlOut: [1, 3, 4] })}</div>
${two(
  box('1,004,128 vs 1,000,000', 'Only <b>+0.41%</b> high — comfortably inside the <b>0.81%</b> standard error.', 'xanh'),
  box('12,352 B vs 41,943,160 B', `<b>12KB vs 42MB</b> — a factor of <b>3,400×</b> smaller, with ${c('STRLEN')} = 12,304 bytes.`, 'lam')
)}`,
  },

  /* 9 — Memory scale visual + table */
  {
    t: '12KB vs 42MB: a 3,400× gap with 0.41% error',
    body: `
${memoryScale()}
${bang(['Metric (1M items)', 'HyperLogLog (hll)', 'Redis Set (s)'], [
  ['Count', '<b>1,004,128</b> (+0.41% — within ±0.81%)', '<b>1,000,000</b> (exact)'],
  ['Memory usage', '<span class="xanh">12,352 bytes</span> (STRLEN: 12,304 B)', '<span class="do">41,943,160 bytes</span> (~42MB)'],
  ['Allowed items', 'Any string: UUIDs, emails, URLs, IPs', 'Any string (stores every copy)'],
], { crit: true, co: 19, hl: [1] })}`,
  },

  /* 10 — Five properties of HLL */
  {
    t: 'Five properties of HyperLogLog',
    body: `
${icards([
  [icTarget, 'Bounded 0.81% error', 'Measured <b>+0.41%</b> at 1M. Run again on different data and it will drift by a different amount, in a different direction.'],
  [icFlat, 'Relative error does not grow', '<b>0.81%</b> at 1,000 items and <b>0.81%</b> at 1,000,000,000. Absolute error grows; relative error stays flat.'],
  [icSpark, 'Small counts are exact-ish', 'Below a few hundred items, Redis uses a sparse encoding and a separate estimator — the count is usually exact.'],
  [icLock, '100% deterministic', 'The same items in any order <b>always</b> give the same count. “Approximate” does not mean “random”.'],
], 2, { fs: 19 })}
${box('5th property — works with ANY item type', 'Unlike the <b>Bitmap</b> in Lesson 3.3, there is no dense integer ID requirement. UUIDs, emails, URLs, and IP addresses all work because everything is hashed first.', 'lam')}`,
  },

  /* 11 — Sparse and dense encodings (code + real output) */
  {
    t: 'Sparse and dense encodings in redis-cli',
    body: `
${runRedis(`redis-cli DEL h >/dev/null
redis-cli PFADD h a b c >/dev/null; redis-cli STRLEN h; redis-cli MEMORY USAGE h
for i in $(seq 1 200); do echo "PFADD h item:$i"; done | redis-cli --pipe >/dev/null
redis-cli STRLEN h
for i in $(seq 1 5000); do echo "PFADD h item:$i"; done | redis-cli --pipe >/dev/null
redis-cli STRLEN h; redis-cli PFCOUNT h
redis-cli CONFIG GET hll-sparse-max-bytes`, `(integer) 26
(integer) 72
(integer) 202
(integer) 12304
(integer) 5019
1) "hll-sparse-max-bytes"
2) "3000"`, { sm: true, hl: [2, 4, 6, 7], hlOut: [1, 3, 4, 7] })}
${box('A 3-item HyperLogLog is 26 bytes, not 12KB', `Redis starts sparse and only upgrades to the 12,304-byte dense form once the sparse size exceeds <span style="white-space:nowrap">${c('hll-sparse-max-bytes')}</span> (default <b>3000</b>).`, 'xanh')}`,
  },

  /* 12 — Sparse to dense diagram */
  {
    t: 'From 26 bytes to 12KB: the sparse-to-dense switch',
    body: `
${sparseToDense()}
${two(
  box('Sparse encoding', `Run-length encoding of non-zero buckets. Keeps low-traffic keys at tens or hundreds of bytes until <span style="white-space:nowrap">${c('hll-sparse-max-bytes')}</span> (3,000 B).`, 'lam'),
  box('Dense encoding', 'Fixed <b>12,304-byte</b> string (16B header + 16,384 × 6-bit buckets). Once converted, it handles a billion items with zero extra RAM.', 'xanh')
)}`,
  },

  /* 13 — Production pattern (JS + real output) */
  {
    t: 'The pattern it is built for: multi-dimension rollups',
    body: `
<div style="display:flex;flex-direction:column;gap:8px;zoom:0.95">${js(`// Unique visitors per page per day, then any rollup you like
export const seen = (page, userId) =>
  redis.pfAdd(\`uv:\${page}:\${today()}\`, userId);

export const uniquesToday = (page) =>
  redis.pfCount(\`uv:\${page}:\${today()}\`);

export const uniquesThisMonth = (page) =>
  redis.pfCount(last30Days().map((d) => \`uv:\${page}:\${d}\`));

export const uniquesAcrossSite = (pages) =>
  redis.pfCount(pages.map((p) => \`uv:\${p}:\${today()}\`));`, { sm: true, hl: [3, 9, 12] })}${term(`monthly uniques for /blog: 184219  (12KB × 30 keys = 360KB total)
sitewide uniques today:    412884  (union of 1,284 page HLLs, 41ms)`, { sm: true, title: 'node · real rollup output', hl: [1, 2] })}</div>
${box('Any rollup is a union — and a union is free', `Daily, weekly, monthly, per-page, sitewide, per-country: all are a single ${c('PFCOUNT')} over a list of keys, with zero pre-aggregation.`, 'xanh')}`,
  },

  /* 14 — Rollup grid SVG */
  {
    t: 'Why rollups are free: the daily × page HLL grid',
    body: `
${rollupGrid()}
${two(
  box('With HyperLogLog', `Write once to ${c('uv:<page>:<day>')}. Slice any row or column on demand — 30 days = <b>360KB</b>; 1,284 pages unioned in <b>41ms</b>.`, 'xanh'),
  box('With Sets (why RAM explodes)', 'You must store every user ID inside every bucket you might query — turning <b>42MB</b> into <b>42MB × dimensions</b>.', 'do2')
)}`,
  },

  /* 15 — When the error is unacceptable */
  {
    t: 'When the error is unacceptable',
    body: `
${icards([
  [icBill, '❌ Billing & invoices', '“1,004,128 uniques” when the true number is 1,000,000 is fine on a dashboard and <b>fraud on an invoice</b>.'],
  [icList, '❌ Small checkable counts', 'Showing <b>46</b> beside a list of <b>47 names</b> destroys trust the very first time a user counts.'],
  [icUserX, '❌ Membership checks', `There is no ${c('PFISMEMBER')} — HLL stores no members. Need “has user seen it?” → use a <b>Set</b> or <b>Bitmap</b>.`],
  [icTrash, '❌ Removing items', 'No delete: an HLL only grows. Use <b>daily keys with TTLs</b> and union them instead of pruning one key.'],
], 2, { fs: 19 })}
${box('✅ Where HyperLogLog belongs: analytics at scale', 'Unique visitors, distinct search terms, distinct IPs, campaign reach — anywhere “about 1.2 million” is the right answer and 42MB per dimension is not.', 'xanh')}`,
  },

  /* 16 — Pitfall: count next to a list */
  {
    t: 'Pitfall: showing an HLL count next to a list',
    body: `
${pitfallMockup()}
${vsd(
  `<p style="font-size:20px;margin:0"><b>Tempting — and broken:</b></p>
  <ul style="font-size:19px;margin:6px 0 0;gap:5px">
    <li>Unique viewers on a video with a viewer list</li>
    <li>Distinct participants in a room</li>
    <li>Members who reacted to a post</li>
  </ul>
  <p style="font-size:18px;margin:8px 0 0">The rule is about <b>who consumes the number</b>, not how big it is.</p>`,
  `<p style="font-size:20px;margin:0"><b>Exact when checkable, HLL when standalone:</b></p>
  <ul style="font-size:19px;margin:6px 0 0;gap:5px">
    <li>Enumerable list or invoice → <b>Set</b> or DB ${c('COUNT DISTINCT')}</li>
    <li>Visitors, search terms, reach → <b>HyperLogLog</b></li>
  </ul>
  <p style="font-size:18px;margin:8px 0 0"><b>Litmus test:</b> would 0.8% wrong ever be noticed — by one person, once? If <b>yes</b> → Set.</p>`
)}`,
  },

  /* 17 — Set vs Bitmap vs HyperLogLog */
  {
    t: 'Set vs Bitmap vs HyperLogLog',
    giua: true,
    body: `
${bang(['Criterion', 'Set', 'Bitmap (Lesson 3.3)', 'HyperLogLog (3.4)'], [
  ['Memory (1M items)', '<span class="do">~42MB</span> (linear)', '1 bit / ID (dense ints)', '<span class="xanh">12KB fixed</span> (26B sparse)'],
  ['Accuracy', 'Exact', 'Exact', '±0.81% (deterministic)'],
  ['Membership / Delete', 'Yes / Yes', 'Yes / Yes', '<span class="do">No / No</span>'],
  ['Item types', 'Any string', 'Dense integer IDs only', 'Any string (hashed)'],
  ['Multi-key unions', 'Expensive (SUNION)', 'BITOP OR', '<span class="xanh">Free (PFCOUNT k1 k2…)</span>'],
], { crit: true, co: 21, hl: [0, 4] })}
${box('5-second decision rule', 'Need <b>exactness + members/lists</b> → Set. Need <b>exactness + dense integer IDs</b> → Bitmap. Need <b>arbitrary strings at scale + free rollups</b> → HyperLogLog.', 'xanh')}`,
  },

  /* 18 — Exercise: 5 scenarios */
  {
    t: 'Exercise: pick the right counter for five scenarios',
    body: `
<p style="font-size:22px;margin:0">Choose <b>HyperLogLog</b>, <b>Set</b>, or <b>Bitmap</b> — and design the key pattern for #5:</p>
${steps([
  'Distinct search terms across 50M searches/day on an analytics dashboard',
  'Post reaction count shown right next to an expandable “who reacted” list',
  'Daily active users with dense integer IDs 1..500,000 + “was user #42 active?”',
  'Monthly billable active seats printed on an enterprise customer invoice',
  'Rolling 7-day unique visitors per article (remember: HLL cannot delete!)',
])}
${box('Solution', `<b>1) HyperLogLog</b> (standalone analytics, arbitrary strings) · <b>2) Set</b> (shown beside a list) · <b>3) Bitmap</b> (dense int IDs + membership) · <b>4) Set</b> or DB ${c('COUNT DISTINCT')} (billing) · <b>5) Daily HLL keys</b> ${c('uv:<article>:<day>')} with TTL + ${c('PFCOUNT')} over the last 7 keys.`, 'xanh')}`,
  },

  /* 19 — Check yourself */
  {
    t: 'Check yourself',
    to: true,
    giua: true,
    body: `
<p style="font-size:21px;color:#666;margin:0">Pause and answer aloud before checking the answers below:</p>
${steps([
  'Why does HLL stay 12KB at 1B items — and why are duplicates free?',
  'Does a 3-visitor page cost 12KB? When does it convert?',
  'Your PM wants HLL for post reactions to save RAM. What do you say?',
])}
${box('Answers', `<div style="display:flex;flex-direction:column;gap:6px">
  <div><b>1)</b> Every item is hashed and only the <b>max leading-zero run</b> per bucket (16,384 × 6 bits = 12KB) is kept; duplicates hit the same bucket with the same run.</div>
  <div><b>2)</b> No — sparse encoding starts at <b>26 bytes</b> (72B RAM) and upgrades to dense 12,304 bytes only after exceeding <span style="white-space:nowrap">${c('hll-sparse-max-bytes')}</span> (default 3,000).</div>
  <div><b>3)</b> <b>Refuse</b> — showing 46 beside an expandable list of 47 names destroys trust the first time a user counts; use a <b>Set</b> or DB ${c('COUNT DISTINCT')}.</div>
</div>`, 'xanh')}`,
  },

  /* 20 — Summary */
  {
    t: 'Summary',
    giua: true,
    body: `
<p style="margin:0;display:flex;flex-wrap:wrap;gap:8px;font-size:21px">
  ${kw('PFADD')} ${kw('PFCOUNT')} ${kw('PFMERGE')} ${kw('0.81%', 'standard error')} ${kw('hll-sparse-max-bytes', '3000')}
</p>
<ul>
<li>Fixed <b>12KB</b> dense size with constant <b>0.81%</b> relative error — <b>3,400×</b> smaller than a 42MB Set at 1M</li>
<li>Works on <b>any item</b> (UUIDs, emails, URLs, IPs) because everything is hashed; <b>deterministic</b></li>
<li>Starts <b>sparse</b> (26B for 3 items) → upgrades to <b>dense</b> (12,304B) past 3,000 bytes</li>
<li>${c('PFCOUNT')} over multiple keys computes <b>unions for free</b> — daily/monthly/sitewide rollups in one command</li>
<li><b>No membership test, no delete</b> — never use for invoices or counts shown beside a list</li>
</ul>
${box('Practice & further reading', '<b>Code Lab (Redis)</b>: measure HLL vs Set at 1M &amp; build rollups — <b>cuongthai.com/code-lab</b> · <b>antirez.com/news/75</b> · Connected: <b>Node.js 12.3</b> (95× RAM).', 'lam')}`,
  },
]);
