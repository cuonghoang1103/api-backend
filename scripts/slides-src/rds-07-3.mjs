/**
 * rds-07-3 — Redis · Chapter 7 · Lesson 7.3 "Lua: moving the logic into the server".
 * Nguồn: ngu-canh/bai-web.html (mọi lệnh & output chạy thật trên Redis).
 */
import { lamDeck, lua, runRedis, bang, two, cot, box, cards, icards, iconSvg, flow, kw, vsd, c } from './_rds-chung.mjs';

export const deck = {
  key: 'rds-07-3',
  code: 'RDS 7.3',
  title: 'Lua: moving the logic into the server',
  sub: 'EVAL · KEYS & ARGV · type rules · EVALSHA · safe scripts',
};

/* SVG 1 — Ẩn dụ đời thường: đi lại 2 vòng ở quầy vs 1 phiếu hướng dẫn kín cho 1 nhân viên. */
const tellerSvg = () => `<svg viewBox="0 0 1110 268" width="1110" height="268" font-family="Arial">
  <defs>
    <marker id="m-clk-r" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#c0392b"/></marker>
    <marker id="m-clk-g" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#2f7d4f"/></marker>
  </defs>
  <!-- Left: 2 trips -->
  <rect x="6" y="6" width="530" height="256" rx="14" fill="#fdf0ee" stroke="#c0392b" stroke-width="2.5"/>
  <text x="271" y="38" text-anchor="middle" font-size="21" font-weight="800" fill="#a52a1d">Without Lua: two trips to the counter</text>
  <rect x="26" y="56" width="222" height="68" rx="10" fill="#fff" stroke="#c0392b" stroke-width="2"/>
  <text x="137" y="84" text-anchor="middle" font-size="18" font-weight="700" fill="#262626">1. Ask: "Stock left?"</text>
  <text x="137" y="109" text-anchor="middle" font-size="16" fill="#666">Clerk replies: "1 item"</text>
  <line x1="137" y1="126" x2="137" y2="162" stroke="#c0392b" stroke-width="3" marker-end="url(#m-clk-r)"/>
  <rect x="26" y="166" width="222" height="72" rx="10" fill="#fff" stroke="#c0392b" stroke-width="2"/>
  <text x="137" y="196" text-anchor="middle" font-size="18" font-weight="700" fill="#262626">2. Return: "Take 1"</text>
  <text x="137" y="222" text-anchor="middle" font-size="16" fill="#a52a1d" font-weight="700">Oversold — or retry!</text>
  <rect x="276" y="70" width="242" height="76" rx="10" fill="#fff7ef" stroke="#e08a1e" stroke-width="2.5" stroke-dasharray="6 4"/>
  <text x="397" y="102" text-anchor="middle" font-size="18" font-weight="800" fill="#b85a2b">Another buyer cuts in!</text>
  <text x="397" y="128" text-anchor="middle" font-size="16" fill="#555">buys the last item in the gap</text>
  <line x1="274" y1="114" x2="150" y2="144" stroke="#e08a1e" stroke-width="2.5" stroke-dasharray="5 4" marker-end="url(#m-clk-r)"/>
  <text x="397" y="196" text-anchor="middle" font-size="17" font-weight="700" fill="#a52a1d">Gap between read &amp; write</text>
  <text x="397" y="220" text-anchor="middle" font-size="16" fill="#666">lets other clients interleave</text>

  <!-- Right: 1 sealed checklist -->
  <rect x="562" y="6" width="542" height="256" rx="14" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="833" y="38" text-anchor="middle" font-size="21" font-weight="800" fill="#1f6b40">With Lua: one sealed checklist, one clerk</text>
  <rect x="582" y="60" width="136" height="178" rx="10" fill="#fff" stroke="#94a3b8" stroke-width="2"/>
  <circle cx="650" cy="96" r="14" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <circle cx="650" cy="134" r="14" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <circle cx="650" cy="172" r="14" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <text x="650" y="218" text-anchor="middle" font-size="16" font-weight="700" fill="#555">Others wait</text>
  <line x1="734" y1="62" x2="734" y2="236" stroke="#e08a1e" stroke-width="3" stroke-dasharray="6 5"/>
  <rect x="752" y="56" width="332" height="184" rx="12" fill="#fff" stroke="#2f7d4f" stroke-width="3"/>
  <rect x="752" y="56" width="332" height="38" rx="10" fill="#2f7d4f"/>
  <text x="918" y="81" text-anchor="middle" font-size="18" font-weight="800" fill="#fff">Single Redis thread (atomic)</text>
  <text x="774" y="124" font-size="18" fill="#262626">1. Check current stock</text>
  <text x="774" y="154" font-size="18" fill="#262626">2. If &lt;= 0 → OUT_OF_STOCK</text>
  <text x="774" y="184" font-size="18" fill="#262626">3. Else DECR &amp; reply</text>
  <text x="918" y="224" text-anchor="middle" font-size="17" font-weight="800" fill="#1f6b40">1 round trip · zero interleaving</text>
</svg>`;

