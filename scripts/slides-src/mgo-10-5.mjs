/**
 * mgo-10-5 — MongoDB · Chapter 10 — Operations · Lesson 10.5 "Change streams, time series collections and GridFS".
 * Source: ngu-canh/bai-web.html (MongoDB 8.0 lab outputs copied verbatim where measured; long tokens/lines shortened with …).
 */
import { lamDeck, mongosh, js, term, runMongo, bang, two, cot, box, steps, icards, iconSvg, flow, vsd, c, cap } from './_mgo-chung.mjs';

export const deck = {
  key: 'mgo-10-5',
  code: 'MGO 10.5',
  title: 'Change streams, time series collections & GridFS',
  sub: 'Real-time oplog feeds, columnar sensor buckets, and chunked files past 16 MiB',
};

const icoStream = iconSvg('<path d="M4.9 19.1C1 15.2 1 8.8 4.9 4.9M7.8 16.2c-2.3-2.3-2.3-6.1 0-8.4M19.1 4.9c3.9 3.9 3.9 10.3 0 14.2M16.2 7.8c2.3 2.3 2.3 6.1 0 8.4"/><circle cx="12" cy="12" r="2"/>', '#336791', 42);
const icoTs = iconSvg('<path d="M3 3v18h18"/><path d="M7 15l4-5 4 3 5-7"/>', '#2f7d4f', 42);
const icoGrid = iconSvg('<rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/>', '#e08a1e', 42);

/* Slide 3: Three everyday analogies side by side. */
const analogies = () => `<svg viewBox="0 0 1110 296" width="1110" height="296" font-family="Arial">
  <!-- Panel 1: Change stream = CCTV tape -->
  <rect x="0" y="4" width="350" height="288" rx="14" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <text x="175" y="36" text-anchor="middle" font-size="21" font-weight="800" fill="#245077">Change stream</text>
  <text x="175" y="61" text-anchor="middle" font-size="17" fill="#555">= shop CCTV tape (oplog)</text>
  <rect x="25" y="84" width="300" height="54" rx="8" fill="#fff" stroke="#336791" stroke-width="2"/>
  <line x1="100" y1="84" x2="100" y2="138" stroke="#336791" stroke-width="1.5"/>
  <line x1="175" y1="84" x2="175" y2="138" stroke="#336791" stroke-width="1.5"/>
  <line x1="250" y1="84" x2="250" y2="138" stroke="#336791" stroke-width="1.5"/>
  <rect x="176" y="85" width="73" height="52" fill="#fff3c4"/>
  <text x="62" y="117" text-anchor="middle" font-size="16" font-family="Menlo,monospace" fill="#555">#101</text>
  <text x="137" y="117" text-anchor="middle" font-size="16" font-family="Menlo,monospace" fill="#555">#102</text>
  <text x="212" y="117" text-anchor="middle" font-size="16" font-family="Menlo,monospace" font-weight="700" fill="#b85a2b">#103</text>
  <text x="287" y="117" text-anchor="middle" font-size="16" font-family="Menlo,monospace" fill="#555">#104</text>
  <path d="M212,174 L212,146" stroke="#c0392b" stroke-width="3"/>
  <path d="M204,154 L212,141 L220,154 z" fill="#c0392b"/>
  <text x="212" y="196" text-anchor="middle" font-size="16" font-weight="700" fill="#c0392b">resume token</text>
  <text x="175" y="236" text-anchor="middle" font-size="16" fill="#404040">Rewind to the frame last watched,</text>
  <text x="175" y="260" text-anchor="middle" font-size="16" fill="#404040">until old tape gets overwritten.</text>

  <!-- Panel 2: Time series = Machine logbook -->
  <rect x="380" y="4" width="350" height="288" rx="14" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="555" y="36" text-anchor="middle" font-size="21" font-weight="800" fill="#1f6b40">Time series collection</text>
  <text x="555" y="61" text-anchor="middle" font-size="17" fill="#555">= machine logbook page</text>
  <rect x="430" y="82" width="250" height="114" rx="8" fill="#fff" stroke="#2f7d4f" stroke-width="2"/>
  <rect x="430" y="82" width="250" height="32" rx="8" fill="#2f7d4f"/>
  <text x="555" y="104" text-anchor="middle" font-size="16" font-weight="700" fill="#fff">KHO-1 · 1 bucket page</text>
  <text x="555" y="138" text-anchor="middle" font-size="16" font-family="Menlo,monospace" fill="#333">00:00   20.1 °C</text>
  <text x="555" y="162" text-anchor="middle" font-size="16" font-family="Menlo,monospace" fill="#333">00:01   20.2 °C</text>
  <text x="555" y="186" text-anchor="middle" font-size="16" font-family="Menlo,monospace" fill="#2f7d4f" font-weight="700">… 1,000 rows</text>
  <text x="555" y="236" text-anchor="middle" font-size="16" fill="#404040">One page per sensor &amp; window,</text>
  <text x="555" y="260" text-anchor="middle" font-size="16" fill="#404040">not 1,000 loose paper sheets.</text>

  <!-- Panel 3: GridFS = Poster cut into A4 -->
  <rect x="760" y="4" width="350" height="288" rx="14" fill="#fff7ef" stroke="#e08a1e" stroke-width="2.5"/>
  <text x="935" y="36" text-anchor="middle" font-size="21" font-weight="800" fill="#b85a2b">GridFS</text>
  <text x="935" y="61" text-anchor="middle" font-size="17" fill="#555">= poster cut into A4 sheets</text>
  <rect x="815" y="82" width="114" height="44" rx="6" fill="#fff" stroke="#e08a1e" stroke-width="2" stroke-dasharray="5 3"/>
  <rect x="941" y="82" width="114" height="44" rx="6" fill="#fff" stroke="#e08a1e" stroke-width="2" stroke-dasharray="5 3"/>
  <rect x="815" y="134" width="114" height="44" rx="6" fill="#fff" stroke="#e08a1e" stroke-width="2" stroke-dasharray="5 3"/>
  <rect x="941" y="134" width="114" height="44" rx="6" fill="#fff3c4" stroke="#e08a1e" stroke-width="2" stroke-dasharray="5 3"/>
  <text x="872" y="110" text-anchor="middle" font-size="16" font-family="Menlo,monospace" fill="#b85a2b">255 KiB</text>
  <text x="998" y="110" text-anchor="middle" font-size="16" font-family="Menlo,monospace" fill="#b85a2b">255 KiB</text>
  <text x="872" y="162" text-anchor="middle" font-size="16" font-family="Menlo,monospace" fill="#b85a2b">255 KiB</text>
  <text x="998" y="162" text-anchor="middle" font-size="16" font-family="Menlo,monospace" fill="#b85a2b">tail</text>
  <text x="935" y="202" text-anchor="middle" font-size="16" font-weight="700" fill="#b85a2b">fits 16 MiB folders</text>
  <text x="935" y="236" text-anchor="middle" font-size="16" fill="#404040">Works in MongoDB, though a</text>
  <text x="935" y="260" text-anchor="middle" font-size="16" fill="#404040">poster tube (S3/R2) wins often.</text>
</svg>`;

