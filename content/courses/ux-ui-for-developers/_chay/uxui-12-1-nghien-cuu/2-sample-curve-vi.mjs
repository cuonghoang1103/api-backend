const found = (p, n) => (1 - Math.pow(1 - p, n)) * 100;
const vn = (x) => x.toFixed(1).replace('.', ',');
console.log('Người thử  Lỗi trung bình (p=0,31)  Tăng thêm      Lỗi hiếm (p=0,15)');
let prev = 0;
for (const n of [1, 3, 5, 8, 12]) {
  const c = found(0.31, n), r = found(0.15, n);
  const g = `+${vn(n === 1 ? c : c - prev)} điểm %`.padStart(14);
  prev = c;
  console.log(`${String(n).padStart(9)}  ${`${vn(c)}%`.padStart(23)}  ${g}  ${`${vn(r)}%`.padStart(17)}`);
}
