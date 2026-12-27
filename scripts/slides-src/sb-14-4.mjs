/**
 * sb-14-4 — Spring Boot · Chapter 14 · Lesson 14.4 "The transactional outbox" (slide EN, kiểu FU).
 * Nguồn: ngu-canh/bai-web.html. Mọi mã nguồn và output lấy từ lần chạy thật trên LabFlow
 * (Spring Boot 4.1.2, Spring AMQP 4.1.2, PostgreSQL 16, RabbitMQ 4, 1 & 2 instances, 25/11/2026).
 */
import {
  lamDeck, java, sql, yml, ts, term, bang, two, cot, box, steps, cards, icards, iconSvg, flow, kw, vsd, c,
} from './_sb-chung.mjs';

export const deck = {
  key: 'sb-14-4',
  code: 'SB 14.4',
  title: 'The transactional outbox',
  sub: 'Dual writes · outbox table · SKIP LOCKED relay · publisher confirms · idempotent consumers',
};

/* SVG 0 — Ẩn dụ đời thường: phòng giáo vụ (văn thư cẩu thả vs khay chờ gửi). */
const svgOfficeTray = () => `<svg viewBox="0 0 1110 278" width="1110" height="278" font-family="Arial">
  <defs>
    <marker id="otR" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#c0392b"/></marker>
    <marker id="otB" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#b85a2b"/></marker>
    <marker id="otG" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#2f7d4f"/></marker>
  </defs>
  <rect x="4" y="4" width="356" height="270" rx="12" fill="#fdf0ee" stroke="#c0392b" stroke-width="2.5"/>
  <text x="182" y="34" text-anchor="middle" font-size="19" font-weight="800" fill="#b0281a">✗ Careless clerk (dual write)</text>
  <rect x="24" y="48" width="316" height="50" rx="9" fill="#fff" stroke="#e08a1e" stroke-width="2"/>
  <text x="182" y="79" text-anchor="middle" font-size="17" font-weight="700" fill="#b85a2b">1. Drop letter in post box 📮</text>
  <line x1="182" y1="100" x2="182" y2="120" stroke="#c0392b" stroke-width="2.5" marker-end="url(#otR)"/>
  <rect x="24" y="126" width="316" height="50" rx="9" fill="#fff" stroke="#c0392b" stroke-width="2"/>
  <text x="182" y="157" text-anchor="middle" font-size="17" font-weight="700" fill="#b0281a">2. Director refuses approval ✗</text>
  <line x1="182" y1="178" x2="182" y2="196" stroke="#c0392b" stroke-width="2.5" marker-end="url(#otR)"/>
  <rect x="24" y="202" width="316" height="58" rx="9" fill="#c0392b"/>
  <text x="182" y="227" text-anchor="middle" font-size="18" font-weight="800" fill="#fff">Letter is ALREADY GONE!</text>
  <text x="182" y="249" text-anchor="middle" font-size="16" fill="#fde2e0">parents get a false notice</text>

  <rect x="380" y="4" width="726" height="270" rx="12" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="743" y="34" text-anchor="middle" font-size="19" font-weight="800" fill="#1f6b40">✓ Careful clerk — the outbox tray</text>
  <rect x="396" y="48" width="220" height="210" rx="11" fill="#fff" stroke="#2f7d4f" stroke-width="2.5" stroke-dasharray="7 4"/>
  <text x="506" y="72" text-anchor="middle" font-size="17" font-weight="800" fill="#1f6b40">Same folder (one step)</text>
  <rect x="410" y="84" width="192" height="62" rx="8" fill="#eef4fa" stroke="#336791" stroke-width="2"/>
  <text x="506" y="112" text-anchor="middle" font-size="17" font-weight="800" fill="#245077">Approval filed ✓</text>
  <text x="506" y="134" text-anchor="middle" font-size="16" fill="#555">official record</text>
  <rect x="410" y="160" width="192" height="82" rx="8" fill="#fff7ef" stroke="#e08a1e" stroke-width="2.5"/>
  <text x="506" y="192" text-anchor="middle" font-size="17" font-weight="800" fill="#b85a2b">📥 “To post” tray</text>
  <text x="506" y="218" text-anchor="middle" font-size="16" fill="#555">copy of the letter</text>

  <line x1="620" y1="184" x2="682" y2="148" stroke="#b85a2b" stroke-width="3" marker-end="url(#otB)"/>
  <text x="652" y="138" text-anchor="middle" font-size="16" font-weight="700" fill="#b85a2b">daily</text>
  <path d="M776,192 Q706,252 620,218" fill="none" stroke="#2f7d4f" stroke-width="2.5" stroke-dasharray="5 4" marker-end="url(#otG)"/>
  <text x="724" y="256" text-anchor="middle" font-size="16" font-weight="700" fill="#1f6b40">stamp “posted”</text>

  <rect x="688" y="86" width="176" height="104" rx="11" fill="#fff7ef" stroke="#e08a1e" stroke-width="2.5"/>
  <text x="776" y="122" text-anchor="middle" font-size="18" font-weight="800" fill="#b85a2b">Messenger</text>
  <text x="776" y="148" text-anchor="middle" font-size="16" fill="#555">empties tray</text>
  <text x="776" y="172" text-anchor="middle" font-size="16" fill="#555">each afternoon</text>

  <line x1="866" y1="138" x2="908" y2="138" stroke="#b85a2b" stroke-width="3" marker-end="url(#otB)"/>

  <rect x="914" y="72" width="176" height="132" rx="11" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <text x="1002" y="108" text-anchor="middle" font-size="18" font-weight="800" fill="#245077">Post office 📮</text>
  <text x="1002" y="136" text-anchor="middle" font-size="17" font-weight="700" fill="#336791">→ Parents</text>
  <text x="1002" y="166" text-anchor="middle" font-size="16" fill="#555">ignore a letter</text>
  <text x="1002" y="188" text-anchor="middle" font-size="16" fill="#555">already read</text>
</svg>`;

