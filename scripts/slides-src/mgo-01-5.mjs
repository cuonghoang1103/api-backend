/**
 * mgo-01-5 — MongoDB · Chapter 1 · Lesson 1.5 "Lab: model a catalog with validation" (slide EN, kiểu FU).
 * Nguồn: ngu-canh/bai-web.html. Mọi mã và output chạy thật trên MongoDB 8.0.
 */
import { lamDeck, mongosh, term, runMongo, bang, two, box, steps, icards, iconSvg, hub, flow, kw, vsd, c } from './_mgo-chung.mjs';

export const deck = {
  key: 'mgo-01-5',
  code: 'MGO 1.5',
  title: 'Lab: model a catalog with validation',
  sub: 'Polymorphic documents · BSON types · $jsonSchema & oneOf · $bsonSize',
};

/* SVG 1: Ẩn dụ đời thường — một cổng nhập kho chung, ba làn kiểm riêng. */
const gateAnalogy = () => `<svg viewBox="0 0 1110 278" width="1110" height="278" font-family="Arial">
  <defs>
    <marker id="mg1" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#b85a2b"/></marker>
    <marker id="mg1r" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#c0392b"/></marker>
  </defs>
  <rect x="8" y="80" width="176" height="108" rx="12" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <text x="96" y="126" text-anchor="middle" font-size="20" font-weight="800" fill="#245077">New product</text>
  <text x="96" y="156" text-anchor="middle" font-size="18" fill="#555">document</text>
  <line x1="184" y1="134" x2="242" y2="134" stroke="#b85a2b" stroke-width="3" marker-end="url(#mg1)"/>
  <rect x="246" y="34" width="280" height="184" rx="14" fill="#fff7ef" stroke="#e08a1e" stroke-width="3"/>
  <text x="386" y="66" text-anchor="middle" font-size="20" font-weight="800" fill="#b85a2b">Shared gate (every item)</text>
  <text x="266" y="100" font-size="17" fill="#333">• _id matches SP001</text>
  <text x="266" y="129" font-size="17" fill="#333">• name: 2–120 chars</text>
  <text x="266" y="158" font-size="17" fill="#333">• category: 1 of 3 kinds</text>
  <text x="266" y="187" font-size="17" fill="#333">• price (money), stock ≥ 0</text>
  <line x1="386" y1="218" x2="386" y2="244" stroke="#c0392b" stroke-width="3" marker-end="url(#mg1r)"/>
  <text x="386" y="268" text-anchor="middle" font-size="17" font-weight="800" fill="#c0392b">✗ Fails gate or matches ≠ 1 lane → rejected</text>
  <path d="M526,88 L614,46" stroke="#b85a2b" stroke-width="3" marker-end="url(#mg1)"/>
  <path d="M526,134 L614,134" stroke="#b85a2b" stroke-width="3" marker-end="url(#mg1)"/>
  <path d="M526,180 L614,222" stroke="#b85a2b" stroke-width="3" marker-end="url(#mg1)"/>
  <rect x="618" y="10" width="484" height="72" rx="12" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <text x="640" y="40" font-size="20" font-weight="800" fill="#245077">Lane 1 · book</text>
  <text x="640" y="67" font-size="17" fill="#444">requires author (string) + pages (int ≥ 1)</text>
  <rect x="618" y="98" width="484" height="72" rx="12" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="640" y="128" font-size="20" font-weight="800" fill="#1f6b40">Lane 2 · laptop</text>
  <text x="640" y="155" font-size="17" fill="#444">requires specs object with ramGB (int)</text>
  <rect x="618" y="186" width="484" height="72" rx="12" fill="#fff7ef" stroke="#b85a2b" stroke-width="2.5"/>
  <text x="640" y="216" font-size="20" font-weight="800" fill="#b85a2b">Lane 3 · shirt</text>
  <text x="640" y="243" font-size="17" fill="#444">requires non-empty variants array</text>
</svg>`;

