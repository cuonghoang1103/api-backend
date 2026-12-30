/**
 * twc-08-1 — Tailwind CSS · Chương 8 · Bài 8.1 "Dựng nó ra và CÂN nó" (bài web tw-8-1-can-no). Soạn máy nhà 18/11/2026 (bu1).
 * Số đo THẬT: scratchpad/twc/demo/t8-1.txt + t8-1b.txt (Tailwind 3.4.19, config THẬT của kho f2839bbe6) + do-8.mjs (Chromium Playwright, mạng giả lập 1,6 Mbps).
 */
/*DU_LIEU*/
const DU_LIEU = {
 "t8-1:dung": "$ cat k.config.ts\n// cau hinh THAT cua kho (frontend cuongthai.com), glob content tro ve dung ma nguon cua kho\nimport path from 'node:path';\nimport base from '../kho/tailwind.config';\nconst KHO = path.resolve('../kho') + '/';\nexport default { ...base, content: (base.content as string[]).map((g) => g.replace('./', KHO)) };\n$ for i in 1 2 3; do npx tailwindcss -c k.config.ts -i in.css -o out.css 2>&1 | tail -1; cp out.css out-lan$i.css; done\nDone in 46627ms.\nDone in 46873ms.\nDone in 47213ms.",
 "t8-1:file:in.css": "@tailwind base;\n@tailwind components;\n@tailwind utilities;\n",
 "t8-1:can": "$ ls -l out.css | awk '{print $5, $9}'\n549891 out.css\n$ gzip -c out.css | wc -c\n66400\n$ grep -c '^\\.' out.css\n5355",
 "t8-1:quet": "$ find src/pages src/components src/app src/lib -type f -regex '.*\\.\\(js\\|ts\\|jsx\\|tsx\\|mdx\\)' | wc -l\n2854\nfind: ‘src/pages’: No such file or directory\n$ find src/pages src/components src/app src/lib -type f -regex '.*\\.\\(js\\|ts\\|jsx\\|tsx\\|mdx\\)' -printf '%s\\n' | awk '{s+=$1} END {printf \"%.1f MB\\n\", s/1e6}'\n87.7 MB\nfind: ‘src/pages’: No such file or directory",
 "t8-1:tatdinh": "$ sha256sum out-lan1.css out-lan2.css out-lan3.css | cut -c1-16,65-\n9711cb6f684bd138  out-lan1.css\n9711cb6f684bd138  out-lan2.css\n9711cb6f684bd138  out-lan3.css",
 "t8-1:sosanh": "$ stat -c '%s %n' public/excalidraw-assets/fonts/Liberation/LiberationSans-Regular.woff2 public/playground/ui/map/map-day.png\n70668 public/excalidraw-assets/fonts/Liberation/LiberationSans-Regular.woff2\n1661165 public/playground/ui/map/map-day.png\n$ grep -c \"^import '@fontsource\" src/app/layout.tsx\n14",
 "t8-1b:doi": "$ find src -name \"*.tsx\" | wc -l\n1716\n$ grep -ho 'className=\"[^\"]*\"' -r src --include=\"*.tsx\" | wc -l\n49529\n$ grep -ho 'className=\"[^\"]*\"' -r src --include=\"*.tsx\" | sed 's/className=\"//; s/\"$//' | tr ' ' '\\n' | grep -v '^$' | sort -u | wc -l\n6172",
 "t8-1b:quet": "$ ls -d src/pages src/components src/app src/lib 2>&1 | sed 's/^ls: //'\ncannot access 'src/pages': No such file or directory\nsrc/app\nsrc/components\nsrc/lib\n$ find src/components src/app src/lib -type f -regex '.*\\.\\(js\\|ts\\|jsx\\|tsx\\|mdx\\)' | wc -l\n2854\n$ find src/components src/app src/lib -type f -regex '.*\\.\\(js\\|ts\\|jsx\\|tsx\\|mdx\\)' -printf '%s\\n' | awk '{s+=$1} END {printf \"%.1f MB\\n\", s/1e6}'\n87.7 MB",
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
 "anh:bong": ""
};
/*HET_DU_LIEU*/
import { lamDeck, tn, br, box, two, steps, kw, c, cmp, meter, path } from './_twc-en.mjs';

