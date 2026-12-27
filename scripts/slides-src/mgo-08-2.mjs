/**
 * mgo-08-2 — MongoDB · Chapter 8 · Lesson 8.2 "Mongoose: schemas, validation, middleware, lean and populate".
 * Nguồn: ngu-canh/bai-web.html (Mongoose 9.13 · MongoDB 8.0 lab).
 */
import { lamDeck, js, term, bang, two, cot, box, steps, cards, icards, iconSvg, vsd, c } from './_mgo-chung.mjs';

export const deck = {
  key: 'mgo-08-2',
  code: 'MGO 8.2',
  title: 'Mongoose: schemas, validation, middleware, lean and populate',
  sub: 'Protected vs bypassed paths · strictQuery · unique · lean · populate vs N+1 vs $lookup',
};

const TERM_NODE = 'terminal · Node.js · Mongoose 9.13';

/* SVG 1 (Slide 3): Clinic metaphor — front door receptionist vs side doors vs building lock. */
const clinicMetaphor = () => `<svg viewBox="0 0 1110 275" width="1110" height="275" font-family="Arial">
  <defs>
    <marker id="mc1" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto">
      <path d="M0,0 L10,5 L0,10 z" fill="#b85a2b"/>
    </marker>
    <marker id="mc2" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto">
      <path d="M0,0 L10,5 L0,10 z" fill="#2f7d4f"/>
    </marker>
    <marker id="mc3" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto">
      <path d="M0,0 L10,5 L0,10 z" fill="#c0392b"/>
    </marker>
    <marker id="mc4" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto">
      <path d="M0,0 L10,5 L0,10 z" fill="#336791"/>
    </marker>
  </defs>
  <!-- Clinic building frame -->
  <rect x="285" y="6" width="815" height="264" rx="14" fill="#fafafa" stroke="#8a8a8a" stroke-width="2.5"/>
  <text x="692" y="27" text-anchor="middle" font-size="16" font-weight="800" fill="#666" letter-spacing="1">CLINIC BUILDING</text>

  <!-- Row 1: Front door -->
  <rect x="10" y="38" width="215" height="66" rx="10" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="117" y="66" text-anchor="middle" font-size="20" font-weight="800" fill="#1f6b40">Patient</text>
  <text x="117" y="90" text-anchor="middle" font-size="16" fill="#555">walks in front door</text>
  <line x1="227" y1="71" x2="306" y2="71" stroke="#2f7d4f" stroke-width="3" marker-end="url(#mc2)"/>
  <rect x="310" y="38" width="428" height="66" rx="10" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="524" y="65" text-anchor="middle" font-size="19" font-weight="800" fill="#1f6b40">Front door — Receptionist desk</text>
  <text x="524" y="90" text-anchor="middle" font-size="16" fill="#444">Checks name, date of birth, insurance format ✓</text>
  <line x1="740" y1="71" x2="778" y2="71" stroke="#2f7d4f" stroke-width="3" marker-end="url(#mc2)"/>

  <!-- Row 2: Side door -->
  <rect x="10" y="116" width="215" height="66" rx="10" fill="#fff7ef" stroke="#e08a1e" stroke-width="2.5"/>
  <text x="117" y="144" text-anchor="middle" font-size="20" font-weight="800" fill="#b85a2b">Clinic staff</text>
  <text x="117" y="168" text-anchor="middle" font-size="16" fill="#555">carries files inside</text>
  <line x1="227" y1="149" x2="306" y2="149" stroke="#b85a2b" stroke-width="3" marker-end="url(#mc1)"/>
  <rect x="310" y="116" width="428" height="66" rx="10" fill="#fff7ef" stroke="#e08a1e" stroke-width="2.5"/>
  <text x="524" y="143" text-anchor="middle" font-size="19" font-weight="800" fill="#b85a2b">Side door — Staff entrance</text>
  <text x="524" y="168" text-anchor="middle" font-size="16" fill="#444">Walks straight past the reception desk</text>
  <line x1="740" y1="149" x2="778" y2="149" stroke="#b85a2b" stroke-width="3" marker-end="url(#mc1)"/>

  <!-- Row 3: Lab window -->
  <rect x="10" y="194" width="215" height="66" rx="10" fill="#fdf0ee" stroke="#c0392b" stroke-width="2.5"/>
  <text x="117" y="222" text-anchor="middle" font-size="20" font-weight="800" fill="#a52a1d">Lab courier</text>
  <text x="117" y="246" text-anchor="middle" font-size="16" fill="#555">hands in results</text>
  <line x1="227" y1="227" x2="306" y2="227" stroke="#c0392b" stroke-width="3" stroke-dasharray="6 4" marker-end="url(#mc3)"/>
  <rect x="310" y="194" width="428" height="66" rx="10" fill="#fdf0ee" stroke="#c0392b" stroke-width="2.5" stroke-dasharray="7 5"/>
  <text x="524" y="221" text-anchor="middle" font-size="19" font-weight="800" fill="#a52a1d">Pass-through window — Lab drop-off</text>
  <text x="524" y="246" text-anchor="middle" font-size="16" fill="#444">Checklist is never applied here</text>
  <line x1="740" y1="227" x2="778" y2="227" stroke="#c0392b" stroke-width="3" stroke-dasharray="6 4" marker-end="url(#mc3)"/>

  <!-- Building lock spanning all three doors -->
  <rect x="782" y="38" width="154" height="222" rx="12" fill="#eef4fa" stroke="#336791" stroke-width="3"/>
  <path d="M843,92 L843,78 A16,16 0 0,1 875,78 L875,92" fill="none" stroke="#336791" stroke-width="4" stroke-linecap="round"/>
  <rect x="836" y="92" width="46" height="34" rx="6" fill="#336791"/>
  <circle cx="859" cy="109" r="5" fill="#fff"/>
  <text x="859" y="156" text-anchor="middle" font-size="19" font-weight="800" fill="#245077">Building</text>
  <text x="859" y="180" text-anchor="middle" font-size="19" font-weight="800" fill="#245077">lock</text>
  <text x="859" y="210" text-anchor="middle" font-size="16" fill="#555">guards every</text>
  <text x="859" y="232" text-anchor="middle" font-size="16" fill="#555">entrance</text>

  <line x1="938" y1="149" x2="968" y2="149" stroke="#336791" stroke-width="3" marker-end="url(#mc4)"/>
  <rect x="972" y="38" width="114" height="222" rx="12" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="1029" y="132" text-anchor="middle" font-size="20" font-weight="800" fill="#1f6b40">Clinic</text>
  <text x="1029" y="158" text-anchor="middle" font-size="20" font-weight="800" fill="#1f6b40">records</text>
  <text x="1029" y="188" text-anchor="middle" font-size="16" fill="#666">(stored)</text>
</svg>`;

