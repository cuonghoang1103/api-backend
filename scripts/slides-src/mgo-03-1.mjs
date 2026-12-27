/**
 * mgo-03-1 — MongoDB · Chapter 3 · Lesson 3.1 "Embed or reference? Design for how the app reads" (slide EN, kiểu FU).
 * Nguồn: ngu-canh/bai-web.html (phần ml-en / ml-vi). Mọi mã và output mongosh chép từ chạy thật trên CT Shop (MongoDB 8.0).
 */
import { lamDeck, runMongo, bang, cot, iconSvg, icards, two, three, box, cards, steps, kw, vsd, c } from './_mgo-chung.mjs';

const zm = (h, z = 0.94) => `<div style="zoom:${z}">${h}</div>`;

export const deck = {
  key: 'mgo-03-1',
  code: 'MGO 3.1',
  title: 'Embed or reference? Design for how the app reads',
  sub: 'Access patterns · round trips · snapshots · 6-question checklist',
};

/* SVG 1: Everyday analogy — kitchen ticket (reference) vs printed receipt (embedded snapshot). */
const phoAnalogy = () => `<svg viewBox="0 0 1110 265" width="1110" height="265" font-family="Arial">
  <defs>
    <marker id="maB" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto">
      <path d="M0,0 L10,5 L0,10 z" fill="#336791"/>
    </marker>
    <marker id="maR" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto">
      <path d="M0,0 L10,5 L0,10 z" fill="#c0392b"/>
    </marker>
  </defs>
  <rect x="8" y="6" width="528" height="252" rx="14" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <text x="272" y="40" text-anchor="middle" font-size="21" font-weight="800" fill="#245077">Kitchen ticket = REFERENCE</text>
  <rect x="28" y="62" width="204" height="114" rx="10" fill="#fff" stroke="#336791" stroke-width="2"/>
  <text x="130" y="96" text-anchor="middle" font-size="19" font-weight="800" fill="#336791">Kitchen ticket</text>
  <text x="130" y="126" text-anchor="middle" font-size="17" fill="#404040">Table 7 · 2 bowls</text>
  <text x="130" y="156" text-anchor="middle" font-size="16" fill="#666">pointer only</text>
  <line x1="234" y1="119" x2="314" y2="119" stroke="#336791" stroke-width="3" stroke-dasharray="6 4" marker-end="url(#maB)"/>
  <text x="274" y="106" text-anchor="middle" font-size="16" font-weight="700" fill="#336791">lookup</text>
  <rect x="320" y="62" width="196" height="114" rx="10" fill="#fff" stroke="#336791" stroke-width="2"/>
  <text x="418" y="96" text-anchor="middle" font-size="19" font-weight="800" fill="#245077">Table 7</text>
  <text x="418" y="126" text-anchor="middle" font-size="17" fill="#404040">Who sits here?</text>
  <text x="418" y="156" text-anchor="middle" font-size="16" fill="#2f7d4f" font-weight="700">moves → follows</text>
  <text x="272" y="218" text-anchor="middle" font-size="18" fill="#245077" font-weight="700">Always current — needs a lookup to resolve</text>
  <text x="272" y="242" text-anchor="middle" font-size="16" fill="#555">Good when the target is shared or keeps changing</text>

  <rect x="574" y="6" width="528" height="252" rx="14" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="838" y="40" text-anchor="middle" font-size="21" font-weight="800" fill="#1f6b40">Printed receipt = EMBEDDED SNAPSHOT</text>
  <rect x="594" y="60" width="236" height="120" rx="10" fill="#fff" stroke="#2f7d4f" stroke-width="2"/>
  <text x="712" y="90" text-anchor="middle" font-size="18" font-weight="800" fill="#1f6b40">Receipt #104</text>
  <text x="712" y="118" text-anchor="middle" font-size="17" fill="#404040">Large pho × 2 · 60k</text>
  <text x="712" y="144" text-anchor="middle" font-size="17" font-weight="700" fill="#262626">Total: 120,000</text>
  <text x="712" y="168" text-anchor="middle" font-size="16" fill="#666">copied at checkout</text>
  <line x1="906" y1="120" x2="836" y2="120" stroke="#c0392b" stroke-width="3" stroke-dasharray="6 4" marker-end="url(#maR)"/>
  <line x1="860" y1="106" x2="884" y2="134" stroke="#c0392b" stroke-width="4"/>
  <line x1="884" y1="106" x2="860" y2="134" stroke="#c0392b" stroke-width="4"/>
  <rect x="910" y="66" width="172" height="108" rx="10" fill="#fff7ef" stroke="#e08a1e" stroke-width="2"/>
  <text x="996" y="98" text-anchor="middle" font-size="17" font-weight="800" fill="#b85a2b">Tomorrow</text>
  <text x="996" y="126" text-anchor="middle" font-size="17" fill="#404040">Price → 70k</text>
  <text x="996" y="154" text-anchor="middle" font-size="16" fill="#c0392b" font-weight="700">must not edit</text>
  <text x="838" y="218" text-anchor="middle" font-size="18" fill="#1f6b40" font-weight="700">Frozen at purchase — 1 read, self-contained</text>
  <text x="838" y="242" text-anchor="middle" font-size="16" fill="#555">Schema design = ticket or receipt for every field</text>
</svg>`;

