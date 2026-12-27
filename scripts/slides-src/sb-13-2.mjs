/**
 * sb-13-2 — Spring Boot · Chapter 13 · Lesson 13.2 "Redis as the cache: TTL and serialization".
 * Source: ngu-canh/bai-web.html (LabFlow c13, Spring Data Redis 4.1.2, Lettuce 7.5.2, Redis 7).
 */
import { lamDeck, java, sql, term, bang, two, three, cot, box, steps, cards, icards, iconSvg, vsd, c } from './_sb-chung.mjs';

export const deck = {
  key: 'sb-13-2',
  code: 'SB 13.2',
  title: 'Redis as the cache: TTL and serialization',
  sub: 'Shared cache · JSON vs JDK · TTL & rolling deploys · fail-fast · atomic rate limiting',
};

/* Crisp 24x24 thin-stroke icons for icards */
const icFile   = iconSvg('<path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/><line x1="9" y1="13" x2="15" y2="13"/><line x1="9" y1="17" x2="13" y2="17"/>', '#336791');
const icClock  = iconSvg('<circle cx="12" cy="12" r="9"/><polyline points="12 7 12 12 15.5 14"/>', '#e08a1e');
const icServer = iconSvg('<rect x="3" y="4" width="18" height="6" rx="2"/><rect x="3" y="14" width="18" height="6" rx="2"/><circle cx="7" cy="7" r="1"/><circle cx="7" cy="17" r="1"/>', '#2f7d4f');
const icShield = iconSvg('<path d="M12 2l7 4v6c0 5-3.5 8.5-7 10-3.5-1.5-7-5-7-10V6l7-4z"/><polyline points="9 12 11 14 15 10"/>', '#b85a2b');
const icLock   = iconSvg('<rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/>', '#336791');
const icUser   = iconSvg('<circle cx="12" cy="8" r="4"/><path d="M4 20c0-4 3.6-6 8-6s8 2 8 6"/>', '#2f7d4f');
const icNet    = iconSvg('<circle cx="12" cy="12" r="9"/><line x1="3" y1="12" x2="21" y2="12"/><path d="M12 3a13 13 0 0 1 0 18M12 3a13 13 0 0 0 0 18"/>', '#c0392b');
const icBolt   = iconSvg('<polygon points="13 2 4 14 12 14 11 22 20 10 12 10 13 2"/>', '#e08a1e');
const nw = (t) => `<span style="white-space:nowrap">${c(t)}</span>`;

/* SVG 1 — Everyday picture: three library desks sharing one whiteboard (= Redis). */
const whiteboard = () => `<svg viewBox="0 0 1110 290" width="1110" height="290" font-family="Arial">
  <defs>
    <marker id="wbUp" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#b85a2b"/></marker>
    <marker id="wbDn" viewBox="0 0 10 10" refX="1" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M10,0 L0,5 L10,10 z" fill="#b85a2b"/></marker>
  </defs>
  <rect x="275" y="8" width="560" height="126" rx="14" fill="#fff7ef" stroke="#e08a1e" stroke-width="3.5"/>
  <text x="555" y="40" text-anchor="middle" font-size="22" font-weight="800" fill="#b85a2b">One Shared Whiteboard  =  Redis</text>
  <rect x="300" y="54" width="160" height="64" rx="8" fill="#eef4fa" stroke="#336791" stroke-width="2"/>
  <text x="380" y="80" text-anchor="middle" font-size="16" font-weight="700" fill="#245077" font-family="Menlo,monospace">lab::IOT-01</text>
  <text x="380" y="104" text-anchor="middle" font-size="16" fill="#555">TTL 600 s</text>
  <rect x="475" y="54" width="160" height="64" rx="8" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2"/>
  <text x="555" y="80" text-anchor="middle" font-size="16" font-weight="700" fill="#1f6b40" font-family="Menlo,monospace">thongKe::AI</text>
  <text x="555" y="104" text-anchor="middle" font-size="16" fill="#555">TTL 30 s</text>
  <rect x="650" y="54" width="160" height="64" rx="8" fill="#fdf0ee" stroke="#c0392b" stroke-width="2"/>
  <text x="730" y="80" text-anchor="middle" font-size="16" font-weight="700" fill="#a52a1d" font-family="Menlo,monospace">gh::dat::an</text>
  <text x="730" y="104" text-anchor="middle" font-size="16" fill="#555">5 / 60 s</text>
  <line x1="210" y1="194" x2="380" y2="140" stroke="#b85a2b" stroke-width="3" marker-start="url(#wbDn)" marker-end="url(#wbUp)"/>
  <line x1="555" y1="194" x2="555" y2="140" stroke="#b85a2b" stroke-width="3" marker-start="url(#wbDn)" marker-end="url(#wbUp)"/>
  <line x1="900" y1="194" x2="730" y2="140" stroke="#b85a2b" stroke-width="3" marker-start="url(#wbDn)" marker-end="url(#wbUp)"/>
  <rect x="55" y="198" width="290" height="84" rx="12" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <text x="200" y="232" text-anchor="middle" font-size="20" font-weight="800" fill="#245077">Desk A (Instance 1)</text>
  <text x="200" y="262" text-anchor="middle" font-size="17" fill="#555">writes &amp; evicts on board</text>
  <rect x="410" y="198" width="290" height="84" rx="12" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <text x="555" y="232" text-anchor="middle" font-size="20" font-weight="800" fill="#245077">Desk B (Instance 2)</text>
  <text x="555" y="262" text-anchor="middle" font-size="17" fill="#555">sees Desk A’s change instantly</text>
  <rect x="765" y="198" width="290" height="84" rx="12" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <text x="910" y="232" text-anchor="middle" font-size="20" font-weight="800" fill="#245077">Desk C (Instance 3)</text>
  <text x="910" y="262" text-anchor="middle" font-size="17" fill="#555">notes survive a JVM restart</text>
</svg>`;

