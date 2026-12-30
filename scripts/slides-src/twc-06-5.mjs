/**
 * twc-06-5 — Tailwind CSS · Chương 6 · Bài 6.5 "Cuộc di trú kho này vẫn còn NỢ" (bài web tw-6-5-di-tru) + LAB + PHỎNG VẤN Chương 6. Soạn máy nhà 18/11/2026 (bu1).
 * Số đo THẬT: scratchpad/twc/demo/t6-5.txt (kho f2839bbe6; lab ~/.rtq-twc/lab/lab6 + lời giải lab6giai, chấm bằng cham.sh) + anh.mjs (Chromium).
 */
/*DU_LIEU*/
const DU_LIEU = {
 "t6-5:ba": "$ bash ../c65/ba.sh\nA     74 luot  lop do mo /NN tren mau var() — KHONG duoc sinh\nB   3860 luot  [var(--x)] voi bien theme cua :root — le ra la muc config\nC   2586 luot  dark* dat ten theo THEME",
 "t6-5:file:../c65/ba.sh": "# ba.sh — ba phat hien cua Chuong 5-6, dem lai tren kho THAT\nten=$(sed -n '/^  :root {/,/^  }/p' src/app/globals.css | grep -oE '^\\s*--[a-z0-9-]+' | tr -d ' ' | sed 's/^--//' | paste -sd'|')\nA=$(grep -rhoE '\\b(bg|text|border|ring|placeholder)-(text-(primary|secondary|muted)|cat-[a-z]+-[a-z]+)/[0-9]+' src --include=*.tsx | wc -l)\nB=$(grep -rhoE \"\\[var\\(--($ten)\\)\\]\" src --include=*.tsx | wc -l)\nC=$(grep -rhoE '\\b[a-z]+-dark(bg|card|surface|border)\\b' src --include=*.tsx | wc -l)\nprintf 'A  %5d luot  lop do mo /NN tren mau var() — KHONG duoc sinh\\n' \"$A\"\nprintf 'B  %5d luot  [var(--x)] voi bien theme cua :root — le ra la muc config\\n' \"$B\"\nprintf 'C  %5d luot  dark* dat ten theo THEME\\n' \"$C\"\n",
 "t6-5:dir": "$ ten=$(sed -n '/^  :root {/,/^  }/p' src/app/globals.css | grep -oE '^\\s*--[a-z0-9-]+' | tr -d ' ' | sed 's/^--//' | paste -sd'|'); grep -rcE \"\\[var\\(--($ten)\\)\\]\" src --include=*.tsx | awk -F: '$2>0 {split($1,p,\"/\"); d=p[2]\"/\"p[3]; s[d]+=$2} END {for (d in s) printf \"%5d  %s\\n\", s[d], d}' | sort -rn | head -6\n  636  app/tech-trends\n  277  app/cv\n  173  app/language\n  145  components/ai-templates\n  109  components/exp-hub\n  100  app/exp-hub",
 "t6-5:sauA": "$ echo \"truoc: text-text-muted/60 trong CSS = $(grep -c 'text-text-muted\\\\/60' that.css)\"; echo \"sau (2 tep, 1 commit): $(grep -c 'text-text-muted\\\\/60' sua.css)\"\ntruoc: text-text-muted/60 trong CSS = 0\nsau (2 tep, 1 commit): 1\n$ sed -n '/^  :root {/,/^  }/p' ../kho/src/app/globals.css | grep -E '^\\s*--[a-z-]+:\\s*rgba' | sed 's/^ *//'\n--bg-surface-hover: rgba(0, 0, 0, 0.04);\n--bg-surface-active: rgba(0, 0, 0, 0.08);\n--bg-overlay: rgba(255, 255, 255, 0.98);\n--bg-glass: rgba(255, 255, 255, 0.95);\n--border-light: rgba(0, 0, 0, 0.1);\n--border-light-hover: rgba(0, 0, 0, 0.15);",
 "t6-5:xong": "$ echo \"ten mau co dark/light trong config: $(grep -cE '^\\s*(dark|light)[a-z]+:' tailwind.config.ts)\"; echo \"grep -c '[var(--' (B chay ve 0): $(grep -rhoE '\\[var\\(--' src --include=*.tsx | wc -l)\"\nten mau co dark/light trong config: 8\ngrep -c '[var(--' (B chay ve 0): 13091",
 "t6-5:lab": "$ npx tailwindcss -i in.css -o out.css 2>&1 | tail -1; bash cham.sh; echo \"=> exit $?\"\nDone in 176ms.\nSAI  3 lop [var(--x)] trong HTML (6.1, 6.4)\nSAI  .text-text-muted/60 KHONG co trong CSS (6.2)\nSAI  chi co o theme-dark: --badge-bg (6.3)\n=> exit 1",
 "t6-5:file:index.html": "<!doctype html><html class=\"__T__\"><head><meta charset=\"utf-8\"><link rel=\"stylesheet\" href=\"vars.css\"><link rel=\"stylesheet\" href=\"out.css\">\n<style>body { margin: 0; padding: 14px; background: #f0f2f5; font: 17px system-ui, sans-serif; } html.theme-dark body { background: #18191a; }</style></head>\n<body><div id=\"the\" class=\"rounded-[var(--radius-card)] bg-card p-4\">\n  <h2 id=\"h\" class=\"m-0 text-text-primary\">Đơn #1042</h2>\n  <p id=\"phu\" class=\"my-1 text-[var(--text-secondry)]\">Giao trong 2 ngày</p>\n  <p id=\"mo\" class=\"my-1 text-text-muted/60\">cập nhật 17/11</p>\n  <span id=\"huy\" class=\"rounded px-2 text-white bg-[var(--badge-bg)]\">Mới</span>\n</div></body></html>\n",
 "t6-5:file:vars.css": "/* LOI GIAI tham khao — khong chieu trong video ngoai buoc 1 */\n:root           { --bg-card: #ffffff; --text-primary: #050505; --text-secondary: #65676b; --text-muted: 104 107 112; /* #686b70 */ --badge-bg: #4338ca; }\nhtml.theme-dark { --bg-card: #242526; --text-primary: #e4e6eb; --text-secondary: #b0b3b8; --text-muted: 138 141 145; /* #8a8d91 */ --badge-bg: #6366f1; }\n",
 "t6-5:file:tailwind.config.js": "module.exports = {\n  content: ['./index.html'], corePlugins: { preflight: false },\n  theme: { extend: { colors: {\n    card: 'var(--bg-card)', badge: 'var(--badge-bg)',\n    text: { primary: 'var(--text-primary)', secondary: 'var(--text-secondary)', muted: 'rgb(var(--text-muted) / <alpha-value>)' },\n  } } },\n};\n",
 "t6-5:file:in.css": "@tailwind utilities;\n",
 "t6-5:file:cham.sh": "#!/bin/bash\n# cham.sh — tieu chi CHAM BANG MAY cho lab Chuong 6 (chay trong thu muc lab)\nd=0\nn=$(grep -o '\\[var(--' index.html | wc -l); [ \"$n\" -eq 0 ] && echo \"OK   0 lop [var(--x)] trong HTML\" || { echo \"SAI  $n lop [var(--x)] trong HTML (6.1, 6.4)\"; d=1; }\nfor c in $(grep -oE '\\b[a-z-]+-(text|card)-?[a-z]*/[0-9]+' index.html | sort -u); do esc=$(printf '%s' \"$c\" | sed 's#/#\\\\\\\\/#'); grep -q \"\\.$esc\" out.css && echo \"OK   .$c co trong CSS\" || { echo \"SAI  .$c KHONG co trong CSS (6.2)\"; d=1; }; done\nchi=$(python3 -c \"import re,sys; css=re.sub(r'/\\*.*?\\*/','',open('vars.css').read(),flags=re.S); k={s.strip(): set(re.findall(r'(--[a-z0-9-]+)\\s*:', b)) for s, b in re.findall(r'([^{}]+)\\{([^}]*)\\}', css)}; print(' '.join(sorted(k.get('html.theme-dark', set()) - k.get(':root', set()))) or '(khong)')\"); [ \"$chi\" = \"(khong)\" ] && echo \"OK   khong bien nao chi co o theme-dark\" || { echo \"SAI  chi co o theme-dark: $chi (6.3)\"; d=1; }\nexit $d\n",
 "t6-5:giai": "$ npx tailwindcss -i in.css -o out.css 2>&1 | tail -1; bash cham.sh; echo \"=> exit $?\"\nDone in 154ms.\nOK   0 lop [var(--x)] trong HTML\nOK   .text-text-muted/60 co trong CSS\nOK   khong bien nao chi co o theme-dark\n=> exit 0",
 "anh-twc-6-5:de-sang": {
  "url": "http://127.0.0.1:20165/lab6/sang.html",
  "vp": [
   420,
   170
  ],
  "rect": {
   "#phu": [
    30,
    68,
    360,
    23
   ],
   "#mo": [
    30,
    95,
    360,
    23
   ],
   "#huy": [
    30,
    122,
    46,
    23
   ]
  },
  "console": [],
  "ketQua": {
   "s": "{\"h\":[\"rgb(5, 5, 5)\",\"rgba(0, 0, 0, 0)\"],\"phu\":[\"rgb(0, 0, 0)\",\"rgba(0, 0, 0, 0)\"],\"mo\":[\"rgb(0, 0, 0)\",\"rgba(0, 0, 0, 0)\"],\"huy\":[\"rgb(255, 255, 255)\",\"rgba(0, 0, 0, 0)\"]}"
  }
 },
 "anh-twc-6-5:de-toi": {
  "url": "http://127.0.0.1:20165/lab6/toi.html",
  "vp": [
   420,
   170
  ],
  "rect": {
   "#phu": [
    30,
    68,
    360,
    23
   ],
   "#mo": [
    30,
    95,
    360,
    23
   ],
   "#huy": [
    30,
    122,
    46,
    23
   ]
  },
  "console": [],
  "ketQua": {
   "s": "{\"h\":[\"rgb(228, 230, 235)\",\"rgba(0, 0, 0, 0)\"],\"phu\":[\"rgb(0, 0, 0)\",\"rgba(0, 0, 0, 0)\"],\"mo\":[\"rgb(0, 0, 0)\",\"rgba(0, 0, 0, 0)\"],\"huy\":[\"rgb(255, 255, 255)\",\"rgb(67, 56, 202)\"]}"
  }
 },
 "anh-twc-6-5:giai-sang": {
  "url": "http://127.0.0.1:20165/lab6/../lab6giai/sang.html",
  "vp": [
   420,
   170
  ],
  "rect": {
   "#phu": [
    30,
    68,
    360,
    23
   ],
   "#mo": [
    30,
    95,
    360,
    23
   ],
   "#huy": [
    30,
    122,
    46,
    23
   ]
  },
  "console": [],
  "ketQua": {
   "s": "{\"h\":[\"rgb(5, 5, 5)\",\"rgba(0, 0, 0, 0)\"],\"phu\":[\"rgb(101, 103, 107)\",\"rgba(0, 0, 0, 0)\"],\"mo\":[\"rgba(104, 107, 112, 0.6)\",\"rgba(0, 0, 0, 0)\"],\"huy\":[\"rgb(255, 255, 255)\",\"rgb(67, 56, 202)\"]}"
  }
 }
};
/*HET_DU_LIEU*/
import { lamDeck, tsx, css, html, tn, br, box, two, steps, kw, c, cmp, meter } from './_twc-en.mjs';