/* SVG 2 — So sánh MULTI vs WATCH vs Lua EVAL (3 đường băng). */
const compareSvg = () => `<svg viewBox="0 0 1110 354" width="1110" height="354" font-family="Arial">
  <defs>
    <marker id="m-cmp-g" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#64748b"/></marker>
    <marker id="m-cmp-o" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#e08a1e"/></marker>
    <marker id="m-cmp-r" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#c0392b"/></marker>
    <marker id="m-cmp-v" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#2f7d4f"/></marker>
  </defs>

  <!-- Row 1: MULTI / EXEC -->
  <rect x="6" y="6" width="1098" height="96" rx="12" fill="#f8fafc" stroke="#94a3b8" stroke-width="2"/>
  <rect x="16" y="17" width="176" height="74" rx="10" fill="#336791"/>
  <text x="104" y="49" text-anchor="middle" font-size="20" font-weight="800" fill="#fff">MULTI / EXEC</text>
  <text x="104" y="75" text-anchor="middle" font-size="16" fill="#dbe7f3">Lesson 7.1</text>
  <rect x="216" y="23" width="210" height="62" rx="9" fill="#fff" stroke="#64748b" stroke-width="2"/>
  <text x="321" y="50" text-anchor="middle" font-size="18" font-weight="700" fill="#333">Queue cmds blind</text>
  <text x="321" y="73" text-anchor="middle" font-size="16" fill="#666">no values seen yet</text>
  <line x1="428" y1="54" x2="466" y2="54" stroke="#64748b" stroke-width="3" marker-end="url(#m-cmp-g)"/>
  <rect x="470" y="23" width="210" height="62" rx="9" fill="#fff" stroke="#64748b" stroke-width="2"/>
  <text x="575" y="50" text-anchor="middle" font-size="18" font-weight="700" fill="#333">EXEC runs all</text>
  <text x="575" y="73" text-anchor="middle" font-size="16" fill="#666">atomic batch</text>
  <line x1="682" y1="54" x2="720" y2="54" stroke="#c0392b" stroke-width="3" marker-end="url(#m-cmp-r)"/>
  <rect x="724" y="21" width="366" height="66" rx="10" fill="#fdf0ee" stroke="#c0392b" stroke-width="2.5"/>
  <text x="907" y="50" text-anchor="middle" font-size="19" font-weight="800" fill="#a52a1d">✗ Cannot branch on a read</text>
  <text x="907" y="74" text-anchor="middle" font-size="16" fill="#666">no if / else inside MULTI</text>

  <!-- Row 2: WATCH + MULTI -->
  <rect x="6" y="114" width="1098" height="124" rx="12" fill="#fffaf3" stroke="#e08a1e" stroke-width="2"/>
  <rect x="16" y="139" width="176" height="74" rx="10" fill="#e08a1e"/>
  <text x="104" y="171" text-anchor="middle" font-size="19" font-weight="800" fill="#fff">WATCH + MULTI</text>
  <text x="104" y="197" text-anchor="middle" font-size="16" fill="#fff3e0">Lesson 7.2</text>
  <rect x="216" y="126" width="144" height="58" rx="9" fill="#fff" stroke="#e08a1e" stroke-width="2"/>
  <text x="288" y="152" text-anchor="middle" font-size="17" font-weight="700" fill="#333">WATCH + GET</text>
  <text x="288" y="173" text-anchor="middle" font-size="16" fill="#666">RTT #1</text>
  <line x1="362" y1="155" x2="390" y2="155" stroke="#e08a1e" stroke-width="3" marker-end="url(#m-cmp-o)"/>
  <rect x="394" y="126" width="136" height="58" rx="9" fill="#fff" stroke="#e08a1e" stroke-width="2"/>
  <text x="462" y="152" text-anchor="middle" font-size="17" font-weight="700" fill="#333">App decides</text>
  <text x="462" y="173" text-anchor="middle" font-size="16" fill="#666">client side</text>
  <line x1="532" y1="155" x2="560" y2="155" stroke="#e08a1e" stroke-width="3" marker-end="url(#m-cmp-o)"/>
  <rect x="564" y="126" width="116" height="58" rx="9" fill="#fff" stroke="#e08a1e" stroke-width="2"/>
  <text x="622" y="152" text-anchor="middle" font-size="17" font-weight="700" fill="#333">EXEC</text>
  <text x="622" y="173" text-anchor="middle" font-size="16" fill="#666">RTT #2</text>
  <path d="M622,184 L622,216 L288,216 L288,188" fill="none" stroke="#c0392b" stroke-width="2.5" stroke-dasharray="5 3" marker-end="url(#m-cmp-r)"/>
  <rect x="378" y="202" width="154" height="26" rx="6" fill="#fffaf3"/>
  <text x="455" y="221" text-anchor="middle" font-size="16" font-weight="700" fill="#c0392b">nil → retry loop!</text>
  <line x1="682" y1="155" x2="720" y2="155" stroke="#e08a1e" stroke-width="3" marker-end="url(#m-cmp-o)"/>
  <rect x="724" y="124" width="366" height="66" rx="10" fill="#fff3e0" stroke="#e08a1e" stroke-width="2.5"/>
  <text x="907" y="153" text-anchor="middle" font-size="19" font-weight="800" fill="#b85a2b">⚠ Retries amplify load</text>
  <text x="907" y="177" text-anchor="middle" font-size="16" fill="#666">poor on hot / contended keys</text>

  <!-- Row 3: Lua EVAL -->
  <rect x="6" y="250" width="1098" height="98" rx="12" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <rect x="16" y="262" width="176" height="74" rx="10" fill="#2f7d4f"/>
  <text x="104" y="294" text-anchor="middle" font-size="20" font-weight="800" fill="#fff">Lua EVAL</text>
  <text x="104" y="320" text-anchor="middle" font-size="16" fill="#d9f2e3">Lesson 7.3</text>
  <rect x="216" y="266" width="464" height="66" rx="10" fill="#fff" stroke="#2f7d4f" stroke-width="3"/>
  <text x="448" y="294" text-anchor="middle" font-size="19" font-weight="800" fill="#1f6b40">GET  →  if / else  →  DECR</text>
  <text x="448" y="319" text-anchor="middle" font-size="16" fill="#555">entire script runs inside Redis (1 round trip)</text>
  <line x1="682" y1="299" x2="720" y2="299" stroke="#2f7d4f" stroke-width="3" marker-end="url(#m-cmp-v)"/>
  <rect x="724" y="266" width="366" height="66" rx="10" fill="#e6f5ec" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="907" y="295" text-anchor="middle" font-size="19" font-weight="800" fill="#1f6b40">✓ Atomic · 1 RTT · 0 retries</text>
  <text x="907" y="319" text-anchor="middle" font-size="16" fill="#555">no interleaving possible</text>
</svg>`;

