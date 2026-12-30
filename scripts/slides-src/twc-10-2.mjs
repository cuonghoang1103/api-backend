/**
 * twc-10-2 — Tailwind CSS · Chương 10 · Bài 10.2 "Q1: quy tắc có được PHÁT SINH?" (bài web tw-10-2-q1). Soạn máy nhà 18/11/2026 (bu1).
 * Số đo THẬT: scratchpad/twc/demo/t10-2.txt — grep CSS dựng từ TOÀN kho (c93/out.css, config thật, d86fa3038) · bản thử probe với config thật · chet.py (mọi lớp token-biến/NN)
 * · cay.mjs Chromium (getComputedStyle + DevTools Protocol) · "trình kiểm trực tuyến" = Tailwind 3.4.19 cấu hình MẶC ĐỊNH · lớp nối chuỗi lúc chạy.
 */
/*DU_LIEU*/
const DU_LIEU = {
 "t10-2:grep": "$ ls -la out.css | awk '{print $5, $6, $7, $8, $9}'\n549207 Nov 18 12:45 out.css\n$ grep -c 'text-text-muted\\\\/70' out.css\n0\n$ grep -c 'text-text-muted' out.css\n5\n$ grep -c 'bg-bg-elevated' out.css\n0",
 "t10-2:probe": "$ npx tailwindcss -c k.config.ts -i in.css -o probe.css 2>&1 | tail -1\nDone in 207ms.\n$ grep -oE '^\\.[^ {]+' probe.css\n.w-4\\.5\n.bg-darkbg\n.text-text-muted",
 "t10-2:file:probe.html": "<p class=\"text-text-muted text-text-muted/70\">x</p>\n<div class=\"bg-bg-elevated/60 bg-darkbg w-4.5\"></div>\n",
 "t10-2:file:k.config.ts": "import base from '../../kho/tailwind.config';\nexport default { ...base, content: ['./Nut.tsx'] };\n",
 "t10-2:file:in.css": "@tailwind utilities;\n",
 "t10-2:cau": "$ grep -c 'elevated' tailwind.config.ts\n0\n$ grep -c -- '--bg-elevated' src/app/globals.css tokens.css\nsrc/app/globals.css:0\ntokens.css:0\n$ grep -rhoE 'bg-bg-elevated[^ \"`]*' src --include='*.tsx' | wc -l\n84\n$ grep -rlE 'bg-bg-elevated' src --include='*.tsx' | wc -l\n14",
 "t10-2:chet": "$ python3 chet.py ../c93/out.css\n18 lop khac nhau, 156 luot dung\nco quy tac  : 0 lop\nKHONG       : 18 lop, 156 luot\n    44 bg-bg-elevated/60   <- khong co\n    20 text-text-muted/60   <- khong co\n    19 bg-bg-elevated/40   <- khong co\n    14 text-text-muted/30   <- khong co\n    12 text-text-muted/70   <- khong co",
 "t10-2:file:chet.py": "# chet.py <out.css> — moi lop \"token-bien/NN\" trong ma nguon: co quy tac trong CSS da dung khong?\nimport re, sys, glob\ncss = open(sys.argv[1], encoding='utf-8').read()\nlop = {}\nfor f in glob.glob('../kho/src/**/*.tsx', recursive=True) + glob.glob('../kho/src/**/*.ts', recursive=True):\n    for m in re.finditer(r'(?<![\\w-])(?:[a-z-]+:)*((?:text|bg|border|ring)-(?:text|bg|border)-[a-z-]+/\\d+)(?![\\w/-])', open(f, encoding='utf-8').read()):\n        lop[m.group(1)] = lop.get(m.group(1), 0) + 1\nco = {k: v for k, v in lop.items() if '.' + k.replace('/', '\\\\/') in css}\nprint(f'{len(lop)} lop khac nhau, {sum(lop.values())} luot dung')\nprint(f'co quy tac  : {len(co)} lop')\nprint(f'KHONG       : {len(lop) - len(co)} lop, {sum(v for k, v in lop.items() if k not in co)} luot')\nfor k, v in sorted(lop.items(), key=lambda x: -x[1])[:5]: print(f'  {v:4} {k}' + ('' if k in co else '   <- khong co'))\n",
 "t10-2:tc": "$ npx tailwindcss -c k.config.ts -i g.css -o out.css 2>&1 | tail -1\nDone in 264ms.\n$ node ~/vbg-dp/scratchpad/twc/cay.mjs c10/t-q1.html 20204 x:color:text-text-muted/70 y:background-color:bg-bg-elevated/60 z:background-color:bg-darkbg/60 --anh /home/Cuong03dx/vbg-dp/public/bai/twc-10-2/anh/q1.png --w 380 --h 116\n#x color   (lop ban viet: text-text-muted/70)\n  Q1 co quy tac .text-text-muted/70 trong CSS?  KHONG -> dung o day\n  computed: color = rgb(104, 107, 112)\n#y background-color   (lop ban viet: bg-bg-elevated/60)\n  Q1 co quy tac .bg-bg-elevated/60 trong CSS?  KHONG -> dung o day\n  computed: background-color = rgba(0, 0, 0, 0)\n#z background-color   (lop ban viet: bg-darkbg/60)\n  Q1 co quy tac .bg-darkbg/60 trong CSS?  CO (1)\n  Q2 ke thang: .bg-darkbg\\/60 -> rgb(24 25 26 / 0.6)   (chinh lop ban)\n  computed: background-color = rgba(24, 25, 26, 0.6)",
 "t10-2:file:t-q1.html": "<!doctype html><html lang=\"vi\"><head><meta charset=\"utf-8\"><link rel=\"stylesheet\" href=\"out.css\"></head>\n<body style=\"font-family: system-ui, sans-serif; margin: 0; padding: 14px 18px; background: #fff\">\n<p id=\"x\" class=\"text-text-muted text-text-muted/70 text-sm\">text-text-muted + /70 · Đã lưu nháp</p>\n<div id=\"y\" class=\"bg-bg-elevated/60 rounded px-3 py-2 text-sm\">bg-bg-elevated/60 · thẻ lịch</div>\n<div id=\"z\" class=\"bg-darkbg/60 rounded px-3 py-2 text-sm text-white\">bg-darkbg/60 · đối chứng</div>\n</body></html>\n",
 "t10-2:mac": "$ ls\nin.css\nmac.css\nnode_modules\nprobe.html\n$ npx tailwindcss --content probe.html -i in.css -o mac.css 2>&1 | tail -1\nDone in 99ms.\n$ grep -oE '^\\.[^ {]+' mac.css",
 "t10-2:dong": "$ npx tailwindcss -c k.config.ts -i in.css -o dong.css 2>&1 | tail -1\nDone in 171ms.\n$ grep -oE '^\\.[^ {]+' dong.css\n.px-3",
 "t10-2:file:Nut.tsx": "export function Nut({ size }: { size: 'sm' | 'lg' }) {\n  return <button className={`text-${size} px-3`}>Lưu</button>;\n}\n"
};
/*HET_DU_LIEU*/
import { lamDeck, tn, css, tsx, html, br, box, two, steps, kw, c, cmp, meter } from './_twc-en.mjs';

