/**
 * rds-10-2 — Redis · Chapter 10 · Lesson 10.2 "Network exposure: why Redis got attacked so often" (slide EN, kiểu FU).
 * Nguồn: ngu-canh/bai-web.html. Mọi lệnh và output đều lấy nguyên từ bài web.
 */
import { lamDeck, runRedis, bang, two, box, steps, cards, icards, iconSvg, hub, layers, vsd, kw, c } from './_rds-chung.mjs';

export const deck = {
  key: 'rds-10-2',
  code: 'RDS 10.2',
  title: 'Network exposure: why Redis got attacked so often',
  sub: 'bind · protected-mode · ACL GENPASS · Unix sockets · mutual TLS',
};

/* SVG 1 (Slide 3): Ẩn dụ đời thường — phòng mở trong toà nhà khoá vs đặt ra vỉa hè. */
const trustedVsStreet = () => `<svg viewBox="0 0 1110 300" width="1110" height="300" font-family="Arial">
  <defs>
    <marker id="arG" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#2f7d4f"/></marker>
    <marker id="arR" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#c0392b"/></marker>
  </defs>
  <rect x="6" y="8" width="530" height="284" rx="14" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="3"/>
  <text x="271" y="42" text-anchor="middle" font-size="22" font-weight="800" fill="#1f6b40">Intended: inside a trusted network</text>
  <rect x="28" y="60" width="486" height="176" rx="12" fill="#fff" stroke="#2f7d4f" stroke-width="2.5" stroke-dasharray="8 5"/>
  <rect x="46" y="96" width="136" height="104" rx="10" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <text x="114" y="138" text-anchor="middle" font-size="20" font-weight="800" fill="#245077">Firewall</text>
  <text x="114" y="164" text-anchor="middle" font-size="16" fill="#555">only your</text>
  <text x="114" y="184" text-anchor="middle" font-size="16" fill="#555">app hosts</text>
  <line x1="184" y1="148" x2="252" y2="148" stroke="#2f7d4f" stroke-width="3.5" marker-end="url(#arG)"/>
  <text x="218" y="136" text-anchor="middle" font-size="16" font-weight="700" fill="#1f6b40">private</text>
  <rect x="258" y="90" width="236" height="116" rx="12" fill="#fffaf5" stroke="#e08a1e" stroke-width="3"/>
  <text x="376" y="128" text-anchor="middle" font-size="22" font-weight="800" fill="#b85a2b">Redis (:6379)</text>
  <text x="376" y="156" text-anchor="middle" font-size="17" fill="#555">open desk, fast access</text>
  <text x="376" y="182" text-anchor="middle" font-size="17" font-weight="700" fill="#1f6b40">zero public reachability</text>
  <text x="271" y="272" text-anchor="middle" font-size="19" font-weight="700" fill="#1f6b40">Safe: the building gate blocks outsiders</text>

  <rect x="574" y="8" width="530" height="284" rx="14" fill="#fdf0ee" stroke="#c0392b" stroke-width="3"/>
  <text x="839" y="42" text-anchor="middle" font-size="22" font-weight="800" fill="#a52a1d">Exposed: placed on the public street</text>
  <rect x="596" y="60" width="486" height="176" rx="12" fill="#fff" stroke="#c0392b" stroke-width="2.5" stroke-dasharray="6 5"/>
  <rect x="614" y="96" width="152" height="104" rx="10" fill="#fdf0ee" stroke="#c0392b" stroke-width="2.5"/>
  <text x="690" y="136" text-anchor="middle" font-size="20" font-weight="800" fill="#a52a1d">Scanners</text>
  <text x="690" y="162" text-anchor="middle" font-size="16" fill="#555">index port 6379</text>
  <text x="690" y="184" text-anchor="middle" font-size="16" font-weight="700" fill="#c0392b">in minutes</text>
  <line x1="768" y1="148" x2="836" y2="148" stroke="#c0392b" stroke-width="3.5" marker-end="url(#arR)"/>
  <text x="802" y="136" text-anchor="middle" font-size="16" font-weight="700" fill="#c0392b">public</text>
  <rect x="842" y="90" width="222" height="116" rx="12" fill="#fff7ef" stroke="#c0392b" stroke-width="3"/>
  <text x="953" y="128" text-anchor="middle" font-size="22" font-weight="800" fill="#a52a1d">Redis (:6379)</text>
  <text x="953" y="156" text-anchor="middle" font-size="17" fill="#555">no auth, full commands</text>
  <text x="953" y="182" text-anchor="middle" font-size="17" font-weight="700" fill="#c0392b">automated takeover</text>
  <text x="839" y="272" text-anchor="middle" font-size="19" font-weight="700" fill="#a52a1d">Dangerous: same open desk, anyone walks in</text>
</svg>`;

