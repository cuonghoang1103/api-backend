/**
 * rds-07-2 — Redis · Chapter 7 · Lesson 7.2 "WATCH: optimistic concurrency without a lock" (slide EN, kiểu FU).
 * Nguồn: ngu-canh/bai-web.html (Redis · Chapter 7 · Lesson 7.2). Mọi mã và output đều lấy nguyên từ bài web.
 */
import { lamDeck, redisCli, js, term, runRedis, bang, two, cot, box, cards, icards, iconSvg, steps, kw, vsd, hai_phien, c } from './_rds-chung.mjs';

export const deck = {
  key: 'rds-07-2',
  code: 'RDS 7.2',
  title: 'WATCH: optimistic concurrency without a lock',
  sub: 'Compare-and-swap · retry loops · UNWATCH · hot-key limits',
};

/* SVG 1 — Ẩn dụ đời thường: khoá cửa vs canh bảng trắng. */
const whiteboard = () => `<svg viewBox="0 0 1110 265" width="1110" height="265" font-family="Arial">
  <defs>
    <marker id="ar-r" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#c0392b"/></marker>
    <marker id="ar-g" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#2f7d4f"/></marker>
  </defs>
  <rect x="8" y="8" width="522" height="248" rx="14" fill="#fdf0ee" stroke="#c0392b" stroke-width="2.5"/>
  <text x="269" y="42" text-anchor="middle" font-size="22" font-weight="800" fill="#a52a1d">Pessimistic: lock the door</text>
  <rect x="36" y="64" width="190" height="114" rx="10" fill="#fff" stroke="#c0392b" stroke-width="2"/>
  <text x="131" y="102" text-anchor="middle" font-size="18" font-weight="700" fill="#a52a1d">Room locked</text>
  <text x="131" y="132" text-anchor="middle" font-size="17" font-family="Menlo,monospace" fill="#333">stock = 5</text>
  <text x="131" y="160" text-anchor="middle" font-size="16" fill="#666">Alice inside</text>
  <line x1="296" y1="121" x2="234" y2="121" stroke="#c0392b" stroke-width="3" stroke-dasharray="6 4" marker-end="url(#ar-r)"/>
  <rect x="302" y="64" width="202" height="114" rx="10" fill="#fff" stroke="#c0392b" stroke-width="2"/>
  <text x="403" y="102" text-anchor="middle" font-size="18" font-weight="700" fill="#333">Bob waits…</text>
  <text x="403" y="132" text-anchor="middle" font-size="16" fill="#666">blocked until Alice</text>
  <text x="403" y="156" text-anchor="middle" font-size="16" fill="#666">finishes &amp; unlocks</text>
  <text x="269" y="226" text-anchor="middle" font-size="18" fill="#a52a1d" font-weight="700">Safe, but everyone queues behind the lock</text>

  <rect x="562" y="8" width="540" height="248" rx="14" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="832" y="42" text-anchor="middle" font-size="22" font-weight="800" fill="#1f6b40">Optimistic: watch the whiteboard</text>
  <rect x="590" y="64" width="204" height="114" rx="10" fill="#fff" stroke="#2f7d4f" stroke-width="2"/>
  <text x="692" y="100" text-anchor="middle" font-size="18" font-weight="700" fill="#1f6b40">Open whiteboard</text>
  <text x="692" y="130" text-anchor="middle" font-size="17" font-family="Menlo,monospace" fill="#333">stock: 5 → 99</text>
  <text x="692" y="158" text-anchor="middle" font-size="16" fill="#666">no door lock at all</text>
  <line x1="800" y1="121" x2="846" y2="121" stroke="#2f7d4f" stroke-width="3" marker-end="url(#ar-g)"/>
  <rect x="854" y="64" width="222" height="114" rx="10" fill="#fff" stroke="#2f7d4f" stroke-width="2"/>
  <text x="965" y="100" text-anchor="middle" font-size="18" font-weight="700" fill="#333">Alice checks</text>
  <text x="965" y="130" text-anchor="middle" font-size="16" fill="#1f6b40">Unchanged → write</text>
  <text x="965" y="156" text-anchor="middle" font-size="16" fill="#c0392b">Moved → stop &amp; retry</text>
  <text x="832" y="226" text-anchor="middle" font-size="18" fill="#1f6b40" font-weight="700">Zero wait when calm; detect &amp; retry if edited</text>
</svg>`;

