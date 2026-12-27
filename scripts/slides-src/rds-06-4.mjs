/**
 * rds-06-4 — Redis · Chapter 6 · Lesson 6.4 "Consistency: the cache and the database disagree" (slide EN, kiểu FU).
 * Nguồn: content/courses/redis · Lesson 6.4 (ngu-canh/bai-web.html).
 * Mã nguồn lấy trực tiếp từ bài web (TypeScript / JavaScript).
 */
import { lamDeck, ts, js, bang, two, cot, box, cards, icards, iconSvg, flow, vsd, c } from './_rds-chung.mjs';

export const deck = {
  key: 'rds-06-4',
  code: 'RDS 6.4',
  title: 'Consistency: the cache and the database disagree',
  sub: 'Write-then-delete · surviving race · replica lag · CDC',
};

/* SVG 1 (Slide 3): Hai bảng giá — bảng phấn ngoài quầy (cache) và sổ giá gốc trong văn phòng (DB). */
const twoBoards = () => `<svg viewBox="0 0 1110 280" width="1110" height="280" font-family="Arial">
  <defs>
    <marker id="arO" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto">
      <path d="M0,0 L10,5 L0,10 z" fill="#b85a2b"/>
    </marker>
  </defs>
  <!-- Left: Wall Menu Board (Cache) -->
  <rect x="16" y="14" width="340" height="218" rx="14" fill="#fff7ef" stroke="#e08a1e" stroke-width="3"/>
  <text x="186" y="48" text-anchor="middle" font-size="22" font-weight="800" fill="#b85a2b">Counter Menu Board</text>
  <text x="186" y="74" text-anchor="middle" font-size="17" fill="#666">= Redis cache (fast to read)</text>
  <rect x="46" y="92" width="280" height="84" rx="10" fill="#2b3036" stroke="#b85a2b" stroke-width="2.5"/>
  <text x="72" y="128" font-size="18" fill="#dbe2e8" font-weight="700">Latte</text>
  <rect x="192" y="106" width="116" height="36" rx="7" fill="#c0392b"/>
  <text x="250" y="131" text-anchor="middle" font-size="20" font-weight="800" fill="#fff" font-family="Menlo,monospace">129,900</text>
  <text x="186" y="164" text-anchor="middle" font-size="16" fill="#ffd54f">old price — not wiped yet</text>
  <text x="186" y="212" text-anchor="middle" font-size="17" font-weight="700" fill="#b85a2b">Shoppers look here first</text>

  <!-- Center: The Window -->
  <rect x="384" y="28" width="342" height="190" rx="12" fill="#fdf0ee" stroke="#c0392b" stroke-width="2.5" stroke-dasharray="8 6"/>
  <circle cx="555" cy="70" r="22" fill="#fff" stroke="#c0392b" stroke-width="2.5"/>
  <line x1="555" y1="70" x2="555" y2="56" stroke="#c0392b" stroke-width="2.5" stroke-linecap="round"/>
  <line x1="555" y1="70" x2="566" y2="75" stroke="#c0392b" stroke-width="2.5" stroke-linecap="round"/>
  <text x="555" y="120" text-anchor="middle" font-size="21" font-weight="800" fill="#a52a1d">The Gap (2 separate steps)</text>
  <text x="555" y="148" text-anchor="middle" font-size="17" fill="#404040">1. Edit master ledger</text>
  <text x="555" y="174" text-anchor="middle" font-size="17" fill="#404040">2. Walk out &amp; wipe wall board</text>
  <text x="555" y="202" text-anchor="middle" font-size="16" font-weight="700" fill="#c0392b">Anyone reading now sees old data</text>
  <line x1="752" y1="122" x2="730" y2="122" stroke="#b85a2b" stroke-width="3" marker-end="url(#arO)"/>
  <line x1="382" y1="122" x2="360" y2="122" stroke="#b85a2b" stroke-width="3" marker-end="url(#arO)"/>

  <!-- Right: Master Price Book (Database) -->
  <rect x="754" y="14" width="340" height="218" rx="14" fill="#eef4fa" stroke="#336791" stroke-width="3"/>
  <text x="924" y="48" text-anchor="middle" font-size="22" font-weight="800" fill="#245077">Master Price Book</text>
  <text x="924" y="74" text-anchor="middle" font-size="17" fill="#666">= Database (source of truth)</text>
  <rect x="784" y="92" width="280" height="84" rx="10" fill="#fff" stroke="#336791" stroke-width="2"/>
  <text x="810" y="128" font-size="18" fill="#333" font-weight="700">Latte</text>
  <rect x="936" y="106" width="110" height="36" rx="7" fill="#2f7d4f"/>
  <text x="991" y="131" text-anchor="middle" font-size="20" font-weight="800" fill="#fff" font-family="Menlo,monospace">99,900</text>
  <text x="924" y="164" text-anchor="middle" font-size="16" fill="#1f6b40" font-weight="700">updated &amp; committed</text>
  <text x="924" y="212" text-anchor="middle" font-size="17" font-weight="700" fill="#245077">Durable record in the back</text>

  <!-- Caption bar -->
  <text x="555" y="266" text-anchor="middle" font-size="19" font-weight="700" fill="#404040">No single lock freezes both boards at once — so every update opens a brief window.</text>
</svg>`;

