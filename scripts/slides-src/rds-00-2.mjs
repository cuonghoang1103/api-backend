/**
 * rds-00-2 — Redis · Section 0 · Lesson 0.2 "Getting Redis running" (slide EN, kiểu FU, 29/11/2026).
 * Nguồn: ngu-canh/bai-web.html (Section 0 · Lesson 0.2). Mọi lệnh & output đều lấy nguyên từ bài web (chạy thật trên Redis 7.4.1).
 */
import {
  lamDeck, redisCli, runRedis, bang, two, box, steps,
  icards, iconSvg, hub, flow, vsd, c, cap,
} from './_rds-chung.mjs';

export const deck = {
  key: 'rds-00-2',
  code: 'RDS 0.2',
  title: 'Getting Redis running',
  sub: 'Docker · native install · redis-cli · the 4 day-one settings',
};

const T = 'terminal · redis-cli · Redis 7.4';

/* SVG 1: Ẩn dụ đời thường — 20 giây bật công tắc vs 60 giây kiểm tra 4 thứ an toàn. */
const shopMetaphor = () => `<svg viewBox="0 0 1110 258" width="1110" height="258" font-family="Arial">
  <defs>
    <marker id="ar1" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto">
      <path d="M0,0 L10,5 L0,10 z" fill="#b85a2b"/>
    </marker>
  </defs>
  <rect x="8" y="8" width="342" height="242" rx="14" fill="#eef4fa" stroke="#336791" stroke-width="3"/>
  <text x="179" y="42" text-anchor="middle" font-size="22" font-weight="800" fill="#245077">20s: start the binary</text>
  <rect x="44" y="60" width="270" height="74" rx="10" fill="#fff" stroke="#336791" stroke-width="2"/>
  <text x="179" y="92" text-anchor="middle" font-size="22" font-weight="800" fill="#336791" font-family="Menlo,monospace">redis-server</text>
  <text x="179" y="120" text-anchor="middle" font-size="17" fill="#555">1 binary · 0 dependencies</text>
  <text x="179" y="170" text-anchor="middle" font-size="16" fill="#245077" font-family="Menlo,monospace">docker run … redis:7.4-alpine</text>
  <text x="179" y="204" text-anchor="middle" font-size="18" font-weight="700" fill="#404040">Installing is refreshingly boring</text>
  <text x="179" y="230" text-anchor="middle" font-size="17" fill="#666">— it starts in seconds.</text>

  <line x1="360" y1="130" x2="432" y2="130" stroke="#b85a2b" stroke-width="4" marker-end="url(#ar1)"/>
  <text x="396" y="112" text-anchor="middle" font-size="17" font-weight="800" fill="#b85a2b">+ 60s</text>

  <rect x="442" y="8" width="660" height="242" rx="14" fill="#fff7ef" stroke="#e08a1e" stroke-width="3"/>
  <text x="772" y="40" text-anchor="middle" font-size="22" font-weight="800" fill="#b85a2b">The 4 checks before opening the door</text>

  <rect x="464" y="56" width="300" height="84" rx="10" fill="#fff" stroke="#c0392b" stroke-width="2.5"/>
  <text x="614" y="89" text-anchor="middle" font-size="19" font-weight="800" fill="#c0392b">1. Lock the front door</text>
  <text x="614" y="118" text-anchor="middle" font-size="16" fill="#555">127.0.0.1 bind + password / ACL</text>

  <rect x="782" y="56" width="300" height="84" rx="10" fill="#fff" stroke="#e08a1e" stroke-width="2.5"/>
  <text x="932" y="89" text-anchor="middle" font-size="19" font-weight="800" fill="#b85a2b">2. Cap the meter</text>
  <text x="932" y="118" text-anchor="middle" font-size="16" fill="#555">maxmemory + eviction policy</text>

  <rect x="464" y="152" width="300" height="84" rx="10" fill="#fff" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="614" y="185" text-anchor="middle" font-size="19" font-weight="800" fill="#1f6b40">3. Safe vs sticky notes</text>
  <text x="614" y="214" text-anchor="middle" font-size="16" fill="#555">appendonly (AOF) or pure cache</text>

  <rect x="782" y="152" width="300" height="84" rx="10" fill="#fff" stroke="#336791" stroke-width="2.5"/>
  <text x="932" y="185" text-anchor="middle" font-size="19" font-weight="800" fill="#245077">4. Guard the kill switch</text>
  <text x="932" y="214" text-anchor="middle" font-size="16" fill="#555">restrict FLUSHALL, KEYS, CONFIG</text>
</svg>`;