/* SVG 2 — MULTI đơn thuần vs WATCH + MULTI. */
const multiVsWatch = () => `<svg viewBox="0 0 1110 264" width="1110" height="264" font-family="Arial">
  <defs>
    <marker id="mv-r" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#c0392b"/></marker>
    <marker id="mv-g" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#2f7d4f"/></marker>
  </defs>
  <rect x="6" y="8" width="1098" height="114" rx="12" fill="#fdf0ee" stroke="#c0392b" stroke-width="2.5"/>
  <text x="90" y="58" text-anchor="middle" font-size="19" font-weight="800" fill="#a52a1d">MULTI alone</text>
  <text x="90" y="84" text-anchor="middle" font-size="16" fill="#666">no read guard</text>
  <rect x="176" y="24" width="194" height="82" rx="10" fill="#fff" stroke="#336791" stroke-width="2"/>
  <text x="273" y="57" text-anchor="middle" font-size="17" font-weight="700" font-family="Menlo,monospace" fill="#245077">GET stock</text>
  <text x="273" y="85" text-anchor="middle" font-size="16" fill="#555">returns "5"</text>
  <line x1="370" y1="65" x2="404" y2="65" stroke="#c0392b" stroke-width="3" marker-end="url(#mv-r)"/>
  <rect x="410" y="24" width="286" height="82" rx="10" fill="#fff" stroke="#c0392b" stroke-width="2.5" stroke-dasharray="7 4"/>
  <text x="553" y="57" text-anchor="middle" font-size="17" font-weight="700" font-family="Menlo,monospace" fill="#c0392b">SET stock 99</text>
  <text x="553" y="85" text-anchor="middle" font-size="16" fill="#a52a1d">another client — unnoticed!</text>
  <line x1="696" y1="65" x2="730" y2="65" stroke="#c0392b" stroke-width="3" marker-end="url(#mv-r)"/>
  <rect x="736" y="24" width="350" height="82" rx="10" fill="#fff" stroke="#c0392b" stroke-width="2"/>
  <text x="911" y="57" text-anchor="middle" font-size="17" font-weight="700" font-family="Menlo,monospace" fill="#a52a1d">MULTI / DECR / EXEC</text>
  <text x="911" y="85" text-anchor="middle" font-size="16" fill="#a52a1d">runs blindly on stale decision</text>

  <rect x="6" y="142" width="1098" height="114" rx="12" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="90" y="192" text-anchor="middle" font-size="19" font-weight="800" fill="#1f6b40">With WATCH</text>
  <text x="90" y="218" text-anchor="middle" font-size="16" fill="#555">guarded CAS</text>
  <rect x="176" y="158" width="194" height="82" rx="10" fill="#fff" stroke="#2f7d4f" stroke-width="2"/>
  <text x="273" y="191" text-anchor="middle" font-size="17" font-weight="700" font-family="Menlo,monospace" fill="#1f6b40">WATCH + GET</text>
  <text x="273" y="219" text-anchor="middle" font-size="16" fill="#555">armed at "5"</text>
  <line x1="370" y1="199" x2="404" y2="199" stroke="#2f7d4f" stroke-width="3" marker-end="url(#mv-g)"/>
  <rect x="410" y="158" width="286" height="82" rx="10" fill="#fff7ef" stroke="#e08a1e" stroke-width="2.5" stroke-dasharray="7 4"/>
  <text x="553" y="191" text-anchor="middle" font-size="17" font-weight="700" font-family="Menlo,monospace" fill="#b85a2b">SET stock 99</text>
  <text x="553" y="219" text-anchor="middle" font-size="16" fill="#b85a2b">Redis marks watch dirty</text>
  <line x1="696" y1="199" x2="730" y2="199" stroke="#2f7d4f" stroke-width="3" marker-end="url(#mv-g)"/>
  <rect x="736" y="158" width="350" height="82" rx="10" fill="#fff" stroke="#2f7d4f" stroke-width="2"/>
  <text x="911" y="191" text-anchor="middle" font-size="17" font-weight="700" font-family="Menlo,monospace" fill="#1f6b40">MULTI / DECR / EXEC</text>
  <text x="911" y="219" text-anchor="middle" font-size="16" fill="#1f6b40">refuses → (nil), nothing written</text>
</svg>`;

/* SVG 3 — Cờ bẩn (dirty flag) bên trong Redis khi có xen ngang. */
const dirtyFlag = () => `<svg viewBox="0 0 1110 156" width="1110" height="156" font-family="Arial">
  <defs><marker id="df-a" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#b85a2b"/></marker></defs>
  <rect x="8" y="16" width="236" height="124" rx="12" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <text x="126" y="48" text-anchor="middle" font-size="18" font-weight="800" fill="#245077">1. C1 watches</text>
  <text x="126" y="80" text-anchor="middle" font-size="16" font-family="Menlo,monospace" fill="#333">WATCH stock</text>
  <text x="126" y="114" text-anchor="middle" font-size="16" font-weight="700" fill="#1f6b40">flag: CLEAN</text>
  <line x1="246" y1="78" x2="286" y2="78" stroke="#b85a2b" stroke-width="3" marker-end="url(#df-a)"/>

  <rect x="292" y="16" width="250" height="124" rx="12" fill="#fdf0ee" stroke="#c0392b" stroke-width="2.5"/>
  <text x="417" y="48" text-anchor="middle" font-size="18" font-weight="800" fill="#a52a1d">2. C2 interferes</text>
  <text x="417" y="80" text-anchor="middle" font-size="16" font-family="Menlo,monospace" fill="#333">SET stock 99</text>
  <text x="417" y="114" text-anchor="middle" font-size="16" font-weight="700" fill="#c0392b">C1 flag → DIRTY</text>
  <line x1="544" y1="78" x2="584" y2="78" stroke="#b85a2b" stroke-width="3" marker-end="url(#df-a)"/>

  <rect x="590" y="16" width="246" height="124" rx="12" fill="#fff7ef" stroke="#e08a1e" stroke-width="2.5"/>
  <text x="713" y="48" text-anchor="middle" font-size="18" font-weight="800" fill="#b85a2b">3. C1 calls EXEC</text>
  <text x="713" y="80" text-anchor="middle" font-size="16" fill="#555">sees DIRTY flag</text>
  <text x="713" y="114" text-anchor="middle" font-size="16" font-weight="700" fill="#c0392b">skips block → (nil)</text>
  <line x1="838" y1="78" x2="878" y2="78" stroke="#b85a2b" stroke-width="3" marker-end="url(#df-a)"/>

  <rect x="884" y="16" width="218" height="124" rx="12" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="993" y="48" text-anchor="middle" font-size="18" font-weight="800" fill="#1f6b40">4. Watch reset</text>
  <text x="993" y="80" text-anchor="middle" font-size="16" fill="#555">watches cleared</text>
  <text x="993" y="114" text-anchor="middle" font-size="16" font-weight="700" fill="#245077">C1 must re-WATCH</text>
</svg>`;

