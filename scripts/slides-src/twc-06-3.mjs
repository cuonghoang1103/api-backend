/**
 * twc-06-3 — Tailwind CSS · Chương 6 · Bài 6.3 "197 cái biến SỐNG ở đâu" (bài web tw-6-3-cau-truc). Soạn máy nhà 18/11/2026 (bu1).
 * Số đo THẬT: scratchpad/twc/demo/t6-3.txt (globals.css + themeLogic.ts THẬT của kho f2839bbe6) + do-63.mjs (Chromium 5 trạng thái) — đóng băng bằng dong.mjs.
 */
/*DU_LIEU*/
const DU_LIEU = {
 "t6-3:khoi": "$ python3 khoi.py ../kho/src/app/globals.css\n239 khai bao bien (--x:) trong 17 khoi\n    46  :root  (dong 9)\n    44  html.theme-dark  (dong 87)\n    23  html.light  (dong 139)\n    23  .force-dark  (dong 827)\n    17  .bg-\\[\\#2a0d0d\\]  (dong 461)\n    16  .landing-root  (dong 4314)\n:root 46 · theme-dark 44 · light 23\nco o :root, KHONG doi o theme-dark: --font-fraunces --font-nunito\nCHI co o theme-dark (thieu :root): (khong)\nhtml.light lap lai :root: 23 / 23",
 "t6-3:file:khoi.py": "# khoi.py — doc globals.css THAT: dem bien theo khoi selector (do sau ngoac), so sanh 3 khoi chinh\nimport re, sys, collections\nsrc = open(sys.argv[1], encoding='utf-8').read().split('\\n')\nkhoi, ngan, sel = collections.OrderedDict(), [], None\nfor i, l in enumerate(src, 1):\n    s = re.sub(r'/\\*.*?\\*/', '', l)\n    m = re.match(r'^\\s*([^{}@][^{}]*?)\\s*\\{\\s*$', s)\n    if m: ngan.append((m.group(1).strip(), i))\n    elif '{' in s and '}' not in s: ngan.append(('@' + s.strip()[:30], i))\n    v = re.match(r'^\\s*(--[a-z0-9-]+)\\s*:', s)\n    if v and ngan:\n        k = f'{ngan[-1][0]}  (dong {ngan[-1][1]})'\n        khoi.setdefault(k, []).append(v.group(1))\n    if '}' in s and '{' not in s and ngan: ngan.pop()\ntong = sum(len(v) for v in khoi.values())\nprint(f'{tong} khai bao bien (--x:) trong {len(khoi)} khoi')\nfor k, v in sorted(khoi.items(), key=lambda kv: -len(kv[1]))[:6]: print(f'  {len(v):4d}  {k}')\nchinh = {}\nfor k, v in khoi.items():\n    ten = k.split('  ')[0]\n    if ten in (':root', 'html.theme-dark', 'html.light') and len(v) > len(chinh.get(ten, [])): chinh[ten] = v\nR, D, L = (set(chinh.get(x, [])) for x in (':root', 'html.theme-dark', 'html.light'))\nprint(f':root {len(R)} · theme-dark {len(D)} · light {len(L)}')\nprint('co o :root, KHONG doi o theme-dark:', ' '.join(sorted(R - D)) or '(khong)')\nprint('CHI co o theme-dark (thieu :root):', ' '.join(sorted(D - R)) or '(khong)')\nprint('html.light lap lai :root:', len(L & R), '/', len(L))\n",
 "t6-3:ten": "$ sed -n '/^  :root {/,/^  }/p' src/app/globals.css | grep -oE '^\\s*--[a-z0-9-]+' | tr -d ' ' | tr '\\n' ' ' | fold -s -w 100\n--bg-primary --bg-card --bg-surface --bg-surface-hover --bg-surface-active --bg-overlay --bg-glass \n--border-color --border-light --border-light-hover --text-primary --text-secondary --text-muted \n--accent-color --accent-hover --shadow-sm --shadow-md --shadow-lg --shadow-xl --tone-amber \n--tone-violet --tone-red --tone-blue --font-nunito --font-fraunces --cat-alphabet-bg \n--cat-alphabet-fg --cat-alphabet-icon --cat-vocab-bg --cat-vocab-fg --cat-vocab-icon \n--cat-grammar-bg --cat-grammar-fg --cat-grammar-icon --cat-listening-bg --cat-listening-fg \n--cat-listening-icon --cat-speaking-bg --cat-speaking-fg --cat-speaking-icon --cat-reading-bg \n--cat-reading-fg --cat-reading-icon --cat-ai-bg --cat-ai-fg --cat-ai-icon --app-bottom-nav-h \n--app-chrome-bottom --app-nav-h ",
 "t6-3:phoi": "$ echo \"bien phoi qua config: $(grep -oE 'var\\(--[a-z0-9-]+\\)' tailwind.config.ts | sort -u | wc -l) (text: 3, cat: 21, tone: dung chuoi ghep)\"; echo \"bien voi toi qua ngoac [var(--x)]: $(grep -rhoE '\\[var\\(--[a-z0-9-]+\\)' src --include=*.tsx | sort -u | wc -l) bien khac nhau, $(grep -rhoE '\\[var\\(--[a-z0-9-]+\\)' src --include=*.tsx | wc -l) lan\"; echo \"bg-[var(--bg-card)]: $(grep -rhoE 'bg-\\[var\\(--bg-card\\)\\]' src --include=*.tsx | wc -l) lan\"\nbien phoi qua config: 30 (text: 3, cat: 21, tone: dung chuoi ghep)\nbien voi toi qua ngoac [var(--x)]: 127 bien khac nhau, 13015 lan\nbg-[var(--bg-card)]: 252 lan",
 "t6-3:boot": "$ ./tsx boot.mts\nDEFAULT_THEME_PREFERENCE = \"dark\"\ntry{var h=document.documentElement,p=localStorage.getItem('theme');\nif(p!=='light'&&p!=='system')p='dark';\nvar r=p==='system'?(window.matchMedia&&window.matchMedia('(prefers-color-scheme: dark)').matches?'dark':'light'):p;\nh.classList.add(r==='light'?'light':'theme-dark');\nh.setAttribute('data-theme-pref',p)}catch(e){document.documentElement.classList.add('theme-dark')}",
 "t6-3:file:boot.mts": "import { THEME_BOOT_SCRIPT, DEFAULT_THEME_PREFERENCE } from './kho/src/context/themeLogic.ts';\nconsole.log('DEFAULT_THEME_PREFERENCE =', JSON.stringify(DEFAULT_THEME_PREFERENCE));\nconsole.log(THEME_BOOT_SCRIPT.replace(/;/g, ';\\n'));\n",
 "t6-3:trang": "$ python3 tach.py ../kho/src/app/globals.css\n149 dong -> 113 bien",
 "t6-3:file:tach.py": "# tach.py — chep NGUYEN 3 khoi :root / html.theme-dark / html.light (dong 9..168) cua globals.css that ra vars.css\nimport sys\nsrc = open(sys.argv[1], encoding='utf-8').read().split('\\n')\nout, sau, ghi = [], 0, False\nfor l in src[8:]:\n    if not ghi and l.strip() in (':root {', 'html.theme-dark {', 'html.light {'): ghi = True\n    if ghi: out.append(l); sau += l.count('{') - l.count('}')\n    if ghi and sau == 0: ghi = False\n    if l.strip() == 'html {': break\nopen('vars.css', 'w').write('\\n'.join(out) + '\\n'); print(len(out), 'dong ->', sum(1 for l in out if l.strip().startswith('--')), 'bien')\n",
 "t6-3:file:t.html": "<!doctype html><html><head><meta charset=\"utf-8\"><link rel=\"stylesheet\" href=\"vars.css\"><style>\n  body { margin: 0; padding: 16px; background: var(--bg-primary); color: var(--text-primary); font: 17px system-ui, sans-serif; }\n  .the { background: var(--bg-card); border: 2px solid var(--border-color); border-radius: 14px; padding: 14px 18px; box-shadow: var(--shadow-md); }\n  .phu { color: var(--text-secondary); } .chip { display: inline-block; margin-top: 8px; padding: 3px 10px; border-radius: 8px; background: var(--chip-moi); color: var(--text-primary); }\n  html.theme-dark { --chip-moi: #4338ca; }  /* bien MOI chi them o khoi toi — quen :root */\n</style></head><body>\n  <script src=\"boot.js\"></script>\n  <div class=\"the\"><b id=\"h\">Bài 6.3 · globals.css thật</b><div class=\"phu\" id=\"p\">html class = <span id=\"cls\"></span> · pref = <span id=\"pref\"></span></div>\n  <span class=\"chip\" id=\"chip\">--chip-moi chỉ có ở theme-dark</span></div>\n  <script>document.getElementById('cls').textContent = document.documentElement.className || '(trống)'; document.getElementById('pref').textContent = document.documentElement.getAttribute('data-theme-pref') || '(không)';</script>\n</body></html>\n",
 "do-63:jstat": {
  "cls": "(trống)",
  "pref": null,
  "nen": "rgb(240, 242, 245)",
  "the": "rgb(255, 255, 255)",
  "chu": "rgb(5, 5, 5)",
  "chip": "rgba(0, 0, 0, 0)",
  "canh": "js:tắt · localStorage.theme=(trống) · OS sáng"
 },
 "do-63:macdinh": {
  "cls": "theme-dark",
  "pref": "dark",
  "nen": "rgb(24, 25, 26)",
  "the": "rgb(36, 37, 38)",
  "chu": "rgb(228, 230, 235)",
  "chip": "rgb(67, 56, 202)",
  "canh": "js:bật · localStorage.theme=(trống) · OS sáng"
 },
 "do-63:light": {
  "cls": "light",
  "pref": "light",
  "nen": "rgb(240, 242, 245)",
  "the": "rgb(255, 255, 255)",
  "chu": "rgb(5, 5, 5)",
  "chip": "rgba(0, 0, 0, 0)",
  "canh": "js:bật · localStorage.theme=light · OS tối"
 },
 "do-63:sys-sang": {
  "cls": "light",
  "pref": "system",
  "nen": "rgb(240, 242, 245)",
  "the": "rgb(255, 255, 255)",
  "chu": "rgb(5, 5, 5)",
  "chip": "rgba(0, 0, 0, 0)",
  "canh": "js:bật · localStorage.theme=system · OS sáng"
 },
 "do-63:sys-toi": {
  "cls": "theme-dark",
  "pref": "system",
  "nen": "rgb(24, 25, 26)",
  "the": "rgb(36, 37, 38)",
  "chu": "rgb(228, 230, 235)",
  "chip": "rgb(67, 56, 202)",
  "canh": "js:bật · localStorage.theme=system · OS tối"
 }
};
/*HET_DU_LIEU*/
import { lamDeck, tsx, css, tn, br, box, two, steps, kw, c, cmp, meter } from './_twc-en.mjs';

