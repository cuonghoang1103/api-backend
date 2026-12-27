/**
 * rds-11-2 — Redis · Chapter 11 · Lesson 11.2 "What replication gives you, and what it does not" (slide EN, kiểu FU).
 * Nguồn: content/courses/redis/s11-scaling.mjs › redis-11-2-replication-guarantees (bai-web.html).
 * Output redis-cli = chạy thật Redis 8 (chép nguyên từ bài web).
 */
import { lamDeck, term, runRedis, bang, two, cot, box, steps, icards, iconSvg, flow, vsd } from './_rds-chung.mjs';

export const deck = {
  key: 'rds-11-2',
  code: 'RDS 11.2',
  title: 'What replication gives you, and what it does not',
  sub: 'Async write loss · WAIT & WAITAOF · min-replicas-to-write · replica reads · manual failover',
};

const zm = (h, z = 0.94) => `<div style="zoom:${z};display:flex;flex-direction:column;gap:10px">${h}</div>`;

/* SVG 1: Ẩn dụ đời thường — Quầy thu ngân (Primary) và sổ kho phía sau (Replica). */
const analogy = () => `<svg viewBox="0 0 1110 296" width="1110" height="296" font-family="Arial">
  <defs>
    <marker id="mOr" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#b85a2b"/></marker>
    <marker id="mGr" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#2f7d4f"/></marker>
    <marker id="mRd" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#c0392b"/></marker>
  </defs>
  <rect x="14" y="64" width="206" height="148" rx="14" fill="#eef4fa" stroke="#336791" stroke-width="3"/>
  <text x="117" y="114" text-anchor="middle" font-size="23" font-weight="800" fill="#245077">Customer</text>
  <text x="117" y="144" text-anchor="middle" font-size="18" fill="#555">= client app</text>
  <text x="117" y="182" text-anchor="middle" font-size="17" font-weight="700" fill="#1f6b40">holds +OK receipt</text>

  <line x1="224" y1="112" x2="328" y2="112" stroke="#b85a2b" stroke-width="3.5" marker-end="url(#mOr)"/>
  <text x="276" y="100" text-anchor="middle" font-size="17" font-weight="700" fill="#b85a2b">SET order</text>
  <line x1="328" y1="164" x2="224" y2="164" stroke="#2f7d4f" stroke-width="3.5" marker-end="url(#mGr)"/>
  <text x="276" y="190" text-anchor="middle" font-size="18" font-weight="800" fill="#1f6b40">+OK (fast!)</text>

  <rect x="335" y="34" width="282" height="206" rx="14" fill="#fff7ef" stroke="#e08a1e" stroke-width="3.5"/>
  <text x="476" y="72" text-anchor="middle" font-size="23" font-weight="800" fill="#b85a2b">Front Counter</text>
  <text x="476" y="98" text-anchor="middle" font-size="18" fill="#666">= Primary</text>
  <text x="476" y="136" text-anchor="middle" font-size="17" fill="#333">1. Writes order locally</text>
  <text x="476" y="166" text-anchor="middle" font-size="17" fill="#333">2. Hands receipt (+OK)</text>
  <text x="476" y="196" text-anchor="middle" font-size="17" fill="#333">3. Drops slip in outbox</text>

  <line x1="622" y1="128" x2="800" y2="128" stroke="#c0392b" stroke-width="3.5" stroke-dasharray="8 6" marker-end="url(#mRd)"/>
  <text x="711" y="114" text-anchor="middle" font-size="17" font-weight="700" fill="#b85a2b">async copy later</text>
  <rect x="634" y="146" width="154" height="58" rx="8" fill="#fdf0ee" stroke="#c0392b" stroke-width="2"/>
  <text x="711" y="170" text-anchor="middle" font-size="16" font-weight="800" fill="#c0392b">Counter dies</text>
  <text x="711" y="193" text-anchor="middle" font-size="16" fill="#a52a1d">before pickup!</text>

  <rect x="808" y="34" width="288" height="206" rx="14" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="3"/>
  <text x="952" y="72" text-anchor="middle" font-size="23" font-weight="800" fill="#1f6b40">Back-Office Clerk</text>
  <text x="952" y="98" text-anchor="middle" font-size="18" fill="#666">= Replica</text>
  <text x="952" y="136" text-anchor="middle" font-size="17" fill="#333">Copies slips into backup</text>
  <text x="952" y="166" text-anchor="middle" font-size="17" font-weight="700" fill="#c0392b">Missing slip = lost order</text>
  <text x="952" y="196" text-anchor="middle" font-size="17" font-weight="700" fill="#c0392b">Won’t open front door</text>

  <text x="555" y="278" text-anchor="middle" font-size="19" font-weight="700" fill="#404040">The customer already got +OK — yet the backup clerk never saw the slip, and will not auto-takeover.</text>
</svg>`;

/* SVG 2: Cửa sổ mất dữ liệu bất đồng bộ (dưới trace thật). */
const asyncWindow = () => `<svg viewBox="0 0 1110 162" width="1110" height="162" font-family="Arial">
  <rect x="286" y="28" width="298" height="86" rx="10" fill="#fdf0ee" stroke="#c0392b" stroke-width="2.5" stroke-dasharray="6 4"/>
  <text x="435" y="19" text-anchor="middle" font-size="17" font-weight="800" fill="#c0392b">DANGER WINDOW (&lt; 1 ms on LAN — never 0)</text>
  <line x1="40" y1="80" x2="1070" y2="80" stroke="#bfbfbf" stroke-width="5" stroke-linecap="round"/>

  <circle cx="100" cy="80" r="10" fill="#2f7d4f"/>
  <text x="100" y="56" text-anchor="middle" font-size="17" font-weight="700" fill="#1f6b40">t=0</text>
  <text x="100" y="144" text-anchor="middle" font-size="17" font-weight="700" fill="#333">SET applied</text>

  <circle cx="246" cy="80" r="10" fill="#2f7d4f"/>
  <text x="246" y="56" text-anchor="middle" font-size="17" font-weight="700" fill="#1f6b40">t=0</text>
  <text x="246" y="144" text-anchor="middle" font-size="17" font-weight="700" fill="#1f6b40">+OK to client</text>

  <circle cx="435" cy="80" r="11" fill="#c0392b"/>
  <text x="435" y="56" text-anchor="middle" font-size="17" font-weight="800" fill="#c0392b">t=1</text>
  <text x="435" y="106" text-anchor="middle" font-size="16" font-style="italic" fill="#a52a1d">queued, not delivered yet</text>
  <text x="435" y="144" text-anchor="middle" font-size="17" font-weight="800" fill="#c0392b">Primary dies</text>

  <circle cx="740" cy="80" r="10" fill="#e08a1e"/>
  <text x="740" y="56" text-anchor="middle" font-size="17" font-weight="700" fill="#b85a2b">t=2</text>
  <text x="740" y="144" text-anchor="middle" font-size="17" font-weight="700" fill="#333">Replica promoted</text>

  <circle cx="975" cy="80" r="10" fill="#c0392b"/>
  <text x="975" y="56" text-anchor="middle" font-size="17" font-weight="800" fill="#c0392b">t=3</text>
  <text x="975" y="144" text-anchor="middle" font-size="17" font-weight="800" fill="#c0392b">GET → (nil)</text>
</svg>`;