/* SVG 2: Hai tầng đánh giá $jsonSchema + oneOf. */
const schemaFlow = () => `<svg viewBox="0 0 1110 295" width="1110" height="295" font-family="Arial">
  <defs>
    <marker id="mg2" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#b85a2b"/></marker>
    <marker id="mg2g" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#2f7d4f"/></marker>
    <marker id="mg2r" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#c0392b"/></marker>
  </defs>
  <rect x="8" y="28" width="298" height="238" rx="14" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <text x="157" y="62" text-anchor="middle" font-size="20" font-weight="800" fill="#245077">Stage 1 · Top level</text>
  <text x="157" y="88" text-anchor="middle" font-size="16" font-family="Menlo,monospace" fill="#336791">required + properties</text>
  <line x1="28" y1="102" x2="286" y2="102" stroke="#c9dbec" stroke-width="2"/>
  <text x="28" y="132" font-size="16" font-family="Menlo,monospace" fill="#262626">_id: ^SP[0-9]{3}$</text>
  <text x="28" y="160" font-size="16" font-family="Menlo,monospace" fill="#262626">name: 2..120 chars</text>
  <text x="28" y="188" font-size="16" font-family="Menlo,monospace" fill="#262626">category: enum (3)</text>
  <text x="28" y="216" font-size="16" font-family="Menlo,monospace" fill="#262626">price: decimal &gt;= 0</text>
  <text x="28" y="244" font-size="16" font-family="Menlo,monospace" fill="#262626">stock: int &gt;= 0</text>
  <line x1="306" y1="147" x2="360" y2="147" stroke="#b85a2b" stroke-width="3" marker-end="url(#mg2)"/>
  <rect x="364" y="10" width="366" height="275" rx="14" fill="#fffaf5" stroke="#e08a1e" stroke-width="2.5" stroke-dasharray="7 5"/>
  <text x="547" y="40" text-anchor="middle" font-size="20" font-weight="800" fill="#b85a2b">Stage 2 · oneOf (exact 1)</text>
  <rect x="384" y="54" width="326" height="66" rx="10" fill="#eef4fa" stroke="#336791" stroke-width="2"/>
  <text x="547" y="80" text-anchor="middle" font-size="17" font-weight="800" font-family="Menlo,monospace" fill="#245077">category: ['book']</text>
  <text x="547" y="106" text-anchor="middle" font-size="16" fill="#444">requires author, pages (int ≥ 1)</text>
  <rect x="384" y="132" width="326" height="66" rx="10" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2"/>
  <text x="547" y="158" text-anchor="middle" font-size="17" font-weight="800" font-family="Menlo,monospace" fill="#1f6b40">category: ['laptop']</text>
  <text x="547" y="184" text-anchor="middle" font-size="16" fill="#444">requires specs.ramGB (int)</text>
  <rect x="384" y="210" width="326" height="66" rx="10" fill="#fff7ef" stroke="#b85a2b" stroke-width="2"/>
  <text x="547" y="236" text-anchor="middle" font-size="17" font-weight="800" font-family="Menlo,monospace" fill="#b85a2b">category: ['shirt']</text>
  <text x="547" y="262" text-anchor="middle" font-size="16" fill="#444">requires variants (minItems: 1)</text>
  <path d="M730,108 L818,76" stroke="#2f7d4f" stroke-width="3" marker-end="url(#mg2g)"/>
  <text x="772" y="70" text-anchor="middle" font-size="16" font-weight="800" fill="#1f6b40">1 match</text>
  <path d="M730,186 L818,218" stroke="#c0392b" stroke-width="3" marker-end="url(#mg2r)"/>
  <text x="772" y="238" text-anchor="middle" font-size="16" font-weight="800" fill="#c0392b">0 or 2+</text>
  <rect x="822" y="26" width="280" height="100" rx="12" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="962" y="66" text-anchor="middle" font-size="21" font-weight="800" fill="#1f6b40">✓ ACCEPTED</text>
  <text x="962" y="98" text-anchor="middle" font-size="17" fill="#444">Stored in lab1.catalog</text>
  <rect x="822" y="166" width="280" height="108" rx="12" fill="#fdf0ee" stroke="#c0392b" stroke-width="2.5"/>
  <text x="962" y="202" text-anchor="middle" font-size="21" font-weight="800" fill="#a52a1d">✗ REJECTED</text>
  <text x="962" y="232" text-anchor="middle" font-size="17" fill="#444">Document failed validation</text>
  <text x="962" y="258" text-anchor="middle" font-size="16" fill="#666">returns errInfo details</text>
</svg>`;

