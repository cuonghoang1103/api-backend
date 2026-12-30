/**
 * twc-08-5 — Tailwind CSS · Chương 8 · Bài 8.5 "Thứ tự tối ưu, và chỗ NÊN DỪNG" (bài web tw-8-5-thu-tu) + LAB + PHỎNG VẤN Chương 8. Soạn máy nhà 18/11/2026 (bu1).
 * Số đo THẬT: demo t8-5 (Preflight tắt · dòng log · brotli) · t8-5b (chẻ CSS theo route · safelist "cho chắc") · t8-5c (lab8 đề / lời giải / mẫu bước 1)
 * · do-8 (cache no-store vs immutable) · do-85 (Chromium: Network trang bài học thử = CSS thật + font THẬT layout.tsx nhập) · anh.mjs spec/twc-8-5.json.
 */
/*DU_LIEU*/
const DU_LIEU = {
 "t8-5:pf": "$ npx tailwindcss -c nopf.config.ts -i in.css -o out-nopf.css 2>&1 | tail -1\nDone in 47352ms.\n$ for f in out.css out-nopf.css; do printf '%-14s tho %7s  gzip %6s\\n' $f $(wc -c < $f) $(gzip -c $f | wc -c); done\nout.css        tho  549891  gzip  66400\nout-nopf.css   tho  535954  gzip  63602",
 "t8-5:file:nopf.config.ts": "import base from './k.config';\nexport default { ...base, corePlugins: { ...((base as any).corePlugins || {}), preflight: false } };\n",
 "t8-5:log": "$ printf 'raw=%s gzip=%s rules=%s\\n' \"$(stat -c%s out.css)\" \"$(gzip -c out.css | wc -c)\" \"$(grep -c '^\\.' out.css)\"\nraw=549891 gzip=66400 rules=5355\n$ printf 'raw=%s gzip=%s rules=%s\\n' \"$(stat -c%s out-typo.css)\" \"$(gzip -c out-typo.css | wc -c)\" \"$(grep -c '^\\.' out-typo.css)\"\nraw=10379 gzip=2965 rules=0",
 "t8-5:br": "$ node nen.cjs out.css\ntep                          tho     gz-1     gz-6     gz-9    br-11  ti so\nout.css                  549.891   82.241   66.341   64.326   46.411  8,55:1",
 "t8-5b:route": "$ npx tailwindcss -c route-a.config.ts -i in.css -o out-a.css 2>&1 | tail -1\nDone in 11272ms.\n$ npx tailwindcss -c route-b.config.ts -i in.css -o out-b.css 2>&1 | tail -1\nDone in 9367ms.\n$ for f in out.css out-a.css out-b.css; do printf '%-10s rules %5s\\n' $f $(grep -c '^\\.' $f); done\nout.css    rules  5355\nout-a.css  rules  4298\nout-b.css  rules  4295\n$ comm -12 <(grep -oE '^\\.[^ ]+' out-a.css | sort -u) <(grep -oE '^\\.[^ ]+' out-b.css | sort -u) | wc -l\n4050\n$ node nen.cjs out.css out-a.css out-b.css\ntep                          tho     gz-1     gz-6     gz-9    br-11  ti so\nout.css                  549.891   82.241   66.341   64.326   46.411  8,55:1\nout-a.css                431.149   67.976   54.635   53.199   38.966  8,10:1\nout-b.css                431.697   68.056   54.730   53.308   39.077  8,10:1",
 "t8-5b:file:route-a.config.ts": "// route A = /courses: chi quet ma cua route nay + phan DUNG CHUNG (components, lib, layout goc)\nimport path from 'node:path';\nimport base from './k.config';\nconst K = path.resolve('../kho') + '/src/';\nconst CHUNG = [K + 'components/**/*.{js,ts,jsx,tsx,mdx}', K + 'lib/**/*.{js,ts,jsx,tsx}', K + 'app/layout.tsx'];\nexport default { ...base, content: [...CHUNG, K + 'app/courses/**/*.{js,ts,jsx,tsx,mdx}'] };\n",
 "t8-5b:file:route-b.config.ts": "// route B = /academy: cung phan dung chung\nimport path from 'node:path';\nimport base from './k.config';\nconst K = path.resolve('../kho') + '/src/';\nconst CHUNG = [K + 'components/**/*.{js,ts,jsx,tsx,mdx}', K + 'lib/**/*.{js,ts,jsx,tsx}', K + 'app/layout.tsx'];\nexport default { ...base, content: [...CHUNG, K + 'app/academy/**/*.{js,ts,jsx,tsx,mdx}'] };\n",
 "t8-5b:safe": "$ npx tailwindcss -c safe.config.ts -i in.css -o out-safe.css 2>&1 | tail -1\nDone in 44331ms.\n$ for f in out.css out-safe.css; do printf '%-13s rules %5s\\n' $f $(grep -c '^\\.' $f); done\nout.css       rules  5355\nout-safe.css  rules  5822\n$ comm -13 <(grep -oE '^\\.[^ ]+' out.css | sort -u) <(grep -oE '^\\.[^ ]+' out-safe.css | sort -u) | wc -l\n479\n$ node nen.cjs out.css out-safe.css\ntep                          tho     gz-1     gz-6     gz-9    br-11  ti so\nout.css                  549.891   82.241   66.341   64.326   46.411  8,55:1\nout-safe.css             604.233   87.372   71.054   68.873   49.058  8,77:1",
 "t8-5b:file:safe.config.ts": "// safelist \"cho chac\": 6 ho mau x 3 thuoc tinh x 11 bac, them hover: va dark:\nimport base from './k.config';\nexport default { ...base, safelist: [{ pattern: /^(bg|text|border)-(red|green|blue|amber|slate|cyan)-(50|100|200|300|400|500|600|700|800|900|950)$/, variants: ['hover', 'dark'] }] };\n",
 "t8-5c:de": "$ bash cham.sh; echo \"exit $?\"\nSAI  out.css chi 0 quy tac — glob content khong khop tep nao (buoc 1)\nSAI  glob hong ma build.sh van thoat 0 (buoc 2)\nSAI  build.log khong co dong raw=… gzip=… rules=… khop out.css (buoc 3)\nSAI  chua co .shadow-the (con 0 bong tuy y [..]) — dat ten trong theme (buoc 4)\nOK   khong safelist, khong tat Preflight\nexit 1\n$ cat tailwind.config.js build.sh\nmodule.exports = {\n  content: ['./scr/**/*.html'],\n  theme: { extend: {} },\n};\n#!/bin/bash\n# build.sh — dung CSS cho trang (lab Chuong 8). Hien tai: dung xong la bao \"xong\", khong kiem gi.\nnpx tailwindcss -i in.css -o out.css 2>/dev/null\necho \"build xong\"",
 "t8-5c:file:src/index.html": "<!doctype html><html lang=\"vi\"><head><meta charset=\"utf-8\"><link rel=\"stylesheet\" href=\"../out.css\"></head>\n<body class=\"bg-slate-100 p-8 font-sans\">\n  <h1 class=\"text-3xl font-bold text-slate-900\">Bảng điều khiển</h1>\n  <div class=\"mt-6 grid grid-cols-3 gap-6\">\n    <div class=\"rounded-xl bg-white p-6 shadow-[0_1px_2px_rgba(0,0,0,0.08),0_8px_24px_rgba(0,0,0,0.12)]\">Doanh thu</div>\n    <div class=\"rounded-xl bg-white p-6 shadow-[0_1px_2px_rgba(0,0,0,.08),0_8px_24px_rgba(0,0,0,.12)]\">Đơn hàng</div>\n    <div class=\"rounded-xl bg-white p-6 shadow-[0_1px_2px_rgba(0,0,0,0.08),0_8px_24px_rgba(0,0,0,0.14)]\">Khách mới</div>\n  </div>\n  <button class=\"mt-6 rounded-lg bg-cyan-600 px-5 py-2.5 font-semibold text-white hover:bg-cyan-700\">Xuất báo cáo</button>\n</body></html>\n",
 "t8-5c:file:tailwind.config.js": "module.exports = {\n  content: ['./src/**/*.html'],\n  theme: { extend: { boxShadow: { the: '0 1px 2px rgba(0,0,0,0.08), 0 8px 24px rgba(0,0,0,0.12)' } } },\n};\n",
 "t8-5c:file:in.css": "@tailwind base;\n@tailwind components;\n@tailwind utilities;\n",
 "t8-5c:file:build.sh": "#!/bin/bash\n# build.sh — loi giai lab Chuong 8 (KHONG chieu trong video ngoai mau buoc 1)\nset -e\nnpx tailwindcss -i in.css -o out.css 2>/dev/null\nRULES=$(grep -c '^\\.' out.css || true)\nprintf 'raw=%s gzip=%s rules=%s\\n' \"$(stat -c%s out.css)\" \"$(gzip -c out.css | wc -c)\" \"$RULES\" >> build.log\nif [ \"$RULES\" -lt 10 ]; then echo \"::error::chi $RULES quy tac — glob content khong khop tep nao\"; exit 1; fi\necho \"build xong: $RULES quy tac\"\n",
 "t8-5c:file:cham.sh": "#!/bin/bash\n# cham.sh — CHAM BANG MAY lab Chuong 8 (chay trong thu muc lab). Doc DAU RA (out.css, build.log, ma thoat), khong doc loi giai.\nd=0; ok() { echo \"OK   $1\"; }; sai() { echo \"SAI  $1\"; d=1; }\nbash build.sh >/dev/null 2>&1; e=$?\nr=$(grep -c '^\\.' out.css 2>/dev/null); r=${r:-0}\n[ \"$r\" -ge 10 ] && ok \"out.css co $r quy tac lop (buoc 1: glob)\" || sai \"out.css chi $r quy tac — glob content khong khop tep nao (buoc 1)\"\n[ \"$e\" -eq 0 ] || sai \"build.sh thoat $e khi glob DUNG (buoc 2 chan nham)\"\nt=$(mktemp -d ./.thu-XXXX); cp -r src in.css build.sh tailwind.config.js \"$t\"/; ln -s \"$PWD/node_modules\" \"$t/node_modules\"\nsed -i \"s#content:.*#content: ['./khong-co/**/*.html'],#\" \"$t/tailwind.config.js\"\n(cd \"$t\" && bash build.sh >/dev/null 2>&1); g=$?; rm -rf \"$t\"\n[ \"$g\" -ne 0 ] && ok \"glob hong => build.sh thoat $g (buoc 2: chot SAN)\" || sai \"glob hong ma build.sh van thoat 0 (buoc 2)\"\nl=$(tail -1 build.log 2>/dev/null)\nif [[ \"$l\" =~ ^raw=([0-9]+)\\ gzip=([0-9]+)\\ rules=([0-9]+)$ ]] && [ \"${BASH_REMATCH[1]}\" -eq \"$(stat -c%s out.css)\" ] && [ \"${BASH_REMATCH[3]}\" -eq \"$r\" ]; then ok \"build.log: $l (buoc 3)\"; else sai \"build.log khong co dong raw=… gzip=… rules=… khop out.css (buoc 3)\"; fi\na=$(grep -c 'shadow-\\\\\\[' out.css); [ \"$a\" -eq 0 ] && grep -q '^\\.shadow-the ' out.css && ok \"bong da dat ten: .shadow-the, 0 bong tuy y (buoc 4)\" || sai \"chua co .shadow-the (con $a bong tuy y [..]) — dat ten trong theme (buoc 4)\"\ngrep -qE 'safelist|preflight: *false' tailwind.config.js && sai \"co safelist hoac tat Preflight — hai cu 'toi uu' lam te di\" || ok \"khong safelist, khong tat Preflight\"\nexit $d\n",
 "t8-5c:giai": "$ bash cham.sh; echo \"exit $?\"\nOK   out.css co 21 quy tac lop (buoc 1: glob)\nOK   glob hong => build.sh thoat 1 (buoc 2: chot SAN)\nOK   build.log: raw=12109 gzip=3439 rules=21 (buoc 3)\nOK   bong da dat ten: .shadow-the, 0 bong tuy y (buoc 4)\nOK   khong safelist, khong tat Preflight\nexit 0\n$ tail -2 build.log\nraw=12109 gzip=3439 rules=21",
 "t8-5c:mau": "$ grep content tailwind.config.js\n  content: ['./src/**/*.html'],\n$ bash cham.sh; echo \"exit $?\"\nOK   out.css co 23 quy tac lop (buoc 1: glob)\nSAI  glob hong ma build.sh van thoat 0 (buoc 2)\nSAI  build.log khong co dong raw=… gzip=… rules=… khop out.css (buoc 3)\nSAI  chua co .shadow-the (con 3 bong tuy y [..]) — dat ten trong theme (buoc 4)\nOK   khong safelist, khong tat Preflight\nexit 1",
 "fcp:t-khong": {
  "fcp": 348,
  "tx": 300,
  "body": 0,
  "giai": 0,
  "cssMs": 155
 },
 "fcp:t-khong:ca": [
  328,
  348,
  348
 ],
 "fcp:t-id": {
  "fcp": 3112,
  "tx": 550191,
  "body": 549891,
  "giai": 549891,
  "cssMs": 2920
 },
 "fcp:t-id:ca": [
  3092,
  3112,
  3120
 ],
 "fcp:t-gzip": {
  "fcp": 676,
  "tx": 64626,
  "body": 64326,
  "giai": 549891,
  "cssMs": 484
 },
 "fcp:t-gzip:ca": [
  668,
  676,
  676
 ],
 "fcp:t-br": {
  "fcp": 592,
  "tx": 46711,
  "body": 46411,
  "giai": 549891,
  "cssMs": 392
 },
 "fcp:t-br:ca": [
  584,
  592,
  1396
 ],
 "enc:t-id": {
  "fcp": null,
  "tx": 550191,
  "body": 549891,
  "giai": 549891,
  "cssMs": 10
 },
 "enc:t-gzip": {
  "fcp": null,
  "tx": 64626,
  "body": 64326,
  "giai": 549891,
  "cssMs": 7
 },
 "enc:t-br": {
  "fcp": null,
  "tx": 46711,
  "body": 46411,
  "giai": 549891,
  "cssMs": 5
 },
 "cache:t-c0": [
  46711,
  46711
 ],
 "cache:t-c1": [
  46711,
  0
 ],
 "anh:dung": "30px rgb(248, 250, 252)",
 "anh:typo": "16px rgba(0, 0, 0, 0)",
 "anh:bong": "",
 "trang-bai": [
  {
   "ten": "out.css",
   "loai": "link",
   "tx": 46711
  },
  {
   "ten": "inter-latin-ext-600-normal.woff2",
   "loai": "css",
   "tx": 36560
  },
  {
   "ten": "inter-latin-ext-700-normal.woff2",
   "loai": "css",
   "tx": 36544
  },
  {
   "ten": "inter-latin-ext-400-normal.woff2",
   "loai": "css",
   "tx": 35300
  },
  {
   "ten": "fonts.css",
   "loai": "link",
   "tx": 34376
  },
  {
   "ten": "inter-latin-600-normal.woff2",
   "loai": "css",
   "tx": 24752
  },
  {
   "ten": "inter-latin-700-normal.woff2",
   "loai": "css",
   "tx": 24656
  },
  {
   "ten": "inter-latin-400-normal.woff2",
   "loai": "css",
   "tx": 23964
  },
  {
   "ten": "jetbrains-mono-latin-400-normal.woff2",
   "loai": "css",
   "tx": 21468
  },
  {
   "ten": "poppins-latin-600-normal.woff2",
   "loai": "css",
   "tx": 8300
  },
  {
   "ten": "poppins-latin-700-normal.woff2",
   "loai": "css",
   "tx": 8116
  },
  {
   "ten": "poppins-latin-ext-700-normal.woff2",
   "loai": "css",
   "tx": 5732
  },
  {
   "ten": "inter-vietnamese-700-normal.woff2",
   "loai": "css",
   "tx": 5404
  },
  {
   "ten": "inter-vietnamese-600-normal.woff2",
   "loai": "css",
   "tx": 5400
  },
  {
   "ten": "inter-vietnamese-400-normal.woff2",
   "loai": "css",
   "tx": 5272
  }
 ],
 "trang-du": [
  {
   "ten": "fraunces-latin-opsz-normal.woff2",
   "loai": "css",
   "tx": 67604
  },
  {
   "ten": "fraunces-latin-ext-opsz-normal.woff2",
   "loai": "css",
   "tx": 59688
  },
  {
   "ten": "out.css",
   "loai": "link",
   "tx": 46711
  },
  {
   "ten": "inter-latin-ext-600-normal.woff2",
   "loai": "css",
   "tx": 36560
  },
  {
   "ten": "inter-latin-ext-700-normal.woff2",
   "loai": "css",
   "tx": 36544
  },
  {
   "ten": "inter-latin-ext-400-normal.woff2",
   "loai": "css",
   "tx": 35300
  },
  {
   "ten": "fonts.css",
   "loai": "link",
   "tx": 34376
  },
  {
   "ten": "inter-latin-600-normal.woff2",
   "loai": "css",
   "tx": 24752
  },
  {
   "ten": "inter-latin-700-normal.woff2",
   "loai": "css",
   "tx": 24656
  },
  {
   "ten": "inter-latin-500-normal.woff2",
   "loai": "css",
   "tx": 24572
  },
  {
   "ten": "inter-latin-300-normal.woff2",
   "loai": "css",
   "tx": 24216
  },
  {
   "ten": "inter-latin-400-normal.woff2",
   "loai": "css",
   "tx": 23964
  },
  {
   "ten": "jetbrains-mono-latin-500-normal.woff2",
   "loai": "css",
   "tx": 22132
  },
  {
   "ten": "jetbrains-mono-latin-400-normal.woff2",
   "loai": "css",
   "tx": 21468
  },
  {
   "ten": "fraunces-vietnamese-opsz-normal.woff2",
   "loai": "css",
   "tx": 20000
  },
  {
   "ten": "nunito-latin-800-normal.woff2",
   "loai": "css",
   "tx": 16820
  },
  {
   "ten": "nunito-latin-700-normal.woff2",
   "loai": "css",
   "tx": 16528
  },
  {
   "ten": "nunito-latin-ext-700-normal.woff2",
   "loai": "css",
   "tx": 16120
  },
  {
   "ten": "poppins-latin-600-normal.woff2",
   "loai": "css",
   "tx": 8300
  },
  {
   "ten": "poppins-latin-400-normal.woff2",
   "loai": "css",
   "tx": 8184
  },
  {
   "ten": "poppins-latin-700-normal.woff2",
   "loai": "css",
   "tx": 8116
  },
  {
   "ten": "poppins-latin-500-normal.woff2",
   "loai": "css",
   "tx": 8048
  },
  {
   "ten": "nunito-vietnamese-800-normal.woff2",
   "loai": "css",
   "tx": 6524
  },
  {
   "ten": "nunito-vietnamese-700-normal.woff2",
   "loai": "css",
   "tx": 6260
  },
  {
   "ten": "poppins-latin-ext-400-normal.woff2",
   "loai": "css",
   "tx": 5944
  },
  {
   "ten": "poppins-latin-ext-700-normal.woff2",
   "loai": "css",
   "tx": 5732
  },
  {
   "ten": "inter-vietnamese-500-normal.woff2",
   "loai": "css",
   "tx": 5412
  },
  {
   "ten": "inter-vietnamese-700-normal.woff2",
   "loai": "css",
   "tx": 5404
  },
  {
   "ten": "inter-vietnamese-600-normal.woff2",
   "loai": "css",
   "tx": 5400
  },
  {
   "ten": "inter-vietnamese-300-normal.woff2",
   "loai": "css",
   "tx": 5360
  },
  {
   "ten": "inter-vietnamese-400-normal.woff2",
   "loai": "css",
   "tx": 5272
  }
 ],
 "trang-gon": [
  {
   "ten": "out.css",
   "loai": "link",
   "tx": 46711
  },
  {
   "ten": "fonts-gon.css",
   "loai": "link",
   "tx": 28974
  },
  {
   "ten": "inter-latin-600-normal.woff2",
   "loai": "css",
   "tx": 24752
  },
  {
   "ten": "inter-latin-700-normal.woff2",
   "loai": "css",
   "tx": 24656
  },
  {
   "ten": "inter-latin-400-normal.woff2",
   "loai": "css",
   "tx": 23964
  },
  {
   "ten": "jetbrains-mono-latin-400-normal.woff2",
   "loai": "css",
   "tx": 21468
  },
  {
   "ten": "poppins-latin-600-normal.woff2",
   "loai": "css",
   "tx": 8300
  },
  {
   "ten": "poppins-latin-700-normal.woff2",
   "loai": "css",
   "tx": 8116
  },
  {
   "ten": "poppins-latin-ext-700-normal.woff2",
   "loai": "css",
   "tx": 5732
  },
  {
   "ten": "inter-vietnamese-700-normal.woff2",
   "loai": "css",
   "tx": 5404
  },
  {
   "ten": "inter-vietnamese-600-normal.woff2",
   "loai": "css",
   "tx": 5400
  },
  {
   "ten": "inter-vietnamese-400-normal.woff2",
   "loai": "css",
   "tx": 5272
  }
 ],
 "diff": "(900, 700) (900, 700) 2238",
 "anh-twc-8-5:de": {
  "url": "http://127.0.0.1:20185/./lab8/src/index.html",
  "vp": [
   760,
   300
  ],
  "rect": {},
  "console": [],
  "ketQua": {
   "s": "{\"the\":\"none\",\"nut\":\"rgba(0, 0, 0, 0)\"}"
  }
 },
 "anh-twc-8-5:giai": {
  "url": "http://127.0.0.1:20185/./lab8giai/src/index.html",
  "vp": [
   760,
   300
  ],
  "rect": {},
  "console": [],
  "ketQua": {
   "s": "{\"the\":\"rgba(0, 0, 0, 0) 0px 0px 0px 0px, rgba(0\",\"nut\":\"rgb(8, 145, 178)\"}"
  }
 },
 "anh-twc-8-5:font": {
  "url": "http://127.0.0.1:20185/./c85/trang-bai.html",
  "vp": [
   900,
   560
  ],
  "rect": {},
  "console": [],
  "ketQua": {
   "s": "{\"h1\":\"Poppins, sans-serif\",\"n\":72}"
  }
 }
};
/*HET_DU_LIEU*/
import { lamDeck, tn, br, box, two, steps, kw, c, cmp, meter } from './_twc-en.mjs';

