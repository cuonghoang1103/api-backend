/**
 * mgo-06-1 — MongoDB · Chapter 6 · Lesson 6.1 "Single-document atomicity and concurrent updates".
 * Source: ngu-canh/bai-web.html (Chapter 6 · Lesson 6.1). All code & terminal outputs come directly from the lesson.
 */
import { lamDeck, mongosh, js, term, runMongo, bang, two, cot, box, steps, icards, iconSvg, kw, vsd, c } from './_mgo-chung.mjs';

export const deck = {
  key: 'mgo-06-1',
  code: 'MGO 6.1',
  title: 'Single-document atomicity and concurrent updates',
  sub: 'conditional updates · writeConflicts · optimistic locking · idempotent batches',
};

/* SVG 1 — Everyday example: one sign-up sheet vs two sheets in two rooms. */
const signUpSheets = () => `<svg viewBox="0 0 1110 280" width="1110" height="280" font-family="Arial">
  <defs><marker id="m61a" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#c0392b"/></marker></defs>
  <rect x="8" y="8" width="526" height="264" rx="14" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="3"/>
  <text x="271" y="42" text-anchor="middle" font-size="22" font-weight="800" fill="#1f6b40">One sign-up sheet = 1 document</text>
  <rect x="38" y="58" width="466" height="128" rx="8" fill="#fff" stroke="#2f7d4f" stroke-width="2"/>
  <text x="64" y="86" font-size="17" font-weight="800" fill="#245077" font-family="Menlo,monospace">Name</text>
  <text x="184" y="86" font-size="17" font-weight="800" fill="#245077" font-family="Menlo,monospace">Phone</text>
  <text x="358" y="86" font-size="17" font-weight="800" fill="#245077" font-family="Menlo,monospace">Seat</text>
  <line x1="50" y1="98" x2="492" y2="98" stroke="#c9d5e2" stroke-width="2"/>
  <text x="64" y="126" font-size="17" fill="#666" font-family="Menlo,monospace">An</text>
  <text x="184" y="126" font-size="17" fill="#666" font-family="Menlo,monospace">0901-234</text>
  <text x="358" y="126" font-size="17" fill="#666" font-family="Menlo,monospace">#11</text>
  <rect x="48" y="140" width="446" height="34" rx="5" fill="#dff3e6"/>
  <text x="64" y="163" font-size="17" font-weight="700" fill="#1f6b40" font-family="Menlo,monospace">Binh</text>
  <text x="184" y="163" font-size="17" font-weight="700" fill="#1f6b40" font-family="Menlo,monospace">0908-777</text>
  <text x="358" y="163" font-size="17" font-weight="700" fill="#1f6b40" font-family="Menlo,monospace">#12</text>
  <text x="456" y="163" font-size="18" font-weight="800" fill="#1f6b40">✓</text>
  <text x="271" y="218" text-anchor="middle" font-size="19" font-weight="700" fill="#1f6b40">One pen writes the whole row at once</text>
  <text x="271" y="248" text-anchor="middle" font-size="17" fill="#555">Readers see before or after — never half a line</text>

  <rect x="562" y="8" width="540" height="264" rx="14" fill="#fdf0ee" stroke="#c0392b" stroke-width="3"/>
  <text x="832" y="42" text-anchor="middle" font-size="22" font-weight="800" fill="#a52a1d">Two sheets, two rooms = 2 documents</text>
  <rect x="586" y="62" width="186" height="120" rx="8" fill="#fff" stroke="#336791" stroke-width="2.5"/>
  <text x="679" y="92" text-anchor="middle" font-size="18" font-weight="800" fill="#336791">Room A: Seats</text>
  <text x="679" y="128" text-anchor="middle" font-size="17" fill="#333" font-family="Menlo,monospace">Binh → #12</text>
  <text x="679" y="162" text-anchor="middle" font-size="16" font-weight="700" fill="#1f6b40">written ✓</text>

  <line x1="776" y1="122" x2="880" y2="122" stroke="#c0392b" stroke-width="3.5" stroke-dasharray="7 5" marker-end="url(#m61a)"/>
  <text x="830" y="102" text-anchor="middle" font-size="16" font-weight="700" fill="#c0392b">walk</text>
  <text x="830" y="152" text-anchor="middle" font-size="16" font-weight="700" fill="#c0392b">trip! 💥</text>

  <rect x="890" y="62" width="186" height="120" rx="8" fill="#fff" stroke="#c0392b" stroke-width="2.5"/>
  <text x="983" y="92" text-anchor="middle" font-size="18" font-weight="800" fill="#c0392b">Room B: Paid</text>
  <text x="983" y="128" text-anchor="middle" font-size="17" fill="#c0392b" font-family="Menlo,monospace">Binh → ???</text>
  <text x="983" y="162" text-anchor="middle" font-size="16" font-weight="700" fill="#c0392b">missing ✗</text>

  <text x="832" y="218" text-anchor="middle" font-size="19" font-weight="700" fill="#a52a1d">Two separate acts — gap in between</text>
  <text x="832" y="248" text-anchor="middle" font-size="17" fill="#555">Reader sees unpaid seat · crash loses payment</text>
</svg>`;

