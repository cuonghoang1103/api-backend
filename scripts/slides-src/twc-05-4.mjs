/*DU_LIEU*/
const DU_LIEU = {
 "t5-4:soat": "$ for a in fade-in slide-up slide-down float glow pulse-slow aurora-drift-slow aurora-drift-slower shimmer-sweep caret-blink scroll-cue-pulse reel-spin projector-pulse; do printf \"  animate-%-22s %4d\\n\" \"$a\" \"$(grep -rho \"animate-$a\\b\" src --include=\"*.tsx\" --include=\"*.css\" | wc -l)\"; done\n  animate-fade-in                   0\n  animate-slide-up                  0\n  animate-slide-down                0\n  animate-float                     0\n  animate-glow                      0\n  animate-pulse-slow                0\n  animate-aurora-drift-slow         5\n  animate-aurora-drift-slower       3\n  animate-shimmer-sweep             1\n  animate-caret-blink               0\n  animate-scroll-cue-pulse          0\n  animate-reel-spin                 2\n  animate-projector-pulse           2",
 "t5-4:chot": "$ grep -rhoE 'className=\"[^\"]*animate-(aurora|reel|projector)[^\"]*\"' src --include=\"*.tsx\" | while read -r line; do a=$(echo \"$line\" | grep -oE 'animate-[a-z-]+' | head -1); echo \"$line\" | grep -q 'motion-reduce:animate-none' && g=\"CO CHOT\" || g=\"-- KHONG CHOT\"; printf \"  %-28s %s\\n\" \"$a\" \"$g\"; done\n  animate-aurora-drift-slow    -- KHONG CHOT\n  animate-aurora-drift-slower  -- KHONG CHOT\n  animate-aurora-drift-slow    -- KHONG CHOT\n  animate-aurora-drift-slow    -- KHONG CHOT\n  animate-aurora-drift-slower  -- KHONG CHOT\n  animate-projector-pulse      -- KHONG CHOT",
 "t5-4:css": "$ grep -c \"prefers-reduced-motion\" src/app/globals.css\n14\n$ grep -n \"animate-aurora-drift-slow,\" src/app/globals.css\n2708: .animate-aurora-drift-slow,\n$ n=$(grep -n \"animate-aurora-drift-slow,\" src/app/globals.css | head -1 | cut -d: -f1); sed -n \"$((n-6)),$((n+10))p\" src/app/globals.css\n\n/* ── Reduced-motion fallback ────────────────────────────── */\n/* If the user has prefers-reduced-motion set, kill the\n * ambient drift + shimmer + caret pulse. The page stays\n * usable; it just stops moving. */\n@media (prefers-reduced-motion: reduce) {\n .animate-aurora-drift-slow,\n .animate-aurora-drift-slower,\n .shimmer-track::after,\n .scroll-cue,\n .hero-caret,\n .eyebrow-chip .dot,\n .noise-overlay::after,\n .film-grain::after,\n .animate-reel-spin,\n .animate-projector-pulse {\n animation: none !important;\n$ grep -rhoE \"motion-reduce:[a-z-]+\" src --include=\"*.tsx\" | wc -l\n23",
 "t5-4:gpu": "$ sed -n 172,173p tailwind.config.ts\n // transform-only animation so it stays GPU-friendly and\n // never causes layout thrash. The blobs are positioned\n$ grep -n \"auroraDrift1: {\" -A4 tailwind.config.ts; grep -n '\"aurora-drift-slow\"' tailwind.config.ts\n175: auroraDrift1: {\n176- \"0%, 100%\": { transform: \"translate3d(0, 0, 0) scale(1)\" },\n177- \"33%\": { transform: \"translate3d(8%, -4%, 0) scale(1.08)\" },\n178- \"66%\": { transform: \"translate3d(-6%, 6%, 0) scale(0.95)\" },\n179- },\n139: \"aurora-drift-slow\": \"auroraDrift1 44s ease-in-out infinite\",",
 "t5-4:kf3": "$ npx tailwindcss -c k.config.js -i in.css -o k.css 2>&1 | tail -1; grep -oE \"@keyframes [A-Za-z0-9]+|^\\.animate-[a-z-]+\" k.css | tr '\\n' ' '; echo\nDone in 144ms.\n@keyframes auroraDrift1 .animate-aurora-drift-slow ",
 "t5-4:file:a.html": "<div class=\"animate-aurora-drift-slow\"></div>\n",
 "t5-4:file:k.config.js": "module.exports = { content: ['./a.html'], corePlugins: { preflight: false },\n  theme: { extend: {\n    keyframes: { auroraDrift1: { '0%,100%': { transform: 'translate3d(0,0,0)' }, '50%': { transform: 'translate3d(8%,-4%,0)' } },\n                 fadeIn: { from: { opacity: '0' }, to: { opacity: '1' } } },\n    animation: { 'aurora-drift-slow': 'auroraDrift1 44s ease-in-out infinite', 'fade-in': 'fadeIn .3s ease-out' } } } };\n",
 "t5-4:file:in.css": "@import \"tailwindcss/utilities.css\" source(none);\n@source \"./a.html\";\n@import \"tailwindcss/theme.css\";\n@theme {\n  --animate-aurora-drift-slow: auroraDrift1 44s ease-in-out infinite;\n  --animate-fade-in: fadeIn .3s ease-out;\n  @keyframes auroraDrift1 { 0%,100% { transform: translate3d(0,0,0) } 50% { transform: translate3d(8%,-4%,0) } }\n  @keyframes fadeIn { from { opacity: 0 } to { opacity: 1 } }\n}\n",
 "t5-4:kf4": "$ npx @tailwindcss/cli -i in.css -o k.css 2>&1 | tail -1; grep -oE \"@keyframes [A-Za-z0-9]+|^\\.animate-[a-z-]+\" k.css | tr '\\n' ' '; echo\nDone in 58ms\n.animate-aurora-drift-slow @keyframes auroraDrift1 ",
 "t5-4:rm": "$ npx tailwindcss -c rm.config.js -i in.css -o rm.css 2>&1 | tail -1; head -3 chot.css; echo \"  … (chép NGUYÊN khối từ globals.css, $(wc -l < chot.css) dòng)\"\nDone in 144ms.\n@media (prefers-reduced-motion: reduce) {\n .animate-aurora-drift-slow,\n .animate-aurora-drift-slower,\n  … (chép NGUYÊN khối từ globals.css, 14 dòng)",
 "t5-4:file:rm.html": "<!doctype html><html><head><meta charset=\"utf-8\"><link rel=\"stylesheet\" href=\"rm.css\"><link rel=\"stylesheet\" href=\"chot.css\"></head><body>\n<div id=\"tran\" class=\"animate-aurora-drift-slow\">không chốt ở thẻ</div>\n<div id=\"bien\" class=\"animate-fade-in motion-reduce:animate-none\">biến thể motion-reduce:</div>\n<div id=\"khong\" class=\"animate-fade-in\">không chốt nào</div>\n</body></html>\n",
 "t5-4:file:rm.config.js": "const k = require('./k.config.js'); module.exports = { ...k, content: ['./rm.html'] };\n",
 "t5-4:gpu2": "",
 "t5-4:file:trai.html": "<!doctype html><style>body{margin:0}#x{position:absolute;width:80px;height:80px;background:#0891b2;animation:m 1s linear infinite}@keyframes m{from{left:0}to{left:400px}}</style><div id=\"x\"></div>\n",
 "t5-4:file:bien.html": "<!doctype html><style>body{margin:0}#x{position:absolute;width:80px;height:80px;background:#0891b2;animation:m 1s linear infinite}@keyframes m{from{transform:translateX(0)}to{transform:translateX(400px)}}</style><div id=\"x\"></div>\n",
 "rm:no-preference": {
  "tran": "auroraDrift1",
  "bien": "fadeIn",
  "khong": "fadeIn"
 },
 "rm:reduce": {
  "tran": "none",
  "bien": "none",
  "khong": "fadeIn"
 },
 "gpu:trai": {
  "LayoutCount": 120,
  "RecalcStyleCount": 120,
  "LayoutMs": 4.5
 },
 "gpu:bien": {
  "LayoutCount": 0,
  "RecalcStyleCount": 0,
  "LayoutMs": 0
 }
};
/*HET_DU_LIEU*/
import { lamDeck, tsx, css, tn, box, two, steps, kw, c, cmp, meter, path } from './_twc-en.mjs';

