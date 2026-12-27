/**
 * rds-07-5 — Redis · Chapter 7 · Lesson 7.5 "Distributed locks, and what they cannot promise".
 * Nguồn: ngu-canh/bai-web.html (Chapter 7 · Lesson 7.5).
 */
import {
  lamDeck, redisCli, lua, js, bang, two, cot, box, steps, cards, icards, iconSvg, layers, flow, kw, vsd, c,
} from './_rds-chung.mjs';

export const deck = {
  key: 'rds-07-5',
  code: 'RDS 7.5',
  title: 'Distributed locks, and what they cannot promise',
  sub: 'SET NX PX · Lua release · GC pauses · fencing tokens · Redlock',
};

/* SVG 0 — Everyday analogy: timed hotel keycard lease */
const hotelKeycardSvg = () => `<svg viewBox="0 0 1110 264" width="1110" height="264" font-family="Arial">
  <defs>
    <marker id="hkA" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#b85a2b"/></marker>
  </defs>
  <!-- Panel 1: 10:00 -->
  <rect x="6" y="8" width="338" height="248" rx="14" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <rect x="82" y="22" width="186" height="30" rx="15" fill="#336791"/>
  <text x="175" y="43" text-anchor="middle" font-size="17" font-weight="800" fill="#fff">10:00 · Check-in</text>
  <!-- Door + green keycard + Guest A -->
  <rect x="108" y="68" width="66" height="106" rx="5" fill="#fff" stroke="#336791" stroke-width="2.5"/>
  <circle cx="162" cy="122" r="4" fill="#2f7d4f"/>
  <rect x="184" y="96" width="54" height="34" rx="5" fill="#2f7d4f"/>
  <line x1="184" y1="108" x2="238" y2="108" stroke="#fff" stroke-width="3"/>
  <text x="211" y="124" text-anchor="middle" font-size="16" font-weight="800" fill="#fff">A</text>
  <text x="175" y="206" text-anchor="middle" font-size="20" font-weight="800" fill="#245077">Guest A gets Card A</text>
  <text x="175" y="234" text-anchor="middle" font-size="16" fill="#555">valid until 12:00 (TTL lease)</text>

  <line x1="348" y1="132" x2="380" y2="132" stroke="#b85a2b" stroke-width="3.5" marker-end="url(#hkA)"/>

  <!-- Panel 2: 12:00 -->
  <rect x="386" y="8" width="338" height="248" rx="14" fill="#fff7ef" stroke="#e08a1e" stroke-width="2.5"/>
  <rect x="444" y="22" width="222" height="30" rx="15" fill="#e08a1e"/>
  <text x="555" y="43" text-anchor="middle" font-size="17" font-weight="800" fill="#fff">12:00 · Card expires</text>
  <!-- Clock at 12:00 + sleeping icon -->
  <circle cx="468" cy="120" r="38" fill="#fff" stroke="#e08a1e" stroke-width="3"/>
  <line x1="468" y1="86" x2="468" y2="91" stroke="#e08a1e" stroke-width="2.5"/>
  <line x1="502" y1="120" x2="497" y2="120" stroke="#e08a1e" stroke-width="2.5"/>
  <line x1="468" y1="154" x2="468" y2="149" stroke="#e08a1e" stroke-width="2.5"/>
  <line x1="434" y1="120" x2="439" y2="120" stroke="#e08a1e" stroke-width="2.5"/>
  <line x1="468" y1="120" x2="468" y2="94" stroke="#c0392b" stroke-width="3.5" stroke-linecap="round"/>
  <circle cx="468" cy="120" r="4" fill="#c0392b"/>
  <text x="615" y="114" text-anchor="middle" font-size="26" font-weight="800" fill="#b85a2b">Zzz…</text>
  <text x="615" y="144" text-anchor="middle" font-size="16" fill="#666">Guest A paused</text>
  <text x="555" y="206" text-anchor="middle" font-size="20" font-weight="800" fill="#b85a2b">Card A expires silently</text>
  <text x="555" y="234" text-anchor="middle" font-size="16" fill="#555">Guest A does not notice time</text>

  <line x1="728" y1="132" x2="760" y2="132" stroke="#b85a2b" stroke-width="3.5" marker-end="url(#hkA)"/>

  <!-- Panel 3: 12:05 -->
  <rect x="766" y="8" width="338" height="248" rx="14" fill="#fdf0ee" stroke="#c0392b" stroke-width="3"/>
  <rect x="838" y="22" width="194" height="30" rx="15" fill="#c0392b"/>
  <text x="935" y="43" text-anchor="middle" font-size="17" font-weight="800" fill="#fff">12:05 · Overlap!</text>
  <!-- Room with BOTH A and B -->
  <rect x="826" y="70" width="218" height="102" rx="10" fill="#fff" stroke="#c0392b" stroke-width="2.5" stroke-dasharray="7 4"/>
  <circle cx="886" cy="112" r="24" fill="#336791"/>
  <text x="886" y="120" text-anchor="middle" font-size="22" font-weight="800" fill="#fff">A</text>
  <text x="935" y="120" text-anchor="middle" font-size="22" font-weight="800" fill="#c0392b">+</text>
  <circle cx="984" cy="112" r="24" fill="#2f7d4f"/>
  <text x="984" y="120" text-anchor="middle" font-size="22" font-weight="800" fill="#fff">B</text>
  <text x="935" y="158" text-anchor="middle" font-size="16" font-weight="800" fill="#c0392b">same room at once</text>
  <text x="935" y="206" text-anchor="middle" font-size="20" font-weight="800" fill="#a52a1d">Guest B enters with Card B</text>
  <text x="935" y="234" text-anchor="middle" font-size="16" font-weight="700" fill="#c0392b">Guest A wakes up — BOTH inside!</text>
</svg>`;

