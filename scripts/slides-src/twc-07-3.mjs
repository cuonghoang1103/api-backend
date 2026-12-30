/**
 * twc-07-3 — Tailwind CSS · Chương 7 · Bài 7.3 "Ba DẢI, và cái gì thuộc về mỗi dải" (bài web tw-7-3-ba-dai). Soạn máy nhà 18/11/2026 (bu1).
 * Số đo THẬT: scratchpad/twc/demo/t7-3.txt (Tailwind 3.4.19 / 4.3.5) + anh.mjs (Chromium Playwright) — đóng băng bằng dong.mjs.
 */
/*DU_LIEU*/
const DU_LIEU = {
 "t7-3:dai": "$ python3 ~/.rtq-twc/lab/c73/dai.py src/app/globals.css\n@layer base        dong     7-  182   (175 dong)\n@layer components  dong   196-  339   (143 dong)\n@layer utilities   dong   341-  564   (223 dong)",
 "t7-3:file:dai.py": "# dai.py <tep.css> — tim cac khoi @layer cap cao va dong ket thuc (khop NGOAC)\nimport re, sys\nL = open(sys.argv[1], encoding='utf-8').read().split('\\n')\ni = 0\nwhile i < len(L):\n    m = re.match(r'^@layer (\\w+) \\{', L[i])\n    if m:\n        d = 0\n        for j in range(i, len(L)):\n            d += L[j].count('{') - L[j].count('}')\n            if d == 0: break\n        print(f'@layer {m.group(1):<11} dong {i+1:>5}-{j+1:>5}   ({j-i} dong)')\n        i = j\n    i += 1\n",
 "t7-3:v3": "$ for x in comp util; do npx tailwindcss -c c.config.js -i $x.css -o o-$x.css >/dev/null 2>&1; printf \"%-5s\" $x; for s in 'h1' '.card' '.p-2' '.rich-content h2' '.text-3xl'; do printf \"  %s:%s\" \"$s\" $(awk -v s=\"$s {\" '{t=$0; sub(/^ +/,\"\",t)} index(t,s)==1{print NR; exit}' o-$x.css); done; echo; done\ncomp   h1:109  .card:113  .p-2:122  .rich-content h2:118  .text-3xl:126\nutil   h1:109  .card:126  .p-2:117  .rich-content h2:113  .text-3xl:121",
 "t7-3:file:p.html": "<div id=\"c1\" class=\"card p-2\">.card + p-2</div>\n<div class=\"rich-content\"><h2 id=\"h2\" class=\"text-3xl\">.rich-content h2 + text-3xl</h2></div>\n<h1 id=\"h1\">h1 tran</h1>\n",
 "t7-3:file:comp.css": "@layer theme, base, components, utilities;\n@import \"tailwindcss/theme.css\" layer(theme);\n@import \"tailwindcss/utilities.css\" layer(utilities) source(none);\n@source \"./p.html\";\n@layer base { h1 { font-size: 2rem; } }\n@layer components {\n  .card { padding: 2rem; border: 3px solid #0891b2; }\n  .rich-content h2 { font-size: 1.5rem; }\n}\n",
 "t7-3:file:util.css": "@tailwind base;\n@tailwind components;\n@tailwind utilities;\n@layer base { h1 { font-size: 2rem; } }\n@layer utilities { .card { padding: 2rem; border: 3px solid #0891b2; } }\n@layer components { .rich-content h2 { font-size: 1.5rem; } }\n",
 "t7-3:file:c.config.js": "module.exports = { content: ['./p.html'], corePlugins: { preflight: false } };\n",
 "t7-3:v4": "$ npx @tailwindcss/cli -i comp.css -o o-comp.css 2>&1 | tail -1; grep -c '@layer' o-comp.css\nDone in 223ms\n5",
 "anh-twc-7-3:comp": {
  "url": "http://127.0.0.1:20173/c73/comp.html",
  "vp": [
   440,
   190
  ],
  "rect": {
   "#c1": [
    14,
    8,
    412,
    52
   ],
   "#h2": [
    14,
    64,
    412,
    36
   ],
   "#h1": [
    14,
    104,
    412,
    43
   ]
  },
  "console": [],
  "ketQua": {
   "s": "{\"pad\":\"8px\",\"h2\":\"24px\",\"h1\":\"32px\"}"
  }
 },
 "anh-twc-7-3:util": {
  "url": "http://127.0.0.1:20173/c73/util.html",
  "vp": [
   440,
   190
  ],
  "rect": {
   "#c1": [
    14,
    8,
    412,
    100
   ],
   "#h2": [
    14,
    112,
    412,
    36
   ],
   "#h1": [
    14,
    152,
    412,
    43
   ]
  },
  "console": [],
  "ketQua": {
   "s": "{\"pad\":\"32px\",\"h2\":\"24px\",\"h1\":\"32px\"}"
  }
 },
 "anh-twc-7-3:v4": {
  "url": "http://127.0.0.1:20173/c73/../c73v4/comp.html",
  "vp": [
   440,
   190
  ],
  "rect": {
   "#c1": [
    14,
    8,
    412,
    52
   ],
   "#h2": [
    14,
    64,
    412,
    36
   ],
   "#h1": [
    14,
    104,
    412,
    43
   ]
  },
  "console": [],
  "ketQua": {
   "s": "{\"pad\":\"8px\",\"h2\":\"30px\",\"h1\":\"32px\"}"
  }
 }
};
/*HET_DU_LIEU*/
import { lamDeck, css, tn, br, box, two, steps, kw, c, cmp } from './_twc-en.mjs';

