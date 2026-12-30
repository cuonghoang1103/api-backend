/**
 * twc-06-4 — Tailwind CSS · Chương 6 · Bài 6.4 "Khi một cái biến là công cụ SAI" (bài web tw-6-4-khi-nao-khong). Soạn máy nhà 18/11/2026 (bu1).
 * Số đo THẬT: scratchpad/twc/demo/t6-4.txt (Tailwind 3.4.19, work.css THẬT) + do-64.mjs + anh.mjs (Chromium) — đóng băng bằng dong.mjs.
 */
/*DU_LIEU*/
const DU_LIEU = {
 "t6-4:hang": "$ sed -n '16p;41,45p;256p' src/app/work/work.css\n   · Bán kính: --w-r-xs 4 · --w-r-sm 6 · --w-r-md 8 · --w-r-lg 12 (pill = 999px).\n  --w-r-sm: 8px;\n  --w-r-md: 10px;\n  --w-r-lg: 14px;\n  --w-radius: var(--w-r-sm);      /* tên cũ — giữ cho mã đang dùng */\n  --w-radius-lg: var(--w-r-md);\n.work-root .rounded-\\[6px\\] { border-radius: var(--w-r-sm); }\n$ grep -rn -e '--w-r-sm:' -e '--w-radius:' src | wc -l | sed 's/^/so cho dinh nghia --w-r-sm + --w-radius: /'; echo \"rounded-[var(--w-radius)]: $(grep -rhoE 'rounded-\\[var\\(--w-radius\\)\\]' src --include=*.tsx | wc -l) lan · rounded-[var(--w-radius-lg)]: $(grep -rhoE 'rounded-\\[var\\(--w-radius-lg\\)\\]' src --include=*.tsx | wc -l) lan · rounded-[6px]: $(grep -rhoE 'rounded-\\[6px\\]' src --include=*.tsx | wc -l) lan\"\nso cho dinh nghia --w-r-sm + --w-radius: 2\nrounded-[var(--w-radius)]: 22 lan · rounded-[var(--w-radius-lg)]: 26 lan · rounded-[6px]: 292 lan",
 "t6-4:bienthe": "$ npx tailwindcss -c bt.config.js -i in.css -o bt.css 2>&1 | tail -1; tr -d '\\n' < bt.css | sed 's/  */ /g; s/}/}\\n/g' | sed '/^ *$/d'\nDone in 98ms.\n.p-4 { padding: 1rem}\n.p-\\[var\\(--pad\\)\\] { padding: var(--pad)}\n@media (min-width: 768px) { .md\\:p-8 { padding: 2rem }\n}",
 "t6-4:file:bt.html": "<div class=\"p-[var(--pad)]\"></div>\n<div class=\"p-4 md:p-8\"></div>\n",
 "t6-4:file:bt.config.js": "module.exports = { content: ['./bt.html'], corePlugins: { preflight: false } };\n",
 "t6-4:file:in.css": "@tailwind utilities;\n",
 "t6-4:lap": "$ python3 lap.py\nbien tren MOI the     15290 byte · gzip   633 · \"--card-bg\" xuat hien 200 lan\nbien tren TO TIEN      9936 byte · gzip   603 · \"--card-bg\" xuat hien   1 lan\nlop bg-slate-800       8490 byte · gzip   566 · \"--card-bg\" xuat hien   0 lan",
 "t6-4:file:lap.py": "# lap.py — 200 the: bien dat tren MOI the (inline) / dat MOT lan tren to tien / lop co dinh — do kich thuoc HTML (tho + gzip)\nimport gzip\nthe = '<div class=\"{c}\"{s}>The {i}</div>'\na = ''.join(the.format(c='bg-[var(--card-bg)] p-4', s=' style=\"--card-bg: #1e293b\"', i=i) for i in range(200))\nb = '<section style=\"--card-bg: #1e293b\">' + ''.join(the.format(c='bg-[var(--card-bg)] p-4', s='', i=i) for i in range(200)) + '</section>'\nc = ''.join(the.format(c='bg-slate-800 p-4', s='', i=i) for i in range(200))\nfor ten, h in [('bien tren MOI the', a), ('bien tren TO TIEN', b), ('lop bg-slate-800', c)]:\n    print(f'{ten:20s} {len(h.encode()):6d} byte · gzip {len(gzip.compress(h.encode(), 9)):5d} · \"--card-bg\" xuat hien {h.count(\"--card-bg:\"):3d} lan')\n",
 "t6-4:lop": "$ npx tailwindcss -c lp.config.js -i in.css -o lp.css 2>&1 | tail -1; echo \"$(grep -c '^\\.' lp.css) quy tac:\"; grep -oE '^\\.[^ {]+' lp.css | tr '\\n' ' '; echo; grep -q 'var\\\\(--x\\\\)' lp.css || echo \"# [var(--x)] — KHONG sinh lop nao\"\nDone in 117ms.\n2 quy tac:\n.flex .items-center \n# [var(--x)] — KHONG sinh lop nao",
 "t6-4:file:lp.html": "<div class=\"[var(--x)]\"></div>\n<div class=\"flex items-center\"></div>\n",
 "t6-4:file:lp.config.js": "module.exports = { content: ['./lp.html'], corePlugins: { preflight: false } };\n",
 "t6-4:hieu": "",
 "t6-4:file:hn.html": "<!doctype html><html><head><meta charset=\"utf-8\"><style>\n  :root { --c: #0891b2; } .o { color: var(--c); display: inline-block; width: 6px; height: 6px; } #hop { --c: #0891b2; }\n  @property --dang { syntax: '<length>'; inherits: false; initial-value: 0px; }\n  .tr { width: 10px; height: 10px; transition: --tho 1s linear, --dang 1s linear; --tho: 0px; --dang: 0px; }\n  .tr.on { --tho: 100px; --dang: 100px; }\n</style></head><body>\n<div id=\"hop\"><span class=\"o\">a</span></div><div id=\"nhieu\"></div><div id=\"t\" class=\"tr\"></div>\n<script>const n = document.getElementById('nhieu'); for (let i = 0; i < 5000; i++) { const s = document.createElement('span'); s.className = 'o'; n.appendChild(s); }</script>\n</body></html>\n",
 "t6-4:noi": "",
 "t6-4:file:wr.html": "<!doctype html><html><head><meta charset=\"utf-8\"><style>\n  /* chep NGUYEN tu frontend/src/app/work/work.css (dong 41-45, 256) + quy tac Tailwind sinh cho rounded-[6px] */\n  .rounded-\\[6px\\] { border-radius: 6px; }\n  .work-root { --w-r-sm: 8px; --w-r-md: 10px; --w-radius: var(--w-r-sm); --w-radius-lg: var(--w-r-md); }\n  .work-root .rounded-\\[6px\\] { border-radius: var(--w-r-sm); }\n  div div { width: 220px; height: 70px; background: #0891b2; margin: 10px; color: #fff; font: 700 18px system-ui; display: flex; align-items: center; justify-content: center; }\n</style></head><body>\n  <div><div id=\"ngoai\" class=\"rounded-[6px]\">rounded-[6px] · ngoài</div></div>\n  <div class=\"work-root\"><div id=\"trong\" class=\"rounded-[6px]\">rounded-[6px] · trong</div></div>\n</body></html>\n",
 "do-64:doi-root": {
  "trungViMs": 7.4,
  "RecalcStyleCount": 40,
  "RecalcStyleMs": 306.8,
  "soPhanTu": 5001
 },
 "do-64:doi-hop": {
  "trungViMs": 0,
  "RecalcStyleCount": 40,
  "RecalcStyleMs": 0.3,
  "soPhanTu": 5001
 },
 "do-64:property": {
  "tho": "100px",
  "dang": "49.99px",
  "sau": "500ms / 1s"
 },
 "do-64:workRadius": {
  "ngoai": "6px",
  "trong": "8px"
 },
 "do-64:lopBien": {
  "bien": "block",
  "that": "flex"
 },
 "anh-twc-6-4:wr": {
  "url": "http://127.0.0.1:20164/c64/wr.html",
  "vp": [
   260,
   200
  ],
  "rect": {
   "#ngoai": [
    18,
    10,
    220,
    70
   ],
   "#trong": [
    18,
    90,
    220,
    70
   ]
  },
  "console": [],
  "ketQua": {
   "s": "[\"6px\",\"8px\"]"
  }
 }
};
/*HET_DU_LIEU*/
import { lamDeck, tsx, css, html, tn, br, box, two, steps, kw, c, cmp, meter } from './_twc-en.mjs';