/* SVG 4 — Vòng lặp CAS 5 bước. */
const retryFlow = () => `<svg viewBox="0 0 1110 282" width="1110" height="282" font-family="Arial">
  <defs>
    <marker id="rf-o" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#b85a2b"/></marker>
    <marker id="rf-r" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#c0392b"/></marker>
  </defs>
  <rect x="8" y="18" width="174" height="80" rx="12" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <text x="95" y="52" text-anchor="middle" font-size="19" font-weight="800" fill="#245077">1. WATCH</text>
  <text x="95" y="80" text-anchor="middle" font-size="16" fill="#555">arm key first</text>
  <line x1="184" y1="58" x2="218" y2="58" stroke="#b85a2b" stroke-width="3" marker-end="url(#rf-o)"/>

  <rect x="224" y="18" width="170" height="80" rx="12" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <text x="309" y="52" text-anchor="middle" font-size="19" font-weight="800" fill="#245077">2. GET</text>
  <text x="309" y="80" text-anchor="middle" font-size="16" fill="#555">read current</text>
  <line x1="396" y1="58" x2="430" y2="58" stroke="#b85a2b" stroke-width="3" marker-end="url(#rf-o)"/>

  <rect x="436" y="18" width="184" height="80" rx="12" fill="#fff7ef" stroke="#e08a1e" stroke-width="2.5"/>
  <text x="528" y="52" text-anchor="middle" font-size="19" font-weight="800" fill="#b85a2b">3. Decide</text>
  <text x="528" y="80" text-anchor="middle" font-size="16" fill="#555">current &gt; 0?</text>
  <line x1="622" y1="58" x2="656" y2="58" stroke="#b85a2b" stroke-width="3" marker-end="url(#rf-o)"/>

  <rect x="662" y="18" width="204" height="80" rx="12" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="764" y="52" text-anchor="middle" font-size="19" font-weight="800" fill="#1f6b40">4. MULTI/EXEC</text>
  <text x="764" y="80" text-anchor="middle" font-size="16" fill="#555">guarded write</text>
  <line x1="868" y1="58" x2="902" y2="58" stroke="#b85a2b" stroke-width="3" marker-end="url(#rf-o)"/>

  <rect x="908" y="18" width="194" height="80" rx="12" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="1005" y="52" text-anchor="middle" font-size="19" font-weight="800" fill="#1f6b40">5. Check reply</text>
  <text x="1005" y="80" text-anchor="middle" font-size="16" fill="#1f6b40">not nil → done ✓</text>

  <!-- Nhánh không ghi: UNWATCH -->
  <line x1="528" y1="98" x2="528" y2="146" stroke="#b85a2b" stroke-width="3" marker-end="url(#rf-o)"/>
  <text x="540" y="130" font-size="16" font-weight="700" fill="#b85a2b">No (≤ 0)</text>
  <rect x="404" y="152" width="248" height="70" rx="10" fill="#f7f7f7" stroke="#666" stroke-width="2"/>
  <text x="528" y="182" text-anchor="middle" font-size="18" font-weight="800" fill="#333">UNWATCH &amp; exit</text>
  <text x="528" y="208" text-anchor="middle" font-size="16" fill="#666">don't leak onto pool</text>

  <!-- Nhánh nil: lùi lại + thử lại -->
  <line x1="1005" y1="98" x2="1005" y2="146" stroke="#c0392b" stroke-width="3" marker-end="url(#rf-r)"/>
  <text x="992" y="130" text-anchor="end" font-size="16" font-weight="700" fill="#c0392b">reply === nil</text>
  <rect x="720" y="152" width="340" height="70" rx="10" fill="#fdf0ee" stroke="#c0392b" stroke-width="2.5"/>
  <text x="890" y="182" text-anchor="middle" font-size="18" font-weight="800" fill="#a52a1d">Back off with jitter</text>
  <text x="890" y="208" text-anchor="middle" font-size="16" fill="#a52a1d">cap at maxRetries (e.g. 5)</text>

  <!-- Đường vòng lên bước 1 -->
  <path d="M890,222 L890,256 L95,256 L95,104" fill="none" stroke="#c0392b" stroke-width="3" marker-end="url(#rf-r)"/>
  <text x="492" y="276" text-anchor="middle" font-size="16" font-weight="700" fill="#a52a1d">loop back to step 1 — EXEC cleared all watches, so re-WATCH from the top</text>
</svg>`;

/* SVG 5 — Lỗi thứ tự: cửa sổ mù giữa GET và WATCH. */
const orderingGap = () => `<svg viewBox="0 0 1110 176" width="1110" height="176" font-family="Arial">
  <defs><marker id="og-a" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#404040"/></marker></defs>
  <rect x="165" y="66" width="375" height="98" rx="10" fill="#fdf0ee" stroke="#c0392b" stroke-width="2.5" stroke-dasharray="7 4"/>
  <line x1="30" y1="88" x2="1072" y2="88" stroke="#404040" stroke-width="3.5" marker-end="url(#og-a)"/>

  <circle cx="165" cy="88" r="9" fill="#336791"/>
  <rect x="55" y="10" width="220" height="46" rx="8" fill="#eef4fa" stroke="#336791" stroke-width="2"/>
  <text x="165" y="40" text-anchor="middle" font-size="17" font-weight="700" font-family="Menlo,monospace" fill="#245077">GET stock → "5"</text>

  <text x="352" y="118" text-anchor="middle" font-size="18" font-weight="800" fill="#c0392b">UNPROTECTED GAP</text>
  <text x="352" y="146" text-anchor="middle" font-size="16" font-weight="700" font-family="Menlo,monospace" fill="#a52a1d">Client B: SET stock 99</text>

  <circle cx="540" cy="88" r="9" fill="#e08a1e"/>
  <rect x="435" y="10" width="210" height="46" rx="8" fill="#fff7ef" stroke="#e08a1e" stroke-width="2"/>
  <text x="540" y="40" text-anchor="middle" font-size="17" font-weight="700" font-family="Menlo,monospace" fill="#b85a2b">WATCH stock</text>
  <text x="556" y="118" font-size="16" font-weight="700" fill="#b85a2b">← too late!</text>

  <circle cx="880" cy="88" r="9" fill="#c0392b"/>
  <rect x="720" y="10" width="320" height="46" rx="8" fill="#fdf0ee" stroke="#c0392b" stroke-width="2"/>
  <text x="880" y="40" text-anchor="middle" font-size="17" font-weight="700" font-family="Menlo,monospace" fill="#a52a1d">MULTI / SET 4 / EXEC</text>
  <text x="880" y="126" text-anchor="middle" font-size="17" font-weight="800" fill="#c0392b">Succeeds silently!</text>
  <text x="880" y="152" text-anchor="middle" font-size="16" fill="#555">overwrites 99 with stale 4</text>
</svg>`;

