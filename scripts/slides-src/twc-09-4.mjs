/**
 * twc-09-4 — Tailwind CSS · Chương 9 · Bài 9.4 "Vòng focus: gỡ outline mà KHÔNG đặt lại gì" (bài web tw-9-4-focus). Soạn máy nhà 18/11/2026 (bu1).
 * Số đo THẬT: scratchpad/twc/demo/t9-4.txt (focus.py trên kho d86fa3038 · đếm biến thể · out.css) + do-94.mjs (Chromium c94: Tab bàn phím thật, forced-colors, chuột vs phím).
 */
/*DU_LIEU*/
const DU_LIEU = {
 "t9-4:dem": "$ python3 focus.py\nclassName co outline-none       : 645\n  co focus*: thay trong CUNG chuoi: 529  (82%)\n  lop viet tay .input-field:focus : 0\n  cha co focus-within (3 the tren): 6\n  KHONG co gi thay the            : 110  trong 76 tep\n    input               48\n    textarea            23\n    ?                   17\n    div                  9\n    select               8\n    Command.Input        2\n    section              1\n    motion.div           1\n    svg                  1",
 "t9-4:file:focus.py": "# focus.py — moi chuoi className co outline-none: co ve LAI vong focus khong?\nimport re, glob, collections\nCLS = re.compile(r'className=(?:\"([^\"]*)\"|\\{`([^`]*)`\\})')\nFOCUS = re.compile(r'\\bfocus(-visible|-within)?:(ring|outline|border|shadow|bg)')\nTAY = re.compile(r'\\b(input-field)\\b')            # lop viet tay co :focus rieng (globals.css dong 296)\nCHA = re.compile(r'focus-within:|\\bsearch-field\\b')  # cha ve vong thay con\ndef the(src, i):\n    m = list(re.finditer(r'<([A-Za-z][\\w.]*)', src[max(0, i - 400):i]))\n    return m[-1].group(1) if m else '?'\ntong, thay, tay, cha, thieu = 0, 0, 0, 0, []\nfor p in sorted(glob.glob('../kho/src/**/*.tsx', recursive=True)):\n    src = open(p, encoding='utf-8').read(); truoc = []\n    for m in CLS.finditer(src):\n        s = m.group(1) if m.group(1) is not None else m.group(2)\n        if 'outline-none' in s:            # nhu bai web: ke ca focus:outline-none\n            tong += 1\n            if FOCUS.search(s): thay += 1\n            elif TAY.search(s): tay += 1\n            elif any(CHA.search(x) for x in truoc[-3:]): cha += 1\n            else: thieu.append((p, the(src, m.start())))\n        truoc.append(s)\nprint(f'className co outline-none       : {tong}')\nprint(f'  co focus*: thay trong CUNG chuoi: {thay}  ({100*thay/tong:.0f}%)')\nprint(f'  lop viet tay .input-field:focus : {tay}')\nprint(f'  cha co focus-within (3 the tren): {cha}')\nprint(f'  KHONG co gi thay the            : {len(thieu)}  trong {len({p for p,_ in thieu})} tep')\nc = collections.Counter(t for _, t in thieu)\nfor t, k in c.most_common(): print(f'    {t:18} {k:3}')\n",
 "t9-4:kieu": "$ grep -rhoE '[a-z:-]*outline-none' src --include='*.tsx' | sort | uniq -c | sort -rn | head -4\n    438 focus:outline-none\n    215 outline-none\n     50 focus-visible:outline-none\n      1 sm:focus:outline-none\n$ for k in 'focus:' 'focus-visible:' 'focus-within:' 'ring-offset'; do printf '%-15s %s\\n' \"$k\" \"$(grep -rhoE \"(^|[ \\\"'\\`:])$k\" src --include='*.tsx' | wc -l)\"; done\nfocus:          1033\nfocus-visible:  345\nfocus-within:   29\nring-offset     14\n$ grep -n -A3 'input-field:focus' src/app/globals.css\n296:  .input-field:focus {\n297-    outline: none;\n298-    border-color: rgba(139, 92, 246, 0.5);\n299-    box-shadow: 0 0 20px rgba(139, 92, 246, 0.2);",
 "t9-4:css": "$ grep -A3 '^\\.outline-none' ../c93/out.css\n.outline-none {\n  outline: 2px solid transparent;\n  outline-offset: 2px;\n}\n$ grep -A2 'ring-offset-\\\\\\[color' out.css\n.focus-visible\\:ring-offset-\\[color\\:var\\(--bg-primary\\)\\]:focus-visible {\n  --tw-ring-offset-color: var(--bg-primary);\n}",
 "do-94:sai": {
  "id": "o2",
  "outline": "solid 2px rgba(0, 0, 0, 0)",
  "shadow": "none"
 },
 "do-94:sua": {
  "id": "o2",
  "outline": "solid 2px rgba(0, 0, 0, 0)",
  "shadow": "rgb(255, 255, 255) 0px 0px 0px 2px, rgb(184, 120, 241) 0px 0px 0px 4px, rgba(0, 0, 0, 0) 0px 0px 0px 0px"
 },
 "do-94:sua2": {
  "id": "o2",
  "outline": "solid 2px rgba(0, 0, 0, 0)",
  "shadow": "rgb(24, 25, 26) 0px 0px 0px 2px, rgb(184, 120, 241) 0px 0px 0px 4px, rgba(0, 0, 0, 0) 0px 0px 0px 0px"
 },
 "do-94:sai-hc": {
  "id": "o2",
  "outline": "solid 2px rgba(5, 0, 73, 0.8)",
  "shadow": "none"
 },
 "do-94:chuot-a": {
  "id": "a",
  "outline": "solid 2px rgba(0, 0, 0, 0)",
  "shadow": "rgb(255, 255, 255) 0px 0px 0px 0px, rgb(184, 120, 241) 0px 0px 0px 2px, rgba(0, 0, 0, 0) 0px 0px 0px 0px"
 },
 "do-94:chuot-b": {
  "id": "b",
  "outline": "none 3px rgb(255, 255, 255)",
  "shadow": "none"
 },
 "do-94:phim-a": {
  "id": "a",
  "outline": "solid 2px rgba(0, 0, 0, 0)",
  "shadow": "rgb(255, 255, 255) 0px 0px 0px 0px, rgb(184, 120, 241) 0px 0px 0px 2px, rgba(0, 0, 0, 0) 0px 0px 0px 0px"
 },
 "do-94:phim-b": {
  "id": "b",
  "outline": "solid 2px rgba(0, 0, 0, 0)",
  "shadow": "rgb(255, 255, 255) 0px 0px 0px 0px, rgb(184, 120, 241) 0px 0px 0px 2px, rgba(0, 0, 0, 0) 0px 0px 0px 0px"
 }
};
/*HET_DU_LIEU*/
import { lamDeck, tn, css, tsx, br, box, two, steps, kw, c, cmp } from './_twc-en.mjs';

