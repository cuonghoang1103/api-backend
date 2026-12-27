/**
 * rds-01-5 — Redis · Chapter 1 · Lesson 1.5 "Clients, pools and timeouts" (slide EN, kiểu FU).
 * Nguồn: ngu-canh/bai-web.html (Chapter 1 · Lesson 1.5 — Clients, pools and timeouts).
 * Mọi đoạn mã và output redis-cli đều lấy trực tiếp từ bài web nguồn (output chạy thật).
 */
import {
  lamDeck, js, runRedis, bang, two, cot, box, steps, cards, icards, iconSvg, hub, layers, flow, kw, vsd,
} from './_rds-chung.mjs';

export const deck = {
  key: 'rds-01-5',
  code: 'RDS 1.5',
  title: 'Clients, pools and timeouts',
  sub: 'One shared connection · hostage commands · two-way timeouts · fail-fast cache',
};

/* SVG 1: So sánh ẩn dụ đời thường — SQL (bàn ngồi ăn) vs Redis (quầy phát nhanh). */
const expressVsSitdown = () => `<svg viewBox="0 0 1110 262" width="1110" height="262" font-family="Arial">
  <defs><marker id="m-s3" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#2f7d4f"/></marker></defs>
  <rect x="8" y="6" width="516" height="250" rx="14" fill="#eef4fa" stroke="#336791" stroke-width="3"/>
  <text x="266" y="40" text-anchor="middle" font-size="22" font-weight="800" fill="#245077">SQL = Sit-down restaurant</text>
  <g font-family="Arial">
    <rect x="30" y="62" width="144" height="82" rx="10" fill="#fff" stroke="#336791" stroke-width="2"/>
    <text x="102" y="96" text-anchor="middle" font-size="18" font-weight="700" fill="#245077">Table 1</text>
    <text x="102" y="124" text-anchor="middle" font-size="16" fill="#555">50ms query</text>
    <rect x="194" y="62" width="144" height="82" rx="10" fill="#fff" stroke="#336791" stroke-width="2"/>
    <text x="266" y="96" text-anchor="middle" font-size="18" font-weight="700" fill="#245077">Table 2</text>
    <text x="266" y="124" text-anchor="middle" font-size="16" fill="#555">50ms query</text>
    <rect x="358" y="62" width="144" height="82" rx="10" fill="#fff" stroke="#336791" stroke-width="2"/>
    <text x="430" y="96" text-anchor="middle" font-size="18" font-weight="700" fill="#245077">Table 3</text>
    <text x="430" y="124" text-anchor="middle" font-size="16" fill="#555">50ms query</text>
  </g>
  <text x="266" y="186" text-anchor="middle" font-size="18" fill="#444">Each query holds a connection for tens of ms</text>
  <text x="266" y="222" text-anchor="middle" font-size="19" font-weight="800" fill="#245077">→ You MUST keep a pool of tables</text>

  <circle cx="555" cy="131" r="24" fill="#e08a1e"/>
  <text x="555" y="138" text-anchor="middle" font-size="18" font-weight="800" fill="#fff">VS</text>

  <rect x="586" y="6" width="516" height="250" rx="14" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="3"/>
  <text x="844" y="40" text-anchor="middle" font-size="22" font-weight="800" fill="#1f6b40">Redis = Express ticket counter</text>
  <g font-family="Menlo,monospace" font-size="16" font-weight="700">
    <rect x="610" y="60" width="132" height="28" rx="6" fill="#fff" stroke="#2f7d4f" stroke-width="2"/>
    <text x="676" y="80" text-anchor="middle" fill="#1f6b40">GET u:1</text>
    <rect x="610" y="94" width="132" height="28" rx="6" fill="#fff" stroke="#2f7d4f" stroke-width="2"/>
    <text x="676" y="114" text-anchor="middle" fill="#1f6b40">GET u:2</text>
    <rect x="610" y="128" width="132" height="28" rx="6" fill="#fff" stroke="#2f7d4f" stroke-width="2"/>
    <text x="676" y="148" text-anchor="middle" fill="#1f6b40">INCR hits</text>
  </g>
  <line x1="748" y1="108" x2="818" y2="108" stroke="#2f7d4f" stroke-width="3.5" marker-end="url(#m-s3)"/>
  <text x="783" y="96" text-anchor="middle" font-size="16" font-weight="700" fill="#1f6b40">µs</text>
  <rect x="826" y="62" width="252" height="92" rx="12" fill="#fff" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="952" y="102" text-anchor="middle" font-size="20" font-weight="800" fill="#1f6b40">1 shared window</text>
  <text x="952" y="132" text-anchor="middle" font-size="16" fill="#555">pipelined in order</text>
  <text x="844" y="188" text-anchor="middle" font-size="18" fill="#444">Commands finish in microseconds, back-to-back</text>
  <text x="844" y="222" text-anchor="middle" font-size="19" font-weight="800" fill="#1f6b40">→ One shared socket is usually enough</text>
</svg>`;

