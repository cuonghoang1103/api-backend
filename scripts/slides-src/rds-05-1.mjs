/**
 * rds-05-1 — Redis · Chapter 5 · Lesson 5.1 "Hashes: an object you can edit one field at a time" (slide EN, kiểu FU).
 * Nguồn: ngu-canh/bai-web.html (Redis course · Chapter 5 · Lesson 5.1). Output redis-cli = chạy thật trên Redis 8.
 */
import {
  lamDeck, redisCli, js, runRedis,
  bang, two, box, cards, icards, iconSvg, kw, vsd, c,
} from './_rds-chung.mjs';

export const deck = {
  key: 'rds-05-1',
  code: 'RDS 5.1',
  title: 'Hashes: an object you can edit one field at a time',
  sub: 'HSET · HMGET · HINCRBY · HSETNX · HSCAN · lost updates',
};

/* SVG 1 — Everyday analogy: sealed envelope (JSON string) vs board of separate pockets (Hash). */
const analogySvg = () => `<svg viewBox="0 0 1110 272" width="1110" height="272" font-family="Arial">
  <defs>
    <marker id="arR" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#c0392b"/></marker>
    <marker id="arG" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#2f7d4f"/></marker>
    <marker id="arB" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#336791"/></marker>
  </defs>
  <!-- Left: JSON sealed envelope -->
  <rect x="8" y="6" width="522" height="260" rx="14" fill="#fdf0ee" stroke="#c0392b" stroke-width="2.5"/>
  <text x="269" y="36" text-anchor="middle" font-size="21" font-weight="800" fill="#a52a1d">JSON string = one sealed sheet</text>
  <rect x="134" y="50" width="270" height="92" rx="10" fill="#fff" stroke="#e3a59c" stroke-width="2.5"/>
  <text x="152" y="77" font-size="16" font-family="Menlo,monospace" fill="#333">{"name":"Cuong",</text>
  <text x="152" y="102" font-size="16" font-family="Menlo,monospace" fill="#333"> "plan":"free",</text>
  <text x="152" y="127" font-size="16" font-family="Menlo,monospace" fill="#333"> "email":"old"}</text>
  <rect x="26" y="180" width="220" height="42" rx="9" fill="#fff" stroke="#c0392b" stroke-width="2"/>
  <text x="136" y="207" text-anchor="middle" font-size="16" font-weight="700" fill="#a52a1d">A rewrites whole sheet</text>
  <rect x="292" y="180" width="220" height="42" rx="9" fill="#fff" stroke="#c0392b" stroke-width="2"/>
  <text x="402" y="207" text-anchor="middle" font-size="16" font-weight="700" fill="#a52a1d">B rewrites whole sheet</text>
  <line x1="158" y1="180" x2="210" y2="146" stroke="#c0392b" stroke-width="3" marker-end="url(#arR)"/>
  <line x1="380" y1="180" x2="328" y2="146" stroke="#c0392b" stroke-width="3" marker-end="url(#arR)"/>
  <text x="269" y="252" text-anchor="middle" font-size="17" font-weight="800" fill="#c0392b">Last writer overwrites the other — edit lost!</text>

  <!-- Center VS -->
  <circle cx="555" cy="136" r="22" fill="#e08a1e"/>
  <text x="555" y="142" text-anchor="middle" font-size="16" font-weight="800" fill="#fff">VS</text>

  <!-- Right: Hash separate pockets -->
  <rect x="580" y="6" width="522" height="260" rx="14" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="841" y="36" text-anchor="middle" font-size="21" font-weight="800" fill="#1f6b40">Redis Hash = separate pockets</text>
  <rect x="598" y="54" width="114" height="84" rx="9" fill="#fff" stroke="#9fd0b2" stroke-width="2"/>
  <text x="655" y="82" text-anchor="middle" font-size="16" font-weight="700" fill="#555" font-family="Menlo,monospace">name</text>
  <text x="655" y="116" text-anchor="middle" font-size="16" fill="#262626" font-family="Menlo,monospace">"Cuong"</text>

  <rect x="724" y="54" width="114" height="84" rx="9" fill="#e6f5ec" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="781" y="82" text-anchor="middle" font-size="16" font-weight="700" fill="#1f6b40" font-family="Menlo,monospace">email</text>
  <text x="781" y="116" text-anchor="middle" font-size="16" font-weight="700" fill="#1f6b40" font-family="Menlo,monospace">"new"</text>

  <rect x="850" y="54" width="114" height="84" rx="9" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <text x="907" y="82" text-anchor="middle" font-size="16" font-weight="700" fill="#245077" font-family="Menlo,monospace">plan</text>
  <text x="907" y="116" text-anchor="middle" font-size="16" font-weight="700" fill="#245077" font-family="Menlo,monospace">"pro"</text>

  <rect x="976" y="54" width="114" height="84" rx="9" fill="#fff" stroke="#9fd0b2" stroke-width="2"/>
  <text x="1033" y="82" text-anchor="middle" font-size="16" font-weight="700" fill="#555" font-family="Menlo,monospace">logins</text>
  <text x="1033" y="116" text-anchor="middle" font-size="16" fill="#262626" font-family="Menlo,monospace">"0"</text>

  <rect x="614" y="180" width="212" height="42" rx="9" fill="#fff" stroke="#2f7d4f" stroke-width="2"/>
  <text x="720" y="207" text-anchor="middle" font-size="16" font-weight="700" fill="#1f6b40">B edits email only</text>
  <rect x="856" y="180" width="212" height="42" rx="9" fill="#fff" stroke="#336791" stroke-width="2"/>
  <text x="962" y="207" text-anchor="middle" font-size="16" font-weight="700" fill="#245077">A edits plan only</text>
  <line x1="742" y1="180" x2="774" y2="142" stroke="#2f7d4f" stroke-width="3" marker-end="url(#arG)"/>
  <line x1="940" y1="180" x2="914" y2="142" stroke="#336791" stroke-width="3" marker-end="url(#arB)"/>
  <text x="841" y="252" text-anchor="middle" font-size="17" font-weight="800" fill="#1f6b40">Different pockets — both edits survive</text>
</svg>`;