/* SVG 2 — Spring Boot + Lettuce + RedisCacheManager wiring. */
const bootWiring = () => `<svg viewBox="0 0 1110 154" width="1110" height="154" font-family="Arial">
  <defs><marker id="bwA" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#b85a2b"/></marker></defs>
  <rect x="4" y="12" width="248" height="96" rx="12" fill="#fff7ef" stroke="#e08a1e" stroke-width="2.5"/>
  <text x="128" y="48" text-anchor="middle" font-size="18" font-weight="800" fill="#b85a2b">application.properties</text>
  <text x="128" y="80" text-anchor="middle" font-size="16" fill="#555">host · port · 500ms timeout</text>
  <line x1="254" y1="60" x2="286" y2="60" stroke="#b85a2b" stroke-width="3" marker-end="url(#bwA)"/>
  <rect x="290" y="12" width="244" height="96" rx="12" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <text x="412" y="48" text-anchor="middle" font-size="18" font-weight="800" fill="#245077">Lettuce Client</text>
  <text x="412" y="80" text-anchor="middle" font-size="16" fill="#555">starter-data-redis</text>
  <line x1="536" y1="60" x2="568" y2="60" stroke="#b85a2b" stroke-width="3" marker-end="url(#bwA)"/>
  <rect x="572" y="12" width="250" height="96" rx="12" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="697" y="48" text-anchor="middle" font-size="18" font-weight="800" fill="#1f6b40">RedisCacheManager</text>
  <text x="697" y="80" text-anchor="middle" font-size="16" fill="#555">@EnableCaching + Config</text>
  <line x1="824" y1="60" x2="856" y2="60" stroke="#b85a2b" stroke-width="3" marker-end="url(#bwA)"/>
  <rect x="860" y="12" width="246" height="96" rx="12" fill="#fdf0ee" stroke="#c0392b" stroke-width="2.5"/>
  <text x="983" y="48" text-anchor="middle" font-size="18" font-weight="800" fill="#a52a1d">Redis 7 (:6379)</text>
  <text x="983" y="80" text-anchor="middle" font-size="16" fill="#555" font-family="Menlo,monospace">labflow::lab::IOT-01</text>
  <text x="555" y="140" text-anchor="middle" font-size="17" font-weight="700" fill="#404040">Default Lettuce timeout is 60 s — set 500 ms so a frozen cache fails fast instead of hanging the API.</text>
</svg>`;

/* SVG 3 — Byte size & TTL comparison bars (177 bytes JDK vs 136 bytes JSON). */
const bytesCompare = () => `<svg viewBox="0 0 1110 184" width="1110" height="184" font-family="Arial">
  <text x="0" y="40" font-size="20" font-weight="800" fill="#c0392b">JDK default</text>
  <rect x="175" y="14" width="630" height="38" rx="7" fill="#c0392b"/>
  <text x="190" y="39" font-size="16" fill="#fff" font-family="Menlo,monospace">\\xac\\xed\\x00\\x05sr\\x00\\x1avn.labflow.catalog.LabInfo...</text>
  <text x="820" y="40" font-size="20" font-weight="800" fill="#c0392b">177 bytes (binary)</text>
  <text x="0" y="96" font-size="20" font-weight="800" fill="#1f6b40">JSON + @class</text>
  <rect x="175" y="70" width="484" height="38" rx="7" fill="#2f7d4f"/>
  <text x="190" y="95" font-size="16" fill="#fff" font-family="Menlo,monospace">{"@class":"vn.labflow.catalog.LabInfo",...}</text>
  <text x="674" y="96" font-size="20" font-weight="800" fill="#1f6b40">136 bytes (−23%, readable)</text>
  <text x="0" y="156" font-size="20" font-weight="800" fill="#245077">Per-cache TTL</text>
  <rect x="175" y="128" width="445" height="44" rx="9" fill="#eef4fa" stroke="#336791" stroke-width="2"/>
  <text x="397" y="156" text-anchor="middle" font-size="17" font-weight="700" fill="#245077">labflow::lab::IOT-01  →  TTL 600 s (10 m)</text>
  <rect x="640" y="128" width="465" height="44" rx="9" fill="#fff7ef" stroke="#e08a1e" stroke-width="2"/>
  <text x="872" y="156" text-anchor="middle" font-size="17" font-weight="700" fill="#b85a2b">labflow::thongKe::AI-03  →  TTL 30 s (override)</text>
</svg>`;