/* SVG 2: Golden rule — favor embedding unless one of three exceptions applies. */
const threeExceptions = () => `<svg viewBox="0 0 1110 272" width="1110" height="272" font-family="Arial">
  <defs>
    <marker id="maO" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto">
      <path d="M0,0 L10,5 L0,10 z" fill="#b85a2b"/>
    </marker>
  </defs>
  <rect x="8" y="68" width="292" height="136" rx="14" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="3"/>
  <text x="154" y="114" text-anchor="middle" font-size="24" font-weight="800" fill="#1f6b40">Default: EMBED</text>
  <text x="154" y="148" text-anchor="middle" font-size="18" fill="#404040">accessed together ⇒</text>
  <text x="154" y="176" text-anchor="middle" font-size="18" font-weight="700" fill="#1f6b40">stored together (1 read)</text>

  <path d="M302,112 L398,46" stroke="#b85a2b" stroke-width="3" marker-end="url(#maO)"/>
  <path d="M302,136 L398,136" stroke="#b85a2b" stroke-width="3" marker-end="url(#maO)"/>
  <path d="M302,160 L398,226" stroke="#b85a2b" stroke-width="3" marker-end="url(#maO)"/>

  <rect x="406" y="8" width="420" height="74" rx="10" fill="#fff7ef" stroke="#e08a1e" stroke-width="2.5"/>
  <text x="424" y="39" font-size="20" font-weight="800" fill="#b85a2b">1. Accessed on its own</text>
  <text x="424" y="66" font-size="16" fill="#555">has its own page, own search, or own permissions</text>

  <rect x="406" y="99" width="420" height="74" rx="10" fill="#fdf0ee" stroke="#c0392b" stroke-width="2.5"/>
  <text x="424" y="130" font-size="20" font-weight="800" fill="#a52a1d">2. Array grows without bound</text>
  <text x="424" y="157" font-size="16" fill="#555">one-to-many / squillions → blows past 16 MB</text>

  <rect x="406" y="190" width="420" height="74" rx="10" fill="#fff7ef" stroke="#e08a1e" stroke-width="2.5"/>
  <text x="424" y="221" font-size="20" font-weight="800" fill="#b85a2b">3. Copied data changes often</text>
  <text x="424" y="248" font-size="16" fill="#555">low read-to-write ratio or staleness causes harm</text>

  <path d="M828,46 L892,112" stroke="#b85a2b" stroke-width="3" marker-end="url(#maO)"/>
  <path d="M828,136 L892,136" stroke="#b85a2b" stroke-width="3" marker-end="url(#maO)"/>
  <path d="M828,226 L892,160" stroke="#b85a2b" stroke-width="3" marker-end="url(#maO)"/>

  <rect x="900" y="68" width="202" height="136" rx="14" fill="#eef4fa" stroke="#336791" stroke-width="3"/>
  <text x="1001" y="116" text-anchor="middle" font-size="22" font-weight="800" fill="#245077">REFERENCE</text>
  <text x="1001" y="148" text-anchor="middle" font-size="18" fill="#404040">separate</text>
  <text x="1001" y="174" text-anchor="middle" font-size="18" fill="#404040">collection</text>
</svg>`;

/* SVG 3: Benchmark chart — 2,000 order pages measured on CT Shop. */
const benchBars = () => `<svg viewBox="0 0 1110 262" width="1110" height="262" font-family="Arial">
  <text x="270" y="22" font-size="17" font-weight="700" fill="#666">Measured time for 2,000 order pages (local container — network RTT adds even more to A)</text>

  <text x="8" y="68" font-size="20" font-weight="800" fill="#a52a1d">(A) 2 queries / page</text>
  <text x="8" y="92" font-size="17" fill="#555">4,000 round trips</text>
  <rect x="270" y="44" width="600" height="48" rx="8" fill="#c0392b"/>
  <text x="886" y="75" font-size="21" font-weight="800" fill="#a52a1d">2,182 ms (2× calls)</text>

  <text x="8" y="146" font-size="20" font-weight="800" fill="#b85a2b">(B) $lookup join</text>
  <text x="8" y="170" font-size="17" fill="#555">2,000 round trips</text>
  <rect x="270" y="122" width="488" height="48" rx="8" fill="#e08a1e"/>
  <text x="774" y="153" font-size="21" font-weight="800" fill="#b85a2b">1,775 ms (server join)</text>

  <text x="8" y="224" font-size="20" font-weight="800" fill="#1f6b40">(C) Embedded copy</text>
  <text x="8" y="248" font-size="17" fill="#555">2,000 round trips</text>
  <rect x="270" y="200" width="206" height="48" rx="8" fill="#2f7d4f"/>
  <text x="492" y="231" font-size="21" font-weight="800" fill="#1f6b40">751 ms (~2.9× faster than A)</text>
</svg>`;