/* SVG 3 — Giải phẫu lệnh EVAL: script, numkeys, KEYS[], ARGV[]. */
const evalAnatomySvg = () => `<svg viewBox="0 0 1110 194" width="1110" height="194" font-family="Arial">
  <defs>
    <marker id="m-ev-b" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#336791"/></marker>
    <marker id="m-ev-o" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#e08a1e"/></marker>
    <marker id="m-ev-g" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#2f7d4f"/></marker>
  </defs>
  <rect x="8" y="10" width="1094" height="62" rx="10" fill="#1e1e1e"/>
  <rect x="20" y="20" width="76" height="42" rx="7" fill="#2d3a4a"/>
  <text x="58" y="47" text-anchor="middle" font-size="18" font-weight="800" fill="#569cd6" font-family="Menlo,monospace">EVAL</text>
  <rect x="106" y="20" width="468" height="42" rx="7" fill="#362c28"/>
  <text x="340" y="47" text-anchor="middle" font-size="16" font-weight="700" fill="#ce9178" font-family="Menlo,monospace">"return {KEYS[1], KEYS[2], ARGV[1], ARGV[2]}"</text>
  <rect x="584" y="20" width="52" height="42" rx="7" fill="#4a3319" stroke="#e08a1e" stroke-width="2"/>
  <text x="610" y="47" text-anchor="middle" font-size="19" font-weight="800" fill="#ffd54f" font-family="Menlo,monospace">2</text>
  <rect x="646" y="20" width="210" height="42" rx="7" fill="#1e3a52" stroke="#569cd6" stroke-width="2"/>
  <text x="751" y="47" text-anchor="middle" font-size="18" font-weight="800" fill="#9cdcfe" font-family="Menlo,monospace">k1      k2</text>
  <rect x="866" y="20" width="224" height="42" rx="7" fill="#1f3d2b" stroke="#4ec9b0" stroke-width="2"/>
  <text x="978" y="47" text-anchor="middle" font-size="18" font-weight="800" fill="#7ee787" font-family="Menlo,monospace">a1      a2</text>

  <!-- Connectors -->
  <line x1="280" y1="74" x2="280" y2="104" stroke="#336791" stroke-width="2.5" marker-end="url(#m-ev-b)"/>
  <line x1="610" y1="74" x2="554" y2="104" stroke="#e08a1e" stroke-width="2.5" marker-end="url(#m-ev-o)"/>
  <line x1="751" y1="74" x2="751" y2="104" stroke="#336791" stroke-width="2.5" marker-end="url(#m-ev-b)"/>
  <line x1="978" y1="74" x2="978" y2="104" stroke="#2f7d4f" stroke-width="2.5" marker-end="url(#m-ev-g)"/>

  <!-- Callouts -->
  <rect x="106" y="110" width="330" height="74" rx="10" fill="#fffaf5" stroke="#b85a2b" stroke-width="2"/>
  <text x="271" y="140" text-anchor="middle" font-size="18" font-weight="800" fill="#b85a2b">Constant Lua script body</text>
  <text x="271" y="166" text-anchor="middle" font-size="16" fill="#555">never interpolate user input</text>

  <rect x="454" y="110" width="182" height="74" rx="10" fill="#fff7ef" stroke="#e08a1e" stroke-width="2"/>
  <text x="545" y="140" text-anchor="middle" font-size="18" font-weight="800" fill="#b85a2b">numkeys = 2</text>
  <text x="545" y="166" text-anchor="middle" font-size="16" fill="#555">first 2 go to KEYS</text>

  <rect x="646" y="110" width="210" height="74" rx="10" fill="#eef4fa" stroke="#336791" stroke-width="2"/>
  <text x="751" y="140" text-anchor="middle" font-size="18" font-weight="800" fill="#245077">KEYS[1], KEYS[2]</text>
  <text x="751" y="166" text-anchor="middle" font-size="16" fill="#555">1-indexed · Cluster routes</text>

  <rect x="866" y="110" width="224" height="74" rx="10" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2"/>
  <text x="978" y="140" text-anchor="middle" font-size="18" font-weight="800" fill="#1f6b40">ARGV[1], ARGV[2]</text>
  <text x="978" y="166" text-anchor="middle" font-size="16" fill="#555">1-indexed · always strings</text>
</svg>`;

/* SVG 4 — Biên giới chuyển đổi kiểu 2 chiều Redis ↔ Lua. */
const typeBoundarySvg = () => `<svg viewBox="0 0 1110 106" width="1110" height="106" font-family="Arial">
  <rect x="6" y="6" width="420" height="94" rx="12" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <text x="216" y="36" text-anchor="middle" font-size="18" font-weight="800" fill="#245077">Redis → Lua  (redis.call result)</text>
  <text x="216" y="64" text-anchor="middle" font-size="17" font-weight="700" fill="#333" font-family="Menlo,monospace">missing key (nil)  →  Lua false</text>
  <text x="216" y="88" text-anchor="middle" font-size="16" fill="#555">NOT nil — so always write (GET or 0)</text>

  <rect x="444" y="6" width="660" height="94" rx="12" fill="#fff7ef" stroke="#e08a1e" stroke-width="2.5"/>
  <text x="774" y="36" text-anchor="middle" font-size="18" font-weight="800" fill="#b85a2b">Lua → Redis  (script return value)</text>
  <text x="774" y="64" text-anchor="middle" font-size="17" font-weight="700" fill="#333" font-family="Menlo,monospace">3.7 → 3   ·   false → (nil)   ·   {1,2,nil,4} → {1,2}</text>
  <text x="774" y="88" text-anchor="middle" font-size="16" fill="#555">Safe outputs: tostring(x) for decimals · 1 / 0 for booleans · {err=…} / {ok=…}</text>
</svg>`;

/* SVG 5 — Luồng EVALSHA + dự phòng NOSCRIPT (đặt ở cột phải của two()). */
const evalshaSvg = () => `<svg viewBox="0 0 535 326" width="535" height="326" font-family="Arial">
  <defs>
    <marker id="m-sha-g" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#2f7d4f"/></marker>
    <marker id="m-sha-r" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#c0392b"/></marker>
    <marker id="m-sha-o" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#e08a1e"/></marker>
  </defs>
  <rect x="10" y="8" width="515" height="68" rx="12" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <text x="267" y="38" text-anchor="middle" font-size="19" font-weight="800" fill="#245077">1. Send EVALSHA &lt;40-char SHA&gt;</text>
  <text x="267" y="63" text-anchor="middle" font-size="16" fill="#555">avoids resending a 2 KB script body</text>

  <path d="M165,78 L125,118" stroke="#2f7d4f" stroke-width="3" marker-end="url(#m-sha-g)"/>
  <path d="M368,78 L405,118" stroke="#c0392b" stroke-width="3" marker-end="url(#m-sha-r)"/>

  <rect x="10" y="122" width="236" height="82" rx="12" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="128" y="156" text-anchor="middle" font-size="19" font-weight="800" fill="#1f6b40">✓ Cache hit</text>
  <text x="128" y="184" text-anchor="middle" font-size="16" fill="#555">runs immediately</text>

  <rect x="274" y="122" width="251" height="82" rx="12" fill="#fdf0ee" stroke="#c0392b" stroke-width="2.5"/>
  <text x="399" y="156" text-anchor="middle" font-size="19" font-weight="800" fill="#a52a1d">✗ NOSCRIPT error</text>
  <text x="399" y="184" text-anchor="middle" font-size="16" fill="#555">restart · failover · FLUSH</text>

  <line x1="399" y1="206" x2="399" y2="244" stroke="#e08a1e" stroke-width="3" marker-end="url(#m-sha-o)"/>

  <rect x="10" y="248" width="515" height="70" rx="12" fill="#fff7ef" stroke="#e08a1e" stroke-width="2.5"/>
  <text x="267" y="278" text-anchor="middle" font-size="19" font-weight="800" fill="#b85a2b">2. Fall back to EVAL &lt;full body&gt;</text>
  <text x="267" y="303" text-anchor="middle" font-size="16" fill="#555">runs once AND reloads the in-memory cache</text>
</svg>`;