/* SVG 6 — Rò rỉ WATCH trên gáo kết nối (connection pool). */
const poolLeak = () => `<svg viewBox="0 0 1110 156" width="1110" height="156" font-family="Arial">
  <defs><marker id="pl-a" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#c0392b"/></marker></defs>
  <rect x="8" y="16" width="246" height="124" rx="12" fill="#fff7ef" stroke="#e08a1e" stroke-width="2.5"/>
  <text x="131" y="48" text-anchor="middle" font-size="18" font-weight="800" fill="#b85a2b">1. Req A borrows #4</text>
  <text x="131" y="80" text-anchor="middle" font-size="16" font-family="Menlo,monospace" fill="#333">WATCH stock</text>
  <text x="131" y="114" text-anchor="middle" font-size="16" fill="#a52a1d">stock=0 → returns early</text>
  <line x1="256" y1="78" x2="292" y2="78" stroke="#c0392b" stroke-width="3" marker-end="url(#pl-a)"/>

  <rect x="298" y="16" width="232" height="124" rx="12" fill="#fdf0ee" stroke="#c0392b" stroke-width="2.5"/>
  <text x="414" y="48" text-anchor="middle" font-size="18" font-weight="800" fill="#a52a1d">2. Back in pool</text>
  <text x="414" y="80" text-anchor="middle" font-size="16" font-weight="700" fill="#c0392b">no UNWATCH called</text>
  <text x="414" y="114" text-anchor="middle" font-size="16" fill="#555">watch stays on #4</text>
  <line x1="532" y1="78" x2="568" y2="78" stroke="#c0392b" stroke-width="3" marker-end="url(#pl-a)"/>

  <rect x="574" y="16" width="242" height="124" rx="12" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <text x="695" y="48" text-anchor="middle" font-size="18" font-weight="800" fill="#245077">3. Req B borrows #4</text>
  <text x="695" y="80" text-anchor="middle" font-size="16" fill="#555">runs unrelated</text>
  <text x="695" y="114" text-anchor="middle" font-size="16" font-family="Menlo,monospace" fill="#245077">MULTI / EXEC</text>
  <line x1="818" y1="78" x2="854" y2="78" stroke="#c0392b" stroke-width="3" marker-end="url(#pl-a)"/>

  <rect x="860" y="16" width="242" height="124" rx="12" fill="#fdf0ee" stroke="#c0392b" stroke-width="2.5"/>
  <text x="981" y="48" text-anchor="middle" font-size="18" font-weight="800" fill="#c0392b">4. Mysterious (nil)</text>
  <text x="981" y="80" text-anchor="middle" font-size="16" fill="#555">stock changed →</text>
  <text x="981" y="114" text-anchor="middle" font-size="16" font-weight="700" fill="#a52a1d">breaks Req B's tx!</text>
</svg>`;

/* SVG 7 — Biểu đồ đo thật từ bài web: WATCH vs Lua trên khoá nóng. */
const benchChart = () => `<svg viewBox="0 0 1110 182" width="1110" height="182" font-family="Arial">
  <rect x="8" y="6" width="538" height="170" rx="12" fill="#fafafa" stroke="#d8d8d8" stroke-width="2"/>
  <text x="277" y="34" text-anchor="middle" font-size="19" font-weight="800" fill="#262626">Throughput &amp; wall time (50 clients × 1,000 ops)</text>
  <text x="24" y="75" font-size="17" font-weight="800" fill="#a52a1d">WATCH</text>
  <rect x="102" y="54" width="24" height="28" rx="5" fill="#c0392b"/>
  <text x="138" y="75" font-size="17" font-weight="700" fill="#a52a1d">1,309 ops/s · 38.2s</text>
  <text x="24" y="122" font-size="17" font-weight="800" fill="#1f6b40">LUA</text>
  <rect x="102" y="101" width="224" height="28" rx="5" fill="#2f7d4f"/>
  <text x="338" y="122" font-size="17" font-weight="700" fill="#1f6b40">12,195 ops/s · 4.1s</text>
  <text x="277" y="160" text-anchor="middle" font-size="16" fill="#555">WATCH takes 9× the wall-clock time of Lua</text>

  <rect x="564" y="6" width="538" height="170" rx="12" fill="#fafafa" stroke="#d8d8d8" stroke-width="2"/>
  <text x="833" y="34" text-anchor="middle" font-size="19" font-weight="800" fill="#262626">Retry amplification (50,000 successful ops)</text>
  <text x="580" y="75" font-size="17" font-weight="800" fill="#a52a1d">WATCH</text>
  <rect x="658" y="54" width="215" height="28" rx="5" fill="#c0392b"/>
  <text x="883" y="75" font-size="17" font-weight="700" fill="#a52a1d">214,883 EXECs (4.3×)</text>
  <text x="580" y="122" font-size="17" font-weight="800" fill="#1f6b40">LUA</text>
  <rect x="658" y="101" width="50" height="28" rx="5" fill="#2f7d4f"/>
  <text x="718" y="122" font-size="17" font-weight="700" fill="#1f6b40">50,000 calls (1.0×)</text>
  <text x="833" y="160" text-anchor="middle" font-size="16" fill="#a52a1d" font-weight="700">retries p50=2 · p99=41 · 12 clients gave up</text>
</svg>`;

