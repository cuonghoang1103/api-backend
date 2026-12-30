/**
 * twc-10-3 — Tailwind CSS · Chương 10 · Bài 10.3 "Q2: DevTools nói cho bạn KẺ THẮNG" (bài web tw-10-3-q2). Soạn máy nhà 18/11/2026 (bu1).
 * Số đo THẬT: scratchpad/twc/demo/t10-3.txt — out.css dựng bằng config THẬT của kho (c10, content = trang thử) · cay.mjs (CDP) ·
 * devtools.mjs = DevTools THẬT (frontend đóng gói trong Chromium 149.0.7827.55, qua --remote-debugging-port) chọn phần tử, lọc, mở quy tắc gập, tab Computed.
 */
/*DU_LIEU*/
const DU_LIEU = {
 "t10-3:sinh": "$ npx tailwindcss -c k.config.ts -i g.css -o out.css 2>&1 | tail -1\nDone in 412ms.\n$ grep -nE '^\\.mt-[0-9]+ ' out.css | tr -d '{'\n733:.mt-1 \n737:.mt-10 \n741:.mt-12 \n745:.mt-16 \n749:.mt-2 \n753:.mt-20 \n757:.mt-24 \n761:.mt-3 \n765:.mt-32 \n769:.mt-4 \n773:.mt-8 ",
 "t10-3:cay": "$ node ~/vbg-dp/scratchpad/twc/cay.mjs c10/t-q2b.html 20206 m:margin-top:mt-32 h:margin-top:mt-4 c:color:text-amber-700\n#m margin-top   (lop ban viet: mt-32)\n  Q1 co quy tac .mt-32 trong CSS?  CO (1)\n  Q2 ke thang: .mt-8 -> 2rem\n  Q3 do dac hieu: 0,1,0 vs 0,1,0 -> HOA\n  Q4 thu tu nguon: .mt-8 dung SAU .mt-32 -> no thang\n  computed: margin-top = 32px\n#h margin-top   (lop ban viet: mt-4)\n  Q1 co quy tac .mt-4 trong CSS?  CO (1)\n  Q2 ke thang: .rich-content h2 -> 1.3em\n  Q3 do dac hieu: 0,1,1 vs 0,1,0 -> doi thu CAO HON\n  computed: margin-top = 31.2px\n#c color   (lop ban viet: text-amber-700)\n  Q1 co quy tac .text-amber-700 trong CSS?  CO (1)\n  Q2 khong quy tac nao khai -> gia tri KE THUA / mac dinh\n  computed: color = rgb(180, 83, 9)",
 "t10-3:dt": "$ W=1000 H=900 DSF=2 node ~/vbg-dp/scratchpad/twc/devtools.mjs c10/t-q2b.html 20207 41307 m keo:440 loc:margin-top chup:/home/Cuong03dx/vbg-dp/public/bai/twc-10-3/anh/dt-gap.png mo:.mt-4,.mt-32,.mt-3,.mt-24,.mt-20,.mt-2,.mt-16,.mt-12,.mt-10,.mt-1 chup:/home/Cuong03dx/vbg-dp/public/bai/twc-10-3/anh/dt-mo.png tab:Computed loc:margin-top mo-tinh:margin-top chup:/home/Cuong03dx/vbg-dp/public/bai/twc-10-3/anh/dt-tinh.png\nChromium Chrome/149.0.7827.55\nanh /home/Cuong03dx/vbg-dp/public/bai/twc-10-3/anh/dt-gap.png\nanh /home/Cuong03dx/vbg-dp/public/bai/twc-10-3/anh/dt-mo.png\nanh /home/Cuong03dx/vbg-dp/public/bai/twc-10-3/anh/dt-tinh.png\n$ W=1000 H=900 DSF=2 node ~/vbg-dp/scratchpad/twc/devtools.mjs c10/t-q2b.html 20208 41308 h keo:440 loc:margin-top chup:/home/Cuong03dx/vbg-dp/public/bai/twc-10-3/anh/dt-rich.png\nChromium Chrome/149.0.7827.55\nanh /home/Cuong03dx/vbg-dp/public/bai/twc-10-3/anh/dt-rich.png\n$ W=1000 H=900 DSF=2 node ~/vbg-dp/scratchpad/twc/devtools.mjs c10/t-q2b.html 20209 41309 c keo:440 loc:color cuon:Inherited\\ from chup:/home/Cuong03dx/vbg-dp/public/bai/twc-10-3/anh/dt-kethua.png tab:Computed loc:color mo-tinh:color chup:/home/Cuong03dx/vbg-dp/public/bai/twc-10-3/anh/dt-kethua2.png\nChromium Chrome/149.0.7827.55\nanh /home/Cuong03dx/vbg-dp/public/bai/twc-10-3/anh/dt-kethua.png\nanh /home/Cuong03dx/vbg-dp/public/bai/twc-10-3/anh/dt-kethua2.png",
 "t10-3:tuy": "$ grep -rhoE 'className=\"[^\"]*\"' src --include='*.tsx' | wc -l\n49632\n$ grep -rhoE 'className=\"[^\"]*\\[[^\"]*\"' src --include='*.tsx' | wc -l\n14988"
};
/*HET_DU_LIEU*/
import { lamDeck, tn, css, html, br, box, two, steps, kw, c, cmp } from './_twc-en.mjs';

