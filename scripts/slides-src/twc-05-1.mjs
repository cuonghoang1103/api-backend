/*DU_LIEU*/
const DU_LIEU = {
 "t5-1:ab": "$ npx tailwindcss -c a.config.js -i in.css -o a.css 2>&1 | tail -1; grep -oE '^\\.[a-z0-9-]+' a.css | tr '\\n' ' '; echo; echo \"A (extend): $(grep -c '^\\.' a.css) quy tac\"\nDone in 106ms.\n.p-4 .p-brand .text-brand .text-red-500 \nA (extend): 4 quy tac\n$ npx tailwindcss -c b.config.js -i in.css -o b.css 2>&1 | tail -1; grep -oE '^\\.[a-z0-9-]+' b.css | tr '\\n' ' '; echo; echo \"B (thay the): $(grep -c '^\\.' b.css) quy tac\"\nDone in 71ms.\n.p-brand .text-brand \nB (thay the): 2 quy tac",
 "t5-1:file:the.html": "<div class=\"p-4 p-brand text-red-500 text-brand text-gray-500\"></div>\n",
 "t5-1:file:a.config.js": "module.exports = { content: ['./the.html'], corePlugins: { preflight: false },\n  theme: { extend: { spacing: { brand: '7px' }, colors: { brand: '#123456' } } } };\n",
 "t5-1:file:b.config.js": "module.exports = { content: ['./the.html'], corePlugins: { preflight: false },\n  theme: { spacing: { brand: '7px' }, colors: { brand: '#123456' } } };\n",
 "t5-1:file:in.css": "@tailwind utilities;\n",
 "t5-1:gray": "$ npx tailwindcss -c g.config.js -i in.css -o g.css 2>&1 | tail -1; tr -d '\\n' < g.css | grep -oE '\\.text-[a-z]+-[0-9]+ \\{[^}]*\\}' | sed -E 's/ *--tw-text-opacity: 1; *//; s/ \\/ var[^)]*\\)//; s/  +/ /g'\nDone in 110ms.\n.text-gray-50 {color: rgb(250 250 240)}\n.text-gray-500 {color: rgb(107 114 128)}\n.text-gray-950 {color: rgb(3 7 18)}\n.text-red-500 {color: rgb(239 68 68)}",
 "t5-1:file:g.html": "<p class=\"text-gray-50 text-gray-500 text-gray-950 text-red-500\"></p>\n",
 "t5-1:file:g.config.js": "module.exports = { content: ['./g.html'], corePlugins: { preflight: false },\n  theme: { extend: { colors: { gray: { 50: '#fafaf0' } } } } };\n",
 "t5-1:gray2": "$ npx tailwindcss -c g2.config.js -i in.css -o g2.css 2>&1 | tail -1; echo \"$(grep -oE '^\\.text-[a-z0-9-]+' g2.css | tr '\\n' ' ')\"; grep -q '^\\.text-gray-500' g2.css || echo \"=> text-gray-500 MAT: ho gray bi thay bang MOT mau\"\nDone in 97ms.\n.text-red-500 \n=> text-gray-500 MAT: ho gray bi thay bang MOT mau",
 "t5-1:file:g2.config.js": "module.exports = { content: ['./g.html'], corePlugins: { preflight: false },\n  theme: { extend: { colors: { gray: '#888888' } } } };\n",
 "t5-1:dem": "$ npx tailwindcss -c all.config.js -i in.css -o all.css 2>&1 | tail -1; node dem.cjs all.css\nDone in 166ms.\n96 lop tu MOT khoa spacing.brand: .-inset-brand .inset-brand .-inset-x-brand .-inset-y-brand .inset-x-brand .inset-y-brand .-bottom-brand .-end-brand .-left-brand .-right-brand .-start-brand .-top-brand .bottom-brand .end-brand …",
 "t5-1:file:dem.cjs": "// dem.cjs — mot khoa them vao spacing sinh BAO NHIEU lop? So lop co chu \"brand\" trong CSS dung du moi tien ich.\nconst fs = require('node:fs');\nconst css = fs.readFileSync(process.argv[2], 'utf8');\nconst lop = [...new Set(css.match(/^\\.[^ {,:]*brand[^ {,]*/gm) || [])];\nconsole.log(lop.length + ' lop tu MOT khoa spacing.brand:', lop.slice(0, 14).join(' '), '…');\n",
 "t5-1:file:all.config.js": "module.exports = { content: [{ raw: 'x', extension: 'html' }], safelist: [{ pattern: /-brand$/ }], corePlugins: { preflight: false },\n  theme: { extend: { spacing: { brand: '7px' } } } };\n",
 "t5-1:ham": "$ npx tailwindcss -c h.config.js -i in.css -o h.css 2>&1 | tail -1; tr -d '\\n' < h.css | grep -oE '\\.max-h-[^{]*\\{[^}]*\\}' | sed 's/  */ /g'\nDone in 138ms.\n.max-h-4 { max-height: 1rem}\n.max-h-brand { max-height: 7px}\n.max-h-screen-1\\/2 { max-height: 50vh}",
 "t5-1:file:h.html": "<div class=\"max-h-4 max-h-screen-1/2 max-h-brand\"></div>\n",
 "t5-1:file:h.config.js": "module.exports = { content: ['./h.html'], corePlugins: { preflight: false },\n  theme: { extend: { spacing: { brand: '7px' },\n    maxHeight: ({ theme }) => ({ ...theme('spacing'), 'screen-1/2': '50vh' }) } } };\n",
 "t5-1:co": "$ npx tailwindcss -c c.config.js -i in.css -o c.css 2>&1 | tail -1; tr -d '\\n' < c.css | grep -oE '\\.text-[^{]*\\{[^}]*\\}' | sed 's/  */ /g'\nDone in 108ms.\n.text-\\[11px\\] { font-size: 11px}\n.text-xxs { font-size: 11px; line-height: 16px}",
 "t5-1:file:c.html": "<p class=\"text-xxs text-[11px]\"></p>\n",
 "t5-1:file:c.config.js": "module.exports = { content: ['./c.html'], corePlugins: { preflight: false },\n  theme: { extend: { fontSize: { xxs: ['11px', { lineHeight: '16px' }] } } } };\n",
 "t5-1:v4": "$ npx @tailwindcss/cli -i a.css -o oa.css 2>&1 | tail -1; grep -oE '^\\.[a-z0-9-]+' oa.css | tr '\\n' ' '; echo; echo \"v4 them vao: $(grep -cE '^\\.[a-z]' oa.css) quy tac\"\nDone in 32ms\n.p-4 .p-brand .text-brand .text-gray-500 .text-red-500 \nv4 them vao: 5 quy tac\n$ npx @tailwindcss/cli -i b.css -o ob.css 2>&1 | tail -1; grep -oE '^\\.[a-z0-9-]+' ob.css | tr '\\n' ' '; echo; echo \"v4 --*: initial: $(grep -cE '^\\.[a-z]' ob.css) quy tac\"\nDone in 28ms\n.p-brand .text-brand \nv4 --*: initial: 2 quy tac",
 "t5-1:file:a.css": "@import \"tailwindcss/utilities.css\" source(none);\n@source \"./the.html\";\n@import \"tailwindcss/theme.css\";\n@theme { --spacing-brand: 7px; --color-brand: #123456; }\n",
 "t5-1:file:b.css": "@import \"tailwindcss/utilities.css\" source(none);\n@source \"./the.html\";\n@import \"tailwindcss/theme.css\";\n@theme { --spacing: initial; --spacing-*: initial; --color-*: initial; --spacing-brand: 7px; --color-brand: #123456; }\n",
 "t5-1:kho": "$ ./tsx doc-config.mts\ntheme (ngoài extend): (không có)\ntheme.extend: 8 khoá — spacing, colors, backgroundImage, fontFamily, animation, keyframes, perspective, boxShadow\n  spacing      CÓ {\"4.5\":\"1.125rem\",\"5.5\":\"1.375rem\"}\n  fontSize     không có\n  screens      không có\n  borderRadius không có\nhọ màu trong extend.colors: 15\n$ cd kho && grep -rhoE 'text-\\[1[01]px\\]' src --include=*.tsx | sort | uniq -c | sort -rn\n   1552 text-[11px]\n    693 text-[10px]\n$ git --git-dir ~/cuongthai-build/repo.git log --all -S\"'4.5': '1.125rem'\" --format='%h %ad %s' --date=short -- frontend/tailwind.config.ts | cut -c1-90\nae9c8b38f 2026-11-14 fix(web): Tailwind 3 thiếu khe spacing 4.5/5.5 — 16 lớp w/h-4.5, 5.5 ",
 "t5-1:trang": "$ npx tailwindcss -c ta.config.js -i pre.css -o ta.css 2>&1 | tail -1; echo \"extend: $(grep -c '^\\.' ta.css) quy tac\"\nDone in 113ms.\nextend: 28 quy tac\n$ npx tailwindcss -c tb.config.js -i pre.css -o tb.css 2>&1 | tail -1; echo \"theme.colors: $(grep -c '^\\.' tb.css) quy tac\"; for c in bg-slate-100 bg-white text-slate-900 text-slate-500 text-white text-red-500 bg-brand; do grep -q \"^\\.$c \" tb.css && echo \"  co   .$c\" || echo \"  MAT  .$c\"; done\nDone in 91ms.\ntheme.colors: 20 quy tac\n  MAT  .bg-slate-100\n  MAT  .bg-white\n  MAT  .text-slate-900\n  MAT  .text-slate-500\n  MAT  .text-white\n  MAT  .text-red-500\n  co   .bg-brand",
 "t5-1:file:the-a.html": "<!doctype html><html><head><meta charset=\"utf-8\"><link rel=\"stylesheet\" href=\"ta.css\"></head>\n<body class=\"m-0 bg-slate-100 p-6 font-sans\"><div class=\"mx-auto max-w-md rounded-xl bg-white p-6 shadow-lg\">\n<h2 class=\"text-xl font-bold text-slate-900\">Đơn hàng #1042</h2>\n<p class=\"mt-2 text-sm text-slate-500\">Giao trong 2 ngày · 3 món</p>\n<div class=\"mt-4 flex gap-3\"><button class=\"rounded-lg bg-brand px-4 py-2 font-semibold text-white\">Thanh toán</button>\n<button class=\"rounded-lg border border-slate-300 px-4 py-2 text-slate-700\">Huỷ</button></div>\n<p class=\"mt-4 text-sm text-red-500\">Còn 1 món sắp hết hàng</p></div></body></html>\n",
 "t5-1:file:ta.config.js": "module.exports = { content: ['./the-a.html'],\n  theme: { extend: { colors: { brand: '#7c3aed' } } } };\n",
 "t5-1:file:tb.config.js": "module.exports = { content: ['./the-a.html'],\n  theme: { colors: { brand: '#7c3aed' } } };\n",
 "t5-1:file:pre.css": "@tailwind base;\n@tailwind utilities;\n",
 "anh-twc-5-1:extend": {
  "url": "http://127.0.0.1:20151/c51/the-a.html",
  "vp": [
   560,
   300
  ],
  "rect": {
   "button": [
    80,
    120,
    121,
    42
   ],
   "p.text-red-500": [
    80,
    178,
    400,
    20
   ]
  },
  "console": [],
  "ketQua": {
   "s": "[[\"H2\",\"rgb(15, 23, 42)\",\"rgba(0, 0, 0, 0)\"],[\"P\",\"rgb(100, 116, 139)\",\"rgba(0, 0, 0, 0)\"],[\"BUTTON\",\"rgb(255, 255, 255)\",\"rgb(124, 58, 237)\"],[\"BUTTON\",\"rgb(51, 65, 85)\",\"rgba(0, 0, 0, 0)\"],[\"P\",\"rgb(239, 68, 68)\",\"rgba(0, 0, 0, 0)\"]]"
  }
 },
 "anh-twc-5-1:thaythe": {
  "url": "http://127.0.0.1:20151/c51/the-b.html",
  "vp": [
   560,
   300
  ],
  "rect": {
   "button": [
    80,
    120,
    121,
    42
   ],
   "p:last-of-type": [
    80,
    178,
    400,
    20
   ]
  },
  "console": [],
  "ketQua": {
   "s": "[[\"H2\",\"rgb(0, 0, 0)\",\"rgba(0, 0, 0, 0)\"],[\"P\",\"rgb(0, 0, 0)\",\"rgba(0, 0, 0, 0)\"],[\"BUTTON\",\"rgb(0, 0, 0)\",\"rgb(124, 58, 237)\"],[\"BUTTON\",\"rgb(0, 0, 0)\",\"rgba(0, 0, 0, 0)\"],[\"P\",\"rgb(0, 0, 0)\",\"rgba(0, 0, 0, 0)\"]]"
  }
 }
};
/*HET_DU_LIEU*/
import { lamDeck, tsx, css, tn, br, box, two, steps, kw, c, cmp, meter } from './_twc-en.mjs';