export const deck = { key: 'twc-06-4', code: 'TWC 6.4', title: 'When a variable is the wrong tool', sub: 'Chapter 6 · Lesson 6.4' };
const O = (k) => { const v = DU_LIEU[`t6-4:${k}`]; if (v === undefined) throw new Error('thiếu ' + k); return v; };
const Q = (k) => { const v = DU_LIEU[`do-64:${k}`]; if (!v) throw new Error('thiếu đo ' + k); return v; };
const A = (k) => { const v = DU_LIEU[`anh-twc-6-4:${k}`]; if (!v) throw new Error('thiếu ảnh ' + k); return v; };
const D = (...a) => `<div>${a.join('')}</div>`;
const doan = (k, dau) => { const ls = O(k).split('\n'); const i = ls.findIndex((l) => l.startsWith('$ ') && l.includes(dau)); if (i < 0) throw new Error('không thấy ' + dau + ' trong ' + k); const r = []; for (let j = i + 1; j < ls.length && !ls[j].startsWith('$ '); j++) r.push(ls[j]); return r; };
const V3 = 'terminal — home lab · Node 22.22.2 · Tailwind 3.4.19 (real)', KHO = 'frontend/ of cuongthai.com · 18/11/2026 (real)';
const trim = (ls) => ls.filter((l) => !/^Done in/.test(l));

