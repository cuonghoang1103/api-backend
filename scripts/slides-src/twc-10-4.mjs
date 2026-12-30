/**
 * twc-10-4 — Tailwind CSS · Chương 10 · Bài 10.4 "Q3 và Q4: độ đặc hiệu, rồi thứ tự nguồn" (bài web tw-10-4-q34). Soạn máy nhà 18/11/2026 (bu1).
 * Số đo THẬT: scratchpad/twc/demo/t10-4.txt — c10/out34.css dựng bằng config THẬT (Tailwind 3.4.19), c104v4 (Tailwind 4.3.5), cay34.mjs (CDP, đi đủ 5 bước cascade),
 * dh.mjs (postcss-selector-parser, độ đặc hiệu Selectors 4) trên globals.css của kho 16097cebd, cn.mjs (tailwind-merge 2.6.1 như package-lock), DevTools THẬT Chromium 149.
 */
/*DU_LIEU*/
const DU_LIEU = {
 "t10-4:them": "$ tail -8 g34.css\n\n/* ===== trang thu bai 10.4 (bu1) — them vao CUOI globals, nhu mot nguoi viet them ===== */\n@layer components { .rich-content .body p { color: rgb(37, 99, 235); } }\n.the-cu { margin-top: 2px; }\n@layer components { .the-boc { margin-top: 2px; } }\n.card > .card__body { padding: 2px; }\n#c3 { margin-top: 2px; }\n:where(.rich-content-w) h2 { margin-top: 1.3em; }",
 "t10-4:sinh": "$ npx tailwindcss -c k.config.ts -i g34.css -o out34.css 2>&1 | tail -1\nDone in 324ms.\n$ grep -nE '^\\.(mt-8|mt-32|mt-4|the-cu|the-boc|text-red-500) |^\\.rich-content \\.body p|^:where' out34.css | tr -d '{'\n746:.rich-content .body p \n750:.the-boc \n794:.mt-32 \n798:.mt-4 \n802:.mt-8 \n884:.text-red-500 \n11241:.the-cu \n11253::where(.rich-content-w) h2 ",
 "t10-4:cay3": "$ node ~/vbg-dp/scratchpad/twc/cay34.mjs c10/t-q34.html 20221 a:margin-top:mt-32 b:margin-top:mt-4 c3:margin-top:mt-4 c2:margin-top:!mt-4 d:color:text-red-500 e:margin-top:mt-4 e2:margin-top:mt-4 f:padding:p-4 g:margin-top:mt-4\n#a margin-top   (lop ban viet: mt-32)\n  ke thang: .mt-8 [ngoai layer] -> 2rem\n  lop ban : .mt-32 [ngoai layer]  0,1,0\n  phan xu o buoc 5 (thu tu nguon): cung 0,1,0 -> .mt-8 dung SAU\n  computed: margin-top = 32px\n#b margin-top   (lop ban viet: mt-4)\n  ke thang: .rich-content h2 [ngoai layer] -> 1.3em\n  lop ban : .mt-4 [ngoai layer]  0,1,0\n  phan xu o buoc 4 (do dac hieu): 0,1,1 vs 0,1,0\n  computed: margin-top = 31.2px\n#c3 margin-top   (lop ban viet: mt-4)\n  ke thang: style=\"…\" -> 4px\n  lop ban : .mt-4 [ngoai layer]  0,1,0\n  phan xu o buoc 2 (style=\"…\" gan tren the): style gan tren the dung TREN moi selector\n  computed: margin-top = 4px\n#c2 margin-top   (lop ban viet: !mt-4)\n  ke thang: .\\!mt-4 !important [ngoai layer] -> 1rem   (CHINH lop ban)\n  computed: margin-top = 16px\n#d color   (lop ban viet: text-red-500)\n  ke thang: .rich-content .body p [ngoai layer] -> rgb(37, 99, 235)\n  lop ban : .text-red-500 [ngoai layer]  0,1,0\n  phan xu o buoc 4 (do dac hieu): 0,2,1 vs 0,1,0\n  computed: color = rgb(37, 99, 235)\n#e margin-top   (lop ban viet: mt-4)\n  ke thang: .the-cu [ngoai layer] -> 2px\n  lop ban : .mt-4 [ngoai layer]  0,1,0\n  phan xu o buoc 5 (thu tu nguon): cung 0,1,0 -> .the-cu dung SAU\n  computed: margin-top = 2px\n#e2 margin-top   (lop ban viet: mt-4)\n  ke thang: .mt-4 [ngoai layer] -> 1rem   (CHINH lop ban)\n  computed: margin-top = 16px\n#f padding   (lop ban viet: p-4)\n  ke thang: .card > .card__body [ngoai layer] -> 2px\n  lop ban : .p-4 [ngoai layer]  0,1,0\n  phan xu o buoc 4 (do dac hieu): 0,2,0 vs 0,1,0\n  computed: padding = 2px\n#g margin-top   (lop ban viet: mt-4)\n  ke thang: .mt-4 [ngoai layer] -> 1rem   (CHINH lop ban)\n  computed: margin-top = 16px",
 "t10-4:cay4": "$ npx @tailwindcss/cli -i in4.css -o out4.css 2>&1 | tail -1\nDone in 51ms\n$ grep -n '^@layer' out4.css | head -1\n2:@layer theme, base, components, utilities;\n$ node ~/vbg-dp/scratchpad/twc/cay34.mjs c104v4/t4.html 20222 a:margin-top:mt-32 b:margin-top:mt-4 d:color:text-red-500 e:margin-top:mt-4 e2:margin-top:mt-4\n#a margin-top   (lop ban viet: mt-32)\n  ke thang: .mt-32 [@layer utilities] -> calc(var(--spacing) * 32)   (CHINH lop ban)\n  computed: margin-top = 128px\n#b margin-top   (lop ban viet: mt-4)\n  ke thang: .rich-content h2 [ngoai layer] -> 1.3em\n  lop ban : .mt-4 [@layer utilities]  0,1,0\n  phan xu o buoc 3 (@layer): layer: ngoai layer xep tren utilities -> khong can xet do dac hieu\n  computed: margin-top = 20.8px\n#d color   (lop ban viet: text-red-500)\n  ke thang: .text-red-500 [@layer utilities] -> var(--color-red-500)   (CHINH lop ban)\n  computed: color = oklch(0.637 0.237 25.331)\n#e margin-top   (lop ban viet: mt-4)\n  ke thang: .the-cu [ngoai layer] -> 2px\n  lop ban : .mt-4 [@layer utilities]  0,1,0\n  phan xu o buoc 3 (@layer): layer: ngoai layer xep tren utilities -> khong can xet do dac hieu\n  computed: margin-top = 2px\n#e2 margin-top   (lop ban viet: mt-4)\n  ke thang: .mt-4 [@layer utilities] -> calc(var(--spacing) * 4)   (CHINH lop ban)\n  computed: margin-top = 16px",
 "t10-4:dh": "$ node dh.mjs globals.css --json dh.json\nquy tac co .rich-content: 198 (247 selector)\nnam trong @layer: {\"-\":198}\ndo dac hieu THAT (cao nhat moi quy tac):\n  0,1,0   :    2   vd .rich-content\n  0,1,1   :   27   vd .rich-content h1\n  0,1,2   :    6   vd .prose pre code, .rich-content pre code\n  0,2,0   :   34   vd .rich-content .eyebrow\n  0,2,1   :   37   vd .rich-content a:hover\n  0,2,2   :    4   vd .rich-content details[open] > summary\n  0,3,0   :   47   vd .rich-content .sim-video .sim-tag\n  0,3,1   :    9   vd .rich-content pre .hljs-title, .rich-content pre .hljs-title\n  0,3,2   :    1   vd .rich-content .giang ol.hai-cot li\n  0,4,0   :   29   vd .rich-content .sim-video .sim-open:hover\n  0,4,1   :    1   vd .rich-content .lz-flow .lz-step .lz-sb b, .rich-content .lz-\n  0,5,2   :    1   vd .rich-content .pitfall.co-tieu-de > strong:first-child, .ric\nregex bai web: {\"0,1,1\":6,\"khac\":180,\"0,2,1\":12}\n<= 0,1,0 (utility con hoa/thang duoc): 2 / 198 = 1.0%",
 "t10-4:cn": "$ node cn.mjs\ntwMerge goc  ('mt-8', 'mt-32') -> 'mt-32'\ntwMerge goc  ('mt-32', 'mt-8') -> 'mt-8'\ntwMerge goc  ('shadow-neon', 'shadow-lg') -> 'shadow-neon shadow-lg'\ncn cua kho   ('shadow-neon', 'shadow-lg') -> 'shadow-lg'",
 "t10-4:dem": "$ grep -c '!important' src/app/globals.css\n46\n$ grep -rhoE 'className=\"[^\"]*\"' src --include='*.tsx' | grep -oE '(^|[\" ])![a-z][^ \"]*' | wc -l\n325"
};
/*HET_DU_LIEU*/
import { lamDeck, tn, css, html, br, box, two, steps, kw, c, cmp, meter } from './_twc-en.mjs';

