/**
 * twc-10-1 — Tailwind CSS · Chương 10 · Bài 10.1 "Cây quyết định, và cái reflex nó thay" (bài web tw-10-1-cay). Soạn máy nhà 18/11/2026 (bu1).
 * Số đo THẬT: scratchpad/twc/demo/t10-1.txt — cay.mjs (Chromium + DevTools Protocol CSS.getMatchedStylesForNode: Q1 quy tắc tồn tại? Q2 kẻ thắng · Q3 độ đặc hiệu · Q4 thứ tự)
 * trên trang thử c10/t-cay.html + t-ws-{cu,nay}.html, CSS dựng bằng config THẬT của kho (d86fa3038) + globals.css/work.css thật; đếm !important trong kho.
 */
/*DU_LIEU*/
const DU_LIEU = {
 "t10-1:cay": "$ npx tailwindcss -c k.config.ts -i g.css -o out.css 2>&1 | tail -1\nDone in 391ms.\n$ node ~/vbg-dp/scratchpad/twc/cay.mjs c10/t-cay.html 20201 q1:color:text-text-muted/70 q3:margin-top:mt-4 q4:margin-top:mt-32 imp:margin-top:mt-8 --json ~/vbg-dp/scratchpad/twc/demo/out/cay-101.json --anh /home/Cuong03dx/vbg-dp/public/bai/twc-10-1/anh/cay.png --w 380 --h 330\n#q1 color   (lop ban viet: text-text-muted/70)\n  Q1 co quy tac .text-text-muted/70 trong CSS?  KHONG -> dung o day\n  computed: color = rgb(5, 5, 5)\n#q3 margin-top   (lop ban viet: mt-4)\n  Q1 co quy tac .mt-4 trong CSS?  CO (1)\n  Q2 ke thang: .rich-content h2 -> 1.3em\n  Q3 do dac hieu: 0,1,1 vs 0,1,0 -> doi thu CAO HON\n  computed: margin-top = 31.2px\n#q4 margin-top   (lop ban viet: mt-32)\n  Q1 co quy tac .mt-32 trong CSS?  CO (1)\n  Q2 ke thang: .mt-8 -> 2rem\n  Q3 do dac hieu: 0,1,0 vs 0,1,0 -> HOA\n  Q4 thu tu nguon: .mt-8 dung SAU .mt-32 -> no thang\n  computed: margin-top = 32px\n#imp margin-top   (lop ban viet: mt-8)\n  Q1 co quy tac .mt-8 trong CSS?  CO (1)\n  Q2 ke thang: .\\!mt-32 !important -> 8rem\n  Q3 bo qua: !important dung TRUOC ca do dac hieu\n  computed: margin-top = 128px",
 "t10-1:file:t-cay.html": "<!doctype html><html lang=\"vi\"><head><meta charset=\"utf-8\"><link rel=\"stylesheet\" href=\"out.css\"></head>\n<body style=\"font-family: system-ui, sans-serif; margin: 0; padding: 14px 18px; background: #fff\">\n<p id=\"q1\" class=\"text-text-muted/70 text-sm\">Q1 · Đã lưu nháp lúc 21:04</p>\n<div class=\"rich-content\"><h2 id=\"q3\" class=\"mt-4\">Q3 · Tiêu đề trong bài</h2></div>\n<div id=\"q4\" class=\"mt-32 mt-8 rounded bg-sky-100 px-3 py-1 text-sm\">Q4 · mt-32 mt-8</div>\n<div id=\"imp\" class=\"!mt-32 mt-8 rounded bg-red-100 px-3 py-1 text-sm\">!mt-32 mt-8</div>\n</body></html>\n",
 "t10-1:dem": "$ grep -c '!important' src/app/globals.css\n46\n$ grep -rho '!important' src --include='*.css' | wc -l\n203\n$ grep -rhoE 'className=\"[^\"]*\"' src --include='*.tsx' | grep -oE '(^|[ \"])![a-z][^ \"]*' | wc -l\n325\n$ grep -rhoE 'className=\"[^\"]*\"' src --include='*.tsx' | grep -oE '(^|[ \"])![a-z][^ \"]*' | sed 's/^[ \"]//' | sort | uniq -c | sort -rn | head -4\n     48 !h-8\n     36 !w-auto\n     21 !h-[28px]\n     13 !h-auto",
 "t10-1:ws": "$ sed -n 357,362p src/app/work/work.css\n/* Ô nhập. Bộ chọn cố ý có độ ưu tiên THẤP (0,0,1): `input:where(.w-input)`\n   thắng preflight `input { padding: 0 }` (cùng độ ưu tiên, nạp sau) nhưng THUA\n   mọi tiện ích Tailwind (0,1,0). Trước đây `.w-input` (0,1,0, nạp sau) nuốt\n   pl-7 / h-[28px] / w-[180px] / text-[12px] ⇒ icon kính lúp đè lên chữ gợi ý\n   ở 9 ô tìm kiếm. Mọi .w-input trong /work đều là input/select/textarea. */\n:is(input, select, textarea):where(.w-input) {\n$ npx tailwindcss -c k.config.ts -i g.css -o out.css 2>&1 | tail -1\nDone in 355ms.\n$ grep -c '^\\.w-input {' w-cu.css\n1\n$ grep -rhoE '!h-8' ../kho/src --include='*.tsx' | wc -l\n48\n$ grep -rhE '!h-8' ../kho/src --include='*.tsx' | grep -cE '<Select|w-input'\n45\n$ node ~/vbg-dp/scratchpad/twc/cay.mjs c10/t-ws-cu.html 20202 s1:height:h-10 s2:height:!h-10 --anh /home/Cuong03dx/vbg-dp/public/bai/twc-10-1/anh/ws-cu.png --w 360 --h 66\n#s1 height   (lop ban viet: h-10)\n  Q1 co quy tac .h-10 trong CSS?  CO (1)\n  Q2 ke thang: .w-input -> 32px\n  Q3 do dac hieu: 0,1,0 vs 0,1,0 -> HOA\n  Q4 thu tu nguon: .w-input dung SAU .h-10 -> no thang\n  computed: height = 32px\n#s2 height   (lop ban viet: !h-10)\n  Q1 co quy tac .!h-10 trong CSS?  CO (1)\n  Q2 ke thang: .\\!h-10 !important -> 2.5rem   (chinh lop ban)\n  computed: height = 40px\n$ node ~/vbg-dp/scratchpad/twc/cay.mjs c10/t-ws-nay.html 20203 s1:height:h-10 s2:height:!h-10 s3:height:w-input s4:height:!h-8 --anh /home/Cuong03dx/vbg-dp/public/bai/twc-10-1/anh/ws-nay.png --w 360 --h 120\n#s1 height   (lop ban viet: h-10)\n  Q1 co quy tac .h-10 trong CSS?  CO (1)\n  Q2 ke thang: .h-10 -> 2.5rem   (chinh lop ban)\n  computed: height = 40px\n#s2 height   (lop ban viet: !h-10)\n  Q1 co quy tac .!h-10 trong CSS?  CO (1)\n  Q2 ke thang: .\\!h-10 !important -> 2.5rem   (chinh lop ban)\n  computed: height = 40px\n#s3 height   (lop ban viet: w-input)\n  Q1 co quy tac .w-input trong CSS?  CO (7)\n  Q2 ke thang: :is(input, select, textarea):where(.w-input) -> 32px   (chinh lop ban)\n  computed: height = 32px\n#s4 height   (lop ban viet: !h-8)\n  Q1 co quy tac .!h-8 trong CSS?  CO (1)\n  Q2 ke thang: .\\!h-8 !important -> 2rem   (chinh lop ban)\n  computed: height = 32px",
 "t10-1:file:t-ws-cu.html": "<!doctype html><html><head><meta charset=\"utf-8\"><link rel=\"stylesheet\" href=\"out.css\"><link rel=\"stylesheet\" href=\"w-cu.css\"></head>\n<body class=\"work-root\" style=\"font-family: system-ui; margin: 0; padding: 12px; display: grid; grid-template-columns: repeat(4, 150px); gap: 12px; align-items: start\"><select id=\"s1\" class=\"w-input h-10\"><option>h-10</option></select> <select id=\"s2\" class=\"w-input !h-10\"><option>!h-10</option></select></body></html>\n",
 "t10-1:file:t-ws-nay.html": "<!doctype html><html><head><meta charset=\"utf-8\"><link rel=\"stylesheet\" href=\"out.css\"><link rel=\"stylesheet\" href=\"w-nay.css\"></head>\n<body class=\"work-root\" style=\"font-family: system-ui; margin: 0; padding: 12px; display: grid; grid-template-columns: repeat(2, 150px); gap: 12px; align-items: start\"><select id=\"s1\" class=\"w-input h-10\"><option>h-10</option></select> <select id=\"s2\" class=\"w-input !h-10\"><option>!h-10</option></select> <select id=\"s3\" class=\"w-input\"><option>w-input</option></select> <select id=\"s4\" class=\"w-input !h-8\"><option>!h-8</option></select></body></html>\n"
};
/*HET_DU_LIEU*/
import { lamDeck, tn, css, tsx, html, br, box, two, steps, kw, c, cmp, meter } from './_twc-en.mjs';