/* SVG 8 — Cây quyết định chọn công cụ nguyên tử. */
const chooseTool = () => `<svg viewBox="0 0 1110 236" width="1110" height="236" font-family="Arial">
  <defs><marker id="ct-a" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#b85a2b"/></marker></defs>
  <rect x="8" y="74" width="232" height="88" rx="12" fill="#fffaf5" stroke="#b85a2b" stroke-width="3"/>
  <text x="124" y="112" text-anchor="middle" font-size="21" font-weight="800" fill="#b85a2b">Need an atomic</text>
  <text x="124" y="140" text-anchor="middle" font-size="21" font-weight="800" fill="#b85a2b">update?</text>

  <path d="M242,102 L310,38" stroke="#b85a2b" stroke-width="3" marker-end="url(#ct-a)"/>
  <path d="M242,118 L310,118" stroke="#b85a2b" stroke-width="3" marker-end="url(#ct-a)"/>
  <path d="M242,134 L310,198" stroke="#b85a2b" stroke-width="3" marker-end="url(#ct-a)"/>

  <rect x="316" y="6" width="344" height="64" rx="10" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <text x="488" y="34" text-anchor="middle" font-size="20" font-weight="800" fill="#245077">Single atomic command</text>
  <text x="488" y="58" text-anchor="middle" font-size="16" font-family="Menlo,monospace" fill="#555">INCR · ZADD GT · SETNX</text>
  <text x="682" y="32" font-size="18" font-weight="800" fill="#245077">Check this first! (Lesson 4.3)</text>
  <text x="682" y="56" font-size="16" fill="#555">Half of WATCH loops are INCR in disguise</text>

  <rect x="316" y="86" width="344" height="64" rx="10" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="488" y="114" text-anchor="middle" font-size="20" font-weight="800" fill="#1f6b40">Lua / Function or shard key</text>
  <text x="488" y="138" text-anchor="middle" font-size="16" fill="#555">run on server, or N counters summed on read</text>
  <text x="682" y="112" font-size="18" font-weight="800" fill="#1f6b40">Hot key / high contention</text>
  <text x="682" y="136" font-size="16" fill="#555">1 RTT, zero conflicts, no starvation (7.3–7.4)</text>

  <rect x="316" y="166" width="344" height="64" rx="10" fill="#fff7ef" stroke="#e08a1e" stroke-width="2.5"/>
  <text x="488" y="194" text-anchor="middle" font-size="20" font-weight="800" fill="#b85a2b">WATCH + MULTI + retry</text>
  <text x="488" y="218" text-anchor="middle" font-size="16" fill="#555">optimistic compare-and-swap</text>
  <text x="682" y="192" font-size="18" font-weight="800" fill="#b85a2b">Low contention, multi-step</text>
  <text x="682" y="216" font-size="16" fill="#555">User cart, per-account balance, doc edit</text>
</svg>`;

/* Icon nét mảnh dùng cho icards (24×24). */
const icoPool = iconSvg('<path d="M12 2v6"/><path d="M5 10h14"/><path d="M7 10v7a5 5 0 0 0 10 0v-7"/>', '#c0392b', 40);
const icoNil = iconSvg('<circle cx="12" cy="12" r="9"/><path d="M8 10h8"/><path d="M8 14h8"/><path d="M14.5 7.5l-5 9"/>', '#336791', 40);
const icoLoop = iconSvg('<path d="M21 12a9 9 0 1 1-3-6.7"/><path d="M21 3v6h-6"/>', '#e08a1e', 40);

