/**
 * sb-01-5 — Spring Boot · Chapter 1 · Lesson 1.5 "Collections: choosing List, Set, Map — and equals/hashCode" (slide EN).
 * Nguồn: ngu-canh/bai-web.html (Spring Boot course on cuongthai.com).
 * Mọi mã nguồn và output terminal đều giữ nguyên từ bài web (chạy thật trên Java 21).
 */
import { lamDeck, java, term, runJava, bang, two, cot, box, steps, icards, iconSvg, vsd, kw } from './_sb-chung.mjs';

export const deck = {
  key: 'sb-01-5',
  code: 'SB 1.5',
  title: 'Collections: List, Set, Map & equals/hashCode',
  sub: 'ArrayList · HashMap internals · equals/hashCode · HashDoS · immutable traps',
};

/* SVG 1 — Everyday picture: dormitory mail room pigeonholes (HashMap + HashDoS). */
const mailRoom = () => `<svg viewBox="0 0 1110 295" width="1110" height="295" font-family="Arial">
  <defs>
    <marker id="mrA" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#336791"/></marker>
    <marker id="mrR" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#c0392b"/></marker>
  </defs>
  <!-- Left panel: Normal lookup -->
  <rect x="6" y="6" width="668" height="283" rx="14" fill="#f8fbfe" stroke="#336791" stroke-width="2.5"/>
  <text x="340" y="36" text-anchor="middle" font-size="21" font-weight="800" fill="#245077">Normal day: direct jump to one pigeonhole</text>
  <!-- Letter / key -->
  <rect x="20" y="84" width="156" height="82" rx="10" fill="#fff7ef" stroke="#e08a1e" stroke-width="2.5"/>
  <text x="98" y="114" text-anchor="middle" font-size="18" font-weight="800" fill="#b85a2b">Letter (Key)</text>
  <text x="98" y="140" text-anchor="middle" font-size="16" fill="#404040">Room 312 · An</text>
  <!-- Arrow hashCode -->
  <line x1="180" y1="125" x2="292" y2="125" stroke="#336791" stroke-width="3" marker-end="url(#mrA)"/>
  <text x="236" y="108" text-anchor="middle" font-size="16" font-weight="700" fill="#336791">hashCode()</text>
  <text x="236" y="148" text-anchor="middle" font-size="16" fill="#555">last digits</text>
  <!-- Pigeonhole grid (3x3), slot 12 on right edge so callout line never crosses cells -->
  <g font-family="Menlo,monospace" font-size="16" text-anchor="middle">
    <rect x="300" y="60" width="60" height="44" rx="5" fill="#fff" stroke="#9bb5cd" stroke-width="2"/><text x="330" y="88" fill="#555">07</text>
    <rect x="366" y="60" width="60" height="44" rx="5" fill="#fff" stroke="#9bb5cd" stroke-width="2"/><text x="396" y="88" fill="#555">08</text>
    <rect x="432" y="60" width="60" height="44" rx="5" fill="#fff" stroke="#9bb5cd" stroke-width="2"/><text x="462" y="88" fill="#555">09</text>
    <rect x="300" y="110" width="60" height="44" rx="5" fill="#fff" stroke="#9bb5cd" stroke-width="2"/><text x="330" y="138" fill="#555">10</text>
    <rect x="366" y="110" width="60" height="44" rx="5" fill="#fff" stroke="#9bb5cd" stroke-width="2"/><text x="396" y="138" fill="#555">11</text>
    <rect x="432" y="110" width="60" height="44" rx="5" fill="#fff3c4" stroke="#e08a1e" stroke-width="3"/><text x="462" y="138" font-weight="800" fill="#b85a2b">12</text>
    <rect x="300" y="160" width="60" height="44" rx="5" fill="#fff" stroke="#9bb5cd" stroke-width="2"/><text x="330" y="188" fill="#555">13</text>
    <rect x="366" y="160" width="60" height="44" rx="5" fill="#fff" stroke="#9bb5cd" stroke-width="2"/><text x="396" y="188" fill="#555">14</text>
    <rect x="432" y="160" width="60" height="44" rx="5" fill="#fff" stroke="#9bb5cd" stroke-width="2"/><text x="462" y="188" fill="#555">15</text>
  </g>
  <text x="396" y="228" text-anchor="middle" font-size="16" fill="#555">wall of buckets</text>
  <!-- Inside slot 12 -->
  <line x1="494" y1="132" x2="514" y2="132" stroke="#e08a1e" stroke-width="2.5" stroke-dasharray="5 4"/>
  <rect x="516" y="72" width="146" height="122" rx="10" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="589" y="98" text-anchor="middle" font-size="16" font-weight="800" fill="#1f6b40">Inside slot 12</text>
  <text x="589" y="126" text-anchor="middle" font-size="16" fill="#404040">112 · Bình</text>
  <text x="589" y="152" text-anchor="middle" font-size="16" font-weight="800" fill="#1f6b40">312 · An ✓</text>
  <text x="589" y="180" text-anchor="middle" font-size="16" fill="#555">check equals()</text>
  <text x="340" y="268" text-anchor="middle" font-size="17" font-weight="700" fill="#245077">Jump to bucket in O(1), then scan only a few letters inside</text>
  <!-- Right panel: HashDoS -->
  <rect x="694" y="6" width="410" height="283" rx="14" fill="#fdf0ee" stroke="#c0392b" stroke-width="2.5"/>
  <text x="899" y="36" text-anchor="middle" font-size="21" font-weight="800" fill="#a52a1d">Prankster attack: HashDoS</text>
  <rect x="712" y="56" width="374" height="50" rx="9" fill="#fff" stroke="#c0392b" stroke-width="2"/>
  <text x="899" y="88" text-anchor="middle" font-size="17" font-weight="700" fill="#a52a1d">60,000 letters all for rooms …12</text>
  <line x1="899" y1="108" x2="899" y2="144" stroke="#c0392b" stroke-width="3" marker-end="url(#mrR)"/>
  <rect x="712" y="150" width="374" height="52" rx="9" fill="#fce1de" stroke="#c0392b" stroke-width="2.5"/>
  <text x="899" y="182" text-anchor="middle" font-size="17" font-weight="800" fill="#a52a1d">Slot 12 overflows → everyone waits</text>
  <rect x="712" y="218" width="374" height="54" rx="9" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="899" y="242" text-anchor="middle" font-size="16" font-weight="800" fill="#1f6b40">Java 8+ fix (JEP 180):</text>
  <text x="899" y="263" text-anchor="middle" font-size="16" fill="#404040">sort overflowing slot as a tree</text>
</svg>`;