export const deck = { key: 'twc-07-3', code: 'TWC 7.3', title: 'Three bands, and what belongs in each', sub: 'Chapter 7 · Lesson 7.3' };
const O = (k) => { const v = DU_LIEU[`t7-3:${k}`]; if (v === undefined) throw new Error('thiếu ' + k); return v; };
const A = (k) => { const v = DU_LIEU[`anh-twc-7-3:${k}`]; if (!v) throw new Error('thiếu ảnh ' + k); return v; };
const D = (...a) => `<div>${a.join('')}</div>`;
const doan = (k, dau) => { const ls = O(k).split('\n'); const i = ls.findIndex((l) => l.startsWith('$ ') && l.includes(dau)); if (i < 0) throw new Error('không thấy ' + dau + ' trong ' + k); const r = []; for (let j = i + 1; j < ls.length && !ls[j].startsWith('$ '); j++) r.push(ls[j]); return r; };
const B = (ten, o) => br('twc-07-3', ten, { markIn: true, vp: 440, ...o });
const V3 = 'terminal — home lab · Node 22.22.2 · Tailwind 3.4.19 (real)', KHO = 'frontend/ of cuongthai.com · 18/11/2026 (real)';

// ── số đo (chạy thật t7-3 · máy nhà 18/11/2026)
const DAI = doan('dai', 'dai.py');
const VT = doan('v3', 'for x in');
const CO = JSON.parse(A('comp').ketQua.s), UT = JSON.parse(A('util').ketQua.s), V4 = JSON.parse(A('v4').ketQua.s);
const R = (k, s) => A(k).rect[s];
if (CO.pad !== '8px' || UT.pad !== '32px' || CO.h2 !== '24px' || V4.h2 !== '30px' || CO.h1 !== '32px') throw new Error('Chromium đổi');
if (DAI.length !== 3) throw new Error('số layer kho đổi');

const BASE = `@layer base {
  :root { --text-primary: #050505; }  /* right: a default   */
  body  { font-family: var(--font-inter); }
  h1    { font-size: 2rem; }            /* DANGEROUS — below */
}`;
const COMP = `@layer components {
  .card { padding: 2rem; }       /* p-2 CAN override it   */
}
@layer utilities {
  .card { padding: 2rem; }       /* p-2 can NOT — a wall  */
}`;