/* SVG 2: Tự động đóng pipeline trên một socket TCP duy nhất. */
const pipelineSvg = () => `<svg viewBox="0 0 1110 172" width="1110" height="172" font-family="Arial">
  <defs>
    <marker id="m-s4a" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#b85a2b"/></marker>
    <marker id="m-s4b" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#2f7d4f"/></marker>
  </defs>
  <rect x="8" y="14" width="224" height="144" rx="12" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <text x="120" y="54" text-anchor="middle" font-size="20" font-weight="800" fill="#245077">App process</text>
  <text x="120" y="88" text-anchor="middle" font-size="17" fill="#444">Req A · Req B · Req C</text>
  <text x="120" y="122" text-anchor="middle" font-size="16" fill="#666">concurrent async calls</text>

  <rect x="260" y="10" width="590" height="152" rx="12" fill="#fff7ef" stroke="#e08a1e" stroke-width="2.5" stroke-dasharray="8 5"/>
  <text x="555" y="38" text-anchor="middle" font-size="18" font-weight="800" fill="#9a4a12">ONE shared TCP socket — commands pipelined in flight</text>

  <g font-family="Menlo,monospace" font-size="16" font-weight="700">
    <rect x="284" y="56" width="118" height="32" rx="7" fill="#fff" stroke="#b85a2b" stroke-width="2"/>
    <text x="343" y="78" text-anchor="middle" fill="#9a4a12">GET k3</text>
    <rect x="416" y="56" width="118" height="32" rx="7" fill="#fff" stroke="#b85a2b" stroke-width="2"/>
    <text x="475" y="78" text-anchor="middle" fill="#9a4a12">GET k2</text>
    <rect x="548" y="56" width="118" height="32" rx="7" fill="#fff" stroke="#b85a2b" stroke-width="2"/>
    <text x="607" y="78" text-anchor="middle" fill="#9a4a12">GET k1</text>
  </g>
  <line x1="678" y1="72" x2="834" y2="72" stroke="#b85a2b" stroke-width="3.5" marker-end="url(#m-s4a)"/>

  <line x1="428" y1="126" x2="274" y2="126" stroke="#2f7d4f" stroke-width="3.5" marker-end="url(#m-s4b)"/>
  <g font-family="Menlo,monospace" font-size="16" font-weight="700">
    <rect x="444" y="110" width="118" height="32" rx="7" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2"/>
    <text x="503" y="132" text-anchor="middle" fill="#1f6b40">reply 1</text>
    <rect x="576" y="110" width="118" height="32" rx="7" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2"/>
    <text x="635" y="132" text-anchor="middle" fill="#1f6b40">reply 2</text>
    <rect x="708" y="110" width="118" height="32" rx="7" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2"/>
    <text x="767" y="132" text-anchor="middle" fill="#1f6b40">reply 3</text>
  </g>

  <rect x="878" y="14" width="224" height="144" rx="12" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="990" y="58" text-anchor="middle" font-size="21" font-weight="800" fill="#1f6b40">Redis server</text>
  <text x="990" y="92" text-anchor="middle" font-size="17" fill="#444">executes in µs</text>
  <text x="990" y="122" text-anchor="middle" font-size="16" fill="#666">replies matched FIFO</text>
</svg>`;

/* SVG 2b: So sánh số socket mở ra ở 50 instance API so với trần maxclients = 10,000. */
const poolScaleSvg = () => `<svg viewBox="0 0 1110 136" width="1110" height="136" font-family="Arial">
  <rect x="8" y="4" width="1094" height="128" rx="12" fill="#fffaf5" stroke="#e3c9ae" stroke-width="2"/>
  <text x="24" y="26" font-size="17" font-weight="800" fill="#245077">Sockets opened by 50 API instances (default ceiling: maxclients = 10,000)</text>
  <text x="900" y="26" text-anchor="middle" font-size="16" font-weight="800" fill="#a52a1d">10,000 cap</text>
  <line x1="900" y1="34" x2="900" y2="126" stroke="#c0392b" stroke-width="2" stroke-dasharray="5 4"/>

  <text x="24" y="55" font-size="16" font-weight="700" fill="#1f6b40">One shared client</text>
  <rect x="214" y="39" width="686" height="21" rx="5" fill="#efeae3"/>
  <rect x="214" y="39" width="12" height="21" rx="5" fill="#2f7d4f"/>
  <text x="238" y="55" font-size="16" font-weight="700" fill="#1f6b40">50 sockets (0.5% of cap)</text>

  <text x="24" y="85" font-size="16" font-weight="700" fill="#9a4a12">Pool of 50 / app</text>
  <rect x="214" y="69" width="686" height="21" rx="5" fill="#efeae3"/>
  <rect x="214" y="69" width="172" height="21" rx="5" fill="#e08a1e"/>
  <text x="398" y="85" font-size="16" font-weight="700" fill="#9a4a12">2,500 sockets (25% + server buffers)</text>

  <text x="24" y="115" font-size="16" font-weight="700" fill="#a52a1d">One per request</text>
  <rect x="214" y="99" width="712" height="21" rx="5" fill="#c0392b"/>
  <text x="557" y="115" text-anchor="middle" font-size="16" font-weight="700" fill="#fff">TCP + AUTH + SELECT per call — spikes past cap</text>
  <text x="938" y="115" font-size="16" font-weight="800" fill="#a52a1d">✗ maxclients</text>
</svg>`;