export const deck = { key: 'twc-05-1', code: 'TWC 5.1', title: 'extend ADDS; theme REPLACES', sub: 'Chapter 5 · Lesson 5.1' };
const O = (k) => { const v = DU_LIEU[`t5-1:${k}`]; if (v === undefined) throw new Error('thiếu ' + k); return v; };
const A = (k) => { const v = DU_LIEU[`anh-twc-5-1:${k}`]; if (!v) throw new Error('thiếu ảnh ' + k); return v; };
const D = (...a) => `<div>${a.join('')}</div>`;
const doan = (k, dau) => { const ls = O(k).split('\n'); const i = ls.findIndex((l) => l.startsWith('$ ') && l.includes(dau)); if (i < 0) throw new Error('không thấy ' + dau + ' trong ' + k); const r = []; for (let j = i + 1; j < ls.length && !ls[j].startsWith('$ '); j++) r.push(ls[j]); return r; };
const B = (ten, o) => br('twc-05-1', ten, { vp: 560, ...o });
const V3 = 'terminal — home lab · Node 22.22.2 · Tailwind 3.4.19 (real)', V4 = 'terminal — home lab · Node 22.22.2 · Tailwind 4.3.5 (real)', KHO = 'frontend/ of cuongthai.com · 17/11/2026 (real)';
const trim = (ls) => ls.filter((l) => !/^Done in/.test(l));