export const deck = { key: 'twc-10-1', code: 'TWC 10.1', title: 'The decision tree, and the reflex it replaces', sub: 'Chapter 10 · Lesson 10.1' };
const O = (k) => { const v = DU_LIEU[k.includes(':') ? k : `t10-1:${k}`]; if (v === undefined) throw new Error('thiếu ' + k); return v; };
const D = (...a) => `<div>${a.join('')}</div>`;
const doan = (k, dau) => { const ls = O(k).split('\n'); const i = ls.findIndex((l) => l.startsWith('$ ') && l.includes(dau)); if (i < 0) throw new Error('không thấy ' + dau + ' trong ' + k); const r = []; for (let j = i + 1; j < ls.length && !ls[j].startsWith('$ '); j++) r.push(ls[j]); return r; };
const LAB = 'terminal — home lab · Chromium + DevTools Protocol (real)', KHO = 'frontend/ of cuongthai.com · 18/11/2026 (real)';
const vn = (n) => Number(n).toLocaleString('en-US');

// ── số đo (chạy thật · máy nhà 18/11/2026)
const CAY = doan('cay', 'cay.mjs c10/t-cay.html');
const DEM = O('dem').split('\n');
const G_IMP = doan('dem', "grep -c '!important' src/app/globals.css")[0].trim(), ALL_IMP = doan('dem', "grep -rho '!important'")[0].trim();
const BANG = doan('dem', `[^ "]*' | wc -l`)[0].trim(), TOP = doan('dem', 'head -4').map((l) => l.trim().split(/\s+/));
if (!O('t10-1:ws').includes('độ ưu tiên THẤP (0,0,1)')) throw new Error('chú thích work.css đổi');
const WCMT = [ // chú thích THẬT của work.css dòng 357–362, dịch sang tiếng Anh cho slide
  '/* Input box. The selector is LOW on purpose (0,0,1): `input:where(.w-input)`',
  '   beats preflight `input { padding: 0 }` (same specificity, loaded later) but LOSES',
  '   to every Tailwind utility (0,1,0). The old `.w-input` (0,1,0, loaded later)',
  '   swallowed pl-7 / h-[28px] / w-[180px] / text-[12px] ⇒ the search icon covered the',
  '   placeholder in 9 search boxes. Every .w-input in /work is an input/select/textarea. */',
  ...doan('ws', 'sed -n 357,362p').slice(5)];