/* SVG 1 — 4-step decision funnel: do you even need a distributed lock? */
const needLock = () => `<svg viewBox="0 0 1110 388" width="1110" height="388" font-family="Arial">
  <defs>
    <marker id="arrY" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#2f7d4f"/></marker>
    <marker id="arrN" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#b85a2b"/></marker>
    <marker id="arrB" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#336791"/></marker>
  </defs>
  <!-- Row 1 -->
  <rect x="8" y="6" width="452" height="74" rx="10" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <text x="234" y="37" text-anchor="middle" font-size="20" font-weight="800" fill="#245077">1. Single atomic Redis command?</text>
  <text x="234" y="64" text-anchor="middle" font-size="16" fill="#555" font-family="Menlo,monospace">INCR · SET NX · ZADD GT · HSETNX</text>
  <line x1="462" y1="43" x2="546" y2="43" stroke="#2f7d4f" stroke-width="3" marker-end="url(#arrY)"/>
  <text x="502" y="34" text-anchor="middle" font-size="16" font-weight="800" fill="#2f7d4f">YES</text>
  <rect x="554" y="6" width="548" height="74" rx="10" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="828" y="37" text-anchor="middle" font-size="20" font-weight="800" fill="#1f6b40">Use the command — no lock needed</text>
  <text x="828" y="64" text-anchor="middle" font-size="16" fill="#555">No TTL, no token, zero lock failure modes</text>

  <line x1="234" y1="81" x2="234" y2="98" stroke="#b85a2b" stroke-width="2.5" marker-end="url(#arrN)"/>
  <text x="252" y="95" font-size="16" font-weight="800" fill="#b85a2b">NO</text>

  <!-- Row 2 -->
  <rect x="8" y="102" width="452" height="74" rx="10" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <text x="234" y="133" text-anchor="middle" font-size="20" font-weight="800" fill="#245077">2. Does all state live in Redis?</text>
  <text x="234" y="160" text-anchor="middle" font-size="16" fill="#555">read, decide &amp; write in one unit (Lesson 7.3)</text>
  <line x1="462" y1="139" x2="546" y2="139" stroke="#2f7d4f" stroke-width="3" marker-end="url(#arrY)"/>
  <text x="502" y="130" text-anchor="middle" font-size="16" font-weight="800" fill="#2f7d4f">YES</text>
  <rect x="554" y="102" width="548" height="74" rx="10" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="828" y="133" text-anchor="middle" font-size="20" font-weight="800" fill="#1f6b40">Use a Lua script — it IS the critical section</text>
  <text x="828" y="160" text-anchor="middle" font-size="16" fill="#555">Cannot be interrupted, cannot expire mid-way</text>

  <line x1="234" y1="177" x2="234" y2="194" stroke="#b85a2b" stroke-width="2.5" marker-end="url(#arrN)"/>
  <text x="252" y="191" font-size="16" font-weight="800" fill="#b85a2b">NO</text>

  <!-- Row 3 -->
  <rect x="8" y="198" width="452" height="74" rx="10" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <text x="234" y="229" text-anchor="middle" font-size="20" font-weight="800" fill="#245077">3. Resource has its own transaction?</text>
  <text x="234" y="256" text-anchor="middle" font-size="16" fill="#555">PostgreSQL row, balance, order record</text>
  <line x1="462" y1="235" x2="546" y2="235" stroke="#336791" stroke-width="3" marker-end="url(#arrB)"/>
  <text x="502" y="226" text-anchor="middle" font-size="16" font-weight="800" fill="#336791">YES</text>
  <rect x="554" y="198" width="548" height="74" rx="10" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <text x="828" y="229" text-anchor="middle" font-size="20" font-weight="800" fill="#245077">Use DB transaction / UNIQUE constraint</text>
  <text x="828" y="256" text-anchor="middle" font-size="16" fill="#555">SELECT … FOR UPDATE beats a Redis lock</text>

  <line x1="234" y1="273" x2="234" y2="290" stroke="#b85a2b" stroke-width="2.5" marker-end="url(#arrN)"/>
  <text x="252" y="287" font-size="16" font-weight="800" fill="#b85a2b">NO</text>

  <!-- Row 4 -->
  <rect x="8" y="294" width="452" height="86" rx="10" fill="#fff7ef" stroke="#e08a1e" stroke-width="3"/>
  <text x="234" y="330" text-anchor="middle" font-size="21" font-weight="800" fill="#b85a2b">4. Efficiency or correctness?</text>
  <text x="234" y="358" text-anchor="middle" font-size="16" fill="#555">the question that decides everything</text>
  <line x1="462" y1="337" x2="546" y2="337" stroke="#b85a2b" stroke-width="3" marker-end="url(#arrN)"/>
  <rect x="554" y="294" width="264" height="86" rx="10" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="686" y="324" text-anchor="middle" font-size="19" font-weight="800" fill="#1f6b40">Efficiency</text>
  <text x="686" y="349" text-anchor="middle" font-size="16" fill="#333">Redis lock is ideal</text>
  <text x="686" y="370" text-anchor="middle" font-size="16" fill="#666">(avoid dup email)</text>
  <rect x="834" y="294" width="268" height="86" rx="10" fill="#fdf0ee" stroke="#c0392b" stroke-width="2.5"/>
  <text x="968" y="324" text-anchor="middle" font-size="19" font-weight="800" fill="#a52a1d">Correctness</text>
  <text x="968" y="349" text-anchor="middle" font-size="16" fill="#333">Redis lock NOT enough</text>
  <text x="968" y="370" text-anchor="middle" font-size="16" fill="#666">(fencing / idempotency)</text>
</svg>`;