export const deck = { key: 'twc-08-1', code: 'TWC 8.1', title: 'Build it and weigh it', sub: 'Chapter 8 · Lesson 8.1' };
const O = (k) => { const v = DU_LIEU[k.includes(':') ? k : `t8-1:${k}`]; if (v === undefined) throw new Error('thiếu ' + k); return v; };
const D = (...a) => `<div>${a.join('')}</div>`;
const doan = (k, dau) => { const ls = O(k).split('\n'); const i = ls.findIndex((l) => l.startsWith('$ ') && l.includes(dau)); if (i < 0) throw new Error('không thấy ' + dau + ' trong ' + k); const r = []; for (let j = i + 1; j < ls.length && !ls[j].startsWith('$ '); j++) r.push(ls[j]); return r; };
const V3 = 'terminal — home lab · Node 22.22.2 · Tailwind 3.4.19 · real config of the repo (real)', KHO = 'frontend/ of cuongthai.com · 18/11/2026 (real)';
const vn = (n) => Number(n).toLocaleString('en-US');

// ── số đo (chạy thật · máy nhà 18/11/2026)
const LAN = doan('dung', 'for i in 1 2 3').map((l) => +l.match(/Done in (\d+)ms/)[1]);
const RAW = +doan('can', 'ls -l')[0].split(' ')[0], GZ = +doan('can', 'gzip -c')[0], RULES = +doan('can', "grep -c")[0];
const TSX = doan('t8-1b:doi', 'find src -name')[0].trim(), ATTR = doan('t8-1b:doi', "| wc -l")[0].trim(), UNIQ = doan('t8-1b:doi', 'sort -u')[0].trim();
const NFILE = doan('t8-1b:quet', '| wc -l')[0].trim(), MB = doan('t8-1b:quet', 'awk')[0].trim();
const HASH = doan('tatdinh', 'sha256sum');
const [FONT, PNG] = doan('sosanh', 'stat -c').map((l) => +l.split(' ')[0]), NFONT = doan('sosanh', 'fontsource')[0];
const F = (k) => DU_LIEU[`fcp:${k}`];
const fK = F('t-khong'), fI = F('t-id'), fG = F('t-gzip'), fB = F('t-br');
const tb = Math.round(LAN.reduce((a, b) => a + b, 0) / 3 / 100) / 10;
if (RAW !== 549891 || GZ !== 66400 || RULES !== 5355) throw new Error('số cân đổi');
if (new Set(HASH.map((h) => h.slice(0, 16))).size !== 1) throw new Error('đầu ra không tất định');
if (!(fI.fcp > 2500 && fG.fcp < 800 && fB.fcp < fG.fcp)) throw new Error('FCP đổi');