export const deck = { key: 'twc-06-3', code: 'TWC 6.3', title: 'Where the variables live', sub: 'Chapter 6 · Lesson 6.3' };
const O = (k) => { const v = DU_LIEU[`t6-3:${k}`]; if (v === undefined) throw new Error('thiếu ' + k); return v; };
const Q = (k) => { const v = DU_LIEU[`do-63:${k}`]; if (!v) throw new Error('thiếu đo ' + k); return v; };
const D = (...a) => `<div>${a.join('')}</div>`;
const doan = (k, dau) => { const ls = O(k).split('\n'); const i = ls.findIndex((l) => l.startsWith('$ ') && l.includes(dau)); if (i < 0) throw new Error('không thấy ' + dau + ' trong ' + k); const r = []; for (let j = i + 1; j < ls.length && !ls[j].startsWith('$ '); j++) r.push(ls[j]); return r; };
const B = (ten, o) => br('twc-06-3', ten, { vp: 640, h: 150, ...o });
const KHO = 'frontend/ of cuongthai.com · 18/11/2026 (real)';

// ── số đo (chạy thật t6-3 · máy nhà 18/11/2026)
const KH = doan('khoi', 'khoi.py'), TEN = doan('ten', 'sed -n'), PHOI = doan('phoi', 'bien phoi'), BOOT = doan('boot', 'boot.mts');
const nTong = parseInt(KH[0]), nKhoi = +KH[0].match(/trong (\d+) khoi/)[1];
const [nR, nD, nL] = KH.find((l) => l.startsWith(':root ')).match(/\d+/g).map(Number);
const khongDoi = KH.find((l) => l.startsWith('co o :root')).split(': ')[1];
const chiToi = KH.find((l) => l.startsWith('CHI co')).split(': ')[1];
const nCfg = +PHOI[0].match(/: (\d+)/)[1], nNgoacBien = +PHOI[1].match(/: (\d+) bien/)[1], nNgoacLan = +PHOI[1].match(/, (\d+) lan/)[1], nCard = +PHOI[2].match(/: (\d+)/)[1];
const S5 = ['jstat', 'macdinh', 'light', 'sys-sang', 'sys-toi'].map((k) => [k, Q(k)]);
if (nTong !== 239 || nR !== 46 || nD !== 44 || nL !== 23 || chiToi !== '(khong)' || !khongDoi.includes('font')) throw new Error('khối đổi');
if (Q('jstat').cls !== '(trống)' || Q('macdinh').cls !== 'theme-dark' || Q('sys-sang').pref !== 'system' || Q('light').chip !== 'rgba(0, 0, 0, 0)') throw new Error('Chromium đổi');
const vn = (n) => n.toLocaleString('en-US');

