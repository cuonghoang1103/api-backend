/**
 * rds-00-3 — Redis · Section 0 · Lesson 0.3 "Your first five minutes" (slide EN, kiểu FU).
 * Nguồn: ngu-canh/bai-web.html (Section 0 · Lesson 0.3). Mọi lệnh & output đều chép nguyên từ bài web (chạy thật Redis 8).
 */
import { lamDeck, runRedis, bang, two, cot, box, steps, icards, iconSvg, vsd, c, cap } from './_rds-chung.mjs';

export const deck = {
  key: 'rds-00-3',
  code: 'RDS 0.3',
  title: 'Your first five minutes',
  sub: 'keys · TTL · atomic counters · 5 core structures · OBJECT ENCODING · SCAN vs KEYS',
};

/* SVG 1: Không gian khoá phẳng như một bức tường tủ đồ — dấu ':' chỉ dành cho người. */
const flatLockers = () => {
  const items = [
    ['user:1042:name', '"Cường"', 'String', '#336791'],
    ['session:8f21ac', '\'{"uid":1042}\'', 'EX 30s', '#e08a1e'],
    ['page:home:views', '"11"', 'Counter', '#2f7d4f'],
    ['queue:emails', '["welcome:1042", …]', 'List', '#336791'],
    ['post:77:likes', '{1042, 2091}', 'Set', '#b85a2b'],
    ['leaderboard', 'dave:2310 · bob:2080', 'Sorted Set', '#2f7d4f'],
  ];
  let s = `<svg viewBox="0 0 1110 285" width="1110" height="285" font-family="Arial">`;
  s += `<defs><marker id="mLock" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="5.5" markerHeight="5.5" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#b85a2b"/></marker></defs>`;
  s += `<rect x="10" y="6" width="1090" height="204" rx="14" fill="#fafafa" stroke="#bfbfbf" stroke-width="2.5"/>`;
  s += `<text x="555" y="36" text-anchor="middle" font-size="20" font-weight="800" fill="#404040">Redis keyspace = ONE flat dictionary (no tables, no folders, no namespaces)</text>`;
  items.forEach(([k, v, tag, m], i) => {
    const col = i % 3, row = Math.floor(i / 3);
    const x = 30 + col * 356, y = 52 + row * 78;
    s += `<rect x="${x}" y="${y}" width="336" height="66" rx="10" fill="#fff" stroke="${m}" stroke-width="2.5"/>`;
    s += `<rect x="${x + 234}" y="${y + 8}" width="92" height="24" rx="6" fill="${m}" fill-opacity=".14"/>`;
    s += `<text x="${x + 280}" y="${y + 25}" text-anchor="middle" font-size="16" font-weight="700" fill="${m}">${tag}</text>`;
    s += `<text x="${x + 14}" y="${y + 28}" font-size="17" font-weight="800" fill="#262626" font-family="Menlo,monospace">${k}</text>`;
    s += `<text x="${x + 14}" y="${y + 53}" font-size="16" fill="#555" font-family="Menlo,monospace">${v}</text>`;
  });
  s += `<rect x="70" y="238" width="970" height="42" rx="10" fill="#fff7ef" stroke="#e08a1e" stroke-width="2"/>`;
  s += `<path d="M555,238 L555,213" stroke="#b85a2b" stroke-width="2.5" marker-end="url(#mLock)"/>`;
  s += `<text x="555" y="265" text-anchor="middle" font-size="19" font-weight="700" fill="#9a4a12">The colons in user:1042:name mean nothing to Redis — it is just a 14-byte string key.</text>`;
  return s + '</svg>';
};

/* SVG 2: Ba giá trị trả về của TTL (>0, -1, -2). */
const ttlStates = () => `<svg viewBox="0 0 1110 226" width="1110" height="226" font-family="Arial">
  <g>
    <rect x="10" y="8" width="346" height="210" rx="14" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="3"/>
    <circle cx="72" cy="64" r="28" fill="#2f7d4f" fill-opacity=".15" stroke="#2f7d4f" stroke-width="2.5"/>
    <path d="M72,48 L72,64 L84,70" fill="none" stroke="#1f6b40" stroke-width="3" stroke-linecap="round"/>
    <text x="118" y="60" font-size="28" font-weight="800" fill="#1f6b40" font-family="Menlo,monospace">&gt; 0 (e.g. 28)</text>
    <text x="118" y="88" font-size="18" font-weight="700" fill="#262626">Counting down</text>
    <text x="32" y="138" font-size="18" fill="#404040">Seconds remaining before</text>
    <text x="32" y="164" font-size="18" fill="#404040">Redis deletes the key.</text>
    <text x="32" y="198" font-size="16" font-weight="700" fill="#1f6b40">Normal expiring key</text>
  </g>
  <g>
    <rect x="382" y="8" width="346" height="210" rx="14" fill="#fff7ef" stroke="#e08a1e" stroke-width="3"/>
    <circle cx="444" cy="64" r="28" fill="#e08a1e" fill-opacity=".15" stroke="#e08a1e" stroke-width="2.5"/>
    <text x="444" y="75" text-anchor="middle" font-size="34" font-weight="800" fill="#b85a2b">∞</text>
    <text x="490" y="60" font-size="30" font-weight="800" fill="#b85a2b" font-family="Menlo,monospace">-1</text>
    <text x="490" y="88" font-size="18" font-weight="700" fill="#262626">Exists · no expiry</text>
    <text x="404" y="138" font-size="18" fill="#404040">The key IS in Redis, and</text>
    <text x="404" y="164" font-size="18" fill="#404040">it will stay until deleted.</text>
    <text x="404" y="198" font-size="16" font-weight="700" fill="#b85a2b">Immortal key (after PERSIST)</text>
  </g>
  <g>
    <rect x="754" y="8" width="346" height="210" rx="14" fill="#fdf0ee" stroke="#c0392b" stroke-width="3"/>
    <rect x="788" y="38" width="52" height="52" rx="10" fill="none" stroke="#c0392b" stroke-width="2.5" stroke-dasharray="6 4"/>
    <text x="814" y="74" text-anchor="middle" font-size="28" font-weight="800" fill="#c0392b">?</text>
    <text x="860" y="60" font-size="30" font-weight="800" fill="#c0392b" font-family="Menlo,monospace">-2</text>
    <text x="860" y="88" font-size="18" font-weight="700" fill="#262626">Does not exist</text>
    <text x="776" y="138" font-size="18" fill="#404040">The key is missing or has</text>
    <text x="776" y="164" font-size="18" fill="#404040">already expired and gone.</text>
    <text x="776" y="198" font-size="16" font-weight="700" fill="#a52a1d">Missing key (NOT immortal!)</text>
  </g>
</svg>`;