/* SVG 3: Lỗi phổ biến nhất — dùng chung client với SUBSCRIBE vs tách bằng duplicate(). */
const hostageSvg = () => `<svg viewBox="0 0 1110 226" width="1110" height="226" font-family="Arial">
  <defs>
    <marker id="m-s8r" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#c0392b"/></marker>
    <marker id="m-s8g" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#2f7d4f"/></marker>
    <marker id="m-s8b" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#336791"/></marker>
  </defs>
  <rect x="8" y="6" width="536" height="214" rx="14" fill="#fdf0ee" stroke="#c0392b" stroke-width="3"/>
  <text x="276" y="38" text-anchor="middle" font-size="20" font-weight="800" fill="#a52a1d">✗ Shared client on RESP2 (BROKEN)</text>
  <rect x="26" y="58" width="112" height="142" rx="10" fill="#fff" stroke="#c0392b" stroke-width="2"/>
  <text x="82" y="120" text-anchor="middle" font-size="20" font-weight="800" fill="#a52a1d">App</text>
  <text x="82" y="148" text-anchor="middle" font-size="16" fill="#555">1 socket</text>
  <line x1="138" y1="92" x2="174" y2="92" stroke="#c0392b" stroke-width="3" marker-end="url(#m-s8r)"/>
  <rect x="180" y="60" width="344" height="58" rx="10" fill="#fde2e0" stroke="#c0392b" stroke-width="2.5"/>
  <text x="352" y="86" text-anchor="middle" font-size="18" font-weight="800" fill="#a52a1d" font-family="Menlo,monospace">sub=1 · SUBSCRIBE mode</text>
  <text x="352" y="108" text-anchor="middle" font-size="16" fill="#7a2018">locked to pub/sub commands only</text>
  <line x1="138" y1="164" x2="174" y2="164" stroke="#c0392b" stroke-width="3" stroke-dasharray="5 4" marker-end="url(#m-s8r)"/>
  <rect x="180" y="132" width="344" height="68" rx="10" fill="#fff" stroke="#c0392b" stroke-width="2" stroke-dasharray="6 4"/>
  <text x="352" y="160" text-anchor="middle" font-size="17" font-weight="700" fill="#c0392b" font-family="Menlo,monospace">GET user:1042</text>
  <text x="352" y="186" text-anchor="middle" font-size="16" font-weight="700" fill="#a52a1d">✗ ERR Can't execute 'get'…</text>

  <rect x="566" y="6" width="536" height="214" rx="14" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="3"/>
  <text x="834" y="38" text-anchor="middle" font-size="20" font-weight="800" fill="#1f6b40">✓ Two clients via duplicate() (SAFE)</text>
  <rect x="584" y="58" width="112" height="142" rx="10" fill="#fff" stroke="#2f7d4f" stroke-width="2"/>
  <text x="640" y="120" text-anchor="middle" font-size="20" font-weight="800" fill="#1f6b40">App</text>
  <text x="640" y="148" text-anchor="middle" font-size="16" fill="#555">2 sockets</text>
  <line x1="696" y1="92" x2="732" y2="92" stroke="#2f7d4f" stroke-width="3" marker-end="url(#m-s8g)"/>
  <rect x="738" y="60" width="344" height="60" rx="10" fill="#fff" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="910" y="88" text-anchor="middle" font-size="18" font-weight="800" fill="#1f6b40" font-family="Menlo,monospace">redis → GET user:1042 ✓</text>
  <text x="910" y="110" text-anchor="middle" font-size="16" fill="#555">normal commands stay fast</text>
  <line x1="696" y1="164" x2="732" y2="164" stroke="#336791" stroke-width="3" marker-end="url(#m-s8b)"/>
  <rect x="738" y="134" width="344" height="64" rx="10" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <text x="910" y="162" text-anchor="middle" font-size="18" font-weight="800" fill="#245077" font-family="Menlo,monospace">sub → SUBSCRIBE … ✓</text>
  <text x="910" y="186" text-anchor="middle" font-size="16" fill="#555">dedicated socket via duplicate()</text>
</svg>`;