export const deck = { key: 'twc-05-4', code: 'TWC 5.4', title: 'Animations, and a measurement that LIED', sub: 'Chapter 5 · Lesson 5.4' };
const O = (k) => { const v = DU_LIEU[`t5-4:${k}`]; if (v === undefined) throw new Error('thiếu ' + k); return v; };
const M = (k) => { const v = DU_LIEU[k]; if (!v) throw new Error('thiếu đo ' + k); return v; };
const D = (...a) => `<div>${a.join('')}</div>`;
const doan = (k, dau) => { const ls = O(k).split('\n'); const i = ls.findIndex((l) => l.startsWith('$ ') && l.includes(dau)); if (i < 0) throw new Error('không thấy ' + dau + ' trong ' + k); const r = []; for (let j = i + 1; j < ls.length && !ls[j].startsWith('$ '); j++) r.push(ls[j]); return r; };
const KHO = 'frontend/ of cuongthai.com · 17/11/2026 (real)', V3 = 'terminal — home lab · Node 22.22.2 · Tailwind 3.4.19 (real)', V4 = 'terminal — home lab · Tailwind 4.3.5 (real)';
const trim = (ls) => ls.filter((l) => !/^Done in/.test(l));

// ── số đo (chạy thật t5-4 + do-54.mjs · kho f2839bbe6 · Chromium · máy nhà 17/11/2026)
const SOAT = doan('soat', 'for a in'); const so = SOAT.map((l) => { const m = l.trim().match(/^animate-(\S+)\s+(\d+)/); return [m[1], +m[2]]; });
const nDung = so.filter(([, n]) => n > 0).length, nKhong = so.length - nDung;
const CHOT = doan('chot', 'grep -rhoE'), NPRM = doan('css', 'grep -c')[0], DONG = doan('css', 'grep -n "animate-aurora')[0].split(':')[0], KHOI = doan('css', 'sed -n'), NBT = doan('css', 'motion-reduce:')[0];
const GPU = doan('gpu', 'sed -n 172'), KF = doan('gpu', 'auroraDrift1: {');
const K3 = trim(doan('kf3', 'npx tailwindcss'))[0], K4 = trim(doan('kf4', 'npx @tailwindcss'))[0];
const RM0 = M('rm:no-preference'), RM1 = M('rm:reduce'), GT = M('gpu:trai'), GB = M('gpu:bien');
if (so.length !== 13 || CHOT.length !== 6 || !CHOT.every((l) => l.includes('KHONG CHOT'))) throw new Error('soát đổi');
if (K3.includes('fadeIn') || K4.includes('fadeIn') || !K3.includes('auroraDrift1')) throw new Error('keyframes đổi');
if (RM1.tran !== 'none' || RM1.khong !== 'fadeIn' || GB.LayoutCount !== 0 || GT.LayoutCount < 50) throw new Error('Chromium đổi');