/* SVG 2: Docker -p 6379:6379 đi vòng qua UFW vs -p 127.0.0.1:6379:6379. */
const dockerFirewall = () => `<svg viewBox="0 0 1110 304" width="1110" height="304" font-family="Arial">
  <defs>
    <marker id="arR" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto">
      <path d="M0,0 L10,5 L0,10 z" fill="#c0392b"/>
    </marker>
    <marker id="arG" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto">
      <path d="M0,0 L10,5 L0,10 z" fill="#2f7d4f"/>
    </marker>
  </defs>

  <!-- Dangerous lane -->
  <rect x="6" y="4" width="1098" height="152" rx="12" fill="#fdf0ee" stroke="#c0392b" stroke-width="2.5"/>
  <text x="24" y="29" font-size="17" font-weight="800" fill="#b0281a">DANGEROUS:  -p 6379:6379  (publishes on every interface — 0.0.0.0)</text>

  <rect x="24" y="74" width="188" height="72" rx="10" fill="#fff" stroke="#c0392b" stroke-width="2"/>
  <text x="118" y="106" text-anchor="middle" font-size="19" font-weight="800" fill="#b0281a">Internet</text>
  <text x="118" y="130" text-anchor="middle" font-size="16" fill="#555">port scanners</text>

  <rect x="274" y="86" width="196" height="60" rx="10" fill="#f5f5f5" stroke="#999" stroke-width="2" stroke-dasharray="6 4"/>
  <text x="372" y="112" text-anchor="middle" font-size="17" font-weight="700" fill="#777">UFW Firewall</text>
  <text x="372" y="134" text-anchor="middle" font-size="16" font-weight="700" fill="#c0392b">skipped by Docker</text>

  <path d="M212,86 Q372,48 526,86" fill="none" stroke="#c0392b" stroke-width="3.5" marker-end="url(#arR)"/>
  <text x="372" y="56" text-anchor="middle" font-size="16" font-weight="800" fill="#c0392b">bypasses UFW</text>

  <rect x="532" y="74" width="236" height="72" rx="10" fill="#fff" stroke="#c0392b" stroke-width="2"/>
  <text x="650" y="104" text-anchor="middle" font-size="19" font-weight="800" fill="#404040">Docker NAT</text>
  <text x="650" y="130" text-anchor="middle" font-size="16" fill="#b0281a" font-family="Menlo,monospace">0.0.0.0:6379 → :6379</text>

  <line x1="768" y1="110" x2="824" y2="110" stroke="#c0392b" stroke-width="3.5" marker-end="url(#arR)"/>

  <rect x="830" y="74" width="256" height="72" rx="10" fill="#c0392b"/>
  <text x="958" y="105" text-anchor="middle" font-size="19" font-weight="800" fill="#fff">Redis (no password)</text>
  <text x="958" y="131" text-anchor="middle" font-size="16" fill="#fde2e0">compromised in hours</text>

  <!-- Safe lane -->
  <rect x="6" y="168" width="1098" height="132" rx="12" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="24" y="194" font-size="17" font-weight="800" fill="#1f6b40">SAFE:  -p 127.0.0.1:6379:6379  (bound to loopback only)</text>

  <rect x="24" y="212" width="182" height="74" rx="10" fill="#fff" stroke="#c0392b" stroke-width="2"/>
  <text x="115" y="244" text-anchor="middle" font-size="19" font-weight="800" fill="#b0281a">Internet</text>
  <text x="115" y="269" text-anchor="middle" font-size="16" fill="#555">external traffic</text>

  <line x1="206" y1="249" x2="294" y2="249" stroke="#c0392b" stroke-width="3.5"/>
  <line x1="284" y1="235" x2="308" y2="263" stroke="#c0392b" stroke-width="4.5"/>
  <line x1="308" y1="235" x2="284" y2="263" stroke="#c0392b" stroke-width="4.5"/>
  <text x="250" y="226" text-anchor="middle" font-size="16" font-weight="800" fill="#c0392b">BLOCKED</text>

  <rect x="336" y="212" width="218" height="74" rx="10" fill="#fff" stroke="#336791" stroke-width="2.5"/>
  <text x="445" y="244" text-anchor="middle" font-size="19" font-weight="800" fill="#245077">Local app / CLI</text>
  <text x="445" y="269" text-anchor="middle" font-size="16" fill="#555">same host only</text>

  <line x1="554" y1="249" x2="610" y2="249" stroke="#2f7d4f" stroke-width="3.5" marker-end="url(#arG)"/>

  <rect x="616" y="212" width="222" height="74" rx="10" fill="#fff" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="727" y="243" text-anchor="middle" font-size="19" font-weight="800" fill="#1f6b40">Loopback</text>
  <text x="727" y="269" text-anchor="middle" font-size="16" fill="#1f6b40" font-family="Menlo,monospace">127.0.0.1:6379</text>

  <line x1="838" y1="249" x2="884" y2="249" stroke="#2f7d4f" stroke-width="3.5" marker-end="url(#arG)"/>

  <rect x="890" y="212" width="196" height="74" rx="10" fill="#2f7d4f"/>
  <text x="988" y="244" text-anchor="middle" font-size="20" font-weight="800" fill="#fff">Redis</text>
  <text x="988" y="269" text-anchor="middle" font-size="16" fill="#ddf3e5">local &amp; protected</text>
</svg>`;

