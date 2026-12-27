/**
 * sb-17-4 — Spring Boot · Chapter 17 · Lesson 17.4 "Checkpoint: the whole stack with one command"
 * Nguồn sự thật: ngu-canh/bai-web.html (output chạy thật trên hệ thống compose LabFlow, 11/2026).
 */
import { lamDeck, java, yml, term, bang, two, cot, box, steps, icards, iconSvg, flow, kw, vsd, c } from './_sb-chung.mjs';

export const deck = {
  key: 'sb-17-4',
  code: 'SB 17.4',
  title: 'Checkpoint: the whole stack with one command',
  sub: 'PostgreSQL + Redis + API from zero · healthchecks · secrets · Redis timeout · P2PInfect',
};

/* SVG 1 — Ẩn dụ đời thường: lắp bộ nội thất tháo rời theo thứ tự & kiểm độ chắc. */
const furnitureSvg = () => `<svg viewBox="0 0 1110 265" width="1110" height="265" font-family="Arial">
  <defs><marker id="sb17a" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#b85a2b"/></marker></defs>
  <g>
    <rect x="10" y="10" width="315" height="245" rx="14" fill="#eef4fa" stroke="#336791" stroke-width="3"/>
    <text x="167" y="42" text-anchor="middle" font-size="20" font-weight="800" fill="#245077">1. Assemble the base</text>
    <rect x="74" y="122" width="176" height="24" rx="4" fill="#d9a870" stroke="#7a4c1d" stroke-width="2.5"/>
    <rect x="86" y="146" width="18" height="20" rx="2" fill="#8c5a2b"/><rect x="220" y="146" width="18" height="20" rx="2" fill="#8c5a2b"/>
    <line x1="112" y1="134" x2="212" y2="134" stroke="#7a4c1d" stroke-width="2" stroke-dasharray="6 4"/>
    <circle cx="272" cy="96" r="20" fill="#2f7d4f"/><path d="M262,96 L269,103 L283,89" fill="none" stroke="#fff" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>
    <text x="167" y="196" text-anchor="middle" font-size="17" fill="#555">check: is the base stable?</text>
    <rect x="38" y="210" width="258" height="32" rx="7" fill="#fff" stroke="#336791" stroke-width="1.8"/>
    <text x="167" y="232" text-anchor="middle" font-size="16" font-weight="700" fill="#245077" font-family="Menlo,monospace">db + redis healthy</text>
  </g>
  <line x1="330" y1="132" x2="390" y2="132" stroke="#b85a2b" stroke-width="3.5" marker-end="url(#sb17a)"/>
  <text x="360" y="119" text-anchor="middle" font-size="16" font-weight="700" fill="#b85a2b">wait</text>
  <g>
    <rect x="398" y="10" width="315" height="245" rx="14" fill="#fff7ef" stroke="#e08a1e" stroke-width="3"/>
    <text x="555" y="42" text-anchor="middle" font-size="20" font-weight="800" fill="#b85a2b">2. Mount frame on top</text>
    <rect x="462" y="76" width="18" height="72" rx="3" fill="#b87333" stroke="#7a4c1d" stroke-width="2.5"/>
    <rect x="480" y="102" width="156" height="22" rx="5" fill="#fff" stroke="#e08a1e" stroke-width="2.5"/>
    <rect x="462" y="124" width="176" height="24" rx="4" fill="#d9a870" stroke="#7a4c1d" stroke-width="2.5"/>
    <rect x="474" y="148" width="18" height="18" rx="2" fill="#8c5a2b"/><rect x="608" y="148" width="18" height="18" rx="2" fill="#8c5a2b"/>
    <circle cx="660" cy="96" r="20" fill="#2f7d4f"/><path d="M650,96 L657,103 L671,89" fill="none" stroke="#fff" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>
    <text x="555" y="196" text-anchor="middle" font-size="17" fill="#555">check: ready for traffic?</text>
    <rect x="426" y="210" width="258" height="32" rx="7" fill="#fff" stroke="#e08a1e" stroke-width="1.8"/>
    <text x="555" y="232" text-anchor="middle" font-size="16" font-weight="700" fill="#b85a2b" font-family="Menlo,monospace">api /readiness 200</text>
  </g>
  <line x1="718" y1="132" x2="778" y2="132" stroke="#b85a2b" stroke-width="3.5" marker-end="url(#sb17a)"/>
  <text x="748" y="119" text-anchor="middle" font-size="16" font-weight="700" fill="#b85a2b">all ok</text>
  <g>
    <rect x="786" y="10" width="314" height="245" rx="14" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="3"/>
    <text x="943" y="42" text-anchor="middle" font-size="20" font-weight="800" fill="#1f6b40">3. Whole set stands</text>
    <circle cx="943" cy="116" r="42" fill="#2f7d4f" fill-opacity=".14" stroke="#2f7d4f" stroke-width="3.5"/>
    <path d="M922,116 L936,130 L966,99" fill="none" stroke="#1f6b40" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/>
    <text x="943" y="196" text-anchor="middle" font-size="17" fill="#555">command returns only now</text>
    <rect x="814" y="210" width="258" height="32" rx="7" fill="#fff" stroke="#2f7d4f" stroke-width="1.8"/>
    <text x="943" y="232" text-anchor="middle" font-size="16" font-weight="700" fill="#1f6b40" font-family="Menlo,monospace">up --wait returns</text>
  </g>
</svg>`;

