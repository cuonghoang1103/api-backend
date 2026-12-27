/**
 * rds-04-2 — Redis · Chapter 4 · Lesson 4.2 "Sets: membership and set algebra" (slide EN, kiểu FU).
 * Nguồn: content/courses/redis › rd-4-2-set (bai-web.html). Mọi lệnh và output đều lấy nguyên từ bài web.
 */
import { lamDeck, redisCli, term, runRedis, bang, two, cot, box, steps, cards, icards, iconSvg, vsd, c } from './_rds-chung.mjs';

export const deck = {
  key: 'rds-04-2',
  code: 'RDS 4.2',
  title: 'Sets: membership and set algebra',
  sub: 'O(1) membership · intset/listpack/hashtable · SSCAN · SRANDMEMBER/SPOP · SINTER',
};

/* SVG 1: Quét danh sách O(N) vs tra Redis Set O(1). */
const vipGuestList = () => `<svg viewBox="0 0 1110 275" width="1110" height="275" font-family="Arial">
  <defs><marker id="ar1" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#b85a2b"/></marker>
  <marker id="ar1g" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#2f7d4f"/></marker></defs>
  <rect x="10" y="8" width="515" height="258" rx="14" fill="#fdf0ee" stroke="#c0392b" stroke-width="2.5"/>
  <text x="267" y="42" text-anchor="middle" font-size="22" font-weight="800" fill="#a52a1d">Scanning a plain list — O(N)</text>
  <rect x="38" y="64" width="210" height="30" rx="6" fill="#fff" stroke="#e3a59c" stroke-width="2"/><text x="143" y="85" text-anchor="middle" font-size="17" fill="#555" font-family="Menlo,monospace">user:11  ✗</text>
  <rect x="38" y="102" width="210" height="30" rx="6" fill="#fff" stroke="#e3a59c" stroke-width="2"/><text x="143" y="123" text-anchor="middle" font-size="17" fill="#555" font-family="Menlo,monospace">user:87  ✗</text>
  <rect x="38" y="140" width="210" height="30" rx="6" fill="#fff" stroke="#e3a59c" stroke-width="2"/><text x="143" y="161" text-anchor="middle" font-size="17" fill="#555" font-family="Menlo,monospace">…  (millions)</text>
  <rect x="38" y="178" width="210" height="30" rx="6" fill="#fff3c4" stroke="#e08a1e" stroke-width="2"/><text x="143" y="199" text-anchor="middle" font-size="17" font-weight="700" fill="#333" font-family="Menlo,monospace">user:42  ✓</text>
  <text x="274" y="96" font-size="18" fill="#555">10 items → fast</text>
  <text x="274" y="134" font-size="18" font-weight="700" fill="#a52a1d">10M items → slow!</text>
  <text x="274" y="172" font-size="18" fill="#555">app loads rows first</text>
  <text x="267" y="244" text-anchor="middle" font-size="18" fill="#a52a1d" font-weight="700">Checks entries one by one until found</text>

  <line x1="534" y1="138" x2="574" y2="138" stroke="#b85a2b" stroke-width="4" marker-end="url(#ar1)"/>

  <rect x="585" y="8" width="515" height="258" rx="14" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="842" y="42" text-anchor="middle" font-size="22" font-weight="800" fill="#1f6b40">Redis Set — O(1) membership</text>
  <rect x="608" y="106" width="168" height="54" rx="10" fill="#fff" stroke="#336791" stroke-width="2.5"/>
  <text x="692" y="139" text-anchor="middle" font-size="19" font-weight="700" fill="#245077" font-family="Menlo,monospace">user:42 ?</text>
  <line x1="778" y1="133" x2="836" y2="133" stroke="#2f7d4f" stroke-width="3.5" marker-end="url(#ar1g)"/>
  <text x="807" y="120" text-anchor="middle" font-size="16" font-weight="700" fill="#1f6b40">hash</text>
  <rect x="844" y="64" width="234" height="142" rx="10" fill="#fff" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="961" y="92" text-anchor="middle" font-size="16" fill="#888" font-family="Menlo,monospace">bucket 0: …</text>
  <rect x="858" y="106" width="206" height="44" rx="8" fill="#d8f2e2" stroke="#2f7d4f" stroke-width="2"/>
  <text x="961" y="134" text-anchor="middle" font-size="19" font-weight="800" fill="#1f6b40" font-family="Menlo,monospace">user:42 → 1</text>
  <text x="961" y="182" text-anchor="middle" font-size="16" fill="#888" font-family="Menlo,monospace">bucket N: …</text>
  <text x="842" y="244" text-anchor="middle" font-size="18" fill="#1f6b40" font-weight="700">10 or 10M members → same nanoseconds</text>
</svg>`;