export const deck = { key: 'twc-10-2', code: 'TWC 10.2', title: 'Q1: was the rule generated at all?', sub: 'Chapter 10 · Lesson 10.2' };
const O = (k) => { const v = DU_LIEU[k.includes(':') ? k : `t10-2:${k}`]; if (v === undefined) throw new Error('thiếu ' + k); return v; };
const D = (...a) => `<div>${a.join('')}</div>`;
const doan = (k, dau) => { const ls = O(k).split('\n'); const i = ls.findIndex((l) => l.startsWith('$ ') && l.includes(dau)); if (i < 0) throw new Error('không thấy ' + dau + ' trong ' + k); const r = []; for (let j = i + 1; j < ls.length && !ls[j].startsWith('$ '); j++) r.push(ls[j]); return r; };
const LAB = 'terminal — home lab · Tailwind 3.4.19 · real config of the repo', KHO = 'frontend/ of cuongthai.com · 18/11/2026 (real)';

// ── số đo (chạy thật · máy nhà 18/11/2026)
const G70 = doan('grep', "muted\\\\/70' out.css")[0], GMU = doan('grep', "grep -c 'text-text-muted' out.css")[0], GEL = doan('grep', 'bg-bg-elevated')[0];
const PROBE = doan('probe', "grep -oE");
const CAU = O('cau').split('\n');
const ELU = doan('cau', 'wc -l')[0].trim(), ELF = doan('cau', 'grep -rlE')[0].trim();
const CHET = doan('chet', 'chet.py');
const TC = doan('tc', 'cay.mjs');
const MAC = doan('mac', "grep -oE"), DONG = doan('dong', "grep -oE");
const khoi = (ls, id) => { const i = ls.findIndex((l) => l.startsWith('#' + id + ' ')); const r = [ls[i]]; for (let j = i + 1; j < ls.length && ls[j].startsWith('  '); j++) r.push(ls[j]); return r; };
if (G70 !== '0' || GEL !== '0' || PROBE.length !== 3 || MAC.length !== 0 || DONG.join() !== '.px-3' || ELU !== '84' || !CHET[2].includes('KHONG       : 18')) throw new Error('số 10.2 đổi');
const AC = (s) => s.replace(/\\/g, '');