/* SVG 3: Vì sao WAIT thu hẹp cửa sổ nhưng KHÔNG phải nhân bản đồng bộ. */
const waitDiagram = () => `<svg viewBox="0 0 1110 226" width="1110" height="226" font-family="Arial">
  <defs>
    <marker id="mW" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#b85a2b"/></marker>
  </defs>
  <rect x="8" y="16" width="236" height="164" rx="12" fill="#eef4fa" stroke="#336791" stroke-width="3"/>
  <text x="126" y="48" text-anchor="middle" font-size="19" font-weight="800" fill="#245077">1. SET runs first</text>
  <text x="126" y="84" text-anchor="middle" font-size="17" fill="#333">Primary applies write</text>
  <text x="126" y="114" text-anchor="middle" font-size="17" font-weight="700" fill="#1f6b40">and replies +OK</text>
  <text x="126" y="146" text-anchor="middle" font-size="16" fill="#555">before WAIT begins</text>

  <line x1="246" y1="98" x2="274" y2="98" stroke="#b85a2b" stroke-width="3" marker-end="url(#mW)"/>

  <rect x="278" y="16" width="208" height="164" rx="12" fill="#fdf0ee" stroke="#c0392b" stroke-width="2.5" stroke-dasharray="7 5"/>
  <text x="382" y="48" text-anchor="middle" font-size="19" font-weight="800" fill="#c0392b">Gap A</text>
  <text x="382" y="84" text-anchor="middle" font-size="17" fill="#a52a1d">Primary crashes</text>
  <text x="382" y="114" text-anchor="middle" font-size="17" fill="#a52a1d">between SET</text>
  <text x="382" y="144" text-anchor="middle" font-size="17" fill="#a52a1d">and WAIT</text>

  <line x1="488" y1="98" x2="516" y2="98" stroke="#b85a2b" stroke-width="3" marker-end="url(#mW)"/>

  <rect x="520" y="16" width="262" height="164" rx="12" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="3"/>
  <text x="651" y="48" text-anchor="middle" font-size="19" font-weight="800" fill="#1f6b40">2. WAIT 1 100</text>
  <text x="651" y="84" text-anchor="middle" font-size="17" fill="#333">Blocks until N replicas</text>
  <text x="651" y="114" text-anchor="middle" font-size="17" fill="#333">ACK current offset;</text>
  <text x="651" y="146" text-anchor="middle" font-size="17" font-weight="700" fill="#1f6b40">returns actual count</text>

  <line x1="784" y1="98" x2="812" y2="98" stroke="#b85a2b" stroke-width="3" marker-end="url(#mW)"/>

  <rect x="816" y="16" width="286" height="164" rx="12" fill="#fdf0ee" stroke="#c0392b" stroke-width="2.5" stroke-dasharray="7 5"/>
  <text x="959" y="48" text-anchor="middle" font-size="19" font-weight="800" fill="#c0392b">Gap B (RAM ACK)</text>
  <text x="959" y="84" text-anchor="middle" font-size="17" fill="#a52a1d">Replica ACKed in RAM,</text>
  <text x="959" y="114" text-anchor="middle" font-size="17" fill="#a52a1d">not persisted to disk yet</text>
  <text x="959" y="146" text-anchor="middle" font-size="16" font-weight="700" fill="#245077">WAITAOF adds AOF fsync</text>

  <text x="555" y="212" text-anchor="middle" font-size="18" font-weight="700" fill="#404040">WAIT shrinks the async window; it does not close it — the Redis docs state this plainly.</text>
</svg>`;

