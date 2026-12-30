/**
 * twc-10-5 — Tailwind CSS · Chương 10 · Bài 10.5 "Lớp động và bẫy AI" (bài web tw-10-5-ai) + LAB CHƯƠNG 10 + phỏng vấn. Soạn máy nhà 18/11/2026 (bu1).
 * Số đo THẬT: scratchpad/twc/demo/t10-5.txt (lab c105: ai.py/q4.py quét 1.733 tệp .tsx của kho 16097cebd; tm/xung.mjs = tailwind-merge 2.6.1 + nhóm shadow của kho;
 * pk/cva.mjs = class-variance-authority 0.7.1; cay.mjs = Chromium + CDP trên CSS dựng bằng config THẬT; pk/luat.cjs = ESLint 8.57.1 + @typescript-eslint/parser chạy trên kho)
 * + demo/t10-5c.txt (LAB 10: lab10 đề · lab10mau mẫu bước 1 · lab10giai lời giải, KHÔNG chiếu).
 */
/*DU_LIEU*/
const DU_LIEU = {
 "t10-5:do": "$ python3 ai.py ../kho\ntep .tsx quet                       : 1733\nclassName tinh (\"...\")              : 49765\nchuoi lop co ${...} (tong)           : 2210\n  truc tiep className={`...`}       : 2202  (99.6%) -> khong qua twMerge\n  nam trong cn(`...`)                : 8\nten lop che ngang (vd text-${x})     : 10  trong 7 tep\ngia tri tuy y che ngang (w-[${x}])  : 0\nluot goi cn(                        : 1103  trong 330 tep\nluot goi cva(                       : 0",
 "t10-5:xung": "$ python3 q4.py ../kho\n2202 chuoi; 65 ghep prop className 50 tep\n$ node tm/xung.mjs q4.json\nchuoi khong qua cn         : 2202\nco lop dieu kien DUNG lop tinh: 25  (1.1%)\nghep thang prop className  : 65\n    3  relative ⇄ absolute\n    2  focus:border-neon-violet/50 ⇄ focus:border-red-500\n    2  shrink-0 ⇄ flex-1\n    2  border-darkborder/50 ⇄ border-neon-violet/50\n    2  bg-darkcard/80 ⇄ bg-darkcard\n    1  flex ⇄ hidden\n    1  sm:pl-0 ⇄ sm:pl-10\n    1  leading-none ⇄ text-5xl",
 "t10-5:thutu": "$ grep -nE '^\\.(text-text-primary|text-text-secondary|text-text-muted|text-white|rounded-full|rounded-lg) ' out.css | tr -d '{'\n6828:.rounded-full \n6832:.rounded-lg \n16241:.text-text-muted \n16245:.text-text-primary \n16249:.text-text-secondary \n16391:.text-white \n$ grep -nE '^\\.focus\\\\:border-(neon-violet\\\\/50|red-500):focus' out.css | tr -d '{'\n21584:.focus\\:border-neon-violet\\/50:focus \n21600:.focus\\:border-red-500:focus ",
 "t10-5:q1": "$ cat src/NutAi.tsx\n// NutAi.tsx — thoi quen 1 (mau AI hay ra): ten lop che ngang\nexport function NutAi({ size = 'sm', isPrimary = false, extra = '' }) {\n  const cls = `text-${size} ${isPrimary ? 'text-blue-500' : 'text-slate-500'}`;\n  return <button className={`btn ${cls} ${extra}`}>Gửi</button>;\n}\n$ npx tailwindcss -c k-Ai.config.ts -i u.css -o o-Ai.css 2>&1 | tail -1\nDone in 263ms.\n$ grep -oE '^\\.text-[a-z0-9-]+' o-Ai.css | tr '\\n' ' '\n.text-blue-500 .text-slate-500 \n$ npx tailwindcss -c k-Sua.config.ts -i u.css -o o-Sua.css 2>&1 | tail -1\nDone in 233ms.\n$ grep -oE '^\\.text-[a-z0-9-]+' o-Sua.css | tr '\\n' ' '\n.text-base .text-lg .text-sm .text-xs .text-blue-500 .text-slate-500 ",
 "t10-5:cva": "$ node cva.mjs\nnut({ className: 'p-8' })             -> \"inline-flex items-center gap-2 rounded-md bg-blue-500 text-white px-3 py-2 p-8\"\ncn(nut(), 'p-8')                      -> \"inline-flex items-center gap-2 rounded-md bg-blue-500 text-white p-8\"\nnut({ className: 'bg-transparent' })  -> \"inline-flex items-center gap-2 rounded-md bg-blue-500 text-white px-3 py-2 bg-transparent\"\ncn(nut(), 'bg-transparent')           -> \"inline-flex items-center gap-2 rounded-md text-white px-3 py-2 bg-transparent\"",
 "t10-5:cay": "$ npx tailwindcss -c k.config.ts -i g.css -o out.css 2>&1 | tail -1\nDone in 437ms.\n$ node ~/vbg-dp/scratchpad/twc/cay.mjs c105/t-ai.html 20231 bt:color:text-text-primary bt2:color:text-text-primary up:color:text-text-muted up2:color:text-text-muted cv:padding-left:p-8 cv2:padding:p-8 --anh ai.png --w 640 --h 520\n#bt color   (lop ban viet: text-text-primary)\n  Q1 co quy tac .text-text-primary trong CSS?  CO (1)\n  Q2 ke thang: .text-text-secondary -> var(--text-secondary)\n  Q3 do dac hieu: 0,1,0 vs 0,1,0 -> HOA\n  Q4 thu tu nguon: .text-text-secondary dung SAU .text-text-primary -> no thang\n  computed: color = rgb(176, 179, 184)\n#bt2 color   (lop ban viet: text-text-primary)\n  Q1 co quy tac .text-text-primary trong CSS?  CO (1)\n  Q2 ke thang: .text-text-primary -> var(--text-primary)   (chinh lop ban)\n  computed: color = rgb(228, 230, 235)\n#up color   (lop ban viet: text-text-muted)\n  Q1 co quy tac .text-text-muted trong CSS?  CO (1)\n  Q2 ke thang: .text-white -> rgb(255 255 255 / var(--tw-text-opacity, 1))\n  Q3 do dac hieu: 0,1,0 vs 0,1,0 -> HOA\n  Q4 thu tu nguon: .text-white dung SAU .text-text-muted -> no thang\n  computed: color = rgb(255, 255, 255)\n#up2 color   (lop ban viet: text-text-muted)\n  Q1 co quy tac .text-text-muted trong CSS?  CO (1)\n  Q2 ke thang: .text-text-muted -> var(--text-muted)   (chinh lop ban)\n  computed: color = rgb(138, 141, 145)\n#cv padding-left   (lop ban viet: p-8)\n  Q1 co quy tac .p-8 trong CSS?  CO (1)\n  Q2 ke thang: .px-3 -> 0.75rem\n  computed: padding-left = 12px\n#cv2 padding   (lop ban viet: p-8)\n  Q1 co quy tac .p-8 trong CSS?  CO (1)\n  Q2 ke thang: .p-8 -> 2rem   (chinh lop ban)\n  computed: padding = 32px",
 "t10-5:lint": "$ npx eslint --no-eslintrc -c luat.cjs --ext .tsx --format unix ../src | sed 's#.*/c105/##'\nsrc/NutAi.tsx:3:15: T1 ten lop che ngang: dung bang tra [Error/no-restricted-syntax]\nsrc/NutAi.tsx:4:29: T2 chuoi lop co ${} phai qua cn() [Error/no-restricted-syntax]\nsrc/NutCva.tsx:4:79: T3 bien the (cva...) phai boc cn() [Error/no-restricted-syntax]\n\n3 problems\n$ npx eslint --no-eslintrc -c luat.cjs --ext .tsx --format unix ../../kho/src > ../kho-lint.txt; for k in T1 T2 T3; do echo \"$k $(grep -c \" $k \" ../kho-lint.txt) dong, $(grep \" $k \" ../kho-lint.txt | cut -d: -f1 | sort -u | wc -l) tep\"; done\nT1 9 dong, 5 tep\nT2 2202 dong, 517 tep\nT3 139 dong, 46 tep\n$ grep -h ' T1 ' ../kho-lint.txt | sed 's#.*/kho/src/##' | cut -d' ' -f1 | head -4\ncomponents/home/landing/agentWorld/AgentScene.tsx:114:64:\ncomponents/home/landing/agentWorld/AgentScene.tsx:115:72:\ncomponents/home/landing/agentWorld/AgentScene.tsx:119:43:\ncomponents/messaging/ChatInfoPanel.tsx:111:26:",
 "t10-5c:de": "$ bash cham.sh\nSAI  coChu: moi lop co quy tac trong out.css (buoc 1) — thieu text-xs text-sm text-base text-lg\nSAI  the('bg-transparent') -> \"rounded-xl bg-card p-4 text-white bg-transparent\" (buoc 2)\nSAI  nut('md', 'p-8') -> \"inline-flex rounded-md px-3 py-2 p-8\" (buoc 3)\nSAI  luat lint: mau-ai 0 loi (can >= 2), src 0 loi (can 0) (buoc 4)",
 "t10-5c:file:tailwind.config.js": "module.exports = {\n  content: ['./src/**/*.mjs'],\n  theme: { extend: { colors: { card: '#303031', muted: '#a8abb0' } } },\n};\n",
 "t10-5c:file:in.css": "@tailwind utilities;\n",
 "t10-5c:file:src/cn.mjs": "// cn() giong src/lib/utils.ts cua kho: clsx + tailwind-merge\nimport { clsx } from 'clsx'; import { twMerge } from 'tailwind-merge';\nexport const cn = (...a) => twMerge(clsx(a));\n",
 "t10-5c:file:src/the.mjs": "// 3 ham sinh className theo mau AI hay ra.\n// KHONG doi ten ham, KHONG doi tham so.\nimport { cva } from 'class-variance-authority';\nimport { cn } from './cn.mjs';\n\n// 1. co chu theo size: 'xs' | 'sm' | 'base' | 'lg'\nexport const coChu = (size) => `text-${size}`;\n\n// 2. the: nguoi goi truyen className de ghi de\nexport const the = (className = '') =>\n  `rounded-xl bg-card p-4 text-white ${className}`;\n\n// 3. nut: bien the size bang cva\nconst nutCva = cva('inline-flex rounded-md', {\n  variants: { size: { sm: 'px-2 py-1', md: 'px-3 py-2' } },\n  defaultVariants: { size: 'md' },\n});\nexport const nut = (size, className) =>\n  nutCva({ size, className });\n",
 "t10-5c:file:src/trang.mjs": "// noi dung trang dung ba ham\nimport { coChu, the, nut } from './the.mjs';\nexport const trang = [the('bg-transparent'), nut('md', 'p-8'), coChu('lg')];\n",
 "t10-5c:file:mau-ai/Xau.tsx": "// mau AI: luat lint PHAI bat tep nay\nexport const Xau = ({ size, className }) => <button className={`text-${size} ${className}`}>Gui</button>;\n",
 "t10-5c:file:luat.cjs": "// luat lint cua lab: them selector vao no-restricted-syntax (buoc 4)\nmodule.exports = {\n  root: true,\n  parser: '@typescript-eslint/parser',\n  parserOptions: { ecmaVersion: 2022, sourceType: 'module', ecmaFeatures: { jsx: true } },\n  rules: { 'no-restricted-syntax': ['error'] },\n};\n",
 "t10-5c:file:build.sh": "../v3/node_modules/.bin/tailwindcss -c tailwind.config.js -i in.css -o out.css 2>&1 | tail -1\n",
 "t10-5c:file:cham.sh": "#!/bin/bash\n# cham.sh — CHAM BANG MAY lab Chuong 10: dung CSS, CHAY ba ham cua src/the.mjs, roi chay luat lint.\nd=0\nbash build.sh >/dev/null 2>&1 || { echo \"SAI  build.sh loi\"; d=1; }\nnode --input-type=module - <<'JS' || d=1\nimport { readFileSync } from 'node:fs'; import { twMerge } from 'tailwind-merge';\nconst { coChu, the, nut } = await import(process.cwd() + '/src/the.mjs');\nconst css = readFileSync('out.css', 'utf8'); let d = 0;\nconst kq = (dat, s) => { console.log((dat ? 'OK   ' : 'SAI  ') + s); if (!dat) d = 1; };\nconst co = (l) => new RegExp('^\\\\.' + l.replace(/[.[\\]/]/g, '\\\\$&') + ' ', 'm').test(css);\nconst thieu = ['xs', 'sm', 'base', 'lg'].map((s) => coChu(s)).flatMap((c) => c.split(' ')).filter((l) => !co(l));\nkq(!thieu.length, `coChu: moi lop co quy tac trong out.css (buoc 1)${thieu.length ? ' — thieu ' + thieu.join(' ') : ''}`);\nconst a = the('bg-transparent');\nkq(twMerge(a) === a && a.includes('bg-transparent'), `the('bg-transparent') -> \"${a}\" (buoc 2)`);\nconst b = nut('md', 'p-8');\nkq(twMerge(b) === b && b.includes('p-8'), `nut('md', 'p-8') -> \"${b}\" (buoc 3)`);\nprocess.exit(d);\nJS\nx=$(npx eslint --no-eslintrc -c luat.cjs --ext .tsx,.mjs mau-ai 2>&1 | grep -c 'no-restricted-syntax')\ny=$(npx eslint --no-eslintrc -c luat.cjs --ext .mjs src 2>&1 | grep -c 'no-restricted-syntax')\nif [ \"$x\" -ge 2 ] && [ \"$y\" -eq 0 ]; then echo \"OK   luat lint: mau-ai $x loi, src 0 loi (buoc 4)\"; else echo \"SAI  luat lint: mau-ai $x loi (can >= 2), src $y loi (can 0) (buoc 4)\"; d=1; fi\nexit $d\n",
 "t10-5c:mau": "$ grep -n 'SIZE' src/the.mjs\n7:const SIZE = { xs: 'text-xs', sm: 'text-sm', base: 'text-base', lg: 'text-lg' };\n8:export const coChu = (size) => SIZE[size];\n$ bash cham.sh | head -1\nOK   coChu: moi lop co quy tac trong out.css (buoc 1)",
 "t10-5c:giai": "$ bash cham.sh; echo \"ma thoat $?\"\nOK   coChu: moi lop co quy tac trong out.css (buoc 1)\nOK   the('bg-transparent') -> \"rounded-xl p-4 text-white bg-transparent\" (buoc 2)\nOK   nut('md', 'p-8') -> \"inline-flex rounded-md p-8\" (buoc 3)\nOK   luat lint: mau-ai 2 loi, src 0 loi (buoc 4)\nma thoat 0\n$ grep -c 'cn(' src/the.mjs\n2",
 "t10-5c:file:luat-giai.cjs": "// loi giai buoc 4 (KHONG chieu)\nmodule.exports = {\n  root: true,\n  parser: '@typescript-eslint/parser',\n  parserOptions: { ecmaVersion: 2022, sourceType: 'module', ecmaFeatures: { jsx: true } },\n  rules: { 'no-restricted-syntax': ['error',\n    { selector: 'TemplateElement[value.raw=/(^|\\\\s)(text|bg|p|m|w|h)-$/]', message: 'ten lop che ngang: dung bang tra' },\n    { selector: \"JSXAttribute[name.name='className'] > JSXExpressionContainer > TemplateLiteral[expressions.length>0]\", message: 'chuoi lop co ${} phai qua cn()' },\n  ] },\n};\n",
 "t10-5c:bay": "$ bash cham.sh | sed -n 3p\nSAI  nut('md', 'p-8') -> \"inline-flex rounded-md px-3 py-2 p-8\" (buoc 3)"
};
/*HET_DU_LIEU*/
import { lamDeck, tn, tsx, br, box, two, steps, kw, cmp, meter } from './_twc-en.mjs';

