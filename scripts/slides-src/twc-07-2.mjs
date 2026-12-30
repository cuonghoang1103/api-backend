/**
 * twc-07-2 — Tailwind CSS · Chương 7 · Bài 7.2 "Trong 620 cái, cái nào THẬT SỰ phụ thuộc vị trí" (bài web tw-7-2-phan-loai). Soạn máy nhà 18/11/2026 (bu1).
 * Số đo THẬT: scratchpad/twc/demo/t7-2.txt (postcss + bộ đếm độ đặc hiệu tự viết phan.cjs · Tailwind 3.4.19) + anh.mjs (Chromium) — đóng băng bằng dong.mjs.
 */
/*DU_LIEU*/
const DU_LIEU = {
 "t7-2:phan": "$ node ~/.rtq-twc/lab/c72/phan.cjs src/app/globals.css\nselector ngoai layer: 1314\n  descendant (long nhau)    684   vd: aside > div:last-of-type\n  single class              459   vd: .token-string\n  pseudo state               75   vd: ::-webkit-scrollbar\n  theme / :root              66   vd: :root\n  element / other            30   vd: textarea\nso voi tien ich 0,1,0:\n  CAO hon  (thang tu bat ky dau)    833\n  BANG     (thu tu nguon quyet)     472   {\"single class\":459,\"descendant (long nhau)\":8,\"theme / :root\":5}\n  THAP hon (tien ich luon thang)      9",
 "t7-2:file:phan.cjs": "// phan.cjs <tep.css> — phan loai MOI selector nam NGOAI @layer (bo qua khung @keyframes) theo HINH DANG + do dac hieu\nconst fs = require('fs'); const postcss = require('/home/Cuong03dx/.rtq-twc/lab/v3/node_modules/postcss');\nconst root = postcss.parse(fs.readFileSync(process.argv[2], 'utf8'));\nconst dem = { 'descendant (long nhau)': 0, 'single class': 0, 'pseudo state': 0, 'theme / :root': 0, 'element / other': 0 };\nconst dh = (s) => { const b = (s.match(/#[\\w-]+/g) || []).length; const c = (s.match(/\\.[\\w-]+|\\[[^\\]]*\\]|:(?!:)[\\w-]+(\\([^)]*\\))?/g) || []).filter((x) => !/^:(not|is|where)/.test(x)).length; const d = (s.match(/(^|[\\s>+~(])[a-z][\\w-]*/gi) || []).length + (s.match(/::[\\w-]+/g) || []).length; return [b, c, d]; };\nlet tong = 0; const vd = {}, ss = { '1': 0, '0': 0, '-1': 0 }, vd0 = {};\nroot.walkRules((r) => {\n  let p = r.parent, layer = false, kf = false;\n  for (; p; p = p.parent) { if (p.type === 'atrule' && p.name === 'layer') layer = true; if (p.type === 'atrule' && /keyframes/.test(p.name)) kf = true; }\n  if (layer || kf) return;\n  for (const s0 of r.selectors) {\n    const s = s0.trim(); tong++;\n    let k;\n    if (/:root|^html|theme-|^\\[data-theme/.test(s)) k = 'theme / :root';\n    else if (/[\\s>+~]/.test(s.replace(/\\([^)]*\\)/g, ''))) k = 'descendant (long nhau)';\n    else if (/:/.test(s)) k = 'pseudo state';\n    else if (/^\\.[\\w-]+$/.test(s)) k = 'single class';\n    else k = 'element / other';\n    dem[k]++; (vd[k] ||= s);\n    const [x, y, z] = dh(s); const so = x ? 1 : y > 1 ? 1 : y === 1 ? (z > 0 ? 1 : 0) : -1; ss[so]++; if (so === 0) (vd0[k] = (vd0[k] || 0) + 1);\n  }\n});\nconsole.log(`selector ngoai layer: ${tong}`);\nfor (const [k, v] of Object.entries(dem)) console.log(`  ${k.padEnd(24)} ${String(v).padStart(4)}   vd: ${vd[k] || '-'}`);\nconsole.log('so voi tien ich 0,1,0:');\nconsole.log(`  CAO hon  (thang tu bat ky dau)   ${String(ss['1']).padStart(4)}`);\nconsole.log(`  BANG     (thu tu nguon quyet)    ${String(ss['0']).padStart(4)}   ${JSON.stringify(vd0)}`);\nconsole.log(`  THAP hon (tien ich luon thang)   ${String(ss['-1']).padStart(4)}`);\n",
 "t7-2:rich": "$ grep -cE '^\\s*\\.rich-content[ ,:>{.]' src/app/globals.css; grep -nE '^\\s*\\.rich-content h2' src/app/globals.css | head -3\n233\n1189:.rich-content h2 {\n$ grep -rhoE 'className=\"[^\"]*rich-content[^\"]*\"' src --include=*.tsx | head -3\nclassName=\"rich-content text-text-secondary leading-relaxed prose prose-invert max-w-none\"\nclassName=\"rich-content text-text-secondary leading-relaxed prose prose-invert max-w-none\"\nclassName=\"rich-content text-sm text-text-secondary mb-5\"",
 "t7-2:trang": "$ for x in dau cuoi; do npx tailwindcss -c c.config.js -i $x.css -o o-$x.css >/dev/null 2>&1; printf \"%-5s\" $x; for s in '.rich-content h2' '.note' '.text-lg' '.text-3xl'; do printf \"  %s:%s\" \"$s\" $(grep -nF \"$s {\" o-$x.css | head -1 | cut -d: -f1); done; echo; done\ndau    .rich-content h2:119  .note:123  .text-lg:114  .text-3xl:109\ncuoi   .rich-content h2:1  .note:5  .text-lg:122  .text-3xl:117",
 "t7-2:file:p.html": "<div class=\"rich-content\"><h2 id=\"h2\" class=\"text-3xl\">Tieu de trong bai viet</h2></div>\n<p id=\"note\" class=\"note text-lg\">.note + text-lg</p>\n",
 "t7-2:file:dau.css": "@tailwind base;\n@tailwind components;\n@tailwind utilities;\n.rich-content h2 { font-size: 1.5rem; }\n.note { font-size: 14px; }\n",
 "t7-2:file:cuoi.css": ".rich-content h2 { font-size: 1.5rem; }\n.note { font-size: 14px; }\n@tailwind base;\n@tailwind components;\n@tailwind utilities;\n",
 "t7-2:file:c.config.js": "module.exports = { content: ['./p.html'], corePlugins: { preflight: false } };\n",
 "anh-twc-7-2:dau": {
  "url": "http://127.0.0.1:20172/c72/dau.html",
  "vp": [
   360,
   96
  ],
  "rect": {
   "#h2": [
    16,
    14,
    328,
    36
   ],
   "#note": [
    16,
    54,
    328,
    28
   ]
  },
  "console": [],
  "ketQua": {
   "s": "{\"h2\":\"24px\",\"note\":\"14px\"}"
  }
 },
 "anh-twc-7-2:cuoi": {
  "url": "http://127.0.0.1:20172/c72/cuoi.html",
  "vp": [
   360,
   96
  ],
  "rect": {
   "#h2": [
    16,
    14,
    328,
    36
   ],
   "#note": [
    16,
    54,
    328,
    28
   ]
  },
  "console": [],
  "ketQua": {
   "s": "{\"h2\":\"24px\",\"note\":\"18px\"}"
  }
 }
};
/*HET_DU_LIEU*/
import { lamDeck, css, html, tn, br, box, two, steps, kw, c, cmp, meter } from './_twc-en.mjs';