/* SVG 2 (Slide 4): Hai kho dữ liệu, không có giao dịch dùng chung — không đường nào cắt qua chữ. */
const twoStores = () => `<svg viewBox="0 0 1110 274" width="1110" height="274" font-family="Arial">
  <defs>
    <marker id="aB" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#336791"/></marker>
    <marker id="aR" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#c0392b"/></marker>
    <marker id="aO" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#e08a1e"/></marker>
  </defs>
  <!-- Top: Writer App -->
  <rect x="385" y="6" width="340" height="62" rx="12" fill="#eef4fa" stroke="#336791" stroke-width="3"/>
  <text x="555" y="34" text-anchor="middle" font-size="21" font-weight="800" fill="#245077">Writer App</text>
  <text x="555" y="58" text-anchor="middle" font-size="16" fill="#555">must update two separate stores</text>

  <!-- Arrows from Writer to DB and Redis (never cross center box) -->
  <path d="M385,38 L178,38 L178,104" fill="none" stroke="#336791" stroke-width="3" marker-end="url(#aB)"/>
  <text x="275" y="28" text-anchor="middle" font-size="17" font-weight="700" fill="#245077">1. touch store #1</text>
  <path d="M725,38 L932,38 L932,104" fill="none" stroke="#e08a1e" stroke-width="3" marker-end="url(#aO)"/>
  <text x="835" y="28" text-anchor="middle" font-size="17" font-weight="700" fill="#b85a2b">2. touch store #2</text>

  <!-- Middle Left: Database -->
  <rect x="16" y="110" width="324" height="92" rx="12" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="3"/>
  <text x="178" y="144" text-anchor="middle" font-size="22" font-weight="800" fill="#1f6b40">Database</text>
  <text x="178" y="170" text-anchor="middle" font-size="17" fill="#555">PostgreSQL / MySQL</text>
  <text x="178" y="192" text-anchor="middle" font-size="16" font-weight="700" fill="#1f6b40">durable source of truth</text>

  <!-- Middle Center: Consistency Window -->
  <rect x="372" y="106" width="366" height="100" rx="12" fill="#fff7ef" stroke="#e08a1e" stroke-width="3" stroke-dasharray="8 6"/>
  <text x="555" y="136" text-anchor="middle" font-size="20" font-weight="800" fill="#c0392b">NO SHARED TRANSACTION</text>
  <text x="555" y="164" text-anchor="middle" font-size="17" fill="#404040">Store #1 done · Store #2 pending</text>
  <text x="555" y="190" text-anchor="middle" font-size="16" font-weight="700" fill="#b85a2b">The two stores disagree in this window</text>

  <!-- Middle Right: Redis Cache -->
  <rect x="770" y="110" width="324" height="92" rx="12" fill="#fffaf5" stroke="#e08a1e" stroke-width="3"/>
  <text x="932" y="144" text-anchor="middle" font-size="22" font-weight="800" fill="#b85a2b">Redis Cache</text>
  <text x="932" y="170" text-anchor="middle" font-size="17" fill="#555">in-memory copy + TTL</text>
  <text x="932" y="192" text-anchor="middle" font-size="16" font-weight="700" fill="#b85a2b">separate process &amp; network</text>

  <!-- Bottom: Concurrent Reader peeking into the gap -->
  <line x1="555" y1="226" x2="555" y2="210" stroke="#c0392b" stroke-width="3" marker-end="url(#aR)"/>
  <rect x="320" y="226" width="470" height="42" rx="10" fill="#fdf0ee" stroke="#c0392b" stroke-width="2.5"/>
  <text x="555" y="253" text-anchor="middle" font-size="18" font-weight="800" fill="#a52a1d">Concurrent reader arrives right in the gap</text>
</svg>`;

/* SVG 3 (Slide 6): Vì sao chạm cache trước đều hỏng (#1 fiction, #2 delete-then-DB stale fill). */
const cacheFirstFails = () => `<svg viewBox="0 0 1110 326" width="1110" height="326" font-family="Arial">
  <defs>
    <marker id="arR" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#c0392b"/></marker>
    <marker id="arB" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#336791"/></marker>
  </defs>
  <!-- Left panel: Worst (Update cache -> DB) -->
  <rect x="8" y="8" width="536" height="310" rx="14" fill="#fdf0ee" stroke="#c0392b" stroke-width="3"/>
  <text x="276" y="42" text-anchor="middle" font-size="22" font-weight="800" fill="#a52a1d">✗ Worst: Update cache → then DB</text>
  <rect x="44" y="64" width="464" height="58" rx="9" fill="#fff" stroke="#e08a1e" stroke-width="2.5"/>
  <text x="276" y="90" text-anchor="middle" font-size="18" font-weight="700" fill="#b85a2b" font-family="Menlo,monospace">1. SET product:42 99900 EX 300</text>
  <text x="276" y="112" text-anchor="middle" font-size="16" fill="#555">Cache immediately starts serving 99900</text>
  <line x1="276" y1="122" x2="276" y2="152" stroke="#c0392b" stroke-width="3" marker-end="url(#arR)"/>
  <rect x="44" y="158" width="464" height="58" rx="9" fill="#fde2e0" stroke="#c0392b" stroke-width="2.5"/>
  <text x="276" y="184" text-anchor="middle" font-size="18" font-weight="800" fill="#a52a1d" font-family="Menlo,monospace">2. DB UPDATE fails / rolls back</text>
  <text x="276" y="206" text-anchor="middle" font-size="16" fill="#555">Database still holds 129900 — 99900 never existed</text>
  <rect x="44" y="238" width="464" height="62" rx="9" fill="#c0392b"/>
  <text x="276" y="266" text-anchor="middle" font-size="19" font-weight="800" fill="#fff">Cache is not stale — it is FICTIONAL</text>
  <text x="276" y="290" text-anchor="middle" font-size="16" fill="#ffe4e1">Serves uncommitted fiction until the TTL expires</text>

  <!-- Right panel: Bad (Delete cache -> DB) -->
  <rect x="566" y="8" width="536" height="310" rx="14" fill="#fff7ef" stroke="#b85a2b" stroke-width="3"/>
  <text x="834" y="42" text-anchor="middle" font-size="22" font-weight="800" fill="#b85a2b">✗ Bad: Delete cache → then DB</text>
  <!-- 4 compact steps -->
  <rect x="594" y="60" width="480" height="44" rx="8" fill="#fff" stroke="#336791" stroke-width="2"/>
  <text x="612" y="88" font-size="17" font-weight="800" fill="#245077">t1 · W:</text>
  <text x="688" y="88" font-size="17" fill="#333" font-family="Menlo,monospace">UNLINK product:42</text>
  <text x="1060" y="88" text-anchor="end" font-size="16" fill="#666">cache empty</text>

  <rect x="594" y="114" width="480" height="44" rx="8" fill="#fde2e0" stroke="#c0392b" stroke-width="2"/>
  <text x="612" y="142" font-size="17" font-weight="800" fill="#a52a1d">t2 · R:</text>
  <text x="688" y="142" font-size="17" fill="#333" font-family="Menlo,monospace">miss → SELECT DB</text>
  <text x="1060" y="142" text-anchor="end" font-size="16" font-weight="700" fill="#a52a1d">gets OLD 129900</text>

  <rect x="594" y="168" width="480" height="44" rx="8" fill="#fde2e0" stroke="#c0392b" stroke-width="2"/>
  <text x="612" y="196" font-size="17" font-weight="800" fill="#a52a1d">t3 · R:</text>
  <text x="688" y="196" font-size="17" fill="#333" font-family="Menlo,monospace">SET product:42 129900 EX 300</text>

  <rect x="594" y="222" width="480" height="44" rx="8" fill="#fff" stroke="#2f7d4f" stroke-width="2"/>
  <text x="612" y="250" font-size="17" font-weight="800" fill="#1f6b40">t4 · W:</text>
  <text x="688" y="250" font-size="17" fill="#333" font-family="Menlo,monospace">UPDATE price = 99900</text>
  <text x="1060" y="250" text-anchor="end" font-size="16" fill="#1f6b40">too late!</text>

  <text x="834" y="298" text-anchor="middle" font-size="18" font-weight="800" fill="#a52a1d">Old row is now freshly cached for a full TTL</text>
</svg>`;

