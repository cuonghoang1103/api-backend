/**
 * twc-09-3 — Tailwind CSS · Chương 9 · Bài 9.3 "Cuộc soát rộng hơn: lớp phân giải thành KHÔNG GÌ" (bài web tw-9-3-lop-ma). Soạn máy nhà 18/11/2026 (bu1).
 * Số đo THẬT: scratchpad/twc/demo/t9-3.txt (dựng out.css bằng config thật của kho d86fa3038 · soat.py · nhom.py · bg-elevated · thang) + do-93.mjs (Chromium c93/t-{ma,sua}.html).
 */
/*DU_LIEU*/
const DU_LIEU = {
 "t9-3:dung": "$ npx tailwindcss -c k.config.ts -i in.css -o out.css 2>&1 | tail -1\nDone in 35937ms.\n$ grep -c '^\\.' out.css\n5348\n$ cd ../kho && find src -name '*.css' ! -name '*.module.css' | wc -l\n14",
 "t9-3:file:in.css": "@tailwind base;\n@tailwind components;\n@tailwind utilities;\n",
 "t9-3:soat": "$ python3 soat.py --tho | tail -1\nKHONG co quy tac   : 858 luot / 509 ten (0,41%)\n$ python3 soat.py\nten lop co quy tac : 6174 Tailwind + 1947 viet tay = 8121\nchuoi className    : 51863\ntoken tinh         : 207320\nKHONG co quy tac   : 349 luot / 158 ten (0,17%)",
 "t9-3:file:soat.py": "# soat.py — moi token lop TINH trong className: co quy tac CSS nao khop khong?\nimport re, glob, sys, json, collections\nGO = '--tho' not in sys.argv          # --tho: KHONG go thoat \\2c  (de thay bao dong gia)\ndef harvest(css, ra, luat=None):\n    for r in re.finditer(r'([^{}]+)\\{([^{}]*)\\}', css):\n        for m in re.finditer(r'\\.((?:\\\\[0-9a-fA-F]{1,6} ?|\\\\.|[A-Za-z0-9_-])+)', r.group(1)):\n            c = m.group(1)\n            if GO: c = re.sub(r'\\\\([0-9a-fA-F]{1,6}) ?', lambda x: chr(int(x.group(1), 16)), c)\n            c = re.sub(r'\\\\(.)', r'\\1', c); ra.add(c)\n            if luat is not None: luat.setdefault(c, r.group(2).strip())\ntw, tay, luat = set(), set(), {}\nharvest(open('out.css', encoding='utf-8').read(), tw, luat)\nfor p in glob.glob('../kho/src/**/*.css', recursive=True):\n    if not p.endswith('.module.css'): harvest(open(p, encoding='utf-8').read(), tay)\nfor p in glob.glob('../kho/src/**/*.tsx', recursive=True):   # CSS viet trong <style> / chuoi `...` cua .tsx\n    for b in re.findall(r'`([^`]*)`', open(p, encoding='utf-8').read()): harvest(b, tay)\nco = tw | tay\nCLS = re.compile(r'className=(?:\"([^\"]*)\"|\\{`([^`]*)`\\})')\nMOC = re.compile(r'^(group|peer)(/[\\w-]+)?$')    # lop danh dau: Tailwind khong sinh quy tac\nchuoi, token, thieu = 0, 0, collections.Counter()\ntep = collections.defaultdict(set)\nfor p in glob.glob('../kho/src/**/*.tsx', recursive=True):\n    for m in CLS.finditer(open(p, encoding='utf-8').read()):\n        chuoi += 1\n        s = re.sub(r'\\S*\\$\\{[^}]*\\}\\S*', ' ', m.group(1) if m.group(1) is not None else m.group(2))  # bo token dinh ${...}\n        for t in s.split():\n            if MOC.match(t): continue\n            token += 1\n            if t not in co: thieu[t] += 1; tep[t].add(p)\nn = sum(thieu.values())\nprint(f'ten lop co quy tac : {len(tw)} Tailwind + {len(tay - tw)} viet tay = {len(co)}')\nprint(f'chuoi className    : {chuoi}')\nprint(f'token tinh         : {token}')\nprint(f'KHONG co quy tac   : {n} luot / {len(thieu)} ten ({100 * n / token:.2f}%)'.replace('.', ','))\ngoc = {t.split(':')[-1].lstrip('!-').rsplit('/', 1)[0] for t in thieu}\njson.dump({'thieu': thieu, 'tep': {k: len(v) for k, v in tep.items()},\n           'luat': {g: luat[g] for g in goc if g in luat}, 'tay': sorted(tay - tw)}, open('thieu.json', 'w'))\n",
 "t9-3:nhom": "$ python3 nhom.py\nA do mo tren var() tran          84 luot /  25 ten\n    text-text-muted/30                            14  (13 tep)\n    text-text-muted/70                             8  (5 tep)\n    text-text-muted/60                             8  (6 tep)\n    text-text-muted/50                             8  (7 tep)\nB mau KHONG khai bao             99 luot /  27 ten\n    bg-bg-elevated/60                             40  (11 tep)\n    bg-bg-elevated/40                             16  (7 tep)\n    bg-bg-elevated/30                              6  (6 tep)\n    hover:bg-bg-elevated/80                        5  (1 tep)\nC can plugin chua cai            53 luot /  30 ten\n    dark:prose-invert                              4  (2 tep)\n    scrollbar-thin                                 3  (3 tep)\n    scrollbar-none                                 3  (2 tep)\n    scrollbar-hide                                 3  (2 tep)\nD gia tri ngoai thang             6 luot /   4 ten\n    duration-3000                                  3  (1 tep)\n    right-1/5                                      1  (1 tep)\n    md:grid-cols-13                                1  (1 tep)\n    duration-2000                                  1  (1 tep)\nE gan dung (lech mot chu so)     21 luot /  12 ten\n    border-white/8                                 8  (2 tep)\n    bg-current/10                                  2  (2 tep)\n    bg-[#0a0a14]/98                                2  (2 tep)\n    to-neon-violet/4                               1  (1 tep)\nF con lai                        86 luot /  60 ten\n    markdown-body                                  8  (5 tep)\n    khong-in                                       6  (1 tep)\n    aw-arm                                         4  (1 tep)\n    markdown-content                               3  (2 tep)",
 "t9-3:file:nhom.py": "# nhom.py — chia cac lop \"khong co quy tac\" theo NGUYEN NHAN\nimport re, json, collections\nd = json.load(open('thieu.json')); thieu, tep, luat = d['thieu'], d['tep'], d['luat']\nMAU = r'(text|bg|border|ring|from|via|to|fill|stroke|divide|outline|decoration|placeholder|accent|caret)'\nTHANG = r'(duration|delay|grid-cols|col-span|w|h|top|right|bottom|left|inset|gap|z|opacity|scale|rotate)'\ndef nhom(t):\n    g = t.split(':')[-1].lstrip('!-')\n    if re.match(r'(prose|scrollbar)', g) or re.match(r'prose', t): return 'C can plugin chua cai'\n    if re.match(MAU + r'-\\[var\\(', g) and '/' in g: return 'A do mo tren var() tran'\n    if re.match(MAU + r'-', g) and '/' in g and '[' not in g.split('/')[0]:\n        than = luat.get(g.rsplit('/', 1)[0])\n        if than is None: return 'B mau KHONG khai bao'\n        if 'var(--' in than and '--tw-' not in than: return 'A do mo tren var() tran'\n        return 'E gan dung (lech mot chu so)'\n    if re.match(MAU + r'-[a-z-]+$', g) and g not in luat: return 'B mau KHONG khai bao'\n    if re.match(THANG + r'-[\\d./]+$', g): return 'D gia tri ngoai thang'\n    if '[' in g: return 'E gan dung (lech mot chu so)'\n    return 'F con lai'\ng = collections.defaultdict(list)\nfor t, k in thieu.items(): g[nhom(t)].append((k, t))\nfor ten in sorted(g):\n    v = sorted(g[ten], reverse=True)\n    print(f'{ten:30} {sum(k for k, _ in v):4} luot / {len(v):3} ten')\n    for k, t in v[:4]: print(f'    {t[:44]:44} {k:3}  ({tep[t]} tep)')\n",
 "t9-3:elev": "$ grep -rc 'elevated' tailwind.config.ts src/app/globals.css\ntailwind.config.ts:0\nsrc/app/globals.css:0\n$ grep -rhoE '[a-z:]*bg-bg-elevated[/0-9]*' src --include='*.tsx' | sort | uniq -c | sort -rn | head -5\n     43 bg-bg-elevated/60\n     19 bg-bg-elevated/40\n      6 hover:bg-bg-elevated/70\n      6 bg-bg-elevated/30\n      5 hover:bg-bg-elevated/80\n$ grep -rlE 'bg-bg-elevated' src --include='*.tsx' | wc -l\n14",
 "t9-3:thang": "$ grep -cE '^\\.w-4\\\\.5|^\\.w-3\\\\.5' out.css\n4\n$ grep -oE '^\\.w-[0-9]\\\\.5' out.css | sort -u\n.w-0\\.5\n.w-1\\.5\n.w-2\\.5\n.w-3\\.5\n.w-3\\/5\n.w-4\\.5\n.w-4\\/5\n.w-5\\.5\n$ grep -oE '^\\.duration-[0-9]+' out.css | tr '\\n' ' '\n.duration-100 .duration-1000 .duration-150 .duration-200 .duration-300 .duration-500 .duration-700 .duration-75 ",
 "do-93:ma": {
  "nen": "rgba(0, 0, 0, 0)",
  "vien": "rgb(229, 231, 235)",
  "thoiGian": "0.15s",
  "chu": "rgb(255, 255, 255)"
 },
 "do-93:sua": {
  "nen": "rgb(48, 48, 49)",
  "vien": "rgba(255, 255, 255, 0.1)",
  "thoiGian": "3s",
  "chu": "rgb(138, 141, 145)"
 }
};
/*HET_DU_LIEU*/
import { lamDeck, tn, css, tsx, br, box, two, steps, kw, c, cmp, meter } from './_twc-en.mjs';