/* SVG 2 (Slide 5): Hai kiểu chiếm quyền lúc chạy — CONFIG SET ghi tệp & REPLICAOF thay dữ liệu. */
const attackFlows = () => `<svg viewBox="0 0 1110 340" width="1110" height="340" font-family="Arial">
  <defs>
    <marker id="atR" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#c0392b"/></marker>
    <marker id="atO" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#b85a2b"/></marker>
  </defs>
  <rect x="4" y="4" width="534" height="332" rx="14" fill="#fdf0ee" stroke="#c0392b" stroke-width="3"/>
  <text x="271" y="38" text-anchor="middle" font-size="21" font-weight="800" fill="#a52a1d">1. CONFIG SET → arbitrary file write</text>
  <rect x="28" y="54" width="486" height="62" rx="10" fill="#fff" stroke="#c0392b" stroke-width="2"/>
  <text x="271" y="80" text-anchor="middle" font-size="17" font-weight="700" fill="#262626" font-family="Menlo,monospace">CONFIG SET dir /path  &amp;  dbfilename ...</text>
  <text x="271" y="104" text-anchor="middle" font-size="16" fill="#555">changeable at runtime before Redis 7</text>
  <line x1="271" y1="116" x2="271" y2="142" stroke="#c0392b" stroke-width="3" marker-end="url(#atR)"/>
  <rect x="28" y="146" width="486" height="62" rx="10" fill="#fff" stroke="#c0392b" stroke-width="2"/>
  <text x="271" y="172" text-anchor="middle" font-size="17" font-weight="700" fill="#262626" font-family="Menlo,monospace">SET key "&lt;attacker data&gt;"  &amp;  SAVE</text>
  <text x="271" y="196" text-anchor="middle" font-size="16" fill="#555">writes attacker-controlled bytes to that path</text>
  <line x1="271" y1="208" x2="271" y2="234" stroke="#c0392b" stroke-width="3" marker-end="url(#atR)"/>
  <rect x="28" y="238" width="486" height="80" rx="10" fill="#c0392b"/>
  <text x="271" y="270" text-anchor="middle" font-size="19" font-weight="800" fill="#fff">Any path the Redis OS user can write</text>
  <text x="271" y="298" text-anchor="middle" font-size="17" fill="#fde2e0">Default installs as root → remote code execution</text>

  <rect x="572" y="4" width="534" height="332" rx="14" fill="#fff7ef" stroke="#b85a2b" stroke-width="3"/>
  <text x="839" y="38" text-anchor="middle" font-size="21" font-weight="800" fill="#b85a2b">2. REPLICAOF → instant takeover</text>
  <rect x="596" y="54" width="486" height="62" rx="10" fill="#fff" stroke="#b85a2b" stroke-width="2"/>
  <text x="839" y="80" text-anchor="middle" font-size="17" font-weight="700" fill="#262626" font-family="Menlo,monospace">REPLICAOF &lt;attacker-host&gt; &lt;port&gt;</text>
  <text x="839" y="104" text-anchor="middle" font-size="16" fill="#555">runtime command — takes effect immediately</text>
  <line x1="839" y1="116" x2="839" y2="142" stroke="#b85a2b" stroke-width="3" marker-end="url(#atO)"/>
  <rect x="596" y="146" width="486" height="62" rx="10" fill="#fff" stroke="#b85a2b" stroke-width="2"/>
  <text x="839" y="172" text-anchor="middle" font-size="18" font-weight="700" fill="#262626">Syncs from attacker-controlled server</text>
  <text x="839" y="196" text-anchor="middle" font-size="16" fill="#555">replaces your entire dataset with theirs</text>
  <line x1="839" y1="208" x2="839" y2="234" stroke="#b85a2b" stroke-width="3" marker-end="url(#atO)"/>
  <rect x="596" y="238" width="486" height="80" rx="10" fill="#b85a2b"/>
  <text x="839" y="270" text-anchor="middle" font-size="19" font-weight="800" fill="#fff">Instant, total dataset replacement</text>
  <text x="839" y="298" text-anchor="middle" font-size="17" fill="#fff3e0">Reversible only from backups (Chapter 11)</text>
</svg>`;

/* SVG 3 (Slide 8): Cây điều kiện của protected-mode (Redis 3.2+). */
const protectedModeGate = () => `<svg viewBox="0 0 1110 154" width="1110" height="154" font-family="Arial">
  <defs><marker id="pmA" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#b85a2b"/></marker></defs>
  <rect x="4" y="18" width="236" height="118" rx="12" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <text x="122" y="64" text-anchor="middle" font-size="20" font-weight="800" fill="#245077">External client</text>
  <text x="122" y="94" text-anchor="middle" font-size="16" fill="#555">not loopback</text>
  <text x="122" y="116" text-anchor="middle" font-size="16" fill="#555">(not 127.0.0.1 / ::1)</text>
  <line x1="242" y1="77" x2="278" y2="77" stroke="#b85a2b" stroke-width="3" marker-end="url(#pmA)"/>

  <rect x="284" y="18" width="236" height="118" rx="12" fill="#fff7ef" stroke="#e08a1e" stroke-width="2.5"/>
  <text x="402" y="64" text-anchor="middle" font-size="20" font-weight="800" fill="#b85a2b">No bind limit</text>
  <text x="402" y="94" text-anchor="middle" font-size="16" fill="#555">no explicit bind</text>
  <text x="402" y="116" text-anchor="middle" font-size="16" fill="#555">restriction set</text>
  <line x1="522" y1="77" x2="558" y2="77" stroke="#b85a2b" stroke-width="3" marker-end="url(#pmA)"/>
  <text x="540" y="64" text-anchor="middle" font-size="18" font-weight="800" fill="#b85a2b">&amp;</text>

  <rect x="564" y="18" width="236" height="118" rx="12" fill="#fff7ef" stroke="#e08a1e" stroke-width="2.5"/>
  <text x="682" y="64" text-anchor="middle" font-size="20" font-weight="800" fill="#b85a2b">No password</text>
  <text x="682" y="94" text-anchor="middle" font-size="16" fill="#555" font-family="Menlo,monospace">requirepass ""</text>
  <text x="682" y="116" text-anchor="middle" font-size="16" fill="#555">for default user</text>
  <line x1="802" y1="77" x2="838" y2="77" stroke="#b85a2b" stroke-width="3" marker-end="url(#pmA)"/>

  <rect x="844" y="8" width="262" height="138" rx="12" fill="#fdf0ee" stroke="#c0392b" stroke-width="3"/>
  <text x="975" y="50" text-anchor="middle" font-size="24" font-weight="800" fill="#c0392b">DENIED</text>
  <text x="975" y="80" text-anchor="middle" font-size="17" font-weight="700" fill="#262626" font-family="Menlo,monospace">protected-mode yes</text>
  <text x="975" y="108" text-anchor="middle" font-size="16" fill="#555">Added in Redis 3.2 to</text>
  <text x="975" y="130" text-anchor="middle" font-size="16" fill="#555">catch misconfigurations</text>
</svg>`;

