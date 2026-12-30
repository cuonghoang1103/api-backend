/**
 * twc-09-5 — Tailwind CSS · Chương 9 · Bài 9.5 "Chuyển động: lưới chắn THẬT SỰ đầy đủ" (bài web tw-9-5-chuyen-dong) + LAB CHƯƠNG 9 + phỏng vấn. Soạn máy nhà 18/11/2026 (bu1).
 * Số đo THẬT: scratchpad/twc/demo/t9-5.txt (cfg/khoi/ho/fm trên kho d86fa3038) · t9-5c.txt (lab9 đề + lời giải, cham.sh) · do-95.mjs (Chromium reducedMotion no-preference/reduce
 * trên c95/t-css.html = CSS thật của kho, và c95/t-fm.html = framer-motion 11.18.2).
 */
/*DU_LIEU*/
const DU_LIEU = {
 "t9-5:cfg": "$ python3 -c \"import re; t=open('tailwind.config.ts').read(); b=t[t.index('animation: {'):]; print(len(re.findall(r'^\\s*\\\"?[\\w-]+\\\"?: \\\"', b[:b.index('}')], re.M)), 'animation khai trong config')\"\n13 animation khai trong config\n$ grep -rhoE '\\banimate-[a-z0-9-]+' src --include='*.tsx' | sort | uniq -c | sort -rn | head -9\n    759 animate-spin\n    113 animate-pulse\n      9 animate-none\n      7 animate-ping\n      4 animate-aurora-drift-slow\n      2 animate-aurora-drift-slower\n      1 animate-shimmer-sweep\n      1 animate-projector-pulse\n      1 animate-levelup-overlay\n$ grep -rhoE 'motion-(reduce|safe):' src --include='*.tsx' | wc -l\n25",
 "t9-5:khoi": "$ python3 khoi.py\ndong  366   1 selector  .skeleton-shimmer::after\ndong 2707  12 selector  .animate-aurora-drift-slow\ndong 3412   6 selector  .flashcard__inner\ndong 3566   1 selector  .shimmer\ndong 3769   2 selector  .exphub-blob-a\ndong 3880   2 selector  #app-splash img\ndong 3974   2 selector  html.chrome-hidden .app-to\ndong 3982   1 selector  .ptr-panda\ndong 5965  27 selector  .landing-hero-copy\ndong 6164   3 selector  .chat-studio *\ndong 6342   5 selector  .lr-float",
 "t9-5:file:khoi.py": "# khoi.py — doc tung khoi @media (prefers-reduced-motion: reduce) trong globals.css\nimport re\ncss = open('../kho/src/app/globals.css', encoding='utf-8').read()\ncss = re.sub(r'/\\*.*?\\*/', lambda m: '\\n' * m.group(0).count('\\n'), css, flags=re.S)\nfor m in re.finditer(r'@media\\s*\\(prefers-reduced-motion:\\s*reduce\\)\\s*\\{', css):\n    i, d = m.end(), 1                      # dem theo KHOP NGOAC, khong theo dong\n    while d: d += {'{': 1, '}': -1}.get(css[i], 0); i += 1\n    sel = [x.strip() for s in re.findall(r'([^{};]+)\\{', css[m.end():i - 1]) for x in s.split(',')]\n    print(f'dong {css[:m.start()].count(chr(10)) + 1:4}  {len(sel):2} selector  {sel[0][:26]}')\n",
 "t9-5:ho": "$ python3 ho.py\nkhoi @media reduce        : 11\nquy tac animation vo han  : 79\n  chan dung ten           : 33\n  chan nho cha \".. *\"     : 23\n  CSS chet (khong ai dung): 5\n  HO, dang dung trong tsx : 18\n     5  CinematicPlaylist.tsx  .cin-bar-1 …\n     3  CyberPlaylist.tsx      .cyber-bar-1 …\n     3  TrackList.tsx          .track-bar-1 …\n     3  PremiumPlaylist.tsx    .prem-bar-1 …\n     2  ChatMessages.tsx       .led-eye …\n     1  ChatInput.tsx          .input-circuit-focus\n     1  NoteBookmark.tsx       .note-spin",
 "t9-5:file:ho.py": "# ho.py — moi animation VO HAN trong globals.css: co khoi reduce nao chan khong?\nimport re, glob, os\ncss = open('../kho/src/app/globals.css', encoding='utf-8').read()\ncss = re.sub(r'/\\*.*?\\*/', lambda m: '\\n' * m.group(0).count('\\n'), css, flags=re.S)\nkhoi, chan = [], set()\nfor m in re.finditer(r'@media\\s*\\(prefers-reduced-motion:\\s*reduce\\)\\s*\\{', css):\n    i, d = m.end(), 1\n    while d: d += {'{': 1, '}': -1}.get(css[i], 0); i += 1\n    khoi.append((m.start(), i))\n    for s in re.findall(r'([^{};]+)\\{', css[m.end():i - 1]):\n        chan |= {re.sub(r'\\s+', ' ', x.strip()) for x in s.split(',')}\ncha = [s[:-2] for s in chan if s.endswith(' *')]      # '.chat-studio *' ...\ntsx = {p: open(p, encoding='utf-8').read() for p in glob.glob('../kho/src/**/*.tsx', recursive=True)}\nkq = {'ten': [], 'cha': [], 'ho': [], 'chet': []}\nfor m in re.finditer(r'([^{};]+)\\{([^{}]*)\\}', css):\n    if any(a <= m.start() < b for a, b in khoi): continue\n    if not re.search(r'animation[^;]*infinite', m.group(2)): continue\n    sel = re.sub(r'\\s+', ' ', m.group(1).strip())\n    if all(x.strip() in chan for x in sel.split(',')): kq['ten'].append(sel); continue\n    lop = re.findall(r'\\.([\\w-]+)', sel)[-1]\n    dung = [p for p, s in tsx.items() if re.search(r'(?<![\\w-])' + lop + r'(?![\\w-])', s)]\n    if not dung: kq['chet'].append(sel)\n    elif any(all(c.lstrip('.') in tsx[p] for p in dung) for c in cha): kq['cha'].append(sel)\n    else: kq['ho'].append((sel, os.path.basename(dung[0])))\nprint(f'khoi @media reduce        : {len(khoi)}')\nprint(f'quy tac animation vo han  : {sum(map(len, kq.values()))}')\nprint(f'  chan dung ten           : {len(kq[\"ten\"])}')\nprint(f'  chan nho cha \".. *\"     : {len(kq[\"cha\"])}')\nprint(f'  CSS chet (khong ai dung): {len(kq[\"chet\"])}')\nprint(f'  HO, dang dung trong tsx : {len(kq[\"ho\"])}')\nimport collections\nfor p, n in collections.Counter(p for _, p in kq['ho']).most_common(): print(f'    {n:2}  {p:22} ' + [x for x, q in kq['ho'] if q == p][0] + (' …' if n > 1 else ''))\n",
 "t9-5:fm": "$ python3 fm.py\ntep import framer-motion   : 249\ntep goi useReducedMotion   : 27\nMotionConfig reducedMotion : 1  (admin/layout.tsx \"always\")\ntep co repeat: Infinity    : 28  (56 vong lap)\n  co kiem reduce / /admin  : 7\n  KHONG kiem gi            : 21  (42 vong lap)\n    4  /components/music/PremiumNowPlaying.tsx\n    3  /app/dashboard/AvatarCard.tsx\n    3  /app/feed/page.tsx\n    3  /app/music/MusicClient.tsx\n    3  /app/music/now-playing/page.tsx\n    3  /components/home/StatsSection.tsx",
 "t9-5:file:fm.py": "# fm.py — framer-motion: ai lap VO HAN ma khong hoi prefers-reduced-motion?\nimport re, glob\ntep = [p for p in glob.glob('../kho/src/**/*.ts*', recursive=True)]\nsrc = {p: open(p, encoding='utf-8').read() for p in tep}\ndung = [p for p, s in src.items() if re.search(r\"from ['\\\"]framer-motion['\\\"]\", s)]\nKIEM = re.compile(r'useReducedMotion|prefers-reduced-motion|MotionConfig')\nlap = {p: len(re.findall(r'repeat:\\s*Infinity', s)) for p, s in src.items() if 'repeat: Infinity' in s or 'repeat:Infinity' in s}\nco = [p for p in lap if KIEM.search(src[p]) or '/app/admin/' in p]\nho = [p for p in lap if p not in co]\nprint(f'tep import framer-motion   : {len(dung)}')\nprint(f'tep goi useReducedMotion   : {sum(\"useReducedMotion(\" in src[p] for p in src)}')\nprint(f'MotionConfig reducedMotion : {sum(len(re.findall(r\"<MotionConfig[^>]*reducedMotion=\", s)) for s in src.values())}  (admin/layout.tsx \"always\")')\nprint(f'tep co repeat: Infinity    : {len(lap)}  ({sum(lap.values())} vong lap)')\nprint(f'  co kiem reduce / /admin  : {len(co)}')\nprint(f'  KHONG kiem gi            : {len(ho)}  ({sum(lap[p] for p in ho)} vong lap)')\nfor p in sorted(ho, key=lambda p: -lap[p])[:6]: print(f'    {lap[p]}  {p[10:]}')\n",
 "t9-5:dung": "$ npx tailwindcss -c k.config.ts -i g.css -o out.css 2>&1 | tail -1\nDone in 336ms.",
 "t9-5:file:k.config.ts": "// cau hinh THAT cua kho, chi quet trang thu t-*.html\nimport base from '../kho/tailwind.config';\nexport default { ...base, content: ['./t-*.html'] };\n",
 "t9-5c:de": "$ bash cham.sh\nSAI  muted #8a8d91 tren card #303031 = 3.95:1 (buoc 1, can >= 4.5)\nSAI  outline-none khong vong thay the: 1 (buoc 2)\nSAI  animate-sao-nen co khoi reduce chan (buoc 3)\nOK   spinner van quay khi bat giam chuyen dong (buoc 4: khong dung * hay chan animate-spin)",
 "t9-5c:file:tailwind.config.js": "module.exports = {\n  content: ['./src/**/*.html'],\n  theme: { extend: {\n    colors: { card: '#303031', muted: '#8a8d91' },\n    animation: { 'sao-nen': 'sao 6s ease-in-out infinite' },\n    keyframes: { sao: { '50%': { opacity: '.3', transform: 'scale(1.4)' } } },\n  } },\n};\n",
 "t9-5c:file:in.css": "@tailwind base;\n@tailwind components;\n@tailwind utilities;\n",
 "t9-5c:file:src/index.html": "<div class=\"bg-card p-6 rounded-xl\">\n  <span class=\"animate-sao-nen\">✦</span>\n  <h2 class=\"text-white\">Báo sự cố</h2>\n  <p class=\"text-muted\">Mô tả ngắn gọn, đội trực sẽ trả lời.</p>\n  <input class=\"outline-none bg-card text-white\" placeholder=\"Email liên hệ\">\n  <span class=\"animate-spin\">⟳</span> <span class=\"text-muted\">đang gửi…</span>\n</div>\n",
 "t9-5c:file:build.sh": "npx tailwindcss -c tailwind.config.js -i in.css -o out.css 2>&1 | tail -1\n",
 "t9-5c:file:cham.sh": "#!/bin/bash\n# cham.sh — CHAM BANG MAY lab Chuong 9: doc tailwind.config.js, src/*.html va out.css SAU KHI DUNG.\nd=0; ok() { echo \"OK   $1\"; }; sai() { echo \"SAI  $1\"; d=1; }\nbash build.sh >/dev/null 2>&1 || sai \"build.sh loi\"\npython3 - <<'PY' || d=1\nimport re, glob, sys\ncfg = open('tailwind.config.js').read(); css = open('out.css').read()\nhtml = ' '.join(open(p).read() for p in glob.glob('src/**/*.html', recursive=True))\nd = 0\ndef ok(s): print('OK  ', s)\ndef sai(s):\n    global d; print('SAI ', s); d = 1\ndef lum(h):\n    f = lambda c: c / 12.92 if c <= 0.03928 else ((c + 0.055) / 1.055) ** 2.4\n    r, g, b = (f(int(h[i:i + 2], 16) / 255) for i in (1, 3, 5)); return 0.2126 * r + 0.7152 * g + 0.0722 * b\nmau = dict(re.findall(r\"(\\w+): '(#[0-9a-fA-F]{6})'\", cfg))\na, b = sorted([lum(mau['muted']), lum(mau['card'])]); t = (b + .05) / (a + .05)\n(ok if t >= 4.5 else sai)(f\"muted {mau['muted']} tren card {mau['card']} = {t:.2f}:1 (buoc 1, can >= 4.5)\")\nlop = re.findall(r'class=\"([^\"]*)\"', html)\ntran = [c for c in lop if 'outline-none' in c and not re.search(r'focus(-visible)?:(ring|outline|border)', c)]\n(ok if not tran else sai)(f'outline-none khong vong thay the: {len(tran)} (buoc 2)')\nkhoi = []\nfor m in re.finditer(r'@media \\(prefers-reduced-motion: reduce\\)\\s*\\{', css):\n    i, k = m.end(), 1\n    while k: k += {'{': 1, '}': -1}.get(css[i], 0); i += 1\n    khoi.append(css[m.end():i - 1])\nsel = ' '.join(re.findall(r'([^{};]+)\\{', ' '.join(khoi)))\n(ok if '.animate-sao-nen' in sel else sai)('animate-sao-nen co khoi reduce chan (buoc 3)')\n(sai if re.search(r'(^|[\\s,])\\*|\\.animate-spin', sel) else ok)('spinner van quay khi bat giam chuyen dong (buoc 4: khong dung * hay chan animate-spin)')\nsys.exit(d)\nPY\nexit $d\n",
 "t9-5c:giai": "$ bash cham.sh; echo \"ma thoat $?\"\nOK   muted #a8abb0 tren card #303031 = 5.72:1 (buoc 1, can >= 4.5)\nOK   outline-none khong vong thay the: 0 (buoc 2)\nOK   animate-sao-nen co khoi reduce chan (buoc 3)\nOK   spinner van quay khi bat giam chuyen dong (buoc 4: khong dung * hay chan animate-spin)\nma thoat 0",
 "css:no-preference": [
  {
   "lop": "animate-spin",
   "chay": 1,
   "ten": "spin"
  },
  {
   "lop": "animate-pulse",
   "chay": 1,
   "ten": "pulse"
  },
  {
   "lop": ".note-spin (Notes)",
   "chay": 1,
   "ten": "note-spin"
  },
  {
   "lop": "animate-aurora-drift-slow",
   "chay": 1,
   "ten": "auroraDrift1"
  },
  {
   "lop": "animate-projector-pulse",
   "chay": 1,
   "ten": "projectorPulse"
  },
  {
   "lop": ".scroll-cue",
   "chay": 1,
   "ten": "scrollCuePulse"
  },
  {
   "lop": ".cyber-bar-1",
   "chay": 1,
   "ten": "cyber-bar-1"
  },
  {
   "lop": ".cinematic-glow-pulse",
   "chay": 1,
   "ten": "cinematic-glow-pulse"
  },
  {
   "lop": ".led-eye",
   "chay": 1,
   "ten": "led-blink"
  },
  {
   "lop": ".input-circuit-focus",
   "chay": 1,
   "ten": "circuit-pulse"
  },
  {
   "lop": "animate-shimmer-sweep",
   "chay": 1,
   "ten": "shimmerSweep"
  }
 ],
 "fm:no-preference": [
  {
   "id": "a",
   "chay": true,
   "t1": "matrix(1, 0, 0, 1, 92.2667, 0) 1",
   "t2": "matrix(1, 0, 0, 1, 154.4, 0) 1"
  },
  {
   "id": "b",
   "chay": true,
   "t1": "matrix(1, 0, 0, 1, 92.2667, 0) 1",
   "t2": "matrix(1, 0, 0, 1, 154.4, 0) 1"
  },
  {
   "id": "c",
   "chay": true,
   "t1": "none 0.539067",
   "t2": "none 0.228"
  },
  {
   "id": "d",
   "chay": true,
   "t1": "matrix(1, 0, 0, 1, 92.2667, 0) 1",
   "t2": "matrix(1, 0, 0, 1, 154.4, 0) 1"
  }
 ],
 "css:reduce": [
  {
   "lop": "animate-spin",
   "chay": 1,
   "ten": "spin"
  },
  {
   "lop": "animate-pulse",
   "chay": 1,
   "ten": "pulse"
  },
  {
   "lop": ".note-spin (Notes)",
   "chay": 1,
   "ten": "note-spin"
  },
  {
   "lop": "animate-aurora-drift-slow",
   "chay": 0,
   "ten": "none"
  },
  {
   "lop": "animate-projector-pulse",
   "chay": 0,
   "ten": "none"
  },
  {
   "lop": ".scroll-cue",
   "chay": 0,
   "ten": "none"
  },
  {
   "lop": ".cyber-bar-1",
   "chay": 1,
   "ten": "cyber-bar-1"
  },
  {
   "lop": ".cinematic-glow-pulse",
   "chay": 1,
   "ten": "cinematic-glow-pulse"
  },
  {
   "lop": ".led-eye",
   "chay": 1,
   "ten": "led-blink"
  },
  {
   "lop": ".input-circuit-focus",
   "chay": 1,
   "ten": "circuit-pulse"
  },
  {
   "lop": "animate-shimmer-sweep",
   "chay": 1,
   "ten": "shimmerSweep"
  }
 ],
 "fm:reduce": [
  {
   "id": "a",
   "chay": true,
   "t1": "matrix(1, 0, 0, 1, 93.3333, 0) 1",
   "t2": "matrix(1, 0, 0, 1, 153.333, 0) 1"
  },
  {
   "id": "b",
   "chay": false,
   "t1": "matrix(1, 0, 0, 1, 160, 0) 1",
   "t2": "matrix(1, 0, 0, 1, 160, 0) 1"
  },
  {
   "id": "c",
   "chay": true,
   "t1": "none 0.533467",
   "t2": "none 0.233467"
  },
  {
   "id": "d",
   "chay": false,
   "t1": "none 1",
   "t2": "none 1"
  }
 ]
};
/*HET_DU_LIEU*/
import { lamDeck, tn, css, tsx, br, box, two, steps, kw, c, cmp } from './_twc-en.mjs';

