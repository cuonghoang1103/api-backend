// chay/1-nielsen-curve-en.mjs
const found = (n, L) => 1 - Math.pow(1 - L, n);
const pct = (x) => (x * 100).toFixed(1).padStart(5) + '%';

console.log('L = 0.31 (Nielsen 1993 benchmark average):');
for (const n of [1, 2, 3, 4, 5, 8, 10, 15]) {
  const cur = found(n, 0.31), gain = cur - found(n - 1, 0.31);
  console.log(`n = ${String(n).padStart(2)}  found: ${pct(cur)}  marginal (+1 user): +${(gain * 100).toFixed(1).padStart(4)}%`);
}
console.log('\nSubtle issue (L = 0.10):');
for (const n of [5, 10, 15]) {
  console.log(`n = ${String(n).padStart(2)}  found: ${pct(found(n, 0.10))}`);
}