/* SVG 2: Ba kiểu mã hoá và thước đo byte tỉ lệ. */
const encodingBars = () => `<svg viewBox="0 0 1110 210" width="1110" height="210" font-family="Arial">
  <rect x="6" y="8" width="1098" height="58" rx="10" fill="#f1f9f4" stroke="#9fd0b2" stroke-width="2"/>
  <text x="24" y="44" font-size="21" font-weight="800" fill="#1f6b40">intset</text>
  <rect x="148" y="20" width="38" height="34" fill="#fff" stroke="#2f7d4f" stroke-width="1.8"/><text x="167" y="43" text-anchor="middle" font-size="16" font-family="Menlo,monospace" fill="#333">1</text>
  <rect x="186" y="20" width="38" height="34" fill="#fff" stroke="#2f7d4f" stroke-width="1.8"/><text x="205" y="43" text-anchor="middle" font-size="16" font-family="Menlo,monospace" fill="#333">2</text>
  <rect x="224" y="20" width="44" height="34" fill="#fff" stroke="#2f7d4f" stroke-width="1.8"/><text x="246" y="43" text-anchor="middle" font-size="16" font-family="Menlo,monospace" fill="#333">42</text>
  <rect x="268" y="20" width="62" height="34" fill="#fff" stroke="#2f7d4f" stroke-width="1.8"/><text x="299" y="43" text-anchor="middle" font-size="16" font-family="Menlo,monospace" fill="#333">1000</text>
  <rect x="370" y="24" width="56" height="26" rx="5" fill="#2f7d4f"/>
  <text x="440" y="44" font-size="18" fill="#333"><tspan font-weight="700">~8 B / member</tspan> · sorted array, binary search</text>

  <rect x="6" y="76" width="1098" height="58" rx="10" fill="#fff7ef" stroke="#e3c9ae" stroke-width="2"/>
  <text x="24" y="112" font-size="21" font-weight="800" fill="#b85a2b">listpack</text>
  <rect x="148" y="88" width="182" height="34" rx="5" fill="#fff" stroke="#e08a1e" stroke-width="1.8"/>
  <text x="239" y="111" text-anchor="middle" font-size="16" font-family="Menlo,monospace" fill="#333">alice|bob|carol</text>
  <rect x="370" y="92" width="115" height="26" rx="5" fill="#e08a1e"/>
  <text x="498" y="112" font-size="18" fill="#333"><tspan font-weight="700">flat buffer</tspan> · linear scan, cache-friendly (7.2+)</text>

  <rect x="6" y="144" width="1098" height="58" rx="10" fill="#eef4fa" stroke="#c9dbec" stroke-width="2"/>
  <text x="24" y="180" font-size="21" font-weight="800" fill="#245077">hashtable</text>
  <rect x="148" y="156" width="84" height="34" rx="5" fill="#fff" stroke="#336791" stroke-width="1.8"/><text x="190" y="179" text-anchor="middle" font-size="16" font-family="Menlo,monospace" fill="#245077">entry</text>
  <line x1="232" y1="173" x2="256" y2="173" stroke="#336791" stroke-width="2.5"/>
  <rect x="258" y="156" width="72" height="34" rx="5" fill="#fff" stroke="#336791" stroke-width="1.8"/><text x="294" y="179" text-anchor="middle" font-size="16" font-family="Menlo,monospace" fill="#245077">robj</text>
  <rect x="370" y="160" width="420" height="26" rx="5" fill="#336791"/>
  <text x="802" y="180" font-size="18" fill="#333"><tspan font-weight="700">60–90 B / member</tspan> (+ data)</text>
</svg>`;

/* SVG 3: Chuyển mã hoá một chiều và vĩnh viễn. */
const oneWayPromo = () => `<svg viewBox="0 0 1110 235" width="1110" height="235" font-family="Arial">
  <defs><marker id="ar3" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#b85a2b"/></marker>
  <marker id="ar3r" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#c0392b"/></marker></defs>
  <path d="M145,56 Q555,-14 965,56" fill="none" stroke="#b85a2b" stroke-width="3" marker-end="url(#ar3)"/>
  <rect x="455" y="4" width="200" height="28" rx="6" fill="#fff"/><text x="555" y="24" text-anchor="middle" font-size="17" font-weight="700" fill="#b85a2b">&gt; 512 integers</text>

  <rect x="20" y="60" width="250" height="100" rx="12" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="3"/>
  <text x="145" y="96" text-anchor="middle" font-size="24" font-weight="800" fill="#1f6b40">intset</text>
  <text x="145" y="124" text-anchor="middle" font-size="17" fill="#555">all integers · ≤ 512</text>
  <text x="145" y="148" text-anchor="middle" font-size="17" font-weight="700" fill="#1f6b40">~8 B / member</text>

  <line x1="272" y1="110" x2="424" y2="110" stroke="#b85a2b" stroke-width="3.5" marker-end="url(#ar3)"/>
  <text x="348" y="96" text-anchor="middle" font-size="16" font-weight="700" fill="#b85a2b">add non-int</text>

  <rect x="430" y="60" width="250" height="100" rx="12" fill="#fff7ef" stroke="#e08a1e" stroke-width="3"/>
  <text x="555" y="96" text-anchor="middle" font-size="24" font-weight="800" fill="#b85a2b">listpack</text>
  <text x="555" y="124" text-anchor="middle" font-size="17" fill="#555">≤ 128 items · ≤ 64 B</text>
  <text x="555" y="148" text-anchor="middle" font-size="17" font-weight="700" fill="#b85a2b">Redis 7.2+ flat block</text>

  <line x1="682" y1="110" x2="834" y2="110" stroke="#b85a2b" stroke-width="3.5" marker-end="url(#ar3)"/>
  <text x="758" y="96" text-anchor="middle" font-size="16" font-weight="700" fill="#b85a2b">&gt; 128 or &gt; 64 B</text>

  <rect x="840" y="60" width="250" height="100" rx="12" fill="#eef4fa" stroke="#336791" stroke-width="3"/>
  <text x="965" y="96" text-anchor="middle" font-size="24" font-weight="800" fill="#245077">hashtable</text>
  <text x="965" y="124" text-anchor="middle" font-size="17" fill="#555">dictEntry + robj</text>
  <text x="965" y="148" text-anchor="middle" font-size="17" font-weight="700" fill="#245077">60–90 B / member</text>

  <path d="M965,164 L965,192 L152,192 L152,168" fill="none" stroke="#c0392b" stroke-width="3" stroke-dasharray="8 6" marker-end="url(#ar3r)"/>
  <rect x="260" y="174" width="590" height="40" rx="8" fill="#fdf0ee" stroke="#c0392b" stroke-width="2"/>
  <text x="555" y="201" text-anchor="middle" font-size="19" font-weight="800" fill="#a52a1d">✗  SREM back to 3 items? NEVER converts back!</text>
</svg>`;

