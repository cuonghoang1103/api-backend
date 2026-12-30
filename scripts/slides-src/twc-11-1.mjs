/**
 * twc-11-1 — Tailwind CSS · Chương 11 · Bài 11.1 "Cái SỐNG QUA đo lường" (bài web tw-11-1-song-qua) + LAB CHƯƠNG 11 + phỏng vấn. Soạn máy nhà 18/11/2026 (bu1).
 * Số đo THẬT: scratchpad/twc/demo/t11-1.txt (lab c111: cùng trang thử dựng bằng Tailwind 3.4.19 VÀ 4.3.5, ba-cot.mjs = Chromium computed;
 * ap/ = @apply vs tiện ích trần; layer.py = đếm dòng @layer cách sai vs khớp ngoặc; đo lại cột B trên kho 16097cebd)
 * + demo/t11-1c.txt (LAB 11: lab11 đề · lab11mau mẫu bước 1 · lab11giai lời giải, KHÔNG chiếu · lab11bay bẫy khớp ngoặc quên chú thích).
 */
/*DU_LIEU*/
const DU_LIEU = {
 "t11-1:a3": "$ npx tailwindcss -c k3.config.js -i in3.css -o o3.css 2>&1 | tail -1\nDone in 166ms.\n$ grep -nE '^\\.(mt-|text-(red|blue))|^\\.rc' o3.css | tr -d '{' | tr '\\n' ' '\n109:.rc .body  113:.mt-1  117:.mt-10  121:.mt-12  125:.mt-16  129:.mt-2  133:.mt-20  137:.mt-24  141:.mt-32  145:.mt-4  149:.mt-6  153:.mt-8  189:.text-blue-500  194:.text-red-500  \n$ echo \"@layer con lai trong o3.css: $(grep -c '@layer' o3.css)\"\n@layer con lai trong o3.css: 0\n$ echo \"mt-7 khong co trong nguon -> quy tac .mt-7: $(grep -c '^\\.mt-7 ' o3.css)\"\nmt-7 khong co trong nguon -> quy tac .mt-7: 0",
 "t11-1:file:t-a3.html": "<!doctype html><html lang=\"vi\"><head><meta charset=\"utf-8\"><title>t-a</title><link rel=\"stylesheet\" href=\"o3.css\"></head>\n<body style=\"font-family: system-ui, sans-serif; margin: 0; padding: 14px 18px; background: #fff; font-size: 22px\">\n<div id=\"m\" class=\"mt-32 mt-8 mt-1 mt-10 mt-12 mt-16 mt-2 mt-20 mt-24 mt-4 mt-6 bg-sky-100 px-3\">#m · mt-32 mt-8 mt-1 … (11 lớp)</div>\n<p id=\"c\" class=\"text-red-500 text-blue-500 font-bold\">#c · text-red-500 text-blue-500</p>\n<div class=\"rc\"><p id=\"l\" class=\"body text-red-500 font-bold\">#l · .rc .body + text-red-500</p></div>\n<div id=\"k\" class=\"text-blue-500 p-8 bg-slate-100\" style=\"--mau: rgb(147, 51, 234)\"><div id=\"k1\" class=\"bg-[var(--mau)] text-white px-2\">#k1 · bg-[var(--mau)]</div><div id=\"k2\">#k2 · không lớp nào</div></div>\n</body></html>\n",
 "t11-1:file:k3.config.js": "module.exports = { content: ['./t-a3.html'], corePlugins: { preflight: false } };\n",
 "t11-1:file:in3.css": "@tailwind base;\n@tailwind components;\n@tailwind utilities;\n@layer components { .rc .body { color: rgb(22, 163, 74); } }\n",
 "t11-1:a4": "$ npx @tailwindcss/cli -i in4.css -o o4.css 2>&1 | tail -1\nDone in 48ms\n$ grep -nE '^\\s*\\.(mt-|text-(red|blue))|^\\s*\\.rc' o4.css | tr -d '{' | sed 's/^\\([0-9]*:\\) */\\1/' | tr '\\n' ' '\n171:.mt-1  174:.mt-2  177:.mt-4  180:.mt-6  183:.mt-8  186:.mt-10  189:.mt-12  192:.mt-16  195:.mt-20  198:.mt-24  201:.mt-32  226:.text-blue-500  229:.text-red-500  237:.rc .body  \n$ echo \"@layer trong o4.css: $(grep -c '@layer' o4.css)\"\n@layer trong o4.css: 7",
 "t11-1:file:in4.css": "@import \"tailwindcss\" source(none);\n@source \"./t-a4.html\";\n@layer components { .rc .body { color: rgb(22, 163, 74); } }\n",
 "t11-1:chrome": "$ node ~/vbg-dp/scratchpad/twc/ba-cot.mjs 20241 --anh ba\n== Tailwind 3.4.19 (t-a3.html)\n  #m   marginTop       = 32px                               mt-32 mt-8 … (11 lop mt-*)\n  #c   color           = rgb(239, 68, 68)  DO (red-500)     text-red-500 text-blue-500\n  #l   color           = rgb(22, 163, 74)  LA (.rc .body)   .rc .body (0,2,0, @layer components) vs text-red-500\n  #k1  backgroundColor = rgb(147, 51, 234)  TIM (tu var cua cha) con doc var(--mau) dat o CHA\n  #k2  color           = rgb(59, 130, 246)  XANH (blue-500) con KHONG lop, cha co text-blue-500\n  #k2  paddingLeft     = 0px                                con KHONG lop, cha co p-8\n== Tailwind 4.3.5 (v4/t-a4.html)\n  #m   marginTop       = 128px                              mt-32 mt-8 … (11 lop mt-*)\n  #c   color           = oklch(0.637 0.237 25.331)  DO (red-500) text-red-500 text-blue-500\n  #l   color           = oklch(0.637 0.237 25.331)  DO (red-500) .rc .body (0,2,0, @layer components) vs text-red-500\n  #k1  backgroundColor = rgb(147, 51, 234)  TIM (tu var cua cha) con doc var(--mau) dat o CHA\n  #k2  color           = oklch(0.623 0.214 259.815)  XANH (blue-500) con KHONG lop, cha co text-blue-500\n  #k2  paddingLeft     = 0px                                con KHONG lop, cha co p-8",
 "t11-1:ap": "$ for k in apply raw; do npx tailwindcss -c k-$k.config.js -i in.css -o o-$k.css 2>&1 | tail -1 >/dev/null; echo \"$k: $(wc -c < o-$k.css) byte, 'padding-left: 1rem' xuat hien $(grep -c 'padding-left: 1rem' o-$k.css) lan, $(grep -c '^\\.' o-$k.css) quy tac\"; done\napply: 1569 byte, 'padding-left: 1rem' xuat hien 5 lan, 5 quy tac\nraw: 390 byte, 'padding-left: 1rem' xuat hien 1 lan, 6 quy tac\n$ echo \"@apply trong globals.css cua kho: $(grep -c '@apply' ../../kho/src/app/globals.css)\"\n@apply trong globals.css cua kho: 0",
 "t11-1:file:in.css": "@tailwind components;\n@tailwind utilities;\n@layer components {\n  .nut-a { @apply px-4 py-2 rounded-lg bg-blue-500 text-white font-semibold; }\n  .nut-b { @apply px-4 py-2 rounded-lg bg-blue-500 text-white font-semibold; }\n  .nut-c { @apply px-4 py-2 rounded-lg bg-blue-500 text-white font-semibold; }\n  .nut-d { @apply px-4 py-2 rounded-lg bg-blue-500 text-white font-semibold; }\n  .nut-e { @apply px-4 py-2 rounded-lg bg-blue-500 text-white font-semibold; }\n}\n",
 "t11-1:file:apply.html": "<button class=\"nut-a\">A</button><button class=\"nut-b\">B</button><button class=\"nut-c\">C</button><button class=\"nut-d\">D</button><button class=\"nut-e\">E</button>\n",
 "t11-1:file:raw.html": "<button class=\"px-4 py-2 rounded-lg bg-blue-500 text-white font-semibold\">A</button><button class=\"px-4 py-2 rounded-lg bg-blue-500 text-white font-semibold\">B</button><button class=\"px-4 py-2 rounded-lg bg-blue-500 text-white font-semibold\">C</button><button class=\"px-4 py-2 rounded-lg bg-blue-500 text-white font-semibold\">D</button><button class=\"px-4 py-2 rounded-lg bg-blue-500 text-white font-semibold\">E</button>\n",
 "t11-1:sai": "$ grep -rho 'dark:[a-z0-9/\\\\[\\\\]#.-]*' src --include='*.tsx' | wc -l\n0\n$ grep -rhoE 'dark:[a-z0-9/#.:-]+|dark:[^ ]*\\[[^]]*\\]' src --include='*.tsx' | wc -l\n1048\n$ echo \"motion-reduce: trong .tsx: $(grep -rho 'motion-reduce:' src --include='*.tsx' | wc -l) luot\"\nmotion-reduce: trong .tsx: 23 luot\n$ python3 layer.py ../kho/src/app/globals.css\ntep 6509 dong; khoi @layer: 3\n  @layer dong 7: khop ngoac den dong 182 = 176 dong\n  @layer dong 196: khop ngoac den dong 339 = 144 dong\n  @layer dong 341: khop ngoac den dong 564 = 224 dong\nkhoi cuoi: cach SAI 6169 dong, khop ngoac 224 dong -> sai 27.5 lan\nca 3 khoi: cach SAI (khoang cach, khoi cuoi toi het tep): 6503 dong\ncach DUNG (khop ngoac): 544 dong  -> sai 12.0 lan",
 "t11-1:ho": "$ python3 ho.py | head -6\nkhoi @media reduce        : 11\nquy tac animation vo han  : 79\n  chan dung ten           : 33\n  chan nho cha \".. *\"     : 23\n  CSS chet (khong ai dung): 5\n  HO, dang dung trong tsx : 18",
 "t11-1:b": "$ echo \"tep .tsx: $(find src -name '*.tsx' | wc -l)\"\ntep .tsx: 1733\n$ echo \"lop alpha /NN tren bien (regex bai web): $(grep -rhoE '\\b(bg|text|border|ring)-(text-(primary|secondary|muted)|cat-[a-z]+-[a-z]+)/[0-9]+' src --include='*.tsx' | wc -l)\"\nlop alpha /NN tren bien (regex bai web): 70\n$ echo \"bg-bg-elevated: $(grep -rhoE '[a-z:]*bg-bg-elevated[/0-9]*' src --include='*.tsx' | wc -l) luot\"\nbg-bg-elevated: 84 luot\n$ grep -nE '^\\s*--text-muted: #' src/app/globals.css | head -2 | sed 's#/\\*.*##'\n23:    --text-muted: #686b70; \n101:    --text-muted: #8a8d91;\n$ echo \"out.css dung tu ca kho: $(wc -c < out.css) byte, gzip -6 $(gzip -6 -c out.css | wc -c) byte, $(grep -c '^\\.' out.css) quy tac\"\nout.css dung tu ca kho: 549207 byte, gzip -6 66311 byte, 5348 quy tac",
 "t11-1:dong": "$ python3 ai.py ../kho | grep -E 'tong|truc tiep'\nchuoi lop co ${...} (tong)           : 2210\n  truc tiep className={`...`}       : 2202  (99.6%) -> khong qua twMerge\n$ python3 focus.py | grep -iE 'outline-none|co focus|khong' | head -4\nclassName co outline-none       : 645\n  co focus*: thay trong CUNG chuoi: 529  (82%)\n  cha co focus-within (3 the tren): 6\n  KHONG co gi thay the            : 110  trong 76 tep",
 "t11-1c:de": "$ bash cham.sh\nSAI  dem-dark.sh in 0, moc doi chieu 8 lan 'dark:' (buoc 1)\nSAI  dem-layer.py in 16 dong — khop ngoac ra so khac (buoc 2)\nSAI  bang.txt 0/6 dong dung cot (buoc 3)\nSAI  so-b.txt gzip=? — do lai ra so khac (buoc 4)",
 "t11-1c:file:mau/src/Nut.tsx": "export const Nut = () => (\n  <button className=\"px-4 py-2 rounded-lg bg-white text-slate-900 dark:bg-slate-800 dark:text-white dark:hover:bg-[#1e293b]\">Gửi</button>\n);\n",
 "t11-1c:file:mau/src/The.tsx": "export const The = () => (\n  <div className=\"p-6 rounded-xl border dark:bg-[rgb(15_23_42)] dark:border-slate-700 dark:shadow-none\">Thẻ</div>\n);\n",
 "t11-1c:file:mau/src/Nhan.tsx": "export const Nhan = () => <span className=\"text-sm text-slate-600 dark:text-slate-300 dark:ring-white/10\">Nhãn</span>;\n",
 "t11-1c:file:mau/g.css": "@tailwind base;\n@tailwind components;\n@tailwind utilities;\n@layer base {\n  h1 { font-size: 2rem; }\n}\n@layer components {\n  /* the tin: dau } cu da xoa — day la chu thich, khong phai ngoac that */\n  .the-tin { padding: 1rem; }\n  .the-tin h2 { margin: 0; }\n}\n/* ---- CSS tu viet, NGOAI moi @layer ---- */\n.an { display: none; }\n.khung { max-width: 72rem; margin: 0 auto; }\n.chan { border-top: 1px solid #e2e8f0; }\n.chan a { color: inherit; }\n.in { font-family: serif; }\n@media print { .khong-in { display: none; } }\n",
 "t11-1c:file:mau/tailwind.config.js": "module.exports = { content: ['./src/**/*.tsx'], darkMode: 'class' };\n",
 "t11-1c:file:build.sh": "cd mau && ../node_modules/.bin/tailwindcss -c tailwind.config.js -i g.css -o out.css 2>&1 | tail -1\n",
 "t11-1c:file:dem-dark.sh": "# buoc 1: dem so lop dark: trong mau/src (phep do cua bai 2.4 — dang tra 0)\ngrep -rho 'dark:[a-z0-9/\\\\[\\\\]#.-]*' mau/src | wc -l\n",
 "t11-1c:file:dem-layer.py": "# buoc 2: so dong nam TRONG cac khoi @layer cua mau/g.css (phep do cua bai 7.1)\nimport re\nL = open('mau/g.css', encoding='utf-8').read().split('\\n')\ndau = [i for i, l in enumerate(L) if re.match(r'\\s*@layer\\s+\\w+\\s*\\{', l)]\nprint(sum((dau[k + 1] if k + 1 < len(dau) else len(L)) - d for k, d in enumerate(dau)))\n",
 "t11-1c:file:bang.txt": "# buoc 3: thay ? bang A (luon dung) · B (chi dung khi do — so cua kho) · C (truc giac, do ra sai)\n1 ? Tailwind 3 xoa @layer khoi dau ra\n2 ? Kho nay co 2.202 chuoi className dong khong qua cn()\n3 ? Lop viet SAU trong chuoi className thi thang\n4 ? @apply lam CSS nho di\n5 ? Bien CSS dat o cha thi moi con chau doc duoc\n6 ? CSS dung ra nang 66 KB sau gzip\n",
 "t11-1c:file:so-b.txt": "# buoc 4: bash build.sh roi do so byte gzip -6 cua mau/out.css, ghi vao sau dau =\ngzip=?\n",
 "t11-1c:file:cham.sh": "#!/bin/bash\n# cham.sh — CHAM BANG MAY lab Chuong 11: moi phep do phai khop MOC DOI CHIEU, khong tin so 0.\nd=0\nmoc=$(grep -rho 'dark:' mau/src | wc -l)\nn=$(bash dem-dark.sh 2>/dev/null | tail -1 | tr -d ' ')\nif [ \"$n\" = \"$moc\" ]; then echo \"OK   dem-dark.sh in $n = moc $moc lan 'dark:' (buoc 1)\"; else echo \"SAI  dem-dark.sh in ${n:-rong}, moc doi chieu $moc lan 'dark:' (buoc 1)\"; d=1; fi\ndung=$(python3 - <<'PY'\nimport re\ns = re.sub(r'/\\*.*?\\*/', lambda m: '\\n' * m.group(0).count('\\n'), open('mau/g.css', encoding='utf-8').read(), flags=re.S).split('\\n')\nt = 0\nfor i, l in enumerate(s):\n    if re.match(r'\\s*@layer\\s+\\w+\\s*\\{', l):\n        b = 0; j = i\n        while True:\n            b += l.count('{') - l.count('}') if j == i else s[j].count('{') - s[j].count('}')\n            if b == 0: break\n            j += 1\n        t += j - i + 1\nprint(t)\nPY\n)\nn=$(python3 dem-layer.py 2>/dev/null | tail -1)\nif [ \"$n\" = \"$dung\" ]; then echo \"OK   dem-layer.py in $n dong = khop ngoac (buoc 2)\"; else echo \"SAI  dem-layer.py in ${n:-rong} dong — khop ngoac ra so khac (buoc 2)\"; d=1; fi\nk=0; while read -r so cot _; do case \"$so\" in [1-6]) h=$(printf 'lab11-%s-%s' \"$so\" \"$cot\" | sha256sum | cut -c1-8)\n  grep -q \"$h\" <<< \"68551c82 a2c8091b 1c2d58cf 832018c6 6c9ff613 919a4344\" && k=$((k+1));; esac; done < bang.txt\nif [ \"$k\" = 6 ]; then echo \"OK   bang.txt 6/6 dong dung cot (buoc 3)\"; else echo \"SAI  bang.txt $k/6 dong dung cot (buoc 3)\"; d=1; fi\nbash build.sh >/dev/null 2>&1; g=$(gzip -6 < mau/out.css | wc -c); n=$(grep -oE '^gzip=[0-9]+' so-b.txt | cut -d= -f2)\nif [ \"$n\" = \"$g\" ]; then echo \"OK   so-b.txt gzip=$n khop phep do lai (buoc 4)\"; else echo \"SAI  so-b.txt gzip=${n:-?} — do lai ra so khac (buoc 4)\"; d=1; fi\nexit $d\n",
 "t11-1c:mau": "$ tail -1 dem-dark.sh\ngrep -rhoE 'dark:[^ \"]+' mau/src | wc -l\n$ bash cham.sh | head -1\nOK   dem-dark.sh in 8 = moc 8 lan 'dark:' (buoc 1)",
 "t11-1c:giai": "$ bash cham.sh; echo \"ma thoat $?\"\nOK   dem-dark.sh in 8 = moc 8 lan 'dark:' (buoc 1)\nOK   dem-layer.py in 8 dong = khop ngoac (buoc 2)\nOK   bang.txt 6/6 dong dung cot (buoc 3)\nOK   so-b.txt gzip=3563 khop phep do lai (buoc 4)\nma thoat 0",
 "t11-1c:file:giai-layer.py": "# loi giai buoc 2 (KHONG chieu): bo chu thich, roi KHOP NGOAC\nimport re\ns = re.sub(r'/\\*.*?\\*/', lambda m: '\\n' * m.group(0).count('\\n'), open('mau/g.css', encoding='utf-8').read(), flags=re.S).split('\\n')\nt = 0\nfor i, l in enumerate(s):\n    if re.match(r'\\s*@layer\\s+\\w+\\s*\\{', l):\n        b, j = 0, i\n        while True:\n            b += s[j].count('{') - s[j].count('}')\n            if b == 0: break\n            j += 1\n        t += j - i + 1\nprint(t)\n",
 "t11-1c:file:giai-bang.txt": "1 A Tailwind 3 xoa @layer khoi dau ra\n2 B Kho nay co 2.202 chuoi className dong khong qua cn()\n3 C Lop viet SAU trong chuoi className thi thang\n4 C @apply lam CSS nho di\n5 A Bien CSS dat o cha thi moi con chau doc duoc\n6 B CSS dung ra nang 66 KB sau gzip\n",
 "t11-1c:bay": "$ python3 dem-layer.py; bash cham.sh | sed -n 2p\n5\nSAI  dem-layer.py in 5 dong — khop ngoac ra so khac (buoc 2)",
 "t11-1c:file:bay-layer.py": "# bay: khop ngoac nhung QUEN bo chu thich — dau { trong chu thich bi dem la ngoac that\nimport re\ns = open('mau/g.css', encoding='utf-8').read().split('\\n')\nt = 0\nfor i, l in enumerate(s):\n    if re.match(r'\\s*@layer\\s+\\w+\\s*\\{', l):\n        b, j = 0, i\n        while True:\n            b += s[j].count('{') - s[j].count('}')\n            if b == 0: break\n            j += 1\n        t += j - i + 1\nprint(t)\n"
};
/*HET_DU_LIEU*/
import { lamDeck, tn, tsx, br, box, two, steps, kw, cmp, css } from './_twc-en.mjs';

