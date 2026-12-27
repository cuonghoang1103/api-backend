/**
 * sb-16-5 — Spring Boot · Chapter 16 · Lesson 16.5 "Chapter 16 lab + interview questions" (slide EN, kiểu FU).
 * Nguồn: ngu-canh/bai-web.html (Lab 16 tối ưu màn "Chờ duyệt" + 5 câu hỏi phỏng vấn Chương 16).
 * Mọi mã nguồn và số đo (8.4 s, 42 → 3 SQL, p95 52 ms vs 39 ms vs 10,001 ms, điểm 3/10 · 10/10 · 8/10) lấy nguyên từ bài web.
 */
import { lamDeck, java, sql, js, term, bang, two, cot, box, steps, icards, iconSvg, flow, vsd, c, cap } from './_sb-chung.mjs';

export const deck = {
  key: 'sb-16-5',
  code: 'SB 16.5',
  title: 'Chapter 16 lab + interview questions',
  sub: 'Optimising Pending approval from 8.4 s to 52 ms · 5 Ch. 16 interview Qs',
};

/* SVG 0 (Slide 3): Ví dụ đời thường — đổ cả thư viện 200.000 cuốn lên bàn vs rút 20 thẻ từ ngăn chỉ mục. */
const svgLibrary = () => `<svg viewBox="0 0 1110 242" width="1110" height="242" font-family="Arial">
  <defs>
    <marker id="mlR" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#c0392b"/></marker>
    <marker id="mlO" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#e08a1e"/></marker>
    <marker id="mlG" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#2f7d4f"/></marker>
  </defs>

  <rect x="10" y="8" width="522" height="226" rx="12" fill="#fdf0ee" stroke="#c0392b" stroke-width="2.5"/>
  <text x="271" y="36" text-anchor="middle" font-size="18" font-weight="800" fill="#a52a1d">Starter: findAll() dumps the whole library</text>

  <rect x="28" y="54" width="96" height="122" rx="8" fill="#eef4fa" stroke="#336791" stroke-width="2"/>
  <rect x="38" y="64" width="16" height="24" rx="2" fill="#336791"/><rect x="58" y="64" width="16" height="24" rx="2" fill="#e08a1e"/><rect x="78" y="64" width="16" height="24" rx="2" fill="#2f7d4f"/><rect x="98" y="64" width="16" height="24" rx="2" fill="#b85a2b"/>
  <rect x="38" y="96" width="16" height="24" rx="2" fill="#b85a2b"/><rect x="58" y="96" width="16" height="24" rx="2" fill="#336791"/><rect x="78" y="96" width="16" height="24" rx="2" fill="#e08a1e"/><rect x="98" y="96" width="16" height="24" rx="2" fill="#2f7d4f"/>
  <rect x="34" y="138" width="84" height="28" rx="6" fill="#fff" stroke="#336791" stroke-width="1.5"/>
  <text x="76" y="158" text-anchor="middle" font-size="16" font-weight="800" fill="#245077">200,000</text>

  <line x1="128" y1="116" x2="220" y2="116" stroke="#c0392b" stroke-width="3.5" marker-end="url(#mlR)"/>
  <text x="174" y="103" text-anchor="middle" font-size="16" font-family="Menlo,monospace" font-weight="700" fill="#c0392b">findAll()</text>

  <rect x="242" y="60" width="116" height="16" rx="3" fill="#336791" opacity=".85"/>
  <rect x="234" y="78" width="132" height="16" rx="3" fill="#e08a1e" opacity=".85"/>
  <rect x="246" y="96" width="110" height="16" rx="3" fill="#2f7d4f" opacity=".85"/>
  <rect x="232" y="114" width="136" height="16" rx="3" fill="#c0392b" opacity=".85"/>
  <rect x="226" y="132" width="148" height="10" rx="3" fill="#b85a2b"/>
  <rect x="236" y="142" width="10" height="34" fill="#b85a2b"/><rect x="354" y="142" width="10" height="34" fill="#b85a2b"/>
  <text x="300" y="168" text-anchor="middle" font-size="16" font-weight="800" fill="#a52a1d">1 GB RAM</text>

  <line x1="378" y1="116" x2="408" y2="116" stroke="#e08a1e" stroke-width="3" marker-end="url(#mlO)"/>
  <rect x="414" y="82" width="100" height="68" rx="10" fill="#fff7ef" stroke="#e08a1e" stroke-width="2.5"/>
  <text x="464" y="111" text-anchor="middle" font-size="16" font-weight="700" fill="#b85a2b">keep</text>
  <text x="464" y="136" text-anchor="middle" font-size="18" font-weight="800" fill="#b85a2b">20 rows</text>

  <text x="271" y="214" text-anchor="middle" font-size="16" font-weight="700" fill="#c0392b">8.4 s per request · 1 GB container dies at 30 req/s</text>

  <rect x="578" y="8" width="522" height="226" rx="12" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="839" y="36" text-anchor="middle" font-size="18" font-weight="800" fill="#1f6b40">Optimised: pull 20 cards via index drawer</text>

  <rect x="600" y="54" width="164" height="122" rx="10" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <rect x="612" y="64" width="140" height="30" rx="5" fill="#fff" stroke="#336791" stroke-width="1.5"/>
  <text x="682" y="85" text-anchor="middle" font-size="16" font-family="Menlo,monospace" font-weight="700" fill="#245077">lab_id</text>
  <rect x="612" y="100" width="140" height="30" rx="5" fill="#fff" stroke="#336791" stroke-width="1.5"/>
  <text x="682" y="121" text-anchor="middle" font-size="16" font-family="Menlo,monospace" font-weight="700" fill="#245077">start_at, id</text>
  <rect x="612" y="136" width="140" height="30" rx="5" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="1.5"/>
  <text x="682" y="157" text-anchor="middle" font-size="16" font-family="Menlo,monospace" font-weight="700" fill="#1f6b40">PENDING</text>

  <line x1="768" y1="116" x2="868" y2="116" stroke="#2f7d4f" stroke-width="3.5" marker-end="url(#mlG)"/>
  <text x="818" y="103" text-anchor="middle" font-size="16" font-family="Menlo,monospace" font-weight="700" fill="#1f6b40">LIMIT 20</text>

  <rect x="876" y="66" width="204" height="98" rx="12" fill="#fff" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="978" y="108" text-anchor="middle" font-size="20" font-weight="800" fill="#1f6b40">20 exact rows</text>
  <text x="978" y="140" text-anchor="middle" font-size="16" fill="#555">+ totalItems count</text>

  <text x="839" y="214" text-anchor="middle" font-size="16" font-weight="700" fill="#1f6b40">52 ms p95 at 30 req/s · 0% errors · pool stays 10</text>
</svg>`;