/* SVG 4: Dòng thời gian luồng đơn SMEMBERS chặn vs SSCAN xen kẽ. */
const sscanTimeline = () => `<svg viewBox="0 0 1110 235" width="1110" height="235" font-family="Arial">
  <text x="8" y="54" font-size="20" font-weight="800" fill="#a52a1d">SMEMBERS</text>
  <rect x="148" y="14" width="952" height="66" rx="10" fill="#f8f9fa" stroke="#d0d7de" stroke-width="2"/>
  <rect x="158" y="24" width="68" height="46" rx="6" fill="#336791"/><text x="192" y="53" text-anchor="middle" font-size="16" font-weight="700" fill="#fff">GET</text>
  <rect x="234" y="24" width="760" height="46" rx="6" fill="#c0392b"/>
  <text x="614" y="54" text-anchor="middle" font-size="20" font-weight="800" fill="#fff">SMEMBERS huge (2,000,000) — 1.847 s BLOCKED</text>
  <rect x="1002" y="24" width="88" height="46" rx="6" fill="#336791"/><text x="1046" y="53" text-anchor="middle" font-size="16" font-weight="700" fill="#fff">wait…</text>
  <text x="624" y="104" text-anchor="middle" font-size="17" font-weight="700" fill="#a52a1d">Single-threaded server stalls — every other client &amp; page load waits</text>

  <text x="8" y="168" font-size="20" font-weight="800" fill="#1f6b40">SSCAN</text>
  <rect x="148" y="128" width="952" height="66" rx="10" fill="#f8f9fa" stroke="#d0d7de" stroke-width="2"/>
  <rect x="158" y="138" width="116" height="46" rx="6" fill="#2f7d4f"/><text x="216" y="167" text-anchor="middle" font-size="16" font-weight="700" fill="#fff">SSCAN 0</text>
  <rect x="282" y="138" width="72" height="46" rx="6" fill="#336791"/><text x="318" y="167" text-anchor="middle" font-size="16" font-weight="700" fill="#fff">GET</text>
  <rect x="362" y="138" width="86" height="46" rx="6" fill="#336791"/><text x="405" y="167" text-anchor="middle" font-size="16" font-weight="700" fill="#fff">SADD</text>
  <rect x="456" y="138" width="136" height="46" rx="6" fill="#2f7d4f"/><text x="524" y="167" text-anchor="middle" font-size="16" font-weight="700" fill="#fff">SSCAN c1</text>
  <rect x="600" y="138" width="114" height="46" rx="6" fill="#336791"/><text x="657" y="167" text-anchor="middle" font-size="16" font-weight="700" fill="#fff">SISMEM</text>
  <rect x="722" y="138" width="136" height="46" rx="6" fill="#2f7d4f"/><text x="790" y="167" text-anchor="middle" font-size="16" font-weight="700" fill="#fff">SSCAN c2</text>
  <rect x="866" y="138" width="76" height="46" rx="6" fill="#336791"/><text x="904" y="167" text-anchor="middle" font-size="16" font-weight="700" fill="#fff">SET</text>
  <rect x="950" y="138" width="140" height="46" rx="6" fill="#2f7d4f"/><text x="1020" y="167" text-anchor="middle" font-size="16" font-weight="700" fill="#fff">→ 0 (done)</text>
  <text x="624" y="218" text-anchor="middle" font-size="17" font-weight="700" fill="#1f6b40">Small O(1)-ish steps interleave cleanly with live traffic until cursor returns 0</text>
</svg>`;