/* SVG 4 — Rolling deploy: v1 (6 fields) & v2 (7 fields) sharing Redis. */
const rollingDeploy = () => `<svg viewBox="0 0 1110 248" width="1110" height="248" font-family="Arial">
  <defs><marker id="rdA" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#b85a2b"/></marker></defs>
  <rect x="10" y="12" width="295" height="184" rx="12" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <text x="157" y="42" text-anchor="middle" font-size="20" font-weight="800" fill="#245077">Instance v1 (:8080)</text>
  <text x="157" y="68" text-anchor="middle" font-size="17" font-weight="700" fill="#555">LabInfo (6 fields)</text>
  <text x="157" y="100" text-anchor="middle" font-size="16" fill="#333" font-family="Menlo,monospace">id, code, name,</text>
  <text x="157" y="124" text-anchor="middle" font-size="16" fill="#333" font-family="Menlo,monospace">capacity, status,</text>
  <text x="157" y="148" text-anchor="middle" font-size="16" fill="#333" font-family="Menlo,monospace">requiresApproval</text>
  <text x="157" y="180" text-anchor="middle" font-size="16" font-weight="800" fill="#336791">1) writes IOT-01</text>

  <line x1="308" y1="104" x2="368" y2="104" stroke="#b85a2b" stroke-width="3.5" marker-end="url(#rdA)"/>
  <text x="338" y="92" text-anchor="middle" font-size="16" font-weight="800" fill="#b85a2b">SET</text>

  <rect x="374" y="12" width="362" height="184" rx="12" fill="#fff7ef" stroke="#e08a1e" stroke-width="3"/>
  <text x="555" y="42" text-anchor="middle" font-size="20" font-weight="800" fill="#b85a2b">Shared Redis</text>
  <text x="555" y="68" text-anchor="middle" font-size="16" fill="#555" font-family="Menlo,monospace">labflow::lab::IOT-01</text>
  <text x="555" y="102" text-anchor="middle" font-size="16" fill="#333" font-family="Menlo,monospace">{"@class":"...LabInfo",</text>
  <text x="555" y="126" text-anchor="middle" font-size="16" fill="#333" font-family="Menlo,monospace"> "code":"IOT-01", ...}</text>
  <text x="555" y="152" text-anchor="middle" font-size="16" font-weight="700" fill="#c0392b">no "building" field stored</text>
  <text x="555" y="180" text-anchor="middle" font-size="16" font-weight="700" fill="#b85a2b">lives for up to 10 min</text>

  <line x1="739" y1="104" x2="799" y2="104" stroke="#b85a2b" stroke-width="3.5" marker-end="url(#rdA)"/>
  <text x="769" y="92" text-anchor="middle" font-size="16" font-weight="800" fill="#b85a2b">GET</text>

  <rect x="805" y="12" width="295" height="184" rx="12" fill="#fdf0ee" stroke="#c0392b" stroke-width="2.5"/>
  <text x="952" y="42" text-anchor="middle" font-size="20" font-weight="800" fill="#a52a1d">Instance v2 (:8081)</text>
  <text x="952" y="68" text-anchor="middle" font-size="17" font-weight="700" fill="#555">LabInfo (+ building)</text>
  <text x="952" y="100" text-anchor="middle" font-size="17" fill="#333">2) reads v1’s entry →</text>
  <text x="952" y="130" text-anchor="middle" font-size="20" font-weight="800" fill="#c0392b" font-family="Menlo,monospace">"building": null</text>
  <text x="952" y="158" text-anchor="middle" font-size="17" font-weight="700" fill="#1f6b40">PostgreSQL: "Alpha"</text>
  <text x="952" y="182" text-anchor="middle" font-size="16" font-weight="800" fill="#a52a1d">NO exception · NO WARN</text>

  <text x="555" y="232" text-anchor="middle" font-size="18" font-weight="700" fill="#404040">Reverse: v2 writes NET-02 ("building":"Alpha")  →  v1 reads it and silently drops "building".</text>
</svg>`;

/* SVG 5 — Multi-instance: Local JVM cache (stale) vs Shared Redis (consistent). */
const sharedVsLocal = () => `<svg viewBox="0 0 1110 292" width="1110" height="292" font-family="Arial">
  <defs><marker id="svA" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#2f7d4f"/></marker></defs>
  <rect x="6" y="6" width="538" height="280" rx="14" fill="#fdf0ee" stroke="#c0392b" stroke-width="2.5"/>
  <text x="275" y="36" text-anchor="middle" font-size="20" font-weight="800" fill="#a52a1d">Local cache (spring.cache.type=simple)</text>
  <rect x="24" y="52" width="240" height="146" rx="10" fill="#fff" stroke="#c0392b" stroke-width="2"/>
  <text x="144" y="80" text-anchor="middle" font-size="18" font-weight="800" fill="#333">Instance A (:8080)</text>
  <text x="144" y="106" text-anchor="middle" font-size="16" fill="#b85a2b" font-family="Menlo,monospace">PATCH HW-04</text>
  <text x="144" y="132" text-anchor="middle" font-size="16" fill="#555">evicts A’s JVM map</text>
  <text x="144" y="168" text-anchor="middle" font-size="17" font-weight="800" fill="#1f6b40">→ MAINTENANCE</text>
  <rect x="286" y="52" width="240" height="146" rx="10" fill="#fff" stroke="#c0392b" stroke-width="2"/>
  <text x="406" y="80" text-anchor="middle" font-size="18" font-weight="800" fill="#333">Instance B (:8081)</text>
  <text x="406" y="106" text-anchor="middle" font-size="16" fill="#555">separate JVM map</text>
  <text x="406" y="132" text-anchor="middle" font-size="16" fill="#c0392b">never heard of evict!</text>
  <text x="406" y="168" text-anchor="middle" font-size="17" font-weight="800" fill="#c0392b">→ ACTIVE (stale!)</text>
  <text x="275" y="232" text-anchor="middle" font-size="17" font-weight="800" fill="#a52a1d">Maps drift apart behind the load balancer</text>
  <text x="275" y="260" text-anchor="middle" font-size="16" fill="#555">Students hitting B can still book a room under maintenance</text>

  <rect x="566" y="6" width="538" height="280" rx="14" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="835" y="36" text-anchor="middle" font-size="20" font-weight="800" fill="#1f6b40">Shared Redis cache</text>
  <rect x="588" y="52" width="224" height="76" rx="10" fill="#fff" stroke="#2f7d4f" stroke-width="2"/>
  <text x="700" y="80" text-anchor="middle" font-size="18" font-weight="800" fill="#333">Instance A (:8080)</text>
  <text x="700" y="108" text-anchor="middle" font-size="16" fill="#1f6b40">PATCH → evicts once</text>
  <rect x="858" y="52" width="224" height="76" rx="10" fill="#fff" stroke="#2f7d4f" stroke-width="2"/>
  <text x="970" y="80" text-anchor="middle" font-size="18" font-weight="800" fill="#333">Instance B (:8081)</text>
  <text x="970" y="108" text-anchor="middle" font-size="16" font-weight="700" fill="#1f6b40">reads → MAINTENANCE</text>
  <line x1="700" y1="130" x2="770" y2="162" stroke="#2f7d4f" stroke-width="3" marker-end="url(#svA)"/>
  <text x="692" y="155" text-anchor="end" font-size="16" font-weight="700" fill="#1f6b40">evict</text>
  <line x1="900" y1="162" x2="970" y2="130" stroke="#2f7d4f" stroke-width="3" marker-end="url(#svA)"/>
  <text x="976" y="155" text-anchor="start" font-size="16" font-weight="700" fill="#1f6b40">read</text>
  <rect x="665" y="166" width="340" height="52" rx="10" fill="#fff7ef" stroke="#e08a1e" stroke-width="2.5"/>
  <text x="835" y="199" text-anchor="middle" font-size="19" font-weight="800" fill="#b85a2b">Redis (one shared store)</text>
  <text x="835" y="246" text-anchor="middle" font-size="16" font-weight="700" fill="#1f6b40" font-family="Menlo,monospace">thongKe/AI-03: A queries=1 · B queries=0</text>
  <text x="835" y="270" text-anchor="middle" font-size="16" fill="#555">One eviction &amp; one computation for the whole cluster</text>
</svg>`;

