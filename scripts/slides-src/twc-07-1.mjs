/**
 * twc-07-1 — Tailwind CSS · Chương 7 · Bài 7.1 "Tailwind XOÁ @layer, và điều đó thay đổi gì" (bài web tw-7-1-strip-layer). Soạn máy nhà 18/11/2026 (bu1).
 * Số đo THẬT: scratchpad/twc/demo/t7-1.txt (Tailwind 3.4.19 / 4.3.5) + anh.mjs (Chromium Playwright) — đóng băng bằng dong.mjs.
 */
/*DU_LIEU*/
const DU_LIEU = {
 "t7-1:probe": "$ grep -nE '@layer|\\.p-4|\\.card' probe.html\n2:  @layer base, components, utilities;\n3:  @layer utilities { .p-4 { padding: 1rem; } }\n4:  .card { padding: 99px; }        /* cung do dac hieu 0,1,0, KHONG layer */\n7:  <div id=\"a\" class=\"box card p-4\">.card p-4 — card KHONG layer</div>",
 "t7-1:file:probe.html": "<!doctype html><html><head><meta charset=\"utf-8\"><style>\n  @layer base, components, utilities;\n  @layer utilities { .p-4 { padding: 1rem; } }\n  .card { padding: 99px; }        /* cung do dac hieu 0,1,0, KHONG layer */\n  .box { border: 3px solid #0891b2; background: #ecfeff; font: 24px system-ui, sans-serif; margin: 10px; }\n</style></head><body>\n  <div id=\"a\" class=\"box card p-4\">.card p-4 — card KHONG layer</div>\n</body></html>\n",
 "t7-1:dung": "$ npx tailwindcss -c c.config.js -i in3.css -o out3.css 2>&1 | tail -1\nDone in 109ms.\n$ grep -c '@layer' out3.css; wc -l < out3.css\n0\n567\n$ grep -nE '^\\.(btn|p-4|unlayered) ' out3.css\n557:.btn {\n561:.p-4 {\n565:.unlayered {",
 "t7-1:file:in3.css": "@tailwind base;\n@tailwind components;\n@tailwind utilities;\n@layer components { .btn { color: red; } }\n.unlayered { color: blue; }\n",
 "t7-1:file:p.html": "<div class=\"btn p-4 unlayered\"></div>\n",
 "t7-1:file:c.config.js": "module.exports = { content: ['./p.html'] };\n",
 "t7-1:ba": "$ for x in A B C; do npx tailwindcss -c c.config.js -i $x.css -o o$x.css >/dev/null 2>&1; u=$(grep -n '^\\.unlayered ' o$x.css | cut -d: -f1); p=$(grep -n '^\\.p-4 ' o$x.css | cut -d: -f1); [ $u -gt $p ] && w=.unlayered || w=.p-4; printf \"%s  .unlayered dong %4s   .p-4 dong %4s   => %s THANG\\n\" $x $u $p $w; done\nA  .unlayered dong    1   .p-4 dong  561   => .p-4 THANG\nB  .unlayered dong  561   .p-4 dong  557   => .unlayered THANG\nC  .unlayered dong  561   .p-4 dong  557   => .unlayered THANG",
 "t7-1:file:A.css": ".unlayered { padding: 2px; }\n@tailwind base;\n@tailwind components;\n@tailwind utilities;\n",
 "t7-1:file:B.css": "@tailwind base;\n@tailwind components;\n@tailwind utilities;\n.unlayered { padding: 2px; }\n",
 "t7-1:file:C.css": "@layer utilities { .unlayered { padding: 2px; } }\n@tailwind base;\n@tailwind components;\n@tailwind utilities;\n",
 "t7-1:file:a.html": "<!doctype html><html><head><meta charset=\"utf-8\"><link rel=\"stylesheet\" href=\"oA.css\"><style>body{margin:0;padding:10px;font:24px system-ui,sans-serif} div{border:3px solid #0891b2;background:#ecfeff}</style></head><body><div id=\"u\" class=\"unlayered p-4\">A · .unlayered viet TRUOC</div></body></html>\n",
 "t7-1:v4": "$ npx @tailwindcss/cli -i in4.css -o out4.css 2>&1 | tail -1\nDone in 33ms\n$ grep -c '@layer' out4.css; grep -oE '^@layer [a-z, ]+;' out4.css\n5\n@layer theme, base, components, utilities;\n$ grep -nE '^@layer|^\\.unlayered|^  \\.p-4|^  \\.btn' out4.css\n2:@layer theme, base, components, utilities;\n3:@layer theme {\n15:@layer base {\n163:@layer utilities {\n164:  .p-4 {\n168:@layer components {\n169:  .btn {\n173:.unlayered {",
 "t7-1:file:in4.css": "@import \"tailwindcss\" source(none);\n@source \"./p.html\";\n@layer components { .btn { color: red; } }\n.unlayered { padding: 2px; }\n",
 "t7-1:v4trang": "$ npx @tailwindcss/cli -i tr.css -o trv4.css 2>&1 | tail -1; sed -i 's/href=\"tr.css\"/href=\"trv4.css\"/' tr.html; grep -c '@layer' trv4.css\nDone in 34ms\n6",
 "t7-1:file:tr.html": "<!doctype html><html><head><meta charset=\"utf-8\"><link rel=\"stylesheet\" href=\"tr.css\"><style>\n  body { margin: 0; padding: 10px; font: 24px system-ui, sans-serif; display: flex; gap: 10px; }\n  div { border: 3px solid #0891b2; background: #ecfeff; }\n</style></head><body>\n  <div id=\"u\" class=\"unlayered p-4\">unlayered + p-4</div>\n  <div id=\"b\" class=\"btn p-4\">btn + p-4</div>\n</body></html>\n",
 "t7-1:file:tr.css": ".unlayered { padding: 2px; }\n@import \"tailwindcss\" source(none);\n@source \"./tr.html\";\n",
 "t7-1:kho": "$ grep -n '^@tailwind' src/app/globals.css; wc -l < src/app/globals.css\n3:@tailwind base;\n4:@tailwind components;\n5:@tailwind utilities;\n6508\n$ node ~/.rtq-twc/lab/c71/dem.cjs src/app/globals.css\nquy tac trong @layer     57  (5.2%)\nquy tac KHONG layer    1037  (94.8%)\n  trong do nam SAU dong 5 (@tailwind utilities): 1037",
 "t7-1:file:dem.cjs": "// dem.cjs <tep.css> — dem quy tac (Rule) trong va ngoai @layer, bo qua khung trong @keyframes\nconst fs = require('fs'); const postcss = require('/home/Cuong03dx/.rtq-twc/lab/v3/node_modules/postcss');\nconst root = postcss.parse(fs.readFileSync(process.argv[2], 'utf8'));\nlet trong = 0, ngoai = 0, sauDong = 0; const dir = [];\nroot.walkAtRules('tailwind', (a) => dir.push(a.source.start.line));\nconst cuoi = Math.max(...dir);\nroot.walkRules((r) => {\n  let p = r.parent, layer = false, kf = false;\n  for (; p; p = p.parent) { if (p.type === 'atrule' && p.name === 'layer') layer = true; if (p.type === 'atrule' && /keyframes/.test(p.name)) kf = true; }\n  if (kf) return;\n  if (layer) trong++; else { ngoai++; if (r.source.start.line > cuoi) sauDong++; }\n});\nconst t = trong + ngoai;\nconsole.log(`quy tac trong @layer  ${String(trong).padStart(5)}  (${(100 * trong / t).toFixed(1)}%)`);\nconsole.log(`quy tac KHONG layer   ${String(ngoai).padStart(5)}  (${(100 * ngoai / t).toFixed(1)}%)`);\nconsole.log(`  trong do nam SAU dong ${cuoi} (@tailwind utilities): ${sauDong}`);\n",
 "t7-1:v3v4": "$ grep -c '@layer' out3.css; cd ../c71v4; grep -c '@layer' out4.css\n0\n5",
 "anh-twc-7-1:probe": {
  "url": "http://127.0.0.1:20171/c71/probe.html",
  "vp": [
   520,
   290
  ],
  "rect": {
   "#a": [
    18,
    10,
    484,
    270
   ]
  },
  "console": [],
  "ketQua": {
   "s": "99px"
  }
 },
 "anh-twc-7-1:a": {
  "url": "http://127.0.0.1:20171/c71/a.html",
  "vp": [
   520,
   92
  ],
  "rect": {
   "#u": [
    10,
    10,
    500,
    71
   ]
  },
  "console": [],
  "ketQua": {
   "s": "16px"
  }
 },
 "anh-twc-7-1:b": {
  "url": "http://127.0.0.1:20171/c71/b.html",
  "vp": [
   520,
   92
  ],
  "rect": {
   "#u": [
    10,
    10,
    500,
    43
   ]
  },
  "console": [],
  "ketQua": {
   "s": "2px"
  }
 },
 "anh-twc-7-1:c": {
  "url": "http://127.0.0.1:20171/c71/c.html",
  "vp": [
   520,
   92
  ],
  "rect": {
   "#u": [
    10,
    10,
    500,
    43
   ]
  },
  "console": [],
  "ketQua": {
   "s": "2px"
  }
 },
 "anh-twc-7-1:v4": {
  "url": "http://127.0.0.1:20171/c71/../c71v4/tr.html",
  "vp": [
   520,
   92
  ],
  "rect": {
   "#u": [
    10,
    10,
    185,
    71
   ],
   "#b": [
    205,
    10,
    139,
    71
   ]
  },
  "console": [],
  "ketQua": {
   "s": "{\"u\":\"2px\",\"b\":\"16px\",\"bc\":\"rgb(0, 0, 0)\"}"
  }
 }
};
/*HET_DU_LIEU*/
import { lamDeck, css, html, tn, br, box, two, steps, kw, c, cmp, meter, path } from './_twc-en.mjs';

