/**
 * twc-07-4 — Tailwind CSS · Chương 7 · Bài 7.4 "Preflight: những kiểu nền bạn KHÔNG hề viết" (bài web tw-7-4-preflight). Soạn máy nhà 18/11/2026 (bu1).
 * Số đo THẬT: scratchpad/twc/demo/t7-4.txt (Tailwind 3.4.19 / 4.3.5) + anh.mjs (Chromium Playwright: cùng HTML, không/có Preflight) — đóng băng bằng dong.mjs.
 */
/*DU_LIEU*/
const DU_LIEU = {
 "t7-4:base": "$ npx tailwindcss -c c.config.js -i only-base.css -o out.css 2>&1 | tail -1\nDone in 290ms.\n$ wc -l < out.css; node -e \"const p=require('$HOME/.rtq-twc/lab/v3/node_modules/postcss');let n=0;p.parse(require('fs').readFileSync('out.css','utf8')).walkRules(()=>n++);console.log(n+' quy tac')\"\n555\n41 quy tac\n$ grep -nE '^(h1|ol|button|img)' out.css | head -8\n207:h1,\n305:button,\n336:button,\n346:button,\n438:h1,\n460:ol,\n508:button,\n527:img,",
 "t7-4:file:only-base.css": "@tailwind base;\n",
 "t7-4:file:e.html": "<p></p>\n",
 "t7-4:file:c.config.js": "module.exports = { content: ['./e.html'] };\n",
 "t7-4:trang": "$ grep -c 'out.css' ua.html pf.html\nua.html:0\npf.html:1",
 "t7-4:file:noi.html": "<h1 id=\"h1\">Tieu de h1</h1>\n<p id=\"p\">Mot doan van than bai.</p>\n<ul id=\"ul\"><li>muc mot</li><li>muc hai</li></ul>\n<button id=\"bt\">Nut khong lop</button>\n<div id=\"khung\" style=\"background:#fde68a;width:fit-content\"><img id=\"im\" src=\"o.png\" width=\"60\" height=\"40\"></div>\n",
 "t7-4:v4": "$ npx @tailwindcss/cli -i b.css -o ob.css 2>&1 | tail -1; wc -l < ob.css\nDone in 42ms\n147",
 "t7-4:file:b.css": "@import \"tailwindcss/preflight.css\";\n",
 "t7-4:kho": "$ grep -nE '^\\.rich-content (h2|ul|ol|blockquote) *\\{' src/app/globals.css | head -4; grep -nE 'preflight' tailwind.config.ts | head -3; echo \"(preflight: khong tat)\"\n1189:.rich-content h2 {\n1932:.rich-content blockquote {\n1957:.rich-content ol {\n1962:.rich-content ul { list-style: disc; }\n(preflight: khong tat)",
 "anh-twc-7-4:ua": {
  "url": "http://127.0.0.1:20174/c74/ua.html",
  "vp": [
   420,
   330
  ],
  "rect": {
   "#h1": [
    14,
    29,
    392,
    60
   ],
   "#ul": [
    14,
    171,
    392,
    60
   ],
   "#bt": [
    14,
    261,
    98,
    21
   ],
   "#khung": [
    14,
    283,
    60,
    47
   ]
  },
  "console": [],
  "ketQua": {
   "s": "{\"h1\":\"44px\",\"h1w\":\"700\",\"p\":\"22px\",\"ul\":\"disc\",\"ulp\":\"40px\",\"bt\":\"rgb(239, 239, 239)\",\"btb\":\"2px\",\"im\":\"inline\",\"kh\":47}"
  }
 },
 "anh-twc-7-4:pf": {
  "url": "http://127.0.0.1:20174/c74/pf.html",
  "vp": [
   420,
   330
  ],
  "rect": {
   "#h1": [
    14,
    8,
    392,
    33
   ],
   "#ul": [
    14,
    74,
    392,
    66
   ],
   "#bt": [
    14,
    140,
    148,
    33
   ],
   "#khung": [
    14,
    173,
    60,
    40
   ]
  },
  "console": [],
  "ketQua": {
   "s": "{\"h1\":\"22px\",\"h1w\":\"400\",\"p\":\"22px\",\"ul\":\"none\",\"ulp\":\"0px\",\"bt\":\"rgba(0, 0, 0, 0)\",\"btb\":\"0px\",\"im\":\"block\",\"kh\":40}"
  }
 }
};
/*HET_DU_LIEU*/
import { lamDeck, css, tsx, tn, br, box, two, steps, kw, c, cmp, path } from './_twc-en.mjs';