export const deck = { key: 'twc-09-5', code: 'TWC 9.5', title: 'Motion: is the guard really complete?', sub: 'Chapter 9 · Lesson 9.5' };
const O = (k) => { const v = DU_LIEU[k]; if (v === undefined) throw new Error('thiếu ' + k); return v; };
const D = (...a) => `<div>${a.join('')}</div>`;
const doan = (k, dau) => { const ls = O(k).split('\n'); const i = ls.findIndex((l) => l.startsWith('$ ') && l.includes(dau)); if (i < 0) throw new Error('không thấy ' + dau + ' trong ' + k); const r = []; for (let j = i + 1; j < ls.length && !ls[j].startsWith('$ '); j++) r.push(ls[j]); return r; };
const LAB = 'terminal — home lab · Python 3 (real)', KHO = 'frontend/ of cuongthai.com · 18/11/2026 (real)';

// ── số đo (chạy thật · máy nhà 18/11/2026)
const NCFG = +doan('t9-5:cfg', 'python3 -c')[0].split(' ')[0];
const DUNG = doan('t9-5:cfg', 'uniq -c').map((l) => l.trim().split(/\s+/)).map(([n, t]) => [t, +n]);
const DN = Object.fromEntries(DUNG);
const MR = +doan('t9-5:cfg', 'motion-(reduce')[0].trim();
const KHOI = doan('t9-5:khoi', 'khoi.py');
const HO = doan('t9-5:ho', 'ho.py');
const ho = (dau) => +HO.find((l) => l.trim().startsWith(dau)).split(':').at(-1).trim();
const NK = ho('khoi'), TONG = ho('quy tac'), CTEN = ho('chan dung'), CCHA = ho('chan nho'), CHET = ho('CSS chet'), NHO = ho('HO,');
const FM = doan('t9-5:fm', 'fm.py');
const fm = (dau) => FM.find((l) => l.trim().startsWith(dau)).split(':').slice(1).join(':').trim();
const FIMP = +fm('tep import'), FHOOK = +fm('tep goi');
const FHO = +fm('KHONG kiem').split(' ')[0], NLAPHO = +fm('KHONG kiem').match(/\((\d+)/)[1];
const LR = FM.find((l) => l.startsWith('tep co repeat')).match(/: (\d+)\s+\((\d+)/), FLAP = +LR[1], NLAP = +LR[2];
const R = (rm) => O(`css:${rm}`), F = (rm) => O(`fm:${rm}`);
const CHAYR = R('reduce').filter((r) => r.chay).length;
if (NK !== 11 || TONG !== 79 || NHO !== 18 || FIMP !== 249 || FHO !== 21 || CHAYR !== 8 || F('reduce')[0].chay !== true || F('reduce')[1].chay !== false || F('reduce')[2].chay !== true || F('reduce')[3].chay !== false) throw new Error('số 9.5 đổi');
const DE = doan('t9-5c:de', 'cham.sh'), GIAI = doan('t9-5c:giai', 'cham.sh');
const vn = (n) => n.toLocaleString('en-US');

export const S = [
  { cover: true, nhan: 'Chapter 9 · Lesson 9.5', t: 'Motion:<br>is the guard<br>really complete?', sub: `Reading the CSS blocks, every ambient animation looks suppressed. Audited from the RULE side: ${TONG} infinite animations, ${NHO} still run with "reduce motion" on. Then the Chapter 9 lab.`,
    en: 'Lesson nine point five: motion. Is the reduced motion guard really complete? Then the chapter nine lab.' },
  { t: 'What you will take away from this lesson', to: true, giua: true, body: `<ul>
    <li>Two kinds of motion: <b>infrastructure</b> (spinners — keep) vs <b>ambient</b> (decoration — let users stop it)</li>
    <li>Read the ${NK} <code>prefers-reduced-motion</code> blocks by brace matching — then audit the other way round</li>
    <li>Chromium with "reduce motion" on: what stops, and the ${NHO} rules that keep running</li>
    <li><code>framer-motion</code>: ${FIMP} files, and what <code>MotionConfig</code> really turns off</li>
    <li>A real attack with animated images · <b>Chapter 9 lab</b> · interview questions</li></ul>`,
    en: 'Five takeaways: two kinds of motion, the suppression blocks, Chromium with reduce motion on, framer motion, and the chapter nine lab.' },
  { t: 'Two kinds of motion — and what the standard asks', body: two(D(box('Infrastructure — KEEP it moving', 'Spinners, a pulsing "loading" dot, a typing indicator. They tell the user the machine is <b>working</b>. Freeze a spinner and people think the app hung.', 'xanh'),
      box('Ambient — let the user STOP it', 'Drifting aurora backgrounds, glowing borders, equaliser bars, blinking robot eyes. Decoration that loops forever, for no task.', 'do2')),
    D(cmp(['WCAG 2.2', 'level', 'asks'], [['2.2.2 Pause, Stop, Hide', 'A', 'motion that starts by itself and lasts &gt; 5 s can be paused or hidden'], ['2.3.3 Animation from Interactions', 'AAA', 'motion triggered by interaction can be disabled'], ['2.3.1 Three Flashes', 'A', 'nothing flashes more than 3 times per second']], { hl: [0] }),
      box('Easy mistake: citing only 2.3.3', '2.3.3 is <b>AAA</b>. Infinite ambient loops already fall under <b>2.2.2, level A</b>. <code>prefers-reduced-motion</code> is the cheapest way to honour both.', 'lam')), 'r46'),
    en: 'Two kinds of motion: infrastructure, which should keep moving, and ambient decoration, which users must be able to stop. WCAG two point two point two, level A, already covers infinite loops.' },
  { t: 'The animations declared, and where they run', body: two(D(tn(['$ python3 -c "…count keys in animation: { … }"', `${NCFG} animation khai trong config`, "$ grep -rhoE '\\banimate-[a-z0-9-]+' src | sort | uniq -c | sort -rn", ...doan('t9-5:cfg', 'uniq -c'), "$ grep -rhoE 'motion-(reduce|safe):' src | wc -l", String(MR)].join('\n'), { fs: 15, wrap: 56, title: KHO })),
    D(cmp(['', 'August 2026', '18/11/2026'], [['animations in config', '13', String(NCFG)], ['animate-spin', '551', vn(DN['animate-spin'])], ['animate-pulse', '102', String(DN['animate-pulse'])], ['animate-none', '5', String(DN['animate-none'])], ['motion-reduce: / motion-safe:', '10', String(MR)]], { hl: [1] }),
      box('Spin and pulse dominate', `${vn(DN['animate-spin'] + DN['animate-pulse'])} of the uses are loading indicators — infrastructure. The ambient ones are a handful of classes, plus plain-CSS animations that never appear as <code>animate-*</code>.`, 'lam')), 'r55'),
    en: `Thirteen animations in the config. Spin and pulse are most of the uses, and they are loading indicators. The ambient ones are few, plus plain CSS animations.` },
  { t: 'Reading the suppression blocks — by brace matching', body: two(D(css(`# khoi.py (shortened) — every reduce block in globals.css
css = open('../kho/src/app/globals.css').read()
for m in re.finditer(r'@media\\s*\\(prefers-reduced-motion:'
                     r'\\s*reduce\\)\\s*\\{', css):
    i, d = m.end(), 1        # count BRACES, not lines
    while d:
        d += {'{': 1, '}': -1}.get(css[i], 0); i += 1
    sel = selectors(css[m.end():i - 1])
    print(line_no(m), len(sel), sel[0])`, { sm: true, lang: 'python' }),
      box('Why brace matching', 'Blocks nest (<code>@layer base { @media … { … } }</code>) and hold several rules. Counting lines cuts them; counting braces does not (lesson 7.1).', 'lam')),
    D(tn(['$ python3 khoi.py', ...KHOI].join('\n'), { fs: 15, wrap: 60, title: LAB }),
      box(`${NK} blocks today — 9 in August`, 'New since: the landing robot (27 selectors, including <code>.landing-robot-rail *</code>) and the <code>.lr-*</code> block. The big block moved from line 2509 to 2707.', 'xanh')), 'r55'),
    en: `Reading the suppression blocks by brace matching: eleven blocks today, nine in August.` },
  { t: 'Audit the OTHER way round — from every infinite animation', body: two(D(tn(['$ python3 ho.py', ...HO].join('\n'), { fs: 15, wrap: 60, title: LAB })),
    D(box('The first audit read the blocks', 'and checked them against the <b>config</b>. That proves the blocks cover what the config declares — not what the CSS actually runs.', 'lam'),
      box('ho.py starts from the other end', `Every rule in globals.css whose animation is <code>infinite</code> (${TONG}), then: blocked by name (${CTEN}), blocked by a parent <code>.x *</code> (${CCHA}), dead CSS (${CHET}), or <b>still open (${NHO})</b>.`, 'xanh'),
      box('Not "guard complete"', `${NHO} infinite animations in live components have no block: playlist equaliser bars, the cinematic glow, the chat robot's LED eyes, the pulsing chat input.`, 'do2')), 'r55'),
    en: `Audit the other way round: start from every infinite animation. Seventy nine rules; eighteen in live components have no block.` },
  { t: 'NEW — Chromium with "reduce motion" ON', body: two(D(br('twc-09-5', 'css-reduce', { url: 'real CSS · reducedMotion: reduce', vp: 640, h: 644, w: 450, markIn: true })),
    D(cmp(['class (real CSS)', 'no preference', 'reduce'], R('reduce').map((r, i) => [r.lop.replace(' (Notes)', ''), R('no-preference')[i].chay ? 'runs' : 'stops', r.chay ? '<b>runs</b>' : 'stops']), { hl: [6, 7, 8, 9] }),
      box('Measured, not read', '<code>el.getAnimations()</code> under Playwright <code>reducedMotion</code>: 3 stop, the open ones loop on.', 'lam')), 'r46'),
    en: 'Chromium with reduce motion on. The three blocked classes stop; the spinners keep turning, correctly; and the ambient classes with no block keep looping.' },
  { t: 'Where the guard lives — and the false alarm', body: two(D(css(`/* centralised — one file, one read (what this repo mostly does) */
@media (prefers-reduced-motion: reduce) {
  .animate-aurora-drift-slow,
  .animate-aurora-drift-slower { animation: none; }
}`, { sm: true }), tsx(`// scattered — on each element (Tailwind docs style)
<div className="animate-aurora-drift-slow
  motion-reduce:animate-none" />`, { sm: true })),
    D(box('A false alarm, narrowly avoided', `Counting <code>motion-reduce:</code> in JSX (10 then, ${MR} now) nearly produced "this repo does NOT guard motion". The guard lived in CSS blocks instead.`, 'lam'),
      box('The same mistake, one level up', 'Reading only the blocks nearly produced "the guard IS complete". Both errors come from checking one side. Start from what <b>runs</b>, then look for what stops it.', 'do2')), 'r55'),
    en: 'Centralised blocks are easier to audit than scattered utilities. But checking only one side fooled the audit twice. Start from what runs.' },
  { t: `Closing the ${NHO} — sort before you block`, body: two(D(cmp(['open rule', 'kind', 'action'], [['.note-spin (Notes)', 'spinner', 'keep'], ['.mech-pulse-dot (chat)', 'typing indicator', 'keep'], ['.cyber/track/prem/cin-bar-1..3', 'equaliser bars ×12', '<b>block</b>'], ['.cinematic-glow/dot-pulse', 'ambient ×2', '<b>block</b>'], ['.led-eye · .input-circuit-focus', 'ambient ×2', '<b>block</b>']], { hl: [2, 3, 4] })),
    D(css(`@media (prefers-reduced-motion: reduce) {
  .cyber-bar-1, .cyber-bar-2, .cyber-bar-3,
  .track-bar-1, .track-bar-2, .track-bar-3,
  .prem-bar-1,  .prem-bar-2,  .prem-bar-3,
  .cin-bar-1,   .cin-bar-2,   .cin-bar-3,
  .cinematic-glow-pulse, .cinematic-dot-pulse,
  .led-eye, .input-circuit-focus { animation: none; }
}`, { sm: true }),
      box('Then verify, both ways', 'Re-run <code>ho.py</code>: only the two kept rules stay open. Re-run Chromium: <code>getAnimations()</code> under reduce lists only spinners.', 'lam'),
      box('16 to block, 2 to keep', 'Equaliser bars still say "playing" when frozen at mid-height. The spinner and the typing dots carry information — they stay.', 'xanh')), 'r55'),
    en: 'Sort before you block: two of the eighteen are a spinner and a typing indicator, keep them. Sixteen ambient rules get one more block.' },
  { t: 'Trap — the sledgehammer on html', body: two(D(css(`/* tempting: one rule, "done" */
@media (prefers-reduced-motion: reduce) {
  *, *::before, *::after {
    animation: none !important;
    transition: none !important;
  }
}`, { sm: true }),
      box('What it also kills', `${vn(DN['animate-spin'])} <code>animate-spin</code> + ${DN['animate-pulse']} <code>animate-pulse</code>. The spinner freezes while the request is pending; a user with a vestibular disorder now thinks the app crashed.`, 'do2')),
    D(box('Where it IS right', '<code>.chat-studio *</code> scopes the hammer to a region with no spinners. Scope is the whole difference.', 'xanh'),
      box('A softer reset you will see online', '<code>animation-duration: 0.01ms; animation-iteration-count: 1</code> — it still stops every spinner. Use it only with an exception for loading indicators.', 'lam')), 'r55'),
    en: 'The trap: the sledgehammer on every element. It freezes the spinners too. Scoped to a region with no spinners, it is fine.' },
  { t: `framer-motion — ${FIMP} files, who asks?`, body: two(D(tn(['$ python3 fm.py', ...FM].join('\n'), { fs: 14, wrap: 64, title: LAB })),
    D(cmp(['', 'August 2026', '18/11/2026'], [['files importing framer-motion', '34', String(FIMP)], ['files calling useReducedMotion', '0', String(FHOOK)], ['MotionConfig reducedMotion', '—', '1 (/admin, "always")'], ['files with repeat: Infinity', '—', `${FLAP} (${NLAP} loops)`], ['…with no check at all', '—', `<b>${FHO} (${NLAPHO} loops)</b>`]], { hl: [4] }),
      box('The real gap is bigger and different', `Not "nobody calls the hook" — ${FHOOK} files do. It is ${FHO} files with infinite loops that never ask, including the home page stats and the music player.`, 'do2')), 'r46'),
    en: `framer motion is in ${FIMP} files. Twenty seven already call the hook. The gap: twenty one files with infinite loops that never ask.` },
  { t: 'NEW — what framer-motion turns off, measured', body: two(D(br('twc-09-5', 'fm-reduce', { url: 'framer-motion · reducedMotion: reduce', vp: 640, h: 250, w: 520, markIn: true }),
      tsx(`<MotionConfig reducedMotion="user">   // B, C
  <motion.div animate={{ x: [0, 160] }} … />
</MotionConfig>
const giam = useReducedMotion();          // D
<motion.div animate={giam ? undefined : …} />`, { sm: true })),
    D(cmp(['variant', 'no preference', 'reduce'], F('reduce').map((r, i) => [['A plain motion.div', 'B MotionConfig: x', 'C MotionConfig: opacity', 'D useReducedMotion'][i], F('no-preference')[i].chay ? 'runs' : 'stops', r.chay ? '<b>runs</b>' : 'stops']), { hl: [0, 2] }),
      box('Framer does nothing by default', 'A: a plain infinite loop keeps running with reduce on — measured, not assumed.', 'do2'),
      box('MotionConfig "user" is partial', 'B: transforms (x, scale, rotate) jump to the end. C: opacity and colour keep animating — by design. For loops, D (the hook) is the sure switch.', 'lam')), 'r46'),
    en: 'Measured in Chromium: a plain framer loop keeps running. MotionConfig user stops transforms but not opacity. The hook stops everything.' },
  { t: `Fixing the framer side — one line, then ${FHO} files`, body: two(D(tsx(`// app/layout.tsx — ONE line for the whole app
import { MotionConfig } from 'framer-motion';
<MotionConfig reducedMotion="user">{children}</MotionConfig>

// each infinite loop: ask, and decide
const giam = useReducedMotion();
<motion.div animate={giam ? undefined : { rotate: 360 }}
  transition={{ repeat: Infinity, duration: 8 }} />`, { sm: true })),
    D(steps(['Wrap the root in <code>MotionConfig reducedMotion="user"</code> — /admin already uses "always"', `Walk the ${FHO} files with <code>repeat: Infinity</code>: ambient ⇒ hook; spinner ⇒ keep`, 'Lint rule: <code>repeat: Infinity</code> in a file with no <code>useReducedMotion</code> ⇒ warning']),
      box('Why both', 'The root config catches short enter/exit transforms; the hook is needed for opacity loops and anything you want to keep as a still frame.', 'xanh')), 'r55'),
    en: 'Fix the framer side: one MotionConfig at the root, the hook on each infinite loop, and a lint rule.' },
  { t: 'The Notes region — the suspected gap, measured', body: two(D(box('The fear', 'Notes is the exception for <code>dark:</code> (Chapter 2). Someone could add an ambient animation there and no block would cover it.', 'lam'),
      box('What runs there today', 'One infinite rule: <code>.note-spin</code> in <code>NoteBookmark.tsx</code> — a <b>spinner</b>. Chromium: it keeps turning with reduce on, which is correct.', 'xanh')),
    D(box('So the gap is not Notes', `It is anywhere new motion is added without a block — music, chat, home page. The ${NHO} open CSS rules and ${FHO} framer files prove the pattern repeats.`, 'do2'),
      box('A guard that scales', 'Run <code>ho.py</code> in CI: any NEW infinite animation with no block and not on an "infrastructure" allow-list fails the build.', 'xanh')), 'r55'),
    en: 'The Notes region holds one infinite rule today, a spinner, correctly left running. The real gap is any new motion added without a block.' },
  { t: 'Trap · in real life · at work', body: two(D(box('Trap', 'Testing with your own settings. Most developers never turn on "reduce motion", so every check looks fine. The users who need it are the ones who never report it — they just leave.', 'do2'),
      box('In real life — iOS 7, 2013', 'The new parallax and zoom animations made some users nauseous. An update weeks later made <b>Reduce Motion</b> switch the zooms off too; that setting is what <code>prefers-reduced-motion</code> reads today.', 'lam')),
    D(box('At work', 'DevTools ⇒ Rendering ⇒ "Emulate CSS prefers-reduced-motion: reduce" (or the OS setting). Open the three busiest pages: anything still drifting or glowing?', 'xanh'),
      box('Interview angle', '"How do you support reduced motion?" — media query blocks for ambient CSS, the framer hook for JS loops, keep loading indicators, test with emulation.', 'lam')), 'r46'),
    en: 'Trap: testing with your own settings. In real life, iOS seven in twenty thirteen made some users nauseous, and an update extended Reduce Motion. At work, emulate it in DevTools.' },
  { t: 'When animation is the weapon — Eichenwald, 2016', body: two(D(box('December 2016 — a GIF as an assault', 'Journalist Kurt Eichenwald, who has epilepsy and had written about it, received a tweet with a rapidly flashing strobe GIF and the words "you deserve a seizure". He had one.', 'do2'),
      box('March 2017 — arrest', 'The FBI traced the account and arrested the sender in Maryland. A Texas grand jury indicted him for aggravated assault with a deadly weapon — the deadly weapon being the animated image.', 'do2')),
    D(box('Not a one-off', 'March 2008: attackers flooded the Epilepsy Foundation forum with flashing images. November 2020: flashing images were posted under the Foundation\'s hashtags; Twitter then disabled animated PNGs.', 'lam'),
      box('Defence', '<ul><li>No content flashes more than 3 times a second (WCAG 2.3.1)</li><li>User-uploaded animated media: no autoplay, or a still preview — especially when reduce motion is on</li><li>Honour <code>prefers-reduced-motion</code> on everything you ship</li></ul>', 'xanh')), 'r46'),
    en: 'When animation is the weapon: in December twenty sixteen a flashing GIF triggered a seizure in journalist Kurt Eichenwald. The sender was arrested in March twenty seventeen.' },
  { t: 'Chapter 9 lab — the starter', body: two(D(tn(O('t9-5c:file:tailwind.config.js').trimEnd(), { fs: 14, wrap: 60, title: 'lab9 — tailwind.config.js (starter)' }),
      tn(O('t9-5c:file:src/index.html').trimEnd(), { fs: 13, wrap: 58, title: 'lab9 — src/index.html (starter)' })),
    D(tn(['$ bash cham.sh', ...DE].join('\n'), { fs: 13, wrap: 64, title: 'lab9 — grading script (real run)' }),
      box('One card, three Chapter 9 bugs', 'Muted text that fails AA on the card (9.1), an input with a bare <code>outline-none</code> (9.4), an ambient sparkle with no reduce block (9.5). And a spinner that must keep turning.', 'do2')), 'r55'),
    en: 'The chapter nine lab: one card with three chapter nine bugs. Muted text fails contrast, an input has no focus ring, a sparkle loops with no reduce block. The script fails three checks.' },
  { t: 'Chapter 9 lab — tasks, rubric, challenge', body: two(steps([
      'Change <code>muted</code> so it reaches ≥ 4.5:1 on <code>card</code> (9.1 — the WCAG formula)',
      'Give the input a ring in the SAME class string, offset colour = card (9.4)',
      'Add a reduce block for <code>animate-sao-nen</code> (9.5)',
      'Keep the spinner turning — no <code>*</code>, no blocking <code>animate-spin</code> (9.5 trap)']),
    D(box('Rubric — graded by a machine', '<code>bash cham.sh</code> ⇒ <b>exit 0</b>. It reads the config, the HTML and the BUILT out.css — the block must survive the build.', 'xanh'),
      box('Hint ladder', '1) 9.1 slide "the formula" · 2) 9.4 "one shared mixin" · 3) this lesson, the khoi.py slide · 4) the sledgehammer slide', 'lam'),
      box('Challenge', 'Open the page in Chromium with reduced motion emulated, and confirm with <code>getAnimations()</code> what still plays.', 'lam')), 'r55'),
    en: 'Four tasks: fix the muted colour, add a focus ring in the same string, add a reduce block for the sparkle, and keep the spinner turning. The script must exit zero.' },
  { t: 'What an interviewer will ask', body: D(cmp(['question', 'a good answer'], [
      ['How do you check a colour pair passes AA?', 'Relative luminance ratio ≥ 4.5:1 for body text (3:1 large); measure every theme, not one'],
      ['A designer wants outline: none on inputs. Your answer?', 'Fine if a replacement ring is in the same class string — focus-visible, with an offset colour'],
      ['How do you support reduced motion?', 'Block ambient loops in a media query, ask in JS (useReducedMotion), keep spinners'],
      ['Why not * { animation: none } on reduce?', 'It freezes loading indicators; users think the app hung — scope it'],
      ['How do you keep accessibility from regressing?', 'Scripts in CI with a floor: contrast pairs, outline-none pairs, open infinite animations']], { hl: [] }),
    box('How to answer', 'Name the criterion, give one measured number, say how you would verify it in the browser. "I emulated reduce motion and listed getAnimations()" beats "we use a library".', 'xanh')),
    en: 'What an interviewer will ask: checking contrast, removing outlines safely, supporting reduced motion, why not the sledgehammer, and keeping accessibility from regressing.' },
  { t: 'Key terms of this lesson', body: `<div style="display:flex;flex-wrap:wrap;gap:12px">${[
      kw('prefers-reduced-motion', 'the OS "reduce motion" setting'), kw('ambient motion', 'decoration that loops'), kw('infrastructure motion', 'spinners, loading dots'), kw('WCAG 2.2.2', 'Pause, Stop, Hide — level A'),
      kw('getAnimations()', 'what is actually playing'), kw('MotionConfig', 'framer default for a subtree'), kw('useReducedMotion', 'ask, then decide'), kw('WCAG 2.3.1', 'no more than 3 flashes per second'),
    ].join('')}</div>`, to: true,
    en: 'Key terms: prefers reduced motion, ambient and infrastructure motion, WCAG two point two point two, getAnimations, MotionConfig, useReducedMotion, and three flashes.' },
  { t: 'Chapter 9 in one slide — and your turn', body: two(cmp(['lesson', 'keep this'], [
      ['9.1', 'measure contrast with the formula, on EVERY theme'], ['9.2', 'a block-list of dark hex values expires — re-measure it'],
      ['9.3', 'a class with no rule paints something WRONG, not nothing'], ['9.4', 'remove the ring only if you put one back'], ['9.5', 'audit motion from what RUNS; keep spinners']], { hl: [] }),
    steps(['Do the Chapter 9 lab until <code>cham.sh</code> exits 0', 'Emulate reduce motion on your three busiest pages', 'Put one accessibility script in CI with a floor']), 'r64'),
    en: 'Chapter nine in one slide: contrast on every theme, expiring block lists, dead classes, focus rings, and motion audited from what runs. Your turn: the lab until the script exits zero.' },
];
export const slides = lamDeck({ chuong: 'Chapter 9 — Accessibility on the real palette', bai: '9.5' }, S);