/* SVG 2 — Atomicity boundary: 1 doc vs updateMany vs several commands. */
const atomicityScope = () => {
  const rows = [
    ['1 update · 1 doc', 'updateOne, findOneAndUpdate', 'ATOMIC ✓', '#2f7d4f', '#f1f9f4',
      'All fields, nested docs & arrays change together', 'Readers see before or after — never in between'],
    ['updateMany · N docs', 'one command, many docs', 'PER-DOC ONLY', '#e08a1e', '#fff7ef',
      'Each document is atomic, the command is NOT', 'Timeout or crash halfway → partial mix stays'],
    ['Several commands', 'updateOne + updateOne', 'NO GUARANTEE', '#c0392b', '#fdf0ee',
      'Zero isolation or rollback between commands', 'Redesign into 1 doc (Ch. 3) or use a transaction (6.2)'],
  ];
  let s = `<svg viewBox="0 0 1110 310" width="1110" height="310" font-family="Arial">`;
  rows.forEach(([k, sub, badge, m, bg, d1, d2], i) => {
    const y = 6 + i * 104;
    s += `<rect x="6" y="${y}" width="290" height="88" rx="12" fill="${bg}" stroke="${m}" stroke-width="2.5"/>`;
    s += `<text x="151" y="${y + 38}" text-anchor="middle" font-size="21" font-weight="800" fill="${m}">${k}</text>`;
    s += `<text x="151" y="${y + 66}" text-anchor="middle" font-size="16" fill="#555">${sub}</text>`;
    s += `<rect x="314" y="${y + 12}" width="212" height="64" rx="32" fill="${m}"/>`;
    s += `<text x="420" y="${y + 52}" text-anchor="middle" font-size="20" font-weight="800" fill="#fff">${badge}</text>`;
    s += `<rect x="544" y="${y}" width="560" height="88" rx="12" fill="#fff" stroke="${m}" stroke-width="2"/>`;
    s += `<text x="566" y="${y + 37}" font-size="19" font-weight="700" fill="#262626">${d1}</text>`;
    s += `<text x="566" y="${y + 67}" font-size="17" fill="#555">${d2}</text>`;
  });
  return s + '</svg>';
};

/* SVG 3 — WiredTiger document-level concurrency & silent retry. */
const wiredTigerRetry = () => `<svg viewBox="0 0 1110 196" width="1110" height="196" font-family="Arial">
  <defs>
    <marker id="m61g" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#2f7d4f"/></marker>
    <marker id="m61o" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#b85a2b"/></marker>
  </defs>
  <rect x="6" y="6" width="446" height="184" rx="12" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="229" y="36" text-anchor="middle" font-size="20" font-weight="800" fill="#1f6b40">Different docs → parallel</text>
  <rect x="28" y="54" width="112" height="44" rx="8" fill="#fff" stroke="#336791" stroke-width="2"/>
  <text x="84" y="82" text-anchor="middle" font-size="18" font-weight="700" fill="#336791">Writer 1</text>
  <line x1="142" y1="76" x2="270" y2="76" stroke="#2f7d4f" stroke-width="3" marker-end="url(#m61g)"/>
  <text x="206" y="66" text-anchor="middle" font-size="16" fill="#1f6b40" font-weight="700">no wait</text>
  <rect x="278" y="54" width="150" height="44" rx="8" fill="#fff" stroke="#2f7d4f" stroke-width="2"/>
  <text x="353" y="82" text-anchor="middle" font-size="18" font-weight="700" fill="#1f6b40" font-family="Menlo,monospace">doc A</text>

  <rect x="28" y="120" width="112" height="44" rx="8" fill="#fff" stroke="#336791" stroke-width="2"/>
  <text x="84" y="148" text-anchor="middle" font-size="18" font-weight="700" fill="#336791">Writer 2</text>
  <line x1="142" y1="142" x2="270" y2="142" stroke="#2f7d4f" stroke-width="3" marker-end="url(#m61g)"/>
  <text x="206" y="132" text-anchor="middle" font-size="16" fill="#1f6b40" font-weight="700">no wait</text>
  <rect x="278" y="120" width="150" height="44" rx="8" fill="#fff" stroke="#2f7d4f" stroke-width="2"/>
  <text x="353" y="148" text-anchor="middle" font-size="18" font-weight="700" fill="#1f6b40" font-family="Menlo,monospace">doc B</text>

  <rect x="476" y="6" width="628" height="184" rx="12" fill="#fff7ef" stroke="#e08a1e" stroke-width="2.5"/>
  <text x="790" y="36" text-anchor="middle" font-size="20" font-weight="800" fill="#b85a2b">Same doc → writeConflict + silent retry</text>
  <rect x="498" y="54" width="112" height="44" rx="8" fill="#fff" stroke="#336791" stroke-width="2"/>
  <text x="554" y="82" text-anchor="middle" font-size="18" font-weight="700" fill="#336791">Writer 1</text>
  <line x1="612" y1="76" x2="736" y2="92" stroke="#2f7d4f" stroke-width="3" marker-end="url(#m61g)"/>
  <text x="676" y="72" text-anchor="middle" font-size="16" font-weight="700" fill="#1f6b40">wins ✓</text>

  <rect x="498" y="120" width="112" height="44" rx="8" fill="#fff" stroke="#e08a1e" stroke-width="2"/>
  <text x="554" y="148" text-anchor="middle" font-size="18" font-weight="700" fill="#b85a2b">Writer 2</text>
  <line x1="612" y1="142" x2="736" y2="124" stroke="#b85a2b" stroke-width="3" stroke-dasharray="6 4" marker-end="url(#m61o)"/>
  <text x="676" y="156" text-anchor="middle" font-size="16" font-weight="700" fill="#c0392b">collides</text>

  <rect x="744" y="64" width="150" height="88" rx="10" fill="#fff" stroke="#e08a1e" stroke-width="3"/>
  <text x="819" y="100" text-anchor="middle" font-size="17" font-weight="800" fill="#262626" font-family="Menlo,monospace">_id:"luot"</text>
  <text x="819" y="130" text-anchor="middle" font-size="17" fill="#555" font-family="Menlo,monospace">n: 1 → 2</text>

  <line x1="896" y1="108" x2="932" y2="108" stroke="#b85a2b" stroke-width="3" marker-end="url(#m61o)"/>
  <rect x="940" y="64" width="146" height="88" rx="10" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <text x="1013" y="94" text-anchor="middle" font-size="17" font-weight="800" fill="#245077">WiredTiger</text>
  <text x="1013" y="118" text-anchor="middle" font-size="16" fill="#555">re-runs W2</text>
  <text x="1013" y="140" text-anchor="middle" font-size="16" font-weight="700" fill="#1f6b40">0 app errors</text>
</svg>`;