/* SVG 4 (Slide 9): Container -p 6379:6379 vượt qua bind bên trong vs giới hạn 127.0.0.1 / Docker network. */
const dockerTrapSvg = () => `<svg viewBox="0 0 1110 245" width="1110" height="245" font-family="Arial">
  <defs>
    <marker id="dkR" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#c0392b"/></marker>
    <marker id="dkG" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#2f7d4f"/></marker>
  </defs>
  <rect x="4" y="6" width="534" height="232" rx="14" fill="#fdf0ee" stroke="#c0392b" stroke-width="2.5"/>
  <text x="271" y="36" text-anchor="middle" font-size="20" font-weight="800" fill="#a52a1d">docker run -p 6379:6379</text>
  <rect x="20" y="66" width="132" height="106" rx="10" fill="#fff" stroke="#c0392b" stroke-width="2"/>
  <text x="86" y="110" text-anchor="middle" font-size="18" font-weight="800" fill="#a52a1d">Internet</text>
  <text x="86" y="138" text-anchor="middle" font-size="16" fill="#555">any host</text>
  <line x1="154" y1="119" x2="210" y2="119" stroke="#c0392b" stroke-width="3.5" marker-end="url(#dkR)"/>
  <rect x="216" y="54" width="146" height="130" rx="10" fill="#c0392b"/>
  <text x="289" y="92" text-anchor="middle" font-size="18" font-weight="800" fill="#fff">Host NICs</text>
  <text x="289" y="120" text-anchor="middle" font-size="16" fill="#fde2e0" font-family="Menlo,monospace">0.0.0.0:6379</text>
  <text x="289" y="148" text-anchor="middle" font-size="16" font-weight="700" fill="#fff">every interface</text>
  <text x="289" y="170" text-anchor="middle" font-size="16" fill="#fde2e0">EXPOSED</text>
  <line x1="364" y1="119" x2="404" y2="119" stroke="#c0392b" stroke-width="3.5" marker-end="url(#dkR)"/>
  <rect x="410" y="66" width="112" height="106" rx="10" fill="#fff" stroke="#c0392b" stroke-width="2" stroke-dasharray="6 4"/>
  <text x="466" y="110" text-anchor="middle" font-size="18" font-weight="800" fill="#333">Container</text>
  <text x="466" y="138" text-anchor="middle" font-size="16" fill="#555">Redis :6379</text>
  <text x="271" y="218" text-anchor="middle" font-size="17" font-weight="700" fill="#a52a1d">Port publishing happens outside Redis!</text>

  <rect x="572" y="6" width="534" height="232" rx="14" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="839" y="36" text-anchor="middle" font-size="20" font-weight="800" fill="#1f6b40">-p 127.0.0.1:6379:6379  or  Docker net</text>
  <rect x="588" y="66" width="132" height="106" rx="10" fill="#fff" stroke="#8a8a8a" stroke-width="2"/>
  <text x="654" y="110" text-anchor="middle" font-size="18" font-weight="800" fill="#666">Internet</text>
  <text x="654" y="138" text-anchor="middle" font-size="16" fill="#888">blocked</text>
  <line x1="722" y1="119" x2="774" y2="119" stroke="#c0392b" stroke-width="3" stroke-dasharray="5 5"/>
  <text x="748" y="106" text-anchor="middle" font-size="22" font-weight="800" fill="#c0392b">✗</text>
  <rect x="782" y="54" width="150" height="130" rx="10" fill="#2f7d4f"/>
  <text x="857" y="92" text-anchor="middle" font-size="18" font-weight="800" fill="#fff">Local / Net</text>
  <text x="857" y="120" text-anchor="middle" font-size="16" fill="#d8f3e3" font-family="Menlo,monospace">127.0.0.1</text>
  <text x="857" y="148" text-anchor="middle" font-size="16" fill="#d8f3e3">or no -p flag</text>
  <text x="857" y="170" text-anchor="middle" font-size="16" font-weight="700" fill="#fff">PRIVATE</text>
  <line x1="934" y1="119" x2="972" y2="119" stroke="#2f7d4f" stroke-width="3.5" marker-end="url(#dkG)"/>
  <rect x="978" y="66" width="112" height="106" rx="10" fill="#fff" stroke="#2f7d4f" stroke-width="2" stroke-dasharray="6 4"/>
  <text x="1034" y="110" text-anchor="middle" font-size="18" font-weight="800" fill="#333">Container</text>
  <text x="1034" y="138" text-anchor="middle" font-size="16" fill="#555">Redis :6379</text>
  <text x="839" y="218" text-anchor="middle" font-size="17" font-weight="700" fill="#1f6b40">App reaches Redis; public NIC never listens</text>
</svg>`;