/* SVG 2 — Bare DEL bug timeline (300 ms lock, 400 ms job) */
const bareDelTimeline = () => `<svg viewBox="0 0 1110 205" width="1110" height="205" font-family="Arial">
  <defs>
    <marker id="arrRed" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#c0392b"/></marker>
  </defs>
  <!-- Time ruler -->
  <line x1="160" y1="30" x2="1102" y2="30" stroke="#bfbfbf" stroke-width="2.5"/>
  <text x="165" y="20" text-anchor="middle" font-size="16" font-weight="700" fill="#666">0 ms</text>
  <text x="610" y="20" text-anchor="middle" font-size="16" font-weight="800" fill="#c0392b">300 ms (TTL expires)</text>
  <text x="850" y="20" text-anchor="middle" font-size="16" font-weight="800" fill="#c0392b">400 ms</text>
  <line x1="610" y1="30" x2="610" y2="195" stroke="#c0392b" stroke-width="2" stroke-dasharray="6 5"/>

  <!-- Worker 1 -->
  <text x="12" y="84" font-size="20" font-weight="800" fill="#336791">Worker 1</text>
  <rect x="165" y="56" width="445" height="42" rx="8" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <text x="387" y="83" text-anchor="middle" font-size="18" font-weight="700" fill="#245077">holds lock (TTL 300 ms)</text>
  <rect x="610" y="56" width="240" height="42" rx="8" fill="#fff7ef" stroke="#e08a1e" stroke-width="2.5" stroke-dasharray="7 4"/>
  <text x="730" y="83" text-anchor="middle" font-size="17" font-weight="700" fill="#b85a2b">still working (400 ms)</text>

  <!-- Bare DEL arrow -->
  <line x1="850" y1="98" x2="850" y2="128" stroke="#c0392b" stroke-width="3.5" marker-end="url(#arrRed)"/>
  <text x="866" y="83" font-size="18" font-weight="800" fill="#c0392b">finally: bare DEL!</text>

  <!-- Worker 2 -->
  <text x="12" y="160" font-size="20" font-weight="800" fill="#1f6b40">Worker 2</text>
  <rect x="630" y="132" width="220" height="42" rx="8" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="740" y="159" text-anchor="middle" font-size="18" font-weight="700" fill="#1f6b40">acquires lock</text>
  <rect x="850" y="132" width="252" height="42" rx="8" fill="#fdf0ee" stroke="#c0392b" stroke-width="2.5"/>
  <text x="976" y="159" text-anchor="middle" font-size="16" font-weight="800" fill="#a52a1d">LOCK DELETED! W3 enters</text>
</svg>`;

/* SVG 3 — The problem TTL cannot solve (t=0 to t=14 GC pause) */
const gcPauseTimeline = () => `<svg viewBox="0 0 1110 362" width="1110" height="362" font-family="Arial">
  <!-- Time ruler -->
  <line x1="165" y1="36" x2="1088" y2="36" stroke="#bfbfbf" stroke-width="3"/>
  <g font-size="16" font-weight="700" fill="#555" text-anchor="middle">
    <text x="165" y="22">t=0</text><circle cx="165" cy="36" r="5" fill="#336791"/>
    <text x="295" y="22">t=2</text><circle cx="295" cy="36" r="5" fill="#c0392b"/>
    <text x="675" y="22" fill="#c0392b">t=10 (TTL)</text><circle cx="675" cy="36" r="5" fill="#c0392b"/>
    <text x="755" y="22" fill="#1f6b40">t=11</text><circle cx="755" cy="36" r="5" fill="#2f7d4f"/>
    <text x="905" y="22" fill="#c0392b">t=14</text><circle cx="905" cy="36" r="5" fill="#c0392b"/>
  </g>
  <!-- Vertical guides -->
  <line x1="675" y1="42" x2="675" y2="232" stroke="#c0392b" stroke-width="2" stroke-dasharray="6 5"/>
  <line x1="905" y1="42" x2="905" y2="326" stroke="#c0392b" stroke-width="2" stroke-dasharray="6 5"/>

  <!-- Worker A -->
  <text x="12" y="106" font-size="21" font-weight="800" fill="#336791">Worker A</text>
  <rect x="165" y="64" width="130" height="68" rx="8" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <text x="230" y="93" text-anchor="middle" font-size="16" font-weight="800" fill="#245077">SET NX PX</text>
  <text x="230" y="117" text-anchor="middle" font-size="16" fill="#555">starts work</text>

  <rect x="295" y="64" width="610" height="68" rx="8" fill="#fdf0ee" stroke="#c0392b" stroke-width="3" stroke-dasharray="10 5"/>
  <text x="600" y="94" text-anchor="middle" font-size="20" font-weight="800" fill="#c0392b">STOP-THE-WORLD GC PAUSE (12 SECONDS)</text>
  <text x="600" y="120" text-anchor="middle" font-size="16" fill="#7a2018">frozen — does not notice time passing</text>

  <rect x="905" y="64" width="185" height="68" rx="8" fill="#c0392b"/>
  <text x="997" y="93" text-anchor="middle" font-size="18" font-weight="800" fill="#fff">resumes work!</text>
  <text x="997" y="118" text-anchor="middle" font-size="16" fill="#fde2e0">thinks it holds lock</text>

  <!-- Redis key lane -->
  <text x="12" y="196" font-size="21" font-weight="800" fill="#b85a2b">Redis key</text>
  <text x="12" y="218" font-size="16" fill="#777" font-family="Menlo,monospace">lock:x</text>
  <rect x="165" y="164" width="510" height="54" rx="8" fill="#fff7ef" stroke="#e08a1e" stroke-width="2.5"/>
  <text x="420" y="197" text-anchor="middle" font-size="18" font-weight="700" fill="#9a4a12" font-family="Menlo,monospace">tokA  (PX 10000 · expires at t=10)</text>
  <rect x="678" y="164" width="74" height="54" rx="8" fill="#f7f7f7" stroke="#bbb" stroke-width="2" stroke-dasharray="5 4"/>
  <text x="715" y="197" text-anchor="middle" font-size="16" fill="#777">free</text>
  <rect x="755" y="164" width="335" height="54" rx="8" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="922" y="197" text-anchor="middle" font-size="18" font-weight="700" fill="#1f6b40" font-family="Menlo,monospace">tokB  (PX 10000)</text>

  <!-- Worker B -->
  <text x="12" y="294" font-size="21" font-weight="800" fill="#1f6b40">Worker B</text>
  <rect x="755" y="254" width="150" height="68" rx="8" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="830" y="283" text-anchor="middle" font-size="16" font-weight="800" fill="#1f6b40">SET NX PX → OK</text>
  <text x="830" y="307" text-anchor="middle" font-size="16" fill="#555">starts work</text>

  <rect x="905" y="254" width="185" height="68" rx="8" fill="#c0392b"/>
  <text x="997" y="283" text-anchor="middle" font-size="18" font-weight="800" fill="#fff">still working!</text>
  <text x="997" y="308" text-anchor="middle" font-size="16" fill="#fde2e0">also in section</text>

  <!-- Overlap banner -->
  <rect x="520" y="330" width="570" height="30" rx="6" fill="#fdf0ee" stroke="#c0392b" stroke-width="2"/>
  <text x="805" y="351" text-anchor="middle" font-size="17" font-weight="800" fill="#c0392b">t=14: BOTH A AND B ARE IN THE CRITICAL SECTION</text>
</svg>`;