export const deck = { key: 'twc-10-3', code: 'TWC 10.3', title: 'Q2: DevTools tells you the winner', sub: 'Chapter 10 · Lesson 10.3' };
const O = (k) => { const v = DU_LIEU[k.includes(':') ? k : `t10-3:${k}`]; if (v === undefined) throw new Error('thiếu ' + k); return v; };
const D = (...a) => `<div>${a.join('')}</div>`;
const doan = (k, dau) => { const ls = O(k).split('\n'); const i = ls.findIndex((l) => l.startsWith('$ ') && l.includes(dau)); if (i < 0) throw new Error('không thấy ' + dau + ' trong ' + k); const r = []; for (let j = i + 1; j < ls.length && !ls[j].startsWith('$ '); j++) r.push(ls[j]); return r; };
const LAB = 'terminal — home lab · Tailwind 3.4.19 · real config of the repo';
const DT = (ten, h, nhan, w = 540) => br('twc-10-3', ten, { url: `DevTools · ${nhan}`, vp: 648, h, w, markIn: true });

// ── số đo (chạy thật · máy nhà 18/11/2026)
const SINH = doan('sinh', 'grep -nE').map((l) => l.trim());           // "733:.mt-1" …
const THU_SINH = SINH.map((l) => l.split(':')[1].replace('.', ''));
const CAY = doan('cay', 'cay.mjs');
const TUY = O('tuy').split('\n').filter((l) => /^\s*\d+\s*$/.test(l)).map((l) => +l.trim());
const VIET = 'mt-1 mt-2 mt-3 mt-4 mt-8 mt-10 mt-12 mt-16 mt-20 mt-24 mt-32'.split(' ');
const BANG = [...THU_SINH].reverse();
if (SINH.length !== 11 || THU_SINH.at(-1) !== 'mt-8' || !CAY.some((l) => l.includes('ke thang: .mt-8')) || !CAY.some((l) => l.includes('.rich-content h2 -> 1.3em')) || TUY.length !== 2) throw new Error('số 10.3 đổi');
const fmt = (n) => n.toLocaleString('en-US');
const khoi = (id) => { const i = CAY.findIndex((l) => l.startsWith('#' + id + ' ')); const r = [CAY[i]]; for (let j = i + 1; j < CAY.length && CAY[j].startsWith('  '); j++) r.push(CAY[j]); return r; };