/* SVG 4: Write fan-out & partial crash risk when embedding volatile email. */
const emailFanout = () => `<svg viewBox="0 0 430 350" width="430" height="350" font-family="Arial">
  <defs>
    <marker id="maRd" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto">
      <path d="M0,0 L10,5 L0,10 z" fill="#c0392b"/>
    </marker>
  </defs>
  <rect x="35" y="6" width="360" height="66" rx="10" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <text x="215" y="34" text-anchor="middle" font-size="19" font-weight="800" fill="#245077">customers: KH0042</text>
  <text x="215" y="59" text-anchor="middle" font-size="16" fill="#404040">1 logical email change (1 write)</text>

  <line x1="215" y1="74" x2="215" y2="122" stroke="#c0392b" stroke-width="3.5" marker-end="url(#maRd)"/>
  <rect x="230" y="82" width="168" height="30" rx="6" fill="#fdf0ee" stroke="#c0392b" stroke-width="1.5"/>
  <text x="314" y="103" text-anchor="middle" font-size="16" font-weight="700" fill="#a52a1d">crash here? ⚡</text>

  <rect x="10" y="128" width="410" height="142" rx="12" fill="#fdf0ee" stroke="#c0392b" stroke-width="2.5"/>
  <text x="215" y="156" text-anchor="middle" font-size="18" font-weight="800" fill="#a52a1d">ordersEmail: 13 docs (KH0066: 20)</text>
  <rect x="26" y="170" width="180" height="38" rx="7" fill="#fff" stroke="#e3a59c" stroke-width="2"/>
  <text x="116" y="195" text-anchor="middle" font-size="16" fill="#333">order copy #1</text>
  <rect x="224" y="170" width="180" height="38" rx="7" fill="#fff" stroke="#e3a59c" stroke-width="2"/>
  <text x="314" y="195" text-anchor="middle" font-size="16" fill="#333">order copy #2</text>
  <rect x="26" y="218" width="180" height="38" rx="7" fill="#fff" stroke="#e3a59c" stroke-width="2"/>
  <text x="116" y="243" text-anchor="middle" font-size="16" fill="#333">order copy #3</text>
  <rect x="224" y="218" width="180" height="38" rx="7" fill="#fff3c4" stroke="#e08a1e" stroke-width="2"/>
  <text x="314" y="243" text-anchor="middle" font-size="16" font-weight="700" fill="#b85a2b">+10 more orders</text>

  <rect x="10" y="284" width="410" height="58" rx="10" fill="#fff7ef" stroke="#e08a1e" stroke-width="2"/>
  <text x="215" y="309" text-anchor="middle" font-size="17" font-weight="700" fill="#b85a2b">No multi-doc guarantee without tx</text>
  <text x="215" y="332" text-anchor="middle" font-size="16" fill="#555">Old email lingers → invoices fail</text>
</svg>`;

/* SVG 5: BSON document size scale vs 16 MB limit. */
const bsonRuler = () => `<svg viewBox="0 0 1110 124" width="1110" height="124" font-family="Arial">
  <text x="18" y="22" font-size="18" font-weight="800" fill="#1f6b40">ordersEmb: avg 425 B · max 610 B (0.004% of limit)</text>
  <text x="1086" y="22" text-anchor="end" font-size="18" font-weight="800" fill="#c0392b">16 MB BSON limit</text>

  <rect x="18" y="34" width="1072" height="38" rx="8" fill="#f3f0ea" stroke="#bfbfbf" stroke-width="2"/>
  <rect x="18" y="34" width="24" height="38" rx="6" fill="#2f7d4f"/>
  <text x="560" y="59" text-anchor="middle" font-size="18" fill="#555">thousands of small orders fit comfortably in WiredTiger cache</text>
  <line x1="1090" y1="28" x2="1090" y2="82" stroke="#c0392b" stroke-width="5"/>

  <text x="18" y="106" font-size="17" font-weight="700" fill="#1f6b40">0 B</text>
  <text x="340" y="106" font-size="17" fill="#555">kilobytes ⇒ fine</text>
  <text x="720" y="106" font-size="17" font-weight="700" fill="#b85a2b">megabytes ⇒ split (3.3, 3.5)</text>
  <text x="1090" y="106" text-anchor="end" font-size="17" font-weight="700" fill="#c0392b">16,777,216 B</text>
</svg>`;

/* SVG 6: SQL default workflow vs MongoDB default workflow. */
const sqlVsMongo = () => `<svg viewBox="0 0 1110 196" width="1110" height="196" font-family="Arial">
  <defs>
    <marker id="maSB" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto">
      <path d="M0,0 L10,5 L0,10 z" fill="#336791"/>
    </marker>
    <marker id="maSG" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto">
      <path d="M0,0 L10,5 L0,10 z" fill="#2f7d4f"/>
    </marker>
  </defs>
  <text x="8" y="44" font-size="21" font-weight="800" fill="#245077">SQL</text>
  <text x="8" y="70" font-size="18" fill="#555">default</text>
  <rect x="148" y="14" width="286" height="70" rx="10" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <text x="291" y="44" text-anchor="middle" font-size="19" font-weight="800" fill="#245077">1. Normalise (3NF)</text>
  <text x="291" y="70" text-anchor="middle" font-size="16" fill="#555">one fact in one place</text>
  <line x1="436" y1="49" x2="482" y2="49" stroke="#336791" stroke-width="3" marker-end="url(#maSB)"/>
  <rect x="488" y="14" width="274" height="70" rx="10" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <text x="625" y="44" text-anchor="middle" font-size="19" font-weight="800" fill="#245077">2. JOIN on read</text>
  <text x="625" y="70" text-anchor="middle" font-size="16" fill="#555">recombine tables per query</text>
  <line x1="764" y1="49" x2="810" y2="49" stroke="#336791" stroke-width="3" marker-end="url(#maSB)"/>
  <rect x="816" y="14" width="286" height="70" rx="10" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <text x="959" y="44" text-anchor="middle" font-size="19" font-weight="800" fill="#245077">3. Denormalise</text>
  <text x="959" y="70" text-anchor="middle" font-size="16" fill="#555">only when measured slow</text>

  <text x="8" y="142" font-size="21" font-weight="800" fill="#1f6b40">MongoDB</text>
  <text x="8" y="168" font-size="18" fill="#555">default</text>
  <rect x="148" y="112" width="286" height="70" rx="10" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="291" y="142" text-anchor="middle" font-size="19" font-weight="800" fill="#1f6b40">1. Workload table</text>
  <text x="291" y="168" text-anchor="middle" font-size="16" fill="#555">screens, APIs &amp; hot reads</text>
  <line x1="436" y1="147" x2="482" y2="147" stroke="#2f7d4f" stroke-width="3" marker-end="url(#maSG)"/>
  <rect x="488" y="112" width="274" height="70" rx="10" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="625" y="142" text-anchor="middle" font-size="19" font-weight="800" fill="#1f6b40">2. Shape &amp; copy</text>
  <text x="625" y="168" text-anchor="middle" font-size="16" fill="#555">one read for hot screens</text>
  <line x1="764" y1="147" x2="810" y2="147" stroke="#2f7d4f" stroke-width="3" marker-end="url(#maSG)"/>
  <rect x="816" y="112" width="286" height="70" rx="10" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="959" y="142" text-anchor="middle" font-size="19" font-weight="800" fill="#1f6b40">3. Label every copy</text>
  <text x="959" y="168" text-anchor="middle" font-size="16" fill="#555">snapshot or cache + rule</text>
</svg>`;