export const slides = lamDeck({ chuong: 'Chapter 7 — Atomicity', bai: '7.2' }, [
  /* 1. Bìa */
  {
    cover: true,
    t: 'WATCH: optimistic concurrency<br>without a lock',
    sub: 'Compare-and-swap in Redis — read, decide, write safely,<br>and know when to walk away from a hot key.',
  },

  /* 2. Mục tiêu bài */
  {
    t: 'What you will get from this lesson',
    to: true,
    body: `
<ul>
<li>How ${c('WATCH')} + ${c('EXEC')} gives <b>compare-and-swap</b> without a lock</li>
<li>A <b>safe retry loop</b>: order, ${c('UNWATCH')}, ${c('nil')} check, jitter</li>
<li>What counts as <b>"changed"</b>: no-op writes, TTL, multi-key</li>
<li>A real two-account <b>transfer</b> — what it buys and costs</li>
<li>Why ${c('WATCH')} <b>breaks on a hot key</b> — and three ways out</li>
</ul>
${box('Where this fits in Chapter 7', `Lesson 7.1 showed ${c('MULTI')}/${c('EXEC')} queues commands blindly. Lesson 7.2 adds ${c('WATCH')} so writes depend on what you read. Lesson 7.3 moves the whole logic into a Lua script.`, 'lam')}`,
  },

  /* 3. Ví dụ đời thường trước, định nghĩa sau */
  {
    t: 'Everyday example: watch the whiteboard',
    body: `
${whiteboard()}
<p style="font-size:23px;margin:0">Instead of locking the room so nobody else can enter, you leave the door open, note the number on the whiteboard, and <b>check if anyone touched it</b> before writing your update.</p>
${two(
  box('The optimistic bet', 'Most of the time nobody touched your key — so you pay <b>zero lock overhead</b> and finish immediately.', 'xanh'),
  box('When someone did', 'Your write is refused cleanly; you step back, read the fresh value, and <b>try again</b>.', ''),
)}`,
  },

  /* 4. Định nghĩa: MULTI không đủ → WATCH = CAS */
  {
    t: 'Why MULTI alone fails — and what WATCH adds',
    body: `
${multiVsWatch()}
<div style="display:flex;gap:14px;flex-wrap:wrap;font-size:21px">${kw('Optimistic concurrency', 'detect &amp; retry, no lock')}${kw('Compare-and-swap (CAS)', 'write lands only if watched state held')}</div>
${box('The gap WATCH closes', `${c('MULTI')} cannot solve "read a value, decide something, write based on it". ${c('WATCH')} does not lock — it guards the keys between your read and ${c('EXEC')}.`, 'lam')}`,
  },

  /* 5. Cơ chế — chạy sạch không ai xen ngang */
  {
    t: 'The mechanism: clean run (no interference)',
    body: `
${two(
  redisCli(`# Session 1
redis-cli <<'EOF'
SET stock 5
WATCH stock
GET stock
MULTI
DECR stock
EXEC
EOF`, { sm: false, hl: [4, 8] }),
  term(`OK
OK
"5"
OK
QUEUED
1) (integer) 4`, { sm: false, hl: [6] }),
  'r64',
)}
${steps([
  `<b>Arm &amp; read:</b> ${c('WATCH stock')} registers the key on this connection, then ${c('GET stock')} returns ${c('"5"')}.`,
  `<b>Queue &amp; commit:</b> ${c('MULTI')} queues ${c('DECR stock')}; nobody touched ${c('stock')}, so ${c('EXEC')} runs and returns ${c('4')}.`,
])}
${box('Zero contention cost', `In the common case nothing interfered, so ${c('EXEC')} simply runs with no lock held.`, 'xanh')}`,
  },

  /* 6. Cơ chế — có khách khác xen ngang */
  {
    t: 'The mechanism: another client interferes',
    body: `
${two(
  redisCli(`# Interference between WATCH and EXEC
redis-cli SET stock 5 >/dev/null
(redis-cli <<'EOF'
WATCH stock
GET stock
MULTI
DECR stock
EOF
sleep 1
redis-cli EXEC) &
sleep 0.3
redis-cli SET stock 99    # ← interference
wait`, { sm: true, hl: [4, 10, 12] }),
  cot(
    term(`OK
"5"
OK
QUEUED
OK
(nil)`, { sm: true, hl: [6] }),
    box('EXEC returned (nil)', `Distinct from an empty array ${c('[]')}: a watched key changed, so <b>nothing ran</b> and nothing was written.`, 'do2'),
  ),
  'r64',
)}
${box('That nil IS the entire feature', `Your job is to notice ${c('(nil)')}, go back to the top, re-watch, read the fresh value, and try again. When there is no contention, ${c('EXEC')} simply runs.`, 'lam')}`,
  },

  /* 7. Theo dõi từng bước: hai phiên xen nhau & cờ bẩn */
  {
    t: 'Step by step: what happens inside Redis',
    body: `
${hai_phien([
  ['t1', 'WATCH stock', '', 'C1 arms watch on stock (flag: clean)'],
  ['t2', 'GET stock  → "5"', '', 'C1 reads 5 and decides to decrement'],
  ['t3', 'MULTI ; DECR stock', '', 'queued — not executed yet'],
  ['t4', '', 'SET stock 99', 'C2 modifies stock → C1 watch marked DIRTY', '#fdf0ee'],
  ['t5', 'EXEC  → (nil)', '', 'DIRTY! Queue discarded; all watches cleared', '#fff3c4'],
], { a: 'Client 1 (watcher)', b: 'Client 2 (interferer)', fs: 16 })}
${dirtyFlag()}
<p style="font-size:20px;margin:0">Notice: <b>no lock is ever taken</b> — Redis only sets a per-connection dirty bit when a watched key is touched.</p>`,
  },

  /* 8. Khuôn vòng lặp thử lại (sơ đồ 5 bước) */
  {
    t: 'The compare-and-swap retry loop',
    body: `
${retryFlow()}
${two(
  box('Re-WATCH from the top', `${c('EXEC')} always clears every watch — even when it fails. Looping back to ${c('MULTI')} alone watches <b>nothing</b>.`, 'do2'),
  box('Clean exit when not writing', `If your business rule says "stop" (e.g. ${c('current <= 0')}), call ${c('UNWATCH')} before returning.`, 'xanh'),
)}`,
  },

  /* 9. Mã vòng lặp thử lại (viết cho đúng) */
  {
    t: 'The retry loop, written properly',
    body: `
${js(`async function decrementIfPositive(key, maxRetries = 5) {
  for (let attempt = 0; attempt < maxRetries; attempt++) {
    await redis.watch(key);                       // 1. start watching
    const current = Number(await redis.get(key)); // 2. read
    if (current <= 0) {
      await redis.unwatch();                      // 3. decided not to write
      return { ok: false, reason: 'out-of-stock' };
    }
    const result = await redis.multi().decr(key).exec(); // 4. write, guarded
    if (result !== null) return { ok: true, left: result[0] };
    await sleep(Math.random() * 10 * (attempt + 1)); // 5. nil → backoff & retry
  }
  throw new Error('too much contention on ' + key);
}`, { sm: true, hl: [3, 6, 10, 11] })}
${box('Every line earns its keep', `1) Watch <b>before</b> read · 2) ${c('unwatch()')} on early return · 3) Check ${c('result !== null')} · 4) Randomised backoff with growing delay · 5) Hard retry cap (${c('maxRetries = 5')}).`, 'xanh')}`,
  },

  /* 10. Bẫy 1 — Lỗi thứ tự: đọc trước khi WATCH */
  {
    t: 'Trap 1: WATCH before you read — never after',
    body: `
${vsd(
  js(`const cur = Number(await redis.get(key));
// ← race window: another client writes here!
await redis.watch(key);
await redis.multi().set(key, cur - 1).exec();`, { sm: true, hl: [2] }),
  js(`await redis.watch(key);   // arm FIRST
const cur = Number(await redis.get(key));
// any change from now on trips EXEC → nil
await redis.multi().set(key, cur - 1).exec();`, { sm: true, hl: [1] }),
  '✗ Wrong — read then WATCH',
  '✓ Right — WATCH then read',
)}
${orderingGap()}
${box('Why it is so dangerous', 'The wrong loop <b>looks</b> right in code review — and behaves like <b>zero protection</b> at all.', 'do2')}`,
  },

  /* 11. Bẫy 2, 3, 4 — Pool leak, nil vs [], livelock */
  {
    t: 'More traps: pool leaks, nil vs [], livelock',
    body: `
${icards([
  [icoPool, 'Leak on pooled conn', `Forgetting ${c('UNWATCH')} leaves the watch armed on the connection — breaking the <b>next borrower's</b> transaction.`],
  [icoNil, 'nil ≠ empty array []', `${c('nil')} = aborted; ${c('[]')} = ran, nothing queued. Clients differ (${c('null')}, ${c('WatchError')}, ${c('[]')}) — check yours!`],
  [icoLoop, 'Unbounded livelock', `Without a retry cap + random jitter, clients keep aborting each other forever. Bound retries and back off.`],
], 3, { fs: 18 })}
${poolLeak()}
${box('Remember', `Every watch lives on the <b>connection</b> until ${c('EXEC')}, ${c('DISCARD')}, or ${c('UNWATCH')} clears it.`, 'lam')}`,
  },

  /* 12. Cái gì tính là "đã đổi"? */
  {
    t: 'What counts as "changed"? Even a no-op write!',
    body: `