/* Slide 4: Change stream 4-stage flow from write to consumer. */
const csFlow = () => `<svg viewBox="0 0 1110 210" width="1110" height="210" font-family="Arial">
  <defs><marker id="csA" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#b85a2b"/></marker></defs>
  <rect x="2" y="10" width="248" height="190" rx="12" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <text x="126" y="44" text-anchor="middle" font-size="20" font-weight="800" fill="#245077">1. Write</text>
  <text x="126" y="84" text-anchor="middle" font-size="16" fill="#333">insert / update / delete</text>
  <text x="126" y="112" text-anchor="middle" font-size="16" fill="#333">commits on primary</text>
  <text x="126" y="162" text-anchor="middle" font-size="16" fill="#666">same write API waited for</text>

  <line x1="252" y1="105" x2="285" y2="105" stroke="#b85a2b" stroke-width="3" marker-end="url(#csA)"/>

  <rect x="289" y="10" width="248" height="190" rx="12" fill="#fff7ef" stroke="#e08a1e" stroke-width="2.5"/>
  <text x="413" y="44" text-anchor="middle" font-size="20" font-weight="800" fill="#b85a2b">2. Oplog</text>
  <text x="413" y="84" text-anchor="middle" font-size="16" fill="#333">entry with timestamp</text>
  <text x="413" y="112" text-anchor="middle" font-size="16" fill="#333">appended to capped log</text>
  <text x="413" y="162" text-anchor="middle" font-size="16" fill="#666">time window (~5 h on lab)</text>

  <line x1="539" y1="105" x2="572" y2="105" stroke="#b85a2b" stroke-width="3" marker-end="url(#csA)"/>

  <rect x="576" y="10" width="248" height="190" rx="12" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="700" y="44" text-anchor="middle" font-size="20" font-weight="800" fill="#1f6b40">3. Change stream</text>
  <text x="700" y="84" text-anchor="middle" font-size="16" fill="#333">$changeStream cursor</text>
  <text x="700" y="112" text-anchor="middle" font-size="16" fill="#333">+ your $match / $project</text>
  <text x="700" y="162" text-anchor="middle" font-size="16" fill="#1f6b40" font-weight="700">majority-committed only</text>

  <line x1="826" y1="105" x2="859" y2="105" stroke="#b85a2b" stroke-width="3" marker-end="url(#csA)"/>

  <rect x="863" y="10" width="245" height="190" rx="12" fill="#fffaf5" stroke="#b85a2b" stroke-width="2.5"/>
  <text x="985" y="44" text-anchor="middle" font-size="20" font-weight="800" fill="#b85a2b">4. Your process</text>
  <text x="985" y="84" text-anchor="middle" font-size="16" fill="#333">handles each event,</text>
  <text x="985" y="112" text-anchor="middle" font-size="16" fill="#333">then stores e._id</text>
  <text x="985" y="162" text-anchor="middle" font-size="16" fill="#b85a2b" font-weight="700">crash → resumeAfter</text>
</svg>`;

/* Slide 7: Crash and resume timeline. */
const crashResume = () => `<svg viewBox="0 0 1110 132" width="1110" height="132" font-family="Arial">
  <defs><marker id="crA" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#b85a2b"/></marker></defs>
  <rect x="2" y="4" width="376" height="124" rx="12" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="190" y="32" text-anchor="middle" font-size="18" font-weight="800" fill="#1f6b40">Run 1 · listening (6 s)</text>
  <text x="190" y="60" text-anchor="middle" font-size="16" fill="#333">✓ +9001, +9002, 9001 → SHIPPED</text>
  <text x="190" y="85" text-anchor="middle" font-size="16" fill="#666">✗ delete 9002 &amp; KH0001 dropped</text>
  <text x="190" y="112" text-anchor="middle" font-size="16" font-weight="700" fill="#1f6b40">saves token → exits</text>

  <line x1="380" y1="66" x2="412" y2="66" stroke="#b85a2b" stroke-width="3" marker-end="url(#crA)"/>

  <rect x="416" y="4" width="286" height="124" rx="12" fill="#fdf0ee" stroke="#c0392b" stroke-width="2.5"/>
  <text x="559" y="32" text-anchor="middle" font-size="18" font-weight="800" fill="#a52a1d">Process DOWN</text>
  <text x="559" y="62" text-anchor="middle" font-size="16" fill="#333">Shop keeps taking orders:</text>
  <text x="559" y="88" text-anchor="middle" font-size="16" font-weight="700" fill="#a52a1d">+9003, +9004 written</text>
  <text x="559" y="112" text-anchor="middle" font-size="16" fill="#666">recorded in the oplog</text>

  <line x1="704" y1="66" x2="736" y2="66" stroke="#b85a2b" stroke-width="3" marker-end="url(#crA)"/>

  <rect x="740" y="4" width="368" height="124" rx="12" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <text x="924" y="32" text-anchor="middle" font-size="18" font-weight="800" fill="#245077">Run 2 · resumeAfter(token)</text>
  <text x="924" y="62" text-anchor="middle" font-size="16" fill="#333">Server replays from saved point:</text>
  <text x="924" y="88" text-anchor="middle" font-size="16" font-weight="700" fill="#245077">✓ +9003, +9004 delivered</text>
  <text x="924" y="112" text-anchor="middle" font-size="16" fill="#1f6b40">0 lost · 0 earlier events repeated</text>
</svg>`;