/* SVG 4: Hai bẫy timeout — timeout không huỷ lệnh & BLPOP timeout phải nhỏ hơn socket timeout. */
const timeoutTrapsSvg = () => `<svg viewBox="0 0 1110 272" width="1110" height="272" font-family="Arial">
  <rect x="8" y="6" width="536" height="260" rx="14" fill="#fff7ef" stroke="#e08a1e" stroke-width="3"/>
  <text x="276" y="38" text-anchor="middle" font-size="20" font-weight="800" fill="#9a4a12">1. Command timeout is NOT a cancel</text>
  <text x="24" y="106" font-size="17" font-weight="700" fill="#404040">Client</text>
  <rect x="96" y="84" width="146" height="32" rx="6" fill="#e08a1e"/>
  <text x="169" y="106" text-anchor="middle" font-size="16" font-weight="700" fill="#fff">wait 100ms</text>
  <line x1="242" y1="68" x2="242" y2="128" stroke="#c0392b" stroke-width="3.5"/>
  <text x="242" y="64" text-anchor="middle" font-size="16" font-weight="800" fill="#c0392b">gives up!</text>
  <line x1="248" y1="100" x2="516" y2="100" stroke="#999" stroke-width="2.5" stroke-dasharray="6 5"/>
  <text x="382" y="92" text-anchor="middle" font-size="16" fill="#666">app moves on</text>

  <text x="24" y="184" font-size="17" font-weight="700" fill="#404040">Redis</text>
  <rect x="96" y="160" width="404" height="34" rx="6" fill="#336791"/>
  <text x="298" y="183" text-anchor="middle" font-size="16" font-weight="700" fill="#fff">keeps running command to completion</text>
  <text x="276" y="242" text-anchor="middle" font-size="17" font-weight="700" fill="#9a4a12">Protects your app's latency — not the server's</text>

  <rect x="566" y="6" width="536" height="260" rx="14" fill="#eef4fa" stroke="#336791" stroke-width="3"/>
  <text x="834" y="38" text-anchor="middle" font-size="20" font-weight="800" fill="#245077">2. BLPOP timeout &lt; Socket timeout</text>

  <rect x="590" y="70" width="280" height="44" rx="8" fill="#fff" stroke="#336791" stroke-width="2" stroke-dasharray="6 4"/>
  <rect x="594" y="76" width="140" height="32" rx="6" fill="#2f7d4f"/>
  <text x="664" y="98" text-anchor="middle" font-size="16" font-weight="700" fill="#fff" font-family="Menlo,monospace">BLPOP q 5</text>
  <text x="860" y="98" text-anchor="end" font-size="16" fill="#245077">socket 10s</text>
  <text x="886" y="98" font-size="17" font-weight="800" fill="#1f6b40">✓ clean nil</text>

  <rect x="590" y="162" width="280" height="34" rx="6" fill="#e08a1e"/>
  <rect x="870" y="162" width="118" height="34" rx="6" fill="#fde2e0" stroke="#c0392b" stroke-width="2" stroke-dasharray="5 3"/>
  <text x="730" y="185" text-anchor="middle" font-size="16" font-weight="700" fill="#fff" font-family="Menlo,monospace">BLPOP q 15 (waiting)</text>
  <line x1="870" y1="148" x2="870" y2="210" stroke="#a52a1d" stroke-width="4"/>
  <text x="870" y="142" text-anchor="middle" font-size="16" font-weight="800" fill="#a52a1d">socket 10s cuts!</text>
  <text x="1002" y="185" font-size="17" font-weight="800" fill="#c0392b">✗ lost</text>

  <text x="834" y="242" text-anchor="middle" font-size="17" font-weight="700" fill="#245077">Set blocking arg below client socket timeout</text>
</svg>`;

/* SVG 6: Cache hỏng kéo sập trang web (fail-closed) vs lớp bọc chịu lỗi (fail-open). */
const cacheOutageSvg = () => `<svg viewBox="0 0 1110 232" width="1110" height="232" font-family="Arial">
  <defs>
    <marker id="m-s14r" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#c0392b"/></marker>
    <marker id="m-s14g" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#2f7d4f"/></marker>
  </defs>
  <rect x="8" y="6" width="1094" height="102" rx="12" fill="#fdf0ee" stroke="#c0392b" stroke-width="2.5"/>
  <text x="26" y="48" font-size="18" font-weight="800" fill="#a52a1d">✗ FAIL-CLOSED</text>
  <text x="26" y="74" font-size="16" fill="#7a2018">cache = dependency</text>
  <rect x="206" y="34" width="124" height="48" rx="9" fill="#fff" stroke="#c0392b" stroke-width="2"/>
  <text x="268" y="64" text-anchor="middle" font-size="18" font-weight="700" fill="#333">Request</text>
  <line x1="330" y1="58" x2="366" y2="58" stroke="#c0392b" stroke-width="3" marker-end="url(#m-s14r)"/>
  <rect x="372" y="34" width="154" height="48" rx="9" fill="#fff" stroke="#c0392b" stroke-width="2"/>
  <text x="449" y="64" text-anchor="middle" font-size="17" font-weight="700" fill="#a52a1d" font-family="Menlo,monospace">redis.get()</text>
  <line x1="526" y1="58" x2="562" y2="58" stroke="#c0392b" stroke-width="3" marker-end="url(#m-s14r)"/>
  <rect x="568" y="34" width="160" height="48" rx="9" fill="#c0392b"/>
  <text x="648" y="64" text-anchor="middle" font-size="17" font-weight="800" fill="#fff">throws error!</text>
  <line x1="728" y1="58" x2="764" y2="58" stroke="#c0392b" stroke-width="3" marker-end="url(#m-s14r)"/>
  <rect x="770" y="34" width="136" height="48" rx="9" fill="#a52a1d"/>
  <text x="838" y="64" text-anchor="middle" font-size="18" font-weight="800" fill="#fff">HTTP 500</text>
  <text x="922" y="52" font-size="16" fill="#666">DB is healthy,</text>
  <text x="922" y="76" font-size="17" font-weight="800" fill="#a52a1d">site still down!</text>

  <rect x="8" y="124" width="1094" height="102" rx="12" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="26" y="166" font-size="18" font-weight="800" fill="#1f6b40">✓ FAIL-OPEN</text>
  <text x="26" y="192" font-size="16" fill="#2f7d4f">cache = speedup</text>
  <rect x="206" y="152" width="124" height="48" rx="9" fill="#fff" stroke="#2f7d4f" stroke-width="2"/>
  <text x="268" y="182" text-anchor="middle" font-size="18" font-weight="700" fill="#333">Request</text>
  <line x1="330" y1="176" x2="366" y2="176" stroke="#2f7d4f" stroke-width="3" marker-end="url(#m-s14g)"/>
  <rect x="372" y="152" width="154" height="48" rx="9" fill="#fff7ef" stroke="#e08a1e" stroke-width="2"/>
  <text x="449" y="182" text-anchor="middle" font-size="17" font-weight="700" fill="#9a4a12">catch get()</text>
  <line x1="526" y1="176" x2="562" y2="176" stroke="#2f7d4f" stroke-width="3" marker-end="url(#m-s14g)"/>
  <rect x="568" y="152" width="160" height="48" rx="9" fill="#2f7d4f"/>
  <text x="648" y="182" text-anchor="middle" font-size="17" font-weight="800" fill="#fff">compute() DB</text>
  <line x1="728" y1="176" x2="764" y2="176" stroke="#2f7d4f" stroke-width="3" marker-end="url(#m-s14g)"/>
  <rect x="770" y="152" width="136" height="48" rx="9" fill="#1f6b40"/>
  <text x="838" y="182" text-anchor="middle" font-size="18" font-weight="800" fill="#fff">HTTP 200 ✓</text>
  <text x="922" y="170" font-size="16" font-family="Menlo,monospace" fill="#555">redis.set()</text>
  <text x="922" y="194" font-size="16" font-weight="700" fill="#1f6b40">fire &amp; forget</text>
</svg>`;