export const S = [
  { cover: true, nhan: 'Chapter 6 · Lesson 6.3', t: 'Where the variables live', sub: `In August 2026 globals.css had 197 variables. Today it has ${nTong} — in a three-block layout that looks redundant until you work out what the third block is for`,
    en: `Lesson six point three. A theme system is only as good as its structure. In August there were a hundred and ninety-seven variables; today there are ${nTong}, in three main blocks. We read it as a design, not an inventory.` },
  { t: 'What you will take away from this lesson', to: true, giua: true, body: `<ul>
    <li>The blocks, measured: <b>${nTong}</b> declarations, <b>:root ${nR}</b> · <b>theme-dark ${nD}</b> · <b>light ${nL}</b></li>
    <li>Why light is the <b>base</b> — and what the boot script changes about that (Chromium, 5 states)</li>
    <li>Why ${nD} and not ${nR}, and why <code>html.light</code> is not dead weight</li>
    <li>The naming discipline: <code>--&lt;category&gt;-&lt;role&gt;[-&lt;state&gt;]</code></li>
    <li>The gap: only <b>${nCfg}</b> variables reach Tailwind through the config — and the trap that always fails in light</li></ul>`,
    en: `Five takeaways: the blocks, measured; why light is the base and what the boot script changes; why forty-four and not forty-six, and why html dot light exists; the naming discipline; and the gap between the variables and the config.` },
  { t: 'The blocks — measured on the real globals.css', body: two(D(tn(['$ python3 khoi.py ../kho/src/app/globals.css', ...KH].join('\n'), { fs: 13, wrap: 66, title: KHO })),
    D(meter([[':root (line 9)', nR, '#0891b2'], ['html.theme-dark (line 87)', nD, '#334155'], ['html.light (line 139)', nL, '#f59e0b']], { w: 520, nhan: 260, don: 'vars', fs: 16 }),
      box(`August: 197 · 42 / 40 / 19 — November: ${nTong} · ${nR} / ${nD} / ${nL}`, `The shape held while the numbers grew. ${nKhoi} blocks in total; the rest are small scoped ones (<code>.force-dark</code>, <code>.landing-root</code>…).`, 'lam'),
      box('A checker, not a count', 'The script also answers the two questions that matter: what does dark NOT override, and what exists ONLY in dark?', 'xanh')), 'r55'),
    en: `The blocks, measured with a small parser on the real file: ${nTong} declarations in ${nKhoi} blocks. The three main ones: root with ${nR}, theme-dark with ${nD}, light with ${nL}. In August it was one ninety-seven; the shape held while the numbers grew.` },
  { t: 'Reading :root — light is the base', body: two(css(`:root {
  color-scheme: light;
  --bg-primary:     #f0f2f5;
  --bg-card:        #ffffff;
  --bg-surface-hover: rgba(0, 0, 0, 0.04);
  --border-color:   #dddfe2;
  --text-primary:   #050505;
  --text-secondary: #65676b;
  /* … ${nR} in total (real values) */
}`, { sm: true }),
    D(box('Light is the base, dark is the override', '<code>color-scheme: light</code> and light values. Whatever <code>:root</code> holds renders when <b>no</b> theme class is present — before JS runs, in server HTML, or if the script fails.', 'lam'),
      box('But the DEFAULT preference is dark', `<code>DEFAULT_THEME_PREFERENCE = "dark"</code>. A boot script adds <code>theme-dark</code> before first paint — and its <code>catch</code> adds <code>theme-dark</code> too. Only with JavaScript <b>off</b> do you see the light base.`, 'do2')), 'r55'),
    en: 'Reading root: colour-scheme light and light values, so light is the base and dark the override. But measured in the real code, the default preference is dark: a boot script adds theme-dark before first paint, even in its catch. Only with JavaScript off do you see the light base.' },
  { t: 'Chromium: five states of the real boot script', body: D(two(B('jstat', { url: 'JavaScript OFF · class: (empty)', w: 540 }), B('macdinh', { url: 'JS on · no choice yet · class: theme-dark', w: 540 })),
    cmp(['state', '&lt;html class&gt;', 'data-theme-pref', 'card'], S5.map(([, v]) => [v.canh.replace('js:tắt', 'JS off').replace('js:bật', 'JS on').replace('localStorage.theme=', 'stored theme: ').replace('(trống)', '(none)').replace('OS sáng', 'light OS').replace('OS tối', 'dark OS'), v.cls === '(trống)' ? '(empty)' : `<code>${v.cls}</code>`, v.pref ?? '—', v.the]), { hl: [3] })),
    en: 'Chromium, five states with the three real blocks and the real boot script. JavaScript off: no class, light base. JS on, no choice yet: theme-dark, the default. Chose light: class light. System with a light OS: class light, but the preference says system.' },
  { t: `Why ${nD} and not ${nR}`, body: two(D(tn(KH.filter((l) => /^(co o|CHI co|html.light)/.test(l)).join('\n'), { fs: 15, wrap: 58, title: KHO }),
      box('The two shared values are fonts', `<code>${khongDoi}</code> — genuinely theme-independent. You might guess the accent hue; measured, the accent IS overridden in dark.`, 'lam')),
    D(box('Overriding all would be a bad sign', 'A dark block that overrode every base value would mean the base holds nothing shared — two unrelated palettes wearing one namespace.', 'xanh'),
      box('Nothing exists only in dark — today', `"ONLY in theme-dark: (none)". That is the trap at the end of this lesson, checked by the same script.`, 'xanh')), 'r55'),
    en: `Why forty-four and not forty-six. The two values dark leaves alone are the fonts, nunito and fraunces: genuinely theme-independent. You might guess the accent hue; measured, the accent is overridden. And nothing exists only in dark, today.` },
  { t: 'Why html.light exists at all', body: two(D(cmp(['toggle model', 'light comes from', 'html.light needed?'], [['REMOVE the dark class', '<code>:root</code> fallback', 'no'], ['SWAP the class (this repo)', '<code>html.light</code>', '<b>yes</b> — and it wins on specificity']], { hl: [1] }),
      tsx(`// src/context/ThemeContext.tsx — applyThemeToDOM (real)
if (t === 'dark') {
  html.classList.remove('light');
  html.classList.add('theme-dark');
} else {
  html.classList.remove('theme-dark');
  html.classList.add('light');
}
html.setAttribute('data-theme-pref', pref);`, { sm: true })),
    D(box(`${nL} of ${nL} repeat :root — on purpose`, 'They look like dead weight. With a SWAP model an explicit choice must define light explicitly, and <code>html.light</code> beats <code>:root</code> on specificity.', 'lam'),
      box('"Chose light" vs "no choice yet"', `The class does not carry that difference. Measured: <b>system + light OS</b> and <b>chose light</b> both get <code>class="light"</code>; the difference lives in <code>data-theme-pref</code> (${Q('sys-sang').pref} vs ${Q('light').pref}).`, 'do2')), 'r55'),
    en: `Why html dot light exists. This repo swaps classes rather than removing one, so light must be defined explicitly, and html dot light beats root on specificity. All ${nL} repeat root on purpose. The choice-versus-system difference lives in data-theme-pref, measured.` },
  { t: 'The naming discipline the list reveals', body: two(D(tn(['$ sed -n \'/^  :root {/,/^  }/p\' globals.css | grep -oE \'--[a-z0-9-]+\'', ...TEN].join('\n'), { fs: 13, wrap: 64, title: KHO })),
    D(box('--&lt;category&gt;-&lt;role&gt;[-&lt;state&gt;]', 'No pigments, no theme names — the layer-2 discipline of lesson 5.3, applied consistently. The <code>darkbg</code>/<code>lightcard</code> family in the config is the same codebase getting it wrong.', 'xanh'),
      box('State as a suffix', '<code>--bg-surface</code>, <code>-hover</code>, <code>-active</code>: the hover colour belongs to the surface and changes with it per theme.', 'lam'),
      box('Shadows are themed — and bases are translucent', `<code>--shadow-md</code>: light <code>0 1px 3px rgba(0,0,0,.1)</code>, dark <code>0 2px 4px rgba(0,0,0,.4)</code>. <code>--bg-surface-hover</code>: black 4% in light, <b>white 8%</b> in dark — works over any background.`, 'lam')), 'r55'),
    en: 'The naming discipline: category, role, optional state. No pigments and no theme names. State lives as a suffix next to its surface. Shadows are theme values, stronger in dark. And hover bases are translucent: black four percent in light, white eight percent in dark.' },
  { t: 'The gap between the two halves', body: two(D(tn(['$ # exposure of the variables to Tailwind', ...PHOI].join('\n'), { fs: 15, wrap: 58, title: KHO }),
      meter([['defined in globals.css', nTong, '#0891b2'], ['exposed via the config', nCfg, '#16a34a'], ['reached via [var(--x)]', nNgoacBien, '#dc2626']], { w: 560, nhan: 260, don: 'vars', fs: 16 })),
    D(box(`${vn(nNgoacLan)} bracket uses of ${nNgoacBien} variables`, `<code>bg-[var(--bg-card)]</code> alone: <b>${nCard}</b> (August 2026: 95). Each is a variable name repeated at a call site — the cost from lesson 6.1.`, 'do2'),
      box('The theme system is sound', 'Its <b>exposure</b> through Tailwind is the unfinished part — lesson 6.5 is the migration.', 'lam')), 'r55'),
    en: `The gap. ${nTong} declarations, but only ${nCfg} variables are exposed through the config. ${nNgoacBien} variables are reached by brackets, ${nNgoacLan} times; bg var bg-card alone ${nCard} times, up from ninety-five in August. The theme is sound; its exposure is unfinished.` },
  { t: 'Trap — defined in dark, forgotten in :root', body: two(D(css(`html.theme-dark { --chip-moi: #4338ca; } /* NEW, dark only */
.chip { background: var(--chip-moi); }`, { sm: true }),
      cmp(['state', '<code>.chip</code> background'], [['theme-dark', Q('macdinh').chip], ['light (chose)', `<b>${Q('light').chip}</b> — gone`], ['JavaScript off', `<b>${Q('jstat').chip}</b> — gone`]], { hl: [1] })),
    D(B('light', { url: 'light · --chip-moi undefined ⇒ transparent', w: 500 }),
      box('Always fails in the same direction', 'Light is the base, so a variable added only to the dark block is broken in light — and nobody testing in dark will see it.', 'do2'),
      box('Rule', 'Add to <code>:root</code> first, then override. Run the block checker in CI: "only in theme-dark" must stay empty.', 'xanh')), 'r46'),
    en: 'The trap: a variable defined in theme-dark and forgotten in root. Measured: the chip is indigo in dark and transparent in light and with JavaScript off. It always fails in the same direction, in the theme nobody is testing. Add to root first, then override.' },
  { t: 'In real life — and the attacker\'s view', body: two(D(box('Every day', 'A building\'s lights default to daytime mode; night mode is an override on a timer. If the timer dies, the lobby stays readable — that is why the base is the safe state.', 'lam'),
      box('At work', 'PR adds <code>--badge-new</code> to <code>html.theme-dark</code> only. The block checker prints it under "only in theme-dark" ⇒ CI red, before any user in light mode sees an empty badge.', 'xanh')),
    D(box('The attacker\'s view: the boot script reads storage', 'It runs before paint with <code>dangerouslySetInnerHTML</code> and reads <code>localStorage</code>. It <b>whitelists</b>: anything not light/system becomes dark, and it only calls <code>classList.add</code>.', 'do2'),
      box('Real incident', '<b>TweetDeck, June 2014</b>: a tweet containing a <code>&lt;script&gt;</code> was inserted into the page as HTML; it ran and retweeted itself tens of thousands of times within minutes.', 'do2'),
      box('Defence you can do', 'Never write stored or user strings into HTML; whitelist values; set classes and attributes through the DOM API; add a CSP.', 'xanh')), 'r46'),
    en: 'In real life: the building defaults to daytime lighting so a dead timer stays safe. The attacker view: the boot script reads local storage before paint, so it whitelists values. In TweetDeck, June twenty fourteen, a tweet with a script tag inserted as HTML retweeted itself.' },
  { t: 'Key terms of this lesson', body: `<div style="display:flex;flex-wrap:wrap;gap:12px">${[
      kw(':root base', 'renders when no class is set'), kw('override block', 'html.theme-dark redefines'), kw('color-scheme', 'form controls, scrollbars, canvas'), kw('swap vs remove', 'how the class is toggled'),
      kw('data-theme-pref', 'choice vs system, measured'), kw('boot script', 'sets the class before first paint'), kw('--category-role-state', 'the naming discipline'), kw('exposure gap', `${nCfg} of ${nTong} via config`),
    ].join('')}</div>`, to: true,
    en: 'Key terms: the root base; the override block; colour-scheme; swap versus remove; data-theme-pref; the boot script; the category-role-state naming; and the exposure gap.' },
  { t: 'Your turn — and what to keep', body: two(steps([
      'Count your variables per block — what does dark NOT override, and why?',
      'Find every variable defined only in the dark block',
      `Check your toggle: does it remove a class or swap it? Is "system" distinguishable?`,
      'Turn JavaScript off in DevTools and look at your base theme',
    ]), box('Keep these', `<ul><li>:root is the base; overrides sit on top</li><li>Know what your boot script does on failure</li><li>Swap model ⇒ an explicit light block is needed</li><li>Name by category-role-state, never by pigment</li><li>Add to :root first, then override</li></ul>`, 'lam'), ''),
    en: 'Your turn: count your variables per block, find any defined only in dark, check whether your toggle removes or swaps, and turn JavaScript off to see the base. Keep: root is the base; add to root first, then override.' },
];
export const slides = lamDeck({ chuong: 'Chapter 6 — CSS variables as the theme mechanism', bai: '6.3' }, S);