/* SVG 3: Thang phiên bản Redis 6.x → 7.0 (mức sàn) → 7.4 (khoá này). */
const versionBar = () => `<svg viewBox="0 0 1110 124" width="1110" height="124" font-family="Arial">
  <line x1="80" y1="54" x2="1030" y2="54" stroke="#b85a2b" stroke-width="5" stroke-linecap="round"/>
  <path d="M1030,44 L1052,54 L1030,64 z" fill="#b85a2b"/>

  <circle cx="190" cy="54" r="14" fill="#fff" stroke="#e08a1e" stroke-width="5"/>
  <text x="190" y="28" text-anchor="middle" font-size="20" font-weight="800" fill="#b85a2b">Redis 6.x</text>
  <text x="190" y="88" text-anchor="middle" font-size="17" fill="#404040">most of course still applies</text>
  <text x="190" y="112" text-anchor="middle" font-size="16" fill="#666">(differences noted per lesson)</text>

  <circle cx="555" cy="54" r="14" fill="#fff" stroke="#336791" stroke-width="5"/>
  <text x="555" y="28" text-anchor="middle" font-size="20" font-weight="800" fill="#245077">Redis 7.0 — floor</text>
  <text x="555" y="88" text-anchor="middle" font-size="17" fill="#404040">Functions introduced</text>
  <text x="555" y="112" text-anchor="middle" font-size="16" fill="#666">minimum version recommended</text>

  <circle cx="910" cy="54" r="15" fill="#2f7d4f" stroke="#2f7d4f" stroke-width="4"/>
  <text x="910" y="28" text-anchor="middle" font-size="20" font-weight="800" fill="#1f6b40">Redis 7.4 — this course</text>
  <text x="910" y="88" text-anchor="middle" font-size="17" fill="#404040">hash-field TTL added</text>
  <text x="910" y="112" text-anchor="middle" font-size="16" fill="#666">official APT &amp; redis:7.4-alpine</text>
</svg>`;

/* SVG 5: Vòng đời CONFIG SET (RAM) vs CONFIG REWRITE (redis.conf). */
const configLifecycle = () => `<svg viewBox="0 0 1110 166" width="1110" height="166" font-family="Arial">
  <defs>
    <marker id="arB" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto">
      <path d="M0,0 L10,5 L0,10 z" fill="#336791"/>
    </marker>
    <marker id="arG2" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto">
      <path d="M0,0 L10,5 L0,10 z" fill="#2f7d4f"/>
    </marker>
  </defs>

  <rect x="8" y="12" width="234" height="142" rx="12" fill="#fff7ef" stroke="#e08a1e" stroke-width="2.5"/>
  <text x="125" y="48" text-anchor="middle" font-size="20" font-weight="800" fill="#b85a2b">1 · CONFIG SET</text>
  <text x="125" y="84" text-anchor="middle" font-size="16" font-weight="700" fill="#404040" font-family="Menlo,monospace">maxmemory 512mb</text>
  <text x="125" y="118" text-anchor="middle" font-size="16" fill="#555">takes effect instantly</text>
  <text x="125" y="140" text-anchor="middle" font-size="16" fill="#555">without a restart</text>

  <line x1="244" y1="82" x2="348" y2="82" stroke="#336791" stroke-width="3.5" marker-end="url(#arB)"/>
  <text x="290" y="62" text-anchor="middle" font-size="16" font-weight="700" fill="#245077">RAM only</text>

  <rect x="354" y="12" width="310" height="142" rx="12" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <text x="509" y="48" text-anchor="middle" font-size="20" font-weight="800" fill="#245077">Running Server (RAM)</text>
  <text x="509" y="84" text-anchor="middle" font-size="17" font-weight="700" fill="#1f6b40" font-family="Menlo,monospace">maxmemory = 536870912</text>
  <text x="509" y="118" text-anchor="middle" font-size="16" font-weight="700" fill="#c0392b">Forget step 2 → vanishes</text>
  <text x="509" y="140" text-anchor="middle" font-size="16" fill="#c0392b">on the next restart!</text>

  <line x1="666" y1="82" x2="824" y2="82" stroke="#2f7d4f" stroke-width="3.5" marker-end="url(#arG2)"/>
  <text x="738" y="62" text-anchor="middle" font-size="16" font-weight="800" fill="#1f6b40" font-family="Menlo,monospace">CONFIG REWRITE</text>
  <text x="738" y="106" text-anchor="middle" font-size="16" fill="#555">writes to disk</text>

  <rect x="830" y="12" width="272" height="142" rx="12" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="966" y="48" text-anchor="middle" font-size="20" font-weight="800" fill="#1f6b40">2 · redis.conf (Disk)</text>
  <text x="966" y="84" text-anchor="middle" font-size="17" font-weight="700" fill="#1f6b40" font-family="Menlo,monospace">maxmemory 512mb</text>
  <text x="966" y="118" text-anchor="middle" font-size="16" font-weight="700" fill="#1f6b40">Survives restarts</text>
  <text x="966" y="140" text-anchor="middle" font-size="16" fill="#666">Errors if no config file</text>
</svg>`;