/* SVG 1 — Bài toán ghi hai nơi (Dual write) và 3 vết nứt. */
const svgDualWrite = () => `<svg viewBox="0 0 1110 265" width="1110" height="265" font-family="Arial">
  <defs>
    <marker id="dwArr" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#404040"/></marker>
    <marker id="dwRed" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#c0392b"/></marker>
  </defs>
  <rect x="10" y="72" width="230" height="120" rx="14" fill="#eef4fa" stroke="#336791" stroke-width="3"/>
  <text x="125" y="118" text-anchor="middle" font-size="22" font-weight="800" fill="#245077">LabFlow Service</text>
  <text x="125" y="148" text-anchor="middle" font-size="17" fill="#555" font-family="Menlo,monospace">ghiHaiNoi()</text>
  <text x="125" y="174" text-anchor="middle" font-size="16" fill="#336791" font-weight="700">@Transactional</text>

  <path d="M242,108 L415,62" stroke="#2f7d4f" stroke-width="3.5" fill="none" marker-end="url(#dwArr)"/>
  <text x="322" y="66" text-anchor="middle" font-size="16" font-weight="700" fill="#1f6b40">1. INSERT</text>
  <path d="M242,156 L415,202" stroke="#e08a1e" stroke-width="3.5" fill="none" marker-end="url(#dwArr)"/>
  <text x="322" y="212" text-anchor="middle" font-size="16" font-weight="700" fill="#b85a2b">2. Publish</text>

  <rect x="424" y="14" width="315" height="94" rx="12" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="3"/>
  <text x="581" y="52" text-anchor="middle" font-size="22" font-weight="800" fill="#1f6b40">PostgreSQL</text>
  <text x="581" y="80" text-anchor="middle" font-size="17" fill="#555">table d14_dat · ACID commit / rollback</text>

  <rect x="424" y="156" width="315" height="94" rx="12" fill="#fff7ef" stroke="#e08a1e" stroke-width="3"/>
  <text x="581" y="194" text-anchor="middle" font-size="22" font-weight="800" fill="#b85a2b">RabbitMQ</text>
  <text x="581" y="222" text-anchor="middle" font-size="17" fill="#c0392b" font-weight="700">no shared transaction!</text>

  <line x1="581" y1="112" x2="581" y2="152" stroke="#c0392b" stroke-width="3" stroke-dasharray="6 5"/>
  <rect x="498" y="118" width="166" height="28" rx="6" fill="#fdf0ee" stroke="#c0392b" stroke-width="2"/>
  <text x="581" y="138" text-anchor="middle" font-size="16" font-weight="800" fill="#c0392b">NO SHARED TX</text>

  <line x1="744" y1="60" x2="778" y2="52" stroke="#c0392b" stroke-width="2.5" marker-end="url(#dwRed)"/>
  <line x1="744" y1="132" x2="778" y2="132" stroke="#c0392b" stroke-width="2.5" marker-end="url(#dwRed)"/>
  <line x1="744" y1="204" x2="778" y2="212" stroke="#c0392b" stroke-width="2.5" marker-end="url(#dwRed)"/>

  <rect x="786" y="14" width="314" height="68" rx="10" fill="#fdf0ee" stroke="#e3a59c" stroke-width="2"/>
  <text x="802" y="42" font-size="18" font-weight="800" fill="#b0281a">1. Message overtakes data</text>
  <text x="802" y="66" font-size="16" fill="#555">Consumer runs before DB commit</text>

  <rect x="786" y="98" width="314" height="68" rx="10" fill="#fdf0ee" stroke="#e3a59c" stroke-width="2"/>
  <text x="802" y="126" font-size="18" font-weight="800" fill="#b0281a">2. Ghost message</text>
  <text x="802" y="150" font-size="16" fill="#555">TX rolls back, broker already sent</text>

  <rect x="786" y="182" width="314" height="68" rx="10" fill="#fdf0ee" stroke="#e3a59c" stroke-width="2"/>
  <text x="802" y="210" font-size="18" font-weight="800" fill="#b0281a">3. Broker down → HTTP 500</text>
  <text x="802" y="234" font-size="16" fill="#555">RabbitMQ outage cancels bookings</text>
</svg>`;

/* SVG 2 — Dòng thời gian: tin chạy trước dữ liệu (#1) & tin ma sau rollback (#2). */
const svgRaceGhost = () => `<svg viewBox="0 0 1110 205" width="1110" height="205" font-family="Arial">
  <rect x="4" y="6" width="538" height="192" rx="12" fill="#fff7ef" stroke="#e08a1e" stroke-width="2.5"/>
  <text x="273" y="34" text-anchor="middle" font-size="19" font-weight="800" fill="#b85a2b">1. Booking #1 — Message overtakes commit</text>
  <line x1="30" y1="84" x2="512" y2="84" stroke="#336791" stroke-width="6" stroke-linecap="round"/>
  <circle cx="52" cy="84" r="8" fill="#336791"/><text x="52" y="68" text-anchor="middle" font-size="16" font-weight="700" fill="#245077">INSERT</text>
  <circle cx="148" cy="84" r="8" fill="#e08a1e"/><text x="148" y="68" text-anchor="middle" font-size="16" font-weight="700" fill="#b85a2b">send .117</text>
  <text x="315" y="72" text-anchor="middle" font-size="16" fill="#666">300 ms work…</text>
  <circle cx="480" cy="84" r="9" fill="#2f7d4f"/><text x="480" y="68" text-anchor="middle" font-size="16" font-weight="700" fill="#1f6b40">COMMIT</text>
  <line x1="148" y1="94" x2="218" y2="142" stroke="#c0392b" stroke-width="2.5" stroke-dasharray="5 4"/>
  <rect x="128" y="144" width="380" height="42" rx="8" fill="#fdf0ee" stroke="#c0392b" stroke-width="2"/>
  <text x="318" y="171" text-anchor="middle" font-size="17" font-weight="800" fill="#b0281a">Consumer at .141: DB has #1? false!</text>

  <rect x="568" y="6" width="538" height="192" rx="12" fill="#fdf0ee" stroke="#c0392b" stroke-width="2.5"/>
  <text x="837" y="34" text-anchor="middle" font-size="19" font-weight="800" fill="#b0281a">2. Booking #2 — Ghost message after rollback</text>
  <line x1="594" y1="84" x2="1076" y2="84" stroke="#c0392b" stroke-width="6" stroke-linecap="round"/>
  <circle cx="616" cy="84" r="8" fill="#336791"/><text x="616" y="68" text-anchor="middle" font-size="16" font-weight="700" fill="#245077">INSERT</text>
  <circle cx="712" cy="84" r="8" fill="#e08a1e"/><text x="712" y="68" text-anchor="middle" font-size="16" font-weight="700" fill="#b85a2b">send .498</text>
  <text x="875" y="72" text-anchor="middle" font-size="16" fill="#b0281a">throw error</text>
  <circle cx="1040" cy="84" r="9" fill="#c0392b"/><text x="1032" y="68" text-anchor="middle" font-size="16" font-weight="800" fill="#b0281a">ROLLBACK</text>
  <line x1="712" y1="94" x2="770" y2="142" stroke="#c0392b" stroke-width="2.5" stroke-dasharray="5 4"/>
  <rect x="650" y="144" width="430" height="42" rx="8" fill="#fff" stroke="#c0392b" stroke-width="2"/>
  <text x="865" y="171" text-anchor="middle" font-size="17" font-weight="800" fill="#b0281a">Consumer at .503: ran #2 that NEVER existed!</text>
</svg>`;

