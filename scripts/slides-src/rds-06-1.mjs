/**
 * rds-06-1 — Redis · Chapter 6 · Lesson 6.1 "The four caching patterns, and which one you have" (slide EN, kiểu FU).
 * Nguồn: ngu-canh/bai-web.html (Chapter 6 · Lesson 6.1). Output đo thật (psql vs redis-cli + INFO stats) lấy nguyên từ bài web.
 */
import { lamDeck, js, runRedis, bang, two, box, steps, cards, icards, iconSvg, hub, vsd, c } from './_rds-chung.mjs';

export const deck = {
  key: 'rds-06-1',
  code: 'RDS 6.1',
  title: 'The four caching patterns, and which one you have',
  sub: 'cache-aside · read-through · write-through · write-behind',
};

/* Icon SVG mảnh cho icards (24x24, 1 màu nhấn). */
const ico = {
  layers: (m) => iconSvg('<polygon points="12 2 2 7 12 12 22 7 12 2"/><polyline points="2 17 12 22 22 17"/><polyline points="2 12 12 17 22 12"/>', m),
  arrowR: (m) => iconSvg('<circle cx="12" cy="12" r="9"/><polyline points="12 8 16 12 12 16"/><line x1="8" y1="12" x2="16" y2="12"/>', m),
  sync: (m) => iconSvg('<polyline points="23 4 23 10 17 10"/><polyline points="1 20 1 14 7 14"/><path d="M3.5 9a9 9 0 0 1 14.8-3.4L23 10M1 14l4.7 4.4A9 9 0 0 0 20.5 15"/>', m),
  zap: (m) => iconSvg('<polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"/>', m),
  key: (m) => iconSvg('<circle cx="7.5" cy="15.5" r="5.5"/><path d="M21 2l-9.6 9.6"/><path d="M15.5 7.5l3 3"/><path d="M18 5l2.5 2.5"/>', m),
  clock: (m) => iconSvg('<circle cx="12" cy="12" r="9"/><polyline points="12 7 12 12 15 15"/>', m),
  shield: (m) => iconSvg('<path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/>', m),
  box: (m) => iconSvg('<path d="M21 16V8a2 2 0 0 0-1-1.7l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.7l7 4a2 2 0 0 0 2 0l7-4a2 2 0 0 0 1-1.7z"/><polyline points="3.3 7 12 12 20.7 7"/><line x1="12" y1="22" x2="12" y2="12"/>', m),
};

/* SVG 1 (Slide 3): Ẩn dụ đời thường — giấy nhớ trên bàn vs tủ hồ sơ tầng hầm. */
const deskVsArchiveSvg = () => `<svg viewBox="0 0 1110 295" width="1110" height="295" font-family="Arial">
  <defs>
    <marker id="dvaB" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#336791"/></marker>
    <marker id="dvaO" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#b85a2b"/></marker>
  </defs>
  <rect x="14" y="10" width="450" height="275" rx="14" fill="#fff7ef" stroke="#e08a1e" stroke-width="3"/>
  <text x="239" y="46" text-anchor="middle" font-size="21" font-weight="800" fill="#b85a2b">Desk sticky note (= Redis cache)</text>
  <rect x="148" y="68" width="114" height="106" rx="6" fill="#fff3c4" stroke="#e08a1e" stroke-width="2.5"/>
  <polygon points="236,174 262,148 262,174" fill="#e08a1e" opacity=".35"/>
  <line x1="168" y1="98" x2="242" y2="98" stroke="#9a4a12" stroke-width="4" stroke-linecap="round"/>
  <line x1="168" y1="120" x2="232" y2="120" stroke="#9a4a12" stroke-width="3" stroke-linecap="round" opacity=".7"/>
  <line x1="168" y1="142" x2="216" y2="142" stroke="#9a4a12" stroke-width="3" stroke-linecap="round" opacity=".7"/>
  <rect x="282" y="96" width="118" height="44" rx="22" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2"/>
  <text x="341" y="124" text-anchor="middle" font-size="18" font-weight="800" fill="#1f6b40">instant</text>
  <text x="239" y="210" text-anchor="middle" font-size="20" font-weight="700" fill="#262626">Right in front of you</text>
  <text x="239" y="238" text-anchor="middle" font-size="18" fill="#555">49 repeat lookups cost almost nothing</text>
  <text x="239" y="266" text-anchor="middle" font-size="17" font-weight="700" fill="#c0392b">Risk: goes stale if the address changes</text>

  <line x1="636" y1="112" x2="474" y2="112" stroke="#336791" stroke-width="3.5" marker-end="url(#dvaB)"/>
  <text x="555" y="98" text-anchor="middle" font-size="17" font-weight="700" fill="#336791">copy once</text>
  <line x1="474" y1="168" x2="636" y2="168" stroke="#b85a2b" stroke-width="3.5" stroke-dasharray="7 5" marker-end="url(#dvaO)"/>
  <text x="555" y="196" text-anchor="middle" font-size="17" font-weight="700" fill="#b85a2b">if missing</text>

  <rect x="646" y="10" width="450" height="275" rx="14" fill="#eef4fa" stroke="#336791" stroke-width="3"/>
  <text x="871" y="46" text-anchor="middle" font-size="21" font-weight="800" fill="#245077">Basement archive (= Database)</text>
  <rect x="772" y="66" width="112" height="112" rx="6" fill="#fff" stroke="#336791" stroke-width="2.5"/>
  <rect x="784" y="76" width="88" height="26" rx="3" fill="#eef4fa" stroke="#336791" stroke-width="1.8"/>
  <rect x="784" y="109" width="88" height="26" rx="3" fill="#eef4fa" stroke="#336791" stroke-width="1.8"/>
  <rect x="784" y="142" width="88" height="26" rx="3" fill="#eef4fa" stroke="#336791" stroke-width="1.8"/>
  <line x1="818" y1="89" x2="838" y2="89" stroke="#336791" stroke-width="3" stroke-linecap="round"/>
  <line x1="818" y1="122" x2="838" y2="122" stroke="#336791" stroke-width="3" stroke-linecap="round"/>
  <line x1="818" y1="155" x2="838" y2="155" stroke="#336791" stroke-width="3" stroke-linecap="round"/>
  <rect x="904" y="96" width="122" height="44" rx="22" fill="#fff7ef" stroke="#e08a1e" stroke-width="2"/>
  <text x="965" y="124" text-anchor="middle" font-size="18" font-weight="800" fill="#b85a2b">long walk</text>
  <text x="871" y="210" text-anchor="middle" font-size="20" font-weight="700" fill="#262626">Complete &amp; always accurate</text>
  <text x="871" y="238" text-anchor="middle" font-size="18" fill="#555">Durable source of truth for every record</text>
  <text x="871" y="266" text-anchor="middle" font-size="17" font-weight="700" fill="#1f6b40">Safe, durable — just slower per trip</text>
</svg>`;