/* Icon nét mảnh dùng cho thẻ icards. */
const icoRadio = iconSvg('<circle cx="12" cy="12" r="2"/><path d="M16.2 7.8a6 6 0 0 1 0 8.4M7.8 16.2a6 6 0 0 1 0-8.4M19.1 4.9a10 10 0 0 1 0 14.2M4.9 19.1a10 10 0 0 1 0-14.2"/>', '#c0392b');
const icoHourglass = iconSvg('<path d="M5 2h14M5 22h14M6 2v4l6 6-6 6v4M18 2v4l-6 6 6 6v4"/>', '#e08a1e');
const icoStream = iconSvg('<path d="M4 6h16M4 12h10M4 18h14"/><path d="M17 10l3 2-3 2"/>', '#336791');
const icoEye = iconSvg('<path d="M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>', '#b85a2b');
const icoPlug = iconSvg('<path d="M12 22v-5M9 8V2M15 8V2M18 8v5a6 6 0 0 1-12 0V8z"/>', '#2f7d4f');
const icoCopy = iconSvg('<rect x="9" y="9" width="13" height="13" rx="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/>', '#e08a1e');
const icoClock = iconSvg('<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>', '#336791');
const icoShield = iconSvg('<path d="M12 2l8 4v6c0 5-3.5 9-8 10-4.5-1-8-5-8-10V6l8-4z"/><path d="M9 12l2 2 4-4"/>', '#1f7a45');