/* SVG 2 — Kiến trúc mạng Compose: 3 service, mạng riêng sb-c17_default, secrets (→ api & db), volume. */
const archSvg = () => `<svg viewBox="0 0 1110 355" width="1110" height="355" font-family="Arial">
  <defs>
    <marker id="sb17b" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#336791"/></marker>
    <marker id="sb17o" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#b85a2b"/></marker>
  </defs>
  <rect x="8" y="38" width="196" height="142" rx="12" fill="#f7f7f7" stroke="#555" stroke-width="2.5"/>
  <text x="106" y="74" text-anchor="middle" font-size="20" font-weight="800" fill="#262626">Host machine</text>
  <text x="106" y="112" text-anchor="middle" font-size="17" font-weight="700" fill="#b85a2b" font-family="Menlo,monospace">127.0.0.1:41871</text>
  <text x="106" y="146" text-anchor="middle" font-size="16" fill="#555">localhost only</text>

  <rect x="8" y="214" width="196" height="126" rx="12" fill="#fff7ef" stroke="#b85a2b" stroke-width="2.5"/>
  <text x="106" y="248" text-anchor="middle" font-size="19" font-weight="800" fill="#b85a2b">secrets/ (host)</text>
  <text x="106" y="282" text-anchor="middle" font-size="16" fill="#404040" font-family="Menlo,monospace">db_password.txt</text>
  <text x="106" y="312" text-anchor="middle" font-size="16" fill="#404040" font-family="Menlo,monospace">jwt_secret.txt</text>

  <rect x="326" y="8" width="776" height="338" rx="16" fill="#eef4fa" fill-opacity=".45" stroke="#336791" stroke-width="3" stroke-dasharray="9 6"/>
  <text x="348" y="36" font-size="18" font-weight="800" fill="#245077">Docker network: sb-c17_default (private DNS)</text>

  <line x1="204" y1="110" x2="342" y2="110" stroke="#b85a2b" stroke-width="3.5" marker-end="url(#sb17o)"/>
  <text x="265" y="96" text-anchor="middle" font-size="16" font-weight="700" fill="#b85a2b">41871→8080</text>

  <rect x="348" y="56" width="224" height="152" rx="12" fill="#fff7ef" stroke="#e08a1e" stroke-width="3"/>
  <text x="460" y="90" text-anchor="middle" font-size="22" font-weight="800" fill="#b85a2b">api</text>
  <text x="460" y="120" text-anchor="middle" font-size="16" fill="#404040" font-family="Menlo,monospace">sb-c17-labflow:1.0.0</text>
  <text x="460" y="150" text-anchor="middle" font-size="16" fill="#555">port 8080 · 1g · 2 CPU</text>
  <text x="460" y="180" text-anchor="middle" font-size="16" fill="#555">stop_grace: 40s</text>

  <rect x="668" y="56" width="256" height="124" rx="12" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="3"/>
  <text x="796" y="88" text-anchor="middle" font-size="20" font-weight="800" fill="#1f6b40">redis (7-alpine)</text>
  <text x="796" y="120" text-anchor="middle" font-size="16" fill="#555">redis:6379 · 256m · 0.5c</text>
  <text x="796" y="152" text-anchor="middle" font-size="16" font-weight="700" fill="#1f6b40">NO host port · 64 MB LRU</text>

  <rect x="668" y="204" width="256" height="124" rx="12" fill="#fff" stroke="#336791" stroke-width="3"/>
  <text x="796" y="236" text-anchor="middle" font-size="20" font-weight="800" fill="#245077">db (postgres:16)</text>
  <text x="796" y="268" text-anchor="middle" font-size="16" fill="#555">db:5432 · 1g · 1 CPU</text>
  <text x="796" y="300" text-anchor="middle" font-size="16" font-weight="700" fill="#1f6b40">NO host port</text>

  <line x1="572" y1="116" x2="662" y2="116" stroke="#336791" stroke-width="3" marker-end="url(#sb17b)"/>
  <text x="617" y="104" text-anchor="middle" font-size="16" font-weight="700" fill="#245077">cache</text>
  <path d="M572,164 L616,164 L616,244 L662,244" fill="none" stroke="#336791" stroke-width="3" marker-end="url(#sb17b)"/>
  <text x="588" y="228" text-anchor="middle" font-size="16" font-weight="700" fill="#245077">JDBC</text>

  <rect x="958" y="218" width="128" height="96" rx="10" fill="#fff7ef" stroke="#b85a2b" stroke-width="2.5"/>
  <text x="1022" y="258" text-anchor="middle" font-size="18" font-weight="800" fill="#b85a2b" font-family="Menlo,monospace">db-data</text>
  <text x="1022" y="288" text-anchor="middle" font-size="16" fill="#555">volume</text>
  <line x1="924" y1="266" x2="952" y2="266" stroke="#b85a2b" stroke-width="3" marker-end="url(#sb17o)"/>

  <line x1="204" y1="292" x2="662" y2="292" stroke="#b85a2b" stroke-width="2.5" stroke-dasharray="6 4" marker-end="url(#sb17o)"/>
  <line x1="460" y1="292" x2="460" y2="214" stroke="#b85a2b" stroke-width="2.5" stroke-dasharray="6 4" marker-end="url(#sb17o)"/>
  <circle cx="460" cy="292" r="4" fill="#b85a2b"/>
  <text x="496" y="326" text-anchor="middle" font-size="16" font-weight="700" fill="#b85a2b" font-family="Menlo,monospace">/run/secrets/ → api &amp; db</text>
</svg>`;