${two(
  redisCli(`redis-cli <<'EOF'
SET k "same"
WATCH k
SET k "same"   # ← same value still counts!
MULTI
GET k
EXEC
EOF`, { sm: false, hl: [4] }),
  term(`OK
OK
OK
OK
QUEUED
(nil)`, { sm: false, hl: [6] }),
  'r64',
)}
${two(
  box('Modified ≠ value differed', `${c('SET k "same"')} aborts ${c('EXEC')}. Redis tracks that the key was <b>touched by a write</b> — beware background timers rewriting keys.`, 'do2'),
  box('TTL expiry counts too', `A key that expires <b>after</b> ${c('WATCH')} aborts ${c('EXEC')} (measured on 7.4 and 8.2). Only a key already expired <b>before</b> ${c('WATCH')} is ignored.`, 'xanh'),
)}
<p style="font-size:21px;margin:0">In short: <b>any write, delete or expiry</b> after ${c('WATCH')} makes ${c('EXEC')} return ${c('(nil)')}.</p>`,
  },

  /* 13. Năm luật chính xác của WATCH */
  {
    t: 'Five exact rules of WATCH behavior',
    body: `
${bang(
  ['Rule', 'What Redis actually does', 'Practical impact'],
  [
    ['No-op write', `${c('SET k "same"')} marks key dirty → ${c('EXEC')} returns ${c('nil')}`, 'Timer rewrites cause surprise aborts'],
    ['TTL expiry', `Expires <b>after</b> ${c('WATCH')} → abort; already expired <b>before</b> → ignored`, 'Short-TTL keys need the retry loop too'],
    ['Scope', '<b>Per-connection</b> — not per-client-object, not global', 'Verify connection affinity in pools'],
    ['Cleared on end', `${c('EXEC')} &amp; ${c('DISCARD')} clear all watches — even on failure`, `Retry must re-call ${c('WATCH')} from top`],
    ['Multiple keys', `${c('WATCH a b c')} aborts if <b>any</b> watched key changes`, 'Cluster: same hash slot needed (Ch 11)'],
  ],
  { crit: true, co: 20 },
)}
${two(
  box('Silent protection loss', `Re-running only ${c('MULTI')}/${c('EXEC')} after a ${c('nil')} reply watches <b>nothing</b> — every retry must start again at ${c('WATCH')}.`, 'do2'),
  box('Pools &amp; Redis Cluster', `Two connections watching the same key never interact; in a pool check affinity, and in Cluster keep keys in one hash slot.`, 'lam'),
)}`,
  },

  /* 14. Ví dụ thật: chuyển tiền giữa hai số dư */
  {
    t: 'Real example: transfer between two balances',
    body: `
${js(`async function transfer(from, to, amount) {
  for (let i = 0; i < 5; i++) {
    await redis.watch([from, to]);
    const [a, b] = (await redis.mGet([from, to])).map(Number);
    if (a < amount) { await redis.unwatch(); return { ok: false, reason: 'insufficient' }; }
    const res = await redis.multi()
      .set(from, String(a - amount))
      .set(to, String(b + amount))
      .exec();
    if (res !== null) return { ok: true };
    await sleep(Math.random() * 10 * (i + 1));
  }
  return { ok: false, reason: 'contention' };
}`, { sm: true, hl: [3, 4, 5, 10] })}
${two(
  box('What it buys: correctness', 'Watches <b>both</b> keys. No interleaving can create or destroy money — if either moves, the whole transfer aborts and recomputes fresh.', 'xanh'),
  box('What it costs: RTTs + retry code', `Two extra round trips per attempt (${c('WATCH')} and ${c('mGet')}) plus a retry loop you must maintain correctly.`, ''),
)}`,
  },

  /* 15. So sánh WATCH vs Lua (đặt cầu sang Bài 7.3) */
  {
    t: 'WATCH vs Lua script (preview of Lesson 7.3)',
    body: `