/* SVG 5: Ba biểu đồ Venn cho SINTER, SDIFF, SUNION. */
const vennDiagrams = () => `<svg viewBox="0 0 1110 195" width="1110" height="195" font-family="Arial">
  <defs>
    <clipPath id="clA1"><circle cx="143" cy="102" r="62"/></clipPath>
    <clipPath id="clA2"><circle cx="523" cy="102" r="62"/></clipPath>
  </defs>

  <rect x="4" y="4" width="346" height="186" rx="12" fill="#fff" stroke="#9fd0b2" stroke-width="2"/>
  <text x="177" y="28" text-anchor="middle" font-size="20" font-weight="800" fill="#1f6b40">SINTER (in common)</text>
  <circle cx="143" cy="102" r="62" fill="#f7f7f7" stroke="#888" stroke-width="2"/>
  <circle cx="211" cy="102" r="62" fill="#f7f7f7" stroke="#888" stroke-width="2"/>
  <circle cx="211" cy="102" r="62" fill="#2f7d4f" fill-opacity=".35" clip-path="url(#clA1)"/>
  <circle cx="143" cy="102" r="62" fill="none" stroke="#2f7d4f" stroke-width="2.2"/>
  <circle cx="211" cy="102" r="62" fill="none" stroke="#2f7d4f" stroke-width="2.2"/>
  <text x="64" y="54" font-size="16" font-weight="700" fill="#555">alice</text>
  <text x="260" y="54" font-size="16" font-weight="700" fill="#555">bob</text>
  <text x="112" y="96" text-anchor="middle" font-size="16" fill="#999">bob</text>
  <text x="112" y="118" text-anchor="middle" font-size="16" fill="#999">erin</text>
  <text x="177" y="96" text-anchor="middle" font-size="16" font-weight="800" fill="#14532d">carol</text>
  <text x="177" y="118" text-anchor="middle" font-size="16" font-weight="800" fill="#14532d">dave</text>
  <text x="242" y="108" text-anchor="middle" font-size="16" fill="#999">frank</text>
  <text x="177" y="182" text-anchor="middle" font-size="16" font-weight="700" fill="#1f6b40">→ {carol, dave}</text>

  <rect x="382" y="4" width="346" height="186" rx="12" fill="#fff" stroke="#e3c9ae" stroke-width="2"/>
  <text x="555" y="28" text-anchor="middle" font-size="20" font-weight="800" fill="#b85a2b">SDIFF (alice only)</text>
  <circle cx="523" cy="102" r="62" fill="#e08a1e" fill-opacity=".32" stroke="#e08a1e" stroke-width="2.2"/>
  <circle cx="591" cy="102" r="62" fill="#fff" stroke="#888" stroke-width="2"/>
  <circle cx="523" cy="102" r="62" fill="none" stroke="#e08a1e" stroke-width="2.2"/>
  <text x="444" y="54" font-size="16" font-weight="700" fill="#555">alice</text>
  <text x="640" y="54" font-size="16" font-weight="700" fill="#555">bob</text>
  <text x="492" y="96" text-anchor="middle" font-size="16" font-weight="800" fill="#8a3d0a">bob</text>
  <text x="492" y="118" text-anchor="middle" font-size="16" font-weight="800" fill="#8a3d0a">erin</text>
  <text x="557" y="96" text-anchor="middle" font-size="16" fill="#999">carol</text>
  <text x="557" y="118" text-anchor="middle" font-size="16" fill="#999">dave</text>
  <text x="622" y="108" text-anchor="middle" font-size="16" fill="#999">frank</text>
  <text x="555" y="182" text-anchor="middle" font-size="16" font-weight="700" fill="#b85a2b">→ {bob, erin}</text>

  <rect x="760" y="4" width="346" height="186" rx="12" fill="#fff" stroke="#c9dbec" stroke-width="2"/>
  <text x="933" y="28" text-anchor="middle" font-size="20" font-weight="800" fill="#245077">SUNION (either)</text>
  <circle cx="901" cy="102" r="62" fill="#336791" fill-opacity=".24" stroke="#336791" stroke-width="2.2"/>
  <circle cx="969" cy="102" r="62" fill="#336791" fill-opacity=".24" stroke="#336791" stroke-width="2.2"/>
  <text x="822" y="54" font-size="16" font-weight="700" fill="#555">alice</text>
  <text x="1018" y="54" font-size="16" font-weight="700" fill="#555">bob</text>
  <text x="870" y="96" text-anchor="middle" font-size="16" font-weight="700" fill="#1e3f5c">bob</text>
  <text x="870" y="118" text-anchor="middle" font-size="16" font-weight="700" fill="#1e3f5c">erin</text>
  <text x="935" y="96" text-anchor="middle" font-size="16" font-weight="700" fill="#1e3f5c">carol</text>
  <text x="935" y="118" text-anchor="middle" font-size="16" font-weight="700" fill="#1e3f5c">dave</text>
  <text x="1000" y="108" text-anchor="middle" font-size="16" font-weight="700" fill="#1e3f5c">frank</text>
  <text x="933" y="182" text-anchor="middle" font-size="16" font-weight="700" fill="#245077">→ all 5 members</text>
</svg>`;

/* SVG 6: SQL 500-ID wishlist vs Redis SMISMEMBER. */
const sqlVsRedis = () => `<svg viewBox="0 0 1110 256" width="1110" height="256" font-family="Arial">
  <defs><marker id="ar6r" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#c0392b"/></marker>
  <marker id="ar6g" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#2f7d4f"/></marker></defs>

  <rect x="6" y="8" width="1098" height="108" rx="14" fill="#fdf0ee" stroke="#e3a59c" stroke-width="2.5"/>
  <rect x="28" y="34" width="96" height="56" rx="10" fill="#fff" stroke="#c0392b" stroke-width="2"/>
  <text x="76" y="69" text-anchor="middle" font-size="20" font-weight="800" fill="#a52a1d">App</text>
  <line x1="126" y1="62" x2="246" y2="62" stroke="#c0392b" stroke-width="3" marker-end="url(#ar6r)"/>
  <text x="186" y="49" text-anchor="middle" font-size="16" font-weight="700" fill="#a52a1d">500 IDs</text>
  <rect x="254" y="22" width="470" height="80" rx="10" fill="#fff" stroke="#c0392b" stroke-width="2"/>
  <text x="489" y="53" text-anchor="middle" font-size="19" font-weight="800" fill="#a52a1d">SQL: 500 queries OR WHERE id IN (…500…)</text>
  <text x="489" y="83" text-anchor="middle" font-size="17" fill="#555">500 round trips, or a planner that may struggle</text>
  <line x1="726" y1="62" x2="812" y2="62" stroke="#c0392b" stroke-width="3" marker-end="url(#ar6r)"/>
  <rect x="820" y="30" width="264" height="64" rx="10" fill="#fff" stroke="#c0392b" stroke-width="2"/>
  <text x="952" y="69" text-anchor="middle" font-size="19" font-weight="800" fill="#a52a1d">Slow / unpredictable</text>

  <rect x="6" y="138" width="1098" height="108" rx="14" fill="#f1f9f4" stroke="#9fd0b2" stroke-width="2.5"/>
  <rect x="28" y="164" width="96" height="56" rx="10" fill="#fff" stroke="#2f7d4f" stroke-width="2"/>
  <text x="76" y="199" text-anchor="middle" font-size="20" font-weight="800" fill="#1f6b40">App</text>
  <line x1="126" y1="192" x2="246" y2="192" stroke="#2f7d4f" stroke-width="3" marker-end="url(#ar6g)"/>
  <text x="186" y="179" text-anchor="middle" font-size="16" font-weight="700" fill="#1f6b40">1 call</text>
  <rect x="254" y="152" width="470" height="80" rx="10" fill="#fff" stroke="#2f7d4f" stroke-width="2"/>
  <text x="489" y="183" text-anchor="middle" font-size="18" font-weight="800" fill="#1f6b40" font-family="Menlo,monospace">SMISMEMBER wishlist:1042 id1 … id500</text>
  <text x="489" y="213" text-anchor="middle" font-size="17" fill="#555">1 round trip · O(500) hash lookups in RAM</text>
  <line x1="726" y1="192" x2="812" y2="192" stroke="#2f7d4f" stroke-width="3" marker-end="url(#ar6g)"/>
  <rect x="820" y="160" width="264" height="64" rx="10" fill="#d8f2e2" stroke="#2f7d4f" stroke-width="2"/>
  <text x="952" y="199" text-anchor="middle" font-size="19" font-weight="800" fill="#1f6b40">&lt; 1 ms · [1, 0, 1…]</text>
</svg>`;