/* SVG 1 (Slide 5): Giải phẫu 1 request bản khởi đầu — 42 câu SQL trong 8.427 s. */
const svgWaterfall = () => `<svg viewBox="0 0 1110 182" width="1110" height="182" font-family="Arial">
  <defs><marker id="mw1" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#c0392b"/></marker></defs>
  <rect x="6" y="12" width="206" height="158" rx="12" fill="#fdf0ee" stroke="#c0392b" stroke-width="2.5"/>
  <text x="109" y="50" text-anchor="middle" font-size="20" font-weight="800" fill="#a52a1d">1 HTTP GET</text>
  <text x="109" y="78" text-anchor="middle" font-size="16" font-family="Menlo,monospace" fill="#555">page=3, size=20</text>
  <text x="109" y="118" text-anchor="middle" font-size="28" font-weight="800" fill="#c0392b">8.427 s</text>
  <text x="109" y="148" text-anchor="middle" font-size="16" fill="#666">42 SQL statements</text>

  <path d="M214,91 L246,91 M246,26 L246,157" stroke="#c0392b" stroke-width="2.5" fill="none"/>
  <line x1="246" y1="26" x2="278" y2="26" stroke="#c0392b" stroke-width="2.5" marker-end="url(#mw1)"/>
  <line x1="246" y1="69" x2="278" y2="69" stroke="#c0392b" stroke-width="2.5" marker-end="url(#mw1)"/>
  <line x1="246" y1="113" x2="278" y2="113" stroke="#c0392b" stroke-width="2.5" marker-end="url(#mw1)"/>
  <line x1="246" y1="157" x2="278" y2="157" stroke="#c0392b" stroke-width="2.5" marker-end="url(#mw1)"/>

  <rect x="284" y="8" width="464" height="36" rx="8" fill="#eef4fa" stroke="#336791" stroke-width="2"/>
  <text x="300" y="32" font-size="16" font-weight="700" fill="#245077">1× SELECT … FROM labs</text>
  <text x="734" y="32" text-anchor="end" font-size="16" fill="#555">lab lookup</text>

  <rect x="284" y="51" width="464" height="36" rx="8" fill="#fdf0ee" stroke="#c0392b" stroke-width="2.5"/>
  <text x="300" y="75" font-size="16" font-weight="800" fill="#a52a1d">1× findAll() → 200,000 bookings</text>
  <text x="734" y="75" text-anchor="end" font-size="16" font-weight="700" fill="#c0392b">into RAM!</text>

  <rect x="284" y="95" width="464" height="36" rx="8" fill="#fff7ef" stroke="#e08a1e" stroke-width="2"/>
  <text x="300" y="119" font-size="16" font-weight="700" fill="#b85a2b">20× phutTrongTuan() — N+1 loop</text>
  <text x="734" y="119" text-anchor="end" font-size="16" fill="#555">1 per row</text>

  <rect x="284" y="139" width="464" height="36" rx="8" fill="#fdf0ee" stroke="#c0392b" stroke-width="2.5"/>
  <text x="300" y="163" font-size="16" font-weight="800" fill="#a52a1d">20× SELECT * FROM accounts</text>
  <text x="734" y="163" text-anchor="end" font-size="16" font-weight="700" fill="#c0392b">incl. password_hash</text>

  <rect x="768" y="12" width="336" height="158" rx="12" fill="#fff7ef" stroke="#e08a1e" stroke-width="2.5"/>
  <text x="786" y="42" font-size="18" font-weight="800" fill="#b85a2b">Why this breaks production</text>
  <text x="786" y="74" font-size="16" fill="#333">• Loads 200k entities for 20 rows</text>
  <text x="786" y="102" font-size="16" fill="#333">• 40 extra round trips per page</text>
  <text x="786" y="130" font-size="16" font-weight="700" fill="#a52a1d">• Pulls password_hash just to</text>
  <text x="786" y="154" font-size="16" font-weight="700" fill="#a52a1d">  display full_name (over-fetch)</text>
</svg>`;

/* SVG 2 (Slide 7): Kiến trúc bộ chấm containerised (k6 riêng CPU + App + PG16 + Redis7). */
const svgGrader = () => `<svg viewBox="0 0 1110 224" width="1110" height="224" font-family="Arial">
  <defs><marker id="mg1" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#b85a2b"/></marker></defs>
  <rect x="320" y="4" width="784" height="216" rx="14" fill="#fafafa" stroke="#bfbfbf" stroke-width="2" stroke-dasharray="7 5"/>
  <text x="712" y="25" text-anchor="middle" font-size="16" font-weight="700" fill="#777">Shared Docker network namespace (sb-c16-cham-net)</text>

  <rect x="6" y="20" width="238" height="190" rx="12" fill="#fff7ef" stroke="#e08a1e" stroke-width="2.5"/>
  <text x="125" y="50" text-anchor="middle" font-size="20" font-weight="800" fill="#b85a2b">k6 2.4.0</text>
  <text x="125" y="76" text-anchor="middle" font-size="16" fill="#555">2 CPU · 512 MB</text>
  <text x="125" y="100" text-anchor="middle" font-size="16" font-weight="700" fill="#333">own separate CPUs</text>
  <text x="125" y="132" text-anchor="middle" font-size="17" font-family="Menlo,monospace" font-weight="700" fill="#b85a2b">30 req/s × 20 s</text>
  <text x="125" y="160" text-anchor="middle" font-size="16" fill="#555">random lab · page 0–29</text>
  <text x="125" y="188" text-anchor="middle" font-size="16" font-weight="700" fill="#c0392b">open model · 10 s cap</text>

  <line x1="246" y1="114" x2="338" y2="114" stroke="#b85a2b" stroke-width="3" marker-end="url(#mg1)"/>
  <text x="292" y="102" text-anchor="middle" font-size="16" font-weight="700" fill="#b85a2b">:8080</text>

  <rect x="344" y="38" width="320" height="168" rx="12" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <text x="504" y="68" text-anchor="middle" font-size="20" font-weight="800" fill="#245077">LabFlow App (JDK 21)</text>
  <text x="504" y="94" text-anchor="middle" font-size="16" fill="#555">2 CPU · 1 GB RAM</text>
  <text x="504" y="118" text-anchor="middle" font-size="16" font-family="Menlo,monospace" fill="#555">-XX:MaxRAMPercentage=60</text>
  <text x="504" y="152" text-anchor="middle" font-size="16" font-weight="700" fill="#336791">:8080 API  ·  :8081 Admin</text>
  <text x="504" y="182" text-anchor="middle" font-size="16" font-weight="700" fill="#1f6b40">readiness probed 20× (1/s)</text>

  <line x1="666" y1="86" x2="740" y2="86" stroke="#b85a2b" stroke-width="3" marker-end="url(#mg1)"/>
  <text x="703" y="75" text-anchor="middle" font-size="16" font-weight="700" fill="#1f6b40">SQL</text>
  <line x1="666" y1="174" x2="740" y2="174" stroke="#b85a2b" stroke-width="3" marker-end="url(#mg1)"/>
  <text x="703" y="163" text-anchor="middle" font-size="16" font-weight="700" fill="#b85a2b">cache</text>

  <rect x="746" y="38" width="346" height="96" rx="12" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="919" y="66" text-anchor="middle" font-size="18" font-weight="800" fill="#1f6b40">PostgreSQL 16 (2 CPU · 2 GB)</text>
  <text x="919" y="92" text-anchor="middle" font-size="16" fill="#333">2,000 students · 200,000 bookings</text>
  <text x="919" y="118" text-anchor="middle" font-size="16" font-family="Menlo,monospace" fill="#1f6b40">pg_stat_statements enabled</text>

  <rect x="746" y="144" width="346" height="62" rx="12" fill="#fff7ef" stroke="#b85a2b" stroke-width="2.5"/>
  <text x="919" y="170" text-anchor="middle" font-size="17" font-weight="800" fill="#b85a2b">Redis 7 (0.5 CPU · 256 MB)</text>
  <text x="919" y="194" text-anchor="middle" font-size="16" fill="#555">LabCatalog cache (Ch. 13)</text>
</svg>`;