export const S = [
  { cover: true, nhan: 'Chapter 8 · Lesson 8.1', t: 'Build it —<br>and WEIGH it', sub: '"Tailwind CSS is huge" and "Tailwind CSS is tiny" are both said without a number. The build takes under a minute',
    en: 'Lesson eight point one opens chapter eight. Both size claims are usually made without a number, so build it and weigh it.' },
  { t: 'What you will take away from this lesson', to: true, giua: true, body: `<ul>
    <li>Build the repo's <b>real</b> config on its <b>real</b> source — four numbers: raw, gzip, rules, time</li>
    <li>Why the same build took 5.3 s in August and takes <b>~${tb} s</b> now — the repo grew to <b>${vn(NFILE)}</b> scanned files</li>
    <li>Which size to quote: <b>${vn(RAW)}</b> raw vs <b>${vn(GZ)}</b> gzipped — and why quoting one alone misleads</li>
    <li>66 KB in proportion: one font file and one image from the same repo</li>
    <li>Render-blocking, measured in Chromium: first paint <b>${vn(fI.fcp)} ms</b> raw vs <b>${vn(fG.fcp)} ms</b> gzipped</li></ul>`,
    en: 'Five takeaways: the four numbers from a real build; why the build time grew; which size to quote; the stylesheet in proportion; and render-blocking measured in Chromium.' },
  { t: 'The build — real config, real source', body: two(D(tn(['$ npx tailwindcss -c k.config.ts -i in.css -o out.css   # ×3', ...doan('dung', 'for i in 1 2 3'), '$ ls -l out.css', `${RAW} out.css`, '$ gzip -c out.css | wc -c', `${GZ}`, "$ grep -c '^\\.' out.css", `${RULES}`].join('\n'), { fs: 18, wrap: 60, title: V3 })),
    D(cmp(['', 'August 2026', '18/11/2026'], [['raw', '371,550 B', `<b>${vn(RAW)} B</b>`], ['gzip', '45,242 B', `<b>${vn(GZ)} B</b>`], ['rules', '3,664', `<b>${vn(RULES)}</b>`], ['build', '~5,300 ms', `<b>~${vn(Math.round(tb * 1000))} ms</b>`]], { hl: [0, 1] }),
      box('Four numbers answer most of the debate', '<code>in.css</code> is just the three <code>@tailwind</code> lines. The config is the repo\'s own <code>tailwind.config.ts</code>, globs pointed at its source.', 'xanh')), 'r55'),
    en: `The build, three times: about ${tb} seconds each. ${RAW} bytes raw, ${GZ} gzipped, ${RULES} rules. The August snapshot was smaller; every number grew.` },
  { t: 'Why ~47 seconds, not 5.3', body: two(D(tn(['$ ls -d src/pages src/components src/app src/lib', ...doan('t8-1b:quet', 'ls -d'), "$ find … -regex '.*\\.\\(js\\|ts\\|jsx\\|tsx\\|mdx\\)' | wc -l", NFILE, '$ … -printf "%s\\n" | awk …   # total bytes scanned', MB].join('\n'), { fs: 16, wrap: 50, title: KHO }),
      box('Scanning is the work', `In August there were <b>793</b> files. Today the globs match <b>${vn(NFILE)}</b> files, <b>${MB}</b> — mostly lesson DATA files. Lesson 8.4 measures what that costs.`, 'do2')),
    D(tn(['$ grep -ho \'className="[^"]*"\' -r src --include="*.tsx" | wc -l', ATTR, '$ … | tr \' \' \'\\n\' | sort -u | wc -l', UNIQ].join('\n'), { fs: 16, wrap: 50, title: 'lesson 0.1 method · real' }),
      box('Two independent counts', `Lesson 0.1 counts distinct class tokens in source: <b>${vn(UNIQ)}</b>. The build emits <b>${vn(RULES)}</b> rules. Same order of size from two methods — but not identical: tokens include custom classes, rules include variants and <code>.ts</code> files.`, 'lam')), 'r55'),
    en: `Why forty-seven seconds: the globs now match ${NFILE} files, ${MB}. Lesson zero point one counts ${UNIQ} distinct tokens; the build emits ${RULES} rules. Same size class, different methods.` },
  { t: 'Which number to quote', body: two(D(
      box(`${vn(RAW)} B raw — the alarming number`, 'What a file listing shows, and what a critic quotes. It is real — the file on disk is that big — but it is not what crosses the network, because servers compress CSS.', 'do2'),
      box(`${vn(GZ)} B gzipped — the transferred number`, 'What the user actually downloads. A single medium photo is often 100–200 KB.', 'xanh')),
    D(meter([['raw (ls -l)', RAW, '#c0392b'], ['gzip -6 (default)', GZ, '#0891b2']], { w: 620, nhan: 220, don: 'B', fs: 18, rh: 56 }),
      box('The honest framing', 'Give <b>both</b> and name which is which. Lesson 8.2 measures why the gap is so large — the ratio is a property of utility CSS, not of compression in general.', 'lam')), 'r46'),
    en: 'Which number to quote. Raw is the alarming number a critic quotes. Gzipped is what the user downloads. Give both and name which is which.' },
  { t: `What ~${tb} seconds of build time means`, body: two(D(cmp(['run', 'Done in'], LAN.map((x, i) => [`${i + 1}`, `<b>${vn(x)} ms</b>`]), {}),
      box('Steady, so believable', `Three runs within <b>${vn(Math.max(...LAN) - Math.min(...LAN))} ms</b> of each other. An earlier session on the same machine measured 49.7 / 48.7 / 48.9 s while other jobs ran — a single timing is suspect; the steady state is the number.`, 'lam')),
    D(box('In development', 'Not paid per keystroke: the dev server watches and rebuilds incrementally. The full scan happens once at startup.', 'xanh'),
      box('In CI', `Paid on <b>every</b> build. At 5 s nobody cares; at ${tb} s it is worth one look — and the look points at the globs, not at the utilities (lesson 8.4).`, 'do2')), 'r46'),
    en: `What the build time means. Three runs, all near ${tb} seconds. In development it is paid once at startup. In CI it is paid on every build, and the lever is the globs.` },
  { t: '66 KB in proportion — same repo, same day', body: two(D(meter([['CSS, gzipped', GZ, '#0891b2'], ['ONE font file (woff2)', FONT, '#7c3aed'], ['ONE map image (png)', PNG, '#c0392b']], { w: 640, nhan: 260, don: 'B', fs: 17, rh: 56 }),
      box('Measured with stat', `<code>LiberationSans-Regular.woff2</code> = <b>${vn(FONT)} B</b> — one weight of one font outweighs the whole gzipped stylesheet. <code>map-day.png</code> is <b>${Math.round(PNG / GZ)}×</b> the CSS.`, 'lam')),
    D(box('Fonts', `<code>layout.tsx</code> imports <b>${NFONT}</b> font stylesheets (5 families, one per weight). Fonts plausibly outweigh the CSS.`, 'xanh'),
      box('JavaScript', 'A typical React bundle is 150–400 KB gzipped (a rule of thumb; not measured here). CSS is a small fraction of what the page ships.', 'xanh'),
      box('But CSS blocks rendering', 'The browser does not paint until the stylesheet arrives. That is the one way CSS matters more than its size — next slide.', 'do2')), 'r55'),
    en: `In proportion: one font file weighs ${FONT} bytes, more than the whole gzipped stylesheet. One map image is ${Math.round(PNG / GZ)} times the CSS. But CSS blocks rendering.` },
  { t: 'Render-blocking — measured in Chromium', body: two(D(cmp(['stylesheet', 'transferred', 'first paint (median of 3)'], [
      ['none (control)', '—', `${vn(fK.fcp)} ms`], ['raw, no compression', `${vn(fI.tx)} B`, `<b>${vn(fI.fcp)} ms</b>`], ['gzip -9', `${vn(fG.tx)} B`, `<b>${vn(fG.fcp)} ms</b>`], ['brotli 11', `${vn(fB.tx)} B`, `<b>${vn(fB.fcp)} ms</b>`]], { hl: [1] }),
      box('Setup', 'Chromium (Playwright), network emulated at <b>1.6 Mbps, 150 ms latency</b>. Same page, same CSS file; only <code>Content-Encoding</code> changes. <code>first-contentful-paint</code> from the Performance API.', 'lam')),
    D(br('twc-08-1', 'trang-dung', { url: '127.0.0.1:43181/c8/t-gzip.html · styled by the real build', h: 420, w: 560, vp: 640, markIn: true }),
      box('The fix is delivery, not deletion', `Raw: <b>${(fI.fcp / 1000).toFixed(1)} s</b> of blank screen. Compressed: under <b>0.7 s</b>. Not one utility was removed.`, 'xanh')), 'r55'),
    en: `Render-blocking measured in Chromium at one point six megabits. Raw CSS: first paint after ${fI.fcp} milliseconds. Gzip: ${fG.fcp}. Brotli: ${fB.fcp}. Delivery, not deletion.` },
  { t: 'Deterministic output caches perfectly', body: two(D(tn(['$ sha256sum out-lan1.css out-lan2.css out-lan3.css', ...HASH].join('\n'), { fs: 18, wrap: 60, title: V3 }),
      path([{ t: 'first visit', s: `${vn(fB.tx)} B` }, { t: 'hashed name', s: 'out.<hash>.css' }, { t: 'repeat visit', s: '0 B — cache', mau: '#1f8a3b', on: true }], { w: 820, h: 190, fs: 22 })),
    D(box('Same input ⇒ same bytes ⇒ same name', 'The generator sorts its output (Chapter 3). Tools name the file <code>out.&lt;hash&gt;.css</code>: the browser keeps its copy until the bytes change.', 'xanh'),
      box('The optimisation that matters most', 'A returning visitor downloads zero bytes of CSS. Lesson 8.5 measures it in Chromium with an <code>immutable</code> header.', 'lam')), 'r46'),
    en: 'Three builds, one hash. Deterministic output caches perfectly: a returning visitor downloads zero bytes of it. Lesson eight point five measures that.' },
  { t: 'Trap — optimising CSS before measuring the page', body: two(steps([
      'Open DevTools → <b>Network</b>, reload with cache disabled',
      'Sort by <b>Transferred</b> (not by Size)',
      'Is CSS in the <b>top three</b>? If not, the bytes are elsewhere',
      'Act on the top of that list: images, fonts, JavaScript',
    ]), D(box('Why this trap is common', 'CSS size is easy to measure and satisfying to shrink. The image and the font strategy are harder to measure — and usually worth more.', 'do2'),
      box('In this repo', `One map image (${vn(PNG)} B) is worth more attention than any CSS change in this chapter.`, 'lam')), ''),
    en: 'The trap: optimising CSS before measuring the page. Sort the Network tab by transferred size. If CSS is not in the top three, act on what is.' },
  { t: 'In real life — and a real incident', body: two(D(box('Every day', 'A parcel\'s listed weight is the box with padding; the courier charges by what it really weighs. Quote the weight that is charged.', 'lam'),
      box('At work', 'In a size debate in a pull request, paste <b>raw, gzip, rules</b> — three numbers, one command — instead of an adjective.', 'xanh')),
    D(box('Fastly outage — 8 June 2021', 'A software bug, triggered by one customer\'s valid configuration change, made ~85% of the CDN return errors for about an hour. News sites, government sites and shops lost their CSS and JS at once.', 'do2'),
      box('Defence you can do', 'Know where your stylesheet is served from, keep a fallback origin, cache it with long-lived headers, and watch the error rate of static assets, not just pages.', 'xanh')), 'r46'),
    en: 'In real life, the courier charges what the parcel weighs. At work, paste three numbers. A real incident: the Fastly outage of June twenty twenty-one took CSS and JavaScript offline for many large sites at once.' },
  { t: 'Key terms of this lesson', body: `<div style="display:flex;flex-wrap:wrap;gap:12px">${[
      kw('raw size', 'bytes on disk — ls -l'), kw('transferred size', 'bytes over the wire — gzip/brotli'), kw('rule count', "grep -c '^\\.' out.css"), kw('content scan', 'reading every globbed file'),
      kw('steady state', 'median of several runs'), kw('render-blocking', 'no paint until CSS arrives'), kw('first contentful paint', 'first text/image on screen'), kw('deterministic output', 'same input ⇒ same bytes ⇒ cacheable'),
    ].join('')}</div>`, to: true,
    en: 'Key terms: raw size, transferred size, rule count, content scan, steady state, render-blocking, first contentful paint, deterministic output.' },
  { t: 'Your turn — and what to keep', body: two(steps([
      `Build your project's CSS with its real config and run ${c('ls -l')}, ${c('gzip -c | wc -c')}, ${c("grep -c '^\\.'")}`,
      'Time the build three times; quote the steady state',
      'Open Network, sort by Transferred: where is your CSS?',
      'Throttle to a slow profile and compare first paint with compression on and off',
    ]), box('Keep these', `<ul><li>Quote raw <b>and</b> gzip, named</li><li>${vn(RULES)} rules from ${vn(NFILE)} files in ~${tb} s</li><li>CSS blocks first paint — fix delivery</li><li>Deterministic output ⇒ cache it</li></ul>`, 'lam'), ''),
    en: 'Your turn: build with the real config, weigh it three ways, time it three times, and check the Network tab. Keep: quote both sizes, fix delivery, cache the deterministic output.' },
];
export const slides = lamDeck({ chuong: 'Chapter 8 — Weigh the CSS: size, compression, where to stop', bai: '8.1' }, S);