/* SVG 2 — Anatomy of a Redis Hash: one key -> flat map of field -> string value. */
const anatomySvg = () => `<svg viewBox="0 0 1110 256" width="1110" height="256" font-family="Arial">
  <defs>
    <marker id="arO" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#b85a2b"/></marker>
  </defs>
  <!-- Key box -->
  <rect x="12" y="76" width="222" height="104" rx="12" fill="#fff7ef" stroke="#e08a1e" stroke-width="3"/>
  <text x="123" y="110" text-anchor="middle" font-size="16" font-weight="800" fill="#b85a2b">ONE REDIS KEY</text>
  <text x="123" y="150" text-anchor="middle" font-size="22" font-weight="800" fill="#262626" font-family="Menlo,monospace">user:1042</text>
  <line x1="234" y1="128" x2="310" y2="128" stroke="#b85a2b" stroke-width="3.5" marker-end="url(#arO)"/>

  <!-- Hash table -->
  <rect x="318" y="14" width="456" height="228" rx="12" fill="#fff" stroke="#336791" stroke-width="3"/>
  <rect x="318" y="14" width="456" height="44" rx="10" fill="#336791"/>
  <rect x="318" y="44" width="456" height="14" fill="#336791"/>
  <text x="412" y="43" text-anchor="middle" font-size="18" font-weight="800" fill="#fff">field</text>
  <text x="640" y="43" text-anchor="middle" font-size="18" font-weight="800" fill="#fff">string value</text>

  <rect x="320" y="58" width="452" height="45" fill="#f6f9fc"/>
  <rect x="320" y="148" width="452" height="45" fill="#f6f9fc"/>
  <line x1="506" y1="58" x2="506" y2="240" stroke="#c9d5e2" stroke-width="2"/>
  <line x1="320" y1="103" x2="772" y2="103" stroke="#e2e8f0" stroke-width="1.5"/>
  <line x1="320" y1="148" x2="772" y2="148" stroke="#e2e8f0" stroke-width="1.5"/>
  <line x1="320" y1="193" x2="772" y2="193" stroke="#e2e8f0" stroke-width="1.5"/>

  <g font-family="Menlo,monospace" font-size="18">
    <text x="340" y="88" font-weight="700" fill="#245077">name</text>
    <text x="526" y="88" fill="#262626">"Cuong"</text>
    <text x="340" y="133" font-weight="700" fill="#245077">email</text>
    <text x="526" y="133" fill="#262626">"c@example.com"</text>
    <text x="340" y="178" font-weight="700" fill="#245077">plan</text>
    <text x="526" y="178" fill="#262626">"free"</text>
    <text x="340" y="223" font-weight="700" fill="#245077">logins</text>
    <text x="526" y="223" fill="#262626">"0"</text>
  </g>

  <!-- Right callout: flat by design -->
  <rect x="806" y="26" width="292" height="204" rx="12" fill="#fdf0ee" stroke="#c0392b" stroke-width="2.5" stroke-dasharray="7 5"/>
  <text x="952" y="62" text-anchor="middle" font-size="18" font-weight="800" fill="#a52a1d">FLAT BY DESIGN</text>
  <text x="952" y="96" text-anchor="middle" font-size="17" font-weight="700" fill="#262626">Every value is a string</text>
  <text x="952" y="132" text-anchor="middle" font-size="17" fill="#555">✗ No nested objects</text>
  <text x="952" y="162" text-anchor="middle" font-size="17" fill="#555">✗ No nested arrays</text>
  <text x="952" y="192" text-anchor="middle" font-size="17" fill="#555">✗ No native bool / int</text>
</svg>`;