/* SVG 3: Cuộc đua ở ứng dụng vs INCR nguyên tử trên máy chủ 1 luồng. */
const atomicIncr = () => `<svg viewBox="0 0 1110 335" width="1110" height="335" font-family="Arial">
  <defs>
    <marker id="mRed" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#c0392b"/></marker>
    <marker id="mGrn" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#2f7d4f"/></marker>
  </defs>
  <!-- Trái: app race condition -->
  <rect x="10" y="8" width="530" height="318" rx="14" fill="#fdf0ee" stroke="#c0392b" stroke-width="2.5"/>
  <text x="275" y="42" text-anchor="middle" font-size="21" font-weight="800" fill="#a52a1d">App code: counter = counter + 1</text>
  <text x="275" y="66" text-anchor="middle" font-size="16" fill="#666">Initial value = 10 · two processes run together</text>
  <rect x="30" y="86" width="145" height="46" rx="8" fill="#fff" stroke="#c0392b" stroke-width="2"/>
  <text x="102" y="115" text-anchor="middle" font-size="17" font-weight="700" fill="#333">A reads 10</text>
  <line x1="175" y1="109" x2="210" y2="109" stroke="#c0392b" stroke-width="2.5" marker-end="url(#mRed)"/>
  <rect x="214" y="86" width="130" height="46" rx="8" fill="#fff" stroke="#c0392b" stroke-width="2"/>
  <text x="279" y="115" text-anchor="middle" font-size="17" fill="#333">10 + 1 = 11</text>
  <line x1="344" y1="109" x2="379" y2="109" stroke="#c0392b" stroke-width="2.5" marker-end="url(#mRed)"/>
  <rect x="383" y="86" width="137" height="46" rx="8" fill="#fff" stroke="#c0392b" stroke-width="2"/>
  <text x="451" y="115" text-anchor="middle" font-size="17" font-weight="700" fill="#a52a1d">writes 11</text>

  <rect x="30" y="152" width="145" height="46" rx="8" fill="#fff" stroke="#c0392b" stroke-width="2"/>
  <text x="102" y="181" text-anchor="middle" font-size="17" font-weight="700" fill="#333">B reads 10</text>
  <line x1="175" y1="175" x2="210" y2="175" stroke="#c0392b" stroke-width="2.5" marker-end="url(#mRed)"/>
  <rect x="214" y="152" width="130" height="46" rx="8" fill="#fff" stroke="#c0392b" stroke-width="2"/>
  <text x="279" y="181" text-anchor="middle" font-size="17" fill="#333">10 + 1 = 11</text>
  <line x1="344" y1="175" x2="379" y2="175" stroke="#c0392b" stroke-width="2.5" marker-end="url(#mRed)"/>
  <rect x="383" y="152" width="137" height="46" rx="8" fill="#fff" stroke="#c0392b" stroke-width="2"/>
  <text x="451" y="181" text-anchor="middle" font-size="17" font-weight="700" fill="#a52a1d">writes 11</text>

  <rect x="30" y="222" width="490" height="84" rx="10" fill="#fff" stroke="#e3a59c" stroke-width="2"/>
  <text x="275" y="256" text-anchor="middle" font-size="21" font-weight="800" fill="#c0392b">Result = 11 (expected 12!)</text>
  <text x="275" y="286" text-anchor="middle" font-size="17" fill="#555">One increment silently vanished — classic lost update</text>

  <!-- Phải: Redis atomic INCR -->
  <rect x="570" y="8" width="530" height="318" rx="14" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="835" y="42" text-anchor="middle" font-size="21" font-weight="800" fill="#1f6b40">Redis: INCR (one command at a time)</text>
  <text x="835" y="66" text-anchor="middle" font-size="16" fill="#666">Single-threaded server serialises every command</text>

  <rect x="595" y="102" width="215" height="82" rx="10" fill="#fff" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="702" y="135" text-anchor="middle" font-size="18" font-weight="800" fill="#1f6b40">1. Client A: INCR</text>
  <text x="702" y="165" text-anchor="middle" font-size="18" fill="#333" font-family="Menlo,monospace">10 → 11</text>

  <line x1="812" y1="143" x2="854" y2="143" stroke="#2f7d4f" stroke-width="3.5" marker-end="url(#mGrn)"/>

  <rect x="860" y="102" width="215" height="82" rx="10" fill="#fff" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="967" y="135" text-anchor="middle" font-size="18" font-weight="800" fill="#1f6b40">2. Client B: INCR</text>
  <text x="967" y="165" text-anchor="middle" font-size="18" fill="#333" font-family="Menlo,monospace">11 → 12</text>

  <rect x="595" y="222" width="480" height="84" rx="10" fill="#fff" stroke="#9fd0b2" stroke-width="2"/>
  <text x="835" y="256" text-anchor="middle" font-size="21" font-weight="800" fill="#1f6b40">10,000 clients → exact 10,000</text>
  <text x="835" y="286" text-anchor="middle" font-size="17" fill="#555">No locks · no transactions · no lost updates</text>
</svg>`;

/* SVG 4: Hàng đợi List — RPUSH đầu phải, LPOP đầu trái. */
const listDiagram = () => `<svg viewBox="0 0 1110 132" width="1110" height="132" font-family="Arial">
  <defs>
    <marker id="mLstL" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#b85a2b"/></marker>
    <marker id="mLstR" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#2f7d4f"/></marker>
  </defs>
  <!-- LPOP trái -->
  <rect x="10" y="34" width="180" height="64" rx="10" fill="#fff7ef" stroke="#e08a1e" stroke-width="2.5"/>
  <text x="100" y="61" text-anchor="middle" font-size="19" font-weight="800" fill="#b85a2b" font-family="Menlo,monospace">LPOP</text>
  <text x="100" y="85" text-anchor="middle" font-size="16" fill="#555">pop head (0)</text>
  <line x1="274" y1="66" x2="196" y2="66" stroke="#b85a2b" stroke-width="3.5" marker-end="url(#mLstL)"/>
  <!-- Khung List -->
  <rect x="278" y="10" width="554" height="112" rx="14" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <text x="555" y="36" text-anchor="middle" font-size="18" font-weight="800" fill="#245077">queue:emails  (ordered List)</text>
  <rect x="302" y="48" width="236" height="58" rx="9" fill="#fff" stroke="#336791" stroke-width="2"/>
  <text x="420" y="72" text-anchor="middle" font-size="16" font-weight="700" fill="#888">index 0 (head)</text>
  <text x="420" y="95" text-anchor="middle" font-size="18" font-weight="700" fill="#262626" font-family="Menlo,monospace">"welcome:1042"</text>
  <text x="555" y="84" text-anchor="middle" font-size="22" font-weight="800" fill="#336791">→</text>
  <rect x="572" y="48" width="236" height="58" rx="9" fill="#fff" stroke="#336791" stroke-width="2"/>
  <text x="690" y="72" text-anchor="middle" font-size="16" font-weight="700" fill="#888">index 1 (tail / -1)</text>
  <text x="690" y="95" text-anchor="middle" font-size="18" font-weight="700" fill="#262626" font-family="Menlo,monospace">"digest:1042"</text>
  <!-- RPUSH phải -->
  <line x1="914" y1="66" x2="838" y2="66" stroke="#2f7d4f" stroke-width="3.5" marker-end="url(#mLstR)"/>
  <rect x="920" y="34" width="180" height="64" rx="10" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="1010" y="61" text-anchor="middle" font-size="19" font-weight="800" fill="#1f6b40" font-family="Menlo,monospace">RPUSH</text>
  <text x="1010" y="85" text-anchor="middle" font-size="16" fill="#555">append tail</text>
</svg>`;