/* SVG 6 — Naive GET-then-SET concurrency race (50 concurrent requests). */
const naiveRace = () => `<svg viewBox="0 0 540 338" width="540" height="338" font-family="Arial">
  <defs>
    <marker id="nrB" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#336791"/></marker>
    <marker id="nrR" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#c0392b"/></marker>
  </defs>
  <rect x="4" y="4" width="532" height="330" rx="12" fill="#fdf0ee" stroke="#e3a59c" stroke-width="2"/>
  <text x="270" y="30" text-anchor="middle" font-size="20" font-weight="800" fill="#a52a1d">50 concurrent requests (limit = 5)</text>
  <rect x="26" y="42" width="142" height="32" rx="7" fill="#336791"/><text x="97" y="64" text-anchor="middle" font-size="17" font-weight="700" fill="#fff">50 Threads</text>
  <rect x="386" y="42" width="128" height="32" rx="7" fill="#e08a1e"/><text x="450" y="64" text-anchor="middle" font-size="17" font-weight="700" fill="#fff">Redis</text>
  <line x1="97" y1="76" x2="97" y2="266" stroke="#336791" stroke-width="2.5" stroke-dasharray="5 5"/>
  <line x1="450" y1="76" x2="450" y2="266" stroke="#e08a1e" stroke-width="2.5" stroke-dasharray="5 5"/>
  <line x1="104" y1="94" x2="440" y2="94" stroke="#336791" stroke-width="2.5" marker-end="url(#nrB)"/>
  <line x1="104" y1="114" x2="440" y2="114" stroke="#336791" stroke-width="2.5" marker-end="url(#nrB)"/>
  <line x1="104" y1="134" x2="440" y2="134" stroke="#336791" stroke-width="2.5" marker-end="url(#nrB)"/>
  <rect x="155" y="90" width="236" height="48" rx="6" fill="#eef4fa" stroke="#336791" stroke-width="1.5"/>
  <text x="273" y="110" text-anchor="middle" font-size="16" font-weight="700" fill="#245077">all 50 call GET k</text>
  <text x="273" y="130" text-anchor="middle" font-size="16" fill="#555">every thread reads 0</text>
  <rect x="135" y="152" width="276" height="34" rx="8" fill="#fff3c4" stroke="#e08a1e" stroke-width="2"/>
  <text x="273" y="175" text-anchor="middle" font-size="17" font-weight="800" fill="#9a4a12">0 &lt; 5  →  all 50 pass check!</text>
  <line x1="104" y1="204" x2="440" y2="204" stroke="#c0392b" stroke-width="2.5" marker-end="url(#nrR)"/>
  <line x1="104" y1="224" x2="440" y2="224" stroke="#c0392b" stroke-width="2.5" marker-end="url(#nrR)"/>
  <line x1="104" y1="244" x2="440" y2="244" stroke="#c0392b" stroke-width="2.5" marker-end="url(#nrR)"/>
  <rect x="148" y="200" width="250" height="48" rx="6" fill="#fff" stroke="#c0392b" stroke-width="1.5"/>
  <text x="273" y="220" text-anchor="middle" font-size="16" font-weight="700" fill="#a52a1d">all 50 call SET k "1"</text>
  <text x="273" y="240" text-anchor="middle" font-size="16" fill="#555">overwrite each other with 1</text>
  <rect x="24" y="274" width="492" height="46" rx="8" fill="#c0392b"/>
  <text x="270" y="303" text-anchor="middle" font-size="18" font-weight="800" fill="#fff">Result: 50 × HTTP 200 passed  ·  counter = 1</text>
</svg>`;

/* SVG 7 — Fixed-window boundary burst (real timestamps: 9 accepted in < 1 s). */
const windowBurst = () => `<svg viewBox="0 0 540 288" width="540" height="288" font-family="Arial">
  <rect x="4" y="4" width="532" height="280" rx="12" fill="#fffaf5" stroke="#e3c9ae" stroke-width="2"/>
  <text x="270" y="34" text-anchor="middle" font-size="19" font-weight="800" fill="#b85a2b">Trap 2: fixed-window burst (limit 5 / 10 s)</text>
  <rect x="22" y="52" width="244" height="106" rx="8" fill="#eef4fa" stroke="#336791" stroke-width="2"/>
  <text x="144" y="75" text-anchor="middle" font-size="16" font-weight="800" fill="#245077">Window 1 (10 s)</text>
  <circle cx="58" cy="112" r="7.5" fill="#336791"/>
  <text x="58" y="146" text-anchor="middle" font-size="16" fill="#555" font-family="Menlo,monospace">55.906</text>
  <circle cx="194" cy="112" r="7.5" fill="#e08a1e"/><circle cx="212" cy="112" r="7.5" fill="#e08a1e"/>
  <circle cx="230" cy="112" r="7.5" fill="#e08a1e"/><circle cx="248" cy="112" r="7.5" fill="#e08a1e"/>
  <text x="221" y="146" text-anchor="middle" font-size="16" font-weight="700" fill="#b85a2b">4 calls</text>

  <rect x="274" y="52" width="244" height="106" rx="8" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2"/>
  <text x="396" y="75" text-anchor="middle" font-size="16" font-weight="800" fill="#1f6b40">Window 2 (10 s)</text>
  <circle cx="292" cy="112" r="7.5" fill="#e08a1e"/><circle cx="310" cy="112" r="7.5" fill="#e08a1e"/>
  <circle cx="328" cy="112" r="7.5" fill="#e08a1e"/><circle cx="346" cy="112" r="7.5" fill="#e08a1e"/>
  <circle cx="364" cy="112" r="7.5" fill="#e08a1e"/>
  <circle cx="404" cy="112" r="7.5" fill="#c0392b"/>
  <text x="404" y="96" text-anchor="middle" font-size="16" font-weight="800" fill="#c0392b">429</text>
  <text x="328" y="146" text-anchor="middle" font-size="16" font-weight="700" fill="#1f6b40">5 calls</text>

  <line x1="270" y1="46" x2="270" y2="174" stroke="#c0392b" stroke-width="3" stroke-dasharray="6 4"/>
  <path d="M186,170 L186,186 L372,186 L372,170" fill="none" stroke="#c0392b" stroke-width="3"/>
  <rect x="44" y="198" width="452" height="72" rx="9" fill="#fdf0ee" stroke="#c0392b" stroke-width="2"/>
  <text x="270" y="227" text-anchor="middle" font-size="19" font-weight="800" fill="#c0392b">4 + 5 = 9 accepted in &lt; 1 second!</text>
  <text x="270" y="254" text-anchor="middle" font-size="16" fill="#555" font-family="Menlo,monospace">19:31:05.408 (pttl 366ms) → 06.242</text>
</svg>`;

