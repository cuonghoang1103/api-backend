// chay/4-ab-test-vi.mjs — Kiểm định z hai phía cho hai tỉ lệ trong thử nghiệm A/B
const fm = (n, d = 1) => n.toFixed(d).replace('.', ',');
const fi = (n) => String(n).replace(/\B(?=(\d{3})+(?!\d))/g, '.');

function erfc(x) {
  const z = Math.abs(x);
  const t = 1 / (1 + 0.5 * z);
  const ans = t * Math.exp(
    -z * z - 1.26551223 + t * (1.00002368 + t * (0.37409196 + t * (0.09678418 +
    t * (-0.18628806 + t * (0.27886807 + t * (-1.13520398 + t * (1.48851587 +
    t * (-0.82215223 + t * 0.17087277))))))))
  );
  return x >= 0 ? ans : 2 - ans;
}

function abTest(label, convA, nA, convB, nB) {
  const pA = convA / nA;
  const pB = convB / nB;
  const pPool = (convA + convB) / (nA + nB);
  const se = Math.sqrt(pPool * (1 - pPool) * (1 / nA + 1 / nB));
  const z = (pB - pA) / se;
  const pValue = erfc(Math.abs(z) / Math.SQRT2);
  const verdict = pValue < 0.05
    ? 'có ý nghĩa thống kê (p < 0,05)'
    : 'chưa có ý nghĩa thống kê (chưa đủ bằng chứng loại trừ ngẫu nhiên)';
  console.log(`${label} Bản A ${fm(pA * 100)}% (${fi(convA)}/${fi(nA)}) và bản B ${fm(pB * 100)}% (${fi(convB)}/${fi(nB)}) | z = ${fm(z, 2)}, p = ${fm(pValue, 4)} | ${verdict}`);
}

abTest('Ngày 1 (n = 60 mỗi nhánh):    ', 6, 60, 10, 60);
abTest('Ngày 14 (n = 2.000 mỗi nhánh):', 200, 2000, 260, 2000);