/* SVG 5: Set lọc trùng tự động và kiểm tra O(1). */
const setDiagram = () => `<svg viewBox="0 0 1110 138" width="1110" height="138" font-family="Arial">
  <defs><marker id="mSet" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#336791"/></marker></defs>
  <!-- Đầu vào SADD -->
  <rect x="10" y="14" width="290" height="110" rx="12" fill="#fff7ef" stroke="#e08a1e" stroke-width="2.5"/>
  <text x="155" y="40" text-anchor="middle" font-size="18" font-weight="800" fill="#b85a2b">SADD input</text>
  <rect x="26" y="54" width="76" height="36" rx="8" fill="#fff" stroke="#2f7d4f" stroke-width="2"/>
  <text x="64" y="78" text-anchor="middle" font-size="17" font-weight="700" fill="#262626" font-family="Menlo,monospace">1042</text>
  <rect x="114" y="54" width="76" height="36" rx="8" fill="#fff" stroke="#2f7d4f" stroke-width="2"/>
  <text x="152" y="78" text-anchor="middle" font-size="17" font-weight="700" fill="#262626" font-family="Menlo,monospace">2091</text>
  <rect x="202" y="54" width="82" height="36" rx="8" fill="#fdf0ee" stroke="#c0392b" stroke-width="2" stroke-dasharray="5 3"/>
  <text x="243" y="78" text-anchor="middle" font-size="17" font-weight="700" fill="#c0392b" font-family="Menlo,monospace" text-decoration="line-through">1042</text>
  <text x="243" y="112" text-anchor="middle" font-size="16" font-weight="700" fill="#c0392b">dup ignored</text>
  <!-- Mũi tên 1 -->
  <line x1="304" y1="69" x2="368" y2="69" stroke="#336791" stroke-width="3.5" marker-end="url(#mSet)"/>
  <!-- Thùng Set -->
  <rect x="374" y="10" width="346" height="118" rx="20" fill="#eef4fa" stroke="#336791" stroke-width="3"/>
  <text x="547" y="38" text-anchor="middle" font-size="19" font-weight="800" fill="#245077">post:77:likes  (Set)</text>
  <rect x="424" y="50" width="108" height="42" rx="21" fill="#fff" stroke="#336791" stroke-width="2.5"/>
  <text x="478" y="77" text-anchor="middle" font-size="19" font-weight="800" fill="#262626" font-family="Menlo,monospace">1042</text>
  <rect x="560" y="50" width="108" height="42" rx="21" fill="#fff" stroke="#336791" stroke-width="2.5"/>
  <text x="614" y="77" text-anchor="middle" font-size="19" font-weight="800" fill="#262626" font-family="Menlo,monospace">2091</text>
  <text x="547" y="116" text-anchor="middle" font-size="16" fill="#555">SCARD = 2 · unordered &amp; unique</text>
  <!-- Mũi tên 2 -->
  <line x1="724" y1="69" x2="784" y2="69" stroke="#336791" stroke-width="3.5" marker-end="url(#mSet)"/>
  <!-- Kiểm tra SISMEMBER -->
  <rect x="790" y="14" width="310" height="110" rx="12" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="945" y="44" text-anchor="middle" font-size="18" font-weight="800" fill="#1f6b40">SISMEMBER … 1042</text>
  <text x="945" y="78" text-anchor="middle" font-size="24" font-weight="800" fill="#1f6b40" font-family="Menlo,monospace">(integer) 1</text>
  <text x="945" y="108" text-anchor="middle" font-size="16" fill="#555">membership check in O(1)</text>
</svg>`;

/* SVG 6: Bảng xếp hạng Sorted Set (đặt trong cột phải 435px). */
const zsetDiagram = () => `<svg viewBox="0 0 430 330" width="430" height="330" font-family="Arial">
  <rect x="6" y="6" width="418" height="318" rx="14" fill="#fafafa" stroke="#bfbfbf" stroke-width="2.5"/>
  <text x="215" y="38" text-anchor="middle" font-size="20" font-weight="800" fill="#245077">leaderboard (Sorted Set)</text>
  <text x="215" y="62" text-anchor="middle" font-size="16" fill="#666">every member has a score · kept ordered</text>
  <!-- #1 dave -->
  <rect x="24" y="82" width="382" height="58" rx="10" fill="#fff7ef" stroke="#e08a1e" stroke-width="2.5"/>
  <text x="42" y="117" font-size="19" font-weight="800" fill="#b85a2b">#1  dave</text>
  <rect x="180" y="96" width="142" height="28" rx="6" fill="#e08a1e" fill-opacity=".85"/>
  <text x="392" y="117" text-anchor="end" font-size="19" font-weight="800" fill="#262626" font-family="Menlo,monospace">2310</text>
  <!-- #2 bob -->
  <rect x="24" y="152" width="382" height="66" rx="10" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="42" y="182" font-size="19" font-weight="800" fill="#1f6b40">#2  bob</text>
  <rect x="180" y="164" width="128" height="26" rx="6" fill="#2f7d4f" fill-opacity=".85"/>
  <text x="392" y="183" text-anchor="end" font-size="18" font-weight="800" fill="#1f6b40" font-family="Menlo,monospace">2080</text>
  <text x="42" y="207" font-size="16" fill="#1f6b40" font-weight="700">ZINCRBY +100: 1980 → 2080</text>
  <!-- #3 alice -->
  <rect x="24" y="230" width="382" height="52" rx="10" fill="#eef4fa" stroke="#336791" stroke-width="2"/>
  <text x="42" y="262" font-size="19" font-weight="800" fill="#336791">#3  alice</text>
  <rect x="180" y="242" width="96" height="26" rx="6" fill="#336791" fill-opacity=".75"/>
  <text x="392" y="262" text-anchor="end" font-size="19" font-weight="800" fill="#262626" font-family="Menlo,monospace">1520</text>
  <text x="215" y="308" text-anchor="middle" font-size="16" font-weight="700" fill="#555">ZREVRANGE 0 1 → top 2 highest scores</text>
</svg>`;

