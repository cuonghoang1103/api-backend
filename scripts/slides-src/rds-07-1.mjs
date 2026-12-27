/**
 * rds-07-1 — Redis · Chapter 7 · Lesson 7.1 "MULTI/EXEC: a queue, not a transaction" (slide EN, kiểu FU).
 * Nguồn: ngu-canh/bai-web.html. Mọi lệnh redis-cli & output đều lấy nguyên từ bài web nguồn.
 */
import {
  lamDeck, redisCli, ts, term, runRedis,
  bang, two, cot, box, steps, cards, icards, iconSvg, flow, kw, vsd, c,
} from './_rds-chung.mjs';

export const deck = {
  key: 'rds-07-1',
  code: 'RDS 7.1',
  title: 'MULTI/EXEC: a queue, not a transaction',
  sub: 'Atomic isolation · no rollback · EXECABORT vs runtime errors · WATCH & Lua',
};

/* SVG 1 (Slide 3): Ẩn dụ đời thường — phong bì lệnh niêm phong nộp tại quầy một nhân viên. */
const sealedQueueSvg = () => `<svg viewBox="0 0 1110 296" width="1110" height="296" font-family="Arial">
  <defs><marker id="m3" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#b85a2b"/></marker></defs>
  <rect x="6" y="8" width="318" height="280" rx="14" fill="#fff7ef" stroke="#e08a1e" stroke-width="3"/>
  <text x="165" y="42" text-anchor="middle" font-size="21" font-weight="800" fill="#b85a2b">1. Write &amp; seal the list</text>
  <rect x="34" y="58" width="262" height="152" rx="10" fill="#fff" stroke="#e08a1e" stroke-width="2.5"/>
  <rect x="218" y="66" width="68" height="26" rx="13" fill="#e08a1e"/>
  <text x="252" y="84" text-anchor="middle" font-size="16" font-weight="800" fill="#fff">SEAL</text>
  <text x="52" y="102" font-size="18" font-weight="700" fill="#333">1. Debit A  −30</text>
  <text x="52" y="138" font-size="18" font-weight="700" fill="#333">2. Credit B +30</text>
  <text x="52" y="174" font-size="18" font-weight="700" fill="#333">3. Mark done</text>
  <text x="165" y="242" text-anchor="middle" font-size="17" fill="#555">Written BEFORE handing over</text>
  <text x="165" y="268" text-anchor="middle" font-size="17" font-weight="700" fill="#a52a1d">No changing step 2 mid-way</text>

  <line x1="328" y1="148" x2="388" y2="148" stroke="#b85a2b" stroke-width="3.5" marker-end="url(#m3)"/>
  <text x="358" y="132" text-anchor="middle" font-size="16" font-weight="700" fill="#b85a2b">submit</text>

  <rect x="394" y="8" width="328" height="280" rx="14" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="3"/>
  <text x="558" y="42" text-anchor="middle" font-size="21" font-weight="800" fill="#1f6b40">2. One clerk runs all</text>
  <rect x="420" y="58" width="276" height="152" rx="10" fill="#fff" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="558" y="92" text-anchor="middle" font-size="18" font-weight="700" fill="#245077">Single-threaded counter</text>
  <rect x="438" y="110" width="66" height="44" rx="8" fill="#eef4fa" stroke="#336791" stroke-width="2"/>
  <text x="471" y="138" text-anchor="middle" font-size="18" font-weight="800" fill="#245077">1</text>
  <line x1="506" y1="132" x2="522" y2="132" stroke="#2f7d4f" stroke-width="2.5"/>
  <rect x="525" y="110" width="66" height="44" rx="8" fill="#eef4fa" stroke="#336791" stroke-width="2"/>
  <text x="558" y="138" text-anchor="middle" font-size="18" font-weight="800" fill="#245077">2</text>
  <line x1="593" y1="132" x2="609" y2="132" stroke="#2f7d4f" stroke-width="2.5"/>
  <rect x="612" y="110" width="66" height="44" rx="8" fill="#eef4fa" stroke="#336791" stroke-width="2"/>
  <text x="645" y="138" text-anchor="middle" font-size="18" font-weight="800" fill="#245077">3</text>
  <text x="558" y="190" text-anchor="middle" font-size="17" font-weight="700" fill="#1f6b40">Nobody cuts in line!</text>
  <text x="558" y="242" text-anchor="middle" font-size="17" font-weight="700" fill="#1f6b40">= Real isolation (EXEC)</text>
  <text x="558" y="268" text-anchor="middle" font-size="17" fill="#555">Other clients wait their turn</text>

  <line x1="726" y1="148" x2="786" y2="148" stroke="#b85a2b" stroke-width="3.5" marker-end="url(#m3)"/>
  <text x="756" y="132" text-anchor="middle" font-size="16" font-weight="700" fill="#b85a2b">results</text>

  <rect x="792" y="8" width="312" height="280" rx="14" fill="#fdf0ee" stroke="#c0392b" stroke-width="3"/>
  <text x="948" y="42" text-anchor="middle" font-size="21" font-weight="800" fill="#a52a1d">3. Receipts returned</text>
  <rect x="818" y="58" width="260" height="152" rx="10" fill="#fff" stroke="#c0392b" stroke-width="2.5"/>
  <text x="838" y="98" font-size="18" font-weight="700" fill="#c0392b">1) ✗ Step 1 failed</text>
  <text x="838" y="136" font-size="18" font-weight="700" fill="#1f6b40">2) ✓ Step 2 still ran</text>
  <text x="838" y="174" font-size="18" font-weight="700" fill="#1f6b40">3) ✓ Step 3 still ran</text>
  <text x="948" y="242" text-anchor="middle" font-size="17" font-weight="700" fill="#a52a1d">No undo · No rollback</text>
  <text x="948" y="268" text-anchor="middle" font-size="17" fill="#555">Check every line of reply</text>
</svg>`;