/* SVG 2 (Slide 4): Thước so sánh độ trễ thật 21 ms vs 3 ms + tỉ lệ hit 95.3%. */
const latencyBarsSvg = () => `<svg viewBox="0 0 1110 138" width="1110" height="138" font-family="Arial">
  <text x="0" y="34" font-size="19" font-weight="700" fill="#b85a2b">PostgreSQL SELECT</text>
  <rect x="215" y="14" width="630" height="28" rx="6" fill="#e08a1e"/>
  <text x="860" y="35" font-size="19" font-weight="800" fill="#b85a2b">21 ms</text>
  <text x="0" y="78" font-size="19" font-weight="700" fill="#1f6b40">Redis GET</text>
  <rect x="215" y="58" width="90" height="28" rx="6" fill="#2f7d4f"/>
  <text x="320" y="79" font-size="19" font-weight="800" fill="#1f6b40">3 ms — 7× faster locally</text>
  <rect x="0" y="100" width="1110" height="36" rx="8" fill="#eef4fa" stroke="#c9dbec" stroke-width="1.5"/>
  <text x="555" y="124" text-anchor="middle" font-size="18" font-weight="700" fill="#245077">Hit rate = 184,203 / (184,203 + 9,117) = 95.3% of reads served from Redis</text>
</svg>`;

/* SVG 3 (Slide 6): Luồng Cache-aside — App ở giữa, Redis bên trái, DB bên phải (Hit vs Miss). */
const cacheAsideSvg = () => `<svg viewBox="0 0 1110 330" width="1110" height="330" font-family="Arial">
  <defs>
    <marker id="caG" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#2f7d4f"/></marker>
    <marker id="caO" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#b85a2b"/></marker>
    <marker id="caB" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#336791"/></marker>
  </defs>

  <rect x="6" y="6" width="1098" height="126" rx="12" fill="#f1f9f4" stroke="#9fd0b2" stroke-width="2"/>
  <text x="24" y="34" font-size="18" font-weight="800" fill="#1f6b40">CACHE HIT — fast path (database untouched)</text>
  <rect x="38" y="50" width="210" height="66" rx="10" fill="#fff" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="143" y="90" text-anchor="middle" font-size="21" font-weight="800" fill="#1f6b40">Redis Cache</text>
  <rect x="455" y="50" width="200" height="66" rx="10" fill="#fff" stroke="#336791" stroke-width="2.5"/>
  <text x="555" y="90" text-anchor="middle" font-size="21" font-weight="800" fill="#336791">Your App</text>
  <rect x="862" y="50" width="210" height="66" rx="10" fill="#f7f7f7" stroke="#bfbfbf" stroke-width="2" stroke-dasharray="6 4"/>
  <text x="967" y="90" text-anchor="middle" font-size="20" fill="#888">Database (idle)</text>
  <line x1="450" y1="68" x2="256" y2="68" stroke="#2f7d4f" stroke-width="3" marker-end="url(#caG)"/>
  <text x="353" y="59" text-anchor="middle" font-size="16" font-weight="700" fill="#1f6b40">1. GET product:42</text>
  <line x1="256" y1="100" x2="450" y2="100" stroke="#2f7d4f" stroke-width="3" marker-end="url(#caG)"/>
  <text x="353" y="120" text-anchor="middle" font-size="16" font-weight="700" fill="#1f6b40">hit! JSON → return</text>

  <rect x="6" y="146" width="1098" height="178" rx="12" fill="#fff7ef" stroke="#e3c9ae" stroke-width="2"/>
  <text x="24" y="174" font-size="18" font-weight="800" fill="#b85a2b">CACHE MISS — app fetches from DB, then fills Redis</text>
  <rect x="38" y="194" width="210" height="86" rx="10" fill="#fff" stroke="#e08a1e" stroke-width="2.5"/>
  <text x="143" y="232" text-anchor="middle" font-size="21" font-weight="800" fill="#b85a2b">Redis Cache</text>
  <text x="143" y="258" text-anchor="middle" font-size="16" fill="#666">1: nil · 3: stored</text>
  <rect x="455" y="194" width="200" height="86" rx="10" fill="#fff" stroke="#336791" stroke-width="2.5"/>
  <text x="555" y="232" text-anchor="middle" font-size="21" font-weight="800" fill="#336791">Your App</text>
  <text x="555" y="258" text-anchor="middle" font-size="16" fill="#555">owns both steps</text>
  <rect x="862" y="194" width="210" height="86" rx="10" fill="#fff" stroke="#336791" stroke-width="2.5"/>
  <text x="967" y="232" text-anchor="middle" font-size="21" font-weight="800" fill="#245077">Database</text>
  <text x="967" y="258" text-anchor="middle" font-size="16" fill="#555">source of truth</text>
  <line x1="450" y1="214" x2="256" y2="214" stroke="#b85a2b" stroke-width="3" marker-end="url(#caO)"/>
  <text x="353" y="205" text-anchor="middle" font-size="16" font-weight="700" fill="#b85a2b">1. GET → nil</text>
  <line x1="450" y1="262" x2="256" y2="262" stroke="#2f7d4f" stroke-width="3" marker-end="url(#caG)"/>
  <text x="353" y="284" text-anchor="middle" font-size="16" font-weight="700" fill="#1f6b40">3. SET EX 300</text>
  <line x1="660" y1="214" x2="854" y2="214" stroke="#336791" stroke-width="3" marker-end="url(#caB)"/>
  <text x="757" y="205" text-anchor="middle" font-size="16" font-weight="700" fill="#336791">2. SELECT id=42</text>
  <line x1="854" y1="262" x2="660" y2="262" stroke="#336791" stroke-width="3" marker-end="url(#caB)"/>
  <text x="757" y="284" text-anchor="middle" font-size="16" font-weight="700" fill="#336791">row returned</text>
  <text x="555" y="313" text-anchor="middle" font-size="17" font-weight="700" fill="#404040">Redis and the Database never talk directly — your App coordinates every call.</text>
</svg>`;

