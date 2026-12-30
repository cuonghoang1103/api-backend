/**
 * twc-06-2 — Tailwind CSS · Chương 6 · Bài 6.2 "Bẫy alpha-value: 91 lớp KHÔNG hề tồn tại" (bài web tw-6-2-bay-alpha). Soạn máy nhà 18/11/2026 (bu1).
 * Số đo THẬT: scratchpad/twc/demo/t6-2.txt (Tailwind 3.4.19 / 4.3.5, cấu hình THẬT của kho) + anh.mjs (Chromium) — đóng băng bằng dong.mjs.
 */
/*DU_LIEU*/
const DU_LIEU = {
 "t6-2:do": "$ npx tailwindcss -c do.config.js -i in.css -o do.css 2>&1 | tail -1; tr -d '\\n' < do.css | grep -oE '\\.bg-[^{]*\\{[^}]*\\}' | sed 's/  */ /g'; echo \"4 lop trong HTML -> $(grep -c '^\\.' do.css) quy tac\"; grep -q 'bg-naive\\\\/50' do.css || echo \"# .bg-naive/50 — KHONG CO\"\nDone in 156ms.\n.bg-naive { background-color: var(--c-naive)}\n.bg-smart { --tw-bg-opacity: 1; background-color: rgb(var(--c-smart) / var(--tw-bg-opacity, 1))}\n.bg-smart\\/50 { background-color: rgb(var(--c-smart) / 0.5)}\n4 lop trong HTML -> 3 quy tac\n# .bg-naive/50 — KHONG CO",
 "t6-2:file:do.html": "<div class=\"bg-naive bg-naive/50 bg-smart bg-smart/50\"></div>\n",
 "t6-2:file:do.config.js": "module.exports = { content: ['./do.html'], corePlugins: { preflight: false },\n  theme: { extend: { colors: {\n    naive: 'var(--c-naive)',                        // cach hien nhien\n    smart: 'rgb(var(--c-smart) / <alpha-value>)',   // cach tai lieu ghi\n  } } } };\n",
 "t6-2:file:in.css": "@tailwind utilities;\n",
 "t6-2:kho": "$ grep -rhoE '\\b(bg|text|border|ring)-(text-(primary|secondary|muted)|cat-[a-z]+-[a-z]+)/[0-9]+' src --include=*.tsx | sort | uniq -c | sort -rn\n     20 text-text-muted/60\n     14 text-text-muted/30\n     11 text-text-muted/70\n     10 text-text-muted/40\n      9 text-text-muted/50\n      1 text-text-primary/70\n      1 text-text-muted/80\n      1 ring-cat-ai-icon/40\n      1 border-text-muted/40\n      1 bg-text-muted/40\n      1 bg-cat-ai-icon/10\n$ echo \"tong (cung regex bai web): $(grep -rhoE '\\b(bg|text|border|ring)-(text-(primary|secondary|muted)|cat-[a-z]+-[a-z]+)/[0-9]+' src --include=*.tsx | wc -l)\"; echo \"them ho tone-* (cung dung var): $(grep -rhoE '\\b(bg|text|border|ring|from|to|via)-tone-[a-z]+/[0-9]+' src --include=*.tsx | wc -l)\"; echo \"them placeholder-*: $(grep -rhoE '\\bplaceholder-text-[a-z]+/[0-9]+' src --include=*.tsx | wc -l)\"\ntong (cung regex bai web): 70\nthem ho tone-* (cung dung var): 0\nthem placeholder-*: 4\n$ echo \"className co lop /NN: $(grep -rhoE 'className=\"[^\"]*text-text-muted/[0-9]+[^\"]*\"' src --include=*.tsx | wc -l) · co KEM lop goc text-text-muted: $(grep -rhoE 'className=\"[^\"]*text-text-muted/[0-9]+[^\"]*\"' src --include=*.tsx | grep -cE 'text-text-muted( |\")')\"; grep -rhoE 'className=\"[^\"]*text-text-muted/[0-9]+[^\"]*\"' src --include=*.tsx | head -3\nclassName co lop /NN: 59 · co KEM lop goc text-text-muted: 0\nclassName=\"w-12 h-12 text-text-muted/30 mx-auto mb-3\"\nclassName=\"w-10 h-10 text-text-muted/30 mx-auto mb-3\"\nclassName=\"w-16 h-16 text-text-muted/30\"",
 "t6-2:that": "$ echo \"$(wc -l < lop.html) lop /NN khac nhau trong kho (gom tone-*)\"; npx tailwindcss -c that.config.js -i in.css -o that.css 2>&1 | tail -1; echo \"lop /NN co trong CSS: $(grep -cE '^\\.[a-z-]+\\\\/[0-9]+' that.css)\"\n12 lop /NN khac nhau trong kho (gom tone-*)\nDone in 232ms.\nlop /NN co trong CSS: 0",
 "t6-2:file:lop.html": "\n",
 "t6-2:file:that.config.js": "const kho = require('../kho/tailwind.config.ts');\nmodule.exports = { ...(kho.default || kho), content: ['./lop.html'] };\n",
 "t6-2:gac": "$ bash gac.sh ../kho/src that.css; echo \"=> exit $?\"\nDEAD: bg-cat-ai-icon/10\nDEAD: bg-text-muted/40\nDEAD: border-text-muted/40\nDEAD: placeholder-text-muted/50\nDEAD: ring-cat-ai-icon/40\nDEAD: text-text-muted/30\nDEAD: text-text-muted/40\nDEAD: text-text-muted/50\nDEAD: text-text-muted/60\nDEAD: text-text-muted/70\nDEAD: text-text-muted/80\nDEAD: text-text-primary/70\n=> exit 1\n$ npx tailwindcss -c sua.config.js -i in.css -o sua.css 2>&1 | tail -1; bash gac.sh ../kho/src sua.css; echo \"=> exit $?\"\nDone in 252ms.\nOK: moi lop /NN deu co trong CSS\n=> exit 0",
 "t6-2:file:gac.sh": "#!/bin/bash\n# gac.sh <thu muc src> <css dau ra> — moi lop /NN trong ma nguon PHAI co trong CSS dau ra\ndead=$(grep -rhoE '\\b[a-z-]+-(text|cat|tone)-[a-z-]+/[0-9]+' \"$1\" --include='*.tsx' | sort -u | while read -r cls; do\n  esc=$(printf '%s' \"$cls\" | sed 's#/#\\\\\\\\/#')\n  grep -q \"\\.$esc\" \"$2\" || echo \"DEAD: $cls\"\ndone)\n[ -n \"$dead\" ] && { echo \"$dead\"; exit 1; }\necho \"OK: moi lop /NN deu co trong CSS\"\n",
 "t6-2:file:sua.config.js": "// SUA: boc moi mau var() bang rgb(var(--x) / <alpha-value>) — bien phai la KENH \"100 116 139\"\nconst kho = require('../kho/tailwind.config.ts'); const c = kho.default || kho;\nconst boc = (o) => Object.fromEntries(Object.entries(o).map(([k, v]) => [k, typeof v === 'string' ? v.replace(/^var\\((--[a-z0-9-]+)\\)$/, 'rgb(var($1) / <alpha-value>)') : boc(v)]));\nconst col = c.theme.extend.colors;\nmodule.exports = { ...c, content: ['./lop.html'], theme: { ...c.theme, extend: { ...c.theme.extend, colors: { ...col, text: boc(col.text), cat: boc(col.cat) } } } };\n",
 "t6-2:sua": "$ npx tailwindcss -c s1.config.js -i in.css -o s1.css 2>&1 | tail -1; tr -d '\\n' < s1.css | grep -oE '\\.text-[^{]*\\{[^}]*\\}' | sed 's/  */ /g'\nDone in 189ms.\n.text-muted { --tw-text-opacity: 1; color: rgb(var(--text-muted) / var(--tw-text-opacity, 1))}\n.text-muted\\/60 { color: rgb(var(--text-muted) / 0.6)}",
 "t6-2:file:s.html": "<p class=\"text-muted text-muted/60\"></p>\n",
 "t6-2:file:s1.config.js": "// CHI sua cau hinh (bien van la #64748b)\nmodule.exports = { content: ['./s.html'], corePlugins: { preflight: false },\n  theme: { extend: { colors: { muted: 'rgb(var(--text-muted) / <alpha-value>)' } } } };\n",
 "t6-2:trang": "$ npx tailwindcss -c p.config.js -i in.css -o p.css 2>&1 | tail -1; grep -oE '^\\.[^ {]+' p.css | tr '\\n' ' '\nDone in 197ms.\n.border .text-naive .text-smart .text-smart\\/60 ",
 "t6-2:file:p.html": "<!doctype html><html><head><meta charset=\"utf-8\"><link rel=\"stylesheet\" href=\"p.css\"><style>\n  body { margin: 0; padding: 14px; background: #ffffff; font: 600 19px system-ui, sans-serif; color: #0f172a; }\n  .o { padding: 8px 12px; border-radius: 10px; margin-bottom: 8px; border: 2px solid #e2e8f0; }\n  #a { --c-naive: #64748b; }\n  #b { --c-smart: #64748b; }\n  #c { --c-smart: 100 116 139; }\n</style></head><body>\n  <div id=\"a\" class=\"o\"><span id=\"a1\" class=\"text-naive\">text-naive</span> · <span id=\"a2\" class=\"text-naive/60\">text-naive/60 (muốn 60%)</span></div>\n  <div id=\"b\" class=\"o\"><span id=\"b1\" class=\"text-smart\">text-smart</span> · <span id=\"b2\" class=\"text-smart/60\">chỉ sửa cấu hình (biến vẫn hex)</span></div>\n  <div id=\"c\" class=\"o\"><span id=\"c1\" class=\"text-smart\">text-smart</span> · <span id=\"c2\" class=\"text-smart/60\">sửa CẢ hai: biến là kênh</span></div>\n</body></html>\n",
 "t6-2:file:p.config.js": "module.exports = { content: ['./p.html'], corePlugins: { preflight: false },\n  theme: { extend: { colors: { naive: 'var(--c-naive)', smart: 'rgb(var(--c-smart) / <alpha-value>)' } } } };\n",
 "t6-2:v4": "$ npx @tailwindcss/cli -i v.css -o ov.css 2>&1 | tail -1; tr -d '\\n' < ov.css | grep -oE '\\.bg-naive[^{]*\\{.*' | sed 's/  */ /g' | cut -c1-260\nDone in 40ms\n.bg-naive { background-color: var(--color-naive);}.bg-naive\\/50 { background-color: var(--color-naive); @supports (color: color-mix(in lab, red, red)) { background-color: color-mix(in oklab, var(--color-naive) 50%, transparent); }}:root, :host { --color-naive:",
 "t6-2:file:v.html": "<div class=\"bg-naive bg-naive/50\"></div>\n",
 "t6-2:file:v.css": "@import \"tailwindcss/utilities.css\" source(none);\n@source \"./v.html\";\n@theme { --color-naive: var(--c-naive); }\n",
 "t6-2:buoc": "$ npx tailwindcss -c buoc.config.js -i in.css -o buoc.css 2>&1 | tail -1; echo \"bac do mo mac dinh: $(grep -c '^\\.text-smart\\\\/' buoc.css)\"; grep -oE '^\\.text-smart\\\\/[0-9]+' buoc.css | sed 's/.*\\///' | sort -n | tr '\\n' ' '\nDone in 199ms.\nbac do mo mac dinh: 21\n0 5 10 15 20 25 30 35 40 45 50 55 60 65 70 75 80 85 90 95 100 ",
 "t6-2:file:buoc.config.js": "module.exports = { content: [{ raw: 'x', extension: 'html' }], safelist: [{ pattern: /^text-smart\\/\\d+$/ }], corePlugins: { preflight: false },\n  theme: { extend: { colors: { smart: 'rgb(var(--c-smart) / <alpha-value>)' } } } };\n",
 "anh-twc-6-2:ba": {
  "url": "http://127.0.0.1:20162/c62/p.html",
  "vp": [
   700,
   180
  ],
  "rect": {
   "#a": [
    14,
    14,
    672,
    46
   ],
   "#b": [
    14,
    68,
    672,
    46
   ],
   "#c": [
    14,
    122,
    672,
    46
   ],
   "#a2": [
    136,
    24,
    237,
    26
   ],
   "#b2": [
    141,
    78,
    285,
    26
   ],
   "#c2": [
    141,
    132,
    221,
    26
   ]
  },
  "console": [],
  "ketQua": {
   "s": "{\"a1\":\"rgb(100, 116, 139)\",\"a2\":\"rgb(15, 23, 42)\",\"b1\":\"rgb(15, 23, 42)\",\"b2\":\"rgb(15, 23, 42)\",\"c1\":\"rgb(100, 116, 139)\",\"c2\":\"rgba(100, 116, 139, 0.6)\"}"
  }
 }
};
/*HET_DU_LIEU*/
import { lamDeck, tsx, css, tn, br, box, two, steps, kw, c, cmp, meter } from './_twc-en.mjs';