/* SVG 3: Đo $bsonSize thật (134 B vs 142 B vs 142 B) và chi phí lồng nhau. */
const bsonChart = () => `<svg viewBox="0 0 1110 278" width="1110" height="278" font-family="Arial">
  <text x="8" y="44" font-size="19" font-weight="800" fill="#245077">SP001 · book</text>
  <text x="8" y="70" font-size="16" fill="#555">7 flat fields</text>
  <rect x="218" y="20" width="434" height="54" rx="9" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <text x="435" y="53" text-anchor="middle" font-size="17" font-weight="700" fill="#245077">flat top-level fields only</text>
  <text x="668" y="55" font-size="22" font-weight="800" fill="#245077">134 B</text>

  <text x="8" y="132" font-size="19" font-weight="800" fill="#1f6b40">SP002 · laptop</text>
  <text x="8" y="158" font-size="16" fill="#555">6 fields + specs{}</text>
  <rect x="218" y="108" width="460" height="54" rx="9" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="394" y="141" text-anchor="middle" font-size="17" fill="#1f6b40">common fields</text>
  <rect x="568" y="108" width="110" height="54" rx="9" fill="#ccebd7" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="623" y="141" text-anchor="middle" font-size="16" font-weight="800" fill="#1f6b40">+specs{}</text>
  <text x="694" y="143" font-size="22" font-weight="800" fill="#1f6b40">142 B</text>

  <text x="8" y="220" font-size="19" font-weight="800" fill="#b85a2b">SP003 · shirt</text>
  <text x="8" y="246" font-size="16" fill="#555">6 fields + variants[]</text>
  <rect x="218" y="196" width="460" height="54" rx="9" fill="#fff7ef" stroke="#b85a2b" stroke-width="2.5"/>
  <text x="384" y="229" text-anchor="middle" font-size="17" fill="#b85a2b">common fields</text>
  <rect x="548" y="196" width="130" height="54" rx="9" fill="#fde0c2" stroke="#e08a1e" stroke-width="2.5"/>
  <text x="613" y="229" text-anchor="middle" font-size="16" font-weight="800" fill="#b85a2b">+variants[]</text>
  <text x="694" y="231" font-size="22" font-weight="800" fill="#b85a2b">142 B</text>

  <rect x="780" y="18" width="322" height="236" rx="12" fill="#fffaf5" stroke="#e08a1e" stroke-width="2.5"/>
  <text x="941" y="50" text-anchor="middle" font-size="19" font-weight="800" fill="#b85a2b">Where the +8 bytes go</text>
  <text x="800" y="84" font-size="17" font-weight="700" fill="#262626">Nested doc or array:</text>
  <text x="812" y="110" font-size="16" fill="#555">• 4-byte length prefix</text>
  <text x="812" y="135" font-size="16" fill="#555">• 1-byte terminator</text>
  <text x="800" y="170" font-size="17" font-weight="700" fill="#262626">Array element keys:</text>
  <text x="812" y="196" font-size="16" fill="#555">• "0", "1" stored as strings</text>
  <text x="800" y="232" font-size="16" font-weight="800" fill="#245077">Field names repeat in every doc!</text>
</svg>`;

/* SVG 4: Ranh giới kiểm hợp lệ — CSDL ($jsonSchema) vs App / Admin UI. */
const boundarySvg = () => `<svg viewBox="0 0 1110 290" width="1110" height="290" font-family="Arial">
  <rect x="8" y="10" width="516" height="270" rx="14" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="266" y="46" text-anchor="middle" font-size="21" font-weight="800" fill="#1f6b40">Enforce in MongoDB ($jsonSchema)</text>
  <text x="266" y="72" text-anchor="middle" font-size="17" fill="#555">Structural invariants that must never break</text>
  <rect x="30" y="88" width="472" height="38" rx="8" fill="#fff" stroke="#2f7d4f" stroke-width="1.8"/>
  <text x="266" y="113" text-anchor="middle" font-size="17" fill="#262626">ID format: string matching ^SP[0-9]{3}$</text>
  <rect x="30" y="136" width="472" height="38" rx="8" fill="#fff" stroke="#2f7d4f" stroke-width="1.8"/>
  <text x="266" y="161" text-anchor="middle" font-size="17" fill="#262626">Money type: price is Decimal128 ≥ 0</text>
  <rect x="30" y="184" width="472" height="38" rx="8" fill="#fff" stroke="#2f7d4f" stroke-width="1.8"/>
  <text x="266" y="209" text-anchor="middle" font-size="17" fill="#262626">Counts: stock, pages, ramGB are BSON int</text>
  <rect x="30" y="232" width="472" height="38" rx="8" fill="#fff" stroke="#2f7d4f" stroke-width="1.8"/>
  <text x="266" y="257" text-anchor="middle" font-size="17" fill="#262626">Category shapes: exact oneOf branch</text>

  <line x1="555" y1="16" x2="555" y2="274" stroke="#b85a2b" stroke-width="3" stroke-dasharray="7 6"/>

  <rect x="586" y="10" width="516" height="270" rx="14" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <text x="844" y="46" text-anchor="middle" font-size="21" font-weight="800" fill="#245077">Validate in App / Admin UI</text>
  <text x="844" y="72" text-anchor="middle" font-size="17" fill="#555">Fast-changing business lists</text>
  <rect x="610" y="94" width="468" height="110" rx="10" fill="#fff" stroke="#336791" stroke-width="2"/>
  <text x="630" y="124" font-size="18" font-weight="800" fill="#245077">Deliberate non-rule example:</text>
  <text x="630" y="156" font-size="17" font-family="Menlo,monospace" fill="#b85a2b">variants[].size in S / M / L / XL</text>
  <text x="630" y="186" font-size="17" fill="#444">Shop adds kids’ sizes next month!</text>
  <text x="844" y="236" text-anchor="middle" font-size="17" font-weight="700" fill="#245077">Update UI dropdown in minutes —</text>
  <text x="844" y="262" text-anchor="middle" font-size="17" fill="#555">no database validator change required</text>
</svg>`;