/* SVG 4 (Slide 7): Hai writer đồng thời chen nhau khi "Update DB -> Update cache". */
const twoWritersRace = () => `<svg viewBox="0 0 1110 330" width="1110" height="330" font-family="Arial">
  <!-- Header row -->
  <rect x="10" y="8" width="76" height="40" rx="6" fill="#336791"/>
  <text x="48" y="34" text-anchor="middle" font-size="18" font-weight="800" fill="#fff">Time</text>
  <rect x="94" y="8" width="526" height="40" rx="6" fill="#336791"/>
  <text x="357" y="34" text-anchor="middle" font-size="18" font-weight="800" fill="#fff">Concurrent Writers (A sets 1 · B sets 2)</text>
  <rect x="628" y="8" width="226" height="40" rx="6" fill="#2f7d4f"/>
  <text x="741" y="34" text-anchor="middle" font-size="18" font-weight="800" fill="#fff">Database</text>
  <rect x="862" y="8" width="238" height="40" rx="6" fill="#e08a1e"/>
  <text x="981" y="34" text-anchor="middle" font-size="18" font-weight="800" fill="#fff">Redis Cache</text>

  <!-- Row t1 -->
  <rect x="10" y="56" width="76" height="48" rx="6" fill="#eef4fa" stroke="#336791" stroke-width="1.5"/>
  <text x="48" y="86" text-anchor="middle" font-size="19" font-weight="800" fill="#245077">t1</text>
  <rect x="94" y="56" width="526" height="48" rx="6" fill="#eef4fa" stroke="#336791" stroke-width="1.5"/>
  <text x="114" y="86" font-size="18" font-weight="700" fill="#245077">Writer A:</text>
  <text x="214" y="86" font-size="18" fill="#262626" font-family="Menlo,monospace">DB write (value = 1)</text>
  <rect x="628" y="56" width="226" height="48" rx="6" fill="#fff" stroke="#bfbfbf" stroke-width="1.5"/>
  <text x="741" y="86" text-anchor="middle" font-size="20" font-weight="800" fill="#245077" font-family="Menlo,monospace">1</text>
  <rect x="862" y="56" width="238" height="48" rx="6" fill="#fff" stroke="#bfbfbf" stroke-width="1.5"/>
  <text x="981" y="86" text-anchor="middle" font-size="18" fill="#777">(old value)</text>

  <!-- Row t2 -->
  <rect x="10" y="112" width="76" height="48" rx="6" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="1.5"/>
  <text x="48" y="142" text-anchor="middle" font-size="19" font-weight="800" fill="#1f6b40">t2</text>
  <rect x="94" y="112" width="526" height="48" rx="6" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="1.5"/>
  <text x="114" y="142" font-size="18" font-weight="700" fill="#1f6b40">Writer B:</text>
  <text x="214" y="142" font-size="18" fill="#262626" font-family="Menlo,monospace">DB write (value = 2)</text>
  <rect x="628" y="112" width="226" height="48" rx="6" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2"/>
  <text x="741" y="142" text-anchor="middle" font-size="20" font-weight="800" fill="#1f6b40" font-family="Menlo,monospace">2</text>
  <rect x="862" y="112" width="238" height="48" rx="6" fill="#fff" stroke="#bfbfbf" stroke-width="1.5"/>
  <text x="981" y="142" text-anchor="middle" font-size="18" fill="#777">(old value)</text>

  <!-- Row t3 -->
  <rect x="10" y="168" width="76" height="48" rx="6" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="1.5"/>
  <text x="48" y="198" text-anchor="middle" font-size="19" font-weight="800" fill="#1f6b40">t3</text>
  <rect x="94" y="168" width="526" height="48" rx="6" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="1.5"/>
  <text x="114" y="198" font-size="18" font-weight="700" fill="#1f6b40">Writer B:</text>
  <text x="214" y="198" font-size="18" fill="#262626" font-family="Menlo,monospace">Cache SET (value = 2)</text>
  <text x="604" y="198" text-anchor="end" font-size="16" fill="#1f6b40" font-weight="700">arrives first</text>
  <rect x="628" y="168" width="226" height="48" rx="6" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="1.5"/>
  <text x="741" y="198" text-anchor="middle" font-size="20" font-weight="800" fill="#1f6b40" font-family="Menlo,monospace">2</text>
  <rect x="862" y="168" width="238" height="48" rx="6" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2"/>
  <text x="981" y="198" text-anchor="middle" font-size="20" font-weight="800" fill="#1f6b40" font-family="Menlo,monospace">2</text>

  <!-- Row t4 (conflict!) -->
  <rect x="10" y="224" width="76" height="52" rx="6" fill="#fde2e0" stroke="#c0392b" stroke-width="2.5"/>
  <text x="48" y="256" text-anchor="middle" font-size="19" font-weight="800" fill="#a52a1d">t4</text>
  <rect x="94" y="224" width="526" height="52" rx="6" fill="#fde2e0" stroke="#c0392b" stroke-width="2.5"/>
  <text x="114" y="256" font-size="18" font-weight="800" fill="#a52a1d">Writer A:</text>
  <text x="214" y="256" font-size="18" fill="#262626" font-family="Menlo,monospace">Cache SET (value = 1)</text>
  <text x="604" y="256" text-anchor="end" font-size="16" fill="#c0392b" font-weight="800">arrives LAST!</text>
  <rect x="628" y="224" width="226" height="52" rx="6" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2"/>
  <text x="741" y="256" text-anchor="middle" font-size="21" font-weight="800" fill="#1f6b40" font-family="Menlo,monospace">2 (truth)</text>
  <rect x="862" y="224" width="238" height="52" rx="6" fill="#c0392b"/>
  <text x="981" y="256" text-anchor="middle" font-size="21" font-weight="800" fill="#fff" font-family="Menlo,monospace">1 (STALE!)</text>

  <!-- Summary strip -->
  <text x="555" y="314" text-anchor="middle" font-size="20" font-weight="800" fill="#a52a1d">DB says 2, cache says 1 — for a full TTL. Writing values into cache is always a race.</text>
</svg>`;