/* SVG 3 (Slide 8): Biểu đồ so sánh p95 của 3 bản chạy (Starter vs Solution vs Cache trap). */
const svgRuns = () => `<svg viewBox="0 0 1110 212" width="1110" height="212" font-family="Arial">
  <text x="12" y="22" font-size="17" font-weight="700" fill="#404040">Open load 30 req/s × 20 s — p95 latency</text>
  <line x1="470" y1="28" x2="470" y2="206" stroke="#2f7d4f" stroke-width="2.5" stroke-dasharray="6 5"/>
  <text x="470" y="20" text-anchor="middle" font-size="16" font-weight="800" fill="#1f6b40">target &lt; 200 ms</text>

  <text x="12" y="64" font-size="19" font-weight="800" fill="#c0392b">Starter</text>
  <rect x="136" y="42" width="68" height="30" rx="6" fill="#fdf0ee" stroke="#c0392b" stroke-width="2"/>
  <text x="170" y="63" text-anchor="middle" font-size="16" font-weight="800" fill="#c0392b">3/10</text>
  <rect x="230" y="38" width="290" height="38" rx="6" fill="#c0392b"/>
  <path d="M524,38 L532,50 L524,62 L532,76" fill="none" stroke="#c0392b" stroke-width="3"/>
  <path d="M534,38 L542,50 L534,62 L542,76" fill="none" stroke="#c0392b" stroke-width="3"/>
  <rect x="546" y="38" width="84" height="38" rx="6" fill="#c0392b"/>
  <text x="644" y="64" font-size="17" font-weight="800" fill="#c0392b">10,001 ms (timeout · 100% errors)</text>

  <text x="12" y="124" font-size="19" font-weight="800" fill="#1f6b40">Solution</text>
  <rect x="136" y="102" width="68" height="30" rx="6" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2"/>
  <text x="170" y="123" text-anchor="middle" font-size="16" font-weight="800" fill="#1f6b40">10/10</text>
  <rect x="230" y="98" width="62" height="38" rx="6" fill="#2f7d4f"/>
  <text x="304" y="124" font-size="18" font-weight="800" fill="#1f6b40">52 ms</text>
  <text x="488" y="124" font-size="17" font-weight="700" fill="#1f6b40">4× under target · 0% errors · always fresh</text>

  <text x="12" y="184" font-size="19" font-weight="800" fill="#b85a2b">Cache trap</text>
  <rect x="136" y="162" width="68" height="30" rx="6" fill="#fff7ef" stroke="#e08a1e" stroke-width="2"/>
  <text x="170" y="183" text-anchor="middle" font-size="16" font-weight="800" fill="#b85a2b">8/10</text>
  <rect x="230" y="158" width="47" height="38" rx="6" fill="#e08a1e"/>
  <text x="290" y="184" font-size="18" font-weight="800" fill="#b85a2b">39 ms</text>
  <text x="488" y="184" font-size="17" font-weight="700" fill="#c0392b">faster, but FAILS #9 &amp; #10 (stale Redis!)</text>
</svg>`;

/* SVG 4 (Slide 9): Dòng thời gian lỗi cache cũ ở mục 9 & 10. */
const svgCacheBug = () => `<svg viewBox="0 0 1110 196" width="1110" height="196" font-family="Arial">
  <defs><marker id="mc1" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#b85a2b"/></marker></defs>

  <rect x="8" y="12" width="250" height="172" rx="12" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <text x="133" y="44" text-anchor="middle" font-size="18" font-weight="800" fill="#245077">1. Read page 0</text>
  <text x="133" y="78" text-anchor="middle" font-size="16" fill="#333">Redis caches page 0</text>
  <text x="133" y="108" text-anchor="middle" font-size="16" font-family="Menlo,monospace" font-weight="700" fill="#245077">totalItems = 8,333</text>
  <text x="133" y="144" text-anchor="middle" font-size="16" fill="#666">TTL: 10 minutes</text>

  <line x1="260" y1="98" x2="284" y2="98" stroke="#b85a2b" stroke-width="3" marker-end="url(#mc1)"/>

  <rect x="288" y="12" width="250" height="172" rx="12" fill="#fff7ef" stroke="#e08a1e" stroke-width="2.5"/>
  <text x="413" y="44" text-anchor="middle" font-size="17" font-weight="800" fill="#b85a2b">2. Book #200001</text>
  <text x="413" y="78" text-anchor="middle" font-size="16" fill="#333">DB now has 8,334</text>
  <text x="413" y="108" text-anchor="middle" font-size="16" font-weight="700" fill="#c0392b">Page 0 still says 8,333</text>
  <text x="413" y="144" text-anchor="middle" font-size="17" font-weight="800" fill="#c0392b">✗ Check #9 FAILS</text>

  <line x1="540" y1="98" x2="564" y2="98" stroke="#b85a2b" stroke-width="3" marker-end="url(#mc1)"/>

  <rect x="568" y="12" width="250" height="172" rx="12" fill="#fff7ef" stroke="#e08a1e" stroke-width="2.5"/>
  <text x="693" y="44" text-anchor="middle" font-size="18" font-weight="800" fill="#b85a2b">3. Read page 143</text>
  <text x="693" y="78" text-anchor="middle" font-size="16" fill="#333">Not cached yet → DB hit</text>
  <text x="693" y="108" text-anchor="middle" font-size="16" font-weight="700" fill="#1f6b40">#200001 appears here</text>
  <text x="693" y="144" text-anchor="middle" font-size="16" font-weight="700" fill="#b85a2b">…and gets cached now!</text>

  <line x1="820" y1="98" x2="844" y2="98" stroke="#b85a2b" stroke-width="3" marker-end="url(#mc1)"/>

  <rect x="848" y="12" width="254" height="172" rx="12" fill="#fdf0ee" stroke="#c0392b" stroke-width="2.5"/>
  <text x="975" y="44" text-anchor="middle" font-size="17" font-weight="800" fill="#a52a1d">4. Approve #200001</text>
  <text x="975" y="78" text-anchor="middle" font-size="16" fill="#333">DB drops from PENDING</text>
  <text x="975" y="108" text-anchor="middle" font-size="16" font-weight="700" fill="#c0392b">Page 143 still shows it!</text>
  <text x="975" y="144" text-anchor="middle" font-size="17" font-weight="800" fill="#c0392b">✗ Check #10 FAILS</text>
</svg>`;