/* SVG 2 — ArrayList vs LinkedList in memory. */
const memLayout = () => `<svg viewBox="0 0 1110 310" width="1110" height="310" font-family="Arial">
  <defs>
    <marker id="mlB" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#336791"/></marker>
    <marker id="mlO" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#b85a2b"/></marker>
  </defs>
  <!-- Top: ArrayList -->
  <rect x="6" y="6" width="1098" height="136" rx="12" fill="#f8fbfe" stroke="#336791" stroke-width="2.5"/>
  <text x="26" y="38" font-size="22" font-weight="800" fill="#245077">ArrayList</text>
  <text x="150" y="38" font-size="18" fill="#555">— contiguous resizable array (elements sit side by side)</text>
  <g font-family="Menlo,monospace" font-size="19" font-weight="700" text-anchor="middle">
    <rect x="36" y="58" width="84" height="48" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/><text x="78" y="89" fill="#245077">[0] 10</text>
    <rect x="120" y="58" width="84" height="48" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/><text x="162" y="89" fill="#245077">[1] 20</text>
    <rect x="204" y="58" width="84" height="48" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/><text x="246" y="89" fill="#245077">[2] 30</text>
    <rect x="288" y="58" width="84" height="48" fill="#fff3c4" stroke="#e08a1e" stroke-width="3"/><text x="330" y="89" fill="#b85a2b">[3] 40</text>
    <rect x="372" y="58" width="84" height="48" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/><text x="414" y="89" fill="#245077">[4] 50</text>
    <rect x="456" y="58" width="84" height="48" fill="#fff" stroke="#9bb5cd" stroke-width="2" stroke-dasharray="5 4"/><text x="498" y="89" fill="#999">free</text>
  </g>
  <path d="M36,114 L456,114" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="246" y="133" text-anchor="middle" font-size="16" font-weight="700" fill="#1f6b40">fits together in CPU cache lines</text>
  <rect x="590" y="54" width="490" height="72" rx="10" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2"/>
  <text x="612" y="84" font-size="18" font-weight="800" fill="#1f6b40">get(3) = direct offset → O(1)</text>
  <text x="612" y="110" font-size="17" fill="#404040">Middle insert = one fast memory block copy</text>
  <!-- Bottom: LinkedList -->
  <rect x="6" y="162" width="1098" height="142" rx="12" fill="#fffaf5" stroke="#e08a1e" stroke-width="2.5"/>
  <text x="26" y="194" font-size="22" font-weight="800" fill="#b85a2b">LinkedList</text>
  <text x="160" y="194" font-size="18" fill="#555">— scattered node objects (~24 bytes overhead per element)</text>
  <g font-family="Menlo,monospace" font-size="16" text-anchor="middle">
    <rect x="30" y="216" width="122" height="46" rx="8" fill="#fff" stroke="#b85a2b" stroke-width="2.5"/><text x="91" y="245" fill="#404040">← | 10 | →</text>
    <rect x="200" y="232" width="122" height="46" rx="8" fill="#fff" stroke="#b85a2b" stroke-width="2.5"/><text x="261" y="261" fill="#404040">← | 20 | →</text>
    <rect x="370" y="212" width="122" height="46" rx="8" fill="#fff" stroke="#b85a2b" stroke-width="2.5"/><text x="431" y="241" fill="#404040">← | 30 | →</text>
    <rect x="540" y="230" width="122" height="46" rx="8" fill="#fff3c4" stroke="#c0392b" stroke-width="2.5"/><text x="601" y="259" font-weight="800" fill="#a52a1d">← | 40 | →</text>
  </g>
  <line x1="154" y1="242" x2="196" y2="252" stroke="#b85a2b" stroke-width="2.5" marker-end="url(#mlO)"/>
  <line x1="324" y1="252" x2="366" y2="236" stroke="#b85a2b" stroke-width="2.5" marker-end="url(#mlO)"/>
  <line x1="494" y1="236" x2="536" y2="250" stroke="#b85a2b" stroke-width="2.5" marker-end="url(#mlO)"/>
  <rect x="700" y="214" width="380" height="72" rx="10" fill="#fdf0ee" stroke="#c0392b" stroke-width="2"/>
  <text x="720" y="244" font-size="18" font-weight="800" fill="#a52a1d">get(3) = hop 0 → 1 → 2 → 3 (O(n))</text>
  <text x="720" y="270" font-size="17" fill="#404040">Cache misses on every pointer hop</text>
</svg>`;

/* SVG 3 — Inside HashMap: key -> hashCode -> spread -> bucket array with collision. */
const hmInternals = () => `<svg viewBox="0 0 1110 322" width="1110" height="322" font-family="Arial">
  <defs>
    <marker id="hmA" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#b85a2b"/></marker>
    <marker id="hmB" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#336791"/></marker>
  </defs>
  <!-- 4 pipeline stages -->
  <rect x="10" y="10" width="215" height="80" rx="10" fill="#fff7ef" stroke="#e08a1e" stroke-width="2.5"/>
  <text x="117" y="42" text-anchor="middle" font-size="19" font-weight="800" fill="#b85a2b">1. Key</text>
  <text x="117" y="70" text-anchor="middle" font-size="17" font-family="Menlo,monospace" fill="#404040">"Lab AI"</text>
  <line x1="228" y1="50" x2="270" y2="50" stroke="#b85a2b" stroke-width="3" marker-end="url(#hmA)"/>

  <rect x="275" y="10" width="250" height="80" rx="10" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <text x="400" y="42" text-anchor="middle" font-size="19" font-weight="800" fill="#245077">2. hashCode()</text>
  <text x="400" y="70" text-anchor="middle" font-size="17" font-family="Menlo,monospace" fill="#404040">-2026617925</text>
  <line x1="528" y1="50" x2="570" y2="50" stroke="#b85a2b" stroke-width="3" marker-end="url(#hmA)"/>

  <rect x="575" y="10" width="245" height="80" rx="10" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <text x="697" y="42" text-anchor="middle" font-size="19" font-weight="800" fill="#245077">3. Spread bits</text>
  <text x="697" y="70" text-anchor="middle" font-size="17" font-family="Menlo,monospace" fill="#404040">h ^ (h &gt;&gt;&gt; 16)</text>
  <line x1="823" y1="50" x2="865" y2="50" stroke="#b85a2b" stroke-width="3" marker-end="url(#hmA)"/>

  <rect x="870" y="10" width="230" height="80" rx="10" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="985" y="42" text-anchor="middle" font-size="19" font-weight="800" fill="#1f6b40">4. Bucket index</text>
  <text x="985" y="70" text-anchor="middle" font-size="17" font-family="Menlo,monospace" fill="#404040">hash &amp; (16-1) = 15</text>

  <!-- Bucket array (n = 16) -->
  <text x="16" y="138" font-size="18" font-weight="800" fill="#245077">Internal array: Node[] table (n = 16 buckets)</text>
  <g font-family="Menlo,monospace" font-size="17" text-anchor="middle">
    <rect x="16" y="150" width="66" height="44" fill="#fff" stroke="#9bb5cd" stroke-width="2"/><text x="49" y="178" fill="#666">0</text>
    <rect x="82" y="150" width="66" height="44" fill="#fff" stroke="#9bb5cd" stroke-width="2"/><text x="115" y="178" fill="#666">1</text>
    <rect x="148" y="150" width="110" height="44" fill="#f7f7f7" stroke="#ccc" stroke-width="2"/><text x="203" y="178" fill="#888">… 2..8 …</text>
    <rect x="258" y="150" width="76" height="44" fill="#eef4fa" stroke="#336791" stroke-width="3"/><text x="296" y="178" font-weight="800" fill="#245077">9</text>
    <rect x="334" y="150" width="130" height="44" fill="#f7f7f7" stroke="#ccc" stroke-width="2"/><text x="399" y="178" fill="#888">… 10..14 …</text>
    <rect x="464" y="150" width="84" height="44" fill="#fff3c4" stroke="#e08a1e" stroke-width="3"/><text x="506" y="178" font-weight="800" fill="#b85a2b">15</text>
  </g>

  <!-- Chain under bucket 9 -->
  <line x1="296" y1="194" x2="296" y2="240" stroke="#336791" stroke-width="2.5" marker-end="url(#hmB)"/>
  <rect x="204" y="246" width="184" height="58" rx="9" fill="#eef4fa" stroke="#336791" stroke-width="2"/>
  <text x="296" y="272" text-anchor="middle" font-size="17" font-weight="700" fill="#245077">"Lab Mạng"</text>
  <text x="296" y="294" text-anchor="middle" font-size="16" fill="#555">single entry</text>

  <!-- Chain under bucket 15 (collision) -->
  <line x1="506" y1="194" x2="506" y2="240" stroke="#b85a2b" stroke-width="2.5" marker-end="url(#hmA)"/>
  <rect x="430" y="246" width="160" height="58" rx="9" fill="#fff7ef" stroke="#e08a1e" stroke-width="2.5"/>
  <text x="510" y="272" text-anchor="middle" font-size="17" font-weight="800" fill="#b85a2b">"Lab AI"</text>
  <text x="510" y="294" text-anchor="middle" font-size="16" fill="#555">bucket 15</text>
  <line x1="592" y1="275" x2="646" y2="275" stroke="#b85a2b" stroke-width="3" marker-end="url(#hmA)"/>
  <rect x="652" y="246" width="168" height="58" rx="9" fill="#fff7ef" stroke="#e08a1e" stroke-width="2.5"/>
  <text x="736" y="272" text-anchor="middle" font-size="17" font-weight="800" fill="#b85a2b">"Lab IoT"</text>
  <text x="736" y="294" text-anchor="middle" font-size="16" fill="#555">also bucket 15!</text>

  <!-- Explanation callout inside SVG -->
  <rect x="844" y="148" width="256" height="156" rx="10" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2"/>
  <text x="972" y="178" text-anchor="middle" font-size="18" font-weight="800" fill="#1f6b40">Collision handled</text>
  <text x="972" y="208" text-anchor="middle" font-size="16" fill="#404040">Both land in bucket 15.</text>
  <text x="972" y="234" text-anchor="middle" font-size="16" fill="#404040">Inside the bucket, HashMap</text>
  <text x="972" y="260" text-anchor="middle" font-size="16" fill="#404040">compares keys with</text>
  <text x="972" y="286" text-anchor="middle" font-size="17" font-weight="800" font-family="Menlo,monospace" fill="#1f6b40">key.equals(other)</text>
</svg>`;

