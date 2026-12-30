/**
 * twc-08-3 — Tailwind CSS · Chương 8 · Bài 8.3 "Chỗ các byte THẬT SỰ tập trung" (bài web tw-8-3-tap-trung). Soạn máy nhà 18/11/2026 (bu1).
 * Số đo THẬT: scratchpad/twc/demo/t8-3.txt (ba chỉ thị dựng riêng · nhom.cjs chia họ/tuỳ ý/giá qua mạng) + t8-3b.txt (bóng tuỳ ý trong nguồn) + do-8.mjs (ảnh thẻ bóng).
 */
/*DU_LIEU*/
const DU_LIEU = {
 "t8-3:ba": "$ for d in base comp util; do npx tailwindcss -c k.config.ts -i in-$d.css -o o-$d.css >/dev/null 2>&1; printf '%-6s tho %7s   gzip %6s\\n' $d $(wc -c < o-$d.css) $(gzip -c o-$d.css | wc -c); done\nbase   tho   10379   gzip   2963\ncomp   tho     706   gzip    182\nutil   tho  532595   gzip  63091",
 "t8-3:file:in-base.css": "@tailwind base;\n",
 "t8-3:file:in-comp.css": "@tailwind components;\n",
 "t8-3:file:in-util.css": "@tailwind utilities;\n",
 "t8-3:ho": "$ node nhom.cjs out.css ho\nnhom          quy tac     byte   % byte\nother            4504   268443    63,9%\nshadow            223    57288    13,6%\ngradient          325    54249    12,9%\ntransform          86    20246     4,8%\nring              184    17043     4,1%\ntransition         22     2287     0,5%\nanimate            11      821     0,2%\nTONG             5355   420377\ngradient+shadow: 10,2% quy tac, 26,5% byte, nang gap 2,6 lan trung binh",
 "t8-3:top": "$ node nhom.cjs out.css top\n 592 B  .theme-dark .group:hover .\\[\\.theme-dark_\\&\\]\\:group-hover\\:s…\n 589 B  .backdrop-blur-\\[10px\\]\n 587 B  .backdrop-blur-\\[2px\\]\n 587 B  .backdrop-blur-\\[3px\\]\n 586 B  .transition",
 "t8-3:tuy": "$ node nhom.cjs out.css tuy\ntong quy tac        : 5355\nquy tac tuy y [..]  : 2353   (43,9% so quy tac)\nbyte tuy y          : 192587 / 420377  (45,8% so byte)\ntrung binh / quy tac: tuy y 82 B · con lai 76 B",
 "t8-3:mang": "$ node nhom.cjs out.css mang\nnhom          byte tho  qua mang   ti so\nother           268443     40244   6,7:1\nshadow           57288      5285  10,8:1\ngradient         54249      4341  12,5:1\ntransform        20246      1380  14,7:1\nring             17043      2133   8,0:1\ntransition        2287       383   6,0:1\nanimate            821       201   4,1:1\ntuy y [..]      192587     25532   7,5:1\nthang [..]      227790     27395   8,3:1",
 "t8-3:bong": "$ grep -c 'shadow-\\\\\\[' out.css; grep -A3 '^\\.shadow-premium-card {' out.css\n170\n.shadow-premium-card {\n  --tw-shadow: 0 1px 0 0 rgba(255,255,255,0.04) inset, 0 1px 2px rgba(0,0,0,0.4), 0 12px 30px rgba(0,0,0,0.35), 0 0 0 1px rgba(255,255,255,0.04);\n  --tw-shadow-colored: inset 0 1px 0 0 var(--tw-shadow-color), 0 1px 2px var(--tw-shadow-color), 0 12px 30px var(--tw-shadow-color), 0 0 0 1px var(--tw-shadow-color);\n  box-shadow: var(--tw-ring-offset-shadow, 0 0 #0000), var(--tw-ring-shadow, 0 0 #0000), var(--tw-shadow);",
 "t8-3b:nguon": "$ grep -roh 'shadow-\\[[^] \"]*\\]' src --include='*.tsx' --include='*.ts' | wc -l\n273\n$ grep -roh 'shadow-\\[[^] \"]*\\]' src --include='*.tsx' --include='*.ts' | sort -u | wc -l\n165\n$ grep -roh 'shadow-\\[[^] \"]*\\]' src --include='*.tsx' --include='*.ts' | sort | uniq -c | sort -rn | head -3\n     39 shadow-[var(--shadow-md)]\n     16 shadow-[var(--w-shadow-card)]\n     14 shadow-[var(--w-shadow-pop)]",
 "t8-3b:mot": "$ grep -c '^\\.shadow-\\\\\\[var\\\\(--shadow-md\\\\)\\\\\\] ' out.css\n1",
 "t8-3b:blur": "$ grep -A3 '^\\.backdrop-blur-\\\\\\[10px\\\\\\] {' out.css | cut -c1-120\n.backdrop-blur-\\[10px\\] {\n  --tw-backdrop-blur: blur(10px);\n  -webkit-backdrop-filter: var(--tw-backdrop-blur) var(--tw-backdrop-brightness) var(--tw-backdrop-contrast) var(--tw-ba\n  backdrop-filter: var(--tw-backdrop-blur) var(--tw-backdrop-brightness) var(--tw-backdrop-contrast) var(--tw-backdrop-g\n$ grep -A2 -E '^\\.bg-gradient-to-(r|b) \\{' out.css\n.bg-gradient-to-b {\n  background-image: linear-gradient(to bottom, var(--tw-gradient-stops));\n}\n--\n.bg-gradient-to-r {\n  background-image: linear-gradient(to right, var(--tw-gradient-stops));\n}",
 "t8-3b:from": "$ grep -A4 -E '^\\.from-cyan-500 \\{' out.css\n.from-cyan-500 {\n  --tw-gradient-from: #06b6d4 var(--tw-gradient-from-position);\n  --tw-gradient-to: rgb(6 182 212 / 0) var(--tw-gradient-to-position);\n  --tw-gradient-stops: var(--tw-gradient-from), var(--tw-gradient-to);\n}\n$ grep -c -E '^\\.(from|via|to)-' out.css\n301"
};
/*HET_DU_LIEU*/
import { lamDeck, tn, css, br, box, two, steps, kw, c, cmp, meter } from './_twc-en.mjs';