/* SVG 3 — Kiến trúc mẫu Transactional Outbox hoàn chỉnh. */
const svgOutboxArch = () => `<svg viewBox="0 0 1110 278" width="1110" height="278" font-family="Arial">
  <defs>
    <marker id="oaB" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#b85a2b"/></marker>
    <marker id="oaG" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#2f7d4f"/></marker>
  </defs>
  <rect x="6" y="70" width="166" height="106" rx="12" fill="#eef4fa" stroke="#336791" stroke-width="3"/>
  <text x="89" y="114" text-anchor="middle" font-size="20" font-weight="800" fill="#245077">App Service</text>
  <text x="89" y="144" text-anchor="middle" font-size="16" fill="#555" font-family="Menlo,monospace">ghiOutbox()</text>

  <line x1="174" y1="123" x2="212" y2="123" stroke="#2f7d4f" stroke-width="3.5" marker-end="url(#oaG)"/>

  <rect x="218" y="10" width="268" height="258" rx="14" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="3" stroke-dasharray="8 5"/>
  <text x="352" y="38" text-anchor="middle" font-size="19" font-weight="800" fill="#1f6b40">PostgreSQL · ONE TX</text>
  <rect x="236" y="54" width="232" height="66" rx="10" fill="#fff" stroke="#2f7d4f" stroke-width="2"/>
  <text x="352" y="82" text-anchor="middle" font-size="18" font-weight="800" fill="#245077" font-family="Menlo,monospace">d14_dat</text>
  <text x="352" y="106" text-anchor="middle" font-size="16" fill="#555">INSERT booking</text>

  <rect x="236" y="138" width="232" height="74" rx="10" fill="#fff7ef" stroke="#e08a1e" stroke-width="2.5"/>
  <text x="352" y="168" text-anchor="middle" font-size="18" font-weight="800" fill="#b85a2b" font-family="Menlo,monospace">d14_outbox</text>
  <text x="352" y="194" text-anchor="middle" font-size="16" fill="#555">payload · sent_at = NULL</text>
  <text x="352" y="246" text-anchor="middle" font-size="16" font-weight="700" fill="#1f6b40">both commit or roll back</text>

  <line x1="488" y1="158" x2="544" y2="128" stroke="#b85a2b" stroke-width="3" marker-end="url(#oaB)"/>
  <text x="515" y="118" text-anchor="middle" font-size="16" font-weight="700" fill="#b85a2b">poll</text>
  <path d="M626,184 Q560,248 486,196" fill="none" stroke="#2f7d4f" stroke-width="2.5" stroke-dasharray="5 4" marker-end="url(#oaG)"/>
  <text x="572" y="254" text-anchor="middle" font-size="16" font-weight="700" fill="#1f6b40">UPDATE sent_at</text>

  <rect x="550" y="66" width="166" height="114" rx="12" fill="#fff7ef" stroke="#e08a1e" stroke-width="3"/>
  <text x="633" y="104" text-anchor="middle" font-size="20" font-weight="800" fill="#b85a2b">Relay</text>
  <text x="633" y="132" text-anchor="middle" font-size="16" fill="#555">every 500 ms</text>
  <text x="633" y="158" text-anchor="middle" font-size="16" font-weight="700" fill="#336791">SKIP LOCKED</text>

  <line x1="718" y1="123" x2="764" y2="123" stroke="#b85a2b" stroke-width="3" marker-end="url(#oaB)"/>
  <text x="741" y="108" text-anchor="middle" font-size="16" font-weight="700" fill="#b85a2b">ACK</text>

  <rect x="770" y="66" width="136" height="114" rx="12" fill="#fdf0ee" stroke="#b85a2b" stroke-width="3"/>
  <text x="838" y="110" text-anchor="middle" font-size="20" font-weight="800" fill="#b85a2b">RabbitMQ</text>
  <text x="838" y="142" text-anchor="middle" font-size="16" fill="#555" font-family="Menlo,monospace">d14.dat</text>

  <line x1="908" y1="123" x2="942" y2="123" stroke="#b85a2b" stroke-width="3" marker-end="url(#oaB)"/>

  <rect x="948" y="48" width="156" height="150" rx="12" fill="#eef4fa" stroke="#336791" stroke-width="3"/>
  <text x="1026" y="88" text-anchor="middle" font-size="20" font-weight="800" fill="#245077">Consumer</text>
  <text x="1026" y="114" text-anchor="middle" font-size="16" fill="#555">Idempotent</text>
  <rect x="960" y="130" width="132" height="52" rx="8" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2"/>
  <text x="1026" y="153" text-anchor="middle" font-size="16" font-weight="700" fill="#1f6b40" font-family="Menlo,monospace">d14_da_xu_ly</text>
  <text x="1026" y="174" text-anchor="middle" font-size="16" fill="#555">dedup PK</text>
</svg>`;

/* SVG 4 — Vòng lặp gửi lại 126 lần vì quên publisher-confirm-type. */
const svgRetryLoop = () => `<svg viewBox="0 0 432 456" width="432" height="456" font-family="Arial">
  <defs>
    <marker id="rlA" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#404040"/></marker>
    <marker id="rlR" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#c0392b"/></marker>
  </defs>
  <rect x="10" y="10" width="322" height="68" rx="11" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <text x="171" y="39" text-anchor="middle" font-size="18" font-weight="800" fill="#245077">1. Relay reads row #1</text>
  <text x="171" y="64" text-anchor="middle" font-size="16" fill="#555">sent_at IS NULL</text>
  <line x1="171" y1="80" x2="171" y2="108" stroke="#404040" stroke-width="3" marker-end="url(#rlA)"/>

  <rect x="10" y="114" width="322" height="68" rx="11" fill="#fff7ef" stroke="#e08a1e" stroke-width="2.5"/>
  <text x="171" y="143" text-anchor="middle" font-size="18" font-weight="800" fill="#b85a2b">2. convertAndSend()</text>
  <text x="171" y="168" text-anchor="middle" font-size="16" fill="#555">RabbitMQ delivers message!</text>
  <line x1="171" y1="184" x2="171" y2="212" stroke="#404040" stroke-width="3" marker-end="url(#rlA)"/>

  <rect x="10" y="218" width="322" height="72" rx="11" fill="#fdf0ee" stroke="#c0392b" stroke-width="2.5"/>
  <text x="171" y="248" text-anchor="middle" font-size="18" font-weight="800" fill="#b0281a">3. waitForConfirmsOrDie()</text>
  <text x="171" y="274" text-anchor="middle" font-size="16" fill="#b0281a">throws Confirms not selected</text>
  <line x1="171" y1="292" x2="171" y2="320" stroke="#c0392b" stroke-width="3" marker-end="url(#rlR)"/>

  <rect x="10" y="326" width="322" height="68" rx="11" fill="#fdf0ee" stroke="#c0392b" stroke-width="2.5"/>
  <text x="171" y="355" text-anchor="middle" font-size="18" font-weight="800" fill="#b0281a">4. DB tx rolls back</text>
  <text x="171" y="380" text-anchor="middle" font-size="16" fill="#555">sent_at stays NULL</text>

  <path d="M334,360 L388,360 L388,44 L340,44" fill="none" stroke="#c0392b" stroke-width="3.5" marker-end="url(#rlR)"/>
  <rect x="342" y="168" width="84" height="62" rx="8" fill="#fdf0ee" stroke="#c0392b" stroke-width="2"/>
  <text x="384" y="195" text-anchor="middle" font-size="16" font-weight="800" fill="#b0281a">500 ms</text>
  <text x="384" y="218" text-anchor="middle" font-size="17" font-weight="800" fill="#b0281a">× 126!</text>

  <text x="216" y="434" text-anchor="middle" font-size="17" font-weight="700" fill="#555">Same booking delivered 126 times in ~1 min</text>
</svg>`;