export const deck = { key: 'twc-07-4', code: 'TWC 7.4', title: 'Preflight: the base styles you never wrote', sub: 'Chapter 7 · Lesson 7.4' };
const O = (k) => { const v = DU_LIEU[`t7-4:${k}`]; if (v === undefined) throw new Error('thiếu ' + k); return v; };
const A = (k) => { const v = DU_LIEU[`anh-twc-7-4:${k}`]; if (!v) throw new Error('thiếu ảnh ' + k); return v; };
const D = (...a) => `<div>${a.join('')}</div>`;
const doan = (k, dau) => { const ls = O(k).split('\n'); const i = ls.findIndex((l) => l.startsWith('$ ') && l.includes(dau)); if (i < 0) throw new Error('không thấy ' + dau + ' trong ' + k); const r = []; for (let j = i + 1; j < ls.length && !ls[j].startsWith('$ '); j++) r.push(ls[j]); return r; };
const B = (ten, o) => br('twc-07-4', ten, { markIn: true, vp: 420, ...o });
const V3 = 'terminal — home lab · Node 22.22.2 · Tailwind 3.4.19 (real)', V4 = 'terminal — home lab · Tailwind 4.3.5 (real)', KHO = 'frontend/ of cuongthai.com · 18/11/2026 (real)';

// ── số đo (chạy thật t7-4 · máy nhà 18/11/2026)
const WC = doan('base', 'wc -l'), GR = doan('base', "grep -nE '^(h1");
const nDong = +WC[0], nQT = +WC[1].split(' ')[0];
const V4L = doan('v4', 'ob.css'), nV4 = +V4L.at(-1);
const RICH = doan('kho', 'rich-content');
const U = JSON.parse(A('ua').ketQua.s), P = JSON.parse(A('pf').ketQua.s);
const ru = (k, s) => A(k).rect[s];
if (nDong !== 555 || nQT !== 41) throw new Error('Preflight đổi: ' + nDong + '/' + nQT);
if (P.h1 !== '22px' || P.ul !== 'none' || P.im !== 'block' || U.im !== 'inline' || U.kh - P.kh !== 7) throw new Error('Chromium đổi');