export const deck = { key: 'twc-07-1', code: 'TWC 7.1', title: 'Tailwind strips @layer, and what that changes', sub: 'Chapter 7 · Lesson 7.1' };
const O = (k) => { const v = DU_LIEU[`t7-1:${k}`]; if (v === undefined) throw new Error('thiếu ' + k); return v; };
const A = (k) => { const v = DU_LIEU[`anh-twc-7-1:${k}`]; if (!v) throw new Error('thiếu ảnh ' + k); return v; };
const D = (...a) => `<div>${a.join('')}</div>`;
const doan = (k, dau) => { const ls = O(k).split('\n'); const i = ls.findIndex((l) => l.startsWith('$ ') && l.includes(dau)); if (i < 0) throw new Error('không thấy ' + dau + ' trong ' + k); const r = []; for (let j = i + 1; j < ls.length && !ls[j].startsWith('$ '); j++) r.push(ls[j]); return r; };
const B = (ten, o) => br('twc-07-1', ten, { markIn: true, vp: 520, ...o });
const V3 = 'terminal — home lab · Node 22.22.2 · Tailwind 3.4.19 (real)', V4 = 'terminal — home lab · Node 22.22.2 · Tailwind 4.3.5 (real)', KHO = 'frontend/ of cuongthai.com · 18/11/2026 (real)';
const vn = (n) => n.toLocaleString('en-US');

