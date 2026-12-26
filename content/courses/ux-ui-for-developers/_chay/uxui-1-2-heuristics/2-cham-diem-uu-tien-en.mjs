// chay/2-cham-diem-uu-tien-en.mjs — Aggregate Nielsen 0-4 severity scores from 3 evaluators
const findings = [
  { id: 'F1', h: 'H1', item: 'Submit button stays idle for 1.4s', scores: [3, 4, 3] },
  { id: 'F2', h: 'H3', item: 'Deleting saved note has no undo',   scores: [4, 3, 4] },
  { id: 'F3', h: 'H5', item: 'Filter reset wipes search text',    scores: [2, 2, 3] },
  { id: 'F4', h: 'H4', item: 'CTA mixes "Start" and "Open"',      scores: [2, 1, 2] },
  { id: 'F5', h: 'H8', item: 'Badge misaligned by 2px',           scores: [1, 1, 0] },
];

const priority = (m) => (m >= 3 ? 'fix now' : m >= 2 ? 'next sprint' : 'backlog');

const ranked = findings
  .map((f) => {
    const found = f.scores.filter((s) => s > 0).length;
    const mean = f.scores.reduce((a, b) => a + b, 0) / f.scores.length;
    return { ...f, found, mean, max: Math.max(...f.scores), action: priority(mean) };
  })
  .sort((a, b) => b.mean - a.mean || b.max - a.max);

console.log('ID  H   Found  Mean  Max  Action       Finding');
console.log('--  --  -----  ----  ---  -----------  ----------------------------------');
for (const r of ranked) {
  console.log(`${r.id}  ${r.h}  ${r.found}/3    ${r.mean.toFixed(2)}  ${r.max}    ${r.action.padEnd(11)}  ${r.item}`);
}