/** gói lại chú thích thật (giữ nguyên chữ) cho vừa cột */
const goi = (ls, n) => { const chu = ls.slice(0, -1).join(' ').replace(/^\/\*\s*/, '').replace(/\s*\*\/$/, '').split(/\s+/); const r = ['/*']; let d = ' *'; for (const w of chu) { if ((d + ' ' + w).length > n) { r.push(d); d = ' *'; } d += ' ' + w; } r.push(d, ' */', ls.at(-1)); return r; };
const H8 = doan('ws', "grep -rhoE '!h-8'")[0].trim(), H8W = doan('ws', "grep -cE '<Select|w-input'")[0].trim();
const CU = doan('ws', 't-ws-cu.html'), NAY = doan('ws', 't-ws-nay.html');
const khoi = (ls, id) => { const i = ls.findIndex((l) => l.startsWith('#' + id + ' ')); const r = [ls[i]]; for (let j = i + 1; j < ls.length && ls[j].startsWith('  '); j++) r.push(ls[j]); return r; };
if (!CAY.some((l) => l.includes('KHONG -> dung o day')) || !CAY.some((l) => l.includes('0,1,1 vs 0,1,0')) || !NAY.some((l) => l.includes('height = 32px')) || G_IMP !== '46' || H8W !== '45' || BANG !== '325') throw new Error('số 10.1 đổi');