/* SVG 2 (Slide 4): Three Mongoose / MongoDB write paths + $jsonSchema barrier. */
const threeDoors = () => `<svg viewBox="0 0 1110 335" width="1110" height="335" font-family="Arial">
  <defs>
    <marker id="md1" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto">
      <path d="M0,0 L10,5 L0,10 z" fill="#b85a2b"/>
    </marker>
    <marker id="md2" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto">
      <path d="M0,0 L10,5 L0,10 z" fill="#2f7d4f"/>
    </marker>
    <marker id="md3" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto">
      <path d="M0,0 L10,5 L0,10 z" fill="#c0392b"/>
    </marker>
  </defs>
  <!-- Mongoose layer dashed container (wraps rows 1 & 2 only) -->
  <rect x="274" y="6" width="468" height="226" rx="14" fill="#eef4fa" fill-opacity=".35" stroke="#336791" stroke-width="2.5" stroke-dasharray="8 5"/>
  <text x="508" y="29" text-anchor="middle" font-size="17" font-weight="800" fill="#245077">Mongoose layer (application code)</text>

  <!-- Row 1: create() / save() -->
  <rect x="10" y="44" width="230" height="74" rx="10" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="125" y="75" text-anchor="middle" font-size="19" font-weight="800" fill="#1f6b40">create() / save()</text>
  <text x="125" y="102" text-anchor="middle" font-size="16" font-family="Menlo,monospace" fill="#555">new Model().save()</text>
  <line x1="242" y1="81" x2="284" y2="81" stroke="#2f7d4f" stroke-width="3" marker-end="url(#md2)"/>
  <rect x="288" y="42" width="440" height="78" rx="10" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="508" y="73" text-anchor="middle" font-size="20" font-weight="800" fill="#1f6b40">Full checklist</text>
  <text x="508" y="101" text-anchor="middle" font-size="16" fill="#444">Cast · Defaults · Validators · pre('save')</text>
  <line x1="730" y1="81" x2="776" y2="81" stroke="#2f7d4f" stroke-width="3" marker-end="url(#md2)"/>

  <!-- Row 2: updateOne / findOneAndUpdate -->
  <rect x="10" y="140" width="230" height="74" rx="10" fill="#fff7ef" stroke="#e08a1e" stroke-width="2.5"/>
  <text x="125" y="170" text-anchor="middle" font-size="19" font-weight="800" fill="#b85a2b">updateOne()</text>
  <text x="125" y="197" text-anchor="middle" font-size="16" font-family="Menlo,monospace" fill="#555">findOneAndUpdate()</text>
  <line x1="242" y1="177" x2="284" y2="177" stroke="#b85a2b" stroke-width="3" marker-end="url(#md1)"/>
  <rect x="288" y="138" width="440" height="78" rx="10" fill="#fff7ef" stroke="#e08a1e" stroke-width="2.5"/>
  <text x="508" y="169" text-anchor="middle" font-size="20" font-weight="800" fill="#b85a2b">Casting only (side door)</text>
  <text x="508" y="197" text-anchor="middle" font-size="16" fill="#444">Validators OFF by default · query hooks only</text>
  <line x1="730" y1="177" x2="776" y2="177" stroke="#b85a2b" stroke-width="3" marker-end="url(#md1)"/>

  <!-- Row 3: Model.collection / raw driver -->
  <rect x="10" y="248" width="230" height="74" rx="10" fill="#fdf0ee" stroke="#c0392b" stroke-width="2.5"/>
  <text x="125" y="278" text-anchor="middle" font-size="18" font-weight="800" font-family="Menlo,monospace" fill="#a52a1d">Model.collection</text>
  <text x="125" y="305" text-anchor="middle" font-size="16" fill="#555">raw driver / other apps</text>
  <line x1="242" y1="285" x2="284" y2="285" stroke="#c0392b" stroke-width="3" stroke-dasharray="6 4" marker-end="url(#md3)"/>
  <rect x="288" y="246" width="440" height="78" rx="10" fill="#fdf0ee" stroke="#c0392b" stroke-width="2.5" stroke-dasharray="7 5"/>
  <text x="508" y="277" text-anchor="middle" font-size="20" font-weight="800" fill="#a52a1d">No Mongoose at all</text>
  <text x="508" y="305" text-anchor="middle" font-size="16" fill="#444">No casting, no hooks — straight to server</text>
  <line x1="730" y1="285" x2="776" y2="285" stroke="#c0392b" stroke-width="3" stroke-dasharray="6 4" marker-end="url(#md3)"/>

  <!-- Server-side $jsonSchema barrier -->
  <rect x="780" y="42" width="144" height="282" rx="12" fill="#fff7ef" stroke="#b85a2b" stroke-width="3"/>
  <text x="852" y="142" text-anchor="middle" font-size="18" font-weight="800" font-family="Menlo,monospace" fill="#b85a2b">$jsonSchema</text>
  <text x="852" y="172" text-anchor="middle" font-size="17" font-weight="700" fill="#404040">server lock</text>
  <text x="852" y="198" text-anchor="middle" font-size="16" fill="#666">(Lesson 1.3)</text>
  <text x="852" y="232" text-anchor="middle" font-size="16" font-weight="700" fill="#1f6b40">blocks ALL</text>
  <text x="852" y="254" text-anchor="middle" font-size="16" font-weight="700" fill="#1f6b40">bad writes</text>

  <line x1="926" y1="183" x2="964" y2="183" stroke="#b85a2b" stroke-width="3" marker-end="url(#md1)"/>
  <rect x="968" y="42" width="132" height="282" rx="12" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="1034" y="162" text-anchor="middle" font-size="21" font-weight="800" fill="#1f6b40">MongoDB</text>
  <text x="1034" y="192" text-anchor="middle" font-size="17" fill="#555">collection</text>
  <text x="1034" y="220" text-anchor="middle" font-size="16" font-family="Menlo,monospace" fill="#245077">sanPham</text>
</svg>`;

/* SVG 3 (Slide 6): 5-step create() / save() front-door checklist. */
const frontDoorFlow = () => {
  const items = [
    ['1. Input', "'199000', mau", '#336791'],
    ['2. Cast & trim', '199000 · trimmed', '#245077'],
    ['3. Strict drop', 'drops "mau"', '#e08a1e'],
    ['4. Validate', 'match · min · enum', '#b85a2b'],
    ["5. pre('save')", 'UPPER + timestamps', '#2f7d4f'],
  ];
  const bw = 194, gap = 35;
  let s = `<svg viewBox="0 0 1110 130" width="1110" height="130" font-family="Arial">` +
    `<defs><marker id="mf" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#b85a2b"/></marker></defs>`;
  items.forEach(([t, sub, m], i) => {
    const x = i * (bw + gap);
    s += `<rect x="${x + 2}" y="14" width="${bw - 4}" height="96" rx="12" fill="${m}" fill-opacity=".1" stroke="${m}" stroke-width="2.5"/>`;
    s += `<text x="${x + bw / 2}" y="56" text-anchor="middle" font-size="19" font-weight="800" fill="${m}">${t}</text>`;
    s += `<text x="${x + bw / 2}" y="86" text-anchor="middle" font-size="16" fill="#444">${sub}</text>`;
    if (i < items.length - 1) {
      s += `<line x1="${x + bw + 2}" y1="62" x2="${x + bw + gap - 4}" y2="62" stroke="#b85a2b" stroke-width="3" marker-end="url(#mf)"/>`;
    }
  });
  return s + '</svg>';
};

