/**
 * mgo-02-4 — MongoDB · Chapter 2 · Lesson 2.4 "Updating: operators, upsert, arrayFilters and pipeline updates" (slide EN).
 * Source: ngu-canh/bai-web.html (MongoDB 8.0 real mongosh outputs on ch2.sp, ch2.don, ch2.dem).
 */
import { lamDeck, mongosh, term, runMongo, bang, two, cot, box, steps, icards, iconSvg, layers, vsd, c } from './_mgo-chung.mjs';

export const deck = {
  key: 'mgo-02-4',
  code: 'MGO 2.4',
  title: 'Updating: operators, upsert, arrayFilters & pipeline',
  sub: '$set · $inc · $push/$slice · arrayFilters · upsert · pipeline updates · lost update',
};

/* Inline SVG #1: Shared notebook analogy — Version A (copy & replace) vs Version B (write one line). */
const svgNotebook = () => `<svg viewBox="0 0 1110 305" width="1110" height="305" font-family="Arial">
  <defs>
    <marker id="mgoA1" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#c0392b"/></marker>
    <marker id="mgoA2" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#2f7d4f"/></marker>
  </defs>
  <!-- Left: Version A -->
  <rect x="6" y="6" width="522" height="293" rx="14" fill="#fdf0ee" stroke="#c0392b" stroke-width="2.5"/>
  <text x="267" y="38" text-anchor="middle" font-size="21" font-weight="800" fill="#a52a1d">Version A — Copy &amp; replace the page</text>
  <rect x="26" y="56" width="215" height="92" rx="10" fill="#fff" stroke="#c0392b" stroke-width="2"/>
  <text x="133" y="84" text-anchor="middle" font-size="18" font-weight="700" fill="#333">You copy page</text>
  <text x="133" y="110" text-anchor="middle" font-size="17" fill="#555" font-family="Menlo,monospace">Lan: 100k → 120k</text>
  <text x="133" y="135" text-anchor="middle" font-size="16" fill="#777">recalculate at home</text>
  <rect x="292" y="56" width="215" height="92" rx="10" fill="#fff" stroke="#c0392b" stroke-width="2"/>
  <text x="399" y="84" text-anchor="middle" font-size="18" font-weight="700" fill="#333">Friend copies page</text>
  <text x="399" y="110" text-anchor="middle" font-size="17" fill="#555" font-family="Menlo,monospace">Minh: 50k → 80k</text>
  <text x="399" y="135" text-anchor="middle" font-size="16" fill="#777">recalculates at home</text>
  <line x1="133" y1="150" x2="215" y2="206" stroke="#c0392b" stroke-width="3" marker-end="url(#mgoA1)"/>
  <line x1="399" y1="150" x2="318" y2="206" stroke="#c0392b" stroke-width="3" marker-end="url(#mgoA1)"/>
  <rect x="52" y="210" width="430" height="72" rx="10" fill="#c0392b"/>
  <text x="267" y="241" text-anchor="middle" font-size="20" font-weight="800" fill="#fff">Whichever page arrives last WINS</text>
  <text x="267" y="268" text-anchor="middle" font-size="17" fill="#fde2e0">The other person’s change silently vanishes!</text>
  <!-- Center VS -->
  <circle cx="555" cy="152" r="24" fill="#e08a1e"/>
  <text x="555" y="160" text-anchor="middle" font-size="18" font-weight="800" fill="#fff">VS</text>
  <!-- Right: Version B -->
  <rect x="582" y="6" width="522" height="293" rx="14" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="843" y="38" text-anchor="middle" font-size="21" font-weight="800" fill="#1f6b40">Version B — Write a line in the notebook</text>
  <rect x="614" y="56" width="458" height="114" rx="10" fill="#fff" stroke="#2f7d4f" stroke-width="2"/>
  <text x="843" y="84" text-anchor="middle" font-size="18" font-weight="700" fill="#1f6b40">Shared class fund notebook (the server)</text>
  <text x="642" y="116" font-size="19" font-weight="700" fill="#333" font-family="Menlo,monospace">Line 1:  Lan:  +20k</text>
  <text x="642" y="148" font-size="19" font-weight="700" fill="#333" font-family="Menlo,monospace">Line 2:  Minh: +30k</text>
  <line x1="843" y1="172" x2="843" y2="206" stroke="#2f7d4f" stroke-width="3" marker-end="url(#mgoA2)"/>
  <rect x="628" y="210" width="430" height="72" rx="10" fill="#2f7d4f"/>
  <text x="843" y="241" text-anchor="middle" font-size="20" font-weight="800" fill="#fff">Each change applies to current state</text>
  <text x="843" y="268" text-anchor="middle" font-size="17" fill="#dff2e6">Atomic, one step — nothing is ever lost</text>
</svg>`;