/* SVG 6: Góc hacker — Redis mở toang thành SSH shell. */
const attackChain = () => `<svg viewBox="0 0 1110 256" width="1110" height="256" font-family="Arial">
  <defs>
    <marker id="arD" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto">
      <path d="M0,0 L10,5 L0,10 z" fill="#c0392b"/>
    </marker>
  </defs>

  <rect x="4" y="10" width="244" height="190" rx="12" fill="#fff7ef" stroke="#e08a1e" stroke-width="2.5"/>
  <rect x="18" y="22" width="84" height="26" rx="5" fill="#e08a1e"/>
  <text x="60" y="40" text-anchor="middle" font-size="16" font-weight="800" fill="#fff">STEP 1</text>
  <text x="126" y="82" text-anchor="middle" font-size="21" font-weight="800" fill="#b85a2b">Exposed :6379</text>
  <text x="126" y="118" text-anchor="middle" font-size="17" fill="#404040">No password +</text>
  <text x="126" y="144" text-anchor="middle" font-size="16" fill="#b0281a" font-family="Menlo,monospace">bind 0.0.0.0</text>
  <text x="126" y="172" text-anchor="middle" font-size="16" fill="#666">(or -p 6379:6379)</text>

  <line x1="248" y1="105" x2="284" y2="105" stroke="#c0392b" stroke-width="3.5" marker-end="url(#arD)"/>

  <rect x="290" y="10" width="244" height="190" rx="12" fill="#fdf0ee" stroke="#d35400" stroke-width="2.5"/>
  <rect x="304" y="22" width="84" height="26" rx="5" fill="#d35400"/>
  <text x="346" y="40" text-anchor="middle" font-size="16" font-weight="800" fill="#fff">STEP 2</text>
  <text x="412" y="82" text-anchor="middle" font-size="21" font-weight="800" fill="#b84200">Bot connects</text>
  <text x="412" y="118" text-anchor="middle" font-size="17" fill="#404040">Internet scanners</text>
  <text x="412" y="144" text-anchor="middle" font-size="17" fill="#404040">find open instances</text>
  <text x="412" y="172" text-anchor="middle" font-size="17" font-weight="700" fill="#c0392b">within hours</text>

  <line x1="534" y1="105" x2="570" y2="105" stroke="#c0392b" stroke-width="3.5" marker-end="url(#arD)"/>

  <rect x="576" y="10" width="244" height="190" rx="12" fill="#fdf0ee" stroke="#c0392b" stroke-width="2.5"/>
  <rect x="590" y="22" width="84" height="26" rx="5" fill="#c0392b"/>
  <text x="632" y="40" text-anchor="middle" font-size="16" font-weight="800" fill="#fff">STEP 3</text>
  <text x="698" y="82" text-anchor="middle" font-size="20" font-weight="800" fill="#b0281a">Redirect dump</text>
  <text x="698" y="118" text-anchor="middle" font-size="17" fill="#404040">Write dump file into</text>
  <text x="698" y="144" text-anchor="middle" font-size="16" font-weight="700" fill="#b0281a" font-family="Menlo,monospace">~/.ssh/</text>
  <text x="698" y="172" text-anchor="middle" font-size="16" font-weight="700" fill="#b0281a" font-family="Menlo,monospace">authorized_keys</text>

  <line x1="820" y1="105" x2="856" y2="105" stroke="#c0392b" stroke-width="3.5" marker-end="url(#arD)"/>

  <rect x="862" y="10" width="244" height="190" rx="12" fill="#a52a1d"/>
  <rect x="876" y="22" width="84" height="26" rx="5" fill="#fff"/>
  <text x="918" y="40" text-anchor="middle" font-size="16" font-weight="800" fill="#a52a1d">STEP 4</text>
  <text x="984" y="82" text-anchor="middle" font-size="21" font-weight="800" fill="#fff">Remote Shell</text>
  <text x="984" y="118" text-anchor="middle" font-size="17" fill="#fde2e0">Attacker SSHs in</text>
  <text x="984" y="144" text-anchor="middle" font-size="17" fill="#fde2e0">with their own key:</text>
  <text x="984" y="172" text-anchor="middle" font-size="18" font-weight="800" fill="#ffd54f">cache → shell</text>

  <rect x="4" y="212" width="1102" height="38" rx="8" fill="#fdf0ee" stroke="#e3a59c" stroke-width="1.5"/>
  <text x="555" y="237" text-anchor="middle" font-size="17" font-weight="700" fill="#a52a1d">Protected mode (since Redis 3.2) blocks external clients ONLY until someone sets bind 0.0.0.0!</text>
</svg>`;

/* Thin-stroke 1-color icons for icards */
const icLock = (m) => iconSvg('<rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/>', m);
const icGauge = (m) => iconSvg('<path d="M12 14l4-4"/><path d="M3.34 19a10 10 0 1 1 17.32 0"/>', m);
const icDisk = (m) => iconSvg('<ellipse cx="12" cy="6" rx="8" ry="3"/><path d="M4 6v6c0 1.66 3.58 3 8 3s8-1.34 8-3V6"/><path d="M4 12v6c0 1.66 3.58 3 8 3s8-1.34 8-3v-6"/>', m);
const icShield = (m) => iconSvg('<path d="M12 3l8 4v5c0 5-3.5 8.5-8 9-4.5-.5-8-4-8-9V7l8-4z"/><path d="M12 9v4"/><path d="M12 16h.01"/>', m);
const icFolder = (m) => iconSvg('<path d="M3 7a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V7z"/>', m);
const icSave = (m) => iconSvg('<path d="M19 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11l5 5v11a2 2 0 0 1-2 2z"/><path d="M17 21v-8H7v8"/><path d="M7 3v5h8"/>', m);