/* SVG 2 (Slide 5): Trạng thái MULTI gắn theo từng kết nối TCP. */
const connSvg = () => `<svg viewBox="0 0 1110 196" width="1110" height="196" font-family="Arial">
  <defs><marker id="m5" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#2f7d4f"/></marker></defs>
  <rect x="4" y="6" width="534" height="184" rx="12" fill="#fdf0ee" stroke="#c0392b" stroke-width="2.5"/>
  <text x="271" y="36" text-anchor="middle" font-size="19" font-weight="800" fill="#a52a1d">Two separate redis-cli invocations</text>
  <rect x="22" y="54" width="214" height="66" rx="9" fill="#fff" stroke="#c0392b" stroke-width="2"/>
  <text x="129" y="82" text-anchor="middle" font-size="17" font-weight="800" fill="#333" font-family="Menlo,monospace">Conn #1: MULTI</text>
  <text x="129" y="106" text-anchor="middle" font-size="16" fill="#666">closes → queue lost</text>
  <text x="271" y="96" text-anchor="middle" font-size="28" font-weight="800" fill="#c0392b">✕</text>
  <rect x="306" y="54" width="214" height="66" rx="9" fill="#fff" stroke="#c0392b" stroke-width="2"/>
  <text x="413" y="82" text-anchor="middle" font-size="17" font-weight="800" fill="#333" font-family="Menlo,monospace">Conn #2: EXEC</text>
  <text x="413" y="106" text-anchor="middle" font-size="16" fill="#c0392b">no MULTI on #2!</text>
  <text x="271" y="164" text-anchor="middle" font-size="17" font-weight="700" fill="#a52a1d" font-family="Menlo,monospace">(error) ERR EXEC without MULTI</text>

  <rect x="572" y="6" width="534" height="184" rx="12" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="839" y="36" text-anchor="middle" font-size="19" font-weight="800" fill="#1f6b40">One session (redis-cli &lt;&lt;'EOF' or client)</text>
  <rect x="594" y="54" width="490" height="66" rx="9" fill="#fff" stroke="#2f7d4f" stroke-width="2"/>
  <rect x="610" y="68" width="96" height="38" rx="7" fill="#eef4fa" stroke="#336791" stroke-width="2"/>
  <text x="658" y="93" text-anchor="middle" font-size="16" font-weight="800" fill="#245077" font-family="Menlo,monospace">MULTI</text>
  <line x1="708" y1="87" x2="736" y2="87" stroke="#2f7d4f" stroke-width="2.5" marker-end="url(#m5)"/>
  <rect x="742" y="68" width="184" height="38" rx="7" fill="#fff7ef" stroke="#e08a1e" stroke-width="2"/>
  <text x="834" y="93" text-anchor="middle" font-size="16" font-weight="800" fill="#b85a2b" font-family="Menlo,monospace">SET, INCRBY…</text>
  <line x1="928" y1="87" x2="956" y2="87" stroke="#2f7d4f" stroke-width="2.5" marker-end="url(#m5)"/>
  <rect x="962" y="68" width="106" height="38" rx="7" fill="#e2f3e8" stroke="#2f7d4f" stroke-width="2"/>
  <text x="1015" y="93" text-anchor="middle" font-size="16" font-weight="800" fill="#1f6b40" font-family="Menlo,monospace">EXEC</text>
  <text x="839" y="164" text-anchor="middle" font-size="17" font-weight="700" fill="#1f6b40">One TCP connection keeps the queue alive</text>
</svg>`;

/* SVG 3 (Slide 8): Cô lập trên luồng đơn Redis — xen kẽ vs khối nguyên tử EXEC. */
const isoSvg = () => `<svg viewBox="0 0 1110 336" width="1110" height="336" font-family="Arial">
  <defs>
    <marker id="m8r" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#c0392b"/></marker>
    <marker id="m8g" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#2f7d4f"/></marker>
  </defs>
  <rect x="4" y="6" width="1102" height="148" rx="12" fill="#fdf0ee" stroke="#c0392b" stroke-width="2.5"/>
  <text x="24" y="36" font-size="20" font-weight="800" fill="#a52a1d">Without MULTI — another client interleaves mid-transfer</text>

  <rect x="24" y="54" width="204" height="68" rx="9" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <text x="126" y="80" text-anchor="middle" font-size="16" font-weight="800" fill="#245077">Client A</text>
  <text x="126" y="106" text-anchor="middle" font-size="16" font-weight="700" fill="#333" font-family="Menlo,monospace">INCRBY a -30</text>
  <line x1="230" y1="88" x2="256" y2="88" stroke="#c0392b" stroke-width="3" marker-end="url(#m8r)"/>

  <rect x="262" y="54" width="244" height="68" rx="9" fill="#fde2e0" stroke="#c0392b" stroke-width="3" stroke-dasharray="6 4"/>
  <text x="384" y="80" text-anchor="middle" font-size="16" font-weight="800" fill="#a52a1d">Client B sneaks in!</text>
  <text x="384" y="106" text-anchor="middle" font-size="16" font-weight="700" fill="#a52a1d" font-family="Menlo,monospace">GET a:70  GET b:50</text>
  <line x1="508" y1="88" x2="534" y2="88" stroke="#c0392b" stroke-width="3" marker-end="url(#m8r)"/>

  <rect x="540" y="54" width="204" height="68" rx="9" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <text x="642" y="80" text-anchor="middle" font-size="16" font-weight="800" fill="#245077">Client A</text>
  <text x="642" y="106" text-anchor="middle" font-size="16" font-weight="700" fill="#333" font-family="Menlo,monospace">INCRBY b 30</text>
  <line x1="746" y1="88" x2="774" y2="88" stroke="#c0392b" stroke-width="3" marker-end="url(#m8r)"/>

  <rect x="780" y="54" width="306" height="68" rx="9" fill="#fff" stroke="#c0392b" stroke-width="2.5"/>
  <text x="933" y="82" text-anchor="middle" font-size="18" font-weight="800" fill="#a52a1d">Client B sees total = 120</text>
  <text x="933" y="108" text-anchor="middle" font-size="16" fill="#555">30 vanished mid-transfer!</text>

  <rect x="4" y="172" width="1102" height="158" rx="12" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="24" y="202" font-size="20" font-weight="800" fill="#1f6b40">With MULTI / EXEC — single thread executes the whole queue as one unit</text>

  <rect x="24" y="216" width="456" height="96" rx="12" fill="#e2f3e8" stroke="#2f7d4f" stroke-width="3"/>
  <text x="252" y="240" text-anchor="middle" font-size="16" font-weight="800" fill="#1f6b40">EXEC — uninterrupted atomic block (Client A)</text>
  <rect x="38" y="252" width="192" height="46" rx="8" fill="#fff" stroke="#336791" stroke-width="2"/>
  <text x="134" y="281" text-anchor="middle" font-size="16" font-weight="700" fill="#245077" font-family="Menlo,monospace">INCRBY a -30</text>
  <line x1="232" y1="275" x2="262" y2="275" stroke="#2f7d4f" stroke-width="3" marker-end="url(#m8g)"/>
  <rect x="268" y="252" width="196" height="46" rx="8" fill="#fff" stroke="#336791" stroke-width="2"/>
  <text x="366" y="281" text-anchor="middle" font-size="16" font-weight="700" fill="#245077" font-family="Menlo,monospace">INCRBY b 30</text>

  <line x1="482" y1="264" x2="516" y2="264" stroke="#2f7d4f" stroke-width="3" marker-end="url(#m8g)"/>

  <rect x="522" y="230" width="224" height="68" rx="9" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <text x="634" y="256" text-anchor="middle" font-size="16" font-weight="800" fill="#245077">Client B (runs after)</text>
  <text x="634" y="282" text-anchor="middle" font-size="16" font-weight="700" fill="#333" font-family="Menlo,monospace">GET a:70  GET b:80</text>

  <line x1="748" y1="264" x2="782" y2="264" stroke="#2f7d4f" stroke-width="3" marker-end="url(#m8g)"/>

  <rect x="788" y="230" width="298" height="68" rx="9" fill="#fff" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="937" y="258" text-anchor="middle" font-size="18" font-weight="800" fill="#1f6b40">Client B sees total = 150</text>
  <text x="937" y="284" text-anchor="middle" font-size="16" fill="#555">consistent before &amp; after</text>
</svg>`;