/* SVG 5 (Slide 11): Tốc độ đoán AUTH 158,731/giây vs entropy 256 bit. */
const bruteForceSvg = () => `<svg viewBox="0 0 1110 194" width="1110" height="194" font-family="Arial">
  <defs><marker id="bfR" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#c0392b"/></marker></defs>
  <rect x="4" y="6" width="356" height="182" rx="14" fill="#fdf0ee" stroke="#c0392b" stroke-width="3"/>
  <text x="182" y="42" text-anchor="middle" font-size="18" font-weight="800" fill="#a52a1d">ONE CLIENT · ONE LAPTOP</text>
  <text x="182" y="96" text-anchor="middle" font-size="46" font-weight="800" fill="#c0392b" font-family="Menlo,monospace">158,731</text>
  <text x="182" y="128" text-anchor="middle" font-size="20" font-weight="700" fill="#333">AUTH guesses / second</text>
  <text x="182" y="164" text-anchor="middle" font-size="16" fill="#a52a1d">no delay · no lockout · no rate limit</text>

  <line x1="364" y1="54" x2="424" y2="54" stroke="#c0392b" stroke-width="4" marker-end="url(#bfR)"/>
  <line x1="364" y1="142" x2="410" y2="142" stroke="#2f7d4f" stroke-width="3.5" stroke-dasharray="6 5"/>
  <line x1="414" y1="124" x2="414" y2="160" stroke="#2f7d4f" stroke-width="5" stroke-linecap="round"/>
  <text x="387" y="132" text-anchor="middle" font-size="18" font-weight="800" fill="#2f7d4f">✗</text>

  <rect x="430" y="10" width="676" height="80" rx="12" fill="#fff7ef" stroke="#c0392b" stroke-width="2.5"/>
  <text x="454" y="42" font-size="20" font-weight="800" fill="#a52a1d">✗ Short / dictionary password</text>
  <text x="454" y="70" font-size="18" fill="#555">Not a real password here — just a formality against automated guessing</text>

  <rect x="430" y="104" width="676" height="80" rx="12" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="454" y="136" font-size="20" font-weight="800" fill="#1f6b40">✓ ACL GENPASS 256 (64 hex chars)</text>
  <text x="454" y="164" font-size="18" fill="#555">256 bits of entropy — beyond brute force by any margin that matters</text>
</svg>`;

/* SVG 6 (Slide 13): Loopback TCP vs Unix Domain Socket. */
const unixVsTcpSvg = () => `<svg viewBox="0 0 1110 218" width="1110" height="218" font-family="Arial">
  <defs>
    <marker id="utO" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#b85a2b"/></marker>
    <marker id="utG" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#2f7d4f"/></marker>
  </defs>
  <rect x="4" y="6" width="1102" height="94" rx="12" fill="#fffaf5" stroke="#e08a1e" stroke-width="2"/>
  <text x="24" y="44" font-size="18" font-weight="800" fill="#b85a2b">Loopback TCP</text>
  <text x="24" y="70" font-size="16" fill="#666">127.0.0.1:6379</text>
  <rect x="190" y="24" width="116" height="58" rx="9" fill="#eef4fa" stroke="#336791" stroke-width="2"/>
  <text x="248" y="60" text-anchor="middle" font-size="19" font-weight="700" fill="#245077">App</text>
  <line x1="308" y1="53" x2="352" y2="53" stroke="#b85a2b" stroke-width="3" marker-end="url(#utO)"/>
  <rect x="358" y="24" width="184" height="58" rx="9" fill="#fff" stroke="#e08a1e" stroke-width="2"/>
  <text x="450" y="60" text-anchor="middle" font-size="18" font-weight="700" fill="#b85a2b">TCP/IP stack</text>
  <line x1="544" y1="53" x2="588" y2="53" stroke="#b85a2b" stroke-width="3" marker-end="url(#utO)"/>
  <rect x="594" y="24" width="144" height="58" rx="9" fill="#fff" stroke="#e08a1e" stroke-width="2"/>
  <text x="666" y="60" text-anchor="middle" font-size="18" font-weight="700" fill="#b85a2b">Port 6379</text>
  <line x1="740" y1="53" x2="784" y2="53" stroke="#b85a2b" stroke-width="3" marker-end="url(#utO)"/>
  <rect x="790" y="24" width="116" height="58" rx="9" fill="#fff7ef" stroke="#b85a2b" stroke-width="2.5"/>
  <text x="848" y="60" text-anchor="middle" font-size="19" font-weight="800" fill="#b85a2b">Redis</text>
  <text x="926" y="48" font-size="17" font-weight="700" fill="#666">network stack</text>
  <text x="926" y="72" font-size="16" fill="#666">baseline latency</text>

  <rect x="4" y="116" width="1102" height="96" rx="12" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="24" y="154" font-size="18" font-weight="800" fill="#1f6b40">Unix socket</text>
  <text x="24" y="180" font-size="16" fill="#1f6b40">same host only</text>
  <rect x="190" y="135" width="116" height="58" rx="9" fill="#eef4fa" stroke="#336791" stroke-width="2"/>
  <text x="248" y="171" text-anchor="middle" font-size="19" font-weight="700" fill="#245077">App</text>
  <line x1="308" y1="164" x2="358" y2="164" stroke="#2f7d4f" stroke-width="3.5" marker-end="url(#utG)"/>
  <rect x="364" y="131" width="368" height="66" rx="9" fill="#fff" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="548" y="159" text-anchor="middle" font-size="17" font-weight="800" fill="#1f6b40" font-family="Menlo,monospace">/run/redis/redis.sock</text>
  <text x="548" y="184" text-anchor="middle" font-size="16" fill="#555">OS file permissions (mode 770) = ACL</text>
  <line x1="734" y1="164" x2="784" y2="164" stroke="#2f7d4f" stroke-width="3.5" marker-end="url(#utG)"/>
  <rect x="790" y="135" width="116" height="58" rx="9" fill="#fff7ef" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="848" y="171" text-anchor="middle" font-size="19" font-weight="800" fill="#1f6b40">Redis</text>
  <text x="926" y="158" font-size="17" font-weight="800" fill="#1f6b40">25–50% faster</text>
  <text x="926" y="182" font-size="16" fill="#1f6b40">no TCP port to scan</text>
</svg>`;