/* SVG 5 — Hai relay: không khoá vs FOR UPDATE SKIP LOCKED. */
const svgTwoRelays = () => `<svg viewBox="0 0 1110 186" width="1110" height="186" font-family="Arial">
  <defs>
    <marker id="trR" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#c0392b"/></marker>
    <marker id="trG" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#2f7d4f"/></marker>
  </defs>
  <rect x="4" y="4" width="538" height="178" rx="12" fill="#fdf0ee" stroke="#c0392b" stroke-width="2.5"/>
  <text x="273" y="32" text-anchor="middle" font-size="19" font-weight="800" fill="#b0281a">✗ Without lock — both grab the same rows</text>
  <rect x="24" y="50" width="120" height="48" rx="8" fill="#eef4fa" stroke="#336791" stroke-width="2"/>
  <text x="84" y="80" text-anchor="middle" font-size="18" font-weight="800" fill="#245077">Relay A</text>
  <rect x="24" y="114" width="120" height="48" rx="8" fill="#fff7ef" stroke="#e08a1e" stroke-width="2"/>
  <text x="84" y="144" text-anchor="middle" font-size="18" font-weight="800" fill="#b85a2b">Relay B</text>
  <line x1="146" y1="74" x2="210" y2="96" stroke="#c0392b" stroke-width="3" marker-end="url(#trR)"/>
  <line x1="146" y1="138" x2="210" y2="112" stroke="#c0392b" stroke-width="3" marker-end="url(#trR)"/>
  <rect x="218" y="60" width="152" height="88" rx="10" fill="#fff" stroke="#c0392b" stroke-width="2.5"/>
  <text x="294" y="96" text-anchor="middle" font-size="18" font-weight="800" fill="#b0281a">Rows #1..#50</text>
  <text x="294" y="124" text-anchor="middle" font-size="16" fill="#555">read by BOTH!</text>
  <rect x="386" y="72" width="140" height="64" rx="10" fill="#c0392b"/>
  <text x="456" y="100" text-anchor="middle" font-size="17" font-weight="800" fill="#fff">Duplicates</text>
  <text x="456" y="123" text-anchor="middle" font-size="16" fill="#fde2e0">+197 / +150</text>

  <rect x="568" y="4" width="538" height="178" rx="12" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="837" y="32" text-anchor="middle" font-size="19" font-weight="800" fill="#1f6b40">✓ FOR UPDATE SKIP LOCKED — disjoint batches</text>
  <rect x="588" y="50" width="120" height="48" rx="8" fill="#eef4fa" stroke="#336791" stroke-width="2"/>
  <text x="648" y="80" text-anchor="middle" font-size="18" font-weight="800" fill="#245077">Relay A</text>
  <rect x="588" y="114" width="120" height="48" rx="8" fill="#fff7ef" stroke="#e08a1e" stroke-width="2"/>
  <text x="648" y="144" text-anchor="middle" font-size="18" font-weight="800" fill="#b85a2b">Relay B</text>
  <line x1="710" y1="74" x2="770" y2="74" stroke="#2f7d4f" stroke-width="3" marker-end="url(#trG)"/>
  <line x1="710" y1="138" x2="770" y2="138" stroke="#2f7d4f" stroke-width="3" marker-end="url(#trG)"/>
  <rect x="778" y="48" width="160" height="50" rx="8" fill="#fff" stroke="#336791" stroke-width="2"/>
  <text x="858" y="79" text-anchor="middle" font-size="17" font-weight="700" fill="#245077">🔒 #1..#50</text>
  <rect x="778" y="112" width="160" height="50" rx="8" fill="#fff" stroke="#e08a1e" stroke-width="2"/>
  <text x="858" y="143" text-anchor="middle" font-size="17" font-weight="700" fill="#b85a2b">⏭ #51..#100</text>
  <rect x="954" y="72" width="136" height="64" rx="10" fill="#2f7d4f"/>
  <text x="1022" y="100" text-anchor="middle" font-size="17" font-weight="800" fill="#fff">0 duplicates</text>
  <text x="1022" y="123" text-anchor="middle" font-size="16" fill="#d9f2e3">105 + 95 = 200</text>
</svg>`;

/* SVG 6 — Cửa sổ sập JVM giữa lúc gửi và lúc đánh dấu sent_at. */
const svgCrashWindow = () => `<svg viewBox="0 0 1110 154" width="1110" height="154" font-family="Arial">
  <defs>
    <marker id="cwA" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#404040"/></marker>
    <marker id="cwR" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#c0392b"/></marker>
  </defs>
  <rect x="6" y="18" width="234" height="92" rx="12" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <text x="123" y="54" text-anchor="middle" font-size="18" font-weight="800" fill="#245077">1. Publish row #1</text>
  <text x="123" y="84" text-anchor="middle" font-size="16" fill="#555">convertAndSend()</text>
  <line x1="242" y1="64" x2="274" y2="64" stroke="#404040" stroke-width="3" marker-end="url(#cwA)"/>

  <rect x="282" y="18" width="234" height="92" rx="12" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="399" y="54" text-anchor="middle" font-size="18" font-weight="800" fill="#1f6b40">2. Broker confirms</text>
  <text x="399" y="84" text-anchor="middle" font-size="16" fill="#555">1 msg stored in d14.dat</text>
  <line x1="518" y1="64" x2="550" y2="64" stroke="#c0392b" stroke-width="3" marker-end="url(#cwR)"/>

  <rect x="558" y="14" width="236" height="100" rx="12" fill="#fdf0ee" stroke="#c0392b" stroke-width="3.5" stroke-dasharray="7 4"/>
  <text x="676" y="52" text-anchor="middle" font-size="18" font-weight="800" fill="#b0281a">3. JVM halts (137)</text>
  <text x="676" y="82" text-anchor="middle" font-size="16" fill="#b0281a">before UPDATE sent_at</text>
  <text x="676" y="140" text-anchor="middle" font-size="16" font-weight="700" fill="#b0281a">✗ sent_at stays NULL</text>
  <line x1="796" y1="64" x2="828" y2="64" stroke="#c0392b" stroke-width="3" marker-end="url(#cwR)"/>

  <rect x="836" y="18" width="268" height="92" rx="12" fill="#fff7ef" stroke="#e08a1e" stroke-width="2.5"/>
  <text x="970" y="54" text-anchor="middle" font-size="18" font-weight="800" fill="#b85a2b">4. On restart: 2 copies</text>
  <text x="970" y="84" text-anchor="middle" font-size="16" fill="#555">queue copy + relay re-send</text>
</svg>`;