export const deck = { key: 'twc-11-1', code: 'TWC 11.1', title: 'What survived measurement', sub: 'Chapter 11 · Lesson 11.1' };
const O = (k) => { const v = DU_LIEU[k.includes(':') ? k : `t11-1:${k}`]; if (v === undefined) throw new Error('thiếu ' + k); return v; };
const D = (...a) => `<div>${a.join('')}</div>`;
const doan = (k, dau) => { const ls = O(k).split('\n'); const i = ls.findIndex((l) => l.startsWith('$ ') && l.includes(dau)); if (i < 0) throw new Error('không thấy ' + dau + ' trong ' + k); const r = []; for (let j = i + 1; j < ls.length && !ls[j].startsWith('$ '); j++) r.push(ls[j]); return r; };
const LAB = 'terminal — home lab · Tailwind 3.4.19 and 4.3.5', KHO = 'frontend/ of cuongthai.com · 18/11/2026 (real)';
const vn = (n) => (+n).toLocaleString('en-US');
const so = (l) => +l.match(/(\d+)\s*(byte|luot|dong|lan|$)/)[1];

// ── số đo (chạy thật · máy nhà 18/11/2026)
const T3 = doan('a3', "grep -nE")[0].trim().split(/\s{2,}/), T4 = doan('a4', "grep -nE")[0].trim().split(/\s{2,}/);
const L3 = +doan('a3', '@layer con lai')[0].split(': ')[1], L4 = +doan('a4', '@layer trong')[0].split(': ')[1];
const MT7 = +doan('a3', 'mt-7')[0].split(': ')[1];
const CH = doan('chrome', 'ba-cot.mjs');
const cv = (ban, id, p) => { const i = CH.findIndex((l) => l.startsWith('== Tailwind ' + ban)); const l = CH.slice(i + 1, i + 7).find((x) => x.trim().startsWith('#' + id + ' ') && x.includes(p)); return l.split('= ')[1].trim().split(/\s{2,}/)[0]; };
const AP = doan('ap', 'for k in').map((l) => l.match(/^(\w+): (\d+) byte, .* (\d+) lan, (\d+) quy tac/)).map((m) => ({ k: m[1], b: +m[2], n: +m[3], r: +m[4] }));
const APK = +doan('ap', '@apply trong')[0].split(': ')[1];
const DK0 = +doan('sai', "dark:[a-z0-9/\\\\[")[0], DK1 = +doan('sai', 'dark:[a-z0-9/#.:-]+')[0];
const MR = so(doan('sai', 'motion-reduce:')[0]);
const LY = doan('sai', 'layer.py');
const LYC = LY.find((l) => l.startsWith('khoi cuoi')).match(/SAI (\d+) dong, khop ngoac (\d+) dong -> sai ([\d.]+) lan/);
const HO = doan('ho', 'ho.py'); const ho = (dau) => +HO.find((l) => l.trim().startsWith(dau)).split(':')[1];
const NKHOI = ho('khoi @media'), NVH = ho('quy tac animation'), NHO = ho('HO, dang');
const B = doan('b', 'tep .tsx')[0], NTSX = +B.split(': ')[1];
const NALPHA = +doan('b', 'lop alpha')[0].split(': ')[1], NELEV = so(doan('b', 'bg-bg-elevated')[0]);
const MU = doan('b', '--text-muted').map((l) => l.match(/#[0-9a-f]{6}/)[0]);
const CSSB = doan('b', 'out.css dung')[0].match(/(\d+) byte, gzip -6 (\d+) byte, (\d+) quy tac/);
const DG = doan('dong', 'ai.py'); const NDONG = +DG[1].match(/: (\d+)/)[1], PDONG = DG[1].match(/\(([\d.]+)%\)/)[1];
const FO = doan('dong', 'focus.py'); const NOUT = +FO[0].split(': ')[1], POUT = FO[1].match(/\((\d+)%\)/)[1], NTRAN = +FO[3].match(/: (\d+)/)[1];
const DE = doan('t11-1c:de', 'cham.sh'), MAU = doan('t11-1c:mau', 'cham.sh'), GIAI = doan('t11-1c:giai', 'cham.sh'), BAY = doan('t11-1c:bay', 'dem-layer.py');
if (cv('3', 'm', 'margin') !== '32px' || cv('4', 'm', 'margin') !== '128px' || cv('3', 'l', 'color') !== 'rgb(22, 163, 74)' || !cv('4', 'l', 'color').startsWith('oklch(0.637')
  || L3 !== 0 || L4 !== 7 || MT7 !== 0 || AP[0].n !== 5 || AP[1].n !== 1 || APK !== 0 || DK0 !== 0 || DK1 !== 1048 || +LYC[1] !== 6169 || +LYC[2] !== 224 || NHO !== 18 || NTSX !== 1733
  || NALPHA !== 70 || NELEV !== 84 || MU[0] !== '#686b70' || NDONG !== 2202 || NOUT !== 645 || DE.filter((l) => l.startsWith('SAI')).length !== 4 || !GIAI.at(-1).includes('ma thoat 0') || !BAY.at(-1).startsWith('SAI')) throw new Error('số 11.1 đổi');
const CHAY = 'Chromium · c111 · the SAME page built twice';
const ok = '<b style="color:#15803d">✓</b>', no = '<b style="color:#dc2626">✗</b>', half = '<b style="color:#b45309">◑</b>';

export const S = [
  { cover: true, nhan: 'Chapter 11 · Lesson 11.1', t: 'What survived<br>measurement', sub: 'Every finding of the course sorted into three columns — then re-checked on Tailwind 3, Tailwind 4 and Chromium · + Chapter 11 lab',
    en: 'Lesson eleven point one: what survived measurement.' },
  { t: 'What you will take away from this lesson', to: true, giua: true, body: `<ul>
    <li>Three columns: <b>A</b> always true · <b>B</b> true only when measured · <b>C</b> intuition that measuring proved wrong</li>
    <li>Column A re-checked on <b>two</b> Tailwind versions in Chromium — and the asterisk it needs</li>
    <li>Column B re-measured on the repo today: every number moved, some conclusions did not</li>
    <li>Three measuring mistakes, reproduced — and six more the course itself made</li>
    <li>A real incident · the <b>Chapter 11 lab</b> · interview questions · the whole course in one slide</li></ul>`,
    en: 'Five takeaways: three columns, column A on two versions, column B re-measured, nine measuring mistakes, and the chapter lab.' },
  { t: 'Three columns — three ways to trust a sentence', body: D(cmp(['column', 'what it is', 'what you do with it', 'example'], [
      ['<b>A</b> · always true', 'a property of the TOOL', 'apply directly — no re-measuring', 'Tailwind only emits classes it finds'],
      ['<b>B</b> · true when measured', 'a property of THIS repo', 'run the script on YOUR repo', `${vn(CSSB[3])} rules, ${vn(CSSB[2])} B gzip`],
      ['<b>C</b> · intuition, disproved', 'what you believed before measuring', 'a checklist when you are unsure', '"the class written last wins"']], { hl: [] }),
    box('Why sort at all', 'Every sentence in a course is one of these. Mixing them up is how people copy a number from a blog into a design decision.', 'lam')),
    en: 'Three columns: A is a property of the tool, B is a property of this repo, C is intuition that measurement beat.' },
  { t: 'Column A — six "laws", re-checked on two versions', body: D(cmp(['the law', 'Tailwind 3.4.19', 'Tailwind 4.3.5', 'verdict'], [
      ['a CSS <b>generator</b>: no class in source ⇒ no rule', `${ok} <code>.mt-7</code>: ${MT7} rules`, ok, 'law'],
      ['sorts utilities as <b>strings</b> ⇒ <code>mt-8</code> wins', `${ok} <code>mt-32 mt-8 …</code> ⇒ ${cv('3', 'm', 'margin')}`, `${no} numeric ⇒ ${cv('4', 'm', 'margin')}`, 'v3 only'],
      ['layers do <b>not</b> change specificity', `${ok} no layers left (${L3})`, `${half} layer decides BEFORE specificity`, 'reword'],
      ['Tailwind 3 <b>strips</b> <code>@layer</code>', `${ok} ${L3} <code>@layer</code> in output`, `real layers: ${L4}`, 'v3 law'],
      ['CSS variables <b>inherit</b>', `${ok} child reads parent's <code>--mau</code>`, ok, 'law (+ nuance)'],
      ['<code>@apply</code> does not shrink CSS', `${ok} copied ${AP[0].n}×`, '—', 'law']], { hl: [1, 2] }),
    box('The asterisk', 'Two of six "always true" lines are only true for Tailwind 3. A law of a tool is a law of a VERSION of the tool.', 'do2')),
    en: 'Column A re-checked. Four laws hold. Two only hold for Tailwind three: string sorting, and how layers relate to specificity.' },
  { t: 'Measured: the same page, two builds', body: two(D(tn([`${T3.join('  ')}`].join('\n'), { fs: 14, wrap: 58, title: 'o3.css — Tailwind 3.4.19 (line:rule)' }),
      tn([`${T4.join('  ')}`].join('\n'), { fs: 14, wrap: 58, title: 'o4.css — Tailwind 4.3.5 (line:rule)' }),
      box('Two different sort rules', 'v3: <code>mt-1, mt-10, mt-12 … mt-32, mt-4, mt-6, mt-8</code> — text order. v4: <code>mt-1 … mt-32</code> — numeric. Upgrade = a different winner.', 'lam')),
    D(tn(CH.filter((l) => l.startsWith('==') || l.includes('#m ')).map((l) => l.replace(/\s{2,}/g, '  ').trim()).join('\n'), { fs: 14, wrap: 60, title: 'ba-cot.mjs — Chromium computed (real)' }),
      box('Same HTML, same classes', `Chromium: <code>#m</code> gets ${cv('3', 'm', 'margin')} with v3 and ${cv('4', 'm', 'margin')} with v4. Nothing in the markup changed.`, 'do2'),
      box('Order of colours did not flip', '<code>.text-blue-500</code> is before <code>.text-red-500</code> in both ⇒ red wins in both.', 'xanh')), 'r46'),
    en: 'Measured: the same eleven classes. Tailwind three sorts as text, so mt eight wins. Tailwind four sorts by number, so mt thirty two wins.' },
  { t: 'Layers and specificity — the line needs rewording', body: two(D(css('/* in3.css and in4.css — the same rule */\n@layer components {\n  .rc .body { color: rgb(22, 163, 74); }\n}\n\n<div class="rc">\n  <p id="l" class="body text-red-500">'),
      tn(CH.filter((l) => l.startsWith('==') || l.includes('#l ')).map((l) => l.replace(/\s{2,}/g, '  ').trim()).join('\n'), { fs: 14, wrap: 64, title: 'ba-cot.mjs — Chromium computed (real)' })),
    D(box('Tailwind 3: specificity decides', `No layers survive the build. <code>.rc .body</code> (0,2,0) beats <code>.text-red-500</code> (0,1,0) ⇒ <b>green</b>.`, 'lam'),
      box('Tailwind 4: the layer decides first', 'Real <code>@layer</code>: utilities come after components, and the cascade compares layers BEFORE specificity ⇒ <b>red</b>.', 'do2'),
      box('Rewritten for column A', '"A layer never changes a selector\'s specificity — but with real CSS layers, layer order is checked first." (lesson 10.4)', 'xanh')), 'r55'),
    en: 'The layer line. In Tailwind three, specificity decides and green wins. In Tailwind four, real layers are compared first and red wins.' },
  { t: 'Inheritance and @apply — measured', body: two(D(tn(CH.filter((l) => l.startsWith('==') || /#k/.test(l)).map((l) => l.replace(/\s{2,}/g, '  ').trim()).join('\n'), { fs: 14, wrap: 64, title: 'ba-cot.mjs — parent: --mau, text-blue-500, p-8 (real)', wrap: 54, fs: 13 }),
      box('The nuance', 'Variables always inherit. <b>Inherited properties</b> (color, font) also pass down from a utility; padding and background never do.', 'lam')),
    D(css('@layer components {\n  .nut-a { @apply px-4 py-2 rounded-lg bg-blue-500\n                  text-white font-semibold; }\n  /* … .nut-b … .nut-e: the same @apply */\n}'),
      tn(doan('ap', 'for k in').join('\n') + `\n@apply in the repo's globals.css: ${APK}`, { fs: 13, wrap: 54, title: LAB }),
      box('@apply copies', `Five buttons: ${vn(AP[0].b)} B with @apply vs ${vn(AP[1].b)} B with utilities. Every declaration is copied ${AP[0].n} times. The repo uses it ${APK} times.`, 'xanh')), 'r46'),
    en: 'Inheritance: variables always pass down, and so does colour, but padding never does. And apply copies every declaration five times.' },
  { t: 'Column B — August\'s numbers, re-measured in November', body: D(cmp(['August 2026', 'measured 18/11/2026', 'source'], [
      ['793 <code>.tsx</code> files', `<b>${vn(NTSX)}</b>`, 'find'],
      ['371,550 B · 45,242 B gzip · 3,664 rules', `<b>${vn(CSSB[1])}</b> · <b>${vn(CSSB[2])}</b> gzip · <b>${vn(CSSB[3])}</b>`, 'build of the whole repo (8.1)'],
      ['91 dead alpha classes', `<b>${NALPHA}</b>`, 'same regex (6.2)'],
      ['76 uses of <code>bg-bg-elevated</code>', `<b>${NELEV}</b>`, 'grep (9.3, 10.2)'],
      ['<code>--text-muted</code> = #8a8d91 in both themes', `light <b>${MU[0]}</b> · dark <b>${MU[1]}</b>`, 'fixed on 08/11 (9.1)'],
      ['76.3% dynamic strings skip twMerge', `<b>${PDONG}%</b> (${vn(NDONG)}) — but only 25 collide`, 'ai.py + tailwind-merge (10.5)']], { hl: [1, 4] }),
    box('Every number moved — the conclusions did not', 'The CSS still gzips ~8:1, the alpha trap is still there, dynamic strings still skip cn. Column B numbers expire; the method does not.', 'xanh')),
    en: 'Column B re-measured today. Every number moved. The CSS is bigger, the muted colour was fixed, but the conclusions held.' },
  { t: 'Column B has an expiry date', body: two(D(steps([
      `<code>--text-muted</code> fixed on <b>08/11</b>: 3.0:1 ⇒ 4.8:1 on light`, '<code>spacing 4.5 / 5.5</code> added on <b>14/11</b> ⇒ <code>w-4.5</code> now has a rule (9.3, 10.2)',
      'snapshot of 13/11 deleted on <b>18/11</b> — every number re-measured on the next one', 'same repo, same week: three column-B facts changed']),
      box('Write the label', 'Every B number in a PR or a doc carries: <b>date · commit · command</b>. Without them it is a rumour.', 'lam')),
    D(tn(doan('b', '--text-muted').join('\n'), { fs: 15, title: 'globals.css today — the token that was #8a8d91 in August' }),
      box('In real life', 'A price tag on a shelf: true on the day it was printed. Nobody argues with the tag — they check the till.', 'xanh'),
      box('At work', 'Re-measure before you quote: a 30-second script beats a 3-week-old number in a ticket.', 'xanh')), 'r55'),
    en: 'Column B expires. In one week, three facts changed in the same repo. Every number needs a date, a commit and a command.' },
  { t: 'Column C — six intuitions, re-checked', body: D(cmp(['intuition', 'August 2026, Tailwind 3', 'measured 18/11/2026'], [
      ['"the class written LAST wins"', 'wrong: <code>text-red-500 text-blue-500</code> ⇒ red', `${ok} red in v3 AND v4 (CSS order, not string order)`],
      ['"the bigger number wins"', 'wrong: <code>mt-8</code> beats <code>mt-32</code>', `${half} v3 yes (${cv('3', 'm', 'margin')}) · v4: <code>mt-32</code> wins (${cv('4', 'm', 'margin')})`],
      ['"<code>@layer utilities</code> guarantees the override"', 'wrong: higher specificity wins', `${half} v3 yes · v4 real layers: the utility DOES win`],
      ['"@apply removes duplication"', 'wrong: it copies', `${ok} ${AP[0].n}× vs ${AP[1].n}×`],
      ['"Tailwind ignores reduced motion"', 'wrong: 9 central blocks cover all 7', `${half} ${NKHOI} blocks, but <b>${NHO}</b> of ${NVH} infinite animations open (9.5)`],
      ['"outline-none is always a bug"', 'wrong: 86% redraw focus, 72 bugs', `${ok} ${POUT}% redraw · <b>${NTRAN}</b> real bugs (9.4)`]], { hl: [1, 2, 4] }),
    box('Three intuitions became TRUE again in Tailwind 4', 'A column C entry is "wrong for this version". Re-check it when the tool changes.', 'do2')),
    en: 'Column C re-checked. Three still hold. But in Tailwind four, the bigger number and the layer override become true again.' },
  { t: 'Three measuring mistakes — reproduced on today\'s repo', body: two(D(tn([`$ grep -rho 'dark:[a-z0-9/\\\\[\\\\]#.-]*' src | wc -l`, DK0, "$ grep -rhoE 'dark:[a-z0-9/#.:-]+|…' src | wc -l", DK1].join('\n'), { fs: 15, wrap: 62, title: '2.4 — a grep that returns 0 (real)' }),
      tn(['$ python3 layer.py globals.css', ...LY.slice(1, 5)].join('\n'), { fs: 14, wrap: 64, title: '7.1 — counting lines instead of braces (real)' })),
    D(box(`2.4 · ${DK0} instead of ${vn(DK1)}`, 'Escaped <code>[ ]</code> inside a bracket class break it — it matches nothing. A zero must be checked against a <b>baseline</b> first.', 'do2'),
      box(`7.1 · ${vn(LYC[1])} lines instead of ${LYC[2]} (×${LYC[3]})`, 'The distance between @layer lines, with the last block running to end of file. Nested structure needs <b>brace matching</b>.', 'do2'),
      box(`9.5 · ${MR} hits of <code>motion-reduce:</code>`, `The guard lived in CSS (${NKHOI} @media blocks), not in JSX. Ask "where else could the guard be?" before announcing it broken.`, 'do2')), 'r55'),
    en: 'Three measuring mistakes, reproduced: a grep that returns zero, a line count that is twenty seven times too big, and a guard looked for in the wrong place.' },
  { t: 'Column C — six beliefs from Chapters 5–10', body: D(cmp(['lesson', 'common belief', 'measured on the home machine'], [
      ['5.1', '<code>extend.colors.gray</code> replaces the whole family', 'deep merge: <code>gray-500</code> survives'],
      ['5.4', 'unused <code>@keyframes</code> ship in every bundle', 'config keyframes are emitted only when used (v3 and v4)'],
      ['7.3', 'nested selectors in components beat utilities', 'only in v3 — v4: <code>text-3xl</code> wins'],
      ['9.5', '"the guard is complete"', `${NHO} infinite animations in use have no reduce block`],
      ['10.3', 'DevTools lists losers in source order', 'reversed — the latest rule is on top; losers are folded'],
      ['10.4', 'a 0,2,1 rule in components still loses to a later utility', 'v3: it wins. v4: it loses — because of the LAYER']], { hl: [] }),
    box('This is the point of the course', 'Each of these sounds right, and some were right on one version. Every sentence is a hypothesis with a date.', 'xanh')),
    en: 'Six beliefs from chapters five to ten that did not survive measurement on the home machine.' },
  { t: 'Using the three columns on YOUR repo', body: two(steps([
      '<b>Column A:</b> apply directly — but read the version first (<code>npx tailwindcss --help | head -1</code>)',
      '<b>Column B:</b> re-run the scripts: count (5.3), build and weigh (8.1), dead classes (9.3), contrast (9.1)',
      '<b>Column C:</b> before a mental model goes into a PR, check it against the list — if it matches, measure',
      'Any measurement that returns <b>0</b>: compare with a baseline before you believe it']),
    D(box('Trap — the course as a licence', 'Reading lesson 9.1 and assuming YOUR palette also has three AA failures misses the point. Run the measurement on your repo.', 'do2'),
      box('Trap — trusting the version', 'Column A was written for Tailwind 3. On v4, two "laws" flip. Upgrades are where column A breaks first.', 'do2')), 'r55'),
    en: 'On your repo: column A applies after checking the version, column B means re-running the scripts, and column C is a checklist.' },
  { t: 'A real incident — the spreadsheet nobody re-ran', body: two(D(box('Reinhart & Rogoff · "Growth in a Time of Debt" (2010)', 'Countries with public debt above 90% of GDP: average growth <b>−0.1%</b>. Cited widely in the 2010–2013 austerity debates.', 'do2'),
      box('April 2013 — a student re-runs it', 'Thomas Herndon (UMass Amherst) got the original spreadsheet. An Excel range skipped five countries; with that and other choices fixed, growth was about <b>+2.2%</b>.', 'do2')),
    D(box('Same failure as our three', 'A number nobody re-measured, a range that silently dropped rows, a conclusion that outlived its data.', 'lam'),
      box('Defence', '<ul><li>publish the data and the script, not only the number</li><li>someone else re-runs it on their machine</li><li>baselines and row counts printed next to every result</li></ul>', 'xanh')), 'r46'),
    en: 'A real incident: in twenty thirteen, a student re-ran a famous economics spreadsheet. A range skipped five countries, and the result flipped.' },
  { t: 'Trap · in real life · at work', body: two(D(box('Trap — "the course measured it, so it is true"', 'The course measured ONE repo, on ONE version, on ONE day. Column A is the only part you can copy.', 'do2'),
      box('In real life', 'A recipe says "bake 25 minutes". That is column B — it was true for that oven. "Heat sets egg" is column A.', 'lam')),
    D(box('At work', 'In a design review, label each claim A, B or C out loud. B claims need today\'s number; C claims need a test.', 'xanh'),
      box('In a PR description', 'Write the command next to the number: <code>gzip -6 &lt; out.css | wc -c</code> ⇒ 66,311 (18/11, 16097cebd).', 'xanh')), 'r46'),
    en: 'Trap: the course measured it, so it is true. In real life, a recipe time is column B. At work, label every claim A, B or C.' },
  { t: 'Chapter 11 lab — the starter', body: two(D(tn(O('t11-1c:file:dem-dark.sh').trimEnd(), { fs: 14, wrap: 64, title: 'lab11/dem-dark.sh' }),
      tn(O('t11-1c:file:dem-layer.py').trimEnd(), { fs: 13, wrap: 70, title: 'lab11/dem-layer.py' }),
      tn(O('t11-1c:file:bang.txt').trimEnd(), { fs: 13, wrap: 70, title: 'lab11/bang.txt' })),
    D(tn(['$ bash cham.sh', ...DE].join('\n'), { fs: 13, wrap: 60, title: 'lab11 — grading script (real run)' }),
      box('Four measurements, all wrong', 'The 2.4 grep, the 7.1 line count, an empty A/B/C table, and a gzip number nobody measured.', 'do2')), 'r55'),
    en: 'The chapter eleven lab: two broken measuring scripts, an empty three-column table, and a number to measure. The script fails all four.' },
  { t: 'Chapter 11 lab — tasks, rubric, challenge', body: two(steps([
      '<code>dem-dark.sh</code>: count <code>dark:</code> classes — must match the baseline',
      '<code>dem-layer.py</code>: lines inside <code>@layer</code> blocks — match the braces',
      '<code>bang.txt</code>: put A, B or C on each of the six sentences',
      '<code>so-b.txt</code>: build <code>mau/</code> and write the real gzip size']),
    D(box('Rubric — graded by a machine', '<code>bash cham.sh</code> ⇒ <b>exit 0</b>. It computes its own baselines and rebuilds the CSS — a guessed number fails.', 'xanh'),
      box('Hint ladder', '1) slide "Three measuring mistakes" · 2) the comment line in <code>g.css</code> · 3) slide "Three columns" · 4) lesson 8.1', 'lam'),
      box('Challenge', 'Run your fixed scripts on a real project of yours. Write date · commit · command next to each number.', 'lam')), 'r55'),
    en: 'Four tasks: fix the dark count, fix the layer count, fill the three-column table, and measure the gzip size. The script must exit zero.' },
  { t: 'What an interviewer will ask', body: D(cmp(['question', 'a good answer'], [
      ['Why does <code>mt-8</code> beat <code>mt-32</code> here?', 'Same property, same specificity ⇒ CSS order. Tailwind 3 sorts by text, so <code>mt-8</code> is last. Tailwind 4 sorts by number'],
      ['Does <code>@layer</code> change specificity?', 'No. But real CSS layers are compared BEFORE specificity. Tailwind 3 removes them at build time'],
      ['Does <code>@apply</code> make CSS smaller?', 'No — it copies the declarations into each rule. Reuse with a component instead'],
      ['Your grep returns 0. What next?', 'Distrust it: compare with a baseline count, test the regex on one known line'],
      ['A blog says "Tailwind CSS is 10 KB". Do you quote it?', 'Column B: build and gzip OUR CSS, and quote it with date, commit and command']], { hl: [] }),
    box('How to answer', 'Say which column the claim is in, give one measured fact with its version, and say how you would re-check it.', 'xanh')),
    en: 'What an interviewer will ask: mt eight versus mt thirty two, layers and specificity, apply, a grep that returns zero, and quoting a size.' },
  { t: 'Key terms of this lesson', body: `<div style="display:flex;flex-wrap:wrap;gap:12px">${[
      kw('column A', 'property of the tool (per version)'), kw('column B', 'property of this repo, today'), kw('column C', 'intuition beaten by measuring'), kw('baseline', 'a known count to compare a 0 with'),
      kw('brace matching', 'how to measure nested blocks'), kw('string sort', 'Tailwind 3 order of utilities'), kw('cascade layer', 'v4: compared before specificity'), kw('provenance', 'date · commit · command'),
    ].join('')}</div>`, to: true,
    en: 'Key terms: column A, column B, column C, baseline, brace matching, string sort, cascade layer, and provenance.' },
  { t: 'The whole course in one slide — and your turn', body: two(cmp(['chapter', 'keep this'], [
      ['0–2', 'Tailwind is a generator; scales of 4px; variants read from the output'], ['3–4', 'conflicts are CSS order; cn() restores "last wins"; className is a contract'],
      ['5–7', 'config, CSS variables, @layer — Tailwind 3 moves layers, v4 keeps them'], ['8–9', 'weigh with gzip; contrast, focus, motion — measured, not assumed'],
      ['10–11', 'four diagnostic questions; three columns; every number has a date']], { hl: [] }),
    steps(['Do the Chapter 11 lab until <code>cham.sh</code> exits 0', 'Take the final exam — lesson 11.2, 12 questions', 'Re-run three column-B scripts on your own repo']), 'r64'),
    en: 'The whole course in one slide. Your turn: the lab, the final exam in lesson eleven point two, and three scripts on your own repo.' },
];
export const slides = lamDeck({ chuong: 'Chapter 11 — What survived measurement', bai: '11.1' }, S);