/* Slide 11: Scaled bar comparison for 432,000 sensor readings. */
const tsBars = () => `<svg viewBox="0 0 1110 166" width="1110" height="166" font-family="Arial">
  <text x="0" y="44" font-size="19" font-weight="800" fill="#a52a1d">nhiet_thuong</text>
  <text x="0" y="68" font-size="16" fill="#666">432,000 docs</text>
  <rect x="180" y="20" width="249" height="44" rx="6" fill="#e08a1e"/>
  <text x="304" y="48" text-anchor="middle" font-size="16" font-weight="700" fill="#fff">8.3 MiB data</text>
  <rect x="433" y="20" width="333" height="44" rx="6" fill="#c0392b"/>
  <text x="599" y="48" text-anchor="middle" font-size="16" font-weight="700" fill="#fff">11.1 MiB _id index</text>
  <text x="782" y="49" font-size="18" font-weight="800" fill="#a52a1d">= 19.4 MiB total</text>

  <text x="0" y="122" font-size="19" font-weight="800" fill="#1f6b40">nhiet_ts</text>
  <text x="0" y="146" font-size="16" fill="#666">440 buckets</text>
  <rect x="180" y="98" width="18" height="44" rx="4" fill="#2f7d4f"/>
  <rect x="200" y="98" width="5" height="44" rx="2" fill="#336791"/>
  <text x="220" y="126" font-size="18" font-weight="800" fill="#1f6b40">0.6 MiB data + 0.1 MiB index = 0.7 MiB  (&gt;10× smaller on disk)</text>
</svg>`;

/* Slide 12: Anatomy of one time series bucket. */
const bucketSvg = () => `<svg viewBox="0 0 530 336" width="530" height="336" font-family="Arial">
  <rect x="4" y="4" width="522" height="328" rx="14" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="265" y="34" text-anchor="middle" font-size="19" font-weight="800" fill="#1f6b40">One bucket in system.buckets.nhiet_ts</text>

  <rect x="22" y="48" width="486" height="52" rx="8" fill="#eef4fa" stroke="#336791" stroke-width="2"/>
  <text x="38" y="80" font-size="17" font-family="Menlo,monospace" fill="#245077" font-weight="700">meta: { id: 'KHO-1', khu: 'Hà Nội' }</text>

  <rect x="22" y="112" width="486" height="76" rx="8" fill="#fff7ef" stroke="#e08a1e" stroke-width="2"/>
  <text x="38" y="140" font-size="17" font-weight="800" fill="#b85a2b">control · min / max / count: 1,000</text>
  <text x="38" y="170" font-size="16" font-family="Menlo,monospace" fill="#333">luc: 00:00 → 16:39 · doC: 20 → 29.5</text>

  <rect x="22" y="200" width="486" height="114" rx="8" fill="#fff" stroke="#2f7d4f" stroke-width="2"/>
  <text x="38" y="226" font-size="17" font-weight="800" fill="#1f6b40">data — compressed per column:</text>
  <rect x="36" y="238" width="136" height="62" rx="8" fill="#eef4fa" stroke="#336791" stroke-width="1.5"/>
  <text x="104" y="264" text-anchor="middle" font-size="17" font-weight="700" fill="#245077">luc</text>
  <text x="104" y="288" text-anchor="middle" font-size="16" fill="#555">timestamps</text>

  <rect x="186" y="238" width="166" height="62" rx="8" fill="#d8f3e2" stroke="#2f7d4f" stroke-width="2"/>
  <text x="269" y="264" text-anchor="middle" font-size="17" font-weight="800" fill="#1f6b40">doC (Binary)</text>
  <text x="269" y="288" text-anchor="middle" font-size="16" fill="#1f6b40">2,515 bytes</text>

  <rect x="366" y="238" width="128" height="62" rx="8" fill="#fff7ef" stroke="#e08a1e" stroke-width="1.5"/>
  <text x="430" y="264" text-anchor="middle" font-size="17" font-weight="700" fill="#b85a2b">_id</text>
  <text x="430" y="288" text-anchor="middle" font-size="16" fill="#555">ObjectIds</text>
</svg>`;

/* Slide 15: GridFS splitting a 5,000,000-byte file into fs.files + 20 fs.chunks. */
const gridfsSvg = () => `<svg viewBox="0 0 1110 162" width="1110" height="162" font-family="Arial">
  <defs><marker id="gfA" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#b85a2b"/></marker></defs>
  <rect x="2" y="6" width="256" height="150" rx="12" fill="#fff7ef" stroke="#e08a1e" stroke-width="2.5"/>
  <text x="130" y="38" text-anchor="middle" font-size="21" font-weight="800" fill="#b85a2b">hoa-don.pdf</text>
  <text x="130" y="68" text-anchor="middle" font-size="18" font-family="Menlo,monospace" fill="#333">5,000,000 bytes</text>
  <rect x="20" y="90" width="220" height="46" rx="8" fill="#fdf0ee" stroke="#c0392b" stroke-width="2"/>
  <text x="130" y="119" text-anchor="middle" font-size="16" font-weight="700" fill="#a52a1d">BSON max = 16 MiB</text>

  <line x1="262" y1="81" x2="346" y2="81" stroke="#b85a2b" stroke-width="3" marker-end="url(#gfA)"/>
  <text x="304" y="62" text-anchor="middle" font-size="16" fill="#b85a2b" font-weight="700">splits into</text>
  <text x="304" y="106" text-anchor="middle" font-size="16" fill="#555">255 KiB</text>

  <rect x="354" y="6" width="322" height="150" rx="12" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <text x="515" y="36" text-anchor="middle" font-size="20" font-weight="800" fill="#245077">fs.files (1 doc)</text>
  <text x="372" y="68" font-size="16" font-family="Menlo,monospace" fill="#333">filename: '/tmp/hoa-don.pdf'</text>
  <text x="372" y="96" font-size="16" font-family="Menlo,monospace" fill="#333">length: 5,000,000</text>
  <text x="372" y="124" font-size="16" font-family="Menlo,monospace" fill="#333">chunkSize: 261,120 (255 KiB)</text>

  <text x="701" y="90" text-anchor="middle" font-size="28" font-weight="800" fill="#b85a2b">+</text>

  <rect x="726" y="6" width="382" height="150" rx="12" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="917" y="36" text-anchor="middle" font-size="20" font-weight="800" fill="#1f6b40">fs.chunks (20 docs)</text>
  <rect x="744" y="52" width="202" height="56" rx="8" fill="#fff" stroke="#2f7d4f" stroke-width="2"/>
  <text x="845" y="75" text-anchor="middle" font-size="16" font-weight="700" fill="#1f6b40">n: 0 … 18 (19 full)</text>
  <text x="845" y="98" text-anchor="middle" font-size="16" font-family="Menlo,monospace" fill="#333">261,120 B each</text>
  <rect x="958" y="52" width="134" height="56" rx="8" fill="#fff3c4" stroke="#e08a1e" stroke-width="2"/>
  <text x="1025" y="75" text-anchor="middle" font-size="16" font-weight="700" fill="#b85a2b">n: 19 (last)</text>
  <text x="1025" y="98" text-anchor="middle" font-size="16" font-family="Menlo,monospace" fill="#333">38,720 B</text>
  <text x="917" y="139" text-anchor="middle" font-size="16" font-weight="700" fill="#1f6b40">19 × 261,120 + 38,720 = 5,000,000 B</text>
</svg>`;