export const S = [
  { cover: true, nhan: 'Chapter 10 · Lesson 10.2', t: 'Q1: was the rule<br>GENERATED at all?', sub: 'A yes/no question with a definite answer — three checks, two real classes that look fine and are not',
    en: 'Lesson ten point two: Q1, was the rule generated at all?' },
  { t: 'What you will take away from this lesson', to: true, giua: true, body: `<ul>
    <li>Q1 is a <b>yes/no</b>: the built CSS has a rule for the class, or it does not</li>
    <li>Three checks, in order: <b>grep</b> the built CSS · <b>probe</b> with your own config · <b>getComputedStyle</b></li>
    <li>Two real dead classes: <code>text-text-muted/70</code> and <code>bg-bg-elevated/60</code></li>
    <li>The four usual causes — and one that no longer holds in this repo</li>
    <li>Why online class checkers give you the <b>wrong</b> answer</li></ul>`,
    en: 'Five takeaways: Q1 is yes or no, the three checks, two real dead classes, four causes, and the online checker trap.' },
  { t: 'Three checks — cheapest first', body: two(D(css(`/* 1 · search the CSS you actually ship */\ngrep -c 'text-text-muted\\/70' out.css\n\n/* 2 · no build at hand? generate a probe — with YOUR config */\nnpx tailwindcss -c tailwind.config.ts \\\n  -i in.css -o probe.css   # content: ['./probe.html']\n\n/* 3 · ask the browser that renders it */\ngetComputedStyle($0).color`, { sm: true })),
    D(box('1 · grep the built CSS', 'Seconds. Escape the slash: the selector is <code>.text-text-muted\\/70</code>. Zero hits = no rule.', 'lam'),
      box('2 · a probe with the REAL config', 'One HTML line, your <code>tailwind.config</code>, one build in 0.2 s. Settles it even when you have no production CSS.', 'lam'),
      box('3 · getComputedStyle', 'The final word: what the browser applied. It cannot lie — but it cannot tell you WHY either.', 'xanh')), 'r55'),
    en: 'Three checks, cheapest first: grep the built CSS, generate a probe with your own config, then read getComputedStyle in the browser.' },
  { t: 'Case 1 — text-text-muted/70', body: two(D(tn([`$ grep -c 'text-text-muted\\/70' out.css      # whole repo, real config`, G70, `$ grep -c 'text-text-muted' out.css`, GMU, '$ cat probe.html', AC(O('t10-2:file:probe.html').split('\n')[0]), '$ npx tailwindcss -c k.config.ts -i in.css -o probe.css', "$ grep -oE '^\\.[^ {]+' probe.css", ...PROBE].join('\n'), { fs: 16, wrap: 64, title: LAB })),
    D(box('Answer: Q1 = NO', 'The base <code>.text-text-muted</code> exists; the <code>/70</code> variant was never emitted. No selector, no specificity, no <code>!important</code> can apply a rule that does not exist.', 'do2'),
      box('Why (Chapter 6)', '<code>muted: "var(--text-muted)"</code> is a whole colour, not RGB channels. Tailwind 3 cannot inject an alpha into it, so it silently skips the class.', 'lam')), 'r55'),
    en: 'Case one: text muted slash seventy. Zero hits in the CSS built from the whole repo. The probe emits the base class but not slash seventy. Q1 is no.' },
  { t: 'Case 2 — bg-bg-elevated/60', body: two(D(tn([`$ grep -c 'bg-bg-elevated' out.css`, GEL, ...CAU.slice(0, 5), `$ grep -rhoE 'bg-bg-elevated[^ "]*' src … | wc -l`, ELU, `$ grep -rlE 'bg-bg-elevated' src … | wc -l`, ELF].join('\n'), { fs: 16, wrap: 60, title: KHO })),
    D(box('Nowhere at all', 'Not in the built CSS, not in <code>tailwind.config.ts</code>, not as a CSS variable. The name follows the <code>bg-&lt;token&gt;</code> pattern — but no colour <code>bg</code>.<code>elevated</code> was ever declared.', 'do2'),
      box(`${ELU} uses in ${ELF} files`, 'Forty elements in August, more today. Every one of them paints a fully transparent background.', 'do2'),
      box('Why nothing warned', 'TypeScript, ESLint and Prettier see <code>className</code> as a string. Only Tailwind knows the meaning — and it answers an unknown class with silence.', 'lam')), 'r55'),
    en: `Case two: bg bg elevated. Not in the CSS, not in the config, not a variable. ${ELU} uses in ${ELF} files, all transparent. Nothing warned, because className is just a string.` },
  { t: 'Check 3 — the browser has the last word', body: two(D(tn(['$ node cay.mjs c10/t-q1.html x y z', ...TC].join('\n'), { fs: 15, wrap: 64, title: 'terminal — home lab · Chromium (real)' })),
    D(br('twc-10-2', 'q1', { url: 't-q1.html · real config + globals.css', vp: 380, h: 116, w: 470, markIn: true }),
      box('Full colour, not 70 %', 'The text is <b>rgb(104, 107, 112)</b> = today\'s <code>--text-muted</code> at full strength. The base class applied; the modifier did not.', 'do2'),
      box('Transparent', '<code>bg-bg-elevated/60</code> → <b>rgba(0, 0, 0, 0)</b>. The control <code>bg-darkbg/60</code> (a hex token) → <b>rgba(24, 25, 26, 0.6)</b>: alpha works on channels.', 'lam')), 'r55'),
    en: 'The browser confirms: the text is full colour, not seventy percent, and the elevated background is transparent. The hex control with slash sixty works.' },
  { t: 'Census — every opacity modifier on a variable token', body: two(D(css(`# chet.py (abridged) — every "token-variable/NN"\n# class in the source: is there a rule?\nfor f in src/**/*.tsx + src/**/*.ts:\n    match (text|bg|border|ring)-\n          (text|bg|border)-<name>/<NN>\n    count uses per class\nhas_rule = '.' + cls.replace('/', '\\\\/') in out_css`, { sm: true }),
      box('Why this category', 'Opacity on a <code>var()</code> colour is reason <b>d</b> below. One script answers Q1 for every member at once.', 'lam')),
    D(tn(['$ python3 chet.py ../c93/out.css', ...CHET].join('\n'), { fs: 16, wrap: 54, title: KHO }),
      box('0 of 18 generated', `Not one <code>token-variable/NN</code> class in the source has a rule. ${CHET[2].trim().split(/\s+/).at(-2)} uses, all dead — a whole category Q1 answers in one grep.`, 'do2')), 'r55'),
    en: 'A census: eighteen different opacity classes on variable tokens, one hundred fifty-six uses, zero generated. One grep answers Q1 for the whole category.' },
  { t: 'The four common reasons Q1 says NO', body: cmp(['cause', 'example', 'measured today', 'lesson'], [
      ['a · content glob broken', 'src typed as SRC-TYPO', '10,379 B, 0 utilities (8.4)', '8.4'],
      ['b · string built at runtime', '<code>`text-${size}`</code>', `probe of Nut.tsx → only <code>${DONG.join(' ')}</code>`, '0.1'],
      ['c · value off the scale', '<code>w-4.5</code> in default v3', '<b>generated here</b> — spacing 4.5 added 14/11', '1.2'],
      ['d · modifier on a var() token', '<code>text-text-muted/70</code>', '0 of 18 such classes', '6.2']], { hl: [2] }), to: true,
    en: 'Four reasons: a broken glob, a string built at runtime, a value off the scale, and a modifier on a variable token. The off-scale example is now generated in this repo.' },
  { t: 'Reason b, run — a class name split in half', body: two(D(tsx(O('t10-2:file:Nut.tsx').trim(), { sm: true }),
      tn(['$ npx tailwindcss -c k.config.ts -i in.css -o dong.css', "$ grep -oE '^\\.[^ {]+' dong.css", ...DONG].join('\n'), { fs: 16, wrap: 60, title: LAB })),
    D(box('What the scanner sees', 'Tailwind reads source as text. In <code>`text-${size}`</code> it finds <code>text-</code> — not <code>text-sm</code>, not <code>text-lg</code>. Only <code>px-3</code> comes out.', 'do2'),
      box('Fix', 'Write every full class name somewhere scannable: <code>{ sm: \'text-sm\', lg: \'text-lg\' }[size]</code>. Lesson 10.5 returns to this.', 'xanh')), 'r55'),
    en: 'Reason b, run for real: text dollar size. The scanner sees text dash, not text sm. Only px-3 is generated. Write the full names in a lookup table.' },
  { t: 'Trap — the online "class checker"', body: two(D(tn(['$ cat probe.html', ...AC(O('t10-2:file:probe.html')).trim().split('\n'), '# default config (what a website runs)', '$ npx tailwindcss --content probe.html -i in.css -o mac.css', "$ grep -oE '^\\.[^ {]+' mac.css", '(nothing)', '# the repo\'s real config', ...PROBE].join('\n'), { fs: 16, wrap: 62, title: LAB })),
    D(cmp(['class', 'default config', 'real config'], [['text-text-muted', '✗', '✓'], ['text-text-muted/70', '✗', '✗'], ['bg-bg-elevated/60', '✗', '✗'], ['bg-darkbg', '✗', '✓'], ['w-4.5', '✗', '✓']], { hl: [0, 3, 4] }),
      box('Wrong 3 times out of 5', 'A checker without your config calls three live classes dead. The wrong answers look exactly like right ones.', 'do2')), 'r55'),
    en: 'The trap: online checkers run the default config. On our five classes it says all five are dead. Three of them are alive in the real config.' },
  { t: 'Trap · in real life · at work', body: two(D(box('Trap — "it compiles, so it exists"', 'Type checks pass on any string. A build that succeeds says nothing about a single class.', 'do2'),
      box('In real life', 'Dialling a number that does not exist: no ring, no error tone on some lines — just silence. You learn nothing until you check the directory.', 'lam')),
    D(box('At work', 'Run <code>chet.py</code> (or a grep of built CSS) in CI: any class in source with no rule fails the build. Q1 answered before the PR is merged.', 'xanh'),
      box('Editor help', '<code>eslint-plugin-tailwindcss</code> rule <code>no-custom-classname</code> flags names your config does not know — <b>with your config</b> loaded.', 'xanh')), 'r46'),
    en: 'Trap: it compiles, so it exists. In real life, a number that does not ring. At work, a CI check that fails on any class with no rule, and an ESLint rule loaded with your config.' },
  { t: 'A real incident — the failure nobody was told about', body: two(D(box('GitLab.com database outage (31 Jan 2017)', 'An engineer deleted ~300 GB on the primary database by mistake. Then the team reached for backups — and found the nightly <code>pg_dump</code> had been producing <b>nothing</b>.', 'do2'),
      box('Why nobody knew', 'pg_dump 9.2 against a PostgreSQL 9.6 server failed every night. The failure e-mails were rejected (DMARC) — so the silence looked like success.', 'lam')),
    D(box('Cost', 'About six hours of production data (issues, merge requests, comments) lost; the site was down most of a day.', 'do2'),
      box('Defence', '<ul><li>verify the output, not the exit of the job</li><li>alert on the ABSENCE of a result</li><li>restore-test backups on a schedule</li></ul>', 'xanh'),
      box('Same shape as Q1', 'An unknown class emits nothing and says nothing. Check the output (grep, probe, computed) — never trust the silence.', 'lam')), 'r46'),
    en: 'A real incident: GitLab in January twenty seventeen. Backups had silently produced nothing for months. Verify the output, alert on absence, never trust silence.' },
  { t: 'Key terms of this lesson', body: `<div style="display:flex;flex-wrap:wrap;gap:12px">${[
      kw('Q1', 'is there a rule in the built CSS?'), kw('built CSS', 'out.css — what you ship'), kw('probe', 'one-file build with YOUR config'), kw('getComputedStyle', 'what the browser applied'),
      kw('opacity modifier', '/70 — needs RGB channels'), kw('content glob', 'the files Tailwind scans'), kw('silent no-op', 'unknown class ⇒ no rule, no warning'), kw('safelist', 'force a class into the build'),
    ].join('')}</div>`, to: true,
    en: 'Key terms: Q1, built CSS, probe, getComputedStyle, opacity modifier, content glob, silent no-op, safelist.' },
  { t: 'Your turn — and what to keep', body: two(steps([
      `Build your CSS; pick a class that "does nothing"; ${c("grep -c '<class>' out.css")} (escape <code>/ . :</code>)`,
      'Zero? Write a one-line probe.html and build it with YOUR config',
      'Still zero: which of a / b / c / d? Fix there — not in the cascade',
      'Non-zero: Q1 is yes. Go to Q2 (lesson 10.3)',
    ]), box('Keep these', '<ul><li>Q1 is yes/no — check it first</li><li>grep → probe → computed</li><li>0 of 18 opacity-on-variable classes exist</li><li>Default-config checkers lie about YOUR classes</li></ul>', 'lam'), ''),
    en: 'Your turn: grep the built CSS, probe with your config, find which cause it is, and fix it there. If the rule exists, go to Q2.' },
];
export const slides = lamDeck({ chuong: 'Chapter 10 — A diagnosis cookbook', bai: '10.2' }, S);
