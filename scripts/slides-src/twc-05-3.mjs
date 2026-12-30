/*DU_LIEU*/
const DU_LIEU = {
 "t5-3:dem": "$ for c in text-text-primary text-text-secondary text-text-muted bg-darkcard border-darkborder bg-darkbg; do printf \"  %-22s %5d\\n\" $c $(grep -rhoE \"\\b$c\\b\" src --include=\"*.tsx\" | wc -l); done\n  text-text-primary       3153\n  text-text-secondary     1811\n  text-text-muted         3623\n  bg-darkcard              537\n  border-darkborder       1315\n  bg-darkbg                614",
 "t5-3:tang1": "$ grep -rhoE \"\\b(bg|text|border)-(slate|gray|zinc|neutral|stone|red|orange|amber|yellow|lime|green|emerald|teal|cyan|sky|blue|indigo|violet|purple|fuchsia|pink|rose)-[0-9]{2,3}\\b\" src --include=\"*.tsx\" | wc -l\n6158\n$ grep -rhoE \"\\bbg-blue-600\\b\" src --include=\"*.tsx\" | wc -l\n0\n$ grep -rhoE \"\\b(bg|text|border)-\\[var\\(--[a-z0-9-]+\\)\\]\" src --include=\"*.tsx\" | wc -l\n12522",
 "t5-3:ditru": "$ npx tailwindcss -c t53.config.js -i in.css -o o.css 2>&1 | tail -1; tr -d '\\n' < o.css | grep -oE '\\.(bg-darkbg|bg-surface) \\{[^}]*\\}' | sed -E 's/ *--tw-bg-opacity: 1; *//; s/  +/ /g'\nDone in 185ms.\n.bg-darkbg {background-color: rgb(24 25 26 / var(--tw-bg-opacity, 1))}\n.bg-surface { background-color: var(--bg-surface)}",
 "t5-3:file:truoc.html": "<!doctype html><html class=\"__T__\"><head><meta charset=\"utf-8\"><link rel=\"stylesheet\" href=\"o.css\"><style>\n  :root { --bg-surface: #f0f2f5; --text-primary: #050505; }\n  html.theme-dark { --bg-surface: #18191a; --text-primary: #e4e6eb; }\n  body { margin: 0; padding: 14px; font: 15px system-ui, sans-serif; display: flex; gap: 10px; background: #94a3b8; }\n  .o { flex: 1; border-radius: 12px; padding: 12px; }\n</style></head><body>\n  <div class=\"o __BG__ text-text-primary\"><b>Thanh bên</b><br>bề mặt</div>\n  <div class=\"o __BG__ text-text-primary\"><b>Hộp thoại</b><br>bề mặt</div>\n  <div class=\"o __BG__ text-text-primary\"><b>Trang</b><br>bề mặt</div>\n</body></html>\n",
 "t5-3:file:t53.config.js": "module.exports = { content: ['./*.html'], corePlugins: { preflight: false },\n  theme: { extend: { colors: {\n    darkbg: '#18191a',                      // cu: ten THEME, dong cung\n    surface: 'var(--bg-surface)',           // buoc 1: ten VAI TRO moi, BEN CANH cai cu\n    text: { primary: 'var(--text-primary)' },\n  } } } };\n",
 "t5-3:file:in.css": "@tailwind utilities;\n",
 "t5-3:primary": "$ node tl.cjs\n#1877f2  chu tren #ffffff 4.23  ·  nen cho chu #ffffff 4.23  ·  chu tren nen toi #18191a 4.16\n#166fe5  chu tren #ffffff 4.73  ·  nen cho chu #ffffff 4.73  ·  chu tren nen toi #18191a 3.72\n#1260c7  chu tren #ffffff 5.96  ·  nen cho chu #ffffff 5.96  ·  chu tren nen toi #18191a 2.95",
 "t5-3:file:tl.cjs": "// tl.cjs — tuong phan WCAG cua mau accent THAT trong kho (#1877f2) khi lam CHU tren nen trang, va khi lam NEN cho chu trang\nconst L = (h) => { const v = [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16) / 255).map((x) => (x <= 0.03928 ? x / 12.92 : ((x + 0.055) / 1.055) ** 2.4)); return 0.2126 * v[0] + 0.7152 * v[1] + 0.0722 * v[2]; };\nconst tl = (a, b) => { const [x, y] = [L(a), L(b)].sort((p, q) => q - p); return ((x + 0.05) / (y + 0.05)).toFixed(2); };\nfor (const m of ['#1877f2', '#166fe5', '#1260c7']) console.log(`${m}  chu tren #ffffff ${tl(m, '#ffffff')}  ·  nen cho chu #ffffff ${tl('#ffffff', m)}  ·  chu tren nen toi #18191a ${tl(m, '#18191a')}`);\n",
 "t5-3:pixel": "$ python3 so-anh.py b0.png b3.png\nb0.png 223e3eabe28e · b3.png 223e3eabe28e · vung khac: None\n$ python3 so-anh.py b4cu.png b4.png\nb4cu.png 79c1100fc51f · b4.png 4439f87e251b · vung khac: (28, 28, 1172, 156)",
 "t5-3:file:so-anh.py": "# so-anh.py a.png b.png — hai anh Chromium co GIONG TUNG PIXEL khong?\nimport sys, hashlib\nfrom PIL import Image, ImageChops\na, b = (Image.open(p).convert('RGB') for p in sys.argv[1:3])\nh = lambda im: hashlib.sha256(im.tobytes()).hexdigest()[:12]\nprint(f'{sys.argv[1].split(\"/\")[-1]} {h(a)} · {sys.argv[2].split(\"/\")[-1]} {h(b)} · vung khac: {ImageChops.difference(a, b).getbbox()}')\n",
 "anh-twc-5-3:b0": {
  "url": "http://127.0.0.1:20153/c53/b0.html",
  "vp": [
   600,
   110
  ],
  "rect": {},
  "console": [],
  "ketQua": {
   "s": "[\"rgb(24, 25, 26)\",\"rgb(24, 25, 26)\",\"rgb(24, 25, 26)\"]"
  }
 },
 "anh-twc-5-3:b3": {
  "url": "http://127.0.0.1:20153/c53/b3.html",
  "vp": [
   600,
   110
  ],
  "rect": {},
  "console": [],
  "ketQua": {
   "s": "[\"rgb(24, 25, 26)\",\"rgb(24, 25, 26)\",\"rgb(24, 25, 26)\"]"
  }
 },
 "anh-twc-5-3:b4cu": {
  "url": "http://127.0.0.1:20153/c53/b4cu.html",
  "vp": [
   600,
   110
  ],
  "rect": {},
  "console": [],
  "ketQua": {
   "s": "[\"rgb(24, 25, 26)\",\"rgb(24, 25, 26)\",\"rgb(24, 25, 26)\"]"
  }
 },
 "anh-twc-5-3:b4": {
  "url": "http://127.0.0.1:20153/c53/b4.html",
  "vp": [
   600,
   110
  ],
  "rect": {},
  "console": [],
  "ketQua": {
   "s": "[\"rgb(240, 242, 245)\",\"rgb(240, 242, 245)\",\"rgb(240, 242, 245)\"]"
  }
 }
};
/*HET_DU_LIEU*/
import { lamDeck, tsx, css, tn, br, box, two, steps, kw, c, cmp, meter, tiers } from './_twc-en.mjs';

