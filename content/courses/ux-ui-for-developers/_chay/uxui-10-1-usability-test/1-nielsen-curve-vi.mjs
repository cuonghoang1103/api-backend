// chay/1-nielsen-curve-vi.mjs
const found = (n, L) => 1 - Math.pow(1 - L, n);
const soVi = (x) => x.toFixed(1).replace('.', ',');
const pct = (x) => soVi(x * 100).padStart(5) + '%';

console.log('L = 0,31 (mức trung bình Nielsen 1993):');
for (const n of [1, 2, 3, 4, 5, 8, 10, 15]) {
  const cur = found(n, 0.31), gain = cur - found(n - 1, 0.31);
  console.log(`n = ${String(n).padStart(2)}  tìm thấy: ${pct(cur)}  tăng thêm (+1 người): +${soVi(gain * 100).padStart(4)}%`);
}
console.log('\nLỗi hiếm gặp (L = 0,10):');
for (const n of [5, 10, 15]) {
  console.log(`n = ${String(n).padStart(2)}  tìm thấy: ${pct(found(n, 0.10))}`);
}