/* SVG 3 — So sánh khởi động: đua tốc độ (lỗi) vs service_healthy + up --wait. */
const startupSvg = () => `<svg viewBox="0 0 1110 355" width="1110" height="355" font-family="Arial">
  <rect x="6" y="6" width="1098" height="156" rx="12" fill="#fdf0ee" stroke="#c0392b" stroke-width="2.5"/>
  <text x="24" y="34" font-size="19" font-weight="800" fill="#a52a1d">✗ Plain depends_on (waits only for container start — startup race)</text>
  <text x="24" y="79" font-size="18" font-weight="800" fill="#245077">db</text>
  <rect x="100" y="52" width="420" height="38" rx="6" fill="#336791" fill-opacity=".22" stroke="#336791" stroke-width="2"/>
  <text x="310" y="77" text-anchor="middle" font-size="16" font-weight="700" fill="#245077">postgres:16 initializing fresh volume…</text>
  <rect x="526" y="52" width="558" height="38" rx="6" fill="#2f7d4f" fill-opacity=".18" stroke="#2f7d4f" stroke-width="2"/>
  <text x="805" y="77" text-anchor="middle" font-size="16" font-weight="700" fill="#1f6b40">accepting connections on 5432</text>

  <text x="24" y="131" font-size="18" font-weight="800" fill="#b85a2b">api</text>
  <rect x="130" y="104" width="236" height="38" rx="6" fill="#c0392b"/>
  <text x="248" y="129" text-anchor="middle" font-size="16" font-weight="800" fill="#fff">starts too early!</text>
  <text x="384" y="129" font-size="17" font-weight="800" fill="#a52a1d">Connection to db:5432 refused → Flyway fails → exit 1</text>

  <rect x="6" y="178" width="1098" height="170" rx="12" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="24" y="206" font-size="19" font-weight="800" fill="#1f6b40">✓ depends_on: condition: service_healthy + docker compose up --wait</text>
  <text x="20" y="253" font-size="17" font-weight="800" fill="#245077">db/redis</text>
  <rect x="108" y="226" width="328" height="40" rx="6" fill="#336791" fill-opacity=".18" stroke="#336791" stroke-width="2"/>
  <text x="272" y="252" text-anchor="middle" font-size="16" font-weight="700" fill="#245077">init + pg_isready / redis-cli ping</text>
  <rect x="442" y="228" width="96" height="36" rx="18" fill="#2f7d4f"/>
  <text x="490" y="252" text-anchor="middle" font-size="16" font-weight="800" fill="#fff">Healthy</text>

  <line x1="548" y1="220" x2="548" y2="334" stroke="#2f7d4f" stroke-width="3" stroke-dasharray="6 4"/>

  <text x="20" y="313" font-size="17" font-weight="800" fill="#b85a2b">api</text>
  <rect x="108" y="286" width="430" height="40" rx="6" fill="#fff" stroke="#bfbfbf" stroke-width="2" stroke-dasharray="5 4"/>
  <text x="323" y="312" text-anchor="middle" font-size="16" fill="#666">waits until both db &amp; redis pass healthcheck</text>
  <rect x="556" y="286" width="322" height="40" rx="6" fill="#fff7ef" stroke="#e08a1e" stroke-width="2.5"/>
  <text x="717" y="312" text-anchor="middle" font-size="16" font-weight="700" fill="#b85a2b">5 Flyway migrations → /readiness</text>
  <rect x="886" y="286" width="198" height="40" rx="8" fill="#2f7d4f"/>
  <text x="985" y="312" text-anchor="middle" font-size="16" font-weight="800" fill="#fff">up --wait: 22.8 s ✓</text>
</svg>`;

/* SVG 4 — Biểu đồ thanh độ trễ thực đo khi Redis sống / chết. */
const latencySvg = () => `<svg viewBox="0 0 1110 285" width="1110" height="285" font-family="Arial">
  <g font-size="19" font-weight="700">
    <text x="275" y="48" text-anchor="end" fill="#1f6b40">Redis cache hit</text>
    <rect x="292" y="22" width="18" height="36" rx="5" fill="#2f7d4f"/>
    <text x="324" y="47" font-size="18" fill="#1f6b40">18 ms  <tspan font-weight="400" fill="#555">(0.018 s — steady state)</tspan></text>

    <text x="275" y="108" text-anchor="end" fill="#245077">Cold miss (PostgreSQL)</text>
    <rect x="292" y="82" width="48" height="36" rx="5" fill="#336791"/>
    <text x="354" y="107" font-size="18" fill="#245077">264 ms  <tspan font-weight="400" fill="#555">(0.264 s — DB read + populate Redis)</tspan></text>

    <text x="275" y="168" text-anchor="end" fill="#b85a2b">Redis DOWN (500ms fix)</text>
    <rect x="292" y="142" width="88" height="36" rx="5" fill="#e08a1e"/>
    <text x="394" y="167" font-size="18" fill="#b85a2b">517 ms  <tspan font-weight="400" fill="#555">(0.517 s — fast fallback to DB)</tspan></text>

    <text x="275" y="230" text-anchor="end" fill="#a52a1d">Redis DOWN (default)</text>
    <rect x="292" y="202" width="582" height="40" rx="6" fill="#c0392b"/>
    <text x="583" y="229" text-anchor="middle" font-size="19" font-weight="800" fill="#fff">60,018 ms  (60.0 s hang!)</text>
    <rect x="890" y="202" width="206" height="40" rx="8" fill="#fdf0ee" stroke="#c0392b" stroke-width="2.5"/>
    <text x="993" y="229" text-anchor="middle" font-size="19" font-weight="800" fill="#c0392b">116× slower!</text>
  </g>
  <text x="292" y="274" font-size="16" fill="#666">Measured with curl /api/v1/labs/… (bars show scale jump; default Lettuce command timeout = 60,000 ms)</text>
</svg>`;

/* SVG 5 — Testcontainers trong CI (17.3): PostgreSQL + Redis → @ServiceConnection → 16 tests green. */
const ciTestSvg = () => `<svg viewBox="0 0 1110 190" width="1110" height="190" font-family="Arial">
  <defs><marker id="sb17c" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#b85a2b"/></marker></defs>
  <rect x="10" y="12" width="320" height="74" rx="10" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <text x="170" y="44" text-anchor="middle" font-size="20" font-weight="800" fill="#245077">postgres:16</text>
  <text x="170" y="70" text-anchor="middle" font-size="16" fill="#555">started in 3.6 s (Testcontainers)</text>

  <rect x="10" y="104" width="320" height="74" rx="10" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="170" y="136" text-anchor="middle" font-size="20" font-weight="800" fill="#1f6b40">redis:7-alpine</text>
  <text x="170" y="162" text-anchor="middle" font-size="16" fill="#555">started in 1.1 s · 256m RAM cap</text>

  <path d="M332,49 L374,49 L374,95 L408,95" fill="none" stroke="#b85a2b" stroke-width="3" marker-end="url(#sb17c)"/>
  <path d="M332,141 L374,141 L374,95" fill="none" stroke="#b85a2b" stroke-width="3"/>

  <rect x="414" y="28" width="336" height="134" rx="12" fill="#fff7ef" stroke="#e08a1e" stroke-width="3"/>
  <text x="582" y="70" text-anchor="middle" font-size="21" font-weight="800" fill="#b85a2b" font-family="Menlo,monospace">@ServiceConnection</text>
  <text x="582" y="106" text-anchor="middle" font-size="17" fill="#404040">Boot auto-sets host &amp; port</text>
  <text x="582" y="134" text-anchor="middle" font-size="16" fill="#555">spring.data.redis.host / port</text>

  <line x1="752" y1="95" x2="816" y2="95" stroke="#b85a2b" stroke-width="3" marker-end="url(#sb17c)"/>

  <rect x="822" y="28" width="278" height="134" rx="12" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="3"/>
  <text x="961" y="68" text-anchor="middle" font-size="19" font-weight="800" fill="#245077">CI Run (Lesson 17.3)</text>
  <text x="961" y="108" text-anchor="middle" font-size="24" font-weight="800" fill="#1f6b40">16 tests green ✓</text>
  <text x="961" y="140" text-anchor="middle" font-size="16" fill="#555">zero cache timeout stalls</text>
</svg>`;