/* SVG 3 — Lost update race (JSON read-modify-write) vs atomic per-field HSET. */
const lostUpdateSvg = () => `<svg viewBox="0 0 1110 356" width="1110" height="356" font-family="Arial">
  <defs>
    <marker id="luR" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#c0392b"/></marker>
    <marker id="luG" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#2f7d4f"/></marker>
  </defs>
  <!-- Top: JSON lost update -->
  <rect x="8" y="6" width="1094" height="192" rx="12" fill="#fdf0ee" stroke="#c0392b" stroke-width="2.5"/>
  <text x="26" y="34" font-size="19" font-weight="800" fill="#a52a1d">✗ JSON string — read → modify → write (lost update)</text>

  <rect x="24" y="44" width="234" height="98" rx="10" fill="#fff" stroke="#e3a59c" stroke-width="2"/>
  <text x="141" y="70" text-anchor="middle" font-size="17" font-weight="800" fill="#262626">1. Req A &amp; B read</text>
  <text x="141" y="98" text-anchor="middle" font-size="16" fill="#555" font-family="Menlo,monospace">plan:"free"</text>
  <text x="141" y="124" text-anchor="middle" font-size="16" fill="#555" font-family="Menlo,monospace">email:"old"</text>
  <line x1="258" y1="93" x2="286" y2="93" stroke="#c0392b" stroke-width="3" marker-end="url(#luR)"/>

  <rect x="292" y="44" width="234" height="98" rx="10" fill="#fff" stroke="#336791" stroke-width="2"/>
  <text x="409" y="70" text-anchor="middle" font-size="17" font-weight="800" fill="#245077">2. Req A writes</text>
  <text x="409" y="98" text-anchor="middle" font-size="16" font-weight="700" fill="#245077" font-family="Menlo,monospace">plan:"pro"</text>
  <text x="409" y="124" text-anchor="middle" font-size="16" fill="#555" font-family="Menlo,monospace">email:"old"</text>
  <line x1="526" y1="93" x2="554" y2="93" stroke="#c0392b" stroke-width="3" marker-end="url(#luR)"/>

  <rect x="560" y="44" width="234" height="98" rx="10" fill="#fff" stroke="#e08a1e" stroke-width="2"/>
  <text x="677" y="70" text-anchor="middle" font-size="17" font-weight="800" fill="#b85a2b">3. Req B writes</text>
  <text x="677" y="98" text-anchor="middle" font-size="16" fill="#555" font-family="Menlo,monospace">plan:"free"</text>
  <text x="677" y="124" text-anchor="middle" font-size="16" font-weight="700" fill="#b85a2b" font-family="Menlo,monospace">email:"new"</text>
  <line x1="794" y1="93" x2="822" y2="93" stroke="#c0392b" stroke-width="3" marker-end="url(#luR)"/>

  <rect x="828" y="44" width="256" height="98" rx="10" fill="#c0392b" fill-opacity=".12" stroke="#c0392b" stroke-width="2.5"/>
  <text x="956" y="70" text-anchor="middle" font-size="17" font-weight="800" fill="#a52a1d">Result in Redis</text>
  <text x="956" y="98" text-anchor="middle" font-size="16" font-weight="700" fill="#a52a1d" font-family="Menlo,monospace">plan:"free"</text>
  <text x="956" y="125" text-anchor="middle" font-size="16" font-weight="800" fill="#c0392b">upgrade silently LOST</text>

  <text x="555" y="178" text-anchor="middle" font-size="17" font-weight="700" fill="#a52a1d">B’s copy never had plan:"pro", so B overwrites A’s work with stale data.</text>

  <!-- Bottom: Hash atomic -->
  <rect x="8" y="212" width="1094" height="138" rx="12" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="26" y="240" font-size="19" font-weight="800" fill="#1f6b40">✓ Redis Hash — two writers, both survive</text>

  <rect x="24" y="254" width="322" height="78" rx="10" fill="#fff" stroke="#336791" stroke-width="2"/>
  <text x="185" y="282" text-anchor="middle" font-size="16" font-weight="700" fill="#245077">Req A (1 atomic write)</text>
  <text x="185" y="312" text-anchor="middle" font-size="16" font-family="Menlo,monospace" fill="#262626">HSET user:1042 plan pro</text>

  <text x="372" y="302" text-anchor="middle" font-size="28" font-weight="800" fill="#2f7d4f">+</text>

  <rect x="398" y="254" width="322" height="78" rx="10" fill="#fff" stroke="#e08a1e" stroke-width="2"/>
  <text x="559" y="282" text-anchor="middle" font-size="16" font-weight="700" fill="#b85a2b">Req B (1 atomic write)</text>
  <text x="559" y="312" text-anchor="middle" font-size="16" font-family="Menlo,monospace" fill="#262626">HSET user:1042 email new</text>

  <line x1="720" y1="293" x2="758" y2="293" stroke="#2f7d4f" stroke-width="3.5" marker-end="url(#luG)"/>

  <rect x="766" y="254" width="318" height="78" rx="10" fill="#2f7d4f" fill-opacity=".12" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="925" y="282" text-anchor="middle" font-size="17" font-weight="800" fill="#1f6b40">Both fields updated</text>
  <text x="925" y="312" text-anchor="middle" font-size="16" font-weight="700" font-family="Menlo,monospace" fill="#1f6b40">plan:"pro" · email:"new"</text>
</svg>`;

/* SVG 4 — Bandwidth & parse cost: 4 KB in + 4 KB out vs 3-byte field write. */
const bandwidthSvg = () => `<svg viewBox="0 0 1110 202" width="1110" height="202" font-family="Arial">
  <text x="8" y="26" font-size="19" font-weight="800" fill="#404040">To change 3 bytes (plan: free → pro) on a 4 KB object:</text>

  <!-- JSON row -->
  <text x="8" y="80" font-size="19" font-weight="800" fill="#a52a1d">JSON string</text>
  <rect x="160" y="48" width="290" height="48" rx="8" fill="#c0392b"/>
  <text x="305" y="78" text-anchor="middle" font-size="16" font-weight="700" fill="#fff">GET 4 KB + JSON.parse</text>
  <rect x="458" y="48" width="290" height="48" rx="8" fill="#d9534f"/>
  <text x="603" y="78" text-anchor="middle" font-size="16" font-weight="700" fill="#fff">stringify + SET 4 KB</text>
  <text x="768" y="69" font-size="18" font-weight="800" fill="#a52a1d">8 KB per change</text>
  <text x="768" y="93" font-size="16" fill="#555">5,000 writes/s = 40 MB/s</text>

  <!-- Hash row -->
  <text x="8" y="156" font-size="19" font-weight="800" fill="#1f6b40">Redis Hash</text>
  <rect x="160" y="124" width="38" height="48" rx="8" fill="#2f7d4f"/>
  <text x="214" y="145" font-size="18" font-weight="800" fill="#1f6b40">HSET user:1042 plan pro — 3 bytes changed, 1 command</text>
  <text x="214" y="170" font-size="16" fill="#555">Reads return fields already split — zero JSON.parse in your app</text>
</svg>`;

