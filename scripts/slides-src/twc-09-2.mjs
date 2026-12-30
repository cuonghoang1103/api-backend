/**
 * twc-09-2 — Tailwind CSS · Chương 9 · Bài 9.2 "Sự cố 1,16, và lưới chắn ĐÃ GIỮ ĐƯỢC" (bài web tw-9-2-nen-toi). Soạn máy nhà 18/11/2026 (bu1).
 * Số đo THẬT: scratchpad/twc/demo/t9-2.txt (commit f3347581f · tỉ số · phạm vi · soat.py đối chiếu danh sách chặn hôm nay) + do-92.mjs (Chromium 4 trang c92/t-{a,b,c,d}.html).
 */
/*DU_LIEU*/
const DU_LIEU = {
 "t9-2:goc": "$ git --git-dir $HOME/cuongthai-build/repo.git log --all --format='%h %ad %s' --date=short -S'Dark-surface islands' -- frontend/src/app/globals.css | tail -1 | cut -c1-72\nf3347581f 2026-08-08 fix(theme): chữ đen trên nền đen ở theme sáng — vá \n$ sed -n '53,55p' tailwind.config.ts\n        darkbg: \"#18191a\",\n        darkcard: \"#242526\",\n        darksurface: \"#303031\",\n$ grep -n 'text-primary:' src/app/globals.css | head -2\n21:    --text-primary: #050505;\n99:    --text-primary: #e4e6eb;",
 "t9-2:ti": "$ python3 -c \"from wc import ratio; print('#050505 tren #18191a =', round(ratio('#050505', '#18191a'), 2)); print('#e4e6eb tren #18191a =', round(ratio('#e4e6eb', '#18191a'), 2))\"\n#050505 tren #18191a = 1.16\n#e4e6eb tren #18191a = 14.1",
 "t9-2:file:wc.py": "# wc.py — cong thuc WCAG (giong bai 9.1)\ndef lum(h):\n    h = h.lstrip('#')\n    if len(h) == 3: h = ''.join(c * 2 for c in h)\n    r, g, b = (int(h[i:i+2], 16) / 255 for i in (0, 2, 4))\n    f = lambda c: c / 12.92 if c <= 0.03928 else ((c + 0.055) / 1.055) ** 2.4\n    return 0.2126 * f(r) + 0.7152 * f(g) + 0.0722 * f(b)\ndef ratio(a, b):\n    la, lb = lum(a), lum(b)\n    return (max(la, lb) + 0.05) / (min(la, lb) + 0.05)\n",
 "t9-2:pham": "$ grep -rlE 'bg-dark(bg|card|surface)\\b' src --include='*.tsx' | xargs grep -lE 'text-text-(primary|secondary|muted)' | wc -l\n169\n$ grep -rlE 'bg-dark(bg|card|surface)\\b' src --include='*.tsx' | xargs grep -ohE 'text-text-(primary|secondary|muted)' | wc -l\n3865",
 "t9-2:soat": "$ python3 soat.py\nhex duoc chan trong globals.css        : 51\nbg-[#hex] khac nhau dung trong nguon   : 82\n  trong do DU TOI de nuot chu #050505  : 60\nhex TOI dung nhung KHONG duoc chan     : 14 ['05040f', '0c0a18', '0d0b1a', '0f0d22', '0f1117', '100e24', '110f26', '111', '121027', '141416', '14161d', '1c1d26', '1d2a33', '24252f']\nhex duoc chan nhung khong con dung nua : 4 ['0a0e14', '0d0d1a', '10151c', '1a1f27']\n  duoc chan nhung >= 1,5: #1c2f52 = 1.53\nbg-[#hex] co tien to bien the, du toi   : 24 luot / 5 hex\n  dark:                  23\n  hover:                 1",
 "t9-2:file:soat.py": "# soat.py — doi chieu danh sach hex duoc chan trong globals.css voi moi bg-[#hex] trong ma nguon\nimport re, glob\nfrom wc import ratio\ncss = open('../kho/src/app/globals.css', encoding='utf-8').read()\nguard = css[css.index('.dark-surface,'):]\nguard = guard[:guard.index('{')]\nchan = set(h.lower() for h in re.findall(r'\\.bg-\\\\\\[\\\\#([0-9a-fA-F]{3,8})\\\\\\]', guard))\ndung, tien = set(), []\nfor p in glob.glob('../kho/src/**/*.tsx', recursive=True):\n    s = open(p, encoding='utf-8').read()\n    for m in re.finditer(r'(?<![\\w-])((?:[\\w-]+:)*)bg-\\[#([0-9a-fA-F]{3,8})\\]', s):\n        h = m.group(2).lower()\n        if m.group(1): tien.append((m.group(1), h))\n        else: dung.add(h)\ntoi = {h for h in dung if ratio(h[:6] if len(h) > 6 else h, '#050505') < 1.5}\nprint('hex duoc chan trong globals.css        :', len(chan))\nprint('bg-[#hex] khac nhau dung trong nguon   :', len(dung))\nprint('  trong do DU TOI de nuot chu #050505  :', len(toi))\nprint('hex TOI dung nhung KHONG duoc chan     :', len(toi - chan), sorted(toi - chan))\nprint('hex duoc chan nhung khong con dung nua :', len(chan - dung), sorted(chan - dung))\nfor h in sorted(chan):\n    r = ratio(h[:6] if len(h) > 6 else h, '#050505')\n    if r >= 1.5: print(f'  duoc chan nhung >= 1,5: #{h} = {r:.2f}')\ntt = [(v, h) for v, h in tien if ratio(h[:6] if len(h) > 6 else h, '#050505') < 1.5]\nprint(f'bg-[#hex] co tien to bien the, du toi   : {len(tt)} luot / {len(set(h for v, h in tt))} hex')\ndem = {}\nfor v, h in tt: dem[v] = dem.get(v, 0) + 1\nfor v, n in sorted(dem.items(), key=lambda x: -x[1]): print(f'  {v:22} {n}')\n",
 "t9-2:ho": "$ grep -rnoE 'hover:bg-\\[#[0-9a-fA-F]{6}\\]' src --include='*.tsx' | grep -iE '#0[0-9a-f]{5}' | cut -c1-110\nsrc/components/social/FeedHasNewBanner.tsx:39:hover:bg-[#0c0f14]",
 "do-92:a": [
  {
   "id": "h",
   "mau": "rgb(5, 5, 5)",
   "nen": "rgb(24, 25, 26)",
   "co": "18px",
   "tiso": 1.16,
   "dat": false
  }
 ],
 "do-92:b": [
  {
   "id": "h",
   "mau": "rgb(228, 230, 235)",
   "nen": "rgb(24, 25, 26)",
   "co": "18px",
   "tiso": 14.1,
   "dat": true
  }
 ],
 "do-92:c": [
  {
   "id": "h",
   "mau": "rgb(5, 5, 5)",
   "nen": "rgb(28, 29, 38)",
   "co": "15px",
   "tiso": 1.22,
   "dat": false
  }
 ],
 "do-92:d": [
  {
   "id": "h",
   "mau": "rgb(228, 230, 235)",
   "nen": "rgb(28, 29, 38)",
   "co": "15px",
   "tiso": 13.42,
   "dat": true
  }
 ]
};
/*HET_DU_LIEU*/
import { lamDeck, tn, css, tsx, html, br, box, two, steps, kw, c, cmp, meter, tree } from './_twc-en.mjs';