// ── số đo (chạy thật t6-4 · máy nhà 18/11/2026)
const HANG = doan('hang', "sed -n"), DEM = doan('hang', 'so cho dinh nghia');
const BT = trim(doan('bienthe', 'bt.config.js')), LAP = doan('lap', 'lap.py'), LP = trim(doan('lop', 'lp.config.js'));
const R0 = Q('doi-root'), R1 = Q('doi-hop'), P = Q('property'), WR = Q('workRadius'), LB = Q('lopBien');
const n6 = +DEM[1].match(/rounded-\[6px\]: (\d+)/)[1], nR = +DEM[1].match(/w-radius\)\]: (\d+)/)[1], nRL = +DEM[1].match(/w-radius-lg\)\]: (\d+)/)[1];
const byte = LAP.map((l) => ({ ten: l.slice(0, 20).trim(), tho: +l.match(/(\d+) byte/)[1], gz: +l.match(/gzip +(\d+)/)[1] }));
if (WR.trong !== '8px' || WR.ngoai !== '6px' || LB.bien !== 'block' || P.tho !== '100px' || !(parseFloat(P.dang) > 30 && parseFloat(P.dang) < 70)) throw new Error('Chromium đổi');
if (!HANG[0].includes('--w-r-sm 6') || !HANG[1].includes('--w-r-sm: 8px') || !LP.at(-1).includes('KHONG')) throw new Error('kho đổi');
const tiLe = (byte[0].tho / byte[2].tho - 1) * 100, tiLeGz = (byte[0].gz / byte[2].gz - 1) * 100;