/* SVG 6 — Mô hình Token Bucket dùng chung cho 2 API instance qua 1 Redis Lua script. */
const tokenBucketSvg = () => `<svg viewBox="0 0 1110 296" width="1110" height="296" font-family="Arial">
  <defs>
    <marker id="m-tb-b" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#336791"/></marker>
    <marker id="m-tb-r" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#c0392b"/></marker>
    <marker id="m-tb-g" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#2f7d4f"/></marker>
  </defs>
  <!-- Left: 2 API instances -->
  <rect x="10" y="42" width="210" height="72" rx="11" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <text x="115" y="74" text-anchor="middle" font-size="19" font-weight="800" fill="#245077">API Instance 1</text>
  <text x="115" y="100" text-anchor="middle" font-size="16" fill="#555">EVALSHA + KEYS[1]</text>

  <rect x="10" y="172" width="210" height="72" rx="11" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <text x="115" y="204" text-anchor="middle" font-size="19" font-weight="800" fill="#245077">API Instance 2</text>
  <text x="115" y="230" text-anchor="middle" font-size="16" fill="#555">EVALSHA + KEYS[1]</text>

  <path d="M222,78 L312,136" stroke="#336791" stroke-width="3" marker-end="url(#m-tb-b)"/>
  <path d="M222,208 L312,162" stroke="#336791" stroke-width="3" marker-end="url(#m-tb-b)"/>

  <!-- Center: Redis Atomic Lua Bucket -->
  <rect x="318" y="10" width="424" height="276" rx="14" fill="#fffaf5" stroke="#e08a1e" stroke-width="3"/>
  <rect x="318" y="10" width="424" height="40" rx="12" fill="#e08a1e"/>
  <text x="530" y="37" text-anchor="middle" font-size="19" font-weight="800" fill="#fff">Redis · One Atomic Lua Script</text>

  <!-- Bucket drawing -->
  <path d="M352,110 L352,232 Q352,244 364,244 L478,244 Q490,244 490,232 L490,110" fill="#eef4fa" stroke="#336791" stroke-width="3.5"/>
  <rect x="355" y="160" width="132" height="81" fill="#336791" opacity=".45"/>
  <line x1="342" y1="110" x2="500" y2="110" stroke="#b85a2b" stroke-width="2" stroke-dasharray="5 4"/>
  <text x="421" y="100" text-anchor="middle" font-size="16" font-weight="700" fill="#b85a2b">cap (max)</text>
  <text x="421" y="206" text-anchor="middle" font-size="18" font-weight="800" fill="#245077">tokens</text>
  <text x="421" y="270" text-anchor="middle" font-size="16" fill="#555">Hash: tokens, ts</text>

  <!-- Refill formula inside center box -->
  <text x="616" y="96" text-anchor="middle" font-size="18" font-weight="800" fill="#262626">1. Refill from clock</text>
  <rect x="510" y="110" width="214" height="62" rx="8" fill="#fff" stroke="#e3c9ae" stroke-width="2"/>
  <text x="617" y="137" text-anchor="middle" font-size="16" font-weight="700" fill="#245077" font-family="Menlo,monospace">+(now-ts)/1000*rate</text>
  <text x="617" y="160" text-anchor="middle" font-size="16" fill="#555">clamped to cap</text>
  <text x="616" y="208" text-anchor="middle" font-size="18" font-weight="800" fill="#262626">2. Check &amp; save</text>
  <text x="616" y="234" text-anchor="middle" font-size="16" fill="#555">HSET tostring(tokens)</text>
  <text x="616" y="258" text-anchor="middle" font-size="16" fill="#555">EXPIRE 3600</text>

  <!-- Right: 2 return outcomes -->
  <path d="M744,116 L792,82" stroke="#c0392b" stroke-width="3" marker-end="url(#m-tb-r)"/>
  <path d="M744,186 L792,216" stroke="#2f7d4f" stroke-width="3" marker-end="url(#m-tb-g)"/>

  <rect x="798" y="28" width="302" height="106" rx="12" fill="#fdf0ee" stroke="#c0392b" stroke-width="2.5"/>
  <text x="949" y="58" text-anchor="middle" font-size="19" font-weight="800" fill="#a52a1d">tokens &lt; want  (429)</text>
  <text x="949" y="86" text-anchor="middle" font-size="16" fill="#555">save refilled tokens &amp; ts</text>
  <text x="949" y="114" text-anchor="middle" font-size="16" font-weight="700" fill="#a52a1d" font-family="Menlo,monospace">return {0, tostring(tokens)}</text>

  <rect x="798" y="162" width="302" height="106" rx="12" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="949" y="192" text-anchor="middle" font-size="19" font-weight="800" fill="#1f6b40">tokens &gt;= want  (201)</text>
  <text x="949" y="220" text-anchor="middle" font-size="16" fill="#555">subtract want, save &amp; EXPIRE</text>
  <text x="949" y="248" text-anchor="middle" font-size="16" font-weight="700" fill="#1f6b40" font-family="Menlo,monospace">return {1, tostring(tokens)}</text>
</svg>`;