export const slides = lamDeck({ chuong: 'Section 0 — What Redis solves', bai: '0.2' }, [
  /* 1. Cover */
  {
    cover: true,
    t: 'Getting Redis running',
    sub: 'Twenty seconds to start it — and the four settings<br>that keep it from surprising you later.',
  },

  /* 2. Learning goals */
  {
    t: 'What you will get from this lesson',
    to: true,
    giua: true,
    body: `
${steps([
  'Start Redis in <b>20 seconds</b> with Docker — and keep it off the public internet with ' + c('127.0.0.1:'),
  'Install directly on <b>Linux, macOS, or Windows (WSL2)</b> — and pick Docker vs native vs managed',
  'Master essential <b>redis-cli</b> flags — and avoid the two flags that hurt production',
  'Verify a live instance with ' + c('PING') + ', ' + c('SET') + ', ' + c('TTL') + ', and ' + c('INFO memory'),
  'Apply the <b>4 day-one settings</b> and persist live edits with ' + c('CONFIG REWRITE'),
])}
${box('Core idea', 'Redis is <b>one binary with no dependencies</b>. Starting it is easy; the real craft is the <b>one-minute setup</b> that prevents OOM crashes, lost config, and open-port breaches.', 'lam')}`,
  },

  /* 3. Everyday metaphor first */
  {
    t: 'Everyday example first: 20 seconds vs 1 minute',
    body: `
${shopMetaphor()}
<p style="font-size:22px;margin:0">Starting Redis is like flipping the main breaker in a new shop — the lights come on immediately. What separates <b>“it started”</b> from <b>“it will not surprise you later”</b> are four quick checks before you let traffic in.</p>
${two(
  box('Why install is boring', 'Zero runtime dependencies — one self-contained binary runs the same way in Docker, on Linux, or on macOS.', 'xanh'),
  box('Where surprises hide', 'Out of the box: no password, no memory cap, default snapshotting, and ' + c('FLUSHALL') + ' wide open.', 'do2'),
)}`,
  },

  /* 4. Docker in twenty seconds */
  {
    t: 'Docker, in twenty seconds',
    body: `
${runRedis(
  `docker run -d --name redis -p 127.0.0.1:6379:6379 redis:7.4-alpine
docker exec -it redis redis-cli PING
docker exec -it redis redis-cli INFO server | grep -E 'redis_version|os|multiplexing'`,
  `PONG
redis_version:7.4.1
os:Linux 6.8.0-45-generic x86_64
multiplexing_api:epoll`,
  { title: T, hl: [1], hlOut: [1, 2] },
)}
<ul style="font-size:21px">
  <li>${c('redis:7.4-alpine')} pulls a tiny official image running <b>Redis 7.4.1</b> on Linux with ${c('epoll')} event multiplexing</li>
  <li>${c('redis-cli PING')} → <b>PONG</b> confirms the server is listening and answering commands</li>
</ul>
${box('Notice 127.0.0.1: in front of the port', 'Never skip ' + c('127.0.0.1:') + ' on a machine with a public IP — the next slide shows why a bare ' + c('-p 6379:6379') + ' defeats your firewall.', 'xanh')}`,
  },

  /* 5. Why 127.0.0.1: matters (Docker bypasses UFW) */
  {
    t: 'Why 127.0.0.1: matters — Docker bypasses UFW',
    body: `
${dockerFirewall()}
${vsd(
  `<p style="font-size:19px;margin:0">${c('-p 6379:6379')}</p><p style="font-size:18px;margin:6px 0 0">Publishes Redis on <b>every host interface</b>. Docker’s iptables rules bypass UFW completely → open to the internet. Scanners compromise an open Redis <b>within hours</b>.</p>`,
  `<p style="font-size:19px;margin:0">${c('-p 127.0.0.1:6379:6379')}</p><p style="font-size:18px;margin:6px 0 0">Binds to <b>loopback only</b>. Only local apps can reach it — bind to loopback always, unless you have a specific reason <b>and</b> a password.</p>`,
  '✗ Open to the internet',
  '✓ Loopback only',
)}`,
  },

  /* 6. A persistent, size-capped Redis container */
  {
    t: 'A persistent, size-capped Redis you can keep',
    body: `
${runRedis(
  `# A persistent, size-capped Redis you can actually keep
docker run -d --name redis \\
  -p 127.0.0.1:6379:6379 \\
  -v redis-data:/data \\
  redis:7.4-alpine redis-server \\
    --appendonly yes \\
    --maxmemory 256mb \\
    --maxmemory-policy allkeys-lru
docker exec redis redis-cli CONFIG GET maxmemory-policy`,
  `1) "maxmemory-policy"
2) "allkeys-lru"`,
  { title: T, hl: [4, 6, 7, 8], hlOut: [2] },
)}
${icards([
  [icFolder('#336791'), 'Named volume', c('-v redis-data:/data') + ' keeps data across container restarts (Docker Ch. 7).'],
  [icSave('#2f7d4f'), 'AOF persistence', c('--appendonly yes') + ' writes an append-only log for real durability.'],
  [icGauge('#e08a1e'), 'RAM cap + eviction', c('256mb') + ' + ' + c('allkeys-lru') + ' evicts old keys instead of crashing with OOM.'],
], 3, { fs: 18 })}`,
  },

  /* 7. Installing directly */
  {
    t: 'Installing Redis directly: Linux, macOS, Windows',
    body: `
${runRedis(
  `# Debian / Ubuntu — the official APT repository, not the distro's old package
curl -fsSL https://packages.redis.io/gpg | sudo gpg --dearmor -o /usr/share/keyrings/redis.gpg
echo "deb [signed-by=/usr/share/keyrings/redis.gpg] https://packages.redis.io/deb $(lsb_release -cs) main" \\
  | sudo tee /etc/apt/sources.list.d/redis.list
sudo apt-get update && sudo apt-get install -y redis
redis-server --version`,
  `Redis server v=7.4.1 sha=00000000:0 malloc=jemalloc-5.3.0 bits=64`,
  { title: 'terminal · Debian / Ubuntu', hl: [6] },
)}
${two(
  box('macOS (Homebrew)', redisCli('brew install redis && brew services start redis', { sm: true }) + cap('Installs Redis and starts it as a background service.'), 'lam'),
  box('Windows (WSL2 or Docker)', redisCli('wsl --install -d Ubuntu\n# then follow the Debian steps inside', { sm: true }) + cap('No supported native Windows build.'), ''),
)}
${box('Always use the official APT repository on Ubuntu / Debian', 'Ubuntu’s built-in ' + c('redis-server') + ' package is often <b>two major versions behind</b> — missing newer commands and fixes. The official APT repo tracks upstream.', 'xanh')}`,
  },

  /* 8. Deployment options & version floor */
  {
    t: 'Docker, native, or managed — and which version?',
    body: `
${bang(
  ['Option', 'Best for', 'What you gain & trade off'],
  [
    ['Docker', 'Development & CI', 'Nothing to uninstall, trivially reset, same image in CI; attach a volume to keep data (Docker Ch. 7).'],
    ['Native install', 'Dedicated Redis box', 'Slightly lower latency; <b>systemd</b> handles restarts and logging (Ch. 10). Simpler on a Redis-only host.'],
    ['Managed', 'Production teams', '<b>Redis Cloud, ElastiCache, Upstash</b> — trade config access for failover &amp; backups. Chapters 1–8 apply unchanged.'],
  ],
  { crit: true, co: 19 },
)}
${versionBar()}
${box('Rule of thumb', 'Use <b>Docker</b> locally and in CI, <b>native</b> on a dedicated server, and <b>managed</b> when you want failover &amp; backups handled for you. Target <b>Redis 7.0+</b> (7.4 in this course).', 'lam')}`,
  },

  /* 9. redis-cli and the flags worth knowing */
  {
    t: 'redis-cli, and the flags worth knowing',
    body: `
${runRedis(
  `redis-cli                                   # interactive, localhost:6379
redis-cli -h 10.0.0.7 -p 6380 -a "$PASS"    # another host (see warning)
redis-cli -n 3 KEYS '*'                     # database 3
redis-cli --scan --pattern 'session:*' | head -3
redis-cli --stat                            # live one-line stats
redis-cli --bigkeys                         # find the keys eating your RAM
redis-cli --latency-history -i 5            # latency over time
redis-cli MONITOR                           # every command, live — see warning`,
  `session:8f21ac
session:3b7e10
session:c4d902
------- data ------ --------------------- load -------------------- - child -
keys       mem      clients blocked requests            connections
14213      41.82M   6       0       1284419 (+0)        842`,
  { title: T, hl: [2, 8] },
)}
${box('More diagnostic tools in redis-cli (Chapter 12)', 'Also built in: ' + c('--memkeys') + ', ' + c('--hotkeys') + ', ' + c('--rdb') + ', and <b>pipe mode</b> for high-speed bulk loading.', 'lam')}`,
  },

  /* 10. Two redis-cli traps on production */
  {
    t: 'Two redis-cli traps on production',
    body: `