/* SVG 4 — Breaking equals/hashCode twice. */
const brokenContract = () => `<svg viewBox="0 0 1110 315" width="1110" height="315" font-family="Arial">
  <defs>
    <marker id="bcR" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#c0392b"/></marker>
    <marker id="bcB" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#336791"/></marker>
  </defs>
  <!-- Left: Forgot hashCode -->
  <rect x="6" y="6" width="538" height="303" rx="14" fill="#fdf0ee" stroke="#c0392b" stroke-width="2.5"/>
  <text x="275" y="38" text-anchor="middle" font-size="21" font-weight="800" fill="#a52a1d">Bug 1: Override equals, forgot hashCode</text>
  <rect x="20" y="58" width="236" height="54" rx="8" fill="#fff" stroke="#336791" stroke-width="2"/>
  <text x="138" y="82" text-anchor="middle" font-size="16" font-weight="700" fill="#245077">new LabNoHash("Lab AI")</text>
  <text x="138" y="102" text-anchor="middle" font-size="16" fill="#666">identity hash #1</text>
  <rect x="20" y="132" width="236" height="54" rx="8" fill="#fff" stroke="#336791" stroke-width="2"/>
  <text x="138" y="156" text-anchor="middle" font-size="16" font-weight="700" fill="#245077">new LabNoHash("Lab AI")</text>
  <text x="138" y="176" text-anchor="middle" font-size="16" fill="#666">different identity hash</text>
  <line x1="258" y1="85" x2="332" y2="85" stroke="#c0392b" stroke-width="3" marker-end="url(#bcR)"/>
  <line x1="258" y1="159" x2="332" y2="159" stroke="#c0392b" stroke-width="3" marker-end="url(#bcR)"/>
  <rect x="338" y="60" width="190" height="50" rx="8" fill="#fff3c4" stroke="#e08a1e" stroke-width="2.5"/>
  <text x="433" y="91" text-anchor="middle" font-size="17" font-weight="800" fill="#b85a2b">Bucket [3] ← copy 1</text>
  <rect x="338" y="134" width="190" height="50" rx="8" fill="#fff3c4" stroke="#e08a1e" stroke-width="2.5"/>
  <text x="433" y="165" text-anchor="middle" font-size="17" font-weight="800" fill="#b85a2b">Bucket [11] ← copy 2</text>
  <rect x="20" y="210" width="508" height="82" rx="10" fill="#fff" stroke="#c0392b" stroke-width="2"/>
  <text x="274" y="242" text-anchor="middle" font-size="18" font-weight="800" fill="#a52a1d">HashSet holds DUPLICATES (size = 2)</text>
  <text x="274" y="272" text-anchor="middle" font-size="17" fill="#404040">contains(new LabNoHash("Lab AI")) → false</text>

  <!-- Right: Mutated key after insert -->
  <rect x="566" y="6" width="538" height="303" rx="14" fill="#fff7ef" stroke="#e08a1e" stroke-width="2.5"/>
  <text x="835" y="38" text-anchor="middle" font-size="21" font-weight="800" fill="#b85a2b">Bug 2: Mutate key AFTER inserting</text>
  <rect x="584" y="58" width="224" height="54" rx="8" fill="#fff" stroke="#336791" stroke-width="2"/>
  <text x="696" y="82" text-anchor="middle" font-size="16" font-weight="700" fill="#245077">add(key)  "Lab AI"</text>
  <text x="696" y="102" text-anchor="middle" font-size="16" fill="#666">stored via old hash</text>
  <line x1="810" y1="85" x2="894" y2="85" stroke="#336791" stroke-width="3" marker-end="url(#bcB)"/>
  <text x="850" y="75" text-anchor="middle" font-size="16" font-weight="700" fill="#245077">put()</text>
  <rect x="900" y="60" width="186" height="50" rx="8" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <text x="993" y="91" text-anchor="middle" font-size="17" font-weight="800" fill="#245077">Bucket [15]: key</text>

  <rect x="584" y="132" width="224" height="54" rx="8" fill="#fce1de" stroke="#c0392b" stroke-width="2.5"/>
  <text x="696" y="156" text-anchor="middle" font-size="16" font-weight="800" fill="#a52a1d">key.name = "Lab AI 2"</text>
  <text x="696" y="176" text-anchor="middle" font-size="16" fill="#a52a1d">hash changes!</text>
  <line x1="810" y1="159" x2="894" y2="159" stroke="#c0392b" stroke-width="3" marker-end="url(#bcR)"/>
  <text x="850" y="149" text-anchor="middle" font-size="16" font-weight="700" fill="#a52a1d">lookup</text>
  <rect x="900" y="134" width="186" height="50" rx="8" fill="#fff" stroke="#c0392b" stroke-width="2" stroke-dasharray="6 4"/>
  <text x="993" y="165" text-anchor="middle" font-size="17" font-weight="700" fill="#a52a1d">Bucket [4]: empty</text>

  <rect x="584" y="210" width="502" height="82" rx="10" fill="#fff" stroke="#e08a1e" stroke-width="2"/>
  <text x="835" y="242" text-anchor="middle" font-size="18" font-weight="800" fill="#b85a2b">Object is STRANDED in bucket 15 (memory leak)</text>
  <text x="835" y="272" text-anchor="middle" font-size="17" fill="#404040">contains = false · remove = false · size = 1</text>
</svg>`;