export const deck = { key: 'twc-10-4', code: 'TWC 10.4', title: 'Q3 and Q4: specificity, then source order', sub: 'Chapter 10 · Lesson 10.4' };
const O = (k) => { const v = DU_LIEU[k.includes(':') ? k : `t10-4:${k}`]; if (v === undefined) throw new Error('thiếu ' + k); return v; };
const D = (...a) => `<div>${a.join('')}</div>`;
const doan = (k, dau) => { const ls = O(k).split('\n'); const i = ls.findIndex((l) => l.startsWith('$ ') && l.includes(dau)); if (i < 0) throw new Error('không thấy ' + dau + ' trong ' + k); const r = []; for (let j = i + 1; j < ls.length && !ls[j].startsWith('$ '); j++) r.push(ls[j]); return r; };
const DT = (ten, h, nhan, w = 540) => br('twc-10-4', ten, { url: `DevTools · ${nhan}`, vp: 648, h, w, markIn: true });
const LAB3 = 'terminal — home lab · Tailwind 3.4.19 · real config of the repo';

// ── số đo (chạy thật · máy nhà 18/11/2026)
const CAY3 = doan('cay3', 'cay34.mjs'), CAY4 = doan('cay4', 'cay34.mjs');
const khoi = (ls, id) => { const i = ls.findIndex((l) => l.startsWith('#' + id + ' ')); if (i < 0) throw new Error('thiếu #' + id); const r = [ls[i]]; for (let j = i + 1; j < ls.length && ls[j].startsWith('  '); j++) r.push(ls[j]); return r; };
const SINH = doan('sinh', 'grep -nE').map((l) => l.trim());
const DH = doan('dh', 'dh.mjs');
const PB = DH.filter((l) => /^\s+\d,\d,\d\s+:/.test(l)).map((l) => { const m = l.match(/(\d,\d,\d)\s+:\s+(\d+)/); return [m[1], +m[2]]; });
const N_RULE = +DH[0].match(/: (\d+)/)[1], N_SEL = +DH[0].match(/\((\d+) selector/)[1];
const CN = doan('cn', 'cn.mjs');
const DEM = O('dem').split('\n').filter((l) => /^\s*\d+\s*$/.test(l)).map((l) => +l.trim());
const v = (ls, id) => khoi(ls, id).find((l) => l.includes('computed')).split('= ')[1];
if (v(CAY3, 'a') !== '32px' || v(CAY4, 'a') !== '128px' || v(CAY3, 'd') !== 'rgb(37, 99, 235)' || !v(CAY4, 'd').startsWith('oklch') || v(CAY3, 'c3') !== '4px' || v(CAY3, 'c2') !== '16px' || v(CAY3, 'g') !== '16px'
  || N_RULE !== 198 || PB[0][0] !== '0,1,0' || PB[0][1] !== 2 || CN[0] !== "twMerge goc  ('mt-8', 'mt-32') -> 'mt-32'" || DEM.length !== 2) throw new Error('số 10.4 đổi');
const TREN = PB.slice(1).reduce((s, [, n]) => s + n, 0);

export const S = [
  { cover: true, nhan: 'Chapter 10 · Lesson 10.4', t: 'Q3 and Q4:<br>specificity, then source order', sub: 'Two of the five steps of the cascade — measured in Chromium, in Tailwind 3 and Tailwind 4',
    en: 'Lesson ten point four: Q3 and Q4, specificity, then source order.' },
  { t: 'What you will take away from this lesson', to: true, giua: true, body: `<ul>
    <li>Q3 and Q4 are steps 4 and 5 of a <b>five-step</b> cascade — know the three above them</li>
    <li>How to read specificity: count, compare left to right, or hover in DevTools</li>
    <li>Five fixes ordered by cost — four classics, plus lowering the rival with <code>:where()</code></li>
    <li>Three real situations, run in Chromium: <code>mt-8 mt-32</code>, <code>.rich-content h2</code>, an inline style</li>
    <li>The <code>@layer</code> trap: Tailwind 3 and Tailwind 4 give OPPOSITE answers</li></ul>`,
    en: 'Five takeaways: the five steps, reading specificity, five fixes, three real situations, and the layer trap that flips between versions.' },
  { t: 'The cascade has five steps — Q3 and Q4 are the last two', body: D(cmp(['step', 'compares', 'example winner (measured)'], [
      ['1 · importance', 'normal vs <code>!important</code>', '<code>!mt-4</code> beats any normal rule'],
      ['2 · element-attached', '<code>style="…"</code> vs any selector', 'inline 4px beats <code>#c3</code> (1,0,0)'],
      ['3 · cascade layer', 'unlayered &gt; later layer &gt; earlier layer', 'Tailwind 4: utilities beat components'],
      ['4 · specificity <b>(Q3)</b>', 'id · class · element', '0,1,1 beats 0,1,0'],
      ['5 · source order <b>(Q4)</b>', 'later beats earlier', '<code>.mt-8</code> line 802 beats 794']], { hl: [3, 4] }),
    two(box('Stop at the first difference', 'The browser walks down the steps and stops at the FIRST one where the two declarations differ. Specificity is never consulted if a layer already decided.', 'lam'),
      box('Why this order matters', 'Q3 and Q4 are only steps 4 and 5. Steps 1–3 explain two of the three situations below — and the <code>@layer</code> trap.', 'do2'), '')),
    en: 'The cascade has five steps. Importance, style attribute, layer, specificity, then order. The browser stops at the first step that differs.' },
  { t: 'Reading specificity — count, or hover', body: two(D(DT('dt-dh', 540, 'Styles · hover the selector', 520)),
    D(box('Count three columns', '<b>a</b> ids · <b>b</b> classes, attributes, pseudo-classes · <b>c</b> elements, pseudo-elements. <code>.rich-content h2</code> = 0,1,1.', 'lam'),
      box('Compare left to right, no carry', 'One class (0,1,0) beats ten elements (0,0,10). It is not a decimal number.', 'xanh'),
      box('Special pseudo-classes', '<code>:where()</code> counts <b>0</b>. <code>:is()</code>, <code>:not()</code>, <code>:has()</code> count their strongest argument.', 'lam'),
      box('Where to read it', 'There is no "Specificity column" in Chromium 149: hover a selector and a tooltip says <code>Specificity: (0,1,1)</code>.', 'do2')), ''),
    en: 'Count ids, classes and elements. Compare left to right with no carry. In DevTools, hover the selector to see the specificity tooltip.' },
  { t: 'Five fixes, ordered by cost', body: cmp(['fix', 'decides at', 'cost', 'use when'], [
      ['1 · reorder / merge with <code>cn()</code>', 'step 5', 'nearly zero', 'same specificity: two utilities, or a plain rule after the directives'],
      ['2 · wrap in <code>@layer components</code>', 'step 5 (v3) · step 3 (v4)', 'one line', 'a default that utilities should be able to override'],
      ['3 · change structure / accept it', 'step 4', 'a longer selector or HTML change', 'the rival is MORE specific and owns that area'],
      ['<b>+ lower the rival with <code>:where()</code></b>', 'step 4', 'one wrapper, no new class', 'you own the rival rule (work.css did)'],
      ['4 · <code>!important</code> / <code>!mt-4</code>', 'step 1', 'every FUTURE utility on that property needs <code>!</code> too', 'ONLY a rival you cannot edit (library inline style)']], { hl: [3] }), to: true,
    en: 'Five fixes by cost: reorder, wrap in a layer, change structure, lower the rival with where, and important as the last resort.' },
  { t: 'Situation A — mt-8 mt-32, settled by cn()', body: two(D(tn(['$ node cay34.mjs … a:margin-top:mt-32', ...khoi(CAY3, 'a'), '', '$ node cn.mjs', ...CN].join('\n'), { fs: 16, wrap: 70, title: LAB3 })),
    D(box('Tie at 0,1,0 ⇒ step 5', '<code>.mt-8</code> is generated at line 802, after <code>.mt-32</code> (794) ⇒ 32px, whatever order you wrote.', 'lam'),
      box('Fix 1 — cn()', 'tailwind-merge keeps the LAST of a conflicting group: <code>cn("mt-8", "mt-32")</code> ⇒ <code>"mt-32"</code> ⇒ 128px.', 'xanh'),
      box('Real bug in this repo (14/11/2026)', 'tailwind-merge did not know custom shadows: <code>shadow-neon shadow-lg</code> kept BOTH, neon always won. Fixed by <code>extendTailwindMerge</code> in <code>src/lib/utils.ts</code>.', 'do2')), 'r55'),
    en: 'Situation A: a tie, settled by order. cn keeps the last class. This repository had a real bug: tailwind merge did not know the custom shadows.' },
  { t: 'Situation B — .rich-content h2 is more specific', body: two(D(tn(['$ node cay34.mjs … b:margin-top:mt-4 g:margin-top:mt-4', ...khoi(CAY3, 'b'), ...khoi(CAY3, 'g')].join('\n'), { fs: 16, wrap: 70, title: LAB3 }),
      css(':where(.rich-content-w) h2 { margin-top: 1.3em; }   /* 0,0,1 */', { sm: true })),
    D(box('Step 4 decides', '0,1,1 beats 0,1,0 — order is irrelevant. <code>mt-4</code> loses wherever it is generated.', 'lam'),
      box('Fix 3 — accept the area\'s own rules', 'Inside <code>.rich-content</code>, headings have their own spacing. Change the h2 rule itself, not each page.', 'xanh'),
      box('Or lower the rival', 'Same rule wrapped in <code>:where()</code> drops to 0,0,1 ⇒ <code>mt-4</code> wins, 16px. The repo already did this in <code>work.css</code> for <code>.w-input</code> (lesson 10.1).', 'xanh')), 'r55'),
    en: 'Situation B: the rival is more specific, so order does not matter. Accept the area rules, or lower the rival with where. Then mt-4 wins.' },
  { t: 'Situation C — an inline style is not "0,0,0"', body: two(D(DT('dt-inline', 320, 'Styles · div#c3'), tn(khoi(CAY3, 'c2').join('\n'), { fs: 16, wrap: 70, title: LAB3 })),
    D(box('element.style wins at step 2', 'It beats <code>.mt-4</code> AND <code>#c3</code> (1,0,0) — both folded below it. It is not a specificity at all.', 'lam'),
      box('Common belief: inline is "0,0,0"', 'With 0,0,0 an id would win; measured: the inline 4px wins.', 'do2'),
      box('Fix 4 — the one legitimate !', '<code>!mt-4</code> jumps to step 1 ⇒ 16px. Use it only when a library writes the inline style and you cannot change it.', 'xanh')), ''),
    en: 'Situation C: an inline style wins at step two, above every selector, even an id. Only important beats it. That is the one legitimate use.' },
  { t: 'Re-measuring "620 .rich-content rules"', body: two(D(meter(PB.map(([k, n]) => [k, n, k === '0,1,0' ? '#16a34a' : '#dc2626']), { w: 560, nhan: 110, don: 'rules', fs: 15, rh: 34 })),
    D(box('Real count today', `globals.css has <b>${N_RULE}</b> rules (${N_SEL} selectors) with <code>.rich-content</code>, all outside any layer. "620" was Chapter 7's count of <em>all</em> unlayered selectors.`, 'do2'),
      box('Who can a utility tie with?', `Only <b>${PB[0][1]}</b> rules are 0,1,0 — and both style the <code>.rich-content</code> wrapper itself. On a CHILD element, a utility loses to all ${TREN}.`, 'lam'),
      box('The conclusion gets stronger', 'Unwinnable: ~100% for children. Fix <code>.rich-content</code> or use another wrapper — never hammer with <code>!</code>.', 'xanh')), 'r46'),
    en: 'Re-measured: one hundred ninety-eight rules, not six hundred twenty. On a child element, a utility loses to every one of them.' },
  { t: 'Trap — "@layer settles it". Tailwind 3: specificity wins', body: two(D(DT('dt-v3', 400, 'Styles · p#d · Tailwind 3'), tn(SINH.filter((l) => /rich-content \.body|text-red/.test(l)).join('\n'), { fs: 16, title: LAB3 })),
    D(box('Tailwind 3 ERASES @layer', 'The rule moves to line 746 (components) — before utilities — and the browser sees NO layer. No "Layer" heading in the pane.', 'lam'),
      box('So step 4 decides', '<code>.rich-content .body p</code> 0,2,1 beats <code>.text-red-500</code> 0,1,0 ⇒ blue, even though the utility comes later (884).', 'xanh'),
      box('Common belief — wrong on v3', '"…it still loses to <code>.text-red-500</code> if the utility is generated later" — measured: it WINS. Higher specificity ignores order.', 'do2')), ''),
    en: 'The layer trap. Tailwind three erases layers, so specificity decides: the zero two one rule wins, even though the utility comes later.' },
  { t: 'Tailwind 4: real @layer — the layer decides first', body: two(D(DT('dt-v4h', 300, 'Styles · p#d · Tailwind 4'), tn([...khoi(CAY4, 'd'), khoi(CAY4, 'e')[0], khoi(CAY4, 'e')[1]].join('\n'), { fs: 15, wrap: 72, title: 'terminal — home lab · Tailwind 4.3.5' })),
    D(box('Same CSS, opposite winner', 'Under <b>Layer components</b>, <code>.rich-content .body p</code> is folded — tooltip still says (0,2,1). Layer utilities wins at step 3: red.', 'do2'),
      box('And the other way round', 'An unlayered <code>.the-cu</code> (0,1,0) now beats every utility, before or after it.', 'lam'),
      box('Upgrading v3 → v4 flips winners', '<code>mt-8 mt-32</code>: 32px ⇒ 128px · <code>#d</code>: blue ⇒ red. Re-check every plain CSS rule.', 'xanh')), ''),
    en: 'In Tailwind four, layers are real. The layer decides before specificity, so the same CSS gives the opposite winner. Upgrading flips results.' },
  { t: 'The decision table — all five steps', body: steps([
      'Is one side <code>!important</code>? ⇒ it wins (step 1). Do not add <code>!</code> yourself unless the rival is not yours.',
      'Is the winner <code>element.style</code>? ⇒ step 2: only <code>!</code> can beat it — the library case.',
      'Different <b>real</b> layers (Tailwind 4)? ⇒ step 3: unlayered &gt; utilities &gt; components. Move the rule into a layer.',
      'Rival more specific (Q3)? ⇒ change structure, or lower it with <code>:where()</code>.',
      'A tie (Q4)? ⇒ the later one wins: merge with <code>cn()</code>, or move / wrap the rule.',
    ]), to: true,
    en: 'The full table: importance, inline style, layer, specificity, then order. Each answer points to one fix.' },
  { t: 'Trap · in real life · at work', body: two(D(box('Trap — the "!" arms race', `This repo: <b>${DEM[0]}</b> <code>!important</code> in globals.css and <b>${DEM[1]}</b> <code>!</code>-prefixed utilities in JSX. Each one forces the next fix to be <code>!</code> too.`, 'do2'),
      box('In real life', 'An emergency room: triage level first (layer), then who arrived first (order). Arriving early never beats a worse injury.', 'lam')),
    D(box('At work', 'Code review: every new <code>!</code> needs a comment naming the rival it fights. Lint it (<code>declaration-no-important</code>).', 'xanh'),
      box('Before a Tailwind upgrade', 'List the plain CSS rules outside layers, and test the pages they touch — step 3 changes sides in v4.', 'xanh')), 'r46'),
    en: 'Trap: the important arms race. In real life, emergency triage. At work: justify every important, and re-test plain CSS before upgrading.' },
  { t: 'A real incident — two inputs, one hidden arbitration rule', body: two(D(box('Air France 447 (1 June 2009)', 'Over the Atlantic, iced pitot probes cut airspeed data and the autopilot disconnected. The crew lost control; the A330 stalled and fell into the ocean. 228 people died.', 'do2'),
      box('The arbitration rule', 'Airbus side-sticks: if both pilots move them, the inputs are ADDED, with a "DUAL INPUT" warning — unless one presses the priority button. The final report (BEA, 2012) records dual inputs near the end.', 'lam')),
    D(box('Defence', '<ul><li>know the arbitration order before the crisis</li><li>make the current winner visible</li><li>one owner per control, explicitly taken</li></ul>', 'xanh'),
      box('Same shape as the cascade', 'Two declarations push the same property. The browser has a fixed order; you only stay in control if you know which step is deciding.', 'lam')), 'r46'),
    en: 'A real incident: Air France four four seven, two thousand nine. Two pilot inputs were added together. Know the arbitration rule before the crisis.' },
  { t: 'Key terms of this lesson', body: `<div style="display:flex;flex-wrap:wrap;gap:12px">${[
      kw('Q3 · specificity', 'a, b, c — compare left to right'), kw('Q4 · source order', 'later wins a tie'), kw('cascade steps', 'importance · inline · layer · specificity · order'), kw('element.style', 'inline style, step 2'),
      kw(':where()', 'specificity 0'), kw('cascade layer', 'real in v4, erased in v3'), kw('!important / !mt-4', 'step 1, last resort'), kw('cn()', 'clsx + tailwind-merge'),
    ].join('')}</div>`, to: true,
    en: 'Key terms: specificity, source order, cascade steps, element style, where, cascade layer, important, and cn.' },
  { t: 'Your turn — and what to keep', body: two(steps([
      `Pick a losing class; in Styles, ${c('hover')} the winner's selector and yours`,
      'Name the step that decided: importance, inline, layer, specificity or order',
      'Apply the cheapest fix for THAT step — not <code>!</code> by reflex',
      'Check your Tailwind version: does the pane show "Layer …" headings?',
    ]), box('Keep these', '<ul><li>five steps; stop at the first difference</li><li>inline style is step 2, not 0,0,0</li><li>v3 erases @layer; v4 layer beats specificity</li><li><code>:where()</code> lowers a rival you own</li></ul>', 'lam'), ''),
    en: 'Your turn: hover both selectors, name the deciding step, and apply the cheapest fix for that step.' },
];
export const slides = lamDeck({ chuong: 'Chapter 10 — A diagnosis cookbook', bai: '10.4' }, S);