/* SVG 7 — Dòng thời gian script chạy mãi: busy-reply-threshold → SCRIPT KILL vs SHUTDOWN NOSAVE. */
const runawaySvg = () => `<svg viewBox="0 0 1110 176" width="1110" height="176" font-family="Arial">
  <defs>
    <marker id="m-run-r" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#c0392b"/></marker>
    <marker id="m-run-g" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#2f7d4f"/></marker>
  </defs>
  <!-- Timeline bar -->
  <rect x="10" y="58" width="320" height="58" rx="10" fill="#fdf0ee" stroke="#c0392b" stroke-width="2.5"/>
  <text x="170" y="84" text-anchor="middle" font-size="18" font-weight="800" fill="#a52a1d">0 ms → 5,000 ms</text>
  <text x="170" y="106" text-anchor="middle" font-size="16" fill="#555">entire server serves nobody</text>

  <line x1="332" y1="87" x2="366" y2="87" stroke="#c0392b" stroke-width="3" marker-end="url(#m-run-r)"/>

  <rect x="370" y="46" width="276" height="82" rx="10" fill="#fff7ef" stroke="#e08a1e" stroke-width="2.5"/>
  <text x="508" y="75" text-anchor="middle" font-size="18" font-weight="800" fill="#b85a2b">busy-reply-threshold</text>
  <text x="508" y="98" text-anchor="middle" font-size="16" fill="#555">replies BUSY to callers</text>
  <text x="508" y="120" text-anchor="middle" font-size="16" font-weight="700" fill="#a52a1d">script is STILL running!</text>

  <!-- Fork -->
  <path d="M648,74 L712,44" stroke="#2f7d4f" stroke-width="3" marker-end="url(#m-run-g)"/>
  <path d="M648,102 L712,132" stroke="#c0392b" stroke-width="3" marker-end="url(#m-run-r)"/>

  <rect x="718" y="6" width="384" height="74" rx="11" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="910" y="34" text-anchor="middle" font-size="18" font-weight="800" fill="#1f6b40">No writes yet → SCRIPT KILL</text>
  <text x="910" y="60" text-anchor="middle" font-size="16" fill="#555">aborts cleanly → OK · server recovers</text>

  <rect x="718" y="94" width="384" height="74" rx="11" fill="#fdf0ee" stroke="#c0392b" stroke-width="2.5"/>
  <text x="910" y="122" text-anchor="middle" font-size="18" font-weight="800" fill="#a52a1d">Already wrote → KILL refused!</text>
  <text x="910" y="148" text-anchor="middle" font-size="16" fill="#555">only SHUTDOWN NOSAVE (loses unsaved data)</text>
</svg>`;

/* Icon mảnh dùng trong icards (slide 17). */
const icoBolt = iconSvg('<polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"/>', '#e08a1e');
const icoFilter = iconSvg('<polygon points="22 3 2 3 10 12.46 10 19 14 21 14 12.46 22 3"/>', '#336791');
const icoBan = iconSvg('<circle cx="12" cy="12" r="10"/><line x1="4.93" y1="4.93" x2="19.07" y2="19.07"/>', '#c0392b');
const icoShield = iconSvg('<path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/><polyline points="9 12 11 14 15 10"/>', '#2f7d4f');