export const S = [
  { cover: true, nhan: 'Chapter 6 · Lesson 6.4', t: 'When a variable is<br>the WRONG tool', sub: 'Three lessons showed variables solving what nothing else could. That success is exactly why this one is needed: four cases where a variable is the wrong answer — measured',
    en: 'Lesson six point four. Three lessons showed CSS variables solving problems nothing else could. That success is why we need this one: four cases where a variable is the wrong tool, each measured.' },
  { t: 'What you will take away from this lesson', to: true, giua: true, body: `<ul>
    <li>The one test: <b>name the axis</b> the value varies along — or use the utility</li>
    <li>Case 1, measured in this repo: <code>rounded-[6px]</code> that renders <b>${WR.trong}</b></li>
    <li>Case 2 and 3: a variant already does it · per-element variables undo deduplication</li>
    <li>Case 4: a variable can <b>never</b> become a class name</li>
    <li>Performance in proportion: <b>${R0.trungViMs} ms</b> per change on :root vs a small box, and <code>@property</code></li></ul>`,
    en: `Five takeaways: the one test, name the axis; case one in this repo, a rounded six pixel class that renders eight; variants and the deduplication trap; why a variable never becomes a class; and performance in proportion.` },
  { t: 'Case 1 — a value that is genuinely constant', body: two(D(tn(['$ sed -n \'16p;41,45p;256p\' src/app/work/work.css', ...HANG, '$ grep … | wc -l', ...DEM].join('\n'), { fs: 13, wrap: 66, title: KHO })),
    D(box('The test: name the axis', 'Theme, container, user preference, runtime state. Cannot name one? Use the utility. "It might change later" does not count — a config entry already gives one place to change it.', 'lam'),
      box('What this repo shows', `<code>--w-radius</code> → <code>var(--w-r-sm)</code> → <code>8px</code>. Defined once, never varies by theme — yet <code>rounded-[var(--w-radius)]</code> is written ${nR} times and <code>-lg</code> ${nRL} times. The header comment still says <b>6</b>.`, 'do2')), 'r55'),
    en: `Case one: a value that never varies. In the real work dot css, w-radius points to w-r-sm, which is eight pixels, defined once and never themed, yet written ${nR} plus ${nRL} times through a variable. And the comment above it still says six.` },
  { t: 'Case 1, measured: the class says 6px', body: two(D(css(`/* work.css (real) */
.work-root .rounded-\\[6px\\] {
  border-radius: var(--w-r-sm);  /* = 8px */
}`, { sm: true }), br('twc-06-4', 'wr', { url: '127.0.0.1:20164/c64/wr.html', vp: 260, h: 180, w: 420 })),
    D(cmp(['where', 'computed border-radius'], [['outside <code>.work-root</code>', WR.ngoai], ['inside <code>.work-root</code>', `<b>${WR.trong}</b>`]], { hl: [1] }),
      box(`${n6} uses of rounded-[6px] — which ones are 8px?`, 'Answering "what does this look like" now needs two files and knowledge of the ancestor. That is the indirection a constant variable buys you — for nothing.', 'do2'),
      box('Fix', 'One named radius in the config (<code>rounded-card</code>), or the utility that says what it renders.', 'xanh')), 'r46'),
    en: `Measured in Chromium with the real rule: outside work-root, rounded six pixel is six. Inside, a variable override makes it eight. There are ${n6} uses of that class; knowing which are really eight needs two files and the ancestor.` },
  { t: 'Case 2 — something a variant already expresses', body: two(D(html(`<!-- wrong: responsive through a variable -->
<div class="p-[var(--pad)]" style="--pad: 1rem">

<!-- right: the mechanism built for it -->
<div class="p-4 md:p-8">`, { sm: true }), tn(['$ npx tailwindcss -c bt.config.js …', ...BT].join('\n'), { fs: 15, wrap: 56, title: V3 })),
    D(box('You write the media query anyway', 'A media query cannot be a variable value. To make <code>--pad</code> change at 768px you need <code>@media</code> in CSS to set it — two mechanisms doing one job.', 'do2'),
      box('Variants exist for these axes', 'Breakpoints, hover, focus, dark: chapter 2 measured what each compiles to. <code>md:p-8</code> is the media query, generated for you.', 'xanh')), 'r55'),
    en: 'Case two: something a variant already expresses. p-var-pad generates one rule, but to change pad at a breakpoint you still write a media query in CSS. md colon p-8 is that media query, generated for you. Two mechanisms doing one job.' },
  { t: 'Case 3 — the deduplication trap', body: two(D(tn(['$ python3 lap.py   # 200 cards, three ways', ...LAP].join('\n'), { fs: 14, wrap: 64, title: 'terminal — home lab (real)' }),
      meter(byte.map((b, i) => [b.ten, b.tho, ['#dc2626', '#0891b2', '#16a34a'][i]]), { w: 560, nhan: 220, don: 'bytes', fs: 15 })),
    D(box('Moved, not removed', `The class <code>bg-[var(--card-bg)]</code> is generated once — fine. But 200 inline styles are 200 copies in the HTML: <b>+${tiLe.toFixed(0)}%</b> raw vs a class.`, 'do2'),
      box('In proportion', `gzip squeezes most of it back (+${tiLeGz.toFixed(0)}%). The real cost is design: a value per element is <b>data</b>, not a theme.`, 'lam'),
      box('Ancestor = correct · every element = regression', 'One declaration on a container, inherited by all (lesson 6.1). Per element: genuinely dynamic ⇒ inline is honest; a fixed set ⇒ make it a class.', 'xanh')), 'r55'),
    en: `Case three, the deduplication trap. Two hundred cards with the variable on every card: ${byte[0].tho} bytes, against ${byte[2].tho} with a class. Gzip hides most of it, so the real cost is design: a value per element is data, not a theme. Set it on the ancestor.` },
  { t: 'Case 4 — a variable holding a class list', body: two(D(tsx(`// does not work, and fails silently
const cls = 'flex items-center';
<div style={{ '--x': cls }} className="[var(--x)]">`, { sm: true }), tn(['$ npx tailwindcss -c lp.config.js …', ...LP].join('\n'), { fs: 15, wrap: 56, title: V3 }),
      cmp(['element', 'computed display'], [['<code>[var(--x)]</code> + <code>--x: flex items-center</code>', `<b>${LB.bien}</b>`], ['<code>flex items-center</code>', LB.that]], { hl: [0] })),
    D(box('Variables hold property VALUES', 'Not selectors, not class names. There is no mechanism by which a variable becomes a class — Tailwind generates nothing, Chromium renders a plain block.', 'do2'),
      box('The real problem is lesson 0.1', 'Usually an attempt at dynamic classes. One solution: write complete class names literally and pick between them: <code>ok ? "flex items-center" : "hidden"</code>.', 'xanh')), 'r55'),
    en: 'Case four: a variable holding a class list. Tailwind generates nothing for bracket var x, and Chromium renders a plain block. Variables hold property values, never class names. The real problem is lesson zero point one: write complete class names and pick between them.' },
  { t: 'Performance — in proportion, measured', body: two(D(meter([[`change --c on :root (${R0.soPhanTu} readers)`, R0.RecalcStyleMs, '#dc2626'], ['change --c on one small box', Math.max(R1.RecalcStyleMs, 0.3), '#16a34a']], { w: 600, nhan: 330, don: 'ms / 40 changes', fs: 15 }),
      cmp(['', ':root', 'small box'], [['median per change', `<b>${R0.trungViMs} ms</b>`, `&lt; 0.1 ms`], ['style recalc, 40 changes', `${R0.RecalcStyleMs} ms`, `${R1.RecalcStyleMs} ms`]], { hl: [0] })),
    D(box('Changing a variable on :root re-styles the document', `Every descendant that reads it — here ${R0.soPhanTu} elements, ${R0.trungViMs} ms each time. Once for a theme toggle: fine.`, 'lam'),
      box('Not fine in a loop', `Sixty times a second in <code>requestAnimationFrame</code> is ${(R0.trungViMs * 60).toFixed(0)} ms of style work per second. Set the variable on the <b>smallest</b> ancestor that needs it.`, 'do2'),
      box('A few hundred elements', 'Unmeasurable. This repo has hundreds of variables and no reported issue — do not optimise this.', 'xanh')), 'r55'),
    en: `Performance, in proportion. Changing a variable on root re-styles every reader: ${R0.trungViMs} milliseconds per change for five thousand elements. On one small box it is under a tenth of a millisecond. Fine for a theme toggle; not inside an animation loop.` },
  { t: 'Animating a variable — and deep chains', body: two(D(css(`@property --dang { syntax: '<length>'; inherits: false; initial-value: 0px; }
.tr    { transition: --tho 1s linear, --dang 1s linear; }
.tr.on { --tho: 100px; --dang: 100px; }`, { sm: true }),
      cmp(['property', 'value at 500 ms of a 1 s transition'], [['<code>--tho</code> (not registered)', `<b>${P.tho}</b> — snapped`], ['<code>--dang</code> (<code>@property &lt;length&gt;</code>)', `<b>${P.dang}</b> — interpolating`]], { hl: [0] })),
    D(box('Custom properties are not interpolatable by default', 'Unregistered, the browser cannot know <code>100px</code> is a length — so it snaps. Usually a sign <code>transform</code> or <code>opacity</code> was the right tool.', 'lam'),
      box('Deep chains', '<code>--w-radius → --w-r-sm → 8px</code> is two levels — normal. Five levels is a design that has lost track of where values come from.', 'do2')), 'r55'),
    en: 'Animating a variable. Measured halfway through a one-second transition: the unregistered one has already snapped to a hundred pixels; the one registered with at-property is at fifty. And chains: two levels, like w-radius, is normal; five is lost.' },
  { t: 'The rule — and the trap', body: two(D(steps([
      'A <b>utility</b> already says it? → use it (<code>rounded-lg</code>)',
      'A <b>variant</b> expresses the axis? → <code>md:</code> <code>hover:</code> <code>dark:</code>',
      'A design value used everywhere? → a <b>config</b> entry (chapter 5)',
      'One-off? → an <b>arbitrary value</b> <code>[13px]</code>',
      'One class must resolve differently by context it cannot see? → a <b>variable</b>'])),
    D(box('The narrow condition', 'Theme, an ancestor\'s scope, a runtime measurement. Everything outside it is better served by the steps above.', 'xanh'),
      box('Trap — migrating utilities because variables solved theming', 'Spacing, radii, font sizes all get variables. Six months later <code>p-[var(--pad-card)]</code> is everywhere, nobody knows the padding without two files, and none of it ever varied.', 'do2')), 'r55'),
    en: 'The rule, in order: a utility, a variant, a config entry, an arbitrary value, and only then a variable, when one class must resolve differently by context it cannot see. The trap: giving everything a variable because themes worked, until nobody knows what anything is.' },
  { t: 'In real life — and the attacker\'s view', body: two(D(box('Every day', 'Labelling every parcel in a warehouse with the warehouse address, instead of one sign at the gate. The sign (an ancestor) is the variable; the per-parcel label is data.', 'lam'),
      box('At work', 'A PR adds <code>--pad-card</code>. Review question: "which axis does this vary along?" No answer ⇒ <code>p-4</code>. Then: "who sets it, and on which element?"', 'xanh')),
    D(box('The attacker\'s view: inline styles vs CSP', 'A strict Content-Security-Policy without <code>\'unsafe-inline\'</code> blocks injected scripts — and also <code>style="…"</code> attributes. Per-element inline variables push teams to loosen it.', 'do2'),
      box('Real incident', '<b>British Airways, 2018</b>: 22 lines of injected JavaScript (Magecart) skimmed payment cards for about two weeks — around 380,000 transactions. A strict CSP is one of the walls against that.', 'do2'),
      box('Defence you can do', 'Keep CSP strict; set runtime values through <code>el.style.setProperty()</code> (CSSOM, allowed by CSP) instead of string-built <code>style</code> attributes.', 'xanh')), 'r46'),
    en: 'In real life: label the gate, not every parcel. The attacker view: a strict content security policy blocks injected scripts and inline style attributes too. In British Airways twenty eighteen, injected script skimmed card data. Keep CSP strict and set values with setProperty.' },
  { t: 'Key terms of this lesson', body: `<div style="display:flex;flex-wrap:wrap;gap:12px">${[
      kw('axis of variation', 'theme · scope · preference · runtime'), kw('constant variable', 'a rename with extra steps'), kw('variant', 'md: hover: dark:'), kw('per-element value', 'data, not a theme'),
      kw('deduplication', 'moved into markup, not removed'), kw('property value', 'never a class name'), kw('@property', 'registers a type ⇒ interpolates'), kw('decision order', 'utility → variant → config → arbitrary → variable'),
    ].join('')}</div>`, to: true,
    en: 'Key terms: axis of variation; constant variable; variant; per-element value; deduplication; property value; at-property; and the decision order.' },
  { t: 'Your turn — and what to keep', body: two(steps([
      `List your variables; next to each, write its axis — or "none"`,
      `Find constant ones used through brackets: ${c("grep -rhoE '[a-z]+-\\[var\\(--[a-z0-9-]+\\)\\]' src | sort | uniq -c")}`,
      'Find utilities overridden by a variable inside some ancestor (like rounded-[6px])',
      'Check where a JS-driven variable is set: the smallest ancestor?',
    ]), box('Keep these', '<ul><li>A variable earns its indirection only by varying</li><li>Variants for breakpoints and states</li><li>Set on the ancestor, not every element</li><li>Variables are values, never class names</li><li>Change on :root re-styles the document</li></ul>', 'lam'), ''),
    en: 'Your turn: write the axis next to each variable, find constant ones used through brackets, find utilities overridden inside an ancestor, and check where runtime variables are set. Keep: a variable earns its indirection only by varying.' },
];
export const slides = lamDeck({ chuong: 'Chapter 6 — CSS variables as the theme mechanism', bai: '6.4' }, S);