/* SVG 4 — Fencing tokens diagram: monotonic INCR + DB rejects stale write */
const fencingDiagram = () => `<svg viewBox="0 0 1110 356" width="1110" height="356" font-family="Arial">
  <defs>
    <marker id="fG" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#2f7d4f"/></marker>
    <marker id="fR" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#c0392b"/></marker>
    <marker id="fB" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#336791"/></marker>
  </defs>
  <!-- Redis box -->
  <rect x="8" y="48" width="246" height="256" rx="14" fill="#fff7ef" stroke="#e08a1e" stroke-width="3"/>
  <text x="131" y="88" text-anchor="middle" font-size="22" font-weight="800" fill="#b85a2b">Redis</text>
  <text x="131" y="114" text-anchor="middle" font-size="16" fill="#555">lock + monotonic counter</text>
  <rect x="24" y="136" width="214" height="44" rx="8" fill="#fff" stroke="#e08a1e" stroke-width="2"/>
  <text x="131" y="164" text-anchor="middle" font-size="16" font-weight="700" fill="#7a3d12" font-family="Menlo,monospace">INCR lock:x:fence</text>
  <text x="131" y="216" text-anchor="middle" font-size="18" font-weight="700" fill="#336791">1st acquire → 41</text>
  <text x="131" y="248" text-anchor="middle" font-size="18" font-weight="700" fill="#1f6b40">2nd acquire → 42</text>
  <text x="131" y="284" text-anchor="middle" font-size="16" fill="#666">strictly increasing order</text>

  <!-- Worker A -->
  <rect x="336" y="16" width="316" height="136" rx="12" fill="#fdf0ee" stroke="#c0392b" stroke-width="2.5"/>
  <text x="494" y="48" text-anchor="middle" font-size="21" font-weight="800" fill="#a52a1d">Worker A (paused)</text>
  <text x="494" y="78" text-anchor="middle" font-size="18" font-weight="700" fill="#333" font-family="Menlo,monospace">fence = 41</text>
  <text x="494" y="106" text-anchor="middle" font-size="16" fill="#555">GC pause 12s, wakes up late</text>
  <text x="494" y="132" text-anchor="middle" font-size="16" font-weight="700" fill="#c0392b">writes 2nd with stale 41</text>

  <!-- Worker B -->
  <rect x="336" y="200" width="316" height="136" rx="12" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="494" y="232" text-anchor="middle" font-size="21" font-weight="800" fill="#1f6b40">Worker B (newer)</text>
  <text x="494" y="262" text-anchor="middle" font-size="18" font-weight="700" fill="#333" font-family="Menlo,monospace">fence = 42</text>
  <text x="494" y="290" text-anchor="middle" font-size="16" fill="#555">acquires after A’s TTL expires</text>
  <text x="494" y="316" text-anchor="middle" font-size="16" font-weight="700" fill="#1f6b40">writes 1st with newer 42</text>

  <!-- Arrows Redis -> Workers -->
  <path d="M254,132 L332,86" stroke="#336791" stroke-width="3" marker-end="url(#fB)"/>
  <path d="M254,224 L332,266" stroke="#2f7d4f" stroke-width="3" marker-end="url(#fG)"/>

  <!-- Protected DB -->
  <rect x="756" y="24" width="346" height="308" rx="14" fill="#eef4fa" stroke="#336791" stroke-width="3"/>
  <text x="929" y="60" text-anchor="middle" font-size="22" font-weight="800" fill="#245077">Protected Database</text>
  <text x="929" y="88" text-anchor="middle" font-size="17" font-weight="700" fill="#333" font-family="Menlo,monospace">WHERE fence &lt; ${'${fence}'}</text>

  <rect x="774" y="108" width="310" height="60" rx="8" fill="#fff" stroke="#336791" stroke-width="2"/>
  <text x="929" y="134" text-anchor="middle" font-size="16" fill="#666">stored row state</text>
  <text x="929" y="158" text-anchor="middle" font-size="18" font-weight="800" fill="#245077" font-family="Menlo,monospace">sku='X' · fence = 42</text>

  <rect x="774" y="186" width="310" height="58" rx="8" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2"/>
  <text x="929" y="211" text-anchor="middle" font-size="17" font-weight="800" fill="#1f6b40">✓ B (fence=42): 1 row updated</text>
  <text x="929" y="234" text-anchor="middle" font-size="16" fill="#555">row fence advances to 42</text>

  <rect x="774" y="258" width="310" height="58" rx="8" fill="#fdf0ee" stroke="#c0392b" stroke-width="2"/>
  <text x="929" y="283" text-anchor="middle" font-size="17" font-weight="800" fill="#c0392b">✗ A (fence=41): 0 rows matched</text>
  <text x="929" y="306" text-anchor="middle" font-size="16" fill="#7a2018">42 &lt; 41 is false → REJECTED</text>

  <!-- Arrows Workers -> DB -->
  <line x1="654" y1="84" x2="750" y2="278" stroke="#c0392b" stroke-width="3" stroke-dasharray="8 5" marker-end="url(#fR)"/>
  <text x="698" y="128" text-anchor="middle" font-size="16" font-weight="800" fill="#c0392b">2nd</text>
  <line x1="654" y1="266" x2="750" y2="215" stroke="#2f7d4f" stroke-width="3.5" marker-end="url(#fG)"/>
  <text x="698" y="272" text-anchor="middle" font-size="16" font-weight="800" fill="#1f6b40">1st</text>
</svg>`;