/* SVG 4 (Slide 12): Hai loại lỗi — ngã rẽ EXECABORT vs kết quả nửa vời. */
const errSvg = () => `<svg viewBox="0 0 1110 232" width="1110" height="232" font-family="Arial">
  <defs><marker id="m12" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#b85a2b"/></marker></defs>
  <rect x="6" y="68" width="188" height="96" rx="12" fill="#fff7ef" stroke="#e08a1e" stroke-width="3"/>
  <text x="100" y="102" text-anchor="middle" font-size="21" font-weight="800" fill="#b85a2b" font-family="Menlo,monospace">MULTI</text>
  <text x="100" y="128" text-anchor="middle" font-size="16" fill="#555">queue commands</text>
  <text x="100" y="150" text-anchor="middle" font-size="16" fill="#555">then EXEC</text>

  <path d="M196,98 L254,54" stroke="#b85a2b" stroke-width="3" marker-end="url(#m12)"/>
  <path d="M196,134 L254,178" stroke="#b85a2b" stroke-width="3" marker-end="url(#m12)"/>

  <rect x="260" y="10" width="276" height="90" rx="10" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <text x="398" y="38" text-anchor="middle" font-size="19" font-weight="800" fill="#245077">A · Queue-time error</text>
  <text x="398" y="64" text-anchor="middle" font-size="16" fill="#555">unknown cmd / wrong arity</text>
  <text x="398" y="86" text-anchor="middle" font-size="16" font-weight="700" fill="#245077">connection flagged at queue</text>
  <line x1="538" y1="55" x2="574" y2="55" stroke="#b85a2b" stroke-width="3" marker-end="url(#m12)"/>

  <rect x="580" y="10" width="228" height="90" rx="10" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <text x="694" y="42" text-anchor="middle" font-size="19" font-weight="800" fill="#245077">EXEC refuses</text>
  <text x="694" y="74" text-anchor="middle" font-size="18" font-weight="800" fill="#c0392b" font-family="Menlo,monospace">EXECABORT</text>
  <line x1="810" y1="55" x2="846" y2="55" stroke="#b85a2b" stroke-width="3" marker-end="url(#m12)"/>

  <rect x="852" y="10" width="252" height="90" rx="10" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="3"/>
  <text x="978" y="44" text-anchor="middle" font-size="20" font-weight="800" fill="#1f6b40">0 commands run</text>
  <text x="978" y="74" text-anchor="middle" font-size="16" fill="#1f6b40">safe — nothing mutated</text>

  <rect x="260" y="132" width="276" height="90" rx="10" fill="#fff7ef" stroke="#e08a1e" stroke-width="2.5"/>
  <text x="398" y="160" text-anchor="middle" font-size="19" font-weight="800" fill="#b85a2b">B · Runtime type error</text>
  <text x="398" y="186" text-anchor="middle" font-size="16" fill="#555">INCR on string / LPUSH hash</text>
  <text x="398" y="208" text-anchor="middle" font-size="16" font-weight="700" fill="#c0392b">passes queue as QUEUED!</text>
  <line x1="538" y1="177" x2="574" y2="177" stroke="#b85a2b" stroke-width="3" marker-end="url(#m12)"/>

  <rect x="580" y="132" width="228" height="90" rx="10" fill="#fdf0ee" stroke="#c0392b" stroke-width="2.5"/>
  <text x="694" y="164" text-anchor="middle" font-size="19" font-weight="800" fill="#a52a1d">EXEC runs ALL</text>
  <text x="694" y="196" text-anchor="middle" font-size="17" font-weight="800" fill="#a52a1d" font-family="Menlo,monospace">[ERR, OK, OK…]</text>
  <line x1="810" y1="177" x2="846" y2="177" stroke="#b85a2b" stroke-width="3" marker-end="url(#m12)"/>

  <rect x="852" y="132" width="252" height="90" rx="10" fill="#fdf0ee" stroke="#c0392b" stroke-width="3"/>
  <text x="978" y="166" text-anchor="middle" font-size="20" font-weight="800" fill="#a52a1d">Partial result!</text>
  <text x="978" y="196" text-anchor="middle" font-size="16" fill="#a52a1d">dangerous — no rollback</text>
</svg>`;