/* SVG 5 — HashDoS defense: linear chain (BadKey) vs JEP 180 red-black tree (String). */
const treeifySvg = () => `<svg viewBox="0 0 1110 272" width="1110" height="272" font-family="Arial">
  <defs>
    <marker id="trR" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#c0392b"/></marker>
  </defs>
  <!-- Left: Linear chain -->
  <rect x="6" y="6" width="538" height="260" rx="14" fill="#fdf0ee" stroke="#c0392b" stroke-width="2.5"/>
  <text x="275" y="36" text-anchor="middle" font-size="20" font-weight="800" fill="#a52a1d">Non-Comparable key (BadKey → hash 42)</text>
  <rect x="26" y="56" width="66" height="40" rx="6" fill="#fff3c4" stroke="#c0392b" stroke-width="2.5"/>
  <text x="59" y="82" text-anchor="middle" font-size="16" font-weight="800" fill="#a52a1d">slot</text>
  <line x1="94" y1="76" x2="122" y2="76" stroke="#c0392b" stroke-width="2.5" marker-end="url(#trR)"/>
  <circle cx="144" cy="76" r="18" fill="#fff" stroke="#c0392b" stroke-width="2.5"/><text x="144" y="82" text-anchor="middle" font-size="16" fill="#a52a1d">1</text>
  <line x1="164" y1="76" x2="192" y2="76" stroke="#c0392b" stroke-width="2.5" marker-end="url(#trR)"/>
  <circle cx="214" cy="76" r="18" fill="#fff" stroke="#c0392b" stroke-width="2.5"/><text x="214" y="82" text-anchor="middle" font-size="16" fill="#a52a1d">2</text>
  <line x1="234" y1="76" x2="262" y2="76" stroke="#c0392b" stroke-width="2.5" marker-end="url(#trR)"/>
  <circle cx="284" cy="76" r="18" fill="#fff" stroke="#c0392b" stroke-width="2.5"/><text x="284" y="82" text-anchor="middle" font-size="16" fill="#a52a1d">3</text>
  <line x1="304" y1="76" x2="332" y2="76" stroke="#c0392b" stroke-width="2.5" marker-end="url(#trR)"/>
  <text x="364" y="82" text-anchor="middle" font-size="22" font-weight="800" fill="#a52a1d">……</text>
  <line x1="394" y1="76" x2="424" y2="76" stroke="#c0392b" stroke-width="2.5" marker-end="url(#trR)"/>
  <rect x="430" y="56" width="96" height="40" rx="18" fill="#fff" stroke="#c0392b" stroke-width="2.5"/>
  <text x="478" y="82" text-anchor="middle" font-size="16" font-weight="700" fill="#a52a1d">20,000</text>
  <!-- Bar chart comparison -->
  <text x="26" y="136" font-size="16" fill="#555">20k normal Integer:</text>
  <rect x="206" y="120" width="12" height="22" rx="4" fill="#2f7d4f"/><text x="226" y="137" font-size="16" font-weight="700" fill="#1f6b40">1.6 ms</text>
  <text x="26" y="174" font-size="16" font-weight="700" fill="#a52a1d">20k BadKey:</text>
  <rect x="206" y="158" width="224" height="22" rx="4" fill="#c0392b"/><text x="438" y="175" font-size="16" font-weight="800" fill="#a52a1d">846.8 ms</text>
  <text x="275" y="218" text-anchor="middle" font-size="17" font-weight="800" fill="#a52a1d">Cannot order keys ⇒ linear scan O(n)</text>
  <text x="275" y="244" text-anchor="middle" font-size="16" fill="#555">over 500× slower than normal keys</text>

  <!-- Right: Red-Black Tree (JEP 180) -->
  <rect x="566" y="6" width="538" height="260" rx="14" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="835" y="36" text-anchor="middle" font-size="20" font-weight="800" fill="#1f6b40">Java 8+ JEP 180 (String is Comparable)</text>
  <!-- Tree edges -->
  <line x1="835" y1="68" x2="745" y2="108" stroke="#555" stroke-width="2.5"/>
  <line x1="835" y1="68" x2="925" y2="108" stroke="#555" stroke-width="2.5"/>
  <line x1="745" y1="108" x2="695" y2="148" stroke="#555" stroke-width="2.5"/>
  <line x1="745" y1="108" x2="795" y2="148" stroke="#555" stroke-width="2.5"/>
  <line x1="925" y1="108" x2="875" y2="148" stroke="#555" stroke-width="2.5"/>
  <line x1="925" y1="108" x2="975" y2="148" stroke="#555" stroke-width="2.5"/>
  <!-- Tree nodes -->
  <circle cx="835" cy="68" r="17" fill="#333"/><text x="835" y="74" text-anchor="middle" font-size="16" font-weight="800" fill="#fff">M</text>
  <circle cx="745" cy="108" r="16" fill="#c0392b"/><text x="745" y="114" text-anchor="middle" font-size="16" font-weight="700" fill="#fff">F</text>
  <circle cx="925" cy="108" r="16" fill="#c0392b"/><text x="925" y="114" text-anchor="middle" font-size="16" font-weight="700" fill="#fff">T</text>
  <circle cx="695" cy="148" r="14" fill="#333"/>
  <circle cx="795" cy="148" r="14" fill="#333"/>
  <circle cx="875" cy="148" r="14" fill="#333"/>
  <circle cx="975" cy="148" r="14" fill="#333"/>
  <text x="580" y="96" font-size="16" fill="#555">bucket &gt; 8</text>
  <text x="580" y="118" font-size="16" fill="#555">&amp; table ≥ 64</text>
  <text x="1008" y="102" font-size="16" font-weight="700" fill="#1f6b40">Red-Black</text>
  <text x="1008" y="124" font-size="16" font-weight="700" fill="#1f6b40">Tree</text>
  <text x="835" y="196" text-anchor="middle" font-size="17" font-weight="800" fill="#1f6b40">65,536 colliding Strings: 29.9 ms (vs 8.4 ms)</text>
  <text x="835" y="224" text-anchor="middle" font-size="17" fill="#404040">Worst-case lookup drops from O(n) to O(log n)</text>
  <text x="835" y="248" text-anchor="middle" font-size="16" fill="#555">minutes of CPU freeze → ~30 milliseconds</text>
</svg>`;

