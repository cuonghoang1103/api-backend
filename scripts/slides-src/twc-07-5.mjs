/**
 * twc-07-5 — Tailwind CSS · Chương 7 · Bài 7.5 "Đọc bảng kiểu ĐÃ DỰNG để trả lời 'vì sao cái kia thắng'" (bài web tw-7-5-doc-dau-ra) + LAB + PHỎNG VẤN Chương 7.
 * Soạn máy nhà 18/11/2026 (bu1). Số đo THẬT: scratchpad/twc/demo/t7-5.txt (kho f2839bbe6 — cấu hình thật, content thu hẹp vào một trang thử;
 * lab ~/.rtq-twc/lab/lab7 + lời giải lab7giai, chấm cham.sh) + anh.mjs (Chromium, spec/twc-7-5.json).
 */
/*DU_LIEU*/
const DU_LIEU = {
 "t7-5:dung": "$ npx tailwindcss -c k.config.ts -i src/app/globals.css -o kho.css 2>&1 | tail -1; wc -l < kho.css\nDone in 265ms.\n11072",
 "t7-5:file:k.config.ts": "import base from '/home/Cuong03dx/.rtq-twc/lab/kho/tailwind.config';\n// cau hinh THAT cua kho, chi thu hep content vao mot trang thu (dung ca kho mat > 5 phut)\nexport default { ...base, content: ['./thu.html'] };\n",
 "t7-5:file:thu.html": "<!doctype html><html><head><meta charset=\"utf-8\"><link rel=\"stylesheet\" href=\"kho.css\"><style>body{margin:8px 14px;background:#fff;color:#111;font-family:system-ui,sans-serif;font-size:22px}</style></head><body>\n<div class=\"rich-content\"><h2 id=\"h2\" class=\"text-3xl\">Tieu de trong bai hoc</h2></div>\n<p id=\"mo\" class=\"text-text-muted/60 p-4\">chu mo 60%</p>\n</body></html>\n",
 "t7-5:b1": "$ grep -c '\\.text-3xl' kho.css; grep -c 'text-text-muted\\\\/60' kho.css\n2\n0",
 "t7-5:b2": "$ grep -nE '^\\.(rich-content h2|text-3xl) \\{' kho.css\n733:.text-3xl {\n1892:.rich-content h2 {",
 "t7-5:b3": "$ node dh.cjs '.rich-content h2' '.text-3xl'\n.rich-content h2   = 0,1,1\n.text-3xl          = 0,1,0",
 "t7-5:file:dh.cjs": "// dh.cjs <selector>… — dem bo ba do dac hieu (id, lop/thuoc tinh/lop gia, the/phan tu gia)\nfor (const s of process.argv.slice(2)) {\n  const a = (s.match(/#[\\w-]+/g) || []).length;\n  const b = (s.match(/\\.[\\w-]+|\\[[^\\]]*\\]|:(?!:)[\\w-]+/g) || []).length;\n  const c = (s.match(/(^|[\\s>+~])[a-z][\\w-]*/gi) || []).length + (s.match(/::[\\w-]+/g) || []).length;\n  console.log(`${s.padEnd(18)} = ${a},${b},${c}`);\n}\n",
 "t7-5:sau": "$ awk '{t=$0; sub(/^ +/,\"\",t)} index(t,\".rich-content h2 {\")==1 || index(t,\".text-3xl {\")==1 {print NR\": \"t}' o-comp.css\n118: .rich-content h2 {\n126: .text-3xl {",
 "t7-5:lab": "$ bash cham.sh; echo \"exit $?\"\nSAI  .bg-red-500 KHONG duoc phat sinh (buoc 1)\nSAI  .note dong 126, .p-2 dong 113 — p-2 thua (buoc 2)\nSAI  .text-3xl 0,1,0 thua .bai h2 0,1,1 — dac hieu, khong phai vi tri (buoc 3)\nOK   khong co !important\nexit 1",
 "t7-5:file:mau.js": "const mau = 'red';\nconst LOP = { red: 'bg-red-500', amber: 'bg-amber-500' };\ndocument.getElementById('canh').className = 'p-4 rounded ' + LOP[mau];\n",
 "t7-5:file:index.html": "<!doctype html><html><head><meta charset=\"utf-8\"><link rel=\"stylesheet\" href=\"out.css\"></head><body>\n<div id=\"canh\">Canh bao</div>\n<p id=\"note\" class=\"note p-2\">.note + p-2 (muon p-2 THANG)</p>\n<div class=\"bai [&_h2]:text-3xl\"><h2 id=\"h2\">Tieu de bai (muon text-3xl THANG)</h2></div>\n<script src=\"mau.js\"></script>\n</body></html>\n",
 "t7-5:file:in.css": "@tailwind base;\n@tailwind components;\n@tailwind utilities;\n@layer components {\n  .note { padding: 2rem; }\n  .bai h2 { font-size: 1.5rem; }\n}\n",
 "t7-5:file:tailwind.config.js": "module.exports = { content: ['./index.html', './mau.js'], corePlugins: { preflight: false } };\n",
 "t7-5:file:cham.sh": "#!/bin/bash\n# cham.sh — tieu chi CHAM BANG MAY cho lab Chuong 7 (chay trong thu muc lab). Doc DAU RA, khong doc nguon.\nnpx tailwindcss -i in.css -o out.css >/dev/null 2>&1 || { echo \"SAI  dung CSS loi\"; exit 1; }\nd=0; dong() { awk -v s=\"$1 {\" '{t=$0; sub(/^ +/,\"\",t)} index(t,s)==1{print NR; exit}' out.css; }\n[ \"$(grep -c '\\.bg-red-500' out.css)\" -ge 1 ] && echo \"OK   .bg-red-500 co trong CSS (buoc 1)\" || { echo \"SAI  .bg-red-500 KHONG duoc phat sinh (buoc 1)\"; d=1; }\nn=$(dong .note); p=$(dong .p-2); [ -n \"$n\" ] && [ -n \"$p\" ] && [ \"$n\" -lt \"$p\" ] && echo \"OK   .note dong $n < .p-2 dong $p (buoc 2)\" || { echo \"SAI  .note dong $n, .p-2 dong $p — p-2 thua (buoc 2)\"; d=1; }\nb=$(dong '.bai h2'); v=$(grep -n 'text-3xl h2' out.css | head -1 | cut -d: -f1); [ -n \"$b\" ] && [ -n \"$v\" ] && [ \"$b\" -lt \"$v\" ] && echo \"OK   .bai h2 dong $b < [&_h2]:text-3xl dong $v (buoc 3)\" || { echo \"SAI  .text-3xl 0,1,0 thua .bai h2 0,1,1 — dac hieu, khong phai vi tri (buoc 3)\"; d=1; }\ngrep -q '!important\\|!' in.css && { echo \"SAI  co ! trong in.css — cam dung !important\"; d=1; } || echo \"OK   khong co !important\"\nexit $d\n",
 "t7-5:giai": "$ bash cham.sh > /dev/null; echo \"loi giai: exit $?\"\nloi giai: exit 0",
 "anh-twc-7-5:thu": {
  "url": "http://127.0.0.1:20175/./c75/thu.html",
  "vp": [
   560,
   220
  ],
  "rect": {
   "#h2": [
    14,
    31,
    532,
    31
   ],
   "#mo": [
    14,
    62,
    532,
    65
   ]
  },
  "console": [],
  "ketQua": {
   "s": "{\"h2\":\"24px\",\"mo\":\"rgb(17, 17, 17)\",\"cls\":\"text-text-muted/60 p-4\",\"n3\":1,\"nm\":0,\"tong\":1094}"
  }
 },
 "anh-twc-7-5:de": {
  "url": "http://127.0.0.1:20175/./lab7/index.html",
  "vp": [
   560,
   260
  ],
  "rect": {
   "#canh": [
    8,
    8,
    544,
    50
   ],
   "#note": [
    8,
    74,
    544,
    82
   ],
   "#h2": [
    8,
    176,
    544,
    36
   ]
  },
  "console": [],
  "ketQua": {
   "s": "{\"canh\":\"rgba(0, 0, 0, 0)\",\"note\":\"32px\",\"h2\":\"24px\"}"
  }
 },
 "anh-twc-7-5:giai": {
  "url": "http://127.0.0.1:20175/./lab7giai/index.html",
  "vp": [
   560,
   260
  ],
  "rect": {
   "#canh": [
    8,
    8,
    544,
    50
   ],
   "#note": [
    8,
    74,
    544,
    34
   ],
   "#h2": [
    8,
    133,
    544,
    36
   ]
  },
  "console": [],
  "ketQua": {
   "s": "{\"canh\":\"rgb(239, 68, 68)\",\"note\":\"8px\",\"h2\":\"30px\"}"
  }
 }
};
/*HET_DU_LIEU*/
import { lamDeck, css, tn, br, box, two, steps, kw, cmp, html } from './_twc-en.mjs';