${vsd(
  `<p style="font-size:19px;margin:0">${c('redis-cli -h 10.0.0.7 -p 6380 -a "$PASS"')}</p><p style="font-size:19px;margin:8px 0 0">Putting the password in ${c('-a')} leaks it into <b>shell history</b> and into ${c('ps')} output for every user on the machine.</p>`,
  `<p style="font-size:19px;margin:0">${c('REDISCLI_AUTH="$PASS" redis-cli -h 10.0.0.7')}</p><p style="font-size:19px;margin:8px 0 0">Pass the password via the ${c('REDISCLI_AUTH')} environment variable — or type ${c('AUTH')} interactively inside ${c('redis-cli')}.</p>`,
  '✗ Trap 1: -a leaks your password',
  '✓ Use REDISCLI_AUTH or AUTH',
)}
${vsd(
  `<p style="font-size:19px;margin:0">${c('redis-cli MONITOR')}</p><p style="font-size:19px;margin:8px 0 0">Streams <b>every command</b> the server processes to your terminal. On a busy instance it burns real throughput and can <b>itself</b> make production slow.</p>`,
  `<p style="font-size:19px;margin:0">${c('--stat')} · ${c('--bigkeys')} · ${c('--latency-history')}</p><p style="font-size:19px;margin:8px 0 0">Use safe diagnostic flags on production. Save ${c('MONITOR')} for <b>two seconds on a development box</b>, never live traffic.</p>`,
  '✗ Trap 2: MONITOR on a busy server',
  '✓ Safe flags in production',
)}
${box('Remember', 'Both ' + c('-a') + ' and ' + c('MONITOR') + ' are fine for two seconds on your laptop — and <b>wrong on production</b>.', 'do2')}`,
  },

  /* 11. Check it actually works */
  {
    t: 'Check it actually works — and spot two subtleties',
    body: `