/* Inline SVG #2: Bounded array $push + $each + $sort + $slice pipeline. */
const svgSlice = () => `<svg viewBox="0 0 1110 168" width="1110" height="168" font-family="Arial">
  <defs><marker id="mgoS" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#b85a2b"/></marker></defs>
  <rect x="6" y="14" width="225" height="138" rx="12" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <text x="118" y="46" text-anchor="middle" font-size="19" font-weight="800" fill="#245077">6 reviews arrive</text>
  <text x="118" y="80" text-anchor="middle" font-size="16" font-family="Menlo,monospace" fill="#333">Nov 01 · Nov 02</text>
  <text x="118" y="106" text-anchor="middle" font-size="16" font-family="Menlo,monospace" fill="#333">Nov 03 · Nov 04</text>
  <text x="118" y="132" text-anchor="middle" font-size="16" font-family="Menlo,monospace" fill="#333">Nov 05 · Nov 06</text>

  <line x1="233" y1="83" x2="274" y2="83" stroke="#b85a2b" stroke-width="3" marker-end="url(#mgoS)"/>

  <rect x="278" y="24" width="210" height="118" rx="12" fill="#fff7ef" stroke="#e08a1e" stroke-width="2.5"/>
  <text x="383" y="60" text-anchor="middle" font-size="20" font-weight="800" fill="#b85a2b">$each + $sort</text>
  <text x="383" y="92" text-anchor="middle" font-size="17" font-family="Menlo,monospace" fill="#333">{ luc: -1 }</text>
  <text x="383" y="120" text-anchor="middle" font-size="16" fill="#555">newest moved first</text>

  <line x1="490" y1="83" x2="531" y2="83" stroke="#b85a2b" stroke-width="3" marker-end="url(#mgoS)"/>

  <rect x="535" y="24" width="185" height="118" rx="12" fill="#fdf0ee" stroke="#c0392b" stroke-width="2.5"/>
  <text x="627" y="60" text-anchor="middle" font-size="20" font-weight="800" fill="#a52a1d">$slice: 3</text>
  <text x="627" y="92" text-anchor="middle" font-size="17" fill="#333">keep first 3</text>
  <text x="627" y="120" text-anchor="middle" font-size="16" fill="#a52a1d">drop Nov 03, 02, 01</text>

  <line x1="722" y1="83" x2="763" y2="83" stroke="#b85a2b" stroke-width="3" marker-end="url(#mgoS)"/>

  <rect x="767" y="14" width="337" height="138" rx="12" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="935" y="46" text-anchor="middle" font-size="19" font-weight="800" fill="#1f6b40">Stored in danhGia (max 3)</text>
  <text x="935" y="78" text-anchor="middle" font-size="16" font-family="Menlo,monospace" fill="#1f6b40" font-weight="700">1. sao: 4 · 2026-11-06</text>
  <text x="935" y="106" text-anchor="middle" font-size="16" font-family="Menlo,monospace" fill="#1f6b40" font-weight="700">2. sao: 2 · 2026-11-05</text>
  <text x="935" y="134" text-anchor="middle" font-size="16" font-family="Menlo,monospace" fill="#1f6b40" font-weight="700">3. sao: 5 · 2026-11-04</text>
</svg>`;

/* Inline SVG #3: Positional operators $, $[], $[v] visual comparison across 4 variant elements. */
const svgPositional = () => {
  const row = (y, code, desc, hits, col) => {
    const items = [['S', '0'], ['M', '10'], ['L', '14'], ['XL', '1']];
    let s = `<text x="8" y="${y + 24}" font-size="18" font-weight="800" font-family="Menlo,monospace" fill="${col}">${code}</text>` +
      `<text x="8" y="${y + 46}" font-size="16" fill="#555">${desc}</text>`;
    items.forEach(([sz, st], i) => {
      const x = 350 + i * 116, on = hits.includes(i);
      s += `<rect x="${x}" y="${y + 4}" width="104" height="48" rx="8" fill="${on ? col + '22' : '#f5f5f5'}" stroke="${on ? col : '#bfbfbf'}" stroke-width="${on ? 3 : 1.5}"/>` +
        `<text x="${x + 52}" y="${y + 34}" text-anchor="middle" font-size="17" font-family="Menlo,monospace" font-weight="${on ? 800 : 400}" fill="${on ? col : '#777'}">${sz}: ${st}</text>`;
    });
    return s;
  };
  return `<svg viewBox="0 0 1110 212" width="1110" height="212" font-family="Arial">
    <text x="350" y="18" font-size="16" font-weight="700" fill="#666">variants array (size: stock)</text>
    <text x="828" y="18" font-size="16" font-weight="700" fill="#666">Rule</text>
    ${row(28, "'variants.$.stock'", 'First element matched by filter', [2], '#336791')}
    <text x="828" y="62" font-size="16" fill="#245077">Filter must mention the array</text>
    ${row(90, "'variants.$[].dangBan'", 'Every element in the array', [0, 1, 2, 3], '#e08a1e')}
    <text x="828" y="124" font-size="16" fill="#b85a2b">No element condition needed</text>
    ${row(152, "'variants.$[v].sapHet'", 'All elements matching arrayFilters', [0, 3], '#2f7d4f')}
    <text x="828" y="178" font-size="16" fill="#1f6b40" font-weight="700">v.stock &lt; 5 (MongoDB 3.6+)</text>
    <text x="828" y="200" font-size="16" fill="#555">Works nested: 'a.$[i].b.$[j]'</text>
  </svg>`;
};