/* SVG 7: Biểu đồ tăng trưởng RAM của set không trần vs khoá có TTL. */
const unboundedChart = () => `<svg viewBox="0 0 1110 205" width="1110" height="205" font-family="Arial">
  <line x1="82" y1="168" x2="1075" y2="168" stroke="#404040" stroke-width="3"/>
  <line x1="82" y1="168" x2="82" y2="18" stroke="#404040" stroke-width="3"/>
  <text x="580" y="196" text-anchor="middle" font-size="17" fill="#555">time (weeks / months) →</text>
  <text x="34" y="96" text-anchor="middle" font-size="17" font-weight="700" fill="#555" transform="rotate(-90 34 96)">RAM used</text>

  <path d="M88,162 L815,30" fill="none" stroke="#c0392b" stroke-width="5"/>
  <circle cx="815" cy="30" r="8" fill="#c0392b"/>
  <text x="140" y="58" font-size="18" font-weight="800" fill="#a52a1d" font-family="Menlo,monospace">seen:webhooks (1 key forever)</text>
  <rect x="832" y="12" width="250" height="38" rx="8" fill="#fdf0ee" stroke="#c0392b" stroke-width="2"/>
  <text x="957" y="37" text-anchor="middle" font-size="18" font-weight="800" fill="#a52a1d">50M members ≈ 4 GB!</text>

  <path d="M88,162 L270,126 L710,126" fill="none" stroke="#2f7d4f" stroke-width="5"/>
  <circle cx="710" cy="126" r="8" fill="#2f7d4f"/>
  <rect x="726" y="106" width="356" height="40" rx="8" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2"/>
  <text x="904" y="132" text-anchor="middle" font-size="18" font-weight="800" fill="#1f6b40">TTL expires old IDs → flat RAM</text>
  <text x="276" y="154" font-size="17" font-weight="700" fill="#1f6b40">per-event TTL or daily EXPIRE key</text>
</svg>`;