export const deck = { key: 'twc-09-2', code: 'TWC 9.2', title: 'The 1.16 incident, and the guard that held', sub: 'Chapter 9 · Lesson 9.2' };
const O = (k) => { const v = DU_LIEU[k.startsWith('t9-2:') || k.startsWith('do-92:') ? k : `t9-2:${k}`]; if (v === undefined) throw new Error('thiếu ' + k); return v; };
const D = (...a) => `<div>${a.join('')}</div>`;
const doan = (k, dau) => { const ls = O(k).split('\n'); const i = ls.findIndex((l) => l.startsWith('$ ') && l.includes(dau)); if (i < 0) throw new Error('không thấy ' + dau + ' trong ' + k); const r = []; for (let j = i + 1; j < ls.length && !ls[j].startsWith('$ '); j++) r.push(ls[j]); return r; };
const LAB = 'terminal — home lab · Python 3 (real)', KHO = 'frontend/ of cuongthai.com · 18/11/2026 (real)';
const vn = (n) => Number(n).toLocaleString('en-US');

// ── số đo (chạy thật · máy nhà 18/11/2026)
const COMMIT = doan('goc', 'Dark-surface islands')[0], CFG = doan('goc', "sed -n '53,55p'").map((l) => l.trim()), TP = doan('goc', 'text-primary:');
const TI = doan('ti', 'from wc import');
const PF = doan('pham', 'wc -l')[0].trim(), PL = O('pham').split('\n').at(-1).trim();
const SOAT = doan('soat', 'soat.py');
const num = (dau) => +SOAT.find((l) => l.startsWith(dau)).split(':')[1].trim().split(' ')[0];
const CHAN = num('hex duoc chan trong'), DUNG = num('bg-[#hex] khac'), TOI = num('  trong do DU TOI'), HO = num('hex TOI dung'), CU = num('hex duoc chan nhung khong');
const HOV = doan('ho', 'hover:bg-')[0];
const B = (k) => O(`do-92:${k}`)[0];
if (TI[0].trim() !== '#050505 tren #18191a = 1.16' || CHAN !== 51) throw new Error('số 9.2 đổi');
const fx = (n) => String(n);
const GUARD = `.dark-surface,
.bg-darkbg,
.bg-darkcard,
.bg-darksurface,
/* arbitrary dark hexes — NOT self-enforcing */
.bg-\\[\\#020110\\],
… 51 hexes …
.bg-\\[\\#2a0d0d\\] {
  color-scheme: dark;
  --text-primary:   #e4e6eb;   /* = html.theme-dark */
  --text-secondary: #b0b3b8;
  --text-muted:     #8a8d91;
  …
}`;