export const deck = { key: 'twc-07-5', code: 'TWC 7.5', title: 'Reading a built stylesheet to answer "why did that win"', sub: 'Chapter 7 · Lesson 7.5' };
const O = (k) => { const v = DU_LIEU[`t7-5:${k}`]; if (v === undefined) throw new Error('thiếu ' + k); return v; };
const A = (k) => { const v = DU_LIEU[`anh-twc-7-5:${k}`]; if (!v) throw new Error('thiếu ảnh ' + k); return v; };
const D = (...a) => `<div>${a.join('')}</div>`;
const doan = (k, dau) => { const ls = O(k).split('\n'); const i = ls.findIndex((l) => l.startsWith('$ ') && l.includes(dau)); if (i < 0) throw new Error('không thấy ' + dau + ' trong ' + k); const r = []; for (let j = i + 1; j < ls.length && !ls[j].startsWith('$ '); j++) r.push(ls[j]); return r; };
const B = (ten, o) => br('twc-07-5', ten, { vp: 560, h: 220, ...o });
const V3 = 'terminal — home lab · Node 22.22.2 · Tailwind 3.4.19 (real)', KHO = 'frontend/ of cuongthai.com · real config · 18/11/2026';
const trim = (ls) => ls.filter((l) => !/^Done in/.test(l));