/* SVG 5 (Slide 14): Pipeline thường vs MULTI/EXEC được pipeline bởi thư viện khách. */
const pipeSvg = () => `<svg viewBox="0 0 1110 278" width="1110" height="278" font-family="Arial">
  <defs><marker id="m14" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#b85a2b"/></marker></defs>

  <rect x="4" y="6" width="536" height="266" rx="14" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <text x="272" y="38" text-anchor="middle" font-size="21" font-weight="800" fill="#245077">Plain Pipeline (1 round trip)</text>
  <rect x="26" y="54" width="492" height="48" rx="9" fill="#fff" stroke="#336791" stroke-width="2"/>
  <text x="272" y="84" text-anchor="middle" font-size="17" font-weight="700" fill="#245077" font-family="Menlo,monospace">Client A sends: [cmd1, cmd2, cmd3]</text>
  <line x1="272" y1="104" x2="272" y2="134" stroke="#b85a2b" stroke-width="3" marker-end="url(#m14)"/>
  <text x="286" y="124" font-size="16" fill="#555">server executes:</text>

  <rect x="26" y="140" width="96" height="58" rx="8" fill="#fff" stroke="#336791" stroke-width="2"/>
  <text x="74" y="175" text-anchor="middle" font-size="16" font-weight="700" fill="#245077" font-family="Menlo,monospace">cmd1</text>
  <rect x="138" y="140" width="136" height="58" rx="8" fill="#fde2e0" stroke="#c0392b" stroke-width="2.5" stroke-dasharray="5 4"/>
  <text x="206" y="166" text-anchor="middle" font-size="16" font-weight="800" fill="#a52a1d">Client B</text>
  <text x="206" y="188" text-anchor="middle" font-size="16" fill="#a52a1d">interleaves!</text>
  <rect x="290" y="140" width="106" height="58" rx="8" fill="#fff" stroke="#336791" stroke-width="2"/>
  <text x="343" y="175" text-anchor="middle" font-size="16" font-weight="700" fill="#245077" font-family="Menlo,monospace">cmd2</text>
  <rect x="412" y="140" width="106" height="58" rx="8" fill="#fff" stroke="#336791" stroke-width="2"/>
  <text x="465" y="175" text-anchor="middle" font-size="16" font-weight="700" fill="#245077" font-family="Menlo,monospace">cmd3</text>
  <text x="272" y="236" text-anchor="middle" font-size="18" font-weight="700" fill="#245077">Saves round trips · NO isolation</text>
  <text x="272" y="260" text-anchor="middle" font-size="16" fill="#555">Great for independent reads &amp; writes</text>

  <rect x="570" y="6" width="536" height="266" rx="14" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="838" y="38" text-anchor="middle" font-size="21" font-weight="800" fill="#1f6b40">Client-Pipelined MULTI / EXEC (1 RTT)</text>
  <rect x="592" y="54" width="492" height="48" rx="9" fill="#fff" stroke="#2f7d4f" stroke-width="2"/>
  <text x="838" y="84" text-anchor="middle" font-size="16" font-weight="700" fill="#1f6b40" font-family="Menlo,monospace">Client A: [MULTI, cmd1, cmd2, EXEC]</text>
  <line x1="838" y1="104" x2="838" y2="134" stroke="#b85a2b" stroke-width="3" marker-end="url(#m14)"/>
  <text x="852" y="124" font-size="16" fill="#555">queued → atomic EXEC:</text>

  <rect x="592" y="138" width="322" height="62" rx="10" fill="#e2f3e8" stroke="#2f7d4f" stroke-width="3"/>
  <rect x="610" y="150" width="124" height="38" rx="7" fill="#fff" stroke="#2f7d4f" stroke-width="2"/>
  <text x="672" y="175" text-anchor="middle" font-size="16" font-weight="700" fill="#1f6b40" font-family="Menlo,monospace">cmd1</text>
  <line x1="736" y1="169" x2="764" y2="169" stroke="#2f7d4f" stroke-width="2.5"/>
  <rect x="770" y="150" width="124" height="38" rx="7" fill="#fff" stroke="#2f7d4f" stroke-width="2"/>
  <text x="832" y="175" text-anchor="middle" font-size="16" font-weight="700" fill="#1f6b40" font-family="Menlo,monospace">cmd2</text>

  <rect x="932" y="140" width="152" height="58" rx="8" fill="#fff" stroke="#8a8a8a" stroke-width="2"/>
  <text x="1008" y="166" text-anchor="middle" font-size="16" font-weight="700" fill="#555">Client B</text>
  <text x="1008" y="188" text-anchor="middle" font-size="16" fill="#555">waits after</text>
  <text x="838" y="236" text-anchor="middle" font-size="18" font-weight="700" fill="#1f6b40">1 RTT + Isolation together</text>
  <text x="838" y="260" text-anchor="middle" font-size="16" fill="#555">Every real Redis client pipelines MULTI</text>
</svg>`;