/* SVG 4 — Hot document queue vs sharded buckets. */
const hotDocDiagram = () => {
  let s = `<svg viewBox="0 0 1110 218" width="1110" height="218" font-family="Arial">` +
    `<defs><marker id="m61r" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#c0392b"/></marker>` +
    `<marker id="m61g2" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#2f7d4f"/></marker></defs>`;
  s += `<rect x="6" y="6" width="522" height="206" rx="12" fill="#fdf0ee" stroke="#c0392b" stroke-width="2.5"/>`;
  s += `<text x="267" y="36" text-anchor="middle" font-size="21" font-weight="800" fill="#a52a1d">Hot document = serialized queue</text>`;
  [0, 1, 2, 3].forEach((i) => {
    const y = 52 + i * 38;
    s += `<rect x="26" y="${y}" width="84" height="30" rx="6" fill="#fff" stroke="#c0392b" stroke-width="2"/>`;
    s += `<text x="68" y="${y + 21}" text-anchor="middle" font-size="16" font-weight="700" fill="#a52a1d">Write ${i + 1}</text>`;
    s += `<line x1="112" y1="${y + 15}" x2="230" y2="${89 + i * 24}" stroke="#c0392b" stroke-width="2.5" marker-end="url(#m61r)"/>`;
  });
  s += `<rect x="238" y="68" width="268" height="114" rx="10" fill="#fff" stroke="#c0392b" stroke-width="3"/>`;
  s += `<text x="372" y="102" text-anchor="middle" font-size="19" font-weight="800" fill="#a52a1d" font-family="Menlo,monospace">_id: "shop_wallet"</text>`;
  s += `<text x="372" y="132" text-anchor="middle" font-size="17" fill="#555">thousands of retries</text>`;
  s += `<text x="372" y="162" text-anchor="middle" font-size="17" font-weight="700" fill="#c0392b">stalls before CPU is busy</text>`;

  s += `<rect x="554" y="6" width="550" height="206" rx="12" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>`;
  s += `<text x="829" y="36" text-anchor="middle" font-size="21" font-weight="800" fill="#1f6b40">Sharded buckets = parallel writes</text>`;
  [0, 1, 2, 3].forEach((i) => {
    const y = 52 + i * 38;
    s += `<rect x="572" y="${y}" width="64" height="30" rx="6" fill="#fff" stroke="#336791" stroke-width="2"/>`;
    s += `<text x="604" y="${y + 21}" text-anchor="middle" font-size="16" font-weight="700" fill="#336791">W${i + 1}</text>`;
    s += `<line x1="638" y1="${y + 15}" x2="678" y2="${y + 15}" stroke="#2f7d4f" stroke-width="2.5" marker-end="url(#m61g2)"/>`;
    s += `<rect x="686" y="${y}" width="142" height="30" rx="6" fill="#fff" stroke="#2f7d4f" stroke-width="2"/>`;
    s += `<text x="757" y="${y + 21}" text-anchor="middle" font-size="16" font-weight="700" fill="#1f6b40" font-family="Menlo,monospace">bucket_${i}</text>`;
    s += `<line x1="830" y1="${y + 15}" x2="884" y2="${92 + i * 22}" stroke="#2f7d4f" stroke-width="2" stroke-dasharray="5 4" marker-end="url(#m61g2)"/>`;
  });
  s += `<rect x="892" y="72" width="194" height="106" rx="10" fill="#fff" stroke="#2f7d4f" stroke-width="2.5"/>`;
  s += `<text x="989" y="106" text-anchor="middle" font-size="18" font-weight="800" fill="#1f6b40" font-family="Menlo,monospace">$group + $sum</text>`;
  s += `<text x="989" y="136" text-anchor="middle" font-size="16" fill="#555">sum buckets</text>`;
  s += `<text x="989" y="160" text-anchor="middle" font-size="16" fill="#555">on read (Ch. 3.4)</text>`;
  return s + '</svg>';
};

/* SVG 5 — Lost update timeline: read-compute-write race. */
const lostUpdateDiagram = () => `<svg viewBox="0 0 1110 264" width="1110" height="264" font-family="Arial">
  <defs><marker id="m61d" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#c0392b"/></marker></defs>
  <text x="1040" y="24" text-anchor="middle" font-size="17" font-weight="700" fill="#666">time →</text>
  <line x1="110" y1="78" x2="870" y2="78" stroke="#c9dbec" stroke-width="3" stroke-dasharray="7 5"/>
  <line x1="110" y1="176" x2="870" y2="176" stroke="#f0cba8" stroke-width="3" stroke-dasharray="7 5"/>
  <text x="10" y="84" font-size="20" font-weight="800" fill="#336791">Proc A</text>
  <text x="10" y="182" font-size="20" font-weight="800" fill="#b85a2b">Proc B</text>

  <rect x="110" y="46" width="206" height="64" rx="10" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <text x="213" y="72" text-anchor="middle" font-size="17" font-weight="800" fill="#245077">1. findOne()</text>
  <text x="213" y="98" text-anchor="middle" font-size="17" fill="#333" font-family="Menlo,monospace">items: [X]</text>

  <rect x="236" y="144" width="206" height="64" rx="10" fill="#fff7ef" stroke="#e08a1e" stroke-width="2.5"/>
  <text x="339" y="170" text-anchor="middle" font-size="17" font-weight="800" fill="#b85a2b">2. findOne()</text>
  <text x="339" y="196" text-anchor="middle" font-size="17" fill="#333" font-family="Menlo,monospace">items: [X]</text>

  <rect x="372" y="46" width="224" height="64" rx="10" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <text x="484" y="72" text-anchor="middle" font-size="17" font-weight="800" fill="#245077">3. compute + write</text>
  <text x="484" y="98" text-anchor="middle" font-size="17" font-weight="700" fill="#1f6b40" font-family="Menlo,monospace">items: [X, A]</text>

  <rect x="636" y="144" width="234" height="64" rx="10" fill="#fdf0ee" stroke="#c0392b" stroke-width="3"/>
  <text x="753" y="170" text-anchor="middle" font-size="17" font-weight="800" fill="#a52a1d">4. compute + write</text>
  <text x="753" y="196" text-anchor="middle" font-size="17" font-weight="700" fill="#c0392b" font-family="Menlo,monospace">items: [X, B]</text>

  <path d="M598,78 Q664,78 692,138" fill="none" stroke="#c0392b" stroke-width="3" stroke-dasharray="6 4" marker-end="url(#m61d)"/>
  <text x="706" y="114" font-size="16" font-weight="800" fill="#c0392b">B overwrites A!</text>

  <rect x="900" y="76" width="202" height="106" rx="12" fill="#fdf0ee" stroke="#c0392b" stroke-width="3"/>
  <text x="1001" y="110" text-anchor="middle" font-size="19" font-weight="800" fill="#c0392b">LOST UPDATE</text>
  <text x="1001" y="138" text-anchor="middle" font-size="17" fill="#333">Item A vanished</text>
  <text x="1001" y="164" text-anchor="middle" font-size="17" font-weight="700" fill="#a52a1d">with zero errors</text>

  <text x="555" y="248" text-anchor="middle" font-size="18" fill="#555">Between read and write, another client changed the document — blind write-back erases it.</text>
</svg>`;