/* SVG 7: Security — embedding whole user doc multiplies OWASP API3 leaks. */
const leakDiagram = () => `<svg viewBox="0 0 1110 226" width="1110" height="226" font-family="Arial">
  <defs>
    <marker id="maLR" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto">
      <path d="M0,0 L10,5 L0,10 z" fill="#c0392b"/>
    </marker>
    <marker id="maLG" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto">
      <path d="M0,0 L10,5 L0,10 z" fill="#2f7d4f"/>
    </marker>
  </defs>
  <rect x="8" y="16" width="256" height="194" rx="12" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <text x="136" y="46" text-anchor="middle" font-size="20" font-weight="800" fill="#245077">users document</text>
  <text x="24" y="78" font-size="16" font-family="Menlo,monospace" fill="#1f6b40" font-weight="700">_id: 'KH0121'</text>
  <text x="24" y="102" font-size="16" font-family="Menlo,monospace" fill="#1f6b40" font-weight="700">name: 'Vũ Thu Linh'</text>
  <rect x="18" y="118" width="236" height="78" rx="8" fill="#fdf0ee" stroke="#c0392b" stroke-width="1.5"/>
  <text x="28" y="144" font-size="16" font-family="Menlo,monospace" fill="#a52a1d" font-weight="700">passwordHash: '$2b$…'</text>
  <text x="28" y="168" font-size="16" font-family="Menlo,monospace" fill="#a52a1d">phone: '0901…'</text>
  <text x="28" y="188" font-size="16" font-family="Menlo,monospace" fill="#a52a1d">address: '…'</text>

  <path d="M266,66 L426,66" stroke="#c0392b" stroke-width="3.5" marker-end="url(#maLR)"/>
  <text x="348" y="48" text-anchor="middle" font-size="16" font-weight="700" fill="#a52a1d">copy whole user</text>
  <rect x="434" y="8" width="668" height="100" rx="12" fill="#fdf0ee" stroke="#c0392b" stroke-width="2.5"/>
  <text x="456" y="38" font-size="20" font-weight="800" fill="#a52a1d">✗ Leak multiplies into 1,000s of orders &amp; posts</text>
  <text x="456" y="66" font-size="17" fill="#404040">• Returned straight in API JSON   • Copied into every backup</text>
  <text x="456" y="92" font-size="17" fill="#404040">• Old passwordHash survives even after the user resets password</text>

  <path d="M266,166 L426,166" stroke="#2f7d4f" stroke-width="3.5" marker-end="url(#maLG)"/>
  <text x="348" y="148" text-anchor="middle" font-size="16" font-weight="700" fill="#1f6b40">minimal copy</text>
  <rect x="434" y="124" width="668" height="90" rx="12" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="456" y="156" font-size="20" font-weight="800" fill="#1f6b40">✓ Embed only { _id, name }</text>
  <text x="456" y="186" font-size="17" fill="#404040">• Secrets stay in users only   • Explicit projection in every API response</text>
</svg>`;

const icWorkload = iconSvg('<rect x="3" y="4" width="18" height="16" rx="2"/><path d="M3 10h18M9 4v16"/>', '#336791');
const icSpeed = iconSvg('<path d="M13 2L4 14h7l-1 8 9-12h-7z"/>', '#2f7d4f');
const icSnap = iconSvg('<rect x="4" y="3" width="16" height="18" rx="2"/><path d="M8 8h8M8 12h8M8 16h5"/>', '#b85a2b');
const icShield = iconSvg('<path d="M12 2l8 4v6c0 5-3.5 8.5-8 10-4.5-1.5-8-5-8-10V6z"/><path d="M9 12l2 2 4-4"/>', '#c0392b');