export const S = [
  { cover: true, nhan: 'Chapter 10 · Lesson 10.3', t: 'Q2: DevTools tells you<br>the WINNER', sub: 'The rule exists but loses — the browser already ran the cascade; learn to read its answer',
    en: 'Lesson ten point three: Q2, DevTools tells you the winner.' },
  { t: 'What you will take away from this lesson', to: true, giua: true, body: `<ul>
    <li>Q2 starts when Q1 says <b>yes</b>: the rule exists, so something is beating it</li>
    <li>Chapter 3's eleven <code>mt-*</code> classes — and why <code>mt-8</code> wins</li>
    <li>How the Styles pane really orders rules (measured in Chromium 149)</li>
    <li>Three kinds of winner: another utility · an ordinary CSS rule · inheritance</li>
    <li>The trap of reading Computed instead of Styles — and what Computed does show</li></ul>`,
    en: 'Five takeaways: when Q2 starts, the eleven class case, how the Styles pane orders rules, three kinds of winner, and the Computed trap.' },
  { t: 'Chapter 3\'s eleven-class case', body: two(D(html('<div class="mt-1 mt-2 mt-3 mt-4 mt-8 mt-10\n            mt-12 mt-16 mt-20 mt-24 mt-32">', { sm: true }),
      box('Q1 first', 'All eleven rules exist in the built CSS (real config, 11 hits). Q1 = yes ⇒ the question is now: <b>who wins</b> <code>margin-top</code>?', 'lam')),
    D(cmp(['common guess', 'would pick', 'real?'], [['the last one written', 'mt-32', '✗'], ['the biggest value', 'mt-32', '✗'], ['the first one written', 'mt-1', '✗'], ['DevTools (Chromium)', '<b>mt-8</b> · 2rem = 32px', '✓']], { hl: [3] }),
      box('No reasoning needed', 'DevTools already ran the cascade. You only have to read its answer — this lesson is about reading it correctly.', 'xanh')), 'r46'),
    en: 'Eleven margin classes. Q1 is yes, all rules exist. The three common guesses are all wrong: mt-8 wins, and DevTools says so.' },
  { t: 'The real Styles pane — winner on top', body: two(D(DT('dt-gap', 600, 'Styles · filter margin-top', 520)),
    D(box('Winner = the only open rule', '<code>.mt-8 { margin-top: 2rem }</code> at <code>out.css:773</code>, highlighted by the filter.', 'xanh'),
      box('Losers are COLLAPSED', 'Chromium 149 folds a fully beaten rule into a grey <code>▸ .mt-4 {}</code> — no strikethrough until you open it.', 'do2'),
      box('Filter first', 'Type the property into <b>Filter</b>: only rules that declare it stay.', 'lam')), ''),
    en: 'The real Styles pane in Chromium one forty-nine: the winner is the only open rule. Fully beaten rules are collapsed and greyed.' },
  { t: 'Open them — strikethrough, and a surprising order', body: two(D(DT('dt-mo', 600, 'Styles · losers opened', 520)),
    D(box('Struck through', 'Opened, each loser shows <s>margin-top</s> crossed out (Chrome, Firefox, Safari).', 'lam'),
      box('Order = REVERSED source order', `<code>${BANG.slice(0, 4).join(' · ')} …</code> = lines 773, 769, 765 … 733. Later in the CSS ⇒ higher in the pane.`, 'do2'),
      box('Common belief: source order', 'It is not the generated order (mt-1, mt-10 …). Measured: <b>cascade</b> order, newest first.', 'do2')), ''),
    en: 'Opened, each loser is struck through. The order is the reverse of the CSS: line seven seventy-three, then seven sixty-nine, down to seven thirty-three.' },
  { t: 'Written order · generated order · pane order', body: D(tn([`$ grep -nE '^\\.mt-[0-9]+ ' out.css`, SINH.slice(0, 6).join('   '), SINH.slice(6).join('   ')].join('\n'), { fs: 17, wrap: 110, title: LAB }),
    cmp(['', '1', '2', '3', '4', '5', '6', '7', '8', '9', '10', '11'], [
      ['written', ...VIET], ['generated', ...THU_SINH], ['Styles pane', ...BANG]], { hl: [1] }),
    box('Why mt-8', 'Tailwind 3 sorts these by the value as a STRING: "1" &lt; "10" &lt; "12" &lt; "16" &lt; "2" … &lt; "4" &lt; "8". So <code>.mt-8</code> is emitted last — and with equal specificity, last wins (Chapter 3.1).', 'lam')),
    en: 'Three orders. Written order means nothing. Generated order sorts by string, so mt-8 comes last and wins. The pane shows the cascade order: the winner first.' },
  { t: 'Three kinds of "winner" you may see', body: cmp(['the winner is…', 'how it looks in Styles', 'cause', 'fix'], [
      ['a DIFFERENT Tailwind utility', '<code>.mt-8</code> open; other <code>.mt-*</code> struck / folded', 'several utilities for one property in one string', 'merge with <code>cn()</code> (3.4) or delete the extra'],
      ['an ordinary CSS rule', '<code>.rich-content h2</code> above your <code>.mt-4</code>', 'hand-written rules (Chapter 7)', 'check specificity at Q3 — not a reflex <code>!</code>'],
      ['inherited from a PARENT', 'nothing of yours struck; value under <b>Inherited from</b>', '<code>color</code>, <code>font-family</code> … inherit', 'set it explicitly on the element']], { hl: [] }), to: true,
    en: 'Three kinds of winner: another Tailwind utility, an ordinary CSS rule, or a value inherited from a parent. Each has its own fix.' },
  { t: 'Kind 2, real — .rich-content h2 beats mt-4', body: two(D(DT('dt-rich', 600, 'Styles · h2#h', 520)),
    D(box('Winner sits above you', '<code>.rich-content h2 { margin-top: 1.3em }</code> is open; <code>.mt-4</code> is folded under it.', 'do2'),
      box('Measured value', '1.3em × the h2\'s own 24px font = <b>31.2px</b>, not 16px. An em margin follows the element\'s OWN font size.', 'lam'),
      box('Next step', 'Specificity 0,1,1 vs 0,1,0 — Q3, lesson 10.4.', 'xanh')), ''),
    en: 'Kind two, measured: rich content h2 sets margin top one point three em, which beats mt-4. The result is thirty-one point two pixels.' },
  { t: 'Kind 3, real — nothing struck, value inherited', body: two(D(DT('dt-kethua', 300, 'Styles · p#c · filter color', 470), DT('dt-kethua2', 300, 'Computed · color expanded', 470)),
    D(box('Nothing of yours is crossed out', 'The <code>&lt;p&gt;</code> has no colour rule. The pane shows <b>Inherited from div.text-amber-700</b>.', 'lam'),
      box('Computed traces it', 'Expanded, <code>color</code> lists <code>.text-amber-700</code> above <code>body</code>.', 'xanh'),
      box('Fix', 'Put the class on the element itself — inheritance only fills what nobody set.', 'xanh')), ''),
    en: 'Kind three: nothing is struck through. The colour comes from the parent, shown under inherited from. Fix it by setting the class on the element itself.' },
  { t: 'All three, answered by a script', body: two(D(tn(['$ node cay.mjs c10/t-q2b.html m h c', ...CAY].join('\n'), { fs: 16, wrap: 66, title: 'terminal — home lab · Chromium + DevTools Protocol (real)' })),
    D(box('Same API as the pane', '<code>CSS.getMatchedStylesForNode</code> is what DevTools calls to draw Styles. A script can read the same answer for 50 elements at once.', 'lam'),
      box('Three hypotheses, three answers', '#m: another utility (tie ⇒ Q4) · #h: ordinary rule, higher specificity (Q3) · #c: no rule declares it ⇒ inherited.', 'xanh')), 'r55'),
    en: 'A script asks Chromium the same question through the DevTools protocol, and gets all three kinds in one run.' },
  { t: 'Why ASK Q2 if DevTools answers it?', body: two(D(tn([`$ grep -rhoE 'className="[^"]*"' src --include='*.tsx' | wc -l`, String(TUY[0]), `$ grep -rhoE 'className="[^"]*\\[[^"]*"' src --include='*.tsx' | wc -l`, String(TUY[1])].join('\n'), { fs: 17, wrap: 70, title: 'frontend/ of cuongthai.com · 18/11/2026 (real)' }),
      box('How it was counted', 'Another method gave 6,562 strings with arbitrary values in August. This simpler grep counts static strings containing <code>[</code>: ' + fmt(TUY[1]) + ' of ' + fmt(TUY[0]) + '.', 'lam')),
    D(box('An evening per bug', 'Opening a browser for each suspicious string does not scale. Q2 lets you guess the KIND of winner in your head first.', 'do2'),
      box('Open DevTools to confirm, not to search', 'Arrive with a hypothesis — another utility, a CSS rule, or inheritance — and the pane confirms it in seconds.', 'xanh')), 'r55'),
    en: 'Why ask Q2 at all? Thousands of class strings: you cannot open a browser for each. Guess the kind of winner first, then open DevTools to confirm.' },
  { t: 'Trap — reading Computed instead of Styles', body: two(D(DT('dt-tinh', 410, 'Computed · margin-top expanded', 520)),
    D(box('Collapsed, it is just a number', '<code>margin-top 32px</code>. From mt-8? A CSS rule? A default? The closed row does not say.', 'do2'),
      box('Expanded, Chromium 149 does trace it', 'The ▸ lists <code>2rem .mt-8 out.css:773</code> first, then ten losers — no strikethrough, no specificity.', 'lam'),
      box('Use each for its job', 'Computed: WHAT applied. Styles: WHO won and who lost.', 'xanh')), ''),
    en: 'The trap: Computed shows the number. Expanded, it lists sources, but nothing is struck. Use Styles to see who won and why.' },
  { t: 'Trap · in real life · at work', body: two(D(box('Trap — editing the loser', 'You change <code>mt-4</code> to <code>mt-6</code> and nothing moves. The class you edit was never the winner — read the pane first.', 'do2'),
      box('In real life', 'A football match result: the scoreboard (Computed) shows 2–1. The match report (Styles) shows who scored, and which goal was disallowed.', 'lam')),
    D(box('At work', 'Bug report: paste the Styles pane — winner + folded losers — not "it doesn\'t work". Reviewers see the cause without reproducing.', 'xanh'),
      box('Shortcuts', '<code>Ctrl/Cmd + Shift + C</code> pick an element · <b>Filter</b> the property · <code>$0</code> in Console = selected node · Firefox marks inactive CSS with an ⓘ.', 'xanh')), 'r46'),
    en: 'Trap: editing a class that never won. In real life, a scoreboard versus a match report. At work, paste the Styles pane in bug reports.' },
  { t: 'A real incident — the light showed the command, not the valve', body: two(D(box('Three Mile Island, Unit 2 (28 Mar 1979)', 'A relief valve stuck OPEN and drained coolant. The control-room light said "closed" — it showed that the CLOSE signal was sent, not where the valve was.', 'do2'),
      box('Why it mattered', 'Operators trusted the indicator and misread the situation for hours; the core partially melted. The Kemeny report named the instrument design among the causes.', 'lam')),
    D(box('Defence', '<ul><li>know what each indicator really measures</li><li>check the actual state by a second, independent reading</li><li>design panels that show cause, not just command</li></ul>', 'xanh'),
      box('Same shape as Q2', 'A computed value is the light: the end result. The Styles pane is the walk to the valve — who actually won, and what was overruled.', 'lam')), 'r46'),
    en: 'A real incident: Three Mile Island, nineteen seventy-nine. The light showed the command, not the valve. Know what each indicator measures.' },
  { t: 'Key terms of this lesson', body: `<div style="display:flex;flex-wrap:wrap;gap:12px">${[
      kw('Q2', 'which rule wins the property?'), kw('Styles pane', 'matched rules, cascade order'), kw('strikethrough', 'declaration overridden'), kw('folded rule', 'every declaration lost (Chromium)'),
      kw('generated order', 'order in the built CSS'), kw('Inherited from', 'value from an ancestor'), kw('Computed pane', 'the final value (+ trace)'), kw('Filter', 'keep rules for one property'),
    ].join('')}</div>`, to: true,
    en: 'Key terms: Q2, Styles pane, strikethrough, folded rule, generated order, inherited from, Computed pane, Filter.' },
  { t: 'Your turn — and what to keep', body: two(steps([
      `Pick an element whose class "does nothing"; ${c('Ctrl/Cmd+Shift+C')} and click it`,
      'In Styles, type the property into Filter',
      'The open rule on top is the winner — another utility, a CSS rule, or "Inherited from"?',
      'Open one folded rule: struck through? Note its out.css line vs the winner\'s',
    ]), box('Keep these', '<ul><li>Q2 = who wins, asked only after Q1 = yes</li><li>winner on top, losers folded / struck</li><li>pane order = cascade order (later CSS higher)</li><li>Styles for WHO, Computed for WHAT</li></ul>', 'lam'), ''),
    en: 'Your turn: pick an element, filter the property, read the open rule on top, then open a folded loser and compare their lines.' },
];
export const slides = lamDeck({ chuong: 'Chapter 10 — A diagnosis cookbook', bai: '10.3' }, S);