/* SVG 4: min-replicas-to-write với 1 bản sao (nhân đôi điểm lỗi) vs 2 bản sao. */
const minRepTopology = () => `<svg viewBox="0 0 1110 236" width="1110" height="236" font-family="Arial">
  <rect x="8" y="8" width="534" height="220" rx="14" fill="#fdf0ee" stroke="#c0392b" stroke-width="2.5"/>
  <text x="275" y="40" text-anchor="middle" font-size="20" font-weight="800" fill="#a52a1d">✗ 1 replica + min-replicas-to-write 1</text>
  <rect x="38" y="64" width="182" height="96" rx="10" fill="#fff" stroke="#336791" stroke-width="2.5"/>
  <text x="129" y="96" text-anchor="middle" font-size="20" font-weight="800" fill="#245077">Primary</text>
  <text x="129" y="122" text-anchor="middle" font-size="17" fill="#1f6b40">Healthy!</text>
  <text x="129" y="148" text-anchor="middle" font-size="17" font-weight="800" fill="#c0392b">→ NOREPLICAS</text>
  <line x1="224" y1="112" x2="326" y2="112" stroke="#c0392b" stroke-width="3" stroke-dasharray="6 5"/>
  <text x="275" y="102" text-anchor="middle" font-size="22" font-weight="800" fill="#c0392b">✗</text>
  <rect x="330" y="64" width="182" height="96" rx="10" fill="#fff" stroke="#c0392b" stroke-width="2.5" stroke-dasharray="6 4"/>
  <text x="421" y="104" text-anchor="middle" font-size="20" font-weight="800" fill="#a52a1d">Replica 1</text>
  <text x="421" y="136" text-anchor="middle" font-size="18" font-weight="800" fill="#c0392b">DOWN</text>
  <text x="275" y="202" text-anchor="middle" font-size="17" font-weight="700" fill="#a52a1d">Losing the replica stops writes on a healthy primary!</text>

  <rect x="568" y="8" width="534" height="220" rx="14" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="835" y="40" text-anchor="middle" font-size="20" font-weight="800" fill="#1f6b40">✓ 2 replicas + min-replicas-to-write 1</text>
  <rect x="598" y="68" width="172" height="96" rx="10" fill="#fff" stroke="#336791" stroke-width="2.5"/>
  <text x="684" y="106" text-anchor="middle" font-size="20" font-weight="800" fill="#245077">Primary</text>
  <text x="684" y="138" text-anchor="middle" font-size="18" font-weight="800" fill="#1f6b40">Writes OK ✓</text>
  <line x1="774" y1="98" x2="868" y2="82" stroke="#c0392b" stroke-width="2.5" stroke-dasharray="6 5"/>
  <line x1="774" y1="132" x2="868" y2="148" stroke="#2f7d4f" stroke-width="3.5"/>
  <rect x="872" y="54" width="204" height="54" rx="10" fill="#fff" stroke="#c0392b" stroke-width="2" stroke-dasharray="6 4"/>
  <text x="974" y="88" text-anchor="middle" font-size="17" font-weight="800" fill="#c0392b">Replica 1 · DOWN ✗</text>
  <rect x="872" y="122" width="204" height="54" rx="10" fill="#fff" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="974" y="156" text-anchor="middle" font-size="17" font-weight="800" fill="#1f6b40">Replica 2 · ACK ✓</text>
  <text x="835" y="202" text-anchor="middle" font-size="17" font-weight="700" fill="#1f6b40">One replica can fail and the service keeps accepting writes.</text>
</svg>`;

/* SVG 5: Bất ngờ 1 — đọc-thấy-cái-vừa-ghi bị hỏng và nhiễm độc bộ đệm. */
const staleCacheFlow = () => `<svg viewBox="0 0 1110 244" width="1110" height="244" font-family="Arial">
  <defs>
    <marker id="mS" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#b85a2b"/></marker>
  </defs>
  <rect x="8" y="18" width="240" height="174" rx="12" fill="#eef4fa" stroke="#336791" stroke-width="3"/>
  <text x="128" y="52" text-anchor="middle" font-size="19" font-weight="800" fill="#245077">1. User edits bio</text>
  <text x="128" y="88" text-anchor="middle" font-size="16" font-family="Menlo,monospace" fill="#333">SET profile:1042</text>
  <text x="128" y="118" text-anchor="middle" font-size="16" font-family="Menlo,monospace" font-weight="700" fill="#1f6b40">{"bio":"new"}</text>
  <text x="128" y="160" text-anchor="middle" font-size="17" fill="#555">→ Primary (:6379)</text>

  <line x1="250" y1="105" x2="282" y2="105" stroke="#b85a2b" stroke-width="3" marker-end="url(#mS)"/>

  <rect x="286" y="18" width="246" height="174" rx="12" fill="#fff7ef" stroke="#e08a1e" stroke-width="3"/>
  <text x="409" y="52" text-anchor="middle" font-size="19" font-weight="800" fill="#b85a2b">2. Next read hits</text>
  <text x="409" y="88" text-anchor="middle" font-size="16" font-family="Menlo,monospace" fill="#333">GET profile:1042</text>
  <text x="409" y="120" text-anchor="middle" font-size="17" fill="#555">→ Replica (:6380)</text>
  <text x="409" y="160" text-anchor="middle" font-size="17" font-weight="800" fill="#c0392b">40 ms behind!</text>

  <line x1="534" y1="105" x2="566" y2="105" stroke="#b85a2b" stroke-width="3" marker-end="url(#mS)"/>

  <rect x="570" y="18" width="242" height="174" rx="12" fill="#fdf0ee" stroke="#c0392b" stroke-width="3"/>
  <text x="691" y="52" text-anchor="middle" font-size="19" font-weight="800" fill="#c0392b">3. Stale answer</text>
  <text x="691" y="92" text-anchor="middle" font-size="17" font-family="Menlo,monospace" font-weight="700" fill="#c0392b">{"bio":"old"}</text>
  <text x="691" y="130" text-anchor="middle" font-size="17" fill="#333">Read-your-writes</text>
  <text x="691" y="158" text-anchor="middle" font-size="17" font-weight="700" fill="#a52a1d">is broken!</text>

  <line x1="814" y1="105" x2="846" y2="105" stroke="#b85a2b" stroke-width="3" marker-end="url(#mS)"/>

  <rect x="850" y="18" width="252" height="174" rx="12" fill="#fdf0ee" stroke="#c0392b" stroke-width="3.5"/>
  <text x="976" y="52" text-anchor="middle" font-size="19" font-weight="800" fill="#c0392b">4. Cache poisoned</text>
  <text x="976" y="90" text-anchor="middle" font-size="17" fill="#333">App caches old bio</text>
  <text x="976" y="122" text-anchor="middle" font-size="18" font-weight="800" fill="#c0392b">for its full TTL!</text>
  <text x="976" y="160" text-anchor="middle" font-size="16" fill="#666">Lesson 6.4 · Node 12.2</text>

  <text x="555" y="228" text-anchor="middle" font-size="18" font-weight="700" fill="#404040">A 40 ms lag turns into minutes of stale data if a replica read refills your cache.</text>
</svg>`;

