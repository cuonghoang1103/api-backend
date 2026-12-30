/*DU_LIEU*/
const DU_LIEU = {
 "t5-2:soat": "$ for c in darkbg darkcard darksurface darkborder lightbg lightcard lightsurface lightborder; do n=$(grep -rhoE \"\\b(bg|text|border|ring|divide|from|to|via)-$c\\b\" src --include=\"*.tsx\" | wc -l); printf \"  %-14s %5d\\n\" \"$c\" \"$n\"; done\n  darkbg           618\n  darkcard         555\n  darksurface       13\n  darkborder      1397\n  lightbg            0\n  lightcard          0\n  lightsurface       0\n  lightborder        0",
 "t5-2:chuthich": "$ grep -nE \"theme colors|darkbg:|lightbg:\" tailwind.config.ts\n52:        // Dark theme colors\n53:        darkbg: \"#18191a\",\n57:        // Light theme colors (Facebook-like)\n58:        lightbg: \"#f0f2f5\",",
 "t5-2:toanvan": "$ grep -rnE \"lightbg|lightcard|lightsurface|lightborder\" src | wc -l\n0\n$ grep -rnE \"lightbg|lightcard|lightsurface|lightborder\" . --exclude-dir=node_modules --exclude-dir=.next | cut -c1-90\n./tailwind.config.ts:58:        lightbg: \"#f0f2f5\",\n./tailwind.config.ts:59:        lightcard: \"#ffffff\",\n./tailwind.config.ts:60:        lightsurface: \"#f0f2f5\",\n./tailwind.config.ts:61:        lightborder: \"#dddfe2\",",
 "t5-2:ho": "$ for c in neon text studio cat state tone accent; do n=$(grep -rhoE \"\\b(bg|text|border|ring|from|to|via|shadow|fill)-$c(-|\\b)\" src --include=\"*.tsx\" | wc -l); printf \"  %-8s %5d\\n\" \"$c\" \"$n\"; done\n  neon      4578\n  text      8596\n  studio     528\n  cat          4\n  state       17\n  tone       971\n  accent       2",
 "t5-2:all": "$ ./tsx soat-all.mts\n77 mau tuy bien trong extend.colors\n  0       30  cat-alphabet-bg:0 cat-alphabet-fg:0 cat-alphabet-icon:0 cat-vocab-bg:0 cat-vocab-fg:0 cat-grammar-bg:0 cat-grammar-fg:0 …\n  1-3      9  cat-vocab-icon:1 cat-ai-icon:3 tone-fuchsia:3 tone-teal:2 tone-lime:2 tone-purple:3 state-wrong:2 …\n  4-99    21  tone-cyan:79 tone-sky:60 tone-indigo:13 tone-rose:59 tone-red:73 tone-orange:43 tone-yellow:22 …\n  100+    17  tone-amber:103 tone-emerald:156 tone-violet:243 darkbg:618 darkcard:555 darkborder:1398 neon-indigo:323 …",
 "t5-2:file:soat-all.mts": "// soat-all.mts — dem luot dung NGUYEN VAN cua MOI mau tuy bien trong extend.colors cua kho (that), xep vao 4 ngan nhu bai 5.2.\nimport { execFileSync } from 'node:child_process';\nimport * as M from './kho/tailwind.config.ts';\nconst c: any = (M as any).default?.theme ? (M as any).default : (M as any).default?.default;\nconst ten: string[] = [];\nconst di = (o: any, p: string) => { for (const [k, v] of Object.entries(o)) { const n = k === 'DEFAULT' ? p : (p ? p + '-' : '') + k; if (v && typeof v === 'object') di(v, n); else ten.push(n); } };\ndi(c.theme.extend.colors, '');\nconst tat = execFileSync('bash', ['-c', \"grep -rhoE '\\\\b(bg|text|border|ring|divide|from|to|via|shadow|fill|stroke|outline|decoration|placeholder|caret|accent)-[a-z0-9-]+' kho/src --include=*.tsx\"], { maxBuffer: 1 << 28 }).toString().split('\\n');\nconst dem = new Map<string, number>(); for (const l of tat) { const k = l.replace(/^[a-z]+-/, ''); dem.set(k, (dem.get(k) || 0) + 1); }\nconst ngan: Record<string, string[]> = { '0': [], '1-3': [], '4-99': [], '100+': [] };\nfor (const t of ten) { const n = dem.get(t) || 0; ngan[n === 0 ? '0' : n <= 3 ? '1-3' : n < 100 ? '4-99' : '100+'].push(`${t}:${n}`); }\nconsole.log(`${ten.length} mau tuy bien trong extend.colors`);\nfor (const [k, v] of Object.entries(ngan)) console.log(`  ${k.padEnd(6)} ${String(v.length).padStart(3)}  ${v.slice(0, 7).join(' ')}${v.length > 7 ? ' …' : ''}`);\n",
 "t5-2:trang": "$ npx tailwindcss -c t52.config.js -i in.css -o p.css 2>&1 | tail -1; grep -oE '^\\.(bg|border|text|dark)[^ {]*' p.css | tr '\\n' ' '\nDone in 333ms.\n.border-\\[\\#8885\\] .border-darkborder .border-lightborder .bg-\\[var\\(--bg-card\\)\\] .bg-darkcard .bg-lightcard .text-text-primary .dark\\:border-darkborder:is(.dark .dark\\:bg-darkcard:is(.dark ",
 "t5-2:file:p.html": "<!doctype html><html class=\"__T__\"><head><meta charset=\"utf-8\"><link rel=\"stylesheet\" href=\"p.css\"><style>\n  /* gia tri THAT tu frontend/src/app/globals.css */\n  :root { --bg-card: #ffffff; --bg-primary: #f0f2f5; --text-primary: #050505; }\n  html.theme-dark { --bg-card: #242526; --bg-primary: #18191a; --text-primary: #e4e6eb; }\n  body { margin: 0; padding: 14px; background: var(--bg-primary); font: 15px system-ui, sans-serif; display: flex; gap: 10px; }\n  .the { flex: 1; border-radius: 12px; padding: 12px; border-width: 2px; }\n</style></head><body>\n  <div id=\"mot\" class=\"the bg-darkcard border-darkborder text-text-primary\"><b>1 · bg-darkcard</b><br>chỉ nửa TỐI của cặp</div>\n  <div id=\"cap\" class=\"the bg-lightcard dark:bg-darkcard border-lightborder dark:border-darkborder text-text-primary\"><b>2 · cặp + dark:</b><br>hai lớp mỗi vai trò</div>\n  <div id=\"bien\" class=\"the bg-[var(--bg-card)] border-[#8885] text-text-primary\"><b>3 · var(--bg-card)</b><br>một lớp, hai theme</div>\n</body></html>\n",
 "t5-2:file:t52.config.js": "const kho = require('../kho/tailwind.config.ts');\nmodule.exports = { ...(kho.default || kho), content: ['./p.html'] };\n",
 "t5-2:file:in.css": "@tailwind base;\n@tailwind utilities;\n",
 "anh-twc-5-2:sang": {
  "url": "http://127.0.0.1:20152/c52/sang.html",
  "vp": [
   620,
   120
  ],
  "rect": {
   "#mot": [
    14,
    14,
    191,
    68
   ],
   "#cap": [
    215,
    14,
    191,
    68
   ],
   "#bien": [
    415,
    14,
    191,
    68
   ]
  },
  "console": [],
  "ketQua": {
   "s": "{\"mot\":{\"bg\":\"rgb(36, 37, 38)\",\"chu\":\"rgb(5, 5, 5)\",\"tl\":\"1.33\"},\"cap\":{\"bg\":\"rgb(255, 255, 255)\",\"chu\":\"rgb(5, 5, 5)\",\"tl\":\"20.38\"},\"bien\":{\"bg\":\"rgb(255, 255, 255)\",\"chu\":\"rgb(5, 5, 5)\",\"tl\":\"20.38\"}}"
  }
 },
 "anh-twc-5-2:toi": {
  "url": "http://127.0.0.1:20152/c52/toi.html",
  "vp": [
   620,
   120
  ],
  "rect": {
   "#mot": [
    14,
    14,
    191,
    68
   ],
   "#cap": [
    215,
    14,
    191,
    68
   ],
   "#bien": [
    415,
    14,
    191,
    68
   ]
  },
  "console": [],
  "ketQua": {
   "s": "{\"mot\":{\"bg\":\"rgb(36, 37, 38)\",\"chu\":\"rgb(228, 230, 235)\",\"tl\":\"12.30\"},\"cap\":{\"bg\":\"rgb(36, 37, 38)\",\"chu\":\"rgb(228, 230, 235)\",\"tl\":\"12.30\"},\"bien\":{\"bg\":\"rgb(36, 37, 38)\",\"chu\":\"rgb(228, 230, 235)\",\"tl\":\"12.30\"}}"
  }
 }
};
/*HET_DU_LIEU*/
import { lamDeck, tsx, tn, br, box, two, steps, kw, c, cmp, meter } from './_twc-en.mjs';