/* SVG 5 — Redlock: 5 independent Redis masters, majority 3 of 5 + elapsed < TTL */
const redlockSvg = () => `<svg viewBox="0 0 1110 272" width="1110" height="272" font-family="Arial">
  <defs>
    <marker id="rlG" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#2f7d4f"/></marker>
    <marker id="rlX" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#999"/></marker>
  </defs>
  <!-- Client -->
  <rect x="8" y="68" width="224" height="136" rx="14" fill="#eef4fa" stroke="#336791" stroke-width="3"/>
  <text x="120" y="114" text-anchor="middle" font-size="22" font-weight="800" fill="#245077">Redlock Client</text>
  <text x="120" y="146" text-anchor="middle" font-size="16" fill="#555">sends same SET NX PX</text>
  <text x="120" y="172" text-anchor="middle" font-size="16" fill="#555">measures elapsed time</text>

  <!-- Lines client -> 5 masters -->
  <line x1="234" y1="112" x2="342" y2="29" stroke="#2f7d4f" stroke-width="2.5" marker-end="url(#rlG)"/>
  <line x1="234" y1="124" x2="342" y2="83" stroke="#2f7d4f" stroke-width="2.5" marker-end="url(#rlG)"/>
  <line x1="234" y1="136" x2="342" y2="137" stroke="#2f7d4f" stroke-width="2.5" marker-end="url(#rlG)"/>
  <line x1="234" y1="148" x2="342" y2="191" stroke="#999" stroke-width="2" stroke-dasharray="6 4" marker-end="url(#rlX)"/>
  <line x1="234" y1="160" x2="342" y2="245" stroke="#999" stroke-width="2" stroke-dasharray="6 4" marker-end="url(#rlX)"/>

  <!-- 5 independent masters -->
  <g font-size="17" font-weight="700">
    <rect x="348" y="8" width="290" height="42" rx="8" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
    <text x="493" y="35" text-anchor="middle" fill="#1f6b40">Master 1 (:6379)  ✓ OK</text>
    <rect x="348" y="62" width="290" height="42" rx="8" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
    <text x="493" y="89" text-anchor="middle" fill="#1f6b40">Master 2 (:6380)  ✓ OK</text>
    <rect x="348" y="116" width="290" height="42" rx="8" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
    <text x="493" y="143" text-anchor="middle" fill="#1f6b40">Master 3 (:6381)  ✓ OK</text>
    <rect x="348" y="170" width="290" height="42" rx="8" fill="#f5f5f5" stroke="#aaa" stroke-width="2" stroke-dasharray="6 4"/>
    <text x="493" y="197" text-anchor="middle" fill="#777">Master 4 (:6382)  ✗ down</text>
    <rect x="348" y="224" width="290" height="42" rx="8" fill="#f5f5f5" stroke="#aaa" stroke-width="2" stroke-dasharray="6 4"/>
    <text x="493" y="251" text-anchor="middle" fill="#777">Master 5 (:6383)  ✗ timeout</text>
  </g>

  <!-- Verdict box -->
  <line x1="642" y1="83" x2="704" y2="112" stroke="#2f7d4f" stroke-width="3" marker-end="url(#rlG)"/>
  <rect x="710" y="24" width="392" height="224" rx="14" fill="#fff7ef" stroke="#e08a1e" stroke-width="3"/>
  <text x="906" y="62" text-anchor="middle" font-size="22" font-weight="800" fill="#b85a2b">Success Criteria (N = 5)</text>
  <text x="906" y="98" text-anchor="middle" font-size="18" font-weight="700" fill="#1f6b40">✓ Majority granted (3 of 5)</text>
  <text x="906" y="128" text-anchor="middle" font-size="18" font-weight="700" fill="#1f6b40">✓ Elapsed time &lt; TTL</text>
  <line x1="740" y1="150" x2="1072" y2="150" stroke="#e3c9ae" stroke-width="2"/>
  <text x="906" y="182" text-anchor="middle" font-size="18" font-weight="800" fill="#c0392b">5 INDEPENDENT masters</text>
  <text x="906" y="210" text-anchor="middle" font-size="16" fill="#555">Primary + replicas defeats the point</text>
  <text x="906" y="234" text-anchor="middle" font-size="16" fill="#555">Still a timed lease, not mutual exclusion</text>
</svg>`;

/* Clean thin-line SVG icons for icards */
const icLock = iconSvg('<rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/>', '#336791');
const icClock = iconSvg('<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>', '#e08a1e');
const icGauge = iconSvg('<path d="M4 16a8 8 0 1 1 16 0"/><path d="M12 16l4-5"/><circle cx="12" cy="16" r="1.5"/>', '#2f7d4f');
const icRetry = iconSvg('<path d="M3 12a9 9 0 0 1 15-6.7L21 8"/><path d="M21 3v5h-5"/><path d="M21 12a9 9 0 0 1-15 6.7L3 16"/><path d="M3 21v-5h5"/>', '#b85a2b');
const icPause = iconSvg('<circle cx="12" cy="12" r="9"/><line x1="10" y1="8" x2="10" y2="16"/><line x1="14" y1="8" x2="14" y2="16"/>', '#c0392b');
const icServer = iconSvg('<rect x="3" y="4" width="18" height="6" rx="2"/><rect x="3" y="14" width="18" height="6" rx="2"/><circle cx="7" cy="7" r="1"/><circle cx="7" cy="17" r="1"/>', '#336791');
const icCpu = iconSvg('<rect x="6" y="6" width="12" height="12" rx="2"/><path d="M9 2v4M15 2v4M9 18v4M15 18v4M2 9h4M2 15h4M18 9h4M18 15h4"/>', '#e08a1e');
const icDisk = iconSvg('<ellipse cx="12" cy="6" rx="8" ry="3"/><path d="M4 6v12c0 1.7 3.6 3 8 3s8-1.3 8-3V6"/><path d="M4 12c0 1.7 3.6 3 8 3s8-1.3 8-3"/>', '#b85a2b');
const icShield = iconSvg('<path d="M12 3l7 3v6c0 4.5-3 7.5-7 9-4-1.5-7-4.5-7-9V6l7-3z"/><path d="M9 12l2 2 4-4"/>', '#2f7d4f');
const icKey = iconSvg('<circle cx="8" cy="12" r="4"/><path d="M12 12h9M17 12v3M20 12v2"/>', '#336791');
const icFilter = iconSvg('<path d="M4 5h16l-6 7v6l-4 2v-8L4 5z"/>', '#e08a1e');
const icSet = iconSvg('<circle cx="9" cy="12" r="5"/><circle cx="15" cy="12" r="5"/>', '#b85a2b');