export const slides = lamDeck({ chuong: 'Chapter 3 — Schema design', bai: '3.1' }, [
  {
    cover: true,
    t: 'Embed or reference?<br>Design for how the app reads',
    sub: 'Access patterns, measured round trips, snapshots,<br>and a six-question checklist for MongoDB.',
  },

  {
    t: 'What you will get from this lesson',
    giua: true,
    to: true,
    body: `<p style="font-size:22px;margin:0">By the end of this lesson, you will design and defend MongoDB schemas from real app traffic:</p>` +
      icards([
        [icWorkload, 'Workload-first design', 'Start from screens, API calls and traffic frequency — not from an ER diagram.'],
        [icSpeed, 'Measured read cost', 'Compare 2 queries, <code class="i">$lookup</code> and embedding across 2,000 real CT Shop orders.'],
        [icSnap, 'Snapshots vs caches', 'See why order prices <b>must</b> be copied while copying e-mails multiplies writes.'],
        [icShield, 'Checklist &amp; security', 'Apply a 6-question checklist and stop OWASP API3 data leaks before they spread.'],
      ], 2, { fs: 21 }) +
      box(
        'Mental shift from SQL',
        'SQL normalises first and joins later. MongoDB turns the order around: shape documents so your hottest reads finish in <b>one round trip</b>, and decide for every relationship whether to <b>embed</b> or <b>reference</b>.',
        'lam',
      ),
  },

  {
    t: 'Everyday example first: ticket vs printed receipt',
    body: phoAnalogy() +
      `<p style="font-size:22px;margin:0">At a phở shop, both the kitchen ticket and the printed receipt are right — they simply answer <b>different questions</b>.</p>` +
      two(
        box('Reference = kitchen ticket', 'Points to <b>Table 7</b>. If the guest moves table, the ticket follows automatically — but the cashier must look up Table 7.', 'lam'),
        box('Embedded snapshot = printed receipt', 'Copies dish names, prices and total <b>at that moment</b>. If prices rise tomorrow, your receipt must never change.', 'xanh'),
      ),
  },

  {
    t: 'The rule MongoDB itself states',
    body: box(
      'MongoDB Data Modeling Docs &amp; “6 Rules of Thumb” (2014, updated 2022)',
      '<b>“Data that is accessed together should be stored together.”</b> Favor embedding unless there is a compelling reason not to — everything in Chapter 3 expands the three exceptions below.',
      'xanh',
    ) +
      threeExceptions() +
      box(
        'Keep these three exceptions in mind',
        'Whenever you split data into a second collection, you should be able to point to <b>exception 1, 2, or 3</b> — not habit from SQL.',
        'lam',
      ),
  },

  {
    t: 'Start from the workload, not from the entities',
    body: `<p style="font-size:21px;margin:0">Before drawing any document, list the operations, how often each runs, and what each returns (<b>CT Shop</b>):</p>` +
      bang(
        ['Operation', 'Frequency (estimate)', 'Needs'],
        [
          ['Order detail page', '<b>very high</b> (every customer, every order)', 'order + lines + customer name'],
          ['Product page', '<b>very high</b>', 'product + latest reviews + rating'],
          ['Place an order', 'medium', 'stock of each product, write one order'],
          ['Change product price', 'low (a few per day)', 'one product'],
          ['Customer changes e-mail', 'very low', 'one customer'],
          ['Monthly revenue report', 'once a month', 'all orders of the month'],
        ],
        { crit: true, co: 19, hl: [0, 1] },
      ) +
      box(
        'One row drives the schema',
        'Reads dominate, and the <b>order detail page</b> is the hottest read — so an order document should carry everything that page displays.',
        'xanh',
      ),
  },

  {
    t: 'CT Shop: reference-only vs embedded order',
    body: `<div style="display:flex;flex-direction:column;gap:6px;zoom:0.84">` +
      runMongo(
        `db.orders.findOne({ _id: 7 }, { customerId: 1, 'items.name': 1, 'items.price': 1, total: 1 })`,
        `{
  _id: 7,
  customerId: 'KH0121',
  items: [
    { name: 'Khoá học trực tuyến số 16', price: Decimal128('900000') },
    …  // + 2 more courses
    { name: 'Bàn phím cơ', price: Decimal128('260000') }
  ],
  total: Decimal128('4350000')
}`,
        { hlOut: [3] },
      ) +
      runMongo(
        `db.getSiblingDB('ch3').ordersEmb.findOne({ _id: 7 }, { customer: 1, total: 1 })`,
        `{
  _id: 7,
  total: Decimal128('4350000'),
  customer: { _id: 'KH0121', name: 'Vũ Thu Linh' }
}`,
        { hlOut: [4] },
      ) +
      `</div>` +
      box(
        'Two shapes for the same order page',
        `${c('orders')} keeps only ${c('customerId')}; ${c('ordersEmb')} embeds ${c('{ _id, name }')} (${c('$lookup')} + ${c('$out')}, Ch. 5).`,
        'lam',
      ),
  },

  {
    t: 'Measured: 2,000 order pages, three ways',
    body: zm(
      runMongo(
        `// (A) 2 queries/page: order, then customer
for (let i = 1; i <= 2000; i++) {
  const o = db.orders.findOne({ _id: i }); rt++;
  const c = db.customers.findOne({ _id: o.customerId }, { name: 1 }); rt++;
}
// (B) 1 aggregation with $lookup
for (let i = 1; i <= 2000; i++) {
  db.orders.aggregate([{ $match: { _id: i } }, { $lookup: { from: 'customers',
    localField: 'customerId', foreignField: '_id', as: 'c',
    pipeline: [{ $project: { name: 1 } }] } }]).toArray(); rt++;
}
// (C) 1 findOne on the embedded copy (ch3.ordersEmb)
for (let i = 1; i <= 2000; i++) { e.findOne({ _id: i }); rt++; }`,
        `(A) 2 truy vấn/trang: 4000 lượt gọi, 2182 ms
(B) $lookup:       2000 lượt gọi, 1775 ms
(C) nhúng sẵn:     2000 lượt gọi, 751 ms`,
        { hlOut: [3] },
      ),
      0.9,
    ) +
      box(
        'Round trips — not CPU — are what you design away',
        'Output legend: <i>truy vấn/trang</i> = queries/page · <i>lượt gọi</i> = round trips · <i>nhúng sẵn</i> = embedded. Here mongosh ran inside the DB container; over a real network (0.5–1 ms RTT), A’s extra <b>2,000 calls</b> add <b>1–2 seconds of pure waiting</b> before the DB even works.',
        'lam',
      ),
  },

  {
    t: 'Comparing the three read paths',
    body: benchBars() +
      three(
        `<div class="card" style="border-color:#e3a59c;background:#fdf0ee"><div class="h" style="color:#a52a1d">A · Reference + 2 queries</div><p><b>2 round trips / page.</b> Simple and always current, but network latency doubles on every hot screen.</p></div>`,
        `<div class="card"><div class="h">B · Reference + $lookup</div><p><b>1 round trip, join on server.</b> Always current, but the database pays join work on every read.</p></div>`,
        `<div class="card" style="border-color:#9fd0b2;background:#f1f9f4"><div class="h" style="color:#1f6b40">C · Embedded copy</div><p><b>1 round trip, 1 document.</b> Fastest read; keep the copy accurate — or make it a snapshot on purpose.</p></div>`,
      ),
  },

  {
    t: 'Embedding as a snapshot: the receipt must not change',
    body: zm(
      two(
        runMongo(
          `// Raise SP002 price by 20%, then read back
db.products.updateOne(
  { _id: 'SP002' },
  { $mul: { price: Decimal128('1.2') } }
)
db.products.findOne(
  { _id: 'SP002' }, { name: 1, price: 1 }
)`,
          `{
  _id: 'SP002',
  name: 'Laptop Lập Trình 15',
  price: Decimal128('22809600.0')
}`,
          { hlOut: [4] },
        ),
        runMongo(
          `// Check existing Order #1
db.ordersEmb.findOne(
  { 'items.productId': 'SP002' },
  { _id: 1, items: {
      $elemMatch: { productId: 'SP002' }
  } }
)`,
          `{
  _id: 1,
  items: [ {
    productId: 'SP002',
    name: 'Laptop Lập Trình 15',
    price: Decimal128('19008000'),
    qty: 1
  } ]
}`,
          { hlOut: [6] },
        ),
      ),
      0.92,
    ) +
      box(
        'A business rule, not laziness',
        'Order 1 still shows <b>19,008,000</b> — what the customer actually paid. Historical facts (price, shipping address, tax rate at purchase) belong in an <b>embedded snapshot</b>, in MongoDB and SQL alike.',
        'xanh',
      ),
  },

  {
    t: 'What breaks if order lines only reference productId?',
    body: zm(
      runMongo(
        `// Recalculate all SP002 orders using CURRENT product prices
db.ordersEmb.aggregate([
  { $match: { 'items.productId': 'SP002' } },
  { $unwind: '$items' },
  { $lookup: { from: 'products', localField: 'items.productId',
      foreignField: '_id', as: 'p' } },
  { $group: { _id: '$_id', luuKhiMua: { $first: '$total' },
      tinhTheoGiaMoi: { $sum: { $multiply: [{ $first: '$p.price' }, '$items.qty'] } } } },
  { $group: { _id: null, soDon: { $sum: 1 },
      lech: { $sum: { $cond: [{ $ne: ['$luuKhiMua', '$tinhTheoGiaMoi'] }, 1, 0] } } } }
]).toArray()`,
        `[ { _id: null, soDon: 91, lech: 91 } ]`,
        { hlOut: [1] },
      ),
      0.9,
    ) +
      vsd(
        `<p style="font-size:19px;margin:0"><b>Pure reference</b> (${c('productId')} only): all <b>91 of 91 orders</b> (<code class="i">soDon: 91, lech: 91</code>) show the wrong total. Invoices, accounting exports and refunds all break.</p>`,
        `<p style="font-size:19px;margin:0"><b>Embedded snapshot</b> (${c('name')} + ${c('price')} copied at checkout): past totals never drift — just like storing ${c('unit_price')} in a SQL ${c('order_lines')} table.</p>`,
        '✗ Pure reference for history',
        '✓ Embedded snapshot',
      ),
  },

  {
    t: 'When the copy hurts: data that keeps changing',
    body: two(
      zm(
        cot(
          runMongo(
            `// 1) Update source of truth (modifiedCount: 1)
db.customers.updateOne({ _id: 'KH0042' },
  { $set: { email: 'chi.ngo@example.com' } })
// 2) Must fan-out to every embedded order copy:
db.ordersEmail.updateMany({ 'customer._id': 'KH0042' },
  { $set: { 'customer.email': 'chi.ngo@example.com' } })`,
            `{
  acknowledged: true,
  insertedId: null,
  matchedCount: 13,
  modifiedCount: 13,
  upsertedCount: 0
}`,
            { hlOut: [4, 5] },
          ),
          runMongo(
            `db.ordersEmail.countDocuments({ 'customer._id': 'KH0066' })`,
            `20`,
            { hlOut: [1] },
          ),
        ),
        0.86,
      ),
      emailFanout(),
      'r64',
    ) +
      box(
        'Rule 5 — Check the read-to-write ratio',
        'Copy fields read on every page and rarely changed (display name). <b>Reference</b> volatile fields or fields that hurt when stale (invoice e-mail — needed by the mail job, not the order page).',
        'lam',
      ),
  },

  {
    t: 'How big will documents get? Measure $bsonSize',
    body: zm(
      runMongo(
        `db.ordersEmb.aggregate([
  { $group: {
      _id: null,
      tb:  { $avg: { $bsonSize: '$$ROOT' } },
      max: { $max: { $bsonSize: '$$ROOT' } }
  } },
  { $project: { _id: 0, tb: { $round: ['$tb', 0] }, max: 1 } }
]).toArray()`,
        `[ { max: 610, tb: 425 } ]`,
        { hlOut: [1] },
      ),
      0.88,
    ) +
      bsonRuler() +
      two(
        box('Measure every proposal', `Run ${c('$bsonSize')} on your largest realistic document (${c('tb')} = avg 425 B, ${c('max')} = 610 B).`, 'xanh'),
        box('Watch unbounded growth', 'Arrays that grow forever bloat cache and eventually hit the <b>16 MB</b> limit (Lessons 3.2 &amp; 3.5).', 'do2'),
      ),
  },

  {
    t: 'The 6-question decision checklist',
    body: bang(
      ['Question (ask in order)', 'What to check', 'Decision'],
      [
        ['1 · Read together?', 'Same screen or returned by the same API', 'Yes ⇒ lean <span class="xanh">embed</span> · No ⇒ lean <span class="lam">reference</span>'],
        ['2 · Accessed alone?', 'Own page, own search, own permissions', 'Yes ⇒ own collection (still may copy a subset)'],
        ['3 · How many?', 'Few · hundreds · unbounded', 'Few ⇒ embed · Unbounded ⇒ <span class="do">never embed</span> (3.2)'],
        ['4 · Does it change?', 'Frequency and harm if stale', 'Rare + harmless ⇒ cache + rule · Often ⇒ <span class="lam">reference</span>'],
        ['5 · Historical fact?', 'Price, address, tax at that moment', 'Yes ⇒ <span class="xanh">embed snapshot</span>, never refresh'],
        ['6 · How big?', '<code class="i">$bsonSize</code> of largest realistic case', 'Kilobytes ⇒ fine · Megabytes ⇒ <span class="do">split</span> (3.3, 3.5)'],
      ],
      { crit: true, co: 18 },
    ) +
      box(
        'Bring this to your design review',
        'Write down the six answers for every relationship — they become the <b>“Why”</b> column of your schema design document (project milestone 3).',
        'lam',
      ),
  },

  {
    t: 'Compared with SQL normalisation',
    body: sqlVsMongo() +
      three(
        `<div class="card" style="border-color:#c9dbec;background:#eef4fa"><div class="h" style="color:#245077">Source of truth</div><p>A good MongoDB schema still keeps <b>one source of truth</b> per fact — the e-mail bug <i>is</i> an update anomaly.</p></div>`,
        `<div class="card" style="border-color:#9fd0b2;background:#f1f9f4"><div class="h" style="color:#1f6b40">Snapshot copy</div><p>Records a past moment (<b>price at purchase</b>). Frozen on purpose — <b>never</b> refreshed on source edits.</p></div>`,
        `<div class="card"><div class="h">Cache copy</div><p>Kept for read speed (<b>display name</b>). Always paired with a <b>written refresh rule</b> (or async update job).</p></div>`,
      ) +
      box(
        'The real difference is the default',
        'SQL normalises first and denormalises when measurements demand it. MongoDB starts from access patterns and copies on purpose, with every copy labelled as a <b>snapshot</b> or a <b>cache</b>.',
        'lam',
      ),
  },

  {
    t: 'Two traps: table-by-table vs embed-everything',
    giua: true,
    body: vsd(
      `<p style="font-size:20px;margin:0 0 8px"><b>Trap 1 · Porting the ER diagram 1-to-1</b></p>
<p style="font-size:19px;margin:0 0 12px">One collection per SQL table (${c('orders')}, ${c('order_lines')}, ${c('customers')}, ${c('products')}) + three ${c('$lookup')} stages per page. You get MongoDB’s weaknesses (no FK, weaker join planner than Postgres) without its strength (1 read/page).</p>
<p style="font-size:20px;margin:0 0 8px"><b>Trap 2 · “MongoDB means embed everything”</b></p>
<p style="font-size:19px;margin:0">One giant document holding a customer, all orders and every review — explodes in size and write cost.</p>`,
      `<p style="font-size:20px;margin:0 0 10px"><b>Design for how the app reads</b></p>
<ul style="font-size:19px;gap:8px">
<li>Start from the <b>workload table</b> (screens, APIs, frequency)</li>
<li>Answer the <b>6 checklist questions</b> per relationship</li>
<li>Embed bounded <b>snapshots</b> and hot display subsets</li>
<li>Reference standalone, volatile or unbounded collections</li>
<li>Verify worst-case size with ${c('$bsonSize')}</li>
</ul>`,
      '✗ Both extremes fail',
      '✓ Balanced document design',
    ) +
      box(
        'Cross-course links',
        'See <b>PostgreSQL 3.4</b> for normal forms &amp; update anomalies, and <b>PostgreSQL 17.3</b> for these same orders measured in MongoDB vs PostgreSQL JSONB.',
        'lam',
      ),
  },

  {
    t: 'Security angle: what you embed, you may leak',
    giua: true,
    body: leakDiagram() +
      two(
        box(
          'OWASP API3:2023',
          '<b>Broken Object Property Level Authorization</b> (formerly excessive data exposure): API returns properties the caller must not see; the front end merely hides them.',
          'do2',
        ),
        box(
          'How to prevent it',
          `1) <b>Copy the minimum</b> (${c('_id')} and display name only).<br>2) <b>Project explicitly</b> in every API response (Chapter 9 returns to this).`,
          'xanh',
        ),
      ),
  },

  {
    t: 'At work & in interviews',
    giua: true,
    body: two(
      zm(
        cot(
          `<p style="font-size:21px;margin:0"><b>💼 “Here is our 40-table ER diagram — port it to MongoDB”</b></p>`,
          steps([
            '<b>Do not</b> convert 40 tables into 40 collections',
            'Ask for the <b>screens, API list &amp; expected traffic</b>',
            'Build the <b>workload table</b> to find the hottest reads',
            'Justify choices by traffic: <i>“order page = 80% of reads ⇒ embed customer name &amp; line snapshots”</i>',
          ]),
          box('Intern superpower', 'Bringing that workload table to your first design review is the fastest way to be taken seriously.', 'xanh'),
        ),
        0.94,
      ),
      zm(
        cot(
          `<p style="font-size:21px;margin:0"><b>🎤 Four questions interviewers ask</b></p>`,
          cards([
            ['When to embed vs reference?', 'Embed what is read together &amp; bounded; reference standalone, unbounded, or volatile data.'],
            ['Isn’t duplication dangerous?', 'Only when mutable &amp; unmanaged. Snapshots must copy; caches need a refresh rule.'],
            ['Why not $lookup everywhere?', 'Every read pays for a join. Use <code class="i">$lookup</code> for occasional or analytical queries.'],
            ['How to avoid huge documents?', 'State an upper bound per array and measure the worst case with <code class="i">$bsonSize</code>.'],
          ], 1),
        ),
        0.88,
      ),
    ),
  },

  {
    t: 'Mini-exercise: apply the 6 questions',
    giua: true,
    body: `<p style="font-size:22px;margin:0">Practice turning requirements into a defensible schema decision:</p>` +
      steps([
        `<b>Order category:</b> In ${c('ch3')}, the order page also wants each product’s <b>category</b> on every order line. Copy into each line, or look up? Answer all 6 questions in one sentence each.`,
        '<b>Timetable app:</b> Write a workload table for student view, teacher view and admin edits. Mark the top 2 reads and pick what to embed.',
        `<b>Measure:</b> Add ${c('items.category')} via aggregation (${c('$unwind')} + ${c('$lookup')} + ${c('$out')}) and compare avg &amp; max ${c('$bsonSize')} before and after.`,
      ]) +
      box(
        'Suggested answers',
        `<b>1) Copy category as snapshot:</b> read together on orders/reports; 1 per line; rarely changes; “category at purchase” is a reasonable historical fact — adds only a few dozen bytes per order while removing a join.<br><b>2) Timetable:</b> student view (1,000s/day) &amp; teacher view (100s/day) dominate; admin edits are rare ⇒ embed room &amp; teacher display name; keep full teacher profile referenced.`,
        'xanh',
      ),
  },

  {
    t: 'Check yourself',
    giua: true,
    body: `<ol style="font-size:25px;line-height:1.38;gap:10px">
<li>Why did embedding beat 2 queries on 2,000 CT Shop orders — and why does the gap grow in production?</li>
<li>Why must an order line embed ${c('price')}, while customer ${c('email')} for invoices should be referenced?</li>
<li>What is the security risk of embedding a whole ${c('users')} document inside every order or post?</li>
</ol>` +
      box(
        'Answers',
        `<b>1)</b> Half the round trips (2,000 vs 4,000) and no join; over a real network (0.5–1 ms RTT), extra round trips add seconds of pure wait.<br><b>2)</b> Price is a <b>historical snapshot</b> (referencing broke all 91 SP002 orders); e-mail changes, multiplies writes (13–20 docs), and hurts if stale.<br><b>3)</b> <b>OWASP API3:2023</b>: leaks ${c('passwordHash')}/phone into thousands of docs, backups and API responses even after password changes.`,
        'xanh',
      ),
  },

  {
    t: 'Summary & key terms',
    giua: true,
    body: `<ul style="font-size:21px">
<li>Start from the <b>workload table</b>; <i>“data accessed together is stored together”</i></li>
<li>Measured on 2,000 orders: 2 queries = <b>4,000</b> round trips (2,182 ms), ${c('$lookup')} = <b>2,000</b> (1,775 ms), embedded = <b>2,000</b> (<b>751 ms</b>)</li>
<li><b>Historical facts</b> must be embedded snapshots (referencing prices broke all 91 SP002 orders)</li>
<li><b>Volatile copies</b> multiply writes (13–20 docs per e-mail change) — reference them or write a refresh rule</li>
<li>Ask the <b>6 questions</b>, measure with ${c('$bsonSize')}, and <b>copy the minimum</b> to prevent OWASP API3 leaks</li>
</ul>
<div style="display:flex;flex-wrap:wrap;gap:8px;font-size:19px">
${kw('Embedding', 'same doc')}
${kw('Referencing', 'id link')}
${kw('Workload', 'ops + freq')}
${kw('Snapshot copy', 'never refresh')}
${kw('Cache copy', 'refresh rule')}
${kw('Read-to-write ratio', 'copy vs ref')}
${kw('Round trip', 'req ↔ res')}
</div>` +
      box(
        'Next lesson &amp; practice',
        '<b>Next — Lesson 3.2:</b> One-to-few, one-to-many &amp; unbounded arrays (when arrays outgrow a parent document) · Full lesson &amp; practice at <b>cuongthai.com/courses/mongodb</b>',
        'lam',
      ),
  },
]);
