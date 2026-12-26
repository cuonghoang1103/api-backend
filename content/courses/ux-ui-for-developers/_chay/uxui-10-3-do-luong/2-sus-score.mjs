// chay/2-sus-score.mjs — System Usability Scale (Brooke, 1996) calculator
function calcSUS(answers) {
  if (answers.length !== 10) throw new Error('SUS requires exactly 10 answers (1-5)');
  const raw = answers.reduce((sum, score, idx) => {
    const isOddItem = idx % 2 === 0; // items 1, 3, 5, 7, 9 are positive
    return sum + (isOddItem ? score - 1 : 5 - score);
  }, 0);
  return raw * 2.5;
}

const before = [
  [3, 4, 3, 3, 3, 3, 3, 4, 2, 3],
  [3, 3, 2, 4, 3, 3, 3, 4, 3, 3],
  [2, 4, 2, 3, 3, 4, 3, 4, 2, 3],
  [3, 3, 3, 3, 3, 3, 3, 3, 3, 3],
  [3, 4, 2, 3, 3, 4, 3, 3, 2, 3],
];

const after = [
  [4, 2, 4, 1, 4, 2, 5, 2, 4, 2],
  [5, 2, 4, 2, 4, 2, 4, 1, 5, 2],
  [4, 2, 4, 2, 4, 2, 4, 2, 4, 2],
  [4, 1, 5, 2, 4, 2, 4, 2, 4, 1],
  [5, 2, 4, 1, 5, 2, 5, 2, 4, 2],
];

const summarize = (label, rows) => {
  const scores = rows.map(calcSUS);
  const avg = scores.reduce((a, b) => a + b, 0) / scores.length;
  const diff = avg - 68;
  const sign = diff >= 0 ? '+' : '';
  console.log(`${label}: [${scores.map((s) => s.toFixed(1)).join(', ')}] -> mean ${avg.toFixed(1)} (${sign}${diff.toFixed(1)} vs 68 benchmark)`);
};

summarize('Before fix', before);
summarize('After fix ', after);
