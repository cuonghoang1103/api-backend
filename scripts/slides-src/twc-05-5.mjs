/*DU_LIEU*/
const DU_LIEU = {
 "t5-5:kho": "$ grep -n 'plugins' tailwind.config.ts\n246: plugins: [],\n$ sed -n 1165,1172p src/app/globals.css\n/* ─── Rich content (Lesson Content / Teaching Notes) ─────────────────────────\n * Used on the /learn page. Renders sanitized HTML produced by\n * the TipTap editor in the admin. The blocks below preserve\n * the editor's font sizes (h1–h4), inline color spans, and\n * the VSCode-style code blocks. We do NOT depend on\n * @tailwindcss/typography because that would force\n * `.prose` colors we don't want in our dark theme.\n * --------------------------------------------------------------------------- */\n$ echo \"khoi rich-content: dong 1165-1416 = $((1416-1165+1)) dong · dong nhac .rich-content tren ca tep: $(grep -c 'rich-content' src/app/globals.css)\"\nkhoi rich-content: dong 1165-1416 = 252 dong · dong nhac .rich-content tren ca tep: 241",
 "t5-5:viet": "$ npx tailwindcss -c p.config.js -i in.css -o p.css 2>&1 | tail -1; tr -d '\\n' < p.css | grep -oE '\\.(text-balance|hocus|stack-)[^{]*\\{[^}]*\\}' | sed -E 's/  +/ /g'\nDone in 96ms.\n.text-balance { text-wrap: balance}\n.stack-4 > * + * { margin-top: 1rem}\n.stack-brand > * + * { margin-top: 7px}\n.hocus\\:underline:hover { text-decoration-line: underline}\n.hocus\\:underline:focus-visible { text-decoration-line: underline}",
 "t5-5:file:p.html": "<h2 class=\"text-balance\">x</h2><a class=\"hocus:underline\">y</a>\n",
 "t5-5:file:p.config.js": "const plugin = require('tailwindcss/plugin');\nmodule.exports = { content: ['./p.html'], corePlugins: { preflight: false },\n  theme: { extend: { spacing: { brand: '7px' } } },\n  plugins: [plugin(function ({ addUtilities, addVariant, theme }) {\n    addUtilities({ '.text-balance': { 'text-wrap': 'balance' } });            // 1. tien ich CO DINH\n    addVariant('hocus', ['&:hover', '&:focus-visible']);                     // 2. bien the MOI\n    addUtilities(Object.fromEntries(Object.entries(theme('spacing'))         // 3. SINH tu thang\n      .filter(([k]) => !k.includes('.') && !k.includes('/'))\n      .map(([k, v]) => [`.stack-${k} > * + *`, { 'margin-top': v }])));\n  })] };\n",
 "t5-5:file:in.css": "@tailwind utilities;\n@media (prefers-reduced-motion: reduce) { .animate-drift { animation: none !important; } }\n",
 "t5-5:typo": "$ npx tailwindcss -c r.config.js -i in.css -o r.css 2>&1 | tail -1; echo \"r.css: $(wc -c < r.css) byte · bien mau --tw-prose-*: $(grep -oE -- '--tw-prose-[a-z-]+:' r.css | sort -u | wc -l) · quy tac .prose: $(grep -c '^\\.prose' r.css)\"\nDone in 196ms.\nr.css: 24674 byte · bien mau --tw-prose-*: 36 · quy tac .prose: 88\n$ grep -oE -- '--tw-prose-(body|headings|links|code|quotes): [^;]+' r.css | head -5\n--tw-prose-body: #374151\n--tw-prose-headings: #111827\n--tw-prose-links: #111827\n--tw-prose-quotes: #111827\n--tw-prose-code: #111827",
 "t5-5:file:r.html": "<!doctype html><html><head><meta charset=\"utf-8\"><link rel=\"stylesheet\" href=\"r.css\"><style>\n  /* nen toi THAT cua kho (globals.css html.theme-dark) */\n  body { margin: 0; padding: 18px; background: #18191a; font-family: system-ui, sans-serif; }\n</style></head><body>\n<article class=\"prose\">\n  <h2>Bài 5.5 · Plugin</h2>\n  <p>Đoạn văn sinh từ trình soạn TipTap, có <a href=\"#\">một liên kết</a> và <code>mã nội dòng</code>.</p>\n  <blockquote>Một trích dẫn trong nội dung bài học.</blockquote>\n</article>\n</body></html>\n",
 "t5-5:file:r.config.js": "module.exports = { content: ['./r.html'], plugins: [require('@tailwindcss/typography')] };\n",
 "t5-5:v4": "$ npx @tailwindcss/cli -i in.css -o p.css 2>&1 | tail -1; tr -d '\\n' < p.css | sed -E 's/  +/ /g' | grep -oE '\\.(text-balance|hocus)[^{]*\\{([^{}]|\\{[^}]*\\})*\\}'\nDone in 20ms\n.text-balance { text-wrap: balance;}\n.hocus\\:underline:hover, .hocus\\:underline:focus-visible { text-decoration-line: underline;}",
 "t5-5:lab": "$ npx tailwindcss -i in.css -o out.css 2>&1 | tail -1; for c in p-6 p-4 mt-2 rounded-xl text-sm bg-darkbg animate-drift; do grep -q \"^\\.$c \" out.css && echo \"  co   .$c\" || echo \"  MAT  .$c\"; done\nDone in 100ms.\n  MAT  .p-6\n  MAT  .p-4\n  MAT  .mt-2\n  co   .rounded-xl\n  co   .text-sm\n  co   .bg-darkbg\n  co   .animate-drift",
 "t5-5:file:index.html": "<!doctype html><html class=\"theme-dark\"><head><meta charset=\"utf-8\"><link rel=\"stylesheet\" href=\"out.css\"></head>\n<body class=\"bg-darkbg p-6\"><div class=\"rounded-xl bg-darkcard p-4 text-text-primary animate-drift\">\n<h1 class=\"text-xl font-bold\">Đơn #1042</h1><p class=\"mt-2 text-sm text-slate-400\">Giao trong 2 ngày</p></div></body></html>\n",
 "t5-5:file:tailwind.config.js": "// LAB CHUONG 5 — cau hinh \"co van de\" (de bai)\nmodule.exports = {\n  content: ['./index.html'],\n  theme: {\n    spacing: { brand: '7px' },          // ? 5.1\n    extend: {\n      colors: {\n        darkbg: '#18191a',              // ? 5.3\n        darkcard: '#242526',\n        lightbg: '#f0f2f5',             // ? 5.2\n        lightcard: '#ffffff',\n        text: { primary: 'var(--text-primary)' },\n      },\n      keyframes: {                      // ? 5.4\n        drift: { '0%,100%': { left: '0' }, '50%': { left: '24px' } },\n      },\n      animation: { drift: 'drift 6s ease-in-out infinite' },\n    },\n  },\n  plugins: [],\n};\n",
 "t5-5:giai": "$ npx tailwindcss -c giai.config.js -i in.css -o out.css 2>&1 | tail -1; for c in p-6 p-4 mt-2 bg-surface bg-card animate-drift; do grep -q \"^\\.$c \" out.css && echo \"  co   .$c\" || echo \"  MAT  .$c\"; done; grep -c \"prefers-reduced-motion\" out.css; grep -A2 \"@keyframes drift\" out.css | head -3\nDone in 100ms.\n  co   .p-6\n  co   .p-4\n  co   .mt-2\n  co   .bg-surface\n  co   .bg-card\n  co   .animate-drift\n1\n@keyframes drift {\n  0%,100% {\n    transform: translateX(0);",
 "t5-5:file:giai.config.js": "// LOI GIAI tham khao (khong chieu trong video ngoai buoc 1)\nmodule.exports = { content: ['./index.html'],\n  theme: { extend: {\n    spacing: { brand: '7px' },                                            // 1: vao extend\n    colors: { surface: 'var(--bg-surface)', card: 'var(--bg-card)',      // 3: ten VAI TRO (dong nghia gia tri cu truoc)\n              text: { primary: 'var(--text-primary)' } },                // 2: bo cap light* khong ai dung\n    keyframes: { drift: { '0%,100%': { transform: 'translateX(0)' }, '50%': { transform: 'translateX(24px)' } } },  // 4: transform\n    animation: { drift: 'drift 6s ease-in-out infinite' },\n  } }, plugins: [] };\n",
 "anh-twc-5-5:prose": {
  "url": "http://127.0.0.1:20155/v3p/r.html",
  "vp": [
   620,
   330
  ],
  "rect": {
   "h2": [
    18,
    18,
    584,
    32
   ],
   "p": [
    18,
    74,
    584,
    30
   ],
   "blockquote": [
    18,
    129,
    584,
    28
   ]
  },
  "console": [],
  "ketQua": {
   "s": "{\"h2\":{\"chu\":\"rgb(17, 24, 39)\",\"tl\":\"1.01\"},\"p\":{\"chu\":\"rgb(55, 65, 81)\",\"tl\":\"1.71\"},\"a\":{\"chu\":\"rgb(17, 24, 39)\",\"tl\":\"1.01\"},\"blockquote\":{\"chu\":\"rgb(17, 24, 39)\",\"tl\":\"1.01\"},\"code\":{\"chu\":\"rgb(17, 24, 39)\",\"tl\":\"1.01\"}}"
  }
 }
};
/*HET_DU_LIEU*/
import { lamDeck, tsx, css, html, tn, br, box, two, steps, kw, c, cmp } from './_twc-en.mjs';