/* SVG 4 (Slide 11): Read-through — chuỗi thẳng App → [Cache Layer + Redis] → DB. */
const readThroughSvg = () => `<svg viewBox="0 0 1110 232" width="1110" height="232" font-family="Arial">
  <defs>
    <marker id="rtO" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#b85a2b"/></marker>
    <marker id="rtG" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#2f7d4f"/></marker>
    <marker id="rtB" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#336791"/></marker>
  </defs>
  <rect x="20" y="58" width="195" height="110" rx="12" fill="#eef4fa" stroke="#336791" stroke-width="3"/>
  <text x="117" y="108" text-anchor="middle" font-size="22" font-weight="800" fill="#336791">Your App</text>
  <text x="117" y="138" text-anchor="middle" font-size="16" fill="#555">only calls cache</text>

  <rect x="370" y="12" width="360" height="206" rx="14" fill="#fffaf5" stroke="#e08a1e" stroke-width="2.5" stroke-dasharray="8 5"/>
  <text x="550" y="42" text-anchor="middle" font-size="18" font-weight="800" fill="#b85a2b">Cache Layer (library / wrapper)</text>
  <rect x="405" y="60" width="290" height="66" rx="10" fill="#fff" stroke="#e08a1e" stroke-width="2.5"/>
  <text x="550" y="100" text-anchor="middle" font-size="20" font-weight="800" fill="#b85a2b">Redis (stores values)</text>
  <rect x="405" y="140" width="290" height="54" rx="10" fill="#fff3c4" stroke="#e08a1e" stroke-width="2"/>
  <text x="550" y="173" text-anchor="middle" font-size="17" font-weight="700" fill="#7a3d12">Loader: fetches DB on miss</text>

  <rect x="890" y="58" width="200" height="110" rx="12" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="3"/>
  <text x="990" y="108" text-anchor="middle" font-size="22" font-weight="800" fill="#1f6b40">Database</text>
  <text x="990" y="138" text-anchor="middle" font-size="16" fill="#555">hidden from callers</text>

  <line x1="218" y1="88" x2="362" y2="88" stroke="#b85a2b" stroke-width="3.5" marker-end="url(#rtO)"/>
  <text x="290" y="74" text-anchor="middle" font-size="17" font-weight="700" fill="#b85a2b">GET(42)</text>
  <line x1="362" y1="138" x2="218" y2="138" stroke="#2f7d4f" stroke-width="3.5" marker-end="url(#rtG)"/>
  <text x="290" y="162" text-anchor="middle" font-size="17" font-weight="700" fill="#1f6b40">value</text>
  <rect x="228" y="182" width="124" height="32" rx="16" fill="#fdf0ee" stroke="#c0392b" stroke-width="1.8"/>
  <text x="290" y="204" text-anchor="middle" font-size="16" font-weight="800" fill="#b0281a">critical path</text>

  <line x1="734" y1="88" x2="882" y2="88" stroke="#336791" stroke-width="3.5" marker-end="url(#rtB)"/>
  <text x="808" y="74" text-anchor="middle" font-size="16" font-weight="700" fill="#336791">on miss: SQL</text>
  <line x1="882" y1="138" x2="734" y2="138" stroke="#2f7d4f" stroke-width="3.5" marker-end="url(#rtG)"/>
  <text x="808" y="162" text-anchor="middle" font-size="16" font-weight="700" fill="#1f6b40">row → store</text>
</svg>`;