/* SVG 4 (Slide 8): Document middleware vs Query middleware (password-hashing trap). */
const middlewareSplit = () => `<svg viewBox="0 0 1110 212" width="1110" height="212" font-family="Arial">
  <defs>
    <marker id="mmg" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#2f7d4f"/></marker>
    <marker id="mmr" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#c0392b"/></marker>
  </defs>
  <!-- Top lane: Document middleware -->
  <rect x="6" y="8" width="246" height="88" rx="10" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="129" y="44" text-anchor="middle" font-size="19" font-weight="800" fill="#1f6b40">Document middleware</text>
  <text x="129" y="72" text-anchor="middle" font-size="16" font-family="Menlo,monospace" fill="#555">save() · create()</text>
  <line x1="254" y1="52" x2="290" y2="52" stroke="#2f7d4f" stroke-width="3" marker-end="url(#mmg)"/>

  <rect x="294" y="8" width="246" height="88" rx="10" fill="#fff" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="417" y="44" text-anchor="middle" font-size="19" font-weight="800" fill="#333">this = document</text>
  <text x="417" y="72" text-anchor="middle" font-size="16" fill="#1f6b40">pre('save') runs ✓</text>
  <line x1="542" y1="52" x2="578" y2="52" stroke="#2f7d4f" stroke-width="3" marker-end="url(#mmg)"/>

  <rect x="582" y="8" width="246" height="88" rx="10" fill="#fff" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="705" y="44" text-anchor="middle" font-size="19" font-weight="800" fill="#1f6b40">Hashes password</text>
  <text x="705" y="72" text-anchor="middle" font-size="16" font-family="Menlo,monospace" fill="#555">this.pw = hash(...)</text>
  <line x1="830" y1="52" x2="866" y2="52" stroke="#2f7d4f" stroke-width="3" marker-end="url(#mmg)"/>

  <rect x="870" y="8" width="234" height="88" rx="10" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="3"/>
  <text x="987" y="44" text-anchor="middle" font-size="20" font-weight="800" fill="#1f6b40">Stored: hash ✓</text>
  <text x="987" y="72" text-anchor="middle" font-size="16" fill="#555">safe in MongoDB</text>

  <!-- Bottom lane: Query middleware -->
  <rect x="6" y="116" width="246" height="88" rx="10" fill="#fdf0ee" stroke="#c0392b" stroke-width="2.5"/>
  <text x="129" y="152" text-anchor="middle" font-size="19" font-weight="800" fill="#a52a1d">Query middleware</text>
  <text x="129" y="180" text-anchor="middle" font-size="16" font-family="Menlo,monospace" fill="#555">findByIdAndUpdate()</text>
  <line x1="254" y1="160" x2="290" y2="160" stroke="#c0392b" stroke-width="3" marker-end="url(#mmr)"/>

  <rect x="294" y="116" width="246" height="88" rx="10" fill="#fff" stroke="#c0392b" stroke-width="2.5"/>
  <text x="417" y="152" text-anchor="middle" font-size="19" font-weight="800" fill="#333">this = Query object</text>
  <text x="417" y="180" text-anchor="middle" font-size="16" font-weight="700" fill="#c0392b">pre('save') SKIPPED ✗</text>
  <line x1="542" y1="160" x2="578" y2="160" stroke="#c0392b" stroke-width="3" marker-end="url(#mmr)"/>

  <rect x="582" y="116" width="246" height="88" rx="10" fill="#fff" stroke="#c0392b" stroke-width="2.5" stroke-dasharray="6 4"/>
  <text x="705" y="152" text-anchor="middle" font-size="19" font-weight="800" fill="#c0392b">No hash hook ran</text>
  <text x="705" y="180" text-anchor="middle" font-size="16" fill="#555">needs pre('findOne…')</text>
  <line x1="830" y1="160" x2="866" y2="160" stroke="#c0392b" stroke-width="3" marker-end="url(#mmr)"/>

  <rect x="870" y="116" width="234" height="88" rx="10" fill="#fdf0ee" stroke="#c0392b" stroke-width="3"/>
  <text x="987" y="152" text-anchor="middle" font-size="20" font-weight="800" fill="#a52a1d">Plain text! ✗</text>
  <text x="987" y="180" text-anchor="middle" font-size="16" fill="#555">stored unhashed</text>
</svg>`;

/* SVG 5 (Slide 10): Three strictQuery modes on a typo filter { loia: 'ao' }. */
const strictQuerySvg = () => `<svg viewBox="0 0 1110 262" width="1110" height="262" font-family="Arial">
  <defs>
    <marker id="msqB" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#336791"/></marker>
    <marker id="msqR" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#c0392b"/></marker>
    <marker id="msqG" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#2f7d4f"/></marker>
  </defs>
  <!-- Left typo filter -->
  <rect x="10" y="76" width="242" height="110" rx="12" fill="#fff7ef" stroke="#e08a1e" stroke-width="3"/>
  <text x="131" y="109" text-anchor="middle" font-size="18" font-weight="700" fill="#555">Typo in filter:</text>
  <text x="131" y="140" text-anchor="middle" font-size="20" font-weight="800" font-family="Menlo,monospace" fill="#b85a2b">{ loia: 'ao' }</text>
  <text x="131" y="168" text-anchor="middle" font-size="16" fill="#777">("loai" misspelled)</text>

  <!-- Branches -->
  <path d="M254,114 L310,46" stroke="#336791" stroke-width="3" marker-end="url(#msqB)"/>
  <path d="M254,131 L310,131" stroke="#c0392b" stroke-width="3" marker-end="url(#msqR)"/>
  <path d="M254,148 L310,216" stroke="#2f7d4f" stroke-width="3" marker-end="url(#msqG)"/>

  <!-- Mode 1: false -->
  <rect x="314" y="10" width="250" height="72" rx="10" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <text x="439" y="40" text-anchor="middle" font-size="19" font-weight="800" fill="#245077">strictQuery: false</text>
  <text x="439" y="66" text-anchor="middle" font-size="16" fill="#555">Mongoose 7+ default</text>
  <line x1="566" y1="46" x2="606" y2="46" stroke="#336791" stroke-width="3" marker-end="url(#msqB)"/>
  <rect x="610" y="10" width="490" height="72" rx="10" fill="#fff" stroke="#336791" stroke-width="2"/>
  <text x="855" y="40" text-anchor="middle" font-size="18" font-weight="700" fill="#245077">Filter sent as-is: { loia: 'ao' }</text>
  <text x="855" y="66" text-anchor="middle" font-size="16" fill="#555">Matches 0 docs — safe miss, typo stays silent</text>

  <!-- Mode 2: true -->
  <rect x="314" y="95" width="250" height="72" rx="10" fill="#fdf0ee" stroke="#c0392b" stroke-width="2.5"/>
  <text x="439" y="125" text-anchor="middle" font-size="19" font-weight="800" fill="#a52a1d">strictQuery: true</text>
  <text x="439" y="151" text-anchor="middle" font-size="16" fill="#a52a1d">strips unknown path!</text>
  <line x1="566" y1="131" x2="606" y2="131" stroke="#c0392b" stroke-width="3" marker-end="url(#msqR)"/>
  <rect x="610" y="95" width="490" height="72" rx="10" fill="#fdf0ee" stroke="#c0392b" stroke-width="2.5"/>
  <text x="855" y="125" text-anchor="middle" font-size="18" font-weight="800" fill="#a52a1d">Filter becomes {} — matches EVERYTHING!</text>
  <text x="855" y="151" text-anchor="middle" font-size="16" fill="#555">count = 2 · deleteMany() wipes the whole collection</text>

  <!-- Mode 3: 'throw' -->
  <rect x="314" y="180" width="250" height="72" rx="10" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="439" y="210" text-anchor="middle" font-size="19" font-weight="800" fill="#1f6b40">strictQuery: 'throw'</text>
  <text x="439" y="236" text-anchor="middle" font-size="16" fill="#1f6b40">safest of the three</text>
  <line x1="566" y1="216" x2="606" y2="216" stroke="#2f7d4f" stroke-width="3" marker-end="url(#msqG)"/>
  <rect x="610" y="180" width="490" height="72" rx="10" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="855" y="210" text-anchor="middle" font-size="18" font-weight="800" fill="#1f6b40">Throws StrictModeError immediately</text>
  <text x="855" y="236" text-anchor="middle" font-size="16" fill="#555">deleteMany() aborted · both products survive ✓</text>
</svg>`;