/* SVG 6 — TreeMap range queries: room schedule overlap check. */
const roomSchedule = () => `<svg viewBox="0 0 1110 212" width="1110" height="212" font-family="Arial">
  <!-- Subtle vertical guides at booking boundaries 10:00 (320) and 13:00 (680) -->
  <line x1="320" y1="68" x2="320" y2="202" stroke="#c0392b" stroke-width="1.5" stroke-dasharray="4 4" opacity=".45"/>
  <line x1="680" y1="68" x2="680" y2="162" stroke="#c0392b" stroke-width="1.5" stroke-dasharray="4 4" opacity=".45"/>
  <!-- Time axis 08:00 (x=80) to 16:00 (x=1040): 120px per hour -->
  <line x1="80" y1="86" x2="1040" y2="86" stroke="#404040" stroke-width="3"/>
  <g font-family="Menlo,monospace" font-size="16" fill="#555" text-anchor="middle">
    <line x1="80" y1="78" x2="80" y2="94" stroke="#404040" stroke-width="2"/><text x="80" y="114">08:00</text>
    <line x1="200" y1="80" x2="200" y2="92" stroke="#999" stroke-width="1.5"/><text x="200" y="114">09:00</text>
    <line x1="320" y1="78" x2="320" y2="94" stroke="#404040" stroke-width="2"/><text x="320" y="114">10:00</text>
    <line x1="440" y1="80" x2="440" y2="92" stroke="#999" stroke-width="1.5"/><text x="440" y="114">11:00</text>
    <line x1="560" y1="78" x2="560" y2="94" stroke="#404040" stroke-width="2"/><text x="560" y="114">12:00</text>
    <line x1="680" y1="78" x2="680" y2="94" stroke="#404040" stroke-width="2"/><text x="680" y="114">13:00</text>
    <line x1="800" y1="80" x2="800" y2="92" stroke="#999" stroke-width="1.5"/><text x="800" y="114">14:00</text>
    <line x1="920" y1="78" x2="920" y2="94" stroke="#404040" stroke-width="2"/><text x="920" y="114">15:00</text>
    <line x1="1040" y1="78" x2="1040" y2="94" stroke="#404040" stroke-width="2"/><text x="1040" y="114">16:00</text>
  </g>
  <!-- Existing bookings in TreeMap (above axis) -->
  <rect x="80" y="22" width="240" height="44" rx="8" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <text x="200" y="50" text-anchor="middle" font-size="18" font-weight="800" fill="#245077">Booked 08:00–10:00</text>
  <rect x="680" y="22" width="240" height="44" rx="8" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <text x="800" y="50" text-anchor="middle" font-size="18" font-weight="800" fill="#245077">Booked 13:00–15:00</text>
  <text x="500" y="50" text-anchor="middle" font-size="16" font-weight="700" fill="#666">TreeMap&lt;LocalTime, LocalTime&gt;</text>

  <!-- 3 candidate requests (below axis) -->
  <!-- 09:30 (260) to 11:00 (440) -->
  <rect x="260" y="126" width="180" height="32" rx="6" fill="#fdf0ee" stroke="#c0392b" stroke-width="2.5"/>
  <text x="350" y="148" text-anchor="middle" font-size="16" font-weight="800" fill="#a52a1d">09:30–11:00 CLASH</text>
  <text x="165" y="191" text-anchor="middle" font-size="16" fill="#a52a1d">floorEntry(09:30) ends 10:00</text>

  <!-- 10:00 (320) to 12:00 (560) -->
  <rect x="320" y="170" width="240" height="32" rx="6" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="440" y="192" text-anchor="middle" font-size="16" font-weight="800" fill="#1f6b40">10:00–12:00 OK</text>

  <!-- 12:00 (560) to 13:30 (740) -->
  <rect x="560" y="126" width="180" height="32" rx="6" fill="#fdf0ee" stroke="#c0392b" stroke-width="2.5"/>
  <text x="650" y="148" text-anchor="middle" font-size="16" font-weight="800" fill="#a52a1d">12:00–13:30 CLASH</text>
  <text x="780" y="191" text-anchor="middle" font-size="16" fill="#a52a1d">ceilingKey(12:00) starts 13:00</text>
</svg>`;

/* SVG 7 — Decision tree for choosing a collection. */
const pickCollection = () => `<svg viewBox="0 0 1110 310" width="1110" height="310" font-family="Arial">
  <defs><marker id="pkA" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#b85a2b"/></marker></defs>
  <rect x="8" y="106" width="224" height="96" rx="12" fill="#fffaf5" stroke="#b85a2b" stroke-width="3"/>
  <text x="120" y="146" text-anchor="middle" font-size="22" font-weight="800" fill="#b85a2b">Which</text>
  <text x="120" y="176" text-anchor="middle" font-size="22" font-weight="800" fill="#b85a2b">collection?</text>

  <path d="M234,126 L308,42" stroke="#b85a2b" stroke-width="3" marker-end="url(#pkA)"/>
  <path d="M234,144 L308,118" stroke="#b85a2b" stroke-width="3" marker-end="url(#pkA)"/>
  <path d="M234,164 L308,194" stroke="#b85a2b" stroke-width="3" marker-end="url(#pkA)"/>
  <path d="M234,182 L308,270" stroke="#b85a2b" stroke-width="3" marker-end="url(#pkA)"/>

  <rect x="314" y="8" width="320" height="66" rx="10" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <text x="474" y="36" text-anchor="middle" font-size="21" font-weight="800" fill="#245077">Ordered, by index</text>
  <text x="474" y="60" text-anchor="middle" font-size="16" fill="#555">duplicates allowed</text>
  <text x="656" y="34" font-size="20" font-weight="800" fill="#245077">ArrayList (default)</text>
  <text x="656" y="60" font-size="17" fill="#555">ArrayDeque for fast front &amp; back</text>

  <rect x="314" y="84" width="320" height="66" rx="10" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="474" y="112" text-anchor="middle" font-size="21" font-weight="800" fill="#1f6b40">Unique elements</text>
  <text x="474" y="136" text-anchor="middle" font-size="16" fill="#555">no duplicates</text>
  <text x="656" y="110" font-size="20" font-weight="800" fill="#1f6b40">HashSet (default)</text>
  <text x="656" y="136" font-size="17" fill="#555">LinkedHashSet (order) · TreeSet (sorted)</text>

  <rect x="314" y="160" width="320" height="66" rx="10" fill="#fff7ef" stroke="#e08a1e" stroke-width="2.5"/>
  <text x="474" y="188" text-anchor="middle" font-size="21" font-weight="800" fill="#b85a2b">Key → value lookup</text>
  <text x="474" y="212" text-anchor="middle" font-size="16" fill="#555">fast lookup by key</text>
  <text x="656" y="186" font-size="20" font-weight="800" fill="#b85a2b">HashMap (default)</text>
  <text x="656" y="212" font-size="17" fill="#555">LinkedHashMap (order/LRU) · TreeMap (ranges)</text>

  <rect x="314" y="236" width="320" height="66" rx="10" fill="#f5f1fa" stroke="#6c4ba3" stroke-width="2.5"/>
  <text x="474" y="264" text-anchor="middle" font-size="21" font-weight="800" fill="#553887">Fixed constants / return</text>
  <text x="474" y="288" text-anchor="middle" font-size="16" fill="#555">immutable, no null</text>
  <text x="656" y="262" font-size="20" font-weight="800" fill="#553887">List.of · Set.of · Map.of</text>
  <text x="656" y="288" font-size="17" fill="#555">ConcurrentHashMap for shared threads (Ch. 2)</text>
</svg>`;

