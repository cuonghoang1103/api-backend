/**
 * twc-09-1 — Tailwind CSS · Chương 9 · Bài 9.1 "Soát tương phản trên bảng màu THẬT" (bài web tw-9-1-tuong-phan). Soạn máy nhà 18/11/2026 (bu1).
 * Số đo THẬT: scratchpad/twc/demo/t9-1.txt (ct.py trên globals.css CŨ = 562f6379d^ và HIỆN TẠI d86fa3038 · grep lượt dùng · tim.py) + do-91.mjs (Chromium: màu tính được + ảnh).
 */
/*DU_LIEU*/
const DU_LIEU = {
 "t9-1:ct": "$ python3 ct.py cu.css tok\n--text-primary    #050505  #e4e6eb\n--text-secondary  #65676b  #b0b3b8\n--text-muted      #8a8d91  #8a8d91   <- GIONG nhau\n--bg-card         #ffffff  #242526\n--bg-surface      #f0f2f5  #303031\n$ python3 ct.py cu.css\nlight primary   card    #ffffff  20.38  DAT \nlight primary   surface #f0f2f5  18.17  DAT \nlight secondary card    #ffffff   5.67  DAT \nlight secondary surface #f0f2f5   5.05  DAT \nlight muted     card    #ffffff   3.33  TRUOT  (chu lon: dat)\nlight muted     surface #f0f2f5   2.97  TRUOT  (chu lon: truot)\ndark  primary   card    #242526  12.30  DAT \ndark  primary   surface #303031  10.56  DAT \ndark  secondary card    #242526   7.30  DAT \ndark  secondary surface #303031   6.27  DAT \ndark  muted     card    #242526   4.61  DAT \ndark  muted     surface #303031   3.95  TRUOT  (chu lon: dat)\n12 to hop, 3 truot AA chu thuong",
 "t9-1:file:wc.py": "# wc.py — cong thuc WCAG: do choi tuong doi (relative luminance) va ti so tuong phan\ndef lum(h):\n    r, g, b = (int(h[i:i+2], 16) / 255 for i in (1, 3, 5))\n    f = lambda c: c / 12.92 if c <= 0.03928 else ((c + 0.055) / 1.055) ** 2.4\n    return 0.2126 * f(r) + 0.7152 * f(g) + 0.0722 * f(b)\ndef ratio(a, b):\n    la, lb = lum(a), lum(b)\n    return (max(la, lb) + 0.05) / (min(la, lb) + 0.05)\n",
 "t9-1:file:ct.py": "# ct.py <globals.css> — doc token chu/nen o :root va html.theme-dark, tinh ti so WCAG cho 12 to hop\nimport re, sys\nfrom wc import ratio\ncss = open(sys.argv[1], encoding='utf-8').read()\ndef block(sel):\n    i = css.find(sel); j = css.find('{', i); k = css.find('}', j)\n    return dict(re.findall(r'(--[\\w-]+)\\s*:\\s*(#[0-9a-fA-F]{6})', css[j:k]))\nT = {'light': block(':root {'), 'dark': block('html.theme-dark {')}\nif len(sys.argv) > 2 and sys.argv[2] == 'tok':\n    for t in ('text-primary', 'text-secondary', 'text-muted', 'bg-card', 'bg-surface'):\n        a, b = T['light']['--' + t], T['dark']['--' + t]\n        print(f'--{t:15} {a}  {b}' + ('   <- GIONG nhau' if a == b else ''))\n    sys.exit()\nhong = 0\nfor th in ('light', 'dark'):\n    for tx in ('primary', 'secondary', 'muted'):\n        for bg in ('card', 'surface'):\n            c, n = T[th]['--text-' + tx], T[th]['--bg-' + bg]\n            r = ratio(c, n); ok = r >= 4.5; hong += not ok\n            print(f'{th:5} {tx:9} {bg:7} {n}  {r:5.2f}  ' + ('DAT ' if ok else 'TRUOT') + ('  (chu lon: ' + ('dat' if r >= 3 else 'truot') + ')' if not ok else ''))\nprint(f'12 to hop, {hong} truot AA chu thuong')\n",
 "t9-1:nay": "$ git --git-dir $HOME/cuongthai-build/repo.git log -1 --format='%h %ad %s' --date=short 562f6379d | cut -c1-60\n562f6379d 2026-11-08 fix(web/giao diện): Tech Trends · Acade\n$ python3 ct.py ../kho/src/app/globals.css tok\n--text-primary    #050505  #e4e6eb\n--text-secondary  #65676b  #b0b3b8\n--text-muted      #686b70  #8a8d91\n--bg-card         #ffffff  #242526\n--bg-surface      #f0f2f5  #303031\n$ python3 ct.py ../kho/src/app/globals.css | grep -E 'muted|to hop'\nlight muted     card    #ffffff   5.35  DAT \nlight muted     surface #f0f2f5   4.77  DAT \ndark  muted     card    #242526   4.61  DAT \ndark  muted     surface #303031   3.95  TRUOT  (chu lon: dat)\n12 to hop, 1 truot AA chu thuong",
 "t9-1:lo": "$ grep -roh 'className=\"[^\"]*\"' src --include='*.tsx' | grep -o 'text-text-muted' | wc -l\n3286\n$ grep -roh 'className=\"[^\"]*\"' src --include='*.tsx' | grep 'text-text-muted' | grep -cE '\\btext-(xs|sm)\\b'\n1539\n$ grep -roh 'className=\"[^\"]*\"' src --include='*.tsx' | grep 'text-text-muted' | grep -oE '\\btext-(xs|sm|base|lg|xl)\\b' | sort | uniq -c | sort -rn\n    983 text-xs\n    556 text-sm\n     10 text-base\n      6 text-lg\n      3 text-xl",
 "t9-1:tim": "$ python3 tim.py\nnen #f0f2f5: xam toi nhat con dat = #6e6e6e  (4.55)\nnen #ffffff: xam toi nhat con dat = #767676  (4.54)\nnen #303031: xam sang nhat con dat = #979797  (4.51)\n#8a8d91: tren #f0f2f5 = 2.97   tren #303031 = 3.95\n#686b70: tren #f0f2f5 = 4.77   tren #303031 = 2.46",
 "t9-1:file:tim.py": "# tim.py — xam trung tinh gan nhat dat 4,5 tren tung nen that\nfrom wc import ratio\nfor bg, huong in (('#f0f2f5', 'toi'), ('#ffffff', 'toi'), ('#303031', 'sang')):\n    xam = ['#%02x%02x%02x' % (v, v, v) for v in range(256)]\n    ok = [h for h in xam if ratio(h, bg) >= 4.5]\n    h = ok[-1] if huong == 'toi' else ok[0]\n    print(f'nen {bg}: xam {\"toi\" if huong == \"toi\" else \"sang\"} nhat con dat = {h}  ({ratio(h, bg):.2f})')\nfor c in ('#8a8d91', '#686b70'):\n    print(f'{c}: tren #f0f2f5 = {ratio(c, \"#f0f2f5\"):.2f}   tren #303031 = {ratio(c, \"#303031\"):.2f}')\n",
 "do-91:cu-light": [
  {
   "id": "p1",
   "mau": "rgb(138, 141, 145)",
   "nen": "rgb(240, 242, 245)",
   "co": "12px",
   "tiso": 2.97,
   "dat": false
  },
  {
   "id": "p4",
   "mau": "rgb(138, 141, 145)",
   "nen": "rgb(255, 255, 255)",
   "co": "12px",
   "tiso": 3.33,
   "dat": false
  },
  {
   "id": "p2",
   "mau": "rgb(101, 103, 107)",
   "nen": "rgb(255, 255, 255)",
   "co": "14px",
   "tiso": 5.67,
   "dat": true
  },
  {
   "id": "p3",
   "mau": "rgb(5, 5, 5)",
   "nen": "rgb(255, 255, 255)",
   "co": "14px",
   "tiso": 20.38,
   "dat": true
  }
 ],
 "do-91:cu-dark": [
  {
   "id": "p1",
   "mau": "rgb(138, 141, 145)",
   "nen": "rgb(48, 48, 49)",
   "co": "12px",
   "tiso": 3.95,
   "dat": false
  },
  {
   "id": "p4",
   "mau": "rgb(138, 141, 145)",
   "nen": "rgb(36, 37, 38)",
   "co": "12px",
   "tiso": 4.61,
   "dat": true
  },
  {
   "id": "p2",
   "mau": "rgb(176, 179, 184)",
   "nen": "rgb(36, 37, 38)",
   "co": "14px",
   "tiso": 7.3,
   "dat": true
  },
  {
   "id": "p3",
   "mau": "rgb(228, 230, 235)",
   "nen": "rgb(36, 37, 38)",
   "co": "14px",
   "tiso": 12.3,
   "dat": true
  }
 ],
 "do-91:nay-light": [
  {
   "id": "p1",
   "mau": "rgb(104, 107, 112)",
   "nen": "rgb(240, 242, 245)",
   "co": "12px",
   "tiso": 4.77,
   "dat": true
  },
  {
   "id": "p4",
   "mau": "rgb(104, 107, 112)",
   "nen": "rgb(255, 255, 255)",
   "co": "12px",
   "tiso": 5.35,
   "dat": true
  },
  {
   "id": "p2",
   "mau": "rgb(101, 103, 107)",
   "nen": "rgb(255, 255, 255)",
   "co": "14px",
   "tiso": 5.67,
   "dat": true
  },
  {
   "id": "p3",
   "mau": "rgb(5, 5, 5)",
   "nen": "rgb(255, 255, 255)",
   "co": "14px",
   "tiso": 20.38,
   "dat": true
  }
 ],
 "do-91:nay-dark": [
  {
   "id": "p1",
   "mau": "rgb(138, 141, 145)",
   "nen": "rgb(48, 48, 49)",
   "co": "12px",
   "tiso": 3.95,
   "dat": false
  },
  {
   "id": "p4",
   "mau": "rgb(138, 141, 145)",
   "nen": "rgb(36, 37, 38)",
   "co": "12px",
   "tiso": 4.61,
   "dat": true
  },
  {
   "id": "p2",
   "mau": "rgb(176, 179, 184)",
   "nen": "rgb(36, 37, 38)",
   "co": "14px",
   "tiso": 7.3,
   "dat": true
  },
  {
   "id": "p3",
   "mau": "rgb(228, 230, 235)",
   "nen": "rgb(36, 37, 38)",
   "co": "14px",
   "tiso": 12.3,
   "dat": true
  }
 ]
};
/*HET_DU_LIEU*/
import { lamDeck, tn, css, tsx, sw, br, box, two, steps, kw, c, cmp, meter } from './_twc-en.mjs';