/* SVG 6: Bất ngờ 2 — bản sao không tự hết hạn khoá; DBSIZE khác nhau mà cả hai đều đúng. */
const expiryDiagram = () => `<svg viewBox="0 0 1110 212" width="1110" height="212" font-family="Arial">
  <defs>
    <marker id="mE" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#b85a2b"/></marker>
  </defs>
  <rect x="12" y="10" width="458" height="192" rx="14" fill="#eef4fa" stroke="#336791" stroke-width="3"/>
  <text x="241" y="42" text-anchor="middle" font-size="20" font-weight="800" fill="#245077">Primary (:6379) — owns expiration</text>
  <rect x="34" y="60" width="414" height="52" rx="8" fill="#fff" stroke="#336791" stroke-width="1.8"/>
  <text x="241" y="92" text-anchor="middle" font-size="17" fill="#333"><tspan font-family="Menlo,monospace" font-weight="700">tmp</tspan> (EX 1) expires → primary deletes it</text>
  <rect x="34" y="126" width="414" height="56" rx="8" fill="#fff" stroke="#336791" stroke-width="1.8"/>
  <text x="241" y="160" text-anchor="middle" font-size="17" font-weight="700" fill="#245077">Sends explicit <tspan font-family="Menlo,monospace">DEL tmp</tspan> in stream</text>

  <line x1="474" y1="108" x2="634" y2="108" stroke="#b85a2b" stroke-width="3.5" marker-end="url(#mE)"/>
  <text x="554" y="94" text-anchor="middle" font-size="17" font-weight="800" fill="#b85a2b">explicit DEL</text>
  <text x="554" y="134" text-anchor="middle" font-size="16" fill="#666">(until it arrives)</text>

  <rect x="640" y="10" width="458" height="192" rx="14" fill="#fff7ef" stroke="#e08a1e" stroke-width="3"/>
  <text x="869" y="42" text-anchor="middle" font-size="20" font-weight="800" fill="#b85a2b">Replica (:6380) — never self-expires</text>
  <rect x="662" y="60" width="414" height="52" rx="8" fill="#fff" stroke="#e08a1e" stroke-width="1.8"/>
  <text x="869" y="92" text-anchor="middle" font-size="17" fill="#333">Still holds <tspan font-family="Menlo,monospace">tmp</tspan> → <tspan font-weight="700" fill="#b85a2b">DBSIZE counts it (41)</tspan></text>
  <rect x="662" y="126" width="414" height="56" rx="8" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2"/>
  <text x="869" y="160" text-anchor="middle" font-size="17" font-weight="700" fill="#1f6b40">GET tmp → returns (nil) (never stale!)</text>
</svg>`;

/* SVG 7: Cái bẫy 3 giờ sáng — nhân bản KHÔNG phải sẵn sàng cao. */
const manualFailover = () => `<svg viewBox="0 0 1110 278" width="1110" height="278" font-family="Arial">
  <defs>
    <marker id="mF" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#c0392b"/></marker>
    <marker id="mG" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#777"/></marker>
  </defs>
  <rect x="12" y="68" width="206" height="142" rx="14" fill="#eef4fa" stroke="#336791" stroke-width="3"/>
  <text x="115" y="114" text-anchor="middle" font-size="21" font-weight="800" fill="#245077">App Clients</text>
  <text x="115" y="146" text-anchor="middle" font-size="17" fill="#555">configured with</text>
  <text x="115" y="176" text-anchor="middle" font-size="17" font-family="Menlo,monospace" font-weight="700" fill="#c0392b">primary:6379</text>

  <line x1="222" y1="112" x2="338" y2="74" stroke="#c0392b" stroke-width="3.5" marker-end="url(#mF)"/>
  <text x="275" y="72" text-anchor="middle" font-size="17" font-weight="800" fill="#c0392b">writes ✗</text>
  <line x1="222" y1="170" x2="338" y2="206" stroke="#888" stroke-width="2.5" stroke-dasharray="7 5" marker-end="url(#mG)"/>
  <text x="268" y="232" text-anchor="middle" font-size="16" fill="#666">no auto-switch</text>

  <rect x="344" y="14" width="246" height="106" rx="12" fill="#fdf0ee" stroke="#c0392b" stroke-width="3" stroke-dasharray="7 4"/>
  <text x="467" y="48" text-anchor="middle" font-size="20" font-weight="800" fill="#c0392b">Primary (:6379)</text>
  <text x="467" y="78" text-anchor="middle" font-size="18" font-weight="800" fill="#c0392b">HOST DEAD ✗</text>
  <text x="467" y="104" text-anchor="middle" font-size="17" fill="#a52a1d">every write fails</text>

  <rect x="344" y="152" width="246" height="114" rx="12" fill="#fff7ef" stroke="#e08a1e" stroke-width="3"/>
  <text x="467" y="184" text-anchor="middle" font-size="20" font-weight="800" fill="#b85a2b">Replica (:6380)</text>
  <text x="467" y="212" text-anchor="middle" font-size="17" fill="#333">stays read-only forever</text>
  <text x="467" y="240" text-anchor="middle" font-size="17" font-weight="700" fill="#c0392b">tells nobody · stale reads</text>

  <line x1="594" y1="208" x2="648" y2="208" stroke="#c0392b" stroke-width="3" stroke-dasharray="6 4" marker-end="url(#mF)"/>

  <rect x="654" y="14" width="444" height="252" rx="14" fill="#fffaf5" stroke="#c0392b" stroke-width="3"/>
  <text x="876" y="50" text-anchor="middle" font-size="22" font-weight="800" fill="#c0392b">3:00 AM Manual Recovery</text>
  <text x="680" y="92" font-size="18" fill="#333">1. Human wakes up &amp; notices outage</text>
  <text x="680" y="128" font-size="18" fill="#333">2. Run <tspan font-family="Menlo,monospace" font-weight="700" fill="#7a3d12">REPLICAOF NO ONE</tspan> on :6380</text>
  <text x="680" y="164" font-size="18" fill="#333">3. Update every client config + deploy</text>
  <rect x="678" y="192" width="396" height="54" rx="10" fill="#fdf0ee" stroke="#c0392b" stroke-width="2"/>
  <text x="876" y="225" text-anchor="middle" font-size="18" font-weight="800" fill="#a52a1d">Result: minutes to hours of downtime</text>
</svg>`;