// ── số đo (chạy thật t5-1 · máy nhà 17/11/2026)
const RA = trim(doan('ab', 'a.config.js')), RB = trim(doan('ab', 'b.config.js'));
const GR = trim(doan('gray', 'g.config.js')), GR2 = trim(doan('gray2', 'g2.config.js'));
const DEM = trim(doan('dem', 'all.config.js'))[0];
const HAM = trim(doan('ham', 'h.config.js')), CO = trim(doan('co', 'c.config.js'));
const V4A = trim(doan('v4', 'a.css -o oa.css')), V4B = trim(doan('v4', 'b.css -o ob.css'));
const CFG = doan('kho', 'doc-config'), DEMK = doan('kho', 'grep -rhoE'), LOG = doan('kho', 'repo.git log')[0];
const TA = trim(doan('trang', 'ta.config.js'))[0], TB = trim(doan('trang', 'tb.config.js'));
const n11 = +DEMK[0].trim().split(/\s+/)[0], n10 = +DEMK[1].trim().split(/\s+/)[0], nTong = n11 + n10;
const nDem = +DEM.split(' ')[0];
const SA = JSON.parse(A('extend').ketQua.s), SB = JSON.parse(A('thaythe').ketQua.s);
if (!RA.at(-1).includes('4 quy tac') || !RB.at(-1).includes('2 quy tac')) throw new Error('A/B đổi');
if (!GR.join(' ').includes('.text-gray-500 {color: rgb(107 114 128)}')) throw new Error('gray đổi');
if (!GR2.at(-1).includes('MAT')) throw new Error('gray2 đổi');
if (!V4A.at(-1).includes('5 quy tac') || !V4B.at(-1).includes('2 quy tac')) throw new Error('v4 đổi');
if (!CFG[1].includes('8 khoá') || !CFG[2].includes('spacing      CÓ') || !LOG.startsWith('ae9c8b38f 2026-11-14')) throw new Error('kho đổi');
if (SB[4][1] !== 'rgb(0, 0, 0)' || SA[4][1] !== 'rgb(239, 68, 68)') throw new Error('Chromium đổi');
const vn = (n) => n.toLocaleString('en-US');