export const deck = { key: 'twc-09-1', code: 'TWC 9.1', title: 'Auditing the real palette for contrast', sub: 'Chapter 9 · Lesson 9.1' };
const O = (k) => { const v = DU_LIEU[k.includes(':') ? k : `t9-1:${k}`]; if (v === undefined) throw new Error('thiếu ' + k); return v; };
const D = (...a) => `<div>${a.join('')}</div>`;
const doan = (k, dau) => { const ls = O(k).split('\n'); const i = ls.findIndex((l) => l.startsWith('$ ') && l.includes(dau)); if (i < 0) throw new Error('không thấy ' + dau + ' trong ' + k); const r = []; for (let j = i + 1; j < ls.length && !ls[j].startsWith('$ '); j++) r.push(ls[j]); return r; };
const LAB = 'terminal — home lab · Python 3 · WCAG formula (real)', KHO = 'frontend/ of cuongthai.com · 18/11/2026 (real)';
const vn = (n) => Number(n).toLocaleString('en-US');

// ── số đo (chạy thật · máy nhà 18/11/2026)
const TOK_CU = doan('ct', 'cu.css tok');
const BCU = O('ct').split('\n'); const iB = BCU.findIndex((l) => l === '$ python3 ct.py cu.css'); const BANG = BCU.slice(iB + 1, iB + 14);
const TOK_NAY = doan('nay', 'globals.css tok'), MUT_NAY = doan('nay', "grep -E 'muted");
const COMMIT = doan('nay', 'git --git-dir')[0];
const LUOT = doan('lo', "grep -o 'text-text-muted' | wc -l")[0].trim(), NHO = doan('lo', 'grep -cE')[0].trim(), CO = doan('lo', 'uniq -c').map((l) => l.trim());
const TIM = doan('tim', 'tim.py');
const BR = (k) => O(`do-91:${k}`);
const row = (l) => { const p = l.trim().split(/\s+/); return { th: p[0], tx: p[1], bg: p[2], hex: p[3], r: p[4], ok: p[5] === 'DAT' }; };
const R = BANG.filter((l) => /^(light|dark)/.test(l)).map(row);
if (R.length !== 12 || R.filter((x) => !x.ok).length !== 3 || !MUT_NAY.some((l) => l.includes('3.95  TRUOT'))) throw new Error('số 9.1 đổi');
const fx = (s) => String(s);