const icTag = iconSvg('<path d="M20.59 13.41l-7.17 7.17a2 2 0 0 1-2.83 0L2 12V2h10l8.59 8.59a2 2 0 0 1 0 2.82z"/><circle cx="7" cy="7" r="1.5"/>', '#336791');
const icMoney = iconSvg('<circle cx="12" cy="12" r="9"/><path d="M14.5 9a2.5 2.5 0 0 0-5 0c0 2 5 2 5 4.5a2.5 2.5 0 0 1-5 0"/><path d="M12 6.5v11"/>', '#2f7d4f');
const icBranch = iconSvg('<circle cx="6" cy="6" r="2.5"/><circle cx="18" cy="6" r="2.5"/><circle cx="12" cy="18" r="2.5"/><path d="M6 8.5v2a3 3 0 0 0 3 3h6a3 3 0 0 0 3-3v-2M12 13.5v2"/>', '#e08a1e');
const icShield = iconSvg('<path d="M12 2l7 4v6c0 5-3.5 8.5-7 10-3.5-1.5-7-5-7-10V6l7-4z"/><path d="M9 12l2 2 4-4"/>', '#b85a2b');
const icLayers = iconSvg('<polygon points="12 2 2 7 12 12 22 7 12 2"/><polyline points="2 12 12 17 22 12"/><polyline points="2 17 12 22 22 17"/>', '#336791');
const icAlert = iconSvg('<circle cx="12" cy="12" r="9"/><line x1="12" y1="8" x2="12" y2="12"/><circle cx="12" cy="16" r=".8"/>', '#c0392b');

