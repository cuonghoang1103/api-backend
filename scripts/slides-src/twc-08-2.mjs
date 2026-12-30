/**
 * twc-08-2 — Tailwind CSS · Chương 8 · Bài 8.2 "Vì sao gzip KẾT THÚC cuộc tranh cãi về kích thước thô" (bài web tw-8-2-gzip). Soạn máy nhà 18/11/2026 (bu1).
 * Số đo THẬT: scratchpad/twc/demo/t8-2.txt (zlib Node gzip -1/-6/-9, brotli 11; gzip CLI; xáo thứ tự; lightningcss minify; breach.cjs) + do-8.mjs (Chromium transferSize).
 */
/*DU_LIEU*/
const DU_LIEU = {
 "t8-2:doichung": "$ wc -c < tsx-cung-co.txt\n549891\n$ node nen.cjs out.css ../kho/src/app/globals.css tsx-cung-co.txt\ntep                          tho     gz-1     gz-6     gz-9    br-11  ti so\nout.css                  549.891   82.241   66.341   64.326   46.411  8,55:1\nglobals.css              261.466   78.556   67.743   67.369   54.710  3,88:1\ntsx-cung-co.txt          549.891  164.874  141.680  140.021  111.530  3,93:1",
 "t8-2:lap": "$ grep -oE '^\\.mt-[0-9]+ \\{' out.css | head -4; grep -A1 -E '^\\.mt-(1|2) \\{' out.css\n.mt-1 {\n.mt-10 {\n.mt-12 {\n.mt-14 {\n.mt-1 {\n  margin-top: 0.25rem;\n--\n.mt-2 {\n  margin-top: 0.5rem;\n$ grep -o 'margin-top: ' out.css | wc -l\n110",
 "t8-2:gzip": "$ gzip -c out.css | wc -c; gzip -9 -c out.css | wc -c; gzip -1 -c out.css | wc -c\n66400\n64065\n84940",
 "t8-2:xao": "$ node xao.cjs out.css\nsap xep (dau ra that): tho 549887  gzip-9 64326\nxao tron thu tu     : tho 544422  gzip-9 93315  (+45,1%)",
 "t8-2:min": "$ node nen.cjs out.css out.min.css\ntep                          tho     gz-1     gz-6     gz-9    br-11  ti so\nout.css                  549.891   82.241   66.341   64.326   46.411  8,55:1\nout.min.css              439.985   73.363   60.926   59.820   43.286  7,36:1",
 "t8-2:breach": "$ node breach.cjs\ndoan csrf=? chenh do dai: 00 10 20 30 40 50 60 7-9 80 90 a0 b0 c0 d0 e0 f0\n  vong 1: ngan nhat => 7\ndoan csrf=7? chenh do dai: 00 10 20 30 40 50 60 70 80 90 a0 b0 c0 d0 e0 f-1\n  vong 2: ngan nhat => f\n  vong 3: ngan nhat => 3\n  vong 4: ngan nhat => a\n  vong 5: ngan nhat => 9\n  vong 6: ngan nhat => c\nke tan cong suy ra: csrf=7f3a9c | bi mat that: csrf=7f3a9c",
 "t8-2:che": "$ MASK=1 node breach.cjs | tail -2\n  vong 6: ngan nhat => 6\nke tan cong suy ra: csrf=856496 | bi mat that: csrf=7f3a9c",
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
import { lamDeck, tn, css, box, two, steps, kw, c, cmp, meter, path } from './_twc-en.mjs';

export const deck = { key: 'twc-08-2', code: 'TWC 8.2', title: 'Why gzip ends the raw-size argument', sub: 'Chapter 8 · Lesson 8.2' };
const O = (k) => { const v = DU_LIEU[k.includes(':') ? k : `t8-2:${k}`]; if (v === undefined) throw new Error('thiếu ' + k); return v; };
const D = (...a) => `<div>${a.join('')}</div>`;
const doan = (k, dau) => { const ls = O(k).split('\n'); const i = ls.findIndex((l) => l.startsWith('$ ') && l.includes(dau)); if (i < 0) throw new Error('không thấy ' + dau + ' trong ' + k); const r = []; for (let j = i + 1; j < ls.length && !ls[j].startsWith('$ '); j++) r.push(ls[j]); return r; };
const LAB = 'terminal — home lab · Node 22.22.2 · zlib (real)';
const vn = (n) => Number(n).toLocaleString('en-US');
const so = (s) => +String(s).replace(/\./g, '');

// ── số đo (chạy thật · máy nhà 18/11/2026)
const BANG = doan('doichung', 'node nen.cjs');
const hang = (ten) => { const l = BANG.find((x) => x.startsWith(ten)); const p = l.trim().split(/\s+/); return { tho: so(p[1]), g1: so(p[2]), g6: so(p[3]), g9: so(p[4]), br: so(p[5]), ti: p[6].replace(',', '.') }; };
const TW = hang('out.css'), GL = hang('globals.css'), TSX = hang('tsx-cung-co');
const LAP = doan('lap', "grep -o 'margin-top"), MT = doan('lap', 'grep -oE');
const GZ = doan('gzip', 'gzip -c out.css').map(Number);
const XAO = doan('xao', 'xao.cjs'), pXao = XAO[1].match(/\(\+([\d,]+)%\)/)[1].replace(',', '.');
const MIN = doan('min', 'nen.cjs'), MI = (() => { const p = MIN.find((x) => x.startsWith('out.min.css')).trim().split(/\s+/); return { tho: so(p[1]), g9: so(p[4]), br: so(p[5]) }; })();
const BR = doan('breach', 'breach.cjs').map((d) => (/chenh do dai:|length delta:/.test(d) ? d.replace(/ ([0-9a-f])(-?\d)(?= |$)/g, ' $1:$2') : d)), CHE = doan('che', 'MASK=1');
const E = (k) => DU_LIEU[`enc:${k}`];
const eI = E('t-id'), eG = E('t-gzip'), eB = E('t-br');
const pc = (a, b) => ((1 - a / b) * 100).toFixed(0);
if (TW.tho !== 549891 || !(GL.g9 > TW.g9) || !(GL.tho < TW.tho / 2)) throw new Error('đối chứng đổi');
if (!BR.at(-1).includes('7f3a9c | bi mat that: csrf=7f3a9c') || CHE.at(-1).includes('suy ra: csrf=7f3a9c')) throw new Error('breach đổi');

export const S = [
  { cover: true, nhan: 'Chapter 8 · Lesson 8.2', t: 'Why gzip ENDS<br>the raw-size argument', sub: 'Every text file compresses somewhat. This lesson runs the controls — and the hand-written file loses',
    en: 'Lesson eight point two. Every text file compresses somewhat, so this lesson runs the controls.' },
  { t: 'What you will take away from this lesson', to: true, giua: true, body: `<ul>
    <li>Three files, one method: Tailwind <b>${TW.ti}</b> · hand-written CSS <b>${GL.ti}</b> · source code <b>${TSX.ti}</b></li>
    <li>Why: gzip's <b>back-references</b> love sorted, repetitive rules — shuffling the same rules costs <b>+${pXao}%</b></li>
    <li>The pair that settles it: <code>globals.css</code> is half the raw size and <b>heavier</b> on the wire</li>
    <li>Which gzip: level 1 / 6 / 9 / brotli — and the number to quote is the <b>response</b></li>
    <li>Compression has one real attack: <b>BREACH (2013)</b> — run here, and why CSS is safe</li></ul>`,
    en: 'Five takeaways: the controlled ratios; why utility CSS compresses so well; the pair that settles the argument; which gzip level; and the BREACH attack.' },
  { t: 'Three compressions, same method', body: two(D(tn(['$ node nen.cjs out.css globals.css tsx-cung-co.txt', ...BANG].join('\n'), { fs: 15, wrap: 82, title: LAB }),
      cmp(['file', 'raw', 'gzip -9', 'ratio'], [['Tailwind output', vn(TW.tho), vn(TW.g9), `<b>${TW.ti}</b>`], ['globals.css (hand-written)', vn(GL.tho), vn(GL.g9), GL.ti], ['.tsx source, SAME raw size', vn(TSX.tho), vn(TSX.g9), TSX.ti]], { hl: [0] })),
    D(box('The control', `<code>tsx-cung-co.txt</code> is the repo's components cut to exactly <b>${vn(TSX.tho)}</b> bytes — the same raw size as the Tailwind output.`, 'lam'),
      box('Not a property of text', `Tailwind output compresses <b>${(parseFloat(TW.ti.replace(',', '.')) / parseFloat(GL.ti.replace(',', '.'))).toFixed(1)}×</b> better than hand-written CSS and better than source of identical size. The ratio belongs to <b>this kind</b> of output.`, 'xanh')), 'r55'),
    en: `Three files, one method. Tailwind output: ${TW.ti}. Hand-written globals: ${GL.ti}. Source code of the same raw size: ${TSX.ti}. The ratio is a property of utility output.` },
  { t: 'Why utility CSS compresses so well', body: two(D(tn(["$ grep -A1 -E '^\\.mt-(1|2) \\{' out.css", ...MT.slice(4), "$ grep -o 'margin-top: ' out.css | wc -l", ...LAP].join('\n'), { fs: 18, wrap: 56, title: LAB }),
      box('Back-references', 'DEFLATE (gzip) replaces a repeated byte run with a pointer: "go back N bytes, copy L". <code>margin-top: 0.</code> appears again and again — after the first, each costs a few bits.', 'xanh')),
    D(cmp(['order of the same rules', 'gzip -9'], [['sorted (real output)', XAO[0].match(/gzip-9 (\d+)/)[1]], ['shuffled (fixed seed)', `<b>${XAO[1].match(/gzip-9 (\d+)/)[1]}</b> (+${pXao}%)`]], { hl: [1] }),
      box('Adjacency is half the trick', `Same rules, same bytes — only the ORDER changed, and gzip got <b>${pXao}% worse</b>. The generator sorts similar rules next to each other; that is what the 32 KB back-reference window needs.`, 'lam')), 'r46'),
    en: `Why: back-references. margin-top appears ${LAP[0]} times. Shuffle the same rules and gzip gets ${pXao} percent worse: sorted adjacency is half the trick.` },
  { t: 'The comparison that settles it', body: two(D(meter([['Tailwind raw', TW.tho, '#94a3b8'], ['globals.css raw', GL.tho, '#94a3b8'], ['Tailwind gzip -9', TW.g9, '#0891b2'], ['globals.css gzip -9', GL.g9, '#c0392b']], { w: 760, nhan: 250, don: 'B', fs: 18, rh: 58 })),
    D(box('Half the raw size — heavier on the wire', `<code>globals.css</code>: <b>${vn(GL.tho)}</b> raw ⇒ <b>${vn(GL.g9)}</b>. Tailwind: <b>${vn(TW.tho)}</b> raw ⇒ <b>${vn(TW.g9)}</b>. Ranking by <code>ls -l</code> gives the opposite of the truth.`, 'do2'),
      box('Be precise', 'These two files style different things — not equivalent implementations. It shows only that for these two real files, raw-size ranking <b>inverts</b> transfer-size ranking. Enough to retire <code>ls -l</code>.', 'lam')), 'r55'),
    en: `The pair that settles it. Globals is less than half the raw size of the Tailwind output, and transfers heavier: ${GL.g9} against ${TW.g9} bytes. Ranking by ls inverts the truth.` },
  { t: 'Which gzip? Levels, brotli, and what servers do', body: two(D(tn(['$ gzip -c out.css | wc -c      # level 6 (default)', `${GZ[0]}`, '$ gzip -9 -c out.css | wc -c', `${GZ[1]}`, '$ gzip -1 -c out.css | wc -c', `${GZ[2]}`].join('\n'), { fs: 18, wrap: 56, title: 'terminal — home lab · GNU gzip (real)' }),
      meter([['gzip -1', TW.g1, '#94a3b8'], ['gzip -6', TW.g6, '#64748b'], ['gzip -9', TW.g9, '#0891b2'], ['brotli 11', TW.br, '#1f8a3b']], { w: 700, nhan: 170, don: 'B', fs: 17, rh: 44 })),
    D(box('Two numbers for one file is not an error', `Lesson 8.1 quoted <b>${vn(GZ[0])}</b> (level 6); level 9 gives <b>${vn(GZ[1])}</b>. Node's zlib gives ${vn(TW.g9)} for level 9 — another implementation. Name the level.`, 'lam'),
      box('What servers use', 'nginx <code>gzip_comp_level</code> defaults to <b>1</b> (CPU). A CDN often pre-compresses at 9 or brotli 11. The real size depends on infrastructure.', 'xanh'),
      box('Brotli', `<b>${vn(TW.br)}</b> B — another <b>${pc(TW.br, TW.g9)}%</b> off gzip -9 on this file. Pre-compress once at build time; serve the stored file.`, 'xanh')), 'r46'),
    en: `Which gzip. Level one, six, nine and brotli give ${TW.g1}, ${TW.g6}, ${TW.g9} and ${TW.br} bytes. Name the level; nginx defaults to level one; brotli takes another ${pc(TW.br, TW.g9)} percent.` },
  { t: 'Measure the response, not the file', body: two(D(cmp(['Content-Encoding', 'transferSize', 'decodedBodySize'], [['none', vn(eI.tx), vn(eI.giai)], ['gzip', `<b>${vn(eG.tx)}</b>`, vn(eG.giai)], ['br', `<b>${vn(eB.tx)}</b>`, vn(eB.giai)]], { hl: [2] }),
      box('Read from Chromium', 'Resource Timing for <code>out.css</code> served by a local test server (pre-compressed). <code>transferSize</code> = bytes on the wire incl. ~300 B of headers; decoded is always the same file.', 'lam')),
    D(steps(['DevTools → Network → the CSS row', '<b>Transferred</b> column, not <b>Size</b>', 'Response headers: <code>content-encoding</code>', `Or: ${c("curl -sI -H 'Accept-Encoding: br' URL")}`]),
      box('The only number that reflects your config', 'It is the one to quote — it already includes the level, the algorithm, and whether compression is on at all.', 'xanh')), 'r55'),
    en: 'Measure the response, not the file. Chromium reports the transferred size: about five hundred fifty thousand bytes uncompressed, sixty-four thousand gzip, forty-six thousand brotli. Same decoded file.' },
  { t: 'What the minifier adds — after compression', body: two(D(tn(['$ node nen.cjs out.css out.min.css     # lightningcss --minify', ...MIN].join('\n'), { fs: 15, wrap: 82, title: LAB }),
      cmp(['', 'raw', 'gzip -9', 'brotli 11'], [['saved by minify', `−${pc(MI.tho, TW.tho)}%`, `<b>−${pc(MI.g9, TW.g9)}%</b>`, `<b>−${pc(MI.br, TW.br)}%</b>`]], {})),
    D(box('Smaller than it looks', `Minifying removes <b>${pc(MI.tho, TW.tho)}%</b> of raw bytes but only <b>${pc(MI.g9, TW.g9)}%</b> of gzip bytes: whitespace and repetition were already compressing to almost nothing.`, 'lam'),
      box('Still on by default', 'Every build tool minifies, and it helps. It is just not where the leverage is.', 'xanh')), 'r55'),
    en: `The minifier: minus ${pc(MI.tho, TW.tho)} percent raw, only minus ${pc(MI.g9, TW.g9)} percent after gzip. Keep it on, but it is not where the leverage is.` },
  { t: 'BREACH (2013) — the one real attack on compression', body: two(D(tn(['$ node breach.cjs      # local illustration, no network', ...BR].join('\n'), { fs: 15, wrap: 70, title: LAB }),
      tn(['$ MASK=1 node breach.cjs | tail -2   # token masked per response', ...CHE].join('\n'), { fs: 15, wrap: 70, title: LAB })),
    D(box('The mechanism', 'A page that is <b>compressed</b>, contains a <b>secret</b> (CSRF token) and <b>reflects</b> attacker input. A correct guess repeats the secret ⇒ a shorter response. Over HTTPS the attacker still sees the length.', 'do2'),
      box('Defence you can do', 'Do not compress pages that mix secrets with reflected input, or <b>mask the token per response</b> (second terminal), rate-limit, SameSite cookies.', 'xanh'),
      box('Why CSS is safe', 'A static stylesheet has no secret and reflects nothing. Compress it at maximum — the attack needs all three ingredients.', 'lam')), 'r55'),
    en: 'BREACH, Black Hat twenty thirteen. A compressed page with a secret and reflected input leaks the secret through response length. Run locally: six of six characters recovered. Mask the token per response and it fails. Static CSS is safe.' },
  { t: 'Trap — quoting raw size in a technical argument', body: two(steps([
      '"Our CSS is 550 KB" — true, alarming, and a file nobody downloads',
      'Reply with the <b>transferred</b> number, named: gzip or brotli, which level',
      'Comparing with hand-written CSS? Show that the ranking <b>inverts</b>',
      'Then move on: enable brotli → immutable cache → check the page\'s top three',
    ]), D(box('Both sides do it', 'The raw-size debate is conducted with <code>ls -l</code> on both sides. The answer is not a counter-claim; it is the measurement.', 'do2'),
      box('In real life', 'Vacuum-packing: a bag of identical T-shirts squeezes far smaller than a bag of mixed things. The CSS bag is all T-shirts.', 'lam')), ''),
    en: 'The trap: quoting raw size. Reply with the transferred number, named. Show the ranking inverts. Then move on. Identical T-shirts vacuum-pack smaller than mixed things.' },
  { t: 'Key terms of this lesson', body: `<div style="display:flex;flex-wrap:wrap;gap:12px">${[
      kw('DEFLATE', 'LZ77 back-references + Huffman codes'), kw('back-reference', '"go back N, copy L"'), kw('compression ratio', 'raw ÷ compressed'), kw('control file', 'same size, different kind'),
      kw('compression level', 'gzip 1–9 · brotli 0–11'), kw('pre-compression', 'compress once at build, serve stored'), kw('transferSize', 'bytes on the wire'), kw('BREACH', 'secret + reflection + compression ⇒ leak'),
    ].join('')}</div>`, to: true,
    en: 'Key terms: DEFLATE, back-reference, compression ratio, control file, compression level, pre-compression, transfer size, BREACH.' },
  { t: 'Your turn — and what to keep', body: two(steps([
      `Compress your built CSS and one hand-written stylesheet at the same level: ${c('gzip -9 -c f | wc -c')}`,
      'Shuffle your rules (or concatenate files in another order) and compress again',
      'Open Network: what is the content-encoding of your CSS? Which level?',
      'Find any page that reflects a query parameter AND carries a token: is it compressed?',
    ]), box('Keep these', `<ul><li>Utility CSS ${TW.ti} vs hand-written ${GL.ti}</li><li>Raw ranking can invert transfer ranking</li><li>Quote the response, name the level</li><li>Compress static CSS fully; mind BREACH on pages with secrets</li></ul>`, 'lam'), ''),
    en: 'Your turn: compress two stylesheets at the same level, shuffle and re-compress, check your encoding, and look for pages that mix a token with reflected input.' },
];
export const slides = lamDeck({ chuong: 'Chapter 8 — Weigh the CSS: size, compression, where to stop', bai: '8.2' }, S);