/* SVG 7: Hash như một cuốn từ điển nhỏ dưới 1 khoá (đặt trong cột phải 435px). */
const hashDiagram = () => `<svg viewBox="0 0 430 335" width="430" height="335" font-family="Arial">
  <rect x="6" y="6" width="418" height="323" rx="14" fill="#fff" stroke="#336791" stroke-width="3"/>
  <rect x="6" y="6" width="418" height="54" rx="14" fill="#336791"/>
  <rect x="6" y="42" width="418" height="18" fill="#336791"/>
  <text x="215" y="41" text-anchor="middle" font-size="21" font-weight="800" fill="#fff" font-family="Menlo,monospace">user:1042  (Hash)</text>
  <!-- Field 1 -->
  <rect x="24" y="78" width="128" height="56" rx="8" fill="#eef4fa" stroke="#336791" stroke-width="2"/>
  <text x="88" y="112" text-anchor="middle" font-size="18" font-weight="800" fill="#245077" font-family="Menlo,monospace">name</text>
  <text x="168" y="112" text-anchor="middle" font-size="22" font-weight="700" fill="#888">→</text>
  <rect x="184" y="78" width="222" height="56" rx="8" fill="#fafafa" stroke="#bfbfbf" stroke-width="2"/>
  <text x="295" y="112" text-anchor="middle" font-size="19" font-weight="700" fill="#262626">"Cường"</text>
  <!-- Field 2 -->
  <rect x="24" y="148" width="128" height="56" rx="8" fill="#eef4fa" stroke="#336791" stroke-width="2"/>
  <text x="88" y="182" text-anchor="middle" font-size="18" font-weight="800" fill="#245077" font-family="Menlo,monospace">plan</text>
  <text x="168" y="182" text-anchor="middle" font-size="22" font-weight="700" fill="#888">→</text>
  <rect x="184" y="148" width="222" height="56" rx="8" fill="#fff7ef" stroke="#e08a1e" stroke-width="2.5"/>
  <text x="295" y="175" text-anchor="middle" font-size="19" font-weight="800" fill="#b85a2b" font-family="Menlo,monospace">"pro"</text>
  <text x="295" y="196" text-anchor="middle" font-size="16" fill="#666">read via HGET</text>
  <!-- Field 3 -->
  <rect x="24" y="218" width="128" height="56" rx="8" fill="#eef4fa" stroke="#336791" stroke-width="2"/>
  <text x="88" y="252" text-anchor="middle" font-size="18" font-weight="800" fill="#245077" font-family="Menlo,monospace">logins</text>
  <text x="168" y="252" text-anchor="middle" font-size="22" font-weight="700" fill="#888">→</text>
  <rect x="184" y="218" width="222" height="56" rx="8" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="295" y="245" text-anchor="middle" font-size="19" font-weight="800" fill="#1f6b40" font-family="Menlo,monospace">41 → 42</text>
  <text x="295" y="266" text-anchor="middle" font-size="16" fill="#1f6b40">HINCRBY +1</text>
  <text x="215" y="309" text-anchor="middle" font-size="16" font-weight="700" fill="#555">Touch 1 field without reading the rest</text>
</svg>`;

/* SVG 8: Đổi mã hoá nội bộ listpack -> hashtable. */
const encodingDiagram = () => `<svg viewBox="0 0 1110 290" width="1110" height="290" font-family="Arial">
  <defs><marker id="mEnc" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="8" markerHeight="8" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#e08a1e"/></marker></defs>
  <!-- Trái: listpack -->
  <rect x="10" y="10" width="424" height="270" rx="14" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="3"/>
  <text x="222" y="44" text-anchor="middle" font-size="23" font-weight="800" fill="#1f6b40">listpack  (small hash)</text>
  <text x="222" y="70" text-anchor="middle" font-size="17" fill="#555">One compact contiguous array in RAM</text>
  <!-- Dải ô liên tiếp -->
  <g font-family="Menlo,monospace" font-size="16" font-weight="700">
    <rect x="26" y="92" width="66" height="52" fill="#fff" stroke="#2f7d4f" stroke-width="2"/><text x="59" y="124" text-anchor="middle" fill="#245077">name</text>
    <rect x="92" y="92" width="76" height="52" fill="#e6f4ea" stroke="#2f7d4f" stroke-width="2"/><text x="130" y="124" text-anchor="middle" fill="#262626">Cường</text>
    <rect x="168" y="92" width="58" height="52" fill="#fff" stroke="#2f7d4f" stroke-width="2"/><text x="197" y="124" text-anchor="middle" fill="#245077">plan</text>
    <rect x="226" y="92" width="50" height="52" fill="#e6f4ea" stroke="#2f7d4f" stroke-width="2"/><text x="251" y="124" text-anchor="middle" fill="#262626">pro</text>
    <rect x="276" y="92" width="84" height="52" fill="#fff" stroke="#2f7d4f" stroke-width="2"/><text x="318" y="124" text-anchor="middle" fill="#245077">logins</text>
    <rect x="360" y="92" width="58" height="52" fill="#e6f4ea" stroke="#2f7d4f" stroke-width="2"/><text x="389" y="124" text-anchor="middle" fill="#262626">42</text>
  </g>
  <text x="222" y="182" text-anchor="middle" font-size="18" font-weight="700" fill="#1f6b40">Scanned linearly — zero hash pointers</text>
  <text x="222" y="212" text-anchor="middle" font-size="17" fill="#404040">Faster &amp; far smaller than a hash table</text>
  <text x="222" y="240" text-anchor="middle" font-size="17" fill="#404040">when entries are small and few</text>

  <!-- Giữa: ngưỡng chuyển -->
  <text x="555" y="76" text-anchor="middle" font-size="18" font-weight="800" fill="#b85a2b">Crosses threshold:</text>
  <text x="555" y="102" text-anchor="middle" font-size="17" font-weight="700" fill="#404040">value &gt; 64 bytes</text>
  <text x="555" y="126" text-anchor="middle" font-size="17" font-weight="700" fill="#404040">OR &gt; 512 fields</text>
  <line x1="446" y1="150" x2="658" y2="150" stroke="#e08a1e" stroke-width="5" marker-end="url(#mEnc)"/>
  <text x="555" y="182" text-anchor="middle" font-size="18" font-weight="800" fill="#b85a2b">Silent switch!</text>
  <text x="555" y="208" text-anchor="middle" font-size="16" fill="#666">same commands</text>
  <text x="555" y="230" text-anchor="middle" font-size="16" fill="#666">same results</text>

  <!-- Phải: hashtable -->
  <rect x="676" y="10" width="424" height="270" rx="14" fill="#eef4fa" stroke="#336791" stroke-width="3"/>
  <text x="888" y="44" text-anchor="middle" font-size="23" font-weight="800" fill="#245077">hashtable  (large hash)</text>
  <text x="888" y="70" text-anchor="middle" font-size="17" fill="#555">Hash buckets + pointers + entry headers</text>
  <!-- Cột bucket + mũi tên tới node -->
  <g font-family="Menlo,monospace" font-size="16">
    <rect x="706" y="88" width="52" height="32" fill="#336791" stroke="#245077" stroke-width="1.5"/><text x="732" y="110" text-anchor="middle" fill="#fff">[0]</text>
    <rect x="706" y="120" width="52" height="32" fill="#336791" stroke="#245077" stroke-width="1.5"/><text x="732" y="142" text-anchor="middle" fill="#fff">[1]</text>
    <rect x="706" y="152" width="52" height="32" fill="#336791" stroke="#245077" stroke-width="1.5"/><text x="732" y="174" text-anchor="middle" fill="#fff">[2]</text>
    <rect x="706" y="184" width="52" height="32" fill="#336791" stroke="#245077" stroke-width="1.5"/><text x="732" y="206" text-anchor="middle" fill="#fff">[3]</text>
    <line x1="758" y1="104" x2="812" y2="104" stroke="#336791" stroke-width="2.5"/>
    <rect x="814" y="90" width="256" height="28" rx="6" fill="#fff" stroke="#336791" stroke-width="2"/><text x="826" y="109" fill="#262626">name → "Cường"</text>
    <line x1="758" y1="136" x2="812" y2="136" stroke="#336791" stroke-width="2.5"/>
    <rect x="814" y="122" width="256" height="28" rx="6" fill="#fff3c4" stroke="#e08a1e" stroke-width="2"/><text x="826" y="141" fill="#9a4a12">bio → "a fairly long…"</text>
    <line x1="758" y1="168" x2="812" y2="168" stroke="#336791" stroke-width="2.5"/>
    <rect x="814" y="154" width="256" height="28" rx="6" fill="#fff" stroke="#336791" stroke-width="2"/><text x="826" y="173" fill="#262626">plan → "pro"</text>
    <line x1="758" y1="200" x2="812" y2="200" stroke="#336791" stroke-width="2.5"/>
    <rect x="814" y="186" width="256" height="28" rx="6" fill="#fff" stroke="#336791" stroke-width="2"/><text x="826" y="205" fill="#262626">logins → "42"</text>
  </g>
  <text x="888" y="256" text-anchor="middle" font-size="18" font-weight="800" fill="#245077">Often 5–10× more RAM (312 B here)</text>
</svg>`;