export const deck = { key: 'twc-06-5', code: 'TWC 6.5', title: 'The migration this repository still owes', sub: 'Chapter 6 · Lesson 6.5' };
const O = (k) => { const v = DU_LIEU[`t6-5:${k}`]; if (v === undefined) throw new Error('thiếu ' + k); return v; };
const A = (k) => { const v = DU_LIEU[`anh-twc-6-5:${k}`]; if (!v) throw new Error('thiếu ảnh ' + k); return v; };
const D = (...a) => `<div>${a.join('')}</div>`;
const doan = (k, dau) => { const ls = O(k).split('\n'); const i = ls.findIndex((l) => l.startsWith('$ ') && l.includes(dau)); if (i < 0) throw new Error('không thấy ' + dau + ' trong ' + k); const r = []; for (let j = i + 1; j < ls.length && !ls[j].startsWith('$ '); j++) r.push(ls[j]); return r; };
const B = (ten, o) => br('twc-06-5', ten, { vp: 420, h: 170, ...o });
const V3 = 'terminal — home lab · Node 22.22.2 · Tailwind 3.4.19 (real)', KHO = 'frontend/ of cuongthai.com · 18/11/2026 (real)';
const trim = (ls) => ls.filter((l) => !/^Done in/.test(l));
const vn = (n) => n.toLocaleString('en-US');