export const deck = { key: 'twc-05-5', code: 'TWC 5.5', title: 'Plugins, and the cost of what this repo REFUSED', sub: 'Chapter 5 · Lesson 5.5' };
const O = (k) => { const v = DU_LIEU[`t5-5:${k}`]; if (v === undefined) throw new Error('thiếu ' + k); return v; };
const A = (k) => { const v = DU_LIEU[`anh-twc-5-5:${k}`]; if (!v) throw new Error('thiếu ảnh ' + k); return v; };
const D = (...a) => `<div>${a.join('')}</div>`;
const doan = (k, dau) => { const ls = O(k).split('\n'); const i = ls.findIndex((l) => l.startsWith('$ ') && l.includes(dau)); if (i < 0) throw new Error('không thấy ' + dau + ' trong ' + k); const r = []; for (let j = i + 1; j < ls.length && !ls[j].startsWith('$ '); j++) r.push(ls[j]); return r; };
const B = (ten, o) => br('twc-05-5', ten, { vp: 620, ...o });
const KHO = 'frontend/ of cuongthai.com · 17/11/2026 (real)', V3 = 'terminal — home lab · Node 22.22.2 · Tailwind 3.4.19 (real)', V4 = 'terminal — home lab · Tailwind 4.3.5 (real)';
const trim = (ls) => ls.filter((l) => !/^Done in/.test(l));