/* SVG 5 (Slide 15): Định luật Little ở Hikari pool & Pool 2 vs Pool 100 trên 2 CPU. */
const svgPool = () => `<svg viewBox="0 0 1110 214" width="1110" height="214" font-family="Arial">
  <defs><marker id="mp1" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#336791"/></marker></defs>

  <rect x="6" y="6" width="542" height="202" rx="12" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <text x="277" y="34" text-anchor="middle" font-size="19" font-weight="800" fill="#245077">Q1 · Little’s Law at the Hikari Pool</text>

  <rect x="22" y="54" width="136" height="72" rx="10" fill="#fff7ef" stroke="#e08a1e" stroke-width="2"/>
  <text x="90" y="84" text-anchor="middle" font-size="16" font-weight="800" fill="#b85a2b">&gt; 50 req/s</text>
  <text x="90" y="108" text-anchor="middle" font-size="16" fill="#555">pending ↑</text>

  <line x1="160" y1="90" x2="188" y2="90" stroke="#336791" stroke-width="3" marker-end="url(#mp1)"/>

  <rect x="194" y="54" width="194" height="72" rx="10" fill="#fff" stroke="#336791" stroke-width="2.5"/>
  <text x="291" y="84" text-anchor="middle" font-size="16" font-weight="800" fill="#245077">Pool = 10 conns</text>
  <text x="291" y="108" text-anchor="middle" font-size="16" fill="#555">× 200 ms = 50 req/s</text>

  <line x1="390" y1="90" x2="418" y2="90" stroke="#336791" stroke-width="3" marker-end="url(#mp1)"/>

  <rect x="424" y="54" width="108" height="72" rx="10" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2"/>
  <text x="478" y="84" text-anchor="middle" font-size="16" font-weight="800" fill="#1f6b40">DB</text>
  <text x="478" y="108" text-anchor="middle" font-size="16" fill="#1f6b40">Healthy!</text>

  <text x="277" y="158" text-anchor="middle" font-size="16" font-weight="700" fill="#333">More users only add waiting time in the queue</text>
  <text x="277" y="186" text-anchor="middle" font-size="16" font-weight="700" fill="#a52a1d">Short connection-timeout → 503 + Retry-After</text>

  <rect x="562" y="6" width="542" height="202" rx="12" fill="#fff7ef" stroke="#e08a1e" stroke-width="2.5"/>
  <text x="833" y="34" text-anchor="middle" font-size="19" font-weight="800" fill="#b85a2b">Q2 · Pool 2 vs Pool 100 (measured on 2 CPUs)</text>

  <text x="582" y="82" font-size="17" font-weight="800" fill="#1f6b40">Pool 2</text>
  <rect x="676" y="60" width="18" height="30" rx="5" fill="#2f7d4f"/>
  <text x="706" y="82" font-size="16" font-weight="700" fill="#1f6b40">38 ms / query inside Postgres</text>

  <text x="582" y="126" font-size="17" font-weight="800" fill="#c0392b">Pool 100</text>
  <rect x="676" y="104" width="228" height="30" rx="5" fill="#c0392b"/>
  <text x="916" y="126" font-size="16" font-weight="800" fill="#c0392b">2,032 ms (53×!)</text>

  <text x="833" y="160" text-anchor="middle" font-size="16" font-weight="700" fill="#c0392b">Pool 100 gave slightly LOWER throughput</text>
  <text x="833" y="186" text-anchor="middle" font-size="16" fill="#404040">Size: (cores × 2) + disks  ·  n × pool &lt; max_connections</text>
</svg>`;

/* SVG 6 (Slide 17): Mô hình đóng giấu đứng hình 3 s (p99 62 ms) vs mô hình mở phơi bày thật (p99 2,973 ms). */
const svgOpenClosed = () => `<svg viewBox="0 0 1110 128" width="1110" height="128" font-family="Arial">
  <rect x="6" y="4" width="542" height="120" rx="12" fill="#fdf0ee" stroke="#c0392b" stroke-width="2.5"/>
  <text x="277" y="31" text-anchor="middle" font-size="17" font-weight="800" fill="#a52a1d">Closed model: VUs pause during a 3 s freeze</text>
  <rect x="24" y="50" width="12" height="28" rx="3" fill="#336791"/>
  <rect x="44" y="50" width="12" height="28" rx="3" fill="#336791"/>
  <rect x="64" y="50" width="12" height="28" rx="3" fill="#336791"/>
  <rect x="86" y="46" width="252" height="36" rx="6" fill="#c0392b"/>
  <text x="212" y="70" text-anchor="middle" font-size="16" font-weight="800" fill="#fff">3 s freeze · VUs wait</text>
  <rect x="348" y="50" width="12" height="28" rx="3" fill="#336791"/>
  <rect x="368" y="50" width="12" height="28" rx="3" fill="#336791"/>
  <rect x="392" y="46" width="140" height="36" rx="8" fill="#fff" stroke="#c0392b" stroke-width="2"/>
  <text x="462" y="70" text-anchor="middle" font-size="17" font-weight="800" fill="#c0392b">p99: 62 ms</text>
  <text x="277" y="109" text-anchor="middle" font-size="16" fill="#555">Slow server slows the test — stall disappears</text>

  <rect x="562" y="4" width="542" height="120" rx="12" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="833" y="31" text-anchor="middle" font-size="17" font-weight="800" fill="#1f6b40">Open model: fixed rate keeps arriving</text>
  <rect x="580" y="50" width="12" height="28" rx="3" fill="#2f7d4f"/>
  <rect x="600" y="50" width="12" height="28" rx="3" fill="#2f7d4f"/>
  <rect x="620" y="50" width="12" height="28" rx="3" fill="#2f7d4f"/>
  <rect x="642" y="46" width="264" height="36" rx="6" fill="#e08a1e"/>
  <text x="774" y="70" text-anchor="middle" font-size="16" font-weight="800" fill="#fff">3 s freeze · reqs pile up!</text>
  <rect x="918" y="46" width="170" height="36" rx="8" fill="#fff" stroke="#2f7d4f" stroke-width="2"/>
  <text x="1003" y="70" text-anchor="middle" font-size="17" font-weight="800" fill="#1f6b40">p99: 2,973 ms</text>
  <text x="833" y="109" text-anchor="middle" font-size="16" fill="#555">Arrivals queue behind the freeze — real user pain</text>
</svg>`;

