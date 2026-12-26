const pt = (x) => `${(x * 100).toFixed(1).replace('.', ',')}%`;
console.log('Bước |   95% |   90% |   85% | Còn/1.000 (90%)');
console.log('-----+-------+-------+-------+----------------');
for (const n of [2, 3, 4, 5, 6, 8, 10]) {
  const v = [0.95, 0.9, 0.85].map((r) => pt(r ** n).padStart(5)).join(' | ');
  console.log(`${String(n).padStart(4)} | ${v} | ${String(Math.round(1000 * 0.9 ** n)).padStart(15)}`);
}
const a = 0.9 ** 8, b = 0.9 ** 4;
console.log(`Rút từ 8 xuống 4 bước (mức 90%): ${pt(a)} lên ${pt(b)} (+${pt((b - a) / a)} tương đối).`);