/* Slide 17: Two attacker leak paths (broad watch + lingering pre-images). */
const securitySvg = () => `<svg viewBox="0 0 1110 182" width="1110" height="182" font-family="Arial">
  <defs><marker id="secA" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#c0392b"/></marker></defs>
  <rect x="2" y="4" width="538" height="174" rx="12" fill="#fdf0ee" stroke="#c0392b" stroke-width="2.5"/>
  <text x="271" y="34" text-anchor="middle" font-size="19" font-weight="800" fill="#a52a1d">Leak 1 · Over-privileged client.watch()</text>
  <rect x="18" y="54" width="144" height="64" rx="8" fill="#fff" stroke="#c0392b" stroke-width="2"/>
  <text x="90" y="82" text-anchor="middle" font-size="16" font-weight="700" fill="#333">Every write</text>
  <text x="90" y="105" text-anchor="middle" font-size="16" fill="#666">hashes · PII</text>
  <line x1="164" y1="86" x2="196" y2="86" stroke="#c0392b" stroke-width="3" marker-end="url(#secA)"/>
  <rect x="200" y="54" width="150" height="64" rx="8" fill="#fff" stroke="#c0392b" stroke-width="2"/>
  <text x="275" y="82" text-anchor="middle" font-size="16" font-weight="700" fill="#a52a1d">client.watch()</text>
  <text x="275" y="105" text-anchor="middle" font-size="16" fill="#666">whole cluster</text>
  <line x1="352" y1="86" x2="384" y2="86" stroke="#c0392b" stroke-width="3" marker-end="url(#secA)"/>
  <rect x="388" y="54" width="136" height="64" rx="8" fill="#f9d6d2" stroke="#c0392b" stroke-width="2"/>
  <text x="456" y="82" text-anchor="middle" font-size="16" font-weight="800" fill="#a52a1d">Stolen cred</text>
  <text x="456" y="105" text-anchor="middle" font-size="16" fill="#a52a1d">sees all!</text>
  <text x="271" y="156" text-anchor="middle" font-size="16" fill="#555">One broad listener credential exposes every collection.</text>

  <rect x="570" y="4" width="538" height="174" rx="12" fill="#fff7ef" stroke="#e08a1e" stroke-width="2.5"/>
  <text x="839" y="34" text-anchor="middle" font-size="19" font-weight="800" fill="#b85a2b">Leak 2 · Deleted PII kept in pre-images</text>
  <rect x="586" y="54" width="140" height="64" rx="8" fill="#fff" stroke="#e08a1e" stroke-width="2"/>
  <text x="656" y="82" text-anchor="middle" font-size="16" font-weight="700" fill="#333">User erased</text>
  <text x="656" y="105" text-anchor="middle" font-size="16" fill="#666">deleteOne()</text>
  <line x1="728" y1="86" x2="758" y2="86" stroke="#c0392b" stroke-width="3" marker-end="url(#secA)"/>
  <rect x="762" y="54" width="160" height="64" rx="8" fill="#fff3c4" stroke="#e08a1e" stroke-width="2"/>
  <text x="842" y="82" text-anchor="middle" font-size="16" font-weight="800" fill="#b85a2b">system.preimages</text>
  <text x="842" y="105" text-anchor="middle" font-size="16" fill="#333">old copy stays</text>
  <line x1="924" y1="86" x2="954" y2="86" stroke="#c0392b" stroke-width="3" marker-end="url(#secA)"/>
  <rect x="958" y="54" width="134" height="64" rx="8" fill="#f9d6d2" stroke="#c0392b" stroke-width="2"/>
  <text x="1025" y="82" text-anchor="middle" font-size="16" font-weight="800" fill="#a52a1d">PII lingers!</text>
  <text x="1025" y="105" text-anchor="middle" font-size="16" fill="#a52a1d">until TTL</text>
  <text x="839" y="156" text-anchor="middle" font-size="16" fill="#555">Erased personal data lingers until pre-images expire.</text>
</svg>`;

