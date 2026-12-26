const found = (p, n) => (1 - Math.pow(1 - p, n)) * 100;
console.log('Users  Average (p=0.31)  Gain vs prev  Rarer (p=0.15)');
let prev = 0;
for (const n of [1, 3, 5, 8, 12]) {
  const c = found(0.31, n), r = found(0.15, n);
  const g = `+${(n === 1 ? c : c - prev).toFixed(1)} pp`.padStart(12);
  prev = c;
  console.log(`${String(n).padStart(5)}  ${`${c.toFixed(1)}%`.padStart(16)}  ${g}  ${`${r.toFixed(1)}%`.padStart(14)}`);
}