${runRedis(
  `redis-cli PING
redis-cli SET greeting "xin chào" EX 60
redis-cli GET greeting
redis-cli TTL greeting
redis-cli INFO memory | grep -E 'used_memory_human|maxmemory_human|mem_fragmentation'`,
  `PONG
OK
"xin ch\\xc3\\xa0o"
(integer) 57
used_memory_human:1.09M
maxmemory_human:256.00M
mem_fragmentation_ratio:5.42`,
  { title: T, hlOut: [3, 7] },
)}
${two(
  box('1 · Escaped UTF-8 = raw bytes', '<span style="font-size:19px">' + c('"xin ch\\xc3\\xa0o"') + ' shows raw <b>bytes</b> — Redis knows nothing about encodings. Add ' + c('--raw') + ' to ' + c('redis-cli') + ' for UTF-8.</span>', 'lam'),
  box('2 · mem_fragmentation_ratio: 5.42', '<span style="font-size:19px">Looks scary, but is <b>meaningless</b> on a nearly empty instance (' + c('1.09M') + '). Only matters once ' + c('used_memory') + ' is large (Ch. 9).</span>', ''),
)}`,
  },

  /* 12. Four settings overview (hub SVG) */
  {
    t: 'Four settings to change before you forget',
    body: `
${hub(['4 Day-One', 'Settings'], [
  { t: '1 · Auth / ACL users', s: 'requirepass or ACL SETUSER', mau: '#c0392b' },
  { t: '2 · maxmemory + policy', s: '256mb + allkeys-lru (no OOM)', mau: '#e08a1e' },
  { t: '3 · Persistence choice', s: 'appendonly yes, or pure cache', mau: '#2f7d4f' },
  { t: '4 · Dangerous commands', s: 'restrict FLUSHALL, KEYS, CONFIG', mau: '#336791' },
], { w: 1110, h: 428, bw: 344, bh: 88, fs: 20 })}
<p style="font-size:21px;margin:0;text-align:center;color:#555">Default Redis leaves all four unhardened — configuring them takes <b>one minute</b> on day one.</p>`,
  },

  /* 13. Deep dive on the 4 settings */
  {
    t: 'Why each of the four settings matters',
    body: `
${icards([
  [icLock('#c0392b'), '1 · Password or ACL users', 'No authentication by default. On anything reachable past your laptop, ' + c('requirepass') + ' or ' + c('ACL SETUSER') + ' is the first line of defence (Ch. 10).'],
  [icGauge('#e08a1e'), '2 · maxmemory + policy', 'Without both, Redis grows until the <b>OOM killer</b> terminates it. With ' + c('allkeys-lru') + ', it evicts keys — a degraded cache beats a dead one (Ch. 9).'],
  [icDisk('#2f7d4f'), '3 · Deliberate persistence', 'Default occasional snapshots are <b>neither fast nor durable</b>. Pick on purpose: pure cache (none) or durable store (' + c('appendonly yes') + ').'],
  [icShield('#336791'), '4 · Dangerous commands', 'One ' + c('FLUSHALL') + ' empties everything instantly with <b>no confirmation and no undo</b>. Restrict ' + c('FLUSHALL') + ', ' + c('KEYS') + ', ' + c('CONFIG') + ', ' + c('DEBUG') + ' via ACL (Ch. 10).'],
], 2, { fs: 19 })}
${box('Worth reading once: the annotated redis.conf', 'The official default ' + c('redis.conf') + ' explains the trade-off behind every setting in plain English — reading it end to end is a fast way to learn what Redis can do.', 'lam')}`,
  },

  /* 14. Live config changes: CONFIG SET vs CONFIG REWRITE */
  {
    t: 'Live changes: CONFIG SET vs CONFIG REWRITE',
    body: `
${runRedis(
  `# Where the config lives, and how to change one value without a restart
redis-cli CONFIG GET dir
redis-cli CONFIG SET maxmemory 512mb
redis-cli CONFIG REWRITE          # persist it back into redis.conf
redis-cli CONFIG GET maxmemory`,
  `1) "dir"
2) "/data"
OK
OK
1) "maxmemory"
2) "536870912"`,
  { title: T, hl: [3, 4], hlOut: [6] },
)}
${configLifecycle()}`,
  },

  /* 15. Hacker's angle: open Redis -> remote shell */
  {
    t: 'Pitfall: how an open Redis becomes a shell',
    body: `
${attackChain()}
${two(
  box('Why protected mode fails if you bypass it', 'Until Redis 3.2 there was no protected mode at all. Modern Redis refuses external connections with no password and no ' + c('bind') + ' — until someone sets ' + c('bind 0.0.0.0') + ' “to make it work”.', 'do2'),
  box('How to defend it properly', '1) Bind to ' + c('127.0.0.1') + ' (loopback).<br>2) Put Redis on a <b>private Docker container network</b> (Docker Ch. 8).<br>3) Set a <b>password / ACL</b> anyway.', 'xanh'),
)}`,
  },

  /* 16. Key terms */
  {
    t: 'Key terms from this lesson',
    body: `