export const slides = lamDeck({ chuong: 'Chapter 7 — Atomicity', bai: '7.3' }, [
  /* 1 · Cover */
  {
    cover: true,
    t: 'Lua: moving the logic<br>into the server',
    sub: 'Atomic read-branch-write in one round trip —<br>and the traps that bite in production.',
  },

  /* 2 · Learning goals */
  {
    t: 'What you will get from this lesson',
    to: true,
    body: `
<ul>
<li><b>Atomic ${c('EVAL')}</b>: read, branch, and write in one round trip</li>
<li><b>${c('KEYS')} vs ${c('ARGV')}</b>: Cluster routing, 1-indexing, and no injection</li>
<li><b>Five type-conversion traps</b> that silently break Lua scripts</li>
<li><b>${c('call')} vs ${c('pcall')}</b>, ${c('SCRIPT LOAD')} / ${c('EVALSHA')}, and ${c('NOSCRIPT')}</li>
<li><b>Three production scripts</b> — and the runaway-script danger</li>
</ul>
${box('Building on Lessons 7.1 & 7.2', `${c('MULTI')} cannot branch on a read (7.1). ${c('WATCH')} retries amplify under contention (7.2). Lua solves both — with one big operational caveat.`, 'lam')}`,
  },

  /* 3 · Everyday example first */
  {
    t: 'Everyday example first: one sealed checklist',
    body: `
${tellerSvg()}
<p style="font-size:23px;margin:0">Instead of walking to the counter twice — leaving a gap where another customer buys the last item — you hand the single clerk <b>one short checklist</b> to run start-to-finish before calling the next person.</p>
${two(
  box('Why it wins', 'Read, decide, and update happen in <b>one trip</b> with <b>zero interleaving</b> and no retry loop.', 'xanh'),
  box('Why it is a loaded gun', 'While the clerk works through your checklist, <b>every other customer in the room waits</b>.', 'do2'),
)}`,
  },

  /* 4 · Why Lua? MULTI vs WATCH vs EVAL */
  {
    t: 'Why Lua beats MULTI and WATCH on hot keys',
    body: `
${compareSvg()}
${box('The critical section, for free', `Redis executes commands on a <b>single thread</b>. From the moment ${c('EVAL')} starts until it returns, nothing else touches the data. You get a true critical section — read, branch, write — in one network round trip.`, 'xanh')}`,
  },

  /* 5 · The shape of a script */
  {
    t: 'The shape of a Lua script: atomic stock check',
    body: `
${runRedis(
  `redis-cli SET stock 5
redis-cli EVAL "
  local current = tonumber(redis.call('GET', KEYS[1]) or 0)
  if current <= 0 then
    return {err = 'OUT_OF_STOCK'}
  end
  redis.call('DECR', KEYS[1])
  return current - 1
" 1 stock
redis-cli SET stock 0 >/dev/null
redis-cli EVAL "…same script…" 1 stock`,
  `OK
(integer) 4
(error) OUT_OF_STOCK`,
  { hl: [3, 5, 7], hlOut: [2, 3] },
)}
${two(
  box('No race, no retry', `${c('stock = 5')} decrements cleanly to <b>4</b>; ${c('stock = 0')} aborts with a clear business error.`, 'xanh'),
  box('Two idioms to notice', `${c('tonumber(… or 0)')} guards missing keys; <span style="white-space:nowrap">${c("{err = '…'}")}</span> sends a real Redis error reply.`, 'lam'),
)}`,
  },

  /* 6 · Anatomy of EVAL: KEYS vs ARGV */
  {
    t: 'KEYS and ARGV are not the same thing',
    body: `
${evalAnatomySvg()}
${runRedis(
  `redis-cli EVAL "return {KEYS[1], KEYS[2], ARGV[1], ARGV[2]}" 2 k1 k2 a1 a2
# The 2 says: the first TWO arguments are keys, the rest are values
redis-cli EVAL "return redis.call('SET', KEYS[1], ARGV[1])" 1 mykey myvalue
redis-cli GET mykey`,
  `1) "k1"
2) "k2"
3) "a1"
4) "a2"
OK
"myvalue"`,
  { hl: [1, 3], hlOut: [1, 2, 6] },
)}`,
  },

  /* 7 · The five rules of KEYS and ARGV */
  {
    t: 'The five rules of KEYS and ARGV',
    body: `
${bang(
  ['Rule', 'Why it matters in production'],
  [
    ['Every key in KEYS', `Not style — a <b>Cluster routing requirement</b> (Ch 11). Keys smuggled through ${c('ARGV')} hit the wrong node.`],
    ['Both are 1-indexed', `Lua tables start at <b>1</b>, not 0. ${c('KEYS[0]')} is ${c('nil')} and the error message will not mention indexing.`],
    ['Everything is a string', `${c('ARGV[1]')} arrives as ${c('"5"')}, not ${c('5')}. Always call ${c('tonumber()')} — as strings, ${c('"10" < "9"')} is <b>true</b>!`],
    ['Never build key names', `${c("'user:' .. ARGV[1]")} works on one node, then <b>breaks silently in Cluster</b> months later.`],
    ['Never interpolate input', `Concatenating user data into script text is <b>script injection</b> — keep the body a constant.`],
  ],
  { crit: true, co: 20 },
)}
${box('Mental check', `Before shipping any script, scan every ${c('redis.call')} inside it: does every key come straight from ${c('KEYS[i]')}, and is every numeric ${c('ARGV[i]')} wrapped in ${c('tonumber()')}?`, 'lam')}`,
  },

  /* 8 · Security & Cluster traps (vsd) */
  {
    t: 'Cluster routing & script injection: wrong vs right',
    body: `
${vsd(
  `<p style="margin:0 0 8px;font-size:19px"><b>1. Hidden key built inside Lua</b></p>
${lua(`-- Breaks in Redis Cluster!
local k = 'user:' .. ARGV[1]
return redis.call('GET', k)`, { sm: true })}
<p style="margin:10px 0 8px;font-size:19px"><b>2. User input spliced into script text</b></p>
${lua(`-- Script injection (like SQL injection!)
local body = "return redis.call('GET','"
  .. userInput .. "')"`, { sm: true })}`,
  `<p style="margin:0 0 8px;font-size:19px"><b>1. Declare finished key in KEYS</b></p>
${lua(`-- Cluster routes directly to slot
return redis.call('GET', KEYS[1])
-- call with: 1 user:42`, { sm: true })}
<p style="margin:10px 0 8px;font-size:19px"><b>2. Constant body + KEYS / ARGV</b></p>
${lua(`-- Safe: data never parsed as Lua
local n = tonumber(ARGV[1])
return redis.call('INCRBY', KEYS[1], n)`, { sm: true })}`,
)}
${box('Hacker angle — script injection', 'If an attacker injects Lua into your script string, they can run arbitrary Redis commands inside your server (read keys, wipe data, or trigger an infinite loop DoS). Treat script text like parameterized SQL: <b>always a constant</b>.', 'do2')}`,
  },

  /* 9 · Five type-conversion traps (live output) */
  {
    t: 'The five type-conversion rules that bite',
    body: `
${runRedis(
  `redis-cli EVAL "return 3.7" 0                       # float → truncated int
redis-cli EVAL "return true" 0                      # true → 1
redis-cli EVAL "return false" 0                     # false → nil
redis-cli EVAL "return {1, 2, nil, 4}" 0            # table stops at nil
redis-cli EVAL "return {ok = 'CUSTOM'}" 0           # status reply
redis-cli EVAL "return tostring(3.7)" 0             # the fix: send as string
redis-cli EVAL "return redis.call('GET', KEYS[1])" 1 nosuchkey`,
  `(integer) 3
(integer) 1
(nil)
1) (integer) 1
2) (integer) 2
CUSTOM
"3.7"
(nil)`,
  { hl: [1, 3, 4, 6], hlOut: [1, 3, 4, 5, 7] },
)}
${box('Silent traps', `No error is thrown when ${c('3.7')} becomes ${c('3')}, ${c('false')} becomes ${c('(nil)')}, or ${c('4')} drops after ${c('nil')} — every one fails silently.`, 'do2')}`,
  },

  /* 10 · Type-conversion map & fixes */
  {
    t: 'Lua ↔ Redis type conversion: the exact fixes',
    body: `
${typeBoundarySvg()}
${bang(
  ['Trap', 'What happens', 'The safe fix'],
  [
    ['Floats truncate', `${c('return 3.7')} silently becomes ${c('3')}`, `${c('return tostring(x)')} and parse in caller`],
    ['false → (nil)', `${c('false')} looks identical to "missing" (#1 bug)`, `Return ${c('1')} and ${c('0')} for real booleans`],
    ['Tables stop at nil', `${c('{1, 2, nil, 4}')} drops everything after ${c('nil')}`, `Build with ${c('table.insert')} or a running index`],
    ['Protocol replies', `Need to signal business error vs plain value`, `${c("{err = '…'}")} throws; ${c("{ok = '…'}")} is status`],
    ['Missing key = false', `${c("GET")} missing returns Lua ${c('false')}, not ${c('nil')}`, `${c("tonumber(redis.call('GET', k) or 0)")}`],
  ],
  { crit: true, co: 19 },
)}
${box('Remember the two-way asymmetry', `An absent key enters Lua as ${c('false')} (not ${c('nil')}), and Lua ${c('false')} exits Redis as ${c('(nil)')}. Forgetting ${c('or 0')} produces ${c('tonumber(false) == nil')} and crashes comparisons; returning ${c('false')} looks identical to "not found".`, 'lam')}`,
  },

  /* 11 · redis.call vs redis.pcall */
  {
    t: 'Error handling: redis.call vs redis.pcall',
    body: `