/* SVG 5 (Slide 12): Write-through — ghi đồng bộ cả Redis và DB trước khi trả OK. */
const writeThroughSvg = () => `<svg viewBox="0 0 1110 245" width="1110" height="245" font-family="Arial">
  <defs>
    <marker id="wtO" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#b85a2b"/></marker>
    <marker id="wtG" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#2f7d4f"/></marker>
    <marker id="wtB" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#336791"/></marker>
  </defs>
  <line x1="215" y1="31" x2="878" y2="31" stroke="#336791" stroke-width="2" stroke-dasharray="5 4"/>
  <rect x="295" y="14" width="510" height="34" rx="17" fill="#eef4fa" stroke="#336791" stroke-width="1.8"/>
  <text x="550" y="37" text-anchor="middle" font-size="17" font-weight="800" fill="#245077">Synchronous — 2 round trips on every write</text>

  <rect x="20" y="68" width="195" height="104" rx="12" fill="#eef4fa" stroke="#336791" stroke-width="3"/>
  <text x="117" y="114" text-anchor="middle" font-size="22" font-weight="800" fill="#336791">Your App</text>
  <text x="117" y="144" text-anchor="middle" font-size="16" fill="#555">waits for both</text>

  <rect x="440" y="68" width="220" height="104" rx="12" fill="#fff7ef" stroke="#e08a1e" stroke-width="3"/>
  <text x="550" y="114" text-anchor="middle" font-size="22" font-weight="800" fill="#b85a2b">Redis Cache</text>
  <text x="550" y="144" text-anchor="middle" font-size="16" fill="#555">updated first (sync)</text>

  <rect x="880" y="68" width="210" height="104" rx="12" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="3"/>
  <text x="985" y="114" text-anchor="middle" font-size="22" font-weight="800" fill="#1f6b40">Database</text>
  <text x="985" y="144" text-anchor="middle" font-size="16" fill="#555">updated second (sync)</text>

  <line x1="218" y1="96" x2="432" y2="96" stroke="#b85a2b" stroke-width="3.5" marker-end="url(#wtO)"/>
  <text x="325" y="84" text-anchor="middle" font-size="17" font-weight="700" fill="#b85a2b">1. SET key val</text>
  <line x1="664" y1="96" x2="872" y2="96" stroke="#336791" stroke-width="3.5" marker-end="url(#wtB)"/>
  <text x="768" y="84" text-anchor="middle" font-size="17" font-weight="700" fill="#336791">2. UPDATE row</text>

  <line x1="872" y1="146" x2="664" y2="146" stroke="#2f7d4f" stroke-width="3.5" marker-end="url(#wtG)"/>
  <text x="768" y="168" text-anchor="middle" font-size="16" font-weight="700" fill="#1f6b40">3. DB OK</text>
  <line x1="432" y1="146" x2="218" y2="146" stroke="#2f7d4f" stroke-width="3.5" marker-end="url(#wtG)"/>
  <text x="325" y="168" text-anchor="middle" font-size="16" font-weight="700" fill="#1f6b40">4. OK (both done)</text>

  <rect x="115" y="196" width="880" height="40" rx="8" fill="#fdf0ee" stroke="#e3a59c" stroke-width="2"/>
  <text x="555" y="222" text-anchor="middle" font-size="17" font-weight="700" fill="#b0281a">Partial-failure trap: if step 1 succeeds and step 2 fails, which store is the truth?</text>
</svg>`;

/* SVG 6 (Slide 13): Write-behind — trả OK ngay từ Redis, worker đẩy xuống DB sau + vùng mất dữ liệu. */
const writeBehindSvg = () => `<svg viewBox="0 0 1110 262" width="1110" height="262" font-family="Arial">
  <defs>
    <marker id="wbG" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#2f7d4f"/></marker>
    <marker id="wbO" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#b85a2b"/></marker>
    <marker id="wbR" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#c0392b"/></marker>
  </defs>
  <rect x="20" y="26" width="190" height="100" rx="12" fill="#eef4fa" stroke="#336791" stroke-width="3"/>
  <text x="115" y="70" text-anchor="middle" font-size="22" font-weight="800" fill="#336791">Your App</text>
  <text x="115" y="98" text-anchor="middle" font-size="16" fill="#555">instant return</text>

  <rect x="415" y="26" width="245" height="100" rx="12" fill="#fff7ef" stroke="#e08a1e" stroke-width="3"/>
  <text x="537" y="70" text-anchor="middle" font-size="21" font-weight="800" fill="#b85a2b">Redis (write buffer)</text>
  <text x="537" y="98" text-anchor="middle" font-size="16" fill="#555">holds unflushed writes</text>

  <rect x="440" y="176" width="195" height="68" rx="10" fill="#eef4fa" stroke="#336791" stroke-width="2.5" stroke-dasharray="6 4"/>
  <text x="537" y="206" text-anchor="middle" font-size="19" font-weight="800" fill="#245077">Bg Worker</text>
  <text x="537" y="230" text-anchor="middle" font-size="16" fill="#555">seconds later</text>

  <rect x="880" y="156" width="210" height="98" rx="12" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="3"/>
  <text x="985" y="200" text-anchor="middle" font-size="22" font-weight="800" fill="#1f6b40">Database</text>
  <text x="985" y="228" text-anchor="middle" font-size="16" fill="#555">persisted later</text>

  <line x1="214" y1="56" x2="408" y2="56" stroke="#2f7d4f" stroke-width="3.5" marker-end="url(#wbG)"/>
  <text x="311" y="45" text-anchor="middle" font-size="17" font-weight="700" fill="#1f6b40">1. write(val)</text>
  <line x1="408" y1="98" x2="214" y2="98" stroke="#2f7d4f" stroke-width="3.5" marker-end="url(#wbG)"/>
  <text x="311" y="125" text-anchor="middle" font-size="17" font-weight="700" fill="#1f6b40">2. OK immediately!</text>

  <line x1="537" y1="128" x2="537" y2="170" stroke="#b85a2b" stroke-width="3" stroke-dasharray="6 4" marker-end="url(#wbO)"/>
  <line x1="638" y1="210" x2="872" y2="210" stroke="#b85a2b" stroke-width="3.5" stroke-dasharray="7 5" marker-end="url(#wbO)"/>
  <text x="755" y="198" text-anchor="middle" font-size="16" font-weight="700" fill="#b85a2b">3. async batch flush</text>

  <rect x="720" y="20" width="370" height="106" rx="12" fill="#fdf0ee" stroke="#c0392b" stroke-width="2.5"/>
  <line x1="720" y1="74" x2="666" y2="74" stroke="#c0392b" stroke-width="3.5" marker-end="url(#wbR)"/>
  <text x="905" y="52" text-anchor="middle" font-size="18" font-weight="800" fill="#b0281a">If Redis dies before flush:</text>
  <text x="905" y="80" text-anchor="middle" font-size="18" font-weight="700" fill="#b0281a">committed writes are LOST</text>
  <text x="905" y="108" text-anchor="middle" font-size="16" fill="#666">(no RDB/AOF tuning makes it safe)</text>
</svg>`;