export const deck = { key: 'twc-08-5', code: 'TWC 8.5', title: 'The optimisation order, and where to stop', sub: 'Chapter 8 · Lesson 8.5' };
const O = (k) => { const v = DU_LIEU[k]; if (v === undefined) throw new Error('thiếu ' + k); return v; };
const D = (...a) => `<div>${a.join('')}</div>`;
const doan = (k, dau) => { const ls = O(k).split('\n'); const i = ls.findIndex((l) => l.startsWith('$ ') && l.includes(dau)); if (i < 0) throw new Error('không thấy ' + dau + ' trong ' + k); const r = []; for (let j = i + 1; j < ls.length && !ls[j].startsWith('$ '); j++) r.push(ls[j]); return r; };
const LAB = 'terminal — home lab · Tailwind 3.4.19 · real config of the repo (real)';
const V3 = 'terminal — home lab · Tailwind 3.4.19 · lab8 (real)';
const vn = (n) => Number(n).toLocaleString('en-US');
const so = (s) => +String(s).replace(/\./g, '');

// ── số đo (chạy thật · máy nhà 18/11/2026)
const PF = doan('t8-5:pf', 'for f in out.css out-nopf.css').map((l) => l.trim().split(/\s+/));
const [GZ, GZNOPF] = [+PF[0][4], +PF[1][4]], PFLOI = GZ - GZNOPF, PFPCT = (PFLOI / GZ * 100).toFixed(1);
const BR = doan('t8-5:br', 'node nen.cjs')[1].trim().split(/\s+/), RAW = so(BR[1]), BR11 = so(BR[5]);
const LOG = doan('t8-5:log', 'out.css)'), LOGT = doan('t8-5:log', 'out-typo.css');
const C0 = O('cache:t-c0'), C1 = O('cache:t-c1');
const RT = doan('t8-5b:route', 'for f in out.css out-a.css').map((l) => +l.trim().split(/\s+/).at(-1));
const CHUNG = +doan('t8-5b:route', 'comm -12')[0];
const RN = Object.fromEntries(doan('t8-5b:route', 'node nen.cjs').slice(1).map((l) => { const p = l.trim().split(/\s+/); return [p[0], so(p[5])]; }));
const TACH = RN['out-a.css'] + RN['out-b.css'];
const SF = doan('t8-5b:safe', 'for f in out.css out-safe.css').map((l) => +l.trim().split(/\s+/).at(-1));
const SFMOI = +doan('t8-5b:safe', 'comm -13')[0];
const SN = Object.fromEntries(doan('t8-5b:safe', 'node nen.cjs').slice(1).map((l) => { const p = l.trim().split(/\s+/); return [p[0], so(p[5])]; }));
const SFBR = SN['out-safe.css'] - SN['out.css'];
const NB = O('trang-bai'), NG = O('trang-gon');
const tong = (a, re) => a.filter((d) => re.test(d.ten)).reduce((s, d) => s + d.tx, 0);
const FONT = tong(NB, /woff2$/), FONTG = tong(NG, /woff2$/), NFONT = NB.filter((d) => /woff2$/.test(d.ten)).length;
const EXT = tong(NB.filter((d) => /inter-latin-ext/.test(d.ten)), /./);
const DIFF = O('diff').split(' ').at(-1);
const DE = doan('t8-5c:de', 'bash cham.sh'), GIAI = doan('t8-5c:giai', 'bash cham.sh'), MAU = doan('t8-5c:mau', 'bash cham.sh');
const A = (k) => JSON.parse(O(`anh-twc-8-5:${k}`).ketQua.s);
if (RAW !== 549891 || BR11 !== 46411 || C1[1] !== 0 || C0[1] !== 46711 || PFLOI !== 2798 || RT[0] !== 5355 || !DE.at(-1).includes('exit 1') || !GIAI.at(-1).includes('exit 0') || MAU.filter((l) => l.startsWith('OK')).length !== 2) throw new Error('số 8.5 đổi');
const SHADOW_QUA_MANG = 5285, ANIM = 201; // t8-3:mang — họ shadow / animate qua mạng (gzip cả tệp − gzip bỏ họ)

