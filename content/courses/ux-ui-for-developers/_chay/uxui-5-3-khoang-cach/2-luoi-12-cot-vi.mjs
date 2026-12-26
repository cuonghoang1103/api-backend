// Bề rộng lưới 12 cột theo màn hình và phép chia đều so với lưới 10 cột
const vps = [
  { name: 'Máy tính     ', w: 1248, m: 24, c: 12, g: 24 },
  { name: 'Máy tính bảng', w: 768,  m: 24, c: 8,  g: 16 },
  { name: 'Điện thoại   ', w: 390,  m: 16, c: 4,  g: 16 },
];
const spanPx = (colW, g, n) => colW * n + g * (n - 1);
const fmt = (n) => (Number.isInteger(n) ? `${n}px` : `${n.toFixed(1).replace('.', ',')}px`);

console.log('Màn hình         Trong    Cột   Rãnh    1 cột   Nửa lưới');
for (const v of vps) {
  const inner = v.w - 2 * v.m;
  const colW = (inner - (v.c - 1) * v.g) / v.c;
  console.log(`${v.name}   ${String(inner).padStart(4)}px  ${String(v.c).padStart(4)}  ${String(v.g).padStart(4)}px  ${fmt(colW).padStart(7)}   ${fmt(spanPx(colW, v.g, v.c / 2)).padStart(8)}`);
}
const dCol = (1200 - 11 * 24) / 12;
console.log(`Mốc máy tính: 4 thẻ (3 cột) = ${spanPx(dCol, 24, 3)}px | 3 thẻ (4 cột) = ${spanPx(dCol, 24, 4)}px | 8 + 4 cột = ${spanPx(dCol, 24, 8)}px + ${spanPx(dCol, 24, 4)}px`);
for (const n of [2, 3, 4, 6]) {
  const r12 = `${12 / n} cột/thẻ`;
  const r10 = 10 % n === 0 ? `${10 / n} cột/thẻ` : `lẻ (dư ${10 % n} cột)`;
  console.log(`${n} thẻ: lưới 12 cột = ${r12.padEnd(10)} | lưới 10 cột = ${r10}`);
}