${runRedis(
  `redis-cli SET str "hello" >/dev/null
redis-cli EVAL "redis.call('INCR', KEYS[1]); return 'never reached'" 1 str
redis-cli EVAL "
  local ok = redis.pcall('INCR', KEYS[1])
  if ok.err then return 'handled: ' .. ok.err end
  return ok
" 1 str`,
  `(error) ERR value is not an integer or out of range script: 6c8a…, on @user_script:1.
"handled: ERR value is not an integer or out of range"`,
  { hl: [2, 4, 5], hlOut: [1, 2] },
)}
${two(
  box('redis.call — use by default', `An unexpected error <b>aborts the script</b> and surfaces to the caller.<br><b>Critical rule:</b> writes already executed are <b>NOT rolled back</b> (Redis has no rollback) — always put risky reads <b>before</b> writes.`, 'do2'),
  box('redis.pcall — for expected errors', `Returns a table with an ${c('.err')} field instead of aborting so you can branch.<br>Use it only when a failure is a <b>normal outcome</b>, never to hide bugs in your script.`, 'lam'),
)}`,
  },

  /* 12 · SCRIPT LOAD, EVALSHA & NOSCRIPT */
  {
    t: 'Shipping scripts: SCRIPT LOAD & EVALSHA',
    body: `
${two(
  cot(
    runRedis(
      `SHA=$(redis-cli SCRIPT LOAD \\
  "return redis.call('GET', KEYS[1])")
echo "$SHA"
redis-cli EVALSHA "$SHA" 1 mykey
redis-cli SCRIPT EXISTS "$SHA"`,
      `c1e5c0e9a1a94e5bd1e0b1ba64ee0cbbb84d4064
"myvalue"
1) (integer) 1`,
      { hl: [1, 4], hlOut: [1, 3] },
    ),
    box('Why SHA?', 'Load a 2 KB script once, then send its <b>40-char SHA</b>. Serious clients handle the fallback automatically.', ''),
  ),
  evalshaSvg(),
)}
${box('Effects replication (since Redis 5)', `Replicas receive the <b>commands the script performed</b>, not the script itself. That is why ${c("redis.call('TIME')")} and randomness are now safe — replicas never re-run your Lua logic (Chapter 11).`, 'lam')}`,
  },

  /* 13 · Production scripts 1 & 3 */
  {
    t: 'Scripts worth stealing: cart & lock release',
    body: `
${two(
  cot(
    lua(`-- 1 · Clamped decrement (Lesson 5.5)
local n = redis.call(
  'HINCRBY', KEYS[1], ARGV[1],
  tonumber(ARGV[2])
)
if n <= 0 then
  redis.call('HDEL', KEYS[1], ARGV[1])
  return 0
end
return n`, { sm: true, hl: [6, 7] }),
    box('Fixes the negative-cart bug', `Decrements item quantity and deletes the field atomically if it hits ${c('<= 0')} — no stray negative or zero rows.`, 'xanh'),
  ),
  cot(
    lua(`-- 3 · Safe lock release (Lesson 6.3)
if redis.call('GET', KEYS[1]) == ARGV[1]
then
  return redis.call('DEL', KEYS[1])
end
return 0`, { sm: true, hl: [2, 4] }),
    box('Never delete someone else’s lock', `Checks that the lock still holds <b>our token</b> (${c('ARGV[1]')}) and deletes it in one atomic step — no race after TTL expiry.`, 'lam'),
  ),
)}
${box('Pattern in both', `Each script does <b>two Redis calls</b> and one ${c('if')} check. Short, single-key, declared in ${c('KEYS[1]')}, zero loops — the ideal shape of a Redis Lua script.`, '')}`,
  },

  /* 14 · Token bucket visual model & production */
  {
    t: 'Scripts worth stealing: atomic token bucket',
    body: `
${tokenBucketSvg()}
${box('In production — API Design Lesson 12.4', `Two API instances share one Lua token bucket in Redis: key passed in ${c('KEYS')}, clock from Redis ${c('TIME')} instead of each server’s clock, fractional tokens returned with ${c('tostring')} — measured live across two instances: <b>5 × 201</b>, then <b>429</b>.`, 'lam')}`,
  },

  /* 15 · Token bucket exact Lua script + 3 habits */
  {
    t: 'Token bucket in Lua — and three shared habits',
    body: `
${two(
  lua(`-- 2 · Refill bucket
local cap  = tonumber(ARGV[1])
local rate = tonumber(ARGV[2]) -- /sec
local now  = tonumber(ARGV[3]) -- ms
local want = tonumber(ARGV[4])
local b = redis.call(
  'HMGET', KEYS[1], 'tokens', 'ts')
local tokens = tonumber(b[1]) or cap
local ts     = tonumber(b[2]) or now
tokens = math.min(cap,
  tokens + (now - ts) / 1000 * rate)`, { sm: true, hl: [4, 10, 11] }),
  lua(`-- Decide, persist & return strings
if tokens < want then
  redis.call('HSET', KEYS[1],
    'tokens', tostring(tokens), 'ts', tostring(now))
  redis.call('EXPIRE', KEYS[1], 3600)
  return {0, tostring(tokens)}
end
tokens = tokens - want
redis.call('HSET', KEYS[1],
  'tokens', tostring(tokens), 'ts', tostring(now))
redis.call('EXPIRE', KEYS[1], 3600)
return {1, tostring(tokens)}`, { sm: true, hl: [6, 12] }),
  'r46',
)}
${cards([
  ['⚡ Keep them short', 'All three scripts run only a handful of O(1) operations — microseconds on the event loop.'],
  ['🧪 Pass now in ARGV[3]', 'Not for determinism (effects replication solved that), but for <b>unit testing</b> with fixed timestamps.'],
  ['🔤 tostring(tokens)', 'Without it, Redis truncates <b>4.8</b> remaining tokens silently to <b>4</b> on every call.'],
], 3)}`,
  },

  /* 16 · The script that will not stop */
  {
    t: 'The loaded gun: the script that will not stop',
    body: `