/* SVG 7 (Slide 15): Cây quyết định chọn khuôn mẫu thành thật. */
const decisionTreeSvg = () => `<svg viewBox="0 0 1110 316" width="1110" height="316" font-family="Arial">
  <defs>
    <marker id="dtA" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#b85a2b"/></marker>
  </defs>
  <rect x="8" y="110" width="206" height="96" rx="12" fill="#fffaf5" stroke="#b85a2b" stroke-width="3"/>
  <text x="111" y="150" text-anchor="middle" font-size="21" font-weight="800" fill="#b85a2b">Which pattern</text>
  <text x="111" y="180" text-anchor="middle" font-size="21" font-weight="800" fill="#b85a2b">do you need?</text>

  <path d="M214,132 L286,42" stroke="#b85a2b" stroke-width="3" marker-end="url(#dtA)"/>
  <path d="M214,150 L286,120" stroke="#b85a2b" stroke-width="3" marker-end="url(#dtA)"/>
  <path d="M214,166 L286,198" stroke="#b85a2b" stroke-width="3" marker-end="url(#dtA)"/>
  <path d="M214,184 L286,276" stroke="#b85a2b" stroke-width="3" marker-end="url(#dtA)"/>

  <rect x="292" y="8" width="446" height="66" rx="10" fill="#fdf0ee" stroke="#c0392b" stroke-width="2.5"/>
  <text x="515" y="36" text-anchor="middle" font-size="18" font-weight="800" fill="#b0281a">Can you lose a few seconds of writes?</text>
  <text x="515" y="60" text-anchor="middle" font-size="16" fill="#555">view counts, “last seen”, analytics</text>
  <line x1="740" y1="41" x2="796" y2="41" stroke="#b85a2b" stroke-width="3" marker-end="url(#dtA)"/>
  <rect x="802" y="8" width="300" height="66" rx="10" fill="#c0392b"/>
  <text x="952" y="48" text-anchor="middle" font-size="21" font-weight="800" fill="#fff">Write-behind</text>

  <rect x="292" y="86" width="446" height="66" rx="10" fill="#fff7ef" stroke="#e08a1e" stroke-width="2.5"/>
  <text x="515" y="114" text-anchor="middle" font-size="18" font-weight="800" fill="#b85a2b">Is a stale read a real bug / ticket?</text>
  <text x="515" y="138" text-anchor="middle" font-size="16" fill="#555">prices, permissions, account balances</text>
  <line x1="740" y1="119" x2="796" y2="119" stroke="#b85a2b" stroke-width="3" marker-end="url(#dtA)"/>
  <rect x="802" y="86" width="300" height="66" rx="10" fill="#e08a1e"/>
  <text x="952" y="126" text-anchor="middle" font-size="21" font-weight="800" fill="#fff">Write-through</text>

  <rect x="292" y="164" width="446" height="66" rx="10" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <text x="515" y="192" text-anchor="middle" font-size="18" font-weight="800" fill="#245077">12+ call sites forgetting the TTL?</text>
  <text x="515" y="216" text-anchor="middle" font-size="16" fill="#555">centralise policy in one wrapper</text>
  <line x1="740" y1="197" x2="796" y2="197" stroke="#b85a2b" stroke-width="3" marker-end="url(#dtA)"/>
  <rect x="802" y="164" width="300" height="66" rx="10" fill="#336791"/>
  <text x="952" y="204" text-anchor="middle" font-size="21" font-weight="800" fill="#fff">Read-through</text>

  <rect x="292" y="242" width="446" height="66" rx="10" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="3"/>
  <text x="515" y="270" text-anchor="middle" font-size="18" font-weight="800" fill="#1f6b40">Otherwise — start &amp; stay here</text>
  <text x="515" y="294" text-anchor="middle" font-size="16" fill="#555">zero extra infra, degrades safely</text>
  <line x1="740" y1="275" x2="796" y2="275" stroke="#b85a2b" stroke-width="3" marker-end="url(#dtA)"/>
  <rect x="802" y="242" width="300" height="66" rx="10" fill="#2f7d4f"/>
  <text x="952" y="282" text-anchor="middle" font-size="21" font-weight="800" fill="#fff">Cache-aside (default)</text>
</svg>`;