/* SVG 6 — Góc hacker: P2PInfect (2023) vs phòng thủ từ cấu trúc của LabFlow. */
const p2pSvg = () => `<svg viewBox="0 0 1110 310" width="1110" height="310" font-family="Arial">
  <defs><marker id="sb17r" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#c0392b"/></marker></defs>
  <rect x="6" y="6" width="1098" height="146" rx="12" fill="#fdf0ee" stroke="#c0392b" stroke-width="2.5"/>
  <text x="24" y="34" font-size="18" font-weight="800" fill="#a52a1d">ATTACK CHAIN · P2PInfect (Unit 42 / Palo Alto Networks, July 2023)</text>
  <g>
    <rect x="24" y="48" width="234" height="88" rx="10" fill="#fff" stroke="#c0392b" stroke-width="2"/>
    <text x="141" y="84" text-anchor="middle" font-size="18" font-weight="800" fill="#a52a1d">ports: "6379:6379"</text>
    <text x="141" y="114" text-anchor="middle" font-size="16" fill="#555">bypasses ufw firewall</text>
    <line x1="258" y1="92" x2="292" y2="92" stroke="#c0392b" stroke-width="3" marker-end="url(#sb17r)"/>

    <rect x="298" y="48" width="234" height="88" rx="10" fill="#fff" stroke="#c0392b" stroke-width="2"/>
    <text x="415" y="84" text-anchor="middle" font-size="18" font-weight="800" fill="#a52a1d">300,000+ exposed</text>
    <text x="415" y="114" text-anchor="middle" font-size="16" fill="#555">Redis open to internet</text>
    <line x1="532" y1="92" x2="566" y2="92" stroke="#c0392b" stroke-width="3" marker-end="url(#sb17r)"/>

    <rect x="572" y="48" width="234" height="88" rx="10" fill="#fff" stroke="#c0392b" stroke-width="2"/>
    <text x="689" y="84" text-anchor="middle" font-size="18" font-weight="800" fill="#a52a1d">P2PInfect (Rust)</text>
    <text x="689" y="114" text-anchor="middle" font-size="16" fill="#555">repl + CVE-2022-0543</text>
    <line x1="806" y1="92" x2="840" y2="92" stroke="#c0392b" stroke-width="3" marker-end="url(#sb17r)"/>

    <rect x="846" y="48" width="238" height="88" rx="10" fill="#c0392b"/>
    <text x="965" y="84" text-anchor="middle" font-size="18" font-weight="800" fill="#fff">Host takeover</text>
    <text x="965" y="114" text-anchor="middle" font-size="16" fill="#fde2e0">Lua escape → scans next</text>
  </g>

  <rect x="6" y="168" width="1098" height="136" rx="12" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="24" y="196" font-size="18" font-weight="800" fill="#1f6b40">LABFLOW STRUCTURAL DEFENSE</text>
  <g>
    <rect x="24" y="210" width="324" height="80" rx="10" fill="#fff" stroke="#2f7d4f" stroke-width="2"/>
    <text x="186" y="244" text-anchor="middle" font-size="19" font-weight="800" fill="#1f6b40">No ports on Redis</text>
    <text x="186" y="272" text-anchor="middle" font-size="16" fill="#555">only sb-c17_default sees 6379</text>

    <rect x="386" y="210" width="324" height="80" rx="10" fill="#fff" stroke="#2f7d4f" stroke-width="2"/>
    <text x="548" y="244" text-anchor="middle" font-size="19" font-weight="800" fill="#1f6b40">Memory &amp; LRU cap</text>
    <text x="548" y="272" text-anchor="middle" font-size="16" fill="#555">mem_limit: 256m · 64 MB LRU</text>

    <rect x="748" y="210" width="336" height="80" rx="10" fill="#fff" stroke="#2f7d4f" stroke-width="2"/>
    <text x="916" y="244" text-anchor="middle" font-size="19" font-weight="800" fill="#1f6b40">API on 127.0.0.1</text>
    <text x="916" y="272" text-anchor="middle" font-size="16" fill="#555">reverse proxy faces internet</text>
  </g>
</svg>`;

const icoStack = iconSvg('<polygon points="12 2 2 7 12 12 22 7 12 2"/><polyline points="2 17 12 22 22 17"/><polyline points="2 12 12 17 22 12"/>', '#336791');
const icoLock = iconSvg('<rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/>', '#2f7d4f');
const icoBolt = iconSvg('<polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"/>', '#e08a1e');
const icoShield = iconSvg('<path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/>', '#c0392b');
const icoTerm = iconSvg('<polyline points="4 17 10 11 4 5"/><line x1="12" y1="19" x2="20" y2="19"/>', '#336791');
const icoCheck = iconSvg('<path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"/><polyline points="22 4 12 14.01 9 11.01"/>', '#2f7d4f');
const icoGit = iconSvg('<circle cx="18" cy="18" r="3"/><circle cx="6" cy="6" r="3"/><path d="M6 21V9a9 9 0 0 0 9 9"/>', '#e08a1e');