/* SVG 6 (Slide 12): Race condition of findOne check-then-insert vs MongoDB unique index. */
const uniqueRace = () => `<svg viewBox="0 0 1110 210" width="1110" height="210" font-family="Arial">
  <!-- Left: Check-then-insert race -->
  <rect x="10" y="6" width="530" height="198" rx="12" fill="#fdf0ee" stroke="#c0392b" stroke-width="2.5"/>
  <text x="275" y="36" text-anchor="middle" font-size="20" font-weight="800" fill="#a52a1d">✗ Check-then-insert race (Lesson 2.5)</text>
  <rect x="28" y="50" width="494" height="36" rx="7" fill="#fff" stroke="#e3a59c" stroke-width="1.5"/>
  <text x="42" y="74" font-size="16" font-family="Menlo,monospace" fill="#333">t1  Req A: findOne({ ma: 'SP102' }) → null</text>
  <rect x="28" y="94" width="494" height="36" rx="7" fill="#fff" stroke="#e3a59c" stroke-width="1.5"/>
  <text x="42" y="118" font-size="16" font-family="Menlo,monospace" fill="#333">t2  Req B: findOne({ ma: 'SP102' }) → null</text>
  <rect x="28" y="138" width="494" height="52" rx="7" fill="#fde2e0" stroke="#c0392b" stroke-width="2"/>
  <text x="275" y="162" text-anchor="middle" font-size="17" font-weight="800" fill="#a52a1d">t3  Both Req A &amp; Req B insert 'SP102'</text>
  <text x="275" y="182" text-anchor="middle" font-size="16" fill="#555">Duplicate saved! App-level check cannot lock</text>

  <!-- Right: Unique index -->
  <rect x="570" y="6" width="530" height="198" rx="12" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="835" y="36" text-anchor="middle" font-size="20" font-weight="800" fill="#1f6b40">✓ Unique index on MongoDB</text>
  <rect x="588" y="50" width="494" height="36" rx="7" fill="#fff" stroke="#9fd0b2" stroke-width="1.5"/>
  <text x="602" y="74" font-size="16" font-family="Menlo,monospace" fill="#1f6b40">Req A: insert('SP102') → OK (1st wins)</text>
  <rect x="588" y="94" width="494" height="36" rx="7" fill="#fff" stroke="#e08a1e" stroke-width="1.5"/>
  <text x="602" y="118" font-size="16" font-family="Menlo,monospace" fill="#b85a2b">Req B: insert('SP102') → E11000 error</text>
  <rect x="588" y="138" width="494" height="52" rx="7" fill="#eef4fa" stroke="#336791" stroke-width="2"/>
  <text x="835" y="162" text-anchor="middle" font-size="17" font-weight="800" fill="#245077">Error middleware catches code === 11000</text>
  <text x="835" y="182" text-anchor="middle" font-size="16" fill="#555">Returns HTTP 409 Conflict — zero duplicates</text>
</svg>`;

/* SVG 7 (Slide 14): Proportional benchmark bar chart — 2,000 CT Shop orders, median of 5 runs. */
const benchBars = () => {
  const rows = [
    ['find().lean()', 24.0, '24.0 ms · 1 find + 1 getMore', '#2f7d4f'],
    ['find() full doc', 45.3, '45.3 ms · 1 find + 1 getMore', '#336791'],
    ['populate()', 47.9, '47.9 ms · 2 find + 2 getMore', '#e08a1e'],
    ['$lookup', 116.7, '116.7 ms · 1 agg + 1 getMore', '#b85a2b'],
    ['N+1 loop', 678.1, '678.1 ms · 2,001 finds (28×!)', '#c0392b'],
  ];
  const x0 = 230, scale = 0.78;
  let s = `<svg viewBox="0 0 1110 272" width="1110" height="272" font-family="Arial">`;
  s += `<text x="${x0}" y="22" font-size="17" font-weight="700" fill="#666">Median latency across 5 runs (2,000 orders + customer name &amp; city, localhost)</text>`;
  s += `<line x1="${x0}" y1="34" x2="${x0}" y2="262" stroke="#bfbfbf" stroke-width="2"/>`;
  rows.forEach(([label, ms, info, color], i) => {
    const y = 44 + i * 44;
    const bw = Math.round(ms * scale);
    s += `<text x="${x0 - 14}" y="${y + 24}" text-anchor="end" font-size="19" font-weight="700" font-family="Menlo,monospace" fill="${color}">${label}</text>`;
    s += `<rect x="${x0 + 2}" y="${y + 3}" width="${bw}" height="28" rx="6" fill="${color}"/>`;
    s += `<text x="${x0 + bw + 14}" y="${y + 24}" font-size="18" font-weight="700" fill="${color}">${info}</text>`;
  });
  return s + '</svg>';
};