/* Inline SVG #4: Upsert decision flow ($set vs $setOnInsert). */
const svgUpsert = () => `<svg viewBox="0 0 1110 148" width="1110" height="148" font-family="Arial">
  <defs>
    <marker id="mgoU1" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#2f7d4f"/></marker>
    <marker id="mgoU2" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#336791"/></marker>
    <marker id="mgoU3" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#b85a2b"/></marker>
  </defs>
  <rect x="6" y="32" width="335" height="84" rx="12" fill="#fff7ef" stroke="#e08a1e" stroke-width="2.5"/>
  <text x="173" y="65" text-anchor="middle" font-size="17" font-weight="800" fill="#b85a2b">updateOne(..., { upsert: true })</text>
  <text x="173" y="95" text-anchor="middle" font-size="16" font-family="Menlo,monospace" fill="#555">{ $set, $setOnInsert }</text>

  <line x1="343" y1="74" x2="395" y2="74" stroke="#b85a2b" stroke-width="3" marker-end="url(#mgoU3)"/>

  <rect x="400" y="38" width="176" height="72" rx="12" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <text x="488" y="69" text-anchor="middle" font-size="19" font-weight="800" fill="#245077">Doc found?</text>
  <text x="488" y="94" text-anchor="middle" font-size="16" fill="#555">by filter</text>

  <!-- Branch No (top) -->
  <path d="M578,56 L658,36" stroke="#2f7d4f" stroke-width="3" fill="none" marker-end="url(#mgoU1)"/>
  <text x="612" y="34" text-anchor="middle" font-size="16" font-weight="800" fill="#2f7d4f">NO</text>
  <rect x="664" y="6" width="440" height="60" rx="10" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="884" y="31" text-anchor="middle" font-size="18" font-weight="800" fill="#1f6b40">INSERT = filter + $set + $setOnInsert</text>
  <text x="884" y="54" text-anchor="middle" font-size="16" fill="#555">upsertedCount: 1 · createdAt written once</text>

  <!-- Branch Yes (bottom) -->
  <path d="M578,92 L658,112" stroke="#336791" stroke-width="3" fill="none" marker-end="url(#mgoU2)"/>
  <text x="612" y="126" text-anchor="middle" font-size="16" font-weight="800" fill="#336791">YES</text>
  <rect x="664" y="82" width="440" height="60" rx="10" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <text x="884" y="107" text-anchor="middle" font-size="18" font-weight="800" fill="#245077">UPDATE with $set ONLY</text>
  <text x="884" y="130" text-anchor="middle" font-size="16" fill="#555">$setOnInsert ignored · createdAt preserved</text>
</svg>`;

/* Inline SVG #5: Atomic server-side pipeline update flow. */
const svgPipeline = () => `<svg viewBox="0 0 1110 132" width="1110" height="132" font-family="Arial">
  <defs><marker id="mgoP" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#b85a2b"/></marker></defs>
  <rect x="4" y="16" width="232" height="100" rx="12" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <text x="120" y="52" text-anchor="middle" font-size="19" font-weight="800" fill="#245077">Current document</text>
  <text x="120" y="80" text-anchor="middle" font-size="16" font-family="Menlo,monospace" fill="#555">SP017: 199k × 1</text>
  <text x="120" y="102" text-anchor="middle" font-size="16" font-family="Menlo,monospace" fill="#555">SP009: 278.4k × 1</text>

  <line x1="238" y1="66" x2="278" y2="66" stroke="#b85a2b" stroke-width="3" marker-end="url(#mgoP)"/>

  <rect x="282" y="16" width="250" height="100" rx="12" fill="#fff7ef" stroke="#e08a1e" stroke-width="2.5"/>
  <text x="407" y="52" text-anchor="middle" font-size="19" font-weight="800" fill="#b85a2b">Stage 1: $set items</text>
  <text x="407" y="80" text-anchor="middle" font-size="16" font-family="Menlo,monospace" fill="#333">$map + $cond</text>
  <text x="407" y="102" text-anchor="middle" font-size="16" fill="#555">SP017 qty → 3</text>

  <line x1="534" y1="66" x2="574" y2="66" stroke="#b85a2b" stroke-width="3" marker-end="url(#mgoP)"/>

  <rect x="578" y="16" width="256" height="100" rx="12" fill="#fff7ef" stroke="#e08a1e" stroke-width="2.5"/>
  <text x="706" y="52" text-anchor="middle" font-size="19" font-weight="800" fill="#b85a2b">Stage 2: $set total</text>
  <text x="706" y="80" text-anchor="middle" font-size="16" font-family="Menlo,monospace" fill="#333">$reduce over $items</text>
  <text x="706" y="102" text-anchor="middle" font-size="16" fill="#555">199k×3 + 278.4k = 875.4k</text>

  <line x1="836" y1="66" x2="876" y2="66" stroke="#b85a2b" stroke-width="3" marker-end="url(#mgoP)"/>

  <rect x="880" y="16" width="226" height="100" rx="12" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="993" y="54" text-anchor="middle" font-size="19" font-weight="800" fill="#1f6b40">Saved atomically</text>
  <text x="993" y="82" text-anchor="middle" font-size="16" fill="#1f6b40">total never drifts</text>
  <text x="993" y="104" text-anchor="middle" font-size="16" fill="#555">from its own items</text>
</svg>`;