export const slides = lamDeck({ chuong: 'Chapter 7 — Atomicity', bai: '7.5' }, [
  /* 1 — Cover */
  {
    cover: true,
    t: 'Distributed locks,<br>and what they<br>cannot promise',
    sub: 'SET NX PX · Lua release · GC pauses · fencing tokens · Redlock',
  },

  /* 2 — Learning goals */
  {
    t: 'What you will get from this lesson',
    body: steps([
      '<b>Do you need a lock?</b> Check atomic commands, Lua scripts, and DB transactions first',
      '<b>Single-instance lock</b>: acquire with ' + c('SET key token NX PX ttl') + ' and release with Lua compare-and-delete',
      '<b>The unfixable TTL flaw</b>: why a paused process breaks mutual exclusion — and the 2016 debate',
      '<b>Real correctness</b>: monotonic <b>fencing tokens</b>, failure-aware watchdogs, and idempotency',
      '<b>Redlock honestly</b>: what 5 masters fix, what they do not, and when to skip it',
    ]) + flow([
      { t: '1. Need a lock?', s: 'Cmd · Lua · DB first', mau: '#336791' },
      { t: '2. Write it right', s: 'SET NX PX + Lua', mau: '#e08a1e' },
      { t: '3. Lease limits', s: 'GC pause & Redlock', mau: '#c0392b' },
      { t: '4. True safety', s: 'Fencing & idempotency', mau: '#2f7d4f' },
    ], { h: 106, fs: 21 }) + box('The core paradox', 'A Redis lock is <b>genuinely useful</b> and <b>genuinely cannot guarantee mutual exclusion</b>. Both are true at once — the gap between them is where production bugs live.', 'lam'),
  },

  /* 3 — Everyday example first */
  {
    t: 'Everyday example first: a timed hotel keycard',
    body: hotelKeycardSvg() +
      `<p style="margin:0;font-size:22px">A Redis lock is not a steel padlock — it is a ${kw('Lease', 'timed permission')}, like a hotel keycard set to expire at checkout.</p>` +
      two(
        box('Efficiency — works great', 'Normally only one guest occupies the room at a time — great for avoiding wasted duplicate work.', 'xanh'),
        box('Correctness — cannot promise it', 'If Guest A falls asleep past checkout, the card expires silently and Guest B enters — <b>both are now inside</b>.', 'do2'),
      ),
  },

  /* 4 — First: do you need one? */
  {
    t: 'First: do you even need a distributed lock?',
    body: needLock() + box('Before writing any lock', 'Half the locks people write protect something <b>Redis</b> (' + c('SET NX') + ', ' + c('ZADD GT') + ', Lua) or <b>PostgreSQL</b> (' + c('FOR UPDATE') + ', ' + c('UNIQUE') + ') already protects with fewer failure modes.', 'lam'),
  },

  /* 5 — Efficiency vs correctness */
  {
    t: 'Efficiency vs correctness: the deciding question',
    giua: true,
    body: bang(
      ['Criterion', 'Efficiency lock', 'Correctness guard'],
      [
        ['Example', '“Only one worker should send this email”', '“Only one worker may decrement this balance”'],
        ['Cost of a duplicate', 'Annoying, extra CPU/email — <b>survivable</b>', 'Financial incident, corrupted data — <b>unacceptable</b>'],
        ['Redis SET NX PX', '<span class="xanh">✓ Ideal fit</span> — fast, simple, prevents wasted work', '<span class="do">✗ Not sufficient</span> — a timed lease can overlap'],
        ['What to use', 'Single-instance Redis lock + Lua release', 'Fencing tokens, DB transactions, UNIQUE, idempotency'],
      ],
      { crit: true, co: 21 },
    ) + box('If you take one rule from Chapter 7', '<span style="font-size:24px"><b>Locks for efficiency — idempotency and constraints for correctness.</b></span>', 'xanh'),
  },

  /* 6 — The single-instance lock, written correctly */
  {
    t: 'The single-instance lock, written correctly',
    body: js(`async function withLock(name, ttlMs, fn) {
  const key   = \`lock:\${name}\`;
  const token = crypto.randomUUID();
  // Acquire: NX so only one wins, PX so a dead holder cannot block forever
  const got = await redis.set(key, token, { NX: true, PX: ttlMs });
  if (!got) return { acquired: false };
  try {
    return { acquired: true, value: await fn() };
  } finally {
    // Release: only if the token still matches — never a bare DEL
    await redis.eval(RELEASE, { keys: [key], arguments: [token] });
  }
}`, { hl: [3, 5, 11] }) + flow([
      { t: '1. Acquire', s: 'SET key token NX PX ttl', mau: '#336791' },
      { t: '2. Critical work', s: 'try { await fn() }', mau: '#e08a1e' },
      { t: '3. Safe release', s: 'Lua: GET == token → DEL', mau: '#2f7d4f' },
    ], { h: 118, fs: 21 }),
  },

  /* 7 — Why each piece of withLock is mandatory */
  {
    t: 'Why each piece of the recipe is mandatory',
    body: icards([
      [icLock, c('NX') + ' gives mutual exclusion', 'Only one caller gets <b>OK</b>. Redis is single-threaded, so there is no race at the acquire step itself.'],
      [icClock, c('PX') + ' prevents deadlock', 'If the holder crashes, the key expires so others proceed. Mandatory — and the root of every lease flaw ahead.'],
      [icGauge, 'TTL &gt; p99 work time', 'Measure the work’s <b>p99</b>, not its average. A TTL shorter than the tail expires under its holder → heisenbugs.'],
      [icRetry, 'Decide failed-acquire policy', 'Return immediately, retry with backoff, or block? Unbounded retry on a hot lock = <b>livelock</b> (Lesson 7.2).'],
    ], 2, { fs: 19 }) + box('And why the random UUID token?', 'Because a bare ' + c('DEL') + ' in ' + c('finally') + ' does not check ownership — if your job overruns the TTL, you delete <b>the next worker’s lock</b>. Next slide!', 'do2'),
  },

  /* 8 — Trap: bare DEL vs Lua compare-and-delete */
  {
    t: 'Trap: bare DEL deletes someone else’s lock',
    body: bareDelTimeline() + vsd(
      js(`// Overruns 300 ms TTL → deletes W2's lock!
await redis.del(key);`, { sm: true }) + `<p style="font-size:18px;margin:8px 0 0">300 ms lock, 400 ms job: Worker 1’s bare ${c('DEL')} destroys Worker 2’s active lock.</p>`,
      lua(`if redis.call('GET', KEYS[1]) == ARGV[1] then
  return redis.call('DEL', KEYS[1])
end
return 0`, { sm: true }) + `<p style="font-size:18px;margin:8px 0 0">Atomic compare-and-delete (Lua, 7.3): returns <b>0</b> if your token is gone.</p>`,
      '✗ Wrong: bare DEL',
      '✓ Right: random token + Lua RELEASE',
    ),
  },

  /* 9 — The problem TTL cannot solve */
  {
    t: 'The problem TTL cannot solve: a paused process',
    body: gcPauseTimeline() + box('No Redis configuration fixes this — and it is not a Redis bug', 'A lock with a timeout assumes the holder notices time passing. Worker A wakes up at <b>t=14</b> believing it still holds a lock that expired at <b>t=10</b> — 4 seconds ago.', 'do2'),
  },

  /* 10 — Why processes pause + 2016 Kleppmann vs antirez */
  {
    t: 'Why processes pause — and the 2016 debate',
    body: icards([
      [icPause, 'Stop-the-world GC pause', 'JVM, Go, or Node garbage collection can freeze every application thread for seconds without warning.'],
      [icServer, 'Hypervisor VM suspend', 'Cloud host live-migration or noisy-neighbour scheduling can pause an entire virtual machine mid-request.'],
      [icCpu, 'Container CPU throttling', 'A container hitting its cgroup CPU quota is throttled to zero CPU until the next scheduler period.'],
      [icDisk, 'Swapping to disk', 'Memory pressure pushes pages to disk; a single page fault stalls the process long past a short TTL.'],
    ], 2, { fs: 19 }) + box('2016 debate: Martin Kleppmann vs antirez', 'In 2016, Martin Kleppmann (<i>“How to do distributed locking”</i>) showed every timeout-based lock shares this flaw. Redis creator antirez replied defending practical leases. The real divide is <b>what engineers think they are buying</b> vs <b>what a timed lease can deliver</b>.', 'lam'),
  },

  /* 11 — Fencing tokens: the actual fix */
  {
    t: 'Fencing tokens: the actual fix',
    body: fencingDiagram() + box('Where the correctness guarantee actually lives', 'Not inside Redis — inside the <b>protected resource</b>. Even though both Worker A and Worker B believe they hold the lock, the database rejects A’s stale write (' + c('fence=41') + ').', 'xanh'),
  },

  /* 12 — Fencing tokens in code & the real catch */
  {
    t: 'Fencing tokens in code — and the catch',
    body: js(`// Every acquire gets a monotonically increasing number
const fence = await redis.incr('lock:x:fence');
const got   = await redis.set('lock:x', token, { NX: true, PX: 10000 });

// …and the PROTECTED RESOURCE rejects anything stale
await db.$executeRaw\`
  UPDATE inventory SET qty = qty - 1, fence = \${fence}
  WHERE sku = \${sku} AND fence < \${fence}\`;`, { hl: [2, 8] }) + cards([
      ['1. Strictly monotonic', 'An ' + c('INCR') + ' beside the lock gives every acquire a strictly larger number — a paused process cannot fake a newer order.'],
      ['2. The resource must check it', '<b>The catch:</b> SQL DBs do ' + c('WHERE fence < ?') + '. A file system, payment API, or webhook usually cannot — no lock saves you there.'],
      ['3. Lock becomes optional', 'Once the resource rejects stale writes, correctness no longer depends on the lock — it returns to pure efficiency.'],
    ], 3),
  },

  /* 13 — Extending a lock you still need (Watchdog) */
  {
    t: 'Extending a lock you still need: the watchdog',
    body: js(`const EXTEND = \`
  if redis.call('GET', KEYS[1]) == ARGV[1] then
    return redis.call('PEXPIRE', KEYS[1], ARGV[2])
  end
  return 0\`;

// Renew every TTL/3 while the work is still running…
const timer = setInterval(async () => {
  const ok = await redis.eval(EXTEND, { keys: [key], arguments: [token, '10000'] });
  if (ok === 0) abortWork('lock lost');   // ← the important half
}, 3000);`, { sm: true, hl: [10] }) + vsd(
      `<p style="font-size:19px;margin:0"><b>Renews blindly, ignores return value</b></p><p style="font-size:18px;margin:6px 0 0">Worse than no watchdog: makes the holder more confident while no more correct after a pause.</p>`,
      `<p style="font-size:19px;margin:0"><b>Renew every TTL/3 + abort on 0</b></p><p style="font-size:18px;margin:6px 0 0">Short TTL detects crashes fast, long jobs finish — and ${c('ok === 0')} tells you someone else owns it now.</p>`,
      '✗ Wrong watchdog',
      '✓ Failure-aware watchdog',
    ),
  },

  /* 14 — Redlock, honestly (architecture) */
  {
    t: 'Redlock: multi-master locking, honestly',
    body: redlockSvg() + two(
      redisCli(`# Acquire same lock on N=5 independent masters
# Success = majority (3 of 5) AND elapsed < TTL
redis-cli -p 6379 SET lock:x tok NX PX 10000
redis-cli -p 6380 SET lock:x tok NX PX 10000
redis-cli -p 6381 SET lock:x tok NX PX 10000`, { sm: true }),
      box('What Redlock genuinely fixes', 'A single-instance lock disappears if that master restarts or fails over before async replication finishes. A majority across <b>independent masters</b> closes that specific hole.', 'lam'),
      'r64',
    ),
  },

  /* 15 — Redlock: honest verdict */
  {
    t: 'Redlock: what it fixes, what it does not',
    body: bang(
      ['Question', 'Honest answer'],
      [
        ['Fixes failover loss?', '<span class="xanh">Yes</span> — one restarting master cannot drop a majority lock alone.'],
        ['Fixes GC pauses / clock jumps?', '<span class="do">No</span> — Redlock still grants a wall-clock lease; every timing bug survives.'],
        ['Infrastructure cost', '<b>5 independent masters</b> (not primary + replicas) + elapsed-time &amp; drift logic.'],
        ['If duplicates are survivable', 'One Redis master with ' + c('SET NX PX') + ' is enough — Redlock is over-engineering.'],
        ['If duplicates are NOT survivable', 'Redlock is <b>not enough either</b> — use fencing, etcd/ZooKeeper, or your DB.'],
      ],
      { crit: true, co: 20 },
    ) + box('Do not write Redlock yourself', 'Clock drift allowance, elapsed-time checks, and unlocking every node on partial failure are subtle. If you ever need it, use a maintained library (' + c('node-redlock') + ', <b>Redisson</b>).', 'do2'),
  },

  /* 16 — Pitfall: using a lock where idempotency was the answer */
  {
    t: 'Pitfall: using a lock where idempotency belongs',
    body: icards([
      [icShield, 'Unique constraint', 'Put ' + c('UNIQUE(order_id)') + ' in the database — the second insert fails cleanly without any lock.'],
      [icKey, 'Payment idempotency key', 'Send an idempotency key on the payment API call so the provider deduplicates retries.'],
      [icFilter, 'Conditional UPDATE', 'Use ' + c("WHERE status = 'pending'") + ' — a duplicate worker matches 0 rows and changes nothing.'],
      [icSet, c('SADD') + ' return value', 'Use Redis ' + c('SADD') + ' as a “have I done this?” check (Lesson 4.2): ' + c('1') + ' runs once, ' + c('0') + ' skips.'],
    ], 2, { fs: 19 }) + flow([
      { t: '1. Pause expires TTL', s: 'Timeout lock cannot stop overlap', mau: '#c0392b' },
      { t: '2. Duplicate work runs', s: 'Second worker sends same write', mau: '#e08a1e' },
      { t: '3. State deduplicates', s: 'UNIQUE / key / SADD → safe no-op', mau: '#2f7d4f' },
    ], { h: 104, fs: 21 }) + box('Why idempotency beats timeout locks', 'Pause bugs are rare enough to pass every test and still hit production. Make the operation <b>safe to run twice</b> — then correctness never depends on a process noticing time pass.', 'xanh'),
  },

  /* 17 — Putting it together: concurrency ladder */
  {
    t: 'Choosing the right tool: the concurrency ladder',
    body: layers([
      { t: '1. Atomic command', s: 'INCR · SET NX · ZADD GT', mau: '#2f7d4f', ben: 'Simplest — zero lock failure modes' },
      { t: '2. Lua script', s: 'all state inside Redis', mau: '#2f7d4f', ben: 'Atomic critical section — never expires' },
      { t: '3. Redis lock', s: 'SET NX PX + Lua release', mau: '#e08a1e', ben: 'Efficiency only — avoids duplicate work' },
      { t: '4. Fencing / DB / etcd', s: 'WHERE fence &lt; ? · UNIQUE', mau: '#336791', ben: 'True correctness — safe across pauses' },
    ], { bh: 66, gap: 26, fs: 20, mui: ['multi-step Redis logic?', 'external side-effect?', 'strict correctness required?'] }) + box('Three things to remember', '1) Check atomic command / Lua / DB first · 2) Acquire with ' + c('SET NX PX') + ', release with Lua · 3) Lease ≠ mutual exclusion.', 'lam'),
  },

  /* 18 — Mini-exercise: spot the bugs */
  {
    t: 'Mini-exercise: spot the bugs in this lock',
    giua: true,
    body: two(
      cot(
        js(`async function badLock(key, fn) {
  const ok = await redis.set(
    key, '1', { NX: true }
  );
  if (!ok) return;
  try {
    await fn();
  } finally {
    await redis.del(key);
  }
}`, { sm: true, hl: [2, 3, 9] }),
        box('Your task', '1) Find the <b>2 critical bugs</b> in ' + c('badLock') + '.<br>2) How would you safely guard a <b>balance deduction</b> instead?', 'lam'),
      ),
      cot(
        box('Bug 1 — Missing PX (no TTL)', 'If the process crashes inside ' + c('fn()') + ', ' + c('key') + ' lives forever → permanent deadlock.', 'do2'),
        box('Bug 2 — Fixed value &amp; bare DEL', 'No random UUID token and no Lua check: an overrun job deletes the next worker’s lock.', 'do2'),
        box('Safe balance deduction', 'Correctness task → use a DB transaction / ' + c('UNIQUE(order_id)') + ' / ' + c('WHERE fence < ?') + ', not a Redis lock alone.', 'xanh'),
      ),
    ),
  },

  /* 19 — Check yourself */
  {
    t: 'Check yourself',
    to: true,
    giua: true,
    body: `<ol>
<li>Why must lock release use a random token + Lua script instead of a bare ${c('DEL')}?</li>
<li>Worker A holds a 10 s lock, hits a 12 s GC pause, and wakes up. Does Redlock stop A and B from overlapping?</li>
<li>Sending a welcome email vs deducting a wallet balance: which fits a Redis lock, and how do you guard the other?</li>
</ol>
${box('Answers', '1) If your job overruns the TTL, a bare ' + c('DEL') + ' deletes another worker’s lock; Lua compare-and-delete only removes your own token. 2) <b>No</b> — Redlock is still a wall-clock lease, so paused processes still overlap. 3) Email = efficiency (Redis lock is great); balance = correctness (DB transaction, UNIQUE constraint, idempotency key, or fencing token).', 'xanh')}`,
  },

  /* 20 — Summary */
  {
    t: 'Summary & key terms',
    to: true,
    giua: true,
    body: `<ul>
<li>Check <b>atomic commands</b>, <b>Lua scripts</b>, or <b>DB transactions</b> before writing a lock</li>
<li>Acquire with ${c('SET key token NX PX ttl')}; release with <b>Lua compare-and-delete</b>, never bare ${c('DEL')}</li>
<li>A TTL lock is a <b>lease, not mutual exclusion</b> — paused processes wake holding expired locks</li>
<li><b>Locks for efficiency</b>; <b>fencing tokens, constraints, or idempotency</b> for correctness</li>
<li>Next: <b>Chapter 8 — Pub/Sub &amp; Streams</b> (Lesson 8.1)</li>
</ul>
${box('Practice & real measurements', 'Code Lab exercises on <b>cuongthai.com/code-lab/redis</b> · See measured 300 ms / 400 ms lock runs in <b>Node.js Lesson 12.4</b>.', 'lam')}`,
  },
]);