/* SVG 8 (Slide 15): Under-the-hood mechanics — populate() vs N+1 vs $lookup. */
const readMechanics = () => `<svg viewBox="0 0 1110 306" width="1110" height="306" font-family="Arial">
  <defs>
    <marker id="mrO" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#e08a1e"/></marker>
    <marker id="mrR" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#c0392b"/></marker>
    <marker id="mrB" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#336791"/></marker>
  </defs>

  <!-- Panel 1: populate() -->
  <rect x="0" y="6" width="352" height="294" rx="12" fill="#fff7ef" stroke="#e08a1e" stroke-width="2.5"/>
  <text x="176" y="38" text-anchor="middle" font-size="21" font-weight="800" fill="#b85a2b">populate() — 2 finds</text>
  <rect x="20" y="54" width="312" height="58" rx="9" fill="#fff" stroke="#e08a1e" stroke-width="2"/>
  <text x="176" y="79" text-anchor="middle" font-size="17" font-weight="700" font-family="Menlo,monospace" fill="#333">1. orders.find()</text>
  <text x="176" y="102" text-anchor="middle" font-size="16" fill="#666">returns 2,000 orders</text>
  <line x1="176" y1="114" x2="176" y2="148" stroke="#e08a1e" stroke-width="3" marker-end="url(#mrO)"/>
  <text x="188" y="136" font-size="16" font-weight="700" fill="#b85a2b">200 distinct IDs</text>
  <rect x="20" y="152" width="312" height="66" rx="9" fill="#fff" stroke="#e08a1e" stroke-width="2"/>
  <text x="176" y="179" text-anchor="middle" font-size="16" font-weight="700" font-family="Menlo,monospace" fill="#333">2. customers { _id:{$in} }</text>
  <text x="176" y="205" text-anchor="middle" font-size="16" fill="#666">1 batch query → 200 docs</text>
  <text x="176" y="250" text-anchor="middle" font-size="17" font-weight="800" fill="#b85a2b">Merged in Node.js (not a join)</text>
  <text x="176" y="278" text-anchor="middle" font-size="17" fill="#444">2,000 orders: 47.9 ms</text>

  <!-- Panel 2: N+1 loop -->
  <rect x="379" y="6" width="352" height="294" rx="12" fill="#fdf0ee" stroke="#c0392b" stroke-width="2.5"/>
  <text x="555" y="38" text-anchor="middle" font-size="21" font-weight="800" fill="#a52a1d">N+1 loop — 2,001 finds</text>
  <rect x="399" y="54" width="312" height="58" rx="9" fill="#fff" stroke="#c0392b" stroke-width="2"/>
  <text x="555" y="79" text-anchor="middle" font-size="17" font-weight="700" font-family="Menlo,monospace" fill="#333">1. orders.find()</text>
  <text x="555" y="102" text-anchor="middle" font-size="16" fill="#666">returns 2,000 orders</text>
  <line x1="555" y1="114" x2="555" y2="148" stroke="#c0392b" stroke-width="3" marker-end="url(#mrR)"/>
  <text x="567" y="136" font-size="16" font-weight="700" fill="#a52a1d">for (d of dons)</text>
  <rect x="405" y="158" width="312" height="62" rx="9" fill="#fde2e0" stroke="#c0392b" stroke-width="1.5"/>
  <rect x="399" y="152" width="312" height="62" rx="9" fill="#fff" stroke="#c0392b" stroke-width="2"/>
  <text x="555" y="179" text-anchor="middle" font-size="16" font-weight="700" font-family="Menlo,monospace" fill="#a52a1d">2,000 × findById(id)</text>
  <text x="555" y="203" text-anchor="middle" font-size="16" fill="#666">2,000 separate round trips!</text>
  <text x="555" y="250" text-anchor="middle" font-size="17" font-weight="800" fill="#a52a1d">Scales: page size × latency</text>
  <text x="555" y="278" text-anchor="middle" font-size="17" fill="#444">2,000 orders: 678.1 ms</text>

  <!-- Panel 3: $lookup -->
  <rect x="758" y="6" width="352" height="294" rx="12" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <text x="934" y="38" text-anchor="middle" font-size="21" font-weight="800" fill="#245077">$lookup — 1 aggregate</text>
  <rect x="778" y="54" width="312" height="58" rx="9" fill="#fff" stroke="#336791" stroke-width="2"/>
  <text x="934" y="79" text-anchor="middle" font-size="16" font-weight="700" font-family="Menlo,monospace" fill="#333">1. aggregate([$lookup])</text>
  <text x="934" y="102" text-anchor="middle" font-size="16" fill="#666">single network round trip</text>
  <line x1="934" y1="114" x2="934" y2="148" stroke="#336791" stroke-width="3" marker-end="url(#mrB)"/>
  <text x="946" y="136" font-size="16" font-weight="700" fill="#245077">inside server</text>
  <rect x="778" y="152" width="312" height="66" rx="9" fill="#fff" stroke="#336791" stroke-width="2"/>
  <text x="934" y="179" text-anchor="middle" font-size="16" font-weight="700" fill="#245077">2,000 index lookups</text>
  <text x="934" y="205" text-anchor="middle" font-size="16" fill="#666">1 per order into customers</text>
  <text x="934" y="250" text-anchor="middle" font-size="17" font-weight="800" fill="#245077">Filter/sort by joined fields</text>
  <text x="934" y="278" text-anchor="middle" font-size="17" fill="#444">2,000: 116.7 ms · 20: ~4 ms</text>
</svg>`;

/* Thin-stroke icons for Slide 2 icards. */
const icoShield = iconSvg('<path d="M12 3l7 3v5c0 5-3.5 8.5-7 10-3.5-1.5-7-5-7-10V6l7-3z"/><path d="M9 12l2 2 4-4"/>', '#2f7d4f');
const icoHooks = iconSvg('<circle cx="6" cy="6" r="3"/><circle cx="18" cy="18" r="3"/><path d="M9 6h5a4 4 0 0 1 4 4v5"/><path d="M6 9v6a4 4 0 0 0 4 4h5"/>', '#e08a1e');
const icoLock = iconSvg('<rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/><circle cx="12" cy="16" r="1.5"/>', '#c0392b');
const icoSpeed = iconSvg('<path d="M4 17a8 8 0 1 1 16 0"/><path d="M12 17l4-6"/><circle cx="12" cy="17" r="1.5"/>', '#336791');