export const slides = lamDeck({ chuong: 'Chapter 17 — Docker and CI', bai: '17.4' }, [
  {
    cover: true,
    t: 'Checkpoint:<br>the whole stack<br>with one command',
    sub: 'PostgreSQL + Redis + LabFlow API from zero —<br>healthchecks, secrets, timeouts &amp; P2PInfect.',
  },

  {
    t: 'What you will get from this lesson',
    giua: true,
    body: `${icards([
      [icoStack, 'One-command stack', 'Wire <b>PostgreSQL 16</b>, <b>Redis 7</b>, and the API in one Compose file with health-ordered boot and <span style="white-space:nowrap">' + c('up --wait') + '</span>.'],
      [icoLock, 'Secrets &amp; limits', 'Mount secrets as files (' + c('/run/secrets/') + '), expose only the API on ' + c('127.0.0.1') + ', and cap RAM &amp; CPU on every container.'],
      [icoBolt, 'Resilient Redis cache', 'Cut read latency from <b>264 ms → 18 ms</b>, fall back via ' + c('CacheErrorHandler') + ', and fix the <b>60 s</b> outage hang in one line.'],
      [icoShield, 'Tests, data &amp; security', 'Keep data across restarts (' + c('down') + ' vs ' + c('down -v') + '), run Redis in Testcontainers CI, and block <b>P2PInfect</b>.'],
    ], 2)}
${box('The test of Chapter 17', 'A new teammate clones LabFlow, creates two secret files, types <b>one command</b>, and gets PostgreSQL, Redis, and the API running, migrated, and healthy — no 12-step README.', 'lam')}`,
  },

  {
    t: 'Everyday picture first: flat-pack furniture',
    body: `${furnitureSvg()}
<p style="font-size:22px;margin:0">Like flat-packed furniture delivered with one instruction sheet: the frame cannot go up before the base is solid, and the crew verifies each piece before moving on.</p>
${two(
  box('Order by stability', c('depends_on') + ' with ' + c('condition: service_healthy') + ' enforces assembly order; each ' + c('healthcheck') + ' is the "is it stable?" check.', 'lam'),
  box('Done when all stand', c('docker compose up --wait') + ' returns only after PostgreSQL, Redis, and the API all report <b>healthy</b>.', 'xanh'),
)}`,
  },

  {
    t: 'Architecture: three services, one private network',
    body: `${archSvg()}
${two(
  box('Private DNS', 'Compose creates ' + c('sb-c17_default') + '; inside it, ' + c('db') + ' and ' + c('redis') + ' are host names (Lesson 17.2: never ' + c('localhost') + ').', 'lam'),
  box('Minimal surface', 'Only ' + c('api') + ' publishes a port — bound to ' + c('127.0.0.1') + '. The ' + c('secrets/') + ' folder sits in both ' + c('.gitignore') + ' and ' + c('.dockerignore') + '.', 'xanh'),
)}`,
  },

  {
    t: 'Compose file (1/2): PostgreSQL &amp; Redis',
    body: `${two(
      yml(`db:
  image: postgres:16
  environment:
    POSTGRES_DB: labflow
    POSTGRES_USER: labflow
    POSTGRES_PASSWORD_FILE: /run/secrets/db_password
  secrets: [db_password]
  volumes: [db-data:/var/lib/postgresql/data]
  healthcheck:
    test: ["CMD-SHELL",
           "pg_isready -U labflow -d labflow"]
    interval: 2s  # timeout: 3s, retries: 30
  mem_limit: 1g
  cpus: 1`, { sm: true, hl: [6, 10, 11] }),
      yml(`redis:
  image: redis:7-alpine
  command: ["redis-server", "--maxmemory", "64mb",
    "--maxmemory-policy", "allkeys-lru", "--save", ""]
  healthcheck:
    test: ["CMD", "redis-cli", "ping"]
    interval: 2s  # timeout: 2s, retries: 15
  mem_limit: 256m
  cpus: 0.5
  # NO "ports": reachable only inside sb-c17_default
secrets:
  db_password: { file: ./secrets/db_password.txt }
  jwt_secret:  { file: ./secrets/jwt_secret.txt }
volumes: { db-data: }`, { sm: true, hl: [3, 4, 10] }),
    )}
${box('Redis configured as a pure cache', 'Capped at <b>64 MB</b>, evicts least-recently-used keys (' + c('allkeys-lru') + '), and disables disk snapshots (' + c('--save ""') + '). Losing Redis loses nothing PostgreSQL does not already hold.', 'xanh')}`,
  },

  {
    t: 'Compose file (2/2): API, secrets &amp; shutdown',
    body: `${two(
      yml(`api:
  build: .
  image: sb-c17-labflow:1.0.0
  depends_on:
    db:    { condition: service_healthy }
    redis: { condition: service_healthy }
  environment:
    LABFLOW_DB_URL: jdbc:postgresql://db:5432/labflow
    LABFLOW_REDIS_HOST: redis
    SPRING_PROFILES_ACTIVE:
      \${SPRING_PROFILES_ACTIVE:-dev}
    SPRING_CONFIG_IMPORT: configtree:/run/secrets/
    MANAGEMENT_ENDPOINT_HEALTH_SHOW_COMPONENTS: always`, { sm: true, hl: [5, 6, 12] }),
      yml(`  secrets:
    - source: db_password
      target: LABFLOW_DB_PASSWORD
    - source: jwt_secret
      target: LABFLOW_JWT_SECRET
  ports:
    - "127.0.0.1:41871:8080"  # localhost only
  healthcheck:
    test: ["CMD", "curl", "-fsS", "-o", "/dev/null",
      "http://127.0.0.1:8080/actuator/health/readiness"]
    interval: 3s  # timeout: 3s, retries: 40
    start_period: 10s
  stop_grace_period: 40s  # > Spring 30s shutdown
  mem_limit: 1g           # cpus: 2`, { sm: true, hl: [7, 10, 13] }),
    )}
${two(
  box('configtree:/run/secrets/', 'Each mounted file becomes a Spring property (' + c('LABFLOW_DB_PASSWORD') + ', ' + c('LABFLOW_JWT_SECRET') + ') — never stored in env vars.', 'lam'),
  box('stop_grace_period: 40s', 'Longer than Spring’s 30 s shutdown phase (17.2) so in-flight HTTP requests finish cleanly before SIGKILL.', ''),
)}`,
  },

  {
    t: 'Startup order by health, not just "started"',
    body: `${startupSvg()}
${box('Still retry in production', 'Compose orders a single-host boot, but production orchestrators restart pods independently — your app must still handle transient connection errors.', 'lam')}`,
  },

  {
    t: 'From zero with one command (real run)',
    body: `${term(`$ docker compose down -v --rmi local
$ time docker compose up -d --build --wait
Container sb-c17-redis-1 Healthy
Container sb-c17-db-1 Healthy
Container sb-c17-api-1 Healthy
⏱ 22.8 s
$ docker compose ps
api       Up 13 seconds (healthy)   127.0.0.1:41871->8080/tcp
db        Up 18 seconds (healthy)   5432/tcp
redis     Up 18 seconds (healthy)   6379/tcp`, { sm: true, hl: [6, 8], title: 'from zero · docker compose up -d --build --wait' })}
${term(`$ curl -s localhost:41871/actuator/health
status: UP  | db=UP, diskSpace=UP, livenessState=UP, ping=UP, readinessState=UP, redis=UP, ssl=UP
$ docker compose logs api | grep -E "profile is active|Successfully applied|Started"
api-1 | The following 1 profile is active: "dev"
api-1 | Successfully applied 5 migrations to schema "public", now at version v2026.11.03.0900 (… 00:00.125s)
api-1 | Started LabflowApplication in 10.622 seconds (process running for 11.254)`, { sm: true, hl: [2, 5], title: 'actuator health & Flyway migrations' })}
${box('', '<b>22.8 s from nothing:</b> includes image build (cached layers from 17.1), 5 Flyway migrations (<b>0.125 s</b>), and healthchecks. ' + c('SHOW_COMPONENTS=always') + ' lists names &amp; UP/DOWN only — no secrets.', 'xanh')}`,
  },

  {
    t: 'Verify secrets &amp; resource limits',
    body: `${two(
      term(`$ docker compose exec api sh -c \\
  "ls /run/secrets; env | grep -c PASSWORD"
LABFLOW_DB_PASSWORD
LABFLOW_JWT_SECRET
0
$ docker compose exec db env | grep POSTGRES_PASSWORD
POSTGRES_PASSWORD_FILE=/run/secrets/db_password
$ docker stats --no-stream
NAME             MEM USAGE / LIMIT
sb-c17-api-1     381.8MiB / 1GiB
sb-c17-db-1      47.55MiB / 1GiB
sb-c17-redis-1   18.9MiB / 256MiB`, { sm: true, hl: [5, 7, 10], title: 'secrets & docker stats' }),
      cot(
        bang(['Service', 'RAM used / limit', 'CPU', 'Host port'], [
          ['api', '381.8 MiB / 1 GiB', '2', '127.0.0.1:41871'],
          ['db', '47.55 MiB / 1 GiB', '1', 'none'],
          ['redis', '18.9 MiB / 256 MiB', '0.5', 'none'],
        ], { crit: true, co: 18 }),
        box('Zero passwords in env', 'Inside the API container, ' + c('env | grep -c PASSWORD') + ' returns <b>0</b>. PostgreSQL only sees ' + c('POSTGRES_PASSWORD_FILE') + '.', 'xanh'),
      ),
    )}
${box('Why cap every container?', 'A memory leak in one service hits its own ' + c('mem_limit') + ' instead of triggering the host OOM killer on PostgreSQL.', 'lam')}`,
  },

  {
    t: 'Caching LabCatalog: 264 ms → 18 ms',
    body: `${java(`@Service @Transactional(readOnly = true)
class LabCatalogImpl implements LabCatalog {
    private final LabRepository labs;
    LabCatalogImpl(LabRepository labs) { this.labs = labs; }
    @Cacheable(cacheNames = "lab", key = "#code")  // Spring unwraps Optional; stores LabInfo
    public Optional<LabInfo> timTheoMa(String code) { return labs.findByCode(code).map(Lab::info); }
}`, { sm: true, hl: [5] })}
${term(`$ curl localhost:41871/api/v1/labs/AI-03       # 1st call: cache miss (reads DB)
HTTP 200  0.264209 s
$ curl localhost:41871/api/v1/labs/AI-03       # 2nd call: cache hit (reads Redis)
HTTP 200  0.018128 s
$ curl -s localhost:41871/api/v1/labs/AI-03
{"id":3,"code":"AI-03","name":"Lab AI","capacity":40,"status":"ACTIVE","requiresApproval":true}
$ docker compose exec redis redis-cli --scan --pattern "labflow::*"
labflow::lab::AI-03
$ docker compose exec redis redis-cli ttl "labflow::lab::AI-03"
600`, { sm: true, hl: [2, 4, 8, 10], title: 'cache miss vs hit & Redis TTL' })}
<p style="font-size:21px;margin:0">First call reads PostgreSQL in <b>264 ms</b> and stores ${c('labflow::lab::AI-03')} with a <b>600 s TTL</b>; the second call answers from Redis in <b>18 ms</b>.</p>`,
  },

  {
    t: 'A cache must never break the API',
    body: `${flow([
      { t: '1. @Cacheable', s: 'GET /api/v1/labs/…', mau: '#336791' },
      { t: '2. Redis fails', s: 'QueryTimeoutException', mau: '#c0392b' },
      { t: '3. ErrorHandler', s: 'logs WARN & swallows', mau: '#e08a1e' },
      { t: '4. DB fallback', s: 'PostgreSQL → HTTP 200', mau: '#2f7d4f' },
    ], { h: 112, fs: 21 })}
${java(`@Configuration @EnableCaching
class CacheCauHinh implements CachingConfigurer {
  private static final Logger log = LoggerFactory.getLogger(CacheCauHinh.class);
  @Override public CacheErrorHandler errorHandler() {
    return new CacheErrorHandler() {
      public void handleCacheGetError(RuntimeException e, Cache c, Object k) {
        log.warn("cache {} lỗi khi đọc {}: {}", c.getName(), k, e.getClass().getSimpleName());
      }
      public void handleCachePutError(RuntimeException e, Cache c, Object k, Object v) { log.warn("…"); }
      public void handleCacheEvictError(RuntimeException e, Cache c, Object k) { log.warn("…"); }
      public void handleCacheClearError(RuntimeException e, Cache c) { log.warn("…"); }
    }; }
}`, { sm: true, hl: [4, 6, 7] })}
<p style="font-size:20px;margin:0">A cache is an accelerator, not the source of truth: swallowing Redis errors lets Spring invoke the real method and read PostgreSQL.</p>`,
  },

  {
    t: 'The day Redis dies: 60 s hang vs 500 ms',
    body: `${latencySvg()}
${two(
  box('Why 60 seconds?', '<b>Lettuce</b> (Spring Boot’s default Redis client) waits up to <b>60 s</b> per command and queues commands while reconnecting. Under traffic, every request pins a Tomcat thread for a minute — the API looks "up" and becomes useless.', 'do2'),
  box('The one-property fix', 'Set ' + c('spring.data.redis.timeout=500ms') + ' (env: ' + c('SPRING_DATA_REDIS_TIMEOUT') + ' via relaxed binding). Outage fallback drops to <b>0.5 s</b>; once Redis returns, latency snaps back to <b>16 ms</b>.', 'xanh'),
)}`,
  },

  {
    t: 'Real experiment: stopping Redis mid-traffic',
    body: `${two(
      term(`$ docker compose stop redis
Container sb-c17-redis-1 Stopped
$ curl localhost:41871/api/v1/labs/NET-02
HTTP 200  60.017961 s
$ curl -s localhost:41871/actuator/health
status: DOWN | db=UP, redis=DOWN, readinessState=UP
$ docker compose logs api | grep "cache lab"
cache lab lỗi khi đọc NET-02:
  QueryTimeoutException`, { sm: true, hl: [4, 6, 9], title: 'default Lettuce timeout (60 s hang)' }),
      term(`$ SPRING_DATA_REDIS_TIMEOUT=500ms \\
  docker compose up -d api
Container sb-c17-api-1 Healthy
$ docker compose stop redis
$ curl localhost:41871/api/v1/labs/IOT-01
HTTP 200  0.516899 s
$ curl localhost:41871/api/v1/labs/IOT-01  # 2nd
HTTP 200  0.514981 s
$ docker compose start redis; curl …/labs/IOT-01
HTTP 200  0.015891 s`, { sm: true, hl: [6, 8, 10], title: 'with SPRING_DATA_REDIS_TIMEOUT=500ms' }),
    )}
${box('Rule from this experiment', 'Every network call needs a timeout <b>you chose</b> — database (Hikari ' + c('connection-timeout') + '), HTTP clients, Redis, message brokers. Defaults are written for "works in a demo", not "fails fast in production".', 'do2')}
${box('Health vs readiness (17.2)', c('/actuator/health') + ' told the truth (' + c('redis=DOWN') + ', overall ' + c('DOWN') + '), while ' + c('readinessState') + ' stayed ' + c('UP') + ' so traffic kept flowing.', 'lam')}`,
  },

  {
    t: 'Ports &amp; persistence: what is open, what survives',
    body: `${term(`$ docker compose port api 8080
127.0.0.1:41871
$ ss -ltn | grep -E ":(6379|41871) "          # listening ports on host
LISTEN 127.0.0.1:41871                        # Redis 6379 is NOT exposed on host
$ docker compose down && time docker compose up -d --wait
Network sb-c17_default Removed  …  Container sb-c17-api-1 Healthy
⏱ 14.1 s
$ docker compose exec db psql -U labflow -d labflow -tAc "select count(*) from flyway_schema_history"
5
api-1 | Schema "public" is up to date. No migration necessary.
api-1 | Started LabflowApplication in 7.133 seconds`, { sm: true, hl: [4, 7, 9, 10], title: 'open sockets & restart with named volume' })}
${bang(['Command', 'Containers &amp; network', 'Named volume (db-data)', 'When to use'], [
  ['<span style="white-space:nowrap">' + c('docker compose down') + '</span>', 'Removed', '<span class="xanh">Kept</span> (restart 14.1 s, 5 migrations kept)', 'Daily stop / config updates'],
  ['<span style="white-space:nowrap">' + c('docker compose down -v') + '</span>', 'Removed', '<span class="do">Deleted</span> (all DB data wiped)', 'From-zero CI only — dangerous elsewhere'],
  ['<span style="white-space:nowrap">' + c('down -v --rmi local') + '</span>', 'Removed + local images', '<span class="do">Deleted</span> (full rebuild 22.8 s)', 'Verify clean onboarding from zero'],
], { crit: true, co: 18 })}`,
  },

  {
    t: 'Same Redis in tests: Testcontainers &amp; CI',
    body: `${java(`public interface TcChung {
    // … PostgreSQL container as in Chapter 18 …
    @ServiceConnection(name = "redis")
    GenericContainer<?> REDIS = new GenericContainer<>("redis:7-alpine")
        .withExposedPorts(6379)
        .withCreateContainerCmdModifier(c -> c
            .withName("sb-c17-tc-redis-" + ProcessHandle.current().pid())
            .getHostConfig().withMemory(256L << 20).withMemorySwap(256L << 20)
            .withNanoCPUs(1_000_000_000L));
}`, { sm: true, hl: [3, 4] })}
${ciTestSvg()}
<p style="font-size:20px;margin:0">Adding Redis to the app means tests need Redis too — otherwise every cached test call waits for a timeout.</p>`,
  },

  {
    t: 'Common traps: wrong vs right',
    body: `${vsd(
      `<ul style="font-size:19px;margin:0;padding-left:22px;gap:8px">
        <li><b>Plain</b> ${c('depends_on: [db, redis]')}: API starts while Postgres still initializes → ${c('Connection refused')}, Flyway fails, exit code 1.</li>
        <li><b>Open store ports:</b> ${c('ports: ["6379:6379"]')} listens on ${c('0.0.0.0:6379')} and bypasses host firewalls (${c('ufw')}).</li>
        <li><b>No timeout / no error handler:</b> Redis outage hangs requests for <b>60 s</b> or returns <b>500 ProblemDetail</b> to users.</li>
      </ul>`,
      `<ul style="font-size:19px;margin:0;padding-left:22px;gap:8px">
        <li><b>Health-gated boot:</b> ${c('condition: service_healthy')} on ${c('db')} &amp; ${c('redis')} + ${c('docker compose up -d --wait')}.</li>
        <li><b>Private stores:</b> zero ${c('ports')} on ${c('db')}/${c('redis')}; publish API only on ${c('127.0.0.1:41871:8080')}.</li>
        <li><b>Fail fast &amp; fall back:</b> ${c('spring.data.redis.timeout=500ms')} + ${c('CacheErrorHandler')} → <b>0.5 s</b> fallback, HTTP 200.</li>
      </ul>`,
      '✗ Common mistakes',
      '✓ Production-safe setup',
    )}
${box('One more trap: down vs down -v', c('docker compose down') + ' keeps the named volume ' + c('db-data') + '. Adding ' + c('-v') + ' deletes the database — great for CI, dangerous anywhere else.', '')}`,
  },

  {
    t: 'Hacker corner: P2PInfect and open Redis (2023)',
    body: `${p2pSvg()}
${box('Why host firewalls did not save 300,000+ instances', 'Copying ' + c('ports: - "6379:6379"') + ' from a tutorial onto a cloud VM makes Docker inject its own ' + c('iptables') + ' rules, routing internet traffic straight around ' + c('ufw') + '. Defense must be structural: never publish internal stores.', 'do2')}`,
  },

  {
    t: 'At work &amp; compared with Node.js',
    body: `${two(
      cot(
        `<p style="margin:0;font-size:21px;font-weight:800;color:#245077">Spring Boot vs Node.js Compose</p>`,
        bang(['Detail', 'Spring Boot', 'Node.js'], [
          ['Stack shape', 'API + Postgres + Redis', 'Same 3 services'],
          ['Healthcheck', 'Needs ' + c('curl') + ' in image', c('node -e "fetch(…)"')],
          ['Memory limit', c('mem_limit') + ' matches JVM heap', 'Matches Node heap'],
          ['Redis trap', 'Lettuce queues 60 s', c('ioredis') + ' also queues'],
        ], { crit: true, co: 18 }),
        box('Same shape, Java specifics', 'Both courses run the same trio; Java only adds ' + c('curl') + ' for healthchecks and JVM heap alignment with ' + c('mem_limit') + ' (17.2).', 'lam'),
      ),
      cot(
        `<p style="margin:0;font-size:21px;font-weight:800;color:#b85a2b">At work — day one on SWP391</p>`,
        icards([
          [icoTerm, 'Hand off one command', 'Tell frontend &amp; tester: clone, create ' + c('secrets/') + ', run ' + c('docker compose up -d --wait') + '.'],
          [icoCheck, 'End "on my machine"', 'More than one step means teammates drift and lose days debugging local setup.'],
          [icoGit, 'Keep it green in CI', 'Keep compose at the repo root; treat a broken ' + c('compose up') + ' like a broken build (17.5).'],
        ], 1, { fs: 18 }),
      ),
    )}`,
  },

  {
    t: 'Practice lab: break it on purpose (30 min)',
    giua: true,
    body: `${steps([
      '<b>Trigger the race:</b> Time a from-zero boot, remove ' + c('condition: service_healthy') + ', run ' + c('down -v') + ' and ' + c('up') + ' a few times. What does the API log when it loses?',
      '<b>Stop Redis mid-traffic:</b> Call ' + c('/api/v1/labs/HW-04') + ' with default timeout vs ' + c('500ms') + '. Then remove ' + c('CacheErrorHandler') + ' — what HTTP status comes back?',
      '<b>Inspect host sockets:</b> Set Redis ' + c('ports: ["6379:6379"]') + ', run ' + c('ss -ltn') + ', then switch to ' + c('"127.0.0.1:6379:6379"') + '. Compare listening addresses.',
    ])}
${box('Expected results', `<div style="display:flex;flex-direction:column;gap:6px">
  <div><b>1) Startup race:</b> Hikari logs ${c('Connection to db:5432 refused')}, Flyway fails, API exits with code 1 (${c('up --wait')} reports exited).</div>
  <div><b>2) Redis down:</b> Default ≈ <b>60 s → 200</b>; ${c('500ms')} ≈ <b>0.5 s → 200</b>; without ${c('CacheErrorHandler')}, ${c('QueryTimeoutException')} becomes <b>500 ProblemDetail</b>.</div>
  <div><b>3) Host sockets:</b> ${c('0.0.0.0:6379')} &amp; ${c('[::]:6379')} (every interface — Docker ${c('iptables')} bypasses ${c('ufw')}) vs ${c('127.0.0.1:6379')} (this machine only).</div>
</div>`, 'xanh')}`,
  },

  {
    t: 'Check yourself: interview questions',
    giua: true,
    body: `<ol style="font-size:22px;gap:12px">
  <li>How do you guarantee the API starts only after PostgreSQL is ready — and why must the app still retry in production?</li>
  <li>Redis goes down mid-traffic. What happens with ${c('CacheErrorHandler')} alone vs with ${c('spring.data.redis.timeout=500ms')}, and what do ${c('/health')} and ${c('/readiness')} report?</li>
  <li>Why never publish Redis/PostgreSQL ports in Compose, and what is the difference between ${c('compose down')} and ${c('compose down -v')}?</li>
</ol>
${box('Answers', `<div style="display:flex;flex-direction:column;gap:6px">
  <div><b>1)</b> Healthchecks + ${c('depends_on: condition: service_healthy')} + ${c('up --wait')}; production orchestrators restart pods independently so the app still retries.</div>
  <div><b>2)</b> Alone: <b>60 s</b> hang then 200; with ${c('500ms')}: <b>0.5 s</b> fallback then 200; ${c('/health')} reports ${c('redis=DOWN')} while ${c('readinessState')} stays ${c('UP')}.</div>
  <div><b>3)</b> Published ports bypass host firewalls (<b>P2PInfect</b> — debug via ${c('127.0.0.1')} or ${c('compose exec')}); ${c('down')} keeps ${c('db-data')}, ${c('down -v')} wipes all data.</div>
</div>`, 'xanh')}`,
  },

  {
    t: 'Summary &amp; key terms',
    body: `<div style="display:flex;flex-wrap:wrap;gap:8px;font-size:18px">
  ${kw('Compose project', 'name: sb-c17')}
  ${kw('service_healthy', 'health-ordered boot')}
  ${kw('up --wait', 'blocks until healthy')}
  ${kw('Named volume', 'survives down')}
  ${kw('Compose secret', '/run/secrets/')}
  ${kw('CacheErrorHandler', 'DB fallback')}
  ${kw('Command timeout', '500ms')}
</div>
<ul style="font-size:21px;gap:6px">
  <li><b>One command from zero:</b> PostgreSQL + Redis + API healthy in <b>22.8 s</b>; restart keeping data in <b>14.1 s</b></li>
  <li><b>Safe defaults:</b> health-ordered startup, file secrets, API only on ${c('127.0.0.1')}, RAM/CPU caps on every service</li>
  <li><b>Fast cache, fast fallback:</b> hit <b>18 ms</b> vs <b>264 ms</b>; Redis down: <b>60 s</b> default → <b>0.5 s</b> with ${c('spring.data.redis.timeout=500ms')}</li>
  <li><b>Same Redis in CI:</b> ${c('TcChung')} + ${c('@ServiceConnection(name = "redis")')} — 16 tests green</li>
  <li><b>Never publish Redis to the internet</b> — P2PInfect, 2023</li>
</ul>
${box('Next — Lesson 17.5', 'Keep this Compose stack verified automatically in CI — and treat a broken ' + c('docker compose up') + ' like a broken build.', 'lam')}`,
  },
]);