export const deck = { key: 'twc-06-2', code: 'TWC 6.2', title: 'The alpha-value trap', sub: 'Chapter 6 · Lesson 6.2' };
const O = (k) => { const v = DU_LIEU[`t6-2:${k}`]; if (v === undefined) throw new Error('thiếu ' + k); return v; };
const A = (k) => { const v = DU_LIEU[`anh-twc-6-2:${k}`]; if (!v) throw new Error('thiếu ảnh ' + k); return v; };
const D = (...a) => `<div>${a.join('')}</div>`;
const doan = (k, dau) => { const ls = O(k).split('\n'); const i = ls.findIndex((l) => l.startsWith('$ ') && l.includes(dau)); if (i < 0) throw new Error('không thấy ' + dau + ' trong ' + k); const r = []; for (let j = i + 1; j < ls.length && !ls[j].startsWith('$ '); j++) r.push(ls[j]); return r; };
const B = (ten, o) => br('twc-06-2', ten, { vp: 700, ...o });
const V3 = 'terminal — home lab · Node 22.22.2 · Tailwind 3.4.19 (real)', V4 = 'terminal — home lab · Node 22.22.2 · Tailwind 4.3.5 (real)', KHO = 'frontend/ of cuongthai.com · 18/11/2026 (real)';
const trim = (ls) => ls.filter((l) => !/^Done in/.test(l));