// ── số đo (chạy thật t7-5 · máy nhà 18/11/2026)
const DUNG = doan('dung', 'npx tailwindcss'), nDong = +DUNG.at(-1);
const B1 = doan('b1', 'grep -c'), B2 = doan('b2', 'grep -nE'), B3 = doan('b3', 'dh.cjs'), SAU = doan('sau', 'awk');
const LAB = trim(doan('lab', 'cham.sh')), GIAI = doan('giai', 'cham.sh');
const l3 = +B2[0].split(':')[0], lRich = +B2[1].split(':')[0];
const s3 = +SAU[1].split(':')[0], sRich = +SAU[0].split(':')[0];
const T = JSON.parse(A('thu').ketQua.s), DE = JSON.parse(A('de').ketQua.s), GI = JSON.parse(A('giai').ketQua.s);
if (B1[1] !== '0' || !B2[0].includes('.text-3xl') || !B2[1].includes('.rich-content h2') || !(l3 < lRich) || !(s3 > sRich)) throw new Error('kho đổi');
if (!B3[0].endsWith('0,1,1') || !B3[1].endsWith('0,1,0')) throw new Error('dh đổi');
if (!LAB.at(-1).includes('exit 1') || LAB.filter((l) => l.startsWith('SAI')).length !== 3 || !GIAI.at(-1).includes('exit 0')) throw new Error('lab đổi');
if (T.h2 !== '24px' || T.nm !== 0 || T.n3 !== 1 || DE.h2 !== '24px' || GI.h2 !== '30px' || DE.canh !== 'rgba(0, 0, 0, 0)' || GI.note !== '8px') throw new Error('Chromium đổi');