export const slides = lamDeck({ chuong: 'Chapter 1 — The document model and…', bai: '1.5' }, [
  { cover: true, t: 'Lab: model a catalog<br>with validation', sub: 'Polymorphic documents · exact BSON types ·<br>$jsonSchema with oneOf · measuring $bsonSize.' },

  { t: 'What you will build in this lab', giua: true, body: `
<p style="margin:0">Build a small shop’s product catalog the way a careful team would on <b>day one</b>:</p>
${icards([
  [icTag, 'Deliberate IDs', 'Custom string keys matching ' + c('SP001') + ' instead of random defaults.'],
  [icMoney, 'Exact BSON types', c('Decimal128') + ' for money and ' + c('int') + ' for counts — enforced by ' + c('bsonType') + '.'],
  [icBranch, 'Per-category rules', 'One collection with ' + c('oneOf') + ' giving books, laptops and shirts their own schema.'],
  [icShield, 'Proof by testing', 'Reject five bad documents via ' + c('errInfo') + ' and measure bytes with ' + c('$bsonSize') + '.'],
], 2, { fs: 20 })}
${box('Before you begin', 'Uses everything from <b>Lessons 1.1–1.3</b>. Budget <b>60–90 minutes</b> — build and run your own version on MongoDB 8.0 before checking the solution slides.', 'lam')}` },

  { t: 'Everyday example first: one gate, three lanes', body: `
${gateAnalogy()}
<p style="font-size:22px;margin:0">A shop sells very different goods under one roof. Every parcel passes the <b>same front gate</b>, then must satisfy <b>exactly one</b> category lane before it enters the warehouse.</p>
${two(
  box('Polymorphic collection', 'One collection holding several shapes of the same entity (book, laptop, shirt) — where the document model shines.', 'lam'),
  box('Why validate on day one?', 'Bad prices, typos and missing fields are blocked <b>on write</b>, never discovered months later in broken reports.', 'xanh')
)}` },

  { t: 'The brief: three product shapes', giua: true, body: `
<p style="margin:0;font-size:23px">All products share ${c('_id')}, ${c('name')}, ${c('category')}, ${c('price')} and ${c('stock')}. Each kind adds its own required fields:</p>
${bang(['Category', 'Extra fields (required)', 'Example from the brief'], [
  [c('book'), `${c('author')} (string), ${c('pages')} (int ≥ 1)`, 'Clean Code — Robert C. Martin, 464 pages'],
  [c('laptop'), `${c('specs')} (object with at least ${c('ramGB')} int)`, 'Laptop Lập Trình 15 — 16 GB RAM, 512 GB SSD'],
  [c('shirt'), `${c('variants')} (non-empty array)`, 'Áo thun CT — size M, 20 in stock'],
], { crit: true, co: 21 })}
${two(
  box('Common identity & text rules', `<ul style="font-size:20px;margin:0;gap:5px">
<li>${c('_id')}: matches ${c('SP001')} (<b>SP</b> + 3 digits)</li>
<li>${c('name')}: string, 2–120 characters</li>
<li>${c('category')}: ${c('book')}, ${c('laptop')}, or ${c('shirt')}</li>
</ul>`, 'lam'),
  box('Common numeric rules (exact BSON)', `<ul style="font-size:20px;margin:0;gap:5px">
<li>${c('price')}: money (${c('Decimal128')}, ≥ 0)</li>
<li>${c('stock')}: whole number (${c('int')}, ≥ 0)</li>
<li>All 5 fields are <b>required</b> on every doc</li>
</ul>`, 'xanh')
)}
${box('Design goal', 'Every product must pass all 5 shared rules <b>plus</b> the extra rules of its own category — zero exceptions.', '')}` },

  { t: 'Your five lab tasks', giua: true, body: `
${steps([
  `In a new database ${c('lab1')}, create ${c('catalog')} with a ${c('$jsonSchema')} validator (common rules at top level, per-category rules in ${c('oneOf')}).`,
  `Insert the <b>three example products</b> with exact BSON types (${c('Decimal128')} for price, ${c('int')} for counts).`,
  `Write a helper that reads ${c('errInfo')} and prove <b>all five</b> invalid documents are rejected, with a one-line reason for each.`,
  `Measure all three valid documents with ${c('$bsonSize')} and explain which is largest and why.`,
  `Write a 5–10 line ${c('README.md')}: id choice, type choices, and <b>one rule</b> you deliberately left out of the database.`,
])}
${two(
  box('Task 3 — five invalid docs to reject', `<ul style="font-size:18px;line-height:1.35;margin:0;gap:3px">
<li>Book missing ${c('pages')}</li>
<li>Laptop with plain JS number ${c('price')}</li>
<li>Shirt with ${c("category: 'Shirt'")} (capital S)</li>
<li>Shirt: ${c("_id: 'sp007'")}, ${c('stock: -1')}, ${c('variants: []')}</li>
<li>Product with ${c("category: 'accessory'")}</li>
</ul>`, 'do2'),
  box('Checkpoint', `<p style="font-size:20px;line-height:1.4;margin:0 0 8px">Do not jump to the solution slides until your own ${c('lab1.catalog')} accepts all <b>3 valid docs</b> and blocks all <b>5 invalid ones</b> with clear ${c('errInfo')} reasons.</p><p style="font-size:19px;margin:0"><b>Budget:</b> 60–90 minutes on MongoDB 8.0.</p>`, 'lam'),
  'r64'
)}` },

  { t: 'How $jsonSchema + oneOf checks a document', body: `
${schemaFlow()}
${two(
  box('Key term · oneOf', `${kw('oneOf')} is a ${c('$jsonSchema')} keyword: <b>exactly one</b> listed sub-schema must match (0 or 2+ fails).`, 'lam'),
  box('Key term · errInfo', `${kw('errInfo')} is the detailed report MongoDB attaches to a ${c('Document failed validation')} error.`, 'xanh')
)}` },

  { t: 'Solution 1a: top-level rules for all products', body: `
${mongosh(`db.createCollection('catalog', {
  validator: { $jsonSchema: {
    bsonType: 'object',
    required: ['_id', 'name', 'category', 'price', 'stock'],
    properties: {
      _id:      { bsonType: 'string', pattern: '^SP[0-9]{3}$' },
      name:     { bsonType: 'string', minLength: 2, maxLength: 120 },
      category: { enum: ['book', 'laptop', 'shirt'] },
      price:    { bsonType: 'decimal', minimum: 0 },
      stock:    { bsonType: 'int', minimum: 0 },
    },
    oneOf: [ /* per-category branches — next slide */ ]
  } } });`, { sm: true, hl: [6, 9, 10] })}
${two(
  box('Anchor both ends of _id', `${c('^SP[0-9]{3}$')} rejects ${c('sp007')} (lowercase) and ${c('SP0019')} (extra digits). Without ${c('^')} and ${c('$')}, partial matches slip in.`, 'lam'),
  box('Exact decimal, not number', `${c("bsonType: 'decimal'")} requires ${c('Decimal128')}. Using ${c("'number'")} would silently accept plain JS floats or ints.`, 'xanh')
)}` },

  { t: 'Solution 1b: per-category branches with oneOf', body: `
${runMongo(`  oneOf: [
    { properties: { category: { enum: ['book'] }, author: { bsonType: 'string' },
        pages: { bsonType: 'int', minimum: 1 } }, required: ['author', 'pages'] },
    { properties: { category: { enum: ['laptop'] },
        specs: { bsonType: 'object', required: ['ramGB'],
          properties: { ramGB: { bsonType: 'int' } } } }, required: ['specs'] },
    { properties: { category: { enum: ['shirt'] },
        variants: { bsonType: 'array', minItems: 1 } }, required: ['variants'] },
  ] } } }).ok`, `lab1> db.createCollection('catalog', { validator: { $jsonSchema: { … } } }).ok