export const slides = lamDeck({ chuong: 'Chapter 8 — From applications', bai: '8.2' }, [
  /* 1 — Cover */
  {
    cover: true,
    t: 'Mongoose: schemas, validation,<br>middleware, lean and populate',
    sub: 'Which paths Mongoose actually protects —<br>and what each convenience costs.',
  },

  /* 2 — Learning goals */
  {
    t: 'What you will get from this lesson',
    giua: true,
    body: `
${icards([
  [icoShield, 'Protected vs bypassed paths', `What ${c('create()')} / ${c('save()')} check versus what ${c('updateOne')} and raw driver calls skip silently.`],
  [icoHooks, 'Middleware, strict & unique', `Document vs query hooks, ${c('strict')} vs ${c('strictQuery')}, and why ${c('unique: true')} is an index (${c('E11000')}).`],
  [icoLock, 'Security & real incidents', `NoSQL operator injection (${c('$ne: null')}) in filters and fixing negative prices in production.`],
  [icoSpeed, 'Measured read performance', `Real <b>Mongoose 9.13</b> timings for full docs, ${c('.lean()')}, ${c('populate()')}, N+1, and ${c('$lookup')}.`],
], 2, { fs: 20 })}
${box('Coming from SDN302 3.2?', `SDN302 shows how to declare a schema, model, ${c('ref')} and ${c('populate()')}. This lesson covers what tutorials skip: <b>which write paths are guarded</b> and what each convenience costs. Everything below ran on <b>Mongoose 9.13</b> against the lab.`, 'lam')}`,
  },

  /* 3 — Everyday metaphor first */
  {
    t: 'Everyday picture: a receptionist with a checklist',
    body: `
${clinicMetaphor()}
<p style="font-size:22px;margin:0">Patients entering the <b>front door</b> are checked against the receptionist’s list. Staff using the <b>side door</b> and lab results handed through a <b>window</b> never pass that desk.</p>
${two(
  box('Mongoose schema = receptionist', 'Guards only the <b>front door</b>. Side doors and other services bypass it completely.', ''),
  box('MongoDB $jsonSchema = building lock', 'Enforced by the <b>server itself</b> (Lesson 1.3) — applies to every single door.', 'xanh'),
)}`,
  },

  /* 4 — Three write paths into MongoDB */
  {
    t: 'Three paths into your MongoDB collection',
    body: `
${threeDoors()}
${box('Core takeaway', `A Mongoose schema lives in <b>your Node.js app</b>, on top of the driver from Lesson 8.1. ${c('create()')}/${c('save()')} get the full checklist; update queries and ${c('insertMany')} options take side doors; ${c('Model.collection')} and other services skip Mongoose completely.`, 'lam')}`,
  },

  /* 5 — The test schema */
  {
    t: 'The schema we test (s08-mg-schema.mjs)',
    body: `
${js(`// _demo/node/s08-mg-schema.mjs
const spSchema = new mongoose.Schema({
  ma:    { type: String, required: true, unique: true, match: /^SP\\d{3}$/ },
  ten:   { type: String, required: true, trim: true, maxlength: 60 },
  gia:   { type: Number, required: true, min: 0 },
  loai:  { type: String, enum: ['ao', 'quan', 'giay'] },
  email: { type: String, lowercase: true },
}, { timestamps: true });                    // auto-adds createdAt / updatedAt
spSchema.pre('save', function () { this.ten = this.ten.toUpperCase(); });
const SP = mongoose.model('SanPham', spSchema, 'sanPham'); // 3rd arg: collection`, { hl: [3, 5, 8, 9, 10] })}
${cards([
  ['Schema vs Model', `The <b>schema</b> declares shape, validators and defaults; the <b>model</b> (${c('SP')}) is the class used to read and write.`],
  ['Casting', `Converts inputs to schema types (${c("'199000'")} → ${c('199000')}, hex string → ${c('ObjectId')}). Failure throws ${c('CastError')}.`],
  ['3rd argument', `Passing ${c("'sanPham'")} fixes the exact MongoDB collection name instead of Mongoose auto-pluralising.`],
], 3)}`,
  },

  /* 6 — 1. The front door works */
  {
    t: '1. The front door works: create() and save()',
    body: `
${frontDoorFlow()}
${term(`$ node node/s08-mg-schema.mjs
1. create: {"ma":"SP101","ten":"ÁO THUN","gia":199000,"kieuGia":"number","createdAt":true} | hook save chạy 1 lần
   create sai ⇒ ValidationError — ma: regexp, gia: min, loai: enum`, { sm: true, title: TERM_NODE, hl: [2, 3] })}
${two(
  box('Valid input → cleaned & saved', `Trimmed and upper-cased ${c('ten')} (${c("pre('save')")} ran once), cast ${c("'199000'")} → number ${c('199000')}, added ${c('createdAt')}, and silently dropped unknown field ${c('mau')}.`, 'xanh'),
  box('Invalid input → rejected early', `Rejected with a single ${c('ValidationError')} listing every broken rule (${c('ma: regexp, gia: min, loai: enum')}) <b>before</b> anything was sent to MongoDB.`, 'lam'),
)}`,
  },

  /* 7 — 2. The side door: update queries */
  {
    t: '2. The side door: update queries skip validation',
    body: `
${term(`$ node node/s08-mg-schema.mjs
2. updateOne lọt: {"gia":-5,"loai":"mu","ten":"áo khoác"} | hook save vẫn 1 lần
   có runValidators:true ⇒ ValidationError — gia`, { sm: true, title: TERM_NODE, hl: [2, 3] })}
${vsd(
  `${js(`SP.updateOne({ ma: 'SP101' },
  { gia: -5, loai: 'mu', ten: 'áo khoác' });`, { sm: true })}
  <p style="font-size:19px;margin:8px 0 0">Database now holds <b>price = −5</b>, invalid enum ${c('"mu"')}, lowercase name — and ${c('hook save')} is still <b>1</b>. No error, no warning.</p>`,
  `${js(`SP.updateOne({ ma: 'SP101' },
  { gia: -5, loai: 'mu', ten: 'áo khoác' },
  { runValidators: true });`, { sm: true, hl: [3] })}
  <p style="font-size:19px;margin:8px 0 0">Rejected with ${c('ValidationError — gia')}. Note: ${c("pre('save')")} <b>still</b> does not run on update queries.</p>`,
  '✗ Default updateOne (validators OFF)',
  '✓ With runValidators: true',
)}
${box('Mongoose documentation', `<i>“Update validators are off by default — you need to specify the <code>runValidators</code> option.”</i>`, 'lam')}`,
  },

  /* 8 — Document vs query middleware & password trap */
  {
    t: 'Document vs query middleware — the password trap',
    body: `
${middlewareSplit()}
${two(
  box('Trap — "we hash the password in pre(\'save\')"', `Then an admin endpoint resets a password with ${c('findByIdAndUpdate(id, { password })')} — and stores it in <b>plain text</b>! ${c("pre('save')")} only runs on ${c('save()')} / ${c('create()')}.`, 'do2'),
  box('How teams prevent this', `<ul style="font-size:19px;gap:4px"><li>Write every change through ${c('save()')}, <b>or</b> mirror logic in query hooks (${c("pre('updateOne')")}, ${c("pre('findOneAndUpdate')")})</li><li>Set ${c("mongoose.set('runValidators', true)")} globally &amp; review every ${c('updateOne')}</li><li>Enforce invariants on the server with ${c('$jsonSchema')}</li></ul>`, 'xanh'),
)}`,
  },

  /* 9 — 3. strict vs strictQuery */
  {
    t: '3. strict vs strictQuery: unknown field names',
    body: `
${bang(['Option', 'Applies to', 'Default (v7+)', 'Unknown field behavior', 'Safest setting'], [
  [c('strict'), 'Writes (create / save)', c('true'), 'Dropped silently (e.g. giamGia → undefined)', `<span style="white-space:nowrap">${c("strict: 'throw'")}</span>`],
  [c('strictQuery'), 'Filters (find / delete)', c('false'), 'Kept as-is in filter (matches 0 docs)', `<span style="white-space:nowrap">${c("strictQuery: 'throw'")}</span>`],
], { crit: true, co: 18 })}
${term(`$ node node/s08-mg-schema.mjs
3. ghi trường lạ giamGia: undefined
   SP.countDocuments({ loia: "ao" }) (gõ sai tên trường) = 0
   strictQuery:true ⇒ countDocuments({ loia: "ao" }) = 2 (bộ lọc bị BỎ ⇒ đếm tất cả)
   strictQuery:'throw' ⇒ deleteMany({ loia }) ném StrictModeError:
     Path "loia" is not in schema and strictQuery is 'throw'.
   còn 2 sản phẩm`, { sm: true, title: TERM_NODE, hl: [4, 5, 6] })}
${box('Two different options, often confused', `${c('strict')} governs <b>fields being written</b>; ${c('strictQuery')} governs <b>fields inside query filters</b>.`, 'lam')}`,
  },

  /* 10 — Why strictQuery: true is dangerous */
  {
    t: 'Why strictQuery: true is dangerous on deleteMany',
    body: `
${strictQuerySvg()}
${two(
  box('strict: true on writes — double-edged', `Protects against clients injecting ${c('isAdmin: true')}, because unknown fields are dropped. Downside: your own typo (${c('giamgia')}) is also dropped silently unless you use ${c("strict: 'throw'")}.`, ''),
  box('Why Mongoose 7 flipped strictQuery', `Stripping a typo turned ${c('{ loia: "ao" }')} into ${c('{}')} — matching <b>every document</b> in ${c('countDocuments')} or ${c('deleteMany')}. Mongoose 7 defaulted to ${c('false')}; ${c("'throw'")} catches typos immediately.`, 'xanh'),
)}`,
  },

  /* 11 — Hacker corner: NoSQL operator injection */
  {
    t: '🕵️ Hacker corner: filters from req.body',
    body: `
${vsd(
  `${js(`// Attacker JSON body:
// {"email":"admin@x","password":{"$ne":null}}
User.findOne({
  email: req.body.email,
  password: req.body.password,
});`, { sm: true, hl: [5] })}
  <p style="font-size:19px;margin:8px 0 0">With ${c('strictQuery: false')}, the filter goes straight to MongoDB and Mongoose casts ${c('$ne: null')} happily → <b>logs in without a password</b>.</p>`,
  `${js(`const { email, password } = req.body;
if (typeof email !== 'string'
 || typeof password !== 'string') {
  return res.status(400).end();
}
User.findOne({ email, password });`, { sm: true, hl: [2, 3] })}
  <p style="font-size:19px;margin:8px 0 0">Pick fields explicitly and verify they are <b>strings</b>. Never pass raw ${c('req.body')} or ${c('req.query')} objects into a filter.</p>`,
  '✗ NoSQL operator injection',
  '✓ Whitelist & type-check inputs',
)}
${two(
  box('Tested in this chapter’s lab', `The Chapter 8 lab sends ${c('"sl": {"$gt": 0}')} as a filter attack to verify your endpoint rejects operator objects.`, 'do2'),
  box('Deep dive in Lesson 9.3', `Lesson 9.3 attacks and patches NoSQL operator injection live on the lab using ${c('sanitizeFilter')} and strict type checks.`, 'lam'),
)}`,
  },

  /* 12 — 4. unique is an index, not a validator */
  {
    t: '4. unique: true is an index, not a validator',
    body: `
${term(`$ node node/s08-mg-schema.mjs
4. trùng mã ⇒ MongoServerError code 11000 {"ma":"SP102"}`, { sm: true, title: TERM_NODE, hl: [2] })}
${uniqueRace()}
${box('Two consequences in production', `1) Duplicate keys throw ${c('MongoServerError code 11000')}, <b>not</b> ${c('ValidationError')} — map ${c('code === 11000')} to <b>HTTP 409</b> in error middleware (Lesson 8.3). 2) ${c('unique: true')} only asks Mongoose to create a unique index at model init: if the index is missing or dropped, duplicates are stored.`, 'xanh')}`,
  },

  /* 13 — 5. Reading: 5 ways to read 2,000 orders */
  {
    t: '5. Five ways to read 2,000 orders (s08-mg-doc.mjs)',
    body: `
${js(`// _demo/node/s08-mg-doc.mjs — Don.customerId is String with ref: 'Khach'
await Don.find();                                         // full Mongoose docs
await Don.find().lean();                                  // plain JS objects
await Don.find().populate('customerId', 'name city').lean(); // 2nd query ($in)
for (const d of dons) d.khach = await Khach.findById(d.customerId).lean(); // ✘ N+1
await Don.aggregate([
  { $lookup: { from: 'customers', localField: 'customerId', foreignField: '_id',
    as: 'khach', pipeline: [{ $project: { name: 1, city: 1 } }] } },
  { $set: { khach: { $first: '$khach' } } }]);`, { sm: true, hl: [3, 5] })}
${term(`$ node node/s08-mg-doc.mjs
find() — tài liệu Mongoose đầy đủ    2000 đơn, trung vị   45.3 ms, gửi 1 find + 1 getMore
find().lean() — object JS thường     2000 đơn, trung vị   24.0 ms, gửi 1 find + 1 getMore
populate("customerId")               2000 đơn, trung vị   47.9 ms, gửi 2 find + 2 getMore
N+1: vòng lặp findById từng khách    2000 đơn, trung vị  678.1 ms, gửi 2001 find + 1 getMore
$lookup trong aggregate              2000 đơn, trung vị  116.7 ms, gửi 1 aggregate + 1 getMore
populate đơn 1 ⇒ customerId = {"_id":"KH0084","name":"Lê Văn Chi","city":"Hà Nội"}
$lookup  đơn 1 ⇒ khach      = {"_id":"KH0084","name":"Lê Văn Chi","city":"Hà Nội"}`, { sm: true, title: `${TERM_NODE} · median of 5 runs`, hl: [3, 5] })}`,
  },

  /* 14 — Benchmark chart & full doc vs lean() */
  {
    t: 'Measured timings & why .lean() is ~2× faster',
    body: `
${benchBars()}
${two(
  box('Full Mongoose document (45.3 ms)', `Carries change tracking, getters, setters, virtuals, and ${c('save()')}. Useful when you will modify and save back — pure overhead for read-only API responses.`, 'lam'),
  box('.lean() — plain JS object (24.0 ms)', `Use on <b>every read-only route</b>: ~2× faster for the same find. No virtuals, getters, or ${c('save()')}; ${c('Decimal128')} stays ${c('Decimal128')} (Lesson 8.1).`, 'xanh'),
)}`,
  },

  /* 15 — populate() vs N+1 vs $lookup under the hood */
  {
    t: 'Under the hood: populate() vs N+1 vs $lookup',
    body: `
${readMechanics()}
${box('When to pick which — measure, do not assume', `<b>${c('populate()')}</b> beat ${c('$lookup')} on 2,000 orders because 200 distinct customers fit in one ${c('$in')} query (2 finds vs 2,000 server index lookups, Lesson 5.2). <b>${c('$lookup')}</b> wins when filtering/sorting by joined fields, on small pages (20 orders: <b>4 ms</b> vs 5 ms), or over distant networks. Avoid <b>N+1</b> (often hides in helpers or virtuals — Lesson 8.3).`, 'xanh')}`,
  },

  /* 16 — At work scenario */
  {
    t: '💼 At work: "the product list shows prices of −5"',
    body: `
${two(
  cot(
    box('The production bug', `Products appear with <b>price = −5</b> and category ${c('"mu"')} that the UI cannot render — even though the schema declares ${c('min: 0')} and an enum.`, 'do2'),
    js(`// Admin "quick edit" endpoint found:
Product.findByIdAndUpdate(id, req.body);
// ✘ no runValidators
// ✘ raw body lets clients send $set keys`, { sm: true, hl: [2] }),
    term(`$ grep -n "update\\|insertMany\\|collection\\." src/`, { sm: true, title: 'audit every write path' }),
  ),
  box('Your 4-step PR fix', steps([
    `<b>Whitelist allowed fields</b> — never pass raw ${c('req.body')}`,
    `Add ${c('{ runValidators: true }')} (and enable globally)`,
    `Enforce rules on the server with ${c('$jsonSchema')}`,
    `Run a <b>data repair query</b> listing broken products for business`,
  ]), 'xanh'),
)}
${box('Code review tip', `Include your ${c('grep')} audit of every write path in the PR description — reviewers will ask how you verified no other side door remains.`, 'lam')}`,
  },

  /* 17 — Key terms */
  {
    t: 'Key terms at a glance',
    giua: true,
    body: `
${bang(['Term', 'Meaning'], [
  ['Schema / model', 'Mongoose description of document shape (types, validators, defaults) and the class used to read/write it.'],
  ['Casting', `Converting input to schema types (${c("'199000'")} → ${c('199000')}, hex string → ${c('ObjectId')}); failure → ${c('CastError')}.`],
  ['Update validators', `Validation on update queries — OFF by default; enable with ${c('runValidators: true')}.`],
  ['Doc vs query middleware', `${c('pre/post')} hooks on ${c('save/validate')} (${c('this')} = doc) vs on ${c('find/updateOne/…')} (${c('this')} = query).`],
  ['strict / strictQuery', `Unknown paths on writes (default drop) vs in filters (default keep in Mongoose 7+; ${c("'throw'")} is safest).`],
  ['lean()', 'Returns plain JS objects without Mongoose document overhead — faster, read-only.'],
  ['populate()', `Fills references via a second query using ${c('$in')} over collected IDs; not a server-side join.`],
  ['N+1', 'One query for a list plus one query per item; cost grows linearly with page size × network latency.'],
], { crit: true, co: 18 })}`,
  },

  /* 18 — Practice & solutions */
  {
    t: 'Practice (40 min) & key solutions',
    body: `
<ol style="font-size:19px;gap:4px">
  <li>Add query middleware so ${c('updateOne')} / ${c('findOneAndUpdate')} also uppercase ${c('ten')}.</li>
  <li>Set ${c("mongoose.set('runValidators', true)")} globally, rerun, and test ${c('{ $unset: { gia: 1 } }')}.</li>
  <li>Add ${c('$jsonSchema')} on ${c('ch8.sanPham')} (${c('gia >= 0')}, enum), then write ${c('gia: -5')} via ${c('SP.collection.updateOne')}.</li>
  <li>Change ${c('s08-mg-doc.mjs')} to read only the <b>20 newest orders</b> and re-measure.</li>
</ol>
${js(`// Solution 1 — query middleware (this = Query, not Document)
spSchema.pre(['updateOne', 'findOneAndUpdate'], function () {
  const u = this.getUpdate();
  const t = u.$set?.ten ?? u.ten;
  if (t) this.set('ten', t.toUpperCase());
});`, { sm: true, hl: [2, 5] })}
${box('Expected outcomes (tasks 2–4)', `<span style="font-size:19px"><b>2)</b> Negative ${c('gia')} AND ${c('$unset')} of a required field both throw ${c('ValidationError')} (only with ${c('runValidators')} on). <b>3)</b> Raw collection write fails with server ${c('MongoServerError code 121')}. <b>4)</b> Page of 20 orders: <b>$lookup ≈ 4&nbsp;ms</b> (1 agg) &lt; <b>populate ≈ 5&nbsp;ms</b> (2 finds) &lt; <b>N+1 ≈ 15&nbsp;ms</b> (21 finds) — on prod networks N+1 pays 20 extra round trips.</span>`, 'xanh')}`,
  },

  /* 19 — Check yourself */
  {
    t: 'Check yourself — interview questions',
    giua: true,
    body: `
<ol style="font-size:24px;gap:10px">
  <li>Does a Mongoose schema guarantee that all data in MongoDB is valid?</li>
  <li>How does document middleware differ from query middleware — and when should you <b>not</b> use ${c('.lean()')}?</li>
  <li>How does ${c('populate()')} work under the hood, and why did Mongoose 7 change ${c('strictQuery')} default to ${c('false')}?</li>
</ol>
${box('Answers', `<span style="font-size:20px"><b>1)</b> No — updates skip validators by default and raw driver writes skip Mongoose; only server-side ${c('$jsonSchema')} guarantees invariants. <b>2)</b> ${c("pre('save')")} gets the doc (${c('this')} = doc); ${c("pre('updateOne')")} gets the query (${c('this')} = query). Skip ${c('.lean()')} if you need ${c('save()')}, virtuals, getters, or change tracking. <b>3)</b> ${c('populate()')} runs a separate ${c('$in')} query per path and merges in Node.js; ${c('strictQuery: true')} turned typos into ${c('{}')} (match-all), so ${c("'throw'")} is safest.</span>`, 'xanh')}`,
  },

  /* 20 — Summary */
  {
    t: 'Summary',
    to: true,
    giua: true,
    body: `
<ul style="font-size:25px">
  <li>${c('create()')}/${c('save()')} validate and run save hooks; updates only cast — need ${c('runValidators')} &amp; query hooks</li>
  <li>Enforce real invariants on the server (${c('$jsonSchema')}, unique indexes) — Mongoose only guards its own paths</li>
  <li>${c('strict')} drops unknown write fields; ${c('strictQuery: true')} turns typos into match-all — keep ${c('false')} or ${c("'throw'")}</li>
  <li>${c('unique: true')} is an index: catch ${c('E11000')} → HTTP 409, never check-then-insert</li>
  <li>Use ${c('.lean()')} for read-only endpoints; avoid N+1 loops; measure ${c('$lookup')} vs ${c('populate()')} on real page sizes</li>
</ul>
${box('Next — Lesson 8.3 & Chapter 8 Lab', `Auto-index gotchas, mapping ${c('E11000')} to 409, catching hidden N+1 queries, and defending the lab endpoint against ${c('"sl": {"$gt": 0}')}.`, 'lam')}`,
  },
]);
