/**
 * mgo-04-4 — MongoDB · Chapter 4 · Lesson 4.4
 * "Multikey, text, wildcard, partial, sparse, TTL, unique, hidden"
 * Nguồn: ngu-canh/bai-web.html (output mongosh chạy thật trên MongoDB 8.0).
 */
import {
  lamDeck, mongosh, term, runMongo, bang, two, cot, box, cards, icards, iconSvg, flow, vsd, c,
} from './_mgo-chung.mjs';

export const deck = {
  key: 'mgo-04-4',
  code: 'MGO 4.4',
  title: 'Multikey, text, wildcard, partial, sparse, TTL, unique, hidden',
  sub: 'Special index types & options — and the surprise inside each one',
};

/* SVG 1 (Slide 3): One library, six specialized catalogues. */
const librarySvg = () => {
  const items = [
    ['Author cards', 'multikey', '#336791', '3 authors on 1 book → 3 cards', '1 index key per array element'],
    ['Keyword cards', 'text', '#2f7d4f', 'Look up words inside titles', 'OR, phrases, -exclude, textScore'],
    ['Rare-books drawer', 'partial', '#b85a2b', 'Only books matching a rule', 'Skips soft-deleted or inactive docs'],
    ['24h hold shelf', 'TTL', '#e08a1e', 'Auto-returned after deadline', 'Background sweep every ~60 s'],
    ['Member card #', 'unique', '#c0392b', 'No two members share a number', 'Missing field counts as null!'],
    ['Covered drawer', 'hidden', '#5a4fcf', 'Cloth on drawer for 1 week', 'Test a drop before deleting it'],
  ];
  let s = `<svg viewBox="0 0 1110 304" width="1110" height="304" font-family="Arial">`;
  items.forEach(([title, badge, m, l1, l2], i) => {
    const col = i % 3, row = Math.floor(i / 3);
    const x = col * 380, y = 4 + row * 156;
    s += `<rect x="${x}" y="${y}" width="350" height="140" rx="12" fill="${m}" fill-opacity=".07" stroke="${m}" stroke-width="2.5"/>`;
    s += `<rect x="${x}" y="${y}" width="10" height="140" rx="4" fill="${m}"/>`;
    s += `<rect x="${x + 232}" y="${y + 14}" width="104" height="30" rx="15" fill="${m}"/>`;
    s += `<text x="${x + 284}" y="${y + 34}" text-anchor="middle" font-size="16" font-weight="800" fill="#fff">${badge}</text>`;
    s += `<text x="${x + 24}" y="${y + 37}" font-size="20" font-weight="800" fill="#262626">${title}</text>`;
    s += `<text x="${x + 24}" y="${y + 80}" font-size="17" fill="#333">${l1}</text>`;
    s += `<text x="${x + 24}" y="${y + 110}" font-size="16" fill="#666">${l2}</text>`;
  });
  return s + '</svg>';
};

/* SVG 2 (Slide 4): Multikey — 1 order document fans out into 3 B-tree keys. */
const multikeySvg = () => `<svg viewBox="0 0 1110 176" width="1110" height="176" font-family="Arial">
  <defs><marker id="mkA" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#336791"/></marker></defs>
  <rect x="4" y="8" width="396" height="160" rx="12" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <text x="202" y="36" text-anchor="middle" font-size="19" font-weight="800" fill="#245077">1 Order document (db.don)</text>
  <g font-family="Menlo,Consolas,monospace" font-size="16" fill="#262626">
    <text x="22" y="68">{ _id: 1, items: [</text>
    <text x="38" y="94">{ sp: 'SP042' }, { sp: 'SP019' },</text>
    <text x="38" y="120">{ sp: 'SP108' }</text>
    <text x="22" y="146">] }</text>
  </g>
  <line x1="402" y1="88" x2="486" y2="54" stroke="#336791" stroke-width="2.8" marker-end="url(#mkA)"/>
  <line x1="402" y1="88" x2="486" y2="96" stroke="#336791" stroke-width="2.8" marker-end="url(#mkA)"/>
  <line x1="402" y1="88" x2="486" y2="138" stroke="#336791" stroke-width="2.8" marker-end="url(#mkA)"/>
  <rect x="494" y="8" width="318" height="160" rx="12" fill="#fff7ef" stroke="#e08a1e" stroke-width="2.5"/>
  <text x="653" y="34" text-anchor="middle" font-size="18" font-weight="800" fill="#b85a2b">3 B-tree keys (items.sp_1)</text>
  <rect x="514" y="44" width="278" height="32" rx="7" fill="#fff" stroke="#e08a1e" stroke-width="1.8"/>
  <text x="653" y="66" text-anchor="middle" font-family="Menlo,Consolas,monospace" font-size="16" fill="#333">'SP019' → doc 1</text>
  <rect x="514" y="84" width="278" height="32" rx="7" fill="#fff3c4" stroke="#b85a2b" stroke-width="2.2"/>
  <text x="653" y="106" text-anchor="middle" font-family="Menlo,Consolas,monospace" font-size="16" font-weight="700" fill="#262626">'SP042' → doc 1</text>
  <rect x="514" y="124" width="278" height="32" rx="7" fill="#fff" stroke="#e08a1e" stroke-width="1.8"/>
  <text x="653" y="146" text-anchor="middle" font-family="Menlo,Consolas,monospace" font-size="16" fill="#333">'SP108' → doc 1</text>
  <rect x="836" y="8" width="270" height="160" rx="12" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="971" y="38" text-anchor="middle" font-size="18" font-weight="800" fill="#1f6b40">1M orders measured</text>
  <text x="971" y="72" text-anchor="middle" font-size="19" font-weight="800" fill="#262626">2,000,224 keys</text>
  <text x="971" y="102" text-anchor="middle" font-size="17" font-weight="700" fill="#1f6b40">12.6 MB vs 28.9 MB _id_</text>
  <text x="971" y="132" text-anchor="middle" font-size="16" fill="#555">500 codes repeat a lot</text>
  <text x="971" y="154" text-anchor="middle" font-size="16" fill="#555">(prefix compression, 4.1)</text>
</svg>`;