// ── số đo (chạy thật t5-5 · kho f2839bbe6 · @tailwindcss/typography 0.5.20 · Chromium · máy nhà 17/11/2026)
const PL = doan('kho', "grep -n 'plugins'")[0], CMT = doan('kho', 'sed -n 1165'), DONG = doan('kho', 'echo "khoi')[0];
const VIET = trim(doan('viet', 'npx tailwindcss')), TY = trim(doan('typo', 'npx tailwindcss'))[0], TYV = doan('typo', '--tw-prose-(body');
const V4O = trim(doan('v4', 'npx @tailwindcss'));
const LAB = trim(doan('lab', 'npx tailwindcss')), GIAI = trim(doan('giai', 'npx tailwindcss'));
const PR = JSON.parse(A('prose').ketQua.s);
const FILE_LAB = O('file:tailwind.config.js');
if (!PL.includes('plugins: []') || !VIET.some((l) => l.startsWith('.stack-brand')) || !TY.includes('bien mau --tw-prose-*: 36')) throw new Error('đo đổi');
if (PR.h2.tl !== '1.01' || LAB.filter((l) => l.includes('MAT')).length !== 3 || GIAI.some((l) => l.includes('MAT'))) throw new Error('prose/lab đổi');

export const S = [
  { cover: true, nhan: 'Chapter 5 · Lesson 5.5', t: 'Plugins, and the cost<br>of what this repo REFUSED', sub: 'A plugin can add utilities, components, variants or base styles programmatically. Most projects install two or three without much thought. This one installs ZERO — and writes down why',
    en: 'Lesson five point five, the last lesson of chapter five. A plugin can add utilities, variants or base styles with code. Most projects install a few without thinking. This repo installs zero, and wrote down why, which makes it a better case study.' },
  { t: 'What you will take away from this lesson', to: true, giua: true, body: `<ul>
    <li>What a plugin can do — three forms, built for real</li>
    <li>When a plugin is WORTH it: generating from the scale, or a new variant</li>
    <li>The refusal: <code>plugins: []</code> and the comment that explains it</li>
    <li>Typography on a dark theme, re-run in Chromium: heading contrast <b>${PR.h2.tl}</b></li>
    <li>Chapter 5 lab + the questions an interviewer will ask</li></ul>`,
    en: `Five takeaways: the three forms of a plugin, built for real; when a plugin is worth it; the repo's refusal and its comment; the typography plugin on a dark theme, re-run in Chromium, with heading contrast ${PR.h2.tl}; and the chapter five lab with interview questions.` },
  { t: 'What a plugin can do — three forms, run for real', body: two(tsx(`const plugin = require('tailwindcss/plugin');
plugins: [plugin(({ addUtilities, addVariant, theme }) => {
  // 1. a FIXED utility
  addUtilities({ '.text-balance':
    { 'text-wrap': 'balance' } });
  // 2. a NEW variant
  addVariant('hocus', ['&:hover', '&:focus-visible']);
  // 3. GENERATED from the theme
  addUtilities(Object.fromEntries(
    Object.entries(theme('spacing')).map(([k, v]) =>
      [\`.stack-\${k} > * + *\`, { 'margin-top': v }])));
})]`, { sm: true }), D(tn(['$ npx tailwindcss -c p.config.js -i in.css -o p.css', ...VIET].join('\n'), { fs: 14, wrap: 56, title: V3 }),
      box('Form 3 justifies the machinery', 'The plugin reads YOUR resolved scale: add <code>spacing.brand</code> and <code>.stack-brand</code> appears automatically. Hand-written CSS would be a parallel list to maintain.', 'xanh')), 'r64'),
    en: 'What a plugin can do, built for real. One: a fixed utility, text-balance. Two: a new variant, hocus, for hover and focus-visible. Three: utilities generated from your own spacing scale: add a brand spacing key, and stack-brand appears by itself. Form three is what justifies the machinery.' },
  { t: 'When a plugin is worth it — and when it is not', body: two(cmp(['', 'WORTH a plugin', 'NOT worth a plugin'], [['what', 'generated FROM the scale, or a new variant', 'a handful of fixed rules'], ['why', 'plain CSS cannot express it without duplication', 'three lines in <code>@layer utilities</code> do the same'], ['cost', 'a build dependency — paid for', 'a dependency + indirection for nothing']], { hl: [0] }),
    D(css(`/* Tailwind 4: the simple cases need no JS plugin */
@custom-variant hocus (&:hover, &:focus-visible);
@utility text-balance { text-wrap: balance; }`, { sm: true }), tn(['$ npx @tailwindcss/cli -i in.css -o p.css', ...V4O].join('\n'), { fs: 14, wrap: 56, title: V4 }),
      box('Tailwind 4', 'Fixed utilities and variants moved into CSS (<code>@utility</code>, <code>@custom-variant</code>). JS plugins still load with <code>@plugin "…"</code> for the generated cases.', 'lam')), 'r46'),
    en: 'When is a plugin worth it? When it generates from your scale or adds a variant, things plain CSS cannot do without duplication. Not for a handful of fixed rules. Tailwind four moved the simple cases into CSS: at-utility and at-custom-variant, measured here; JS plugins load with at-plugin.' },
  { t: 'The refusal — and the reason, written down', body: two(D(tn(["$ grep -n 'plugins' tailwind.config.ts", PL, '$ sed -n 1165,1172p src/app/globals.css', ...CMT, '$ echo "…"', DONG].join('\n'), { fs: 14, wrap: 70, title: KHO })),
    D(box('Empty — on purpose', '<code>@tailwindcss/typography</code> is the most-installed Tailwind plugin and solves EXACTLY this repo\'s problem: styling the TipTap editor\'s HTML on <code>/learn</code>. It was the obvious choice — and it ships opinionated <b>colours</b>.', 'lam'),
      box('A bounded, visible cost', 'Instead: about 250 hand-written lines of <code>.rich-content</code> (241 lines mention it across the file). "Lines we control" vs "a dependency + an open-ended fight with its colours".', 'xanh')), 'r64'),
    en: 'The refusal. The config says plugins, empty. And the reason is written right next to the code that exists because of it: we do not depend on the typography plugin because it would force prose colours we do not want in our dark theme. The cost is about two hundred fifty lines the team controls.' },
  { t: 'Re-run the refusal: typography on this dark theme', body: two(D(B('prose', { url: '127.0.0.1:20155/v3p/r.html · class="prose" on #18191a', h: 200, w: 540 }),
      tn(['$ npx tailwindcss -c r.config.js …   # @tailwindcss/typography 0.5.20', TY, "$ grep -oE -- '--tw-prose-(body|headings|…)' r.css", ...TYV].join('\n'), { fs: 13, wrap: 64, title: V3 })),
    D(cmp(['element', 'colour from .prose', 'contrast on #18191a'], [['h2', `<code>${PR.h2.chu}</code>`, `<b>${PR.h2.tl}</b> ✗`], ['p', `<code>${PR.p.chu}</code>`, `<b>${PR.p.tl}</b> ✗`], ['a, blockquote, code', `<code>${PR.a.chu}</code>`, `<b>${PR.a.tl}</b> ✗`]], { hl: [0] }),
      box('Why the fix does not fit HERE', 'The plugin\'s answer is <code>dark:prose-invert</code> — a <code>dark:</code> variant, which this repo bans outside Notes (lesson 2.4). Every one of the 36 <code>--tw-prose-*</code> colours would need overriding instead.', 'do2')), 'r46'),
    en: `Re-run the refusal in Chromium: the typography plugin on this repo's real dark background. Headings, links and quotes come out near-black on near-black: contrast ${PR.h2.tl}. Body text ${PR.p.tl}. The plugin's own fix is dark prose-invert, a dark variant this repo bans. So all thirty-six prose colours would need overriding.` },
  { t: 'The general shape of the plugin trade-off', body: cmp(['', 'what it means'], [['a plugin carries DECISIONS, not just code', 'typography brings colour and spacing; forms brings input resets. Value when they match you, cost when not — you cannot take half'], ['overriding a plugin is UNBOUNDED work', '250 lines written once is a known amount. "Override .prose colours as we meet them" has no end date'], ['plugins follow the Tailwind VERSION', 'a major upgrade needs a compatible version of every plugin: three plugins = three things that can block it'], ['but do NOT hand-write a VARIANT', '<code>addVariant</code> puts it on every utility — reproducing that by hand is not 250 lines, it is impossible']], { hl: [1] }),
    en: 'The general shape of the trade-off. A plugin carries decisions, not just code, and you cannot take half. Overriding a plugin is unbounded work; two hundred fifty lines is a known amount. Plugins follow the Tailwind version and can block an upgrade. But never hand-write a variant: that is where plugins clearly win.' },
  { t: 'Plugins worth knowing', body: two(cmp(['plugin', 'what to know'], [['<code>@tailwindcss/typography</code>', 'styles HTML you did not write; opinionated colours — test against YOUR theme first'], ['<code>@tailwindcss/forms</code>', 'normalises form controls; use the <b>class strategy</b> to opt in per element'], ['<code>@tailwindcss/container-queries</code>', '<code>@container</code> variants — size by the component\'s OWN width (built into v4)'], ['your own inline <code>plugin()</code>', 'a project variant in the config file: no package, no version to track']], { hl: [2] }),
    D(box('The trap: install typography, then fight .prose with !important', 'Wrong colours in dark mode → override a few → overrides lose to <code>.prose</code> specificity → <code>!important</code> → a stylesheet with more override than content. Worse than the 250 lines it meant to save.', 'do2'),
      box('Before adopting any plugin', 'Render its output on YOUR theme, count what you would override, then decide — and write the decision next to the code.', 'xanh')), 'r64'),
    en: 'Plugins worth knowing: typography, test it against your theme first; forms, use the class strategy; container queries, sizing by a component\'s own width, built into Tailwind four; and your own inline plugin for a project variant. The trap: install typography, then fight prose with important.' },
  { t: 'In real life — and the attacker\'s view', body: two(D(box('Every day', 'Buying a furnished flat: the furniture is a gift if you like it, and a moving job if you do not. You cannot keep the sofa and refuse the colour of the curtains that came with it.', 'lam'),
      box('At work', 'A PR adds a plugin "to save time". Ask for: a screenshot on the dark theme, a count of overrides needed, and a note in the config on WHY — the way this repo did.', 'xanh')),
    D(box('The attacker\'s view: a plugin is code in your build', '<code>require()</code> in the config runs at every build with your environment and secrets — the same risk as lesson 5.1, now with a package you did not write.', 'do2'),
      box('Real incident: Shai-Hulud (September 2025)', 'A self-spreading worm compromised hundreds of npm packages: on install it searched the machine for tokens (npm, GitHub, cloud keys), published them, and used stolen npm tokens to infect more packages.', 'do2'),
      box('Defence you can do', 'Fewer dependencies (this repo: zero plugins), lockfile + <code>npm ci</code>, <code>--ignore-scripts</code> where possible, no long-lived tokens on build machines.', 'xanh')), 'r46'),
    en: 'In real life: a furnished flat, where you cannot keep the sofa and refuse the curtains. The attacker view: a plugin is code that runs in every build. In September twenty twenty-five the Shai-Hulud worm spread through hundreds of npm packages, stealing tokens on install. Fewer dependencies is a security feature.' },
  { t: 'Chapter 5 lab — the starter (a config with four problems)', body: two(tsx(FILE_LAB.trim(), { sm: true }), D(tn(['$ npx tailwindcss -i in.css -o out.css   # the starter, as given', ...LAB].join('\n'), { fs: 14, wrap: 52, title: V3 }),
      box('The situation', 'An order card for a shop. The build is green; three spacing classes produce nothing, half the palette is unused, two colours are named after a theme, and the card drifts with <code>left</code>.', 'lam')), 'r64'),
    en: 'The chapter five lab. Here is the starter config, with four problems hidden in it. The build is green, but three spacing classes produce nothing, half the palette is unused, two colours are named after a theme, and the card drifts by animating left.' },
  { t: 'Chapter 5 lab — tasks, rubric, challenge', body: two(steps(['Find why <code>p-6</code>, <code>p-4</code>, <code>mt-2</code> vanished — fix with ONE move (5.1)', 'Audit the colours: which are used 0 times? decide, with a reason each (5.2)', 'Rename the theme-named colours via the synonym step; prove no pixel changed (5.3)', 'Make the animation transform-only and guard it for reduced motion (5.4)']),
    D(box('Rubric', '① all classes generated · ② audit table with a reason per zero · ③ before/after screenshots identical · ④ Chromium "reduce" ⇒ animation none, Performance: 0 layouts', 'lam'),
      box('Hint ladder', 'Stuck on ①? Compare where <code>spacing</code> sits with lesson 5.1\'s config B. Stuck on ③? Point the new variable at the OLD hex first.', 'xanh'),
      box('Challenge', 'Write the same config for Tailwind 4 with <code>@theme</code> — and show where <code>--*: initial</code> would have caused step 1\'s bug.', '')), 'r46'),
    en: 'The tasks: find why three classes vanished and fix it with one move; audit the colours; rename the theme-named ones through the synonym step and prove no pixel changed; and make the animation transform-only with a reduced-motion guard. The rubric checks each with a real measurement.' },
  { t: 'What an interviewer will ask — and how to answer', body: cmp(['question', 'a strong answer'], [['extend vs theme — what is the difference?', 'extend MERGES into the defaults; theme REPLACES the scale. Replace only on purpose (closed palette, screens). A "lost all styles" bug: read the config diff first.'], ['How do you know a config entry is still used?', 'Count literal uses with grep, then full-text search the bare name (runtime-built classes are invisible). Zero ⇒ ask why before deleting.'], ['How do you name design tokens?', 'Primitive → semantic → component. Name by role (<code>bg-card</code>), not theme (<code>darkbg</code>) or pigment (<code>blue-600</code>). Test: would a redesign make it a lie?'], ['What makes an animation cheap — and accessible?', 'transform/opacity only (no layout per frame); guard long motion with <code>prefers-reduced-motion</code> — CSS block or <code>motion-reduce:</code>.'], ['When would you write or refuse a plugin?', 'Write one to generate from the scale or add a variant. Refuse when its decisions (e.g. .prose colours) fight your theme — and document why.']], { hl: [] }),
    en: 'What an interviewer will ask. Extend versus theme. How you know a config entry is still used. How you name design tokens. What makes an animation cheap and accessible. And when you would write or refuse a plugin. Each answer is one lesson of this chapter, with the measurement behind it.' },
  { t: 'Key terms of this lesson', body: `<div style="display:flex;flex-wrap:wrap;gap:12px">${[
      kw('plugin()', 'addUtilities · addComponents · addVariant · theme()'), kw('generated utility', 'built from your scale'), kw('addVariant', 'a variant on every utility'), kw('@utility / @custom-variant', 'Tailwind 4, in CSS'),
      kw('@tailwindcss/typography', '.prose for HTML you did not write'), kw('prose-invert', 'its dark fix — needs dark:'), kw('bounded cost', '250 lines you control'), kw('documented refusal', 'the comment next to the code'),
    ].join('')}</div>`, to: true,
    en: 'Key terms: plugin with addUtilities, addVariant and theme; generated utility; addVariant; at-utility and at-custom-variant; the typography plugin; prose-invert; a bounded cost; and a documented refusal.' },
  { t: 'Chapter 5 in one slide — and your turn', body: two(cmp(['lesson', 'rule'], [['5.1', '<code>extend</code> merges, <code>theme</code> replaces — read the diff first'], ['5.2', 'audit what you added; a zero is a pointer, not the fix'], ['5.3', 'name by role: primitive → semantic → component'], ['5.4', 'transform only; list every guard mechanism before reporting'], ['5.5', 'plugin to generate or add a variant; refuse — and write why']], { hl: [4] }),
    D(steps(['Do the chapter 5 lab and score it with the rubric', 'Pick one plugin in a project you know; render it on a dark theme', `Write a v4 variant: ${c('@custom-variant hocus (&:hover, &:focus-visible);')}`])), 'r64'),
    en: 'Chapter five in one slide: extend merges and theme replaces; audit what you added; name by role; animate transform and list every guard; and use a plugin to generate or add a variant, or refuse it and write why. Your turn: do the lab, test one plugin on a dark theme, and write a v4 variant.' },
];
export const slides = lamDeck({ chuong: 'Chapter 5 — Configuration: extend, replace, and what it costs', bai: '5.5' }, S);