/* SVG 5 (Slide 9): Cuộc đua T0 -> T3 sống sót qua thứ tự tốt nhất. */
const survivingRace = () => `<svg viewBox="0 0 1110 374" width="1110" height="374" font-family="Arial">
  <defs>
    <marker id="arG" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#888"/></marker>
  </defs>
  <!-- Vertical connector -->
  <line x1="46" y1="74" x2="46" y2="300" stroke="#bfbfbf" stroke-width="3"/>

  <!-- T0 -->
  <rect x="10" y="10" width="72" height="72" rx="10" fill="#336791"/>
  <text x="46" y="54" text-anchor="middle" font-size="23" font-weight="800" fill="#fff">T0</text>
  <rect x="96" y="10" width="1004" height="72" rx="10" fill="#eef4fa" stroke="#336791" stroke-width="2"/>
  <text x="116" y="42" font-size="20" font-weight="800" fill="#245077">Reader R misses</text>
  <text x="116" y="66" font-size="16" fill="#555">Key just expired; R heads to DB</text>
  <rect x="430" y="24" width="388" height="44" rx="8" fill="#1e1e1e"/>
  <text x="448" y="52" font-size="17" fill="#9cdcfe" font-family="Menlo,monospace">GET product:42  →  nil</text>
  <text x="838" y="42" font-size="17" font-weight="700" fill="#245077">Nothing wrong yet</text>
  <text x="838" y="65" font-size="16" fill="#555">Window only opens on a miss</text>

  <!-- T1 -->
  <rect x="10" y="102" width="72" height="72" rx="10" fill="#336791"/>
  <text x="46" y="146" text-anchor="middle" font-size="23" font-weight="800" fill="#fff">T1</text>
  <rect x="96" y="102" width="1004" height="72" rx="10" fill="#fff7ef" stroke="#e08a1e" stroke-width="2"/>
  <text x="116" y="134" font-size="20" font-weight="800" fill="#b85a2b">R reads the old row</text>
  <text x="116" y="158" font-size="16" fill="#555">Held in memory — then R stalls</text>
  <rect x="430" y="116" width="388" height="44" rx="8" fill="#1e1e1e"/>
  <text x="448" y="144" font-size="17" fill="#ce9178" font-family="Menlo,monospace">SELECT … → price = 129900</text>
  <text x="838" y="134" font-size="17" font-weight="700" fill="#b85a2b">Correct as of T1</text>
  <text x="838" y="157" font-size="16" fill="#555">GC pause / network hiccup</text>

  <!-- T2 -->
  <rect x="10" y="194" width="72" height="72" rx="10" fill="#2f7d4f"/>
  <text x="46" y="238" text-anchor="middle" font-size="23" font-weight="800" fill="#fff">T2</text>
  <rect x="96" y="194" width="1004" height="72" rx="10" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2"/>
  <text x="116" y="226" font-size="20" font-weight="800" fill="#1f6b40">W commits &amp; deletes</text>
  <text x="116" y="250" font-size="16" fill="#555">Right steps, right order</text>
  <rect x="430" y="208" width="388" height="44" rx="8" fill="#1e1e1e"/>
  <text x="448" y="236" font-size="16" fill="#7ee787" font-family="Menlo,monospace">UPDATE 99900 · UNLINK product:42</text>
  <text x="838" y="226" font-size="17" font-weight="700" fill="#1f6b40">Key does not exist yet</text>
  <text x="838" y="249" font-size="16" fill="#555">UNLINK succeeds as a no-op</text>

  <!-- T3 -->
  <rect x="10" y="286" width="72" height="76" rx="10" fill="#c0392b"/>
  <text x="46" y="332" text-anchor="middle" font-size="23" font-weight="800" fill="#fff">T3</text>
  <rect x="96" y="286" width="1004" height="76" rx="10" fill="#fdf0ee" stroke="#c0392b" stroke-width="3"/>
  <text x="116" y="318" font-size="20" font-weight="800" fill="#a52a1d">R writes stale value!</text>
  <text x="116" y="344" font-size="16" fill="#a52a1d">Resumes and fills cache</text>
  <rect x="430" y="302" width="388" height="44" rx="8" fill="#1e1e1e"/>
  <text x="448" y="330" font-size="17" fill="#ff7b72" font-family="Menlo,monospace">SET product:42 129900 EX 300</text>
  <text x="838" y="318" font-size="17" font-weight="800" fill="#a52a1d">Stale for full 300s!</text>
  <text x="838" y="343" font-size="16" fill="#555">No error · no log · no alert</text>
</svg>`;