export const S = [
  { cover: true, nhan: 'Chapter 9 · Lesson 9.1', t: 'Auditing the REAL palette<br>for contrast', sub: 'Twelve text-on-background pairs from this repository\'s own CSS variables — and what happened after the fix shipped',
    en: 'Lesson nine point one: audit the real palette for contrast, and see what happened after the fix shipped.' },
  { t: 'What you will take away from this lesson', to: true, giua: true, body: `<ul>
    <li>The WCAG contrast formula — implemented in 10 lines, not trusted to a website</li>
    <li>12 real combinations: 9 pass, <b>3 fail</b> — all three the same token, <code>--text-muted</code></li>
    <li>Why: it was the <b>only</b> text token holding the same hex in both themes</li>
    <li>Exposure today: <b>${vn(LUOT)}</b> uses, ${vn(NHO)} at 12 or 14px — no large-text exemption</li>
    <li>NEW: the fix shipped on 08/11/2026 — for the light theme only. Dark surface still <b>3.95</b></li></ul>`,
    en: 'Five takeaways: the formula, twelve real pairs, why muted fails, how exposed it is, and the half-shipped fix.' },
  { t: 'The tokens, read straight out of globals.css', body: two(D(tn(['$ python3 ct.py cu.css tok     # globals.css before 08/11/2026', ...TOK_CU].join('\n'), { fs: 18, wrap: 62, title: LAB }),
      css(O('t9-1:file:ct.py').split('\n').slice(4, 7).join('\n'), { sm: true })),
    D(box('One line stands out before any arithmetic', 'Every other text token flips between near-black and near-white. <code>--text-muted</code> is <b>#8a8d91 in both themes</b>.', 'do2'),
      box('Not automatically wrong…', '…a mid-grey is the one value that might serve both. But it is the token to check <b>first</b>: it is the only one that cannot have been tuned for both backgrounds.', 'lam')), 'r55'),
    en: 'The tokens straight from globals.css. Every text token flips between themes except text-muted, the same grey in both. That is the token to check first.' },
  { t: 'One formula — relative luminance, then a ratio', body: two(D(css(O('t9-1:file:wc.py').split('\n').slice(1).join('\n'), { sm: true }),
      box('Worked example — muted on the light surface', '<code>#8a8d91</code> → L = <b>0.265</b> · <code>#f0f2f5</code> → L = <b>0.886</b><br>(0.886 + 0.05) ÷ (0.265 + 0.05) = <b>2.97</b> — below 4.5 and below 3.0.', 'do2')),
    D(box('Step 1 — linearise each channel', 'Screen values are gamma-encoded. Divide by 255, then undo the curve: below <b>0.03928</b> a straight line (÷12.92), above it a power of <b>2.4</b>.', 'lam'),
      box('Step 2 — weight by the eye', 'Green counts <b>0.7152</b>, red 0.2126, blue only 0.0722: the eye is most sensitive to green.', 'lam'),
      box('Step 3 — ratio from 1 to 21', '(lighter + 0.05) ÷ (darker + 0.05). Black on white = 21. AA normal text needs <b>4.5</b>; large text (24px, or 18.66px bold) needs <b>3.0</b>.', 'xanh')), 'r55'),
    en: 'The formula: linearise each channel, weight green most, then lighter plus point zero five over darker plus point zero five. AA needs four point five, large text three.' },
  { t: 'Twelve combinations — nine pass, three fail', body: two(cmp(['theme', 'text', 'background', 'ratio', 'AA'], R.map((x) => [x.th, x.tx, `${x.bg} ${x.hex}`, x.ok ? fx(x.r) : `<b>${fx(x.r)}</b>`, x.ok ? 'PASS' : '<b>FAIL</b>']), { hl: R.map((x, i) => (x.ok ? -1 : i)).filter((i) => i >= 0) }),
    D(box('All three failures — the same token', '<code>--text-muted</code> fails on the light card (3.33), the light surface (<b>2.97</b>) and the dark surface (3.95). It passes in only one of its four placements.', 'do2'),
      box('2.97 is below even the large-text bar', 'Large text is allowed 3.0. So there is no font size at which muted-on-light-surface conforms.', 'do2'),
      box('The numbers reproduce exactly', 'Same hex, same formula, same twelve numbers in August and on 18/11, from the file as it was before 08/11.', 'xanh')), 'r55'),
    en: 'Twelve combinations, nine pass. All three failures are text-muted. Two point nine seven on the light surface is below even the large-text bar.' },
  { t: 'Confirming it in a real browser', body: two(D(br('twc-09-1', 'cu-light', { url: 't-cu-light.html · palette before 08/11', vp: 620, h: 148, w: 600, markIn: true }),
      br('twc-09-1', 'cu-dark', { url: 't-cu-dark.html · palette before 08/11', vp: 620, h: 148, w: 600, markIn: true })),
    D(cmp(['line', 'computed colour', 'ratio'], [
      ['muted · light surface', BR('cu-light')[0].mau, `<b>${fx(String(BR('cu-light')[0].tiso))}</b>`], ['muted · light card', BR('cu-light')[1].mau, fx(String(BR('cu-light')[1].tiso))],
      ['muted · dark surface', BR('cu-dark')[0].mau, `<b>${fx(String(BR('cu-dark')[0].tiso))}</b>`], ['muted · dark card', BR('cu-dark')[1].mau, fx(String(BR('cu-dark')[1].tiso))]], { hl: [0, 2] })), 'r55'),
    en: 'Confirmed in Chromium with the real generated CSS: the computed colours give the same ratios. The palette is real and the failure is real.' },
  { t: 'How much of the app is affected — measured today', body: two(D(tn([`$ grep … className="…" | grep -o 'text-text-muted' | wc -l`, LUOT, "$ … | grep 'text-text-muted' | grep -cE '\\btext-(xs|sm)\\b'", NHO, "$ … | grep -oE '\\btext-(xs|sm|base|lg|xl)\\b' | sort | uniq -c", ...CO].join('\n'), { fs: 16, wrap: 50, title: KHO })),
    D(meter(CO.map((l) => { const [n, t] = l.split(/\s+/); return [t, +n, t === 'text-xs' || t === 'text-sm' ? '#dc2626' : '#94a3b8']; }), { w: 470, nhan: 110, don: 'uses', fs: 16, rh: 40 }),
      box('No large-text exemption here', `The token sits on <b>12px</b> and <b>14px</b> text. Large starts at 24px (18.66px bold), so the bar is <b>4.5</b>. August 2026: 2,537 uses — the repo grew to <b>${vn(LUOT)}</b>.`, 'do2')), 'r55'),
    en: `Exposure today: ${LUOT} uses, ${NHO} of them with text-xs or text-sm. Twelve and fourteen pixels are normal text, so four point five applies.` },
  { t: 'What value would pass — search, don\'t guess', body: two(D(tn(['$ python3 tim.py', ...TIM].join('\n'), { fs: 16, wrap: 52, title: LAB }), sw([['muted before', '#8a8d91', '2.97 / 3.95'], ['light fix', '#686b70', '4.77 ✓'], ['min light', '#6e6e6e', '4.55 ✓'], ['min on white', '#767676', '4.54 ✓'], ['min dark', '#979797', '4.51 ✓'], ['dark surface', '#303031', 'background']], { w: 600, co: 14 })),
    D(box('Light: go darker', 'Against the harder background (surface), the lightest neutral grey that still passes is <b>#6e6e6e</b>; it then scores more on white too.', 'lam'),
      box('Dark: go LIGHTER', 'On <code>#303031</code> the darkest passing grey is <b>#979797</b>. The two themes need the lightness to move in <b>opposite</b> directions.', 'lam'),
      box('So the real defect is…', '…one hex for two themes. Two lines in globals.css fix every call site — Chapter 6\'s variables paying their dividend.', 'xanh')), 'r55'),
    en: 'Search the greys instead of guessing. Light needs darker, about six e six e six e; dark needs lighter, nine seven nine seven nine seven. One hex cannot do both.' },
  { t: 'NEW — the fix shipped on 08/11/2026… for ONE theme', body: two(D(tn(['$ git log -1 562f6379d', COMMIT + '…', '$ python3 ct.py globals.css tok        # today', ...TOK_NAY.slice(2, 3), '$ python3 ct.py globals.css | grep muted', ...MUT_NAY].join('\n'), { fs: 16, wrap: 66, title: KHO }),
      br('twc-09-1', 'nay-dark', { url: 't-nay-dark.html · palette today', vp: 620, h: 148, w: 560, markIn: true })),
    D(box('Light: fixed', '<code>--text-muted</code> → <b>#686b70</b>: 4.77 on surface, 5.35 on card. Both pass.', 'xanh'),
      box('Dark: untouched', 'Still <b>#8a8d91</b> on <code>#303031</code> = <b>3.95</b>. One of twelve still fails — the classic cost of a fix where only half of it ships.', 'do2'),
      box('And you cannot just copy the light value', `#686b70 scores <b>${TIM.at(-1).trim().split('= ').at(-1)}</b> on <code>#303031</code> — on the dark surface the new light hex would be far worse.`, 'do2')), 'r46'),
    en: 'New: the fix shipped on the eighth of November, for the light theme only. Dark surface is still three point nine five. And the light value on dark would be two point four six.' },
  { t: 'Pitfall — "muted is meant to look faint"', body: two(D(box('The reasoning that produced the defect', 'A "muted" token feels exempt because it is supposed to be quiet. WCAG does not recognise that.', 'do2'),
      box('What WCAG actually exempts', '<ul><li>purely decorative text</li><li>disabled controls</li><li>logos, incidental text in pictures</li></ul>Secondary information is <b>not</b> exempt.', 'lam')),
    D(box('What muted carries in this repo', 'Timestamps, counts, helper text under inputs, empty-state messages. All of them carry meaning; all of them were drawn in the one failing token.', 'do2'),
      tsx('<span className="block text-xs text-text-muted">{m.name}</span>\n<p className="text-xs text-text-muted leading-relaxed">', { sm: true }),
      box('Quiet ≠ illegible', 'Make it quieter with size, weight or position — not by dropping below 4.5. (Real call sites above: AcademyOnboarding.tsx, admin/commerce.)', 'xanh')), 'r46'),
    en: 'The pitfall: thinking muted text is exempt because it should look faint. WCAG exempts decoration and disabled controls, not secondary information.' },
  { t: 'Trap · in real life · at work', body: two(D(box('Trap', 'Checking one theme and declaring the token fixed. The dark surface is a different background; it needs its own number.', 'do2'),
      box('In real life', 'A road sign painted grey-on-grey looks elegant in the showroom and is unreadable at dusk. Test under every light it will meet.', 'lam')),
    D(box('At work', 'Put <code>ct.py</code> (or a contrast test) in CI over <b>both</b> theme blocks. A PR that changes a token prints the twelve ratios; any value under 4.5 fails the build.', 'xanh'),
      box('Also measure', 'Non-text UI (icons, input borders, focus rings) needs <b>3:1</b> — WCAG 1.4.11. Same formula, lower bar.', 'lam')), 'r46'),
    en: 'The trap is checking one theme. In real life, test a sign at dusk. At work, run the twelve ratios in CI over both themes. Non-text UI needs three to one.' },
  { t: 'A real case — inaccessible sites end up in court', body: two(D(box('Robles v. Domino\'s Pizza (2016 – 2019)', 'A blind customer could not order on Domino\'s website and app with a screen reader. In January 2019 the US Ninth Circuit ruled the ADA applies to them; in October 2019 the Supreme Court declined Domino\'s appeal.', 'do2'),
      box('The yardstick used', 'Courts and settlements in these cases point to <b>WCAG 2.x Level AA</b> — the same 4.5 : 1 you computed today.', 'lam')),
    D(box('Why it matters here', 'Contrast is the cheapest AA criterion to verify and the most common to fail. A failing token used thousands of times is an audit finding waiting to happen.', 'lam'),
      box('Defence you can do', 'Measure every token pair in CI, both themes; record the ratios; fix at the token, not at call sites.', 'xanh'),
      box('Not the first: NFB v. Target (2006 – 2008)', 'A class action over an inaccessible shop site settled in 2008 for <b>US$6 million</b> plus a commitment to fix the site.', 'lam')), 'r46'),
    en: 'A real case: Robles versus Domino\'s. Courts pointed to WCAG AA, the same four point five to one. Measure in CI, both themes, fix at the token.' },
  { t: 'Key terms of this lesson', body: `<div style="display:flex;flex-wrap:wrap;gap:12px">${[
      kw('relative luminance', '0.2126 R + 0.7152 G + 0.0722 B'), kw('contrast ratio', '(L1 + 0.05) / (L2 + 0.05), 1 – 21'), kw('AA normal', '≥ 4.5 : 1'), kw('AA large', '≥ 3.0 · 24px / 18.66px bold'),
      kw('token', 'one CSS variable, many call sites'), kw('theme-independent value', 'same hex in both themes'), kw('non-text contrast', '1.4.11 · ≥ 3 : 1'), kw('half-shipped fix', 'one theme fixed, one not'),
    ].join('')}</div>`, to: true,
    en: 'Key terms: relative luminance, contrast ratio, AA normal and large, token, theme-independent value, non-text contrast, half-shipped fix.' },
  { t: 'Your turn — and what to keep', body: two(steps([
      'Read your text and background tokens from <b>both</b> theme blocks',
      'Compute every text × background pair with the 10-line formula',
      `Weigh failures by exposure: ${c("grep -o 'text-text-muted' | wc -l")} and the sizes they meet`,
      'Search for the passing value; fix at the token; re-run for both themes',
    ]), box('Keep these', '<ul><li>Muted, before: 3 of 12 failed — one token</li><li>Same hex in both themes = the smell</li><li>12–14px ⇒ 4.5 applies</li><li>Fix shipped for light; dark surface still 3.95</li></ul>', 'lam'), ''),
    en: 'Your turn: read both theme blocks, compute every pair, weigh by exposure, fix at the token and re-run for both themes.' },
];
export const slides = lamDeck({ chuong: 'Chapter 9 — Accessibility on the real palette', bai: '9.1' }, S);