export const S = [
  { cover: true, nhan: 'Chapter 7 · Lesson 7.5', t: 'Reading the BUILT stylesheet<br>to answer "why did that win"', sub: 'Every number in this chapter came from one move: build the CSS and read line numbers. Here it becomes a four-step procedure for any project',
    en: 'Lesson seven point five. Every number in this chapter came from one move: build the CSS and read line numbers. Today it becomes a four-step procedure you can use on any project.' },
  { t: 'What you will take away from this lesson', to: true, giua: true, body: `<ul>
    <li>The <b>four steps</b>: exists? · competitors? · specificity · line numbers only on a tie</li>
    <li>Why step 3 must come before step 4 — measured on the real repo</li>
    <li>Three questions the built file answers and DevTools does not</li>
    <li>Where the built CSS lives — and the trap of grepping the source</li>
    <li><b>Chapter 7 lab</b> (graded by a script) and the questions an interviewer will ask</li></ul>`,
    en: 'Five takeaways: the four steps; why specificity comes before line numbers; three questions only the built file answers; where the built CSS lives; and the chapter seven lab with interview questions.' },
  { t: 'The four steps', body: two(steps([
      '<b>Is the rule there at all?</b> <code>grep -c \'\\.cls\' out.css</code> — zero ⇒ never generated; no cascade reasoning yet',
      '<b>What competes?</b> <code>grep -n \'font-size\' out.css</code> — every rule setting the property, with its line',
      '<b>Specificity first</b> — count IDs, classes/pseudo-classes, elements. Higher wins outright',
      '<b>Only on a tie</b>, compare line numbers — later wins']),
    D(box('Zero in step 1 means one of three', 'A dynamic class built from strings (0.1) · a missing content glob (0.3) · the alpha-value trap (6.2).', 'do2'),
      box('This is the cascade\'s own order', 'Origin and layer come first (7.1); inside one origin and layer: specificity, then order. Steps 3 and 4 copy that order.', 'xanh')), 'r55'),
    en: 'The four steps. One: is the rule there at all? Two: list every rule that sets the property, with line numbers. Three: compare specificity. Four: only on a tie, compare line numbers.' },
  { t: 'Step 1 — "exists?" — measured on the real config', body: two(D(
      tn(['$ npx tailwindcss -c k.config.ts -i src/app/globals.css -o kho.css; wc -l < kho.css', ...DUNG, "$ grep -c '\\.text-3xl' kho.css; grep -c 'text-text-muted\\\\/60' kho.css", ...B1].join('\n'), { fs: 14, wrap: 64, title: KHO }),
      html(`<p id="mo" class="text-text-muted/60 p-4">chu mo 60%</p>`, { sm: true })),
    D(B('thu', { url: 'c75/thu.html · Chromium', w: 520 }),
      box('Same element, no rule', `Chromium: <code>#mo</code> has the class, colour is inherited <code>${T.mo}</code>. Rules matching "text-text-muted" in <code>document.styleSheets</code>: <b>${T.nm}</b> of ${T.tong}.`, 'do2'),
      box('DevTools cannot tell you this', 'An absent rule and a rule that lost look the same in the Elements panel. Only grep on the output separates them.', 'xanh')), 'r55'),
    en: 'Step one on the real config. The built file has the text-3xl rule, but zero rules for text muted slash sixty. In Chromium the element carries the class and simply inherits its colour. An absent rule looks exactly like a rule that lost.' },
  { t: 'Steps 2 and 3 — the worked example, real lines', body: two(D(
      tn(["$ grep -nE '^\\.(rich-content h2|text-3xl) \\{' kho.css", ...B2, "$ node dh.cjs '.rich-content h2' '.text-3xl'", ...B3].join('\n'), { fs: 15, wrap: 60, title: KHO })),
    D(box('Specificity decides', '<code>.rich-content h2</code> = 1 class + 1 element = <b>0,1,1</b>. <code>.text-3xl</code> = <b>0,1,0</b>. The heading stays <b>24px</b>. Stop here.', 'xanh'),
      box('Line numbers belong to ONE build', `In August <code>.rich-content h2</code> was at 1893 and <code>.text-3xl</code> at 2412. In this build: <code>.text-3xl</code> at <b>${l3}</b>, <code>.rich-content h2</code> at <b>${lRich}</b>. Same verdict.`, 'lam'),
      box('A second competitor step 2 finds', '<code>input.text-3xl, textarea.text-3xl, …</code> at line 5841 — 0,1,1 again, hand-written in globals.css.', 'lam')), 'r55'),
    en: `Steps two and three on the real build. The text-3xl rule is at line ${l3}, the rich-content rule at ${lRich}. Specificity: zero one one beats zero one zero, so the heading stays twenty-four pixels.` },
  { t: 'Why step 3 must come before step 4', body: two(D(
      tn(['$ # same two rules, rich-content inside @layer components (lesson 7.3 build)', ...SAU].join('\n'), { fs: 15, wrap: 60, title: V3 }),
      cmp(['reasoning by…', 'predicts', 'Chromium'], [['line numbers only', '<code>.text-3xl</code> wins (later)', '—'], ['specificity first', '<code>.rich-content h2</code> wins', '<b>24px</b> ✓']], { hl: [1] })),
    D(box('Emitted later — and still loses', `<code>.text-3xl</code> sits at line <b>${s3}</b>, after <code>.rich-content h2</code> at <b>${sRich}</b>. Anyone reading order alone predicts the opposite.`, 'do2'),
      box('Most confused cascade debugging', 'is steps 3 and 4 taken in the wrong order. In lesson 7.2, the higher-specificity rules win wherever they are.', 'xanh')), 'r55'),
    en: `Why step three comes first. In the lesson seven point three build, text-3xl is emitted later, at line ${s3}, and still loses. Reading line numbers first predicts the wrong winner.` },
  { t: 'The fix follows the diagnosis', body: two(cmp(['move', 'changes the result?'], [
      ['move directives / reorder the file', 'no — not a position loss'], ['wrap rules in @layer (Tailwind 3)', 'no — specificity unchanged'],
      ['class on the element + a more specific selector', '<b>yes</b>'], ['scope the utility: <code>[&amp;_h2]:text-3xl</code> (2.5)', '<b>yes</b> — 0,1,1 tie, emitted later'], ['accept <code>.rich-content</code> owns its headings', '<b>yes</b> — usually right for editor output']], { hl: [3, 4, 5] }),
    D(box('Diagnosis first, then the move', 'A specificity loss is not fixed by anything that only changes position. Name the step that decided.', 'xanh'),
      box('Not on the list: !important', 'It wins today and starts the escalation ladder of lesson 3.5.', 'do2')), 'r55'),
    en: 'The fix follows the diagnosis. Because it is a specificity loss, moving directives, wrapping in layers or reordering change nothing. What works: a more specific selector, scoping the utility with an arbitrary variant, or accepting that rich-content owns its headings.' },
  { t: 'Where the built file beats DevTools', body: two(cmp(['question', 'DevTools', 'built file'], [
      ['was this class ever generated?', 'absent looks like lost', '<b>grep -c</b> ⇒ 0 or 1'],
      ['how far apart are the rules?', 'order, not distance', '565 vs 561 ⇒ fragile'],
      ['the shape of the whole file?', 'one element at a time', 'four bands in 30 s of scrolling']], { hl: [0] }),
    D(box('DevTools is still better for most work', 'Winner on top, losers struck through. Since Chrome 115, hovering a selector in the Styles pane shows its specificity tuple — step 3 for free.', 'xanh'),
      box('Use both', 'DevTools for who won on one element; the built file for the three questions.', 'lam')), 'r55'),
    en: 'Where the built file beats DevTools: was this class ever generated, how far apart are the rules, and what does the whole file look like. DevTools is still better for most work, and since Chrome 115 it shows specificity on hover.' },
  { t: 'Where the built CSS lives — and the trap', body: two(cmp(['source', 'where', 'when']
    , [['Next.js', '<code>.next/static/css/*.css</code> after <code>next build</code>', 'dev injects CSS — build first to grep'],
      ['the CLI', '<code>npx tailwindcss -i globals.css -o /tmp/out.css</code>', 'fastest; every number in this chapter'],
      ['the browser', 'Network tab CSS response · <code>document.styleSheets</code>', 'deployed file may differ from local build']], { hl: [1] }),
    D(box('Trap — grepping the source', 'Searching globals.css misses everything Tailwind generates: Preflight\'s 555 lines and every utility. "What beats my class" is answered only against the artefact that ships.', 'do2'),
      box('Same principle as lesson 6.2', 'Check the output, not the input. The CI guard read the built CSS for the same reason.', 'xanh')), 'r55'),
    en: 'Where the built CSS lives: the Next.js build folder, the Tailwind CLI, or the browser. The trap is grepping the source: it misses Preflight and every utility. Check the output, not the input.' },
  { t: 'In real life — and a real incident', body: two(D(box('Every day', 'A wrong bill: you do not reread your shopping list — you read the receipt the shop printed. The source is what you meant; the artefact is what happened.', 'lam'),
      box('At work', 'In a bug ticket, paste the step-1 count, the competing lines and the two specificity tuples. Reviewers can verify it in a minute, no screenshots.', 'xanh')),
    D(box('Real incident: xz Utils backdoor, March 2024 (CVE-2024-3094)', 'The malicious build step lived <b>only in the release tarball</b>, not in the git repository. Reading the source looked clean. Andres Freund found it from a 500 ms SSH slowdown.', 'do2'),
      box('The same lesson, higher stakes', 'What ships can differ from what you read. Inspect the artefact.', 'do2'),
      box('Defence you can do', 'Reproducible builds; diff release artefacts against the repo; in CSS, grep the deployed stylesheet when prod looks different from local.', 'xanh')), 'r46'),
    en: 'In real life: read the receipt, not your shopping list. The real incident: the xz Utils backdoor, March twenty twenty-four. The malicious step was only in the release tarball, not the repository. Inspect what ships.' },
  { t: 'Chapter 7 lab — the starter (three problems)', body: two(D(html(`<!-- lab7/index.html -->
<div id="canh">Canh bao</div>   <!-- class from mau.js -->
<p class="note p-2">…</p>
<div class="bai"><h2 class="text-3xl">…</h2></div>`, { sm: true }),
      css(`/* in.css */
@tailwind base; @tailwind components; @tailwind utilities;
.note { padding: 2rem; }
.bai h2 { font-size: 1.5rem; }`, { sm: true }),
      tn(['$ bash cham.sh; echo "exit $?"', ...LAB].join('\n'), { fs: 13, wrap: 64, title: V3 })),
    D(B('de', { url: 'lab7/index.html · Chromium', w: 520, h: 260 }),
      box('What Chromium shows', `Alert background <code>${DE.canh}</code> (class built from strings), note padding <b>${DE.note}</b> not 8px, heading <b>${DE.h2}</b> not 30px.`, 'do2')), 'r55'),
    en: 'The chapter seven lab. Three problems: the alert colour is built from strings, so the rule never exists; the note rule wins by position; and the heading loses by specificity. The grading script fails three checks.' },
  { t: 'Chapter 7 lab — tasks, rubric, challenge', body: two(steps([
      'Make <code>bg-red-500</code> exist — complete class names in a map (0.1)',
      'Let <code>p-2</code> beat <code>.note</code> — the step-4 fix: move the rule into a band (7.1, 7.3)',
      'Let <code>text-3xl</code> beat <code>.bai h2</code> — a step-3 fix; position moves will not work (7.2, 7.5)',
      'No <code>!important</code> anywhere']),
    D(box('Rubric — graded by a machine', `<code>bash cham.sh</code> ⇒ <b>exit 0</b>. It reads <code>out.css</code>, not your source. Chromium after: red background, note 8px, heading 30px.`, 'xanh'),
      box('Hint ladder', '1) run the four steps on each problem — write which step decided · 2) lesson 7.3 slide "the three bands" · 3) DevTools specificity tooltip on the heading.', 'lam'),
      box('Challenge', 'Redo it in Tailwind 4: layers are real, so which of the three fixes changes?', 'lam')), 'r55'),
    en: 'Three tasks, graded by the script, which reads the built CSS. Make the alert class exist, let p-2 beat note by fixing position, let text-3xl beat the heading rule by fixing specificity, with no important. Challenge: redo it in Tailwind four.' },
  { t: 'What an interviewer will ask', body: D(cmp(['question', 'a good answer'], [
      ['What does @layer do in Tailwind 3?', 'A build-time directive: rules move into a band, the at-rule is removed — no cascade layer left'],
      ['Unlayered CSS beats a utility. Why?', 'v3: later in the file (tie on 0,1,0). v4: real layers — unlayered beats every layer'],
      ['When does position actually matter?', 'Only on a specificity tie — the 0,1,0 single classes, not descendant selectors'],
      ['Why does Preflight exist, and when turn it off?', 'Flat, documented start; off only when adding Tailwind to an existing app'],
      ['A class does nothing. How do you debug?', 'Exists? competitors? specificity? line numbers — against the built CSS']], { hl: [] }),
    box('How to answer', 'Name the mechanism, give one measured number, say how you would verify it. "I would grep the built CSS" beats "I think it works".', 'xanh')),
    en: 'What an interviewer will ask: what at-layer does in Tailwind three, why unlayered CSS beats a utility, when position matters, why Preflight exists, and how you debug a class that does nothing. Answer with the mechanism, a number, and how you verify it.' },
  { t: 'Key terms of this lesson', body: `<div style="display:flex;flex-wrap:wrap;gap:12px">${[
      kw('built stylesheet', 'the artefact that ships'), kw('never generated', 'step 1 returns 0'), kw('competitors', 'every rule on the property'), kw('specificity tuple', 'IDs, classes, elements'),
      kw('source order', 'only on a tie'), kw('rule distance', 'how fragile the order is'), kw('document.styleSheets', 'the CSS the browser has'), kw('stale artefact', 'deployed ≠ local'),
    ].join('')}</div>`, to: true,
    en: 'Key terms: built stylesheet, never generated, competitors, specificity tuple, source order, rule distance, document style sheets, and the stale artefact.' },
  { t: 'Chapter 7 in one slide — and your turn', body: two(cmp(['lesson', 'keep this'], [
      ['7.1', 'Tailwind 3 strips @layer — the output is flat CSS'], ['7.2', 'only 0,1,0 ties depend on position'],
      ['7.3', 'base → components → utilities; unsure ⇒ components'], ['7.4', 'Preflight = the first 555 lines'], ['7.5', 'exists → competitors → specificity → lines']], { hl: [] }),
    steps(['Do the Chapter 7 lab until <code>cham.sh</code> exits 0', 'Pick one "class does nothing" bug and write the four steps', 'Build your CSS and scroll it once, top to bottom']), 'r64'),
    en: 'Chapter seven in one slide. Tailwind three strips at-layer; only ties depend on position; three bands; Preflight is the first five hundred fifty-five lines; and the four steps. Your turn: do the lab until the script exits zero.' },
];
export const slides = lamDeck({ chuong: 'Chapter 7 — @layer, and the mechanism it actually is', bai: '7.5' }, S);