/* Icon nét mảnh dùng cho icards. */
const icoKey = iconSvg('<circle cx="8" cy="15" r="4"/><path d="M11 12l9-9M17 6l3 3M14 9l2 2"/>', '#c0392b', 40);
const icoFile = iconSvg('<path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><path d="M14 2v6h6M9 15l2 2 4-4"/>', '#b85a2b', 40);
const icoRadar = iconSvg('<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><path d="M12 12l6-6"/>', '#e08a1e', 40);
const icoSync = iconSvg('<path d="M21 12a9 9 0 0 0-15.5-6.3L3 8"/><path d="M3 3v5h5"/><path d="M3 12a9 9 0 0 0 15.5 6.3L21 16"/><path d="M21 21v-5h-5"/>', '#336791', 40);
const icoShield = iconSvg('<path d="M12 2l8 4v6c0 5-3.5 8.5-8 10-4.5-1.5-8-5-8-10V6l8-4z"/>', '#2f7d4f', 40);
const icoLock = iconSvg('<rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/>', '#336791', 40);
const icoTerm = iconSvg('<rect x="3" y="4" width="18" height="16" rx="2"/><path d="M7 9l3 3-3 3M13 15h4"/>', '#b85a2b', 40);
const icoPlug = iconSvg('<path d="M9 3v6M15 3v6M6 9h12v3a6 6 0 0 1-12 0V9zM12 18v3"/>', '#2f7d4f', 40);