/* SVG 5 — Real benchmark bar chart: HGETALL 1.226s vs HMGET 0.003s on 500k fields. */
const benchBarSvg = () => `<svg viewBox="0 0 1110 96" width="1110" height="96" font-family="Arial">
  <text x="0" y="32" font-size="19" font-weight="800" fill="#a52a1d" font-family="Menlo,monospace">HGETALL</text>
  <rect x="128" y="8" width="760" height="32" rx="7" fill="#c0392b"/>
  <text x="148" y="30" font-size="17" font-weight="700" fill="#fff">1.226 s  —  reads all 500,000 fields (O(N))</text>
  <text x="906" y="31" font-size="19" font-weight="800" fill="#c0392b">400× slower</text>

  <text x="0" y="78" font-size="19" font-weight="800" fill="#1f6b40" font-family="Menlo,monospace">HMGET</text>
  <rect x="128" y="54" width="10" height="32" rx="4" fill="#2f7d4f"/>
  <text x="152" y="76" font-size="17" font-weight="800" fill="#1f6b40">0.003 s  —  fetches only field:1, field:2, field:3</text>
</svg>`;

/* SVG 6 — Single-threaded server stall & output-buffer pressure under HGETALL. */
const stallSvg = () => `<svg viewBox="0 0 1110 256" width="1110" height="256" font-family="Arial">
  <defs>
    <marker id="stR" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#c0392b"/></marker>
    <marker id="stB" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#336791"/></marker>
  </defs>
  <!-- Left: waiting clients -->
  <rect x="8" y="12" width="320" height="232" rx="12" fill="#fffaf5" stroke="#e08a1e" stroke-width="2.5"/>
  <text x="168" y="44" text-anchor="middle" font-size="18" font-weight="800" fill="#b85a2b">Other clients waiting</text>
  <rect x="28" y="62" width="280" height="44" rx="8" fill="#fff" stroke="#e08a1e" stroke-width="2"/>
  <text x="168" y="90" text-anchor="middle" font-size="16" font-family="Menlo,monospace" fill="#333">GET session:99</text>
  <rect x="28" y="118" width="280" height="44" rx="8" fill="#fff" stroke="#e08a1e" stroke-width="2"/>
  <text x="168" y="146" text-anchor="middle" font-size="16" font-family="Menlo,monospace" fill="#333">HSET cart:7 qty 2</text>
  <rect x="28" y="174" width="280" height="44" rx="8" fill="#fff" stroke="#e08a1e" stroke-width="2"/>
  <text x="168" y="202" text-anchor="middle" font-size="16" font-family="Menlo,monospace" fill="#333">INCR views:home</text>

  <line x1="328" y1="128" x2="404" y2="128" stroke="#c0392b" stroke-width="3.5" stroke-dasharray="6 5" marker-end="url(#stR)"/>
  <text x="366" y="114" text-anchor="middle" font-size="16" font-weight="800" fill="#c0392b">stalled</text>

  <!-- Center: Redis main thread -->
  <rect x="412" y="12" width="346" height="232" rx="12" fill="#fdf0ee" stroke="#c0392b" stroke-width="3"/>
  <text x="585" y="46" text-anchor="middle" font-size="19" font-weight="800" fill="#a52a1d">Redis (1 main thread)</text>
  <rect x="436" y="64" width="298" height="86" rx="10" fill="#c0392b"/>
  <text x="585" y="100" text-anchor="middle" font-size="20" font-weight="800" font-family="Menlo,monospace" fill="#fff">HGETALL bighash</text>
  <text x="585" y="130" text-anchor="middle" font-size="17" fill="#ffe5e2">1.226 s total server stall</text>
  <text x="585" y="182" text-anchor="middle" font-size="17" font-weight="700" fill="#a52a1d">Every other client waits</text>
  <text x="585" y="210" text-anchor="middle" font-size="16" fill="#555">Single-threaded (Lesson 1.1)</text>

  <line x1="758" y1="128" x2="796" y2="128" stroke="#336791" stroke-width="3.5" marker-end="url(#stB)"/>

  <!-- Right: output buffer -->
  <rect x="804" y="12" width="298" height="232" rx="12" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <text x="953" y="46" text-anchor="middle" font-size="18" font-weight="800" fill="#245077">Output buffer in RAM</text>
  <text x="953" y="106" text-anchor="middle" font-size="32" font-weight="800" fill="#c0392b">1,000,000</text>
  <text x="953" y="138" text-anchor="middle" font-size="17" font-weight="700" fill="#262626">strings built in memory</text>
  <text x="953" y="172" text-anchor="middle" font-size="16" fill="#555">500k fields + 500k values</text>
  <text x="953" y="200" text-anchor="middle" font-size="16" fill="#555">before sending the reply</text>
</svg>`;