/* SVG 7 (Slide 18): Đo cả ngăn xếp (Bare Spring vs LabFlow) & bẫy chặn event loop Node.js. */
const svgStack = () => `<svg viewBox="0 0 1110 172" width="1110" height="172" font-family="Arial">
  <rect x="6" y="6" width="542" height="160" rx="12" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <text x="277" y="34" text-anchor="middle" font-size="18" font-weight="800" fill="#245077">Measure the stack, not the language</text>
  <text x="24" y="76" font-size="16" font-weight="700" fill="#1f6b40">Bare Spring</text>
  <rect x="150" y="56" width="68" height="28" rx="5" fill="#2f7d4f"/>
  <text x="230" y="76" font-size="16" font-weight="700" fill="#1f6b40">1× baseline</text>
  <text x="24" y="118" font-size="16" font-weight="700" fill="#b85a2b">Full LabFlow</text>
  <rect x="150" y="98" width="306" height="28" rx="5" fill="#e08a1e"/>
  <text x="468" y="118" font-size="16" font-weight="800" fill="#b85a2b">4–5×</text>
  <text x="277" y="152" text-anchor="middle" font-size="16" fill="#555">Security, filters &amp; metrics cost more than the runtime</text>

  <rect x="562" y="6" width="542" height="160" rx="12" fill="#fdf0ee" stroke="#c0392b" stroke-width="2.5"/>
  <text x="833" y="34" text-anchor="middle" font-size="18" font-weight="800" fill="#a52a1d">Node.js weak spot: blocking the event loop</text>
  <text x="580" y="76" font-size="16" font-weight="700" fill="#1f6b40">Normal req</text>
  <rect x="704" y="56" width="18" height="28" rx="5" fill="#2f7d4f"/>
  <text x="734" y="76" font-size="16" font-weight="700" fill="#1f6b40">50 ms</text>
  <text x="580" y="118" font-size="16" font-weight="700" fill="#c0392b">Blocked loop</text>
  <rect x="704" y="98" width="256" height="28" rx="5" fill="#c0392b"/>
  <text x="970" y="118" font-size="16" font-weight="800" fill="#c0392b">8.3 s (166×)</text>
  <text x="833" y="152" text-anchor="middle" font-size="16" fill="#555">One CPU block stalls every concurrent request</text>
</svg>`;