/* Inline SVG #6: Lost update race timeline vs atomic $inc. */
const svgRace = () => `<svg viewBox="0 0 1110 248" width="1110" height="248" font-family="Arial">
  <!-- Left panel: Lost update -->
  <rect x="6" y="4" width="538" height="240" rx="14" fill="#fdf0ee" stroke="#c0392b" stroke-width="2.5"/>
  <text x="275" y="34" text-anchor="middle" font-size="20" font-weight="800" fill="#a52a1d">Read-Modify-Write → luotXem: 1,153 / 2,000</text>
  <rect x="26" y="48" width="234" height="42" rx="8" fill="#fff" stroke="#c0392b" stroke-width="2"/>
  <text x="143" y="74" text-anchor="middle" font-size="17" font-family="Menlo,monospace" fill="#333">A reads n = 41</text>
  <rect x="290" y="48" width="234" height="42" rx="8" fill="#fff" stroke="#c0392b" stroke-width="2"/>
  <text x="407" y="74" text-anchor="middle" font-size="17" font-family="Menlo,monospace" fill="#333">B reads n = 41</text>

  <rect x="26" y="106" width="234" height="42" rx="8" fill="#fff" stroke="#c0392b" stroke-width="2"/>
  <text x="143" y="132" text-anchor="middle" font-size="17" font-family="Menlo,monospace" fill="#a52a1d">A $set { n: 42 }</text>
  <rect x="290" y="106" width="234" height="42" rx="8" fill="#fff" stroke="#c0392b" stroke-width="2"/>
  <text x="407" y="132" text-anchor="middle" font-size="17" font-family="Menlo,monospace" fill="#a52a1d">B $set { n: 42 }</text>

  <rect x="44" y="166" width="462" height="64" rx="10" fill="#c0392b"/>
  <text x="275" y="194" text-anchor="middle" font-size="19" font-weight="800" fill="#fff">LOST UPDATE: 41 + 1 + 1 = 42!</text>
  <text x="275" y="218" text-anchor="middle" font-size="16" fill="#fde2e0">847 increments vanished across 4 processes</text>

  <!-- Right panel: Atomic $inc -->
  <rect x="566" y="4" width="538" height="240" rx="14" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="835" y="34" text-anchor="middle" font-size="20" font-weight="800" fill="#1f6b40">Atomic $inc → luotXemInc: 2,000 / 2,000</text>
  <rect x="588" y="48" width="494" height="42" rx="8" fill="#fff" stroke="#2f7d4f" stroke-width="2"/>
  <text x="835" y="74" text-anchor="middle" font-size="17" font-family="Menlo,monospace" fill="#1f6b40">A sends $inc { n: 1 }   →  server: 41 → 42</text>

  <rect x="588" y="106" width="494" height="42" rx="8" fill="#fff" stroke="#2f7d4f" stroke-width="2"/>
  <text x="835" y="132" text-anchor="middle" font-size="17" font-family="Menlo,monospace" fill="#1f6b40">B sends $inc { n: 1 }   →  server: 42 → 43</text>

  <rect x="604" y="166" width="462" height="64" rx="10" fill="#2f7d4f"/>
  <text x="835" y="194" text-anchor="middle" font-size="19" font-weight="800" fill="#fff">EXACT: 41 + 1 + 1 = 43</text>
  <text x="835" y="218" text-anchor="middle" font-size="16" fill="#dff2e6">No read needed — serialized atomically on the doc</text>
</svg>`;