/* SVG 6 (Slide 17): Cuộc đua TOCTOU khi đọc trước MULTI + hai lối ra WATCH và Lua. */
const raceSvg = () => `<svg viewBox="0 0 1110 314" width="1110" height="314" font-family="Arial">
  <defs><marker id="m17" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#c0392b"/></marker></defs>

  <rect x="4" y="6" width="588" height="302" rx="14" fill="#fdf0ee" stroke="#c0392b" stroke-width="2.5"/>
  <text x="298" y="36" text-anchor="middle" font-size="20" font-weight="800" fill="#a52a1d">Why “GET before MULTI” still races</text>

  <rect x="24" y="52" width="388" height="52" rx="9" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <text x="42" y="84" font-size="17" font-weight="700" fill="#245077">1. Client A: <tspan font-family="Menlo,monospace">GET stock</tspan> → <tspan fill="#1f6b40">"1"</tspan></text>

  <line x1="70" y1="106" x2="70" y2="186" stroke="#c0392b" stroke-width="3" stroke-dasharray="6 4" marker-end="url(#m17)"/>

  <rect x="160" y="116" width="412" height="62" rx="9" fill="#fde2e0" stroke="#c0392b" stroke-width="3"/>
  <text x="366" y="142" text-anchor="middle" font-size="17" font-weight="800" fill="#a52a1d">2. Client B buys the last item!</text>
  <text x="366" y="166" text-anchor="middle" font-size="16" font-weight="700" fill="#a52a1d" font-family="Menlo,monospace">DECR stock → 0 (sold out)</text>

  <rect x="24" y="192" width="488" height="64" rx="9" fill="#fff" stroke="#c0392b" stroke-width="2.5"/>
  <text x="42" y="218" font-size="17" font-weight="700" fill="#245077">3. Client A: <tspan font-family="Menlo,monospace">MULTI · DECR stock · EXEC</tspan></text>
  <text x="42" y="244" font-size="17" font-weight="800" fill="#c0392b">→ stock becomes -1 (oversold!)</text>

  <text x="298" y="290" text-anchor="middle" font-size="17" font-weight="700" fill="#a52a1d">The read was OUTSIDE MULTI — stale by EXEC</text>

  <text x="862" y="34" text-anchor="middle" font-size="20" font-weight="800" fill="#262626">Two real exits when you need “if”</text>

  <rect x="618" y="50" width="486" height="118" rx="12" fill="#eef4fa" stroke="#336791" stroke-width="3"/>
  <text x="642" y="82" font-size="20" font-weight="800" fill="#245077">1 · WATCH + MULTI (Lesson 7.2)</text>
  <text x="642" y="110" font-size="17" fill="#333">Optimistic concurrency — no lock held</text>
  <text x="642" y="134" font-size="16" fill="#555">Key changed? EXEC returns nil → retry safely</text>
  <text x="642" y="156" font-size="16" font-weight="700" fill="#336791">Best when contention is low</text>

  <rect x="618" y="186" width="486" height="118" rx="12" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="3"/>
  <text x="642" y="218" font-size="20" font-weight="800" fill="#1f6b40">2 · Lua Script (Lesson 7.3)</text>
  <text x="642" y="246" font-size="17" fill="#333">Read + if + write runs inside Redis server</text>
  <text x="642" y="270" font-size="16" fill="#555">One atomic unit with real branching in 1 RTT</text>
  <text x="642" y="292" font-size="16" font-weight="700" fill="#2f7d4f">Best for conditionals &amp; high contention</text>
</svg>`;

const icShield = iconSvg('<path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/><path d="M9 12l2 2 4-4"/>', '#2f7d4f');
const icNoUndo = iconSvg('<circle cx="12" cy="12" r="9"/><path d="M15 9l-6 6M9 9l6 6"/>', '#c0392b');
const icFork = iconSvg('<circle cx="6" cy="6" r="2.5"/><circle cx="18" cy="6" r="2.5"/><circle cx="12" cy="18" r="2.5"/><path d="M6 8.5v2.5c0 2 6 2 6 4.5M18 8.5v2.5c0 2-6 2-6 4.5"/>', '#e08a1e');
const icExit = iconSvg('<path d="M5 12h14"/><path d="M13 6l6 6-6 6"/>', '#336791');
const icBug = iconSvg('<rect x="7" y="8" width="10" height="10" rx="5"/><path d="M9 5l1.5 3M15 5l-1.5 3M4 13h3M17 13h3M5 9l2.5 1.5M19 9l-2.5 1.5"/>', '#b85a2b');
const icBolt = iconSvg('<polygon points="13 2 4 14 12 14 11 22 20 10 12 10 13 2"/>', '#336791');