export const slides = lamDeck({ chuong: 'Chapter 16 — Performance and load…', bai: '16.5' }, [
  /* 1 — Cover */
  {
    cover: true,
    t: 'Chapter 16 Lab &amp;<br>Interview Questions',
    sub: 'Optimise LabFlow’s “Pending approval” endpoint from 8.4 s to 52 ms —<br>prove it with before/after numbers, and defend every choice.',
  },

  /* 2 — Learning goals (icards + box) */
  {
    t: 'What you will build and prove',
    body: icards([
      [iconSvg('<circle cx="11" cy="11" r="7"/><path d="M21 21l-4.35-4.35"/><path d="M11 8v6M8 11h6"/>', '#c0392b'),
        'Diagnose before editing',
        'Use <b>pg_stat_statements</b> and <b>EXPLAIN</b> to expose a 42-SQL, 8.4 s endpoint on 200,000 rows.'],
      [iconSvg('<path d="M3 6h18M7 12h10M10 18h4"/>', '#336791'),
        'Remove wasted work',
        'Push filtering, sorting, paging, and counting into PostgreSQL; batch N+1 calls into <b>3 SQL</b>.'],
      [iconSvg('<path d="M12 20V10M18 20V4M6 20v-4"/>', '#2f7d4f'),
        'Prove under open load',
        'Pass all <b>10 automated checks</b>: p95 &lt; 200 ms at 30 req/s, 0% errors, readiness 20/20.'],
      [iconSvg('<path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/>', '#b85a2b'),
        'Defend in interviews',
        'Answer <b>5 real Chapter 16 questions</b> with measured numbers — pools, virtual threads, k6, Node.js.'],
    ], 2, { fs: 20 }) +
    box('No shortcuts allowed', 'Make the endpoint fast <b>without changing its answer</b>, without inflating the Hikari pool (max ≤ 20), and without adding a stale cache — checks #8, #9, and #10 catch both.', 'xanh'),
  },

  /* 3 — Everyday analogy first (custom SVG + scenario) */
  {
    t: 'Analogy: dumping the whole library for 20 cards',
    body: svgLibrary() +
    `<p style="font-size:22px;margin:0">Two weeks before semester, a teammate merges <b>Pending approval</b> (${c('GET /api/v1/bookings/pending')}) for lab managers: student name, slot, and weekly minutes (<b>BR-05</b>).</p>` +
    two(
      box('“Works on my machine”', 'With a few dozen dev-seed rows on a laptop, loading the entire table feels instant — and matches SQL row for row.', 'lam'),
      box('Campus scale: 2,000 students · 200,000 bookings', 'One request takes <b>8.4 seconds</b>. Thirty managers refreshing at once bring down <b>all of LabFlow</b>, health checks included.', 'do2')
    ),
  },

  /* 4 — The starting point (starter Java code) */
  {
    t: 'The starting point: ChoDuyetService (starter)',
    body: java(`@Service @Transactional(readOnly = true) class ChoDuyetService {
  BookingController.Trang<ChoDuyetView> choDuyet(String labCode, int page, int size) {
    LabInfo lab = catalog.timTheoMa(labCode).orElseThrow(/* 404 */);
    List<Booking> loc = bookings.findAll().stream() // loads ALL 200,000 bookings into RAM!
      .filter(b -> b.getLabId() == lab.id() && b.getStatus() == PENDING)
      .sorted(comparing(Booking::getStartAt).thenComparing(Booking::getId)).toList();
    List<ChoDuyetView> items = loc.stream().skip((long) page * size).limit(size).map(b -> {
      LocalDate thu2 = b.getStartAt().toLocalDate().with(previousOrSame(MONDAY));
      long phut = bookings.phutTrongTuan(b.getOwnerId(), thu2.atStartOfDay(), ...); // +20 SQL
      return new ChoDuyetView(b.getId(), danhBa.ten(b.getOwnerId()), ..., phut);    // +20 SQL
    }).toList();
    return new Trang<>(items, page, size, loc.size(), (int) Math.ceil(loc.size() / (double) size));
  }
}`, { sm: true, hl: [4, 9, 10] }) +
    two(
      box('Bug #1 — In-memory filtering', '<code class="i">findAll()</code> fetches 200,000 JPA entities into a 1 GB container just to keep <b>20</b> rows.', 'do2'),
      box('Bug #2 — Double N+1 inside map()', 'For each of the 20 rows, it fires <b>two</b> more SQL queries: weekly minutes + owner account.', 'do2')
    ),
  },

  /* 5 — Measured on campus data (real output + SVG waterfall) */
  {
    t: 'Measured on campus data: 42 SQL &amp; 8.4 seconds',
    body: term(`$ curl -s -o /dev/null -w "%{http_code} %{time_total}s\\n" … "/bookings/pending?lab=HW-04&page=3&size=20"
200 8.427453s
$ psql -c "select calls, left(query, 110) from pg_stat_statements order by calls desc"
20|select coalesce(sum(extract(epoch from b1_0.end_at-b1_0.start_at)/60),0) from bookings b1_0 where …
20|select a1_0.id,a1_0.email,a1_0.full_name,a1_0.password_hash,a1_0.role from accounts a1_0 where a1_0.id=$1
 1|select b1_0.id,b1_0.end_at,b1_0.idempotency_key,b1_0.lab_id,b1_0.owner_id,b1_0.purpose,… from bookings
 1|select l1_0.id,l1_0.building,l1_0.capacity,l1_0.code,l1_0.name,… from labs l1_0 where l1_0.code=$1
 1|BEGIN READ ONLY`, { sm: true, hl: [2, 4, 5], title: 'real measurement · 200,000 bookings' }) +
    svgWaterfall(),
  },

  /* 6 — The 10 grader checks */
  {
    t: 'The 10 grader checks: turning “fast” into a contract',
    body: bang(
      ['Area', 'Checks', 'Pass criterion'],
      [
        ['Correctness', '<b>#1</b> Access · <b>#2</b> Page 0<br><b>#3</b> Deep page 7', 'MANAGER 200, student 403, unknown lab 404; AI-03 (20) &amp; NET-02 (50) match ref SQL + slot format + <code class="i">totalItems</code>'],
        ['Safety', '<b>#4</b> Bounded page size', '<code class="i">size=1000</code> ⇒ <b>400</b> (ProblemDetail, Ch. 5); <code class="i">size=100</code> ⇒ <b>200</b>'],
        ['Speed &amp; Pool', '<b>#5</b> SQL · <b>#6</b> Open load<br><b>#7</b> Health · <b>#8</b> Pool', '≤ 5 SQL/req (over 20 req); 30 req/s × 20 s ⇒ <b>p95 &lt; 200 ms</b>, 0% err, 0 dropped, readiness 20/20 on :8081; Hikari max <b>≤ 20</b>'],
        ['Freshness', '<b>#9</b> Book · <b>#10</b> Approve', 'New PENDING booking ⇒ <code class="i">totalItems +1</code> &amp; visible immediately; approve ⇒ disappears immediately'],
      ],
      { crit: true, co: 19 }
    ) +
    two(
      box('Why check #8 (pool ≤ 20)?', 'Pool size belongs to PostgreSQL (Lesson 16.1). Inflating Hikari to 100 is not an optimisation.', 'lam'),
      box('Why checks #9 &amp; #10?', 'Planted on purpose — immediate freshness is the exact thing a careless cache breaks.', 'do2')
    ),
  },

  /* 7 — Open-model load test & containerised grader */
  {
    t: 'Open-model load test &amp; containerised grader',
    body: svgGrader() +
    two(
      js(`// cho-duyet.js — open model (constant-arrival-rate)
export const options = {
  discardResponseBodies: true,
  scenarios: { s: { executor: 'constant-arrival-rate',
    rate: +(__ENV.RATE || 30), timeUnit: '1s', duration: '20s',
    preAllocatedVUs: 50, maxVUs: 300 } },
};`, { sm: true, hl: [4, 5] }),
      box('Why an open model?', '<b>30 arrivals/s</b> keep coming no matter how slow the server is, so a slow app cannot hide behind slow clients. The summary prints 6 numbers: <i>reqs, % failed, p50, p95, max, dropped</i>.', 'lam'),
      'r64'
    ),
  },

  /* 8 — Three runs compared */
  {
    t: 'Three runs: Starter vs Solution vs Cache trap',
    body: svgRuns() +
    bang(
      ['Version', 'Score', 'SQL (20 req)', 'p50 / p95 / max', 'Errors &amp; Readiness', 'Fresh (#9, #10)'],
      [
        ['Starter', '<span class="do">3/10</span>', '7,032 (42 clean)', '0 / 10,001 / 10,002 ms', '<span class="do">100% · 6/20 fail</span>', '<span class="do">App dead (?)</span>'],
        ['Solution', '<span class="xanh">10/10</span>', '61 (3 / req)', '24 / 52 / 158 ms', '<span class="xanh">0% · 20/20 OK</span>', '<span class="xanh">8333 → 8334 → 8333</span>'],
        ['Cache trap', '<span style="color:#b85a2b;font-weight:700">8/10</span>', '61 (3 / req)', '9 / 39 / 310 ms', '<span class="xanh">0% · 20/20 OK</span>', '<span class="do">Stuck at 8333</span>'],
      ],
      { crit: true, co: 18 }
    ) +
    cap('Measured under background video-render load (solution p95 ranged 36–52 ms across runs) — compare versions, not isolated numbers.'),
  },

  /* 9 — Cache trap (vsd + SVG timeline) */
  {
    t: 'Trap: @Cacheable makes it faster — and wrong',
    body: vsd(
      java(`@Cacheable(cacheNames = "cho-duyet",
  key = "#labCode + ':' + #page + ':' + #size")`, { sm: true }) +
      `<p style="font-size:19px;margin:8px 0 0">p50 drops 24 → <b>9 ms</b>, but Redis holds pages for <b>10 min</b> with no invalidation. Managers try to approve slots that are already approved.</p>`,
      `<p style="font-size:19px;margin:0">Fix the SQL &amp; indexes instead of hiding work behind Redis:</p>
      <ul style="font-size:19px;margin:6px 0 0">
        <li><b>p95 52 ms</b> — already 4× below the 200 ms target</li>
        <li>Every book &amp; approve reflects <b>immediately</b></li>
        <li><b>Lesson 13.3:</b> a cache without invalidation is a bug with good latency</li>
      </ul>`,
      '✗ Cache trap (8/10)',
      '✓ Official solution (10/10)'
    ) + svgCacheBug(),
  },

  /* 10 — 4-step optimisation plan (flow SVG + steps) */
  {
    t: 'The 4-step optimisation plan: remove work first',
    body: flow([
      { t: '1. Indexes', s: 'partial + covering', mau: '#336791' },
      { t: '2. SQL paging', s: 'count(*) over ()', mau: '#e08a1e' },
      { t: '3. Batch names', s: 'DanhBa id in (…)', mau: '#2f7d4f' },
      { t: '4. Batch + cap', s: '1 SQL · @Max(100)', mau: '#b85a2b' },
    ], { h: 136, fs: 21 }) +
    steps([
      '<b>Measure first:</b> sort <code class="i">pg_stat_statements</code> by <code class="i">calls</code> and <code class="i">total_exec_time</code>, then check <code class="i">EXPLAIN (ANALYZE, BUFFERS)</code>.',
      '<b>Push work to PostgreSQL:</b> filtering, sorting, paging, and counting belong in SQL — never Java streams over 200,000 rows.',
      '<b>Keep module boundaries clean:</b> add a batch method to <code class="i">identity</code>’s public API (<code class="i">DanhBa</code>); never query <code class="i">accounts</code> from <code class="i">booking</code> (Ch. 18).',
      '<b>One change at a time:</b> record every before/after measurement in your PR report as you go.',
    ]),
  },

  /* 11 — Fix 1 & 2: SQL indexes + batch DanhBa */
  {
    t: 'Fix 1 &amp; 2: Targeted indexes + batch DanhBa API',
    body: sql(`-- 1. Partial index matching WHERE lab_id = ? AND status = 'PENDING' ORDER BY start_at, id
create index bookings_cho_duyet
  on bookings (lab_id, start_at, id) where status = 'PENDING';
-- 2. Partial covering index for weekly minutes (index-only scan)
create index bookings_owner_hieu_luc
  on bookings (owner_id, start_at) include (end_at) where status in ('PENDING', 'CONFIRMED');`, { sm: true, hl: [3, 6] }) +
    java(`// Public API of identity module (DanhBa) — booking still never reads accounts directly
public Map<Long, String> ten(Collection<Long> accountIds) {
    Map<Long, String> m = new HashMap<>();
    if (accountIds.isEmpty()) return m;
    for (Account a : accounts.findAllById(accountIds)) m.put(a.getId(), a.getFullName());
    return m; // 1 SQL: where id in (…)
}`, { sm: true, hl: [5] }) +
    two(
      box('Why partial + INCLUDE?', '<code class="i">WHERE status = \'PENDING\'</code> keeps index 1 tiny. <code class="i">INCLUDE (end_at)</code> lets Postgres sum minutes without reading table heap pages.', 'lam'),
      box('N+1 → 1 query per page', 'Collect distinct owner IDs on the page and fetch all names in one <code class="i">where id in (…)</code> call.', 'xanh')
    ),
  },

  /* 12 — Fix 3: ChoDuyetService (3 SQL statements) */
  {
    t: 'Fix 3: ChoDuyetService — always 3 SQL statements',
    body: java(`// (1) Page + totalItems in ONE query (fallback count only when page is past the end)
List<Dong> trang = db.sql("""
    select id, owner_id, start_at, end_at, purpose, count(*) over () as tong from bookings
    where lab_id = :lab and status = 'PENDING' order by start_at, id limit :size offset :off""")
  .param("lab", lab.id()).param("size", size).param("off", (long) page * size).query(Dong.class).list();
long tong = trang.isEmpty() ? demRieng(lab.id()) : trang.getFirst().tong();
// (2) All owner names for this page in ONE query
Map<Long, String> ten = danhBa.ten(owners);
// (3) Weekly minutes over [firstMonday, lastMonday + 1 week), summed per (owner, Monday) in Java
db.sql("""
    select owner_id, start_at, end_at from bookings where owner_id in (:owners)
    and status in ('PENDING', 'CONFIRMED') and start_at >= :tu and start_at < :den""")
  .param("owners", owners).param("tu", tu).param("den", den).query(PhutTuan.class).list(); // merge()`, { sm: true, hl: [3, 8, 11] }) +
    two(
      box('Why 61 SQL over 20 requests?', '3 SQL × 20 requests = <b>60</b>, plus <b>1</b> cold lookup of lab HW-04 before Redis (Ch. 13) caches it.', 'lam'),
      box('Edge case: page past end', 'When <code class="i">trang</code> is empty, <code class="i">count(*) over ()</code> returns 0 rows — <code class="i">demRieng()</code> still returns the exact total.', 'xanh')
    ),
  },

  /* 13 — Fix 4 & Hacker corner (OWASP API4:2023) */
  {
    t: 'Fix 4 &amp; Hacker corner: OWASP API4:2023',
    body: two(
      cot(
        java(`@GetMapping("/pending")
Trang<ChoDuyetView> pending(
  @RequestParam String lab,
  @RequestParam(defaultValue = "0")
  @Min(0) int page,
  @RequestParam(defaultValue = "20")
  @Min(1) @Max(100) int size)`, { sm: true, hl: [7] }),
        box('Deliberately NOT changed', 'Pool stays <b>10</b> · No <code class="i">@Cacheable</code> · No virtual threads (DB now takes a few ms — nothing left to wait for).', 'xanh')
      ),
      cot(
        box('🕵️ Hacker corner — API4:2023 Unrestricted Resource Consumption', 'Without a cap, any MANAGER (or stolen token) sends <code class="i">size=1000000</code> and triggers a self-inflicted DoS. Spring MVC turns <code class="i">@Max(100)</code> into <code class="i">HandlerMethodValidationException</code> → <b>400 ProblemDetail</b> (Ch. 5).', 'do2'),
        `<p style="font-size:19px;margin:0;color:#555">Asked for an <b>“export all”</b> button later? Build it as a <b>background job</b> (Ch. 14), never a giant page.</p>`
      )
    ) +
    icards([
      [iconSvg('<rect x="3" y="4" width="18" height="16" rx="2"/><path d="M7 8h10M7 12h6"/>', '#c0392b', 34), 'Page size', 'Cap server-side (max 100); 400 above it.'],
      [iconSvg('<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="17 8 12 3 7 8"/><line x1="12" y1="3" x2="12" y2="15"/>', '#e08a1e', 34), 'Upload size', 'Enforce byte limit before buffering.'],
      [iconSvg('<circle cx="9" cy="7" r="3"/><circle cx="17" cy="7" r="3"/><path d="M3 20v-1a4 4 0 0 1 4-4h4a4 4 0 0 1 4 4v1"/>', '#336791', 34), 'Batch IDs', 'Bound list length inside IN (…).'],
      [iconSvg('<circle cx="12" cy="12" r="9"/><polyline points="12 7 12 12 15 15"/>', '#2f7d4f', 34), 'Timeouts', 'Put a strict timeout under every cap.'],
    ], 4, { fs: 17 }),
  },

  /* 14 — Before/After PR report */
  {
    t: 'The Before/After PR report: proof, not “feels faster”',
    body: bang(
      ['Metric', 'Before (starter)', 'After (solution)'],
      [
        ['Environment', 'App 2 CPU / 1 GB · PG 16 (2 CPU) · k6 own container', '2,000 students · 200,000 bookings · background load'],
        ['1 req (cold stats)', '<span class="do">42 statements · 8.4 s</span>', '<span class="xanh">3 statements</span>'],
        ['30 req/s × 20 s', '<span class="do">p95 10,001 ms (timeout) · 100% errors</span>', '<span class="xanh">p50 24 ms · p95 52 ms · 0% errors</span>'],
        ['Readiness (:8081)', '<span class="do">6/20 not 200</span>', '<span class="xanh">20/20 OK</span>'],
        ['Hikari pool max', '10', '10 (unchanged)'],
        ['What changed', '<span style="color:#666">findAll() + double N+1 + no size cap</span>', 'SQL paging + count, partial indexes, batch names &amp; minutes, size cap'],
      ],
      { crit: true, co: 19 }
    ) +
    box('What a tech lead expects in your PR', 'Include the <b>environment</b>, <b>load model</b>, <b>percentiles + error rate</b>, and <b>what changed</b>. “Feels faster” never goes in a pull request.', 'lam'),
  },

  /* 15 — Interview Q1 & Q2: Connection pools & Little's Law */
  {
    t: 'Interview Q1 &amp; Q2: Connection pools &amp; Little’s Law',
    body: svgPool() +
    two(
      box('Q1: API slow under load, DB healthy — check first?', 'Check <code class="i">hikaricp_connections_pending</code> and acquire time. Hunt connections held without work (<code class="i">idle in transaction</code>, <b>Open Session in View</b>). Set short <code class="i">connection-timeout</code> → <b>503 + Retry-After</b>.', 'lam'),
      box('Q2: How big should the pool be? Why not 100?', 'Sized for the <b>database</b>, not the users: roughly <b>(cores × 2) + disks</b>. Pool 100 thrashed 2 DB CPUs (2,032 ms vs 38 ms/query). Keep <code class="i">instances × pool &lt; max_connections</code>.', 'xanh')
    ),
  },

  /* 16 — Interview Q3: Virtual threads */
  {
    t: 'Interview Q3: Virtual threads — help vs pitfalls',
    body: bang(
      ['Workload', 'Virtual threads?', 'Measured evidence (Ch. 16)', 'Why'],
      [
        ['I/O waiting (&gt; 200 req)', '<span class="xanh">✓ Helps a lot</span>', '<b>659 → 2,658 req/s</b> (1 property)', 'Outgrows ~200 Tomcat platform threads'],
        ['DB pool = 10', '<span class="do">✗ No help</span>', '<b>52% HTTP 503</b>', 'Virtual threads do not add DB connections'],
        ['CPU work (BCrypt)', '<span class="do">✗ No help</span>', 'Throughput unchanged, worse tail', 'Virtual threads do not add CPU cores'],
        ['Java 21 synchronized', '<span class="do">✗ Hurts badly</span>', 'Drops to <b>6.6 req/s</b>', 'Blocking inside synchronized pins carrier (fixed Java 24+)'],
      ],
      { crit: true, co: 19 }
    ) +
    two(
      box('One-line interview answer', 'Virtual threads scale <b>waiting on I/O</b> beyond ~200 platform threads — they never multiply DB connections or CPU cores.', 'xanh'),
      box('Java 21 pinning warning', 'Never block on I/O inside <code class="i">synchronized</code> on Java 21 (use <code class="i">ReentrantLock</code>) — or run on <b>Java 24+</b>.', 'do2')
    ),
  },

  /* 17 — Interview Q4: Honest load testing */
  {
    t: 'Interview Q4: How do you load-test honestly?',
    body: svgOpenClosed() +
    vsd(
      `<p style="font-size:20px;margin:0">Virtual users wait for each reply before sending the next request.</p>
      <p style="font-size:21px;margin:8px 0 0">A <b>3-second freeze</b> showed up as <b class="do">p99 62 ms</b> — the slow server slowed the test down with it!</p>`,
      `<p style="font-size:20px;margin:0">Fixed arrival rate (<code class="i">constant-arrival-rate</code>) no matter how slow the server gets.</p>
      <p style="font-size:21px;margin:8px 0 0">The same <b>3-second freeze</b> showed <b class="xanh">p99 2,973 ms</b> — the truth real users feel.</p>`,
      '✗ Closed model (hides stalls)',
      '✓ Open model (exposes reality)'
    ) +
    icards([
      [iconSvg('<path d="M12 2v4M12 18v4M4.93 4.93l2.83 2.83M16.24 16.24l2.83 2.83M2 12h4M18 12h4"/>', '#336791'),
        'Realistic setup',
        '<b>Warm-up</b> first, production-sized data (200k rows), and run the load generator on its <b>own CPUs</b>.'],
      [iconSvg('<polyline points="22 12 18 12 15 21 9 3 6 12 2 12"/>', '#2f7d4f'),
        'Honest metrics',
        'Measure <b>p95 / p99</b> and error rate, fail CI on thresholds, and change <b>one thing</b> at a time.'],
      [iconSvg('<circle cx="11" cy="11" r="7"/><path d="M21 21l-4.35-4.35"/>', '#b85a2b'),
        'Profile, don’t guess',
        'Pinpoint the real bottleneck with <code class="i">pg_stat_statements</code> + <code class="i">EXPLAIN</code> and <b>JFR</b>.'],
    ], 3, { fs: 18 }),
  },

  /* 18 — Interview Q5: Spring Boot vs Node.js */
  {
    t: 'Interview Q5: Spring Boot vs Node.js — who wins?',
    body: bang(
      ['Road / Workload', 'Measured result', 'Takeaway'],
      [
        ['Pure I/O waiting', '<b>Node.js</b> won', 'Event loop handles idle waits with minimal overhead'],
        ['Database query', '<b>Bare Spring</b> &gt; 1 Node (<b>2 Node tied</b>)', 'One Node process uses 1 core; 2 processes match Spring'],
        ['CPU work', 'Depends on native code', 'C/C++ bindings vs JVM JIT — benchmark the exact task'],
        ['Event-loop block', '<span class="do">Node’s weak spot</span>', 'A 50 ms request stretched to <b>8.3 s</b> when the loop blocked'],
      ],
      { crit: true, co: 18 }
    ) + svgStack(),
  },

  /* 19 — Check yourself */
  {
    t: 'Check yourself',
    to: true,
    giua: true,
    body: `<ol>
      <li>Why did the starter pass checks #1–#3, fail readiness (6/20), and return <code class="i">?</code> on checks #8–#10?</li>
      <li>Why did adding <code class="i">@Cacheable</code> cut p50 from 24 ms to 9 ms yet drop the grade from 10/10 to 8/10?</li>
      <li>On a 2-CPU Postgres server, why did pool 100 run <b>53× slower</b> per query (2,032 ms) than pool 2 (38 ms)?</li>
    </ol>` +
    box('Answers', '1) <code class="i">findAll()</code> pulled 200k entities per request into a 1 GB container under 30 req/s, exhausting RAM/CPU and killing even <code class="i">:8081</code> readiness. 2) Caching without invalidation froze <code class="i">totalItems</code> on page 0 and kept an approved booking on page 143. 3) 100 concurrent queries thrashed 2 DB cores in context switches and contention — pool size belongs to the DB.', 'xanh'),
  },

  /* 20 — Summary & where to go deeper */
  {
    t: 'Summary &amp; where to go deeper',
    body: `<ul style="font-size:21px">
      <li><b>Ten checks</b> turn “make it faster” into a contract: same data, bounded <code class="i">size</code>, ≤ 5 SQL, open-load p95 &lt; 200 ms, readiness 20/20, pool ≤ 20, instant freshness.</li>
      <li><b>Starter 3/10</b> (8.4 s, 42 SQL) → <b>Solution 10/10</b> (52 ms, 3 SQL, pool 10) vs <b>Cache trap 8/10</b> (faster and wrong).</li>
      <li><b>Chapter 16 in one line:</b> measure under realistic load, find the bottleneck with tools, remove work before adding resources — and prove it with before/after numbers.</li>
    </ul>` +
    bang(
      ['Course on cuongthai.com', 'Where it takes Chapter 16 deeper'],
      [
        ['PostgreSQL', 'Partial &amp; covering indexes, <code class="i">EXPLAIN</code>, <code class="i">pg_stat_statements</code>, <code class="i">max_connections</code>'],
        ['Performance &amp; load testing', 'k6 in depth: scenarios, thresholds in CI, soak and spike tests'],
        ['Observability &amp; monitoring', 'Dashboards and alerts for Hikari pool and latency metrics'],
        ['Redis', 'Caching with an invalidation plan — what the trap version lacked'],
        ['Node.js', 'Event loop and worker threads behind the Lesson 16.4 comparison'],
      ],
      { crit: true, co: 17, cap: 'Where to go deeper' }
    ),
  },
]);