export const S = [
  { cover: true, nhan: 'Chapter 7 · Lesson 7.4', t: 'Preflight:<br>the base styles you NEVER wrote', sub: `${nDong} lines arrive before your first rule. Knowing what they remove explains a whole class of "why does this tag look wrong"`,
    en: `Lesson seven point four: Preflight. ${nDong} lines arrive before your first rule, and knowing what they remove explains a whole class of bugs.` },
  { t: 'What you will take away from this lesson', to: true, giua: true, body: `<ul>
    <li>Measured: <code>@tailwind base</code> alone = <b>${nDong}</b> lines, <b>${nQT}</b> rules</li>
    <li>The four removals that surprise people — same HTML, with and without Preflight, in Chromium</li>
    <li>Why <code>.rich-content</code> really exists: Preflight flattened the editor's tags</li>
    <li>The trade-off, and why <code>preflight: false</code> is usually the wrong move</li>
    <li>Reading a built stylesheet top to bottom — the line numbers of this chapter, explained</li></ul>`,
    en: `Five takeaways: Preflight alone is ${nDong} lines and ${nQT} rules; four surprising removals measured in Chromium; why rich-content exists; the trade-off; and how to read the built stylesheet.` },
  { t: 'Measure what comes BEFORE your first rule', body: two(D(css('/* only-base.css */\n@tailwind base;', { sm: true }),
      tn(['$ npx tailwindcss -i only-base.css -o out.css', '$ wc -l < out.css; # + count rules with postcss', ...WC].join('\n'), { fs: 18, wrap: 50, title: V3 })),
    D(box(`${nDong} lines, ${nQT} rules — none of them yours`, 'That block is <b>Preflight</b>: an opinionated reset built on modern-normalize, emitted into the base band.', 'lam'),
      box('It runs first — and it is aggressive', 'Everything you write can override it. But it decides how every untouched tag looks.', 'do2'),
      tn(['$ grep -nE \'^(h1|ol|button|img)\' out.css', ...GR.slice(0, 5)].join('\n'), { fs: 15, wrap: 50, title: V3 })), 'r46'),
    en: `Measure what comes before your first rule. A file with only at-tailwind base builds to ${nDong} lines and ${nQT} rules. That is Preflight, emitted into the base band: everything can override it, but it runs first.` },
  { t: 'The four removals — same HTML, measured in Chromium', body: two(B('ua', { url: 'ua.html · browser defaults (no Preflight)', h: 330, w: 520, mark: [[...ru('ua', '#khung'), 'gap']] }),
      B('pf', { url: 'pf.html · with Preflight (555 lines)', h: 330, w: 520 }), ''),
    en: 'The same HTML twice. Left, browser defaults: big bold heading, bullets, a grey button, a gap under the image. Right, with Preflight: all of it flattened.' },
  { t: 'The four removals, in numbers', body: two(cmp(['getComputedStyle', 'browser default', 'with Preflight'], [
      ['h1 font-size / weight', `${U.h1} / ${U.h1w}`, `<b>${P.h1} / ${P.h1w}</b> — same as body text`],
      ['ul list-style / padding-left', `${U.ul} / ${U.ulp}`, `<b>${P.ul} / ${P.ulp}</b>`],
      ['button background / border', `${U.bt} / ${U.btb}`, `<b>transparent / ${P.btb}</b>`],
      ['img display · box height', `${U.im} · ${U.kh}px`, `<b>${P.im} · ${P.kh}px</b> (gap gone)`]], { hl: [0, 3] }),
    D(box('Headings lose size and weight', 'Deliberate: it forces every heading to declare its own scale, so a heading level is chosen for structure, not for how big it looks.', 'lam'),
      box('Lists lose bullets, buttons lose chrome', 'Markdown lists now look like paragraphs; an unclassed button looks like a span.', 'do2'),
      box('Images become block', `The mysterious <b>${U.kh - P.kh}px</b> gap under inline images (baseline gap) disappears. A genuinely free win.`, 'xanh')), 'r55'),
    en: `In numbers: h1 drops from ${U.h1} bold to ${P.h1} normal. Lists lose the disc and the forty pixel indent. Buttons lose background and border. Images become block, and the ${U.kh - P.kh} pixel gap disappears.` },
  { t: 'The real reason .rich-content exists', body: two(D(tn([`$ grep -nE '^\\.rich-content (h2|ul|ol|blockquote) *\\{' src/app/globals.css`, ...RICH.slice(0, 4)].join('\n'), { fs: 16, wrap: 60, title: KHO }),
      box('Chapter 5 told half the story', 'The rules were framed as "we did not install @tailwindcss/typography". Preflight is the other half.', 'lam')),
    D(box('Editor output = unclassed h2, ul, blockquote', 'TipTap emits semantic HTML with no classes. Preflight just stripped every default from those tags.', 'do2'),
      box('Without the scoped rules', 'Lesson content would render as indistinguishable paragraphs — exactly the right-hand screenshot.', 'do2'),
      box('Something has to restyle it', 'The only question is whether you <b>write</b> it (this repo) or <b>install</b> it (the typography plugin).', 'xanh')), 'r55'),
    en: 'The real reason rich-content exists. The editor emits unclassed h2, ul and blockquote tags, and Preflight just stripped them all. Without the scoped rules, lessons would render as plain paragraphs. Someone has to restyle them: write it or install it.' },
  { t: 'The trade-off, stated plainly', body: two(
      box('What Preflight buys: a flat starting point', 'No cross-browser disagreements, no inherited defaults to override, no accidental styling. Every visual property on the page is one you <b>asked for</b> — which is what makes utilities predictable.', 'xanh'),
      box('What it costs: any HTML you do not control', 'Markdown, CMS output, a rich-text editor, an email preview. All of it arrives classless and flattened, so all of it needs restyling.', 'do2'), ''),
    en: 'The trade-off. Preflight buys a flat starting point where every visual property is one you asked for. It costs you any HTML you do not control: markdown, CMS output, editors, email previews.' },
  { t: 'Turning it off — and why that is usually wrong', body: two(D(tsx('// tailwind.config.ts\ncorePlugins: { preflight: false }', { sm: true }),
      box('The legitimate case', 'Adding Tailwind to an <b>existing</b> app whose CSS relies on browser defaults. Preflight would flatten what the rest of the app depends on.', 'lam'),
      box('Everywhere else', 'You trade a documented reset for inconsistent browser defaults. Utilities then compose on styling you did not choose.', 'do2')),
    D(box('The middle path: restyle in a SCOPE', 'Keep Preflight global; give the one region that renders foreign HTML its own scoped defaults — exactly what <code>.rich-content</code> does.', 'xanh'),
      tn(['$ npx @tailwindcss/cli -i b.css -o ob.css   # Tailwind 4: @import "tailwindcss/preflight.css"', ...V4L].join('\n'), { fs: 15, wrap: 54, title: V4 }),
      box('Tailwind 4', `Preflight is now a plain import (<b>${nV4}</b> lines built). Dropping or scoping it means editing one <code>@import</code>.`, 'lam')), 'r46'),
    en: `Turning it off. The legitimate case is adding Tailwind to an existing app. Elsewhere you trade a documented reset for inconsistent defaults. The middle path is a scoped region, like rich-content. On Tailwind four, Preflight is one import of ${nV4} lines.` },
  { t: 'What this means when READING the output', body: D(path([{ t: `1 – ${nDong}`, s: 'Preflight (base)', mau: '#94a3b8' }, { t: 'line 557', s: '.btn (components)', mau: '#7c3aed' }, { t: 'line 561', s: '.p-4 (utilities)', mau: '#0891b2', on: true }, { t: 'line 565', s: '.unlayered (as written)', mau: '#c28a00', on: true }], { w: 1110, h: 170, fs: 22 }), two(tn([`line   1-${nDong}  Preflight`, 'line 557    .btn', 'line 561    .p-4', 'line 565    .unlayered'].join('\n'), { fs: 20, wrap: 40, title: 'out3.css (lesson 7.1)' }),
    D(box('Every line number in this chapter, explained', `The first ${nDong} lines belong to Preflight; your rules start where they start because of it.`, 'lam'),
      box('A reliable way to answer "why does that win"', 'Read the built stylesheet top to bottom. The answer is almost always visible as a line number.', 'xanh')), 'r46')),
    en: `Reading the output. Lines one to ${nDong} are Preflight. Your component classes start right after, then utilities, then unlayered CSS exactly where you wrote it. Every line number in this chapter is explained.` },
  { t: 'Trap — diagnosing a Preflight removal as a missing utility', body: two(D(
      box('The symptom', 'A list has no bullets. It looks like a styling bug, so someone adds <code>list-disc</code> and moves on.', 'lam'),
      box('Correct — for a list you wrote', 'You own the markup, you add the class.', 'xanh')),
    D(box('Wrong fix for editor or markdown output', 'You cannot add a class there. The same symptom needs a completely different fix: a <b>scoped</b> rule.', 'do2'),
      box('The question that points to the right fix', '"Did Preflight remove a default?" rather than "did I forget a class?"', 'xanh')), 'r46'),
    en: 'The trap: diagnosing a Preflight removal as a missing utility. Adding list-disc is right for a list you wrote. For editor or markdown output you cannot add a class, so the same symptom needs a scoped rule.' },
  { t: 'In real life — and at work', body: two(D(box('Every day', 'A rented flat handed over freshly painted white: no previous tenant\'s colours to fight. Anything you hang is your choice — but the furniture you brought from the old flat needs new covers.', 'lam'),
      box('At work', 'A ticket says "bullets missing in the help centre". First question: is that HTML ours, or from the CMS? It decides between <code>list-disc</code> and a scoped rule.', 'xanh')),
    D(box('Email previews and third-party HTML', 'An app that previews an HTML newsletter inside the page: Preflight flattens it. Render it in an <code>iframe</code> or a scoped region — never by disabling Preflight globally.', 'do2'),
      box('Defence you can do', 'Sanitize foreign HTML before rendering (DOMPurify), then style it in a scope. Styling and safety are the same boundary.', 'xanh')), 'r46'),
    en: 'In real life: a flat handed over freshly painted white. At work: missing bullets? First ask whose HTML it is. Foreign HTML such as newsletters belongs in an iframe or a sanitized, scoped region.' },
  { t: 'Key terms of this lesson', body: `<div style="display:flex;flex-wrap:wrap;gap:12px">${[
      kw('Preflight', 'Tailwind\'s opinionated reset'), kw('modern-normalize', 'the base it builds on'), kw('user-agent stylesheet', 'the browser\'s own defaults'), kw('baseline gap', 'space under inline images'),
      kw('classless HTML', 'editor, markdown, CMS output'), kw('scoped restyle', '.rich-content h2 { … }'), kw('corePlugins.preflight', 'the off switch'), kw('read top to bottom', 'line numbers explain winners'),
    ].join('')}</div>`, to: true,
    en: 'Key terms: Preflight; modern-normalize; user-agent stylesheet; baseline gap; classless HTML; scoped restyle; the preflight switch; and reading top to bottom.' },
  { t: 'Your turn — and what to keep', body: two(steps([
      `Build only ${c('@tailwind base')} and count the lines`,
      'Open the same page with and without it; compare h1, ul, button, img',
      'Find every place your app renders HTML you do not control',
      'Give each one a scoped set of defaults — keep Preflight global',
    ]), box('Keep these', `<ul><li>${nDong} lines of Preflight run first</li><li>It strips headings, lists, buttons; fixes images</li><li>Foreign HTML needs a scoped restyle</li><li>Turning it off is for legacy apps only</li></ul>`, 'lam'), ''),
    en: 'Your turn: build only the base layer and count, compare a page with and without it, find HTML you do not control, and give it scoped defaults. Keep Preflight global.' },
];
export const slides = lamDeck({ chuong: 'Chapter 7 — @layer, and the mechanism it actually is', bai: '7.4' }, S);