export const S = [
  { cover: true, nhan: 'Chapter 9 · Lesson 9.2', t: 'The 1.16 incident,<br>and the guard that held', sub: 'Two defensible decisions, one invisible heading — the self-enforcing fix, re-audited three months later',
    en: 'Lesson nine point two: the one point one six incident, the self-enforcing fix, and a re-audit three months later.' },
  { t: 'What you will take away from this lesson', to: true, giua: true, body: `<ul>
    <li>How two correct decisions combined into contrast <b>1.16</b> — and why no reviewer could catch it file by file</li>
    <li>The fix that edited <b>zero</b> of the 142 files: re-declare the theme variables on the dark surface</li>
    <li>Why it works: custom properties <b>inherit</b> — the one place variables beat utilities outright</li>
    <li>The hand-maintained hex list, audited today: <b>${HO} gaps, ${CU} stale</b> (August: 0 and 0)</li>
    <li>Why most gaps are still invisible — and the variant-prefix leak</li></ul>`,
    en: 'Five takeaways: the combination, the zero-file fix, inheritance, the audit of the hex list today, and the leaks.' },
  { t: 'What happened — two correct decisions', body: two(D(tn(['$ git log -S"Dark-surface islands" -- globals.css', COMMIT + '…', "$ sed -n '53,55p' tailwind.config.ts", ...CFG, "$ grep -n 'text-primary:' globals.css", ...TP].join('\n'), { fs: 16, wrap: 62, title: KHO }),
      tn(['$ python3 -c "…ratio(\'#050505\', \'#18191a\')…"', ...TI].join('\n'), { fs: 16, wrap: 62, title: LAB })),
    D(box('Decision one — a fixed dark surface', '<code>bg-darkbg / bg-darkcard / bg-darksurface</code>: hardcoded hex in the config. Some regions are meant to look like a console. Reasonable.', 'lam'),
      box('Decision two — theme-aware text', '<code>text-text-primary</code> ⇒ <code>var(--text-primary)</code>, which follows the theme. The rule the whole codebase is supposed to follow.', 'lam'),
      box('The combination — light theme', '<b>#050505</b> on <b>#18191a</b> = <b>1.16</b>. AA needs 4.5. The same text under the dark palette: 14.1.', 'do2')), 'r55'),
    en: 'Two correct decisions: a fixed dark surface from the config, and theme-aware text. In the light theme, near-black on near-black: one point one six.' },
  { t: 'How it was noticed — and how far it reached', body: two(D(br('twc-09-2', 'a', { url: 't-a.html · light theme · no guard (Chromium)', vp: 600, h: 130, w: 600, markIn: true }),
      cmp(['', '08/08/2026', 'today, upper bound'], [['files', '142', vn(PF)], ['text-text-* uses', '622', vn(PL)]], { hl: [0] })),
    D(box('Measured in Chromium', `Computed <code>${B('a').mau}</code> on <code>${B('a').nen}</code> = <b>${fx(B('a').tiso)}</b>. Reproduced from the incident note in globals.css.`, 'do2'),
      box('Noticed through the login form', '"Welcome Back", Username, Password — the one screen every user meets. That is luck, not process: pages behind a login could have stayed broken.', 'lam'),
      box('Why no reviewer saw it', 'The background comes from one component, the colour from a token defined three files away. A linter checking one class at a time cannot see the pair.', 'lam')), 'r55'),
    en: 'In Chromium the heading is one point one six. It surfaced through the login form, by luck. Today the same pattern spans up to a hundred and sixty-nine files.' },
  { t: 'The fix — re-declare the variables ON the dark surface', body: two(D(css(GUARD, { sm: true }), br('twc-09-2', 'b', { url: 'light theme · + guard.css (globals.css 400–495)', vp: 600, h: 130, w: 600, markIn: true })),
    D(box('Self-enforcing', 'Any FUTURE <code>bg-darkbg</code> gets a readable palette automatically. No rule to remember, no 143rd file to miss.', 'xanh'),
      box('Zero blast radius on working code', 'Under the dark theme these are already the values. The only change is in the light theme, exactly where it was broken.', 'xanh'),
      box('dark-surface = the opt-in', 'A dark region painted some other way joins the guarantee with one class.', 'lam')), 'r55'),
    en: 'The fix edits none of the files: it re-declares the theme variables on the dark surface classes. Self-enforcing, zero blast radius, and an opt-in class.' },
  { t: 'Why it works — custom properties inherit', body: two(D(tree([
      'html  // light theme: --text-primary = #050505',
      '  body',
      '*   div.bg-darkbg  // guard re-declares --text-primary = #e4e6eb',
      '      section',
      '        div.card',
      '*         h3.text-text-primary  // color: var(--text-primary) ⇒ #e4e6eb',
    ], { fs: 16 }),
      cmp(['same h3, light theme (Chromium)', 'computed colour', 'ratio'], [['guard off (t-a.html)', B('a').mau, `<b>${fx(B('a').tiso)}</b>`], ['guard on (t-b.html)', B('b').mau, `<b>${fx(B('b').tiso)}</b>`]], { hl: [1] })),
    D(box('Inheritance is free', 'Set the variable once on the container; every descendant at any depth reads the nearest declaration. No descendant selector, no specificity fight.', 'xanh'),
      box('Where utilities cannot do this', 'A utility sets one property on one element. A variable set on an ancestor reaches the whole subtree — the one place variables beat utilities outright.', 'lam')), 'r55'),
    en: 'Why it works: custom properties inherit. Declared once on the dark container, every descendant reads the dark palette.' },
  { t: 'The part that is NOT self-enforcing — a hex list', body: two(D(css(O('t9-2:file:soat.py').split('\n').slice(3, 15).join('\n'), { sm: true })),
    D(box('Arbitrary dark backgrounds', '<code>bg-[#0d1117]</code> and friends have no token name to hook. So the fix <b>listed</b> every dark hex present on 08/08/2026.', 'do2'),
      box('The comment says it plainly', '"A NEW arbitrary hex will not be covered" — a snapshot, not an invariant. The audit on the left re-checks it: "dark" = ratio below 1.5 against #050505.', 'lam')), 'r55'),
    en: 'Arbitrary dark hexes cannot be caught by a token name, so the fix listed them: a snapshot with a shelf life. The audit compares that list with the source.' },
  { t: 'NEW — the audit today: the snapshot has expired', body: two(D(tn(['$ python3 soat.py', ...SOAT.slice(0, 6)].join('\n'), { fs: 14, wrap: 58, title: LAB })),
    D(cmp(['', 'August 2026', '18/11/2026'], [['guarded hexes', '51', String(CHAN)], ['distinct bg-[#hex] used', '57', String(DUNG)], ['… dark enough to hide #050505', '50', String(TOI)], ['dark, used, NOT guarded', '<b>0</b>', `<b>${HO}</b>`], ['guarded, no longer used', '0', String(CU)]], { hl: [3] }),
      box('Exactly what the comment predicted', `The list was right on 24/08. Since then the code gained ${HO} new dark hexes (messenger, battle rooms, AI code, calendar) and dropped ${CU}. Nobody extended the list — nor should they.`, 'do2')), 'r46'),
    en: `Audited today: ${HO} dark hexes are used but not guarded, and ${CU} guarded ones are gone. The snapshot expired, exactly as its own comment predicted.` },
  { t: 'Are the gaps visible? Inheritance hides most of them', body: two(D(br('twc-09-2', 'c', { url: 't-c.html · ChuyenTiepModal markup, standalone', vp: 600, h: 130, w: 600, markIn: true }),
      br('twc-09-2', 'd', { url: 't-d.html · same markup inside bg-[#0f1019] (/messages)', vp: 600, h: 170, w: 600, markIn: true })),
    D(box(`Standalone: ${fx(B('c').tiso)}`, 'The forward-message modal (<code>bg-[#1c1d26]</code>, added 15/10/2026) with <code>text-text-primary</code> — unguarded hex, invisible title.', 'do2'),
      box(`Inside the page: ${fx(B('d').tiso)}`, 'On /messages it sits inside <code>bg-[#0f1019]</code>, which IS guarded. The variables inherit, so it renders fine — by luck of nesting.', 'xanh'),
      box('The other 11 gaps', 'In files that write fixed text colours (text-white, slate) — no theme-aware text, no leak today.', 'lam')), 'r55'),
    en: `Is a gap visible? The forward modal alone scores ${fx(B('c').tiso)}. Inside the guarded messages page it scores ${fx(B('d').tiso)}: saved by inheritance, not by design.` },
  { t: 'Where it can still leak — variant prefixes', body: two(D(tn(['$ python3 soat.py | tail -3', ...SOAT.slice(-3), "$ grep -rnoE 'hover:bg-\\[#…\\]' src | grep '#0'", HOV].join('\n'), { fs: 16, wrap: 62, title: KHO }),
      css('.bg-\\[\\#0e1218\\]        { … }   /* the guard selector */\n.lg\\:bg-\\[\\#0e1218\\]    { … }   /* lg:bg-[#0e1218] — NOT matched */', { sm: true })),
    D(box('A different class name', '<code>lg:bg-[#0e1218]</code> compiles to <code>.lg\\:bg-\\[\\#0e1218\\]</code> — the guard selector does not match it.', 'do2'),
      box('dark: is correct by construction', 'Only active inside an already-dark region (Notes). August: 17 of 18; today ' + SOAT.at(-2).trim().split(/\s+/).at(-1) + ' of ' + SOAT.at(-3).match(/: (\d+)/)[1] + '.', 'xanh'),
      box('The single real escape', '<code>hover:bg-[#0c0f14]</code> in FeedHasNewBanner.tsx — turns dark on hover while its text palette does not. Fix: add <code>dark-surface</code>.', 'do2')), 'r55'),
    en: 'Variant prefixes create a different class name the guard cannot match. Dark prefixes are correct by construction; the one real escape is a hover background.' },
  { t: 'Pitfall — enumerating values instead of naming them', body: two(D(box('51 hexes listed by hand', 'Every one was a moment someone typed a colour into a class instead of adding a token to the config. Chapter 5\'s argument, arriving as an accessibility cost.', 'do2'),
      tsx('// listed by hand, expires\n<div className="bg-[#1c1d26] …">\n\n// named once, covered forever\n<div className="bg-darkcard …">', { sm: true })),
    D(box('Had they been bg-darkbg…', '…the self-enforcing branch would cover them, and the list — and its ' + HO + ' gaps — would not exist.', 'xanh'),
      box('Rule for new code', 'Dark region? Use a dark token, or add <code>dark-surface</code>. Never extend the list.', 'lam')), 'r46'),
    en: 'The pitfall: listing values instead of naming them. Fifty-one hexes by hand. Named tokens would be covered forever.' },
  { t: 'Trap · in real life · at work', body: two(D(box('Trap', 'Reviewing files one at a time. The defect is in the PAIR — background from here, colour from there.', 'do2'),
      box('In real life', 'A black pen is right, black paper is right; a birthday card written in black on black paper is unreadable. Nobody chose wrong; the pair is wrong.', 'lam')),
    D(box('At work', 'Schedule the audit script in CI: print gaps and stale entries; fail when a dark hex appears unguarded. A snapshot needs a re-check date.', 'xanh'),
      box('Write the incident where the fix lives', 'globals.css carries the measurement, the cause and the reason for the fix — the primary source of this lesson, three months later.', 'lam')), 'r46'),
    en: 'The trap: reviewing one file at a time. In real life, black ink on black paper. At work, run the audit in CI and keep the incident note next to the fix.' },
  { t: 'The other side — invisible text as an ATTACK', body: two(D(box('ZeroFont phishing (Avanan, 2018)', 'Attackers inserted characters with <code>font-size: 0</code> between letters of a phishing email. Humans saw "Office 365"; the mail filter read gibberish and let it through.', 'do2'),
      box('Hidden text vs AI search (The Guardian test, 12/2024)', 'Text hidden on a page — invisible to readers — changed what an AI search summary said about a product.', 'do2')),
    D(box('Same measurement, other direction', 'Ratio below 1.5, size 0, or text far off-screen: the property that made our heading a bug is the property attackers want.', 'lam'),
      box('Defence you can do', 'Flag near-invisible text (ratio &lt; 1.5, font-size 0) in content you ingest or render from users; strip it before indexing or summarising.', 'xanh'),
      css('/* human sees: Office 365 */\n.z { font-size: 0 }\n/* Off<span class=z>9b</span>ice 365 */', { sm: true })), 'r46'),
    en: 'The other side: invisible text as an attack. ZeroFont phishing in two thousand eighteen, hidden text steering AI search in twenty twenty-four. Flag near-invisible text.' },
  { t: 'Key terms of this lesson', body: `<div style="display:flex;flex-wrap:wrap;gap:12px">${[
      kw('fixed dark surface', 'bg-darkbg · ignores the theme'), kw('theme-aware token', 'var(--text-primary)'), kw('interaction defect', 'each half correct, the pair broken'), kw('blast radius', '142 files / 622 uses'),
      kw('self-enforcing rule', 'the class that creates the hazard fixes it'), kw('inheritance', 'custom properties reach descendants'), kw('snapshot list', 'correct on a date, then expires'), kw('variant prefix', 'lg: / hover: ⇒ another class name'),
    ].join('')}</div>`, to: true,
    en: 'Key terms: fixed dark surface, theme-aware token, interaction defect, blast radius, self-enforcing rule, inheritance, snapshot list, variant prefix.' },
  { t: 'Your turn — and what to keep', body: two(steps([
      'Find every fixed dark background: tokens and <code>bg-[#hex]</code>',
      'For each, ask: is the text inside theme-aware?',
      `Re-declare the dark palette on the dark classes; add ${c('dark-surface')} as the opt-in`,
      'Schedule the audit: gaps, stale entries, variant prefixes',
    ]), box('Keep these', `<ul><li>1.16 = two correct decisions combined</li><li>Fix at the surface, not in 142 files</li><li>Variables inherit — use that</li><li>The hex list today: ${HO} gaps, ${CU} stale</li></ul>`, 'lam'), ''),
    en: 'Your turn: find fixed dark backgrounds, check the text inside, re-declare the palette on the surface, and schedule the audit.' },
];
export const slides = lamDeck({ chuong: 'Chapter 9 — Accessibility on the real palette', bai: '9.2' }, S);