// ── số đo (chạy thật t6-2 · máy nhà 18/11/2026)
const DO = trim(doan('do', 'do.config.js'));
const DEM = doan('kho', 'uniq -c'), TONG = doan('kho', 'tong (cung'), KEM = doan('kho', 'className co');
const so = (l) => +l.trim().split(/\s+/).at(-1);
const nTong = so(TONG[0]), nPh = so(TONG[2]), nCls = +KEM[0].match(/: (\d+)/)[1], nKem = +KEM[0].match(/goc text-text-muted: (\d+)/)[1];
const THAT = trim(doan('that', 'that.config.js'));
const nLop = parseInt(THAT[0]), nCo = so(THAT[1]);
const GAC = doan('gac', 'gac.sh ../kho/src that.css'), GAC2 = trim(doan('gac', 'sua.config.js'));
const S1 = trim(doan('sua', 's1.config.js')), V4O = trim(doan('v4', 'ov.css'));
const BUOC = trim(doan('buoc', 'buoc.config.js')), nBuoc = so(BUOC[0].replace(/:/, ' '));
if (nBuoc !== 21) throw new Error('bậc đổi');
const CH = JSON.parse(A('ba').ketQua.s), R = A('ba').rect;
if (!DO.at(-2).includes('3 quy tac') || !DO.at(-1).includes('KHONG CO')) throw new Error('đo đổi');
if (nCo !== 0 || nKem !== 0 || !GAC.at(-1).includes('exit 1') || !GAC2.at(-1).includes('exit 0')) throw new Error('kho đổi');
if (CH.a2 !== 'rgb(15, 23, 42)' || CH.b2 !== 'rgb(15, 23, 42)' || CH.c2 !== 'rgba(100, 116, 139, 0.6)') throw new Error('Chromium đổi');
const nDead = GAC.filter((l) => l.startsWith('DEAD')).length;