export const slides = lamDeck({ chuong: 'Chapter 1 — Modern Java (1)', bai: '1.5' }, [
  {
    cover: true,
    t: 'Collections: List, Set, Map<br>— and equals/hashCode',
    sub: 'Measured on Java 21, how HashMap works inside,<br>and the 2011 HashDoS attack.',
  },

  {
    t: 'What you will get from this lesson',
    to: true,
    giua: true,
    body: steps([
      'The <b>collection map</b> — and why <b>ArrayList</b> beats LinkedList almost everywhere',
      '<b>Inside HashMap</b>: buckets, bit spreading, resizing at 0.75, and treeification',
      '<b>equals &amp; hashCode</b>: broken twice, solved with a <code class="i">record</code>',
      '<b>HashDoS (28C3, 2011)</b>: colliding keys vs JEP 180 &amp; Tomcat limits',
      '<b>Four traps</b> (<code class="i">List.of</code>, <code class="i">Arrays.asList</code>, <code class="i">removeIf</code>, <code class="i">Map.of</code>) + LRU &amp; ranges',
    ]) +
    `<div style="display:flex;flex-wrap:wrap;gap:8px;align-items:center;font-size:19px"><b style="color:#555;margin-right:2px">Key terms:</b>${
      ['Bucket', 'Load factor', 'Collision', 'Treeify', 'HashDoS', 'LRU', 'Fail-fast'].map((t) => kw(t)).join('')
    }</div>` +
    two(
      box('Why this matters', '“How does HashMap work?” and “Which collection fits?” are the top two Java interview questions in Vietnam.', 'lam'),
      box('Measured, not guessed', 'Every timing, resize, and collision in this deck comes from real Java 21 runs — not textbook folklore.', 'xanh'),
    ),
  },

  {
    t: 'Everyday picture first: a dormitory mail room',
    body: `${mailRoom()}
<p style="font-size:22px;margin:0">A <b>HashMap</b> is a wall of pigeonholes labelled by the last digits of each room number. The postman (<code class="i">hashCode</code>) walks straight to the right slot; inside, only a few letters need checking by name (<code class="i">equals</code>).</p>
${box('When one slot floods', 'If a prankster mails 60,000 letters all for rooms ending in <b>12</b>, that single slot overflows — that is <b>HashDoS</b>. Java 8+ sorts an overflowing slot like a dictionary (a balanced tree) so lookup stays quick.', 'xanh')}`,
  },

  {
    t: 'The map of the territory',
    giua: true,
    body: icards([
      [iconSvg('<line x1="8" y1="6" x2="21" y2="6"/><line x1="8" y1="12" x2="21" y2="12"/><line x1="8" y1="18" x2="21" y2="18"/><circle cx="4" cy="6" r="1.5"/><circle cx="4" cy="12" r="1.5"/><circle cx="4" cy="18" r="1.5"/>', '#336791'),
        'List — ordered, by index',
        'Duplicates allowed. <b>ArrayList</b> (default choice), <code class="i">LinkedList</code> (rarely), <code class="i">List.of</code> (immutable).'],
      [iconSvg('<circle cx="9" cy="12" r="6"/><circle cx="15" cy="12" r="6"/>', '#2f7d4f'),
        'Set — no duplicates',
        '<b>HashSet</b> (no order), <code class="i">LinkedHashSet</code> (insertion order), <code class="i">TreeSet</code> (sorted).'],
      [iconSvg('<rect x="3" y="4" width="7" height="6" rx="1"/><rect x="14" y="4" width="7" height="6" rx="1"/><line x1="10" y1="7" x2="14" y2="7"/><rect x="3" y="14" width="7" height="6" rx="1"/><rect x="14" y="14" width="7" height="6" rx="1"/><line x1="10" y1="17" x2="14" y2="17"/>', '#e08a1e'),
        'Map — key → value',
        '<b>HashMap</b>, <code class="i">LinkedHashMap</code> (insertion or access order), <code class="i">TreeMap</code> (sorted, ranges), <code class="i">ConcurrentHashMap</code> (Ch. 2).'],
      [iconSvg('<polyline points="4 8 8 4 12 8"/><line x1="8" y1="4" x2="8" y2="20"/><polyline points="12 16 16 20 20 16"/><line x1="16" y1="4" x2="16" y2="20"/>', '#b85a2b'),
        'Queue / Deque',
        '<b>ArrayDeque</b> (stack or queue, fast at both ends), <code class="i">PriorityQueue</code> (smallest first).'],
    ], 2, { fs: 20 }) +
    box('Start with the defaults', 'Reach for <b>ArrayList</b>, <b>HashSet</b>, and <b>HashMap</b> first. Switch to <code class="i">Linked*</code> or <code class="i">Tree*</code> only when you truly need order, sorting, or range queries.', 'xanh'),
  },

  {
    t: 'ArrayList vs LinkedList: how they sit in memory',
    body: `${memLayout()}
${two(
  box('Why ArrayList wins in practice', 'Contiguous memory plays well with the <b>CPU cache</b>. Even shifting elements in the middle is one fast native memory copy.', 'xanh'),
  box('Need fast inserts at both ends?', 'Do not pick <code class="i">LinkedList</code> — use <b>ArrayDeque</b>, built specifically for fast front and back operations without node overhead.', 'lam'),
)}`,
  },

  {
    t: 'ArrayList vs LinkedList — measured on Java 21',
    body: `${java(
`for (int i = 0; i < N; i++) list.add(i);                         // add at end (100k)
for (int i = 0; i < 20_000; i++) s += list.get(rnd.nextInt(N));  // random get
for (int i = 0; i < 20_000; i++) list.add(0, i);                 // insert at front
for (int i = 0; i < 20_000; i++) list.add(list.size() / 2, i);   // insert in middle`, { sm: true, hl: [4] })}
${bang(
      ['Operation (N = 100,000)', 'ArrayList (run 1 / 2)', 'LinkedList (run 1 / 2)', 'Takeaway'],
      [
        ['Add at end (100k)', '<span class="xanh">0.4 / 0.7 ms</span>', '10.7 / 16.2 ms', 'ArrayList ~20× faster'],
        ['Random get (20k)', '<span class="xanh">1.0 / 1.3 ms</span>', '<span class="do">712.4 / 715.5 ms</span>', 'LinkedList walks node by node'],
        ['Iterate all (100k)', '0.3 / 0.4 ms', '0.5 / 0.3 ms', 'Both fast; ArrayList cache-friendlier'],
        ['Insert at front (20k)', '<span class="do">5284.7 / 5343.0 ms</span>', '<span class="xanh">0.4 / 0.1 ms</span>', 'Use <b>ArrayDeque</b> for front/back!'],
        ['Insert in middle (20k)', '<span class="xanh">103.0 / 110.4 ms</span>', '<span class="do">1898.5 / 1859.8 ms</span>', 'Myth busted: LinkedList <b>18× slower</b>'],
      ],
      { crit: true, co: 18, hl: [4], cap: 'ListPerf.java on Java 21 — 2 JIT warm-up rounds, print round 3 (orders of magnitude; use JMH for precision)' },
    )}
${box('Rule of thumb', 'Use <b>ArrayList</b> unless you have measured a reason not to. Even <b>Joshua Bloch</b>, who wrote Java’s <code class="i">LinkedList</code>, has said he never uses it.', 'xanh')}`,
  },

  {
    t: 'Inside HashMap (1/2): from key to bucket',
    body: `${hmInternals()}
${two(
  box('Why table length is a power of 2', 'When <code class="i">n</code> is a power of 2 (16, 32, 64…), <code class="i" style="white-space:nowrap">hash &amp; (n − 1)</code> masks low bits fast, and <code class="i" style="white-space:nowrap">h ^ (h &gt;&gt;&gt; 16)</code> mixes high bits in.', 'lam'),
  box('Collisions are completely normal', '<b>"Lab AI"</b> and <b>"Lab IoT"</b> both landed in bucket 15 of 16. Even identical hashes happen: <code class="i">"Aa"</code> and <code class="i">"BB"</code> both have hashCode <b>2112</b>.', ''),
)}`,
  },

  {
    t: 'Inside HashMap (2/2): lazy table, resize & treeify',
    body: `${runJava(
`var m = new HashMap<String, Integer>();                  // lazy: no array yet
for (int i = 1; i <= 25; i++) {                          // load factor 0.75
    int before = tableLength(m); m.put("lab-" + i, i);
    int after  = tableLength(m);
    if (after != before)
        System.out.println("sau phần tử thứ " + i + ": table " + before + " -> " + after);
}`,
`$ java --add-opens java.base/java.util=ALL-UNNAMED Hm.java
rỗng: table = 0
sau phần tử thứ 1: table 0 -> 16
sau phần tử thứ 13: table 16 -> 32
sau phần tử thứ 25: table 32 -> 64
Lab AI    hashCode=-2026617925  bucket (n=16) = 15
Lab IoT   hashCode= 1599362715  bucket (n=16) = 15
Lab Mạng  hashCode=-1951814784  bucket (n=16) =  9
"Aa".hashCode()=2112  "BB".hashCode()=2112`,
      { sm: true, hl: [1, 2], hlOut: [2, 3, 4, 5, 9] },
    )}
${box('Three numbers to remember', '<b>0 → 16</b> (lazy on first <code class="i">put</code>) · <b>0.75</b> load factor (doubles at 13th and 25th; pre-size if storing 10,000 entries) · <b>&gt; 8</b> entries &amp; table <b>≥ 64</b> → red-black tree.', 'xanh')}`,
  },

  {
    t: 'equals & hashCode: the contract, broken twice',
    body: `${box('The contract', 'If <code class="i">a.equals(b)</code> is true, then <code class="i">a.hashCode() == b.hashCode()</code> <b>must</b> be true. Hash picks the bucket; <code class="i">equals</code> confirms the match.', 'lam')}
${brokenContract()}
${box('The clean fix (Lesson 1.1)', 'Use a Java <b>record</b>: consistent <code class="i">equals</code>/<code class="i">hashCode</code> generated automatically, and no setters to mutate the key.', 'xanh')}`,
  },

  {
    t: 'Breaking equals/hashCode — real run & JPA trap',
    body: `${runJava(
`static class LabNoHash {                         // has equals, FORGOT hashCode
    final String name; LabNoHash(String n) { name = n; }
    @Override public boolean equals(Object o) {
        return o instanceof LabNoHash l && l.name.equals(name);
    }
}
record Lab(String name) {}                       // immutable + consistent
// MutableLab has equals & hashCode, but name can change after add():
var key = new MutableLab("Lab AI"); s3.add(key);
key.name = "Lab AI 2";`,
`$ java EqHash.java
quên hashCode: size = 2, contains = false
record      : size = 1, contains = true
đổi khoá    : contains(chính nó) = false, size = 1, remove = false`,
      { sm: true, hl: [1, 7, 10], hlOut: [2, 3, 4] },
    )}
${box('Trap for Chapter 6 — JPA entities', 'Do <b>not</b> base an entity’s <code class="i">equals</code>/<code class="i">hashCode</code> on a DB-generated <code class="i">id</code>: before save it is <code class="i">null</code>, after save it changes — the exact “changed key” bug in a <code class="i">HashSet</code>. Use a natural business key (or id-equals + constant hash). Lombok’s <code class="i">@Data</code> gets this wrong.', 'do2')}`,
  },

  {
    t: 'Hacker’s corner — HashDoS (28C3, December 2011)',
    body: `${box('oCERT-2011-003 (Klink & Wälde, 28 Dec 2011)', 'Web frameworks put HTTP request params into hash tables. One POST with colliding parameter names kept PHP, ASP.NET, Python, Ruby, and Java servers busy for <b>minutes</b>.', 'do2')}
${runJava(
`// 2^k strings with the SAME hashCode, built from "Aa"/"BB" (both = 2112)
static List<String> colliding(int k) {
    List<String> out = new ArrayList<>(List.of(""));
    for (int i = 0; i < k; i++) {
        List<String> next = new ArrayList<>();
        for (String s : out) { next.add(s + "Aa"); next.add(s + "BB"); }
        out = next;
    }
    return out;
}`,
`$ java HashDos.java
65536 chuỗi, số hashCode khác nhau = 1  (ví dụ AaAaAaAaAaAaAaAaAaAaAaAaAaAaAaAa, …)
65 536 chuỗi thường       :      8.4 ms
65 536 chuỗi cùng hashCode :     29.9 ms  (bucket thành cây đỏ-đen vì String là Comparable)
20 000 Integer thường      :      1.6 ms
20 000 BadKey cùng hashCode:    846.8 ms  (không so sánh được ⇒ dò tuyến tính)`,
      { sm: true, hl: [6], hlOut: [4, 6] },
    )}`,
  },

  {
    t: 'How Java 8 & Tomcat defend against HashDoS',
    body: `${treeifySvg()}
${two(
  box('Server & Spring limits', 'Tomcat limits params per request (<code class="i">maxParameterCount</code>: 10,000 in 2012 fix → <b>1,000 by default in Tomcat 11 / Spring Boot 4</b>). Keep <code class="i">spring.servlet.multipart.*</code> and JSON size limits enabled.', 'lam'),
  box('Safe map keys in your code', 'Use <code class="i">String</code>, <code class="i">Long</code>, or <code class="i">record</code> keys for user input. <b>Never</b> write a <code class="i">hashCode()</code> that returns a constant — non-<code class="i">Comparable</code> keys still fall back to O(n).', 'xanh'),
)}`,
  },

  {
    t: 'Immutable collections & the Arrays.asList trap',
    body: `${runJava(
`List.of("Lab AI").add("x");             // throws UnsupportedOperationException
List.of("Lab AI", null);                // throws NullPointerException

var arr  = new String[] {"Lab AI", "Lab IoT"};
var view = Arrays.asList(arr);          // fixed-size VIEW backed by arr
view.set(0, "Lab Mạng");                // writes through to arr!
view.add("x");                          // throws UnsupportedOperationException`,
`$ java Bat.java
List.of(..).add      -> UnsupportedOperationException
List.of(.., null)    -> NullPointerException
Arrays.asList.set    -> mảng gốc giờ là [Lab Mạng, Lab IoT]
Arrays.asList.add    -> UnsupportedOperationException`,
      { sm: true, hl: [2, 5, 6], hlOut: [2, 3, 4] },
    )}
${vsd(
  `<p style="font-size:20px;margin:0"><b>Arrays.asList(arr)</b></p><p style="font-size:19px;margin:4px 0 0">Fixed-size <i>view</i> of the array: <code class="i">set()</code> mutates the original array, while <code class="i">add()</code> fails at runtime.</p>`,
  `<p style="font-size:20px;margin:0"><b>List.of / Set.of / Map.of</b></p><p style="font-size:19px;margin:4px 0 0">Truly immutable and <b>null-hostile</b>. Ideal for constants and safe return values.</p>`,
  '⚠ Fixed-size view',
  '✓ Truly immutable',
)}`,
  },

  {
    t: 'Classic traps: for-each removal & Map.of order',
    body: `${runJava(
`var bookings = new ArrayList<>(List.of("b1-cancelled", "b2", "b3-cancelled", "b4"));
for (String b : bookings)
    if (b.endsWith("cancelled")) bookings.remove(b);   // fails even on 1 thread!
bookings.removeIf(b -> b.endsWith("cancelled"));       // safe & one line

Map.of("Alpha", 1, "Beta", 2, "Gamma", 3,
       "Delta", 4, "Omega", 5).keySet();               // random order per JVM run`,
`xoá trong for-each   -> ConcurrentModificationException
removeIf             -> [b2, b4]
Map.of thứ tự        -> [Delta, Beta, Omega, Alpha, Gamma]
$ java Bat.java | tail -1      # same program, new JVM
Map.of thứ tự        -> [Alpha, Omega, Beta, Delta, Gamma]`,
      { sm: true, hl: [3, 4, 6], hlOut: [1, 3, 5] },
    )}
${vsd(
  `<p style="font-size:19px;margin:0">Removing inside <code class="i">for-each</code> throws <b>ConcurrentModificationException</b> (fail-fast). Relying on <code class="i">Map.of</code>/<code class="i">Set.of</code> order breaks across JVM restarts.</p>`,
  `<p style="font-size:19px;margin:0">Use <b><code class="i">removeIf(…)</code></b> or <code class="i">Iterator.remove()</code>. When order reaches JSON responses or tests, use <b><code class="i">LinkedHashMap</code></b> or sort explicitly.</p>`,
)}`,
  },

  {
    t: 'Choosing a Map: HashMap, LinkedHashMap, TreeMap',
    body: `${bang(
      ['Map class', 'Key order', 'Lookup', 'Use when'],
      [
        ['<code class="i">HashMap</code>', 'None promised', 'O(1) avg', 'Default key → value lookup'],
        ['<code class="i">LinkedHashMap</code>', 'Insertion or access', 'O(1) avg', 'Stable JSON / test order, LRU cache'],
        ['<code class="i">TreeMap</code>', 'Sorted by key', 'O(log n)', 'Sorted output, range queries (<code class="i">floor</code>/<code class="i">ceiling</code>)'],
      ],
      { crit: true, co: 20 },
    )}
${term(`$ java Maps.java    # inserted: Robot, Mạng, AI, IoT, Đồ hoạ
HashMap       [AI, Đồ hoạ, Mạng, Robot, IoT]
LinkedHashMap [Robot, Mạng, AI, IoT, Đồ hoạ]
TreeMap       [AI, IoT, Mạng, Robot, Đồ hoạ]`, { sm: true, hl: [4] })}
${box('Vietnamese sorting pitfall', '<code class="i">TreeMap</code> put <b>"Đồ hoạ"</b> <i>last</i>: <code class="i">String.compareTo</code> compares Unicode code points, and <code class="i">Đ</code> (U+0110) comes after all ASCII letters. For user-facing Vietnamese names, use <code class="i">Collator.getInstance(Locale.forLanguageTag("vi"))</code> — or PostgreSQL Vietnamese collation.', 'do2')}`,
  },

  {
    t: 'Map superpowers: 6-line LRU cache & TreeMap ranges',
    body: `${two(
      cot(
        java(
`class Lru<K,V> extends LinkedHashMap<K,V> {
  final int max;
  Lru(int m) { super(16, 0.75f, true); max = m; }
  @Override protected boolean removeEldestEntry(
      Map.Entry<K,V> e) { return size() > max; }
}`, { sm: true, hl: [3, 4] }),
        term(
`LRU(2) [lab:1, lab:3]
# lab:2 lâu nhất không dùng ⇒ bị đẩy`, { sm: true, title: 'LRU cache (Ch. 13 → Redis)' }),
      ),
      cot(
        java(
`var before = day.floorEntry(req[0]); // <= start
var after  = day.ceilingKey(req[0]); // >= start
boolean clash =
  (before != null && before.getValue().isAfter(req[0]))
  || (after != null && after.isBefore(req[1]));`, { sm: true, hl: [1, 2] }),
        term(
`đặt 09:30–11:00 : TRÙNG
đặt 10:00–12:00 : được
đặt 12:00–13:30 : TRÙNG`, { sm: true, title: 'TreeMap O(log n) overlap (Ch. 7 → SQL)' }),
      ),
    )}
${roomSchedule()}`,
  },

  {
    t: 'Choosing a collection — & coming from JavaScript',
    body: `${pickCollection()}
${box('🔁 Coming from Node.js / JavaScript?', 'JavaScript has one array type (dense when possible) and <code class="i">Map</code>/<code class="i">Set</code> that always keep insertion order and compare object keys by <b>identity</b> — no way to plug in your own <code class="i">hashCode</code>. In Java, you decide ordering and equality explicitly by picking the class.', 'lam')}`,
  },

  {
    t: 'What the interviewer will ask',
    giua: true,
    body: steps([
      '<b>“How does HashMap work internally?”</b> — Bucket array, <code class="i">spread(h) &amp; (n − 1)</code>, chain + <code class="i">equals</code>, resize ×2 at 0.75, bucket &gt; 8 (table ≥ 64) → red-black tree. O(1) average.',
      '<b>“Override equals without hashCode?”</b> — Equal objects land in different buckets; <code class="i">HashSet</code> keeps duplicates and lookups fail.',
      '<b>“ArrayList or LinkedList?”</b> — <code class="i">ArrayList</code> almost always (O(1) random get, cache-friendly); <code class="i">ArrayDeque</code> for both ends.',
      '<b>“Is HashMap thread-safe? What instead?”</b> — No. Use <code class="i">ConcurrentHashMap</code>, not <code class="i">Hashtable</code> or <code class="i">synchronizedMap</code> (Chapter 2).',
      '<b>“Why should a map key be immutable?”</b> — Mutating it changes its hash; the entry is stranded in the old bucket — unfindable and unremovable.',
    ]) + box('Interview tip', 'Mention <b>real numbers</b> (0.75 load factor, treeify threshold 8 / capacity 64, 18× middle-insert measurement) — it immediately separates understanding from memorised buzzwords.', 'xanh'),
  },

  {
    t: 'Exercise: count & sort Vietnamese lab bookings',
    body: `<ol style="font-size:20px;gap:4px">
  <li>Count 10 <code class="i">(student, lab)</code> bookings with <code class="i">Map.merge</code>, sorted in Vietnamese (<code class="i">TreeMap</code> + <code class="i">Collator</code>).</li>
  <li>Write mutable <code class="i">StudentKey</code> with <code class="i">equals</code> only → see <code class="i">HashSet</code> duplicates → fix with a <code class="i">record</code>.</li>
  <li>Benchmark <code class="i">ArrayDeque.addFirst</code> (20,000 items) in <code class="i">ListPerf</code> and compare with both lists.</li>
</ol>
${runJava(
`record Booking(String student, String lab) {}
var bookings = List.of(new Booking("An", "Mạng"), new Booking("Bình", "Đồ hoạ"),
    new Booking("Chi", "Cơ khí"), new Booking("Dũng", "Mạng"),
    new Booking("Em", "AI"), new Booking("Giang", "Đồ hoạ"));
var counts = new TreeMap<String, Integer>(Collator.getInstance(Locale.forLanguageTag("vi")));
for (var b : bookings) counts.merge(b.lab(), 1, Integer::sum);
System.out.println(counts);`,
`$ java Practice15.java
{AI=1, Cơ khí=1, Đồ hoạ=2, Mạng=2}`,
      { sm: true, hl: [5, 6], hlOut: [2] },
    )}
${box('Step 1 takeaway', '<code class="i">merge(key, 1, Integer::sum)</code> replaces get/null-check/put in one line. Vietnamese <code class="i">Collator</code> places <b>Đồ hoạ</b> right after <b>Cơ khí</b>, not at the end.', 'xanh')}`,
  },

  {
    t: 'Check yourself',
    to: true,
    giua: true,
    body: `<ol>
  <li>Why was <code class="i">LinkedList</code> 18× slower for middle inserts — and what fits both ends?</li>
  <li>What happens in a <code class="i">HashSet</code> if you mutate a key’s <code class="i">hashCode</code> field after adding it?</li>
  <li>How does Java 8+ defend <code class="i">HashMap</code> against HashDoS — and why was <code class="i">BadKey</code> still &gt;500× slower?</li>
</ol>
${box('Answers', '1) LinkedList walks node by node to the middle; ArrayList copies memory in one block. Use <code class="i">ArrayDeque</code> for both ends. 2) Its hash changes, so lookups check the wrong bucket — stranded leak (<code class="i">remove = false</code>). 3) Buckets &gt; 8 (table ≥ 64) become red-black trees (JEP 180), but only for <code class="i">Comparable</code> keys.', 'xanh')}`,
  },

  {
    t: 'Summary',
    to: true,
    giua: true,
    body: `<ul>
  <li>Default to <b>ArrayList</b>, <b>HashMap</b>, <b>HashSet</b>; use <code class="i">Linked*</code>/<code class="i">Tree*</code> only when needed</li>
  <li><b>HashMap</b> = buckets + spread hash + <code class="i">equals</code>; resizes at <b>0.75</b>; trees at &gt;8 / ≥64</li>
  <li><b>equals</b> &amp; <b>hashCode</b> go together; immutable keys → use a <code class="i">record</code></li>
  <li><code class="i">List.of</code> rejects <code class="i">null</code>; <code class="i">Map.of</code> order is random; use <code class="i">removeIf</code></li>
  <li>Stop <b>HashDoS</b> with request limits (<code class="i">maxParameterCount</code>) &amp; <code class="i">Comparable</code> keys</li>
</ul>
${box('Go deeper & next', 'Read <b>JEP 180</b> and the <b>28C3 HashDoS</b> talk (oCERT-2011-003). Finish the 25-minute Java 21 practice before continuing Chapter 1.', 'lam')}`,
  },
]);