export const deck = { key: 'twc-05-2', code: 'TWC 5.2', title: 'Audit what you added', sub: 'Chapter 5 · Lesson 5.2' };
const O = (k) => { const v = DU_LIEU[`t5-2:${k}`]; if (v === undefined) throw new Error('thiếu ' + k); return v; };
const A = (k) => { const v = DU_LIEU[`anh-twc-5-2:${k}`]; if (!v) throw new Error('thiếu ảnh ' + k); return v; };
const D = (...a) => `<div>${a.join('')}</div>`;
const doan = (k, dau) => { const ls = O(k).split('\n'); const i = ls.findIndex((l) => l.startsWith('$ ') && l.includes(dau)); if (i < 0) throw new Error('không thấy ' + dau + ' trong ' + k); const r = []; for (let j = i + 1; j < ls.length && !ls[j].startsWith('$ '); j++) r.push(ls[j]); return r; };
const B = (ten, o) => br('twc-05-2', ten, { vp: 620, ...o });
const KHO = 'frontend/ of cuongthai.com · 17/11/2026 (real)', V3 = 'terminal — home lab · Node 22.22.2 · Tailwind 3.4.19 (real)';
const vn = (n) => n.toLocaleString('en-US');

// ── số đo (chạy thật t5-2 · kho f2839bbe6 · máy nhà 17/11/2026)
const SO = doan('soat', 'for c in darkbg'), CT = doan('chuthich', 'grep -nE'), TV0 = doan('toanvan', '| wc -l')[0], TV = doan('toanvan', '--exclude-dir');
const HO = doan('ho', 'for c in neon'), ALL = doan('all', 'soat-all');
const so = Object.fromEntries(SO.map((l) => l.trim().split(/\s+/)).map(([k, v]) => [k, +v]));
const ho = Object.fromEntries(HO.map((l) => l.trim().split(/\s+/)).map(([k, v]) => [k, +v]));
const nToi = so.darkbg + so.darkcard + so.darksurface + so.darkborder, nSang = so.lightbg + so.lightcard + so.lightsurface + so.lightborder;
const ngan = Object.fromEntries(ALL.slice(1).map((l) => { const m = l.trim().match(/^(\S+)\s+(\d+)/); return [m[1], +m[2]]; }));
const nMau = +ALL[0].split(' ')[0];
const SG = JSON.parse(A('sang').ketQua.s), TO = JSON.parse(A('toi').ketQua.s);
if (nSang !== 0 || nToi < 2000 || TV0 !== '0' || TV.length !== 4) throw new Error('soát đổi');
if (ho.text < ho.neon || ngan['0'] !== 30) throw new Error('họ đổi');
if (SG.mot.tl !== '1.33' || SG.bien.tl !== '20.38' || TO.mot.tl !== '12.30') throw new Error('Chromium đổi');