/* SVG 3 (Slide 5): Parallel arrays Cartesian product refused. */
const parallelSvg = () => `<svg viewBox="0 0 1110 156" width="1110" height="156" font-family="Arial">
  <defs><marker id="paA" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#c0392b"/></marker></defs>
  <rect x="4" y="8" width="328" height="140" rx="12" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <text x="168" y="38" text-anchor="middle" font-size="18" font-weight="800" fill="#245077">Document in db.sach</text>
  <text x="24" y="78" font-family="Menlo,Consolas,monospace" font-size="16" fill="#262626">tacGia: ['A', 'B']</text>
  <text x="24" y="110" font-family="Menlo,Consolas,monospace" font-size="16" fill="#262626">the:    ['db', 'backend']</text>
  <line x1="336" y1="78" x2="416" y2="78" stroke="#c0392b" stroke-width="3" marker-end="url(#paA)"/>
  <text x="374" y="64" text-anchor="middle" font-size="17" font-weight="800" fill="#c0392b">2 × 2</text>
  <rect x="424" y="8" width="336" height="140" rx="12" fill="#fdf0ee" stroke="#c0392b" stroke-width="2.5" stroke-dasharray="7 5"/>
  <text x="592" y="36" text-anchor="middle" font-size="18" font-weight="800" fill="#a52a1d">Cartesian key explosion</text>
  <g font-family="Menlo,Consolas,monospace" font-size="16" fill="#333">
    <text x="444" y="70">('A','db')</text>
    <text x="580" y="70">('A','backend')</text>
    <text x="444" y="98">('B','db')</text>
    <text x="580" y="98">('B','backend')</text>
  </g>
  <text x="592" y="132" text-anchor="middle" font-size="16" font-weight="700" fill="#a52a1d">authors × tags grows fast!</text>
  <line x1="764" y1="78" x2="812" y2="78" stroke="#c0392b" stroke-width="3" marker-end="url(#paA)"/>
  <rect x="820" y="8" width="286" height="140" rx="12" fill="#c0392b" fill-opacity=".12" stroke="#c0392b" stroke-width="3"/>
  <text x="963" y="46" text-anchor="middle" font-size="22" font-weight="800" fill="#a52a1d">✗ REFUSED</text>
  <text x="963" y="84" text-anchor="middle" font-family="Menlo,Consolas,monospace" font-size="16" font-weight="700" fill="#a52a1d">CannotIndexParallelArrays</text>
  <text x="963" y="122" text-anchor="middle" font-size="17" fill="#333">Max 1 array field per doc</text>
</svg>`;

/* SVG 4 (Slide 8): Wildcard document tree specs.$** vs author. */
const wildcardSvg = () => `<svg viewBox="0 0 430 296" width="430" height="296" font-family="Arial">
  <rect x="6" y="6" width="418" height="44" rx="10" fill="#336791"/>
  <text x="215" y="34" text-anchor="middle" font-size="19" font-weight="800" fill="#fff">ctshop.products document</text>
  <rect x="6" y="64" width="418" height="144" rx="12" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5" stroke-dasharray="7 5"/>
  <text x="22" y="92" font-size="18" font-weight="800" fill="#1f6b40">specs.$**   →   IXSCAN ✓</text>
  <rect x="22" y="106" width="184" height="38" rx="8" fill="#fff" stroke="#2f7d4f" stroke-width="2"/>
  <text x="114" y="131" text-anchor="middle" font-family="Menlo,Consolas,monospace" font-size="16" fill="#262626">specs.ramGB: 32</text>
  <rect x="222" y="106" width="186" height="38" rx="8" fill="#fff" stroke="#2f7d4f" stroke-width="2"/>
  <text x="315" y="131" text-anchor="middle" font-family="Menlo,Consolas,monospace" font-size="16" fill="#262626">specs.cpu: 'i7'</text>
  <rect x="22" y="156" width="386" height="38" rx="8" fill="#fff3c4" stroke="#e08a1e" stroke-width="1.8"/>
  <text x="215" y="181" text-anchor="middle" font-size="16" font-weight="700" fill="#7a3d12">any new specs.* sub-field indexed</text>
  <rect x="6" y="222" width="418" height="68" rx="12" fill="#fdf0ee" stroke="#c0392b" stroke-width="2.5"/>
  <text x="215" y="250" text-anchor="middle" font-family="Menlo,Consolas,monospace" font-size="16" fill="#262626">author: 'Martin Fowler'</text>
  <text x="215" y="276" text-anchor="middle" font-size="17" font-weight="800" fill="#a52a1d">outside specs  →  COLLSCAN ✗</text>
</svg>`;