export const deck = { key: 'twc-09-4', code: 'TWC 9.4', title: 'Focus rings: outlines removed with nothing put back', sub: 'Chapter 9 · Lesson 9.4' };
const O = (k) => { const v = DU_LIEU[k.startsWith('t9-4:') || k.startsWith('do-94:') ? k : `t9-4:${k}`]; if (v === undefined) throw new Error('thiếu ' + k); return v; };
const D = (...a) => `<div>${a.join('')}</div>`;
const doan = (k, dau) => { const ls = O(k).split('\n'); const i = ls.findIndex((l) => l.startsWith('$ ') && l.includes(dau)); if (i < 0) throw new Error('không thấy ' + dau + ' trong ' + k); const r = []; for (let j = i + 1; j < ls.length && !ls[j].startsWith('$ '); j++) r.push(ls[j]); return r; };
const LAB = 'terminal — home lab · Python 3 (real)', KHO = 'frontend/ of cuongthai.com · 18/11/2026 (real)';

// ── số đo (chạy thật · máy nhà 18/11/2026)
const DEM = doan('dem', 'focus.py');
const so = (dau) => +DEM.find((l) => l.trim().startsWith(dau)).match(/: (\d+)/g).at(-1).slice(2);
const TONG = so('className co'), THAY = so('co focus'), TAY = so('lop viet'), CHA = so('cha co'), THIEU = so('KHONG');
const NTEP = +DEM.find((l) => l.includes('KHONG co')).match(/trong (\d+) tep/)[1];
const THE = Object.fromEntries(DEM.filter((l) => /^ {4}\S/.test(l)).map((l) => { const [t, k] = l.trim().split(/\s+/); return [t, +k]; }));
const NHAP = THE.input + THE.textarea + THE.select + THE['Command.Input'];
const PT = Math.round(THAY * 100 / TONG);
const KIEU = doan('kieu', 'uniq -c'), BIEN = doan('kieu', 'for k in');
const bien = (k) => +BIEN.find((l) => l.startsWith(k)).trim().split(/\s+/).at(-1);
const F = bien('focus:'), FV = bien('focus-visible:'), FW = bien('focus-within:'), RO = bien('ring-offset');
const ONONE = doan('css', 'outline-none');
const M = (k) => O(`do-94:${k}`);
if (TONG !== 645 || THIEU !== 110 || NHAP !== 81 || !M('sua').shadow.startsWith('rgb(255, 255, 255)')) throw new Error('số 9.4 đổi');
const FOCUS_PY = O('t9-4:file:focus.py').split('\n');
const sh = (k) => M(k).shadow.split(', rgba(0, 0, 0, 0)')[0].replace(/ 0px 0px 0px /g, ' 0 0 0 ').split(/, (?=rgb)/).map((x, i, a) => `  ${x}${i < a.length - 1 ? ',' : ';'}   /* ${i ? 'ring' : 'gap'} */`);
const vong = (k) => (M(k).shadow === 'none' ? (M(k).outline.includes('rgba(0, 0, 0, 0)') ? 'none visible' : M(k).outline) : M(k).shadow.split(', rgba(0, 0, 0, 0)')[0]);