export const S = [
  { cover: true, nhan: 'Chapter 5 · Lesson 5.4', t: 'Animations,<br>and a measurement that LIED', sub: 'Two halves: an honest audit of thirteen custom animations — and a false alarm the audit itself produced, kept intact because the mistake teaches more than the finding',
    en: 'Lesson five point four has two halves: an honest audit of thirteen custom animations, and a false alarm the audit itself produced. The mistake is kept intact, because it teaches more than the finding.' },
  { t: 'What you will take away from this lesson', to: true, giua: true, body: `<ul>
    <li>The pair: <code>keyframes</code> = the motion, <code>animation</code> = its timing</li>
    <li>The GPU rule, measured in Chromium: <code>left</code> = <b>${GT.LayoutCount}</b> layouts in 2 s, <code>transform</code> = <b>${GB.LayoutCount}</b></li>
    <li>The audit: 13 declared, <b>${nDung}</b> used</li>
    <li>The measurement that lied: 6 of 6 "unguarded" — all guarded, by CSS</li>
    <li>Two guard mechanisms; list them all <b>before</b> reporting "not handled"</li></ul>`,
    en: `Five takeaways: keyframes and animation as a pair; the GPU rule measured in Chromium, ${GT.LayoutCount} layouts versus zero; the audit, thirteen declared and ${nDung} used; the measurement that lied; and the habit of listing every mechanism before reporting that something is not handled.` },
  { t: 'The pair: keyframes + animation', body: two(D(tn(['$ grep -n "auroraDrift1: {" -A4 tailwind.config.ts; grep -n \'"aurora-drift-slow"\' …', ...KF].join('\n'), { fs: 15, wrap: 64, title: KHO }),
      tn(['$ sed -n 172,173p tailwind.config.ts', ...GPU].join('\n'), { fs: 15, wrap: 64, title: KHO })),
    D(cmp(['key', 'defines', 'example'], [['<code>keyframes</code>', 'the MOTION — what changes at 0%, 33%, 66%…', '<code>auroraDrift1</code>'], ['<code>animation</code>', 'a named TIMING of it — duration, easing, repeat', '<code>aurora-drift-slow</code> = 44s ease-in-out infinite']]),
      box('Always both', 'A custom animation needs two config keys. One motion can have several timings: <code>auroraDrift1</code> slow, <code>auroraDrift2</code> slower.', 'lam'),
      box('The config\'s own comment', '"transform-only … GPU-friendly and never causes layout thrash" — the most important rule of web animation. Next slide measures it.', 'xanh')), 'r46'),
    en: 'The pair. keyframes defines the motion: what changes at zero, thirty-three and sixty-six percent. animation names one timing of it: forty-four seconds, ease in out, forever. A custom animation always needs both keys. And the config\'s own comment states the most important rule: transform only.' },
  { t: 'The GPU rule — measured in Chromium', body: two(D(path([{ t: 'Style', s: 'recalc' }, { t: 'Layout', s: 'geometry', mau: '#dc2626' }, { t: 'Paint', s: 'pixels' }, { t: 'Composite', s: 'GPU layers', on: true }], { w: 560, h: 150, fs: 15 }),
      css(`/* trai.html — animates a LAYOUT property */
@keyframes m { from { left: 0 } to { left: 400px } }
/* bien.html — animates a COMPOSITED property */
@keyframes m { from { transform: translateX(0) }
               to   { transform: translateX(400px) } }`, { sm: true })),
    D(meter([['left · layouts / 2 s', GT.LayoutCount, '#dc2626'], ['transform · layouts / 2 s', GB.LayoutCount, '#16a34a']], { w: 520, nhan: 230, don: '', fs: 17 }),
      cmp(['animated property', 'LayoutCount', 'RecalcStyle', 'layout time'], [['<code>left</code>', `<b>${GT.LayoutCount}</b>`, GT.RecalcStyleCount, `${GT.LayoutMs} ms`], ['<code>transform</code>', `<b>${GB.LayoutCount}</b>`, GB.RecalcStyleCount, `${GB.LayoutMs} ms`]], { hl: [1] }),
      box('Read it', 'Two seconds at 60 fps: animating <code>left</code> re-runs layout on EVERY frame. <code>transform</code> skips layout and paint and is moved by the compositor. One box costs little; a page of them, on a cheap phone, is jank.', 'lam')), 'r46'),
    en: `The GPU rule, measured with Chromium's performance counters over two seconds. Animating left re-ran layout ${GT.LayoutCount} times, every frame. Animating transform: zero layouts, zero style recalculations, because the compositor moves the layer. One box is cheap; a page of them on a cheap phone is jank.` },
  { t: `The audit: thirteen declared, ${nDung} used`, body: two(D(tn(['$ for a in fade-in … projector-pulse; do', '    printf … "$(grep -rho "animate-$a\\b" src --include="*.tsx" --include="*.css" | wc -l)"; done', ...SOAT].join('\n'), { fs: 14, wrap: 64, title: KHO })),
    D(meter(so.filter(([, n]) => n > 0).map(([k, n]) => [k, n, '#0891b2']).concat([[`${nKhong} others`, 0, '#dc2626']]), { w: 520, nhan: 230, don: '', fs: 16, rh: 32 }),
      box(`${nKhong} of 13 used zero times`, 'Same accumulation lesson 5.2 found in colours. The six generic ones — <code>fade-in</code>, <code>slide-up</code>, <code>slide-down</code>, <code>float</code>, <code>glow</code>, <code>pulse-slow</code> — look like a starter kit added at scaffolding and never adopted.', 'do2'),
      box('Re-measured', 'August 2026: 4 used. Today <code>shimmer-sweep</code> has 1 use — 5 used, 8 at zero.', 'lam')), 'r46'),
    en: `The audit. Thirteen animations declared; today ${nDung} are used and ${nKhong} are used zero times. The six generic ones look like a starter kit added when the project was created and never adopted. In August four were used; shimmer sweep has gained one use since.` },
  { t: 'The measurement that LIED', body: two(D(tn(["$ grep -rhoE 'className=\"[^\"]*animate-(aurora|reel|projector)[^\"]*\"' src … | while read -r line; do", "    … grep -q 'motion-reduce:animate-none' && g=\"CO CHOT\" || g=\"-- KHONG CHOT\" …; done", ...CHOT].join('\n'), { fs: 15, wrap: 64, title: KHO })),
    D(box('What it seemed to say', 'Six of six uses carry no <code>motion-reduce:</code> guard. A 44-second infinite drift with no reduced-motion handling — a real accessibility defect…', 'do2'),
      box('…and I nearly wrote it up', 'The check looked for the <b>variant</b> only. That is ONE of TWO ways to guard an animation. The other is a plain CSS media query targeting the <b>class</b>.', 'lam')), 'r64'),
    en: 'The measurement that lied. A grep checks the six uses of the long animations for a motion-reduce guard: six of six, no guard. A forty-four second infinite drift with no reduced-motion handling looks like a real defect. But the check looked for only one of two possible mechanisms.' },
  { t: 'The second mechanism — in globals.css', body: two(D(tn(['$ grep -c "prefers-reduced-motion" src/app/globals.css', NPRM, `$ sed -n … src/app/globals.css   # around line ${DONG}`, ...KHOI].join('\n'), { fs: 14, wrap: 64, title: KHO })),
    D(box(`${NPRM} reduced-motion blocks`, `Line ${DONG} names every animation in use — <code>aurora-drift-slow</code>, <code>-slower</code>, <code>reel-spin</code>, <code>projector-pulse</code> — and sets <code>animation: none !important</code>. It names each class once and covers every use.`, 'xanh'),
      box('This repo does it RIGHT', 'The audit reported a defect that does not exist. A false alarm in an audit is worse than no audit: it manufactures work.', 'do2')), 'r64'),
    en: `The second mechanism lives in globals dot css. ${NPRM} reduced-motion blocks; the one at line ${DONG} names every animation in use and sets animation none, important. The repo does it right. The audit reported a defect that does not exist, and a false finding manufactures work.` },
  { t: 'Proof in Chromium: emulate "reduce motion"', body: two(D(cmp(['element', 'guard', 'normal', 'reduce'], [['<code>#tran</code>', 'CSS block', RM0.tran, `<b>${RM1.tran}</b> ✓`], ['<code>#bien</code>', 'variant', RM0.bien, `<b>${RM1.bien}</b> ✓`], ['<code>#khong</code>', 'none', RM0.khong, `<b>${RM1.khong}</b> ✗`]], { hl: [0] }),
      css(`#tran  class="animate-aurora-drift-slow"
       + the block copied from globals.css
#bien  class="animate-fade-in motion-reduce:animate-none"
#khong class="animate-fade-in"`, { sm: true })),
    D(box('How the test ran', 'Playwright opened the page twice with <code>reducedMotion: \'no-preference\'</code> and <code>\'reduce\'</code> and read <code>getComputedStyle(el).animationName</code>.', 'lam'),
      box('Both mechanisms work', 'The element with NO guard keeps moving. The grep would have flagged the first element — which is correctly guarded.', 'xanh'),
      box('Do it yourself', 'Chrome DevTools → ⋮ → More tools → Rendering → "Emulate CSS media feature prefers-reduced-motion: reduce". No OS setting needed.', '')), 'r64'),
    en: `The proof in Chromium. With reduce motion emulated, the element guarded only by the CSS block stops: animation name ${RM1.tran}. The element with the variant stops too. Only the element with no guard keeps moving. The grep would have flagged the first one, which was guarded all along.` },
  { t: 'Two guard mechanisms — and which fits when', body: two(cmp(['', 'CSS media query, per CLASS', '<code>motion-reduce:</code> variant'], [['covers', 'every use, forever — including future ones', 'only the element that has it'], ['can be forgotten at a call site?', '<b>no</b>', 'yes — the fifth use, six months later'], ['visible from JSX?', '<b>no</b> — this is what tripped the audit', 'yes — self-documenting, greppable'], ['in this repo', `${NPRM} blocks`, `${NBT} variants`]], { hl: [1] }),
    D(box('Using both is fine', 'The failure mode to avoid is using NEITHER. The way to check is to search for BOTH.', 'xanh'),
      box('Who needs this setting', 'Reduce-motion exists for vestibular disorders, not taste. WCAG 2.3.3 makes non-essential motion from interaction something users can turn off.', 'lam')), 'r64'),
    en: `Two mechanisms. A CSS media query per class covers every use forever and cannot be forgotten, but is invisible from JSX. The motion-reduce variant is visible and greppable, but must be repeated at every use. This repo uses both: ${NPRM} blocks and ${NBT} variants. Avoid using neither.` },
  { t: 'The lesson: list the mechanisms BEFORE you report', body: two(steps(['Before "X is not handled": list every way X CAN be handled', 'Check each — here: the variant AND the CSS media query', 'Only then report — with the mechanism you found or the ones you ruled out', 'Re-run the check in the real browser when you can']),
    D(box('Same shape elsewhere', '"No auth on this route" — checked the decorator, missed the middleware. "No index" — checked the migration, missed the ORM model. One mechanism checked ⇒ false alarms.', 'lam'),
      box('Why it matters', 'A false alarm is worse than no audit: it manufactures work, and if acted on it adds noise to the code.', 'do2')), 'r46'),
    en: 'The lesson: before reporting that X is not handled, list every way X can be handled, check each one, and only then report. The same shape appears everywhere: no auth on a route, when the check looked at the decorator and missed the middleware. One mechanism checked means false alarms.' },
  { t: 'Do unused keyframes ship? Measured', body: two(D(tn(['$ npx tailwindcss -c k.config.js …   # declares auroraDrift1 + fadeIn, uses ONLY aurora', K3].join('\n'), { fs: 15, wrap: 58, title: V3 }),
      tn(['$ npx @tailwindcss/cli -i in.css …   # same, in @theme', K4].join('\n'), { fs: 15, wrap: 58, title: V4 })),
    D(box('Common belief: "unused @keyframes ship in every bundle"', 'Measured: <b>false</b> for config keyframes. Tailwind 3 and 4 both emit <code>@keyframes auroraDrift1</code> only because <code>animate-aurora-drift-slow</code> is used; <code>fadeIn</code> is not in the output. (Keyframes written by hand in a CSS file do ship.)', 'do2'),
      box('What stays true: they MISLEAD', 'Someone finding <code>animate-fade-in</code> in the config reasonably assumes it is the house entrance animation — and revives an entry dead for nine months.', 'lam'),
      box('Delete — but search the bare keyframe name first', 'An animation can be referenced from a <code>style</code> attribute or an <code>animation:</code> shorthand: <code>grep -rn auroraDrift1</code> before removing anything.', 'xanh')), 'r46'),
    en: 'The pruning question, and a common belief measured: unused keyframes ship in every bundle. Measured in Tailwind three and four: false for config keyframes. Only the used one is emitted. What stays true: unused entries mislead the next developer. Delete them, but search the bare keyframe name first.' },
  { t: 'The trap: adding a guard because the audit said so', body: two(D(css(`/* already guarded by globals.css line ${DONG} … */
<div class="animate-aurora-drift-slow
            motion-reduce:animate-none">   /* ← redundant */`, { sm: true }),
      box('Harmless in effect', 'Six elements would gain a variant on top of a CSS rule that already does it.', 'lam')),
    D(box('Harmful as a signal', 'The next reader sees the variant on some uses and not others — and concludes the bare ones are <b>bugs</b>. A wrong audit does not stay quiet; it spreads into the code as noise.', 'do2'),
      box('Rule', 'Act on an audit only after the finding is reproduced in the real environment (here: Chromium with reduced motion).', 'xanh')), ''),
    en: 'The trap: adding a guard because the audit said so. Six elements would get a redundant variant on top of a CSS rule that already works. Harmless in effect, harmful as a signal: the next reader sees the variant on some uses and concludes the others are bugs. Reproduce before you act.' },
  { t: 'In real life — and a real incident', body: two(D(box('Every day', 'A safety inspector checks a building for <b>smoke detectors</b> and writes "no fire protection" — the building has a <b>sprinkler system</b> in the ceiling. One mechanism checked; the report is wrong and expensive.', 'lam'),
      box('At work', 'An accessibility ticket says "no reduced-motion support". Before coding, search both <code>motion-reduce:</code> and <code>prefers-reduced-motion</code>, then test with DevTools → Rendering → Emulate CSS prefers-reduced-motion.', 'xanh')),
    D(box('Real incident: iOS 7 (2013)', 'Apple\'s iOS 7 shipped with parallax wallpaper and big zoom transitions. Users with vestibular disorders reported nausea and dizziness. iOS 7.0.3 (October 2013) made <b>Settings → Accessibility → Reduce Motion</b> switch the zoom transitions off too — the setting that <code>prefers-reduced-motion</code> reads today.', 'do2'),
      box('What it teaches', 'Motion is not decoration for everyone. Long, infinite, large-area drifts (like the 44 s aurora) are exactly what the setting exists for — which is why this repo guards them.', 'xanh')), 'r46'),
    en: 'In real life: an inspector checks for smoke detectors, misses the sprinklers, and writes no fire protection. The real incident: iOS seven in twenty thirteen shipped big parallax and zoom motion; users with vestibular disorders felt sick, and a month later an update made Reduce Motion switch the zooms off too. That setting is what prefers-reduced-motion reads.' },
  { t: 'Key terms of this lesson', body: `<div style="display:flex;flex-wrap:wrap;gap:12px">${[
      kw('keyframes', 'the motion'), kw('animation', 'a named timing of it'), kw('composited property', 'transform, opacity — no layout'), kw('layout thrash', 'layout re-run every frame'),
      kw('prefers-reduced-motion', 'the OS setting, read by CSS'), kw('motion-reduce:', 'the Tailwind variant'), kw('false alarm', '= false positive: "not handled" that is handled'), kw('list the mechanisms', 'before you report'),
    ].join('')}</div>`, to: true,
    en: 'Key terms: keyframes; animation; composited property; layout thrash; prefers-reduced-motion; the motion-reduce variant; false alarm, also called false positive; and listing the mechanisms before you report.' },
  { t: 'Your turn — and what to keep', body: two(steps([
      'Audit your animations: declared vs used (the loop)',
      `Search BOTH guards: ${c('motion-reduce:')} and ${c('prefers-reduced-motion')}`,
      'DevTools → Rendering → emulate reduced motion; watch every moving thing',
      'Find one animation of left/top/width; rewrite it with transform; compare in the Performance panel',
    ]), box('Keep these', '<ul><li>keyframes + animation, always a pair</li><li>Animate transform and opacity only</li><li>Guard long/infinite motion — CSS block or variant</li><li>List every mechanism before reporting "not handled"</li></ul>', 'lam'), ''),
    en: 'Your turn: audit declared versus used animations, search both guard mechanisms, emulate reduced motion in DevTools, and rewrite one layout animation with transform. Keep: animate transform and opacity; guard long motion; list every mechanism before reporting.' },
];
export const slides = lamDeck({ chuong: 'Chapter 5 — Configuration: extend, replace, and what it costs', bai: '5.4' }, S);