/** cây 4 câu hỏi (HTML): mỗi hàng = câu hỏi ⇒ nhánh dừng (đáp án) + nhánh đi tiếp */
const cayQ = (on = -1, fsz = 19) => `<div style="display:flex;flex-direction:column;gap:10px;font-family:Arial;font-size:${fsz}px">${[
  ['Q1', 'Was the rule GENERATED?', 'NO → nothing can rescue it: fix the glob / the dynamic string / the scale / the modifier', 'YES ↓'],
  ['Q2', 'Is another rule BEATING it?', 'NO → inherited or default value: set it on the element itself', 'YES — DevTools names the winner ↓'],
  ['Q3', 'Same SPECIFICITY?', 'NO, rival higher → match it or restructure; not !important', 'TIE ↓'],
  ['Q4', 'Which comes LATER in the generated CSS?', 'The later one wins → reorder, @layer, or cn() / tailwind-merge', ''],
].map(([q, t, dung, di], i) => `<div style="display:flex;gap:12px;align-items:stretch">
  <div style="width:74px;border-radius:12px;background:${i === on ? '#0891b2' : '#0b1d3a'};color:#fff;font-weight:900;font-size:${fsz + 6}px;display:flex;align-items:center;justify-content:center">${q}</div>
  <div style="flex:0 0 330px;border:3px solid ${i === on ? '#0891b2' : '#94a3b8'};border-radius:12px;padding:8px 12px;font-weight:800;color:#0b1d3a;background:${i === on ? '#ecfeff' : '#fff'}">${t}${di ? `<div style="font-weight:700;color:#0e7490;font-size:${fsz - 3}px;margin-top:4px">${di}</div>` : ''}</div>
  <div style="flex:1;border:2px dashed #dc2626;border-radius:12px;padding:8px 12px;color:#7f1d1d;background:#fef2f2;font-size:${fsz - 2}px">${dung}</div></div>`).join('')}</div>`;