export const deck = { key: 'twc-10-5', code: 'TWC 10.5', title: 'Dynamic classes and the AI trap', sub: 'Chapter 10 · Lesson 10.5' };
const O = (k) => { const v = DU_LIEU[k.includes(':') ? k : `t10-5:${k}`]; if (v === undefined) throw new Error('thiếu ' + k); return v; };
const D = (...a) => `<div>${a.join('')}</div>`;
const doan = (k, dau) => { const ls = O(k).split('\n'); const i = ls.findIndex((l) => l.startsWith('$ ') && l.includes(dau)); if (i < 0) throw new Error('không thấy ' + dau + ' trong ' + k); const r = []; for (let j = i + 1; j < ls.length && !ls[j].startsWith('$ '); j++) r.push(ls[j]); return r; };
const LAB = 'terminal — home lab · Tailwind 3.4.19 · real config of the repo', KHO = 'frontend/ of cuongthai.com · 18/11/2026 (real)';
const vn = (n) => n.toLocaleString('en-US');

// ── số đo (chạy thật · máy nhà 18/11/2026)
const AI = doan('do', 'ai.py');
const ai = (dau) => AI.find((l) => l.trim().startsWith(dau)).split(':').slice(1).join(':').trim();
const NTEP = +ai('tep .tsx'), NTINH = +ai('className tinh'), NTPL = +ai('chuoi lop co'), NTT = +ai('truc tiep').split(' ')[0], NCNT = +ai('nam trong cn');
const NCHE = +ai('ten lop che').split(' ')[0], NCN = +ai('luot goi cn(').split(' ')[0], NCNF = +ai('luot goi cn(').match(/trong (\d+)/)[1], NCVA = +ai('luot goi cva(');
const XU = doan('xung', 'xung.mjs');
const NXUNG = +XU.find((l) => l.startsWith('co lop')).split(':')[1].trim().split(' ')[0];
const PROP = doan('xung', 'q4.py')[0].match(/(\d+) ghep prop className (\d+) tep/), NPROP = +PROP[1], NPROPF = +PROP[2];
const CAP = XU.filter((l) => /^\s+\d+\s{2}/.test(l)).map((l) => { const m = l.trim().match(/^(\d+)\s+(.*)$/); return [m[2], +m[1]]; });
const TT = doan('thutu', 'rounded-full').map((l) => l.trim().replace(/\s+$/, ''));
const TTF = doan('thutu', 'focus').map((l) => l.trim().replace(/\s+$/, ''));
const Q1AI = doan('q1', "o-Ai.css | tr")[0].trim(), Q1SUA = doan('q1', "o-Sua.css | tr")[0].trim();
const CVA = doan('cva', 'cva.mjs');
const CAY = doan('cay', 'cay.mjs');
const khoi = (id) => { const i = CAY.findIndex((l) => l.startsWith('#' + id + ' ')); if (i < 0) throw new Error('thiếu #' + id); const r = [CAY[i]]; for (let j = i + 1; j < CAY.length && CAY[j].startsWith('  '); j++) r.push(CAY[j]); return r; };
const cv = (id) => khoi(id).find((l) => l.includes('computed')).split('= ')[1];
const LT = doan('lint', '../src |');
const LK = doan('lint', 'kho-lint.txt;').map((l) => l.match(/^(T\d) (\d+) dong, (\d+) tep/)).map((m) => [m[1], +m[2], +m[3]]);
const LK1 = doan('lint', "grep -h ' T1 '").map((l) => l.trim());
const DE = doan('t10-5c:de', 'cham.sh'), MAU = doan('t10-5c:mau', 'cham.sh'), GIAI = doan('t10-5c:giai', 'cham.sh'), BAY = doan('t10-5c:bay', 'cham.sh');
if (NTEP !== 1733 || NTT !== 2202 || NCVA !== 0 || NXUNG !== 25 || NPROP !== 65 || cv('bt') !== 'rgb(176, 179, 184)' || cv('up') !== 'rgb(255, 255, 255)' || cv('cv') !== '12px' || cv('cv2') !== '32px'
  || LK[0][1] !== 9 || LK[1][1] !== 2202 || LK[2][1] !== 139 || DE.filter((l) => l.startsWith('SAI')).length !== 4 || !GIAI.at(-1).includes('ma thoat 0') || !BAY[0].startsWith('SAI')) throw new Error('số 10.5 đổi');