/* SVG 5 (Slide 10): Partial unique index filter gate. */
const partialSvg = () => `<svg viewBox="0 0 1110 176" width="1110" height="176" font-family="Arial">
  <defs>
    <marker id="pgOk" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#2f7d4f"/></marker>
    <marker id="pgNo" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#c0392b"/></marker>
    <marker id="pgSk" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#888"/></marker>
  </defs>
  <rect x="4" y="8" width="430" height="44" rx="8" fill="#f2f2f2" stroke="#999" stroke-width="2"/>
  <text x="18" y="36" font-family="Menlo,Consolas,monospace" font-size="16" fill="#666">{ _id:1, email:'a@x.vn', daXoa:true }</text>
  <rect x="4" y="66" width="430" height="44" rx="8" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.2"/>
  <text x="18" y="94" font-family="Menlo,Consolas,monospace" font-size="16" fill="#262626">{ _id:2, email:'a@x.vn', daXoa:false }</text>
  <rect x="4" y="124" width="430" height="44" rx="8" fill="#fdf0ee" stroke="#c0392b" stroke-width="2.2"/>
  <text x="18" y="152" font-family="Menlo,Consolas,monospace" font-size="16" fill="#262626">{ _id:3, email:'a@x.vn', daXoa:false }</text>
  <line x1="436" y1="30" x2="492" y2="30" stroke="#888" stroke-width="2.5" stroke-dasharray="5 4" marker-end="url(#pgSk)"/>
  <line x1="436" y1="88" x2="492" y2="88" stroke="#2f7d4f" stroke-width="2.8" marker-end="url(#pgOk)"/>
  <line x1="436" y1="146" x2="492" y2="146" stroke="#c0392b" stroke-width="2.8" marker-end="url(#pgNo)"/>
  <rect x="500" y="8" width="234" height="160" rx="12" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <text x="617" y="42" text-anchor="middle" font-size="16" font-weight="800" fill="#245077">partialFilterExpression</text>
  <text x="617" y="88" text-anchor="middle" font-family="Menlo,Consolas,monospace" font-size="18" font-weight="700" fill="#336791">{ daXoa: false }</text>
  <text x="617" y="132" text-anchor="middle" font-size="16" fill="#555">unique: true</text>
  <text x="617" y="154" text-anchor="middle" font-size="16" fill="#555">only active docs enter</text>
  <line x1="736" y1="30" x2="778" y2="30" stroke="#888" stroke-width="2.5" stroke-dasharray="5 4" marker-end="url(#pgSk)"/>
  <line x1="736" y1="88" x2="778" y2="88" stroke="#2f7d4f" stroke-width="2.8" marker-end="url(#pgOk)"/>
  <line x1="736" y1="146" x2="778" y2="146" stroke="#c0392b" stroke-width="2.8" marker-end="url(#pgNo)"/>
  <rect x="786" y="8" width="320" height="44" rx="8" fill="#f7f7f7" stroke="#999" stroke-width="2" stroke-dasharray="5 4"/>
  <text x="946" y="36" text-anchor="middle" font-size="16" fill="#666">Skipped (not in index)</text>
  <rect x="786" y="66" width="320" height="44" rx="8" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.2"/>
  <text x="946" y="94" text-anchor="middle" font-size="16" font-weight="700" fill="#1f6b40">✓ Indexed: 'a@x.vn' → _id: 2</text>
  <rect x="786" y="124" width="320" height="44" rx="8" fill="#fdf0ee" stroke="#c0392b" stroke-width="2.2"/>
  <text x="946" y="152" text-anchor="middle" font-size="16" font-weight="800" fill="#a52a1d">✗ E11000 duplicate key!</text>
</svg>`;