/* Các icon SVG nét mảnh cho icards. */
const icLock = iconSvg('<rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/>', '#336791', 34);
const icCheck = iconSvg('<circle cx="12" cy="12" r="9"/><path d="M8.5 12.5l2.3 2.3 4.7-5.3"/>', '#2f7d4f', 34);
const icClock = iconSvg('<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>', '#e08a1e', 34);
const icIndex = iconSvg('<ellipse cx="12" cy="6" rx="8" ry="3"/><path d="M4 6v6c0 1.7 3.6 3 8 3s8-1.3 8-3V6"/><path d="M4 12v6c0 1.7 3.6 3 8 3s8-1.3 8-3v-6"/>', '#b85a2b', 34);
const icShield = iconSvg('<path d="M12 3l7 3v5c0 5-3.2 8.4-7 10-3.8-1.6-7-5-7-10V6l7-3z"/><path d="M9 12l2 2 4-4"/>', '#2f7d4f', 40);
const icDb = iconSvg('<ellipse cx="12" cy="6" rx="7.5" ry="3"/><path d="M4.5 6v12c0 1.7 3.4 3 7.5 3s7.5-1.3 7.5-3V6"/><path d="M4.5 12c0 1.7 3.4 3 7.5 3s7.5-1.3 7.5-3"/>', '#336791', 40);
const icKey = iconSvg('<circle cx="8" cy="15" r="4"/><path d="M11 12l9-9"/><path d="M17 6l3 3"/><path d="M14.5 8.5l2.5 2.5"/>', '#b85a2b', 40);