export const deck = { key: 'twc-05-3', code: 'TWC 5.3', title: 'Name by ROLE, not by APPEARANCE', sub: 'Chapter 5 · Lesson 5.3' };
const O = (k) => { const v = DU_LIEU[`t5-3:${k}`]; if (v === undefined) throw new Error('thiếu ' + k); return v; };
const A = (k) => { const v = DU_LIEU[`anh-twc-5-3:${k}`]; if (!v) throw new Error('thiếu ảnh ' + k); return v; };
const D = (...a) => `<div>${a.join('')}</div>`;
const doan = (k, dau) => { const ls = O(k).split('\n'); const i = ls.findIndex((l) => l.startsWith('$ ') && l.includes(dau)); if (i < 0) throw new Error('không thấy ' + dau + ' trong ' + k); const r = []; for (let j = i + 1; j < ls.length && !ls[j].startsWith('$ '); j++) r.push(ls[j]); return r; };
const B = (ten, o) => br('twc-05-3', ten, { vp: 600, ...o });
const KHO = 'frontend/ of cuongthai.com · 17/11/2026 (real)', V3 = 'terminal — home lab · Node 22.22.2 · Tailwind 3.4.19 (real)';
const vn = (n) => n.toLocaleString('en-US');

// ── số đo (chạy thật t5-3 · kho f2839bbe6 · máy nhà 17/11/2026)
const DEM = doan('dem', 'for c in'); const d = Object.fromEntries(DEM.map((l) => l.trim().split(/\s+/)).map(([k, v]) => [k, +v]));
const nVT = d['text-text-primary'] + d['text-text-secondary'] + d['text-text-muted'], nTH = d['bg-darkcard'] + d['border-darkborder'] + d['bg-darkbg'];
const T1 = +doan('tang1', 'slate|gray')[0], BLUE = +doan('tang1', 'bg-blue-600')[0], T2 = +doan('tang1', 'var\\(--')[0];
const CSSO = doan('ditru', 'npx tailwindcss').filter((l) => !l.startsWith('Done'));
const TL = doan('primary', 'node tl.cjs'), PX0 = doan('pixel', 'b0.png b3.png')[0], PX4 = doan('pixel', 'b4cu.png b4.png')[0];
if (nVT < nTH || !PX0.endsWith('vung khac: None') || PX4.endsWith('None')) throw new Error('đo đổi');
if (!TL[0].startsWith('#1877f2  chu tren #ffffff 4.23')) throw new Error('tương phản đổi');
const tl = TL.map((l) => l.match(/[\d.]+/g).slice(-3));