export const slides = lamDeck({ chuong: 'Chapter 10 — Running Redis', bai: '10.2' }, [
  /* 1 · Cover */
  {
    cover: true,
    t: 'Network exposure:<br>why Redis got attacked<br>so often',
    sub: 'Trusted-network assumption · bind &amp; protected-mode ·<br>ACL GENPASS · Unix sockets · mutual TLS',
  },

  /* 2 · Learning goals */
  {
    t: 'What you will get from this lesson',
    to: true,
    body: `
<ul>
<li>Why an exposed Redis is a <b>full takeover</b>, not “just” a data leak</li>
<li>How ${c('bind')}, ${c('protected-mode')}, and ${c('ss -lntp')} work (plus the Docker trap)</li>
<li>Why weak passwords fall at <b>158k AUTH/s</b> — and how ${c('ACL GENPASS')} fixes it</li>
<li>Two ways to drop plain TCP: <b>Unix sockets</b> and <b>mutual TLS</b></li>
<li>How “private” Redis instances quietly become public — and how to audit</li>
</ul>
${box('Why this matters for real apps', 'Shared session stores (PRJ301 CS.4 — sessions, tokens, queues) live in Redis. Exposing port 6379 hands every user session — and potentially the host — to automated scanners.', 'lam')}`,
  },

  /* 3 · Everyday example first */
  {
    t: 'Everyday example: open desk in a locked building',
    body: `
${trustedVsStreet()}
<p style="font-size:23px;margin:0">Redis was designed on an <b>explicit assumption</b>: it runs inside a <b>trusted network</b>, behind a firewall, reachable only by your own application.</p>
${box('Why Redis got attacked so often', 'That design makes Redis blazingly fast with zero friction inside a private network — and one of the <b>most reliably compromised services</b> whenever it is accidentally placed on the public internet.', 'do2')}`,
  },

  /* 4 · Why an open Redis is not "just" a data leak */
  {
    t: 'Why an open Redis is not “just” a data leak',
    body: `
${icards([
  [icoKey, 'Read &amp; write every key', 'Sessions, auth tokens, cached personal data, queue payloads. Anyone connected has your app’s exact powers — including <b>FLUSHALL</b>.'],
  [icoFile, 'CONFIG SET → file writes', `Before Redis 7, ${c('dir')} and ${c('dbfilename')} were settable at runtime: save attacker data to any writable path, and on root installs that was <b>RCE</b>. Redis 7+ blocks it by default.`],
  [icoRadar, 'Found in minutes, not weeks', 'Port <b>6379</b> on public IPs is indexed continuously. Accidental exposure during a deploy is probed the <b>same hour</b> with automated payloads.'],
  [icoSync, 'REPLICAOF hijack', 'Runtime command tells your Redis to sync from an attacker’s server — <b>replacing your entire dataset</b> instantly (Chapter 11).'],
], 2, { fs: 19 })}
${box('Reachability + no auth = full takeover', 'Once an attacker opens a TCP connection to port 6379 without auth, they do not merely read data — they can rewrite files, wipe keys, or hijack replication.', 'do2')}`,
  },

  /* 5 · Inside the two worst runtime attacks */
  {
    t: 'Inside the two worst runtime attacks',
    body: `
${attackFlows()}
${box('The defence is not clever config — it is not being reachable', 'Put Redis on loopback or a private network with a firewall allowing <b>only your application hosts</b>. Relying on authentication alone means one forgotten config line exposes everything.', 'do2')}`,
  },

  /* 6 · Defence in depth (layers) */
  {
    t: 'Defence in depth: four layers around Redis',
    body: `
${layers([
  { t: '1. Private network + firewall', s: 'app hosts only', mau: '#2f7d4f', ben: 'Primary defence: unreachable' },
  { t: '2. Interface binding', s: 'bind 127.0.0.1 / private IP', mau: '#336791', ben: 'Socket never opens on public NIC' },
  { t: '3. Transport layer', s: 'Unix socket or mutual TLS', mau: '#e08a1e', ben: 'No TCP port, or encrypted + mTLS' },
  { t: '4. Strong authentication', s: 'ACL GENPASS + ACL user', mau: '#b85a2b', ben: 'Still holds if network rules drift' },
], { bh: 72, gap: 26, fs: 21, mui: ['plus', 'plus', 'plus'] })}
${box('Stack the layers', 'Network isolation is the primary defence; strong authentication is the seatbelt that still holds when a firewall, container flag, or route changes unexpectedly.', 'xanh')}`,
  },

  /* 7 · Checking exposure: bind, protected-mode, and ss */
  {
    t: 'Checking exposure: bind, protected-mode, and ss',
    body: `
${runRedis(`redis-cli CONFIG GET bind protected-mode requirepass
# What is actually listening, and on what?
ss -lntp | grep 6379`, `1) "bind"
2) "127.0.0.1 -::1"
3) "protected-mode"
4) "yes"
5) "requirepass"
6) ""
LISTEN 0 511 127.0.0.1:6379 0.0.0.0:* users:(("redis-server",pid=1284,fd=7))
LISTEN 0 511    [::1]:6379    [::]:*  users:(("redis-server",pid=1284,fd=8))`, { hlOut: [2, 4, 7, 8] })}
${two(
  box('bind 127.0.0.1 -::1 (default)', `Strongest single line in ${c('redis.conf')}: no socket is opened on other NICs, so a firewall error cannot expose it. The ${c('-')} prefix means “bind if it exists, do not fail startup if missing”.`, 'xanh'),
  box('Verify with ss, not the config', `The config says what was <b>requested</b>; ${c('ss -lntp')} shows what is <b>actually listening</b>. They disagree often — especially with containers.`, 'lam')
)}`,
  },

  /* 8 · How protected-mode catches misconfiguration */
  {
    t: 'protected-mode: the Redis 3.2 safety net',
    body: `
${runRedis(`# From another host, with no password set and protected-mode on:
redis-cli -h 10.0.1.42 PING`, `(error) DENIED Redis is running in protected mode because protected mode is enabled
and no password is set for the default user. In this mode connections are only
accepted from the loopback interface. If you want to connect from external computers
to Redis you may adopt one of the following solutions: ...`, { hlOut: [1] })}
${protectedModeGate()}
${box('Safety net, not your security model', 'Added in <b>Redis 3.2</b> specifically because of mass compromises. It catches accidental misconfigurations, but do not rely on it instead of proper binding, firewalling, and auth.', '')}`,
  },

  /* 9 · Binding right & the Docker trap */
  {
    t: 'Private IP vs 0.0.0.0 — and the container trap',
    body: `
${dockerTrapSvg()}
${vsd(
  `<ul style="font-size:19px;gap:5px">
<li>${c('bind 0.0.0.0')} — listens on <b>every</b> interface, including any public NIC attached later</li>
<li>${c('docker run -p 6379:6379')} — publishes to <b>every host interface</b>, bypassing Redis’s internal bind</li>
</ul>`,
  `<ul style="font-size:19px;gap:5px">
<li>${c('bind 10.0.1.42 127.0.0.1')} — private interface + loopback only when app is on another host</li>
<li>${c('-p 127.0.0.1:6379:6379')} — or <b>do not publish at all</b> and connect over a Docker network</li>
</ul>`,
  '✗ Exposes port 6379 publicly',
  '✓ Keeps port 6379 private'
)}`,
  },

  /* 10 · Authentication: generating a real password */
  {
    t: 'Authentication that is worth having',
    body: `
${runRedis(`redis-cli ACL GENPASS
redis-cli ACL GENPASS 256
redis-cli CONFIG SET requirepass "$(redis-cli ACL GENPASS)"
redis-cli PING
redis-cli -a '<the generated password>' --no-auth-warning PING`, `d1e4ab9c8f2704b3c0a5e6d78f91b2c3
c8f9d2e1a4b7063f5e8d9c2a1b4e7f60d3c8a9b2e5f1074d6c9b8a3e2f5d1c40
OK
(error) NOAUTH Authentication required.
PONG`, { hl: [2, 3], hlOut: [2, 4, 5] })}
${two(
  box('ACL GENPASS 256', `Generates <b>256 bits of entropy</b> (64 hex characters). Always use ${c('ACL GENPASS')} rather than inventing a password yourself.`, 'xanh'),
  box('Prefer a named ACL user', `${c('requirepass')} sets the password for ${c('default')}, which has ${c('+@all ~* &*')} (every command on every key). Named least-privilege users → <b>Lesson 10.3</b>.`, 'lam')
)}`,
  },

  /* 11 · Why weak passwords fail: 158,731 AUTH/s */
  {
    t: 'Why weak passwords fail: 158,731 AUTH/sec',
    body: `
${runRedis(`# How fast can something guess? Measure it.
redis-benchmark -t auth -n 100000 -q 2>/dev/null \\
  || redis-cli --no-auth-warning INFO stats | grep total_connections`, `AUTH: 158731.02 requests per second`, { hlOut: [1] })}
${bruteForceSvg()}
${box('Why Redis has no login throttling', 'Redis was designed for trusted clients, so it has <b>no login delay, no lockout, and no rate limit</b> on AUTH. A human-chosen password does not hold up here.', 'do2')}`,
  },

  /* 12 · Safe vs leaky password handling + requirepass vs ACL */
  {
    t: 'Handling passwords safely — never use -a',
    body: `
${vsd(
  `<p style="font-size:20px;margin:0">${c('redis-cli -a secret PING')}</p>
<ul style="font-size:19px;margin-top:6px;gap:4px">
<li>Leaks into the OS process list (${c('ps')}) — visible to <b>every user on the box</b></li>
<li>Saved in plain text inside your <b>shell history</b></li>
</ul>`,
  `<p style="font-size:20px;margin:0">Keep secrets out of command arguments:</p>
<ul style="font-size:19px;margin-top:6px;gap:4px">
<li>Set ${c('REDISCLI_AUTH')} in the environment</li>
<li>Let ${c('redis-cli')} prompt interactively, or read from a file restricted to the deploy user</li>
</ul>`,
  '✗ Leaks credentials on the machine',
  '✓ Safe ways to authenticate'
)}
${bang(['Credential style', 'Identity', 'Permissions', 'Verdict'], [
  [`${c('requirepass')}`, `${c('default')} user`, `${c('+@all ~* &*')} — every command &amp; key`, 'Minimum baseline; too broad'],
  ['Named ACL user', 'App-specific user', 'Only commands &amp; keys the app needs', '<span class="xanh">Preferred (Lesson 10.3)</span>'],
], { crit: true, co: 20, cap: 'requirepass vs named ACL user' })}
${box('Set auth everywhere', 'Configure a generated password or ACL user <b>even on instances you are sure are unreachable</b> — it is the setting that holds if the network changes.', 'xanh')}`,
  },

  /* 13 · Removing the network #1: Unix sockets */
  {
    t: 'Removing the network #1: Unix domain sockets',
    body: `
${runRedis(`redis-cli CONFIG GET unixsocket unixsocketperm
# in redis.conf:  unixsocket /run/redis/redis.sock
#                 unixsocketperm 770
redis-cli -s /run/redis/redis.sock PING`, `1) "unixsocket"
2) "/run/redis/redis.sock"
3) "unixsocketperm"
4) "770"
PONG`, { hl: [2, 3, 4], hlOut: [2, 4, 5] })}
${unixVsTcpSvg()}`,
  },

  /* 14 · Removing plain TCP #2: TLS & mutual TLS */
  {
    t: 'Removing plain TCP #2: TLS &amp; mutual TLS (Redis 6.0+)',
    body: `
${runRedis(`redis-cli CONFIG GET tls-port tls-cert-file tls-auth-clients
redis-cli --tls --cert client.crt --key client.key --cacert ca.crt -p 6380 PING`, `1) "tls-port"
2) "6380"
3) "tls-cert-file"
4) "/etc/redis/tls/redis.crt"
5) "tls-auth-clients"
6) "yes"
PONG`, { hl: [2], hlOut: [2, 6, 7] })}
${cards([
  ['Turn off plain TCP', `Many distros ship TLS with <span style="white-space:nowrap">${c('tls-port 0')}</span>. Adding <span style="white-space:nowrap">${c('tls-port 6380')}</span> keeps TCP on — set <span style="white-space:nowrap">${c('port 0')}</span> to disable plain TCP.`],
  ['Mutual TLS (mTLS)', `<span style="white-space:nowrap">${c('tls-auth-clients yes')}</span> requires a CA-signed client cert — stronger than a password and true access control, not just encryption.`],
  ['Internal traffic &amp; cost', `Also set <span style="white-space:nowrap">${c('tls-replication yes')}</span> and <span style="white-space:nowrap">${c('tls-cluster yes')}</span> (Ch. 11) for internal sync. Measure cost with <span style="white-space:nowrap">${c('redis-benchmark --tls')}</span>.`],
], 3)}`,
  },

  /* 15 · Choosing your transport & isolation setup */
  {
    t: 'Comparing Redis network &amp; transport options',
    body: `
${bang(['Setup', 'Best when', 'Network exposure', 'Key trade-off'], [
  ['<span style="white-space:nowrap">Unix socket</span><br><span class="nho" style="white-space:nowrap">mode 770</span>', 'App &amp; Redis share one host', '<b>Zero TCP</b> — no port to scan', 'Same machine only; 25–50% lower latency'],
  [`<span style="white-space:nowrap">Loopback TCP</span><br><span style="white-space:nowrap">${c('127.0.0.1 -::1')}</span>`, 'Local dev or single-host TCP client', 'Loopback only — firewall mistakes cannot expose it', `Watch Docker <span style="white-space:nowrap">${c('-p')}</span> publishing`],
  [`<span style="white-space:nowrap">Private IP + FW</span><br><span style="white-space:nowrap">${c('bind 10.0.1.42')}</span>`, 'App &amp; Redis on separate private hosts', 'Private NIC only + firewall to app hosts', 'Plaintext on the wire unless TLS enabled'],
  [`<span style="white-space:nowrap">Mutual TLS</span><br><span style="white-space:nowrap">${c('port 0 · 6380')}</span>`, 'Cross-host / regulated / untrusted LAN', 'Encrypted + CA-signed client cert', 'Noticeable throughput drop; manage certs'],
], { crit: true, co: 20 })}
${box('Always combine with auth', 'Even on a Unix socket or private IP, configure a strong password from <b>ACL GENPASS 256</b> (or a named ACL user) so one network mistake never becomes a takeover.', 'xanh')}`,
  },

  /* 16 · Real-world pitfall: how "private" becomes public (hub) */
  {
    t: 'Pitfall: assuming a private network stays private',
    body: `
${hub(['Exposed', 'Redis'], [
  { t: 'Docker -p 6379:6379', s: 'debug flag survives in compose', mau: '#c0392b' },
  { t: 'Cloud SG 0.0.0.0/0', s: 'temporary migration rule stays', mau: '#b85a2b' },
  { t: 'VPN / subnet route', s: 'quietly adds unintended hosts', mau: '#e08a1e' },
  { t: 'K8s LoadBalancer', s: 'ClusterIP swapped for quick test', mau: '#336791' },
], { h: 376, bw: 332, bh: 72, fs: 20 })}
${box('Verify reality on a schedule, not intent', `Nothing in Redis changed — the world around it did. Probe from outside, run ${c('ss -lntp')} on the host, and set auth <b>even on “unreachable” instances</b>.`, 'do2')}`,
  },

  /* 17 · Mini-exercise: audit & lock down */
  {
    t: 'Exercise: audit &amp; lock down a leaky container',
    body: `
<p style="margin:0;font-size:22px"><b>Scenario:</b> A teammate deployed Redis via ${c('docker run -p 6379:6379')} with no password. Both the app and Redis run on the same host.</p>
${steps([
  `<b>Audit reality:</b> run ${c('ss -lntp | grep 6379')} on the host and test port 6379 from outside the network`,
  `<b>Close the port:</b> replace ${c('-p 6379:6379')} with ${c('-p 127.0.0.1:6379:6379')} — or drop ${c('-p')} and use a Docker network`,
  `<b>Add real auth:</b> generate a 256-bit secret with <span style="white-space:nowrap">${c('ACL GENPASS 256')}</span> and pass it via ${c('REDISCLI_AUTH')} — never <span style="white-space:nowrap">${c('-a')}</span> (leaks in ${c('ps')} &amp; shell history)`,
  `<b>Go further:</b> for same-host native installs, use a Unix socket (${c('770')}, 25–50% faster); for cross-host, enable mTLS + <span style="white-space:nowrap">${c('port 0')}</span>`,
])}
${box('Why this order matters', 'Closing reachability stops automated scanners immediately; strong auth protects you the next time someone edits a compose file or security group.', 'xanh')}`,
  },

  /* 18 · Check yourself */
  {
    t: 'Check yourself',
    to: true,
    giua: true,
    body: `
<ol>
<li>Why is an open Redis without auth a <b>full compromise</b> rather than just a data leak?</li>
<li>Your ${c('redis.conf')} has <span style="white-space:nowrap">${c('bind 127.0.0.1')}</span>, yet your Docker Redis answers on a public IP. Why — and how do you verify?</li>
<li>Why must passwords come from <span style="white-space:nowrap">${c('ACL GENPASS')}</span>, and why avoid <span style="white-space:nowrap">${c('redis-cli -a')}</span>?</li>
</ol>
${box('Answers', `1) ${c('CONFIG SET dir/dbfilename')} + save allowed arbitrary file writes before Redis 7 (RCE as root), and ${c('REPLICAOF')} replaces the entire dataset. 2) <span style="white-space:nowrap">${c('-p 6379:6379')}</span> publishes on every host interface outside Redis; verify with <span style="white-space:nowrap">${c('ss -lntp')}</span>. 3) Redis processes ~158k ${c('AUTH')}/s with no lockout, and <span style="white-space:nowrap">${c('-a')}</span> leaks into ${c('ps')} and shell history.`, 'xanh')}`,
  },

  /* 19 · Summary & key terms */
  {
    t: 'Summary &amp; next steps',
    body: `
${icards([
  [icoShield, 'Reachability = compromise', `${c('CONFIG SET')} file writes and ${c('REPLICAOF')} turn an open port into a full takeover.`],
  [icoTerm, 'Bind, firewall &amp; verify', `Bind loopback or private IP, firewall to app hosts, and confirm reality with <span style="white-space:nowrap">${c('ss -lntp')}</span>.`],
  [icoLock, '256-bit auth everywhere', `No ${c('AUTH')} lockout (~158k/s) → use <span style="white-space:nowrap">${c('ACL GENPASS 256')}</span> even on “unreachable” instances.`],
  [icoPlug, 'Drop plain TCP when you can', `Same host → Unix socket (${c('770')}, 25–50% faster). Cross-host → mTLS + <span style="white-space:nowrap">${c('port 0')}</span>.`],
], 2, { fs: 19 })}
<div style="display:flex;flex-wrap:wrap;gap:8px;align-items:center">
${kw('bind 127.0.0.1 -::1', 'default')} ${kw('protected-mode', 'Redis 3.2+')} ${kw('ss -lntp', 'verify sockets')} ${kw('ACL GENPASS 256', '64 hex chars')} ${kw('mTLS', 'tls-auth-clients yes')} ${kw('unixsocket', 'mode 770 · no TCP')}
</div>
${box('Practice &amp; Next', '🧪 <b>Code Lab:</b> lock down an instance on <b>cuongthai.com/code-lab</b> · <b>Next: Lesson 10.3</b> — Named ACL users with least privilege.', 'lam')}`,
  },
]);