/* SVG 9: KEYS * chặn luồng duy nhất vs SCAN xen kẽ theo mẻ nhỏ. */
const keysVsScan = () => `<svg viewBox="0 0 1110 308" width="1110" height="308" font-family="Arial">
  <!-- Làn trên: KEYS * chặn -->
  <rect x="10" y="8" width="1090" height="138" rx="14" fill="#fdf0ee" stroke="#c0392b" stroke-width="2.5"/>
  <text x="30" y="38" font-size="20" font-weight="800" fill="#a52a1d">❌  KEYS *  on 2,000,000 keys — blocks the single thread</text>
  <rect x="30" y="52" width="600" height="52" rx="8" fill="#c0392b"/>
  <text x="330" y="85" text-anchor="middle" font-size="20" font-weight="800" fill="#fff">KEYS * walks entire keyspace (freezes for seconds!)</text>
  <rect x="646" y="52" width="128" height="52" rx="8" fill="#fff" stroke="#c0392b" stroke-width="2" stroke-dasharray="5 3"/>
  <text x="710" y="84" text-anchor="middle" font-size="17" font-weight="700" fill="#a52a1d">API waits</text>
  <rect x="786" y="52" width="144" height="52" rx="8" fill="#fff" stroke="#c0392b" stroke-width="2" stroke-dasharray="5 3"/>
  <text x="858" y="84" text-anchor="middle" font-size="17" font-weight="700" fill="#a52a1d">Worker waits</text>
  <rect x="942" y="52" width="140" height="52" rx="8" fill="#fff" stroke="#c0392b" stroke-width="2" stroke-dasharray="5 3"/>
  <text x="1012" y="84" text-anchor="middle" font-size="17" font-weight="700" fill="#a52a1d">Healthcheck</text>
  <text x="30" y="130" font-size="17" font-weight="700" fill="#a52a1d">Connection pools time out → monitoring declares the site DOWN</text>

  <!-- Làn dưới: SCAN xen kẽ -->
  <rect x="10" y="162" width="1090" height="138" rx="14" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="30" y="192" font-size="20" font-weight="800" fill="#1f6b40">✅  SCAN 0 MATCH user:* COUNT 100 — small cursor batches</text>
  <g font-size="17" font-weight="700">
    <rect x="30" y="206" width="110" height="52" rx="8" fill="#2f7d4f"/><text x="85" y="238" text-anchor="middle" fill="#fff">SCAN #1</text>
    <rect x="150" y="206" width="128" height="52" rx="8" fill="#eef4fa" stroke="#336791" stroke-width="2"/><text x="214" y="238" text-anchor="middle" fill="#245077">API GET</text>
    <rect x="288" y="206" width="110" height="52" rx="8" fill="#2f7d4f"/><text x="343" y="238" text-anchor="middle" fill="#fff">SCAN #2</text>
    <rect x="408" y="206" width="144" height="52" rx="8" fill="#eef4fa" stroke="#336791" stroke-width="2"/><text x="480" y="238" text-anchor="middle" fill="#245077">Worker INCR</text>
    <rect x="562" y="206" width="110" height="52" rx="8" fill="#2f7d4f"/><text x="617" y="238" text-anchor="middle" fill="#fff">SCAN #3</text>
    <rect x="682" y="206" width="140" height="52" rx="8" fill="#eef4fa" stroke="#336791" stroke-width="2"/><text x="752" y="238" text-anchor="middle" fill="#245077">Healthcheck</text>
    <rect x="832" y="206" width="110" height="52" rx="8" fill="#2f7d4f"/><text x="887" y="238" text-anchor="middle" fill="#fff">SCAN → 0</text>
    <rect x="952" y="206" width="130" height="52" rx="8" fill="#eef4fa" stroke="#336791" stroke-width="2"/><text x="1017" y="238" text-anchor="middle" fill="#245077">API GET</text>
  </g>
  <text x="30" y="284" font-size="17" font-weight="700" fill="#1f6b40">Slower in total, invisible to everyone else · use DBSIZE when you only need the count</text>
</svg>`;