export const deck = { key: 'twc-09-3', code: 'TWC 9.3', title: 'The wider hunt: classes that resolve to nothing', sub: 'Chapter 9 · Lesson 9.3' };
const O = (k) => { const v = DU_LIEU[k.startsWith('t9-3:') || k.startsWith('do-93:') ? k : `t9-3:${k}`]; if (v === undefined) throw new Error('thiếu ' + k); return v; };
const D = (...a) => `<div>${a.join('')}</div>`;
const doan = (k, dau) => { const ls = O(k).split('\n'); const i = ls.findIndex((l) => l.startsWith('$ ') && l.includes(dau)); if (i < 0) throw new Error('không thấy ' + dau + ' trong ' + k); const r = []; for (let j = i + 1; j < ls.length && !ls[j].startsWith('$ '); j++) r.push(ls[j]); return r; };
const LAB = 'terminal — home lab · Python 3 (real)', KHO = 'frontend/ of cuongthai.com · 18/11/2026 (real)';
const vn = (n) => Number(n).toLocaleString('en-US');

// ── số đo (chạy thật · máy nhà 18/11/2026)
const BUILD = doan('dung', 'npx tailwindcss')[0].trim(), NRULE = doan('dung', "grep -c")[0].trim(), NCSS = doan('dung', 'module.css')[0].trim();
const THO = doan('soat', '--tho')[0];
const SL = O('soat').split('\n'), SOAT = SL.slice(SL.indexOf('$ python3 soat.py') + 1);
const so = (dau) => SOAT.find((l) => l.startsWith(dau)).split(':')[1].trim();
const TEN = so('ten lop'), CHUOI = +so('chuoi'), TOK = +so('token'), THIEU = so('KHONG');
const [LUOT, NTEN] = THIEU.match(/(\d+) luot \/ (\d+) ten/).slice(1).map(Number), PT = THIEU.match(/\(([\d,]+)%\)/)[1].replace(',', '.');
const THO_LUOT = +THO.match(/: (\d+) luot/)[1];
const NHOM = doan('nhom', 'nhom.py');
const NH = {}; let cur = null;
for (const l of NHOM) { const m = l.match(/^([A-F]) (.+?)\s+(\d+) luot \/\s+(\d+) ten/); if (m) { cur = m[1]; NH[cur] = { ten: m[2], luot: +m[3], so: +m[4], vd: [] }; } else if (cur && l.trim()) { const v = l.trim().split(/\s{2,}/); NH[cur].vd.push(v); } }
const EL = doan('elev', 'grep -rc'), ELU = doan('elev', 'uniq -c'), ELF = doan('elev', 'wc -l')[0].trim();
const THANG = doan('thang', "sort -u").map((l) => l.trim()), DUR = doan('thang', 'duration')[0].trim();
const M = (k) => O(`do-93:${k}`);
if (LUOT !== 349 || NH.A.luot !== 84 || NH.B.luot !== 99 || M('ma').nen !== 'rgba(0, 0, 0, 0)') throw new Error('số 9.3 đổi');
const SOAT_PY = O('t9-3:file:soat.py').split('\n');