const CFG_A = `// A — INSIDE extend
theme: { extend: {
  spacing: { brand: '7px' },
  colors:  { brand: '#123456' },
} }`;
const CFG_B = `// B — DIRECTLY on theme
theme: {
  spacing: { brand: '7px' },
  colors:  { brand: '#123456' },
}`;

export const S = [
  { cover: true, nhan: 'Chapter 5 · Lesson 5.1', t: 'extend ADDS;<br>theme REPLACES', sub: 'The config has two places to put a custom value. They differ by ONE level of nesting — and that is the difference between adding a class and silently deleting the whole default scale',
    en: 'Lesson five point one opens chapter five, configuration. The config has two places to put a custom value, one level of nesting apart, and that level is the difference between adding a class and deleting the whole default scale.' },
  { t: 'What you will take away from this lesson', to: true, giua: true, body: `<ul>
    <li>The measurement: same markup, one keyword apart ⇒ <b>4</b> rules vs <b>2</b></li>
    <li>Why the break looks like "the whole app lost its styles" — and why you check the <b>diff</b> first</li>
    <li>When replacing IS right: a closed design system, and <code>screens</code></li>
    <li>This repo's real config: <b>8</b> extend keys, and the absence that costs <b>${vn(nTong)}</b> escapes</li>
    <li>Keys worth knowing, functions, and the merge-depth trap — <b>measured</b>, and Tailwind 4's <code>@theme</code></li></ul>`,
    en: `Five takeaways: the measurement, four rules versus two; why the break looks like the whole app lost its styles; when replacing is right; this repo's real config and the missing key that costs ${nTong} escapes; and the keys, functions, merge-depth trap and Tailwind four.` },
  { t: 'The measurement: one keyword apart', body: two(D(tsx(CFG_A, { sm: true }), tsx(CFG_B, { sm: true }), `<p style="margin:10px 0 0">Markup: <code>&lt;div class="p-4 p-brand text-red-500 text-brand"&gt;</code></p>`),
    D(tn(['$ npx tailwindcss -c a.config.js -i in.css -o a.css', ...RA, '$ npx tailwindcss -c b.config.js -i in.css -o b.css', ...RB].join('\n'), { fs: 16, wrap: 58, title: V3 }),
      box('B builds successfully — and two classes are gone', '<code>p-4</code> and <code>text-red-500</code> vanish. No error, no warning. The build is green.', 'do2')), 'r46'),
    en: 'The measurement. Same markup, same custom values, one keyword apart. Config A, inside extend, gives four rules. Config B, directly on theme, gives two: p-4 and text-red-500 are gone. No error, no warning, the build is green.' },
  { t: 'Why: "IS this object" vs "MERGE these in"', body: two(D(cmp(['you write', 'Tailwind reads it as', 'spacing scale after'], [['<code>theme.spacing = { brand }</code>', 'the spacing scale <b>IS</b> this object', '<b>1</b> key — the other 34 no longer exist'], ['<code>theme.extend.spacing = { brand }</code>', '<b>merge</b> these into the default scale', '35 defaults + <code>brand</code>']], { hl: [0] }),
      meter([['default spacing keys', 35, '#64748b'], ['after extend', 36, '#0891b2'], ['after theme.spacing', 1, '#dc2626']], { w: 600, nhan: 250, don: 'keys', fs: 17 })),
    D(box('The build succeeds', 'Your NEW class works — that is the part you check.', 'lam'), box('Everything else breaks elsewhere', 'In components you never touched, all at once. The symptom reads as "the whole app lost its styles" — people go debugging PostCSS or content globs instead of a <b>one-word</b> config change.', 'do2'),
      box('Rule', 'Something styled broke everywhere at once? <b>Read the diff of the config first</b>.', 'xanh')), 'r64'),
    en: 'Why. theme dot spacing means the spacing scale is this object: one key, and the other thirty-four no longer exist. extend means merge these in. The build succeeds and your new class works, while everything else breaks elsewhere. Read the config diff first.' },
  { t: 'What it looks like in Chromium — the same card, two configs', body: D(two(B('extend', { url: '127.0.0.1:20151/c51/the-a.html · extend.colors', h: 195, w: 540 }), B('thaythe', { url: '127.0.0.1:20151/c51/the-b.html · theme.colors', h: 195, w: 540 })),
    two(tn(['$ npx tailwindcss -c tb.config.js …   # theme.colors.brand', ...TB].join('\n'), { fs: 13, wrap: 56, title: V3 }),
      box('Read it', `Only <code>bg-brand</code> survives. Button text falls back to <code>${SB[2][1]}</code> on violet, the warning loses its red, the page background is gone. One word in the config — every component changed.`, 'do2'), 'r64')),
    en: `What it looks like in Chromium. The same order card with brand colour in extend, then in theme dot colors. Replacing removes every default colour: only bg-brand survives, button text turns black on violet, and the red warning becomes plain black.` },
  { t: 'When replacing IS right', body: two(cmp(['case', 'what you want', 'use'], [['a <b>closed</b> design system', 'exactly 9 colours; a 10th is a mistake', '<code>theme.colors</code> — <code>bg-emerald-400</code> stops existing'], ['<b>breakpoints</b>', 'exactly YOUR 4 screens, not yours + Tailwind\'s 5', '<code>theme.screens</code> — replacing is normal here'], ['everything else', 'your values PLUS the defaults', '<code>theme.extend.*</code>']], { hl: [2] }),
    D(box('The constraint is the point', 'With replace, an off-palette colour is not a review comment — it is a class that simply does not exist. The mistake becomes visible at build time.', 'xanh'),
      box('Why extend is a separate key', 'Merging is what you almost always want, so it gets its own key. The explicit nesting is what makes the <b>destructive</b> version deliberate.', 'lam')), 'r64'),
    en: 'When replacing is right. A closed design system with exactly nine colours: replacing theme colors turns a tenth colour into a class that does not exist. And breakpoints, where teams want exactly their own four. Everything else: extend.' },
  { t: 'What this repo does — measured', body: two(D(tn(['$ tsx doc-config.mts   # imports the REAL tailwind.config.ts', ...CFG, '$ git log --all -S"\'4.5\': \'1.125rem\'" -- frontend/tailwind.config.ts', LOG].join('\n'), { fs: 14, wrap: 64, title: KHO })),
    D(box('8 extend keys, all under extend', 'August 2026: 7 keys and no <code>spacing</code>. Since <b>14/11/2026</b> there is one: <code>4.5</code> and <code>5.5</code> — the fix for lesson 1.1\'s bug (16 classes like <code>w-4.5</code> generated nothing in Tailwind 3).', 'lam'),
      box('Three absences', '<code>fontSize</code>, <code>screens</code>, <code>borderRadius</code>: the defaults are taken as-is. Read the absence against chapter 1 — next slide.', 'xanh')), 'r64'),
    en: 'What this repo does, measured by importing the real config. Eight extend keys, all under extend. In August there were seven and no spacing; on November fourteenth a spacing key was added: the fix for the w-4.5 bug from lesson one point one.' },
  { t: 'The cost of a missing key: fontSize', body: two(D(tn(["$ grep -rhoE 'text-\\[1[01]px\\]' src --include=*.tsx | sort | uniq -c", ...DEMK].join('\n'), { fs: 14, wrap: 52, title: KHO }),
      meter([['text-[11px]', n11, '#dc2626'], ['text-[10px]', n10, '#f97316']], { w: 480, nhan: 150, don: 'uses', fs: 17 }),
      box('Not a habit — a gap', '<code>text-[12px]</code> equals <code>text-xs</code>, so it is a habit. <code>11px</code> and <code>10px</code> have NO class in the scale: every one of them is a forced escape.', 'lam')),
    D(tn(["// extend.fontSize — a size that CARRIES its line-height", "$ npx tailwindcss -c c.config.js …", ...CO].join('\n'), { fs: 15, wrap: 60, title: V3 }),
      box(`${vn(nTong)} escapes — the price of one omission`, `The scale bottoms out at 12px (lesson 1.2). The config extends 8 things and not <code>fontSize</code>. The fix is about <b>four lines</b>; August 2026 counted 1,398 — the number grew while the gap stayed open.`, 'do2')), 'r46'),
    en: `The cost of a missing key. The repo now has ${n11} uses of text-11px and ${n10} of text-10px, ${nTong} escapes in total, because the font-size scale stops at twelve pixels and nobody extended it. Four lines would close it, and a named size can carry its own line-height.` },
  { t: 'Keys worth knowing exist', body: two(cmp(['key', 'what to know'], [['<code>colors</code>', 'nested object (<code>bg-brand-500</code>), flat string, or a <b>CSS variable</b> (chapter 6)'], ['<code>spacing</code>', 'feeds padding, margin, gap, width, height, inset… from <b>one</b> definition'], ['<code>fontSize</code>', 'a string or a tuple <code>[size, { lineHeight, letterSpacing }]</code>'], ['<code>screens</code>', 'one of the few keys teams usually REPLACE'], ['<code>animation</code> + <code>keyframes</code>', 'always a pair — keyframes = the motion, animation = its timing (lesson 5.4)']], { hl: [1] }),
    D(tn(['$ node dem.cjs all.css   # every class generated from spacing.brand', DEM].join('\n'), { fs: 14, wrap: 58, title: V3 }),
      box(`One key ⇒ ${nDem} classes`, 'That is why <code>spacing</code> is the highest-leverage extension — and why replacing it breaks the most.', 'xanh')), 'r64'),
    en: `Keys worth knowing. colors, which can even be CSS variables. spacing, which feeds padding, margin, gap, width and more: one key here generated ${nDem} classes, measured. fontSize, a string or a tuple with line-height. screens, usually replaced. And animation with keyframes, always a pair.` },
  { t: 'Functions: values that depend on other values', body: two(tsx(`extend: {
  spacing: { brand: '7px' },
  // reuse the spacing scale
  maxHeight: ({ theme }) => ({
    ...theme('spacing'),
    'screen-1/2': '50vh',
  }),
}`, { sm: true }), D(tn(['$ npx tailwindcss -c h.config.js …', ...HAM].join('\n'), { fs: 16, wrap: 56, title: V3 }),
      box('One source of truth', 'Hard-coding <code>2rem</code> in three config keys means a scale change silently misses two. The function form reads the resolved theme — <code>max-h-brand</code> follows <code>spacing.brand</code> automatically.', 'xanh'),
      box('Tailwind 4 equivalent', 'Theme values are CSS variables, so any value can simply read another: <code>--x: calc(var(--spacing) * 30)</code>. No function form needed.', 'lam')), 'r46'),
    en: 'Functions. A config key can be a function that receives the resolved theme. Here max height reuses the spacing scale plus one extra value: max-h-4, max-h-brand and max-h-screen-half all exist. One source of truth instead of three hard-coded copies.' },
  { t: 'The merge-depth trap — an easy mistake, measured', body: two(D(tsx(`extend: { colors: { gray: { 50: '#fafaf0' } } }`, { sm: true }), tn(['$ npx tailwindcss -c g.config.js …', ...GR].join('\n'), { fs: 15, wrap: 58, title: V3 }),
      tsx(`extend: { colors: { gray: '#888888' } }   // a STRING`, { sm: true }), tn(['$ npx tailwindcss -c g2.config.js …', ...GR2].join('\n'), { fs: 15, wrap: 58, title: V3 })),
    D(box('Easy mistake: "extending gray REPLACES the whole family"', 'Measured on 3.4.19: <b>false</b>. <code>gray-50</code> takes your value; <code>gray-500</code> and <code>gray-950</code> keep the defaults (<code>rgb(107 114 128)</code>). Object values are merged <b>deeply</b>.', 'do2'),
      box('What DOES replace a family', 'Giving the family a different <b>shape</b>: a string instead of an object. Then <code>gray-500</code> disappears — the family is one colour now. Same in <code>theme.colors</code> (no extend): every family not listed is gone.', 'xanh')), 'r46'),
    en: 'The merge-depth trap, measured. It is easy to believe that extending gray replaces the whole family. On Tailwind three point four point nineteen that is false: gray-50 takes your value, gray-500 keeps the default. What does replace a family is a different shape: a string instead of an object.' },
  { t: 'Tailwind 4: the same two moves, in CSS', body: two(D(css(`/* add — like extend */
@theme {
  --spacing-brand: 7px;
  --color-brand: #123456;
}

/* replace — reset a namespace first */
@theme {
  --spacing: initial;
  --spacing-*: initial;
  --color-*: initial;
  --spacing-brand: 7px;
  --color-brand: #123456;
}`, { sm: true })), D(tn(['$ npx @tailwindcss/cli -i a.css -o oa.css', ...V4A, '$ npx @tailwindcss/cli -i b.css -o ob.css', ...V4B].join('\n'), { fs: 15, wrap: 56, title: V4 }),
      box('No extend key — and the destructive move is still explicit', 'In v4 every <code>@theme</code> variable ADDS. To replace, you must write <code>--color-*: initial</code>. The asterisk-reset is today\'s "theme without extend" — grep for it in review.', 'lam')), 'r46'),
    en: 'Tailwind four does the same two moves in CSS. Every theme variable adds, like extend: five rules. To replace, you reset a namespace with dash dash color star colon initial: two rules. The destructive move is still explicit, so grep for initial in review.' },
  { t: 'In real life — and the attacker\'s view', body: two(D(box('Every day', 'A restaurant asks to "add our special" to the menu. One cook <b>adds a page</b>; another <b>replaces the whole menu</b> with a single page that lists the special. Both say "done" — only one kitchen still sells soup.', 'lam'),
      box('At work', 'A teammate\'s PR moves <code>colors</code> out of <code>extend</code> to "tidy up". CI is green; the next morning every page is black-on-white. First command: <code>git diff HEAD~1 -- tailwind.config.*</code>.', 'xanh')),
    D(box('The attacker\'s view: the config is CODE', '<code>tailwind.config.js</code> is executed by Node at <b>every build</b>, with your environment and secrets. So are plugins you <code>require()</code>.', 'do2'),
      box('Real incidents', '<b>event-stream (2018)</b>: a hijacked npm package shipped code that stole Bitcoin wallets from one app\'s build. <b>ua-parser-js (Oct 2021)</b>: three malicious versions installed a crypto-miner and password stealer on install.', 'do2'),
      box('Defence you can do', 'Commit the lockfile, install with <code>npm ci</code>, review config/plugin diffs like code, never run a config copied from a chat without reading it.', 'xanh')), 'r46'),
    en: 'In real life: one cook adds a page to the menu, another replaces the menu with a single page. The attacker view: the config is code that Node runs at every build. The event-stream package in twenty eighteen and ua-parser-js in twenty twenty-one show what hijacked dependencies do. Lock and review.' },
  { t: 'Key terms of this lesson', body: `<div style="display:flex;flex-wrap:wrap;gap:12px">${[
      kw('theme.extend.x', 'MERGE into the default scale'), kw('theme.x', 'REPLACE the scale with this object'), kw('closed design system', 'replacing on purpose'), kw('screens', 'the key teams usually replace'),
      kw('fontSize tuple', '[size, { lineHeight }]'), kw('theme() function', 'build on the resolved scale'), kw('deep merge', 'object families merge; a string replaces'), kw('@theme / --x-*: initial', 'Tailwind 4: add / reset'),
    ].join('')}</div>`, to: true,
    en: 'Key terms: theme extend merges; theme replaces; a closed design system; screens; the fontSize tuple; the theme function; deep merge; and in Tailwind four, the at-theme block and the initial reset.' },
  { t: 'Your turn — and what to keep', body: two(steps([
      `Open your config: is every key under ${c('extend')}? List the ones that are not, and say why`,
      `Build A/B yourself: move ${c('colors')} out of extend and count rules`,
      `Count your font-size escapes: ${c("grep -rhoE 'text-\\[[0-9]+px\\]' src | sort | uniq -c")}`,
      'Add one named size with its own line-height and replace the top escape',
    ]), box('Keep these', '<ul><li><code>extend</code> merges, <code>theme</code> replaces</li><li>Styles broke everywhere ⇒ read the config diff first</li><li>Replace only on purpose: closed palette, screens</li><li>Object families merge deeply; a different shape replaces</li></ul>', 'lam'), ''),
    en: 'Your turn: check every key of your config is under extend, build A and B and count rules, count your font-size escapes, and add one named size. Keep: extend merges, theme replaces; read the config diff first; replace only on purpose.' },
];
export const slides = lamDeck({ chuong: 'Chapter 5 — Configuration: extend, replace, and what it costs', bai: '5.1' }, S);