${bang(
  ['Term', 'What it means in practice'],
  [
    ['Loopback bind', 'Publishing on ' + c('127.0.0.1') + ' only; a container port on all interfaces bypasses UFW completely.'],
    ['Protected mode', 'Refuses external clients with no password &amp; no bind — until someone sets ' + c('bind 0.0.0.0') + '.'],
    ['maxmemory + policy', c('maxmemory') + ' caps RAM; ' + c('maxmemory-policy') + ' (e.g. ' + c('allkeys-lru') + ') evicts keys instead of OOM.'],
    ['appendonly (AOF)', 'Durable persistence; default snapshots are neither fast nor durable — choose on purpose.'],
    ['CONFIG SET vs REWRITE', c('SET') + ' edits the running server; ' + c('REWRITE') + ' writes back to ' + c('redis.conf') + ' across restarts.'],
    ['REDISCLI_AUTH', 'Pass the password via env var instead of ' + c('-a') + ', which leaks into shell history and ' + c('ps') + '.'],
  ],
  { crit: true, co: 19 },
)}
${box('Three things to remember', 'Bind to <b>127.0.0.1</b> · set <b>maxmemory + policy</b> on day one · follow ' + c('CONFIG SET') + ' with ' + c('CONFIG REWRITE') + '.', 'lam')}`,
  },

  /* 17. Exercise */
  {
    t: 'Exercise: get Redis set up safely',
    body: `
<p style="margin:0;font-size:22px">Start a local Redis container you can safely keep for this course:</p>
<ol style="font-size:21px">
  <li>Launch ${c('redis:7.4-alpine')} bound to loopback only, with a named volume, AOF enabled, a <b>256mb</b> cap, and ${c('allkeys-lru')}.</li>
  <li>Verify ${c('maxmemory-policy')} took effect from ${c('redis-cli')}.</li>
  <li>Explain why publishing ${c('-p 6379:6379')} without ${c('127.0.0.1:')} is dangerous even with UFW enabled.</li>
</ol>
${flow([
  { t: 'docker run', s: '127.0.0.1 + 4 flags', mau: '#336791' },
  { t: 'redis-cli PING', s: 'expect PONG', mau: '#e08a1e' },
  { t: 'CONFIG GET', s: 'verify policy', mau: '#2f7d4f' },
  { t: 'SET / GET / TTL', s: 'smoke test', mau: '#b85a2b' },
], { h: 112, fs: 21 })}
${box('Solution', '1) Use ' + c('-p 127.0.0.1:6379:6379 -v redis-data:/data') + ' and pass ' + c('redis-server') + ' ' + c('--appendonly yes') + ' ' + c('--maxmemory 256mb') + ' ' + c('--maxmemory-policy allkeys-lru') + '.<br>2) ' + c('docker exec redis redis-cli CONFIG GET maxmemory-policy') + ' returns ' + c('"allkeys-lru"') + '.<br>3) Docker’s NAT rules bypass UFW, exposing port 6379 directly to internet scanners.', 'xanh')}`,
  },

  /* 18. Check yourself */
  {
    t: 'Check yourself',
    to: true,
    giua: true,
    body: `
${steps([
  'You run ' + c('docker run -p 6379:6379') + ' on a host where UFW blocks port 6379. Is Redis safe from the internet?',
  'Why are ' + c('redis-cli -a "$PASS"') + ' and ' + c('redis-cli MONITOR') + ' fine locally, yet wrong on production?',
  c('CONFIG SET maxmemory 512mb') + ' worked for three weeks, then vanished after a reboot. What was missed?',
])}
${box('Answers', `<div style="font-size:20px;line-height:1.42;display:flex;flex-direction:column;gap:6px">
  <div><b>1) No</b> — Docker bypasses UFW completely; bind to ${c('127.0.0.1:6379:6379')} and set a password.</div>
  <div><b>2) Leaks &amp; load</b> — ${c('-a')} leaks into shell history &amp; ${c('ps')} (use ${c('REDISCLI_AUTH')}); ${c('MONITOR')} burns production throughput.</div>
  <div><b>3) ${c('CONFIG REWRITE')}</b> — ${c('CONFIG SET')} edits running RAM only; ${c('REWRITE')} persists it back into ${c('redis.conf')}.</div>
</div>`, 'xanh')}`,
  },

  /* 19. Summary */
  {
    t: 'Summary',
    to: true,
    giua: true,
    body: `
<ul>
  <li><b>One dependency-free binary</b> — the work is the 4 settings, not the install</li>
  <li>Publish on ${c('127.0.0.1')} only — Docker ports bypass UFW completely</li>
  <li>Set ${c('maxmemory')} + ${c('maxmemory-policy')} on day one to avoid OOM kills</li>
  <li>Pick persistence on purpose (<b>AOF</b> or none) and restrict ${c('FLUSHALL')} / ${c('KEYS')}</li>
  <li>${c('CONFIG SET')} edits RAM; ${c('CONFIG REWRITE')} makes it survive a restart</li>
</ul>
${two(
  box('Practice on Code Lab', '<span style="font-size:20px"><b>cuongthai.com/code-lab/redis</b> — start a safe Redis &amp; verify its settings.</span>', 'lam'),
  box('Connected lesson', '<span style="font-size:20px"><b>Node.js · 12.1</b> — wiring this Docker setup into real Node.js code.</span>', 'xanh'),
)}`,
  },
]);