// ── số đo (chạy thật t6-5 · máy nhà 18/11/2026)
const BA = doan('ba', 'ba.sh'), DIR = doan('dir', 'grep -rcE'), SAU = doan('sauA', 'truoc:'), RGBA = doan('sauA', 'rgba');
const XONG = doan('xong', 'ten mau'), LAB = trim(doan('lab', 'cham.sh')), GIAI = trim(doan('giai', 'cham.sh'));
const so = (l) => +l.trim().split(/\s+/)[1];
const [nA, nB, nC] = BA.map(so);
const nDL = +XONG[0].match(/: (\d+)/)[1], nNgoac = +XONG[1].match(/: (\d+)/)[1];
const DS = JSON.parse(A('de-sang').ketQua.s), DT = JSON.parse(A('de-toi').ketQua.s), GS = JSON.parse(A('giai-sang').ketQua.s);
if (nA !== 74 || nB !== 3860 || nC !== 2586 || !SAU[0].endsWith('= 0') || !SAU[1].endsWith(': 1') || RGBA.length !== 6) throw new Error('kho đổi');
if (!LAB.at(-1).includes('exit 1') || LAB.filter((l) => l.startsWith('SAI')).length !== 3 || !GIAI.at(-1).includes('exit 0')) throw new Error('lab đổi');
if (DS.huy[1] !== 'rgba(0, 0, 0, 0)' || DT.huy[1] !== 'rgb(67, 56, 202)' || GS.mo[0] !== 'rgba(104, 107, 112, 0.6)') throw new Error('Chromium đổi');