${bang(
  ['Criterion', 'WATCH + MULTI (Lesson 7.2)', 'Lua script (Lesson 7.3)'],
  [
    ['Round trips / attempt', '3 RTTs (WATCH + read + EXEC)', '<span class="xanh">1 RTT</span>'],
    ['Can abort on conflict?', 'Yes — EXEC returns nil', '<span class="xanh">No — runs atomically on server</span>'],
    ['Retry loop needed?', 'Yes (bounded + jitter)', '<span class="xanh">None</span>'],
    ['Where logic lives', 'Your app language (JS, Java, …)', 'Lua shipped to Redis server'],
    ['Under high contention', '<span class="do">Collapses (retry amplification)</span>', '<span class="xanh">1.0× calls, steady throughput</span>'],
  ],
  { crit: true, co: 20 },
)}
${box('Honest trade-off', 'WATCH keeps business logic in your main language and costs nothing when conflicts are rare. Lua eliminates conflicts — at the price of writing and shipping Lua.', 'lam')}`,
  },

  /* 16. Cạm bẫy: khoá nóng & số đo thật */
  {
    t: 'Pitfall: where WATCH breaks (benchmark)',
    body: `
${runRedis(`# 50 clients all decrementing the same key with WATCH, 1000 ops each
node bench-watch.js --clients 50 --ops 1000 | tail -5
# The same workload as a single Lua script
node bench-lua.js --clients 50 --ops 1000 | tail -3`, `WATCH: 50000 successful ops, 214883 EXEC attempts (4.3x amplification)
WATCH: retries p50=2 p99=41 · 12 gave up after 5 attempts
WATCH: wall 38.2s · 1309 ops/s
LUA:   50000 successful ops, 50000 script calls (1.0x)
LUA:   wall 4.1s · 12195 ops/s`, { sm: true, hlOut: [1, 2, 3, 5] })}
${benchChart()}`,
  },

  /* 17. Khoá nóng, bất công & 3 lối ra */
  {
    t: 'Hot keys, starvation, and three ways out',
    body: `
${two(
  box('Good bets for WATCH (conflicts rare)', `<ul style="margin:4px 0 0;font-size:20px"><li>A user's own shopping cart</li><li>A per-account balance</li><li>A per-document edit</li></ul>`, 'xanh'),
  box('Terrible bets (hot keys → unfair starvation)', `<ul style="margin:4px 0 0;font-size:20px"><li>One global counter · flash-sale inventory row</li><li>Tournament-final leaderboard entry</li><li><b>Unfair:</b> slow clients retry forever while fast ones win</li></ul>`, 'do2'),
)}
${chooseTool()}`,
  },

  /* 18. Bài tập nhỏ: bắt lỗi vòng lặp WATCH */
  {
    t: 'Exercise: spot three bugs in this handler',
    body: `
${two(
  js(`// Buggy handler — spot 3 mistakes
async function reserve(key) {
  while (true) {
    const left = Number(await redis.get(key));
    await redis.watch(key);
    if (left <= 0) return false;
    const res = await redis.multi()
      .decr(key).exec();
    if (res !== null) return true;
  }
}`, { sm: true, hl: [3, 4, 5, 6] }),
  cot(
    box('Your task', `<ol style="margin:4px 0 0;font-size:20px"><li>Find the <b>ordering bug</b> that breaks atomicity.</li><li>Find the <b>pool bug</b> on the early return.</li><li>Find the <b>livelock bug</b> under contention.</li></ol>`, 'lam'),
    box('Bonus question', 'Could this whole function be simpler on a hot flash-sale key? How?', ''),
  ),
  'r64',
)}
${box('Solution', `1) Call ${c('watch(key)')} <b>before</b> ${c('get(key)')}. 2) Call ${c('await redis.unwatch()')} before ${c('return false')}. 3) Replace ${c('while (true)')} with a capped loop + randomised backoff. Bonus: on a hot flash-sale key, move the check-and-decrement into a <b>Lua script</b> (Lesson 7.3).`, 'xanh')}`,
  },

  /* 19. Tự kiểm 3 câu */
  {
    t: 'Check yourself',
    to: true,
    giua: true,
    body: `
<ol>
<li>What does a ${c('nil')} reply from ${c('EXEC')} mean — and how is it different from ${c('[]')}?</li>
<li>Why must a handler call ${c('UNWATCH')} when it decides not to write on a pooled connection?</li>
<li>Why does ${c('WATCH')} collapse on a flash-sale inventory key, and what are your three ways out?</li>
</ol>
${box('Answers', `1) ${c('nil')} = a watched key changed and nothing ran; ${c('[]')} = transaction ran with zero commands queued. 2) Watches live on the connection — an abandoned watch travels to the next borrower and breaks their unrelated transaction. 3) Every client aborts every other (retry amplification + starvation); switch to a <b>single atomic command</b>, a <b>Lua script / Function</b>, or <b>shard into N counters</b>.`, 'xanh')}`,
  },

  /* 20. Tóm tắt & bài sau */
  {
    t: 'Summary & what comes next',
    body: `
${cards([
  ['Compare-and-swap', `${c('WATCH')} turns ${c('EXEC')} into CAS: a ${c('nil')} reply means a watched key changed and nothing ran.`],
  ['The 5-step retry loop', `Watch → read → decide → ${c('MULTI')}/${c('EXEC')} → check ${c('nil')}. Always re-${c('WATCH')} from the top.`],
  ['Three hygiene rules', `Watch <b>before</b> reading · ${c('UNWATCH')} on early exit · bound retries with jitter to prevent livelock.`],
  ['Respect hot keys', `Optimistic concurrency bets conflicts are rare. On a hot key: use one atomic command, Lua, or sharding.`],
], 2)}
<p style="margin:2px 0;font-size:19px">${kw('WATCH')} ${kw('Optimistic concurrency')} ${kw('Compare-and-swap')} ${kw('nil EXEC')} ${kw('UNWATCH')} ${kw('Livelock')}</p>
${two(
  box('Next lesson', '<b>7.3 — Lua scripts:</b> one round trip, zero retries, atomic on the server. Also see <b>Node.js 12.4</b> (rate limiting &amp; locks).', 'xanh'),
  box('Practice on Code Lab', 'Build a bounded CAS loop, fix ordering &amp; pool leaks, and measure contention — <b style="white-space:nowrap">cuongthai.com/code-lab</b>', 'lam'),
)}`,
  },
]);