export const S = [
  { cover: true, nhan: 'Chapter 9 · Lesson 9.4', t: 'Focus rings:<br>removed,<br>nothing put back', sub: `${TONG} className strings remove the outline — ${THIEU} draw nothing back, ${NHAP} of them on input fields. Measured, then pressed Tab in a real Chromium.`,
    en: 'Lesson nine point four: focus rings, outlines removed with nothing put back.' },
  { t: 'What you will take away from this lesson', to: true, giua: true, body: `<ul>
    <li>What a focus ring is, and what <code>outline-none</code> really emits in Tailwind v3</li>
    <li>A 25-line audit: <b>${THIEU} of ${TONG}</b> strings remove the ring and put nothing back — ${NHAP} are inputs</li>
    <li>Tab pressed in Chromium: no ring · the usual fix (with a <b>white band</b>) · the full fix</li>
    <li><code>focus:</code> vs <code>focus-visible:</code> — mouse click vs keyboard, measured</li>
    <li>High-contrast mode, WCAG 2.4.7, and a lint rule so the number can only fall</li></ul>`,
    en: 'Five takeaways: the ring, the audit, Tab in Chromium, focus versus focus-visible, and the rules that keep it fixed.' },
  { t: 'A focus ring = "you are HERE" for the keyboard', body: two(D(box('What it is', 'The browser draws a ring around the element that will receive the next key press. Mouse users have a pointer; keyboard users have <b>only this ring</b>.', 'lam'),
      box('What outline-none does', 'It removes the browser ring. The utility exists so a designer can <b>replace</b> the default with the palette — the class cannot know whether a replacement follows.', 'do2')),
    D(css(['/* Tailwind 3.4 — the real rule in out.css */', ...ONONE].join('\n'), { sm: true }),
      box('Note: transparent, not none', 'v3 hides the ring with a <b>transparent</b> 2px outline. Keep that in mind — it matters in high-contrast mode (later slide).', 'xanh')), 'r55'),
    en: 'A focus ring tells keyboard users where they are. outline-none removes it; in Tailwind three it is a transparent outline.' },
  { t: 'The audit — does every outline-none put a ring back?', body: two(D(css([FOCUS_PY[3], ...FOCUS_PY.slice(10, 21)].map((l) => l.replace(/\s+#.*$/, '')).join('\n'), { sm: true, lang: 'python' }),
      box('The rule', 'A string counts as replaced when it holds <code>focus:</code>, <code>focus-visible:</code> or <code>focus-within:</code> + ring / outline / border / shadow / bg.', 'lam')),
    D(box('Two extra checks', `<b>Hand-written CSS</b>: <code>.input-field:focus</code> in globals.css draws its own glow. <b>Parent rings</b>: a wrapper with <code>focus-within:</code> lights up for its child.`, 'xanh'),
      box('Still an estimate', '"Parent" = the 3 class strings just above. Dynamic strings built in <code>cn()</code> are not seen.', 'lam')), 'r55'),
    en: 'The audit: every className with outline-none, checked for a focus replacement in the same string, a hand-written rule, or a parent ring.' },
  { t: 'Today\'s answer — against August', body: two(D(tn(['$ python3 focus.py', ...DEM].join('\n'), { fs: 16, wrap: 60, title: LAB })),
    D(cmp(['', 'August 2026', '18/11/2026'], [['strings with outline-none', '526', String(TONG)], ['ring put back', '454 (86%)', `${THAY} (${PT}%)`], ['rescued by a parent ring', '—', String(CHA)], ['NOTHING put back', '72 in 48 files', `<b>${THIEU} in ${NTEP} files</b>`], ['…on input / textarea / select', '58', `<b>${NHAP}</b>`]], { hl: [3, 4] }),
      box('The hole grew faster than the repo', `Strings with outline-none grew ${Math.round((TONG / 526 - 1) * 100)}%; the ones with nothing put back grew ${Math.round((THIEU / 72 - 1) * 100)}%. New forms copied the old pattern.`, 'do2')), 'r46'),
    en: `Today: ${TONG} strings, ${THIEU} put nothing back, ${NHAP} of them on input fields. The hole grew faster than the codebase.` },
  { t: 'Where the holes are — by tag', body: two(D(tn(['72 → ' + THIEU + ' strings with no ring, by tag', ...Object.entries(THE).map(([t, k]) => `   ${t.padEnd(16)} ${String(k).padStart(3)}${['input', 'textarea', 'select', 'Command.Input'].includes(t) ? '   <- typing field' : ''}`)].join('\n'), { fs: 17, wrap: 60, title: LAB })),
    D(box(`${NHAP} typing fields`, 'input, textarea, select, Command.Input — exactly where keyboard users must know where they type. Tab through a three-field form and nothing lights up.', 'do2'),
      box('A div is an eyesore, an input is a blocker', `The ${THE.div} divs mostly hold <code>tabIndex</code> panels: ugly without a ring. An input with no ring makes the form unusable from the keyboard.`, 'lam'),
      box('"?" = helper or cva()', 'The class string lives in a helper away from its tag; the audit cannot tell which element it lands on.', 'xanh')), 'r55'),
    en: `By tag: ${NHAP} typing fields. A div without a ring is ugly; an input without a ring blocks keyboard users.` },
  { t: 'NEW — Tab pressed in a real Chromium', body: two(D(br('twc-09-4', 'sai', { url: 'classes as in the repo · Tab ×2', vp: 600, h: 180, w: 470, markIn: true }),
      br('twc-09-4', 'sua', { url: 'inputFocus, no offset colour · Tab ×2', vp: 600, h: 180, w: 470, markIn: true })),
    D(cmp(['page', 'focused element', 'ring Chromium computes'], [['as in repo', '#' + M('sai').id, vong('sai')], ['usual fix', '#' + M('sua').id, vong('sua')], ['full fix', '#' + M('sua2').id, vong('sua2')]], { hl: [1] }),
      box('As in the repo: nothing', 'Two real Tab presses land on the email field. Only a thin caret blinks inside; nothing marks where you are.', 'do2'),
      box('The usual fix: a WHITE band', '<code>ring-offset-2</code> paints the gap with <code>--tw-ring-offset-color</code>, default <b>#fff</b>. On the dark theme: a bright white stripe.', 'lam')), 'r46'),
    en: 'Tab pressed in Chromium. The repo version shows nothing. The usual fix shows a ring, but with a white band from the default ring offset colour.' },
  { t: 'Why outline-none gets typed — and the right pair', body: two(D(tsx(`// right — ${PT}% of the repo does this
<input className="outline-none focus-visible:ring-2
  focus-visible:ring-cat-ai-icon" />

// wrong — ${THIEU} strings, mostly inputs
<input className="w-full rounded-xl border px-3 py-2.5
  text-sm outline-none" />   // code-lab/su-co/page.tsx`, { sm: true })),
    D(box('Nobody is careless on purpose', 'The default ring is a 2px blue-ish frame that often fights the design. Removing it is fine — <b>only if a replacement follows in the same string</b>.', 'lam'),
      box('Rule of thumb in review', 'See <code>outline-none</code>? Look for a <code>focus</code> word right next to it. No pair, no merge.', 'xanh')), 'r55'),
    en: 'Removing the default ring is fine, only if a replacement follows in the same string. In review: no pair, no merge.' },
  { t: 'focus: vs focus-visible: — mouse vs keyboard, measured', body: two(D(br('twc-09-4', 'nut-chuot', { url: 'after a MOUSE click on the right button', vp: 600, h: 120, w: 520, markIn: true }),
      br('twc-09-4', 'nut-phim', { url: 't-nut.html · after TAB to the right button', vp: 600, h: 120, w: 520, markIn: true }),
      cmp(['', 'mouse click', 'Tab key'], [['focus:ring-2', 'ring', 'ring'], ['focus-visible:ring-2', M('chuot-b').shadow === 'none' ? '<b>no ring</b>' : 'ring', M('phim-b').shadow === 'none' ? 'no ring' : '<b>ring</b>']], { hl: [1] })),
    D(box('How the browser decides', ':focus-visible matches when the browser thinks the user needs to SEE focus: keyboard navigation, or any field you type into. A mouse click on a button does not.', 'lam'),
      tn(["$ grep -rhoE '(focus|focus-visible|focus-within):' src | count", ...BIEN.slice(0, 3)].join('\n'), { fs: 16, wrap: 60, title: KHO }),
      box('Not a defect, just unpolished', `${F} <code>focus:</code> vs ${FV} <code>focus-visible:</code>. An extra ring on mouse click hurts nobody; prefer focus-visible in new code.`, 'xanh')), 'r46'),
    en: 'focus draws a ring on mouse click too; focus-visible only when the keyboard needs it. Both are fine, focus-visible is finer.' },
  { t: 'ring-offset — the gap must match the background', body: two(D(br('twc-09-4', 'sua2', { url: 't-sua2.html · offset colour = page background', vp: 600, h: 220, w: 520, markIn: true }),
      box(`Only ${RO} uses in the repo`, 'ring-offset separates the ring from the element so it stands out against a same-coloured edge. Barely used — fine, it is polish, not a hole.', 'lam')),
    D(css(['/* what ring-offset-2 really paints (computed box-shadow) */', '/* usual fix: gap = default #fff */', ...sh('sua'), '/* full fix: gap = page background */', ...sh('sua2')].join('\n'), { sm: true }),
      box('But when you use it, set its colour', 'Tailwind 3 default offset colour is <b>#fff</b>. On a dark theme add <code>ring-offset-[color:var(--bg-primary)]</code> (the <code>color:</code> hint tells v3 this is a colour, not a width).', 'do2')), 'r46'),
    en: 'ring-offset paints the gap white by default. On a dark theme set its colour to the page background.' },
  { t: 'High-contrast mode — why v3 used a TRANSPARENT outline', body: two(D(br('twc-09-4', 'sai-hc', { url: 't-sai.html · forced-colors: active · Tab ×2', vp: 600, h: 290, w: 500, markIn: true }),
      box('Upgrade trap: Tailwind v4', 'v4 renamed the transparent version to <code>outline-hidden</code>; v4 <code>outline-none</code> is a real <code>outline-style: none</code>. Use the upgrade tool, not a hand rename.', 'do2')),
    D(box('Forced colours replace your colours', `Windows high-contrast mode (CSS <code>forced-colors: active</code>) repaints borders and outlines with system colours. The transparent outline becomes <b>${M('sai-hc').outline}</b> — visible.`, 'lam'),
      box('So v3 outline-none is a safety net', 'Users who rely on high contrast still see a ring. A hand-written <code>outline: none</code> removes it for them too.', 'xanh')), 'r55'),
    en: 'In high-contrast mode the transparent outline becomes visible. In Tailwind four the same class name means a real none, so upgrade with care.' },
  { t: `Fixing the ${THIEU} — three steps, zero blast radius`, body: two(D(tsx(`// frontend/src/lib/focus.ts — ONE shared mixin
export const inputFocus =
  'outline-none focus-visible:ring-2 ' +
  'focus-visible:ring-cat-ai-icon focus-visible:ring-offset-2 ' +
  'focus-visible:ring-offset-[color:var(--bg-primary)]';

<input className={cn('w-full rounded-xl border px-3', inputFocus)} />`, { sm: true })),
    D(steps([`One shared mixin — ring + offset + an offset COLOUR (no white band)`, `Patch the ${NHAP} typing fields first: unfocused look unchanged, nothing else touched`, 'Turn on a rule: regex on className with outline-none and NO focus word ⇒ error']),
      box('Why the floor works', `From the day the rule lands, ${THIEU} can only fall — like the CI floor of lesson 9.3.`, 'xanh')), 'r55'),
    en: 'Fix: one shared mixin with an offset colour, patch the typing fields first, then a rule so the number can only fall.' },
  { t: 'What the standard says — WCAG 2.2', body: two(D(cmp(['criterion', 'level', 'asks'], [['2.4.7 Focus Visible', 'AA', 'any keyboard focus has a VISIBLE indicator'], ['2.4.11 Focus Not Obscured', 'AA (new in 2.2)', 'the focused item is not hidden by sticky bars or popups'], ['2.4.13 Focus Appearance', 'AAA', 'indicator ≥ 2px perimeter, 3:1 contrast change']], { hl: [0] })),
    D(box(`The ${THIEU} fail 2.4.7`, 'Measured in Chromium: Tab lands on the field and no indicator appears. That is the exact failure the criterion describes.', 'do2'),
      box('Trap: "keyboard = blind users only"', 'Sore wrists, an iPad with a keyboard, a fast typist tabbing through a form — they all need the ring to keep their place.', 'lam')), 'r55'),
    en: 'WCAG two point four point seven asks for a visible focus indicator. The fields we measured fail exactly that.' },
  { t: 'Trap · in real life · at work', body: two(D(box('Trap', 'Testing only with a mouse. Every form "works" — until someone presses Tab. Ten seconds of Tab-Tab-Tab finds what no screenshot shows.', 'do2'),
      box('In real life', 'A car park with no "you are here" marker on the map. The map is right; you still cannot use it.', 'lam')),
    D(box('At work', 'Before merging a form: unplug the mouse (or just press Tab), walk every field, submit with Enter. Two minutes.', 'xanh'),
      box('Interview angle', '"How do you remove the default focus outline safely?" — replace it in the same class string with focus-visible, keep a transparent outline for forced colours.', 'lam')), 'r46'),
    en: 'The trap: testing only with a mouse. At work, press Tab through every form before merging.' },
  { t: 'When "nobody uses the keyboard" goes to court — Winn-Dixie, 2017', body: two(D(box('Gil v. Winn-Dixie (Florida, 2017)', 'A legally blind customer could not use the supermarket\'s site with his screen reader — coupons, pharmacy refills. It went to trial: the first ADA website case decided after a full trial in the US.', 'do2'),
      box('The order', 'The judge ordered the site to meet WCAG 2.0 level AA — which includes 2.4.7 Focus Visible. (An appeals court reversed it in 2021 — after four years of litigation, and the fix still had to be built.)', 'do2')),
    D(box('Same shape as this lesson', 'A site that works perfectly for the people who built it — mouse and eyes — and not at all for the people who did not.', 'lam'),
      box('Defence', 'Tab through every form in review, keep the regex rule in CI, and audit against WCAG 2.2 AA before launch — far cheaper than a court order.', 'xanh')), 'r46'),
    en: 'Gil versus Winn-Dixie, twenty seventeen: the first ADA website case decided after a full trial. The order: meet WCAG two point zero AA.' },
  { t: 'Key terms of this lesson', body: `<div style="display:flex;flex-wrap:wrap;gap:12px">${[
      kw('focus ring', 'where the next key press goes'), kw('outline-none (v3)', '2px transparent outline'), kw('focus-visible', 'ring only when focus must be seen'), kw('focus-within', 'parent lights up for a child'),
      kw('ring-offset', 'gap between element and ring'), kw('forced colors', 'high-contrast mode repaints outlines'), kw('WCAG 2.4.7', 'Focus Visible, level AA'), kw('shared mixin', 'one constant, appended via cn()'),
    ].join('')}</div>`, to: true,
    en: 'Key terms: focus ring, outline none, focus visible, focus within, ring offset, forced colors, WCAG two point four point seven, shared mixin.' },
  { t: 'Your turn — and what to keep', body: two(steps([
      'Run the audit on your repo: outline-none with no focus word in the same string',
      'Press Tab through your three busiest forms — note every field with no ring',
      `Add one ${c('inputFocus')} mixin (with an offset colour) and patch typing fields first`,
      'Add the regex rule; check high-contrast mode once',
    ]), box('Keep these', `<ul><li>Remove the ring only if you put one back</li><li>${NHAP} of ${THIEU} holes are typing fields</li><li>ring-offset defaults to white</li><li>v4 outline-none = real none</li></ul>`, 'lam'), ''),
    en: 'Your turn: audit, press Tab, add one mixin, add the rule. Remove the ring only if you put one back.' },
];
export const slides = lamDeck({ chuong: 'Chapter 9 — Accessibility on the real palette', bai: '9.4' }, S);