export const slides = lamDeck({ chuong: 'Chapter 2 — CRUD and advanced queries', bai: '2.4' }, [
  /* 1. Cover */
  {
    cover: true,
    t: 'Updating: operators, upsert,<br>arrayFilters &amp; pipeline updates',
    sub: 'Describe the change, let MongoDB apply it atomically —<br>and watch four processes expose the lost-update bug.',
  },

  /* 2. Learning goals (icards) */
  {
    t: 'What you will get from this lesson',
    body: `${icards([
      [iconSvg('<circle cx="12" cy="12" r="9"/><path d="M9 12l2 2 4-4"/>', '#336791'), 'Update results', 'Read <b>matchedCount</b> vs <b>modifiedCount</b> — and know when to return 404 vs 200.'],
      [iconSvg('<path d="M12 5v14M5 12h14"/>', '#e08a1e'), 'Field operators', 'Combine <b>$set</b>, <b>$inc</b>, <b>$currentDate</b>, <b>$unset</b> in one atomic step — and avoid <b>replaceOne</b> wipes.'],
      [iconSvg('<rect x="3" y="5" width="18" height="4" rx="1"/><rect x="3" y="11" width="18" height="4" rx="1"/><rect x="3" y="17" width="12" height="4" rx="1"/>', '#2f7d4f'), 'Array operators', 'Sets with <b>$addToSet</b>, sequences with <b>$push</b>, cleanup with <b>$pull</b>, bounded lists with <b>$slice</b>.'],
      [iconSvg('<circle cx="11" cy="11" r="7"/><path d="M21 21l-4.3-4.3"/>', '#336791'), 'Positional updates', 'Target elements inside arrays using <b>$</b>, <b>$[]</b>, and <b>$[x]</b> + <b>arrayFilters</b>.'],
      [iconSvg('<path d="M4 12h16M14 6l6 6-6 6"/>', '#b85a2b'), 'Upsert &amp; pipelines', 'Atomic insert-or-update with <b>$setOnInsert</b>, and compute fields from the same doc (4.2+).'],
      [iconSvg('<path d="M12 3l8 4v5c0 5-3.5 8-8 9-4.5-1-8-4-8-9V7l8-4z"/>', '#c0392b'), 'Concurrency safety', 'See <b>lost updates</b> live with 4 processes, dodge ORM <b>save()</b> traps, and ship safe <b>PATCH</b>.'],
    ], 3, { fs: 18 })}
    ${box('Real MongoDB 8.0 lab', 'Every command and output in this lesson ran on a real <b>MongoDB 8.0</b> server using <code class="i">ch2.sp</code> (a copy of CT Shop), <code class="i">ch2.don</code>, and <code class="i">ch2.dem</code>.', 'lam')}`,
  },

  /* 3. Everyday picture: shared notebook (SVG #1) */
  {
    t: 'Everyday example first: the shared notebook',
    body: `${svgNotebook()}
    ${two(
      box('Why beginner code fails in production', '“Load doc → edit in app → save back” works on your laptop, then <b>loses data</b> the moment two users touch the same document.', 'do2'),
      box('MongoDB’s answer: update operators', 'Send <b>the change</b> (<code class="i">$inc</code>, <code class="i">$set</code>, <code class="i">$push</code>), not the whole document. The server applies it to the latest version atomically.', 'xanh'),
    )}`,
  },

  /* 4. Reading the update result */
  {
    t: 'Reading the update result: matched vs modified',
    body: `${two(
      mongosh(`// 1) First time — price changes
db.sp.updateOne({ _id: 'SP017' },
  { $set: { price: Decimal128('199000') } })

// 2) Same value again — unchanged
db.sp.updateOne({ _id: 'SP017' },
  { $set: { price: Decimal128('199000') } })

// 3) Unknown _id
db.sp.updateOne({ _id: 'SP999' },
  { $set: { price: Decimal128('1') } })`, { sm: true }),
      term(`// 1) First time
{ acknowledged: true, insertedId: null,
  matchedCount: 1, modifiedCount: 1, upsertedCount: 0 }

// 2) Same value again (no rewrite on disk)
{ acknowledged: true, insertedId: null,
  matchedCount: 1, modifiedCount: 0, upsertedCount: 0 }

// 3) Unknown _id
{ acknowledged: true, insertedId: null,
  matchedCount: 0, modifiedCount: 0, upsertedCount: 0 }`, { sm: true, hl: [3, 7, 11] }),
    )}
    ${bang(['Result', 'Meaning', 'In your REST API'], [
      ['matched: 1<br>modified: 1', 'Found by filter and actually changed', '<span class="xanh">200 OK</span> — update applied'],
      ['matched: 1<br>modified: 0', 'Found, already had that exact value — MongoDB skips rewrite', '<span class="xanh">200 OK</span> — valid idempotent update (NOT 404!)'],
      ['matched: 0<br>modified: 0', 'No document matched the filter', '<span class="do">404 Not Found</span> (or 409 if version check failed)'],
    ], { co: 18, crit: true })}`,
  },

  /* 5. The trap: replacing instead of updating */
  {
    t: 'The trap: replacing instead of updating',
    body: `${runMongo(`// Missing operator → mongosh & modern drivers refuse
db.sp.updateOne({ _id: 'SP017' }, { price: Decimal128('149000') })
// replaceOne replaces the ENTIRE document on purpose
db.sp.replaceOne({ _id: 'SP017' }, { price: Decimal128('149000') })
db.sp.findOne({ _id: 'SP017' })`, `MongoInvalidArgumentError: Update document requires atomic operators

{ acknowledged: true, insertedId: null,
  matchedCount: 1, modifiedCount: 1, upsertedCount: 0 }

{ _id: 'SP017', price: Decimal128('149000') }`, { sm: true, hl: [2, 4], hlOut: [1, 6] })}
    ${vsd(
      `<p style="font-size:19px;margin:0"><b>Wipes every other field!</b></p>
      <p style="font-size:18px;margin:6px 0 0">Name, category, stock and variants of SP017 are <b>gone</b>. Old drivers &amp; some ORMs treated operator-less updates as replacements — a 1-field PATCH calling ${c('replaceOne({ _id }, req.body)')} destroys the product.</p>`,
      `<p style="font-size:19px;margin:0"><b>Update only intended fields with ${c('$set')}</b></p>
      <p style="font-size:18px;margin:6px 0 0">Pass explicit fields to ${c('$set')} in PATCH endpoints. Use ${c('replaceOne')} <b>only</b> when you hold the complete new document (e.g., an import keyed by source id).</p>`,
    )}`,
  },

  /* 6. Field operators */
  {
    t: 'Field operators: atomic multi-field changes',
    body: `${two(
      mongosh(`db.sp.updateOne(
  { _id: 'SP018' },
  {
    $inc: { stock: -2, 'variants.0.stock': -2 },
    $currentDate: { updatedAt: true },
    $unset: { tags: '' }
  }
)
db.sp.findOne({ _id: 'SP018' }, { stock: 1,
  'variants.size': 1, 'variants.stock': 1,
  updatedAt: 1 })`, { sm: true, hl: [4, 5, 6] }),
      term(`{
  _id: 'SP018',
  stock: 112,
  variants: [
    { size: 'S', stock: 0 },
    { size: 'M', stock: 10 },
    { size: 'L', stock: 20 },
    { size: 'XL', stock: 13 }
  ],
  updatedAt: ISODate('2026-11-23T21:44:14.976Z')
}`, { sm: true, hl: [3, 5, 10] }),
    )}
    ${bang(['Operator', 'What it does', 'Key detail'], [
      [`${c('$inc')} / ${c('$mul')}`, 'Add (negative = subtract) or multiply', `Works on nested paths like ${c("'variants.0.stock'")}`],
      [c('$currentDate'), 'Sets field to the <b>server’s</b> clock', `Beats ${c('new Date()')} across 20 app servers with clock skew`],
      [`${c('$set')} / ${c('$unset')}`, 'Set values / remove fields completely', '<b>Rule:</b> never two operators on the same path (conflict error)'],
      [`${c('$min')} / ${c('$max')} / ${c('$rename')}`, 'Change only if smaller/larger; rename key', 'Great for “lowest price ever seen” or highest score'],
    ], { co: 17, crit: true })}`,
  },

  /* 7. Array operators: $addToSet, $push, $pull */
  {
    t: 'Array operators: $addToSet, $push and $pull',
    body: `${two(
      mongosh(`// $addToSet twice → added once; then $push
db.sp.updateOne({ _id: 'SP009' },
  { $addToSet: { tags: 'mongodb' } })
db.sp.updateOne({ _id: 'SP009' },
  { $addToSet: { tags: 'mongodb' } })
db.sp.updateOne({ _id: 'SP009' },
  { $push: { tags: 'mongodb' } })

// $pull removes EVERY matching copy
db.sp.updateOne({ _id: 'SP009' },
  { $pull: { tags: 'mongodb' } })`, { sm: true, hl: [3, 7, 11] }),
      term(`// After 2× $addToSet + 1× $push:
{ _id: 'SP009',
  tags: [ 'career', 'advanced',
          'mongodb', 'mongodb' ] }

// After $pull: { tags: 'mongodb' }:
{ _id: 'SP009',
  tags: [ 'career', 'advanced' ] }`, { sm: true, hl: [4, 8] }),
    )}
    ${icards([
      [iconSvg('<circle cx="12" cy="12" r="9"/><path d="M9 12l2 2 4-4"/>', '#2f7d4f'), '$addToSet — sets', 'Adds only if absent (no duplicates). Use for <b>tags</b>, <b>roles</b>, or user IDs who liked a post.'],
      [iconSvg('<path d="M5 12h14M13 6l6 6-6 6"/>', '#336791'), '$push — sequences', 'Always appends, duplicates allowed. Use for ordered <b>events</b>, logs, or <b>messages</b>.'],
      [iconSvg('<path d="M3 6h18M8 6V4h8v2M6 6l1 14h10l1-14"/>', '#c0392b'), '$pull — remove all', `Deletes every match. Accepts conditions too: ${c('{ $pull: { variants: { stock: 0 } } }')}.`],
    ], 3, { fs: 18 })}`,
  },

  /* 8. Bounded arrays: $push + $each + $sort + $slice (SVG #2) */
  {
    t: 'Bounded arrays: keep only the latest N',
    body: `${two(
      mongosh(`for (const [sao, ngay] of
  [[5,1],[3,2],[4,3],[5,4],[2,5],[4,6]])
  db.sp.updateOne({ _id: 'SP009' }, {
    $push: { danhGia: {
      $each: [{ sao,
        luc: new Date(Date.UTC(2026,10,ngay)) }],
      $sort: { luc: -1 },
      $slice: 3
    }}
  })`, { sm: true, hl: [5, 7, 8] }),
      term(`// db.sp.findOne({ _id: 'SP009' }, { danhGia: 1 })
{ _id: 'SP009', danhGia: [
  { sao: 4, luc: ISODate('2026-11-06T00:00:00.000Z') },
  { sao: 2, luc: ISODate('2026-11-05T00:00:00.000Z') },
  { sao: 5, luc: ISODate('2026-11-04T00:00:00.000Z') }
] }`, { sm: true, hl: [3, 4, 5] }),
    )}
    ${svgSlice()}
    <p style="font-size:19px;margin:0">Standard pattern to embed <b>“the latest N”</b> (recent comments, last 5 logins) without hitting the <b>16 MB</b> limit (Lesson 1.1); store full history in its own collection (<b>subset pattern</b>, Lesson 3.3).</p>`,
  },

  /* 9. Updating elements inside arrays: $ and $[] */
  {
    t: 'Updating array elements: $ and $[]',
    body: `${two(
      cot(
        box('Positional $ — first matched element', `Filter <b>must</b> mention the array, or ${c('$')} has nothing to point at. Size L stock: 4 → <b>14</b>.`, 'lam'),
        mongosh(`db.sp.updateOne(
  { _id: 'SP020', 'variants.size': 'L' },
  { $inc: { 'variants.$.stock': 10 } }
)
db.sp.findOne({ _id: 'SP020' },
  { variants: 1 })`, { sm: true, hl: [2, 3] }),
        term(`{ _id: 'SP020', variants: [
  { size: 'S',  color: 'trắng', stock: 28 },
  { size: 'M',  color: 'đen',   stock: 22 },
  { size: 'L',  color: 'đen',   stock: 14 },
  { size: 'XL', color: 'đen',   stock: 1 }
] }`, { sm: true, hl: [4] }),
      ),
      cot(
        box('All-positional $[] — every element', `Updates <b>every</b> element in the array at once — all four variants get ${c('dangBan: true')}.`, ''),
        mongosh(`db.sp.updateOne(
  { _id: 'SP020' },
  { $set: { 'variants.$[].dangBan': true } }
)
db.sp.findOne({ _id: 'SP020' },
  { 'variants.size': 1, 'variants.dangBan': 1 })`, { sm: true, hl: [3] }),
        term(`{ _id: 'SP020', variants: [
  { size: 'S',  dangBan: true },
  { size: 'M',  dangBan: true },
  { size: 'L',  dangBan: true },
  { size: 'XL', dangBan: true }
] }`, { sm: true, hl: [2, 3, 4, 5] }),
      ),
    )}`,
  },

  /* 10. Filtered positional $[x] + arrayFilters (SVG #3) */
  {
    t: 'Filtered positional $[x] with arrayFilters',
    body: `${two(
      mongosh(`db.sp.updateMany(
  { category: 'shirt' },
  { $set: { 'variants.$[v].sapHet': true } },
  { arrayFilters: [{ 'v.stock': { $lt: 5 } }] }
)
// Check flagged variants across all shirts
db.sp.find({ category: 'shirt' },
  { variants: { $elemMatch: { sapHet: true } } }
).toArray()`, { sm: true, hl: [3, 4] }),
      term(`[
  { _id: 'SP018', variants: [
    { size: 'S', color: 'xanh', stock: 0,
      sapHet: true } ] },
  { _id: 'SP019' },
  { _id: 'SP020', variants: [
    { size: 'XL', color: 'đen', stock: 1,
      dangBan: true, sapHet: true } ] }
]`, { sm: true, hl: [4, 8] }),
    )}
    ${svgPositional()}`,
  },

  /* 11. Upsert: update, or insert if missing (SVG #4) */
  {
    t: 'Upsert: update, or insert if missing',
    body: `${svgUpsert()}
    ${two(
      mongosh(`// 1st call (missing) → inserts with createdAt
// 2nd call (stock 45, createdAt 2099) → only $set!
db.sp.updateOne({ _id: 'SP100' }, {
  $set: { name: 'Áo mưa CT', stock: 50 }, // then 45
  $setOnInsert: {
    category: 'accessory',
    createdAt: new Date('2026-11-24T00:00:00Z')
  }
}, { upsert: true })`, { sm: true, hl: [5, 7, 9] }),
      term(`// 1st call result:
{ acknowledged: true, insertedId: 'SP100',
  matchedCount: 0, modifiedCount: 0, upsertedCount: 1 }
// db.sp.findOne({ _id: 'SP100' }) after 2nd call:
{ _id: 'SP100', category: 'accessory',
  createdAt: ISODate('2026-11-24T00:00:00.000Z'),
  name: 'Áo mưa CT', stock: 45 }`, { sm: true, hl: [3, 6] }),
    )}
    ${box('Concurrency rule for upsert', `Upsert on a non-unique filter can race and <b>double-insert</b>. Always upsert on ${c('_id')} or a field with a <b>unique index</b> — the loser gets ${c('E11000')} and simply retries.`, 'do2')}`,
  },

  /* 12. Pipeline updates (SVG #5) */
  {
    t: 'Pipeline updates: compute from the document',
    body: `${two(
      mongosh(`// Array 2nd arg = aggregation pipeline (4.2+)
db.don.updateOne({ _id: 1 }, [
  { $set: { items: { $map: { input: '$items', as: 'm',
    in: { $cond: [{ $eq: ['$$m.sp', 'SP017'] },
      { $mergeObjects: ['$$m', { sl: 3 }] }, '$$m'] }
  }}}},
  { $set: { total: { $reduce: {
    input: '$items', initialValue: Decimal128('0'),
    in: { $add: ['$$value',
      { $multiply: ['$$this.gia', '$$this.sl'] }] }
  }}}}
])`, { sm: true, hl: [2, 3, 7] }),
      term(`// db.don.findOne()
{
  _id: 1,
  items: [
    { sp: 'SP017', gia: Decimal128('199000'), sl: 3 },
    { sp: 'SP009', gia: Decimal128('278400'), sl: 1 }
  ],
  total: Decimal128('875400')
}`, { sm: true, hl: [5, 8] }),
    )}
    ${svgPipeline()}
    <p style="font-size:18px;margin:0">Classic ${c('$set')} cannot read another field of the document. A pipeline lets the server compute ${c('total')} from the updated ${c('$items')} atomically (expressions ${c('$map')}, ${c('$reduce')}, ${c('$cond')} are taught in Ch 5).</p>`,
  },

  /* 13. Why it matters: 4 processes, 1 counter (SVG #6) */
  {
    t: 'Why it matters: four processes, one counter',
    body: `${term(`$ for p in 1 2 3 4; do docker exec mgo-lab mongosh --quiet ch2 \\
    --file /demo/doc-sua-ghi.js & done; wait; \\
  docker exec mgo-lab mongosh --quiet ch2 --eval 'db.dem.find().toArray()'
[ { _id: 'luotXem', n: 1153 }, { _id: 'luotXemInc', n: 2000 } ]`, { sm: true, hl: [4], title: 'terminal · 4 parallel processes × 500 increments = 2,000' })}
    ${svgRace()}
    ${box('Why this bug slips into production', 'Every view counter, like count, wallet balance or stock level written with read-then-<code class="i">$set</code> has it — it <b>passes every single-user test</b> and only loses data under real traffic.', 'lam')}`,
  },

  /* 14. Three safe tools + ORM save() trap (layers SVG #7) */
  {
    t: 'Three safe tools — and the ORM save() trap',
    body: `${layers([
      { t: '1. Update operator', s: '$inc, $push, pipeline', mau: '#2f7d4f', ben: 'No read needed — fastest, single-doc atomic' },
      { t: '2. Conditional update', s: '{ _id, version: 7 }', mau: '#336791', ben: 'matchedCount 0 ⇒ reload & retry (Lesson 2.5)' },
      { t: '3. Transaction', s: 'multi-document ACID', mau: '#e08a1e', ben: 'Several docs must change together (Ch 6)' },
    ], { bh: 64, gap: 24, fs: 21, mui: ['when state check needed', 'when multi-doc needed'] })}
    ${box('Trap — doc.save() in an ORM is still read-modify-write', `<ul style="margin:4px 0 0;font-size:20px;gap:5px">
      <li><b>Mongoose:</b> ${c('findById')} → ${c('doc.views = doc.views + 1')} → ${c('await doc.save()')} sends ${c('$set')} of a <b>stale read</b> — loses updates just like the demo!</li>
      <li><b>Spring Data:</b> ${c('repository.save(entity)')} <b>replaces the entire document</b> unless you configure ${c('@Version')}.</li>
      <li><b>Fix:</b> for counters and balances, write the operator yourself: ${c('updateOne(..., { $inc })')} (shown in Ch 8).</li>
    </ul>`, 'do2')}`,
  },

  /* 15. At work: PATCH /products/:id (security & hacker lens) */
  {
    t: 'At work: building a safe PATCH /products/:id',
    body: `${vsd(
      `${mongosh(`// NEVER spread req.body into $set!
db.sp.updateOne({ _id }, { $set: req.body })`, { sm: true })}
      <p style="font-size:18px;margin:8px 0 0">An attacker sends ${c('{ role: "admin", price: "free" }')} or injects ${c('$')} operators — and a stale edit tab silently overwrites a teammate’s save.</p>`,
      `${mongosh(`const patch = pick(req.body, ['name','price','stock'])
db.sp.updateOne({ _id, version }, {
  $set: patch, $inc: { version: 1 },
  $currentDate: { updatedAt: true }
})`, { sm: true })}
      <p style="font-size:18px;margin:8px 0 0">Only valid whitelisted fields change, timestamp comes from MongoDB, and stale edits get caught.</p>`,
      '✗ Vulnerable PATCH (attacker wins)',
      '✓ Review-ready PATCH',
    )}
    ${steps([
      `<b>Whitelist &amp; validate types</b> (${c('name')}, ${c('price')}, ${c('stock')}) — never pass raw ${c('req.body')} to ${c('$set')}.`,
      `<b>Build operators:</b> ${c('{ $set: patch, $currentDate: { updatedAt: true } }')}.`,
      `<b>Check ${c('matchedCount === 0')}:</b> return <b>404</b> — never confuse ${c('modifiedCount === 0')} with 404.`,
      `<b>Optimistic lock on edit forms:</b> include the loaded ${c('version')} in the filter ⇒ return <b>409 Conflict</b> if someone saved first.`,
    ])}`,
  },

  /* 16. Practice exercises + suggested solutions */
  {
    t: 'Practice: operators, pipelines & optimistic locking',
    body: `<ol style="font-size:19px;gap:4px">
      <li>Mark every shirt variant with ${c('stock: 0')} as ${c('hetHang: true')} and others as ${c('hetHang: false')} (2 commands).</li>
      <li>Add ${c('tongTonBienThe')} = sum of all variant stocks to every shirt — in <b>one</b> command.</li>
      <li>Add ${c('version: 1')} to ${c('SP009')}; update price only if ${c('version === 1')} and increment it; run twice.</li>
    </ol>
    ${mongosh(`// 1) arrayFilters (repeat with 'b.stock': { $gt: 0 } → false)
db.sp.updateMany({ category: 'shirt' },
  { $set: { 'variants.$[a].hetHang': true } },
  { arrayFilters: [{ 'a.stock': 0 }] })
// 2) Pipeline update — '$variants.stock' is the array of variant stocks
db.sp.updateMany({ category: 'shirt' },
  [{ $set: { tongTonBienThe: { $sum: '$variants.stock' } } }])
// 3) Optimistic lock: 1st run matched:1; 2nd run matched:0 → return 409
db.sp.updateOne({ _id: 'SP009', version: 1 },
  { $set: { price: Decimal128('259000') }, $inc: { version: 1 } })`, { sm: true, hl: [4, 7, 10] })}
    ${box('Bonus #4 — fix _demo/doc-sua-ghi.js without $inc', `Compare-and-set: filter ${c("{ _id: 'luotXem', n: cu }")} with ${c('{ $set: { n: cu + 1 } }')} and retry until ${c('modifiedCount === 1')} → reaches exact <b>2,000</b> (correct, though slower under contention than ${c('$inc')}).`, 'xanh')}`,
  },

  /* 17. Interview rapid-fire */
  {
    t: 'What an interviewer will ask',
    body: `${bang(['Interview question', 'Sharp, production-ready answer'], [
      [`${c('matchedCount')} vs ${c('modifiedCount')}?`, 'Found by the filter vs actually changed; same value ⇒ matched 1, modified 0.'],
      ['Safely increment a counter across servers?', `${c('$inc')} — atomic on the server; never read-then-${c('$set')}.`],
      [`${c('$push')} vs ${c('$addToSet')}?`, `Sequence (allows duplicates) vs set (unique). Pair ${c('$push')} with ${c('$slice')} to bound array size.`],
      ['Update elements inside an array?', `${c('$')} (first matched), ${c('$[]')} (all elements), ${c('$[x]')} + ${c('arrayFilters')} (all matching elements).`],
      [`What is ${c('$setOnInsert')} for?`, `Fields written <b>only</b> when an upsert inserts — defaults like ${c('createdAt')}.`],
      ['Set a field from another field?', 'A <b>pipeline update</b> — pass an aggregation pipeline array as the 2nd arg (since MongoDB 4.2).'],
    ], { co: 18, crit: true })}
    ${box('One rule behind all six', 'Describe <b>the change</b> in operators or a pipeline so the server applies it atomically to the current document.', 'lam')}`,
  },

  /* 18. Check yourself */
  {
    t: 'Check yourself',
    to: true,
    giua: true,
    body: `<ol>
      <li>${c('updateOne')} returns ${c('matchedCount: 1, modifiedCount: 0')}. Should your API return 404? Why?</li>
      <li>Why does ${c('doc.views = doc.views + 1; await doc.save()')} in Mongoose still lose updates under concurrency?</li>
      <li>Why should an ${c('upsert: true')} filter target ${c('_id')} or a field with a unique index?</li>
    </ol>
    ${box('Answers', `1) <b>No</b> — the document exists and already had that value (a valid idempotent update; only ${c('matchedCount === 0')} is 404). 2) ${c('save()')} sends ${c('$set')} with the stale value computed in the app, so overlapping requests overwrite each other — use ${c('$inc')}. 3) Without a unique index, two concurrent upserts can race and <b>both insert</b>; with a unique index, the loser gets ${c('E11000')} and retries.`, 'xanh')}`,
  },

  /* 19. Summary */
  {
    t: 'Summary',
    giua: true,
    body: `<ul>
      <li>Describe the change and let MongoDB apply it: <b>update operators</b> are atomic on a single document</li>
      <li>${c('matchedCount: 0')} = not found (404); ${c('modifiedCount: 0')} can simply mean “already up to date” — still 200 OK</li>
      <li>${c('replaceOne')} wipes omitted fields — PATCH with ${c('$set')} of whitelisted fields plus ${c('$currentDate')}</li>
      <li>Arrays: ${c('$addToSet')}, ${c('$pull')}, ${c('$push')} + ${c('$each/$sort/$slice')}; elements: ${c('$')}, ${c('$[]')}, ${c('$[x]')} + ${c('arrayFilters')}</li>
      <li>Read-modify-write loses updates under load — prefer <b>operators</b>, then <b>conditional updates</b>, then <b>transactions</b></li>
    </ul>
    ${box('Next & Practice', 'Practice (35 min): run the 4-process race in <code class="i">_demo/doc-sua-ghi.js</code> and finish the <code class="i">ch2.sp</code> tasks. Next: <b>Lesson 2.5</b> — conditional updates, optimistic locking &amp; deleting.', 'lam')}`,
  },
]);