/* Các icon SVG nét mảnh cho icards. */
const icoDb = (m) => iconSvg('<ellipse cx="12" cy="5" rx="8" ry="3"/><path d="M4 5v14c0 1.7 3.6 3 8 3s8-1.3 8-3V5"/><path d="M4 12c0 1.7 3.6 3 8 3s8-1.3 8-3"/>', m, 40);
const icoDoc = (m) => iconSvg('<rect x="4" y="3" width="16" height="18" rx="2"/><path d="M8 8h8M8 12h8M8 16h5"/>', m, 40);
const icoSrv = (m) => iconSvg('<rect x="3" y="4" width="18" height="7" rx="2"/><rect x="3" y="13" width="18" height="7" rx="2"/><path d="M7 7.5h.01M7 16.5h.01"/>', m, 40);
const icoWarn = (m) => iconSvg('<path d="M12 3L2 20h20L12 3z"/><path d="M12 10v4M12 17h.01"/>', m, 40);
const icoClk = (m) => iconSvg('<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 3"/>', m, 40);
const icoPause = (m) => iconSvg('<circle cx="12" cy="12" r="9"/><path d="M10 9v6M14 9v6"/>', m, 40);
const icoDisk = (m) => iconSvg('<path d="M5 3h11l3 3v15H5V3z"/><path d="M8 3v6h8V3M8 21v-7h8v7"/>', m, 40);
const icoLock = (m) => iconSvg('<rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/>', m, 40);
const icoPulse = (m) => iconSvg('<path d="M3 12h4l3-7 4 14 3-7h4"/>', m, 40);
const icoEye = (m) => iconSvg('<path d="M2 12s4-7 10-7 10 7 10 7-4 7-10 7-10-7-10-7z"/><circle cx="12" cy="12" r="3"/>', m, 40);
const icoLink = (m) => iconSvg('<path d="M10 13a5 5 0 0 0 7.5.5l2-2a5 5 0 0 0-7-7l-1.5 1.5"/><path d="M14 11a5 5 0 0 0-7.5-.5l-2 2a5 5 0 0 0 7 7l1.5-1.5"/>', m, 40);