export const slides = lamDeck({ chuong: 'Chapter 1 — The execution model', bai: '1.5' }, [
  {
    cover: true,
    t: 'Clients, pools<br>and timeouts',
    sub: 'Why one shared connection beats a SQL-style pool —<br>and the traps around blocking commands &amp; timeouts.',
  },

  {
    t: 'What you will get from this lesson',
    to: true,
    body: `
<ul>
<li>Why <b>one shared connection</b> beats a SQL-style pool by default</li>
<li>The <b>four hostage commands</b> (<code class="i">SUBSCRIBE</code>, <code class="i">BLPOP</code>, <code class="i">XREAD</code>, <code class="i">MONITOR</code>)</li>
<li>Setting <b>two-way timeouts</b> without losing replies or leaking sockets</li>
<li>Writing a <b>fail-open cache wrapper</b> that survives Redis outages</li>
<li>Diagnosing &amp; fixing <code class="i">ERR max number of clients reached</code></li>
</ul>
${box('Why most Redis client bugs happen here', 'Developers bring habits from SQL, where connections are expensive and pools are mandatory. Redis connections are cheap and commands take microseconds — flipping the default design.', 'lam')}`,
  },

  {
    t: 'Everyday example: express counter vs sit-down tables',
    body: `
${expressVsSitdown()}
<p style="font-size:22px;margin:0">In SQL, each query sits at a table for <b>50ms</b>, so you need many tables. In Redis, a <code class="i">GET</code> takes <b>microseconds</b> — orders zip through one counter back-to-back.</p>
${two(
  box('The SQL instinct', 'Spinning up a pool of 50 connections per app instance feels safe — until 50 instances create <b>2,500 sockets</b> on Redis.', 'lam'),
  box('The hidden catch', 'If one customer parks at the express counter waiting for a delivery (<code class="i">SUBSCRIBE</code> or <code class="i">BLPOP</code>), that counter is blocked!', 'do2'),
)}`,
  },

  {
    t: 'One shared connection is usually enough',
    body: `
${js(`// node-redis: ONE client, shared, created once at startup
import { createClient } from 'redis';
export const redis = createClient({ url: process.env.REDIS_URL });
redis.on('error', (e) => console.error('redis:', e.message));
await redis.connect();`, { sm: true, hl: [3, 4] })}
${pipelineSvg()}
${two(
  box('Concurrency ≠ many sockets', 'A single connection pipelines many in-flight commands and matches replies in order.', 'xanh'),
  box('Always attach an error handler', 'Without <code class="i">redis.on(\'error\', …)</code>, an unhandled socket error can crash your Node process.', 'lam'),
)}`,
  },

  {
    t: 'Single connection vs pool vs per-request',
    body: `
${bang(
  ['Criteria', 'One shared client', 'Connection pool', 'One per request'],
  [
    ['Server memory', '1 input + 1 output buffer', 'N × buffers × instances', 'Huge churn + RAM spikes'],
    ['Latency', 'Microseconds, pipelined', 'Microseconds', 'TCP + AUTH + SELECT every call'],
    ['At 50 instances', '<span class="xanh">50 connections</span>', '50 × 50 = <b>2,500</b> (cap 10,000)', '<span class="do">Exhausts maxclients</span>'],
    ['When to use', '<b class="xanh">Default for async clients</b>', 'Saturated socket or sync client', '<b class="do">Never</b>'],
  ],
  { crit: true, co: 20, hl: [3] },
)}
${poolScaleSvg()}
${box('When you actually want a pool', 'Only at very high throughput on a fast network where one socket truly saturates, or in a language whose client is <b>synchronous and blocking</b>. Measure first — never assume.', 'xanh')}`,
  },

  {
    t: 'Inspecting live connections on a real server',
    body: `
${runRedis(`redis-cli INFO clients | grep -E 'connected_clients|maxclients'
redis-cli CONFIG GET maxclients
redis-cli CLIENT LIST | awk '{print $NF}' | sort | uniq -c | sort -rn | head -3`, `connected_clients:842
maxclients:10000
    612 resp=2
    218 resp=2
     12 resp=3`, { hlOut: [1, 2, 5] })}
${cards([
  ['connected_clients: 842', 'Live TCP sockets open right now across all API instances, workers and admin tools.'],
  ['maxclients: 10,000', 'Default server ceiling. Every socket holds an input and output buffer in Redis RAM.'],
  ['resp=2 vs resp=3', 'Protocol version per client. On <b>RESP2</b>, <code class="i">SUBSCRIBE</code> locks the socket; RESP3 allows shared push frames.'],
], 3)}`,
  },

  {
    t: 'Commands that take a connection hostage',
    body: `
${icards([
  [icoRadio, 'SUBSCRIBE / PSUBSCRIBE', 'On <b>RESP2</b>, switches the socket into subscribe mode — it refuses <code class="i">GET</code>/<code class="i">SET</code>. Give it its own connection (or use RESP3).'],
  [icoHourglass, 'BLPOP / BRPOP / BLMOVE', 'Blocks until an element arrives or timeout hits. The <b>server stays free</b>, but this socket cannot serve other callers.'],
  [icoStream, 'XREAD BLOCK / WAIT', 'Same shape: Stream consumers and replication <code class="i">WAIT</code> hold the socket for their duration. Give each consumer its own socket.'],
  [icoEye, 'MONITOR', 'Holds the socket <b>AND slows the entire server</b> by copying every command to it. Seconds of debugging only — never in app code.'],
], 2, { fs: 19 })}
${box('Crucial distinction', 'Blocking commands hold the <b>connection</b> hostage, not the Redis server — except <code class="i">MONITOR</code>, which adds CPU/network overhead to every command Redis runs.', 'lam')}`,
  },

  {
    t: 'The #1 Redis client bug: shared SUBSCRIBE',
    body: `
${hostageSvg()}
${vsd(
  `<p style="margin:0;font-size:20px">Calling <code class="i">SUBSCRIBE</code> on your shared app client.</p>
<p style="margin:8px 0 0;font-size:19px">On RESP2, every read fails with <code class="i">ERR Can't execute 'get': only (P|S)SUBSCRIBE …</code>. Often passes in dev, then breaks production once the invalidation listener starts.</p>`,
  `<p style="margin:0;font-size:20px">Give subscribers and blocking workers their own socket.</p>
<p style="margin:8px 0 0;font-size:19px">Every client library provides <code class="i">duplicate()</code> (or equivalent) — same config, separate TCP socket — so your shared <code class="i">redis</code> client stays healthy.</p>`,
)}`,
  },

  {
    t: 'The fix: duplicate() — and spotting sub=1',
    body: `
${js(`// Two clients: one for commands, one for the subscription
export const redis = createClient({ url: process.env.REDIS_URL });
export const sub   = redis.duplicate();       // same config, separate socket
await Promise.all([redis.connect(), sub.connect()]);

await sub.subscribe('cache:invalidate', (msg) => { /* … */ });
await redis.get('user:1042');                  // still works — different connection`, { sm: true, hl: [3, 7] })}
${runRedis(`redis-cli CLIENT LIST | grep -E 'sub=[1-9]' | head -2`, `id=9241 addr=172.19.0.5:51288 name=sub sub=1 psub=0 multi=-1 cmd=subscribe resp=2`, { hlOut: [1] })}
${box('How to spot a hijacked socket', '<code class="i">sub=1</code> with <code class="i">resp=2</code> is the fingerprint: that connection has an active subscription and can no longer run <code class="i">GET</code>. Setting a client name (<code class="i">name=sub</code>) makes triage instant.', 'do2')}`,
  },

  {
    t: 'Timeouts, in both directions',
    body: `
${two(
  cot(
    js(`// Client side: never hang forever
const redis = createClient({
  url: process.env.REDIS_URL,
  socket: {
    connectTimeout: 5_000,
    reconnectStrategy: (retries) =>
      Math.min(retries * 200, 5_000),
  },
});`, { sm: true, hl: [5, 6, 7] }),
  ),
  cot(
    runRedis(`# Server side: drop idle connections
redis-cli CONFIG GET timeout
redis-cli CONFIG SET timeout 300
redis-cli CONFIG GET tcp-keepalive`, `1) "timeout"
2) "0"
OK
1) "tcp-keepalive"
2) "300"`, { hlOut: [2, 5] }),
  ),
)}
${two(
  box('timeout 0 is the default', 'Redis <b>never</b> closes an idle socket by default. Paired with a client that leaks connections, you hit <code class="i">maxclients</code> over days instead of seconds.', 'do2'),
  box('Leave tcp-keepalive 300 on', 'Sends a TCP probe every 300s to clean up half-dead sockets killed by a NAT or firewall that never sent a TCP <code class="i">FIN</code>.', 'xanh'),
)}`,
  },

  {
    t: 'Three timeout rules you must remember',
    body: `
${timeoutTrapsSvg()}
${box('Rule 3 — Fail fast when Redis is a cache', 'A <b>50ms</b> timeout that falls through to the database beats a <b>5-second</b> hang every time. Decide timeout budgets deliberately per role (more in Chapter 6).', 'xanh')}
<p style="font-size:21px;margin:0">${kw('Client timeout', 'caps app wait, not server work')} &nbsp; ${kw('BLPOP queue 5', 'timeout arg &lt; socket timeout')}</p>`,
  },

  {
    t: 'Reconnecting & what happens to in-flight commands',
    body: `
${runRedis(`redis-cli CLIENT KILL ID 9241
redis-cli INFO stats | grep -E 'rejected_connections|total_connections'`, `(integer) 1
rejected_connections:0
total_connections_received:1284420`, { hlOut: [2, 3] })}
${flow([
  { t: 'Socket drops', s: 'CLIENT KILL or NAT', mau: '#c0392b' },
  { t: 'In-flight errs', s: 'caller gets error', mau: '#e08a1e' },
  { t: 'Backoff retry', s: '200ms … max 5,000ms', mau: '#336791' },
  { t: 'Reconnected', s: 'new socket ready', mau: '#2f7d4f' },
], { h: 136, fs: 21 })}
${two(
  box('Watch rejected_connections', 'Must stay <b>0</b>. Any non-zero count means Redis hit <code class="i">maxclients</code> and started refusing clients.', 'do2'),
  box('Watch total_connections_received', 'Climbing rapidly under normal traffic? Something is opening a new socket per request.', 'lam'),
)}`,
  },

  {
    t: 'Resilient cache wrapper: survive Redis being down',
    body: `
${js(`// What a resilient wrapper looks like — for a CACHE, where a miss is survivable
export async function cached(key, ttl, compute) {
  try {
    const hit = await redis.get(key);
    if (hit !== null) return JSON.parse(hit);
  } catch (err) {
    console.warn('redis read failed, falling through:', err.message);
  }
  const value = await compute();
  redis.set(key, JSON.stringify(value), { EX: ttl })
       .catch((err) => console.warn('redis write failed:', err.message));
  return value;
}`, { sm: true, hl: [4, 6, 10, 11] })}
${two(
  box('Read fails → fall through', 'Wrap <code class="i">redis.get()</code> in <code class="i">try/catch</code>, log a warning, and compute from the source of truth.', 'xanh'),
  box('Write fails → never await, swallow it', 'The value is already computed. A failed cache write only costs a future miss — never fail the user request.', 'lam'),
)}`,
  },

  {
    t: 'Production outage: "the cache took the site down"',
    body: `
${cacheOutageSvg()}
${vsd(
  `<p style="margin:0;font-size:20px"><b>Cache as a hard dependency</b></p>
<p style="margin:6px 0 0;font-size:19px">Uncaught <code class="i">redis.get()</code> or <code class="i">await redis.set()</code> turns a performance optimisation into a single point of failure — when Redis blips, every HTTP route returns 500.</p>`,
  `<p style="margin:0;font-size:20px"><b>Cache as an optional speedup</b></p>
<p style="margin:6px 0 0;font-size:19px">Catch read errors to fall back to the DB; fire-and-forget cache writes with <code class="i">.catch()</code>. Users see slower responses, never a dead site.</p>`,
)}`,
  },

  {
    t: 'Incident drill: when the pool is exhausted',
    body: `
${runRedis(`redis-cli INFO clients
redis-cli CLIENT LIST | awk '{split($5,a,"=");print a[2]}' | sort -rn | head -3
redis-cli CLIENT LIST | grep -c 'cmd=blpop'`, `connected_clients:9998
cluster_connections:0
maxclients:10000
blocked_clients:412
7412
7208
6941
412`, { hlOut: [1, 3, 4, 5] })}
${cards([
  ['9,998 / 10,000', 'Two sockets away from <code class="i">ERR max number of clients reached</code>. Restarting apps makes the spike briefly worse.'],
  ['age = 7412, 7208, 6941', 'Sockets open for ~2 hours. High <code class="i">age</code> paired with high <code class="i">idle</code> is the signature of a <b>connection leak</b>.'],
  ['blocked_clients: 412', '412 sockets sitting in <code class="i">BLPOP</code>. Each is legitimate — together they are an unplanned capacity hit.'],
], 3)}`,
  },

  {
    t: 'Anatomy of ERR max number of clients reached',
    body: `
${layers([
  { t: 'Symptom: max clients', s: 'new sockets refused', mau: '#c0392b', ben: 'Every instance fails; restarts worsen it' },
  { t: 'Cause 1: Leaked clients', s: 'created per request', mau: '#e08a1e', ben: 'High age + high idle in CLIENT LIST' },
  { t: 'Cause 2: Blocking workers', s: '412 stuck in BLPOP', mau: '#336791', ben: 'Legitimate alone, unplanned in total' },
  { t: 'Cause 3: Pool × fleet', s: '50 pool × 40 apps = 2,000', mau: '#b85a2b', ben: 'Size pools for the whole fleet, not 1 app' },
], { bh: 64, gap: 22, fs: 20 })}
${box('Immediate triage — then fix the leak', 'Drop leaked idle sockets with <code class="i">CLIENT KILL TYPE normal MAXAGE 3600</code>, raise <code class="i">maxclients</code> temporarily, then patch the leak. Raising the limit alone only moves the wall.', 'xanh')}`,
  },

  {
    t: 'Exercise: size a fleet & fix a broken cache',
    body: `
<p style="margin:0;font-size:23px">You run <b>40 API containers</b> (async <code class="i">node-redis</code>, each subscribes to <code class="i">cache:invalidate</code>) and <b>20 queue workers</b> (<code class="i">BLPOP</code>) against one Redis (<code class="i">maxclients = 10,000</code>).</p>
${steps([
  'How many Redis connections does the entire fleet actually need?',
  'What happens if each API container keeps a SQL-style pool of <b>250</b> instead?',
  'Your cache wrapper runs <code class="i">await redis.set(k, v, { EX: 60 })</code> with no <code class="i">try/catch</code>. What breaks on a Redis blip?',
])}
${box('Solution', '1) <b>2 per API</b> (1 shared + 1 <code class="i">duplicate()</code> for <code class="i">SUBSCRIBE</code>) = 80, plus 20 worker sockets = <b>100 total</b> (1% of the cap). &nbsp;2) 40 × 250 = <b>10,000</b> — hits <code class="i">maxclients</code> immediately with zero room for workers or <code class="i">redis-cli</code>. &nbsp;3) Every request fails even after computing the answer — drop <code class="i">await</code> and attach <code class="i">.catch()</code>.', 'xanh')}`,
  },

  {
    t: 'Check yourself',
    giua: true,
    body: `
<ol style="font-size:25px;gap:14px">
<li>Why does calling <code class="i">SUBSCRIBE</code> on your shared client break <code class="i">GET</code> on RESP2 — and how do you fix and spot it?</li>
<li>If your client times out a Redis command after <b>100ms</b>, did Redis stop running it? How must <code class="i">BLPOP</code>'s timeout compare to the socket timeout?</li>
<li>Why does <code class="i">timeout 0</code> turn a small leak into an outage — and what one-liner drops old leaked sockets?</li>
</ol>
${box('Answers', '1) RESP2 switches the socket into subscribe mode and refuses other commands; fix with <code class="i">redis.duplicate()</code>, spot with <code class="i">CLIENT LIST | grep \'sub=[1-9]\'</code>. &nbsp;2) No — Redis still runs it to completion; set <code class="i">BLPOP</code> timeout <b>less than</b> the client socket timeout. &nbsp;3) Idle sockets never close and climb to <code class="i">maxclients</code> over days; triage with <code class="i">CLIENT KILL TYPE normal MAXAGE 3600</code>.', 'xanh')}`,
  },

  {
    t: 'Key terms at a glance',
    giua: true,
    body: hub(['Redis', 'Clients'], [
      { t: 'Shared single client', s: 'auto-pipelined · µs commands', mau: '#2f7d4f' },
      { t: 'Connection pool', s: 'only if saturated or sync', mau: '#336791' },
      { t: 'duplicate()', s: '2nd socket for sub / worker', mau: '#e08a1e' },
      { t: 'Subscribe mode', s: 'RESP2 locks out GET / SET', mau: '#c0392b' },
      { t: 'Blocking commands', s: 'BLPOP · XREAD BLOCK · WAIT', mau: '#b85a2b' },
      { t: 'maxclients / timeout', s: '10,000 cap · idle default 0', mau: '#336791' },
    ], { h: 465, bw: 295, bh: 82, fs: 20 }),
  },

  {
    t: 'Summary & practice',
    body: `
${icards([
  [icoPlug, 'One shared connection', 'Usually right — commands take microseconds and pipeline automatically. Never open one socket per request.'],
  [icoCopy, 'Isolate hostage commands', '<code class="i">SUBSCRIBE</code>, <code class="i">BLPOP</code>, <code class="i">XREAD BLOCK</code> and <code class="i">WAIT</code> hold their socket — give each its own via <code class="i">duplicate()</code>.'],
  [icoClock, 'Two-way timeouts', 'Set client &amp; server timeouts, leave <code class="i">tcp-keepalive 300</code> on, and remember client timeouts do not cancel Redis work.'],
  [icoShield, 'Fail-open cache wrapper', 'Catch read errors to fall through to the DB; never let a failed cache write fail the user request.'],
], 2, { fs: 19 })}
${box('Practice & next', 'Graded connection-handling lab on <b>cuongthai.com/code-lab</b> (Redis track) · Official clients: <b>node-redis</b> &amp; <b>ioredis</b> (<code class="i">redis.io/docs/latest/develop/clients</code>) · Related: <b>Node.js 12.1</b>.', 'lam')}`,
  },
]);