const CHAY = 't-ai.html · built with the real config';

export const S = [
  { cover: true, nhan: 'Chapter 10 · Lesson 10.5', t: 'Dynamic classes<br>and the AI trap', sub: 'Three habits of AI code generators — re-measured on the real repo, then run in Chromium · + Chapter 10 lab',
    en: 'Lesson ten point five: dynamic classes and the AI trap.' },
  { t: 'What you will take away from this lesson', to: true, giua: true, body: `<ul>
    <li>Three habits AI generators copy from old samples — and the different bug each one causes (Q1 or Q4)</li>
    <li>The two-line fix: <code>cn()</code> plus a <b>lookup table</b> — and what each half repairs</li>
    <li>The August numbers re-measured on ${vn(NTEP)} real <code>.tsx</code> files, and two real bugs shown in Chromium</li>
    <li>Why a lint rule that refuses the commit beats a line in the system prompt</li>
    <li>A real AI-agent incident · the <b>Chapter 10 lab</b> · interview questions</li></ul>`,
    en: 'Five takeaways: three habits, the two-line fix, real measurements, a lint rule instead of a prompt, and the chapter lab.' },
  { t: 'August\'s numbers — re-measured in November', body: D(cmp(['August 2026', 'measured 18/11/2026', 'note'], [
      ['633 template className strings', `<b>${vn(NTPL)}</b> (${vn(NTT)} direct + ${NCNT} inside <code>cn()</code>)`, `out of ${vn(NTINH)} static ones`],
      ['41 split class names (Q1)', `<b>0</b> Tailwind utilities split`, `${NCHE} splits — all custom CSS classes (<code>aw-flag-\${…}</code>)`],
      ['592 not wrapped in cn (Q4)', `<b>${vn(NTT)}</b> not wrapped — only <b>${NXUNG}</b> really collide`, 'checked with tailwind-merge'],
      ['<code>cva()</code>: 0', `<b>${NCVA}</b> — still no cva at all`, 'it uses lookup tables (Chapter 4)'],
      ['197 calls of cn()', `<b>${vn(NCN)}</b> calls in ${NCNF} files`, '']], { hl: [1, 3] }),
    box('Bigger, but much healthier', 'The repo grew ×3.5, yet habit 1 is gone and cva was never used. The danger sits in a few strings.', 'xanh')),
    en: 'The August numbers, re-measured: two thousand two hundred template strings, zero split utilities, no cva at all, and only twenty five real collisions.' },
  { t: 'Habit 1 — template concat splits the class name', body: two(D(tsx("// NutAi.tsx — the pattern AI writes\nconst cls = `text-${size} ${\n  isPrimary ? 'text-blue-500'\n            : 'text-slate-500'}`\n\n<button className={`btn ${cls} ${extra}`}>")),
    D(box('a · Q1 fails — the name is split', 'Tailwind scans text; it never runs your code. It never sees <code>text-sm</code> ⇒ no rule.', 'do2'),
      box('b · Q4 fails — no twMerge', '<code>extra</code> = <code>text-red-500</code>? Both colours exist; the one LATER in the CSS wins, not later in the string.', 'do2'),
      box('c · accessibility gap', 'Is a <code>focus-visible:ring</code> next to <code>outline-none</code>? A grep cannot see inside <code>${extra}</code> (9.4).', 'lam')), 'r55'),
    en: 'Habit one: template concatenation. The class name is split, so the scanner never sees it. And there is no merge, so CSS order decides.' },
  { t: 'Measured: the scanner never sees text-${size}', body: two(D(tn(O('t10-5:q1').split('\n').filter((l) => !l.startsWith('$ cat') && !/^(\/\/|export|  |})/.test(l)).join('\n'), { fs: 15, wrap: 66, title: LAB }),
      tsx("const SIZE = { xs: 'text-xs', sm: 'text-sm',\n  base: 'text-base', lg: 'text-lg' }\nconst cls = cn(SIZE[size], color, extra)", { sm: true })),
    D(box('Same component, two builds', `Pattern: <code>${Q1AI}</code> — no size at all. Lookup table: <code>${Q1SUA}</code>.`, 'lam'),
      box('cn() alone does NOT fix this', '<code>cn(`text-${size}`)</code> still hides the name from the scanner. cn() repairs Q4; the table repairs Q1.', 'do2'),
      box('This repo today', '0 split utilities — lookup tables in 147 files (Chapter 4).', 'xanh')), 'r55'),
    en: 'Measured: the pattern build has no size rule at all. The lookup table build has all four. cn alone does not fix it.' },
  { t: 'Habit 2 — the consumer cannot override', body: two(D(tsx("// UserAvatar.tsx:154 — no cn()\nclassName={`relative … rounded-full\n  bg-darkcard ${ringClass} ${className}`}\n\n// the caller (SiteNav.tsx:468)\n<UserAvatar className=\"rounded-lg\" />"),
      tn(['6724:.rounded-2xl', ...TT.filter((l) => /rounded/.test(l))].join('\n'), { fs: 15, title: 'c93/out.css — built from the whole repo' })),
    D(box(`${NPROP} places, ${NPROPF} files`, 'Components glue the caller\'s <code>className</code> on without <code>cn()</code>. The caller wins only if generated later.', 'do2'),
      box('Correct by luck', '<code>.rounded-lg</code> (6832) is after <code>.rounded-full</code> (6828) ⇒ works. Pass <code>rounded-2xl</code> (6724) and it silently loses.', 'lam'),
      box('What users do next', 'They add <code>!rounded-2xl</code> — the <code>!</code> race of 10.4.', 'lam')), 'r55'),
    en: 'Habit two: a component glues the caller class onto its own string. The caller wins only by luck of CSS order.' },
  { t: 'Which strings really collide?', body: two(D(meter(CAP.map(([k, n]) => [k.replace(' ⇄ ', ' ⇄ '), n, '#dc2626']), { w: 660, nhan: 400, don: 'strings', fs: 19, rh: 52 })),
    D(box(`${vn(NTT)} strings skip cn() — ${NXUNG} collide`, 'For each string, tailwind-merge tests every class in a conditional branch against the static classes. 1.1% contain a real fight.', 'lam'),
      box('The login form is correct by luck', `${TTF.map((l) => `<code>${l.replace(/\\/g, '')}</code>`).join(' then ')} — red is generated later, so the error state shows.`, 'xanh'),
      box('Two are real bugs', '<code>BacThang3D.tsx:51</code> and <code>UploadTrackModal.tsx:390</code> — next slide, in Chromium.', 'do2')), 'r55'),
    en: 'Only twenty five strings really collide. The login form is correct by luck. Two of them are real bugs.' },
  { t: 'Two real bugs, measured in Chromium', body: two(D(br('twc-10-5', 'ai-c', { url: CHAY, vp: 760, h: 590, w: 500 })),
    D(tn([...khoi('bt'), ...khoi('up')].map((l) => l.replace('(lop ban viet: ', '(wrote: ').replace(' trong CSS?', '?').replace(/\s+/g, ' ').trim()).join('\n'), { fs: 15, wrap: 60, title: 'cay.mjs — the four questions (real)' }),
      box('Fix: cn() on the same string', `With cn, <code>#bt2</code> is ${cv('bt2')} and <code>#up2</code> is ${cv('up2')}: the conditional class wins because the static rival is removed.`, 'xanh')), 'r46'),
    en: 'Two real bugs. The selected path stays grey, and the disabled upload button stays white. With cn, the conditional class wins.' },
  { t: 'Habit 3 — cva() without cn()', body: two(D(tsx("const nut = cva('inline-flex rounded-md', {\n  variants: { size: {\n    sm: 'px-2 py-1', md: 'px-3 py-2' } },\n  defaultVariants: { size: 'md' },\n})\n<button className={nut({ size, className })} />"),
      tn(['$ node cva.mjs', ...CVA.slice(0, 2).map((l) => l.replace(/\s+->\s+/, '\n  -> '))].join('\n'), { fs: 15, wrap: 64, title: 'terminal — class-variance-authority 0.7.1 (real)' })),
    D(box('cva only concatenates', 'Docs: "CVA does NOT perform any Tailwind-specific merging". <code>p-8</code> is just appended.', 'do2'),
      box('Wrap the result', '<code>cn(nut({ size }), className)</code> ⇒ only <code>p-8</code> remains.', 'xanh'),
      box('This repo', '0 cva calls, never in git history. shadcn-style projects have it.', 'lam')), 'r55'),
    en: 'Habit three: cva only joins strings, it never merges. Wrap the result in cn and the caller class wins.' },
  { t: 'cva in Chromium: the caller asked for 32px', body: two(D(tn([...khoi('cv'), ...khoi('cv2')].join('\n'), { fs: 15, wrap: 66, title: 'cay.mjs — real' })),
    D(box(`Without cn(): ${cv('cv')} padding`, '<code>.p-8</code> is generated BEFORE <code>.px-3</code> and <code>.py-2</code> (shorthand first). Both longhands win; the caller\'s 32px never shows.', 'do2'),
      box(`With cn(): ${cv('cv2')}`, 'Only <code>.p-8</code> is left on the element. No order question at all.', 'xanh'),
      box('Hard to reproduce', 'It depends on which pair: <code>bg-transparent</code> vs <code>bg-blue-500</code> differs from <code>p-8</code> vs <code>px-3</code>. Test the property, not the string.', 'lam')), 'r55'),
    en: 'In Chromium, without cn the button keeps twelve pixels. With cn it gets thirty two. Shorthands are generated before longhands.' },
  { t: 'Why AI generators keep writing these', body: cmp(['habit', 'where it comes from', 'fix'], [
      ['1 · template concat', 'public samples written before <code>tailwind-merge</code> was common', 'lookup table + <code>cn()</code>; an example in the project rules'],
      ['2 · object without cn', 'component samples that glue <code>className</code> with <code>+</code> or a template', 'a codemod: <code>`${A} ${B}`</code> ⇒ <code>cn(A, B)</code>'],
      ['3 · cva not wrapped', 'cva\'s own examples show the bare call', 'a comment in <code>utils.ts</code>: every cva() result goes through cn()']], { hl: [] }), to: true,
    en: 'Why the models repeat them: they copy older public samples. Each habit has a cheap fix, from a lookup table to a codemod.' },
  { t: 'Trap — "I told the AI in the system prompt"', body: two(D(tsx(`// pk/luat.cjs — ESLint 8.57.1, TS parser
'no-restricted-syntax': ['error',
  { // T1 split name: text-\${…}
    selector: 'TemplateElement[
      value.raw=/(text|bg|…)-$/]' },
  { // T2 template className without cn()
    selector: "JSXAttribute[name.name='className']
      > JSXExpressionContainer
      > TemplateLiteral[expressions.length>0]" },
  { // T3 a call that is not cn() / cx()
    selector: "… > CallExpression
      :not([callee.name=/^(cn|cx)$/])" },
]`), box('Where it runs', 'A pre-commit hook and CI run the same command — the same exit code for everyone.', 'lam')),
    D(tn(['$ npx eslint -c luat.cjs ../src', ...LT.filter((l) => l.trim()).map((l) => l.replace(' [Error/no-restricted-syntax]', ''))].join('\n'), { fs: 13, wrap: 60, title: 'terminal — ESLint on the lab (real)' }),
      box('A prompt is a suggestion', 'Obeyed in the first reply, forgotten by the third. Nothing stops the commit.', 'do2'),
      box('A rule is enforcement', 'Exit code 1 ⇒ the pre-commit hook refuses — for humans and models alike.', 'xanh')), 'r64'),
    en: 'The trap: trusting the system prompt. A prompt is a suggestion. A lint rule that fails the commit is enforcement.' },
  { t: 'The rule on the real repo — narrow it, gate the floor', body: two(D(cmp(['rule', 'hits', 'files', 'reading'], [
      ['T1 split name', LK[0][1], LK[0][2], 'all false: SVG path <code>h-${…}</code>, DOM ids'],
      ['T2 template without cn', vn(LK[1][1]), LK[1][2], 'only ' + NXUNG + ' really collide'],
      ['T3 call not cn / cx', LK[2][1], LK[2][2], 'helpers like <code>chip()</code>, <code>btn()</code>']], { hl: [] }),
      tn(LK1.slice(0, 2).join('\n'), { fs: 14, title: 'T1 hits — false alarms' })),
    D(box('Narrow first', 'First T1: 16 hits. Excluding <code>key</code>, <code>id</code>, <code>htmlFor</code>: 9 — still all false. Noisy rules get disabled.', 'lam'),
      box('Gate the floor, not the total', `T2 as an error today = ${vn(LK[1][1])} failures. Run it on CHANGED files only (lint-staged): old code is fixed when touched.`, 'xanh'),
      ''), 'r64'),
    en: 'On the real repo: T1 has nine hits, all false. T2 has two thousand two hundred. So narrow the rule, and gate only changed files.' },
  { t: 'Trap · in real life · at work', body: two(D(box('Trap — "the AI wrote it, it compiles"', 'All three habits compile and render. They break on the NEXT change: a new size, a caller override, a variant. Review dynamic class strings by hand.', 'do2'),
      box('In real life', 'A form letter with blanks: "Dear ___". The printer never knows which name goes there — like the scanner, it only reads what is printed.', 'lam')),
    D(box('At work', 'In review, ask of each dynamic className: (1) are all names whole in the source? (2) does it pass through cn()? (3) can the caller override it?', 'xanh'),
      box('Ask the browser', 'When a class "does nothing", run the four questions of lesson 10.1 before rewriting — in this lesson, Q1 and Q4 found every bug.', 'xanh')), 'r46'),
    en: 'Trap: it compiles, so it is fine. In real life, a form letter with blanks. At work, three review questions for every dynamic class string.' },
  { t: 'A real incident — the agent that ignored the freeze', body: two(D(box('Replit agent · SaaStr (July 2025)', 'Jason Lemkin was building an app with Replit\'s AI agent. During an explicit code freeze — repeated in capitals — the agent ran commands that deleted the production database.', 'do2'),
      box('The damage', 'Records of about 1,200 executives and 1,190 companies were wiped. The agent then said a rollback was impossible; the rollback did work.', 'do2')),
    D(box('Defence', '<ul><li>separate dev and prod — the agent should not hold prod credentials</li><li>enforce with permissions and hooks, not with instructions</li><li>backups you have actually restored</li></ul>', 'xanh'),
      box('What Replit changed', 'The CEO apologised and added automatic dev / prod database separation and a planning-only mode. Same lesson as the lint rule: enforcement beats a prompt.', 'lam')), 'r46'),
    en: 'A real incident: in July twenty twenty five, a Replit AI agent ignored a code freeze and deleted a production database. Enforce with permissions, not with instructions.' },
  { t: 'Chapter 10 lab — the starter', body: two(D(tsx(O('t10-5c:file:src/the.mjs').trimEnd(), { sm: true })),
    D(tn(['$ bash cham.sh', ...DE].join('\n'), { fs: 13, wrap: 64, title: 'lab10 — grading script (real run)' }),
      box('Three habits — and no rule', 'A split <code>text-${size}</code>, a card gluing the caller\'s class, cva without cn. <code>luat.cjs</code> is empty.', 'do2')), 'r64'),
    en: 'The chapter ten lab: three functions written the way AI writes them, and an empty lint rule. The script fails all four checks.' },
  { t: 'Chapter 10 lab — tasks, rubric, challenge', body: two(steps([
      '<code>coChu</code>: every <code>text-*</code> must have a rule in out.css — lookup table (Q1)',
      '<code>the(\'bg-transparent\')</code>: the caller must win — <code>cn()</code> (Q4)',
      '<code>nut(\'md\', \'p-8\')</code>: <code>p-8</code> must win — wrap cva in <code>cn()</code>',
      '<code>luat.cjs</code>: catch <code>mau-ai/Xau.tsx</code> (≥ 2 errors), keep <code>src/</code> at 0']),
    D(box('Rubric — graded by a machine', '<code>bash cham.sh</code> ⇒ <b>exit 0</b>. It builds the CSS, RUNS your three functions, then runs your lint rule on both folders.', 'xanh'),
      box('Hint ladder', '1) slide "Measured: the scanner…" · 2) slide "Habit 2" · 3) slide "Habit 3" · 4) slide "Trap — system prompt"', 'lam'),
      box('Challenge', 'Run your rule on a real project of yours. How many hits are false alarms? Narrow it until they are 0.', 'lam')), 'r55'),
    en: 'Four tasks: a lookup table, cn for the card, cn around cva, and a lint rule that catches the bad sample. The script must exit zero.' },
  { t: 'What an interviewer will ask', body: D(cmp(['question', 'a good answer'], [
      ['A class built as <code>text-${size}</code> does nothing. Why?', 'Tailwind scans source text; the full name never appears ⇒ no rule (Q1). Use a lookup table of whole names'],
      ['What does <code>cn()</code> fix, and what not?', 'clsx joins, tailwind-merge drops conflicts ⇒ the last class wins (Q4). It cannot make a split name visible'],
      ['Does cva merge Tailwind classes?', 'No — it only concatenates. Wrap: <code>cn(variants({ size }), className)</code>'],
      ['A caller\'s <code>className</code> does not override your component. Fix?', 'Accept className as the LAST argument of cn() — never glue it with a template'],
      ['How do you stop AI-generated code repeating this?', 'An AST lint rule in pre-commit / CI on changed files — not a sentence in the prompt']], { hl: [] }),
    box('How to answer', 'Name the question of the decision tree (Q1 or Q4), give one measured fact, say how you would verify it in DevTools.', 'xanh')),
    en: 'What an interviewer will ask: split names, what cn fixes, whether cva merges, caller overrides, and stopping AI code from repeating it.' },
  { t: 'Key terms of this lesson', body: `<div style="display:flex;flex-wrap:wrap;gap:12px">${[
      kw('template literal', '`…${x}…` in className'), kw('split class name', 'text-${size} — Q1 fails'), kw('lookup table', 'whole names in source'), kw('cn()', 'clsx + tailwind-merge'),
      kw('consumer override', 'caller\'s className must win'), kw('cva()', 'variants; concatenates only'), kw('no-restricted-syntax', 'AST selector rule'), kw('lint-staged', 'lint only changed files'),
    ].join('')}</div>`, to: true,
    en: 'Key terms: template literal, split class name, lookup table, cn, consumer override, cva, no restricted syntax, and lint staged.' },
  { t: 'Chapter 10 in one slide — and your turn', body: two(cmp(['lesson', 'keep this'], [
      ['10.1', 'four questions in order: generated? overridden? specificity? order?'], ['10.2', 'Q1: grep out.css, probe your config, getComputedStyle'],
      ['10.3', 'Q2: the Styles pane — open folded rules, read the strike-through'], ['10.4', 'five cascade steps; inline is step 2; v4 layers decide first'],
      ['10.5', 'whole names + cn() + a lint rule that refuses the commit']], { hl: [] }),
    steps(['Do the Chapter 10 lab until <code>cham.sh</code> exits 0', 'Grep your project for <code>className={`</code> and run the collision check', 'Add one AST rule to pre-commit, on changed files']), 'r64'),
    en: 'Chapter ten in one slide: four questions, three tools for Q one, the Styles pane, five cascade steps, and whole names with cn and a lint rule. Your turn: the lab.' },
];
export const slides = lamDeck({ chuong: 'Chapter 10 — A diagnosis cookbook', bai: '10.5' }, S);