/* SVG 6 — updateMany interrupted halfway & blind rerun double-increment. */
const updateManyBar = () => `<svg viewBox="0 0 1110 156" width="1110" height="156" font-family="Arial">
  <text x="6" y="22" font-size="18" font-weight="800" fill="#404040">Run 1 — interrupted at 40 ms (MaxTimeMSExpired):</text>
  <rect x="6" y="32" width="236" height="42" rx="6" fill="#2f7d4f"/>
  <text x="124" y="59" text-anchor="middle" font-size="17" font-weight="700" fill="#fff">3,693 → diem: 1</text>
  <rect x="246" y="28" width="6" height="50" fill="#c0392b"/>
  <rect x="256" y="32" width="848" height="42" rx="6" fill="#e9ecef" stroke="#bfbfbf" stroke-width="1.5"/>
  <text x="680" y="59" text-anchor="middle" font-size="18" font-weight="700" fill="#404040">296,307 untouched → diem: 0   (NO rollback!)</text>

  <text x="6" y="102" font-size="18" font-weight="800" fill="#c0392b">Run 2 — blind rerun of $inc (interrupted again):</text>
  <rect x="6" y="112" width="236" height="42" rx="6" fill="#c0392b"/>
  <text x="124" y="139" text-anchor="middle" font-size="17" font-weight="800" fill="#fff">3,693 → diem: 2 ✗</text>
  <rect x="248" y="112" width="152" height="42" rx="6" fill="#2f7d4f"/>
  <text x="324" y="139" text-anchor="middle" font-size="17" font-weight="700" fill="#fff">905 → 1</text>
  <rect x="406" y="112" width="698" height="42" rx="6" fill="#e9ecef" stroke="#bfbfbf" stroke-width="1.5"/>
  <text x="755" y="139" text-anchor="middle" font-size="18" font-weight="700" fill="#404040">295,402 untouched → diem: 0</text>
</svg>`;

/* SVG 7 — Two documents, two commands: torn read between updates. */
const tornReadDiagram = () => `<svg viewBox="0 0 1110 194" width="1110" height="194" font-family="Arial">
  <defs><marker id="m61t" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#b85a2b"/></marker></defs>
  <rect x="6" y="10" width="322" height="174" rx="12" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <text x="167" y="40" text-anchor="middle" font-size="20" font-weight="800" fill="#245077">t1 · Command 1</text>
  <text x="167" y="74" text-anchor="middle" font-size="17" font-weight="700" fill="#333" font-family="Menlo,monospace">A: $inc { du: -1000 }</text>
  <rect x="28" y="96" width="278" height="34" rx="6" fill="#fff" stroke="#336791" stroke-width="1.5"/>
  <text x="167" y="119" text-anchor="middle" font-size="17" fill="#245077" font-family="Menlo,monospace">A = 999,000</text>
  <rect x="28" y="138" width="278" height="34" rx="6" fill="#fff" stroke="#bfbfbf" stroke-width="1.5"/>
  <text x="167" y="161" text-anchor="middle" font-size="17" fill="#555" font-family="Menlo,monospace">B = 1,000,000</text>

  <line x1="332" y1="97" x2="380" y2="97" stroke="#b85a2b" stroke-width="3.5" marker-end="url(#m61t)"/>

  <rect x="388" y="10" width="334" height="174" rx="12" fill="#fdf0ee" stroke="#c0392b" stroke-width="3"/>
  <text x="555" y="38" text-anchor="middle" font-size="20" font-weight="800" fill="#c0392b">t2 · Between commands!</text>
  <text x="555" y="70" text-anchor="middle" font-size="18" font-weight="700" fill="#a52a1d">Reader sums A + B:</text>
  <text x="555" y="112" text-anchor="middle" font-size="28" font-weight="800" fill="#c0392b" font-family="Menlo,monospace">1,999,000 đ</text>
  <text x="555" y="142" text-anchor="middle" font-size="17" fill="#555">1,000 đ "missing" in reports</text>
  <text x="555" y="167" text-anchor="middle" font-size="16" font-weight="700" fill="#a52a1d">Crash here → money gone forever</text>

  <line x1="726" y1="97" x2="774" y2="97" stroke="#b85a2b" stroke-width="3.5" marker-end="url(#m61t)"/>

  <rect x="782" y="10" width="322" height="174" rx="12" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="943" y="40" text-anchor="middle" font-size="20" font-weight="800" fill="#1f6b40">t3 · Command 2</text>
  <text x="943" y="74" text-anchor="middle" font-size="17" font-weight="700" fill="#333" font-family="Menlo,monospace">B: $inc { du: +1000 }</text>
  <rect x="804" y="92" width="278" height="52" rx="6" fill="#fff" stroke="#2f7d4f" stroke-width="1.5"/>
  <text x="943" y="114" text-anchor="middle" font-size="16" fill="#1f6b40" font-family="Menlo,monospace">A = 999,000</text>
  <text x="943" y="137" text-anchor="middle" font-size="16" fill="#1f6b40" font-family="Menlo,monospace">B = 1,001,000</text>
  <text x="943" y="172" text-anchor="middle" font-size="18" font-weight="800" fill="#1f6b40">Total = 2,000,000 ✓</text>
</svg>`;