export const S = [
  { cover: true, nhan: 'Chapter 5 · Lesson 5.3', t: 'Name by ROLE,<br>not by APPEARANCE', sub: 'Lesson 5.2 found four colours used zero times. The imbalance was caused by NAMING: darkbg puts a THEME into the name of a ROLE — and at 600 call sites it can never change theme again',
    en: 'Lesson five point three. Lesson five point two found the light half of a palette unused. The cause was naming: darkbg puts a theme into the name of a role, and at six hundred call sites it can never change theme again.' },
  { t: 'What you will take away from this lesson', to: true, giua: true, body: `<ul>
    <li>Three tiers: <b>primitive</b> → <b>semantic</b> → <b>component</b></li>
    <li>One mechanical question that tests any name: "would a design change make it a <b>lie</b>?"</li>
    <li>This repo does it right AND wrong side by side: <b>${vn(nVT)}</b> role-named vs <b>${vn(nTH)}</b> theme-named</li>
    <li>A four-step migration — re-run in Chromium: step 3 is <b>pixel-identical</b></li>
    <li>The trap: semantic names that are secretly pigments — measured contrast</li></ul>`,
    en: `Five takeaways: three tiers, primitive, semantic, component; one question that tests any name; this repo doing it right and wrong side by side, ${nVT} role-named uses against ${nTH} theme-named; a four-step migration that stays pixel-identical; and the trap of semantic names that are secretly pigments.` },
  { t: 'Three tiers', body: two(tiers([['list', '1 · primitive', 'slate-900 · #0f172a — raw pigment', '#64748b'], ['link', '2 · semantic', '--bg-card — what it is FOR', '#0891b2'], ['code', '3 · component', 'bg-card — the class you type', '#16a34a']], { w: 700, th: 84, gap: 30 }),
    D(box('Tier 1: Tailwind\'s default palette', 'Referencing it straight from a component is what turns a redesign into a find-and-replace.', 'lam'),
      box('Tier 2: can be re-pointed', 'The role stays TRUE while the pigment underneath changes — one value per theme.', 'xanh'),
      box('Tier 3: the only tier in 49,298 class attributes', 'So it is the one whose name has to <b>survive</b>. It should reference tier 2, never tier 1.', '')), 'r64'),
    en: 'Three tiers. Primitive: raw pigment like slate nine hundred, no meaning, never changes. Semantic: what the colour is for, like bg-card, re-pointed per theme. Component: the class you type, which should point at tier two and never tier one.' },
  { t: 'Test any name with ONE question', body: two(cmp(['naming by', 'example', 'breaks when'], [['<b>theme</b>', '<code>darkbg</code>, <code>lightcard</code>', 'a second theme appears — the whole point of themes'], ['<b>pigment</b>', '<code>bg-blue-600</code> for a primary button', 'the brand changes — and the rename is not mechanical'], ['<b>location</b>', '<code>sidebar-bg</code>', 'the same surface appears in a dialog'], ['<b>role</b>', '<code>bg-card</code>, <code>text-muted</code>, <code>border-subtle</code>', 'survives rebrand, new theme, new layout']], { hl: [3] }),
    D(box('The question', '"If the design CHANGES, does this name become a <b>LIE</b>?"', 'do2'),
      box('Two lies', 'Rebrand blue → green: <code>bg-blue-600</code> is wrong everywhere it means "primary action". Switch to light: <code>bg-darkcard</code> is wrong everywhere it means "card surface".', 'lam'),
      box('Why rename is not mechanical', 'Some blues mean "primary", some just mean "blue". A tool cannot tell which — you must read every site.', 'xanh')), 'r64'),
    en: 'Test any name with one question: if the design changes, does this name become a lie? Named by theme, it breaks at the second theme. Named by pigment, it breaks at a rebrand. Named by location, it breaks in a dialog. Named by role, it survives all three.' },
  { t: 'This repo does it right AND wrong — side by side', body: two(D(tn(['$ for c in text-text-primary … bg-darkbg; do … grep -rhoE "\\b$c\\b" … | wc -l; done', ...DEM].join('\n'), { fs: 15, wrap: 64, title: KHO }),
      meter([['role-named', nVT, '#16a34a'], ['theme-named', nTH, '#334155']], { w: 540, nhan: 150, don: '', fs: 18 })),
    D(box('RIGHT — a role, resolved per theme', `<code>primary / secondary / muted</code> = roles. <b>${vn(nVT)}</b> uses, correct in both themes with no second code path. August 2026: 4,304.`, 'xanh'),
      box('WRONG — a theme name, hard-coded', `<code>dark…</code> = a theme in the name. <b>${vn(nTH)}</b> uses. Lesson 5.2 measured what that costs.`, 'do2'),
      box('Why the right one is longer to type', '<code>text-text-primary</code> stutters because the family is called <code>text</code> inside <code>colors</code>. Calling it <code>fg</code> gives <code>text-fg-primary</code>. Awkwardness pushes people back to <code>bg-darkcard</code> — which reads better and is wrong.', 'lam')), 'r46'),
    en: `This repo does it right and wrong side by side. The role names, primary, secondary, muted, are used ${nVT} times and work in both themes. The theme names, dark-something, are used ${nTH} times. And the right one is longer to type, which is a real cost worth naming.` },
  { t: 'How many references skip tier 2? Measured', body: two(D(tn(['$ grep -rhoE "\\b(bg|text|border)-(slate|gray|…|rose)-[0-9]{2,3}\\b" src … | wc -l', String(T1), '$ grep -rhoE "\\bbg-blue-600\\b" src … | wc -l', String(BLUE), '$ grep -rhoE "\\b(bg|text|border)-\\[var\\(--[a-z0-9-]+\\)\\]" src … | wc -l', String(T2)].join('\n'), { fs: 14, wrap: 58, title: KHO }),
      tsx(`// tier 1: a rebrand must read this
<button className="bg-sky-500">
// tier 2: names the role only
<button className="bg-[var(--accent)]">`, { sm: true })),
    D(meter([['tier 1 (palette)', T1, '#64748b'], ['tier 2 via var()', T2, '#0891b2']], { w: 520, nhan: 170, don: '', fs: 18 }),
      box('Read it', `<b>${vn(T1)}</b> class uses reference Tailwind\'s raw palette directly (tier 1 in a component). <b>${vn(T2)}</b> go through a CSS variable — the repo routes twice as much through tier 2, but a rebrand would still have ${vn(T1)} sites to read.`, 'lam'),
      box('When tier 1 is fine', 'One-off illustrations, a status dot that is red in every theme. Rule: anything that must follow the theme or the brand goes through tier 2.', 'xanh')), ''),
    en: `How many references skip tier two? ${T1} class uses point straight at Tailwind's raw palette, tier one inside components. ${T2} go through a CSS variable. The repo routes about twice as much through tier two, but a rebrand would still have thousands of sites to read one by one.` },
  { t: 'The migration, in four steps', body: two(steps([
      `<b>ADD</b> the new name beside the old: ${c("surface: 'var(--bg-surface)'")} next to ${c('darkbg')} — both work, nothing breaks`,
      `<b>POINT</b> the variable at the OLD value: ${c('--bg-surface: #18191a')} in the dark block — the new class renders identically`,
      '<b>MIGRATE</b> call sites in batches — 600 sites, by feature area, each batch verifiable',
      '<b>NOW</b> a light theme is possible: set <code>--bg-surface</code> to a light value — every migrated site follows',
    ]), D(tn(['$ npx tailwindcss -c t53.config.js -i in.css -o o.css', ...CSSO].join('\n'), { fs: 15, wrap: 54, title: V3 }),
      box('The step people skip is step 2', 'Renaming AND re-valuing in one commit makes every visual difference ambiguous: a rename bug or an intended colour change? Make the new name a <b>synonym</b> first.', 'do2'),
      box('Boring is the goal', 'Step 2 turns a risky 600-site refactor into a dull one.', 'xanh')), 'r64'),
    en: 'The migration in four steps. Add the new name beside the old. Point its variable at the old value, so the new class renders identically. Migrate call sites in batches. Only then set a light value, and every migrated site follows. The step people skip is step two.' },
  { t: 'Proof: step 3 changes NO pixel; step 4 changes all of them', body: two(D(B('b0', { url: '127.0.0.1:20153/c53/b0.html · bg-darkbg (before)', h: 110, w: 540 }), B('b3', { url: '127.0.0.1:20153/c53/b3.html · bg-surface (migrated)', h: 110, w: 540 }), B('b4', { url: '127.0.0.1:20153/c53/b4.html · bg-surface, light theme', h: 110, w: 540 })),
    D(tn(['$ python3 so-anh.py b0.png b3.png', PX0, '$ python3 so-anh.py b4cu.png b4.png', PX4].join('\n'), { fs: 14, wrap: 54, title: V3 }),
      box('Step 3: a synonym', 'Old class and migrated class: same hash, difference region <code>None</code>. A reviewer can approve 600 sites without squinting.', 'xanh'),
      box('Step 4: the reward', 'Light theme: the old <code>bg-darkbg</code> page stays dark; the migrated page turns light — without touching a single call site.', 'lam')), 'r46'),
    en: 'The proof, in Chromium. Before and after migration, the screenshots have the same hash: no pixel changed, so the batch is safe to review. Then the light theme: the old page stays dark, the migrated page turns light, without touching a single call site.' },
  { t: 'The trap: semantic names that are secretly pigments', body: two(D(tn(['$ node tl.cjs   # the repo\'s real accent #1877f2, darkened', ...TL].join('\n'), { fs: 13, wrap: 74, title: V3 }),
      cmp(['accent', 'text on white', 'text on dark #18191a'], [['#1877f2', `${tl[0][0]} ✗`, `${tl[0][2]} ✗`], ['#166fe5', `${tl[1][0]} ✓`, `${tl[1][2]} ✗`], ['#1260c7', `${tl[2][0]} ✓`, `${tl[2][2]} ✗✗`]], { hl: [1] })),
    D(box('bg-primary LOOKS like a role', 'If <code>primary</code> is your brand blue and is used for backgrounds, borders, text AND focus rings, it is a pigment wearing a role\'s name.', 'do2'),
      box('The test: can you change it independently?', `Darken it so link text passes 4.5 on white (${tl[0][0]} → ${tl[1][0]}) and the same colour gets WORSE on dark (${tl[0][2]} → ${tl[1][2]}) — and every button changes too.`, 'lam'),
      box('Split it', '<code>bg-primary</code>, <code>text-on-primary</code>, <code>border-primary</code>, <code>text-link</code> — one role each, each tunable alone.', 'xanh')), 'r46'),
    en: `The trap: semantic names that are secretly pigments. The repo's real accent blue as link text on white gives ${tl[0][0]}, under the 4.5 minimum. Darken it to pass, and the same colour gets worse on dark backgrounds, and every button changes too. One name was carrying several roles: split it.` },
  { t: 'In real life — and the attacker\'s view', body: two(D(box('Every day', 'A hospital labels a drawer "<b>blue box</b>" instead of "<b>emergency meds</b>". New boxes are green: staff open the wrong drawer at 3 a.m. Name the drawer by what it is FOR.', 'lam'),
      box('At work', 'Before a rebrand or dark-mode ticket, grep tier-1 references and theme-named classes. The count is your estimate; the four-step migration is your plan.', 'xanh')),
    D(box('The attacker\'s view: names that lie get trusted', 'Security UI relies on colour meaning: green padlock, red warning. When "success-green" is just <code>green-500</code> reused for a promo banner, a phishing page — or an injected banner — can borrow the trusted look.', 'do2'),
      box('Real incident', '<b>2017 IDN homograph</b>: researcher Xudong Zheng registered <code>xn--80ak6aa92e.com</code>, shown as "apple.com" with a valid padlock in Chrome and Firefox. The browser\'s trusted signal looked identical for a lying name. Browsers then changed how such names display.', 'do2'),
      box('Defence you can do', 'Reserve role tokens for trust signals (<code>--status-danger</code>, <code>--status-success</code>) and never reuse them for decoration; show the real domain in your own security emails.', 'xanh')), 'r46'),
    en: 'In real life: a drawer labelled blue box instead of emergency meds. The attacker view: in twenty seventeen a researcher registered a punycode domain that Chrome and Firefox displayed as apple dot com with a valid padlock. Names that lie get trusted. Reserve role tokens for trust signals.' },
  { t: 'Key terms of this lesson', body: `<div style="display:flex;flex-wrap:wrap;gap:12px">${[
      kw('primitive token', 'raw pigment: slate-900'), kw('semantic token', 'what it is FOR: --bg-card'), kw('component class', 'what you type: bg-card'), kw('the lie test', 'does a design change make it false?'),
      kw('theme-named', 'darkbg — breaks at theme 2'), kw('pigment-named', 'bg-blue-600 — breaks at rebrand'), kw('synonym step', 'new name = old value first'), kw('pigment in disguise', 'one name, many roles ⇒ split'),
    ].join('')}</div>`, to: true,
    en: 'Key terms: primitive token; semantic token; component class; the lie test; theme-named; pigment-named; the synonym step; and a pigment in disguise.' },
  { t: 'Your turn — and what to keep', body: two(steps([
      'List your 10 most-used custom colour names; apply the lie test to each',
      `Count tier-1 references: ${c('grep -rhoE "(bg|text|border)-(slate|…)-[0-9]+" src | wc -l')}`,
      'Migrate ONE theme-named colour with the four steps; screenshot before/after',
      'Find one name used for 3+ roles; split it',
    ]), box('Keep these', '<ul><li>Primitive → semantic → component</li><li>Name by role: it survives rebrand, theme and layout</li><li>Migrate via a synonym first — boring is the goal</li><li>One name, one role</li></ul>', 'lam'), ''),
    en: 'Your turn: apply the lie test to your ten most-used colour names, count tier-one references, migrate one theme-named colour with the four steps, and split one name that carries several roles. Keep: name by role; migrate through a synonym first; one name, one role.' },
];
export const slides = lamDeck({ chuong: 'Chapter 5 — Configuration: extend, replace, and what it costs', bai: '5.3' }, S);
