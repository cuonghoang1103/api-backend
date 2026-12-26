const pct = (x) => `${(x * 100).toFixed(1)}%`;
console.log('Steps |   95% |   90% |   85% | Left/1,000 (90%)');
console.log('------+-------+-------+-------+-----------------');
for (const n of [2, 3, 4, 5, 6, 8, 10]) {
  const v = [0.95, 0.9, 0.85].map((r) => pct(r ** n).padStart(5)).join(' | ');
  console.log(`${String(n).padStart(5)} | ${v} | ${String(Math.round(1000 * 0.9 ** n)).padStart(16)}`);
}
const a = 0.9 ** 8, b = 0.9 ** 4;
console.log(`Cutting 8 to 4 steps (at 90%): ${pct(a)} to ${pct(b)} (+${pct((b - a) / a)} relative).`);