const CFG = `colors: {
  // the obvious way
  naive: 'var(--c-naive)',
  // the documented way
  smart: 'rgb(var(--c-smart) / <alpha-value>)',
}`;

export const S = [
  { cover: true, nhan: 'Chapter 6 · Lesson 6.2', t: 'The alpha-value trap:<br>classes that do not exist', sub: 'Lesson 6.1\'s config is the obvious way to put a variable in a colour — and it is subtly incomplete. Measured: what it costs, where it lives in this repo, and the two-part fix',
    en: 'Lesson six point two. The config from six point one is the obvious way to put a variable in a colour, and it is subtly incomplete. We measure what it costs, find it in this repository, and apply the two-part fix.' },
  { t: 'What you will take away from this lesson', to: true, giua: true, body: `<ul>
    <li>The measurement: four classes in the markup, <b>three</b> rules in the CSS</li>
    <li>Why Tailwind declines <b>silently</b> — lesson 0.1's bug in a new costume</li>
    <li>This repo: <b>${nTong + nPh}</b> opacity classes on variable colours, <b>${nCo}</b> of them generated</li>
    <li>The fix is <b>two</b> changes in <b>one</b> commit — and what half a fix renders (measured)</li>
    <li>Why the format is awkward, Tailwind 4's <code>color-mix()</code>, and a <b>CI guard</b> that makes it a build failure</li></ul>`,
    en: `Five takeaways: four classes, three rules; why Tailwind declines silently; ${nTong + nPh} opacity classes in this repo, none generated; the two-part fix in one commit; and the format, Tailwind four, and a guard in CI.` },
  { t: 'The measurement: four classes, three rules', body: two(D(tsx(CFG, { sm: true }), tsx(`<div class="bg-naive bg-naive/50
            bg-smart bg-smart/50">`, { sm: true }),
      box('Tailwind declines — silently', 'It cannot inject an alpha channel into an opaque value it does not understand, so it does not emit <code>bg-naive/50</code> at all. No warning.', 'do2')),
    D(tn(['$ npx tailwindcss -c do.config.js -i in.css -o do.css', ...DO].join('\n'), { fs: 15, wrap: 58, title: V3 }),
      box('Lesson 0.1\'s bug in a new costume', 'The class is in your markup. It looks right in DevTools. The rule it refers to was <b>never written</b>.', 'lam'),
      box('Why smart works', 'Tailwind sees the literal token <code>&lt;alpha-value&gt;</code> and substitutes <code>var(--tw-bg-opacity)</code> for the bare class, <code>0.5</code> for <code>/50</code>.', 'xanh')), 'r55'),
    en: 'The measurement. Two colours defined two ways, each with and without an opacity modifier. Four classes, three rules. bg-naive slash fifty was never generated, and nothing warned. It is lesson zero point one\'s bug in a new costume.' },
  { t: 'Finding it in the live codebase', body: two(D(tn(["$ grep -rhoE '\\b(bg|text|border|ring)-(text-(primary|secondary|muted)|cat-[a-z]+-[a-z]+)/[0-9]+' src | sort | uniq -c", ...DEM, ...TONG].join('\n'), { fs: 14, wrap: 64, title: KHO })),
    D(meter([['August 2026', 91, '#94a3b8'], ['18/11/2026 (same regex)', nTong, '#dc2626'], ['+ placeholder-* the regex missed', nPh, '#f97316']], { w: 520, nhan: 280, don: 'uses', fs: 15 }),
      box(`${nTong} + ${nPh} — every one asks for transparency`, 'The repo uses the naive form (<code>primary: "var(--text-primary)"</code>). Every <code>/NN</code> on those colours is a developer asking for 30–80% and getting something else.', 'do2'),
      box('The first grep missed some', `<code>placeholder-text-muted/50</code> is not in its <code>(bg|text|border|ring)</code> list — ${nPh} more uses. A search is only as good as its pattern.`, 'lam')), 'r55'),
    en: `Finding it in the live codebase. The first grep finds ${nTong} uses today; in August it found ninety-one. And that pattern misses placeholder: ${nPh} more. Every one asks for partial transparency on a variable colour.` },
  { t: 'Confirmed — and what you actually get', body: two(D(tn(['$ npx tailwindcss -c that.config.js  # the REAL repo config', ...THAT].join('\n'), { fs: 15, wrap: 58, title: KHO }),
      tn([`$ grep … 'className="[^"]*text-text-muted/[0-9]+…"' | head -3`, ...KEM].join('\n'), { fs: 13, wrap: 66, title: KHO }),
      box('Not the colour you asked for', 'An empty-state icon written as <code>text-text-muted/30</code> to be faint renders in whatever colour its parent has — often the <b>darkest</b> text on the page.', 'lam')),
    D(B('ba', { url: '127.0.0.1:20162/c62/p.html · row 1', h: 62, w: 580, mark: [[R['#a2'][0], R['#a2'][1], R['#a2'][2], R['#a2'][3], '']] }),
      cmp(['class', 'computed colour'], [['<code>text-naive</code>', CH.a1], ['<code>text-naive/60</code>', `<b>${CH.a2}</b> = the parent`]], { hl: [1] }),
      box('Easy mistake: "it renders muted at 100%"', `Measured: no rule ⇒ it <b>inherits the parent</b>. In the repo ${nKem} of ${nCls} such elements also carry the base class — so a 30% icon shows in its parent\'s full colour.`, 'do2')), 'r46'),
    en: `Confirmed with the real config: ${nLop} distinct opacity classes, ${nCo} in the CSS. And what renders is not muted at full opacity, as many people assume. With no rule the element inherits its parent, measured in Chromium. None of the ${nCls} elements carries the base class.` },
  { t: 'Why it survived review and testing', body: two(cmp(['stage', 'what it sees', 'result'], [
      ['TypeScript', 'never sees class strings', 'happy'], ['the build', 'a class it chose not to generate', 'green'], ['the linter', 'no opinion on Tailwind output', 'silent'],
      ['visual regression', 'baseline captured after the bug', 'pass'], ['a human', 'grey-ish text, slightly too strong', '"design choice"']], { hl: [4] }),
    D(box('Nothing errors at any stage', 'Every tool checks something else. The defect lives in the gap between the markup and the CSS artefact.', 'do2'),
      box('Trap — trusting the modifier because the base works', '<code>text-text-muted</code> and <code>text-text-muted/60</code> are generated <b>independently</b>. One build and one grep settles it for each colour.', 'lam')), 'r55'),
    en: 'Why it survived. TypeScript never sees class strings. The build is green. The linter is silent. Visual regression passes if the baseline came after the bug. And a human reads the result as a design choice. The base class working proves nothing about the modifier.' },
  { t: 'The fix — two changes, not one', body: two(D(steps([
      'Rewrite the variables as <b>channels</b>: <code>--text-muted: 100 116 139;</code> — no <code>rgb()</code>, no <code>#</code>',
      'Wrap in the config: <code>muted: \'rgb(var(--text-muted) / &lt;alpha-value&gt;)\'</code>',
      '<b>Both or neither</b> — one atomic change across two files']),
      tn(['$ npx tailwindcss -c s1.config.js …   # config only', ...S1].join('\n'), { fs: 14, wrap: 58, title: V3 })),
    D(B('ba', { url: '127.0.0.1:20162/c62/p.html · naive · config only · both', h: 180, w: 600, mark: [[R['#b2'][0], R['#b2'][1], R['#b2'][2], R['#b2'][3], ''], [R['#c2'][0], R['#c2'][1], R['#c2'][2], R['#c2'][3], '']] }),
      cmp(['state', '/60 computed'], [['config only (variable still hex)', `${CH.b2} — <code>rgb(#64748b / 0.6)</code> is invalid`], ['both changed', `<b>${CH.c2}</b>`]], { hl: [1] })), 'r46'),
    en: 'The fix is two changes. Rewrite the variables as space-separated channels, and wrap the colour in rgb var slash alpha-value. Change only the config and the value becomes rgb of a hex, invalid CSS: measured, the text falls back to the parent. Change both and you get sixty percent.' },
  { t: 'The migration hazard', body: two(D(cmp(['deploy', 'the colour renders as'], [['config shipped, globals.css not', 'invalid ⇒ <b>nothing</b> (background) / parent colour (text)'], ['globals.css shipped, config not', '<code>var(--text-muted)</code> = <code>100 116 139</code> — not a colour'], ['both, one commit', `correct, plus ${nBuoc} opacity steps`]], { hl: [2] })),
    D(box('A fix for ' + (nTong + nPh) + ' that can break 8,587', 'A partial deploy does not leave "opacity still broken". It breaks <b>every</b> use of the colour — the whole variable-backed family from lesson 6.1.', 'do2'),
      box('Ship the two files in one commit', 'And revert them together. A reviewer should reject a PR that touches only one half.', 'xanh')), 'r55'),
    en: 'The migration hazard. Ship the config without globals dot css and every use of the colour breaks. Ship the variables without the config and they are not colours. A fix for a few dozen classes can break eight thousand. One commit, both files.' },
  { t: 'Why the format is so awkward — and Tailwind 4', body: two(cmp(['', ''], [
      ['the cost', 'a designer sees <code>100 116 139</code> instead of <code>#64748b</code> — put the hex in a comment'],
      ['what it buys', `every colour gains all <b>${nBuoc}</b> default opacity steps (measured on 3.4.19), including ones nobody has written yet`],
      ['when to skip it', 'a colour that will <b>never</b> take a modifier — but "never" is a prediction'],
      ['why CSS forces it', '<code>rgb(#64748b / 0.5)</code> is not valid: channels must be separate before alpha']], { hl: [3] }),
    D(css(`@theme { --color-naive: var(--c-naive); }`, { sm: true }), tn(['$ npx @tailwindcss/cli -i v.css -o ov.css', ...V4O].join('\n'), { fs: 14, wrap: 58, title: V4 }),
      box('Tailwind 4: the awkwardness is gone', 'Measured: <code>bg-naive/50</code> IS generated, with <code>color-mix(in oklab, … 50%, transparent)</code> and an <code>@supports</code> fallback. On 3.4 the channel form is the only option.', 'xanh')), 'r46'),
    en: 'Why the format is so awkward: CSS cannot add alpha to a finished colour, so the variable must hold the parts. The cost is readability. Tailwind four removes it: measured, bg-naive slash fifty is generated with color-mix, plus a fallback.' },
  { t: 'A guard so it cannot silently regress', body: two(D(tsx(`# gac.sh <src> <built css> — every /NN class must ship
dead=$(grep -rhoE '\\b[a-z-]+-(text|cat|tone)-[a-z-]+/[0-9]+' \\
  "$1" | sort -u | while read -r cls; do
      esc=$(printf '%s' "$cls" | sed 's#/#\\\\\\\\/#')
      grep -q "\\.$esc" "$2" || echo "DEAD: $cls"
    done)
[ -n "$dead" ] && { echo "$dead"; exit 1; }`, { sm: true }),
      box('Check the artefact, not the exit code', 'The interesting bugs produce no error — so the check reads the built CSS. "Verify the checker" from chapter 5, applied forward.', 'lam')),
    D(tn(['$ bash gac.sh ../kho/src that.css; echo "=> exit $?"', ...GAC.slice(0, 5), `… (${nDead} DEAD)`, GAC.at(-1), '$ … sua.config.js (both halves fixed)', ...GAC2].join('\n'), { fs: 14, wrap: 58, title: KHO }),
      box(`${nDead} dead classes ⇒ exit 1`, 'Ten lines in CI turn a silent visual defect into a red build. After the two-part fix: <code>OK</code>, exit 0.', 'xanh')), 'r55'),
    en: `A guard so it cannot regress. After a build, every slash-number class in the source must exist in the CSS. On the real repo it lists ${nDead} dead classes and exits one. With both halves fixed it prints OK and exits zero. Check the artefact, not the exit code.` },
  { t: 'In real life — and the attacker\'s view', body: two(D(box('Every day', 'A dimmer wired wrong: you set it to 60% and the lamp stays at full brightness. The light still works, so nobody calls the electrician.', 'lam'),
      box('At work', 'Design review: "why is the empty-state icon so dark?" Answer: <code>text-text-muted/30</code> was never generated — it is the parent colour. Fix the colour, add the guard to CI.', 'xanh')),
    D(box('The attacker\'s view: opacity is a security property', '<b>Clickjacking (2008)</b>: Robert Hansen and Jeremiah Grossman showed a page placing an <code>opacity: 0</code> frame over its own button — the victim clicks a hidden page.', 'do2'),
      box('Real incident', '<b>Twitter "Don\'t Click" (2009)</b>: an invisible framed Twitter button made every visitor tweet the link themselves.', 'do2'),
      box('Defence you can do', 'Send <code>Content-Security-Policy: frame-ancestors \'self\'</code> (or <code>X-Frame-Options: DENY</code>) so your pages cannot be framed.', 'xanh')), 'r46'),
    en: 'In real life: a dimmer set to sixty percent that stays at full brightness. The attacker view: opacity is a security property. Clickjacking, shown in two thousand eight, hides a transparent frame over a button; the twenty oh nine Don\'t Click worm used it on Twitter. Defence: frame-ancestors.' },
  { t: 'Key terms of this lesson', body: `<div style="display:flex;flex-wrap:wrap;gap:12px">${[
      kw('opacity modifier', 'bg-x/50, text-x/60'), kw('&lt;alpha-value&gt;', 'placeholder Tailwind fills with 1 or 0.6'), kw('channel format', '--x: 100 116 139'), kw('rgb(R G B / A)', 'slash syntax, separate channels'),
      kw('silent non-generation', 'class in markup, rule never written'), kw('atomic change', 'config + globals.css, one commit'), kw('color-mix()', 'Tailwind 4 removes the trap'), kw('CI guard', 'check the artefact'),
    ].join('')}</div>`, to: true,
    en: 'Key terms: opacity modifier; the alpha-value placeholder; channel format; the rgb slash syntax; silent non-generation; atomic change; color-mix; and the CI guard.' },
  { t: 'Your turn — and what to keep', body: two(steps([
      `List every ${c('/NN')} on a variable colour in your project`,
      'Build, then grep the CSS for each — count the dead ones',
      'Convert ONE colour: channels + <code>&lt;alpha-value&gt;</code>, in one commit',
      'Add the guard script to CI and watch it go from red to green',
    ]), box('Keep these', '<ul><li>Plain <code>var(--x)</code> ⇒ <code>/NN</code> is never generated, silently</li><li>The element inherits its parent — measured</li><li>Fix = channels + <code>rgb(var(--x) / &lt;alpha-value&gt;)</code>, together</li><li>Tailwind 4: <code>color-mix()</code></li><li>Guard the artefact in CI</li></ul>', 'lam'), ''),
    en: 'Your turn: list the slash-number classes on variable colours, build and grep for each, convert one colour in one commit, and add the guard to CI. Keep: plain var never gets opacity variants; fix both halves together; guard the artefact.' },
];
export const slides = lamDeck({ chuong: 'Chapter 6 — CSS variables as the theme mechanism', bai: '6.2' }, S);