${runRedis(
  `redis-cli CONFIG GET busy-reply-threshold
redis-cli EVAL "while true do end" 0 &
sleep 6
redis-cli GET anything           # everyone else is now blocked
redis-cli SCRIPT KILL
redis-cli GET anything`,
  `1) "busy-reply-threshold"
2) "5000"
(error) BUSY Redis is busy running a script. You can only call SCRIPT KILL or SHUTDOWN NOSAVE.
OK
(nil)`,
  { hl: [2, 4, 5], hlOut: [2, 3, 4] },
)}
${runawaySvg()}`,
  },

  /* 17 · Designing safe Lua scripts */
  {
    t: 'Designing safe scripts: four rules to live by',
    body: `
${icards([
  [icoBolt, 'Tens of ops, never huge loops', `Running ${c('SMEMBERS')} on a 2-million-member set and looping in Lua creates a <b>2-second global stall</b> — not a Lua bug, just what you asked for.`],
  [icoFilter, 'Pass values in; SCAN on client', `Do not scan large collections inside Lua. Iterate in your app with ${c('SCAN')}, and use a tiny Lua script only for the final atomic decision.`],
  [icoBan, 'Never call blocking commands', `While Lua runs, Redis serves nobody (Lesson 1.1). Blocking or slow O(N) commands inside a script freeze the entire instance.`],
  [icoShield, 'Risky reads before writes', `Once a script performs <b>any write</b>, ${c('SCRIPT KILL')} is refused (no rollback) — leaving only <span style="white-space:nowrap">${c('SHUTDOWN NOSAVE')}</span> (Ch 9).`],
], 2, { fs: 19 })}
${box('Why BUSY is not a rescue', `After ${c('busy-reply-threshold')} (default <b>5000 ms</b>), Redis replies ${c('BUSY')} to other clients as a courtesy — <b>your runaway script is still running</b> until it finishes, is killed, or you shut down.`, 'do2')}`,
  },

  /* 18 · Exercise */
  {
    t: 'Exercise: spot the bugs & fix a cache script',
    body: `
${vsd(
  lua(`-- Buggy versioned cache set
local k = 'item:' .. ARGV[1]
local cur = tonumber(redis.call('GET', k))
if cur >= ARGV[2] then
  return false
end
redis.call('SET', k, ARGV[2])
return 1.5`, { sm: true, hl: [2, 3, 4, 5, 8] }),
  lua(`-- KEYS[1] = item:42, ARGV[1] = newVer
local cur = redis.call('GET', KEYS[1])
if cur and tonumber(cur) >= tonumber(ARGV[1])
then
  return 0
end
redis.call('SET', KEYS[1], ARGV[1])
return 1`, { sm: true, hl: [2, 3, 5] }),
  '✗ 1. Spot 3 bugs in this script',
  '✓ 2. Fixed versioned cache set',
)}
${cards([
  ['1 · Hidden key name', `Building ${c("'item:' .. ARGV[1]")} breaks Cluster routing → pass the finished key in ${c('KEYS[1]')}.`],
  ['2 · Missing key & types', `Absent ${c('GET')} returns ${c('false')} (${c('tonumber(false)')} is ${c('nil')}) and ${c('ARGV[2]')} is a string → guard ${c('if cur')} + ${c('tonumber()')}.`],
  ['3 · Silent return traps', `${c('return false')} becomes ${c('(nil)')} and ${c('1.5')} truncates to ${c('1')} → return ${c('0')}/${c('1')} (or ${c('tostring(1.5)')}).`],
], 3)}`,
  },

  /* 19 · Check yourself */
  {
    t: 'Check yourself',
    to: true,
    giua: true,
    body: `
<ol>
<li>Why must every key a Lua script touches be declared in ${c('KEYS')} instead of concatenated from ${c('ARGV')}?</li>
<li>A script executes ${c('return false')} or ${c('return 3.7')}. What does the caller receive — and how do you fix both?</li>
<li>A runaway Lua script has already called ${c('SET')} and then entered an infinite loop. Will ${c('SCRIPT KILL')} stop it?</li>
</ol>
${box('Answers', `<b>1)</b> Redis Cluster routes the script to a node using the declared ${c('KEYS')} — keys hidden in ${c('ARGV')} fail on the wrong node. <b>2)</b> ${c('false')} becomes ${c('(nil)')} and ${c('3.7')} truncates to ${c('(integer) 3')} — return ${c('1')}/${c('0')} for booleans and ${c('tostring(3.7)')} for decimals. <b>3)</b> <b>No</b> — once a script writes, killing it would leave partial changes (no rollback), so Redis refuses; the only escape is ${c('SHUTDOWN NOSAVE')}.`, 'xanh')}`,
  },

  /* 20 · Summary */
  {
    t: 'Summary & key terms',
    body: `
${flow([
  { t: 'SCRIPT LOAD', s: 'cache once by SHA', mau: '#336791' },
  { t: 'EVALSHA', s: 'KEYS + ARGV · NOSCRIPT', mau: '#e08a1e' },
  { t: 'Atomic Lua', s: 'short · read then write', mau: '#2f7d4f' },
  { t: 'Safe reply', s: 'tostring() · 1/0 · {err}', mau: '#b85a2b' },
], { h: 104, fs: 21 })}
<ul style="font-size:21px">
<li>A Lua script is a <b>free critical section</b>: read, branch, write in 1 RTT — beats ${c('WATCH')} on hot keys</li>
<li>Declare keys in ${c('KEYS')} for Cluster routing; never build key names or interpolate user input</li>
<li>Type conversion bites: use ${c('tostring(x)')} for decimals, ${c('1')}/${c('0')} for booleans, ${c('or 0')} for missing keys</li>
<li>Keep scripts short — loops stall the whole server, and writes disable ${c('SCRIPT KILL')}</li>
</ul>
<div style="display:flex;flex-wrap:wrap;gap:8px;font-size:18px">${kw('EVAL', 'atomic script')} ${kw('EVALSHA', 'call by SHA')} ${kw('KEYS / ARGV', 'keys vs data')} ${kw('Critical section', 'no interleaving')} ${kw('Script injection', 'constant body')}</div>
${box('Practice & further reading', 'Write 4 graded scripts on <b>cuongthai.com/code-lab</b> · Applied in <b>API Design 12.4</b> (shared token bucket) · Docs: <b>redis.io/docs</b> (Lua API).', 'lam')}`,
  },
]);
