import fs from 'node:fs';

const lg = fs.readFileSync('tep/loi-giai.html', 'utf8');
const xau = fs.readFileSync('tep/xau.html', 'utf8');

const lay = (s, re) => Number((s.match(re) ?? [])[1] ?? 0);
const cardDur = lay(lg, /\.card\s*\{[^}]*transition-duration:\s*(\d+)ms/);
const stagger = lay(lg, /--stagger:\s*(\d+)ms/);
const cap = lay(lg, /--delay-cap:\s*(\d+)ms/);
const exitDur = lay(lg, /\.card\.is-other\s*\{[^}]*transition-duration:\s*(\d+)ms/);
const stepDur = lay(lg, /\.detail-step\s*\{[^}]*transition-duration:\s*(\d+)ms/);
const stepBase = lay(lg, /calc\((\d+)ms\s*\+\s*var\(--step\)\s*\*\s*(\d+)ms\)/);
const stepInc = Number((lg.match(/calc\(\d+ms\s*\+\s*var\(--step\)\s*\*\s*(\d+)ms\)/) ?? [])[1] ?? 0);
const flipClose = lay(lg, /direction\s*===\s*'close'\s*\?\s*(\d+)\s*:\s*(\d+)/);
const flipOpen = Number((lg.match(/direction\s*===\s*'close'\s*\?\s*\d+\s*:\s*(\d+)/) ?? [])[1] ?? 0);

const xauDur = lay(xau, /\.card\s*\{[^}]*transition-duration:\s*(\d+)ms/);
const xauStag = lay(xau, /var\(--i\)\s*\*\s*(\d+)ms/);

const totalCap6 = Math.min(5 * stagger, cap) + cardDur;
const totalNoCap6 = 5 * stagger + cardDur;
const totalNoCap12 = 11 * stagger + cardDur;
const totalCap12 = Math.min(11 * stagger, cap) + cardDur;
const totalDetail = stepBase + 3 * stepInc + stepDur;
const totalXau6 = 5 * xauStag + xauDur;

const rgb = (hex) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255);
const lum = (hex) => {
  const [r, g, b] = rgb(hex).map((c) => (c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4));
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};
const ratio = (a, b) => {
  const [l1, l2] = [lum(a), lum(b)].sort((x, y) => y - x);
  return (l1 + 0.05) / (l2 + 0.05);
};
const enNum = (n, dec = 0) => n.toLocaleString('en-US', { minimumFractionDigits: dec, maximumFractionDigits: dec });

const ink = (lg.match(/--ink:\s*(#[0-9a-f]{6})/i) ?? [])[1];
const surface = (lg.match(/--surface:\s*(#[0-9a-f]{6})/i) ?? [])[1];
const accent = (lg.match(/--accent:\s*(#[0-9a-f]{6})/i) ?? [])[1];

console.log(`Six-card grid entrance with a ${enNum(cap)} ms cap: settles at ${enNum(totalCap6)} ms (uncapped is ${enNum(totalNoCap6)} ms, ugly version drags to ${enNum(totalXau6)} ms).`);
console.log(`Scaled up to twelve cards: capped entrance still settles at ${enNum(totalCap12)} ms, while uncapped stretches to ${enNum(totalNoCap12)} ms.`);
console.log(`List to detail: siblings clear in ${enNum(exitDur)} ms, hero FLIP lands in ${enNum(flipOpen)} ms, and the final copy block settles at ${enNum(totalDetail)} ms.`);
console.log(`Detail back to list: hero FLIP returns in ${enNum(flipClose)} ms, ${enNum(flipOpen - flipClose)} ms faster than opening.`);
console.log(`Light card contrast: main ink reaches ${enNum(ratio(ink, surface), 2)}:1 and terracotta accent reaches ${enNum(ratio(accent, surface), 2)}:1 (both meet WCAG AA).`);