/* SVG 8 (Slide 16): Cái bẫy đệm nhầm tầng — truy vấn 21 ms trong yêu cầu 180 ms. */
const wrongLayerSvg = () => `<svg viewBox="0 0 1110 280" width="1110" height="280" font-family="Arial">
  <rect x="10" y="8" width="625" height="58" rx="10" fill="#fdf0ee" stroke="#c0392b" stroke-width="2.5"/>
  <text x="30" y="44" font-size="20" font-weight="800" fill="#b0281a">Per-user HTML / page</text>
  <text x="615" y="43" text-anchor="end" font-size="16" fill="#666">too many keys (user × role)</text>

  <rect x="10" y="76" width="625" height="58" rx="10" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="3.5"/>
  <text x="30" y="112" font-size="20" font-weight="800" fill="#1f6b40">✓ Shared DTO / JSON</text>
  <text x="615" y="111" text-anchor="end" font-size="16" font-weight="700" fill="#1f6b40">sweet spot: 1 GET saves all below</text>

  <rect x="10" y="144" width="625" height="58" rx="10" fill="#fff7ef" stroke="#e08a1e" stroke-width="2.5"/>
  <text x="30" y="180" font-size="20" font-weight="800" fill="#b85a2b">Auth · joins · serialise</text>
  <text x="615" y="179" text-anchor="end" font-size="16" fill="#666">rest of the 180 ms request</text>

  <rect x="10" y="212" width="625" height="58" rx="10" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <text x="30" y="248" font-size="20" font-weight="800" fill="#245077">Raw DB row</text>
  <text x="615" y="247" text-anchor="end" font-size="16" fill="#666">21 ms — cheapest 20%!</text>

  <rect x="665" y="8" width="435" height="124" rx="12" fill="#fdf0ee" stroke="#e3a59c" stroke-width="2"/>
  <text x="688" y="40" font-size="19" font-weight="800" fill="#b0281a">↑ Cache TOO HIGH</text>
  <text x="688" y="74" font-size="17" fill="#404040">• Key explosion: per user, locale, role</text>
  <text x="688" y="106" font-size="17" fill="#404040">• Many more ways to invalidate wrongly</text>

  <rect x="665" y="146" width="435" height="124" rx="12" fill="#fff7ef" stroke="#e3c9ae" stroke-width="2"/>
  <text x="688" y="178" font-size="19" font-weight="800" fill="#b85a2b">↓ Cache TOO LOW (DB row only)</text>
  <text x="688" y="212" font-size="17" fill="#404040">• Still re-runs auth, joins &amp; render</text>
  <text x="688" y="244" font-size="17" fill="#404040">• Saves 21 ms inside a 180 ms request</text>
</svg>`;