1`, { hl: [2, 4, 7], hlOut: [2] })}
${box('Why pin category inside every branch?', `Each branch locks ${c('category')} to a single enum value, so <b>at most one</b> branch can match. A book carrying laptop fields cannot match two branches or sneak through the laptop branch.`, 'xanh')}` },

  { t: 'Solution 2: inserting the three valid products', body: `
${runMongo(`db.catalog.insertMany([
  { _id: 'SP001', name: 'Clean Code', category: 'book',
    price: Decimal128('278400'), stock: 12,
    author: 'Robert C. Martin', pages: 464 },
  { _id: 'SP002', name: 'Laptop Lập Trình 15', category: 'laptop',
    price: Decimal128('19008000'), stock: 3,
    specs: { ramGB: 16, ssdGB: 512 } },
  { _id: 'SP003', name: 'Áo thun CT', category: 'shirt',
    price: Decimal128('150000'), stock: 40,
    variants: [{ size: 'M', stock: 20 }] }
]).insertedIds`, `{ '0': 'SP001', '1': 'SP002', '2': 'SP003' }`, { hl: [3, 6, 9] })}
${two(
  box('Money → Decimal128', `Pass prices as strings to ${c("Decimal128('…')")} so BSON stores exact base-10 decimals.`, 'xanh'),
  box('Whole numbers → int', `In ${c('mongosh')}, integer literals like ${c('12')}, ${c('464')}, ${c('16')} become BSON ${c('int')} automatically.`, 'lam')
)}` },

  { t: 'Solution 3a: testing rejections with errInfo', body: `
${flow([
  { t: 'insertOne(doc)', s: 'try to write', mau: '#336791' },
  { t: 'Validator fails', s: 'throws error', mau: '#c0392b' },
  { t: 'e.errInfo', s: 'failed rules list', mau: '#e08a1e' },
  { t: 'operatorName', s: 'oneOf · properties', mau: '#2f7d4f' },
], { h: 104, fs: 21 })}
${two(
  mongosh(`const thu = (doc) => {
  try {
    db.catalog.insertOne(doc);
    return 'NHẬN'; // accepted
  } catch (e) {
    return 'TỪ CHỐI: ' + e.errInfo.details
      .schemaRulesNotSatisfied
      .map((r) => r.operatorName)
      .join(', ');
  }
};`, { sm: true, hl: [6, 7, 8] }),
  term(`lab1> [ thu(SP004), thu(SP005), thu(SP006),
...     thu(sp007), thu(SP008) ]
[
  'TỪ CHỐI: oneOf',
  'TỪ CHỐI: properties',
  'TỪ CHỐI: properties, oneOf',
  'TỪ CHỐI: properties, oneOf',
  'TỪ CHỐI: properties, oneOf'
]
lab1> db.catalog.countDocuments()
3`, { sm: true, hl: [4, 5, 11] })
)}
${box('Reading the output', `${c('NHẬN')} / ${c('TỪ CHỐI')} = accepted / rejected (Vietnamese). All 5 bad inserts fail and ${c('countDocuments()')} stays <b>3</b>.`, 'lam')}` },

  { t: 'Solution 3b: why each of the five docs failed', giua: true, body: `
${bang(['Doc', 'What is wrong', 'Real output', 'One-line reason'], [
  [c('SP004'), `book without ${c('pages')}`, c('oneOf'), `book branch ${c('required')} fails → 0 branches match`],
  [c('SP005'), `laptop ${c('price: 15000000')}`, c('properties'), `plain JS int, not ${c('decimal')} (laptop branch itself is ok)`],
  [c('SP006'), `shirt ${c("category: 'Shirt'")}`, `${c('properties')}, ${c('oneOf')}`, `capital S not in enum, and no branch matches`],
  [c('sp007'), `${c('_id')}, ${c('stock: -1')},<br>${c('variants: []')}`, `${c('properties')}, ${c('oneOf')}`, `${c('_id')} pattern & ${c('stock')} fail top level; empty array fails ${c('minItems')}`],
  [c('SP008'), `${c("category: 'accessory'")}`, `${c('properties')}, ${c('oneOf')}`, `not in enum and has no matching ${c('oneOf')} branch`],
], { crit: true, co: 18 })}
${box('Notice the contrast', `${c('SP004')} passes top-level ${c('properties')} and fails only ${c('oneOf')}; ${c('SP005')} passes the laptop branch and fails only top-level ${c('properties')}.`, 'xanh')}` },

  { t: 'Solution 4: document sizes with $bsonSize', body: `
${mongosh(`db.catalog.aggregate([{ $project: { s: { $bsonSize: '$$ROOT' } } }])`, { sm: true })}
${bsonChart()}
${box('Why book (more fields) is smaller than laptop and shirt', `The book has more fields but stays <b>flat</b>. Laptop and shirt pay for <b>nesting</b>: every embedded document or array adds its own 4-byte length and terminator, and arrays store ${c('"0"')}, ${c('"1"')}… as field names. Field names repeat in every document, so long names cost space at scale.`, 'lam')}` },

  { t: 'Three traps that cost rubric points', giua: true, body: `
${vsd(
  `<ul style="font-size:20px;margin:0;gap:10px">
<li><b>Using ${c("bsonType: 'number'")}</b> for ${c('price')} — lets ${c('price: 150000')} (int) slip through instead of ${c('Decimal128')}.</li>
<li><b>Omitting ${c('category')} in ${c('oneOf')} branches</b> — a doc carrying fields from two categories matches <b>two</b> branches and breaks ${c('oneOf')}.</li>
<li><b>Adding ${c('additionalProperties: false')}</b> without listing ${c('_id')} — MongoDB rejects <b>every</b> insert because ${c('_id')} is always present.</li>
</ul>`,
  `<ul style="font-size:20px;margin:0;gap:10px">
<li><b>Use ${c("bsonType: 'decimal'")}</b> — strictly requires ${c('Decimal128')} for money fields.</li>
<li><b>Pin ${c("category: { enum: ['…'] }")}</b> inside every ${c('oneOf')} branch — guarantees at most one branch can match.</li>
<li><b>Always include ${c('_id')}</b> in ${c('properties')} whenever you turn on ${c('additionalProperties: false')}.</li>
</ul>`,
  '✗ Common deductions', '✓ Safe validator'
)}
${box('Remember', `${c('oneOf')} means <b>exact count = 1</b>. Zero matches fails, and two matches also fails — make your branches mutually exclusive.`, 'do2')}` },

  { t: 'Task 5: what NOT to enforce in the database', giua: true, body: `
${boundarySvg()}
${box('What goes into your README.md (5–10 lines)', `Explain three decisions concisely: (1) why ${c('SP001')} custom string ids, (2) why ${c('Decimal128')} and ${c('int')}, and (3) <b>one deliberate non-rule</b> — e.g. leaving ${c('variants[].size')} to the admin UI because kids’ sizes arrive next month.`, 'xanh')}` },

  { t: 'Lab grading rubric (10 points)', giua: true, body: `
<p style="margin:0;font-size:22px">Graded out of <b>10 points</b> across five equal criteria (<b>2 points</b> each) — verify every row on MongoDB 8.0:</p>
${bang(['Criterion', 'What is checked', 'Pts'], [
  ['1 · Validator works', `Collection validator exists; 3 valid examples insert without ${c('bypassDocumentValidation')}`, '<b>2</b>'],
  ['2 · Exact BSON types', `${c('price')} is ${c('Decimal128')}; ${c('stock')}, ${c('pages')}, ${c('ramGB')} are ${c('int')} — enforced with ${c('bsonType')}`, '<b>2</b>'],
  ['3 · Per-category oneOf', `Book cannot pass with laptop fields; each branch pins its ${c('category')}`, '<b>2</b>'],
  ['4 · Rejection proof', `All 5 invalid documents rejected, each with a correct one-line reason from ${c('errInfo')}`, '<b>2</b>'],
  ['5 · Size & README', `Measured with ${c('$bsonSize')}; README explains ids, types, and one deliberate non-rule`, '<b>2</b>'],
], { crit: true, co: 20 })}
${two(
  box('Quick self-audit', `Confirm ${c('db.catalog.countDocuments()')} equals <b>3</b>, inserts succeed without ${c('bypassDocumentValidation')}, and all 5 bad docs fail.`, 'lam'),
  box('Before submitting', `Include your runnable ${c('mongosh')} script, ${c('$bsonSize')} output, and a 5–10 line ${c('README.md')} quoting real errors.`, 'xanh')
)}` },

  { t: 'Connect to your course project: Milestone 1', body: `
${hub(['Project', 'Milestone 1'], [
  { t: '3 collections', s: 'modeled for your own topic', mau: '#336791' },
  { t: 'Sample documents', s: 'hand-written, exact types', mau: '#2f7d4f' },
  { t: 'Main validator', s: 'blocks missing field & typo', mau: '#e08a1e' },
  { t: 'README evidence', s: 'real error + design notes', mau: '#b85a2b' },
], { h: 392, bw: 330, bh: 74, fs: 20 })}
${box('Do it while Chapter 1 is fresh', `Apply the exact same pattern from ${c('lab1.catalog')} to your own project topic: reject a missing field and a misspelled status, and paste the real MongoDB error into your README.`, 'xanh')}` },

  { t: 'Check yourself', to: true, giua: true, body: `
<ol>
<li>Why did ${c('SP005')} (${c('price: 15000000')}) report only ${c('properties')}, while ${c('SP004')} (no ${c('pages')}) reported only ${c('oneOf')}?</li>
<li>Why must each ${c('oneOf')} branch pin ${c("category: { enum: ['…'] }")}?</li>
<li>Why is the ${c('book')} doc (134 B) smaller than ${c('laptop')} and ${c('shirt')} (142 B) despite having more fields?</li>
</ol>
${box('Answers', `1) ${c('SP005')} passes the laptop branch but fails top-level ${c("bsonType: 'decimal'")}; ${c('SP004')} passes top-level checks but misses ${c('pages')} in the book branch. 2) Without pinning ${c('category')}, a doc with mixed fields can match two branches and fail ${c('oneOf')}. 3) Book is flat; laptop and shirt pay BSON nesting overhead (4-byte length, terminator, array index keys).`, 'xanh')}` },

  { t: 'Summary & key terms', giua: true, body: `
${icards([
  [icBranch, 'oneOf', `${c('$jsonSchema')} keyword: <b>exactly one</b> of the listed sub-schemas must match.`],
  [icLayers, 'Polymorphic collection', `One collection holding several shapes of the same entity (book, laptop, shirt).`],
  [icAlert, 'errInfo', `The detailed failure breakdown MongoDB attaches to a validation error.`],
], 3, { fs: 19 })}
<ul style="font-size:22px">
<li>Put <b>shared invariants</b> in top-level ${c('properties')}/${c('required')} and <b>per-type rules</b> in mutually exclusive ${c('oneOf')} branches.</li>
<li>Enforce structural contracts in MongoDB (${c('Decimal128')}, ${c('int')}, ID patterns); leave fast-changing option lists to the UI.</li>
<li>Measure real document footprints with ${c('$bsonSize')} — nesting and repeated field names add up at scale.</li>
</ul>
${box('Next step', 'Complete <b>Milestone 1</b> on your own project topic, then move on to <b>Chapter 2</b> (CRUD & querying).', 'lam')}` },
]);