export const slides = lamDeck({ chuong: 'Chapter 7 — Atomicity', bai: '7.1' }, [
  /* 1 · Cover */
  {
    cover: true,
    t: 'MULTI/EXEC:<br>a queue, not a transaction',
    sub: 'What Redis guarantees, why there is no rollback,<br>and where you must switch to WATCH or Lua.',
  },

  /* 2 · Learning goals (icards) */
  {
    t: 'What you will get from this lesson',
    body: `${icards([
      [icShield, 'One real guarantee', `<b>Atomic isolation</b>: no other client’s command runs in the middle of your ${c('MULTI/EXEC')} block.`],
      [icNoUndo, 'No rollback — ever', `Why a runtime failure fails only that command and lets the rest of the queue execute.`],
      [icFork, 'Two error kinds', `Queue-time ${c('EXECABORT')} (aborts all) vs runtime type error (leaves a partial result).`],
      [icExit, 'Clear boundaries', `${c('MULTI')} vs pipelining, and why needing ${c('if')} sends you to <b>WATCH</b> (7.2) or <b>Lua</b> (7.3).`],
    ], 2, { fs: 20 })}
    ${box('Core mental model', `Redis calls it a “transaction”, which brings SQL expectations that are mostly wrong. Think of ${c('MULTI/EXEC')} as a <b>queued batch run without interruption</b>.`, 'lam')}
    ${box('Chapter 7 progression', `<b>7.1 MULTI/EXEC</b> (atomic queue, no rollback) → <b>7.2 WATCH</b> (optimistic retry on change) → <b>7.3 Lua</b> (atomic server-side read–decide–write).`, 'xanh')}`,
  },

  /* 3 · Everyday example first (SVG 1) */
  {
    t: 'Everyday example first: a sealed list of orders',
    body: `${sealedQueueSvg()}
    ${two(
      box('What you get', 'Uninterrupted execution on Redis’s single thread — nobody can observe or mutate half your list.', 'xanh'),
      box('What you do NOT get', 'No mid-list branching (you sealed the envelope first) and <b>no rollback</b> if one step fails.', 'do2'),
    )}`,
  },

  /* 4 · SQL vs Redis comparison (bang) */
  {
    t: 'SQL transaction vs Redis MULTI/EXEC',
    body: `${bang(
      ['Property', 'SQL transaction (BEGIN / COMMIT)', 'Redis MULTI / EXEC'],
      [
        ['Isolation', 'Configurable levels (MVCC / locks)', '<b>Complete</b> — single thread runs block uninterrupted'],
        ['When commands run', 'Immediately as you send each query', '<b>Deferred</b> — buffered until ' + c('EXEC')],
        ['Read & branch (' + c('if') + ')', 'Yes — inspect rows, choose next SQL', '<b>No</b> — ' + c('GET') + ' only returns ' + c('QUEUED')],
        ['Runtime error', 'Rolls back or aborts transaction', '<span class="do">No rollback</span> — remaining commands still run'],
        ['Cancel before end', c('ROLLBACK') + ' undoes earlier writes', c('DISCARD') + ' simply drops the unexecuted queue'],
      ],
      { crit: true, co: 20 },
    )}
    ${box('The whole lesson in one line', `Knowing exactly where the line is drawn — <b>isolation yes, rollback no, branching no</b> — prevents the worst Redis bugs.`, '')}`,
  },

  /* 5 · One session required (runRedis + SVG 2) */
  {
    t: 'One session required: per-connection state',
    body: `${runRedis(
`redis-cli MULTI
redis-cli EXEC`,
`OK
(error) ERR EXEC without MULTI`,
      { hlOut: [2] },
    )}
    ${connSvg()}
    ${box('Why it failed', `Each ${c('redis-cli')} command opens a fresh connection. The ${c('MULTI')} queue lives on <b>your TCP connection</b> — keep all commands inside one session.`, 'lam')}`,
  },

  /* 6 · What MULTI/EXEC actually does (real code + real output side-by-side) */
  {
    t: 'What MULTI/EXEC actually does',
    body: `${two(
      redisCli(
`redis-cli <<'EOF'
MULTI
SET account:a 100
SET account:b 50
INCRBY account:a -30
INCRBY account:b 30
EXEC
GET account:a
GET account:b
EOF`,
        { sm: true, hl: [2, 7] },
      ),
      term(
`OK
QUEUED
QUEUED
QUEUED
QUEUED
1) OK
2) OK
3) (integer) 70
4) (integer) 80
"70"
"80"`,
        { sm: true, hl: [2, 3, 4, 5] },
      ),
    )}
    ${two(
      box('Nothing runs while queuing', `Every command between ${c('MULTI')} and ${c('EXEC')} replies ${c('QUEUED')}. Redis buffers them on your connection — data is untouched.`, ''),
      box('One ordered array at EXEC', `${c('EXEC')} runs all 4 commands in one uninterrupted slice and returns replies ${c('1)')}…${c('4)')} in exact order, leaving ${c('70')} and ${c('80')}.`, 'xanh'),
    )}`,
  },

  /* 7 · Four-step lifecycle (flow SVG + steps) */
  {
    t: 'The four-step lifecycle',
    body: `${flow([
      { t: '1 · MULTI', s: 'enters queuing mode', mau: '#336791' },
      { t: '2 · Commands', s: 'buffered → QUEUED', mau: '#e08a1e' },
      { t: '3 · EXEC', s: 'runs uninterrupted', mau: '#2f7d4f' },
      { t: '4 · Replies', s: 'ordered result array', mau: '#b85a2b' },
    ], { h: 132, fs: 21 })}
    ${steps([
      `<b>${c('MULTI')} opens the block</b> — your connection enters queuing mode; nothing touches data yet.`,
      `<b>Commands queue, they do not run</b> — ${c('QUEUED, QUEUED, QUEUED')}. Everything you need to know must be known <i>before</i> ${c('MULTI')}.`,
      `<b>${c('EXEC')} runs the whole queue</b> — Redis is single-threaded (Lesson 1.1), so nothing from other clients interleaves.`,
      `<b>Array of replies in order</b> — answers arrive together after the fact; too late for command 3 to inform command 4 (that is what <b>Lua</b> is for, Lesson 7.3).`,
    ])}`,
  },

  /* 8 · Isolation on Redis single thread (SVG 3) */
  {
    t: 'Isolation on Redis’s single thread',
    body: `${isoSvg()}
    ${box('The one real guarantee', `Because Redis executes commands on a <b>single thread</b>, once ${c('EXEC')} begins, the entire queued batch finishes before any other client’s command starts.`, 'xanh')}`,
  },

  /* 9 · What it does not do: rollback (real code + real output) */
  {
    t: 'What MULTI/EXEC does not do: rollback',
    body: `${two(
      redisCli(
`redis-cli <<'EOF'
SET counter "not-a-number"
MULTI
INCR counter
SET marker "written"
EXEC
GET counter
GET marker
EOF`,
        { sm: true, hl: [4, 5] },
      ),
      term(
`OK
OK
QUEUED
QUEUED
1) (error) ERR value is not an integer or out of range
2) OK
"not-a-number"
"written"`,
        { sm: true, hl: [5, 6, 8] },
      ),
      'r46',
    )}
    ${box('Command 1 failed — command 2 ran anyway', `There is <b>no rollback</b> in Redis — none, not partial, not optional, and no config flag turns it on. ${c('EXEC')} runs every queued command and reports each result independently at its array index.`, 'do2')}
    <p style="margin:0;font-size:21px">Notice ${c('GET marker')} returned <b>${c('"written"')}</b>: if your logic requires “all happen or none happen”, ${c('MULTI')} does <b>not</b> give it to you.</p>`,
  },

  /* 10 · Why Redis refuses rollback (icards + vsd) */
  {
    t: 'Why Redis refuses to support rollback',
    body: `${icards([
      [icBug, 'Official position: programming bugs', `Queuing ${c('INCR')} on a string or ${c('LPUSH')} on a hash is a bug in your code — Redis expects tests to catch it, not runtime undo logic.`],
      [icBolt, 'Simple & fast hot path', `Skipping undo logs and rollback machinery keeps Redis’s single-threaded core predictable and fast.`],
    ], 2, { fs: 20 })}
    ${vsd(
      `<p style="margin:0;font-size:20px">Assuming ${c('MULTI/EXEC')} rolls back like SQL ${c('BEGIN/COMMIT')} when a mid-block command hits the wrong key type.</p>`,
      `<p style="margin:0;font-size:20px">Validate key types in tests, expect partial execution on runtime errors, and design idempotent / atomic steps.</p>`,
      '✗ SQL expectation',
      '✓ Redis reality',
    )}
    ${box('Honest takeaway', 'The Redis designers’ position is defensible — and it is still the single behaviour that surprises engineers most in production.', 'lam')}`,
  },

  /* 11 · Queue-time error: EXECABORT (real code + real output) */
  {
    t: 'Queue-time error: EXECABORT aborts everything',
    body: `${runRedis(
`redis-cli <<'EOF'
MULTI
SET ok 1
NOSUCHCOMMAND foo
EXEC
GET ok
EOF`,
`OK
QUEUED
(error) ERR unknown command 'NOSUCHCOMMAND', with args beginning with: 'foo',
(error) EXECABORT Transaction discarded because of previous errors.
(nil)`,
      { hl: [4], hlOut: [3, 4, 5] },
    )}
    ${two(
      box('Safe failure', `Unknown command or wrong arity flags the connection at queue time → ${c('EXEC')} rejects with <b>${c('EXECABORT')}</b>, so ${c('ok')} stays ${c('(nil)')}.`, 'xanh'),
      box('DISCARD cancels manually', `Send ${c('DISCARD')} instead of ${c('EXEC')} to throw the queue away and return the connection to normal whenever app logic bails mid-build.`, 'lam'),
    )}`,
  },

  /* 12 · Two error kinds, two opposite outcomes (SVG 4 + bang) */
  {
    t: 'Two error kinds, two opposite outcomes',
    body: `${errSvg()}
    ${bang(
      ['Error kind', 'Examples', 'At EXEC', 'Danger & version note'],
      [
        ['Queue-time', 'Unknown command, wrong arity', '<b>EXECABORT</b> — 0 commands run', '<span class="xanh">Safe</span> · arity checked at queue time since <b>Redis 7.0</b>'],
        ['Runtime', c('INCR') + ' on string, ' + c('LPUSH') + ' on hash', 'Failed slot = ' + c('(error)') + ', rest run', '<span class="do">Dangerous</span> — partial result; always validate before queuing'],
      ],
      { crit: true, co: 18 },
    )}`,
  },

  /* 13 · Production trap: silent errors inside reply array (vsd + box) */
  {
    t: 'Production trap: silent errors in the reply array',
    body: `${vsd(
      `${ts(
`const replies = await redis.multi()
  .incr('counter')
  .set('marker', 'written')
  .exec();
// No throw! replies[0] is an Error!`,
        { sm: true, hl: [5] },
      )}<p style="margin:8px 0 0;font-size:19px">Many clients only throw on ${c('EXECABORT')} — a runtime error sits quietly as an ${c('Error')} object inside ${c('replies')}.</p>`,
      `${ts(
`const replies = await redis.multi()
  .incr('counter')
  .set('marker', 'written')
  .exec();
for (const r of replies) {
  if (r instanceof Error) handle(r);
}`,
        { sm: true, hl: [5, 6] },
      )}<p style="margin:8px 0 0;font-size:19px">Check <b>every element</b> of the reply array — and validate key types before queuing.</p>`,
      '✗ Wrong — trusting try/catch alone',
      '✓ Right — inspect every reply element',
    )}
    ${box('Do not rely on version quirks', `Redis 7.0+ catches wrong arity at queue time, whereas older versions let some malformed commands reach ${c('EXEC')}. Always validate inputs before queuing.`, 'lam')}`,
  },

  /* 14 · MULTI vs pipelining (SVG 5 + 3 cards) */
  {
    t: 'MULTI vs pipelining: related, not the same',
    body: `${pipeSvg()}
    ${cards([
      ['Pipelining = network speed', 'Send N commands without waiting per reply (Lesson 1.4). Saves round trips only; other clients <b>can</b> interleave.'],
      ['MULTI = isolation', 'Nothing runs between your commands. Costs a tiny queue overhead; prevents interleaving bugs.'],
      ['You almost always get both', `Real clients pipeline ${c('MULTI … EXEC')} automatically — isolation <b>and</b> 1 round trip at once.`],
    ], 3)}`,
  },

  /* 15 · Choosing pipeline vs MULTI in TypeScript (real TS from bai-web.html) */
  {
    t: 'Choosing pipeline vs MULTI in TypeScript',
    body: `${two(
      cot(
        ts(
`// Key must never exist without its TTL
await redis.multi()
  .hSet(\`sess:\${sid}\`, { user: String(uid) })
  .expire(\`sess:\${sid}\`, 1800)
  .exec();`,
          { sm: true, hl: [2, 3, 4] },
        ),
        box('Isolation matters → MULTI', `Both ${c('HSET')} and ${c('EXPIRE')} run together, pipelined in 1 round trip. The session key never exists without its TTL.`, 'xanh'),
      ),
      cot(
        ts(
`// Isolation does not matter — pipeline
const [views, likes, comments] =
  await Promise.all([
    redis.get(\`views:\${id}\`),
    redis.get(\`likes:\${id}\`),
    redis.get(\`comments:\${id}\`),
  ]);`,
          { sm: true, hl: [3, 4, 5, 6] },
        ),
        box('Independent reads → Pipeline', 'Three unrelated counters for a page render. Interleaving changes nothing — a plain pipeline is enough.', 'lam'),
      ),
    )}
    ${box('Decision test', 'Ask: <i>“Would another client’s command running between step 1 and step 2 cause a correctness bug?”</i> Yes → <b>MULTI</b>. No → plain <b>pipeline</b>.', '')}`,
  },

  /* 16 · The limit of MULTI: cannot read and branch (real code + real output) */
  {
    t: 'The limit of MULTI: you cannot read and branch',
    body: `${two(
      redisCli(
`# Goal: decrement stock only if > 0
redis-cli <<'EOF'
SET stock 1
MULTI
GET stock   # ← returns QUEUED, not "1"
DECR stock  # ← cannot decide to skip
EXEC
GET stock
EOF`,
        { sm: true, hl: [5, 6] },
      ),
      term(
`OK
OK
QUEUED
QUEUED
1) "1"
2) (integer) 0
"0"`,
        { sm: true, hl: [3, 4, 5, 6] },
      ),
      'r64',
    )}
    ${box('Structural limit, not a missing feature', `All commands are queued <b>before any of them run</b>. There is no point inside ${c('MULTI')} where your app can see ${c('"1"')} and decide whether to send ${c('DECR')}.`, 'do2')}
    ${box('And reading before MULTI does not save you', `A ${c('GET')} before ${c('MULTI')} runs outside the block — another client can change ${c('stock')} right before your ${c('EXEC')}.`, 'lam')}`,
  },

  /* 17 · Why read-before-MULTI races & two exits (SVG 6) */
  {
    t: 'Why read-before-MULTI races — and two real exits',
    body: `${raceSvg()}
    ${box('Boundary rule', `The moment you want ${c('if')} inside ${c('MULTI')}, you have hit its boundary: switch to <b>WATCH</b> (7.2) or <b>Lua</b> (7.3) — never a bare read-then-${c('MULTI')}.`, 'xanh')}`,
  },

  /* 18 · Exercise (bang + green answer box + checklist box) */
  {
    t: 'Exercise: predict the outcome',
    body: `${bang(
      ['Case', 'Block / Scenario', 'Predict'],
      [
        ['A', `${c('MULTI')} → ${c('SET a 1')} → ${c('BADCMD x')} → ${c('EXEC')}`, `What does ${c('GET a')} return?`],
        ['B', `${c('SET n "hi"')} → ${c('MULTI')} → ${c('INCR n')} → ${c('SET b 2')} → ${c('EXEC')}`, `What does ${c('GET b')} return?`],
        ['C', `${c('MULTI')} → ${c('SET x 1')} → ${c('DISCARD')}`, `What does ${c('GET x')} return?`],
        ['D', `Set session hash + TTL vs fetch 3 independent dashboard counters`, `Which needs ${c('MULTI')}?`],
      ],
      { crit: true, co: 20 },
    )}
    ${box('Answers',
      `<b>A) ${c('(nil)')}</b> — ${c('BADCMD')} fails at queue time; ${c('EXECABORT')} discards ${c('SET a 1')}.<br>` +
      `<b>B) ${c('"2"')}</b> — ${c('INCR n')} fails at runtime, but <b>no rollback</b> → ${c('SET b 2')} still executes.<br>` +
      `<b>C) ${c('(nil)')}</b> — ${c('DISCARD')} throws away the queued block and resets the connection.<br>` +
      `<b>D) Session + TTL → ${c('MULTI')}</b> (never without TTL); <b>3 counters → plain pipeline</b> (independent).`,
      'xanh',
    )}
    ${box('Fast mental checklist', `When reading any ${c('MULTI')} block, check in order: <b>1)</b> Valid syntax &amp; arity at queue time? <b>2)</b> Valid key types at runtime? <b>3)</b> Does any step need an ${c('if')} on a read?`, 'lam')}`,
  },

  /* 19 · Check yourself */
  {
    t: 'Check yourself',
    giua: true,
    body: `<ol style="font-size:25px">
      <li>What is the <b>one guarantee</b> ${c('MULTI/EXEC')} gives — and which SQL guarantee does it explicitly refuse?</li>
      <li>How does a <b>queue-time error</b> (${c('EXECABORT')}) differ from a <b>runtime error</b> during ${c('EXEC')}?</li>
      <li>Why can’t ${c('MULTI/EXEC')} alone run “decrement stock only if &gt; 0”, and what are Redis’s two solutions?</li>
    </ol>
    ${box('Answers',
      `1) <b>Atomic isolation</b> (no other client interleaves); explicitly <b>no rollback</b>.<br>` +
      `2) Queue-time errors (unknown cmd / bad arity) abort all via ${c('EXECABORT')}; runtime type errors fail only that slot and leave a <b>partial result</b> in the reply array.<br>` +
      `3) Commands queue before running so you cannot read &amp; branch — use <b>WATCH</b> (7.2) for optimistic retry or <b>Lua</b> (7.3) for server-side branching.`,
      'xanh',
    )}`,
  },

  /* 20 · Summary */
  {
    t: 'Summary',
    body: `<ul style="font-size:23px">
      <li><b>One guarantee:</b> ${c('MULTI')} queues commands and ${c('EXEC')} runs them with <b>zero interleaving</b> on Redis’s single thread</li>
      <li><b>No rollback:</b> a runtime error fails only that command — inspect every element of the reply array</li>
      <li><b>Two error kinds:</b> queue-time aborts all (${c('EXECABORT')}); runtime leaves a partial result; ${c('DISCARD')} cancels manually</li>
      <li><b>No branching:</b> you cannot read a value and run ${c('if')} inside ${c('MULTI')} — use <b>WATCH</b> or <b>Lua</b></li>
    </ul>
    <div style="display:flex;flex-wrap:wrap;gap:8px;font-size:19px">${kw('MULTI / EXEC')}${kw('DISCARD')}${kw('Atomic block')}${kw('No rollback')}${kw('EXECABORT')}${kw('Runtime error')}</div>
    ${two(
      box('Next & connected lessons', `<b>7.2 — WATCH</b>: optimistic concurrency &amp; retries<br><b>7.3 — Lua</b>: server-side read–decide–write<br><span class="nho">Connected: Node.js 12.4 — Rate limiting &amp; locks</span>`, 'xanh'),
      box('Practice on Code Lab', `Predict 4 ${c('MULTI')} blocks, fix silent reply-array error handling, and classify isolation needs at <b>cuongthai.com/code-lab/redis</b>`, 'lam'),
    )}`,
  },
]);