export const slides = lamDeck({ chuong: 'Chapter 6 — Caching properly', bai: '6.1' }, [
  { cover: true, t: 'The four caching patterns,<br>and which one you have', sub: 'Cache-aside · read-through · write-through · write-behind —<br>and how each one fails in production.' },

  { t: 'What you will get from this lesson', to: true, giua: true, body: `
<p style="margin:0;font-size:23px;color:#555">Five takeaways from Lesson 6.1 — focused on how each cache fails in production:</p>
${steps([
  'How <b>cache-aside (lazy loading)</b> works — and why it is the default',
  'The <b>four missing details</b> between a 5-line snippet and production',
  'The other three shapes: <b>read-through</b>, <b>write-through</b>, <b>write-behind</b>',
  'How each pattern <b>fails</b> when Redis blips, restarts or crashes',
  'How to pick both the <b>right pattern</b> and the <b>right layer</b> to cache',
])}
${box('Why it matters', 'Failure modes differ completely: one serves stale data up to its TTL, one loses committed writes on a crash, and one turns a Redis outage into a total outage.', 'lam')}` },

  { t: 'Everyday example first: desk note vs archive', body: `
${deskVsArchiveSvg()}
<p style="font-size:22px;margin:0">Looking up the same customer 50 times a day? Jot the address on a <b>sticky note</b> instead of walking to the basement archive every single time.</p>
${box('What defines a caching pattern?', '<b>How you fill the note, how you update it when the archive changes, and what happens if the desk catches fire.</b> Every pattern answers those three questions differently.', 'lam')}` },

  { t: 'Why cache? Measuring the same read', body: `
${runRedis(`# The same read, priced. DB row fetch vs Redis GET, measured locally.
time psql -c "SELECT * FROM products WHERE id = 4201" >/dev/null
time redis-cli GET product:4201 >/dev/null
redis-cli INFO stats | grep -E "keyspace_hits|keyspace_misses"`, `real\t0m0.021s
real\t0m0.003s
keyspace_hits:184203
keyspace_misses:9117`, { hlOut: [1, 2] })}
${latencyBarsSvg()}
${box('Reading real stats', `Local Redis ${c('GET')} runs in <b>3 ms</b> vs <b>21 ms</b> for PostgreSQL. Watch ${c('keyspace_hits')} and ${c('keyspace_misses')} in <span style="white-space:nowrap">${c('INFO stats')}</span> to verify your cache earns its keep.`, 'xanh')}` },

  { t: 'Four shapes — and four different failure modes', body: `
<p style="font-size:22px;margin:0">Almost every cache in the world has one of <b>four shapes</b> — and knowing yours tells you what breaks at 3am:</p>
${icards([
  [ico.layers('#2f7d4f'), '1. Cache-aside (lazy)', 'App checks Redis, falls back to DB, fills Redis. <b>Risk:</b> stale up to TTL; uncaught errors turn a Redis blip into HTTP 500.'],
  [ico.arrowR('#336791'), '2. Read-through', 'App calls only the cache; cache loads DB on miss. <b>Risk:</b> on the critical read path — cannot “just skip it”.'],
  [ico.sync('#e08a1e'), '3. Write-through', 'Writes update cache and DB synchronously. <b>Risk:</b> 2 round trips per write; halfway failure splits truth.'],
  [ico.zap('#c0392b'), '4. Write-behind (back)', 'Write to Redis, flush to DB in background. <b>Risk:</b> the <b>only pattern that loses committed writes</b> on crash.'],
], 2, { fs: 19 })}
${box('Which one do you have?', 'Almost certainly <b>#1 — cache-aside</b>. Start here, understand its traps, and switch only for a concrete reason.', 'lam')}` },

  { t: 'Cache-aside: how hits and misses flow', body: `
${cacheAsideSvg()}
${two(
  box('Why “aside”?', 'Redis sits <b>beside</b> your database. There is no plugin or sync — your code decides what to store, when, and for how long.', 'lam'),
  box('Why “lazy loading”?', 'Nothing is loaded until someone asks. Memory holds your <b>working set</b> automatically — cold at startup, then warm.', 'xanh'),
)}` },

  { t: 'Cache-aside in code: the 5-line idea', body: `
${js(`async function getProduct(id) {
  const key = \`product:\${id}\`;

  const hit = await redis.get(key);              // 1. look in the cache
  if (hit !== null) return JSON.parse(hit);      //    → hit, done

  const row = await db.product.findUnique({ where: { id } });   // 2. miss → go to the DB
  if (!row) return null;

  await redis.set(key, JSON.stringify(row), { EX: 300 });       // 3. fill the cache
  return row;
}`, { hl: [4, 7, 10] })}
${two(
  box('Universal & simple', 'Works with <b>every database and every language</b> — Redis knows nothing about Postgres or Prisma.', 'xanh'),
  box('Wait — look closer', 'This five-line core is the <b>idea</b>, not production code. Four critical guards are still missing.', ''),
)}` },

  { t: 'Four properties of cache-aside', body: `
${icards([
  [ico.key('#336791'), 'App owns the cache', 'No integration, no plugin, no magic sync. Your code owns every rule — and <b>every mistake is yours</b>.'],
  [ico.box('#e08a1e'), 'Lazy: working set only', 'Only requested keys enter RAM. Cold start is slow, then warms up — unless a 9am deploy wipes everything (Lesson 6.3).'],
  [ico.shield('#2f7d4f'), 'Degrades, not breaks', 'A miss and a dead Redis look identical — <b>if</b> you catch errors. Otherwise a Redis blip becomes a 500.'],
  [ico.clock('#c0392b'), 'Stale up to the TTL', '300 seconds in our code. Nothing tells Redis row 42 changed — choosing TTL is choosing how wrong you accept being (6.2).'],
], 2, { fs: 19 })}
${box('Best property', 'Graceful degradation turns a Redis outage into <b>higher latency, not downtime</b> — provided your error handling actually catches it.', 'xanh')}` },

  { t: 'Four details missing from the 5-line version', body: `
${hub(['Production', 'cache-aside'], [
  { t: '1. try / catch', s: 'dead Redis = miss, not 500', mau: '#c0392b' },
  { t: '2. Negative caching', s: 'cache null vs /product/999999', mau: '#e08a1e' },
  { t: '3. TTL jitter', s: 'avoid 1,000 keys dying at once', mau: '#336791' },
  { t: '4. Stampede guard', s: 'stop 10,000 concurrent DB hits', mau: '#2f7d4f' },
], { h: 375, bw: 345, bh: 76, fs: 20 })}
${box('5 lines → ~30 lines', 'The five lines are the idea; production cache-aside is about thirty lines. <b>Lessons 6.2–6.5</b> build each of these four guards in detail.', 'lam')}` },

  { t: 'Trap: turning a Redis blip into HTTP 500', body: `
<p style="font-size:22px;margin:0">Graceful degradation is cache-aside’s best property — <b>only if</b> your code catches Redis errors:</p>
${vsd(
  js(`// Redis times out → throws!
const hit = await redis.get(key);
if (hit !== null) {
  return JSON.parse(hit);
}`, { hl: [2] }) + `<p style="font-size:20px;margin:10px 0 0">Exception propagates → <b>HTTP 500</b>. You just built a hard dependency on a cache.</p>`,
  js(`let hit = null;
try {
  hit = await redis.get(key);
} catch { /* log & treat as miss */ }
if (hit !== null) return JSON.parse(hit);`, { hl: [2, 3, 4] }) + `<p style="font-size:20px;margin:10px 0 0">Unreachable Redis = a <b>miss</b>. Request falls back to the database and succeeds.</p>`,
  '✗ Uncaught error = outage', '✓ Catch & degrade to miss',
)}
${box('Two more traps on the same path', `Wrap ${c('redis.set')} in ${c('try/catch')} too. And if ${c('!row')} returns ${c('null')} without caching it, a bot hammering ${c('/product/999999')} hits your DB on every single request (<b>negative caching</b>, Lesson 6.5).`, 'do2')}` },

  { t: 'Pattern 2: Read-through', body: `
${readThroughSvg()}
${two(
  box('What you gain', '<ul style="margin:4px 0 0;font-size:19px"><li><b>Cleaner call sites</b> — app never duplicates cache logic</li><li><b>One place to fix bugs &amp; TTLs</b> when 12 places fetch the same entity</li><li>Win is <b>consistency of policy</b>, not raw speed</li></ul>', 'xanh'),
  box('The catch', `<ul style="margin:4px 0 0;font-size:19px"><li><b>Plain Redis cannot do this</b> — needs a library, framework (e.g. Spring ${c('@Cacheable')}), or wrapper</li><li>Cache sits on the <b>critical path</b> for every read — cannot simply “skip it”</li></ul>`, 'do2'),
)}` },

  { t: 'Pattern 3: Write-through', body: `
${writeThroughSvg()}
${two(
  box('When it shines', '<ul style="margin:4px 0 0;font-size:19px"><li>Cache is <b>never stale</b> — read-after-write is always fresh</li><li>Good when reads vastly outnumber writes</li><li><b>Prices, permissions, balances</b> (stale = support ticket)</li></ul>', 'xanh'),
  box('What you pay', '<ul style="margin:4px 0 0;font-size:19px"><li><b>Two round trips</b> synchronously on every write</li><li><b>Halfway failure</b> leaves you unsure which store is truth</li><li>Your <b>write path now depends on Redis</b> being up</li></ul>', 'do2'),
)}` },

  { t: 'Pattern 4: Write-behind (write-back)', body: `
${writeBehindSvg()}
${two(
  box('Where it is legitimate', '<ul style="margin:4px 0 0;font-size:19px"><li><b>Extremely fast writes</b> — returns once Redis has it</li><li>Background worker flushes to DB seconds later</li><li>Fits <b>view counts, “last seen”, metrics, telemetry</b></li></ul>', 'lam'),
  box('The hard rule', '<ul style="margin:4px 0 0;font-size:19px"><li><b>Only pattern that loses committed writes</b> on crash (even with RDB/AOF, Ch. 9)</li><li>State explicitly: <i>“we lose up to N seconds if Redis dies”</i></li></ul>', 'do2'),
)}` },

  { t: 'All four patterns side by side', giua: true, body: `
${bang(
  ['Criterion', 'Cache-aside', 'Read-through', 'Write-through', 'Write-behind'],
  [
    ['Who queries DB', 'App code', 'Cache layer / wrapper', 'App or cache (sync)', 'Async bg worker'],
    ['Infra / setup', 'None (plain Redis)', 'Library / wrapper', 'Sync dual-write', 'Redis + bg worker'],
    ['Stale window', 'Up to TTL', 'Up to TTL', '<span class="xanh">Never stale</span>', 'Via cache (fresh)'],
    ['Write latency', 'Normal (DB)', 'Normal (DB)', '<span class="do">2 round trips</span>', '<span class="xanh">Fastest (Redis)</span>'],
    ['If Redis dies', '<span class="xanh">Degrades (if caught)</span>', 'Reads fail (critical)', 'Writes fail', '<span class="do">Loses unflushed writes</span>'],
    ['Best fit', '<b>Default</b> for most apps', 'Many call sites / policy', 'Prices, auth, balances', 'Views, metrics, telemetry'],
  ],
  { crit: true, co: 20, cap: 'Compare all four shapes across six practical criteria' },
)}
${box('Focus on the “If Redis dies” row', 'Performance benchmarks look similar on a sunny day. The <b>failure mode</b> is what separates a temporary slowdown from lost customer data.', 'lam')}` },

  { t: 'Choosing honestly — plus cache warming', body: `
${decisionTreeSvg()}
${box('Cache warming is a fifth thing, not a pattern', 'Pre-loading hot keys after a deploy is a <b>job you run</b>, not a shape you pick. It composes with any of the four patterns and is the honest fix for cold-start latency.', 'xanh')}` },

  { t: 'Pitfall: caching the wrong layer', body: `
${wrongLayerSvg()}
<p style="font-size:21px;margin:0">Measure where milliseconds actually go first: a <b>21 ms</b> query inside a <b>180 ms</b> request is not your bottleneck.</p>
${box('Rule of thumb', 'Cache the <b>highest layer whose output does not depend on who is asking</b> (assembled DTO, rendered fragment, full JSON) — and go no higher.', 'xanh')}` },

  { t: 'Exercise: diagnose three caches', giua: true, body: `
<p style="font-size:23px;margin:0">For each production service below, identify which <b>caching pattern</b> it uses — and state what breaks or gets lost when <b>Redis restarts</b>.</p>
${cards([
  ['A · Product catalog', `Service checks Redis; on ${c('null')}, queries Postgres and calls <span style="white-space:nowrap">${c('SET EX 300')}</span> inside a ${c('try/catch')}.`],
  ['B · Live pricing', `Admin updates a price; API writes to both Postgres and Redis synchronously before returning <span style="white-space:nowrap">${c('200 OK')}</span>.`],
  ['C · Article views', `<span style="white-space:nowrap">${c('INCR views:42')}</span> returns immediately; a background worker flushes counts to Postgres every 10 seconds.`],
], 3)}
${box('Answers', `<div style="display:flex;flex-direction:column;gap:5px"><div><b>A) Cache-aside:</b> Redis restart causes temporary misses &amp; slower reads, zero data lost.</div><div><b>B) Write-through:</b> price updates fail while Redis is down; already committed prices stay safe in Postgres.</div><div><b>C) Write-behind:</b> up to 10 seconds of unflushed view counts are <b>lost permanently</b>.</div></div>`, 'xanh')}` },

  { t: 'Check yourself', to: true, giua: true, body: `
<p style="margin:0;font-size:22px;color:#666">Pause and answer these three questions from memory before checking below:</p>
<ol style="gap:10px">
<li>Why does cache-aside degrade gracefully when Redis dies — and what coding mistake breaks that?</li>
<li>Name the <b>four details</b> missing from the classic 5-line cache-aside snippet.</li>
<li>Why is <b>write-behind</b> unsafe for orders or balances, even with RDB/AOF enabled?</li>
</ol>
${box('Answers', `<div style="display:flex;flex-direction:column;gap:6px;font-size:22px;line-height:1.4"><div><b>1)</b> A dead Redis looks like a miss — forgetting ${c('try/catch')} turns a blip into HTTP 500.</div><div><b>2)</b> Error handling (${c('try/catch')}), negative caching, TTL jitter, and stampede protection.</div><div><b>3)</b> Unflushed writes live only in Redis until flushed; a crash loses committed data.</div></div>`, 'xanh')}` },

  { t: 'Summary', to: true, giua: true, body: `
<ul>
<li><b>Default to cache-aside</b>: app owns cache, degrades if errors are caught</li>
<li><b>Production needs 4 guards</b>: ${c('try/catch')}, negative cache, jitter, stampede</li>
<li><b>Read-through</b> unifies policy; <b>write-through</b> stops stale reads on writes</li>
<li><b>Write-behind</b> can lose committed writes — use only for lossy data</li>
<li><b>Cache the right layer</b>: highest layer independent of who is asking</li>
</ul>
${box('Next up & Practice', 'Next: <b>6.2 — Cache invalidation &amp; TTLs</b> (then 6.3 stampede &amp; jitter, 6.5 negative caching). Practice writing production cache-aside at <b>cuongthai.com/code-lab/redis</b>.', 'lam')}` },
]);