export const S = [
  { cover: true, nhan: 'Chapter 9 · Lesson 9.3', t: 'The wider hunt:<br>classes that resolve to nothing', sub: `${vn(TOK)} static class tokens, ${LUOT} uses with no CSS rule anywhere — sorted by cause, rendered in Chromium, gated in CI`,
    en: 'Lesson nine point three: the wider hunt for classes that resolve to nothing.' },
  { t: 'What you will take away from this lesson', to: true, giua: true, body: `<ul>
    <li>The one question behind Chapters 4 and 6: <b>which class tokens have no CSS rule at all?</b></li>
    <li>An audit you can write in 40 lines — and the escape trap that turns it into a false alarm (${THO_LUOT} ⇒ ${LUOT})</li>
    <li>Today's answer: <b>${LUOT} uses / ${NTEN} names = ${PT}%</b>, sorted into six causes</li>
    <li>What a dead class actually paints in Chromium: transparent, a light-grey border, 0.15 s instead of 3 s</li>
    <li>Turning the audit into a lint rule and a CI floor</li></ul>`,
    en: 'Five takeaways: the question, the audit and its escape trap, the six causes, what dead classes paint, and the CI gate.' },
  { t: 'The question — a class with no rule makes NO noise', body: two(D(tsx('// Tailwind sees this token, finds no utility for it…\n<div className="p-1 rounded-xl bg-bg-elevated/60 ring-1">\n\n// …and simply emits nothing. No warning, no build error,\n// no TypeScript error, no console message.', { sm: true }),
      cmp(['earlier lesson', 'what it measured', 'subset of'], [['Chapter 4', 'dynamic strings that bypass tailwind-merge', 'classes that never reach CSS'], ['Chapter 6', '91 opacity modifiers on bare var()', 'classes that never reach CSS']], { hl: [] })),
    D(box('The wider question', '<b>How many class tokens in this codebase have no matching CSS rule anywhere</b> — not in Tailwind\'s output, not in any hand-written stylesheet?', 'lam'),
      box('Why it matters', 'The element still renders — just without the style someone typed. Nobody gets a signal, so nobody fixes it.', 'do2'),
      box('Method', `Build the real CSS (~${Math.round(+BUILD.match(/\d+/)[0] / 1000)} s, ${vn(NRULE)} top-level rules), harvest every class name it defines, then check every static token in the source.`, 'xanh')), 'r55'),
    en: 'A class with no rule makes no noise. The wider question: how many tokens in this codebase have no rule anywhere?' },
  { t: 'The audit — harvest every class that EXISTS', body: D(css(SOAT_PY.slice(3, 11).join('\n'), { sm: true, lang: 'python' }),
    `<div style="display:grid;grid-template-columns:1fr 1fr 1fr;gap:14px;margin-top:12px">${[
      box('1 · what exists', `Every selector in <code>out.css</code> (real config) + ${NCSS} hand-written <code>.css</code> files + CSS strings in <code>.tsx</code>.`, 'lam'),
      box('2 · what is used', 'Every token in <code>className="…"</code> and <code>{`…`}</code>. Tokens glued to <code>${…}</code> are dropped.', 'lam'),
      box('3 · markers', '<code>group</code> / <code>peer</code> never get a rule by design — skip them.', 'xanh')].join('')}</div>`),
    en: 'The audit harvests every class that exists, from the built CSS and hand-written styles, then checks every static token.' },
  { t: 'TRAP — CSS escapes turn the audit into a false alarm', body: two(D(css('/* what the selector looks like inside out.css */\n.shadow-\\[0_24px_80px_rgba\\(0\\2c 0\\2c 0\\2c 0\\.6\\)\\] { … }\n\n/* \\2c  = ONE comma, written as 4 characters      */\n/* \\.   = a literal dot     \\[ = a literal bracket */', { sm: true }),
      tn(['$ python3 soat.py --tho | tail -1     # no unescaping', THO, '$ python3 soat.py                      # unescaping \\2c', SOAT.at(-1)].join('\n'), { fs: 16, wrap: 62, title: LAB })),
    D(box('Same source, two answers', `Without decoding numeric escapes the audit reports <b>${THO_LUOT}</b> missing uses; with it, <b>${LUOT}</b>. ${THO_LUOT - LUOT} uses were false alarms — every arbitrary value containing a comma.`, 'do2'),
      box('The rule (CSS Syntax 3)', 'A backslash followed by 1–6 hex digits and an optional space is ONE code point. Decode those first, then strip the remaining backslashes.', 'lam'),
      box('Lesson for any home-made checker', 'Test the checker on a value you KNOW exists before trusting what it says is missing.', 'xanh')), 'r46'),
    en: `The trap: CSS escapes. Without decoding them the audit cries wolf, ${THO_LUOT} instead of ${LUOT}.` },
  { t: 'Today\'s answer — against August', body: two(D(tn(['$ python3 soat.py', ...SOAT].join('\n'), { fs: 16, wrap: 48, title: LAB })),
    D(cmp(['', 'August 2026', '18/11/2026'], [['class names known to exist', '4,701', vn(+TEN.split('=').at(-1).trim())], ['className strings', '34,128', vn(CHUOI)], ['static tokens', '118,511', vn(TOK)], ['uses with NO rule', '326 / 119 names', `<b>${LUOT} / ${NTEN} names</b>`], ['share', '0.28%', `<b>${PT}%</b>`]], { hl: [3] }),
      box('Smaller share, same structure', 'The codebase grew ~75%; the dead classes did not grow with it. But the groups below are the same — and a few names are brand new.', 'lam')), 'r46'),
    en: `Today: ${vn(TOK)} static tokens, ${LUOT} uses with no rule, ${PT} percent. Lower than in August, same structure.` },
  { t: 'Sorted by CAUSE — six groups', body: two(D(tn(['$ python3 nhom.py   # first rows of each group', ...NHOM.filter((l) => /^[A-F] /.test(l)).map((l) => l.replace(/\s+(\d+) luot/, ' $1 luot'))].join('\n'), { fs: 17, wrap: 58, title: LAB }),
      box('How the script decides', 'A: the colour exists but is a bare <code>var()</code>. B: the colour has no rule at all. C: <code>prose-*</code>, <code>scrollbar-*</code>. D: a number off a Tailwind scale. E: an opacity step or bracket off by a character.', 'lam')),
    D(meter(['A', 'B', 'C', 'D', 'E', 'F'].map((k) => [`${k} · ${NH[k].so} names`, NH[k].luot, { A: '#7c3aed', B: '#c0392b', C: '#e0590b', D: '#0891b2', E: '#2563eb', F: '#94a3b8' }[k]]), { w: 500, nhan: 120, don: 'uses', fs: 16, rh: 42 }),
      box('Read the bars', `A + B + C = ${NH.A.luot + NH.B.luot + NH.C.luot} of ${LUOT} uses (${Math.round((NH.A.luot + NH.B.luot + NH.C.luot) * 100 / LUOT)}%). Each is ONE decision repeated across many files — fix the decision, not the files.`, 'lam')), 'r55'),
    en: 'Sorted by cause into six groups. Three of them, A, B and C, hold most of the uses: each is one decision repeated across files.' },
  { t: 'A and B — alpha on a bare var(), and a token that never existed', body: two(D(box(`A · opacity on a bare var() — ${NH.A.luot} uses / ${NH.A.so} names`, `Top: ${NH.A.vd.slice(0, 3).map((v) => `<code>${v[0]}</code> (${v[1]})`).join(', ')}. Chapter 6: the colour is <code>var(--text-muted)</code> with no <code>&lt;alpha-value&gt;</code>, so <code>/30</code> has nothing to apply to.`, 'lam'),
      tn(["$ grep -rc 'elevated' tailwind.config.ts src/app/globals.css", ...EL, "$ grep -rhoE '…bg-bg-elevated…' src | sort | uniq -c | head -5", ...ELU, "$ grep -rlE 'bg-bg-elevated' src | wc -l", ELF].join('\n'), { fs: 15, wrap: 62, title: KHO })),
    D(box(`B · colour never declared — ${NH.B.luot} uses / ${NH.B.so} names`, `<code>--bg-elevated</code> exists in neither the config nor any stylesheet: <b>0</b> mentions. Yet <code>bg-bg-elevated/*</code> sits in ${ELF} files. Plus <code>text-bg-base</code>, <code>neon-amber</code>, <code>neon-purple</code>, <code>cat-ai-icon</code>.`, 'do2'),
      box('Why no tool sees it', 'TypeScript checks types, ESLint checks syntax. A class name is just a string to both — only something that knows the Tailwind config can tell it is dead.', 'lam')), 'r55'),
    en: 'Group A is the Chapter 6 alpha trap. Group B is a colour token that was never declared, used in fourteen files.' },
  { t: 'NEW — what a dead class actually paints (Chromium)', body: two(D(br('twc-09-3', 'ma', { url: 't-ma.html · classes exactly as in the repo', vp: 600, h: 195, w: 520, markIn: true }),
      br('twc-09-3', 'sua', { url: 't-sua.html · fixed', vp: 600, h: 195, w: 520, markIn: true })),
    D(cmp(['class as written', 'Chromium computes', 'after the fix'], [
      ['bg-bg-elevated/60', M('ma').nen, M('sua').nen],
      ['border-white/8', M('ma').vien, M('sua').vien],
      ['duration-3000', M('ma').thoiGian, M('sua').thoiGian],
      ['text-text-muted/30', M('ma').chu, M('sua').chu]], { hl: [1] }),
      box('Not invisible — WRONG', 'Each dead class falls back: transparent, Preflight\'s grey-200 border, the 150 ms default, inherited white. The caption meant to be faint is the brightest text.', 'do2')), 'r46'),
    en: 'In Chromium, dead classes are not invisible, they are wrong: a transparent toggle, a light grey border, one hundred fifty milliseconds instead of three seconds, and a bright caption.' },
  { t: 'C and D — a plugin not installed, a value not on the scale', body: two(D(box(`C · needs a plugin — ${NH.C.luot} uses / ${NH.C.so} names`, '<code>prose-*</code> needs <code>@tailwindcss/typography</code>; <code>scrollbar-thin/none/hide</code> need scrollbar plugins. The config says <code>plugins: []</code>. Every one of them is a memory of another project.', 'lam'),
      tn(["$ grep -oE '^\\.w-[0-9]\\\\.5' out.css | sort -u", ...THANG, "$ grep -oE '^\\.duration-[0-9]+' out.css", DUR].join('\n'), { fs: 15, wrap: 62, title: LAB })),
    D(box(`D · off the scale — ${NH.D.luot} uses / ${NH.D.so} names`, `${NH.D.vd.map((v) => `<code>${v[0]}</code>`).join(', ')}. The duration scale stops at 1000; there is no 13th grid column.`, 'lam'),
      box('Changed since August', 'In August <code>w-4.5 / h-4.5 / w-5.5</code> were on this list (18 uses). Today <code>w-4.5</code> and <code>w-5.5</code> generate rules: spacing 4.5 and 5.5 were added to the config on 14/11/2026. Group D shrank from 18 to ' + NH.D.luot + '.', 'xanh')), 'r55'),
    en: 'Group C needs plugins that are not installed. Group D is off the scale; the w four point five icons were fixed on November fourteenth.' },
  { t: 'E — almost right: one digit off', body: two(D(css('/* default opacity scale (v3): 0 5 10 15 20 25 30 … 95 100 */\n.border-white\\/10 { border-color: rgb(255 255 255 / 0.1) }  /* exists */\n/* border-white/8   ⇒ nothing  ⇒ Preflight grey-200 border */\n/* bg-emerald-500/05 ⇒ nothing  (05 is not 5)            */\n\n/* write the value you want in brackets: */\n.border-white\\/\\[0\\.08\\] { … }   /* border-white/[0.08] */', { sm: true }),
      box('Chapter 1 again', 'Tailwind scales are LISTS, not ranges. A value between two steps is not interpolated — it simply does not exist.', 'lam')),
    D(box(`E · ${NH.E.luot} uses / ${NH.E.so} names`, `${NH.E.vd.slice(0, 6).map((v) => `<code>${v[0]}</code>`).join(', ')} … Each differs from a working class by one character.`, 'lam'),
      box('Worst case: the border', 'A missing border colour is not "no border" — <code>border</code> still sets 1px and Preflight paints it grey-200. On a dark card that is a bright outline (previous slide).', 'do2'),
      box('Fix', 'Snap to the scale (<code>/10</code>) or write the value in brackets (<code>/[0.08]</code>).', 'xanh')), 'r46'),
    en: 'Group E is almost right, one digit off the opacity scale. The border case is worse than nothing: it paints a bright grey outline.' },
  { t: 'F — the remainder is NOT all bugs', body: two(D(tn(['F con lai: ' + NH.F.luot + ' luot / ' + NH.F.so + ' ten', ...NH.F.vd.slice(0, 6).map((v) => `    ${v[0].padEnd(20)} ${v[1].padStart(3)}  ${v[2]}`)].join('\n'), { fs: 16, wrap: 62, title: LAB }),
      css('/* image-to-doc/page.tsx — the print CSS is a WHITELIST */\n@media print {\n  body * { visibility: hidden !important; }\n  .vung-in, .vung-in * { visibility: visible !important; }\n}\n/* so .khong-in ("do not print") needs no rule at all */', { sm: true })),
    D(box('Hooks for other programs — keep', '<code>notranslate</code> (Google Translate), <code>cf-turnstile</code> (Cloudflare widget): no CSS rule, on purpose.', 'xanh'),
      box('Leftovers — harmless but misleading', '<code>khong-in</code>: the print CSS already hides everything outside <code>.vung-in</code>, so the class does nothing. <code>markdown-body</code>: github-markdown-css was never installed.', 'lam'),
      box('So F needs a whitelist, not a purge', 'Name the hooks you rely on; ask the author about the rest.', 'do2')), 'r55'),
    en: 'Group F is not all bugs. Some names are hooks for other programs, some are leftovers. It needs a whitelist, not a purge.' },
  { t: 'What a linter can catch — starting tomorrow', body: two(D(tsx(`// eslint.config — eslint-plugin-tailwindcss (Tailwind v3)
rules: {
  'tailwindcss/no-custom-classname': ['error', {
    whitelist: [
      'notranslate', 'cf-turnstile',   // hooks for other programs
      'aw-.*', 'cl-.*', 'fpt-.*',      // the repo's own CSS prefixes
    ],
  }],
}`, { sm: true }),
      box('Check the plugin version', 'The lint rule reads your Tailwind config; make sure the plugin release supports your Tailwind major. The CI audit works for any version.', 'lam')),
    D(steps([
      'Enable the rule: catches A, B, D and most of E as you type — before any build',
      'Run the audit script as a CI step: it also sees template literals that slip past the AST',
      `Gate on the FLOOR: fail when the count rises above ${LUOT}, never on an absolute threshold`,
    ]), box('Why a floor', 'Like Chapter 8: a threshold gets forgotten, a jump gets noticed. Lower the floor every time a group is fixed.', 'lam')), 'r55'),
    en: 'A linter catches most groups at the keyboard. The audit runs in CI. Gate on the floor: fail when the count rises.' },
  { t: 'Trap · in real life · at work', body: two(D(box('Trap', 'Assuming a class with no rule is harmless because nothing errors. No tool complains — that IS the problem: there is no signal to respond to.', 'do2'),
      box('In real life', 'A light switch wired to nothing. Flip it, nothing happens, nobody reports it — until the night someone needs that light.', 'lam')),
    D(box('At work', 'New design token? Grep for its uses before merging. Removing a plugin? Grep its prefix (<code>prose-</code>, <code>scrollbar-</code>). Both took one minute here.', 'xanh'),
      box('Code review question', '"Does this class exist in the built CSS?" — answerable in two seconds with the audit, impossible by reading the diff.', 'lam')), 'r46'),
    en: 'The trap: no error means no signal. In real life, a switch wired to nothing. At work, grep before you add a token or drop a plugin.' },
  { t: 'Silent dead code at scale — Knight Capital, 2012', body: two(D(box('1 August 2012', 'A new trading release reused an old flag. One of eight servers had not been updated and still carried dead code ("Power Peg") behind that flag.', 'do2'),
      box('45 minutes', 'The flag woke the dead code. It sent millions of orders; the firm lost about 460 million dollars and was sold within months (SEC report, 2013).', 'do2')),
    D(box('Same shape as this lesson', 'Code that nobody believed was alive, no alarm when it was, and no inventory of what was dead.', 'lam'),
      box('Defence', 'Inventory dead things on a schedule, delete instead of keep, never reuse a name for a new meaning, and alert on the unexpected — exactly the audit + floor of this lesson.', 'xanh')), 'r46'),
    en: 'Silent dead code at scale: Knight Capital, August twenty twelve, about four hundred sixty million dollars in forty-five minutes.' },
  { t: 'Key terms of this lesson', body: `<div style="display:flex;flex-wrap:wrap;gap:12px">${[
      kw('static class token', 'a literal word inside className'), kw('resolves to nothing', 'no rule anywhere matches it'), kw('harvest', 'collect every class name the CSS defines'), kw('CSS escape', '\\2c  = one comma'),
      kw('false alarm', 'checker bug reported as a code bug'), kw('cause group', 'A alpha · B token · C plugin · D scale · E digit · F rest'), kw('whitelist', 'hooks for other programs'), kw('CI floor', 'fail when the count rises'),
    ].join('')}</div>`, to: true,
    en: 'Key terms: static class token, resolves to nothing, harvest, CSS escape, false alarm, cause group, whitelist, CI floor.' },
  { t: 'Your turn — and what to keep', body: two(steps([
      'Build your real CSS once; harvest class names (decode escapes!)',
      'List static tokens with no rule; test the checker on a known class first',
      'Sort by cause; fix the decision (token, plugin, scale), not each file',
      `Whitelist hooks; add ${c('no-custom-classname')} and a CI floor`,
    ]), box('Keep these', `<ul><li>${PT}% sounds small — it is concentrated</li><li>Dead classes paint WRONG, not nothing</li><li>Decode \\2c or the audit lies</li><li>Gate on the floor (${LUOT})</li></ul>`, 'lam'), ''),
    en: 'Your turn: build, harvest, list, sort by cause, whitelist, and gate on the floor.' },
];
export const slides = lamDeck({ chuong: 'Chapter 9 — Accessibility on the real palette', bai: '9.3' }, S);