/* SVG 7 — Decision tree: Hash vs Big Hash vs JSON string. */
const decisionSvg = () => `<svg viewBox="0 0 1110 306" width="1110" height="306" font-family="Arial">
  <defs>
    <marker id="dcA" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#b85a2b"/></marker>
  </defs>
  <rect x="8" y="106" width="232" height="92" rx="12" fill="#fffaf5" stroke="#b85a2b" stroke-width="3"/>
  <text x="124" y="144" text-anchor="middle" font-size="20" font-weight="800" fill="#b85a2b">Storing an object</text>
  <text x="124" y="172" text-anchor="middle" font-size="20" font-weight="800" fill="#b85a2b">in Redis?</text>

  <path d="M240,132 L310,50" stroke="#b85a2b" stroke-width="3" marker-end="url(#dcA)"/>
  <path d="M240,152 L310,152" stroke="#b85a2b" stroke-width="3" marker-end="url(#dcA)"/>
  <path d="M240,172 L310,254" stroke="#b85a2b" stroke-width="3" marker-end="url(#dcA)"/>

  <!-- Branch 1 -->
  <rect x="318" y="10" width="372" height="78" rx="10" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="3"/>
  <text x="504" y="42" text-anchor="middle" font-size="21" font-weight="800" fill="#1f6b40">Hash + HSET / HMGET</text>
  <text x="504" y="70" text-anchor="middle" font-size="16" fill="#555">flat fields, partial &amp; concurrent edits</text>
  <text x="716" y="40" font-size="18" font-weight="800" fill="#1f6b40">user profile, cart, session</text>
  <text x="716" y="66" font-size="16" fill="#555">atomic per-field writes, no JSON.parse</text>

  <!-- Branch 2 -->
  <rect x="318" y="114" width="372" height="78" rx="10" fill="#fff7ef" stroke="#e08a1e" stroke-width="3"/>
  <text x="504" y="146" text-anchor="middle" font-size="21" font-weight="800" fill="#b85a2b">Large Hash → HMGET / HSCAN</text>
  <text x="504" y="174" text-anchor="middle" font-size="16" fill="#555">unbounded or large field count</text>
  <text x="716" y="144" font-size="18" font-weight="800" fill="#b85a2b">never HGETALL in production</text>
  <text x="716" y="170" font-size="16" fill="#555">HSCAN NOVALUES (7.4+) or HRANDFIELD</text>

  <!-- Branch 3 -->
  <rect x="318" y="218" width="372" height="78" rx="10" fill="#eef4fa" stroke="#336791" stroke-width="3"/>
  <text x="504" y="250" text-anchor="middle" font-size="21" font-weight="800" fill="#245077">JSON string (GET / SET)</text>
  <text x="504" y="278" text-anchor="middle" font-size="16" fill="#555">nested structure, always read whole</text>
  <text x="716" y="248" font-size="18" font-weight="800" fill="#245077">nested API payload, deep doc</text>
  <text x="716" y="274" font-size="16" fill="#555">simpler &amp; smaller — measured in 5.3</text>
</svg>`;