/* SVG 6 (Slide 13): Replica lag biến vô hiệu hoá đúng thành bộ đệm ôi 5 phút. */
const replicaLag = () => `<svg viewBox="0 0 1110 334" width="1110" height="334" font-family="Arial">
  <defs>
    <marker id="rlG" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#2f7d4f"/></marker>
    <marker id="rlB" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#336791"/></marker>
    <marker id="rlR" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#c0392b"/></marker>
    <marker id="rlD" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#888"/></marker>
  </defs>
  <!-- Top 4 actors -->
  <rect x="12" y="10" width="210" height="60" rx="10" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <text x="117" y="38" text-anchor="middle" font-size="19" font-weight="800" fill="#245077">User / App</text>
  <text x="117" y="60" text-anchor="middle" font-size="16" fill="#555">edits bio, reloads</text>

  <rect x="294" y="10" width="210" height="60" rx="10" fill="#fff7ef" stroke="#e08a1e" stroke-width="2.5"/>
  <text x="399" y="38" text-anchor="middle" font-size="19" font-weight="800" fill="#b85a2b">Redis Cache</text>
  <text x="399" y="60" text-anchor="middle" font-size="16" fill="#555">TTL = 300s (5 min)</text>

  <rect x="576" y="10" width="210" height="60" rx="10" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="681" y="38" text-anchor="middle" font-size="19" font-weight="800" fill="#1f6b40">DB Primary</text>
  <text x="681" y="60" text-anchor="middle" font-size="16" fill="#1f6b40">has NEW bio</text>

  <rect x="888" y="10" width="210" height="60" rx="10" fill="#fdf0ee" stroke="#c0392b" stroke-width="2.5"/>
  <text x="993" y="38" text-anchor="middle" font-size="19" font-weight="800" fill="#a52a1d">Read Replica</text>
  <text x="993" y="60" text-anchor="middle" font-size="16" font-weight="700" fill="#c0392b">40 ms behind (OLD)</text>

  <!-- Async replication arrow -->
  <line x1="786" y1="40" x2="882" y2="40" stroke="#888" stroke-width="2.5" stroke-dasharray="5 4" marker-end="url(#rlD)"/>
  <text x="834" y="28" text-anchor="middle" font-size="16" fill="#666">40 ms</text>

  <!-- Lifelines -->
  <line x1="117" y1="70" x2="117" y2="326" stroke="#c9dbec" stroke-width="2.5"/>
  <line x1="399" y1="70" x2="399" y2="326" stroke="#f0d2b0" stroke-width="2.5"/>
  <line x1="681" y1="70" x2="681" y2="326" stroke="#b9dfc8" stroke-width="2.5"/>
  <line x1="993" y1="70" x2="993" y2="326" stroke="#eab8b2" stroke-width="2.5"/>

  <!-- Step 1: Write Primary -->
  <line x1="117" y1="108" x2="675" y2="108" stroke="#2f7d4f" stroke-width="3" marker-end="url(#rlG)"/>
  <rect x="195" y="79" width="320" height="23" rx="4" fill="#fff"/>
  <text x="355" y="97" text-anchor="middle" font-size="17" font-weight="700" fill="#1f6b40">1. UPDATE user SET bio = NEW</text>

  <!-- Step 2: UNLINK Redis -->
  <line x1="117" y1="154" x2="393" y2="154" stroke="#2f7d4f" stroke-width="3" marker-end="url(#rlG)"/>
  <rect x="150" y="125" width="215" height="23" rx="4" fill="#fff"/>
  <text x="257" y="143" text-anchor="middle" font-size="17" font-weight="700" fill="#1f6b40">2. UNLINK user:bio ✓</text>

  <!-- Step 3: Next read misses -->
  <line x1="117" y1="200" x2="393" y2="200" stroke="#336791" stroke-width="3" marker-end="url(#rlB)"/>
  <rect x="142" y="171" width="232" height="23" rx="4" fill="#fff"/>
  <text x="258" y="189" text-anchor="middle" font-size="17" font-weight="700" fill="#245077">3. Next load: GET → nil</text>

  <!-- Step 4: Read Replica returns OLD -->
  <line x1="117" y1="248" x2="987" y2="248" stroke="#c0392b" stroke-width="3" marker-end="url(#rlR)"/>
  <rect x="448" y="218" width="490" height="24" rx="4" fill="#fff"/>
  <text x="693" y="236" text-anchor="middle" font-size="17" font-weight="800" fill="#a52a1d">4. SELECT on lagging replica → returns OLD bio!</text>

  <!-- Step 5: Cache OLD for 300s -->
  <line x1="117" y1="305" x2="393" y2="305" stroke="#c0392b" stroke-width="3.5" marker-end="url(#rlR)"/>
  <rect x="130" y="268" width="252" height="26" rx="6" fill="#c0392b"/>
  <text x="256" y="287" text-anchor="middle" font-size="17" font-weight="800" fill="#fff">5. SET OLD bio EX 300</text>
  <rect x="416" y="290" width="368" height="26" rx="4" fill="#fff"/>
  <text x="424" y="310" font-size="18" font-weight="800" fill="#a52a1d">← Cached wrong for 5 full minutes!</text>
</svg>`;

/* SVG 7 (Slide 16): Cây quyết định độ nhất quán theo từng trường. */
const decisionTree = () => `<svg viewBox="0 0 1110 246" width="1110" height="246" font-family="Arial">
  <defs>
    <marker id="dtA" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#b85a2b"/></marker>
  </defs>
  <rect x="10" y="72" width="248" height="100" rx="12" fill="#fffaf5" stroke="#b85a2b" stroke-width="3"/>
  <text x="134" y="108" text-anchor="middle" font-size="20" font-weight="800" fill="#b85a2b">What if this field</text>
  <text x="134" y="136" text-anchor="middle" font-size="20" font-weight="800" fill="#b85a2b">is stale for 60s?</text>
  <text x="134" y="160" text-anchor="middle" font-size="16" fill="#666">decide per field</text>

  <path d="M258,100 L330,42" stroke="#b85a2b" stroke-width="3" marker-end="url(#dtA)"/>
  <path d="M258,122 L330,122" stroke="#b85a2b" stroke-width="3" marker-end="url(#dtA)"/>
  <path d="M258,144 L330,204" stroke="#b85a2b" stroke-width="3" marker-end="url(#dtA)"/>

  <rect x="336" y="8" width="368" height="66" rx="10" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="3"/>
  <text x="520" y="36" text-anchor="middle" font-size="21" font-weight="800" fill="#1f6b40">TTL + write-then-delete</text>
  <text x="520" y="60" text-anchor="middle" font-size="16" fill="#555">“nothing anyone notices” — default</text>

  <rect x="336" y="90" width="368" height="66" rx="10" fill="#fff7ef" stroke="#e08a1e" stroke-width="3"/>
  <text x="520" y="118" text-anchor="middle" font-size="21" font-weight="800" fill="#b85a2b">Version guard or CDC</text>
  <text x="520" y="142" text-anchor="middle" font-size="16" fill="#555">rare fields with strict staleness limits</text>

  <rect x="336" y="172" width="368" height="66" rx="10" fill="#fdf0ee" stroke="#c0392b" stroke-width="3"/>
  <text x="520" y="200" text-anchor="middle" font-size="21" font-weight="800" fill="#a52a1d">Do NOT cache that field</text>
  <text x="520" y="224" text-anchor="middle" font-size="16" fill="#555">if you truly require strong consistency</text>

  <text x="730" y="34" font-size="18" font-weight="800" fill="#1f6b40">bios, descriptions, catalogs</text>
  <text x="730" y="58" font-size="17" fill="#555">simple, cheap, eventually consistent</text>

  <text x="730" y="116" font-size="18" font-weight="800" fill="#b85a2b">prices, permissions</text>
  <text x="730" y="140" font-size="17" fill="#555">extra ops cost — justify it explicitly</text>

  <text x="730" y="198" font-size="18" font-weight="800" fill="#a52a1d">account balance, auth state</text>
  <text x="730" y="222" font-size="17" fill="#555">read straight from the primary DB</text>
</svg>`;