/* Icon nét mảnh dùng cho icards trên slide 2. */
const icKey = iconSvg('<circle cx="8" cy="15" r="4"/><path d="M11 12l9-9M17 6l2 2M14 9l2 2"/>', '#336791');
const icClk = iconSvg('<circle cx="12" cy="13" r="8"/><path d="M12 9v4l2.5 1.5M9 2h6"/>', '#e08a1e');
const icCnt = iconSvg('<path d="M4 17l5-5 4 4 7-7"/><path d="M15 9h5v5"/>', '#2f7d4f');
const icBox = iconSvg('<rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/>', '#336791');
const icCpu = iconSvg('<rect x="6" y="6" width="12" height="12" rx="2"/><path d="M9 2v4M15 2v4M9 18v4M15 18v4M2 9h4M2 15h4M18 9h4M18 15h4"/>', '#b85a2b');
const icShd = iconSvg('<path d="M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6z"/><path d="M9 12l2 2 4-4"/>', '#c0392b');

export const slides = lamDeck({ chuong: 'Section 0 — What Redis solves', bai: '0.3' }, [
  {
    cover: true,
    t: 'Your first five minutes',
    sub: 'Fifteen commands in redis-cli — keys, expiry, atomic counters,<br>five core structures, hidden encodings, and production safety.',
  },

  {
    t: 'What you will touch in 15 commands',
    body: `${icards([
      [icKey, 'Flat keyspace', `Store, read, check, and delete keys — and why colons in ${c('user:1042:name')} are for humans.`],
      [icClk, 'Key expiry (TTL)', `Auto-delete sessions with ${c('EX')}, ${c('PERSIST')}, ${c('KEEPTTL')} — and avoid mixing up ${c('-1')} and ${c('-2')}.`],
      [icCnt, 'Atomic counters', `Run ${c('INCR')} from 10,000 concurrent clients and still get exact 10,000, with zero locks.`],
      [icBox, 'Five core types', 'String, Hash, List, Set, Sorted Set — pick the right one by the question you ask.'],
      [icCpu, 'Hidden encodings', `Watch ${c('OBJECT ENCODING')} switch silently from ${c('listpack')} to ${c('hashtable')} as data grows.`],
      [icShd, 'Production safety', `Never run ${c('KEYS *')} or ${c('FLUSHALL')} in prod — use ${c('SCAN')}, ${c('UNLINK')}, and ${c('DBSIZE')}.`],
    ], 3, { fs: 18 })}
${box('One real session, every idea in the course', 'Run these 15 commands in order on a real Redis server and you touch every topic Chapters 1–5 expand on. All outputs in this deck are copied directly from a real run.', 'lam')}`,
  },

  {
    t: 'Everyday analogy: one flat wall of lockers',
    body: `${flatLockers()}
${two(
  box('What Redis sees', 'One giant <b>flat dictionary</b>: key → value. No tables, no folders, no hierarchy — just strings pointing to values in RAM.', 'lam'),
  box('Why teams still write colons', `A pattern like ${c('entity:id:field')} helps humans read keys and lets ${c('SCAN --pattern')} find groups. Pick one on day one — renaming keys later is expensive (Chapter 2).`, 'xanh')
)}`,
  },

  {
    t: 'Keys and values: your first five commands',
    body: `${runRedis(`redis-cli
127.0.0.1:6379> SET user:1042:name "Cường"
127.0.0.1:6379> GET user:1042:name
127.0.0.1:6379> EXISTS user:1042:name user:9999:name
127.0.0.1:6379> TYPE user:1042:name
127.0.0.1:6379> DEL user:1042:name`, `OK
"C\\xc6\\xb0\\xe1\\xbb\\x9dng"
(integer) 1
string
(integer) 1`, { hl: [2, 4], hlOut: [2, 3] })}
${two(
  box('Why the escaped UTF-8 bytes?', 'Redis strings are binary-safe UTF-8 byte sequences. The CLI escapes non-ASCII bytes by default; your app library decodes <b>"Cường"</b> back cleanly.', 'lam'),
  box('EXISTS and DEL return counts', `${c('EXISTS')} checked two keys and returned <b>1</b> (only ${c('user:1042:name')} existed). ${c('TYPE')} reports <b>string</b>; ${c('DEL')} returns <b>1</b> key removed.`, 'xanh')
)}`,
  },

  {
    t: 'Expiry: the feature people underuse',
    body: `${runRedis(`127.0.0.1:6379> SET session:8f21ac '{"uid":1042}' EX 30
127.0.0.1:6379> TTL session:8f21ac
127.0.0.1:6379> PERSIST session:8f21ac
127.0.0.1:6379> TTL session:8f21ac
127.0.0.1:6379> EXPIRE session:8f21ac 30
127.0.0.1:6379> SET session:8f21ac '{"uid":1042}' KEEPTTL`, `OK
(integer) 28
(integer) 1
(integer) -1
(integer) 1
OK`, { hl: [1, 3, 6], hlOut: [2, 4] })}
${two(
  box('PERSIST vs EXPIRE', `${c('EX 30')} sets a 30s lifetime. ${c('PERSIST')} strips the timer (TTL → <b>-1</b>); ${c('EXPIRE')} adds it back.`, 'lam'),
  box('Why KEEPTTL matters', `Plain ${c('SET')} wipes any existing TTL. Pass ${c('KEEPTTL')} to update the value and keep the timer.`, '')
)}`,
  },

  {
    t: 'Memorise the three return values of TTL',
    body: `${ttlStates()}
${vsd(
  `<p style="font-size:20px;margin:0"><b>Conflating -1 and -2 in code</b></p><p style="font-size:19px;margin:6px 0 0">${c('if (ttl < 0) treatAsMissing()')}</p><p style="font-size:19px;margin:6px 0 0">A missing key (${c('-2')}) and an immortal key (${c('-1')}) look similar, so your app silently misbehaves.</p>`,
  `<p style="font-size:20px;margin:0"><b>Handle all three states explicitly</b></p><p style="font-size:19px;margin:6px 0 0">${c('ttl === -2')} → key does not exist<br>${c('ttl === -1')} → key exists, no expiry set</p><p style="font-size:19px;margin:6px 0 0">${c('ttl >= 0')} → seconds remaining before expiry.</p>`,
  '✗ Common bug',
  '✓ Safe check'
)}`,
  },

  {
    t: 'Atomic counters: INCR, INCRBY, INCRBYFLOAT',
    body: `${runRedis(`127.0.0.1:6379> INCR page:home:views
127.0.0.1:6379> INCRBY page:home:views 10
127.0.0.1:6379> INCRBYFLOAT cart:1042:total 19.99
127.0.0.1:6379> GET page:home:views`, `(integer) 1
(integer) 11
"19.99"
"11"`, { hl: [1, 3], hlOut: [1, 2, 3] })}
<ul style="font-size:22px">
<li>A missing key starts at <b>0</b>, so the first ${c('INCR')} returns <b>1</b> — no initialization step needed</li>
<li>Counters are still stored as strings: ${c('GET')} returns ${c('"11"')}, and ${c('INCRBYFLOAT')} adds decimals like ${c('19.99')}</li>
</ul>
${box('Why rate limiters and job counters live here', `${c('INCR')} is <b>read-modify-write in one atomic command</b> — no locks, no transactions, and no lost updates.`, 'xanh')}`,
  },

  {
    t: 'Why INCR is never a race condition',
    body: `${atomicIncr()}
${box('One command at a time (Chapter 1)', `In application code, ${c('counter = counter + 1')} across two processes reads stale values and loses increments. Redis runs <b>one command to completion</b> before starting the next — making ${c('INCR')} atomic by design.`, 'lam')}`,
  },

  {
    t: 'Lists: ordered queues from either end',
    body: `${listDiagram()}
${runRedis(`127.0.0.1:6379> RPUSH queue:emails "welcome:1042" "digest:1042"
127.0.0.1:6379> LRANGE queue:emails 0 -1
127.0.0.1:6379> LPOP queue:emails`, `(integer) 2
1) "welcome:1042"
2) "digest:1042"
"welcome:1042"`, { hl: [1, 3], hlOut: [2, 3, 4] })}
${box('When to reach for a List', `Use a List whenever <b>arrival order</b> matters: FIFO queues (${c('RPUSH')} + ${c('LPOP')}), recent-items feeds, and capped logs. ${c('LRANGE 0 -1')} reads from head to tail.`, 'lam')}`,
  },

  {
    t: 'Sets: unique groups & O(1) membership',
    body: `${setDiagram()}
${runRedis(`127.0.0.1:6379> SADD post:77:likes 1042 2091 1042
127.0.0.1:6379> SCARD post:77:likes
127.0.0.1:6379> SISMEMBER post:77:likes 1042`, `(integer) 2
(integer) 2
(integer) 1`, { hl: [1, 3], hlOut: [1, 3] })}
${box('When to reach for a Set', `Notice ${c('1042')} was passed twice — Redis kept only one, so ${c('SADD')} and ${c('SCARD')} both return <b>2</b>. Ideal for uniqueness, fast membership checks, and intersections between groups.`, 'xanh')}`,
  },

  {
    t: 'Sorted sets: always ranked by score',
    body: `${two(
      cot(
        runRedis(`127.0.0.1:6379> ZADD leaderboard 1520 alice \\
  1980 bob 2310 dave
127.0.0.1:6379> ZREVRANGE leaderboard 0 1 WITHSCORES
127.0.0.1:6379> ZSCORE leaderboard bob
127.0.0.1:6379> ZINCRBY leaderboard 100 bob`, `…
1) "dave"
2) "2310"
3) "bob"
4) "1980"
"1980"
"2080"`, { hl: [3, 5], hlOut: [2, 3, 7] }),
        cap('ZREVRANGE returns highest scores first; ZINCRBY updates bob’s score atomically.')
      ),
      zsetDiagram(),
      'r64'
    )}
${box('The powerful one', 'A <b>Sorted Set</b> pairs Set uniqueness with an ordered numeric score — powering leaderboards, priority queues, time windows, and delayed jobs.', 'lam')}`,
  },

  {
    t: 'Hashes: a small dictionary under one key',
    body: `${two(
      cot(
        runRedis(`127.0.0.1:6379> HSET user:1042 name "Cường" \\
  plan pro logins 41
127.0.0.1:6379> HGET user:1042 plan
127.0.0.1:6379> HINCRBY user:1042 logins 1
127.0.0.1:6379> HGETALL user:1042`, `(integer) 3
"pro"
(integer) 42
1) "name"
2) "C\\xc6\\xb0\\xe1\\xbb\\x9dng"
3) "plan"
4) "pro"
5) "logins"
6) "42"`, { hl: [3, 4], hlOut: [2, 3, 9] })
      ),
      hashDiagram(),
      'r64'
    )}
${box('Why a Hash beats a JSON blob', `Read ${c('plan')} or increment ${c('logins')} directly with ${c('HGET')} / ${c('HINCRBY')} without touching the other fields — and small hashes enjoy compact ${c('listpack')} storage.`, 'xanh')}`,
  },

  {
    t: 'Pick a data structure by the question you ask',
    body: `${bang(
      ['Question you ask of the data', 'Structure', 'Starter commands', 'Typical jobs'],
      [
        ['"What is the value of X?"', `<b>String</b>`, `${c('SET')} · ${c('GET')} · ${c('INCR')}`, 'Default choice — cache, sessions, counters'],
        ['"What are the fields of X?"', `<b>Hash</b>`, `${c('HSET')} · ${c('HGET')} · ${c('HINCRBY')}`, 'Objects updated one field at a time'],
        ['"In what order did these arrive?"', `<b>List</b>`, `${c('RPUSH')} · ${c('LPOP')} · ${c('LRANGE')}`, 'Queues, recent-items feeds, capped logs'],
        ['"Is X in this group, & how many?"', `<b>Set</b>`, `${c('SADD')} · ${c('SCARD')} · ${c('SISMEMBER')}`, 'Uniqueness, likes, group intersections'],
        ['"What are top N, & X’s rank?"', `<b>Sorted set</b>`, `${c('ZADD')} · ${c('ZREVRANGE')} · ${c('ZINCRBY')}`, 'Leaderboards, priority queues, delayed jobs'],
      ],
      { crit: true, co: 19 }
    )}
${box('Chapters 3–5 go deeper', 'Each of these five gets a full chapter — plus specialized Redis types this starter list leaves out: <b>Bitmaps</b>, <b>HyperLogLog</b>, <b>Geo</b>, and <b>Streams</b>.', 'lam')}`,
  },

  {
    t: 'Look at how Redis is actually storing it',
    body: `${runRedis(`127.0.0.1:6379> OBJECT ENCODING user:1042
127.0.0.1:6379> HSET user:1042 bio "a fairly long biography string that \\
  pushes this hash past the listpack threshold of 64 bytes per value"
127.0.0.1:6379> OBJECT ENCODING user:1042
127.0.0.1:6379> MEMORY USAGE user:1042
127.0.0.1:6379> DBSIZE`, `"listpack"
(integer) 1
"hashtable"
(integer) 312
(integer) 7`, { hl: [1, 4, 5], hlOut: [1, 3, 4] })}
${two(
  box('Encoding switched underneath you', `Before adding ${c('bio')}, ${c('user:1042')} was a <b>listpack</b>. One long field pushed it over 64 bytes and Redis silently converted it to a <b>hashtable</b>.`, 'xanh'),
  box('Inspecting memory & size', `${c('MEMORY USAGE')} reports actual bytes in RAM (<b>312</b> bytes here). ${c('DBSIZE')} returns total keys (<b>7</b>) instantly without scanning.`, 'lam')
)}`,
  },

  {
    t: 'Redis’s most useful trick: listpack → hashtable',
    body: `${encodingDiagram()}
${two(
  box('Same API, radically different RAM', 'Your commands and results never change, yet the memory footprint jumps — often <b>5–10×</b> (measured in Chapter 5 and Node.js 12.3).', 'lam'),
  box('Why "just use a hash" is good advice', `Keeping small objects in compact hashes saves huge RAM. When memory surprises you, check <span style="white-space:nowrap">${c('OBJECT ENCODING')}</span> first.`, 'xanh')
)}`,
  },

  {
    t: 'Production pitfall: KEYS * freezes everyone',
    body: `${keysVsScan()}
${box('A theme that runs through the whole course', `<b>In a single-threaded server, one slow command is everyone’s slow command.</b> ${c('KEYS *')} works instantly on 40 dev keys — and causes a genuine outage on 2 million production keys.`, 'do2')}`,
  },

  {
    t: 'Never run on production — and safe replacements',
    body: `${vsd(
      `<p style="font-size:19px;margin:0">${c('KEYS *')} — scans the entire keyspace in one blocking call; freezes API, workers, and healthchecks.</p><p style="font-size:19px;margin:8px 0 0">${c('FLUSHALL')} — deletes <b>every key in every DB</b> instantly, with no confirmation and no undo.</p>`,
      `<p style="font-size:19px;margin:0">${c('SCAN 0 MATCH user:* COUNT 100')} (or ${c("redis-cli --scan --pattern 'user:*'")}) — cursor batches, non-blocking.</p><p style="font-size:19px;margin:8px 0 0">${c('SCAN')} + ${c('UNLINK')} — delete only what you meant; ${c('UNLINK')} frees huge keys in a background thread (Ch 2).</p>`,
      '✗ Never run on production',
      '✓ Safe replacements'
    )}
${runRedis(`127.0.0.1:6379> SCAN 0 MATCH 'user:*' COUNT 100
127.0.0.1:6379> INFO keyspace`, `1) "0"
2) 1) "user:1042"
db0:keys=7,expires=1,avg_ttl=27412`, { hlOut: [1, 3] })}
${cap('Cursor "0" means the scan is complete. INFO keyspace reports 7 keys, 1 with expiry, and average TTL in ms.')}`,
  },

  {
    t: 'Exercise: practice your first commands',
    body: `<p style="margin:0;font-size:22px">Try these four mini-tasks in ${c('redis-cli')} (or on Code Lab), then predict the last output before running it:</p>
${steps([
  `Store a session key with a <b>30s TTL</b>, check ${c('TTL')}, then update its value without wiping the expiry.`,
  `Increment a view counter from scratch to <b>11</b> using ${c('INCR')} and ${c('INCRBY')}.`,
  `Add likes ${c('1042 2091 1042')} to a Set and rank three players in a Sorted Set; fetch the <b>top 2</b>.`,
  `Create a 3-field Hash, run ${c('OBJECT ENCODING')}, add a <b>&gt;64-byte</b> value, and run ${c('OBJECT ENCODING')} again.`,
])}
${box('Answer & prediction', `<div style="display:flex;flex-direction:column;gap:4px">
<div><b>1)</b> ${c('SET ... EX 30')} → ${c('TTL')} → ${c('SET ... KEEPTTL')} (updates value, keeps timer)</div>
<div><b>2)</b> ${c('INCR')} → <b>1</b> (missing key starts at 0), then ${c('INCRBY ... 10')} → <b>11</b></div>
<div><b>3)</b> ${c('SADD')} returns <b>2</b> (duplicate ignored); ${c('ZREVRANGE ... 0 1 WITHSCORES')} → top 2</div>
<div><b>4)</b> ${c('OBJECT ENCODING')} starts as <b>listpack</b> and silently flips to <b>hashtable</b> (&gt;64 B)</div>
</div>`, 'xanh')}
${box('Bonus safety check', `Finish with ${c("SCAN 0 MATCH 'user:*' COUNT 100")} and ${c('INFO keyspace')} — never ${c('KEYS *')}.`, 'lam')}`,
  },

  {
    t: 'Check yourself',
    to: true,
    giua: true,
    body: `<ol>
<li>Do the colons in ${c('user:1042:name')} create folders or tables in Redis — and why use them anyway?</li>
<li>${c('TTL')} returns <b>-1</b> for one key and <b>-2</b> for another. What is the difference?</li>
<li>Why is ${c('KEYS *')} harmless in dev yet dangerous in production — and what replaces it?</li>
</ol>
${box('Answers', `1) No — the keyspace is one flat dictionary; colons are a human convention for readability and <span style="white-space:nowrap">${c('SCAN --pattern')}</span>. 2) <b>-1</b> = key exists with no expiry (immortal); <b>-2</b> = key does not exist at all. 3) Redis is single-threaded, so ${c('KEYS *')} blocks every client across millions of keys; use ${c('SCAN')} (or ${c('DBSIZE')} for counts).`, 'xanh')}`,
  },

  {
    t: 'Summary & what comes next',
    to: true,
    giua: true,
    body: `<ul>
<li><b>Flat keyspace</b>: colons are a human convention — pick one consistently on day one</li>
<li><b>TTL</b> returns seconds, <b>-1</b> (no expiry), or <b>-2</b> (missing) — never mix up the last two</li>
<li><b>INCR</b> is atomic because Redis runs one command at a time — zero locks, zero lost updates</li>
<li>Pick by your question (<b>String · Hash · List · Set · Sorted Set</b>); watch <span style="white-space:nowrap">${c('OBJECT ENCODING')}</span></li>
<li>Never run ${c('KEYS *')} or ${c('FLUSHALL')} in prod — use ${c('SCAN')}, ${c('UNLINK')}, and ${c('DBSIZE')}</li>
</ul>
${box('Practice & connected lesson', 'Graded drills on Code Lab: <b>cuongthai.com/code-lab/redis</b> · Connected: <b>Node.js 12.3 — Picking the right structure is worth 95× the RAM</b>.', 'lam')}`,
  },
]);