export const slides = lamDeck({ chuong: 'Chapter 5 — Hashes', bai: '5.1' }, [
  {
    cover: true,
    t: 'Hashes: an object you can<br>edit one field at a time',
    sub: 'HSET · HMGET · HINCRBY · HSETNX · HSCAN<br>Why per-field atomicity beats a JSON string.',
  },

  {
    t: 'What you will get from this lesson',
    body: `
${icards([
  [iconSvg('<rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/>', '#336791'),
    'Core Hash commands', `Store, read, delete, initialise and increment fields with ${c('HSET')}, ${c('HMGET')}, ${c('HINCRBY')} and ${c('HSETNX')}.`],
  [iconSvg('<path d="M16 3h5v5"/><path d="M8 21H3v-5"/><path d="M21 3l-7 7"/><path d="M3 21l7-7"/>', '#2f7d4f'),
    'Hash vs JSON string', 'Why read-modify-write loses concurrent updates, wastes bandwidth and pays a parse cost on every read.'],
  [iconSvg('<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>', '#c0392b'),
    'Why HGETALL stalls Redis', `Measured on 500,000 fields: ${c('HGETALL')} blocks for 1.226 s while ${c('HMGET')} takes 0.003 s — plus ${c('HSCAN')} and ${c('HRANDFIELD')}.`],
  [iconSvg('<path d="M12 3l9 16H3z"/><path d="M12 9v4"/><path d="M12 16h.01"/>', '#e08a1e'),
    'The strings-only trap', `Every value returns as text — why ${c('"false"')} is truthy, why ${c('""')} differs from ${c('nil')}, and how one parser fixes it.`],
], 2, { fs: 20 })}
${box('The interesting definition', 'A hash is the <b>only</b> Redis type that lets two different processes update two different properties of the same object at the same time — without either one destroying the other’s work.', 'lam')}`,
  },

  {
    t: 'Everyday example first: one sheet vs separate pockets',
    body: `
${analogySvg()}
<p style="font-size:22px;margin:0">Putting all fields on <b>one sheet</b> forces everyone to copy and rewrite the whole page; giving each field its <b>own pocket</b> lets two writers edit two fields at once.</p>
${two(
  box('Boring description', 'A hash is a map from field names to string values stored under one key.', 'lam'),
  box('Why it actually matters', 'Concurrent writers touch different pockets — <b>neither destroys the other’s change</b>.', 'xanh'),
)}`,
  },

  {
    t: 'Anatomy of a Redis Hash',
    body: `
<p style="margin:0">${kw('Redis Hash', 'one key → flat map of field names to string values')}</p>
${anatomySvg()}
${two(
  box('One key, many fields', `Key ${c('user:1042')} holds ${c('name')}, ${c('email')}, ${c('plan')} and ${c('logins')} together — no need for four separate string keys.`, 'lam'),
  box('Strings only — no schema', 'Redis stores every field value as a string. Numbers, booleans and empty values are interpreted by <b>your application code</b>.', ''),
)}`,
  },

  {
    t: 'Create & read: HSET, HGET, HMGET, HGETALL',
    body: `
${runRedis(
  `redis-cli HSET user:1042 name "Cuong" email "c@example.com" plan free logins 0
redis-cli HGET user:1042 name
redis-cli HMGET user:1042 name plan missing
redis-cli HGETALL user:1042`,
  `(integer) 4
"Cuong"
1) "Cuong"
2) "free"
3) (nil)
1) "name"
2) "Cuong"
…
8) "0"`,
  { hl: [1, 3], hlOut: [1, 5] },
)}
${two(
  box('HSET takes many pairs', `One atomic write; returns the count of <b>new</b> fields (${c('4')}). ${c('HMSET')} is deprecated since Redis 4.0.`, 'xanh'),
  box('Ask only for what you need', `${c('HMGET')} returns values in order (${c('nil')} for missing fields). Avoid ${c('HGETALL')} unless the hash is small.`, 'lam'),
)}`,
  },

  {
    t: 'Deleting, initialising and incrementing fields',
    body: `
${runRedis(
  `redis-cli HDEL user:1042 email
redis-cli HEXISTS user:1042 email
redis-cli HLEN user:1042
redis-cli HSETNX user:1042 plan pro       # already set → no-op
redis-cli HINCRBY user:1042 logins 1
redis-cli HSTRLEN user:1042 name`,
  `(integer) 1
(integer) 0
(integer) 3
(integer) 0
(integer) 1
(integer) 5`,
  { hl: [4, 5], hlOut: [4, 5] },
)}
${two(
  box('HSETNX — set only if absent', `Because ${c('plan')} already exists, ${c('HSETNX')} returns <b>0</b> (no-op). One-command initialise-if-missing with <b>no read and no race</b>.`, 'lam'),
  box('HINCRBY & HINCRBYFLOAT', `Atomic arithmetic on one field, just like ${c('INCR')} on a string (Lesson 3.2) — a counter lives <b>inside</b> the object.`, 'xanh'),
)}`,
  },

  {
    t: 'Core Hash commands & the nil ambiguity',
    body: `
${bang(
  ['Command', 'What it does', 'Return value & rule'],
  [
    [c('HSET k f v …'), 'Set one or many field/value pairs atomically', 'Count of <b>new</b> fields added (replaces deprecated HMSET 4.0)'],
    [c('HGET / HMGET'), 'Read one field or a list of named fields', 'String or <b>(nil)</b> — prefer HMGET over HGETALL'],
    [c('HGETALL k'), 'Read every field and value in the hash', 'Interleaved array — <b>O(N)</b>; only safe on bounded hashes'],
    [c('HINCRBY / FLOAT'), 'Atomic integer or float math on one field', 'New value; errors if the field is not a number'],
    [c('HSETNX k f v'), 'Set field only when it does not exist yet', '<b>1</b> if set, <b>0</b> if already present (no read, no race)'],
    [c('HDEL / HEXISTS / HLEN'), 'Remove field · test existence · count fields', 'Deleted count · 1 or 0 · total field count'],
  ],
  { crit: true, co: 18 },
)}
${box('Missing field vs missing key — both return nil', `${c('HGET nosuchkey f')} and ${c('HGET user:1042 nosuchfield')} produce the exact same ${c('(nil)')} reply. When the difference matters, check with ${c('EXISTS')} or ${c('HLEN')}.`, 'do2')}`,
  },

  {
    t: 'Why a Hash beats a JSON string in code',
    giua: true,
    body: `
${vsd(
  js(`// Read, parse, modify, stringify, write
const raw  = await redis.get('user:1042');
const user = JSON.parse(raw);
user.plan  = 'pro';
await redis.set(
  'user:1042',
  JSON.stringify(user)
);`, { sm: true, hl: [2, 5] }),
  js(`// One field, one atomic command
await redis.hSet(
  'user:1042',
  'plan',
  'pro'
);`, { sm: true, hl: [2] }),
  '✗ JSON-in-a-string (read-modify-write)',
  '✓ Redis Hash (one command)',
)}
${cards([
  ['⚡ 1 round trip, not 2', 'JSON requires a full GET then a full SET. Hash updates the field in a single command.'],
  ['🔒 No read-modify-write race', 'Two concurrent writers on different fields never step on each other’s changes.'],
  ['🧠 Zero JSON.parse', 'Your process does not parse or re-stringify the whole blob on every read or write.'],
], 3)}`,
  },

  {
    t: 'The lost update: two writers, one survivor',
    body: `
${lostUpdateSvg()}
${box('Correct by construction', `You <i>can</i> patch the JSON version with ${c('WATCH')} and a retry loop (Chapter 7), but the hash version <b>does not need fixing</b> — per-field atomicity is built in.`, 'xanh')}`,
  },

  {
    t: 'Bandwidth, parse cost — and when JSON wins',
    body: `
${bandwidthSvg()}
${two(
  box('Where Hash wins by construction', `<ul style="margin:4px 0 0;font-size:19px"><li><b>Shopping cart</b>: two browser tabs add different items</li><li><b>User record</b>: background job updates ${c('last_seen')} while profile edits ${c('bio')}</li><li><b>Live config</b>: a counter increments while a config field changes</li></ul>`, 'xanh'),
  box('When JSON actually wins', `<ul style="margin:4px 0 0;font-size:19px"><li>A hash is <b>flat</b>: values are strings, not arrays or objects</li><li>If your document is <b>genuinely nested</b> and you always read all of it, a JSON string is simpler and smaller</li><li><b>Lesson 5.3</b> measures both side by side</li></ul>`, 'lam'),
)}`,
  },

  {
    t: 'HGETALL is a loaded gun on a big hash',
    body: `
${runRedis(
  `redis-cli DEL bighash >/dev/null
python3 -c "
for i in range(500_000): print(f'HSET bighash field:{i} value:{i}')
" | redis-cli --pipe >/dev/null
redis-cli HLEN bighash
time redis-cli HGETALL bighash >/dev/null
time redis-cli HMGET bighash field:1 field:2 field:3 >/dev/null`,
  `(integer) 500000
real\t0m1.226s
real\t0m0.003s`,
  { hl: [6, 7], hlOut: [2, 3] },
)}
${benchBarSvg()}
${box('400× difference on the same key', `${c('HMGET')} did only what you asked. Never write ${c('HGETALL')} unless the hash’s field count is bounded by design.`, 'do2')}`,
  },

  {
    t: 'Why HGETALL stalls the whole Redis server',
    body: `
${stallSvg()}
${two(
  box('Two pressures at once', `<b>1. CPU stall:</b> Redis runs commands on one thread (Lesson 1.1), so every other client waits 1.2 s.<br><b>2. Output buffer:</b> 500k fields + 500k values = 1M strings allocated in RAM before sending.`, 'do2'),
  box('The bounded-hash habit', `Even on a <b>200-field</b> hash, ${c('HGETALL')} transfers all 200 fields on every request just to render two of them. Ask for exact fields with ${c('HMGET')}.`, 'xanh'),
)}`,
  },

  {
    t: 'Iterating & sampling safely: HSCAN and HRANDFIELD',
    body: `
${runRedis(
  `redis-cli HSCAN bighash 0 COUNT 10 | head -5
redis-cli HSCAN bighash 0 NOVALUES COUNT 5      # 7.4+: field names only`,
  `"3670016"
"field:246054"
"value:246054"
"field:96263"
"value:96263"
1) "0"
2) 1) "field:127838"
   2) "field:453279"
   3) "field:308821"`,
  { hl: [2], hlOut: [1, 2, 3, 6] },
)}
${cards([
  ['🔁 HSCAN (cursor)', `Same cursor contract as ${c('SCAN')} (Lesson 2.3). Returns field and value <b>interleaved in one flat array</b> — watch out on first use.`],
  ['✂️ NOVALUES (Redis 7.4+)', `Returns only field names, halving the reply when scanning to find keys rather than read values.`],
  ['🎲 HRANDFIELD', `Same signed-count rule as ${c('SRANDMEMBER')} (Lesson 4.2): positive = distinct, negative = with replacement, plus ${c('WITHVALUES')}.`],
], 3)}`,
  },

  {
    t: 'Fields are strings — and that has consequences',
    body: `