/* Thin-stroke 24x24 icons for icards. */
const icoClock = iconSvg('<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>', '#2f7d4f');
const icoZap = iconSvg('<path d="M13 2L3 14h7l-1 8 10-12h-7l1-8z"/>', '#e08a1e');
const icoShield = iconSvg('<path d="M12 3l8 4v5c0 5-3.5 8-8 9-4.5-1-8-4-8-9V7l8-4z"/><path d="M9 12l2 2 4-4"/>', '#336791');
const icoLayers = iconSvg('<path d="M12 2L2 7l10 5 10-5-10-5z"/><path d="M2 12l10 5 10-5"/><path d="M2 17l10 5 10-5"/>', '#2f7d4f');
const icoFollow = iconSvg('<circle cx="12" cy="12" r="9"/><path d="M8 12h8"/><path d="M13 8l4 4-4 4"/>', '#336791');
const icoWrench = iconSvg('<path d="M14.7 6.3a4 4 0 0 0-5.4 5.4l-5.3 5.3a2 2 0 1 0 2.8 2.8l5.3-5.3a4 4 0 0 0 5.4-5.4l-2.2 2.2-2.8-2.8 2.2-2.2z"/>', '#c0392b');

export const slides = lamDeck({ chuong: 'Chapter 6 — Caching properly', bai: '6.4' }, [
  /* 1. Cover */
  {
    cover: true,
    t: 'Consistency: the cache<br>and the database disagree',
    sub: 'Four write orderings, the surviving race,<br>replica lag, and when CDC is worth it.',
  },

  /* 2. Learning goals */
  {
    t: 'What you will get from this lesson',
    to: true,
    body: `
<ul>
<li>Why <b>two stores without a shared transaction</b> always open a consistency window</li>
<li>The <b>four write orderings</b>, ranked worst to best — and why <b>delete beats update</b></li>
<li>The <b>one rare race</b> that survives the best ordering — and three ways to narrow it</li>
<li><b>Read-your-writes &amp; replica lag</b>: why “the cache is broken” is rarely your delete code</li>
<li><b>Change Data Capture (CDC)</b> — and how to avoid over-building consistency</li>
</ul>
${box('Why cache invalidation is famous', 'Phil Karlton (quoted by Martin Fowler): <i>“There are only two hard things in Computer Science: <b>cache invalidation</b> and naming things.”</i> This lesson shows why — and how to handle it calmly.', 'lam')}`,
  },

  /* 3. Everyday example first */
  {
    t: 'Everyday example first: two boards, one price',
    body: `
${twoBoards()}
<p style="font-size:22px;margin:0">Updating a coffee price means touching <b>two separate places</b>: the master book in the office and the menu board at the counter. While you walk from one to the other, both cannot agree.</p>
${two(
  box('What you cannot do', 'You cannot freeze time across two independent stores with one lock.', 'do2'),
  box('What you CAN do', 'Choose the order that makes disagreement <b>small, rare, and self-healing</b>.', 'xanh'),
)}`,
  },

  /* 4. Root cause */
  {
    t: 'The root cause: two stores, no shared transaction',
    body: `
${twoStores()}
<ul style="font-size:22px">
<li>Every write touches <b>store #1</b>, then <b>store #2</b> — a concurrent reader can arrive in between and observe a state consistent with neither.</li>
<li>You cannot eliminate that window completely; your choice of <b>ordering</b> decides whether stale data is tiny and brief, or large and stuck for the full TTL.</li>
</ul>
${box('Design principle', 'Make inconsistency <b>small, rare, and self-healing</b> — never large, common, and permanent.', 'lam')}`,
  },

  /* 5. Four orderings overview */
  {
    t: 'Four write orderings, ranked worst to best',
    body: `
${bang(
  ['Rank & Ordering', 'What goes wrong', 'Consequence'],
  [
    ['❌ 1 · Worst — Update cache, then DB', 'DB write fails or rolls back after cache updated', 'Cache serves <b class="do">fictional data</b> until TTL'],
    ['❌ 2 · Bad — Delete cache, then update DB', 'Reader misses in the wide gap before DB commit', 'Old row freshly cached for a <b class="do">full TTL</b>'],
    ['⚠ 3 · Tempting — Update DB, then update cache', 'Two concurrent writers finish cache writes out of order', 'Older value overwrites newer for a <b class="do">full TTL</b>'],
    ['✅ 4 · Best — Update DB, then delete cache', 'Only one rare slow-reader race on a cache miss', '<b class="xanh">Idempotent delete</b>; next read loads truth'],
  ],
  { crit: true, co: 19, hl: [3] },
)}
${box('The key insight', '<b>Writing values</b> into a cache is always a race between concurrent writers. <b>Deleting</b> a key is idempotent — calling it twice or in any order always leaves the same empty slot.', 'xanh')}`,
  },

  /* 6. Why cache-first fails (#1 & #2) */
  {
    t: 'Why “cache first” fails: fiction and stale fills',
    body: `
${cacheFirstFails()}
${two(
  box('Never publish uncommitted data', 'Updating cache before the DB can leave a value in Redis that was <b>never committed anywhere</b>.', 'do2'),
  box('The “clear it first!” trap', 'Deleting before committing feels intuitive — and opens a wide window where readers reliably re-cache the old row.', 'do2'),
)}`,
  },

  /* 7. Why update-DB-then-update-cache fails (#3) */
  {
    t: 'Why “update DB, then update cache” still races',
    body: `
${twoWritersRace()}
${box('Why UNLINK beats SET every time', 'If both Writer A and Writer B call <b>UNLINK</b> instead of <b>SET</b>, arrival order no longer matters: deleting twice removes the key, and whoever reads next reloads <b>2</b> from the database.', 'xanh')}`,
  },

  /* 8. Best ordering + code */
  {
    t: 'The best ordering: update DB, then delete cache',
    body: `
${ts(`// The ordering to write. Note: DB first, delete second, and the delete
// is best-effort — the TTL is what makes it safe if this line never runs.
await db.$transaction(async (tx) => {
  await tx.product.update({ where: { id }, data });
});
await redis.unlink(\`product:\${id}\`).catch(logAndContinue);`, { hl: [4, 6] })}
${two(
  box('Cache-aside with invalidation', '<b>DB commit first, delete second.</b> Because delete is idempotent, concurrent writers cannot order themselves wrongly — the next reader reloads the committed row.', 'xanh'),
  box('Why best-effort + TTL?', 'If the process crashes right after commit or Redis hiccups, ' + c('.catch(logAndContinue)') + ' keeps the write alive — and the <b>TTL</b> guarantees the key heals itself.', 'lam'),
)}
<p style="font-size:22px;margin:0">This is the ordering you should write by default — yet <b>one rare race</b> still survives it.</p>`,
  },

  /* 9. The surviving race (T0–T3) */
  {
    t: 'The one race that survives the best ordering',
    body: `
${survivingRace()}
${box('The only window left open', 'Writer W did everything right, in the right order. Yet the cache holds <b>129900</b> while the DB has held <b>99900</b> since T2 — with <b>no error, no log line, and no alert</b>.', 'do2')}`,
  },

  /* 10. How worried should you be? */
  {
    t: 'How worried should you be about that race?',
    body: `
${icards([
  [icoClock, 'Why it is rare', 'Reader R must stall between ' + c('SELECT') + ' and ' + c('SET') + ' for <b>longer than W’s entire write transaction + delete</b> — inside a window that opens only on a miss.'],
  [icoZap, 'Rare does not mean never', 'A <b>GC pause</b>, slow serialisation step, network hiccup, or an oversubscribed container can stall a reader long enough to trigger T3.'],
  [icoShield, 'Why TTL stays mandatory', 'Lesson 6.2 insists on keeping a <b>TTL as a backstop</b> even with explicit invalidation — it bounds how long a T3 stale fill can live.'],
], 3, { fs: 19 })}
${box('Pragmatic engineering verdict', 'For most applications, <b>“rare and bounded by 300 seconds”</b> is the right amount of wrong. Only when 300 seconds is genuinely unacceptable do you add extra machinery.', 'xanh')}
<p style="font-size:21px;color:#555;margin:0">Next: three concrete ways to narrow that window when a field truly cannot stay stale.</p>`,
  },

  /* 11. Three ways to narrow it further */
  {
    t: 'Three ways to narrow the window further',
    body: `
${ts(`// 1 · Delayed double delete — cheap, covers the T3 write-back
await db.product.update({ where: { id }, data });
await redis.unlink(key);
setTimeout(() => redis.unlink(key).catch(noop), 500);   // again, after the window

// 2 · Set a short TTL instead of deleting — bounds the damage explicitly
await redis.expire(key, 5);        // a late write-back can only live 5s

// 3 · Version the value and refuse to go backwards (needs Lua, Chapter 7)
//    store {v: rowVersion, data}; on write, only overwrite if v is newer`, { sm: true, hl: [4, 7, 10] })}
${cards([
  ['1 · Delayed double delete', 'Deletes again after any in-flight reader has written back. Use a real <b>job queue</b> in production — ' + c('setTimeout') + ' dies with the process.'],
  ['2 · Short TTL (EXPIRE 5)', 'Caps stale survival at <b>5 seconds</b> with zero background work — at the cost of a guaranteed miss shortly after every write.'],
  ['3 · Version guard (Lua)', 'Stores ' + c('updatedAt') + ' or version with the payload; cache-fill refuses to overwrite newer with older. Needs <b>Lua</b> (Chapter 7).'],
], 3)}`,
  },

  /* 12. Trade-offs & two dead ends */
  {
    t: 'Comparing mitigations — and two dead ends',
    body: `
${bang(
  ['Mechanism', 'What it buys you', 'Cost / requirement'],
  [
    ['Write-then-delete + TTL', 'Rare T0–T3 race, bounded by 300s', 'Zero extra infra — default for most apps'],
    ['Delayed double delete', 'Wipes a slow reader’s T3 stale fill', 'Crude; needs a durable job queue if it matters'],
    ['Short TTL (EXPIRE key 5)', 'Explicit 5-second cap on staleness', 'Zero background work; forced miss right after write'],
    ['Version guard ({v, data})', 'Refuses to go backwards — exact', 'Needs Lua (compare-and-set is not 1 Redis command)'],
  ],
  { crit: true, co: 18, hl: [0] },
)}
${two(
  box('✗ MULTI does not help here', 'A Redis ' + c('MULTI') + ' transaction only makes Redis commands atomic <b>with each other</b>. It knows nothing about your database — there is no distributed transaction available (Chapter 7).', 'do2'),
  box('✗ Do not reach for two-phase commit', 'Makes every write slower, adds a coordinator that can itself fail, and buys a guarantee a 300-second TTL already approximates. <b>Wrong hill.</b>', 'do2'),
)}
${box('Rule of thumb', 'Keep <b>write-then-delete + TTL</b> as your baseline; add a mitigation only for fields where 300s of staleness truly hurts — never reach for ' + c('MULTI') + ' or 2PC.', 'lam')}`,
  },

  /* 13. Read-your-writes & replica lag */
  {
    t: 'Read-your-writes: the bug users actually report',
    body: `
${replicaLag()}
${box('The #1 “cache is broken” bug on replicated systems', 'Every step behaved correctly — yet the user sees their <b>old bio for five minutes</b>. Suspect <b>replica lag</b> before blaming your invalidation code.', 'do2')}`,
  },

  /* 14. Fixing replica lag */
  {
    t: 'Fixing replica lag (and watching Redis replicas)',
    body: `
${js(`// Fix 1: after a write, pin this user's reads to the primary briefly
await redis.set(\`pin:\${userId}\`, '1', { EX: 10 });

// …in the read path
const pinned = await redis.exists(\`pin:\${userId}\`);
const row = pinned
  ? await dbPrimary.user.findUnique({ where: { id: userId } })
  : await dbReplica.user.findUnique({ where: { id: userId } });
if (!pinned) await redis.set(key, JSON.stringify(row), { EX: ttl });`, { hl: [2, 5, 9] })}
${two(
  box('Fix 2: never fill cache from a replica', 'Serve reads from a read replica directly to the caller, but <b>do not write them into Redis</b>. Only primary reads populate the cache.', 'xanh'),
  box('Watch out: Redis replicas too (Ch. 11)', 'Redis read replicas replicate asynchronously as well — a read-scaled Redis reintroduces this exact read-your-writes bug one layer up.', 'lam'),
)}
<p style="font-size:21px;margin:0"><b>Two safe paths:</b> pin the writer’s reads to the primary for ~10s, or keep replica reads out of Redis entirely — both stop a 40 ms lag from becoming a 5-minute stale cache.</p>`,
  },

  /* 15. Industrial answer: CDC */
  {
    t: 'The industrial answer: Change Data Capture (CDC)',
    body: `
${flow([
  { t: 'DB Commit Log', s: 'WAL / MySQL binlog', mau: '#336791' },
  { t: 'Debezium', s: 'streams changes', mau: '#e08a1e' },
  { t: 'Kafka / Redpanda', s: 'ordered event log', mau: '#b85a2b' },
  { t: 'Consumer', s: 'event → UNLINK', mau: '#2f7d4f' },
], { h: 136, fs: 19 })}
${icards([
  [icoLayers, 'Every write path covered', 'Admin panel, migration script, manual ' + c('psql') + ' at 2am, third-party tools — places that <b>forget</b> to invalidate are covered automatically.'],
  [icoFollow, 'Following, not racing', 'Events come from committed log entries (ms lag, strictly ordered), eliminating the “cache the pre-write row” family of races.'],
  [icoWrench, 'Operational cost', 'You now run Kafka or Redpanda, a connector, consumers, and monitoring. Right at large scale — <b>over-building</b> below it.'],
], 3, { fs: 19 })}
<p style="font-size:21px;color:#555;margin:0">If a 300-second stale window is survivable, <b>TTL + write-then-delete</b> is the smarter engineering choice.</p>`,
  },

  /* 16. Pitfall & per-field decision tree */
  {
    t: 'Pitfall: chasing perfect consistency',
    body: `
${vsd(
  `<p style="font-size:19px;margin:0">Adding job queues, Lua scripts, and CDC everywhere creates <b>new failure modes</b>: dropped jobs, schema-script drift, pipeline outages, and on-call pages — often worse than 60s of staleness.</p>`,
  `<p style="font-size:19px;margin:0">Ask honestly: <b>“what actually happens if this value is wrong for 60 seconds?”</b> Decide <b>per field</b>, write the decision down, and keep most fields eventually consistent on purpose.</p>`,
  '✗ Over-building consistency',
  '✓ Decide per field',
)}
${decisionTree()}`,
  },

  /* 17. Exercise */
  {
    t: 'Exercise: find the stale read',
    body: two(
      cot(
        `<p style="margin:0;font-size:21px"><b>Scenario A — Spot &amp; fix the bug:</b></p>`,
        ts(`// Buggy update handler
await redis.unlink(\`product:\${id}\`);
await db.$transaction(async (tx) => {
  await tx.product.update({
    where: { id }, data,
  });
});`, { sm: true, hl: [2] }),
        `<p style="margin:2px 0 0;font-size:20px"><b>Scenario B:</b> After fixing Scenario A (DB first, then ` + c('UNLINK') + `), users still see their old bio for 5 minutes after saving.</p>`,
      ),
      cot(
        `<ol style="font-size:20px;margin:0;gap:5px">
<li>What happens if a reader misses between lines 2 and 3 in Scenario A?</li>
<li>How do you fix Scenario A — and what protects you if Redis is unreachable?</li>
<li>What is the likely culprit in Scenario B, and how do you fix it?</li>
</ol>`,
        box('Answers', '<b>1)</b> The reader hits the DB before commit, reads the <b>old</b> row, and caches it for a full TTL.<br><b>2)</b> Move ' + c('redis.unlink(...)') + ' <b>after</b> ' + c('db.$transaction') + ' with ' + c('.catch(logAndContinue)') + '; the <b>TTL</b> is your safety net.<br><b>3)</b> <b>Replica lag</b> — the miss read a lagging replica and cached the old bio. Fix: pin reads to primary (' + c('pin:${userId}') + ', EX 10) or never cache replica reads.', 'xanh'),
      ),
    ),
  },

  /* 18. Check yourself */
  {
    t: 'Check yourself',
    to: true,
    giua: true,
    body: `
<p style="margin:0;font-size:22px;color:#666">Pause and answer each question from memory before checking the green box below:</p>
<ol>
<li>Why is <b>update DB → delete cache</b> safer than <b>update DB → update cache</b>?</li>
<li>If you call ${c('UNLINK')} after every database write, why must cached keys still have a <b>TTL</b>?</li>
<li>Why can’t Redis ${c('MULTI')} make “commit the row and delete the cache key” atomic?</li>
</ol>
${box('Answers', '<b>1)</b> Delete is idempotent — concurrent writers cannot overwrite a newer value with an older one.<br><b>2)</b> TTL bounds both failed or crashed deletes and the rare T0–T3 slow-reader stale write-back.<br><b>3)</b> ' + c('MULTI') + ' only groups Redis commands with each other — it knows nothing about your SQL database.', 'xanh')}`,
  },

  /* 19. Summary & key terms */
  {
    t: 'Summary & key terms',
    body: `
${two(
  cot(
    `<p style="margin:0;font-size:21px;font-weight:800;color:#245077">Four key takeaways</p>`,
    `<ul style="font-size:20px;gap:8px">
<li><b>Write DB first, delete cache second</b> — delete is idempotent, so concurrent writers cannot order themselves wrongly.</li>
<li><b>Keep TTL as a backstop</b> — bounds the one rare slow-reader race (T0–T3) and any failed invalidation.</li>
<li><b>Suspect replica lag first</b> on “cache is broken” bugs — pin user reads to primary briefly after a write.</li>
<li><b>Do not over-build</b> — short TTL + write-then-delete for most fields; version guards / CDC only when justified; never cache fields needing strong consistency.</li>
</ul>`,
  ),
  bang(
    ['Key term', 'Meaning'],
    [
      ['Write-then-delete', 'Update DB, then UNLINK cache (best default)'],
      ['Delete-then-write', 'Wrong: gap lets readers cache the old row'],
      ['Delayed double delete', 'Second UNLINK after the write-back window'],
      ['Version guard', 'Refuse older write-back using Lua (Ch. 7)'],
      ['Replica lag', 'Lagging replica fills cache with pre-write row'],
      ['CDC', 'Stream DB commit log (Debezium) → UNLINK'],
    ],
    { crit: true, co: 16 },
  ),
)}
${box('Practice & Further Reading', 'Code Lab: <b>Practice: find the stale read</b> (cuongthai.com/code-lab) · Connected: <b>Node.js 12.2</b> (Cache-aside) · Reading: <b>Two Hard Things</b> (Fowler) &amp; <b>Debezium</b> · Up next: <b>Chapter 7</b> (Lua &amp; ' + c('MULTI') + ')', 'lam')}`,
  },
]);