export const deck = { key: 'twc-07-2', code: 'TWC 7.2', title: 'Of the unlayered rules, which ones actually depend on position', sub: 'Chapter 7 · Lesson 7.2' };
const O = (k) => { const v = DU_LIEU[`t7-2:${k}`]; if (v === undefined) throw new Error('thiếu ' + k); return v; };
const A = (k) => { const v = DU_LIEU[`anh-twc-7-2:${k}`]; if (!v) throw new Error('thiếu ảnh ' + k); return v; };
const D = (...a) => `<div>${a.join('')}</div>`;
const doan = (k, dau) => { const ls = O(k).split('\n'); const i = ls.findIndex((l) => l.startsWith('$ ') && l.includes(dau)); if (i < 0) throw new Error('không thấy ' + dau + ' trong ' + k); const r = []; for (let j = i + 1; j < ls.length && !ls[j].startsWith('$ '); j++) r.push(ls[j]); return r; };
const B = (ten, o) => br('twc-07-2', ten, { markIn: true, vp: 360, ...o });
const V3 = 'terminal — home lab · Node 22.22.2 · Tailwind 3.4.19 (real)', KHO = 'frontend/ of cuongthai.com · 18/11/2026 (real)';
const vn = (n) => n.toLocaleString('en-US');

// ── số đo (chạy thật t7-2 · máy nhà 18/11/2026)
const PH = doan('phan', 'phan.cjs');
const num = (l) => +l.match(/\s(\d+)(\s|$)/)[1];
const nTong = +PH[0].match(/(\d+)$/)[1];
const HINH = PH.slice(1, 6).map((l) => [l.trim().split(/\s{2,}/)[0], num(l), l.split('vd: ')[1]]);
const nCao = num(PH[7]), nBang = num(PH[8]), nThap = num(PH[9]);
const RICH = doan('rich', 'grep -cE'), nRich = +RICH[0];
const VT = doan('trang', 'for x in');
const DA = JSON.parse(A('dau').ketQua.s), CU = JSON.parse(A('cuoi').ketQua.s);
const pBang = (100 * nBang / nTong).toFixed(1);
if (nCao + nBang + nThap !== nTong) throw new Error('cộng không khớp');
if (DA.h2 !== '24px' || CU.h2 !== '24px' || DA.note !== '14px' || CU.note !== '18px') throw new Error('Chromium đổi');