${runRedis(
  `redis-cli HSET cfg enabled true count 42 ratio 0.5 nothing ""
redis-cli HGET cfg enabled
redis-cli HGET cfg count
redis-cli HINCRBY cfg enabled 1
redis-cli HGET cfg nothing
redis-cli HEXISTS cfg nothing`,
  `(integer) 4
"true"
"42"
(error) ERR hash value is not an integer
""
(integer) 1`,
  { hl: [4, 5, 6], hlOut: [4, 5, 6] },
)}
${two(
  box('Only HINCRBY checks the type', `Redis returns ${c('"true"')} and ${c('"42"')} as plain strings with no schema. ${c('HINCRBY')} refusing ${c('"true"')} is the one place Redis checks.`, 'do2'),
  box('Empty string ≠ unset', `${c('nothing ""')} <b>exists</b> (${c('HEXISTS')} returns <b>1</b>) yet reads as falsy in app code. Treat unset (${c('nil')}) and empty (${c('""')}) separately.`, 'lam'),
)}`,
  },

  {
    t: 'Pitfall: “the flag is off, why is the feature on?”',
    giua: true,
    body: `
${bang(
  ['Stored in Hash', 'What Redis returns', 'if (val) in JS / Python', 'Trap'],
  [
    [`enabled = ${c('false')}`, c('"false"'), '<span class="do">true (truthy string!)</span>', 'Flag is off, feature runs anyway'],
    [`enabled = ${c('0')}`, c('"0"'), '<span class="do">true (truthy string!)</span>', 'Non-empty string is truthy'],
    [`nothing = ${c('""')}`, `${c('""')} (${c('HEXISTS → 1')})`, '<span class="lam">false (falsy)</span>', 'Looks unset even though it exists'],
    ['missing field', `${c('(nil)')} (${c('HEXISTS → 0')})`, 'null / undefined', 'Same reply as a missing key'],
  ],
  { crit: true, co: 20 },
)}
${vsd(
  `${js(`// Redis returns strings: "false" & ""
if (cfg.enabled) runFeature(); // BUG: runs!
if (!cfg.nothing) useDef();    // BUG: ""!`, { sm: true, hl: [2] })}
<p style="font-size:19px;margin:8px 0 0">Store raw booleans and sprinkle inline checks across routes — silent flag bugs guaranteed.</p>`,
  `${js(`// 1. Store 1/0   2. Parse in ONE mapper
const enabled = raw.enabled === '1';
const hasNote = raw.nothing !== undefined;`, { sm: true, hl: [2, 3] })}
<p style="font-size:19px;margin:8px 0 0">Store <b>1</b>/<b>0</b> and funnel every raw hash through <b>one mapper function</b> (raw hash → typed object).</p>`,
  '✗ Ad-hoc coercion everywhere',
  '✓ Two habits that eliminate the bug',
)}`,
  },

  {
    t: 'Choosing: Hash vs Large Hash vs JSON string',
    giua: true,
    body: `
${decisionSvg()}
${box('Keep exploring', 'Compare Hash vs JSON memory directly in <b>Lesson 5.3</b>, and see the Node.js benchmark in <b>Node.js · 12.3 — Picking the right structure is worth 95× the RAM</b>.', 'lam')}`,
  },

  {
    t: 'Practice: model a user safely with a Hash',
    giua: true,
    body: `
<ol style="font-size:21px;gap:7px">
<li>Replace a JSON read-modify-write that upgrades ${c('user:1042')}’s ${c('plan')} to ${c('"pro"')} with one atomic command.</li>
<li>A header bar needs only ${c('name')} and ${c('plan')} from a 200-field user hash. Replace ${c('HGETALL')}.</li>
<li>Write one ${c('parseUser(raw)')} helper converting ${c('logins')} to a number and ${c('is_admin')} (${c('"1"')}/${c('"0"')}) to a boolean.</li>
</ol>
${two(
  redisCli(`# 1. Atomic single-field update
#    Replaces GET + JSON.parse + SET
#    Zero read-modify-write race
HSET user:1042 plan pro

# 2. Fetch only the 2 fields needed
#    Replaces HGETALL on 200 fields
#    Only 2 fields on the wire
HMGET user:1042 name plan`, { hl: [4, 9] }),
  js(`// 3. One coercion function for the whole app
function parseUser(raw) {
  return {
    name:    raw.name ?? '',
    plan:    raw.plan ?? 'free',
    logins:  Number(raw.logins ?? 0),
    isAdmin: raw.is_admin === '1',
  };
}`, { hl: [6, 7] }),
)}
${box('Why these three fixes pass code review', `<b>1.</b> Zero lost updates &amp; 1 round trip. <b>2.</b> Pulls 2 fields instead of 200 — no O(N) stall. <b>3.</b> One shared mapper eliminates ${c('"false"')} truthiness bugs across the whole app.`, 'xanh')}`,
  },

  {
    t: 'Check yourself',
    to: true,
    giua: true,
    body: `
<ol>
<li>Two requests update ${c('plan')} and ${c('email')} on ${c('user:1042')} concurrently. Why does a JSON string lose one while a Hash keeps both?</li>
<li>Why did ${c('HGETALL')} take <b>1.226 s</b> on 500k fields vs <b>0.003 s</b> for ${c('HMGET')} — and how should you iterate a large hash?</li>
<li>You stored ${c('false')} in a hash field, yet ${c('if (cfg.enabled)')} is still true. Why, and what two habits fix it?</li>
</ol>
${box('Answers', `1) JSON rewrites the whole blob so the last writer overwrites with a stale copy; ${c('HSET')} edits fields atomically. 2) ${c('HGETALL')} is O(N), stalls the single thread and builds 1M strings; iterate with ${c('HSCAN')} (${c('NOVALUES')} on 7.4+). 3) All values return as strings and ${c('"false"')} is truthy; store ${c('1')}/${c('0')} with ${c("=== '1'")} in one shared parser.`, 'xanh')}`,
  },

  {
    t: 'Summary & key terms',
    giua: true,
    body: `
<ul style="font-size:22px">
<li><b>Per-field atomicity:</b> two writers update different fields concurrently with ${c('HSET')}, ${c('HINCRBY')} and ${c('HSETNX')} — no lost update, no ${c('WATCH')} loop needed.</li>
<li><b>${c('HMGET')} over ${c('HGETALL')}:</b> ${c('HGETALL')} is O(N) and blocks the server; reserve it for hashes bounded by design, and use ${c('HSCAN')} / ${c('HRANDFIELD')} on big ones.</li>
<li><b>Strings only:</b> booleans, numbers and unset (${c('nil')}) vs empty (${c('""')}) are your code’s job — coerce in <b>one</b> place.</li>
<li><b>Flat vs nested:</b> hashes hold flat string values; nested whole-object reads can favour JSON strings (measured in <b>Lesson 5.3</b>).</li>
</ul>
<div style="display:flex;flex-wrap:wrap;gap:8px">${kw('HSET', 'atomic multi-field write')}${kw('HMGET', 'named fields only')}${kw('HGETALL', 'O(N) — bounded only')}${kw('HINCRBY', 'in-object counter')}${kw('HSETNX', 'init if absent')}${kw('Lost update', 'JSON RMW race')}</div>
${box('Practice & docs', 'Graded lab on <b>cuongthai.com/code-lab</b> · Official docs: <b>redis.io/docs/latest/develop/data-types/hashes/</b> &amp; <b>/commands/hscan/</b>', 'lam')}`,
  },
]);
