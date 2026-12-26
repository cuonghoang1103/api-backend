// Định luật Hick-Hyman: bit = log2(n + 1), mô hình minh hoạ T = 200 + 155 * bit (ms)
const a = 200;
const b = 155;
const fmtDec = (n) => n.toFixed(2).replace('.', ',');

for (const n of [2, 4, 8, 16, 32]) {
  const bits = Math.log2(n + 1);
  const ms = Math.round(a + b * bits);
  console.log(
    `n = ${String(n).padStart(2)} lựa chọn   log2(n + 1) = ${fmtDec(bits)} bit   ước tính ${ms} ms`
  );
}

// Chia cụm theo Miller: cùng lượng chữ số nhưng ít cụm nhớ hơn
const samples = [
  { label: 'Số điện thoại liền ', raw: '0912345678', grouped: '0912 345 678' },
  { label: 'Số thẻ liền        ', raw: '4532198476203841', grouped: '4532 1984 7620 3841' },
];
console.log('---');
for (const s of samples) {
  const chunks = s.grouped.split(' ').length;
  console.log(`${s.label} ${s.raw} (${s.raw.length} chữ số) thành ${s.grouped} (${chunks} cụm)`);
}