export const slides = lamDeck({ chuong: 'Chapter 11 — Scaling', bai: '11.2' }, [
  /* 1. Cover */
  {
    cover: true,
    t: 'What replication gives you,<br>and what it does not',
    sub: 'Async write loss · WAIT &amp; WAITAOF · min-replicas-to-write ·<br>replica reads · why a replica is not high availability',
  },

  /* 2. Learning goals */
  {
    t: 'What you will get from this lesson',
    giua: true,
    body: `
<ul style="gap:8px">
<li>The <b>three things</b> Redis replication actually buys you — and the <b>two dangerous myths</b></li>
<li>Why an acknowledged write (<code class="i">+OK</code>) can still <b>vanish</b> during a failover</li>
<li>How <code class="i">WAIT</code> and <code class="i">WAITAOF</code> narrow that window — without making replication synchronous</li>
<li>How <code class="i">min-replicas-to-write</code> expresses a <b>CAP trade-off</b> in config (and its three traps)</li>
<li>Two replica-read surprises (<b>stale reads</b> &amp; <b>key expiration</b>) and why plain replication is <b>not HA</b></li>
</ul>
${flow([
  { t: '1. Async loss', s: 'why +OK vanishes', mau: '#c0392b' },
  { t: '2. WAIT & CAP', s: 'WAITAOF · min-replicas', mau: '#336791' },
  { t: '3. Replica reads', s: 'stale · expiration', mau: '#e08a1e' },
  { t: '4. Not HA', s: 'manual vs Sentinel', mau: '#2f7d4f' },
], { h: 104, fs: 21 })}
${box('Core warning', 'Two assumptions cause real production incidents: believing acknowledged writes are durable on replicas, and believing a replica promotes itself.', 'do2')}`,
  },

  /* 3. Everyday example first */
  {
    t: 'Everyday example first: front counter & back ledger',
    body: `
${analogy()}
${two(
  box('What the back-office clerk buys you', 'A warm copy of the ledger on a second desk, and a place to run audits or reports without slowing the front queue.', 'xanh'),
  box('What the clerk does NOT buy you', 'Neither proof that your receipt reached the back desk before a fire, nor anyone unlocking the front door when the cashier leaves.', 'do2'),
)}`,
  },

  /* 4. What replication buys vs does not buy */
  {
    t: 'What replication buys you — and what it does not',
    body: `
${two(
  cot(
    `<div style="font-weight:800;color:#1f6b40;font-size:21px;letter-spacing:.3px">✓ THREE THINGS IT BUYS YOU</div>`,
    icards([
      [icoDb('#2f7d4f'), 'Warm copy for failover', 'Your dataset is already loaded in RAM on another host, ready to take over.'],
      [icoDoc('#2f7d4f'), 'Backups & read-only work', 'Run RDB/AOF snapshots, analytics, or read queries off the primary.'],
      [icoSrv('#2f7d4f'), 'A second machine', 'Your data lives on two hosts instead of one single point of hardware failure.'],
    ], 1, { fs: 18 }),
  ),
  cot(
    `<div style="font-weight:800;color:#a52a1d;font-size:21px;letter-spacing:.3px">✗ TWO THINGS IT DOES NOT BUY YOU</div>`,
    icards([
      [icoWarn('#c0392b'), 'Durability of +OK writes', 'Replication is <b>asynchronous</b>. A write confirmed to the client can vanish if the primary dies before copying it.'],
      [icoClk('#c0392b'), 'Automatic failover', 'When the primary dies, a plain replica stays read-only forever — nothing promotes it and nothing retargets clients.'],
    ], 1, { fs: 18 }),
    box('Why incidents happen', 'Teams assume both boxes on the right come for free — and discover the gap at 3am.', 'do2'),
  ),
)}`,
  },

  /* 5. The write that was acknowledged and then lost */
  {
    t: 'The write that was acknowledged and then lost',
    body: `
${term(`# Primary                          # Replica
t=0   SET order:9001 confirmed
t=0   → +OK returned to the client   # the user sees "order placed"
t=0   … the write is queued for the replica, asynchronously …
t=1   ─── the primary's host dies ───
t=2                                  # replica is promoted; it never received the write
t=3   GET order:9001 → (nil)         # the order does not exist`, { sm: true, title: 'async replication · write-loss timeline', hl: [3, 5, 7] })}
${asyncWindow()}
${box('Deliberate design, not an oversight', 'The primary replies locally in <b>microseconds</b>, then queues to replicas. On a healthy LAN the window is sub-millisecond — tiny, yet <b>never zero</b>. Need zero acknowledged-write loss? Use a database with <b>synchronous commit</b>.', '')}`,
  },

  /* 6. WAIT & WAITAOF — real commands & output */
  {
    t: 'WAIT and WAITAOF: narrowing the window',
    body: `
${runRedis(`redis-cli SET order:9001 confirmed
redis-cli WAIT 1 100
# "how many replicas have acknowledged everything I have written?"
redis-cli WAIT 2 100                # only one replica exists → times out, returns 1
# 7.0+: also wait for the local AOF fsync and the replicas' AOF
redis-cli WAITAOF 1 1 100`, `OK
(integer) 1
(integer) 1
1) (integer) 1
2) (integer) 1`, { sm: true, hl: [2, 4, 6], hlOut: [2, 3, 4, 5] })}
${two(
  box('WAIT numreplicas timeout-ms', 'Blocks until <b>N</b> replicas confirm the current offset, then returns <b>how many actually did</b>. <code class="i">WAIT 2 100</code> returned <b>1</b> — not an error, an answer your code must check.', 'lam'),
  box('WAITAOF local replicas timeout (7.0+)', 'Needs AOF enabled. Waits for the local AOF fsync <i>and</i> replicas’ AOF, returning both counts: <code class="i">[1, 1]</code>. Costs a <b>disk round trip</b> per call — save it for critical writes.', 'xanh'),
)}`,
  },

  /* 7. How WAIT works — why it is NOT synchronous replication */
  {
    t: 'Why WAIT is still NOT synchronous replication',
    body: `
${waitDiagram()}
${vsd(
  `<ul style="font-size:19px;margin:4px 0 0;gap:5px">
<li>Calling <code class="i">WAIT 1 0</code> — timeout <b>0</b> waits forever and hangs your request handler</li>
<li>Ignoring the return value of <code class="i">WAIT 2 100</code> — adds latency and buys <b>nothing</b></li>
<li>Treating <code class="i">WAIT</code> as strict synchronous commit</li>
</ul>`,
  `<ul style="font-size:19px;margin:4px 0 0;gap:5px">
<li>Always pass a finite timeout (e.g. <code class="i">100</code> ms)</li>
<li>Check <code class="i">acked &gt;= expected</code> and decide what to do when it is short</li>
<li>Use <code class="i">WAITAOF</code> for the few writes that warrant a disk fsync round trip</li>
</ul>`,
  '✗ Common WAIT mistakes',
  '✓ Using WAIT safely',
)}`,
  },

  /* 8. Spectrum of write guarantees */
  {
    t: 'Comparing write-durability options',
    giua: true,
    body: `
${bang(
  ['Mechanism', 'Waits for', 'Latency cost', 'Can +OK write vanish?', 'Best for'],
  [
    ['Default async', 'Primary RAM only', 'Microseconds', '<span class="do">Yes</span> (async window)', 'Cache, counters, sessions'],
    ['<code class="i" style="white-space:nowrap">WAIT N ms</code>', 'N replicas’ RAM ACK', '+1 LAN round trip', '<span class="do">Yes</span> (narrower window)', 'State where brief risk is OK'],
    ['<code class="i" style="white-space:nowrap">WAITAOF 1 N ms</code>', 'Local + N replicas’ AOF fsync', '+Disk fsync + LAN RTT', 'Strongest in Redis (not strict sync)', 'Handful of critical Redis writes'],
    ['Sync-commit DB', 'Synchronous commit quorum', 'Higher write latency', '<span class="xanh">No</span> (within quorum)', 'Orders, payments, ledgers'],
  ],
  { crit: true, co: 19, hl: [2] },
)}
${box('Honest boundary', 'Redis replication was built for speed, not synchronous durability. <b>WAIT</b> narrows the exposure, <b>WAITAOF</b> adds disk fsync on top (Redis 7.0+), and neither replaces a synchronous-commit database when zero loss is non-negotiable.', 'lam')}`,
  },

  /* 9. min-replicas-to-write: real run */
  {
    t: 'min-replicas-to-write: trading availability for safety',
    body: `
${runRedis(`redis-cli CONFIG SET min-replicas-to-write 1
redis-cli CONFIG SET min-replicas-max-lag 10
redis-cli SET k v
# now stop the only replica and try again
redis-cli -p 6380 SHUTDOWN NOSAVE 2>/dev/null; sleep 12
redis-cli SET k v2
redis-cli GET k`, `OK
OK
OK
(error) NOREPLICAS Not enough good replicas to write.
"v"`, { sm: true, hl: [1, 2, 6], hlOut: [4, 5] })}
${two(
  box('Writes stop · reads keep working', 'Too few recent replicas → writes return <code class="i">NOREPLICAS</code> while <code class="i">GET</code> keeps working (same asymmetry as <code class="i">noeviction</code>, Lesson 9.2).', 'lam'),
  box('A CAP decision in config', 'You choose <b>consistency</b> over <b>availability</b>: refuse writes that may not survive. <b>Right</b> for orders; <b>wrong</b> for a cache.', ''),
)}`,
  },

  /* 10. Three hidden traps of min-replicas-to-write */
  {
    t: 'Three traps of min-replicas-to-write',
    body: `
${minRepTopology()}
${icards([
  [icoWarn('#c0392b'), 'Still not synchronous', 'Only guarantees replicas <i>existed and pinged recently</i> when the write was accepted — not that they received that write.'],
  [icoSrv('#e08a1e'), 'Need ≥ 2 replicas', 'With 1 replica, losing it halts writes on a healthy primary — doubling your failure modes. Run at least <b>two</b>.'],
  [icoPulse('#336791'), 'Ping lag ≠ data lag', 'Replicas send <code class="i">REPLCONF ACK</code> every 1 s. A connected replica far behind on data still counts as “good”.'],
], 3, { fs: 18 })}`,
  },

  /* 11. Reading from replicas — real commands & output */
  {
    t: 'Reading from replicas: real commands & output',
    body: `
${zm(runRedis(`redis-cli -p 6379 SET profile:1042 '{"bio":"new"}'
redis-cli -p 6380 GET profile:1042        # may still be the old value
redis-cli -p 6379 INFO replication | grep -E "slave0"
redis-cli -p 6380 CONFIG GET replica-serve-stale-data
# expiration: the replica does NOT delete on its own
redis-cli -p 6379 SET tmp v EX 1 >/dev/null; sleep 2
redis-cli -p 6380 GET tmp
redis-cli -p 6380 DBSIZE`, `OK
"{\\"bio\\":\\"old\\"}"
slave0:ip=127.0.0.1,port=6380,state=online,offset=1841204,lag=0
1) "replica-serve-stale-data"
2) "yes"
(nil)
(integer) 41`, { sm: true, hl: [2, 6, 7, 8], hlOut: [2, 6, 7] }), 0.92)}
${box('Two surprises hidden in this output', '<b>1)</b> Replica returned <code class="i">{"bio":"old"}</code> right after primary wrote <code class="i">"new"</code>. <b>2)</b> After <code class="i">EX 1</code> + 2 s, replica <code class="i">GET tmp</code> is <code class="i">(nil)</code> — yet <code class="i">DBSIZE</code> still counts logically-expired keys.', 'lam')}`,
  },

  /* 12. Surprise 1: stale reads & cache poisoning */
  {
    t: 'Surprise 1: broken read-your-writes & cache poisoning',
    body: `
${staleCacheFlow()}
${vsd(
  `<ul style="font-size:19px;margin:4px 0 0;gap:5px">
<li>Send a user’s immediate reload to a lagging replica</li>
<li>Fill a cache entry from a <b>replica read</b> — the stale value is now locked in for its entire TTL</li>
</ul>`,
  `<ul style="font-size:19px;margin:4px 0 0;gap:5px">
<li><b>Pin</b> the user’s reads to the primary for a few seconds right after their own write</li>
<li><b>Never</b> populate a cache from a replica read — read the primary on cache miss</li>
</ul>`,
  '✗ How stale data spreads',
  '✓ How to prevent it',
)}`,
  },

  /* 13. Surprise 2: expiration & replica-serve-stale-data */
  {
    t: 'Surprise 2: key expiration & stale-data config',
    body: `
${expiryDiagram()}
${two(
  box('replica-serve-stale-data yes (default)', 'When the link to the primary drops, the replica keeps serving whatever data it has. <b>Right for a cache</b>, where availability is the point.', 'xanh'),
  box('replica-serve-stale-data no', 'While disconnected, the replica refuses reads with <code class="i">SYNC with master in progress</code>. <b>Right when stale answers are worse than no answers</b>.', 'lam'),
)}
<p style="font-size:21px;margin:0">Because replicas hold logically-expired keys until the primary sends <code class="i">DEL</code>, <b>DBSIZE can differ</b> between primary and replica — and neither is wrong.</p>`,
  },

  /* 14. Pitfall: a replica is NOT high availability */
  {
    t: 'Pitfall: a replica is NOT high availability',
    body: `
${manualFailover()}
${box('The hard part was never promoting the replica', 'Promoting is one command (<code class="i">REPLICAOF NO ONE</code>). The hard part is <b>telling every application client where the new primary lives</b>. Plain replication has no mechanism for that — you need <b>Sentinel</b> (Lesson 11.3) or <b>Cluster</b> (Lesson 11.4), and both require client participation.', 'do2')}`,
  },

  /* 15. Plain replication vs Sentinel vs Cluster */
  {
    t: 'Plain replication vs Sentinel vs Cluster',
    giua: true,
    body: `
${bang(
  ['Setup', 'Copies data?', 'Auto-promotes?', 'Retargets clients?', 'Typical failover time'],
  [
    ['Plain replication (11.2)', 'Yes', '<span class="do">No</span><br><code class="i" style="white-space:nowrap">REPLICAOF NO ONE</code>', '<span class="do">No</span> (config edit + deploy)', '<span class="do">Minutes to hours</span> (manual)'],
    ['Redis Sentinel (11.3)', 'Yes', '<span class="xanh">Yes</span> (quorum vote)', '<span class="xanh">Yes</span> (Sentinel-aware client)', 'Seconds'],
    ['Redis Cluster (11.4)', 'Yes (sharded)', '<span class="xanh">Yes</span> (per shard)', '<span class="xanh">Yes</span> (Cluster-aware client)', 'Seconds'],
  ],
  { crit: true, co: 20, hl: [0] },
)}
${two(
  box('Clients must participate', 'Both <b>Sentinel</b> and <b>Cluster</b> require topology-aware clients — promoting is easy; telling every app where the new primary lives is the hard part.', 'lam'),
  box('When each tier fits', 'Plain replication fits backups and staging. Use <b>Sentinel</b> for HA on one dataset; use <b>Cluster</b> when you also need horizontal sharding.', ''),
)}
${box('If you run plain replicas today', 'Write the failover runbook <b>now</b> and rehearse it once on staging. <b>A rehearsed manual failover beats an unrehearsed automatic one.</b>', 'xanh')}`,
  },

  /* 16. Workload config playbook */
  {
    t: 'Choosing the right knobs by workload',
    giua: true,
    body: `
${bang(
  ['Workload', 'min-replicas-to-write', 'WAIT / WAITAOF', 'serve-stale-data', 'Replica reads'],
  [
    ['Cache (availability first)', '<code class="i">0</code> (off)', 'No', '<code class="i">yes</code>', 'OK (never re-cache)'],
    ['Read-heavy feed / catalog', '<code class="i">0</code> (off)', 'No', '<code class="i">yes</code>', 'OK (eventual OK)'],
    ['Profiles / sessions', '<code class="i">0</code> or <code class="i">1</code> (≥2 replicas)', 'Optional <code class="i">WAIT</code>', '<code class="i">yes</code> or <code class="i">no</code>', 'Pin after own write'],
    ['Orders / money / ledger', '<code class="i">1+</code> (≥2 replicas)', '<code class="i">WAITAOF</code> or <b>sync DB</b>', '<code class="i">no</code>', 'Read primary only'],
  ],
  { crit: true, co: 19 },
)}
${two(
  box('Latency vs loss window', '<code class="i">WAIT</code> adds 1 LAN RTT; <code class="i">WAITAOF</code> adds local + replica disk fsync. Always set a finite timeout and <b>check the returned count</b>.', 'lam'),
  box('Availability vs consistency (CAP)', '<code class="i">min-replicas-to-write</code> (with ≥2 replicas) and <code class="i">serve-stale-data no</code> refuse traffic rather than risk loss or stale reads.', ''),
)}
${box('Never copy one config everywhere', 'Pick per workload: caches optimize for uptime (<code class="i">0</code>, <code class="i">yes</code>), while orders and payments belong on strict durability (or a <b>sync-commit DB</b>).', 'xanh')}`,
  },

  /* 17. Key terms */
  {
    t: 'Key terms to lock in',
    giua: true,
    body: `
${icards([
  [icoClk('#c0392b'), 'Asynchronous replication', 'Primary acknowledges <code class="i">+OK</code> before copying to replicas; failover can lose acknowledged writes.'],
  [icoPause('#336791'), 'WAIT', '<code class="i">WAIT numreplicas timeout</code> blocks until N replicas confirm the current offset and returns how many did.'],
  [icoDisk('#2f7d4f'), 'WAITAOF', 'Waits for local and replicas’ AOF fsync (7.0+); strongest guarantee in Redis, at 1 disk round trip per call.'],
  [icoLock('#e08a1e'), 'min-replicas-to-write', 'Primary refuses writes (<code class="i">NOREPLICAS</code>) when too few replicas pinged recently — CAP in config.'],
  [icoEye('#b85a2b'), 'Replica read', 'Reading a lagging replica can return stale data, break read-your-writes, and poison caches.'],
  [icoLink('#336791'), 'replica-serve-stale-data', 'Replica keeps serving its data while the primary link is down (default <code class="i">yes</code>).'],
], 3, { fs: 18 })}
${box('How the six terms fit together', '<b>Async replication</b> opens the loss window; <code class="i">WAIT</code> / <code class="i">WAITAOF</code> shrink it. <code class="i" style="white-space:nowrap">min-replicas-to-write</code> and <code class="i" style="white-space:nowrap">replica-serve-stale-data</code> set your CAP stance — and <b>replica reads</b> need pinning, never cache refills.', 'lam')}`,
  },

  /* 18. Exercise */
  {
    t: 'Exercise: diagnose four production surprises',
    giua: true,
    body: `
${steps([
  'Your service runs <code class="i">SET order:9001 confirmed</code> then <code class="i">WAIT 2 100</code>, which returns <code class="i">(integer) 1</code> (no error). What happened — and what if your code ignores it?',
  'You set <code class="i">min-replicas-to-write 1</code> with <b>one</b> replica. That replica crashes. What happens to <code class="i">SET</code> and <code class="i">GET</code> on the healthy primary?',
  'After a key expires on the primary, the replica’s <code class="i">DBSIZE</code> is still higher — yet <code class="i">GET</code> returns <code class="i">(nil)</code>. Is replication broken?',
  'A user updates their bio on the primary; on cache miss the app reads a lagging replica and caches the result for 10 minutes. What goes wrong?',
])}
${box('Answers', '<b>1)</b> Only 1 replica ACKed in 100 ms; ignoring it adds latency for zero safety. <b>2)</b> <code class="i">SET</code> fails with <code class="i">NOREPLICAS</code> while <code class="i">GET</code> works — run ≥2 replicas. <b>3)</b> Normal: replicas wait for primary’s <code class="i">DEL</code> (<code class="i">DBSIZE</code> counts expired keys) but still return <code class="i">(nil)</code>. <b>4)</b> Stale bio is locked into cache for 10 min — read primary on cache miss.', 'xanh')}`,
  },

  /* 19. Check yourself */
  {
    t: 'Check yourself',
    to: true,
    giua: true,
    body: `
<ol>
<li>Why can a <code class="i">+OK</code> write disappear after a failover — and why doesn’t <code class="i">WAIT</code> eliminate that risk?</li>
<li>Why does <code class="i">min-replicas-max-lag 10</code> still count a lagging replica as “good”?</li>
<li>When a primary dies in plain replication, why does your app stay down despite a warm replica?</li>
</ol>
${box('Answers', '<b>1)</b> Replication is async; <code class="i">WAIT</code> runs <i>after</i> the write and checks RAM ACKs, so crashes between commands or before disk flush still lose it. <b>2)</b> Lag counts seconds since the last <code class="i">REPLCONF ACK</code> ping, not data behind. <b>3)</b> Nothing promotes it (<code class="i">REPLICAOF NO ONE</code>) or retargets clients.', 'xanh')}`,
  },

  /* 20. Summary & Next */
  {
    t: 'Summary & what comes next',
    body: `
<ul style="font-size:21px;gap:5px">
<li><b>Async by design:</b> a <code class="i">+OK</code> write can vanish; <code class="i">WAIT</code> / <code class="i">WAITAOF</code> narrow the window and return counts your code <b>must check</b></li>
<li><b>CAP in config:</b> <code class="i">min-replicas-to-write</code> trades availability for safety — right for orders (with ≥2 replicas), wrong for a cache</li>
<li><b>Replica reads:</b> pin reads after a write, never cache from a replica, and remember replicas do not self-expire keys</li>
<li><b>Not HA:</b> plain replication never promotes itself or retargets clients — next: <b>Sentinel (11.3)</b> and <b>Cluster (11.4)</b></li>
</ul>
${flow([
  { t: '11.2 Replication', s: 'copy data · manual failover', mau: '#b85a2b' },
  { t: '11.3 Sentinel', s: 'auto failover · client discovery', mau: '#336791' },
  { t: '11.4 Cluster', s: 'sharding + auto failover', mau: '#2f7d4f' },
], { h: 118, fs: 22 })}
${box('Practice on Code Lab', '<b>Lose a write on purpose</b> — reproduce async write loss, check <code class="i">WAIT</code>, trigger <code class="i">NOREPLICAS</code>, and observe stale reads at <b>cuongthai.com/code-lab/redis</b>.', 'lam')}`,
  },
]);
