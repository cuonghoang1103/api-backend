// chay/2-sus-score-vi.mjs — Tính điểm thang đo System Usability Scale (Brooke, 1996)
const fm = (n, d = 1) => n.toFixed(d).replace('.', ',');

function calcSUS(answers) {
  if (answers.length !== 10) throw new Error('Cần đúng 10 câu SUS (từ 1 tới 5)');
  const raw = answers.reduce((sum, score, idx) => {
    const isOddItem = idx % 2 === 0;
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
  const note = diff >= 0 ? `vượt mốc 68 thêm ${fm(diff)} điểm` : `kém mốc 68 tới ${fm(Math.abs(diff))} điểm`;
  console.log(`${label} ${scores.map((s) => fm(s)).join(' | ')} | trung bình ${fm(avg)} (${note})`);
};

summarize('Trước khi sửa:', before);
summarize('Sau khi sửa:  ', after);