export const slides = lamDeck({ chuong: 'Chapter 10 — Operations', bai: '10.5' }, [
  {
    cover: true,
    t: 'Change streams,<br>time series &amp; GridFS',
    sub: 'Three specialised MongoDB features — how they work on disk,<br>and where each one stops being the right tool.',
  },

  {
    t: 'What you will get from this lesson',
    giua: true,
    body: `<p style="font-size:23px;margin:0">Three features beyond plain CRUD that appear in real backends within months — and where each stops being the right tool:</p>` +
    icards([
      [icoStream, 'Change streams', 'Notify services the moment an order changes — using the <b>oplog</b>, <b>resume tokens</b>, and optional <b>pre-images</b>.'],
      [icoTs, 'Time series collections', 'Store 432,000 sensor readings in <b>compressed columnar buckets</b> — measured <b>&gt;10× smaller</b> on disk, with TTL.'],
      [icoGrid, 'GridFS', 'Split files past the <b>16 MiB</b> BSON limit into <b>255 KiB chunks</b> — and know when object storage (S3/R2) wins instead.'],
    ], 3, { fs: 20 }) +
    two(
      box('Real lab measurements', 'Every command, storage number, and Error 72 in this lesson ran live on our <b>MongoDB 8.0</b> lab.', 'lam'),
      box('Security &amp; production', 'Spot over-privileged listeners, pre-image PII retention, dual-write bugs, and classic interview traps.', 'xanh'),
    ),
  },

  {
    t: 'Everyday picture first: three analogies',
    body: `${analogies()}
<p style="font-size:22px;margin:0">Each feature solves a real job beyond plain CRUD — and each comes with a built-in boundary you should know before using it in production.</p>
${box('Mental model', '<b>Change stream</b> = numbered CCTV tape · <b>Time series</b> = logbook page per machine · <b>GridFS</b> = A4-sliced poster inside a database folder.', 'lam')}`,
  },

  {
    t: 'Change streams: from write to your process',
    body: `${csFlow()}
<p style="font-size:22px;margin:0">A change stream is an aggregation cursor over the <b>oplog</b> (Lesson 7.1). It emits only <b>majority-committed</b> writes, so your consumer never sees “ghost” events after a rollback.</p>
${two(
  box('Updates send diffs by default', `You get only changed fields in ${c('updateDescription')}. Ask for ${c("fullDocument: 'updateLookup'")} if you need the full doc — at the cost of an extra read that may return a newer version.`, 'lam'),
  box('Deletes send only _id', `Once deleted, the document is gone — you never get its old fields unless you turn on <b>pre-images</b> per collection.`, 'do2'),
)}`,
  },

  {
    t: 'What one change stream event looks like',
    body: runMongo(
`const c = db.orders.watch(); c.tryNext();
db.orders.updateOne({ _id: 5 }, { $set: { status: 'SHIPPED' } });
let e = null; while (!(e = c.tryNext())) sleep(50); c.close(); printjson(e)`,
`{
  _id: { _data: '826B055699000000012B042C0100296E5A1004429228B8A9AE4737BC304D951FAD1A83…' },
  operationType: 'update',
  clusterTime: Timestamp({ t: 1795511961, i: 1 }),
  wallTime: ISODate('2026-11-24T09:19:21.714Z'),
  ns: { db: 'ctshop', coll: 'orders' },
  documentKey: { _id: 5 },
  updateDescription: {
    updatedFields: { status: 'SHIPPED' },
    removedFields: [], truncatedArrays: []
  }
}`, { sm: true, hlOut: [2, 3, 9] }) +
    box('Key fields to remember', `${c('_id')} is the <b>resume token</b> · ${c('ns')} is database + collection · ${c('documentKey')} is the document's ${c('_id')} · ${c('updateDescription')} lists only what changed.`, 'xanh'),
  },

  {
    t: 'A Node listener that survives restarts',
    body: js(
`const pipeline = [
  { $match: { operationType: { $in: ['insert', 'update'] } } },
  { $project: { operationType: 1, 'documentKey._id': 1,
      'fullDocument.status': 1, 'updateDescription.updatedFields': 1 } }
];
const cs = orders.watch(pipeline, { resumeAfter: token ?? undefined });
for await (const e of cs) {
  const detail = e.operationType === 'insert'
    ? \`status=\${e.fullDocument.status}\`
    : JSON.stringify(e.updateDescription.updatedFields);
  console.log(\`  \${e.operationType.padEnd(6)} #\${e.documentKey._id}  \${detail}\`);
  fs.writeFileSync(TOKEN, JSON.stringify(e._id)); // save AFTER handling
}`, { sm: true, hl: [2, 6, 12] }) +
    two(
      box('Filtered on the server', `Only ${c('insert')} and ${c('update')} on ${c('ctshop.orders')} cross the network. Deletes and edits to other collections never reach Node.`, 'lam'),
      box('Save token AFTER handling', `If the process crashes before ${c('writeFileSync')}, the event arrives again on restart — <b>at-least-once</b> delivery instead of silent data loss.`, 'xanh'),
    ),
  },

  {
    t: 'Crash and resume in action (real lab run)',
    body: `${crashResume()}
${term(
`$ node node/theo-doi.mjs 6    # +9001, +9002, 9001→SHIPPED, -9002, KH0001→VIP
bắt đầu nghe từ bây giờ
  insert đơn 9001  status=PAID
  insert đơn 9002  status=PAID
  update đơn 9001  {"status":"SHIPPED"}
--- tiến trình đã tắt; token đã lưu: {"_data":"826B05569D000000012B042C0100296E5A10…
$ mongosh --quiet ctshop … /demo/ghi-don.js   # 2 orders written while NO listener runs
luc-tat: đã ghi 2 đơn (_id 9003–9004)
$ node node/theo-doi.mjs 3
nối lại từ resume token đã lưu
  insert đơn 9003  status=PAID
  insert đơn 9004  status=PAID`, { sm: true, hl: [6, 8, 11, 12] })}
${cap('Exact output from the lab script node/theo-doi.mjs: delete 9002 and customer KH0001 were filtered out; 9003–9004 replayed via resumeAfter.')}`,
  },

  {
    t: 'Production pattern: solving dual writes',
    body: two(
      cot(
        box('1 · At-least-once + idempotent', `A crash between handling and saving the token delivers the event twice. Pass ${c('e._id._data')} (or order id + status) as an <b>idempotency key</b>.`, 'xanh'),
        box('2 · Watch the oplog window', `Down longer than the oplog keeps history (~5 h on lab) ⇒ ${c('ChangeStreamHistoryLost')}. Rebuild via full read, and alert on listener lag.`, 'do2'),
      ),
      js(
`// Email on SHIPPED — driven by stream, not API
const cs = orders.watch([
  { $match: { operationType: 'update',
    'updateDescription.updatedFields.status':
      'SHIPPED' } }
], { resumeAfter: await loadToken() });
for await (const e of cs) {
  await sendEmail(e.documentKey._id,
    { idempotencyKey: e._id._data });
  await saveToken(e._id); // store in MongoDB!
}`, { sm: true, hl: [6, 9, 10] }),
    ) +
    flow([
      { t: 'API writes once', s: 'only to MongoDB orders', mau: '#336791' },
      { t: 'Change stream', s: 'oplog + durable resume token', mau: '#e08a1e' },
      { t: 'Side effects', s: 'email · search · cache · Kafka', mau: '#2f7d4f' },
    ], { h: 112, fs: 21 }) +
    cap("Debezium's MongoDB connector — used in production to stream MongoDB into Kafka — is built directly on change streams."),
  },

  {
    t: 'Deletes carry only _id: enabling pre-images',
    body: two(
      cot(
        mongosh(
`// Default: pre-images OFF
const c = db.orders.watch([], {
  fullDocumentBeforeChange: 'whenAvailable'
});
db.orders.deleteOne({ _id: 9003 });`, { sm: true, hl: [3] }),
        term(
`{
  operationType: 'delete',
  documentKey: { _id: 9003 },
  fullDocumentBeforeChange: null
}`, { sm: true, hl: [4], title: 'before collMod' }),
      ),
      cot(
        mongosh(
`// Enable pre-images on orders (returns ok: 1)
db.runCommand({ collMod: 'orders',
  changeStreamPreAndPostImages: { enabled: true }
});
db.orders.deleteOne({ _id: 9004 });`, { sm: true, hl: [3] }),
        term(
`{
  operationType: 'delete',
  truoc: { _id: 9004, status: 'PAID',
           total: Decimal128('199000') }
}
// 5 pre-image in config.system.preimages`, { sm: true, hl: [3, 6], title: 'after collMod' }),
      ),
    ) +
    box('Trade-off & cleanup', `Pre-images store old versions in ${c('config.system.preimages')} — extra writes and storage on every update/delete. Enable only for collections that need audit or sync, and set ${c('preAndPostImages.expireAfterSeconds')}.`, 'lam'),
  },

  {
    t: 'No replica set, no change stream — & the polling trap',
    body: term(
`$ docker exec mgo-don mongosh --quiet shop --eval 'const c = db.orders.watch(); c.tryNext()'
MongoServerError: The $changeStream stage is only supported on replica sets`, { sm: true, hl: [2], title: 'standalone mongod (no oplog)' }) +
    `<p style="font-size:21px;margin:0">A standalone ${c('mongod')} has <b>no oplog</b> — ${c('$changeStream')} is refused even on a local single-node dev container.</p>` +
    vsd(
      `<ul style="font-size:20px;margin:0">
        <li><b>Misses deletes</b> completely — gone rows vanish silently</li>
        <li>Misses updates that forget to touch ${c('updatedAt')}</li>
        <li>Clock skew / same-ms writes can be skipped</li>
        <li>Every poll fires a query even when nothing changed</li>
      </ul>`,
      `<ul style="font-size:20px;margin:0">
        <li>Captures <b>insert, update, replace, delete</b> in oplog order</li>
        <li>Majority-committed only — no rollback ghosts</li>
        <li>Server-side ${c('$match')} / ${c('$project')}; resumes after crash</li>
        <li>Fall back to polling <b>only</b> if a replica set is impossible</li>
      </ul>`,
      '✗ Trap: polling find({ updatedAt: { $gt: last } })',
      '✓ Right: change stream on a replica set',
    ) +
    box('Local dev vs Atlas', `Run a <b>1-member replica set</b> locally (as in our lab since Lesson 0.2); <b>MongoDB Atlas</b> clusters are always replica sets. Sharded clusters also support change streams.`, 'lam'),
  },

  {
    t: 'Time series collections: 432,000 sensor readings',
    body: runMongo(
`// 10 warehouse sensors × 1 reading/min × 30 days = 432,000 readings (loaded in 12 s)
db.createCollection('nhiet_ts', {
  timeseries: { timeField: 'luc', metaField: 'may', granularity: 'minutes' }
});
db.nhiet_ts.getIndexes().map((i) => JSON.stringify(i.key)); // → [ '{"may":1,"luc":1}' ]`,
`[
  'nhiet_ts     432000 số đo | trên đĩa 0.6 MiB | index 0.1 MiB | 440 bucket',
  'nhiet_thuong 432000 số đo | trên đĩa 8.3 MiB | index 11.1 MiB'
]`, { sm: true, hl: [3], hlOut: [2] }) +
    tsBars() +
    cap('Same 432,000 readings: an automatic compound index { may: 1, luc: 1 } replaces an 11.1 MiB _id index, and disk drops from 8.3 MiB to 0.6 MiB.'),
  },

  {
    t: 'Inside a time series bucket: columnar compression',
    body: two(
      js(
`// One bucket in system.buckets.nhiet_ts
{
  meta: { id: 'KHO-1', khu: 'Hà Nội' },
  control: {
    min: { luc: ISODate('2026-10-01T00:00Z'),
           doC: 20, _id: ObjectId('6b0556…') },
    max: { luc: ISODate('2026-10-01T16:39Z'),
           doC: 29.5, _id: ObjectId('6b0556…') },
    count: 1000
  },
  kieuCotDoC: 'Binary',
  byteCotDoC: 2515   // 1,000 readings ≈ 2.5 KB
}`, { sm: true, hl: [3, 9, 12] }),
      bucketSvg(),
    ) +
    box('Why >10× smaller — & a 9.0 warning', `MongoDB groups up to <b>1,000 readings</b> per sensor+window into 1 bucket and compresses each field as a <b>column</b>. Never build app code on ${c('system.buckets.*')} — MongoDB 9.0 docs say it is going away.`, 'do2'),
  },

  {
    t: 'Querying & explain: how bucket pruning works',
    body: two(
      cot(
        mongosh(
`db.nhiet_ts.aggregate([
  { $match: { 'may.id': 'KHO-7', luc: {
    $gte: ISODate('2026-10-15T00:00+07:00'),
    $lt:  ISODate('2026-10-16T00:00+07:00') } } },
  { $group: { _id: { $dateTrunc: {
    date: '$luc', unit: 'hour', binSize: 6,
    timezone: 'Asia/Ho_Chi_Minh' } },
    tb: { $avg: '$doC' }, max: { $max: '$doC' } } }
]);`, { sm: true, hl: [2, 5] }),
        term(
`{ tu: '15/10 00:00', tb: 27.7, max: 31.2 }
{ tu: '15/10 06:00', tb: 24.2, max: 25.4 }
{ tu: '15/10 12:00', tb: 27.8, max: 31.2 }
{ tu: '15/10 18:00', tb: 31.3, max: 32.4 }`, { sm: true, title: '6-hour averages for KHO-7' }),
      ),
      cot(
        term(
`namespaceThat: 'ch10.system.buckets.nhiet_ts'
giaiDoan: '$cursor → $_internalUnpackBucket'
keHoach: 'CLUSTERED_IXSCAN'
dieuKienVietLai:
  'meta.id, _id, control.min.luc, control.max.luc'
bucketDaDoc: 31
bucketKhop:  3`, { sm: true, hl: [2, 3, 6, 7], title: 'explain("executionStats")' }),
        box('31 buckets vs 1,440 docs', `The planner rewrites your query against ${c('control.min/max.luc')} on the clustered bucket ${c('_id')}, reading <b>31</b> buckets across sensors and unpacking only KHO-7's <b>3</b>.`, 'xanh'),
      ),
    ) +
    flow([
      { t: 'Query nhiet_ts', s: 'KHO-7 · 1 day range', mau: '#336791' },
      { t: 'CLUSTERED_IXSCAN', s: '31 buckets read → 3 kept', mau: '#e08a1e' },
      { t: '$_internalUnpackBucket', s: 'unpacks 3 → 6-hour $group', mau: '#2f7d4f' },
    ], { h: 104, fs: 21 }),
  },

  {
    t: 'Time series limits (measured, not quoted)',
    body: term(
`sửa một số đo sai       ⇒ LỖI 72: Cannot perform an update or delete … not the metaField 'may'
đổi tên khu (metaField) ⇒ 43200
xoá số đo hỏng          ⇒ 6633
index unique            ⇒ LỖI 72: Unique indexes are not supported on time-series collections
tự xoá sau 90 ngày      ⇒ 1`, { sm: true, hl: [1, 4], title: '5 operations tested on ch10.nhiet_ts' }) +
    bang(['Operation', 'Lab result', 'Rule to remember'], [
      ['Update a measurement (<code>doC</code>)', '<span class="do">✗ Error 72</span>', 'Readings are immutable facts — cannot edit measurements'],
      ['Update <code>metaField</code> (<code>may.khu</code>)', '<span class="xanh">✓ 43,200</span>', 'Renaming a warehouse/sensor metadata field is allowed'],
      ['Delete bad readings (<code>doC &gt; 32</code>)', '<span class="xanh">✓ 6,633</span>', 'Faulty readings can be deleted'],
      ['Create a <code>unique</code> index', '<span class="do">✗ Error 72</span>', 'Not supported — deduplicate at write time'],
      ['TTL via <code>expireAfterSeconds</code>', '<span class="xanh">✓ ok: 1</span>', 'Built-in automatic bucket expiry (e.g. 90 × 86,400 s)'],
    ], { crit: true, co: 18 }) +
    box('Fit check', '<b>Good fits:</b> sensors, metrics, prices over time, app events. <b>Poor fits:</b> records edited later, or lookups by keys other than “who + when”.', 'lam'),
  },

  {
    t: 'GridFS: splitting files past the 16 MiB limit',
    body: `${gridfsSvg()}
${two(
  term(
`$ mongofiles --db ch10 put /tmp/hoa-don.pdf
mã thoát: 0
length: Long('5000000'), chunkSize: 261120
soChunk: 20, chunkCuoi: 38720
$ sha256sum hoa-don.pdf lay-ve.pdf
10d66abf2d4115f5  hoa-don.pdf
10d66abf2d4115f5  lay-ve.pdf`, { sm: true, hl: [4, 6, 7], title: 'mongofiles put / get + sha256' }),
  js(
`import { GridFSBucket } from 'mongodb';
const b = new GridFSBucket(db,
  { bucketName: 'hoaDon' });
fs.createReadStream('hd-2001.pdf').pipe(
  b.openUploadStream('hd-2001.pdf',
    { metadata: { donId: 2001 } }));
b.openDownloadStreamByName('hd-2001.pdf')
  .pipe(res); // stream straight to HTTP`, { sm: true, hl: [2, 5, 7] }),
)}
${box('16 MiB BSON limit proved', `${c("db.anh_to.insertOne({ du: 'x'.repeat(16*1024*1024) })")} ⇒ <span class="do">MongoServerError: object to insert too large. size in bytes: 16777263, max size: 16777216</span>`, 'do2')}`,
  },

  {
    t: 'GridFS vs object storage (S3, R2, MinIO)',
    giua: true,
    body: bang(['Criterion', 'GridFS (inside MongoDB)', 'Object storage (S3 / R2 / MinIO)'], [
      ['Working set &amp; cache', 'Competes with orders &amp; indexes for WiredTiger RAM (10.3)', 'Keeps database cache clean for hot queries'],
      ['Backups &amp; replication', 'Every file inflates backups &amp; replica traffic (10.1)', 'Backed up independently; fast DB restores'],
      ['Web / CDN delivery', 'No direct CDN; app server must stream bytes', 'Native CDN, signed URLs, cheap bandwidth'],
      ['DB guarantees', 'Automatically shares MongoDB roles, backups &amp; replicas', 'Separate IAM / bucket policies to sync'],
      ['Use it for', 'Modest files tied to DB security, or byte-range reads', 'User uploads, avatars, product photos, videos'],
    ], { crit: true, co: 20 }) +
    box('Default pattern for web apps', `Put files in <b>S3, R2, or MinIO</b>, and store only metadata in MongoDB: ${c('{ key, size, sha256, width, height }')}. Reach for GridFS only when files truly must live inside database guarantees.`, 'xanh'),
  },

  {
    t: "Attacker's view: change stream & pre-image leaks",
    body: `${securitySvg()}
${vsd(
  `<ul style="font-size:20px;margin:0">
    <li>Running listeners with a broad admin / ${c('readAnyDatabase')} account</li>
    <li>Calling ${c('client.watch()')} across the whole deployment — streams password hashes &amp; PII</li>
    <li>Enabling pre-images with <b>no expiry</b> and forgetting data-erasure requests</li>
  </ul>`,
  `<ul style="font-size:20px;margin:0">
    <li>Dedicated role with ${c('changeStream')} + ${c('find')} on <b>exact collections</b> only (Lesson 9.2)</li>
    <li>${c('$project')} sensitive fields away inside the server-side pipeline</li>
    <li>Set ${c('preAndPostImages.expireAfterSeconds')} and include pre-images in erasure checks</li>
  </ul>`,
  '✗ Risky setup',
  '✓ Hardened setup',
)}`,
  },

  {
    t: 'On the job & interview checkpoints',
    body: two(
      box('💼 OJT ticket: duplicate or missing alerts', `<p style="font-size:18px;margin:0 0 8px"><b>Symptom:</b> stock update &amp; Zalo/email fire twice or not at all.<br><b>Root cause:</b> dual write in the API (save, then call another service).</p>` +
      steps([
        'Write <b>once</b> to MongoDB in the API',
        'Drive side effects from a <b>change stream</b>',
        'Make every consumer <b>idempotent</b>',
        'Alert when lag nears the <b>oplog window</b>',
      ]) + `<p style="font-size:17px;margin:8px 0 0;color:#555">For IoT/monitoring tickets: propose a <b>time series collection + TTL</b> instead of an unbounded ordinary collection.</p>`, 'xanh'),
      box('🎤 5 interview questions to nail', `<ol style="font-size:18px;gap:6px;padding-left:24px;margin:4px 0 0">
        <li><b>Crash survival?</b> Store token after handling; ${c('resumeAfter')}; idempotent consumer; bounded by oplog window.</li>
        <li><b>Fails on local mongod?</b> Standalone has no oplog — run a 1-member replica set.</li>
        <li><b>Know what was deleted?</b> Enable collection pre-images (extra writes/storage; set expiry).</li>
        <li><b>Time series vs normal + index?</b> Buckets + columnar compression (&gt;10× smaller), but immutable measurements &amp; no unique index.</li>
        <li><b>Avatars in GridFS?</b> Usually no — object storage + CDN; MongoDB stores only the key.</li>
      </ol>`, 'lam'),
    ) +
    box('Design-review rule of thumb', '<b>Side effects</b> → change stream + durable token + idempotency · <b>Sensor / metric series</b> → time series + TTL · <b>Files &gt; 16 MiB</b> → S3/R2 + CDN by default (GridFS only for DB-bound guarantees).', ''),
  },

  {
    t: 'Mini-exercise: apply all three features',
    body: steps([
      `Edit ${c('theo-doi.mjs')} to react only when ${c('status')} becomes ${c('CANCELLED')} and print ${c('customerId')}. Which option is needed, and why isn't ${c('updateDescription')} enough?`,
      `Stop the listener, write 3 orders, delete ${c('/tmp/mgo-token.json')}, and restart. How many orders arrive?`,
      `Insert 1,000 readings (1/min) for new sensor ${c('KHO-11')}. How many new buckets appear (was 440)?`,
      `A colleague proposes GridFS for <b>60 products × 8 photos × 2 MB</b>. Answer with numbers.`,
    ]) +
    box('Suggested answers', `<p style="font-size:19px;margin:0;line-height:1.42"><b>1)</b> Add ${c("fullDocument: 'updateLookup'")} — ${c('updateDescription')} only has changed fields (${c('status')}), not ${c('customerId')}.<br>
    <b>2)</b> <b>0 orders</b> — without a token it starts “from now” (3 alerts lost). Store tokens in MongoDB, alert if missing, re-scan by ${c('createdAt')} for gaps.<br>
    <b>3)</b> <b>440 → 441</b> (+1 bucket holds up to 1,000 readings; 1,000 min ≈ 16.7 h gives 17 hourly averages).<br>
    <b>4)</b> <b>480 photos ≈ 960 MB (~1 GB)</b> bloating backups, replicas &amp; cache with no CDN → use S3/R2 + store ${c('{ key, size, sha256, width, height }')} in MongoDB.</p>`, 'xanh'),
  },

  {
    t: 'Check yourself',
    to: true,
    giua: true,
    body: `<ol>
<li>Why does ${c('db.orders.watch()')} fail on a standalone ${c('mongod')}, and what happens if a listener stays down longer than the oplog window?</li>
<li>Why was ${c('nhiet_ts')} over 10× smaller than ${c('nhiet_thuong')} — and which two operations failed with <b>Error 72</b>?</li>
<li>When is GridFS the right tool, and why do web app images belong in object storage instead?</li>
</ol>
${box('Answers', `<b>1)</b> Standalone has no oplog (use a replica set); outlasting the oplog window raises ${c('ChangeStreamHistoryLost')}, requiring a full rebuild. <b>2)</b> Buckets (440 vs 432,000 docs) + columnar compression; updating a measurement (${c('doC')}) and creating a ${c('unique')} index both fail with Error 72. <b>3)</b> GridFS fits modest files needing DB replication/backup/roles; web images belong in S3/R2 + CDN so they do not bloat cache and backups.`, 'xanh')}`,
  },

  {
    t: 'Summary & key terms',
    giua: true,
    body: icards([
      [icoStream, 'Change streams', 'Oplog cursor on a replica set. Filter on server, store <b>resume token</b> after handling, be <b>idempotent</b>. Deletes need <b>pre-images</b>.'],
      [icoTs, 'Time series', '<b>metaField + timeField + granularity</b> → compressed columnar buckets (&gt;10× smaller). No measurement updates, no unique index, built-in <b>TTL</b>.'],
      [icoGrid, 'GridFS', `Splits files past <b>16 MiB</b> into <b>255 KiB</b> chunks (${c('fs.chunks')} + ${c('fs.files')}). Prefer <b>object storage + CDN</b> for web uploads.`],
    ], 3, { fs: 19 }) +
    box('Key terms to remember', `${c('Change stream')} · ${c('Resume token')} (${c('_id')}) · ${c('At-least-once / idempotent')} · ${c('Pre-image')} / ${c('fullDocumentBeforeChange')} · ${c('Time series bucket')} · ${c('metaField / timeField / granularity')} · ${c('GridFS')} (${c('fs.files')}, ${c('fs.chunks')})`, 'lam') +
    box('Practice & further reading', 'Try the 45-minute lab in Lesson 10.5 on <b>cuongthai.com/courses/mongodb</b> · Compare with Redis 8.2 Streams, Node.js 11.1 WebSocket, and PostgreSQL 15.4 Partitioning.', 'xanh'),
  },
]);