// ── số đo (chạy thật t7-1 · máy nhà 18/11/2026)
const DEM3 = doan('dung', "grep -c '@layer'"), DONG3 = doan('dung', 'grep -nE');
const BA = doan('ba', 'for x in');
const DEM4 = doan('v4', "grep -c '@layer'"), DONG4 = doan('v4', 'grep -nE');
const TW = doan('kho', "grep -n '^@tailwind'"), DEM = doan('kho', 'dem.cjs');
const P = A('probe').ketQua.s, PA = A('a').ketQua.s, PB = A('b').ketQua.s, PC = A('c').ketQua.s, V = JSON.parse(A('v4').ketQua.s);
const so = (s) => +s.match(/(\d+)\s+\(/)[1];
const nTrong = so(DEM[0]), nNgoai = so(DEM[1]), pNgoai = DEM[1].match(/\(([\d.]+)%\)/)[1];
const nDong = +TW.at(-1);
if (DEM3[0] !== '0' || +DEM4[0] < 1) throw new Error('đếm @layer đổi');
if (P !== '99px' || PA !== '16px' || PB !== '2px' || PC !== '2px' || V.u !== '2px' || V.b !== '16px') throw new Error('Chromium đổi');
if (!BA[0].includes('.p-4 THANG') || !BA[1].includes('.unlayered THANG') || !BA[2].includes('.unlayered THANG')) throw new Error('ba vị trí đổi');

const PROBE = `<style>
@layer base, components, utilities;
@layer utilities { .p-4 { padding: 1rem; } }
.card { padding: 99px; }   /* same 0,1,0 — NO layer */
</style>
<div class="card p-4">…</div>`;
const IN3 = `/* in3.css */
@tailwind base;
@tailwind components;
@tailwind utilities;
@layer components { .btn { color: red; } }
.unlayered { color: blue; }`;

export const S = [
  { cover: true, nhan: 'Chapter 7 · Lesson 7.1', t: 'Tailwind STRIPS @layer —<br>and what that changes', sub: 'The outcome I described in chapter 3 was right. The mechanism was not. One grep settles it',
    en: 'Lesson seven point one opens chapter seven. The outcome described in chapter three was right, the mechanism was not, and one grep settles it.' },
  { t: 'What you will take away from this lesson', to: true, giua: true, body: `<ul>
    <li>Real CSS cascade layers: <b>unlayered beats layered</b> — verified in Chromium</li>
    <li>Tailwind 3 output contains <b>${DEM3[0]}</b> <code>@layer</code> rules: it is a build-time <b>relocation</b> instruction</li>
    <li>The real rule: <b>source order</b>, measured three ways (A / B / C)</li>
    <li>Why this repo's <b>${vn(nNgoai)}</b> unlayered rules still beat utilities — and the one-line fix it implies</li>
    <li>Tailwind 4 emits <b>real</b> layers: one command tells you which rules govern your project</li></ul>`,
    en: 'Five takeaways: real cascade layers; Tailwind three strips layer from the output; the real rule is source order; why this repository still behaves as described; and Tailwind four emits real layers.' },
  { t: 'What I assumed: the CSS feature', body: two(D(html(PROBE, { sm: true }),
      box('The real rule of cascade layers', 'Unlayered styles beat <b>any</b> layered style — before specificity and source order are even consulted.', 'lam')),
    D(B('probe', { url: 'probe.html · computed padding = ' + P, h: 290, w: 520, mark: [[A('probe').rect['#a'][0], A('probe').rect['#a'][1], A('probe').rect['#a'][2], A('probe').rect['#a'][3], '']] }),
      box('Measured, not assumed', `<code>getComputedStyle</code> = <b>${P}</b>. The unlayered <code>.card</code> won over <code>.p-4</code> with equal specificity.`, 'xanh')), 'r46'),
    en: 'What I assumed. Real CSS cascade layers: unlayered styles beat layered ones regardless of specificity. Measured in Chromium, the unlayered card rule wins: padding ninety-nine pixels.' },
  { t: 'What the build actually emits', body: two(D(css(IN3, { sm: true }),
      box('One unchecked step', 'From the CSS rule I inferred that this repo\'s unlayered rules beat utilities <b>for the same reason</b>. That inference was never measured.', 'do2')),
    D(tn(['$ npx tailwindcss -c c.config.js -i in3.css -o out3.css', "$ grep -c '@layer' out3.css", ...DEM3.slice(0, 1), "$ grep -nE '^\\.(btn|p-4|unlayered) ' out3.css", ...DONG3].join('\n'), { fs: 17, wrap: 56, title: V3 }),
      box(`${DEM3[0]} — stripped`, 'Tailwind 3\'s <code>@layer</code> means "move this rule into the block <code>@tailwind components</code> generates". After the move, the directive is <b>discarded</b>. The output is flat CSS.', 'xanh')), 'r46'),
    en: 'What the build emits. Grep the output for at-layer: zero. Tailwind three moves the rule into the components block, then discards the directive. The output is flat CSS with no layers, so the cascade-layer rule never applies.' },
  { t: 'The real rule — measured three ways', body: two(D(tn(['$ for x in A B C; do npx tailwindcss … -i $x.css; grep -n …; done', ...BA].join('\n'), { fs: 16, wrap: 60, title: V3 }),
      cmp(['case', 'source', 'Chromium padding'], [['A', '<code>.unlayered</code> BEFORE <code>@tailwind</code>', `<b>${PA}</b> — .p-4 wins`], ['B', '<code>.unlayered</code> AFTER', `<b>${PB}</b> — .unlayered wins`], ['C', 'inside <code>@layer utilities</code>, BEFORE', `<b>${PC}</b> — .unlayered wins`]], { hl: [0] })),
    D(B('a', { url: 'a.html · A · padding ' + PA, h: 92, w: 470 }), B('b', { url: 'b.html · B · padding ' + PB, h: 92, w: 470 }), B('c', { url: 'c.html · C · padding ' + PC, h: 92, w: 470 })), 'r55'),
    en: 'The real rule, measured three ways. A: unlayered written before the directives, the utility wins. B: written after, it wins. C: wrapped in layer utilities and written before, it still wins, because it was moved.' },
  { t: 'Unlayered stays put — @layer gets MOVED', body: two(D(
      path([{ t: 'line 1 of in.css', s: '.unlayered (A)' }, { t: 'build', s: 'no move' }, { t: 'line 1 of out', s: 'before .p-4 ⇒ loses', mau: '#c0392b', on: true }], { w: 540, h: 150, fs: 17 }),
      path([{ t: 'end of in.css', s: '.unlayered (B)' }, { t: 'build', s: 'no move' }, { t: 'line 561 of out', s: 'after .p-4 ⇒ wins', mau: '#1f8a3b', on: true }], { w: 540, h: 150, fs: 17 }),
      box('Unlayered CSS: position = output position', 'Compare <b>A</b> and <b>B</b>: moving the same rule across the directives flips the winner. Nothing relocates it — its line in your file is its line in the output.', 'lam')), D(
      path([{ t: 'line 1 of in.css', s: '@layer utilities (C)' }, { t: 'build', s: 'moved + stripped', on: true }, { t: 'utilities band', s: 'line 561 ⇒ wins', mau: '#1f8a3b', on: true }], { w: 540, h: 150, fs: 17 }),
      box('@layer-wrapped CSS: relocated to its band', 'Compare <b>A</b> and <b>C</b>: identical placement in the source, opposite outcomes. <code>@layer utilities</code> moved the rule, so where you typed it stopped mattering. That move is the whole feature.', 'xanh')), ''),
    en: 'Unlayered CSS stays exactly where you wrote it: A versus B flips the winner. Layer-wrapped CSS is moved to the matching band: A versus C, same placement, opposite outcome.' },
  { t: 'Why the conclusion still holds for this repo', body: two(D(tn(["$ grep -n '^@tailwind' src/app/globals.css; wc -l < src/app/globals.css", ...TW, '$ node dem.cjs src/app/globals.css   # postcss: rules inside/outside @layer', ...DEM].join('\n'), { fs: 16, wrap: 62, title: KHO }),
      meter([['outside any @layer', nNgoai, '#c0392b'], ['inside @layer', nTrong, '#0891b2']], { w: 560, nhan: 230, don: 'rules', fs: 15 })),
    D(box('Directives at lines 3–5', `Every one of the <b>${vn(nNgoai)}</b> unlayered rules sits after <code>@tailwind utilities</code>, so each is emitted after every utility — case <b>B</b>. They win by <b>source order</b>.`, 'xanh'),
      box(`August 2026: ~630 rules, 88% — November: ${vn(nNgoai)}, ${pNgoai}%`, `The file grew to ${vn(nDong)} lines (August: 4,462). Same conclusion, bigger number; only the explanation needed fixing.`, 'lam')), 'r55'),
    en: `Why the conclusion still holds. The three directives are lines three to five, so all ${nNgoai} unlayered rules come after the utilities and win by source order. In August it was about six hundred and thirty; the file has grown.` },
  { t: 'Why the correction matters: position, not structure', body: two(cmp(['', '"structural" (what I wrote)', '"source order" (what it is)'], [
      ['implies', 'unfixable without restructuring', 'a <b>one-line move</b>'],
      ['the fix would be', 'adopt cascade layers everywhere', 'move the three <code>@tailwind</code> lines <b>below</b> the custom CSS'],
      ['effect of the fix', '—', `inverts all <b>${vn(nNgoai)}</b> relationships at once`],
      ['visible if you believe it?', 'no', 'yes']], { hl: [1] }),
    D(box('A real option you cannot see with the wrong model', 'If the mechanism were layers, nothing short of a rewrite would change the outcome. Because it is position, a reorder — or an accidental one — changes it.', 'do2'),
      box('The same lever works against you', 'Split <code>globals.css</code> into two files, import them in a different order, and hundreds of winners flip silently. Nothing errors.', 'do2')), 'r55'),
    en: 'Why the correction matters. Structural implies unfixable without restructuring. Source order implies a one-line move that inverts every relationship at once. The same lever works against you: an accidental reorder flips hundreds of winners silently.' },
  { t: 'What @layer is genuinely for in Tailwind 3', body: two(D(
      box('1 · Put custom CSS in the right band', 'A component class in <code>@layer components</code> lands <b>before</b> utilities, so utilities can override it — without thinking about file position.', 'xanh'),
      box('2 · Make custom rules removable', 'Rules inside a Tailwind layer join the same tree-shaking as utilities: unused ones are dropped. Unlayered CSS always ships.', 'xanh')),
    D(box('3 · Position-independence (the real benefit)', 'A layered rule behaves the same wherever it sits in a long file, so a reorder or a file split cannot silently change who wins.', 'lam'),
      box('4 · NOT the CSS cascade-layer feature', 'Same spelling, unrelated mechanism on 3.4. Tailwind 4 emits real <code>@layer</code>.', 'do2')), 'r46'),
    en: 'What at-layer is for in Tailwind three: placing custom CSS in the right band, making custom rules removable, and position independence, the real benefit. It is not the CSS cascade-layer feature.' },
  { t: 'Tailwind 4 emits REAL layers — check before you reason', body: two(D(tn(['$ npx @tailwindcss/cli -i in4.css -o out4.css', "$ grep -c '@layer' out4.css; grep -oE '^@layer [a-z, ]+;' out4.css", ...DEM4, "$ grep -nE '^@layer|^\\.unlayered|^  \\.p-4|^  \\.btn' out4.css", ...DONG4].join('\n'), { fs: 14, wrap: 62, title: V4 }),
      box('The one command', `<code>grep -c '@layer' out.css</code> — <b>0</b> on Tailwind 3, <b>${DEM4[0]}</b> on Tailwind 4. It tells you which set of rules governs your project.`, 'xanh')),
    D(B('v4', { url: 'Tailwind 4 · .unlayered first ⇒ 2px', h: 92, w: 470, mark: [[A('v4').rect['#u'][0], A('v4').rect['#u'][1], A('v4').rect['#u'][2], A('v4').rect['#u'][3], '']] }),
      box('Order no longer decides', `In Tailwind 4, <code>.unlayered</code> written <b>before</b> the import still wins (padding <b>${V.u}</b>): real layers, the CSS rule from slide 3. Opposite of case A.`, 'lam'),
      box('Trap', 'Articles on <code>@layer</code> describe the CSS feature — it does not apply to 3.4 output.', 'do2')), 'r55'),
    en: `Tailwind four emits real layers: ${DEM4[0]} at-layer rules. Unlayered CSS written first still wins, padding two pixels, the opposite of case A. One grep tells you which rules govern your project.` },
  { t: 'In real life — and at work', body: two(D(box('Every day', 'A sorting office stamps "priority" on a parcel and the stamp is thrown away after sorting. The parcel lands in the priority bin; nobody downstream ever sees the stamp.', 'lam'),
      box('At work', 'Upgrading Tailwind 3 → 4 changes the rules: an unlayered override that won by position may now win by layer — or a layered one may now lose. Diff the computed styles of key pages before and after.', 'xanh')),
    D(box('A real incident class', 'Next.js App Router (2023 onward): many public bug reports that <b>CSS order in production differs from dev</b> — chunks load in another order, and position-dependent overrides flip only after deploy.', 'do2'),
      box('Defence you can do', 'Put overrides in a layer (position-independent), keep one entry stylesheet, and screenshot-diff key pages in CI against the production build, not dev.', 'xanh')), 'r46'),
    en: 'In real life, a priority stamp is thrown away after sorting. At work, a Tailwind upgrade changes the rules. A real incident class: Next.js production builds loading CSS in a different order than dev. Defence: layers, one entry stylesheet, visual diffs.' },
  { t: 'Key terms of this lesson', body: `<div style="display:flex;flex-wrap:wrap;gap:12px">${[
      kw('cascade layer', 'CSS @layer — unlayered beats layered'), kw('build-time directive', 'Tailwind 3 @layer: relocate, then strip'), kw('source order', 'later rule wins at equal specificity'), kw('band', 'base · components · utilities block'),
      kw('unlayered CSS', 'kept exactly where written'), kw('position-independence', 'layered rule behaves the same anywhere'), kw('tree-shaking', 'unused layered rules dropped'), kw('grep -c @layer', '0 ⇒ v3 rules, >0 ⇒ v4 rules'),
    ].join('')}</div>`, to: true,
    en: 'Key terms: cascade layer; build-time directive; source order; band; unlayered CSS; position independence; tree-shaking; and the one grep.' },
  { t: 'Your turn — and what to keep', body: two(steps([
      `Build your CSS and run ${c("grep -c '@layer' out.css")} — which rules govern you?`,
      `Find your ${c('@tailwind')} / ${c('@import "tailwindcss"')} lines: what sits after them?`,
      'Move one unlayered override above the directives and watch the winner flip',
      'Wrap it in <code>@layer utilities</code> and watch position stop mattering',
    ]), box('Keep these', '<ul><li>Tailwind 3 <code>@layer</code> = relocate, then strip</li><li>Unlayered CSS wins or loses by <b>source order</b></li><li>The fix is positional, not structural</li><li>Tailwind 4 emits real layers — re-check after upgrading</li></ul>', 'lam'), ''),
    en: 'Your turn: grep your output, find what sits after the directives, move one override and watch it flip, then wrap it in a layer. Keep: relocate then strip; source order; positional fix; re-check after upgrading.' },
];
export const slides = lamDeck({ chuong: 'Chapter 7 — @layer, and the mechanism it actually is', bai: '7.1' }, S);