export const S = [
  { cover: true, nhan: 'Chapter 10 · Lesson 10.1', t: 'The decision tree,<br>and the reflex it replaces', sub: 'Four questions that answer every "my Tailwind class doesn\'t apply" — none of them answered by !important',
    en: 'Lesson ten point one: the decision tree, and the reflex it replaces.' },
  { t: 'What you will take away from this lesson', to: true, giua: true, body: `<ul>
    <li>The reflex — <code>!important</code> or a heavier selector — and what it costs later</li>
    <li>The tree: <b>Q1</b> generated? · <b>Q2</b> who beats it? · <b>Q3</b> specificity · <b>Q4</b> source order</li>
    <li>Where the tree sits inside the browser's own cascade algorithm</li>
    <li>The tree run <b>for real</b> in Chromium — one element per answer</li>
    <li>A real case in this repo: <b>${H8}</b> × <code>!h-8</code> that change nothing today</li></ul>`,
    en: 'Five takeaways: the reflex, the four questions, the cascade behind them, a real run in Chromium, and a real case in this repository.' },
  { t: 'The reflex — make it STRONGER', body: two(D(css('.mt-8 { margin-top: 2rem !important; }\n/* or */\n.page .card .mt-8 { margin-top: 2rem; }', { sm: true }),
      box('Wins the battle…', 'The class finally applies. The ticket is closed in five minutes.', 'xanh'),
      box('…loses the war', 'Every future class on that property now has to fight this one. The next fix needs <b>another</b> !important — or a longer selector.', 'do2')),
    D(tn([`$ grep -c '!important' src/app/globals.css`, G_IMP, `$ grep -rho '!important' src --include='*.css' | wc -l`, ALL_IMP, `$ grep … className="…" | grep -oE '![a-z]…' | wc -l`, BANG, '$ … | sort | uniq -c | sort -rn | head -4', ...TOP.map(([n, t]) => `${n.padStart(6)} ${t}`)].join('\n'), { fs: 16, wrap: 56, title: KHO }),
      box('This repo, today', `<b>${ALL_IMP}</b> !important in CSS files, <b>${BANG}</b> <code>!</code>-prefixed utilities in className. Each one was somebody's five-minute fix.`, 'lam')), 'r55'),
    en: 'The reflex makes the class stronger with important or a heavier selector. It wins the battle and loses the war. This repository has hundreds of them.' },
  { t: 'The tree — four questions, in order', body: cayQ(), to: true,
    en: 'The tree: was the rule generated, is another rule beating it, same specificity, and which comes later. None of the four is fixed by important.' },
  { t: 'Why these four — they ARE the cascade', body: two(D(cmp(['cascade step (MDN)', 'tree'], [
      ['1 · origin and importance', '!important lives HERE'], ['2 · context (shadow DOM)', '—'], ['3 · element-attached (style="")', 'inline beats rules'], ['4 · cascade layers', '@layer (v4 = real)'],
      ['5 · specificity', '<b>Q3</b>'], ['6 · order of appearance', '<b>Q4</b>']], { hl: [0, 4, 5] }),
      box('Before step 1', 'If no rule matches, nothing cascades: that is <b>Q1</b>. If nothing declares the property, the value is inherited or initial: the "no" branch of <b>Q2</b>.', 'lam')),
    D(box('Why !important "works"', 'It jumps the queue to step 1. Specificity and order are never even consulted — which is exactly why it also hides <b>which</b> of them was the problem.', 'do2'),
      box('Steps 3 and 4', 'An inline <code>style=""</code> beats any selector; in Tailwind v4 native <code>@layer</code> is compared before specificity (Chapter 7). Lesson 10.4 returns to both.', 'lam'),
      box('So the tree is not a Tailwind invention', 'It is the browser\'s algorithm read from the bottom up, with Tailwind\'s typical causes attached to each step.', 'xanh')), 'r55'),
    en: 'The four questions are the cascade read from the bottom. Important jumps to step one, so specificity and order are never consulted, and the real cause stays hidden.' },
  { t: 'The tree, run for real — one element per answer', body: two(D(tn(['$ node cay.mjs c10/t-cay.html q1 q3 q4 imp', ...CAY].join('\n'), { fs: 15, wrap: 64, title: LAB })),
    D(br('twc-10-1', 'cay', { url: 'real config + globals.css', vp: 380, h: 300, w: 400, markIn: true }),
      box('What the script does', 'Asks Chromium what the Styles pane shows (<code>CSS.getMatchedStylesForNode</code>), then compares specificity and order.', 'lam')), 'r55'),
    en: 'The tree run in Chromium. Q1 stops at text muted slash seventy. Q3 at rich content h2. Q4 at mt-8 versus mt-32. And important skips Q3 entirely.' },
  { t: 'Symptom → check → cause → lesson', body: cmp(['symptom', 'check', 'cause', 'lesson'], [
      ['"class does not apply"', 'grep out.css', 'content glob broken', '8.4'], ['', 'DevTools strikethrough', 'another class wins', 'Q2–Q4'], ['', 'computed style', 'inherited from parent', 'Q2'],
      ['', 'not in CSS', 'opacity on a var() token', '6.2'], ['', 'not in CSS', 'value off the scale', '1.2'], ['', 'not in CSS', 'string built at runtime', '0.1'],
      ['"applies, but wrong"', 'grep out.css', 'twMerge never ran', '3.4'], ['', 'DevTools strikethrough', 'another utility wins', '3.2'], ['', 'DevTools strikethrough', 'plain CSS outside @layer wins', '7.2'], ['', 'DevTools strikethrough', ':hover / dark: misfires', '2.2'],
      ['"dark: does nothing"', 'grep root class', '.dark never set', '2.4'], ['', 'grep .theme-dark', 'dark: only inside .notes-theme-root', '2.4']], { hl: [0, 6, 10] }), to: true,
    en: 'One table: three symptoms, the check for each, the cause, and the lesson that covers it.' },
  { t: 'A real case in /work — fixed at Q3, not with !', body: two(D(css(goi(WCMT, 54).join('\n'), { sm: true }),
      box('What the comment records', 'The old <code>.w-input</code> (0,1,0, loaded later) beat <code>pl-7</code>, <code>h-[28px]</code>… — a Q4 loss. The fix lowered it to <b>(0,0,1)</b>, so every utility wins.', 'xanh')),
    D(br('twc-10-1', 'ws-cu', { url: 'old .w-input · h-10 · !h-10', vp: 360, h: 66, w: 420, markIn: true }),
      tn(['# old .w-input — #s1 h-10', ...khoi(CU, 's1').slice(2, 5), '# work.css today — #s1 h-10', ...khoi(NAY, 's1').slice(2)].join('\n'), { fs: 15, wrap: 52, title: LAB }),
      br('twc-10-1', 'ws-nay', { url: 'h-10 · !h-10 · w-input · !h-8', vp: 360, h: 120, w: 420, markIn: true })), 'r55'),
    en: 'A real case. The old w-input selector came later with the same specificity and beat the utilities. The fix lowered it to zero zero one. Now h-10 wins on its own.' },
  { t: 'The leftovers — !h-8 that changes nothing', body: two(D(tn([`$ grep -rhoE '!h-8' src --include='*.tsx' | wc -l`, H8, `$ grep -rhE '!h-8' … | grep -cE '<Select|w-input'`, H8W, '', ...khoi(NAY, 's3'), ...khoi(NAY, 's4')].join('\n'), { fs: 15, wrap: 62, title: LAB })),
    D(tsx('<Select … className="!h-8">\n<input type="date"\n  className="w-input !h-8 w-[140px]" />', { sm: true }),
      meter([['&lt;Select&gt;', 25, '#dc2626'], ['input.w-input', 20, '#dc2626'], ['other', 3, '#94a3b8']], { w: 470, nhan: 150, don: 'uses of !h-8', fs: 16, rh: 38 }),
      box(`${H8W} of ${H8} sit on .w-input`, '<code>.w-input</code> is already <b>32px</b>; <code>h-8</code> is 2rem = <b>32px</b>. Measured: both selects compute 32px. The <code>!</code> wins a fight that no longer exists.', 'do2'),
      box('Why it matters', 'Next time someone wants <code>h-9</code> there, plain <code>h-9</code> loses to <code>!h-8</code>. The reflex outlives the bug it was written for.', 'lam')), 'r46'),
    en: `Forty-eight copies of bang h-8, forty-five on w-input, which is already thirty-two pixels. The bang changes nothing, but it will beat the next honest class.` },
  { t: 'Why the reflex ends the debugging too early', body: two(D(box('It answers no question', 'After <code>!important</code> you still do not know if it was Q2, Q3 or Q4. The next bug in the same area starts from zero.', 'do2'),
      box('It escalates', 'The fix for a bang is another bang — with a longer selector, because among <code>!important</code> rules specificity and order apply again.', 'do2')),
    D(css('.btn { padding: 8px !important; }          /* fix #1 */\n.toolbar .btn { padding: 4px !important; } /* fix #2 */\n.toolbar .btn.sm { padding: 2px !important; } /* fix #3 */', { sm: true }),
      tn(['# measured: the bang skips Q3 and Q4', ...khoi(CAY, 'imp')].join('\n'), { fs: 15, wrap: 60, title: LAB }),
      box('Utility CSS collapses fast', 'Utilities only work because each is ONE class, all at (0,1,0). Every reflex fix breaks that equality a little more.', 'lam')), 'r46'),
    en: 'The reflex ends the debugging early. You never learn which question was yes, and every bang needs a bigger bang next time.' },
  { t: 'What the next lessons do', body: steps([
      '<b>10.2 — Q1</b>: three checks that prove a class was or was not generated (91 dead alpha classes, bg-bg-elevated)',
      '<b>10.3 — Q2</b>: the DevTools strikethrough, Computed vs Styles, reading what Tailwind really emitted (mt-8 wins)',
      '<b>10.4 — Q3 and Q4</b>: specificity vs order vs @layer vs !important, on the real .rich-content rules',
      '<b>10.5 — dynamic classes and the AI trap</b>: string concatenation that skips twMerge',
      '<b>10.6 — chapter quiz</b>: eight questions, twelve minutes',
    ]), to: true,
    en: 'The next lessons walk the tree: ten point two is Q1, ten point three Q2, ten point four Q3 and Q4, ten point five dynamic classes and the AI trap.' },
  { t: 'Trap · in real life · at work', body: two(D(box('Trap — a checklist', 'The tree is not four steps to run every time. If DevTools already strikes your rule through, Q1 is answered: the rule EXISTS and is LOSING. Start at Q2.', 'do2'),
      box('In real life', 'A painkiller stops the headache and tells you nothing about the cause. A doctor asks four questions first — and only then prescribes.', 'lam')),
    D(box('At work', 'In review, a new <code>!important</code> or <code>!</code> utility gets one question: <i>which of Q1–Q4 was YES?</i> If nobody can say, the bang is not merged.', 'xanh'),
      box('Make it a rule', 'Stylelint <code>declaration-no-important</code> on hand-written CSS; a grep in CI that counts <code>!</code> utilities and fails when the number grows.', 'xanh'),
      box('The one allowed case', 'You do not control the rival: a third-party widget with inline styles. Lesson 10.4.', 'lam')), 'r46'),
    en: 'Trap: the tree is not a checklist; a strikethrough already answers Q1. At work, every new bang must name which question was yes, and CI counts them.' },
  { t: 'A real incident — overriding the symptom', body: two(D(box('Therac-25 (1985 – 1987)', 'A radiation-therapy machine showed <b>"MALFUNCTION 54"</b>. Error messages were frequent and cryptic, so operators learned to press <b>P</b> — proceed. In six accidents patients received massive overdoses; at least three died.', 'do2'),
      box('The root cause', 'A race condition when the operator edited the treatment fast. Each override cleared the symptom; nobody asked which condition was true.', 'lam')),
    D(box('The same shape, far smaller stakes', '<code>!important</code> is a "proceed" key for CSS: it silences one symptom and removes the information you need for the next one.', 'lam'),
      box('Defence (from the investigation)', '<ul><li>errors that say WHAT is wrong</li><li>no routine override of a safety check</li><li>independent interlocks, not one layer</li><li>investigate every occurrence</li></ul>', 'xanh')), 'r46'),
    en: 'A real incident: Therac-25. Operators learned to press P to proceed past a cryptic error. Six overdoses, at least three deaths. Override the symptom, lose the cause.' },
  { t: 'Key terms of this lesson', body: `<div style="display:flex;flex-wrap:wrap;gap:12px">${[
      kw('reflex fix', '!important or a heavier selector'), kw('Q1 generated', 'is the rule in the built CSS?'), kw('Q2 winner', 'the rule DevTools does not strike'), kw('Q3 specificity', '(id, class, element)'),
      kw('Q4 source order', 'later wins on a tie'), kw('cascade', 'origin → inline → layer → specificity → order'), kw('inheritance', 'no rule declares it: taken from the parent'), kw('!important', 'jumps to the first step'),
    ].join('')}</div>`, to: true,
    en: 'Key terms: reflex fix, Q1 generated, Q2 winner, Q3 specificity, Q4 source order, cascade, inheritance, important.' },
  { t: 'Your turn — and what to keep', body: two(steps([
      'Pick one <code>!</code> utility in your project; remove the <code>!</code>',
      `If it breaks: run ${c('Q1')} → ${c('Q2')} → ${c('Q3')} → ${c('Q4')} in DevTools, write down the YES`,
      'Fix at that level: content glob, the rival rule, a selector, or order',
      'If nothing breaks — it was a leftover. Delete it',
    ]), box('Keep these', '<ul><li>Four questions, in cascade order</li><li>!important skips Q3 and Q4 — and hides them</li><li>A strikethrough means Q1 = yes</li><li>45 of 48 <code>!h-8</code> here do nothing</li></ul>', 'lam'), ''),
    en: 'Your turn: remove one bang, and if it breaks, find which question is yes and fix it at that level.' },
];
export const slides = lamDeck({ chuong: 'Chapter 10 — A diagnosis cookbook', bai: '10.1' }, S);