export const S = [
  { cover: true, nhan: 'Chapter 5 · Lesson 5.2', t: 'Audit what you added:<br>four colours used exactly 0 times', sub: 'Config entries are written once and never read again. One shell loop turns that invisible cost into a number — and on this repo the number points at a live bug',
    en: 'Lesson five point two. Config entries are written once and never read again. One shell loop turns that invisible cost into a number, and on this repo the number points straight at the root cause of a real bug.' },
  { t: 'What you will take away from this lesson', to: true, giua: true, body: `<ul>
    <li>The audit: dark half used <b>${vn(nToi)}</b> times, light half <b>${nSang}</b></li>
    <li>Why that zero is the <b>root cause</b> of lesson 4.5's black screen — re-run in Chromium</li>
    <li>Why a <b>paired palette</b> fails and a <b>variable palette</b> wins — measured by usage</li>
    <li>The audit as a habit: four buckets, applied to all <b>${nMau}</b> custom colours</li>
    <li>What grep cannot see — and the trap of deleting the zeros and calling it done</li></ul>`,
    en: `Five takeaways: the audit, where the dark half is used ${nToi} times and the light half zero; why that zero is the root cause of lesson four point five; paired versus variable palettes; the audit as a habit over all ${nMau} custom colours; and what grep cannot see.` },
  { t: 'The audit: one loop, eight names', body: two(D(tn(['$ for c in darkbg … lightborder; do', '    n=$(grep -rhoE "\\b(bg|text|border|ring|divide|from|to|via)-$c\\b" \\', '        src --include="*.tsx" | wc -l)', '    printf "  %-14s %5d\\n" "$c" "$n"; done', ...SO].join('\n'), { fs: 15, wrap: 72, title: KHO })),
    D(meter([['dark × 4', nToi, '#334155'], ['light × 4', nSang, '#dc2626']], { w: 380, nhan: 110, don: '', fs: 18 }),
      box('A matched pair — half of it never used', `Dark half: <b>${vn(nToi)}</b> uses. Light half: <b>0</b>. August 2026: 2,677 and 0 — the dark half carries the UI, the light half stays at zero.`, 'do2'),
      box('Why nobody deletes', 'Deleting feels risky; keeping costs nothing <b>visible</b>. The loop makes the cost visible.', 'lam')), 'r64'),
    en: `The audit. One loop counts eight colour names in every tsx file. The four dark ones are used ${nToi} times. The four light ones: zero. Nobody deletes an unused colour because deleting feels risky and keeping costs nothing visible.` },
  { t: 'They were written as a PAIR — and zero is real', body: two(D(tn(['$ grep -nE "theme colors|darkbg:|lightbg:" tailwind.config.ts', ...CT].join('\n'), { fs: 16, wrap: 60, title: KHO }),
      tn(['$ grep -rnE "lightbg|lightcard|lightsurface|lightborder" src | wc -l', TV0, '$ grep -rnE "lightbg|…" . --exclude-dir=node_modules …', ...TV].join('\n'), { fs: 15, wrap: 60, title: KHO })),
    D(box('The comments say it', '<code>// Dark theme colors</code> and <code>// Light theme colors (Facebook-like)</code>: clearly a matched pair. One half is load-bearing; the other half exists only in the config.', 'lam'),
      box('Grep only sees literal classes', 'A name built at runtime (<code>`bg-${x}`</code>) is invisible to it — same blind spot as the lint of lesson 3.3. The honest next step is a <b>full-text search for the bare name</b>: here it finds only the four config lines. The zero stands.', 'xanh')), 'r46'),
    en: 'They were written as a pair: the config comments say dark theme colors and light theme colors. Before trusting a zero, search the bare names everywhere, because grep cannot see class names built at runtime. Here the search finds only the four config lines. The zero is real.' },
  { t: 'The root cause of lesson 4.5 — re-run in Chromium', body: two(D(B('sang', { url: '127.0.0.1:20152/c52/sang.html · light theme', h: 120, w: 540 }), B('toi', { url: '127.0.0.1:20152/c52/toi.html · dark theme', h: 120, w: 540 })),
    D(cmp(['card', 'light', 'dark'], [['1 · <code>bg-darkcard</code> only', `<b>${SG.mot.tl}</b> ✗`, TO.mot.tl], ['2 · <code>bg-lightcard dark:bg-darkcard</code>', SG.cap.tl, TO.cap.tl], ['3 · <code>bg-[var(--bg-card)]</code>', SG.bien.tl, TO.bien.tl]], { hl: [0] }),
      box('Now the mechanism is visible', `Components style themselves with <code>bg-darkcard</code>: a colour whose NAME says dark and whose value never changes. Text follows the theme, the card does not: contrast <b>${SG.mot.tl}</b>. The light partners exist — nothing ever reaches them.`, 'do2')), 'r46'),
    en: `The root cause of lesson four point five, re-run in Chromium with the repo's real config. Card one uses only bg-darkcard: in light mode the text follows the theme but the card stays dark, contrast ${SG.mot.tl}. The light partner exists; nothing ever reaches it.` },
  { t: 'Why the paired palette FAILS', body: two(cmp(['', 'paired palette (what the config declares)', 'variable palette (what the repo migrated to)'], [['names per role', 'two: <code>darkcard</code> + <code>lightcard</code>', 'one: <code>--bg-card</code>'], ['each use site', 'must pick one — needs a <code>dark:</code> variant ⇒ <b>two classes</b>', 'one class, resolved per theme at runtime'], ['forget the second', 'invisible until someone opens the other theme', 'impossible — there is only one thing to write'], ['allowed here?', '<code>dark:</code> is banned outside Notes (lesson 2.4)', 'yes']], { hl: [2] }),
    D(box('No permitted switch', 'The only mechanism to choose between a pair is <code>dark:</code>, which this repo reserves for the Notes wrapper. So the pair could never have worked here.', 'do2'),
      box('One name, two values', '<code>text-text-primary</code> is correct in both themes with no variant and no second code path (chapter 6).', 'xanh')), 'r64'),
    en: 'Why the paired palette fails. Two names per role means every use site must pick one, which needs a dark variant, so two classes. Forget the second and nobody sees it until the other theme opens. A variable palette has one name per role, resolved at runtime: you cannot apply it halfway.' },
  { t: 'Which model actually won — measured by usage', body: two(D(tn(['$ for c in neon text studio cat state tone accent; do', '    … grep -rhoE "\\b(bg|text|…|fill)-$c(-|\\b)" src … | wc -l; done', ...HO].join('\n'), { fs: 14, wrap: 56, title: KHO })),
    D(meter([['text (var)', ho.text, '#0891b2'], ['neon', ho.neon, '#8b5cf6'], ['tone (var)', ho.tone, '#0891b2'], ['studio', ho.studio, '#f59e0b'], ['light pair', 0, '#dc2626']], { w: 560, nhan: 130, don: '', fs: 17 }),
      box('The codebase voted', `<code>text-*</code> — <code>primary</code>, <code>secondary</code>, <code>muted</code>, each a <code>var(--text-…)</code> — is used <b>${vn(ho.text)}</b> times, more than any other custom family. Its conceptual rival, the hard-coded light palette: zero.`, 'xanh')), 'r46'),
    en: `Which model won, measured. The text family, three colours that are CSS variables, is used ${ho.text} times, more than any other custom family. Its conceptual rival, the hard-coded light palette, is used zero times. The codebase voted, and the measurement records the result.` },
  { t: 'The general lesson: entries that need a SECOND step get half-applied', body: two(cmp(['entry', 'the second step it silently needs', 'what happens'], [['a paired colour', 'a <code>dark:</code> twin at every use', 'light theme forgotten (this lesson)'], ['a custom spacing', 'a matching <code>gap</code> on the parent', 'items touch on one screen'], ['a shadow token', 'a specific background behind it', 'invisible on dark surfaces'], ['a variable colour', '— none —', 'correct alone']], { hl: [3] }),
    D(box('Prefer entries that are correct ALONE', 'They cannot be forgotten halfway, because there is no second half.', 'xanh'),
      box('Same shape as code', 'An API where "call <code>init()</code> first" is a rule, not a type, gets called without <code>init()</code>. Config entries are an API for your team.', 'lam')), 'r64'),
    en: 'The general lesson goes beyond colour. Any entry whose correct use needs the developer to remember a second step will eventually be applied halfway: a paired colour, a spacing that needs a matching gap, a shadow that assumes a background. Prefer entries that are correct alone.' },
  { t: 'The audit as a HABIT — all custom colours, four buckets', body: two(D(tn(['$ tsx soat-all.mts   # every leaf of extend.colors, literal uses', ...ALL].join('\n'), { fs: 13, wrap: 74, title: KHO }),
      box(`${ngan['0']} of ${nMau} at zero — including well-designed ones`, 'The <code>cat-*</code> family (CSS variables, correct in both themes) is mostly unused too. Zero means "nobody chose it" — ask why before deleting.', 'lam')),
    cmp(['uses', 'act'], [['<b>0</b>', 'delete — or find out <b>why</b>; zero on half a pair = unadopted design'], ['<b>1–3</b>', 'probably an arbitrary value'], ['<b>many</b>', '<b>protect</b> the name: <code>darkborder</code> = 1,397 sites'], ['<b>misnamed</b>', '<code>darkbg</code> names a theme, not a role (5.3)']], { hl: [0] }), 'r64'),
    en: `The audit as a habit, over all ${nMau} custom colours. ${ngan['0']} are at zero, ${ngan['1-3']} are used one to three times, ${ngan['100+']} over a hundred. Zero: delete or find out why. One to three: should be arbitrary. Many: protect the name. Used but misnamed: lesson five point three.` },
  { t: 'The trap: delete the zeros and call it done', body: two(D(box('Cleaning the symptom', 'Remove <code>lightbg</code> and its three siblings: the config is tidier, and <b>nothing is fixed</b>. The settings screen is still black in light mode, because the real problem is the <b>' + vn(nToi) + '</b> uses of theme-named colours.', 'do2'),
      box('Motion without progress', 'The commonest way an audit produces motion without progress is cleaning the symptom and leaving the cause. A zero is a pointer to where the real work is.', 'lam')),
    D(steps(['Count literal uses (the loop)', 'Full-text search the bare name before deleting', 'Ask WHY a zero is zero — design not adopted?', 'Fix the CAUSE (migrate uses to variables), then delete'])), 'r46'),
    en: `The trap: deleting the zero entries and calling it done. The config gets tidier and nothing is fixed: the screen is still black, because the real problem is the ${nToi} uses of colours named after a theme. Count, search the bare name, ask why, fix the cause, then delete.` },
  { t: 'In real life — and the attacker\'s view', body: two(D(box('Every day', 'A family buys pairs of gloves and only ever wears the <b>left</b> one. Throwing the right gloves away tidies the drawer — cold hands stay cold until someone asks why the right ones were never worn.', 'lam'),
      box('At work', 'Before a theme redesign, run the audit and attach the table to the ticket: what is used, what is dead, what is misnamed. It turns "the config feels messy" into a list of decisions.', 'xanh')),
    D(box('The attacker\'s — and the outage\'s — view: dead config is not inert', '<b>Knight Capital, 1 August 2012</b>: a new release reused an old flag that once switched on dead code ("Power Peg"). One of eight servers had not been updated; the flag woke the dead code, which sent millions of unintended orders. About <b>$440 million</b> lost in 45 minutes.', 'do2'),
      box('Defence you can do', 'Audit config regularly; delete dead entries <b>with</b> their code paths; never reuse a name that once meant something else; deploy to every server or none.', 'xanh')), 'r46'),
    en: 'In real life: a family that only ever wears the left gloves. The outage view: in August twenty twelve, Knight Capital reused an old flag that once switched on dead code. One server still had it, and the firm lost about four hundred forty million dollars in forty-five minutes. Dead config is not inert.' },
  { t: 'Key terms of this lesson', body: `<div style="display:flex;flex-wrap:wrap;gap:12px">${[
      kw('config audit', 'count real, literal uses per entry'), kw('paired palette', 'two names per role + dark:'), kw('variable palette', 'one name, value per theme'), kw('unadopted design', 'zero on half of a pair'),
      kw('literal use', 'what grep can see'), kw('full-text search', 'the bare name, before deleting'), kw('load-bearing name', 'many uses ⇒ protect it'), kw('symptom vs cause', 'the zero points; the uses are the bug'),
    ].join('')}</div>`, to: true,
    en: 'Key terms: config audit; paired palette; variable palette; unadopted design; literal use; full-text search; a load-bearing name; and symptom versus cause.' },
  { t: 'Your turn — and what to keep', body: two(steps([
      `Run the loop on your own config: every custom colour, ${c('grep -rhoE … | wc -l')}`,
      'Sort the results into 0 / 1–3 / many / misnamed',
      'For each zero: full-text search the bare name, then write WHY',
      'Pick one theme-named colour and plan its move to a variable',
    ]), box('Keep these', '<ul><li>Config is written once, never re-read — audit it</li><li>Zero on half of a pair = a design nobody adopted</li><li>Prefer entries that are correct alone</li><li>Fix the cause, then delete the symptom</li></ul>', 'lam'), ''),
    en: 'Your turn: run the loop on your own config, sort results into four buckets, search every zero by its bare name and write why, and plan one theme-named colour\'s move to a variable. Keep: audit the config; zero on half a pair is an unadopted design; fix the cause first.' },
];
export const slides = lamDeck({ chuong: 'Chapter 5 — Configuration: extend, replace, and what it costs', bai: '5.2' }, S);