const RICHCSS = `/* 0,1,1 — beats EVERY single-class utility, always */
.rich-content h2 { font-size: 1.5rem; }`;
const RICHHTML = `<!-- TipTap output: no classes on the tags -->
<div class="rich-content">
  <h2 class="text-3xl">…</h2>  <!-- text-3xl LOSES -->
</div>`;

export const S = [
  { cover: true, nhan: 'Chapter 7 · Lesson 7.2', t: 'Of the unlayered rules,<br>which ones ACTUALLY depend on position?', sub: 'One total hides three different problems. Classify before you "fix" — most of them will not move',
    en: 'Lesson seven point two. One total hides three different problems. Classify before you fix: most of these rules will not move at all.' },
  { t: 'What you will take away from this lesson', to: true, giua: true, body: `<ul>
    <li>Classify <b>${vn(nTong)}</b> unlayered selectors by <b>shape</b> — measured with postcss</li>
    <li>The question that matters: specificity <b>vs a utility's 0,1,0</b></li>
    <li>Only <b>${vn(nBang)}</b> (${pBang}%) depend on source order — the one-line move flips only those</li>
    <li>Descendant selectors are a <b>different</b> problem — legitimate where tags carry no classes</li>
    <li>Four honest options, ordered — and the one change that costs nothing</li></ul>`,
    en: `Five takeaways: classify ${nTong} unlayered selectors by shape; compare their specificity with a utility; only ${nBang} depend on source order; descendant selectors are a different problem; and four honest options.` },
  { t: 'The classification — by selector shape', body: two(D(tn(['$ node phan.cjs src/app/globals.css   # postcss, every selector outside @layer', ...PH.slice(0, 6)].join('\n'), { fs: 15, wrap: 60, title: KHO })),
    D(meter(HINH.map(([t, v], i) => [t, v, ['#7c3aed', '#c0392b', '#2563eb', '#0891b2', '#94a3b8'][i]]), { w: 470, nhan: 220, don: 'selectors', fs: 16 }),
      box('August vs November 2026', `August: 620 selectors — 358 descendant, 139 single class, 92 pseudo. November, counting every comma-separated selector (including inside <code>@media</code>): <b>${vn(nTong)}</b>.`, 'lam')), 'r55'),
    en: `The classification by shape. ${nTong} selectors outside any layer: ${HINH[0][1]} descendant, ${HINH[1][1]} single class, ${HINH[2][1]} pseudo, ${HINH[3][1]} theme and root, ${HINH[4][1]} elements.` },
  { t: 'The question that matters: compared with 0,1,0', body: two(D(tn(['$ node phan.cjs …   # specificity of each selector vs a utility', ...PH.slice(6, 10)].join('\n'), { fs: 15, wrap: 66, title: KHO }),
      meter([['HIGHER — wins from anywhere', nCao, '#7c3aed'], ['EQUAL — source order decides', nBang, '#c0392b'], ['LOWER — utility always wins', nThap, '#94a3b8']], { w: 600, nhan: 290, don: 'selectors', fs: 15 })),
    D(box('Specificity is compared BEFORE source order', 'A selector at <code>0,1,1</code> or more beats a utility from <b>anywhere</b> in the file. Moving the directives does nothing to it.', 'lam'),
      box('Only the ties are positional', `Exactly <code>0,1,0</code> ties with a utility, so the cascade falls through to source order. Those <b>${vn(nBang)}</b> are the only ones the move touches.`, 'do2')), 'r55'),
    en: `The question that matters: compare each selector with a utility's zero one zero. ${nCao} are higher and win from anywhere. ${nBang} tie, so source order decides. ${nThap} are lower and always lose.` },
  { t: 'In Chromium: move the directives, see who flips', body: two(D(tn(['$ for x in dau cuoi; do npx tailwindcss … -i $x.css; grep -nF … ; done', ...VT].join('\n'), { fs: 14, wrap: 60, title: V3 }),
      cmp(['', 'directives FIRST', 'directives LAST'], [
        ['<code>.rich-content h2</code> (0,1,1) vs <code>text-3xl</code>', `<b>${DA.h2}</b> — rich-content`, `<b>${CU.h2}</b> — rich-content`],
        ['<code>.note</code> (0,1,0) vs <code>text-lg</code>', `<b>${DA.note}</b> — .note`, `<b>${CU.note}</b> — text-lg`]], { hl: [1] })),
    D(B('dau', { url: 'dau.html · directives first', h: 96, w: 400, mark: [[A('dau').rect['#note'][0], A('dau').rect['#note'][1], A('dau').rect['#note'][2], A('dau').rect['#note'][3], DA.note]] }),
      B('cuoi', { url: 'cuoi.html · directives last', h: 96, w: 400, mark: [[A('cuoi').rect['#note'][0], A('cuoi').rect['#note'][1], A('cuoi').rect['#note'][2], A('cuoi').rect['#note'][3], CU.note]] }),
      box('Only the tie moved', 'The descendant rule kept 24px in both builds. Only the single-class rule flipped.', 'xanh')), 'r64'),
    en: `In Chromium. With the directives first, rich-content h2 is twenty-four pixels and note is fourteen. Move the directives last: rich-content is still twenty-four, only note flips to eighteen.` },
  { t: 'What the split means', body: two(D(
      box(`${vn(nCao)} win by SPECIFICITY`, 'Mostly descendant and pseudo selectors. They beat utilities from any line. The directive move changes nothing for them.', 'lam'),
      box(`${vn(nBang)} win by POSITION`, `Nearly all single classes (${vn(HINH[1][1])} of them). They tie at 0,1,0 and happen to come after. The only ones the move would flip — all at once.`, 'do2')),
    D(cmp(['', 'August 2026', '18/11/2026'], [['positional', '139 / 620 = 22%', `${vn(nBang)} / ${vn(nTong)} = ${pBang}%`], ['the "fix" flips', '139 rules', `${vn(nBang)} rules`]], { hl: [0] }),
      box('Not "invert all"', 'The one-liner from 7.1 is a very different proposal from "invert every relationship" — and an unclassified total hides exactly that difference.', 'xanh')), 'r46'),
    en: `What the split means. ${nCao} win by specificity and do not care where they sit. ${nBang} win by position, and only those would flip. In August it was twenty-two percent; today it is ${pBang} percent.` },
  { t: 'Flipping them all at once is NOT obviously better', body: two(D(
      box('Every one of them currently wins', 'Some are deliberate overrides that have shipped for months. Moving the directives silently reverses each one.', 'do2'),
      box('Breakage lands far away', 'The rules that break will break in components nobody touched in the change. Review sees a 3-line diff.', 'do2')),
    D(box('Blast radius', `One diff, <b>${vn(nBang)}</b> silent behaviour changes, zero errors. That turns one clear problem into many vague ones.`, 'do2'),
      box('What reviewable looks like', 'Migrate single-class rules one at a time, each with a decision: should a utility be able to override this?', 'xanh')), 'r46'),
    en: `Flipping them all at once is not obviously better. Each rule currently wins, some deliberately. Moving the directives reverses ${nBang} behaviours in one small diff, and breakage lands in components nobody touched.` },
  { t: 'Read the descendant selectors as a DIFFERENT problem', body: two(D(css(RICHCSS, { sm: true }), html(RICHHTML, { sm: true }),
      tn(['$ grep -cE \'^\\s*\\.rich-content[ ,:>{.]\' src/app/globals.css', ...RICH].join('\n'), { fs: 15, wrap: 60, title: KHO })),
    D(box('Specificity, not layers', '<code>text-3xl</code> does not lose to a layer. It loses to <b>specificity</b> — ordinary CSS, the thing utility CSS is least equipped to fight.', 'lam'),
      box(`Deliberate here: ${nRich} .rich-content rules`, `They style HTML from the TipTap editor — markup with <b>no classes</b>. A descendant selector is the only way in. (August: 135 rules; November: ${nRich}.)`, 'xanh'),
      box('The rule that falls out', 'Descendant selectors are right exactly where you cannot put a class on the tag: editor output, markdown, a third-party widget. Elsewhere they are specificity debt.', 'lam')), 'r46'),
    en: `Read the descendant selectors as a different problem. text-3xl loses to specificity, not to a layer. In this repository it is deliberate: ${nRich} rich-content rules style editor HTML that has no classes.` },
  { t: 'The honest options, in order', body: two(steps([
      '<b>Leave it, and KNOW why.</b> Specificity winners are legitimate; positional winners are currently correct. The value is knowing which is which when something breaks',
      '<b>Wrap NEW custom CSS in <code>@layer components</code>.</b> The only free change: new rules are position-independent and overridable from day one. The count stops growing',
      `<b>Migrate the ${vn(nBang)} single-class rules deliberately</b> — one at a time, each with a decision`,
      '<b>Leave the descendant rules.</b> Wrapping them would let utilities beat them — the opposite of what <code>.rich-content</code> needs',
    ]), D(box('Trap — treating one number as one problem', `"${vn(nTong)} rules outside a layer" reads as one problem with one fix. Classified, it is at least three. Any fix aimed at the total is wrong for most of it.`, 'do2'),
      box('The second question', 'The total is what one grep gives you — unless you ask a second question: <b>what shape, and what specificity?</b>', 'xanh')), 'r55'),
    en: 'The honest options in order: leave it and know why; wrap new custom CSS in layer components, the only free change; migrate single-class rules one at a time; and leave the descendant rules alone.' },
  { t: 'In real life — and at work', body: two(D(box('Every day', 'A recall says "4,000 cars affected". The mechanic first asks: which model, which year? Most of them need nothing; a few need a part; one batch needs a new design.', 'lam'),
      box('At work', 'A PR titled "move @tailwind to the bottom" with a 3-line diff. Ask for the classification table first — and a screenshot diff of pages using the flipped classes.', 'xanh')),
    D(box('How to find the positional ones in your repo', `Run a specificity counter over selectors outside <code>@layer</code>; list exactly <code>0,1,0</code>; grep each class in your components to see where it meets a utility.`, 'lam'),
      box('Guard for the future', 'A lint rule or code review note: new CSS in <code>globals.css</code> goes inside <code>@layer components</code> unless it styles classless markup.', 'xanh')), 'r46'),
    en: 'In real life, a car recall: first ask which model and year, most need nothing. At work, a three-line pull request that moves the directives: ask for the classification table and a screenshot diff first.' },
  { t: 'Key terms of this lesson', body: `<div style="display:flex;flex-wrap:wrap;gap:12px">${[
      kw('specificity', '(id, class, element) triple'), kw('0,1,0', 'one class — every utility'), kw('tie', 'equal specificity ⇒ source order'), kw('descendant selector', '.a h2 — reaches classless tags'),
      kw('single-class rule', 'positional against utilities'), kw('specificity debt', 'silent wins, no warning at call site'), kw('blast radius', 'how many behaviours one diff changes'), kw('classify first', 'shape + specificity before fixing'),
    ].join('')}</div>`, to: true,
    en: 'Key terms: specificity; zero one zero; tie; descendant selector; single-class rule; specificity debt; blast radius; and classify first.' },
  { t: 'Your turn — and what to keep', body: two(steps([
      'Count selectors outside <code>@layer</code> in your global CSS',
      'Split them: higher / equal / lower than <code>0,1,0</code>',
      'For the equal ones, find where each meets a utility in your markup',
      'From today, put new custom CSS inside <code>@layer components</code>',
    ]), box('Keep these', `<ul><li>One total hides several problems — classify first</li><li>Specificity is compared before source order</li><li>Only exact ties (${vn(nBang)} here) depend on position</li><li>Descendant selectors: right for classless markup</li><li>The free change: new CSS goes in a layer</li></ul>`, 'lam'), ''),
    en: 'Your turn: count the unlayered selectors, split them against zero one zero, find where the ties meet utilities, and put new CSS inside a layer from today.' },
];
export const slides = lamDeck({ chuong: 'Chapter 7 — @layer, and the mechanism it actually is', bai: '7.2' }, S);
