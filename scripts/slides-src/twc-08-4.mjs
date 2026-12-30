/**
 * twc-08-4 — Tailwind CSS · Chương 8 · Bài 8.4 "Dựng NHANH là một TRIỆU CHỨNG, không phải một chiến thắng" (bài web tw-8-4-glob-hong). Soạn máy nhà 18/11/2026 (bu1).
 * Số đo THẬT: scratchpad/twc/demo/t8-4.txt (glob gõ sai · kiem-css.sh · glob thu hẹp bỏ thư mục dữ liệu) + t8-1 (glob đúng) + do-8.mjs (ảnh trang thử đúng / gõ sai).
 */
/*DU_LIEU*/
const DU_LIEU = {
 "t8-4:typo": "$ grep -o \"SRC-TYPO[^'\\\"]*\" typo.config.ts | head -1; npx tailwindcss -c typo.config.ts -i in.css -o out-typo.css 2>&1 | tail -1; echo \"exit $?\"\nSRC-TYPO/\nDone in 306ms.\nexit 0\n$ wc -c < out-typo.css; grep -c '^\\.' out-typo.css\n10379\n0\n$ wc -c < o-base.css; cmp out-typo.css o-base.css && echo \"GIONG HET o-base.css\"\n10379\nGIONG HET o-base.css",
 "t8-4:file:typo.config.ts": "import base from './k.config';\nexport default { ...base, content: (base.content as string[]).map((g) => g.replace('/kho/src/', '/kho/SRC-TYPO/')) };\n",
 "t8-4:gac": "$ bash kiem-css.sh out-typo.css; echo \"exit $?\"\n::error::Chi 0 quy tac trong out-typo.css — glob content co the khong khop tep nao\nexit 1\n$ bash kiem-css.sh out.css; echo \"exit $?\"\nok: 5355 quy tac\nexit 0",
 "t8-4:file:kiem-css.sh": "#!/bin/bash\n# kiem-css.sh <out.css> — CHAN ban dung neu stylesheet khong co tien ich (glob khong khop tep nao)\nCSS_OUT=$1\nRULES=$(grep -c '^\\.' \"$CSS_OUT\")\nif [ \"$RULES\" -lt 100 ]; then\n  echo \"::error::Chi $RULES quy tac trong $CSS_OUT — glob content co the khong khop tep nao\"\n  exit 1\nfi\necho \"ok: $RULES quy tac\"\n",
 "t8-4:hep": "$ find ../kho/src/app/language -path '*/bai/*' -type f | wc -l; find ../kho/src/app/language -path '*/bai/*' -type f -printf '%s\\n' | awk '{s+=$1} END {printf \"%.1f MB\\n\", s/1e6}'\n149\n48.7 MB\n$ for i in 1 2; do npx tailwindcss -c hep.config.ts -i in.css -o out-hep.css 2>&1 | tail -1; done\nDone in 20477ms.\nDone in 20023ms.\n$ grep -c '^\\.' out-hep.css; wc -c < out-hep.css\n5355\n549891\n$ diff <(grep -oE '^\\.[^ ]+' out.css | sort) <(grep -oE '^\\.[^ ]+' out-hep.css | sort) | grep -c '^<'\n0\n$ diff <(grep -oE '^\\.[^ ]+' out.css | sort) <(grep -oE '^\\.[^ ]+' out-hep.css | sort) | grep '^<' | head -8",
 "t8-4:file:hep.config.ts": "import path from 'node:path';\nimport base from './k.config';\n// thu hep: bo thu muc DU LIEU bai hoc (tep .ts chua van ban, khong chua lop giao dien)\nexport default { ...base, content: [...(base.content as string[]), '!' + path.resolve('../kho') + '/src/app/language/**/bai/**'] };\n",
 "t8-1:dung": "$ cat k.config.ts\n// cau hinh THAT cua kho (frontend cuongthai.com), glob content tro ve dung ma nguon cua kho\nimport path from 'node:path';\nimport base from '../kho/tailwind.config';\nconst KHO = path.resolve('../kho') + '/';\nexport default { ...base, content: (base.content as string[]).map((g) => g.replace('./', KHO)) };\n$ for i in 1 2 3; do npx tailwindcss -c k.config.ts -i in.css -o out.css 2>&1 | tail -1; cp out.css out-lan$i.css; done\nDone in 46627ms.\nDone in 46873ms.\nDone in 47213ms.",
 "t8-1:file:in.css": "@tailwind base;\n@tailwind components;\n@tailwind utilities;\n",
 "t8-1:can": "$ ls -l out.css | awk '{print $5, $9}'\n549891 out.css\n$ gzip -c out.css | wc -c\n66400\n$ grep -c '^\\.' out.css\n5355",
 "t8-1:quet": "$ find src/pages src/components src/app src/lib -type f -regex '.*\\.\\(js\\|ts\\|jsx\\|tsx\\|mdx\\)' | wc -l\n2854\nfind: ‘src/pages’: No such file or directory\n$ find src/pages src/components src/app src/lib -type f -regex '.*\\.\\(js\\|ts\\|jsx\\|tsx\\|mdx\\)' -printf '%s\\n' | awk '{s+=$1} END {printf \"%.1f MB\\n\", s/1e6}'\n87.7 MB\nfind: ‘src/pages’: No such file or directory",
 "t8-1:tatdinh": "$ sha256sum out-lan1.css out-lan2.css out-lan3.css | cut -c1-16,65-\n9711cb6f684bd138  out-lan1.css\n9711cb6f684bd138  out-lan2.css\n9711cb6f684bd138  out-lan3.css",
 "t8-1:sosanh": "$ stat -c '%s %n' public/excalidraw-assets/fonts/Liberation/LiberationSans-Regular.woff2 public/playground/ui/map/map-day.png\n70668 public/excalidraw-assets/fonts/Liberation/LiberationSans-Regular.woff2\n1661165 public/playground/ui/map/map-day.png\n$ grep -c \"^import '@fontsource\" src/app/layout.tsx\n14",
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
import { lamDeck, tn, br, box, two, steps, kw, c, cmp, meter } from './_twc-en.mjs';

export const deck = { key: 'twc-08-4', code: 'TWC 8.4', title: 'A fast build is a symptom, not a win', sub: 'Chapter 8 · Lesson 8.4' };
const O = (k) => { const v = DU_LIEU[k.includes(':') ? k : `t8-4:${k}`]; if (v === undefined) throw new Error('thiếu ' + k); return v; };
const D = (...a) => `<div>${a.join('')}</div>`;
const doan = (k, dau) => { const ls = O(k).split('\n'); const i = ls.findIndex((l) => l.startsWith('$ ') && l.includes(dau)); if (i < 0) throw new Error('không thấy ' + dau + ' trong ' + k); const r = []; for (let j = i + 1; j < ls.length && !ls[j].startsWith('$ '); j++) r.push(ls[j]); return r; };
const LAB = 'terminal — home lab · Tailwind 3.4.19 · real config of the repo (real)';
const vn = (n) => Number(n).toLocaleString('en-US');

// ── số đo (chạy thật · máy nhà 18/11/2026)
const TY = doan('typo', 'typo.config.ts'), TMS = +TY.find((l) => /Done in/.test(l)).match(/(\d+)ms/)[1], TEXIT = TY.at(-1);
const [TRAW, TRULES] = doan('typo', 'wc -c < out-typo.css').map(Number);
const CMP = doan('typo', 'cmp out-typo.css');
const LAN = doan('t8-1:dung', 'for i in 1 2 3').map((l) => +l.match(/(\d+)ms/)[1]), OK = Math.round(LAN.reduce((a, b) => a + b) / 3);
const G1 = doan('gac', 'kiem-css.sh out-typo.css'), G2 = doan('gac', 'kiem-css.sh out.css');
const SCRIPT = O('t8-4:file:kiem-css.sh');
const DATA = doan('hep', "find ../kho/src/app/language"), HEP = doan('hep', 'hep.config.ts -i').map((l) => +l.match(/(\d+)ms/)[1]);
const [HRULES, HRAW] = doan('hep', "grep -c '^\\.' out-hep.css").map(Number), MAT = doan('hep', "grep -c '^<'")[0];
const HEPCFG = O('t8-4:file:hep.config.ts');
const A = (k) => DU_LIEU[`anh:${k}`];
const lan = Math.round(OK / TMS);
if (TRULES !== 0 || TRAW !== 10379 || HRULES !== 5355 || MAT !== '0' || !G1.at(-1).includes('exit 1') || !G2.at(-1).includes('exit 0')) throw new Error('số 8.4 đổi');

export const S = [
  { cover: true, nhan: 'Chapter 8 · Lesson 8.4', t: 'A FAST build is a symptom —<br>not a win', sub: 'Point content at a mistyped path: the build finishes in a fraction of a second and the site ships with no styles',
    en: 'Lesson eight point four. A mistyped content path makes the build dramatically faster, and the site ships with no styles.' },
  { t: 'What you will take away from this lesson', to: true, giua: true, body: `<ul>
    <li>The measurement: one typo ⇒ <b>${vn(TMS)} ms</b> instead of ~${vn(OK)} ms — <b>${lan}×</b> faster, <b>0</b> rules</li>
    <li>Why it is worse than an error: exit <b>0</b>, output byte-identical to Preflight alone</li>
    <li>The fingerprint (four signs) and a <b>three-line CI guard</b> — run for real</li>
    <li>Alert on a size <b>floor</b>, not a ceiling</li>
    <li>The opposite mistake, measured this time: a glob that is too <b>broad</b> costs ${(OK / 1000).toFixed(0)} s vs ${(HEP[1] / 1000).toFixed(0)} s</li></ul>`,
    en: 'Five takeaways: the typo measurement; why a silent success is worse than an error; the fingerprint and a CI guard; a size floor; and the opposite mistake, measured.' },
  { t: 'The measurement — one typo in content', body: two(D(tn(['$ npx tailwindcss -c typo.config.ts -i in.css -o out-typo.css', ...TY.slice(1), '$ wc -c < out-typo.css; grep -c \'^\\.\' out-typo.css', String(TRAW), String(TRULES)].join('\n'), { fs: 17, wrap: 62, title: LAB }),
      cmp(['', 'build time', 'raw bytes', 'rules'], [['glob CORRECT', `~${vn(OK)} ms`, '549,891', '5,355'], ['glob MISTYPED', `<b>${vn(TMS)} ms</b>`, `<b>${vn(TRAW)}</b>`, '<b>0</b>'], ['', `${lan}× faster`, '53× smaller', 'NOTHING']], { hl: [1] })),
    D(box('src → SRC-TYPO', 'Same config, one path segment changed. August 2026: 147 ms vs 5,300 ms (36×) on a smaller repo; today the gap is wider because the real scan is longer.', 'lam'),
      box(`${lan}× faster because it did nothing`, `The ${vn(TRAW)} bytes are Preflight and nothing else — exactly the <code>@tailwind base</code> figure of lesson 8.3.`, 'do2')), 'r55'),
    en: `One typo in the content path: ${TMS} milliseconds instead of about forty-seven seconds, ${lan} times faster. ${TRAW} bytes, zero rules. Faster because it did nothing.` },
  { t: 'Why this is worse than an error', body: two(D(tn(['$ wc -c < o-base.css; cmp out-typo.css o-base.css && echo "IDENTICAL to o-base.css"', ...CMP].join('\n'), { fs: 17, wrap: 62, title: LAB }),
      box(`The build exits ${TEXIT.replace('exit ', '')}`, 'Tailwind 3.4 prints one <code>warn</code> line, v4 prints nothing; neither fails anything. CI passes, the deploy succeeds — and the first person to notice is a user looking at an unstyled page.', 'do2')),
    D(br('twc-08-4', 'trang-typo', { url: 't-typo.html · glob mistyped', h: 200, w: 480, vp: 640 }),
      br('twc-08-4', 'trang-dung', { url: 't-dung.html · glob correct', h: 270, w: 480, vp: 640 })), 'r46'),
    en: 'Worse than an error: the build exits zero, and the output is byte-identical to Preflight alone. The page still renders text, unstyled, so it looks like a loading problem.' },
  { t: 'The fingerprint — four signs', body: two(D(
      box(`output ≈ ${vn(TRAW)} bytes raw`, 'Preflight alone. Stable, because Preflight does not depend on your source.', 'do2'),
      box(`${c("grep -c '^\\.'")} returns 0`, 'Preflight styles elements, not classes. A healthy build has thousands here — this repo 5,355.', 'do2')),
    D(box('the build got dramatically faster', 'The counter-intuitive one. Scanning is most of the work, so not scanning is most of the speed-up.', 'lam'),
      box('the page renders but looks unstyled', 'Not blank — text in default fonts. That is why it gets misread as "CSS failed to load" instead of a build problem.', 'lam')), 'r46'),
    en: 'The fingerprint: about ten kilobytes; zero class rules; a build that got much faster; and a page that renders but looks unstyled.' },
  { t: 'The check worth having in CI — run for real', body: two(D(tn(SCRIPT.trimEnd(), { fs: 15, wrap: 52, title: 'kiem-css.sh — the guard (real file)' })),
    D(tn(['$ bash kiem-css.sh out-typo.css; echo "exit $?"', ...G1, '$ bash kiem-css.sh out.css; echo "exit $?"', ...G2].join('\n'), { fs: 15, wrap: 46, title: LAB }),
      box('Assert against the artefact', 'Three lines turn a silent visual catastrophe into a red build. Threshold 100 is deliberately loose: any real project has thousands. <code>::error::</code> surfaces it at the top of a GitHub Actions run.', 'xanh')), 'r55'),
    en: 'The CI guard, run for real: on the mistyped output it prints an error and exits one; on the real output it passes with five thousand three hundred fifty-five rules.' },
  { t: 'Pair it with a size FLOOR, not a ceiling', body: two(cmp(['alert', 'fires when', 'catches'], [['ceiling: "CSS > 500 KB"', 'slow growth', 'a drift nobody acts on'], ['floor: "CSS < 50 KB" or rules < 100', 'a sudden <b>drop</b>', '<b>the disaster</b> — globs stopped matching']], { hl: [1] }),
    D(box('The failure that ships is shrinking', 'A directory rename, a moved monorepo package, a typo: the output falls to Preflight. The instinct to alert on growth watches the wrong direction.', 'do2'),
      box('Same shape as lesson 6.2', 'That lesson guarded dead opacity classes by reading the built CSS. Here too: the exit code already told you everything is fine.', 'lam')), 'r46'),
    en: 'Alert on a size floor, not a ceiling. A ceiling catches slow growth nobody acts on. A floor catches the sudden drop when globs stop matching.' },
  { t: 'The opposite mistake — a glob that is too BROAD', body: two(D(tn(["$ find ../kho/src/app/language -path '*/bai/*' -type f | wc -l; … | awk …", ...DATA, '$ for i in 1 2; do npx tailwindcss -c hep.config.ts …; done', ...doan('hep', 'hep.config.ts -i'), "$ grep -c '^\\.' out-hep.css; wc -c < out-hep.css", String(HRULES), String(HRAW), '$ diff <(rules of out.css) <(rules of out-hep.css) | grep -c "^<"', MAT].join('\n'), { fs: 15, wrap: 56, title: LAB })),
    D(tn(HEPCFG.trimEnd(), { fs: 13, wrap: 54, title: 'hep.config.ts (real file)' }),
      cmp(['content globs', 'build', 'rules'], [['repo config (scans lesson DATA)', `~${vn(OK)} ms`, '5,355'], ['minus 149 data files (48.7 MB)', `<b>~${vn(Math.round((HEP[0] + HEP[1]) / 2))} ms</b>`, `<b>${vn(HRULES)}</b> — 0 lost`]], { hl: [1] }),
      box('Why nothing was lost', 'The excluded files are lesson DATA (.ts text: vocabulary, kanji). They hold no UI class names — the diff of rule lists is empty.', 'lam')),
    'r55'),
    en: `The opposite mistake, measured. One hundred forty-nine lesson data files, forty-eight point seven megabytes, sit under the scanned app folder. Exclude them: about twenty seconds instead of forty-seven, and not one rule lost.` },
  { t: 'What the build time is spent on', body: two(D(meter([['no scan (typo)', TMS, '#94a3b8'], ['narrowed globs', Math.round((HEP[0] + HEP[1]) / 2), '#0891b2'], ['repo globs', OK, '#c0392b']], { w: 640, nhan: 200, don: 'ms', fs: 17, rh: 56 }),
      box('Scanning dominates', `${vn(TMS)} ms without it, ~${vn(OK)} ms with it. Generating 5,355 rules is the small remainder.`, 'lam')),
    D(box('So glob BREADTH is the lever', 'Adding a thousand class names to source barely moves the build; adding a thousand files — or 48 MB of data — does. If the build is slow, narrow the globs; never "use fewer utilities".', 'xanh'),
      box('What is still not measured', 'Globbing <code>node_modules</code> is the classic case. This snapshot has no <code>node_modules</code>, so that case stays unmeasured — the data-folder case above is the honest substitute.', 'do2')), 'r46'),
    en: 'Scanning dominates the build. Glob breadth is the lever: narrow the globs, never use fewer utilities. The node modules case stays unmeasured here, and that is stated.' },
  { t: 'Trap — celebrating a build-time improvement', body: two(steps([
      'A config change makes the build much faster',
      `Before celebrating: ${c("grep -c '^\\.' out.css")}`,
      'Rule count unchanged ⇒ real win (like the narrowed globs)',
      'Rule count fell ⇒ <b>the speed-up was the bug</b>',
    ]), D(box('Build duration is the metric teams watch', 'It is the one metric a broken content glob improves. A dashboard turning green is not evidence.', 'do2'),
      box('In real life', 'A smoke detector with a dead battery is the quietest one in the house. Silence is not health — press the test button.', 'lam')), ''),
    en: 'The trap: celebrating a faster build. Check the rule count. Unchanged means a real win; fallen means the speed-up was the bug. A dead smoke detector is the quietest one in the house.' },
  { t: 'A real incident — the artefact was never checked', body: two(D(box('CrowdStrike — 19 July 2024', 'A content update (Channel File 291) passed the Content Validator, but the template defined 21 input fields while the sensor code supplied 20. On Windows it triggered an out-of-bounds read: about 8.5 million machines crashed at boot.', 'do2'),
      box('The shape is the same', 'Every automated check said green; nothing exercised the <b>artefact</b> the way production would. The first real test was customers\' machines.', 'lam')),
    D(box('Defence you can do', '<ul><li>Assert on the built output, not only on the exit code</li><li>Stage rollouts: a small ring first, then everyone</li><li>A floor check that fails loudly when the artefact is suspiciously small or empty</li></ul>', 'xanh'),
      box('At work', 'Add the three-line guard to the CSS build step today; log raw / gzip / rules per build (lesson 8.5).', 'xanh')), 'r46'),
    en: 'A real incident: CrowdStrike, July twenty twenty-four. A content update passed validation but mismatched the sensor; about eight and a half million machines crashed. Assert on the artefact, stage rollouts.' },
  { t: 'Key terms of this lesson', body: `<div style="display:flex;flex-wrap:wrap;gap:12px">${[
      kw('content glob', 'which files the scanner reads'), kw('silent failure', 'exit 0, wrong artefact'), kw('fingerprint', '≈10 KB · 0 rules · fast'), kw('artefact assertion', 'check the output, not the exit code'),
      kw('size floor', 'alert when output shrinks'), kw('size ceiling', 'alert on growth — rarely useful'), kw('glob breadth', 'the lever for build time'), kw('negated glob', "'!path/**' excludes files"),
    ].join('')}</div>`, to: true,
    en: 'Key terms: content glob, silent failure, fingerprint, artefact assertion, size floor, size ceiling, glob breadth, negated glob.' },
  { t: 'Your turn — and what to keep', body: two(steps([
      'Break your content glob on purpose; time the build and count rules',
      `Add the guard: ${c("[ $(grep -c '^\\.' out.css) -lt 100 ] && exit 1")}`,
      'List the largest folders your globs scan: any data, fixtures, generated files?',
      'Exclude one with a negated glob; confirm the rule count is unchanged',
    ]), box('Keep these', `<ul><li>Faster build + fewer rules = broken globs</li><li>≈${vn(TRAW)} B and 0 rules is the fingerprint</li><li>Gate on a floor; assert on the artefact</li><li>Glob breadth is the only build-time lever</li></ul>`, 'lam'), ''),
    en: 'Your turn: break the glob on purpose, add the guard, find heavy scanned folders, exclude one and confirm the rule count. Keep: fast plus fewer rules means broken.' },
];
export const slides = lamDeck({ chuong: 'Chapter 8 — Weigh the CSS: size, compression, where to stop', bai: '8.4' }, S);