/* SVG 6 (Slide 13): TTL 60-second background thread timeline. */
const ttlSvg = () => `<svg viewBox="0 0 1110 166" width="1110" height="166" font-family="Arial">
  <defs><marker id="ttA" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#b85a2b"/></marker></defs>
  <rect x="4" y="8" width="376" height="150" rx="12" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <text x="192" y="35" text-anchor="middle" font-size="18" font-weight="800" fill="#245077">0 s — 3 docs in db.phien</text>
  <g font-family="Menlo,Consolas,monospace" font-size="16">
    <text x="20" y="70" fill="#a52a1d">cu:            Date (now - 1s)</text>
    <text x="20" y="102" fill="#1f6b40">moi:           Date (now + 1h)</text>
    <text x="20" y="134" fill="#b85a2b">khongPhaiNgay: 'ngày mai'</text>
  </g>
  <line x1="384" y1="83" x2="674" y2="83" stroke="#b85a2b" stroke-width="3.5" marker-end="url(#ttA)"/>
  <rect x="434" y="42" width="194" height="82" rx="12" fill="#fff7ef" stroke="#e08a1e" stroke-width="2.8"/>
  <text x="531" y="76" text-anchor="middle" font-size="19" font-weight="800" fill="#b85a2b">TTL thread</text>
  <text x="531" y="106" text-anchor="middle" font-size="17" font-weight="700" fill="#555">runs every ~60 s</text>
  <rect x="684" y="8" width="422" height="150" rx="12" fill="#fffaf5" stroke="#b85a2b" stroke-width="2.5"/>
  <text x="895" y="35" text-anchor="middle" font-size="18" font-weight="800" fill="#b85a2b">~60 s — after background sweep</text>
  <text x="702" y="70" font-size="17" fill="#999" text-decoration="line-through">cu — deleted (expired BSON Date)</text>
  <text x="702" y="102" font-size="17" font-weight="700" fill="#1f6b40">✓ moi — kept (expires in 1 hour)</text>
  <text x="702" y="134" font-size="17" font-weight="800" fill="#a52a1d">⚠ khongPhaiNgay — NEVER deleted!</text>
</svg>`;

/* Thin-stroke icons for icards. */
const icoLayers = iconSvg('<path d="M12 2L2 7l10 5 10-5-10-5zM2 17l10 5 10-5M2 12l10 5 10-5"/>', '#336791');
const icoSearch = iconSvg('<circle cx="11" cy="11" r="7"/><path d="M21 21l-4.35-4.35"/>', '#2f7d4f');
const icoFilter = iconSvg('<polygon points="22 3 2 3 10 12.46 10 19 14 21 14 12.46 22 3"/>', '#b85a2b');
const icoClock  = iconSvg('<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>', '#e08a1e');
const icoShield = iconSvg('<path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/>', '#336791');
const icoDoc    = iconSvg('<path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/><line x1="8" y1="13" x2="16" y2="13"/><line x1="8" y1="17" x2="13" y2="17"/>', '#2f7d4f');
const icoZap    = iconSvg('<polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"/>', '#c0392b');