export const S = [
  { cover: true, nhan: 'Chapter 6 · Lesson 6.5', t: 'The migration this<br>repository still OWES', sub: 'Chapters 5 and 6 found three gaps in the same theme system. Individually each is a curiosity; together they are a work plan — and the order is the part people get wrong',
    en: 'Lesson six point five, the last of chapter six. Chapters five and six found three gaps in the same theme system. Together they are a work plan, and the order is what people get wrong.' },
  { t: 'What you will take away from this lesson', to: true, giua: true, body: `<ul>
    <li>The three findings, re-counted today: <b>A ${nA}</b> · <b>B ${vn(nB)}</b> · <b>C ${vn(nC)}</b></li>
    <li>Order by <b>impact over risk</b>, not by size — and why C-first is tempting and wrong</li>
    <li>A in full (measured 0 ⇒ 1), B as a boring synonym-first refactor, what "done" looks like</li>
    <li>The trap: treating three jobs as one project</li>
    <li><b>Chapter 6 lab</b> (graded by a script) and the questions an interviewer will ask</li></ul>`,
    en: `Five takeaways: the three findings re-counted; ordering by impact over risk; fix A in full, B as a boring refactor, and what done looks like; the trap of one big project; and the chapter six lab with interview questions.` },
  { t: 'The three findings — re-counted on the real repo', body: two(D(tn(['$ bash ba.sh', ...BA].join('\n'), { fs: 15, wrap: 62, title: KHO }),
      meter([['A — dead opacity classes', nA, '#dc2626'], ['B — bracket theme variables', nB, '#f59e0b'], ['C — theme-named colours', nC, '#64748b']], { w: 600, nhan: 290, don: 'uses', fs: 15 })),
    D(box('August 2026: 91 · 767 · 2,677', `November: A <b>${nA}</b> (lesson 6.2, incl. placeholder), B <b>${vn(nB)}</b> (every <code>[var(--x)]</code> on a <code>:root</code> theme variable), C <b>${vn(nC)}</b>.`, 'lam'),
      box('Three different kinds of problem', 'A is a <b>defect</b> users see. B is a <b>maintainability</b> cost. C is a <b>design</b> problem: the names say the theme.', 'xanh')), 'r55'),
    en: `The three findings, re-counted today. A: ${nA} opacity classes that are never generated. B: ${nB} bracket uses of root theme variables. C: ${nC} theme-named colours. One defect, one maintainability cost, one design problem.` },
  { t: 'Ordering by impact over risk', body: two(cmp(['', 'A · dead opacity', 'B · brackets → config', 'C · rename dark*'], [
      ['users see it?', '<b>yes</b> — wrong colour', 'no — CSS identical', 'no — not until a light theme'],
      ['files touched', '<b>2</b> (globals.css + config)', `call sites, in batches`, `${vn(nC)} sites + design decisions`],
      ['risk', 'low — sites start working', 'low — byte-identical output', 'high — someone must decide roles'],
      ['can stop halfway?', 'no — atomic', '<b>yes</b>, indefinitely', 'yes, after B']], { hl: [0] }),
    D(box('A → B → C', 'Fix the thing that is wrong before the things that are merely untidy. B establishes the naming pattern C should follow.', 'xanh'),
      box('The tempting wrong order: C first', `Biggest number, so it looks like the biggest problem. Weeks of churn, nothing visible changes — and the ${nA} real defects stay broken the whole time.`, 'do2')), 'r64'),
    en: 'Order by impact over risk. A is the only defect users see, and it touches two files. B is mechanical with identical CSS, so it can stop halfway. C needs design decisions. The tempting wrong order is C first, because it is the biggest number.' },
  { t: 'A, in full — two files, one commit', body: two(D(css(`/* globals.css — after: channels, hex kept in a comment */
:root           { --text-muted: 104 107 112; } /* #686b70 */
html.theme-dark { --text-muted: 138 141 145; } /* #8a8d91 */`, { sm: true }),
      tsx(`// tailwind.config.ts — after
muted: "rgb(var(--text-muted) / <alpha-value>)",`, { sm: true }),
      tn(['$ grep -c \'text-text-muted\\/60\' out.css   # built from the REAL config', ...SAU].join('\n'), { fs: 15, wrap: 60, title: KHO })),
    D(box('Verify the artefact, not the exit code', 'Before: 0 rules for <code>/60</code>. After both halves: 1. The call sites are not edited at all — they <b>start working</b>.', 'xanh'),
      box('Caveat — six variables already carry alpha', `<code>${RGBA.map((l) => l.split(':')[0]).join('</code> <code>')}</code>: values like <code>rgba(0,0,0,0.04)</code> cannot become three channels without deciding their opacity. Think, do not bulk-replace.`, 'do2')), 'r55'),
    en: 'A, in full. Variables become channels with the hex kept in a comment, and the config wraps them with alpha-value, in one commit. Measured on the real config: the slash sixty rule goes from zero to one. Caveat: six variables already carry their own alpha.' },
  { t: 'B — the boring version is the right one', body: two(D(tsx(`// add ALONGSIDE what exists — nothing removed yet
colors: {
  surface: "rgb(var(--bg-surface) / <alpha-value>)",
  card:    "rgb(var(--bg-card) / <alpha-value>)",
}
// then, one feature directory per commit:
//   bg-[var(--bg-surface)]  →  bg-surface`, { sm: true })),
    D(tn(['$ # B uses per directory — the batches', ...DIR].join('\n'), { fs: 15, wrap: 58, title: KHO }),
      box('Byte-identical CSS ⇒ easy review', 'A reviewer only checks the mapping — there is no behaviour to reason about. Any visual difference is a mistake.', 'xanh'),
      box('Synonym-first (lesson 5.3) = branch by abstraction', 'Add the new name, move callers in batches, delete the old name last. A large diff made boring.', 'lam')), 'r55'),
    en: 'B, and why the boring version is right. Add config names alongside what exists, then replace brackets one feature directory per commit: tech-trends first, six hundred and thirty-six uses. The generated CSS is identical, so review only checks the mapping.' },
  { t: 'What "done" looks like', body: two(cmp(['', 'done when', 'today (measured)'], [
      ['A', 'the CI guard from 6.2 passes — added in the <b>same PR</b>', `${nA} uses, guard not in repo`],
      ['B', `<code>grep -c '[var(--' src</code> trends to zero`, `<b>${vn(nNgoac)}</b>`],
      ['C', 'no colour name in the config contains <code>dark</code> or <code>light</code>', `<b>${nDL}</b> names`],
      ['cleanup', 'delete <code>lightbg</code> & siblings — <b>last</b>', 'lesson 5.2: deleting first hides the cause']], { hl: [1] }),
    D(box('A number someone can watch', 'Not a deadline. A count that goes down is what makes an incremental migration finishable.', 'xanh'),
      box('Trap — treating this as one project', `A is a bug fix, B a refactor, C a design change. Bundled into one "theme migration" epic, they block each other and the ${nA} defects wait behind ${vn(nC)} renames. Ship A this week, alone.`, 'do2')), 'r55'),
    en: `What done looks like. A: the CI guard passes, added in the same pull request. B: the bracket count trends to zero, today ${nNgoac}. C: no colour name contains dark or light, today ${nDL}. And the trap: one big epic where the real defects wait behind renames.` },
  { t: 'In real life — and a real incident', body: two(D(box('Every day', 'Renovating a flat: fix the leaking pipe this week, repaint room by room, redesign the kitchen once you know how you live. Starting with the kitchen leaves water on the floor for months.', 'lam'),
      box('At work', `Three tickets, not one epic: "A — dead opacity classes (${nA}), 2 files + guard", "B — brackets to config, per directory", "C — role names for dark*, needs design".`, 'xanh')),
    D(box('Real incident: Knight Capital, 1 August 2012', 'A deployment reached <b>seven of eight</b> servers. A reused flag woke old code on the eighth; in about <b>45 minutes</b> it traded wildly and lost about <b>$440 million</b>.', 'do2'),
      box('The lesson for migrations', 'Half-applied changes and mixed old/new paths are where the damage is — exactly lesson 6.2\'s "both halves or neither".', 'do2'),
      box('Defence you can do', 'Small, independent, revertable commits; verify every target after deploy; delete dead paths instead of re-purposing them.', 'xanh')), 'r46'),
    en: 'In real life: fix the leaking pipe before redesigning the kitchen. The real incident: Knight Capital, August twenty twelve. A deployment missed one of eight servers, a reused flag woke old code, and about four hundred forty million dollars were lost in forty-five minutes.' },
  { t: 'Chapter 6 lab — the starter (four problems)', body: two(D(html(`<!-- lab6/index.html (excerpt; ids and spacing classes omitted) -->
<div class="rounded-[var(--radius-card)] bg-card p-4">
  <h2 class="text-text-primary">Đơn #1042</h2>
  <p class="text-[var(--text-secondry)]">Giao…</p>
  <p class="text-text-muted/60">cập nhật 17/11</p>
  <span class="… bg-[var(--badge-bg)]">Mới</span>
</div>`, { sm: true }),
      tn(['$ npx tailwindcss -i in.css -o out.css; bash cham.sh', ...LAB].join('\n'), { fs: 14, wrap: 58, title: V3 })),
    D(B('de-sang', { url: 'lab6/sang.html · light', w: 440 }),
      box('Looks almost fine', `Light: the "Mới" (new) badge is <b>white on transparent</b> — invisible (<code>--badge-bg</code> exists only in theme-dark); secondary text is <code>${DS.phu[0]}</code> (typo); "/60" is solid. In dark the badge works — nobody testing in dark sees it.`, 'do2')), 'r55'),
    en: 'The chapter six lab. The starter has four problems, one per lesson: a typo in a bracket variable, a dead slash-sixty class, a badge variable only in dark, and a constant radius in a variable. The grading script fails three checks; in light theme the badge is invisible.' },
  { t: 'Chapter 6 lab — tasks, rubric, challenge', body: two(steps([
      'Replace <code>text-[var(--text-secondry)]</code> with a config colour (6.1)',
      'Make <code>text-text-muted/60</code> real: channels + <code>&lt;alpha-value&gt;</code>, one commit (6.2)',
      'Add <code>--badge-bg</code> to <code>:root</code> first, then override (6.3)',
      'Name the axis of <code>--radius-card</code> — none? use the utility (6.4)']),
    D(box('Rubric — graded by a machine', '<code>bash cham.sh</code> ⇒ <b>exit 0</b>: 0 <code>[var(--x)]</code> in HTML · every <code>/NN</code> in the CSS · nothing only in theme-dark. Chromium light: badge visible, muted at alpha 0.6.', 'xanh'),
      box('Hint ladder', '1) run cham.sh — read which lesson each FAIL points to · 2) lesson 6.2 slide "two changes" · 3) diff light vs dark computed colours in DevTools.', 'lam'),
      box('Challenge', 'Redo it in Tailwind 4: <code>@theme</code> + <code>color-mix()</code> — no channels needed (lesson 6.2).', 'lam')), 'r55'),
    en: 'Four tasks, one per lesson, graded by the script: exit zero means no bracket variables, every opacity class exists, and nothing lives only in dark. Stuck? Climb the hint ladder. Done? Redo it in Tailwind four with color-mix.' },
  { t: 'What an interviewer will ask', body: D(cmp(['question', 'a good answer'], [
      ['Why do CSS variables make theming work?', 'Tailwind emits <code>var()</code>; the browser resolves per element — one class, every theme'],
      ['<code>bg-x/50</code> renders solid. Why?', '<code>var()</code> without channels: the rule is never generated; fix both files, add a CI guard'],
      ['Light base or dark base?', 'Base = what renders with no class; know your boot script and its failure path'],
      ['When NOT to use a variable?', 'No axis of variation ⇒ utility; breakpoints ⇒ variant; per element ⇒ data'],
      ['Three tech-debt items — which first?', 'Impact over risk: the user-visible defect, small and atomic — then the boring refactor']], { hl: [] }),
    box('How to answer', 'Name the mechanism, give one measured number, say how you would verify it. "I would grep the built CSS" beats "I think it works".', 'xanh')),
    en: 'What an interviewer will ask. Why variables make theming work. Why bg slash fifty renders solid. Light or dark base. When not to use a variable. And which tech-debt item first. Answer with the mechanism, one measured number, and how you would verify it.' },
  { t: 'Key terms of this lesson', body: `<div style="display:flex;flex-wrap:wrap;gap:12px">${[
      kw('impact over risk', 'the ordering rule'), kw('defect vs refactor vs design', 'three kinds of work'), kw('atomic change', 'both halves, one commit'), kw('synonym-first', 'add new name, move, delete old'),
      kw('branch by abstraction', 'Fowler\'s name for it'), kw('byte-identical output', 'makes review boring'), kw('trend metric', 'a count that goes to zero'), kw('CI guard', 'keeps a fix fixed'),
    ].join('')}</div>`, to: true,
    en: 'Key terms: impact over risk; defect, refactor and design; atomic change; synonym-first; branch by abstraction; byte-identical output; trend metric; and the CI guard.' },
  { t: 'Chapter 6 in one slide — and your turn', body: two(cmp(['lesson', 'keep this'], [
      ['6.1', '<code>var(--x)</code> in the config ⇒ one class, every theme'], ['6.2', 'plain <code>var()</code> ⇒ <code>/NN</code> never generated; channels + guard'],
      ['6.3', ':root is the base; know the boot script; add to :root first'], ['6.4', 'no axis ⇒ no variable'], ['6.5', 'A → B → C, three tickets']], { hl: [] }),
    steps(['Do the Chapter 6 lab until <code>cham.sh</code> exits 0', 'Count A, B and C in a project you know', 'Write the three tickets — in order']), 'r64'),
    en: 'Chapter six in one slide: variables give one class for every theme; plain var never gets opacity variants; root is the base; no axis, no variable; and fix A, then B, then C. Your turn: do the lab until the script exits zero, count A, B and C, and write the three tickets.' },
];
export const slides = lamDeck({ chuong: 'Chapter 6 — CSS variables as the theme mechanism', bai: '6.5' }, S);