export const deck = { key: 'twc-08-3', code: 'TWC 8.3', title: 'Where the bytes actually concentrate', sub: 'Chapter 8 · Lesson 8.3' };
const O = (k) => { const v = DU_LIEU[k.includes(':') ? k : `t8-3:${k}`]; if (v === undefined) throw new Error('thiếu ' + k); return v; };
const D = (...a) => `<div>${a.join('')}</div>`;
const doan = (k, dau) => { const ls = O(k).split('\n'); const i = ls.findIndex((l) => l.startsWith('$ ') && l.includes(dau)); if (i < 0) throw new Error('không thấy ' + dau + ' trong ' + k); const r = []; for (let j = i + 1; j < ls.length && !ls[j].startsWith('$ '); j++) r.push(ls[j]); return r; };
const LAB = 'terminal — home lab · Tailwind 3.4.19 · postcss (real)', KHO = 'frontend/ of cuongthai.com · 18/11/2026 (real)';
const vn = (n) => Number(n).toLocaleString('en-US');

// ── số đo (chạy thật · máy nhà 18/11/2026)
const BA = doan('ba', 'for d in base comp util').map((l) => { const m = l.match(/^(\w+)\s+tho\s+(\d+)\s+gzip\s+(\d+)/); return { d: m[1], tho: +m[2], gz: +m[3] }; });
const [BASE, COMP, UTIL] = BA; const SUMG = BASE.gz + COMP.gz + UTIL.gz;
const HO = doan('ho', 'nhom.cjs out.css ho'), TOP = doan('top', 'nhom.cjs out.css top'), TUY = doan('tuy', 'nhom.cjs out.css tuy'), MANG = doan('mang', 'nhom.cjs out.css mang');
const ho = (ten) => { const p = HO.find((l) => l.startsWith(ten)).trim().split(/\s+/); return { n: +p[1], b: +p[2], pc: p[3].replace(',', '.') }; };
const mang = (ten) => { const l = MANG.find((x) => x.startsWith(ten)); const p = l.slice(12).trim().split(/\s+/); return { tho: +p[0], m: +p[1], ti: p[2].replace(',', '.') }; };
const thap = (s) => s.replace(/(\d),(\d)/g, '$1.$2');
const GS = thap(HO.find((l) => l.startsWith('gradient+shadow')));
const TUYn = thap(TUY[1]).match(/:\s+(\d+)\s+\(([\d.]+)%/), TUYb = thap(TUY[2]).match(/\(([\d.]+)% so byte/);
const NG = doan('t8-3b:nguon', '| wc -l')[0].trim(), NGU = doan('t8-3b:nguon', 'sort -u | wc -l')[0].trim(), NGT = doan('t8-3b:nguon', 'head -3').map((l) => l.trim());
const MOT = doan('t8-3b:mot', 'grep -c')[0].trim();
const BLUR = doan('t8-3b:blur', 'backdrop-blur'), FROM = doan('t8-3b:from', 'from-cyan-500'), NFROM = doan('t8-3b:from', 'grep -c -E')[0].trim();
const BONG = doan('bong', 'grep -A3');
const pc1 = (a, b) => (100 * a / b).toFixed(1);
const SH = mang('shadow'), GR = mang('gradient'), OT = mang('other'), TY = mang('tuy y'), TH = mang('thang');
if (BASE.tho !== 10379 || MOT !== '1' || !TOP[1].includes('backdrop-blur')) throw new Error('số 8.3 đổi');

export const S = [
  { cover: true, nhan: 'Chapter 8 · Lesson 8.3', t: 'Where the bytes<br>ACTUALLY concentrate', sub: 'The transferred size is fine. The distribution is not uniform — and raw bytes and wire bytes concentrate in different places',
    en: 'Lesson eight point three. The total is fine; the distribution is not uniform, and raw bytes and wire bytes concentrate in different places.' },
  { t: 'What you will take away from this lesson', to: true, giua: true, body: `<ul>
    <li>The three directives weighed separately: utilities are <b>${pc1(UTIL.gz, SUMG)}%</b> of the gzip payload, Preflight <b>${pc1(BASE.gz, SUMG)}%</b></li>
    <li>By family: gradient + shadow are ${GS.match(/([\d.]+)% quy tac/)[1]}% of rules but <b>${GS.match(/([\d.]+)% byte/)[1]}%</b> of raw bytes</li>
    <li>The longest rules today are <b>backdrop-blur</b>, not shadows — and why</li>
    <li>NEW measurement: per-family cost <b>on the wire</b> — shadows compress ${SH.ti}, the heavy minority shrinks</li>
    <li>Arbitrary values: ${TUYn[2]}% of rules — and what a repeated arbitrary shadow really costs</li></ul>`,
    en: 'Five takeaways: the directives weighed separately; the family split; the longest rules; the per-family cost on the wire; and arbitrary values.' },
  { t: 'The three directives, weighed separately', body: two(D(tn(['$ for d in base comp util; do npx tailwindcss -i in-$d.css …; done', ...doan('ba', 'for d in')].join('\n'), { fs: 17, wrap: 66, title: LAB }),
      cmp(['directive', 'raw', 'gzip', 'share of gzip'], [['@tailwind base', vn(BASE.tho), vn(BASE.gz), `${pc1(BASE.gz, SUMG)}%`], ['@tailwind components', vn(COMP.tho), vn(COMP.gz), `${pc1(COMP.gz, SUMG)}%`], ['@tailwind utilities', vn(UTIL.tho), vn(UTIL.gz), `<b>${pc1(UTIL.gz, SUMG)}%</b>`]], { hl: [2] })),
    D(box('Utilities are the payload', `Preflight — the 555 lines of lesson 7.4 — is <b>${vn(BASE.tho)}</b> bytes raw: <b>identical</b> in August and November, because Preflight does not depend on your source. Components: ${vn(COMP.tho)} bytes (lesson 7.2: almost nothing is layered).`, 'xanh'),
      box('So disabling Preflight to save bytes…', `…recovers <b>${vn(BASE.gz)}</b> gzipped bytes — ${pc1(BASE.gz, SUMG)}% — while every heading, list and button loses its normalisation. Never worth it; now there is a number to say so (August: 6.5%).`, 'do2')), 'r55'),
    en: `The three directives separately. Base: ${BASE.tho} bytes raw, identical in August and November. Components: ${COMP.tho}. Utilities: ${pc1(UTIL.gz, SUMG)} percent of the gzip payload. Disabling Preflight saves ${pc1(BASE.gz, SUMG)} percent.` },
  { t: 'Which utilities cost the most — raw bytes', body: two(D(tn(['$ node nhom.cjs out.css ho      # bucket rules by family', ...HO].join('\n'), { fs: 16, wrap: 54, title: LAB })),
    D(meter([['other', ho('other').b, '#94a3b8'], ['shadow', ho('shadow').b, '#7c3aed'], ['gradient', ho('gradient').b, '#e0590b'], ['transform', ho('transform').b, '#0891b2'], ['ring', ho('ring').b, '#2563eb']], { w: 480, nhan: 120, don: 'B', fs: 16, rh: 44 }),
      box('gradient + shadow', `<b>${ho('gradient').n + ho('shadow').n}</b> rules carrying <b>${vn(ho('gradient').b + ho('shadow').b)}</b> bytes — ${GS.match(/nang gap ([\d.]+)/)[1]}× heavier per rule than average (August: 2.4×). Long multi-part values; the repo's shadows stack four layers.`, 'lam')), 'r55'),
    en: `By family, raw bytes: gradient and shadow are ${GS.match(/([\d.]+)% quy tac/)[1]} percent of rules but ${GS.match(/([\d.]+)% byte/)[1]} percent of bytes. Everything else is many tiny rules.` },
  { t: 'The largest single rules — not shadows any more', body: two(D(tn(['$ node nhom.cjs out.css top', ...TOP].join('\n'), { fs: 16, wrap: 66, title: LAB }),
      tn(["$ grep -A3 '^\\.backdrop-blur-\\[10px\\] {' out.css", ...BLUR].join('\n'), { fs: 14, wrap: 80, title: LAB })),
    D(box('In August every one of them was a shadow', 'Measured on 18/11: the top five are a long variant selector, three <b>backdrop-blur</b> values and <code>.transition</code>. The repo changed; the method did not.', 'do2'),
      box('Why backdrop-blur is long', 'Each value writes the <b>whole</b> filter chain — nine <code>var(--tw-backdrop-*)</code> — twice: once with <code>-webkit-</code>, once without. Same chain, repeated in every rule…', 'lam'),
      box('…which is exactly what gzip eats', 'Longest raw is not costliest on the wire. Next slide measures that.', 'xanh')), 'r55'),
    en: 'The largest rules today are backdrop-blur and transition, not shadows. Each writes the full nine-variable filter chain twice. Long, but the same chain every time, which gzip eats.' },
  { t: 'NEW — the cost of each family ON THE WIRE', body: two(D(tn(['$ node nhom.cjs out.css mang   # gzip(all) − gzip(without)', ...MANG].join('\n'), { fs: 16, wrap: 54, title: LAB }),
      box('Method', 'Remove one family\'s rules, recompress the whole file at level 9, subtract. The difference is what that family really adds to the download.', 'lam')),
    D(meter([['shadow raw', SH.tho, '#c4b5fd'], ['shadow wire', SH.m, '#7c3aed'], ['gradient raw', GR.tho, '#fdba74'], ['gradient wire', GR.m, '#e0590b']], { w: 480, nhan: 150, don: 'B', fs: 16, rh: 44 }),
      box('The heavy minority shrinks', `Shadows compress <b>${SH.ti}</b>, gradients <b>${GR.ti}</b> — better than the file average. Together they are ${pc1(SH.tho + GR.tho, 420377)}% of raw bytes but only <b>~${pc1(SH.m + GR.m, 64326)}%</b> of what crosses the wire.`, 'xanh')), 'r55'),
    en: `New measurement: remove one family, recompress, and the difference is its cost on the wire. Shadows ${SH.ti}, gradients ${GR.ti}. Heavy on disk, about ${pc1(SH.m + GR.m, 64326)} percent on the wire.` },
  { t: 'Arbitrary values — share, and why they compress a little worse', body: two(D(tn(['$ node nhom.cjs out.css tuy', ...TUY].join('\n'), { fs: 17, wrap: 62, title: LAB }),
      cmp(['', 'raw', 'on the wire', 'ratio'], [['arbitrary [..]', vn(TY.tho), vn(TY.m), `<b>${TY.ti}</b>`], ['scale classes', vn(TH.tho), vn(TH.m), `<b>${TH.ti}</b>`]], { hl: [0] })),
    D(box(`${TUYn[2]}% of rules · ${TUYb[1]}% of bytes`, 'August 2026: 29.6% / 33.1%. The share grew with the repo; still mildly disproportionate.', 'lam'),
      box('Why a one-off compresses worse', 'A scale value like <code>mt-2</code> lives among near-identical siblings, so gzip back-references it. A one-off <code>shadow-[0_24px_80px_rgba(…)]</code> has fewer siblings — ratio <b>' + TY.ti + '</b> vs <b>' + TH.ti + '</b>. Real, but small.', 'xanh')), 'r55'),
    en: `Arbitrary values: ${TUYn[2]} percent of rules, ${TUYb[1]} percent of bytes. On the wire they compress ${TY.ti} against ${TH.ti} for scale classes. Real, but small.` },
  { t: 'Easy mistake — a repeated arbitrary class is ONE rule', body: two(D(tn(["$ grep -roh 'shadow-\\[[^] \"]*\\]' src … | wc -l", NG, '$ … | sort -u | wc -l', NGU, '$ … | sort | uniq -c | sort -rn | head -3', ...NGT].join('\n'), { fs: 15, wrap: 60, title: KHO }),
      tn(["$ grep -c '^\\.shadow-\\[var\\(--shadow-md\\)\\] ' out.css", MOT].join('\n'), { fs: 15, wrap: 60, title: LAB }),
      br('twc-08-3', 'bong', { url: 'bong.html · real build', h: 200, w: 560, vp: 680, markIn: true })),
    D(box('Common belief', '"A four-layer shadow used five times as an arbitrary value is ~2,500 bytes." Not in the CSS: identical class ⇒ <b>one</b> rule. <code>shadow-[var(--shadow-md)]</code> is used <b>' + NGT[0].split(' ')[0] + '</b> times and emitted <b>' + MOT + '</b> time.', 'do2'),
      box('Where repetition really costs', `<b>${NG}</b> uses but <b>${NGU}</b> distinct values: the rules multiply with <b>near-duplicates</b> (same shadow, alpha 0.10 / 0.14 / 0.35…). Naming them in config collapses those — and keeps the design consistent, which is the bigger win.`, 'xanh')), 'r46'),
    en: `An easy mistake. An identical arbitrary class is emitted once: one class used ${NGT[0].split(' ')[0]} times, ${MOT} rule. Cost multiplies with near-duplicates: ${NG} uses, ${NGU} distinct values.` },
  { t: 'What this does — and does not — license', body: two(D(
      box('does NOT license removing shadows', `${vn(SH.tho)} bytes raw is <b>${vn(SH.m)}</b> on the wire. Deleting a design feature to save ~5 KB is a bad trade; the measurement exists to let you decline it with a number.`, 'do2'),
      box('DOES license naming near-duplicate values', 'Ten shades of the same violet glow ⇒ one config entry. Fewer rules, one design decision instead of ten.', 'xanh')),
    D(box('DOES tell you where to look first', 'If CSS is ever your largest payload: sort rules by <b>wire</b> cost, not raw length, not count.', 'xanh'),
      box('DOES retire "too many utilities"', `${vn(ho('other').n)} plain rules average ${Math.round(ho('other').b / ho('other').n)} bytes and compress hardest. The count is not what makes a stylesheet large.`, 'lam')), 'r46'),
    en: 'What this licenses: not removing shadows; yes naming near-duplicate values; yes sorting by wire cost when CSS is the largest payload; and it retires the idea that the count of utilities is the problem.' },
  { t: 'Trap — assuming byte share tracks rule count', body: two(cmp(['family', 'rules', 'raw bytes', 'wire bytes'], [
      ['gradient', `${pc1(ho('gradient').n, 5355)}%`, `${ho('gradient').pc}`, `${pc1(GR.m, 64326)}%`], ['shadow', `${pc1(ho('shadow').n, 5355)}%`, `${ho('shadow').pc}`, `${pc1(SH.m, 64326)}%`], ['other', `${pc1(ho('other').n, 5355)}%`, `${ho('other').pc}`, `<b>${pc1(OT.m, 64326)}%</b>`]], { hl: [2] }),
    D(box('Three rankings, three answers', 'By count, "other" dominates. By raw bytes, gradients and shadows look guilty. By wire bytes, "other" is back on top. Only the last is what users pay for.', 'do2'),
      box('In real life', 'Packing a suitcase: coats look like the problem, but they vacuum-pack flat. The many small items you never thought about fill the bag.', 'lam')), 'r55'),
    en: 'The trap: count, raw bytes and wire bytes rank the families differently. Only wire bytes are what users pay for. Coats vacuum-pack flat; the many small items fill the bag.' },
  { t: 'A real incident — when long CSS values hang the tool', body: two(D(box('postcss ReDoS — CVE-2021-23382 (2021)', 'postcss before 8.2.13 used a regular expression on source-map comments that backtracks catastrophically. A crafted, very long comment in CSS could make parsing hang for a very long time — a denial of service for any service that processes untrusted CSS.', 'do2'),
      css('/* attacker-controlled CSS fed to a build/preview service */\na { color: red }\n/*# sourceMappingURL=                                  …(very long run)… */', { sm: true })),
    D(box('Why it matters here', 'Byte concentration is not only about transfer: tools that parse long, attacker-shaped values are where performance becomes a security problem.', 'lam'),
      box('Defence you can do', 'Keep postcss / Tailwind / bundlers updated (<code>npm audit</code>), never run a CSS pipeline on untrusted input without a timeout, and cap input size in preview services.', 'xanh')), 'r46'),
    en: 'A real incident: CVE twenty twenty-one twenty-three three eight two, a regular-expression denial of service in postcss. A crafted long comment could hang parsing. Update tools, time-limit pipelines, cap input size.' },
  { t: 'Key terms of this lesson', body: `<div style="display:flex;flex-wrap:wrap;gap:12px">${[
      kw('directive weight', 'base · components · utilities'), kw('rule family', 'gradient · shadow · ring · …'), kw('raw share', 'bytes on disk per family'), kw('wire cost', 'gzip(all) − gzip(without family)'),
      kw('arbitrary value', 'class with […] — one-off'), kw('near-duplicate', 'same idea, slightly different value'), kw('vendor prefix', '-webkit- doubles a declaration'), kw('ReDoS', 'regex backtracking ⇒ hang'),
    ].join('')}</div>`, to: true,
    en: 'Key terms: directive weight, rule family, raw share, wire cost, arbitrary value, near-duplicate, vendor prefix, ReDoS.' },
  { t: 'Your turn — and what to keep', body: two(steps([
      'Build each @tailwind directive separately and weigh them',
      'Bucket your rules by family; then measure each family\'s <b>wire</b> cost',
      `Count arbitrary values in source: ${c("grep -roh 'shadow-\\[[^]]*\\]' src | sort | uniq -c")}`,
      'Name the near-duplicates; leave the one-offs alone',
    ]), box('Keep these', `<ul><li>Utilities are ~${pc1(UTIL.gz, SUMG)}% of the payload</li><li>Raw share ≠ wire share — shadows compress ${SH.ti}</li><li>Identical arbitrary class = one rule</li><li>Sort by wire bytes, not count</li></ul>`, 'lam'), ''),
    en: 'Your turn: weigh the directives, bucket by family, measure wire cost, count arbitrary values, and name the near-duplicates.' },
];
export const slides = lamDeck({ chuong: 'Chapter 8 — Weigh the CSS: size, compression, where to stop', bai: '8.3' }, S);
