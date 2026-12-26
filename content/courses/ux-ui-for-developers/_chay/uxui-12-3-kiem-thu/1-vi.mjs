// chay/1-vi.mjs — Tính đường cong phát hiện lỗi 5 người của Nielsen: 1 - (1 - L)^n
// Giả định trung bình từ Jakob Nielsen (2000, nngroup.com): L = 0,31
const L = 0.31;
const rawPct = (n) => (1 - Math.pow(1 - L, n)) * 100;
const fmt = (v, d = 1) => v.toFixed(d).replace('.', ',');

console.log('Mô hình Nielsen: P(phát hiện) = 1 - (1 - L)^n với L = 0,31');
console.log('----------------------------------------------------------');
for (const n of [1, 3, 5, 8, 10, 15]) {
  const p = fmt(rawPct(n)).padStart(5);
  const marginal = fmt(n === 1 ? rawPct(1) : rawPct(n) - rawPct(n - 1));
  console.log(
    `n = ${String(n).padStart(2)} người : ${p}% ước tính phát hiện (thêm ${marginal.padStart(4)}% từ người cuối)`
  );
}

// So sánh ngân sách 10 người: 1 vòng 10 người và 2 vòng 5 người
const oneRound10 = rawPct(10);
const round1of5 = rawPct(5);
const remainingAfterR1 = 100 - round1of5;
const foundInR2of5 = remainingAfterR1 * (round1of5 / 100);
const totalTwoRounds = round1of5 + foundInR2of5;

console.log('');
console.log('Cùng ngân sách 10 người:');
console.log(`1 vòng x 10 người : khoảng ${fmt(oneRound10)}% phát hiện, 0 bản sửa được kiểm chứng`);
console.log(`2 vòng x  5 người : khoảng ${fmt(round1of5)}% ở Vòng 1, sửa xong rồi Vòng 2 kiểm chứng và tìm thêm khoảng ${fmt(foundInR2of5)}% (tổng khoảng ${fmt(totalTwoRounds)}%)`);