export const slides = lamDeck({ chuong: 'Chapter 13 — Caching with Redis', bai: '13.2' }, [
  {
    cover: true,
    t: 'Redis as the cache:<br>TTL and serialization',
    sub: 'Shared cache, JSON vs JDK bytes, rolling deploys,<br>fail-fast fallbacks, and atomic rate limiting.',
  },

  {
    t: 'What you will get from this lesson',
    to: true,
    giua: true,
    body: icards([
      [icFile, 'Serialization & security', `Compare default JDK binary vs JSON with ${c('@class')} and a strict type allow-list.`],
      [icClock, 'TTL & rolling deploys', `Tune per-cache TTL + jitter, and stop v1 and v2 from silently returning ${c('null')}.`],
      [icServer, 'Multi-instance & outage', 'See local JVM caches drift across instances, and fall back cleanly when Redis freezes.'],
      [icShield, 'Atomic rate limiting', 'Fix a classic race that lets 50 requests pass a limit of 5 using one Redis Lua script.'],
    ], 2, { fs: 20 }) +
    box('Measured on LabFlow', 'Every byte count, TTL, latency, and HTTP status ran live on <b>Spring Data Redis 4.1.2 + Lettuce 7.5.2 + Redis 7</b> with two app instances.', 'lam'),
  },

  {
    t: 'Everyday picture: one shared whiteboard',
    body: whiteboard() +
      `<p style="font-size:22px;margin:0">With three library desks open, desk sticky notes drift apart. Hanging <b>one shared whiteboard</b> (= Redis) keeps every desk in sync — and raises <b>three immediate questions</b>:</p>` +
      three(
        box('1 · TTL', 'How long may a note stay before it is wiped automatically?', ''),
        box('2 · Serialization', 'What handwriting can every librarian (and service) read safely?', 'lam'),
        box('3 · Outage', 'What do librarians do when someone blocks the whiteboard?', 'do2'),
      ),
  },

  {
    t: 'How Spring Boot wires Redis caching',
    body: bootWiring() +
      sql(`# src/main/resources/application.properties (+ c13 profile)
spring.data.redis.host=\${LABFLOW_REDIS_HOST:localhost}
spring.data.redis.port=6379
spring.data.redis.timeout=500ms
spring.data.redis.connect-timeout=1s
labflow.cache.ttl=10m
labflow.cache.lech=1m
labflow.cache.ttl-rieng.thongKe=30s`, { lang: 'properties', sm: true, hl: [4, 6, 8] }) +
      box('Watch out for custom beans', `Declaring your own ${c('RedisCacheConfiguration')} bean turns off Boot’s ${nw('spring.cache.redis.time-to-live')} and ${nw('key-prefix')} — move them to ${nw('labflow.cache.*')}.`, ''),
  },

  {
    t: 'Configuring LabFlow cache in one class',
    body: java(`@Configuration @EnableCaching
class CacheCauHinh implements CachingConfigurer {
  @Bean RedisCacheConfiguration redisCacheConfiguration() {
    return RedisCacheConfiguration.defaultCacheConfig()
        .prefixCacheNameWith("labflow::").entryTtl(coLech(tc.ttl()))
        .serializeValuesWith(SerializationPair.fromSerializer(json()));
  }
  static GenericJacksonJsonRedisSerializer json() {
    var hopLe = BasicPolymorphicTypeValidator.builder()
        .allowIfSubType("vn.labflow.").allowIfSubType("java.util.").build();
    return GenericJacksonJsonRedisSerializer.builder()
        .enableDefaultTyping(hopLe).enableSpringCacheNullValueSupport().build();
  }
}`, { sm: true, hl: [5, 10, 12] }) +
      cards([
        ['Key prefix', `Prefix ${nw('labflow::')} gives ${nw('<cache>::<key>')} isolation on a shared Redis.`],
        ['JSON allow-list', `Readable values; only ${nw('vn.labflow.*')} and ${nw('java.util.*')} allowed.`],
        ['TTL + jitter', `${nw('coLech()')} adds random ${nw('[0, lech)')} so keys do not expire together.`],
        ['After commit', `${nw('transactionAware()')} on the cache manager builder evicts only after DB commit.`],
      ], 4),
  },

  {
    t: 'What the bytes look like: JDK vs JSON',
    body: bytesCompare() +
      bang(
        ['Criterion', 'JDK serialization (default)', 'JSON + allow-list (LabFlow)'],
        [
          ['Size (LabInfo)', '177 bytes (binary stream)', '<span class="xanh">136 bytes (UTF-8 text)</span>'],
          ['Debug in redis-cli', '<span class="do">Unreadable hex escapes</span>', '<span class="xanh">Plain JSON, readable by eye</span>'],
          ['Other languages', '<span class="do">Java / JVM only</span>', '<span class="xanh">Node.js, Python, Go can read it</span>'],
          ['Security surface', `<span class="do">${c('ObjectInputStream')} gadget risk</span>`, '<span class="xanh">Allow-list blocks unknown classes</span>'],
        ],
        { crit: true, co: 19 },
      ),
  },

  {
    t: 'Measuring bytes and TTL with redis-cli',
    body: term(`$ curl -s $API/api/v1/labs/IOT-01
{"id":1,"code":"IOT-01","name":"Lab IoT","capacity":24,"status":"ACTIVE","requiresApproval":false}
$ redis-cli --no-raw get labflow::lab::IOT-01          # 1) JDK default
"\\xac\\xed\\x00\\x05sr\\x00\\x1avn.labflow.catalog.LabInfo\\x00...\\x06IOT-01t\\x00\\aLab IoTt\\x00\\x06ACTIVE"
$ redis-cli strlen labflow::lab::IOT-01
177
$ redis-cli get labflow::lab::IOT-01                   # 2) JSON with @class
{"@class":"vn.labflow.catalog.LabInfo","id":1,"code":"IOT-01","name":"Lab IoT","capacity":24,...}
$ redis-cli strlen labflow::lab::IOT-01
136
$ redis-cli ttl labflow::lab::IOT-01                   # 3) Per-cache TTL
600
$ redis-cli ttl labflow::thongKe::AI-03
30`, { sm: true, hl: [4, 6, 8, 10, 12, 14] }) +
      two(
        box('Why JDK bytes are dangerous', `Starts with ${nw('\\xac\\xed\\x00\\x05')}. Anyone who can write to Redis hands arbitrary serialized objects to ${nw('ObjectInputStream')}.`, 'do2'),
        box('Zero cleanup code', `Default <b>600 s</b> for ${c('lab')}, <b>30 s</b> override for ${c('thongKe')}. Redis deletes expired keys itself — you write zero cleanup code in Java.`, 'xanh'),
      ),
  },

  {
    t: 'Why @class — and why an allow-list',
    body: term(`$ java -cp "target/classes:target/dep/*" KhongKieu.java
1) không ghi kiểu   : {"id":1,"code":"IOT-01","name":"Lab IoT","capacity":24,...}
   đọc lại ra       : java.util.LinkedHashMap {id=1, code=IOT-01, name=Lab IoT, ...}
   ép về LabInfo    : ClassCastException
2) ghi kiểu (@class): {"@class":"vn.labflow.catalog.LabInfo","id":1,"code":"IOT-01",...}
   đọc lại ra       : LabInfo[id=1, code=IOT-01, name=Lab IoT, capacity=24, ...]
3) allow-list chặn  : SerializationException: Could not resolve type id 'java.awt.Point'
                      Configured PolymorphicTypeValidator denied resolution
4) không giới hạn   : tạo ra java.awt.Point = java.awt.Point[x=6,y=9]`, { sm: true, hl: [4, 6, 7, 9] }) +
      vsd(
        `<p style="font-size:19px;margin:0"><b>No @class:</b> reads back as ${c('LinkedHashMap')} → ${c('ClassCastException')}.</p>` +
        `<p style="font-size:19px;margin:8px 0 0"><b>${nw('enableUnsafeDefaultTyping()')}:</b> creates any class Redis names (here ${c('java.awt.Point')}) — the door Jackson gadget CVEs walk through.</p>`,
        `<p style="font-size:19px;margin:0"><b>Allow-list:</b> ${c('BasicPolymorphicTypeValidator')} allows only ${c('vn.labflow.*')} and ${c('java.util.*')}.</p>` +
        `<p style="font-size:19px;margin:8px 0 0"><b>Even stricter:</b> one typed serializer per cache — ${nw('JacksonJsonRedisSerializer<>(LabInfo.class)')} with no ${c('@class')} at all.</p>`,
        '✗ Broken or unsafe',
        '✓ Safe choices',
      ),
  },

  {
    t: 'Rolling deploy trap: v1 and v2 share Redis',
    body: rollingDeploy() +
      two(
        box('Records vs normal classes', `Under JDK serialization too, no error happened only because ${c('LabInfo')} is a Java <b>record</b> (rebuilt via canonical constructor). A normal class without ${nw('serialVersionUID')} throws ${nw('InvalidClassException')}.`, 'do2'),
        box('The boring, reliable fix', `When a cached DTO’s <b>shape</b> changes, change the cache name or prefix (${c('lab')} → ${nw('lab-v2')}, or ${nw('labflow::v2::')}) so v1 and v2 never read each other’s entries; old keys expire by TTL.`, 'xanh'),
      ),
  },

  {
    t: 'Many instances: shared Redis vs local cache',
    body: sharedVsLocal() +
      two(
        box('When local cache (Caffeine) fits', 'Faster than Redis (no network hop); great for data that never changes or where a few seconds of staleness are harmless.', 'lam'),
        box('When you need a shared cache', 'For anything an admin can edit (like lab status), use Redis or a tiny TTL. Two-level caches (local + Redis invalidation) come later.', ''),
      ),
  },

  {
    t: 'When Redis freezes: fail fast, fall back',
    body: vsd(
      term(`$ docker pause redis
$ curl ... $API/api/v1/labs/IOT-01
{"status":500,"title":"Internal Server Error",
 "code":"INTERNAL",...} (HTTP 500, 0.987264 s)
RedisCommandTimeoutException:
  Connection initialization timed out after
  500 millisecond(s)`, { sm: true, hl: [4, 5], title: 'nuot-loi=false (no handler)' }),
      term(`$ docker pause redis
$ curl ... $API/api/v1/labs/IOT-01
{"id":1,"code":"IOT-01","name":"Lab IoT",...}
(HTTP 200, 0.627153 s)
WARN ... CacheCauHinh : cache lab lỗi khi đọc
  IOT-01: RedisConnectionFailureException`, { sm: true, hl: [4, 5], title: 'CacheErrorHandler + 500ms timeout' }),
      '✗ Without CacheErrorHandler',
      '✓ With CacheErrorHandler + 500 ms',
    ) +
    two(
      java(`@Override public CacheErrorHandler errorHandler() {
  return new CacheErrorHandler() {
    public void handleCacheGetError(
        RuntimeException e, Cache c, Object k) {
      log.warn("cache {} lỗi khi đọc {}: {}", c.getName(),
          k, e.getClass().getSimpleName());
    } // same WARN-and-continue for Put, Evict, Clear
  };
}`, { sm: true, hl: [3, 5] }),
      box('Golden rule', `A cache is an <b>optimisation</b>: it must never be the reason an endpoint fails. Pair ${c('CacheErrorHandler')} with a <b>500 ms</b> timeout — Lettuce’s 60 s default hangs requests.`, 'xanh'),
      'r64',
    ),
  },

  {
    t: 'Rate limiting in Redis: the naive race bug',
    body: two(
      cot(
        java(`String k = "labflow::gh-ngay-tho::" + ai;
String v = redis.opsForValue().get(k);
int n = v == null ? 0 : Integer.parseInt(v);
if (n >= 5) return status(429).body("429");
redis.opsForValue().set(k, String.valueOf(n + 1),
    Duration.ofMinutes(1));
return ResponseEntity.ok("200");`, { sm: true, hl: [2, 4, 5] }),
        term(`$ dong 50 $API/api/v1/demo13/gh/ngay-tho/an POST
50×200  · tổng 867 ms
$ redis-cli get labflow::gh-ngay-tho::an
1`, { sm: true, hl: [2, 4] }),
      ),
      naiveRace(),
    ) +
    box('Check-then-act race (TOCTOU)', '50 requests arrived together: every single one read <b>0</b> before any request wrote <b>1</b> — all 50 passed a limit of 5. Same race shape as double booking, now inside Redis.', 'do2'),
  },

  {
    t: 'Fix: atomic INCR + PEXPIRE in one Lua script',
    body: java(`private static final RedisScript<List> DEM = RedisScript.of("""
    local n = redis.call('INCR', KEYS[1])
    if n == 1 then redis.call('PEXPIRE', KEYS[1], ARGV[1]) end
    return {n, redis.call('PTTL', KEYS[1])}""", List.class);

public void kiem(String viec, String ai, int toiDa, Duration cua) {
  List<?> kq = redis.execute(DEM, List.of("labflow::gh::" + viec + "::" + ai),
      String.valueOf(cua.toMillis()));  // catch DataAccessException -> WARN + return
  long n = ((Number) kq.get(0)).longValue(), conMs = ((Number) kq.get(1)).longValue();
  if (n > toiDa) throw new QuaNhieu(Math.max(1, (conMs + 999) / 1000));
}`, { sm: true, hl: [2, 3, 7, 10] }) +
      two(
        term(`$ dong 50 $API/api/v1/demo13/gh/nguyen-tu/an POST
5×200  45×429  · tổng 257 ms
$ redis-cli get labflow::gh::demo::an
50
$ redis-cli pttl labflow::gh::demo::an
59645`, { sm: true, hl: [2, 4] }),
        box('Why one Lua script?', `Redis runs a Lua script <b>atomically</b>. Putting ${c('PEXPIRE')} inside ensures a crash after ${c('INCR')} never leaves an immortal key. Counter reaches <b>50</b> because rejected calls count too — ideal against scripts.`, 'xanh'),
      ),
  },

  {
    t: '429 Retry-After and fail-open vs fail-closed',
    giua: true,
    body: two(
      cot(
        term(`# 5 bookings -> 201; Nov 31 -> 400 (not counted)
# 6th valid booking -> 429 ProblemDetail:
HTTP/1.1 429
Retry-After: 60
Content-Type: application/problem+json
{"status":429,"code":"RATE_LIMITED",...}

# docker pause redis -> fail-open (booking works)
$ curl ... $API/api/v1/bookings
HTTP 201, 1.032765 s
WARN ... GioiHan : ... tạm tắt: QueryTimeoutException`, { sm: true, hl: [3, 4, 10] }),
        box('Controller vs Filter', 'Nov 31 failed JSON parsing (<b>400</b>) before the controller ran, so it was not counted; a servlet filter would count it.', 'lam'),
      ),
      cot(
        bang(
          ['Policy', 'When Redis fails', 'Best for'],
          [
            ['<span style="white-space:nowrap">Fail-open</span>', 'Log WARN, allow', 'Booking (availability wins)'],
            ['<span style="white-space:nowrap">Fail-closed</span>', 'Reject (503 / 429)', 'Login attempts (security wins)'],
          ],
          { crit: true, co: 19 },
        ),
        box('Client-friendly 429', `Returning ${nw('Retry-After')} and code ${nw('RATE_LIMITED')} lets the frontend show “try again in 60 s” without parsing error text.`, 'xanh'),
        box('Document the choice', 'LabFlow bookings fail-open (201 after ~1 s timeout); login limits often fail-closed. Always write the decision down.', ''),
      ),
    ),
  },

  {
    t: 'Two traps: spoofed IP and boundary bursts',
    body: two(
      cot(
        box('Trap 1: trusting X-Forwarded-For', 'If the limit key comes from a client-supplied header, attackers bypass it trivially.', 'do2'),
        java(`String xff = r.getHeader("X-Forwarded-For");
String ip = xff != null ? xff.split(",")[0].trim()
    : r.getRemoteAddr(); // WRONG: client sets xff`, { sm: true, hl: [1, 2] }),
        term(`# without header (6 calls):
200 200 200 200 200 429
# -H "X-Forwarded-For: 10.0.$i.7" (20 calls):
200 200 200 200 200 200 200 200 200 200
200 200 200 200 200 200 200 200 200 200`, { sm: true, hl: [2, 4, 5] }),
        box('How to key safely', 'Key authenticated endpoints by <b>user / account id</b>, never by raw headers. For public routes, trust forwarded IPs only from your own reverse proxy.', 'xanh'),
      ),
      cot(
        windowBurst(),
        box('Smoother limiters', '<b>Sliding window</b> (sorted set) or <b>token bucket</b> (Bucket4j + Redis) remove boundary bursts. Fixed window is fine for 5 bookings/min if you know the trade-off.', 'lam'),
      ),
    ),
  },

  {
    t: 'Hacker corner: HeadCrab & Instagram',
    body: two(
      box('HeadCrab Redis malware (2021–2023)', 'Aqua Nautilus reported at least <b>1,200</b> internet-exposed Redis servers hijacked since Sept 2021. Attackers turned victims into rogue replicas to load a malicious module that ran code and mined crypto.', 'do2'),
      box('Instagram password-reset bypass (2019)', 'Researcher <b>Laxman Muthiyah</b> showed Instagram’s per-IP reset limit could be brute-forced using cheap cloud IPs — putting <b>1 million</b> codes within reach.', 'do2'),
    ) +
    icards([
      [icNet, 'Private network only', `Never expose Redis publicly: bind ${nw('127.0.0.1')} or keep it on an internal Docker network with no host port.`],
      [icLock, 'Auth & protected mode', `Enable ${c('requirepass')} or ACL users once Redis leaves one host; never set ${nw('protected-mode no')} publicly.`],
      [icShield, 'Untrusted cache bytes', 'Treat Redis content as untrusted input — JSON with a type allow-list beats Java serialization.'],
      [icUser, 'Limit per account', 'Count login & booking limits by authenticated user or email, never spoofable IP headers.'],
    ], 2, { fs: 19 }),
  },

  {
    t: 'Production checklist & compared with Node.js',
    giua: true,
    body: two(
      bang(
        ['Checklist item', 'Team standard'],
        [
          ['Key prefix', `One per app (${nw('labflow::')}) when Redis is shared`],
          ['TTL', 'Every key gets a TTL (+ jitter for hot keys)'],
          ['Serializer', 'JSON + type allow-list (never raw JDK)'],
          ['Timeouts', 'Milliseconds (500 ms), never 60 s default'],
          ['Outage', `${c('CacheErrorHandler')} → DB fallback + WARN`],
          ['Memory', `Set ${c('maxmemory')} with an eviction policy`],
          ['Network', 'No public port; ACL/password off-host'],
          ['README', 'Table of cache names, TTLs, and who evicts'],
        ],
        { crit: true, co: 18 },
      ),
      cot(
        box('Coming from Node.js?', `Same Redis & Lua scripts (${nw('ioredis')}, ${nw('node-redis')}, ${nw('express-rate-limit')}, ${nw('rate-limiter-flexible')}).<br>• Wrong ${nw('trust proxy')} enables the ${nw('X-Forwarded-For')} bypass.<br>• JSON by default (no JDK trap), <b>but rolling-deploy shape drift is identical</b>.`, 'lam'),
        box('Fixed TTL vs Time-to-Idle', `Fixed TTL expires N seconds after write. ${nw('enableTimeToIdle()')} uses Redis 6.2+ ${c('GETEX')} to extend expiry on every read — always evict explicitly on updates!`, 'xanh'),
      ),
      'r64',
    ),
  },

  {
    t: 'Practice: TTI, sliding windows & login limits',
    body: steps([
      `Switch ${c('lab')} to <b>time-to-idle</b> instead of fixed TTL. Which ${c('RedisCacheConfiguration')} method do you call, and what Redis command replaces ${c('GET')}?`,
      `Without code, explain how a sorted set (${c('ZADD')}, ${c('ZREMRANGEBYSCORE')}, ${c('ZCARD')}) builds a <b>sliding window</b> — and why it still needs one Lua script.`,
      'A teammate proposes counting login attempts per IP. Give <b>two reasons</b> to count per email instead, and <b>one risk</b> of counting per email.',
    ]) +
    box('Answers',
      `<b>1)</b> Call ${c('enableTimeToIdle()')} with ${c('entryTtl(…)')}. Reads send ${c('GETEX')} (Redis 6.2+), pushing expiry forward — hot keys never expire alone, so evict on updates.<br>` +
      `<b>2)</b> ${c('ZADD')} adds each request’s timestamp, ${c('ZREMRANGEBYSCORE')} drops entries older than ${c('now − 60 s')}, ${c('ZCARD')} counts remaining — all three must run in one Lua script or concurrent calls race.<br>` +
      `<b>3)</b> Spoofable ${c('X-Forwarded-For')} + cheap cloud IP rotation (Instagram). Risk: anyone can lock a victim’s account for 15 min → mitigate with a short window, CAPTCHA, or email+IP lock with per-email alerts.`, 'xanh'),
  },

  {
    t: 'Check yourself: interview questions',
    to: true,
    giua: true,
    body: steps([
      'Why pick <b>Redis</b> over an in-memory cache like Caffeine — and what is the cost?',
      '<b>JDK or JSON</b> serialization for Redis, and how do you handle rolling deploys?',
      'What happens to your Spring Boot API if <b>Redis goes down</b> right now?',
    ]) +
    box('Answers',
      `<b>1)</b> Shared across instances (one eviction seen everywhere), survives restarts, bounded memory; costs a network round trip and extra operations.<br>` +
      `<b>2)</b> JSON with a type allow-list (readable, smaller, safe); bump cache name or prefix (${c('lab-v2')}) when DTO fields change.<br>` +
      `<b>3)</b> With 500 ms timeout + ${c('CacheErrorHandler')}: reads fall back to DB (~0.63 s + WARN). Without them: HTTP 500 or 60 s hangs.`, 'xanh'),
  },

  {
    t: 'Summary',
    giua: true,
    body: icards([
      [icFile, 'JSON + allow-list', `136 bytes vs 177 JDK bytes; readable in ${c('redis-cli')} and blocks rogue ${c('@class')} types.`],
      [icClock, 'Version on shape change', `v2 read v1’s cache and returned ${c('building: null')} silently — bump ${c('lab')} → ${c('lab-v2')}.`],
      [icServer, 'Shared beats local drift', `Local JVM cache let B serve stale ${c('ACTIVE')}; Redis evicted once for all instances.`],
      [icBolt, 'Fail fast on outage', `500 ms timeout + ${c('CacheErrorHandler')} → HTTP 200 (0.63 s), no 500 or 60 s hang.`],
      [icShield, 'Atomic Lua rate limit', `GET-then-SET let 50/50 pass; ${c('INCR')} + ${c('PEXPIRE')} in Lua let 5×200, 45×429.`],
      [icLock, 'Lock down Redis & keys', `Private network + ACL; key limits per user/account, return 429 + ${c('Retry-After')}.`],
    ], 3, { fs: 18 }) +
    box('Next lesson · 13.3', `Cache invalidation, cache stampedes, and cross-instance locking (${c('sync = true')} with ${c('lockingRedisCacheWriter')}) · Docs: <b>docs.spring.io/spring-data/redis</b>`, 'lam'),
  },
]);