export const S = [
  { cover: true, nhan: 'Chapter 7 · Lesson 7.3', t: 'Three BANDS,<br>and what belongs in each', sub: 'base → components → utilities is not alphabetical. It is a statement about who overrides whom',
    en: 'Lesson seven point three: three bands. Base, components, utilities is not alphabetical; it is a statement about who overrides whom.' },
  { t: 'What you will take away from this lesson', to: true, giua: true, body: `<ul>
    <li>The three bands of this repo — measured by matching braces</li>
    <li>What each band <b>means</b>: base defaults, overridable components, your own utilities</li>
    <li>A four-question decision tree — and where <code>.rich-content</code> lands</li>
    <li>The correction: "layers only matter on a tie" is true on <b>Tailwind 3</b> — <b>false</b> on Tailwind 4 (measured)</li>
    <li>The base trap, and the wall you build by promoting a component to utilities</li></ul>`,
    en: 'Five takeaways: the three bands of this repository; what each band means; a four-question decision tree; the correction about ties, true on Tailwind three and false on four; and two traps.' },
  { t: 'What each band means', body: two(D(tn(['$ python3 dai.py src/app/globals.css   # top-level @layer blocks, matched by braces', ...DAI].join('\n'), { fs: 16, wrap: 62, title: KHO }),
      box('Line numbers move', 'August 2026: base 5–160, components 174–317, utilities 319–538. Today the blocks start two lines later (an <code>@import</code> was added above) and base grew to 175 lines.', 'lam')),
    D(box('base — bare-element defaults, no class', '<code>body</code>, <code>h1</code>, <code>a</code>, <code>:root</code> variables, font-face. Emitted <b>first</b>, so everything can override it.', 'lam'),
      box('components — classes utilities MUST beat', 'A <code>.card</code> or <code>.btn</code> you want <code>p-8</code> to override. Between base and utilities: composable, not a wall.', 'xanh'),
      box('utilities — your own single-purpose classes', '<code>.scrollbar-none</code>, <code>.text-balance</code>. Emitted <b>last</b>, so they behave like real utilities.', 'vang')), 'r55'),
    en: 'What each band means. Base holds bare-element defaults and comes first. Components holds named classes that utilities must be able to beat. Utilities holds your own single-purpose classes and comes last.' },
  { t: 'Order is the whole point — measured', body: two(D(css(COMP, { sm: true }),
      tn(['$ for x in comp util; do npx tailwindcss … -i $x.css; done   # line numbers', ...VT].join('\n'), { fs: 14, wrap: 64, title: V3 })),
    D(B('comp', { url: '.card in components · padding ' + CO.pad, h: 190, w: 460, mark: [[...R('comp', '#c1'), 'p-2 wins: ' + CO.pad]] }),
      B('util', { url: '.card in utilities · padding ' + UT.pad, h: 190, w: 460, mark: [[...R('util', '#c1'), 'wall: ' + UT.pad]] })), 'r55'),
    en: `Order is the whole point. With card in components, p-2 wins: padding ${CO.pad}. Move the same card into utilities and it comes after p-2: padding ${UT.pad}. No utility can override it any more.` },
  { t: 'The decision tree', body: two(steps([
      '<b>Can a utility do it?</b> Then use the utility and write no CSS. Chapter 4 measured that 79% of class attributes never need more',
      '<b>A bare-element default?</b> <code>body</code>, <code>h1</code>, <code>:root</code> variables, no class → <code>@layer base</code>',
      '<b>A named thing utilities should override?</b> → <code>@layer components</code>. Not sure? This is the right default: the least surprising place',
      '<b>A single-purpose class that should beat components?</b> → <code>@layer utilities</code>. Rare: the config (chapter 5) usually says it better',
    ]), D(box('Most cases end at question 1', 'The layer question only arises after you decided a utility cannot do it.', 'xanh'),
      box('Default when unsure: components', 'It lets every call site adjust with a utility, which is what you want 9 times out of 10.', 'lam')), 'r64'),
    en: 'The decision tree. First, can a utility do it? Then write no CSS. A bare-element default goes in base. A named thing that utilities should override goes in components, the right default when unsure. A single-purpose helper goes in utilities.' },
  { t: 'Where do the .rich-content rules belong?', body: two(D(
      box('NOT base', 'The selector is <code>.rich-content h2</code>, not <code>h2</code>. In base as <code>h2</code> it would style every heading on the page.', 'do2'),
      box('Arguably components', 'By the tree, yes: a named styling block. It would gain position-independence.', 'lam')),
    D(box('…but on Tailwind 3 that changes nothing', 'They win by <b>specificity</b> (0,1,1 and up). On Tailwind 3 the layer is stripped, so they still win. Moving 200+ rules for independence they do not need is churn.', 'lam'),
      box('The real rule', 'Layer the rules whose outcome depends on <b>position</b> — the single-class ties from lesson 7.2.', 'xanh')), 'r46'),
    en: 'Where do the rich-content rules belong? Not base, that would style every heading. Arguably components. But on Tailwind three nothing changes: they win by specificity. The real rule: layer the rules whose outcome depends on position.' },
  { t: 'The correction — true on v3, FALSE on v4', body: two(D(cmp(['<code>.rich-content h2</code> (0,1,1) in <code>@layer components</code> vs <code>text-3xl</code>', 'Tailwind 3', 'Tailwind 4'], [
        ['layers in the output', '0 (stripped)', 'real <code>@layer</code>'],
        ['what decides', 'specificity: 0,1,1 &gt; 0,1,0', '<b>layer order</b>: utilities &gt; components'],
        ['Chromium font-size', `<b>${CO.h2}</b> — rich-content wins`, `<b>${V4.h2}</b> — text-3xl wins`]], { hl: [2] }),
      box('A rule that expired', '"A descendant inside <code>@layer components</code> still beats a utility." Correct on 3.4, <b>wrong</b> on 4: real layers are compared <b>before</b> specificity.', 'do2')),
    D(B('comp', { url: 'Tailwind 3 · h2 = ' + CO.h2, h: 140, w: 440, mark: [[...R('comp', '#h2')]] }),
      B('v4', { url: 'Tailwind 4 · h2 = ' + V4.h2, h: 140, w: 440, mark: [[...R('v4', '#h2')]] }),
      ), 'r55'),
    en: `The correction. On Tailwind three, layers are stripped and specificity decides: rich-content wins at ${CO.h2}. On Tailwind four, real layers are compared before specificity: text-3xl wins at ${V4.h2}. Re-check this before upgrading.` },
  { t: 'What base is really for — and its trap', body: two(D(css(BASE, { sm: true }),
      box('The first two: ideal base content', 'Document-level defaults that every page wants: variables and the body font.', 'xanh')),
    D(B('comp', { url: 'h1 with no class · ' + CO.h1, h: 190, w: 440, mark: [[...R('comp', '#h1')]] }),
      box('The third is the trap', `Every <code>&lt;h1&gt;</code> is now ${CO.h1}, a style nobody asked for. Utilities override base easily, but removing it later is a <b>whole-site</b> visual change.`, 'do2')), 'r55'),
    en: `What base is for: variables and the body font are ideal. Styling h1 globally is the trap: every heading becomes ${CO.h1}, and removing it later is a whole-site visual change.` },
  { t: 'Trap — promoting a component to utilities so it "wins"', body: two(D(
      box('It works…', 'The class now beats the utilities it used to lose to.', 'lam'),
      box('…and inverts the relationship you wanted', `No utility can override it. Measured: <code>p-2</code> lost, padding stayed <b>${UT.pad}</b>. Every call site that needs a variant reaches for <code>!</code> or an arbitrary value.`, 'do2')),
    D(box('The escalation ladder, from another direction', 'Lesson 3.5 built the ladder to avoid exactly this: resolve, merge, check layers, and only then <code>!important</code>.', 'lam'),
      box('If a component keeps LOSING', 'The answer is almost never "raise its layer". Something else has higher specificity, and on Tailwind 3 a layer cannot fix that.', 'xanh')), 'r46'),
    en: 'The trap: moving a component into utilities so it wins. It works, and it inverts the relationship: no utility can override it, so every call site reaches for important. If a component keeps losing, look for higher specificity elsewhere.' },
  { t: 'In real life — and at work', body: two(D(box('Every day', 'A kitchen: the house recipe (base), the dish of the day (components), the customer\'s "no onions" (utilities). The note from the customer must win over the dish, never the reverse.', 'lam'),
      box('At work', 'Code review rule: a new class in <code>@layer utilities</code> needs a reason. A <code>.card</code> there is a bug report waiting to happen.', 'xanh')),
    D(box('Before upgrading Tailwind 3 → 4', 'Search for descendant rules inside <code>@layer components</code>. On 4 they start losing to utilities. Screenshot the pages that use them before and after.', 'do2'),
      box('One command for the audit', `${c("grep -n '^@layer' src/app/globals.css")} — then read what sits in each block against the four questions.`, 'xanh')), 'r46'),
    en: 'In real life, a kitchen: house recipe, dish of the day, and the customer note that must win. At work: a class in utilities needs a reason. Before upgrading to Tailwind four, find descendant rules inside components.' },
  { t: 'Key terms of this lesson', body: `<div style="display:flex;flex-wrap:wrap;gap:12px">${[
      kw('base', 'bare-element defaults'), kw('components', 'named classes utilities override'), kw('utilities band', 'your single-purpose helpers'), kw('who overrides whom', 'what the order states'),
      kw('composable', 'adjustable by a utility'), kw('a wall', 'nothing can override it'), kw('decision tree', 'utility? base? component? helper?'), kw('layer vs specificity', 'v3: tie only · v4: layer first'),
    ].join('')}</div>`, to: true,
    en: 'Key terms: base; components; the utilities band; who overrides whom; composable; a wall; the decision tree; and layer versus specificity.' },
  { t: 'Your turn — and what to keep', body: two(steps([
      `List your layer blocks: ${c("grep -n '^@layer' globals.css")}`,
      'Run each rule through the four questions',
      'Find any component class sitting in <code>@layer utilities</code> — try overriding it with a utility',
      'On Tailwind 4: test one descendant rule inside components against a utility',
    ]), box('Keep these', '<ul><li>base → components → utilities = who overrides whom</li><li>Not sure? <code>@layer components</code></li><li>A component in utilities is a wall</li><li>Tailwind 3: layers matter only on a tie</li><li>Tailwind 4: layer order beats specificity</li></ul>', 'lam'), ''),
    en: 'Your turn: list your layer blocks, run each rule through the four questions, look for components hiding in utilities, and on Tailwind four test a descendant rule. Keep: the order states who overrides whom.' },
];
export const slides = lamDeck({ chuong: 'Chapter 7 — @layer, and the mechanism it actually is', bai: '7.3' }, S);