export const S = [
  { cover: true, nhan: 'Chapter 8 · Lesson 8.5', t: 'The optimisation order —<br>and where to STOP', sub: 'Four lessons of measurement give a short answer: do the first two steps, then go look somewhere else',
    en: 'Lesson eight point five. Four lessons of measurement give a short answer: do the first two steps, then stop and look somewhere else.' },
  { t: 'What you will take away from this lesson', to: true, giua: true, body: `<ul>
    <li>The <b>order</b> — bytes saved divided by effort, measured on the real repo</li>
    <li>Where to stop, as a <b>test</b>: open Network — measured on a real lesson page</li>
    <li>Three "optimisations" that make things <b>worse</b> — all three built and measured</li>
    <li>The measurement worth keeping: <b>one log line</b> per build, and gate on a floor</li>
    <li><b>Chapter 8 lab</b> (graded by a script) and the questions an interviewer will ask</li></ul>`,
    en: 'Five takeaways: the order; where to stop, as a test; three optimisations that make things worse; the one log line worth keeping; and the chapter eight lab with interview questions.' },
  { t: 'The order — bytes saved over effort', body: two(steps([
      `<b>compression</b> — ${vn(RAW)} ⇒ ${vn(BR11)} B (brotli 11). One server line. <b>−${vn(RAW - BR11)} B</b>`,
      `<b>immutable cache</b> — returning visitor: ${vn(C1[0])} ⇒ <b>${C1[1]}</b> B. One header.`,
      `<b>name repeated arbitrary shadows</b> — the WHOLE shadow family is ${vn(SHADOW_QUA_MANG)} B on the wire (8.3). Real effort, ≤ 5 KB.`,
      '<b>everything else</b> — tighter globs, unused config, dead keyframes: hundreds of bytes, each a diff to review',
    ]), D(meter([['1 · compression', RAW - BR11, '#0891b2'], ['2 · cache (repeat)', C1[0], '#0891b2'], ['3 · shadows (max)', SHADOW_QUA_MANG, '#94a3b8'], ['4 · e.g. keyframes', ANIM, '#cbd5e1']], { w: 560, nhan: 210, don: 'B', fs: 16, rh: 50 }),
      box('Steps 1 + 2 are ~99%', 'Two config lines. Everything after them is rounding error next to fonts and images. August 2026: 371 KB ⇒ 45 KB gzip, ~326 KB saved; today\'s repo is bigger and brotli is on.', 'lam')), 'r55'),
    en: 'The order, by bytes saved over effort. Compression saves about five hundred kilobytes; an immutable cache makes repeat visits zero; naming shadows is at most five kilobytes; the rest is hundreds of bytes.' },
  { t: 'Steps 1 and 2 — measured, not assumed', body: two(D(cmp(['$ node nen.cjs out.css', 'bytes', 'ratio'], [['raw', vn(RAW), '1:1'], ['gzip -6 (server default)', vn(so(BR[3])), (RAW / so(BR[3])).toFixed(2) + ':1'], ['gzip -9', vn(so(BR[4])), (RAW / so(BR[4])).toFixed(2) + ':1'], ['brotli 11 (pre-compressed)', `<b>${vn(BR11)}</b>`, `<b>${(RAW / BR11).toFixed(2)}:1</b>`]], { hl: [3] }),
      cmp(['Chromium · same page twice', 'visit 1', 'visit 2'], [['Cache-Control: no-store', vn(C0[0]) + ' B', vn(C0[1]) + ' B'], ['public, max-age=31536000, immutable', vn(C1[0]) + ' B', `<b>${C1[1]} B</b>`]], { hl: [1] })),
    D(box('Why immutable is safe here', 'Build output is deterministic (8.1: three builds, one hash) and the file name carries a content hash — a changed stylesheet is a different URL.', 'xanh'),
      box('no-cache ≠ no-store', '<code>no-cache</code> still stores, but must revalidate with the server before reuse. <code>no-store</code> stores nothing anywhere. Confusing them is the classic cache bug.', 'do2')), 'r55'),
    en: 'Steps one and two measured: brotli eleven takes five hundred fifty kilobytes to forty-six. Same page twice: no-store downloads it again, immutable downloads zero. And no-cache is not no-store.' },
  { t: 'Where to stop, phrased as a test', body: two(D(tn('# open Network, sort by TRANSFERRED size\n# is CSS in the top three?', { fs: 18, wrap: 50, title: 'DevTools — the test' }),
    box('Sort by TRANSFERRED, not by size', 'Network shows two sizes: transferred (compressed, what the visitor actually downloads) and resource (decoded). Only the first is what you pay for.', 'lam')),
    cmp(['what you see', 'what it means'], [
      ['CSS NOT in the top three', 'stop after step 2 — the bytes are elsewhere'],
      ['CSS is the LARGEST payload', 'step 3 is justified — sort rules by length (8.3)'],
      ['CSS GROWS build over build', 'something generates rules nobody wrote — diff RULE COUNT'],
      ['CSS SHRINKS', 'the urgent one (8.4): globs stopped matching — alert on a FLOOR']], { hl: [0] }), 'r46'),
    en: 'Where to stop, as a test: open Network, sort by transferred size. CSS not in the top three: stop. Largest: step three is justified. Growing: diff the rule count. Shrinking: the globs broke.' },
  { t: 'The test, run on a real lesson page', body: two(D(cmp(['#', 'resource (Chromium, transferred)', 'bytes'], NB.slice(0, 6).map((d, i) => [String(i + 1), d.ten, vn(d.tx)]), { hl: [0] }),
      box('Read it two ways', `By FILE, <code>out.css</code> is <b>#1</b> of ${NB.length}. By TYPE, ${NFONT} font files are <b>${vn(FONT)} B</b> — ${(FONT / BR11).toFixed(1)}× the CSS.`, 'do2')),
    D(br('twc-08-5', 'font', { url: 'real CSS + the repo\'s @fontsource fonts', w: 520, h: 330, vp: 900 }),
      box('The test page', 'The repo\'s built CSS (brotli) + the 14 font CSS files <code>layout.tsx</code> imports, packed from npm (@fontsource 5.3.0). Six text styles a lesson page uses.', 'lam')), 'r55'),
    en: `The test on a lesson page. By file, the CSS is number one. By type, ${NFONT} font files weigh ${Math.round(FONT / 1000)} kilobytes, five times the CSS. The chapter's own advice: look at the fonts.` },
  { t: 'The bytes ARE elsewhere — one font fix, measured', body: two(D(cmp(['', 'font files', 'font bytes'], [['as imported', String(NFONT), vn(FONT)], ['Inter latin-ext dropped', String(NG.filter((d) => /woff2$/.test(d.ten)).length), `<b>${vn(FONTG)}</b>`], ['saved', '', `<b>−${vn(FONT - FONTG)}</b>`]], { hl: [2] }),
      box('Why latin-ext downloads at all', 'Vietnamese letters like <code>ư ơ đ</code> sit in BOTH the <code>vietnamese</code> and <code>latin-ext</code> unicode-ranges, so the browser fetches both files for every weight.', 'lam')),
    D(box(`${vn(FONT - FONTG)} B — ${((FONT - FONTG) / BR11).toFixed(1)}× the whole CSS`, `Screenshot diff of the two pages: ${vn(DIFF)} pixels differ, all sub-pixel kerning — nothing a reader can see. More than steps 3 and 4 could ever save.`, 'xanh'),
      box('Honest limits', 'One test page, six styles. A real page may need latin-ext for other text. Measure your own pages before copying the fix.', 'do2')), 'r46'),
    en: 'The bytes are elsewhere. Dropping overlapping latin-ext font files saves about one hundred eight kilobytes, more than twice the whole CSS, with no visible difference. One test page, so measure your own.' },
  { t: 'Bad optimisation 1 — turning off Preflight', body: two(D(tn(['$ npx tailwindcss -c nopf.config.ts -i in.css -o out-nopf.css', ...doan('t8-5:pf', 'tail -1'), '$ for f in out.css out-nopf.css; do printf … $(wc -c < $f) $(gzip -c $f | wc -c); done', ...doan('t8-5:pf', 'for f in')].join('\n'), { fs: 14, wrap: 70, title: LAB }),
      box('What you would be removing (7.4)', 'The first 555 lines of the file: zeroed margins, one box-sizing, buttons and inputs that inherit the font, images that behave as blocks.', 'lam')),
    D(box(`Recovers ${vn(PFLOI)} B gzip = ${PFPCT}%`, 'August 2026: 2,966 B = 6.5% of a smaller file. Either way: in exchange every element loses normalisation — headings, lists and buttons fall back to browser defaults that differ between browsers.', 'do2'),
      box('Never worth it', '7.4 measured what Preflight DOES; this measures what removing it SAVES. A ~3 KB win against a whole class of cross-browser bugs.', 'lam')), 'r55'),
    en: `Bad optimisation one: turning off Preflight, built for real. It saves ${PFLOI} bytes gzip, about four percent, and every element loses normalisation. Never worth it.` },
  { t: 'Bad optimisation 2 — a "just in case" safelist', body: two(D(tn(O('t8-5b:file:safe.config.ts').trimEnd(), { fs: 13, wrap: 64, title: 'safe.config.ts (real file)' }),
      tn([`$ grep -c '^\\.' out.css out-safe.css`, `out.css       ${SF[0]}`, `out-safe.css  ${SF[1]}`, '$ comm -13 <(selectors of out.css) <(selectors of out-safe.css) | wc -l', String(SFMOI)].join('\n'), { fs: 14, wrap: 64, title: LAB })),
    D(box(`+${SF[1] - SF[0]} rules · ${SFMOI} selectors no file uses`, `+${vn(SFBR)} B brotli, on every page, forever. The only way output grows for real — rules generated from NO source.`, 'do2'),
      box('What safelist is for', 'Classes composed at runtime. The right fix for those is a COMPLETE class name in a lookup table (lesson 0.1) — then you need no safelist at all.', 'xanh')), 'r55'),
    en: `Bad optimisation two: a safelist just in case. Built for real: ${SF[1] - SF[0]} more rules, ${SFMOI} selectors no file uses, plus ${SFBR} bytes on every page. Use complete class names instead.` },
  { t: 'Bad optimisation 3 — splitting utility CSS per route', body: two(D(tn(['$ npx tailwindcss -c route-a.config.ts …  # /courses + shared', ...doan('t8-5b:route', 'route-a.config'), '$ npx tailwindcss -c route-b.config.ts …  # /academy + shared', ...doan('t8-5b:route', 'route-b.config'), ...['$ grep -c rules', ...doan('t8-5b:route', 'for f in')], '$ comm -12 <(rules A) <(rules B) | wc -l', String(CHUNG)].join('\n'), { fs: 13, wrap: 66, title: LAB }),
      box('How it was measured', 'Route A = /courses + the shared components, lib and root layout; route B = /academy + the same shared part. Real per-route bundles add a little page-only CSS on top — the shared part is what duplicates.', 'lam')),
    D(cmp(['visitor opens /courses then /academy', 'brotli B'], [['one stylesheet (cached after visit 1)', vn(BR11)], ['route A + route B', `<b>${vn(TACH)}</b> (+${Math.round((TACH / BR11 - 1) * 100)}%)`]], { hl: [1] }),
      box(`${vn(CHUNG)} of ${vn(RT[1])} rules are shared (${Math.round(CHUNG / RT[1] * 100)}%)`, 'Utility CSS is shared by construction — the same flex serves every page. Splitting duplicates it into every bundle and destroys step 2\'s cache: each new route is a new download.', 'do2')), 'r55'),
    en: `Bad optimisation three: splitting utility CSS per route. Two real route builds share ${Math.round(CHUNG / RT[1] * 100)} percent of their rules. Visiting both costs ${Math.round(TACH / 1000)} kilobytes instead of ${Math.round(BR11 / 1000)}.` },
  { t: 'The measurement worth keeping — one line per build', body: two(D(tn(["$ printf 'raw=%s gzip=%s rules=%s\\n' \"$(stat -c%s out.css)\" \"$(gzip -c out.css | wc -c)\" \"$(grep -c '^\\.' out.css)\"", ...LOG, '$ # the same line on the broken-glob build (8.4)', ...LOGT].join('\n'), { fs: 14, wrap: 66, title: LAB }),
      box('Where it goes', 'Append it in the CI build step to a log kept with each build. With the floor guard from 8.4, that is the whole monitoring — two lines.', 'xanh')),
    cmp(['the trend shows', 'diagnosis'], [['rules DROP suddenly', 'broken glob (8.4)'], ['rules JUMP', 'a widened glob or a new dependency scanned'], ['gzip up, rules flat', 'new rules are unusually LONG — shadows, gradients (8.3)'], ['all three flat', 'nothing to do — and that is the common case']], { hl: [0] }), 'r46'),
    en: 'The measurement worth keeping: one line per build, raw, gzip and rules. A drop in rules is a broken glob; a jump is a widened glob; gzip up with rules flat means long rules. The trend diagnoses.' },
  { t: 'Gate on a floor — and the trap', body: two(D(box('Do NOT gate on total bytes', 'A size ceiling breaks the day someone ships a legitimate feature. The reflex is to raise it — after which it never fires again and protects nothing.', 'do2'),
      box('Gate on the rule-count FLOOR (8.4)', `Fires only when something genuinely broke (${LOGT[0].split(' ').at(-1)}). Log the sizes so a human reads the trend.`, 'xanh')),
    D(box('Trap — optimising CSS because you can measure it', 'CSS size is easy to measure, chart and shrink. Font strategy and image compression are harder to measure and often worth an order of magnitude more — the test page above says so.', 'do2'),
      box('In real life', 'Weighing your luggage to the gram while carrying a full water bottle. Measure the big item first, not the convenient one.', 'lam')), 'r46'),
    en: 'Gate on the rule count floor, not on total bytes; a ceiling gets raised until it protects nothing. And the trap: optimising CSS because it is easy to measure, while fonts and images weigh more.' },
  { t: 'A real incident — a third-party CDN changed hands', body: two(D(box('polyfill.io — June 2024', 'In February 2024 the polyfill.io domain and its GitHub account were sold to a new owner (Funnull). On 25 June Sansec reported the CDN was injecting malicious code that redirected mobile visitors to scam sites. More than 100,000 sites embedded the script.', 'do2'),
      box('Why it hit so many sites', 'Each site loaded a script from someone else\'s domain on every page view. The bytes changed under them; nothing in their own repo did.', 'lam')),
    D(box('Defence you can do', '<ul><li>Serve your own hashed, immutable assets from your own origin (step 2)</li><li>Pin third-party files with Subresource Integrity (<code>integrity="sha384-…"</code>) — impossible for a per-browser response like polyfill.io, so self-host those</li><li>Inventory every third-party <code>&lt;script&gt;</code>/<code>&lt;link&gt;</code> you load</li></ul>', 'xanh'),
      box('At work', 'Cloudflare and Fastly offered safe mirrors; the registrar suspended the domain on 27 June. Teams that self-hosted had nothing to do.', 'xanh')), 'r46'),
    en: 'A real incident: polyfill.io, June twenty twenty-four. The domain changed owners and the CDN began injecting malicious code into over a hundred thousand sites. Self-host hashed assets and pin third-party files with integrity.' },
  { t: 'Chapter 8 lab — the starter', body: two(D(tn(doan('t8-5c:de', 'cat tailwind.config.js').join('\n'), { fs: 13, wrap: 60, title: 'lab8 — tailwind.config.js + build.sh (starter)' }),
      tn(['$ bash cham.sh; echo "exit $?"', ...DE].join('\n'), { fs: 13, wrap: 64, title: V3 })),
    D(br('twc-08-5', 'de', { url: 'lab8/src/index.html · Chromium (starter)', w: 500, h: 300, vp: 760 }),
      box('What is wrong', 'The glob says <code>scr/</code>; <code>build.sh</code> says "build xong" no matter what; no size log; three near-identical arbitrary shadows. The page ships unstyled and every check is green.', 'do2')), 'r55'),
    en: 'The chapter eight lab. The glob is mistyped, the build script reports success no matter what, nothing is logged, and three near-identical arbitrary shadows wait to be named. The grading script fails four checks.' },
  { t: 'Chapter 8 lab — tasks, rubric, challenge', body: two(steps([
      'Fix the content glob — out.css must have real rules (8.4)',
      'Make <code>build.sh</code> FAIL when rules fall under a floor — cham.sh breaks the glob on a copy to test it (8.4)',
      'Append <code>raw=… gzip=… rules=…</code> to <code>build.log</code> on every build (8.5)',
      'Name the repeated shadow as <code>shadow-the</code> in the theme — 0 arbitrary shadows (8.3)',
      'No safelist, no <code>preflight: false</code> (8.5)']),
    D(box('Rubric — graded by a machine', '<code>bash cham.sh</code> ⇒ <b>exit 0</b>. It reads out.css, build.log and exit codes — not your reasoning.', 'xanh'),
      box('Hint ladder', '1) 8.4 slide "the fingerprint" · 2) the kiem-css.sh guard from 8.4 · 3) the printf line on the previous slide · 4) 5.1: extend.boxShadow', 'lam'),
      box('Challenge', 'Add a second page under <code>src/</code>. Which of the four numbers in <code>build.log</code> moves, and by how much?', 'lam')), 'r55'),
    en: 'Four tasks plus one rule: fix the glob, make the build fail under a rule floor, log raw, gzip and rules on every build, name the shadow, and add no safelist and no preflight false.' },
  { t: 'What an interviewer will ask', body: D(cmp(['question', 'a good answer'], [
      ['Our CSS is 550 KB. What do you do first?', 'Check it is compressed and cached immutable — ~92% off and 0 B on repeat visits — then open Network'],
      ['Why does utility CSS compress so well?', 'Sorted, repetitive rules from a small scale — gzip back-references; 8.55:1 here vs 3.9:1 hand-written'],
      ['The CSS build got 100× faster overnight. Good?', 'Check the rule count first: ≈10 KB and 0 rules is a broken content glob'],
      ['Would you split CSS per route?', 'Not utility CSS: ~94% of rules are shared, splitting duplicates them and breaks caching'],
      ['How do you guard CSS size in CI?', 'Fail on a rule-count floor; log raw / gzip / rules; never a byte ceiling']], { hl: [] }),
    box('How to answer', 'Name the mechanism, give one measured number, say how you would verify it. "I would look at Network sorted by size" beats "I would minify more".', 'xanh')),
    en: 'What an interviewer will ask: the first move on a big stylesheet, why utility CSS compresses well, a suddenly faster build, splitting per route, and guarding size in CI. Mechanism, a number, how you verify.' },
  { t: 'Key terms of this lesson', body: `<div style="display:flex;flex-wrap:wrap;gap:12px">${[
      kw('brotli', 'better than gzip on text'), kw('immutable', 'never revalidate a hashed file'), kw('no-cache vs no-store', 'revalidate vs never store'), kw('transferred size', 'what Network sorts by'),
      kw('unicode-range', 'which font file a letter pulls'), kw('safelist', 'rules no source asked for'), kw('per-route CSS', 'duplicates shared utilities'), kw('rule-count floor', 'the gate that means something'),
    ].join('')}</div>`, to: true,
    en: 'Key terms: brotli, immutable, no-cache versus no-store, transferred size, unicode range, safelist, per-route CSS, and the rule count floor.' },
  { t: 'Chapter 8 in one slide — and your turn', body: two(cmp(['lesson', 'keep this'], [
      ['8.1', `build it and weigh it: raw / gzip / rules (${vn(RAW)} / 66,400 / 5,355)`], ['8.2', 'utility CSS compresses ~8.5:1 — raw size lies'],
      ['8.3', 'bytes sit in utilities; long values (shadow, gradient) cost most'], ['8.4', 'a FAST build with 0 rules is a broken glob'], ['8.5', 'compress + cache immutable, then STOP and look at fonts']], { hl: [] }),
    steps(['Do the Chapter 8 lab until <code>cham.sh</code> exits 0', 'Open Network on your own site, sorted by transferred size', 'Add the one log line to your CSS build']), 'r64'),
    en: 'Chapter eight in one slide: build and weigh; raw size lies; long values cost most; a fast build with zero rules is broken; compress, cache, then stop. Your turn: do the lab until the script exits zero.' },
];
export const slides = lamDeck({ chuong: 'Chapter 8 — Weigh the CSS: size, compression, where to stop', bai: '8.5' }, S);