export const slides = lamDeck({ chuong: 'Chapter 4 — Indexes and explain', bai: '4.4' }, [
  {
    cover: true,
    t: 'Multikey, text, wildcard,<br>partial, sparse, TTL,<br>unique &amp; hidden',
    sub: 'Real schemas need more than plain scalar B-trees —<br>and every special index has one rule that surprises people.',
  },

  {
    t: 'What you will get from this lesson',
    body: icards([
      [icoLayers, 'Arrays &amp; Free Text', '<b>Multikey</b> (1 key per array element, no parallel arrays) and <b>text</b> indexes (Vietnamese → <code class="i">\'none\'</code>, phrases, <code class="i">textScore</code>).'],
      [icoSearch, 'Dynamic Fields &amp; Collation', '<b>Wildcard</b> (<code class="i">specs.$**</code>) for attributes that vary per product, plus matching <b>collation</b> so queries avoid COLLSCAN.'],
      [icoFilter, 'Unique, Sparse &amp; Partial', 'Why missing fields collide as <code class="i">null</code>, and how <b>partial unique</b> solves optional fields and soft-deleted accounts.'],
      [icoClock, 'TTL &amp; Hidden Lifecycle', 'Auto-expiring sessions/OTPs with <b>TTL</b> (60 s sweep, Date only) and testing safe drops with <b>hidden</b> indexes.'],
    ], 2, { fs: 20 }) +
    box('Goal of this lesson', 'Every example ran on a real <b>MongoDB 8.0</b> server. By the end, for each special index you will know the problem it solves — and the exact surprise to avoid in production.', 'lam'),
  },

  {
    t: 'Everyday picture: six catalogues in one library',
    body: `${librarySvg()}
<p style="font-size:22px;margin:0">Plain B-trees handle scalar fields well, just like a title catalogue. Real apps need specialized catalogues — MongoDB provides an index option for each job.</p>
${two(
  box('Same B-tree core', 'Every option still builds a B-tree under the hood — it only changes <b>which keys enter</b>, how they are matched, or when docs expire.', 'xanh'),
  box('One surprise each', 'Each option has a strict rule that trips teams up the first time — we will run and expose every single one.', ''),
)}`,
  },

  {
    t: 'Multikey: indexing an array field',
    body: `${multikeySvg()}
${two(
  cot(runMongo(`db.don.createIndex({ 'items.sp': 1 });
const x = db.don.find({ 'items.sp': 'SP042' })
  .explain('executionStats');`, `{
  index: 'items.sp_1',
  isMultiKey: true,
  multiKeyPaths: { 'items.sp': [ 'items' ] },
  n: 3982, keys: 3982, docs: 3982
}`, { sm: true, hlOut: [3, 4] })),
  cot(
    term(`{
  soDon: 1000000,
  soMon: 2000224,
  MB_index_id: 28.9,
  MB_index_items_sp: 12.6
}`, { sm: true, title: 'db.don.stats({ scale: 1048576 })', hl: [3, 5] }),
    box('Never declared explicitly', 'An index flips to <b>multikey</b> automatically as soon as <b>one document</b> stores an array in that field.', 'xanh'),
  ),
  'r64',
)}`,
  },

  {
    t: 'Multikey limits: parallel arrays &amp; no covering',
    body: `${parallelSvg()}
${runMongo(`db.sach.insertOne({ _id: 1, tacGia: ['A', 'B'], the: ['db', 'backend'] });
db.sach.createIndex({ tacGia: 1, the: 1 });`, `CannotIndexParallelArrays: Index build failed: … Collection ch4x.sach …
:: caused by :: cannot index parallel arrays [the] [tacGia]`, { sm: true, hlOut: [1, 2] })}
${two(
  box('Limit 1 — At most one array per doc', 'A compound index cannot index two array fields in the same document: every pair (authors × tags) would explode the index.', 'do2'),
  box('Limit 2 — Cannot cover array queries', 'Each key stores only one element and cannot rebuild the full array — MongoDB still needs a <b>FETCH</b> (Lesson 4.5).', 'lam'),
)}`,
  },

  {
    t: "Text index: Vietnamese &amp; default_language: 'none'",
    body: `${runMongo(`db.sp.createIndex({ ten: 'text' }, { default_language: 'vietnamese' });`, `CannotCreateIndex: Error in specification { default_language: "vietnamese", … }
:: caused by :: default_language is not valid`, { sm: true, hlOut: [1, 2] })}
${runMongo(`db.sp.insertMany([
  { _id: 1, ten: 'Máy tính xách tay lập trình' }, { _id: 2, ten: 'Bàn phím cơ không dây' },
  { _id: 3, ten: 'Chuột máy tính' }, { _id: 4, ten: 'Sách lập trình MongoDB' }
]);
db.sp.createIndex({ ten: 'text' }, { default_language: 'none' });`, `ten_text`, { sm: true, hl: [5] })}
${two(
  box('Why it failed', 'Text indexes drop stop words and stem words only for languages MongoDB knows — Vietnamese is not in that list.', 'do2'),
  box("Use default_language: 'none'", 'Splits on spaces &amp; punctuation only; nothing removed or stemmed. Version 3 text indexes are still <b>diacritic-insensitive</b>!', 'xanh'),
)}`,
  },

  {
    t: 'Text search: OR, phrases, accents &amp; textScore',
    body: `${two(
      bang(['$search', 'Rule', 'IDs'], [
        [c("'máy tính'"), 'Words joined by <b>OR</b>', c('[ 3, 1 ]')],
        [c('\'"máy tính xách"\''), 'Quotes = <b>exact phrase</b>', c('[ 1 ]')],
        [c("'lap trinh'"), '<b>Diacritic-insensitive</b> (v3)', c('[ 4, 1 ]')],
        [c("'lập -sách'"), 'Minus <b>excludes</b> a word', c('[ 1 ]')],
      ], { crit: true, co: 18, cap: '4 searches on db.sp (real output)' }),
      cot(runMongo(`db.sp.find(
  { $text: { $search: 'máy tính lập trình' } },
  { ten: 1, diem: { $meta: 'textScore' } }
).sort({ diem: { $meta: 'textScore' } })`, `[
  { _id: 1, ten: 'Máy tính xách tay lập trình',
    diem: 2.3333333333333335 },
  { _id: 3, ten: 'Chuột máy tính',
    diem: 1.3333333333333333 },
  { _id: 4, ten: 'Sách lập trình MongoDB',
    diem: 1.25 }
]`, { sm: true, hlOut: [2, 3] })),
    )}
${box('One text index per collection — know its ceiling', 'A collection can have only <b>one</b> text index (it may span multiple fields). For real shop search — typos, autocomplete, Vietnamese analysers — use <b>Atlas Search</b> or <b>Elasticsearch / OpenSearch</b>.', '')}`,
  },

  {
    t: 'Wildcard: one index for varying product attributes',
    body: `${two(
      wildcardSvg(),
      cot(runMongo(`db.products.createIndex({ 'specs.$**': 1 });
// explain queries on ramGB, cpu, and author`, `[
  { q: '{"specs.ramGB":32}',
    stage: 'IXSCAN', index: 'specs.$**_1', n: 2 },
  { q: '{"specs.cpu":"i7"}',
    stage: 'IXSCAN', index: 'specs.$**_1', n: 2 },
  { q: '{"author":"Martin Fowler"}',
    stage: 'COLLSCAN', index: undefined, n: 1 }
]`, { sm: true, hlOut: [3, 5, 7] })),
      'r46',
    )}
${two(
  box('When it shines', 'Laptops have <code class="i">specs.ramGB</code>/<code class="i">cpu</code>; new product types add new fields. <code class="i">specs.$**</code> covers all sub-fields under <code class="i">specs</code>.', 'xanh'),
  box('Trade-offs', 'Every sub-field of every doc becomes a key, and wildcard cannot serve multi-field sorts. Prefer the <b>attribute pattern</b> (Lesson 3.3) when you control the schema.', 'do2'),
)}`,
  },

  {
    t: 'Unique index: two surprises',
    body: `${runMongo(`db.kh.insertMany([{ _id:1, email:'a@x.vn' }, { _id:2, email:'b@x.vn' }, { _id:3, email:'a@x.vn' }]);
db.kh.createIndex({ email: 1 }, { unique: true });`, `DuplicateKey: … E11000 duplicate key error collection: ch4x.kh
  index: email_1 dup key: { email: "a@x.vn" }`, { sm: true, hlOut: [1, 2] })}
${runMongo(`db.kh.deleteOne({ _id: 3 }); db.kh.createIndex({ email: 1 }, { unique: true });
db.kh.insertOne({ _id: 4, ten: 'chưa có email' });
db.kh.insertOne({ _id: 5, ten: 'cũng chưa có email' });`, `mã 11000: E11000 duplicate key error collection: ch4x.kh
  index: email_1 dup key: { email: null }`, { sm: true, hl: [3], hlOut: [2] })}
${two(
  box('Surprise 1 — Existing duplicates block build', 'Adding <code class="i">unique: true</code> fails if duplicates exist. Find and clean them first (<code class="i">$group</code>, Chapter 5).', 'do2'),
  box('Surprise 2 — Missing field = null', 'A document without <code class="i">email</code> is indexed as <code class="i">null</code> — so the <b>second</b> user without email hits E11000!', 'do2'),
)}`,
  },

  {
    t: 'Sparse &amp; partial: index only some documents',
    body: `${partialSvg()}
${two(
  cot(runMongo(`db.kh.createIndex({ email: 1 },
  { unique: true, partialFilterExpression: { daXoa: false } });
db.kh.insertMany([
  { _id: 1, email: 'a@x.vn', daXoa: true },
  { _id: 2, email: 'a@x.vn', daXoa: false }]);
db.kh.insertOne({ _id: 3, email: 'a@x.vn', daXoa: false });`, `mã 11000: E11000 duplicate key error collection: ch4x.kh
  index: email_1 dup key: { email: "a@x.vn" }`, { sm: true, hl: [2, 6], hlOut: [2] })),
  cot(
    box('Sparse vs Partial', '<b>Sparse</b> skips missing fields only. <b>Partial</b> indexes any filter expression — MongoDB docs recommend <b>partial</b> for new designs.', 'lam'),
    box('Soft delete solved', 'Deleted <code class="i">a@x.vn</code> is excluded, so an active user can re-register; a second active one is refused.', 'xanh'),
  ),
  'r64',
)}`,
  },

  {
    t: 'The partial index catch: queries must imply the filter',
    body: `${runMongo(`const f = (q) => { const x = db.kh.find(q).explain();
  return x.queryPlanner.winningPlan.inputStage?.indexName
      ?? x.queryPlanner.winningPlan.stage; };
({ coDieuKienPartial: f({ email: 'a@x.vn', daXoa: false }),
   thieuDieuKien:     f({ email: 'a@x.vn' }) })`, `{ coDieuKienPartial: 'email_1', thieuDieuKien: 'COLLSCAN' }`, { sm: true, hl: [4, 5], hlOut: [1] })}
${vsd(
  `${mongosh(`db.kh.find({ email: 'a@x.vn' })`, { sm: true })}
<p style="font-size:19px;margin:8px 0 0">Omits <code class="i">daXoa: false</code>. Deleted accounts are not in <code class="i">email_1</code>, so the planner cannot trust it → <b>COLLSCAN</b>.</p>`,
  `${mongosh(`db.kh.find({ email: 'a@x.vn', daXoa: false })`, { sm: true })}
<p style="font-size:19px;margin:8px 0 0">Implies the partial filter → <b>IXSCAN on email_1</b>. Wrap it in a repository helper like <code class="i">findActiveByEmail()</code>.</p>`,
  '✗ Filter omitted → COLLSCAN',
  '✓ Filter included → uses email_1',
)}`,
  },

  {
    t: 'Pitfall: “unique email” that blocks users forever',
    body: `${vsd(
      `${mongosh(`db.kh.createIndex({ email: 1 }, { unique: true });`, { sm: true })}
<ul style="font-size:20px;margin-top:10px">
<li><b>Soft delete trap:</b> user deletes account (<code class="i">daXoa: true</code>) → later tries to sign up again → blocked forever (“email already exists”)</li>
<li><b>Optional email trap:</b> 1st user without email succeeds → 2nd user gets <b>HTTP 500</b> from <code class="i">dup key: { email: null }</code></li>
</ul>`,
      `${mongosh(`db.kh.createIndex({ email: 1 }, {
  unique: true,
  partialFilterExpression: {
    daXoa: false,
    email: { $exists: true }
  }
});`, { sm: true })}
<p style="font-size:20px;margin:8px 0 0">Deleted accounts and missing emails stay out of the index; active duplicates are still rejected with <b>E11000</b>.</p>`,
      '✗ Plain unique breaks 2 real flows',
      '✓ Partial unique handles both',
    )}
${box('Test the edge cases', 'Both bugs pass normal QA and only explode in production — unless your tests explicitly insert <b>two missing emails</b> and <b>re-register a soft-deleted email</b>.', 'do2')}`,
  },

  {
    t: 'TTL: documents that delete themselves',
    body: `${ttlSvg()}
${two(
  cot(runMongo(`db.phien.createIndex({ hetHan: 1 }, { expireAfterSeconds: 0 });
const bay = new Date();
db.phien.insertMany([
  { _id: 'cu',  hetHan: new Date(bay.getTime() - 1000) },
  { _id: 'moi', hetHan: new Date(bay.getTime() + 3600e3) },
  { _id: 'khongPhaiNgay', hetHan: 'ngày mai' }]);`, `0 s: cu,moi,khongPhaiNgay
sau ~60 s: moi,khongPhaiNgay`, { sm: true, hl: [1, 6], hlOut: [2] })),
  cot(
    box('Cleanup, not security!', 'TTL runs every <b>60 s</b> (and lags under load). An expired OTP can sit alive for ~1 minute — always check <code class="i">hetHan &gt; now</code> in the query!', 'do2'),
    box('BSON Date only', 'Strings like <code class="i">\'ngày mai\'</code> are silently ignored forever (Lesson 1.2 type trap).', 'lam'),
  ),
  'r64',
)}`,
  },

  {
    t: 'At work: TTL for data retention &amp; compliance',
    body: `${mongosh(`// Keep logs / tracking events for 90 days, then auto-expire
db.events.createIndex({ createdAt: 1 }, { expireAfterSeconds: 90 * 86400 });`, { sm: false })}
${icards([
  [icoShield, 'Legal compliance', 'Vietnam’s <b>Decree 13/2023</b> on personal data protection and EU <b>GDPR</b> push teams to delete logs, sessions &amp; OTPs once no longer needed.'],
  [icoDoc, 'Document the window', 'Write the retention period in your design doc. Use <code class="i">expireAfterSeconds: 0</code> when each doc sets its own <code class="i">hetHan</code>.'],
  [icoZap, 'Respect write load', 'Deleting millions of expired docs is real write load — add a TTL index <b>off-peak</b> on large collections and watch the first sweep.'],
], 3, { fs: 19 })}
${box('Rule of thumb', '<b>Per-doc deadline</b> (sessions, OTPs) → <code class="i">hetHan</code> + <code class="i">expireAfterSeconds: 0</code>. <b>Fixed retention</b> (90-day logs) → <code class="i">createdAt</code> + <code class="i">expireAfterSeconds: N</code>.', 'lam')}`,
  },

  {
    t: 'Hidden index: test a drop without dropping',
    body: `${flow([
      { t: '1. $indexStats', s: 'looks unused?', mau: '#336791' },
      { t: '2. hideIndex()', s: 'planner skips it', mau: '#e08a1e' },
      { t: '3. Watch traffic', s: 'latency & slow log', mau: '#b85a2b' },
      { t: '4. dropIndex()', s: 'or unhide in 1 s', mau: '#2f7d4f' },
    ], { h: 112, fs: 21 })}
${runMongo(`db.don.createIndex({ khach: 1 });  const a = f(); // before hiding
db.don.hideIndex('khach_1');       const b = f();
db.don.unhideIndex('khach_1');     const c = f();`, `{
  truocKhiAn: { docs: 23, ms: 3 },
  khiAn:      { hidden: true, docs: 1000000, ms: 269 },
  boAn:       { docs: 23, ms: 0 }
}`, { sm: true, hl: [2, 3], hlOut: [3] })}
${box('Instant rollback, zero rebuild', 'Hidden indexes stay <b>maintained on every write</b>, so <code class="i">unhideIndex()</code> recovers in seconds (rebuilding a large index takes minutes or hours). Note: hiding clears the collection’s <b>plan cache</b> (Lesson 4.2).', 'xanh')}`,
  },

  {
    t: 'Collation must match — plus 3 more tools',
    body: `${runMongo(`db.ten.insertMany([{ ten: 'Đỗ An' }, { ten: 'đỗ an' }, { ten: 'Do An' }]);
db.ten.createIndex({ ten: 1 }, { collation: { locale: 'vi', strength: 2 } });
// compare find({ ten: 'đỗ an' }) without vs with the same .collation(...)`, `{
  khongCollation: { stage: 'COLLSCAN', n: 1 },
  cungCollation:  { stage: 'IXSCAN',   n: 2 }
}`, { sm: true, hlOut: [2, 3] })}
<p style="font-size:20px;margin:0"><b>Rule:</b> <code class="i">strength: 2</code> ignores case but keeps accents (<code class="i">'Đỗ An'</code> + <code class="i">'đỗ an'</code>). A query without the <b>identical collation</b> falls back to COLLSCAN — pass it explicitly or set a collection default.</p>
${cards([
  ['🌍 2dsphere', 'Geospatial queries (<code class="i">$near</code>, <code class="i">$geoWithin</code>) on GeoJSON points: “shops within 5 km”.'],
  ['#️⃣ hashed', 'Indexes a hash of the value — used as a <b>shard key</b> to spread writes evenly (Chapter 7).'],
  ['📦 Clustered &amp; Time series', 'Store documents physically ordered by a key or by timestamp (Chapter 10).'],
], 3)}`,
  },

  {
    t: 'Cheat sheet: all 8 special indexes &amp; their surprises',
    body: `${bang(['Index / option', 'Problem it solves', 'The surprise to remember'], [
      ['Multikey', 'Array fields (1 key per element)', 'Max 1 array per doc in compound; cannot cover'],
      ['Text', 'Word search (<code class="i">$text</code>, <code class="i">textScore</code>)', 'Only 1 per collection; Vietnamese → <code class="i">\'none\'</code>'],
      ['Wildcard', 'Unpredictable sub-fields (<code class="i">specs.$**</code>)', 'Indexes every sub-field; no multi-field sorts'],
      ['Unique', 'Reject duplicate field values', 'Existing dupes block build; missing = <code class="i">null</code>'],
      ['Sparse', 'Skip docs missing the indexed field', 'Narrower — MongoDB docs prefer <b>partial</b>'],
      ['Partial', 'Index only docs matching a filter', 'Planner skips it unless query implies the filter'],
      ['TTL', 'Auto-delete expired documents', 'Runs every ~60 s; Date only; cleanup, not security'],
      ['Hidden', 'Test dropping an unused index safely', 'Still updated on writes; clears plan cache'],
    ], { crit: true, co: 18 })}
${box('Memory hook', 'Whenever you add one of these options, immediately ask: <b>“What is the edge case that makes the planner skip it — or throw E11000?”</b>', 'lam')}`,
  },

  {
    t: 'Practice: OTP, optional phone &amp; multikey covering',
    body: `${two(
      cot(
        `<p style="font-size:20px;margin:0"><b>1. 5-min OTP (refuse expired before TTL):</b></p>`,
        mongosh(`db.otp.createIndex({ hetHan: 1 },
  { expireAfterSeconds: 0 });
// hetHan: new Date(Date.now() + 5 * 60e3)
db.otp.findOneAndDelete({
  sdt, ma, hetHan: { $gt: new Date() }
});`, { sm: true, hl: [5] }),
        `<p style="font-size:18px;color:#555;margin:0">Date check refuses expired codes; delete makes each OTP single-use.</p>`,
      ),
      cot(
        `<p style="font-size:20px;margin:0"><b>2. Optional phone, unique when present:</b></p>`,
        mongosh(`db.kh.createIndex({ phone: 1 }, {
  unique: true,
  partialFilterExpression: {
    phone: { $exists: true }
  }
});`, { sm: true, hl: [3, 4] }),
        `<p style="font-size:18px;color:#555;margin:0">2 docs without <code class="i">phone</code>: accepted. 2 with same phone: <b>E11000</b>. (<code class="i">sparse: true, unique: true</code> also works.)</p>`,
      ),
    )}
${box('3. Multikey covering check — is it covered?', `Explain <code class="i">db.don.find({ 'items.sp': 'SP042' }, { _id: 0, 'items.sp': 1 })</code> → <b>No, the plan still has a FETCH.</b> A multikey index stores one element per key and cannot rebuild the full <code class="i">items</code> array, so MongoDB must read the document (Lesson 4.5).`, 'xanh')}`,
  },

  {
    t: 'Check yourself (interview questions)',
    to: true,
    giua: true,
    body: `<ol>
<li>What is a <b>multikey</b> index, and what are its two main limits?</li>
<li>How do you make an <b>optional</b> or <b>soft-deleted</b> email unique without hitting <code class="i">dup key: { email: null }</code>?</li>
<li>How exact is <b>TTL</b> deletion — and what is the safe 4-step way to remove an unused index?</li>
</ol>
${box('Answers', '1) One key per array element; max 1 array/doc in a compound index (<code class="i">CannotIndexParallelArrays</code>) and cannot cover array queries. 2) <b>Partial unique</b> (<code class="i">email: { $exists: true }</code> or <code class="i">daXoa: false</code>) — include the filter in queries. 3) Background task every ~60&nbsp;s, Dates only (never for security). Safe drop: <code class="i">$indexStats</code> → <code class="i">hideIndex()</code> → watch → <code class="i">dropIndex()</code>.', 'xanh')}`,
  },

  {
    t: 'Summary',
    giua: true,
    body: `${cards([
      ['Multikey', '2,000,224 keys for 1M orders; flips automatically. Max 1 array/doc in compound; cannot cover array queries.'],
      ['Text', `Vietnamese → <code class="i">'none'</code>; OR words, <code class="i">"phrase"</code>, <code class="i">-exclude</code>, accents ignored (v3). Max 1 per collection.`],
      ['Wildcard', 'Indexes unknown sub-fields under one path (<code class="i">specs.$**</code>). No multi-field sorts; prefer attribute pattern if fixed.'],
      ['Unique &amp; Partial', 'Existing dupes block build; missing = <code class="i">null</code>. Partial unique solves soft-delete — queries must imply the filter.'],
      ['TTL', '~60&nbsp;s sweep, BSON Dates only — cleanup, not security. Always check expiry in queries; add off-peak on large collections.'],
      ['Hidden &amp; Collation', 'Hide before dropping (zero rebuild, clears plan cache). Query and index collation must match to avoid COLLSCAN.'],
    ], 3)}
${box('Next — Lesson 4.5', '<b>Covered queries &amp; index internals</b> — answering queries straight from the B-tree with zero document fetches. Practice in the MongoDB track on <b>cuongthai.com/code-lab</b>.', 'lam')}`,
  },
]);