export const slides = lamDeck({ chuong: 'Chapter 6 — Transactions and…', bai: '6.1' }, [
  { cover: true, t: 'Single-document atomicity<br>&amp; concurrent updates', sub: 'What MongoDB guarantees without transactions —<br>conditional updates, optimistic locking, and safe batches.' },

  { t: 'What you will get from this lesson', body: icards([
    [iconSvg('<rect x="4" y="4" width="16" height="16" rx="3"/><path d="M9 12l2 2 4-4"/>', '#2f7d4f'),
      'Exact atomicity boundary', 'What is guaranteed all-or-nothing — one doc vs <b>updateMany</b> vs multiple commands.'],
    [iconSvg('<path d="M4 7h16M4 12h10M4 17h7"/><circle cx="18" cy="15" r="3"/>', '#336791'),
      'Conditional updates', 'Combine check, stock deduction, and reservation in one step — and read <b>matchedCount</b>.'],
    [iconSvg('<path d="M12 3v18M5 8l7-5 7 5M5 16l7 5 7-5"/>', '#e08a1e'),
      'WiredTiger &amp; hot docs', 'How silent retries keep counters exact — and why a hot document turns into a queue.'],
    [iconSvg('<rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/>', '#b85a2b'),
      'Optimistic locking', 'Prevent lost updates with a version field <b>v</b>, bounded retries, and HTTP <b>409 Conflict</b>.'],
    [iconSvg('<path d="M4 12a8 8 0 0 1 14-5l2 2M20 12a8 8 0 0 1-14 5l-2-2"/>', '#2f7d4f'),
      'Idempotent batches', 'Why interrupted <b>updateMany</b> leaves partial state — and how a marker field makes reruns safe.'],
    [iconSvg('<rect x="3" y="5" width="7" height="14" rx="2"/><rect x="14" y="5" width="7" height="14" rx="2"/><path d="M10 12h4"/>', '#c0392b'),
      'Multi-doc torn reads', 'What readers see during a two-account transfer — and why Lesson 6.2 introduces transactions.'],
  ], 3, { fs: 18 }) + box('From Lesson 2.5 to Chapter 6', 'Lesson 2.5 prevented overselling with one conditional update. This lesson draws the <b>exact line</b> where single-document atomicity holds, where it stops, and how to handle concurrent writers safely.', 'lam') },

  { t: 'Everyday example first: one sign-up sheet', body: `${signUpSheets()}
<p style="font-size:22px;margin:0">Whoever holds the pen writes a <b>whole line</b> — name, phone, seat — before passing it on; nobody sees half a line. Split seats and payments onto two sheets in two rooms, and a gap opens between two acts.</p>
${two(box('One sheet = single document', 'One write changes it completely or not at all; readers see before or after, never halfway.', 'xanh'),
  box('Two sheets = two documents', 'Walking between rooms exposes an unpaid seat — and tripping on the stairs loses the payment.', 'do2'))}` },

  { t: 'Where MongoDB’s atomicity starts and stops', body: `${atomicityScope()}
${box('Design rule (Chapter 3 + Chapter 6)', 'MongoDB guarantees atomicity at the <b>single-document level</b> — including every embedded document and array element modified by that write. Put data that must change together in one document whenever practical.', 'lam')}
<p class="nho" style="margin:0">Reference: MongoDB Docs — <i>Atomicity and Transactions</i>: “A write operation is atomic on the level of a single document, even if it modifies multiple embedded documents.”</p>` },

  { t: 'Everything in one document, in one step', body: runMongo(`// SP017 starts at M stock: 7 — check >= 2, decrement, and record hold
db.sp.updateOne(
  { _id: 'SP017',
    variants: { $elemMatch: { size: 'M', stock: { $gte: 2 } } } },
  { $inc: { 'variants.$.stock': -2, giuChoTong: 2 },
    $push: { giuCho: { don: 'D-9001', size: 'M', sl: 2,
      het: new Date('2026-11-24T08:15:00Z') } } })`,
`{
  acknowledged: true,
  insertedId: null,
  matchedCount: 1,
  modifiedCount: 1,
  upsertedCount: 0
}`, { hl: [4, 5, 6, 7], hlOut: [4, 5] }) +
two(
  box('Three actions, one atomic write', `${c('$elemMatch')} checks size M stock ≥ 2; ${c('variants.$.stock')} decrements the matched item; ${c('$inc')} &amp; ${c('$push')} log the hold.`, 'xanh'),
  box('Zero intermediate state', 'No client can ever see M at stock 5 without the reservation, or the reservation without stock deducted — readers see before or after.', 'lam')
) },

  { t: 'After the update — and when the check fails', body: two(
    cot(
      term(`ch6> db.sp.findOne({ _id: 'SP017' },
  { _id: 0, 'variants.size': 1,
    'variants.stock': 1, giuChoTong: 1, giuCho: 1 })
{
  variants: [
    { size: 'S', stock: 23 }, { size: 'M', stock: 5 },
    { size: 'L', stock: 21 }, { size: 'XL', stock: 13 }
  ],
  giuCho: [ { don: 'D-9001', size: 'M', sl: 2,
    het: ISODate('2026-11-24T08:15:00.000Z') } ],
  giuChoTong: 2
}`, { sm: true, hl: [6, 9, 11] }),
      box('Result in DB', 'Size M dropped from <b>7 → 5</b> and the hold for <b>D-9001</b> appeared together.', 'xanh')
    ),
    cot(
      mongosh(`// Request 50 shirts (only 5 left in size M)
db.sp.updateOne(
  { _id: 'SP017', variants: {
      $elemMatch: { size: 'M', stock: { $gte: 50 } } } },
  { $inc: { 'variants.$.stock': -50, giuChoTong: 50 },
    $push: { giuCho: { don: 'D-9002', sl: 50 } } })`, { sm: true, hl: [4] }),
      term(`{
  acknowledged: true,
  matchedCount: 0,
  modifiedCount: 0,
  upsertedCount: 0
}`, { sm: true, hl: [3, 4] }),
      box('Most common bug', `${c('matchedCount: 0')} means <b>out of stock</b>. Code that ignores it and replies “reserved!” oversells silently.`, 'do2')
    ),
    ''
  ) },

  { t: 'Two writers, one document: WiredTiger retries', body: `${wiredTigerRetry()}
${term(`$ # 4 processes × 2,000 increments on { _id: "luot" } (MongoDB 8.0)
$ for p in 1 2 3 4; do mongosh --quiet ch6 --eval 'for (let i=0; i<2000; i++)
    db.dem.updateOne({ _id: "luot" }, { $inc: { n: 1 } })' & done; wait
n = 8000 | writeConflicts tăng thêm 5363`, { sm: true, hl: [4] })}
${box('Remember this number for Lesson 6.2', 'The counter is exact (<b>8,000</b>) even after <b>5,363</b> internal retries — you saw zero errors. Inside a <b>transaction</b>, the engine cannot retry for you: the exact same collision returns a <b>WriteConflict</b> error to your app.', 'lam')}` },

  { t: 'Trap: a hot document is a queue', body: `${hotDocDiagram()}
${vsd(
  `<p style="font-size:20px;margin:0"><b>Single global document under heavy load</b></p>
<ul style="font-size:19px;margin:6px 0 0">
<li>One global counter, one “shop wallet” every order credits, or a viral post’s ${c('views')} field</li>
<li>Every write is serialized; thousands of ${c('writeConflicts')} = thousands of wasted retries</li>
<li>Becomes the bottleneck long before CPU or disk is busy</li>
</ul>`,
  `<p style="font-size:20px;margin:0"><b>Spread writes across buckets</b></p>
<ul style="font-size:19px;margin:6px 0 0">
<li>One counter document per time slice or hash bucket (Lesson 3.4)</li>
<li>Writers hit different documents in parallel with almost zero conflicts</li>
<li>Sum buckets with aggregation when reading the total</li>
</ul>`,
  '✗ Hot document bottleneck', '✓ Bucketed / sharded counters'
)}` },

  { t: 'When one update is not enough: lost updates', body: `${lostUpdateDiagram()}
<p style="font-size:22px;margin:0">${c('$inc')} handles stock and counters — but some rules live in app code (tiered cart discounts at ≥ 10 items, pricing engines, validation libraries). That forces a <b>read → compute → write</b> cycle.</p>
${two(
  box('The lost update', 'Two separate commands have zero isolation between them. Process B writes back stale state and silently erases Process A’s item.', 'do2'),
  box('The fix: optimistic locking', `Store a version number ${c('v')}. Write only if ${c('v')} still matches what you read, and increment ${c('v')} in the same atomic update.`, 'xanh')
)}` },

  { t: 'Optimistic locking in code (gio-ver.js)', body: runMongo(`// _demo/gio-ver.js — optimistic locking with version field v
for (;;) {
  const h = db.gio.findOne({ _id: 'GIO-VER' });      // 1. read doc & remember v
  const it = [...h.items, mon];                      // 2. compute in app code
  const r = db.gio.updateOne({ _id: 'GIO-VER', v: h.v },
    { $set: { items: it, tong: tinhTong(it) }, $inc: { v: 1 } });
  if (r.matchedCount === 1) break;                   // 3. won; else re-read & retry
}`,
`tiến trình 2: thêm 50 món, khoá lạc quan phải thử lại 15 lần
tiến trình 4: thêm 50 món, khoá lạc quan phải thử lại 20 lần
tiến trình 3: thêm 50 món, khoá lạc quan phải thử lại 40 lần
tiến trình 1: thêm 50 món, khoá lạc quan phải thử lại 41 lần
GIO-THO: 197 món, tong 1871500, v undefined
GIO-VER: 200 món, tong 1900000, v 200`, { hl: [5, 6], hlOut: [5, 6] }) +
box('4 processes × 50 items each', 'Blind cart <b>GIO-THO</b> lost 3 items (197/200) and got the wrong total. Versioned cart <b>GIO-VER</b> has exactly <b>200 items, v = 200</b>, and the exact total — paying only a handful of retries.', 'xanh') },

  { t: 'Optimistic locking over HTTP: 409 Conflict', body: runMongo(`// _demo/node/gio-409.mjs — PUT /gio/:id (client sends back the v it loaded)
const { v, items } = JSON.parse(body);
const r = await gio.updateOne({ _id: id, v },
  { $set: { items, tong: tinhTong(items) }, $inc: { v: 1 } });
if (r.matchedCount === 0) {
  res.statusCode = 409;
  return res.end(JSON.stringify({ loi: 'Giỏ đã đổi ở nơi khác, tải lại rồi thử lại' }));
}
res.end(JSON.stringify({ v: v + 1 }));`,
`$ node node/gio-409.mjs
tab điện thoại → 200 {"v":1}
tab laptop     → 409 {"loi":"Giỏ đã đổi ở nơi khác, tải lại rồi thử lại"}
trong DB: {"_id":"G1","v":1,"items":[{"sp":"SP017","gia":150000,"sl":1}],"tong":150000}`, { hl: [3, 6], hlOut: [2, 3] }) +
two(
  box('Built into libraries', `Mongoose: ${c('optimisticConcurrency')} (Ch. 8) · Spring Data: ${c('@Version')} (Spring Boot 7.5). Both check the version automatically on save.`, 'lam'),
  box('No SELECT FOR UPDATE', 'Unlike PostgreSQL (Lesson 11.4), MongoDB has no row lock you can hold across commands outside a transaction.', '')
) },

  { t: 'Trap: unbounded retry loops', body: `${vsd(
  `<p style="font-size:20px;margin:0"><b>Infinite loop or stale retry</b></p>
<ul style="font-size:19px;margin:6px 0 0">
<li>${c('for (;;)')} spins forever during a flash sale or buggy client storm</li>
<li>Retrying with the <b>old computed value</b> without re-reading turns it back into a blind overwrite</li>
</ul>`,
  `<p style="font-size:20px;margin:0"><b>Bounded retries + jitter + re-read</b></p>
<ul style="font-size:19px;margin:6px 0 0">
<li>Cap attempts (e.g., 3–5×) with a short random delay (jitter)</li>
<li>Always <b>re-read</b> before recomputing — then fail cleanly with HTTP <b>409</b> or <b>503</b></li>
</ul>`,
  '✗ Dangerous in production', '✓ Production-safe loop'
)}
<p style="font-size:21px;font-weight:700;margin:4px 0 0;color:#245077">Production optimistic-locking flow:</p>
${steps([
  `<b>Read</b> the latest document and capture its current version ${c('v')}.`,
  '<b>Compute</b> the new state fresh in application code from that read.',
  `<b>Update conditionally</b> with filter ${c('{ _id, v }')} and ${c('$inc: { v: 1 }')}.`,
  `If ${c('matchedCount === 0')}, sleep a short jitter and retry from step 1 (max N tries) — else return <b>409 / 503</b>.`,
])}` },

  { t: 'updateMany is NOT all-or-nothing', body: `${updateManyBar()}
${term(`ch6> db.sv.updateMany({}, { $inc: { diem: 1 } }, { maxTimeMS: 40 }) // 300,000 docs
updateMany lỗi: MaxTimeMSExpired
[ { _id: 0, n: 296307 }, { _id: 1, n: 3693 } ]

ch6> db.sv.updateMany({}, { $inc: { diem: 1 } }, { maxTimeMS: 40 }) // blind rerun!
chạy lại, lỗi: MaxTimeMSExpired
[ { _id: 0, n: 295402 }, { _id: 1, n: 905 }, { _id: 2, n: 3693 } ]`, { sm: true, hl: [3, 7] })}
${box('Trap — re-running a non-idempotent batch update', 'Any interruption (timeout, failover, killed op, dropped connection) leaves partial progress with <b>no undo</b>. Re-running <b>$inc</b> gave 3,693 students <b>2 points</b> — with money, that is paying a bonus twice.', 'do2')}` },

  { t: 'Fix: make batch jobs idempotent', body: runMongo(`// Mark each document in the same atomic update, and filter out already-marked docs
let lan = 0, r;
do {
  lan++;
  try {
    r = db.sv.updateMany({ dot: { $ne: 'cong-T11' } },
      { $inc: { diem: 1 }, $set: { dot: 'cong-T11' } }, { maxTimeMS: 400 });
  } catch (e) { r = null; print('lượt', lan, 'bị ngắt:', e.codeName); }
} while (!r || r.modifiedCount > 0);`,
`lượt 1 bị ngắt: MaxTimeMSExpired
…
lượt 11 bị ngắt: MaxTimeMSExpired
xong sau 13 lượt
[ { _id: 1, n: 300000 } ]`, { hl: [6, 7], hlOut: [4, 5] }) +
box('The marker-field pattern', `<b>Idempotent</b> = running twice has the exact same effect as once. Filtering on ${c("dot: { $ne: 'cong-T11' }")} and setting ${c('dot')} in the same update lets monthly interest, bulk pricing, and migrations (Lesson 3.4) survive crashes without transactions.`, 'xanh') },

  { t: 'Two documents, two commands: torn reads', body: `${tornReadDiagram()}
${term(`$ # 1 writer moves 1,000 đ back & forth 3,000× while 1 reader checks A + B 3,000×
đọc: 3000 lần, 1529 lần tổng ≠ 2.000.000 (thấp nhất 1999000)
ghi: xong 3000 lần chuyển
[{"_id":"A","du":1000000},{"_id":"B","du":1000000}]`, { sm: true, hl: [2] })}
${two(
  box('Way out 1: single-doc ledger', 'Store each transfer as <b>one ledger document</b> holding both legs; compute balances via aggregation.', 'xanh'),
  box('Way out 2: transaction (Lesson 6.2)', 'Wrap both updates in a multi-document transaction — this exact reader will see wrong totals <b>0 times</b>.', 'lam')
)}` },

  { t: 'Choosing the right concurrency tool', body: `${bang(
  ['Scenario', 'Best tool', 'On conflict or crash', 'Watch out for'],
  [
    ['Stock check / counter (1 doc)', `Conditional ${c('updateOne')} (${c('$elemMatch')}, ${c('$inc')})`, `Engine retries silently;<br>${c('matchedCount: 0')} if check fails`, `Ignoring ${c('matchedCount')}; hot-doc queue`],
    ['Read–compute–write (1 doc)', `Optimistic locking (${c('v')} in filter + ${c('$inc: { v: 1 }')})`, 'Mismatch → re-read & retry, or HTTP 409', 'Unbounded loops; writing stale values'],
    ['Bulk batch job (N docs)', `Idempotent ${c('updateMany')} (marker + ${c('$ne')})`, 'Partial progress stays; rerun until 0 modified', `Re-running ${c('$inc')}/${c('$mul')} without a marker`],
    ['All-or-nothing (N docs)', 'Single-doc redesign or Transaction (6.2)', 'Readers see no torn state; crash rolls back', `Higher cost; must handle ${c('WriteConflict')}`],
  ],
  { crit: true, co: 18 }
)}
${box('Done-when check for every write', 'For every write in your codebase, you should be able to answer: <b>does it touch one document or several — and what would a concurrent reader or a mid-flight crash see?</b>', 'lam')}` },

  { t: 'At work: “the cart loses items on two tabs”', body: `<p style="font-size:22px;margin:0">Classic outsourcing ticket: a customer adds an item on their phone and another on their laptop — one vanishes.</p>
${vsd(
  js(`// Read, modify, write whole doc — NO version check!
const cart = await Cart.findById(id);
cart.items.push(item);
await cart.save();`, { sm: true, hl: [4] }) +
  `<p style="font-size:19px;margin:8px 0 0">The second ${c('save()')} overwrites the entire ${c('items')} array loaded before the first tab saved.</p>`,
  `<ul style="font-size:19px;margin:0">
<li><b>Fix A — single atomic update:</b> ${c('$push')} the item and recompute the total in the same update pipeline (Lesson 2.4).</li>
<li><b>Fix B — optimistic locking:</b> include ${c('v')} in the filter, ${c('$inc: { v: 1 }')}, return HTTP <b>409</b> on mismatch.</li>
</ul>`,
  '✗ What you find in the repo', '✓ Two clean fixes in your PR'
)}
${box('How to win code review', 'Include a <b>reproduction script</b> in the PR description that fires two concurrent requests — showing the lost item <b>before</b> your fix and zero lost items <b>after</b>. Reviewers trust a runnable repro far more than “should be fixed”.', 'xanh')}` },

  { t: 'What an interviewer will ask', body: bang(
  ['Interview question', 'Strong, concise answer'],
  [
    ['What is atomic without a transaction?', 'One write operation on <b>one document</b>, including all embedded docs and arrays it modifies. Not multi-doc commands, not multiple commands.'],
    ['How do you prevent overselling?', `Put the check inside the update filter: ${c('{ _id, stock: { $gte: qty } }')}<br>with ${c('$inc: { stock: -qty }')}, then inspect ${c('modifiedCount')}.`],
    ['What is optimistic locking & when to use it?', `A version field ${c('v')} checked in the filter and incremented by the update; mismatch → re-read &amp; retry or HTTP 409. Best for rare-conflict read–compute–write.`],
    ['updateMany failed halfway — what state is the data in?', 'Partially updated. Make the job <b>idempotent</b> (marker field + filter) and rerun until nothing is modified — or use a transaction if size allows.'],
    ['Does MongoDB have SELECT FOR UPDATE?', `No row lock you can hold across commands outside a transaction. Engine serializes &amp; retries single-doc writes; inside a tx, the 2nd writer gets ${c('WriteConflict')}.`],
  ],
  { crit: true, co: 19 }
) },

  { t: 'Practice: three hands-on challenges', body: `<ol style="font-size:20px;gap:4px">
<li>Reserve 1× <b>L</b> <i>and</i> 1× <b>XL</b> of ${c('SP017')} in <b>one update</b> only if both have stock (${c('$and')}, ${c('$elemMatch')}, ${c('arrayFilters')}). What if XL is out?</li>
<li>Limit ${c('_demo/gio-ver.js')} to <b>3 retries</b> and count misses. With 4 processes, is ${c('items = 200 − misses')} still exact?</li>
<li>Make a nightly interest job (${c('$mul: { du: 1.004 }')} on 100k accounts) safe to rerun after a crash.</li>
</ol>
${mongosh(`// Solution 1 — atomic check & decrement on two variants in one doc
db.sp.updateOne(
  { _id: 'SP017', $and: [{ variants: { $elemMatch: { size: 'L', stock: { $gte: 1 } } } },
                         { variants: { $elemMatch: { size: 'XL', stock: { $gte: 1 } } } }] },
  { $inc: { 'variants.$[l].stock': -1, 'variants.$[xl].stock': -1 } },
  { arrayFilters: [{ 'l.size': 'L' }, { 'xl.size': 'XL' }] })`, { sm: true, hl: [3, 4] })}
${box('Answers 1–3', `<b>1)</b> If XL is out, ${c('matchedCount: 0')} and <b>neither</b> size changes. <b>2)</b> Yes: ${c('v = items = 200 − misses')}; giving up is safe, stale writes are not. <b>3)</b> ${c("updateMany({ laiThang: { $ne: '2026-11' } }, [{ $set: { du: { $multiply: ['$du', 1.004] }, laiThang: '2026-11' } }])")} until ${c('modifiedCount === 0')} (Decimal128 for real money).`, 'xanh')}` },

  { t: 'Check yourself', to: true, giua: true, body: `<ol>
<li>Four processes ran 8,000 increments and hit <b>5,363 writeConflicts</b>, yet returned zero errors and exact 8,000. Why — and why is a hot document still a trap?</li>
<li>When an optimistic-locking update returns ${c('matchedCount: 0')}, why must you <b>re-read</b> before retrying instead of sending the old computed value again?</li>
<li>Why is blindly re-running an interrupted ${c('updateMany')} with ${c('$inc')} worse than leaving it partial?</li>
</ol>
${box('Answers', '1) WiredTiger silently discards and retries single-document conflicts outside transactions — correct, but writes serialize into a queue and waste CPU. 2) Sending the old value overwrites the winning change, reintroducing the lost update. 3) Documents already updated before the crash get incremented a second time; make it idempotent with a marker field first.', 'xanh')}` },

  { t: 'Summary &amp; key terms', body: `<ul style="font-size:21px;gap:12px">
<li><b>Atomic</b> = one write on <b>one document</b> (all embedded fields &amp; arrays) — nothing larger without a transaction.</li>
<li>Put business checks in the update <b>filter</b> and always inspect ${c('matchedCount')} / ${c('modifiedCount')}.</li>
<li>WiredTiger silently retries single-doc ${c('writeConflicts')}, but a <b>hot document</b> becomes a serialized queue.</li>
<li>Read–compute–write needs <b>optimistic locking</b>: check ${c('v')} in filter, ${c('$inc: { v: 1 }')}, bounded retries or 409.</li>
<li>${c('updateMany')} can stop halfway; make batch jobs <b>idempotent</b> with a marker field + ${c('$ne')} filter.</li>
<li>Two docs changed by two commands expose <b>torn reads</b> — a crash in between leaves half-done state.</li>
</ul>
<div style="display:flex;flex-wrap:wrap;gap:6px;font-size:16px;margin:6px 0">${kw('1-doc atomicity')}${kw('Conditional update')}${kw('Write conflict')}${kw('Lost update')}${kw('Optimistic locking')}${kw('Idempotent')}${kw('Hot document')}</div>
${box('Next — Lesson 6.2: Multi-document transactions', `Cross the single-document line: wrap the two-account transfer in a transaction so readers see wrong totals <b>0 times</b> — and handle ${c('WriteConflict')} retries in app code.`, 'lam')}` },
]);