export const slides = lamDeck({ chuong: 'Chapter 4 — Lists', bai: '4.2' }, [
  { cover: true, t: 'Sets: membership<br>and set algebra', sub: 'O(1) membership, three encodings, SSCAN,<br>random draws, and server-side set math.' },

  { t: 'What you will get from this lesson', to: true, giua: true, body: `
${icards([
  [iconSvg('<circle cx="11" cy="11" r="7"/><path d="M21 21l-4.3-4.3"/><path d="M8 11h6"/>', '#336791'),
    'Everyday membership commands',
    `${c('SADD')}, ${c('SCARD')}, ${c('SISMEMBER')}, ${c('SMISMEMBER')}, ${c('SREM')} — plus why order never exists and every member is a string.`],
  [iconSvg('<rect x="3" y="4" width="18" height="4" rx="1"/><rect x="3" y="10" width="18" height="4" rx="1"/><rect x="3" y="16" width="18" height="4" rx="1"/>', '#2f7d4f'),
    'Three encodings & 10× RAM gap',
    `${c('intset')}, ${c('listpack')} (Redis 7.2+) and ${c('hashtable')} — how thresholds work and why promotion is one-way.`],
  [iconSvg('<path d="M12 2v4"/><path d="M12 18v4"/><path d="M4.9 4.9l2.8 2.8"/><path d="M16.3 16.3l2.8 2.8"/><path d="M2 12h4"/><path d="M18 12h4"/>', '#e08a1e'),
    'Safe iteration & random draws',
    `Why ${c('SMEMBERS')} stalls a single thread, how ${c('SSCAN')} avoids blocking, and ${c('SRANDMEMBER')} vs ${c('SPOP')}.`],
  [iconSvg('<circle cx="9" cy="12" r="6"/><circle cx="15" cy="12" r="6"/>', '#b85a2b'),
    'Set algebra & production traps',
    `${c('SINTER')}, ${c('SDIFF')}, ${c('SUNION')}, ${c('SINTERCARD')} (${c('LIMIT 1')}), four real patterns, and the unbounded-set trap.`],
], 2, { fs: 21 })}
${box('Core idea of the lesson', 'A Redis Set answers one question in <b>O(1)</b> — <i>“is this in there?”</i> — without your application loading a single row. Blocked users, seen IDs, role permissions, and mutual follows are all the same lookup.', 'lam')}` },

  { t: 'Everyday example first: instant guest-list check', body: `
${vipGuestList()}
<p style="font-size:22px;margin:0">A <b>Set</b> is an unordered collection of <b>unique strings</b>. Whether you ask “is this user blocked?”, “was this ID seen today?”, “does this role have this permission?”, or “do they follow each other?”, the answer is one <b>O(1)</b> lookup.</p>
${two(
  box('Zero app-side loading', 'Redis checks membership in RAM and returns <b>1</b> or <b>0</b> — your app never pulls a table or scans an array.', 'xanh'),
  box('Strict uniqueness, no order', 'Adding the same string twice is a no-op. Need sequence or rank? Use a <b>List</b> or a <b>Sorted Set</b>.', '')
)}` },

  { t: 'Everyday commands (1/2): add, count, and test', body: `
${runRedis(`redis-cli SADD tags:post:9001 redis database cache backend
redis-cli SADD tags:post:9001 redis          # already there
redis-cli SCARD tags:post:9001
redis-cli SISMEMBER tags:post:9001 cache
redis-cli SISMEMBER tags:post:9001 mongodb`, `(integer) 4
(integer) 0
(integer) 4
(integer) 1
(integer) 0`, { hl: [2, 4], hlOut: [2, 4] })}
${two(
  box('SADD returns NEW members only', `Not how many you sent: ${c('SADD k a b a')} returns <b>2</b>. That gives you a free deduplication check in one command — no prior read needed.`, 'xanh'),
  box('SISMEMBER is O(1) at any size', 'A direct hash lookup: <b>10</b> members or <b>10 million</b> take the same nanoseconds. This is the whole reason sets exist.', 'lam')
)}` },

  { t: 'Everyday commands (2/2): batch test, remove, rules', body: `
${runRedis(`redis-cli SMISMEMBER tags:post:9001 redis mongodb backend   # 6.2+
redis-cli SREM tags:post:9001 backend
redis-cli SMEMBERS tags:post:9001`, `1) (integer) 1
2) (integer) 0
3) (integer) 1
(integer) 1
1) "redis"
2) "database"
3) "cache"`, { hl: [1], hlOut: [1, 2, 3] })}
${cards([
  ['SMISMEMBER (Redis 6.2+)', 'Ask about many members in <b>one round trip</b> instead of N — same win as a pipeline (1.4), no client bookkeeping.'],
  ['Order is not a thing', 'Returned order is an encoding detail and changes when the encoding changes. Never rely on it.'],
  ['Members are always strings', `${c('SADD s 1')} and ${c('SADD s "1"')} are identical. Internal integer storage is a RAM trick, not a data type.`],
], 3)}` },

  { t: 'Three encodings — and a 10× memory difference', body: `
${encodingBars()}
${bang(['Encoding', 'When Redis picks it', 'Lookup', 'Memory cost'], [
  [c('intset'), `All members are integers and count ≤ ${c('set-max-intset-entries')} (<b>512</b>)`, 'Binary search', '<b>~8 bytes</b> / member'],
  [c('listpack'), `Redis 7.2+: non-ints, ≤ ${c('set-max-listpack-entries')} (<b>128</b>) &amp; value ≤ <b>64 B</b>`, 'Linear scan (cache-friendly)', 'Flat contiguous block'],
  [c('hashtable'), 'Any set past the thresholds above (general case)', 'True O(1) hash', '<b>60–90 B</b> / member + data'],
], { co: 18, crit: true })}` },

  { t: 'Measuring the three encodings live', body: `
${runRedis(`redis-cli DEL s1 s2 s3 >/dev/null
redis-cli SADD s1 1 2 3 42 1000 >/dev/null            # all integers, small
redis-cli SADD s2 alice bob carol >/dev/null          # strings, small
for i in $(seq 1 600); do echo "SADD s3 user:$i"; done | redis-cli --pipe >/dev/null
redis-cli OBJECT ENCODING s1
redis-cli OBJECT ENCODING s2
redis-cli OBJECT ENCODING s3
redis-cli MEMORY USAGE s1
redis-cli MEMORY USAGE s3`, `"intset"
"listpack"
"hashtable"
120
39320`, { hl: [5, 6, 7, 8, 9], hlOut: [4, 5] })}
${box('Why 39,320 bytes for 600 short strings?', `Each member in a ${c('hashtable')} carries a ${c('dictEntry')} plus a ${c('robj')} (~60–90 B overhead <i>before</i> your string). Five integers in an ${c('intset')} cost only <b>120 bytes</b> total.`, 'lam')}` },

  { t: 'Pitfall: encoding promotion is one-way', body: `
${oneWayPromo()}
${vsd(
  `<p style="font-size:19px;margin:0"><b>1. Assume SREM shrinks overhead:</b> 1M sets that briefly held 200 items stay ${c('hashtable')} forever.</p>
<p style="font-size:19px;margin:8px 0 0"><b>2. Crank thresholds way up:</b> huge ${c('listpack')} sets turn every lookup into an <b>O(N)</b> linear scan.</p>`,
  `<p style="font-size:19px;margin:0"><b>Keep defaults</b> (512 intset, 128 listpack / 64 B) so lookups stay fast.</p>
<p style="font-size:19px;margin:8px 0 0">If a set genuinely shrank for good, <b>${c('DEL')} and rebuild</b> it — or simply budget for hashtable RAM.</p>`
)}` },

  { t: 'SMEMBERS is the trap; SSCAN is the way out', body: `
${runRedis(`redis-cli DEL huge >/dev/null
python3 -c "
for i in range(2_000_000): print(f'SADD huge user:{i}')
" | redis-cli --pipe >/dev/null
redis-cli SCARD huge
time redis-cli SMEMBERS huge >/dev/null
redis-cli --latency -i 2 &                # watch what it does to everyone else
redis-cli SSCAN huge 0 COUNT 100 | head -3`, `(integer) 2000000
real	0m1.847s
1) "1441792"
2) "user:1839203"
3) "user:774411"`, { hl: [6, 8], hlOut: [2, 3] })}
${two(
  box('1.847 s freeze on a single thread', `${c('SMEMBERS')} is <b>O(N)</b> and blocks Redis (Lesson 1.1). Safe <i>only</i> on sets you know are small — nowhere else.`, 'do2'),
  box('Usually you do not need all 2M', `${c('SISMEMBER')}, ${c('SCARD')}, ${c('SINTERCARD')} and ${c('SPOP')} answer real questions without transferring anything.`, 'xanh')
)}` },

  { t: 'How SSCAN iterates without stalling Redis', body: `
${sscanTimeline()}
${cards([
  ['Opaque cursor loop', `Same contract as ${c('SCAN')} (Lesson 2.3): pass the returned cursor into the next call until Redis returns ${c('0')}.`],
  ['Mid-scan guarantees', 'Members present for the <b>entire</b> scan appear at least once; items added or removed mid-scan may or may not appear.'],
  ['Small sets ignore cursor', `On ${c('intset')} or ${c('listpack')}, ${c('SSCAN')} returns every member in one shot with cursor ${c('0')} — your loop still works.`],
], 3)}` },

  { t: 'Random members: SRANDMEMBER vs SPOP', body: `
${two(
  cot(
    redisCli(`redis-cli SADD deck A K Q J 10 9 8 7
redis-cli SRANDMEMBER deck        # peek 1
redis-cli SRANDMEMBER deck 3      # 3 distinct
redis-cli SRANDMEMBER deck -5     # 5, repeats
redis-cli SPOP deck 2             # pop 2
redis-cli SCARD deck`, { sm: true, hl: [3, 4, 5] }),
    box('The sign changes the guarantee', `<b>+N</b> = distinct (capped at set size). <b>−N</b> = with replacement (repeats allowed, can exceed size). ${c('SPOP')} removes and reads <b>atomically</b>.`, 'lam')
  ),
  term(`(integer) 8
"Q"
1) "9"
2) "A"
3) "J"
1) "K"
2) "K"
3) "8"
4) "Q"
5) "K"
1) "10"
2) "7"
(integer) 6`, { sm: true, hl: [6, 7, 10, 11, 12] }),
  'r64'
)}
${bang(['Command', 'Mutates set?', 'Repeats?', 'Best used for'], [
  [c('SRANDMEMBER k +N'), 'No (peek)', 'Never — all distinct', 'Show 3 random related posts'],
  [c('SRANDMEMBER k -N'), 'No (peek)', 'Yes (with replacement)', 'Weighted sampling, load-testing'],
  [c('SPOP k N'), '<span class="do">Yes (atomic)</span>', 'Never — removed once', 'One-time codes, raffle tickets, work items'],
], { co: 17, crit: true })}` },

  { t: 'Set algebra: SINTER, SDIFF, and SUNION', body: `
${vennDiagrams()}
${two(
  cot(
    redisCli(`redis-cli SADD follows:alice bob carol dave erin
redis-cli SADD follows:bob carol dave frank
redis-cli SINTER follows:alice follows:bob
redis-cli SDIFF follows:alice follows:bob
redis-cli SUNION follows:alice follows:bob`, { sm: true, hl: [3, 4, 5] }),
    box('Stop doing set math in app RAM', 'Do not fetch two sets over the network and filter them in JavaScript/Java — let Redis compute the result in C.', 'xanh')
  ),
  term(`1) "carol"