export const slides = lamDeck({ chuong: 'Chapter 14 — Background work', bai: '14.4' }, [
  /* 1 — Cover */
  {
    cover: true,
    t: 'The transactional outbox',
    sub: 'Solving dual writes between PostgreSQL and RabbitMQ —<br>with a relay, publisher confirms, and idempotent consumers.',
  },

  /* 2 — Learning goals */
  {
    t: 'What you will get from this lesson',
    to: true,
    giua: true,
    body: `
<ul>
  <li>Why <b>writing to DB + broker</b> in one method breaks 3 ways</li>
  <li>The <b>outbox pattern</b>: same-tx table, relay, and dedup</li>
  <li>Three real relay failures: <b>config</b>, <b>race</b>, and <b>crash</b></li>
  <li><b>Idempotent consumers</b>: at-least-once → effectively once</li>
  <li><b>Spring Modulith</b>, <b>Debezium CDC</b>, security &amp; Node.js</li>
</ul>
${two(
  box('Measured on real servers', 'LabFlow (Spring Boot 4.1.2, Spring AMQP 4.1.2) + PostgreSQL 16 + RabbitMQ 4, 1 and 2 instances.', 'lam'),
  box('The complete contract', '<b>Outbox + confirmed publish + idempotent consumer</b> = effectively once.', 'xanh'),
)}`,
  },

  /* 3 — Everyday picture first */
  {
    t: 'Everyday picture first: the office outbox tray',
    body: `
${svgOfficeTray()}
${two(
  box('If the post office is closed', 'Letters simply wait safely in the tray — approvals never stop because the post office is down.', 'lam'),
  box('If the messenger forgets to stamp one', 'It gets posted twice, so the parents’ side recognises and ignores a letter it already read.', ''),
)}
<p style="margin:0;font-size:21px">That tray is the <b>outbox table</b>; the afternoon messenger is the <b>relay</b>; parents spotting repeats are the <b>idempotent consumer</b>.</p>`,
  },

  /* 4 — The dual-write problem */
  {
    t: 'The dual-write problem',
    body: `
${svgDualWrite()}
<p style="margin:0;font-size:22px">${kw('Dual write', 'updating two systems without a shared transaction')} — ${c('@Transactional')} covers PostgreSQL, <b>not</b> RabbitMQ.</p>
${two(
  box('Why this appears everywhere', 'LabFlow must notify external systems (email, mobile push, analytics) whenever a booking happens.', 'lam'),
  box('Why one method cannot be atomic', 'Database and message broker are two separate systems across a network — a failure between them leaves the two out of sync.', 'do2'),
)}`,
  },

  /* 5 — Naive code */
  {
    t: 'Writing to the DB and broker in one method',
    body: `
${java(`@Transactional
public long ghiHaiNoi(String ten, boolean hong) {
  long id = db.sql("insert into d14_dat (ten) values (?) returning id")
      .param(ten).query(Long.class).single();
  rabbit.convertAndSend("d14", "dat.tao",
      new TinDat(UUID.randomUUID().toString(), id, ten));
  log.info("đã gửi tin cho #{} — giao dịch CHƯA commit", id);
  LichDemo.ngu(300);  // remaining work inside the transaction
  if (hong) throw new IllegalStateException(
      "lỗi sau khi gửi tin ⇒ rollback lượt " + id);
  return id;
}`, { hl: [5, 6, 9, 10] })}
${two(
  box('What most people write first', `Insert booking, call ${c('rabbit.convertAndSend')}, finish the method — all wrapped in ${c('@Transactional')}.`, 'lam'),
  box('Why it breaks immediately', 'RabbitMQ delivers the message right away; it does <b>not</b> wait for PostgreSQL to commit, and cannot roll back a sent message.', 'do2'),
)}`,
  },

  /* 6 — Failures 1 & 2 */
  {
    t: 'Failures 1 & 2: race condition and ghost message',
    body: `
${term(`$ do1 -X POST "$D14/o/thang?ten=nhom3"
HTTP 200 · 457 ms · đã đặt #1
$ do1 -X POST "$D14/o/thang?ten=nhom5&hong=true"
HTTP 500 · 386 ms · {"status":500,"code":"INTERNAL",…}
$ docker logs labflow | grep -E "đã gửi tin|xử lý tin" | gon
13:37:00.117 [nio-8080-exec-1] đã gửi tin cho #1 — giao dịch CHƯA commit
13:37:00.141 [ntContainer#1-1] xử lý tin e230e2be lượt #1 — CSDL có lượt này: false (giao lại: false)
13:37:01.498 [nio-8080-exec-4] đã gửi tin cho #2 — giao dịch CHƯA commit
13:37:01.503 [ntContainer#1-1] xử lý tin 13eef2f1 lượt #2 — CSDL có lượt này: false (giao lại: false)
$ demo → "d14_dat":1, "nhận (lần xử lý)":2, "nhận mà CSDL không có lượt":2`, { sm: true, hl: [7, 9, 10] })}
${svgRaceGhost()}`,
  },

  /* 7 — Failure 3 */
  {
    t: 'Failure 3: a stopped broker cancels bookings',
    body: `
${term(`$ docker stop rabbitmq >/dev/null
$ do1 -X POST "$D14/o/thang?ten=nhom6"
HTTP 500 · 29 ms · {"status":500,"title":"Internal Server Error","code":"INTERNAL",…}
$ do1 -X POST "$D14/o/outbox?ten=nhom7"
HTTP 200 · 18 ms · đã đặt #4
$ psql -c "select id, payload->>'ten' as ten, sent_at from d14_outbox"
  1 | nhom7 | 
$ docker start rabbitmq >/dev/null
13:37:08.751 [ntContainer#1-3] xử lý tin 6df80a37 lượt #4 — CSDL có lượt này: true (giao lại: false)
13:37:08.759 [scheduling-1] relay A đã đẩy 1 tin`, { sm: true, hl: [3, 5, 9] })}
${vsd(
  `<p style="margin:0;font-size:19px">RabbitMQ down ⇒ <b>HTTP 500 in 29 ms</b>.<br>The booking rolls back — the broker decides whether users can book.</p>`,
  `<p style="margin:0;font-size:19px">RabbitMQ down ⇒ <b>HTTP 200 in 18 ms</b>.<br>Row waits in ${c('d14_outbox')}; delivered &lt; 1 s after RabbitMQ restarts.</p>`,
  '✗ Direct send (ghiHaiNoi)',
  '✓ Outbox (ghiOutbox)',
)}
${box('Why @TransactionalEventListener (14.3) is not enough', 'Sending after commit fixes #1 and #2, <b>not #3</b>: if the broker is down or the app dies right after commit, the message is lost forever (Lab 14’s trap version fails this check).', 'do2')}`,
  },

  /* 8 — The outbox pattern */
  {
    t: 'The transactional outbox pattern',
    body: `
${svgOutboxArch()}
${steps([
  `<b>Same-transaction insert:</b> write the event to ${c('d14_outbox')} in the business transaction — same DB ⇒ both commit or neither does.`,
  `<b>Relay:</b> reads unsent rows, publishes to RabbitMQ, waits for <b>broker confirm</b>, then marks ${c('sent_at')}.`,
  `<b>Idempotent consumer:</b> ignores duplicates safely, because the relay guarantees <b>at least once</b>, not exactly once.`,
])}`,
  },

  /* 9 — Schema & writing to outbox */
  {
    t: 'Schema & writing to the outbox table',
    body: `
${sql(`create table d14_outbox (
  id bigint generated by default as identity primary key,
  loai varchar(40) not null,  payload jsonb not null,
  created_at timestamptz not null default now(),  sent_at timestamptz
);
create index d14_outbox_chua_gui on d14_outbox (id) where sent_at is null;
create table d14_da_xu_ly (msg_id varchar(60) primary key, at timestamptz not null default now());`, { sm: true, hl: [4, 6, 7] })}
${java(`@Transactional
public long ghiOutbox(String ten) {
  long id = db.sql("insert into d14_dat (ten) values (?) returning id")
      .param(ten).query(Long.class).single();
  String payload = JSON.writeValueAsString(new TinDat(UUID.randomUUID().toString(), id, ten));
  db.sql("insert into d14_outbox (loai, payload) values ('dat.tao', ?::jsonb)").param(payload).update();
  return id;
}`, { sm: true, hl: [6] })}
${box('Why this is fast and clean', `Zero network call to RabbitMQ during the HTTP request. Partial index ${c('where sent_at is null')} keeps relay scans fast even with millions of old sent rows.`, 'xanh')}`,
  },

  /* 10 — The relay */
  {
    t: 'The relay: poll, confirm, mark sent',
    body: `
${java(`@Scheduled(fixedDelay = 500) void day() {
  Integer n = tx.execute(s -> {
    List<Dong> ds = db.sql("select id, loai, payload::text from d14_outbox where sent_at is null "
        + "order by id limit 50 for update skip locked").query(Dong.class).list();
    for (Dong d : ds) {
      rabbit.invoke(t -> {
        t.convertAndSend("d14", d.loai(), JSON.readValue(d.payload(), TinDat.class));
        t.waitForConfirmsOrDie(5000); return null;  // broker accepted & persisted
      });
      db.sql("update d14_outbox set sent_at = now() where id = ?").param(d.id()).update();
    }
    return ds.size();
  });
}`, { sm: true, hl: [1, 4, 8, 10] })}
${icards([
  [icLock, 'SKIP LOCKED', 'Multiple instances poll in parallel without grabbing the same row.'],
  [icCheck, 'Confirm first', 'waitForConfirmsOrDie ensures the broker accepted it (needs confirm-type=simple).'],
  [icClock, 'fixedDelay = 500', 'Next run starts 500 ms after this batch ends — no overlapping runs.'],
  [icIndex, 'Keep table small', 'Partial index on sent_at IS NULL + nightly job deleting old sent rows.'],
], 4, { fs: 16 })}`,
  },

  /* 11 — Breaking relay 1/3: forgotten setting */
  {
    t: 'Breaking the relay (1/3): one forgotten setting',
    body: two(
      cot(
        term(`## First run: missing publisher-confirm-type
$ demo
{"d14_dat":2,"outbox chưa gửi":1,
 "nhận (lần xử lý)":126,"nhận (tin khác nhau)":3,…}
13:34:47.965 [ntContainer#1-3] xử lý tin 2d9e8b70 lượt #4 …
13:34:48.474 [ntContainer#1-3] xử lý tin 2d9e8b70 lượt #4 …
13:33:46.111 [scheduling-1] Unexpected error occurred in …
java.lang.IllegalStateException: Confirms not selected`, { sm: true, hl: [4, 8] }),
        yml(`spring:
  rabbitmq:
    publisher-confirm-type: simple`, { sm: true, hl: [3] }),
        box('Silent duplicate storm', 'Nothing crashed — just one log error every 500 ms, while <b>1 booking was delivered 126 times</b> in ~1 minute.', 'do2'),
      ),
      svgRetryLoop(),
      'r64',
    ),
  },

  /* 12 — Breaking relay 2/3: two relays racing */
  {
    t: 'Breaking the relay (2/3): two relays racing',
    body: `
${svgTwoRelays()}
${two(
  term(`## With FOR UPDATE SKIP LOCKED (200 bookings)
$ curl -s -X POST "$D14/o/loat?n=200"
đã đặt 200
relay A đẩy 105 tin trong 3 lượt
relay B đẩy 95 tin trong 2 lượt

## Without lock (3 rounds × 200 bookings)
lượt 1: {"dat":200,"xuLy":200,"tinKhacNhau":200}
lượt 2: {"dat":400,"xuLy":597,"tinKhacNhau":400}
lượt 3: {"dat":600,"xuLy":947,"tinKhacNhau":600}`, { sm: true, hl: [4, 5, 9, 10] }),
  cot(
    bang(['Run', 'Lock', 'Bookings → Runs', 'New dup'], [
      ['Locked', 'SKIP LOCKED', '200 → 200', '<span class="xanh">0</span>'],
      ['Round 1', 'None', '200 → 200', '0 (luck!)'],
      ['Round 2', 'None', '400 → 597', '<span class="do">+197</span>'],
      ['Round 3', 'None', '600 → 947', '<span class="do">+150</span>'],
    ], { crit: true, co: 17 }),
    box('Why one test run lies', 'Round 1 without a lock had <b>0 duplicates only by timing luck</b> — testing once would falsely say “works”.', 'do2'),
  ),
)}`,
  },

  /* 13 — Breaking relay 3/3: crash between send and mark */
  {
    t: 'Breaking the relay (3/3): crash between send & mark',
    body: `
${svgCrashWindow()}
${term(`13:39:04.354 [scheduling-1] relay CHẾT ngay sau khi gửi outbox #1 (chưa kịp đánh dấu)
$ docker inspect labflow --format 'ExitCode={{.State.ExitCode}}'
ExitCode=137
$ rabbitmqctl list_queues name messages | grep "d14.dat\\b"
d14.dat	1
## Restart — consumer WITHOUT dedup:
{"d14_dat":1,"outbox chưa gửi":0,"nhận (lần xử lý)":2,"nhận (tin khác nhau)":1,"số lần giao":2}
13:39:20.808 [ntContainer#1-1] xử lý tin efd252a5 lượt #1 — CSDL có lượt này: true (giao lại: false)
13:39:20.832 [ntContainer#1-1] xử lý tin efd252a5 lượt #1 — CSDL có lượt này: true (giao lại: false)`, { sm: true, hl: [3, 5, 7, 8, 9] })}
${box('Unavoidable window', `With ${c('Runtime.getRuntime().halt(137)')} after confirm, ${c('sent_at')} stayed NULL and 1 copy was already in ${c('d14.dat')} — on restart, ${c('efd252a5')} ran <b>twice</b>.`, 'do2')}`,
  },

  /* 14 — Idempotent consumer */
  {
    t: 'Idempotent consumer: harmless duplicates',
    body: `
${java(`@RabbitListener(queues = "d14.dat") @Transactional
public void nhan(TinDat t, @Header(AmqpHeaders.REDELIVERED) boolean giaoLai) {
  if (idem && db.sql("insert into d14_da_xu_ly (msg_id) values (?) on conflict do nothing")
      .param(t.msgId()).update() == 0) {
    log.info("bỏ qua tin {} (đã xử lý) — giao lại: {}", t.msgId().substring(0, 8), giaoLai); return;
  }
  boolean co = db.sql("select count(*) from d14_dat where id = ?")
      .param(t.datId()).query(Integer.class).single() == 1;
  db.sql("insert into d14_nhan (msg_id, dat_id, …) values (?, ?, …)").params(…).update();
}`, { sm: true, hl: [1, 3, 4, 5] })}
${term(`{"d14_dat":1,"outbox chưa gửi":0,"nhận (lần xử lý)":1,"nhận (tin khác nhau)":1,"số lần giao":2}
13:40:10.521 [ntContainer#1-1] xử lý tin a46f4497 lượt #1 — CSDL có lượt này: true (giao lại: false)
13:40:10.574 [scheduling-1] relay A đã đẩy 1 tin
13:40:10.575 [ntContainer#1-1] bỏ qua tin a46f4497 (đã xử lý) — giao lại: false`, { sm: true, hl: [1, 4] })}
${box('The complete contract', '<b>Outbox + confirmed publish + idempotent consumer = effectively once.</b> The dedup insert and the business work share one DB transaction, so “recorded but not done” cannot happen.', 'xanh')}`,
  },

  /* 15 — Other ways to do the same */
  {
    t: 'Other ways to build an outbox',
    body: `
${bang(
  ['Criterion', 'Polling Outbox (DIY)', 'Spring Modulith', 'CDC (Debezium)'],
  [
    ['How it reads', 'Relay polls table every 500 ms', 'Event publication registry (14.3)', 'Tails PostgreSQL WAL log'],
    ['Latency', '~500 ms (fine for alerts)', 'Near-real-time + retry table', 'Milliseconds (streaming)'],
    ['Infrastructure', 'PostgreSQL + broker only', `Same DB + ${c('spring-modulith-events-amqp')}`, 'Debezium Connect + Kafka'],
    ['Code & ops', 'Small (~40 lines), simple ops', 'Least code, framework managed', 'Less app code, heavier ops'],
    ['Idempotent consumer?', '<span class="do">Required</span> (at-least-once)', '<span class="do">Required</span> (at-least-once)', '<span class="do">Required</span> (at-least-once)'],
  ],
  { crit: true, co: 18 },
)}
${two(
  box('Spring Modulith shortcut', `Annotate an event with ${c('@Externalized("labflow.booking::booking.decided")')} — the event registry from Lesson 14.3 acts as the outbox.`, 'lam'),
  box('Why 500 ms polling is plenty', 'Half a second is invisible for emails or push alerts — a tiny price to decouple HTTP requests from broker uptime.', 'xanh'),
)}`,
  },

  /* 16 — Hacker corner */
  {
    t: 'Hacker corner — replays and ghost messages',
    body: `
<p style="margin:0;font-size:21px">Because the outbox makes duplicates normal, your consumer’s idempotency check is also a <b>security control</b>.</p>
${two(
  box('🕵️ Replay attack (outside)', 'If an attacker steals broker credentials (config files — Ch 17), they can <b>re-publish</b> an old “booking approved” or “payment received” event. Without dedup, the consumer acts twice — <b>double approval, double refund, double QR</b>.', 'do2'),
  box('👻 Ghost message (inside)', 'Section 1’s dual-write bug from the inside: a transaction rolled back after publishing, so downstream services trusted a message about a booking that <b>never committed</b>.', 'do2'),
)}
${icards([
  [icShield, '1. Same-tx event ID', 'Record unique event IDs inside the same DB transaction as the side effect.'],
  [icDb, '2. Re-read DB state', 'Look up the authoritative booking by ID instead of blindly trusting the payload.'],
  [icKey, '3. Least-privilege users', 'Use separate broker accounts for publishing vs consuming (Lesson 14.5).'],
], 3, { fs: 18 })}`,
  },

  /* 17 — Compared with Node.js & At work */
  {
    t: 'Compared with Node.js — and at work',
    body: `
${two(
  cot(
    ts(`// Same dual-write bug in Node.js:
await prisma.booking.create({ data });
await channel.publish('d14', 'dat.tao', buf);
// Fix: prisma.$transaction([create, outbox])`, { sm: true, hl: [2, 3] }),
    box('The BullMQ trap in Node', 'Publishing to <b>BullMQ (Redis)</b> instead of an outbox table is still PostgreSQL + Redis — <b>a dual write again</b>. Drain the outbox with a BullMQ repeatable worker instead.', 'do2'),
  ),
  cot(
    box('Interview golden line', '<b style="font-size:21px">“The outbox is a database pattern, not a framework feature.”</b><br>When a design says “save then publish”, ask: <i>what if the process dies between those two lines?</i>', 'lam'),
    box('In LabFlow (Lab 14)', `A sync listener writes the outbox row in the decision transaction; a ${c('SKIP LOCKED')} relay publishes to RabbitMQ; the email worker deduplicates by event ID.`, 'xanh'),
  ),
)}
${flow([
  { t: 'Booking + Outbox', s: 'same DB transaction', mau: '#2f7d4f' },
  { t: 'Relay', s: 'FOR UPDATE SKIP LOCKED', mau: '#e08a1e' },
  { t: 'RabbitMQ', s: 'publisher confirm', mau: '#b85a2b' },
  { t: 'Email Worker', s: 'dedup by event id', mau: '#336791' },
], { h: 132, fs: 21 })}`,
  },

  /* 18 — Practice exercise */
  {
    t: 'Practice: design & debug the outbox',
    body: `
${steps([
  'The relay marks a row sent <b>before</b> publishing it (“to avoid duplicates”). What can go wrong?',
  `Events for one booking must stay ordered (${c('created ⇒ decided')}). Can two ${c('SKIP LOCKED')} relays reorder them? How do you prevent it?`,
  'The outbox grows to <b>50 million sent rows</b> and polling slows down. What two things do you change?',
])}
${cards([
  ['1 · Never mark first', 'A crash after marking and before publishing <b>loses the message forever</b>. You traded harmless duplicates for unrecoverable loss. Always: publish → confirm → mark.'],
  ['2 · Ordering with 2 relays', `<b>Yes:</b> A locks “created” while B skips it and sends “decided” first. Fix: 1 active relay (ShedLock + ${c('order by id')}), or shard by ${c('booking_id % 2')}, plus consumer version checks.`],
  ['3 · 50M sent rows', `1) Add a <b>partial index</b> (${c('where sent_at is null')}) so the relay ignores sent rows. 2) Schedule a <b>batch clean-up job</b> deleting sent rows older than a few days.`],
], 3)}
${box('Production checklist from these 3 traps', '<b>Step order:</b> publish → confirm → mark. &nbsp;<b>Per-booking order:</b> 1 active relay or shard + version check. &nbsp;<b>Table size:</b> partial index + batch delete.', 'xanh')}`,
  },

  /* 19 — Check yourself & Key terms */
  {
    t: 'Check yourself & key terms',
    body: `
<ol style="font-size:21px;gap:6px">
  <li>What is the <b>dual-write problem</b>, and why is ${c('@TransactionalEventListener')} (14.3) not enough?</li>
  <li>How do you run the relay on <b>multiple instances</b> — and what happened in our test without it?</li>
  <li>Can a broker guarantee <b>true exactly-once</b> delivery to your DB? What do you build instead?</li>
</ol>
${box('Answers', `<b>1)</b> Updating DB + broker has no shared tx; after-commit listeners still lose events on broker outage or post-commit crash. <b>2)</b> Claim rows with ${c('FOR UPDATE SKIP LOCKED')} (or leader lock); without it, 3 rounds of 200 gave 0, 197, and 150 duplicates. <b>3)</b> No — combine an <b>at-least-once</b> relay + an <b>idempotent consumer</b> (${c('d14_da_xu_ly')} in the same transaction).`, 'xanh')}
<div style="display:flex;flex-wrap:wrap;gap:8px;margin-top:2px;font-size:19px">
  ${kw('Dual write', '2 systems, no shared tx')}
  ${kw('Transactional outbox', 'event table in same tx')}
  ${kw('Relay', 'poll · confirm · mark')}
  ${kw('Publisher confirm', 'broker persistence ACK')}
  ${kw('Idempotent consumer', 'dedup PK in same tx')}
  ${kw('CDC', 'WAL stream (Debezium)')}
</div>`,
  },

  /* 20 — Summary */
  {
    t: 'Summary',
    giua: true,
    body: `
<ul style="font-size:22px">
  <li><b>Direct send in tx:</b> message arrived before commit, rolled-back booking still sent a ghost message, stopped broker turned bookings into 500s</li>
  <li><b>Outbox:</b> <b>HTTP 200 in 18 ms</b> with RabbitMQ down; delivered &lt; 1 s after broker returned</li>
  <li><b>Missing ${c('publisher-confirm-type')}:</b> 1 booking delivered <b>126 times</b> in ~1 minute</li>
  <li><b>Two relays:</b> ${c('SKIP LOCKED')} = <b>0 dup</b>; without lock = <b>0 / 197 / 150</b> across 3 rounds</li>
  <li><b>Crash after send (${c('ExitCode=137')}):</b> duplicate delivered; ${c('d14_da_xu_ly')} made it harmless</li>
</ul>
${box('The formula to remember', '<b>Outbox table (same tx) + confirmed relay (SKIP LOCKED) + idempotent consumer (dedup PK) = effectively once.</b>', 'xanh')}
${box('Next & go deeper', 'Next: <b>Lesson 14.5 — RabbitMQ in production</b> (retries, DLQ, prefetch, least-privilege broker users).<br>Docs: <b>microservices.io</b> (Transactional outbox) · <b>Spring Modulith</b> (@Externalized) · <b>Spring AMQP</b> (Publisher Confirms).', 'lam')}`,
  },
]);