2) "dave"
1) "bob"
2) "erin"
1) "bob"
2) "carol"
3) "dave"
4) "erin"
5) "frank"`, { sm: true, hl: [1, 2] }),
  'r64'
)}` },

  { t: 'Set algebra at scale: SINTERCARD, LIMIT & …STORE', body: `
${runRedis(`redis-cli SINTERCARD 2 follows:alice follows:bob      # 7.0+: count only
redis-cli SINTERCARD 2 follows:alice follows:bob LIMIT 1
redis-cli SINTERSTORE common follows:alice follows:bob`, `(integer) 2
(integer) 1
(integer) 2`, { hl: [2, 3], hlOut: [2] })}
${bang(['Command', 'Complexity & behavior', 'Watch out for'], [
  [c('SINTER'), 'Iterates the <b>smallest</b> set first — 5 ∩ 5M ≈ 5 lookups', 'Two 5M sets still cost 5M lookups'],
  [`${c('SUNION')} / ${c('SDIFF')}`, '<b>O(N)</b> over total members — no shortcut possible', 'Large union builds huge reply in RAM'],
  [c('SINTERCARD … LIMIT'), 'Redis 7.0+: stops early — <b>LIMIT 1</b> = O(1) yes/no hit', 'Pass key count first (e.g. 2 keys)'],
  [`${c('SINTERSTORE')} (…STORE)`, 'Writes result to a new key — stays off the network', '<span class="do">Destination key has NO TTL</span> (Lesson 2.2)'],
], { co: 18, crit: true })}` },

  { t: 'Why put membership in Redis instead of SQL?', body: `
${sqlVsRedis()}
${two(
  box('Not a cache — a purpose-built index', '“Which of these 500 product IDs are in user 1042’s wishlist?” Redis answers in <b>one sub-millisecond call</b>, preserving the exact order you asked — a job SQL planners handle poorly.', 'xanh'),
  box('Keep set math close to the data', `Use ${c('SINTER')} for multi-tag filters and <span style="white-space:nowrap">${c('SINTERCARD … LIMIT 1')}</span> for “any mutual friend?” checks without pulling millions of IDs across the network.`, 'lam')
)}` },

  { t: 'Four real problems, one command each', body: `
${two(
  cot(
    redisCli(`# 1. Unique visitors today (exact; see 3.4 for HLL)
redis-cli SADD uv:2026-08-23 user:1042
redis-cli SCARD uv:2026-08-23
# 2. Idempotency: webhook already processed?
redis-cli SADD seen:webhooks evt_8f2a   # 1 = new
redis-cli SADD seen:webhooks evt_8f2a   # 0 = dup
# 3. Permissions: does role have capability?
redis-cli SADD perms:role:editor post.write post.edit media.upload
redis-cli SISMEMBER perms:role:editor user.delete
# 4. Tag search: tagged BOTH redis AND docker
redis-cli SADD tag:redis post:1 post:2 post:9
redis-cli SADD tag:docker post:2 post:9 post:11
redis-cli SINTER tag:redis tag:docker`, { sm: true, hl: [5, 6, 9, 13] }),
    box('One data structure, four domains', 'Exact counts, deduplication, RBAC permission checks, and multi-tag inverted indexes all collapse into O(1) set ops.', 'xanh')
  ),
  cot(
    term(`(integer) 1
(integer) 1
(integer) 1
(integer) 0
(integer) 3
(integer) 0
(integer) 3
(integer) 3
1) "post:2"
2) "post:9"`, { sm: true, hl: [3, 4, 9, 10] }),
    box('Scale warning for UV', `Exact sets grow with traffic. For millions of daily uniques where approximate counts are fine, use <b>HyperLogLog</b> (Lesson 3.4).`, 'lam')
  ),
  'r64'
)}` },

  { t: 'Production pitfall: the unbounded set', body: `
${unboundedChart()}
${vsd(
  `<p style="font-size:19px;margin:0"><b>One set bounded only by time:</b> ${c('seen:webhooks')} collects every event ID ever received → <b>50M members, 4 GB</b>, no natural eviction.</p>
<p style="font-size:19px;margin:8px 0 0">A set has no per-member TTL — it leaks RAM forever.</p>`,
  `<p style="font-size:19px;margin:0"><b>Per-event key with TTL:</b><br>${c('SET seen:evt_8f2a 1 NX EX 604800')}</p>
<p style="font-size:19px;margin:8px 0 0"><b>Rule:</b> bound sets by a real entity (tags, roles, team) or roll daily keys with ${c('EXPIRE')}. Audit with ${c('redis-cli --bigkeys')} (Ch 12).</p>`
)}` },

  { t: 'Exercise: design bounded, non-blocking sets', to: true, giua: true, body: `
${steps([
  `<b>Tag search &amp; mutual check:</b> return posts tagged both ${c('redis')} and ${c('docker')}; then check if ${c('follows:alice')} and ${c('follows:bob')} share <i>at least one</i> account without computing the full overlap.`,
  `<b>Safe iteration:</b> a production key ${c('active:users')} holds 2M IDs. Replace ${c('SMEMBERS active:users')} so other clients never stall.`,
  `<b>Fix the memory leak:</b> replace an ever-growing ${c('seen:webhooks')} set so processed webhook IDs auto-expire after 7 days (604,800 s).`,
])}
${box('Solution', `<p style="font-size:21px;margin:0">1) ${c('SINTER tag:redis tag:docker')} · ${c('SINTERCARD 2 follows:alice follows:bob LIMIT 1')}</p>
<p style="font-size:21px;margin:8px 0 0">2) ${c('SSCAN active:users 0 COUNT 100')} and loop until the returned cursor is ${c('0')}.</p>
<p style="font-size:21px;margin:8px 0 0">3) ${c('SET seen:evt_8f2a 1 NX EX 604800')} — per-event key with automatic 7-day cleanup.</p>`, 'xanh')}` },

  { t: 'Check yourself', to: true, giua: true, body: `
<ol>
<li>Why is ${c('SISMEMBER')} safe on a 2-million-member set while ${c('SMEMBERS')} can freeze the whole server?</li>
<li>A set starts with 10 integers, grows to 600 strings, and you ${c('SREM')} 595 back out. What is its encoding now — and why?</li>
<li>How do ${c('SRANDMEMBER deck 3')}, ${c('SRANDMEMBER deck -3')}, and ${c('SPOP deck 3')} differ?</li>
</ol>
${box('Answers', `1) ${c('SISMEMBER')} is O(1); ${c('SMEMBERS')} is O(N) on a single thread (1.847 s on 2M items). 2) Still ${c('hashtable')} — encoding promotion is one-way and permanent until ${c('DEL')} + rebuild. 3) ${c('+3')} peeks 3 distinct items; ${c('-3')} peeks 3 with repeats allowed; ${c('SPOP 3')} atomically removes and returns 3.`, 'xanh')}` },

  { t: 'Summary', to: true, giua: true, body: `
<ul>
<li>${c('SISMEMBER')} is <b>O(1)</b> at any size; ${c('SMEMBERS')} is <b>O(N)</b> &amp; blocks — use ${c('SSCAN')}</li>
<li>Encoding decides RAM: ${c('intset')} (~8 B/item) vs ${c('hashtable')} (60–90 B/item); promotion is <b>silent and one-way</b></li>
<li>Keep set algebra in Redis: ${c('SINTER')} iterates the smallest set; ${c('SINTERCARD … LIMIT 1')} exits early; ${c('…STORE')} keys have <b>no TTL</b></li>
<li>Sets are safe when bounded by a real entity (tags, roles), dangerous when bounded only by time — check with ${c('--bigkeys')}</li>
<li>Next: <b>4.3 — Sorted sets (ZSETs)</b>: unique members with scores and order</li>
</ul>
${box('Practice & related', 'Code Lab (tags, permissions, bounded idempotency &amp; SSCAN): <b>cuongthai.com/code-lab/redis</b> · Related: <b>Node.js 12.3</b> (RAM across data structures).', 'lam')}` },
]);
